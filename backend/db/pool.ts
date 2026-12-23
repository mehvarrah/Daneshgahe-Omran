import { Pool, type PoolClient, type PoolConfig } from 'pg';
import type { BackendConfig } from '../config/env.ts';

export interface DatabaseReadinessReport {
  ready: boolean;
  mode: 'guest_only' | 'database' | 'local_file';
  latencyMs?: number;
  appliedMigrations?: number;
  expectedMigrations?: number;
  reason?: string;
}

export function buildPoolConfig(
  connectionString: string,
  config: Pick<
    BackendConfig,
    | 'DATABASE_SSL'
    | 'DATABASE_POOL_MAX'
    | 'DATABASE_POOL_IDLE_TIMEOUT_MS'
    | 'DATABASE_CONNECT_TIMEOUT_MS'
    | 'DATABASE_STATEMENT_TIMEOUT_MS'
  >
): PoolConfig {
  const ssl =
    config.DATABASE_SSL === 'require'
      ? { rejectUnauthorized: true }
      : config.DATABASE_SSL === 'prefer'
        ? { rejectUnauthorized: false }
        : false;

  return {
    connectionString,
    max: config.DATABASE_POOL_MAX,
    idleTimeoutMillis: config.DATABASE_POOL_IDLE_TIMEOUT_MS,
    connectionTimeoutMillis: config.DATABASE_CONNECT_TIMEOUT_MS,
    statement_timeout: config.DATABASE_STATEMENT_TIMEOUT_MS,
    application_name: 'daneshkade-omran-api',
    ssl,
  };
}

export function createDatabasePool(
  config: BackendConfig,
  overrideConnectionString?: string
): Pool {
  const connectionString = overrideConnectionString ?? config.DATABASE_URL;
  if (!connectionString) {
    throw new Error('Cannot create PostgreSQL pool: connection string is missing.');
  }
  const pool = new Pool(buildPoolConfig(connectionString, config));
  pool.on('error', (err) => {
    console.error('[backend/db] Unexpected idle PostgreSQL client error:', err.message);
  });
  return pool;
}

export async function withTransaction<T>(
  pool: Pool,
  fn: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // Preserve the original transaction error
    }
    throw err;
  } finally {
    client.release();
  }
}

export async function checkDatabaseReadiness(
  pool: Pool,
  expectedMigrationCount: number
): Promise<DatabaseReadinessReport> {
  const started = Date.now();
  try {
    await pool.query('SELECT 1');
    const res = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM schema_migrations`
    );
    const applied = Number.parseInt(res.rows[0]?.count ?? '0', 10);
    const latencyMs = Date.now() - started;

    if (applied < expectedMigrationCount) {
      return {
        ready: false,
        mode: 'database',
        latencyMs,
        appliedMigrations: applied,
        expectedMigrations: expectedMigrationCount,
        reason: 'Database migrations are pending',
      };
    }

    return {
      ready: true,
      mode: 'database',
      latencyMs,
      appliedMigrations: applied,
      expectedMigrations: expectedMigrationCount,
    };
  } catch {
    return {
      ready: false,
      mode: 'database',
      latencyMs: Date.now() - started,
      expectedMigrations: expectedMigrationCount,
      reason: 'Database unavailable or schema not initialized',
    };
  }
}
