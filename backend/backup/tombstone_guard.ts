import crypto from 'node:crypto';
import type { Pool } from 'pg';
import { withTransaction } from '../db/pool.ts';
import { decryptBackupBuffer, encryptBackupBuffer, type BackupManifest } from './crypto.ts';

export interface TombstoneEntry {
  userIdHashHex: string;
  emailHashHex: string;
  deletedAt: string;
}

export interface TombstoneLedgerV1 {
  schemaVersion: 1;
  ledgerFormat: 'daneshgahe_omran_tombstone_ledger_v1';
  exportedAt: string;
  entries: TombstoneEntry[];
}

export interface RestoredUserCandidate {
  id: string;
  email: string;
  createdAt: string;
}

export interface TombstoneEnforcementResult {
  ledgerTombstonesMerged: number;
  totalTombstonesInDb: number;
  resurrectedUserIdsPurged: string[];
  checkedUsersCount: number;
}

export const TOMBSTONE_LEDGER_ARCHIVE_NAME = 'tombstones-latest.enc';
export const TOMBSTONE_LEDGER_MANIFEST_NAME = 'tombstones-latest.enc.manifest.json';

export function normalizeEmailForTombstone(email: string): string {
  return email.trim().toLowerCase();
}

export function sha256HexUtf8(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

/**
 * Pure anti-resurrection matcher.
 * Any user present in a restored backup whose SHA-256(id) OR SHA-256(normalizedEmail)
 * matches a tombstone recorded at or after the user's createdAt timestamp MUST be purged
 * before the restored database accepts traffic.
 */
export function findResurrectedUserIds(
  restoredUsers: readonly RestoredUserCandidate[],
  tombstones: readonly TombstoneEntry[]
): string[] {
  if (restoredUsers.length === 0 || tombstones.length === 0) return [];

  const byUserIdHash = new Map<string, number>();
  const byEmailHash = new Map<string, number>();

  for (const t of tombstones) {
    const deletedMs = Date.parse(t.deletedAt);
    if (Number.isNaN(deletedMs)) continue;
    const uidKey = t.userIdHashHex.toLowerCase();
    const emailKey = t.emailHashHex.toLowerCase();

    const prevUid = byUserIdHash.get(uidKey);
    if (prevUid === undefined || deletedMs > prevUid) {
      byUserIdHash.set(uidKey, deletedMs);
    }
    const prevEmail = byEmailHash.get(emailKey);
    if (prevEmail === undefined || deletedMs > prevEmail) {
      byEmailHash.set(emailKey, deletedMs);
    }
  }

  const purged: string[] = [];
  for (const user of restoredUsers) {
    const createdMs = Date.parse(user.createdAt);
    const uidHash = sha256HexUtf8(user.id);
    const emailHash = sha256HexUtf8(normalizeEmailForTombstone(user.email));

    const uidDeletedMs = byUserIdHash.get(uidHash);
    const emailDeletedMs = byEmailHash.get(emailHash);

    const matchedByUid = uidDeletedMs !== undefined;
    const matchedByEmail =
      emailDeletedMs !== undefined && (Number.isNaN(createdMs) || createdMs <= emailDeletedMs);

    if (matchedByUid || matchedByEmail) {
      purged.push(user.id);
    }
  }

  return purged;
}

export function serializeAndEncryptTombstoneLedger(
  entries: readonly TombstoneEntry[],
  encryptionKey: string,
  now: Date = new Date()
): { archive: Buffer; manifest: BackupManifest; ledger: TombstoneLedgerV1 } {
  const ledger: TombstoneLedgerV1 = {
    schemaVersion: 1,
    ledgerFormat: 'daneshgahe_omran_tombstone_ledger_v1',
    exportedAt: now.toISOString(),
    entries: [...entries].sort((a, b) => a.userIdHashHex.localeCompare(b.userIdHashHex)),
  };

  const plaintext = Buffer.from(JSON.stringify(ledger, null, 2), 'utf8');
  const encrypted = encryptBackupBuffer(plaintext, encryptionKey, { compress: true });
  const manifest: BackupManifest = {
    formatVersion: 1,
    archiveFormat: 'OMRANBK1-AES256GCM',
    createdAt: ledger.exportedAt,
    archiveFilename: TOMBSTONE_LEDGER_ARCHIVE_NAME,
    dumpFormat: 'tombstone_ledger_json',
    plaintextSha256: encrypted.plaintextSha256,
    ciphertextSha256: encrypted.ciphertextSha256,
    plaintextBytes: encrypted.plaintextBytes,
    ciphertextBytes: encrypted.ciphertextBytes,
    kdf: encrypted.kdf,
    compressed: true,
    tombstoneCount: ledger.entries.length,
  };

  return { archive: encrypted.archive, manifest, ledger };
}

export function decryptAndParseTombstoneLedger(
  archive: Buffer,
  encryptionKey: string,
  manifest?: Pick<BackupManifest, 'ciphertextSha256' | 'plaintextSha256'>
): TombstoneLedgerV1 {
  const { plaintext } = decryptBackupBuffer(archive, encryptionKey, manifest);
  const parsed = JSON.parse(plaintext.toString('utf8')) as Partial<TombstoneLedgerV1>;
  if (
    parsed.schemaVersion !== 1 ||
    parsed.ledgerFormat !== 'daneshgahe_omran_tombstone_ledger_v1' ||
    !Array.isArray(parsed.entries)
  ) {
    throw new Error('Invalid decrypted tombstone ledger format');
  }

  const entries: TombstoneEntry[] = parsed.entries.map((e) => {
    if (
      typeof e.userIdHashHex !== 'string' ||
      !/^[0-9a-f]{64}$/i.test(e.userIdHashHex) ||
      typeof e.emailHashHex !== 'string' ||
      !/^[0-9a-f]{64}$/i.test(e.emailHashHex) ||
      typeof e.deletedAt !== 'string'
    ) {
      throw new Error('Malformed tombstone entry in ledger');
    }
    return {
      userIdHashHex: e.userIdHashHex.toLowerCase(),
      emailHashHex: e.emailHashHex.toLowerCase(),
      deletedAt: e.deletedAt,
    };
  });

  return {
    schemaVersion: 1,
    ledgerFormat: 'daneshgahe_omran_tombstone_ledger_v1',
    exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
    entries,
  };
}

export async function exportTombstoneEntriesFromPg(pool: Pool): Promise<TombstoneEntry[]> {
  const res = await pool.query<{
    user_id_hash: Buffer;
    email_hash: Buffer;
    deleted_at: Date;
  }>(
    `SELECT user_id_hash, email_hash, deleted_at
     FROM deleted_account_tombstones
     ORDER BY deleted_at ASC`
  );
  return res.rows.map((row) => ({
    userIdHashHex: Buffer.from(row.user_id_hash).toString('hex'),
    emailHashHex: Buffer.from(row.email_hash).toString('hex'),
    deletedAt: new Date(String(row.deleted_at)).toISOString(),
  }));
}

/**
 * Merges an off-host tombstone ledger into a restored PostgreSQL database and purges any
 * resurrected accounts (with ON DELETE CASCADE across sessions, progress, notes, projects, exams)
 * inside a single atomic transaction.
 */
export async function enforceTombstonesAfterRestorePg(
  pool: Pool,
  externalLedger?: TombstoneLedgerV1 | null
): Promise<TombstoneEnforcementResult> {
  return withTransaction(pool, async (client) => {
    let ledgerTombstonesMerged = 0;

    if (externalLedger && externalLedger.entries.length > 0) {
      for (const entry of externalLedger.entries) {
        await client.query(
          `INSERT INTO deleted_account_tombstones (user_id_hash, email_hash, deleted_at)
           VALUES ($1, $2, $3::timestamptz)
           ON CONFLICT (user_id_hash) DO UPDATE SET
             email_hash = EXCLUDED.email_hash,
             deleted_at = GREATEST(deleted_account_tombstones.deleted_at, EXCLUDED.deleted_at)`,
          [Buffer.from(entry.userIdHashHex, 'hex'), Buffer.from(entry.emailHashHex, 'hex'), entry.deletedAt]
        );
        ledgerTombstonesMerged += 1;
      }
    }

    const tombstoneRes = await client.query<{
      user_id_hash: Buffer;
      email_hash: Buffer;
      deleted_at: Date;
    }>(`SELECT user_id_hash, email_hash, deleted_at FROM deleted_account_tombstones`);

    const allTombstones: TombstoneEntry[] = tombstoneRes.rows.map((row) => ({
      userIdHashHex: Buffer.from(row.user_id_hash).toString('hex'),
      emailHashHex: Buffer.from(row.email_hash).toString('hex'),
      deletedAt: new Date(String(row.deleted_at)).toISOString(),
    }));

    const usersRes = await client.query<{ id: string; email: string; created_at: Date }>(
      `SELECT id, email, created_at FROM users`
    );

    const candidates: RestoredUserCandidate[] = usersRes.rows.map((row) => ({
      id: String(row.id),
      email: String(row.email),
      createdAt: new Date(String(row.created_at)).toISOString(),
    }));

    const resurrectedIds = findResurrectedUserIds(candidates, allTombstones);

    if (resurrectedIds.length > 0) {
      await client.query(`DELETE FROM users WHERE id = ANY($1::uuid[])`, [resurrectedIds]);
      await client.query(
        `INSERT INTO audit_logs (actor_user_id, action, outcome, metadata_redacted)
         VALUES (NULL, 'restore.tombstone_purged', 'ok', $1::jsonb)`,
        [JSON.stringify({ purgedCount: resurrectedIds.length })]
      );
    }

    return {
      ledgerTombstonesMerged,
      totalTombstonesInDb: allTombstones.length,
      resurrectedUserIdsPurged: resurrectedIds,
      checkedUsersCount: candidates.length,
    };
  });
}
