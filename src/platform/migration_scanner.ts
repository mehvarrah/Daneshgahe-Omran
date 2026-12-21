/**
 * Pure, read-only localStorage scanner & JSON v1 backup builder for consent-gated Phase 5 migration.
 * Never deletes or mutates source localStorage keys.
 * Covers all JSON v1 keys + legacy fac03/fac04 keys + Chopra reading parts/flashcards/exams + reader state.
 */

export interface ReadableStorageLike {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
}

export interface LocalGuestSnapshotPayload {
  schemaVersion: 1;
  exportedAt: string;
  completedIds: string[];
  savedIds: string[];
  solvedProblems: string[];
  examHistory: unknown[];
  completedLessonIds: string[];
  lessonBookmarks: string[];
  legacyFac03Bookmarks: string[];
  legacyFac04Bookmarks: string[];
  lessonNotes: Record<string, string>;
  legacyFac03Notes: Record<string, string>;
  legacyFac04Notes: Record<string, string>;
  lastLesson: { facultyId: string; lessonId: string } | null;
  legacyFac03Last: string | null;
  legacyFac04Last: string | null;
  mathMastery?: Record<string, unknown>;
  readerBookmarks: unknown[];
  readerProgress: Record<string, { progressPct: number; updatedAt?: string }>;
  englishState?: Record<string, unknown>;
  chopraReadingParts: Record<string, number>;
  chopraFlashcards: Record<string, unknown>;
  chopraExamScores: Record<string, unknown>;
  corruptLocalKeys: string[];
}

export interface LocalGuestScanSummary {
  hasAnyData: boolean;
  counts: {
    completedLessons: number;
    completedModules: number;
    bookmarks: number;
    notes: number;
    studyPositions: number;
    examAttempts: number;
    flashcards: number;
    corruptKeys: number;
    totalItems: number;
  };
  payload: LocalGuestSnapshotPayload;
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function readParsedJson(
  storage: ReadableStorageLike,
  key: string,
  corruptKeys: string[]
): unknown | undefined {
  let raw: string | null = null;
  try {
    raw = storage.getItem(key);
  } catch {
    return undefined;
  }
  if (raw === null || raw.trim().length === 0) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    corruptKeys.push(key);
    return undefined;
  }
}

function readStringArrayKey(
  storage: ReadableStorageLike,
  key: string,
  corruptKeys: string[]
): string[] {
  const parsed = readParsedJson(storage, key, corruptKeys);
  if (parsed === undefined) return [];
  if (!Array.isArray(parsed)) {
    corruptKeys.push(key);
    return [];
  }
  const seen = new Set<string>();
  const out: string[] = [];
  for (const x of parsed) {
    if (typeof x === 'string' && x.trim().length > 0 && x.length <= 160 && !seen.has(x.trim())) {
      seen.add(x.trim());
      out.push(x.trim());
      if (out.length >= 1000) break;
    }
  }
  return out;
}

function readStringRecordKey(
  storage: ReadableStorageLike,
  key: string,
  corruptKeys: string[]
): Record<string, string> {
  const parsed = readParsedJson(storage, key, corruptKeys);
  if (parsed === undefined) return {};
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    corruptKeys.push(key);
    return {};
  }
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(k) || typeof v !== 'string') continue;
    if (v.trim().length > 0) {
      out[k] = v.slice(0, 8000);
    }
  }
  return out;
}

function readPlainObjectKey(
  storage: ReadableStorageLike,
  key: string,
  corruptKeys: string[]
): Record<string, unknown> | undefined {
  const parsed = readParsedJson(storage, key, corruptKeys);
  if (parsed === undefined) return undefined;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    corruptKeys.push(key);
    return undefined;
  }
  return parsed as Record<string, unknown>;
}

