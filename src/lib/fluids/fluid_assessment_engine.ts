/**
 * Phase 7 Pure Logic & Persistent Study State Engine for Civil Engineering Fluid Mechanics (CE-801).
 * Decoupled from React components for deterministic node:test unit verification.
 */

import type { FluidChapterSpec, FluidTrackId } from '../../data/fluids_course/types';
import {
  FLUID_COMPETENCY_OUTCOMES_9,
  FLUID_PROBLEM_BANK,
  FLUID_SELF_ASSESSMENT_EXAMS,
  type FluidExamQuestion,
  type FluidSelfAssessmentExam,
} from '../../data/fluids_course/assessment_and_resources';
import { STUDY_PROGRESS_EVENT } from '../learning/study_progress';

export const FLUIDS_ASSESSMENT_STORAGE_KEY = 'daneshkade_fluids_assessment_v1';

export interface FluidExamAttemptRecord {
  examId: FluidSelfAssessmentExam['id'];
  score: number;
  total: number;
  pct: number;
  passed: boolean;
  weakChapterNumbers: number[];
  recommendedTrackId: FluidTrackId;
  answers: Record<string, number>;
  completedAt: string;
}

export interface FluidAssessmentState {
  selectedTrackId: FluidTrackId;
  solvedProblemIds: string[];
  completedRefresherIds: string[];
  completedLabIds: string[];
  examAttempts: Partial<Record<FluidSelfAssessmentExam['id'], FluidExamAttemptRecord>>;
  lastVisitedChapterId?: string;
}

export const DEFAULT_FLUID_ASSESSMENT_STATE: FluidAssessmentState = {
  selectedTrackId: 'standard',
  solvedProblemIds: [],
  completedRefresherIds: [],
  completedLabIds: [],
  examAttempts: {},
};

/**
 * Normalizes Persian (۰-۹) and Arabic-Indic (٠-٩) digits and decimal separators
 * before parsing a numeric student input. Returns null on empty or invalid text.
 */
export function parseStudentNumber(raw: string): number | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 64) return null;

  const persianMap: Record<string, string> = {
    '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
    '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
    '٫': '.', '،': '.', ',': '.', '−': '-',
  };

  let normalized = '';
  for (const ch of trimmed) {
    normalized += persianMap[ch] ?? ch;
  }
  normalized = normalized.replace(/\s+/g, '');

  // Strictly match a plain signed finite decimal number (no silent partial parse of trailing garbage)
  if (!/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(normalized)) {
    return null;
  }

  const val = Number(normalized);
  return Number.isFinite(val) ? val : null;
}

export interface NumericAnswerEvaluation {
  status: 'empty' | 'invalid' | 'correct' | 'close' | 'incorrect';
  parsedValue: number | null;
  relativeErrorPct: number | null;
}

/**
 * Evaluates a student's numerical SI answer against the verified analytical solution.
 */
export function evaluateNumericExerciseAnswer(
  rawInput: string,
  expectedValue: number,
  tolerancePct: number
): NumericAnswerEvaluation {
  if (!rawInput.trim()) {
    return { status: 'empty', parsedValue: null, relativeErrorPct: null };
  }
  const parsed = parseStudentNumber(rawInput);
  if (parsed === null) {
    return { status: 'invalid', parsedValue: null, relativeErrorPct: null };
  }

  const denom = Math.max(Math.abs(expectedValue), 1e-9);
  const relErrPct = (Math.abs(parsed - expectedValue) / denom) * 100;

  if (relErrPct <= tolerancePct) {
    return { status: 'correct', parsedValue: parsed, relativeErrorPct: relErrPct };
  }
  if (relErrPct <= Math.max(tolerancePct * 3, 6)) {
    return { status: 'close', parsedValue: parsed, relativeErrorPct: relErrPct };
  }
  return { status: 'incorrect', parsedValue: parsed, relativeErrorPct: relErrPct };
}

export interface FluidExamGradeResult {
  examId: FluidSelfAssessmentExam['id'];
  answeredCount: number;
  score: number;
  total: number;
  pct: number;
  passed: boolean;
  chapterBreakdown: {
    chapterNumber: number;
    correct: number;
    total: number;
    pct: number;
  }[];
  weakChapterNumbers: number[];
  recommendedTrackId: FluidTrackId;
}

/**
 * Pure grading function for CE-801 self-assessment exams.
 */
