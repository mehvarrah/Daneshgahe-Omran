import React, { Suspense, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Menu,
  Play,
  Search,
  Sigma,
  X,
} from 'lucide-react';
import type { Chapter, LangMode, Movie } from '../../contracts/app';
import type { UniversityFaculty } from '../../data/university_faculties';
import { CHAPTERS_RICH } from '../../data/chapters/chapters_rich';
import {
  FAC01_MOM_TRACK,
  FAC01_STATICS_TRACK,
} from '../../data/faculties/fac01/fac01_core_curriculum';
import { TOPIC_ANIM_META, type TopicAnimId } from '../../data/topic_anim_meta';
import { getModuleSpec } from '../../data/module_specs';
import type { FacultyCurriculumNode } from '../../lib/learning/study_progress';
import { FacultySidebarNav } from '../../components/faculty/FacultySidebarNav';
import { ReaderModeToggleButton } from '../../components/reader/ReaderModeToggleButton';
import { TextbookMath, RichMathText } from '../../components/lesson/TextbookMath';
import { UniversityGlassButton, UniversityGlassTabs } from '../../components/university-glass';
import {
  AppendicesReference,
  ChapterSandbox,
  ChapterStudyGuide,
  DeferredMount,
  EngineeringDiagram,
  TopicAnimationPlayer,
} from '../lazy_views';
import {
  formatBilingual,
  getChapterDisplay,
  getModuleKey,
  getMovieDisplay,
} from '../chapter_display';

export interface ChapterStudioViewProps {
  chapters: Chapter[];
  currentChapter: Chapter;
  prevChapter: Chapter | null;
  nextChapter: Chapter | null;
  ownerFaculty: UniversityFaculty;
  ownerFacultyNodes: FacultyCurriculumNode[];
  langMode: LangMode;
  uiLang: 'fa' | 'en';
  isRtl: boolean;
  completedIds: string[];
  completedLessonIds: string[];
  completedSet: Set<string>;
  savedSet: Set<string>;
  chapterModuleKeysMap: Record<string, string[]>;
  getChapterProgress: (ch: Chapter) => { done: number; total: number };
  onOpenHome: () => void;
  onOpenIntro: () => void;
  onOpenChapter: (chId: string) => void;
  onOpenFaculties: (facId: string | null, lessonId?: string | null) => void;
  onOpenAdvancedTo: (topicId: string) => void;
  onOpenMoviePlayer: (
    chId: string,
    movie: Movie,
    idx?: number,
    initialScene?: number,
    initialPracticeTab?: 'tryone' | 'checkpoint' | 'game'
  ) => void;
  onToggleCompleted: (key: string, e?: React.MouseEvent) => void;
  onToggleSaved: (key: string, e?: React.MouseEvent) => void;
}

