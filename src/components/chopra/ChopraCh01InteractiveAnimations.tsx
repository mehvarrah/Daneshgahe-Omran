import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Film,
  Pause,
  Play,
  RotateCcw,
  StepBack,
  StepForward,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  CH01_ANIMATION_STORYBOARDS,
  type Ch01AnimationStoryboard,
} from '../../data/faculties/fac07/chopra_ch01_textbook_core';
import {
  computeColumnStiffness,
  computeElementForces,
  sampleFreeVibrationDampingPair,
  simulateBaseExcitationSDOF,
  simulateExternalForceSDOF,
  simulateStaticDynamicSuperposition,
} from '../../lib/chopra/chopra_ch01_textbook_physics';
import { RichMathText } from '../lesson/TextbookMath';

interface Props {
  langMode: LangMode;
}

const SVG_FONT = 'ui-sans-serif, system-ui, -apple-system, sans-serif';
const SVG_MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

function makeCoilSpring(x1: number, x2: number, y: number, coils = 6, amp = 9): string {
  const lead = 10;
  const span = Math.max(24, x2 - x1 - 2 * lead);
  const step = span / (coils * 2);
  let d = `M ${x1.toFixed(1)} ${y} L ${(x1 + lead).toFixed(1)} ${y}`;
  for (let i = 0; i < coils * 2; i++) {
    const px = x1 + lead + (i + 0.5) * step;
    const py = y + (i % 2 === 0 ? -amp : amp);
    d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  d += ` L ${(x2 - lead).toFixed(1)} ${y} L ${x2.toFixed(1)} ${y}`;
  return d;
}

function useReducedMotionPref(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);
  return reduced;
}

function useLoopClock(playing: boolean, durationS: number, speed = 1): [number, React.Dispatch<React.SetStateAction<number>>] {
  const [timeS, setTimeS] = useState(0);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);

  useEffect(() => {
    if (!playing || typeof window === 'undefined') {
      lastTsRef.current = null;
      return;
    }
    const tick = (ts: number) => {
      if (lastTsRef.current !== null) {
        const elapsed = (ts - lastTsRef.current) / 1000;
        if (elapsed >= 0.032) {
          const dt = Math.min(0.06, elapsed) * speed;
          setTimeS((prev) => (prev + dt) % durationS);
          lastTsRef.current = ts;
        }
      } else {
        lastTsRef.current = ts;
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      lastTsRef.current = null;
    };
  }, [playing, durationS, speed]);

  return [timeS, setTimeS];
}

