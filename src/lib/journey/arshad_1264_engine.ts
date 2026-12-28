import { subjectIdSchema, examYearSchema, choiceSchema, historySchema } from './study_records';
import { z } from 'zod';
import {
  ARSHAD_1264_EXAMS,
  ARSHAD_1264_SUBDISCIPLINES,
  type ArshadChoice,
  type ArshadExamSubjectSlice,
  type ArshadExamYear,
  type ArshadSubjectId,
} from '../../data/arshad/arshad_1264_exams';
import { CM_PILOT_AUDIT_ITEMS } from '../../data/arshad/arshad_1264_audit_catalog';
import { getSafe, saveValidatedJson } from '../../platform/storage/safe_storage';

export type ArshadAnswerMap = Record<number, ArshadChoice>;

export type ArshadQuestionStatus = 'correct' | 'wrong' | 'blank' | 'unkeyed' | 'disputed' | 'cancelled';

/**
 * Question IDs flagged with confirmed print/physical discrepancies during scientific audit
 * (e.g. q_1405_65 print error c_u=6 vs 60 kPa; q_1405_68 missing porosity n).
 * Excluded from negative marking by default so learners are never unfairly penalized.
 */
export const ARSHAD_DISPUTED_QUESTION_IDS: ReadonlySet<string> = new Set(
  CM_PILOT_AUDIT_ITEMS.filter((item) => item.scientificStatus === 'discrepancy_flagged').map(
    (item) => item.questionId
  )
);

const PERSIAN_CHAR_RE = /[\u0600-\u06FF]/;

export function hasPersianScript(text: string): boolean {
  return PERSIAN_CHAR_RE.test(text);
}

/**
 * Resolves the display text, text direction, and honest fallback flag for Arshad 1264
 * explanations/tips so Persian explanations never render in broken LTR inside EN mode.
 */
export function getArshadSolutionPresentation(
  question: {
    readonly solutionFa: string;
    readonly solutionEn?: string;
    readonly examTipFa: string;
    readonly examTipEn?: string;
    readonly translationStatus?: 'bilingual' | 'en_stem_fa_solution' | 'fa_only';
  },
  fa: boolean
): {
  readonly solutionText: string;
  readonly tipText: string;
  readonly dir: 'rtl' | 'ltr';
  readonly isPersianFallback: boolean;
} {
  if (fa) {
    return {
      solutionText: question.solutionFa,
      tipText: question.examTipFa,
      dir: 'rtl',
      isPersianFallback: false,
    };
  }
  const hasRealEnSolution =
    question.translationStatus === 'bilingual' &&
    Boolean(question.solutionEn?.trim()) &&
    question.solutionEn!.trim() !== question.solutionFa.trim() &&
    !hasPersianScript(question.solutionEn!);

  if (hasRealEnSolution) {
    const hasRealEnTip =
      Boolean(question.examTipEn?.trim()) && !hasPersianScript(question.examTipEn!);
    return {
      solutionText: question.solutionEn!,
      tipText: hasRealEnTip ? question.examTipEn! : question.examTipFa,
      dir: 'ltr',
      isPersianFallback: false,
    };
  }

  return {
    solutionText: question.solutionFa,
    tipText: question.examTipFa,
    dir: 'rtl',
    isPersianFallback: true,
  };
}

export interface ArshadQuestionResult {
  readonly questionNumber: number;
  readonly subjectId: ArshadSubjectId;
  readonly selected: ArshadChoice | null;
  readonly correctKey: ArshadChoice | null;
  readonly status: ArshadQuestionStatus;
  readonly pdfPage: number;
}

export interface ArshadSubjectScore {
  readonly subjectId: ArshadSubjectId;
  readonly from: number;
  readonly to: number;
  readonly pdfPage: number;
  readonly total: number;
  readonly keyedTotal?: number;
  readonly unkeyedCount?: number;
  readonly correct: number;
  readonly wrong: number;
  readonly blank: number;
  readonly disputed?: number;
  /** Exact Sanjesh 3:1 negative-marking percentage, rounded to 2 decimals. */
  readonly percent: number;
}

export interface ArshadSubdisciplineScore {
  readonly id: string;
  readonly titleFa: string;
  readonly titleEn: string;
  readonly weightedPercent: number;
  readonly totalWeight: number;
}

