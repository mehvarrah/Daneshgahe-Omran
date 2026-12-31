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

const VALID_HOST_RE = /^[a-z0-9.-]+(?::\d{1,5})?$/i;

function getRequestProtocol(req: Request | undefined): 'http' | 'https' | null {
  if (!req) return null;
  const forwardedProto = req.header('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
  if (forwardedProto === 'https' || forwardedProto === 'http') {
    return forwardedProto;
  }
  const proto = req.protocol?.toLowerCase();
  if (proto === 'https' || proto === 'http') {
    return proto;
  }
  return req.secure ? 'https' : null;
}

function getRequestHost(req: Request | undefined): string | null {
  if (!req) return null;
  const rawHost =
    req.header('x-forwarded-host')?.split(',')[0]?.trim() || req.get('host')?.trim() || '';
  if (!rawHost || !VALID_HOST_RE.test(rawHost)) {
    return null;
  }
  return rawHost.toLowerCase();
}

export function resolveRequestOrigin(req: Request | undefined): string | null {
  const proto = getRequestProtocol(req);
  const host = getRequestHost(req);
  if (!proto || !host) return null;
  try {
    return new URL(`${proto}://${host}`).origin;
  } catch {
    return null;
  }
}

export function shouldUseSecureCookie(
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>,
  req?: Request
): boolean {
  return (
    config.NODE_ENV === 'production' ||
    config.APP_URL.startsWith('https://') ||
    getRequestProtocol(req) === 'https'
  );
}

export function shouldUsePartitionedCrossSiteCookie(
  req: Request | undefined,
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>
): boolean {
  if (!req) return false;
  const isHttps = getRequestProtocol(req) === 'https' || config.APP_URL.startsWith('https://');
  if (!isHttps) return false;
  const host = getRequestHost(req) ?? '';
  const hostname = host.split(':')[0] ?? '';
  const isPreviewHost = /(?:^|\.)run\.app$/i.test(hostname);
  const secFetchDest = req.header('sec-fetch-dest')?.toLowerCase();
  const secFetchSite = req.header('sec-fetch-site')?.toLowerCase();
  return isPreviewHost || secFetchDest === 'iframe' || secFetchSite === 'cross-site';
}

function appendPartitionedCookie(
  res: Response,
  name: string,
  value: string,
  opts: { httpOnly: boolean; maxAgeSec: number; expiresEpoch?: boolean }
): void {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    `Max-Age=${opts.maxAgeSec}`,
    ...(opts.expiresEpoch ? ['Expires=Thu, 01 Jan 1970 00:00:00 GMT'] : []),
    'Path=/',
    ...(opts.httpOnly ? ['HttpOnly'] : []),
    'Secure',
    'SameSite=None',
    'Partitioned',
  ];
  res.append('Set-Cookie', parts.join('; '));
}

export function setSessionCookie(
  res: Response,
  rawSessionToken: string,
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>,
  req?: Request
): void {
  if (shouldUsePartitionedCrossSiteCookie(req, config)) {
    appendPartitionedCookie(res, SESSION_COOKIE_NAME, rawSessionToken, {
      httpOnly: true,
      maxAgeSec: SESSION_MAX_AGE_SEC,
    });
    return;
  }
  res.cookie(SESSION_COOKIE_NAME, rawSessionToken, {
    httpOnly: true,
    secure: shouldUseSecureCookie(config, req),
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SEC * 1000,
  });
}

export function clearSessionCookie(
  res: Response,
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>,
  req?: Request
): void {
  if (shouldUsePartitionedCrossSiteCookie(req, config)) {
    appendPartitionedCookie(res, SESSION_COOKIE_NAME, '', {
      httpOnly: true,
      maxAgeSec: 0,
      expiresEpoch: true,
    });
    return;
  }
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: shouldUseSecureCookie(config, req),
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
    if (shouldUsePartitionedCrossSiteCookie(req, config)) {
      appendPartitionedCookie(res, CSRF_COOKIE_NAME, token, {
        httpOnly: false, // Readable by same-origin browser JS for X-CSRF-Token double-submit
        maxAgeSec: SESSION_MAX_AGE_SEC,
      });
    } else {
      res.cookie(CSRF_COOKIE_NAME, token, {
        httpOnly: false, // Readable by same-origin browser JS for X-CSRF-Token double-submit
        secure: shouldUseSecureCookie(config, req),
        sameSite: 'lax',
        path: '/',
        maxAge: SESSION_MAX_AGE_SEC * 1000,
      });
    }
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

    const requestOrigin = resolveRequestOrigin(req);
    const isOriginAllowed = (candidate: string | null): boolean =>
      Boolean(
        candidate &&
          (allowedOrigins.has(candidate) ||
            (requestOrigin !== null && candidate === requestOrigin))
      );

    // 1. Strict Origin / Referer allowlist check (configured APP_URL or exact same-host origin)
    const originHeader = req.header('origin');
    const refererHeader = req.header('referer');
    if (originHeader) {
      let parsedOrigin: string | null = null;
      try {
        parsedOrigin = new URL(originHeader).origin;
      } catch {
        parsedOrigin = null;
      }
      if (!isOriginAllowed(parsedOrigin)) {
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
      if (!isOriginAllowed(parsedRefererOrigin)) {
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

export function createRequireAdminMiddleware() {
  return (_req: Request, res: Response, next: NextFunction): void => {
    const auth = res.locals.auth as AuthContext | undefined;
    if (!auth) {
      sendApiError(res, 401, 'UNAUTHORIZED', 'Authentication required');
      return;
    }
    if (auth.user.role !== 'admin' || auth.user.status !== 'active') {
      sendApiError(res, 403, 'FORBIDDEN', 'Administrator privileges required');
      return;
    }
    next();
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
