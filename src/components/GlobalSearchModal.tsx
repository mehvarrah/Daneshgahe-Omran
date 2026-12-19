import React, { Suspense, lazy, memo, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Building2, Calculator, Film, Search, X } from 'lucide-react';
import { UNIVERSITY_FACULTIES } from '../data/university_faculties';
import { CALCULATORS, type CalculatorId } from '../data/calculators_catalog';
import { FA_CHAPTERS, FA_MOVIES, translateCategory } from '../data/translations_fa';
import { getModuleSpec } from '../data/module_specs';
import { FLUID_CHAPTERS_14 } from '../data/fluids_course/curriculum_map';
import { matchesSearchTokens, tokenizeSearchQuery } from '../platform/search_normalize';
import type { LangMode } from './ChapterSandbox';
import type { Chapter, Movie } from '../contracts/app';

const EngineeringDiagram = lazy(() =>
  import('./EngineeringDiagram').then((m) => ({ default: m.EngineeringDiagram }))
);

interface GlobalSearchModalProps {
  langMode: LangMode;
  chapters: Chapter[];
  onClose: () => void;
  onSelectFaculty: (facId: string, lessonId: string | null) => void;
  onSelectCalculator: (calcId: CalculatorId) => void;
  onOpenMoviePlayer: (chId: string, movie: Movie, idx?: number) => void;
}

type SearchCategory = 'all' | 'faculties' | 'calculators' | 'modules';

type FlatSearchAction =
  | {
      id: string;
      kind: 'faculty';
      facultyId: string;
      facultyCode: string;
      facultyFa: string;
      facultyEn: string;
      subtopicId?: string;
      titleFa: string;
      titleEn: string;
    }
  | {
      id: string;
      kind: 'calculator';
      calcId: CalculatorId;
      num: string;
      fa: string;
      en: string;
      chapterRef: string;
    }
  | {
      id: string;
      kind: 'module';
      chapter: Chapter;
      movie: Movie;
      idx: number;
    };

const QUICK_SUGGESTIONS: ReadonlyArray<{ fa: string; en: string }> = [
  { fa: 'بتن‌آرمه', en: 'Concrete' },
  { fa: 'دایره مور', en: 'Mohr Circle' },
  { fa: 'قاب ۲بعدی', en: 'Frame 2D' },
  { fa: 'مکانیک خاک', en: 'Soil Mechanics' },
  { fa: 'طیف زلزله', en: 'Seismic' },
  { fa: 'تیر و برش', en: 'Beam Shear' },
];

