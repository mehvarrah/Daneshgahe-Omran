import type {
  AttemptRecord,
  QuizMode,
  QuizQuestion,
  SubjectId,
} from '../../contracts/konkoor_reverse';
import { journeyKey } from '../../platform/storage/journey_sync_store';
import { getSafe, removeSafe, saveValidatedJson } from '../../platform/storage/safe_storage';

const QUIZ_DRAFT_KEY = 'omran_konkoor_reverse_quiz_draft_v1';

export interface SessionAnswer {
  questionId: string;
  selectedOption: 1 | 2 | 3 | 4 | null;
  isCorrect: boolean;
  timeSpentSeconds: number;
}

export interface PersistedQuizDraft {
  version: 1;
  mode: QuizMode;
  subject: SubjectId | 'all';
  subtopicId: string | 'all';
  year: number | 'all';
  questionIds: string[];
  currentIndex: number;
  answers: Record<string, SessionAnswer>;
  deadlineMs: number | null;
  startedAtMs: number;
  questionStartedAtMs: number;
  committed: boolean;
}

/**
 * Wall-clock remaining seconds for timed simulator sessions.
 * Immune to setInterval drift when mobile screen locks or tab suspends.
 */
export function computeRemainingSeconds(deadlineMs: number | null, nowMs: number = Date.now()): number {
  if (deadlineMs === null) return 0;
  return Math.max(0, Math.ceil((deadlineMs - nowMs) / 1000));
}

export function isSimulatorExpired(
  mode: QuizMode,
  deadlineMs: number | null,
  nowMs: number = Date.now()
): boolean {
  return mode === 'simulator' && deadlineMs !== null && nowMs >= deadlineMs;
}

/**
 * Build one canonical AttemptRecord per question for timed simulator finalization.
 * Ensures changing an answer before submit never double-counts attempts and unanswered
 * questions are recorded accurately as skipped (selectedOption: null).
 */
export function buildSimulatorAttempts(
  questions: QuizQuestion[],
  answers: Record<string, SessionAnswer>,
  finishedAtMs: number = Date.now()
): AttemptRecord[] {
  return questions.map((q, idx) => {
    const ans = answers[q.id];
    const selectedOption = ans?.selectedOption ?? null;
    const isCorrect = selectedOption !== null && selectedOption === q.correctOption;
    const timeSpentSeconds =
      ans && Number.isFinite(ans.timeSpentSeconds) && ans.timeSpentSeconds > 0
        ? Math.round(ans.timeSpentSeconds)
        : 0;

    return {
      questionId: q.id,
      subject: q.subject,
      subtopicId: q.subtopicId,
      selectedOption,
      isCorrect,
      timeSpentSeconds,
      timestamp: finishedAtMs + idx,
      mode: 'simulator',
    };
  });
}

export function saveQuizDraft(draft: PersistedQuizDraft, owner?: string | null): boolean {
  return saveValidatedJson(journeyKey(QUIZ_DRAFT_KEY, owner), draft);
}

export function loadQuizDraft(owner?: string | null): PersistedQuizDraft | null {
  try {
    const raw = getSafe(journeyKey(QUIZ_DRAFT_KEY, owner));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedQuizDraft>;
    if (
      parsed.version !== 1 ||
      !Array.isArray(parsed.questionIds) ||
      parsed.questionIds.length === 0
    ) {
      return null;
    }
    const validModes: QuizMode[] = ['adaptive', 'sprint', 'simulator', 'custom'];
    if (!parsed.mode || !validModes.includes(parsed.mode)) return null;
    const questionIds = parsed.questionIds.filter((id): id is string => typeof id === 'string');
    if (questionIds.length === 0) return null;
    const currentIndex =
      typeof parsed.currentIndex === 'number' && Number.isFinite(parsed.currentIndex)
        ? Math.max(0, Math.min(questionIds.length - 1, Math.floor(parsed.currentIndex)))
        : 0;
    const answers =
      parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {};
    return {
      version: 1,
      mode: parsed.mode,
      subject: (parsed.subject as SubjectId | 'all') ?? 'all',
      subtopicId: typeof parsed.subtopicId === 'string' ? parsed.subtopicId : 'all',
      year: typeof parsed.year === 'number' ? parsed.year : 'all',
      questionIds,
      currentIndex,
      answers,
      deadlineMs: typeof parsed.deadlineMs === 'number' ? parsed.deadlineMs : null,
      startedAtMs: typeof parsed.startedAtMs === 'number' ? parsed.startedAtMs : Date.now(),
      questionStartedAtMs:
        typeof parsed.questionStartedAtMs === 'number'
          ? parsed.questionStartedAtMs
          : Date.now(),
      committed: Boolean(parsed.committed),
    };
  } catch {
    return null;
  }
}

export function clearQuizDraft(owner?: string | null): void {
  removeSafe(journeyKey(QUIZ_DRAFT_KEY, owner));
}
