import crypto from 'node:crypto';
import { inferFacultyIdFromContentId } from '../library/persian_normalize.ts';
import type {
  ImportDiagnostic,
  ImportSourceKind,
  NormalizedBookmarkImport,
  NormalizedExamImport,
  NormalizedFlashcardImport,
  NormalizedImportPlan,
  NormalizedNoteImport,
  NormalizedPositionImport,
  NormalizedProgressImport,
} from './types.ts';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const CONTENT_ID_RE = /^[A-Za-z0-9_.:/-]{1,120}$/;
const FACULTY_ID_RE = /^fac(0[1-9]|1[0-4])$/;

const KNOWN_TOP_LEVEL_KEYS = new Set([
  'schemaVersion',
  'exportedAt',
  'completedIds',
  'savedIds',
  'solvedProblems',
  'examHistory',
  'completedLessonIds',
  'lessonBookmarks',
  'lessonNotes',
  'lastLesson',
  'mathMastery',
  'readerBookmarks',
  'englishState',
  'journey',
  'extendedStores',
  // Extended legacy & Chopra localStorage keys
  'legacyFac03Bookmarks',
  'legacyFac04Bookmarks',
  'legacyFac03Notes',
  'legacyFac04Notes',
  'legacyFac03Last',
  'legacyFac04Last',
  'chopraReadingParts',
  'chopraFlashcards',
  'chopraExamScores',
  'readerProgress',
  'corruptLocalKeys',
]);

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function sha256Hex(input: string): string {
  return crypto.createHash('sha256').update(input, 'utf8').digest('hex');
}

function sanitizeIdList(
  raw: unknown,
  keyName: string,
  maxItems: number,
  diagnostics: ImportDiagnostic[]
): string[] {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw)) {
    diagnostics.push({
      severity: 'warning',
      key: keyName,
      code: 'EXPECTED_ARRAY',
      messageFa: `مقدار کلید «${keyName}» آرایه نبود و نادیده گرفته شد.`,
      messageEn: `Field "${keyName}" was not an array and was skipped.`,
    });
    return [];
  }
  const seen = new Set<string>();
  const out: string[] = [];
  let invalidCount = 0;
  for (const item of raw) {
    if (typeof item !== 'string') {
      invalidCount += 1;
      continue;
    }
    const trimmed = item.trim();
    if (!CONTENT_ID_RE.test(trimmed)) {
      invalidCount += 1;
      continue;
    }
    if (!seen.has(trimmed)) {
      seen.add(trimmed);
      out.push(trimmed);
      if (out.length >= maxItems) break;
    }
  }
  if (invalidCount > 0) {
    diagnostics.push({
      severity: 'warning',
      key: keyName,
      code: 'INVALID_IDS_SKIPPED',
      messageFa: `${invalidCount} شناسهٔ نامعتبر در «${keyName}» رد شد.`,
      messageEn: `Skipped ${invalidCount} invalid identifier(s) in "${keyName}".`,
    });
  }
  return out;
}

function sanitizeNoteRecord(
  raw: unknown,
  keyName: string,
  diagnostics: ImportDiagnostic[]
): Record<string, string> {
  if (raw === undefined || raw === null) return {};
  if (!isPlainObject(raw)) {
    diagnostics.push({
      severity: 'warning',
      key: keyName,
      code: 'EXPECTED_OBJECT',
      messageFa: `ساختار یادداشت‌های «${keyName}» معتبر نبود و نادیده گرفته شد.`,
      messageEn: `Notes map "${keyName}" was not a valid object and was skipped.`,
    });
    return {};
  }
  const out: Record<string, string> = {};
  let skipped = 0;
  let count = 0;
  for (const [k, v] of Object.entries(raw)) {
    if (FORBIDDEN_KEYS.has(k) || !CONTENT_ID_RE.test(k.trim()) || typeof v !== 'string') {
      skipped += 1;
      continue;
    }
    const body = v.slice(0, 8000);
    if (body.trim().length === 0) continue;
    out[k.trim()] = body;
    count += 1;
    if (count >= 500) break;
  }
  if (skipped > 0) {
    diagnostics.push({
      severity: 'warning',
      key: keyName,
      code: 'INVALID_NOTES_SKIPPED',
      messageFa: `${skipped} یادداشت نامعتبر در «${keyName}» رد شد.`,
      messageEn: `Skipped ${skipped} invalid note entry(ies) in "${keyName}".`,
    });
  }
  return out;
}

