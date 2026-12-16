/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useCallback, useDeferredValue, useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import mecmoviesDataRaw from './data/mecmovies.json';
import {
  FA_CHAPTERS,
  FA_MOVIES,
  translateCategory,
} from './data/translations_fa';
import { CHAPTERS_RICH } from './data/chapters_rich';
import type { LangMode } from './components/ChapterSandbox';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TOPIC_ANIM_META, type TopicAnimId } from './data/topic_anim_meta';
import type { AssignmentTab } from './components/NativeAssignmentsView';
import type { AnimationSceneId } from './components/StructuralAnimationStudio';
import { CALCULATORS, type CalculatorId } from './data/calculators_catalog';
import { UniversityHomeView } from './components/UniversityHomeView';
import { UniversityFooter } from './components/UniversityFooter';
import { FacultySidebarNav } from './components/FacultySidebarNav';
import {
  UniversityGlassButton,
  UniversityGlassDropdown,
  UniversityGlassTabs,
  UniversityGlassToaster,
  notifyGlassToast,
} from './components/university-glass';
import {
  AcademicReaderProvider,
  useAcademicReader,
} from './components/reader/AcademicReaderContext';
import { AcademicReaderToolbar } from './components/reader/AcademicReaderToolbar';
import { ReaderModeToggleButton } from './components/reader/ReaderModeToggleButton';
import { FormulaIntelligenceProvider } from './components/formula_intelligence/FormulaIntelligenceContext';
import {
  STUDY_PROGRESS_EVENT,
  buildFacultyCurriculum,
  getOwnerFacultyForChapter,
  readCompletedLessonIds,
  type FacultyCurriculumNode,
} from './lib/study_progress';
import { useFacultyLessons } from './lib/faculty_lessons_loader';
import { parseHashRoute, type ActiveView } from './lib/hash_route';
import { prefetchFacultyRoute, prefetchOnce } from './lib/route_prefetch';
import type { StaticsModeId } from './lib/statics_calculator';
import type { StructuralLabModeId } from './lib/structural_analysis_calculator';
import type { GeotechModeId } from './lib/geotech_calculator';
import type { HighwayModeId } from './lib/highway_calculator';
import type { ConcreteModeId } from './lib/concrete_calculator';
import type { SteelModeId } from './lib/steel_calculator';
import type { SeismicModeId } from './lib/seismic_calculator';
import type { WaterEnvModeId } from './lib/water_env_calculator';
import type { SurveyingModeId } from './lib/surveying_calculator';
import type { ConstructionModeId } from './lib/construction_calculator';
import type { SpecialStructuresModeId } from './lib/special_structures_calculator';
import {
  UNIVERSITY_FACULTIES,
  getFacultyById,
  type AppendixTabId,
  type FacultyAssetTarget,
} from './data/university_faculties';
import { TextbookMath, RichMathText } from './components/TextbookMath';
import { getModuleSpec } from './data/module_specs';
import {
  isStorageAvailable,
  loadValidatedEnum,
  loadValidatedExamHistory,
  loadValidatedStringArray,
  saveValidatedJson,
  setSafe,
  validateProgressBackup,
} from './lib/safe_storage';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  CheckCircle2,
  Sun,
  Moon,
  X,
  Compass,
  Play,
  Layers,
  Sigma,
  TableProperties,
  BookOpenCheck,
  BookOpen,
  Calculator,
  Sparkles,
  Activity,
  Cpu,
  Download,
  Upload,
  AlertTriangle,
  Building2,
  GraduationCap,
  Home,
  Menu,
} from 'lucide-react';

function isDynamicImportError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return /Failed to fetch dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk|Outdated Optimize Dep|error loading dynamically imported module/i.test(
    msg
  );
}

function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return React.lazy(async () => {
    try {
      return await factory();
    } catch (firstErr) {
      await new Promise((r) => setTimeout(r, 300));
      try {
        return await factory();
      } catch (secondErr) {
        if (typeof window !== 'undefined' && isDynamicImportError(secondErr ?? firstErr)) {
          const reloadKey = 'omran_chunk_reload_ts';
          let lastReload = 0;
          try {
            lastReload = Number(window.sessionStorage.getItem(reloadKey) || '0');
          } catch {
            lastReload = 0;
          }
          const now = Date.now();
          if (!lastReload || now - lastReload > 15000) {
            try {
              window.sessionStorage.setItem(reloadKey, String(now));
            } catch {
              // ignore restricted sessionStorage
            }
            window.location.reload();
            return new Promise<never>(() => {});
          }
        }
        throw secondErr;
      }
    }
  });
}

const importNativeModulePlayer = () =>
  import('./components/NativeModulePlayer').then((m) => ({ default: m.NativeModulePlayer }));
const importNativeAssignmentsView = () =>
  import('./components/NativeAssignmentsView').then((m) => ({ default: m.NativeAssignmentsView }));
const importAppendicesReference = () =>
  import('./components/AppendicesReference').then((m) => ({ default: m.AppendicesReference }));
const importMechanicsIntroView = () =>
  import('./components/MechanicsIntroView').then((m) => ({ default: m.MechanicsIntroView }));
const importCivilIntroView = () =>
  import('./components/CivilIntroView').then((m) => ({ default: m.CivilIntroView }));
const importEngineeringCalculatorsView = () =>
  import('./components/EngineeringCalculatorsView').then((m) => ({ default: m.EngineeringCalculatorsView }));
const importAdvancedTopicsView = () =>
  import('./components/AdvancedTopicsView').then((m) => ({ default: m.AdvancedTopicsView }));
const importStructuralAnimationStudio = () =>
  import('./components/StructuralAnimationStudio').then((m) => ({ default: m.StructuralAnimationStudio }));
const importSteelConnections3DLab = () => import('./components/SteelConnections3DLab');
const importTopicAnimationPlayer = () =>
  import('./components/TopicAnimationPlayer').then((m) => ({ default: m.TopicAnimationPlayer }));
const importFacultiesPortalView = () =>
  import('./components/FacultiesPortalView').then((m) => ({ default: m.FacultiesPortalView }));

const importChapterSandbox = () =>
  import('./components/ChapterSandbox').then((m) => ({ default: m.ChapterSandbox }));
const importChapterStudyGuide = () =>
  import('./components/ChapterStudyGuide').then((m) => ({ default: m.ChapterStudyGuide }));
const importEngineeringDiagram = () =>
  import('./components/EngineeringDiagram').then((m) => ({ default: m.EngineeringDiagram }));
const importGlobalSearchModal = () =>
  import('./components/GlobalSearchModal').then((m) => ({ default: m.GlobalSearchModal }));

const NativeModulePlayer = lazyWithRetry(importNativeModulePlayer);
const NativeAssignmentsView = lazyWithRetry(importNativeAssignmentsView);
const AppendicesReference = lazyWithRetry(importAppendicesReference);
const MechanicsIntroView = lazyWithRetry(importMechanicsIntroView);
const CivilIntroView = lazyWithRetry(importCivilIntroView);
const EngineeringCalculatorsView = lazyWithRetry(importEngineeringCalculatorsView);
const AdvancedTopicsView = lazyWithRetry(importAdvancedTopicsView);
const StructuralAnimationStudio = lazyWithRetry(importStructuralAnimationStudio);
const SteelConnections3DLab = lazyWithRetry(importSteelConnections3DLab);
const TopicAnimationPlayer = lazyWithRetry(importTopicAnimationPlayer);
const FacultiesPortalView = lazyWithRetry(importFacultiesPortalView);
const ChapterSandbox = lazyWithRetry(importChapterSandbox);
const ChapterStudyGuide = lazyWithRetry(importChapterStudyGuide);
const EngineeringDiagram = lazyWithRetry(importEngineeringDiagram);
const GlobalSearchModal = lazyWithRetry(importGlobalSearchModal);

/** Defers heavy non-critical subtrees (e.g. WebGL 3D preview inside chapter view) until after first paint so LCP & main thread stay responsive. */
const DeferredMount: React.FC<{ delayMs?: number; fallback: React.ReactNode; children: React.ReactNode }> = ({
  delayMs = 180,
  fallback,
  children,
}) => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let timerId: number | undefined;
    const rafId = window.requestAnimationFrame(() => {
      timerId = window.setTimeout(() => setReady(true), delayMs);
    });
    return () => {
      window.cancelAnimationFrame(rafId);
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [delayMs]);
  return ready ? <>{children}</> : <>{fallback}</>;
};

export interface Movie {
  file: string;
  title: string;
  thumb: string;
  category: string;
  comment: string;
  btnText?: string;
}

export interface Chapter {
  id: string;
  num: number | null;
  title: string;
  movies: Movie[];
}

export interface AssignmentItem {
  file: string;
  title: string;
  tooltip: string;
}

type Theme = 'light' | 'dark';

const STORAGE_COMPLETED = 'mecmovies_completed_v1';
const STORAGE_SAVED = 'mecmovies_saved_v1';
const STORAGE_LANG = 'mecmovies_lang_mode_v1';
const STORAGE_THEME = 'mecmovies_theme_v1';

const READER_SUPPORTED_VIEWS = new Set<ActiveView>([
  'faculties',
  'chapter',
  'civil_intro',
  'intro',
  'advanced',
]);

const ReaderRouteGuard: React.FC<{ activeView: ActiveView }> = ({ activeView }) => {
  const { isReaderActive, exitReader } = useAcademicReader();
  useEffect(() => {
    if (isReaderActive && !READER_SUPPORTED_VIEWS.has(activeView)) {
      exitReader();
    }
  }, [activeView, isReaderActive, exitReader]);
  return null;
};

