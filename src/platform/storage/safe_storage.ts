/**
 * Safe central Web Storage adapter with schema validation, quota/SecurityError handling,
 * fallback defaults, and JSON progress export/import validation.
 */

import {
  CLOUD_LOCAL_CHANGED_EVENT,
  isCloudSyncedStorageKey,
} from './cloud_state_keys';

export interface ExamHistoryEntry {
  id: number;
  dateStr: string;
  scope: string;
  level: string;
  score20: number;
  letter: string;
  correct: number;
  total: number;
}

export const EXTENDED_BACKUP_STORAGE_REGISTRY = [
  { id: 'podcastLibrary', storageKey: 'omran_podcast_library_v1', encoding: 'json' },
  { id: 'fluidsAssessment', storageKey: 'daneshkade_fluids_assessment_v1', encoding: 'json' },
  { id: 'chopraStudio', storageKey: 'civil_uni_chopra_studio_v1', encoding: 'json' },
  { id: 'fac10Learning', storageKey: 'daneshkade_fac10_learning_store_v1', encoding: 'json' },
  { id: 'fac10ActiveRole', storageKey: 'daneshkade_fac10_active_role_v1', encoding: 'string' },
  { id: 'fac10ReviewedSources', storageKey: 'daneshkade_fac10_reviewed_sources_v1', encoding: 'json' },
  { id: 'fac10CompletedWorkshops', storageKey: 'daneshkade_fac10_completed_workshops_v1', encoding: 'json' },
  { id: 'fac10Portfolio', storageKey: 'daneshkade_fac10_portfolio_v1', encoding: 'json' },
  { id: 'fac10Assistant', storageKey: 'daneshkade_fac10_assistant_v1', encoding: 'json' },
  { id: 'fac10SoftwareProficiency', storageKey: 'daneshkade_fac10_software_proficiency_v1', encoding: 'json' },
  { id: 'frame2dAutosave', storageKey: 'civil_uni_frame2d_autosave_v1', encoding: 'json' },
  { id: 'soilLabRuns', storageKey: 'omran.soil-lab.v1', encoding: 'json' },
  { id: 'konkoorReverse', storageKey: 'omran_konkoor_reverse_v1', encoding: 'json' },
  { id: 'arshadHistory', storageKey: 'omran_arshad_1264_history_v1', encoding: 'json' },
] as const;

export type ExtendedBackupStoreId = (typeof EXTENDED_BACKUP_STORAGE_REGISTRY)[number]['id'];
export type ExtendedBackupStores = Partial<Record<ExtendedBackupStoreId, unknown>>;

export interface ProgressBackupPayload {
  schemaVersion: 1 | 2;
  exportedAt: string;
  completedIds: string[];
  savedIds: string[];
  solvedProblems: string[];
  examHistory: ExamHistoryEntry[];
  completedLessonIds?: string[];
  lessonBookmarks?: string[];
  lessonNotes?: Record<string, string>;
  lastLesson?: { facultyId: string; lessonId: string } | null;
  mathMastery?: Record<string, unknown>;
  readerBookmarks?: unknown[];
  englishState?: unknown;
  journey?: unknown;
  extendedStores?: ExtendedBackupStores;
}

const FORBIDDEN_RECORD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeStringRecord(raw: unknown, maxEntries = 500, maxValLen = 4000): Record<string, string> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: Record<string, string> = {};
  let count = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (
      FORBIDDEN_RECORD_KEYS.has(k) ||
      k.trim().length === 0 ||
      k.length > 160 ||
      typeof v !== 'string'
    ) {
      continue;
    }
    const trimmed = v.slice(0, maxValLen);
    if (trimmed.trim().length > 0) {
      out[k] = trimmed;
      count += 1;
      if (count >= maxEntries) break;
    }
  }
  return out;
}

function getStorageSafe(): Storage | null {
  try {
    if (typeof window === 'undefined' || !('localStorage' in window)) return null;
    const probeKey = '__mec_storage_probe__';
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    return window.localStorage;
  } catch {
    return null;
  }
}

export function isStorageAvailable(): boolean {
  return getStorageSafe() !== null;
}

