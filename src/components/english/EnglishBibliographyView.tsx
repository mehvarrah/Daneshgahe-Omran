import React, { useMemo, useState } from 'react';
import { ExternalLink, Search, ShieldCheck } from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  FAC13_BIBLIOGRAPHY,
  FAC13_CITATION_POLICY,
} from '../../data/faculties/fac13/fac13_bibliography';
import type {
  BibliographyCategory,
  BibliographyTier,
} from '../../data/faculties/fac13/fac13_english_types';
import { getBalancedTwoColSpan } from '../ui/UniversityUiPrimitives';

interface EnglishBibliographyViewProps {
  langMode: LangMode;
}

const TIER_FILTERS: { id: 'all' | BibliographyTier; fa: string; en: string }[] = [
  { id: 'all', fa: 'همه سطوح', en: 'All Tiers' },
  { id: 'Core', fa: 'هسته (Core)', en: 'Core' },
  { id: 'Supplementary', fa: 'تکمیلی (Supplementary)', en: 'Supplementary' },
  { id: 'Reference Library', fa: 'مرجع و آنلاین (Reference)', en: 'Reference Library' },
];

const CATEGORY_LABELS: Record<BibliographyCategory, { fa: string; en: string }> = {
  grammar: { fa: 'گرامر انگلیسی', en: 'English Grammar' },
  vocabulary: { fa: 'واژگان و هم‌آیی', en: 'Vocabulary & AWL' },
  pronunciation: { fa: 'تلفظ و آواشناسی', en: 'Pronunciation & Phonetics' },
  integrated_course: { fa: 'دوره‌های یکپارچه ۴ مهارت', en: 'Integrated Courses' },
  engineering_esp: { fa: 'انگلیسی مهندسی (ESP)', en: 'Engineering ESP' },
  technical_writing: { fa: 'نگارش فنی و دانشگاهی', en: 'Technical & Academic Writing' },
  civil_conceptual: { fa: 'مرجع مفهومی عمران (غیر ELT)', en: 'Civil Engineering Conceptual Texts' },
  organization: { fa: 'سازمان‌ها و آیین‌نامه‌ها', en: 'Standards Organizations' },
  online_portal: { fa: 'پورتال‌های آنلاین و دانشگاهی', en: 'Online Academic Portals' },
};

export const EnglishBibliographyView: React.FC<EnglishBibliographyViewProps> = ({
  langMode,
}) => {
  const isEnOnly = langMode === 'en';
  const [tierFilter, setTierFilter] = useState<'all' | BibliographyTier>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | BibliographyCategory>('all');
  const [query, setQuery] = useState<string>('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAC13_BIBLIOGRAPHY.filter((item) => {
      if (tierFilter !== 'all' && item.tier !== tierFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.authorsOrOrg.toLowerCase().includes(q) ||
        (item.isbn13 && item.isbn13.toLowerCase().includes(q)) ||
        item.noteFa.toLowerCase().includes(q)
      );
    });
  }, [tierFilter, categoryFilter, query]);

  return (
    <div className="space-y-6">
      {/* Citation & Copyright Policy Notice */}
      <div className="bg-slate-50 dark:bg-[#0D1C29] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#173B59] dark:text-[#64B5FF]">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>
            {isEnOnly
              ? 'Citation Integrity & Copyright Policy'
              : 'سیاست راستی‌آزمایی منابع و رعایت حق نشر'}
          </span>
        </div>
        <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc list-inside leading-relaxed">
          {(isEnOnly ? FAC13_CITATION_POLICY.rulesEn : FAC13_CITATION_POLICY.rulesFa).map(
            (rule, i) => (
              <li key={i}>{rule}</li>
            )
          )}
        </ul>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0D1C29]">
            {TIER_FILTERS.map((t) => {
              const active = tierFilter === t.id;
              return (
                <button
 key={t.id}
 type="button"
 onClick={() => setTierFilter(t.id)}
 className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
 active
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
 }`}
 >
                  {isEnOnly ? t.en : t.fa}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'all' | BibliographyCategory)}
              aria-label={isEnOnly ? 'Filter by subject category' : 'فیلتر بر اساس موضوع'}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1C29] text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#007AFF]"
            >
              <option value="all">{isEnOnly ? 'All Subjects' : 'همه موضوعات'}</option>
              {(Object.keys(CATEGORY_LABELS) as BibliographyCategory[]).map((cat) => (
                <option key={cat} value={cat}>
                  {isEnOnly ? CATEGORY_LABELS[cat].en : CATEGORY_LABELS[cat].fa}
                </option>
              ))}
            </select>

            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 right-3 rtl:right-3 ltr:left-3 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={isEnOnly ? 'Search bibliography' : 'جست‌وجو در منابع'}
                placeholder={isEnOnly ? 'Author, title, ISBN...' : 'نویسنده، عنوان یا ISBN...'}
                className="w-full min-h-[40px] pr-9 pl-3 ltr:pl-9 ltr:pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1C29] text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#007AFF]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Reference List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item, idx) => (
          <article
            key={item.id}
            className={`bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-3.5 ${getBalancedTwoColSpan(idx, filtered.length)}`}
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                  {item.tier} · {isEnOnly ? CATEGORY_LABELS[item.category].en : CATEGORY_LABELS[item.category].fa}
                </span>
                <span className="font-mono">{item.cefrRange}</span>
              </div>

              <h3 dir="ltr" className="text-base font-bold text-slate-900 dark:text-slate-100 text-left leading-snug">
                {item.title}
              </h3>

              <p dir="ltr" className="text-xs text-slate-600 dark:text-slate-400 text-left">
                {item.authorsOrOrg}
                {item.edition ? ` · ${item.edition}` : ''}
                {item.publisher ? ` · ${item.publisher}` : ''}
              </p>

              {item.isbn13 && (
                <p dir="ltr" className="text-xs font-mono text-slate-500 dark:text-slate-400 text-left tabular-nums">
                  ISBN-13: {item.isbn13}
                </p>
              )}

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {isEnOnly ? item.noteEn : item.noteFa}
              </p>

              {item.verifiedCorrectionNoteFa && !isEnOnly && (
                <p className="text-xs text-[#173B59] dark:text-[#7DB4DD] bg-slate-50 dark:bg-[#0D1C29] rounded-lg px-3 py-2">
                  {item.verifiedCorrectionNoteFa}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                {item.accessType} · {isEnOnly ? item.copyrightNoteEn : item.copyrightNoteFa}
              </span>
              {item.officialUrl && (
                <a
                  href={item.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline whitespace-nowrap"
                >
                  <span>{isEnOnly ? 'Official Site' : 'وب‌سایت رسمی'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
