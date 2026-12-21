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
import { parseAndNormalizeImportPayload } from './parser.ts';
import {
  DEFAULT_IMPORT_CATEGORIES,
  type ImportBatchRecord,
  type ImportsRepository,
} from './types.ts';

const CategoriesSchema = z
  .object({
    progress: z.boolean().default(true),
    bookmarks: z.boolean().default(true),
    notes: z.boolean().default(true),
    positions: z.boolean().default(true),
    exams: z.boolean().default(true),
    flashcards: z.boolean().default(true),
  })
  .strict();

const ImportRequestBodySchema = z
  .object({
    sourceKind: z.enum(['guest_local_storage', 'json_backup_v1']).default('json_backup_v1'),
    rawJson: z.string().max(480_000).optional(),
    payload: z.unknown().optional(),
    categories: CategoriesSchema.optional(),
  })
  .strict()
  .refine((v) => v.rawJson !== undefined || v.payload !== undefined, {
    message: 'Either rawJson or payload must be supplied',
  });

const BatchIdParamSchema = z.string().uuid('Invalid import batch identifier');

function serializeBatch(batch: ImportBatchRecord) {
  const sc = batch.summaryCounts as {
    imported?: Record<string, number>;
    skippedDuplicates?: number;
    diagnosticsCount?: number;
    rollback?: { reverted?: Record<string, number>; preservedNewerEdits?: number };
  };
  return {
    id: batch.id,
    sourceKind: batch.sourceKind,
    payloadSha256: batch.payloadSha256,
    status: batch.status,
    imported: sc.imported ?? null,
    skippedDuplicates: sc.skippedDuplicates ?? 0,
    diagnosticsCount: sc.diagnosticsCount ?? 0,
    rollback: sc.rollback ?? null,
    createdAt: batch.createdAt.toISOString(),
  };
}

export function createImportsRouter(deps: {
  authService: AuthService;
  importsRepo: ImportsRepository;
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>;
}): Router {
  const router = express.Router();
  const requireAuth = createRequireAuthMiddleware(deps.authService);
  const csrfGuard = createCsrfAndOriginMiddleware(deps.config);

  // Allow slightly larger JSON backup payloads strictly under /imports (bounded to 512kb)
  router.use(express.json({ limit: '512kb' }));
  router.use(requireAuth);

  router.get('/batches', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const auth = res.locals.auth as AuthContext;
      const batches = await deps.importsRepo.listBatches(auth.user.id, 15);
      res.status(200).json({
        items: batches.map(serializeBatch),
      });
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/backup-v1/preview',
    csrfGuard,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsed = ImportRequestBodySchema.safeParse(req.body);
        if (!parsed.success) {
          sendApiError(
            res,
            400,
            'VALIDATION_ERROR',
            'Invalid import preview request',
            parsed.error.issues.map((i) => ({ field: i.path.join('.') || undefined, reason: i.message }))
          );
          return;
        }

        const auth = res.locals.auth as AuthContext;
        const plan = parseAndNormalizeImportPayload({
          sourceKind: parsed.data.sourceKind,
          rawJson: parsed.data.rawJson,
          payload: parsed.data.payload,
        });

        const existingBatch = plan.valid
          ? await deps.importsRepo.findCommittedBatchBySha(auth.user.id, plan.payloadSha256)
          : null;

        res.status(200).json({
          valid: plan.valid,
          targetAccountEmail: auth.user.email,
          sourceKind: plan.sourceKind,
          payloadSha256: plan.payloadSha256,
          alreadyImportedBatchId: existingBatch?.id ?? null,
          counts: plan.counts,
          diagnostics: plan.diagnostics,
          sourceLocalStorageUntouched: true,
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/backup-v1/commit',
    csrfGuard,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsed = ImportRequestBodySchema.safeParse(req.body);
        if (!parsed.success) {
          sendApiError(
            res,
            400,
            'VALIDATION_ERROR',
            'Invalid import commit request',
            parsed.error.issues.map((i) => ({ field: i.path.join('.') || undefined, reason: i.message }))
          );
          return;
        }

        const auth = res.locals.auth as AuthContext;
        const plan = parseAndNormalizeImportPayload({
          sourceKind: parsed.data.sourceKind,
          rawJson: parsed.data.rawJson,
          payload: parsed.data.payload,
        });

        if (!plan.valid) {
          res.status(400).json({
            error: {
              code: 'CORRUPT_BACKUP_PAYLOAD',
              message:
                plan.diagnostics[0]?.messageEn ??
                'Backup payload is invalid or corrupt. No data was imported.',
              requestId: res.locals.requestId ?? 'unknown',
              details: plan.diagnostics.map((d) => ({
                field: d.key,
                reason: d.messageEn,
              })),
            },
            diagnostics: plan.diagnostics,
          });
          return;
        }

        const categories = parsed.data.categories ?? DEFAULT_IMPORT_CATEGORIES;
        const { batch, summary } = await deps.importsRepo.commitImport(
          auth.user.id,
          plan,
          categories
        );

        res.status(200).json({
          ok: true,
          targetAccountEmail: auth.user.email,
          batch: serializeBatch(batch),
          imported: summary.imported,
          skippedDuplicates: summary.skippedDuplicates,
          diagnostics: plan.diagnostics,
          sourceLocalStorageUntouched: true,
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/:batchId/rollback',
    csrfGuard,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsedId = BatchIdParamSchema.safeParse(req.params.batchId);
        if (!parsedId.success) {
          sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid import batch identifier');
          return;
        }

        const auth = res.locals.auth as AuthContext;
        const result = await deps.importsRepo.rollbackBatch(auth.user.id, parsedId.data);
        if (!result) {
          sendApiError(res, 404, 'NOT_FOUND', 'Import batch not found for this account');
          return;
        }

        res.status(200).json({
          ok: true,
          rollback: result,
        });
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
