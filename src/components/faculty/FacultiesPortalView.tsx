import { AsphaltLabLauncher } from '../asphalt-lab/AsphaltLabLauncher';
import { StrengthLabLauncher } from '../strength-lab/StrengthLabLauncher';
import { SoilLabLauncher } from '../soil-lab/SoilLabLauncher';
import React, { Suspense, memo, useCallback, useEffect, useMemo, useState } from 'react';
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
  Cpu,
  ExternalLink,
  GraduationCap,
  Layers,
  Lightbulb,
  Link2,
  Sparkles,
  TableProperties,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';
import { lazyWithRetry } from '../../platform/loading/lazy_import';
const UniversityLessonView = lazyWithRetry(() =>
  import('../lesson/UniversityLessonView').then((m) => ({ default: m.UniversityLessonView }))
);
import type { MechanicsModules } from '../mechanics/studio/School';
const MechanicsSchool = lazyWithRetry(() => import('../mechanics/studio/School'));
const StaticsMechanicsCoreHub = lazyWithRetry(() =>
  import('../mechanics/StaticsMechanicsCoreHub').then((m) => ({ default: m.StaticsMechanicsCoreHub }))
);
const HighwayCoreHub = lazyWithRetry(() =>
  import('../highway/HighwayCoreHub').then((m) => ({ default: m.HighwayCoreHub }))
);
const GeotechCoreHub = lazyWithRetry(() =>
  import('../geotech/GeotechCoreHub').then((m) => ({ default: m.GeotechCoreHub }))
);
const StructuralCoreHub = lazyWithRetry(() =>
  import('../structural/StructuralCoreHub').then((m) => ({ default: m.StructuralCoreHub }))
);
const ConcreteCoreHub = lazyWithRetry(() =>
  import('../concrete/ConcreteCoreHub').then((m) => ({ default: m.ConcreteCoreHub }))
);
const SteelCoreHub = lazyWithRetry(() =>
  import('../steel/SteelCoreHub').then((m) => ({ default: m.SteelCoreHub }))
);
const SeismicCoreHub = lazyWithRetry(() =>
  import('../seismic/SeismicCoreHub').then((m) => ({ default: m.SeismicCoreHub }))
);
const WaterCoreHub = lazyWithRetry(() =>
  import('../water/WaterCoreHub').then((m) => ({ default: m.WaterCoreHub }))
);
const MathCoreHub = lazyWithRetry(() =>
  import('../math/MathCoreHub').then((m) => ({ default: m.MathCoreHub }))
);
const ConstructionCoreHub = lazyWithRetry(() =>
  import('../construction/ConstructionCoreHub').then((m) => ({ default: m.ConstructionCoreHub }))
);
const SpecialStructuresCoreHub = lazyWithRetry(() =>
  import('../fac11/SpecialStructuresCoreHub').then((m) => ({ default: m.SpecialStructuresCoreHub }))
);
import type { EnglishExternalNavRequest, EnglishHubTab } from '../english/EnglishCoreHub';
const EnglishCoreHub = lazyWithRetry(() =>
  import('../english/EnglishCoreHub').then((m) => ({ default: m.EnglishCoreHub }))
);
const FacultyIntroPodcast = lazyWithRetry(() =>
  import('./FacultyIntroPodcast').then((m) => ({ default: m.FacultyIntroPodcast }))
);
import { FacultySidebarNav } from './FacultySidebarNav';
import { UniversityGlassButton } from '../university-glass';
import { FacultyOverviewHeader } from './FacultyOverviewHeader';
import { MobileStudyDetails, MobileStudyNav, useStudySection } from '../ui/MobileStudyNav';
import { MobileSyllabus } from '../ui/MobileSyllabus';
import { FacultyDirectory } from './FacultyDirectory';
import {
  getBalancedMd2Lg3Span,
  getBalancedSm2Lg3Span,
} from '../ui/UniversityUiPrimitives';
import {
  STUDY_PROGRESS_EVENT,
  buildFacultyCurriculum,
  getFac13CompletedTargetIds,
  readCompletedLessonIds,
  readLastStudiedLesson,
  resolveFac13ActiveNodeKey,
  type FacultyCurriculumNode,
} from '../../lib/learning/study_progress';
import { readEnglishLearnerState } from '../../lib/english/english_progress';
import { FACULTY_FOUNDATIONS } from '../../data/faculty_foundations';
import {
  hasFacultyLessonsLoader,
  prefetchFacultyLessons,
  useFacultyLessons,
} from '../../lib/faculty/faculty_lessons_loader';
import type { StandardUniversityLesson } from '../../data/university_lessons_types';
import {
  getFacultyById,
  type FacultyAssetLink,
  type FacultyAssetTarget,
} from '../../data/university_faculties';

