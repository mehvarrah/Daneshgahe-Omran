import React, { Suspense, lazy, memo, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Activity, ArrowUpLeft, BookOpen, Boxes, Building2, Calculator, ChevronRight,
  CircleDot, CornerDownLeft, Frame, Layers3, Ruler, Search, SearchX, X,
} from 'lucide-react';
import type { Chapter, LangMode, Movie } from '../../contracts/app';
import type { CalculatorId } from '../../contracts/calculator_modes';
import { getModuleSpec } from '../../data/module_specs';
import { getModuleKey } from '../../lib/reader/chapter_display';
import { buildUniversitySearch, searchUniversity, type SearchEntry } from '../../lib/search/university_search';
import { normalizeSearchText } from '../../platform/i18n/search_normalize';
import { fitDialogToViewport } from './dialogViewport';
import { useSearchField } from './useSearchField';

const EngineeringDiagram = lazy(() =>
  import('../diagrams/EngineeringDiagram').then((m) => ({ default: m.EngineeringDiagram }))
);

interface GlobalSearchModalProps {
  langMode: LangMode;
  chapters: Chapter[];
  onClose: () => void;
  onSelectFaculty: (facId: string, lessonId: string | null) => void;
  onSelectCalculator: (calcId: CalculatorId) => void;
  onOpenMoviePlayer: (chId: string, movie: Movie, idx?: number) => void;
}

const SUGGESTIONS = [
  { fa: 'مکانیک خاک', en: 'Soil mechanics', icon: Layers3 },
  { fa: 'بتن‌آرمه', en: 'Concrete', icon: Boxes },
  { fa: 'دایره مور', en: 'Mohr circle', icon: CircleDot },
  { fa: 'قاب دوبعدی', en: '2D frame', icon: Frame },
  { fa: 'طیف زلزله', en: 'Seismic', icon: Activity },
  { fa: 'تیر و برش', en: 'Beam shear', icon: Ruler },
];

const FILTERS = [
  { id: 'all', fa: 'همه', en: 'All' },
  { id: 'faculty', fa: 'درس‌ها', en: 'Lessons' },
  { id: 'calculator', fa: 'ابزارها', en: 'Solvers' },
  { id: 'module', fa: 'ماژول‌ها', en: 'Modules' },
] as const;
type Filter = typeof FILTERS[number]['id'];
const PAGE_SIZE = 12;

