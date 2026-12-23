import express, { type NextFunction, type Request, type Response, type Router } from 'express';
import { z } from 'zod';
import type { BackendConfig } from '../../config/env.ts';
import { sendApiError } from '../../http/errors.ts';
import {
  createCsrfAndOriginMiddleware,
  createRequireAuthMiddleware,
  type AuthContext,
} from '../auth/http_security.ts';
import type { AuthService } from '../auth/service.ts';
import type { LessonProgressRecord, StudyPositionRecord } from '../learning/types.ts';
import type { LessonBookmarkRecord, LessonNoteRecord } from '../library/types.ts';
import type { SyncOperationInput, SyncPushResultItem, SyncRepository } from './types.ts';

const ContentIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[A-Za-z0-9_.:/-]+$/, 'Invalid content identifier');

const FacultyIdSchema = z
  .string()
  .regex(/^fac(0[1-9]|1[0-3])$/, 'Invalid faculty identifier');

const IsoTimestampSchema = z.string().trim().min(10).max(64);

const SyncProgressOpSchema = z
  .object({
    opId: z.string().uuid(),
    entityType: z.literal('lesson_progress'),
    opKind: z.literal('set_state'),
    clientUpdatedAt: IsoTimestampSchema,
    payload: z
      .object({
        contentKind: z.enum(['lesson', 'chapter', 'module', 'eng_studio']).default('lesson'),
        contentId: ContentIdSchema,
        facultyId: FacultyIdSchema,
        status: z.enum(['not_started', 'in_progress', 'completed']),
      })
      .strict(),
  })
  .strict();

const SyncPositionOpSchema = z
  .object({
    opId: z.string().uuid(),
    entityType: z.literal('study_position'),
    opKind: z.literal('upsert'),
    clientUpdatedAt: IsoTimestampSchema,
    payload: z
      .object({
        contentId: ContentIdSchema,
        facultyId: FacultyIdSchema,
        sectionKey: z.string().trim().max(120).default(''),
        sectionIndex: z.number().int().min(1).max(200).nullable().default(null),
        sectionTotal: z.number().int().min(1).max(200).nullable().default(null),
        readerProgressPct: z.number().int().min(0).max(100).default(0),
        mediaPositionSec: z.number().int().min(0).max(86400).default(0),
        baseServerSeq: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER).optional(),
      })
      .strict(),
  })
  .strict();

const SyncBookmarkOpSchema = z
  .object({
    opId: z.string().uuid(),
    entityType: z.literal('lesson_bookmark'),
    opKind: z.enum(['set_state', 'delete']),
    clientUpdatedAt: IsoTimestampSchema,
    payload: z
      .object({
        contentKind: z.enum(['lesson', 'module', 'reader_anchor']).default('lesson'),
        contentId: ContentIdSchema,
        anchorId: z.string().trim().max(160).default(''),
        label: z.string().trim().max(240).default(''),
        saved: z.boolean().default(false),
      })
      .strict(),
  })
  .strict();

const SyncNoteOpSchema = z
  .object({
    opId: z.string().uuid(),
    entityType: z.literal('lesson_note'),
    opKind: z.enum(['upsert', 'delete']),
    clientUpdatedAt: IsoTimestampSchema,
    payload: z
      .object({
        contentId: ContentIdSchema,
        noteId: z.string().uuid().optional(),
        body: z.string().max(8000).optional(),
        expectedVersion: z.number().int().min(1).max(1_000_000).optional(),
      })
      .strict(),
  })
  .strict();

const SyncOperationSchema = z.discriminatedUnion('entityType', [
  SyncProgressOpSchema,
  SyncPositionOpSchema,
  SyncBookmarkOpSchema,
  SyncNoteOpSchema,
]);

const SyncPushBodySchema = z
  .object({
    operations: z.array(SyncOperationSchema).min(1).max(50),
  })
  .strict();

