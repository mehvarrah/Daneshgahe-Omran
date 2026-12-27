/**
 * Pure Learner State, Meaningful XP, Streak, Daily Quests, Achievements & Mistake Notebook
 * for Faculty 13 (ENG-000).
 *
 * Rules enforced:
 * - XP is awarded strictly for real learning events (never meaningless clicks).
 * - Zero heart/energy/timer locks blocking access to educational content.
 * - Zero fake progress metrics: all dashboard analytics come from real recorded activity.
 */

import type {
  AchievementBadge,
  DailyQuestProgress,
  EnglishLearnerState,
  EnglishSkillKind,
  MistakeEntry,
  PlacementResult,
  SrsRating,
} from '../../data/faculties/fac13/fac13_english_types';
import { getSafe, setSafe } from '../../platform/storage/safe_storage';
import { createSrsCard, getDueSrsCards, reviewSrsCard } from './english_srs';
import { STUDY_PROGRESS_EVENT } from '../learning/study_progress';

export const ENGLISH_STORAGE_KEY = 'daneshkade_english_state_v1';

const ALL_SKILLS: readonly EnglishSkillKind[] = [
  'reading',
  'writing',
  'listening',
  'speaking',
  'grammar',
  'vocabulary',
  'pronunciation',
  'academic',
  'esp',
] as const;

export function toLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createEmptyEnglishState(): EnglishLearnerState {
  const skillStats = {} as EnglishLearnerState['skillStats'];
  for (const sk of ALL_SKILLS) {
    skillStats[sk] = { correct: 0, total: 0, studyMinutes: 0 };
  }
  return {
    schemaVersion: 1,
    completedLessonIds: [],
    completedNodeIds: [],
    xpTotal: 0,
    dailyGoalXp: 60,
    dailyXpLog: {},
    dailyMinutesLog: {},
    currentStreak: 0,
    longestStreak: 0,
    skillStats,
    favoriteTermIds: [],
    srsCards: {},
    mistakeNotebook: [],
    examAttempts: [],
    unlockedAchievementIds: [],
    accentPreference: 'en-US',
    speechRate: 1,
  };
}

export function sanitizeEnglishState(raw: unknown): EnglishLearnerState {
  const base = createEmptyEnglishState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const o = raw as Partial<EnglishLearnerState>;

  const mergedSkills = { ...base.skillStats };
  if (o.skillStats && typeof o.skillStats === 'object') {
    for (const sk of ALL_SKILLS) {
      const m = o.skillStats[sk];
      if (m && typeof m === 'object') {
        mergedSkills[sk] = {
          correct: typeof m.correct === 'number' && Number.isFinite(m.correct) ? Math.max(0, m.correct) : 0,
          total: typeof m.total === 'number' && Number.isFinite(m.total) ? Math.max(0, m.total) : 0,
          studyMinutes:
            typeof m.studyMinutes === 'number' && Number.isFinite(m.studyMinutes)
              ? Math.max(0, m.studyMinutes)
              : 0,
        };
      }
    }
  }

  return {
    ...base,
    placementResult: o.placementResult,
    completedLessonIds: Array.isArray(o.completedLessonIds)
      ? o.completedLessonIds.filter((x): x is string => typeof x === 'string')
      : [],
    completedNodeIds: Array.isArray(o.completedNodeIds)
      ? o.completedNodeIds.filter((x): x is string => typeof x === 'string')
      : [],
    xpTotal: typeof o.xpTotal === 'number' && Number.isFinite(o.xpTotal) ? Math.max(0, o.xpTotal) : 0,
    dailyGoalXp:
      typeof o.dailyGoalXp === 'number' && o.dailyGoalXp >= 20 && o.dailyGoalXp <= 300
        ? o.dailyGoalXp
        : 60,
    dailyXpLog: o.dailyXpLog && typeof o.dailyXpLog === 'object' ? o.dailyXpLog : {},
    dailyMinutesLog:
      o.dailyMinutesLog && typeof o.dailyMinutesLog === 'object' ? o.dailyMinutesLog : {},
    currentStreak:
      typeof o.currentStreak === 'number' && Number.isFinite(o.currentStreak)
        ? Math.max(0, o.currentStreak)
        : 0,
    longestStreak:
      typeof o.longestStreak === 'number' && Number.isFinite(o.longestStreak)
        ? Math.max(0, o.longestStreak)
        : 0,
    lastActiveDate: typeof o.lastActiveDate === 'string' ? o.lastActiveDate : undefined,
    skillStats: mergedSkills,
    favoriteTermIds: Array.isArray(o.favoriteTermIds)
      ? o.favoriteTermIds.filter((x): x is string => typeof x === 'string')
      : [],
    srsCards: o.srsCards && typeof o.srsCards === 'object' ? o.srsCards : {},
    mistakeNotebook: Array.isArray(o.mistakeNotebook) ? o.mistakeNotebook : [],
    examAttempts: Array.isArray(o.examAttempts) ? o.examAttempts : [],
    unlockedAchievementIds: Array.isArray(o.unlockedAchievementIds)
      ? o.unlockedAchievementIds.filter((x): x is string => typeof x === 'string')
      : [],
    accentPreference: o.accentPreference === 'en-GB' ? 'en-GB' : 'en-US',
    speechRate: o.speechRate === 0.75 || o.speechRate === 1.15 ? o.speechRate : 1,
  };
}

