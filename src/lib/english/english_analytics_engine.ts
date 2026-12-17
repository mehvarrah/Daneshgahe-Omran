/**
 * Pure Real-Data Performance Analytics & Realistic Study Planning Engine
 * for Faculty 13 (ENG-000) — Section 8 Specification.
 *
 * Zero fabricated numbers: every percentage, strength, weakness, and forecast
 * is computed strictly from recorded learner state.
 */

import type {
  EnglishLearnerState,
  EnglishSkillKind,
  EnglishSkillNode,
  MistakeEntry,
} from '../../data/faculties/fac13/fac13_english_types';
import { getSrsDeckStats } from './english_srs';
import { toLocalDateKey } from './english_progress';

export const SKILL_LABELS: Record<EnglishSkillKind, { fa: string; en: string }> = {
  reading: { fa: 'درک مطلب (Reading)', en: 'Reading' },
  writing: { fa: 'نگارش (Writing)', en: 'Writing' },
  listening: { fa: 'شنیداری (Listening)', en: 'Listening' },
  speaking: { fa: 'گفتاری (Speaking)', en: 'Speaking' },
  grammar: { fa: 'گرامر (Grammar)', en: 'Grammar' },
  vocabulary: { fa: 'واژگان (Vocabulary)', en: 'Vocabulary' },
  pronunciation: { fa: 'تلفظ و آواشناسی', en: 'Pronunciation' },
  academic: { fa: 'زبان دانشگاهی', en: 'Academic English' },
  esp: { fa: 'انگلیسی تخصصی عمران', en: 'Civil ESP' },
};

export const ANALYTICS_SKILL_ORDER: readonly EnglishSkillKind[] = [
  'grammar',
  'vocabulary',
  'reading',
  'esp',
  'writing',
  'listening',
  'speaking',
  'pronunciation',
  'academic',
] as const;

export interface SkillBreakdownItem {
  skill: EnglishSkillKind;
  labelFa: string;
  labelEn: string;
  correct: number;
  total: number;
  studyMinutes: number;
  accuracyPercent: number | null;
  status: 'no_data' | 'needs_focus' | 'developing' | 'strong';
}

export interface DailyActivityPoint {
  dateKey: string;
  shortLabelEn: string;
  shortLabelFa: string;
  xp: number;
  minutes: number;
  metGoal: boolean;
}

export interface FrequentMistakePattern {
  skill: EnglishSkillKind;
  labelFa: string;
  labelEn: string;
  openCount: number;
  totalWrongEvents: number;
  topEntry: MistakeEntry;
}

export interface StudyPlanAction {
  id: string;
  priority: 'high' | 'medium' | 'steady';
  titleFa: string;
  titleEn: string;
  detailFa: string;
  detailEn: string;
  targetTab: 'placement' | 'review_studio' | 'general_lessons' | 'esp_civil' | 'msc_1264' | 'glossary';
}

export interface RealisticForecast {
  completedNodes: number;
  totalActiveNodes: number;
  remainingNodes: number;
  progressPercent: number;
  estimatedSessionsToComplete: number;
  estimatedWeeksAtDailyGoal: number | null;
  noteFa: string;
  noteEn: string;
}

export function computeSkillBreakdown(state: EnglishLearnerState): SkillBreakdownItem[] {
  return ANALYTICS_SKILL_ORDER.map((skill) => {
    const stat = state.skillStats[skill] ?? { correct: 0, total: 0, studyMinutes: 0 };
    const accuracyPercent =
      stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : null;

    let status: SkillBreakdownItem['status'] = 'no_data';
    if (accuracyPercent !== null) {
      if (accuracyPercent >= 80 && stat.total >= 2) status = 'strong';
      else if (accuracyPercent >= 60) status = 'developing';
      else status = 'needs_focus';
    }

    return {
      skill,
      labelFa: SKILL_LABELS[skill].fa,
      labelEn: SKILL_LABELS[skill].en,
      correct: stat.correct,
      total: stat.total,
      studyMinutes: stat.studyMinutes,
      accuracyPercent,
      status,
    };
  });
}

export function identifyStrengthsAndWeaknesses(state: EnglishLearnerState): {
  strengths: SkillBreakdownItem[];
  needsFocus: SkillBreakdownItem[];
} {
  const breakdown = computeSkillBreakdown(state);
  const tested = breakdown.filter((b) => b.total > 0 && b.accuracyPercent !== null);

  const strengths = tested
    .filter((b) => (b.accuracyPercent ?? 0) >= 75 && b.total >= 2)
    .sort((a, b) => (b.accuracyPercent ?? 0) - (a.accuracyPercent ?? 0))
    .slice(0, 3);

  const needsFocus = tested
    .filter((b) => (b.accuracyPercent ?? 100) < 75)
    .sort((a, b) => (a.accuracyPercent ?? 100) - (b.accuracyPercent ?? 100))
    .slice(0, 3);

  return { strengths, needsFocus };
}

