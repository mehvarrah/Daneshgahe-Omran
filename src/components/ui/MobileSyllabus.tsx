import React, { useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { FacultyCurriculumNode } from '../../lib/learning/study_progress';
import { matchesSearchTokens, tokenizeSearchQuery } from '../../platform/i18n/search_normalize';
import { focusStudySection } from './MobileStudyNav';
import { RichMathText } from '../lesson/TextbookMath';

interface Props {
  nodes: FacultyCurriculumNode[];
  completed: string[];
  langMode: LangMode;
  onStudy: (node: FacultyCurriculumNode) => void;
  loading: boolean;
  children: React.ReactNode;
}

const pageSize = 6;

export function MobileSyllabus({ nodes, completed, langMode, onStudy, loading, children }: Props) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [detailed, setDetailed] = useState(false);
  const fa = langMode !== 'en';
  const Next = fa ? ChevronLeft : ChevronRight;
  const number = new Intl.NumberFormat(fa ? 'fa-IR' : 'en').format;
  const tokens = tokenizeSearchQuery(query);
  const results = tokens.length ? nodes.filter(n =>
    matchesSearchTokens(tokens, [n.code, n.titleFa, n.titleEn, n.groupFa, n.groupEn])
  ) : nodes;
  const start = page * pageSize;
  const compact = !detailed && (loading || nodes.length > 0);

  function changePage(next: number) {
    setPage(next);
    focusStudySection('faculty-syllabus-section');
  }

  return (
    <>
      <div className="lg:hidden print:hidden space-y-3" data-reader-chrome="hide">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-bold">{fa ? 'فهرست درس‌ها' : 'Course list'}</h2>
          {nodes.length > 0 && (
            <button type="button" className="min-h-11 text-sm font-semibold text-[#0056b8] dark:text-[#91ceff] cursor-pointer"
              onClick={() => setDetailed(!detailed)} aria-pressed={detailed}>
              {detailed ? (fa ? 'فهرست کوتاه' : 'Compact list') : (fa ? 'سرفصل‌های کامل' : 'Full syllabus')}
            </button>
          )}
        </div>
        {compact && !nodes.length && <p role="status">{fa ? 'در حال بارگذاری…' : 'Loading…'}</p>}
        {compact && nodes.length > 0 && (
          <>
            <label className="relative block">
              <Search size={19} aria-hidden="true" className="absolute start-3 top-1/2 -translate-y-1/2 text-[#52718c] dark:text-[#acd6ff]" />
              <input type="search" className="uni-input ps-10! min-h-12" value={query} onChange={e => { setQuery(e.target.value); setPage(0); }}
                placeholder={fa ? 'نام یا کد درس' : 'Lesson title or code'}
                aria-label={fa ? 'جست‌وجو در درس‌ها' : 'Search lessons'} />
            </label>
            <div className="divide-y divide-[#173b59]/10 dark:divide-white/15">
              {results.slice(start, start + pageSize).map(node => (
                <button key={node.key} type="button" onClick={() => onStudy(node)}
                  className="flex items-center min-h-14 gap-2 w-full text-start py-3 cursor-pointer hover:bg-[#007aff]/5">
                  <span className="min-w-0 flex-1 text-base font-semibold leading-7">
                    <span className="block text-sm font-medium text-[#436380] dark:text-[#add4f6]">
                      <bdi dir="ltr">{node.code}</bdi>
                      {completed.includes(node.targetId) && <span className="ms-2 inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 size={15} aria-hidden="true" />{fa ? 'تکمیل شد' : 'Completed'}
                      </span>}
                    </span>
                    <RichMathText text={fa ? node.titleFa : node.titleEn} />
                    {langMode === 'bi' && <span dir="ltr" className="block text-sm font-normal text-right"><RichMathText text={node.titleEn} /></span>}
                  </span>
                  <Next size={20} aria-hidden="true" className="shrink-0 text-[#0065cf] dark:text-[#8dcaff]" />
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between gap-2 text-sm">
              {results.length > pageSize && <button type="button" disabled={!page} onClick={() => changePage(page - 1)}
                className="lg-btn-clear min-h-11 px-3 rounded-full font-semibold disabled:opacity-40">{fa ? 'قبلی' : 'Prev'}</button>}
              <span role="status">
                {results.length ? (fa ? `${number(start + 1)} تا ${number(Math.min(start + pageSize, results.length))} از ${number(results.length)}`
                  : `${start + 1}–${Math.min(start + pageSize, results.length)} of ${results.length}`)
                  : (fa ? 'درسی پیدا نشد.' : 'No matching lessons.')}
              </span>
              {results.length > pageSize && <button type="button" disabled={start + pageSize >= results.length} onClick={() => changePage(page + 1)}
                className="lg-btn-clear min-h-11 px-3 rounded-full font-semibold disabled:opacity-40">{fa ? 'بعدی' : 'Next'}</button>}
              {!results.length && <button type="button" className="min-h-11 text-[#0056b8] dark:text-[#91ceff]"
                onClick={() => setQuery('')}>{fa ? 'پاک کردن' : 'Clear'}</button>}
            </div>
          </>
        )}
      </div>
      <div data-study-inactive={compact} className="space-y-5">{children}</div>
    </>
  );
}
