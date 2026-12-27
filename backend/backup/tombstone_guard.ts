import crypto from 'node:crypto';
import type { Pool } from 'pg';
import {
  decryptBackupBuffer,
  encryptBackupBuffer,
  type BackupManifest,
} from './crypto.ts';

/**
 * Anti-resurrection tombstone ledger.
 *
 * When an account is deleted, only SHA-256 hashes of the user id and the
 * normalized email are kept (deleted_account_tombstones). Each backup run
 * exports those hashes into an encrypted off-host ledger
 * (tombstones-latest.enc + manifest). After restoring an older backup,
 * enforceTombstonesAfterRestorePg() purges any restored account that was
 * deleted after that backup was taken, so a deleted account can never be
 * reactivated by a restore. A fresh re-registration with the same email
 * but a new user id created after the deletion is NOT purged.
 */

export const TOMBSTONE_LEDGER_ARCHIVE_NAME = 'tombstones-latest.enc';
export const TOMBSTONE_LEDGER_MANIFEST_NAME = 'tombstones-latest.enc.manifest.json';

export interface TombstoneLedgerEntry {
  readonly userIdHashHex: string;
  readonly emailHashHex: string;
  readonly deletedAt: string;
}

export interface TombstoneLedgerV1 {
  readonly formatVersion: 1;
  readonly kind: 'tombstone_ledger';
  readonly exportedAt: string;
  readonly entries: readonly TombstoneLedgerEntry[];
}

export interface EncryptedTombstoneLedger {
  readonly archive: Buffer;
  readonly manifest: BackupManifest;
}

export interface TombstoneEnforcementResult {
  readonly resurrectedUserIdsPurged: readonly string[];
  readonly tombstonesRecorded: number;
}

export function normalizeEmailForTombstone(email: string): string {
  return email.trim().toLowerCase();
}

export function sha256HexUtf8(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

const HASH_HEX_RE = /^[0-9a-f]{64}$/i;

function validateEntry(entry: TombstoneLedgerEntry): TombstoneLedgerEntry {
  if (!HASH_HEX_RE.test(entry.userIdHashHex) || !HASH_HEX_RE.test(entry.emailHashHex)) {
    throw new Error('Tombstone ledger entry hashes must be 64-character SHA-256 hex');
  }
  const deletedAt = new Date(entry.deletedAt);
  if (Number.isNaN(deletedAt.getTime())) {
    throw new Error('Tombstone ledger entry deletedAt must be a valid ISO timestamp');
  }
  return {
    userIdHashHex: entry.userIdHashHex.toLowerCase(),
    emailHashHex: entry.emailHashHex.toLowerCase(),
    deletedAt: deletedAt.toISOString(),
  };
}

export function serializeAndEncryptTombstoneLedger(
  entries: readonly TombstoneLedgerEntry[],
  encryptionKey: string,
  now: Date = new Date()
): EncryptedTombstoneLedger {
  const ledger: TombstoneLedgerV1 = {
    formatVersion: 1,
    kind: 'tombstone_ledger',
    exportedAt: now.toISOString(),
    entries: entries.map(validateEntry),
  };
  const plaintext = Buffer.from(JSON.stringify(ledger), 'utf8');
  const encrypted = encryptBackupBuffer(plaintext, encryptionKey, { compress: true });
  const manifest: BackupManifest = {
    formatVersion: 1,
    archiveFormat: 'OMRANBK1-AES256GCM',
    createdAt: now.toISOString(),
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
  return { archive: encrypted.archive, manifest };
}

export function decryptAndParseTombstoneLedger(
  archive: Buffer,
  encryptionKey: string,
  manifest?: Pick<BackupManifest, 'ciphertextSha256' | 'plaintextSha256'> | null
): TombstoneLedgerV1 {
  const decrypted = decryptBackupBuffer(archive, encryptionKey, manifest ?? undefined);
  let parsed: unknown;
  try {
    parsed = JSON.parse(decrypted.plaintext.toString('utf8'));
  } catch {
    throw new Error('Tombstone ledger plaintext is not valid JSON');
  }
  const ledger = parsed as Partial<TombstoneLedgerV1>;
  if (
    ledger.formatVersion !== 1 ||
    ledger.kind !== 'tombstone_ledger' ||
    !Array.isArray(ledger.entries) ||
    typeof ledger.exportedAt !== 'string'
  ) {
    throw new Error('Tombstone ledger has an unsupported format');
  }
  return {
    formatVersion: 1,
    kind: 'tombstone_ledger',
    exportedAt: ledger.exportedAt,
    entries: ledger.entries.map((entry) =>
      validateEntry(entry as TombstoneLedgerEntry)
    ),
  };
}

export async function exportTombstoneEntriesFromPg(
  pool: Pool
): Promise<TombstoneLedgerEntry[]> {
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
    userIdHashHex: row.user_id_hash.toString('hex'),
    emailHashHex: row.email_hash.toString('hex'),
    deletedAt: row.deleted_at.toISOString(),
  }));
}

