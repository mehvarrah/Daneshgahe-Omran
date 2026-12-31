import crypto from 'node:crypto';
import express, { type Router, type Request, type Response, type NextFunction } from 'express';
import type { BackendConfig } from '../config/env.ts';
import type { DatabaseReadinessReport } from '../db/pool.ts';
import { createAdminRouter } from '../modules/admin/http.ts';
import type { AdminRepository } from '../modules/admin/types.ts';
import { createAuthRouter } from '../modules/auth/http.ts';
import type { AuthService } from '../modules/auth/service.ts';
import type { RateLimiter } from '../modules/auth/types.ts';
import { createImportsRouter } from '../modules/imports/http.ts';
import type { ImportsRepository } from '../modules/imports/types.ts';
import { createJourneyRouter } from '../modules/journey/http.ts';
import type { JourneyRepository } from '../modules/journey/types.ts';
import { createDashboardRouter, createLearningRouter } from '../modules/learning/http.ts';
import type { LearningRepository } from '../modules/learning/types.ts';
import { createLibraryRouter } from '../modules/library/http.ts';
import type { LibraryRepository } from '../modules/library/types.ts';
import {
  createAdminNotificationsRouter,
  createNotificationsRouter,
} from '../modules/notifications/http.ts';
import type { NotificationsService } from '../modules/notifications/service.ts';
import { createPrivacyRouter } from '../modules/privacy/http.ts';
import type { PrivacyRepository } from '../modules/privacy/types.ts';
import { createProfileRouter } from '../modules/profile/http.ts';
import { createProjectsRouter } from '../modules/projects/http.ts';
import type { ProjectsRepository } from '../modules/projects/types.ts';
import { createSyncRouter } from '../modules/sync/http.ts';
import type { SyncRepository } from '../modules/sync/types.ts';
import { sendApiError } from './errors.ts';
import {
  apiErrorHandler,
  apiNotFoundHandler,
  privateNoStoreMiddleware,
  requestIdMiddleware,
} from './middleware.ts';
import {
  createPiiFreeObservabilityMiddleware,
  type InMemoryApiMetrics,
  type StructuredHttpLogEntry,
} from './observability.ts';
import { buildApiV1OpenApiSpec } from './openapi_v1.ts';

export interface ApiV1RouterDependencies {
  config: BackendConfig;
  checkReadiness: () => Promise<DatabaseReadinessReport>;
  authService?: AuthService;
  rateLimiter?: RateLimiter;
  learningRepo?: LearningRepository;
  journeyRepo?: JourneyRepository;
  libraryRepo?: LibraryRepository;
  importsRepo?: ImportsRepository;
  syncRepo?: SyncRepository;
  projectsRepo?: ProjectsRepository;
  privacyRepo?: PrivacyRepository;
  adminRepo?: AdminRepository;
  notificationsService?: NotificationsService;
  startedAtMs?: number;
  metrics?: InMemoryApiMetrics;
  onHttpLog?: (entry: StructuredHttpLogEntry) => void;
  onAfterMutation?: () => void;
}

