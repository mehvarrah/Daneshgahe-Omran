import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowDown,
  BookOpen,
  Landmark,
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
import type { LiveObservatoryProps } from './LiveEngineeringObservatory';
import { pickLangText } from '../../platform/i18n/bilingual';
import { prefersReducedMotion } from '../../platform/webgl/motion_preferences';
import { HomeSection } from './HomeSection';
import { TrussPreview } from './TrussPreview';
import './campus.css';
import { BilingualSubtitle } from '../lesson/BilingualSubtitle';
import {
  FacultyCardHoverChrome,
  FacultyEmblemBadge,
  handleIosCardPointerMove,
} from '../faculty/FacultyEmblem';
import type { FacultyId } from '../../data/university_faculties';
import {
  HOME_CALCULATORS_COUNT,
  HOME_FAC12_ACTIVE_VIRTUAL_LABS_COUNT,
  HOME_FACULTIES_LITE,
  HOME_FACULTY_CLUSTERS,
  HOME_STATS,
  getHomeFacultyLiteById,
  readLastStudiedLessonLite,
  type FacultyCluster,
} from '../../data/home_catalog_lite';
import { START_HERE_EXPERIENCES, type StartHereTarget } from '../../data/home_start_here';
import type { AnimationSceneId } from '../structural/StructuralAnimationStudio';
import type { AssignmentTab } from '../views/NativeAssignmentsView';
import studioStructuralLabImg from '../../assets/images/studio_structural_lab_1796553684402.webp';
import studioBridgeViaductImg from '../../assets/images/studio_bridge_viaduct_1796553684719.webp';
import { getImageDeliveryAttrs } from '../../platform/media/image_asset_policy';
import {
  UniversityGlassActionButton,
  UniversityGlassButton,
  UniversityGlassPlate,
} from '../university-glass';
import { lazyWithRetry } from '../../platform/loading/lazy_import';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { prefetchOnce } from '../../lib/routing/route_prefetch';
import { sortFacultiesForDisplay } from '../../lib/faculty/faculty_display_order';

const preloadFacultiesPortalView = () => import('../faculty/FacultiesPortalView');

const LazyLiveEngineeringObservatory = lazyWithRetry(() =>
  import('./LiveEngineeringObservatory').then((m) => ({
    default: m.LiveEngineeringObservatory,
  }))
);

const FACULTY_SWEEP_PALETTE = ['#02458F', '#0066D6', '#007AFF', '#E5F2FF'] as const;
const LAST_SUBTOPIC_TITLE_CACHE = new Map<string, { titleFa: string; titleEn: string }>();
const LAST_SUBTOPIC_SESSION_KEY = 'omran_last_subtopic_title_v1';

function readCachedSubtopicTitle(
  last: { facultyId: string; lessonId: string; titleFa?: string; titleEn?: string } | null
): { titleFa: string; titleEn: string } | null {
  if (!last) return null;
  const key = `${last.facultyId}::${last.lessonId}`;
  if (last.titleFa && last.titleEn) {
    const pair = { titleFa: last.titleFa, titleEn: last.titleEn };
    LAST_SUBTOPIC_TITLE_CACHE.set(key, pair);
    return pair;
  }
  const inMem = LAST_SUBTOPIC_TITLE_CACHE.get(key);
  if (inMem) return inMem;
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(LAST_SUBTOPIC_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { key?: string; titleFa?: string; titleEn?: string };
    if (parsed.key === key && parsed.titleFa && parsed.titleEn) {
      const pair = { titleFa: parsed.titleFa, titleEn: parsed.titleEn };
      LAST_SUBTOPIC_TITLE_CACHE.set(key, pair);
      return pair;
    }
  } catch {
    // Ignore storage restriction
  }
  return null;
}

function writeCachedSubtopicTitle(
  facultyId: string,
  lessonId: string,
  pair: { titleFa: string; titleEn: string }
): void {
  const key = `${facultyId}::${lessonId}`;
  LAST_SUBTOPIC_TITLE_CACHE.set(key, pair);
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      LAST_SUBTOPIC_SESSION_KEY,
      JSON.stringify({ key, titleFa: pair.titleFa, titleEn: pair.titleEn })
    );
  } catch {
    // Ignore storage restriction
  }
}

// Level labels for the start-here cards so newcomers are not dropped into
// upper-term topics unknowingly (authored card data stays unchanged).
const START_HERE_LEVEL: Record<string, [string, string]> = {
  'zero-roadmap': ['بدون پیش‌نیاز · ترم ۱', 'No prerequisites · Term 1'],
  'frame-fem-live': ['ترم ۴ به بعد · بعد از تحلیل سازه ۱', 'Term 4+ · after Structural Analysis I'],
  'soil-3d-lab': ['ترم ۵ به بعد · مکانیک خاک', 'Term 5+ · Soil mechanics'],
  'studio-3d-mechanics': ['ترم ۶ به بعد · فولاد', 'Term 6+ · Steel design'],
};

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

