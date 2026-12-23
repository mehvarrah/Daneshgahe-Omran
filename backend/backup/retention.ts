/**
 * Deterministic bounded retention planner matching DATA_RETENTION_POLICY.encryptedBackupRetentionDays (30 days).
 * Only matches strict safe archive filenames to prevent accidental deletion or path traversal.
 */

export const MAX_ENCRYPTED_BACKUP_RETENTION_DAYS = 30;
export const DEFAULT_MIN_KEEP_BACKUPS = 2;

// Matches: omran-pg-2026-12-22T03-15-00Z.enc
const BACKUP_ARCHIVE_PATTERN = /^omran-pg-(\d{4})-(\d{2})-(\d{2})T(\d{2})-(\d{2})-(\d{2})Z\.enc$/;

export interface ParsedBackupFilename {
  filename: string;
  createdAt: Date;
}

export interface RetentionPlan {
  keep: string[];
  prune: string[];
  ignored: string[];
}

export function formatBackupTimestamp(date: Date): string {
  const iso = date.toISOString().replace(/\.\d{3}Z$/, 'Z');
  return iso.replace(/:/g, '-');
}

export function buildBackupArchiveFilename(date: Date): string {
  return `omran-pg-${formatBackupTimestamp(date)}.enc`;
}

export function buildBackupManifestFilename(archiveFilename: string): string {
  return `${archiveFilename}.manifest.json`;
}

export function parseBackupArchiveFilename(filename: string): ParsedBackupFilename | null {
  const match = BACKUP_ARCHIVE_PATTERN.exec(filename);
  if (!match) return null;
  const [, yyyy, mm, dd, hh, min, ss] = match;
  const iso = `${yyyy}-${mm}-${dd}T${hh}:${min}:${ss}.000Z`;
  const createdAt = new Date(iso);
  if (Number.isNaN(createdAt.getTime())) return null;
  return { filename, createdAt };
}

export function planBackupRetention(
  filenames: readonly string[],
  options?: {
    now?: Date;
    retentionDays?: number;
    minKeepCount?: number;
  }
): RetentionPlan {
  const now = options?.now ?? new Date();
  const requestedDays = options?.retentionDays ?? MAX_ENCRYPTED_BACKUP_RETENTION_DAYS;
  if (!Number.isInteger(requestedDays) || requestedDays < 1 || requestedDays > MAX_ENCRYPTED_BACKUP_RETENTION_DAYS) {
    throw new Error(
      `retentionDays must be an integer between 1 and ${MAX_ENCRYPTED_BACKUP_RETENTION_DAYS} per DATA_RETENTION_POLICY`
    );
  }
  const minKeepCount = Math.max(1, options?.minKeepCount ?? DEFAULT_MIN_KEEP_BACKUPS);
  const cutoffMs = now.getTime() - requestedDays * 24 * 60 * 60 * 1000;

  const parsed: ParsedBackupFilename[] = [];
  const ignored: string[] = [];

  for (const name of filenames) {
    const item = parseBackupArchiveFilename(name);
    if (!item) {
      ignored.push(name);
      continue;
    }
    parsed.push(item);
  }

  // Sort newest first so minKeepCount always protects the most recent valid backups
  parsed.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const keep: string[] = [];
  const prune: string[] = [];

  for (let i = 0; i < parsed.length; i += 1) {
    const entry = parsed[i];
    if (i < minKeepCount || entry.createdAt.getTime() >= cutoffMs) {
      keep.push(entry.filename);
    } else {
      prune.push(entry.filename);
    }
  }

  return { keep, prune, ignored };
}
