import React, { useEffect, useMemo, useState } from 'react';
import { balanceBilingualQuiz } from '../../lib/learning/quiz_options';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clapperboard,
  Compass,
  ExternalLink,
  FlaskConical,
  GraduationCap,
  Layers,
  Library,
  Link2,
  Play,
  RotateCcw,
  Search,
  Sigma,
  Sparkles,
  Target,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  getBalancedLgTwoColSpan,
  getBalancedMd2Lg3Span,
  getBalancedTwoColSpan,
  UniversityFilterStrip,
  UniversityHubHeader,
  UniversityHubShell,
  UniversityTabBar,
} from '../ui/UniversityUiPrimitives';
import { UniversityGlassButton } from '../university-glass';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';
import { MathCalculusLab, type MathCalculusLabTab } from './MathCalculusLab';
import { MathLinearAlgebraLab, type MathLinearAlgebraLabTab } from './MathLinearAlgebraLab';
import { MathOdeFourierLab, type MathOdeFourierLabTab } from './MathOdeFourierLab';
import { MathNumericalLab, type MathNumericalLabTab } from './MathNumericalLab';
import { MathStatsLab, type MathStatsLabTab } from './MathStatsLab';
import { MathOptimizationLab, type MathOptimizationLabTab } from './MathOptimizationLab';
import { MathCivilModelingLab, type MathCivilModelingLabTab } from './MathCivilModelingLab';
import { KonkoorMathStudio } from './KonkoorMathStudio';
import {
  KONKOOR_ARSHAD_MATH_IDS,
  KONKOOR_ARSHAD_MATH_SET,
  LESSON_ID_TO_KONKOOR_SCENE,
  type KonkoorVisualSceneId,
} from '../../lib/math/konkoor_visual_engine';
import type { StandardUniversityLesson } from '../../data/university_lessons_types';
import {
  FAC12_BIBLIOGRAPHY,
  FAC12_COURSES,
  FAC12_PLACEMENT_QUIZ,
  FAC12_QUICK_FORMULAS,
  FAC12_SYMBOLS_GLOSSARY,
  FAC12_TRACKS,
  FAC12_VIRTUAL_LABS,
  evaluateMathPlacement,
  getRecommendedNextMathCourse,
  searchMathCurriculum,
  type MathCourseNode,
  type MathTrackId,
} from '../../data/faculties/fac12/fac12_core_curriculum';

// Shuffled for display; answers are stored as authored indices via optionOrder
// so evaluateMathPlacement and previously saved answers stay valid.
const PLACEMENT_QUIZ = balanceBilingualQuiz(FAC12_PLACEMENT_QUIZ);
import {
  STUDY_PROGRESS_EVENT,
  readCompletedLessonIds,
  readMathMasteryState,
  saveMathPlacementResult,
  type MathMasteryState,
} from '../../lib/learning/study_progress';

interface MathCoreHubProps {
  langMode: LangMode;
  lessonsMap: Record<string, StandardUniversityLesson>;
  onOpenLesson: (lessonId: string) => void;
  onOpenCrossFacultyLesson?: (facultyId: string, lessonId: string) => void;
}

type HubTab = 'konkoor_visuals' | 'roadmap' | 'placement' | 'reference' | 'labs' | 'bibliography';

