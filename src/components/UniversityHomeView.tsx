import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Calculator,
  Compass,
  Cpu,
  GraduationCap,
  Layers,
  Play,
  Sigma,
  TableProperties,
} from 'lucide-react';
import type { LangMode } from '../contracts/app';
import { pickLangText } from '../platform/bilingual';
import { BilingualSubtitle } from './BilingualSubtitle';
import {
  FacultyCardHoverChrome,
  FacultyEmblemBadge,
  handleIosCardPointerMove,
} from './FacultyEmblem';
import type { FacultyId } from '../data/university_faculties';
import type { CalculatorId } from '../contracts/calculator_modes';
import {
  HOME_CALCULATORS_COUNT,
  HOME_FAC12_ACTIVE_VIRTUAL_LABS_COUNT,
  HOME_FACULTIES_LITE,
  HOME_STATS,
  getHomeFacultyLiteById,
  readLastStudiedLessonLite,
} from '../data/home_catalog_lite';
import { START_HERE_EXPERIENCES, type StartHereTarget } from '../data/home_start_here';
import type { AnimationSceneId } from './StructuralAnimationStudio';
import type { AssignmentTab } from './NativeAssignmentsView';
import type { SpecialStructuresModeId } from '../lib/civil_calculators/special_structures_calculator';
import type { SeismicModeId } from '../lib/chopra/seismic_calculator';
import type { WaterEnvModeId } from '../lib/fluids/water_env_calculator';

import heroBridgeNightWebp from '../assets/images/hero_civil_campus_1796553683826.webp';
import heroBridgeNightAvif from '../assets/images/hero_bridge_night.avif';
import studioStructuralLabImg from '../assets/images/studio_structural_lab_1796553684402.webp';
import studioBridgeViaductImg from '../assets/images/studio_bridge_viaduct_1796553684719.webp';
import { getImageDeliveryAttrs } from '../platform/image_asset_policy';
import {
  UniversityGlassActionButton,
  UniversityGlassButton,
  UniversityGlassPlate,
  UniversityGlassTabs,
} from './university-glass';
import { lazyWithRetry, retryDynamicImport } from '../platform/lazy_import';
import { prefetchOnce } from '../lib/route_prefetch';

const preloadFacultiesPortalView = () => import('./FacultiesPortalView');

const LazyLiveEngineeringObservatory = lazyWithRetry(() =>
  import('./home/LiveEngineeringObservatory').then((m) => ({
    default: m.LiveEngineeringObservatory,
  }))
);

const FACULTY_SWEEP_PALETTE = ['#02458F', '#0066D6', '#007AFF', '#E5F2FF'] as const;

export interface HomeChapterSummary {
  id: string;
  num: number | null;
  faShort: string;
  enShort: string;
  subtitleFa?: string;
  subtitleEn?: string;
  done: number;
  total: number;
}

interface UniversityHomeViewProps {
  langMode: LangMode;
  theme?: 'light' | 'dark';
  heroAnimPhase?: number;
  chapters: HomeChapterSummary[];
  totalModulesCount: number;
  onOpenFaculties: (facId?: string | null, lessonId?: string | null) => void;
  onPrefetchFaculty?: (facId: string) => void;
  onOpenCivilIntro: () => void;
  onOpenIntro: () => void;
  onOpenChaptersOverview: () => void;
  onOpenChapter: (chId: string) => void;
  onOpenCalculators: (
    calcId?: CalculatorId,
    opts?: {
      seismicMode?: SeismicModeId;
      waterMode?: WaterEnvModeId;
      specialMode?: SpecialStructuresModeId;
    }
  ) => void;
  onOpenAnimations: (sceneId?: AnimationSceneId) => void;
  onOpenAppendices: () => void;
  onOpenAssignments: (tab?: AssignmentTab) => void;
  onOpenAdvanced: () => void;
}

type FacultyCluster = 'all' | 'foundations' | 'structures' | 'infra' | 'mgmt_special';

const CLUSTER_IDS: Record<Exclude<FacultyCluster, 'all'>, FacultyId[]> = {
  foundations: ['fac12', 'fac13', 'fac01'],
  structures: ['fac02', 'fac05', 'fac06', 'fac07'],
  infra: ['fac03', 'fac04', 'fac08'],
  mgmt_special: ['fac09', 'fac10', 'fac11'],
};

const UNIFIED_FACULTY_CODE = 'text-[#173B59] dark:text-[#64B5FF]';
const UNIFIED_FACULTY_HOVER = 'hover:border-[#007AFF]/80 dark:hover:border-[#64B5FF]/70';

