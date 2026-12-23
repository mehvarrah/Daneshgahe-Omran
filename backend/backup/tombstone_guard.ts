import type { Pool } from 'pg';

export interface TombstoneLedgerEntry {
  readonly userIdHashHex: string;
  readonly emailHashHex: string;
  readonly deletedAt: string;
}

export interface EncryptedTombstoneLedger {
  readonly archive: Buffer;
  readonly manifest: Record<string, unknown>;
}

export interface TombstoneEnforcementResult {
  readonly resurrectedUserIdsPurged: readonly string[];
}

export function normalizeEmailForTombstone(_email: string): string {
  throw new Error('Backup tombstone guard module is not yet synced from GitHub.');
}

export function sha256HexUtf8(_value: string): string {
  throw new Error('Backup tombstone guard module is not yet synced from GitHub.');
}

export function serializeAndEncryptTombstoneLedger(
  _entries: readonly TombstoneLedgerEntry[],
  _keyHex: string
): EncryptedTombstoneLedger {
  throw new Error('Backup tombstone guard module is not yet synced from GitHub.');
}

export function decryptAndParseTombstoneLedger(
  _archive: Buffer,
  _keyHex: string,
  _manifest: Record<string, unknown>
): readonly TombstoneLedgerEntry[] {
  throw new Error('Backup tombstone guard module is not yet synced from GitHub.');
}

export async function enforceTombstonesAfterRestorePg(
  _pool: Pool,
  _ledger: readonly TombstoneLedgerEntry[]
): Promise<TombstoneEnforcementResult> {
  throw new Error('Backup tombstone guard module is not yet synced from GitHub.');
}