export function getSafe(key: string): string | null {
  try {
    if (typeof window === 'undefined' || !('localStorage' in window)) return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function setSafe(key: string, value: string): boolean {
  try {
    if (typeof window === 'undefined' || !('localStorage' in window)) return false;
    window.localStorage.setItem(key, value);
    if (isCloudSyncedStorageKey(key) && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new Event(CLOUD_LOCAL_CHANGED_EVENT));
    }
    return true;
  } catch {
    return false;
  }
}

export function removeSafe(key: string): boolean {
  try {
    if (typeof window === 'undefined' || !('localStorage' in window)) return false;
    window.localStorage.removeItem(key);
    if (isCloudSyncedStorageKey(key) && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new Event(CLOUD_LOCAL_CHANGED_EVENT));
    }
    return true;
  } catch {
    return false;
  }
}

export function loadValidatedEnum<T extends string>(
  key: string,
  allowed: readonly T[],
  fallback: T
): T {
  const raw = getSafe(key);
  if (raw !== null && (allowed as readonly string[]).includes(raw)) {
    return raw as T;
  }
  return fallback;
}

export function loadValidatedStringArray(key: string, maxItems = 1000): string[] {
  const raw = getSafe(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const item of parsed) {
      if (typeof item === 'string' && item.trim().length > 0 && item.length <= 160 && !seen.has(item)) {
        seen.add(item);
        out.push(item);
        if (out.length >= maxItems) break;
      }
    }
    return out;
  } catch {
    return [];
  }
}

export function saveValidatedJson(key: string, value: unknown): boolean {
  try {
    return setSafe(key, JSON.stringify(value));
  } catch {
    return false;
  }
}

export function isValidExamHistoryEntry(item: unknown): item is ExamHistoryEntry {
  if (!item || typeof item !== 'object') return false;
  const o = item as Record<string, unknown>;
  return (
    typeof o.id === 'number' &&
    Number.isFinite(o.id) &&
    typeof o.dateStr === 'string' &&
    typeof o.scope === 'string' &&
    typeof o.level === 'string' &&
    typeof o.score20 === 'number' &&
    Number.isFinite(o.score20) &&
    o.score20 >= 0 &&
    o.score20 <= 20 &&
    typeof o.letter === 'string' &&
    typeof o.correct === 'number' &&
    Number.isFinite(o.correct) &&
    typeof o.total === 'number' &&
    Number.isFinite(o.total) &&
    o.total >= 0
  );
}

export function loadValidatedExamHistory(key: string, maxEntries = 20): ExamHistoryEntry[] {
  const raw = getSafe(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidExamHistoryEntry).slice(0, maxEntries);
  } catch {
    return [];
  }
}

const EXTENDED_STORE_BY_ID = new Map<
  string,
  (typeof EXTENDED_BACKUP_STORAGE_REGISTRY)[number]
>(EXTENDED_BACKUP_STORAGE_REGISTRY.map((entry) => [entry.id, entry]));

const MAX_EXTENDED_STORE_BYTES = 512_000;

function sanitizeExtendedStores(raw: unknown): ExtendedBackupStores | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: ExtendedBackupStores = {};
  let count = 0;
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (FORBIDDEN_RECORD_KEYS.has(key) || val === undefined || val === null) continue;
    const spec = EXTENDED_STORE_BY_ID.get(key);
    if (!spec) continue;
    if (spec.encoding === 'string') {
      if (typeof val !== 'string' || val.length === 0 || val.length > 256) continue;
      out[spec.id] = val;
      count += 1;
      continue;
    }
    try {
      const serialized = JSON.stringify(val);
      if (!serialized || serialized.length > MAX_EXTENDED_STORE_BYTES) continue;
      out[spec.id] = val;
      count += 1;
    } catch {
      continue;
    }
  }
  return count > 0 ? out : undefined;
}

/**
 * Collects all registered extended stores currently saved in localStorage for schemaVersion 2 export.
 */
export function collectExtendedBackupStores(): ExtendedBackupStores | undefined {
  const out: ExtendedBackupStores = {};
  let count = 0;
  for (const spec of EXTENDED_BACKUP_STORAGE_REGISTRY) {
    const raw = getSafe(spec.storageKey);
    if (raw === null || raw.trim().length === 0) continue;
    if (spec.encoding === 'string') {
      out[spec.id] = raw.slice(0, 256);
      count += 1;
      continue;
    }
    try {
      const parsed = JSON.parse(raw);
      if (parsed !== null && parsed !== undefined) {
        out[spec.id] = parsed;
        count += 1;
      }
    } catch {
      // Skip corrupt local key safely
    }
  }
  return count > 0 ? out : undefined;
}