function getModuleKey(chId: string, file: string, idx?: number): string {
  if (chId === 'ch12' && idx === 13) return 'ch12/m12_14_dup';
  return `${chId}/${file}`;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = memo(({
  langMode,
  chapters,
  onClose,
  onSelectFaculty,
  onSelectCalculator,
  onOpenMoviePlayer,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [globalQuery, setGlobalQuery] = useState<string>('');
  const [category, setCategory] = useState<SearchCategory>('all');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const deferredQuery = useDeferredValue(globalQuery);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => searchInputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, []);

  const getMovieDisplay = (chId: string, movie: Movie, idx?: number) => {
    const isCh12Dup = chId === 'ch12' && idx === 13;
    const safeEnTitle =
      isCh12Dup || movie.title.trim() === ':'
        ? 'M12.14: Stress Element Orientation Sketching'
        : movie.title;
    const tr = isCh12Dup
      ? {
          title: 'M12.14: ترسیم المان تبدیل تنش',
          comment: 'ترسیم طرحواره‌های مناسب برای جهت‌گیری تنش‌های اصلی و بیشینه برش.',
        }
      : FA_MOVIES[`${chId}/${movie.file}`];

    const faTitle = tr ? tr.title : safeEnTitle;
    const faComment = tr ? tr.comment : movie.comment;
    const faCategory = translateCategory(movie.category);

    return {
      faTitle,
      enTitle: safeEnTitle,
      faComment,
      enComment: movie.comment,
      primaryTitle: langMode === 'en' ? safeEnTitle : faTitle,
      secondaryTitle: langMode === 'bi' ? safeEnTitle : '',
      primaryCategory:
        langMode === 'bi'
          ? `${faCategory} · ${movie.category}`
          : langMode === 'en'
          ? movie.category
          : faCategory,
    };
  };

  const queryTokens = useMemo(() => tokenizeSearchQuery(deferredQuery), [deferredQuery]);

  const globalFacultyResults = useMemo(() => {
    if (queryTokens.length === 0) return [];
    const hits: {
      facultyId: string;
      facultyCode: string;
      facultyFa: string;
      facultyEn: string;
      subtopicId?: string;
      titleFa: string;
      titleEn: string;
      hasLesson?: boolean;
    }[] = [];

    UNIVERSITY_FACULTIES.forEach((fac) => {
      const facHit = matchesSearchTokens(queryTokens, [
        fac.titleFa,
        fac.titleEn,
        fac.code,
        fac.summaryFa,
        fac.summaryEn,
        fac.id,
      ]);
      if (facHit) {
        hits.push({
          facultyId: fac.id,
          facultyCode: fac.code,
          facultyFa: fac.titleFa,
          facultyEn: fac.titleEn,
          titleFa: fac.titleFa,
          titleEn: fac.titleEn,
        });
      }
      fac.subtopics.forEach((st) => {
        if (
          matchesSearchTokens(queryTokens, [
            st.titleFa,
            st.titleEn,
            fac.code,
            fac.titleFa,
            fac.titleEn,
            st.id,
          ])
        ) {
          hits.push({
            facultyId: fac.id,
            facultyCode: fac.code,
            facultyFa: fac.titleFa,
            facultyEn: fac.titleEn,
            subtopicId: st.hasLesson ? (st.lessonId || st.id) : undefined,
            titleFa: st.titleFa,
            titleEn: st.titleEn,
            hasLesson: st.hasLesson,
          });
        }
      });
    });

    FLUID_CHAPTERS_14.forEach((ch) => {
      const chHit = matchesSearchTokens(queryTokens, [
        ch.code,
        ch.titleFa,
        ch.titleEn,
        `فصل ${ch.number}`,
        `ch ${ch.number}`,
        ...ch.searchKeywords,
      ]);
      if (chHit) {
        hits.push({
          facultyId: 'fac08',
          facultyCode: ch.code,
          facultyFa: 'مکانیک سیالات (CE-801)',
          facultyEn: 'Fluid Mechanics (CE-801)',
          subtopicId: ch.linkedLessonId,
          titleFa: `فصل ${ch.number}: ${ch.titleFa}`,
          titleEn: `Ch. ${ch.number}: ${ch.titleEn}`,
          hasLesson: true,
        });
      }
    });

    return hits;
  }, [queryTokens]);

  const globalCalcResults = useMemo(() => {
    if (queryTokens.length === 0) return [];
    return CALCULATORS.filter((c) =>
      matchesSearchTokens(queryTokens, [c.fa, c.en, c.chapterRef, c.num, c.id])
    );
  }, [queryTokens]);

  const globalResults = useMemo(() => {
    if (queryTokens.length === 0) return [];
    const results: { chapter: Chapter; movie: Movie; idx: number }[] = [];
    chapters.forEach((ch) => {
      const chFa = FA_CHAPTERS[ch.id] || '';
      ch.movies.forEach((m, idx) => {
        const disp = getMovieDisplay(ch.id, m, idx);
        const hit = matchesSearchTokens(queryTokens, [
          disp.enTitle,
          disp.enComment,
          m.category,
          ch.title,
          chFa,
          ch.id,
          disp.faTitle,
          disp.faComment,
        ]);
        if (hit) {
          results.push({ chapter: ch, movie: m, idx });
        }
      });
    });
    return results;
  }, [queryTokens, chapters, langMode]);

  const visibleFaculties = useMemo(
    () =>
      category === 'all' || category === 'faculties'
        ? globalFacultyResults.slice(0, category === 'faculties' ? 16 : 8)
        : [],
    [category, globalFacultyResults]
  );

  const visibleCalcs = useMemo(
    () =>
      category === 'all' || category === 'calculators'
        ? globalCalcResults.slice(0, category === 'calculators' ? 16 : 6)
        : [],
    [category, globalCalcResults]
  );

  const visibleModules = useMemo(
    () =>
      category === 'all' || category === 'modules'
        ? globalResults.slice(0, category === 'modules' ? 20 : 12)
        : [],
    [category, globalResults]
  );

  const flatActions = useMemo<FlatSearchAction[]>(() => {
    const list: FlatSearchAction[] = [];
    visibleFaculties.forEach((hit, idx) => {
      list.push({
        id: `fac-${hit.facultyId}-${hit.subtopicId || 'root'}-${idx}`,
        kind: 'faculty',
        facultyId: hit.facultyId,
        facultyCode: hit.facultyCode,
        facultyFa: hit.facultyFa,
        facultyEn: hit.facultyEn,
        subtopicId: hit.subtopicId,
        titleFa: hit.titleFa,
        titleEn: hit.titleEn,
      });
    });
    visibleCalcs.forEach((calc) => {
      list.push({
        id: `calc-${calc.id}`,
        kind: 'calculator',
        calcId: calc.id,
        num: calc.num,
        fa: calc.fa,
        en: calc.en,
        chapterRef: calc.chapterRef,
      });
    });
    visibleModules.forEach(({ chapter, movie, idx }) => {
      list.push({
        id: `mod-${chapter.id}-${movie.file}-${idx}`,
        kind: 'module',
        chapter,
        movie,
        idx,
      });
    });
    return list;
  }, [visibleFaculties, visibleCalcs, visibleModules]);

  useEffect(() => {
    setActiveIndex(0);
  }, [deferredQuery, category]);

  useEffect(() => {
    const el = itemRefs.current[activeIndex];
    if (el) {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex]);

  const executeAction = (action: FlatSearchAction) => {
    if (action.kind === 'faculty') {
      onClose();
      onSelectFaculty(action.facultyId, action.subtopicId || null);
    } else if (action.kind === 'calculator') {
      onClose();
      onSelectCalculator(action.calcId);
    } else {
      onClose();
      onOpenMoviePlayer(action.chapter.id, action.movie, action.idx);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (flatActions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatActions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + flatActions.length) % flatActions.length);
    } else if (e.key === 'Enter') {
      const target = flatActions[activeIndex];
      if (target) {
        e.preventDefault();
        executeAction(target);
      }
    }
  };

  const totalHits = globalFacultyResults.length + globalCalcResults.length + globalResults.length;
  const facOffset = 0;
  const calcOffset = visibleFaculties.length;
  const modOffset = visibleFaculties.length + visibleCalcs.length;
  const activeOptionId = flatActions[activeIndex]?.id;

  return (
    <div
      className="uni-drawer-backdrop fixed inset-0 z-50 bg-[#0C2133]/58 backdrop-blur-sm flex items-start justify-center pt-4 sm:pt-14 px-3 sm:px-4"
      onClick={onClose}
      onKeyDown={handleKeyDown}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={uiLang === 'fa' ? 'جستجوی سراسری دانشگاه عمران' : 'Global university search'}
        className="uni-view-enter w-full max-w-2xl lg-surface-elevated rounded-[24px] sm:rounded-[28px] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="px-4 py-3 border-b border-[#647783]/20 dark:border-[#243B4E] flex items-center gap-2.5">
          <Search className="w-4 h-4 text-[#007AFF] shrink-0" aria-hidden="true" />
          <input
            ref={searchInputRef}
            type="text"
            role="combobox"
            aria-expanded={flatActions.length > 0}
            aria-controls="global-search-results"
            aria-activedescendant={activeOptionId}
            aria-label={uiLang === 'fa' ? 'عبارت جستجو' : 'Search query'}
            value={globalQuery}
            onChange={(e) => setGlobalQuery(e.target.value)}
            placeholder={
              uiLang === 'fa'
                ? 'جستجو در دانشکده‌ها، درسنامه‌ها، آزمایشگاه‌ها و ماژول‌ها...'
                : 'Search faculties, lessons, solvers & modules (e.g. seismic, Mohr)...'
            }
            className="flex-1 min-w-0 bg-transparent text-base sm:text-sm text-[#1A242D] dark:text-white focus:outline-none placeholder:text-[#647783] min-h-[44px]"
          />
          {globalQuery && (
            <button
              type="button"
              onClick={() => {
                setGlobalQuery('');
                searchInputRef.current?.focus();
              }}
              aria-label={uiLang === 'fa' ? 'پاک کردن عبارت جستجو' : 'Clear search query'}
              className="min-h-[36px] px-2.5 rounded-lg text-xs font-medium text-[#4B6170] hover:text-[#0F273B] dark:text-[#A8BDCC] dark:hover:text-white hover:bg-[#173B59]/8 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              {uiLang === 'fa' ? 'پاک' : 'Clear'}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={uiLang === 'fa' ? 'بستن پنجره جستجو' : 'Close search'}
            className="lg-btn-clear min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center text-[#4B6170] hover:text-[#0F273B] dark:text-[#A8BDCC] dark:hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Category Filter Tabs when query is active */}
        {queryTokens.length > 0 && (
          <div className="px-3.5 py-2 border-b border-[#647783]/15 dark:border-[#243B4E] flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
            <div role="tablist" aria-label={uiLang === 'fa' ? 'فیلتر نتایج جستجو' : 'Search filters'} className="flex items-center gap-1 shrink-0">
              {(
                [
                  { id: 'all', fa: `همه (${totalHits})`, en: `All (${totalHits})` },
                  { id: 'faculties', fa: `دروس (${globalFacultyResults.length})`, en: `Lessons (${globalFacultyResults.length})` },
                  { id: 'calculators', fa: `آزمایشگاه (${globalCalcResults.length})`, en: `Solvers (${globalCalcResults.length})` },
                  { id: 'modules', fa: `ماژول (${globalResults.length})`, en: `Modules (${globalResults.length})` },
                ] as const
              ).map((tab) => {
                const active = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(tab.id)}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#173B59] text-white dark:bg-[#0A84FF] dark:text-white'
                        : 'text-[#4B6170] dark:text-[#A8BDCC] hover:bg-[#173B59]/8 dark:hover:bg-white/10'
                    }`}
                  >
                    {uiLang === 'fa' ? tab.fa : tab.en}
                  </button>
                );
              })}
            </div>
            <span className="hidden sm:inline text-[11px] text-[#647783] dark:text-[#94A8B6] shrink-0">
              {uiLang === 'fa' ? '↑↓ انتخاب · Enter ورود · Esc بستن' : '↑↓ Move · Enter Open · Esc Close'}
            </span>
          </div>
        )}

        {/* Results / Starter Panel */}
        <div
          id="global-search-results"
          role="listbox"
          className="max-h-[68vh] sm:max-h-[420px] overflow-y-auto p-2.5 space-y-2"
        >
          {queryTokens.length === 0 ? (
            <div className="p-5 sm:p-6 space-y-4">
              <p className="text-xs text-[#647783] dark:text-[#94A8B6] leading-relaxed">
                {uiLang === 'fa'
                  ? 'نام دانشکده، سرفصل درسی، آزمایشگاه محاسباتی (۰۱ تا ۲۸) یا کد ماژول (M1.1) را با فارسی یا انگلیسی تایپ کنید — نیم‌فاصله و اعداد فارسی به‌طور خودکار تطبیق داده می‌شوند.'
                  : 'Type any faculty, lesson, SI engineering solver (01–28), or module code (e.g. M1.1). Multi-word bilingual search is supported.'}
              </p>
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-[#173B59] dark:text-[#7CC4FF]">
                  {uiLang === 'fa' ? 'جستجوهای پیشنهادی برای شروع' : 'Popular Quick Searches'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {QUICK_SUGGESTIONS.map((s) => {
                    const label = uiLang === 'fa' ? s.fa : s.en;
                    return (
                      <button
                        key={s.en}
                        type="button"
                        onClick={() => {
                          setGlobalQuery(label);
                          searchInputRef.current?.focus();
                        }}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-xs font-medium text-[#173B59] dark:text-[#D9E8F5] hover:border-[#007AFF] hover:text-[#0066D6] dark:hover:text-[#7CC4FF] transition-colors cursor-pointer"
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : flatActions.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <p className="text-xs font-semibold text-[#1A242D] dark:text-white">
                {uiLang === 'fa' ? 'نتیجه‌ای با این عبارت یافت نشد.' : 'No matching items found.'}
              </p>
              <p className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                {uiLang === 'fa'
                  ? 'کلمه کوتاه‌تری امتحان کنید یا تب «همه» را انتخاب کنید.'
                  : 'Try a shorter keyword or switch back to the All tab.'}
              </p>
            </div>
          ) : (
            <>
              {visibleFaculties.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2.5 pt-1 text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF]">
                    {uiLang === 'fa' ? 'دانشکده‌ها و درسنامه‌های تخصصی' : 'Faculties & Academic Lessons'}
                  </div>
                  {visibleFaculties.map((hit, idx) => {
                    const flatIdx = facOffset + idx;
                    const isActive = flatIdx === activeIndex;
                    const action = flatActions[flatIdx];
                    return (
                      <button
                        key={action.id}
                        id={action.id}
                        ref={(el) => {
                          itemRefs.current[flatIdx] = el;
                        }}
                        role="option"
                        aria-selected={isActive}
                        type="button"
                        onMouseEnter={() => setActiveIndex(flatIdx)}
                        onClick={() => executeAction(action)}
                        className={`w-full min-h-[48px] text-start p-2.5 rounded-xl transition-colors flex items-center gap-3 cursor-pointer ${
                          isActive
                            ? 'bg-[#007AFF]/10 dark:bg-[#0A84FF]/20 ring-1 ring-[#007AFF]/35'
                            : 'hover:bg-[#F4F6F8] dark:hover:bg-[#182C3F]'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] flex items-center justify-center shrink-0">
                          <Building2 className="w-4 h-4 text-[#173B59] dark:text-[#64B5FF]" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-[#1A242D] dark:text-white truncate">
                            {langMode === 'en' ? hit.titleEn : hit.titleFa}
                          </div>
                          <div className="text-[11px] text-[#647783] dark:text-[#94A8B6] truncate">
                            {hit.facultyCode} · {langMode === 'en' ? hit.facultyEn : hit.facultyFa}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {visibleCalcs.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2.5 pt-1 text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF]">
                    {uiLang === 'fa' ? 'آزمایشگاه‌ها و ماشین‌حساب‌های مهندسی (۲۸)' : 'Engineering Solvers & Labs (28)'}
                  </div>
                  {visibleCalcs.map((calc, idx) => {
                    const flatIdx = calcOffset + idx;
                    const isActive = flatIdx === activeIndex;
                    const action = flatActions[flatIdx];
                    return (
                      <button
                        key={action.id}
                        id={action.id}
                        ref={(el) => {
                          itemRefs.current[flatIdx] = el;
                        }}
                        role="option"
                        aria-selected={isActive}
                        type="button"
                        onMouseEnter={() => setActiveIndex(flatIdx)}
                        onClick={() => executeAction(action)}
                        className={`w-full min-h-[48px] text-start p-2.5 rounded-xl transition-colors flex items-center gap-3 cursor-pointer ${
                          isActive
                            ? 'bg-[#007AFF]/10 dark:bg-[#0A84FF]/20 ring-1 ring-[#007AFF]/35'
                            : 'hover:bg-[#F4F6F8] dark:hover:bg-[#182C3F]'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] flex items-center justify-center shrink-0 font-mono-tabular text-xs font-bold text-[#007AFF]">
                          {calc.num}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-[#1A242D] dark:text-white truncate flex items-center gap-1.5">
                            <Calculator className="w-3.5 h-3.5 text-[#007AFF] shrink-0" aria-hidden="true" />
                            <span className="truncate">{langMode === 'en' ? calc.en : calc.fa}</span>
                          </div>
                          <div className="text-[11px] text-[#647783] dark:text-[#94A8B6] truncate font-mono-tabular">
                            {calc.chapterRef}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {visibleModules.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2.5 pt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {uiLang === 'fa' ? 'ماژول‌های تعاملی مقاومت مصالح (۱۶۴)' : 'Core Mechanics Modules (164)'}
                  </div>
                  {visibleModules.map(({ chapter, movie, idx }, mIdx) => {
                    const flatIdx = modOffset + mIdx;
                    const isActive = flatIdx === activeIndex;
                    const action = flatActions[flatIdx];
                    const disp = getMovieDisplay(chapter.id, movie, idx);
                    const chFa = FA_CHAPTERS[chapter.id] || chapter.title;
                    const modKey = getModuleKey(chapter.id, movie.file, idx);
                    return (
                      <button
                        key={action.id}
                        id={action.id}
                        ref={(el) => {
                          itemRefs.current[flatIdx] = el;
                        }}
                        role="option"
                        aria-selected={isActive}
                        type="button"
                        onMouseEnter={() => setActiveIndex(flatIdx)}
                        onClick={() => executeAction(action)}
                        className={`w-full min-h-[52px] text-start p-2.5 rounded-xl transition-colors flex items-center gap-3 cursor-pointer ${
                          isActive
                            ? 'bg-[#007AFF]/10 dark:bg-[#0A84FF]/20 ring-1 ring-[#007AFF]/35'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="w-16 aspect-[380/220] rounded-md border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0">
                          <Suspense fallback={<div className="w-full h-full bg-slate-100/70 dark:bg-slate-800/40" />}>
                            <EngineeringDiagram diagram={getModuleSpec(modKey).diagram} modKey={modKey} mode="thumb" langMode={langMode} />
                          </Suspense>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate flex items-center gap-1.5">
                            <Film className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                            <span className="truncate">{disp.primaryTitle}</span>
                          </div>
                          {disp.secondaryTitle && (
                            <div className="text-[11px] text-teal-700 dark:text-teal-400 truncate" dir="ltr">
                              {disp.secondaryTitle}
                            </div>
                          )}
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {langMode === 'en' ? chapter.title : chFa} · {disp.primaryCategory}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
});
GlobalSearchModal.displayName = 'GlobalSearchModal';