export interface ResurrectionCandidate {
  readonly id: string;
  readonly email: string;
  readonly createdAt: string | Date;
}

/**
 * Pure anti-resurrection check: a restored user is resurrected when its
 * id hash matches a tombstone, or when its email hash matches a
 * tombstone and the account was created at or before the deletion
 * (a genuinely new account registered after deletion is kept).
 */
export function findResurrectedUserIds(
  users: readonly ResurrectionCandidate[],
  entries: readonly TombstoneLedgerEntry[]
): string[] {
  const byUserIdHash = new Map(entries.map((e) => [e.userIdHashHex.toLowerCase(), e]));
  const byEmailHash = new Map(entries.map((e) => [e.emailHashHex.toLowerCase(), e]));
  const purged: string[] = [];
  for (const user of users) {
    if (byUserIdHash.has(sha256HexUtf8(user.id))) {
      purged.push(user.id);
      continue;
    }
    const emailEntry = byEmailHash.get(
      sha256HexUtf8(normalizeEmailForTombstone(user.email))
    );
    if (emailEntry) {
      const createdMs = new Date(user.createdAt).getTime();
      const deletedMs = new Date(emailEntry.deletedAt).getTime();
      if (!Number.isNaN(createdMs) && createdMs <= deletedMs) {
        purged.push(user.id);
      }
    }
  }
  return purged;
}

/**
 * After a restore: record every ledger tombstone into the restored DB
 * (so the guard survives even if the backup predates the deletion) and
 * purge resurrected accounts with full cascade. Runs in one transaction.
 * A null ledger (no external ledger supplied) still enforces tombstones
 * already present in the restored database itself.
 */
export async function enforceTombstonesAfterRestorePg(
  pool: Pool,
  ledger: TombstoneLedgerV1 | null
): Promise<TombstoneEnforcementResult> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let tombstonesRecorded = 0;
    for (const entry of ledger?.entries ?? []) {
      const valid = validateEntry(entry);
      await client.query(
        `INSERT INTO deleted_account_tombstones (user_id_hash, email_hash, deleted_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id_hash) DO UPDATE
           SET email_hash = EXCLUDED.email_hash,
               deleted_at = GREATEST(deleted_account_tombstones.deleted_at, EXCLUDED.deleted_at)`,
        [
          Buffer.from(valid.userIdHashHex, 'hex'),
          Buffer.from(valid.emailHashHex, 'hex'),
          valid.deletedAt,
        ]
      );
      tombstonesRecorded += 1;
    }

    const tombRes = await client.query<{
      user_id_hash: Buffer;
      email_hash: Buffer;
      deleted_at: Date;
    }>('SELECT user_id_hash, email_hash, deleted_at FROM deleted_account_tombstones');
    const entries: TombstoneLedgerEntry[] = tombRes.rows.map((row) => ({
      userIdHashHex: row.user_id_hash.toString('hex'),
      emailHashHex: row.email_hash.toString('hex'),
      deletedAt: row.deleted_at.toISOString(),
    }));

    const usersRes = await client.query<{ id: string; email: string; created_at: Date }>(
      'SELECT id, email, created_at FROM users'
    );
    const resurrected = findResurrectedUserIds(
      usersRes.rows.map((row) => ({
        id: row.id,
        email: row.email,
        createdAt: row.created_at,
      })),
      entries
    );

    for (const userId of resurrected) {
      await client.query('DELETE FROM users WHERE id = $1', [userId]);
    }
    if (resurrected.length > 0) {
      await client.query(
        `INSERT INTO audit_logs (actor_user_id, action, outcome, metadata_redacted)
         VALUES (NULL, 'backup.tombstone_enforcement', 'ok', $1::jsonb)`,
        [JSON.stringify({ purgedCount: resurrected.length })]
      );
    }

    await client.query('COMMIT');
    return { resurrectedUserIdsPurged: resurrected, tombstonesRecorded };
  } catch (err) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}