export function gradeFluidExam(
  exam: FluidSelfAssessmentExam,
  answers: Record<string, number>
): FluidExamGradeResult {
  const chapterStats = new Map<number, { correct: number; total: number }>();
  let score = 0;
  let answeredCount = 0;

  for (const q of exam.questions) {
    const stat = chapterStats.get(q.chapterNumber) ?? { correct: 0, total: 0 };
    stat.total += 1;

    const picked = answers[q.id];
    if (typeof picked === 'number') {
      answeredCount += 1;
      if (picked === q.correctIndex) {
        score += 1;
        stat.correct += 1;
      }
    }
    chapterStats.set(q.chapterNumber, stat);
  }

  const total = exam.questions.length;
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const passed = pct >= exam.passPct;

  const chapterBreakdown = Array.from(chapterStats.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([chapterNumber, st]) => ({
      chapterNumber,
      correct: st.correct,
      total: st.total,
      pct: st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0,
    }));

  const weakChapterNumbers = chapterBreakdown
    .filter((c) => c.pct < 70)
    .map((c) => c.chapterNumber);

  const recommendedTrackId: FluidTrackId =
    pct < 60 ? 'foundation' : pct >= 85 ? 'extended' : 'standard';

  return {
    examId: exam.id,
    answeredCount,
    score,
    total,
    pct,
    passed,
    chapterBreakdown,
    weakChapterNumbers,
    recommendedTrackId,
  };
}

export interface CompetencyMasteryReport {
  id: string;
  number: number;
  titleFa: string;
  titleEn: string;
  chapterNumbers: number[];
  masteryPct: number;
  status: 'not_started' | 'in_progress' | 'mastered';
}

export interface FluidMasteryDashboardSummary {
  chaptersCompleted: number;
  chaptersTotal: number;
  problemsSolved: number;
  problemsTotal: number;
  examsCompleted: number;
  examsTotal: number;
  avgExamPct: number | null;
  refreshersCompleted: number;
  refreshersTotal: number;
  overallReadinessPct: number;
  competencies: CompetencyMasteryReport[];
  weakChapterNumbers: number[];
}

/**
 * Computes holistic CE-801 course readiness across chapters, problem bank, exams, and the 9 official competencies.
 */
export function computeFluidMasteryDashboard(
  state: FluidAssessmentState,
  chapters: readonly FluidChapterSpec[],
  completedLessonIds: string[],
  totalRefreshers = 3
): FluidMasteryDashboardSummary {
  const completedChSet = new Set(completedLessonIds);
  const solvedSet = new Set(state.solvedProblemIds);

  const chaptersCompleted = chapters.filter((ch) => completedChSet.has(ch.id)).length;
  const chaptersTotal = chapters.length;

  const problemsSolved = FLUID_PROBLEM_BANK.filter((p) => solvedSet.has(p.id)).length;
  const problemsTotal = FLUID_PROBLEM_BANK.length;

  const attempts = Object.values(state.examAttempts).filter(
    (a): a is FluidExamAttemptRecord => Boolean(a)
  );
  const examsCompleted = attempts.length;
  const examsTotal = FLUID_SELF_ASSESSMENT_EXAMS.length;
  const avgExamPct =
    attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + a.pct, 0) / attempts.length)
      : null;

  const refreshersCompleted = state.completedRefresherIds.length;

  // Map every exam question ID to whether it was answered correctly in the latest attempt
  const questionCorrectMap = new Map<string, boolean>();
  const questionById = new Map<string, FluidExamQuestion>();
  for (const exam of FLUID_SELF_ASSESSMENT_EXAMS) {
    for (const q of exam.questions) {
      questionById.set(q.id, q);
    }
    const attempt = state.examAttempts[exam.id];
    if (attempt) {
      for (const q of exam.questions) {
        questionCorrectMap.set(q.id, attempt.answers[q.id] === q.correctIndex);
      }
    }
  }

  const chapterIdByNum = new Map<number, string>();
  for (const ch of chapters) {
    chapterIdByNum.set(ch.number, ch.id);
  }

  const competencies: CompetencyMasteryReport[] = FLUID_COMPETENCY_OUTCOMES_9.map((comp) => {
    const chRatio =
      comp.chapterNumbers.length > 0
        ? comp.chapterNumbers.filter((n) => {
            const cid = chapterIdByNum.get(n);
            return cid ? completedChSet.has(cid) : false;
          }).length / comp.chapterNumbers.length
        : 0;

    const probRatio =
      comp.problemIds.length > 0
        ? comp.problemIds.filter((pid) => solvedSet.has(pid)).length / comp.problemIds.length
        : 0;

    const examRatio =
      comp.examQuestionIds.length > 0
        ? comp.examQuestionIds.filter((qid) => questionCorrectMap.get(qid) === true).length /
          comp.examQuestionIds.length
        : 0;

    const masteryPct = Math.round((chRatio * 0.35 + probRatio * 0.35 + examRatio * 0.3) * 100);
    const status: CompetencyMasteryReport['status'] =
      masteryPct >= 75 ? 'mastered' : masteryPct > 0 ? 'in_progress' : 'not_started';

    return {
      id: comp.id,
      number: comp.number,
      titleFa: comp.titleFa,
      titleEn: comp.titleEn,
      chapterNumbers: comp.chapterNumbers,
      masteryPct,
      status,
    };
  });

  const weakSet = new Set<number>();
  for (const attempt of attempts) {
    for (const n of attempt.weakChapterNumbers) weakSet.add(n);
  }

  const chScore = chaptersTotal > 0 ? chaptersCompleted / chaptersTotal : 0;
  const probScore = problemsTotal > 0 ? problemsSolved / problemsTotal : 0;
  const examScore =
    examsTotal > 0
      ? attempts.reduce((sum, a) => sum + a.pct / 100, 0) / examsTotal
      : 0;

  const overallReadinessPct = Math.round((chScore * 0.4 + probScore * 0.3 + examScore * 0.3) * 100);

  return {
    chaptersCompleted,
    chaptersTotal,
    problemsSolved,
    problemsTotal,
    examsCompleted,
    examsTotal,
    avgExamPct,
    refreshersCompleted,
    refreshersTotal: totalRefreshers,
    overallReadinessPct,
    competencies,
    weakChapterNumbers: Array.from(weakSet).sort((a, b) => a - b),
  };
}