export function readEnglishLearnerState(): EnglishLearnerState {
  const raw = getSafe(ENGLISH_STORAGE_KEY);
  if (!raw) return createEmptyEnglishState();
  try {
    return sanitizeEnglishState(JSON.parse(raw));
  } catch {
    return createEmptyEnglishState();
  }
}

export function saveEnglishLearnerState(state: EnglishLearnerState): void {
  setSafe(ENGLISH_STORAGE_KEY, JSON.stringify(state));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(STUDY_PROGRESS_EVENT));
  }
}

function dayDiff(fromYmd: string, toYmd: string): number {
  const [y1, m1, d1] = fromYmd.split('-').map(Number);
  const [y2, m2, d2] = toYmd.split('-').map(Number);
  const t1 = Date.UTC(y1, (m1 || 1) - 1, d1 || 1);
  const t2 = Date.UTC(y2, (m2 || 1) - 1, d2 || 1);
  return Math.round((t2 - t1) / (24 * 60 * 60 * 1000));
}

export function awardMeaningfulXp(
  state: EnglishLearnerState,
  xpDelta: number,
  studyMinutesDelta = 0,
  now: Date = new Date()
): EnglishLearnerState {
  const cleanXp = Math.max(0, Math.round(xpDelta));
  const cleanMin = Math.max(0, Math.round(studyMinutesDelta));
  if (cleanXp === 0 && cleanMin === 0) return state;

  const today = toLocalDateKey(now);
  let nextStreak = state.currentStreak;

  if (!state.lastActiveDate) {
    nextStreak = 1;
  } else {
    const diff = dayDiff(state.lastActiveDate, today);
    if (diff === 1) {
      nextStreak = state.currentStreak + 1;
    } else if (diff > 1) {
      nextStreak = 1;
    } else if (diff === 0 && nextStreak === 0) {
      nextStreak = 1;
    }
  }

  const nextState: EnglishLearnerState = {
    ...state,
    xpTotal: state.xpTotal + cleanXp,
    dailyXpLog: {
      ...state.dailyXpLog,
      [today]: (state.dailyXpLog[today] || 0) + cleanXp,
    },
    dailyMinutesLog: {
      ...state.dailyMinutesLog,
      [today]: (state.dailyMinutesLog[today] || 0) + cleanMin,
    },
    currentStreak: nextStreak,
    longestStreak: Math.max(state.longestStreak, nextStreak),
    lastActiveDate: today,
  };

  return evaluateAchievements(nextState);
}

export function recordPlacementCompletion(
  state: EnglishLearnerState,
  result: PlacementResult,
  now: Date = new Date()
): EnglishLearnerState {
  const isFirstPlacement = !state.placementResult;
  const xpReward = isFirstPlacement ? 50 : 15;

  const updatedSkills = { ...state.skillStats };
  const mapSection = (
    sec: 'grammar' | 'vocabulary' | 'reading' | 'esp_civil',
    skill: EnglishSkillKind
  ) => {
    const s = result.sectionScores[sec];
    updatedSkills[skill] = {
      correct: updatedSkills[skill].correct + s.correct,
      total: updatedSkills[skill].total + s.total,
      studyMinutes: updatedSkills[skill].studyMinutes + 2,
    };
  };
  mapSection('grammar', 'grammar');
  mapSection('vocabulary', 'vocabulary');
  mapSection('reading', 'reading');
  mapSection('esp_civil', 'esp');

  const withPlacement: EnglishLearnerState = {
    ...state,
    placementResult: result,
    skillStats: updatedSkills,
  };

  return awardMeaningfulXp(withPlacement, xpReward, 6, now);
}

