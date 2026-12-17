import React, { Suspense, useRef } from 'react';
import { motion } from 'motion/react';
import { Compass, Download, Upload } from 'lucide-react';
import type { Chapter, LangMode, Movie } from '../../contracts/app';
import { getModuleSpec } from '../../data/module_specs';
import { UniversityGlassButton } from '../../components/university-glass';
import { EngineeringDiagram } from '../lazy_views';
import { formatBilingual, getChapterDisplay, getMovieDisplay } from '../chapter_display';

export interface SavedModuleEntry {
  chapter: Chapter;
  movie: Movie;
  key: string;
  idx: number;
}

export interface SavedLibraryViewProps {
  langMode: LangMode;
  uiLang: 'fa' | 'en';
  savedModules: SavedModuleEntry[];
  importFeedback: { ok: boolean; fa: string; en: string } | null;
  onOpenHome: () => void;
  onOpenChaptersOverview: () => void;
  onExportProgress: () => void;
  onImportProgressFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onOpenMoviePlayer: (chId: string, movie: Movie, idx?: number) => void;
  onRemoveSaved: (key: string) => void;
}

export const SavedLibraryView: React.FC<SavedLibraryViewProps> = ({
  langMode,
  uiLang,
  savedModules,
  importFeedback,
  onOpenHome,
  onOpenChaptersOverview,
  onExportProgress,
  onImportProgressFile,
  onOpenMoviePlayer,
  onRemoveSaved,
}) => {
  const importFileInputRef = useRef<HTMLInputElement>(null);
  const t = (fa: string, en: string) => formatBilingual(langMode, fa, en);

  return (
    <motion.div
      key="saved"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.16 }}
      className="space-y-6"
    >
      <div className="uni-panel p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs text-[#647783] dark:text-[#94A8B6] flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenHome}
              className="hover:text-[#173B59] dark:hover:text-white cursor-pointer"
            >
              {uiLang === 'fa' ? 'خانه' : 'Home'}
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-[#1A242D] dark:text-white font-semibold">
              {t('نشان‌شده‌ها و پشتیبان', 'Saved & Backup')}
            </span>
          </div>
          <h1 className="uni-h1">
            {t('ماژول‌های نشان‌شده و پشتیبان پیشرفت', 'Bookmarked Modules & Progress Backup')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t(
              'پیشرفت مطالعه به‌صورت محلی در مرورگر ذخیره می‌شود. می‌توانید خروجی JSON بگیرید یا فایل پشتیبان را بازیابی کنید.',
              'Study progress is stored locally in your browser. Export or restore a JSON backup anytime.'
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <UniversityGlassButton
            size="md"
            material="tinted"
            onClick={onExportProgress}
            className="bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-bold"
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

      {importFeedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            importFeedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300'
          }`}
        >
          {uiLang === 'fa' ? importFeedback.fa : importFeedback.en}
        </div>
      )}

      {savedModules.length === 0 ? (
        <div className="lg-card rounded-[24px] p-10 text-center space-y-3">
          <Compass className="w-8 h-8 text-[#007AFF] mx-auto" />
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {uiLang === 'fa'
              ? 'هنوز ماژولی نشان‌گذاری نکرده‌اید. روی آیکون بوکمارک در هر ماژول کلیک کنید.'
              : 'No modules saved yet. Click the bookmark icon on any module card to save it here.'}
          </p>
          <UniversityGlassButton
            size="md"
            material="tinted"
            onClick={onOpenChaptersOverview}
            className="bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-bold mx-auto"
          >
            {t('مشاهده کل فصول', 'Browse All Chapters')}
          </UniversityGlassButton>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {savedModules.map(({ chapter, movie, key, idx }) => {
            const disp = getMovieDisplay(chapter.id, movie, langMode, idx);
            const chDisp = getChapterDisplay(chapter, langMode);
            return (
              <div key={key} className="lg-card rounded-[22px] p-4 flex items-center gap-4">
                <div className="w-28 aspect-[380/220] rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0">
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
                    className="text-sm font-bold text-[#173B59] dark:text-white hover:text-[#0066D6] dark:hover:text-[#7CC4FF] text-start truncate block w-full cursor-pointer"
                  >
                    {disp.primaryTitle}
                  </button>
                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenMoviePlayer(chapter.id, movie, idx)}
                      className="text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] cursor-pointer"
                    >
                      {disp.actionLabel}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveSaved(key)}
                      className="text-xs text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      {uiLang === 'fa' ? 'حذف' : 'Remove'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};
