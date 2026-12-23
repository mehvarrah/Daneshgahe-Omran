import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';
import { Pool } from 'pg';
import { SmtpMailTransport } from '../infra/mail/transport.ts';
import { dispatchBackupFailureAlert, redactBackupErrorMessage, type BackupFailureAlert } from './alerts.ts';
import {
  decryptBackupBuffer,
  encryptBackupBuffer,
  validateBackupKeyMaterial,
  type BackupManifest,
} from './crypto.ts';
import {
  buildBackupArchiveFilename,
  buildBackupManifestFilename,
  MAX_ENCRYPTED_BACKUP_RETENTION_DAYS,
} from './retention.ts';
import {
  applyRetentionPruning,
  LocalDirectoryBackupTarget,
  syncArtifactToOffHostS3,
  type S3UploadConfig,
} from './storage.ts';
import {
  exportTombstoneEntriesFromPg,
  serializeAndEncryptTombstoneLedger,
  TOMBSTONE_LEDGER_ARCHIVE_NAME,
  TOMBSTONE_LEDGER_MANIFEST_NAME,
} from './tombstone_guard.ts';

const execFileAsync = promisify(execFile);

export interface PgConnectionParams {
  host: string;
  port: string;
  user: string;
  password: string;
  database: string;
  sslMode?: string;
}

export function parsePostgresUrlForCli(rawUrl: string): PgConnectionParams {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:') {
    throw new Error('Database URL must start with postgres:// or postgresql://');
  }
  const database = decodeURIComponent(parsed.pathname.replace(/^\/+/, ''));
  if (!database) {
    throw new Error('Database URL must include a database name');
  }
  return {
    host: parsed.hostname || '127.0.0.1',
    port: parsed.port || '5432',
    user: decodeURIComponent(parsed.username || 'postgres'),
    password: decodeURIComponent(parsed.password || ''),
    database,
    sslMode: parsed.searchParams.get('sslmode') || undefined,
  };
}

export interface EncryptedPgBackupOptions {
  databaseUrl: string;
  encryptionKey: string;
  backupDir: string;
  retentionDays?: number;
  now?: Date;
  offHostS3?: S3UploadConfig;
}

export interface EncryptedPgBackupReport {
  archiveFilename: string;
  manifestFilename: string;
  archivePath: string;
  manifestPath: string;
  manifest: BackupManifest;
  tombstoneCount: number;
  prunedArchives: string[];
  offHostUploaded: boolean;
  durationsMs: {
    pgDumpMs: number;
    encryptAndVerifyMs: number;
    tombstoneExportMs: number;
    offHostUploadMs: number;
    pruneMs: number;
    totalMs: number;
  };
}

export async function runEncryptedPgBackup(
  options: EncryptedPgBackupOptions
): Promise<EncryptedPgBackupReport> {
  const startedAt = Date.now();
  validateBackupKeyMaterial(options.encryptionKey);
  const conn = parsePostgresUrlForCli(options.databaseUrl);
  const now = options.now ?? new Date();
  const target = new LocalDirectoryBackupTarget(options.backupDir);

  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'omran-pgdump-'));
  const rawDumpPath = path.join(tempDir, 'dump.custom');

  try {
    // 1. Dump PostgreSQL database in custom binary format with UTF-8 encoding
    const dumpStart = Date.now();
    const env: NodeJS.ProcessEnv = {
      ...process.env,
      PGPASSWORD: conn.password,
    };
    if (conn.sslMode) env.PGSSLMODE = conn.sslMode;

    await execFileAsync(
      'pg_dump',
      [
        '--format=custom',
        '--no-owner',
        '--no-privileges',
        '--encoding=UTF8',
        '--host',
        conn.host,
        '--port',
        conn.port,
        '--username',
        conn.user,
        '--file',
        rawDumpPath,
        conn.database,
      ],
      { env, timeout: 300_000 }
    );
    const dumpBuffer = await fs.readFile(rawDumpPath);
    const pgDumpMs = Date.now() - dumpStart;

    // 2. Encrypt with AES-256-GCM + verify decrypt/SHA-256 integrity before storing
    const encryptStart = Date.now();
    const archiveFilename = buildBackupArchiveFilename(now);
    const manifestFilename = buildBackupManifestFilename(archiveFilename);
    const encrypted = encryptBackupBuffer(dumpBuffer, options.encryptionKey, { compress: true });

    // Immediate self-verification: ensure archive decrypts cleanly & SHA-256 matches
    const verified = decryptBackupBuffer(encrypted.archive, options.encryptionKey, {
      ciphertextSha256: encrypted.ciphertextSha256,
      plaintextSha256: encrypted.plaintextSha256,
    });
    if (verified.plaintextSha256 !== encrypted.plaintextSha256) {
      throw new Error('Post-encryption self-verification failed');
    }

    // 3. Export encrypted off-host Tombstone Ledger (only SHA-256 hashes, zero PII)
    const tombStart = Date.now();
    const pool = new Pool({ connectionString: options.databaseUrl, max: 2 });
    let tombstoneCount = 0;
    let tombstoneArchivePath = '';
    let tombstoneManifestPath = '';
    try {
      const tombstones = await exportTombstoneEntriesFromPg(pool);
      tombstoneCount = tombstones.length;
      const ledgerPack = serializeAndEncryptTombstoneLedger(tombstones, options.encryptionKey, now);
      tombstoneArchivePath = await target.writeArtifact(TOMBSTONE_LEDGER_ARCHIVE_NAME, ledgerPack.archive);
      tombstoneManifestPath = await target.writeArtifact(
        TOMBSTONE_LEDGER_MANIFEST_NAME,
        Buffer.from(JSON.stringify(ledgerPack.manifest, null, 2), 'utf8')
      );
    } finally {
      await pool.end();
    }
    const tombstoneExportMs = Date.now() - tombStart;

    const manifest: BackupManifest = {
      formatVersion: 1,
      archiveFormat: 'OMRANBK1-AES256GCM',
      createdAt: now.toISOString(),
      archiveFilename,
      dumpFormat: 'pg_dump_custom',
      plaintextSha256: encrypted.plaintextSha256,
      ciphertextSha256: encrypted.ciphertextSha256,
      plaintextBytes: encrypted.plaintextBytes,
      ciphertextBytes: encrypted.ciphertextBytes,
      kdf: encrypted.kdf,
      compressed: true,
      tombstoneCount,
    };

    const archivePath = await target.writeArtifact(archiveFilename, encrypted.archive);
    const manifestPath = await target.writeArtifact(
      manifestFilename,
      Buffer.from(JSON.stringify(manifest, null, 2), 'utf8')
    );
    const encryptAndVerifyMs = Date.now() - encryptStart - tombstoneExportMs;

    // 4. Optional vendor-neutral off-host S3-compatible upload
    const uploadStart = Date.now();
    let offHostUploaded = false;
    if (options.offHostS3) {
      await syncArtifactToOffHostS3(archivePath, archiveFilename, options.offHostS3);
      await syncArtifactToOffHostS3(manifestPath, manifestFilename, options.offHostS3);
      await syncArtifactToOffHostS3(tombstoneArchivePath, TOMBSTONE_LEDGER_ARCHIVE_NAME, options.offHostS3);
      await syncArtifactToOffHostS3(tombstoneManifestPath, TOMBSTONE_LEDGER_MANIFEST_NAME, options.offHostS3);
      offHostUploaded = true;
    }
    const offHostUploadMs = Date.now() - uploadStart;

    // 5. Enforce 30-day bounded retention
    const pruneStart = Date.now();
    const retentionDays = options.retentionDays ?? MAX_ENCRYPTED_BACKUP_RETENTION_DAYS;
    const retentionPlan = await applyRetentionPruning(target, { now, retentionDays });
    const pruneMs = Date.now() - pruneStart;

    return {
      archiveFilename,
      manifestFilename,
      archivePath,
      manifestPath,
      manifest,
      tombstoneCount,
      prunedArchives: retentionPlan.prune,
      offHostUploaded,
      durationsMs: {
        pgDumpMs,
        encryptAndVerifyMs: Math.max(0, encryptAndVerifyMs),
        tombstoneExportMs,
        offHostUploadMs,
        pruneMs,
        totalMs: Date.now() - startedAt,
      },
    };
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}