export function createApiV1Router(deps: ApiV1RouterDependencies): Router {
  const router = express.Router();
  const startedAtMs = deps.startedAtMs ?? Date.now();
  const openApiSpec = buildApiV1OpenApiSpec();

  router.use(requestIdMiddleware);
  router.use(
    createPiiFreeObservabilityMiddleware({
      metrics: deps.metrics,
      onLog: deps.onHttpLog,
      enableStdoutJson: deps.config.NODE_ENV === 'production',
    })
  );
  router.use(privateNoStoreMiddleware);
  if (deps.onAfterMutation) {
    const flush = deps.onAfterMutation;
    router.use((req, res, next) => {
      const m = req.method.toUpperCase();
      if (m !== 'POST' && m !== 'PUT' && m !== 'PATCH' && m !== 'DELETE') {
        next();
        return;
      }
      let flushAttempted = false;
      const origJson = res.json.bind(res);
      const origSend = res.send.bind(res);
      const origEnd = res.end.bind(res);

      const persistBeforeSend = (): boolean => {
        if (flushAttempted || res.statusCode >= 500) return true;
        flushAttempted = true;
        try {
          flush();
          return true;
        } catch (err) {
          console.error(
            '[backend/local_store] Failed to persist state before response:',
            err instanceof Error ? err.message : 'unknown error'
          );
          if (!res.headersSent) {
            res.removeHeader('Set-Cookie');
            res.status(503);
            origJson({
              error: {
                code: 'SERVICE_UNAVAILABLE',
                message: 'Unable to persist changes to storage; please try again later.',
                requestId: res.locals.requestId ?? 'unknown',
              },
            });
          }
          return false;
        }
      };

      res.json = ((body?: unknown) => {
        if (!persistBeforeSend()) return res;
        return origJson(body);
      }) as Response['json'];

      res.send = ((body?: unknown) => {
        if (!persistBeforeSend()) return res;
        return origSend(body);
      }) as Response['send'];

      res.end = ((...args: Parameters<Response['end']>) => {
        if (!persistBeforeSend()) return res;
        return origEnd(...args);
      }) as Response['end'];

      next();
    });
  }
  // Per-session write quota for authenticated mutations (auth routes have
  // their own stricter IP + per-account limits). Keyed by a hash of the
  // session cookie so no raw token is stored in limiter buckets.
  if (deps.rateLimiter) {
    const limiter = deps.rateLimiter;
    router.use(async (req: Request, res: Response, next: NextFunction) => {
      const method = req.method.toUpperCase();
      const isWrite = method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE';
      if (!isWrite || req.path.startsWith('/auth/')) {
        next();
        return;
      }
      const cookieHeader = req.headers.cookie ?? '';
      const sessionMatch = /(?:^|;\s*)omran_sid=([^;]+)/.exec(cookieHeader);
      if (!sessionMatch) {
        next();
        return;
      }
      try {
        const bucketKey = `write_quota_session:${crypto
          .createHash('sha256')
          .update(sessionMatch[1])
          .digest('hex')}`;
        const result = await limiter.consume(bucketKey, 900, 15 * 60);
        if (!result.allowed) {
          res.setHeader('Retry-After', String(result.retryAfterSec));
          sendApiError(res, 429, 'RATE_LIMITED', 'Too many write requests; please try again later');
          return;
        }
        next();
      } catch (err) {
        next(err);
      }
    });
  }
  // Keep the 256 KB default outside the routes with dedicated limits below.
  // Full FSRS snapshots plus the bounded notebook can exceed the default 256 KB.
  router.use('/learning/journey', express.json({ limit: '2mb' }));
  router.use('/imports', express.json({ limit: '512kb' }));
  router.use('/projects', express.json({ limit: '300kb' }));
  router.use(express.json({ limit: '256kb' }));

  router.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({
      ok: true,
      apiVersion: 'v1',
      authEnabled: deps.config.AUTH_ENABLED,
      uptimeSec: Math.max(0, Math.floor((Date.now() - startedAtMs) / 1000)),
      timestamp: new Date().toISOString(),
    });
  });

  router.get('/ready', async (_req: Request, res: Response) => {
    if (!deps.config.AUTH_ENABLED) {
      res.status(200).json({
        ready: true,
        apiVersion: 'v1',
        mode: 'guest_only',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const report = await deps.checkReadiness();
    const status = report.ready ? 200 : 503;
    res.status(status).json({
      ...report,
      apiVersion: 'v1',
      timestamp: new Date().toISOString(),
    });
  });

  router.get('/openapi.json', (_req: Request, res: Response) => {
    res.status(200).json(openApiSpec);
  });

  const authDisabledHandler = (_req: Request, res: Response) => {
    sendApiError(
      res,
      503,
      'SERVICE_UNAVAILABLE',
      'Student accounts are currently disabled on this server (guest-only mode).'
    );
  };

  if (deps.config.AUTH_ENABLED && deps.authService && deps.rateLimiter) {
    router.use(
      '/auth',
      createAuthRouter({
        authService: deps.authService,
        rateLimiter: deps.rateLimiter,
        notificationsService: deps.notificationsService,
        config: deps.config,
      })
    );
    if (deps.privacyRepo) {
      router.use(
        '/me',
        createPrivacyRouter({
          authService: deps.authService,
          privacyRepo: deps.privacyRepo,
          rateLimiter: deps.rateLimiter,
          config: deps.config,
        })
      );
    }
    router.use(
      '/me',
      createProfileRouter({
        authService: deps.authService,
        rateLimiter: deps.rateLimiter,
        notificationsService: deps.notificationsService,
        config: deps.config,
      })
    );
    if (deps.notificationsService) {
      router.use(
        '/notifications',
        createNotificationsRouter({
          authService: deps.authService,
          notificationsService: deps.notificationsService,
          config: deps.config,
        })
      );
      router.use(
        '/admin/notifications',
        createAdminNotificationsRouter({
          authService: deps.authService,
          notificationsService: deps.notificationsService,
          rateLimiter: deps.rateLimiter,
          config: deps.config,
        })
      );
    } else {
      router.use('/notifications', authDisabledHandler);
      router.use('/admin/notifications', authDisabledHandler);
    }
    if (deps.adminRepo) {
      router.use(
        '/admin',
        createAdminRouter({
          authService: deps.authService,
          adminRepo: deps.adminRepo,
          rateLimiter: deps.rateLimiter,
          notificationsService: deps.notificationsService,
          config: deps.config,
        })
      );
    } else {
      router.use('/admin', authDisabledHandler);
    }
    if (deps.journeyRepo) {
      router.use(
        '/learning/journey',
        createJourneyRouter({
          authService: deps.authService,
          journeyRepo: deps.journeyRepo,
          notificationsService: deps.notificationsService,
          config: deps.config,
        })
      );
    }
    if (deps.learningRepo) {
      router.use(
        '/learning',
        createLearningRouter({
          authService: deps.authService,
          learningRepo: deps.learningRepo,
          notificationsService: deps.notificationsService,
          config: deps.config,
        })
      );
      router.use(
        '/dashboard',
        createDashboardRouter({
          authService: deps.authService,
          learningRepo: deps.learningRepo,
          config: deps.config,
        })
      );
    } else {
      router.use('/learning', authDisabledHandler);
      router.use('/dashboard', authDisabledHandler);
    }
    if (deps.libraryRepo) {
      router.use(
        '/library',
        createLibraryRouter({
          authService: deps.authService,
          libraryRepo: deps.libraryRepo,
          config: deps.config,
        })
      );
    } else {
      router.use('/library', authDisabledHandler);
    }
    if (deps.importsRepo) {
      router.use(
        '/imports',
        createImportsRouter({
          authService: deps.authService,
          importsRepo: deps.importsRepo,
          config: deps.config,
        })
      );
    } else {
      router.use('/imports', authDisabledHandler);
    }
    if (deps.syncRepo) {
      router.use(
        '/sync',
        createSyncRouter({
          authService: deps.authService,
          syncRepo: deps.syncRepo,
          config: deps.config,
        })
      );
    } else {
      router.use('/sync', authDisabledHandler);
    }
    if (deps.projectsRepo) {
      router.use(
        '/projects',
        createProjectsRouter({
          authService: deps.authService,
          projectsRepo: deps.projectsRepo,
          notificationsService: deps.notificationsService,
          config: deps.config,
        })
      );
    } else {
      router.use('/projects', authDisabledHandler);
    }
  } else {
    router.use('/auth', authDisabledHandler);
    router.use('/me', authDisabledHandler);
    router.use('/notifications', authDisabledHandler);
    router.use('/learning', authDisabledHandler);
    router.use('/dashboard', authDisabledHandler);
    router.use('/library', authDisabledHandler);
    router.use('/imports', authDisabledHandler);
    router.use('/sync', authDisabledHandler);
    router.use('/projects', authDisabledHandler);
    router.use('/admin', authDisabledHandler);
  }

  // Catch any unknown /api/v1/* path and return structured JSON 404 (never index.html)
  router.use(apiNotFoundHandler);
  router.use(apiErrorHandler);

  return router;
}
