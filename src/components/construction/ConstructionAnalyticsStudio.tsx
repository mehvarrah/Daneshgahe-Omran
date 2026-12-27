import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Download,
  FolderKanban,
  Laptop,
  Layers,
  Target,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  FAC10_CAREER_ROLES,
  FAC10_COMPETENCIES,
  FAC10_TRACKS,
  FAC10_WORKSHOPS,
  type Fac10TrackId,
} from '../../data/faculties/fac10/fac10_core_curriculum';
import { FAC10_RECALL_CARDS } from '../../data/faculties/fac10/fac10_skills_data';
import {
  FAC10_SOFTWARE_TOOLS,
  saveFac10ActiveRoleId,
  setFac10SoftwareProficiency,
  type Fac10DashboardSnapshot,
  type SoftwareProficiencyLevel,
} from '../../lib/construction/fac10_progress';
import type { Fac10LearningSnapshot } from '../../lib/construction/fac10_learning_engine';

interface ConstructionAnalyticsStudioProps {
  langMode: LangMode;
  snapshot: Fac10DashboardSnapshot;
  learning: Fac10LearningSnapshot;
  onOpenLesson: (lessonId: string) => void;
  onFocusTrack: (trackId: Fac10TrackId) => void;
  onOpenPortfolio: () => void;
  onOpenSkills: () => void;
}

const SW_LEVEL_LABELS: { level: SoftwareProficiencyLevel; fa: string; en: string }[] = [
  { level: 0, fa: 'شروع‌نشده', en: 'None' },
  { level: 1, fa: 'آشنا', en: 'Basic' },
  { level: 2, fa: 'کاربردی', en: 'Working' },
  { level: 3, fa: 'مسلط', en: 'Pro' },
];