export interface ArshadExamGradeReport {
  readonly year: ArshadExamYear['year'];
  readonly bookletCode: string;
  readonly scopeSubjectId: ArshadSubjectId | 'all';
  readonly total: number;
  readonly unkeyedCount: number;
  readonly answered: number;
  readonly correct: number;
  readonly wrong: number;
  readonly blank: number;
  /** Exact Sanjesh 3:1 negative-marking percentage: ((3C - W) / (3N)) * 100 */
  readonly overallPercent: number;
  /** Non-negative scaled score out of `total` for backend account attempt recording */
  readonly normalizedScoreForAccount: number;
  readonly subjects: readonly ArshadSubjectScore[];
  readonly subdisciplines: readonly ArshadSubdisciplineScore[];
  readonly questions: readonly ArshadQuestionResult[];
  readonly wrongQuestionIds: readonly string[];
}

export interface ArshadAttemptRecord {
  readonly id: string;
  readonly year: ArshadExamYear['year'];
  readonly scopeSubjectId: ArshadSubjectId | 'all';
  readonly completedAt: string;
  readonly elapsedSeconds: number;
  readonly total: number;
  readonly correct: number;
  readonly wrong: number;
  readonly blank: number;
  readonly overallPercent: number;
  readonly subjectPercents: Readonly<Partial<Record<ArshadSubjectId, number>>>;
}

export interface ArshadDraftState {
  readonly year: ArshadExamYear['year'];
  readonly scopeSubjectId: ArshadSubjectId | 'all';
  readonly answers: Record<string, ArshadChoice>;
  readonly flagged: number[];
  readonly remainingSeconds: number;
  readonly updatedAt: string;
}

const HISTORY_STORAGE_KEY = 'omran_arshad_1264_history_v1';
const DRAFT_STORAGE_PREFIX = 'omran_arshad_1264_draft_v1_';

const draftSchema = z.object({
  year: examYearSchema,
  scopeSubjectId: z.union([z.literal('all'), subjectIdSchema]),
  answers: z.record(z.string().regex(/^\d{1,3}$/), choiceSchema),
  flagged: z.array(z.number().int().min(1).max(200)).max(200),
  remainingSeconds: z.number().int().min(0).max(86400),
  updatedAt: z.string().min(4).max(40),
});

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Official Iranian National Exam (Sanjesh) 3:1 negative marking formula:
 * Percent = ((3 * correct - wrong) / (3 * total)) * 100
 */
export function computeSanjeshPercent(correct: number, wrong: number, total: number): number {
  if (total <= 0) return 0;
  return round2(((3 * correct - wrong) / (3 * total)) * 100);
}

export function findSubjectSliceForQuestion(
  exam: ArshadExamYear,
  questionNumber: number
): ArshadExamSubjectSlice | undefined {
  return exam.subjects.find((s) => questionNumber >= s.from && questionNumber <= s.to);
}

/**
 * Compute recommended exam duration in seconds for either full exam or single-subject mode.
 * Full exam uses the exact official Sanjesh duration (220 or 250 min).
 * Single-subject mode allocates proportional time cleanly rounded to whole minutes.
 */
export function getRecommendedDurationSeconds(
  exam: ArshadExamYear,
  scopeSubjectId: ArshadSubjectId | 'all'
): number {
  if (scopeSubjectId === 'all') {
    return exam.durationMinutes * 60;
  }
  const slice = exam.subjects.find((s) => s.subjectId === scopeSubjectId);
  if (!slice) return exam.durationMinutes * 60;
  const count = slice.to - slice.from + 1;
  const minutes = Math.max(15, Math.round((count / exam.totalQuestions) * exam.durationMinutes));
  return minutes * 60;
}

