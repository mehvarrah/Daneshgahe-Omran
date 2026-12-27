import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
} from 'lucide-react';
import {
  computeCoulombStoppingSummary,
  computeSdofParams,
  evaluateCoulombFreeVibration,
  evaluateViscousFreeVibration,
  sampleCoulombSeries,
  sampleViscousSeries,
} from '../../lib/chopra/chopra_ch02_physics';
import {
  CH02_ANIMATION_STORYBOARDS,
  type Ch02AnimationStoryboard,
} from '../../data/faculties/fac07/chopra_ch02_textbook_data';
import { RichMathText, SvgSymText } from '../lesson/TextbookMath';

type AnimId = Ch02AnimationStoryboard['id'];

function buildSpringSvgPath(xStart: number, xEnd: number, y: number, coils = 7, amp = 8): string {
  const len = Math.max(24, xEnd - xStart);
  const lead = 12;
  const body = Math.max(8, len - 2 * lead);
  const steps = coils * 2;
  const pts: string[] = [`M ${xStart.toFixed(1)} ${y}`, `L ${(xStart + lead).toFixed(1)} ${y}`];
  for (let i = 1; i <= steps; i++) {
    const px = xStart + lead + ((i - 0.5) / steps) * body;
    const py = y + (i % 2 === 1 ? -amp : amp);
    pts.push(`L ${px.toFixed(1)} ${py.toFixed(1)}`);
  }
  pts.push(`L ${(xEnd - lead).toFixed(1)} ${y}`, `L ${xEnd.toFixed(1)} ${y}`);
  return pts.join(' ');
}

