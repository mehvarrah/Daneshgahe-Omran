import React, { useEffect, useMemo, useState } from 'react';
import {
  SlidersHorizontal,
  X,
  BookOpen,
  Calculator,
  Compass,
  FlaskConical,
  Headphones,
  LayoutGrid,
  Layers,
  Link2,
  List,
  Search,
  Table2,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { getBalancedTwoColSpan, UniversityFilterStrip } from '../ui/UniversityUiPrimitives';
import { ChopraCover } from '../chopra/ChopraCover';
import { UniversityGlassButton } from '../university-glass';
import type { StandardUniversityLesson } from '../../data/university_lessons_types';
import type { FacultyAssetTarget } from '../../data/university_faculties';
import type { SeismicModeId } from '../../lib/chopra/seismic_calculator';
import {
  CHOPRA_CHAPTER_REGISTRY,
  CHOPRA_CROSS_FACULTY_LINKS,
  CHOPRA_TRACKING_MATRIX,
  FAC07_EXISTING_LESSON_RECONCILIATION,
  type ChopraPartId,
} from '../../data/faculties/fac07/chopra_tracking_matrix';
import {
  computeChopraCourseProgress,
  readCompletedLessonIds,
  readLastStudiedLesson,
  STUDY_PROGRESS_EVENT,
} from '../../lib/learning/study_progress';
import {
  CHOPRA_AUDIO_EPISODES_BY_LESSON_ID,
  filterChopraChapters,
  groupChaptersByPart,
  getFacultyShortLabel,
  toPersianDigits,
} from '../../lib/chopra/chopra_chapter_cards';
import { ChopraChapterCard, ChopraChapterCompactRow, ChopraPartHeader } from '../chopra/ChopraChapterCard';

type SeismicHubTabId = 'roadmap' | 'links' | 'matrix' | 'applied';
type RoadmapViewMode = 'cards' | 'compact';

interface SeismicCoreHubProps {
  langMode: LangMode;
  lessonsMap: Record<string, StandardUniversityLesson>;
  onOpenLesson: (lessonId: string) => void;
  onOpenCrossFacultyLesson: (facultyId: string, lessonId: string) => void;
  onOpenCalculatorMode: (
    calcId: 'seismic_lab' | 'frame_2d' | 'chopra_dynamics',
    seismicMode?: SeismicModeId
  ) => void;
  onNavigateAsset?: (target: FacultyAssetTarget) => void;
}

const PART_FILTER_OPTIONS: { id: 'all' | ChopraPartId; fa: string; en: string }[] = [
  { id: 'all', fa: 'همه (۲۶)', en: 'All (26)' },
  { id: 'part1_sdof', fa: 'بخش ۱ · SDOF (۱–۸)', en: 'Part I · SDOF (1–8)' },
  { id: 'part2_mdof', fa: 'بخش ۲ · MDOF (۹–۱۸)', en: 'Part II · MDOF (9–18)' },
  { id: 'part3_buildings', fa: 'بخش ۳ · ساختمان‌ها (۱۹–۲۳)', en: 'Part III · Buildings (19–23)' },
  { id: 'appendices', fa: 'ضمائم (A–C)', en: 'Appendices (A–C)' },
];

const STATUS_BADGE_FA: Record<string, string> = {
  completed: 'تکمیل‌شده',
  in_progress: 'در حال تکمیل',
  existing_partial: 'پوشش جزئی موجود',
  not_started: 'در برنامه فازهای ۳–۸',
};

export const SeismicCoreHub: React.FC<SeismicCoreHubProps> = ({
  langMode,
  lessonsMap,
  onOpenLesson,
  onOpenCrossFacultyLesson,
  onOpenCalculatorMode,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [activeTab, setActiveTab] = useState<SeismicHubTabId>('roadmap');
  const [partFilter, setPartFilter] = useState<'all' | ChopraPartId>('all');
  const [audioOnly, setAudioOnly] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<RoadmapViewMode>('compact');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [query, setQuery] = useState<string>('');
  const [matrixPartFilter, setMatrixPartFilter] = useState<'all' | ChopraPartId>('part1_sdof');
  const [matrixQuery, setMatrixQuery] = useState<string>('');
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [lastLessonId, setLastLessonId] = useState<string | null>(null);

  useEffect(() => {
    const hydrate = () => {
      setCompletedIds(readCompletedLessonIds());
      const last = readLastStudiedLesson();
      setLastLessonId(last && last.facultyId === 'fac07' ? last.lessonId : null);
    };
    hydrate();
    if (typeof window !== 'undefined') {
      window.addEventListener(STUDY_PROGRESS_EVENT, hydrate);
      return () => window.removeEventListener(STUDY_PROGRESS_EVENT, hydrate);
    }
    return undefined;
  }, []);

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);
  const courseProgress = useMemo(() => computeChopraCourseProgress(completedIds), [completedIds]);
  const totalAudioCount = Object.keys(CHOPRA_AUDIO_EPISODES_BY_LESSON_ID).length;

  const filteredChapters = useMemo(
    () => filterChopraChapters(CHOPRA_CHAPTER_REGISTRY, { partFilter, audioOnly, query }),
    [partFilter, audioOnly, query]
  );

  const groupedParts = useMemo(
    () => groupChaptersByPart(filteredChapters, completedSet),
    [filteredChapters, completedSet]
  );

  const chapterLabel = (id: string) => {
    const number = CHOPRA_CHAPTER_REGISTRY.find((ch) => ch.lessonId === id)?.chapterNumber;
    if (typeof number !== 'number') return number ?? id;
    return isRtl ? 'فصل ' + toPersianDigits(number) : 'Ch. ' + number;
  };
  const lastIndex = CHOPRA_CHAPTER_REGISTRY.findIndex((ch) => ch.lessonId === lastLessonId);
  const unread = (ch: (typeof CHOPRA_CHAPTER_REGISTRY)[number]) => !completedSet.has(ch.lessonId);
  const resumeChapter =
    CHOPRA_CHAPTER_REGISTRY.slice(Math.max(0, lastIndex)).find(unread) ??
    CHOPRA_CHAPTER_REGISTRY.find(unread) ??
    CHOPRA_CHAPTER_REGISTRY[0];

  const filteredMatrixRows = useMemo(() => {
    const q = matrixQuery.trim().toLowerCase();
    return CHOPRA_TRACKING_MATRIX.filter((r) => {
      if (matrixPartFilter !== 'all' && r.partId !== matrixPartFilter) return false;
      if (!q) return true;
      return (
        r.subsectionNumber.toLowerCase().includes(q) ||
        r.subsectionTitleFa.toLowerCase().includes(q) ||
        r.subsectionTitleEn.toLowerCase().includes(q) ||
        r.chapterTitleFa.toLowerCase().includes(q) ||
        r.targetLessonId.toLowerCase().includes(q)
      );
    });
  }, [matrixPartFilter, matrixQuery]);

  const subsectionCountByLesson = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of CHOPRA_TRACKING_MATRIX) {
      map.set(r.targetLessonId, (map.get(r.targetLessonId) || 0) + 1);
    }
    return map;
  }, []);

  return (
    <section id="chopra-course" className="min-w-0 scroll-mt-20 space-y-3">
      <ChopraCover
        fa={isRtl}
        chapter={resumeChapter}
        resuming={resumeChapter.lessonId === lastLessonId && !completedSet.has(lastLessonId)}
        progress={courseProgress}
        onRead={() => onOpenLesson(resumeChapter.lessonId)}
        onLab={() => onOpenCalculatorMode('chopra_dynamics')}
      />
      <nav
        aria-label={isRtl ? 'بخش‌های کتاب چوپرا' : 'Chopra resources'}
        className="flex border-b uni-divider gap-1"
      >
        {(
          [
            ['roadmap', BookOpen, 'فصل‌ها', 'Book'],
            ['applied', FlaskConical, 'کاربردها', 'Applied'],
            ['links', Link2, 'پیوندها', 'Links'],
            ['matrix', Table2, 'ریزفهرست', 'Topics'],
          ] as const
        ).map(([id, Icon, fa, en]) => (
          <button
            type="button"
            key={id}
            aria-pressed={id === activeTab}
            onClick={() => setActiveTab(id)}
            className="flex flex-1 items-center justify-center gap-2 min-h-11 cursor-pointer text-sm font-bold text-[#425c74] dark:text-slate-300 border-b-2 border-transparent aria-pressed:border-[#007aff] aria-pressed:text-[#005abb] dark:aria-pressed:text-[#85caff] hover:bg-[#007aff]/5"
          >
            <Icon className="hidden sm:block" size={17} aria-hidden="true" />
            {isRtl ? fa : en}
          </button>
        ))}
      </nav>

      {activeTab === 'roadmap' && (
        <div className="space-y-4">
          <div className="flex gap-2 items-center text-[#173b59] dark:text-sky-50">
            <label className="flex-1 min-w-0 relative">
              <Search
                size={18}
                aria-hidden="true"
                className="absolute start-3 top-1/2 -translate-y-1/2 text-[#52718c] dark:text-slate-300"
              />
              <input
                type="search"
                data-testid="chopra-chapter-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={isRtl ? 'جست‌وجو در فصل‌های چوپرا' : 'Search Chopra chapters'}
                placeholder={isRtl ? 'فصل یا مبحث' : 'Find a topic'}
                className="w-full ps-10 pe-2 min-h-11 rounded-2xl bg-white/80 dark:bg-[#102539] border uni-divider placeholder:text-[#536d82] dark:placeholder:text-slate-300"
              />
            </label>
            <button
              type="button"
              data-testid="chopra-audio-only-toggle"
              aria-pressed={audioOnly}
              onClick={() => setAudioOnly(!audioOnly)}
              className="lg-btn-clear min-h-11 rounded-2xl px-3 flex items-center gap-1.5 cursor-pointer aria-pressed:bg-[#0062cb]! aria-pressed:text-white! font-bold text-sm"
            >
              <Headphones size={17} aria-hidden="true" />
              {isRtl ? (
                <>
                  <span className="hidden min-[380px]:inline">
                    {toPersianDigits(totalAudioCount)}
                  </span>
                  <span>پادکست</span>
                </>
              ) : (
                <>
                  <span>Audio</span>
                  <span className="hidden min-[380px]:inline">{totalAudioCount}</span>
                </>
              )}
            </button>
            <button
              type="button"
              aria-expanded={filtersOpen}
              aria-controls="chopra-options"
              aria-label={isRtl ? 'انتخاب بخش و نحوهٔ نمایش' : 'Filter by part and change layout'}
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="relative lg-btn-clear size-11 rounded-2xl grid place-items-center cursor-pointer"
            >
              <SlidersHorizontal size={18} aria-hidden="true" />
              {partFilter !== 'all' && (
                <span className="absolute size-2 top-1 end-1 rounded-full bg-[#007aff]" />
              )}
            </button>
          </div>
          <div id="chopra-options" hidden={!filtersOpen}>
            <div className="flex flex-wrap gap-2 items-center justify-between">
              <select
                aria-label={isRtl ? 'بخش کتاب' : 'Book part'}
                value={partFilter}
                onChange={(event) => setPartFilter(event.target.value as typeof partFilter)}
                className="min-h-11 text-base rounded-xl border uni-divider px-2 bg-white text-[#173b59] dark:bg-[#102539] dark:text-slate-100 max-w-full"
              >
                {PART_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt[uiLang]}
                  </option>
                ))}
              </select>
              <div className="flex gap-1" role="group" aria-label={isRtl ? 'نحوهٔ نمایش' : 'Chapter layout'}>
                {(
                  [
                    ['compact', List, 'فهرست', 'Index'],
                    ['cards', LayoutGrid, 'کارت‌ها', 'Cards'],
                  ] as const
                ).map(([mode, Icon, fa, en]) => (
                  <button
                    type="button"
                    key={mode}
                    data-testid={`chopra-view-${mode}`}
                    aria-pressed={viewMode === mode}
                    onClick={() => setViewMode(mode)}
                    className="flex items-center gap-2 min-h-11 px-3 rounded-xl cursor-pointer text-sm text-[#173b59] dark:text-white aria-pressed:bg-[#0062cb] aria-pressed:text-white"
                  >
                    <Icon size={16} aria-hidden="true" />
                    {isRtl ? fa : en}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {partFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setPartFilter('all')}
              className="flex items-center min-h-11 px-3 rounded-xl cursor-pointer text-sm gap-2 bg-[#007aff]/10 text-[#005abb] dark:text-sky-200"
            >
              {PART_FILTER_OPTIONS.find((p) => p.id === partFilter)?.[uiLang]}{' '}
              <X size={16} aria-hidden="true" />
              <span className="sr-only">{isRtl ? 'پاک کردن فیلتر' : 'Clear filter'}</span>
            </button>
          )}

          {/* Empty State when search/filter yields zero chapters */}
          {groupedParts.length === 0 ? (
            <div className="rounded-2xl border border-[#173B59]/14 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0D1B29] p-8 text-center space-y-3">
              <p className="text-sm font-bold text-[#173B59] dark:text-white">
                {uiLang === 'fa'
                  ? 'هیچ فصلی با این فیلتر یا عبارت جست‌وجو پیدا نشد.'
                  : 'No Chopra chapters matched your current filter or search.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setPartFilter('all');
                  setAudioOnly(false);
                  setQuery('');
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#007AFF] hover:bg-[#0066D6] text-white px-4 py-2 text-xs font-bold cursor-pointer transition-colors duration-150"
              >
                {uiLang === 'fa' ? 'نمایش همه ۲۶ فصل و ضمیمه' : 'Reset all filters'}
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {groupedParts.map((group) => (
                <section
                  key={group.meta.id}
                  aria-label={langMode === 'en' ? group.meta.titleEn : group.meta.titleFa}
                  className="space-y-2"
                >
                  {viewMode === 'compact' ? (
                    <h3 className="font-bold text-base text-[#163652] dark:text-sky-100">
                      {isRtl ? group.meta.titleFa : group.meta.titleEn}
                    </h3>
                  ) : (
                    <ChopraPartHeader
                      meta={group.meta}
                      chapterCount={group.chapters.length}
                      completedCount={group.completedCount}
                      audioCount={group.audioCount}
                      langMode={langMode}
                    />
                  )}

                  {viewMode === 'cards' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {group.chapters.map((ch, idx) => {
                        const isDone = completedSet.has(ch.lessonId);
                        const subCount = subsectionCountByLesson.get(ch.lessonId) || 0;
                        const lessonObj = lessonsMap[ch.lessonId];
                        const isFull = lessonObj?.academicExt?.chopraMeta?.phaseStatus === 'full_content';
                        const isCurrent = lastLessonId === ch.lessonId && !isDone;

                        return (
                          <ChopraChapterCard
                            key={ch.lessonId}
                            chapter={ch}
                            subCount={subCount}
                            isDone={isDone}
                            isFull={isFull}
                            isCurrent={isCurrent}
                            langMode={langMode}
                            spanClassName={getBalancedTwoColSpan(idx, group.chapters.length)}
                            onOpenLesson={onOpenLesson}
                            onOpenCrossFacultyLesson={onOpenCrossFacultyLesson}
                          />
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-[#173B59]/14 dark:border-[#243B4E] bg-white dark:bg-[#112232] divide-y divide-[#173B59]/10 dark:divide-white/[0.08] overflow-hidden">
                      {group.chapters.map((ch) => {
                        const isDone = completedSet.has(ch.lessonId);
                        const subCount = subsectionCountByLesson.get(ch.lessonId) || 0;
                        const isCurrent = lastLessonId === ch.lessonId && !isDone;
                        return (
                          <ChopraChapterCompactRow
                            key={ch.lessonId}
                            chapter={ch}
                            subCount={subCount}
                            isDone={isDone}
                            isCurrent={isCurrent}
                            langMode={langMode}
                            onOpenLesson={onOpenLesson}
                          />
                        );
                      })}
                    </div>
                  )}
                </section>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: BIDIRECTIONAL CROSS-FACULTY LINKS (NO DUPLICATION) */}
      {activeTab === 'links' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-[#F2F6FA] dark:bg-[#16293B] border border-[#173B59]/18 dark:border-[#243B4E] p-4 uni-muted text-[#173B59] dark:text-[#CBD6DF]">
            {isRtl
              ? 'هر موضوع را از دو زاویه بخوان. از فصل چوپرا شروع کن و بعد کاربردش را در درس مرتبط ببین.'
              : 'Explore each topic through a Chopra chapter and a related engineering lesson.'}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {CHOPRA_CROSS_FACULTY_LINKS.map((grp, idx) => (
              <div
                key={grp.id}
                className={`uni-inset p-4 space-y-2.5 ${getBalancedTwoColSpan(idx, CHOPRA_CROSS_FACULTY_LINKS.length)}`}
              >
                <button
                  type="button"
                  onClick={() => onOpenCrossFacultyLesson(grp.targetFacultyId, grp.targetLessonId)}
                  className="min-h-11 text-sm font-bold text-[#005abb] dark:text-sky-300 hover:underline inline-flex items-center gap-2 cursor-pointer"
                >
                  <Compass size={17} aria-hidden="true" />
                  {getFacultyShortLabel(grp.targetFacultyId, uiLang)}
                </button>
                <h3 className="uni-h3">{grp.topicTitleFa}</h3>
                <p className="uni-muted">{grp.scientificRationaleFa}</p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {grp.sourceLessonIds.map((chId) => (
                    <button
                      key={`${grp.id}-${chId}`}
                      type="button"
                      onClick={() => onOpenLesson(chId)}
                      className="min-h-11 text-sm font-mono-tabular px-3 py-0.5 rounded-md bg-white dark:bg-[#122333] border border-[#647783]/25 dark:border-[#243B4E] text-[#173B59] dark:text-[#64B5FF] hover:bg-[#173B59] hover:text-white cursor-pointer transition-colors"
                    >
                      {chapterLabel(chId)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CENTRAL 17-COLUMN TRACKING MATRIX AUDIT VIEW */}
      {activeTab === 'matrix' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <UniversityFilterStrip
              activeId={matrixPartFilter}
              onChange={setMatrixPartFilter}
              options={PART_FILTER_OPTIONS.map((opt) => ({
                id: opt.id,
                label: langMode === 'en' ? opt.en : opt.fa,
              }))}
            />
            <input
              type="search"
              value={matrixQuery}
              onChange={(e) => setMatrixQuery(e.target.value)}
              placeholder={uiLang === 'fa' ? 'فیلتر زیربخش...' : 'Filter subsection...'}
              className="w-full sm:w-56 min-h-[42px] px-3 rounded-xl border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-xs text-[#1A242D] dark:text-[#E6EDF3] focus:outline-none focus:border-[#007AFF]"
            />
          </div>

          <div className="uni-table-wrap rounded-xl border border-[#647783]/22 dark:border-[#243B4E]">
            <table className="w-full text-xs text-start border-collapse">
              <thead className="bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-[#E6EDF3]">
                <tr>
                  <th className="p-2.5 text-start font-bold whitespace-nowrap">زیربخش</th>
                  <th className="p-2.5 text-start font-bold">عنوان زیربخش (چوپرا ویرایش ۴)</th>
                  <th className="p-2.5 text-start font-bold whitespace-nowrap">صفحات</th>
                  <th className="p-2.5 text-start font-bold whitespace-nowrap">درس مقصد</th>
                  <th className="p-2.5 text-start font-bold whitespace-nowrap">وضعیت درس‌نامه</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#647783]/18 dark:divide-[#243B4E]">
                {filteredMatrixRows.map((r) => (
                  <tr key={r.topicId} className="hover:bg-[#F4F6F8]/70 dark:hover:bg-[#182C3F]/40">
                    <td className="p-2.5 font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF] whitespace-nowrap">
                      {r.subsectionNumber}
                    </td>
                    <td className="p-2.5">
                      <div className="font-semibold text-[#173B59] dark:text-white">
                        {r.subsectionTitleFa}
                      </div>
                      <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]" dir="ltr">
                        {r.subsectionTitleEn}
                      </div>
                    </td>
                    <td className="p-2.5 font-mono-tabular text-[#647783] dark:text-[#94A8B6] whitespace-nowrap">
                      {r.bookPages}
                    </td>
                    <td className="p-2.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenLesson(r.targetLessonId)}
                        className="font-mono-tabular font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer"
                      >
                        {r.targetLessonId}
                      </button>
                    </td>
                    <td className="p-2.5 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-md bg-[#F4F6F8] dark:bg-[#182C3F] text-[#46555F] dark:text-[#CBD6DF] text-[11px]">
                        {STATUS_BADGE_FA[r.lessonStatus] || r.lessonStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: PRESERVED EXISTING fac07 LESSONS + SHARED LABS */}
      {activeTab === 'applied' && (
        <div className="space-y-5">
          <div className="space-y-2.5">
            <h3 className="uni-h3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#007AFF]" />
              <span>{t('کاربردهای مهندسی زلزله', 'Applied earthquake engineering')}</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {FAC07_EXISTING_LESSON_RECONCILIATION.map((rec, idx) => {
                const l = lessonsMap[rec.existingLessonId];
                return (
                  <div
                    key={rec.existingLessonId}
                    className={`uni-inset p-3.5 space-y-2 ${getBalancedTwoColSpan(idx, FAC07_EXISTING_LESSON_RECONCILIATION.length)}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="uni-kicker-code text-xs">{rec.code}</span>
                      <span className="text-[11px] font-semibold text-[#647783] dark:text-[#94A8B6]">
                        {rec.roleAfterIntegration === 'kept_applied_track'
                          ? uiLang === 'fa'
                            ? 'مسیر کاربردی زلزله'
                            : 'Applied Track'
                          : uiLang === 'fa'
                            ? 'مرور فشرده → چوپرا'
                            : 'Bridge → Chopra'}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-white">
                      {l ? (langMode === 'en' ? l.titleEn : l.titleFa) : rec.existingLessonId}
                    </div>
                    <p className="text-xs text-[#647783] dark:text-[#94A8B6] leading-relaxed">
                      {rec.rationaleFa}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <UniversityGlassButton
                        size="sm"
                        material="tinted"
                        cssOnly
                        onClick={() => onOpenLesson(rec.existingLessonId)}
                        className="bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0284C7] dark:hover:bg-[#0369A1] text-xs"
                      >
                        {uiLang === 'fa' ? 'باز کردن درس پایه' : 'Open Base Lesson'}
                      </UniversityGlassButton>
                      {rec.canonicalChopraTargets.map((cid) => (
                        <button
                          key={`${rec.existingLessonId}-${cid}`}
                          type="button"
                          onClick={() => onOpenLesson(cid)}
                          className="min-h-11 text-sm font-mono-tabular px-3 py-1 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#173B59] dark:text-[#64B5FF] hover:border-[#007AFF]/65 cursor-pointer"
                        >
                          {chapterLabel(cid)}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="uni-h3 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#007AFF]" />
              <span>{t('آزمایشگاه‌های مشترک', 'Shared labs')}</span>
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                className="min-h-12 rounded-2xl bg-[#0062cb] px-3 py-2 font-semibold text-white cursor-pointer hover:bg-[#0054b5]"
                onClick={() => onOpenCalculatorMode('chopra_dynamics')}
              >
                {isRtl ? 'استودیوی دینامیک چوپرا' : 'Chopra dynamics studio'}
              </button>
              {(
                [
                  ['sdof_vibration', 'ارتعاش و تشدید', 'Vibration and resonance'],
                  ['mdof_modal', 'تحلیل مودال و ترکیب مودها', 'Modal analysis and SRSS'],
                  ['equiv_static', 'طیف طرح و استاتیکی معادل', 'Design spectrum and static loads'],
                  ['ductility_torsion', 'شکل‌پذیری و پیچش پلان', 'Ductility and torsion'],
                  ['base_isolation_damping', 'جداسازی پایه', 'Base isolation'],
                ] as const
              ).map(([mode, fa, en]) => (
                <button
                  key={mode}
                  type="button"
                  className="lg-btn-clear min-h-12 rounded-2xl px-3 py-2 cursor-pointer"
                  onClick={() => onOpenCalculatorMode('seismic_lab', mode)}
                >
                  {isRtl ? fa : en}
                </button>
              ))}
              <button
                type="button"
                className="lg-btn-clear min-h-12 rounded-2xl px-3 py-2 cursor-pointer"
                onClick={() => onOpenCrossFacultyLesson('fac02', 'f2_structural_dynamics')}
              >
                {isRtl ? 'تحلیل سازه · دینامیک و نیومارک' : 'Structural dynamics and Newmark'}
              </button>
              <button
                type="button"
                className="lg-btn-clear min-h-12 rounded-2xl px-3 py-2 cursor-pointer"
                onClick={() => onOpenCrossFacultyLesson('fac02', 'f2_fem_basics')}
              >
                {isRtl ? 'تحلیل سازه · اجزای محدود' : 'Finite element analysis'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
