import { examFoundationStages, type Specialty } from '../../data/journey';
import {
  ARSHAD_1264_EXAMS,
  ARSHAD_1264_SUBDISCIPLINES,
  ARSHAD_1264_SUBJECTS,
  type ArshadExamYear,
  type ArshadKeyStatus,
  type ArshadSubjectId,
} from '../../data/arshad/arshad_1264_exams';
import { ARSHAD_1264_MISSIONS, ARSHAD_1264_QUESTION_MAP } from '../../data/arshad/arshad_1264_questions';
import { completed, type Progress } from './progress';
import type { Item } from './missions';
import { repairItems } from './mistake_repair';
import { dueToday } from './scheduler';

type ArshadExamAttemptRecord = NonNullable<NonNullable<Progress['study']>['history']>[number];

export interface ExamTopic {
  key: string;
  example: (typeof ARSHAD_1264_QUESTION_MAP)[string];
  items: Item[];
}

export interface ExamSubjectOverview {
  subjectId: ArshadSubjectId;
  lessonsDone: number;
  lessonsTotal: number;
  answered: number;
  correct: number;
  totalQuestions: number;
  mistakesCount: number;
  dueCount: number;
  accuracyPercent: number | null;
  examAttemptsCount: number;
  bestExamPercent: number | null;
  latestExamPercent: number | null;
}

export interface ExamRoadmapOverview {
  subjects: Record<ArshadSubjectId, ExamSubjectOverview>;
  totalLessonsDone: number;
  totalLessons: number;
  totalAnswered: number;
  totalQuestions: number;
  totalMistakes: number;
  totalDue: number;
}

export interface ExamYearSubjectSummary {
  year: ArshadExamYear['year'];
  bookletCode: string;
  dateFa: string;
  dateEn: string;
  durationMinutes: number;
  totalQuestions: number;
  keyStatus: ArshadKeyStatus;
  sliceFrom: number | null;
  sliceTo: number | null;
  sliceCount: number;
  pdfPage: number | null;
  attemptsCount: number;
  bestPercent: number | null;
  latestPercent: number | null;
}

export interface SpecialtySubjectWeight {
  subdisciplineId: string;
  titleFa: string;
  titleEn: string;
  weight: number;
}

export type ExamRoadmapPhase = 'learn' | 'practice' | 'review' | 'exam';

const catalog = new Map<ArshadSubjectId, ExamTopic[]>();

export function examTopics(subject: ArshadSubjectId): ExamTopic[] {
  const cached = catalog.get(subject);
  if (cached) return cached;
  const groups = new Map<string, ExamTopic>();
  for (const mission of ARSHAD_1264_MISSIONS) {
    if (mission.subjectId !== subject) continue;
    mission.questionIds.forEach((questionId, slot) => {
      const question = ARSHAD_1264_QUESTION_MAP[questionId];
      const key = [question.facultyId, question.lessonId, question.chapterId ?? ''].join('/');
      const topic = groups.get(key) ?? { key, example: question, items: [] };
      topic.items.push({ id: mission.id, slot });
      groups.set(key, topic);
    });
  }
  const lessons = examFoundationStages[subject].flatMap((stage) => stage.ids);
  const rank = (topic: ExamTopic) => {
    const index = lessons.indexOf(topic.example.lessonId);
    return index < 0 ? lessons.length : index;
  };
  const topics = [...groups.values()].sort((a, b) => rank(a) - rank(b));
  catalog.set(subject, topics);
  return topics;
}

export function examPracticeState(items: Item[], progress: Progress, now: Date) {
  const pending: Item[] = [];
  const mistakes: Item[] = [];
  const cards = [];
  const entries = progress.study?.notebook?.mistakes ?? [];
  const notebookKeys = new Set(repairItems(entries, entries.length).map(item => item.id + '.' + item.slot));
  let answered = 0;
  let correct = 0;
  for (const item of items) {
    const key = item.id + '.' + item.slot;
    const record = progress.records[key];
    const missed = record?.missed || notebookKeys.has(key);
    if (missed) mistakes.push(item);
    if (!record) {
      pending.push(item);
      continue;
    }
    answered++;
    if (missed) continue;
    if (record.passed) {
      correct++;
      cards.push({ item, card: record.card });
    } else pending.push(item);
  }
  return { answered, correct, pending, mistakes, due: dueToday(cards, now).map((entry) => entry.item) };
}

function subjectPercentFromAttempt(
  attempt: ArshadExamAttemptRecord,
  subjectId: ArshadSubjectId
): number | null {
  const bySubject = attempt.subjectPercents?.[subjectId];
  if (typeof bySubject === 'number' && Number.isFinite(bySubject)) return bySubject;
  if (attempt.scopeSubjectId === subjectId && Number.isFinite(attempt.overallPercent)) {
    return attempt.overallPercent;
  }
  return null;
}

