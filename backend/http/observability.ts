import type { RequestHandler } from 'express';

export interface StructuredHttpLogEntry {
  method: string;
  route: string;
  statusCode: number;
  durationMs: number;
  requestId?: string;
  timestamp: string;
}

export class InMemoryApiMetrics {
  readonly counts = new Map<string, number>();

  record(route: string, statusCode: number): void {
    const key = `${route}:${statusCode}`;
    this.counts.set(key, (this.counts.get(key) ?? 0) + 1);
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
        route: req.baseUrl || req.path || '/',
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
