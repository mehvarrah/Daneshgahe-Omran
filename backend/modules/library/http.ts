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
import type {
  LessonBookmarkRecord,
  LessonNoteRecord,
  LibraryItemView,
  LibraryRepository,
} from './types.ts';

const ContentIdParamSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[A-Za-z0-9_.:/-]+$/, 'Invalid content identifier');

const UuidParamSchema = z.string().uuid('Invalid note identifier');

const LibraryQuerySchema = z.object({
  q: z.string().trim().max(160).optional(),
  faculty: z
    .string()
    .regex(/^fac(0[1-9]|1[0-3])$/, 'Invalid faculty identifier')
    .optional(),
  kind: z.enum(['all', 'bookmark', 'note']).default('all'),
  limit: z.coerce.number().int().min(1).max(100).default(30),
  cursor: z.string().trim().max(256).optional(),
});

const PutBookmarkBodySchema = z
  .object({
    contentKind: z.enum(['lesson', 'module', 'reader_anchor']).default('lesson'),
    anchorId: z.string().trim().max(160).default(''),
    label: z.string().trim().max(240).default(''),
    saved: z.boolean(),
  })
  .strict();

const PutNoteBodySchema = z
  .object({
    body: z.string().max(8000),
    isDeleted: z.boolean().optional(),
    expectedVersion: z.number().int().min(1).max(1_000_000).optional(),
  })
  .strict();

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

function serializeLibraryItem(item: LibraryItemView) {
  return {
    itemType: item.itemType,
    id: item.id,
    contentKind: item.contentKind,
    contentId: item.contentId,
    facultyId: item.facultyId,
    anchorId: item.anchorId,
    label: item.label,
    body: item.body,
    conflictParentId: item.conflictParentId,
    version: item.version,
    updatedAt: item.updatedAt.toISOString(),
  };
}

export function createLibraryRouter(deps: {
  authService: AuthService;
  libraryRepo: LibraryRepository;
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>;
}): Router {
  const router = express.Router();
  const requireAuth = createRequireAuthMiddleware(deps.authService);
  const csrfGuard = createCsrfAndOriginMiddleware(deps.config);

  router.use(requireAuth);

  router.get('/items', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = LibraryQuerySchema.safeParse({
        q: typeof req.query.q === 'string' && req.query.q.trim() ? req.query.q : undefined,
        faculty:
          typeof req.query.faculty === 'string' && req.query.faculty.trim()
            ? req.query.faculty
            : undefined,
        kind: typeof req.query.kind === 'string' && req.query.kind.trim() ? req.query.kind : undefined,
        limit: req.query.limit !== undefined ? req.query.limit : undefined,
        cursor:
          typeof req.query.cursor === 'string' && req.query.cursor.trim()
            ? req.query.cursor
            : undefined,
      });

      if (!parsed.success) {
        sendApiError(
          res,
          400,
          'VALIDATION_ERROR',
          'Invalid library query parameters',
          parsed.error.issues.map((i) => ({ field: i.path.join('.') || undefined, reason: i.message }))
        );
        return;
      }

      const auth = res.locals.auth as AuthContext;
      const page = await deps.libraryRepo.listLibraryItems(auth.user.id, {
        q: parsed.data.q,
        facultyId: parsed.data.faculty,
        kind: parsed.data.kind,
        limit: parsed.data.limit,
        cursor: parsed.data.cursor,
      });

      res.status(200).json({
        items: page.items.map(serializeLibraryItem),
        nextCursor: page.nextCursor,
        counts: page.counts,
      });
    } catch (err) {
      next(err);
    }
  });

  router.put(
    '/bookmarks/:contentId',
    csrfGuard,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsedId = ContentIdParamSchema.safeParse(req.params.contentId);
        if (!parsedId.success) {
          sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid content identifier');
          return;
        }
        const parsedBody = PutBookmarkBodySchema.safeParse(req.body);
        if (!parsedBody.success) {
          sendApiError(
            res,
            400,
            'VALIDATION_ERROR',
            'Invalid bookmark payload',
            parsedBody.error.issues.map((i) => ({
              field: i.path.join('.') || undefined,
              reason: i.message,
            }))
          );
          return;
        }

        const auth = res.locals.auth as AuthContext;
        const bookmark = await deps.libraryRepo.upsertBookmark(auth.user.id, {
          contentId: parsedId.data,
          contentKind: parsedBody.data.contentKind,
          anchorId: parsedBody.data.anchorId,
          label: parsedBody.data.label,
          saved: parsedBody.data.saved,
        });

        res.status(200).json({
          ok: true,
          bookmark: serializeBookmark(bookmark),
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.put(
    '/notes/:contentId',
    csrfGuard,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsedId = ContentIdParamSchema.safeParse(req.params.contentId);
        if (!parsedId.success) {
          sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid content identifier');
          return;
        }
        const parsedBody = PutNoteBodySchema.safeParse(req.body);
        if (!parsedBody.success) {
          sendApiError(
            res,
            400,
            'VALIDATION_ERROR',
            'Invalid note payload',
            parsedBody.error.issues.map((i) => ({
              field: i.path.join('.') || undefined,
              reason: i.message,
            }))
          );
          return;
        }

        const auth = res.locals.auth as AuthContext;
        const result = await deps.libraryRepo.upsertNote(auth.user.id, {
          contentId: parsedId.data,
          body: parsedBody.data.body,
          isDeleted: parsedBody.data.isDeleted,
          expectedVersion: parsedBody.data.expectedVersion,
        });

        res.status(200).json({
          ok: true,
          conflictPreserved: result.conflictCopy !== null,
          note: serializeNote(result.note),
          conflictCopy: result.conflictCopy ? serializeNote(result.conflictCopy) : null,
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.delete(
    '/notes/:noteId',
    csrfGuard,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsedId = UuidParamSchema.safeParse(req.params.noteId);
        if (!parsedId.success) {
          sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid note identifier');
          return;
        }
        const auth = res.locals.auth as AuthContext;
        const deleted = await deps.libraryRepo.deleteNoteById(auth.user.id, parsedId.data);
        if (!deleted) {
          sendApiError(res, 404, 'NOT_FOUND', 'Note not found for this account');
          return;
        }
        res.status(200).json({
          ok: true,
          note: serializeNote(deleted),
        });
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
