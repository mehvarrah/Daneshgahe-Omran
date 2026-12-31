import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Circle,
  Headphones,
  RotateCcw,
  Search,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  PODCAST_CATALOG,
  PODCAST_CHOPRA_SERIES_COUNT,
  PODCAST_FACULTIES,
  PODCAST_FACULTIES_SERIES_COUNT,
  PODCAST_LIBRARY_STORAGE_KEY,
  PODCAST_TOTAL_COUNT,
  PODCAST_TOTAL_DURATION_SEC,
  filterPodcastCatalog,
  formatTotalListeningDuration,
  getAdjacentPodcasts,
  getPodcastById,
  normalizePodcastLibraryState,
  type PodcastCatalogEntry,
  type PodcastFilterTab,
  type PodcastLibraryState,
} from '../../lib/podcasts/podcast_catalog';
import { ChopraChapterAudioPlayer } from '../chopra/ChopraCh01AudioPlayer';
import { UniversityTabBar } from '../ui/UniversityUiPrimitives';
import { UniversityGlassButton } from '../university-glass';
import { RichMathText } from '../lesson/TextbookMath';
import { toPersianDigits } from '../../lib/chopra/chopra_chapter_cards';
import './podcasts-hub.css';

export interface PodcastsHubViewProps {
  langMode: LangMode;
  initialEpisodeId?: string | null;
  onOpenLesson: (facultyId: string, lessonId: string) => void;
  onOpenFaculties: (facultyId?: string | null) => void;
}

function readLibraryState(): PodcastLibraryState {
  if (typeof window === 'undefined') {
    return { lastEpisodeId: null, listenedIds: [], savedIds: [] };
  }
  try {
    const raw = window.localStorage.getItem(PODCAST_LIBRARY_STORAGE_KEY);
    if (!raw) return { lastEpisodeId: null, listenedIds: [], savedIds: [] };
    return normalizePodcastLibraryState(JSON.parse(raw));
  } catch {
    return { lastEpisodeId: null, listenedIds: [], savedIds: [] };
  }
}

function saveLibraryState(state: PodcastLibraryState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PODCAST_LIBRARY_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new Event('omran:cloud-local-changed'));
  } catch {
    // Ignore storage quota / privacy-mode errors gracefully
  }
}