export function recordExerciseOutcome(
  state: EnglishLearnerState,
  params: {
    exerciseId: string;
    lessonId: string;
    skill: EnglishSkillKind;
    isCorrect: boolean;
    xpReward: number;
    promptEn: string;
    userAnswer: string;
    correctAnswer: string;
    explanationFa: string;
  },
  now: Date = new Date()
): EnglishLearnerState {
  const prevSkill = state.skillStats[params.skill] ?? { correct: 0, total: 0, studyMinutes: 0 };
  const nextSkillStats = {
    ...state.skillStats,
    [params.skill]: {
      correct: prevSkill.correct + (params.isCorrect ? 1 : 0),
      total: prevSkill.total + 1,
      studyMinutes: prevSkill.studyMinutes + 1,
    },
  };

  let nextMistakes = [...state.mistakeNotebook];
  let nextSrs = { ...state.srsCards };

  if (!params.isCorrect) {
    const existingIdx = nextMistakes.findIndex((m) => m.exerciseId === params.exerciseId);
    const mistakeEntry: MistakeEntry = {
      id: `mk_${params.exerciseId}`,
      exerciseId: params.exerciseId,
      lessonId: params.lessonId,
      promptEn: params.promptEn,
      userAnswer: params.userAnswer,
      correctAnswer: params.correctAnswer,
      explanationFa: params.explanationFa,
      skill: params.skill,
      wrongCount: existingIdx >= 0 ? nextMistakes[existingIdx].wrongCount + 1 : 1,
      lastWrongAt: now.toISOString(),
      resolved: false,
    };
    if (existingIdx >= 0) {
      nextMistakes[existingIdx] = mistakeEntry;
    } else {
      nextMistakes = [mistakeEntry, ...nextMistakes];
    }

    // Automatically enqueue mistakes into SRS review deck
    const srsId = `mistake:${params.exerciseId}`;
    if (!nextSrs[srsId]) {
      nextSrs[srsId] = createSrsCard({
        cardId: srsId,
        termOrPrompt: params.promptEn,
        answer: params.correctAnswer,
        sourceKind: 'mistake',
        now,
      });
    }
  } else {
    nextMistakes = nextMistakes.map((m) =>
      m.exerciseId === params.exerciseId ? { ...m, resolved: true } : m
    );
  }

  const nextBase: EnglishLearnerState = {
    ...state,
    skillStats: nextSkillStats,
    mistakeNotebook: nextMistakes,
    srsCards: nextSrs,
  };

  // Meaningful XP: full reward for correct, modest effort XP (2) for completing a learning attempt with feedback
  return awardMeaningfulXp(nextBase, params.isCorrect ? params.xpReward : 2, 1, now);
}

export function recordLessonCompletion(
  state: EnglishLearnerState,
  params: {
    lessonId: string;
    skillNodeId: string;
    nodeLessonIds: string[];
    studyMinutes?: number;
  },
  now: Date = new Date()
): EnglishLearnerState {
  const alreadyCompleted = state.completedLessonIds.includes(params.lessonId);
  const nextCompletedLessons = alreadyCompleted
    ? state.completedLessonIds
    : [...state.completedLessonIds, params.lessonId];

  const allNodeLessonsDone =
    params.nodeLessonIds.length > 0 &&
    params.nodeLessonIds.every((id) => nextCompletedLessons.includes(id));

  const nextCompletedNodes =
    allNodeLessonsDone && !state.completedNodeIds.includes(params.skillNodeId)
      ? [...state.completedNodeIds, params.skillNodeId]
      : state.completedNodeIds;

  const nextBase: EnglishLearnerState = {
    ...state,
    completedLessonIds: nextCompletedLessons,
    completedNodeIds: nextCompletedNodes,
  };

  // Meaningful XP: +35 XP on first full completion, +10 XP on deliberate full review
  return awardMeaningfulXp(
    nextBase,
    alreadyCompleted ? 10 : 35,
    params.studyMinutes ?? 8,
    now
  );
}

