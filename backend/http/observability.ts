import type { NextFunction, Request, Response } from 'express';

export interface StructuredHttpLogEntry {
  ts: string;
  level: 'info' | 'warn' | 'error';
  requestId: string;
  method: string;
  route: string;
  status: number;
  durationMs: number;
}

export interface RouteMetricsSummary {
  routeKey: string;
  count: number;
  status2xx: number;
  status4xx: number;
  status5xx: number;
  p50Ms: number;
  p95Ms: number;
  maxMs: number;
}

const UUID_SEGMENT_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HEX_OR_NUMERIC_ID_RE = /^(?:\d+|[0-9a-f]{16,})$/i;
const KNOWN_STATIC_SEGMENTS = new Set([
  'api',
  'v1',
  'health',
  'ready',
  'openapi.json',
  'auth',
  'csrf',
  'session',
  'signup',
  'register',
  'login',
  'logout',
  'logout-all',
  'verify-email',
  'request-email-verification',
  'forgot-password',
  'reset-password',
  'me',
  'profile',
  'sessions',
  'export',
  'delete',
  'retention-policy',
  'learning',
  'progress',
  'position',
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
  'local-guest',
  'preview',
  'commit',
  'batches',
  'rollback',
  'sync',
  'push',
  'pull',
  'projects',
]);

/**
 * Strips query parameters and replaces dynamic entity identifiers (UUIDs, IDs, lesson/card slugs)
 * with `:id` so emails, search terms, tokens, and private study IDs NEVER appear in logs or metrics.
 */
export function normalizeRouteForObservability(rawUrl: string): string {
  const pathOnly = rawUrl.split('?')[0]?.split('#')[0] ?? '/';
  const segments = pathOnly.split('/').filter(Boolean);
  if (segments.length === 0) return '/';

  const normalized = segments.map((seg) => {
    if (KNOWN_STATIC_SEGMENTS.has(seg)) return seg;
    if (UUID_SEGMENT_RE.test(seg) || HEX_OR_NUMERIC_ID_RE.test(seg)) return ':id';
    return ':id';
  });

  return `/${normalized.join('/')}`;
}

export function computePercentile(sortedValues: readonly number[], p: number): number {
  if (sortedValues.length === 0) return 0;
  const idx = Math.min(
    sortedValues.length - 1,
    Math.max(0, Math.ceil((p / 100) * sortedValues.length) - 1)
  );
  return Math.round(sortedValues[idx] * 100) / 100;
}

const MAX_SAMPLES_PER_ROUTE = 256;

export class InMemoryApiMetrics {
  private readonly routes = new Map<
    string,
    {
      count: number;
      status2xx: number;
      status4xx: number;
      status5xx: number;
      samples: number[];
      maxMs: number;
    }
  >();

  record(method: string, route: string, status: number, durationMs: number): void {
    const key = `${method.toUpperCase()} ${route}`;
    let bucket = this.routes.get(key);
    if (!bucket) {
      bucket = {
        count: 0,
        status2xx: 0,
        status4xx: 0,
        status5xx: 0,
        samples: [],
        maxMs: 0,
      };
      this.routes.set(key, bucket);
    }

    bucket.count += 1;
    if (status >= 500) bucket.status5xx += 1;
    else if (status >= 400) bucket.status4xx += 1;
    else if (status >= 200 && status < 400) bucket.status2xx += 1;

    if (durationMs > bucket.maxMs) bucket.maxMs = Math.round(durationMs * 100) / 100;
    bucket.samples.push(durationMs);
    if (bucket.samples.length > MAX_SAMPLES_PER_ROUTE) {
      bucket.samples.shift();
    }
  }

  snapshot(): RouteMetricsSummary[] {
    const out: RouteMetricsSummary[] = [];
    for (const [routeKey, bucket] of this.routes.entries()) {
      const sorted = [...bucket.samples].sort((a, b) => a - b);
      out.push({
        routeKey,
        count: bucket.count,
        status2xx: bucket.status2xx,
        status4xx: bucket.status4xx,
        status5xx: bucket.status5xx,
        p50Ms: computePercentile(sorted, 50),
        p95Ms: computePercentile(sorted, 95),
        maxMs: bucket.maxMs,
      });
    }
    return out.sort((a, b) => a.routeKey.localeCompare(b.routeKey));
  }
}

export interface ObservabilityOptions {
  metrics?: InMemoryApiMetrics;
  onLog?: (entry: StructuredHttpLogEntry) => void;
  enableStdoutJson?: boolean;
}

/**
 * Strictly PII-free structured request logging & rolling latency observability middleware.
 * Never logs request bodies, headers, cookies, query strings, emails, note bodies, or raw IP addresses.
 */
export function createPiiFreeObservabilityMiddleware(options: ObservabilityOptions = {}) {
  const metrics = options.metrics;
  const onLog = options.onLog;
  const enableStdoutJson = options.enableStdoutJson ?? false;

  return (req: Request, res: Response, next: NextFunction): void => {
    const startNs = process.hrtime.bigint();

    res.on('finish', () => {
      const elapsedMs = Number(process.hrtime.bigint() - startNs) / 1_000_000;
      const durationMs = Math.round(elapsedMs * 100) / 100;
      const route = normalizeRouteForObservability(req.originalUrl || req.url || '/');
      const status = res.statusCode;

      if (metrics) {
        metrics.record(req.method, route, status, durationMs);
      }

      const entry: StructuredHttpLogEntry = {
        ts: new Date().toISOString(),
        level: status >= 500 ? 'error' : status >= 400 ? 'warn' : 'info',
        requestId: String(res.locals.requestId ?? 'unknown'),
        method: req.method,
        route,
        status,
        durationMs,
      };

      if (onLog) {
        onLog(entry);
      } else if (enableStdoutJson) {
        console.log(JSON.stringify(entry));
      }
    });

    next();
  };
}
