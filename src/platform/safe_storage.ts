/**
 * Safe central Web Storage adapter with schema validation, quota/SecurityError handling,
 * fallback defaults, and JSON progress export/import validation.
 */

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

export interface ProgressBackupPayload {
  schemaVersion: 1;
  exportedAt: string;
  completedIds: string[];
  savedIds: string[];
  solvedProblems: string[];
  examHistory: ExamHistoryEntry[];
  englishState?: unknown;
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
    return true;
  } catch {
    return false;
  }
}

export function removeSafe(key: string): boolean {
  try {
    if (typeof window === 'undefined' || !('localStorage' in window)) return false;
    window.localStorage.removeItem(key);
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

export function validateProgressBackup(rawJson: string): ProgressBackupPayload | null {
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') return null;
    const o = parsed as Record<string, unknown>;
    if (o.schemaVersion !== 1) return null;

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

    return {
      schemaVersion: 1,
      exportedAt: typeof o.exportedAt === 'string' ? o.exportedAt : new Date().toISOString(),
      completedIds: cleanStrings(o.completedIds),
      savedIds: cleanStrings(o.savedIds),
      solvedProblems: cleanStrings(o.solvedProblems),
      examHistory,
      ...(o.englishState && typeof o.englishState === 'object' ? { englishState: o.englishState } : {}),
    };
  } catch {
    return null;
  }
}
