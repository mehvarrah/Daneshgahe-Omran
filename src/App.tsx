/**
 * @license
 * SPDX-License-Identifier: GPL-2.0-only
 */
import type { StudioMode } from './app/views/AnimationsStudioView';

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import type { AppendixTabId, FacultyAssetTarget } from './data/university_faculties';
import type { BenchSeed, HomeCalculatorOptions } from './lib/calculators/engineering_bench';
import type { FacultyLessonsMap } from './lib/faculty/faculty_lessons_loader';
import type { AssignmentItem, Chapter, LangMode, Movie } from './contracts/app';
import type {
  AnimationSceneId,
  AssignmentTab,
  CalculatorId,
  ConcreteModeId,
  ConstructionModeId,
  GeotechModeId,
  HighwayModeId,
  SeismicModeId,
  SpecialStructuresModeId,
  StaticsModeId,
  SteelModeId,
  StructuralLabModeId,
  SurveyingModeId,
  WaterEnvModeId,
} from './contracts/calculator_modes';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { UniversityHomeView } from './components/home/UniversityHomeView';
import { UniversityFooter } from './components/home/UniversityFooter';
import {
  UniversityGlassButton,
  UniversityGlassToaster,
  notifyGlassToast,
} from './components/university-glass';
import {
  AcademicReaderProvider,
  useAcademicReader,
} from './components/reader/AcademicReaderContext';
import { AccountSessionProvider } from './components/account/AccountSessionContext';
import { CloudAuthProvider } from './components/account/CloudAuthContext';
import { NotificationCenterProvider } from './components/notifications/NotificationCenterContext';
import { FormulaIntelligenceProvider } from './components/formula_intelligence/FormulaIntelligenceContext';
import { PWAProvider } from './components/pwa/usePWAInstall';
import { PWAInstallGuideDialog } from './components/pwa/PWAInstallButton';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import { PWAUpdateBanner } from './components/pwa/PWAUpdateBanner';
import { syncThemeColorMeta } from './platform/pwa/pwa_state';
import {
  HOME_CHAPTERS_LITE,
  HOME_FACULTIES_LITE,
  HOME_STUDY_PROGRESS_EVENT,
  HOME_TOTAL_MODULES_COUNT,
  getHomeFacultyLiteById,
  getOwnerFacultyForChapterLite,
  readCompletedLessonIdsLite,
  readLastStudiedLessonLite,
  readLessonBookmarksLite,
  readLessonNotesLite,
} from './data/home_catalog_lite';
import {
  getCachedFullCatalog,
  loadFullCatalog,
  prefetchFullCatalog,
  type FullCatalogBundle,
} from './app/full_catalog_loader';
import { PODCAST_TOTAL_COUNT } from './lib/podcasts/podcast_catalog';
import {
  buildCleanPath,
  canonicalizeRouteUrl,
  parseAppLocation,
  type ActiveView,
} from './lib/routing/hash_route';
import { prefetchFacultyRoute } from './lib/routing/route_prefetch';
import {
  getSafe,
  isStorageAvailable,
  loadValidatedEnum,
  loadValidatedExamHistory,
  loadValidatedStringArray,
  saveValidatedJson,
  setSafe,
  collectExtendedBackupStores,
  restoreExtendedBackupStores,
  validateProgressBackup,
} from './platform/storage/safe_storage';
import { formatBilingualInline, getLangModeMeta } from './platform/i18n/bilingual';
import {
  AdvancedTopicsView,
  AppendicesReference,
  AuthModal,
  CivilIntroView,
  EngineeringCalculatorsView,
  FacultiesPortalView,
  GlobalSearchModal,
  MechanicsIntroView,
  NativeAssignmentsView,
  NativeModulePlayer,
  PodcastsHubView,
  StudyDeskDashboardView,
  JourneyView,
  importFacultiesPortalView,
  lazyWithRetry,
} from './app/lazy_views';

const ChaptersDirectoryView = lazyWithRetry(() =>
  import('./app/views/ChaptersDirectoryView').then((m) => ({ default: m.ChaptersDirectoryView }))
);
const ChapterStudioView = lazyWithRetry(() =>
  import('./app/views/ChapterStudioView').then((m) => ({ default: m.ChapterStudioView }))
);
const AnimationsStudioView = lazyWithRetry(() =>
  import('./app/views/AnimationsStudioView').then((m) => ({ default: m.AnimationsStudioView }))
);
const SavedLibraryView = lazyWithRetry(() =>
  import('./app/views/SavedLibraryView').then((m) => ({ default: m.SavedLibraryView }))
);
const LazyAcademicReaderToolbar = lazyWithRetry(() =>
  import('./components/reader/AcademicReaderToolbar').then((m) => ({
    default: m.AcademicReaderToolbar,
  }))
);

import { AppHeader } from './app/layout/AppHeader';
import { prefersReducedMotion } from './platform/webgl/motion_preferences';
import { readStudyPreferences } from './platform/preferences/study_preferences';
import { MobileNavDock } from './app/layout/MobileNavDock';

export type { AssignmentItem, Chapter, Movie };

function pushView(nextPath: string) {
  const { pathname, search, hash } = window.location;
  const changed = pathname + search !== nextPath || !!hash;
  if (changed) window.history.pushState(null, '', nextPath);

  // Save the previous entry before moving. Don't animate through the outgoing
  // document on phones. Re-tapping a destination still scrolls to the top.
  const instant = prefersReducedMotion() || (changed && window.matchMedia('(width < 64rem)').matches);
  window.scrollTo({ top: 0, behavior: instant ? 'instant' : 'smooth' });
}

