import express, { type Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import type { BackendConfig } from '../../config/env.ts';
import { sendApiError } from '../../http/errors.ts';
import { minimizeIpAddress } from '../auth/crypto.ts';
import {
  clearSessionCookie,
  createCsrfAndOriginMiddleware,
  createRateLimitMiddleware,
  createRequireAuthMiddleware,
  ensureCsrfCookie,
  setSessionCookie,
  summarizeUserAgent,
  type AuthContext,
} from '../auth/http_security.ts';
import type { AuthService } from '../auth/service.ts';
import type { RateLimiter } from '../auth/types.ts';
import type { NotificationsService } from '../notifications/service.ts';

const FacultyIdSchema = z.string().regex(/^fac(0[1-9]|1[0-3])$/, 'Invalid faculty identifier');
const UuidSchema = z.string().uuid('Invalid session identifier');
const PRESET_AVATAR_RE = /^\/images\/avatars\/[a-z0-9_-]{1,64}\.webp$/;
const RASTER_DATA_URL_RE = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/;
const MAX_AVATAR_DATA_URL_LEN = 90_000;

const AvatarUrlSchema = z
  .string()
  .trim()
  .max(MAX_AVATAR_DATA_URL_LEN, 'Avatar image payload is too large')
  .refine(
    (val) => PRESET_AVATAR_RE.test(val) || RASTER_DATA_URL_RE.test(val),
    'Avatar must be a built-in preset or a compact WebP/JPEG/PNG image'
  );

const ProfilePatchSchema = z
  .object({
    displayName: z.string().trim().max(80).optional(),
    avatarUrl: AvatarUrlSchema.nullable().optional(),
    preferredLang: z.enum(['fa', 'bi', 'en']).optional(),
    preferredTheme: z.enum(['light', 'dark', 'sepia']).optional(),
    activeFacultyId: FacultyIdSchema.nullable().optional(),
  })
  .strict();

const ChangePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(128),
    newPassword: z.string().min(10, 'New password must be at least 10 characters').max(128),
  })
  .strict();

export function createProfileRouter(deps: {
  authService: AuthService;
  rateLimiter?: RateLimiter;
  notificationsService?: NotificationsService;
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>;
}): Router {
  const router = express.Router();
  const requireAuth = createRequireAuthMiddleware(deps.authService);
  const csrfGuard = createCsrfAndOriginMiddleware(deps.config);
  const changePasswordLimiter = deps.rateLimiter
    ? createRateLimitMiddleware(deps.rateLimiter, {
        scope: 'me_change_password',
        maxHits: 8,
        windowSec: 15 * 60,
      })
    : (_req: Request, _res: Response, next: NextFunction) => next();

  router.use(requireAuth);

  router.get('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const auth = res.locals.auth as AuthContext;
      const me = await deps.authService.getMe(auth.user);
      const csrfToken = ensureCsrfCookie(req, res, deps.config);
      res.status(200).json({ ...me, csrfToken });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/', csrfGuard, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = ProfilePatchSchema.safeParse(req.body);
      if (!parsed.success) {
        sendApiError(
          res,
          400,
          'VALIDATION_ERROR',
          'Invalid profile update payload',
          parsed.error.issues.map((issue) => ({
            field: issue.path.join('.') || undefined,
            reason: issue.message,
          }))
        );
        return;
      }
      const auth = res.locals.auth as AuthContext;
      const profile = await deps.authService.updateMe(auth.user.id, parsed.data);
      res.status(200).json({ ok: true, profile });
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/change-password',
    csrfGuard,
    changePasswordLimiter,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsed = ChangePasswordSchema.safeParse(req.body);
        if (!parsed.success) {
          sendApiError(
            res,
            400,
            'VALIDATION_ERROR',
            'Invalid password update payload',
            parsed.error.issues.map((issue) => ({
              field: issue.path.join('.') || undefined,
              reason: issue.message,
            }))
          );
          return;
        }
        const auth = res.locals.auth as AuthContext;
        const result = await deps.authService.changePassword({
          user: auth.user,
          currentPassword: parsed.data.currentPassword,
          newPassword: parsed.data.newPassword,
          deviceLabel: summarizeUserAgent(req.header('user-agent')),
          ipPrefix: minimizeIpAddress(req.ip),
        });
        setSessionCookie(res, result.rawSessionToken, deps.config, req);
        const csrfToken = ensureCsrfCookie(req, res, deps.config, true);
        if (deps.notificationsService) {
          try {
            await deps.notificationsService.notifyPasswordChanged(
              auth.user.id,
              result.revokedSessionsCount
            );
          } catch {
            // Non-blocking security notice
          }
        }
        res.status(200).json({
          ok: true,
          revokedSessionsCount: result.revokedSessionsCount,
          csrfToken,
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.get('/sessions', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const auth = res.locals.auth as AuthContext;
      const sessions = await deps.authService.listSessions(auth.user.id, auth.session.id);
      res.status(200).json({ sessions });
    } catch (err) {
      next(err);
    }
  });

  router.delete(
    '/sessions/:sessionId',
    csrfGuard,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsedId = UuidSchema.safeParse(req.params.sessionId);
        if (!parsedId.success) {
          sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid session identifier');
          return;
        }
        const auth = res.locals.auth as AuthContext;
        await deps.authService.revokeOwnSession(auth.user.id, parsedId.data);
        if (parsedId.data === auth.session.id) {
          clearSessionCookie(res, deps.config, req);
        }
        res.status(200).json({ ok: true, revokedSessionId: parsedId.data });
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