export function computeFrequentMistakePatterns(
  state: EnglishLearnerState
): FrequentMistakePattern[] {
  const open = state.mistakeNotebook.filter((m) => !m.resolved);
  const bySkill = new Map<EnglishSkillKind, MistakeEntry[]>();

  for (const m of open) {
    const list = bySkill.get(m.skill) ?? [];
    list.push(m);
    bySkill.set(m.skill, list);
  }

  return Array.from(bySkill.entries())
    .map(([skill, entries]) => {
      const sorted = [...entries].sort((a, b) => b.wrongCount - a.wrongCount);
      const totalWrongEvents = entries.reduce((sum, e) => sum + e.wrongCount, 0);
      return {
        skill,
        labelFa: SKILL_LABELS[skill].fa,
        labelEn: SKILL_LABELS[skill].en,
        openCount: entries.length,
        totalWrongEvents,
        topEntry: sorted[0],
      };
    })
    .sort((a, b) => b.totalWrongEvents - a.totalWrongEvents);
}

const WEEKDAY_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAY_FA = ['یکش', 'دوش', 'سه‌ش', 'چها', 'پنج', 'جمعه', 'شنبه'];

export function computeWeeklyActivity(
  state: EnglishLearnerState,
  now: Date = new Date()
): {
  days: DailyActivityPoint[];
  weeklyXp: number;
  weeklyMinutes: number;
  activeDaysCount: number;
} {
  const days: DailyActivityPoint[] = [];
  let weeklyXp = 0;
  let weeklyMinutes = 0;
  let activeDaysCount = 0;

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now.getTime() - offset * 24 * 60 * 60 * 1000);
    const key = toLocalDateKey(d);
    const xp = state.dailyXpLog[key] || 0;
    const minutes = state.dailyMinutesLog[key] || 0;
    weeklyXp += xp;
    weeklyMinutes += minutes;
    if (xp > 0 || minutes > 0) activeDaysCount += 1;

    days.push({
      dateKey: key,
      shortLabelEn: WEEKDAY_EN[d.getDay()],
      shortLabelFa: WEEKDAY_FA[d.getDay()],
      xp,
      minutes,
      metGoal: xp >= state.dailyGoalXp,
    });
  }

  return { days, weeklyXp, weeklyMinutes, activeDaysCount };
}