export function recordSrsReviewOutcome(
  state: EnglishLearnerState,
  cardId: string,
  rating: SrsRating,
  now: Date = new Date()
): EnglishLearnerState {
  const existing = state.srsCards[cardId];
  if (!existing) return state;

  const reviewed = reviewSrsCard(existing, rating, now);
  const nextState: EnglishLearnerState = {
    ...state,
    srsCards: {
      ...state.srsCards,
      [cardId]: reviewed,
    },
  };
  return awardMeaningfulXp(nextState, rating >= 3 ? 6 : 2, 1, now);
}

export function toggleFavoriteEnglishTerm(
  state: EnglishLearnerState,
  termId: string,
  termLabel?: string,
  termAnswer?: string,
  now: Date = new Date()
): EnglishLearnerState {
  const exists = state.favoriteTermIds.includes(termId);
  const nextFavorites = exists
    ? state.favoriteTermIds.filter((id) => id !== termId)
    : [...state.favoriteTermIds, termId];

  const nextSrs = { ...state.srsCards };
  if (!exists && termLabel && termAnswer && !nextSrs[`term:${termId}`]) {
    nextSrs[`term:${termId}`] = createSrsCard({
      cardId: `term:${termId}`,
      termOrPrompt: termLabel,
      answer: termAnswer,
      sourceKind: 'glossary',
      now,
    });
  }

  return evaluateAchievements({
    ...state,
    favoriteTermIds: nextFavorites,
    srsCards: nextSrs,
  });
}

export function resolveMistakeEntry(
  state: EnglishLearnerState,
  mistakeId: string,
  now: Date = new Date()
): EnglishLearnerState {
  const target = state.mistakeNotebook.find((m) => m.id === mistakeId);
  if (!target || target.resolved) return state;
  const nextState: EnglishLearnerState = {
    ...state,
    mistakeNotebook: state.mistakeNotebook.map((m) =>
      m.id === mistakeId ? { ...m, resolved: true } : m
    ),
  };
  return awardMeaningfulXp(nextState, 4, 1, now);
}

export function reopenMistakeEntry(
  state: EnglishLearnerState,
  mistakeId: string
): EnglishLearnerState {
  return {
    ...state,
    mistakeNotebook: state.mistakeNotebook.map((m) =>
      m.id === mistakeId ? { ...m, resolved: false } : m
    ),
  };
}

export function addSrsCardsBatch(
  state: EnglishLearnerState,
  cards: {
    cardId: string;
    termOrPrompt: string;
    answer: string;
    sourceKind: 'glossary' | 'lesson' | 'mistake';
  }[],
  now: Date = new Date()
): EnglishLearnerState {
  const nextSrs = { ...state.srsCards };
  let added = 0;
  for (const item of cards) {
    if (!nextSrs[item.cardId]) {
      nextSrs[item.cardId] = createSrsCard({
        cardId: item.cardId,
        termOrPrompt: item.termOrPrompt,
        answer: item.answer,
        sourceKind: item.sourceKind,
        now,
      });
      added += 1;
    }
  }
  if (added === 0) return state;
  return {
    ...state,
    srsCards: nextSrs,
  };
}

