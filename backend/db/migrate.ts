import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBackendConfig } from '../config/env.ts';
import { createDatabasePool } from './pool.ts';
import { runMigrations } from './migrator.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  const config = loadBackendConfig(process.env);
  const migratorUrl = config.DATABASE_MIGRATOR_URL ?? config.DATABASE_URL;
  if (!migratorUrl) {
    console.error(
      '[backend/migrate] Missing DATABASE_MIGRATOR_URL (or DATABASE_URL for local dev).'
    );
    process.exit(1);
  }

  const pool = createDatabasePool(config, migratorUrl);
  try {
    const migrationsDir = path.resolve(__dirname, 'migrations');
    const summary = await runMigrations(pool, migrationsDir);
    console.log(
      `[backend/migrate] Complete: appliedNow=${summary.appliedNow.length}, alreadyApplied=${summary.alreadyApplied.length}, total=${summary.totalAvailable}`
    );
    if (summary.appliedNow.length > 0) {
      console.log('[backend/migrate] Applied:', summary.appliedNow.join(', '));
    }
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('[backend/migrate] Failed:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