async function runCli(): Promise<void> {
  const startedAt = Date.now();
  const databaseUrl =
    process.env.DATABASE_BACKUP_URL || process.env.DATABASE_MIGRATOR_URL || process.env.DATABASE_URL;
  const encryptionKey = process.env.BACKUP_ENCRYPTION_KEY;
  const backupDir = process.env.BACKUP_DIR || './backups';
  const retentionDays = process.env.BACKUP_RETENTION_DAYS
    ? Number.parseInt(process.env.BACKUP_RETENTION_DAYS, 10)
    : MAX_ENCRYPTED_BACKUP_RETENTION_DAYS;

  if (!databaseUrl) {
    throw new Error('DATABASE_BACKUP_URL (or DATABASE_MIGRATOR_URL / DATABASE_URL) is required');
  }
  if (!encryptionKey) {
    throw new Error('BACKUP_ENCRYPTION_KEY is required for encrypted backups');
  }

  const offHostS3 = process.env.BACKUP_S3_BUCKET_URI
    ? {
        bucketUri: process.env.BACKUP_S3_BUCKET_URI,
        endpointUrl: process.env.BACKUP_S3_ENDPOINT_URL || undefined,
        cliBinary: (process.env.BACKUP_S3_CLI === 'rclone' ? 'rclone' : 'aws') as 'aws' | 'rclone',
      }
    : undefined;

  try {
    const report = await runEncryptedPgBackup({
      databaseUrl,
      encryptionKey,
      backupDir,
      retentionDays,
      offHostS3,
    });
    console.log(JSON.stringify({ ok: true, ...report }, null, 2));
  } catch (err) {
    const alert: BackupFailureAlert = {
      stage: 'pg_dump',
      errorCode: 'BACKUP_FAILED',
      messageRedacted: redactBackupErrorMessage(err instanceof Error ? err.message : String(err)),
      occurredAt: new Date().toISOString(),
      durationMs: Date.now() - startedAt,
    };

    const alertEmailTo = process.env.BACKUP_ALERT_EMAIL || undefined;
    const webhookUrl = process.env.BACKUP_ALERT_WEBHOOK_URL || undefined;
    const mail =
      alertEmailTo && process.env.SMTP_HOST
        ? new SmtpMailTransport({
            SMTP_HOST: process.env.SMTP_HOST,
            SMTP_PORT: Number.parseInt(process.env.SMTP_PORT || '1025', 10),
            SMTP_SECURE: process.env.SMTP_SECURE === 'true',
            SMTP_FROM: process.env.SMTP_FROM || 'no-reply@daneshkade-omran.local',
            SMTP_USER: process.env.SMTP_USER || undefined,
            SMTP_PASS: process.env.SMTP_PASS || undefined,
          })
        : undefined;

    if (mail || webhookUrl) {
      await dispatchBackupFailureAlert(alert, { mail, alertEmailTo, webhookUrl });
    }
    console.error(JSON.stringify({ ok: false, alert }, null, 2));
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void runCli();
}
