import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Play, RotateCcw, Sparkles, Zap } from 'lucide-react';
import {
  antiderivativeFn,
  computeBeamBendingState,
  computeForceEquilibrium2DState,
  computeIntegralRiemannState,
  computeLimitContinuityState,
  computeTrussJointsState,
  evaluateLimitFunction,
  integralFn,
  type BeamBendingStagePreset,
  type ForceEquilibrium2DStagePreset,
  type IntegralRiemannStagePreset,
  type LimitContinuityStagePreset,
  type LimitMode,
  type RiemannRule,
  type StageCueZone,
  type TrussJointsStagePreset,
} from '../../lib/presentation/auto_presentation';

export interface ExtraSimCommonProps {
  stageKey: string;
  isFa: boolean;
  isAutoAnimating: boolean;
  manualOverride: boolean;
  activeCueZone: StageCueZone | null;
  onManualTakeover: () => void;
  onResumeAutoAnim: () => void;
}

function fmtNum(value: number, digits = 2, isFa = true): string {
  const safe = Math.abs(value) < 1e-9 ? 0 : value;
  const formatted = safe.toFixed(digits);
  if (!isFa) return formatted;
  return formatted.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]).replace('-', '−');
}

const SimHeaderBar: React.FC<{
  title: string;
  isFa: boolean;
  isAutoAnimating: boolean;
  manualOverride: boolean;
  touched: boolean;
  onResumeAutoAnim: () => void;
  onReset: () => void;
}> = ({ title, isFa, isAutoAnimating, manualOverride, touched, onResumeAutoAnim, onReset }) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div className="text-xs font-bold text-[#173B59] dark:text-slate-200 text-start leading-snug">
      {title}
    </div>
    <div className="flex items-center gap-2">
      {isAutoAnimating && !manualOverride && (
        <span className="text-[11px] font-semibold text-[#0066D6] dark:text-sky-400">
          {isFa ? 'حرکت خودکار همگام با روایت' : 'Auto-animating'}
        </span>
      )}
      {manualOverride && (
        <button
          type="button"
          onClick={onResumeAutoAnim}
          className="min-h-[36px] px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 text-[11px] font-bold text-[#0066D6] dark:text-sky-300 inline-flex items-center gap-1 transition-colors hover:bg-sky-100 dark:hover:bg-sky-900/50 cursor-pointer"
        >
          <Play className="w-3 h-3" aria-hidden="true" />
          <span>{isFa ? 'ادامهٔ انیمیشن' : 'Resume auto'}</span>
        </button>
      )}
      {touched && (
        <button
          type="button"
          onClick={onReset}
          className="min-h-[36px] px-2 py-1 rounded-lg text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0066D6] dark:hover:text-sky-400 inline-flex items-center gap-1 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isFa ? 'بازنشانی' : 'Reset'}</span>
        </button>
      )}
    </div>
  </div>
);

// =============================================================================
// 1. LIMITS & CONTINUITY SIMULATOR (f12_b1)
// =============================================================================

export const LimitContinuitySimulator: React.FC<
  ExtraSimCommonProps & { preset: LimitContinuityStagePreset; basePreset: LimitContinuityStagePreset }