interface UniversityHomeViewProps extends LiveObservatoryProps {
  theme?: 'light' | 'dark';
  heroAnimPhase?: number;
  chapters: HomeChapterSummary[];
  totalModulesCount: number;
  onPrefetchFaculty?: (facId: string) => void;
  onOpenCivilIntro: () => void;
  onOpenJourney: () => void;
  onOpenIntro: () => void;
  onOpenChaptersOverview: () => void;
  onOpenChapter: (chId: string) => void;
  onOpenAnimations: (sceneId?: AnimationSceneId) => void;
  onOpenAppendices: () => void;
  onOpenAssignments: (tab?: AssignmentTab) => void;
  onOpenAdvanced: () => void;
}

export const UniversityHomeView: React.FC<UniversityHomeViewProps> = ({
  langMode,
  chapters,
  totalModulesCount,
  onOpenFaculties,
  onPrefetchFaculty,
  onOpenCivilIntro,
  onOpenJourney,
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

  const [facultyCluster, setFacultyCluster] = useState<FacultyCluster>('all');

  const [labImgFailed, setLabImgFailed] = useState<boolean>(false);
  const [bridgeImgFailed, setBridgeImgFailed] = useState<boolean>(false);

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
      { rootMargin: '80px 0px' }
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
  } | null>(() => readCachedSubtopicTitle(lastStudied));

  useEffect(() => {
    if (!lastStudied || !lastStudiedFaculty || lastStudiedSubtopic) return;
    let active = true;
    void import('../../data/university_faculties')
      .then(({ getFacultyById }) => {
        if (!active) return;
        const fac = getFacultyById(lastStudied.facultyId);
        const sub = fac?.subtopics.find(
          (s) => s.lessonId === lastStudied.lessonId || s.id === lastStudied.lessonId
        );
        if (sub) {
          const pair = { titleFa: sub.titleFa, titleEn: sub.titleEn };
          writeCachedSubtopicTitle(lastStudied.facultyId, lastStudied.lessonId, pair);
          setLastStudiedSubtopic(pair);
        }
      })
      .catch(() => {
        // Fallback to faculty title
      });
    return () => {
      active = false;
    };
  }, [lastStudied, lastStudiedFaculty, lastStudiedSubtopic]);

  const fac12ActiveLessons = getHomeFacultyLiteById('fac12')?.activeLessons ?? 0;

  const visibleFaculties = useMemo(() => {
    // Math/English first (prerequisites), then authored order.
    if (facultyCluster === 'all') return sortFacultiesForDisplay(HOME_FACULTIES_LITE);
    const allowed = new Set<string>(HOME_FACULTY_CLUSTERS[facultyCluster]);
    return sortFacultiesForDisplay(HOME_FACULTIES_LITE.filter((f) => allowed.has(f.id)));
  }, [facultyCluster]);

  const scrollToSection = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth', block: 'start' });
  };

  const handleOpenObservatory = () => {
    setMountObservatory(true);
    scrollToSection('live-observatory');
  };

  const handleSelectRoadmapCluster = (cluster: FacultyCluster) => {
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

  const roadmapStages = useMemo(
    () =>
      [
        {
          cluster: 'foundations' as const,
          tone: 'violet' as const,
          titleFa: 'ریاضی، زبان و مکانیک',
          titleEn: 'Math, English & Mechanics Core',
          descFa: 'ریاضیات مهندسی، زبان انگلیسی عمومی و تخصصی عمران، استاتیک و مقاومت مصالح',
          descEn: 'Calculus, linear algebra, General & Civil English, statics & mechanics of materials.',
        },
        {
          cluster: 'structures' as const,
          tone: 'sky' as const,
          titleFa: 'سازه و زلزله',
          titleEn: 'Structures & Earthquake',
          descFa: 'تحلیل ماتریسی و FEM، طراحی بتن‌آرمه، سازه‌های فولادی و دینامیک چوپرا',
          descEn: 'Matrix FEM analysis, reinforced concrete, steel design & seismic dynamics.',
        },
        {
          cluster: 'infra' as const,
          tone: 'mint' as const,
          titleFa: 'خاک، راه و منابع آب',
          titleEn: 'Geotech, Highways & Water',
          descFa: 'مکانیک خاک و مهندسی پی، طرح هندسی راه و ترافیک، هیدرولیک و هیدرولوژی',
          descEn: 'Soil mechanics, foundations, highway geometry, hydraulics & hydrology.',
        },
        {
          cluster: 'mgmt_special' as const,
          tone: 'amber' as const,
          titleFa: 'اجرا، ژئوماتیک و سازه‌های خاص',
          titleEn: 'Delivery, Geomatics & Special',
          descFa: 'نقشه‌برداری، مدیریت پروژه و متره، پل‌های دهانه‌بلند، تونل و برج‌ها',
          descEn: 'Surveying, construction management, long-span bridges & tunneling.',
        },
      ] as const,
    []
  );

  const text = (fa: string, en: string) => pickLangText(langMode, fa, en);
  const number = new Intl.NumberFormat(isRtl ? 'fa-IR' : 'en').format;
  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  const shortcuts = [
    { icon: Landmark, value: stats.totalFaculties, label: text('دانشکدهٔ تخصصی', 'Faculties'),
      open: () => window.matchMedia('(width < 48rem)').matches
        ? onOpenFaculties(null) : handleSelectRoadmapCluster('all') },
    { icon: BookOpen, value: stats.totalSubtopics, label: text('سرفصل درسی', 'Course topics'),
      open: () => onOpenFaculties(null) },
    { icon: Calculator, value: HOME_CALCULATORS_COUNT, label: text('حل‌گر مهندسی', 'Engineering solvers'),
      open: () => onOpenCalculators() },
    { icon: Layers, value: totalModulesCount, label: text('ماژول مقاومت مصالح', 'Mechanics modules'),
      progress: completedModulesCount > 0 ? text(`${number(completedModulesCount)} تکمیل‌شده`, `${completedModulesCount} completed`) : null,
      open: () => onOpenFaculties('fac01') },
  ];

  // Reserve the bench's stacked mobile layout so jumping to the directory stays stable as it loads.
  const observatoryPlaceholder = (
    <section id="live-observatory" aria-busy="true"
      className="scroll-mt-[70px] rounded-[28px] lg-card p-5 sm:p-6 lg:p-7 min-h-[730px] sm:min-h-[875px] lg:min-h-[610px] xl:min-h-[670px] flex flex-col gap-4">
      <div className="flex items-center gap-2 text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
        <Compass className="w-3.5 h-3.5 shrink-0" />
        <span>{text('میز شبیه‌سازی زنده دانشگاه', 'Live Interactive Engineering Bench')}</span>
      </div>
      <div className="flex-1 rounded-[22px] lg-observatory-stage opacity-80" />
    </section>
  );

  return (
    <div className="campus-home space-y-10 lg:space-y-12 pb-8">
      <section aria-labelledby="campus-title">
        <div className="campus-hero">
          <div className="campus-copy">
            <div className="campus-eyebrow" data-testid="hero-free-note">
              <GraduationCap size={21} aria-hidden="true"/>
              {text('آموزش رایگان، بدون نیاز به ثبت‌نام', 'Free to start. No sign-up needed.')}
            </div>
            <h1 id="campus-title">
              {text('مهندسی عمران،', 'Civil engineering')}{' '}
              <span>{text('از کلاس تا کارگاه', 'in practice')}</span>
            </h1>
            <BilingualSubtitle langMode={langMode} fa="مهندسی عمران، از کلاس تا کارگاه" en="Civil engineering in practice" />
            <p className="campus-lead">{text(
              'از تحلیل یک خرپا تا طراحی پل، با درس‌های تعاملی و آزمایشگاه‌های سه‌بعدی یاد بگیرید.',
              'Explore structures from trusses to bridges with interactive lessons and 3D labs.'
            )}</p>
            <div className="campus-actions">
              <UniversityGlassActionButton
                size="lg" material="tinted" isRtl={isRtl}
                className="campus-primary"
                pendingLabel={isRtl ? <span dir="rtl">در حال ورود…</span> : 'Opening…'}
                successLabel={isRtl ? <span dir="rtl">خوش آمدید</span> : 'Welcome'}
                onAction={() => undefined}
                sweep={{ from: 'center', colors: FACULTY_SWEEP_PALETTE, tune: { gather: 850 },
                  change: () => onOpenCivilIntro() }}
              >
                {isRtl ? <span dir="rtl">از صفر شروع کن</span> : 'Start from zero'}
              </UniversityGlassActionButton>
              <UniversityGlassButton size="lg" material="clear"
                onMouseEnter={() => prefetchOnce('view:faculties', preloadFacultiesPortalView)}
                onClick={() => onOpenFaculties(null)}
                icon={<Landmark size={18}/>} iconPosition="start">
                <span className="xl:hidden">{text('دانشکده‌ها', 'Faculties')}</span>
                <span className="hidden xl:inline">{text(`ورود به ${number(stats.totalFaculties)} دانشکده`, `Explore ${stats.totalFaculties} faculties`)}</span>
              </UniversityGlassButton>
            </div>
            <div className="campus-links">
              <button type="button" className="campus-journey" onClick={onOpenJourney}>
                <img src="/images/omran-c/avatar.webp" alt="" width={36} height={36}/>
                {text('مسیر یادگیری من', 'My learning journey')}
                <Arrow size={16} aria-hidden="true"/>
              </button>
              {lastStudied && lastStudiedFaculty ? (
                <button type="button" className="campus-resume" onClick={() => onOpenFaculties(lastStudiedFaculty.id, lastStudied.lessonId)}>
                  <Play size={15}/>
                  <span>{text('ادامهٔ مطالعهٔ ', 'Continue ')}
                    <b>{text((lastStudiedSubtopic ?? lastStudiedFaculty).titleFa,
                      (lastStudiedSubtopic ?? lastStudiedFaculty).titleEn)}</b>
                  </span>
                  <Arrow size={15}/>
                </button>
              ) : (
                <button type="button" className="campus-resume campus-math"
                  title={text(`${number(fac12ActiveLessons)} درس و ${number(activeMathLabsCount)} آزمایشگاه`,
                    `${fac12ActiveLessons} lessons and ${activeMathLabsCount} labs`)} onClick={() => onOpenFaculties('fac12')}>
                  <Sigma size={16}/>
                  <span>{text('ریاضیات مهندسی', 'Engineering math')}</span>
                </button>
              )}
            </div>
          </div>
          <div className="campus-workshop">
            <picture>
              <source media="(prefers-reduced-motion: no-preference)" srcSet="/images/campus-bridge.svg#motion" />
              <img src="/images/campus-bridge.svg" width={840} height={600}
                loading="eager" fetchPriority="high" decoding="sync"
                alt={text('تصویرسازی پل معلق در دامنهٔ کوهستان', 'An illustrated suspension bridge below snow-capped mountains')}/>
            </picture>
            <TrussPreview langMode={langMode} onLesson={() => onOpenFaculties('fac01', 'f1_trusses')}/>
          </div>
        </div>

        <HomeSection label={text('دانشگاه در یک نگاه', 'Campus at a glance')} icon={Layers} tone="sky">
          <UniversityGlassPlate cssOnly role="group" aria-label={text('دانشگاه در یک نگاه', 'Campus at a glance')}
            className="campus-stats rounded-[24px]">
            {shortcuts.map(({ icon: Icon, label, value, open, progress }) => (
              <button type="button" key={label} onClick={open}>
                <span className="campus-symbol"><Icon size={24} strokeWidth={1.7}/></span>
                <span><strong>{number(value)}</strong>{label}{progress && <small className="block">{progress}</small>}</span>
              </button>
            ))}
          </UniversityGlassPlate>
          <button type="button" className="campus-resume md:hidden!" onClick={() => onOpenFaculties('fac12')}>
            <Sigma size={16} />
            {text('ریاضیات مهندسی', 'Engineering math')}
            <Arrow size={16} />
          </button>
        </HomeSection>
      </section>

      <section id="start-here" className="scroll-mt-24" aria-labelledby="start-here-heading">
        <div className="campus-start-heading">
          <Compass className="campus-compass" size={26} aria-hidden="true" />
          <div>
            <h2 id="start-here-heading">{text('از اینجا شروع کنید', 'Start here')}</h2>
            <BilingualSubtitle langMode={langMode} fa="از اینجا شروع کنید" en="Start here"/>
          </div>
          <button type="button" onClick={handleOpenObservatory} className="lg-btn-clear campus-bench-link">
            <Activity size={17} aria-hidden="true"/>
            {text('میز شبیه‌سازی زنده', 'Live simulation')}
            <ArrowDown size={14} aria-hidden="true"/>
          </button>
        </div>
        <div className="campus-paths">
          {START_HERE_EXPERIENCES.map(item => (
            <button key={item.id} type="button" className="campus-path lg-faculty-card"
              onMouseEnter={() => {
                if (item.target.kind === 'faculty') {
                  prefetchOnce('view:faculties', preloadFacultiesPortalView);
                  onPrefetchFaculty?.(item.target.facultyId);
                }
              }}
              onClick={() => handleOpenStartHere(item.target)}>
              <span className="campus-cover campus-photo">
                <img src={item.image} width={600} height={448} alt="" loading="lazy" decoding="async" fetchPriority="low"/>
                <span>{text(...(START_HERE_LEVEL[item.id] ?? [item.audienceFa, item.audienceEn]))}</span>
              </span>
              <span className="campus-path-title uni-heading">{text(item.titleFa, item.titleEn)}</span>
              <BilingualSubtitle as="span" langMode={langMode} fa={item.titleFa} en={item.titleEn} />
              <span className="campus-summary">{text(item.summaryFa, item.summaryEn)}</span>
              <span className="campus-open">{text(item.ctaFa, item.ctaEn)}<Arrow size={16}/></span>
            </button>
          ))}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. INTERACTIVE ENGINEERING OBSERVATORY (LIVE BLUEPRINT BENCH)       */}
      {/* Deferred below the fold on browser first paint to keep Home fast;   */}
      {/* rendered eagerly during SSR and immediately on viewport/click.      */}
      {/* =================================================================== */}
      <HomeSection label={text('میز شبیه‌سازی زنده', 'Live simulation')} icon={Activity} tone="mint" anchor="live-observatory">
        <div ref={observatoryAnchorRef} className="[overflow-anchor:none]">
          {mountObservatory ? (
            <ErrorBoundary
              langMode={langMode}
              fallbackTitleFa="در بارگذاری میز آزمایشگاه مهندسی خطا رخ داد"
              fallbackTitleEn="Engineering Bench could not load"
            >
              <Suspense fallback={observatoryPlaceholder}>
                <LazyLiveEngineeringObservatory
                  langMode={langMode}
                  onOpenFaculties={onOpenFaculties}
                  onOpenCalculators={onOpenCalculators}
                />
              </Suspense>
            </ErrorBoundary>
          ) : observatoryPlaceholder}
        </div>
      </HomeSection>
      <HomeSection label={text('دانشکده‌ها و مسیر یادگیری', 'Faculties and study paths')} icon={Landmark} tone="violet" anchor="faculties-directory">
      <section id="faculties-directory" aria-labelledby="directory-title" className="scroll-mt-24">
        <div className="campus-start-heading">
          <div>
            <h2 id="directory-title">{text('دانشکده‌ها و مسیر یادگیری', 'Faculties and study paths')}</h2>
            <BilingualSubtitle langMode={langMode} fa="دانشکده‌ها و مسیر یادگیری" en="Faculties and study paths"/>
          </div>
          <button type="button" className="lg-btn-clear" onClick={() => onOpenFaculties(null)}>
            {text('ورود به دانشکده‌ها', 'Explore faculties')}<Arrow size={16}/>
          </button>
        </div>

        <div className="campus-directory">
          <UniversityGlassPlate cssOnly className="campus-roadmap rounded-[24px]" role="group"
            aria-label={text('فیلتر دانشکده‌ها بر اساس مسیر یادگیری', 'Filter faculties by study path')}>
            <div className="campus-guide">
              <img src="/images/omran-c/tutor.webp" alt="" width="68" height="90" loading="lazy" decoding="async" />
              <p>{text('مسیرتان را انتخاب کنید تا دانشکده‌های مرتبط را ببینید.',
                'Choose a study path to find related faculties.')}</p>
            </div>
            <button type="button" aria-pressed={facultyCluster === 'all'} aria-controls="campus-faculties"
              onClick={() => handleSelectRoadmapCluster('all')}>
              <Landmark size={20}/>
              {text('همهٔ دانشکده‌ها', 'All faculties')}
              <span>{number(stats.totalFaculties)}</span>
            </button>
            {roadmapStages.map((stage, index) => (
              <button type="button" key={stage.cluster} data-tone={stage.tone} aria-controls="campus-faculties"
                aria-pressed={facultyCluster === stage.cluster}
                onClick={() => handleSelectRoadmapCluster(stage.cluster)}>
                <span>{number(index + 1)}</span>
                <span>
                  {text(stage.titleFa, stage.titleEn)}
                  <BilingualSubtitle langMode={langMode} as="span" fa={stage.titleFa} en={stage.titleEn}
                    className="block text-xs font-medium"/>
                  <small>{text(stage.descFa, stage.descEn)}</small>
                </span>
              </button>
            ))}
          </UniversityGlassPlate>

          <div id="campus-faculties" className={facultyCluster === 'all' ? 'campus-units' : 'campus-units is-filtered'}>
            <span className="sr-only" role="status">{text(`${number(visibleFaculties.length)} دانشکده`,
              `${visibleFaculties.length} faculties`)}</span>
            {visibleFaculties.map((fac, idx) => (
              <article key={fac.id} data-school={fac.id} onPointerMove={handleIosCardPointerMove}
                style={{ '--ios-enter-delay': `${Math.min(idx * 24, 192)}ms` } as React.CSSProperties}
                className="campus-unit ios-entry-card ios-card-enter lg-faculty-card group">
                <FacultyCardHoverChrome isRtl={isRtl}/>
                <FacultyEmblemBadge facultyId={fac.id} size="md" className="school-seal" />
                <div>
                  <span className="campus-code">
                    <bdi dir="ltr">{fac.code}</bdi>
                    {text(`${number(fac.totalLessons)} سرفصل`, `${fac.totalLessons} topics`)}
                    <span>·</span>
                    {text(`${number(fac.canonicalAssetsCount)} منبع`, `${fac.canonicalAssetsCount} resources`)}
                  </span>
                  <h3>{text(fac.titleFa, fac.titleEn)}</h3>
                  <BilingualSubtitle langMode={langMode} fa={fac.titleFa} en={fac.titleEn} as="div"/>
                </div>
                <Arrow size={18} aria-hidden="true"/>
                <p>{text(fac.summaryFa, fac.summaryEn)}</p>
                <button type="button" className="absolute inset-0 z-10 rounded-[inherit] cursor-pointer"
                  onClick={() => onOpenFaculties(fac.id)}
                  onPointerEnter={() => onPrefetchFaculty?.(fac.id)}
                  onFocus={() => onPrefetchFaculty?.(fac.id)}
                  aria-label={text(
                    `ورود به دانشکده ${fac.titleFa.replace(/^دانشکده\s+/, '')} (${fac.code})`,
                    `Open ${fac.titleEn} (${fac.code})`
                  )}
                />
              </article>
            ))}
          </div>
        </div>
      </section>
      </HomeSection>

      {/* Labs and resources */}
      <HomeSection label={text('آزمایشگاه‌ها و منابع آموزشی', 'Labs and learning resources')} icon={BookOpen} tone="amber">
      <section className="space-y-5">
        <div className="space-y-1 hidden md:block">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#173B59] dark:text-white">
            {pickLangText(langMode, 'آزمایشگاه‌ها و منابع آموزشی', 'Labs and learning resources')}
          </h2>
          <BilingualSubtitle
            langMode={langMode}
            fa="آزمایشگاه‌ها و منابع آموزشی"
            en="Labs and learning resources"
            className="text-xs font-medium text-[#52697A] dark:text-[#9AB1C2]"
          />
          <p className="text-xs sm:text-sm text-[#4A6070] dark:text-[#94A8B6]">
            {pickLangText(
              langMode,
              'برای پروژهٔ بعدی خود یک ابزار انتخاب کنید یا با حل تمرین، آموخته‌هایتان را بسنجید.',
              'Choose a tool for your next project or test your skills with practice problems.'
            )}
          </p>
        </div>

        {/* Asymmetric Photographic Bento Pair (7 / 5 Desktop Split) with Official Refracting GlassCard Overlays */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Marquee Photographic Studio Card 1: Structural & SI Computational Labs */}
          <article
            onPointerMove={handleIosCardPointerMove}
            className="ios-entry-card relative lg:col-span-7 group rounded-[28px] border border-[#173B59]/16 dark:border-white/16 hover:border-[#007AFF]/80 bg-[#DCE8F4] dark:bg-[#0B1C2C] text-start min-h-[280px] sm:min-h-[320px] flex flex-col justify-end px-3 pb-3 pt-32 sm:px-4 sm:pb-4 sm:pt-36 shadow-sm"
          >
            <span
              aria-hidden="true"
              className="campus-photo pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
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
                  className="absolute inset-0 w-full h-full object-cover object-center studio-card-photo"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#2B5D87] via-[#173B59] to-[#0B1C2C]" />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#0F273B]/35 via-transparent to-transparent dark:from-[#081522]/65 dark:via-[#0B1C2C]/25 dark:to-transparent" />
              <span className="ios-card-spotlight pointer-events-none absolute inset-0" />
            </span>

            <UniversityGlassPlate className="relative z-10 rounded-[22px] p-4 sm:p-5 space-y-2 max-w-lg text-[#0F273B] dark:text-white pointer-events-none">
              <div data-tone="mint" className="text-xs font-semibold text-[var(--tone-ink)] flex items-center gap-2">
                <span className="uni-tone-tile grid size-6 place-items-center rounded-lg shrink-0">
                  <Calculator className="w-3.5 h-3.5" />
                </span>
                <span className="font-mono-tabular">
                  {uiLang === 'fa'
                    ? `${number(HOME_CALCULATORS_COUNT)} ماشین‌حساب SI · قاب FEM · استودیو چوپرا`
                    : `${HOME_CALCULATORS_COUNT} SI Solvers · 2D Frame FEM · Chopra Studio`}
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0F273B] dark:text-white leading-snug">
                {text('مرکز آزمایشگاه‌های محاسباتی عمران', 'Computational Civil Engineering Labs')}
              </h3>
              <BilingualSubtitle langMode={langMode} fa="مرکز آزمایشگاه‌های محاسباتی عمران" en="Computational Civil Engineering Labs"/>
              <p className="text-xs sm:text-[13px] text-[#2B4153] dark:text-[#DCE6EE] leading-relaxed">
                {text(
                  'تحلیل مستقیم قاب دوبعدی، طراحی تیر و ستون بتن و فولاد، ژئوتکنیک، زلزله و هیدرولیک با خروجی گام‌به‌گام.',
                  'Run 2D frame FEM, concrete & steel member checks, soil consolidation, seismic spectra, and open-channel flow.'
                )}
              </p>
              <div data-tone="mint" className="pt-1 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--tone-ink)] group-hover:text-[#0F273B] dark:group-hover:text-white transition-colors duration-200">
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
              aria-label={text('ورود به مرکز آزمایشگاه‌های محاسباتی عمران', 'Open Computational Civil Engineering Labs')}
              className="absolute inset-0 z-20 cursor-pointer rounded-[inherit] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
            />
          </article>

          {/* Marquee Photographic Studio Card 2: 3D Animation, Fracture & Bridges Studio */}
          <article
            onPointerMove={handleIosCardPointerMove}
            className="ios-entry-card relative lg:col-span-5 group rounded-[28px] border border-[#173B59]/16 dark:border-white/16 hover:border-[#007AFF]/80 bg-[#DCE8F4] dark:bg-[#0B1C2C] text-start min-h-[280px] sm:min-h-[320px] flex flex-col justify-end px-3 pb-3 pt-32 sm:px-4 sm:pb-4 sm:pt-36 shadow-sm"
          >
            <span
              aria-hidden="true"
              className="campus-photo pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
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
                  className="absolute inset-0 w-full h-full object-cover object-center studio-card-photo"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#2B5D87] via-[#173B59] to-[#0B1C2C]" />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#0F273B]/35 via-transparent to-transparent dark:from-[#081522]/65 dark:via-[#0B1C2C]/25 dark:to-transparent" />
              <span className="ios-card-spotlight pointer-events-none absolute inset-0" />
            </span>

            <UniversityGlassPlate className="relative z-10 rounded-[22px] p-4 sm:p-5 space-y-2 text-[#0F273B] dark:text-white pointer-events-none">
              <div data-tone="violet" className="text-xs font-semibold text-[var(--tone-ink)] flex items-center gap-2">
                <span className="uni-tone-tile grid size-6 place-items-center rounded-lg shrink-0">
                  <Cpu className="w-3.5 h-3.5" />
                </span>
                <span>{uiLang === 'fa' ? 'شبیه‌ساز تعاملی ۳بعدی' : 'Interactive 3D WebGL Studio'}</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0F273B] dark:text-white leading-snug">
                {text('استودیو انیمیشن، شکست و کمانش', '3D Fracture, Buckling & Dynamics')}
              </h3>
              <BilingualSubtitle langMode={langMode} fa="استودیو انیمیشن، شکست و کمانش" en="3D Fracture, Buckling & Dynamics"/>
              <p className="text-xs sm:text-[13px] text-[#2B4153] dark:text-[#DCE6EE] leading-relaxed">
                {text(
                  'تست کشش و گلویی‌شدن فولاد، ترک ۴۵ درجه برشی تیر طره، کمانش اوئلر و منشور تنش سه‌بعدی.',
                  'Explore steel necking, cantilever shear cracks, Euler column buckling, and 3D stress prisms.'
                )}
              </p>
              <div data-tone="violet" className="pt-1 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--tone-ink)] group-hover:text-[#0F273B] dark:group-hover:text-white transition-colors duration-200">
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
              aria-label={text('اجرای استودیو انیمیشن، شکست و کمانش ۳بعدی', 'Launch 3D Fracture, Buckling & Dynamics Studio')}
              className="absolute inset-0 z-20 cursor-pointer rounded-[inherit] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
            />
          </article>
        </div>

        {/* Hairline-Divided 3-Column Academic Liquid Glass Vault Strip */}
        <div className="rounded-[24px] lg-card grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse divide-[#173B59]/10 dark:divide-white/10 overflow-hidden">
          <button
            type="button"
            data-tone="mint"
            onClick={() => onOpenAssignments('solved')}
            className="text-start p-5 sm:p-6 hover:bg-white/70 dark:hover:bg-white/[0.06] transition-colors cursor-pointer space-y-2.5 group"
          >
            <div className="flex items-center gap-2.5 text-xs font-semibold text-[var(--tone-ink)]">
              <span className="uni-tone-tile grid size-9 place-items-center rounded-xl shrink-0">
                <BookOpenCheck className="w-[18px] h-[18px]" />
              </span>
              <span>{uiLang === 'fa' ? 'تمرین و ارزیابی دانشگاهی' : 'Practice & Graded Exams'}</span>
            </div>
            <div className="text-sm font-bold text-[#173B59] dark:text-white group-hover:text-[var(--tone-ink)] transition-colors">
              {text('۳۴ مسئله حل‌شده تشریحی و ۵ آزمون', '34 Worked Problems & 5 Exams')}
            </div>
            <span className="block text-xs text-[#556C7D] dark:text-[#94A8B6] leading-relaxed">
              {text(
                'حل گام‌به‌گام همراه با آزمون‌های استاندارد نمره‌دار برای سنجش تسلط.',
                'Step-by-step worked solutions paired with interactive graded engineering exams.'
              )}
            </span>
          </button>

          <button
            type="button"
            data-tone="violet"
            onClick={onOpenAppendices}
            className="text-start p-5 sm:p-6 hover:bg-white/70 dark:hover:bg-white/[0.06] transition-colors cursor-pointer space-y-2.5 group"
          >
            <div className="flex items-center gap-2.5 text-xs font-semibold text-[var(--tone-ink)]">
              <span className="uni-tone-tile grid size-9 place-items-center rounded-xl shrink-0">
                <TableProperties className="w-[18px] h-[18px]" />
              </span>
              <span>{uiLang === 'fa' ? 'بانک جداول و استانداردها' : 'Reference Tables & Profiles'}</span>
            </div>
            <div className="text-sm font-bold text-[#173B59] dark:text-white group-hover:text-[var(--tone-ink)] transition-colors">
              {text('ضمائم، پروفیل‌های فولادی W و خیز تیرها', 'Appendices, W-Shapes & Deflections')}
            </div>
            <span className="block text-xs text-[#556C7D] dark:text-[#94A8B6] leading-relaxed">
              {text(
                'جداول مقاطع فولادی، خواص مکانیکی مصالح و فرمول‌های خیز استاندارد.',
                'Structural steel section tables, material properties, and beam deflection charts.'
              )}
            </span>
          </button>

          <button
            type="button"
            data-tone="amber"
            onClick={onOpenAdvanced}
            className="text-start p-5 sm:p-6 hover:bg-white/70 dark:hover:bg-white/[0.06] transition-colors cursor-pointer space-y-2.5 group"
          >
            <div className="flex items-center gap-2.5 text-xs font-semibold text-[var(--tone-ink)]">
              <span className="uni-tone-tile grid size-9 place-items-center rounded-xl shrink-0">
                <Layers className="w-[18px] h-[18px]" />
              </span>
              <span>{uiLang === 'fa' ? 'مباحث تکمیلی کارشناسی ارشد' : 'Graduate & Special Topics'}</span>
            </div>
            <div className="text-sm font-bold text-[#173B59] dark:text-white group-hover:text-[var(--tone-ink)] transition-colors">
              {text('۱۸ مبحث پیشرفته سازه و مکانیک محیط پیوسته', '18 Advanced Structural Topics')}
            </div>
            <span className="block text-xs text-[#556C7D] dark:text-[#94A8B6] leading-relaxed">
              {text(
                'خمش نامتقارن، تحلیل پلاستیک، روش انرژی و پایداری ارتجاعی سازه‌ها.',
                'Unsymmetric bending, plastic analysis, energy methods, and elastic stability.'
              )}
            </span>
          </button>
        </div>

        {/* Liquid Glass Quick-Access Pill Row for Foundation Modules */}
        <div className="campus-quick flex flex-wrap items-center gap-2 px-1 pt-1">
          <UniversityGlassButton
            size="sm"
            material="clear"
            cssOnly
            onClick={() => onOpenFaculties('fac01')}
          >
            {text('استاتیک و مقاومت مصالح', 'Statics and mechanics')}
          </UniversityGlassButton>
          <UniversityGlassButton
            size="sm"
            material="clear"
            cssOnly
            onClick={onOpenChaptersOverview}
          >
            {text('فهرست فصل‌های مقاومت مصالح', 'All Mechanics Chapters')}
          </UniversityGlassButton>
          <UniversityGlassButton
            size="sm"
            material="clear"
            cssOnly
            onClick={onOpenIntro}
          >
            {text('مقدمه حسی مصالح', 'Intro to Mechanics')}
          </UniversityGlassButton>
          <UniversityGlassButton
            size="sm"
            material="clear"
            cssOnly
            onClick={() => onOpenChapter('ch03')}
          >
            {text('آزمایشگاه تنش–کرنش (σ–ε)', 'Stress-Strain Lab')}
          </UniversityGlassButton>
        </div>
      </section>
      </HomeSection>
    </div>
  );
};
