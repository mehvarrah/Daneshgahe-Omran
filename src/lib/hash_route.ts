import type { CalculatorId } from '../contracts/calculator_modes';
import type { AssignmentTab } from '../contracts/calculator_modes';
import {
  VALID_CALC_IDS,
  VALID_CHAPTER_IDS,
  VALID_FACULTY_IDS,
} from '../data/home_catalog_lite';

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
  calcInitialId?: CalculatorId;
}

export function parseHashRoute(
  rawHashWithPrefix: string,
  chapters: RouteChapter[] = []
): ParsedHashRoute {
  const base: ParsedHashRoute = {
    activeView: 'home',
    selectedChapterId: 'ch01',
    selectedFacultyId: null,
    selectedLessonId: null,
    activeMovie: null,
    activeMovieIdx: undefined,
    activeAssignmentTab: 'calendar',
  };

  const rawHash = (rawHashWithPrefix || '').replace(/^#/, '');
  const [hashPath, queryPart] = rawHash.split('?');

  if (!hashPath || hashPath === 'home') {
    return base;
  }

  if (hashPath.startsWith('player/')) {
    const parts = hashPath.split('/');
    const chId = parts[1];
    const rawFile = parts.slice(2).join('/');
    let decodedFile = rawFile;
    try {
      decodedFile = decodeURIComponent(rawFile);
    } catch {
      decodedFile = rawFile;
    }
    if (chapters.length === 0) {
      if (chId && rawFile && VALID_CHAPTER_IDS.has(chId)) {
        return {
          ...base,
          activeView: 'player',
          selectedChapterId: chId,
          activeMovie: null,
          activeMovieIdx: undefined,
        };
      }
      return base;
    }
    const matchedChapter = chapters.find((c) => c.id === chId);
    if (matchedChapter) {
      const params = new URLSearchParams(queryPart || '');
      const idxStr = params.get('idx');
      const parsedIdx = idxStr !== null && /^\d+$/.test(idxStr) ? Number(idxStr) : undefined;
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
          ...base,
          activeView: 'player',
          selectedChapterId: matchedChapter.id,
          activeMovie: matchedChapter.movies[movieIdx],
          activeMovieIdx: movieIdx,
        };
      }
    }
    return base;
  }

  if (hashPath === 'faculties') {
    return { ...base, activeView: 'faculties' };
  }

  if (hashPath.startsWith('faculty/')) {
    const rest = hashPath.slice('faculty/'.length);
    const slashIdx = rest.indexOf('/');
    const facId = slashIdx >= 0 ? rest.slice(0, slashIdx) : rest;
    const pathLessonId = slashIdx >= 0 ? rest.slice(slashIdx + 1) : '';
    const isValidFac = VALID_FACULTY_IDS.has(facId);
    const params = new URLSearchParams(queryPart || '');
    const lessonParam = params.get('lesson') || pathLessonId || null;
    return {
      ...base,
      activeView: 'faculties',
      selectedFacultyId: isValidFac ? facId : null,
      selectedLessonId: isValidFac && lessonParam ? lessonParam : null,
    };
  }

  if (hashPath === 'civil-intro' || hashPath === 'prechapter') {
    return { ...base, activeView: 'civil_intro' };
  }

  if (hashPath === 'intro') {
    return { ...base, activeView: 'intro' };
  }

  if (hashPath === 'chapters') {
    return { ...base, activeView: 'chapters' };
  }

  if (hashPath === 'appendices') {
    return { ...base, activeView: 'appendices' };
  }

  if (hashPath === 'calculators' || hashPath.startsWith('calculators/')) {
    const maybeCalcId = hashPath.startsWith('calculators/')
      ? hashPath.slice('calculators/'.length)
      : '';
    return {
      ...base,
      activeView: 'calculators',
      calcInitialId: VALID_CALC_IDS.has(maybeCalcId as CalculatorId)
        ? (maybeCalcId as CalculatorId)
        : undefined,
    };
  }

  if (hashPath === 'advanced') {
    return { ...base, activeView: 'advanced' };
  }

  if (hashPath === 'animations') {
    return { ...base, activeView: 'animations' };
  }

  if (hashPath === 'assignments') {
    return { ...base, activeView: 'assignments', activeAssignmentTab: 'calendar' };
  }

  if (hashPath === 'solved') {
    return { ...base, activeView: 'assignments', activeAssignmentTab: 'solved' };
  }

  if (hashPath === 'saved') {
    return { ...base, activeView: 'saved' };
  }

  if (chapters.some((c) => c.id === hashPath) || VALID_CHAPTER_IDS.has(hashPath)) {
    return {
      ...base,
      activeView: 'chapter',
      selectedChapterId: hashPath,
    };
  }

  return base;
}