function parseSafeDate(raw: unknown): Date {
  if (typeof raw === 'string' && raw.trim().length > 0) {
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date('2026-01-01T00:00:00.000Z');
}

function buildEmptyFailedPlan(
  sourceKind: ImportSourceKind,
  rawSeed: string,
  diagnostics: ImportDiagnostic[]
): NormalizedImportPlan {
  return {
    valid: false,
    sourceKind,
    payloadSha256: sha256Hex(rawSeed),
    progress: [],
    bookmarks: [],
    notes: [],
    positions: [],
    exams: [],
    flashcards: [],
    counts: {
      completedLessons: 0,
      completedModules: 0,
      bookmarks: 0,
      notes: 0,
      studyPositions: 0,
      examAttempts: 0,
      flashcards: 0,
      totalItems: 0,
    },
    diagnostics,
  };
}

const VALID_CONTENT_KINDS = new Set(['lesson', 'chapter', 'module', 'eng_studio']);
const VALID_BOOKMARK_KINDS = new Set(['lesson', 'module', 'reader_anchor']);
const VALID_EXAM_KINDS = new Set([
  'chopra_quiz',
  'mecmovies_exam',
  'math_placement',
  'fluids',
  'english_1264',
  'practice',
]);

function parseAccountExportV1(
  obj: Record<string, unknown>,
  sourceKind: ImportSourceKind
): NormalizedImportPlan {
  const diagnostics: ImportDiagnostic[] = [];
  const progressMap = new Map<string, NormalizedProgressImport>();
  const bookmarkMap = new Map<string, NormalizedBookmarkImport>();
  const notes: NormalizedNoteImport[] = [];
  const seenNoteIds = new Set<string>();
  const positionMap = new Map<string, NormalizedPositionImport>();
  const examMap = new Map<string, NormalizedExamImport>();
  const flashcardMap = new Map<string, NormalizedFlashcardImport>();

  if (Array.isArray(obj.progress)) {
    for (const raw of obj.progress.slice(0, 2000)) {
      if (!isPlainObject(raw)) continue;
      if (raw.status !== 'completed') continue;
      const contentKind = typeof raw.contentKind === 'string' && VALID_CONTENT_KINDS.has(raw.contentKind)
        ? (raw.contentKind as NormalizedProgressImport['contentKind'])
        : null;
      const contentId = typeof raw.contentId === 'string' ? raw.contentId.trim() : '';
      const facultyId =
        typeof raw.facultyId === 'string' && FACULTY_ID_RE.test(raw.facultyId)
          ? raw.facultyId
          : inferFacultyIdFromContentId(contentId) ?? 'fac01';
      if (!contentKind || !CONTENT_ID_RE.test(contentId)) continue;
      const key = `${contentKind}:${contentId}`;
      if (!progressMap.has(key)) {
        progressMap.set(key, { contentKind, contentId, facultyId });
      }
    }
  }

  if (Array.isArray(obj.bookmarks)) {
    for (const raw of obj.bookmarks.slice(0, 1000)) {
      if (!isPlainObject(raw)) continue;
      const contentKind =
        typeof raw.contentKind === 'string' && VALID_BOOKMARK_KINDS.has(raw.contentKind)
          ? (raw.contentKind as NormalizedBookmarkImport['contentKind'])
          : 'lesson';
      const contentId = typeof raw.contentId === 'string' ? raw.contentId.trim() : '';
      if (!CONTENT_ID_RE.test(contentId)) continue;
      const anchorId = typeof raw.anchorId === 'string' ? raw.anchorId.trim().slice(0, 120) : '';
      const label = typeof raw.label === 'string' ? raw.label.trim().slice(0, 240) : '';
      const key = `${contentKind}:${contentId}:${anchorId}`;
      if (!bookmarkMap.has(key)) {
        bookmarkMap.set(key, { contentKind, contentId, anchorId, label });
      }
    }
  }

  if (Array.isArray(obj.notes)) {
    for (const raw of obj.notes.slice(0, 1000)) {
      if (!isPlainObject(raw)) continue;
      const contentId = typeof raw.contentId === 'string' ? raw.contentId.trim() : '';
      const body = typeof raw.body === 'string' ? raw.body.trim().slice(0, 20_000) : '';
      if (!CONTENT_ID_RE.test(contentId) || !body) continue;
      if (raw.isConflictCopy === true) continue;
      if (!seenNoteIds.has(contentId)) {
        seenNoteIds.add(contentId);
        notes.push({ contentId, body });
      }
    }
  }

  if (Array.isArray(obj.studyPositions)) {
    for (const raw of obj.studyPositions.slice(0, 500)) {
      if (!isPlainObject(raw)) continue;
      const contentId = typeof raw.contentId === 'string' ? raw.contentId.trim() : '';
      if (!CONTENT_ID_RE.test(contentId)) continue;
      const facultyId =
        typeof raw.facultyId === 'string' && FACULTY_ID_RE.test(raw.facultyId)
          ? raw.facultyId
          : inferFacultyIdFromContentId(contentId) ?? 'fac01';
      const sectionKey = typeof raw.sectionKey === 'string' ? raw.sectionKey.slice(0, 120) : '';
      const sectionIndex =
        typeof raw.sectionIndex === 'number' && Number.isInteger(raw.sectionIndex) && raw.sectionIndex >= 1
          ? raw.sectionIndex
          : null;
      const sectionTotal =
        typeof raw.sectionTotal === 'number' && Number.isInteger(raw.sectionTotal) && raw.sectionTotal >= 1
          ? raw.sectionTotal
          : null;
      const readerProgressPct =
        typeof raw.readerProgressPct === 'number' && Number.isFinite(raw.readerProgressPct)
          ? Math.max(0, Math.min(100, Math.round(raw.readerProgressPct)))
          : 0;
      const mediaPositionSec =
        typeof raw.mediaPositionSec === 'number' && Number.isFinite(raw.mediaPositionSec)
          ? Math.max(0, Math.round(raw.mediaPositionSec))
          : 0;
      if (!positionMap.has(contentId)) {
        positionMap.set(contentId, {
          contentId,
          facultyId,
          sectionKey,
          sectionIndex,
          sectionTotal,
          readerProgressPct,
          mediaPositionSec,
        });
      }
    }
  }

  if (Array.isArray(obj.examAttempts)) {
    for (const raw of obj.examAttempts.slice(0, 500)) {
      if (!isPlainObject(raw)) continue;
      const examKind =
        typeof raw.examKind === 'string' && VALID_EXAM_KINDS.has(raw.examKind)
          ? (raw.examKind as NormalizedExamImport['examKind'])
          : null;
      const examId = typeof raw.examId === 'string' ? raw.examId.trim().slice(0, 120) : '';
      const total = typeof raw.total === 'number' && Number.isFinite(raw.total) ? Math.floor(raw.total) : null;
      const score = typeof raw.score === 'number' && Number.isFinite(raw.score) ? Math.floor(raw.score) : null;
      if (!examKind || !examId || score === null || total === null || total < 1) continue;
      const safeScore = Math.max(-total, Math.min(score, total));
      const wrongQuestionIds = Array.isArray(raw.wrongQuestionIds)
        ? raw.wrongQuestionIds
            .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
            .map((x) => x.trim().slice(0, 80))
            .slice(0, 100)
        : [];
      const attemptedAt = parseSafeDate(raw.attemptedAt);
      const fingerprint = sha256Hex(
        `account_export_v1|${examKind}|${examId}|${safeScore}|${total}|${attemptedAt.toISOString()}`
      );
      if (!examMap.has(fingerprint)) {
        examMap.set(fingerprint, {
          examKind,
          examId,
          score: safeScore,
          total,
          wrongQuestionIds,
          fingerprint,
          attemptedAt,
        });
      }
    }
  }

  if (Array.isArray(obj.flashcardReviews)) {
    for (const raw of obj.flashcardReviews.slice(0, 1000)) {
      if (!isPlainObject(raw)) continue;
      const deckId = typeof raw.deckId === 'string' ? raw.deckId.trim() : '';
      const cardId = typeof raw.cardId === 'string' ? raw.cardId.trim() : '';
      if (!CONTENT_ID_RE.test(deckId) || !CONTENT_ID_RE.test(cardId)) continue;
      const key = `${deckId}:${cardId}`;
      if (!flashcardMap.has(key)) {
        flashcardMap.set(key, {
          deckId,
          cardId,
          easeFactor:
            typeof raw.easeFactor === 'number' && Number.isFinite(raw.easeFactor)
              ? Math.max(1.3, Math.min(4.0, raw.easeFactor))
              : 2.5,
          intervalDays:
            typeof raw.intervalDays === 'number' && Number.isFinite(raw.intervalDays)
              ? Math.max(0, Math.min(3650, Math.floor(raw.intervalDays)))
              : 0,
          repetitions:
            typeof raw.repetitions === 'number' && Number.isFinite(raw.repetitions)
              ? Math.max(0, Math.min(1000, Math.floor(raw.repetitions)))
              : 0,
          lapses:
            typeof raw.lapses === 'number' && Number.isFinite(raw.lapses)
              ? Math.max(0, Math.min(1000, Math.floor(raw.lapses)))
              : 0,
          nextReviewAt: parseSafeDate(raw.nextReviewAt),
        });
      }
    }
  }

  const progress = [...progressMap.values()].sort((a, b) =>
    `${a.contentKind}:${a.contentId}`.localeCompare(`${b.contentKind}:${b.contentId}`)
  );
  const bookmarks = [...bookmarkMap.values()].sort((a, b) =>
    `${a.contentKind}:${a.contentId}:${a.anchorId}`.localeCompare(
      `${b.contentKind}:${b.contentId}:${b.anchorId}`
    )
  );
  const positions = [...positionMap.values()].sort((a, b) => a.contentId.localeCompare(b.contentId));
  const exams = [...examMap.values()].sort((a, b) => a.fingerprint.localeCompare(b.fingerprint));
  const flashcards = [...flashcardMap.values()].sort((a, b) =>
    `${a.deckId}:${a.cardId}`.localeCompare(`${b.deckId}:${b.cardId}`)
  );
  notes.sort((a, b) => a.contentId.localeCompare(b.contentId));

  const completedLessons = progress.filter((p) => p.contentKind === 'lesson' || p.contentKind === 'eng_studio').length;
  const completedModules = progress.filter((p) => p.contentKind === 'module').length;
  const totalItems =
    progress.length + bookmarks.length + notes.length + positions.length + exams.length + flashcards.length;

  const canonicalDigest = sha256Hex(
    JSON.stringify({
      sourceKind,
      exportFormat: 'daneshgahe_omran_account_export_v1',
      progress,
      bookmarks,
      notes,
      positions,
      exams: exams.map((e) => ({ ...e, attemptedAt: e.attemptedAt.toISOString() })),
      flashcards: flashcards.map((f) => ({ ...f, nextReviewAt: f.nextReviewAt.toISOString() })),
    })
  );

  return {
    valid: true,
    sourceKind,
    payloadSha256: canonicalDigest,
    progress,
    bookmarks,
    notes,
    positions,
    exams,
    flashcards,
    counts: {
      completedLessons,
      completedModules,
      bookmarks: bookmarks.length,
      notes: notes.length,
      studyPositions: positions.length,
      examAttempts: exams.length,
      flashcards: flashcards.length,
      totalItems,
    },
    diagnostics,
  };
}

/**
 * Pure parser & normalizer for JSON v1 backups, portable account exports, and guest localStorage snapshots.
 * Handles all v1 keys + legacy fac03/fac04 + Chopra reading parts/flashcards/exams + reader state.
 */
export function parseAndNormalizeImportPayload(input: {
  sourceKind: ImportSourceKind;
  rawJson?: string;
  payload?: unknown;
}): NormalizedImportPlan {
  const diagnostics: ImportDiagnostic[] = [];
  let obj: unknown = input.payload;

  if (typeof input.rawJson === 'string') {
    if (input.rawJson.trim().length === 0) {
      return buildEmptyFailedPlan(input.sourceKind, '', [
        {
          severity: 'error',
          key: 'json',
          code: 'EMPTY_JSON',
          messageFa: 'متن فایل پشتیبان خالی است. یک فایل JSON نسخهٔ ۱ معتبر انتخاب کنید.',
          messageEn: 'Backup JSON input is empty. Please provide a valid schemaVersion 1 JSON file.',
        },
      ]);
    }
    try {
      obj = JSON.parse(input.rawJson);
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Syntax error';
      return buildEmptyFailedPlan(input.sourceKind, input.rawJson, [
        {
          severity: 'error',
          key: 'json',
          code: 'CORRUPT_JSON',
          messageFa: `فایل JSON آسیب دیده یا ساختار نامعتبری دارد (${detail}). هیچ داده‌ای تغییر نکرد.`,
          messageEn: `Corrupt JSON syntax (${detail}). No account data was modified.`,
        },
      ]);
    }
  }

  if (!isPlainObject(obj)) {
    return buildEmptyFailedPlan(input.sourceKind, String(obj), [
      {
        severity: 'error',
        key: 'root',
        code: 'INVALID_ROOT',
        messageFa: 'ساختار ریشهٔ فایل پشتیبان باید یک شیء JSON باشد.',
        messageEn: 'Backup payload root must be a JSON object.',
      },
    ]);
  }

  if (input.sourceKind === 'json_backup_v1' && obj.schemaVersion !== 1 && obj.schemaVersion !== 2) {
    return buildEmptyFailedPlan(input.sourceKind, JSON.stringify(obj), [
      {
        severity: 'error',
        key: 'schemaVersion',
        code: 'UNSUPPORTED_SCHEMA_VERSION',
        messageFa:
          'نسخهٔ فایل پشتیبان پشتیبانی نمی‌شود (تنها schemaVersion: 1 یا 2 معتبر است). لطفاً فایل پشتیبان دانشگاه عمران را انتخاب کنید.',
        messageEn:
          'Unsupported backup schema version (expected schemaVersion: 1 or 2). Please choose a valid Daneshgahe Omran backup.',
      },
    ]);
  }

  // Safely re-import Phase 9 portable account exports (daneshgahe_omran_account_export_v1)
  if (obj.exportFormat === 'daneshgahe_omran_account_export_v1') {
    return parseAccountExportV1(obj, input.sourceKind);
  }

  // Flag unknown keys cleanly as non-fatal diagnostics
  for (const key of Object.keys(obj)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    if (!KNOWN_TOP_LEVEL_KEYS.has(key)) {
      diagnostics.push({
        severity: 'warning',
        key,
        code: 'UNKNOWN_KEY',
        messageFa: `کلید ناشناختهٔ «${key}» برای ایمنی نادیده گرفته شد.`,
        messageEn: `Unknown key "${key}" was safely skipped.`,
      });
    }
  }

  // Surface any corrupt localStorage keys reported by client scanner
  if (Array.isArray(obj.corruptLocalKeys)) {
    for (const k of obj.corruptLocalKeys.slice(0, 20)) {
      if (typeof k === 'string' && k.trim().length > 0) {
        diagnostics.push({
          severity: 'warning',
          key: k.slice(0, 80),
          code: 'CORRUPT_LOCAL_KEY',
          messageFa: `کلید محلی «${k.slice(0, 80)}» دارای JSON آسیب‌دیده بود و از انتقال کنار گذاشته شد.`,
          messageEn: `Local storage key "${k.slice(0, 80)}" had corrupt JSON and was skipped.`,
        });
      }
    }
  }

  // 1. Progress (completed lessons, modules, and English CEFR/ESP lessons)
  const progressMap = new Map<string, NormalizedProgressImport>();
  const addProgress = (
    contentKind: NormalizedProgressImport['contentKind'],
    contentId: string,
    facultyId: string
  ) => {
    const key = `${contentKind}:${contentId}`;
    if (!progressMap.has(key)) {
      progressMap.set(key, { contentKind, contentId, facultyId });
    }
  };

  for (const lid of sanitizeIdList(obj.completedLessonIds, 'completedLessonIds', 1000, diagnostics)) {
    const fac = inferFacultyIdFromContentId(lid) ?? 'fac01';
    addProgress('lesson', lid, fac);
  }
  for (const mid of sanitizeIdList(obj.completedIds, 'completedIds', 1000, diagnostics)) {
    addProgress('module', mid, 'fac01');
  }

  if (isPlainObject(obj.englishState) && Array.isArray(obj.englishState.completedLessonIds)) {
    for (const eid of sanitizeIdList(
      obj.englishState.completedLessonIds,
      'englishState.completedLessonIds',
      300,
      diagnostics
    )) {
      addProgress('eng_studio', eid, 'fac13');
    }
  }

  // 2. Bookmarks (unified + legacy fac03/fac04 + modules + reader anchors)
  const bookmarkMap = new Map<string, NormalizedBookmarkImport>();
  const addBookmark = (b: NormalizedBookmarkImport) => {
    const key = `${b.contentKind}:${b.contentId}:${b.anchorId}`;
    if (!bookmarkMap.has(key)) {
      bookmarkMap.set(key, b);
    }
  };

  const lessonBookmarkIds = [
    ...sanitizeIdList(obj.lessonBookmarks, 'lessonBookmarks', 1000, diagnostics),
    ...sanitizeIdList(obj.legacyFac03Bookmarks, 'legacyFac03Bookmarks', 500, diagnostics),
    ...sanitizeIdList(obj.legacyFac04Bookmarks, 'legacyFac04Bookmarks', 500, diagnostics),
  ];
  for (const lid of lessonBookmarkIds) {
    addBookmark({ contentKind: 'lesson', contentId: lid, anchorId: '', label: '' });
  }
  for (const mid of sanitizeIdList(obj.savedIds, 'savedIds', 1000, diagnostics)) {
    addBookmark({ contentKind: 'module', contentId: mid, anchorId: '', label: '' });
  }
  if (obj.readerBookmarks !== undefined && obj.readerBookmarks !== null) {
    if (!Array.isArray(obj.readerBookmarks)) {
      diagnostics.push({
        severity: 'warning',
        key: 'readerBookmarks',
        code: 'EXPECTED_ARRAY',
        messageFa: 'فهرست نشانک‌های حالت مطالعه معتبر نبود و رد شد.',
        messageEn: 'readerBookmarks was not an array and was skipped.',
      });
    } else {
      let skippedReader = 0;
      for (const rawItem of obj.readerBookmarks.slice(0, 120)) {
        if (!isPlainObject(rawItem) || typeof rawItem.docId !== 'string') {
          skippedReader += 1;
          continue;
        }
        const docId = rawItem.docId.trim();
        if (!CONTENT_ID_RE.test(docId)) {
          skippedReader += 1;
          continue;
        }
        const anchorId =
          typeof rawItem.headingId === 'string'
            ? rawItem.headingId.trim().slice(0, 160)
            : typeof rawItem.id === 'string'
              ? rawItem.id.trim().slice(0, 160)
              : '';
        const label =
          typeof rawItem.label === 'string'
            ? rawItem.label.trim().slice(0, 240)
            : typeof rawItem.title === 'string'
              ? rawItem.title.trim().slice(0, 240)
              : '';
        addBookmark({
          contentKind: 'reader_anchor',
          contentId: docId,
          anchorId,
          label,
        });
      }
      if (skippedReader > 0) {
        diagnostics.push({
          severity: 'warning',
          key: 'readerBookmarks',
          code: 'INVALID_READER_BOOKMARKS_SKIPPED',
          messageFa: `${skippedReader} نشانک نامعتبر حالت مطالعه رد شد.`,
          messageEn: `Skipped ${skippedReader} invalid reader bookmark(s).`,
        });
      }
    }
  }

  // 3. Private notes (legacy fac04 < legacy fac03 < unified lessonNotes, preserving exact Persian UTF-8)
  const mergedNotes: Record<string, string> = {
    ...sanitizeNoteRecord(obj.legacyFac04Notes, 'legacyFac04Notes', diagnostics),
    ...sanitizeNoteRecord(obj.legacyFac03Notes, 'legacyFac03Notes', diagnostics),
    ...sanitizeNoteRecord(obj.lessonNotes, 'lessonNotes', diagnostics),
  };
  const notes: NormalizedNoteImport[] = Object.entries(mergedNotes)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([contentId, body]) => ({ contentId, body }));

  // 4. Study positions (lastLesson + legacy fac03/fac04 last + Chopra reading parts + Reader progressPct)
  // Visiting/reading parts NEVER inflate lesson_progress!
  const positionMap = new Map<string, NormalizedPositionImport>();
  const addPosition = (pos: NormalizedPositionImport) => {
    positionMap.set(pos.contentId, pos);
  };

  if (typeof obj.legacyFac03Last === 'string' && CONTENT_ID_RE.test(obj.legacyFac03Last.trim())) {
    addPosition({
      contentId: obj.legacyFac03Last.trim(),
      facultyId: 'fac03',
      sectionKey: '',
      sectionIndex: null,
      sectionTotal: null,
      readerProgressPct: 0,
      mediaPositionSec: 0,
    });
  }
  if (typeof obj.legacyFac04Last === 'string' && CONTENT_ID_RE.test(obj.legacyFac04Last.trim())) {
    addPosition({
      contentId: obj.legacyFac04Last.trim(),
      facultyId: 'fac04',
      sectionKey: '',
      sectionIndex: null,
      sectionTotal: null,
      readerProgressPct: 0,
      mediaPositionSec: 0,
    });
  }
  if (isPlainObject(obj.lastLesson)) {
    const fId = typeof obj.lastLesson.facultyId === 'string' ? obj.lastLesson.facultyId.trim() : '';
    const lId = typeof obj.lastLesson.lessonId === 'string' ? obj.lastLesson.lessonId.trim() : '';
    if (FACULTY_ID_RE.test(fId) && CONTENT_ID_RE.test(lId)) {
      addPosition({
        contentId: lId,
        facultyId: fId,
        sectionKey: '',
        sectionIndex: null,
        sectionTotal: null,
        readerProgressPct: 0,
        mediaPositionSec: 0,
      });
    } else if (fId || lId) {
      diagnostics.push({
        severity: 'warning',
        key: 'lastLesson',
        code: 'INVALID_LAST_LESSON',
        messageFa: 'اطلاعات آخرین درس مطالعه شده نامعتبر بود و رد شد.',
        messageEn: 'lastLesson contained an invalid facultyId or lessonId and was skipped.',
      });
    }
  }

  if (isPlainObject(obj.chopraReadingParts)) {
    for (const [chapterKey, partVal] of Object.entries(obj.chopraReadingParts)) {
      if (FORBIDDEN_KEYS.has(chapterKey)) continue;
      const chMatch = chapterKey.match(/(\d{1,2})$/);
      const chNum = chMatch ? Number.parseInt(chMatch[1], 10) : Number.NaN;
      const partNum =
        typeof partVal === 'number'
          ? Math.floor(partVal)
          : typeof partVal === 'string'
            ? Number.parseInt(partVal, 10)
            : Number.NaN;
      if (!Number.isInteger(chNum) || chNum < 1 || chNum > 23 || !Number.isInteger(partNum) || partNum < 1 || partNum > 30) {
        diagnostics.push({
          severity: 'warning',
          key: `chopra:reading-part:v1:${chapterKey}`,
          code: 'INVALID_CHOPRA_PART',
          messageFa: `بخش مطالعهٔ چوپرا برای کلید «${chapterKey}» نامعتبر بود و رد شد.`,
          messageEn: `Invalid Chopra reading part for "${chapterKey}" was skipped.`,
        });
        continue;
      }
      const contentId = `f7_ch${String(chNum).padStart(2, '0')}`;
      addPosition({
        contentId,
        facultyId: 'fac07',
        sectionKey: `part:${partNum}`,
        sectionIndex: partNum,
        sectionTotal: null,
        readerProgressPct: 0,
        mediaPositionSec: 0,
      });
    }
  }

  if (isPlainObject(obj.readerProgress)) {
    for (const [docIdRaw, entry] of Object.entries(obj.readerProgress)) {
      if (FORBIDDEN_KEYS.has(docIdRaw) || !isPlainObject(entry)) continue;
      const docId = docIdRaw.trim();
      if (!CONTENT_ID_RE.test(docId)) continue;
      const pctRaw = typeof entry.progressPct === 'number' ? entry.progressPct : Number.NaN;
      if (!Number.isFinite(pctRaw)) continue;
      const pct = Math.max(0, Math.min(100, Math.round(pctRaw)));
      const existing = positionMap.get(docId);
      addPosition({
        contentId: docId,
        facultyId: existing?.facultyId ?? inferFacultyIdFromContentId(docId) ?? 'fac01',
        sectionKey: existing?.sectionKey ?? '',
        sectionIndex: existing?.sectionIndex ?? null,
        sectionTotal: existing?.sectionTotal ?? null,
        readerProgressPct: pct,
        mediaPositionSec: existing?.mediaPositionSec ?? 0,
      });
    }
  }

  // 5. Exam attempts (tagged local_import with deterministic SHA-256 fingerprint for zero-duplicate re-import)
  const examMap = new Map<string, NormalizedExamImport>();
  const addExam = (e: NormalizedExamImport) => {
    if (!examMap.has(e.fingerprint)) {
      examMap.set(e.fingerprint, e);
    }
  };

  if (Array.isArray(obj.examHistory)) {
    let skippedExams = 0;
    for (const rawItem of obj.examHistory.slice(0, 100)) {
      if (!isPlainObject(rawItem)) {
        skippedExams += 1;
        continue;
      }
      const correct = typeof rawItem.correct === 'number' && Number.isFinite(rawItem.correct) ? Math.max(0, Math.floor(rawItem.correct)) : null;
      const total = typeof rawItem.total === 'number' && Number.isFinite(rawItem.total) ? Math.floor(rawItem.total) : null;
      const scope = typeof rawItem.scope === 'string' && rawItem.scope.trim() ? rawItem.scope.trim().slice(0, 60) : 'general';
      const level = typeof rawItem.level === 'string' && rawItem.level.trim() ? rawItem.level.trim().slice(0, 40) : 'standard';
      const dateStr = typeof rawItem.dateStr === 'string' ? rawItem.dateStr.trim().slice(0, 64) : '';
      if (correct === null || total === null || total < 1) {
        skippedExams += 1;
        continue;
      }
      const safeScore = Math.min(correct, total);
      const examId = `${scope}:${level}`;
      const fingerprint = sha256Hex(`mecmovies_exam|${examId}|${dateStr}|${safeScore}|${total}|${String(rawItem.id ?? '')}`);
      addExam({
        examKind: 'mecmovies_exam',
        examId,
        score: safeScore,
        total,
        wrongQuestionIds: [],
        fingerprint,
        attemptedAt: parseSafeDate(dateStr),
      });
    }
    if (skippedExams > 0) {
      diagnostics.push({
        severity: 'warning',
        key: 'examHistory',
        code: 'INVALID_EXAMS_SKIPPED',
        messageFa: `${skippedExams} رکورد آزمون نامعتبر رد شد.`,
        messageEn: `Skipped ${skippedExams} invalid exam history entry(ies).`,
      });
    }
  }

  for (const problemId of sanitizeIdList(obj.solvedProblems, 'solvedProblems', 200, diagnostics)) {
    const fingerprint = sha256Hex(`practice|${problemId}|1|1`);
    addExam({
      examKind: 'practice',
      examId: problemId,
      score: 1,
      total: 1,
      wrongQuestionIds: [],
      fingerprint,
      attemptedAt: new Date('2026-01-01T00:00:00.000Z'),
    });
  }

  if (isPlainObject(obj.chopraExamScores)) {
    for (const [examKey, val] of Object.entries(obj.chopraExamScores)) {
      if (FORBIDDEN_KEYS.has(examKey) || !CONTENT_ID_RE.test(examKey.trim())) continue;
      let score = 0;
      let total = 100;
      if (typeof val === 'number' && Number.isFinite(val)) {
        score = Math.max(0, Math.min(100, Math.round(val)));
        total = 100;
      } else if (isPlainObject(val) && typeof val.score === 'number' && typeof val.total === 'number' && val.total >= 1) {
        total = Math.max(1, Math.floor(val.total));
        score = Math.max(0, Math.min(total, Math.floor(val.score)));
      } else {
        continue;
      }
      const examId = examKey.trim();
      const fingerprint = sha256Hex(`chopra_quiz|${examId}|${score}|${total}`);
      addExam({
        examKind: 'chopra_quiz',
        examId,
        score,
        total,
        wrongQuestionIds: [],
        fingerprint,
        attemptedAt: parseSafeDate(isPlainObject(val) ? val.updatedAt ?? val.attemptedAt : undefined),
      });
    }
  }

  if (isPlainObject(obj.mathMastery)) {
    const score =
      typeof obj.mathMastery.placementScore === 'number' && Number.isFinite(obj.mathMastery.placementScore)
        ? Math.max(0, Math.floor(obj.mathMastery.placementScore))
        : null;
    const total =
      typeof obj.mathMastery.placementTotal === 'number' && Number.isFinite(obj.mathMastery.placementTotal)
        ? Math.floor(obj.mathMastery.placementTotal)
        : null;
    if (score !== null && total !== null && total >= 1) {
      const safeScore = Math.min(score, total);
      const track =
        typeof obj.mathMastery.recommendedTrackId === 'string'
          ? obj.mathMastery.recommendedTrackId.slice(0, 16)
          : 'A';
      const evalAt = typeof obj.mathMastery.placementEvaluatedAt === 'string' ? obj.mathMastery.placementEvaluatedAt : '';
      const fingerprint = sha256Hex(`math_placement|${track}|${safeScore}|${total}|${evalAt}`);
      addExam({
        examKind: 'math_placement',
        examId: `track_${track}`,
        score: safeScore,
        total,
        wrongQuestionIds: [],
        fingerprint,
        attemptedAt: parseSafeDate(evalAt),
      });
    }
  }

  if (isPlainObject(obj.englishState) && Array.isArray(obj.englishState.examAttempts)) {
    for (const rawAttempt of obj.englishState.examAttempts.slice(0, 50)) {
      if (!isPlainObject(rawAttempt)) continue;
      const total = typeof rawAttempt.total === 'number' && Number.isFinite(rawAttempt.total) ? Math.floor(rawAttempt.total) : null;
      const score = typeof rawAttempt.score === 'number' && Number.isFinite(rawAttempt.score) ? Math.floor(rawAttempt.score) : null;
      if (score === null || total === null || total < 1) continue;
      const safeScore = Math.max(-total, Math.min(score, total));
      const examId = typeof rawAttempt.id === 'string' && rawAttempt.id.trim() ? rawAttempt.id.trim().slice(0, 80) : 'msc_1264';
      const atStr = typeof rawAttempt.date === 'string' ? rawAttempt.date : typeof rawAttempt.attemptedAt === 'string' ? rawAttempt.attemptedAt : '';
      const fingerprint = sha256Hex(`english_1264|${examId}|${safeScore}|${total}|${atStr}`);
      addExam({
        examKind: 'english_1264',
        examId,
        score: safeScore,
        total,
        wrongQuestionIds: [],
        fingerprint,
        attemptedAt: parseSafeDate(atStr),
      });
    }
  }

  // 6. Flashcards (Chopra + English SM-2)
  const flashcardMap = new Map<string, NormalizedFlashcardImport>();
  const addFlashcard = (fc: NormalizedFlashcardImport) => {
    const key = `${fc.deckId}:${fc.cardId}`;
    if (!flashcardMap.has(key)) {
      flashcardMap.set(key, fc);
    }
  };

  if (isPlainObject(obj.chopraFlashcards)) {
    for (const [cardIdRaw, state] of Object.entries(obj.chopraFlashcards)) {
      if (FORBIDDEN_KEYS.has(cardIdRaw) || !CONTENT_ID_RE.test(cardIdRaw.trim())) continue;
      const cardId = cardIdRaw.trim();
      const s = isPlainObject(state) ? state : {};
      const easeFactor =
        typeof s.easeFactor === 'number' && Number.isFinite(s.easeFactor)
          ? Math.max(1.3, Math.min(4.0, s.easeFactor))
          : 2.5;
      const intervalDays =
        typeof s.intervalDays === 'number' && Number.isFinite(s.intervalDays)
          ? Math.max(0, Math.min(3650, Math.floor(s.intervalDays)))
          : 1;
      const repetitions =
        typeof s.repetitions === 'number' && Number.isFinite(s.repetitions)
          ? Math.max(0, Math.min(1000, Math.floor(s.repetitions)))
          : typeof state === 'string' && state === 'known'
            ? 1
            : 0;
      const lapses =
        typeof s.lapses === 'number' && Number.isFinite(s.lapses)
          ? Math.max(0, Math.min(1000, Math.floor(s.lapses)))
          : 0;
      addFlashcard({
        deckId: 'chopra',
        cardId,
        easeFactor,
        intervalDays,
        repetitions,
        lapses,
        nextReviewAt: parseSafeDate(s.nextReviewAt ?? s.dueAt),
      });
      if (flashcardMap.size >= 500) break;
    }
  }

  const progress = [...progressMap.values()].sort((a, b) =>
    `${a.contentKind}:${a.contentId}`.localeCompare(`${b.contentKind}:${b.contentId}`)
  );
  const bookmarks = [...bookmarkMap.values()].sort((a, b) =>
    `${a.contentKind}:${a.contentId}:${a.anchorId}`.localeCompare(
      `${b.contentKind}:${b.contentId}:${b.anchorId}`
    )
  );
  const positions = [...positionMap.values()].sort((a, b) => a.contentId.localeCompare(b.contentId));
  const exams = [...examMap.values()].sort((a, b) => a.fingerprint.localeCompare(b.fingerprint));
  const flashcards = [...flashcardMap.values()].sort((a, b) =>
    `${a.deckId}:${a.cardId}`.localeCompare(`${b.deckId}:${b.cardId}`)
  );

  const completedLessons = progress.filter((p) => p.contentKind === 'lesson' || p.contentKind === 'eng_studio').length;
  const completedModules = progress.filter((p) => p.contentKind === 'module').length;
  const totalItems =
    progress.length + bookmarks.length + notes.length + positions.length + exams.length + flashcards.length;

  const canonicalDigest = sha256Hex(
    JSON.stringify({
      sourceKind: input.sourceKind,
      progress,
      bookmarks,
      notes,
      positions,
      exams: exams.map((e) => ({ ...e, attemptedAt: e.attemptedAt.toISOString() })),
      flashcards: flashcards.map((f) => ({ ...f, nextReviewAt: f.nextReviewAt.toISOString() })),
    })
  );

  return {
    valid: true,
    sourceKind: input.sourceKind,
    payloadSha256: canonicalDigest,
    progress,
    bookmarks,
    notes,
    positions,
    exams,
    flashcards,
    counts: {
      completedLessons,
      completedModules,
      bookmarks: bookmarks.length,
      notes: notes.length,
      studyPositions: positions.length,
      examAttempts: exams.length,
      flashcards: flashcards.length,
      totalItems,
    },
    diagnostics,
  };
}