export const MathCoreHub: React.FC<MathCoreHubProps> = ({
  langMode,
  lessonsMap,
  onOpenLesson,
  onOpenCrossFacultyLesson,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';

  const [activeTab, setActiveTab] = useState<HubTab>('konkoor_visuals');
  const [selectedVisualScene, setSelectedVisualScene] = useState<KonkoorVisualSceneId>('vec_dot_projection');
  const [selectedTrack, setSelectedTrack] = useState<'ALL' | 'KONKOOR' | MathTrackId>('KONKOOR');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [completedIds, setCompletedIds] = useState<string[]>(() => readCompletedLessonIds());
  const [mastery, setMastery] = useState<MathMasteryState>(() => readMathMasteryState());
  const [placementAnswers, setPlacementAnswers] = useState<Record<string, number>>(
    () => readMathMasteryState().placementAnswers || {}
  );
  const [placementSubmitted, setPlacementSubmitted] = useState<boolean>(
    () => Boolean(readMathMasteryState().placementEvaluatedAt)
  );
  const [bibFilter, setBibFilter] = useState<'all' | 'free' | 'commercial'>('all');
  const [activeLab, setActiveLab] = useState<
    | { kind: 'calc'; tab: MathCalculusLabTab }
    | { kind: 'linalg'; tab: MathLinearAlgebraLabTab }
    | { kind: 'ode_fourier'; tab: MathOdeFourierLabTab }
    | { kind: 'numerical'; tab: MathNumericalLabTab }
    | { kind: 'stats'; tab: MathStatsLabTab }
    | { kind: 'opt'; tab: MathOptimizationLabTab }
    | { kind: 'civil_model'; tab: MathCivilModelingLabTab }
  >({ kind: 'civil_model', tab: 'beam_modeling' });

  useEffect(() => {
    const sync = () => {
      setCompletedIds(readCompletedLessonIds());
      setMastery(readMathMasteryState());
    };
    sync();
    if (typeof window !== 'undefined') {
      window.addEventListener(STUDY_PROGRESS_EVENT, sync);
      return () => window.removeEventListener(STUDY_PROGRESS_EVENT, sync);
    }
    return undefined;
  }, []);

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const availableLessonIds = useMemo(() => new Set(Object.keys(lessonsMap)), [lessonsMap]);
  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  const completedMathCount = useMemo(
    () => FAC12_COURSES.filter((c) => completedSet.has(c.id)).length,
    [completedSet]
  );
  const publishedMathCount = useMemo(
    () => FAC12_COURSES.filter((c) => availableLessonIds.has(c.id)).length,
    [availableLessonIds]
  );
  const progressPercent = Math.round((completedMathCount / FAC12_COURSES.length) * 100);

  const recommendedNext = useMemo(
    () =>
      getRecommendedNextMathCourse(
        completedIds,
        availableLessonIds,
        mastery.recommendedTrackId
      ),
    [completedIds, availableLessonIds, mastery.recommendedTrackId]
  );

  const searchResult = useMemo(() => searchMathCurriculum(searchQuery), [searchQuery]);

  const visibleCourses = useMemo(() => {
    const base = searchResult.courses;
    if (selectedTrack === 'ALL') return base;
    if (selectedTrack === 'KONKOOR') {
      return base.filter((c) => KONKOOR_ARSHAD_MATH_SET.has(c.id));
    }
    return base.filter((c) => c.trackId === selectedTrack);
  }, [searchResult.courses, selectedTrack]);

  const handleOpenVisualForLesson = (lessonId: string) => {
    const mapped = LESSON_ID_TO_KONKOOR_SCENE[lessonId];
    if (mapped) {
      setSelectedVisualScene(mapped);
    }
    setActiveTab('konkoor_visuals');
  };

  const placementEvaluation = useMemo(
    () => evaluateMathPlacement(placementAnswers),
    [placementAnswers]
  );

  const filteredBibliography = useMemo(() => {
    return FAC12_BIBLIOGRAPHY.filter((entry) => {
      if (bibFilter === 'free') return entry.accessType === 'Official Free / Open Access';
      if (bibFilter === 'commercial') return entry.accessType !== 'Official Free / Open Access';
      return true;
    });
  }, [bibFilter]);

  const handleSubmitPlacement = () => {
    const res = evaluateMathPlacement(placementAnswers);
    saveMathPlacementResult({
      answers: placementAnswers,
      score: res.score,
      total: res.total,
      recommendedTrackId: res.recommendedTrackId,
      remedialCourseIds: res.remedialCourseIds,
    });
    setPlacementSubmitted(true);
    setMastery(readMathMasteryState());
  };

  const handleResetPlacement = () => {
    setPlacementAnswers({});
    setPlacementSubmitted(false);
  };

  const getCourseBadge = (course: MathCourseNode) => {
    if (completedSet.has(course.id)) {
      return {
        labelFa: 'تکمیل‌شده',
        labelEn: 'Completed',
        cls: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
      };
    }
    if (availableLessonIds.has(course.id)) {
      return {
        labelFa: 'آماده مطالعه',
        labelEn: 'Ready',
        cls: 'bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800',
      };
    }
    return {
      labelFa: `فاز ${course.targetPhase} · طراحی‌نشده`,
      labelEn: `Phase ${course.targetPhase} · Planned`,
      cls: 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    };
  };

  return (
    <UniversityHubShell id="fac12-core-hub" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Unified Academic Header */}
      <UniversityHubHeader
        code="MATH-000"
        kickerLabel={t(
          'مرکز مرجع ریاضیات دانشگاه عمران · ۱۱ مسیر (A تا K) · ۱۱۷ سرفصل',
          'Central Mathematics Hub · 11 Tracks (A–K) · 117 Topics'
        )}
        title={t(
          'دانشکده ریاضیات و محاسبات مهندسی عمران',
          'Faculty of Mathematics & Computational Civil Engineering'
        )}
        description={t(
          'آموزش از سطح کاملاً مبتدی تا مقطع کارشناسی ارشد عمران با اصل محوری «هر مفهوم ریاضی دقیقاً کجای مهندسی عمران به کار می‌رود؟» و پیوند مستقیم به تمام ۱۱ دانشکده تخصصی بدون تکرار محتوا.',
          'From zero-prerequisite foundations to graduate computational civil engineering, connecting every mathematical concept directly to real civil engineering disciplines without duplicating content.'
        )}
        sideSlot={
          <div className="uni-inset p-4 w-full lg:min-w-[260px] space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3]">
              <span>{t('پیشرفت دانشکده', 'Faculty Progress')}</span>
              <span className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">
                {completedMathCount} / {FAC12_COURSES.length} ({progressPercent}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#E8EEF2] dark:bg-[#1E3549] overflow-hidden">
              <div
                className="h-full bg-[#007AFF] transition-[width] duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#647783] dark:text-[#94A8B6]">
              <span>
                {t(`دروس منتشرشده: ${publishedMathCount}`, `Published lessons: ${publishedMathCount}`)}
              </span>
              <span>
                {t(
                  `${FAC12_VIRTUAL_LABS.filter((l) => l.status === 'active').length} از ۱۵ آزمایشگاه فعال`,
                  `${FAC12_VIRTUAL_LABS.filter((l) => l.status === 'active').length} / 15 Labs Active`
                )}
              </span>
            </div>
          </div>
        }
      />

      {/* Recommended Next Course Banner */}
      <div className="rounded-xl bg-[#F2F6FA] dark:bg-[#16293B] border border-[#173B59]/18 dark:border-[#243B4E] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF]">
            <Target className="w-3.5 h-3.5 text-[#007AFF]" />
            <span>{t('پیشنهاد هوشمند درس بعدی شما', 'Recommended Next Step')}</span>
          </div>
          <div className="text-sm font-bold text-[#173B59] dark:text-white">
            <span className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF] me-2">
              {recommendedNext.code}
            </span>
            {uiLang === 'fa' ? recommendedNext.titleFa : recommendedNext.titleEn}
          </div>
          <p className="uni-muted">
            {mastery.recommendedTrackId
              ? t(
                  `بر اساس آزمون تعیین سطح شما (مسیر پیشنهادی: ${mastery.recommendedTrackId}).`,
                  `Based on your placement diagnostic (recommended track: ${mastery.recommendedTrackId}).`
                )
              : t(
                  'برای دریافت مسیر شخصی‌سازی‌شده و تشخیص پیش‌نیازها، آزمون ورودی ۵سؤالی را انجام دهید.',
                  'Take the 5-question placement quiz to receive a personalized starting track.'
                )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {availableLessonIds.has(recommendedNext.id) ? (
            <UniversityGlassButton
 size="md"
 material="tinted"
 onClick={() => onOpenLesson(recommendedNext.id)}
 className="bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0284C7] dark:hover:bg-[#0369A1]"
 >
              <span>{t('شروع درس', 'Start Lesson')}</span>
              {isRtl ? <ArrowLeft className="w-3.5 h-3.5 text-white" /> : <ArrowRight className="w-3.5 h-3.5 text-white" />}
            </UniversityGlassButton>
          ) : (
            <UniversityGlassButton
 size="md"
 material="clear"
 tint={0.35}
 onClick={() => {
 setActiveTab('roadmap');
 setSelectedTrack(recommendedNext.trackId);
 }}
 >
              {t(`مشاهده مسیر ${recommendedNext.trackId} (فاز ${recommendedNext.targetPhase})`, `View Track ${recommendedNext.trackId} (Phase ${recommendedNext.targetPhase})`)}
            </UniversityGlassButton>
          )}
          <UniversityGlassButton
 size="md"
 material="tinted"
 onClick={() => setActiveTab('placement')}
 className="bg-[#173B59] hover:bg-[#1F4E75] text-white font-bold"
 >
            {t('آزمون تعیین سطح', 'Placement Quiz')}
          </UniversityGlassButton>
        </div>
      </div>

      {/* Unified Search + Single-Row Scrollable Navigation Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="w-4 h-4 text-[#647783] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t(
              'جست‌وجوی درس، فرمول، نماد یا کاربرد عمران...',
              'Search courses, formulas, symbols, or civil apps...'
            )}
            className="w-full min-h-[44px] ps-9 pe-3 py-2 rounded-xl text-xs sm:text-sm bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/25 dark:border-[#243B4E] text-[#1A242D] dark:text-[#E6EDF3] focus:outline-none focus:border-[#007AFF]"
          />
        </div>

        <UniversityTabBar
          idPrefix="fac12-tab"
          ariaLabel={t('بخش‌های دانشکده ریاضیات', 'Mathematics Faculty Sections')}
          isRtl={isRtl}
          activeId={activeTab}
          onChange={setActiveTab}
          tabs={[
            {
              id: 'konkoor_visuals',
              label: uiLang === 'fa' ? 'انیمیشن‌های کنکور' : 'Exam Visuals',
              icon: <Clapperboard className="w-4 h-4 shrink-0" />,
            },
            { id: 'roadmap', label: uiLang === 'fa' ? 'نقشه راه' : '11 Tracks', icon: <Layers className="w-4 h-4 shrink-0" /> },
            { id: 'placement', label: uiLang === 'fa' ? 'آزمون ورودی' : 'Placement', icon: <GraduationCap className="w-4 h-4 shrink-0" /> },
            { id: 'reference', label: uiLang === 'fa' ? 'فرمول‌نامه' : 'Formulas', icon: <Sigma className="w-4 h-4 shrink-0" /> },
            { id: 'labs', label: uiLang === 'fa' ? '۱۵ آزمایشگاه' : '15 Labs', icon: <FlaskConical className="w-4 h-4 shrink-0" /> },
            { id: 'bibliography', label: uiLang === 'fa' ? 'منابع' : 'Sources', icon: <Library className="w-4 h-4 shrink-0" /> },
          ]}
        />
      </div>

      {/* ================================================================= */}
      {/* TAB 0: KONKOOR ARSHAD INTERACTIVE VISUAL MATH CINEMA (16 SCENES)  */}
      {/* ================================================================= */}
      {activeTab === 'konkoor_visuals' && (
        <KonkoorMathStudio
          langMode={langMode}
          initialSceneId={selectedVisualScene}
          searchQuery={searchQuery}
          onOpenLesson={onOpenLesson}
        />
      )}

      {/* ================================================================= */}
      {/* TAB 1: 11-TRACK CURRICULUM ROADMAP (A–K) + KONKOOR FILTER         */}
      {/* ================================================================= */}
      {activeTab === 'roadmap' && (
        <div className="space-y-5">
          {/* Single-Row Scrollable Track Filter Bar */}
          <UniversityFilterStrip
            activeId={selectedTrack}
            onChange={(id) => setSelectedTrack(id as typeof selectedTrack)}
            options={[
              {
                id: 'KONKOOR',
                label: t(
                  `دروس کنکور ارشد (${KONKOOR_ARSHAD_MATH_IDS.length} درس)`,
                  `Master's Exam Math (${KONKOOR_ARSHAD_MATH_IDS.length})`
                ),
              },
              { id: 'ALL', label: t(`همه مسیرها (${FAC12_COURSES.length} درس)`, `All Tracks (${FAC12_COURSES.length})`) },
              ...FAC12_TRACKS.map((tr) => ({
                id: tr.id,
                label: uiLang === 'fa' ? `مسیر ${tr.id}` : `Track ${tr.id}`,
              })),
            ]}
          />

          {selectedTrack === 'KONKOOR' && (
            <div className="rounded-xl bg-[#0B192C] text-white border border-[#1E3A5F] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-bold text-[#38BDF8]">
                  {t(
                    'سرفصل رسمی ریاضیات کنکور کارشناسی ارشد عمران (کد ۱۲۶۴ · ۳۰ تست)',
                    'Official Civil Master’s Entrance Exam Math Syllabus (Code 1264)'
                  )}
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {t(
                    'این ۲۳ درس دقیقاً چهار ستون ریاضی کنکور ارشد (بردارها و ریاضی ۱، ریاضی ۲، معادلات دیفرانسیل و ریاضیات مهندسی) را پوشش می‌دهند و درون هر درس نمودار انیمیشنی تعاملی فعال شده است.',
                    'These 23 lessons cover all 4 Master’s Exam math pillars (Vectors & Calc I, Calc II, ODEs, and Engineering Math), each upgraded with live interactive visual proofs inside the lesson.'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('konkoor_visuals')}
                className="shrink-0 min-h-[40px] px-4 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Clapperboard className="w-4 h-4" />
                <span>{t('ورود به استودیو انیمیشن‌ها', 'Open Visual Cinema')}</span>
              </button>
            </div>
          )}

          {/* Active Track Summary Banner */}
          {selectedTrack !== 'ALL' && selectedTrack !== 'KONKOOR' && (
            <div className="uni-inset p-4 space-y-1.5">
              {(() => {
                const tr = FAC12_TRACKS.find((x) => x.id === selectedTrack);
                if (!tr) return null;
                return (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-bold text-[#173B59] dark:text-white">
                        {uiLang === 'fa' ? tr.titleFa : tr.titleEn}
                      </h3>
                      <span className="text-[11px] font-mono-tabular px-2.5 py-0.5 rounded-md bg-[#007AFF]/15 text-[#0066D6] dark:text-[#64B5FF] font-semibold">
                        {t(
                          `${tr.topicCount} سرفصل · فاز اجرایی ${tr.targetPhase}`,
                          `${tr.topicCount} topics · Target Phase ${tr.targetPhase}`
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {uiLang === 'fa' ? tr.subtitleFa : tr.subtitleEn}
                    </p>
                    {tr.prereqTracks.length > 0 && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t('مسیرهای پیش‌نیاز: ', 'Prerequisite tracks: ')}
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {tr.prereqTracks.join('، ')}
                        </span>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          )}

          {/* Courses Grid */}
          {visibleCourses.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t('هیچ درسی با عبارت جست‌وجوشده پیدا نشد.', 'No courses matched your search query.')}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleCourses.map((course, idx) => {
                const badge = getCourseBadge(course);
                const isPublished = availableLessonIds.has(course.id);
                const isKonkoorCourse = KONKOOR_ARSHAD_MATH_SET.has(course.id);
                const hasVisualScene = Boolean(LESSON_ID_TO_KONKOOR_SCENE[course.id]);
                return (
                  <article
                    key={course.id}
                    className={`rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0B1722]/90 p-4 flex flex-col justify-between gap-3.5 ${getBalancedTwoColSpan(idx, visibleCourses.length)}`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                            {course.code}
                          </span>
                          {isKonkoorCourse && (
                            <>
                              <span aria-hidden="true" className="text-slate-400">·</span>
                              <span className="text-[11px] font-bold text-[#0284C7] dark:text-[#38BDF8]">
                                {t('مبحث کنکور ارشد', 'Master’s Exam')}
                              </span>
                            </>
                          )}
                        </div>
                        <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          {uiLang === 'fa' ? badge.labelFa : badge.labelEn}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-[#173B59] dark:text-white leading-snug">
                        {uiLang === 'fa' ? course.titleFa : course.titleEn}
                      </h4>

                      <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                        <div className="font-semibold text-slate-700 dark:text-slate-200">
                          {t('سرفصل‌های تحت پوشش:', 'Covered topics:')}
                        </div>
                        <ul className="list-disc ps-4 space-y-0.5">
                          {(uiLang === 'fa' ? course.coveredTopicsFa : course.coveredTopicsEn).map(
                            (topic, i) => (
                              <li key={i}>{topic}</li>
                            )
                          )}
                        </ul>
                      </div>

                      <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200/70 dark:border-slate-800 p-2.5 space-y-1">
                        <div className="text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF] flex items-center gap-1">
                          <Compass className="w-3.5 h-3.5 text-[#007AFF]" />
                          <span>
                            {t('این مبحث کجای عمران به کار می‌رود؟', 'Where is this used in Civil Engineering?')}
                          </span>
                        </div>
                        {(uiLang === 'fa'
                          ? course.civilApplicationsFa
                          : course.civilApplicationsEn
                        ).map((app, i) => (
                          <p
                            key={i}
                            className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed"
                          >
                            <RichMathText text={app} />
                          </p>
                        ))}
                      </div>
                    </div>

                    {/* Footer: Cross-faculty links + Lesson Action */}
                    <div className="space-y-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                      {course.crossFacultyTargets.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                            <Link2 className="w-3 h-3" />
                            {t('کاربرد در دانشگاه عمران:', 'University links:')}
                          </span>
                          {course.crossFacultyTargets.map((lnk, idx) => {
                            const canJump =
                              !lnk.pendingInTarget &&
                              Boolean(lnk.lessonId) &&
                              Boolean(onOpenCrossFacultyLesson) &&
                              availableLessonIds.has(lnk.lessonId || '');
                            if (canJump && lnk.lessonId && onOpenCrossFacultyLesson) {
                              return (
                                <button
 key={idx}
 type="button"
 onClick={() => onOpenCrossFacultyLesson(lnk.facultyId, lnk.lessonId!)}
 className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-white dark:bg-[#122333] border border-[#173B59]/20 dark:border-slate-700 text-[#173B59] dark:text-[#7DB4DD] hover:border-[#007AFF]/65 cursor-pointer transition-colors"
 >
                                  {uiLang === 'fa' ? lnk.labelFa : lnk.labelEn}
                                </button>
                              );
                            }
                            return (
                              <span
                                key={idx}
                                className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                              >
                                {uiLang === 'fa' ? lnk.labelFa : lnk.labelEn}{' '}
                                {t('(در انتظار تکمیل)', '(Pending)')}
                              </span>
                            );
                          })}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {course.prerequisites.length > 0
                            ? t(
                                `پیش‌نیاز: ${course.prerequisites.join('، ')}`,
                                `Prereq: ${course.prerequisites.join(', ')}`
                              )
                            : t('شروع بدون پیش‌نیاز', 'Zero prerequisites')}
                        </span>

                        <div className="flex flex-wrap items-center gap-2">
                          {hasVisualScene && (
                            <button
                              type="button"
                              onClick={() => handleOpenVisualForLesson(course.id)}
                              className="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold border border-[#0284C7]/40 bg-[#EFF7FF] dark:bg-[#0F2438] text-[#0B4F9C] dark:text-[#38BDF8] hover:border-[#0284C7] inline-flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>{t('انیمیشن شهودی', 'Visual Proof')}</span>
                            </button>
                          )}

                          {isPublished ? (
                            <button
                              type="button"
                              onClick={() => onOpenLesson(course.id)}
                              className="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold bg-[#173B59] hover:bg-[#1F4E75] text-white inline-flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>{t('ورود به درس', 'Open Lesson')}</span>
                            </button>
                          ) : (
                            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              {t(`برنامه‌ریزی‌شده برای فاز ${course.targetPhase}`, `Scheduled Phase ${course.targetPhase}`)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: ENTRY DIAGNOSTIC PLACEMENT QUIZ                            */}
      {/* ================================================================= */}
      {activeTab === 'placement' && (
        <div className="space-y-5">
          <div className="rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-[#647783]/22 dark:border-[#243B4E] p-4 space-y-1.5">
            <h3 className="text-sm sm:text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[#007AFF]" />
              <span>
                {t(
                  'آزمون ورودی سنجش پیش‌نیاز (۵ سؤال کلیدی از واحدها تا معادلات دیفرانسیل)',
                  'Entry Prerequisite Diagnostic (5 Key Questions)'
                )}
              </span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {t(
                'این آزمون هیچ نمره منفی ندارد؛ هدف آن تشخیص دقیق نقطه شروع مناسب شما و پیشنهاد دروس جبرانی در صورت نیاز است.',
                'No penalty—this check identifies your ideal starting track and suggests targeted remedial lessons if needed.'
              )}
            </p>
          </div>

          <div className="space-y-4">
            {PLACEMENT_QUIZ.map((q, qIdx) => {
              const picked = placementAnswers[q.id];
              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] p-4 space-y-3 bg-white dark:bg-[#0E1D2B]"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#173B59] dark:text-[#64B5FF]">
                    <span>
                      {t(`سؤال ${qIdx + 1} · ${q.skillAreaFa}`, `Q${qIdx + 1} · ${q.skillAreaEn}`)}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-[#173B59] dark:text-white leading-relaxed">
                    <RichMathText text={uiLang === 'fa' ? q.questionFa : q.questionEn} />
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(uiLang === 'fa' ? q.optionsFa : q.optionsEn).map((opt, oIdx) => {
                      const isSelected = picked === q.optionOrder[oIdx];
                      const isCorrect = oIdx === q.correctIndex;
                      let btnCls =
                        'bg-slate-50 dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-[#173B59]';
                      if (placementSubmitted) {
                        if (isCorrect) {
                          btnCls =
                            'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold';
                        } else if (isSelected && !isCorrect) {
                          btnCls =
                            'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200';
                        }
                      } else if (isSelected) {
                        btnCls =
                          'bg-[#173B59] border-[#173B59] text-white font-semibold';
                      }

                      return (
                        <button
 key={oIdx}
 type="button"
 onClick={() => {
 if (placementSubmitted) return;
 setPlacementAnswers((prev) => ({ ...prev, [q.id]: q.optionOrder[oIdx] }));
 }}
 className={`text-start min-h-[40px] px-3 py-2 rounded-lg text-xs border transition-colors cursor-pointer ${btnCls}`}
 >
                          <RichMathText text={opt} />
                        </button>
                      );
                    })}
                  </div>

                  {placementSubmitted && (
                    <div className="rounded-lg bg-slate-50 dark:bg-[#122333] border border-slate-200 dark:border-slate-700 p-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      <span className="font-bold text-[#173B59] dark:text-[#64B5FF] me-1">
                        {t('توضیح علمی:', 'Explanation:')}
                      </span>
                      <RichMathText text={uiLang === 'fa' ? q.explanationFa : q.explanationEn} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {!placementSubmitted ? (
              <button
 type="button"
 onClick={handleSubmitPlacement}
 disabled={Object.keys(placementAnswers).length < PLACEMENT_QUIZ.length}
 className="min-h-[42px] px-5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[#173B59] hover:bg-[#1F4E75] disabled:opacity-45 text-white cursor-pointer transition-colors"
 >
                {t('ارزیابی و دریافت مسیر پیشنهادی', 'Evaluate & Get Study Path')}
              </button>
            ) : (
              <div className="w-full rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-sm font-extrabold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {t(
                        `نتیجه: ${placementEvaluation.score} از ${placementEvaluation.total} (${placementEvaluation.percent}٪) — ${placementEvaluation.levelFa}`,
                        `Score: ${placementEvaluation.score}/${placementEvaluation.total} (${placementEvaluation.percent}%) — ${placementEvaluation.levelEn}`
                      )}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    {uiLang === 'fa' ? placementEvaluation.adviceFa : placementEvaluation.adviceEn}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {placementEvaluation.remedialCourseIds[0] &&
                    availableLessonIds.has(placementEvaluation.remedialCourseIds[0]) && (
                      <button
                        type="button"
                        data-testid="math-placement-next-lesson"
                        onClick={() => onOpenLesson(placementEvaluation.remedialCourseIds[0])}
                        className="min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-bold bg-[#0066D6] hover:bg-[#0055B3] text-white cursor-pointer transition-colors"
                      >
                        {t('شروع درس جبرانی بعدی', 'Start next remedial lesson')}
                      </button>
                    )}
                  {onOpenCrossFacultyLesson && (
                    <button
                      type="button"
                      data-testid="math-placement-to-statics"
                      onClick={() => onOpenCrossFacultyLesson('fac01', 'f1_statics_basics')}
                      className="min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-bold border border-[#173B59]/30 dark:border-white/30 text-[#173B59] dark:text-white cursor-pointer transition-colors"
                    >
                      {t('ادامه در مسیر اصلی: مبانی استاتیک', 'Continue on main path: Statics')}
                    </button>
                  )}
                  <button
 type="button"
 onClick={() => {
 setSelectedTrack(placementEvaluation.recommendedTrackId);
 setActiveTab('roadmap');
 }}
 className="min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-bold bg-[#173B59] text-white cursor-pointer"
 >
                    {t(
                      `رفتن به مسیر ${placementEvaluation.recommendedTrackId}`,
                      `Go to Track ${placementEvaluation.recommendedTrackId}`
                    )}
                  </button>
                  <button
 type="button"
 onClick={handleResetPlacement}
 className="min-h-[38px] px-3 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 inline-flex items-center gap-1 cursor-pointer"
 >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t('آزمون مجدد', 'Retake')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: SYMBOLS GLOSSARY & QUICK FORMULA SHEET                     */}
      {/* ================================================================= */}
      {activeTab === 'reference' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h3 className="text-sm sm:text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
              <Sigma className="w-4 h-4 text-[#007AFF]" />
              <span>{t('واژه‌نامه سریع نمادهای ریاضی و مهندسی عمران', 'Mathematical Symbols Glossary')}</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {searchResult.symbols.map((sym, idx) => (
                <div
                  key={sym.id}
                  className={`rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2 ${getBalancedTwoColSpan(idx, searchResult.symbols.length)}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700">
                      <TextbookMath expr={sym.symbolLatex} displayMode={false} size="sm" />
                    </div>
                    <span className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                      {t(`واحد: ${sym.siUnit} · مسیر ${sym.trackId}`, `Unit: ${sym.siUnit} · Track ${sym.trackId}`)}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-white">
                    {uiLang === 'fa' ? sym.nameFa : sym.nameEn}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <RichMathText text={uiLang === 'fa' ? sym.meaningFa : sym.meaningEn} />
                  </p>
                  <p className="text-[11.5px] text-[#173B59] dark:text-[#7DB4DD] leading-relaxed">
                    <strong>{t('کاربرد عمران: ', 'Civil use: ')}</strong>
                    <RichMathText text={uiLang === 'fa' ? sym.civilUseFa : sym.civilUseEn} />
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm sm:text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#007AFF]" />
              <span>{t('فرمول‌نامه مرجع (همراه با متغیرها، واحدها و دامنه اعتبار)', 'Core Formula Sheet (Variables, Units & Validity)')}</span>
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {searchResult.formulas.map((fm, idx) => (
                <div
                  key={fm.id}
                  className={`rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-2.5 ${getBalancedLgTwoColSpan(idx, searchResult.formulas.length)}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-white">
                      {uiLang === 'fa' ? fm.titleFa : fm.titleEn}
                    </h4>
                    <span className="text-[11px] font-mono-tabular px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#173B59] dark:text-[#64B5FF]">
                      {t(`مسیر ${fm.trackId}`, `Track ${fm.trackId}`)}
                    </span>
                  </div>
                  <div className="rounded-lg bg-slate-50 dark:bg-[#122333] border border-slate-200/70 dark:border-slate-800 p-3 overflow-x-auto text-center">
                    <TextbookMath expr={fm.latex} displayMode size="sm" />
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    <RichMathText text={uiLang === 'fa' ? fm.variablesFa : fm.variablesEn} />
                  </p>
                  <p className="text-[11.5px] text-amber-800 dark:text-amber-300 leading-relaxed">
                    <strong>{t('شرایط اعتبار: ', 'Validity: ')}</strong>
                    <RichMathText text={uiLang === 'fa' ? fm.validityFa : fm.validityEn} />
                  </p>
                  <p className="text-[11.5px] text-[#173B59] dark:text-[#7DB4DD] leading-relaxed">
                    <strong>{t('کاربرد عمران: ', 'Civil engineering: ')}</strong>
                    <RichMathText text={uiLang === 'fa' ? fm.civilAppFa : fm.civilAppEn} />
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 4: 15 VIRTUAL INTERACTIVE LABS ROADMAP                        */}
      {/* ================================================================= */}
      {activeTab === 'labs' && (
        <div className="space-y-5">
          <div className="rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-[#647783]/22 dark:border-[#243B4E] p-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {t(
              'هر ۱۵ آزمایشگاه مجازی دانشکده ریاضیات و محاسبات مهندسی عمران (۱۵ از ۱۵ فعال: حسابان، جبر خطی و مودال، ODE و فوریه، حل عددی اویلر/RK4، خطای برش/بدشرطی، توزیع‌های آماری و فاصله اطمینان، مونت‌کارلو و قابلیت اعتماد β، رگرسیون OLS، بهینه‌سازی گرادیان مقید/KKT و برنامه‌ریزی خطی LP، و آزمایشگاه مدل‌سازی جامع تیر/کانال/تحکیم) هم‌اکنون به‌طور کامل فعال هستند و در همین صفحه و درون تمام ۵۸ درس مسیرهای A تا K قابل اجرا می‌باشند.',
              'All 15 of 15 virtual laboratories of the Faculty of Civil Mathematics & Scientific Computing (Calculus, Linear Algebra/Modal, ODE/Fourier, Numerical Euler/RK4, Error/Conditioning, Probability & CI, Monte Carlo Reliability β, OLS Regression, Constrained Gradient/KKT & LP Optimization, and Integrated Civil Modeling of Beam/Channel/Consolidation) are now 100% active here and embedded across all 58 lessons in Tracks A–K.'
            )}
          </div>

          {activeLab.kind === 'calc' ? (
            <MathCalculusLab key={`calc-${activeLab.tab}`} langMode={langMode} defaultTab={activeLab.tab} />
          ) : activeLab.kind === 'linalg' ? (
            <MathLinearAlgebraLab key={`linalg-${activeLab.tab}`} langMode={langMode} defaultTab={activeLab.tab} />
          ) : activeLab.kind === 'ode_fourier' ? (
            <MathOdeFourierLab key={`ode-${activeLab.tab}`} langMode={langMode} defaultTab={activeLab.tab} />
          ) : activeLab.kind === 'numerical' ? (
            <MathNumericalLab key={`num-${activeLab.tab}`} langMode={langMode} defaultTab={activeLab.tab} />
          ) : activeLab.kind === 'stats' ? (
            <MathStatsLab key={`stats-${activeLab.tab}`} langMode={langMode} defaultTab={activeLab.tab} />
          ) : activeLab.kind === 'opt' ? (
            <MathOptimizationLab key={`opt-${activeLab.tab}`} langMode={langMode} defaultTab={activeLab.tab} />
          ) : (
            <MathCivilModelingLab key={`civil-${activeLab.tab}`} langMode={langMode} defaultTab={activeLab.tab} />
          )}

          <div className="grid grid-cols-1 md:grid-cols-6 gap-3.5">
            {searchResult.labs.map((lab, idx) => {
              const labTargetMap: Record<
                string,
                | { kind: 'calc'; tab: MathCalculusLabTab }
                | { kind: 'linalg'; tab: MathLinearAlgebraLabTab }
                | { kind: 'ode_fourier'; tab: MathOdeFourierLabTab }
                | { kind: 'numerical'; tab: MathNumericalLabTab }
                | { kind: 'stats'; tab: MathStatsLabTab }
                | { kind: 'opt'; tab: MathOptimizationLabTab }
                | { kind: 'civil_model'; tab: MathCivilModelingLabTab }
              > = {
                lab_derivative: { kind: 'calc', tab: 'deriv_lab' },
                lab_integral: { kind: 'calc', tab: 'integral_lab' },
                lab_multivar: { kind: 'calc', tab: 'multivar_lab' },
                lab_matrix_transform: { kind: 'linalg', tab: 'matrix_transform_lab' },
                lab_eigen: { kind: 'linalg', tab: 'eigen_modal_lab' },
                lab_ode: { kind: 'ode_fourier', tab: 'ode_slope_lab' },
                lab_vibration_math: { kind: 'ode_fourier', tab: 'vibration_ode_lab' },
                lab_fourier: { kind: 'ode_fourier', tab: 'fourier_lab' },
                lab_ode_numeric: { kind: 'numerical', tab: 'ode_numeric_lab' },
                lab_numeric_error: { kind: 'numerical', tab: 'numeric_error_lab' },
                lab_stats_dist: { kind: 'stats', tab: 'stats_dist_lab' },
                lab_montecarlo: { kind: 'stats', tab: 'montecarlo_lab' },
                lab_regression: { kind: 'stats', tab: 'regression_lab' },
                lab_optimization: { kind: 'opt', tab: 'gd_contour_lab' },
                lab_civil_modeling: { kind: 'civil_model', tab: 'beam_modeling' },
              };
              const mappedTarget = labTargetMap[lab.id];
              const isActive = lab.status === 'active' && Boolean(mappedTarget);
              const isSelected =
                isActive &&
                mappedTarget &&
                activeLab.kind === mappedTarget.kind &&
                activeLab.tab === mappedTarget.tab;

              return (
                <div
                  key={lab.id}
                  className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${getBalancedMd2Lg3Span(idx, searchResult.labs.length)} ${
                    isSelected
                      ? 'border-[#173B59] dark:border-[#64B5FF] bg-white dark:bg-[#0E1D2B] shadow-sm'
                      : 'border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular">
                      <span className="font-bold text-[#173B59] dark:text-[#64B5FF]">
                        {t(`آزمایشگاه ${lab.labNum} · مسیر ${lab.trackId}`, `Lab ${lab.labNum} · Track ${lab.trackId}`)}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded font-semibold ${
                          isActive
                            ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                            : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {isActive
                          ? t('فعال', 'Active')
                          : t(`فاز ${lab.targetPhase}`, `Phase ${lab.targetPhase}`)}
                      </span>
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-white leading-snug">
                      {uiLang === 'fa' ? lab.titleFa : lab.titleEn}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {uiLang === 'fa' ? lab.objectiveFa : lab.objectiveEn}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2 text-[11px] text-[#173B59] dark:text-[#7DB4DD]">
                    <span className="truncate">
                      <RichMathText text={uiLang === 'fa' ? lab.civilLinkFa : lab.civilLinkEn} />
                    </span>
                    {isActive && mappedTarget && (
                      <button
 type="button"
 onClick={() => setActiveLab(mappedTarget)}
 className="shrink-0 px-2.5 py-1 rounded-lg bg-[#173B59] hover:bg-[#1F4E75] text-white text-[11px] font-bold cursor-pointer transition-colors"
 >
                        {isSelected ? t('در حال اجرا', 'Running') : t('اجرای آزمایشگاه', 'Launch Lab')}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 5: VERIFIED ACADEMIC BIBLIOGRAPHY                             */}
      {/* ================================================================= */}
      {activeTab === 'bibliography' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {t(
                'منابع آزاد دانشگاهی (رایگان) به‌طور شفاف از کتب چاپی/تجاری تفکیک شده‌اند. موارد نامطمئن با برچسب «نیازمند راستی‌آزمایی» مشخص شده‌اند.',
                'Free open educational resources are clearly separated from commercial textbooks.'
              )}
            </p>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B1722] border border-[#647783]/22 dark:border-[#243B4E]">
              {(
                [
                  { id: 'all', fa: `همه (${FAC12_BIBLIOGRAPHY.length})`, en: `All (${FAC12_BIBLIOGRAPHY.length})` },
                  { id: 'free', fa: 'منابع آزاد رایگان', en: 'Open Access Free' },
                  { id: 'commercial', fa: 'کتب مرجع چاپی', en: 'Commercial Books' },
                ] as const
              ).map((f) => (
                <button
 key={f.id}
 type="button"
 onClick={() => setBibFilter(f.id)}
 className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
 bibFilter === f.id
 ? 'bg-[#173B59] text-white'
 : 'text-slate-600 dark:text-slate-300 hover:text-[#173B59]'
 }`}
 >
                  {uiLang === 'fa' ? f.fa : f.en}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredBibliography.map((bib, idx) => {
              const isFree = bib.accessType === 'Official Free / Open Access';
              return (
                <div
                  key={bib.id}
                  className={`rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2 ${getBalancedTwoColSpan(idx, filteredBibliography.length)}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-white leading-snug" dir="ltr">
                      {bib.title}
                    </h4>
                    <span
                      className={`shrink-0 text-[10.5px] font-bold px-2 py-0.5 rounded-md border ${
                        isFree
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                          : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                      }`}
                    >
                      {isFree ? t('آزاد / رایگان', 'Free / Open') : t('چاپی / تجاری', 'Commercial')}
                    </span>
                  </div>
                  <div className="text-[11.5px] text-slate-600 dark:text-slate-300" dir="ltr">
                    {bib.authorsOrOrg} · {bib.publisher} ({bib.edition}, {bib.year})
                  </div>
                  <div className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                    {bib.isbnOrDoi}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {uiLang === 'fa' ? bib.topicsFa : bib.topicsEn}
                  </p>
                  <div className="pt-1 flex items-center justify-between gap-2 text-[11px]">
                    <a
                      href={bib.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#173B59] dark:text-[#7DB4DD] hover:underline"
                    >
                      <span>{t('صفحه رسمی مرجع', 'Official Source Page')}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <span className="text-slate-400 font-mono-tabular">{bib.verifiedDate}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </UniversityHubShell>
  );
};
