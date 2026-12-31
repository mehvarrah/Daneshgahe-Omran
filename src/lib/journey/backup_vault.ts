import { z } from 'zod';
import { journeyKey } from '../../platform/storage/journey_sync_store';
import { getSafe, setSafe } from '../../platform/storage/safe_storage';
import { validateJourney, type Progress } from './progress_state';
import { mergeStudy } from './study_records';
import { mergeJourneyProgress } from './sync_merge';

export const BACKUP_META_STORAGE_KEY = 'omran_journey_backup_meta_v1';
export const JOURNEY_BACKUP_FORMAT = 'daneshgahe_omran_journey_backup_v2' as const;
export const MAX_BACKUP_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export interface JourneyBackupSummary {
  xp: number;
  streak: number;
  completedItems: number;
  examsCount: number;
  mockExamsCount: number;
  mistakesCount: number;
  bookmarksCount: number;
  claimedRewardsCount: number;
}

export interface JourneyBackupPayload {
  progress: Progress;
}

export interface JourneyBackupBundle {
  schemaVersion: 2;
  format: typeof JOURNEY_BACKUP_FORMAT;
  exportedAt: string;
  integrity: {
    algorithm: 'sha256-canonical-json';
    digest: string;
  };
  summary: JourneyBackupSummary;
  payload: JourneyBackupPayload;
}

export interface ParsedJourneyBackup {
  ok: true;
  sourceFormat: 'journey_backup_v2' | 'account_export_v1';
  exportedAt: string;
  verifiedChecksum: boolean;
  progress: Progress;
  summary: JourneyBackupSummary;
}

export interface ParseJourneyBackupError {
  ok: false;
  code: 'EMPTY' | 'TOO_LARGE' | 'INVALID_JSON' | 'UNSUPPORTED_FORMAT' | 'CHECKSUM_MISMATCH' | 'INVALID_PROGRESS';
  messageFa: string;
  messageEn: string;
}

export type ParseJourneyBackupResult = ParsedJourneyBackup | ParseJourneyBackupError;

// ---------------------------------------------------------------------------
// Deterministic pure-TypeScript SHA-256 (FIPS 180-4) — works identically in
// Node tests and every browser context (including non-HTTPS local preview).
// ---------------------------------------------------------------------------

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

export function sha256Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  const hi = Math.floor(bitLen / 0x100000000);
  const lo = bitLen >>> 0;
  view.setUint32(paddedLen - 8, hi, false);
  view.setUint32(paddedLen - 4, lo, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((n) => n.toString(16).padStart(8, '0'))
    .join('');
}

export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return '[' + value.map((item) => canonicalJson(item)).join(',') + ']';
  }
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => a.localeCompare(b));
  return '{' + entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(',') + '}';
}

export function summarizeJourneyProgress(p: Progress): JourneyBackupSummary {
  const completedItems = Object.values(p.records).filter((r) => r.passed).length;
  const examsCount = p.study?.history?.length ?? 0;
  const mockExamsCount = p.study?.mockHistory?.length ?? 0;
  const mistakesCount = p.study?.notebook?.mistakes.length ?? 0;
  const bookmarksCount = (p.study?.bookmarks ?? []).filter((b) => b.saved).length;
  const claimedRewardsCount = p.study?.motivation?.claimedRewardIds.length ?? 0;
  return {
    xp: p.xp,
    streak: p.streak,
    completedItems,
    examsCount,
    mockExamsCount,
    mistakesCount,
    bookmarksCount,
    claimedRewardsCount,
  };
}

export function createJourneyBackupBundle(
  progress: Progress,
  now = new Date()
): { bundle: JourneyBackupBundle; jsonText: string; filename: string } {
  const clean = validateJourney(progress);
  const safeProgress = clean ?? progress;
  const payload: JourneyBackupPayload = { progress: safeProgress };
  const digest = sha256Hex(canonicalJson(payload));
  const exportedAt = now.toISOString();
  const bundle: JourneyBackupBundle = {
    schemaVersion: 2,
    format: JOURNEY_BACKUP_FORMAT,
    exportedAt,
    integrity: {
      algorithm: 'sha256-canonical-json',
      digest,
    },
    summary: summarizeJourneyProgress(safeProgress),
    payload,
  };
  const dateStamp = exportedAt.slice(0, 10);
  return {
    bundle,
    jsonText: JSON.stringify(bundle, null, 2),
    filename: `daneshgahe-omran-journey-backup-${dateStamp}.json`,
  };
}

const BackupEnvelopeSchema = z.object({
  schemaVersion: z.literal(2),
  format: z.literal(JOURNEY_BACKUP_FORMAT),
  exportedAt: z.string().min(4).max(64),
  integrity: z.object({
    algorithm: z.literal('sha256-canonical-json'),
    digest: z.string().regex(/^[0-9a-f]{64}$/),
  }),
  payload: z.object({
    progress: z.unknown(),
  }),
});