function getDefaultBrowserStorage(): ReadableStorageLike | null {
  try {
    if (typeof window === 'undefined' || !('localStorage' in window)) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Scans browser localStorage (or an injected test storage) strictly read-only.
 */
export function scanLocalGuestData(
  storageArg?: ReadableStorageLike | null
): LocalGuestScanSummary {
  const storage = storageArg === undefined ? getDefaultBrowserStorage() : storageArg;
  const corruptLocalKeys: string[] = [];

  if (!storage) {
    const emptyPayload: LocalGuestSnapshotPayload = {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      completedIds: [],
      savedIds: [],
      solvedProblems: [],
      examHistory: [],
      completedLessonIds: [],
      lessonBookmarks: [],
      legacyFac03Bookmarks: [],
      legacyFac04Bookmarks: [],
      lessonNotes: {},
      legacyFac03Notes: {},
      legacyFac04Notes: {},
      lastLesson: null,
      legacyFac03Last: null,
      legacyFac04Last: null,
      readerBookmarks: [],
      readerProgress: {},
      chopraReadingParts: {},
      chopraFlashcards: {},
      chopraExamScores: {},
      corruptLocalKeys: [],
    };
    return {
      hasAnyData: false,
      counts: {
        completedLessons: 0,
        completedModules: 0,
        bookmarks: 0,
        notes: 0,
        studyPositions: 0,
        examAttempts: 0,
        flashcards: 0,
        corruptKeys: 0,
        totalItems: 0,
      },
      payload: emptyPayload,
    };
  }

  const completedIds = readStringArrayKey(storage, 'mecmovies_completed_v1', corruptLocalKeys);
  const savedIds = readStringArrayKey(storage, 'mecmovies_saved_v1', corruptLocalKeys);
  const solvedProblems = readStringArrayKey(storage, 'mecmovies_solved_problems_v1', corruptLocalKeys);
  const rawExamHistory = readParsedJson(storage, 'mecmovies_exam_history_v1', corruptLocalKeys);
  const examHistory = Array.isArray(rawExamHistory) ? rawExamHistory.slice(0, 100) : [];

  const completedLessonIds = readStringArrayKey(
    storage,
    'daneshkade_completed_lessons_v1',
    corruptLocalKeys
  );
  const lessonBookmarks = readStringArrayKey(
    storage,
    'daneshkade_study_bookmarks_v1',
    corruptLocalKeys
  );
  const legacyFac03Bookmarks = readStringArrayKey(
    storage,
    'daneshkade_fac03_bookmarks',
    corruptLocalKeys
  );
  const legacyFac04Bookmarks = readStringArrayKey(
    storage,
    'daneshkade_fac04_bookmarks',
    corruptLocalKeys
  );

  const lessonNotes = readStringRecordKey(storage, 'daneshkade_study_notes_v1', corruptLocalKeys);
  const legacyFac03Notes = readStringRecordKey(storage, 'daneshkade_fac03_notes', corruptLocalKeys);
  const legacyFac04Notes = readStringRecordKey(storage, 'daneshkade_fac04_notes', corruptLocalKeys);

  let lastLesson: { facultyId: string; lessonId: string } | null = null;
  const rawLast = readPlainObjectKey(storage, 'daneshkade_last_lesson_v1', corruptLocalKeys);
  if (
    rawLast &&
    typeof rawLast.facultyId === 'string' &&
    typeof rawLast.lessonId === 'string' &&
    rawLast.facultyId.trim() &&
    rawLast.lessonId.trim()
  ) {
    lastLesson = { facultyId: rawLast.facultyId.trim(), lessonId: rawLast.lessonId.trim() };
  }

  const legacyFac03LastRaw = storage.getItem('daneshkade_fac03_last_lesson');
  const legacyFac03Last =
    legacyFac03LastRaw && legacyFac03LastRaw.trim().length > 0 ? legacyFac03LastRaw.trim() : null;
  const legacyFac04LastRaw = storage.getItem('daneshkade_fac04_last_lesson');
  const legacyFac04Last =
    legacyFac04LastRaw && legacyFac04LastRaw.trim().length > 0 ? legacyFac04LastRaw.trim() : null;

  const mathMastery = readPlainObjectKey(storage, 'daneshkade_math_mastery_v1', corruptLocalKeys);
  const rawReaderBookmarks = readParsedJson(storage, 'omran_reader_bookmarks_v1', corruptLocalKeys);
  const readerBookmarks = Array.isArray(rawReaderBookmarks) ? rawReaderBookmarks.slice(0, 120) : [];

  const readerProgress: Record<string, { progressPct: number; updatedAt?: string }> = {};
  const rawReaderProgress = readPlainObjectKey(storage, 'omran_reader_progress_v1', corruptLocalKeys);
  if (rawReaderProgress) {
    for (const [docId, entry] of Object.entries(rawReaderProgress)) {
      if (FORBIDDEN_KEYS.has(docId) || !entry || typeof entry !== 'object') continue;
      const e = entry as Record<string, unknown>;
      if (typeof e.progressPct === 'number' && Number.isFinite(e.progressPct)) {
        readerProgress[docId] = {
          progressPct: Math.max(0, Math.min(100, Math.round(e.progressPct))),
          ...(typeof e.updatedAt === 'string' ? { updatedAt: e.updatedAt } : {}),
        };
      }
    }
  }

  const englishState = readPlainObjectKey(storage, 'daneshkade_english_state_v1', corruptLocalKeys);
  const chopraFlashcards =
    readPlainObjectKey(storage, 'civil_uni_chopra_flashcards_v1', corruptLocalKeys) ?? {};
  const chopraExamScores =
    readPlainObjectKey(storage, 'civil_uni_chopra_exam_scores_v1', corruptLocalKeys) ?? {};

  // Dynamic Chopra reading-part keys: chopra:reading-part:v1:<chapter>
  const chopraReadingParts: Record<string, number> = {};
  try {
    const len = storage.length;
    for (let i = 0; i < len; i += 1) {
      const k = storage.key(i);
      if (!k || !k.startsWith('chopra:reading-part:v1:')) continue;
      const chSuffix = k.slice('chopra:reading-part:v1:'.length).trim();
      const rawVal = storage.getItem(k);
      if (!chSuffix || !rawVal) continue;
      const partNum = Number.parseInt(rawVal.trim(), 10);
      if (Number.isInteger(partNum) && partNum >= 1 && partNum <= 30) {
        chopraReadingParts[chSuffix] = partNum;
      } else {
        corruptLocalKeys.push(k);
      }
    }
  } catch {
    // Ignore storage iteration restrictions
  }

  const mergedBookmarkLessons = new Set([
    ...lessonBookmarks,
    ...legacyFac03Bookmarks,
    ...legacyFac04Bookmarks,
  ]);
  const mergedNotes = {
    ...legacyFac04Notes,
    ...legacyFac03Notes,
    ...lessonNotes,
  };
  const positionKeys = new Set<string>();
  if (lastLesson) positionKeys.add(lastLesson.lessonId);
  if (legacyFac03Last) positionKeys.add(legacyFac03Last);
  if (legacyFac04Last) positionKeys.add(legacyFac04Last);
  for (const ch of Object.keys(chopraReadingParts)) {
    const n = Number.parseInt(ch, 10);
    if (Number.isInteger(n)) positionKeys.add(`f7_ch${String(n).padStart(2, '0')}`);
  }
  for (const docId of Object.keys(readerProgress)) {
    positionKeys.add(docId);
  }

  const engCompletedCount =
    englishState && Array.isArray(englishState.completedLessonIds)
      ? englishState.completedLessonIds.filter((x) => typeof x === 'string').length
      : 0;
  const engExamsCount =
    englishState && Array.isArray(englishState.examAttempts)
      ? englishState.examAttempts.length
      : 0;
  const mathPlacementCount =
    mathMastery &&
    typeof mathMastery.placementScore === 'number' &&
    typeof mathMastery.placementTotal === 'number' &&
    mathMastery.placementTotal >= 1
      ? 1
      : 0;

  const counts = {
    completedLessons: completedLessonIds.length + engCompletedCount,
    completedModules: completedIds.length,
    bookmarks: mergedBookmarkLessons.size + savedIds.length + readerBookmarks.length,
    notes: Object.keys(mergedNotes).length,
    studyPositions: positionKeys.size,
    examAttempts:
      examHistory.length +
      solvedProblems.length +
      Object.keys(chopraExamScores).length +
      mathPlacementCount +
      engExamsCount,
    flashcards: Object.keys(chopraFlashcards).length,
    corruptKeys: corruptLocalKeys.length,
    totalItems: 0,
  };
  counts.totalItems =
    counts.completedLessons +
    counts.completedModules +
    counts.bookmarks +
    counts.notes +
    counts.studyPositions +
    counts.examAttempts +
    counts.flashcards;

  return {
    hasAnyData: counts.totalItems > 0 || corruptLocalKeys.length > 0,
    counts,
    payload: {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      completedIds,
      savedIds,
      solvedProblems,
      examHistory,
      completedLessonIds,
      lessonBookmarks,
      legacyFac03Bookmarks,
      legacyFac04Bookmarks,
      lessonNotes,
      legacyFac03Notes,
      legacyFac04Notes,
      lastLesson,
      legacyFac03Last,
      legacyFac04Last,
      ...(mathMastery ? { mathMastery } : {}),
      readerBookmarks,
      readerProgress,
      ...(englishState ? { englishState } : {}),
      chopraReadingParts,
      chopraFlashcards,
      chopraExamScores,
      corruptLocalKeys,
    },
  };
}

/**
 * Triggers a client-side portable JSON v1 backup download from the scanned local snapshot.
 */
export function downloadLocalBackupJson(payload: LocalGuestSnapshotPayload): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const datePart = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `daneshgahe-omran-backup-v1-${datePart}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
