import React, { useMemo } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Compass,
  TrendingUp,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import type { EnglishLearnerState, EnglishSkillNode } from '../../data/faculties/fac13/fac13_english_types';
import {
  buildRealisticStudyPlan,
  computeFrequentMistakePatterns,
  computeSkillBreakdown,
  computeWeeklyActivity,
  identifyStrengthsAndWeaknesses,
  type StudyPlanAction,
} from '../../lib/english/english_analytics_engine';

interface EnglishAnalyticsPanelProps {
  langMode: LangMode;
  learner: EnglishLearnerState;
  skillTree: EnglishSkillNode[];
  onChangeDailyGoalXp: (goalXp: number) => void;
  onNavigateTab: (tab: StudyPlanAction['targetTab']) => void;
}

const DAILY_GOAL_OPTIONS = [40, 60, 90, 120] as const;

export const EnglishAnalyticsPanel: React.FC<EnglishAnalyticsPanelProps> = ({
  langMode,
  learner,
  skillTree,
  onChangeDailyGoalXp,
  onNavigateTab,
}) => {
  const isEnOnly = langMode === 'en';

  const skillBreakdown = useMemo(() => computeSkillBreakdown(learner), [learner]);
  const { strengths, needsFocus } = useMemo(
    () => identifyStrengthsAndWeaknesses(learner),
    [learner]
  );
  const mistakePatterns = useMemo(
    () => computeFrequentMistakePatterns(learner),
    [learner]
  );
  const weekly = useMemo(() => computeWeeklyActivity(learner), [learner]);
  const { dailyActions, forecast, srsStats } = useMemo(
    () => buildRealisticStudyPlan(learner, skillTree),
    [learner, skillTree]
  );

  const maxDayXp = Math.max(learner.dailyGoalXp, ...weekly.days.map((d) => d.xp), 1);

  return (
    <div className="space-y-5">
      {/* Row 1: 9-Skill Real Mastery + Strengths/Weaknesses & Recurring Mistakes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* 9-Skill Real Performance Matrix */}
        <div className="lg:col-span-7 bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#007AFF]" />
              <span>
                {isEnOnly
                  ? 'Real Skill-by-Skill Accuracy (Zero Fabricated Scores)'
                  : 'عملکرد واقعی به تفکیک مهارت (مبتنی بر داده‌های ثبت‌شده)'}
              </span>
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {isEnOnly
                ? `SRS Deck: ${srsStats.masteredCount}/${srsStats.total} mastered`
                : `تسلط SM-2: ${srsStats.masteredCount} از ${srsStats.total}`}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3">
            {skillBreakdown.map((item) => (
              <div key={item.skill} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                    {isEnOnly ? item.labelEn : item.labelFa}
                  </span>
                  <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    {item.accuracyPercent !== null
                      ? `${item.accuracyPercent}% (${item.correct}/${item.total})`
                      : isEnOnly
                        ? 'No data'
                        : 'بدون داده'}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      item.status === 'strong'
                        ? 'bg-emerald-600'
                        : item.status === 'developing'
                          ? 'bg-[#007AFF]'
                          : item.status === 'needs_focus'
                            ? 'bg-rose-600'
                            : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                    style={{ width: `${item.accuracyPercent ?? 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Real Strengths, Focus Areas & Frequent Mistakes */}
        <div className="lg:col-span-5 bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#007AFF]" />
            <span>
              {isEnOnly
                ? 'Strengths, Weaknesses & Error Patterns'
                : 'نقاط قوت، مهارت‌های نیازمند تمرین و خطاهای پرتکرار'}
            </span>
          </h3>

          <div className="space-y-3 text-xs">
            <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/70 dark:border-emerald-900/50 p-3.5 space-y-1.5">
              <div className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isEnOnly ? 'Measured Strengths' : 'نقاط قوت ثبت‌شده'}</span>
              </div>
              {strengths.length > 0 ? (
                <ul className="space-y-1 text-slate-700 dark:text-slate-200">
                  {strengths.map((s) => (
                    <li key={s.skill} className="flex justify-between">
                      <span>{isEnOnly ? s.labelEn : s.labelFa}</span>
                      <span className="font-mono font-semibold tabular-nums">{s.accuracyPercent}%</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-slate-600 dark:text-slate-300">
                  {isEnOnly
                    ? 'Complete at least 2 exercises in any skill to reveal verified strengths.'
                    : 'پس از انجام حداقل ۲ تمرین در هر مهارت، نقاط قوت واقعی شما اینجا نمایش داده می‌شوند.'}
                </p>
              )}
            </div>

            <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/70 dark:border-amber-900/50 p-3.5 space-y-1.5">
              <div className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>
                  {isEnOnly ? 'Priority Practice Areas' : 'مهارت‌های نیازمند تمرین و خطاهای پرتکرار'}
                </span>
              </div>
              {needsFocus.length > 0 || mistakePatterns.length > 0 ? (
                <div className="space-y-1.5 text-slate-700 dark:text-slate-200">
                  {needsFocus.map((w) => (
                    <div key={w.skill} className="flex justify-between">
                      <span>{isEnOnly ? w.labelEn : w.labelFa}</span>
                      <span className="font-mono font-semibold text-rose-700 dark:text-rose-300 tabular-nums">
                        {w.accuracyPercent}%
                      </span>
                    </div>
                  ))}
                  {mistakePatterns.slice(0, 2).map((p) => (
                    <div key={`mp_${p.skill}`} className="text-slate-600 dark:text-slate-300 pt-1 border-t border-amber-200/60 dark:border-amber-900/50">
                      {isEnOnly
                        ? `${p.labelEn}: ${p.openCount} open mistake(s) (${p.totalWrongEvents} error event(s))`
                        : `${p.labelFa}: ${p.openCount} اشتباه باز (${p.totalWrongEvents} بار خطا)`}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-600 dark:text-slate-300">
                  {isEnOnly
                    ? 'No recurring error patterns recorded yet.'
                    : 'هنوز الگوی خطای پرتکراری ثبت نشده است.'}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: 7-Day Real Activity + Daily/Weekly Realistic Study Plan & Forecast */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* 7-Day Real Activity */}
        <div className="lg:col-span-5 bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[#007AFF]" />
                <span>{isEnOnly ? '7-Day Real Study Log' : 'روند واقعی ۷ روز اخیر'}</span>
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {weekly.weeklyXp} XP · {weekly.weeklyMinutes} {isEnOnly ? 'min' : 'دقیقه'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-32 pt-2">
            {weekly.days.map((d) => {
              const heightPct = d.xp > 0 ? Math.max(12, Math.round((d.xp / maxDayXp) * 100)) : 4;
              return (
                <div key={d.dateKey} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {d.xp > 0 ? d.xp : '0'}
                  </span>
                  <div className="w-full max-w-[26px] flex-1 bg-slate-100 dark:bg-slate-800 rounded-md overflow-hidden flex items-end">
                    <div
                      className={`w-full rounded-t-md ${
                        d.metGoal
                          ? 'bg-emerald-600'
                          : d.xp > 0
                            ? 'bg-[#007AFF]'
                            : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {isEnOnly ? d.shortLabelEn : d.shortLabelFa}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Daily XP Goal Selector */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-600 dark:text-slate-300 font-medium">
              {isEnOnly ? 'Daily XP Goal:' : 'هدف روزانه (XP):'}
            </span>
            <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-[#0D1C29]">
              {DAILY_GOAL_OPTIONS.map((goal) => (
                <button
 key={goal}
 type="button"
 onClick={() => onChangeDailyGoalXp(goal)}
 className={`px-2.5 py-1 rounded-md font-mono font-semibold cursor-pointer ${
 learner.dailyGoalXp === goal
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'text-slate-600 dark:text-slate-300'
 }`}
 >
                  {goal}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Realistic Study Plan & Milestone Forecast */}
        <div className="lg:col-span-7 bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#007AFF]" />
              <span>
                {isEnOnly
                  ? 'Personalized Daily Plan & Realistic Forecast'
                  : 'برنامه عملی روزانه و پیش‌بینی واقع‌بینانه مسیر'}
              </span>
            </h3>
            <span className="text-xs font-mono text-[#173B59] dark:text-[#64B5FF] font-semibold tabular-nums">
              {forecast.completedNodes}/{forecast.totalActiveNodes} ({forecast.progressPercent}%)
            </span>
          </div>

          <div className="space-y-2.5">
            {dailyActions.map((act) => (
              <div
                key={act.id}
                className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0D1C29] p-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="space-y-0.5 min-w-0 flex-1">
                  <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                    {isEnOnly ? act.titleEn : act.titleFa}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isEnOnly ? act.detailEn : act.detailFa}
                  </p>
                </div>
                <button
 type="button"
 onClick={() => onNavigateTab(act.targetTab)}
 className="min-h-[34px] px-3 py-1.5 rounded-lg bg-[#173B59] hover:bg-[#1F4E75] text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
 >
                  {isEnOnly ? 'Start' : 'شروع'}
                </button>
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 bg-[#F2F8FF] dark:bg-[#1A2D3F] border border-[#007AFF]/35 rounded-xl p-3 leading-relaxed">
            {isEnOnly ? forecast.noteEn : forecast.noteFa}
          </p>
        </div>
      </div>
    </div>
  );
};
