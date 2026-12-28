import React, { Suspense, useMemo, useRef } from 'react';
import { BookOpen, Bookmark, Compass, Download, FileText, Trash2, Upload } from 'lucide-react';
import type { Chapter, LangMode, Movie } from '../../contracts/app';
import { getModuleSpec } from '../../data/module_specs';
import { UNIVERSITY_FACULTIES } from '../../data/university_faculties';
import { HOME_STATS } from '../../data/home_catalog_lite';
import { FLUID_CHAPTERS_14 } from '../../data/fluids_course/curriculum_map';
import { UniversityGlassButton } from '../../components/university-glass';
import { EngineeringDiagram } from '../lazy_views';
import { formatBilingual, getChapterDisplay, getMovieDisplay } from '../chapter_display';

export interface SavedModuleEntry {
  chapter: Chapter;
  movie: Movie;
  key: string;
  idx: number;
}

interface ResolvedSavedLesson {
  lessonId: string;
  facultyId: string;
  facultyCode: string;
  facultyFa: string;
  facultyEn: string;
  titleFa: string;
  titleEn: string;
  isBookmarked: boolean;
  note?: string;
}

export interface SavedLibraryViewProps {
  langMode: LangMode;
  uiLang: 'fa' | 'en';
  savedModules: SavedModuleEntry[];
  lessonBookmarks: string[];
  lessonNotes: Record<string, string>;
  completedLessonsCount: number;
  completedModulesCount: number;
  importFeedback: { ok: boolean; fa: string; en: string } | null;
  onOpenHome: () => void;
  onOpenFaculties: (facId?: string | null, lessonId?: string | null) => void;
  onOpenChaptersOverview: () => void;
  onExportProgress: () => void;
  onImportProgressFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onOpenMoviePlayer: (chId: string, movie: Movie, idx?: number) => void;
  onRemoveSaved: (key: string) => void;
  onRemoveLessonBookmark: (lessonId: string) => void;
}