export function buildRealisticStudyPlan(
  state: EnglishLearnerState,
  skillTree: EnglishSkillNode[],
  now: Date = new Date()
): {
  dailyActions: StudyPlanAction[];
  forecast: RealisticForecast;
  srsStats: ReturnType<typeof getSrsDeckStats>;
} {
  const srsStats = getSrsDeckStats(state.srsCards, now);
  const openMistakes = state.mistakeNotebook.filter((m) => !m.resolved);
  const { needsFocus } = identifyStrengthsAndWeaknesses(state);
  const dailyActions: StudyPlanAction[] = [];

  if (!state.placementResult) {
    dailyActions.push({
      id: 'act_placement',
      priority: 'high',
      titleFa: 'انجام آزمون تعیین سطح ۱۶ سؤالی CEFR',
      titleEn: 'Complete the 16-item CEFR Placement Diagnostic',
      detailFa: 'نقطه شروع دقیق شما در مسیر عمومی و آمادگی متون عمران را بدون حدس مشخص می‌کند.',
      detailEn: 'Calibrates your exact starting node across General English and Civil ESP.',
      targetTab: 'placement',
    });
  }

  if (srsStats.dueCount > 0) {
    dailyActions.push({
      id: 'act_srs_due',
      priority: 'high',
      titleFa: `مرور ${srsStats.dueCount} کارت سررسید امروز در SM-2`,
      titleEn: `Review ${srsStats.dueCount} due SM-2 flashcards today`,
      detailFa: 'مرور فاصله‌دار به‌موقع بیشترین اثر را بر تثبیت بلندمدت واژگان فنی عمران دارد.',
      detailEn: 'Timely active recall maximizes long-term retention of Civil Engineering terms.',
      targetTab: 'review_studio',
    });
  }

  if (openMistakes.length > 0) {
    dailyActions.push({
      id: 'act_mistakes',
      priority: 'high',
      titleFa: `رفع ${openMistakes.length} اشتباه باز در دفترچه اشتباهات`,
      titleEn: `Resolve ${openMistakes.length} open items in Mistake Notebook`,
      detailFa: 'مرور علت خطاهای قبلی از تکرار آن‌ها در آزمون‌های پایان درس و ارشد ۱۲۶۴ جلوگیری می‌کند.',
      detailEn: 'Reviewing prior errors prevents repeating them in quizzes and M.Sc. 1264 mock exams.',
      targetTab: 'review_studio',
    });
  }

  if (needsFocus.length > 0) {
    const weakest = needsFocus[0];
    dailyActions.push({
      id: 'act_weak_skill',
      priority: 'medium',
      titleFa: `تمرین هدفمند در مهارت «${weakest.labelFa}» (${weakest.accuracyPercent}%)`,
      titleEn: `Targeted practice in ${weakest.labelEn} (${weakest.accuracyPercent}%)`,
      detailFa: 'این مهارت بر اساس عملکرد واقعی شما کمترین نرخ پاسخ صحیح را داشته و اولویت تمرین است.',
      detailEn: 'Based on your recorded accuracy, this skill currently benefits most from focused drills.',
      targetTab: weakest.skill === 'esp' ? 'esp_civil' : 'general_lessons',
    });
  }

  const completedEspNodes = skillTree.filter(
    (n) => n.track === 'esp_civil' && state.completedNodeIds.includes(n.id)
  ).length;
  if (completedEspNodes < 7) {
    dailyActions.push({
      id: 'act_esp_next',
      priority: 'steady',
      titleFa: `پیشروی در ۷ گرایش انگلیسی تخصصی عمران (${completedEspNodes} از ۷ تکمیل‌شده)`,
      titleEn: `Advance through the 7 Civil ESP Domains (${completedEspNodes}/7 complete)`,
      detailFa: 'هر گرایش شامل متون مرجع، تفکیک اصطلاحات مشابه و واژه‌نامه اختصاصی است.',
      detailEn: 'Each domain pairs authentic technical prose, confusable contrasts, and glossary decks.',
      targetTab: 'esp_civil',
    });
  }

  if (state.examAttempts.length === 0) {
    dailyActions.push({
      id: 'act_msc_exam',
      priority: 'steady',
      titleFa: 'آشنایی با شبیه‌ساز زمان‌دار ارشد عمران (کد ۱۲۶۴)',
      titleEn: 'Try a timed Civil M.Sc. 1264 practice exam',
      detailFa: 'سنجش واقعی سرعت و دقت در واژگان آکادمیک، گرامر، کلوزتست و درک مطلب عمران.',
      detailEn: 'Benchmark your speed and accuracy across vocabulary, grammar, cloze, and Civil reading.',
      targetTab: 'msc_1264',
    });
  }

  const activeNodes = skillTree.filter((n) => n.status === 'active');
  const completedCount = activeNodes.filter((n) => state.completedNodeIds.includes(n.id)).length;
  const remainingNodes = Math.max(0, activeNodes.length - completedCount);
  const progressPercent =
    activeNodes.length > 0 ? Math.round((completedCount / activeNodes.length) * 100) : 0;

  // Realistic pace estimate: ~1.5 study sessions (~60 XP/session) per remaining node
  const estimatedSessionsToComplete = Math.ceil(remainingNodes * 1.5);
  const sessionsPerWeek = Math.max(2, Math.min(7, Math.round((state.dailyGoalXp / 60) * 5)));
  const estimatedWeeksAtDailyGoal =
    remainingNodes === 0 ? 0 : Math.max(1, Math.ceil(estimatedSessionsToComplete / sessionsPerWeek));

  const forecast: RealisticForecast = {
    completedNodes: completedCount,
    totalActiveNodes: activeNodes.length,
    remainingNodes,
    progressPercent,
    estimatedSessionsToComplete,
    estimatedWeeksAtDailyGoal,
    noteFa:
      remainingNodes === 0
        ? 'تمامی گره‌های فعال نقشه مهارت‌ها تکمیل شده‌اند؛ تمرکز خود را روی مرور SM-2 و آزمون‌های زمان‌دار بگذارید.'
        : `برآورد واقع‌بینانه بر مبنای هدف روزانه ${state.dailyGoalXp} XP (حدود ${sessionsPerWeek} جلسه مطالعه در هفته): تکمیل ${remainingNodes} گره باقی‌مانده حدود ${estimatedWeeksAtDailyGoal} هفته زمان می‌برد.`,
    noteEn:
      remainingNodes === 0
        ? 'All active skill nodes are complete; maintain mastery via SM-2 reviews and timed mock exams.'
        : `Realistic estimate at your ${state.dailyGoalXp} XP/day goal (~${sessionsPerWeek} focused sessions/week): ~${estimatedWeeksAtDailyGoal} week(s) for the remaining ${remainingNodes} node(s).`,
  };

  return {
    dailyActions: dailyActions.slice(0, 4),
    forecast,
    srsStats,
  };
}
