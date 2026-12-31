import express, { type Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import type { BackendConfig } from '../../config/env.ts';
import { sendApiError } from '../../http/errors.ts';
import { minimizeIpAddress, sha256Buffer } from './crypto.ts';
import {
  clearSessionCookie,
  createCsrfAndOriginMiddleware,
  createRateLimitMiddleware,
  createRequireAuthMiddleware,
  ensureCsrfCookie,
  parseCookieHeader,
  SESSION_COOKIE_NAME,
  setSessionCookie,
  summarizeUserAgent,
  type AuthContext,
} from './http_security.ts';
import type { AuthService } from './service.ts';
import type { RateLimiter } from './types.ts';
import type { NotificationsService } from '../notifications/service.ts';

const EmailSchema = z.string().trim().email().max(254);
const PasswordSchema = z.string().min(10, 'Password must be at least 10 characters').max(128);
const TokenSchema = z.string().trim().min(20).max(256);

const RegisterBodySchema = z
  .object({
    email: EmailSchema,
    password: PasswordSchema,
    displayName: z.string().trim().max(80).optional(),
  })
  .strict();

const VerifyEmailBodySchema = z
  .object({
    token: TokenSchema,
  })
  .strict();

const LoginBodySchema = z
  .object({
    email: EmailSchema,
    password: z.string().min(1).max(128),
  })
  .strict();

const ForgotPasswordBodySchema = z
  .object({
    email: EmailSchema,
  })
  .strict();

const ResetPasswordBodySchema = z
  .object({
    token: TokenSchema,
    newPassword: PasswordSchema,
  })
  .strict();

function parseBody<T>(schema: z.ZodType<T>, req: Request, res: Response): T | null {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    sendApiError(
      res,
      400,
      'VALIDATION_ERROR',
      'Invalid request payload',
      parsed.error.issues.map((issue) => ({
        field: issue.path.join('.') || undefined,
        reason: issue.message,
      }))
    );
    return null;
  }
  return parsed.data;
}