export function recordExamAttempt(
  state: EnglishLearnerState,
  params: {
    examId: string;
    titleFa: string;
    correct: number;
    total: number;
    percent: number;
    durationSeconds: number;
    sectionMetrics?: { skill: EnglishSkillKind; correct: number; total: number }[];
    missedItems?: {
      exerciseId: string;
      skill: EnglishSkillKind;
      promptEn: string;
      userAnswer: string;
      correctAnswer: string;
      explanationFa: string;
    }[];
  },
  now: Date = new Date()
): EnglishLearnerState {
  const attemptId = `exatt_${params.examId}_${now.getTime()}`;
  const attempt = {
    id: attemptId,
    examId: params.examId,
    titleFa: params.titleFa,
    dateIso: now.toISOString(),
    correct: params.correct,
    total: params.total,
    percent: params.percent,
    durationSeconds: Math.max(1, Math.round(params.durationSeconds)),
    origin: 'original_exam_style' as const,
  };

  const nextSkillStats = { ...state.skillStats };
  if (params.sectionMetrics) {
    for (const metric of params.sectionMetrics) {
      const prev = nextSkillStats[metric.skill] ?? { correct: 0, total: 0, studyMinutes: 0 };
      nextSkillStats[metric.skill] = {
        correct: prev.correct + metric.correct,
        total: prev.total + metric.total,
        studyMinutes: prev.studyMinutes + Math.max(1, Math.round(metric.total * 0.8)),
      };
    }
  }

  let nextMistakes = [...state.mistakeNotebook];
  const nextSrs = { ...state.srsCards };
  if (params.missedItems && params.missedItems.length > 0) {
    for (const miss of params.missedItems) {
      const existingIdx = nextMistakes.findIndex((m) => m.exerciseId === miss.exerciseId);
      const entry: MistakeEntry = {
        id: `mk_${miss.exerciseId}`,
        exerciseId: miss.exerciseId,
        lessonId: params.examId,
        promptEn: miss.promptEn,
        userAnswer: miss.userAnswer,
        correctAnswer: miss.correctAnswer,
        explanationFa: miss.explanationFa,
        skill: miss.skill,
        wrongCount: existingIdx >= 0 ? nextMistakes[existingIdx].wrongCount + 1 : 1,
        lastWrongAt: now.toISOString(),
        resolved: false,
      };
      if (existingIdx >= 0) {
        nextMistakes[existingIdx] = entry;
      } else {
        nextMistakes = [entry, ...nextMistakes];
      }

      const srsId = `mistake:${miss.exerciseId}`;
      if (!nextSrs[srsId]) {
        nextSrs[srsId] = createSrsCard({
          cardId: srsId,
          termOrPrompt: miss.promptEn,
          answer: miss.correctAnswer,
          sourceKind: 'mistake',
          now,
        });
      }
    }
  }

  const nextCompletedLessons = state.completedLessonIds.includes('eng_msc_01')
    ? state.completedLessonIds
    : [...state.completedLessonIds, 'eng_msc_01'];
  const nextCompletedNodes =
    params.percent >= 50 && !state.completedNodeIds.includes('msc_1264_track')
      ? [...state.completedNodeIds, 'msc_1264_track']
      : state.completedNodeIds;

  const nextBase: EnglishLearnerState = {
    ...state,
    skillStats: nextSkillStats,
    mistakeNotebook: nextMistakes,
    srsCards: nextSrs,
    completedLessonIds: nextCompletedLessons,
    completedNodeIds: nextCompletedNodes,
    examAttempts: [attempt, ...state.examAttempts].slice(0, 30),
  };

  const xpEarned = Math.max(15, params.correct * 4 + 15);
  const studyMinutes = Math.max(3, Math.round(params.durationSeconds / 60));
  return awardMeaningfulXp(nextBase, xpEarned, studyMinutes, now);
}

export function setEnglishSpeechPreferences(
  state: EnglishLearnerState,
  prefs: { accentPreference?: 'en-US' | 'en-GB'; speechRate?: 0.75 | 1 | 1.15; dailyGoalXp?: number }
): EnglishLearnerState {
  return {
    ...state,
    accentPreference: prefs.accentPreference ?? state.accentPreference,
    speechRate: prefs.speechRate ?? state.speechRate,
    dailyGoalXp:
      typeof prefs.dailyGoalXp === 'number'
        ? Math.max(20, Math.min(300, prefs.dailyGoalXp))
        : state.dailyGoalXp,
  };
}

export const ENGLISH_ACHIEVEMENT_CATALOG: Omit<AchievementBadge, 'unlockedAt'>[] = [
  {
    id: 'ach_placement',
    titleFa: 'قطب‌نمای CEFR',
    titleEn: 'CEFR Compass',
    descriptionFa: 'تکمیل نخستین آزمون تعیین سطح استاندارد CEFR',
    descriptionEn: 'Complete your first CEFR & Civil ESP placement diagnostic.',
  },
  {
    id: 'ach_first_100xp',
    titleFa: 'گام نخست پایدار',
    titleEn: 'First 100 XP',
    descriptionFa: 'کسب ۱۰۰ امتیاز یادگیری واقعی از فعالیت‌های آموزشی',
    descriptionEn: 'Earn 100 XP through meaningful English practice.',
  },
  {
    id: 'ach_streak_3',
    titleFa: 'استمرار سه‌روزه',
    titleEn: '3-Day Study Streak',
    descriptionFa: 'مطالعه واقعی در سه روز پیاپی',
    descriptionEn: 'Maintain an active study streak for 3 consecutive days.',
  },
  {
    id: 'ach_esp_collector',
    titleFa: 'واژه‌ساز عمران',
    titleEn: 'Civil Lexicon Builder',
    descriptionFa: 'ذخیره حداقل ۵ اصطلاح تخصصی عمران برای مرور هوشمند',
    descriptionEn: 'Save at least 5 Civil Engineering terms to your smart deck.',
  },
  {
    id: 'ach_first_lesson',
    titleFa: 'نخستین درس تکمیل‌شده',
    titleEn: 'First Lesson Complete',
    descriptionFa: 'اتمام کامل نخستین درس در دانشکده زبان انگلیسی',
    descriptionEn: 'Complete your first full English Faculty lesson.',
  },
  {
    id: 'ach_msc_mock',
    titleFa: 'آزمون‌دیده ارشد ۱۲۶۴',
    titleEn: 'M.Sc. 1264 Challenger',
    descriptionFa: 'تکمیل نخستین آزمون شبیه‌ساز زمان‌دار ارشد عمران (کد ۱۲۶۴)',
    descriptionEn: 'Complete your first timed Civil Engineering M.Sc. 1264 mock exam.',
  },
];