// ============================================================================
// LOCALSTORAGE PERSISTENCE HELPERS (BROWSER-SAFE)
// ============================================================================
function emitAssessmentChange(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(STUDY_PROGRESS_EVENT));
  }
}

const ALLOWED_EXAM_IDS = new Set<FluidSelfAssessmentExam['id']>([
  'diag_prereq',
  'midterm_ch01_07',
  'final_ch08_14',
]);

function sanitizeStringIdList(val: unknown, maxItems = 100): string[] {
  if (!Array.isArray(val)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of val) {
    if (typeof item === 'string' && item.length > 0 && item.length <= 80 && !seen.has(item)) {
      seen.add(item);
      out.push(item);
      if (out.length >= maxItems) break;
    }
  }
  return out;
}

/**
 * Pure defensive sanitizer for untrusted JSON loaded from localStorage.
 * Rejects prototype-polluting keys, NaN/Infinity scores, or malformed exam records.
 */
export function sanitizeFluidAssessmentState(raw: unknown): FluidAssessmentState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...DEFAULT_FLUID_ASSESSMENT_STATE, examAttempts: {} };
  }

  const parsed = raw as Record<string, unknown>;
  const track: FluidTrackId =
    parsed.selectedTrackId === 'foundation' ||
    parsed.selectedTrackId === 'standard' ||
    parsed.selectedTrackId === 'extended'
      ? parsed.selectedTrackId
      : 'standard';

  const cleanAttempts: Partial<Record<FluidSelfAssessmentExam['id'], FluidExamAttemptRecord>> = {};
  if (parsed.examAttempts && typeof parsed.examAttempts === 'object' && !Array.isArray(parsed.examAttempts)) {
    for (const [key, rec] of Object.entries(parsed.examAttempts as Record<string, unknown>)) {
      if (!ALLOWED_EXAM_IDS.has(key as FluidSelfAssessmentExam['id'])) continue;
      if (!rec || typeof rec !== 'object' || Array.isArray(rec)) continue;
      const r = rec as Record<string, unknown>;
      const score = typeof r.score === 'number' && Number.isFinite(r.score) && r.score >= 0 ? Math.floor(r.score) : null;
      const total = typeof r.total === 'number' && Number.isFinite(r.total) && r.total > 0 ? Math.floor(r.total) : null;
      const pct = typeof r.pct === 'number' && Number.isFinite(r.pct) ? Math.min(100, Math.max(0, Math.round(r.pct))) : null;
      if (score === null || total === null || pct === null) continue;

      const cleanAnswers: Record<string, number> = {};
      if (r.answers && typeof r.answers === 'object' && !Array.isArray(r.answers)) {
        for (const [qId, optIdx] of Object.entries(r.answers as Record<string, unknown>)) {
          if (
            qId !== '__proto__' &&
            qId !== 'constructor' &&
            qId !== 'prototype' &&
            qId.length <= 64 &&
            typeof optIdx === 'number' &&
            Number.isInteger(optIdx) &&
            optIdx >= 0 &&
            optIdx <= 3
          ) {
            cleanAnswers[qId] = optIdx;
          }
        }
      }

      const weakChapterNumbers = Array.isArray(r.weakChapterNumbers)
        ? r.weakChapterNumbers.filter((n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 14)
        : [];

      const recommendedTrackId: FluidTrackId =
        r.recommendedTrackId === 'foundation' ||
        r.recommendedTrackId === 'standard' ||
        r.recommendedTrackId === 'extended'
          ? r.recommendedTrackId
          : 'standard';

      cleanAttempts[key as FluidSelfAssessmentExam['id']] = {
        examId: key as FluidSelfAssessmentExam['id'],
        score: Math.min(score, total),
        total,
        pct,
        passed: Boolean(r.passed),
        weakChapterNumbers,
        recommendedTrackId,
        answers: cleanAnswers,
        completedAt: typeof r.completedAt === 'string' ? r.completedAt.slice(0, 64) : '',
      };
    }
  }

  return {
    selectedTrackId: track,
    solvedProblemIds: sanitizeStringIdList(parsed.solvedProblemIds),
    completedRefresherIds: sanitizeStringIdList(parsed.completedRefresherIds),
    completedLabIds: sanitizeStringIdList(parsed.completedLabIds),
    examAttempts: cleanAttempts,
    lastVisitedChapterId:
      typeof parsed.lastVisitedChapterId === 'string' && parsed.lastVisitedChapterId.length <= 64
        ? parsed.lastVisitedChapterId
        : undefined,
  };
}