function ResultIcon({ target, langMode }: { target: SearchEntry['target']; langMode: LangMode }) {
  if (target.kind === 'module') {
    const modKey = getModuleKey(target.chapterId, target.movie.file, target.idx);
    return (
      <span aria-hidden="true" className="w-14 sm:w-16 aspect-[380/220] rounded-lg border border-[#647783]/20 bg-white overflow-hidden shrink-0">
        <Suspense fallback={null}>
          <EngineeringDiagram diagram={getModuleSpec(modKey).diagram} modKey={modKey} mode="thumb" langMode={langMode} />
        </Suspense>
      </span>
    );
  }
  const Icon = target.kind === 'calculator' ? Calculator : target.lessonId ? BookOpen : Building2;
  return (
    <span aria-hidden="true" className="size-10 grid place-items-center shrink-0 rounded-xl bg-[#007AFF]/10 text-[#005dbe] dark:text-[#8dcaff] dark:bg-[#3291ff]/15">
      <Icon size={20} />
    </span>
  );
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = memo(({
  langMode, chapters, onClose, onSelectFaculty, onSelectCalculator, onOpenMoviePlayer,
}) => {
  const fa = langMode !== 'en';
  const lang = fa ? 'fa' : 'en';
  const number = useMemo(() => new Intl.NumberFormat(fa ? 'fa-IR' : 'en').format, [fa]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [active, setActive] = useState(0);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const dialog = useRef<HTMLDialogElement>(null);
  const { input, keepCaret, focusInput } = useSearchField();
  const scrollArea = useRef<HTMLDivElement>(null);

  const index = useMemo(() => buildUniversitySearch(chapters), [chapters]);
  const results = useMemo(() => searchUniversity(index, query), [index, query]);
  const filtered = filter === 'all' ? results : results.filter(item => item.target.kind === filter);
  const visible = filtered.slice(0, limit);
  const searching = Boolean(normalizeSearchText(query));
  const activeId = visible[active] ? `search-${visible[active].id}` : undefined;

  useLayoutEffect(() => {
    const modal = dialog.current!;
    const previous = document.body.style.overflow;
    modal.showModal();
    const detachViewport = fitDialogToViewport(modal);
    document.body.style.overflow = 'hidden';
    return () => {
      detachViewport();
      modal.close();
      document.body.style.overflow = previous;
    };
  }, []);

  useLayoutEffect(() => {
    // Only the results are scrollable. scrollIntoView can also pan the document.
    const list = scrollArea.current;
    const item = activeId && document.getElementById(activeId);
    if (!list || !item) return;
    const area = list.getBoundingClientRect();
    const row = item.getBoundingClientRect();
    if (row.top < area.top) list.scrollTop += row.top - area.top;
    else if (row.bottom > area.bottom) list.scrollTop += row.bottom - area.bottom;
  }, [activeId]);

  function resetList() {
    setActive(0);
    setLimit(PAGE_SIZE);
    scrollArea.current?.scrollTo(0, 0);
  }

  function changeQuery(value: string) {
    setQuery(value);
    if (!normalizeSearchText(value)) setFilter('all');
    resetList();
    focusInput();
  }

  function changeFilter(value: Filter) {
    setFilter(value);
    resetList();
    focusInput();
  }

  function openResult({ target }: SearchEntry) {
    onClose();
    if (target.kind === 'faculty') onSelectFaculty(target.facultyId, target.lessonId);
    else if (target.kind === 'calculator') onSelectCalculator(target.calcId);
    else onOpenMoviePlayer(target.chapterId, target.movie, target.idx);
  }

  function handleInputKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing || !visible.length) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      openResult(visible[active]);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = (active + (e.key === 'ArrowDown' ? 1 : -1) + filtered.length) % filtered.length;
      if (next >= limit) setLimit(Math.ceil((next + 1) / PAGE_SIZE) * PAGE_SIZE);
      setActive(next);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-label={fa ? 'جست‌وجو در دانشگاه عمران' : 'Global university search'}
      onCancel={onClose}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      className="fixed inset-0 m-0 max-h-none h-dvh w-full max-w-none open:flex items-start justify-center bg-transparent p-2 sm:p-4 sm:pt-[min(8dvh,4rem)] backdrop:bg-[#0C2133]/55 backdrop:backdrop-blur-sm"
    >
      <div className="uni-view-enter lg-surface-elevated flex flex-col w-full max-w-2xl max-h-full rounded-[26px] overflow-hidden text-[#102b42] dark:text-[#eff7ff]">
        <div className="flex items-center gap-2 p-3 sm:p-4 shrink-0">
          <div className="flex items-center gap-2 min-w-0 flex-1 rounded-2xl bg-white/80 dark:bg-[#0b1722]/70 border border-[#647783]/25 focus-within:border-[#007aff]/65 focus-within:ring-3 focus-within:ring-[#007aff]/10 ps-3">
            <Search size={19} className="shrink-0 text-[#0066ce] dark:text-[#83c4ff]" aria-hidden="true" />
            <input
              ref={input}
              type="text"
              dir={query ? 'auto' : fa ? 'rtl' : 'ltr'}
              role="combobox"
              enterKeyHint="go"
              autoComplete="off"
              aria-autocomplete="list"
              aria-expanded={visible.length > 0}
              aria-controls={visible.length ? 'global-search-results' : undefined}
              aria-activedescendant={activeId}
              aria-label={fa ? 'عبارت جستجو' : 'Search query'}
              value={query}
              onChange={e => changeQuery(e.target.value)}
              onKeyDown={handleInputKey}
              placeholder={fa ? 'مثلاً خمش تیر یا M1.1' : 'Try beam or M1.1'}
              className="flex-1 min-w-0 min-h-11 text-base placeholder:text-[#566e82] dark:placeholder:text-[#adc3d6] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                aria-label={fa ? 'پاک کردن عبارت جستجو' : 'Clear search query'}
                onMouseDown={keepCaret} onClick={() => changeQuery('')}
                className="min-h-11 min-w-11 px-2 text-xs font-bold text-[#005dbe] dark:text-[#8dcaff] cursor-pointer rounded-2xl hover:bg-[#007aff]/10"
              >
                {fa ? 'پاک' : 'Clear'}
              </button>
            )}
          </div>
          <button type="button" onClick={onClose} aria-label={fa ? 'بستن پنجره جستجو' : 'Close search'}
            className="lg-btn-clear shrink-0 size-11 rounded-full grid place-items-center cursor-pointer">
            <X size={19} />
          </button>
        </div>

        {searching && (
          <div role="group" aria-label={fa ? 'فیلتر نتایج جستجو' : 'Search filters'}
            className="grid grid-cols-4 gap-1 px-2.5 sm:px-4 pb-2.5 shrink-0 border-b border-[#173B59]/10 dark:border-white/10">
            {FILTERS.map(tab => {
              const count = tab.id === 'all' ? results.length : results.filter(r => r.target.kind === tab.id).length;
              return (
                <button key={tab.id} type="button" aria-pressed={filter === tab.id} onMouseDown={keepCaret} onClick={() => changeFilter(tab.id)}
                  className="min-h-11 flex flex-col sm:flex-row items-center justify-center sm:gap-2 py-1 rounded-2xl text-xs font-semibold transition-colors cursor-pointer text-[#445e73] dark:text-[#bfd3e4] hover:bg-[#007aff]/6 aria-pressed:bg-[#007aff]/12 dark:aria-pressed:bg-[#3291ff]/20 aria-pressed:text-[#004eab] dark:aria-pressed:text-[#91d1ff] aria-pressed:ring-1 aria-pressed:ring-inset aria-pressed:ring-[#007aff]/40">
                  {tab[lang]}
                  <span className="text-[11px] tabular-nums sm:bg-[#647783]/10 sm:px-2 sm:rounded-full">{number(count)}</span>
                </button>
              );
            })}
          </div>
        )}

        <span role="status" className="sr-only">
          {searching && (fa ? `${number(filtered.length)} نتیجه` : `${number(filtered.length)} ${filtered.length === 1 ? 'result' : 'results'}`)}
        </span>
        <div ref={scrollArea} className="overflow-y-auto overscroll-contain max-h-[30rem]">
          {!searching ? (
            <div className="px-4 pb-5 sm:px-5">
              <h2 className="font-bold text-base">{fa ? 'از کجا شروع کنیم؟' : 'What would you like to explore?'}</h2>
              <p className="text-sm leading-6 mt-1 text-[#476177] dark:text-[#b4ccdf]">
                {fa ? 'نام درس، دانشکده یا ابزار را به فارسی یا انگلیسی بنویس.' : 'Search for a lesson, faculty or solver in English or Persian.'}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4">
                {SUGGESTIONS.map(({ icon: Icon, ...term }) => (
                  <button type="button" key={term.en} onMouseDown={keepCaret} onClick={() => changeQuery(term[lang])}
                    className="flex items-center gap-2 rounded-2xl border border-[#173B59]/10 dark:border-white/10 bg-white/65 dark:bg-white/5 px-2 sm:px-3 min-h-14 text-xs sm:text-sm font-semibold text-start cursor-pointer hover:border-[#007aff]/40 hover:bg-[#007aff]/8 transition-colors">
                    <Icon aria-hidden="true" size={18} className="shrink-0 text-[#0066ce] dark:text-[#83c4ff]" />
                    {term[lang]}
                    <ArrowUpLeft aria-hidden="true" size={15} className="hidden sm:block ms-auto shrink-0 opacity-60 ltr:rotate-90" />
                  </button>
                ))}
              </div>
            </div>
          ) : !visible.length ? (
            <div className="px-4 py-6 text-center">
              <SearchX size={26} className="mx-auto text-[#0066ce] dark:text-[#83c4ff]" aria-hidden="true" />
              <p className="font-bold text-sm mt-2">
                {results.length
                  ? (fa ? 'در این دسته نتیجه‌ای نیست.' : 'No matches in this category.')
                  : (fa ? 'نتیجه‌ای پیدا نشد.' : 'No results found.')}
              </p>
              {!results.length && (
                <p className="text-sm mt-1 text-[#476177] dark:text-[#b4ccdf]">
                  {fa ? 'یک واژهٔ کوتاه‌تر یا نام انگلیسی را امتحان کن.' : 'Try a shorter keyword or the Persian name.'}
                </p>
              )}
              <button type="button" onMouseDown={keepCaret} onClick={() => results.length ? changeFilter('all') : changeQuery('')}
                className="mt-3 min-h-11 px-4 rounded-full text-sm font-bold text-[#005dbe] dark:text-[#8dcaff] bg-[#007aff]/10 cursor-pointer">
                {results.length
                  ? (fa ? `نمایش همهٔ نتایج (${number(results.length)})` : `Show all results (${results.length})`)
                  : (fa ? 'بازگشت به پیشنهادها' : 'Back to suggestions')}
              </button>
            </div>
          ) : (
            <>
              <div id="global-search-results" role="listbox" aria-label={fa ? 'نتایج جستجو' : 'Search results'} className="p-2 space-y-1">
                {visible.map((item, i) => (
                  <button
                    key={item.id} id={`search-${item.id}`} type="button" tabIndex={-1}
                    role="option" aria-selected={i === active} aria-posinset={i + 1} aria-setsize={filtered.length}
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => openResult(item)}
                    className="w-full flex items-center gap-2.5 text-start p-2.5 rounded-2xl cursor-pointer transition-colors hover:bg-[#007aff]/6 aria-selected:bg-[#007aff]/10 dark:aria-selected:bg-[#3291ff]/18 aria-selected:ring-1 aria-selected:ring-inset aria-selected:ring-[#007aff]/35"
                  >
                    <ResultIcon target={item.target} langMode={langMode} />
                    <span className="flex-1 min-w-0 [overflow-wrap:anywhere]">
                      <span className="block text-sm leading-6 font-bold">{item[lang]}</span>
                      {langMode === 'bi' && item.fa !== item.en && (
                        <span dir="ltr" className="block text-right text-xs leading-5 text-[#005dbe] dark:text-[#8dcaff]">{item.en}</span>
                      )}
                      <span className="block text-xs leading-5 text-[#476177] dark:text-[#b4ccdf]">
                        {fa ? item.detailFa : item.detailEn}
                        {item.target.kind !== 'module' && <> · <bdi dir="ltr">{item.code}</bdi></>}
                      </span>
                    </span>
                    <ChevronRight size={16} aria-hidden="true" className="shrink-0 opacity-60 rtl:rotate-180" />
                  </button>
                ))}
              </div>
              {visible.length < filtered.length && (
                <button type="button" className="block mx-auto mb-3 min-h-11 rounded-full px-4 bg-[#007aff]/10 font-bold text-sm text-[#005dbe] dark:text-[#8dcaff] cursor-pointer"
                  onMouseDown={keepCaret} onClick={() => {
                    setActive(visible.length);
                    setLimit(limit + PAGE_SIZE);
                    focusInput();
                  }}>
                  {fa ? `نتایج بیشتر (${number(visible.length)} از ${number(filtered.length)})` : `More results (${visible.length} of ${filtered.length})`}
                </button>
              )}
            </>
          )}
        </div>
        <div aria-hidden="true" className="hidden sm:flex [@media(max-height:500px)]:hidden items-center gap-5 border-t border-[#173B59]/10 dark:border-white/10 px-5 py-3 text-xs text-[#476177] dark:text-[#b4ccdf]">
          {visible.length > 0 && <>
            <span>↑ ↓ &nbsp;{fa ? 'انتخاب' : 'Move'}</span>
            <span className="flex items-center gap-2"><CornerDownLeft size={14} />{fa ? 'باز کردن' : 'Open'}</span>
          </>}
          <span className="ms-auto"><kbd>Esc</kbd> &nbsp;{fa ? 'بستن' : 'Close'}</span>
        </div>
      </div>
    </dialog>
  );
});
GlobalSearchModal.displayName = 'GlobalSearchModal';