interface FacultiesPortalViewProps {
  getMechanicsModules?: MechanicsModules;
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
  getMechanicsModules,
  completedModuleKeys = [],
  chapterModuleKeysMap = {},
  onOpenChapter,
  onOpenAdvancedTopic,
  onOpenHome,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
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
  const { active: facultyPane, select: scrollToSection } = useStudySection(
    selectedFacultyId ?? '',
    selectedFacultyId === 'fac11' || selectedFacultyId === 'fac07' ? 'faculty-studio-section' : 'faculty-syllabus-section'
  );
  const [steelLabRequest, setSteelLabRequest] = useState(0);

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
    scrollToSection('faculty-studio-section');
  }, [scrollToSection]);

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

  const activeFaculty = useMemo(
    () => (selectedFacultyId ? getFacultyById(selectedFacultyId) : null),
    [selectedFacultyId]
  );

  const {
    lessons: activeFacultyLessons,
    allCachedLessons,
    loading: lessonsLoading,
    error: lessonsLoadError,
    retry: retryLessonsLoad,
  } = useFacultyLessons(activeFaculty?.id ?? null, selectedLessonId);

  const resolvedLessonKey = selectedLessonId
    ? activeFacultyLessons[selectedLessonId]
      ? selectedLessonId
      : activeFaculty?.subtopics.find((s) => s.id === selectedLessonId)?.lessonId || selectedLessonId
    : null;
  const activeLesson = resolvedLessonKey ? activeFacultyLessons[resolvedLessonKey] || null : null;

  const lessonNotFound =
    Boolean(activeFaculty && selectedLessonId && !activeLesson) &&
    !lessonsLoading &&
    !lessonsLoadError &&
    hasFacultyLessonsLoader(activeFaculty?.id);
  const lessonsBanner = lessonsLoadError ? (
    <div
      role="alert"
      data-testid="lessons-load-error-banner"
      className="rounded-2xl border border-red-300 dark:border-red-800/80 bg-red-50 dark:bg-red-950/40 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-red-950 dark:text-red-100"
    >
      <p className="leading-relaxed">
        {langMode === 'en'
          ? 'The lesson bank could not be loaded. Check your connection and try again.'
          : 'بارگذاری بانک درس‌ها ممکن نشد؛ اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.'}
      </p>
      <button
        type="button"
        data-testid="retry-lessons-load-btn"
        onClick={retryLessonsLoad}
        className="min-h-[44px] max-w-full px-4 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-bold shrink-0 transition-colors cursor-pointer whitespace-normal text-center self-start sm:self-auto"
      >
        {langMode === 'en' ? 'Retry loading lessons' : 'تلاش دوباره برای بارگذاری درس‌ها'}
      </button>
    </div>
  ) : lessonNotFound && activeFaculty ? (
    <div
      role="alert"
      data-testid="lesson-not-found-banner"
      className="rounded-2xl border border-amber-400/60 dark:border-amber-500/45 bg-amber-50/75 dark:bg-amber-950/30 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-amber-950 dark:text-amber-100"
    >
      <p className="leading-relaxed">
        {langMode === 'en'
          ? 'This lesson was not found — the link may be outdated or mistyped. Browse the faculty lessons instead.'
          : 'این درس پیدا نشد؛ شاید لینک قدیمی یا اشتباه باشد. از فهرست درس‌های دانشکده ادامه بدهید.'}
      </p>
      <button
        type="button"
        data-testid="lesson-not-found-cta"
        onClick={() => onSelectFaculty(activeFaculty.id, null)}
        className="min-h-[44px] max-w-full px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold shrink-0 transition-colors cursor-pointer whitespace-normal text-center self-start sm:self-auto"
      >
        {langMode === 'en' ? `Go to ${activeFaculty.titleEn}` : `رفتن به نمای ${activeFaculty.titleFa}`}
      </button>
    </div>
  ) : null;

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
          ? `بخش ${(nodeIdx + 1).toLocaleString('fa-IR')} از ${curriculumNodes.length.toLocaleString('fa-IR')}`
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

        <div className="flex-1 min-w-0 w-full space-y-3">
          {lessonsBanner}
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
    const assetMap = new Map<string, FacultyAssetLink>(
      activeFaculty.canonicalAssets.map((a) => [a.id, a])
    );
    const foundation = FACULTY_FOUNDATIONS[activeFaculty.id];
    const integratedChapters = curriculumNodes.filter((n) => n.kind === 'chapter');
    const hasStudio = activeFaculty.id !== 'fac09';
    const sections = activeFaculty.id === 'fac11' || activeFaculty.id === 'fac07'
      ? [
          { id: 'faculty-studio-section', label: activeFaculty.id === 'fac07'
            ? (isRtl ? 'چوپرا' : 'Chopra') : (isRtl ? 'شروع و مسیرها' : 'Start & Paths') },
          { id: 'faculty-syllabus-section', label: isRtl ? 'درس‌ها' : 'Courses' },
          { id: 'faculty-textbook-section', label: isRtl ? 'مبانی' : 'Basics' },
          { id: 'faculty-tools-section', label: isRtl ? 'ابزارها' : 'Tools' },
        ]
      : [
          { id: 'faculty-syllabus-section', label: isRtl ? 'درس‌ها' : 'Courses' },
          { id: 'faculty-textbook-section', label: isRtl ? 'مبانی' : 'Basics' },
          ...(hasStudio ? [{ id: 'faculty-studio-section', label: isRtl ? 'استودیو' : 'Studio' }] : []),
          { id: 'faculty-tools-section', label: isRtl ? 'ابزارها' : 'Tools' },
        ];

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

        <div data-school={activeFaculty.id} className="faculty-study flex-1 min-w-0 w-full space-y-3 lg:space-y-6">
          <FacultyOverviewHeader
            key={activeFaculty.id}
            mechanics={activeFaculty.id === 'fac01' ? (
              <Suspense fallback={<div className="h-96 rounded-3xl lg-card" />}>
                <MechanicsSchool
                  lang={langMode}
                  modules={getMechanicsModules}
                  finished={completedModuleKeys}
                  studied={completedLessonIds}
                  openLesson={id => onSelectFaculty('fac01', id)}
                  openChapter={chapterId => onNavigateAsset({kind: 'chapter', chapterId})}
                />
              </Suspense>
            ) : undefined}
            faculty={activeFaculty}
            langMode={langMode}
            nodes={curriculumNodes}
            completed={activeFaculty.id === 'fac13' ? fac13CompletedIds : completedLessonIds}
            lastLessonId={lastStudied?.facultyId === activeFaculty.id ? lastStudied.lessonId : undefined}
            loading={lessonsLoading}
            onSelectFaculty={onSelectFaculty}
            onStudy={handleSelectCurriculumNode}
            onJump={scrollToSection}
            onOutline={handleOpenMobileOutline}
            onSteelLab={() => {
              scrollToSection('faculty-studio-section', false);
              setSteelLabRequest(request => request + 1);
            }}
            onOpenHome={onOpenHome}
            onOpenCivilIntro={onOpenCivilIntro}
          />

          <Suspense fallback={<div className="h-72 rounded-3xl lg-card animate-pulse" />}>
            <FacultyIntroPodcast facultyId={activeFaculty.id} isFa={isRtl} />
          </Suspense>

          {lessonsBanner}

          <MobileStudyNav label={isRtl ? 'بخش‌های دانشکده' : 'Faculty sections'} items={sections}
            active={facultyPane} select={scrollToSection} />

        {hasStudio && (
        <div id="faculty-studio-section" className="study-pane faculty-hub-shell" tabIndex={-1}
          data-study-inactive={facultyPane !== 'faculty-studio-section'}>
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
              connectionsRequest={steelLabRequest}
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
              }}
            />
          </Suspense>
        )}

        {/* ================================================================= */}
        {/* SPECIAL STRUCTURES ENTRY HUB — FACULTY 11 (fac11)                 */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac11' && (
          <Suspense
            fallback={
              <div className="min-h-[380px] bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3] animate-pulse">
                {langMode === 'en'
                  ? 'Loading Special Structures Hub...'
                  : 'در حال بارگذاری استودیوی دانشکده سازه‌های خاص...'}
              </div>
            }
          >
            <SpecialStructuresCoreHub
              langMode={langMode}
              lessonsMap={activeFacultyLessons}
              completedLessonIds={completedLessonIds}
              lastLessonId={lastStudied?.facultyId === 'fac11' ? lastStudied.lessonId : undefined}
              onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
              onOpenCalculatorMode={(specialMode) =>
                onNavigateAsset({
                  kind: 'calculator',
                  calcId: 'special_structures_lab',
                  specialMode,
                })
              }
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
              }}
              onNavigateAsset={onNavigateAsset}
              onOpenMechanicsIntro={onOpenMechanicsIntro}
            />
          </Suspense>
        )}

        {/* ================================================================= */}
        </div>
        )}
        {/* SECTION 1 (FIRST): PLAIN-LANGUAGE DESCRIPTIVE TEXTBOOK & THEORY   */}
        {/* ================================================================= */}
        <section
          id="faculty-textbook-section"
          data-study-inactive={facultyPane !== 'faculty-textbook-section'}
          tabIndex={-1}
          className="study-pane scroll-mt-20 uni-panel p-4 sm:p-6 lg:p-7 space-y-6"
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
            <div className="faculty-editorial-note lg:uni-inset p-4 sm:p-5 space-y-2.5 h-full">
              <div className="text-sm lg:text-xs font-bold text-[#173B59] dark:text-[#7CC4FF] flex items-center gap-2">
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
            <div className="rounded-2xl lg:rounded-xl border border-[#007AFF]/20 dark:border-[#64B5FF]/22 bg-[#F2F8FF]/90 dark:bg-[#132638]/90 p-4 sm:p-5 space-y-2.5 h-full">
              <div className="text-sm font-bold text-[#005BBF] dark:text-[#7CC4FF] flex items-center gap-2">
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
                key={`${activeFaculty.id}:${sec.num}`}
                className="py-3 lg:py-6 first:pt-2 last:pb-0"
              >
                <MobileStudyDetails id={`faculty-unit-${sec.num}`}
                  label={isRtl ? `درس ${sec.num} · ${sec.titleFa}` : `Unit ${sec.num} · ${sec.titleEn}`}>
                <div data-study-inactive={langMode !== 'bi'} className="space-y-1">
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

                  <div className="lg:col-span-5 space-y-4 lg:space-y-3 min-w-0">
                    {(sec.everydayExampleFa || sec.everydayExampleEn) && (
                      <div className="border-s-[3px] border-[#007AFF]/50 dark:border-[#64B5FF]/55 ps-4 py-1 lg:border-s-0 lg:uni-inset lg:px-4 lg:py-3 text-[15.5px] lg:text-[13px] text-[#172B3C]/90 dark:text-[#D5E1EC] leading-[1.95] lg:leading-[1.8]">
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
                      <div className="rounded-2xl lg:rounded-xl border border-[#173B59]/12 dark:border-white/12 bg-white/95 dark:bg-[#0D1E2E] p-4 space-y-2.5">
                        <div dir="ltr" className="text-center text-[#173B59] dark:text-[#7CC4FF] overflow-x-auto py-1">
                          <TextbookMath expr={sec.formulaLatex} displayMode size="sm" />
                        </div>
                        {(sec.formulaMeaningFa || sec.formulaMeaningEn) && (
                          <div className="text-sm lg:text-xs text-[#4B6478] dark:text-[#A4BACB] leading-relaxed pt-2.5 border-t uni-divider">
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

                    <div className="rounded-2xl lg:rounded-xl bg-[#EEF5FC] dark:bg-[#13283C] border-s-[3px] border-[#007AFF] dark:border-[#64B5FF] lg:border lg:border-[#173B59]/18 lg:dark:border-[#243B4E] px-4 py-3.5 text-[15.5px] lg:text-[13px] text-[#102B42] dark:text-[#EAF2FA] leading-[1.95] lg:leading-[1.8]">
                      <strong className="font-extrabold text-[#005BBF] dark:text-[#7CC4FF]">
                        {uiLang === 'fa' ? 'نکته کلیدی: ' : 'Key Takeaway: '}
                      </strong>
                      <RichMathText text={langMode === 'en' ? sec.keyIdeaEn : sec.keyIdeaFa} />
                    </div>
                  </div>
                </div>
                </MobileStudyDetails>
              </article>
            ))}
          </div>

          <div className="pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 border-t uni-divider">
            <span className="uni-muted">
              {t(
                'برای ادامه، یک درس تخصصی یا آزمایشگاه محاسباتی را انتخاب کن.',
                'Continue with a lesson or try a calculator.'
              )}
            </span>
            <UniversityGlassButton
              size="md"
              material="tinted"
              onClick={() => scrollToSection('faculty-syllabus-section')}
              className="w-full sm:w-auto justify-center min-h-[48px] bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0EA5E9] dark:hover:bg-[#38BDF8] dark:text-[#04182B]"
            >
              {uiLang === 'fa' ? 'رفتن به درس‌ها' : 'Go to courses'}
            </UniversityGlassButton>
          </div>
        </section>

        {/* ================================================================= */}
        {/* SECTION 2 (SECOND): APPROVED SYLLABUS & UNIVERSITY LESSONS GRID   */}
        {/* ================================================================= */}
        <section
          id="faculty-syllabus-section"
          data-study-inactive={facultyPane !== 'faculty-syllabus-section'}
          tabIndex={-1}
          className="study-pane scroll-mt-20 uni-panel p-4 sm:p-6 lg:p-7 space-y-5"
        >
          <MobileSyllabus key={activeFaculty.id} langMode={langMode} nodes={curriculumNodes}
            completed={activeFaculty.id === 'fac13' ? fac13CompletedIds : completedLessonIds}
            loading={lessonsLoading} onStudy={handleSelectCurriculumNode}>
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
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tabular text-xs font-bold text-[#526D82] dark:text-[#9FC2DF]">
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
                            msc_graduate: { fa: 'ارشد · تحصیلات تکمیلی', en: 'MSc · Graduate' },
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
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          isDone
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : sub.status === 'active'
                            ? 'text-[#173B59] dark:text-[#9AC0DC]'
                            : sub.status === 'shared_tool'
                            ? 'text-[#0066D6] dark:text-[#64B5FF]'
                            : 'text-[#647783] dark:text-[#94A8B6]'
                        }`}
                      >
                        {isDone && <CheckCircle2 className="w-3.5 h-3.5" />}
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
                    <div className="text-[15.5px] lg:text-sm font-bold text-[#173B59] dark:text-white leading-snug">
                      {langMode === 'en' ? sub.titleEn : sub.titleFa}
                    </div>
                    {langMode === 'bi' && (
                      <div className="text-xs text-[#647783] dark:text-[#94A8B6]" dir="ltr">
                        {sub.titleEn}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {sub.hasLesson && (lessonsLoading || Boolean(activeFacultyLessons[lessonKey])) && (
                      <button
                        type="button"
                        onClick={() => onSelectFaculty(activeFaculty.id, lessonKey)}
                        className="lg-btn-tinted inline-flex items-center justify-between gap-2 flex-1 min-h-11 lg:min-h-0 px-3.5 py-2 lg:py-1.5 rounded-full text-sm lg:text-xs font-bold bg-[#0066D6] hover:bg-[#0055B3] text-white dark:bg-[#0062CC] dark:hover:bg-[#0052AD] dark:text-white cursor-pointer transition-colors"
                      >
                        <span className="truncate">{uiLang === 'fa' ? 'درسنامه جامع' : 'Full Lesson'}</span>
                        {isRtl ? <ArrowLeft className="w-4 h-4 lg:w-3.5 lg:h-3.5 text-current shrink-0" /> : <ArrowRight className="w-4 h-4 lg:w-3.5 lg:h-3.5 text-current shrink-0" />}
                      </button>
                    )}
                    {activeFaculty.id === 'fac13' && FAC13_SUBTOPIC_ROUTE_MAP[sub.id] && (
                      <button
                        type="button"
                        onClick={() => openFac13Subtopic(sub.id)}
                        className="lg-btn-tinted inline-flex items-center justify-between gap-2 flex-1 min-h-11 lg:min-h-0 px-3.5 py-2 lg:py-1.5 rounded-full text-sm lg:text-xs font-bold bg-[#0066D6] hover:bg-[#0055B3] text-white dark:bg-[#0062CC] dark:hover:bg-[#0052AD] dark:text-white cursor-pointer transition-colors"
                      >
                        <span className="truncate">
                          {uiLang === 'fa'
                            ? FAC13_SUBTOPIC_ROUTE_MAP[sub.id].actionFa
                            : FAC13_SUBTOPIC_ROUTE_MAP[sub.id].actionEn}
                        </span>
                        {isRtl ? (
                          <ArrowLeft className="w-4 h-4 lg:w-3.5 lg:h-3.5 shrink-0" />
                        ) : (
                          <ArrowRight className="w-4 h-4 lg:w-3.5 lg:h-3.5 shrink-0" />
                        )}
                      </button>
                    )}
                    {linked ? (
                      <button
                        type="button"
                        onClick={() => onNavigateAsset(linked.target)}
                        className="lg-btn-clear inline-flex items-center justify-between gap-2 flex-1 min-h-11 lg:min-h-0 px-3.5 py-2 lg:py-1.5 rounded-full text-sm lg:text-xs font-semibold text-[#0F273B] dark:text-[#E6EDF3] cursor-pointer"
                      >
                        <span className="truncate">{formatAssetBadge(linked, uiLang)}</span>
                        {isRtl ? <ArrowLeft className="w-4 h-4 lg:w-3.5 lg:h-3.5 text-[#173B59] dark:text-[#7CC4FF] shrink-0" /> : <ArrowRight className="w-4 h-4 lg:w-3.5 lg:h-3.5 text-[#173B59] dark:text-[#7CC4FF] shrink-0" />}
                      </button>
                    ) : !sub.hasLesson ? (
                      <div className="text-xs text-[#647783] pt-0.5">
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
          </MobileSyllabus>
        </section>

        {/* ================================================================= */}
        {/* SECTION 3 (THIRD / LAST): CONNECTED CANONICAL LABS & TOOLS        */}
        {/* ================================================================= */}
        <section
          id="faculty-tools-section"
          data-study-inactive={facultyPane !== 'faculty-tools-section'}
          tabIndex={-1}
          className="study-pane scroll-mt-20 uni-panel p-4 sm:p-6 lg:p-7 space-y-5"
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

          {activeFaculty.id === 'fac04' && (
            <AsphaltLabLauncher lang={langMode} onOpenLesson={(id) => onSelectFaculty(activeFaculty.id, id)} />
          )}

          {activeFaculty.id === 'fac01' && <StrengthLabLauncher lang={langMode} />}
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
                  className={`${getBalancedMd2Lg3Span(assetIdx, activeFaculty.canonicalAssets.length)} text-start p-4 lg:p-3.5 rounded-2xl lg:rounded-xl border border-[#173B59]/12 dark:border-white/12 bg-white/92 dark:bg-[#112538]/92 lg:bg-[#F4F6F8]/70 lg:dark:bg-[#0B1722] hover:border-[#007AFF]/65 hover:bg-white dark:hover:bg-[#182C3F] transition-colors flex items-center justify-between gap-3 cursor-pointer`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="mt-0.5 shrink-0">{assetIcon(asset.target)}</div>
                    <div className="min-w-0 space-y-1">
                      <div className="text-[15px] lg:text-xs font-bold text-[#102B42] dark:text-white leading-snug">
                        {langMode === 'en' ? asset.labelEn : asset.labelFa}
                      </div>
                      {langMode === 'bi' && (
                        <div className="text-xs lg:text-[11px] text-[#647783] dark:text-[#94A8B6] truncate" dir="ltr">
                          {asset.labelEn}
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#4B6880] dark:text-[#9FC2DF]">
                        <span dir={uiLang === 'en' ? 'ltr' : 'rtl'} className="font-semibold text-[#005BBF] dark:text-[#7CC4FF]">
                          {formatAssetBadge(asset, uiLang)}
                        </span>
                        <span aria-hidden="true" className="opacity-45">·</span>
                        <span>
                          {asset.isPrimaryHome
                            ? uiLang === 'fa' ? 'پایگاه اصلی' : 'Primary'
                            : uiLang === 'fa' ? 'دسترسی مشترک' : 'Shared'}
                        </span>
                      </div>
                    </div>
                  </div>
                  {asset.target.kind === 'english_lab' ? (
                    isRtl ? (
                      <ArrowLeft className="w-4 h-4 text-[#007AFF] shrink-0" />
                    ) : (
                      <ArrowRight className="w-4 h-4 text-[#007AFF] shrink-0" />
                    )
                  ) : (
                    <ExternalLink className="w-4 h-4 text-[#526D82] dark:text-[#9FC2DF] shrink-0" />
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

  return (
    <FacultyDirectory
      langMode={langMode}
      completedLessonIds={completedLessonIds}
      lastStudied={lastStudied}
      onSelectFaculty={onSelectFaculty}
      onOpenCivilIntro={onOpenCivilIntro}
    />
  );
});
FacultiesPortalView.displayName = 'FacultiesPortalView';