export const ChapterStudioView: React.FC<ChapterStudioViewProps> = ({
  chapters,
  currentChapter,
  prevChapter,
  nextChapter,
  ownerFaculty,
  ownerFacultyNodes,
  langMode,
  uiLang,
  isRtl,
  completedIds,
  completedLessonIds,
  completedSet,
  savedSet,
  chapterModuleKeysMap,
  getChapterProgress,
  onOpenHome,
  onOpenIntro,
  onOpenChapter,
  onOpenFaculties,
  onOpenAdvancedTo,
  onOpenMoviePlayer,
  onToggleCompleted,
  onToggleSaved,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<
    'all' | 'example' | 'tryone' | 'checkpoint' | 'theory'
  >('all');
  const [chapterSearch, setChapterSearch] = useState('');
  const [isChapterSwitcherOpen, setIsChapterSwitcherOpen] = useState(false);
  const [chapterSidebarCollapsed, setChapterSidebarCollapsed] = useState(false);
  const [chapterMobileOutlineOpen, setChapterMobileOutlineOpen] = useState(false);
  const [showFormulas, setShowFormulas] = useState(true);
  const [showChapterAnim, setShowChapterAnim] = useState(true);

  const deferredChapterSearch = useDeferredValue(chapterSearch);
  const formulasSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCategoryFilter('all');
    setChapterSearch('');
    setIsChapterSwitcherOpen(false);
  }, [currentChapter.id]);

  const t = (fa: string, en: string) => formatBilingual(langMode, fa, en);
  const currentDisp = getChapterDisplay(currentChapter, langMode);

  const chapterStaticsPrereqs = useMemo(() => {
    if (ownerFaculty.id !== 'fac01') return [];
    const momEntry = FAC01_MOM_TRACK.find((m) => m.chapterId === currentChapter.id);
    if (!momEntry) return [];
    return momEntry.staticsPrereqCodes
      .map((code) => FAC01_STATICS_TRACK.find((s) => s.code === code))
      .filter((item): item is NonNullable<typeof item> => Boolean(item && item.subtopicId));
  }, [ownerFaculty.id, currentChapter.id]);

  const categoryCounts = useMemo(() => {
    const counts = {
      all: currentChapter.movies.length,
      example: 0,
      tryone: 0,
      checkpoint: 0,
      theory: 0,
    };
    currentChapter.movies.forEach((m) => {
      const cat = m.category.toLowerCase();
      if (cat.includes('example')) counts.example += 1;
      if (cat.includes('try one')) counts.tryone += 1;
      if (cat.includes('checkpoint')) counts.checkpoint += 1;
      if (
        cat.includes('theory') ||
        cat.includes('game') ||
        cat.includes('learning') ||
        cat.includes('illustration')
      ) {
        counts.theory += 1;
      }
    });
    return counts;
  }, [currentChapter]);

  const filteredMovies = useMemo(() => {
    return currentChapter.movies
      .map((movie, idx) => ({ movie, idx }))
      .filter(({ movie, idx }) => {
        const catLower = movie.category.toLowerCase();
        const matchesCat =
          categoryFilter === 'all' ||
          (categoryFilter === 'example' && catLower.includes('example')) ||
          (categoryFilter === 'tryone' && catLower.includes('try one')) ||
          (categoryFilter === 'checkpoint' && catLower.includes('checkpoint')) ||
          (categoryFilter === 'theory' &&
            (catLower.includes('theory') ||
              catLower.includes('game') ||
              catLower.includes('learning') ||
              catLower.includes('illustration')));

        if (!matchesCat) return false;
        if (!deferredChapterSearch.trim()) return true;

        const q = deferredChapterSearch.toLowerCase().trim();
        const disp = getMovieDisplay(currentChapter.id, movie, langMode, idx);
        return (
          disp.enTitle.toLowerCase().includes(q) ||
          disp.enComment.toLowerCase().includes(q) ||
          disp.faTitle.toLowerCase().includes(q) ||
          disp.faComment.toLowerCase().includes(q)
        );
      });
  }, [currentChapter, categoryFilter, deferredChapterSearch, langMode]);

  return (
    <div
      key={`chapter-${currentChapter.id}`}
      className="uni-view-enter flex flex-col lg:flex-row gap-6 items-start"
    >
      <FacultySidebarNav
        langMode={langMode}
        activeFaculty={ownerFaculty}
        nodes={ownerFacultyNodes}
        activeNodeKey={`chapter:${currentChapter.id}`}
        completedLessonIds={completedLessonIds}
        completedModuleKeys={completedIds}
        chapterModuleKeysMap={chapterModuleKeysMap}
        onSelectFaculty={(fid) => onOpenFaculties(fid, null)}
        onSelectOverview={() => onOpenFaculties(ownerFaculty.id, null)}
        onSelectNode={(node: FacultyCurriculumNode) => {
          if (node.kind === 'lesson') {
            onOpenFaculties(ownerFaculty.id, node.targetId);
          } else if (node.kind === 'chapter') {
            onOpenChapter(node.targetId);
          } else if (node.kind === 'advanced') {
            onOpenAdvancedTo(node.targetId);
          }
        }}
        collapsed={chapterSidebarCollapsed}
        onToggleCollapse={() => setChapterSidebarCollapsed((c) => !c)}
        mobileOpen={chapterMobileOutlineOpen}
        onCloseMobile={() => setChapterMobileOutlineOpen(false)}
      />

      <div className="flex-1 min-w-0 w-full space-y-6">
        {/* Chapter Header */}
        <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenHome}
                className="hover:text-teal-700 dark:hover:text-teal-400 cursor-pointer"
              >
                {uiLang === 'fa' ? 'خانه' : 'Home'}
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => onOpenFaculties(ownerFaculty.id)}
                className="hover:text-teal-700 dark:hover:text-teal-400 cursor-pointer font-semibold text-teal-700 dark:text-teal-400"
              >
                {uiLang === 'fa'
                  ? `دانشکده ${ownerFaculty.num}: ${ownerFaculty.titleFa}`
                  : `Faculty ${ownerFaculty.num}: ${ownerFaculty.titleEn}`}
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-slate-800 dark:text-slate-200 font-medium">
                {currentDisp.primaryTitle}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <ReaderModeToggleButton
                doc={{
                  id: `chapter:${currentChapter.id}`,
                  titleFa: currentDisp.faTitle,
                  titleEn: currentDisp.enTitle,
                  langMode,
                }}
              />
              <UniversityGlassButton
                size="sm"
                material="clear"
                tint={0.35}
                onClick={() => setChapterMobileOutlineOpen(true)}
                className="lg:hidden"
              >
                <Menu className="w-3.5 h-3.5 text-[#173B59] dark:text-[#7CC4FF]" />
                <span>{uiLang === 'fa' ? 'فهرست دانشکده' : 'Outline'}</span>
              </UniversityGlassButton>
              <UniversityGlassButton
                size="sm"
                material="clear"
                tint={0.35}
                onClick={() => setIsChapterSwitcherOpen((prev) => !prev)}
              >
                <Layers className="w-3.5 h-3.5 text-[#173B59] dark:text-[#7CC4FF]" />
                <span>{uiLang === 'fa' ? 'فصول ۱ تا ۱۶' : 'All 16 Ch.'}</span>
              </UniversityGlassButton>
              {prevChapter && (
                <UniversityGlassButton
                  size="sm"
                  material="clear"
                  tint={0.35}
                  onClick={() => onOpenChapter(prevChapter.id)}
                >
                  {isRtl ? (
                    <ChevronRight className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronLeft className="w-3.5 h-3.5" />
                  )}
                  <span>{uiLang === 'fa' ? 'فصل قبلی' : 'Prev Chapter'}</span>
                </UniversityGlassButton>
              )}
              {nextChapter && (
                <UniversityGlassButton
                  size="sm"
                  material="tinted"
                  onClick={() => onOpenChapter(nextChapter.id)}
                  className="bg-[#0066D6] hover:bg-[#0055B3] text-white dark:bg-[#0062CC] dark:hover:bg-[#0052AD] dark:text-white font-bold"
                >
                  <span>{uiLang === 'fa' ? 'فصل بعدی' : 'Next Chapter'}</span>
                  {isRtl ? (
                    <ChevronLeft className="w-3.5 h-3.5 text-current" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-current" />
                  )}
                </UniversityGlassButton>
              )}
            </div>
          </div>

          {isChapterSwitcherOpen && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D161A] p-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setIsChapterSwitcherOpen(false);
                    onOpenIntro();
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-start border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] hover:border-teal-600 text-teal-700 dark:text-teal-300 font-semibold truncate cursor-pointer"
                >
                  00. {uiLang === 'fa' ? 'مقدمه مصالح' : 'Mechanics Intro'}
                </button>
                {chapters.map((ch) => {
                  const disp = getChapterDisplay(ch, langMode);
                  const isCurrent = ch.id === currentChapter.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        setIsChapterSwitcherOpen(false);
                        onOpenChapter(ch.id);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-start border truncate cursor-pointer ${
                        isCurrent
                          ? 'bg-teal-700 border-teal-700 text-white font-semibold'
                          : 'bg-white dark:bg-[#111D22] border-slate-200 dark:border-slate-700 hover:border-teal-600 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {ch.num !== null ? String(ch.num).padStart(2, '0') : 'A'}.{' '}
                      {langMode === 'en' ? disp.enShort : disp.faShort}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {currentDisp.primaryTitle}
              </h1>
              {langMode === 'bi' && (
                <div className="text-sm font-medium text-teal-700 dark:text-teal-400" dir="ltr">
                  {currentDisp.enTitle}
                </div>
              )}
              {CHAPTERS_RICH[currentChapter.id] && (
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  {langMode === 'en'
                    ? CHAPTERS_RICH[currentChapter.id].subtitleEn
                    : CHAPTERS_RICH[currentChapter.id].subtitleFa}
                </p>
              )}
              <p className="text-xs text-slate-500 dark:text-slate-400 pt-1 font-mono-tabular">
                {currentChapter.movies.length}{' '}
                {uiLang === 'fa' ? 'ماژول آموزشی' : 'modules'} ·{' '}
                {getChapterProgress(currentChapter).done}{' '}
                {uiLang === 'fa' ? 'تکمیل شده' : 'completed'}
              </p>

              {chapterStaticsPrereqs.length > 0 && (
                <div className="pt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs">
                  <span className="font-bold text-[#173B59] dark:text-[#7CC4FF]">
                    {uiLang === 'fa' ? 'پیش‌نیاز استاتیک:' : 'Statics Prerequisites:'}
                  </span>
                  {chapterStaticsPrereqs.map((prereq) => (
                    <button
                      key={prereq.code}
                      type="button"
                      onClick={() => onOpenFaculties('fac01', prereq.subtopicId!)}
                      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-[#173B59]/15 dark:border-white/15 bg-slate-50 dark:bg-slate-800/70 hover:border-[#007AFF] text-[#0F273B] dark:text-[#E6EDF3] hover:text-[#007AFF] dark:hover:text-[#64B5FF] transition-colors cursor-pointer"
                    >
                      <span dir="ltr" className="font-mono-tabular font-bold text-[#007AFF] dark:text-[#64B5FF]">
                        {prereq.code}
                      </span>
                      <span>{langMode === 'en' ? prereq.titleEn.split(',')[0] : prereq.titleFa.split('،')[0]}</span>
                    </button>
                  ))}
                </div>
              )}

              {currentChapter.id === 'ch16' && (
                <div className="mt-2 rounded-lg border border-[#007AFF]/20 bg-[#007AFF]/[0.04] dark:bg-[#0A84FF]/[0.08] px-3 py-2 text-xs text-[#223546] dark:text-[#CBD6DF] leading-relaxed">
                  {uiLang === 'fa'
                    ? 'مرجع رسمی درسنامه ۱۶بخشی این مبحث در دروس استاتیک ST-108 (مرکز سطح) و ST-109 (ممان اینرسی سطح) قرار دارد؛ این فصل مجموعه تمرین‌های تعاملی و جداول پیوست مقاطع است.'
                    : 'Canonical 16-section textbook lessons live in Statics ST-108 (Centroids) and ST-109 (Moments of Inertia); this chapter provides interactive drills and reference section appendices.'}
                </div>
              )}
            </div>

            <div className="flex flex-col sm:items-end gap-2 shrink-0">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                <input
                  type="text"
                  value={chapterSearch}
                  onChange={(e) => setChapterSearch(e.target.value)}
                  placeholder={t('فیلتر در این فصل...', 'Filter this chapter...')}
                  className="w-full ps-9 pe-8 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
                />
                {chapterSearch && (
                  <button
                    type="button"
                    onClick={() => setChapterSearch('')}
                    className="absolute top-1/2 -translate-y-1/2 end-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <UniversityGlassButton
                size="sm"
                material="clear"
                tint={0.35}
                onClick={() => setShowFormulas((p) => !p)}
              >
                <Sigma className="w-3.5 h-3.5 text-[#173B59] dark:text-[#7CC4FF]" />
                <span>
                  {showFormulas
                    ? uiLang === 'fa'
                      ? 'بستن درسنامه، فرمول‌ها و شبیه‌ساز'
                      : 'Hide Study Guide, Formulas & Lab'
                    : uiLang === 'fa'
                      ? 'نمایش درسنامه، فرمول‌ها و شبیه‌ساز'
                      : 'Show Study Guide, Formulas & Lab'}
                </span>
              </UniversityGlassButton>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="overflow-x-auto no-scrollbar max-w-full">
              <UniversityGlassTabs<'all' | 'example' | 'tryone' | 'checkpoint' | 'theory'>
                aria-label={uiLang === 'fa' ? 'فیلتر نوع ماژول' : 'Filter module type'}
                size="sm"
                value={categoryFilter}
                onValueChange={setCategoryFilter}
                options={(
                  [
                    { id: 'all', fa: 'همه', en: 'All', count: categoryCounts.all },
                    { id: 'example', fa: 'مثال‌ها', en: 'Examples', count: categoryCounts.example },
                    {
                      id: 'tryone',
                      fa: 'تمرین تعاملی',
                      en: 'Interactive Practice',
                      count: categoryCounts.tryone,
                    },
                    {
                      id: 'checkpoint',
                      fa: 'چک‌پوینت',
                      en: 'Checkpoints',
                      count: categoryCounts.checkpoint,
                    },
                    {
                      id: 'theory',
                      fa: 'تئوری و بازی',
                      en: 'Theory & Games',
                      count: categoryCounts.theory,
                    },
                  ] as const
                ).map((tab) => ({
                  value: tab.id,
                  label: (
                    <span className="inline-flex items-center gap-1.5">
                      <span>{uiLang === 'fa' ? tab.fa : tab.en}</span>
                      <span className="font-mono-tabular text-[11px] opacity-75">({tab.count})</span>
                    </span>
                  ),
                }))}
              />
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono-tabular">
                {uiLang === 'fa'
                  ? `نمایش ${filteredMovies.length} از ${currentChapter.movies.length} ماژول`
                  : `Showing ${filteredMovies.length} of ${currentChapter.movies.length}`}
              </span>
              {CHAPTERS_RICH[currentChapter.id] && (
                <UniversityGlassButton
                  size="sm"
                  material="clear"
                  tint={0.35}
                  onClick={() => {
                    if (!showFormulas) setShowFormulas(true);
                    setTimeout(() => {
                      formulasSectionRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      });
                    }, 60);
                  }}
                >
                  {uiLang === 'fa' ? 'درسنامه جامع و پارامترها ↓' : 'Full Study Guide & Params ↓'}
                </UniversityGlassButton>
              )}
            </div>
          </div>
        </div>

        {/* Chapter-Specific 3D & Blueprint Animation */}
        {currentChapter.id in TOPIC_ANIM_META && (
          <section className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                <Activity className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                <span>
                  {uiLang === 'fa'
                    ? `انیمیشن اختصاصی ${TOPIC_ANIM_META[currentChapter.id as TopicAnimId].fa}`
                    : `Topic Animation: ${TOPIC_ANIM_META[currentChapter.id as TopicAnimId].en}`}
                </span>
              </div>
              <UniversityGlassButton
                size="sm"
                material="clear"
                tint={0.35}
                onClick={() => setShowChapterAnim((v) => !v)}
              >
                {showChapterAnim
                  ? uiLang === 'fa'
                    ? 'جمع‌کردن انیمیشن'
                    : 'Collapse Animation'
                  : uiLang === 'fa'
                    ? 'نمایش انیمیشن سه‌بعدی فصل'
                    : 'Show Chapter 3D Animation'}
              </UniversityGlassButton>
            </div>
            {showChapterAnim && (
              <DeferredMount
                delayMs={180}
                fallback={
                  <div className="min-h-[340px] rounded-xl bg-slate-100/70 dark:bg-slate-800/40 animate-pulse flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                    {uiLang === 'fa'
                      ? 'در حال آماده‌سازی انیمیشن سه‌بعدی فصل...'
                      : 'Preparing chapter 3D animation...'}
                  </div>
                }
              >
                <Suspense
                  fallback={
                    <div className="min-h-[340px] rounded-xl bg-slate-100/70 dark:bg-slate-800/40 animate-pulse flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                      {uiLang === 'fa'
                        ? 'در حال بارگذاری انیمیشن سه‌بعدی فصل...'
                        : 'Loading chapter 3D animation...'}
                    </div>
                  }
                >
                  <TopicAnimationPlayer
                    topicId={currentChapter.id as TopicAnimId}
                    langMode={langMode}
                    compact
                  />
                </Suspense>
              </DeferredMount>
            )}
          </section>
        )}

        {/* Modules Grid */}
        {filteredMovies.length === 0 ? (
          <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {uiLang === 'fa'
                ? 'در این فصل ماژولی با این دسته‌بندی وجود ندارد.'
                : 'No modules match this category in this chapter.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('all');
                setChapterSearch('');
              }}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white cursor-pointer"
            >
              {uiLang === 'fa' ? 'نمایش همه ماژول‌ها' : 'Reset Filters'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredMovies.map(({ movie, idx }) => {
              const disp = getMovieDisplay(currentChapter.id, movie, langMode, idx);
              const modKey = getModuleKey(currentChapter.id, movie.file, idx);
              const modSpec = getModuleSpec(modKey);
              const isDone = completedSet.has(modKey);
              const isSaved = savedSet.has(modKey);
              const targetScene =
                categoryFilter === 'tryone' || categoryFilter === 'checkpoint'
                  ? 2
                  : categoryFilter === 'theory' && modSpec.gameType
                    ? 2
                    : categoryFilter === 'example'
                      ? 1
                      : undefined;
              const targetSubTab =
                categoryFilter === 'tryone'
                  ? ('tryone' as const)
                  : categoryFilter === 'checkpoint'
                    ? ('checkpoint' as const)
                    : categoryFilter === 'theory' && modSpec.gameType
                      ? ('game' as const)
                      : undefined;

              return (
                <article
                  key={`${movie.file}-${idx}`}
                  className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 hover:border-teal-600/70 dark:hover:border-teal-500/70 rounded-xl overflow-hidden transition-colors flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() =>
                      onOpenMoviePlayer(currentChapter.id, movie, idx, targetScene, targetSubTab)
                    }
                    className="block w-full aspect-[380/220] bg-slate-50 dark:bg-[#0C161A] border-b border-slate-100 dark:border-slate-800 overflow-hidden relative group cursor-pointer"
                  >
                    <div className="w-full h-full group-hover:scale-[1.02] transition-transform duration-300">
                      <Suspense
                        fallback={<div className="w-full h-full bg-slate-100/70 dark:bg-slate-800/40" />}
                      >
                        <EngineeringDiagram
                          diagram={modSpec.diagram}
                          modKey={modKey}
                          mode="thumb"
                          langMode={langMode}
                        />
                      </Suspense>
                    </div>
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                        <span>{disp.primaryCategory}</span>
                        {isDone && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                              {uiLang === 'fa' ? 'تکمیل‌شده' : 'Completed'}
                            </span>
                          </>
                        )}
                      </div>

                      <h2 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenMoviePlayer(
                              currentChapter.id,
                              movie,
                              idx,
                              targetScene,
                              targetSubTab
                            )
                          }
                          className="text-start hover:text-teal-700 dark:hover:text-teal-400 transition-colors cursor-pointer"
                        >
                          {disp.primaryTitle}
                        </button>
                      </h2>

                      {disp.secondaryTitle && (
                        <div className="text-xs font-medium text-teal-700/85 dark:text-teal-400/85" dir="ltr">
                          {disp.secondaryTitle}
                        </div>
                      )}

                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {disp.primaryComment}
                      </p>

                      {disp.secondaryComment && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed" dir="ltr">
                          {disp.secondaryComment}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenMoviePlayer(
                            currentChapter.id,
                            movie,
                            idx,
                            targetScene,
                            targetSubTab
                          )
                        }
                        className="lg-btn-tinted min-h-[44px] px-4 py-2 rounded-full text-xs font-bold bg-[#0066D6] hover:bg-[#0055B3] text-white dark:bg-[#0062CC] dark:hover:bg-[#0052AD] dark:text-white transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>
                          {categoryFilter === 'tryone'
                            ? uiLang === 'fa'
                              ? 'شروع تمرین تعاملی'
                              : 'Start Practice'
                            : categoryFilter === 'checkpoint'
                              ? uiLang === 'fa'
                                ? 'شروع چک‌پوینت'
                                : 'Start Checkpoint'
                              : categoryFilter === 'example'
                                ? uiLang === 'fa'
                                  ? 'مشاهده مثال عددی'
                                  : 'Open Example'
                                : disp.actionLabel}
                        </span>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => onToggleCompleted(modKey, e)}
                          title={
                            uiLang === 'fa'
                              ? 'علامت‌گذاری به عنوان تکمیل‌شده'
                              : 'Mark completed'
                          }
                          className={`p-2 rounded-lg transition-colors cursor-pointer ${
                            isDone
                              ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40'
                              : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={(e) => onToggleSaved(modKey, e)}
                          title={uiLang === 'fa' ? 'نشان‌گذاری ماژول' : 'Bookmark module'}
                          className={`p-2 rounded-lg transition-colors cursor-pointer ${
                            isSaved
                              ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40'
                              : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Chapter Textbook Study Guide + Bilingual Equations + Interactive Sandbox */}
        {showFormulas && CHAPTERS_RICH[currentChapter.id] && (
          <div ref={formulasSectionRef} className="space-y-5 pt-2">
            <Suspense
              fallback={
                <div className="h-32 rounded-2xl bg-slate-100/70 dark:bg-slate-800/40 animate-pulse" />
              }
            >
              <ChapterStudyGuide
                chapterMeta={CHAPTERS_RICH[currentChapter.id]}
                langMode={langMode}
              />
            </Suspense>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CHAPTERS_RICH[currentChapter.id].formulas.map((f, idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      <RichMathText
                        text={
                          langMode === 'bi'
                            ? `${f.labelFa} · ${f.labelEn}`
                            : langMode === 'fa'
                              ? f.labelFa
                              : f.labelEn
                        }
                      />
                    </span>
                  </div>
                  <div
                    dir="ltr"
                    className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 flex items-center justify-center text-teal-800 dark:text-teal-300 overflow-x-auto"
                  >
                    <TextbookMath expr={f.eq} displayMode size="md" defer />
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    <RichMathText text={langMode === 'en' ? f.varsEn : f.varsFa} />
                  </div>
                </div>
              ))}
            </div>

            <Suspense
              fallback={
                <div className="h-48 rounded-2xl bg-slate-100/70 dark:bg-slate-800/40 animate-pulse" />
              }
            >
              <ChapterSandbox chapterId={currentChapter.id} langMode={langMode} />
            </Suspense>
          </div>
        )}

        {/* Embedded Full Appendices Tables & Composite Section Builder inside Chapter 16 */}
        {currentChapter.id === 'ch16' && <AppendicesReference langMode={langMode} />}

        {/* Bottom Prev / Next Chapter Progression Bar */}
        <nav
          aria-label={uiLang === 'fa' ? 'ناوبری پایان فصل' : 'Bottom chapter navigation'}
          className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          {prevChapter ? (
            <button
              type="button"
              onClick={() => onOpenChapter(prevChapter.id)}
              className="text-start p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0D161A] hover:border-teal-600 transition-colors flex items-center gap-3 cursor-pointer"
            >
              {isRtl ? (
                <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" />
              ) : (
                <ChevronLeft className="w-5 h-5 text-slate-500 shrink-0" />
              )}
              <div className="min-w-0 space-y-0.5">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'فصل قبلی' : 'Previous Chapter'}
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {getChapterDisplay(prevChapter, langMode).primaryTitle}
                </div>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenFaculties(ownerFaculty.id)}
              className="text-start p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0D161A] hover:border-teal-600 transition-colors flex items-center gap-3 cursor-pointer"
            >
              {isRtl ? (
                <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" />
              ) : (
                <ChevronLeft className="w-5 h-5 text-slate-500 shrink-0" />
              )}
              <div className="min-w-0 space-y-0.5">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'بازگشت به دانشکده' : 'Faculty Overview'}
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {langMode === 'en' ? ownerFaculty.titleEn : ownerFaculty.titleFa}
                </div>
              </div>
            </button>
          )}

          {nextChapter ? (
            <button
              type="button"
              onClick={() => onOpenChapter(nextChapter.id)}
              className="text-start p-4 rounded-xl border border-teal-700 bg-teal-700 hover:bg-teal-800 text-white transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="text-[11px] font-semibold text-teal-100">
                  {uiLang === 'fa' ? 'فصل بعدی' : 'Next Chapter'}
                </div>
                <div className="text-sm font-bold text-white truncate">
                  {getChapterDisplay(nextChapter, langMode).primaryTitle}
                </div>
              </div>
              {isRtl ? (
                <ChevronLeft className="w-5 h-5 text-white shrink-0" />
              ) : (
                <ChevronRight className="w-5 h-5 text-white shrink-0" />
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenFaculties(ownerFaculty.id)}
              className="text-start p-4 rounded-xl border border-teal-700 bg-teal-700 hover:bg-teal-800 text-white transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="text-[11px] font-semibold text-teal-100">
                  {uiLang === 'fa' ? 'پایان فصول مقاومت مصالح' : 'End of Mechanics Chapters'}
                </div>
                <div className="text-sm font-bold text-white truncate">
                  {uiLang === 'fa' ? 'بازگشت به دانشکده ۱' : 'Return to Faculty 1'}
                </div>
              </div>
              {isRtl ? (
                <ChevronLeft className="w-5 h-5 text-white shrink-0" />
              ) : (
                <ChevronRight className="w-5 h-5 text-white shrink-0" />
              )}
            </button>
          )}
        </nav>
      </div>
    </div>
  );
};
