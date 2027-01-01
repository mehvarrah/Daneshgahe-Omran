import type { RequestHandler } from 'express';

export interface StructuredHttpLogEntry {
  method: string;
  route: string;
  statusCode: number;
  durationMs: number;
  requestId?: string;
  timestamp: string;
}

/**
 * Static route segments of the /api/v1 surface. Any other segment is a
 * dynamic identifier (content id, card id, UUID, …) and is replaced with
 * :id so logs/metrics never carry user-chosen identifiers or PII.
 */
const STATIC_SEGMENTS = new Set([
  'api',
  'v1',
  'health',
  'ready',
  'openapi.json',
  'auth',
  'csrf',
  'session',
  'register',
  'verify-email',
  'resend-verification',
  'login',
  'logout',
  'logout-all',
  'forgot-password',
  'reset-password',
  'me',
  'change-password',
  'sessions',
  'retention-policy',
  'export',
  'delete',
  'learning',
  'journey',
  'migrate-guest',
  'progress',
  'positions',
  'reviews',
  'today',
  'exams',
  'dashboard',
  'summary',
  'library',
  'items',
  'bookmarks',
  'notes',
  'imports',
  'backup-v1',
  'preview',
  'commit',
  'batches',
  'rollback',
  'sync',
  'push',
  'pull',
  'projects',
  'notifications',
  'stream',
  'unread-count',
  'mark-all-read',
  'clear-read',
  'admin',
  'status',
  'bootstrap',
  'overview',
  'users',
  'revoke-sessions',
  'audit-logs',
  'broadcasts',
  'broadcast',
  'cloud',
  'state',
]);

export function normalizeRouteForObservability(rawPath: string): string {
  const pathOnly = rawPath.split('?')[0].split('#')[0];
  const segments = pathOnly.split('/').filter((seg) => seg.length > 0);
  const normalized = segments.map((seg) => {
    let decoded = seg;
    try {
      decoded = decodeURIComponent(seg);
    } catch {
      return ':id';
    }
    return STATIC_SEGMENTS.has(decoded) ? decoded : ':id';
  });
  return `/${normalized.join('/')}`;
}

export interface ApiMetricSnapshotEntry {
  route: string;
  statusCode: number;
  count: number;
}

export class InMemoryApiMetrics {
  readonly counts = new Map<string, number>();

  record(route: string, statusCode: number): void {
    const key = `${normalizeRouteForObservability(route)}:${statusCode}`;
    this.counts.set(key, (this.counts.get(key) ?? 0) + 1);
  }

  snapshot(): ApiMetricSnapshotEntry[] {
    return [...this.counts.entries()]
      .map(([key, count]) => {
        const idx = key.lastIndexOf(':');
        return {
          route: key.slice(0, idx),
          statusCode: Number(key.slice(idx + 1)),
          count,
        };
      })
      .sort((a, b) => a.route.localeCompare(b.route) || a.statusCode - b.statusCode);
  }
}

export interface ObservabilityMiddlewareOptions {
  metrics?: InMemoryApiMetrics;
  onLog?: (entry: StructuredHttpLogEntry) => void;
  enableStdoutJson?: boolean;
}

export function createPiiFreeObservabilityMiddleware(
  opts: ObservabilityMiddlewareOptions = {}
): RequestHandler {
  return (req, res, next) => {
    const started = Date.now();
    res.on('finish', () => {
      const entry: StructuredHttpLogEntry = {
        method: req.method,
        route: normalizeRouteForObservability(req.originalUrl || req.path || '/'),
        statusCode: res.statusCode,
        durationMs: Math.max(0, Date.now() - started),
        requestId: typeof res.locals?.requestId === 'string' ? res.locals.requestId : undefined,
        timestamp: new Date().toISOString(),
      };
      opts.metrics?.record(entry.route, entry.statusCode);
      opts.onLog?.(entry);
      if (opts.enableStdoutJson) {
        console.log(JSON.stringify(entry));
      }
    });
    next();
  };
}