// ----------------------------------------------------------------------------
// ANIMATION 01: 7-Stage SDOF Idealization Morph
// ----------------------------------------------------------------------------
const Anim01SdofMorph: React.FC<{ isFa: boolean; reducedMotion: boolean }> = ({ isFa, reducedMotion }) => {
  const [stage, setStage] = useState(0);
  const [autoPlay, setAutoPlay] = useState(!reducedMotion);

  const stages = useMemo(
    () => [
      {
        fa: '۱. سازه واقعی (قاب صنعتی یک‌طبقه با جرم بام و دو ستون)',
        en: '1. Real Structure (One-story industrial portal frame)',
        tag: 'Real Frame',
      },
      {
        fa: '۲. شناسایی جرم غالب در تراز سقف و تمرکز آن در جرم متمرکز m',
        en: '2. Identify dominant roof weight and lump into mass m = W/g',
        tag: 'Lumped Mass m',
      },
      {
        fa: '۳. صرف‌نظر از جرم ناچیز ستون‌ها در مقایسه با سقف صلب',
        en: '3. Idealize columns as massless flexural springs',
        tag: 'Massless Columns',
      },
      {
        fa: '۴. استخراج سختی جانبی معادل دو ستون موازی k = 24EI_c/h³',
        en: '4. Collapse column bending into lateral stiffness k = 24EI_c/h³',
        tag: 'Stiffness k',
      },
      {
        fa: '۵. جایگزینی اتلاف انرژی اتصالات و مصالح با میراگر ویسکوز c',
        en: '5. Represent energy dissipation via equivalent viscous dashpot c',
        tag: 'Damping c',
      },
      {
        fa: '۶. تعریف تنها یک درجه آزادی افقی u(t) برای کل جرم سقف',
        en: '6. Assign single horizontal degree of freedom u(t)',
        tag: '1-DOF u(t)',
      },
      {
        fa: '۷. مدل کامل جرم–فنر–میراگر آماده تشکیل معادله حرکت',
        en: '7. Complete Mass–Spring–Damper model ready for EOM',
        tag: 'Complete SDOF',
      },
    ],
    []
  );

  useEffect(() => {
    if (!autoPlay || typeof window === 'undefined') return;
    const id = window.setInterval(() => {
      setStage((s) => (s + 1) % 7);
    }, 2600);
    return () => window.clearInterval(id);
  }, [autoPlay]);

  const showMassGlow = stage >= 1;
  const showMasslessCols = stage >= 2;
  const showSpring = stage >= 3;
  const showDamper = stage >= 4;
  const showDof = stage >= 5;
  const showFinalModel = stage >= 6;

  return (
    <div className="space-y-3" data-testid="ch01-anim01">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoPlay((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors cursor-pointer"
          >
            {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {autoPlay ? (isFa ? 'توقف' : 'Pause') : (isFa ? 'پخش خودکار' : 'Auto-Play')}
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoPlay(false);
              setStage((s) => (s + 6) % 7);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Previous stage"
          >
            <StepBack className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoPlay(false);
              setStage((s) => (s + 1) % 7);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Next stage"
          >
            <StepForward className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoPlay(false);
              setStage(0);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Reset"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="text-xs font-bold tabular-nums text-sky-700 dark:text-sky-300">
          {isFa ? `مرحله ${stage + 1} از ۷` : `Stage ${stage + 1} of 7`} · {stages[stage].tag}
        </div>
      </div>

      {/* Stage selector strip */}
      <div className="grid grid-cols-7 gap-1">
        {stages.map((st, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              setAutoPlay(false);
              setStage(idx);
            }}
            className={`py-1.5 px-1 rounded-lg text-[11px] font-bold tabular-nums transition-colors cursor-pointer border ${
              idx === stage
                ? 'bg-sky-600 text-white border-sky-600'
                : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-sky-400'
            }`}
          >
            {idx + 1}
          </button>
        ))}
      </div>

      {/* Morphing SVG Stage */}
      <div dir="ltr" className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-950/70 p-3">
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label="SDOF Idealization Morph">
          <defs>
            <marker id="ch1a1-arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#0284c7" />
            </marker>
            <pattern id="ch1a1-h" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke="#94a3b8" strokeWidth="1.4" />
            </pattern>
          </defs>

          {/* Left: Physical / Transitioning Frame */}
          <rect x="26" y="198" width="278" height="16" fill="url(#ch1a1-h)" stroke="#64748b" strokeWidth="1.4" />
          {/* Columns */}
          <rect
            x="76"
            y="92"
            width={showMasslessCols ? 6 : 16}
            height="106"
            fill={showMasslessCols ? '#059669' : '#94a3b8'}
            fillOpacity={showMasslessCols ? 0.85 : 0.45}
            stroke={showMasslessCols ? '#059669' : '#334155'}
            strokeWidth="1.6"
          />
          <rect
            x="234"
            y="92"
            width={showMasslessCols ? 6 : 16}
            height="106"
            fill={showMasslessCols ? '#059669' : '#94a3b8'}
            fillOpacity={showMasslessCols ? 0.85 : 0.45}
            stroke={showMasslessCols ? '#059669' : '#334155'}
            strokeWidth="1.6"
          />
          {/* Roof Slab */}
          <rect
            x="54"
            y="62"
            width="218"
            height="30"
            rx="4"
            fill="#0284c7"
            fillOpacity={showMassGlow ? 0.34 : 0.16}
            stroke="#0284c7"
            strokeWidth={showMassGlow ? 2.8 : 1.8}
          />
          <text x="163" y="81" textAnchor="middle" fontFamily={SVG_MONO} fontSize="12" fontWeight="800" fill="#0369a1" className="dark:fill-sky-300">
            {showMassGlow ? 'Lumped Mass m = W/g' : 'Roof Slab + Dead Load'}
          </text>
          {showMasslessCols && (
            <text x="163" y="150" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10.5" fontWeight="700" fill="#059669">
              Massless Columns → k = 24EI_c/h³
            </text>
          )}
          {showDof && (
            <g>
              <line x1="163" y1="42" x2="235" y2="42" stroke="#0284c7" strokeWidth="2.4" markerEnd="url(#ch1a1-arr)" />
              <text x="199" y="34" textAnchor="middle" fontFamily={SVG_MONO} fontSize="11.5" fontWeight="700" fill="#0284c7">
                u(t)
              </text>
            </g>
          )}

          {/* Morph Bridge Arrow */}
          <line x1="322" y1="126" x2="386" y2="126" stroke="#0284c7" strokeWidth="2.6" markerEnd="url(#ch1a1-arr)" />
          <text x="354" y="114" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10.5" fontWeight="700" fill="#0284c7">
            Stage {stage + 1}/7
          </text>

          {/* Right: Emergent Mechanical SDOF Model */}
          <rect x="412" y="64" width="18" height="126" fill="url(#ch1a1-h)" stroke="#64748b" strokeWidth="1.5" />
          {/* Spring */}
          <g opacity={showSpring ? 1 : 0.22}>
            <path d={makeCoilSpring(430, 558, 96, 6, 10)} fill="none" stroke="#059669" strokeWidth="2.6" />
            <text x="494" y="76" textAnchor="middle" fontFamily={SVG_MONO} fontSize="11.5" fontWeight="700" fill="#059669">
              k (Spring)
            </text>
          </g>
          {/* Damper */}
          <g opacity={showDamper ? 1 : 0.18}>
            <line x1="430" y1="158" x2="478" y2="158" stroke="#d97706" strokeWidth="2.4" />
            <polyline points="478,144 518,144 518,172 478,172" fill="none" stroke="#d97706" strokeWidth="2.4" />
            <line x1="496" y1="148" x2="496" y2="168" stroke="#d97706" strokeWidth="3.6" />
            <line x1="496" y1="158" x2="558" y2="158" stroke="#d97706" strokeWidth="2.4" />
            <text x="494" y="190" textAnchor="middle" fontFamily={SVG_MONO} fontSize="11.5" fontWeight="700" fill="#d97706">
              c (Dashpot)
            </text>
          </g>
          {/* Mass Block */}
          <g opacity={showMassGlow ? 1 : 0.3}>
            <rect
              x="558"
              y="76"
              width="98"
              height="104"
              rx="10"
              fill="#0284c7"
              fillOpacity={showFinalModel ? 0.26 : 0.15}
              stroke="#0284c7"
              strokeWidth={showFinalModel ? 3 : 2}
            />
            <text x="607" y="132" textAnchor="middle" fontFamily={SVG_MONO} fontSize="22" fontWeight="800" fill="#0369a1" className="dark:fill-sky-300">
              m
            </text>
            <circle cx="580" cy="188" r="6" fill="none" stroke="#64748b" strokeWidth="1.6" />
            <circle cx="634" cy="188" r="6" fill="none" stroke="#64748b" strokeWidth="1.6" />
            <line x1="544" y1="196" x2="674" y2="196" stroke="#64748b" strokeWidth="1.8" />
          </g>
          {/* DOF + Force on final stage */}
          {showDof && (
            <g>
              <line x1="607" y1="52" x2="672" y2="52" stroke="#0284c7" strokeWidth="2.4" markerEnd="url(#ch1a1-arr)" />
              <text x="640" y="42" textAnchor="middle" fontFamily={SVG_MONO} fontSize="12" fontWeight="700" fill="#0284c7">
                u(t)
              </text>
            </g>
          )}
          {showFinalModel && (
            <g>
              <line x1="660" y1="128" x2="734" y2="128" stroke="#dc2626" strokeWidth="3" markerEnd="url(#ch1a1-arr)" />
              <text x="698" y="116" textAnchor="middle" fontFamily={SVG_MONO} fontSize="12.5" fontWeight="800" fill="#dc2626">
                p(t)
              </text>
              <text x="580" y="232" textAnchor="middle" fontFamily={SVG_MONO} fontSize="11.5" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
                m ü + c u̇ + k u = p(t)
              </text>
            </g>
          )}
        </svg>
      </div>

      <p className="text-xs sm:text-[13px] font-medium text-slate-700 dark:text-slate-200 bg-sky-50/70 dark:bg-sky-950/35 border border-sky-200/75 dark:border-sky-800/60 rounded-xl px-3.5 py-2.5">
        {isFa ? stages[stage].fa : stages[stage].en}
      </p>
    </div>
  );
};

// ----------------------------------------------------------------------------
// ANIMATION 02: Column Stiffness Comparison (Fixed-Fixed vs Pinned-Fixed)
// ----------------------------------------------------------------------------
const Anim02StiffnessCompare: React.FC<{ isFa: boolean }> = ({ isFa }) => {
  const [forceKN, setForceKN] = useState(120);
  const [heightM, setHeightM] = useState(4.5);
  const [icUnits, setIcUnits] = useState(1.2); // x10^-4 m^4
  const E = 200e9;

  const fixed = useMemo(
    () => computeColumnStiffness(E, icUnits * 1e-4, heightM, 'fixed-fixed', forceKN * 1000),
    [forceKN, heightM, icUnits]
  );
  const pinned = useMemo(
    () => computeColumnStiffness(E, icUnits * 1e-4, heightM, 'pinned-fixed', forceKN * 1000),
    [forceKN, heightM, icUnits]
  );

  // Map deflections (meters) to visual pixels capped safely
  const pxScale = 900; // 1 mm -> 0.9 px
  const dxFixed = Math.min(72, fixed.tipDeflection * pxScale);
  const dxPinned = Math.min(110, pinned.tipDeflection * pxScale);

  return (
    <div className="space-y-3" data-testid="ch01-anim02">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <label className="block text-xs">
          <div className="flex justify-between mb-1 text-slate-700 dark:text-slate-300 font-semibold">
            <span>{isFa ? 'نیروی جانبی P' : 'Lateral Force P'}</span>
            <span className="tabular-nums font-bold text-sky-700 dark:text-sky-300">{forceKN} kN</span>
          </div>
          <input
            type="range"
            min={20}
            max={240}
            step={10}
            value={forceKN}
            onChange={(e) => setForceKN(Number(e.target.value))}
            className="w-full accent-sky-600 cursor-pointer"
          />
        </label>
        <label className="block text-xs">
          <div className="flex justify-between mb-1 text-slate-700 dark:text-slate-300 font-semibold">
            <span>{isFa ? 'ارتفاع ستون h' : 'Column Height h'}</span>
            <span className="tabular-nums font-bold text-emerald-700 dark:text-emerald-300">{heightM.toFixed(1)} m</span>
          </div>
          <input
            type="range"
            min={3.0}
            max={6.5}
            step={0.5}
            value={heightM}
            onChange={(e) => setHeightM(Number(e.target.value))}
            className="w-full accent-emerald-600 cursor-pointer"
          />
        </label>
        <label className="block text-xs">
          <div className="flex justify-between mb-1 text-slate-700 dark:text-slate-300 font-semibold">
            <span>{isFa ? 'ممان اینرسی I_c' : 'Moment of Inertia I_c'}</span>
            <span className="tabular-nums font-bold text-amber-700 dark:text-amber-300">{icUnits.toFixed(1)}×10⁻⁴ m⁴</span>
          </div>
          <input
            type="range"
            min={0.6}
            max={2.4}
            step={0.2}
            value={icUnits}
            onChange={(e) => setIcUnits(Number(e.target.value))}
            className="w-full accent-amber-600 cursor-pointer"
          />
        </label>
      </div>

      <div dir="ltr" className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-950/70 p-3">
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label="Fixed-fixed vs pinned-fixed lateral stiffness comparison">
          <defs>
            <marker id="ch1a2-arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#dc2626" />
            </marker>
          </defs>

          {/* Left: Fixed-Fixed (Double Curvature) */}
          <rect x="14" y="14" width="224" height="222" rx="10" fill="none" stroke="#cbd5e1" strokeWidth="1.2" className="dark:stroke-slate-700" />
          <text x="126" y="34" textAnchor="middle" fontFamily={SVG_FONT} fontSize="11.5" fontWeight="700" fill="#059669">
            Fixed–Fixed (12EI/h³)
          </text>
          <line x1="56" y1="204" x2="196" y2="204" stroke="#64748b" strokeWidth="2.6" />
          {/* Ghost undeformed */}
          <line x1="94" y1="204" x2="94" y2="76" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 3" />
          {/* Double-curvature deflected shape */}
          <path
            d={`M 94 204 C 94 148, ${(94 + dxFixed).toFixed(1)} 132, ${(94 + dxFixed).toFixed(1)} 76`}
            fill="none"
            stroke="#059669"
            strokeWidth="3.2"
          />
          {/* Rigid cap */}
          <rect x={76 + dxFixed} y="64" width="36" height="12" rx="2" fill="#059669" fillOpacity="0.25" stroke="#059669" strokeWidth="1.8" />
          <line x1={38 + dxFixed} y1="70" x2={72 + dxFixed} y2="70" stroke="#dc2626" strokeWidth="2.4" markerEnd="url(#ch1a2-arr)" />
          <text x="126" y="226" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10.5" fontWeight="700" fill="#059669">
            u = {(fixed.tipDeflection * 1000).toFixed(1)} mm
          </text>

          {/* Middle: Pinned-Fixed (Single Curvature) */}
          <rect x="256" y="14" width="240" height="222" rx="10" fill="none" stroke="#cbd5e1" strokeWidth="1.2" className="dark:stroke-slate-700" />
          <text x="376" y="34" textAnchor="middle" fontFamily={SVG_FONT} fontSize="11.5" fontWeight="700" fill="#d97706">
            Pinned Base (3EI/h³)
          </text>
          <line x1="292" y1="204" x2="458" y2="204" stroke="#64748b" strokeWidth="2.2" />
          <polygon points="326,204 334,192 342,204" fill="none" stroke="#d97706" strokeWidth="1.8" />
          <line x1="334" y1="192" x2="334" y2="76" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 3" />
          {/* Single curvature curve */}
          <path
            d={`M 334 192 Q ${(334 + dxPinned * 0.65).toFixed(1)} 132, ${(334 + dxPinned).toFixed(1)} 76`}
            fill="none"
            stroke="#d97706"
            strokeWidth="3.2"
          />
          <rect x={316 + dxPinned} y="64" width="36" height="12" rx="2" fill="#d97706" fillOpacity="0.25" stroke="#d97706" strokeWidth="1.8" />
          <line x1={278 + dxPinned} y1="70" x2={312 + dxPinned} y2="70" stroke="#dc2626" strokeWidth="2.4" markerEnd="url(#ch1a2-arr)" />
          <text x="376" y="226" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10.5" fontWeight="700" fill="#d97706">
            u = {(pinned.tipDeflection * 1000).toFixed(1)} mm (4× larger!)
          </text>

          {/* Right: Synchronized f_S - u Slope Graph */}
          <rect x="514" y="14" width="232" height="222" rx="10" fill="none" stroke="#cbd5e1" strokeWidth="1.2" className="dark:stroke-slate-700" />
          <text x="630" y="34" textAnchor="middle" fontFamily={SVG_FONT} fontSize="11.5" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
            Force–Displacement f_S vs. u
          </text>
          <line x1="546" y1="198" x2="726" y2="198" stroke="#64748b" strokeWidth="1.4" />
          <line x1="546" y1="198" x2="546" y2="54" stroke="#64748b" strokeWidth="1.4" />
          {/* Fixed slope line */}
          <line x1="546" y1="198" x2={546 + Math.min(160, dxFixed * 1.3)} y2={198 - (forceKN / 240) * 130} stroke="#059669" strokeWidth="2.8" />
          <circle cx={546 + Math.min(160, dxFixed * 1.3)} cy={198 - (forceKN / 240) * 130} r="4.5" fill="#059669" />
          {/* Pinned slope line */}
          <line x1="546" y1="198" x2={546 + Math.min(168, dxPinned * 1.3)} y2={198 - (forceKN / 240) * 130} stroke="#d97706" strokeWidth="2.8" />
          <circle cx={546 + Math.min(168, dxPinned * 1.3)} cy={198 - (forceKN / 240) * 130} r="4.5" fill="#d97706" />
          <text x="724" y="213" textAnchor="end" fontFamily={SVG_MONO} fontSize="10" fill="#64748b">u [mm]</text>
          <text x="552" y="64" fontFamily={SVG_MONO} fontSize="10" fill="#64748b">P [kN]</text>
          <text x="630" y="228" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10" fill="#475569" className="dark:fill-slate-300">
            k_ff / k_pf = 4.00 exact
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-800/60 bg-emerald-50/60 dark:bg-emerald-950/30 p-2.5">
          <div className="text-[11px] text-slate-600 dark:text-slate-400">{isFa ? 'سختی گیردار (۱ ستون)' : 'Fixed-Fixed k'}</div>
          <div className="font-bold tabular-nums text-emerald-700 dark:text-emerald-300">{(fixed.kColumn / 1000).toFixed(0)} kN/m</div>
        </div>
        <div className="rounded-xl border border-amber-200/80 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/30 p-2.5">
          <div className="text-[11px] text-slate-600 dark:text-slate-400">{isFa ? 'سختی مفصلی (۱ ستون)' : 'Pinned-Base k'}</div>
          <div className="font-bold tabular-nums text-amber-700 dark:text-amber-300">{(pinned.kColumn / 1000).toFixed(0)} kN/m</div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60 p-2.5">
          <div className="text-[11px] text-slate-600 dark:text-slate-400">{isFa ? 'خیز گیردار' : 'Fixed Drift'}</div>
          <div className="font-bold tabular-nums text-slate-900 dark:text-slate-100">{(fixed.tipDeflection * 1000).toFixed(1)} mm</div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60 p-2.5">
          <div className="text-[11px] text-slate-600 dark:text-slate-400">{isFa ? 'خیز مفصلی' : 'Pinned Drift'}</div>
          <div className="font-bold tabular-nums text-slate-900 dark:text-slate-100">{(pinned.tipDeflection * 1000).toFixed(1)} mm</div>
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// ANIMATION 03: Undamped vs Damped Free Vibration & Energy Dissipation
// ----------------------------------------------------------------------------
const Anim03DampingEnergy: React.FC<{ isFa: boolean; reducedMotion: boolean }> = ({ isFa, reducedMotion }) => {
  const [playing, setPlaying] = useState(!reducedMotion);
  const [zetaPct, setZetaPct] = useState(8);
  const [timeS, setTimeS] = useLoopClock(playing, 6.0, 1);

  const omegaN = 5.0; // rad/s
  const u0 = 1.0;
  const zeta = zetaPct / 100;
  const snap = sampleFreeVibrationDampingPair(u0, omegaN, zeta, timeS);

  const traces = useMemo(() => {
    const ptsUndamped: string[] = [];
    const ptsDamped: string[] = [];
    const N = 160;
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * 6.0;
      const s = sampleFreeVibrationDampingPair(u0, omegaN, zeta, t);
      const x = 44 + (t / 6.0) * 284;
      ptsUndamped.push(`${x.toFixed(1)},${(122 - s.uUndamped * 44).toFixed(1)}`);
      ptsDamped.push(`${x.toFixed(1)},${(122 - s.uDamped * 44).toFixed(1)}`);
    }
    return { undamped: ptsUndamped.join(' '), damped: ptsDamped.join(' ') };
  }, [zeta]);

  const xMassTop = 212 + snap.uUndamped * 58;
  const xMassBot = 212 + snap.uDamped * 58;
  const cursorX = 44 + (timeS / 6.0) * 284;
  const energyPct = Math.round(snap.energyRatioDamped * 100);

  return (
    <div className="space-y-3" data-testid="ch01-anim03">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? (isFa ? 'توقف' : 'Pause') : (isFa ? 'پخش' : 'Play')}
          </button>
          <button
            type="button"
            onClick={() => setTimeS(0)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {isFa ? 'شروع مجدد' : 'Reset'}
          </button>
        </div>

        <label className="flex items-center gap-2.5 text-xs flex-1 max-w-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
            {isFa ? 'نسبت میرایی ζ' : 'Damping ζ'}
          </span>
          <input
            type="range"
            min={0}
            max={25}
            step={1}
            value={zetaPct}
            onChange={(e) => setZetaPct(Number(e.target.value))}
            className="flex-1 accent-amber-600 cursor-pointer"
          />
          <span className="tabular-nums font-bold text-amber-700 dark:text-amber-300 w-10 text-end">{zetaPct}%</span>
        </label>
      </div>

      <div dir="ltr" className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Stacked Oscillators */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-950/70 p-2.5">
          <svg viewBox="0 0 360 220" className="w-full h-auto" role="img" aria-label="Undamped vs Damped Mass-Spring-Damper">
            {/* Top: Undamped */}
            <text x="12" y="20" fontFamily={SVG_FONT} fontSize="11" fontWeight="700" fill="#0284c7">
              Undamped (ζ = 0%) — Eternal Oscillation
            </text>
            <rect x="16" y="34" width="12" height="54" fill="#94a3b8" />
            <line x1="212" y1="28" x2="212" y2="96" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1" />
            <path d={makeCoilSpring(28, xMassTop - 24, 60, 6, 8)} fill="none" stroke="#059669" strokeWidth="2.2" />
            <rect x={xMassTop - 24} y="38" width="48" height="44" rx="6" fill="#0284c7" fillOpacity="0.2" stroke="#0284c7" strokeWidth="2.2" />
            <text x={xMassTop} y="64" textAnchor="middle" fontFamily={SVG_MONO} fontSize="13" fontWeight="800" fill="#0369a1" className="dark:fill-sky-300">m</text>

            {/* Bottom: Damped */}
            <text x="12" y="122" fontFamily={SVG_FONT} fontSize="11" fontWeight="700" fill="#d97706">
              Viscously Damped (ζ = {zetaPct}%) — Energy Decays
            </text>
            <rect x="16" y="136" width="12" height="68" fill="#94a3b8" />
            <line x1="212" y1="130" x2="212" y2="208" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1" />
            <path d={makeCoilSpring(28, xMassBot - 24, 154, 6, 7)} fill="none" stroke="#059669" strokeWidth="2.2" />
            {/* Dashpot */}
            <line x1="28" y1="186" x2="96" y2="186" stroke="#d97706" strokeWidth="2" />
            <polyline points="96,176 138,176 138,196 96,196" fill="none" stroke="#d97706" strokeWidth="2" />
            <line x1={116 + snap.uDamped * 18} y1="179" x2={116 + snap.uDamped * 18} y2="193" stroke="#d97706" strokeWidth="3.2" />
            <line x1={116 + snap.uDamped * 18} y1="186" x2={xMassBot - 24} y2="186" stroke="#d97706" strokeWidth="2" />
            <rect x={xMassBot - 24} y="142" width="48" height="54" rx="6" fill="#d97706" fillOpacity="0.2" stroke="#d97706" strokeWidth="2.2" />
            <text x={xMassBot} y="173" textAnchor="middle" fontFamily={SVG_MONO} fontSize="13" fontWeight="800" fill="#b45309" className="dark:fill-amber-300">m</text>
          </svg>
        </div>

        {/* Synchronized Graph + Energy Bar */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-950/70 p-2.5 flex flex-col justify-between gap-2">
          <svg viewBox="0 0 360 190" className="w-full h-auto" role="img" aria-label="Undamped vs Damped time history">
            <text x="12" y="18" fontFamily={SVG_FONT} fontSize="11" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
              Time History u(t)  |  t = {timeS.toFixed(2)} s
            </text>
            <line x1="44" y1="122" x2="332" y2="122" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 3" />
            <line x1="44" y1="36" x2="44" y2="178" stroke="#64748b" strokeWidth="1.2" />
            <polyline points={traces.undamped} fill="none" stroke="#0284c7" strokeWidth="1.8" strokeOpacity="0.65" strokeDasharray="4 3" />
            <polyline points={traces.damped} fill="none" stroke="#d97706" strokeWidth="2.6" />
            <line x1={cursorX} y1="36" x2={cursorX} y2="178" stroke="#dc2626" strokeWidth="1.4" />
            <circle cx={cursorX} cy={122 - snap.uDamped * 44} r="4" fill="#d97706" />
            <text x="330" y="34" textAnchor="end" fontFamily={SVG_MONO} fontSize="9.5" fill="#0284c7">--- Undamped</text>
            <text x="330" y="47" textAnchor="end" fontFamily={SVG_MONO} fontSize="9.5" fontWeight="700" fill="#d97706">— Damped</text>
          </svg>

          <div className="px-2 pb-1 space-y-1 text-[11px]" dir={isFa ? 'rtl' : 'ltr'}>
            <div className="flex justify-between font-semibold">
              <span className="text-emerald-700 dark:text-emerald-300">
                {isFa ? 'انرژی مکانیکی باقی‌مانده (E_K + E_S)' : 'Remaining Mechanical Energy'}
              </span>
              <span className="tabular-nums font-bold text-slate-900 dark:text-slate-100">{energyPct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-amber-200/80 dark:bg-amber-950 overflow-hidden">
              <div
                className="h-full bg-emerald-600 transition-transform origin-left"
                style={{ width: `${energyPct}%` }}
              />
            </div>
            <div className="flex justify-between text-[10.5px] text-slate-500 dark:text-slate-400 tabular-nums">
              <span>{isFa ? `اتلاف حرارتی میراگر: ${100 - energyPct}%` : `Dissipated Heat: ${100 - energyPct}%`}</span>
              <span>u̇ = {snap.vDamped.toFixed(2)} m/s</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// ANIMATION 04: External Force & Live d'Alembert FBD Balance
// ----------------------------------------------------------------------------
const Anim04ExternalEom: React.FC<{ isFa: boolean; reducedMotion: boolean }> = ({ isFa, reducedMotion }) => {
  const [playing, setPlaying] = useState(!reducedMotion);
  const [omegaBar, setOmegaBar] = useState(5.5);
  const [zetaPct, setZetaPct] = useState(6);
  const [timeS, setTimeS] = useLoopClock(playing, 5.0, 1);

  const m = 40000; // 40 t
  const k = 3600000; // 3600 kN/m -> wn = 9.487 rad/s
  const p0 = 60000; // 60 kN

  const samples = useMemo(
    () => simulateExternalForceSDOF(m, k, zetaPct / 100, p0, omegaBar, 5.0, 250),
    [omegaBar, zetaPct]
  );

  const idx = Math.min(samples.length - 1, Math.round((timeS / 5.0) * (samples.length - 1)));
  const cur = samples[idx];
  const maxU = useMemo(() => Math.max(0.01, ...samples.map((s) => Math.abs(s.u))), [samples]);

  const uPath = useMemo(
    () =>
      samples
        .map((s, i) => {
          const x = 36 + (i / (samples.length - 1)) * 300;
          const y = 102 - (s.u / maxU) * 48;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' '),
    [samples, maxU]
  );
  const pPath = useMemo(
    () =>
      samples
        .map((s, i) => {
          const x = 36 + (i / (samples.length - 1)) * 300;
          const y = 102 - (s.p / p0) * 34;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' '),
    [samples]
  );

  const massShift = (cur.u / maxU) * 36;
  const fScale = 58 / 120000; // px per N
  const clampVec = (val: number) => Math.max(-72, Math.min(72, val * fScale));
  const cursorX = 36 + (idx / (samples.length - 1)) * 300;

  return (
    <div className="space-y-3" data-testid="ch01-anim04">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? (isFa ? 'توقف' : 'Pause') : (isFa ? 'پخش' : 'Play')}
          </button>
          <button
            type="button"
            onClick={() => setTimeS(0)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs flex-1 justify-end">
          <label className="flex items-center gap-2 min-w-[170px]">
            <span className="font-semibold text-slate-700 dark:text-slate-300">ω̄</span>
            <input
              type="range"
              min={2}
              max={12}
              step={0.5}
              value={omegaBar}
              onChange={(e) => setOmegaBar(Number(e.target.value))}
              className="flex-1 accent-sky-600 cursor-pointer"
            />
            <span className="tabular-nums font-bold text-sky-700 dark:text-sky-300">{omegaBar.toFixed(1)} rad/s</span>
          </label>
          <label className="flex items-center gap-2 min-w-[140px]">
            <span className="font-semibold text-slate-700 dark:text-slate-300">ζ</span>
            <input
              type="range"
              min={2}
              max={20}
              step={1}
              value={zetaPct}
              onChange={(e) => setZetaPct(Number(e.target.value))}
              className="flex-1 accent-amber-600 cursor-pointer"
            />
            <span className="tabular-nums font-bold text-amber-700 dark:text-amber-300">{zetaPct}%</span>
          </label>
        </div>
      </div>

      <div dir="ltr" className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Live FBD */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-950/70 p-2.5">
          <svg viewBox="0 0 360 195" className="w-full h-auto" role="img" aria-label="Live FBD dynamic equilibrium">
            <text x="180" y="18" textAnchor="middle" fontFamily={SVG_FONT} fontSize="11" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
              Live Free-Body Diagram (m = 40 t, ω_n = 9.49 rad/s)
            </text>
            <line x1="180" y1="30" x2="180" y2="176" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1" />
            {/* Moving Mass */}
            <rect
              x={142 + massShift}
              y="54"
              width="76"
              height="96"
              rx="10"
              fill="#0284c7"
              fillOpacity="0.18"
              stroke="#0284c7"
              strokeWidth="2.4"
            />
            <text x={180 + massShift} y="107" textAnchor="middle" fontFamily={SVG_MONO} fontSize="18" fontWeight="800" fill="#0369a1" className="dark:fill-sky-300">
              m
            </text>
            {/* Dynamic Vectors drawn from mass edges */}
            {[
              { y: 70, dx: -clampVec(cur.fS), color: '#059669', label: `f_S ${(cur.fS / 1000).toFixed(1)}` },
              { y: 102, dx: -clampVec(cur.fD), color: '#d97706', label: `f_D ${(cur.fD / 1000).toFixed(1)}` },
              { y: 134, dx: -clampVec(cur.fI), color: '#4f46e5', label: `f_I ${(cur.fI / 1000).toFixed(1)}` },
            ].map((v, i) => (
              <g key={i}>
                <line
                  x1={142 + massShift}
                  y1={v.y}
                  x2={142 + massShift + v.dx}
                  y2={v.y}
                  stroke={v.color}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <text x="12" y={v.y + 4} fontFamily={SVG_MONO} fontSize="9.5" fontWeight="700" fill={v.color}>
                  {v.label} kN
                </text>
              </g>
            ))}
            {/* External force on right */}
            <line
              x1={218 + massShift}
              y1="102"
              x2={218 + massShift + clampVec(cur.p)}
              y2="102"
              stroke="#dc2626"
              strokeWidth="3.6"
              strokeLinecap="round"
            />
            <text x="348" y="96" textAnchor="end" fontFamily={SVG_MONO} fontSize="10" fontWeight="800" fill="#dc2626">
              p(t) = {(cur.p / 1000).toFixed(1)} kN
            </text>
            <text x="180" y="182" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10" fill="#475569" className="dark:fill-slate-300">
              u = {(cur.u * 1000).toFixed(1)} mm  |  u̇ = {cur.v.toFixed(2)} m/s
            </text>
          </svg>
        </div>

        {/* Synchronized p(t) & u(t) */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-950/70 p-2.5">
          <svg viewBox="0 0 360 195" className="w-full h-auto" role="img" aria-label="External load and response time history">
            <text x="12" y="18" fontFamily={SVG_FONT} fontSize="11" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
              Input p(t) vs. Response u(t)  |  t = {cur.t.toFixed(2)} s
            </text>
            <line x1="36" y1="102" x2="338" y2="102" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1.2" />
            <line x1="36" y1="34" x2="36" y2="174" stroke="#64748b" strokeWidth="1.2" />
            <polyline points={pPath} fill="none" stroke="#dc2626" strokeWidth="1.8" strokeDasharray="4 3" />
            <polyline points={uPath} fill="none" stroke="#0284c7" strokeWidth="2.6" />
            <line x1={cursorX} y1="34" x2={cursorX} y2="174" stroke="#0f172a" strokeOpacity="0.4" strokeWidth="1.4" />
            <circle cx={cursorX} cy={102 - (cur.u / maxU) * 48} r="4" fill="#0284c7" />
            <text x="336" y="34" textAnchor="end" fontFamily={SVG_MONO} fontSize="9.5" fill="#dc2626">--- p(t)</text>
            <text x="336" y="47" textAnchor="end" fontFamily={SVG_MONO} fontSize="9.5" fontWeight="700" fill="#0284c7">— u(t)</text>
          </svg>
        </div>
      </div>

      {/* Live Numeric d'Alembert Verification Bar */}
      <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-800/60 bg-indigo-50/60 dark:bg-indigo-950/30 px-3.5 py-2.5 text-xs font-mono flex flex-wrap items-center justify-between gap-2 tabular-nums" dir="ltr">
        <span>
          <strong className="text-indigo-700 dark:text-indigo-300">f_I</strong> ({(cur.fI / 1000).toFixed(1)}) +{' '}
          <strong className="text-amber-700 dark:text-amber-300">f_D</strong> ({(cur.fD / 1000).toFixed(1)}) +{' '}
          <strong className="text-emerald-700 dark:text-emerald-300">f_S</strong> ({(cur.fS / 1000).toFixed(1)}) ={' '}
          <strong className="text-red-700 dark:text-red-300">p(t)</strong> ({(cur.p / 1000).toFixed(1)} kN)
        </span>
        <span className="text-emerald-700 dark:text-emerald-300 font-bold">
          Residual = {Math.abs(cur.fI + cur.fD + cur.fS - cur.p).toExponential(1)} N
        </span>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// ANIMATION 05: Shake-Table Earthquake Base Excitation
// ----------------------------------------------------------------------------
const Anim05EarthquakeBase: React.FC<{ isFa: boolean; reducedMotion: boolean }> = ({ isFa, reducedMotion }) => {
  const [playing, setPlaying] = useState(!reducedMotion);
  const [groundFreqHz, setGroundFreqHz] = useState(1.2);
  const [zetaPct, setZetaPct] = useState(5);
  const [timeS, setTimeS] = useLoopClock(playing, 6.0, 1);

  const m = 40000;
  const k = 2500000; // wn = 7.91 rad/s -> fn = 1.26 Hz
  const samples = useMemo(
    () => simulateBaseExcitationSDOF(m, k, zetaPct / 100, 0.06, groundFreqHz, 6.0, 260),
    [groundFreqHz, zetaPct]
  );

  const idx = Math.min(samples.length - 1, Math.round((timeS / 6.0) * (samples.length - 1)));
  const cur = samples[idx];
  const maxDisp = useMemo(
    () => Math.max(0.02, ...samples.map((s) => Math.max(Math.abs(s.ug), Math.abs(s.uTotal), Math.abs(s.uRel)))),
    [samples]
  );

  const pxScale = 58 / maxDisp;
  const baseShift = cur.ug * pxScale;
  const roofShift = cur.uTotal * pxScale;
  const datumX = 180;

  const makePath = (getter: (s: (typeof samples)[number]) => number) =>
    samples
      .map((s, i) => {
        const x = 36 + (i / (samples.length - 1)) * 304;
        const y = 104 - (getter(s) / maxDisp) * 52;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  const ugPath = useMemo(() => makePath((s) => s.ug), [samples, maxDisp]);
  const utPath = useMemo(() => makePath((s) => s.uTotal), [samples, maxDisp]);
  const uRelPath = useMemo(() => makePath((s) => s.uRel), [samples, maxDisp]);
  const cursorX = 36 + (idx / (samples.length - 1)) * 304;

  return (
    <div className="space-y-3" data-testid="ch01-anim05">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? (isFa ? 'توقف' : 'Pause') : (isFa ? 'پخش' : 'Play')}
          </button>
          <button
            type="button"
            onClick={() => setTimeS(0)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs flex-1 justify-end">
          <label className="flex items-center gap-2 min-w-[175px]">
            <span className="font-semibold text-slate-700 dark:text-slate-300">{isFa ? 'بسامد زلزله' : 'Ground f_g'}</span>
            <input
              type="range"
              min={0.5}
              max={2.4}
              step={0.1}
              value={groundFreqHz}
              onChange={(e) => setGroundFreqHz(Number(e.target.value))}
              className="flex-1 accent-red-600 cursor-pointer"
            />
            <span className="tabular-nums font-bold text-red-700 dark:text-red-300">{groundFreqHz.toFixed(1)} Hz</span>
          </label>
          <label className="flex items-center gap-2 min-w-[135px]">
            <span className="font-semibold text-slate-700 dark:text-slate-300">ζ</span>
            <input
              type="range"
              min={2}
              max={15}
              step={1}
              value={zetaPct}
              onChange={(e) => setZetaPct(Number(e.target.value))}
              className="flex-1 accent-amber-600 cursor-pointer"
            />
            <span className="tabular-nums font-bold text-amber-700 dark:text-amber-300">{zetaPct}%</span>
          </label>
        </div>
      </div>

      <div dir="ltr" className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Shake-Table Elevation */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-950/70 p-2.5">
          <svg viewBox="0 0 360 215" className="w-full h-auto" role="img" aria-label="Shake table earthquake excitation">
            <text x="180" y="18" textAnchor="middle" fontFamily={SVG_FONT} fontSize="11" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
              Shake Table (f_n = 1.26 Hz) — uᵗ = u_g + u
            </text>
            {/* Fixed Inertial Datum */}
            <line x1={datumX} y1="28" x2={datumX} y2="200" stroke="#64748b" strokeWidth="1.4" strokeDasharray="4 3" />
            {/* Moving Shake Table */}
            <rect
              x={datumX - 74 + baseShift}
              y="174"
              width="148"
              height="16"
              rx="3"
              fill="#d97706"
              fillOpacity="0.25"
              stroke="#d97706"
              strokeWidth="2"
            />
            {/* Flexing Columns */}
            <path
              d={`M ${datumX - 46 + baseShift} 174 C ${datumX - 46 + baseShift} 134, ${datumX - 46 + roofShift} 122, ${datumX - 46 + roofShift} 84`}
              fill="none"
              stroke="#059669"
              strokeWidth="2.8"
            />
            <path
              d={`M ${datumX + 46 + baseShift} 174 C ${datumX + 46 + baseShift} 134, ${datumX + 46 + roofShift} 122, ${datumX + 46 + roofShift} 84`}
              fill="none"
              stroke="#059669"
              strokeWidth="2.8"
            />
            {/* Roof Mass */}
            <rect
              x={datumX - 58 + roofShift}
              y="66"
              width="116"
              height="20"
              rx="4"
              fill="#0284c7"
              fillOpacity="0.24"
              stroke="#0284c7"
              strokeWidth="2.2"
            />
            <text x={datumX + roofShift} y="80" textAnchor="middle" fontFamily={SVG_MONO} fontSize="11" fontWeight="800" fill="#0369a1" className="dark:fill-sky-300">
              m
            </text>
            {/* Dimension indicators */}
            <line x1={datumX} y1="198" x2={datumX + baseShift} y2="198" stroke="#d97706" strokeWidth="3" />
            <line x1={datumX + baseShift} y1="54" x2={datumX + roofShift} y2="54" stroke="#059669" strokeWidth="3" />
            <line x1={datumX} y1="40" x2={datumX + roofShift} y2="40" stroke="#0284c7" strokeWidth="3" />
            <text x="14" y="44" fontFamily={SVG_MONO} fontSize="9.5" fontWeight="700" fill="#0284c7">uᵗ {(cur.uTotal * 1000).toFixed(1)}mm</text>
            <text x="14" y="58" fontFamily={SVG_MONO} fontSize="9.5" fontWeight="700" fill="#059669">u  {(cur.uRel * 1000).toFixed(1)}mm</text>
            <text x="14" y="202" fontFamily={SVG_MONO} fontSize="9.5" fontWeight="700" fill="#d97706">u_g {(cur.ug * 1000).toFixed(1)}mm</text>
            <text x="348" y="44" textAnchor="end" fontFamily={SVG_MONO} fontSize="9.5" fontWeight="700" fill="#dc2626">
              p_eff = {(cur.pEff / 1000).toFixed(1)} kN
            </text>
          </svg>
        </div>

        {/* Synchronized 3-Curve Graph */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-950/70 p-2.5">
          <svg viewBox="0 0 360 215" className="w-full h-auto" role="img" aria-label="Ground, relative, and total displacement history">
            <text x="12" y="18" fontFamily={SVG_FONT} fontSize="11" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
              Synced Histories: u_g(t), u(t), uᵗ(t)
            </text>
            <line x1="36" y1="104" x2="340" y2="104" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1.2" />
            <line x1="36" y1="36" x2="36" y2="184" stroke="#64748b" strokeWidth="1.2" />
            <polyline points={ugPath} fill="none" stroke="#d97706" strokeWidth="1.8" strokeDasharray="4 3" />
            <polyline points={utPath} fill="none" stroke="#0284c7" strokeWidth="2.0" />
            <polyline points={uRelPath} fill="none" stroke="#059669" strokeWidth="2.6" />
            <line x1={cursorX} y1="36" x2={cursorX} y2="184" stroke="#dc2626" strokeWidth="1.3" />
            <text x="44" y="202" fontFamily={SVG_MONO} fontSize="9.5" fontWeight="700" fill="#d97706">--- u_g (Ground)</text>
            <text x="160" y="202" fontFamily={SVG_MONO} fontSize="9.5" fontWeight="700" fill="#059669">— u (Relative Drift)</text>
            <text x="284" y="202" fontFamily={SVG_MONO} fontSize="9.5" fontWeight="700" fill="#0284c7">— uᵗ (Total)</text>
          </svg>
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// ANIMATION 06: Static + Dynamic Superposition vs. Nonlinear Yielding
// ----------------------------------------------------------------------------
const Anim06StaticDynamic: React.FC<{ isFa: boolean; reducedMotion: boolean }> = ({ isFa, reducedMotion }) => {
  const [playing, setPlaying] = useState(!reducedMotion);
  const [staticLoadKN, setStaticLoadKN] = useState(45);
  const [nonlinearMode, setNonlinearMode] = useState(false);
  const [timeS, setTimeS] = useLoopClock(playing, 4.0, 1);

  const k = 3000; // kN/m
  const uYield = 0.024; // 24 mm yield threshold
  const samples = useMemo(
    () => simulateStaticDynamicSuperposition(staticLoadKN, 42, k, 9.0, 0.08, uYield, 4.0, 180),
    [staticLoadKN]
  );

  const idx = Math.min(samples.length - 1, Math.round((timeS / 4.0) * (samples.length - 1)));
  const cur = samples[idx];
  const anyYielded = useMemo(() => samples.some((s) => s.yielded), [samples]);
  const yScale = 52 / 0.045; // 45 mm -> 52 px
  const cursorX = 48 + (idx / (samples.length - 1)) * 684;

  const polyLines = useMemo(() => {
    const build = (fn: (s: (typeof samples)[number]) => number, baselineY: number) =>
      samples
        .map((s, i) => `${(48 + (i / (samples.length - 1)) * 684).toFixed(1)},${(baselineY - fn(s) * yScale).toFixed(1)}`)
        .join(' ');
    return {
      uStatic: build((s) => s.uStatic, 54),
      uDynamic: build((s) => s.uDynamic, 126),
      uLinearTotal: build((s) => s.uLinearTotal, 208),
      uYieldCapped: build((s) => s.uYieldCapped, 208),
    };
  }, [samples, yScale]);

  return (
    <div className="space-y-3" data-testid="ch01-anim06">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? (isFa ? 'توقف' : 'Pause') : (isFa ? 'پخش' : 'Play')}
          </button>
          <button
            type="button"
            onClick={() => setNonlinearMode((v) => !v)}
            data-testid="ch01-anim06-nonlinear-toggle"
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              nonlinearMode
                ? 'bg-red-600 text-white border-red-600'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:border-red-400'
            }`}
          >
            {nonlinearMode
              ? isFa
                ? 'حالت غیرخطی (حد تسلیم u_y فعال)'
                : 'Nonlinear Yielding ON'
              : isFa
                ? 'نمایش شکست برهم‌نهی (غیرخطی)'
                : 'Show Nonlinear Yielding Breakdown'}
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs min-w-[200px]">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {isFa ? 'بار استاتیکی P_st' : 'Static Load P_st'}
          </span>
          <input
            type="range"
            min={0}
            max={65}
            step={5}
            value={staticLoadKN}
            onChange={(e) => setStaticLoadKN(Number(e.target.value))}
            className="flex-1 accent-emerald-600 cursor-pointer"
          />
          <span className="tabular-nums font-bold text-emerald-700 dark:text-emerald-300">{staticLoadKN} kN</span>
        </label>
      </div>

      <div dir="ltr" className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-950/70 p-2.5">
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label="Three-channel static plus dynamic superposition scope">
          {/* Channel 1: Static */}
          <line x1="48" y1="54" x2="732" y2="54" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1" />
          <text x="10" y="57" fontFamily={SVG_MONO} fontSize="10" fontWeight="700" fill="#059669">u_st</text>
          <polyline points={polyLines.uStatic} fill="none" stroke="#059669" strokeWidth="2.6" />

          {/* Channel 2: Dynamic */}
          <line x1="48" y1="126" x2="732" y2="126" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1" />
          <text x="10" y="129" fontFamily={SVG_MONO} fontSize="10" fontWeight="700" fill="#0284c7">u_dyn</text>
          <polyline points={polyLines.uDynamic} fill="none" stroke="#0284c7" strokeWidth="2.4" />

          {/* Channel 3: Combined Total */}
          <line x1="48" y1="208" x2="732" y2="208" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1" />
          <text x="10" y="211" fontFamily={SVG_MONO} fontSize="10" fontWeight="700" fill="#4f46e5">u_tot</text>
          {nonlinearMode && (
            <>
              <line x1="48" y1={208 - uYield * yScale} x2="732" y2={208 - uYield * yScale} stroke="#dc2626" strokeWidth="1.4" strokeDasharray="5 3" />
              <text x="730" y={202 - uYield * yScale} textAnchor="end" fontFamily={SVG_MONO} fontSize="9.5" fontWeight="700" fill="#dc2626">
                Yield u_y = {(uYield * 1000).toFixed(0)} mm
              </text>
            </>
          )}
          <polyline
            points={polyLines.uLinearTotal}
            fill="none"
            stroke="#4f46e5"
            strokeWidth="2.4"
            strokeDasharray={nonlinearMode ? '5 3' : undefined}
          />
          {nonlinearMode && (
            <polyline points={polyLines.uYieldCapped} fill="none" stroke="#dc2626" strokeWidth="2.8" />
          )}

          {/* Moving cursor across all 3 channels */}
          <line x1={cursorX} y1="16" x2={cursorX} y2="240" stroke="#0f172a" strokeOpacity="0.45" strokeWidth="1.5" />
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 px-3.5 py-2 text-xs tabular-nums">
        <div dir="ltr" className="font-mono">
          u_st = {(cur.uStatic * 1000).toFixed(1)} mm · u_dyn = {(cur.uDynamic * 1000).toFixed(1)} mm ·{' '}
          <strong className="text-indigo-700 dark:text-indigo-300">Linear Sum = {(cur.uLinearTotal * 1000).toFixed(1)} mm</strong>
          {nonlinearMode && (
            <strong className="text-red-600 dark:text-red-400"> · Yielded = {(cur.uYieldCapped * 1000).toFixed(1)} mm</strong>
          )}
        </div>
        <div className={`font-bold ${nonlinearMode && anyYielded ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-300'}`}>
          {nonlinearMode && anyYielded
            ? isFa
              ? 'تسلیم رخ داد — برهم‌نهی خطی نامعتبر است!'
              : 'Yielding occurred — Superposition INVALID!'
            : isFa
              ? 'ناحیه الاستیک — برهم‌نهی دقیقاً معتبر است'
              : 'Elastic range — Superposition EXACT'}
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// ANIMATION 07: 7-Stage Dynamic Problem Solving Pipeline
// ----------------------------------------------------------------------------
const Anim07ProblemPipeline: React.FC<{ isFa: boolean }> = ({ isFa }) => {
  const [step, setStep] = useState(0);
  const forces = useMemo(() => computeElementForces(4800000, 0.032, 5.0, 2, 'fixed-fixed'), []);

  const stations = useMemo(
    () => [
      {
        titleFa: '۱. سازه واقعی',
        titleEn: '1. Real Frame',
        eq: 'W = 392.4 kN, h = 5.0 m, 2 cols (Fixed–Fixed)',
        noteFa: 'تعیین هندسه قاب، وزن مؤثر سقف، مدول الاستیسیته و شرایط تکیه‌گاهی ستون‌ها.',
        noteEn: 'Gather frame geometry, effective roof weight, modulus E, and column boundary conditions.',
      },
      {
        titleFa: '۲. ایده‌آل‌سازی',
        titleEn: '2. Idealize SDOF',
        eq: 'm = W/g = 40 t,  k = 24EI_c/h³ = 4800 kN/m',
        noteFa: 'تبدیل قاب واقعی به یک درجه آزادی جانبی u(t) با دیافراگم صلب و ستون‌های بی‌جرم.',
        noteEn: 'Reduce portal frame to 1-DOF lateral drift u(t) with lumped mass and parallel columns.',
      },
      {
        titleFa: '۳. مدل m–k–c',
        titleEn: '3. m–k–c Model',
        eq: 'ω_n = √(k/m) = 10.95 rad/s,  ζ = 5% ⇒ c = 43.8 kN·s/m',
        noteFa: 'تکمیل مدل مکانیکی با افزودن میراگر ویسکوز معادل از داده‌های تجربی.',
        noteEn: 'Assign equivalent viscous damping c calibrated from experimental damping ratio ζ.',
      },
      {
        titleFa: '۴. معادله حرکت',
        titleEn: '4. Eq. of Motion',
        eq: '40 ü + 43.8 u̇ + 4800 u = −40 ü_g(t)  [kN]',
        noteFa: 'اعمال تعادل دینامیکی روی FBD جرم و تبدیل تحریک پایه به نیروی مؤثر زلزله.',
        noteEn: 'Apply dynamic equilibrium on the roof FBD and form effective seismic force −m ü_g(t).',
      },
      {
        titleFa: '۵. شرایط اولیه',
        titleEn: '5. Initial Cond.',
        eq: 'u(0) = 0,  u̇(0) = 0  (At rest before earthquake)',
        noteFa: 'معادله دیفرانسیل مرتبه دوم برای پاسخ یکتا نیازمند دو شرط اولیه است.',
        noteEn: 'A 2nd-order ODE requires exactly two initial conditions for a unique response.',
      },
      {
        titleFa: '۶. حل u(t) و پیک',
        titleEn: '6. Solve u(t)',
        eq: 'Newmark Integration ⇒ u_max = 32.0 mm = 0.032 m',
        noteFa: 'استخراج تاریخچه زمانی تغییرمکان نسبی و شناسایی حداکثر دریفت جانبی u_max.',
        noteEn: 'Integrate the ODE over the ground motion record to extract peak relative drift u_max.',
      },
      {
        titleFa: '۷. نیروهای اعضا',
        titleEn: '7. Member Forces',
        eq: `f_S = ${(forces.baseShear / 1000).toFixed(1)} kN ⇒ V_c = ${(forces.shearPerColumn / 1000).toFixed(1)} kN, M_c = ${(forces.maxMomentPerColumn / 1000).toFixed(1)} kN·m`,
        noteFa: 'اعمال نیروی استاتیکی معادل f_S = k·u_max به قاب و رسم دیاگرام برش و لنگر خمشی ستون‌ها برای طراحی.',
        noteEn: 'Apply equivalent static force f_S = k·u_max to recover column shear V_c and peak bending moment M_c.',
      },
    ],
    [forces]
  );

  return (
    <div className="space-y-3" data-testid="ch01-anim07">
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
        {stations.map((st, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setStep(idx)}
            className={`px-2 py-2 rounded-xl text-[11px] font-bold text-center border transition-colors cursor-pointer ${
              idx === step
                ? 'bg-sky-600 text-white border-sky-600'
                : idx < step
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800'
                  : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-sky-400'
            }`}
          >
            {isFa ? st.titleFa : st.titleEn}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-950/70 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {isFa ? stations[step].titleFa : stations[step].titleEn}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-600 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {isFa ? 'قبلی' : 'Prev'}
            </button>
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(6, s + 1))}
              disabled={step === 6}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-sky-600 text-white disabled:opacity-40 hover:bg-sky-700 transition-colors cursor-pointer"
            >
              {isFa ? 'مرحله بعد' : 'Next'}
            </button>
          </div>
        </div>

        <div dir="ltr" className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 font-mono text-xs sm:text-[13px] font-bold text-sky-800 dark:text-sky-300">
          {stations[step].eq}
        </div>

        <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
          {isFa ? stations[step].noteFa : stations[step].noteEn}
        </p>

        {/* Live Output Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs tabular-nums">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/70 p-2.5">
            <div className="text-[10.5px] text-slate-500 dark:text-slate-400">Base Shear V_b</div>
            <div className="font-bold text-slate-900 dark:text-slate-100">
              {step >= 6 ? `${(forces.baseShear / 1000).toFixed(1)} kN` : '—'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/70 p-2.5">
            <div className="text-[10.5px] text-slate-500 dark:text-slate-400">Overturning M_b</div>
            <div className="font-bold text-slate-900 dark:text-slate-100">
              {step >= 6 ? `${(forces.overturningMoment / 1000).toFixed(1)} kN·m` : '—'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/70 p-2.5">
            <div className="text-[10.5px] text-slate-500 dark:text-slate-400">Column Shear V_c</div>
            <div className="font-bold text-emerald-700 dark:text-emerald-300">
              {step >= 6 ? `${(forces.shearPerColumn / 1000).toFixed(1)} kN` : '—'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/70 p-2.5">
            <div className="text-[10.5px] text-slate-500 dark:text-slate-400">Column Moment M_c</div>
            <div className="font-bold text-red-700 dark:text-red-300">
              {step >= 6 ? `${(forces.maxMomentPerColumn / 1000).toFixed(1)} kN·m` : '—'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// Collapsible 12-Field Storyboard Specification Drawer
// ----------------------------------------------------------------------------
const StoryboardSheet: React.FC<{ sb: Ch01AnimationStoryboard; isFa: boolean }> = ({ sb, isFa }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/75 bg-slate-50/70 dark:bg-slate-900/60 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5">
          <Film className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
          {isFa
            ? `سناریو و شناسنامه ۱۲بندی آموزشی (${sb.code})`
            : `12-Item Educational Animation Storyboard (${sb.code})`}
        </span>
        {open ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
      </button>

      {open && (
        <div className="px-4 py-3.5 border-t border-slate-200/70 dark:border-slate-700/70 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed">
          <div>
            <div className="font-bold text-sky-800 dark:text-sky-300 mb-0.5">{isFa ? '۱. هدف آموزشی' : '1. Objective'}</div>
            <p className="text-slate-700 dark:text-slate-300"><RichMathText text={isFa ? sb.objectiveFa : sb.objectiveEn} /></p>
          </div>
          <div>
            <div className="font-bold text-sky-800 dark:text-sky-300 mb-0.5">{isFa ? '۲. مدت و کنترل‌ها' : '2. Duration & Controls'}</div>
            <p className="text-slate-700 dark:text-slate-300"><RichMathText text={isFa ? sb.durationFa : sb.durationEn} /></p>
          </div>
          <div>
            <div className="font-bold text-sky-800 dark:text-sky-300 mb-0.5">{isFa ? '۳. نمای آغازین صحنه' : '3. Initial View'}</div>
            <p className="text-slate-700 dark:text-slate-300"><RichMathText text={isFa ? sb.initialViewFa : sb.initialViewEn} /></p>
          </div>
          <div>
            <div className="font-bold text-sky-800 dark:text-sky-300 mb-0.5">{isFa ? '۴. مکانیک و موتور حرکت' : '4. Motion Mechanics'}</div>
            <p className="text-slate-700 dark:text-slate-300"><RichMathText text={isFa ? sb.motionMechanicsFa : sb.motionMechanicsEn} /></p>
          </div>
          <div className="md:col-span-2">
            <div className="font-bold text-sky-800 dark:text-sky-300 mb-1">{isFa ? '۵. توالی گام‌به‌گام صحنه‌ها' : '5. Scene Sequence'}</div>
            <ol className="list-decimal ps-5 space-y-1 text-slate-700 dark:text-slate-300">
              {(isFa ? sb.sequenceFa : sb.sequenceEn).map((line, i) => (
                <li key={i}><RichMathText text={line} /></li>
              ))}
            </ol>
          </div>
          <div>
            <div className="font-bold text-sky-800 dark:text-sky-300 mb-0.5">{isFa ? '۶. زاویه دید و کادربندی' : '6. Camera Angle'}</div>
            <p className="text-slate-700 dark:text-slate-300"><RichMathText text={isFa ? sb.cameraAngleFa : sb.cameraAngleEn} /></p>
          </div>
          <div>
            <div className="font-bold text-sky-800 dark:text-sky-300 mb-0.5">{isFa ? '۷. عناصر گرافیکی و بردارها' : '7. Graphic Elements'}</div>
            <p className="text-slate-700 dark:text-slate-300"><RichMathText text={isFa ? sb.graphicElementsFa : sb.graphicElementsEn} /></p>
          </div>
          <div>
            <div className="font-bold text-sky-800 dark:text-sky-300 mb-0.5">{isFa ? '۸. نمودارهای هم‌زمان' : '8. Synchronized Graphs'}</div>
            <p className="text-slate-700 dark:text-slate-300"><RichMathText text={isFa ? sb.syncedGraphsFa : sb.syncedGraphsEn} /></p>
          </div>
          <div>
            <div className="font-bold text-sky-800 dark:text-sky-300 mb-0.5">{isFa ? '۹. فریم‌های کلیدی (Key Frames)' : '9. Key Frames'}</div>
            <p className="text-slate-700 dark:text-slate-300">
              <RichMathText text={(isFa ? sb.keyFramesFa : sb.keyFramesEn).join(' · ')} />
            </p>
          </div>
          <div className="md:col-span-2">
            <div className="font-bold text-sky-800 dark:text-sky-300 mb-0.5">{isFa ? '۱۰. روایت صوتی / توضیح استاد' : '10. Instructor Narration'}</div>
            <p className="text-slate-700 dark:text-slate-300 italic"><RichMathText text={isFa ? sb.narrationFa : sb.narrationEn} /></p>
          </div>
          <div>
            <div className="font-bold text-sky-800 dark:text-sky-300 mb-0.5">{isFa ? '۱۱. نکات علمی برجسته' : '11. Scientific Highlights'}</div>
            <p className="text-slate-700 dark:text-slate-300"><RichMathText text={isFa ? sb.scientificHighlightsFa : sb.scientificHighlightsEn} /></p>
          </div>
          <div>
            <div className="font-bold text-sky-800 dark:text-sky-300 mb-0.5">{isFa ? '۱۲. دستاورد یادگیری دانشجو' : '12. Learning Outcome'}</div>
            <p className="text-slate-700 dark:text-slate-300"><RichMathText text={isFa ? sb.learningOutcomeFa : sb.learningOutcomeEn} /></p>
          </div>
        </div>
      )}
    </div>
  );
};

// ----------------------------------------------------------------------------
// MAIN EXPORT: 7 Interactive Scientific Animations Suite
// ----------------------------------------------------------------------------
export const ChopraCh01InteractiveAnimations: React.FC<Props> = ({ langMode }) => {
  const isFa = langMode !== 'en';
  const reducedMotion = useReducedMotionPref();
  const [activeId, setActiveId] = useState<string>(CH01_ANIMATION_STORYBOARDS[0].id);

  const activeStoryboard =
    CH01_ANIMATION_STORYBOARDS.find((s) => s.id === activeId) ?? CH01_ANIMATION_STORYBOARDS[0];

  return (
    <div className="space-y-4" data-testid="ch01-animations-suite">
      {/* Selector Grid for All 7 Animations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {CH01_ANIMATION_STORYBOARDS.map((sb) => {
          const active = sb.id === activeId;
          return (
            <button
              key={sb.id}
              type="button"
              onClick={() => setActiveId(sb.id)}
              data-testid={`ch01-anim-btn-${sb.id}`}
              className={`text-start px-3 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                active
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-white/90 dark:bg-slate-900/75 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-sky-400'
              }`}
            >
              <div className={`text-[10.5px] font-bold tracking-wide ${active ? 'text-sky-100' : 'text-sky-700 dark:text-sky-400'}`}>
                {sb.code}
              </div>
              <div className="text-xs font-bold leading-snug line-clamp-2 mt-0.5">
                <RichMathText text={isFa ? sb.titleFa : sb.titleEn} />
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Animation Stage */}
      <div className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white/95 dark:bg-slate-900/80 p-4 sm:p-5 space-y-4">
        <div className="space-y-1 border-b border-slate-200/70 dark:border-slate-700/65 pb-3">
          <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
            {activeStoryboard.code} · <RichMathText text={isFa ? activeStoryboard.titleEn : activeStoryboard.titleFa} />
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
            <RichMathText text={isFa ? activeStoryboard.titleFa : activeStoryboard.titleEn} />
          </h3>
          <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300">
            <RichMathText text={isFa ? activeStoryboard.objectiveFa : activeStoryboard.objectiveEn} />
          </p>
        </div>

        {activeId === 'anim01_sdof_morph' && <Anim01SdofMorph isFa={isFa} reducedMotion={reducedMotion} />}
        {activeId === 'anim02_stiffness_compare' && <Anim02StiffnessCompare isFa={isFa} />}
        {activeId === 'anim03_damping_energy' && <Anim03DampingEnergy isFa={isFa} reducedMotion={reducedMotion} />}
        {activeId === 'anim04_eom_external' && <Anim04ExternalEom isFa={isFa} reducedMotion={reducedMotion} />}
        {activeId === 'anim05_earthquake_base' && <Anim05EarthquakeBase isFa={isFa} reducedMotion={reducedMotion} />}
        {activeId === 'anim06_static_dynamic' && <Anim06StaticDynamic isFa={isFa} reducedMotion={reducedMotion} />}
        {activeId === 'anim07_problem_pipeline' && <Anim07ProblemPipeline isFa={isFa} />}

        <StoryboardSheet sb={activeStoryboard} isFa={isFa} />
      </div>
    </div>
  );
};
