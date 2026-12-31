import express, { type Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import type { BackendConfig } from '../../config/env.ts';
import { sendApiError } from '../../http/errors.ts';
import {
  createCsrfAndOriginMiddleware,
  createRateLimitMiddleware,
  createRequireAdminMiddleware,
  createRequireAuthMiddleware,
  type AuthContext,
} from '../auth/http_security.ts';
import type { AuthService } from '../auth/service.ts';
import type { RateLimiter } from '../auth/types.ts';
import type { NotificationsService } from '../notifications/service.ts';
import type { AdminRepository } from './types.ts';

const UuidSchema = z.string().uuid('Invalid user identifier');

const BootstrapBodySchema = z
  .object({
    password: z.string().min(1).max(128),
  })
  .strict();

const ListUsersQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  role: z.enum(['all', 'student', 'admin']).default('all'),
  status: z.enum(['all', 'active', 'suspended', 'deleted']).default('all'),
  sort: z.enum(['newest', 'oldest', 'xp', 'lessons', 'email']).default('newest'),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  offset: z.coerce.number().int().min(0).max(10_000).default(0),
});

const UpdateUserBodySchema = z
  .object({
    role: z.enum(['student', 'admin']).optional(),
    status: z.enum(['active', 'suspended']).optional(),
    displayName: z.string().trim().max(80).optional(),
    emailVerified: z.boolean().optional(),
  })
  .strict()
  .refine(
    (obj) =>
      obj.role !== undefined ||
      obj.status !== undefined ||
      obj.displayName !== undefined ||
      obj.emailVerified !== undefined,
    'At least one updatable field is required'
  );

const AuditLogsQuerySchema = z.object({
  outcome: z.enum(['all', 'ok', 'denied', 'error']).default('all'),
  search: z.string().trim().max(120).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(60),
});

function parseAdminAllowlist(raw: string | undefined): Set<string> {
  const out = new Set<string>();
  if (!raw) return out;
  for (const part of raw.split(',')) {
    const cleaned = part.trim().toLowerCase();
    if (cleaned.includes('@')) out.add(cleaned);
  }
  return out;
}