export const SavedLibraryView: React.FC<SavedLibraryViewProps> = ({
  langMode,
  uiLang,
  savedModules,
  lessonBookmarks,
  lessonNotes,
  completedLessonsCount,
  completedModulesCount,
  importFeedback,
  onOpenHome,
  onOpenFaculties,
  onOpenChaptersOverview,
  onExportProgress,
  onImportProgressFile,
  onOpenMoviePlayer,
  onRemoveSaved,
  onRemoveLessonBookmark,
}) => {
  const importFileInputRef = useRef<HTMLInputElement>(null);
  const t = (fa: string, en: string) => formatBilingual(langMode, fa, en);

  const savedLessons = useMemo<ResolvedSavedLesson[]>(() => {
    const bookmarkSet = new Set(lessonBookmarks);
    const allIds = Array.from(new Set([...lessonBookmarks, ...Object.keys(lessonNotes)]));
    if (allIds.length === 0) return [];

    const lookup = new Map<
      string,
      {
        facultyId: string;
        facultyCode: string;
        facultyFa: string;
        facultyEn: string;
        titleFa: string;
        titleEn: string;
      }
    >();

    for (const fac of UNIVERSITY_FACULTIES) {
      for (const st of fac.subtopics) {
        const lid = st.lessonId || st.id;
        if (!lookup.has(lid)) {
          lookup.set(lid, {
            facultyId: fac.id,
            facultyCode: fac.code,
            facultyFa: fac.titleFa,
            facultyEn: fac.titleEn,
            titleFa: st.titleFa,
            titleEn: st.titleEn,
          });
        }
        if (st.id !== lid && !lookup.has(st.id)) {
          lookup.set(st.id, {
            facultyId: fac.id,
            facultyCode: fac.code,
            facultyFa: fac.titleFa,
            facultyEn: fac.titleEn,
            titleFa: st.titleFa,
            titleEn: st.titleEn,
          });
        }
      }
    }

    for (const ch of FLUID_CHAPTERS_14) {
      if (!lookup.has(ch.linkedLessonId)) {
        lookup.set(ch.linkedLessonId, {
          facultyId: 'fac08',
          facultyCode: ch.code,
          facultyFa: 'مهندسی آب و محیط‌زیست',
          facultyEn: 'Water & Environmental Engineering',
          titleFa: `فصل ${ch.number}: ${ch.titleFa}`,
          titleEn: `Ch. ${ch.number}: ${ch.titleEn}`,
        });
      }
    }

    const resolved: ResolvedSavedLesson[] = [];
    for (const id of allIds) {
      const meta = lookup.get(id);
      if (!meta) continue;
      resolved.push({
        lessonId: id,
        ...meta,
        isBookmarked: bookmarkSet.has(id),
        note: lessonNotes[id],
      });
    }
    return resolved;
  }, [lessonBookmarks, lessonNotes]);

  const notesCount = Object.keys(lessonNotes).length;
  const totalBookmarked = savedModules.length + lessonBookmarks.length;
  const hasAnySavedContent = savedLessons.length > 0 || savedModules.length > 0;

  return (
    <div key="saved" className="uni-view-enter space-y-6">
      <div className="uni-panel p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs text-[#647783] dark:text-[#94A8B6] flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenHome}
                className="min-h-11 px-2 -ms-2 inline-flex items-center rounded-lg hover:text-[#173B59] dark:hover:text-white cursor-pointer transition-colors"
              >
                {uiLang === 'fa' ? 'خانه' : 'Home'}
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-[#1A242D] dark:text-white font-semibold">
                {t('نشان‌شده‌ها و پشتیبان', 'Saved & Backup')}
              </span>
            </div>
            <h1 className="uni-h1">
              {t('نشان‌شده‌ها، یادداشت‌ها و پشتیبان پیشرفت', 'Saved Lessons, Notes & Progress Backup')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {t(
                'تمامی درسنامه‌های تکمیل‌شده، نشانک‌ها، یادداشت‌های شخصی، ماژول‌ها و سوابق آزمون در یک فایل JSON یکپارچه ذخیره و بازیابی می‌شوند.',
                'All completed lessons, bookmarks, personal notes, interactive modules, and exam records export and restore together in a single JSON backup.'
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <UniversityGlassButton
              size="md"
              material="tinted"
              onClick={onExportProgress}
              className="min-h-[44px] bg-[#0066D6] hover:bg-[#0055B3] text-white dark:bg-[#0062CC] dark:hover:bg-[#0052AD] dark:text-white font-bold"
            >
              <Download className="w-3.5 h-3.5 text-current" />
              <span>{uiLang === 'fa' ? 'دانلود پشتیبان JSON' : 'Export JSON'}</span>
            </UniversityGlassButton>
            <UniversityGlassButton
              size="md"
              material="clear"
              tint={0.35}
              onClick={() => importFileInputRef.current?.click()}
            >
              <Upload className="w-3.5 h-3.5 text-[#173B59] dark:text-[#7CC4FF]" />
              <span>{uiLang === 'fa' ? 'بازیابی از JSON' : 'Import JSON'}</span>
            </UniversityGlassButton>
            <input
              ref={importFileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={onImportProgressFile}
              className="hidden"
              aria-label={uiLang === 'fa' ? 'انتخاب فایل پشتیبان JSON' : 'Choose backup JSON file'}
            />
          </div>
        </div>

        {/* Clean Unboxed Progress Summary Strip */}
        <div className="pt-3 border-t border-[#647783]/18 dark:border-[#243B4E] flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#4B6170] dark:text-[#A8BDCC]">
          <span>
            <strong className="font-mono-tabular text-[#173B59] dark:text-white">{completedLessonsCount}</strong>{' '}
            {uiLang === 'fa' ? 'درسنامه تکمیل‌شده' : 'lessons completed'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="font-mono-tabular text-[#173B59] dark:text-white">{completedModulesCount}</strong>{' '}
            {uiLang === 'fa' ? 'ماژول تکمیل‌شده' : 'modules completed'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="font-mono-tabular text-[#173B59] dark:text-white">{totalBookmarked}</strong>{' '}
            {uiLang === 'fa' ? 'مورد نشان‌شده' : 'bookmarked'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="font-mono-tabular text-[#173B59] dark:text-white">{notesCount}</strong>{' '}
            {uiLang === 'fa' ? 'یادداشت شخصی' : 'study notes'}
          </span>
        </div>
      </div>

      {importFeedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            importFeedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300'
          }`}
        >
          {uiLang === 'fa' ? importFeedback.fa : importFeedback.en}
        </div>
      )}

      {!hasAnySavedContent ? (
        <div className="lg-card rounded-[24px] p-8 sm:p-10 text-center space-y-4">
          <Compass className="w-8 h-8 text-[#007AFF] mx-auto" />
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
            {uiLang === 'fa'
              ? 'هنوز درسنامه یا ماژولی نشان‌گذاری نکرده‌اید. در هر درسنامه دانشکده‌ها یا ماژول‌های تعاملی روی دکمه «نشان‌گذاری» کلیک کنید تا اینجا ذخیره شود.'
              : 'No lessons or modules saved yet. Bookmark any university lesson or interactive module to access it quickly here.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <UniversityGlassButton
              size="md"
              material="tinted"
              onClick={() => onOpenFaculties(null, null)}
              className="min-h-[44px] bg-[#0066D6] hover:bg-[#0055B3] text-white dark:bg-[#0062CC] dark:hover:bg-[#0052AD] dark:text-white font-bold"
            >
              {t(`مشاهده ${HOME_STATS.totalFaculties.toLocaleString('fa-IR')} دانشکده`, `Browse ${HOME_STATS.totalFaculties} Faculties`)}
            </UniversityGlassButton>
            <UniversityGlassButton
              size="md"
              material="clear"
              tint={0.35}
              onClick={onOpenChaptersOverview}
            >
              {t('۱۶ فصل مقاومت مصالح', '16 Mechanics Chapters')}
            </UniversityGlassButton>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* University Lessons Bookmarks & Personal Notes */}
          {savedLessons.length > 0 && (
            <section aria-label={uiLang === 'fa' ? 'درسنامه‌های نشان‌شده و یادداشت‌ها' : 'Saved lessons and notes'} className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#007AFF]" aria-hidden="true" />
                  <span>{t('درسنامه‌های نشان‌شده و یادداشت‌های شخصی', 'Saved University Lessons & Study Notes')}</span>
                </h2>
                <span className="text-xs font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
                  {savedLessons.length}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedLessons.map((item) => (
                  <article
                    key={item.lessonId}
                    className="lg-card rounded-[22px] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#647783] dark:text-[#94A8B6]">
                        <span className="font-mono-tabular font-semibold text-[#173B59] dark:text-[#7CC4FF]">
                          {item.facultyCode} · {langMode === 'en' ? item.facultyEn : item.facultyFa}
                        </span>
                        <span className="flex items-center gap-1.5 shrink-0">
                          {item.isBookmarked && (
                            <Bookmark className="w-3.5 h-3.5 text-[#007AFF] fill-current" aria-hidden="true" />
                          )}
                          {item.note && (
                            <FileText className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                          )}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenFaculties(item.facultyId, item.lessonId)}
                        className="text-sm font-bold text-[#173B59] dark:text-white hover:text-[#0066D6] dark:hover:text-[#7CC4FF] text-start leading-snug block w-full cursor-pointer transition-colors"
                      >
                        {langMode === 'en' ? item.titleEn : item.titleFa}
                      </button>

                      {item.note && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/18 dark:border-[#243B4E] rounded-xl px-3 py-2 line-clamp-3 leading-relaxed">
                          {item.note}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#647783]/14 dark:border-[#243B4E]">
                      <button
                        type="button"
                        onClick={() => onOpenFaculties(item.facultyId, item.lessonId)}
                        className="min-h-[36px] text-xs font-semibold text-[#0066D6] dark:text-[#7CC4FF] hover:underline cursor-pointer"
                      >
                        {uiLang === 'fa' ? 'باز کردن درسنامه' : 'Open Lesson'}
                      </button>
                      {item.isBookmarked && (
                        <button
                          type="button"
                          onClick={() => onRemoveLessonBookmark(item.lessonId)}
                          className="min-h-[36px] inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{uiLang === 'fa' ? 'حذف نشانک' : 'Remove Bookmark'}</span>
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Bookmarked Interactive Modules */}
          {savedModules.length > 0 && (
            <section aria-label={uiLang === 'fa' ? 'ماژول‌های تعاملی نشان‌شده' : 'Bookmarked interactive modules'} className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-[#007AFF]" aria-hidden="true" />
                  <span>{t('ماژول‌های تعاملی مقاومت مصالح', 'Interactive Mechanics Modules')}</span>
                </h2>
                <span className="text-xs font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
                  {savedModules.length}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedModules.map(({ chapter, movie, key, idx }) => {
                  const disp = getMovieDisplay(chapter.id, movie, langMode, idx);
                  const chDisp = getChapterDisplay(chapter, langMode);
                  return (
                    <div key={key} className="lg-card rounded-[22px] p-4 flex items-center gap-4">
                      <div className="w-24 sm:w-28 aspect-[380/220] rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0">
                        <Suspense
                          fallback={<div className="w-full h-full bg-slate-100/70 dark:bg-slate-800/40" />}
                        >
                          <EngineeringDiagram
                            diagram={getModuleSpec(key).diagram}
                            modKey={key}
                            mode="thumb"
                            langMode={langMode}
                          />
                        </Suspense>
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {langMode === 'en' ? chDisp.enShort : chDisp.faShort} · {disp.primaryCategory}
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenMoviePlayer(chapter.id, movie, idx)}
                          className="text-sm font-bold text-[#173B59] dark:text-white hover:text-[#0066D6] dark:hover:text-[#7CC4FF] text-start truncate block w-full cursor-pointer transition-colors"
                        >
                          {disp.primaryTitle}
                        </button>
                        <div className="flex items-center gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => onOpenMoviePlayer(chapter.id, movie, idx)}
                            className="min-h-[36px] text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] cursor-pointer"
                          >
                            {disp.actionLabel}
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveSaved(key)}
                            className="min-h-[36px] text-xs text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 cursor-pointer transition-colors"
                          >
                            {uiLang === 'fa' ? 'حذف' : 'Remove'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