export function readFluidAssessmentState(): FluidAssessmentState {
  if (typeof window === 'undefined') return { ...DEFAULT_FLUID_ASSESSMENT_STATE, examAttempts: {} };
  try {
    const raw = window.localStorage.getItem(FLUIDS_ASSESSMENT_STORAGE_KEY);
    if (!raw || raw.length > 50_000) return { ...DEFAULT_FLUID_ASSESSMENT_STATE, examAttempts: {} };
    return sanitizeFluidAssessmentState(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_FLUID_ASSESSMENT_STATE, examAttempts: {} };
  }
}

function writeFluidAssessmentState(next: FluidAssessmentState): FluidAssessmentState {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(FLUIDS_ASSESSMENT_STORAGE_KEY, JSON.stringify(next));
      emitAssessmentChange();
    } catch {
      // Ignore storage quota / private mode restrictions
    }
  }
  return next;
}

export function setFluidSelectedTrack(trackId: FluidTrackId): FluidAssessmentState {
  const prev = readFluidAssessmentState();
  return writeFluidAssessmentState({ ...prev, selectedTrackId: trackId });
}

export function toggleFluidProblemSolved(problemId: string, forceSolved?: boolean): FluidAssessmentState {
  const prev = readFluidAssessmentState();
  const exists = prev.solvedProblemIds.includes(problemId);
  const shouldSolve = forceSolved !== undefined ? forceSolved : !exists;
  const solvedProblemIds = shouldSolve
    ? exists
      ? prev.solvedProblemIds
      : [...prev.solvedProblemIds, problemId]
    : prev.solvedProblemIds.filter((id) => id !== problemId);
  return writeFluidAssessmentState({ ...prev, solvedProblemIds });
}

export function toggleFluidRefresherDone(refresherId: string): FluidAssessmentState {
  const prev = readFluidAssessmentState();
  const exists = prev.completedRefresherIds.includes(refresherId);
  const completedRefresherIds = exists
    ? prev.completedRefresherIds.filter((id) => id !== refresherId)
    : [...prev.completedRefresherIds, refresherId];
  return writeFluidAssessmentState({ ...prev, completedRefresherIds });
}

export function saveFluidExamAttempt(
  grade: FluidExamGradeResult,
  answers: Record<string, number>
): FluidAssessmentState {
  const prev = readFluidAssessmentState();
  const record: FluidExamAttemptRecord = {
    examId: grade.examId,
    score: grade.score,
    total: grade.total,
    pct: grade.pct,
    passed: grade.passed,
    weakChapterNumbers: grade.weakChapterNumbers,
    recommendedTrackId: grade.recommendedTrackId,
    answers,
    completedAt: new Date().toISOString(),
  };

  return writeFluidAssessmentState({
    ...prev,
    selectedTrackId: grade.examId === 'diag_prereq' ? grade.recommendedTrackId : prev.selectedTrackId,
    examAttempts: {
      ...prev.examAttempts,
      [grade.examId]: record,
    },
  });
}

export function setFluidLastVisitedChapter(chapterId: string): FluidAssessmentState {
  const prev = readFluidAssessmentState();
  if (prev.lastVisitedChapterId === chapterId) return prev;
  return writeFluidAssessmentState({ ...prev, lastVisitedChapterId: chapterId });
}
