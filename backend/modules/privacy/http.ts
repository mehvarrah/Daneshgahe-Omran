import express, { type Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import type { BackendConfig } from '../../config/env.ts';
import { sendApiError } from '../../http/errors.ts';
import { sha256Buffer, verifyPassword } from '../auth/crypto.ts';
import {
  clearSessionCookie,
  createCsrfAndOriginMiddleware,
  createRateLimitMiddleware,
  createRequireAuthMiddleware,
  type AuthContext,
} from '../auth/http_security.ts';
import { normalizeEmail, type AuthService } from '../auth/service.ts';
import type { RateLimiter } from '../auth/types.ts';
import { scanExportForSecretLeaks } from './secret_scan.ts';
import { DATA_RETENTION_POLICY, type PrivacyRepository } from './types.ts';

const DeleteAccountBodySchema = z
  .object({
    password: z.string().min(1, 'Current password is required').max(128),
    confirmationText: z
      .string()
      .trim()
      .refine(
        (val) => {
          const norm = val.replace(/\s+/g, ' ').trim();
          return norm.toUpperCase() === 'DELETE' || norm === 'حذف حساب';
        },
        { message: 'Confirmation text must be "DELETE" or "حذف حساب"' }
      ),
  })
  .strict();

export function createPrivacyRouter(deps: {
  authService: AuthService;
  privacyRepo: PrivacyRepository;
  rateLimiter: RateLimiter;
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>;
}): Router {
  const router = express.Router();
  const requireAuth = createRequireAuthMiddleware(deps.authService);
  const csrfGuard = createCsrfAndOriginMiddleware(deps.config);

  const exportLimiter = createRateLimitMiddleware(deps.rateLimiter, {
    scope: 'privacy_export',
    maxHits: 12,
    windowSec: 15 * 60,
  });

  const deleteLimiter = createRateLimitMiddleware(deps.rateLimiter, {
    scope: 'privacy_delete',
    maxHits: 5,
    windowSec: 15 * 60,
  });

  // Publicly inspectable retention policy (zero personal data)
  router.get('/retention-policy', (_req: Request, res: Response) => {
    res.status(200).json({ policy: DATA_RETENTION_POLICY });
  });

  // Authenticated full educational & profile portable JSON export (zero secrets)
  router.get(
    '/export',
    requireAuth,
    exportLimiter,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const auth = res.locals.auth as AuthContext;
        const doc = await deps.privacyRepo.buildUserExport(auth.user.id);
        if (!doc) {
          sendApiError(res, 404, 'NOT_FOUND', 'Account not found');
          return;
        }

        // Defense-in-depth runtime check: abort before ever emitting any accidental secret/hash
        const leaks = scanExportForSecretLeaks(doc, '$', [auth.user.passwordHash]);
        if (leaks.length > 0) {
          sendApiError(
            res,
            500,
            'INTERNAL_ERROR',
            'Export failed safety verification and was aborted.'
          );
          return;
        }

        await deps.authService.recordAuditEvent({
          actorUserId: auth.user.id,
          action: 'privacy.export',
          outcome: 'ok',
          metadataRedacted: {
            completedLessons: doc.counts.completedLessons,
            bookmarks: doc.counts.bookmarks,
            notes: doc.counts.notes,
            savedProjects: doc.counts.savedProjects,
          },
        });

        if (req.query.download === '1') {
          const dateStamp = new Date().toISOString().slice(0, 10);
          res.setHeader(
            'Content-Disposition',
            `attachment; filename="daneshgahe-omran-account-export-${dateStamp}.json"`
          );
        }

        res.status(200).json(doc);
      } catch (err) {
        next(err);
      }
    }
  );

  // Password-confirmed permanent account deletion + tombstone recording + immediate session invalidation
  router.post(
    '/delete',
    csrfGuard,
    requireAuth,
    deleteLimiter,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsed = DeleteAccountBodySchema.safeParse(req.body);
        if (!parsed.success) {
          sendApiError(
            res,
            400,
            'VALIDATION_ERROR',
            'Invalid account deletion confirmation payload',
            parsed.error.issues.map((issue) => ({
              field: issue.path.join('.') || undefined,
              reason: issue.message,
            }))
          );
          return;
        }

        const auth = res.locals.auth as AuthContext;
        const passwordOk = await verifyPassword(auth.user.passwordHash, parsed.data.password);
        if (!passwordOk) {
          await deps.authService.recordAuditEvent({
            actorUserId: auth.user.id,
            action: 'account.delete',
            outcome: 'denied',
            metadataRedacted: { reason: 'invalid_password' },
          });
          sendApiError(res, 401, 'UNAUTHORIZED', 'Current password is incorrect');
          return;
        }

        const normalizedEmail = normalizeEmail(auth.user.email);
        const result = await deps.privacyRepo.deleteAccountAndRecordTombstone({
          userId: auth.user.id,
          normalizedEmail,
          userIdHash: sha256Buffer(auth.user.id),
          emailHash: sha256Buffer(normalizedEmail),
        });

        clearSessionCookie(res, deps.config, req);

        res.status(200).json({
          ok: true,
          deleted: result.deleted,
          tombstoneRecorded: result.tombstoneRecorded,
          deletedAt: result.deletedAt,
        });
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
