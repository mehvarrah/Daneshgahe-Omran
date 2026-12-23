import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { ApiHttpError, sendApiError } from './errors.ts';

const REQUEST_ID_RE = /^[a-zA-Z0-9._-]{8,64}$/;

export function requestIdMiddleware(req: Request, res: Response, next: NextFunction): void {
  const incoming = req.header('x-request-id');
  const requestId =
    incoming && REQUEST_ID_RE.test(incoming)
      ? incoming
      : `req_${crypto.randomBytes(12).toString('hex')}`;
  res.locals.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);
  next();
}

export function privateNoStoreMiddleware(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Vary', 'Cookie');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  next();
}

export function apiNotFoundHandler(req: Request, res: Response): void {
  sendApiError(
    res,
    404,
    'NOT_FOUND',
    `API endpoint not found: ${req.method} ${req.originalUrl.split('?')[0]}`
  );
}

export function apiErrorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (res.headersSent) return;

  if (err instanceof ApiHttpError) {
    sendApiError(res, err.status, err.code, err.message, err.details);
    return;
  }

  // Handle oversized request bodies from express.json() cleanly as 413
  if (
    err &&
    typeof err === 'object' &&
    (('type' in err && (err as { type?: unknown }).type === 'entity.too.large') ||
      ('status' in err && (err as { status?: unknown }).status === 413))
  ) {
    sendApiError(res, 413, 'PAYLOAD_TOO_LARGE', 'Request payload exceeds maximum allowed size');
    return;
  }

  // Handle malformed JSON payloads from express.json() cleanly
  if (err instanceof SyntaxError && 'status' in err && (err as { status?: unknown }).status === 400) {
    sendApiError(res, 400, 'BAD_REQUEST', 'Malformed JSON request body');
    return;
  }

  console.error(
    `[backend/http] Unhandled error (${String(res.locals.requestId ?? 'unknown')}):`,
    err instanceof Error ? err.message : 'Unknown error'
  );
  sendApiError(res, 500, 'INTERNAL_ERROR', 'Internal server error');
}
