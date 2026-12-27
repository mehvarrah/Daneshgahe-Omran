import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';
import { Pool } from 'pg';
import { decryptBackupBuffer, type BackupManifest } from './crypto.ts';
import { parsePostgresUrlForCli } from './pg_backup.ts';
import {
  decryptAndParseTombstoneLedger,
  enforceTombstonesAfterRestorePg,
  type TombstoneEnforcementResult,
  type TombstoneLedgerV1,
} from './tombstone_guard.ts';

const execFileAsync = promisify(execFile);

export interface EncryptedPgRestoreOptions {
  targetDatabaseUrl: string;
  archivePath: string;
  manifestPath?: string;
  encryptionKey: string;
  tombstoneLedgerArchivePath?: string;
  tombstoneLedgerManifestPath?: string;
  allowNonEmptyTarget?: boolean;
  appRoleName?: string;
  /**
   * Restoring without the off-host tombstone ledger can resurrect
   * accounts deleted after the backup. Refused by default; set only
   * for a deliberate, documented exception.
   */
  allowMissingTombstoneLedger?: boolean;
}

export interface EncryptedPgRestoreReport {
  archivePath: string;
  plaintextSha256: string;
  plaintextBytes: number;
  tombstoneEnforcement: TombstoneEnforcementResult;
  durationsMs: {
    decryptAndVerifyMs: number;
    pgRestoreMs: number;
    tombstoneEnforceMs: number;
    totalMs: number;
  };
}

async function isDatabaseEmpty(pool: Pool): Promise<boolean> {
  const res = await pool.query<{ table_count: string }>(
    `SELECT COUNT(*)::text AS table_count
     FROM information_schema.tables
     WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`
  );
  return Number.parseInt(res.rows[0]?.table_count ?? '0', 10) === 0;
}

export async function runEncryptedPgRestore(
  options: EncryptedPgRestoreOptions
): Promise<EncryptedPgRestoreReport> {
  const startedAt = Date.now();
  if (!options.tombstoneLedgerArchivePath && !options.allowMissingTombstoneLedger) {
    throw new Error(
      'Refusing to restore without the tombstone ledger: accounts deleted after this backup could be resurrected. ' +
        'Provide tombstoneLedgerArchivePath (RESTORE_TOMBSTONE_ARCHIVE_PATH) or explicitly pass allowMissingTombstoneLedger / --allow-no-tombstone-ledger.'
    );
  }
  const conn = parsePostgresUrlForCli(options.targetDatabaseUrl);

  // 1. Read, verify manifest SHA-256 & decrypt archive BEFORE modifying target database
  const decryptStart = Date.now();
  const archiveBuf = await fs.readFile(options.archivePath);
  let manifest: BackupManifest | undefined;
  if (options.manifestPath) {
    const rawManifest = await fs.readFile(options.manifestPath, 'utf8');
    manifest = JSON.parse(rawManifest) as BackupManifest;
  }
  const decrypted = decryptBackupBuffer(archiveBuf, options.encryptionKey, manifest);

  let externalLedger: TombstoneLedgerV1 | null = null;
  if (options.tombstoneLedgerArchivePath) {
    const ledgerArchive = await fs.readFile(options.tombstoneLedgerArchivePath);
    let ledgerManifest: BackupManifest | undefined;
    if (options.tombstoneLedgerManifestPath) {
      ledgerManifest = JSON.parse(
        await fs.readFile(options.tombstoneLedgerManifestPath, 'utf8')
      ) as BackupManifest;
    }
    externalLedger = decryptAndParseTombstoneLedger(
      ledgerArchive,
      options.encryptionKey,
      ledgerManifest
    );
  }
  const decryptAndVerifyMs = Date.now() - decryptStart;

  // 2. Safety rail: refuse to overwrite a non-empty database unless explicitly permitted
  const pool = new Pool({ connectionString: options.targetDatabaseUrl, max: 3 });
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'omran-pgrestore-'));
  const dumpFile = path.join(tempDir, 'restored.custom');

  try {
    const empty = await isDatabaseEmpty(pool);
    if (!empty && !options.allowNonEmptyTarget) {
      throw new Error(
        'Target database is NOT empty. Refusing to restore without explicit allowNonEmptyTarget / --allow-clean.'
      );
    }

    await fs.writeFile(dumpFile, decrypted.plaintext, { mode: 0o600 });

    // 3. Execute pg_restore atomically
    const restoreStart = Date.now();
    const env: NodeJS.ProcessEnv = {
      ...process.env,
      PGPASSWORD: conn.password,
    };
    if (conn.sslMode) env.PGSSLMODE = conn.sslMode;

    const restoreArgs = [
      '--no-owner',
      '--no-privileges',
      '--exit-on-error',
      '--single-transaction',
      '--host',
      conn.host,
      '--port',
      conn.port,
      '--username',
      conn.user,
      '--dbname',
      conn.database,
    ];
    if (options.allowNonEmptyTarget) {
      restoreArgs.push('--clean', '--if-exists');
    }
    restoreArgs.push(dumpFile);

    await execFileAsync('pg_restore', restoreArgs, { env, timeout: 300_000 });

    // Re-apply least-privilege runtime grants for omran_app if present
    const appRole = options.appRoleName ?? 'omran_app';
    if (/^[a-z_][a-z0-9_]*$/.test(appRole)) {
      const roleExists = await pool.query<{ exists: boolean }>(
        `SELECT EXISTS(SELECT 1 FROM pg_roles WHERE rolname = $1) AS exists`,
        [appRole]
      );
      if (roleExists.rows[0]?.exists) {
        await pool.query(`GRANT USAGE ON SCHEMA public TO "${appRole}"`);
        await pool.query(`GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO "${appRole}"`);
        await pool.query(`GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO "${appRole}"`);
      }
    }
    const pgRestoreMs = Date.now() - restoreStart;

    // 4. Enforce off-host Tombstone Ledger so older backups can NEVER reactivate deleted accounts
    const tombStart = Date.now();
    const tombstoneEnforcement = await enforceTombstonesAfterRestorePg(pool, externalLedger);
    const tombstoneEnforceMs = Date.now() - tombStart;

    return {
      archivePath: options.archivePath,
      plaintextSha256: decrypted.plaintextSha256,
      plaintextBytes: decrypted.plaintext.byteLength,
      tombstoneEnforcement,
      durationsMs: {
        decryptAndVerifyMs,
        pgRestoreMs,
        tombstoneEnforceMs,
        totalMs: Date.now() - startedAt,
      },
    };
  } finally {
    await pool.end();
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}

