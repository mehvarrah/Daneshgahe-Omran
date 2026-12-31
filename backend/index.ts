import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Express } from 'express';
import type { Pool } from 'pg';
import { loadBackendConfig, redactConfigForLog, type BackendConfig } from './config/env.ts';
import {
  checkDatabaseReadiness,
  createDatabasePool,
  type DatabaseReadinessReport,
} from './db/pool.ts';
import { loadMigrationFiles } from './db/migrator.ts';
import { createApiV1Router } from './http/router.ts';
import {
  apiErrorHandler,
  apiNotFoundHandler,
  privateNoStoreMiddleware,
  requestIdMiddleware,
} from './http/middleware.ts';
import { createLocalFileBackendStore, type LocalFileBackendStore } from './infra/local_store.ts';
import { InMemoryMailTransport, SmtpMailTransport } from './infra/mail/transport.ts';
import { PostgresAdminRepository } from './modules/admin/postgres_repo.ts';
import type { AdminRepository } from './modules/admin/types.ts';
import { PostgresAuthRepository, PostgresRateLimiter } from './modules/auth/postgres_repo.ts';
import { AuthService } from './modules/auth/service.ts';
import type { RateLimiter } from './modules/auth/types.ts';
import { PostgresImportsRepository } from './modules/imports/postgres_repo.ts';
import type { ImportsRepository } from './modules/imports/types.ts';
import { PostgresJourneyRepository } from './modules/journey/postgres_repo.ts';
import type { JourneyRepository } from './modules/journey/types.ts';
import { PostgresLearningRepository } from './modules/learning/postgres_repo.ts';
import type { LearningRepository } from './modules/learning/types.ts';
import { PostgresLibraryRepository } from './modules/library/postgres_repo.ts';
import type { LibraryRepository } from './modules/library/types.ts';
import { NotificationEventBus } from './modules/notifications/event_bus.ts';
import { PostgresNotificationsRepository } from './modules/notifications/postgres_repo.ts';
import { NotificationsService } from './modules/notifications/service.ts';
import { PostgresPrivacyRepository } from './modules/privacy/postgres_repo.ts';
import type { PrivacyRepository } from './modules/privacy/types.ts';
import { PostgresProjectsRepository } from './modules/projects/postgres_repo.ts';
import type { ProjectsRepository } from './modules/projects/types.ts';
import { PostgresSyncRepository } from './modules/sync/postgres_repo.ts';
import type { SyncRepository } from './modules/sync/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface BackendRuntime {
  config: BackendConfig;
  pool: Pool | null;
  localStore: LocalFileBackendStore | null;
  expectedMigrations: number;
  checkReadiness: () => Promise<DatabaseReadinessReport>;
  shutdown: () => Promise<void>;
}