> = ({
  preset,
  basePreset,
  stageKey,
  isFa,
  isAutoAnimating,
  manualOverride,
  activeCueZone,
  onManualTakeover,
  onResumeAutoAnim,
}) => {
  const [xVal, setXVal] = useState(preset.xApproach);
  const [mode, setMode] = useState<LimitMode>(preset.mode);
  const [epsilon, setEpsilon] = useState(preset.epsilon);
  const [showBand, setShowBand] = useState(preset.showEpsilonDelta);
  const [touched, setTouched] = useState(false);

  // Sync to stage reset
  useEffect(() => {
    setXVal(basePreset.xApproach);
    setMode(basePreset.mode);
    setEpsilon(basePreset.epsilon);
    setShowBand(basePreset.showEpsilonDelta);
    setTouched(false);
  }, [stageKey, basePreset]);

  // Sync to scripted keyframe animation when auto-animating and not manually overridden
  useEffect(() => {
    if (!manualOverride) {
      setXVal(preset.xApproach);
      setMode(preset.mode);
      setEpsilon(preset.epsilon);
      setShowBand(preset.showEpsilonDelta);
    }
  }, [preset, manualOverride]);

  const sim = useMemo(() => computeLimitContinuityState(xVal, mode, epsilon), [xVal, mode, epsilon]);

  // SVG coordinates: x ∈ [0.3, 3.7] -> [34, 336], y ∈ [0, 6.2] -> [188, 18]
  const toX = (x: number) => 34 + ((x - 0.3) / 3.4) * 302;
  const toY = (y: number) => 188 - (Math.max(0, Math.min(6.2, y)) / 6.2) * 168;

  const { leftPath, rightPath } = useMemo(() => {
    const buildSegment = (xs: number[]) => {
      const parts: string[] = [];
      for (const x of xs) {
        const y = evaluateLimitFunction(x, mode);
        if (y === null || y > 6.3 || y < -0.2) continue;
        parts.push(`${parts.length === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
      }
      return parts.join(' ');
    };
    const leftXs: number[] = [];
    for (let x = 0.4; x <= 1.97; x += 0.04) leftXs.push(Number(x.toFixed(3)));
    const rightXs: number[] = [];
    for (let x = 2.03; x <= 3.6; x += 0.04) rightXs.push(Number(x.toFixed(3)));
    return { leftPath: buildSegment(leftXs), rightPath: buildSegment(rightXs) };
  }, [mode]);

  const ax = toX(sim.targetA);
  const px = toX(sim.x);
  const py = sim.fx !== null ? toY(sim.fx) : null;
  const highlightGraph = activeCueZone === 'simulator';
  const highlightReadout = activeCueZone === 'readout';

  const modeOptions: Array<{ id: LimitMode; fa: string; en: string }> = [
    { id: 'continuous', fa: 'پیوسته', en: 'Continuous' },
    { id: 'removable', fa: 'حفره‌ای', en: 'Removable' },
    { id: 'jump', fa: 'پرشی', en: 'Jump' },
    { id: 'infinite', fa: 'بی‌نهایت', en: 'Infinite' },
  ];

  const handleManual = (fn: () => void) => {
    onManualTakeover();
    setTouched(true);
    fn();
  };

  return (
    <div className="space-y-3">
      <SimHeaderBar
        title={isFa ? 'شبیه‌ساز زندهٔ حد چپ/راست، ناپیوستگی و نوار ε–δ' : 'Live Limit, Continuity & ε–δ Simulator'}
        isFa={isFa}
        isAutoAnimating={isAutoAnimating}
        manualOverride={manualOverride}
        touched={touched}
        onResumeAutoAnim={onResumeAutoAnim}
        onReset={() => {
          setXVal(basePreset.xApproach);
          setMode(basePreset.mode);
          setEpsilon(basePreset.epsilon);
          setShowBand(basePreset.showEpsilonDelta);
          setTouched(false);
          onResumeAutoAnim();
        }}
      />

      {/* Mode segmented selector (touch-friendly >= 40px) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5" role="group" aria-label={isFa ? 'نوع رفتار تابع در x = 2' : 'Function behavior at x = 2'}>
        {modeOptions.map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed={mode === opt.id}
            onClick={() => handleManual(() => setMode(opt.id))}
            className={`min-h-[40px] px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
              mode === opt.id
                ? 'bg-[#0066D6] text-white border-[#0066D6]'
                : 'bg-slate-50 dark:bg-[#0D161A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
            }`}
          >
            {isFa ? opt.fa : opt.en}
          </button>
        ))}
      </div>

      {/* Interactive SVG Graph */}
      <div
        data-sim-part="graph"
        className={`rounded-xl border bg-slate-50/90 dark:bg-[#0B1519] p-2.5 transition-colors ${
          highlightGraph
            ? 'border-[#0066D6] ring-2 ring-[#0066D6]/25 dark:border-sky-400 dark:ring-sky-400/25'
            : 'border-slate-200/90 dark:border-slate-700/80'
        }`}
      >
        <svg
          viewBox="0 0 360 212"
          className="w-full h-auto max-h-[240px] block select-none"
          role="img"
          aria-label={
            isFa
              ? `نمودار حد و پیوستگی در حالت ${mode} با x برابر ${sim.x.toFixed(2)}`
              : `Limit and continuity graph in ${mode} mode at x = ${sim.x.toFixed(2)}`
          }
        >
          {/* ε–δ corridor bands when active & limit exists */}
          {showBand && sim.limitValue !== null && sim.delta !== null && (
            <>
              <rect
                x={34}
                y={toY(sim.limitValue + sim.epsilon)}
                width={302}
                height={Math.max(4, toY(sim.limitValue - sim.epsilon) - toY(sim.limitValue + sim.epsilon))}
                fill="#0D9488"
                fillOpacity="0.14"
              />
              <rect
                x={toX(Math.max(0.3, sim.targetA - sim.delta))}
                y={18}
                width={Math.max(6, toX(Math.min(3.7, sim.targetA + sim.delta)) - toX(Math.max(0.3, sim.targetA - sim.delta)))}
                height={170}
                fill="#0066D6"
                fillOpacity="0.11"
              />
              <text x={332} y={toY(sim.limitValue + sim.epsilon) + 11} textAnchor="end" className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-bold">
                L ± ε ({sim.epsilon.toFixed(2)})
              </text>
              <text x={ax} y={29} textAnchor="middle" className="fill-[#0066D6] dark:fill-sky-400 text-[9.5px] font-bold">
                a ± δ ({sim.delta.toFixed(2)})
              </text>
            </>
          )}

          {/* Grid lines */}
          {[1, 2, 3, 4, 5].map((gy) => (
            <g key={`gy-${gy}`}>
              <line x1={34} y1={toY(gy)} x2={336} y2={toY(gy)} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" />
              <text x={28} y={toY(gy) + 3} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono">
                {gy}
              </text>
            </g>
          ))}

          {/* Target vertical line x = a = 2 */}
          <line
            x1={ax}
            y1={16}
            x2={ax}
            y2={188}
            stroke={mode === 'infinite' ? '#DC2626' : '#64748B'}
            strokeWidth={mode === 'infinite' ? 1.8 : 1.3}
            strokeDasharray="4 3"
          />

          {/* Axes */}
          <line x1={34} y1={188} x2={342} y2={188} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />
          <line x1={34} y1={16} x2={34} y2={190} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />
          {[1, 2, 3].map((gx) => (
            <text key={`tx-${gx}`} x={toX(gx)} y={203} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-bold">
              {gx === 2 ? 'a = 2' : gx}
            </text>
          ))}

          {/* Function branches */}
          {leftPath && <path d={leftPath} fill="none" stroke="#0066D6" strokeWidth="2.8" strokeLinecap="round" />}
          {rightPath && <path d={rightPath} fill="none" stroke="#0066D6" strokeWidth="2.8" strokeLinecap="round" />}

          {/* Point features at x = 2 */}
          {mode === 'continuous' && <circle cx={ax} cy={toY(2.5)} r={5} fill="#0066D6" />}
          {mode === 'removable' && (
            <>
              {/* Hollow hole at limit (2, 4) */}
              <circle cx={ax} cy={toY(4.0)} r={5.5} className="fill-white dark:fill-[#0B1519]" stroke="#0066D6" strokeWidth="2.4" />
              {/* Displaced filled dot at f(2) = 1.5 */}
              <circle cx={ax} cy={toY(1.5)} r={4.8} fill="#D97706" />
              <text x={ax + 8} y={toY(1.5) + 4} className="fill-amber-700 dark:fill-amber-300 text-[9.5px] font-bold">
                f(2) = 1.5
              </text>
            </>
          )}
          {mode === 'jump' && (
            <>
              <circle cx={ax} cy={toY(1.5)} r={5} className="fill-white dark:fill-[#0B1519]" stroke="#0066D6" strokeWidth="2.2" />
              <circle cx={ax} cy={toY(3.5)} r={5} fill="#0066D6" />
            </>
          )}

          {/* Active approaching point (x, f(x)) */}
          {py !== null && (
            <>
              <line x1={px} y1={188} x2={px} y2={py} stroke="#0D9488" strokeWidth="1.5" strokeDasharray="3 3" />
              <line x1={34} y1={py} x2={px} y2={py} stroke="#0D9488" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx={px} cy={py} r={6.5} fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />
            </>
          )}
        </svg>
      </div>

      {/* Explicit status indicator (icon + text) */}
      <div
        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold text-start ${
          sim.isContinuousAtA
            ? 'border-teal-200 dark:border-teal-800/60 bg-teal-50/85 dark:bg-teal-950/35 text-teal-900 dark:text-teal-200'
            : sim.limitExists
              ? 'border-amber-200 dark:border-amber-800/60 bg-amber-50/85 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
              : 'border-rose-200 dark:border-rose-800/60 bg-rose-50/85 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
        }`}
      >
        {sim.isContinuousAtA ? (
          <CheckCircle2 className="w-4 h-4 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
        ) : sim.limitExists ? (
          <Zap className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
        ) : (
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
        )}
        <span>
          {sim.isContinuousAtA
            ? isFa
              ? 'پیوسته در x = 2: حد چپ = حد راست = f(2) = ۲٫۵'
              : 'Continuous at x = 2: L⁻ = L⁺ = f(2) = 2.5'
            : sim.limitExists
              ? isFa
                ? 'حد وجود دارد (L = ۴)، اما به دلیل حفره در x = 2 ناپیوستگی رفع‌شدنی است.'
                : 'Limit exists (L = 4), but removable hole breaks continuity since f(2) ≠ 4.'
              : mode === 'jump'
                ? isFa
                  ? 'ناپیوستگی پرشی: حد چپ (۱٫۵) ≠ حد راست (۳٫۵) ← حد وجود ندارد.'
                  : 'Jump discontinuity: L⁻ (1.5) ≠ L⁺ (3.5) → limit does not exist.'
                : isFa
                  ? 'ناپیوستگی بی‌نهایت (مجانب قائم در x = 2): مقدار تابع به ∞+ می‌رود.'
                  : 'Infinite discontinuity (vertical asymptote at x = 2): f(x) → +∞.'}
        </span>
      </div>

      {/* Sliders + ε–δ toggle */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <label className="block space-y-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-3">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'نزدیک شدن x به ۲' : 'Approach x → 2'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums text-[#0066D6] dark:text-sky-400">
              x = {fmtNum(sim.x, 2, isFa)}
            </bdi>
          </div>
          <input
            type="range"
            min={0.5}
            max={3.5}
            step={0.02}
            value={xVal}
            aria-label={isFa ? 'لغزنده نزدیک شدن x به نقطه ۲ از چپ و راست' : 'Slide x approaching 2 from left or right'}
            onChange={(e) => handleManual(() => setXVal(Number(e.target.value)))}
            className="w-full accent-[#0066D6] cursor-pointer"
          />
        </label>

        <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showBand}
                onChange={(e) => handleManual(() => setShowBand(e.target.checked))}
                className="accent-teal-600 w-4 h-4 cursor-pointer"
              />
              <span>{isFa ? 'نوار ε–δ' : 'ε–δ band'}</span>
            </label>
            <bdi dir="ltr" className="font-mono tabular-nums text-teal-700 dark:text-teal-400">
              ε = {fmtNum(sim.epsilon, 2, isFa)}
            </bdi>
          </div>
          <input
            type="range"
            min={0.2}
            max={1.1}
            step={0.05}
            value={epsilon}
            disabled={!showBand}
            aria-label={isFa ? 'تنظیم تلرانس اپسیلون ε' : 'Adjust epsilon tolerance'}
            onChange={(e) => handleManual(() => setEpsilon(Number(e.target.value)))}
            className="w-full accent-teal-600 cursor-pointer disabled:opacity-40"
          />
        </div>
      </div>

      {/* Telemetry Readouts */}
      <div
        data-sim-part="readout"
        className={`grid grid-cols-3 gap-2 text-center rounded-xl transition-colors ${
          highlightReadout ? 'ring-2 ring-[#0066D6]/35 p-1' : ''
        }`}
      >
        <div className="rounded-xl bg-slate-100/90 dark:bg-slate-800/70 px-2 py-2">
          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{isFa ? 'مقدار f(x)' : 'Value f(x)'}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
            {sim.fx !== null ? fmtNum(sim.fx, 2, isFa) : '∞'}
          </div>
        </div>
        <div className="rounded-xl bg-slate-100/90 dark:bg-slate-800/70 px-2 py-2">
          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{isFa ? 'حد چپ (2⁻)' : 'Left L⁻'}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-[#0066D6] dark:text-sky-400 mt-0.5">
            {sim.leftLimit !== null ? fmtNum(sim.leftLimit, 2, isFa) : '+∞'}
          </div>
        </div>
        <div className="rounded-xl bg-slate-100/90 dark:bg-slate-800/70 px-2 py-2">
          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{isFa ? 'حد راست (2⁺)' : 'Right L⁺'}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-teal-700 dark:text-teal-300 mt-0.5">
            {sim.rightLimit !== null ? fmtNum(sim.rightLimit, 2, isFa) : '+∞'}
          </div>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// 2. INTEGRAL & RIEMANN SUMS SIMULATOR (f12_b4)
// =============================================================================

export const IntegralRiemannSimulator: React.FC<
  ExtraSimCommonProps & { preset: IntegralRiemannStagePreset; basePreset: IntegralRiemannStagePreset }
> = ({
  preset,
  basePreset,
  stageKey,
  isFa,
  isAutoAnimating,
  manualOverride,
  activeCueZone,
  onManualTakeover,
  onResumeAutoAnim,
}) => {
  const [upperB, setUpperB] = useState(preset.upperB);
  const [nVal, setNVal] = useState(preset.subdivisionsN);
  const [rule, setRule] = useState<RiemannRule>(preset.rule);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setUpperB(basePreset.upperB);
    setNVal(basePreset.subdivisionsN);
    setRule(basePreset.rule);
    setTouched(false);
  }, [stageKey, basePreset]);

  useEffect(() => {
    if (!manualOverride) {
      setUpperB(preset.upperB);
      setNVal(preset.subdivisionsN);
      setRule(preset.rule);
    }
  }, [preset, manualOverride]);

  const sim = useMemo(() => computeIntegralRiemannState(upperB, nVal, rule), [upperB, nVal, rule]);

  // SVG coordinates: x ∈ [0, 3.2] -> [38, 336]; y ∈ [0, 5.5] -> [186, 18]
  const toX = (x: number) => 38 + (x / 3.2) * 298;
  const toY = (y: number) => 186 - (Math.min(5.5, y) / 5.5) * 166;

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 40; i += 1) {
      const x = (i / 40) * 3.1;
      pts.push(`${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(integralFn(x)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const exactAreaPath = useMemo(() => {
    const pts = [`M ${toX(0).toFixed(1)} ${toY(0).toFixed(1)}`];
    for (let i = 0; i <= 32; i += 1) {
      const x = (i / 32) * sim.upperB;
      pts.push(`L ${toX(x).toFixed(1)} ${toY(integralFn(x)).toFixed(1)}`);
    }
    pts.push(`L ${toX(sim.upperB).toFixed(1)} ${toY(0).toFixed(1)} Z`);
    return pts.join(' ');
  }, [sim.upperB]);

  const highlightGraph = activeCueZone === 'simulator';
  const highlightReadout = activeCueZone === 'readout';

  const handleManual = (fn: () => void) => {
    onManualTakeover();
    setTouched(true);
    fn();
  };

  const ruleButtons: Array<{ id: RiemannRule; fa: string; en: string }> = [
    { id: 'left', fa: 'ریمان چپ', en: 'Left' },
    { id: 'midpoint', fa: 'نقطهٔ میانی', en: 'Midpoint' },
    { id: 'right', fa: 'ریمان راست', en: 'Right' },
  ];

  return (
    <div className="space-y-3">
      <SimHeaderBar
        title={isFa ? 'شبیه‌ساز مجموع ریمان، تابع انباشت و قضیه بنیادی' : 'Live Riemann Sums & Fundamental Theorem'}
        isFa={isFa}
        isAutoAnimating={isAutoAnimating}
        manualOverride={manualOverride}
        touched={touched}
        onResumeAutoAnim={onResumeAutoAnim}
        onReset={() => {
          setUpperB(basePreset.upperB);
          setNVal(basePreset.subdivisionsN);
          setRule(basePreset.rule);
          setTouched(false);
          onResumeAutoAnim();
        }}
      />

      {/* Rule toggle */}
      <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={isFa ? 'روش نمونه‌برداری مستطیل‌های ریمان' : 'Riemann sampling rule'}>
        {ruleButtons.map((btn) => (
          <button
            key={btn.id}
            type="button"
            aria-pressed={rule === btn.id}
            onClick={() => handleManual(() => setRule(btn.id))}
            className={`min-h-[40px] px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
              rule === btn.id
                ? 'bg-[#0066D6] text-white border-[#0066D6]'
                : 'bg-slate-50 dark:bg-[#0D161A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isFa ? btn.fa : btn.en}
          </button>
        ))}
      </div>

      {/* SVG Visualization */}
      <div
        data-sim-part="graph"
        className={`rounded-xl border bg-slate-50/90 dark:bg-[#0B1519] p-2.5 transition-colors ${
          highlightGraph
            ? 'border-[#0066D6] ring-2 ring-[#0066D6]/25 dark:border-sky-400 dark:ring-sky-400/25'
            : 'border-slate-200/90 dark:border-slate-700/80'
        }`}
      >
        <svg
          viewBox="0 0 360 212"
          className="w-full h-auto max-h-[240px] block select-none"
          role="img"
          aria-label={
            isFa
              ? `نمودار مجموع ریمان با ${sim.subdivisionsN} مستطیل تا b برابر ${sim.upperB.toFixed(1)}`
              : `Riemann sum with ${sim.subdivisionsN} rectangles up to b = ${sim.upperB.toFixed(1)}`
          }
        >
          {/* Grid */}
          {[1, 2, 3, 4, 5].map((gy) => (
            <g key={`ig-${gy}`}>
              <line x1={38} y1={toY(gy)} x2={338} y2={toY(gy)} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" />
              <text x={32} y={toY(gy) + 3} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono">
                {gy}
              </text>
            </g>
          ))}

          {/* Exact shaded area */}
          <path d={exactAreaPath} fill="#0D9488" fillOpacity="0.14" />

          {/* Riemann rectangles */}
          {sim.rectangles.map((r, idx) => {
            const rx = toX(r.x0);
            const rw = Math.max(1.5, toX(r.x1) - rx);
            const ry = toY(r.height);
            const rh = Math.max(1, toY(0) - ry);
            return (
              <rect
                key={idx}
                x={rx}
                y={ry}
                width={rw}
                height={rh}
                fill="#0066D6"
                fillOpacity="0.22"
                stroke="#0066D6"
                strokeWidth={sim.subdivisionsN > 18 ? 0.7 : 1.2}
              />
            );
          })}

          {/* Fundamental Theorem glowing boundary strip dA = f(b)·db */}
          {preset.highlightFtc && (
            <g>
              <rect
                x={toX(sim.upperB) - 3}
                y={toY(sim.boundaryRateFOfB)}
                width={6}
                height={Math.max(2, toY(0) - toY(sim.boundaryRateFOfB))}
                fill="#EA580C"
                fillOpacity="0.72"
              />
              <circle cx={toX(sim.upperB)} cy={toY(sim.boundaryRateFOfB)} r={4.5} fill="#EA580C" stroke="#FFFFFF" strokeWidth="1.5" />
              <text x={Math.min(330, toX(sim.upperB) - 6)} y={Math.max(28, toY(sim.boundaryRateFOfB) - 8)} textAnchor="end" className="fill-orange-700 dark:fill-orange-300 text-[10px] font-bold">
                A′(b) = f(b) = {sim.boundaryRateFOfB.toFixed(2)}
              </text>
            </g>
          )}

          {/* Curve f(x) = 0.5x^2 + 0.5 */}
          <path d={curvePath} fill="none" stroke="#173B59" className="dark:stroke-sky-300" strokeWidth="2.6" strokeLinecap="round" />

          {/* Axes */}
          <line x1={38} y1={186} x2={344} y2={186} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />
          <line x1={38} y1={16} x2={38} y2={188} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />
          {[0, 1, 2, 3].map((gx) => (
            <text key={`ix-${gx}`} x={toX(gx)} y={202} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
              {gx}
            </text>
          ))}
          <text x={toX(sim.upperB)} y={199} textAnchor="middle" className="fill-[#0066D6] dark:fill-sky-400 text-[10px] font-bold">
            b={sim.upperB.toFixed(1)}
          </text>
          <text x={48} y={30} className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">
            f(x) = 0.5x² + 0.5
          </text>
        </svg>
      </div>

      {/* Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <label className="block space-y-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-3">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'تعداد مستطیل‌ها (n)' : 'Rectangles (n)'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums text-[#0066D6] dark:text-sky-400">
              n = {fmtNum(sim.subdivisionsN, 0, isFa)}
            </bdi>
          </div>
          <input
            type="range"
            min={2}
            max={32}
            step={1}
            value={nVal}
            aria-label={isFa ? 'تنظیم تعداد مستطیل‌های ریمان n' : 'Adjust number of Riemann rectangles n'}
            onChange={(e) => handleManual(() => setNVal(Number(e.target.value)))}
            className="w-full accent-[#0066D6] cursor-pointer"
          />
        </label>

        <label className="block space-y-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-3">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'کران بالای انباشت (b)' : 'Upper limit (b)'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums text-teal-700 dark:text-teal-400">
              b = {fmtNum(sim.upperB, 2, isFa)}
            </bdi>
          </div>
          <input
            type="range"
            min={0.5}
            max={3.0}
            step={0.05}
            value={upperB}
            aria-label={isFa ? 'تنظیم کران بالای انتگرال b' : 'Adjust integral upper bound b'}
            onChange={(e) => handleManual(() => setUpperB(Number(e.target.value)))}
            className="w-full accent-teal-600 cursor-pointer"
          />
        </label>
      </div>

      {/* Live Numeric Readouts */}
      <div
        data-sim-part="readout"
        className={`grid grid-cols-3 gap-2 text-center rounded-xl transition-colors ${
          highlightReadout ? 'ring-2 ring-[#0066D6]/35 p-1' : ''
        }`}
      >
        <div className="rounded-xl bg-slate-100/90 dark:bg-slate-800/70 px-2 py-2">
          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{isFa ? 'مجموع ریمان Sₙ' : 'Riemann Sₙ'}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-[#0066D6] dark:text-sky-400 mt-0.5">
            {fmtNum(sim.riemannSum, 3, isFa)}
          </div>
        </div>
        <div className="rounded-xl bg-teal-50/90 dark:bg-teal-950/35 px-2 py-2 border border-teal-200/70 dark:border-teal-800/50">
          <div className="text-[11px] font-medium text-teal-800 dark:text-teal-300">{isFa ? 'انتگرال دقیق A(b)' : 'Exact A(b)'}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-teal-800 dark:text-teal-200 mt-0.5">
            {fmtNum(antiderivativeFn(sim.upperB), 3, isFa)}
          </div>
        </div>
        <div className="rounded-xl bg-slate-100/90 dark:bg-slate-800/70 px-2 py-2">
          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
            {preset.highlightFtc ? (isFa ? "مشتق A'(b)=f(b)" : "Rate A'(b)") : isFa ? 'خطای تقریب' : 'Abs Error'}
          </div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-orange-700 dark:text-orange-300 mt-0.5">
            {preset.highlightFtc
              ? fmtNum(sim.boundaryRateFOfB, 2, isFa)
              : fmtNum(sim.absError, 3, isFa)}
          </div>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// 3. 2D RIGID-BODY FORCE EQUILIBRIUM SIMULATOR (f1_equilibrium)
// =============================================================================

export const ForceEquilibrium2DSimulator: React.FC<
  ExtraSimCommonProps & { preset: ForceEquilibrium2DStagePreset; basePreset: ForceEquilibrium2DStagePreset }
> = ({
  preset,
  basePreset,
  stageKey,
  isFa,
  isAutoAnimating,
  manualOverride,
  activeCueZone,
  onManualTakeover,
  onResumeAutoAnim,
}) => {
  const [f1, setF1] = useState(preset.force1KN);
  const [angle, setAngle] = useState(preset.angleDeg);
  const [pos, setPos] = useState(preset.loadPosM);
  const [ha, setHa] = useState(preset.haKN);
  const [va, setVa] = useState(preset.vaKN);
  const [vb, setVb] = useState(preset.vbKN);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setF1(basePreset.force1KN);
    setAngle(basePreset.angleDeg);
    setPos(basePreset.loadPosM);
    setHa(basePreset.haKN);
    setVa(basePreset.vaKN);
    setVb(basePreset.vbKN);
    setTouched(false);
  }, [stageKey, basePreset]);

  useEffect(() => {
    if (!manualOverride) {
      setF1(preset.force1KN);
      setAngle(preset.angleDeg);
      setPos(preset.loadPosM);
      setHa(preset.haKN);
      setVa(preset.vaKN);
      setVb(preset.vbKN);
    }
  }, [preset, manualOverride]);

  const sim = useMemo(
    () => computeForceEquilibrium2DState(f1, angle, pos, ha, va, vb),
    [f1, angle, pos, ha, va, vb]
  );

  const handleManual = (fn: () => void) => {
    onManualTakeover();
    setTouched(true);
    fn();
  };

  const snapExactEquilibrium = () => {
    handleManual(() => {
      setHa(Number(sim.exactHaKN.toFixed(1)));
      setVa(Number(sim.exactVaKN.toFixed(1)));
      setVb(Number(sim.exactVbKN.toFixed(1)));
    });
  };

  // Beam coordinates: A at x=62, B at x=302 (span=240px for 4m -> 60px/m), beam y=120
  const ax = 62;
  const bx = 302;
  const beamY = 120;
  const loadX = ax + sim.loadPosM * 60;
  const arrowScale = 0.72;
  const f1TailX = loadX - sim.fx1KN * arrowScale;
  const f1TailY = beamY - 12 - sim.fy1DownKN * arrowScale;
  const highlightGraph = activeCueZone === 'simulator';
  const highlightReadout = activeCueZone === 'readout';

  return (
    <div className="space-y-3">
      <SimHeaderBar
        title={isFa ? 'شبیه‌ساز نمودار جسم آزاد (FBD) و ۳ معادلهٔ تعادل صفحه‌ای' : 'Live 2D Free-Body Diagram & Equilibrium'}
        isFa={isFa}
        isAutoAnimating={isAutoAnimating}
        manualOverride={manualOverride}
        touched={touched}
        onResumeAutoAnim={onResumeAutoAnim}
        onReset={() => {
          setF1(basePreset.force1KN);
          setAngle(basePreset.angleDeg);
          setPos(basePreset.loadPosM);
          setHa(basePreset.haKN);
          setVa(basePreset.vaKN);
          setVb(basePreset.vbKN);
          setTouched(false);
          onResumeAutoAnim();
        }}
      />

      <div
        data-sim-part="graph"
        className={`rounded-xl border bg-slate-50/90 dark:bg-[#0B1519] p-2.5 transition-colors ${
          highlightGraph
            ? 'border-[#0066D6] ring-2 ring-[#0066D6]/25 dark:border-sky-400 dark:ring-sky-400/25'
            : 'border-slate-200/90 dark:border-slate-700/80'
        }`}
      >
        <svg
          viewBox="0 0 360 205"
          className="w-full h-auto max-h-[235px] block select-none"
          role="img"
          aria-label={
            isFa
              ? `نمودار جسم آزاد تیر ۴ متری با بار ${sim.force1KN} کیلونیوتن و برآیند ${sim.resultantKN.toFixed(1)} کیلونیوتن`
              : `Free-body diagram of 4m beam with ${sim.force1KN} kN load and resultant ${sim.resultantKN.toFixed(1)} kN`
          }
        >
          <defs>
            <marker id="eq-arr-blue" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,0.5 L7,3.5 L0,6.5 Z" fill="#0066D6" />
            </marker>
            <marker id="eq-arr-teal" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,0.5 L7,3.5 L0,6.5 Z" fill="#0D9488" />
            </marker>
            <marker id="eq-arr-orange" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,0.5 L7,3.5 L0,6.5 Z" fill="#EA580C" />
            </marker>
          </defs>

          {/* Rigid beam bar */}
          <rect
            x={ax}
            y={beamY - 8}
            width={bx - ax}
            height={16}
            rx={4}
            className="fill-slate-200 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-400"
            strokeWidth="2"
          />

          {/* Pin A triangle & Roller B circle (subtle ghost supports) */}
          <polygon points={`${ax},${beamY + 8} ${ax - 9},${beamY + 22} ${ax + 9},${beamY + 22}`} className="fill-slate-300/70 dark:fill-slate-700/70 stroke-slate-500" strokeWidth="1.2" />
          <circle cx={bx} cy={beamY + 15} r={6.5} className="fill-slate-300/70 dark:fill-slate-700/70 stroke-slate-500" strokeWidth="1.2" />
          <text x={ax} y={beamY + 35} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-bold">A (x=0)</text>
          <text x={bx} y={beamY + 35} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-bold">B (4m)</text>

          {/* Applied angled force F1 acting on beam at loadX */}
          <line
            x1={Math.max(24, f1TailX)}
            y1={Math.max(16, f1TailY)}
            x2={loadX}
            y2={beamY - 10}
            stroke="#0066D6"
            strokeWidth="3"
            markerEnd="url(#eq-arr-blue)"
          />
          {/* Dashed Fx & Fy components */}
          <line x1={Math.max(24, f1TailX)} y1={Math.max(16, f1TailY)} x2={loadX} y2={Math.max(16, f1TailY)} stroke="#0066D6" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.7" />
          <line x1={loadX} y1={Math.max(16, f1TailY)} x2={loadX} y2={beamY - 10} stroke="#0066D6" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.7" />
          <text x={Math.min(325, Math.max(40, (f1TailX + loadX) / 2 + 12))} y={Math.max(14, f1TailY - 4)} className="fill-[#0066D6] dark:fill-sky-400 text-[10px] font-bold">
            F₁={sim.force1KN.toFixed(0)}kN ({sim.angleDeg}°)
          </text>

          {/* Horizontal reaction HA pointing left at A */}
          {sim.haKN > 0.5 && (
            <>
              <line
                x1={ax}
                y1={beamY}
                x2={Math.max(10, ax - Math.min(48, sim.haKN * 0.65))}
                y2={beamY}
                stroke="#EA580C"
                strokeWidth="2.8"
                markerEnd="url(#eq-arr-orange)"
              />
              <text x={Math.max(6, ax - 48)} y={beamY - 10} className="fill-orange-600 dark:fill-orange-400 text-[9.5px] font-bold">
                HA={sim.haKN.toFixed(0)}
              </text>
            </>
          )}

          {/* Vertical reaction VA upward at A */}
          {sim.vaKN > 0.5 && (
            <>
              <line
                x1={ax}
                y1={Math.min(198, beamY + 42 + Math.min(34, sim.vaKN * 0.45))}
                x2={ax}
                y2={beamY + 25}
                stroke="#0D9488"
                strokeWidth="2.8"
                markerEnd="url(#eq-arr-teal)"
              />
              <text x={ax + 14} y={188} className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-bold">
                VA={sim.vaKN.toFixed(1)}
              </text>
            </>
          )}

          {/* Vertical reaction VB upward at B */}
          {sim.vbKN > 0.5 && (
            <>
              <line
                x1={bx}
                y1={Math.min(198, beamY + 42 + Math.min(34, sim.vbKN * 0.45))}
                x2={bx}
                y2={beamY + 25}
                stroke="#0D9488"
                strokeWidth="2.8"
                markerEnd="url(#eq-arr-teal)"
              />
              <text x={bx - 12} y={188} textAnchor="end" className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-bold">
                VB={sim.vbKN.toFixed(1)}
              </text>
            </>
          )}

          {/* Position bracket x1 */}
          <line x1={ax} y1={beamY + 48} x2={loadX} y2={beamY + 48} stroke="#64748B" strokeWidth="1.2" />
          <text x={(ax + loadX) / 2} y={beamY + 61} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-semibold">
            x₁ = {sim.loadPosM.toFixed(1)} m
          </text>
        </svg>
      </div>

      {/* Explicit equilibrium status banner + Auto-Balance helper button */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-semibold text-start ${
          sim.isInEquilibrium
            ? 'border-teal-200 dark:border-teal-800/60 bg-teal-50/85 dark:bg-teal-950/35 text-teal-900 dark:text-teal-200'
            : 'border-amber-200 dark:border-amber-800/60 bg-amber-50/85 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {sim.isInEquilibrium ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          )}
          <span>
            {sim.isInEquilibrium
              ? isFa
                ? 'تعادل کامل برقرار است (ΣFx = 0، ΣFy = 0، ΣMA = 0)'
                : 'Full planar equilibrium achieved (ΣFx = ΣFy = ΣMA = 0)'
              : isFa
                ? `نامتعادل — برآیند R = ${fmtNum(sim.resultantKN, 1, true)} kN · لنگر ΣMA = ${fmtNum(sim.sumMoKNm, 1, true)} kN·m`
                : `Unbalanced — R = ${sim.resultantKN.toFixed(1)} kN · ΣMA = ${sim.sumMoKNm.toFixed(1)} kN·m`}
          </span>
        </div>
        {!sim.isInEquilibrium && (
          <button
            type="button"
            onClick={snapExactEquilibrium}
            className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#0066D6] text-white text-[11px] font-bold hover:bg-[#0055B3] transition-colors cursor-pointer shrink-0"
          >
            {isFa ? 'تنظیم تعادل دقیق' : 'Auto-balance'}
          </button>
        )}
      </div>

      {/* Sliders: Load F1, Angle θ, and Reactions HA/VA/VB */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <label className="block space-y-1 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-2.5">
          <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'بار مایل F₁ و زاویه θ' : 'Load F₁ & angle θ'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums text-[#0066D6] dark:text-sky-400">
              {fmtNum(sim.force1KN, 0, isFa)} kN · {fmtNum(sim.angleDeg, 0, isFa)}°
            </bdi>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="range"
              min={20}
              max={100}
              step={5}
              value={f1}
              aria-label={isFa ? 'بزرگی بار مایل F1 بر حسب کیلونیوتن' : 'Load magnitude F1'}
              onChange={(e) => handleManual(() => setF1(Number(e.target.value)))}
              className="w-full accent-[#0066D6] cursor-pointer"
            />
            <input
              type="range"
              min={15}
              max={90}
              step={3}
              value={angle}
              aria-label={isFa ? 'زاویه بار مایل θ بر حسب درجه' : 'Load angle theta'}
              onChange={(e) => handleManual(() => setAngle(Number(e.target.value)))}
              className="w-full accent-[#0066D6] cursor-pointer"
            />
          </div>
        </label>

        <label className="block space-y-1 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-2.5">
          <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'واکنش افقی HA' : 'Horizontal HA'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums text-orange-600 dark:text-orange-400">
              {fmtNum(sim.haKN, 1, isFa)} kN
            </bdi>
          </div>
          <input
            type="range"
            min={0}
            max={90}
            step={1}
            value={ha}
            aria-label={isFa ? 'تنظیم واکنش افقی تکیه‌گاه HA' : 'Adjust horizontal reaction HA'}
            onChange={(e) => handleManual(() => setHa(Number(e.target.value)))}
            className="w-full accent-orange-600 cursor-pointer"
          />
        </label>

        <label className="block space-y-1 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-2.5">
          <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'واکنش قائم VA' : 'Vertical VA'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums text-teal-700 dark:text-teal-400">
              {fmtNum(sim.vaKN, 1, isFa)} kN
            </bdi>
          </div>
          <input
            type="range"
            min={0}
            max={90}
            step={1}
            value={va}
            aria-label={isFa ? 'تنظیم واکنش قائم تکیه‌گاه VA' : 'Adjust vertical reaction VA'}
            onChange={(e) => handleManual(() => setVa(Number(e.target.value)))}
            className="w-full accent-teal-600 cursor-pointer"
          />
        </label>

        <label className="block space-y-1 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-2.5">
          <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'واکنش قائم VB' : 'Vertical VB'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums text-teal-700 dark:text-teal-400">
              {fmtNum(sim.vbKN, 1, isFa)} kN
            </bdi>
          </div>
          <input
            type="range"
            min={0}
            max={90}
            step={1}
            value={vb}
            aria-label={isFa ? 'تنظیم واکنش قائم تکیه‌گاه VB' : 'Adjust vertical reaction VB'}
            onChange={(e) => handleManual(() => setVb(Number(e.target.value)))}
            className="w-full accent-teal-600 cursor-pointer"
          />
        </label>
      </div>

      {/* Live 3-equation readouts */}
      <div
        data-sim-part="readout"
        className={`grid grid-cols-3 gap-2 text-center rounded-xl transition-colors ${
          highlightReadout ? 'ring-2 ring-[#0066D6]/35 p-1' : ''
        }`}
      >
        <div className={`rounded-xl px-2 py-2 ${sim.fxBalanced ? 'bg-teal-50/90 dark:bg-teal-950/35' : 'bg-amber-50/85 dark:bg-amber-950/30'}`}>
          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">ΣFx</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
            {fmtNum(sim.sumFxKN, 1, isFa)} kN
          </div>
        </div>
        <div className={`rounded-xl px-2 py-2 ${sim.fyBalanced ? 'bg-teal-50/90 dark:bg-teal-950/35' : 'bg-amber-50/85 dark:bg-amber-950/30'}`}>
          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">ΣFy</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
            {fmtNum(sim.sumFyKN, 1, isFa)} kN
          </div>
        </div>
        <div className={`rounded-xl px-2 py-2 ${sim.momentBalanced ? 'bg-teal-50/90 dark:bg-teal-950/35' : 'bg-amber-50/85 dark:bg-amber-950/30'}`}>
          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">ΣMA</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
            {fmtNum(sim.sumMoKNm, 1, isFa)} kN·m
          </div>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// 4. TRUSS SIMULATOR — TENSION / COMPRESSION / ZERO-FORCE (f1_trusses)
// =============================================================================

export const TrussJointsSimulator: React.FC<
  ExtraSimCommonProps & { preset: TrussJointsStagePreset; basePreset: TrussJointsStagePreset }
> = ({
  preset,
  basePreset,
  stageKey,
  isFa,
  isAutoAnimating,
  manualOverride,
  activeCueZone,
  onManualTakeover,
  onResumeAutoAnim,
}) => {
  const [bottomLoad, setBottomLoad] = useState(preset.bottomLoadKN);
  const [topLoad, setTopLoad] = useState(preset.topCenterLoadKN);
  const [heightM, setHeightM] = useState(preset.trussHeightM);
  const [selectedJoint, setSelectedJoint] = useState<TrussJointsStagePreset['focusJoint']>(preset.focusJoint);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setBottomLoad(basePreset.bottomLoadKN);
    setTopLoad(basePreset.topCenterLoadKN);
    setHeightM(basePreset.trussHeightM);
    setSelectedJoint(basePreset.focusJoint);
    setTouched(false);
  }, [stageKey, basePreset]);

  useEffect(() => {
    if (!manualOverride) {
      setBottomLoad(preset.bottomLoadKN);
      setTopLoad(preset.topCenterLoadKN);
      setHeightM(preset.trussHeightM);
      setSelectedJoint(preset.focusJoint);
    }
  }, [preset, manualOverride]);

  const sim = useMemo(
    () => computeTrussJointsState(bottomLoad, topLoad, heightM),
    [bottomLoad, topLoad, heightM]
  );

  const handleManual = (fn: () => void) => {
    onManualTakeover();
    setTouched(true);
    fn();
  };

  // Node SVG coordinates (span 8m -> 280px, base y=158, height scales with H)
  const topY = 158 - heightM * 28;
  const coords: Record<'A' | 'B' | 'C' | 'D' | 'E' | 'F', { x: number; y: number }> = {
    A: { x: 40, y: 158 },
    B: { x: 180, y: 158 },
    C: { x: 320, y: 158 },
    D: { x: 110, y: topY },
    E: { x: 180, y: topY },
    F: { x: 250, y: topY },
  };

  const memberColor = (state: 'tension' | 'compression' | 'zero') =>
    state === 'tension' ? '#0066D6' : state === 'compression' ? '#EA580C' : '#94A3B8';

  const highlightGraph = activeCueZone === 'simulator';
  const highlightReadout = activeCueZone === 'readout';
  const beMember = sim.members.find((m) => m.id === 'BE');

  return (
    <div className="space-y-3">
      <SimHeaderBar
        title={isFa ? 'شبیه‌ساز زندهٔ خرپای ۶گرهی؛ کشش، فشار و عضو صفرنیرو' : 'Live 6-Joint Truss: Tension, Compression & Zero-Force'}
        isFa={isFa}
        isAutoAnimating={isAutoAnimating}
        manualOverride={manualOverride}
        touched={touched}
        onResumeAutoAnim={onResumeAutoAnim}
        onReset={() => {
          setBottomLoad(basePreset.bottomLoadKN);
          setTopLoad(basePreset.topCenterLoadKN);
          setHeightM(basePreset.trussHeightM);
          setSelectedJoint(basePreset.focusJoint);
          setTouched(false);
          onResumeAutoAnim();
        }}
      />

      {/* Joint Inspector selector */}
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={isFa ? 'انتخاب گره برای روش گره‌ها' : 'Select joint for Method of Joints'}>
        {(['all', 'A', 'D', 'E', 'B'] as const).map((jt) => (
          <button
            key={jt}
            type="button"
            aria-pressed={selectedJoint === jt}
            onClick={() => handleManual(() => setSelectedJoint(jt))}
            className={`min-h-[38px] px-3 py-1 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
              selectedJoint === jt
                ? 'bg-[#0066D6] text-white border-[#0066D6]'
                : 'bg-slate-50 dark:bg-[#0D161A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            {jt === 'all' ? (isFa ? 'کل خرپا' : 'All') : isFa ? `گره ${jt}` : `Joint ${jt}`}
          </button>
        ))}
      </div>

      {/* Interactive Truss SVG */}
      <div
        data-sim-part="graph"
        className={`rounded-xl border bg-slate-50/90 dark:bg-[#0B1519] p-2.5 transition-colors ${
          highlightGraph
            ? 'border-[#0066D6] ring-2 ring-[#0066D6]/25 dark:border-sky-400 dark:ring-sky-400/25'
            : 'border-slate-200/90 dark:border-slate-700/80'
        }`}
      >
        <svg
          viewBox="0 0 360 208"
          className="w-full h-auto max-h-[240px] block select-none"
          role="img"
          aria-label={
            isFa
              ? `خرپای ۶گرهی با بار پایینی ${sim.bottomLoadKN} و بار بالایی ${sim.topCenterLoadKN} کیلونیوتن`
              : `6-joint truss with bottom load ${sim.bottomLoadKN} kN and top load ${sim.topCenterLoadKN} kN`
          }
        >
          {/* Legend */}
          <g transform="translate(14, 15)">
            <line x1={0} y1={0} x2={14} y2={0} stroke="#0066D6" strokeWidth="3.2" />
            <text x={18} y={3.5} className="fill-[#0066D6] dark:fill-sky-400 text-[9.5px] font-bold">{isFa ? 'کشش (+)' : 'Tension (+)'}</text>
            <line x1={82} y1={0} x2={96} y2={0} stroke="#EA580C" strokeWidth="3.2" />
            <text x={100} y={3.5} className="fill-orange-600 dark:fill-orange-400 text-[9.5px] font-bold">{isFa ? 'فشار (−)' : 'Comp. (−)'}</text>
            <line x1={164} y1={0} x2={178} y2={0} stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="4 3" />
            <text x={182} y={3.5} className="fill-slate-600 dark:fill-slate-400 text-[9.5px] font-bold">{isFa ? 'صفرنیرو (0)' : 'Zero-Force'}</text>
          </g>

          {/* Members */}
          {sim.members.map((m) => {
            const p1 = coords[m.from];
            const p2 = coords[m.to];
            const mx = (p1.x + p2.x) / 2;
            const my = (p1.y + p2.y) / 2;
            const isConnectedToSelected =
              selectedJoint === 'all' || m.from === selectedJoint || m.to === selectedJoint;
            const magNorm = Math.min(1, Math.abs(m.forceKN) / 90);
            const width = m.state === 'zero' ? 2.4 : 2.6 + magNorm * 3.0;
            const labelOffsetY = m.id === 'DE' || m.id === 'EF' ? -7 : m.id === 'AB' || m.id === 'BC' ? 13 : 0;
            const labelOffsetX = m.id === 'BE' ? 18 : m.id === 'AD' ? -18 : m.id === 'FC' ? 18 : 0;

            return (
              <g key={m.id} opacity={isConnectedToSelected ? 1 : 0.3}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={memberColor(m.state)}
                  strokeWidth={width}
                  strokeDasharray={m.state === 'zero' ? '5 4' : undefined}
                  strokeLinecap="round"
                />
                <text
                  x={mx + labelOffsetX}
                  y={my + labelOffsetY}
                  textAnchor="middle"
                  className="fill-slate-800 dark:fill-slate-100 text-[8.5px] font-mono font-bold"
                >
                  {m.forceKN > 0 ? '+' : ''}
                  {m.forceKN.toFixed(0)}
                </text>
              </g>
            );
          })}

          {/* Supports A (Pin) & C (Roller) */}
          <polygon points="40,162 32,176 48,176" className="fill-slate-300 dark:fill-slate-700 stroke-slate-600" strokeWidth="1.4" />
          <circle cx={320} cy={169} r={6} className="fill-slate-300 dark:fill-slate-700 stroke-slate-600" strokeWidth="1.4" />
          <text x={40} y={193} textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">
            RA={sim.reactionAyKN.toFixed(0)}kN
          </text>
          <text x={320} y={193} textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">
            RC={sim.reactionCyKN.toFixed(0)}kN
          </text>

          {/* Applied Bottom Load PB at B */}
          {sim.bottomLoadKN > 0 && (
            <g>
              <line x1={180} y1={164} x2={180} y2={195} stroke="#DC2626" strokeWidth="2.8" />
              <polygon points="175,193 185,193 180,202" fill="#DC2626" />
              <text x={192} y={194} className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-bold">
                PB={sim.bottomLoadKN}kN
              </text>
            </g>
          )}

          {/* Optional Top Load PE at E */}
          {sim.topCenterLoadKN > 0 && (
            <g>
              <line x1={180} y1={Math.max(24, topY - 32)} x2={180} y2={topY - 8} stroke="#DC2626" strokeWidth="2.6" />
              <polygon points={`175,${topY - 10} 185,${topY - 10} 180,${topY - 3}`} fill="#DC2626" />
              <text x={190} y={Math.max(32, topY - 18)} className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-bold">
                PE={sim.topCenterLoadKN}kN
              </text>
            </g>
          )}

          {/* Joint circles + Labels */}
          {(Object.keys(coords) as Array<keyof typeof coords>).map((key) => {
            const pt = coords[key];
            const isFocus = selectedJoint === key;
            return (
              <g key={key}>
                {isFocus && (
                  <circle cx={pt.x} cy={pt.y} r={12} fill="#0066D6" fillOpacity="0.18" stroke="#0066D6" strokeWidth="1.5" />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={5}
                  className={isFocus ? 'fill-[#0066D6] stroke-white' : 'fill-white dark:fill-slate-900 stroke-slate-700 dark:stroke-slate-300'}
                  strokeWidth="2"
                />
                <text
                  x={pt.x + (key === 'A' ? -13 : key === 'C' ? 13 : 0)}
                  y={pt.y + (key === 'D' || key === 'E' || key === 'F' ? -10 : 16)}
                  textAnchor="middle"
                  className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-extrabold"
                >
                  {key}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Zero-force explicit status */}
      <div
        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold text-start ${
          beMember?.state === 'zero'
            ? 'border-sky-200 dark:border-sky-800/60 bg-sky-50/85 dark:bg-sky-950/35 text-sky-950 dark:text-sky-200'
            : 'border-amber-200 dark:border-amber-800/60 bg-amber-50/85 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
        }`}
      >
        {beMember?.state === 'zero' ? (
          <Sparkles className="w-4 h-4 shrink-0 text-[#0066D6] dark:text-sky-400" aria-hidden="true" />
        ) : (
          <Zap className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
        )}
        <span>
          {beMember?.state === 'zero'
            ? isFa
              ? 'عضو عمودی BE در گرهٔ E اکنون صفرنیرو است (N_BE = 0 kN) زیرا PE = 0.'
              : 'Vertical post BE at T-joint E is currently a zero-force member (0 kN) since PE = 0.'
            : isFa
              ? `بار بالایی PE فعال شد: عضو BE از حالت صفر خارج شده و تحت فشار ${fmtNum(beMember?.forceKN ?? 0, 0, true)} kN است.`
              : `Top load PE applied: member BE activated into ${(beMember?.forceKN ?? 0).toFixed(0)} kN compression.`}
        </span>
      </div>

      {/* Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <label className="block space-y-1 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-2.5">
          <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'بار گره B' : 'Load PB'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums text-rose-600 dark:text-rose-400">
              {fmtNum(sim.bottomLoadKN, 0, isFa)} kN
            </bdi>
          </div>
          <input
            type="range"
            min={10}
            max={120}
            step={5}
            value={bottomLoad}
            aria-label={isFa ? 'بار عمودی روی گره پایینی B' : 'Bottom joint load PB'}
            onChange={(e) => handleManual(() => setBottomLoad(Number(e.target.value)))}
            className="w-full accent-rose-600 cursor-pointer"
          />
        </label>

        <label className="block space-y-1 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-2.5">
          <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'بار گره E' : 'Top PE'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums text-orange-600 dark:text-orange-400">
              {fmtNum(sim.topCenterLoadKN, 0, isFa)} kN
            </bdi>
          </div>
          <input
            type="range"
            min={0}
            max={60}
            step={5}
            value={topLoad}
            aria-label={isFa ? 'بار عمودی روی گره بالایی E برای بیدار کردن عضو صفرنیرو' : 'Top joint load PE'}
            onChange={(e) => handleManual(() => setTopLoad(Number(e.target.value)))}
            className="w-full accent-orange-600 cursor-pointer"
          />
        </label>

        <label className="block space-y-1 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-2.5">
          <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'ارتفاع خرپا H' : 'Height H'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums text-[#0066D6] dark:text-sky-400">
              {fmtNum(sim.heightM, 1, isFa)} m
            </bdi>
          </div>
          <input
            type="range"
            min={1.5}
            max={4.0}
            step={0.1}
            value={heightM}
            aria-label={isFa ? 'تنظیم ارتفاع خرپا H بر حسب متر' : 'Adjust truss height H in meters'}
            onChange={(e) => handleManual(() => setHeightM(Number(e.target.value)))}
            className="w-full accent-[#0066D6] cursor-pointer"
          />
        </label>
      </div>

      {/* Telemetry Readouts */}
      <div
        data-sim-part="readout"
        className={`grid grid-cols-3 gap-2 text-center rounded-xl transition-colors ${
          highlightReadout ? 'ring-2 ring-[#0066D6]/35 p-1' : ''
        }`}
      >
        <div className="rounded-xl bg-sky-50/90 dark:bg-sky-950/35 px-2 py-2">
          <div className="text-[11px] font-medium text-sky-900 dark:text-sky-300">{isFa ? 'بیشینهٔ کشش (+)' : 'Max Tension'}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-[#0066D6] dark:text-sky-300 mt-0.5">
            +{fmtNum(sim.maxTensionKN, 1, isFa)} kN
          </div>
        </div>
        <div className="rounded-xl bg-orange-50/90 dark:bg-orange-950/35 px-2 py-2">
          <div className="text-[11px] font-medium text-orange-900 dark:text-orange-300">{isFa ? 'بیشینهٔ فشار (−)' : 'Max Comp.'}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-orange-700 dark:text-orange-300 mt-0.5">
            −{fmtNum(sim.maxCompressionKN, 1, isFa)} kN
          </div>
        </div>
        <div className="rounded-xl bg-slate-100/90 dark:bg-slate-800/70 px-2 py-2">
          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{isFa ? 'عضو BE' : 'Post BE'}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
            {fmtNum(beMember?.forceKN ?? 0, 1, isFa)} kN
          </div>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// 5. BEAM BENDING SIMULATOR — V(x), M(x), DEFLECTION & σ = My/I (f1_bending)
// =============================================================================

export const BeamBendingSimulator: React.FC<
  ExtraSimCommonProps & { preset: BeamBendingStagePreset; basePreset: BeamBendingStagePreset }
> = ({
  preset,
  basePreset,
  stageKey,
  isFa,
  isAutoAnimating,
  manualOverride,
  activeCueZone,
  onManualTakeover,
  onResumeAutoAnim,
}) => {
  const [pointP, setPointP] = useState(preset.pointLoadKN);
  const [loadPos, setLoadPos] = useState(preset.loadPosM);
  const [udlW, setUdlW] = useState(preset.udlKNm);
  const [heightMm, setHeightMm] = useState(preset.sectionHeightMm);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setPointP(basePreset.pointLoadKN);
    setLoadPos(basePreset.loadPosM);
    setUdlW(basePreset.udlKNm);
    setHeightMm(basePreset.sectionHeightMm);
    setTouched(false);
  }, [stageKey, basePreset]);

  useEffect(() => {
    if (!manualOverride) {
      setPointP(preset.pointLoadKN);
      setLoadPos(preset.loadPosM);
      setUdlW(preset.udlKNm);
      setHeightMm(preset.sectionHeightMm);
    }
  }, [preset, manualOverride]);

  const sim = useMemo(
    () => computeBeamBendingState(pointP, loadPos, udlW, heightMm),
    [pointP, loadPos, udlW, heightMm]
  );

  const handleManual = (fn: () => void) => {
    onManualTakeover();
    setTouched(true);
    fn();
  };

  // Stacked SVG coordinates: span 6m -> x ∈ [40, 330] (290px)
  const x0 = 40;
  const spanPx = 290;
  const toX = (xM: number) => x0 + (xM / sim.spanM) * spanPx;

  // 1) Beam elevation y=46; exaggerated deflection max 24px
  const beamY = 46;
  const maxDefScale = Math.max(1, sim.maxDeflectionMm);
  const deflPath = useMemo(
    () =>
      sim.samples
        .map((pt, i) => {
          const dy = Math.min(24, (pt.deflectionMm / maxDefScale) * Math.min(22, 4 + sim.maxDeflectionMm * 1.4));
          return `${i === 0 ? 'M' : 'L'} ${toX(pt.xM).toFixed(1)} ${(beamY + dy).toFixed(1)}`;
        })
        .join(' '),
    [sim.samples, maxDefScale, sim.maxDeflectionMm]
  );

  // 2) Shear V(x) centerline y=118, half-height 26px
  const vMidY = 118;
  const vScale = Math.max(10, sim.maxAbsShearKN);
  const shearPath = useMemo(() => {
    const pts = [`M ${toX(0).toFixed(1)} ${vMidY}`];
    for (const pt of sim.samples) {
      const y = vMidY - (pt.shearKN / vScale) * 24;
      pts.push(`L ${toX(pt.xM).toFixed(1)} ${y.toFixed(1)}`);
    }
    pts.push(`L ${toX(sim.spanM).toFixed(1)} ${vMidY} Z`);
    return pts.join(' ');
  }, [sim.samples, vScale, sim.spanM]);

  // 3) Moment M(x) baseline y=198, peak upward 44px
  const mBaseY = 198;
  const mScale = Math.max(10, sim.maxMomentKNm);
  const momentPath = useMemo(() => {
    const pts = [`M ${toX(0).toFixed(1)} ${mBaseY}`];
    for (const pt of sim.samples) {
      const y = mBaseY - (pt.momentKNm / mScale) * 42;
      pts.push(`L ${toX(pt.xM).toFixed(1)} ${y.toFixed(1)}`);
    }
    pts.push(`L ${toX(sim.spanM).toFixed(1)} ${mBaseY} Z`);
    return pts.join(' ');
  }, [sim.samples, mScale, sim.spanM]);

  const loadPxX = toX(sim.loadPosM);
  const mPeakX = toX(sim.maxMomentPosM);
  const mPeakY = mBaseY - (sim.maxMomentKNm / mScale) * 42;
  const highlightGraph = activeCueZone === 'simulator';
  const highlightReadout = activeCueZone === 'readout';

  return (
    <div className="space-y-3">
      <SimHeaderBar
        title={isFa ? 'شبیه‌ساز زندهٔ تیر ساده؛ برش V، لنگر M، خیز و تنش σ = My/I' : 'Live Simply Supported Beam: V(x), M(x), Deflection & σ = My/I'}
        isFa={isFa}
        isAutoAnimating={isAutoAnimating}
        manualOverride={manualOverride}
        touched={touched}
        onResumeAutoAnim={onResumeAutoAnim}
        onReset={() => {
          setPointP(basePreset.pointLoadKN);
          setLoadPos(basePreset.loadPosM);
          setUdlW(basePreset.udlKNm);
          setHeightMm(basePreset.sectionHeightMm);
          setTouched(false);
          onResumeAutoAnim();
        }}
      />

      {/* Stacked Engineering Diagrams SVG */}
      <div
        data-sim-part="graph"
        className={`rounded-xl border bg-slate-50/90 dark:bg-[#0B1519] p-2.5 transition-colors ${
          highlightGraph
            ? 'border-[#0066D6] ring-2 ring-[#0066D6]/25 dark:border-sky-400 dark:ring-sky-400/25'
            : 'border-slate-200/90 dark:border-slate-700/80'
        }`}
      >
        <svg
          viewBox="0 0 360 220"
          className="w-full h-auto max-h-[260px] block select-none"
          role="img"
          aria-label={
            isFa
              ? `تیر ۶ متری با بار متمرکز ${sim.pointLoadKN} کیلونیوتن، بار گسترده ${sim.udlKNm}، بیشینه لنگر ${sim.maxMomentKNm.toFixed(1)}`
              : `6m simply supported beam with P=${sim.pointLoadKN} kN, w=${sim.udlKNm} kN/m, Mmax=${sim.maxMomentKNm.toFixed(1)} kN·m`
          }
        >
          {/* 1. UDL w arrows */}
          {sim.udlKNm > 0 && (
            <g opacity="0.82">
              <line x1={x0} y1={24} x2={x0 + spanPx} y2={24} stroke="#0D9488" strokeWidth="1.8" />
              {[0, 1, 2, 3, 4, 5, 6].map((i) => {
                const ux = x0 + (i / 6) * spanPx;
                return (
                  <g key={i}>
                    <line x1={ux} y1={24} x2={ux} y2={41} stroke="#0D9488" strokeWidth="1.4" />
                    <polygon points={`${ux - 2.5},38 ${ux + 2.5},38 ${ux},43`} fill="#0D9488" />
                  </g>
                );
              })}
              <text x={x0 + spanPx} y={19} textAnchor="end" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">
                w={sim.udlKNm} kN/m
              </text>
            </g>
          )}

          {/* Point Load P arrow */}
          {sim.pointLoadKN > 0 && (
            <g>
              <line x1={loadPxX} y1={10} x2={loadPxX} y2={41} stroke="#DC2626" strokeWidth="2.8" />
              <polygon points={`${loadPxX - 4.5},36 ${loadPxX + 4.5},36 ${loadPxX},44`} fill="#DC2626" />
              <text x={Math.min(312, Math.max(58, loadPxX + 8))} y={18} className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-bold">
                P={sim.pointLoadKN}kN
              </text>
            </g>
          )}

          {/* Beam bar + deflected elastic curve */}
          <line x1={x0} y1={beamY} x2={x0 + spanPx} y2={beamY} stroke="#1E3A5F" className="dark:stroke-slate-300" strokeWidth="4.5" strokeLinecap="round" />
          <path d={deflPath} fill="none" stroke="#0066D6" strokeWidth="2" strokeDasharray="4 3" />

          {/* Supports + Reactions */}
          <polygon points={`${x0},${beamY + 3} ${x0 - 6},${beamY + 13} ${x0 + 6},${beamY + 13}`} className="fill-slate-400 dark:fill-slate-600" />
          <circle cx={x0 + spanPx} cy={beamY + 8} r={4.5} className="fill-slate-400 dark:fill-slate-600" />
          <text x={x0} y={beamY + 24} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-mono font-bold">
            RA={sim.reactionAKN.toFixed(1)}
          </text>
          <text x={x0 + spanPx} y={beamY + 24} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-mono font-bold">
            RB={sim.reactionBKN.toFixed(1)}
          </text>

          {/* 2. Shear Force Diagram V(x) */}
          <text x={8} y={vMidY + 3} className="fill-[#0066D6] dark:fill-sky-400 text-[9.5px] font-extrabold">V(x)</text>
          <line x1={x0} y1={vMidY} x2={x0 + spanPx} y2={vMidY} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1" />
          <path d={shearPath} fill="#0066D6" fillOpacity="0.2" stroke="#0066D6" strokeWidth="1.8" />
          <text x={x0 + 4} y={vMidY - 14} className="fill-[#0066D6] dark:fill-sky-300 text-[8.5px] font-mono font-bold">
            +{sim.reactionAKN.toFixed(1)}
          </text>
          <text x={x0 + spanPx - 4} y={vMidY + 22} textAnchor="end" className="fill-[#0066D6] dark:fill-sky-300 text-[8.5px] font-mono font-bold">
            −{sim.reactionBKN.toFixed(1)}
          </text>

          {/* 3. Bending Moment Diagram M(x) */}
          <text x={8} y={mBaseY - 14} className="fill-orange-600 dark:fill-orange-400 text-[9.5px] font-extrabold">M(x)</text>
          <line x1={x0} y1={mBaseY} x2={x0 + spanPx} y2={mBaseY} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.2" />
          <path d={momentPath} fill="#EA580C" fillOpacity="0.22" stroke="#EA580C" strokeWidth="2" />
          <circle cx={mPeakX} cy={mPeakY} r={4} fill="#EA580C" stroke="#FFFFFF" strokeWidth="1.4" />
          <text x={Math.min(315, Math.max(85, mPeakX))} y={Math.max(154, mPeakY - 6)} textAnchor="middle" className="fill-orange-700 dark:fill-orange-300 text-[9px] font-mono font-bold">
            Mmax = {sim.maxMomentKNm.toFixed(1)} kN·m
          </text>
          <text x={x0} y={213} className="fill-slate-500 dark:fill-slate-400 text-[8.5px] font-mono">0 m</text>
          <text x={x0 + spanPx / 2} y={213} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8.5px] font-mono">3 m</text>
          <text x={x0 + spanPx} y={213} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[8.5px] font-mono">6 m</text>
        </svg>
      </div>

      {/* Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <label className="block space-y-1 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-2.5">
          <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'بار متمرکز P و محل a' : 'Point load P & pos a'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums text-rose-600 dark:text-rose-400">
              {fmtNum(sim.pointLoadKN, 0, isFa)} kN @ {fmtNum(sim.loadPosM, 1, isFa)}m
            </bdi>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="range"
              min={0}
              max={60}
              step={2}
              value={pointP}
              aria-label={isFa ? 'تنظیم بزرگی بار متمرکز P بر حسب کیلونیوتن' : 'Adjust point load P'}
              onChange={(e) => handleManual(() => setPointP(Number(e.target.value)))}
              className="w-full accent-rose-600 cursor-pointer"
            />
            <input
              type="range"
              min={1.0}
              max={5.0}
              step={0.1}
              value={loadPos}
              aria-label={isFa ? 'تنظیم موقعیت بار متمرکز a روی تیر' : 'Adjust point load position a'}
              onChange={(e) => handleManual(() => setLoadPos(Number(e.target.value)))}
              className="w-full accent-rose-600 cursor-pointer"
            />
          </div>
        </label>

        <label className="block space-y-1 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-2.5">
          <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'بار گسترده w و ارتفاع h' : 'UDL w & depth h'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums text-teal-700 dark:text-teal-400">
              {fmtNum(sim.udlKNm, 0, isFa)} kN/m · {fmtNum(sim.sectionHeightMm, 0, isFa)}mm
            </bdi>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="range"
              min={0}
              max={20}
              step={1}
              value={udlW}
              aria-label={isFa ? 'تنظیم بار گسترده w بر حسب کیلونیوتن بر متر' : 'Adjust uniform distributed load w'}
              onChange={(e) => handleManual(() => setUdlW(Number(e.target.value)))}
              className="w-full accent-teal-600 cursor-pointer"
            />
            <input
              type="range"
              min={160}
              max={480}
              step={10}
              value={heightMm}
              aria-label={isFa ? 'تنظیم ارتفاع مقطع تیر h بر حسب میلی‌متر' : 'Adjust beam section height h'}
              onChange={(e) => handleManual(() => setHeightMm(Number(e.target.value)))}
              className="w-full accent-[#0066D6] cursor-pointer"
            />
          </div>
        </label>
      </div>

      {/* Live Telemetry: Mmax, σ = My/I, Deflection δmax */}
      <div
        data-sim-part="readout"
        className={`grid grid-cols-3 gap-2 text-center rounded-xl transition-colors ${
          highlightReadout ? 'ring-2 ring-[#0066D6]/35 p-1' : ''
        }`}
      >
        <div className="rounded-xl bg-orange-50/90 dark:bg-orange-950/35 px-2 py-2">
          <div className="text-[11px] font-medium text-orange-900 dark:text-orange-300">{isFa ? 'بیشینه لنگر Mmax' : 'Max Moment'}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-orange-800 dark:text-orange-200 mt-0.5">
            {fmtNum(sim.maxMomentKNm, 1, isFa)} kN·m
          </div>
        </div>
        <div className="rounded-xl bg-sky-50/90 dark:bg-sky-950/35 px-2 py-2">
          <div className="text-[11px] font-medium text-sky-900 dark:text-sky-300">{isFa ? 'تنش σ = My/I' : 'Stress σ=My/I'}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-[#0066D6] dark:text-sky-300 mt-0.5">
            {fmtNum(sim.maxBendingStressMPa, 1, isFa)} MPa
          </div>
        </div>
        <div className="rounded-xl bg-slate-100/90 dark:bg-slate-800/70 px-2 py-2">
          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{isFa ? 'بیشینه خیز δmax' : 'Max Defl. δ'}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
            {fmtNum(sim.maxDeflectionMm, 2, isFa)} mm
          </div>
        </div>
      </div>
    </div>
  );
};