export default function App() {
  const data = mecmoviesDataRaw as { chapters: Chapter[]; assignments: AssignmentItem[] };
  const initialRoute = useMemo(
    () => parseHashRoute(typeof window !== 'undefined' ? window.location.hash : '', data.chapters),
    [data.chapters]
  );

  const storageAvailable = useMemo(() => isStorageAvailable(), []);

  const [langMode, setLangMode] = useState<LangMode>(() =>
    loadValidatedEnum(STORAGE_LANG, ['bi', 'fa', 'en'] as const, 'fa')
  );

  const [theme, setTheme] = useState<Theme>(() =>
    loadValidatedEnum(STORAGE_THEME, ['light', 'dark'] as const, 'light')
  );

  const [activeView, setActiveView] = useState<ActiveView>(() => initialRoute.activeView);
  const [selectedChapterId, setSelectedChapterId] = useState<string>(() => initialRoute.selectedChapterId);
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'example' | 'tryone' | 'checkpoint' | 'theory'>('all');
  const [chapterSearch, setChapterSearch] = useState<string>('');
  const [allChaptersSearch, setAllChaptersSearch] = useState<string>('');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);
  const [isChapterSwitcherOpen, setIsChapterSwitcherOpen] = useState<boolean>(false);
  const [chapterSidebarCollapsed, setChapterSidebarCollapsed] = useState<boolean>(false);
  const [chapterMobileOutlineOpen, setChapterMobileOutlineOpen] = useState<boolean>(false);
  const [showFormulas, setShowFormulas] = useState<boolean>(true);
  const [showChapterAnim, setShowChapterAnim] = useState<boolean>(true);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() => readCompletedLessonIds());

  // Command search palette (query state is isolated inside GlobalSearchModal so typing never re-renders App)
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const deferredChapterSearch = useDeferredValue(chapterSearch);
  const deferredAllChaptersSearch = useDeferredValue(allChaptersSearch);

  // Progress & Bookmarks (validated via safe_storage)
  const [completedIds, setCompletedIds] = useState<string[]>(() =>
    loadValidatedStringArray(STORAGE_COMPLETED)
  );

  const [savedIds, setSavedIds] = useState<string[]>(() =>
    loadValidatedStringArray(STORAGE_SAVED)
  );

  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; fa: string; en: string } | null>(null);

  // Native Module Player & Assignments State
  const [activeMovie, setActiveMovie] = useState<Movie | null>(() => initialRoute.activeMovie);
  const [activeMovieIdx, setActiveMovieIdx] = useState<number | undefined>(() => initialRoute.activeMovieIdx);
  const [playerInitialScene, setPlayerInitialScene] = useState<number | undefined>(undefined);
  const [playerInitialPracticeTab, setPlayerInitialPracticeTab] = useState<'tryone' | 'checkpoint' | 'game' | undefined>(undefined);
  const [activeAssignmentTab, setActiveAssignmentTab] = useState<AssignmentTab>(() => initialRoute.activeAssignmentTab);
  const [animInitialScene, setAnimInitialScene] = useState<AnimationSceneId>('tension_comp');
  const [studio3DMode, setStudio3DMode] = useState<'fem' | 'steel_connections'>('fem');
  const [selectedFacultyId, setSelectedFacultyId] = useState<string | null>(() => initialRoute.selectedFacultyId);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(() => initialRoute.selectedLessonId);
  const [calcInitialId, setCalcInitialId] = useState<CalculatorId>(() => initialRoute.calcInitialId ?? 'axial_stress');
  const [staticsInitialMode, setStaticsInitialMode] = useState<StaticsModeId | undefined>(undefined);
  const [structuralInitialMode, setStructuralInitialMode] = useState<StructuralLabModeId | undefined>(undefined);
  const [geotechInitialMode, setGeotechInitialMode] = useState<GeotechModeId | undefined>(undefined);
  const [highwayInitialMode, setHighwayInitialMode] = useState<HighwayModeId | undefined>(undefined);
  const [concreteInitialMode, setConcreteInitialMode] = useState<ConcreteModeId | undefined>(undefined);
  const [steelInitialMode, setSteelInitialMode] = useState<SteelModeId | undefined>(undefined);
  const [seismicInitialMode, setSeismicInitialMode] = useState<SeismicModeId | undefined>(undefined);
  const [waterInitialMode, setWaterInitialMode] = useState<WaterEnvModeId | undefined>(undefined);
  const [surveyingInitialMode, setSurveyingInitialMode] = useState<SurveyingModeId | undefined>(undefined);
  const [constructionInitialMode, setConstructionInitialMode] = useState<ConstructionModeId | undefined>(undefined);
  const [specialInitialMode, setSpecialInitialMode] = useState<SpecialStructuresModeId | undefined>(undefined);
  const [advancedInitialTopicId, setAdvancedInitialTopicId] = useState<string>('buckling_columns');
  const [appendixInitialTab, setAppendixInitialTab] = useState<AppendixTabId>('deflections');

  // Parallel-prefetch deep-linked faculty lessons on initial mount so the portal chunk
  // and its faculty lesson chunk download concurrently rather than in a 2-step waterfall.
  useEffect(() => {
    if (initialRoute.activeView === 'faculties' && initialRoute.selectedFacultyId) {
      prefetchFacultyRoute(initialRoute.selectedFacultyId, importFacultiesPortalView);
    }
  }, [initialRoute.activeView, initialRoute.selectedFacultyId]);

  const formulasSectionRef = useRef<HTMLDivElement>(null);
  const importFileInputRef = useRef<HTMLInputElement>(null);

  const isRtl = langMode !== 'en';
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';

  const currentChapterIndex = useMemo(() => {
    const idx = data.chapters.findIndex((c) => c.id === selectedChapterId);
    return idx >= 0 ? idx : 0;
  }, [selectedChapterId, data.chapters]);

  const currentChapter = data.chapters[currentChapterIndex] || data.chapters[0];
  const prevChapter = currentChapterIndex > 0 ? data.chapters[currentChapterIndex - 1] : null;
  const nextChapter =
    currentChapterIndex < data.chapters.length - 1 ? data.chapters[currentChapterIndex + 1] : null;

  const totalModulesCount = useMemo(
    () => data.chapters.reduce((acc, c) => acc + c.movies.length, 0),
    [data.chapters]
  );

  const chapterModuleKeysMap = useMemo(() => {
    const out: Record<string, string[]> = {};
    for (const ch of data.chapters) {
      out[ch.id] = ch.movies.map((m, idx) =>
        ch.id === 'ch12' && idx === 13 ? 'ch12/m12_14_dup' : `${ch.id}/${m.file}`
      );
    }
    return out;
  }, [data.chapters]);

  const ownerFacultyId = getOwnerFacultyForChapter(currentChapter.id);
  const ownerFaculty = getFacultyById(ownerFacultyId) || UNIVERSITY_FACULTIES[0];
  const { lessons: ownerFacultyLessons } = useFacultyLessons(
    activeView === 'chapter' ? ownerFaculty.id : null
  );
  const ownerFacultyNodes = useMemo(
    () =>
      activeView === 'chapter'
        ? buildFacultyCurriculum(ownerFaculty.id, ownerFacultyLessons)
        : [],
    [activeView, ownerFaculty.id, ownerFacultyLessons]
  );

  useEffect(() => {
    const syncLessons = () => setCompletedLessonIds(readCompletedLessonIds());
    window.addEventListener(STUDY_PROGRESS_EVENT, syncLessons);
    return () => window.removeEventListener(STUDY_PROGRESS_EVENT, syncLessons);
  }, []);

  // Bilingual text helper
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  // Sync HTML lang, dir, dark class, and safe storage
  useEffect(() => {
    document.documentElement.lang = langMode === 'en' ? 'en' : 'fa';
    document.documentElement.dir = langMode === 'en' ? 'ltr' : 'rtl';
    setSafe(STORAGE_LANG, langMode);
    try {
      document.cookie = `mec_lang=${langMode}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Ignore cookie write failure in restricted contexts
    }
  }, [langMode]);

  const isFirstThemeMountRef = useRef(true);
  useEffect(() => {
    const root = document.documentElement;
    const shouldSuppressTransitions = !isFirstThemeMountRef.current;
    isFirstThemeMountRef.current = false;

    if (shouldSuppressTransitions) {
      root.classList.add('theme-switching');
    }
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    setSafe(STORAGE_THEME, theme);

    if (shouldSuppressTransitions) {
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          root.classList.remove('theme-switching');
        });
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        if (raf2) window.cancelAnimationFrame(raf2);
        root.classList.remove('theme-switching');
      };
    }
  }, [theme]);

  useEffect(() => {
    saveValidatedJson(STORAGE_COMPLETED, completedIds);
  }, [completedIds]);

  useEffect(() => {
    saveValidatedJson(STORAGE_SAVED, savedIds);
  }, [savedIds]);

  // Keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Sync URL hash + Back/Forward popstate including shareable #player/<chId>/<file>
  useEffect(() => {
    const syncFromHash = () => {
      const parsed = parseHashRoute(window.location.hash, data.chapters);
      if (parsed.activeView === 'player') {
        setSelectedChapterId(parsed.selectedChapterId);
        setActiveMovie(parsed.activeMovie);
        setActiveMovieIdx(parsed.activeMovieIdx);
        setPlayerInitialScene(undefined);
        setPlayerInitialPracticeTab(undefined);
        setActiveView('player');
        return;
      }

      setActiveMovie(null);
      setActiveMovieIdx(undefined);
      setPlayerInitialScene(undefined);

      if (parsed.activeView === 'faculties') {
        setSelectedFacultyId(parsed.selectedFacultyId);
        setSelectedLessonId(parsed.selectedLessonId);
      } else if (parsed.activeView === 'chapter') {
        setSelectedChapterId(parsed.selectedChapterId);
      } else if (parsed.activeView === 'assignments') {
        setActiveAssignmentTab(parsed.activeAssignmentTab);
      } else if (parsed.activeView === 'calculators' && parsed.calcInitialId) {
        setCalcInitialId(parsed.calcInitialId);
      }

      setActiveView(parsed.activeView);
    };
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, [data.chapters]);

  const getModuleKey = (chId: string, file: string, idx?: number) => {
    if (chId === 'ch12' && idx === 13) return 'ch12/m12_14_dup';
    return `${chId}/${file}`;
  };

  const getChapterDisplay = (ch: Chapter) => {
    const faName = FA_CHAPTERS[ch.id] || ch.title;
    const enTitle = ch.num !== null ? `Chapter ${ch.num}: ${ch.title}` : ch.title;
    const faTitle = ch.num !== null ? `فصل ${ch.num}: ${faName}` : faName;
    return {
      faShort: faName,
      enShort: ch.title,
      faTitle,
      enTitle,
      primaryTitle: langMode === 'en' ? enTitle : faTitle,
      secondaryTitle: langMode === 'bi' ? enTitle : '',
    };
  };

  const getMovieDisplay = (chId: string, movie: Movie, idx?: number) => {
    const isCh12Dup = chId === 'ch12' && idx === 13;
    const safeEnTitle =
      isCh12Dup || movie.title.trim() === ':'
        ? 'M12.14: Stress Element Orientation Sketching'
        : movie.title;
    const tr = isCh12Dup
      ? {
          title: 'M12.14: ترسیم المان تبدیل تنش',
          comment: 'ترسیم طرحواره‌های مناسب برای جهت‌گیری تنش‌های اصلی و بیشینه برش.',
        }
      : FA_MOVIES[`${chId}/${movie.file}`];

    const faTitle = tr ? tr.title : safeEnTitle;
    const faComment = tr ? tr.comment : movie.comment;
    const faCategory = translateCategory(movie.category);

    return {
      faTitle,
      enTitle: safeEnTitle,
      faComment,
      enComment: movie.comment,
      faCategory,
      enCategory: movie.category,
      primaryTitle: langMode === 'en' ? safeEnTitle : faTitle,
      secondaryTitle: langMode === 'bi' ? safeEnTitle : '',
      primaryComment: langMode === 'en' ? movie.comment : faComment,
      secondaryComment: langMode === 'bi' ? movie.comment : '',
      primaryCategory:
        langMode === 'bi'
          ? `${faCategory} · ${movie.category}`
          : langMode === 'en'
          ? movie.category
          : faCategory,
      actionLabel: t('شروع ماژول', 'Open Module'),
    };
  };

  const playerTitle = useMemo(() => {
    if (activeMovie) {
      const disp = getMovieDisplay(selectedChapterId, activeMovie, activeMovieIdx);
      return langMode === 'en' ? disp.enTitle : disp.faTitle;
    }
    return '';
  }, [activeMovie, activeMovieIdx, selectedChapterId, langMode]);

  // Update page title
  useEffect(() => {
    if (activeView === 'home') {
      document.title =
        langMode === 'en'
          ? 'Civil Engineering University · Interactive Digital Studio'
          : 'دانشگاه عمران · آموزش دوزبانه مهندسی عمران و مقاومت مصالح';
    } else if (activeView === 'chapters') {
      document.title =
        langMode === 'en'
          ? 'All 16 Chapters · Civil Engineering University'
          : 'کل ۱۶ فصل پایه · دانشگاه عمران';
    } else if (activeView === 'appendices') {
      document.title =
        langMode === 'en'
          ? 'Engineering Appendices · Civil Engineering University'
          : 'ضمائم کامل مهندسی · دانشگاه عمران';
    } else if (activeView === 'faculties') {
      const fac = selectedFacultyId ? getFacultyById(selectedFacultyId) : null;
      document.title = fac
        ? `${langMode === 'en' ? fac.titleEn : fac.titleFa} · دانشگاه عمران`
        : langMode === 'en'
        ? `${UNIVERSITY_FACULTIES.length} Civil Engineering Faculties · Civil Engineering University`
        : `${UNIVERSITY_FACULTIES.length} دانشکده تخصصی · دانشگاه عمران`;
    } else if (activeView === 'civil_intro') {
      document.title =
        langMode === 'en' ? 'Pre-Chapter 0: What Is Civil Engineering? · Civil University' : 'پیش‌فصل ۰: مهندسی عمران چیست؟ · دانشگاه عمران';
    } else if (activeView === 'intro') {
      document.title =
        langMode === 'en' ? 'Introduction · Civil Engineering University' : 'مقدمه مقاومت مصالح · دانشگاه عمران';
    } else if (activeView === 'calculators') {
      document.title =
        langMode === 'en' ? 'Engineering Calculators · Civil Engineering University' : 'ماشین‌حساب‌های مهندسی · دانشگاه عمران';
    } else if (activeView === 'advanced') {
      document.title =
        langMode === 'en' ? 'Advanced Topics · Civil Engineering University' : 'مباحث پیشرفته · دانشگاه عمران';
    } else if (activeView === 'animations') {
      document.title =
        langMode === 'en' ? '3D Animations Studio · Civil Engineering University' : 'استودیو انیمیشن‌های سه‌بعدی · دانشگاه عمران';
    } else if (activeView === 'assignments') {
      document.title =
        langMode === 'en' ? 'Exams & Assignments · Civil Engineering University' : 'آزمون‌ها و تکالیف · دانشگاه عمران';
    } else if (activeView === 'saved') {
      document.title =
        langMode === 'en' ? 'Saved Modules · Civil Engineering University' : 'نشان‌شده‌ها · دانشگاه عمران';
    } else if (activeView === 'chapter') {
      document.title = `${getChapterDisplay(currentChapter).primaryTitle} · دانشگاه عمران`;
    } else if (activeView === 'player') {
      document.title = `${playerTitle} · دانشگاه عمران`;
    }
  }, [langMode, activeView, currentChapter, playerTitle, selectedFacultyId]);

  // Subtle live hero simulation motion on Home view (honors prefers-reduced-motion & background tabs)
  // Live Observatory animation is self-contained inside UniversityHomeView (paused off-screen)
  // so the homepage entry cards and App shell never re-render at 60Hz.

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);
  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const getChapterProgress = useCallback((ch: Chapter) => {
    let done = 0;
    for (let idx = 0; idx < ch.movies.length; idx++) {
      if (completedSet.has(getModuleKey(ch.id, ch.movies[idx].file, idx))) {
        done += 1;
      }
    }
    return { done, total: ch.movies.length };
  }, [completedSet]);

  const homeChapters = useMemo(() => {
    return data.chapters.map((ch) => {
      const { done, total } = getChapterProgress(ch);
      const faShort = FA_CHAPTERS[ch.id] || ch.title;
      const rich = CHAPTERS_RICH[ch.id];
      return {
        id: ch.id,
        num: ch.num,
        faShort,
        enShort: ch.title,
        subtitleFa: rich?.subtitleFa,
        subtitleEn: rich?.subtitleEn,
        done,
        total,
      };
    });
  }, [data.chapters, getChapterProgress]);

  const toggleCompleted = useCallback((key: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCompletedIds((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  }, []);

  const toggleSaved = useCallback((key: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSavedIds((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  }, []);

  const handleLangModeChange = (newMode: LangMode) => {
    document.cookie = `mec_lang=${newMode}; path=/; max-age=31536000`;
    setLangMode(newMode);
  };

  const openHome = useCallback(() => {
    setActiveView('home');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', '#home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openCivilIntro = useCallback(() => {
    setActiveView('civil_intro');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', '#civil-intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openIntro = useCallback(() => {
    setActiveView('intro');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', '#intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openChaptersOverview = useCallback(() => {
    setActiveView('chapters');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', '#chapters');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openChapter = useCallback((chId: string) => {
    setSelectedChapterId(chId);
    setCategoryFilter('all');
    setChapterSearch('');
    setActiveView('chapter');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    setIsChapterSwitcherOpen(false);
    window.history.pushState(null, '', `#${chId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openFaculties = useCallback((facId: string | null = null, lessonId: string | null = null) => {
    prefetchFacultyRoute(facId, importFacultiesPortalView);
    setSelectedFacultyId(facId);
    setSelectedLessonId(facId ? lessonId : null);
    setActiveView('faculties');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    const nextHash = facId
      ? lessonId
        ? `#faculty/${facId}?lesson=${encodeURIComponent(lessonId)}`
        : `#faculty/${facId}`
      : '#faculties';
    window.history.pushState(null, '', nextHash);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePrefetchFaculty = useCallback((facId: string) => {
    prefetchFacultyRoute(facId, importFacultiesPortalView);
  }, []);

  const openAppendicesTo = useCallback((tab?: AppendixTabId) => {
    if (tab) setAppendixInitialTab(tab);
    setActiveView('appendices');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', '#appendices');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  const openAppendices = useCallback(() => openAppendicesTo(), [openAppendicesTo]);

  const openAssignments = useCallback((tab?: AssignmentTab) => {
    if (tab) setActiveAssignmentTab(tab);
    setActiveView('assignments');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', tab === 'solved' ? '#solved' : '#assignments');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openSaved = useCallback(() => {
    setActiveView('saved');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', '#saved');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openCalculatorsTo = useCallback((
    calcId?: CalculatorId,
    staticsMode?: StaticsModeId,
    structuralMode?: StructuralLabModeId,
    geotechMode?: GeotechModeId,
    highwayMode?: HighwayModeId,
    concreteMode?: ConcreteModeId,
    steelMode?: SteelModeId,
    seismicMode?: SeismicModeId,
    waterMode?: WaterEnvModeId,
    surveyingMode?: SurveyingModeId,
    constructionMode?: ConstructionModeId,
    specialMode?: SpecialStructuresModeId
  ) => {
    if (calcId) setCalcInitialId(calcId);
    setStaticsInitialMode(staticsMode);
    setStructuralInitialMode(structuralMode);
    setGeotechInitialMode(geotechMode);
    setHighwayInitialMode(highwayMode);
    setConcreteInitialMode(concreteMode);
    setSteelInitialMode(steelMode);
    setSeismicInitialMode(seismicMode);
    setWaterInitialMode(waterMode);
    setSurveyingInitialMode(surveyingMode);
    setConstructionInitialMode(constructionMode);
    setSpecialInitialMode(specialMode);
    setActiveView('calculators');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', '#calculators');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  const openCalculators = useCallback(() => openCalculatorsTo(), [openCalculatorsTo]);

  const openHomeCalculators = useCallback(
    (
      calcId?: CalculatorId,
      opts?: {
        seismicMode?: SeismicModeId;
        waterMode?: WaterEnvModeId;
        specialMode?: SpecialStructuresModeId;
      }
    ) =>
      openCalculatorsTo(
        calcId,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        opts?.seismicMode,
        opts?.waterMode,
        undefined,
        undefined,
        opts?.specialMode
      ),
    [openCalculatorsTo]
  );

  const openAdvancedTo = useCallback((topicId?: string) => {
    if (topicId) setAdvancedInitialTopicId(topicId);
    setActiveView('advanced');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', '#advanced');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  const openAdvanced = useCallback(() => openAdvancedTo(), [openAdvancedTo]);

  const openAnimations = useCallback((scene: AnimationSceneId = 'tension_comp') => {
    setAnimInitialScene(scene);
    setActiveView('animations');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', '#animations');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateFacultyAsset = useCallback(
    (target: FacultyAssetTarget) => {
      switch (target.kind) {
        case 'intro':
          openIntro();
          break;
        case 'chapter':
          openChapter(target.chapterId);
          break;
        case 'calculator':
          openCalculatorsTo(
            target.calcId,
            target.staticsMode,
            target.structuralMode,
            target.geotechMode,
            target.highwayMode,
            target.concreteMode,
            target.steelMode,
            target.seismicMode,
            target.waterMode,
            target.surveyingMode,
            target.constructionMode,
            target.specialMode
          );
          break;
        case 'advanced':
          openAdvancedTo(target.topicId);
          break;
        case 'appendix':
          openAppendicesTo(target.tab);
          break;
        case 'animation':
          openAnimations(target.sceneId);
          break;
        case 'assignments':
          openAssignments(target.tab);
          break;
        case 'english_lab':
          openFaculties('fac13', null);
          break;
      }
    },
    [
      openIntro,
      openChapter,
      openCalculatorsTo,
      openAdvancedTo,
      openAppendicesTo,
      openAnimations,
      openAssignments,
      openFaculties,
    ]
  );

  const openMoviePlayer = (
    chId: string,
    movie: Movie,
    idx?: number,
    initialScene?: number,
    initialPracticeTab?: 'tryone' | 'checkpoint' | 'game'
  ) => {
    try {
      document.cookie = `mec_lang=${langMode}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Ignore cookie write failure in restricted contexts
    }
    setSelectedChapterId(chId);
    setActiveMovie(movie);
    setActiveMovieIdx(idx);
    setPlayerInitialScene(initialScene);
    setPlayerInitialPracticeTab(initialPracticeTab);
    setActiveView('player');
    setIsSearchOpen(false);
    const nextHash = `#player/${chId}/${encodeURIComponent(movie.file)}${typeof idx === 'number' ? `?idx=${idx}` : ''}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0 });
  };

  const handleExportProgress = () => {
    const payload = {
      schemaVersion: 1 as const,
      exportedAt: new Date().toISOString(),
      completedIds,
      savedIds,
      solvedProblems: loadValidatedStringArray('mecmovies_solved_problems_v1'),
      examHistory: loadValidatedExamHistory('mecmovies_exam_history_v1'),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mecmovies-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setImportFeedback({
      ok: true,
      fa: 'فایل پشتیبان پیشرفت (JSON) دانلود شد.',
      en: 'Progress backup JSON exported.',
    });
    notifyGlassToast(
      uiLang === 'fa' ? 'پشتیبان پیشرفت ذخیره شد' : 'Progress backup exported',
      { variant: 'success' }
    );
  };

  const handleImportProgressFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = validateProgressBackup(text);
      if (!parsed) {
        setImportFeedback({
          ok: false,
          fa: 'ساختار فایل JSON معتبر نیست (schemaVersion=1 الزامی است).',
          en: 'Invalid progress backup JSON schema.',
        });
        notifyGlassToast(
          uiLang === 'fa' ? 'فایل پشتیبان معتبر نیست' : 'Invalid backup file',
          { variant: 'error' }
        );
        return;
      }
      setCompletedIds(parsed.completedIds);
      setSavedIds(parsed.savedIds);
      saveValidatedJson('mecmovies_solved_problems_v1', parsed.solvedProblems);
      saveValidatedJson('mecmovies_exam_history_v1', parsed.examHistory);
      setImportFeedback({
        ok: true,
        fa: `بازیابی انجام شد: ${parsed.completedIds.length} تکمیل‌شده، ${parsed.savedIds.length} نشان‌شده و ${parsed.examHistory.length} سابقه آزمون.`,
        en: `Restored ${parsed.completedIds.length} completed, ${parsed.savedIds.length} saved, and ${parsed.examHistory.length} exam records.`,
      });
      notifyGlassToast(
        uiLang === 'fa' ? 'پیشرفت مطالعه بازیابی شد' : 'Study progress restored',
        { variant: 'success' }
      );
    } catch {
      setImportFeedback({
        ok: false,
        fa: 'خطا در خواندن فایل انتخاب‌شده.',
        en: 'Failed to read selected JSON file.',
      });
      notifyGlassToast(
        uiLang === 'fa' ? 'خطا در خواندن فایل JSON' : 'Failed to read JSON file',
        { variant: 'error' }
      );
    }
  };

  const markCompletedOnce = (key: string) => {
    setCompletedIds((prev) => (prev.includes(key) ? prev : [...prev, key]));
  };

  // Filtered chapters for All Chapters Overview
  const filteredChaptersOverview = useMemo(() => {
    const q = deferredAllChaptersSearch.toLowerCase().trim();
    if (!q) return data.chapters;
    return data.chapters.filter((ch) => {
      const rich = CHAPTERS_RICH[ch.id];
      const faTitle = (FA_CHAPTERS[ch.id] || '').toLowerCase();
      return (
        ch.title.toLowerCase().includes(q) ||
        faTitle.includes(q) ||
        ch.id.includes(q) ||
        (rich &&
          (rich.subtitleFa.toLowerCase().includes(q) ||
            rich.subtitleEn.toLowerCase().includes(q) ||
            rich.topics.some((tp) => tp.fa.toLowerCase().includes(q) || tp.en.toLowerCase().includes(q))))
      );
    });
  }, [deferredAllChaptersSearch, data.chapters]);

  // Category counts for the selected chapter filter pills
  const categoryCounts = useMemo(() => {
    const counts = {
      all: currentChapter.movies.length,
      example: 0,
      tryone: 0,
      checkpoint: 0,
      theory: 0,
    };
    currentChapter.movies.forEach((m) => {
      const cat = m.category.toLowerCase();
      if (cat.includes('example')) counts.example += 1;
      if (cat.includes('try one')) counts.tryone += 1;
      if (cat.includes('checkpoint')) counts.checkpoint += 1;
      if (
        cat.includes('theory') ||
        cat.includes('game') ||
        cat.includes('learning') ||
        cat.includes('illustration')
      ) {
        counts.theory += 1;
      }
    });
    return counts;
  }, [currentChapter]);

  // Filtered movies in selected chapter
  const filteredMovies = useMemo(() => {
    return currentChapter.movies
      .map((movie, idx) => ({ movie, idx }))
      .filter(({ movie, idx }) => {
        const catLower = movie.category.toLowerCase();
        const matchesCat =
          categoryFilter === 'all' ||
          (categoryFilter === 'example' && catLower.includes('example')) ||
          (categoryFilter === 'tryone' && catLower.includes('try one')) ||
          (categoryFilter === 'checkpoint' && catLower.includes('checkpoint')) ||
          (categoryFilter === 'theory' &&
            (catLower.includes('theory') ||
              catLower.includes('game') ||
              catLower.includes('learning') ||
              catLower.includes('illustration')));

        if (!matchesCat) return false;
        if (!deferredChapterSearch.trim()) return true;

        const q = deferredChapterSearch.toLowerCase().trim();
        const disp = getMovieDisplay(currentChapter.id, movie, idx);
        return (
          disp.enTitle.toLowerCase().includes(q) ||
          disp.enComment.toLowerCase().includes(q) ||
          disp.faTitle.toLowerCase().includes(q) ||
          disp.faComment.toLowerCase().includes(q)
        );
      });
  }, [currentChapter, categoryFilter, deferredChapterSearch]);

  // Saved modules list (O(1) Set lookup)
  const savedModules = useMemo(() => {
    if (savedSet.size === 0) return [];
    const list: { chapter: Chapter; movie: Movie; key: string; idx: number }[] = [];
    data.chapters.forEach((ch) => {
      ch.movies.forEach((m, idx) => {
        const key = getModuleKey(ch.id, m.file, idx);
        if (savedSet.has(key)) {
          list.push({ chapter: ch, movie: m, key, idx });
        }
      });
    });
    return list;
  }, [savedSet, data.chapters]);

  const viewLoadingFallback = (
    <div className="uni-panel p-10 text-center space-y-2 animate-pulse">
      <div className="text-sm font-semibold text-[#173B59] dark:text-[#E6EDF3]">
        {uiLang === 'fa' ? 'در حال بارگذاری ماژول تعاملی...' : 'Loading interactive module...'}
      </div>
    </div>
  );

  // ---------------------------------------------------------------------------
  // PLAYER VIEW (100% Native Interactive Bilingual Engine)
  // ---------------------------------------------------------------------------
  if (activeView === 'player' && activeMovie) {
    const activeKey = getModuleKey(selectedChapterId, activeMovie.file, activeMovieIdx);
    const disp = getMovieDisplay(selectedChapterId, activeMovie, activeMovieIdx);
    const chDisp = getChapterDisplay(currentChapter);
    const currentIdx = typeof activeMovieIdx === 'number'
      ? activeMovieIdx
      : currentChapter.movies.findIndex((m) => m.file === activeMovie.file);
    const hasPrev = currentIdx > 0;
    const hasNext = currentIdx >= 0 && currentIdx < currentChapter.movies.length - 1;

    const playerOwnerFacId = getOwnerFacultyForChapter(selectedChapterId);
    const playerOwnerFac = getFacultyById(playerOwnerFacId);

    return (
      <MotionConfig reducedMotion="user">
        <FormulaIntelligenceProvider
          langMode={langMode}
          activeView="player"
          activeFacultyId={playerOwnerFacId}
          activeLessonId={selectedChapterId}
        >
        <ErrorBoundary langMode={langMode} onReset={() => openChapter(selectedChapterId)}>
          <Suspense fallback={<div className="min-h-screen p-8 bg-slate-50 dark:bg-[#0B1316]">{viewLoadingFallback}</div>}>
            <NativeModulePlayer
              chapterTitleFa={chDisp.faShort}
              chapterTitleEn={chDisp.enShort}
              modKey={activeKey}
              titleFa={disp.faTitle}
              titleEn={disp.enTitle}
              commentFa={disp.faComment}
              commentEn={disp.enComment}
              categoryFa={disp.faCategory}
              categoryEn={disp.enCategory}
              langMode={langMode}
              onLangModeChange={handleLangModeChange}
              isCompleted={completedSet.has(activeKey)}
              onToggleCompleted={() => toggleCompleted(activeKey)}
              onMarkCompleted={() => markCompletedOnce(activeKey)}
              isSaved={savedSet.has(activeKey)}
              onToggleSaved={() => toggleSaved(activeKey)}
              onBackToChapter={() => openChapter(selectedChapterId)}
              onOpenChapters={openChaptersOverview}
              hasPrevModule={hasPrev}
              hasNextModule={hasNext}
              initialScene={playerInitialScene}
              initialPracticeTab={playerInitialPracticeTab}
              theme={theme}
              facultyTitleFa={playerOwnerFac?.titleFa}
              facultyTitleEn={playerOwnerFac?.titleEn}
              onOpenFaculty={playerOwnerFac ? () => openFaculties(playerOwnerFac.id) : undefined}
              moduleIndex={currentIdx}
              totalModulesInChapter={currentChapter.movies.length}
              onNextChapter={
                nextChapter
                  ? () => openChapter(nextChapter.id)
                  : () => openFaculties(playerOwnerFacId)
              }
              nextChapterLabel={
                nextChapter
                  ? uiLang === 'fa'
                    ? `اتمام و فصل بعدی: ${getChapterDisplay(nextChapter).faShort}`
                    : `Next Chapter: ${getChapterDisplay(nextChapter).enShort}`
                  : uiLang === 'fa'
                  ? 'پایان فصل و بازگشت به دانشکده'
                  : 'Finish & Return to Faculty'
              }
              onSelectAdjacentModule={(delta) => {
                const targetIdx = currentIdx + delta;
                const targetMovie = currentChapter.movies[targetIdx];
                if (targetMovie) {
                  openMoviePlayer(selectedChapterId, targetMovie, targetIdx);
                }
              }}
            />
          </Suspense>
        </ErrorBoundary>
        </FormulaIntelligenceProvider>
      </MotionConfig>
    );
  }

  // ---------------------------------------------------------------------------
  // MAIN MODERN BILINGUAL STUDIO SHELL
  // ---------------------------------------------------------------------------
  return (
    <MotionConfig reducedMotion="user">
    <AcademicReaderProvider siteLangMode={langMode}>
    <FormulaIntelligenceProvider
      langMode={langMode}
      activeView={activeView}
      activeFacultyId={
        activeView === 'chapter' || activeView === 'player'
          ? getOwnerFacultyForChapter(selectedChapterId)
          : activeView === 'faculties'
            ? (selectedFacultyId ?? undefined)
            : undefined
      }
      activeLessonId={
        activeView === 'chapter' || activeView === 'player'
          ? selectedChapterId
          : activeView === 'faculties'
            ? (selectedLessonId ?? undefined)
            : undefined
      }
    >
    <ReaderRouteGuard activeView={activeView} />
    <AcademicReaderToolbar />
    <div data-reader-shell="true" className="min-h-screen flex flex-col bg-[#F4F6F8] dark:bg-[#0B1722] text-[#1A242D] dark:text-[#E6EDF3] transition-colors duration-200">
      {/* Top Bar Contract: Authentic Airy macOS 26 Liquid Glass Header with Sliding GlassLens Navigation */}
      <header data-reader-chrome="hide" className="sticky top-0 z-30 lg-header text-[#0F273B] dark:text-white">
        <div className={`${activeView === 'calculators' ? 'max-w-[1680px]' : activeView === 'animations' ? 'max-w-[1520px]' : 'max-w-[1400px]'} mx-auto px-3.5 sm:px-6 lg:px-8 h-15 md:h-[68px] flex items-center justify-between gap-2 lg:gap-4`}>
          {/* Zone 1: Clean Brand Wordmark with Custom Civil Engineering University Crest */}
          <button
            type="button"
            onClick={openHome}
            className="text-[15px] lg:text-lg font-bold ltr:tracking-tight text-[#0F273B] dark:text-white whitespace-nowrap shrink-0 cursor-pointer hover:text-[#0066D6] dark:hover:text-[#7CC4FF] transition-colors min-h-[44px] inline-flex items-center gap-2.5"
          >
            <img
              src="/images/university_crest.webp"
              alt=""
              width={30}
              height={30}
              decoding="async"
              className="w-7.5 h-7.5 rounded-xl object-cover ring-1 ring-[#173B59]/18 dark:ring-[#7CC4FF]/45 shadow-xs shrink-0"
            />
            <span className="sm:inline md:hidden lg:inline">
              {langMode === 'en' ? 'Civil Eng. University' : 'دانشگاه عمران'}
            </span>
          </button>

          {/* Zone 2: Floating macOS 26 Liquid Glass Navigation Capsule (GlassTabs + Resources GlassButton) */}
          <nav
            aria-label={uiLang === 'fa' ? 'ناوبری اصلی دانشگاه' : 'Primary university navigation'}
            className="hidden md:flex items-center gap-2 rounded-full lg-nav-capsule p-1"
          >
            <UniversityGlassTabs<'home' | 'faculties' | 'calculators' | 'animations'>
              aria-label={uiLang === 'fa' ? 'بخش‌های اصلی دانشگاه' : 'Main sections'}
              size="md"
              cssOnly
              className="bg-transparent! dark:bg-transparent! border-0! shadow-none! p-0!"
              highlightClassName="bg-white dark:bg-white/18 shadow-xs"
              value={
                activeView === 'home'
                  ? 'home'
                  : activeView === 'faculties' || activeView === 'chapter' || activeView === 'chapters'
                    ? 'faculties'
                    : activeView === 'calculators'
                      ? 'calculators'
                      : activeView === 'animations'
                        ? 'animations'
                        : null
              }
              onValueChange={(next) => {
                if (next === 'home') openHome();
                else if (next === 'faculties') openFaculties(null);
                else if (next === 'calculators') openCalculators();
                else if (next === 'animations') openAnimations('tension_comp');
              }}
              options={[
                { value: 'home', label: uiLang === 'fa' ? 'خانه' : 'Home' },
                {
                  value: 'faculties',
                  label: uiLang === 'fa' ? 'دانشکده‌ها' : 'Faculties',
                  onPrefetch: () => prefetchOnce('view:faculties', importFacultiesPortalView),
                },
                {
                  value: 'calculators',
                  label: uiLang === 'fa' ? 'آزمایشگاه‌ها' : 'Labs',
                  onPrefetch: () => prefetchOnce('view:calculators', importEngineeringCalculatorsView),
                },
                {
                  value: 'animations',
                  label: uiLang === 'fa' ? 'استودیو ۳بعدی' : '3D Studio',
                  onPrefetch: () => prefetchOnce('view:animations', importStructuralAnimationStudio),
                },
              ]}
            />

            <UniversityGlassDropdown
              cssOnly
              triggerLabel={uiLang === 'fa' ? 'منابع' : 'Resources'}
              triggerActive={['civil_intro', 'intro', 'appendices', 'assignments', 'advanced', 'saved'].includes(activeView)}
              headerSummary={
                <>
                  <span>{uiLang === 'fa' ? 'پیشرفت مطالعه' : 'Study Progress'}</span>
                  <span className="font-mono-tabular font-semibold text-[#173B59] dark:text-[#7CC4FF]">
                    {completedIds.length + completedLessonIds.length} {uiLang === 'fa' ? 'تکمیل‌شده' : 'done'}
                  </span>
                </>
              }
              items={[
                {
                  id: 'civil_intro',
                  icon: <GraduationCap className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF] shrink-0" />,
                  title: uiLang === 'fa' ? 'پیش‌فصل ۰: شروع از پایه' : 'Pre-Ch. 0: Start From Zero',
                  subtitle: uiLang === 'fa' ? 'آشنایی ساده بدون پیش‌نیاز' : 'Zero-prerequisite intuition',
                  onSelect: openCivilIntro,
                  onPrefetch: () => prefetchOnce('view:civil_intro', importCivilIntroView),
                },
                {
                  id: 'appendices',
                  icon: <TableProperties className="w-4 h-4 text-[#173B59] dark:text-[#64B5FF] shrink-0" />,
                  title: uiLang === 'fa' ? 'ضمائم، پروفیل‌ها و جداول' : 'Appendices & Steel Tables',
                  subtitle: uiLang === 'fa' ? 'جداول W، خیز تیرها و مصالح' : 'W-shapes, deflections & materials',
                  onSelect: openAppendices,
                  onPrefetch: () => prefetchOnce('view:appendices', importAppendicesReference),
                },
                {
                  id: 'assignments',
                  icon: <BookOpenCheck className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF] shrink-0" />,
                  title: uiLang === 'fa' ? 'مسائل حل‌شده و آزمون‌ها' : 'Solved Problems & Exams',
                  subtitle: uiLang === 'fa' ? '۳۴ مسئله تشریحی و آزمون نمره‌دار' : '34 worked examples & 5 exams',
                  onSelect: () => openAssignments('solved'),
                  onPrefetch: () => prefetchOnce('view:assignments', importNativeAssignmentsView),
                },
                {
                  id: 'advanced',
                  icon: <Sparkles className="w-4 h-4 text-[#173B59] dark:text-[#64B5FF] shrink-0" />,
                  title: uiLang === 'fa' ? '۱۸ مبحث پیشرفته سازه' : '18 Advanced Topics',
                  subtitle: uiLang === 'fa' ? 'کمانش، شکست، تحلیل ماتریسی' : 'Buckling, failure & FEM',
                  onSelect: openAdvanced,
                  onPrefetch: () => prefetchOnce('view:advanced', importAdvancedTopicsView),
                },
                {
                  id: 'saved',
                  icon: <Bookmark className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF] shrink-0" />,
                  title: uiLang === 'fa' ? `نشان‌شده‌ها (${savedIds.length}) و پشتیبان` : `Saved (${savedIds.length}) & Backup`,
                  subtitle: uiLang === 'fa' ? 'ذخیره و انتقال پیشرفت مطالعه' : 'Bookmarks & JSON backup',
                  onSelect: openSaved,
                },
              ]}
            />
          </nav>

          {/* Zone 3: Official 40px Liquid Glass Utility Controls (Language GlassTabs, Clear Glass Theme Circle, Clear Search CTA) */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Desktop (xl+) Liquid Glass Language Switcher */}
            <div className="hidden xl:flex">
              <UniversityGlassTabs<LangMode>
                aria-label={uiLang === 'fa' ? 'انتخاب زبان نمایش' : 'Display language'}
                size="md"
                cssOnly
                value={langMode}
                onValueChange={handleLangModeChange}
                options={[
                  { value: 'fa', label: 'فارسی' },
                  { value: 'bi', label: 'دوزبانه' },
                  { value: 'en', label: 'EN' },
                ]}
              />
            </div>

            {/* Compact Tablet/Laptop (md..xl-1) Glass Language Button */}
            <UniversityGlassButton
              size="md"
              material="clear"
              cssOnly
              onClick={() =>
                handleLangModeChange(langMode === 'fa' ? 'bi' : langMode === 'bi' ? 'en' : 'fa')
              }
              aria-label={uiLang === 'fa' ? 'تغییر زبان نمایش' : 'Cycle display language'}
              className="hidden md:inline-flex xl:hidden px-3"
            >
              {langMode === 'fa' ? 'FA' : langMode === 'bi' ? 'FA·EN' : 'EN'}
            </UniversityGlassButton>

            {/* Clear Liquid Glass Theme Circle */}
            <UniversityGlassButton
              size="md"
              material="clear"
              cssOnly
              tint={0.35}
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              className="w-10 !px-0"
              aria-label={theme === 'light' ? (uiLang === 'fa' ? 'حالت شب (راحتی چشم)' : 'Dark mode') : (uiLang === 'fa' ? 'حالت روز' : 'Light mode')}
              title={theme === 'light' ? (uiLang === 'fa' ? 'حالت شب' : 'Dark mode') : (uiLang === 'fa' ? 'حالت روز' : 'Light mode')}
            >
              {theme === 'light' ? <Moon className="w-4 h-4 text-[#173B59]" /> : <Sun className="w-4 h-4 text-[#7CC4FF]" />}
            </UniversityGlassButton>

            {/* Clear Frosted Liquid Glass Search CTA */}
            <UniversityGlassButton
              size="md"
              material="clear"
              cssOnly
              tint={0.38}
              onClick={() => {
                setIsMobileNavOpen(false);
                setIsSearchOpen(true);
              }}
              aria-label={uiLang === 'fa' ? 'جستجو' : 'Search'}
              className="w-10 !px-0 xl:w-auto xl:!px-4 text-[#0F273B] dark:text-white font-semibold"
              icon={<Search className="w-4 h-4 xl:w-3.5 xl:h-3.5 text-[#173B59] dark:text-[#7CC4FF]" />}
              iconPosition="start"
            >
              <span className="hidden xl:inline">{uiLang === 'fa' ? 'جستجو' : 'Search'}</span>
            </UniversityGlassButton>
          </div>
        </div>
      </header>

      {/* Main Content Layout: Spacious, Eye-Friendly Stage with Mobile Bottom-Bar Clearance */}
      <div
        data-reader-stage="true"
        className={`flex-1 ${activeView === 'calculators' ? 'max-w-[1680px]' : activeView === 'animations' ? 'max-w-[1520px]' : 'max-w-[1320px]'} w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 md:pb-10`}
      >

        {/* Main Workspace Stage */}
        <main className="flex-1 min-w-0">
          {!storageAvailable && (
            <div className="mb-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                {t(
                  'حالت ذخیره‌سازی مرورگر (localStorage) محدود است؛ پیشرفت این جلسه موقتاً در حافظه نگهداری می‌شود.',
                  'Browser storage (localStorage) is restricted; progress stays in memory during this session only.'
                )}
              </span>
            </div>
          )}
          <ErrorBoundary langMode={langMode} onReset={openHome}>
          <Suspense fallback={viewLoadingFallback}>
            {/* VIEW: HOME (Civil Engineering Digital University Portal) */}
            {activeView === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <UniversityHomeView
                  langMode={langMode}
                  theme={theme}
                  chapters={homeChapters}
                  totalModulesCount={totalModulesCount}
                  onOpenFaculties={openFaculties}
                  onPrefetchFaculty={handlePrefetchFaculty}
                  onOpenCivilIntro={openCivilIntro}
                  onOpenIntro={openIntro}
                  onOpenChaptersOverview={openChaptersOverview}
                  onOpenChapter={openChapter}
                  onOpenCalculators={openHomeCalculators}
                  onOpenAnimations={openAnimations}
                  onOpenAppendices={openAppendices}
                  onOpenAssignments={openAssignments}
                  onOpenAdvanced={openAdvanced}
                />
              </motion.div>
            )}

            {/* VIEW: ALL 16 CHAPTERS DIRECTORY & CONCEPT EXPLORER */}
            {activeView === 'chapters' && (
              <motion.div
                key="chapters-overview"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="space-y-6"
              >
                <div className="uni-panel p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={openHome} className="hover:text-teal-700 cursor-pointer">
                        {uiLang === 'fa' ? 'خانه' : 'Home'}
                      </button>
                      <span aria-hidden="true">/</span>
                      <button type="button" onClick={() => openFaculties('fac01')} className="hover:text-teal-700 cursor-pointer">
                        {uiLang === 'fa' ? 'دانشکده ۱ (استاتیک و مصالح)' : 'Faculty 1 (Statics & Mechanics)'}
                      </button>
                      <span aria-hidden="true">/</span>
                      <span className="text-slate-800 dark:text-slate-200 font-medium">
                        {uiLang === 'fa' ? '۱۶ فصل پایه' : '16 Core Chapters'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <UniversityGlassButton
                        size="sm"
                        material="clear"
                        tint={0.35}
                        icon={<BookOpen className="w-3.5 h-3.5 text-[#173B59] dark:text-[#7CC4FF]" />}
                        iconPosition="start"
                        onClick={openIntro}
                      >
                        {uiLang === 'fa' ? 'فصل ۰: مقدمه مقاومت مصالح' : 'Ch. 0: Intro'}
                      </UniversityGlassButton>
                      <UniversityGlassButton
                        size="sm"
                        material="clear"
                        onClick={() => openFaculties('fac01')}
                      >
                        {uiLang === 'fa' ? 'ورود به دانشکده ۱' : 'Faculty 1'}
                      </UniversityGlassButton>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h1 className="uni-h1">
                        {t('نقشه جامع ۱۶ فصل پایه مقاومت مصالح (دانشکده ۱)', 'Core Mechanics of Materials · 16-Chapter Directory')}
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                        {t(
                          'فهرست مباحث کلیدی، روابط اصلی و تمام ۱۶۴ ماژول تعاملی به صورت دوزبانه.',
                          'Browse key engineering topics, core formulas, and all 164 interactive modules across 16 chapters.'
                        )}
                      </p>
                    </div>

                    <div className="relative w-full sm:w-72 shrink-0">
                      <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                      <input
                        type="text"
                        value={allChaptersSearch}
                        onChange={(e) => setAllChaptersSearch(e.target.value)}
                        placeholder={t('فیلتر فصل یا مبحث...', 'Filter chapters or topics...')}
                        className="uni-input !ps-9 !pe-8 !rounded-full sm:text-xs"
                      />
                      {allChaptersSearch && (
                        <button
                          type="button"
                          onClick={() => setAllChaptersSearch('')}
                          className="absolute top-1/2 -translate-y-1/2 end-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {filteredChaptersOverview.map((ch) => {
                    const disp = getChapterDisplay(ch);
                    const rich = CHAPTERS_RICH[ch.id];
                    const { done, total } = getChapterProgress(ch);

                    return (
                      <section
                        key={ch.id}
                        className="lg-card rounded-[24px] p-5 space-y-4"
                      >
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b uni-divider pb-4">
                          <div className="space-y-1">
                            <div className="text-xs font-mono-tabular text-[#173B59] dark:text-[#64B5FF] font-semibold">
                              {rich?.code || ch.id.toUpperCase()} · {total} {uiLang === 'fa' ? 'ماژول' : 'modules'} · {done} {uiLang === 'fa' ? 'تکمیل‌شده' : 'done'}
                            </div>
                            <h2 className="text-lg font-bold text-[#173B59] dark:text-white">
                              {disp.primaryTitle}
                            </h2>
                            {langMode === 'bi' && (
                              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400" dir="ltr">
                                {disp.enTitle}
                              </div>
                            )}
                            {rich && (
                              <div className="space-y-1 pt-1">
                                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                                  {langMode === 'bi'
                                    ? `${rich.subtitleFa} — ${rich.subtitleEn}`
                                    : langMode === 'fa'
                                    ? rich.subtitleFa
                                    : rich.subtitleEn}
                                </p>
                                <div className="text-[11px] font-mono-tabular text-slate-400 dark:text-slate-500" dir="ltr">
                                  {rich.references}
                                </div>
                              </div>
                            )}
                          </div>

                          <UniversityGlassButton
                            size="md"
                            material="tinted"
                            onClick={() => openChapter(ch.id)}
                            className="bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-bold shrink-0"
                          >
                            {t('باز کردن آزمایشگاه و ماژول‌ها', 'Open Chapter Studio')}
                          </UniversityGlassButton>
                        </div>

                        {rich && (
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                            <div className="lg:col-span-6 space-y-1.5">
                              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                {t('سرفصل‌های کلیدی', 'Key Topics')}
                              </div>
                              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                                {rich.topics.map((tp, i) => (
                                  <li key={i} className="flex items-start gap-2">
                                    <span className="text-teal-700 dark:text-teal-400 font-mono-tabular">•</span>
                                    <span>
                                      {langMode === 'bi'
                                        ? `${tp.fa} (${tp.en})`
                                        : langMode === 'fa'
                                        ? tp.fa
                                        : tp.en}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="lg:col-span-6 space-y-2">
                              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                {t('روابط کلیدی فصل', 'Core Equations')}
                              </div>
                              <div className="space-y-1.5">
                                {rich.formulas.map((f, i) => (
                                  <div
                                    key={i}
                                    className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                  >
                                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                      <RichMathText text={langMode === 'en' ? f.labelEn : f.labelFa} />
                                    </span>
                                    <div dir="ltr" className="text-teal-800 dark:text-teal-300">
                                      <TextbookMath expr={f.eq} displayMode size="xs" />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </section>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* VIEW: CHAPTER STUDIO (Unified Inside Faculty 1 / Faculty 2 With Sidebar + Prev/Next) */}
            {activeView === 'chapter' && (
              <motion.div
                key={`chapter-${currentChapter.id}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="flex flex-col lg:flex-row gap-6 items-start"
              >
                <FacultySidebarNav
                  langMode={langMode}
                  activeFaculty={ownerFaculty}
                  nodes={ownerFacultyNodes}
                  activeNodeKey={`chapter:${currentChapter.id}`}
                  completedLessonIds={completedLessonIds}
                  completedModuleKeys={completedIds}
                  chapterModuleKeysMap={chapterModuleKeysMap}
                  onSelectFaculty={(fid) => openFaculties(fid, null)}
                  onSelectOverview={() => openFaculties(ownerFaculty.id, null)}
                  onSelectNode={(node: FacultyCurriculumNode) => {
                    if (node.kind === 'lesson') {
                      openFaculties(ownerFaculty.id, node.targetId);
                    } else if (node.kind === 'chapter') {
                      openChapter(node.targetId);
                    } else if (node.kind === 'advanced') {
                      openAdvancedTo(node.targetId);
                    }
                  }}
                  collapsed={chapterSidebarCollapsed}
                  onToggleCollapse={() => setChapterSidebarCollapsed((c) => !c)}
                  mobileOpen={chapterMobileOutlineOpen}
                  onCloseMobile={() => setChapterMobileOutlineOpen(false)}
                />

                <div className="flex-1 min-w-0 w-full space-y-6">
                {/* Chapter Header */}
                <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={openHome}
                        className="hover:text-teal-700 dark:hover:text-teal-400 cursor-pointer"
                      >
                        {uiLang === 'fa' ? 'خانه' : 'Home'}
                      </button>
                      <span aria-hidden="true">/</span>
                      <button
                        type="button"
                        onClick={() => openFaculties(ownerFaculty.id)}
                        className="hover:text-teal-700 dark:hover:text-teal-400 cursor-pointer font-semibold text-teal-700 dark:text-teal-400"
                      >
                        {uiLang === 'fa'
                          ? `دانشکده ${ownerFaculty.num}: ${ownerFaculty.titleFa}`
                          : `Faculty ${ownerFaculty.num}: ${ownerFaculty.titleEn}`}
                      </button>
                      <span aria-hidden="true">/</span>
                      <span className="text-slate-800 dark:text-slate-200 font-medium">
                        {getChapterDisplay(currentChapter).primaryTitle}
                      </span>
                    </div>

                    {/* Scoped Chapter Switcher Toggle + Mobile Sidebar + Prev / Next Chapter Navigation */}
                    <div className="flex flex-wrap items-center gap-2">
                      <ReaderModeToggleButton
                        doc={{
                          id: `chapter:${currentChapter.id}`,
                          titleFa: getChapterDisplay(currentChapter).faTitle,
                          titleEn: getChapterDisplay(currentChapter).enTitle,
                          langMode,
                        }}
                      />
                      <UniversityGlassButton
                        size="sm"
                        material="clear"
                        tint={0.35}
                        onClick={() => setChapterMobileOutlineOpen(true)}
                        className="lg:hidden"
                      >
                        <Menu className="w-3.5 h-3.5 text-[#173B59] dark:text-[#7CC4FF]" />
                        <span>{uiLang === 'fa' ? 'فهرست دانشکده' : 'Outline'}</span>
                      </UniversityGlassButton>
                      <UniversityGlassButton
                        size="sm"
                        material="clear"
                        tint={0.35}
                        onClick={() => setIsChapterSwitcherOpen((prev) => !prev)}
                      >
                        <Layers className="w-3.5 h-3.5 text-[#173B59] dark:text-[#7CC4FF]" />
                        <span>{uiLang === 'fa' ? 'فصول ۱ تا ۱۶' : 'All 16 Ch.'}</span>
                      </UniversityGlassButton>
                      {prevChapter && (
                        <UniversityGlassButton
                          size="sm"
                          material="clear"
                          tint={0.35}
                          onClick={() => openChapter(prevChapter.id)}
                        >
                          {isRtl ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
                          <span>{uiLang === 'fa' ? 'فصل قبلی' : 'Prev Chapter'}</span>
                        </UniversityGlassButton>
                      )}
                      {nextChapter && (
                        <UniversityGlassButton
                          size="sm"
                          material="tinted"
                          onClick={() => openChapter(nextChapter.id)}
                          className="bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-bold"
                        >
                          <span>{uiLang === 'fa' ? 'فصل بعدی' : 'Next Chapter'}</span>
                          {isRtl ? <ChevronLeft className="w-3.5 h-3.5 text-current" /> : <ChevronRight className="w-3.5 h-3.5 text-current" />}
                        </UniversityGlassButton>
                      )}
                    </div>
                  </div>

                  {/* Scoped Horizontal Chapter Index (visible only inside #chapter when toggled) */}
                  {isChapterSwitcherOpen && (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D161A] p-3">
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-1.5 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setIsChapterSwitcherOpen(false);
                            openIntro();
                          }}
                          className="px-2.5 py-1.5 rounded-lg text-start border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] hover:border-teal-600 text-teal-700 dark:text-teal-300 font-semibold truncate cursor-pointer"
                        >
                          00. {uiLang === 'fa' ? 'مقدمه مصالح' : 'Mechanics Intro'}
                        </button>
                        {data.chapters.map((ch) => {
                          const disp = getChapterDisplay(ch);
                          const isCurrent = ch.id === currentChapter.id;
                          return (
                            <button
                              key={ch.id}
                              type="button"
                              onClick={() => {
                                setIsChapterSwitcherOpen(false);
                                openChapter(ch.id);
                              }}
                              className={`px-2.5 py-1.5 rounded-lg text-start border truncate cursor-pointer ${
                                isCurrent
                                  ? 'bg-teal-700 border-teal-700 text-white font-semibold'
                                  : 'bg-white dark:bg-[#111D22] border-slate-200 dark:border-slate-700 hover:border-teal-600 text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              {ch.num !== null ? String(ch.num).padStart(2, '0') : 'A'}. {langMode === 'en' ? disp.enShort : disp.faShort}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                        {getChapterDisplay(currentChapter).primaryTitle}
                      </h1>
                      {langMode === 'bi' && (
                        <div className="text-sm font-medium text-teal-700 dark:text-teal-400" dir="ltr">
                          {getChapterDisplay(currentChapter).enTitle}
                        </div>
                      )}
                      {CHAPTERS_RICH[currentChapter.id] && (
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                          {langMode === 'en'
                            ? CHAPTERS_RICH[currentChapter.id].subtitleEn
                            : CHAPTERS_RICH[currentChapter.id].subtitleFa}
                        </p>
                      )}
                      <p className="text-xs text-slate-500 dark:text-slate-400 pt-1 font-mono-tabular">
                        {currentChapter.movies.length} {uiLang === 'fa' ? 'ماژول آموزشی' : 'modules'} ·{' '}
                        {getChapterProgress(currentChapter).done} {uiLang === 'fa' ? 'تکمیل شده' : 'completed'}
                      </p>
                    </div>

                    <div className="flex flex-col sm:items-end gap-2 shrink-0">
                      {/* Chapter-local filter input */}
                      <div className="relative w-full sm:w-64">
                        <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                        <input
                          type="text"
                          value={chapterSearch}
                          onChange={(e) => setChapterSearch(e.target.value)}
                          placeholder={t('فیلتر در این فصل...', 'Filter this chapter...')}
                          className="w-full ps-9 pe-8 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
                        />
                        {chapterSearch && (
                          <button
                            type="button"
                            onClick={() => setChapterSearch('')}
                            className="absolute top-1/2 -translate-y-1/2 end-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <UniversityGlassButton
                        size="sm"
                        material="clear"
                        tint={0.35}
                        onClick={() => setShowFormulas((p) => !p)}
                      >
                        <Sigma className="w-3.5 h-3.5 text-[#173B59] dark:text-[#7CC4FF]" />
                        <span>
                          {showFormulas
                            ? uiLang === 'fa'
                              ? 'بستن درسنامه، فرمول‌ها و شبیه‌ساز'
                              : 'Hide Study Guide, Formulas & Lab'
                            : uiLang === 'fa'
                            ? 'نمایش درسنامه، فرمول‌ها و شبیه‌ساز'
                            : 'Show Study Guide, Formulas & Lab'}
                        </span>
                      </UniversityGlassButton>
                    </div>
                  </div>

                  {/* Interactive Liquid Glass Segmented Filter Bar + Quick Jump to Formulas */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="overflow-x-auto no-scrollbar max-w-full">
                      <UniversityGlassTabs<'all' | 'example' | 'tryone' | 'checkpoint' | 'theory'>
                        aria-label={uiLang === 'fa' ? 'فیلتر نوع ماژول' : 'Filter module type'}
                        size="sm"
                        value={categoryFilter}
                        onValueChange={setCategoryFilter}
                        options={(
                          [
                            { id: 'all', fa: 'همه', en: 'All', count: categoryCounts.all },
                            { id: 'example', fa: 'مثال‌ها', en: 'Examples', count: categoryCounts.example },
                            { id: 'tryone', fa: 'حل تمرین (Try One)', en: 'Try One', count: categoryCounts.tryone },
                            { id: 'checkpoint', fa: 'چک‌پوینت', en: 'Checkpoints', count: categoryCounts.checkpoint },
                            { id: 'theory', fa: 'تئوری و بازی', en: 'Theory & Games', count: categoryCounts.theory },
                          ] as const
                        ).map((tab) => ({
                          value: tab.id,
                          label: (
                            <span className="inline-flex items-center gap-1.5">
                              <span>{uiLang === 'fa' ? tab.fa : tab.en}</span>
                              <span className="font-mono-tabular text-[11px] opacity-75">({tab.count})</span>
                            </span>
                          ),
                        }))}
                      />
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono-tabular">
                        {uiLang === 'fa'
                          ? `نمایش ${filteredMovies.length} از ${currentChapter.movies.length} ماژول`
                          : `Showing ${filteredMovies.length} of ${currentChapter.movies.length}`}
                      </span>
                      {CHAPTERS_RICH[currentChapter.id] && (
                        <UniversityGlassButton
                          size="sm"
                          material="clear"
                          tint={0.35}
                          onClick={() => {
                            if (!showFormulas) setShowFormulas(true);
                            setTimeout(() => {
                              formulasSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }, 60);
                          }}
                        >
                          {uiLang === 'fa' ? 'درسنامه جامع و پارامترها ↓' : 'Full Study Guide & Params ↓'}
                        </UniversityGlassButton>
                      )}
                    </div>
                  </div>
                </div>

                {/* Chapter-Specific 3D & Blueprint Animation (Cantilever Video Replica for Ch.7/Ch.10 + Dedicated Stage for Ch.1..16) */}
                {currentChapter.id in TOPIC_ANIM_META && (
                  <section className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                        <Activity className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                        <span>
                          {uiLang === 'fa'
                            ? `انیمیشن اختصاصی ${TOPIC_ANIM_META[currentChapter.id as TopicAnimId].fa}`
                            : `Topic Animation: ${TOPIC_ANIM_META[currentChapter.id as TopicAnimId].en}`}
                        </span>
                      </div>
                      <UniversityGlassButton
                        size="sm"
                        material="clear"
                        tint={0.35}
                        onClick={() => setShowChapterAnim((v) => !v)}
                      >
                        {showChapterAnim
                          ? uiLang === 'fa'
                            ? 'جمع‌کردن انیمیشن'
                            : 'Collapse Animation'
                          : uiLang === 'fa'
                          ? 'نمایش انیمیشن سه‌بعدی فصل'
                          : 'Show Chapter 3D Animation'}
                      </UniversityGlassButton>
                    </div>
                    {showChapterAnim && (
                      <DeferredMount
                        delayMs={180}
                        fallback={
                          <div className="min-h-[340px] rounded-xl bg-slate-100/70 dark:bg-slate-800/40 animate-pulse flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                            {uiLang === 'fa' ? 'در حال آماده‌سازی انیمیشن سه‌بعدی فصل...' : 'Preparing chapter 3D animation...'}
                          </div>
                        }
                      >
                        <Suspense
                          fallback={
                            <div className="min-h-[340px] rounded-xl bg-slate-100/70 dark:bg-slate-800/40 animate-pulse flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                              {uiLang === 'fa' ? 'در حال بارگذاری انیمیشن سه‌بعدی فصل...' : 'Loading chapter 3D animation...'}
                            </div>
                          }
                        >
                          <TopicAnimationPlayer
                            topicId={currentChapter.id as TopicAnimId}
                            langMode={langMode}
                            compact
                          />
                        </Suspense>
                      </DeferredMount>
                    )}
                  </section>
                )}

                {/* Modules Grid (Placed directly below Filter Bar for immediate visual response!) */}
                {filteredMovies.length === 0 ? (
                  <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {uiLang === 'fa'
                        ? 'در این فصل ماژولی با این دسته‌بندی وجود ندارد.'
                        : 'No modules match this category in this chapter.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setCategoryFilter('all');
                        setChapterSearch('');
                      }}
                      className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white cursor-pointer"
                    >
                      {uiLang === 'fa' ? 'نمایش همه ماژول‌ها' : 'Reset Filters'}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {filteredMovies.map(({ movie, idx }) => {
                      const disp = getMovieDisplay(currentChapter.id, movie, idx);
                      const modKey = getModuleKey(currentChapter.id, movie.file, idx);
                      const modSpec = getModuleSpec(modKey);
                      const isDone = completedSet.has(modKey);
                      const isSaved = savedSet.has(modKey);
                      const targetScene =
                        categoryFilter === 'tryone' || categoryFilter === 'checkpoint'
                          ? 2
                          : categoryFilter === 'theory' && modSpec.gameType
                          ? 2
                          : categoryFilter === 'example'
                          ? 1
                          : undefined;
                      const targetSubTab =
                        categoryFilter === 'tryone'
                          ? ('tryone' as const)
                          : categoryFilter === 'checkpoint'
                          ? ('checkpoint' as const)
                          : categoryFilter === 'theory' && modSpec.gameType
                          ? ('game' as const)
                          : undefined;

                      return (
                        <article
                          key={`${movie.file}-${idx}`}
                          className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 hover:border-teal-600/70 dark:hover:border-teal-500/70 rounded-xl overflow-hidden transition-colors flex flex-col"
                        >
                          <button
                            type="button"
                            onClick={() => openMoviePlayer(currentChapter.id, movie, idx, targetScene, targetSubTab)}
                            className="block w-full aspect-[380/220] bg-slate-50 dark:bg-[#0C161A] border-b border-slate-100 dark:border-slate-800 overflow-hidden relative group cursor-pointer"
                          >
                            <div className="w-full h-full group-hover:scale-[1.02] transition-transform duration-300">
                              <Suspense fallback={<div className="w-full h-full bg-slate-100/70 dark:bg-slate-800/40" />}>
                                <EngineeringDiagram
                                  diagram={modSpec.diagram}
                                  modKey={modKey}
                                  mode="thumb"
                                  langMode={langMode}
                                />
                              </Suspense>
                            </div>
                          </button>

                          <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                            <div className="space-y-2">
                              <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                                <span>{disp.primaryCategory}</span>
                                {isDone && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                                      {uiLang === 'fa' ? 'تکمیل‌شده' : 'Completed'}
                                    </span>
                                  </>
                                )}
                              </div>

                              <h2 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                                <button
                                  type="button"
                                  onClick={() => openMoviePlayer(currentChapter.id, movie, idx, targetScene, targetSubTab)}
                                  className="text-start hover:text-teal-700 dark:hover:text-teal-400 transition-colors cursor-pointer"
                                >
                                  {disp.primaryTitle}
                                </button>
                              </h2>

                              {disp.secondaryTitle && (
                                <div className="text-xs font-medium text-teal-700/85 dark:text-teal-400/85" dir="ltr">
                                  {disp.secondaryTitle}
                                </div>
                              )}

                              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                                {disp.primaryComment}
                              </p>

                              {disp.secondaryComment && (
                                <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed" dir="ltr">
                                  {disp.secondaryComment}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                              <button
                                type="button"
                                onClick={() => openMoviePlayer(currentChapter.id, movie, idx, targetScene, targetSubTab)}
                                className="lg-btn-tinted px-4 py-2 rounded-full text-xs font-bold bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                              >
                                <Play className="w-3.5 h-3.5" />
                                <span>
                                  {categoryFilter === 'tryone'
                                    ? uiLang === 'fa'
                                      ? 'شروع حل تمرین (Try One)'
                                      : 'Launch Try One'
                                    : categoryFilter === 'checkpoint'
                                    ? uiLang === 'fa'
                                      ? 'شروع چک‌پوینت'
                                      : 'Start Checkpoint'
                                    : categoryFilter === 'example'
                                    ? uiLang === 'fa'
                                      ? 'مشاهده مثال عددی'
                                      : 'Open Example'
                                    : disp.actionLabel}
                                </span>
                              </button>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={(e) => toggleCompleted(modKey, e)}
                                  title={uiLang === 'fa' ? 'علامت‌گذاری به عنوان تکمیل‌شده' : 'Mark completed'}
                                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                                    isDone
                                      ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40'
                                      : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                                  }`}
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </button>

                                <button
                                  type="button"
                                  onClick={(e) => toggleSaved(modKey, e)}
                                  title={uiLang === 'fa' ? 'نشان‌گذاری ماژول' : 'Bookmark module'}
                                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                                    isSaved
                                      ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40'
                                      : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                                  }`}
                                >
                                  <Bookmark className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}

                {/* Chapter Textbook Study Guide + Bilingual Equations + Interactive Two-Zone Sandbox */}
                {showFormulas && CHAPTERS_RICH[currentChapter.id] && (
                  <div ref={formulasSectionRef} className="space-y-5 pt-2">
                    <Suspense fallback={<div className="h-32 rounded-2xl bg-slate-100/70 dark:bg-slate-800/40 animate-pulse" />}>
                      <ChapterStudyGuide
                        chapterMeta={CHAPTERS_RICH[currentChapter.id]}
                        langMode={langMode}
                      />
                    </Suspense>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {CHAPTERS_RICH[currentChapter.id].formulas.map((f, idx) => (
                        <div
                          key={idx}
                          className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                              <RichMathText
                                text={
                                  langMode === 'bi'
                                    ? `${f.labelFa} · ${f.labelEn}`
                                    : langMode === 'fa'
                                    ? f.labelFa
                                    : f.labelEn
                                }
                              />
                            </span>
                          </div>
                          <div
                            dir="ltr"
                            className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 flex items-center justify-center text-teal-800 dark:text-teal-300 overflow-x-auto"
                          >
                            <TextbookMath expr={f.eq} displayMode size="md" defer />
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                            <RichMathText text={langMode === 'en' ? f.varsEn : f.varsFa} />
                          </div>
                        </div>
                      ))}
                    </div>

                    <Suspense fallback={<div className="h-48 rounded-2xl bg-slate-100/70 dark:bg-slate-800/40 animate-pulse" />}>
                      <ChapterSandbox chapterId={currentChapter.id} langMode={langMode} />
                    </Suspense>
                  </div>
                )}

                {/* Embedded Full Appendices Tables & Composite Section Builder inside Chapter 16 */}
                {currentChapter.id === 'ch16' && (
                  <AppendicesReference langMode={langMode} />
                )}

                {/* Bottom Prev / Next Chapter Progression Bar */}
                <nav
                  aria-label={uiLang === 'fa' ? 'ناوبری پایان فصل' : 'Bottom chapter navigation'}
                  className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  {prevChapter ? (
                    <button
                      type="button"
                      onClick={() => openChapter(prevChapter.id)}
                      className="text-start p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0D161A] hover:border-teal-600 transition-colors flex items-center gap-3 cursor-pointer"
                    >
                      {isRtl ? <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" /> : <ChevronLeft className="w-5 h-5 text-slate-500 shrink-0" />}
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {uiLang === 'fa' ? 'فصل قبلی' : 'Previous Chapter'}
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {getChapterDisplay(prevChapter).primaryTitle}
                        </div>
                      </div>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openFaculties(ownerFaculty.id)}
                      className="text-start p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0D161A] hover:border-teal-600 transition-colors flex items-center gap-3 cursor-pointer"
                    >
                      {isRtl ? <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" /> : <ChevronLeft className="w-5 h-5 text-slate-500 shrink-0" />}
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {uiLang === 'fa' ? 'بازگشت به دانشکده' : 'Faculty Overview'}
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {langMode === 'en' ? ownerFaculty.titleEn : ownerFaculty.titleFa}
                        </div>
                      </div>
                    </button>
                  )}

                  {nextChapter ? (
                    <button
                      type="button"
                      onClick={() => openChapter(nextChapter.id)}
                      className="text-start p-4 rounded-xl border border-teal-700 bg-teal-700 hover:bg-teal-800 text-white transition-colors flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[11px] font-semibold text-teal-100">
                          {uiLang === 'fa' ? 'فصل بعدی' : 'Next Chapter'}
                        </div>
                        <div className="text-sm font-bold text-white truncate">
                          {getChapterDisplay(nextChapter).primaryTitle}
                        </div>
                      </div>
                      {isRtl ? <ChevronLeft className="w-5 h-5 text-white shrink-0" /> : <ChevronRight className="w-5 h-5 text-white shrink-0" />}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openFaculties(ownerFaculty.id)}
                      className="text-start p-4 rounded-xl border border-teal-700 bg-teal-700 hover:bg-teal-800 text-white transition-colors flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[11px] font-semibold text-teal-100">
                          {uiLang === 'fa' ? 'پایان فصول مقاومت مصالح' : 'End of Mechanics Chapters'}
                        </div>
                        <div className="text-sm font-bold text-white truncate">
                          {uiLang === 'fa' ? 'بازگشت به دانشکده ۱' : 'Return to Faculty 1'}
                        </div>
                      </div>
                      {isRtl ? <ChevronLeft className="w-5 h-5 text-white shrink-0" /> : <ChevronRight className="w-5 h-5 text-white shrink-0" />}
                    </button>
                  )}
                </nav>
                </div>
              </motion.div>
            )}

            {/* VIEW: INTRODUCTION (What Is Mechanics of Materials?) */}
            {activeView === 'intro' && (
              <motion.div
                key="intro"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <MechanicsIntroView
                  langMode={langMode}
                  onOpenChapter={openChapter}
                  onOpenChapters={openChaptersOverview}
                  onOpenFaculty1={() => openFaculties('fac01')}
                  onBackHome={openHome}
                />
              </motion.div>
            )}

            {/* VIEW: COMPLETE APPENDICES (Beam Deflections, Centroids, Moments of Inertia & Composite Builder) */}
            {activeView === 'appendices' && (
              <motion.div
                key="appendices"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="space-y-5"
              >
                <div className="uni-panel px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-[#647783] dark:text-[#94A8B6] flex items-center gap-2">
                    <button type="button" onClick={openHome} className="hover:text-[#173B59] dark:hover:text-white cursor-pointer">
                      {uiLang === 'fa' ? 'خانه' : 'Home'}
                    </button>
                    <span aria-hidden="true">/</span>
                    <span className="text-[#1A242D] dark:text-white font-semibold">
                      {t('ضمائم و جداول جامع مهندسی', 'Engineering Reference Appendices')}
                    </span>
                  </div>
                  <UniversityGlassButton
                    size="md"
                    material="tinted"
                    onClick={() => openAssignments('finalexam')}
                    className="bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-bold"
                  >
                    {t('آزمون از فرمول‌های ضمائم ←', 'Test Yourself on Appendices →')}
                  </UniversityGlassButton>
                </div>

                <AppendicesReference key={`app-${appendixInitialTab}`} langMode={langMode} initialTab={appendixInitialTab} />
              </motion.div>
            )}

            {/* VIEW: FRESHMAN PRE-CHAPTER 0 (High School -> Civil Engineering) */}
            {activeView === 'civil_intro' && (
              <motion.div
                key="civil-intro"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <CivilIntroView
                  langMode={langMode}
                  onBackHome={openHome}
                  onOpenFaculty={(facId) => openFaculties(facId)}
                  onOpenMechanicsIntro={openIntro}
                />
              </motion.div>
            )}

            {/* VIEW: 11-FACULTY DIGITAL UNIVERSITY PORTAL (PHASE 1) */}
            {activeView === 'faculties' && (
              <motion.div
                key={`faculties-${selectedFacultyId || 'all'}-${selectedLessonId || 'list'}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <FacultiesPortalView
                  langMode={langMode}
                  selectedFacultyId={selectedFacultyId}
                  selectedLessonId={selectedLessonId}
                  onSelectFaculty={openFaculties}
                  onNavigateAsset={navigateFacultyAsset}
                  onOpenAllChapters={openChaptersOverview}
                  onOpenCivilIntro={openCivilIntro}
                  onOpenMechanicsIntro={openIntro}
                  completedModuleKeys={completedIds}
                  chapterModuleKeysMap={chapterModuleKeysMap}
                  onOpenChapter={openChapter}
                  onOpenAdvancedTopic={openAdvancedTo}
                  onOpenHome={openHome}
                />
              </motion.div>
            )}

            {/* VIEW: ENGINEERING CALCULATORS SUITE */}
            {activeView === 'calculators' && (
              <motion.div
                key="calculators"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <EngineeringCalculatorsView
                  key={`calc-${calcInitialId}-${staticsInitialMode || 'default'}-${structuralInitialMode || 'default'}-${geotechInitialMode || 'default'}-${highwayInitialMode || 'default'}-${concreteInitialMode || 'default'}-${steelInitialMode || 'default'}-${seismicInitialMode || 'default'}-${waterInitialMode || 'default'}-${surveyingInitialMode || 'default'}-${constructionInitialMode || 'default'}-${specialInitialMode || 'default'}`}
                  langMode={langMode}
                  initialCalcId={calcInitialId}
                  initialStaticsMode={staticsInitialMode}
                  initialStructuralMode={structuralInitialMode}
                  initialGeotechMode={geotechInitialMode}
                  initialHighwayMode={highwayInitialMode}
                  initialConcreteMode={concreteInitialMode}
                  initialSteelMode={steelInitialMode}
                  initialSeismicMode={seismicInitialMode}
                  initialWaterMode={waterInitialMode}
                  initialSurveyingMode={surveyingInitialMode}
                  initialConstructionMode={constructionInitialMode}
                  initialSpecialMode={specialInitialMode}
                />
              </motion.div>
            )}

            {/* VIEW: ADVANCED TOPICS (Separate Track Outside Core Ch. 1-16) */}
            {activeView === 'advanced' && (
              <motion.div
                key="advanced"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <AdvancedTopicsView key={`adv-${advancedInitialTopicId}`} langMode={langMode} theme={theme} initialTopicId={advancedInitialTopicId} />
              </motion.div>
            )}

            {/* VIEW: 3D STUDIO (FEM FRACTURE & 3D STEEL CONNECTIONS WORKSTATION) */}
            {activeView === 'animations' && (
              <motion.div
                key="animations"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="space-y-4"
              >
                <div className="uni-panel px-3.5 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3 min-w-0">
                    <div className="text-xs text-[#647783] dark:text-[#94A8B6] flex items-center gap-2">
                      <button type="button" onClick={openHome} className="hover:text-[#173B59] dark:hover:text-white cursor-pointer">
                        {uiLang === 'fa' ? 'خانه' : 'Home'}
                      </button>
                      <span aria-hidden="true">/</span>
                      <span className="text-[#1A242D] dark:text-white font-semibold">
                        {t('استودیو سه‌بعدی دانشگاه', 'University 3D Studio')}
                      </span>
                    </div>

                    <UniversityGlassTabs<'fem' | 'steel_connections'>
                      aria-label={t('انتخاب آزمایشگاه سه‌بعدی', 'Select 3D studio workstation')}
                      size="sm"
                      cssOnly
                      value={studio3DMode}
                      onValueChange={(next) => setStudio3DMode(next)}
                      options={[
                        {
                          value: 'fem',
                          label: t('انیمیشن‌های FEM و شکست', 'FEM & Fracture 3D'),
                        },
                        {
                          value: 'steel_connections',
                          label: t('اتصالات فولادی سه‌بعدی (۱۹ مدل)', '3D Steel Connections (19 AISC)'),
                          onPrefetch: () => prefetchOnce('view:steel_connections_3d', importSteelConnections3DLab),
                        },
                      ]}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    {studio3DMode === 'steel_connections' ? (
                      <UniversityGlassButton
                        size="sm"
                        material="tinted"
                        cssOnly
                        onClick={() => openFaculties('fac06')}
                        className="bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-bold"
                      >
                        {t('دانشکده سازه‌های فولادی (CE-600)', 'Steel Structures Faculty')}
                      </UniversityGlassButton>
                    ) : (
                      <UniversityGlassButton
                        size="sm"
                        material="tinted"
                        cssOnly
                        onClick={() => openCalculatorsTo('frame_2d')}
                        className="bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-bold"
                      >
                        {t('تحلیلگر قاب دوبعدی (FEM)', '2D Frame FEA Analyzer')}
                      </UniversityGlassButton>
                    )}
                  </div>
                </div>

                {studio3DMode === 'steel_connections' ? (
                  <SteelConnections3DLab langMode={langMode} />
                ) : (
                  <StructuralAnimationStudio
                    langMode={langMode}
                    initialScene={animInitialScene}
                    theme={theme}
                  />
                )}
              </motion.div>
            )}

            {/* VIEW: ASSIGNMENTS (100% Native Suite) */}
            {activeView === 'assignments' && (
              <motion.div
                key="assignments"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <NativeAssignmentsView
                  chapters={data.chapters}
                  langMode={langMode}
                  theme={theme}
                  completedIds={completedIds}
                  activeTab={activeAssignmentTab}
                  onChangeTab={setActiveAssignmentTab}
                  onOpenModule={(chId, movie, idx, scene) => openMoviePlayer(chId, movie, idx, scene)}
                  onOpenChapter={(chId) => openChapter(chId)}
                  onBackHome={openHome}
                />
              </motion.div>
            )}

            {/* VIEW: SAVED MODULES & PROGRESS BACKUP */}
            {activeView === 'saved' && (
              <motion.div
                key="saved"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="space-y-6"
              >
                <div className="uni-panel p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="text-xs text-[#647783] dark:text-[#94A8B6] flex items-center gap-2">
                      <button type="button" onClick={openHome} className="hover:text-[#173B59] dark:hover:text-white cursor-pointer">
                        {uiLang === 'fa' ? 'خانه' : 'Home'}
                      </button>
                      <span aria-hidden="true">/</span>
                      <span className="text-[#1A242D] dark:text-white font-semibold">
                        {t('نشان‌شده‌ها و پشتیبان', 'Saved & Backup')}
                      </span>
                    </div>
                    <h1 className="uni-h1">
                      {t('ماژول‌های نشان‌شده و پشتیبان پیشرفت', 'Bookmarked Modules & Progress Backup')}
                    </h1>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {t(
                        'پیشرفت مطالعه به‌صورت محلی در مرورگر ذخیره می‌شود. می‌توانید خروجی JSON بگیرید یا فایل پشتیبان را بازیابی کنید.',
                        'Study progress is stored locally in your browser. Export or restore a JSON backup anytime.'
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <UniversityGlassButton
                      size="md"
                      material="tinted"
                      onClick={handleExportProgress}
                      className="bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-bold"
                    >
                      <Download className="w-3.5 h-3.5 text-current" />
                      <span>{uiLang === 'fa' ? 'دانلود پشتیبان JSON' : 'Export JSON'}</span>
                    </UniversityGlassButton>
                    <UniversityGlassButton
                      size="md"
                      material="clear"
                      tint={0.35}
                      onClick={() => importFileInputRef.current?.click()}
                    >
                      <Upload className="w-3.5 h-3.5 text-[#173B59] dark:text-[#7CC4FF]" />
                      <span>{uiLang === 'fa' ? 'بازیابی از JSON' : 'Import JSON'}</span>
                    </UniversityGlassButton>
                    <input
                      ref={importFileInputRef}
                      type="file"
                      accept="application/json,.json"
                      onChange={handleImportProgressFile}
                      className="hidden"
                      aria-label={uiLang === 'fa' ? 'انتخاب فایل پشتیبان JSON' : 'Choose backup JSON file'}
                    />
                  </div>
                </div>

                {importFeedback && (
                  <div
                    className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
                      importFeedback.ok
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300'
                        : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300'
                    }`}
                  >
                    {uiLang === 'fa' ? importFeedback.fa : importFeedback.en}
                  </div>
                )}

                {savedModules.length === 0 ? (
                  <div className="lg-card rounded-[24px] p-10 text-center space-y-3">
                    <Compass className="w-8 h-8 text-[#007AFF] mx-auto" />
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {uiLang === 'fa'
                        ? 'هنوز ماژولی نشان‌گذاری نکرده‌اید. روی آیکون بوکمارک در هر ماژول کلیک کنید.'
                        : 'No modules saved yet. Click the bookmark icon on any module card to save it here.'}
                    </p>
                    <UniversityGlassButton
                      size="md"
                      material="tinted"
                      onClick={openChaptersOverview}
                      className="bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-bold mx-auto"
                    >
                      {t('مشاهده کل فصول', 'Browse All Chapters')}
                    </UniversityGlassButton>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {savedModules.map(({ chapter, movie, key, idx }) => {
                      const disp = getMovieDisplay(chapter.id, movie, idx);
                      const chDisp = getChapterDisplay(chapter);
                      return (
                        <div
                          key={key}
                          className="lg-card rounded-[22px] p-4 flex items-center gap-4"
                        >
                          <div className="w-28 aspect-[380/220] rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0">
                            <Suspense fallback={<div className="w-full h-full bg-slate-100/70 dark:bg-slate-800/40" />}>
                              <EngineeringDiagram diagram={getModuleSpec(key).diagram} modKey={key} mode="thumb" langMode={langMode} />
                            </Suspense>
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {langMode === 'en' ? chDisp.enShort : chDisp.faShort} · {disp.primaryCategory}
                            </div>
                            <button
                              type="button"
                              onClick={() => openMoviePlayer(chapter.id, movie, idx)}
                              className="text-sm font-bold text-[#173B59] dark:text-white hover:text-[#0066D6] dark:hover:text-[#7CC4FF] text-start truncate block w-full cursor-pointer"
                            >
                              {disp.primaryTitle}
                            </button>
                            <div className="flex items-center gap-3 pt-1">
                              <button
                                type="button"
                                onClick={() => openMoviePlayer(chapter.id, movie, idx)}
                                className="text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] cursor-pointer"
                              >
                                {disp.actionLabel}
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleSaved(key)}
                                className="text-xs text-slate-400 hover:text-rose-600 cursor-pointer"
                              >
                                {uiLang === 'fa' ? 'حذف' : 'Remove'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}
          </Suspense>
          </ErrorBoundary>
        </main>
      </div>

      {/* Architectural Liquid Glass University Footer */}
      <div data-reader-chrome="hide">
        <UniversityFooter
          langMode={langMode}
          theme={theme}
          activeView={activeView}
          completedCount={completedIds.length + completedLessonIds.length}
          savedCount={savedIds.length}
          onLangModeChange={handleLangModeChange}
          onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
          onOpenSearch={() => {
            setIsMobileNavOpen(false);
            setIsSearchOpen(true);
          }}
          onOpenHome={openHome}
          onOpenFaculties={openFaculties}
          onPrefetchFaculty={handlePrefetchFaculty}
          onOpenCalculators={(calcId) => openCalculatorsTo(calcId)}
          onOpenAnimations={openAnimations}
          onOpenChaptersOverview={openChaptersOverview}
          onOpenCivilIntro={openCivilIntro}
          onOpenIntro={openIntro}
          onOpenAppendices={openAppendices}
          onOpenAssignments={openAssignments}
          onOpenAdvanced={openAdvanced}
          onOpenSaved={openSaved}
          onExportProgress={handleExportProgress}
        />
      </div>

      {/* Mobile Detached Floating iOS 26 Liquid Glass Capsule Dock */}
      <nav
        data-reader-chrome="hide"
        aria-label={uiLang === 'fa' ? 'ناوبری سریع موبایل' : 'Mobile bottom navigation'}
        className="md:hidden fixed bottom-3 inset-x-3 z-30 max-w-md mx-auto rounded-[28px] lg-mobile-dock p-1.5"
      >
        <div className="grid grid-cols-4 gap-1">
          <button
            type="button"
            onClick={openHome}
            className={`min-h-[48px] rounded-[22px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer transition-colors ${
              activeView === 'home' && !isMobileNavOpen
                ? 'bg-[#007AFF]/12 text-[#0066D6] dark:bg-[#3291FF]/18 dark:text-[#7CC4FF] shadow-xs'
                : 'text-[#4B6170] hover:text-[#0F273B] dark:text-[#A8BDCC] dark:hover:text-white'
            }`}
          >
            <Home className="w-5 h-5" />
            <span>{uiLang === 'fa' ? 'خانه' : 'Home'}</span>
          </button>

          <button
            type="button"
            onClick={() => openFaculties(null)}
            className={`min-h-[48px] rounded-[22px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer transition-colors ${
              (activeView === 'faculties' || activeView === 'chapter' || activeView === 'chapters') && !isMobileNavOpen
                ? 'bg-[#007AFF]/12 text-[#0066D6] dark:bg-[#3291FF]/18 dark:text-[#7CC4FF] shadow-xs'
                : 'text-[#4B6170] hover:text-[#0F273B] dark:text-[#A8BDCC] dark:hover:text-white'
            }`}
          >
            <Building2 className="w-5 h-5" />
            <span>{uiLang === 'fa' ? 'دانشکده‌ها' : 'Faculties'}</span>
          </button>

          <button
            type="button"
            onClick={openCalculators}
            className={`min-h-[48px] rounded-[22px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer transition-colors ${
              activeView === 'calculators' && !isMobileNavOpen
                ? 'bg-[#007AFF]/12 text-[#0066D6] dark:bg-[#3291FF]/18 dark:text-[#7CC4FF] shadow-xs'
                : 'text-[#4B6170] hover:text-[#0F273B] dark:text-[#A8BDCC] dark:hover:text-white'
            }`}
          >
            <Calculator className="w-5 h-5" />
            <span>{uiLang === 'fa' ? 'آزمایشگاه' : 'Labs'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMobileNavOpen((prev) => !prev)}
            aria-expanded={isMobileNavOpen}
            className={`min-h-[48px] rounded-[22px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer transition-colors ${
              isMobileNavOpen || ['animations', 'civil_intro', 'intro', 'appendices', 'assignments', 'advanced', 'saved'].includes(activeView)
                ? 'bg-[#007AFF]/12 text-[#0066D6] dark:bg-[#3291FF]/18 dark:text-[#7CC4FF] shadow-xs'
                : 'text-[#4B6170] hover:text-[#0F273B] dark:text-[#A8BDCC] dark:hover:text-white'
            }`}
          >
            {isMobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            <span>{uiLang === 'fa' ? 'بیشتر' : 'More'}</span>
          </button>
        </div>
      </nav>

      {/* Mobile Calm Bottom Sheet Menu (Language, Progress & Secondary Destinations) */}
      <AnimatePresence>
        {isMobileNavOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="md:hidden fixed inset-0 z-40 bg-[#0C2133]/60 backdrop-blur-xs flex items-end"
            onClick={() => setIsMobileNavOpen(false)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0.9 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0.9 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-h-[82vh] overflow-y-auto rounded-t-3xl lg-surface-elevated border-x-0 border-b-0 px-5 pt-4 pb-20 space-y-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#173B59] dark:text-white">
                  {uiLang === 'fa' ? 'تنظیمات و سایر بخش‌ها' : 'Settings & More'}
                </span>
                <button
                  type="button"
                  onClick={() => setIsMobileNavOpen(false)}
                  aria-label={uiLang === 'fa' ? 'بستن منو' : 'Close menu'}
                  className="min-h-[44px] min-w-[44px] -me-2 rounded-xl flex items-center justify-center text-[#647783] hover:text-[#173B59] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Language Mode Control */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-[#647783] dark:text-[#94A8B6]">
                  {uiLang === 'fa' ? 'زبان نمایش محتوا' : 'Display Language'}
                </div>
                <UniversityGlassTabs<LangMode>
                  aria-label={uiLang === 'fa' ? 'زبان نمایش محتوا' : 'Display Language'}
                  size="md"
                  className="w-full justify-between"
                  value={langMode}
                  onValueChange={handleLangModeChange}
                  options={[
                    { value: 'fa', label: 'فارسی' },
                    { value: 'bi', label: 'دوزبانه' },
                    { value: 'en', label: 'English' },
                  ]}
                />
              </div>

              {/* Quiet Progress Summary */}
              <div className="rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] px-4 py-3 flex items-center justify-between text-xs text-[#647783] dark:text-[#94A8B6]">
                <span>{uiLang === 'fa' ? 'پیشرفت مطالعه شما' : 'Your Study Progress'}</span>
                <span className="font-mono-tabular font-semibold text-[#173B59] dark:text-[#64B5FF]">
                  {completedLessonIds.length} {uiLang === 'fa' ? 'درس' : 'lessons'} · {completedIds.length} {uiLang === 'fa' ? 'ماژول' : 'modules'}
                </span>
              </div>

              {/* Clean Single-Column Touch List */}
              <div className="divide-y divide-[#647783]/15 dark:divide-[#243B4E]">
                <button
                  type="button"
                  onClick={openCivilIntro}
                  className="w-full min-h-[48px] py-2.5 flex items-center justify-between text-sm font-medium text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <GraduationCap className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF] shrink-0" />
                    <span>{uiLang === 'fa' ? 'پیش‌فصل ۰: شروع از پایه' : 'Pre-Ch. 0: Start From Zero'}</span>
                  </span>
                  {isRtl ? <ChevronLeft className="w-4 h-4 text-[#647783]" /> : <ChevronRight className="w-4 h-4 text-[#647783]" />}
                </button>
                <button
                  type="button"
                  onClick={() => openAnimations('tension_comp')}
                  className="w-full min-h-[48px] py-2.5 flex items-center justify-between text-sm font-medium text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Cpu className="w-4 h-4 text-[#173B59] dark:text-[#64B5FF] shrink-0" />
                    <span>{uiLang === 'fa' ? 'استودیو سه‌بعدی FEM' : '3D FEM Studio'}</span>
                  </span>
                  {isRtl ? <ChevronLeft className="w-4 h-4 text-[#647783]" /> : <ChevronRight className="w-4 h-4 text-[#647783]" />}
                </button>
                <button
                  type="button"
                  onClick={() => openAssignments('solved')}
                  className="w-full min-h-[48px] py-2.5 flex items-center justify-between text-sm font-medium text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <BookOpenCheck className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF] shrink-0" />
                    <span>{uiLang === 'fa' ? 'مسائل حل‌شده و آزمون‌ها' : 'Solved Problems & Exams'}</span>
                  </span>
                  {isRtl ? <ChevronLeft className="w-4 h-4 text-[#647783]" /> : <ChevronRight className="w-4 h-4 text-[#647783]" />}
                </button>
                <button
                  type="button"
                  onClick={() => openAppendices()}
                  className="w-full min-h-[48px] py-2.5 flex items-center justify-between text-sm font-medium text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <TableProperties className="w-4 h-4 text-[#173B59] dark:text-[#64B5FF] shrink-0" />
                    <span>{uiLang === 'fa' ? 'ضمائم، پروفیل‌ها و جداول' : 'Appendices & Tables'}</span>
                  </span>
                  {isRtl ? <ChevronLeft className="w-4 h-4 text-[#647783]" /> : <ChevronRight className="w-4 h-4 text-[#647783]" />}
                </button>
                <button
                  type="button"
                  onClick={() => openAdvanced()}
                  className="w-full min-h-[48px] py-2.5 flex items-center justify-between text-sm font-medium text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Sparkles className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF] shrink-0" />
                    <span>{uiLang === 'fa' ? '۱۸ مبحث پیشرفته سازه' : '18 Advanced Topics'}</span>
                  </span>
                  {isRtl ? <ChevronLeft className="w-4 h-4 text-[#647783]" /> : <ChevronRight className="w-4 h-4 text-[#647783]" />}
                </button>
                <button
                  type="button"
                  onClick={openSaved}
                  className="w-full min-h-[48px] py-2.5 flex items-center justify-between text-sm font-medium text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Bookmark className="w-4 h-4 text-[#173B59] dark:text-[#64B5FF] shrink-0" />
                    <span>{uiLang === 'fa' ? `نشان‌شده‌ها (${savedIds.length}) و پشتیبان` : `Saved (${savedIds.length}) & Backup`}</span>
                  </span>
                  {isRtl ? <ChevronLeft className="w-4 h-4 text-[#647783]" /> : <ChevronRight className="w-4 h-4 text-[#647783]" />}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Command Search Palette Modal (Isolated state & lazy-loaded on demand) */}
      <AnimatePresence>
        {isSearchOpen && (
          <Suspense fallback={null}>
            <GlobalSearchModal
              langMode={langMode}
              chapters={data.chapters}
              onClose={() => setIsSearchOpen(false)}
              onSelectFaculty={openFaculties}
              onSelectCalculator={(calcId) => openCalculatorsTo(calcId)}
              onOpenMoviePlayer={openMoviePlayer}
            />
          </Suspense>
        )}
      </AnimatePresence>

      {/* Lazy-mounted Liquid Glass Toaster (verbatim bilalgursen/liquid-glass) */}
      <UniversityGlassToaster uiLang={uiLang} />
    </div>
    </FormulaIntelligenceProvider>
    </AcademicReaderProvider>
    </MotionConfig>
  );
}
