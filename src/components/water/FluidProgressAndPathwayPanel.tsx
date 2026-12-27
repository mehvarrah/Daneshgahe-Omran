import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Compass,
  GraduationCap,
  Layers,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';
import {
  FLUID_CHAPTERS_14,
  FLUID_LEARNING_TRACKS,
  FLUID_PREREQ_REFRESHERS,
} from '../../data/fluids_course/curriculum_map';
import { computeFluidCourseProgress } from '../../data/fluids_course/lesson_template';
import type { FluidTrackId } from '../../data/fluids_course/types';
import {
  computeFluidMasteryDashboard,
  setFluidSelectedTrack,
  toggleFluidRefresherDone,
  type FluidAssessmentState,
} from '../../lib/fluids/fluid_assessment_engine';

export interface FluidProgressAndPathwayPanelProps {
  langMode: LangMode;
  assessmentState: FluidAssessmentState;
  completedChapterIds: string[];
  bookmarkedIds: string[];
  onAssessmentStateChange: (next: FluidAssessmentState) => void;
  onSelectTrack?: (trackId: FluidTrackId) => void;
  onJumpToChapter: (chapterNumber: number) => void;
  onOpenPracticeExams: () => void;
}

export const FluidProgressAndPathwayPanel: React.FC<FluidProgressAndPathwayPanelProps> = ({
  langMode,
  assessmentState,
  completedChapterIds,
  bookmarkedIds,
  onAssessmentStateChange,
  onSelectTrack,
  onJumpToChapter,
  onOpenPracticeExams,
}) => {
  const isFa = langMode !== 'en';
  const t = (fa: string, en: string) => (isFa ? fa : en);
  const ForwardArrow = isFa ? ArrowLeft : ArrowRight;

  const dashboard = useMemo(
    () =>
      computeFluidMasteryDashboard(
        assessmentState,
        FLUID_CHAPTERS_14,
        completedChapterIds,
        FLUID_PREREQ_REFRESHERS.length
      ),
    [assessmentState, completedChapterIds]
  );

  const chapterProgress = useMemo(
    () => computeFluidCourseProgress(FLUID_CHAPTERS_14, completedChapterIds),
    [completedChapterIds]
  );

  const bookmarkedChapters = useMemo(
    () => FLUID_CHAPTERS_14.filter((ch) => bookmarkedIds.includes(ch.id)),
    [bookmarkedIds]
  );

  const diagAttempt = assessmentState.examAttempts.diag_prereq;

  const handleTrackPick = (trackId: FluidTrackId) => {
    const next = setFluidSelectedTrack(trackId);
    onAssessmentStateChange(next);
    onSelectTrack?.(trackId);
  };

  const handleToggleRefresher = (refId: string) => {
    const next = toggleFluidRefresherDone(refId);
    onAssessmentStateChange(next);
  };

  return (
    <div className="space-y-6">
      {/* Top 4-Column Tabular KPI Strip (Single Elevation) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722]/65 p-3.5">
          <div className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
            {t('آمادگی کل دوره CE-801', 'Overall CE-801 Readiness')}
          </div>
          <div dir="ltr" className="mt-1 text-xl font-bold font-mono-tabular text-[#007AFF] text-start">
            {dashboard.overallReadinessPct}%
          </div>
          <div className="mt-0.5 text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
            {t('ترکیب فصول، مسائل و آزمون‌ها', 'Chapters + Problems + Exams')}
          </div>
        </div>

        <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722]/65 p-3.5">
          <div className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
            {t('فصول مطالعه و ثبت‌شده', 'Chapters Completed')}
          </div>
          <div dir="ltr" className="mt-1 text-xl font-bold font-mono-tabular text-[#173B59] dark:text-white text-start">
            {dashboard.chaptersCompleted}/{dashboard.chaptersTotal}
          </div>
          <div className="mt-0.5 text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
            {t(`فصل پیشنهادی بعدی: ${chapterProgress.nextRecommendedChapter?.number ?? 'تکمیل'}`, `Next: Ch. ${chapterProgress.nextRecommendedChapter?.number ?? 'Done'}`)}
          </div>
        </div>

        <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722]/65 p-3.5">
          <div className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
            {t('مسائل حل‌شده بانک SI', 'SI Problems Solved')}
          </div>
          <div dir="ltr" className="mt-1 text-xl font-bold font-mono-tabular text-[#173B59] dark:text-white text-start">
            {dashboard.problemsSolved}/{dashboard.problemsTotal}
          </div>
          <div className="mt-0.5 text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
            {t('۵ دسته مفهومی تا کاربردی عمران', '5 Civil Problem Categories')}
          </div>
        </div>

        <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722]/65 p-3.5">
          <div className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
            {t('میانگین آزمون‌های خودسنجی', 'Self-Exam Average')}
          </div>
          <div dir="ltr" className="mt-1 text-xl font-bold font-mono-tabular text-[#173B59] dark:text-white text-start">
            {dashboard.avgExamPct !== null ? `${dashboard.avgExamPct}%` : '—'}
          </div>
          <div className="mt-0.5 text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
            {t(
              `${dashboard.examsCompleted} از ${dashboard.examsTotal} آزمون انجام‌شده`,
              `${dashboard.examsCompleted}/${dashboard.examsTotal} exams completed`
            )}
          </div>
        </div>
      </div>

      {/* Resume Study + Weak Topics Alert Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/45 dark:bg-[#0B1722]/55 p-4 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-[#007AFF] shrink-0" />
              <span>{t('ادامه مطالعه از آخرین محل', 'Continue From Your Next Milestone')}</span>
            </div>
            <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
              {chapterProgress.nextRecommendedChapter
                ? t(
                    `فصل پیشنهادی بعدی بر اساس پیش‌نیازها: فصل ${chapterProgress.nextRecommendedChapter.number} — ${chapterProgress.nextRecommendedChapter.titleFa}`,
                    `Next prereq-ready chapter: Ch. ${chapterProgress.nextRecommendedChapter.number} — ${chapterProgress.nextRecommendedChapter.titleEn}`
                  )
                : t(
                    'تبریک! هر ۱۴ فصل دوره مکانیک سیالات را به‌عنوان مطالعه‌شده ثبت کرده‌اید.',
                    'All 14 Fluid Mechanics chapters are marked complete.'
                  )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t uni-divider">
            {chapterProgress.nextRecommendedChapter && (
              <button
                type="button"
                onClick={() => onJumpToChapter(chapterProgress.nextRecommendedChapter!.number)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#007AFF] text-white hover:bg-[#0066D6] whitespace-nowrap"
              >
                <span>{t(`رفتن به فصل ${chapterProgress.nextRecommendedChapter.number}`, `Open Ch. ${chapterProgress.nextRecommendedChapter.number}`)}</span>
                <ForwardArrow className="w-3.5 h-3.5 shrink-0" />
              </button>
            )}
            <button
              type="button"
              onClick={onOpenPracticeExams}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007AFF] hover:underline whitespace-nowrap"
            >
              <span>{t('شروع آزمون تعیین سطح / تمرین‌ها', 'Open Diagnostic & Practice')}</span>
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/45 dark:bg-[#0B1722]/55 p-4 space-y-2">
          <div className="text-xs font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
            {dashboard.weakChapterNumbers.length > 0 ? (
              <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" />
            ) : (
              <Bookmark className="w-4 h-4 text-[#007AFF] shrink-0" />
            )}
            <span>
              {dashboard.weakChapterNumbers.length > 0
                ? t('فصول نیازمند مرور (بر اساس کارنامه آزمون)', 'Chapters Flagged for Review (From Exam Results)')
                : t('فصول نشان‌شده شما (Bookmarks)', 'Your Bookmarked Chapters')}
            </span>
          </div>

          {dashboard.weakChapterNumbers.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {dashboard.weakChapterNumbers.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => onJumpToChapter(num)}
                  className="px-2.5 py-1.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/30 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:border-amber-500 whitespace-nowrap"
                >
                  {t(`مرور فصل ${num}`, `Review Ch. ${num}`)}
                </button>
              ))}
            </div>
          ) : bookmarkedChapters.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {bookmarkedChapters.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onJumpToChapter(ch.number)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#0D1C2A] text-xs font-semibold text-[#173B59] dark:text-white hover:border-[#007AFF] whitespace-nowrap"
                >
                  {t(`فصل ${ch.number}: ${ch.titleFa}`, `Ch. ${ch.number}: ${ch.titleEn}`)}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#4A6170] dark:text-[#9CB0BF] leading-relaxed">
              {t(
                'هنوز فصلی نشان‌گذاری نشده یا نقطه ضعفی ثبت نشده است. آزمون تعیین سطح را حل کنید یا فصول مهم را نشان‌گذاری نمایید.',
                'No bookmarks or weak chapters logged yet. Take the diagnostic quiz or bookmark key chapters.'
              )}
            </p>
          )}
        </div>
      </div>

      {/* 3 Learning Tracks Selector (Strictly Separating Core vs Extended) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[#007AFF] shrink-0" />
            <span>{t('انتخاب مسیر یادگیری (تفکیک هسته الزامی از مسیر تکمیلی)', 'Choose Your Learning Track (Core vs. Extended)')}</span>
          </h4>
          {diagAttempt && (
            <span className="text-xs text-[#4A6170] dark:text-[#9CB0BF]">
              {t(
                `پیشنهاد آزمون تعیین سطح (${diagAttempt.pct}%): ${FLUID_LEARNING_TRACKS.find((tr) => tr.id === diagAttempt.recommendedTrackId)?.titleFa ?? ''}`,
                `Diagnostic (${diagAttempt.pct}%) suggests: ${diagAttempt.recommendedTrackId}`
              )}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {FLUID_LEARNING_TRACKS.map((tr) => {
            const active = assessmentState.selectedTrackId === tr.id;
            return (
              <button
                key={tr.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleTrackPick(tr.id)}
                className={`text-start rounded-xl border p-4 space-y-2 transition-colors ${
                  active
                    ? 'border-[#007AFF] bg-[#007AFF]/8 dark:bg-[#007AFF]/15'
                    : 'border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722]/55 hover:border-[#007AFF]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#173B59] dark:text-white">
                    {t(tr.titleFa, tr.titleEn)}
                  </span>
                  {active && (
                    <span className="text-[11px] font-semibold text-[#007AFF] whitespace-nowrap shrink-0">
                      {t('مسیر فعال', 'Active')}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                  {t(tr.audienceFa, tr.audienceEn)}
                </p>
                <div className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF] pt-1 border-t uni-divider">
                  {t(tr.guidanceFa, tr.guidanceEn)}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Prerequisite Math & Physics Refresher Checklist */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
            {t('چک‌لیست مرور پیش‌نیازهای ریاضی، فیزیک و واحدهای SI', 'Math, Physics & SI Prerequisite Refresher Checklist')}
          </h4>
          <span className="text-xs font-mono-tabular text-[#4A6170] dark:text-[#9CB0BF]">
            {dashboard.refreshersCompleted}/{dashboard.refreshersTotal}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {FLUID_PREREQ_REFRESHERS.map((ref) => {
            const done = assessmentState.completedRefresherIds.includes(ref.id);
            return (
              <div
                key={ref.id}
                className={`rounded-xl border p-3.5 space-y-2 ${
                  done
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/35 dark:bg-emerald-950/20'
                    : 'border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722]/55'
                }`}
              >
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => handleToggleRefresher(ref.id)}
                    className="mt-0.5 w-4 h-4 rounded accent-[#007AFF] shrink-0"
                  />
                  <span className="text-xs font-bold text-[#173B59] dark:text-white leading-snug">
                    <RichMathText text={t(ref.titleFa, ref.titleEn)} />
                  </span>
                </label>
                <p className="text-[11px] text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                  <RichMathText text={t(ref.whyItMattersFa, ref.whyItMattersEn)} />
                </p>
                <div className="py-1 overflow-x-auto" dir="ltr">
                  <TextbookMath expr={ref.keyRelationLatex} displayMode={false} />
                </div>
                <p className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF] leading-relaxed">
                  <RichMathText text={t(ref.quickCheckFa, ref.quickCheckEn)} />
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 9 Official Success Criteria Mastery Matrix */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 text-[#007AFF] shrink-0" />
            <span>
              {t(
                'ماتریس ۹ شایستگی نهایی موفقیت در مکانیک سیالات عمران',
                '9 Official Civil Engineering Fluid Mechanics Mastery Competencies'
              )}
            </span>
          </h4>
          <span className="text-xs text-[#4A6170] dark:text-[#9CB0BF]">
            {t('محاسبه‌شده از فصول + مسائل + آزمون‌ها', 'Derived from Chapters + Problems + Exams')}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {dashboard.competencies.map((comp) => (
            <div
              key={comp.id}
              className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/45 dark:bg-[#0B1722]/55 p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
                  <span className="font-mono-tabular font-semibold text-[#007AFF]">
                    {t(`شایستگی ${comp.number}`, `Outcome ${comp.number}`)} · {t(`فصل ${comp.chapterNumbers.join('، ')}`, `Ch. ${comp.chapterNumbers.join(', ')}`)}
                  </span>
                  <span
                    className={`font-semibold inline-flex items-center gap-1 ${
                      comp.status === 'mastered'
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : comp.status === 'in_progress'
                          ? 'text-[#007AFF]'
                          : 'text-[#647783]'
                    }`}
                  >
                    {comp.status === 'mastered' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                    <span>
                      {comp.status === 'mastered'
                        ? t('تسلط', 'Mastered')
                        : comp.status === 'in_progress'
                          ? t('در حال پیشرفت', 'In Progress')
                          : t('شروع‌نشده', 'Not Started')}
                    </span>
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#173B59] dark:text-white leading-snug">
                  {t(comp.titleFa, comp.titleEn)}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[#4A6170] dark:text-[#9CB0BF]">
                  <span>{comp.masteryPct}%</span>
                  <button
                    type="button"
                    onClick={() => onJumpToChapter(comp.chapterNumbers[0])}
                    className="text-[#007AFF] font-semibold hover:underline"
                  >
                    {t('مطالعه فصل', 'Study Chapter')}
                  </button>
                </div>
                <div
                  className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
                  role="progressbar"
                  aria-valuenow={comp.masteryPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={t(comp.titleFa, comp.titleEn)}
                >
                  <div
                    className={`h-full rounded-full transition-[width] duration-300 ${
                      comp.status === 'mastered' ? 'bg-emerald-600' : 'bg-[#007AFF]'
                    }`}
                    style={{ width: `${comp.masteryPct}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