async function runCli(): Promise<void> {
  const targetDatabaseUrl = process.env.RESTORE_TARGET_DATABASE_URL || process.env.DATABASE_MIGRATOR_URL;
  const encryptionKey = process.env.BACKUP_ENCRYPTION_KEY;
  const archivePath = process.env.RESTORE_ARCHIVE_PATH || process.argv[2];
  const manifestPath =
    process.env.RESTORE_MANIFEST_PATH || (archivePath ? `${archivePath}.manifest.json` : undefined);
  const tombstoneLedgerArchivePath = process.env.RESTORE_TOMBSTONE_ARCHIVE_PATH || undefined;
  const tombstoneLedgerManifestPath =
    process.env.RESTORE_TOMBSTONE_MANIFEST_PATH ||
    (tombstoneLedgerArchivePath ? `${tombstoneLedgerArchivePath}.manifest.json` : undefined);
  const allowNonEmptyTarget = process.argv.includes('--allow-clean');
  const allowMissingTombstoneLedger = process.argv.includes('--allow-no-tombstone-ledger');

  if (!targetDatabaseUrl) {
    throw new Error('RESTORE_TARGET_DATABASE_URL (or DATABASE_MIGRATOR_URL) is required');
  }
  if (!encryptionKey) {
    throw new Error('BACKUP_ENCRYPTION_KEY is required');
  }
  if (!archivePath) {
    throw new Error('RESTORE_ARCHIVE_PATH (or first CLI argument) is required');
  }

  const report = await runEncryptedPgRestore({
    targetDatabaseUrl,
    archivePath,
    manifestPath,
    encryptionKey,
    tombstoneLedgerArchivePath,
    tombstoneLedgerManifestPath,
    allowNonEmptyTarget,
    allowMissingTombstoneLedger,
  });
  console.log(JSON.stringify({ ok: true, ...report }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void runCli();
}