export const ConstructionAnalyticsStudio: React.FC<ConstructionAnalyticsStudioProps> = ({
  langMode,
  snapshot,
  learning,
  onOpenLesson,
  onFocusTrack,
  onOpenPortfolio,
  onOpenSkills,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const DirArrow = isRtl ? ArrowLeft : ArrowRight;

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const overallCoursePct = useMemo(
    () =>
      snapshot.activeModulesCount > 0
        ? Math.round((snapshot.completedActiveModulesCount / snapshot.activeModulesCount) * 100)
        : 0,
    [snapshot.completedActiveModulesCount, snapshot.activeModulesCount]
  );

  const softwareAvgPct = useMemo(() => {
    const maxTotal = FAC10_SOFTWARE_TOOLS.length * 3;
    const sum = FAC10_SOFTWARE_TOOLS.reduce(
      (acc, tool) => acc + (snapshot.softwareProficiency[tool.id] ?? 0),
      0
    );
    return maxTotal > 0 ? Math.round((sum / maxTotal) * 100) : 0;
  }, [snapshot.softwareProficiency]);

  const maxDailyActions = useMemo(() => {
    const peak = Math.max(
      learning.dailyGoalTarget,
      ...learning.dailySeries.map((d) => d.actions)
    );
    return Math.max(1, peak);
  }, [learning.dailyGoalTarget, learning.dailySeries]);

  const rankedRoles = useMemo(() => {
    return FAC10_CAREER_ROLES.map((role) => {
      const summary = snapshot.allRoleReadiness.find((r) => r.roleId === role.id);
      return {
        role,
        summary: summary || {
          roleId: role.id,
          coursesDone: 0,
          coursesTotal: role.requiredModuleCodes.length,
          coursesPct: 0,
          softwareScorePct: 0,
          portfolioReady: false,
          overallReadinessPct: 0,
          nextMissingLessonId: null,
          nextMissingModuleCode: null,
        },
      };
    });
  }, [snapshot.allRoleReadiness]);

  const activeRoleEntry =
    rankedRoles.find((r) => r.role.id === snapshot.activeRoleId) || rankedRoles[0];

  const mistakeBreakdown = useMemo(() => {
    return learning.openMistakes
      .map((entry) => {
        const card = FAC10_RECALL_CARDS.find((c) => c.id === entry.cardId);
        return { entry, card };
      })
      .sort((a, b) => b.entry.missCount - a.entry.missCount);
  }, [learning.openMistakes]);

  const handleExportAnalyticsReport = () => {
    const today = new Date().toISOString().slice(0, 10);
    const lines: string[] = [
      `# Faculty 10 (CE-950) — Real Performance & Career Readiness Report`,
      `Date: ${today}`,
      `Target Career Track: ${activeRoleEntry.role.titleFa} | ${activeRoleEntry.role.titleEn}`,
      ``,
      `## Core Metrics (Verified Local Progress Only)`,
      `- Completed Active Courses: ${snapshot.completedActiveModulesCount} / ${snapshot.activeModulesCount} (${overallCoursePct}%)`,
      `- Completed Workshops: ${snapshot.completedWorkshopIds.length} / ${FAC10_WORKSHOPS.length}`,
      `- Reviewed Official Sources: ${snapshot.reviewedSourceIds.length} / ${snapshot.totalVerifiedSources}`,
      `- Verified Learning XP: ${learning.earnedXp} XP`,
      `- SM-2 Recall Reviewed: ${learning.reviewedCardsCount} / ${FAC10_RECALL_CARDS.length} (Accuracy: ${learning.recallAccuracyPct === null ? 'No reviews yet' : `${learning.recallAccuracyPct}%`})`,
      `- Open Mistakes: ${learning.openMistakes.length} | Resolved Mistakes: ${learning.resolvedMistakesTotal}`,
      `- Software Stack Self-Assessment: ${softwareAvgPct}%`,
      `- Ready Career Portfolio Artifacts: ${snapshot.readyRoleArtifactCount} / ${FAC10_CAREER_ROLES.length}`,
      ``,
      `## 10 Career Roles Readiness`,
      ...rankedRoles.map(
        ({ role, summary }) =>
          `- ${role.titleEn} (${role.titleFa}): Overall ${summary.overallReadinessPct}% | Courses ${summary.coursesDone}/${summary.coursesTotal} (${summary.coursesPct}%) | Software ${summary.softwareScorePct}% | Portfolio ${summary.portfolioReady ? 'Ready' : 'Pending'}`
      ),
      ``,
      `## 13 Curriculum Tracks (A–M)`,
      ...FAC10_TRACKS.map((tr) => {
        const tp = snapshot.trackProgress[tr.id];
        return `- Track ${tr.id} (${tr.titleEn}): ${tp.done}/${tp.total}`;
      }),
    ];
    const blob = new Blob(['\ufeff' + lines.join('\n')], {
      type: 'text/markdown;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fac10-performance-report-${today}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* 1. Phase 16 Header & Honest Data Guarantee */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#647783]/15 dark:border-[#243B4E]">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF] flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span>
              {t(
                'فاز ۱۶ · تحلیل واقعی عملکرد، مهارت نرم‌افزاری و آمادگی ۱۰ مسیر شغلی',
                'Phase 16 · Real Performance Analytics, Software Matrix & 10-Role Readiness'
              )}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#4A6170] dark:text-[#B9C8D3]">
            {t(
              'تمامی شاخص‌ها مستقیماً از دروس پاس‌شده، کارگاه‌ها، اسناد رسمی مطالعه‌شده، مرور SM-2 و ارزیابی نرم‌افزاری واقعی شما محاسبه می‌شوند (بدون نمره صوری).',
              'Every indicator is computed directly from your completed lessons, workshops, reviewed official documents, SM-2 recalls, and software matrix (zero synthetic scores).'
            )}
          </p>
        </div>
        <button
 type="button"
 onClick={handleExportAnalyticsReport}
 className="shrink-0 inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-[#173B59]/25 dark:border-[#64B5FF]/40 bg-[#F4F6F8] dark:bg-[#0B1722] hover:border-[#007AFF]/65 text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] transition-colors cursor-pointer whitespace-nowrap"
 >
          <Download className="w-4 h-4 shrink-0" />
          <span>{t('خروجی گزارش عملکرد (MD)', 'Export Report (MD)')}</span>
        </button>
      </div>

      {/* 2. Top Performance KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-1.5">
          <div className="text-xs text-[#647783] dark:text-[#94A8B6]">
            {t('پوشش کل برنامه درسی', 'Overall Curriculum Mastery')}
          </div>
          <div dir="ltr" className="text-2xl font-bold font-mono-tabular text-[#173B59] dark:text-white inline-block">
            {overallCoursePct}%
          </div>
          <div className="text-xs text-[#4A6170] dark:text-[#94A8B6] font-mono-tabular">
            <span dir="ltr" className="inline-block">
              {snapshot.completedActiveModulesCount}/{snapshot.activeModulesCount}
            </span>{' '}
            {t('درس', 'lessons')} ·{' '}
            <span dir="ltr" className="inline-block">
              {learning.earnedXp.toLocaleString()} XP
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-1.5">
          <div className="text-xs text-[#647783] dark:text-[#94A8B6]">
            {t('دقت بازیابی فعال (SM-2)', 'SM-2 Active Recall Accuracy')}
          </div>
          <div dir="ltr" className="text-2xl font-bold font-mono-tabular text-[#0066D6] dark:text-[#64B5FF] inline-block">
            {learning.recallAccuracyPct === null ? '—' : `${learning.recallAccuracyPct}%`}
          </div>
          <div className="text-xs text-[#4A6170] dark:text-[#94A8B6]">
            {learning.reviewedCardsCount === 0
              ? t('هنوز کارتی مرور نشده', 'No cards reviewed yet')
              : `${learning.successfulRecallCount}/${learning.reviewedCardsCount} ${t('پاسخ دقیق', 'accurate')}`}
          </div>
        </div>

        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-1.5">
          <div className="text-xs text-[#647783] dark:text-[#94A8B6]">
            {t('تسلط ابزارها و نرم‌افزارها', 'Software Stack Proficiency')}
          </div>
          <div dir="ltr" className="text-2xl font-bold font-mono-tabular text-[#173B59] dark:text-white inline-block">
            {softwareAvgPct}%
          </div>
          <div className="text-xs text-[#4A6170] dark:text-[#94A8B6]">
            {t('بر اساس خودارزیابی ۶ دسته نرم‌افزار', 'Across 6 core tool suites')}
          </div>
        </div>

        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-1.5">
          <div className="text-xs text-[#647783] dark:text-[#94A8B6]">
            {t('آمادگی ترکیبی نقش هدف', 'Weighted Target Role Score')}
          </div>
          <div dir="ltr" className="text-2xl font-bold font-mono-tabular text-emerald-700 dark:text-emerald-400 inline-block">
            {activeRoleEntry.summary.overallReadinessPct}%
          </div>
          <div className="text-xs text-[#4A6170] dark:text-[#94A8B6] truncate">
            {uiLang === 'fa' ? activeRoleEntry.role.titleFa : activeRoleEntry.role.titleEn}
          </div>
        </div>
      </div>

      {/* 3. 7-Day Activity Chart + Frequent Mistakes Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 7-Day Verified Activity Bar Chart */}
        <div className="lg:col-span-7 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-[#007AFF]" />
              <span>{t('روند ۷ روزه فعالیت یادگیری واقعی', '7-Day Verified Study Activity')}</span>
            </h3>
            <span className="text-xs font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
              {t('هدف روزانه:', 'Daily goal:')}{' '}
              <span dir="ltr" className="inline-block font-bold text-[#173B59] dark:text-[#64B5FF]">
                {learning.dailyGoalTarget}
              </span>{' '}
              · {t('مجموع هفته:', '7d sum:')}{' '}
              <span dir="ltr" className="inline-block font-bold text-[#173B59] dark:text-white">
                {learning.weeklyActions}
              </span>
            </span>
          </div>

          <div
            className="grid grid-cols-7 gap-2 items-end h-36 pt-4 px-1"
            role="img"
            aria-label={t('نمودار ۷ روزه فعالیت یادگیری', '7-day study activity bar chart')}
          >
            {learning.dailySeries.map((pt) => {
              const barPct = Math.round((pt.actions / maxDailyActions) * 100);
              const metGoal = pt.actions >= learning.dailyGoalTarget;
              return (
                <div key={pt.dateIso} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span
                    dir="ltr"
                    className="text-[11px] font-mono-tabular font-semibold text-[#4A6170] dark:text-[#B9C8D3]"
                  >
                    {pt.actions}
                  </span>
                  <div className="w-full max-w-[36px] flex-1 flex items-end bg-[#F4F6F8] dark:bg-[#122333] rounded-t-md overflow-hidden">
                    <div
                      className={`w-full rounded-t-md transition-[height,background-color] ${
                        metGoal
                          ? 'bg-emerald-600 dark:bg-emerald-400'
                          : pt.actions > 0
                          ? 'bg-[#173B59] dark:bg-[#0A84FF]'
                          : 'bg-[#647783]/20 dark:bg-[#243B4E]'
                      }`}
                      style={{ height: `${Math.max(pt.actions > 0 ? 12 : 4, barPct)}%` }}
                    />
                  </div>
                  <span
                    dir="ltr"
                    className="text-[10px] font-mono-tabular text-[#647783] dark:text-[#94A8B6]"
                  >
                    {pt.dateIso.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Frequent Mistakes & Recovery Panel */}
        <div className="lg:col-span-5 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#007AFF]" />
                <span>{t('تحلیل خطاهای پرتکرار', 'Frequent Mistake Analysis')}</span>
              </h3>
              <span className="text-xs font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
                {learning.openMistakes.length} {t('باز', 'open')} · {learning.resolvedMistakesTotal}{' '}
                {t('اصلاح‌شده', 'resolved')}
              </span>
            </div>

            {mistakeBreakdown.length === 0 ? (
              <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/5 p-3.5 text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                {t(
                  'در حال حاضر خطای بازی در دفترچه ثبت نشده است. با تمرین کارت‌های بازیابی فعال (SM-2)، نقاط ضعف واقعی به‌طور خودکار اینجا دسته‌بندی می‌شوند.',
                  'No open mistakes logged right now. Practicing SM-2 Active Recall automatically surfaces recurring engineering pitfalls here.'
                )}
              </div>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto pe-1">
                {mistakeBreakdown.slice(0, 4).map(({ entry, card }) => (
                  <div
                    key={entry.cardId}
                    className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-2.5 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span dir="ltr" className="font-mono-tabular font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                        {card ? `Track ${card.trackId}` : entry.cardId}
                      </span>
                      <span className="font-mono-tabular text-rose-700 dark:text-rose-400 font-semibold">
                        {entry.missCount}× {t('خطا', 'missed')}
                      </span>
                    </div>
                    <div className="text-[#173B59] dark:text-white font-medium line-clamp-2">
                      {card ? (uiLang === 'fa' ? card.promptFa : card.promptEn) : entry.cardId}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
 type="button"
 onClick={onOpenSkills}
 className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-[#173B59]/25 dark:border-[#64B5FF]/40 text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] hover:border-[#007AFF]/65 transition-colors cursor-pointer"
 >
            <span>{t('ورود به جلسه مرور SM-2 و رفع خطاها', 'Open SM-2 Review & Mistake Studio')}</span>
            <DirArrow className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </div>

      {/* 4. Software Proficiency Matrix (Paid + Free/FOSS Alternatives) */}
      <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
            <Laptop className="w-4 h-4 text-[#007AFF]" />
            <span>
              {t(
                'ماتریس پیشرفت نرم‌افزارهای مدیریت ساخت (تجاری + جایگزین آزاد/رایگان)',
                'Construction Software Proficiency Matrix (Commercial + Free/FOSS)'
              )}
            </span>
          </h3>
          <span className="text-xs text-[#647783] dark:text-[#94A8B6]">
            {t('ذخیره‌شده در مرورگر · مؤثر در امتیاز آمادگی شغلی (۲۰٪)', 'Saved locally · Feeds 20% of role readiness')}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {FAC10_SOFTWARE_TOOLS.map((tool) => {
            const currentLevel = snapshot.softwareProficiency[tool.id] ?? 0;
            return (
              <div
                key={tool.id}
                className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#122333]/60 p-3.5 space-y-2.5"
              >
                <div className="space-y-0.5">
                  <div className="text-[11px] font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                    {uiLang === 'fa' ? tool.categoryFa : tool.categoryEn}
                  </div>
                  <div className="text-sm font-bold text-[#173B59] dark:text-white">
                    {uiLang === 'fa' ? tool.nameFa : tool.nameEn}
                  </div>
                  <div className="text-xs text-[#4A6170] dark:text-[#94A8B6]">
                    {t('جایگزین رایگان:', 'Free alt:')}{' '}
                    {uiLang === 'fa' ? tool.freeAltFa : tool.freeAltEn}
                  </div>
                </div>

                <div
                  className="grid grid-cols-4 gap-1.5"
                  role="group"
                  aria-label={uiLang === 'fa' ? tool.nameFa : tool.nameEn}
                >
                  {SW_LEVEL_LABELS.map((item) => {
                    const active = currentLevel === item.level;
                    return (
                      <button
 key={item.level}
 type="button"
 aria-pressed={active}
 onClick={() => setFac10SoftwareProficiency(tool.id, item.level)}
 className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
 active
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'bg-white dark:bg-[#0B1722] text-[#4A6170] dark:text-[#94A8B6] border border-[#647783]/20 dark:border-[#243B4E] hover:border-[#007AFF]/65'
 }`}
 >
                        {uiLang === 'fa' ? item.fa : item.en}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. All-10-Role Career Readiness Comparison & Gap Action Plan */}
      <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[#007AFF]" />
            <span>
              {t(
                'مقایسه آمادگی هر ۱۰ مسیر شغلی و اقدام بعدی پیشنهادی',
                'All-10 Career Roles Readiness & Next Action Plan'
              )}
            </span>
          </h3>
          <span className="text-xs text-[#647783] dark:text-[#94A8B6]">
            {t('وزن واقعی: ۶۵٪ دروس + ۲۰٪ نرم‌افزار + ۱۵٪ نمونه‌کار', 'Weight: 65% Courses + 20% Software + 15% Portfolio')}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {rankedRoles.map(({ role, summary }) => {
            const isTarget = role.id === snapshot.activeRoleId;
            return (
              <div
                key={role.id}
                className={`rounded-xl border p-4 space-y-3 transition-colors ${
                  isTarget
                    ? 'border-[#173B59] dark:border-[#007AFF] bg-[#F2F8FF]/70 dark:bg-[#182633]'
                    : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#122333]/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#173B59] dark:text-white truncate">
                        {uiLang === 'fa' ? role.titleFa : role.titleEn}
                      </span>
                      {isTarget && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#173B59] dark:bg-[#0A84FF] text-white dark:text-[#0B1722] shrink-0">
                          {t('نقش هدف', 'Target')}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#647783] dark:text-[#94A8B6] flex flex-wrap gap-x-2.5 gap-y-0.5">
                      <span>
                        {t('دروس:', 'Courses:')}{' '}
                        <span dir="ltr" className="inline-block font-mono-tabular font-semibold">
                          {summary.coursesDone}/{summary.coursesTotal}
                        </span>
                      </span>
                      <span>
                        {t('نرم‌افزار:', 'Tools:')}{' '}
                        <span dir="ltr" className="inline-block font-mono-tabular font-semibold">
                          {summary.softwareScorePct}%
                        </span>
                      </span>
                      <span className={summary.portfolioReady ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : ''}>
                        {summary.portfolioReady
                          ? t('پورتفولیو آماده', 'Portfolio Ready')
                          : t('پورتفولیو ناقص', 'Portfolio Pending')}
                      </span>
                    </div>
                  </div>
                  <div
                    dir="ltr"
                    className="text-lg font-bold font-mono-tabular text-[#173B59] dark:text-[#64B5FF] shrink-0"
                  >
                    {summary.overallReadinessPct}%
                  </div>
                </div>

                <div className="h-1.5 w-full rounded-full bg-[#E6ECF0] dark:bg-[#1B2F42] overflow-hidden">
                  <div
                    className="h-full bg-[#173B59] dark:bg-[#0A84FF] transition-[width]"
                    style={{ width: `${summary.overallReadinessPct}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  {!isTarget ? (
                    <button
 type="button"
 onClick={() => saveFac10ActiveRoleId(role.id)}
 className="text-xs font-semibold text-[#4A6170] dark:text-[#94A8B6] hover:text-[#173B59] dark:hover:text-[#64B5FF] cursor-pointer"
 >
                      {t('تعیین به‌عنوان نقش هدف', 'Set as Target Role')}
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{t('مسیر فعال شما', 'Active Focus')}</span>
                    </span>
                  )}

                  {summary.nextMissingLessonId ? (
                    <button
 type="button"
 onClick={() => onOpenLesson(summary.nextMissingLessonId!)}
 className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#173B59] dark:bg-[#1F4E75] text-white dark:text-white text-xs font-semibold cursor-pointer"
 >
                      <Target className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {t('گام بعد:', 'Next:')}{' '}
                        <span dir="ltr" className="inline-block font-mono-tabular">
                          {summary.nextMissingModuleCode}
                        </span>
                      </span>
                    </button>
                  ) : (
                    <button
 type="button"
 onClick={onOpenPortfolio}
 className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold cursor-pointer"
 >
                      <FolderKanban className="w-3.5 h-3.5 shrink-0" />
                      <span>{t('نهایی‌سازی Portfolio', 'Finalize Portfolio')}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 6. 13-Track (A–M) & 6-Competency Compact Mastery Breakdown */}
      <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#007AFF]" />
            <span>{t('پیشرفت تفکیکی ۱۳ محور درسی (A تا M)', 'Per-Track Mastery Breakdown (Tracks A–M)')}</span>
          </h3>
          <span className="text-xs text-[#647783] dark:text-[#94A8B6]">
            {FAC10_COMPETENCIES.length} {t('خوشه شایستگی', 'competencies')} · {FAC10_TRACKS.length}{' '}
            {t('محور تخصصی', 'tracks')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {FAC10_TRACKS.map((tr) => {
            const tp = snapshot.trackProgress[tr.id];
            const pct = tp.total > 0 ? Math.round((tp.done / tp.total) * 100) : 0;
            return (
              <button
 key={tr.id}
 type="button"
 onClick={() => onFocusTrack(tr.id)}
 className="text-start rounded-lg border border-[#647783]/20 dark:border-[#243B4E] hover:border-[#007AFF]/65 bg-[#F4F6F8]/50 dark:bg-[#122333]/60 p-3 space-y-1.5 transition-colors cursor-pointer"
 >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#173B59] dark:text-white truncate">
                    <span dir="ltr" className="inline-block font-mono-tabular text-[#0066D6] dark:text-[#64B5FF] me-1">
                      {tr.id}
                    </span>
                    {uiLang === 'fa' ? tr.titleFa : tr.titleEn}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-semibold text-[#4A6170] dark:text-[#B9C8D3] shrink-0">
                    {tp.done}/{tp.total}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#E6ECF0] dark:bg-[#1B2F42] overflow-hidden">
                  <div
                    className="h-full bg-[#173B59] dark:bg-[#0A84FF] transition-[width]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
