import React, { Suspense, lazy, memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Pause,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import type { LangMode } from '../ChapterSandbox';
import type { CalculatorId } from '../../contracts/calculator_modes';
import type { SpecialStructuresModeId } from '../../lib/civil_calculators/special_structures_calculator';
import type { SeismicModeId } from '../../lib/chopra/seismic_calculator';
import type { WaterEnvModeId } from '../../lib/fluids/water_env_calculator';
import {
  UniversityGlassButton,
  UniversityGlassSlider,
  UniversityGlassTabs,
} from '../university-glass';

const LazyTextbookMath = lazy(() =>
  import('../TextbookMath').then((m) => ({ default: m.TextbookMath }))
);

export type ObservatoryDiscipline = 'structures' | 'math' | 'seismic' | 'infra' | 'special';

export interface LiveObservatoryProps {
  langMode: LangMode;
  onOpenFaculties: (facId?: string | null, lessonId?: string | null) => void;
  onOpenCalculators: (
    calcId?: CalculatorId,
    opts?: {
      seismicMode?: SeismicModeId;
      waterMode?: WaterEnvModeId;
      specialMode?: SpecialStructuresModeId;
    }
  ) => void;
}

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

/**
 * Self-contained Live Engineering Observatory.
 * Owns its own requestAnimationFrame phase loop and only runs while intersecting the viewport
 * (and pauses automatically when off-screen, hidden, paused, or under `prefers-reduced-motion: reduce`).
 */
export const LiveEngineeringObservatory: React.FC<LiveObservatoryProps> = memo(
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

      const hasObserver = typeof IntersectionObserver !== 'undefined' && !!sectionRef.current;
      let rafId = 0;
      let isInView = !hasObserver;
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
        const MIN_FRAME_INTERVAL_MS = 45;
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
      if (hasObserver && sectionRef.current) {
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

      if (!hasObserver) {
        startLoop();
      }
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
              <span className="font-mono-tabular text-[#4A6070] dark:text-[#94A8B6]" dir="ltr">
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
                  <span className="font-semibold text-[#173B59] dark:text-[#E6EDF3] inline-flex items-center gap-1.5">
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
                <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[#4A6070] dark:text-[#94A8B6]" dir="ltr">
                  <span>0.45×</span>
                  <span>1.20×</span>
                  <span>1.95×</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-[#4A6070] dark:text-[#94A8B6]">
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

LiveEngineeringObservatory.displayName = 'LiveEngineeringObservatory';
export default LiveEngineeringObservatory;
