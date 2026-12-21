import type { Request, Response, NextFunction } from 'express';
import type { BackendConfig } from '../../config/env.ts';
import { sendApiError } from '../../http/errors.ts';
import { generateOpaqueToken, timingSafeEqualString } from './crypto.ts';
import type { AuthService } from './service.ts';
import type { RateLimiter, SessionRecord, UserRecord } from './types.ts';

export const SESSION_COOKIE_NAME = 'omran_sid';
export const CSRF_COOKIE_NAME = 'omran_csrf';
const SESSION_MAX_AGE_SEC = 14 * 24 * 60 * 60;

export interface AuthContext {
  user: UserRecord;
  session: SessionRecord;
}

export function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}

export function shouldUseSecureCookie(config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>): boolean {
  return config.NODE_ENV === 'production' || config.APP_URL.startsWith('https://');
}

export function setSessionCookie(
  res: Response,
  rawSessionToken: string,
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>
): void {
  res.cookie(SESSION_COOKIE_NAME, rawSessionToken, {
    httpOnly: true,
    secure: shouldUseSecureCookie(config),
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SEC * 1000,
  });
}

export function clearSessionCookie(
  res: Response,
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>
): void {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: shouldUseSecureCookie(config),
    sameSite: 'lax',
    path: '/',
  });
}

export function ensureCsrfCookie(
  req: Request,
  res: Response,
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>,
  rotate = false
): string {
  const cookies = parseCookieHeader(req.headers.cookie);
  const existing = cookies[CSRF_COOKIE_NAME];
  const token = !rotate && existing && existing.length >= 24 ? existing : generateOpaqueToken(24);
  if (rotate || existing !== token) {
    res.cookie(CSRF_COOKIE_NAME, token, {
      httpOnly: false, // Readable by same-origin browser JS for X-CSRF-Token double-submit
      secure: shouldUseSecureCookie(config),
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_MAX_AGE_SEC * 1000,
    });
  }
  return token;
}

function getAllowedOrigins(config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>): Set<string> {
  const origins = new Set<string>();
  try {
    origins.add(new URL(config.APP_URL).origin);
  } catch {
    // Validated at startup
  }
  if (config.NODE_ENV !== 'production') {
    origins.add('http://localhost:3000');
    origins.add('http://127.0.0.1:3000');
  }
  return origins;
}

export function createCsrfAndOriginMiddleware(
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>
) {
  const allowedOrigins = getAllowedOrigins(config);

  return (req: Request, res: Response, next: NextFunction): void => {
    const method = req.method.toUpperCase();
    if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
      next();
      return;
    }

    // 1. Strict Origin / Referer allowlist check
    const originHeader = req.header('origin');
    const refererHeader = req.header('referer');
    if (originHeader) {
      let parsedOrigin: string | null = null;
      try {
        parsedOrigin = new URL(originHeader).origin;
      } catch {
        parsedOrigin = null;
      }
      if (!parsedOrigin || !allowedOrigins.has(parsedOrigin)) {
        sendApiError(res, 403, 'FORBIDDEN', 'Origin not allowed');
        return;
      }
    } else if (refererHeader) {
      let parsedRefererOrigin: string | null = null;
      try {
        parsedRefererOrigin = new URL(refererHeader).origin;
      } catch {
        parsedRefererOrigin = null;
      }
      if (!parsedRefererOrigin || !allowedOrigins.has(parsedRefererOrigin)) {
        sendApiError(res, 403, 'FORBIDDEN', 'Referer origin not allowed');
        return;
      }
    } else if (config.NODE_ENV === 'production') {
      sendApiError(res, 403, 'FORBIDDEN', 'Missing Origin header on state-changing request');
      return;
    }

    // 2. Timing-safe double-submit CSRF token check
    const cookies = parseCookieHeader(req.headers.cookie);
    const cookieToken = cookies[CSRF_COOKIE_NAME] ?? '';
    const headerToken = req.header('x-csrf-token') ?? '';
    if (
      cookieToken.length < 24 ||
      headerToken.length < 24 ||
      !timingSafeEqualString(cookieToken, headerToken)
    ) {
      sendApiError(res, 403, 'FORBIDDEN', 'Invalid or missing CSRF token');
      return;
    }

    next();
  };
}

export function createRequireAuthMiddleware(authService: AuthService) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const cookies = parseCookieHeader(req.headers.cookie);
      const rawToken = cookies[SESSION_COOKIE_NAME];
      if (!rawToken) {
        sendApiError(res, 401, 'UNAUTHORIZED', 'Authentication required');
        return;
      }
      const resolved = await authService.resolveSession(rawToken);
      if (!resolved) {
        sendApiError(res, 401, 'UNAUTHORIZED', 'Session is invalid or expired');
        return;
      }
      res.locals.auth = resolved satisfies AuthContext;
      next();
    } catch (err) {
      next(err);
    }
  };
}

export function createRateLimitMiddleware(
  limiter: RateLimiter,
  opts: { scope: string; maxHits: number; windowSec: number; keyFn?: (req: Request) => string }
) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const subject = opts.keyFn ? opts.keyFn(req) : req.ip || 'unknown';
      const bucketKey = `${opts.scope}:${subject}`;
      const result = await limiter.consume(bucketKey, opts.maxHits, opts.windowSec);
      res.setHeader('X-RateLimit-Remaining', String(result.remaining));
      if (!result.allowed) {
        res.setHeader('Retry-After', String(result.retryAfterSec));
        sendApiError(res, 429, 'RATE_LIMITED', 'Too many requests; please try again later');
        return;
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

export function summarizeUserAgent(ua: string | undefined): string {
  if (!ua) return 'Unknown device';
  const cleaned = ua.replace(/[\r\n\t]+/g, ' ').trim();
  if (/android/i.test(cleaned)) return 'Android Browser';
  if (/iphone|ipad/i.test(cleaned)) return 'iOS Browser';
  if (/macintosh|mac os/i.test(cleaned)) return 'macOS Browser';
  if (/windows/i.test(cleaned)) return 'Windows Browser';
  if (/linux/i.test(cleaned)) return 'Linux Browser';
  return cleaned.slice(0, 60) || 'Browser';
}