export const PodcastsHubView: React.FC<PodcastsHubViewProps> = ({
  langMode,
  initialEpisodeId,
  onOpenLesson,
  onOpenFaculties,
}) => {
  const isFa = langMode !== 'en';
  const isRtl = langMode !== 'en';
  const DirArrow = isRtl ? ArrowLeft : ArrowRight;
  const numberFmt = useCallback(
    (n: number) => n.toLocaleString(isFa ? 'fa-IR' : 'en-US'),
    [isFa]
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const [libraryState, setLibraryState] = useState<PodcastLibraryState>(() => readLibraryState());

  const [selectedId, setSelectedId] = useState<string>(() => {
    const fromUrl = getPodcastById(initialEpisodeId);
    if (fromUrl) return fromUrl.id;
    const saved = readLibraryState();
    const fromLast = getPodcastById(saved.lastEpisodeId);
    if (fromLast) return fromLast.id;
    return PODCAST_CATALOG[0].id;
  });

  const [activeTab, setActiveTab] = useState<PodcastFilterTab>('all');
  const [facultyFilter, setFacultyFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Sync deep-linked episode prop if URL changes externally
  useEffect(() => {
    const matched = getPodcastById(initialEpisodeId);
    if (matched) {
      setSelectedId(matched.id);
    }
  }, [initialEpisodeId]);

  useEffect(() => {
    const onCloudRestored = () => {
      setLibraryState(readLibraryState());
    };
    window.addEventListener('omran:cloud-state-restored', onCloudRestored);
    return () => window.removeEventListener('omran:cloud-state-restored', onCloudRestored);
  }, []);

  // Persist user library state cleanly
  useEffect(() => {
    saveLibraryState(libraryState);
  }, [libraryState]);

  const savedSet = useMemo(() => new Set(libraryState.savedIds), [libraryState.savedIds]);
  const listenedSet = useMemo(() => new Set(libraryState.listenedIds), [libraryState.listenedIds]);

  const selectedEntry = useMemo(
    () => getPodcastById(selectedId) ?? PODCAST_CATALOG[0],
    [selectedId]
  );

  const filteredEpisodes = useMemo(
    () =>
      filterPodcastCatalog(PODCAST_CATALOG, {
        query: searchQuery,
        tab: activeTab,
        facultyId: facultyFilter,
        savedIds: savedSet,
        listenedIds: listenedSet,
      }),
    [searchQuery, activeTab, facultyFilter, savedSet, listenedSet]
  );

  // Adjacent navigation follows the visible filtered playlist when the current item is inside it
  const playlistForAdjacency = useMemo(
    () => (filteredEpisodes.some((item) => item.id === selectedEntry.id) ? filteredEpisodes : PODCAST_CATALOG),
    [filteredEpisodes, selectedEntry.id]
  );

  const { prev: prevEpisode, next: nextEpisode } = useMemo(
    () => getAdjacentPodcasts(playlistForAdjacency, selectedEntry.id),
    [playlistForAdjacency, selectedEntry.id]
  );

  const selectEpisode = useCallback((entry: PodcastCatalogEntry, scrollOnMobile = false) => {
    setSelectedId(entry.id);
    setLibraryState((prev) =>
      prev.lastEpisodeId === entry.id ? prev : { ...prev, lastEpisodeId: entry.id }
    );
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (url.pathname === '/podcasts') {
        url.searchParams.set('ep', entry.id);
        window.history.replaceState(null, '', `${url.pathname}${url.search}`);
      }
      if (scrollOnMobile && window.innerWidth < 1024 && stageRef.current) {
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        stageRef.current.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    }
  }, []);

  const toggleSaved = useCallback((episodeId: string) => {
    setLibraryState((prev) => {
      const exists = prev.savedIds.includes(episodeId);
      return {
        ...prev,
        savedIds: exists
          ? prev.savedIds.filter((id) => id !== episodeId)
          : [episodeId, ...prev.savedIds],
      };
    });
  }, []);

  const toggleListened = useCallback((episodeId: string) => {
    setLibraryState((prev) => {
      const exists = prev.listenedIds.includes(episodeId);
      return {
        ...prev,
        listenedIds: exists
          ? prev.listenedIds.filter((id) => id !== episodeId)
          : [episodeId, ...prev.listenedIds],
      };
    });
  }, []);

  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setActiveTab('all');
    setFacultyFilter('all');
  }, []);

  const totalDurationLabel = useMemo(
    () => formatTotalListeningDuration(PODCAST_TOTAL_DURATION_SEC, isFa),
    [isFa]
  );

  const listenedCount = libraryState.listenedIds.length;
  const savedCount = libraryState.savedIds.length;
  const progressRatio = Math.min(1, listenedCount / Math.max(1, PODCAST_TOTAL_COUNT));

  const tabs = useMemo(
    () =>
      [
        {
          id: 'all' as const,
          label: isFa ? 'همه' : 'All',
          badge: numberFmt(PODCAST_TOTAL_COUNT),
        },
        {
          id: 'faculties' as const,
          label: isFa ? 'مقدمه دانشکده‌ها' : 'Faculties',
          badge: numberFmt(PODCAST_FACULTIES_SERIES_COUNT),
        },
        {
          id: 'chopra' as const,
          label: isFa ? 'دینامیک چوپرا' : 'Chopra',
          badge: numberFmt(PODCAST_CHOPRA_SERIES_COUNT),
        },
        {
          id: 'saved' as const,
          label: isFa ? 'نشان‌شده' : 'Saved',
          badge: numberFmt(savedCount),
        },
        {
          id: 'listened' as const,
          label: isFa ? 'شنیده‌شده' : 'Listened',
          badge: numberFmt(listenedCount),
        },
      ] as const,
    [isFa, numberFmt, savedCount, listenedCount]
  );

  const selectedIsSaved = savedSet.has(selectedEntry.id);
  const selectedIsListened = listenedSet.has(selectedEntry.id);
  const hasActiveFilters =
    searchQuery.trim().length > 0 || activeTab !== 'all' || facultyFilter !== 'all';

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="podcasts-hub-view"
      className="min-w-0 overflow-x-clip space-y-5 sm:space-y-6"
    >
      {/* Light-mode sky-blue Liquid Glass Hero (deep-navy solely under .dark) */}
      <section className="podcasts-hero">
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2.5 min-w-0 max-w-2xl">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[#1d507c] dark:text-[#9ed0ff]">
              <Headphones className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isFa ? 'کتابخانه صوتی دانشگاه عمران' : 'University Audio Library'}</span>
              <span aria-hidden="true" className="opacity-50">·</span>
              <span className="font-mono-tabular">
                {numberFmt(PODCAST_TOTAL_COUNT)} {isFa ? 'اپیزود' : 'episodes'}
              </span>
              <span aria-hidden="true" className="opacity-50">·</span>
              <span>{totalDurationLabel}</span>
            </div>

            <h1 className="uni-h1 text-[#0d2d4a] dark:text-white">
              {isFa
                ? 'پادکست‌های تخصصی مهندسی عمران'
                : 'Civil Engineering Podcasts'}
            </h1>

            <p className="uni-prose text-[#355470] dark:text-[#d3ebff]">
              {isFa
                ? 'گفت‌وگوهای فارسی در کنار درسنامه‌ها: از مبانی ۱۴ دانشکده تخصصی تا پوشش کامل فصل‌های ۱ تا ۲۳ دینامیک سازه چوپرا.'
                : `Persian audio deep dives mapped directly to university lessons: ${PODCAST_FACULTIES_SERIES_COUNT} faculty episodes plus all ${PODCAST_CHOPRA_SERIES_COUNT} chapters of Chopra Structural Dynamics.`}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0 lg:min-w-[230px]">
            <div className="w-full sm:w-52 lg:w-full space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#23496b] dark:text-[#c7e4ff]">
                <span>{isFa ? 'پیشرفت شنیدن' : 'Listening progress'}</span>
                <span className="font-mono-tabular">
                  {isFa
                    ? `${numberFmt(listenedCount)} از ${numberFmt(PODCAST_TOTAL_COUNT)}`
                    : `${numberFmt(listenedCount)} / ${numberFmt(PODCAST_TOTAL_COUNT)}`}
                </span>
              </div>
              <div
                className="podcasts-progress-track"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={PODCAST_TOTAL_COUNT}
                aria-valuenow={listenedCount}
                aria-label={isFa ? 'پیشرفت شنیدن پادکست‌ها' : 'Podcast listening progress'}
              >
                <div
                  className="podcasts-progress-fill"
                  style={{ transform: `scaleX(${progressRatio})` }}
                />
              </div>
            </div>

            <UniversityGlassButton
              size="md"
              material="tinted"
              cssOnly
              className="bg-[#007AFF] hover:bg-[#0066D6] text-white min-h-[44px] justify-center whitespace-nowrap"
              icon={<BookOpen className="w-4 h-4" />}
              onClick={() => onOpenLesson(selectedEntry.facultyId, selectedEntry.lessonId)}
            >
              {isFa ? 'باز کردن درس این اپیزود' : 'Open episode lesson'}
            </UniversityGlassButton>
          </div>
        </div>
      </section>

      {/* Main 2-zone responsive layout: sticky player + searchable catalog */}
      <div className="podcasts-grid space-y-6 lg:space-y-0">
        {/* Zone 1: Now Playing Stage */}
        <section
          ref={stageRef}
          aria-label={isFa ? 'پخش‌کننده اپیزود انتخاب‌شده' : 'Selected episode player'}
          className="podcasts-stage-sticky scroll-mt-20 space-y-3 min-w-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#455F75] dark:text-[#A9C2D6]">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 min-w-0">
              <span dir="ltr" className="font-mono-tabular font-bold text-[#173B59] dark:text-[#7CC4FF]">
                {selectedEntry.facultyCode}
              </span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onOpenFaculties(selectedEntry.facultyId)}
                className="inline-flex items-center min-h-[44px] sm:min-h-0 font-semibold hover:text-[#0066D6] dark:hover:text-[#7CC4FF] transition-colors cursor-pointer truncate max-w-[220px] sm:max-w-none"
              >
                {isFa ? selectedEntry.facultyTitleFa : selectedEntry.facultyTitleEn}
              </button>
              <span aria-hidden="true">·</span>
              <span className="truncate max-w-[220px] sm:max-w-none">
                {isFa ? selectedEntry.lessonTitleFa : selectedEntry.lessonTitleEn}
              </span>
            </div>
            <span className="font-mono-tabular text-xs opacity-80">
              {selectedEntry.episodeLabel} ·{' '}
              <bdi dir="ltr">
                {isFa ? toPersianDigits(selectedEntry.durationText) : selectedEntry.durationText}
              </bdi>
            </span>
          </div>

          <ChopraChapterAudioPlayer
            key={selectedEntry.id}
            episode={selectedEntry.episode}
            isFa={isFa}
          />

          {/* Thumb-friendly quick actions directly below player */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleListened(selectedEntry.id)}
              data-testid="podcast-toggle-listened"
              className={`podcasts-action-btn inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl border text-xs font-bold cursor-pointer ${
                selectedIsListened
                  ? 'border-emerald-500/45 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                  : 'border-[#173B59]/14 dark:border-white/14 bg-white/80 dark:bg-white/[0.06] text-[#173B59] dark:text-[#E6EDF3] hover:border-[#007AFF]/45'
              }`}
            >
              {selectedIsListened ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <Circle className="w-4 h-4 shrink-0" />
              )}
              <span className="truncate">
                {selectedIsListened
                  ? isFa
                    ? 'شنیده شد'
                    : 'Listened'
                  : isFa
                    ? 'علامت شنیده‌شده'
                    : 'Mark listened'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleSaved(selectedEntry.id)}
              data-testid="podcast-toggle-saved"
              className={`podcasts-action-btn inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl border text-xs font-bold cursor-pointer ${
                selectedIsSaved
                  ? 'border-[#007AFF]/45 bg-[#E5F2FF] dark:bg-[#0A84FF]/20 text-[#005BBF] dark:text-[#8AD8FF]'
                  : 'border-[#173B59]/14 dark:border-white/14 bg-white/80 dark:bg-white/[0.06] text-[#173B59] dark:text-[#E6EDF3] hover:border-[#007AFF]/45'
              }`}
            >
              {selectedIsSaved ? (
                <BookmarkCheck className="w-4 h-4 shrink-0" />
              ) : (
                <Bookmark className="w-4 h-4 shrink-0" />
              )}
              <span className="truncate">
                {selectedIsSaved
                  ? isFa
                    ? 'نشان‌شده'
                    : 'Saved'
                  : isFa
                    ? 'نشان کردن'
                    : 'Save episode'}
              </span>
            </button>

            <button
              type="button"
              disabled={!prevEpisode}
              onClick={() => prevEpisode && selectEpisode(prevEpisode)}
              className="podcasts-action-btn inline-flex items-center justify-center gap-1.5 px-3 rounded-xl border border-[#173B59]/14 dark:border-white/14 bg-white/80 dark:bg-white/[0.06] text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3] hover:border-[#007AFF]/45 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              {isRtl ? <SkipForward className="w-4 h-4 shrink-0" /> : <SkipBack className="w-4 h-4 shrink-0" />}
              <span>{isFa ? 'اپیزود قبلی' : 'Previous'}</span>
            </button>

            <button
              type="button"
              disabled={!nextEpisode}
              onClick={() => nextEpisode && selectEpisode(nextEpisode)}
              className="podcasts-action-btn inline-flex items-center justify-center gap-1.5 px-3 rounded-xl border border-[#173B59]/14 dark:border-white/14 bg-white/80 dark:bg-white/[0.06] text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3] hover:border-[#007AFF]/45 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>{isFa ? 'اپیزود بعدی' : 'Next'}</span>
              {isRtl ? <SkipBack className="w-4 h-4 shrink-0" /> : <SkipForward className="w-4 h-4 shrink-0" />}
            </button>
          </div>
        </section>

        {/* Zone 2: Search, Filters & Episode Catalog */}
        <section
          aria-label={isFa ? 'فهرست اپیزودهای پادکست' : 'Podcast episode catalog'}
          className="min-w-0 space-y-4"
        >
          {/* Search input */}
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#546778] dark:text-[#9AB0C4] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="podcasts-search-input"
              placeholder={
                isFa
                  ? 'جستجو در عنوان، دانشکده، فصل چوپرا یا موضوع...'
                  : 'Search titles, faculties, Chopra chapters, or topics...'
              }
              aria-label={isFa ? 'جستجو در پادکست‌های دانشگاه' : 'Search university podcasts'}
              className="w-full min-h-[46px] ps-10 pe-11 rounded-2xl bg-white dark:bg-[#0D1F2F] border border-[#173B59]/14 dark:border-white/14 text-sm text-[#0F273B] dark:text-[#E6EDF3] placeholder:text-[#647B8E] dark:placeholder:text-[#88A2B8] focus:outline-none focus:ring-2 focus:ring-[#007AFF]/40"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={isFa ? 'پاک کردن جستجو' : 'Clear search'}
                className="absolute top-1/2 -translate-y-1/2 end-1 size-10 rounded-xl grid place-items-center text-[#546778] dark:text-[#9AB0C4] hover:text-[#0F273B] dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Series filter tabs */}
          <UniversityTabBar<PodcastFilterTab>
            tabs={tabs}
            activeId={activeTab}
            onChange={setActiveTab}
            ariaLabel={isFa ? 'فیلتر سری پادکست‌ها' : 'Filter podcast series'}
            isRtl={isRtl}
            cssOnly
          />

          {/* Horizontal faculty selector rail */}
          <div
            role="group"
            aria-label={isFa ? 'فیلتر بر اساس دانشکده' : 'Filter by faculty'}
            className="podcasts-faculty-rail flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
          >
            <button
              type="button"
              onClick={() => setFacultyFilter('all')}
              className={`podcasts-faculty-btn shrink-0 px-3 rounded-xl border text-xs font-semibold whitespace-nowrap cursor-pointer ${
                facultyFilter === 'all'
                  ? 'border-[#007AFF]/50 bg-[#007AFF] text-white'
                  : 'border-[#173B59]/12 dark:border-white/12 bg-white/75 dark:bg-white/[0.05] text-[#2F4658] dark:text-[#CBD6DF] hover:border-[#007AFF]/40'
              }`}
            >
              {isFa ? 'همه دانشکده‌ها' : 'All faculties'}
            </button>
            {PODCAST_FACULTIES.map((fac) => {
              const active = facultyFilter === fac.id;
              return (
                <button
                  key={fac.id}
                  type="button"
                  onClick={() => setFacultyFilter(fac.id)}
                  className={`podcasts-faculty-btn shrink-0 px-3 rounded-xl border text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    active
                      ? 'border-[#007AFF]/50 bg-[#007AFF] text-white'
                      : 'border-[#173B59]/12 dark:border-white/12 bg-white/75 dark:bg-white/[0.05] text-[#2F4658] dark:text-[#CBD6DF] hover:border-[#007AFF]/40'
                  }`}
                >
                  {isFa ? fac.titleFa : fac.titleEn}
                </button>
              );
            })}
          </div>

          {/* Count & reset strip */}
          <div className="flex items-center justify-between gap-2 text-xs text-[#4B6478] dark:text-[#9CB6CB]">
            <span className="font-mono-tabular">
              {isFa
                ? `${numberFmt(filteredEpisodes.length)} اپیزود نمایش داده می‌شود`
                : `Showing ${numberFmt(filteredEpisodes.length)} episodes`}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 min-h-[44px] px-2.5 font-semibold text-[#0066D6] dark:text-[#7CC4FF] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isFa ? 'پاک کردن فیلترها' : 'Reset filters'}</span>
              </button>
            )}
          </div>

          {/* Episode list */}
          {filteredEpisodes.length === 0 ? (
            <div className="uni-panel p-8 text-center space-y-3">
              <Headphones className="w-8 h-8 mx-auto text-[#546778] dark:text-[#88A2B8] opacity-60" />
              <div className="text-sm font-bold text-[#0F273B] dark:text-white">
                {activeTab === 'saved'
                  ? isFa
                    ? 'هنوز اپیزودی نشان نکرده‌اید.'
                    : 'No saved episodes yet.'
                  : activeTab === 'listened'
                    ? isFa
                      ? 'هنوز اپیزودی را به‌عنوان شنیده‌شده علامت نزده‌اید.'
                      : 'No episodes marked as listened yet.'
                    : isFa
                      ? 'پادکستی با این جستجو یا فیلتر پیدا نشد.'
                      : 'No podcasts match your search or filters.'}
              </div>
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-[#007AFF] text-white text-xs font-bold hover:bg-[#0066D6] transition-colors cursor-pointer"
              >
                {isFa ? 'نمایش همه اپیزودها' : 'Show all episodes'}
              </button>
            </div>
          ) : (
            <div
              role="list"
              aria-label={isFa ? 'لیست پادکست‌ها' : 'Episode list'}
              className="space-y-2"
            >
              {filteredEpisodes.map((entry) => {
                const isSelected = entry.id === selectedEntry.id;
                const isDone = listenedSet.has(entry.id);
                const isSaved = savedSet.has(entry.id);
                return (
                  <article
                    key={entry.id}
                    role="listitem"
                    data-active={isSelected}
                    className="podcasts-row flex items-center gap-2 rounded-2xl border border-[#173B59]/10 dark:border-white/10 bg-white/85 dark:bg-[#0E2030]/80 p-2 sm:p-2.5 hover:border-[#007AFF]/35"
                  >
                    <button
                      type="button"
                      onClick={() => selectEpisode(entry, true)}
                      aria-current={isSelected ? 'true' : undefined}
                      className="podcasts-row-trigger flex-1 min-w-0 flex items-start gap-3 text-start min-h-[56px] p-1.5 rounded-xl cursor-pointer"
                    >
                      <span
                        dir="ltr"
                        className={`mt-0.5 size-11 shrink-0 rounded-xl grid place-items-center font-mono-tabular text-xs font-bold ${
                          isSelected
                            ? 'bg-[#0066D6] dark:bg-[#0062CC] text-white'
                            : isDone
                              ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                              : 'bg-[#173B59]/[0.06] dark:bg-white/[0.08] text-[#173B59] dark:text-[#BFD9EF]'
                        }`}
                      >
                        {isSelected ? (
                          <span className="podcasts-wave-icon" aria-hidden="true">
                            <span />
                            <span />
                            <span />
                          </span>
                        ) : (
                          entry.episodeLabel.replace(/\s+/g, '')
                        )}
                      </span>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="uni-heading text-base font-bold leading-relaxed text-[#0F273B] dark:text-white line-clamp-2">
                          <RichMathText text={isFa ? entry.episode.titleFa : entry.episode.titleEn} />
                        </div>
                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#4B6478] dark:text-[#9CB6CB]">
                          <span>{isFa ? entry.facultyTitleFa : entry.facultyTitleEn}</span>
                          <span aria-hidden="true">·</span>
                          <span dir="ltr" className="font-mono-tabular">
                            {isFa ? toPersianDigits(entry.durationText) : entry.durationText}
                          </span>
                          {entry.chapterCount > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tabular">
                                {numberFmt(entry.chapterCount)} {isFa ? 'سرفصل' : 'chapters'}
                              </span>
                            </>
                          )}
                          {isSelected && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-bold text-[#0066D6] dark:text-[#7CC4FF]">
                                {isFa ? 'در حال پخش' : 'Selected'}
                              </span>
                            </>
                          )}
                          {!isSelected && isDone && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                                {isFa ? 'شنیده شد' : 'Listened'}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>

                    <div className="flex flex-col sm:flex-row items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleSaved(entry.id)}
                        aria-label={
                          isSaved
                            ? isFa
                              ? `حذف نشان ${entry.episode.titleFa}`
                              : `Remove bookmark for ${entry.episode.titleEn}`
                            : isFa
                              ? `نشان کردن ${entry.episode.titleFa}`
                              : `Bookmark ${entry.episode.titleEn}`
                        }
                        className={`size-11 rounded-xl grid place-items-center transition-colors cursor-pointer ${
                          isSaved
                            ? 'text-[#007AFF] dark:text-[#7CC4FF] bg-[#007AFF]/10'
                            : 'text-[#546778] dark:text-[#9AB0C4] hover:bg-[#173B59]/[0.06] dark:hover:bg-white/[0.08]'
                        }`}
                      >
                        {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenLesson(entry.facultyId, entry.lessonId)}
                        aria-label={
                          isFa
                            ? `باز کردن درس ${entry.lessonTitleFa}`
                            : `Open lesson ${entry.lessonTitleEn}`
                        }
                        title={isFa ? `درس: ${entry.lessonTitleFa}` : `Lesson: ${entry.lessonTitleEn}`}
                        className="size-11 rounded-xl grid place-items-center text-[#546778] dark:text-[#9AB0C4] hover:text-[#0066D6] dark:hover:text-[#7CC4FF] hover:bg-[#173B59]/[0.06] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
                      >
                        <DirArrow className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