export function gradeArshadExam(
  exam: ArshadExamYear,
  answers: ArshadAnswerMap,
  scopeSubjectId: ArshadSubjectId | 'all' = 'all'
): ArshadExamGradeReport {
  const activeSlices =
    scopeSubjectId === 'all'
      ? exam.subjects
      : exam.subjects.filter((slice) => slice.subjectId === scopeSubjectId);

  const questions: ArshadQuestionResult[] = [];
  const subjects: ArshadSubjectScore[] = [];
  const wrongQuestionIds: string[] = [];
  const percentBySubject = new Map<ArshadSubjectId, number>();

  let totalCorrect = 0;
  let totalWrong = 0;
  let totalBlank = 0;
  let totalKeyedQuestions = 0;
  let totalUnkeyed = 0;

  for (const slice of activeSlices) {
    let subCorrect = 0;
    let subWrong = 0;
    let subBlank = 0;
    let subKeyed = 0;
    let subUnkeyed = 0;
    const subSpanTotal = slice.to - slice.from + 1;

    for (let q = slice.from; q <= slice.to; q += 1) {
      const correctKey = exam.answerKey[q - 1] ?? null;
      const selected = answers[q] ?? null;
      let status: ArshadQuestionStatus;

      if (correctKey === null) {
        status = 'unkeyed';
        subUnkeyed += 1;
      } else {
        subKeyed += 1;
        if (selected === null) {
          status = 'blank';
          subBlank += 1;
        } else if (selected === correctKey) {
          status = 'correct';
          subCorrect += 1;
        } else {
          status = 'wrong';
          subWrong += 1;
          wrongQuestionIds.push(`arshad-${exam.year}-q${q}`);
        }
      }

      questions.push({
        questionNumber: q,
        subjectId: slice.subjectId,
        selected,
        correctKey,
        status,
        pdfPage: slice.pdfPage,
      });
    }

    const subPercent = computeSanjeshPercent(subCorrect, subWrong, subKeyed);
    if (subKeyed > 0) {
      percentBySubject.set(slice.subjectId, subPercent);
    }

    subjects.push({
      subjectId: slice.subjectId,
      from: slice.from,
      to: slice.to,
      pdfPage: slice.pdfPage,
      total: subSpanTotal,
      keyedTotal: subKeyed,
      unkeyedCount: subUnkeyed,
      correct: subCorrect,
      wrong: subWrong,
      blank: subBlank,
      percent: subPercent,
    });

    totalCorrect += subCorrect;
    totalWrong += subWrong;
    totalBlank += subBlank;
    totalKeyedQuestions += subKeyed;
    totalUnkeyed += subUnkeyed;
  }

  const overallPercent = computeSanjeshPercent(totalCorrect, totalWrong, totalKeyedQuestions);
  const subdisciplines: ArshadSubdisciplineScore[] = ARSHAD_1264_SUBDISCIPLINES.map((sub) => {
    let weightedSum = 0;
    let totalWeight = 0;
    for (const [subjectKey, weight] of Object.entries(sub.weights) as [ArshadSubjectId, number][]) {
      if (weight <= 0) continue;
      if (!percentBySubject.has(subjectKey)) continue;
      const pct = percentBySubject.get(subjectKey) ?? 0;
      weightedSum += pct * weight;
      totalWeight += weight;
    }
    return {
      id: sub.id,
      titleFa: sub.titleFa,
      titleEn: sub.titleEn,
      weightedPercent: totalWeight > 0 ? round2(weightedSum / totalWeight) : 0,
      totalWeight,
    };
  });

  const normalizedScoreForAccount = Math.max(
    0,
    Math.min(
      totalKeyedQuestions,
      Math.round((Math.max(0, overallPercent) / 100) * totalKeyedQuestions)
    )
  );

  return {
    year: exam.year,
    bookletCode: exam.bookletCode,
    scopeSubjectId,
    total: totalKeyedQuestions,
    unkeyedCount: totalUnkeyed,
    answered: totalCorrect + totalWrong,
    correct: totalCorrect,
    wrong: totalWrong,
    blank: totalBlank,
    overallPercent,
    normalizedScoreForAccount,
    subjects,
    subdisciplines,
    questions,
    wrongQuestionIds,
  };
}

export interface ArshadExtractedGradeItem {
  readonly id: string;
  readonly questionNumber: number;
  readonly subjectId: ArshadSubjectId;
  readonly selected: ArshadChoice | null;
  readonly correctKey: ArshadChoice;
  readonly status: ArshadQuestionStatus;
}

export interface ArshadExtractedExamReport {
  readonly year: ArshadExamYear['year'];
  readonly bookletCode: string;
  readonly scopeSubjectId: ArshadSubjectId | 'all';
  readonly total: number;
  readonly answered: number;
  readonly correct: number;
  readonly wrong: number;
  readonly blank: number;
  readonly disputedCount: number;
  readonly disputedQuestionIds: readonly string[];
  readonly overallPercent: number;
  readonly normalizedScoreForAccount: number;
  readonly subjects: readonly ArshadSubjectScore[];
  readonly subdisciplines: readonly ArshadSubdisciplineScore[];
  readonly items: readonly ArshadExtractedGradeItem[];
  readonly wrongQuestionIds: readonly string[];
}

export interface GradeArshadExtractedOptions {
  /** When true (default), audit-flagged disputed items (e.g. q_1405_65, q_1405_68) are excluded from negative marking & denominator. */
  readonly excludeDisputed?: boolean;
  /** Optional explicit set of cancelled question IDs excluded from grading. */
  readonly cancelledQuestionIds?: ReadonlySet<string>;
}

/**
 * Proportional timed-exam budget for extracted Konkoor questions (~2 min per question, min 6 min).
 */