/**
 * Restores registered extended stores from a validated schemaVersion 2 backup payload.
 * Returns the number of extended stores written back to storage.
 */
export function restoreExtendedBackupStores(stores: ExtendedBackupStores | undefined): number {
  if (!stores) return 0;
  let restored = 0;
  for (const spec of EXTENDED_BACKUP_STORAGE_REGISTRY) {
    const val = stores[spec.id];
    if (val === undefined || val === null) continue;
    if (spec.encoding === 'string') {
      if (typeof val === 'string' && setSafe(spec.storageKey, val.slice(0, 256))) {
        restored += 1;
      }
      continue;
    }
    if (saveValidatedJson(spec.storageKey, val)) {
      restored += 1;
    }
  }
  return restored;
}

export function validateProgressBackup(rawJson: string): ProgressBackupPayload | null {
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const o = parsed as Record<string, unknown>;
    if (o.schemaVersion !== 1 && o.schemaVersion !== 2) return null;
    const schemaVersion: 1 | 2 = o.schemaVersion;

    const cleanStrings = (arr: unknown, maxLen = 1000): string[] => {
      if (!Array.isArray(arr)) return [];
      const seen = new Set<string>();
      const out: string[] = [];
      for (const x of arr) {
        if (typeof x === 'string' && x.trim().length > 0 && x.length <= 160 && !seen.has(x)) {
          seen.add(x);
          out.push(x);
          if (out.length >= maxLen) break;
        }
      }
      return out;
    };

    const examHistory = Array.isArray(o.examHistory)
      ? o.examHistory.filter(isValidExamHistoryEntry).slice(0, 20)
      : [];

    const completedLessonIds = Array.isArray(o.completedLessonIds)
      ? cleanStrings(o.completedLessonIds)
      : undefined;
    const lessonBookmarks = Array.isArray(o.lessonBookmarks)
      ? cleanStrings(o.lessonBookmarks)
      : undefined;
    const lessonNotes = sanitizeStringRecord(o.lessonNotes);

    let lastLesson: { facultyId: string; lessonId: string } | null | undefined;
    if (o.lastLesson === null) {
      lastLesson = null;
    } else if (o.lastLesson && typeof o.lastLesson === 'object' && !Array.isArray(o.lastLesson)) {
      const ll = o.lastLesson as Record<string, unknown>;
      if (
        typeof ll.facultyId === 'string' &&
        ll.facultyId.trim().length > 0 &&
        ll.facultyId.length <= 64 &&
        typeof ll.lessonId === 'string' &&
        ll.lessonId.trim().length > 0 &&
        ll.lessonId.length <= 160
      ) {
        lastLesson = { facultyId: ll.facultyId, lessonId: ll.lessonId };
      }
    }

    const mathMastery =
      o.mathMastery && typeof o.mathMastery === 'object' && !Array.isArray(o.mathMastery)
        ? (o.mathMastery as Record<string, unknown>)
        : undefined;

    const readerBookmarks = Array.isArray(o.readerBookmarks)
      ? o.readerBookmarks.slice(0, 120)
      : undefined;

    const extendedStores = sanitizeExtendedStores(o.extendedStores);

    return {
      schemaVersion,
      exportedAt: typeof o.exportedAt === 'string' ? o.exportedAt : new Date().toISOString(),
      completedIds: cleanStrings(o.completedIds),
      savedIds: cleanStrings(o.savedIds),
      solvedProblems: cleanStrings(o.solvedProblems),
      examHistory,
      ...(completedLessonIds !== undefined ? { completedLessonIds } : {}),
      ...(lessonBookmarks !== undefined ? { lessonBookmarks } : {}),
      ...(lessonNotes !== undefined ? { lessonNotes } : {}),
      ...(lastLesson !== undefined ? { lastLesson } : {}),
      ...(mathMastery !== undefined ? { mathMastery } : {}),
      ...(readerBookmarks !== undefined ? { readerBookmarks } : {}),
      ...(o.journey && typeof o.journey === 'object' && !Array.isArray(o.journey)
        ? { journey: o.journey } : {}),
      ...(o.englishState && typeof o.englishState === 'object' && !Array.isArray(o.englishState)
        ? { englishState: o.englishState }
        : {}),
      ...(extendedStores !== undefined ? { extendedStores } : {}),
    };
  } catch {
    return null;
  }
}
