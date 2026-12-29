import { Suspense } from 'react';
import { Bookmark, CircleCheck, Search, X, ChevronDown } from 'lucide-react';
import { getMovieDisplay, getModuleKey } from '../chapter_display';
import type { ChapterStudioViewProps } from './chapter_types';
import { EngineeringDiagram } from '../lazy_views';
import { getModuleSpec } from '../../data/module_specs';
import { moduleHeading } from '../../components/mechanics/study/CourseTitle';
import type { Movie } from '../../contracts/app';

const categories = {
  all: ['همه', 'All'],
  example: ['مثال', 'Example'],
  tryone: ['تمرین', 'Practice'],
  checkpoint: ['آزمون', 'Quiz'],
  theory: ['مبانی و بازی', 'Theory & games'],
} as const;
type Filter = keyof typeof categories;
type Props = Pick<
  ChapterStudioViewProps,
  | 'currentChapter'
  | 'langMode'
  | 'completedSet'
  | 'savedSet'
  | 'onOpenMoviePlayer'
  | 'onToggleCompleted'
  | 'onToggleSaved'
> & {
  movies: { movie: Movie; idx: number }[];
  counts: Record<Filter, number>;
  query: string;
  setQuery: (q: string) => void;
  filter: Filter;
  setFilter: (f: Filter) => void;
};

export function ChapterModules({
  currentChapter,
  langMode,
  completedSet,
  savedSet,
  onOpenMoviePlayer,
  onToggleCompleted,
  onToggleSaved,
  movies,
  counts,
  query,
  setQuery,
  filter,
  setFilter,
}: Props) {
  const fa = langMode !== 'en';
  const number = (n: number) => n.toLocaleString(fa ? 'fa' : 'en');
  return (
    <>
      <div className="ce-filters" data-reader-chrome="hide">
        <div>
          <Search size={18} aria-hidden />
          <input
            type="text"
            inputMode="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={fa ? 'جست‌وجو در فصل' : 'Search chapter'}
            placeholder={fa ? 'جست‌وجو در فصل' : 'Search chapter'}
          />
          {query && (
            <button type="button" aria-label={fa ? 'پاک کردن' : 'Clear search'} onClick={() => setQuery('')}>
              <X size={17} />
            </button>
          )}
        </div>
        <label>
          <span>
            {categories[filter][fa ? 0 : 1]} · {number(movies.length)}
          </span>
          <ChevronDown size={16} />
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value as Filter)}
            aria-label={fa ? 'نوع درس' : 'Lesson type'}
          >
            {(Object.keys(categories) as Filter[]).map((id) => (
              <option disabled={!counts[id]} key={id} value={id}>
                {categories[id][fa ? 0 : 1]} ({number(counts[id])})
              </option>
            ))}
          </select>
        </label>
      </div>
      {!movies.length && (
        <div className="ce-empty" role="status">
          <p>{fa ? 'درسی با این مشخصات پیدا نشد.' : 'No lessons match your search.'}</p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setQuery('');
            }}
          >
            {fa ? 'همهٔ درس‌ها' : 'Clear filters'}
          </button>
        </div>
      )}
      <div className="ce-modules">
        {movies.map(({ movie, idx }) => {
          const disp = getMovieDisplay(currentChapter.id, movie, langMode, idx);
          const modKey = getModuleKey(currentChapter.id, movie.file, idx);
          const modSpec = getModuleSpec(modKey);
          const isDone = completedSet.has(modKey);
          const isSaved = savedSet.has(modKey);
          const targetScene =
            filter === 'tryone' || filter === 'checkpoint'
              ? 2
              : filter === 'theory' && modSpec.gameType
                ? 2
                : filter === 'example'
                  ? 1
                  : undefined;
          const targetSubTab =
            filter === 'tryone'
              ? ('tryone' as const)
              : filter === 'checkpoint'
                ? ('checkpoint' as const)
                : filter === 'theory' && modSpec.gameType
                  ? ('game' as const)
                  : undefined;

          const heading = moduleHeading(disp.primaryTitle);
          const open = () => onOpenMoviePlayer(currentChapter.id, movie, idx, targetScene, targetSubTab);
          return (
            <article key={modKey} data-module={modKey}>
              <div className="ce-row">
                <div className="ce-thumb" aria-hidden="true">
                  <Suspense fallback={null}>
                    <EngineeringDiagram
                      diagram={modSpec.diagram}
                      modKey={modKey}
                      mode="thumb"
                      langMode={langMode}
                    />
                  </Suspense>
                </div>
                <div>
                  <div className="ce-category">
                    <bdi dir="ltr">{heading.code}</bdi>
                    {disp.primaryCategory}
                  </div>
                  <h2>
                    <button type="button" onClick={open}>
                      {heading.title}
                    </button>
                  </h2>
                  {disp.secondaryTitle && (
                    <div dir="ltr" className="ce-secondary">
                      {moduleHeading(disp.secondaryTitle).title}
                    </div>
                  )}
                </div>
              </div>
              <div className="ce-row-actions">
                {disp.primaryComment && (
                  <details>
                    <summary>{fa ? 'دربارهٔ درس' : 'About this lesson'}</summary>
                    <p>{disp.primaryComment}</p>
                    {disp.secondaryComment && (
                      <p dir="ltr" lang="en">
                        {disp.secondaryComment}
                      </p>
                    )}
                  </details>
                )}
                <button
                  type="button"
                  aria-label={(fa ? 'تکمیل درس ' : 'Complete lesson ') + heading.code}
                  aria-pressed={isDone}
                  onClick={(e) => onToggleCompleted(modKey, e)}
                >
                  <CircleCheck size={19} />
                </button>
                <button
                  type="button"
                  aria-label={(fa ? 'نشان‌گذاری ' : 'Bookmark ') + heading.code}
                  aria-pressed={isSaved}
                  onClick={(e) => onToggleSaved(modKey, e)}
                >
                  <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
