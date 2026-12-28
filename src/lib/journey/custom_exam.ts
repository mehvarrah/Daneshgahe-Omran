import type { ArshadChoice, ArshadExamYear, ArshadSubjectId } from '../../data/arshad/arshad_1264_exams';
import type { ArshadExtractedQuestion } from '../../data/arshad/arshad_1264_q_types';
import { matchesSearchQuery } from '../../platform/i18n/search_normalize';
import { ARSHAD_DISPUTED_QUESTION_IDS } from './arshad_1264_engine';

export type KeyAlignmentFilter =
  | 'all'
  | 'matched_final'
  | 'matched_preliminary'
  | 'solved_from_booklet';

export interface CustomExamFilter {
  years: readonly ArshadExamYear['year'][]; // empty = all years
  subjects: readonly ArshadSubjectId[]; // empty = all subjects
  keyStatus: KeyAlignmentFilter;
  lessonId: string | null;
  query: string;
}

export interface RecurringTopicItem {
  lessonId: string;
  subjectId: ArshadSubjectId;
  titleFa: string;
  titleEn: string;
  count: number;
}

export interface CustomExamSubjectStat {
  subjectId: ArshadSubjectId;
  total: number;
  correct: number;
  wrong: number;
  blank: number;
  disputed?: number;
  netPercent: number;
  avgSeconds: number;
}

export interface CustomExamReport {
  total: number;
  correct: number;
  wrong: number;
  blank: number;
  disputed: number;
  disputedQuestionIds: string[];
  negativeMarking: boolean;
  netPercent: number;
  totalSeconds: number;
  avgSecondsPerAnswered: number;
  slowestQuestionId: string | null;
  blankQuestionIds: string[];
  wrongQuestionIds: string[];
  bySubject: CustomExamSubjectStat[];
}

export function filterArshadBank(
  questions: readonly ArshadExtractedQuestion[],
  filter: CustomExamFilter
): ArshadExtractedQuestion[] {
  const yearSet = new Set(filter.years);
  const subjectSet = new Set(filter.subjects);
  const qText = filter.query.trim();

  return questions.filter((q) => {
    if (yearSet.size > 0 && !yearSet.has(q.year)) return false;
    if (subjectSet.size > 0 && !subjectSet.has(q.subjectId)) return false;
    if (filter.keyStatus !== 'all' && q.keyAlignmentStatus !== filter.keyStatus) return false;
    if (filter.lessonId && q.lessonId !== filter.lessonId) return false;
    if (qText) {
      const ok = matchesSearchQuery(qText, [
        q.promptFa,
        q.promptEn,
        q.lessonTitleFa,
        q.lessonTitleEn,
        q.techTopic,
        q.facultyNameFa,
        String(q.year),
        String(q.questionNumber),
      ]);
      if (!ok) return false;
    }
    return true;
  });
}

export function pickCustomExamSet(
  pool: readonly ArshadExtractedQuestion[],
  desiredCount: number,
  seed: number = Date.now()
): ArshadExtractedQuestion[] {
  const count = Math.max(0, Math.min(desiredCount, pool.length));
  if (count === 0) return [];
  const arr = [...pool];
  // Deterministic LCG shuffle so tests are reproducible and runtime feels balanced.
  let state = (Math.floor(seed) >>> 0) || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, count);
}

export function computeNetPercent(
  correct: number,
  wrong: number,
  total: number,
  negativeMarking: boolean
): number {
  if (total <= 0) return 0;
  const raw = negativeMarking
    ? ((3 * correct - wrong) / (3 * total)) * 100
    : (correct / total) * 100;
  return Math.round(raw * 10) / 10;
}