function toPolyline(pts: Array<[number, number]>): string {
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

export interface ChopraCh02InteractiveAnimationsProps {
  isFa: boolean;
}

export const ChopraCh02InteractiveAnimations: React.FC<ChopraCh02InteractiveAnimationsProps> = memo(
  ({ isFa }) => {
    const [activeAnim, setActiveAnim] = useState<AnimId>('undamped');
    const [isPlaying, setIsPlaying] = useState(true);
    const [speed, setSpeed] = useState<number>(1);
    const [simTime, setSimTime] = useState<number>(0);
    const [showStoryboard, setShowStoryboard] = useState<boolean>(true);

    // Interactive Engineering Parameters (SI units)
    const [massKg, setMassKg] = useState<number>(1000); // 1,000 kg (1 t)
    const [stiffKnM, setStiffKnM] = useState<number>(40); // 40 kN/m -> Tn ~ 0.993 s
    const [zetaPct, setZetaPct] = useState<number>(8); // 8%
    const [overZeta, setOverZeta] = useState<number>(2.0); // overdamped zeta in Anim 3
    const [u0Mm, setU0Mm] = useState<number>(60); // 60 mm
    const [v0Ms, setV0Ms] = useState<number>(0); // 0 m/s
    const [massRatioB, setMassRatioB] = useState<number>(4.0); // Anim 2: m_B / m_A
    const [stiffRatioB, setStiffRatioB] = useState<number>(1.0); // Anim 2: k_B / k_A
    const [energyDamped, setEnergyDamped] = useState<boolean>(true); // Anim 4 toggle
    const [muFriction, setMuFriction] = useState<number>(0.035); // Anim 5 dry friction coeff

    const containerRef = useRef<HTMLDivElement | null>(null);
    const isVisibleRef = useRef<boolean>(true);
    const lastFrameRef = useRef<number | null>(null);

    const kNPerM = stiffKnM * 1000;
    const u0M = u0Mm / 1000;
    const tMax = 4.5;

    // Observe viewport visibility so animations pause automatically offscreen (zero wasted CPU)
    useEffect(() => {
      const node = containerRef.current;
      if (!node || typeof IntersectionObserver === 'undefined') return;
      const obs = new IntersectionObserver(
        (entries) => {
          isVisibleRef.current = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.05 }
      );
      obs.observe(node);
      return () => obs.disconnect();
    }, []);

    // Respect prefers-reduced-motion on initial mount
    useEffect(() => {
      if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        setIsPlaying(false);
      }
    }, []);

    // Clean RAF loop throttled safely to ~30fps state updates for silky performance in light/dark
    useEffect(() => {
      if (!isPlaying) {
        lastFrameRef.current = null;
        return;
      }
      let rafId = 0;
      let acc = 0;
      const tick = (now: number) => {
        if (lastFrameRef.current !== null && isVisibleRef.current) {
          const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000) * speed;
          acc += dt;
          if (acc >= 0.045) {
            const stepDt = acc;
            acc = 0;
            setSimTime((prev) => {
              const next = prev + stepDt;
              return next >= tMax ? next - tMax : next;
            });
          }
        }
        lastFrameRef.current = now;
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(rafId);
    }, [isPlaying, speed]);

    const handleReset = useCallback(() => {
      setSimTime(0);
    }, []);

    const handleStep = useCallback(() => {
      setIsPlaying(false);
      setSimTime((prev) => {
        const next = prev + 0.08;
        return next >= tMax ? 0 : next;
      });
    }, []);

    // Base dynamic parameters
    const undampedParams = useMemo(() => computeSdofParams(massKg, kNPerM, 0), [massKg, kNPerM]);
    const dampedParams = useMemo(
      () => computeSdofParams(massKg, kNPerM, 2 * (zetaPct / 100) * Math.sqrt(kNPerM * massKg)),
      [massKg, kNPerM, zetaPct]
    );
    const critParams = useMemo(
      () => computeSdofParams(massKg, kNPerM, 2 * Math.sqrt(kNPerM * massKg)),
      [massKg, kNPerM]
    );
    const overParams = useMemo(
      () => computeSdofParams(massKg, kNPerM, 2 * overZeta * Math.sqrt(kNPerM * massKg)),
      [massKg, kNPerM, overZeta]
    );
    const systemBParams = useMemo(
      () => computeSdofParams(massKg * massRatioB, kNPerM * stiffRatioB, 0),
      [massKg, kNPerM, massRatioB, stiffRatioB]
    );

    // Precomputed plot series for current animation
    const seriesData = useMemo(() => {
      if (activeAnim === 'undamped') {
        const s = sampleViscousSeries(undampedParams, u0M, v0Ms, tMax, 220);
        const maxU = Math.max(0.02, ...s.map((p) => Math.abs(p.u)));
        return { kind: 'undamped' as const, s, maxU };
      }
      if (activeAnim === 'mass_stiffness') {
        const sA = sampleViscousSeries(undampedParams, u0M, 0, tMax, 220);
        const sB = sampleViscousSeries(systemBParams, u0M, 0, tMax, 220);
        const maxU = Math.max(0.02, Math.abs(u0M));
        return { kind: 'mass_stiffness' as const, sA, sB, maxU };
      }
      if (activeAnim === 'three_regimes') {
        const sUnder = sampleViscousSeries(dampedParams, u0M, v0Ms, tMax, 220);
        const sCrit = sampleViscousSeries(critParams, u0M, v0Ms, tMax, 220);
        const sOver = sampleViscousSeries(overParams, u0M, v0Ms, tMax, 220);
        const maxU = Math.max(
          0.02,
          ...sUnder.map((p) => Math.abs(p.u)),
          ...sCrit.map((p) => Math.abs(p.u)),
          ...sOver.map((p) => Math.abs(p.u))
        );
        return { kind: 'three_regimes' as const, sUnder, sCrit, sOver, maxU };
      }
      if (activeAnim === 'energy') {
        const activeParams = energyDamped ? dampedParams : undampedParams;
        const s = sampleViscousSeries(activeParams, u0M, v0Ms, tMax, 220);
        const eMax = Math.max(1e-3, s[0].em);
        const maxU = Math.max(0.02, ...s.map((p) => Math.abs(p.u)));
        return { kind: 'energy' as const, s, eMax, maxU, activeParams };
      }
      // coulomb_vs_viscous
      const sC = sampleCoulombSeries(massKg, kNPerM, muFriction, u0M, tMax, 260);
      const summary = computeCoulombStoppingSummary(massKg, kNPerM, muFriction, u0M);
      const sV = sampleViscousSeries(dampedParams, u0M, 0, tMax, 260);
      const maxU = Math.max(0.02, Math.abs(u0M));
      return { kind: 'coulomb_vs_viscous' as const, sC, sV, summary, maxU };
    }, [
      activeAnim,
      undampedParams,
      systemBParams,
      dampedParams,
      critParams,
      overParams,
      u0M,
      v0Ms,
      energyDamped,
      massKg,
      kNPerM,
      muFriction,
    ]);

    // Live instant values at simTime
    const nowUndamped = useMemo(
      () => evaluateViscousFreeVibration(undampedParams, u0M, v0Ms, simTime),
      [undampedParams, u0M, v0Ms, simTime]
    );
    const nowSysA = useMemo(
      () => evaluateViscousFreeVibration(undampedParams, u0M, 0, simTime),
      [undampedParams, u0M, simTime]
    );
    const nowSysB = useMemo(
      () => evaluateViscousFreeVibration(systemBParams, u0M, 0, simTime),
      [systemBParams, u0M, simTime]
    );
    const nowUnder = useMemo(
      () => evaluateViscousFreeVibration(dampedParams, u0M, v0Ms, simTime),
      [dampedParams, u0M, v0Ms, simTime]
    );
    const nowCrit = useMemo(
      () => evaluateViscousFreeVibration(critParams, u0M, v0Ms, simTime),
      [critParams, u0M, v0Ms, simTime]
    );
    const nowOver = useMemo(
      () => evaluateViscousFreeVibration(overParams, u0M, v0Ms, simTime),
      [overParams, u0M, v0Ms, simTime]
    );
    const nowEnergy = useMemo(
      () =>
        evaluateViscousFreeVibration(
          energyDamped ? dampedParams : undampedParams,
          u0M,
          v0Ms,
          simTime
        ),
      [energyDamped, dampedParams, undampedParams, u0M, v0Ms, simTime]
    );
    const nowCoulomb = useMemo(
      () => evaluateCoulombFreeVibration(massKg, kNPerM, muFriction, u0M, simTime),
      [massKg, kNPerM, muFriction, u0M, simTime]
    );
    const nowViscousCmp = useMemo(
      () => evaluateViscousFreeVibration(dampedParams, u0M, 0, simTime),
      [dampedParams, u0M, simTime]
    );

    const activeStoryboard = useMemo(
      () => CH02_ANIMATION_STORYBOARDS.find((s) => s.id === activeAnim) ?? CH02_ANIMATION_STORYBOARDS[0],
      [activeAnim]
    );

    // Chart coordinate helpers
    const chartW = 640;
    const chartH = 195;
    const cPadL = 46;
    const cPadR = 18;
    const cPadT = 18;
    const cPadB = 28;
    const cPlotW = chartW - cPadL - cPadR;
    const cPlotH = chartH - cPadT - cPadB;
    const tToX = (t: number) => cPadL + (t / tMax) * cPlotW;
    const uToY = (u: number, maxU: number) =>
      cPadT + ((maxU * 1.15 - u) / (2 * maxU * 1.15)) * cPlotH;

    // Mechanical rig helper: maps displacement u to block x-position around center 270
    const uToRigX = (u: number, maxU: number) => 280 + (u / Math.max(0.015, maxU)) * 125;

    return (
      <div
        ref={containerRef}
        data-testid="ch02-interactive-animations"
        className="space-y-5"
      >
        {/* Animation Selector Tabs */}
        <div
          role="tablist"
          aria-label={isFa ? 'انتخاب انیمیشن آموزشی فصل دوم' : 'Select Chapter 2 educational animation'}
          className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800"
        >
          {CH02_ANIMATION_STORYBOARDS.map((sb) => {
            const active = sb.id === activeAnim;
            return (
              <button
                key={sb.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`ch02-anim-tab-${sb.id}`}
                onClick={() => {
                  setActiveAnim(sb.id);
                  setSimTime(0);
                }}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#173B59] dark:bg-sky-600 text-white shadow-xs'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-800'
                }`}
              >
                {isFa ? `${sb.index}. ` : `${sb.index}. `}
                {sb.id === 'undamped'
                  ? isFa ? 'نامیرا (SHM)' : 'Undamped'
                  : sb.id === 'mass_stiffness'
                  ? isFa ? 'اثر جرم و سختی' : 'Mass & Stiffness'
                  : sb.id === 'three_regimes'
                  ? isFa ? 'سه حالت میرایی' : '3 Damping Regimes'
                  : sb.id === 'energy'
                  ? isFa ? 'انرژی و اتلاف' : 'Energy Exchange'
                  : isFa ? 'کولنی در برابر ویسکوز' : 'Coulomb vs. Viscous'}
              </button>
            );
          })}
        </div>

        {/* Two-Zone Educational Simulation Layout: Stage (left/top) + Controls (right/bottom) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Interactive Visual Stage (8 cols) */}
          <div className="xl:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E2E] p-4 sm:p-5 space-y-4">
            {/* Playback toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-0.5 min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-[#0F273B] dark:text-slate-100">
                  <RichMathText text={isFa ? activeStoryboard.titleFa : activeStoryboard.titleEn} />
                </h3>
                <div dir="ltr" className="text-[11.5px] text-slate-500 dark:text-slate-400 font-mono tabular-nums text-start">
                  t = {simTime.toFixed(2)} s · Tₙ = {undampedParams.Tn.toFixed(3)} s · ωₙ = {undampedParams.omegaN.toFixed(2)} rad/s
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  data-testid="ch02-anim-play-btn"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? (isFa ? 'توقف' : 'Pause') : (isFa ? 'پخش' : 'Play')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleStep}
                  title={isFa ? 'یک گام به جلو' : 'Step forward'}
                  aria-label={isFa ? 'یک گام به جلو' : 'Step forward'}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium transition-colors cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isFa ? 'گام' : 'Step'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  title={isFa ? 'بازنشانی زمان' : 'Reset time'}
                  aria-label={isFa ? 'بازنشانی زمان' : 'Reset time'}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSpeed((s) => (s === 0.5 ? 1 : s === 1 ? 1.5 : 0.5))}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-mono tabular-nums transition-colors cursor-pointer"
                >
                  {speed}×
                </button>
              </div>
            </div>

            {/* Mechanical Rig Visualizer SVG */}
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-3">
              {/* ANIMATION 1: UNDAMPED */}
              {seriesData.kind === 'undamped' && (
                <svg viewBox="0 0 640 120" className="w-full h-auto block">
                  {/* Fixed wall */}
                  <line x1="40" y1="20" x2="40" y2="100" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="3" />
                  {/* Equilibrium line */}
                  <line x1="280" y1="16" x2="280" y2="104" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.4" strokeDasharray="4 4" />
                  <text x="280" y="14" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-mono">u = 0</text>
                  {/* Spring */}
                  <path
                    d={buildSpringSvgPath(40, uToRigX(nowUndamped.u, seriesData.maxU) - 34, 62, 9, 10)}
                    fill="none"
                    className={nowUndamped.u >= 0 ? 'stroke-sky-600 dark:stroke-sky-400' : 'stroke-orange-600 dark:stroke-orange-400'}
                    strokeWidth="2.5"
                  />
                  {/* Mass block */}
                  <rect
                    x={uToRigX(nowUndamped.u, seriesData.maxU) - 34}
                    y="36"
                    width="68"
                    height="52"
                    rx="8"
                    className="fill-[#173B59] dark:fill-sky-700 stroke-[#0F273B] dark:stroke-sky-300"
                    strokeWidth="1.8"
                  />
                  <text
                    x={uToRigX(nowUndamped.u, seriesData.maxU)}
                    y="66"
                    textAnchor="middle"
                    className="fill-white text-[13px] font-bold font-mono"
                  >
                    m
                  </text>
                  {/* Velocity arrow */}
                  {Math.abs(nowUndamped.v) > 0.01 && (
                    <g>
                      <line
                        x1={uToRigX(nowUndamped.u, seriesData.maxU)}
                        y1="26"
                        x2={
                          uToRigX(nowUndamped.u, seriesData.maxU) +
                          Math.max(-68, Math.min(68, (nowUndamped.v / (undampedParams.omegaN * seriesData.maxU)) * 64))
                        }
                        y2="26"
                        className="stroke-emerald-600 dark:stroke-emerald-400"
                        strokeWidth="2.6"
                      />
                    </g>
                  )}
                  <line x1="40" y1="92" x2="600" y2="92" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.8" />
                  <text x="594" y="24" textAnchor="end" className="fill-slate-700 dark:fill-slate-200 text-[10.5px] font-mono tabular-nums">
                    u = {(nowUndamped.u * 1000).toFixed(1)} mm · u̇ = {nowUndamped.v.toFixed(2)} m/s
                  </text>
                  <text x="594" y="40" textAnchor="end" className="fill-rose-600 dark:fill-rose-400 text-[10.5px] font-mono tabular-nums">
                    ü = {nowUndamped.a.toFixed(2)} m/s²
                  </text>
                </svg>
              )}

              {/* ANIMATION 2: MASS & STIFFNESS */}
              {seriesData.kind === 'mass_stiffness' && (
                <svg viewBox="0 0 640 165" className="w-full h-auto block">
                  <line x1="40" y1="14" x2="40" y2="152" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="3" />
                  <line x1="280" y1="12" x2="280" y2="154" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.2" strokeDasharray="4 4" />

                  {/* Row A: Reference */}
                  <path
                    d={buildSpringSvgPath(40, uToRigX(nowSysA.u, seriesData.maxU) - 28, 46, 8, 8)}
                    fill="none"
                    className="stroke-[#173B59] dark:stroke-sky-400"
                    strokeWidth="2.2"
                  />
                  <rect
                    x={uToRigX(nowSysA.u, seriesData.maxU) - 28}
                    y="24"
                    width="56"
                    height="44"
                    rx="7"
                    className="fill-[#173B59] dark:fill-sky-700"
                  />
                  <text x={uToRigX(nowSysA.u, seriesData.maxU)} y="50" textAnchor="middle" className="fill-white text-[12px] font-bold font-mono">
                    A
                  </text>
                  <text x="620" y="44" textAnchor="end" className="fill-[#173B59] dark:fill-sky-300 text-[10.5px] font-bold font-mono">
                    A: Tₙ = {undampedParams.Tn.toFixed(2)} s
                  </text>

                  {/* Row B: Tuned */}
                  {(() => {
                    const bw = Math.round(44 + Math.min(36, massRatioB * 9));
                    const bx = uToRigX(nowSysB.u, seriesData.maxU);
                    return (
                      <>
                        <path
                          d={buildSpringSvgPath(40, bx - bw / 2, 118, 8, 8)}
                          fill="none"
                          className="stroke-teal-600 dark:stroke-teal-400"
                          strokeWidth={1.6 + Math.min(2.8, stiffRatioB * 0.7)}
                        />
                        <rect x={bx - bw / 2} y="94" width={bw} height="46" rx="7" className="fill-teal-600 dark:fill-teal-500" />
                        <text x={bx} y="121" textAnchor="middle" className="fill-white text-[12px] font-bold font-mono">
                          B
                        </text>
                        <text x="620" y="114" textAnchor="end" className="fill-teal-700 dark:fill-teal-300 text-[10.5px] font-bold font-mono">
                          B: Tₙ = {systemBParams.Tn.toFixed(2)} s ({(systemBParams.Tn / undampedParams.Tn).toFixed(2)}×)
                        </text>
                      </>
                    );
                  })()}
                </svg>
              )}

              {/* ANIMATION 3: THREE DAMPING REGIMES */}
              {seriesData.kind === 'three_regimes' && (
                <svg viewBox="0 0 640 180" className="w-full h-auto block">
                  <line x1="40" y1="12" x2="40" y2="168" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="3" />
                  <line x1="280" y1="10" x2="280" y2="170" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.4" strokeDasharray="4 4" />
                  <text x="280" y="10" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">u = 0</text>
                  {[
                    { y: 36, u: nowUnder.u, label: `ζ = ${(zetaPct / 100).toFixed(2)} (Under)`, cls: 'fill-sky-600 dark:fill-sky-500', strokeCls: 'stroke-sky-600 dark:stroke-sky-400' },
                    { y: 92, u: nowCrit.u, label: 'ζ = 1.00 (Critical)', cls: 'fill-emerald-600 dark:fill-emerald-500', strokeCls: 'stroke-emerald-600 dark:stroke-emerald-400' },
                    { y: 148, u: nowOver.u, label: `ζ = ${overZeta.toFixed(1)} (Over)`, cls: 'fill-orange-600 dark:fill-orange-500', strokeCls: 'stroke-orange-600 dark:stroke-orange-400' },
                  ].map((row, idx) => {
                    const bx = uToRigX(row.u, seriesData.maxU);
                    return (
                      <g key={idx}>
                        <path d={buildSpringSvgPath(40, bx - 24, row.y, 7, 6)} fill="none" className={row.strokeCls} strokeWidth="2" />
                        <rect x={bx - 24} y={row.y - 16} width="48" height="32" rx="6" className={row.cls} />
                        <text x={bx} y={row.y + 4} textAnchor="middle" className="fill-white text-[10px] font-bold font-mono">
                          {(row.u * 1000).toFixed(0)}
                        </text>
                        <text x="622" y={row.y + 4} textAnchor="end" className="fill-slate-700 dark:fill-slate-200 text-[10.5px] font-bold font-mono">
                          {row.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}

              {/* ANIMATION 4: ENERGY EXCHANGE */}
              {seriesData.kind === 'energy' && (
                <div className="space-y-3">
                  <svg viewBox="0 0 640 96" className="w-full h-auto block">
                    <line x1="40" y1="14" x2="40" y2="82" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="3" />
                    <line x1="280" y1="10" x2="280" y2="86" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.2" strokeDasharray="4 4" />
                    <path
                      d={buildSpringSvgPath(40, uToRigX(nowEnergy.u, seriesData.maxU) - 30, 48, 8, 9)}
                      fill="none"
                      className="stroke-emerald-600 dark:stroke-emerald-400"
                      strokeWidth="2.6"
                    />
                    <rect
                      x={uToRigX(nowEnergy.u, seriesData.maxU) - 30}
                      y="24"
                      width="60"
                      height="48"
                      rx="8"
                      className="fill-sky-600 dark:fill-sky-500"
                    />
                    <text x={uToRigX(nowEnergy.u, seriesData.maxU)} y="53" textAnchor="middle" className="fill-white text-[12px] font-bold font-mono">
                      m
                    </text>
                    <text x="620" y="34" textAnchor="end" className="fill-emerald-700 dark:fill-emerald-300 text-[10.5px] font-mono tabular-nums">
                      <SvgSymText text={`E_S = ${nowEnergy.es.toFixed(1)} J (${((nowEnergy.es / seriesData.eMax) * 100).toFixed(0)}%)`} />
                    </text>
                    <text x="620" y="52" textAnchor="end" className="fill-sky-700 dark:fill-sky-300 text-[10.5px] font-mono tabular-nums">
                      <SvgSymText text={`E_K = ${nowEnergy.ek.toFixed(1)} J (${((nowEnergy.ek / seriesData.eMax) * 100).toFixed(0)}%)`} />
                    </text>
                    <text x="620" y="70" textAnchor="end" className="fill-orange-700 dark:fill-orange-300 text-[10.5px] font-mono tabular-nums">
                      <SvgSymText text={`E_D = ${nowEnergy.ed.toFixed(1)} J (${((nowEnergy.ed / seriesData.eMax) * 100).toFixed(0)}%)`} />
                    </text>
                  </svg>

                  {/* Live 100% Energy Partition Bar */}
                  <div className="space-y-1">
                    <div className="h-3.5 w-full rounded-md overflow-hidden flex bg-slate-200 dark:bg-slate-800">
                      <div
                        className="bg-emerald-500 h-full"
                        style={{ width: `${(nowEnergy.es / seriesData.eMax) * 100}%` }}
                      />
                      <div
                        className="bg-sky-500 h-full"
                        style={{ width: `${(nowEnergy.ek / seriesData.eMax) * 100}%` }}
                      />
                      <div
                        className="bg-orange-500 h-full"
                        style={{ width: `${(nowEnergy.ed / seriesData.eMax) * 100}%` }}
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                      <span>
                        E<sub>S</sub> ({isFa ? 'پتانسیل' : 'Strain'}) + E<sub>K</sub> ({isFa ? 'جنبشی' : 'Kinetic'}) + E<sub>D</sub> ({isFa ? 'گرما' : 'Heat'}) = E<sub>0</sub> = {seriesData.eMax.toFixed(1)} J
                      </span>
                      <span dir="ltr">P<sub>D</sub> = {nowEnergy.powerD.toFixed(1)} W</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ANIMATION 5: COULOMB VS VISCOUS */}
              {seriesData.kind === 'coulomb_vs_viscous' && (
                <svg viewBox="0 0 640 164" className="w-full h-auto block">
                  <line x1="40" y1="14" x2="40" y2="150" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="3" />
                  <line x1="280" y1="10" x2="280" y2="154" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.2" strokeDasharray="4 4" />

                  {/* Dead zone highlight on Coulomb track */}
                  {(() => {
                    const dzW = Math.max(4, (seriesData.summary.uF / Math.max(0.015, seriesData.maxU)) * 125);
                    return (
                      <rect
                        x={280 - dzW}
                        y="20"
                        width={dzW * 2}
                        height="56"
                        className="fill-rose-500/15 dark:fill-rose-400/20"
                      />
                    );
                  })()}

                  {/* Top Track: Coulomb Dry Friction */}
                  <path
                    d={buildSpringSvgPath(40, uToRigX(nowCoulomb.u, seriesData.maxU) - 26, 48, 8, 7)}
                    fill="none"
                    className="stroke-rose-600 dark:stroke-rose-400"
                    strokeWidth="2.2"
                  />
                  <rect
                    x={uToRigX(nowCoulomb.u, seriesData.maxU) - 26}
                    y="28"
                    width="52"
                    height="38"
                    rx="6"
                    className="fill-rose-600 dark:fill-rose-500"
                  />
                  <text x={uToRigX(nowCoulomb.u, seriesData.maxU)} y="51" textAnchor="middle" className="fill-white text-[10.5px] font-bold font-mono">
                    {(nowCoulomb.u * 1000).toFixed(0)}
                  </text>
                  <line x1="40" y1="68" x2="450" y2="68" className="stroke-rose-400/80" strokeWidth="2" strokeDasharray="3 2" />
                  <text x="622" y="42" textAnchor="end" className="fill-rose-700 dark:fill-rose-300 text-[10.5px] font-bold">
                    <SvgSymText
                      text={
                        isFa
                          ? nowCoulomb.stopped
                            ? `کولنی: توقف کامل (${(nowCoulomb.u * 1000).toFixed(1)} mm)`
                            : `کولنی (u_F = ${(seriesData.summary.uF * 1000).toFixed(1)} mm)`
                          : nowCoulomb.stopped
                          ? `Coulomb: LOCKED (${(nowCoulomb.u * 1000).toFixed(1)} mm)`
                          : `Coulomb (u_F = ${(seriesData.summary.uF * 1000).toFixed(1)} mm)`
                      }
                    />
                  </text>

                  {/* Bottom Track: Viscous Comparison */}
                  <path
                    d={buildSpringSvgPath(40, uToRigX(nowViscousCmp.u, seriesData.maxU) - 26, 118, 8, 7)}
                    fill="none"
                    className="stroke-sky-600 dark:stroke-sky-400"
                    strokeWidth="2.2"
                  />
                  <rect
                    x={uToRigX(nowViscousCmp.u, seriesData.maxU) - 26}
                    y="98"
                    width="52"
                    height="38"
                    rx="6"
                    className="fill-sky-600 dark:fill-sky-500"
                  />
                  <text x={uToRigX(nowViscousCmp.u, seriesData.maxU)} y="121" textAnchor="middle" className="fill-white text-[10.5px] font-bold font-mono">
                    {(nowViscousCmp.u * 1000).toFixed(0)}
                  </text>
                  <text x="622" y="120" textAnchor="end" className="fill-sky-700 dark:fill-sky-300 text-[10.5px] font-bold">
                    {isFa ? `ویسکوز (ζ = ${zetaPct}%)` : `Viscous (ζ = ${zetaPct}%)`}
                  </text>
                </svg>
              )}
            </div>

            {/* Synchronized Real-Time Plot SVG */}
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-3">
              <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto block">
                {/* Zero line & time cursor */}
                {seriesData.kind !== 'energy' && (
                  <line
                    x1={cPadL}
                    y1={uToY(0, seriesData.maxU)}
                    x2={chartW - cPadR}
                    y2={uToY(0, seriesData.maxU)}
                    className="stroke-slate-300 dark:stroke-slate-700"
                    strokeWidth="1.2"
                  />
                )}
                <line
                  x1={tToX(simTime)}
                  y1={cPadT}
                  x2={tToX(simTime)}
                  y2={chartH - cPadB}
                  className="stroke-[#007AFF]/60"
                  strokeWidth="1.4"
                  strokeDasharray="3 3"
                />

                {/* Plot Curves by activeAnim */}
                {seriesData.kind === 'undamped' && (
                  <>
                    <line
                      x1={cPadL}
                      y1={uToY(seriesData.maxU, seriesData.maxU)}
                      x2={chartW - cPadR}
                      y2={uToY(seriesData.maxU, seriesData.maxU)}
                      className="stroke-sky-400/50"
                      strokeDasharray="4 4"
                    />
                    <line
                      x1={cPadL}
                      y1={uToY(-seriesData.maxU, seriesData.maxU)}
                      x2={chartW - cPadR}
                      y2={uToY(-seriesData.maxU, seriesData.maxU)}
                      className="stroke-sky-400/50"
                      strokeDasharray="4 4"
                    />
                    <polyline
                      points={toPolyline(seriesData.s.map((p) => [tToX(p.t), uToY(p.u, seriesData.maxU)]))}
                      fill="none"
                      className="stroke-sky-600 dark:stroke-sky-400"
                      strokeWidth="2.4"
                    />
                    <circle
                      cx={tToX(simTime)}
                      cy={uToY(nowUndamped.u, seriesData.maxU)}
                      r="5"
                      className="fill-[#007AFF] stroke-white dark:stroke-slate-900"
                      strokeWidth="1.8"
                    />
                  </>
                )}

                {seriesData.kind === 'mass_stiffness' && (
                  <>
                    <polyline
                      points={toPolyline(seriesData.sA.map((p) => [tToX(p.t), uToY(p.u, seriesData.maxU)]))}
                      fill="none"
                      className="stroke-[#173B59] dark:stroke-sky-400"
                      strokeWidth="2.2"
                    />
                    <polyline
                      points={toPolyline(seriesData.sB.map((p) => [tToX(p.t), uToY(p.u, seriesData.maxU)]))}
                      fill="none"
                      className="stroke-teal-600 dark:stroke-teal-400"
                      strokeWidth="2.4"
                    />
                    <circle cx={tToX(simTime)} cy={uToY(nowSysA.u, seriesData.maxU)} r="4.5" className="fill-[#173B59] dark:fill-sky-400" />
                    <circle cx={tToX(simTime)} cy={uToY(nowSysB.u, seriesData.maxU)} r="4.5" className="fill-teal-600 dark:fill-teal-400" />
                  </>
                )}

                {seriesData.kind === 'three_regimes' && (
                  <>
                    <polyline
                      points={toPolyline(seriesData.sUnder.map((p) => [tToX(p.t), uToY(p.envelope, seriesData.maxU)]))}
                      fill="none"
                      className="stroke-sky-400/60"
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                    />
                    <polyline
                      points={toPolyline(seriesData.sUnder.map((p) => [tToX(p.t), uToY(p.u, seriesData.maxU)]))}
                      fill="none"
                      className="stroke-sky-600 dark:stroke-sky-400"
                      strokeWidth="2.2"
                    />
                    <polyline
                      points={toPolyline(seriesData.sCrit.map((p) => [tToX(p.t), uToY(p.u, seriesData.maxU)]))}
                      fill="none"
                      className="stroke-emerald-600 dark:stroke-emerald-400"
                      strokeWidth="2.5"
                    />
                    <polyline
                      points={toPolyline(seriesData.sOver.map((p) => [tToX(p.t), uToY(p.u, seriesData.maxU)]))}
                      fill="none"
                      className="stroke-orange-600 dark:stroke-orange-400"
                      strokeWidth="2.4"
                    />
                    <circle cx={tToX(simTime)} cy={uToY(nowUnder.u, seriesData.maxU)} r="4.2" className="fill-sky-600" />
                    <circle cx={tToX(simTime)} cy={uToY(nowCrit.u, seriesData.maxU)} r="4.2" className="fill-emerald-600" />
                    <circle cx={tToX(simTime)} cy={uToY(nowOver.u, seriesData.maxU)} r="4.2" className="fill-orange-600" />
                  </>
                )}

                {seriesData.kind === 'energy' && (() => {
                  const eToY = (e: number) => cPadT + (1 - e / (seriesData.eMax * 1.12)) * cPlotH;
                  return (
                    <>
                      <polyline
                        points={toPolyline(seriesData.s.map((p) => [tToX(p.t), eToY(p.es)]))}
                        fill="none"
                        className="stroke-emerald-600 dark:stroke-emerald-400"
                        strokeWidth="2"
                      />
                      <polyline
                        points={toPolyline(seriesData.s.map((p) => [tToX(p.t), eToY(p.ek)]))}
                        fill="none"
                        className="stroke-sky-600 dark:stroke-sky-400"
                        strokeWidth="2"
                      />
                      <polyline
                        points={toPolyline(seriesData.s.map((p) => [tToX(p.t), eToY(p.em)]))}
                        fill="none"
                        className="stroke-[#173B59] dark:stroke-slate-100"
                        strokeWidth="2.6"
                      />
                      {energyDamped && (
                        <polyline
                          points={toPolyline(seriesData.s.map((p) => [tToX(p.t), eToY(p.ed)]))}
                          fill="none"
                          className="stroke-orange-600 dark:stroke-orange-400"
                          strokeWidth="2"
                          strokeDasharray="5 3"
                        />
                      )}
                      <circle cx={tToX(simTime)} cy={eToY(nowEnergy.em)} r="4.5" className="fill-[#173B59] dark:fill-white" />
                    </>
                  );
                })()}

                {seriesData.kind === 'coulomb_vs_viscous' && (
                  <>
                    {/* Dead zone band */}
                    <rect
                      x={cPadL}
                      y={uToY(seriesData.summary.uF, seriesData.maxU)}
                      width={cPlotW}
                      height={Math.max(
                        3,
                        uToY(-seriesData.summary.uF, seriesData.maxU) -
                          uToY(seriesData.summary.uF, seriesData.maxU)
                      )}
                      className="fill-rose-500/12 dark:fill-rose-400/15"
                    />
                    {/* Linear envelope */}
                    {seriesData.summary.uF > 1e-6 && (
                      <>
                        <line
                          x1={tToX(0)}
                          y1={uToY(u0M, seriesData.maxU)}
                          x2={tToX(Math.min(tMax, (u0M * seriesData.summary.Tn) / (4 * seriesData.summary.uF)))}
                          y2={uToY(0, seriesData.maxU)}
                          className="stroke-rose-500/70"
                          strokeWidth="1.3"
                          strokeDasharray="5 3"
                        />
                        <line
                          x1={tToX(0)}
                          y1={uToY(-u0M, seriesData.maxU)}
                          x2={tToX(Math.min(tMax, (u0M * seriesData.summary.Tn) / (4 * seriesData.summary.uF)))}
                          y2={uToY(0, seriesData.maxU)}
                          className="stroke-rose-500/70"
                          strokeWidth="1.3"
                          strokeDasharray="5 3"
                        />
                      </>
                    )}
                    <polyline
                      points={toPolyline(seriesData.sV.map((p) => [tToX(p.t), uToY(p.u, seriesData.maxU)]))}
                      fill="none"
                      className="stroke-sky-600 dark:stroke-sky-400"
                      strokeWidth="2"
                    />
                    <polyline
                      points={toPolyline(seriesData.sC.map((p) => [tToX(p.t), uToY(p.u, seriesData.maxU)]))}
                      fill="none"
                      className="stroke-rose-600 dark:stroke-rose-400"
                      strokeWidth="2.5"
                    />
                    <circle cx={tToX(simTime)} cy={uToY(nowCoulomb.u, seriesData.maxU)} r="4.5" className="fill-rose-600" />
                    <circle cx={tToX(simTime)} cy={uToY(nowViscousCmp.u, seriesData.maxU)} r="4" className="fill-sky-600" />
                  </>
                )}

                {/* Time axis ticks */}
                {[0, 1, 2, 3, 4].map((t) => (
                  <text key={t} x={tToX(t)} y={chartH - 8} textAnchor="middle" className="fill-slate-500 text-[9.5px] font-mono">
                    {t}s
                  </text>
                ))}
                <text x="10" y="16" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono font-bold">
                  {seriesData.kind === 'energy' ? 'E (J)' : 'u(t)'}
                </text>
              </svg>
            </div>
          </div>

          {/* Interactive Parameter Control Deck (4 cols) */}
          <div className="xl:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E2E] p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F273B] dark:text-slate-100 pb-2 border-b border-slate-100 dark:border-slate-800">
              <SlidersHorizontal className="w-4 h-4 text-[#007AFF]" />
              <span>{isFa ? 'تنظیم پارامترهای فیزیکی (SI)' : 'Interactive Parameters (SI)'}</span>
            </div>

            <div className="space-y-3.5 text-xs">
              {/* Mass m */}
              <label className="block space-y-1">
                <div className="flex justify-between font-medium text-slate-700 dark:text-slate-200">
                  <span>{isFa ? 'جرم (m)' : 'Mass (m)'}</span>
                  <span dir="ltr" className="font-mono tabular-nums text-[#007AFF]">{massKg} kg</span>
                </div>
                <input
                  type="range"
                  min={250}
                  max={4000}
                  step={50}
                  value={massKg}
                  onChange={(e) => setMassKg(Number(e.target.value))}
                  className="w-full accent-[#007AFF]"
                />
              </label>

              {/* Stiffness k */}
              <label className="block space-y-1">
                <div className="flex justify-between font-medium text-slate-700 dark:text-slate-200">
                  <span>{isFa ? 'سختی جانبی (k)' : 'Stiffness (k)'}</span>
                  <span dir="ltr" className="font-mono tabular-nums text-[#007AFF]">{stiffKnM} kN/m</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={160}
                  step={5}
                  value={stiffKnM}
                  onChange={(e) => setStiffKnM(Number(e.target.value))}
                  className="w-full accent-[#007AFF]"
                />
              </label>

              {/* Initial displacement u0 */}
              <label className="block space-y-1">
                <div className="flex justify-between font-medium text-slate-700 dark:text-slate-200">
                  <span>{isFa ? 'جابه‌جایی اولیه u(0)' : 'Initial Displacement u(0)'}</span>
                  <span dir="ltr" className="font-mono tabular-nums text-[#007AFF]">{u0Mm} mm</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={100}
                  step={5}
                  value={u0Mm}
                  onChange={(e) => setU0Mm(Number(e.target.value))}
                  className="w-full accent-[#007AFF]"
                />
              </label>

              {/* Initial velocity (for undamped, 3 regimes, energy) */}
              {(activeAnim === 'undamped' || activeAnim === 'three_regimes' || activeAnim === 'energy') && (
                <label className="block space-y-1">
                  <div className="flex justify-between font-medium text-slate-700 dark:text-slate-200">
                    <span>{isFa ? 'سرعت اولیه u̇(0)' : 'Initial Velocity u̇(0)'}</span>
                    <span dir="ltr" className="font-mono tabular-nums text-[#007AFF]">{v0Ms.toFixed(2)} m/s</span>
                  </div>
                  <input
                    type="range"
                    min={-0.6}
                    max={0.6}
                    step={0.05}
                    value={v0Ms}
                    onChange={(e) => setV0Ms(Number(e.target.value))}
                    className="w-full accent-[#007AFF]"
                  />
                </label>
              )}

              {/* Animation 2 specific: Mass & Stiffness ratios */}
              {activeAnim === 'mass_stiffness' && (
                <>
                  <label className="block space-y-1">
                    <div className="flex justify-between font-medium text-teal-700 dark:text-teal-300">
                      <span>
                        {isFa ? 'نسبت جرم سیستم B ' : 'Mass Ratio '}
                        (m<sub>B</sub> / m<sub>A</sub>)
                      </span>
                      <span dir="ltr" className="font-mono tabular-nums">{massRatioB.toFixed(1)}×</span>
                    </div>
                    <input
                      type="range"
                      min={0.25}
                      max={4}
                      step={0.25}
                      value={massRatioB}
                      onChange={(e) => setMassRatioB(Number(e.target.value))}
                      className="w-full accent-teal-600"
                    />
                  </label>
                  <label className="block space-y-1">
                    <div className="flex justify-between font-medium text-teal-700 dark:text-teal-300">
                      <span>
                        {isFa ? 'نسبت سختی سیستم B ' : 'Stiffness Ratio '}
                        (k<sub>B</sub> / k<sub>A</sub>)
                      </span>
                      <span dir="ltr" className="font-mono tabular-nums">{stiffRatioB.toFixed(1)}×</span>
                    </div>
                    <input
                      type="range"
                      min={0.25}
                      max={4}
                      step={0.25}
                      value={stiffRatioB}
                      onChange={(e) => setStiffRatioB(Number(e.target.value))}
                      className="w-full accent-teal-600"
                    />
                  </label>
                </>
              )}

              {/* Viscous damping ratio */}
              {(activeAnim === 'three_regimes' || activeAnim === 'energy' || activeAnim === 'coulomb_vs_viscous') && (
                <label className="block space-y-1">
                  <div className="flex justify-between font-medium text-slate-700 dark:text-slate-200">
                    <span>{isFa ? 'نسبت میرایی زیربحرانی (ζ)' : 'Underdamped Ratio (ζ)'}</span>
                    <span dir="ltr" className="font-mono tabular-nums text-[#007AFF]">{zetaPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={40}
                    step={1}
                    value={zetaPct}
                    onChange={(e) => setZetaPct(Number(e.target.value))}
                    className="w-full accent-[#007AFF]"
                  />
                </label>
              )}

              {activeAnim === 'three_regimes' && (
                <label className="block space-y-1">
                  <div className="flex justify-between font-medium text-orange-700 dark:text-orange-300">
                    <span>{isFa ? 'نسبت میرایی فوق‌بحرانی (ζ > 1)' : 'Overdamped Ratio (ζ > 1)'}</span>
                    <span dir="ltr" className="font-mono tabular-nums">{overZeta.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={1.2}
                    max={3.5}
                    step={0.1}
                    value={overZeta}
                    onChange={(e) => setOverZeta(Number(e.target.value))}
                    className="w-full accent-orange-600"
                  />
                </label>
              )}

              {activeAnim === 'energy' && (
                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setEnergyDamped(false)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      !energyDamped
                        ? 'bg-[#173B59] dark:bg-sky-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {isFa ? 'نامیرا (پایسته)' : 'Undamped'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEnergyDamped(true)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      energyDamped
                        ? 'bg-[#173B59] dark:bg-sky-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {isFa ? `میرا (ζ=${zetaPct}%)` : `Damped (ζ=${zetaPct}%)`}
                  </button>
                </div>
              )}

              {activeAnim === 'coulomb_vs_viscous' && (
                <label className="block space-y-1">
                  <div className="flex justify-between font-medium text-rose-700 dark:text-rose-300">
                    <span>
                      {isFa ? 'ضریب اصطکاک خشک ' : 'Dry Friction Coeff. '}
                      (μ<sub>f</sub>)
                    </span>
                    <span dir="ltr" className="font-mono tabular-nums">{muFriction.toFixed(3)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.01}
                    max={0.12}
                    step={0.005}
                    value={muFriction}
                    onChange={(e) => setMuFriction(Number(e.target.value))}
                    className="w-full accent-rose-600"
                  />
                </label>
              )}
            </div>

            {/* Live Computed Engineering Readouts */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-2.5">
                <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                  {isFa ? 'فرکانس طبیعی fₙ' : 'Natural Freq. fₙ'}
                </div>
                <div dir="ltr" className="font-mono font-bold text-slate-900 dark:text-white tabular-nums text-start">
                  {undampedParams.fN.toFixed(2)} Hz
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-2.5">
                <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                  {isFa ? 'دوره تناوب Tₙ' : 'Natural Period Tₙ'}
                </div>
                <div dir="ltr" className="font-mono font-bold text-slate-900 dark:text-white tabular-nums text-start">
                  {undampedParams.Tn.toFixed(3)} s
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-2.5">
                <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                  {isFa ? 'میرایی بحرانی ' : 'Critical '}c<sub>cr</sub>
                </div>
                <div dir="ltr" className="font-mono font-bold text-slate-900 dark:text-white tabular-nums text-start">
                  {(undampedParams.cCr / 1000).toFixed(2)} kN·s/m
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-2.5">
                <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                  {activeAnim === 'coulomb_vs_viscous'
                    ? isFa ? 'زمان توقف کولنی' : 'Coulomb Stop Time'
                    : isFa ? 'کاهش لگاریتمی δ' : 'Log Decrement δ'}
                </div>
                <div dir="ltr" className="font-mono font-bold text-slate-900 dark:text-white tabular-nums text-start">
                  {activeAnim === 'coulomb_vs_viscous' && seriesData.kind === 'coulomb_vs_viscous'
                    ? `${seriesData.summary.stopTime.toFixed(2)} s`
                    : (dampedParams.logDecrement ?? 0).toFixed(3)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Complete 9-Point Educational Storyboard Disclosure */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E2E] overflow-hidden">
          <button
            type="button"
            onClick={() => setShowStoryboard((s) => !s)}
            aria-expanded={showStoryboard}
            className="w-full flex items-center justify-between gap-3 px-5 py-3.5 text-start hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <div className="space-y-0.5">
              <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                {isFa ? 'سناریو و استوری‌بورد کامل ۹بخشی انیمیشن' : 'Complete 9-Point Pedagogical Storyboard'} · {isFa ? activeStoryboard.durationFa : activeStoryboard.durationEn}
              </div>
              <div className="text-sm font-bold text-[#0F273B] dark:text-slate-100">
                <RichMathText text={isFa ? activeStoryboard.titleFa : activeStoryboard.titleEn} />
              </div>
            </div>
            {showStoryboard ? (
              <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
            )}
          </button>

          {showStoryboard && (
            <div className="px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-[13px] leading-relaxed">
              <div className="space-y-1">
                <div className="font-bold text-[#173B59] dark:text-sky-300">{isFa ? '۱. هدف آموزشی' : '1. Learning Objective'}</div>
                <p className="text-slate-700 dark:text-slate-300">
                  <RichMathText text={isFa ? activeStoryboard.learningObjectiveFa : activeStoryboard.learningObjectiveEn} />
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-bold text-[#173B59] dark:text-sky-300">{isFa ? '۲. نمای اولیه صحنه' : '2. Initial Scene'}</div>
                <p className="text-slate-700 dark:text-slate-300">
                  <RichMathText text={isFa ? activeStoryboard.initialViewFa : activeStoryboard.initialViewEn} />
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-bold text-[#173B59] dark:text-sky-300">{isFa ? '۳. ترتیب اتفاقات' : '3. Sequence of Events'}</div>
                <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                  {(isFa ? activeStoryboard.eventSequenceFa : activeStoryboard.eventSequenceEn).map((ev, i) => (
                    <li key={i}><RichMathText text={ev} /></li>
                  ))}
                </ul>
              </div>
              <div className="space-y-1">
                <div className="font-bold text-[#173B59] dark:text-sky-300">{isFa ? '۴. حرکت اجزای سازه و ۵. توضیح هم‌زمان نمودارها' : '4. Structural Motion & 5. Synchronized Charts'}</div>
                <p className="text-slate-700 dark:text-slate-300">
                  <RichMathText text={isFa ? activeStoryboard.structuralMotionFa : activeStoryboard.structuralMotionEn} />
                </p>
                <p className="text-slate-600 dark:text-slate-400 pt-1">
                  <RichMathText text={isFa ? activeStoryboard.synchronizedChartsFa : activeStoryboard.synchronizedChartsEn} />
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-bold text-[#173B59] dark:text-sky-300">{isFa ? '۶. متن توضیح گوینده' : '6. Narrator Script'}</div>
                <p className="text-slate-700 dark:text-slate-300 italic">
                  <RichMathText text={isFa ? activeStoryboard.narrationFa : activeStoryboard.narrationEn} />
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-bold text-[#173B59] dark:text-sky-300">{isFa ? '۷. نکات علمی برجسته و ۸. مدت‌زمان' : '7. Key Scientific Highlights & 8. Duration'}</div>
                <ul className="list-disc ps-4 space-y-1 text-slate-700 dark:text-slate-300">
                  {(isFa ? activeStoryboard.keyScienceHighlightsFa : activeStoryboard.keyScienceHighlightsEn).map((hl, i) => (
                    <li key={i}><RichMathText text={hl} /></li>
                  ))}
                </ul>
              </div>
              <div className="md:col-span-2 space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="font-bold text-[#173B59] dark:text-sky-300">{isFa ? '۹. توضیح دقیق فریم‌های کلیدی (Keyframes)' : '9. Keyframes Breakdown'}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {activeStoryboard.keyframes.map((kf, i) => (
                    <div key={i} className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 p-3 space-y-1">
                      <div className="font-mono font-bold text-[#007AFF] text-xs">{kf.timeLabel}</div>
                      <p className="text-slate-700 dark:text-slate-300 text-xs">
                        <RichMathText text={isFa ? kf.descFa : kf.descEn} />
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
);
ChopraCh02InteractiveAnimations.displayName = 'ChopraCh02InteractiveAnimations';
