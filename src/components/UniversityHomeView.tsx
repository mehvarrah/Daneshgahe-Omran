import React, { Suspense, lazy, memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  GraduationCap,
  Layers,
  Pause,
  Play,
  Sigma,
  SlidersHorizontal,
  TableProperties,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';

const LazyTextbookMath = lazy(() =>
  import('./TextbookMath').then((m) => ({ default: m.TextbookMath }))
);
import {
  FacultyCardHoverChrome,
  FacultyEmblemBadge,
  handleIosCardPointerMove,
} from './FacultyEmblem';
import { readLastStudiedLesson } from '../lib/study_progress';
import {
  UNIVERSITY_FACULTIES,
  getFacultyById,
  getFacultyStats,
  type FacultyId,
} from '../data/university_faculties';
import { CALCULATORS, type CalculatorId } from '../data/calculators_catalog';
import { FAC12_ACTIVE_VIRTUAL_LABS_COUNT } from '../lib/faculty_lessons_loader';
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
  UniversityGlassSlider,
  UniversityGlassTabs,
} from './university-glass';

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
type ObservatoryDiscipline = 'structures' | 'math' | 'seismic' | 'infra' | 'special';

const CLUSTER_IDS: Record<Exclude<FacultyCluster, 'all'>, FacultyId[]> = {
  foundations: ['fac12', 'fac13', 'fac01'],
  structures: ['fac02', 'fac05', 'fac06', 'fac07'],
  infra: ['fac03', 'fac04', 'fac08'],
  mgmt_special: ['fac09', 'fac10', 'fac11'],
};

const UNIFIED_FACULTY_CODE = 'text-[#173B59] dark:text-[#64B5FF]';
const UNIFIED_FACULTY_HOVER = 'hover:border-[#007AFF]/80 dark:hover:border-[#64B5FF]/70';