export function createAuthRouter(deps: {
  authService: AuthService;
  rateLimiter: RateLimiter;
  notificationsService?: NotificationsService;
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>;
}): Router {
  const router = express.Router();
  const csrfGuard = createCsrfAndOriginMiddleware(deps.config);
  const requireAuth = createRequireAuthMiddleware(deps.authService);

  const registerLimiter = createRateLimitMiddleware(deps.rateLimiter, {
    scope: 'auth_register',
    maxHits: 10,
    windowSec: 15 * 60,
  });
  const loginLimiter = createRateLimitMiddleware(deps.rateLimiter, {
    scope: 'auth_login',
    maxHits: 15,
    windowSec: 15 * 60,
  });
  const forgotLimiter = createRateLimitMiddleware(deps.rateLimiter, {
    scope: 'auth_forgot',
    maxHits: 6,
    windowSec: 15 * 60,
  });
  const tokenLimiter = createRateLimitMiddleware(deps.rateLimiter, {
    scope: 'auth_token',
    maxHits: 20,
    windowSec: 15 * 60,
  });
  // Per-account limits on top of the per-IP ones above, so distributed
  // credential stuffing / mail bombing against one email is still capped.
  // Bucket keys carry only a SHA-256 of the normalized email.
  const emailKeyFn = (req: Request): string => {
    const raw =
      req.body && typeof req.body === 'object' && typeof req.body.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : '';
    return raw ? sha256Buffer(raw).toString('hex') : 'no-email';
  };
  const loginAccountLimiter = createRateLimitMiddleware(deps.rateLimiter, {
    scope: 'auth_login_account',
    maxHits: 20,
    windowSec: 15 * 60,
    keyFn: emailKeyFn,
  });
  const registerAccountLimiter = createRateLimitMiddleware(deps.rateLimiter, {
    scope: 'auth_register_account',
    maxHits: 5,
    windowSec: 60 * 60,
    keyFn: emailKeyFn,
  });
  const forgotAccountLimiter = createRateLimitMiddleware(deps.rateLimiter, {
    scope: 'auth_forgot_account',
    maxHits: 3,
    windowSec: 60 * 60,
    keyFn: emailKeyFn,
  });
  const resendAccountLimiter = createRateLimitMiddleware(deps.rateLimiter, {
    scope: 'auth_resend_account',
    maxHits: 3,
    windowSec: 60 * 60,
    keyFn: emailKeyFn,
  });

  // Issue/return CSRF token for same-origin clients
  router.get('/csrf', (req: Request, res: Response) => {
    const csrfToken = ensureCsrfCookie(req, res, deps.config);
    res.status(200).json({ csrfToken });
  });

  // Non-erroring session presence check so signed-out SPA boots produce zero 401 console noise
  router.get('/session', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const cookies = parseCookieHeader(req.headers.cookie);
      const rawSession = cookies[SESSION_COOKIE_NAME];
      if (!rawSession) {
        res.status(200).json({ authenticated: false });
        return;
      }
      const auth = await deps.authService.resolveSession(rawSession);
      if (!auth) {
        clearSessionCookie(res, deps.config, req);
        res.status(200).json({ authenticated: false });
        return;
      }
      const csrfToken = ensureCsrfCookie(req, res, deps.config);
      res.status(200).json({ authenticated: true, csrfToken });
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/register',
    csrfGuard,
    registerLimiter,
    registerAccountLimiter,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const body = parseBody(RegisterBodySchema, req, res);
        if (!body) return;
        await deps.authService.register(body);
        if (deps.notificationsService) {
          try {
            const registeredUserId = await deps.authService.findUserIdByEmail(body.email);
            if (registeredUserId) {
              await deps.notificationsService.notifyWelcome(registeredUserId, body.displayName);
            }
          } catch {
            // Notification delivery must never fail registration
          }
        }
        res.status(202).json({
          ok: true,
          message: 'If this email can be registered, a verification link has been sent.',
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/verify-email',
    csrfGuard,
    tokenLimiter,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const body = parseBody(VerifyEmailBodySchema, req, res);
        if (!body) return;
        await deps.authService.verifyEmail(body.token);
        res.status(200).json({ ok: true, verified: true });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/resend-verification',
    csrfGuard,
    forgotLimiter,
    resendAccountLimiter,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const body = parseBody(ForgotPasswordBodySchema, req, res);
        if (!body) return;
        await deps.authService.resendVerificationEmail(body.email);
        res.status(202).json({
          ok: true,
          message:
            'If an unverified account matches that email, a new verification link has been sent.',
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/login',
    csrfGuard,
    loginLimiter,
    loginAccountLimiter,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const body = parseBody(LoginBodySchema, req, res);
        if (!body) return;

        const cookies = parseCookieHeader(req.headers.cookie);
        const result = await deps.authService.login({
          email: body.email,
          password: body.password,
          deviceLabel: summarizeUserAgent(req.header('user-agent')),
          ipPrefix: minimizeIpAddress(req.ip),
          priorSessionToken: cookies[SESSION_COOKIE_NAME],
        });

        setSessionCookie(res, result.rawSessionToken, deps.config, req);
        const csrfToken = ensureCsrfCookie(req, res, deps.config, true);

        res.status(200).json({
          ok: true,
          csrfToken,
          user: {
            id: result.user.id,
            email: result.user.email,
            emailVerified: Boolean(result.user.emailVerifiedAt),
            role: result.user.role,
          },
          profile: {
            displayName: result.profile.displayName,
            avatarUrl: result.profile.avatarUrl ?? null,
            preferredLang: result.profile.preferredLang,
            preferredTheme: result.profile.preferredTheme,
            activeFacultyId: result.profile.activeFacultyId,
          },
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/logout',
    csrfGuard,
    requireAuth,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const auth = res.locals.auth as AuthContext;
        await deps.authService.logout(auth.user.id, auth.session.id);
        clearSessionCookie(res, deps.config, req);
        res.status(200).json({ ok: true });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/logout-all',
    csrfGuard,
    requireAuth,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const auth = res.locals.auth as AuthContext;
        const { revokedCount } = await deps.authService.logoutAll(auth.user.id);
        clearSessionCookie(res, deps.config, req);
        res.status(200).json({ ok: true, revokedCount });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/forgot-password',
    csrfGuard,
    forgotLimiter,
    forgotAccountLimiter,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const body = parseBody(ForgotPasswordBodySchema, req, res);
        if (!body) return;
        await deps.authService.requestPasswordReset(body.email);
        res.status(202).json({
          ok: true,
          message: 'If an active account matches that email, a password reset link has been sent.',
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/reset-password',
    csrfGuard,
    tokenLimiter,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const body = parseBody(ResetPasswordBodySchema, req, res);
        if (!body) return;
        await deps.authService.resetPassword(body.token, body.newPassword);
        clearSessionCookie(res, deps.config, req);
        res.status(200).json({ ok: true, reset: true });
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
