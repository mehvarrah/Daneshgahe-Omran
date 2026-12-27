import express, { type NextFunction, type Request, type Response, type Router } from 'express';
import { z } from 'zod';
import type { BackendConfig } from '../../config/env.ts';
import { sendApiError } from '../../http/errors.ts';
import { sha256Buffer } from '../auth/crypto.ts';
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

export interface PrivacyRouterDeps {
  authService: AuthService;
  privacyRepo: PrivacyRepository;
  rateLimiter: RateLimiter;
  config: BackendConfig;
}

const DeleteAccountBodySchema = z
  .object({
    password: z.string().min(1).max(128),
    confirmationText: z.string().trim().min(1).max(64),
  })
  .strict();

const ACCEPTED_CONFIRMATION_TEXTS = new Set(['حذف حساب', 'DELETE']);

export function createPrivacyRouter(deps: PrivacyRouterDeps): Router {
  const router = express.Router();
  const requireAuth = createRequireAuthMiddleware(deps.authService);
  const csrfGuard = createCsrfAndOriginMiddleware(deps.config);

  // Per-account limits (in addition to any IP limits): export/delete are
  // sensitive and expensive, so cap them per authenticated user.
  const exportLimiter = createRateLimitMiddleware(deps.rateLimiter, {
    scope: 'privacy_export_user',
    maxHits: 10,
    windowSec: 60 * 60,
    keyFn: (req) => (req.res?.locals.auth as AuthContext | undefined)?.user.id ?? req.ip ?? 'unknown',
  });
  const deleteLimiter = createRateLimitMiddleware(deps.rateLimiter, {
    scope: 'privacy_delete_user',
    maxHits: 5,
    windowSec: 60 * 60,
    keyFn: (req) => (req.res?.locals.auth as AuthContext | undefined)?.user.id ?? req.ip ?? 'unknown',
  });

  // Public, PII-free policy document.
  router.get('/retention-policy', (_req: Request, res: Response) => {
    res.status(200).json({ policy: DATA_RETENTION_POLICY });
  });

  router.get(
    '/export',
    requireAuth,
    exportLimiter,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const auth = res.locals.auth as AuthContext;
        const document = await deps.privacyRepo.buildUserExport(auth.user.id);
        if (!document) {
          sendApiError(res, 404, 'NOT_FOUND', 'Account not found');
          return;
        }
        // Fail closed: never let a credential-shaped value leave in an export.
        const leaks = scanExportForSecretLeaks(document);
        if (leaks.length > 0) {
          await deps.authService.recordAuditEvent({
            actorUserId: auth.user.id,
            action: 'privacy.export_blocked_secret_scan',
            outcome: 'error',
            metadataRedacted: { findings: leaks.length },
          });
          sendApiError(res, 500, 'INTERNAL_ERROR', 'Export could not be generated safely');
          return;
        }
        await deps.authService.recordAuditEvent({
          actorUserId: auth.user.id,
          action: 'privacy.export',
          outcome: 'ok',
        });
        if (req.query.download === '1') {
          const stamp = document.exportedAt.replace(/[:.]/g, '-');
          res.setHeader(
            'Content-Disposition',
            `attachment; filename="daneshgahe-omran-account-export-${stamp}.json"`
          );
        }
        res.status(200).json(document);
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/delete',
    csrfGuard,
    requireAuth,
    deleteLimiter,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsed = DeleteAccountBodySchema.safeParse(req.body);
        if (!parsed.success) {
          sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid account deletion payload');
          return;
        }
        if (!ACCEPTED_CONFIRMATION_TEXTS.has(parsed.data.confirmationText)) {
          sendApiError(
            res,
            400,
            'VALIDATION_ERROR',
            'Confirmation text does not match; type «حذف حساب» to confirm permanent deletion'
          );
          return;
        }
        const auth = res.locals.auth as AuthContext;
        const passwordOk = await deps.authService.verifyOwnPassword(auth.user, parsed.data.password);
        if (!passwordOk) {
          await deps.authService.recordAuditEvent({
            actorUserId: auth.user.id,
            action: 'privacy.delete',
            outcome: 'denied',
            metadataRedacted: { reason: 'invalid_password' },
          });
          sendApiError(res, 401, 'UNAUTHORIZED', 'Password confirmation failed');
          return;
        }

        const normalizedEmail = normalizeEmail(auth.user.email);
        const result = await deps.privacyRepo.deleteAccountAndRecordTombstone({
          userId: auth.user.id,
          normalizedEmail,
          userIdHash: sha256Buffer(auth.user.id),
          emailHash: sha256Buffer(normalizedEmail),
        });
        if (!result.deleted) {
          sendApiError(res, 404, 'NOT_FOUND', 'Account not found');
          return;
        }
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
