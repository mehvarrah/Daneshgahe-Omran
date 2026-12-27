import { journeyKey } from '../../platform/storage/journey_sync_store';
import type {
  AttemptRecord,
  FormulaMemoryState,
  PersistedProgress,
  QuizMode,
  SubjectId,
} from '../../contracts/konkoor_reverse';
import { getSafe, saveValidatedJson } from '../../platform/storage/safe_storage';

const STORAGE_KEY = 'omran_konkoor_reverse_v1';

export function createEmptyProgress(): PersistedProgress {
  return {
    attempts: [],
    bookmarkedIds: [],
    targetExamDate: '',
    dailyStudyMinutes: 30,
    masteredShortcutIds: [],
    formulaProgress: {},
  };
}

const SUBJECT_IDS: readonly SubjectId[] = [
  'english', 'math', 'solids', 'geotech', 'fluids', 'design',
];
const QUIZ_MODES: readonly QuizMode[] = ['adaptive', 'sprint', 'simulator', 'custom'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function finiteNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** Drop malformed attempt entries instead of crashing downstream readers. */
function sanitizeAttempts(raw: unknown): AttemptRecord[] {
  if (!Array.isArray(raw)) return [];
  const out: AttemptRecord[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const selected = item.selectedOption;
    const timeSpent = finiteNumber(item.timeSpentSeconds);
    const timestamp = finiteNumber(item.timestamp);
    if (
      typeof item.questionId !== 'string' || !item.questionId ||
      typeof item.subtopicId !== 'string' ||
      !SUBJECT_IDS.includes(item.subject as SubjectId) ||
      !(selected === null || selected === 1 || selected === 2 || selected === 3 || selected === 4) ||
      typeof item.isCorrect !== 'boolean' ||
      timeSpent === null || timestamp === null ||
      !QUIZ_MODES.includes(item.mode as QuizMode)
    ) {
      continue;
    }
    out.push({
      questionId: item.questionId,
      subject: item.subject as SubjectId,
      subtopicId: item.subtopicId,
      selectedOption: selected,
      isCorrect: item.isCorrect,
      timeSpentSeconds: Math.max(0, timeSpent),
      timestamp,
      mode: item.mode as QuizMode,
    });
  }
  return out;
}

function sanitizeFormulaProgress(raw: unknown): Record<string, FormulaMemoryState> {
  if (!isRecord(raw)) return {};
  const out: Record<string, FormulaMemoryState> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!isRecord(value)) continue;
    const box = finiteNumber(value.box);
    const nextReviewAt = finiteNumber(value.nextReviewAt);
    const lastReviewedAt = finiteNumber(value.lastReviewedAt);
    const reviewCount = finiteNumber(value.reviewCount);
    const lapseCount = finiteNumber(value.lapseCount);
    if (
      box === null || !Number.isInteger(box) || box < 0 || box > 5 ||
      nextReviewAt === null || lastReviewedAt === null ||
      reviewCount === null || lapseCount === null
    ) {
      continue;
    }
    out[key] = {
      box: box as FormulaMemoryState['box'],
      nextReviewAt,
      lastReviewedAt,
      reviewCount: Math.max(0, Math.floor(reviewCount)),
      lapseCount: Math.max(0, Math.floor(lapseCount)),
    };
  }
  return out;
}

/**
 * Validate persisted progress element-by-element. Corrupt or hand-edited
 * storage yields a clean partial state instead of crashing the hub.
 */
export function sanitizeProgress(raw: unknown): PersistedProgress {
  const parsed: Partial<PersistedProgress> = isRecord(raw) ? raw : {};
  return {
    attempts: sanitizeAttempts(parsed.attempts),
    bookmarkedIds: Array.isArray(parsed.bookmarkedIds)
      ? parsed.bookmarkedIds.filter((id): id is string => typeof id === 'string')
      : [],
    targetExamDate:
      typeof parsed.targetExamDate === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(parsed.targetExamDate)
        ? parsed.targetExamDate
        : '',
    dailyStudyMinutes:
      parsed.dailyStudyMinutes === 15 ||
      parsed.dailyStudyMinutes === 30 ||
      parsed.dailyStudyMinutes === 60
        ? parsed.dailyStudyMinutes
        : 30,
    masteredShortcutIds: Array.isArray(parsed.masteredShortcutIds)
      ? parsed.masteredShortcutIds.filter((id): id is string => typeof id === 'string')
      : [],
    formulaProgress: sanitizeFormulaProgress(parsed.formulaProgress),
  };
}

export function loadProgress(owner?: string | null): PersistedProgress {
  try {
    const raw = getSafe(journeyKey(STORAGE_KEY, owner));
    if (!raw) return createEmptyProgress();
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(progress: PersistedProgress, owner?: string | null): boolean {
  return saveValidatedJson(journeyKey(STORAGE_KEY, owner), progress);
}

/** The report reset is narrower than a full account reset. */
export function withoutAttemptHistory(progress: PersistedProgress): PersistedProgress {
  return { ...progress, attempts: [] };
}

export function clearProgress(owner?: string | null): PersistedProgress {
  const fresh = createEmptyProgress();
  saveValidatedJson(journeyKey(STORAGE_KEY, owner), fresh);
  return fresh;
}
