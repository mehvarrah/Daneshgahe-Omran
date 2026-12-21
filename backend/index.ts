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
import { SmtpMailTransport } from './infra/mail/transport.ts';
import { PostgresAuthRepository, PostgresRateLimiter } from './modules/auth/postgres_repo.ts';
import { AuthService } from './modules/auth/service.ts';
import { PostgresImportsRepository } from './modules/imports/postgres_repo.ts';
import { PostgresLearningRepository } from './modules/learning/postgres_repo.ts';
import { PostgresLibraryRepository } from './modules/library/postgres_repo.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface BackendRuntime {
  config: BackendConfig;
  pool: Pool | null;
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
  let authService: AuthService | undefined;
  let rateLimiter: PostgresRateLimiter | undefined;
  let learningRepo: PostgresLearningRepository | undefined;
  let libraryRepo: PostgresLibraryRepository | undefined;
  let importsRepo: PostgresImportsRepository | undefined;
  if (config.AUTH_ENABLED && config.DATABASE_URL) {
    pool = createDatabasePool(config);
    const repo = new PostgresAuthRepository(pool);
    rateLimiter = new PostgresRateLimiter(pool);
    learningRepo = new PostgresLearningRepository(pool);
    libraryRepo = new PostgresLibraryRepository(pool);
    importsRepo = new PostgresImportsRepository(pool);
    const mail = new SmtpMailTransport(config);
    authService = new AuthService({ repo, mail, config });
  }

  const checkReadiness = async (): Promise<DatabaseReadinessReport> => {
    if (!config.AUTH_ENABLED) {
      return { ready: true, mode: 'guest_only' };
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
    libraryRepo,
    importsRepo,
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
    expectedMigrations,
    checkReadiness,
    shutdown: async () => {
      if (pool) {
        await pool.end();
        pool = null;
      }
    },
  };
}
