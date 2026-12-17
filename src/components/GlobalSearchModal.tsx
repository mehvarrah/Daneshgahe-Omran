import React, { Suspense, lazy, memo, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Building2, Search, X } from 'lucide-react';
import { UNIVERSITY_FACULTIES } from '../data/university_faculties';
import { CALCULATORS, type CalculatorId } from '../data/calculators_catalog';
import { FA_CHAPTERS, FA_MOVIES, translateCategory } from '../data/translations_fa';
import { getModuleSpec } from '../data/module_specs';
import { FLUID_CHAPTERS_14 } from '../data/fluids_course/curriculum_map';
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
  const deferredQuery = useDeferredValue(globalQuery);
  const searchInputRef = useRef<HTMLInputElement>(null);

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

  const globalFacultyResults = useMemo(() => {
    const q = deferredQuery.toLowerCase().trim();
    if (!q) return [];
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
      const facHit =
        fac.titleFa.toLowerCase().includes(q) ||
        fac.titleEn.toLowerCase().includes(q) ||
        fac.code.toLowerCase().includes(q) ||
        fac.summaryFa.toLowerCase().includes(q) ||
        fac.summaryEn.toLowerCase().includes(q);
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
        if (st.titleFa.toLowerCase().includes(q) || st.titleEn.toLowerCase().includes(q)) {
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
      const chHit =
        ch.code.toLowerCase().includes(q) ||
        ch.titleFa.toLowerCase().includes(q) ||
        ch.titleEn.toLowerCase().includes(q) ||
        ch.searchKeywords.some((kw) => kw.toLowerCase().includes(q));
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
  }, [deferredQuery]);

  const globalCalcResults = useMemo(() => {
    const q = deferredQuery.toLowerCase().trim();
    if (!q) return [];
    return CALCULATORS.filter(
      (c) =>
        c.fa.toLowerCase().includes(q) ||
        c.en.toLowerCase().includes(q) ||
        c.chapterRef.toLowerCase().includes(q) ||
        c.num.includes(q)
    );
  }, [deferredQuery]);

  const globalResults = useMemo(() => {
    const q = deferredQuery.toLowerCase().trim();
    if (!q) return [];
    const results: { chapter: Chapter; movie: Movie; idx: number }[] = [];
    chapters.forEach((ch) => {
      const chFa = (FA_CHAPTERS[ch.id] || '').toLowerCase();
      ch.movies.forEach((m, idx) => {
        const disp = getMovieDisplay(ch.id, m, idx);
        const hit =
          disp.enTitle.toLowerCase().includes(q) ||
          disp.enComment.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q) ||
          ch.title.toLowerCase().includes(q) ||
          chFa.includes(q) ||
          disp.faTitle.toLowerCase().includes(q) ||
          disp.faComment.toLowerCase().includes(q);
        if (hit) {
          results.push({ chapter: ch, movie: m, idx });
        }
      });
    });
    return results;
  }, [deferredQuery, chapters, langMode]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.14 }}
      className="fixed inset-0 z-50 bg-[#0C2133]/58 backdrop-blur-sm flex items-start justify-center pt-6 sm:pt-16 px-3 sm:px-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: -8 }}
        transition={{ duration: 0.14 }}
        className="w-full max-w-2xl lg-surface-elevated rounded-[28px] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-[#647783]/20 dark:border-[#243B4E] flex items-center gap-3">
          <Search className="w-4 h-4 text-[#007AFF] shrink-0" />
          <input
            ref={searchInputRef}
            type="text"
            value={globalQuery}
            onChange={(e) => setGlobalQuery(e.target.value)}
            placeholder={
              uiLang === 'fa'
                ? 'جستجو در دانشکده‌ها، آزمایشگاه‌ها و دروس (مثلاً زلزله، بتن، پل)...'
                : 'Search faculties, solvers & modules (e.g. seismic, bridge, Mohr)...'
            }
            className="flex-1 bg-transparent text-base sm:text-sm text-[#1A242D] dark:text-white focus:outline-none placeholder:text-[#647783] min-h-[40px]"
          />
          <button
 type="button"
 onClick={onClose}
 aria-label={uiLang === 'fa' ? 'بستن پنجره جستجو' : 'Close search'}
 className="lg-btn-clear min-h-[38px] min-w-[38px] rounded-full flex items-center justify-center text-[#4B6170] hover:text-[#0F273B] dark:text-[#A8BDCC] dark:hover:text-white cursor-pointer"
 >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[70vh] sm:max-h-96 overflow-y-auto p-2.5 space-y-2">
          {!deferredQuery.trim() ? (
            <div className="p-8 text-center text-xs text-[#647783] dark:text-[#94A8B6]">
              {uiLang === 'fa'
                ? 'نام دانشکده، سرفصل درسی، آزمایشگاه محاسباتی (۰۱ تا ۲۸) یا کد ماژول (M1.1) را تایپ کنید.'
                : 'Type a faculty, subtopic, engineering solver (01–28), or module code (e.g. M1.1).'}
            </div>
          ) : globalFacultyResults.length === 0 && globalCalcResults.length === 0 && globalResults.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#647783] dark:text-[#94A8B6]">
              {uiLang === 'fa' ? 'نتیجه‌ای یافت نشد.' : 'No matching items found.'}
            </div>
          ) : (
            <>
              {globalFacultyResults.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2.5 pt-1 text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF]">
                    {uiLang === 'fa' ? 'دانشکده‌ها و دروس تخصصی' : 'Faculties & Academic Subtopics'}
                  </div>
                  {globalFacultyResults.slice(0, 8).map((hit, idx) => (
                    <button
 key={`${hit.facultyId}-${hit.subtopicId || 'fac'}-${idx}`}
 type="button"
 onClick={() => {
 onClose();
 onSelectFaculty(hit.facultyId, hit.subtopicId || null);
 }}
 className="w-full text-start p-2.5 rounded-xl hover:bg-[#F4F6F8] dark:hover:bg-[#182C3F] transition-colors flex items-center gap-3 cursor-pointer"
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
                  ))}
                </div>
              )}

              {globalCalcResults.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2.5 pt-1 text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF]">
                    {uiLang === 'fa' ? 'آزمایشگاه‌ها و ماشین‌حساب‌ها (۲۸)' : 'Engineering Calculators (28)'}
                  </div>
                  {globalCalcResults.slice(0, 6).map((calc) => (
                    <button
 key={calc.id}
 type="button"
 onClick={() => {
 onClose();
 onSelectCalculator(calc.id);
 }}
 className="w-full text-start p-2.5 rounded-xl hover:bg-[#F4F6F8] dark:hover:bg-[#182C3F] transition-colors flex items-center gap-3 cursor-pointer"
 >
                      <div className="w-10 h-10 rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] flex items-center justify-center shrink-0 font-mono-tabular text-xs font-bold text-[#007AFF]">
                        {calc.num}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[#1A242D] dark:text-white truncate">
                          {langMode === 'en' ? calc.en : calc.fa}
                        </div>
                        <div className="text-[11px] text-[#647783] dark:text-[#94A8B6] truncate font-mono-tabular">
                          {calc.chapterRef}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {globalResults.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2.5 pt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {uiLang === 'fa' ? 'ماژول‌های پایه (۱۶۴)' : 'Core Foundation Modules (164)'}
                  </div>
                  {globalResults.slice(0, 12).map(({ chapter, movie, idx }) => {
                    const disp = getMovieDisplay(chapter.id, movie, idx);
                    const chFa = FA_CHAPTERS[chapter.id] || chapter.title;
                    const modKey = getModuleKey(chapter.id, movie.file, idx);
                    return (
                      <button
 key={`${chapter.id}-${movie.file}-${idx}`}
 type="button"
 onClick={() => onOpenMoviePlayer(chapter.id, movie, idx)}
 className="w-full text-start p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-3 cursor-pointer"
 >
                        <div className="w-16 aspect-[380/220] rounded-md border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0">
                          <Suspense fallback={<div className="w-full h-full bg-slate-100/70 dark:bg-slate-800/40" />}>
                            <EngineeringDiagram diagram={getModuleSpec(modKey).diagram} modKey={modKey} mode="thumb" langMode={langMode} />
                          </Suspense>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {disp.primaryTitle}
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
      </motion.div>
    </motion.div>
  );
});
GlobalSearchModal.displayName = 'GlobalSearchModal';