const SyncPullQuerySchema = z.object({
  cursor: z.coerce.number().int().min(0).max(Number.MAX_SAFE_INTEGER).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

function serializeProgress(p: LessonProgressRecord) {
  return {
    id: p.id,
    contentKind: p.contentKind,
    contentId: p.contentId,
    facultyId: p.facultyId,
    contentVersion: p.contentVersion,
    status: p.status,
    completionSource: p.completionSource,
    version: p.version,
    completedAt: p.completedAt ? p.completedAt.toISOString() : null,
    updatedAt: p.updatedAt.toISOString(),
  };
}

function serializePosition(p: StudyPositionRecord) {
  return {
    id: p.id,
    contentId: p.contentId,
    facultyId: p.facultyId,
    sectionKey: p.sectionKey,
    sectionIndex: p.sectionIndex,
    sectionTotal: p.sectionTotal,
    readerProgressPct: p.readerProgressPct,
    mediaPositionSec: p.mediaPositionSec,
    contentVersion: p.contentVersion,
    serverSeq: p.serverSeq,
    lastStudiedAt: p.lastStudiedAt.toISOString(),
  };
}

function serializeBookmark(b: LessonBookmarkRecord) {
  return {
    id: b.id,
    contentKind: b.contentKind,
    contentId: b.contentId,
    anchorId: b.anchorId,
    label: b.label,
    isDeleted: b.isDeleted,
    version: b.version,
    updatedAt: b.updatedAt.toISOString(),
  };
}

function serializeNote(n: LessonNoteRecord) {
  return {
    id: n.id,
    contentId: n.contentId,
    body: n.body,
    isDeleted: n.isDeleted,
    version: n.version,
    conflictParentId: n.conflictParentId,
    updatedAt: n.updatedAt.toISOString(),
  };
}

function serializePushResult(item: SyncPushResultItem) {
  return {
    opId: item.opId,
    entityType: item.entityType,
    entityKey: item.entityKey,
    opKind: item.opKind,
    status: item.status,
    serverSeq: item.serverSeq,
    duplicate: item.duplicate,
    staleIgnored: item.staleIgnored ?? false,
    reason: item.reason,
    progress: item.progress ? serializeProgress(item.progress) : undefined,
    position: item.position ? serializePosition(item.position) : undefined,
    bookmark: item.bookmark ? serializeBookmark(item.bookmark) : undefined,
    note: item.note ? serializeNote(item.note) : undefined,
    conflictCopy: item.conflictCopy ? serializeNote(item.conflictCopy) : null,
  };
}

export function createSyncRouter(deps: {
  authService: AuthService;
  syncRepo: SyncRepository;
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>;
}): Router {
  const router = express.Router();
  const requireAuth = createRequireAuthMiddleware(deps.authService);
  const csrfGuard = createCsrfAndOriginMiddleware(deps.config);

  router.use(requireAuth);

  router.post('/push', csrfGuard, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = SyncPushBodySchema.safeParse(req.body);
      if (!parsed.success) {
        sendApiError(
          res,
          400,
          'VALIDATION_ERROR',
          'Invalid sync push payload',
          parsed.error.issues.map((i) => ({
            field: i.path.join('.') || undefined,
            reason: i.message,
          }))
        );
        return;
      }

      const auth = res.locals.auth as AuthContext;
      const result = await deps.syncRepo.pushOperations(
        auth.user.id,
        parsed.data.operations as SyncOperationInput[]
      );

      res.status(200).json({
        ok: true,
        serverSeq: result.serverSeq,
        results: result.results.map(serializePushResult),
        serverTime: new Date().toISOString(),
      });
    } catch (err) {
      next(err);
    }
  });

  router.get('/pull', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = SyncPullQuerySchema.safeParse({
        cursor: req.query.cursor !== undefined ? req.query.cursor : 0,
        limit: req.query.limit !== undefined ? req.query.limit : 50,
      });
      if (!parsed.success) {
        sendApiError(
          res,
          400,
          'VALIDATION_ERROR',
          'Invalid sync pull query parameters',
          parsed.error.issues.map((i) => ({
            field: i.path.join('.') || undefined,
            reason: i.message,
          }))
        );
        return;
      }

      const auth = res.locals.auth as AuthContext;
      const data = await deps.syncRepo.pullSince(
        auth.user.id,
        parsed.data.cursor,
        parsed.data.limit
      );

      res.status(200).json({
        cursor: data.cursor,
        nextCursor: data.nextCursor,
        serverSeq: data.serverSeq,
        hasMore: data.hasMore,
        operations: data.operations.map((op) => ({
          opId: op.opId,
          serverSeq: op.serverSeq,
          entityType: op.entityType,
          entityKey: op.entityKey,
          opKind: op.opKind,
          status: op.status,
          receivedAt: op.receivedAt.toISOString(),
        })),
        snapshot: {
          progress: data.snapshot.progress.map(serializeProgress),
          positions: data.snapshot.positions.map(serializePosition),
          bookmarks: data.snapshot.bookmarks.map(serializeBookmark),
          notes: data.snapshot.notes.map(serializeNote),
        },
        serverTime: new Date().toISOString(),
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
