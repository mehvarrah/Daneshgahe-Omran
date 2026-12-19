import { SoilLabLauncher } from './soil-lab/SoilLabLauncher';
import React, { Suspense, memo, useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Cpu,
  ExternalLink,
  GraduationCap,
  Layers,
  Lightbulb,
  Link2,
  Menu,
  Play,
  Search,
  Sparkles,
  TableProperties,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { RichMathText, TextbookMath } from './TextbookMath';
import { lazyWithRetry } from '../platform/lazy_import';
const UniversityLessonView = lazyWithRetry(() =>
  import('./UniversityLessonView').then((m) => ({ default: m.UniversityLessonView }))
);
const StaticsMechanicsCoreHub = lazyWithRetry(() =>
  import('./StaticsMechanicsCoreHub').then((m) => ({ default: m.StaticsMechanicsCoreHub }))
);
const HighwayCoreHub = lazyWithRetry(() =>
  import('./HighwayCoreHub').then((m) => ({ default: m.HighwayCoreHub }))
);
const GeotechCoreHub = lazyWithRetry(() =>
  import('./GeotechCoreHub').then((m) => ({ default: m.GeotechCoreHub }))
);
const StructuralCoreHub = lazyWithRetry(() =>
  import('./StructuralCoreHub').then((m) => ({ default: m.StructuralCoreHub }))
);
const ConcreteCoreHub = lazyWithRetry(() =>
  import('./ConcreteCoreHub').then((m) => ({ default: m.ConcreteCoreHub }))
);
const SteelCoreHub = lazyWithRetry(() =>
  import('./SteelCoreHub').then((m) => ({ default: m.SteelCoreHub }))
);
const SeismicCoreHub = lazyWithRetry(() =>
  import('./SeismicCoreHub').then((m) => ({ default: m.SeismicCoreHub }))
);
const WaterCoreHub = lazyWithRetry(() =>
  import('./WaterCoreHub').then((m) => ({ default: m.WaterCoreHub }))
);
const MathCoreHub = lazyWithRetry(() =>
  import('./MathCoreHub').then((m) => ({ default: m.MathCoreHub }))
);
const ConstructionCoreHub = lazyWithRetry(() =>
  import('./ConstructionCoreHub').then((m) => ({ default: m.ConstructionCoreHub }))
);
import type { EnglishExternalNavRequest, EnglishHubTab } from './EnglishCoreHub';
const EnglishCoreHub = lazyWithRetry(() =>
  import('./EnglishCoreHub').then((m) => ({ default: m.EnglishCoreHub }))
);
import { FacultySidebarNav } from './FacultySidebarNav';
import { UniversityGlassButton, UniversityGlassTabs } from './university-glass';
import { ReaderModeToggleButton } from './reader/ReaderModeToggleButton';
import {
  FacultyCardHoverChrome,
  FacultyEmblemBadge,
  handleIosCardPointerMove,
} from './FacultyEmblem';
import {
  getBalancedMd2Lg3Span,
  getBalancedMd2Xl3Span,
  getBalancedSm2Lg3Span,
} from './UniversityUiPrimitives';
import {
  STUDY_PROGRESS_EVENT,
  buildFacultyCurriculum,
  getFac13CompletedTargetIds,
  readCompletedLessonIds,
  readLastStudiedLesson,
  resolveFac13ActiveNodeKey,
  type FacultyCurriculumNode,
} from '../lib/study_progress';
import { readEnglishLearnerState } from '../lib/english/english_progress';
import { FACULTY_FOUNDATIONS } from '../data/faculty_foundations';
import {
  prefetchFacultyLessons,
  useFacultyLessons,
} from '../lib/faculty_lessons_loader';
import type { StandardUniversityLesson } from '../data/university_lessons_types';
import {
  UNIVERSITY_FACULTIES,
  getFacultyById,
  getFacultyStats,
  type FacultyAssetLink,
  type FacultyAssetTarget,
  type FacultyReadiness,
} from '../data/university_faculties';
import {
  FACULTY_CURRICULUM_GRAPH,
  getNextFaculties,
} from '../data/curriculum_graph';

interface FacultiesPortalViewProps {
  langMode: LangMode;
  selectedFacultyId: string | null;
  selectedLessonId?: string | null;
  onSelectFaculty: (id: string | null, lessonId?: string | null) => void;
  onNavigateAsset: (target: FacultyAssetTarget) => void;
  onOpenAllChapters: () => void;
  onOpenCivilIntro?: () => void;
  onOpenMechanicsIntro?: () => void;
  completedModuleKeys?: string[];
  chapterModuleKeysMap?: Record<string, string[]>;
  onOpenChapter?: (chapterId: string) => void;
  onOpenAdvancedTopic?: (topicId: string) => void;
  onOpenHome?: () => void;
}

function assetIcon(target: FacultyAssetTarget) {
  switch (target.kind) {
    case 'calculator':
      return <Calculator className="w-4 h-4 text-[#007AFF] shrink-0" />;
    case 'advanced':
      return <Sparkles className="w-4 h-4 text-[#007AFF] shrink-0" />;
    case 'appendix':
      return <TableProperties className="w-4 h-4 text-[#173B59] dark:text-[#7DB4DD] shrink-0" />;
    case 'animation':
      return <Cpu className="w-4 h-4 text-[#007AFF] shrink-0" />;
    case 'assignments':
      return <CheckCircle2 className="w-4 h-4 text-[#173B59] dark:text-[#7DB4DD] shrink-0" />;
    case 'english_lab':
      return <Sparkles className="w-4 h-4 text-[#007AFF] shrink-0" />;
    default:
      return <BookOpen className="w-4 h-4 text-[#173B59] dark:text-[#7DB4DD] shrink-0" />;
  }
}

const CALC_BADGE_LABELS: Record<string, { fa: string; en: string }> = {
  statics_lab: { fa: 'آزمایشگاه استاتیک', en: 'Statics Lab' },
  structural_lab: { fa: 'آزمایشگاه تحلیل سازه', en: 'Structural Lab' },
  geotech_lab: { fa: 'آزمایشگاه مکانیک خاک', en: 'Geotech Lab' },
  highway_lab: { fa: 'آزمایشگاه راهسازی', en: 'Highway Lab' },
  concrete_lab: { fa: 'آزمایشگاه بتن', en: 'Concrete Lab' },
  steel_lab: { fa: 'آزمایشگاه فولاد', en: 'Steel Lab' },
  seismic_lab: { fa: 'آزمایشگاه زلزله', en: 'Seismic Lab' },
  water_env_lab: { fa: 'آزمایشگاه آب و محیط‌زیست', en: 'Water & Env Lab' },
  surveying_lab: { fa: 'آزمایشگاه نقشه‌برداری', en: 'Surveying Lab' },
  construction_lab: { fa: 'آزمایشگاه مدیریت ساخت', en: 'Construction Lab' },
  special_structures_lab: { fa: 'آزمایشگاه سازه‌های خاص', en: 'Special Structures Lab' },
  frame_2d: { fa: 'تحلیلگر قاب FEM', en: '2D Frame FEM' },
  chopra_dynamics: { fa: 'استودیو دینامیک چوپرا', en: 'Chopra Dynamics' },
  stress_transform: { fa: 'دایره مور و تنش', en: 'Mohr & Stress' },
  pressure_vessel: { fa: 'مخازن تحت فشار', en: 'Pressure Vessel' },
  column_buckling: { fa: 'کمانش ستون', en: 'Column Buckling' },
  axial_stress: { fa: 'تنش محوری و برشی', en: 'Axial & Shear' },
  beam_deflection: { fa: 'خیز تیرها', en: 'Beam Deflection' },
  bending_stress: { fa: 'تنش خمشی', en: 'Bending Stress' },
  torsion_shaft: { fa: 'پیچش شفت', en: 'Torsion Solver' },
  section_props: { fa: 'خواص مقطع', en: 'Section Props' },
};

function formatAssetBadge(asset: FacultyAssetLink, uiLang: 'fa' | 'en'): string {
  const { target } = asset;
  switch (target.kind) {
    case 'calculator': {
      const mapped = CALC_BADGE_LABELS[target.calcId];
      if (mapped) return uiLang === 'fa' ? mapped.fa : mapped.en;
      return uiLang === 'fa' ? 'ماشین‌حساب مهندسی' : 'SI Solver';
    }
    case 'chapter': {
      const chMatch = target.chapterId.match(/^ch(\d+)$/);
      if (chMatch) {
        const num = Number(chMatch[1]);
        return uiLang === 'fa' ? `فصل ${num}` : `Ch. ${num}`;
      }
      return uiLang === 'fa' ? 'فصل درسی' : 'Chapter';
    }
    case 'animation':
      return uiLang === 'fa' ? 'استودیو ۳بعدی' : '3D Studio';
    case 'appendix':
      return uiLang === 'fa' ? 'جداول و ضمائم' : 'Reference Tables';
    case 'advanced':
      return uiLang === 'fa' ? 'مبحث تکمیلی' : 'Advanced Topic';
    case 'assignments':
      return uiLang === 'fa' ? 'تمرین و آزمون' : 'Practice & Exams';
    case 'english_lab':
      return asset.badge;
    default:
      return asset.badge;
  }
}

// Per-faculty lesson maps are loaded on demand via useFacultyLessons() in ../lib/faculty_lessons_loader.ts.

const FAC13_SUBTOPIC_ROUTE_MAP: Record<
  string,
  { tab: EnglishHubTab; lessonId?: string; actionFa: string; actionEn: string }
> = {
  eng_gen_pre_a1_a2: {
    tab: 'general_lessons',
    lessonId: 'eng_g_pre_a1_01',
    actionFa: 'ورود به درس پایه (Pre-A1–A2)',
    actionEn: 'Open Pre-A1–A2 Lesson',
  },
  eng_gen_b1_b2: {
    tab: 'general_lessons',
    lessonId: 'eng_g_b1_01',
    actionFa: 'ورود به درس میانه (B1–B2)',
    actionEn: 'Open B1–B2 Lesson',
  },
  eng_gen_c1_c2: {
    tab: 'general_lessons',
    lessonId: 'eng_g_c1_01',
    actionFa: 'ورود به درس پیشرفته (C1–C2)',
    actionEn: 'Open C1–C2 Lesson',
  },
  eng_esp_structural: {
    tab: 'esp_civil',
    lessonId: 'eng_esp_str_01',
    actionFa: 'ورود به تخصصی سازه و زلزله',
    actionEn: 'Open Structural ESP',
  },
  eng_esp_geotech: {
    tab: 'esp_civil',
    lessonId: 'eng_esp_geo_01',
    actionFa: 'ورود به تخصصی ژئوتکنیک',
    actionEn: 'Open Geotechnical ESP',
  },
  eng_esp_water_env: {
    tab: 'esp_civil',
    lessonId: 'eng_esp_hyd_01',
    actionFa: 'ورود به تخصصی آب و محیط زیست',
    actionEn: 'Open Water & Env. ESP',
  },
  eng_esp_transport_cem: {
    tab: 'esp_civil',
    lessonId: 'eng_esp_trn_01',
    actionFa: 'ورود به تخصصی حمل‌ونقل و ساخت',
    actionEn: 'Open Transport & CEM ESP',
  },
  eng_esp_math_tech: {
    tab: 'esp_civil',
    lessonId: 'eng_esp_mth_01',
    actionFa: 'ورود به زبان ریاضیات مهندسی',
    actionEn: 'Open Eng. Math ESP',
  },
  eng_msc_1264: {
    tab: 'msc_1264',
    actionFa: 'ورود به استودیوی ارشد ۱۲۶۴',
    actionEn: 'Open M.Sc. 1264 Studio',
  },
};

export const FacultiesPortalView: React.FC<FacultiesPortalViewProps> = memo(({
  langMode,
  selectedFacultyId,
  selectedLessonId = null,
  onSelectFaculty,
  onNavigateAsset,
  onOpenAllChapters,
  onOpenCivilIntro,
  onOpenMechanicsIntro,
  completedModuleKeys = [],
  chapterModuleKeysMap = {},
  onOpenChapter,
  onOpenAdvancedTopic,
  onOpenHome,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const [query, setQuery] = useState<string>('');
  const deferredQuery = useDeferredValue(query);
  const [readinessFilter, setReadinessFilter] = useState<'all' | FacultyReadiness>('all');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileOutlineOpen, setMobileOutlineOpen] = useState<boolean>(false);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() => readCompletedLessonIds());
  const [fac13CompletedIds, setFac13CompletedIds] = useState<string[]>(() =>
    getFac13CompletedTargetIds(readEnglishLearnerState())
  );
  const [lastStudied, setLastStudied] = useState<{ facultyId: string; lessonId: string } | null>(() =>
    readLastStudiedLesson()
  );
  const [englishNavRequest, setEnglishNavRequest] = useState<EnglishExternalNavRequest | null>(null);
  const [fac13ActiveNodeKey, setFac13ActiveNodeKey] = useState<string>('overview');
  const [jumpSection, setJumpSection] = useState<
    'faculty-textbook-section' | 'faculty-syllabus-section' | 'faculty-tools-section'
  >('faculty-textbook-section');

  const openFac13Tab = useCallback((tab: EnglishHubTab, lessonId?: string) => {
    setEnglishNavRequest((prev) => ({
      tab,
      lessonId,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
    setFac13ActiveNodeKey(
      resolveFac13ActiveNodeKey(
        tab,
        tab === 'general_lessons' ? lessonId ?? null : null,
        tab === 'esp_civil' ? lessonId ?? null : null
      )
    );
    if (typeof window !== 'undefined') {
      const targetEl = document.getElementById('english-core-hub-workspace');
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, []);

  const handleEnglishNavChange = useCallback(
    (nav: { tab: EnglishHubTab; generalLessonId: string | null; espLessonId: string | null }) => {
      setFac13ActiveNodeKey(
        resolveFac13ActiveNodeKey(nav.tab, nav.generalLessonId, nav.espLessonId)
      );
    },
    []
  );

  const openFac13Subtopic = (subtopicId: string) => {
    const route = FAC13_SUBTOPIC_ROUTE_MAP[subtopicId];
    if (!route) return;
    openFac13Tab(route.tab, route.lessonId);
  };

  useEffect(() => {
    const sync = () => {
      setCompletedLessonIds(readCompletedLessonIds());
      setFac13CompletedIds(getFac13CompletedTargetIds(readEnglishLearnerState()));
      setLastStudied(readLastStudiedLesson());
    };
    sync();
    if (typeof window !== 'undefined') {
      window.addEventListener(STUDY_PROGRESS_EVENT, sync);
      return () => window.removeEventListener(STUDY_PROGRESS_EVENT, sync);
    }
    return undefined;
  }, [selectedFacultyId, selectedLessonId]);

  useEffect(() => {
    if (selectedFacultyId !== 'fac13') {
      setFac13ActiveNodeKey('overview');
    }
  }, [selectedFacultyId]);

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const stats = useMemo(() => getFacultyStats(), []);

  const filteredFaculties = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return UNIVERSITY_FACULTIES.filter((fac) => {
      if (readinessFilter !== 'all' && fac.readiness !== readinessFilter) return false;
      if (!q) return true;
      if (
        fac.titleFa.toLowerCase().includes(q) ||
        fac.titleEn.toLowerCase().includes(q) ||
        fac.code.toLowerCase().includes(q) ||
        fac.summaryFa.toLowerCase().includes(q)
      ) {
        return true;
      }
      return fac.subtopics.some(
        (st) => st.titleFa.toLowerCase().includes(q) || st.titleEn.toLowerCase().includes(q)
      );
    });
  }, [deferredQuery, readinessFilter]);

  const activeFaculty = useMemo(
    () => (selectedFacultyId ? getFacultyById(selectedFacultyId) : null),
    [selectedFacultyId]
  );

  const {
    lessons: activeFacultyLessons,
    allCachedLessons,
    loading: lessonsLoading,
  } = useFacultyLessons(activeFaculty?.id ?? null, selectedLessonId);

  const resolvedLessonKey = selectedLessonId
    ? activeFacultyLessons[selectedLessonId]
      ? selectedLessonId
      : activeFaculty?.subtopics.find((s) => s.id === selectedLessonId)?.lessonId || selectedLessonId
    : null;
  const activeLesson = resolvedLessonKey ? activeFacultyLessons[resolvedLessonKey] || null : null;

  const curriculumNodes = useMemo(
    () => (activeFaculty ? buildFacultyCurriculum(activeFaculty.id, activeFacultyLessons) : []),
    [activeFaculty, activeFacultyLessons]
  );

  const handleSelectCurriculumNode = useCallback(
    (node: FacultyCurriculumNode) => {
      if (!activeFaculty) return;
      if (node.kind === 'english_studio') {
        openFac13Tab(node.englishTab || 'general_lessons', node.englishLessonId);
        setFac13ActiveNodeKey(node.key);
        return;
      }
      if (node.kind === 'lesson') {
        onSelectFaculty(activeFaculty.id, node.targetId);
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }
      if (node.kind === 'chapter') {
        if (onOpenChapter) {
          onOpenChapter(node.targetId);
        } else {
          onNavigateAsset({ kind: 'chapter', chapterId: node.targetId });
        }
        return;
      }
      if (node.kind === 'advanced') {
        if (onOpenAdvancedTopic) {
          onOpenAdvancedTopic(node.targetId);
        } else {
          onNavigateAsset({ kind: 'advanced', topicId: node.targetId });
        }
      }
    },
    [activeFaculty, openFac13Tab, onSelectFaculty, onOpenChapter, onOpenAdvancedTopic, onNavigateAsset]
  );

  const handleOpenMobileOutline = useCallback(() => {
    setMobileOutlineOpen(true);
  }, []);

  const activeFacultyId = activeFaculty?.id ?? null;

  const handleBackToActiveFaculty = useCallback(() => {
    if (activeFacultyId) {
      onSelectFaculty(activeFacultyId, null);
    }
  }, [activeFacultyId, onSelectFaculty]);

  const handleNavigateCrossFacultyLesson = useCallback(
    (targetFacultyId: string, targetLessonId: string) => {
      onSelectFaculty(targetFacultyId, targetLessonId);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [onSelectFaculty]
  );

  const handleOpenLessonCalculator = useCallback(
    (
      calcId: Extract<FacultyAssetTarget, { kind: 'calculator' }>['calcId'],
      staticsMode?: any,
      structuralMode?: any,
      geotechMode?: any,
      highwayMode?: any,
      concreteMode?: any,
      steelMode?: any,
      seismicMode?: any,
      waterMode?: any,
      surveyingMode?: any,
      constructionMode?: any,
      specialMode?: any
    ) => {
      onNavigateAsset({
        kind: 'calculator',
        calcId,
        staticsMode,
        structuralMode,
        geotechMode,
        highwayMode,
        concreteMode,
        steelMode,
        seismicMode,
        waterMode,
        surveyingMode,
        constructionMode,
        specialMode,
      });
    },
    [onNavigateAsset]
  );

  // =========================================================================
  // WORKSPACE FOR ONE FACULTY (Lesson OR Overview + Persistent Curriculum Sidebar)
  // =========================================================================
  if (activeFaculty && selectedLessonId && !activeLesson && lessonsLoading) {
    return (
      <div className="bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-10 text-center space-y-3">
        <div className="w-8 h-8 mx-auto rounded-full border-2 border-[#173B59]/25 border-t-[#007AFF] animate-spin" />
        <p className="text-sm font-medium text-[#4A6170] dark:text-[#B9C8D3]">
          {langMode === 'en'
            ? `Loading ${activeFaculty.titleEn} lesson...`
            : `در حال بارگذاری درسنامه ${activeFaculty.titleFa}...`}
        </p>
      </div>
    );
  }

  if (activeFaculty && activeLesson) {
    const activeNodeKey = `lesson:${activeLesson.subtopicId}`;
    const nodeIdx = curriculumNodes.findIndex((n) => n.key === activeNodeKey);
    const prevNode = nodeIdx > 0 ? curriculumNodes[nodeIdx - 1] : null;
    const nextNode =
      nodeIdx >= 0 && nodeIdx < curriculumNodes.length - 1 ? curriculumNodes[nodeIdx + 1] : null;
    const posLabel =
      nodeIdx >= 0
        ? uiLang === 'fa'
          ? `بخش ${nodeIdx + 1} از ${curriculumNodes.length}`
          : `Step ${nodeIdx + 1} of ${curriculumNodes.length}`
        : undefined;

    return (
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <FacultySidebarNav
          langMode={langMode}
          activeFaculty={activeFaculty}
          nodes={curriculumNodes}
          activeNodeKey={activeNodeKey}
          completedLessonIds={completedLessonIds}
          completedModuleKeys={completedModuleKeys}
          chapterModuleKeysMap={chapterModuleKeysMap}
          onSelectFaculty={(fid) => onSelectFaculty(fid, null)}
          onSelectOverview={() => onSelectFaculty(activeFaculty.id, null)}
          onSelectNode={handleSelectCurriculumNode}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileOutlineOpen}
          onCloseMobile={() => setMobileOutlineOpen(false)}
        />

        <div className="flex-1 min-w-0 w-full">
          <Suspense
            fallback={
              <div className="bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-10 text-center space-y-3">
                <div className="w-8 h-8 mx-auto rounded-full border-2 border-[#173B59]/25 border-t-[#007AFF] animate-spin" />
                <p className="text-sm text-[#4A6170] dark:text-[#B9C8D3]">
                  {langMode === 'en' ? 'Loading lesson workspace...' : 'در حال آماده‌سازی محیط درسنامه...'}
                </p>
              </div>
            }
          >
            <UniversityLessonView
              lesson={activeLesson}
              langMode={langMode}
              facultyTitleFa={activeFaculty.titleFa}
              facultyTitleEn={activeFaculty.titleEn}
              curriculumPositionLabel={posLabel}
              prevNode={prevNode}
              nextNode={nextNode}
              onNavigateNode={handleSelectCurriculumNode}
              onOpenMobileOutline={handleOpenMobileOutline}
              onBackToFaculty={handleBackToActiveFaculty}
              onNavigateCrossFacultyLesson={handleNavigateCrossFacultyLesson}
              allLessonsMeta={allCachedLessons}
              onOpenCalculator={handleOpenLessonCalculator}
            />
          </Suspense>
        </div>
      </div>
    );
  }

  // =========================================================================
  // DETAIL VIEW FOR ONE FACULTY (#faculty/facXX)
  // =========================================================================
  if (activeFaculty) {
    const activeIdx = UNIVERSITY_FACULTIES.findIndex((f) => f.id === activeFaculty.id);
    const prevFac = activeIdx > 0 ? UNIVERSITY_FACULTIES[activeIdx - 1] : null;
    const nextFac =
      activeIdx < UNIVERSITY_FACULTIES.length - 1 ? UNIVERSITY_FACULTIES[activeIdx + 1] : null;

    const assetMap = new Map<string, FacultyAssetLink>(
      activeFaculty.canonicalAssets.map((a) => [a.id, a])
    );
    const activeCount = activeFaculty.subtopics.filter((s) => s.status !== 'upcoming').length;
    const foundation = FACULTY_FOUNDATIONS[activeFaculty.id];
    const integratedChapters = curriculumNodes.filter((n) => n.kind === 'chapter');
    const firstLessonNode = curriculumNodes.find((n) => n.kind === 'lesson') || curriculumNodes[0] || null;

    const scrollToSection = (sectionId: string) => {
      if (typeof document !== 'undefined') {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    return (
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <FacultySidebarNav
          langMode={langMode}
          activeFaculty={activeFaculty}
          nodes={curriculumNodes}
          activeNodeKey={activeFaculty.id === 'fac13' ? fac13ActiveNodeKey : 'overview'}
          completedLessonIds={activeFaculty.id === 'fac13' ? fac13CompletedIds : completedLessonIds}
          completedModuleKeys={completedModuleKeys}
          chapterModuleKeysMap={chapterModuleKeysMap}
          onSelectFaculty={(fid) => onSelectFaculty(fid, null)}
          onSelectOverview={() => {
            if (activeFaculty.id === 'fac13') {
              setFac13ActiveNodeKey('overview');
            }
            scrollToSection('faculty-textbook-section');
          }}
          onSelectNode={handleSelectCurriculumNode}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileOutlineOpen}
          onCloseMobile={() => setMobileOutlineOpen(false)}
        />

        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* Top Breadcrumb + Quick Curriculum Controls */}
          <div className="uni-panel px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="uni-kicker flex flex-wrap items-center gap-1.5 min-w-0">
              {onOpenHome && (
                <>
                  <button type="button" onClick={onOpenHome} className="hover:text-[#173B59] dark:hover:text-[#64B5FF] cursor-pointer">
                    {uiLang === 'fa' ? 'خانه' : 'Home'}
                  </button>
                  <span aria-hidden="true">/</span>
                </>
              )}
              <button
 type="button"
 onClick={() => onSelectFaculty(null)}
 className="hover:text-[#173B59] dark:hover:text-[#64B5FF] cursor-pointer font-medium"
 >
                {uiLang === 'fa' ? `${stats.totalFaculties} دانشکده` : `${stats.totalFaculties} Faculties`}
              </button>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-[#173B59] dark:text-white truncate">
                {uiLang === 'fa' ? `دانشکده ${activeFaculty.num}: ${activeFaculty.titleFa}` : `Faculty ${activeFaculty.num}: ${activeFaculty.titleEn}`}
              </span>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-full">
              <ReaderModeToggleButton
                compact
                doc={{
                  id: `faculty:${activeFaculty.id}`,
                  titleFa: `دانشکده ${activeFaculty.num}: ${activeFaculty.titleFa}`,
                  titleEn: `Faculty ${activeFaculty.num}: ${activeFaculty.titleEn}`,
                  langMode,
                }}
              />
              <UniversityGlassButton
                size="sm"
                material="clear"
                tint={0.35}
                onClick={() => setMobileOutlineOpen(true)}
                className="lg:hidden"
                icon={<Menu className="w-4 h-4 text-[#173B59] dark:text-[#7CC4FF]" />}
                iconPosition="start"
              >
                {uiLang === 'fa' ? 'فهرست دروس' : 'Outline'}
              </UniversityGlassButton>
              {firstLessonNode && (
                <UniversityGlassButton
                  size="sm"
                  material="tinted"
                  onClick={() => handleSelectCurriculumNode(firstLessonNode)}
                  className="bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-bold"
                  icon={<Play className="w-3.5 h-3.5" />}
                  iconPosition="start"
                >
                  {uiLang === 'fa' ? 'شروع درس اول' : 'Start Lesson 1'}
                </UniversityGlassButton>
              )}
              {prevFac && (
                <UniversityGlassButton
 size="sm"
 material="clear"
 tint={0.35}
 onClick={() => onSelectFaculty(prevFac.id)}
 >
                  {uiLang === 'fa' ? 'قبلی' : 'Prev'}
                </UniversityGlassButton>
              )}
              {nextFac && (
                <UniversityGlassButton
 size="sm"
 material="clear"
 tint={0.35}
 onClick={() => onSelectFaculty(nextFac.id)}
 >
                  {uiLang === 'fa' ? 'بعدی' : 'Next'}
                </UniversityGlassButton>
              )}
            </div>
          </div>

        {/* Faculty Header Card + Unified Mobile-First Jump Strip */}
        <section className="uni-panel p-4 sm:p-6 lg:p-7 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
            <div className="flex items-start gap-3.5 sm:gap-4 max-w-3xl">
              <FacultyEmblemBadge facultyId={activeFaculty.id} size="sm" interactive={false} className="mt-0.5 flex sm:hidden shrink-0" />
              <FacultyEmblemBadge facultyId={activeFaculty.id} size="lg" interactive={false} className="mt-0.5 hidden sm:flex shrink-0" />
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 uni-kicker">
                  <span className="uni-kicker-code">
                    {uiLang === 'fa' ? `دانشکده ${activeFaculty.num}` : `Faculty ${activeFaculty.num}`} · {activeFaculty.code}
                  </span>
                  <span aria-hidden="true" className="opacity-50">·</span>
                  <span>
                    {activeFaculty.readiness === 'active'
                      ? uiLang === 'fa' ? 'دانشکده فعال' : 'Core Active'
                      : activeFaculty.readiness === 'partial'
                      ? uiLang === 'fa' ? 'دارای ابزار فعال' : 'Tools Connected'
                      : uiLang === 'fa' ? `فاز ${activeFaculty.targetPhase}` : `Phase ${activeFaculty.targetPhase}`}
                  </span>
                </div>

                <h1 className="uni-h1">
                  {langMode === 'en' ? activeFaculty.titleEn : activeFaculty.titleFa}
                </h1>
                {langMode === 'bi' && (
                  <div className="text-sm font-medium text-[#647783] dark:text-[#94A8B6]" dir="ltr">
                    {activeFaculty.titleEn}
                  </div>
                )}
                <p className="uni-lead">
                  {langMode === 'en' ? activeFaculty.summaryEn : activeFaculty.summaryFa}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 lg:grid-cols-1 gap-3 lg:min-w-[184px] pt-3.5 lg:pt-0 border-t lg:border-t-0 lg:border-s uni-divider lg:ps-5 text-xs">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-0.5">
                <span className="text-[#647783] dark:text-[#94A8B6]">{uiLang === 'fa' ? 'فصل تئوری' : 'Theory'}</span>
                <span className="font-mono-tabular font-bold text-[#173B59] dark:text-white">{foundation.theorySections.length}</span>
              </div>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-0.5">
                <span className="text-[#647783] dark:text-[#94A8B6]">{uiLang === 'fa' ? 'سرفصل درس' : 'Syllabus'}</span>
                <span className="font-mono-tabular font-bold text-[#173B59] dark:text-white">{activeCount}/{activeFaculty.subtopics.length}</span>
              </div>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-0.5">
                <span className="text-[#647783] dark:text-[#94A8B6]">{uiLang === 'fa' ? 'آزمایشگاه' : 'Labs'}</span>
                <span className="font-mono-tabular font-bold text-[#007AFF]">{activeFaculty.canonicalAssets.length}</span>
              </div>
            </div>
          </div>

          {/* Inter-Faculty Curriculum Pathway: Recommended Term, Prerequisites & Next Steps */}
          {(() => {
            const graphNode = FACULTY_CURRICULUM_GRAPH[activeFaculty.id];
            const prereqIds = graphNode?.prerequisiteFaculties ?? [];
            const nextIds = getNextFaculties(activeFaculty.id);
            if (!graphNode) return null;
            return (
              <div
                aria-label={uiLang === 'fa' ? 'پیش‌نیازها و مسیر ادامه دانشکده' : 'Faculty prerequisites and progression'}
                className="pt-3.5 border-t uni-divider flex flex-wrap items-center gap-x-4 gap-y-2 text-xs"
              >
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#173B59] dark:text-[#CBD7E1]">
                  <Clock className="w-3.5 h-3.5 text-[#007AFF] shrink-0" aria-hidden="true" />
                  <span>{uiLang === 'fa' ? graphNode.recommendedTermFa : graphNode.recommendedTermEn}</span>
                </span>

                {prereqIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[#647783] dark:text-[#94A8B6] font-medium">
                      {uiLang === 'fa' ? 'پیش‌نیاز:' : 'Prerequisites:'}
                    </span>
                    {prereqIds.map((pid) => {
                      const pFac = getFacultyById(pid);
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => onSelectFaculty(pid, null)}
                          className="inline-flex items-center gap-1 rounded-md border border-[#D4DDE4] dark:border-white/15 bg-white/75 dark:bg-white/[0.05] px-2 py-0.5 text-[11px] font-medium text-[#173B59] dark:text-[#E2EAF0] hover:border-[#007AFF]/60 hover:text-[#007AFF] dark:hover:text-[#64B5FF] transition-colors cursor-pointer"
                        >
                          <span className="font-mono-tabular opacity-75">{pFac.code}</span>
                          <span>{langMode === 'en' ? pFac.titleEn : pFac.titleFa}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {nextIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[#647783] dark:text-[#94A8B6] font-medium">
                      {uiLang === 'fa' ? 'مسیر بعدی:' : 'Unlocks:'}
                    </span>
                    {nextIds.slice(0, 4).map((nid) => {
                      const nFac = getFacultyById(nid);
                      return (
                        <button
                          key={nid}
                          type="button"
                          onClick={() => onSelectFaculty(nid, null)}
                          className="inline-flex items-center gap-1 rounded-md border border-[#007AFF]/25 dark:border-[#64B5FF]/25 bg-[#007AFF]/[0.06] dark:bg-[#0A84FF]/[0.12] px-2 py-0.5 text-[11px] font-medium text-[#005CC5] dark:text-[#7CC4FF] hover:bg-[#007AFF]/15 transition-colors cursor-pointer"
                        >
                          <span className="font-mono-tabular opacity-80">{nFac.code}</span>
                          <span>{langMode === 'en' ? nFac.titleEn : nFac.titleFa}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Reading Order Bar: Liquid Glass Sliding Lens Strip */}
          <div className="pt-4 border-t uni-divider flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="overflow-x-auto no-scrollbar max-w-full">
              <UniversityGlassTabs<
                'faculty-textbook-section' | 'faculty-syllabus-section' | 'faculty-tools-section'
              >
                size="sm"
                value={jumpSection}
                onValueChange={(next) => {
                  setJumpSection(next);
                  scrollToSection(next);
                }}
                aria-label={uiLang === 'fa' ? 'ترتیب مطالعه دانشکده' : 'Faculty reading order'}
                options={[
                  {
                    value: 'faculty-textbook-section',
                    label: uiLang === 'fa' ? '۱. درسنامه ساده' : '1. Textbook',
                  },
                  {
                    value: 'faculty-syllabus-section',
                    label: uiLang === 'fa' ? '۲. سرفصل دروس' : '2. Syllabus',
                  },
                  {
                    value: 'faculty-tools-section',
                    label: uiLang === 'fa' ? '۳. آزمایشگاه‌ها' : '3. Labs',
                  },
                ]}
              />
            </div>

            {onOpenCivilIntro && (
              <button
 type="button"
 onClick={onOpenCivilIntro}
 className="min-h-[38px] text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer inline-flex items-center gap-1.5 shrink-0"
 >
                <GraduationCap className="w-4 h-4 text-[#007AFF]" />
                <span>{uiLang === 'fa' ? 'پیش‌فصل ۰: شروع از پایه' : 'Pre-Ch. 0: Start From Zero'}</span>
              </button>
            )}
          </div>
        </section>

        {/* ================================================================= */}
        {/* STAGE 1 EDUCATIONAL CORE HUB — FACULTY 2 (fac02)                 */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac02' && (
          <Suspense
            fallback={
              <div className="min-h-[480px] bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3] animate-pulse">
                {langMode === 'en' ? 'Loading Structural Engineering Hub...' : 'در حال بارگذاری داشبورد دانشکده سازه...'}
              </div>
            }
          >
            <StructuralCoreHub
              langMode={langMode}
              lessonsMap={activeFacultyLessons}
              onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
              onOpenCalculatorMode={(calcId, structuralMode) =>
                onNavigateAsset({
                  kind: 'calculator',
                  calcId,
                  structuralMode,
                })
              }
              onNavigateAsset={onNavigateAsset}
            />
          </Suspense>
        )}

          {/* ================================================================= */}
        {/* STAGE 1 EDUCATIONAL CORE HUB — FACULTY 3 (fac03)                 */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac03' && (
          <Suspense
            fallback={
              <div className="min-h-[480px] bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3] animate-pulse">
                {langMode === 'en' ? 'Loading Geotechnical Engineering Hub...' : 'در حال بارگذاری داشبورد دانشکده ژئوتکنیک...'}
              </div>
            }
          >
            <GeotechCoreHub
              langMode={langMode}
              lessonsMap={activeFacultyLessons}
              onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
              onOpenCalculatorMode={(geotechMode) =>
                onNavigateAsset({
                  kind: 'calculator',
                  calcId: 'geotech_lab',
                  geotechMode,
                })
              }
            />
          </Suspense>
        )}

          {/* ================================================================= */}
        {/* STAGE 1 EDUCATIONAL CORE HUB — FACULTY 4 ONLY (fac04)            */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac04' && (
          <Suspense
            fallback={
              <div className="min-h-[480px] bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3] animate-pulse">
                {langMode === 'en' ? 'Loading Highway & Pavement Hub...' : 'در حال بارگذاری داشبورد دانشکده راه و ترابری...'}
              </div>
            }
          >
            <HighwayCoreHub
              langMode={langMode}
              lessonsMap={activeFacultyLessons}
              onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
              onOpenCalculatorMode={(highwayMode) =>
                onNavigateAsset({
                  kind: 'calculator',
                  calcId: 'highway_lab',
                  highwayMode,
                })
              }
            />
          </Suspense>
        )}

        {/* ================================================================= */}
        {/* PHASE 2 DUAL-TRACK EDUCATIONAL CORE HUB — FACULTY 5 (fac05)      */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac05' && (
          <Suspense
            fallback={
              <div className="min-h-[480px] bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3] animate-pulse">
                {langMode === 'en' ? 'Loading Concrete Engineering Hub...' : 'در حال بارگذاری داشبورد دانشکده بتن...'}
              </div>
            }
          >
            <ConcreteCoreHub
              langMode={langMode}
              lessonsMap={activeFacultyLessons}
              onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
              onOpenCalculatorMode={(calcId, concreteMode) =>
                onNavigateAsset({
                  kind: 'calculator',
                  calcId,
                  concreteMode,
                })
              }
              onNavigateAsset={onNavigateAsset}
            />
          </Suspense>
        )}

        {/* ================================================================= */}
        {/* STAGE 1 EDUCATIONAL CORE HUB — FACULTY 6 (fac06 · Steel Design)   */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac06' && (
          <Suspense
            fallback={
              <div className="min-h-[480px] bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3] animate-pulse">
                {langMode === 'en' ? 'Loading Steel Structures Hub...' : 'در حال بارگذاری داشبورد دانشکده سازه‌های فولادی...'}
              </div>
            }
          >
            <SteelCoreHub
              langMode={langMode}
              lessonsMap={activeFacultyLessons}
              onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
              onOpenCalculatorMode={(calcId, steelMode) =>
                onNavigateAsset({
                  kind: 'calculator',
                  calcId,
                  steelMode,
                })
              }
              onNavigateAsset={onNavigateAsset}
            />
          </Suspense>
        )}

        {/* ================================================================= */}
        {/* CHOPRA STRUCTURAL DYNAMICS INTEGRATED HUB — FACULTY 7 (fac07)     */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac07' && (
          <Suspense
            fallback={
              <div className="min-h-[480px] bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3] animate-pulse">
                {langMode === 'en' ? 'Loading Seismic & Dynamics Hub...' : 'در حال بارگذاری داشبورد دانشکده زلزله و دینامیک...'}
              </div>
            }
          >
            <SeismicCoreHub
              langMode={langMode}
              lessonsMap={activeFacultyLessons}
              onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
              onOpenCrossFacultyLesson={(targetFacultyId, targetLessonId) => {
                onSelectFaculty(targetFacultyId, targetLessonId);
                if (typeof window !== 'undefined') {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              onOpenCalculatorMode={(calcId, seismicMode) =>
                onNavigateAsset({
                  kind: 'calculator',
                  calcId,
                  seismicMode,
                })
              }
              onNavigateAsset={onNavigateAsset}
            />
          </Suspense>
        )}

        {/* ================================================================= */}
        {/* WATER & ENVIRONMENTAL ENGINEERING HUB — FACULTY 8 (fac08)         */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac08' && (
          <Suspense
            fallback={
              <div className="min-h-[480px] bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3] animate-pulse">
                {langMode === 'en'
                  ? 'Loading Water & Environmental Engineering Hub...'
                  : 'در حال بارگذاری داشبورد دانشکده آب و محیط‌زیست...'}
              </div>
            }
          >
            <WaterCoreHub
              langMode={langMode}
              lessonsMap={activeFacultyLessons}
              onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
              onOpenCrossFacultyLesson={(targetFacultyId, targetLessonId) => {
                onSelectFaculty(targetFacultyId, targetLessonId || null);
                if (typeof window !== 'undefined') {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              onOpenCalculatorMode={(calcId, waterMode) =>
                onNavigateAsset({
                  kind: 'calculator',
                  calcId,
                  waterMode,
                })
              }
              onNavigateAsset={onNavigateAsset}
            />
          </Suspense>
        )}

        {/* ================================================================= */}
        {/* CONSTRUCTION ENGINEERING & MANAGEMENT HUB — FACULTY 10 (fac10)   */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac10' && (
          <Suspense
            fallback={
              <div className="min-h-[480px] bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3] animate-pulse">
                {langMode === 'en'
                  ? 'Loading Construction Engineering & Management Hub...'
                  : 'در حال بارگذاری داشبورد دانشکده مدیریت ساخت و اجرا...'}
              </div>
            }
          >
            <ConstructionCoreHub
              langMode={langMode}
              lessonsMap={activeFacultyLessons}
              onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
              onOpenCalculatorMode={(constructionMode) =>
                onNavigateAsset({
                  kind: 'calculator',
                  calcId: 'construction_lab',
                  constructionMode,
                })
              }
              onOpenCrossFacultyLesson={(targetFacultyId, targetLessonId) => {
                onSelectFaculty(targetFacultyId, targetLessonId);
                if (typeof window !== 'undefined') {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
            />
          </Suspense>
        )}

        {/* ================================================================= */}
        {/* MATHEMATICS & COMPUTATIONAL CIVIL ENG. HUB — FACULTY 12 (fac12)  */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac12' && (
          <Suspense
            fallback={
              <div className="min-h-[480px] bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3] animate-pulse">
                {langMode === 'en' ? 'Loading Engineering Mathematics Hub...' : 'در حال بارگذاری داشبورد دانشکده ریاضیات مهندسی...'}
              </div>
            }
          >
            <MathCoreHub
              langMode={langMode}
              lessonsMap={activeFacultyLessons}
              onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
              onOpenCrossFacultyLesson={(targetFacultyId, targetLessonId) => {
                onSelectFaculty(targetFacultyId, targetLessonId);
                if (typeof window !== 'undefined') {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
            />
          </Suspense>
        )}

        {/* ================================================================= */}
        {/* GENERAL & CIVIL ENGINEERING ENGLISH HUB — FACULTY 13 (fac13)      */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac13' && (
          <Suspense
            fallback={
              <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                {langMode === 'en'
                  ? 'Loading General & Civil Engineering English Studio...'
                  : 'در حال بارگذاری استودیوی زبان انگلیسی عمومی و تخصصی عمران...'}
              </div>
            }
          >
            <EnglishCoreHub
              langMode={langMode}
              externalNavRequest={englishNavRequest}
              onNavigationChange={handleEnglishNavChange}
              onOpenCrossFaculty={(targetFacultyId) => {
                onSelectFaculty(targetFacultyId, null);
                if (typeof window !== 'undefined') {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
            />
          </Suspense>
        )}

        {activeFaculty.id === 'fac01' && (
          <Suspense
            fallback={
              <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                {langMode === 'en'
                  ? 'Loading Statics & Mechanics of Materials Core Hub...'
                  : 'در حال بارگذاری مرکز علمی استاتیک و مقاومت مصالح...'}
              </div>
            }
          >
            <StaticsMechanicsCoreHub
              langMode={langMode}
              completedLessonIds={completedLessonIds}
              onOpenLesson={(lessonId) => {
                onSelectFaculty('fac01', lessonId);
                if (typeof window !== 'undefined') {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              onNavigateAsset={onNavigateAsset}
              onOpenMechanicsIntro={onOpenMechanicsIntro}
            />
          </Suspense>
        )}

        {/* ================================================================= */}
        {/* SECTION 1 (FIRST): PLAIN-LANGUAGE DESCRIPTIVE TEXTBOOK & THEORY   */}
        {/* ================================================================= */}
        <section
          id="faculty-textbook-section"
          className="uni-panel p-4 sm:p-6 lg:p-7 space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b uni-divider pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#173B59] dark:text-[#64B5FF]">
                <BookOpen className="w-4 h-4 text-[#007AFF]" />
                <span>
                  {t('گام ۱ · درسنامه تئوری به زبان ساده', 'Step 1 · Plain-Language Textbook')}
                </span>
              </div>
              <h2 className="uni-h2">
                {t(
                  `مبانی و تئوری: ${activeFaculty.titleFa}`,
                  `Theory Foundations: ${activeFaculty.titleEn}`
                )}
              </h2>
            </div>

            {activeFaculty.id === 'fac01' && onOpenMechanicsIntro && (
              <UniversityGlassButton
 size="sm"
 material="clear"
 tint={0.35}
 onClick={onOpenMechanicsIntro}
 icon={isRtl ? <ChevronLeft className="w-3.5 h-3.5 text-[#173B59] dark:text-[#64B5FF]" /> : <ChevronRight className="w-3.5 h-3.5 text-[#173B59] dark:text-[#64B5FF]" />}
 iconPosition="end"
 >
                {uiLang === 'fa' ? 'آزمایشگاه حسی فصل ۰' : 'Ch. 0 Sandbox'}
              </UniversityGlassButton>
            )}
          </div>

          {/* High-School Bridge & Physical Analogy Side-by-Side (zero wasted horizontal space) */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-stretch">
            {/* High-School Bridge */}
            <div className="uni-inset p-4 sm:p-5 space-y-2.5 h-full">
              <div className="text-xs font-bold text-[#173B59] dark:text-[#64B5FF] flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#007AFF] shrink-0" />
                <span>{t('پل از دروس دبیرستان به این دانشکده', 'High-School Physics & Math Bridge')}</span>
              </div>
              {(langMode === 'en' ? foundation.highSchoolBridgeEn : foundation.highSchoolBridgeFa).map((para, pIdx) => (
                <p key={pIdx} className="uni-body">
                  <RichMathText text={para} />
                </p>
              ))}
              {langMode === 'bi' && (
                <div className="pt-2 border-t uni-divider space-y-1.5" dir="ltr">
                  {foundation.highSchoolBridgeEn.map((para, pIdx) => (
                    <p key={pIdx} className="uni-muted">
                      <RichMathText text={para} />
                    </p>
                  ))}
                </div>
              )}
            </div>

            {/* Physical Everyday Analogy */}
            <div className="rounded-xl border border-[#007AFF]/30 dark:border-[#007AFF]/25 bg-[#F2F8FF] dark:bg-[#162737] p-4 sm:p-5 space-y-2 h-full">
              <div className="text-sm font-bold text-[#0066D6] dark:text-[#64B5FF] flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-[#007AFF] shrink-0" />
                <span>{langMode === 'en' ? foundation.analogyTitleEn : foundation.analogyTitleFa}</span>
              </div>
              <p className="uni-body">
                <RichMathText text={langMode === 'en' ? foundation.analogyTextEn : foundation.analogyTextFa} />
              </p>
              {langMode === 'bi' && (
                <p className="uni-muted pt-1" dir="ltr">
                  <RichMathText text={foundation.analogyTextEn} />
                </p>
              )}
            </div>
          </div>

          {/* Descriptive Textbook Chapters */}
          <div className="divide-y divide-[#647783]/15 dark:divide-[#243B4E]">
            {foundation.theorySections.map((sec) => (
              <article
                key={sec.num}
                className="py-6 first:pt-2 last:pb-0 space-y-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="uni-kicker-code text-xs">
                      {uiLang === 'fa' ? `درس ${sec.num}` : `Unit ${sec.num}`}
                    </span>
                    <span aria-hidden="true" className="text-[#647783]/60">·</span>
                    <h3 className="uni-h3">
                      {langMode === 'en' ? sec.titleEn : sec.titleFa}
                    </h3>
                  </div>
                  {langMode === 'bi' && (
                    <div className="text-xs font-medium text-[#647783] dark:text-[#94A8B6]" dir="ltr">
                      {sec.titleEn}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  <div className="lg:col-span-7 space-y-3 min-w-0">
                    {(langMode === 'en' ? sec.paragraphsEn : sec.paragraphsFa).map((para, idx) => (
                      <p key={idx} className="uni-body">
                        <RichMathText text={para} />
                      </p>
                    ))}
                    {langMode === 'bi' && (
                      <div className="pt-2 border-t uni-divider space-y-1.5" dir="ltr">
                        {sec.paragraphsEn.map((para, idx) => (
                          <p key={idx} className="uni-muted">
                            <RichMathText text={para} />
                          </p>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-5 space-y-3 min-w-0">
                    {(sec.everydayExampleFa || sec.everydayExampleEn) && (
                      <div className="uni-inset px-4 py-3 text-xs sm:text-[13px] text-[#1A242D]/85 dark:text-[#CBD6DF] leading-[1.8]">
                        <RichMathText
                          text={
                            langMode === 'en'
                              ? sec.everydayExampleEn || ''
                              : sec.everydayExampleFa || sec.everydayExampleEn || ''
                          }
                        />
                      </div>
                    )}

                    {sec.formulaLatex && (
                      <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-2">
                        <div dir="ltr" className="text-center text-[#173B59] dark:text-[#64B5FF] overflow-x-auto py-1">
                          <TextbookMath expr={sec.formulaLatex} displayMode size="sm" />
                        </div>
                        {(sec.formulaMeaningFa || sec.formulaMeaningEn) && (
                          <div className="text-xs text-[#647783] dark:text-[#94A8B6] leading-relaxed pt-2 border-t uni-divider">
                            <RichMathText
                              text={
                                langMode === 'en'
                                  ? sec.formulaMeaningEn || ''
                                  : sec.formulaMeaningFa || sec.formulaMeaningEn || ''
                              }
                            />
                          </div>
                        )}
                      </div>
                    )}

                    <div className="rounded-xl bg-[#F2F6FA] dark:bg-[#16293B] border border-[#173B59]/18 dark:border-[#243B4E] px-4 py-3 text-xs sm:text-[13px] text-[#173B59] dark:text-[#E6EDF3] leading-[1.8]">
                      <strong className="font-bold text-[#173B59] dark:text-[#64B5FF]">
                        {uiLang === 'fa' ? 'نکته کلیدی: ' : 'Key Takeaway: '}
                      </strong>
                      <RichMathText text={langMode === 'en' ? sec.keyIdeaEn : sec.keyIdeaFa} />
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t uni-divider">
            <span className="uni-muted">
              {t(
                'پس از تسلط بر مبانی تئوری بالا، سرفصل‌های تخصصی و سپس آزمایشگاه‌های محاسباتی در پایین آماده است.',
                'Now that the physical theory is clear, explore the specialized syllabus and live calculators below.'
              )}
            </span>
            <UniversityGlassButton
 size="md"
 material="tinted"
 onClick={() => {
 setJumpSection('faculty-syllabus-section');
 scrollToSection('faculty-syllabus-section');
 }}
 className="bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0EA5E9] dark:hover:bg-[#38BDF8] dark:text-[#04182B]"
 >
              {uiLang === 'fa' ? 'رفتن به سرفصل‌های درسی ↓' : 'Continue to Faculty Syllabus ↓'}
            </UniversityGlassButton>
          </div>
        </section>

        {/* ================================================================= */}
        {/* SECTION 2 (SECOND): APPROVED SYLLABUS & UNIVERSITY LESSONS GRID   */}
        {/* ================================================================= */}
        <section
          id="faculty-syllabus-section"
          className="uni-panel p-4 sm:p-6 lg:p-7 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b uni-divider">
            <h2 className="uni-h2 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#007AFF] shrink-0" />
              <span>{t('گام ۲ · سرفصل‌ها و درسنامه‌های تخصصی دانشکده', 'Step 2 · Faculty Syllabus & University Lessons')}</span>
            </h2>
            <span className="text-xs font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
              {activeFaculty.subtopics.length} {uiLang === 'fa' ? 'زیرموضوع' : 'Topics'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-6 gap-3">
            {activeFaculty.subtopics.map((sub, idx) => {
              const linked = sub.linkedAssetId ? assetMap.get(sub.linkedAssetId) : undefined;
              const lessonKey = sub.lessonId || sub.id;
              const isDone = completedLessonIds.includes(lessonKey);
              return (
                <div
                  key={sub.id}
                  className={`${getBalancedSm2Lg3Span(idx, activeFaculty.subtopics.length)} rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 ${
                    isDone
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-950/15'
                      : sub.status === 'active'
                      ? 'border-[#173B59]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722]'
                      : sub.status === 'shared_tool'
                      ? 'border-[#007AFF]/35 dark:border-[#007AFF]/30 bg-[#F2F8FF]/60 dark:bg-[#182633]'
                      : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tabular text-[11px] font-bold text-[#647783]">
                        {String(idx + 1).padStart(2, '0')}
                        {(() => {
                          if (!sub.track) return null;
                          const trackLabels: Record<string, { fa: string; en: string }> = {
                            concrete_tech: { fa: 'تکنولوژی بتن', en: 'Concrete Tech' },
                            rc_design: { fa: 'بتن‌آرمه', en: 'RC Design' },
                            applied_seismic: { fa: 'مهندسی زلزله کاربردی', en: 'Applied Seismic' },
                            chopra_part1: { fa: 'چوپرا · بخش ۱ (SDOF)', en: 'Chopra · Part I (SDOF)' },
                            chopra_part2: { fa: 'چوپرا · بخش ۲ (MDOF)', en: 'Chopra · Part II (MDOF)' },
                            chopra_part3: { fa: 'چوپرا · بخش ۳ (طراحی لرزه‌ای)', en: 'Chopra · Part III (Design)' },
                            chopra_appendices: { fa: 'چوپرا · ضمایم', en: 'Chopra · Appendices' },
                            math_track_a: { fa: 'مسیر A · پیش‌نیازها', en: 'Track A · Foundations' },
                            math_track_b: { fa: 'مسیر B · حسابان ۱', en: 'Track B · Calculus I' },
                            math_track_c: { fa: 'مسیر C · حسابان ۲', en: 'Track C · Calculus II' },
                            math_track_d: { fa: 'مسیر D · جبر خطی', en: 'Track D · Linear Algebra' },
                            math_track_e: { fa: 'مسیر E · معادلات دیفرانسیل', en: 'Track E · ODEs' },
                            math_track_f: { fa: 'مسیر F · ریاضی مهندسی', en: 'Track F · Eng. Math' },
                            math_track_g: { fa: 'مسیر G · محاسبات عددی', en: 'Track G · Numerical' },
                            math_track_h: { fa: 'مسیر H · آمار و احتمال', en: 'Track H · Probability' },
                            math_track_i: { fa: 'مسیر I · بهینه‌سازی', en: 'Track I · Optimization' },
                            math_track_j: { fa: 'مسیر J · محاسبات علمی', en: 'Track J · Computing' },
                            math_track_k: { fa: 'مسیر K · ریاضی پیشرفته', en: 'Track K · Advanced Math' },
                            eng_general: { fa: 'مسیر ۱ · انگلیسی عمومی', en: 'Track 1 · General English' },
                            eng_esp: { fa: 'مسیر ۲ · تخصصی عمران', en: 'Track 2 · Civil ESP' },
                            eng_msc: { fa: 'مسیر ۳ · ارشد ۱۲۶۴', en: 'Track 3 · M.Sc. 1264' },
                          };
                          const label = trackLabels[sub.track];
                          if (!label) return null;
                          return (
                            <span className="font-sans font-medium text-[#173B59] dark:text-[#64B5FF] ms-1.5">
                              · {uiLang === 'fa' ? label.fa : label.en}
                            </span>
                          );
                        })()}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-semibold ${
                          isDone
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : sub.status === 'active'
                            ? 'text-[#173B59] dark:text-[#9AC0DC]'
                            : sub.status === 'shared_tool'
                            ? 'text-[#0066D6] dark:text-[#64B5FF]'
                            : 'text-[#647783] dark:text-[#94A8B6]'
                        }`}
                      >
                        {isDone && <CheckCircle2 className="w-3 h-3" />}
                        <span>
                          {isDone
                            ? uiLang === 'fa' ? 'تکمیل‌شده' : 'Completed'
                            : sub.status === 'active'
                            ? uiLang === 'fa' ? 'محتوای فعال' : 'Active Module'
                            : sub.status === 'shared_tool'
                            ? uiLang === 'fa' ? 'ابزار مشترک فعال' : 'Shared Tool Ready'
                            : uiLang === 'fa' ? `توسعه فاز ${sub.targetPhase}` : `Phase ${sub.targetPhase}`}
                        </span>
                      </span>
                    </div>
                    <div className="text-sm font-bold text-[#173B59] dark:text-white">
                      {langMode === 'en' ? sub.titleEn : sub.titleFa}
                    </div>
                    {langMode === 'bi' && (
                      <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]" dir="ltr">
                        {sub.titleEn}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {sub.hasLesson && (lessonsLoading || Boolean(activeFacultyLessons[lessonKey])) && (
                      <button
                        type="button"
                        onClick={() => onSelectFaculty(activeFaculty.id, lessonKey)}
                        className="lg-btn-tinted inline-flex items-center justify-between gap-2 flex-1 px-3 py-1.5 rounded-full text-xs font-bold bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white cursor-pointer transition-colors"
                      >
                        <span className="truncate">{uiLang === 'fa' ? 'درسنامه جامع' : 'Full Lesson'}</span>
                        {isRtl ? <ArrowLeft className="w-3.5 h-3.5 text-current shrink-0" /> : <ArrowRight className="w-3.5 h-3.5 text-current shrink-0" />}
                      </button>
                    )}
                    {activeFaculty.id === 'fac13' && FAC13_SUBTOPIC_ROUTE_MAP[sub.id] && (
                      <button
                        type="button"
                        onClick={() => openFac13Subtopic(sub.id)}
                        className="lg-btn-tinted inline-flex items-center justify-between gap-2 flex-1 px-3 py-1.5 rounded-full text-xs font-bold bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white cursor-pointer transition-colors"
                      >
                        <span className="truncate">
                          {uiLang === 'fa'
                            ? FAC13_SUBTOPIC_ROUTE_MAP[sub.id].actionFa
                            : FAC13_SUBTOPIC_ROUTE_MAP[sub.id].actionEn}
                        </span>
                        {isRtl ? (
                          <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                        )}
                      </button>
                    )}
                    {linked ? (
                      <button
                        type="button"
                        onClick={() => onNavigateAsset(linked.target)}
                        className="lg-btn-clear inline-flex items-center justify-between gap-2 flex-1 px-3 py-1.5 rounded-full text-xs font-semibold text-[#0F273B] dark:text-[#E6EDF3] cursor-pointer"
                      >
                        <span className="truncate">{formatAssetBadge(linked, uiLang)}</span>
                        {isRtl ? <ArrowLeft className="w-3.5 h-3.5 text-[#173B59] dark:text-[#7CC4FF] shrink-0" /> : <ArrowRight className="w-3.5 h-3.5 text-[#173B59] dark:text-[#7CC4FF] shrink-0" />}
                      </button>
                    ) : !sub.hasLesson ? (
                      <div className="text-[11px] text-[#647783] pt-0.5">
                        {uiLang === 'fa'
                          ? `درسنامه جامع در فاز ${sub.targetPhase} تکمیل می‌شود`
                          : `Comprehensive lesson scheduled in Phase ${sub.targetPhase}`}
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Integrated Mechanics of Materials Chapters inside Faculty 1 / Faculty 2 */}
          {integratedChapters.length > 0 && (
            <div className="pt-5 mt-2 border-t border-[#647783]/20 dark:border-[#243B4E] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <h3 className="text-sm sm:text-base font-bold text-[#173B59] dark:text-white">
                    {t(
                      'بخش ب · کل مقاومت مصالح (۱۶ فصل و ۱۶۴ ماژول تعاملی در دانشکده ۱)',
                      'Part B · Complete Mechanics of Materials (16 Chapters · 164 Modules)'
                    )}
                  </h3>
                  <p className="text-xs text-[#647783] dark:text-[#94A8B6]">
                    {t(
                      'تمامی ۱۶ فصل و شبیه‌سازهای مقاومت مصالح به‌صورت یکپارچه زیرمجموعه دانشکده استاتیک و مقاومت مصالح هستند و از همین‌جا قابل پیمایش و تکمیل‌اند.',
                      'All 16 Mechanics of Materials chapters & simulators are unified inside the Statics & Mechanics of Materials faculty.'
                    )}
                  </p>
                </div>
                {activeFaculty.id === 'fac01' && (
                  <button
 type="button"
 onClick={onOpenAllChapters}
 className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] hover:border-[#007AFF]/65 text-[#173B59] dark:text-[#E6EDF3] cursor-pointer"
 >
                    {uiLang === 'fa' ? 'جدول فرمول‌های کل ۱۶ فصل' : 'All 16 Chapters Formulas'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                {integratedChapters.map((chNode) => {
                  const modKeys = chapterModuleKeysMap[chNode.targetId] || [];
                  const modDoneCount = modKeys.filter((k) => completedModuleKeys.includes(k)).length;
                  const modTotalCount = chNode.moduleCount || modKeys.length;
                  const modPct = modTotalCount > 0 ? Math.round((modDoneCount / modTotalCount) * 100) : 0;

                  return (
                    <button
 key={chNode.key}
 type="button"
 onClick={() => handleSelectCurriculumNode(chNode)}
 className="text-start rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#0B1722] hover:border-[#007AFF]/65 p-3.5 space-y-2 transition-colors cursor-pointer"
 >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular">
                        <span className="font-bold text-[#173B59] dark:text-[#64B5FF]">{chNode.code}</span>
                        <span className="text-[#647783] dark:text-[#94A8B6]">
                          {modDoneCount}/{modTotalCount} {uiLang === 'fa' ? 'ماژول' : 'mod'}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-[#173B59] dark:text-white line-clamp-1">
                        {langMode === 'en' ? chNode.titleEn : chNode.titleFa}
                      </div>
                      <div className="w-full h-1 rounded-full bg-[#E8EEF2] dark:bg-[#1E3549] overflow-hidden">
                        <div className="h-full bg-[#007AFF]" style={{ width: `${modPct}%` }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* ================================================================= */}
        {/* SECTION 3 (THIRD / LAST): CONNECTED CANONICAL LABS & TOOLS        */}
        {/* ================================================================= */}
        <section
          id="faculty-tools-section"
          className="uni-panel p-4 sm:p-6 lg:p-7 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b uni-divider">
            <h2 className="uni-h2 flex items-center gap-2">
              <Link2 className="w-4 h-4 text-[#007AFF] shrink-0" />
              <span>
                {activeFaculty.id === 'fac13'
                  ? t(
                      'گام ۳ · آزمایشگاه‌های تعاملی زبان انگلیسی و ابزارهای متصل',
                      'Step 3 · Interactive English Labs & Connected Reference Tools'
                    )
                  : t(
                      'گام ۳ · آزمایشگاه‌های محاسباتی و ابزارهای متصل',
                      'Step 3 · Connected Labs & Engineering Solvers'
                    )}
              </span>
            </h2>
            <span className="text-xs text-[#647783] dark:text-[#94A8B6]">
              {uiLang === 'fa'
                ? 'تمامی لینک‌ها بدون تکرار به نسخه اصلی ابزار/درس متصل می‌شوند'
                : 'Single canonical instance per tool — shared cleanly across faculties'}
            </span>
          </div>

          {activeFaculty.id === 'fac03' && (
            <SoilLabLauncher secondary uiLang={uiLang}
              onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)} />
          )}

          {activeFaculty.canonicalAssets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#647783]/35 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] p-5 text-xs text-[#647783] dark:text-[#94A8B6] flex items-center gap-3">
              <Clock className="w-4 h-4 text-[#007AFF] shrink-0" />
              <span>
                {t(
                  `ابزارهای اختصاصی و درسنامه‌های جامع این دانشکده طبق نقشه راه در فاز ${activeFaculty.targetPhase} به پروژه اضافه می‌شوند.`,
                  `Dedicated comprehensive lessons and calculators for this faculty are scheduled for Phase ${activeFaculty.targetPhase}.`
                )}
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
              {activeFaculty.canonicalAssets.map((asset, assetIdx) => (
                <button
 key={asset.id}
 type="button"
 onClick={() => {
 if (asset.target.kind === 'english_lab') {
 openFac13Tab(asset.target.tab);
 } else {
 onNavigateAsset(asset.target);
 }
 }}
 className={`${getBalancedMd2Lg3Span(assetIdx, activeFaculty.canonicalAssets.length)} text-start p-3.5 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#0B1722] hover:border-[#007AFF]/65 hover:bg-white dark:hover:bg-[#182C3F] transition-colors flex items-start justify-between gap-3 cursor-pointer`}
 >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="mt-0.5">{assetIcon(asset.target)}</div>
                    <div className="min-w-0 space-y-1">
                      <div className="text-xs font-bold text-[#173B59] dark:text-white leading-snug">
                        {langMode === 'en' ? asset.labelEn : asset.labelFa}
                      </div>
                      {langMode === 'bi' && (
                        <div className="text-[11px] text-[#647783] dark:text-[#94A8B6] truncate" dir="ltr">
                          {asset.labelEn}
                        </div>
                      )}
                      <div className="flex items-center gap-1.5 pt-0.5">
                        <span
                          dir={uiLang === 'en' ? 'ltr' : 'rtl'}
                          className="inline-block px-1.5 py-0.5 rounded bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] text-[10px] font-semibold text-[#173B59] dark:text-[#64B5FF]"
                        >
                          {formatAssetBadge(asset, uiLang)}
                        </span>
                        <span className="text-[10px] text-[#647783] dark:text-[#94A8B6]">
                          {asset.isPrimaryHome
                            ? uiLang === 'fa' ? 'پایگاه اصلی' : 'Primary'
                            : uiLang === 'fa' ? 'دسترسی مشترک' : 'Shared'}
                        </span>
                      </div>
                    </div>
                  </div>
                  {asset.target.kind === 'english_lab' ? (
                    isRtl ? (
                      <ArrowLeft className="w-3.5 h-3.5 text-[#007AFF] shrink-0 mt-0.5" />
                    ) : (
                      <ArrowRight className="w-3.5 h-3.5 text-[#007AFF] shrink-0 mt-0.5" />
                    )
                  ) : (
                    <ExternalLink className="w-3.5 h-3.5 text-[#647783] shrink-0 mt-0.5" />
                  )}
                </button>
              ))}
            </div>
          )}
        </section>
        </div>
      </div>
    );
  }

  // =========================================================================
  // OVERVIEW PORTAL VIEW FOR ALL 11 FACULTIES (#faculties)
  // =========================================================================
  return (
    <div className="space-y-6">
      {/* Liquid Glass University Faculties Header */}
      <section className="lg-card rounded-[28px] p-5 sm:p-6 lg:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h1 className="uni-h1">
              {t(`${stats.totalFaculties} دانشکده تخصصی دانشگاه عمران`, `${stats.totalFaculties} Civil Engineering Faculties`)}
            </h1>
            <p className="uni-lead">
              {t(
                `تمامی درسنامه‌های جامع دانشگاهی، ۱۶۴ ماژول تعاملی و آزمایشگاه‌های محاسباتی در ${stats.totalFaculties} دانشکده منظم سازمان‌دهی شده‌اند.`,
                `All comprehensive university lessons, 164 interactive modules, and engineering solvers organized across ${stats.totalFaculties} faculties.`
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#647783] dark:text-[#94A8B6] font-mono-tabular shrink-0">
            <span><strong className="text-[#173B59] dark:text-white">{stats.totalFaculties}</strong> {uiLang === 'fa' ? 'دانشکده' : 'Faculties'}</span>
            <span><strong className="text-[#173B59] dark:text-white">{stats.totalSubtopics}</strong> {uiLang === 'fa' ? 'سرفصل' : 'Topics'}</span>
            <span><strong className="text-[#007AFF]">164</strong> {uiLang === 'fa' ? 'ماژول' : 'Modules'}</span>
          </div>
        </div>

        {/* Resume Last Studied Lesson Strip */}
        {lastStudied && (() => {
          const rFac = getFacultyById(lastStudied.facultyId);
          if (!rFac) return null;
          const rLesson = allCachedLessons[lastStudied.lessonId];
          const rSub = rFac.subtopics.find(
            (s) => s.lessonId === lastStudied.lessonId || s.id === lastStudied.lessonId
          );
          const resumeTitleFa = rLesson?.titleFa || rSub?.titleFa || rFac.titleFa;
          const resumeTitleEn = rLesson?.titleEn || rSub?.titleEn || rFac.titleEn;
          const resumeTargetId = rLesson?.subtopicId || rSub?.lessonId || lastStudied.lessonId;
          return (
            <div className="lg-surface rounded-[20px] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <div className="text-xs font-semibold text-[#173B59] dark:text-[#64B5FF]">
                  {t('ادامه آخرین مطالعه', 'Continue Reading')} · <span className="font-mono-tabular">{rFac.code}</span>
                </div>
                <div className="text-sm font-bold text-[#1A242D] dark:text-white truncate">
                  {langMode === 'en' ? resumeTitleEn : resumeTitleFa}
                </div>
              </div>
              <UniversityGlassButton
                material="tinted"
                size="md"
                icon={<Play className="w-3.5 h-3.5" />}
                iconPosition="start"
                onClick={() => onSelectFaculty(rFac.id, resumeTargetId)}
                className="bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-bold shrink-0"
              >
                {uiLang === 'fa' ? 'ادامه درس' : 'Resume'}
              </UniversityGlassButton>
            </div>
          );
        })()}

        {/* Search & Official Liquid Glass Filter Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-4 border-t border-[#647783]/15 dark:border-[#243B4E]">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#647783] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                uiLang === 'fa'
                  ? 'جستجو در دانشکده‌ها و دروس (بتن، خاک، پل...)'
                  : 'Search faculties or topics (concrete, soil, bridge...)'
              }
              className="uni-input !ps-10 !pe-3.5 !rounded-full"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 max-w-full">
            <div className="overflow-x-auto no-scrollbar max-w-full">
              <UniversityGlassTabs<'all' | FacultyReadiness>
                aria-label={uiLang === 'fa' ? 'فیلتر وضعیت دانشکده‌ها' : 'Filter faculty status'}
                size="md"
                value={readinessFilter}
                onValueChange={setReadinessFilter}
                options={[
                  { value: 'all', label: uiLang === 'fa' ? `همه (${stats.totalFaculties})` : `All (${stats.totalFaculties})` },
                  { value: 'active', label: uiLang === 'fa' ? 'هسته فعال' : 'Core Active' },
                  { value: 'partial', label: uiLang === 'fa' ? 'ابزار مشترک' : 'Shared Tools' },
                  { value: 'roadmap', label: uiLang === 'fa' ? 'فازهای بعدی' : 'Upcoming' },
                ]}
              />
            </div>

            <UniversityGlassButton
              material="clear"
              size="md"
              icon={<Compass className="w-4 h-4 text-[#173B59] dark:text-[#7CC4FF]" />}
              iconPosition="start"
              onClick={onOpenAllChapters}
              className="text-[#0F273B] dark:text-[#E6EDF3]"
            >
              {uiLang === 'fa' ? '۱۶ فصل مقاومت' : '16 Chapters'}
            </UniversityGlassButton>
          </div>
        </div>
      </section>

      {/* Architectural Liquid Glass 13-Faculty Entry Grid */}
      {filteredFaculties.length === 0 ? (
        <div className="lg-card rounded-[26px] p-10 text-center text-sm text-[#647783] dark:text-[#94A8B6]">
          {uiLang === 'fa' ? 'دانشکده یا سرفصلی مطابق جستجو یافت نشد.' : 'No matching faculty or subtopic found.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 sm:gap-5">
          {filteredFaculties.map((fac, idx) => {
            const connectedCount = fac.subtopics.filter((s) => s.status !== 'upcoming').length;
            const totalLessons = fac.subtopics.length;
            const coveragePct = totalLessons > 0 ? Math.round((connectedCount / totalLessons) * 100) : 0;
            const enterDelayMs = Math.min(idx * 24, 192);

            return (
              <button
 key={`${readinessFilter}-${fac.id}`}
 type="button"
 onClick={() => onSelectFaculty(fac.id)}
 onPointerMove={handleIosCardPointerMove}
 style={{ '--ios-enter-delay': `${enterDelayMs}ms` } as React.CSSProperties}
 className={`${getBalancedMd2Xl3Span(idx, filteredFaculties.length)} lg-faculty-card ios-card-enter group text-start rounded-[26px] p-5 sm:p-6 flex flex-col justify-between gap-4 cursor-pointer`}
 >
                <FacultyCardHoverChrome isRtl={isRtl} />

                <div className="relative z-10 space-y-3.5">
                  {/* Top Row: Bespoke Emblem Medallion + Code & Lesson Coverage */}
                  <div className="flex items-start gap-3">
                    <FacultyEmblemBadge facultyId={fac.id} size="md" />
                    <div className="min-w-0 flex-1 space-y-0.5 pt-0.5">
                      <div className="flex items-center justify-between gap-2 text-xs font-mono-tabular">
                        <span className="font-bold text-[#173B59] dark:text-[#64B5FF]">
                          {String(fac.num).padStart(2, '0')} · {fac.code}
                        </span>
                        <span className="text-[#566C7B] dark:text-[#94A8B6]">
                          {connectedCount}/{totalLessons} {uiLang === 'fa' ? 'درس' : 'lessons'}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#566C7B] dark:text-[#94A8B6] truncate">
                        {fac.readiness === 'active'
                          ? uiLang === 'fa' ? 'هسته فعال دانشگاهی' : 'Core Active Faculty'
                          : fac.readiness === 'partial'
                          ? uiLang === 'fa' ? 'درسنامه و ابزار فعال' : 'Active Lessons & Tools'
                          : uiLang === 'fa' ? `برنامه فاز ${fac.targetPhase}` : `Phase ${fac.targetPhase} Track`}
                      </div>
                    </div>
                  </div>

                  {/* Title, Subtitle & Description */}
                  <div className="space-y-1">
                    <h2 className="text-base font-bold text-[#0F273B] dark:text-white group-hover:text-[#173B59] dark:group-hover:text-[#7CC4FF] transition-colors duration-200 leading-snug">
                      {langMode === 'en' ? fac.titleEn : fac.titleFa}
                    </h2>
                    {langMode === 'bi' && (
                      <div className="text-xs font-medium text-[#566C7B] dark:text-[#94A8B6] truncate" dir="ltr">
                        {fac.titleEn}
                      </div>
                    )}
                    <p className="text-[13px] sm:text-sm text-[#1A242D]/85 dark:text-[#D5E1EC] leading-[1.8] line-clamp-2 pt-0.5">
                      {langMode === 'en' ? fac.summaryEn : fac.summaryFa}
                    </p>
                  </div>

                  <p className="text-xs text-[#566C7B] dark:text-[#94A8B6] leading-relaxed line-clamp-1">
                    {fac.subtopics
                      .slice(0, 3)
                      .map((st) => (langMode === 'en' ? st.titleEn : st.titleFa))
                      .join(' · ')}
                  </p>
                </div>

                {/* Bottom Action & Coverage Bar */}
                <div className="relative z-10 space-y-3 pt-2 border-t border-[#0F273B]/8 dark:border-white/10">
                  <svg
                    viewBox="0 0 100 2.5"
                    preserveAspectRatio="none"
                    className="w-full h-[2.5px] rounded-full overflow-hidden block"
                    aria-hidden="true"
                  >
                    <rect
                      x="0"
                      y="0"
                      width="100"
                      height="2.5"
                      className="fill-[#0F273B]/10 dark:fill-white/12"
                    />
                    <rect
                      x={isRtl ? 100 - Math.max(coveragePct, 12) : 0}
                      y="0"
                      width={Math.max(coveragePct, 12)}
                      height="2.5"
                      className="fill-[#007AFF] dark:fill-[#64B5FF] opacity-80 group-hover:opacity-100 transition-opacity duration-300"
                    />
                  </svg>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-[#566C7B] dark:text-[#94A8B6] font-mono-tabular">
                      {fac.canonicalAssets.length} {uiLang === 'fa' ? 'آزمایشگاه و منبع' : 'labs & assets'}
                    </span>
                    <span className="lg-btn-tinted min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-[#007AFF] group-hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:group-hover:bg-[#3291FF] dark:text-white transition-colors duration-250 whitespace-nowrap">
                      <span>{uiLang === 'fa' ? 'ورود به دانشکده' : 'Open Faculty'}</span>
                      {isRtl ? (
                        <ArrowLeft className="w-3.5 h-3.5 text-current ios-arrow-glide-rtl" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 text-current ios-arrow-glide-ltr" />
                      )}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
});
FacultiesPortalView.displayName = 'FacultiesPortalView';
