import React, { useMemo, useState } from 'react';
import { BookMarked, Search, Volume2 } from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  FAC13_MSC1264_GRAMMAR_BANK,
  FAC13_MSC1264_IDIOMS_BANK,
  FAC13_MSC1264_VOCAB_BANK,
  type Msc1264BankCategory,
  type Msc1264ExamYearTag,
} from '../../data/faculties/fac13/fac13_msc1264_bank';
import { FAC13_BIBLIOGRAPHY } from '../../data/faculties/fac13/fac13_bibliography';
import { isSpeechSupported, speakEnglish } from '../../lib/english/english_speech';

interface EnglishMsc1264BankPanelProps {
  langMode: LangMode;
  accent: 'en-US' | 'en-GB';
  speechRate: number;
  onOpenLesson: (lessonId: string) => void;
}

const YEAR_OPTIONS: readonly Msc1264ExamYearTag[] = [1405, 1404, 1403, 1402, 1401, 1400];

const normalizeSearch = (s: string) =>
  s
    .toLowerCase()
    .replace(/\u064A/g, '\u06CC')
    .replace(/\u0643/g, '\u06A9')
    .replace(/\u200C/g, ' ')
    .trim();

export const EnglishMsc1264BankPanel: React.FC<EnglishMsc1264BankPanelProps> = ({
  langMode,
  accent,
  speechRate,
  onOpenLesson,
}) => {
  const isEnOnly = langMode === 'en';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | Msc1264BankCategory>('all');
  const [yearFilter, setYearFilter] = useState<'all' | Msc1264ExamYearTag>('all');
  const speechOk = isSpeechSupported();

  const bibMap = useMemo(
    () => new Map(FAC13_BIBLIOGRAPHY.map((b) => [b.id, b])),
    []
  );

  const allLexicon = useMemo(
    () => [...FAC13_MSC1264_VOCAB_BANK, ...FAC13_MSC1264_IDIOMS_BANK],
    []
  );

  const normalizedQuery = useMemo(() => normalizeSearch(query), [query]);

  const filteredLexicon = useMemo(() => {
    if (category === 'grammar') return [];
    return allLexicon.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (yearFilter !== 'all' && !item.years.includes(yearFilter)) return false;
      if (!normalizedQuery) return true;
      const hay = normalizeSearch(
        `${item.term} ${item.persian} ${item.synonymOrMeaningEn} ${item.noteFa} ${item.exampleEn}`
      );
      return hay.includes(normalizedQuery);
    });
  }, [allLexicon, category, yearFilter, normalizedQuery]);

  const filteredGrammar = useMemo(() => {
    if (category !== 'all' && category !== 'grammar') return [];
    return FAC13_MSC1264_GRAMMAR_BANK.filter((rule) => {
      if (yearFilter !== 'all' && !rule.years.includes(yearFilter)) return false;
      if (!normalizedQuery) return true;
      const hay = normalizeSearch(
        `${rule.titleFa} ${rule.titleEn} ${rule.patternEn} ${rule.ruleFa} ${rule.ruleEn} ${rule.pitfallFa} ${rule.exampleEn}`
      );
      return hay.includes(normalizedQuery);
    });
  }, [category, yearFilter, normalizedQuery]);

  const fmtNum = (n: number) => n.toLocaleString(isEnOnly ? 'en' : 'fa-IR', { useGrouping: false });
  const totalCount =
    FAC13_MSC1264_VOCAB_BANK.length +
    FAC13_MSC1264_IDIOMS_BANK.length +
    FAC13_MSC1264_GRAMMAR_BANK.length;
  const shownCount = filteredLexicon.length + filteredGrammar.length;

  const categoryTabs: { id: 'all' | Msc1264BankCategory; fa: string; en: string; count: number }[] = [
    { id: 'all', fa: 'همه', en: 'All', count: totalCount },
    {
      id: 'vocab',
      fa: 'واژگان',
      en: 'Vocabulary',
      count: FAC13_MSC1264_VOCAB_BANK.filter((i) => i.category === 'vocab').length,
    },
    {
      id: 'esp_reading',
      fa: 'اصطلاحات تخصصی درک مطلب',
      en: 'Civil ESP',
      count: FAC13_MSC1264_VOCAB_BANK.filter((i) => i.category === 'esp_reading').length,
    },
    {
      id: 'idiom',
      fa: 'همایندها و اصطلاحات',
      en: 'Idioms & Collocations',
      count: FAC13_MSC1264_IDIOMS_BANK.length,
    },
    {
      id: 'grammar',
      fa: 'دستور و کلوزتست',
      en: 'Grammar & Cloze',
      count: FAC13_MSC1264_GRAMMAR_BANK.length,
    },
  ];

  const categoryLabel = (cat: 'vocab' | 'esp_reading' | 'idiom') => {
    if (cat === 'vocab') return isEnOnly ? 'Vocab' : 'واژگان';
    if (cat === 'esp_reading') return isEnOnly ? 'Civil ESP' : 'تخصصی عمران';
    return isEnOnly ? 'Idiom / Collocation' : 'اصطلاح / همایند';
  };

  return (
    <div className="space-y-4">
      {/* Header + Search + Filters */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#122333] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h4 className="flex items-center gap-2 text-base font-bold text-[#173B59] dark:text-slate-100">
              <BookMarked className="h-5 w-5 text-[#007AFF] shrink-0" />
              <span>
                {isEnOnly
                  ? 'Konkoor Arshad 1264 Bank (Years 1400–1405)'
                  : 'بانک واژگان، اصطلاحات و دستور کنکور ارشد عمران (۱۴۰۰ تا ۱۴۰۵)'}
              </span>
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isEnOnly
                ? 'High-yield vocabulary, fixed collocations, Civil ESP terms, and cloze grammar patterns extracted from all 160 official exam questions (1400–1405).'
                : 'مجموعهٔ واژگان کلیدی، همایندها، اصطلاحات تخصصی درک مطلب و نکات دستوری استخراج‌شده از هر ۱۶۰ سؤال زبان شش دورهٔ رسمی ۱۴۰۰ تا ۱۴۰۵.'}
            </p>
          </div>
          <span className="rounded-lg bg-[#E5F2FF] px-3 py-1 text-xs font-extrabold text-[#0066D6] tabular-nums dark:bg-[#173B59] dark:text-[#64B5FF]">
            {isEnOnly ? `${shownCount} / ${totalCount} items` : `${fmtNum(shownCount)} از ${fmtNum(totalCount)} مورد`}
          </span>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 start-3.5"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isEnOnly
                ? 'Search word, idiom, Persian meaning, or grammar pattern…'
                : 'جستجو در واژه انگلیسی، معنی فارسی، همایند یا قاعده دستوری…'
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 ps-10 pe-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0066D6] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#0D1C29] dark:text-slate-100"
          />
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={isEnOnly ? 'Filter by category' : 'فیلتر بر اساس دسته‌بندی'}>
          {categoryTabs.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#173B59] text-white dark:bg-[#1F4E75]'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#0D1C29] dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {isEnOnly ? tab.en : tab.fa}{' '}
                <span className="opacity-75 tabular-nums">({fmtNum(tab.count)})</span>
              </button>
            );
          })}
        </div>

        {/* Year Filter Row */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs" role="group" aria-label={isEnOnly ? 'Filter by exam year' : 'فیلتر بر اساس سال آزمون'}>
          <span className="me-1 font-bold text-slate-500 dark:text-slate-400">
            {isEnOnly ? 'Year:' : 'سال:'}
          </span>
          <button
            type="button"
            onClick={() => setYearFilter('all')}
            className={`rounded-lg px-2.5 py-1 font-bold transition-colors cursor-pointer ${
              yearFilter === 'all'
                ? 'bg-[#0066D6] text-white'
                : 'border border-slate-200 text-slate-600 hover:border-[#0066D6] dark:border-slate-700 dark:text-slate-300'
            }`}
          >
            {isEnOnly ? 'All' : 'همه'}
          </button>
          {YEAR_OPTIONS.map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => setYearFilter(yr)}
              className={`rounded-lg px-2.5 py-1 font-bold tabular-nums transition-colors cursor-pointer ${
                yearFilter === yr
                  ? 'bg-[#0066D6] text-white'
                  : 'border border-slate-200 text-slate-600 hover:border-[#0066D6] dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              {fmtNum(yr)}
            </button>
          ))}
        </div>
      </section>

      {/* Empty State */}
      {shownCount === 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#122333] dark:text-slate-400">
          {isEnOnly
            ? 'No matching entries found. Try clearing filters or searching a different keyword.'
            : 'موردی با این فیلتر پیدا نشد. فیلترها یا عبارت جستجو را تغییر دهید.'}
        </div>
      )}

      {/* Lexicon & Idioms Grid */}
      {filteredLexicon.length > 0 && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredLexicon.map((item) => {
            const bib = bibMap.get(item.sourceBibId);
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-[#122333]"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <h5
                        dir="ltr"
                        className="text-base font-extrabold text-[#173B59] dark:text-[#9ACFFF]"
                      >
                        {item.term}
                      </h5>
                      {speechOk && (
                        <button
                          type="button"
                          onClick={() => speakEnglish(item.term, { accent, rate: speechRate })}
                          aria-label={isEnOnly ? `Pronounce ${item.term}` : `پخش تلفظ ${item.term}`}
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0066D6] hover:bg-[#E5F2FF] transition-colors cursor-pointer dark:bg-[#173B59] dark:text-[#64B5FF]"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-[#0D1C29] dark:text-slate-300">
                        {categoryLabel(item.category)} · {item.partOfSpeech}
                      </span>
                      {item.years.map((yr) => (
                        <span
                          key={yr}
                          className="rounded-md bg-[#E5F2FF] px-1.5 py-0.5 text-[#0066D6] tabular-nums dark:bg-[#173B59] dark:text-[#9ACFFF]"
                        >
                          {fmtNum(yr)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1 text-xs sm:text-sm">
                    <div className="font-bold text-slate-900 dark:text-slate-100">
                      {item.persian}
                    </div>
                    <div dir="ltr" className="text-xs font-medium text-[#0066D6] text-left dark:text-[#64B5FF]">
                      ≈ {item.synonymOrMeaningEn}
                    </div>
                  </div>

                  {!isEnOnly && (
                    <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-700 dark:bg-[#0D1C29] dark:text-slate-300">
                      {item.noteFa}
                    </p>
                  )}

                  <p
                    dir="ltr"
                    className="border-s-2 border-[#0066D6]/40 ps-2.5 text-xs italic leading-relaxed text-slate-600 text-left dark:text-slate-300"
                  >
                    {item.exampleEn}
                  </p>
                </div>

                {bib && (
                  <div className="border-t border-slate-100 pt-2 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <span dir="ltr">{bib.title}</span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Grammar & Cloze Rules */}
      {filteredGrammar.length > 0 && (
        <div className="space-y-3">
          {category === 'all' && (
            <h5 className="pt-2 text-sm font-extrabold text-[#173B59] dark:text-slate-100">
              {isEnOnly
                ? 'Exam Grammar & Cloze Rules (1400–1405)'
                : 'قواعد دستوری و کلوزتست استخراج‌شده از آزمون‌های ۱۴۰۰ تا ۱۴۰۵'}
            </h5>
          )}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredGrammar.map((rule) => (
              <article
                key={rule.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#122333]"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h6 className="text-sm sm:text-base font-bold text-[#173B59] dark:text-slate-100">
                      {isEnOnly ? rule.titleEn : rule.titleFa}
                    </h6>
                    <div className="flex gap-1">
                      {rule.years.map((yr) => (
                        <span
                          key={yr}
                          className="rounded-md bg-[#E5F2FF] px-1.5 py-0.5 text-[11px] font-bold text-[#0066D6] tabular-nums dark:bg-[#173B59] dark:text-[#9ACFFF]"
                        >
                          {fmtNum(yr)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div
                    dir="ltr"
                    className="rounded-xl bg-[#F2F6FA] px-3 py-2 font-mono text-xs font-semibold text-[#173B59] text-left dark:bg-[#0D1C29] dark:text-[#9ACFFF]"
                  >
                    {rule.patternEn}
                  </div>

                  <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {isEnOnly ? rule.ruleEn : rule.ruleFa}
                  </p>

                  {!isEnOnly && (
                    <p className="rounded-xl border border-amber-200/70 bg-amber-50/70 px-3 py-2 text-xs font-medium text-amber-900 dark:border-amber-700/40 dark:bg-amber-950/30 dark:text-amber-200">
                      {rule.pitfallFa}
                    </p>
                  )}

                  <p
                    dir="ltr"
                    className="border-s-2 border-emerald-500/60 ps-2.5 text-xs italic text-slate-600 text-left dark:text-slate-300"
                  >
                    {rule.exampleEn}
                  </p>
                </div>

                <div className="flex items-center justify-end border-t border-slate-100 pt-2.5 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onOpenLesson(rule.linkedLessonId)}
                    className="text-xs font-bold text-[#0066D6] hover:underline cursor-pointer dark:text-[#64B5FF]"
                  >
                    {isEnOnly ? 'Open Related Grammar Lesson' : 'مطالعه درس مرتبط'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