export function mountBackendOnExpress(
  app: Express,
  rawEnv: Record<string, string | boolean | number | undefined> = process.env
): BackendRuntime {
  const config = loadBackendConfig(rawEnv);
  const migrationsDir = path.resolve(__dirname, 'db', 'migrations');
  const expectedMigrations = loadMigrationFiles(migrationsDir).length;

  if (config.TRUST_PROXY) {
    app.set('trust proxy', 1);
  }

  let pool: Pool | null = null;
  let localStore: LocalFileBackendStore | null = null;
  let authService: AuthService | undefined;
  let rateLimiter: RateLimiter | undefined;
  let learningRepo: LearningRepository | undefined;
  let journeyRepo: JourneyRepository | undefined;
  let libraryRepo: LibraryRepository | undefined;
  let importsRepo: ImportsRepository | undefined;
  let syncRepo: SyncRepository | undefined;
  let projectsRepo: ProjectsRepository | undefined;
  let privacyRepo: PrivacyRepository | undefined;
  let adminRepo: AdminRepository | undefined;
  let notificationsService: NotificationsService | undefined;

  if (config.AUTH_ENABLED && config.STORAGE_MODE === 'local_file') {
    localStore = createLocalFileBackendStore(config.LOCAL_DATA_DIR);
    rateLimiter = localStore.rateLimiter;
    learningRepo = localStore.learningRepo;
    journeyRepo = localStore.journeyRepo;
    libraryRepo = localStore.libraryRepo;
    importsRepo = localStore.importsRepo;
    syncRepo = localStore.syncRepo;
    projectsRepo = localStore.projectsRepo;
    privacyRepo = localStore.privacyRepo;
    adminRepo = localStore.adminRepo;
    notificationsService = new NotificationsService({
      repo: localStore.notificationsRepo,
      bus: new NotificationEventBus(),
    });
    const smtpConfigured = Boolean(rawEnv.SMTP_HOST);
    if (config.REQUIRE_EMAIL_VERIFICATION && !smtpConfigured) {
      const message =
        'REQUIRE_EMAIL_VERIFICATION=true with STORAGE_MODE=local_file needs SMTP_HOST configured; ' +
        'otherwise verification/reset emails can never be delivered and accounts stay locked out.';
      if (config.NODE_ENV === 'production') {
        throw new Error(message);
      }
      console.error(`[backend] WARNING (development): ${message}`);
    }
    if (!smtpConfigured && config.NODE_ENV === 'production') {
      console.error(
        '[backend] WARNING: local_file mode without SMTP_HOST: verification and password-reset emails will NOT be delivered.'
      );
    }
    const mail = smtpConfigured ? new SmtpMailTransport(config) : new InMemoryMailTransport();
    authService = new AuthService({ repo: localStore.authRepo, mail, config });
  } else if (config.AUTH_ENABLED && config.DATABASE_URL) {
    pool = createDatabasePool(config);
    const repo = new PostgresAuthRepository(pool);
    rateLimiter = new PostgresRateLimiter(pool);
    learningRepo = new PostgresLearningRepository(pool);
    journeyRepo = new PostgresJourneyRepository(pool);
    libraryRepo = new PostgresLibraryRepository(pool);
    importsRepo = new PostgresImportsRepository(pool);
    syncRepo = new PostgresSyncRepository(pool);
    projectsRepo = new PostgresProjectsRepository(pool);
    privacyRepo = new PostgresPrivacyRepository(pool);
    adminRepo = new PostgresAdminRepository(pool);
    notificationsService = new NotificationsService({
      repo: new PostgresNotificationsRepository(pool),
      bus: new NotificationEventBus(),
    });
    const mail = new SmtpMailTransport(config);
    authService = new AuthService({ repo, mail, config });
  }

  const checkReadiness = async (): Promise<DatabaseReadinessReport> => {
    if (!config.AUTH_ENABLED) {
      return { ready: true, mode: 'guest_only' };
    }
    if (localStore) {
      return { ready: true, mode: 'local_file' };
    }
    if (!pool) {
      return {
        ready: false,
        mode: 'database',
        expectedMigrations,
        reason: 'Database pool not initialized',
      };
    }
    return checkDatabaseReadiness(pool, expectedMigrations);
  };

  const apiV1 = createApiV1Router({
    config,
    checkReadiness,
    authService,
    rateLimiter,
    learningRepo,
    journeyRepo,
    libraryRepo,
    importsRepo,
    syncRepo,
    projectsRepo,
    privacyRepo,
    adminRepo,
    notificationsService,
    onAfterMutation: localStore ? () => localStore?.persistNow() : undefined,
  });
  app.use('/api/v1', apiV1);

  // Guard any other unknown /api/* route (leaving existing /api/chapters intact above this mount)
  app.use('/api', requestIdMiddleware, privateNoStoreMiddleware, apiNotFoundHandler, apiErrorHandler);

  if (config.NODE_ENV !== 'test') {
    console.log('[backend] Mounted /api/v1:', JSON.stringify(redactConfigForLog(config)));
  }

  return {
    config,
    pool,
    localStore,
    expectedMigrations,
    checkReadiness,
    shutdown: async () => {
      if (localStore) {
        try {
          localStore.persistNow();
        } catch {
          // Best-effort final flush on shutdown
        }
      }
      if (pool) {
        await pool.end();
        pool = null;
      }
    },
  };
}