export function getExtractedTimedDurationSeconds(questionCount: number): number {
  const safeCount = Math.max(1, Math.floor(questionCount));
  const minutes = Math.max(6, Math.round(safeCount * 2.1));
  return minutes * 60;
}

/**
 * Grades interactive extracted Konkoor questions using official Sanjesh 3:1 negative marking
 * and 7-orientation Civil Engineering M.Sc. (Code 1264) weighted track averages.
 * Disputed/cancelled questions flagged by scientific audit never incur negative marking.
 */
export function gradeArshadExtractedExam(
  exam: ArshadExamYear,
  questions: readonly {
    readonly id: string;
    readonly questionNumber: number;
    readonly subjectId: ArshadSubjectId;
    readonly correctChoice: ArshadChoice;
  }[],
  answers: Readonly<Record<string, ArshadChoice | undefined>>,
  scopeSubjectId: ArshadSubjectId | 'all' = 'all',
  options: GradeArshadExtractedOptions = {}
): ArshadExtractedExamReport {
  const excludeDisputed = options.excludeDisputed ?? true;
  const cancelledIds = options.cancelledQuestionIds;

  const activeQuestions =
    scopeSubjectId === 'all'
      ? questions
      : questions.filter((q) => q.subjectId === scopeSubjectId);

  const items: ArshadExtractedGradeItem[] = [];
  const wrongQuestionIds: string[] = [];
  const disputedQuestionIds: string[] = [];
  const bySubject = new Map<
    ArshadSubjectId,
    { total: number; scored: number; correct: number; wrong: number; blank: number; disputed: number }
  >();

  let totalCorrect = 0;
  let totalWrong = 0;
  let totalBlank = 0;
  let totalDisputed = 0;

  for (const q of activeQuestions) {
    const selected = answers[q.id] ?? null;
    const correctKey = q.correctChoice;
    let status: ArshadQuestionStatus;

    const bucket = bySubject.get(q.subjectId) ?? {
      total: 0,
      scored: 0,
      correct: 0,
      wrong: 0,
      blank: 0,
      disputed: 0,
    };
    bucket.total += 1;

    const isCancelled = Boolean(cancelledIds?.has(q.id));
    const isDisputed = excludeDisputed && ARSHAD_DISPUTED_QUESTION_IDS.has(q.id);

    if (isCancelled || isDisputed) {
      status = isCancelled ? 'cancelled' : 'disputed';
      bucket.disputed += 1;
      totalDisputed += 1;
      disputedQuestionIds.push(q.id);
    } else {
      bucket.scored += 1;
      if (selected === null) {
        status = 'blank';
        bucket.blank += 1;
        totalBlank += 1;
      } else if (selected === correctKey) {
        status = 'correct';
        bucket.correct += 1;
        totalCorrect += 1;
      } else {
        status = 'wrong';
        bucket.wrong += 1;
        totalWrong += 1;
        wrongQuestionIds.push(`arshad-${exam.year}-q${q.questionNumber}`);
      }
    }

    bySubject.set(q.subjectId, bucket);
    items.push({
      id: q.id,
      questionNumber: q.questionNumber,
      subjectId: q.subjectId,
      selected,
      correctKey,
      status,
    });
  }

  const subjects: ArshadSubjectScore[] = [];
  const percentBySubject = new Map<ArshadSubjectId, number>();

  for (const slice of exam.subjects) {
    const bucket = bySubject.get(slice.subjectId);
    if (!bucket || bucket.total === 0) continue;
    const percent = computeSanjeshPercent(bucket.correct, bucket.wrong, bucket.scored);
    if (bucket.scored > 0) {
      percentBySubject.set(slice.subjectId, percent);
    }
    subjects.push({
      subjectId: slice.subjectId,
      from: slice.from,
      to: slice.to,
      pdfPage: slice.pdfPage,
      total: bucket.scored,
      correct: bucket.correct,
      wrong: bucket.wrong,
      blank: bucket.blank,
      disputed: bucket.disputed,
      percent,
    });
  }

  const scoredQuestions = activeQuestions.length - totalDisputed;
  const overallPercent = computeSanjeshPercent(totalCorrect, totalWrong, scoredQuestions);

  const subdisciplines: ArshadSubdisciplineScore[] = ARSHAD_1264_SUBDISCIPLINES.map((sub) => {
    let weightedSum = 0;
    let totalWeight = 0;
    for (const [subjectKey, weight] of Object.entries(sub.weights) as [ArshadSubjectId, number][]) {
      if (weight <= 0) continue;
      if (!percentBySubject.has(subjectKey)) continue;
      const pct = percentBySubject.get(subjectKey) ?? 0;
      weightedSum += pct * weight;
      totalWeight += weight;
    }
    return {
      id: sub.id,
      titleFa: sub.titleFa,
      titleEn: sub.titleEn,
      weightedPercent: totalWeight > 0 ? round2(weightedSum / totalWeight) : 0,
      totalWeight,
    };
  });

  const normalizedScoreForAccount = Math.max(
    0,
    Math.min(scoredQuestions, Math.round((Math.max(0, overallPercent) / 100) * scoredQuestions))
  );

  return {
    year: exam.year,
    bookletCode: exam.bookletCode,
    scopeSubjectId,
    total: scoredQuestions,
    answered: totalCorrect + totalWrong,
    correct: totalCorrect,
    wrong: totalWrong,
    blank: totalBlank,
    disputedCount: totalDisputed,
    disputedQuestionIds,
    overallPercent,
    normalizedScoreForAccount,
    subjects,
    subdisciplines,
    items,
    wrongQuestionIds,
  };
}