export function createAdminRouter(deps: {
  authService: AuthService;
  adminRepo: AdminRepository;
  rateLimiter?: RateLimiter;
  notificationsService?: NotificationsService;
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL' | 'ADMIN_EMAILS'>;
}): Router {
  const router = express.Router();
  const requireAuth = createRequireAuthMiddleware(deps.authService);
  const requireAdmin = createRequireAdminMiddleware();
  const csrfGuard = createCsrfAndOriginMiddleware(deps.config);
  const allowlistedEmails = parseAdminAllowlist(deps.config.ADMIN_EMAILS);

  const bootstrapLimiter = deps.rateLimiter
    ? createRateLimitMiddleware(deps.rateLimiter, {
        scope: 'admin_bootstrap',
        maxHits: 8,
        windowSec: 15 * 60,
      })
    : (_req: Request, _res: Response, next: NextFunction) => next();

  router.use(requireAuth);

  /**
   * Authenticated role/bootstrap status check.
   * Never leaks user counts or admin emails to non-admin callers.
   */
  router.get('/status', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const auth = res.locals.auth as AuthContext;
      const isAdmin = auth.user.role === 'admin' && auth.user.status === 'active';
      const activeAdmins = await deps.adminRepo.countActiveAdmins();
      const emailAllowed = allowlistedEmails.has(auth.user.email.toLowerCase());
      const bootstrapAvailable = !isAdmin && (activeAdmins === 0 || emailAllowed);
      res.status(200).json({
        isAdmin,
        role: auth.user.role,
        bootstrapAvailable,
        bootstrapReason: !bootstrapAvailable
          ? null
          : activeAdmins === 0
            ? 'first_admin_setup'
            : 'allowlisted_email',
      });
    } catch (err) {
      next(err);
    }
  });

  /**
   * One-time first-run admin bootstrap (or configured ADMIN_EMAILS self-claim).
   * Requires password re-verification, CSRF, rate limit, and locks automatically
   * once any active admin exists (unless email is explicitly allowlisted).
   */
  router.post(
    '/bootstrap',
    csrfGuard,
    bootstrapLimiter,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsed = BootstrapBodySchema.safeParse(req.body);
        if (!parsed.success) {
          sendApiError(res, 400, 'VALIDATION_ERROR', 'Password confirmation is required');
          return;
        }
        const auth = res.locals.auth as AuthContext;
        const passwordValid = await deps.authService.verifyOwnPassword(
          auth.user,
          parsed.data.password
        );
        if (!passwordValid) {
          await deps.authService.recordAuditEvent({
            actorUserId: auth.user.id,
            action: 'admin.bootstrap.denied_password',
            outcome: 'denied',
          });
          sendApiError(res, 401, 'UNAUTHORIZED', 'Account password is incorrect');
          return;
        }

        const emailAllowed = allowlistedEmails.has(auth.user.email.toLowerCase());
        const result = await deps.adminRepo.promoteToAdminAtomic(auth.user.id, emailAllowed);
        if (result.lockedOut) {
          await deps.authService.recordAuditEvent({
            actorUserId: auth.user.id,
            action: 'admin.bootstrap.locked',
            outcome: 'denied',
          });
          sendApiError(
            res,
            403,
            'FORBIDDEN',
            'An administrator is already configured; ask an existing admin to grant access.'
          );
          return;
        }

        await deps.authService.recordAuditEvent({
          actorUserId: auth.user.id,
          action: result.promoted ? 'admin.bootstrap.claimed' : 'admin.bootstrap.already_admin',
          outcome: 'ok',
          metadataRedacted: { viaAllowlist: emailAllowed },
        });

        res.status(200).json({
          ok: true,
          role: 'admin',
          promoted: result.promoted,
        });
      } catch (err) {
        next(err);
      }
    }
  );

  // Strict server-side RBAC boundary for all administrative console endpoints
  router.use(requireAdmin);

  router.get('/overview', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const overview = await deps.adminRepo.getOverview();
      res.status(200).json(overview);
    } catch (err) {
      next(err);
    }
  });

  router.get('/users', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = ListUsersQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        sendApiError(
          res,
          400,
          'VALIDATION_ERROR',
          'Invalid user directory query parameters',
          parsed.error.issues.map((i) => ({ field: i.path.join('.'), reason: i.message }))
        );
        return;
      }
      const data = await deps.adminRepo.listUsers(parsed.data);
      res.status(200).json({
        ...data,
        limit: parsed.data.limit,
        offset: parsed.data.offset,
      });
    } catch (err) {
      next(err);
    }
  });

  router.patch(
    '/users/:userId',
    csrfGuard,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsedId = UuidSchema.safeParse(req.params.userId);
        if (!parsedId.success) {
          sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid user identifier');
          return;
        }
        const parsedBody = UpdateUserBodySchema.safeParse(req.body);
        if (!parsedBody.success) {
          sendApiError(
            res,
            400,
            'VALIDATION_ERROR',
            'Invalid user update payload',
            parsedBody.error.issues.map((i) => ({ field: i.path.join('.'), reason: i.message }))
          );
          return;
        }
        const auth = res.locals.auth as AuthContext;
        const result = await deps.adminRepo.updateUser(
          auth.user.id,
          parsedId.data,
          parsedBody.data
        );

        await deps.authService.recordAuditEvent({
          actorUserId: auth.user.id,
          action: 'admin.user.updated',
          outcome: 'ok',
          metadataRedacted: {
            targetUserId: parsedId.data,
            role: parsedBody.data.role ?? null,
            status: parsedBody.data.status ?? null,
            emailVerified: parsedBody.data.emailVerified ?? null,
            revokedSessions: result.revokedSessions,
          },
        });

        if (deps.notificationsService) {
          try {
            await deps.notificationsService.notifyAdminAccountUpdated({
              userId: parsedId.data,
              roleChangedTo: parsedBody.data.role,
              verifiedChangedTo: parsedBody.data.emailVerified,
              statusChangedTo: parsedBody.data.status,
            });
          } catch {
            // Non-blocking account status notification
          }
        }

        res.status(200).json({
          ok: true,
          user: result.user,
          revokedSessions: result.revokedSessions,
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/users/:userId/revoke-sessions',
    csrfGuard,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsedId = UuidSchema.safeParse(req.params.userId);
        if (!parsedId.success) {
          sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid user identifier');
          return;
        }
        const auth = res.locals.auth as AuthContext;
        const revokedCount = await deps.adminRepo.revokeUserSessions(parsedId.data);
        await deps.authService.recordAuditEvent({
          actorUserId: auth.user.id,
          action: 'admin.user.sessions_revoked',
          outcome: 'ok',
          metadataRedacted: {
            targetUserId: parsedId.data,
            revokedCount,
          },
        });
        res.status(200).json({ ok: true, revokedCount });
      } catch (err) {
        next(err);
      }
    }
  );

  router.get('/audit-logs', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = AuditLogsQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid audit log filter parameters');
        return;
      }
      const logs = await deps.adminRepo.listAuditLogs(parsed.data);
      res.status(200).json({ logs });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
