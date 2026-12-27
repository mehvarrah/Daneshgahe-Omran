import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  ExternalLink,
  FlaskConical,
  GitBranch,
  GraduationCap,
  Layers,
  Library,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Terminal,
  TrendingUp,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';
import { UniversityFilterStrip } from '../ui/UniversityUiPrimitives';
import { UniversityGlassButton } from '../university-glass';

const FluidVirtualLabDeck = lazy(() =>
  import('./FluidVirtualLabDeck').then((m) => ({ default: m.FluidVirtualLabDeck }))
);
const FluidPracticeAndExamCenter = lazy(() =>
  import('./FluidPracticeAndExamCenter').then((m) => ({ default: m.FluidPracticeAndExamCenter }))
);
const FluidProgressAndPathwayPanel = lazy(() =>
  import('./FluidProgressAndPathwayPanel').then((m) => ({ default: m.FluidProgressAndPathwayPanel }))
);
import {
  FLUIDS_COURSE_AUDIT_DATE,
  FLUIDS_COURSE_META,
  FLUID_CHAPTERS_14,
  FLUID_DOWNSTREAM_BOUNDARIES,
  FLUID_LEARNING_TRACKS,
  FLUID_PREREQ_REFRESHERS,
  FLUID_SIMULATIONS_12,
  FLUID_SOFTWARE_GUIDES,
  FLUID_TEXTBOOK_REFERENCES,
  FLUID_UNIVERSITY_SYLLABI,
  FLUID_VIRTUAL_LABS_15,
} from '../../data/fluids_course/curriculum_map';
import {
  FLUID_OFFICIAL_STANDARDS_AND_GUIDES,
  FLUID_PROBLEM_BANK,
  FLUID_SELF_ASSESSMENT_EXAMS,
  FLUID_SOFTWARE_EXERCISES,
} from '../../data/fluids_course/assessment_and_resources';
import {
  FLUID_SEVEN_PART_TEMPLATE,
  computeFluidCourseProgress,
  getTrackChapterFocusLabel,
} from '../../data/fluids_course/lesson_template';
import type { FluidTextbookRole, FluidTrackId, FluidWorkbenchTabId } from '../../data/fluids_course/types';
import {
  STUDY_PROGRESS_EVENT,
  readCompletedLessonIds,
  readLessonBookmarks,
  toggleLessonBookmark,
  toggleLessonCompleted,
} from '../../lib/learning/study_progress';
import {
  readFluidAssessmentState,
  setFluidLastVisitedChapter,
  setFluidSelectedTrack,
  type FluidAssessmentState,
} from '../../lib/fluids/fluid_assessment_engine';

export type FluidCourseSubTab =
  | 'chapters'
  | 'practice_exams'
  | 'progress_path'
  | 'labs_sims'
  | 'boundaries'
  | 'references';

export interface FluidMechanicsCourseHubProps {
  langMode: LangMode;
  onOpenLesson?: (lessonId: string) => void;
  onOpenCrossFacultyLesson?: (facultyId: string, lessonId?: string) => void;
  onOpenLiveWorkbench?: (tab?: FluidWorkbenchTabId) => void;
  embeddedInLesson?: boolean;
  initialSubTab?: FluidCourseSubTab;
}

const BOOK_ROLE_LABELS: Record<FluidTextbookRole, { fa: string; en: string }> = {
  primary: { fa: 'کتاب اصلی تدریس', en: 'Primary Textbook' },
  problem_solving: { fa: 'مکمل حل مسئله', en: 'Problem-Solving Supplement' },
  deep_theory: { fa: 'مرجع نظری عمیق', en: 'Deep Theory Reference' },
  hydraulics_continuation: { fa: 'ادامه مسیر هیدرولیک', en: 'Hydraulics Continuation' },
  reference: { fa: 'مرجع پشتیبان', en: 'Supporting Reference' },
};

