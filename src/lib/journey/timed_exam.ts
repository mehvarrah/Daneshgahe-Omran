import { z } from 'zod';
import { type ArshadChoice, type ArshadExamYear, type ArshadSubjectId, getArshadExamByYear } from '../../data/arshad/arshad_1264_exams';
import { getArshadQuestionsByYear } from '../../data/arshad/arshad_1264_questions';
import { choiceSchema, examYearSchema, subjectIdSchema } from './study_records';
import { getRecommendedDurationSeconds, gradeArshadExam, gradeArshadExtractedExam, type ArshadAttemptRecord } from './arshad_1264_engine';
import { createJourneyAttemptId } from './sync_merge';

const epoch = z.number().int().positive().max(8_640_000_000_000_000);
const snapshot = z.object({
  id: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),
  year: examYearSchema,
  scope: z.union([z.literal('all'), subjectIdSchema]),
  answers: z.record(z.string().regex(/^(q_\d{4}_)?\d{1,3}$/), choiceSchema),
  page: z.number().int().min(1).max(200),
  deadline: epoch,
  pausedAt: epoch.optional(),
  finishedAt: epoch.optional(),
});

export type TimedExam = z.infer<typeof snapshot>;
export type ExamScope = ArshadSubjectId | 'all';

export function restoreExam(raw: unknown) {
  const parsed = snapshot.safeParse(raw);
  if (!parsed.success) return null;
  const draft = parsed.data;
  if ((draft.pausedAt ?? 0) >= draft.deadline || (draft.finishedAt ?? 0) > draft.deadline) return null;
  return draft;
}

export function startExam(exam: ArshadExamYear, scope: ExamScope, now: number, page = 1): TimedExam {
  return {
    id: createJourneyAttemptId(), year: exam.year, scope, answers: {}, page,
    deadline: now + 1000 * getRecommendedDurationSeconds(exam, scope),
  };
}

export function secondsLeft(draft: TimedExam, now: number) {
  return Math.max(0, Math.ceil((draft.deadline - (draft.finishedAt ?? draft.pausedAt ?? now)) / 1000));
}

export type ExamAction =
  | { type: 'select'; key: string; choice: ArshadChoice }
  | { type: 'page'; page: number }
  | { type: 'toggle' | 'submit' | 'tick' };

// All actions, including a click that beats a throttled timer callback,
// pass through the same terminal transition. Only an explicit pause stops time.
export function updateExam(draft: TimedExam, action: ExamAction, now: number): TimedExam {
  if (draft.finishedAt) return draft;
  const effective = draft.pausedAt ?? now;
  if (effective >= draft.deadline || action.type === 'submit') {
    return { ...draft, finishedAt: Math.min(effective, draft.deadline), pausedAt: undefined };
  }
  if (action.type === 'toggle') {
    return draft.pausedAt
      ? { ...draft, deadline: draft.deadline + Math.max(0, now - draft.pausedAt), pausedAt: undefined }
      : { ...draft, pausedAt: now };
  }
  if (draft.pausedAt || action.type === 'tick') return draft;
  if (action.type === 'page') return { ...draft, page: action.page };
  if (action.type !== 'select') return draft;
  const answers = { ...draft.answers };
  if (answers[action.key] === action.choice) delete answers[action.key];
  else answers[action.key] = action.choice;
  return { ...draft, answers };
}

export function gradeFinishedExam(draft: TimedExam) {
  if (!draft.finishedAt) return null;
  const exam = getArshadExamByYear(draft.year)!;
  const questions = getArshadQuestionsByYear(draft.year);
  const report = questions.length
    ? gradeArshadExtractedExam(exam, questions, draft.answers, draft.scope)
    : gradeArshadExam(exam, draft.answers, draft.scope);
  const record: ArshadAttemptRecord = {
    id: draft.id, year: draft.year, scopeSubjectId: draft.scope,
    elapsedSeconds: getRecommendedDurationSeconds(exam, draft.scope) - secondsLeft(draft, draft.finishedAt),
    completedAt: new Date(draft.finishedAt).toISOString(),
    total: report.total, correct: report.correct, wrong: report.wrong, blank: report.blank,
    overallPercent: report.overallPercent,
    subjectPercents: Object.fromEntries(report.subjects.filter(s => s.keyedTotal !== 0).map(s => [s.subjectId, s.percent])),
  };
  const wrongBankIds = 'items' in report ? report.items.filter(q => q.status === 'wrong').map(q => q.id) : [];
  return { record, report, wrongBankIds };
}
