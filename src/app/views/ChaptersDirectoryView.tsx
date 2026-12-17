import React, { useDeferredValue, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Search, X } from 'lucide-react';
import type { Chapter, LangMode } from '../../contracts/app';
import { CHAPTERS_RICH } from '../../data/chapters_rich';
import { FA_CHAPTERS } from '../../data/translations_fa';
import { TextbookMath, RichMathText } from '../../components/TextbookMath';
import { UniversityGlassButton } from '../../components/university-glass';
import { formatBilingual, getChapterDisplay } from '../chapter_display';

export interface ChaptersDirectoryViewProps {
  chapters: Chapter[];
  langMode: LangMode;
  uiLang: 'fa' | 'en';
  getChapterProgress: (ch: Chapter) => { done: number; total: number };
  onOpenHome: () => void;
  onOpenFaculties: (facId: string | null) => void;
  onOpenIntro: () => void;
  onOpenChapter: (chId: string) => void;
}

export const ChaptersDirectoryView: React.FC<ChaptersDirectoryViewProps> = ({
  chapters,
  langMode,
  uiLang,
  getChapterProgress,
  onOpenHome,
  onOpenFaculties,
  onOpenIntro,
  onOpenChapter,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearch = useDeferredValue(searchQuery);
  const t = (fa: string, en: string) => formatBilingual(langMode, fa, en);

  const filteredChapters = useMemo(() => {
    const q = deferredSearch.toLowerCase().trim();
    if (!q) return chapters;
    return chapters.filter((ch) => {
      const rich = CHAPTERS_RICH[ch.id];
      const faTitle = (FA_CHAPTERS[ch.id] || '').toLowerCase();
      return (
        ch.title.toLowerCase().includes(q) ||
        faTitle.includes(q) ||
        ch.id.includes(q) ||
        (rich &&
          (rich.subtitleFa.toLowerCase().includes(q) ||
            rich.subtitleEn.toLowerCase().includes(q) ||
            rich.topics.some(
              (tp) => tp.fa.toLowerCase().includes(q) || tp.en.toLowerCase().includes(q)
            )))
      );
    });
  }, [deferredSearch, chapters]);

  return (
    <motion.div
      key="chapters-overview"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.16 }}
      className="space-y-6"
    >
      <div className="uni-panel p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <button type="button" onClick={onOpenHome} className="hover:text-teal-700 cursor-pointer">
              {uiLang === 'fa' ? 'خانه' : 'Home'}
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => onOpenFaculties('fac01')}
              className="hover:text-teal-700 cursor-pointer"
            >
              {uiLang === 'fa' ? 'دانشکده ۱ (استاتیک و مصالح)' : 'Faculty 1 (Statics & Mechanics)'}
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-slate-800 dark:text-slate-200 font-medium">
              {uiLang === 'fa' ? '۱۶ فصل پایه' : '16 Core Chapters'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <UniversityGlassButton
              size="sm"
              material="clear"
              tint={0.35}
              icon={<BookOpen className="w-3.5 h-3.5 text-[#173B59] dark:text-[#7CC4FF]" />}
              iconPosition="start"
              onClick={onOpenIntro}
            >
              {uiLang === 'fa' ? 'فصل ۰: مقدمه مقاومت مصالح' : 'Ch. 0: Intro'}
            </UniversityGlassButton>
            <UniversityGlassButton
              size="sm"
              material="clear"
              onClick={() => onOpenFaculties('fac01')}
            >
              {uiLang === 'fa' ? 'ورود به دانشکده ۱' : 'Faculty 1'}
            </UniversityGlassButton>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="uni-h1">
              {t(
                'نقشه جامع ۱۶ فصل پایه مقاومت مصالح (دانشکده ۱)',
                'Core Mechanics of Materials · 16-Chapter Directory'
              )}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {t(
                'فهرست مباحث کلیدی، روابط اصلی و تمام ۱۶۴ ماژول تعاملی به صورت دوزبانه.',
                'Browse key engineering topics, core formulas, and all 164 interactive modules across 16 chapters.'
              )}
            </p>
          </div>

          <div className="relative w-full sm:w-72 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('فیلتر فصل یا مبحث...', 'Filter chapters or topics...')}
              className="uni-input !ps-9 !pe-8 !rounded-full sm:text-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 -translate-y-1/2 end-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {filteredChapters.map((ch) => {
          const disp = getChapterDisplay(ch, langMode);
          const rich = CHAPTERS_RICH[ch.id];
          const { done, total } = getChapterProgress(ch);

          return (
            <section key={ch.id} className="lg-card rounded-[24px] p-5 space-y-4">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b uni-divider pb-4">
                <div className="space-y-1">
                  <div className="text-xs font-mono-tabular text-[#173B59] dark:text-[#64B5FF] font-semibold">
                    {rich?.code || ch.id.toUpperCase()} · {total}{' '}
                    {uiLang === 'fa' ? 'ماژول' : 'modules'} · {done}{' '}
                    {uiLang === 'fa' ? 'تکمیل‌شده' : 'done'}
                  </div>
                  <h2 className="text-lg font-bold text-[#173B59] dark:text-white">
                    {disp.primaryTitle}
                  </h2>
                  {langMode === 'bi' && (
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400" dir="ltr">
                      {disp.enTitle}
                    </div>
                  )}
                  {rich && (
                    <div className="space-y-1 pt-1">
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                        {langMode === 'bi'
                          ? `${rich.subtitleFa} — ${rich.subtitleEn}`
                          : langMode === 'fa'
                            ? rich.subtitleFa
                            : rich.subtitleEn}
                      </p>
                      <div
                        className="text-[11px] font-mono-tabular text-slate-400 dark:text-slate-500"
                        dir="ltr"
                      >
                        {rich.references}
                      </div>
                    </div>
                  )}
                </div>

                <UniversityGlassButton
                  size="md"
                  material="tinted"
                  onClick={() => onOpenChapter(ch.id)}
                  className="bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-bold shrink-0"
                >
                  {t('باز کردن آزمایشگاه و ماژول‌ها', 'Open Chapter Studio')}
                </UniversityGlassButton>
              </div>

              {rich && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-6 space-y-1.5">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {t('سرفصل‌های کلیدی', 'Key Topics')}
                    </div>
                    <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                      {rich.topics.map((tp, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-teal-700 dark:text-teal-400 font-mono-tabular">•</span>
                          <span>
                            {langMode === 'bi'
                              ? `${tp.fa} (${tp.en})`
                              : langMode === 'fa'
                                ? tp.fa
                                : tp.en}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lg:col-span-6 space-y-2">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {t('روابط کلیدی فصل', 'Core Equations')}
                    </div>
                    <div className="space-y-1.5">
                      {rich.formulas.map((f, i) => (
                        <div
                          key={i}
                          className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            <RichMathText text={langMode === 'en' ? f.labelEn : f.labelFa} />
                          </span>
                          <div dir="ltr" className="text-teal-800 dark:text-teal-300">
                            <TextbookMath expr={f.eq} displayMode size="xs" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </motion.div>
  );
};