export const FluidMechanicsCourseHub: React.FC<FluidMechanicsCourseHubProps> = ({
  langMode,
  onOpenLesson,
  onOpenCrossFacultyLesson,
  onOpenLiveWorkbench,
  embeddedInLesson = false,
  initialSubTab = 'chapters',
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [subTab, setSubTab] = useState<FluidCourseSubTab>(initialSubTab);
  const [assessmentState, setAssessmentState] = useState<FluidAssessmentState>(() => readFluidAssessmentState());
  const selectedTrack: FluidTrackId = assessmentState.selectedTrackId;
  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    () => readFluidAssessmentState().lastVisitedChapterId || FLUID_CHAPTERS_14[0].id
  );
  const [chapterQuery, setChapterQuery] = useState<string>('');
  const [showTemplateSpec, setShowTemplateSpec] = useState<boolean>(false);
  const [labOrSimView, setLabOrSimView] = useState<'sims' | 'labs'>('sims');
  const [refSectionView, setRefSectionView] = useState<
    'books' | 'standards' | 'universities' | 'software' | 'matrix'
  >('books');

  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => {
      setCompletedIds(readCompletedLessonIds());
      setBookmarkedIds(readLessonBookmarks());
      setAssessmentState(readFluidAssessmentState());
    };
    sync();
    if (typeof window !== 'undefined') {
      window.addEventListener(STUDY_PROGRESS_EVENT, sync);
      return () => window.removeEventListener(STUDY_PROGRESS_EVENT, sync);
    }
    return undefined;
  }, []);

  const handleSelectTrack = (trackId: FluidTrackId) => {
    setAssessmentState(setFluidSelectedTrack(trackId));
  };

  const handleSelectChapter = (chapterId: string) => {
    setSelectedChapterId(chapterId);
    setAssessmentState(setFluidLastVisitedChapter(chapterId));
  };

  const handleJumpToChapterNumber = (chapterNumber: number) => {
    const target = FLUID_CHAPTERS_14.find((c) => c.number === chapterNumber);
    if (!target) return;
    handleSelectChapter(target.id);
    setSubTab('chapters');
  };

  const progress = useMemo(
    () => computeFluidCourseProgress(FLUID_CHAPTERS_14, completedIds),
    [completedIds]
  );

  const activeTrackDescriptor = useMemo(
    () => FLUID_LEARNING_TRACKS.find((tr) => tr.id === selectedTrack) || FLUID_LEARNING_TRACKS[1],
    [selectedTrack]
  );

  const filteredChapters = useMemo(() => {
    const q = chapterQuery.trim().toLowerCase();
    if (!q) return FLUID_CHAPTERS_14;
    return FLUID_CHAPTERS_14.filter(
      (ch) =>
        ch.code.toLowerCase().includes(q) ||
        ch.titleFa.toLowerCase().includes(q) ||
        ch.titleEn.toLowerCase().includes(q) ||
        ch.searchKeywords.some((kw) => kw.toLowerCase().includes(q)) ||
        ch.coreTopicsFa.some((tp) => tp.toLowerCase().includes(q))
    );
  }, [chapterQuery]);

  const activeChapter = useMemo(() => {
    const found = FLUID_CHAPTERS_14.find((c) => c.id === selectedChapterId);
    return found || FLUID_CHAPTERS_14[0];
  }, [selectedChapterId]);

  const textbookById = useMemo(() => {
    const map = new Map(FLUID_TEXTBOOK_REFERENCES.map((b) => [b.id, b]));
    return map;
  }, []);

  const chapterLabs = useMemo(
    () => FLUID_VIRTUAL_LABS_15.filter((l) => l.chapterNumbers.includes(activeChapter.number)),
    [activeChapter.number]
  );

  const chapterSims = useMemo(
    () => FLUID_SIMULATIONS_12.filter((s) => s.chapterNumbers.includes(activeChapter.number)),
    [activeChapter.number]
  );

  const isChapterDone = completedIds.includes(activeChapter.id);
  const isChapterBookmarked = bookmarkedIds.includes(activeChapter.id);

  const handleToggleChapterDone = (chapterId: string) => {
    toggleLessonCompleted(chapterId);
    setCompletedIds(readCompletedLessonIds());
  };

  const handleToggleChapterBookmark = (chapterId: string) => {
    toggleLessonBookmark(chapterId);
    setBookmarkedIds(readLessonBookmarks());
  };

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section
      id="fluids-course-hub"
      dir={isRtl ? 'rtl' : 'ltr'}
      aria-label={t('دوره جامع مکانیک سیالات ویژه مهندسی عمران', 'Civil Engineering Fluid Mechanics Course Hub')}
      className="rounded-2xl border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-5 md:p-6 space-y-6"
    >
      {/* Top Academic Course Header */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 pb-5 border-b uni-divider">
        <div className="space-y-2.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A6170] dark:text-[#9CB0BF]">
            <span dir="ltr" className="font-mono-tabular font-semibold text-[#007AFF]">
              {FLUIDS_COURSE_META.code}
            </span>
            <span aria-hidden="true">·</span>
            <span>{t('۱۴ فصل ساختارمند', '14 Structured Chapters')}</span>
            <span aria-hidden="true">·</span>
            <span>{t(`${FLUID_PROBLEM_BANK.length} تمرین و ${FLUID_SELF_ASSESSMENT_EXAMS.length} آزمون`, `${FLUID_PROBLEM_BANK.length} Problems & ${FLUID_SELF_ASSESSMENT_EXAMS.length} Exams`)}</span>
            <span aria-hidden="true">·</span>
            <span>{t('۱۵ آزمایش و ۱۲ شبیه‌سازی SI', '15 Labs & 12 SI Sims')}</span>
            <span aria-hidden="true">·</span>
            <span>{t('استاندارد واحدها: SI', 'Unit System: SI')}</span>
            <span aria-hidden="true">·</span>
            <span>
              {t(`راستی‌آزمایی منابع: ${FLUIDS_COURSE_AUDIT_DATE}`, `Verified ${FLUIDS_COURSE_AUDIT_DATE}`)}
            </span>
          </div>

          <h2 className="text-xl md:text-2xl font-bold text-[#173B59] dark:text-white tracking-tight">
            {t(FLUIDS_COURSE_META.titleFa, FLUIDS_COURSE_META.titleEn)}
          </h2>

          <p className="text-sm text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
            {t(FLUIDS_COURSE_META.subtitleFa, FLUIDS_COURSE_META.subtitleEn)}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {!embeddedInLesson && onOpenLesson && (
              <UniversityGlassButton
                material="tinted"
                className="bg-[#007AFF] text-white"
                size="md"
                onClick={() => onOpenLesson('f8_fluids')}
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>{t('ورود به متن درس و استودیوی زنده CE-801', 'Open CE-801 Lesson & Live Studio')}</span>
              </UniversityGlassButton>
            )}
            {onOpenLiveWorkbench && (
              <UniversityGlassButton
                material="clear"
                size="md"
                onClick={() => onOpenLiveWorkbench()}
              >
                <FlaskConical className="w-4 h-4 shrink-0" />
                <span>{t('باز کردن آزمایشگاه تعاملی سیالات', 'Launch Interactive Fluid Studio')}</span>
              </UniversityGlassButton>
            )}
          </div>
        </div>

        {/* Course Progress Summary Box (Single Elevation, Clean Typography) */}
        <div className="w-full lg:w-72 shrink-0 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/80 dark:bg-[#0B1722]/75 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#173B59] dark:text-[#E6EDF3]">
              {t('پیشرفت سرفصل ۱۴ فصلی', '14-Chapter Progress')}
            </span>
            <span dir="ltr" className="font-mono-tabular font-bold text-[#007AFF]">
              {progress.completedChapters}/{progress.totalChapters} ({progress.completionPct}%)
            </span>
          </div>
          <div
            className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
            role="progressbar"
            aria-valuenow={progress.completionPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t('درصد پیشرفت دوره مکانیک سیالات', 'Fluid Mechanics course completion percentage')}
          >
            <div
              className="h-full rounded-full bg-[#007AFF] transition-[width] duration-300"
              style={{ width: `${progress.completionPct}%` }}
            />
          </div>
          {progress.nextRecommendedChapter && (
            <div className="flex items-center justify-between gap-2 pt-1 border-t uni-divider text-xs">
              <span className="text-[#4A6170] dark:text-[#9CB0BF] truncate">
                {t(
                  `پیشنهاد بعدی: فصل ${progress.nextRecommendedChapter.number}`,
                  `Next: Ch. ${progress.nextRecommendedChapter.number}`
                )}
              </span>
              <button
                type="button"
                onClick={() => {
                  setSubTab('chapters');
                  setSelectedChapterId(progress.nextRecommendedChapter!.id);
                }}
                className="text-[#007AFF] font-semibold hover:underline shrink-0"
              >
                {t('مشاهده', 'Inspect')}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Course Navigation Tabs (Accessible Segmented Control — Single Row on Desktop) */}
      <div className="overflow-x-auto pb-0.5">
        <div
          role="tablist"
          aria-label={t('بخش‌های دوره مکانیک سیالات', 'Fluid Mechanics Course Sections')}
          className="inline-flex min-w-full sm:min-w-0 items-center gap-1 p-1 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E]"
        >
          {[
            { id: 'chapters' as const, label: t('سرفصل ۱۴ فصل', '14-Chapter Map'), icon: <Layers className="w-4 h-4 shrink-0" /> },
            { id: 'practice_exams' as const, label: t('تمرین و آزمون', 'Practice & Exams'), icon: <ClipboardCheck className="w-4 h-4 shrink-0" /> },
            { id: 'progress_path' as const, label: t('مسیر پیشرفت', 'Progress & Mastery'), icon: <TrendingUp className="w-4 h-4 shrink-0" /> },
            { id: 'labs_sims' as const, label: t('آزمایش و شبیه‌سازی', 'Labs & Sims'), icon: <FlaskConical className="w-4 h-4 shrink-0" /> },
            { id: 'boundaries' as const, label: t('مرزبندی هیدرولیک', 'Hydraulics Scope'), icon: <GitBranch className="w-4 h-4 shrink-0" /> },
            { id: 'references' as const, label: t('مراجع و ضوابط', 'Resources & Codes'), icon: <Library className="w-4 h-4 shrink-0" /> },
          ].map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-[#173046] text-[#173B59] dark:text-white shadow-sm'
                    : 'text-[#4A6170] dark:text-[#9CB0BF] hover:text-[#173B59] dark:hover:text-white'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =================================================================== */}
      {/* SUB-TAB 1: 14-CHAPTER SYLLABUS, 3 TRACKS & 7-PART TEMPLATE          */}
      {/* =================================================================== */}
      {subTab === 'chapters' && (
        <div className="space-y-6">
          {/* 3 Learning Tracks Selector */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#007AFF] shrink-0" />
                <span>{t('انتخاب مسیر یادگیری (تفکیک پایه، استاندارد و تکمیلی)', 'Select Learning Track (Foundation · Standard · Extended)')}</span>
              </h3>
              <button
                type="button"
                aria-expanded={showTemplateSpec}
                onClick={() => setShowTemplateSpec((v) => !v)}
                className="text-xs font-semibold text-[#007AFF] hover:underline"
              >
                {showTemplateSpec
                  ? t('بستن الگوی ۷بخشی استاندارد فصل‌ها', 'Hide 7-Part Lesson Standard')
                  : t('مشاهده الگوی ۷بخشی استاندارد هر فصل', 'View 7-Part Chapter Standard')}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {FLUID_LEARNING_TRACKS.map((track) => {
                const isSelected = selectedTrack === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectTrack(track.id)}
                    className={`text-start rounded-xl border p-4 transition-colors space-y-1.5 ${
                      isSelected
                        ? 'border-[#007AFF] bg-[#007AFF]/6 dark:bg-[#007AFF]/12'
                        : 'border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/55 dark:bg-[#0B1722]/55 hover:border-[#007AFF]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                      <span dir="ltr" className="font-mono-tabular font-semibold text-[#007AFF]">
                        {track.code}
                      </span>
                      <span dir="ltr" className="font-mono-tabular">
                        ~{track.estimatedHours} h
                      </span>
                    </div>
                    <div className="text-sm font-bold text-[#173B59] dark:text-white">
                      {t(track.titleFa, track.titleEn)}
                    </div>
                    <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                      {t(track.audienceFa, track.audienceEn)}
                    </p>
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] bg-[#F4F6F8]/70 dark:bg-[#0B1722]/70 rounded-lg px-4 py-2.5 border border-[#647783]/18 dark:border-[#243B4E]">
              <strong className="text-[#173B59] dark:text-white">
                {t('راهنمای مسیر انتخابی:', 'Active Track Guidance:')}{' '}
              </strong>
              {t(activeTrackDescriptor.guidanceFa, activeTrackDescriptor.guidanceEn)}
            </p>
          </div>

          {/* Prerequisite Refresher Cards (auto-highlighted for Foundation track) */}
          {selectedTrack === 'foundation' && (
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/65 dark:bg-[#0B1722]/65 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                  {t('بسته مرور سریع پیش‌نیازهای ریاضی، فیزیک و واحدهای SI (ویژه مسیر پایه)', 'Math, Physics & SI Units Refresher (Foundation Track)')}
                </h4>
                <span className="text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                  {t('پیش از ورود به فصل ۱', 'Before Chapter 1')}
                </span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                {FLUID_PREREQ_REFRESHERS.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3.5 space-y-2"
                  >
                    <div className="text-xs font-bold text-[#173B59] dark:text-white">
                      <RichMathText text={t(item.titleFa, item.titleEn)} />
                    </div>
                    <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                      <RichMathText text={t(item.whyItMattersFa, item.whyItMattersEn)} />
                    </p>
                    <div className="py-1.5 overflow-x-auto" dir="ltr">
                      <TextbookMath expr={item.keyRelationLatex} displayMode={false} />
                    </div>
                    <p className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
                      <RichMathText text={t(item.quickCheckFa, item.quickCheckEn)} />
                    </p>
                    {item.crossFacultyLink && onOpenCrossFacultyLesson && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenCrossFacultyLesson(
                            item.crossFacultyLink!.facultyId,
                            item.crossFacultyLink!.lessonId
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#007AFF] hover:underline pt-1"
                      >
                        <span>{t(item.crossFacultyLink.labelFa, item.crossFacultyLink.labelEn)}</span>
                        <ArrowIcon className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Optional Disclosure: Mandatory 7-Part Chapter Pedagogical Template */}
          {showTemplateSpec && (
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/65 dark:bg-[#0B1722]/65 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                  {t('الگوی استاندارد ۷بخشی تولید محتوای هر فصل (منطبق بر StandardUniversityLesson)', 'Mandatory 7-Part Chapter Template (Mapped to StandardUniversityLesson)')}
                </h4>
                <span className="text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                  {t('اجباری برای فاز ۵ به بعد', 'Enforced via automated schema checks')}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {FLUID_SEVEN_PART_TEMPLATE.map((sec) => (
                  <div
                    key={sec.key}
                    className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3 space-y-1.5"
                  >
                    <div className="text-xs font-bold text-[#173B59] dark:text-white">
                      {t(sec.titleFa, sec.titleEn)}
                    </div>
                    <ul className="space-y-1 text-[11px] text-[#4A6170] dark:text-[#B9C8D3] list-disc ps-4">
                      {sec.mandatoryCriteriaFa.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Master-Detail 14-Chapter Roadmap & Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Chapter Selector Rail */}
            <div className="lg:col-span-5 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#4A6170] dark:text-[#9CB0BF] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                <input
                  type="search"
                  value={chapterQuery}
                  onChange={(e) => setChapterQuery(e.target.value)}
                  placeholder={t('جست‌وجو در ۱۴ فصل (مثلاً برنولی، مودی، پرش، NPSH)...', 'Search 14 chapters (Bernoulli, Moody, Jump, NPSH)...')}
                  aria-label={t('جست‌وجو در سرفصل ۱۴ فصلی مکانیک سیالات', 'Search 14 Fluid Mechanics chapters')}
                  className="w-full rounded-xl border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#0B1722]/75 ps-9 pe-3 py-2 text-xs text-[#173B59] dark:text-white placeholder:text-[#647783] focus:outline-none focus:ring-2 focus:ring-[#007AFF]/40"
                />
              </div>

              <div className="space-y-1.5 max-h-[620px] overflow-y-auto pe-1">
                {filteredChapters.map((ch) => {
                  const selected = ch.id === activeChapter.id;
                  const done = completedIds.includes(ch.id);
                  const saved = bookmarkedIds.includes(ch.id);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleSelectChapter(ch.id)}
                      aria-current={selected ? 'true' : undefined}
                      className={`w-full text-start rounded-xl border px-3.5 py-3 transition-colors space-y-1 ${
                        selected
                          ? 'border-[#007AFF] bg-[#007AFF]/8 dark:bg-[#007AFF]/15'
                          : 'border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0F1E2C] hover:border-[#007AFF]/45'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
                        <span className="flex items-center gap-1.5">
                          <span dir="ltr" className="font-mono-tabular font-semibold text-[#007AFF]">
                            {ch.code}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{t(`فصل ${ch.number}`, `Ch. ${ch.number}`)}</span>
                          <span aria-hidden="true">·</span>
                          <span dir="ltr" className="font-mono-tabular">
                            {ch.estimatedStudyMinutes}m
                          </span>
                          {ch.deliveryStatus === 'live_lesson' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                {t('درس کامل', 'Full Lesson')}
                              </span>
                            </>
                          )}
                        </span>
                        <span className="flex items-center gap-1.5">
                          {saved && (
                            <Bookmark className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 fill-current" aria-label={t('نشانک‌شده', 'Bookmarked')} />
                          )}
                          {done && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-label={t('تکمیل‌شده', 'Completed')} />
                          )}
                        </span>
                      </div>
                      <div className="text-xs md:text-sm font-bold text-[#173B59] dark:text-white leading-snug">
                        {t(ch.titleFa, ch.titleEn)}
                      </div>
                      <div className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
                        {getTrackChapterFocusLabel(ch, selectedTrack, uiLang)}
                      </div>
                    </button>
                  );
                })}
                {filteredChapters.length === 0 && (
                  <p className="text-xs text-[#4A6170] dark:text-[#9CB0BF] py-6 text-center">
                    {t('فصلی با این عبارت یافت نشد.', 'No matching chapter found.')}
                  </p>
                )}
              </div>
            </div>

            {/* Selected Chapter Academic Inspector */}
            <article className="lg:col-span-7 rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/55 dark:bg-[#0B1722]/65 p-5 space-y-5">
              {/* Inspector Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b uni-divider">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                    <span dir="ltr" className="font-mono-tabular font-semibold text-[#007AFF]">
                      {activeChapter.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {t(`فصل ${activeChapter.number} از ۱۴`, `Chapter ${activeChapter.number} of 14`)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {t(`زمان مطالعه: ${activeChapter.estimatedStudyMinutes} دقیقه`, `Est. ${activeChapter.estimatedStudyMinutes} min`)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {activeChapter.deliveryStatus === 'live_lesson'
                        ? t('درس‌گفتار کامل منتشرشده', 'Full Lesson Published')
                        : t('نقشه علمی آماده (فصول ۵ تا ۱۴ در ادامه مسیر)', 'Verified Blueprint (Ch. 5–14 Planned)')}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#173B59] dark:text-white">
                    {t(activeChapter.titleFa, activeChapter.titleEn)}
                  </h3>
                  {langMode === 'fa' && (
                    <p dir="ltr" className="text-xs text-[#4A6170] dark:text-[#9CB0BF] text-right">
                      {activeChapter.titleEn}
                    </p>
                  )}
                </div>

                {/* Chapter Study Actions (Persisted in localStorage via study_progress.ts) */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleChapterBookmark(activeChapter.id)}
                    aria-pressed={isChapterBookmarked}
                    aria-label={t(`نشانک‌گذاری فصل ${activeChapter.number}`, `Bookmark Chapter ${activeChapter.number}`)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                      isChapterBookmarked
                        ? 'border-amber-500/50 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                        : 'border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#4A6170] dark:text-[#B9C8D3] hover:text-[#173B59]'
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isChapterBookmarked ? 'fill-current' : ''}`} />
                    <span>{isChapterBookmarked ? t('نشانک‌شده', 'Saved') : t('نشانک', 'Save')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleChapterDone(activeChapter.id)}
                    aria-pressed={isChapterDone}
                    aria-label={t(`ثبت تکمیل فصل ${activeChapter.number}`, `Mark Chapter ${activeChapter.number} complete`)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                      isChapterDone
                        ? 'border-emerald-600/50 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                        : 'border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#4A6170] dark:text-[#B9C8D3] hover:text-[#173B59]'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isChapterDone ? t('تکمیل‌شده', 'Completed') : t('ثبت تکمیل', 'Mark Done')}</span>
                  </button>
                </div>
              </div>

              {/* Real-world Civil Motivation & Key Governing Formula */}
              <div className="space-y-3">
                <p className="text-xs md:text-sm text-[#173B59] dark:text-[#E6EDF3] leading-relaxed">
                  <strong className="text-[#007AFF]">
                    {t('مسئله واقعی مهندسی عمران:', 'Civil Engineering Motivation:')}{' '}
                  </strong>
                  <RichMathText text={t(activeChapter.realWorldProblemFa, activeChapter.realWorldProblemEn)} />
                </p>

                <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] px-4 py-3 overflow-x-auto" dir="ltr">
                  <TextbookMath expr={activeChapter.keyFormulaPreviewLatex} displayMode />
                </div>
              </div>

              {/* Core Topics vs. Optional Extended Topics */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-[#173B59] dark:text-white">
                    {t('هسته الزامی کارشناسی عمران', 'Mandatory B.Sc. Civil Core')}
                  </h4>
                  <ul className="space-y-1.5 text-xs text-[#4A6170] dark:text-[#B9C8D3] list-disc ps-4 leading-relaxed">
                    {(uiLang === 'en' ? activeChapter.coreTopicsEn : activeChapter.coreTopicsFa).map(
                      (topic, i) => (
                        <li key={i}>
                          <RichMathText text={topic} />
                        </li>
                      )
                    )}
                  </ul>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-[#173B59] dark:text-white">
                      {t('اهداف یادگیری قابل سنجش', 'Measurable Learning Outcomes')}
                    </h4>
                    <ul className="space-y-1.5 text-xs text-[#4A6170] dark:text-[#B9C8D3] list-disc ps-4 leading-relaxed">
                      {(uiLang === 'en'
                        ? activeChapter.learningOutcomesEn
                        : activeChapter.learningOutcomesFa
                      ).map((outcome, i) => (
                        <li key={i}>
                          <RichMathText text={outcome} />
                        </li>
                      ))}
                    </ul>
                  </div>

                  {activeChapter.optionalExtendedTopicsFa.length > 0 && (
                    <div
                      className={`rounded-lg border p-3 space-y-1.5 ${
                        selectedTrack === 'extended'
                          ? 'border-[#007AFF]/45 bg-[#007AFF]/6 dark:bg-[#007AFF]/12'
                          : 'border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333]'
                      }`}
                    >
                      <h5 className="text-xs font-bold text-[#173B59] dark:text-white">
                        {t('مبحث تکمیلی / اختیاری (مسیر پژوهش)', 'Optional Extended Topic (Research Track)')}
                      </h5>
                      <ul className="space-y-1 text-xs text-[#4A6170] dark:text-[#B9C8D3] list-disc ps-4">
                        {(uiLang === 'en'
                          ? activeChapter.optionalExtendedTopicsEn
                          : activeChapter.optionalExtendedTopicsFa
                        ).map((opt, i) => (
                          <li key={i}>
                            <RichMathText text={opt} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeChapter.deferredToHydraulicsFa && (
                    <p className="text-xs text-[#4A6170] dark:text-[#9CB0BF] rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3 leading-relaxed">
                      <strong className="text-[#173B59] dark:text-white">
                        {t('مرز با درس بعدی:', 'Boundary with Downstream Course:')}{' '}
                      </strong>
                      <RichMathText text={t(activeChapter.deferredToHydraulicsFa, activeChapter.deferredToHydraulicsEn || '')} />
                    </p>
                  )}
                </div>
              </div>

              {/* Verified Textbooks, Universities & Connected Labs/Sims */}
              <div className="pt-4 border-t uni-divider space-y-3">
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-[#173B59] dark:text-white">
                    {t('مراجع اصلی و مکمل این فصل', 'Verified Textbook Mapping')}
                  </h4>
                  <div className="space-y-1 text-xs text-[#4A6170] dark:text-[#B9C8D3]">
                    {activeChapter.textbookRefs.map((ref) => {
                      const book = textbookById.get(ref.bookId);
                      if (!book) return null;
                      return (
                        <div key={ref.bookId} className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-[#173B59] dark:text-white">
                            {ref.isPrimary ? t('اصلی:', 'Primary:') : t('مکمل:', 'Supplement:')}
                          </span>
                          <span>{book.title}</span>
                          <span aria-hidden="true">·</span>
                          <span>{t(ref.chaptersLabelFa, ref.chaptersLabelEn)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                  <span className="font-semibold text-[#173B59] dark:text-white">
                    {t('انطباق دانشگاهی:', 'University Alignment:')}
                  </span>
                  <span>{activeChapter.alignedUniversities.join(' · ')}</span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <div className="text-xs text-[#4A6170] dark:text-[#B9C8D3]">
                    {chapterLabs.length > 0 && (
                      <span>
                        {t(
                          `آزمایش مرتبط: ${chapterLabs.map((l) => `#${l.number}`).join('، ')}`,
                          `Linked Labs: ${chapterLabs.map((l) => `#${l.number}`).join(', ')}`
                        )}
                      </span>
                    )}
                    {chapterLabs.length > 0 && chapterSims.length > 0 && <span aria-hidden="true"> · </span>}
                    {chapterSims.length > 0 && (
                      <span>
                        {t(
                          `شبیه‌سازی: ${chapterSims.map((s) => `#${s.number}`).join('، ')}`,
                          `Simulations: ${chapterSims.map((s) => `#${s.number}`).join(', ')}`
                        )}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {(chapterLabs.length > 0 || chapterSims.length > 0) && (
                      <button
                        type="button"
                        onClick={() => setSubTab('labs_sims')}
                        className="text-xs font-semibold text-[#007AFF] hover:underline"
                      >
                        {t('مشاهده جزئیات آزمایش و شبیه‌سازی', 'View Lab & Sim Specs')}
                      </button>
                    )}
                    {onOpenLesson && (activeChapter.deliveryStatus === 'live_lesson' || !embeddedInLesson) && (
                      <button
                        type="button"
                        onClick={() => onOpenLesson(activeChapter.linkedLessonId)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#007AFF] text-white text-xs font-semibold hover:bg-[#0066D6] transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {activeChapter.deliveryStatus === 'live_lesson'
                            ? t(`مطالعه درس‌گفتار کامل فصل ${activeChapter.number}`, `Open Full Chapter ${activeChapter.number} Lesson`)
                            : t('مطالعه در درس CE-801', 'Study in CE-801')}
                        </span>
                        <ArrowIcon className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 1B: PHASE 7 CATEGORIZED PROBLEM BANK & SELF-ASSESSMENT EXAMS */}
      {/* =================================================================== */}
      {subTab === 'practice_exams' && (
        <Suspense
          fallback={
            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722]/60 p-8 text-center text-xs text-[#4A6170] dark:text-[#9CB0BF]">
              {t('در حال بارگذاری بانک تمرین‌ها و آزمون‌های خودسنجی...', 'Loading SI Problem Bank & Self-Assessment Exams...')}
            </div>
          }
        >
          <FluidPracticeAndExamCenter
            langMode={langMode}
            assessmentState={assessmentState}
            onAssessmentStateChange={setAssessmentState}
            onJumpToChapter={handleJumpToChapterNumber}
            onOpenLiveWorkbench={onOpenLiveWorkbench}
          />
        </Suspense>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 1C: PHASE 7 PROGRESS DASHBOARD, 3 TRACKS & 9 COMPETENCIES    */}
      {/* =================================================================== */}
      {subTab === 'progress_path' && (
        <Suspense
          fallback={
            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722]/60 p-8 text-center text-xs text-[#4A6170] dark:text-[#9CB0BF]">
              {t('در حال بارگذاری داشبورد پیشرفت و ماتریس شایستگی‌ها...', 'Loading Progress & Mastery Dashboard...')}
            </div>
          }
        >
          <FluidProgressAndPathwayPanel
            langMode={langMode}
            assessmentState={assessmentState}
            completedChapterIds={completedIds}
            bookmarkedIds={bookmarkedIds}
            onAssessmentStateChange={setAssessmentState}
            onSelectTrack={handleSelectTrack}
            onJumpToChapter={handleJumpToChapterNumber}
            onOpenPracticeExams={() => setSubTab('practice_exams')}
          />
        </Suspense>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 2: BOUNDARY MAP WITH HYDRAULICS, HYDROLOGY & STRUCTURES     */}
      {/* =================================================================== */}
      {subTab === 'boundaries' && (
        <div className="space-y-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#173B59] dark:text-white">
              {t(
                'مرزبندی علمی «مکانیک سیالات» به‌عنوان درس بنیادی با دروس کاربردی دانشکده آب',
                'Curriculum Boundary: Foundational Fluid Mechanics vs. Downstream Civil Courses'
              )}
            </h3>
            <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
              {t(
                'مباحث تخصصی طراحی شبکه، ضربه قوچ، طراحی کانال پایدار، حوضچه آرامش USBR، هیدرولوژی و تصفیه‌خانه بدون تکرار به دروس مرجع خود در دانشکده ارجاع شده‌اند.',
                'Specialized design workflows (Hardy-Cross loops, water hammer, erodible channels, USBR basins, hydrology, treatment) hand off cleanly to their dedicated Faculty 8 courses.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FLUID_DOWNSTREAM_BOUNDARIES.map((bnd) => (
              <div
                key={bnd.id}
                className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/55 dark:bg-[#0B1722]/60 p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                    <span dir="ltr" className="font-mono-tabular font-semibold text-[#007AFF]">
                      {bnd.targetCode}
                    </span>
                    <span dir="ltr" className="font-mono-tabular text-[11px]">
                      {bnd.softwareInTarget.join(' · ')}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                    {t(bnd.targetTitleFa, bnd.targetTitleEn)}
                  </h4>
                  <div className="space-y-2 text-xs leading-relaxed">
                    <p className="text-[#4A6170] dark:text-[#B9C8D3]">
                      <strong className="text-[#173B59] dark:text-white">
                        {t('آنچه از مکانیک سیالات تحویل می‌گیرد:', 'Received from Fluid Mechanics:')}{' '}
                      </strong>
                      {t(bnd.handedOffFromFluidsFa, bnd.handedOffFromFluidsEn)}
                    </p>
                    <p className="text-[#4A6170] dark:text-[#B9C8D3]">
                      <strong className="text-[#173B59] dark:text-white">
                        {t('محدوده اختصاصی درس بعدی:', 'Owned by Downstream Course:')}{' '}
                      </strong>
                      {t(bnd.belongsToTargetCourseFa, bnd.belongsToTargetCourseEn)}
                    </p>
                  </div>
                </div>

                {onOpenLesson && (
                  <div className="pt-3 border-t uni-divider">
                    <button
                      type="button"
                      onClick={() => onOpenLesson(bnd.targetLessonId)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007AFF] hover:underline"
                    >
                      <span>{t(`باز کردن درس ${bnd.targetCode}`, `Open ${bnd.targetCode} Lesson`)}</span>
                      <ArrowIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 3: 15 VIRTUAL LABS & 12 TARGETED SI SIMULATIONS             */}
      {/* =================================================================== */}
      {subTab === 'labs_sims' && (
        <div className="space-y-4">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-bold text-[#173B59] dark:text-white">
                {t('۱۵ دستورکار آزمایشگاهی و ۱۲ شبیه‌سازی هدفمند SI', '15 Virtual Lab Protocols & 12 Targeted SI Simulations')}
              </h3>
              <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] mt-0.5 leading-relaxed">
                {t(
                  'هر ۱۲ شبیه‌سازی در ۷ زبانه استودیوی زنده سیالات قابل اجرا هستند و هر ۱۵ دستورکار آزمایشگاهی دارای جدول «داده آموزشی فرضی» و نمودار تطبیق نظریه با آزمایش‌اند.',
                  'All 12 SI simulations run live inside the 7-tab Fluid Mechanics Studio, and all 15 lab protocols include explicitly labeled synthetic datasets with Theory-vs-Experiment plots.'
                )}
              </p>
            </div>
            <div className="shrink-0">
              <UniversityFilterStrip
                options={[
                  { id: 'sims', label: t('۱۲ شبیه‌سازی هدفمند', '12 Simulations') },
                  { id: 'labs', label: t('۱۵ دستورکار آزمایشگاه', '15 Lab Protocols') },
                ]}
                activeId={labOrSimView}
                onChange={setLabOrSimView}
                ariaLabel={t('انتخاب نمایش شبیه‌سازی‌ها یا آزمایش‌ها', 'Toggle simulations or lab protocols')}
              />
            </div>
          </div>

          {labOrSimView === 'sims' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {FLUID_SIMULATIONS_12.map((sim) => (
                <div
                  key={sim.id}
                  className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/55 dark:bg-[#0B1722]/60 p-4 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                      <span dir="ltr" className="font-mono-tabular font-semibold text-[#007AFF]">
                        SIM-{String(sim.number).padStart(2, '0')}
                      </span>
                      <span>
                        {t(
                          `فصل ${sim.chapterNumbers.join('، ')}`,
                          `Ch. ${sim.chapterNumbers.join(', ')}`
                        )}
                        {' · '}
                        {sim.status === 'live_interactive'
                          ? t('فعال در استودیو', 'Live in Studio')
                          : t('برنامه‌ریزی', 'Scheduled')}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                      {t(sim.titleFa, sim.titleEn)}
                    </h4>
                    <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                      {t(sim.learningGoalFa, sim.learningGoalEn)}
                    </p>
                    <div className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF] space-y-1 pt-1">
                      <div>
                        <strong className="text-[#173B59] dark:text-white">{t('متغیرها:', 'Inputs:')} </strong>
                        {sim.adjustableVarsFa}
                      </div>
                      <div>
                        <strong className="text-[#173B59] dark:text-white">{t('محدودیت مدل:', 'Model Limit:')} </strong>
                        {sim.modelLimitationsFa}
                      </div>
                      <div>
                        <strong className="text-[#173B59] dark:text-white">{t('پرسش تحلیلی:', 'Student Prompt:')} </strong>
                        {sim.studentPromptFa}
                      </div>
                    </div>
                  </div>
                  {sim.status === 'live_interactive' && onOpenLiveWorkbench && (
                    <div className="pt-2 border-t uni-divider">
                      <button
                        type="button"
                        onClick={() => onOpenLiveWorkbench(sim.liveWorkbenchTab)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007AFF] hover:underline"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>{t('اجرای زنده در استودیوی سیالات', 'Run Live in Fluid Studio')}</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <Suspense
              fallback={
                <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722]/60 p-8 text-center text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                  {t('در حال بارگذاری ۱۵ دستورکار آزمایشگاه مجازی سیالات...', 'Loading 15 Fluid Virtual Lab Protocols...')}
                </div>
              }
            >
              <FluidVirtualLabDeck
                langMode={langMode}
                onLaunchLiveSim={onOpenLiveWorkbench}
              />
            </Suspense>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 4: VERIFIED TEXTBOOKS, UNIVERSITIES, SI GUIDE & SOFTWARE    */}
      {/* =================================================================== */}
      {subTab === 'references' && (
        <div className="space-y-5">
          {/* SI Unit Policy Callout */}
          <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#0B1722]/70 p-4 text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
            <strong className="text-[#173B59] dark:text-white">
              {t('سیاست رسمی واحدها (SI) و تفاوت با ویرایش‌های آمریکایی:', 'Official SI Policy & US Customary Alert:')}{' '}
            </strong>
            {t(FLUIDS_COURSE_META.unitSystemNoteFa, FLUIDS_COURSE_META.unitSystemNoteEn)}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <UniversityFilterStrip
              options={[
                { id: 'books', label: t(`کتاب‌های درسی (${FLUID_TEXTBOOK_REFERENCES.length})`, `Textbooks (${FLUID_TEXTBOOK_REFERENCES.length})`) },
                { id: 'standards', label: t(`ضوابط و استانداردها (${FLUID_OFFICIAL_STANDARDS_AND_GUIDES.length})`, `Standards & Manuals (${FLUID_OFFICIAL_STANDARDS_AND_GUIDES.length})`) },
                { id: 'universities', label: t(`سرفصل دانشگاه‌ها (${FLUID_UNIVERSITY_SYLLABI.length})`, `Universities (${FLUID_UNIVERSITY_SYLLABI.length})`) },
                { id: 'software', label: t(`نرم‌افزارها و تمرین عملی (${FLUID_SOFTWARE_GUIDES.length})`, `Software & Exercises (${FLUID_SOFTWARE_GUIDES.length})`) },
                { id: 'matrix', label: t('ماتریس ۱۴ فصل', '14-Ch. Resource Matrix') },
              ]}
              activeId={refSectionView}
              onChange={setRefSectionView}
              ariaLabel={t('فیلتر بخش مراجع، ضوابط و نرم‌افزارها', 'Filter references, standards, and software')}
            />
            <span className="text-xs text-[#4A6170] dark:text-[#9CB0BF]">
              {t('فقط لینک‌های رسمی ناشران، نهادهای استاندارد و دانشگاه‌ها', 'Official publisher, agency & university links only')}
            </span>
          </div>

          {refSectionView === 'books' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FLUID_TEXTBOOK_REFERENCES.map((book) => (
                <div
                  key={book.id}
                  className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/55 dark:bg-[#0B1722]/60 p-4 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                      <span className="font-semibold text-[#007AFF]">
                        {t(BOOK_ROLE_LABELS[book.role].fa, BOOK_ROLE_LABELS[book.role].en)}
                      </span>
                      <span dir="ltr" className="font-mono-tabular">
                        {book.publisher} · {book.year}
                      </span>
                    </div>
                    <h4 dir="ltr" className="text-sm font-bold text-[#173B59] dark:text-white text-start">
                      {book.title}
                    </h4>
                    <p dir="ltr" className="text-xs text-[#4A6170] dark:text-[#B9C8D3] text-start">
                      {book.authors} — {book.edition}
                    </p>
                    <p dir="ltr" className="text-[11px] font-mono-tabular text-[#4A6170] dark:text-[#9CB0BF] text-start">
                      ISBN-13: {book.isbn13}
                      {book.secondaryIsbn13 ? ` · ${book.secondaryIsbn13}` : ''}
                    </p>
                    <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed pt-1">
                      <strong className="text-[#173B59] dark:text-white">{t('فصل‌های مرتبط:', 'Mapped Chapters:')} </strong>
                      {t(book.civilCoreChaptersFa, book.civilCoreChaptersEn)}
                    </p>
                    <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                      <strong className="text-[#173B59] dark:text-white">{t('نقاط قوت:', 'Strengths:')} </strong>
                      {t(book.strengthsFa, book.strengthsEn)}
                    </p>
                    <p className="text-xs text-[#4A6170] dark:text-[#9CB0BF] leading-relaxed">
                      <strong className="text-[#173B59] dark:text-white">{t('محدودیت:', 'Limitation:')} </strong>
                      {t(book.limitationsFa, book.limitationsEn)}
                    </p>
                  </div>
                  <div className="pt-2 border-t uni-divider flex flex-wrap items-center gap-3">
                    <a
                      href={book.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007AFF] hover:underline"
                    >
                      <span>{t('صفحه رسمی ناشر', 'Official Publisher Page')}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    {book.secondaryUrl && (
                      <a
                        href={book.secondaryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007AFF] hover:underline"
                      >
                        <span>{t('فهرست رسمی 2024', '2024 TOC Flyer')}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {refSectionView === 'universities' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FLUID_UNIVERSITY_SYLLABI.map((uni) => (
                <div
                  key={uni.id}
                  className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/55 dark:bg-[#0B1722]/60 p-4 space-y-2 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                      <span dir="ltr" className="font-mono-tabular font-semibold text-[#007AFF]">
                        {uni.courseCode}
                      </span>
                      <span dir="ltr" className="font-mono-tabular">
                        {uni.creditsLabel} · {uni.verifiedDate}
                      </span>
                    </div>
                    <h4 dir="ltr" className="text-sm font-bold text-[#173B59] dark:text-white text-start">
                      {uni.university} — {uni.courseTitle}
                    </h4>
                    <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                      <strong className="text-[#173B59] dark:text-white">{t('مباحث اصلی:', 'Topics:')} </strong>
                      {t(uni.coreTopicsFa, uni.coreTopicsEn)}
                    </p>
                    <p className="text-xs text-[#4A6170] dark:text-[#9CB0BF] leading-relaxed">
                      <strong className="text-[#173B59] dark:text-white">{t('مرزبندی و محدودیت:', 'Scope Note:')} </strong>
                      {t(uni.boundaryNoteFa, uni.boundaryNoteEn)}
                    </p>
                  </div>
                  <div className="pt-2 border-t uni-divider">
                    <a
                      href={uni.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007AFF] hover:underline"
                    >
                      <span>{t('صفحه رسمی سرفصل دانشگاه', 'Official University Syllabus')}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}

          {refSectionView === 'standards' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#0B1722]/70 p-4 flex items-start gap-2.5 text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-[#007AFF] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#173B59] dark:text-white">
                    {t('تفکیک رسمی «کتاب درسی» از «استاندارد و نشریه فنی»:', 'Strict Separation: Textbooks vs. Standards & Manuals:')}{' '}
                  </strong>
                  {t(
                    'مفاهیم پایه و اثبات روابط در کتاب‌های درسی ارائه می‌شود؛ استانداردهای ISO/ASTM، راهنماهای USBR و نشریات نظام فنی و اجرایی صرفاً مرجع اندازه‌گیری و ضوابط اجرایی پروژه‌های عمرانی‌اند و در صورت نیاز به طراحی واقعی باید آخرین نسخه رسمی از درگاه مرجع استعلام شود.',
                    'Foundational theory belongs to textbooks. ISO/ASTM standards, USBR manuals, and national water codes serve as measurement/design references—always verify the latest official revision for actual projects.'
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {FLUID_OFFICIAL_STANDARDS_AND_GUIDES.map((std) => (
                  <div
                    key={std.id}
                    className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/55 dark:bg-[#0B1722]/60 p-4 space-y-2.5 flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                        <span className="font-semibold text-[#007AFF]">
                          {std.kind === 'international_standard'
                            ? t('استاندارد بین‌المللی', 'International Standard')
                            : std.kind === 'agency_manual'
                            ? t('راهنمای رسمی مهندسی / پایگاه داده', 'Official Agency Manual / Database')
                            : t('ضابطه اجرایی ایران', 'Iranian National Technical Code')}
                        </span>
                        <span dir="ltr" className="font-mono-tabular">
                          {t(`فصل ${std.chapters.join('، ')}`, `Ch. ${std.chapters.join(', ')}`)}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                        {std.code}
                      </h4>
                      <p className="text-xs font-medium text-[#173B59] dark:text-[#E6EDF3]">
                        {t(std.titleFa, std.titleEn)}
                      </p>
                      <p className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
                        {std.organization} · {std.editionOrYear}
                      </p>
                      <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed pt-1">
                        <strong className="text-[#173B59] dark:text-white">{t('کاربرد مرتبط:', 'Scope:')} </strong>
                        {t(std.scopeFa, std.scopeEn)}
                      </p>
                      <p className="text-xs text-[#4A6170] dark:text-[#9CB0BF] leading-relaxed">
                        <strong className="text-[#173B59] dark:text-white">{t('مرز کاربرد:', 'Usage Note:')} </strong>
                        {t(std.separationNoteFa, std.separationNoteEn)}
                      </p>
                    </div>
                    <div className="pt-2 border-t uni-divider">
                      <a
                        href={std.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007AFF] hover:underline"
                      >
                        <span>{t('درگاه رسمی مرجع', 'Official Authority Page')}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {refSectionView === 'software' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FLUID_SOFTWARE_GUIDES.map((sw) => {
                const ex = FLUID_SOFTWARE_EXERCISES.find((item) => item.softwareId === sw.id);
                return (
                  <div
                    key={sw.id}
                    className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/55 dark:bg-[#0B1722]/60 p-4 space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#007AFF]">
                          <Terminal className="w-3.5 h-3.5" />
                          <span>
                            {sw.scope === 'core_support'
                              ? t('ابزار محاسباتی مکمل هسته', 'Core Computation Support')
                              : t('آشنایی مقدماتی / اختیاری', 'Introductory / Optional')}
                          </span>
                        </span>
                        {ex && (
                          <span className="font-mono-tabular">
                            {t(`فصل ${ex.chapterNumbers.join('، ')}`, `Ch. ${ex.chapterNumbers.join(', ')}`)}
                          </span>
                        )}
                      </div>
                      <h4 dir="ltr" className="text-sm font-bold text-[#173B59] dark:text-white text-start">
                        {sw.name}
                      </h4>
                      <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                        <strong className="text-[#173B59] dark:text-white">{t('هدف یادگیری:', 'Goal:')} </strong>
                        {t(sw.learningGoalFa, sw.learningGoalEn)}
                      </p>

                      {ex && (
                        <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3 space-y-2">
                          <div className="text-xs font-bold text-[#173B59] dark:text-white">
                            {t(ex.taskTitleFa, ex.taskTitleEn)}
                          </div>
                          <p className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
                            <strong className="text-[#173B59] dark:text-white">{t('پیش‌نیاز دستی:', 'Manual Prerequisite:')} </strong>
                            {t(ex.prerequisiteFa, ex.prerequisiteEn)}
                          </p>
                          <ol className="list-decimal ps-4 space-y-1 text-[11px] text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                            {ex.stepsFa.map((st, idx) => (
                              <li key={idx}>{st}</li>
                            ))}
                          </ol>
                          <p className="text-[11px] text-emerald-800 dark:text-emerald-300">
                            <strong>{t('خروجی تحویلی:', 'Deliverable:')} </strong>
                            {t(ex.deliverableFa, ex.deliverableEn)}
                          </p>
                        </div>
                      )}

                      <p className="text-xs text-[#4A6170] dark:text-[#9CB0BF] leading-relaxed">
                        <strong className="text-[#173B59] dark:text-white">{t('محدودیت آموزشی:', 'Boundary:')} </strong>
                        {t(sw.boundaryWarningFa, sw.boundaryWarningEn)}
                      </p>
                    </div>
                    <div className="pt-2 border-t uni-divider">
                      <a
                        href={sw.officialDocsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007AFF] hover:underline"
                      >
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>{t('مستندات رسمی', 'Official Documentation')}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {refSectionView === 'matrix' && (
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722]/60 overflow-hidden">
              <div className="px-4 py-3 border-b uni-divider flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                  {t('ماتریس فصل‌به‌فصل منابع، ضوابط و تمرین‌های نرم‌افزاری (۱۴ فصل CE-801)', 'Chapter-by-Chapter Resource Matrix (All 14 CE-801 Chapters)')}
                </h4>
                <span className="text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
                  {t('روی هر فصل کلیک کنید تا به سرفصل آن بروید', 'Click any chapter to inspect it')}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-start border-collapse">
                  <thead>
                    <tr className="bg-[#F4F6F8] dark:bg-[#122333] text-[#173B59] dark:text-white border-b uni-divider">
                      <th className="py-2.5 px-3 text-start font-bold whitespace-nowrap">{t('فصل', 'Chapter')}</th>
                      <th className="py-2.5 px-3 text-start font-bold">{t('کتاب اصلی', 'Primary Textbook')}</th>
                      <th className="py-2.5 px-3 text-start font-bold">{t('مکمل حل مسئله / تئوری', 'Supplement')}</th>
                      <th className="py-2.5 px-3 text-start font-bold">{t('استاندارد / راهنما', 'Standard / Manual')}</th>
                      <th className="py-2.5 px-3 text-start font-bold">{t('تمرین نرم‌افزاری', 'Software Exercise')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#647783]/15 dark:divide-[#243B4E]">
                    {FLUID_CHAPTERS_14.map((ch) => {
                      const primaryRef = ch.textbookRefs.find((r) => r.isPrimary);
                      const suppRefs = ch.textbookRefs.filter((r) => !r.isPrimary);
                      const primaryBook = primaryRef ? textbookById.get(primaryRef.bookId) : undefined;
                      const chapterStds = FLUID_OFFICIAL_STANDARDS_AND_GUIDES.filter((s) =>
                        s.chapters.includes(ch.number)
                      );
                      const chapterSw = FLUID_SOFTWARE_EXERCISES.filter((ex) =>
                        ex.chapterNumbers.includes(ch.number)
                      );
                      return (
                        <tr
                          key={ch.id}
                          className="hover:bg-white/80 dark:hover:bg-[#122333]/80 transition-colors align-top"
                        >
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleJumpToChapterNumber(ch.number)}
                              className="text-start font-semibold text-[#007AFF] hover:underline"
                            >
                              <span dir="ltr" className="font-mono-tabular">{ch.code}</span>
                              <span className="block text-[11px] font-normal text-[#173B59] dark:text-[#E6EDF3] max-w-[180px] truncate">
                                {t(ch.titleFa, ch.titleEn)}
                              </span>
                            </button>
                          </td>
                          <td className="py-2.5 px-3 text-[#4A6170] dark:text-[#B9C8D3]">
                            {primaryBook ? (
                              <>
                                <span className="font-medium text-[#173B59] dark:text-white">{primaryBook.authors.split(',')[0]}</span>
                                <span className="block text-[11px]">{t(primaryRef!.chaptersLabelFa, primaryRef!.chaptersLabelEn)}</span>
                              </>
                            ) : '—'}
                          </td>
                          <td className="py-2.5 px-3 text-[#4A6170] dark:text-[#B9C8D3]">
                            {suppRefs.length > 0
                              ? suppRefs
                                  .map((r) => {
                                    const b = textbookById.get(r.bookId);
                                    return b ? `${b.authors.split(',')[0]} (${t(r.chaptersLabelFa, r.chaptersLabelEn)})` : '';
                                  })
                                  .filter(Boolean)
                                  .join(' · ')
                              : '—'}
                          </td>
                          <td className="py-2.5 px-3 text-[#4A6170] dark:text-[#B9C8D3]">
                            {chapterStds.length > 0
                              ? chapterStds.map((s) => s.code).join(' · ')
                              : t('مبانی تئوری دانشگاهی', 'Foundational Theory')}
                          </td>
                          <td className="py-2.5 px-3 text-[#4A6170] dark:text-[#B9C8D3]">
                            {chapterSw.length > 0
                              ? chapterSw.map((ex) => ex.softwareName.split(' (')[0]).join(' · ')
                              : t('استودیوی تعاملی CE-801', 'Live Fluid Studio')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
