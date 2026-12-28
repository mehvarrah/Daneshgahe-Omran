import type { CalculatorId } from '../../contracts/calculator_modes';
import type { AssignmentTab } from '../../contracts/calculator_modes';
import {
  VALID_CALC_IDS,
  VALID_CHAPTER_IDS,
  VALID_FACULTY_IDS,
} from '../../data/home_catalog_lite';

export type ActiveView =
  | 'home'
  | 'faculties'
  | 'civil_intro'
  | 'intro'
  | 'chapters'
  | 'chapter'
  | 'appendices'
  | 'assignments'
  | 'calculators'
  | 'advanced'
  | 'animations'
  | 'saved'
  | 'journey'
  | 'dashboard'
  | 'podcasts'
  | 'player';

export interface RouteMovie {
  file: string;
  title: string;
  thumb: string;
  category: string;
  comment: string;
  btnText?: string;
}

export interface RouteChapter {
  id: string;
  num: number | null;
  title: string;
  movies: RouteMovie[];
}

export interface ParsedHashRoute {
  activeView: ActiveView;
  selectedChapterId: string;
  selectedFacultyId: string | null;
  selectedLessonId: string | null;
  activeMovie: RouteMovie | null;
  activeMovieIdx: number | undefined;
  activeAssignmentTab: AssignmentTab;
  selectedEpisodeId: string | null;
  calcInitialId?: CalculatorId;
  /** Set for email links: /verify-email and /reset-password (token in query). */
  authAction: 'verify' | 'reset' | null;
  /** One-time code from the email link query; must be stripped from the URL. */
  authToken: string | null;
  /** True when the path did not match any known route (show a notice). */
  routeNotFound: boolean;
}

export interface ResolvedAppRoute extends ParsedHashRoute {
  /** Canonical History API path (plus meaningful query params such as ?lesson= or ?idx=). */
  canonicalPath: string;
  /** True when the route came from a legacy `#...` URL that should be canonicalized via replaceState. */
  isLegacyHash: boolean;
}

export interface AppLocationLike {
  pathname?: string;
  search?: string;
  hash?: string;
}

export type CleanRouteTarget =
  | { view: 'home' }
  | { view: 'faculties'; facultyId?: string | null; lessonId?: string | null }
  | { view: 'civil_intro' }
  | { view: 'intro' }
  | { view: 'chapters' }
  | { view: 'chapter'; chapterId: string }
  | { view: 'appendices' }
  | { view: 'assignments'; tab?: AssignmentTab }
  | { view: 'calculators'; calcId?: CalculatorId }
  | { view: 'advanced' }
  | { view: 'animations' }
  | { view: 'saved' }
  | { view: 'journey' }
  | { view: 'dashboard' }
  | { view: 'podcasts'; episodeId?: string | null }
  | { view: 'player'; chapterId: string; file: string; idx?: number };

/**
 * In-page DOM anchors (such as the WCAG skip-link `#main-content` or Home section anchors)
 * must never be treated as legacy SPA routes.
 */
const IN_PAGE_ANCHOR_HASHES = new Set([
  'main-content',
  'start-here',
  'live-observatory',
  'faculties-directory',
  'campus-faculties',
  'fac03-core-hub',
]);

function createBaseRoute(): ParsedHashRoute {
  return {
    activeView: 'home',
    selectedChapterId: 'ch01',
    selectedFacultyId: null,
    selectedLessonId: null,
    activeMovie: null,
    activeMovieIdx: undefined,
    activeAssignmentTab: 'calendar',
    selectedEpisodeId: null,
    authAction: null,
    authToken: null,
    routeNotFound: false,
  };
}