export function verifyAndParseJourneyBackup(rawText: string): ParseJourneyBackupResult {
  if (!rawText || !rawText.trim()) {
    return {
      ok: false,
      code: 'EMPTY',
      messageFa: 'فایل پشتیبان خالی است.',
      messageEn: 'Backup file is empty.',
    };
  }
  if (rawText.length > MAX_BACKUP_FILE_BYTES) {
    return {
      ok: false,
      code: 'TOO_LARGE',
      messageFa: 'حجم فایل پشتیبان بیش از حد مجاز (۱۰ مگابایت) است.',
      messageEn: 'Backup file exceeds the 10 MB safety limit.',
    };
  }
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      code: 'INVALID_JSON',
      messageFa: 'ساختار JSON فایل پشتیبان معتبر نیست یا فایل آسیب دیده است.',
      messageEn: 'Backup file is not valid JSON or is corrupted.',
    };
  }

  // Format 1: Tamper-evident Journey Backup Bundle v2
  const env = BackupEnvelopeSchema.safeParse(parsedJson);
  if (env.success) {
    const computed = sha256Hex(canonicalJson(env.data.payload));
    if (computed !== env.data.integrity.digest) {
      return {
        ok: false,
        code: 'CHECKSUM_MISMATCH',
        messageFa: 'کد صحت (SHA-256) فایل پشتیبان مطابقت ندارد؛ فایل دستکاری یا ناقص شده است.',
        messageEn: 'SHA-256 integrity checksum mismatch; the backup file was modified or truncated.',
      };
    }
    const validated = validateJourney(env.data.payload.progress);
    if (!validated) {
      return {
        ok: false,
        code: 'INVALID_PROGRESS',
        messageFa: 'داده‌های مسیر یادگیری داخل فایل پشتیبان معتبر نیستند.',
        messageEn: 'Journey progress data inside the backup is invalid.',
      };
    }
    return {
      ok: true,
      sourceFormat: 'journey_backup_v2',
      exportedAt: env.data.exportedAt,
      verifiedChecksum: true,
      progress: validated,
      summary: summarizeJourneyProgress(validated),
    };
  }

  // Format 2: Official Account Export JSON v1 containing journeyState.progress
  if (
    parsedJson &&
    typeof parsedJson === 'object' &&
    (parsedJson as { exportFormat?: unknown }).exportFormat === 'daneshgahe_omran_account_export_v1'
  ) {
    const doc = parsedJson as {
      exportedAt?: unknown;
      journeyState?: { progress?: unknown } | null;
    };
    const validated = validateJourney(doc.journeyState?.progress);
    if (!validated) {
      return {
        ok: false,
        code: 'INVALID_PROGRESS',
        messageFa: 'این فایل خروجی حساب کاربری فاقد دادهٔ مسیر یادگیری است.',
        messageEn: 'This account export file does not contain saved Journey progress.',
      };
    }
    return {
      ok: true,
      sourceFormat: 'account_export_v1',
      exportedAt: typeof doc.exportedAt === 'string' ? doc.exportedAt : new Date().toISOString(),
      verifiedChecksum: false,
      progress: validated,
      summary: summarizeJourneyProgress(validated),
    };
  }

  return {
    ok: false,
    code: 'UNSUPPORTED_FORMAT',
    messageFa: 'فرمت این فایل به عنوان پشتیبان دانشگاه عمران شناخته نشد.',
    messageEn: 'This file is not a recognized Daneshgahe Omran backup format.',
  };
}

export interface MergedBackupResult {
  merged: Progress;
  delta: {
    addedRecords: number;
    xpDelta: number;
    addedExams: number;
    addedMocks: number;
    addedRewards: number;
  };
}

/**
 * Non-destructive restore merge: combines current progress with backup progress
 * so restoring an older backup NEVER erases newer completed items, XP, exams,
 * rewards, city landmarks, or resolved mistakes.
 */
export function mergeRestoredBackup(
  current: Progress,
  backupProgress: Progress
): MergedBackupResult {
  const mergedBase = mergeJourneyProgress(current, backupProgress);
  const merged: Progress = {
    ...mergedBase,
    study: mergeStudy(current.study, backupProgress.study),
  };

  const prevPassed = Object.values(current.records).filter((r) => r.passed).length;
  const nextPassed = Object.values(merged.records).filter((r) => r.passed).length;
  const prevExams = current.study?.history?.length ?? 0;
  const nextExams = merged.study?.history?.length ?? 0;
  const prevMocks = current.study?.mockHistory?.length ?? 0;
  const nextMocks = merged.study?.mockHistory?.length ?? 0;
  const prevRewards = current.study?.motivation?.claimedRewardIds.length ?? 0;
  const nextRewards = merged.study?.motivation?.claimedRewardIds.length ?? 0;

  return {
    merged,
    delta: {
      addedRecords: Math.max(0, nextPassed - prevPassed),
      xpDelta: Math.max(0, merged.xp - current.xp),
      addedExams: Math.max(0, nextExams - prevExams),
      addedMocks: Math.max(0, nextMocks - prevMocks),
      addedRewards: Math.max(0, nextRewards - prevRewards),
    },
  };
}

export function readLastBackupAt(owner?: string | null): string | null {
  const raw = getSafe(journeyKey(BACKUP_META_STORAGE_KEY, owner));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { lastBackupAt?: unknown };
    return typeof parsed.lastBackupAt === 'string' ? parsed.lastBackupAt : null;
  } catch {
    return null;
  }
}

export function saveLastBackupAt(iso: string, owner?: string | null): boolean {
  try {
    return setSafe(journeyKey(BACKUP_META_STORAGE_KEY, owner), JSON.stringify({ lastBackupAt: iso }));
  } catch {
    return false;
  }
}