export function examRoadmapOverview(progress: Progress, now: Date): ExamRoadmapOverview {
  const history = progress.study?.history ?? [];
  const subjects = {} as Record<ArshadSubjectId, ExamSubjectOverview>;
  let totalLessonsDone = 0;
  let totalLessons = 0;
  let totalAnswered = 0;
  let totalQuestions = 0;
  let totalMistakes = 0;
  let totalDue = 0;

  for (const meta of ARSHAD_1264_SUBJECTS) {
    const subjectId = meta.id;
    const lessonIds = examFoundationStages[subjectId].flatMap((stage) => stage.ids);
    const lessonsDone = lessonIds.filter((id) => completed(progress, id)).length;
    const items = examTopics(subjectId).flatMap((topic) => topic.items);
    const practice = examPracticeState(items, progress, now);

    const subjectScores: number[] = [];
    for (const attempt of history) {
      const score = subjectPercentFromAttempt(attempt, subjectId);
      if (score !== null) subjectScores.push(score);
    }

    const overview: ExamSubjectOverview = {
      subjectId,
      lessonsDone,
      lessonsTotal: lessonIds.length,
      answered: practice.answered,
      correct: practice.correct,
      totalQuestions: items.length,
      mistakesCount: practice.mistakes.length,
      dueCount: practice.due.length,
      accuracyPercent:
        practice.answered > 0 ? Math.round((practice.correct / practice.answered) * 100) : null,
      examAttemptsCount: subjectScores.length,
      bestExamPercent: subjectScores.length > 0 ? Math.max(...subjectScores) : null,
      latestExamPercent: subjectScores.length > 0 ? subjectScores[0] : null,
    };

    subjects[subjectId] = overview;
    totalLessonsDone += lessonsDone;
    totalLessons += lessonIds.length;
    totalAnswered += practice.answered;
    totalQuestions += items.length;
    totalMistakes += practice.mistakes.length;
    totalDue += practice.due.length;
  }

  return {
    subjects,
    totalLessonsDone,
    totalLessons,
    totalAnswered,
    totalQuestions,
    totalMistakes,
    totalDue,
  };
}

export function examYearSubjectSummary(
  year: ArshadExamYear['year'],
  subjectId: ArshadSubjectId,
  history: readonly ArshadExamAttemptRecord[] = []
): ExamYearSubjectSummary | null {
  const exam = ARSHAD_1264_EXAMS.find((entry) => entry.year === year);
  if (!exam) return null;
  const slice = exam.subjects.find((entry) => entry.subjectId === subjectId) ?? null;
  const yearAttempts = history.filter(
    (attempt) =>
      attempt.year === year &&
      (attempt.scopeSubjectId === 'all' || attempt.scopeSubjectId === subjectId)
  );
  const percents = yearAttempts
    .map((attempt) =>
      attempt.scopeSubjectId === 'all'
        ? attempt.overallPercent
        : subjectPercentFromAttempt(attempt, subjectId)
    )
    .filter((v): v is number => v !== null);

  return {
    year: exam.year,
    bookletCode: exam.bookletCode,
    dateFa: exam.dateFa,
    dateEn: exam.dateEn,
    durationMinutes: exam.durationMinutes,
    totalQuestions: exam.totalQuestions,
    keyStatus: exam.keyStatus,
    sliceFrom: slice ? slice.from : null,
    sliceTo: slice ? slice.to : null,
    sliceCount: slice ? Math.max(0, slice.to - slice.from + 1) : 0,
    pdfPage: slice ? slice.pdfPage : null,
    attemptsCount: yearAttempts.length,
    bestPercent: percents.length > 0 ? Math.max(...percents) : null,
    latestPercent: percents.length > 0 ? percents[0] : null,
  };
}

const SPECIALTY_TO_SUBDISCIPLINE: Partial<Record<Specialty, string>> = {
  structures: 'structures',
  soil: 'geotechnical',
  water: 'water',
  transport: 'road',
  management: 'construction_mgmt',
};

export function subjectCoefficientForSpecialty(
  specialty: Specialty | undefined,
  subjectId: ArshadSubjectId
): SpecialtySubjectWeight | null {
  if (!specialty) return null;
  const subId = SPECIALTY_TO_SUBDISCIPLINE[specialty];
  if (!subId) return null;
  const sub = ARSHAD_1264_SUBDISCIPLINES.find((entry) => entry.id === subId);
  if (!sub) return null;
  return {
    subdisciplineId: sub.id,
    titleFa: sub.titleFa,
    titleEn: sub.titleEn,
    weight: sub.weights[subjectId],
  };
}

export function nextRecommendedPhase(overview: ExamSubjectOverview): ExamRoadmapPhase {
  if (overview.mistakesCount > 0 || overview.dueCount >= 3) return 'review';
  if (overview.lessonsDone < overview.lessonsTotal && overview.answered === 0) return 'learn';
  if (overview.answered < overview.totalQuestions) return 'practice';
  return 'exam';
}