function normalizeRouteSegment(rawPath: string): string {
  return (rawPath || '')
    .trim()
    .replace(/^#/, '')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '');
}

/**
 * Core pure route parser shared by both legacy `#hash` routes and clean History API paths.
 */
function parseNormalizedRoute(
  normalizedPath: string,
  queryPart: string,
  chapters: RouteChapter[] = []
): { route: ParsedHashRoute; recognized: boolean; playerFile?: string; playerIdx?: number } {
  const base = createBaseRoute();

  if (!normalizedPath || normalizedPath === 'home' || normalizedPath === 'index.html') {
    return { route: base, recognized: true };
  }

  // Email links sent by the backend: /verify-email?token=... and
  // /reset-password?token=... Land on the dashboard with the account modal
  // opened on the right tab; the canonical path strips the one-time code.
  if (normalizedPath === 'verify-email' || normalizedPath === 'reset-password') {
    const params = new URLSearchParams(queryPart || '');
    const token = params.get('token');
    return {
      route: {
        ...base,
        activeView: 'dashboard',
        authAction: normalizedPath === 'verify-email' ? 'verify' : 'reset',
        authToken: token && token.trim() ? token.trim() : null,
      },
      recognized: true,
    };
  }

  // Legacy chapter links such as #/chapter/ch08 (and /chapter/ch08).
  if (normalizedPath.startsWith('chapter/')) {
    const chId = normalizedPath.slice('chapter/'.length).split('/')[0];
    if (VALID_CHAPTER_IDS.has(chId) || chapters.some((c) => c.id === chId)) {
      return {
        route: { ...base, activeView: 'chapter', selectedChapterId: chId },
        recognized: true,
      };
    }
    return { route: { ...base, routeNotFound: true }, recognized: false };
  }

  if (normalizedPath.startsWith('player/')) {
    const parts = normalizedPath.split('/');
    const chId = parts[1];
    const rawFile = parts.slice(2).join('/');
    let decodedFile = rawFile;
    try {
      decodedFile = decodeURIComponent(rawFile);
    } catch {
      decodedFile = rawFile;
    }
    const params = new URLSearchParams(queryPart || '');
    const idxStr = params.get('idx');
    const parsedIdx = idxStr !== null && /^\d+$/.test(idxStr) ? Number(idxStr) : undefined;

    if (chapters.length === 0) {
      if (chId && rawFile && VALID_CHAPTER_IDS.has(chId)) {
        return {
          route: {
            ...base,
            activeView: 'player',
            selectedChapterId: chId,
            activeMovie: null,
            activeMovieIdx: undefined,
          },
          recognized: true,
          playerFile: decodedFile,
          playerIdx: parsedIdx,
        };
      }
      return { route: { ...base, routeNotFound: true }, recognized: false };
    }
    const matchedChapter = chapters.find((c) => c.id === chId);
    if (matchedChapter) {
      let movieIdx = -1;
      if (
        parsedIdx !== undefined &&
        parsedIdx >= 0 &&
        parsedIdx < matchedChapter.movies.length &&
        matchedChapter.movies[parsedIdx].file === decodedFile
      ) {
        movieIdx = parsedIdx;
      } else {
        movieIdx = matchedChapter.movies.findIndex((m) => m.file === decodedFile);
      }

      if (movieIdx >= 0) {
        return {
          route: {
            ...base,
            activeView: 'player',
            selectedChapterId: matchedChapter.id,
            activeMovie: matchedChapter.movies[movieIdx],
            activeMovieIdx: movieIdx,
          },
          recognized: true,
          playerFile: matchedChapter.movies[movieIdx].file,
          playerIdx: movieIdx,
        };
      }
    }
    return { route: { ...base, routeNotFound: true }, recognized: false };
  }

  if (normalizedPath === 'faculties') {
    return { route: { ...base, activeView: 'faculties' }, recognized: true };
  }

  if (normalizedPath.startsWith('faculty/')) {
    const rest = normalizedPath.slice('faculty/'.length);
    const slashIdx = rest.indexOf('/');
    const facId = slashIdx >= 0 ? rest.slice(0, slashIdx) : rest;
    const rawPathLessonId = slashIdx >= 0 ? rest.slice(slashIdx + 1) : '';
    let pathLessonId = rawPathLessonId;
    try {
      pathLessonId = decodeURIComponent(rawPathLessonId);
    } catch {
      pathLessonId = rawPathLessonId;
    }
    const isValidFac = VALID_FACULTY_IDS.has(facId);
    const params = new URLSearchParams(queryPart || '');
    const lessonParam = params.get('lesson') || pathLessonId || null;
    return {
      route: {
        ...base,
        activeView: 'faculties',
        selectedFacultyId: isValidFac ? facId : null,
        selectedLessonId: isValidFac && lessonParam ? lessonParam : null,
        routeNotFound: !isValidFac,
      },
      recognized: true,
    };
  }

  if (normalizedPath === 'civil-intro' || normalizedPath === 'prechapter') {
    return { route: { ...base, activeView: 'civil_intro' }, recognized: true };
  }

  if (normalizedPath === 'intro') {
    return { route: { ...base, activeView: 'intro' }, recognized: true };
  }

  if (normalizedPath === 'chapters') {
    return { route: { ...base, activeView: 'chapters' }, recognized: true };
  }

  if (normalizedPath === 'appendices') {
    return { route: { ...base, activeView: 'appendices' }, recognized: true };
  }

  if (normalizedPath === 'calculators' || normalizedPath.startsWith('calculators/')) {
    const maybeCalcId = normalizedPath.startsWith('calculators/')
      ? normalizedPath.slice('calculators/'.length)
      : '';
    return {
      route: {
        ...base,
        activeView: 'calculators',
        calcInitialId: VALID_CALC_IDS.has(maybeCalcId as CalculatorId)
          ? (maybeCalcId as CalculatorId)
          : undefined,
        routeNotFound:
          maybeCalcId !== '' && !VALID_CALC_IDS.has(maybeCalcId as CalculatorId),
      },
      recognized: true,
    };
  }

  if (normalizedPath === 'advanced') {
    return { route: { ...base, activeView: 'advanced' }, recognized: true };
  }

  if (normalizedPath === 'animations') {
    return { route: { ...base, activeView: 'animations' }, recognized: true };
  }

  if (normalizedPath === 'assignments') {
    return {
      route: { ...base, activeView: 'assignments', activeAssignmentTab: 'calendar' },
      recognized: true,
    };
  }

  if (normalizedPath === 'solved') {
    return {
      route: { ...base, activeView: 'assignments', activeAssignmentTab: 'solved' },
      recognized: true,
    };
  }

  if (normalizedPath === 'saved') {
    return { route: { ...base, activeView: 'saved' }, recognized: true };
  }

  if (normalizedPath === 'journey') {
    return { route: { ...base, activeView: 'journey' }, recognized: true };
  }
  if (normalizedPath === 'dashboard') {
    return { route: { ...base, activeView: 'dashboard' }, recognized: true };
  }
  if (normalizedPath === 'podcasts') {
    const params = new URLSearchParams(queryPart || '');
    const ep = params.get('ep');
    return {
      route: {
        ...base,
        activeView: 'podcasts',
        selectedEpisodeId: ep && ep.trim() ? ep.trim() : null,
      },
      recognized: true,
    };
  }

  if (chapters.some((c) => c.id === normalizedPath) || VALID_CHAPTER_IDS.has(normalizedPath)) {
    return {
      route: {
        ...base,
        activeView: 'chapter',
        selectedChapterId: normalizedPath,
      },
      recognized: true,
    };
  }

  return { route: { ...base, routeNotFound: true }, recognized: false };
}

/**
 * Builds a canonical History API clean URL path for any application route target.
 */
export function buildCleanPath(target: CleanRouteTarget): string {
  switch (target.view) {
    case 'home':
      return '/';
    case 'faculties': {
      if (!target.facultyId || !VALID_FACULTY_IDS.has(target.facultyId)) {
        return '/faculties';
      }
      return target.lessonId
        ? `/faculty/${target.facultyId}?lesson=${encodeURIComponent(target.lessonId)}`
        : `/faculty/${target.facultyId}`;
    }
    case 'civil_intro':
      return '/civil-intro';
    case 'intro':
      return '/intro';
    case 'chapters':
      return '/chapters';
    case 'chapter':
      return `/${target.chapterId}`;
    case 'appendices':
      return '/appendices';
    case 'assignments':
      return target.tab === 'solved' ? '/solved' : '/assignments';
    case 'calculators':
      return target.calcId && VALID_CALC_IDS.has(target.calcId)
        ? `/calculators/${target.calcId}`
        : '/calculators';
    case 'advanced':
      return '/advanced';
    case 'animations':
      return '/animations';
    case 'saved':
      return '/saved';
    case 'journey':
      return '/journey';
    case 'dashboard':
      return '/dashboard';
    case 'podcasts':
      return target.episodeId
        ? `/podcasts?ep=${encodeURIComponent(target.episodeId)}`
        : '/podcasts';
    case 'player':
      return `/player/${target.chapterId}/${encodeURIComponent(target.file)}${
        typeof target.idx === 'number' ? `?idx=${target.idx}` : ''
      }`;
  }
}

function buildCanonicalPathFromParsed(
  route: ParsedHashRoute,
  playerFile?: string,
  playerIdx?: number
): string {
  switch (route.activeView) {
    case 'home':
      return buildCleanPath({ view: 'home' });
    case 'faculties':
      return buildCleanPath({
        view: 'faculties',
        facultyId: route.selectedFacultyId,
        lessonId: route.selectedLessonId,
      });
    case 'civil_intro':
      return buildCleanPath({ view: 'civil_intro' });
    case 'intro':
      return buildCleanPath({ view: 'intro' });
    case 'chapters':
      return buildCleanPath({ view: 'chapters' });
    case 'chapter':
      return buildCleanPath({ view: 'chapter', chapterId: route.selectedChapterId });
    case 'appendices':
      return buildCleanPath({ view: 'appendices' });
    case 'assignments':
      return buildCleanPath({ view: 'assignments', tab: route.activeAssignmentTab });
    case 'calculators':
      return buildCleanPath({ view: 'calculators', calcId: route.calcInitialId });
    case 'advanced':
      return buildCleanPath({ view: 'advanced' });
    case 'animations':
      return buildCleanPath({ view: 'animations' });
    case 'saved':
      return buildCleanPath({ view: 'saved' });
    case 'journey':
      return buildCleanPath({ view: 'journey' });
    case 'dashboard':
      return buildCleanPath({ view: 'dashboard' });
    case 'podcasts':
      return buildCleanPath({ view: 'podcasts', episodeId: route.selectedEpisodeId });
    case 'player': {
      const file = route.activeMovie?.file ?? playerFile;
      const idx = route.activeMovieIdx ?? playerIdx;
      return file
        ? buildCleanPath({
            view: 'player',
            chapterId: route.selectedChapterId,
            file,
            idx,
          })
        : buildCleanPath({ view: 'home' });
    }
  }
}

/**
 * Parses a legacy `#...` hash URL into route state (preserved for full backward compatibility).
 */
export function parseHashRoute(
  rawHashWithPrefix: string,
  chapters: RouteChapter[] = []
): ParsedHashRoute {
  const rawHash = (rawHashWithPrefix || '').replace(/^#/, '');
  const [hashPath, queryPart] = rawHash.split('?');
  return parseNormalizedRoute(normalizeRouteSegment(hashPath || ''), queryPart || '', chapters).route;
}

/**
 * Parses a clean History API URL (`pathname` + `search`) into route state.
 */
export function parseCleanPathRoute(
  pathname: string,
  search = '',
  chapters: RouteChapter[] = []
): ParsedHashRoute {
  const cleanSearch = (search || '').replace(/^\?/, '');
  return parseNormalizedRoute(normalizeRouteSegment(pathname), cleanSearch, chapters).route;
}

/**
 * Resolves the active route from a browser `Location` (clean History API paths first,
 * with automatic backward-compatible resolution & canonicalization of legacy `#hash` URLs).
 * In-page DOM anchors like `#main-content` are ignored so keyboard skip-links never alter routing.
 */
export function parseAppLocation(
  location: AppLocationLike,
  chapters: RouteChapter[] = []
): ResolvedAppRoute {
  const rawHash = (location.hash || '').replace(/^#/, '');
  if (rawHash && !IN_PAGE_ANCHOR_HASHES.has(rawHash)) {
    const [hashPath, hashQuery] = rawHash.split('?');
    const normalizedHash = normalizeRouteSegment(hashPath || '');
    const hashParsed = parseNormalizedRoute(normalizedHash, hashQuery || '', chapters);
    if (hashParsed.recognized) {
      return {
        ...hashParsed.route,
        canonicalPath: buildCanonicalPathFromParsed(
          hashParsed.route,
          hashParsed.playerFile,
          hashParsed.playerIdx
        ),
        isLegacyHash: true,
      };
    }
    // A legacy `#/...` link that matches nothing is a broken link, not an
    // in-page anchor: land home but flag it so the UI can explain.
    if (rawHash.startsWith('/')) {
      return {
        ...hashParsed.route,
        routeNotFound: true,
        canonicalPath: '/',
        isLegacyHash: true,
      };
    }
  }

  const normalizedPath = normalizeRouteSegment(location.pathname || '/');
  const cleanSearch = (location.search || '').replace(/^\?/, '');
  const pathParsed = parseNormalizedRoute(normalizedPath, cleanSearch, chapters);
  return {
    ...pathParsed.route,
    canonicalPath: buildCanonicalPathFromParsed(
      pathParsed.route,
      pathParsed.playerFile,
      pathParsed.playerIdx
    ),
    isLegacyHash: false,
  };
}

/**
 * Formats an absolute canonical URL for `<link rel="canonical">` and `og:url`.
 */
export function canonicalizeRouteUrl(
  origin: string,
  pathname: string,
  search = ''
): string {
  const cleanOrigin = (origin || '').replace(/\/+$/, '');
  const normalizedPath = normalizeRouteSegment(pathname);
  const pathPart = normalizedPath ? `/${normalizedPath}` : '/';
  const params = new URLSearchParams((search || '').replace(/^\?/, ''));
  const kept = new URLSearchParams();
  for (const key of ['lesson', 'idx', 'ep']) {
    const val = params.get(key);
    if (val) kept.set(key, val);
  }
  const qs = kept.toString();
  return `${cleanOrigin}${pathPart}${qs ? `?${qs}` : ''}`;
}