export function formatCountdown(totalSeconds: number, fa = false): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  const raw = hours > 0 ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
  if (!fa) return raw;
  return raw.replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
}

export function toLocaleDigits(value: number | string, fa: boolean): string {
  const str = typeof value === 'number' ? String(value) : value;
  if (!fa) return str;
  return str
    .replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)])
    .replace(/\./g, '٫')
    .replace(/-/g, '−');
}

export function validateArshadHistory(raw: unknown): ArshadAttemptRecord[] {
  const parsed = historySchema.safeParse(raw);
  return parsed.success ? parsed.data : [];
}

export function readArshadHistory(): ArshadAttemptRecord[] {
  try {
    const raw = getSafe(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    return validateArshadHistory(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function appendArshadAttempt(record: ArshadAttemptRecord): ArshadAttemptRecord[] {
  const existing = readArshadHistory();
  if (existing.some(item => item.id === record.id)) return existing;
  const next = [record, ...existing].slice(0, 60);
  saveValidatedJson(HISTORY_STORAGE_KEY, next);
  return next;
}

export function getBestAttemptByYear(
  history: readonly ArshadAttemptRecord[]
): Readonly<Partial<Record<ArshadExamYear['year'], ArshadAttemptRecord>>> {
  const map: Partial<Record<ArshadExamYear['year'], ArshadAttemptRecord>> = {};
  for (const item of history) {
    const prev = map[item.year];
    // Prefer full-exam attempts when both full and single-subject exist; otherwise highest percent
    if (!prev) {
      map[item.year] = item;
      continue;
    }
    const prevIsFull = prev.scopeSubjectId === 'all';
    const itemIsFull = item.scopeSubjectId === 'all';
    if (itemIsFull && !prevIsFull) {
      map[item.year] = item;
    } else if (itemIsFull === prevIsFull && item.overallPercent > prev.overallPercent) {
      map[item.year] = item;
    }
  }
  return map;
}

export function validateArshadDraft(raw: unknown): ArshadDraftState | null {
  const parsed = draftSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export function readArshadDraft(year: ArshadExamYear['year']): ArshadDraftState | null {
  try {
    const raw = getSafe(`${DRAFT_STORAGE_PREFIX}${year}`);
    if (!raw) return null;
    const draft = validateArshadDraft(JSON.parse(raw));
    if (!draft || draft.year !== year) return null;
    return draft;
  } catch {
    return null;
  }
}

export function saveArshadDraft(draft: ArshadDraftState): boolean {
  return saveValidatedJson(`${DRAFT_STORAGE_PREFIX}${draft.year}`, draft);
}

export function clearArshadDraft(year: ArshadExamYear['year']): void {
  saveValidatedJson(`${DRAFT_STORAGE_PREFIX}${year}`, null);
}

export function getArchiveSummaryStats() {
  const totalBooklets = ARSHAD_1264_EXAMS.length;
  const totalQuestions = ARSHAD_1264_EXAMS.reduce((acc, exam) => acc + exam.totalQuestions, 0);
  const totalKeyedQuestions = ARSHAD_1264_EXAMS.reduce(
    (acc, exam) => acc + exam.answerKey.filter((k) => k !== null).length,
    0
  );
  return {
    totalBooklets,
    totalQuestions,
    totalKeyedQuestions,
    nativeExtractedCount: 1560,
    yearsSpanFa: '۱۳۹۴ تا ۱۴۰۵',
    yearsSpanEn: '1394–1405',
  };
}