function buildGaussianPath(
  meanX: number,
  sigmaX: number,
  peakY: number,
  baseY: number,
  xStart: number,
  xEnd: number,
  steps = 48
): string {
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = xStart + ((xEnd - xStart) * i) / steps;
    const z = (x - meanX) / sigmaX;
    const y = baseY - peakY * Math.exp(-0.5 * z * z);
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

function buildGaussianOverlapFill(
  meanS: number,
  sigmaS: number,
  peakS: number,
  meanR: number,
  sigmaR: number,
  peakR: number,
  baseY: number,
  xStart: number,
  xEnd: number,
  steps = 56
): string {
  const pts: string[] = [`M ${xStart.toFixed(1)} ${baseY.toFixed(1)}`];
  for (let i = 0; i <= steps; i++) {
    const x = xStart + ((xEnd - xStart) * i) / steps;
    const hS = peakS * Math.exp(-0.5 * Math.pow((x - meanS) / sigmaS, 2));
    const hR = peakR * Math.exp(-0.5 * Math.pow((x - meanR) / sigmaR, 2));
    const y = baseY - Math.min(hS, hR);
    pts.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  pts.push(`L ${xEnd.toFixed(1)} ${baseY.toFixed(1)} Z`);
  return pts.join(' ');
}

interface LiveObservatoryProps {
  langMode: LangMode;
  onOpenFaculties: (facId?: string | null, lessonId?: string | null) => void;
  onOpenCalculators: UniversityHomeViewProps['onOpenCalculators'];
}

/**
 * Self-contained Live Engineering Observatory.
 * Owns its own requestAnimationFrame phase loop and pauses automatically when off-screen,
 * hidden, paused, or under `prefers-reduced-motion: reduce` so the 13 faculty entry cards
 * below never experience background React re-renders.
 */
const LiveEngineeringObservatory: React.FC<LiveObservatoryProps> = memo(
  ({ langMode, onOpenFaculties, onOpenCalculators }) => {
    const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
    const isRtl = langMode !== 'en';

    const t = (fa: string, en: string) => {
      if (langMode === 'fa') return fa;
      if (langMode === 'en') return en;
      return `${fa} · ${en}`;
    };

    const [observatory, setObservatory] = useState<ObservatoryDiscipline>('structures');
    const [loadFactor, setLoadFactor] = useState<number>(1.15);
    const [isObsPaused, setIsObsPaused] = useState<boolean>(false);
    const [animPhase, setAnimPhase] = useState<number>(0.25);
    const sectionRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
      if (isObsPaused) return;
      const motionQuery =
        typeof window !== 'undefined' && typeof window.matchMedia === 'function'
          ? window.matchMedia('(prefers-reduced-motion: reduce)')
          : null;
      if (motionQuery?.matches) return;

      let rafId = 0;
      let isInView = true;
      let last = performance.now();

      const stopLoop = () => {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      };

      const startLoop = () => {
        if (rafId || !isInView || document.visibilityState === 'hidden' || motionQuery?.matches) {
          return;
        }
        const MIN_FRAME_INTERVAL_MS = 45; // ~22fps is visually smooth for an 8.3s sway cycle while cutting React/SVG CPU by ~65%
        last = performance.now();
        const step = (now: number) => {
          if (!isInView || document.visibilityState === 'hidden' || motionQuery?.matches) {
            rafId = 0;
            return;
          }
          const elapsedMs = now - last;
          if (elapsedMs >= MIN_FRAME_INTERVAL_MS) {
            const dt = Math.min(0.08, elapsedMs / 1000);
            last = now;
            setAnimPhase((p) => {
              const nxt = p + dt * 0.12;
              return nxt > 1 ? nxt - 1 : nxt;
            });
          }
          rafId = requestAnimationFrame(step);
        };
        rafId = requestAnimationFrame(step);
      };

      let observer: IntersectionObserver | null = null;
      if (typeof IntersectionObserver !== 'undefined' && sectionRef.current) {
        observer = new IntersectionObserver(
          (entries) => {
            isInView = entries.some((entry) => entry.isIntersecting);
            if (isInView) startLoop();
            else stopLoop();
          },
          { rootMargin: '80px 0px' }
        );
        observer.observe(sectionRef.current);
      }

      const onVisChange = () => {
        if (document.visibilityState === 'hidden') stopLoop();
        else startLoop();
      };

      const onMotionChange = (ev: MediaQueryListEvent) => {
        if (ev.matches) stopLoop();
        else startLoop();
      };

      startLoop();
      document.addEventListener('visibilitychange', onVisChange);
      motionQuery?.addEventListener('change', onMotionChange);

      return () => {
        stopLoop();
        observer?.disconnect();
        document.removeEventListener('visibilitychange', onVisChange);
        motionQuery?.removeEventListener('change', onMotionChange);
      };
    }, [isObsPaused]);

    const obsData = useMemo(() => {
      const phase = isObsPaused ? 0.22 : animPhase;
      const wave = Math.sin(phase * Math.PI * 2);
      const sway = wave * 11 * loadFactor;

      switch (observatory) {
        case 'math': {
          const muR = 260;
          const muS = 115 * loadFactor;
          const sigmaR = 26;
          const sigmaS = 18 * loadFactor;
          const beta = (muR - muS) / Math.sqrt(sigmaR * sigmaR + sigmaS * sigmaS);
          const safe = beta >= 2.5;
          return {
            titleFa: 'آمار مهندسی، قابلیت اطمینان سازه (LRFD) و مونت‌کارلو',
            titleEn: 'Engineering Statistics, Structural Reliability & Monte Carlo',
            facCode: 'CE-000',
            eq: '\\beta = \\dfrac{\\mu_R - \\mu_S}{\\sqrt{\\sigma_R^2 + \\sigma_S^2}} \\quad , \\quad P_f = \\Phi(-\\beta)',
            sliderLabelFa: 'نسبت بار بهره‌برداری (S)',
            sliderLabelEn: 'Demand Load Ratio (S)',
            metric1LabelFa: 'شاخص ایمنی β',
            metric1LabelEn: 'Reliability β',
            metric1Value: beta.toFixed(2),
            metric2LabelFa: 'وضعیت طرح',
            metric2LabelEn: 'Design State',
            metric2Value: safe
              ? uiLang === 'fa'
                ? 'ایمن (β ≥ 2.5)'
                : 'Safe (β ≥ 2.5)'
              : uiLang === 'fa'
                ? 'هشدار ایمنی'
                : 'Elevated Risk',
            actionFa: 'ورود به دانشکده ریاضیات',
            actionEn: 'Open Math Faculty',
            labFa: 'آزمایشگاه قابلیت اطمینان',
            labEn: 'Reliability & MC Lab',
            onFaculty: () => onOpenFaculties('fac12'),
            onLab: () => onOpenFaculties('fac12', 'f12_h6'),
            sway,
            muS,
            beta,
          };
        }
        case 'seismic': {
          const sa = 0.38 * loadFactor;
          const driftPct = 0.65 * loadFactor;
          return {
            titleFa: 'دینامیک سازه، طیف طرح و ایزولاسیون لرزه‌ای',
            titleEn: 'Structural Dynamics, Response Spectra & Base Isolation',
            facCode: 'CE-700',
            eq: 'T_n = 2\\pi\\sqrt{\\dfrac{m}{k}} \\quad , \\quad V = \\dfrac{S_a(T_1)}{R/I}\\,W',
            sliderLabelFa: 'شدت شتاب زلزله (PGA)',
            sliderLabelEn: 'Ground Motion Intensity',
            metric1LabelFa: 'شتاب طیفی Sa',
            metric1LabelEn: 'Spectral Sa',
            metric1Value: `${sa.toFixed(2)} g`,
            metric2LabelFa: 'دریفت نسبی',
            metric2LabelEn: 'Story Drift',
            metric2Value: `${driftPct.toFixed(2)} %`,
            actionFa: 'ورود به دانشکده زلزله',
            actionEn: 'Open Seismic Faculty',
            labFa: 'استودیوی دینامیک چوپرا',
            labEn: 'Chopra Dynamics Studio',
            onFaculty: () => onOpenFaculties('fac07'),
            onLab: () => onOpenCalculators('chopra_dynamics'),
            sway,
            muS: 140,
            beta: 3,
          };
        }
        case 'infra': {
          const depthM = 1.2 + 0.65 * loadFactor;
          const discharge = 11.8 * Math.pow(loadFactor, 1.45);
          return {
            titleFa: 'ژئوتکنیک، هیدرولیک کانال باز و مهندسی راهسازی',
            titleEn: 'Geotechnics, Open-Channel Hydraulics & Highway Design',
            facCode: 'CE-300 · CE-400 · CE-800',
            eq: 'q_u = cN_c + qN_q + \\tfrac{1}{2}\\gamma B N_\\gamma \\quad , \\quad Q = \\dfrac{1}{n}AR^{2/3}S_0^{1/2}',
            sliderLabelFa: 'ضریب دبی سیلاب و فشار خاک',
            sliderLabelEn: 'Flow & Earth Pressure Factor',
            metric1LabelFa: 'عمق جریان y',
            metric1LabelEn: 'Flow Depth y',
            metric1Value: `${depthM.toFixed(2)} m`,
            metric2LabelFa: 'دبی کانال Q',
            metric2LabelEn: 'Discharge Q',
            metric2Value: `${discharge.toFixed(1)} m³/s`,
            actionFa: 'ورود به دانشکده آب',
            actionEn: 'Open Water Faculty',
            labFa: 'آزمایشگاه هیدرولیک',
            labEn: 'Hydraulics Lab',
            onFaculty: () => onOpenFaculties('fac08'),
            onLab: () => onOpenCalculators('water_env_lab', { waterMode: 'open_channel' }),
            sway,
            muS: 140,
            beta: 3,
          };
        }
        case 'special': {
          const momentMu = 2650 * loadFactor;
          const cableTension = 1480 * loadFactor;
          return {
            titleFa: 'پل‌های کابلی دهانه بلند، تونل Q-System و برج‌ها',
            titleEn: 'Long-Span Cable Bridges, Tunnels & Tall Structures',
            facCode: 'CE-990',
            eq: 'Q = \\dfrac{RQD}{J_n}\\cdot\\dfrac{J_r}{J_a}\\cdot\\dfrac{J_w}{SRF} \\quad , \\quad M_u = 1.25M_{DC} + 1.75M_{LL+IM}',
            sliderLabelFa: 'ضریب بار زنده کامیون HL-93',
            sliderLabelEn: 'HL-93 Live Load Factor',
            metric1LabelFa: 'لنگر عرشه Mu',
            metric1LabelEn: 'Deck Moment Mu',
            metric1Value: `${momentMu.toFixed(0)} kN·m`,
            metric2LabelFa: 'کشش کابل T',
            metric2LabelEn: 'Stay Tension T',
            metric2Value: `${cableTension.toFixed(0)} kN`,
            actionFa: 'دانشکده سازه‌های خاص',
            actionEn: 'Special Structures',
            labFa: 'آزمایشگاه پل و تونل',
            labEn: 'Bridge & Tunnel Lab',
            onFaculty: () => onOpenFaculties('fac11'),
            onLab: () => onOpenCalculators('special_structures_lab', { specialMode: 'bridge_girder' }),
            sway,
            muS: 140,
            beta: 3,
          };
        }
        default: {
          const deltaMm = 7.4 * loadFactor;
          const maxMoment = 142 * loadFactor;
          return {
            titleFa: 'تحلیل قاب FEM، استاتیک، بتن‌آرمه و فولاد',
            titleEn: '2D Frame FEM, Statics, Concrete & Steel Design',
            facCode: 'CE-100 · CE-200',
            eq: '[K]\\{\\Delta\\} = \\{F\\} \\quad , \\quad \\sigma = \\dfrac{P}{A} \\pm \\dfrac{My}{I}',
            sliderLabelFa: 'شدت بار گسترده و جانبی',
            sliderLabelEn: 'Gravity & Lateral Load Factor',
            metric1LabelFa: 'حداکثر تغییرمکان Δ',
            metric1LabelEn: 'Max Deflection Δ',
            metric1Value: `${deltaMm.toFixed(1)} mm`,
            metric2LabelFa: 'لنگر بحرانی M',
            metric2LabelEn: 'Peak Moment M',
            metric2Value: `${maxMoment.toFixed(0)} kN·m`,
            actionFa: 'ورود به تحلیل سازه',
            actionEn: 'Structural Analysis',
            labFa: 'تحلیلگر قاب دوبعدی',
            labEn: '2D Frame Analyzer',
            onFaculty: () => onOpenFaculties('fac02'),
            onLab: () => onOpenCalculators('frame_2d'),
            sway,
            muS: 140,
            beta: 3,
          };
        }
      }
    }, [observatory, animPhase, isObsPaused, loadFactor, uiLang, onOpenFaculties, onOpenCalculators]);

    const mathSvg = useMemo(() => {
      const sMeanPx = 82 + loadFactor * 52;
      const rMeanPx = 266;
      const sSigmaPx = 22 + loadFactor * 7;
      const rSigmaPx = 28;
      const baseY = 148;
      return {
        sMeanPx,
        rMeanPx,
        sCurve: buildGaussianPath(sMeanPx, sSigmaPx, 86, baseY, 24, 356),
        rCurve: buildGaussianPath(rMeanPx, rSigmaPx, 92, baseY, 24, 356),
        overlap: buildGaussianOverlapFill(sMeanPx, sSigmaPx, 86, rMeanPx, rSigmaPx, 92, baseY, 24, 356),
      };
    }, [loadFactor]);

    return (
      <section
        ref={sectionRef}
        id="live-observatory"
        className="scroll-mt-20 rounded-[28px] lg-card p-5 sm:p-6 lg:p-7 space-y-5"
      >
        {/* Top Observatory Header + Official Liquid Glass 5-Discipline Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#173B59]/10 dark:border-white/10">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF] flex items-center gap-2">
              <Compass className="w-3.5 h-3.5 shrink-0" />
              <span>{t('میز شبیه‌سازی زنده دانشگاه', 'Live Interactive Engineering Bench')}</span>
              <span aria-hidden="true" className="text-[#647783]">
                ·
              </span>
              <span className="font-mono-tabular text-[#647783] dark:text-[#94A8B6]" dir="ltr">
                {obsData.facCode}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#173B59] dark:text-white">
              {uiLang === 'fa' ? obsData.titleFa : obsData.titleEn}
            </h2>
          </div>

          <div className="overflow-x-auto no-scrollbar max-w-full">
            <UniversityGlassTabs<ObservatoryDiscipline>
              aria-label={uiLang === 'fa' ? 'انتخاب گرایش میز شبیه‌سازی' : 'Select simulation discipline'}
              size="sm"
              value={observatory}
              onValueChange={setObservatory}
              options={[
                { value: 'structures', label: uiLang === 'fa' ? 'سازه و FEM' : 'Structures' },
                { value: 'math', label: uiLang === 'fa' ? 'آمار و ایمنی' : 'Reliability' },
                { value: 'seismic', label: uiLang === 'fa' ? 'زلزله' : 'Seismic' },
                { value: 'infra', label: uiLang === 'fa' ? 'خاک و آب' : 'Infra' },
                { value: 'special', label: uiLang === 'fa' ? 'پل و خاص' : 'Bridges' },
              ]}
            />
          </div>
        </div>

        {/* Two-Zone Educational Simulation Split (Adaptive Daylight Drafting Paper / Midnight Blueprint Stage) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch">
          {/* Adaptive Architectural Drafting Canvas */}
          <div className="lg:col-span-7 rounded-[22px] lg-observatory-stage overflow-hidden relative flex flex-col justify-between">
            <svg viewBox="0 0 380 185" className="w-full h-52 sm:h-60 select-none" role="img" aria-label={obsData.titleEn}>
              <defs>
                <pattern id="uni-obs-blueprint-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="var(--obs-grid)" strokeWidth="0.7" />
                </pattern>
              </defs>
              <rect width="380" height="185" fill="url(#uni-obs-blueprint-grid)" />

              {/* Subtle Golden Drafting Registration Marks */}
              <path d="M 10 24 L 10 10 L 24 10" fill="none" stroke="var(--obs-accent-gold)" strokeWidth="1" opacity="0.65" />
              <path d="M 370 24 L 370 10 L 356 10" fill="none" stroke="var(--obs-accent-gold)" strokeWidth="1" opacity="0.65" />
              <path d="M 10 161 L 10 175 L 24 175" fill="none" stroke="var(--obs-accent-gold)" strokeWidth="1" opacity="0.65" />
              <path d="M 370 161 L 370 175 L 356 175" fill="none" stroke="var(--obs-accent-gold)" strokeWidth="1" opacity="0.65" />

              {observatory === 'structures' && (
                <g>
                  <line x1="40" y1="154" x2="340" y2="154" stroke="var(--obs-accent-blue)" strokeOpacity="0.65" strokeWidth="2" />
                  {[75, 190, 305].map((bx) => (
                    <g key={bx}>
                      <line x1={bx - 12} y1="154" x2={bx + 12} y2="154" stroke="var(--obs-accent-gold)" strokeWidth="2.5" />
                      <line x1={bx - 8} y1="154" x2={bx - 13} y2="162" stroke="var(--obs-accent-blue)" strokeWidth="1.2" />
                      <line x1={bx} y1="154" x2={bx - 5} y2="162" stroke="var(--obs-accent-blue)" strokeWidth="1.2" />
                      <line x1={bx + 8} y1="154" x2={bx + 3} y2="162" stroke="var(--obs-accent-blue)" strokeWidth="1.2" />
                    </g>
                  ))}
                  <path
                    d="M 75 154 L 75 60 L 305 60 L 305 154 M 190 154 L 190 60"
                    fill="none"
                    stroke="var(--obs-accent-blue)"
                    strokeOpacity="0.32"
                    strokeDasharray="3 3"
                    strokeWidth="1.5"
                  />
                  <line x1="75" y1="154" x2={75 + obsData.sway * 0.55} y2="60" stroke="var(--obs-ink)" strokeWidth="3.8" />
                  <line x1="190" y1="154" x2={190 + obsData.sway * 0.55} y2="60" stroke="var(--obs-ink)" strokeWidth="3.8" />
                  <line x1="305" y1="154" x2={305 + obsData.sway * 0.55} y2="60" stroke="var(--obs-ink)" strokeWidth="3.8" />
                  <line
                    x1={75 + obsData.sway * 0.55}
                    y1="60"
                    x2={305 + obsData.sway * 0.55}
                    y2="60"
                    stroke="var(--obs-ink)"
                    strokeWidth="4.2"
                  />
                  <path
                    d={`M ${75 + obsData.sway * 0.55} 60 Q ${132 + obsData.sway * 0.55} ${60 + 34 * loadFactor} ${190 + obsData.sway * 0.55} 60 Q ${248 + obsData.sway * 0.55} ${60 + 34 * loadFactor} ${305 + obsData.sway * 0.55} 60`}
                    fill="var(--obs-accent-blue)"
                    fillOpacity="0.22"
                    stroke="var(--obs-accent-blue)"
                    strokeWidth="2"
                  />
                  {[95, 130, 165, 215, 250, 285].map((xPos) => {
                    const arrowTop = Math.max(16, 46 - 14 * loadFactor);
                    return (
                      <g key={xPos} transform={`translate(${obsData.sway * 0.55}, 0)`}>
                        <line x1={xPos} y1={arrowTop} x2={xPos} y2="51" stroke="var(--obs-accent-gold)" strokeWidth="1.6" />
                        <polygon points={`${xPos},55 ${xPos - 3.2},48 ${xPos + 3.2},48`} fill="var(--obs-accent-gold)" />
                      </g>
                    );
                  })}
                  <text x="190" y="176" textAnchor="middle" fill="var(--obs-ink-muted)" fontSize="9.5" fontWeight="600">
                    {uiLang === 'fa' ? 'تغییرمکان قاب و دیاگرام لنگر خمشی (FEM)' : '2D Portal Frame Drift & Bending Moment'}
                  </text>
                </g>
              )}

              {observatory === 'math' && (
                <g>
                  <line x1="26" y1="148" x2="354" y2="148" stroke="var(--obs-accent-blue)" strokeWidth="1.4" />
                  <line x1="26" y1="148" x2="26" y2="26" stroke="var(--obs-accent-blue)" strokeWidth="1.2" opacity="0.65" />
                  <path d={mathSvg.overlap} fill="#E05A47" fillOpacity="0.45" />
                  <path d={mathSvg.sCurve} fill="none" stroke="var(--obs-accent-gold)" strokeWidth="2.4" />
                  <path d={mathSvg.rCurve} fill="none" stroke="var(--obs-accent-blue)" strokeWidth="2.4" />
                  <line
                    x1={mathSvg.sMeanPx}
                    y1="56"
                    x2={mathSvg.sMeanPx}
                    y2="148"
                    stroke="var(--obs-accent-gold)"
                    strokeDasharray="3 3"
                    strokeWidth="1.1"
                    opacity="0.85"
                  />
                  <line
                    x1={mathSvg.rMeanPx}
                    y1="50"
                    x2={mathSvg.rMeanPx}
                    y2="148"
                    stroke="var(--obs-accent-blue)"
                    strokeDasharray="3 3"
                    strokeWidth="1.1"
                    opacity="0.85"
                  />
                  <text x={mathSvg.sMeanPx} y="44" textAnchor="middle" fill="var(--obs-accent-gold)" fontSize="10" fontWeight="700">
                    S (Load)
                  </text>
                  <text x={mathSvg.rMeanPx} y="38" textAnchor="middle" fill="var(--obs-accent-blue)" fontSize="10" fontWeight="700">
                    R (Resistance)
                  </text>
                  <text x="190" y="173" textAnchor="middle" fill="var(--obs-ink-muted)" fontSize="9.5" fontWeight="600">
                    {uiLang === 'fa'
                      ? 'ناحیه همپوشانی قرمز: احتمال گسیختگی Pf = P(R < S)'
                      : 'Shaded Overlap Tail: Failure Probability Pf = P(R < S)'}
                  </text>
                </g>
              )}

              {observatory === 'seismic' && (
                <g>
                  <line x1="30" y1="156" x2="184" y2="156" stroke="var(--obs-accent-blue)" strokeWidth="2" />
                  <rect x="74" y="144" width="68" height="10" rx="2" fill="var(--obs-accent-gold)" />
                  <line x1="82" y1="144" x2={82 + obsData.sway * 0.45} y2="108" stroke="var(--obs-ink)" strokeWidth="3" />
                  <line x1="134" y1="144" x2={134 + obsData.sway * 0.45} y2="108" stroke="var(--obs-ink)" strokeWidth="3" />
                  <line x1={78 + obsData.sway * 0.45} y1="108" x2={138 + obsData.sway * 0.45} y2="108" stroke="var(--obs-accent-blue)" strokeWidth="4" />

                  <line x1={82 + obsData.sway * 0.45} y1="108" x2={82 + obsData.sway * 0.92} y2="72" stroke="var(--obs-ink)" strokeWidth="3" />
                  <line x1={134 + obsData.sway * 0.45} y1="108" x2={134 + obsData.sway * 0.92} y2="72" stroke="var(--obs-ink)" strokeWidth="3" />
                  <line x1={78 + obsData.sway * 0.92} y1="72" x2={138 + obsData.sway * 0.92} y2="72" stroke="var(--obs-accent-blue)" strokeWidth="4" />

                  <line x1={82 + obsData.sway * 0.92} y1="72" x2={82 + obsData.sway * 1.3} y2="36" stroke="var(--obs-ink)" strokeWidth="3" />
                  <line x1={134 + obsData.sway * 0.92} y1="72" x2={134 + obsData.sway * 1.3} y2="36" stroke="var(--obs-ink)" strokeWidth="3" />
                  <line x1={78 + obsData.sway * 1.3} y1="36" x2={138 + obsData.sway * 1.3} y2="36" stroke="var(--obs-accent-gold)" strokeWidth="4" />

                  <line x1="208" y1="144" x2="354" y2="144" stroke="var(--obs-accent-blue)" strokeWidth="1.4" />
                  <line x1="208" y1="144" x2="208" y2="32" stroke="var(--obs-accent-blue)" strokeWidth="1.4" />
                  <path
                    d={`M 208 ${120 - 10 * loadFactor} L 230 ${Math.max(38, 92 - 26 * loadFactor)} L 278 ${Math.max(38, 92 - 26 * loadFactor)} Q 308 ${105 - 12 * loadFactor} 350 132`}
                    fill="none"
                    stroke="var(--obs-accent-gold)"
                    strokeWidth="2.4"
                  />
                  <circle
                    cx={254 + obsData.sway * 0.65}
                    cy={Math.max(38, 92 - 26 * loadFactor)}
                    r="4.5"
                    fill="var(--obs-bg)"
                    stroke="var(--obs-accent-gold)"
                    strokeWidth="2"
                  />
                  <text x="282" y="166" textAnchor="middle" fill="var(--obs-ink-muted)" fontSize="9.5" fontWeight="600">
                    Sa(T) Design Spectrum
                  </text>
                </g>
              )}

              {observatory === 'infra' && (
                <g>
                  <path d="M 28 60 L 58 140 L 154 140 L 184 60" fill="none" stroke="var(--obs-ink)" strokeWidth="3.5" />
                  <path
                    d={`M ${48 - 7 * loadFactor} ${124 - 22 * loadFactor + obsData.sway * 0.14} L 58 140 L 154 140 L ${164 + 7 * loadFactor} ${124 - 22 * loadFactor + obsData.sway * 0.14} Z`}
                    fill="var(--obs-accent-blue)"
                    fillOpacity="0.32"
                    stroke="var(--obs-accent-blue)"
                    strokeWidth="2"
                  />
                  <path d="M 224 44 L 238 44 L 248 140 L 216 140 Z" fill="var(--obs-ink-muted)" />
                  <line x1="204" y1="140" x2="356" y2="140" stroke="var(--obs-accent-blue)" strokeWidth="2" />
                  <polygon
                    points={`248,140 ${248 + 34 * loadFactor},140 248,62`}
                    fill="var(--obs-accent-gold)"
                    fillOpacity="0.28"
                    stroke="var(--obs-accent-gold)"
                    strokeWidth="1.8"
                  />
                  <line x1="248" y1="62" x2="354" y2="62" stroke="var(--obs-accent-gold)" strokeWidth="1.4" strokeDasharray="4 3" />
                  <text x="106" y="168" textAnchor="middle" fill="var(--obs-ink-muted)" fontSize="9.5" fontWeight="600">
                    {uiLang === 'fa' ? 'کانال هیدرولیکی' : 'Open Channel'}
                  </text>
                  <text x="292" y="168" textAnchor="middle" fill="var(--obs-accent-gold)" fontSize="9.5" fontWeight="600">
                    {uiLang === 'fa' ? 'فشار خاک رانکین' : 'Rankine Earth Pressure'}
                  </text>
                </g>
              )}

              {observatory === 'special' && (
                <g>
                  <line x1="108" y1="32" x2="108" y2="156" stroke="var(--obs-ink)" strokeWidth="4" />
                  <line x1="272" y1="32" x2="272" y2="156" stroke="var(--obs-ink)" strokeWidth="4" />
                  {[42, 72, 144, 174].map((x) => (
                    <line key={`l-${x}`} x1="108" y1="38" x2={x} y2="120" stroke="var(--obs-accent-gold)" strokeOpacity="0.82" strokeWidth="1.3" />
                  ))}
                  {[206, 236, 308, 338].map((x) => (
                    <line key={`r-${x}`} x1="272" y1="38" x2={x} y2="120" stroke="var(--obs-accent-gold)" strokeOpacity="0.82" strokeWidth="1.3" />
                  ))}
                  <path
                    d={`M 20 120 L 108 120 Q 190 ${120 + 6.5 * loadFactor} 272 120 L 360 120`}
                    fill="none"
                    stroke="var(--obs-accent-blue)"
                    strokeWidth="4"
                  />
                  <g transform={`translate(${182 + obsData.sway * 1.9}, ${105 + 2.2 * loadFactor})`}>
                    <rect x="-18" y="0" width="36" height="11" rx="2" fill="var(--obs-accent-gold)" />
                    <circle cx="-11" cy="13" r="3" fill="var(--obs-ink)" />
                    <circle cx="11" cy="13" r="3" fill="var(--obs-ink)" />
                  </g>
                  <text x="190" y="172" textAnchor="middle" fill="var(--obs-ink-muted)" fontSize="9.5" fontWeight="600">
                    {uiLang === 'fa' ? 'پل کابلی تحت بار متحرک HL-93' : 'Cable-Stayed Deck under Moving HL-93 Load'}
                  </text>
                </g>
              )}
            </svg>

            {/* Live Tabular Numerical Readout Strip inside Adaptive Observatory Stage */}
            <div className="lg-observatory-bar px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                <div>
                  <span className="text-[#52697A] dark:text-[#9AB1C2] me-1.5">
                    {uiLang === 'fa' ? obsData.metric1LabelFa : obsData.metric1LabelEn}:
                  </span>
                  <span className="font-mono-tabular font-bold text-[#0066D6] dark:text-[#7CC4FF]" dir="ltr">
                    {obsData.metric1Value}
                  </span>
                </div>
                <div>
                  <span className="text-[#52697A] dark:text-[#9AB1C2] me-1.5">
                    {uiLang === 'fa' ? obsData.metric2LabelFa : obsData.metric2LabelEn}:
                  </span>
                  <span className="font-mono-tabular font-bold text-[#0F273B] dark:text-white" dir="ltr">
                    {obsData.metric2Value}
                  </span>
                </div>
              </div>

              <UniversityGlassButton
                size="sm"
                material="clear"
                tint={0.45}
                onClick={() => setIsObsPaused((p) => !p)}
                icon={
                  isObsPaused ? (
                    <Play className="w-3 h-3 text-[#173B59] dark:text-[#7CC4FF]" />
                  ) : (
                    <Pause className="w-3 h-3 text-[#173B59] dark:text-[#7CC4FF]" />
                  )
                }
                iconPosition="start"
              >
                {isObsPaused
                  ? uiLang === 'fa' ? 'پخش' : 'Play'
                  : uiLang === 'fa' ? 'توقف' : 'Pause'}
              </UniversityGlassButton>
            </div>
          </div>

          {/* Interactive Control & Governing Equation Deck */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#F4F8FC] dark:bg-[#0B1722]/85 border border-[#173B59]/12 dark:border-white/10 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className="font-semibold text-[#173B59] dark:text-[#E6EDF3] inline-flex items-center gap-1.5"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#007AFF] shrink-0" />
                    <span>{uiLang === 'fa' ? obsData.sliderLabelFa : obsData.sliderLabelEn}</span>
                  </span>
                  <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#7CC4FF]" dir="ltr">
                    {loadFactor.toFixed(2)}×
                  </span>
                </div>
                <UniversityGlassSlider
                  id="home-obs-load-slider"
                  min={0.45}
                  max={1.95}
                  step={0.05}
                  value={loadFactor}
                  onChange={setLoadFactor}
                  ariaLabel={uiLang === 'fa' ? obsData.sliderLabelFa : obsData.sliderLabelEn}
                  accentColor="#007AFF"
                  size="sm"
                />
                <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[#647783] dark:text-[#94A8B6]" dir="ltr">
                  <span>0.45×</span>
                  <span>1.20×</span>
                  <span>1.95×</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-[#647783] dark:text-[#94A8B6]">
                  {uiLang === 'fa' ? 'معادله حاکم بر مدل:' : 'Governing Engineering Equation:'}
                </div>
                <div
                  dir="ltr"
                  className="rounded-2xl bg-[#F4F8FC] dark:bg-[#0B1722]/85 border border-[#173B59]/12 dark:border-white/10 px-3.5 py-3 text-center text-[#173B59] dark:text-[#9AC0DC] overflow-x-auto"
                >
                  <Suspense fallback={<code className="font-mono-tabular text-xs">{obsData.eq}</code>}>
                    <LazyTextbookMath expr={obsData.eq} displayMode={false} size="xs" />
                  </Suspense>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              <UniversityGlassButton
                size="md"
                material="clear"
                tint={0.5}
                onClick={obsData.onFaculty}
                icon={
                  isRtl ? (
                    <ChevronLeft className="w-3.5 h-3.5 text-[#0066D6] dark:text-[#7CC4FF]" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-[#0066D6] dark:text-[#7CC4FF]" />
                  )
                }
                iconPosition="end"
              >
                {uiLang === 'fa' ? obsData.actionFa : obsData.actionEn}
              </UniversityGlassButton>

              <UniversityGlassButton
                size="md"
                material="tinted"
                onClick={obsData.onLab}
                className="bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-bold shadow-[0_10px_24px_-10px_rgba(0,122,255,0.45)]"
              >
                {uiLang === 'fa' ? obsData.labFa : obsData.labEn}
              </UniversityGlassButton>
            </div>
          </div>
        </div>
      </section>
    );
  }
);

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

  const stats = useMemo(() => getFacultyStats(), []);
  const activeMathLabsCount = FAC12_ACTIVE_VIRTUAL_LABS_COUNT;
  const totalInteractiveLabs = CALCULATORS.length + activeMathLabsCount;

  const completedModulesCount = useMemo(
    () => chapters.reduce((sum, ch) => sum + ch.done, 0),
    [chapters]
  );

  const lastStudied = useMemo(() => readLastStudiedLesson(), []);
  const lastStudiedFaculty = useMemo(
    () => (lastStudied ? getFacultyById(lastStudied.facultyId) : null),
    [lastStudied]
  );
  const lastStudiedSubtopic = useMemo(
    () =>
      lastStudiedFaculty && lastStudied
        ? lastStudiedFaculty.subtopics.find(
            (s) => s.lessonId === lastStudied.lessonId || s.id === lastStudied.lessonId
          )
        : null,
    [lastStudiedFaculty, lastStudied]
  );

  const fac12Info = useMemo(() => getFacultyById('fac12'), []);
  const fac12ActiveLessons = useMemo(
    () => (fac12Info ? fac12Info.subtopics.filter((s) => s.status !== 'upcoming').length : 48),
    [fac12Info]
  );

  const visibleFaculties = useMemo(() => {
    if (facultyCluster === 'all') return UNIVERSITY_FACULTIES;
    const allowed = new Set<string>(CLUSTER_IDS[facultyCluster]);
    return UNIVERSITY_FACULTIES.filter((f) => allowed.has(f.id));
  }, [facultyCluster]);

  const scrollToSection = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectRoadmapCluster = (cluster: Exclude<FacultyCluster, 'all'>) => {
    setFacultyCluster(cluster);
    scrollToSection('faculties-directory');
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

                {langMode === 'bi' && (
                  <p className="text-sm font-medium text-[#3D586D] dark:text-[#B8CAD8]" dir="ltr">
                    Civil Engineering Digital University · Architecture of Computation & Structure
                  </p>
                )}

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
                    void import('./FacultiesPortalView');
                  }}
                  onAction={() =>
                    Promise.all([
                      import('./FacultiesPortalView'),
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
                  className="w-full sm:w-auto"
                  icon={<GraduationCap className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF] shrink-0" />}
                  iconPosition="start"
                >
                  {t('شروع از صفر (پیش‌فصل ۰)', 'Start From Zero (Pre-Ch. 0)')}
                </UniversityGlassButton>

                <UniversityGlassButton
                  size="lg"
                  material="clear"
                  tint={0.35}
                  onClick={() => scrollToSection('live-observatory')}
                  className="w-full sm:w-auto"
                  icon={<ArrowDown className="w-3.5 h-3.5 text-[#0066D6] dark:text-[#7CC4FF] shrink-0" />}
                  iconPosition="end"
                >
                  {t('تجربه آزمایشگاه زنده', 'Try Live Observatory')}
                </UniversityGlassButton>
              </div>

              {/* Clean Compact Continue / Foundation Shortcut Bar (Never Obstructs Landmark Photo) */}
              {lastStudied && lastStudiedFaculty && lastStudiedSubtopic ? (
                <div className="pt-3 border-t border-[#007AFF]/14 dark:border-white/14 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                  <div className="min-w-0 flex-1 text-[#3B5468] dark:text-[#C6D5E1]">
                    <span className="font-semibold text-[#0066D6] dark:text-[#7CC4FF]">
                      {uiLang === 'fa' ? 'ادامه آخرین مطالعه:' : 'Continue:'}{' '}
                    </span>
                    <span className="font-bold text-[#0F273B] dark:text-white">
                      {langMode === 'en' ? lastStudiedSubtopic.titleEn : lastStudiedSubtopic.titleFa}
                    </span>
                    <span className="text-[#5B7384] dark:text-[#9AB1C2] ms-1.5 font-mono-tabular">
                      ({lastStudiedFaculty.code})
                    </span>
                  </div>
                  <UniversityGlassButton
                    size="sm"
                    material="tinted"
                    cssOnly
                    onClick={() => onOpenFaculties(lastStudiedFaculty.id, lastStudied.lessonId)}
                    className="bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-bold shadow-xs"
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
                    material="tinted"
                    cssOnly
                    onClick={() => onOpenFaculties('fac12')}
                    className="bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-bold shadow-xs"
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
              <div className="relative w-full max-w-[540px] lg:max-w-[580px] aspect-[828/700] rounded-[24px] overflow-hidden border border-white/85 dark:border-white/20 bg-[#DCE8F5] dark:bg-[#071529] shadow-[0_22px_50px_-18px_rgba(12,33,51,0.24)] dark:shadow-[0_26px_60px_-18px_rgba(0,0,0,0.75)] ring-1 ring-[#007AFF]/12 dark:ring-[#64B5FF]/15">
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
                      className="w-full h-full object-cover object-center block"
                    />
                  </picture>
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#DCEAF7] via-[#C3DBEE] to-[#A6CBE5] dark:from-[#173B59] dark:via-[#102B42] dark:to-[#071529]" />
                )}
                {/* Crisp Specular Liquid Glass Frame Bezel Highlight (zero white bottom haze) */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/45 dark:ring-white/16"
                  aria-hidden="true"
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
                    {t('دانشکده تخصصی عمران', 'Specialized Faculties')}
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
                    {t('سرفصل و درسنامه تخصصی', 'University Curriculum Topics')}
                  </div>
                </button>

                <button
 type="button"
 onClick={() => onOpenCalculators()}
 className="text-start group cursor-pointer lg:px-5"
 >
                  <div className="font-mono-tabular text-2xl sm:text-[1.75rem] font-bold text-[#0066D6] dark:text-[#7CC4FF] group-hover:text-[#0F273B] dark:group-hover:text-white transition-colors">
                    {totalInteractiveLabs}
                  </div>
                  <div className="text-[11px] sm:text-xs text-[#455F72] dark:text-[#C6D5E1] mt-0.5 font-medium">
                    {t('آزمایشگاه محاسباتی، ریاضی و FEM', 'Interactive Solvers, Math & FEM Labs')}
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
                    {t(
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
      {/* 2. INTERACTIVE ENGINEERING OBSERVATORY (LIVE BLUEPRINT BENCH)       */}
      {/* =================================================================== */}
      <LiveEngineeringObservatory
        langMode={langMode}
        onOpenFaculties={onOpenFaculties}
        onOpenCalculators={onOpenCalculators}
      />

      {/* =================================================================== */}
      {/* 3. GUIDED 4-STAGE ACADEMIC ROADMAP (WHERE TO START)                 */}
      {/* =================================================================== */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-[#173B59] dark:text-white">
              {t('نقشه راه تحصیل در دانشگاه عمران', 'Your 4-Stage Engineering Curriculum')}
            </h2>
            <p className="text-xs sm:text-sm text-[#647783] dark:text-[#94A8B6]">
              {t(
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

                    <p
                      className={`text-xs leading-[1.8] ${
                        isSelected ? 'text-white/85' : 'text-[#52697A] dark:text-[#94A8B6]'
                      }`}
                    >
                      {uiLang === 'fa' ? stage.descFa : stage.descEn}
                    </p>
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
              {t('دانشکده‌های دانشگاه عمران', `The ${stats.totalFaculties} Specialized Faculties`)}
            </h2>
            <p className="text-xs sm:text-sm text-[#647783] dark:text-[#94A8B6]">
              {t(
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
            const activeLessons = fac.subtopics.filter((s) => s.status !== 'upcoming').length;
            const totalLessons = fac.subtopics.length;
            const readinessRatio = totalLessons > 0 ? Math.round((activeLessons / totalLessons) * 100) : 0;
            const enterDelayMs = Math.min(idx * 24, 192);

            return (
              <button
 key={`${facultyCluster}-${fac.id}`}
 type="button"
 onClick={() => onOpenFaculties(fac.id)}
 onPointerEnter={() => onPrefetchFaculty?.(fac.id)}
 onFocus={() => onPrefetchFaculty?.(fac.id)}
 onPointerMove={handleIosCardPointerMove}
 style={{ '--ios-enter-delay': `${enterDelayMs}ms` } as React.CSSProperties}
 className={`ios-entry-card ios-card-enter lg-faculty-card group text-start ${UNIFIED_FACULTY_HOVER} rounded-[26px] p-5 sm:p-6 flex flex-col justify-between gap-4 cursor-pointer`}
 >
                <FacultyCardHoverChrome isRtl={isRtl} />

                <div className="relative z-10 space-y-3.5">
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
                          {fac.canonicalAssets.length} {uiLang === 'fa' ? 'منبع' : 'assets'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-[#0F273B] dark:text-white group-hover:text-[#1F4E75] dark:group-hover:text-[#64B5FF] transition-colors duration-200 leading-snug">
                      {langMode === 'en' ? fac.titleEn : fac.titleFa}
                    </h3>
                    {langMode === 'bi' && (
                      <div className="text-xs text-[#556C7D] dark:text-[#94A8B6] truncate" dir="ltr">
                        {fac.titleEn}
                      </div>
                    )}
                    <p className="text-[13px] sm:text-sm text-[#1F3445]/85 dark:text-[#CBD6DF] leading-[1.8] line-clamp-2 pt-0.5">
                      {langMode === 'en' ? fac.summaryEn : fac.summaryFa}
                    </p>
                  </div>
                </div>

                {/* Footer Action Strip with Specular Liquid Glass Entry Pill */}
                <div className="relative z-10 space-y-2.5 pt-1">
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
              </button>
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
            {t('آزمایشگاه‌ها، استودیو سه‌بعدی و منابع مرجع', 'Engineering Studios, Solvers & Reference Vault')}
          </h2>
          <p className="text-xs sm:text-sm text-[#647783] dark:text-[#94A8B6]">
            {t(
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
                    ? `${CALCULATORS.length} ماشین‌حساب SI · قاب FEM · استودیو چوپرا`
                    : `${CALCULATORS.length} SI Solvers · 2D Frame FEM · Chopra Studio`}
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
            <p className="text-xs text-[#556C7D] dark:text-[#94A8B6] leading-relaxed">
              {t(
                'حل گام‌به‌گام همراه با آزمون‌های استاندارد نمره‌دار برای سنجش تسلط.',
                'Step-by-step worked solutions paired with interactive graded engineering exams.'
              )}
            </p>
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
            <p className="text-xs text-[#556C7D] dark:text-[#94A8B6] leading-relaxed">
              {t(
                'جداول مقاطع فولادی، خواص مکانیکی مصالح و فرمول‌های خیز استاندارد.',
                'Structural steel section tables, material properties, and beam deflection charts.'
              )}
            </p>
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
            <p className="text-xs text-[#556C7D] dark:text-[#94A8B6] leading-relaxed">
              {t(
                'خمش نامتقارن، تحلیل پلاستیک، روش انرژی و پایداری ارتجاعی سازه‌ها.',
                'Unsymmetric bending, plastic analysis, energy methods, and elastic stability.'
              )}
            </p>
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
