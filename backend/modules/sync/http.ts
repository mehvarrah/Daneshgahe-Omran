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
import type {
  SyncOperationInput,
  SyncPullResponseData,
  SyncPushResultItem,
  SyncRepository,
} from './types.ts';

export interface SyncRouterDeps {
  authService: AuthService;
  syncRepo: SyncRepository;
  config: BackendConfig;
}

const ContentIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[A-Za-z0-9_.:/-]+$/, 'Invalid content identifier');
const FacultyIdSchema = z.string().regex(/^fac(0[1-9]|1[0-3])$/, 'Invalid faculty identifier');

const baseOp = {
  opId: z.string().uuid('opId must be a UUID'),
  clientUpdatedAt: z.string().trim().min(1).max(64),
};

const SyncOperationSchema = z.discriminatedUnion('entityType', [
  z
    .object({
      ...baseOp,
      entityType: z.literal('lesson_progress'),
      opKind: z.literal('set_state'),
      payload: z
        .object({
          contentKind: z.enum(['lesson', 'chapter', 'module', 'eng_studio']),
          contentId: ContentIdSchema,
          facultyId: FacultyIdSchema,
          status: z.enum(['not_started', 'in_progress', 'completed']),
        })
        .strict(),
    })
    .strict(),
  z
    .object({
      ...baseOp,
      entityType: z.literal('study_position'),
      opKind: z.literal('upsert'),
      payload: z
        .object({
          contentId: ContentIdSchema,
          facultyId: FacultyIdSchema,
          sectionKey: z.string().trim().max(120),
          sectionIndex: z.number().int().min(0).max(10_000).nullable(),
          sectionTotal: z.number().int().min(0).max(10_000).nullable(),
          readerProgressPct: z.number().min(0).max(100),
          mediaPositionSec: z.number().min(0).max(1_000_000),
          baseServerSeq: z.number().int().min(0).optional(),
        })
        .strict(),
    })
    .strict(),
  z
    .object({
      ...baseOp,
      entityType: z.literal('lesson_bookmark'),
      opKind: z.enum(['set_state', 'delete']),
      payload: z
        .object({
          contentKind: z.enum(['lesson', 'module', 'reader_anchor']),
          contentId: ContentIdSchema,
          anchorId: z.string().trim().max(160),
          label: z.string().trim().max(240),
          saved: z.boolean(),
        })
        .strict(),
    })
    .strict(),
  z
    .object({
      ...baseOp,
      entityType: z.literal('lesson_note'),
      opKind: z.enum(['upsert', 'delete']),
      payload: z
        .object({
          contentId: ContentIdSchema,
          noteId: z.string().uuid().optional(),
          body: z.string().max(8000).optional(),
          expectedVersion: z.number().int().min(1).max(1_000_000).optional(),
        })
        .strict(),
    })
    .strict(),
]);

const PushBodySchema = z
  .object({
    operations: z.array(SyncOperationSchema).max(100),
  })
  .strict();

const PullQuerySchema = z.object({
  cursor: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

function serializeProgress(row: LessonProgressRecord) {
  return {
    id: row.id,
    contentKind: row.contentKind,
    contentId: row.contentId,
    facultyId: row.facultyId,
    contentVersion: row.contentVersion,
    status: row.status,
    completionSource: row.completionSource,
    version: row.version,
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function serializePosition(row: StudyPositionRecord) {
  return {
    id: row.id,
    contentId: row.contentId,
    facultyId: row.facultyId,
    sectionKey: row.sectionKey,
    sectionIndex: row.sectionIndex,
    sectionTotal: row.sectionTotal,
    readerProgressPct: row.readerProgressPct,
    mediaPositionSec: row.mediaPositionSec,
    contentVersion: row.contentVersion,
    serverSeq: row.serverSeq,
    lastStudiedAt: row.lastStudiedAt.toISOString(),
  };
}

function serializeBookmark(row: LessonBookmarkRecord) {
  return {
    id: row.id,
    contentKind: row.contentKind,
    contentId: row.contentId,
    anchorId: row.anchorId,
    label: row.label,
    isDeleted: row.isDeleted,
    version: row.version,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function serializeNote(row: LessonNoteRecord) {
  return {
    id: row.id,
    contentId: row.contentId,
    body: row.body,
    isDeleted: row.isDeleted,
    version: row.version,
    conflictParentId: row.conflictParentId,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function serializeResultItem(item: SyncPushResultItem) {
  return {
    opId: item.opId,
    entityType: item.entityType,
    entityKey: item.entityKey,
    opKind: item.opKind,
    status: item.status,
    serverSeq: item.serverSeq,
    duplicate: item.duplicate,
    ...(item.staleIgnored !== undefined ? { staleIgnored: item.staleIgnored } : {}),
    ...(item.reason ? { reason: item.reason } : {}),
    ...(item.progress ? { progress: serializeProgress(item.progress) } : {}),
    ...(item.position ? { position: serializePosition(item.position) } : {}),
    ...(item.bookmark ? { bookmark: serializeBookmark(item.bookmark) } : {}),
    ...(item.note ? { note: serializeNote(item.note) } : {}),
    ...(item.conflictCopy !== undefined
      ? { conflictCopy: item.conflictCopy ? serializeNote(item.conflictCopy) : null }
      : {}),
  };
}

function serializePull(data: SyncPullResponseData) {
  return {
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
  };
}

export function createSyncRouter(deps: SyncRouterDeps): Router {
  const router = express.Router();
  const requireAuth = createRequireAuthMiddleware(deps.authService);
  const csrfGuard = createCsrfAndOriginMiddleware(deps.config);

  router.use(requireAuth);

  router.post('/push', csrfGuard, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = PushBodySchema.safeParse(req.body);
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
        results: result.results.map(serializeResultItem),
        serverTime: new Date().toISOString(),
      });
    } catch (err) {
      next(err);
    }
  });

  router.get('/pull', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = PullQuerySchema.safeParse({
        cursor: req.query.cursor !== undefined ? req.query.cursor : undefined,
        limit: req.query.limit !== undefined ? req.query.limit : undefined,
      });
      if (!parsed.success) {
        sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid sync pull query parameters');
        return;
      }
      const auth = res.locals.auth as AuthContext;
      const data = await deps.syncRepo.pullSince(auth.user.id, parsed.data.cursor, parsed.data.limit);
      res.status(200).json(serializePull(data));
    } catch (err) {
      next(err);
    }
  });

  return router;
}
