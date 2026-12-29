import './faculty-campus.css';
import './directory.css';
import { FacultyModel } from './FacultyScene';
import React from 'react';
import { useStudyHistory } from '../ui/useStudyHistory';
import { useSearchField } from '../ui/useSearchField';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Compass, GraduationCap, LayoutGrid, List, Play, Search, X } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { FACULTY_CURRICULUM_GRAPH } from '../../data/curriculum_graph';
import { UNIVERSITY_FACULTIES } from '../../data/university_faculties';
import { FACULTY_FILTERS, getDirectoryResults } from '../../lib/faculty/faculty_directory';
import { FacultyCardHoverChrome, handleIosCardPointerMove } from './FacultyEmblem';
import { getBalancedMd2Xl3Span } from '../ui/UniversityUiPrimitives';

interface DirectoryProps {
  langMode: LangMode;
  completedLessonIds: string[];
  lastStudied: { facultyId: string; lessonId: string } | null;
  onSelectFaculty: (id: string, lessonId?: string) => void;
  onOpenCivilIntro?: () => void;
}

export function FacultyDirectory({
  langMode, completedLessonIds, lastStudied, onSelectFaculty, onOpenCivilIntro,
}: DirectoryProps) {
  const fa = langMode !== 'en';
  const lang = fa ? 'fa' : 'en';
  const format = new Intl.NumberFormat(fa ? 'fa-IR' : 'en').format;
  const Arrow = fa ? ArrowLeft : ArrowRight;
  const Chevron = fa ? ChevronLeft : ChevronRight;
  const [cards, setCards] = useStudyHistory('cards', false);
  const [query, setQuery] = useStudyHistory('directoryQuery', '');
  const [filter, setFilter] = useStudyHistory('filter', 'all');
  const { input, keepCaret, focusInput } = useSearchField();
  const searching = Boolean(query.trim());
  const compact = !cards && !searching;
  const results = getDirectoryResults(filter, query, completedLessonIds);
  const lastFaculty = UNIVERSITY_FACULTIES.find(f => f.id === lastStudied?.facultyId);
  const lastTopic = lastFaculty?.subtopics.find(t => t.id === lastStudied?.lessonId)
    ?? lastFaculty?.subtopics.find(t => t.lessonId === lastStudied?.lessonId);

  function clearSearch() {
    setQuery('');
    focusInput();
  }

  return (
    <div className="faculty-directory faculty-study space-y-3 sm:space-y-5 text-[#102b42] dark:text-[#eff7ff]">
      <section className="directory-header">
        <div className="directory-banner">
          <h1 className="uni-h1">{fa ? <>دانشکده‌ها<span className="directory-long-title">ی عمران</span></> :
              <><span className="directory-long-title">Civil engineering </span>Faculties</>}</h1>
          {onOpenCivilIntro && (
            <button type="button" className="directory-intro" onClick={onOpenCivilIntro}>
              <GraduationCap size={19} aria-hidden="true" />
              {fa ? 'شروع از صفر' : 'Start from zero'}
              <Chevron size={15} aria-hidden="true" />
            </button>
          )}
        </div>

        {lastFaculty && lastTopic && lastStudied && (
          <button type="button" data-tone="mint" onClick={() => onSelectFaculty(lastFaculty.id, lastTopic.lessonId || lastStudied.lessonId)}
            className="w-full flex items-center gap-3 rounded-2xl bg-[var(--tone-bg)] border border-[var(--tone-border)] hover:brightness-95 dark:hover:brightness-110 p-3 text-start cursor-pointer transition-colors">
            <span className="uni-tone-tile grid size-10 shrink-0 place-items-center rounded-xl" aria-hidden="true">
              <Play size={18} />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-xs font-semibold text-[var(--tone-ink)]">
                {fa ? 'ادامهٔ مطالعه' : 'Resume reading'} · {fa ? lastFaculty.titleFa : lastFaculty.titleEn}
              </span>
              <span className="block text-sm mt-0.5 font-bold">{fa ? lastTopic.titleFa : lastTopic.titleEn}</span>
            </span>
            <Arrow size={18} className="shrink-0 text-[var(--tone-ink)]" aria-hidden="true" />
          </button>
        )}

        <div className="directory-controls">
          <div className="directory-tools">
            <div className="relative flex-1 min-w-0">
              <Search size={18} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-[#546d82] dark:text-[#b4ccdf] pointer-events-none" aria-hidden="true" />
              <input ref={input} type="text" value={query} onChange={e => setQuery(e.target.value)}
                onKeyDown={e => { if (e.key === 'Escape') clearSearch(); }}
                aria-label={fa ? 'جست‌وجوی دانشکده یا درس' : 'Search faculties or lessons'}
                placeholder={fa ? 'جست‌وجو در دانشکده‌ها' : 'Search lessons'}
                className="uni-input !rounded-2xl !px-11 placeholder:text-[#556d80] dark:placeholder:text-[#adc3d6]" />
              {query && (
                <button type="button" aria-label={fa ? 'پاک کردن جست‌وجو' : 'Clear search'} onMouseDown={keepCaret} onClick={clearSearch}
                  className="absolute top-0 end-0 size-11 grid place-items-center cursor-pointer rounded-full hover:bg-[#007aff]/10">
                  <X size={17} />
                </button>
              )}
            </div>
            {!searching && (
              <button type="button" className="directory-switch lg:hidden" onClick={() => setCards(!cards)}
                aria-label={cards ? (fa ? 'نمای فهرست' : 'List view') : (fa ? 'نمای کارت‌ها' : 'Card view')}>
                {cards ? <List size={20} aria-hidden="true" /> : <LayoutGrid size={19} aria-hidden="true" />}
              </button>
            )}
          </div>
          <div role="group" aria-label={fa ? 'انتخاب موضوع' : 'Filter by subject'} className="directory-filters">
            {FACULTY_FILTERS.map(item => (
              <button key={item.id} type="button" aria-pressed={filter === item.id}
                onMouseDown={keepCaret} onClick={() => setFilter(item.id)}>
                {item[lang]}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className={searching || filter !== 'all' ? 'directory-results' : 'sr-only'}>
        <h2 aria-live="polite">
          {fa ? `${format(results.length)} دانشکده` : `${results.length} ${results.length === 1 ? 'faculty' : 'faculties'}`}
        </h2>
        {(searching || filter !== 'all') && (
          <button type="button" onMouseDown={keepCaret} onClick={() => { setFilter('all'); clearSearch(); }}>
            <X size={15} aria-hidden="true" />
            {fa ? 'نمایش همه' : 'Show all'}
          </button>
        )}
      </div>
      {!results.length && (
        <div className="lg-card rounded-[26px] p-6 text-center">
          <Compass size={27} className="mx-auto mb-2 text-[#0062cc] dark:text-[#8dcaff]" aria-hidden="true" />
          <p className="font-bold text-sm">{fa ? 'دانشکده‌ای پیدا نشد.' : 'No faculties found.'}</p>
          <p className="mt-1 text-sm text-[#476177] dark:text-[#b4ccdf]">
            {fa ? 'یک واژهٔ کوتاه‌تر بنویس یا «نمایش همه» را بزن.' : 'Try a shorter keyword or choose Show all.'}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-6 gap-2.5 lg:gap-5" data-directory-list={compact}>
        {results.map(({ fac, prompt, match, matchedLesson, lessonId, completedCount, total }, idx) => {
          const term = FACULTY_CURRICULUM_GRAPH[fac.id];
          const title = fa ? fac.titleFa.replace(/^دانشکده\s+/, '') : fac.titleEn.replace(/^Faculty of /, '');
          const action = matchedLesson ? (fa ? 'باز کردن درس' : 'Open lesson')
            : !completedCount ? (fa ? 'شروع درس اول' : 'Start lesson 1')
            : completedCount === total ? (fa ? 'مرور از ابتدا' : 'Review from start')
            : (fa ? 'درس بعدی' : 'Next lesson');
          return (
            <article key={fac.id} data-school={fac.id} onPointerMove={handleIosCardPointerMove}
              style={{ '--ios-enter-delay': `${Math.min(idx * 24, 192)}ms` } as React.CSSProperties}
              className={`${getBalancedMd2Xl3Span(idx, results.length)} relative lg-faculty-card ios-card-enter group rounded-[26px] flex gap-3 ${compact ? 'p-3 items-center lg:items-stretch lg:flex-col lg:p-5' : 'p-4 sm:p-5 flex-col'}`}>
              <FacultyCardHoverChrome isRtl={fa} />
              <div className="school-heading flex items-center gap-3 min-w-0 flex-auto lg:flex-initial">
                <div className="fac-entry-thumb"><FacultyModel id={fac.id} thumbnail /></div>
                <div className="min-w-0">
                  <div className="directory-meta text-xs leading-5 text-[#476177] dark:text-[#b4ccdf]">
                    <bdi dir="ltr" className="font-bold text-[#0056b8] dark:text-[#8dcaff]">{fac.code}</bdi>
                    <span>{' · '}{fa ? term.recommendedTermFa : term.recommendedTermEn}</span>
                  </div>
                  <h3 className="text-[17px] lg:text-base font-bold leading-7">{title}</h3>
                  {langMode === 'bi' && <p dir="ltr" className="text-xs text-right text-[#476177] dark:text-[#b4ccdf]">{fac.titleEn}</p>}
                </div>
              </div>
              <p data-study-inactive={compact} className="text-start text-sm leading-6 flex-1 text-[#344e64] dark:text-[#c3d6e5]">
                {match ? <><strong>{fa ? 'سرفصل مرتبط' : 'Matching topic'}</strong> · {fa ? match.titleFa : match.titleEn}</> : prompt[lang]}
              </p>
              <div data-study-inactive={compact} className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#476177] dark:text-[#b4ccdf]">
                {total > 0 && <span>{format(total)} {fa ? 'درس' : 'lessons'}</span>}
                <span>{format(fac.canonicalAssets.length)} {fa ? 'ابزار و منبع' : 'tools & resources'}</span>
                {completedCount > 0 && <span className="font-bold text-[#0056b8] dark:text-[#8dcaff]">
                  {format(completedCount)} {fa ? 'درس تکمیل‌شده' : 'completed'}
                </span>}
              </div>
              <div className={`flex flex-wrap items-center justify-between gap-1 border-[#173B59]/10 dark:border-white/10 ${compact ? 'shrink-0 lg:pt-3 lg:border-t' : 'pt-3 border-t'}`}>
                <button type="button" aria-label={fa ? `ورود به دانشکده · ${title}` : `Open faculty · ${title}`}
                  onClick={() => onSelectFaculty(fac.id)}
                  className="cursor-pointer min-h-11 min-w-11 inline-flex items-center justify-center rounded-full after:absolute after:inset-0 after:rounded-[26px]">
                  {compact && <Chevron size={20} aria-hidden="true" className="lg:hidden text-slate-400" />}
                  <span data-study-inactive={compact} className="inline-flex items-center justify-center min-h-11 gap-1.5 px-3.5 rounded-full bg-[var(--school-wash)] text-[var(--school-ink)] border border-[color-mix(in_srgb,var(--school-accent)_24%,transparent)] text-xs font-bold">
                    {fa ? 'ورود به دانشکده' : 'Open faculty'} <Arrow size={15} aria-hidden="true" />
                  </span>
                </button>
                {lessonId && (
                  <button type="button" data-study-inactive={compact} aria-label={`${action} · ${title}`} onClick={() => onSelectFaculty(fac.id, lessonId)}
                    className="relative inline-flex items-center justify-center min-h-11 gap-1.5 px-2 rounded-full hover:bg-[var(--school-wash)] text-xs font-bold text-[var(--school-ink)] cursor-pointer transition-colors">
                    <Play size={14} aria-hidden="true" />{action}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
