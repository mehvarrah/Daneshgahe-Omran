import type { AssignmentItem, Chapter, LangMode, Movie } from '../contracts/app';
import type { FacultyId, UniversityFaculty } from '../data/university_faculties';
import type { FacultyLessonsMap } from '../lib/faculty/faculty_lessons_loader';
import type { FacultyCurriculumNode } from '../lib/learning/study_progress';
import { prefetchOnce } from '../lib/routing/route_prefetch';

export interface FullCatalogBundle {
  chapters: Chapter[];
  assignments: AssignmentItem[];
  UNIVERSITY_FACULTIES: UniversityFaculty[];
  getFacultyById: (id: string) => UniversityFaculty | undefined;
  FA_CHAPTERS: Record<string, string>;
  buildFacultyCurriculum: (
    facultyId: string,
    allLessons: FacultyLessonsMap
  ) => FacultyCurriculumNode[];
  getOwnerFacultyForChapter: (chapterId: string) => FacultyId;
  loadFacultyLessons: (facultyId: string | null | undefined) => Promise<FacultyLessonsMap>;
  getChapterDisplay: (ch: Chapter, langMode: LangMode) => {
    faShort: string;
    enShort: string;
    faTitle: string;
    enTitle: string;
    primaryTitle: string;
    secondaryTitle: string;
  };
  getMovieDisplay: (
    chId: string,
    movie: Movie,
    langMode: LangMode,
    idx?: number
  ) => {
    faTitle: string;
    enTitle: string;
    faComment: string;
    enComment: string;
    faCategory: string;
    enCategory: string;
    primaryTitle: string;
    secondaryTitle: string;
    primaryComment: string;
    secondaryComment: string;
    primaryCategory: string;
    actionLabel: string;
  };
}

let cachedCatalog: FullCatalogBundle | null = null;
let inflightPromise: Promise<FullCatalogBundle> | null = null;

export function getCachedFullCatalog(): FullCatalogBundle | null {
  return cachedCatalog;
}

export function loadFullCatalog(): Promise<FullCatalogBundle> {
  if (cachedCatalog) return Promise.resolve(cachedCatalog);
  if (inflightPromise) return inflightPromise;

  inflightPromise = Promise.all([
    import('../data/mecmovies.json'),
    import('../data/university_faculties'),
    import('../data/translations_fa'),
    import('../lib/learning/study_progress'),
    import('../lib/faculty/faculty_lessons_loader'),
    import('./chapter_display'),
  ])
    .then(([mecMod, facMod, trMod, progMod, loaderMod, dispMod]) => {
      const raw = (mecMod.default ?? mecMod) as {
        chapters: Chapter[];
        assignments: AssignmentItem[];
      };
      const bundle: FullCatalogBundle = {
        chapters: raw.chapters,
        assignments: raw.assignments,
        UNIVERSITY_FACULTIES: facMod.UNIVERSITY_FACULTIES,
        getFacultyById: facMod.getFacultyById,
        FA_CHAPTERS: trMod.FA_CHAPTERS,
        buildFacultyCurriculum: progMod.buildFacultyCurriculum,
        getOwnerFacultyForChapter: progMod.getOwnerFacultyForChapter,
        loadFacultyLessons: loaderMod.loadFacultyLessons,
        getChapterDisplay: dispMod.getChapterDisplay,
        getMovieDisplay: dispMod.getMovieDisplay,
      };
      cachedCatalog = bundle;
      return bundle;
    })
    .catch((err) => {
      inflightPromise = null;
      throw err;
    });

  return inflightPromise;
}

export function prefetchFullCatalog(): void {
  prefetchOnce('catalog:full', () => loadFullCatalog());
}
