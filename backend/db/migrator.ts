import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Pool } from 'pg';
import { withTransaction } from './pool.ts';

export interface MigrationFile {
  version: string;
  name: string;
  filePath: string;
  sql: string;
  checksum: string;
}

export interface MigrationRunSummary {
  appliedNow: string[];
  alreadyApplied: string[];
  totalAvailable: number;
}

const MIGRATION_FILE_RE = /^(\d{3,4})_([a-z0-9_]+)\.sql$/;

export function computeSqlChecksum(sql: string): string {
  return crypto.createHash('sha256').update(sql.replace(/\r\n/g, '\n'), 'utf8').digest('hex');
}

export function loadMigrationFiles(migrationsDir: string): MigrationFile[] {
  if (!fs.existsSync(migrationsDir)) {
    throw new Error(`Migrations directory not found: ${migrationsDir}`);
  }
  const entries = fs
    .readdirSync(migrationsDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.sql'))
    .map((entry) => entry.name)
    .sort();

  const seenVersions = new Set<string>();
  const migrations: MigrationFile[] = [];

  for (const filename of entries) {
    const match = MIGRATION_FILE_RE.exec(filename);
    if (!match) {
      throw new Error(
        `Invalid migration filename "${filename}". Expected NNN_snake_case.sql (e.g. 001_initial_schema.sql).`
      );
    }
    const version = match[1];
    const name = match[2];
    if (seenVersions.has(version)) {
      throw new Error(`Duplicate migration version detected: ${version}`);
    }
    seenVersions.add(version);

    const filePath = path.join(migrationsDir, filename);
    const sql = fs.readFileSync(filePath, 'utf8');
    if (sql.trim().length === 0) {
      throw new Error(`Migration file "${filename}" is empty.`);
    }

    migrations.push({
      version,
      name,
      filePath,
      sql,
      checksum: computeSqlChecksum(sql),
    });
  }

  return migrations;
}

export async function runMigrations(
  pool: Pool,
  migrationsDir: string
): Promise<MigrationRunSummary> {
  const migrations = loadMigrationFiles(migrationsDir);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      checksum TEXT NOT NULL,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const existingRes = await pool.query<{ version: string; checksum: string }>(
    'SELECT version, checksum FROM schema_migrations ORDER BY version ASC'
  );
  const appliedMap = new Map(existingRes.rows.map((row) => [row.version, row.checksum]));

  const appliedNow: string[] = [];
  const alreadyApplied: string[] = [];

  for (const mig of migrations) {
    const prevChecksum = appliedMap.get(mig.version);
    if (prevChecksum) {
      if (prevChecksum !== mig.checksum) {
        throw new Error(
          `Checksum mismatch for already-applied migration ${mig.version}_${mig.name}. Never modify applied migrations; create a new numbered migration instead.`
        );
      }
      alreadyApplied.push(`${mig.version}_${mig.name}`);
      continue;
    }

    await withTransaction(pool, async (client) => {
      await client.query(mig.sql);
      await client.query(
        'INSERT INTO schema_migrations (version, name, checksum) VALUES ($1, $2, $3)',
        [mig.version, mig.name, mig.checksum]
      );
    });
    appliedNow.push(`${mig.version}_${mig.name}`);
  }

  return {
    appliedNow,
    alreadyApplied,
    totalAvailable: migrations.length,
  };
}