function getModuleKey(chId: string, file: string, idx?: number): string {
  if (chId === 'ch12' && idx === 13) return 'ch12/m12_14_dup';
  return `${chId}/${file}`;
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

const AcademicReaderToolbarGate: React.FC = () => {
  const { isReaderActive } = useAcademicReader();
  if (!isReaderActive) return null;
  return (
    <Suspense fallback={null}>
      <LazyAcademicReaderToolbar />
    </Suspense>
  );
};

function AppShell() {
  const [fullCatalog, setFullCatalog] = useState<FullCatalogBundle | null>(() =>
    getCachedFullCatalog()
  );
  const initialRoute = useMemo(
    () =>
      parseAppLocation(
        typeof window !== 'undefined' ? window.location : {},
        getCachedFullCatalog()?.chapters ?? []
      ),
    []
  );

  const storageAvailable = useMemo(() => isStorageAvailable(), []);

  const [langMode, setLangMode] = useState<LangMode>(() =>
    loadValidatedEnum(STORAGE_LANG, ['bi', 'fa', 'en'] as const, 'fa')
  );
  const [theme, setTheme] = useState<Theme>(() =>
    loadValidatedEnum(STORAGE_THEME, ['light', 'dark'] as const, 'light')
  );

  const [activeView, setActiveView] = useState<ActiveView>(() => initialRoute.activeView);
  const [authLink, setAuthLink] = useState<{
    action: 'verify' | 'reset';
    token: string | null;
  } | null>(() =>
    initialRoute.authAction
      ? { action: initialRoute.authAction, token: initialRoute.authToken }
      : null
  );
  const [routeNotice, setRouteNotice] = useState<boolean>(() => initialRoute.routeNotFound);
  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    () => initialRoute.selectedChapterId
  );
  const [selectedEpisodeId, setSelectedEpisodeId] = useState<string | null>(
    () => initialRoute.selectedEpisodeId
  );
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);

  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() =>
    readCompletedLessonIdsLite()
  );
  const [lessonBookmarks, setLessonBookmarks] = useState<string[]>(() =>
    readLessonBookmarksLite()
  );
  const [lessonNotes, setLessonNotes] = useState<Record<string, string>>(() =>
    readLessonNotesLite()
  );
  const [completedIds, setCompletedIds] = useState<string[]>(() =>
    loadValidatedStringArray(STORAGE_COMPLETED)
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    loadValidatedStringArray(STORAGE_SAVED)
  );
  const [importFeedback, setImportFeedback] = useState<{
    ok: boolean;
    fa: string;
    en: string;
  } | null>(null);

  // Route-scoped selection states
  const [activeMovie, setActiveMovie] = useState<Movie | null>(() => initialRoute.activeMovie);
  const [activeMovieIdx, setActiveMovieIdx] = useState<number | undefined>(
    () => initialRoute.activeMovieIdx
  );
  const [playerInitialScene, setPlayerInitialScene] = useState<number | undefined>(undefined);
  const [playerInitialPracticeTab, setPlayerInitialPracticeTab] = useState<
    'tryone' | 'checkpoint' | 'game' | undefined
  >(undefined);
  const [activeAssignmentTab, setActiveAssignmentTab] = useState<AssignmentTab>(
    () => initialRoute.activeAssignmentTab
  );
  const [animInitialScene, setAnimInitialScene] = useState<AnimationSceneId>('tension_comp');
  const [studio3DMode, setStudio3DMode] = useState<StudioMode>('fem');
  const [selectedFacultyId, setSelectedFacultyId] = useState<string | null>(
    () => initialRoute.selectedFacultyId
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(
    () => initialRoute.selectedLessonId
  );
  const [benchSeed, setBenchSeed] = useState<BenchSeed>();
  const [frameProjectId, setFrameProjectId] = useState<string | null>(null);
  const [calcInitialId, setCalcInitialId] = useState<CalculatorId>(
    () => initialRoute.calcInitialId ?? 'axial_stress'
  );
  const [staticsInitialMode, setStaticsInitialMode] = useState<StaticsModeId | undefined>(
    undefined
  );
  const [structuralInitialMode, setStructuralInitialMode] = useState<
    StructuralLabModeId | undefined
  >(undefined);
  const [geotechInitialMode, setGeotechInitialMode] = useState<GeotechModeId | undefined>(
    undefined
  );
  const [highwayInitialMode, setHighwayInitialMode] = useState<HighwayModeId | undefined>(
    undefined
  );
  const [concreteInitialMode, setConcreteInitialMode] = useState<ConcreteModeId | undefined>(
    undefined
  );
  const [steelInitialMode, setSteelInitialMode] = useState<SteelModeId | undefined>(undefined);
  const [seismicInitialMode, setSeismicInitialMode] = useState<SeismicModeId | undefined>(
    undefined
  );
  const [waterInitialMode, setWaterInitialMode] = useState<WaterEnvModeId | undefined>(undefined);
  const [surveyingInitialMode, setSurveyingInitialMode] = useState<SurveyingModeId | undefined>(
    undefined
  );
  const [constructionInitialMode, setConstructionInitialMode] = useState<
    ConstructionModeId | undefined
  >(undefined);
  const [specialInitialMode, setSpecialInitialMode] = useState<
    SpecialStructuresModeId | undefined
  >(undefined);
  const [advancedInitialTopicId, setAdvancedInitialTopicId] = useState<string>('buckling_columns');
  const [appendixInitialTab, setAppendixInitialTab] = useState<AppendixTabId>('deflections');

  // Lazily load the full catalog bundle whenever leaving Home/Dashboard or opening Search
  useEffect(() => {
    if (fullCatalog) return;
    if ((activeView === 'home' || activeView === 'dashboard' || activeView === 'journey') && !isSearchOpen) return;
    let active = true;
    void loadFullCatalog()
      .then((bundle) => {
        if (active) setFullCatalog(bundle);
      })
      .catch(() => {
        // Retry on next navigation if transient network failure occurs
      });
    return () => {
      active = false;
    };
  }, [activeView, isSearchOpen, fullCatalog]);

  // Upgrade legacy `#...` deep links on mount to canonical History API clean URLs.
  // Email links also canonicalize so the one-time code leaves the address bar.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!initialRoute.isLegacyHash && !initialRoute.authAction) return;
    window.history.replaceState(null, '', initialRoute.canonicalPath);
  }, [initialRoute]);

  // Hydrate deep-linked /player/<chId>/<file> (or legacy #player/...) once full catalog resolves
  useEffect(() => {
    if (!fullCatalog || activeView !== 'player' || activeMovie) return;
    const parsed = parseAppLocation(window.location, fullCatalog.chapters);
    if (parsed.activeView === 'player' && parsed.activeMovie) {
      setSelectedChapterId(parsed.selectedChapterId);
      setActiveMovie(parsed.activeMovie);
      setActiveMovieIdx(parsed.activeMovieIdx);
    } else {
      setActiveView('home');
    }
  }, [fullCatalog, activeView, activeMovie]);

  // Parallel-prefetch deep-linked faculty lessons on initial mount
  useEffect(() => {
    if (initialRoute.activeView === 'faculties' && initialRoute.selectedFacultyId) {
      prefetchFacultyRoute(initialRoute.selectedFacultyId, importFacultiesPortalView);
    }
  }, [initialRoute.activeView, initialRoute.selectedFacultyId]);

  const langMeta = getLangModeMeta(langMode);
  const isRtl = langMeta.isRtl;
  const uiLang = langMeta.uiLang;
  const t = (fa: string, en: string) => formatBilingualInline(langMode, fa, en);

  const chaptersList = fullCatalog?.chapters ?? [];

  const currentChapterIndex = useMemo(() => {
    const idx = chaptersList.findIndex((c) => c.id === selectedChapterId);
    return idx >= 0 ? idx : 0;
  }, [selectedChapterId, chaptersList]);

  const currentChapter = chaptersList[currentChapterIndex] || chaptersList[0] || null;
  const prevChapter = currentChapterIndex > 0 ? chaptersList[currentChapterIndex - 1] : null;
  const nextChapter =
    currentChapterIndex >= 0 && currentChapterIndex < chaptersList.length - 1
      ? chaptersList[currentChapterIndex + 1]
      : null;

  const totalModulesCount = HOME_TOTAL_MODULES_COUNT;

  const chapterModuleKeysMap = useMemo(() => {
    const out: Record<string, string[]> = {};
    for (const ch of HOME_CHAPTERS_LITE) {
      out[ch.id] = [...ch.movieKeys];
    }
    return out;
  }, []);

  const ownerFacultyId = fullCatalog
    ? fullCatalog.getOwnerFacultyForChapter(selectedChapterId)
    : getOwnerFacultyForChapterLite(selectedChapterId);
  const ownerFaculty = fullCatalog
    ? fullCatalog.getFacultyById(ownerFacultyId) || fullCatalog.UNIVERSITY_FACULTIES[0]
    : null;
  const [ownerFacultyLessons, setOwnerFacultyLessons] = useState<FacultyLessonsMap>({});

  useEffect(() => {
    if (activeView !== 'chapter' || !fullCatalog || !ownerFaculty) return;
    let active = true;
    void fullCatalog
      .loadFacultyLessons(ownerFaculty.id)
      .then((map) => {
        if (active) setOwnerFacultyLessons(map);
      })
      .catch(() => {
        if (active) setOwnerFacultyLessons({});
      });
    return () => {
      active = false;
    };
  }, [activeView, fullCatalog, ownerFaculty]);

  const ownerFacultyNodes = useMemo(
    () =>
      activeView === 'chapter' && fullCatalog && ownerFaculty
        ? fullCatalog.buildFacultyCurriculum(ownerFaculty.id, ownerFacultyLessons)
        : [],
    [activeView, fullCatalog, ownerFaculty, ownerFacultyLessons]
  );

  useEffect(() => {
    const syncLessons = () => {
      setCompletedLessonIds(readCompletedLessonIdsLite());
      setLessonBookmarks(readLessonBookmarksLite());
      setLessonNotes(readLessonNotesLite());
    };
    const syncCloudRestored = () => {
      syncLessons();
      setCompletedIds(loadValidatedStringArray(STORAGE_COMPLETED));
      setSavedIds(loadValidatedStringArray(STORAGE_SAVED));
      const nextLang = loadValidatedEnum(STORAGE_LANG, ['bi', 'fa', 'en'] as const, 'fa');
      const nextTheme = loadValidatedEnum(STORAGE_THEME, ['light', 'dark'] as const, 'light');
      setLangMode((prev) => (prev === nextLang ? prev : nextLang));
      setTheme((prev) => (prev === nextTheme ? prev : nextTheme));
    };
    window.addEventListener(HOME_STUDY_PROGRESS_EVENT, syncLessons);
    window.addEventListener('omran:cloud-state-restored', syncCloudRestored);
    return () => {
      window.removeEventListener(HOME_STUDY_PROGRESS_EVENT, syncLessons);
      window.removeEventListener('omran:cloud-state-restored', syncCloudRestored);
    };
  }, []);

  // Sync HTML lang, dir, cookie, and safe storage
  useEffect(() => {
    const meta = getLangModeMeta(langMode);
    document.documentElement.lang = meta.htmlLang;
    document.documentElement.dir = meta.dir;
    setSafe(STORAGE_LANG, langMode);
    try {
      document.cookie = `mec_lang=${langMode}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Ignore cookie write failure in restricted contexts
    }
  }, [langMode]);

  const isFirstThemeMountRef = useRef(true);
  useEffect(() => {
    syncThemeColorMeta(theme);
    const root = document.documentElement;
    const shouldSuppressTransitions = !isFirstThemeMountRef.current;
    isFirstThemeMountRef.current = false;

    if (shouldSuppressTransitions) root.classList.add('theme-switching');
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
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
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('omran:cloud-local-changed'));
    }
  }, [completedIds]);

  useEffect(() => {
    saveValidatedJson(STORAGE_SAVED, savedIds);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('omran:cloud-local-changed'));
    }
  }, [savedIds]);

  // Keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && readStudyPreferences().keyboardShortcutsEnabled) {
        e.preventDefault();
        setIsMobileNavOpen(false);
        setIsSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Sync History API paths, Back/Forward popstate, and backward-compatible legacy #hash URLs
  useEffect(() => {
    const syncFromLocation = () => {
      const parsed = parseAppLocation(window.location, chaptersList);
      if (parsed.isLegacyHash || parsed.authAction) {
        window.history.replaceState(null, '', parsed.canonicalPath);
      }
      setRouteNotice(parsed.routeNotFound);
      if (parsed.authAction) {
        setAuthLink({ action: parsed.authAction, token: parsed.authToken });
      }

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
      } else if (parsed.activeView === 'podcasts') {
        setSelectedEpisodeId(parsed.selectedEpisodeId);
      } else if (parsed.activeView === 'calculators' && parsed.calcInitialId) {
        setBenchSeed(undefined);
        setCalcInitialId(parsed.calcInitialId);
      }

      setActiveView(parsed.activeView);
    };
    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, [chaptersList]);

  const playerTitle = useMemo(() => {
    if (!activeMovie || !fullCatalog) return '';
    const disp = fullCatalog.getMovieDisplay(
      selectedChapterId,
      activeMovie,
      langMode,
      activeMovieIdx
    );
    return langMode === 'en' ? disp.enTitle : disp.faTitle;
  }, [activeMovie, activeMovieIdx, selectedChapterId, langMode, fullCatalog]);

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
      const fac = selectedFacultyId ? getHomeFacultyLiteById(selectedFacultyId) : null;
      document.title = fac
        ? `${langMode === 'en' ? fac.titleEn : fac.titleFa} · دانشگاه عمران`
        : langMode === 'en'
          ? `${HOME_FACULTIES_LITE.length} Civil Engineering Faculties · Civil Engineering University`
          : `${HOME_FACULTIES_LITE.length} دانشکده تخصصی · دانشگاه عمران`;
    } else if (activeView === 'civil_intro') {
      document.title =
        langMode === 'en'
          ? 'Pre-Chapter 0: What Is Civil Engineering? · Civil University'
          : 'پیش‌فصل ۰: مهندسی عمران چیست؟ · دانشگاه عمران';
    } else if (activeView === 'intro') {
      document.title =
        langMode === 'en'
          ? 'Introduction · Civil Engineering University'
          : 'مقدمه مقاومت مصالح · دانشگاه عمران';
    } else if (activeView === 'calculators') {
      document.title =
        langMode === 'en'
          ? 'Engineering Calculators · Civil Engineering University'
          : 'ماشین‌حساب‌های مهندسی · دانشگاه عمران';
    } else if (activeView === 'advanced') {
      document.title =
        langMode === 'en'
          ? 'Advanced Topics · Civil Engineering University'
          : 'مباحث پیشرفته · دانشگاه عمران';
    } else if (activeView === 'animations') {
      document.title =
        langMode === 'en'
          ? '3D Animations Studio · Civil Engineering University'
          : 'استودیو انیمیشن‌های سه‌بعدی · دانشگاه عمران';
    } else if (activeView === 'assignments') {
      document.title =
        langMode === 'en'
          ? 'Exams & Assignments · Civil Engineering University'
          : 'آزمون‌ها و تکالیف · دانشگاه عمران';
    } else if (activeView === 'saved') {
      document.title =
        langMode === 'en'
          ? 'Saved Modules · Civil Engineering University'
          : 'نشان‌شده‌ها · دانشگاه عمران';
    } else if (activeView === 'journey') {
      document.title = langMode === 'en' ? 'My learning journey · Civil Engineering University' : 'مسیر یادگیری من · دانشگاه عمران';
    } else if (activeView === 'dashboard') {
      document.title =
        langMode === 'en'
          ? 'My Study Desk · Civil Engineering University'
          : 'میز مطالعهٔ من · دانشگاه عمران';
    } else if (activeView === 'podcasts') {
      document.title =
        langMode === 'en'
          ? `Podcasts (${PODCAST_TOTAL_COUNT} Episodes) · Civil Engineering University`
          : `پادکست‌های دانشگاه عمران (${PODCAST_TOTAL_COUNT.toLocaleString('fa-IR')} اپیزود)`;
    } else if (activeView === 'chapter') {
      if (fullCatalog && currentChapter) {
        document.title = `${fullCatalog.getChapterDisplay(currentChapter, langMode).primaryTitle} · دانشگاه عمران`;
      } else {
        const chLite = HOME_CHAPTERS_LITE.find((c) => c.id === selectedChapterId);
        if (chLite) {
          document.title = `${langMode === 'en' ? chLite.enShort : chLite.faShort} · دانشگاه عمران`;
        }
      }
    } else if (activeView === 'player' && playerTitle) {
      document.title = `${playerTitle} · دانشگاه عمران`;
    }

    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const canonicalUrl = canonicalizeRouteUrl(
        window.location.origin,
        window.location.pathname,
        window.location.search
      );
      const canonicalLink = document.querySelector('link[rel="canonical"]');
      if (canonicalLink) {
        canonicalLink.setAttribute('href', canonicalUrl);
      }
      let ogUrlMeta = document.querySelector('meta[property="og:url"]');
      if (!ogUrlMeta) {
        ogUrlMeta = document.createElement('meta');
        ogUrlMeta.setAttribute('property', 'og:url');
        document.head.appendChild(ogUrlMeta);
      }
      ogUrlMeta.setAttribute('content', canonicalUrl);
    }
  }, [
    langMode,
    activeView,
    currentChapter,
    playerTitle,
    selectedFacultyId,
    selectedLessonId,
    selectedChapterId,
    calcInitialId,
    activeAssignmentTab,
    fullCatalog,
  ]);

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);
  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const getChapterProgress = useCallback(
    (ch: Chapter) => {
      let done = 0;
      for (let idx = 0; idx < ch.movies.length; idx++) {
        if (completedSet.has(getModuleKey(ch.id, ch.movies[idx].file, idx))) {
          done += 1;
        }
      }
      return { done, total: ch.movies.length };
    },
    [completedSet]
  );

  const homeChapters = useMemo(() => {
    return HOME_CHAPTERS_LITE.map((ch) => {
      let done = 0;
      for (const key of ch.movieKeys) {
        if (completedSet.has(key)) done += 1;
      }
      return {
        id: ch.id,
        num: ch.num,
        faShort: ch.faShort,
        enShort: ch.enShort,
        done,
        total: ch.total,
      };
    });
  }, [completedSet]);

  const savedModules = useMemo(() => {
    if (savedSet.size === 0 || chaptersList.length === 0) return [];
    const list: { chapter: Chapter; movie: Movie; key: string; idx: number }[] = [];
    chaptersList.forEach((ch) => {
      ch.movies.forEach((m, idx) => {
        const key = getModuleKey(ch.id, m.file, idx);
        if (savedSet.has(key)) {
          list.push({ chapter: ch, movie: m, key, idx });
        }
      });
    });
    return list;
  }, [savedSet, chaptersList]);

  const toggleCompleted = useCallback((key: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCompletedIds((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  }, []);

  const toggleSaved = useCallback((key: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSavedIds((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  }, []);

  const markCompletedOnce = useCallback((key: string) => {
    setCompletedIds((prev) => (prev.includes(key) ? prev : [...prev, key]));
  }, []);

  const handleLangModeChange = useCallback((newMode: LangMode) => {
    document.cookie = `mec_lang=${newMode}; path=/; max-age=31536000`;
    setLangMode(newMode);
  }, []);

  const resetPlayerAndScroll = useCallback((nextPath: string) => {
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    pushView(nextPath);
  }, []);

  const openHome = useCallback(() => {
    setActiveView('home');
    resetPlayerAndScroll(buildCleanPath({ view: 'home' }));
  }, [resetPlayerAndScroll]);

  const openCivilIntro = useCallback(() => {
    setActiveView('civil_intro');
    resetPlayerAndScroll(buildCleanPath({ view: 'civil_intro' }));
  }, [resetPlayerAndScroll]);

  const openIntro = useCallback(() => {
    setActiveView('intro');
    resetPlayerAndScroll(buildCleanPath({ view: 'intro' }));
  }, [resetPlayerAndScroll]);

  const openChaptersOverview = useCallback(() => {
    setActiveView('chapters');
    resetPlayerAndScroll(buildCleanPath({ view: 'chapters' }));
  }, [resetPlayerAndScroll]);

  const openChapter = useCallback(
    (chId: string) => {
      setSelectedChapterId(chId);
      setActiveView('chapter');
      resetPlayerAndScroll(buildCleanPath({ view: 'chapter', chapterId: chId }));
    },
    [resetPlayerAndScroll]
  );

  const openFaculties = useCallback(
    (facId: string | null = null, lessonId: string | null = null) => {
      prefetchFacultyRoute(facId, importFacultiesPortalView);
      setSelectedFacultyId(facId);
      setSelectedLessonId(facId ? lessonId : null);
      setActiveView('faculties');
      resetPlayerAndScroll(
        buildCleanPath({ view: 'faculties', facultyId: facId, lessonId })
      );
    },
    [resetPlayerAndScroll]
  );

  const handlePrefetchFaculty = useCallback((facId: string) => {
    prefetchFullCatalog();
    prefetchFacultyRoute(facId, importFacultiesPortalView);
  }, []);

  const openAppendicesTo = useCallback(
    (tab?: AppendixTabId) => {
      if (tab) setAppendixInitialTab(tab);
      setActiveView('appendices');
      resetPlayerAndScroll(buildCleanPath({ view: 'appendices' }));
    },
    [resetPlayerAndScroll]
  );
  const openAppendices = useCallback(() => openAppendicesTo(), [openAppendicesTo]);

  const openAssignments = useCallback(
    (tab?: AssignmentTab) => {
      if (tab) setActiveAssignmentTab(tab);
      setActiveView('assignments');
      resetPlayerAndScroll(buildCleanPath({ view: 'assignments', tab }));
    },
    [resetPlayerAndScroll]
  );

  const openSaved = useCallback(() => {
    setActiveView('saved');
    resetPlayerAndScroll(buildCleanPath({ view: 'saved' }));
  }, [resetPlayerAndScroll]);

  const openJourney = useCallback(() => {
    setActiveView('journey');
    resetPlayerAndScroll(buildCleanPath({ view: 'journey' }));
  }, [resetPlayerAndScroll]);

  const openDashboard = useCallback(() => {
    setActiveView('dashboard');
    resetPlayerAndScroll(buildCleanPath({ view: 'dashboard' }));
  }, [resetPlayerAndScroll]);

  const openPodcasts = useCallback(
    (episodeId: string | null = null) => {
      setSelectedEpisodeId(episodeId);
      setActiveView('podcasts');
      resetPlayerAndScroll(buildCleanPath({ view: 'podcasts', episodeId }));
    },
    [resetPlayerAndScroll]
  );

  const openCalculatorsTo = useCallback(
    (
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
      specialMode?: SpecialStructuresModeId,
      seed?: BenchSeed
    ) => {
      setBenchSeed(seed);
      setFrameProjectId(null);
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
      resetPlayerAndScroll(buildCleanPath({ view: 'calculators', calcId }));
    },
    [resetPlayerAndScroll]
  );
  const openCalculators = useCallback(() => openCalculatorsTo(), [openCalculatorsTo]);

  const openFrame2DProject = useCallback(
    (projectId?: string) => {
      setBenchSeed(undefined);
      setCalcInitialId('frame_2d');
      setFrameProjectId(projectId ?? null);
      setActiveView('calculators');
      const basePath = buildCleanPath({ view: 'calculators', calcId: 'frame_2d' });
      const nextUrl = projectId
        ? `${basePath}?project=${encodeURIComponent(projectId)}`
        : basePath;
      resetPlayerAndScroll(nextUrl);
    },
    [resetPlayerAndScroll]
  );

  const openHomeCalculators = useCallback(
    (
      calcId?: CalculatorId,
      opts?: HomeCalculatorOptions
    ) => {
      openCalculatorsTo(
        calcId,
        undefined,
        undefined,
        opts?.geotechMode,
        undefined,
        undefined,
        undefined,
        opts?.seismicMode,
        opts?.waterMode,
        undefined,
        undefined,
        opts?.specialMode,
        opts?.seed
      );
    },
    [openCalculatorsTo]
  );

  const openAdvancedTo = useCallback(
    (topicId?: string) => {
      if (topicId) setAdvancedInitialTopicId(topicId);
      setActiveView('advanced');
      resetPlayerAndScroll(buildCleanPath({ view: 'advanced' }));
    },
    [resetPlayerAndScroll]
  );
  const openAdvanced = useCallback(() => openAdvancedTo(), [openAdvancedTo]);

  const openAnimations = useCallback(
    (scene: AnimationSceneId = 'tension_comp') => {
      setStudio3DMode('fem');
      setAnimInitialScene(scene);
      setActiveView('animations');
      resetPlayerAndScroll(buildCleanPath({ view: 'animations' }));
    },
    [resetPlayerAndScroll]
  );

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

  const openMoviePlayer = useCallback(
    (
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
      const nextPath = buildCleanPath({
        view: 'player',
        chapterId: chId,
        file: movie.file,
        idx,
      });
      pushView(nextPath);
    },
    [langMode]
  );

  const handleRemoveLessonBookmark = useCallback((lessonId: string) => {
    const next = readLessonBookmarksLite().filter((id) => id !== lessonId);
    saveValidatedJson('daneshkade_study_bookmarks_v1', next);
    saveValidatedJson(
      'daneshkade_fac04_bookmarks',
      next.filter((x) => x.startsWith('f4_'))
    );
    saveValidatedJson(
      'daneshkade_fac03_bookmarks',
      next.filter((x) => x.startsWith('f3_'))
    );
    setLessonBookmarks(next);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(HOME_STUDY_PROGRESS_EVENT));
      window.dispatchEvent(new Event('fac04-study-updated'));
      window.dispatchEvent(new Event('fac03-study-updated'));
    }
  }, []);

  const handleExportProgress = useCallback(() => {
    const parseOptionalJson = <T,>(key: string): T | undefined => {
      const raw = getSafe(key);
      if (!raw) return undefined;
      try {
        return JSON.parse(raw) as T;
      } catch {
        return undefined;
      }
    };

    const currentCompletedLessons = readCompletedLessonIdsLite();
    const currentLessonBookmarks = readLessonBookmarksLite();
    const currentLessonNotes = readLessonNotesLite();
    const currentLastLesson = readLastStudiedLessonLite();
    const mathMastery = parseOptionalJson<Record<string, unknown>>('daneshkade_math_mastery_v1');
    const readerBookmarks = parseOptionalJson<unknown[]>('omran_reader_bookmarks_v1');
    const journey = parseOptionalJson<unknown>('omran_journey_v1');
    const englishState = parseOptionalJson<unknown>('daneshkade_english_state_v1');
    const extendedStores = collectExtendedBackupStores();

    const payload = {
      schemaVersion: 2 as const,
      exportedAt: new Date().toISOString(),
      completedIds,
      savedIds,
      solvedProblems: loadValidatedStringArray('mecmovies_solved_problems_v1'),
      examHistory: loadValidatedExamHistory('mecmovies_exam_history_v1'),
      completedLessonIds: currentCompletedLessons,
      lessonBookmarks: currentLessonBookmarks,
      lessonNotes: currentLessonNotes,
      lastLesson: currentLastLesson,
      ...(mathMastery ? { mathMastery } : {}),
      ...(Array.isArray(readerBookmarks) && readerBookmarks.length > 0 ? { readerBookmarks } : {}),
      ...(journey ? { journey } : {}),
      ...(englishState ? { englishState } : {}),
      ...(extendedStores ? { extendedStores } : {}),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `daneshgahe-omran-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setImportFeedback({
      ok: true,
      fa: `پشتیبان کامل (JSON) دانلود شد: ${currentCompletedLessons.length} درس، ${completedIds.length} ماژول، ${currentLessonBookmarks.length + savedIds.length} نشانک و ${Object.keys(currentLessonNotes).length} یادداشت.`,
      en: `Full progress backup exported: ${currentCompletedLessons.length} lessons, ${completedIds.length} modules, ${currentLessonBookmarks.length + savedIds.length} bookmarks, and ${Object.keys(currentLessonNotes).length} notes.`,
    });
    notifyGlassToast(
      uiLang === 'fa' ? 'پشتیبان کامل پیشرفت ذخیره شد' : 'Full progress backup exported',
      { variant: 'success' }
    );
  }, [completedIds, savedIds, uiLang]);

  const handleImportProgressFile = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = validateProgressBackup(text);
        if (!parsed) {
          setImportFeedback({
            ok: false,
            fa: 'ساختار فایل JSON معتبر نیست (schemaVersion=1 یا 2 الزامی است).',
            en: 'Invalid progress backup JSON schema (expected schemaVersion 1 or 2).',
          });
          notifyGlassToast(
            uiLang === 'fa' ? 'فایل پشتیبان معتبر نیست' : 'Invalid backup file',
            { variant: 'error' }
          );
          return;
        }
        const journey = parsed.journey && (await import('./lib/journey/progress')).validateJourney(parsed.journey);
        if (journey) saveValidatedJson('omran_journey_v1', journey);
        setCompletedIds(parsed.completedIds);
        setSavedIds(parsed.savedIds);
        saveValidatedJson('mecmovies_solved_problems_v1', parsed.solvedProblems);
        saveValidatedJson('mecmovies_exam_history_v1', parsed.examHistory);

        if (parsed.completedLessonIds !== undefined) {
          saveValidatedJson('daneshkade_completed_lessons_v1', parsed.completedLessonIds);
          setCompletedLessonIds(parsed.completedLessonIds);
        }
        if (parsed.lessonBookmarks !== undefined) {
          saveValidatedJson('daneshkade_study_bookmarks_v1', parsed.lessonBookmarks);
          saveValidatedJson(
            'daneshkade_fac04_bookmarks',
            parsed.lessonBookmarks.filter((x) => x.startsWith('f4_'))
          );
          saveValidatedJson(
            'daneshkade_fac03_bookmarks',
            parsed.lessonBookmarks.filter((x) => x.startsWith('f3_'))
          );
          setLessonBookmarks(parsed.lessonBookmarks);
        }
        if (parsed.lessonNotes !== undefined) {
          saveValidatedJson('daneshkade_study_notes_v1', parsed.lessonNotes);
          const fac04Only: Record<string, string> = {};
          const fac03Only: Record<string, string> = {};
          for (const [k, v] of Object.entries(parsed.lessonNotes)) {
            if (k.startsWith('f4_')) fac04Only[k] = v;
            if (k.startsWith('f3_')) fac03Only[k] = v;
          }
          saveValidatedJson('daneshkade_fac04_notes', fac04Only);
          saveValidatedJson('daneshkade_fac03_notes', fac03Only);
          setLessonNotes(parsed.lessonNotes);
        }
        if (parsed.lastLesson) {
          saveValidatedJson('daneshkade_last_lesson_v1', parsed.lastLesson);
        }
        if (parsed.mathMastery) {
          saveValidatedJson('daneshkade_math_mastery_v1', parsed.mathMastery);
        }
        if (parsed.readerBookmarks) {
          saveValidatedJson('omran_reader_bookmarks_v1', parsed.readerBookmarks);
        }
        if (parsed.englishState) {
          saveValidatedJson('daneshkade_english_state_v1', parsed.englishState);
        }
        if (parsed.extendedStores) {
          restoreExtendedBackupStores(parsed.extendedStores);
        }
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event(HOME_STUDY_PROGRESS_EVENT));
          window.dispatchEvent(new Event('fac04-study-updated'));
          window.dispatchEvent(new Event('fac03-study-updated'));
          window.dispatchEvent(new Event('daneshkade-fac10-updated'));
        }

        const restoredLessonsCount = parsed.completedLessonIds?.length ?? completedLessonIds.length;
        const restoredBookmarksCount =
          parsed.savedIds.length + (parsed.lessonBookmarks?.length ?? lessonBookmarks.length);
        const restoredNotesCount = parsed.lessonNotes
          ? Object.keys(parsed.lessonNotes).length
          : Object.keys(lessonNotes).length;

        setImportFeedback({
          ok: true,
          fa: `بازیابی انجام شد: ${restoredLessonsCount} درس، ${parsed.completedIds.length} ماژول، ${restoredBookmarksCount} نشانک، ${restoredNotesCount} یادداشت و ${parsed.examHistory.length} سابقه آزمون.`,
          en: `Restored ${restoredLessonsCount} lessons, ${parsed.completedIds.length} modules, ${restoredBookmarksCount} bookmarks, ${restoredNotesCount} notes, and ${parsed.examHistory.length} exam records.`,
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
    },
    [completedLessonIds.length, lessonBookmarks.length, lessonNotes, uiLang]
  );

  const viewLoadingFallback = (
    <div className="uni-panel p-10 text-center space-y-2 animate-pulse">
      <div className="text-sm font-semibold text-[#173B59] dark:text-[#E6EDF3]">
        {uiLang === 'fa' ? 'در حال بارگذاری ماژول تعاملی...' : 'Loading interactive module...'}
      </div>
    </div>
  );

  // PLAYER VIEW (100% Native Interactive Bilingual Engine)
  if (activeView === 'player') {
    if (!activeMovie || !fullCatalog || !currentChapter) {
      return (
        <div className="min-h-screen p-8 bg-slate-50 dark:bg-[#0B1316]">
          {viewLoadingFallback}
        </div>
      );
    }
    const activeKey = getModuleKey(selectedChapterId, activeMovie.file, activeMovieIdx);
    const disp = fullCatalog.getMovieDisplay(
      selectedChapterId,
      activeMovie,
      langMode,
      activeMovieIdx
    );
    const chDisp = fullCatalog.getChapterDisplay(currentChapter, langMode);
    const currentIdx =
      typeof activeMovieIdx === 'number'
        ? activeMovieIdx
        : currentChapter.movies.findIndex((m) => m.file === activeMovie.file);
    const hasPrev = currentIdx > 0;
    const hasNext = currentIdx >= 0 && currentIdx < currentChapter.movies.length - 1;
    const playerOwnerFacId = fullCatalog.getOwnerFacultyForChapter(selectedChapterId);
    const playerOwnerFac = fullCatalog.getFacultyById(playerOwnerFacId);

    return (
      <FormulaIntelligenceProvider
        langMode={langMode}
        activeView="player"
        activeFacultyId={playerOwnerFacId}
        activeLessonId={selectedChapterId}
      >
        <ErrorBoundary langMode={langMode} onReset={() => openChapter(selectedChapterId)}>
          <Suspense
            fallback={
              <div className="min-h-screen p-8 bg-slate-50 dark:bg-[#0B1316]">
                {viewLoadingFallback}
              </div>
            }
          >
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
              onOpenFaculty={
                playerOwnerFac ? () => openFaculties(playerOwnerFac.id) : undefined
              }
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
                    ? `اتمام و فصل بعدی: ${fullCatalog.getChapterDisplay(nextChapter, langMode).faShort}`
                    : `Next Chapter: ${fullCatalog.getChapterDisplay(nextChapter, langMode).enShort}`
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
    );
  }

  // MAIN BILINGUAL UNIVERSITY SHELL
  return (
    <AcademicReaderProvider siteLangMode={langMode}>
      <FormulaIntelligenceProvider
        langMode={langMode}
        activeView={activeView}
        activeFacultyId={
          activeView === 'chapter'
            ? ownerFacultyId
            : activeView === 'faculties'
              ? (selectedFacultyId ?? undefined)
              : undefined
        }
        activeLessonId={
          activeView === 'chapter'
            ? selectedChapterId
            : activeView === 'faculties'
              ? (selectedLessonId ?? undefined)
              : undefined
        }
      >
        <ReaderRouteGuard activeView={activeView} />
        <AcademicReaderToolbarGate />
        <div
          data-reader-shell="true"
          className="min-h-screen flex flex-col bg-[#F4F6F8] dark:bg-[#0B1722] text-[#1A242D] dark:text-[#E6EDF3] transition-colors duration-200"
        >
            <a
              href="#main-content"
              onClick={(e) => {
                e.preventDefault();
                const mainEl = document.getElementById('main-content');
                if (mainEl) {
                  mainEl.focus({ preventScroll: false });
                  mainEl.scrollIntoView({ behavior: 'auto', block: 'start' });
                }
              }}
              className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-50 focus:rounded-full focus:bg-[#0066D6] focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-[#0066D6]"
            >
              {uiLang === 'fa' ? 'پرش به محتوای اصلی' : 'Skip to main content'}
            </a>
            {activeView !== 'journey' && <AppHeader
              activeView={activeView}
              langMode={langMode}
              uiLang={uiLang}
              theme={theme}
              completedTotal={completedIds.length + completedLessonIds.length}
              savedCount={savedIds.length + lessonBookmarks.length}
              onLangModeChange={handleLangModeChange}
              onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              onOpenSearch={() => {
                setIsMobileNavOpen(false);
                setIsSearchOpen(true);
              }}
              onOpenHome={openHome}
              onOpenFaculties={openFaculties}
              onOpenCalculators={openCalculators}
              onOpenAnimations={openAnimations}
              onOpenCivilIntro={openCivilIntro}
              onOpenAppendices={openAppendices}
              onOpenAssignments={openAssignments}
              onOpenAdvanced={openAdvanced}
              onOpenSaved={openSaved}
              onOpenDashboard={openDashboard}
              onOpenJourney={openJourney}
              onOpenPodcasts={openPodcasts}
            />}

            <div
              data-reader-stage="true"
              className={activeView === 'journey' ? 'journey-shell' : `flex-1 ${
                activeView === 'calculators'
                  ? 'max-w-[1680px]'
                  : activeView === 'animations'
                    ? 'max-w-[1520px]'
                    : 'max-w-[1320px]'
              } w-full mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-10`}
            >
              <main id="main-content" tabIndex={-1} className="flex-1 min-w-0 scroll-mt-24 focus:outline-none">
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

                {routeNotice && (
                  <div
                    role="status"
                    data-testid="route-not-found-notice"
                    className="mb-4 rounded-xl border border-[#173B59]/20 dark:border-white/20 bg-[#E5F2FF] dark:bg-[#173B59]/40 px-4 py-3 text-sm text-[#0F273B] dark:text-[#EDF4FA] flex flex-wrap items-center gap-3"
                  >
                    <span className="font-semibold">
                      {t(
                        'این نشانی پیدا نشد؛ شاید لینک اشتباه یا قدیمی باشد.',
                        'That address was not found; the link may be wrong or outdated.'
                      )}
                    </span>
                    <span className="inline-flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => { setRouteNotice(false); openCivilIntro(); }}
                        className="min-h-[40px] px-3.5 rounded-lg bg-[#0066D6] hover:bg-[#0055B3] text-white text-sm font-bold transition-colors cursor-pointer"
                      >
                        {t('از صفر شروع کن', 'Start from zero')}
                      </button>
                      <button
                        type="button"
                        onClick={() => { setRouteNotice(false); openFaculties(null); }}
                        className="min-h-[40px] px-3.5 rounded-lg border border-[#173B59]/25 dark:border-white/25 text-sm font-semibold transition-colors cursor-pointer"
                      >
                        {t('همهٔ دانشکده‌ها', 'All faculties')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setRouteNotice(false)}
                        className="min-h-[40px] px-3 rounded-lg text-sm font-semibold transition-colors cursor-pointer"
                      >
                        {t('بستن', 'Dismiss')}
                      </button>
                    </span>
                  </div>
                )}

                {authLink && (
                  <Suspense fallback={null}>
                    <AuthModal
                      isOpen
                      langMode={langMode}
                      initialTab={authLink.action}
                      initialToken={authLink.token}
                      onClose={() => setAuthLink(null)}
                    />
                  </Suspense>
                )}

                <ErrorBoundary
                  langMode={langMode}
                  resetKey={`${activeView}:${selectedFacultyId ?? ''}:${selectedLessonId ?? ''}:${selectedChapterId}:${calcInitialId}`}
                  onReset={openHome}
                >
                  <Suspense fallback={viewLoadingFallback}>
                    {activeView === 'home' && (
                      <div key="home">
                        <UniversityHomeView
                          onOpenJourney={openJourney}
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
                      </div>
                    )}

                    {activeView === 'chapters' &&
                      (fullCatalog ? (
                        <ChaptersDirectoryView
                          chapters={fullCatalog.chapters}
                          langMode={langMode}
                          uiLang={uiLang}
                          getChapterProgress={getChapterProgress}
                          onOpenHome={openHome}
                          onOpenFaculties={openFaculties}
                          onOpenIntro={openIntro}
                          onOpenChapter={openChapter}
                        />
                      ) : (
                        viewLoadingFallback
                      ))}

                    {activeView === 'chapter' &&
                      (fullCatalog && currentChapter && ownerFaculty ? (
                        <ChapterStudioView
                          key={currentChapter.id}
                          chapters={fullCatalog.chapters}
                          currentChapter={currentChapter}
                          prevChapter={prevChapter}
                          nextChapter={nextChapter}
                          ownerFaculty={ownerFaculty}
                          ownerFacultyNodes={ownerFacultyNodes}
                          langMode={langMode}
                          uiLang={uiLang}
                          isRtl={isRtl}
                          completedIds={completedIds}
                          completedLessonIds={completedLessonIds}
                          completedSet={completedSet}
                          savedSet={savedSet}
                          chapterModuleKeysMap={chapterModuleKeysMap}
                          getChapterProgress={getChapterProgress}
                          onOpenHome={openHome}
                          onOpenIntro={openIntro}
                          onOpenChapter={openChapter}
                          onOpenFaculties={openFaculties}
                          onOpenAdvancedTo={openAdvancedTo}
                          onOpenMoviePlayer={openMoviePlayer}
                          onToggleCompleted={toggleCompleted}
                          onToggleSaved={toggleSaved}
                        />
                      ) : (
                        viewLoadingFallback
                      ))}

                    {activeView === 'intro' && (
                      <div key="intro" className="uni-view-enter">
                        <MechanicsIntroView
                          langMode={langMode}
                          onOpenChapter={openChapter}
                          onOpenChapters={openChaptersOverview}
                          onOpenFaculty1={() => openFaculties('fac01')}
                          onBackHome={openHome}
                        />
                      </div>
                    )}

                    {activeView === 'appendices' && (
                      <div key="appendices" className="uni-view-enter space-y-5">
                        <div className="uni-panel px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
                          <div className="text-xs text-[#647783] dark:text-[#94A8B6] flex items-center gap-2">
                            <button
                              type="button"
                              onClick={openHome}
                              className="hover:text-[#173B59] dark:hover:text-white cursor-pointer"
                            >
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
                            className="bg-[#0066D6] hover:bg-[#0055B3] text-white dark:bg-[#0062CC] dark:hover:bg-[#0052AD] dark:text-white font-bold"
                          >
                            {t('آزمون از فرمول‌های ضمائم ←', 'Test Yourself on Appendices →')}
                          </UniversityGlassButton>
                        </div>

                        <AppendicesReference
                          key={`app-${appendixInitialTab}`}
                          langMode={langMode}
                          initialTab={appendixInitialTab}
                        />
                      </div>
                    )}

                    {activeView === 'civil_intro' && (
                      <div key="civil-intro" className="uni-view-enter">
                        <CivilIntroView
                          langMode={langMode}
                          onBackHome={openHome}
                          onOpenFaculty={(facId) => openFaculties(facId)}
                          onOpenFacultyLesson={(facId, lessonId) => openFaculties(facId, lessonId)}
                          onOpenJourney={openJourney}
                          onOpenMechanicsIntro={openIntro}
                        />
                      </div>
                    )}

                    {activeView === 'faculties' && (
                      <div
                        key={`faculties-${selectedFacultyId || 'all'}-${selectedLessonId || 'list'}`}
                        className="uni-view-enter"
                      >
                        <FacultiesPortalView
                          getMechanicsModules={fullCatalog ? (id) =>
                            (fullCatalog.chapters.find(c => c.id === id)?.movies ?? []).map((movie, i) => {
                              const label = fullCatalog.getMovieDisplay(id, movie, langMode, i);
                              return {
                                key: getModuleKey(id, movie.file, i),
                                title: langMode === 'en' ? label.enTitle : label.faTitle,
                                play: () => openMoviePlayer(id, movie, i),
                              };
                            }) : undefined}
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
                      </div>
                    )}

                    {activeView === 'calculators' && (
                      <div key="calculators" className="uni-view-enter">
                        <EngineeringCalculatorsView
                          key={`calc-${calcInitialId}-${frameProjectId || 'none'}-${staticsInitialMode || 'default'}-${structuralInitialMode || 'default'}-${geotechInitialMode || 'default'}-${highwayInitialMode || 'default'}-${concreteInitialMode || 'default'}-${steelInitialMode || 'default'}-${seismicInitialMode || 'default'}-${waterInitialMode || 'default'}-${surveyingInitialMode || 'default'}-${constructionInitialMode || 'default'}-${specialInitialMode || 'default'}`}
                          langMode={langMode}
                          initialCalcId={calcInitialId}
                          initialBenchSeed={benchSeed}
                          initialFrameProjectId={frameProjectId}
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
                      </div>
                    )}

                    {activeView === 'advanced' && (
                      <div key="advanced" className="uni-view-enter">
                        <AdvancedTopicsView
                          key={`adv-${advancedInitialTopicId}`}
                          langMode={langMode}
                          theme={theme}
                          initialTopicId={advancedInitialTopicId}
                        />
                      </div>
                    )}

                    {activeView === 'animations' && (
                      <AnimationsStudioView
                        langMode={langMode}
                        uiLang={uiLang}
                        theme={theme}
                        studio3DMode={studio3DMode}
                        animInitialScene={animInitialScene}
                        onChangeMode={setStudio3DMode}
                        onOpenHome={openHome}
                        onOpenFaculties={openFaculties}
                        onOpenCalculator={(calcId) => openCalculatorsTo(calcId)}
                      />
                    )}

                    {activeView === 'assignments' &&
                      (fullCatalog ? (
                        <div key="assignments" className="uni-view-enter">
                          <NativeAssignmentsView
                            chapters={fullCatalog.chapters}
                            langMode={langMode}
                            theme={theme}
                            completedIds={completedIds}
                            activeTab={activeAssignmentTab}
                            onChangeTab={setActiveAssignmentTab}
                            onOpenModule={(chId, movie, idx, scene) =>
                              openMoviePlayer(chId, movie, idx, scene)
                            }
                            onOpenChapter={(chId) => openChapter(chId)}
                            onBackHome={openHome}
                          />
                        </div>
                      ) : (
                        viewLoadingFallback
                      ))}

                    {activeView === 'saved' &&
                      (fullCatalog ? (
                        <SavedLibraryView
                          langMode={langMode}
                          uiLang={uiLang}
                          savedModules={savedModules}
                          lessonBookmarks={lessonBookmarks}
                          lessonNotes={lessonNotes}
                          completedLessonsCount={completedLessonIds.length}
                          completedModulesCount={completedIds.length}
                          importFeedback={importFeedback}
                          onOpenHome={openHome}
                          onOpenFaculties={openFaculties}
                          onOpenChaptersOverview={openChaptersOverview}
                          onExportProgress={handleExportProgress}
                          onImportProgressFile={handleImportProgressFile}
                          onOpenMoviePlayer={openMoviePlayer}
                          onRemoveSaved={(key) => toggleSaved(key)}
                          onRemoveLessonBookmark={handleRemoveLessonBookmark}
                        />
                      ) : (
                        viewLoadingFallback
                      ))}
                    {activeView === 'journey' && <JourneyView langMode={langMode} theme={theme}
                      onToggleTheme={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
                      onLangModeChange={handleLangModeChange}
                      onHome={openHome}
                      onAccount={openDashboard}
                      onOpenFaculties={() => openFaculties(null)}
                      onOpenCalculators={openCalculators}
                      onOpenPodcasts={openPodcasts}
                      onOpenInFrame2D={(frame) =>
                        openCalculatorsTo(
                          'frame_2d',
                          undefined,
                          undefined,
                          undefined,
                          undefined,
                          undefined,
                          undefined,
                          undefined,
                          undefined,
                          undefined,
                          undefined,
                          undefined,
                          { frame }
                        )
                      } />}
                    {activeView === 'dashboard' && (
                      <div key="dashboard">
                        <StudyDeskDashboardView
                          langMode={langMode}
                          theme={theme}
                          onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
                          onSetTheme={setTheme}
                          onLangModeChange={handleLangModeChange}
                          onExportLocalBackup={handleExportProgress}
                          onOpenHome={openHome}
                          onOpenFaculties={openFaculties}
                          onOpenSaved={openSaved}
                          onOpenCivilIntro={openCivilIntro}
                          onOpenJourney={openJourney}
                          onOpenFocus={() => {
                            openJourney();
                            window.history.replaceState({ ...window.history.state, journeyPage: 'focus' }, '');
                          }}
                          onOpenFrame2DProject={openFrame2DProject}
                        />
                      </div>
                    )}
                    {activeView === 'podcasts' && (
                      <div key="podcasts" className="uni-view-enter">
                        <PodcastsHubView
                          langMode={langMode}
                          initialEpisodeId={selectedEpisodeId}
                          onOpenLesson={(facId, lessonId) => openFaculties(facId, lessonId)}
                          onOpenFaculties={openFaculties}
                        />
                      </div>
                    )}
                  </Suspense>
                </ErrorBoundary>
              </main>
            </div>

            {activeView !== 'journey' && <>
            <div data-reader-chrome="hide" className="hidden md:block">
              <UniversityFooter
                langMode={langMode}
                theme={theme}
                activeView={activeView}
                completedCount={completedIds.length + completedLessonIds.length}
                savedCount={savedIds.length + lessonBookmarks.length}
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
                onOpenJourney={openJourney}
                onOpenPodcasts={openPodcasts}
              />
            </div>

            <MobileNavDock
              activeView={activeView}
              langMode={langMode}
              uiLang={uiLang}
              isOpen={isMobileNavOpen}
              completedLessonsCount={completedLessonIds.length}
              completedModulesCount={completedIds.length}
              savedCount={savedIds.length + lessonBookmarks.length}
              onToggleOpen={() => setIsMobileNavOpen((prev) => !prev)}
              onClose={() => setIsMobileNavOpen(false)}
              onLangModeChange={handleLangModeChange}
              onOpenHome={openHome}
              onOpenFaculties={openFaculties}
              onOpenCalculators={openCalculators}
              onOpenCivilIntro={openCivilIntro}
              onOpenAnimations={openAnimations}
              onOpenAssignments={openAssignments}
              onOpenAppendices={openAppendices}
              onOpenAdvanced={openAdvanced}
              onOpenSaved={openSaved}
              onOpenDashboard={openDashboard}
              onOpenJourney={openJourney}
              onOpenPodcasts={openPodcasts}
              onExportProgress={handleExportProgress}
            />
            </>}

            {isSearchOpen && fullCatalog && (
              <Suspense fallback={null}>
                <GlobalSearchModal
                  langMode={langMode}
                  chapters={fullCatalog.chapters}
                  onClose={() => setIsSearchOpen(false)}
                  onSelectFaculty={openFaculties}
                  onSelectCalculator={(calcId) => openCalculatorsTo(calcId)}
                  onOpenMoviePlayer={openMoviePlayer}
                />
              </Suspense>
            )}

            <UniversityGlassToaster uiLang={uiLang} />
            <PWAInstallGuideDialog langMode={langMode} />
            <OfflineIndicator langMode={langMode} />
            <PWAUpdateBanner langMode={langMode} />
          </div>
      </FormulaIntelligenceProvider>
    </AcademicReaderProvider>
  );
}

export default function App() {
  return (
    <AccountSessionProvider>
      <CloudAuthProvider>
        <NotificationCenterProvider>
          <PWAProvider>
            <AppShell />
          </PWAProvider>
        </NotificationCenterProvider>
      </CloudAuthProvider>
    </AccountSessionProvider>
  );
}