export function evaluateAchievements(state: EnglishLearnerState): EnglishLearnerState {
  const unlocked = new Set(state.unlockedAchievementIds);
  if (state.placementResult) unlocked.add('ach_placement');
  if (state.xpTotal >= 100) unlocked.add('ach_first_100xp');
  if (state.longestStreak >= 3) unlocked.add('ach_streak_3');
  if (state.favoriteTermIds.length >= 5) unlocked.add('ach_esp_collector');
  if (state.completedLessonIds.length >= 1) unlocked.add('ach_first_lesson');
  if (state.examAttempts.length >= 1) unlocked.add('ach_msc_mock');

  return {
    ...state,
    unlockedAchievementIds: Array.from(unlocked),
  };
}

export function computeDailyQuests(
  state: EnglishLearnerState,
  now: Date = new Date()
): DailyQuestProgress[] {
  const today = toLocalDateKey(now);
  const todayXp = state.dailyXpLog[today] || 0;
  const todayMinutes = state.dailyMinutesLog[today] || 0;
  const placementDone = state.placementResult ? 1 : 0;

  return [
    {
      id: 'quest_daily_xp',
      titleFa: `کسب ${state.dailyGoalXp} XP از یادگیری واقعی امروز`,
      titleEn: `Earn ${state.dailyGoalXp} XP from real study today`,
      target: state.dailyGoalXp,
      current: Math.min(state.dailyGoalXp, todayXp),
      xpBonus: 20,
      completed: todayXp >= state.dailyGoalXp,
    },
    {
      id: 'quest_placement_or_focus',
      titleFa: placementDone ? 'حداقل ۱۰ دقیقه مطالعه فعال امروز' : 'انجام آزمون تعیین سطح CEFR',
      titleEn: placementDone ? 'Complete 10 active study minutes today' : 'Complete the CEFR Placement Test',
      target: placementDone ? 10 : 1,
      current: placementDone ? Math.min(10, todayMinutes) : 0,
      xpBonus: 15,
      completed: placementDone ? todayMinutes >= 10 : false,
    },
  ];
}

export function computeEnglishDashboardSummary(
  state: EnglishLearnerState,
  now: Date = new Date()
) {
  const today = toLocalDateKey(now);
  const todayXp = state.dailyXpLog[today] || 0;
  const todayMinutes = state.dailyMinutesLog[today] || 0;
  const totalMinutes = Object.values(state.dailyMinutesLog).reduce((a, b) => a + b, 0);

  let totalCorrect = 0;
  let totalAttempted = 0;
  for (const sk of ALL_SKILLS) {
    totalCorrect += state.skillStats[sk].correct;
    totalAttempted += state.skillStats[sk].total;
  }

  const accuracyPercent =
    totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : null;
  const dueSrsCount = getDueSrsCards(state.srsCards, now).length;
  const unresolvedMistakes = state.mistakeNotebook.filter((m) => !m.resolved).length;
  const dailyGoalPercent = Math.min(100, Math.round((todayXp / state.dailyGoalXp) * 100));

  return {
    todayXp,
    todayMinutes,
    totalMinutes,
    totalCorrect,
    totalAttempted,
    accuracyPercent,
    dueSrsCount,
    unresolvedMistakes,
    dailyGoalPercent,
    quests: computeDailyQuests(state, now),
  };
}