export function gradeCustomExam(
  questions: readonly ArshadExtractedQuestion[],
  selections: Readonly<Record<string, ArshadChoice | undefined>>,
  perQuestionMs: Readonly<Record<string, number | undefined>>,
  negativeMarking: boolean,
  options: { excludeDisputed?: boolean; cancelledQuestionIds?: ReadonlySet<string> } = {}
): CustomExamReport {
  const excludeDisputed = options.excludeDisputed ?? true;
  const cancelledIds = options.cancelledQuestionIds;

  let correct = 0;
  let wrong = 0;
  let blank = 0;
  let disputed = 0;
  let totalMs = 0;
  let answeredMs = 0;
  let slowestQuestionId: string | null = null;
  let slowestMs = -1;
  const blankQuestionIds: string[] = [];
  const wrongQuestionIds: string[] = [];
  const disputedQuestionIds: string[] = [];

  const subMap = new Map<
    ArshadSubjectId,
    { total: number; scored: number; correct: number; wrong: number; blank: number; disputed: number; ms: number }
  >();

  for (const q of questions) {
    const picked = selections[q.id];
    const ms = Math.max(0, perQuestionMs[q.id] ?? 0);
    totalMs += ms;
    if (ms > slowestMs && picked !== undefined) {
      slowestMs = ms;
      slowestQuestionId = q.id;
    }

    const acc = subMap.get(q.subjectId) ?? {
      total: 0,
      scored: 0,
      correct: 0,
      wrong: 0,
      blank: 0,
      disputed: 0,
      ms: 0,
    };
    acc.total += 1;
    acc.ms += ms;

    const isExcluded =
      Boolean(cancelledIds?.has(q.id)) ||
      (excludeDisputed && ARSHAD_DISPUTED_QUESTION_IDS.has(q.id));

    if (isExcluded) {
      disputed += 1;
      acc.disputed += 1;
      disputedQuestionIds.push(q.id);
    } else {
      acc.scored += 1;
      if (picked === undefined) {
        blank += 1;
        acc.blank += 1;
        blankQuestionIds.push(q.id);
      } else if (picked === q.correctChoice) {
        correct += 1;
        acc.correct += 1;
        answeredMs += ms;
      } else {
        wrong += 1;
        acc.wrong += 1;
        answeredMs += ms;
        wrongQuestionIds.push(q.id);
      }
    }
    subMap.set(q.subjectId, acc);
  }

  const answeredCount = correct + wrong;
  const scoredTotal = questions.length - disputed;
  const bySubject: CustomExamSubjectStat[] = [...subMap.entries()]
    .map(([subjectId, a]) => ({
      subjectId,
      total: a.scored,
      correct: a.correct,
      wrong: a.wrong,
      blank: a.blank,
      disputed: a.disputed,
      netPercent: computeNetPercent(a.correct, a.wrong, a.scored, negativeMarking),
      avgSeconds: a.total > 0 ? Math.round(a.ms / 1000 / a.total) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  return {
    total: scoredTotal,
    correct,
    wrong,
    blank,
    disputed,
    disputedQuestionIds,
    negativeMarking,
    netPercent: computeNetPercent(correct, wrong, scoredTotal, negativeMarking),
    totalSeconds: Math.round(totalMs / 1000),
    avgSecondsPerAnswered: answeredCount > 0 ? Math.round(answeredMs / 1000 / answeredCount) : 0,
    slowestQuestionId,
    blankQuestionIds,
    wrongQuestionIds,
    bySubject,
  };
}

export function findSimilarQuestions(
  source: ArshadExtractedQuestion,
  pool: readonly ArshadExtractedQuestion[],
  limit = 3
): ArshadExtractedQuestion[] {
  const scored: Array<{ q: ArshadExtractedQuestion; score: number }> = [];
  for (const q of pool) {
    if (q.id === source.id) continue;
    let score = 0;
    if (q.lessonId === source.lessonId) score += 10;
    if (source.techTopic && q.techTopic === source.techTopic) score += 6;
    if (q.subjectId === source.subjectId) score += 3;
    if (q.year !== source.year) score += 1; // prefer cross-year exposure
    if (score >= 3) scored.push({ q, score });
  }
  scored.sort((a, b) => b.score - a.score || b.q.year - a.q.year);
  return scored.slice(0, limit).map((s) => s.q);
}

export function getTopRecurringTopics(
  questions: readonly ArshadExtractedQuestion[],
  limit = 8
): RecurringTopicItem[] {
  const counts = new Map<string, RecurringTopicItem>();
  for (const q of questions) {
    if (!q.lessonId || !q.lessonTitleFa) continue;
    const prev = counts.get(q.lessonId);
    if (prev) prev.count += 1;
    else {
      counts.set(q.lessonId, {
        lessonId: q.lessonId,
        subjectId: q.subjectId,
        titleFa: q.lessonTitleFa,
        titleEn: q.lessonTitleEn || q.lessonTitleFa,
        count: 1,
      });
    }
  }
  return [...counts.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}