export const UniversityHomeView: React.FC<UniversityHomeViewProps> = ({
  langMode,
  theme = 'light',
  chapters,
  totalModulesCount,
  onOpenFaculties,
  onPrefetchFaculty,
  onOpenCivilIntro,
  onOpenIntro,
  onOpenChaptersOverview,
  onOpenChapter,
  onOpenCalculators,
  onOpenAnimations,
  onOpenAppendices,
  onOpenAssignments,
  onOpenAdvanced,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const isDarkTheme = theme === 'dark';

  const [facultyCluster, setFacultyCluster] = useState<FacultyCluster>('all');

  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);
  const [labImgFailed, setLabImgFailed] = useState<boolean>(false);
  const [bridgeImgFailed, setBridgeImgFailed] = useState<boolean>(false);

  useEffect(() => {
    setHeroImgFailed(false);
  }, [isDarkTheme]);

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [mountObservatory, setMountObservatory] = useState<boolean>(
    () => typeof window === 'undefined'
  );
  const observatoryAnchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (mountObservatory) return;
    const node = observatoryAnchorRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setMountObservatory(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setMountObservatory(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [mountObservatory]);

  const stats = HOME_STATS;
  const activeMathLabsCount = HOME_FAC12_ACTIVE_VIRTUAL_LABS_COUNT;

  const completedModulesCount = useMemo(
    () => chapters.reduce((sum, ch) => sum + ch.done, 0),
    [chapters]
  );

  const lastStudied = useMemo(() => readLastStudiedLessonLite(), []);
  const lastStudiedFaculty = useMemo(
    () => (lastStudied ? getHomeFacultyLiteById(lastStudied.facultyId) ?? null : null),
    [lastStudied]
  );
  const [lastStudiedSubtopic, setLastStudiedSubtopic] = useState<{
    titleFa: string;
    titleEn: string;
  } | null>(null);

  useEffect(() => {
    if (!lastStudied || !lastStudiedFaculty) return;
    let active = true;
    void import('../data/university_faculties')
      .then(({ getFacultyById }) => {
        if (!active) return;
        const fac = getFacultyById(lastStudied.facultyId);
        const sub = fac?.subtopics.find(
          (s) => s.lessonId === lastStudied.lessonId || s.id === lastStudied.lessonId
        );
        if (sub) {
          setLastStudiedSubtopic({ titleFa: sub.titleFa, titleEn: sub.titleEn });
        }
      })
      .catch(() => {
        // Fallback to faculty title
      });
    return () => {
      active = false;
    };
  }, [lastStudied, lastStudiedFaculty]);

  const fac12Info = getHomeFacultyLiteById('fac12');
  const fac12ActiveLessons = fac12Info ? fac12Info.activeLessons : 58;

  const visibleFaculties = useMemo(() => {
    if (facultyCluster === 'all') return HOME_FACULTIES_LITE;
    const allowed = new Set<string>(CLUSTER_IDS[facultyCluster]);
    return HOME_FACULTIES_LITE.filter((f) => allowed.has(f.id));
  }, [facultyCluster]);

  const scrollToSection = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleOpenObservatory = () => {
    setMountObservatory(true);
    scrollToSection('live-observatory');
  };

  const handleSelectRoadmapCluster = (cluster: Exclude<FacultyCluster, 'all'>) => {
    setFacultyCluster(cluster);
    scrollToSection('faculties-directory');
  };

  const handleOpenStartHere = (target: StartHereTarget) => {
    switch (target.kind) {
      case 'civil_intro':
        onOpenCivilIntro();
        break;
      case 'calculator':
        onOpenCalculators(target.calcId);
        break;
      case 'faculty':
        onOpenFaculties(target.facultyId);
        break;
      case 'animations':
        onOpenAnimations(target.sceneId);
        break;
    }
  };

  const heroAvifSrc = isDarkTheme ? heroBridgeNightAvif : '/images/hero_bridge_day.avif';
  const heroWebpSrc = isDarkTheme ? heroBridgeNightWebp : '/images/civil_campus_panorama.webp';
  const heroDeliveryAttrs = getImageDeliveryAttrs('hero', 'panorama_16_9');

  const roadmapStages = useMemo(
    () =>
      [
        {
          num: '01',
          cluster: 'foundations' as const,
          codes: 'CE-000 · ENG-000 · CE-100',
          titleFa: 'پایه‌های ریاضی، زبان و مکانیک',
          titleEn: 'Math, English & Mechanics Core',
          descFa: 'ریاضیات مهندسی، زبان انگلیسی عمومی و تخصصی عمران، استاتیک و مقاومت مصالح',
          descEn: 'Calculus, linear algebra, General & Civil English, statics & mechanics of materials.',
        },
        {
          num: '02',
          cluster: 'structures' as const,
          codes: 'CE-200 · CE-500 · CE-600 · CE-700',
          titleFa: 'تحلیل و طراحی سازه و زلزله',
          titleEn: 'Structures & Earthquake',
          descFa: 'تحلیل ماتریسی و FEM، طراحی بتن‌آرمه، سازه‌های فولادی و دینامیک چوپرا',
          descEn: 'Matrix FEM analysis, reinforced concrete, steel design & seismic dynamics.',
        },
        {
          num: '03',
          cluster: 'infra' as const,
          codes: 'CE-300 · CE-400 · CE-800',
          titleFa: 'ژئوتکنیک، راه و منابع آب',
          titleEn: 'Geotech, Highways & Water',
          descFa: 'مکانیک خاک و مهندسی پی، طرح هندسی راه و ترافیک، هیدرولیک و هیدرولوژی',
          descEn: 'Soil mechanics, foundations, highway geometry, hydraulics & hydrology.',
        },
        {
          num: '04',
          cluster: 'mgmt_special' as const,
          codes: 'CE-900 · CE-950 · CE-990',
          titleFa: 'اجرا، ژئوماتیک و سازه‌های خاص',
          titleEn: 'Delivery, Geomatics & Special',
          descFa: 'نقشه‌برداری، مدیریت پروژه و متره، پل‌های دهانه‌بلند، تونل و برج‌ها',
          descEn: 'Surveying, construction management, long-span bridges & tunneling.',
        },
      ] as const,
    []
  );

  return (
    <div className="space-y-12 lg:space-y-16 pb-8">
      {/* =================================================================== */}
      {/* 1. MONUMENTAL ARCHITECTURAL UNIVERSITY CAMPUS ENTRANCE              */}
      {/* Daylight Pearl-Sky Architectural Glass (Light) / Twilight (Dark)    */}
      {/* =================================================================== */}
      <section className="relative overflow-hidden -mx-4 sm:mx-0 -mt-5 sm:mt-0 rounded-none sm:rounded-[32px] bg-gradient-to-br from-[#EAF3FC] via-[#F2F7FD] to-[#E2EEF9] dark:from-[#071529] dark:via-[#0A1B33] dark:to-[#0E2442] border-b sm:border border-[#007AFF]/14 dark:border-white/14 shadow-[0_24px_60px_-28px_rgba(15,39,59,0.20)] dark:shadow-[0_28px_64px_-24px_rgba(0,0,0,0.68)]">
        {/* Crown Architectural Hairline Accent */}
        <div
          className="h-[3px] w-full bg-gradient-to-l from-[#007AFF] via-[#64B5FF] to-[#0066D6]"
          aria-hidden="true"
        />

        {/* Subtle Architectural Blueprint Elevation Geometry Background */}
        <svg
          className={`hidden lg:block absolute inset-0 w-full h-full pointer-events-none ${!isRtl ? '-scale-x-100' : ''}`}
          viewBox="0 0 1280 560"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <pattern id="hero-monograph-grid" width="44" height="44" patternUnits="userSpaceOnUse">
              <path
                d="M 44 0 L 0 0 0 44"
                fill="none"
                stroke="#0066D6"
                strokeOpacity="0.065"
                strokeWidth="0.75"
              />
            </pattern>
            <linearGradient id="hero-monograph-mask-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="white" stopOpacity="0.18" />
              <stop offset="50%" stopColor="white" stopOpacity="0.75" />
              <stop offset="100%" stopColor="white" stopOpacity="1" />
            </linearGradient>
            <mask id="hero-monograph-mask">
              <rect width="1280" height="560" fill="url(#hero-monograph-mask-grad)" />
            </mask>
          </defs>
          <rect width="1280" height="560" fill="url(#hero-monograph-grid)" mask="url(#hero-monograph-mask)" />
          <g stroke="#007AFF" fill="none">
            <path d="M 28 72 L 28 28 L 72 28" strokeWidth="1.25" opacity="0.32" />
            <path d="M 1252 72 L 1252 28 L 1208 28" strokeWidth="1.25" opacity="0.32" />
            <circle cx="1175" cy="96" r="156" strokeWidth="0.8" strokeDasharray="3 6" opacity="0.16" />
          </g>
        </svg>

        {/* Main Hero Architectural Stage: Balanced 2-Column Split on Desktop, Full Frame on Mobile/Tablet */}
        <div className="relative z-10 px-4 sm:px-7 lg:px-10 pt-4 sm:pt-6 lg:pt-8 pb-4 sm:pb-6 space-y-6 lg:space-y-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 xl:gap-10 items-center">
            {/* Primary Editorial Column */}
            <div className="lg:col-span-6 order-2 lg:order-1 space-y-5 sm:space-y-6">
              {/* Bespoke Architectural University Crest Medallion + Clean Unboxed Identity Line */}
              <div className="flex items-center gap-3.5 sm:gap-4">
                <div
                  className="w-12 h-12 sm:w-13 sm:h-13 rounded-2xl lg-hero-plate p-1 ring-1 ring-[#007AFF]/18 dark:ring-[#7CC4FF]/45 flex items-center justify-center shrink-0 overflow-hidden"
                  aria-hidden="true"
                >
                  <img
                    src="/images/university_crest.webp"
                    alt=""
                    width={44}
                    height={44}
                    decoding="async"
                    className="w-full h-full rounded-xl object-cover"
                  />
                </div>

                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs sm:text-[13px] font-bold text-[#0066D6] dark:text-[#7CC4FF]">
                    {uiLang === 'fa'
                      ? 'دانشگاه دیجیتال مهندسی عمران'
                      : 'Digital University of Civil Engineering'}
                  </div>
                  <div className="text-[11px] sm:text-xs text-[#455F72] dark:text-[#C6D5E1] flex flex-wrap items-center gap-1.5 font-medium">
                    <span>
                      {uiLang === 'fa'
                        ? `${stats.totalFaculties} دانشکده تخصصی`
                        : `${stats.totalFaculties} Specialized Faculties`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{uiLang === 'fa' ? 'استاندارد بین‌المللی SI' : 'International SI Standard'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{uiLang === 'fa' ? 'شبیه‌سازی زنده و FEM' : 'Live Solvers & FEM'}</span>
                  </div>
                </div>
              </div>

              {/* Commanding Balanced Display Headline */}
              <div className="space-y-3">
                <h1 className="text-[1.75rem] sm:text-[2.35rem] lg:text-[2.65rem] xl:text-[2.85rem] font-bold text-[#0F273B] dark:text-white leading-[1.24] ltr:tracking-tight [text-wrap:balance]">
                  {langMode === 'en'
                    ? 'The Complete Interactive University of Civil Engineering'
                    : 'دانشگاه جامع و تعاملی مهندسی عمران'}
                </h1>

                <BilingualSubtitle
                  langMode={langMode}
                  fa="دانشگاه جامع و تعاملی مهندسی عمران"
                  en="Civil Engineering Digital University · Interactive Computation & Design"
                  className="text-sm font-medium text-[#3D586D] dark:text-[#B8CAD8]"
                />

                <p className="text-[14.5px] sm:text-[15.5px] text-[#284052] dark:text-[#DCE6EE] leading-[1.85] max-w-xl">
                  {langMode === 'en'
                    ? 'From foundational mathematics, statics, and mechanics of materials to 2D frame FEM, geotechnics, concrete, steel, seismic dynamics, and long-span bridges—crafted as one living engineering campus.'
                    : 'از نخستین معادلهٔ ریاضیات مهندسی، استاتیک و مقاومت مصالح تا تحلیل قاب FEM، مکانیک خاک، بتن‌آرمه، فولاد، دینامیک زلزله و پل‌های دهانه‌بلند — در یک پردیس دانشگاهی زنده و تعاملی.'}
                </p>
              </div>

              {/* Official Liquid Glass CTA Row */}
              <div className="relative isolate flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 pt-0.5">
                <UniversityGlassActionButton
                  size="lg"
                  material="tinted"
                  isRtl={isRtl}
                  className="w-full sm:w-auto bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-bold shadow-[0_12px_28px_-10px_rgba(0,122,255,0.48)]"
                  pendingLabel={
                    uiLang === 'fa' ? (
                      <span dir="rtl">در حال ورود به دانشکده‌ها…</span>
                    ) : (
                      'Entering Faculties…'
                    )
                  }
                  successLabel={
                    uiLang === 'fa' ? (
                      <span dir="rtl">خوش آمدید</span>
                    ) : (
                      'Entered'
                    )
                  }
                  resetAfter={2200}
                  onMouseEnter={() => {
                    prefetchOnce('view:faculties', preloadFacultiesPortalView);
                  }}
                  onAction={() =>
                    Promise.all([
                      retryDynamicImport(preloadFacultiesPortalView).catch(() => undefined),
                      new Promise<void>((resolve) => window.setTimeout(resolve, 420)),
                    ])
                  }
                  sweep={{
                    from: 'center',
                    colors: FACULTY_SWEEP_PALETTE,
                    tune: { gather: 850 },
                    change: () => onOpenFaculties(null),
                  }}
                >
                  {uiLang === 'fa' ? (
                    <span dir="rtl">ورود به {stats.totalFaculties} دانشکده</span>
                  ) : (
                    `Explore ${stats.totalFaculties} Faculties`
                  )}
                </UniversityGlassActionButton>

                <UniversityGlassButton
                  size="lg"
                  material="clear"
                  tint={0.5}
                  onClick={onOpenCivilIntro}
                  className="w-full sm:w-auto whitespace-nowrap"
                  icon={<GraduationCap className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF] shrink-0" />}
                  iconPosition="start"
                >
                  {pickLangText(langMode, 'شروع از صفر (پیش‌فصل ۰)', 'Start From Zero (Pre-Ch. 0)')}
                </UniversityGlassButton>
              </div>

              {/* Clean Compact Continue / Foundation Shortcut Bar (Subtle secondary contrast so Hero keeps one focal CTA) */}
              {lastStudied && lastStudiedFaculty ? (
                <div className="pt-3 border-t border-[#007AFF]/14 dark:border-white/14 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                  <div className="min-w-0 flex-1 text-[#3B5468] dark:text-[#C6D5E1]">
                    <span className="font-semibold text-[#0066D6] dark:text-[#7CC4FF]">
                      {uiLang === 'fa' ? 'ادامه آخرین مطالعه:' : 'Continue:'}{' '}
                    </span>
                    <span className="font-bold text-[#0F273B] dark:text-white">
                      {lastStudiedSubtopic
                        ? langMode === 'en'
                          ? lastStudiedSubtopic.titleEn
                          : lastStudiedSubtopic.titleFa
                        : langMode === 'en'
                          ? lastStudiedFaculty.titleEn
                          : lastStudiedFaculty.titleFa}
                    </span>
                    <span className="text-[#5B7384] dark:text-[#9AB1C2] ms-1.5 font-mono-tabular">
                      ({lastStudiedFaculty.code})
                    </span>
                  </div>
                  <UniversityGlassButton
                    size="sm"
                    material="clear"
                    cssOnly
                    onClick={() => onOpenFaculties(lastStudiedFaculty.id, lastStudied.lessonId)}
                    className="font-semibold text-[#0066D6] dark:text-[#7CC4FF] whitespace-nowrap"
                    icon={<Play className="w-3 h-3" />}
                    iconPosition="start"
                  >
                    {uiLang === 'fa' ? 'ادامه درس' : 'Resume'}
                  </UniversityGlassButton>
                </div>
              ) : (
                <div className="pt-3 border-t border-[#007AFF]/14 dark:border-white/14 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                  <div className="min-w-0 flex-1 text-[#3B5468] dark:text-[#C6D5E1]">
                    <span className="font-semibold text-[#0066D6] dark:text-[#7CC4FF]">
                      {uiLang === 'fa' ? 'شروع پیشنهادی:' : 'Foundation Core:'}{' '}
                    </span>
                    <span className="font-bold text-[#0F273B] dark:text-white">
                      {uiLang === 'fa'
                        ? `ریاضیات مهندسی (${fac12ActiveLessons} درس · ${activeMathLabsCount} آزمایشگاه)`
                        : `Engineering Math (${fac12ActiveLessons} lessons · ${activeMathLabsCount} labs)`}
                    </span>
                  </div>
                  <UniversityGlassButton
                    size="sm"
                    material="clear"
                    cssOnly
                    onClick={() => onOpenFaculties('fac12')}
                    className="font-semibold text-[#0066D6] dark:text-[#7CC4FF] whitespace-nowrap"
                    icon={<Sigma className="w-3.5 h-3.5 shrink-0" />}
                    iconPosition="start"
                  >
                    {uiLang === 'fa' ? 'دانشکده پایه (CE-000)' : 'Math Core (CE-000)'}
                  </UniversityGlassButton>
                </div>
              )}
            </div>

            {/* Responsive Uncropped Architectural Landmark Viewport (100% Full Bridge, Milad Tower & Alborz on Every Screen) */}
            <div className="lg:col-span-6 order-1 lg:order-2 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[540px] lg:max-w-[580px] aspect-[828/700] rounded-[24px] border border-white/85 dark:border-white/20 bg-[#DCE8F5] dark:bg-[#071529] shadow-[0_22px_50px_-18px_rgba(12,33,51,0.24)] dark:shadow-[0_26px_60px_-18px_rgba(0,0,0,0.75)] ring-1 ring-[#007AFF]/12 dark:ring-[#64B5FF]/15">
                {!heroImgFailed ? (
                  <picture key={isDarkTheme ? 'hero-night' : 'hero-day'}>
                    <source srcSet={heroAvifSrc} type="image/avif" />
                    <img
                      src={heroWebpSrc}
                      alt={
                        uiLang === 'fa'
                          ? 'نمای پانورامای پل کابلی و برج میلاد در کنار رشته‌کوه البرز — پردیس دیجیتال مهندسی عمران'
                          : 'Architectural panorama of the cable-stayed bridge, Milad Tower, and Alborz mountains'
                      }
                      loading={heroDeliveryAttrs.loading}
                      decoding={heroDeliveryAttrs.decoding}
                      fetchPriority={heroDeliveryAttrs.fetchPriority}
                      width={828}
                      height={700}
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover object-center block rounded-[24px]"
                    />
                  </picture>
                ) : (
                  <div className="w-full h-full rounded-[inherit] bg-gradient-to-br from-[#DCEAF7] via-[#C3DBEE] to-[#A6CBE5] dark:from-[#173B59] dark:via-[#102B42] dark:to-[#071529]" />
                )}
                {/* Crisp Specular Liquid Glass Frame Bezel Highlight (zero white bottom haze) */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/45 dark:ring-white/16"
                  aria-hidden="true"
                />
                <img
                  className="omran-c-hero"
                  src="/images/omran-c/hero.webp"
                  alt={uiLang === 'fa' ? 'عمران‌سی، راهنمای دانشگاه عمران' : 'Omran-C, your campus guide'}
                  width={486}
                  height={648}
                  decoding="async"
                />
              </div>
            </div>
          </div>


          {/* Full-Width 4-Column Refracting GlassCard Proof Dock Below Balanced Split */}
          <div>
            <UniversityGlassPlate
              cssOnly
              role="group"
              aria-label={uiLang === 'fa' ? 'آمار زنده دانشگاه عمران' : 'University Live Statistics'}
              className="rounded-[24px] px-5 sm:px-7 py-4 text-[#0F273B] dark:text-white"
            >
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-4 gap-x-6 lg:divide-x rtl:lg:divide-x-reverse lg:divide-[#0F273B]/10 dark:lg:divide-white/14">
                <button
 type="button"
 onClick={() => scrollToSection('faculties-directory')}
 className="text-start group cursor-pointer lg:pe-4"
 >
                  <div className="font-mono-tabular text-2xl sm:text-[1.75rem] font-bold text-[#0F273B] dark:text-white group-hover:text-[#0066D6] dark:group-hover:text-[#7CC4FF] transition-colors">
                    {stats.totalFaculties}
                  </div>
                  <div className="text-[11px] sm:text-xs text-[#455F72] dark:text-[#C6D5E1] mt-0.5 font-medium">
                    {pickLangText(langMode, 'دانشکده تخصصی عمران', 'Specialized Faculties')}
                  </div>
                </button>

                <button
 type="button"
 onClick={() => onOpenFaculties(null)}
 className="text-start group cursor-pointer lg:px-5"
 >
                  <div className="font-mono-tabular text-2xl sm:text-[1.75rem] font-bold text-[#0F273B] dark:text-white group-hover:text-[#0066D6] dark:group-hover:text-[#7CC4FF] transition-colors">
                    {stats.totalSubtopics}
                  </div>
                  <div className="text-[11px] sm:text-xs text-[#455F72] dark:text-[#C6D5E1] mt-0.5 font-medium">
                    {pickLangText(langMode, 'سرفصل و درسنامه تخصصی', 'University Curriculum Topics')}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenCalculators()}
                  className="text-start group cursor-pointer lg:px-5"
                >
                  <div className="font-mono-tabular text-2xl sm:text-[1.75rem] font-bold text-[#0066D6] dark:text-[#7CC4FF] group-hover:text-[#0F273B] dark:group-hover:text-white transition-colors">
                    {HOME_CALCULATORS_COUNT}
                  </div>
                  <div className="text-[11px] sm:text-xs text-[#455F72] dark:text-[#C6D5E1] mt-0.5 font-medium">
                    {pickLangText(
                      langMode,
                      `حل‌گر محاسباتی SI (+${activeMathLabsCount} آزمایشگاه ریاضی و ۳بعدی)`,
                      `SI Solvers (+${activeMathLabsCount} Math & 3D Labs)`
                    )}
                  </div>
                </button>

                <button
 type="button"
 onClick={() => onOpenFaculties('fac01')}
 className="text-start group cursor-pointer lg:ps-5"
 >
                  <div className="font-mono-tabular text-2xl sm:text-[1.75rem] font-bold text-[#0F273B] dark:text-white group-hover:text-[#0066D6] dark:group-hover:text-[#7CC4FF] transition-colors">
                    {totalModulesCount}
                  </div>
                  <div className="text-[11px] sm:text-xs text-[#455F72] dark:text-[#C6D5E1] mt-0.5 font-medium">
                    {pickLangText(
                      langMode,
                      `ماژول مقاومت مصالح (${completedModulesCount} تکمیل‌شده)`,
                      `Mechanics Modules (${completedModulesCount} completed)`
                    )}
                  </div>
                </button>
              </div>
            </UniversityGlassPlate>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 1.5. START HERE — 4 INSTANT EXPERIENCES FOR NEWCOMERS (RM-04)       */}
      {/* =================================================================== */}
      <section
        id="start-here"
        aria-labelledby="start-here-heading"
        className="scroll-mt-24 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <h2
              id="start-here-heading"
              className="text-xl sm:text-2xl font-bold text-[#173B59] dark:text-white"
            >
              {pickLangText(langMode, 'از اینجا شروع کنید — ۴ تجربهٔ فوری', 'Start Here — 4 Instant Experiences')}
            </h2>
            <BilingualSubtitle
              langMode={langMode}
              fa="از اینجا شروع کنید — ۴ تجربهٔ فوری"
              en="Start Here — 4 Instant Experiences"
              className="text-xs font-medium text-[#52697A] dark:text-[#9AB1C2]"
            />
            <p className="text-xs sm:text-sm text-[#556B7A] dark:text-[#9AB1C2]">
              {pickLangText(
                langMode,
                'اگر اولین بار است وارد دانشگاه عمران می‌شوید، یکی از این چهار مسیر مستقیم را انتخاب کنید.',
                'First time on campus? Pick one of four direct entry points to learn, solve, or simulate right away.'
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenObservatory}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto min-h-[40px] px-2 text-xs sm:text-sm font-semibold text-[#0066D6] dark:text-[#7CC4FF] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{pickLangText(langMode, 'میز شبیه‌سازی زنده', 'Jump to Live Bench')}</span>
            <ArrowDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {START_HERE_EXPERIENCES.map((item) => {
            const title = langMode === 'en' ? item.titleEn : item.titleFa;
            const summary = langMode === 'en' ? item.summaryEn : item.summaryFa;
            const audience = langMode === 'en' ? item.audienceEn : item.audienceFa;
            const stepNum = langMode === 'en' ? item.stepNumEn : item.stepNumFa;
            const cta = langMode === 'en' ? item.ctaEn : item.ctaFa;

            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => {
                  if (item.target.kind === 'faculty') {
                    prefetchOnce('view:faculties', preloadFacultiesPortalView);
                    onPrefetchFaculty?.(item.target.facultyId);
                  }
                }}
                onClick={() => handleOpenStartHere(item.target)}
                className="group text-start lg-card hover:border-[#007AFF]/70 dark:hover:border-[#64B5FF]/70 rounded-[22px] p-5 flex flex-col justify-between gap-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F6F8] dark:focus-visible:ring-offset-[#0B1722] cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-[11.5px] font-medium text-[#52697A] dark:text-[#98B2C5]">
                    <span className="font-mono-tabular font-bold text-[#0066D6] dark:text-[#7CC4FF]">
                      {stepNum}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{audience}</span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-[15px] sm:text-base font-bold text-[#102B42] dark:text-white group-hover:text-[#0066D6] dark:group-hover:text-[#7CC4FF] leading-snug transition-colors">
                      {title}
                    </h3>
                    <BilingualSubtitle
                      langMode={langMode}
                      fa={item.titleFa}
                      en={item.titleEn}
                      className="text-[11.5px] font-medium text-[#52697A] dark:text-[#9AB1C2]"
                    />
                  </div>

                  <p className="text-xs sm:text-[13px] text-[#455F72] dark:text-[#C4D4E0] leading-relaxed">
                    {summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#173B59]/10 dark:border-white/10 flex items-center justify-between gap-2 text-xs font-bold text-[#0066D6] dark:text-[#7CC4FF]">
                  <span className="whitespace-nowrap">{cta}</span>
                  {isRtl ? (
                    <ArrowLeft className="w-4 h-4 shrink-0 ios-arrow-glide-rtl" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="w-4 h-4 shrink-0 ios-arrow-glide-ltr" aria-hidden="true" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. INTERACTIVE ENGINEERING OBSERVATORY (LIVE BLUEPRINT BENCH)       */}
      {/* Deferred below the fold on browser first paint to keep Home fast;   */}
      {/* rendered eagerly during SSR and immediately on viewport/click.      */}
      {/* =================================================================== */}
      <div ref={observatoryAnchorRef}>
        {mountObservatory ? (
          <Suspense
            fallback={
              <section
                id="live-observatory"
                className="scroll-mt-20 rounded-[28px] lg-card p-5 sm:p-6 lg:p-7 min-h-[390px] sm:min-h-[410px] flex flex-col justify-between gap-4"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                  <Compass className="w-3.5 h-3.5 shrink-0" />
                  <span>{t('میز شبیه‌سازی زنده دانشگاه', 'Live Interactive Engineering Bench')}</span>
                </div>
                <div className="flex-1 rounded-[22px] lg-observatory-stage opacity-80" />
              </section>
            }
          >
            <LazyLiveEngineeringObservatory
              langMode={langMode}
              onOpenFaculties={onOpenFaculties}
              onOpenCalculators={onOpenCalculators}
            />
          </Suspense>
        ) : (
          <section
            id="live-observatory"
            className="scroll-mt-20 rounded-[28px] lg-card p-5 sm:p-6 lg:p-7 min-h-[390px] sm:min-h-[410px] flex flex-col justify-between gap-4"
          >
            <div className="space-y-1 pb-4 border-b border-[#173B59]/10 dark:border-white/10">
              <div className="text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF] flex items-center gap-2">
                <Compass className="w-3.5 h-3.5 shrink-0" />
                <span>{t('میز شبیه‌سازی زنده دانشگاه', 'Live Interactive Engineering Bench')}</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-[#173B59] dark:text-white">
                {uiLang === 'fa'
                  ? 'تحلیل قاب FEM، استاتیک، بتن‌آرمه و فولاد'
                  : '2D Frame FEM, Statics, Concrete & Steel Design'}
              </h2>
            </div>
            <div className="flex-1 rounded-[22px] lg-observatory-stage opacity-85" />
          </section>
        )}
      </div>

      {/* =================================================================== */}
      {/* 3. GUIDED 4-STAGE ACADEMIC ROADMAP (WHERE TO START)                 */}
      {/* =================================================================== */}
      <section className="space-y-5">
        <div className="flex items-center gap-3">
          <img
            src="/images/omran-c/avatar.webp"
            alt=""
            width={192}
            height={192}
            loading="lazy"
            decoding="async"
            className="size-14 sm:size-16 shrink-0 rounded-full bg-[#E5F2FF] dark:bg-[#173B59] ring-1 ring-[#007AFF]/20"
          />
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-[#173B59] dark:text-white">
              {pickLangText(langMode, 'نقشه راه تحصیل در دانشگاه عمران', 'Your 4-Stage Engineering Curriculum')}
            </h2>
            <BilingualSubtitle
              langMode={langMode}
              fa="نقشه راه تحصیل در دانشگاه عمران"
              en="Your 4-Stage Engineering Curriculum"
              className="text-xs font-medium text-[#52697A] dark:text-[#9AB1C2]"
            />
            <p className="text-xs sm:text-sm text-[#647783] dark:text-[#94A8B6]">
              {pickLangText(
                langMode,
                'روی هر مرحله کلیک کنید تا دانشکده‌های متناظر آن فیلتر شوند.',
                'Select any academic stage to filter its corresponding faculties below.'
              )}
            </p>
          </div>
        </div>

        <div className="relative">
          {/* Connecting Hairline Architectural Rail on Desktop */}
          <div
            className="hidden lg:block absolute top-8 inset-x-10 h-px bg-gradient-to-l from-[#007AFF]/50 via-[#647783]/30 to-[#173B59]/40 pointer-events-none"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {roadmapStages.map((stage) => {
              const isSelected = facultyCluster === stage.cluster;
              return (
                <button
                  key={stage.num}
                  type="button"
                  onClick={() => handleSelectRoadmapCluster(stage.cluster)}
                  onPointerMove={handleIosCardPointerMove}
                  className={`ios-entry-card group text-start rounded-[24px] p-5 cursor-pointer flex flex-col justify-between gap-3 ${
                    isSelected
                      ? 'bg-gradient-to-br from-[#007AFF] to-[#0066D6] text-white border border-[#64B5FF]/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_14px_32px_-14px_rgba(0,122,255,0.48)]'
                      : 'lg-card hover:border-[#007AFF]/65 dark:hover:border-[#64B5FF]/60'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
                  >
                    <span className="ios-card-spotlight pointer-events-none absolute inset-0" />
                  </span>
                  <div className="relative z-10 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`ios-emblem-spring w-9 h-9 rounded-full font-mono-tabular text-sm font-bold flex items-center justify-center border ${
                          isSelected
                            ? 'bg-[#007AFF] text-white border-[#7CC4FF] shadow-xs'
                            : 'bg-white/80 dark:bg-white/10 text-[#173B59] dark:text-[#7CC4FF] border-[#173B59]/18 dark:border-white/16 group-hover:border-[#007AFF]/60'
                        }`}
                      >
                        {stage.num}
                      </span>
                      <span
                        className={`font-mono-tabular text-[11px] truncate ${
                          isSelected ? 'text-white/90' : 'text-[#647783] dark:text-[#94A8B6]'
                        }`}
                        dir="ltr"
                      >
                        {stage.codes}
                      </span>
                    </div>

                    <div
                      className={`text-sm font-bold leading-snug ${
                        isSelected ? 'text-white' : 'text-[#173B59] dark:text-white'
                      }`}
                    >
                      {uiLang === 'fa' ? stage.titleFa : stage.titleEn}
                    </div>

                    <span
                      className={`block text-xs leading-[1.8] ${
                        isSelected ? 'text-white/85' : 'text-[#52697A] dark:text-[#94A8B6]'
                      }`}
                    >
                      {uiLang === 'fa' ? stage.descFa : stage.descEn}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 4. ARCHITECTURAL 13-FACULTY LIQUID GLASS DIRECTORY                  */}
      {/* =================================================================== */}
      <section id="faculties-directory" className="scroll-mt-20 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-[#173B59] dark:text-white">
              {pickLangText(langMode, 'دانشکده‌های دانشگاه عمران', `The ${stats.totalFaculties} Specialized Faculties`)}
            </h2>
            <BilingualSubtitle
              langMode={langMode}
              fa="دانشکده‌های دانشگاه عمران"
              en={`The ${stats.totalFaculties} Specialized Faculties`}
              className="text-xs font-medium text-[#52697A] dark:text-[#9AB1C2]"
            />
            <p className="text-xs sm:text-sm text-[#647783] dark:text-[#94A8B6]">
              {pickLangText(
                langMode,
                'هر دانشکده شامل درسنامه‌های جامع دانشگاهی، نمودارهای فنی و آزمایشگاه تعاملی است.',
                'Each faculty includes comprehensive university lessons, technical diagrams, and interactive labs.'
              )}
            </p>
          </div>

          {/* Official Liquid Glass Sliding Segmented Cluster Filter */}
          <div className="overflow-x-auto no-scrollbar max-w-full">
            <UniversityGlassTabs<FacultyCluster>
              aria-label={uiLang === 'fa' ? 'فیلتر گروه دانشکده‌ها' : 'Filter faculties by cluster'}
              size="sm"
              value={facultyCluster}
              onValueChange={setFacultyCluster}
              options={[
                { value: 'all', label: uiLang === 'fa' ? `همه (${stats.totalFaculties})` : `All (${stats.totalFaculties})` },
                { value: 'foundations', label: uiLang === 'fa' ? 'پایه، ریاضی و زبان (۳)' : 'Foundations (3)' },
                { value: 'structures', label: uiLang === 'fa' ? 'سازه و زلزله (۴)' : 'Structures (4)' },
                { value: 'infra', label: uiLang === 'fa' ? 'خاک، راه و آب (۳)' : 'Geo & Infra (3)' },
                { value: 'mgmt_special', label: uiLang === 'fa' ? 'اجرا و خاص (۳)' : 'Mgmt & Special (3)' },
              ]}
            />
          </div>
        </div>

        {/* Bespoke Apple iOS 26 Liquid Glass Faculty Entry Cards («کارت ورود به دانشکده‌ها») */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {visibleFaculties.map((fac, idx) => {
            const activeLessons = fac.activeLessons;
            const totalLessons = fac.totalLessons;
            const readinessRatio = totalLessons > 0 ? Math.round((activeLessons / totalLessons) * 100) : 0;
            const enterDelayMs = Math.min(idx * 24, 192);

            return (
              <article
                key={`${facultyCluster}-${fac.id}`}
                onPointerMove={handleIosCardPointerMove}
                style={{ '--ios-enter-delay': `${enterDelayMs}ms` } as React.CSSProperties}
                className={`ios-entry-card ios-card-enter lg-faculty-card relative group text-start ${UNIFIED_FACULTY_HOVER} rounded-[26px] p-5 sm:p-6 flex flex-col justify-between gap-4`}
              >
                <FacultyCardHoverChrome isRtl={isRtl} />

                <div className="relative z-10 space-y-3.5 pointer-events-none">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <FacultyEmblemBadge facultyId={fac.id} size="md" />
                      <div className="min-w-0 space-y-0.5">
                        <div className={`text-xs font-mono-tabular font-bold ${UNIFIED_FACULTY_CODE}`}>
                          {String(fac.num).padStart(2, '0')} · {fac.code}
                        </div>
                        <div className="text-[11px] font-mono-tabular text-[#536B7D] dark:text-[#94A8B6]">
                          {totalLessons} {uiLang === 'fa' ? 'سرفصل درسی' : 'lessons'}
                          <span aria-hidden="true"> · </span>
                          {fac.canonicalAssetsCount} {uiLang === 'fa' ? 'منبع' : 'assets'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-[#0F273B] dark:text-white group-hover:text-[#1F4E75] dark:group-hover:text-[#64B5FF] transition-colors duration-200 leading-snug">
                      {langMode === 'en' ? fac.titleEn : fac.titleFa}
                    </h3>
                    <BilingualSubtitle
                      langMode={langMode}
                      fa={fac.titleFa}
                      en={fac.titleEn}
                      as="div"
                      className="text-xs text-[#556C7D] dark:text-[#94A8B6] truncate"
                    />
                    <p className="text-[13px] sm:text-sm text-[#1F3445]/85 dark:text-[#CBD6DF] leading-[1.8] line-clamp-2 pt-0.5">
                      {langMode === 'en' ? fac.summaryEn : fac.summaryFa}
                    </p>
                  </div>
                </div>

                {/* Footer Action Strip with Specular Liquid Glass Entry Pill */}
                <div className="relative z-10 space-y-2.5 pt-1 pointer-events-none">
                  <svg
                    viewBox="0 0 100 2"
                    preserveAspectRatio="none"
                    className="w-full h-[2.5px] rounded-full overflow-hidden block"
                    aria-hidden="true"
                  >
                    <rect x="0" y="0" width="100" height="2" className="fill-[#173B59]/10 dark:fill-white/12" />
                    <rect
                      x={isRtl ? 100 - Math.max(readinessRatio, 12) : 0}
                      y="0"
                      width={Math.max(readinessRatio, 12)}
                      height="2"
                      className="fill-[#007AFF] dark:fill-[#64B5FF] opacity-80 group-hover:opacity-100 transition-opacity duration-300"
                    />
                  </svg>

                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0066D6] dark:text-[#7CC4FF]">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#007AFF]/10 dark:bg-[#0A84FF]/18 border border-[#007AFF]/24 dark:border-[#64B5FF]/30 text-[#0066D6] dark:text-[#7CC4FF] group-hover:bg-[#007AFF] group-hover:border-[#007AFF] group-hover:text-white dark:group-hover:bg-[#0A84FF] dark:group-hover:border-[#3291FF] dark:group-hover:text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-colors duration-200">
                      {uiLang === 'fa' ? 'ورود به دانشکده' : 'Open Faculty'}
                    </span>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/85 dark:bg-white/10 border border-[#007AFF]/22 dark:border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] group-hover:bg-[#007AFF] group-hover:border-[#007AFF] dark:group-hover:bg-[#0A84FF] dark:group-hover:border-[#3291FF] transition-colors duration-250">
                      {isRtl ? (
                        <ArrowLeft className="w-3.5 h-3.5 text-[#0066D6] dark:text-[#7CC4FF] group-hover:text-white ios-arrow-glide-rtl" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 text-[#0066D6] dark:text-[#7CC4FF] group-hover:text-white ios-arrow-glide-ltr" />
                      )}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenFaculties(fac.id)}
                  onPointerEnter={() => onPrefetchFaculty?.(fac.id)}
                  onFocus={() => onPrefetchFaculty?.(fac.id)}
                  aria-label={
                    uiLang === 'fa'
                      ? `ورود به دانشکده ${fac.titleFa} (${fac.code})`
                      : `Open ${fac.titleEn} (${fac.code})`
                  }
                  className="absolute inset-0 z-20 cursor-pointer rounded-[inherit] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
                />
              </article>
            );
          })}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 5. ASYMMETRIC ENGINEERING STUDIOS & LABS EDITORIAL SHOWCASE         */}
      {/* =================================================================== */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-[#173B59] dark:text-white">
            {pickLangText(langMode, 'آزمایشگاه‌ها، استودیو سه‌بعدی و منابع مرجع', 'Engineering Studios, Solvers & Reference Vault')}
          </h2>
          <BilingualSubtitle
            langMode={langMode}
            fa="آزمایشگاه‌ها، استودیو سه‌بعدی و منابع مرجع"
            en="Engineering Studios, Solvers & Reference Vault"
            className="text-xs font-medium text-[#52697A] dark:text-[#9AB1C2]"
          />
          <p className="text-xs sm:text-sm text-[#647783] dark:text-[#94A8B6]">
            {pickLangText(
              langMode,
              'محیط‌های محاسباتی واقعی برای تحلیل قاب، شبیه‌سازی سه‌بعدی شکست، آزمون‌ها و جداول مهندسی.',
              'Computational workbenches for frame analysis, 3D fracture simulation, graded exams, and steel tables.'
            )}
          </p>
        </div>

        {/* Asymmetric Photographic Bento Pair (7 / 5 Desktop Split) with Official Refracting GlassCard Overlays */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Marquee Photographic Studio Card 1: Structural & SI Computational Labs */}
          <article
            onPointerMove={handleIosCardPointerMove}
            className="ios-entry-card relative lg:col-span-7 group rounded-[28px] border border-[#173B59]/16 dark:border-white/16 hover:border-[#007AFF]/80 bg-[#DCE8F4] dark:bg-[#0B1C2C] text-start min-h-[280px] sm:min-h-[320px] flex flex-col justify-end p-4 sm:p-5 shadow-sm"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
            >
              {!labImgFailed ? (
                <img
                  src={studioStructuralLabImg}
                  alt={
                    uiLang === 'fa'
                      ? 'تالار آزمایشگاه سازه و بارگذاری تیر بتنی با جک هیدرولیک'
                      : 'Modern structural engineering testing hall with hydraulic portal load frame'
                  }
                  {...getImageDeliveryAttrs('card', 'panorama_16_9')}
                  referrerPolicy="no-referrer"
                  onError={() => setLabImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover object-center studio-card-photo brightness-[1.12] dark:brightness-100"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#2B5D87] via-[#173B59] to-[#0B1C2C]" />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#0F273B]/35 via-transparent to-transparent dark:from-[#081522]/65 dark:via-[#0B1C2C]/25 dark:to-transparent" />
              <span className="ios-card-spotlight pointer-events-none absolute inset-0" />
            </span>

            <UniversityGlassPlate className="relative z-10 rounded-[22px] p-4 sm:p-5 space-y-2 max-w-lg text-[#0F273B] dark:text-white pointer-events-none">
              <div className="text-xs font-semibold text-[#0066D6] dark:text-[#7CC4FF] flex items-center gap-2">
                <Calculator className="w-4 h-4 text-[#0066D6] dark:text-[#007AFF] shrink-0" />
                <span className="font-mono-tabular">
                  {uiLang === 'fa'
                    ? `${HOME_CALCULATORS_COUNT} ماشین‌حساب SI · قاب FEM · استودیو چوپرا`
                    : `${HOME_CALCULATORS_COUNT} SI Solvers · 2D Frame FEM · Chopra Studio`}
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0F273B] dark:text-white leading-snug">
                {t('مرکز آزمایشگاه‌های محاسباتی عمران', 'Computational Civil Engineering Labs')}
              </h3>
              <p className="text-xs sm:text-[13px] text-[#2B4153] dark:text-[#DCE6EE] leading-relaxed">
                {t(
                  'تحلیل مستقیم قاب دوبعدی، طراحی تیر و ستون بتن و فولاد، ژئوتکنیک، زلزله و هیدرولیک با خروجی گام‌به‌گام.',
                  'Run 2D frame FEM, concrete & steel member checks, soil consolidation, seismic spectra, and open-channel flow.'
                )}
              </p>
              <div className="pt-1 inline-flex items-center gap-1.5 text-xs font-bold text-[#0066D6] dark:text-[#7CC4FF] group-hover:text-[#0F273B] dark:group-hover:text-white transition-colors duration-200">
                <span>{uiLang === 'fa' ? 'ورود به آزمایشگاه‌ها' : 'Open Engineering Labs'}</span>
                {isRtl ? (
                  <ArrowLeft className="w-3.5 h-3.5 ios-arrow-glide-rtl" />
                ) : (
                  <ArrowRight className="w-3.5 h-3.5 ios-arrow-glide-ltr" />
                )}
              </div>
            </UniversityGlassPlate>
            <button
 type="button"
 onClick={() => onOpenCalculators()}
 aria-label={t('ورود به مرکز آزمایشگاه‌های محاسباتی عمران', 'Open Computational Civil Engineering Labs')}
 className="absolute inset-0 z-20 cursor-pointer rounded-[inherit] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
 />
          </article>

          {/* Marquee Photographic Studio Card 2: 3D Animation, Fracture & Bridges Studio */}
          <article
            onPointerMove={handleIosCardPointerMove}
            className="ios-entry-card relative lg:col-span-5 group rounded-[28px] border border-[#173B59]/16 dark:border-white/16 hover:border-[#007AFF]/80 bg-[#DCE8F4] dark:bg-[#0B1C2C] text-start min-h-[280px] sm:min-h-[320px] flex flex-col justify-end p-4 sm:p-5 shadow-sm"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
            >
              {!bridgeImgFailed ? (
                <img
                  src={studioBridgeViaductImg}
                  alt={
                    uiLang === 'fa'
                      ? 'پل کابلی دهانه بلند بر فراز دره در گرگ‌ومیش با نورپردازی طلایی'
                      : 'Modern cable-stayed concrete and steel bridge viaduct spanning a misty gorge at twilight'
                  }
                  {...getImageDeliveryAttrs('card', 'panorama_16_9')}
                  referrerPolicy="no-referrer"
                  onError={() => setBridgeImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover object-center studio-card-photo brightness-[1.12] dark:brightness-100"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#2B5D87] via-[#173B59] to-[#0B1C2C]" />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#0F273B]/35 via-transparent to-transparent dark:from-[#081522]/65 dark:via-[#0B1C2C]/25 dark:to-transparent" />
              <span className="ios-card-spotlight pointer-events-none absolute inset-0" />
            </span>

            <UniversityGlassPlate className="relative z-10 rounded-[22px] p-4 sm:p-5 space-y-2 text-[#0F273B] dark:text-white pointer-events-none">
              <div className="text-xs font-semibold text-[#0066D6] dark:text-[#7CC4FF] flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#0066D6] dark:text-[#007AFF] shrink-0" />
                <span>{uiLang === 'fa' ? 'شبیه‌ساز تعاملی ۳بعدی' : 'Interactive 3D WebGL Studio'}</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0F273B] dark:text-white leading-snug">
                {t('استودیو انیمیشن، شکست و کمانش', '3D Fracture, Buckling & Dynamics')}
              </h3>
              <p className="text-xs sm:text-[13px] text-[#2B4153] dark:text-[#DCE6EE] leading-relaxed">
                {t(
                  'تست کشش و گلویی‌شدن فولاد، ترک ۴۵ درجه برشی تیر طره، کمانش اوئلر و منشور تنش سه‌بعدی.',
                  'Explore steel necking, cantilever shear cracks, Euler column buckling, and 3D stress prisms.'
                )}
              </p>
              <div className="pt-1 inline-flex items-center gap-1.5 text-xs font-bold text-[#0066D6] dark:text-[#7CC4FF] group-hover:text-[#0F273B] dark:group-hover:text-white transition-colors duration-200">
                <span>{uiLang === 'fa' ? 'اجرای استودیو ۳بعدی' : 'Launch 3D Studio'}</span>
                {isRtl ? (
                  <ArrowLeft className="w-3.5 h-3.5 ios-arrow-glide-rtl" />
                ) : (
                  <ArrowRight className="w-3.5 h-3.5 ios-arrow-glide-ltr" />
                )}
              </div>
            </UniversityGlassPlate>
            <button
 type="button"
 onClick={() => onOpenAnimations('tension_comp')}
 aria-label={t('اجرای استودیو انیمیشن، شکست و کمانش ۳بعدی', 'Launch 3D Fracture, Buckling & Dynamics Studio')}
 className="absolute inset-0 z-20 cursor-pointer rounded-[inherit] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
 />
          </article>
        </div>

        {/* Hairline-Divided 3-Column Academic Liquid Glass Vault Strip */}
        <div className="rounded-[24px] lg-card grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse divide-[#173B59]/10 dark:divide-white/10 overflow-hidden">
          <button
 type="button"
 onClick={() => onOpenAssignments('solved')}
 className="text-start p-5 sm:p-6 hover:bg-white/70 dark:hover:bg-white/[0.06] transition-colors cursor-pointer space-y-2 group"
 >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#173B59] dark:text-[#64B5FF]">
              <BookOpenCheck className="w-4 h-4 text-[#007AFF] shrink-0" />
              <span>{uiLang === 'fa' ? 'تمرین و ارزیابی دانشگاهی' : 'Practice & Graded Exams'}</span>
            </div>
            <div className="text-sm font-bold text-[#173B59] dark:text-white group-hover:text-[#1F4E75] dark:group-hover:text-[#7CC4FF] transition-colors">
              {t('۳۴ مسئله حل‌شده تشریحی و ۵ آزمون', '34 Worked Problems & 5 Exams')}
            </div>
            <span className="block text-xs text-[#556C7D] dark:text-[#94A8B6] leading-relaxed">
              {t(
                'حل گام‌به‌گام همراه با آزمون‌های استاندارد نمره‌دار برای سنجش تسلط.',
                'Step-by-step worked solutions paired with interactive graded engineering exams.'
              )}
            </span>
          </button>

          <button
 type="button"
 onClick={onOpenAppendices}
 className="text-start p-5 sm:p-6 hover:bg-white/70 dark:hover:bg-white/[0.06] transition-colors cursor-pointer space-y-2 group"
 >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#173B59] dark:text-[#64B5FF]">
              <TableProperties className="w-4 h-4 text-[#007AFF] shrink-0" />
              <span>{uiLang === 'fa' ? 'بانک جداول و استانداردها' : 'Reference Tables & Profiles'}</span>
            </div>
            <div className="text-sm font-bold text-[#173B59] dark:text-white group-hover:text-[#1F4E75] dark:group-hover:text-[#7CC4FF] transition-colors">
              {t('ضمائم، پروفیل‌های فولادی W و خیز تیرها', 'Appendices, W-Shapes & Deflections')}
            </div>
            <span className="block text-xs text-[#556C7D] dark:text-[#94A8B6] leading-relaxed">
              {t(
                'جداول مقاطع فولادی، خواص مکانیکی مصالح و فرمول‌های خیز استاندارد.',
                'Structural steel section tables, material properties, and beam deflection charts.'
              )}
            </span>
          </button>

          <button
 type="button"
 onClick={onOpenAdvanced}
 className="text-start p-5 sm:p-6 hover:bg-white/70 dark:hover:bg-white/[0.06] transition-colors cursor-pointer space-y-2 group"
 >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#173B59] dark:text-[#64B5FF]">
              <Layers className="w-4 h-4 text-[#007AFF] shrink-0" />
              <span>{uiLang === 'fa' ? 'مباحث تکمیلی کارشناسی ارشد' : 'Graduate & Special Topics'}</span>
            </div>
            <div className="text-sm font-bold text-[#173B59] dark:text-white group-hover:text-[#1F4E75] dark:group-hover:text-[#7CC4FF] transition-colors">
              {t('۱۸ مبحث پیشرفته سازه و مکانیک محیط پیوسته', '18 Advanced Structural Topics')}
            </div>
            <span className="block text-xs text-[#556C7D] dark:text-[#94A8B6] leading-relaxed">
              {t(
                'خمش نامتقارن، تحلیل پلاستیک، روش انرژی و پایداری ارتجاعی سازه‌ها.',
                'Unsymmetric bending, plastic analysis, energy methods, and elastic stability.'
              )}
            </span>
          </button>
        </div>

        {/* Liquid Glass Quick-Access Pill Row for Foundation Modules */}
        <div className="flex flex-wrap items-center gap-2 px-1 pt-1">
          <UniversityGlassButton
 size="sm"
 material="clear"
 cssOnly
 onClick={() => onOpenFaculties('fac01')}
 >
            {t('دانشکده ۱: استاتیک و مقاومت مصالح (۱۶ فصل)', 'Faculty 1: Statics & Mechanics (16 Ch.)')}
          </UniversityGlassButton>
          <UniversityGlassButton
 size="sm"
 material="clear"
 cssOnly
 onClick={onOpenChaptersOverview}
 >
            {t('فهرست کامل فصل‌های مقاومت مصالح', 'All Mechanics Chapters')}
          </UniversityGlassButton>
          <UniversityGlassButton
 size="sm"
 material="clear"
 cssOnly
 onClick={onOpenIntro}
 >
            {t('مقدمه حسی مصالح', 'Intro to Mechanics')}
          </UniversityGlassButton>
          <UniversityGlassButton
 size="sm"
 material="clear"
 cssOnly
 onClick={() => onOpenChapter('ch03')}
 >
            {t('آزمایشگاه تنش–کرنش (σ–ε)', 'Stress-Strain Lab')}
          </UniversityGlassButton>
        </div>
      </section>
    </div>
  );
};
