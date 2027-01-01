import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Play, RotateCcw } from 'lucide-react';
import {
  computeBeamBendingState,
  computeForceEquilibrium2DState,
  computeIntegralRiemannState,
  computeLimitContinuityState,
  computeTrussJointsState,
  evaluateLimitFunction,
  integralLoadFn,
  type BeamBendingStagePreset,
  type BeamLoadType,
  type ForceEquilibrium2DStagePreset,
  type IntegralLoadType,
  type IntegralRiemannStagePreset,
  type LimitContinuityStagePreset,
  type LimitMode,
  type RiemannRule,
  type StageCueZone,
  type TrussJointsStagePreset,
  type TrussLoadCase,
} from '../../lib/presentation/auto_presentation';

export interface ExtraSimulatorCommonProps {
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

function fmtInt(value: number, isFa = true): string {
  const raw = String(Math.round(value));
  return isFa ? raw.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]).replace('-', '−') : raw;
}

const SimMotionStatusRow: React.FC<{
  isFa: boolean;
  isAutoAnimating: boolean;
  manualOverride: boolean;
  touched: boolean;
  onResumeAutoAnim: () => void;
  onReset: () => void;
}> = ({ isFa, isAutoAnimating, manualOverride, touched, onResumeAutoAnim, onReset }) => (
  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
    <span className="font-semibold text-slate-600 dark:text-slate-300">
      {isAutoAnimating && !manualOverride
        ? isFa
          ? 'حرکت خودکار همگام با روایت فعال است'
          : 'Auto-animating synced with narration'
        : manualOverride
          ? isFa
            ? 'کنترل دستی فعال (لغزنده‌ها را آزادانه تغییر دهید)'
            : 'Manual exploration active'
          : isFa
            ? 'لغزنده‌ها را برای آزمایش زنده حرکت دهید'
            : 'Drag sliders to explore live'}
    </span>
    <div className="flex items-center gap-1.5">
      {manualOverride && (
        <button
          type="button"
          onClick={onResumeAutoAnim}
          className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#0066D6] hover:bg-[#0055B3] text-white font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
        >
          <Play className="w-3 h-3" aria-hidden="true" />
          {isFa ? 'ادامهٔ حرکت خودکار' : 'Resume auto'}
        </button>
      )}
      {(touched || manualOverride) && (
        <button
          type="button"
          onClick={onReset}
          className="min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" />
          {isFa ? 'بازنشانی' : 'Reset'}
        </button>
      )}
    </div>
  </div>
);

// =============================================================================
// 1. LIMITS & CONTINUITY SIMULATOR (f12_b1)
// Manifest controls: simType, x (-4..4), c (-2..2), gap (0..3), epsilon (0.2..1.5), pwK (0..5)
// =============================================================================

export const LimitContinuitySimulator: React.FC<
  ExtraSimulatorCommonProps & {
    preset: LimitContinuityStagePreset;
    basePreset: LimitContinuityStagePreset;
  }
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
  const [mode, setMode] = useState<LimitMode>(preset.mode);
  const [xVal, setXVal] = useState(preset.xApproach);
  const [targetC, setTargetC] = useState(preset.targetC);
  const [gap, setGap] = useState(preset.gap);
  const [epsilon, setEpsilon] = useState(preset.epsilon);
  const [pwK, setPwK] = useState(preset.pwK);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setMode(basePreset.mode);
    setXVal(basePreset.xApproach);
    setTargetC(basePreset.targetC);
    setGap(basePreset.gap);
    setEpsilon(basePreset.epsilon);
    setPwK(basePreset.pwK);
    setTouched(false);
  }, [stageKey, basePreset]);

  useEffect(() => {
    if (!manualOverride) {
      setMode(preset.mode);
      setXVal(preset.xApproach);
      setTargetC(preset.targetC);
      setGap(preset.gap);
      setEpsilon(preset.epsilon);
      setPwK(preset.pwK);
    }
  }, [preset, manualOverride]);

  const sim = useMemo(
    () => computeLimitContinuityState(xVal, mode, epsilon, targetC, gap, pwK),
    [xVal, mode, epsilon, targetC, gap, pwK]
  );

  const xMin = -4.2;
  const xMax = 4.2;
  const yMin = -1.5;
  const yMax = 5.5;
  const toSvgX = (x: number) => 42 + ((x - xMin) / (xMax - xMin)) * 316;
  const toSvgY = (y: number) => 200 - ((y - yMin) / (yMax - yMin)) * 176;

  const buildBranch = (startX: number, endX: number) => {
    const pts: string[] = [];
    const steps = 42;
    for (let i = 0; i <= steps; i += 1) {
      const xv = startX + ((endX - startX) * i) / steps;
      const yv = evaluateLimitFunction(xv, mode, sim.targetC, sim.gap);
      if (yv === null || yv > yMax + 0.3 || yv < yMin - 0.3) continue;
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${toSvgX(xv).toFixed(1)} ${toSvgY(yv).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const leftCurve = buildBranch(-4.0, sim.targetC - 0.04);
  const rightCurve = buildBranch(sim.targetC + 0.04, 4.0);
  const cPx = toSvgX(sim.targetC);
  const xPx = toSvgX(sim.x);
  const fxClamped = sim.fx !== null ? Math.max(yMin, Math.min(yMax, sim.fx)) : null;
  const fxPy = fxClamped !== null ? toSvgY(fxClamped) : null;

  const modeLabels: Array<{ id: LimitMode; fa: string; en: string }> = [
    { id: 'continuous', fa: 'پیوسته', en: 'Continuous' },
    { id: 'removable', fa: 'حفره رفع‌شدنی', en: 'Removable' },
    { id: 'jump', fa: 'پرش', en: 'Jump' },
    { id: 'infinite', fa: 'بی‌نهایت', en: 'Infinite' },
  ];

  const handleReset = () => {
    setMode(basePreset.mode);
    setXVal(basePreset.xApproach);
    setTargetC(basePreset.targetC);
    setGap(basePreset.gap);
    setEpsilon(basePreset.epsilon);
    setPwK(basePreset.pwK);
    setTouched(false);
    onResumeAutoAnim();
  };

  return (
    <div className="space-y-3" data-sim-kind="limit_continuity">
      <div
        className={`rounded-xl border transition-colors ${
          activeCueZone === 'simulator'
            ? 'border-[#0066D6] dark:border-sky-400 ring-2 ring-[#0066D6]/25'
            : 'border-slate-200/85 dark:border-slate-700/80'
        } bg-slate-50/90 dark:bg-[#0B1418] p-2.5 sm:p-3`}
      >
        <svg
          viewBox="0 0 380 226"
          className="w-full h-auto max-h-[245px]"
          role="img"
          aria-label={isFa ? 'نمودار تعاملی حد و پیوستگی' : 'Interactive limit and continuity graph'}
        >
          {/* Axes & grid */}
          {[-4, -2, 0, 2, 4].map((gx) => (
            <g key={`gx-${gx}`}>
              <line
                x1={toSvgX(gx)}
                y1={20}
                x2={toSvgX(gx)}
                y2={200}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeWidth="1"
              />
              <text
                x={toSvgX(gx)}
                y={214}
                textAnchor="middle"
                className="fill-slate-500 dark:fill-slate-400 text-[9px]"
              >
                {gx}
              </text>
            </g>
          ))}
          <line
            x1={42}
            y1={toSvgY(0)}
            x2={358}
            y2={toSvgY(0)}
            stroke="currentColor"
            className="text-slate-400 dark:text-slate-600"
            strokeWidth="1.2"
          />

          {/* Epsilon tolerance band when limit exists */}
          {sim.limitValue !== null && (
            <rect
              x={42}
              y={toSvgY(Math.min(yMax, sim.limitValue + sim.epsilon))}
              width={316}
              height={Math.max(
                4,
                toSvgY(Math.max(yMin, sim.limitValue - sim.epsilon)) -
                  toSvgY(Math.min(yMax, sim.limitValue + sim.epsilon))
              )}
              fill="#0EA5E9"
              fillOpacity={0.14}
            />
          )}

          {/* Delta vertical corridor */}
          {sim.delta !== null && (
            <rect
              x={toSvgX(Math.max(xMin, sim.targetC - sim.delta))}
              y={20}
              width={Math.max(
                4,
                toSvgX(Math.min(xMax, sim.targetC + sim.delta)) -
                  toSvgX(Math.max(xMin, sim.targetC - sim.delta))
              )}
              height={180}
              fill="#10B981"
              fillOpacity={0.11}
            />
          )}

          {/* Target x = c dashed line */}
          <line
            x1={cPx}
            y1={20}
            x2={cPx}
            y2={200}
            stroke={mode === 'infinite' ? '#DC2626' : '#0284C7'}
            strokeWidth="1.6"
            strokeDasharray="4 4"
          />
          <text
            x={cPx}
            y={14}
            textAnchor="middle"
            className="fill-[#0066D6] dark:fill-sky-400 text-[10px] font-bold"
          >
            c = {sim.targetC.toFixed(1)}
          </text>

          {/* Function branches */}
          <path d={leftCurve} fill="none" stroke="#0066D6" strokeWidth="2.8" strokeLinecap="round" />
          <path d={rightCurve} fill="none" stroke="#D97706" strokeWidth="2.8" strokeLinecap="round" />

          {/* Discontinuity markers at x = c */}
          {mode === 'continuous' && sim.fc !== null && (
            <circle cx={cPx} cy={toSvgY(sim.fc)} r="5.5" fill="#10B981" stroke="#fff" strokeWidth="1.6" />
          )}
          {mode === 'removable' && (
            <>
              <circle cx={cPx} cy={toSvgY(2.0)} r="5.5" fill="#fff" stroke="#0066D6" strokeWidth="2.2" />
              {sim.fc !== null && (
                <circle
                  cx={cPx}
                  cy={toSvgY(Math.max(yMin, Math.min(yMax, sim.fc)))}
                  r="5"
                  fill="#DC2626"
                  stroke="#fff"
                  strokeWidth="1.5"
                />
              )}
            </>
          )}
          {mode === 'jump' && (
            <>
              <circle cx={cPx} cy={toSvgY(1.5)} r="5" fill="#fff" stroke="#0066D6" strokeWidth="2.2" />
              <circle
                cx={cPx}
                cy={toSvgY(Math.min(yMax, 1.5 + sim.gap))}
                r="5"
                fill="#D97706"
                stroke="#fff"
                strokeWidth="1.5"
              />
            </>
          )}

          {/* Moving test point (x, f(x)) */}
          {fxPy !== null && (
            <>
              <line
                x1={xPx}
                y1={toSvgY(0)}
                x2={xPx}
                y2={fxPy}
                stroke="#0F766E"
                strokeWidth="1.4"
                strokeDasharray="3 3"
              />
              <circle cx={xPx} cy={fxPy} r="6" fill="#0F766E" stroke="#fff" strokeWidth="2" />
            </>
          )}
        </svg>
      </div>

      {/* Function type selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5" role="group" aria-label={isFa ? 'نوع تابع' : 'Function type'}>
        {modeLabels.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onManualTakeover();
              setTouched(true);
              setMode(item.id);
            }}
            className={`min-h-[38px] px-2 py-1.5 rounded-xl border text-[11px] font-bold transition-colors cursor-pointer ${
              mode === item.id
                ? 'bg-[#0066D6] text-white border-[#0066D6]'
                : 'bg-slate-50 dark:bg-[#0D161A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
            }`}
          >
            {isFa ? item.fa : item.en}
          </button>
        ))}
      </div>

      {/* Manifest Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <label className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0D161A] p-2.5 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {isFa ? 'نقطه آزمایشی x' : 'Test point x'}
            </span>
            <span className="font-mono tabular-nums font-bold text-[#0066D6] dark:text-sky-400">
              {fmtNum(sim.x, 2, isFa)}
            </span>
          </div>
          <input
            type="range"
            min={-4}
            max={4}
            step={0.05}
            value={xVal}
            aria-label={isFa ? 'مکان نقطه آزمایشی x' : 'Test point x'}
            onChange={(e) => {
              onManualTakeover();
              setTouched(true);
              setXVal(Number(e.target.value));
            }}
            className="w-full accent-[#0066D6] cursor-pointer"
          />
        </label>

        <label className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0D161A] p-2.5 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {isFa ? 'نقطه هدف c' : 'Target c'}
            </span>
            <span className="font-mono tabular-nums font-bold text-[#0066D6] dark:text-sky-400">
              {fmtNum(sim.targetC, 1, isFa)}
            </span>
          </div>
          <input
            type="range"
            min={-2}
            max={2}
            step={0.5}
            value={targetC}
            aria-label={isFa ? 'نقطه هدف c' : 'Target c'}
            onChange={(e) => {
              onManualTakeover();
              setTouched(true);
              setTargetC(Number(e.target.value));
            }}
            className="w-full accent-[#0066D6] cursor-pointer"
          />
        </label>

        <label className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0D161A] p-2.5 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {isFa ? 'اندازه شکاف / پرش' : 'Gap / jump size'}
            </span>
            <span className="font-mono tabular-nums font-bold text-amber-600 dark:text-amber-400">
              {fmtNum(sim.gap, 1, isFa)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={3}
            step={0.5}
            value={gap}
            aria-label={isFa ? 'اندازه شکاف یا پرش' : 'Gap or jump size'}
            onChange={(e) => {
              onManualTakeover();
              setTouched(true);
              setGap(Number(e.target.value));
            }}
            className="w-full accent-amber-600 cursor-pointer"
          />
        </label>

        <label className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0D161A] p-2.5 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {isFa ? 'رواداری ε' : 'Tolerance ε'}
            </span>
            <span className="font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
              {fmtNum(sim.epsilon, 1, isFa)}
            </span>
          </div>
          <input
            type="range"
            min={0.2}
            max={1.5}
            step={0.1}
            value={epsilon}
            aria-label={isFa ? 'رواداری اپسیلون' : 'Epsilon tolerance'}
            onChange={(e) => {
              onManualTakeover();
              setTouched(true);
              setEpsilon(Number(e.target.value));
            }}
            className="w-full accent-emerald-600 cursor-pointer"
          />
        </label>
      </div>

      {/* Stage 6 piecewise k slider (2x+1 vs x^2-k at x=3m) */}
      <label className="block rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0D161A] p-2.5 space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            {isFa ? 'پارامتر پی دوتکه k (قفل شدن درز x=3 در k=2)' : 'Piecewise seam parameter k (locks at k = 2)'}
          </span>
          <span className="font-mono tabular-nums font-bold text-[#0066D6] dark:text-sky-400">
            k = {fmtNum(sim.pwK, 1, isFa)} · {isFa ? `راست = ${fmtNum(sim.piecewiseRightAt3, 1, true)} (چپ = ۷)` : `R=${sim.piecewiseRightAt3.toFixed(1)} vs L=7`}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={5}
          step={0.5}
          value={pwK}
          aria-label={isFa ? 'مقدار پارامتر k' : 'Piecewise parameter k'}
          onChange={(e) => {
            onManualTakeover();
            setTouched(true);
            setPwK(Number(e.target.value));
          }}
          className="w-full accent-[#0066D6] cursor-pointer"
        />
      </label>

      {/* Live readouts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0D161A] p-2">
          <div className="text-[10px] text-slate-500 dark:text-slate-400">{isFa ? 'حد چپ (c⁻)' : 'Left lim'}</div>
          <div className="font-mono tabular-nums font-bold text-[#0066D6] dark:text-sky-400">
            {sim.leftLimit !== null ? fmtNum(sim.leftLimit, 2, isFa) : '+∞'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0D161A] p-2">
          <div className="text-[10px] text-slate-500 dark:text-slate-400">{isFa ? 'حد راست (c⁺)' : 'Right lim'}</div>
          <div className="font-mono tabular-nums font-bold text-amber-600 dark:text-amber-400">
            {sim.rightLimit !== null ? fmtNum(sim.rightLimit, 2, isFa) : '+∞'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0D161A] p-2">
          <div className="text-[10px] text-slate-500 dark:text-slate-400">{isFa ? 'مقدار f(c)' : 'Value f(c)'}</div>
          <div className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
            {sim.fc !== null ? fmtNum(sim.fc, 2, isFa) : isFa ? 'تعریف‌نشده' : 'Undefined'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0D161A] p-2">
          <div className="text-[10px] text-slate-500 dark:text-slate-400">{isFa ? 'حکم پیوستگی' : 'Verdict'}</div>
          <div
            className={`font-bold flex items-center gap-1 ${
              sim.isContinuousAtC ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {sim.isContinuousAtC ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{sim.isContinuousAtC ? (isFa ? 'پیوسته' : 'Continuous') : isFa ? 'ناپیوسته' : 'Discontinuous'}</span>
          </div>
        </div>
      </div>

      <SimMotionStatusRow
        isFa={isFa}
        isAutoAnimating={isAutoAnimating}
        manualOverride={manualOverride}
        touched={touched}
        onResumeAutoAnim={onResumeAutoAnim}
        onReset={handleReset}
      />
    </div>
  );
};

// =============================================================================
// 2. DEFINITE INTEGRAL & RIEMANN SUMS SIMULATOR (f12_b5)
// Manifest controls: loadType (linear|parabolic|sinusoidal), n (2..60), b (0.4..4.0), rule (left|midpoint|right)
// =============================================================================

export const IntegralRiemannSimulator: React.FC<
  ExtraSimulatorCommonProps & {
    preset: IntegralRiemannStagePreset;
    basePreset: IntegralRiemannStagePreset;
  }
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
  const [loadType, setLoadType] = useState<IntegralLoadType>(preset.loadType);
  const [upperB, setUpperB] = useState(preset.upperB);
  const [nVal, setNVal] = useState(preset.subdivisionsN);
  const [rule, setRule] = useState<RiemannRule>(preset.rule);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setLoadType(basePreset.loadType);
    setUpperB(basePreset.upperB);
    setNVal(basePreset.subdivisionsN);
    setRule(basePreset.rule);
    setTouched(false);
  }, [stageKey, basePreset]);

  useEffect(() => {
    if (!manualOverride) {
      setLoadType(preset.loadType);
      setUpperB(preset.upperB);
      setNVal(preset.subdivisionsN);
      setRule(preset.rule);
    }
  }, [preset, manualOverride]);

  const sim = useMemo(
    () => computeIntegralRiemannState(upperB, nVal, rule, loadType),
    [upperB, nVal, rule, loadType]
  );

  const maxY = loadType === 'parabolic' ? 35 : loadType === 'linear' ? 22 : 16;
  const toSvgX = (x: number) => 44 + (x / 4.2) * 314;
  const toSvgY = (y: number) => 196 - (y / maxY) * 168;

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 48; i += 1) {
      const x = (i / 48) * 4.0;
      const y = integralLoadFn(x, loadType);
      pts.push(`${i === 0 ? 'M' : 'L'} ${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [loadType, maxY]);

  const centroidPx = toSvgX(sim.centroidXM);

  const handleReset = () => {
    setLoadType(basePreset.loadType);
    setUpperB(basePreset.upperB);
    setNVal(basePreset.subdivisionsN);
    setRule(basePreset.rule);
    setTouched(false);
    onResumeAutoAnim();
  };

  return (
    <div className="space-y-3" data-sim-kind="integral_riemann">
      <div
        className={`rounded-xl border transition-colors ${
          activeCueZone === 'simulator'
            ? 'border-[#0066D6] dark:border-sky-400 ring-2 ring-[#0066D6]/25'
            : 'border-slate-200/85 dark:border-slate-700/80'
        } bg-slate-50/90 dark:bg-[#0B1418] p-2.5 sm:p-3`}
      >
        <svg
          viewBox="0 0 380 222"
          className="w-full h-auto max-h-[240px]"
          role="img"
          aria-label={isFa ? 'نمودار مجموع ریمان و بار گسترده' : 'Riemann sum and distributed load graph'}
        >
          {/* Baseline */}
          <line x1={44} y1={196} x2={360} y2={196} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.4" />
          <line x1={44} y1={22} x2={44} y2={196} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.4" />

          {/* Riemann rectangles */}
          {sim.rectangles.map((r, idx) => {
            const rx = toSvgX(r.x0);
            const rw = Math.max(1, toSvgX(r.x1) - rx);
            const ry = toSvgY(r.height);
            const rh = Math.max(0, 196 - ry);
            return (
              <rect
                key={`rect-${idx}`}
                x={rx}
                y={ry}
                width={rw}
                height={rh}
                fill="#0066D6"
                fillOpacity={0.22}
                stroke="#0066D6"
                strokeWidth={sim.subdivisionsN > 28 ? 0.45 : 0.9}
              />
            );
          })}

          {/* Smooth load curve w(x) */}
          <path d={curvePath} fill="none" stroke="#173B59" className="dark:stroke-sky-300" strokeWidth="2.6" />

          {/* Upper bound b marker */}
          <line
            x1={toSvgX(sim.upperB)}
            y1={24}
            x2={toSvgX(sim.upperB)}
            y2={196}
            stroke="#D97706"
            strokeWidth="1.8"
            strokeDasharray="4 3"
          />

          {/* Resultant centroid x̄ arrow */}
          <line x1={centroidPx} y1={28} x2={centroidPx} y2={196} stroke="#DC2626" strokeWidth="1.8" />
          <circle cx={centroidPx} cy={196} r="4.5" fill="#DC2626" />
          <text x={centroidPx} y={20} textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[10px] font-bold">
            x̄ = {sim.centroidXM.toFixed(2)}m
          </text>

          {[0, 1, 2, 3, 4].map((x) => (
            <text key={x} x={toSvgX(x)} y={212} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9px]">
              {x}m
            </text>
          ))}
        </svg>
      </div>

      {/* Load profile selector & Riemann rule selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <label className="space-y-1 text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-200 block text-start">
            {isFa ? 'نوع بارگذاری w(x)' : 'Distributed load w(x)'}
          </span>
          <select
            value={loadType}
            aria-label={isFa ? 'نوع بارگذاری' : 'Load profile'}
            onChange={(e) => {
              onManualTakeover();
              setTouched(true);
              setLoadType(e.target.value as IntegralLoadType);
            }}
            className="w-full min-h-[40px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] text-slate-800 dark:text-slate-100 text-xs font-semibold cursor-pointer"
          >
            <option value="linear">{isFa ? 'بار خطی مثلثی: w(x) = 5x' : 'Linear: w(x) = 5x'}</option>
            <option value="parabolic">{isFa ? 'بار سهمی: w(x) = 2x²' : 'Parabolic: w(x) = 2x²'}</option>
            <option value="sinusoidal">{isFa ? 'سینوسی: w(x) = 8 + 6sin(πx/4)' : 'Sinusoidal: 8 + 6sin(πx/4)'}</option>
          </select>
        </label>

        <div className="space-y-1 text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-200 block text-start">
            {isFa ? 'روش تقریب ریمان' : 'Riemann method'}
          </span>
          <div className="grid grid-cols-3 gap-1">
            {(['left', 'midpoint', 'right'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  onManualTakeover();
                  setTouched(true);
                  setRule(r);
                }}
                className={`min-h-[40px] px-2 rounded-xl border text-[11px] font-bold transition-colors cursor-pointer ${
                  rule === r
                    ? 'bg-[#0066D6] text-white border-[#0066D6]'
                    : 'bg-slate-50 dark:bg-[#0D161A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {r === 'left' ? (isFa ? 'چپ' : 'Left') : r === 'midpoint' ? (isFa ? 'میانی' : 'Mid') : isFa ? 'راست' : 'Right'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Sliders: n (2..60) and b (0.4..4.0) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <label className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0D161A] p-2.5 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {isFa ? 'تعداد مستطیل‌ها (n)' : 'Rectangles (n)'}
            </span>
            <span className="font-mono tabular-nums font-bold text-[#0066D6] dark:text-sky-400">
              {fmtInt(sim.subdivisionsN, isFa)}
            </span>
          </div>
          <input
            type="range"
            min={2}
            max={60}
            step={1}
            value={nVal}
            aria-label={isFa ? 'تعداد مستطیل‌ها' : 'Number of rectangles'}
            onChange={(e) => {
              onManualTakeover();
              setTouched(true);
              setNVal(Number(e.target.value));
            }}
            className="w-full accent-[#0066D6] cursor-pointer"
          />
        </label>

        <label className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0D161A] p-2.5 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {isFa ? 'حد بالای بازه b (m)' : 'Upper bound b (m)'}
            </span>
            <span className="font-mono tabular-nums font-bold text-amber-600 dark:text-amber-400">
              {fmtNum(sim.upperB, 1, isFa)} m
            </span>
          </div>
          <input
            type="range"
            min={0.4}
            max={4.0}
            step={0.2}
            value={upperB}
            aria-label={isFa ? 'حد بالای بازه' : 'Upper bound b'}
            onChange={(e) => {
              onManualTakeover();
              setTouched(true);
              setUpperB(Number(e.target.value));
            }}
            className="w-full accent-amber-600 cursor-pointer"
          />
        </label>
      </div>

      {/* Readouts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0D161A] p-2">
          <div className="text-[10px] text-slate-500 dark:text-slate-400">{isFa ? 'مجموع ریمان' : 'Riemann sum'}</div>
          <div className="font-mono tabular-nums font-bold text-[#0066D6] dark:text-sky-400">
            {fmtNum(sim.riemannSum, 2, isFa)} kN
          </div>
        </div>
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0D161A] p-2">
          <div className="text-[10px] text-slate-500 dark:text-slate-400">{isFa ? 'انتگرال دقیق' : 'Exact integral'}</div>
          <div className="font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
            {fmtNum(sim.exactIntegral, 2, isFa)} kN
          </div>
        </div>
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0D161A] p-2">
          <div className="text-[10px] text-slate-500 dark:text-slate-400">{isFa ? 'خطای عددی' : 'Error'}</div>
          <div className="font-mono tabular-nums font-bold text-amber-600 dark:text-amber-400">
            {fmtNum(sim.relativeErrorPct, 2, isFa)}٪
          </div>
        </div>
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0D161A] p-2">
          <div className="text-[10px] text-slate-500 dark:text-slate-400">{isFa ? 'مرکز جرم x̄' : 'Centroid x̄'}</div>
          <div className="font-mono tabular-nums font-bold text-rose-600 dark:text-rose-400">
            {fmtNum(sim.centroidXM, 2, isFa)} m
          </div>
        </div>
      </div>

      <SimMotionStatusRow
        isFa={isFa}
        isAutoAnimating={isAutoAnimating}
        manualOverride={manualOverride}
        touched={touched}
        onResumeAutoAnim={onResumeAutoAnim}
        onReset={handleReset}
      />
    </div>
  );
};

// =============================================================================
// 3. 2D FORCE EQUILIBRIUM SIMULATOR (f1_equilibrium — 6m beam)
// Manifest controls: P (10..120), θ (0..90), x (0.5..5.5), H (-60..60), manual Ax/Ay/By
// =============================================================================

export const ForceEquilibrium2DSimulator: React.FC<
  ExtraSimulatorCommonProps & {
    preset: ForceEquilibrium2DStagePreset;
    basePreset: ForceEquilibrium2DStagePreset;
  }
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
  const [theta, setTheta] = useState(preset.angleDeg);
  const [posX, setPosX] = useState(preset.loadPosM);
  const [horizH, setHorizH] = useState(preset.horizHKN);
  const [manualCheck, setManualCheck] = useState(preset.manualCheck);
  const [manAx, setManAx] = useState(preset.haKN);
  const [manAy, setManAy] = useState(preset.vaKN);
  const [manBy, setManBy] = useState(preset.vbKN);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setF1(basePreset.force1KN);
    setTheta(basePreset.angleDeg);
    setPosX(basePreset.loadPosM);
    setHorizH(basePreset.horizHKN);
    setManualCheck(basePreset.manualCheck);
    setManAx(basePreset.haKN);
    setManAy(basePreset.vaKN);
    setManBy(basePreset.vbKN);
    setTouched(false);
  }, [stageKey, basePreset]);

  useEffect(() => {
    if (!manualOverride) {
      setF1(preset.force1KN);
      setTheta(preset.angleDeg);
      setPosX(preset.loadPosM);
      setHorizH(preset.horizHKN);
      setManualCheck(preset.manualCheck);
      setManAx(preset.haKN);
      setManAy(preset.vaKN);
      setManBy(preset.vbKN);
    }
  }, [preset, manualOverride]);

  const sim = useMemo(
    () => computeForceEquilibrium2DState(f1, theta, posX, horizH, manualCheck, manAx, manAy, manBy),
    [f1, theta, posX, horizH, manualCheck, manAx, manAy, manBy]
  );

  const beamX0 = 56;
  const beamX1 = 332;
  const beamY = 128;
  const loadPx = beamX0 + (sim.loadPosM / sim.spanM) * (beamX1 - beamX0);
  const rad = (sim.angleDeg * Math.PI) / 180;
  const vecLen = 48 + (sim.force1KN / 120) * 32;
  const tailX = loadPx - vecLen * Math.cos(rad);
  const tailY = beamY - vecLen * Math.sin(rad);

  const handleReset = () => {
    setF1(basePreset.force1KN);
    setTheta(basePreset.angleDeg);
    setPosX(basePreset.loadPosM);
    setHorizH(basePreset.horizHKN);
    setManualCheck(basePreset.manualCheck);
    setManAx(basePreset.haKN);
    setManAy(basePreset.vaKN);
    setManBy(basePreset.vbKN);
    setTouched(false);
    onResumeAutoAnim();
  };

  return (
    <div className="space-y-3" data-sim-kind="force_equilibrium_2d">
      <div
        className={`rounded-xl border transition-colors ${
          activeCueZone === 'simulator'
            ? 'border-[#0066D6] dark:border-sky-400 ring-2 ring-[#0066D6]/25'
            : 'border-slate-200/85 dark:border-slate-700/80'
        } bg-slate-50/90 dark:bg-[#0B1418] p-2.5 sm:p-3`}
      >
        <svg
          viewBox="0 0 380 210"
          className="w-full h-auto max-h-[230px]"
          role="img"
          aria-label={isFa ? 'نمودار جسم آزاد تیر ۶ متری' : 'Free body diagram of 6m beam'}
        >
          {/* Beam body */}
          <rect x={beamX0} y={beamY - 6} width={beamX1 - beamX0} height={12} rx={3} fill="#173B59" className="dark:fill-sky-600" />
          {/* Pin A & Roller B */}
          <polygon points={`${beamX0},${beamY + 6} ${beamX0 - 11},${beamY + 24} ${beamX0 + 11},${beamY + 24}`} fill="#64748B" />
          <circle cx={beamX1} cy={beamY + 15} r={9} fill="#64748B" />

          {/* Force decomposition dashed triangle */}
          <line x1={tailX} y1={tailY} x2={loadPx} y2={tailY} stroke="#0EA5E9" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1={loadPx} y1={tailY} x2={loadPx} y2={beamY - 6} stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="3 3" />

          {/* Active inclined load P */}
          <line x1={tailX} y1={tailY} x2={loadPx} y2={beamY - 8} stroke="#DC2626" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx={loadPx} cy={beamY - 6} r="4.5" fill="#DC2626" />
          <text x={Math.max(50, tailX - 4)} y={Math.max(18, tailY - 6)} className="fill-rose-600 dark:fill-rose-400 text-[10px] font-bold">
            P={sim.force1KN}kN ({sim.angleDeg}°)
          </text>

          {/* Optional second horizontal load H */}
          {Math.abs(sim.horizHKN) > 0.5 && (
            <g>
              <line
                x1={beamX1 + 2}
                y1={beamY}
                x2={beamX1 + (sim.horizHKN > 0 ? 34 : -26)}
                y2={beamY}
                stroke="#8B5CF6"
                strokeWidth="3"
              />
              <text x={beamX1} y={beamY - 14} textAnchor="middle" className="fill-violet-600 dark:fill-violet-400 text-[10px] font-bold">
                H={sim.horizHKN}kN
              </text>
            </g>
          )}

          {/* Reactions Ay, By, Ax */}
          <line x1={beamX0} y1={beamY + 62} x2={beamX0} y2={beamY + 26} stroke="#10B981" strokeWidth="3" />
          <text x={beamX0} y={beamY + 76} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-bold">
            Ay={sim.ayKN.toFixed(1)}
          </text>

          <line x1={beamX1} y1={beamY + 62} x2={beamX1} y2={beamY + 26} stroke="#10B981" strokeWidth="3" />
          <text x={beamX1} y={beamY + 76} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-bold">
            By={sim.byKN.toFixed(1)}
          </text>

          <line x1={beamX0 - 38} y1={beamY} x2={beamX0 - 4} y2={beamY} stroke="#0284C7" strokeWidth="3" />
          <text x={28} y={beamY - 10} textAnchor="middle" className="fill-sky-700 dark:fill-sky-400 text-[10px] font-bold">
            Ax={sim.axKN.toFixed(1)}
          </text>

          {/* Span dimension */}
          <text x={(beamX0 + beamX1) / 2} y={beamY + 52} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
            L = 6.0 m · x = {sim.loadPosM.toFixed(1)} m
          </text>
        </svg>
      </div>

      {/* Sliders: P, θ, x, H */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <label className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0D161A] p-2.5 space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">{isFa ? 'بار مایل P (kN)' : 'Load P (kN)'}</span>
            <span className="font-mono tabular-nums font-bold text-rose-600 dark:text-rose-400">{fmtInt(sim.force1KN, isFa)}</span>
          </div>
          <input
            type="range"
            min={10}
            max={120}
            step={1}
            value={f1}
            aria-label={isFa ? 'اندازه بار مایل P' : 'Inclined load P'}
            onChange={(e) => {
              onManualTakeover();
              setTouched(true);
              setF1(Number(e.target.value));
            }}
            className="w-full accent-rose-600 cursor-pointer"
          />
        </label>

        <label className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0D161A] p-2.5 space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">{isFa ? 'زاویه θ (درجه)' : 'Angle θ (deg)'}</span>
            <span className="font-mono tabular-nums font-bold text-[#0066D6] dark:text-sky-400">{fmtInt(sim.angleDeg, isFa)}°</span>
          </div>
          <input
            type="range"
            min={0}
            max={90}
            step={1}
            value={theta}
            aria-label={isFa ? 'زاویه بار مایل' : 'Load angle'}
            onChange={(e) => {
              onManualTakeover();
              setTouched(true);
              setTheta(Number(e.target.value));
            }}
            className="w-full accent-[#0066D6] cursor-pointer"
          />
        </label>

        <label className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0D161A] p-2.5 space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">{isFa ? 'محل بار x از A (m)' : 'Load position x (m)'}</span>
            <span className="font-mono tabular-nums font-bold text-amber-600 dark:text-amber-400">{fmtNum(sim.loadPosM, 1, isFa)} m</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={5.5}
            step={0.1}
            value={posX}
            aria-label={isFa ? 'محل بار از تکیه‌گاه A' : 'Load position x'}
            onChange={(e) => {
              onManualTakeover();
              setTouched(true);
              setPosX(Number(e.target.value));
            }}
            className="w-full accent-amber-600 cursor-pointer"
          />
        </label>

        <label className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0D161A] p-2.5 space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">{isFa ? 'نیروی افقی H (kN)' : 'Horiz. force H (kN)'}</span>
            <span className="font-mono tabular-nums font-bold text-violet-600 dark:text-violet-400">{fmtInt(sim.horizHKN, isFa)}</span>
          </div>
          <input
            type="range"
            min={-60}
            max={60}
            step={2}
            value={horizH}
            aria-label={isFa ? 'نیروی افقی دوم H' : 'Second horizontal force H'}
            onChange={(e) => {
              onManualTakeover();
              setTouched(true);
              setHorizH(Number(e.target.value));
            }}
            className="w-full accent-violet-600 cursor-pointer"
          />
        </label>
      </div>

      {/* Manual Reaction Test Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            onManualTakeover();
            setTouched(true);
            setManualCheck((v) => !v);
          }}
          className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
            manualCheck
              ? 'bg-amber-600 text-white border-amber-600'
              : 'bg-slate-50 dark:bg-[#0D161A] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
          }`}
        >
          {manualCheck
            ? isFa
              ? 'حالت تست دستی عکس‌العمل‌ها: روشن'
              : 'Manual reaction test: ON'
            : isFa
              ? 'آزمایش نامتعادل (تنظیم دستی Ax/Ay/By)'
              : 'Test unbalanced (manual Ax/Ay/By)'}
        </button>

        {manualCheck && (
          <button
            type="button"
            onClick={() => {
              setManAx(Number(sim.exactAxKN.toFixed(1)));
              setManAy(Number(sim.exactAyKN.toFixed(1)));
              setManBy(Number(sim.exactByKN.toFixed(1)));
            }}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            {isFa ? 'قفل روی تعادل دقیق' : 'Snap to exact balance'}
          </button>
        )}
      </div>

      {manualCheck && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <label className="rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0D161A] p-2 text-xs">
            <div className="flex justify-between font-semibold">
              <span>Ax</span>
              <span className="font-mono">{fmtNum(manAx, 1, isFa)}</span>
            </div>
            <input
              type="range"
              min={-150}
              max={100}
              step={1}
              value={manAx}
              onChange={(e) => {
                onManualTakeover();
                setManAx(Number(e.target.value));
              }}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </label>
          <label className="rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0D161A] p-2 text-xs">
            <div className="flex justify-between font-semibold">
              <span>Ay</span>
              <span className="font-mono">{fmtNum(manAy, 1, isFa)}</span>
            </div>
            <input
              type="range"
              min={-40}
              max={150}
              step={1}
              value={manAy}
              onChange={(e) => {
                onManualTakeover();
                setManAy(Number(e.target.value));
              }}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </label>
          <label className="rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0D161A] p-2 text-xs">
            <div className="flex justify-between font-semibold">
              <span>By</span>
              <span className="font-mono">{fmtNum(manBy, 1, isFa)}</span>
            </div>
            <input
              type="range"
              min={-40}
              max={150}
              step={1}
              value={manBy}
              onChange={(e) => {
                onManualTakeover();
                setManBy(Number(e.target.value));
              }}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </label>
        </div>
      )}

      {/* Equilibrium readouts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0D161A] p-2">
          <div className="text-[10px] text-slate-500">ΣFx</div>
          <div className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{fmtNum(sim.sumFxKN, 1, isFa)} kN</div>
        </div>
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0D161A] p-2">
          <div className="text-[10px] text-slate-500">ΣFy</div>
          <div className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{fmtNum(sim.sumFyKN, 1, isFa)} kN</div>
        </div>
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0D161A] p-2">
          <div className="text-[10px] text-slate-500">ΣM_A / ΣM_B</div>
          <div className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
            {fmtNum(sim.sumMaKNm, 1, isFa)} / {fmtNum(sim.sumMbCheckKNm, 1, isFa)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0D161A] p-2">
          <div className="text-[10px] text-slate-500">{isFa ? 'وضعیت' : 'Status'}</div>
          <div className={`font-bold ${sim.isInEquilibrium ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {sim.isInEquilibrium ? (isFa ? 'متعادل ✓' : 'Balanced ✓') : isFa ? 'نامتعادل!' : 'Unbalanced!'}
          </div>
        </div>
      </div>

      <SimMotionStatusRow
        isFa={isFa}
        isAutoAnimating={isAutoAnimating}
        manualOverride={manualOverride}
        touched={touched}
        onResumeAutoAnim={onResumeAutoAnim}
        onReset={handleReset}
      />
    </div>
  );
};

// =============================================================================
// 4. 5-JOINT 7-MEMBER WARREN TRUSS SIMULATOR (f1_trusses)
// Manifest controls: loadCase (C|B|D|BD), P (10..100), detM (3..15), detR (2..6), detJ (3..10)
// =============================================================================

export const TrussJointsSimulator: React.FC<
  ExtraSimulatorCommonProps & {
    preset: TrussJointsStagePreset;
    basePreset: TrussJointsStagePreset;
  }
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
  const [loadKN, setLoadKN] = useState(preset.loadKN);
  const [loadCase, setLoadCase] = useState<TrussLoadCase>(preset.loadCase);
  const [detM, setDetM] = useState(preset.detM);
  const [detR, setDetR] = useState(preset.detR);
  const [detJ, setDetJ] = useState(preset.detJ);
  const [selectedJoint, setSelectedJoint] = useState<'A' | 'B' | 'C' | 'D' | 'E' | null>(preset.focusJoint);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setLoadKN(basePreset.loadKN);
    setLoadCase(basePreset.loadCase);
    setDetM(basePreset.detM);
    setDetR(basePreset.detR);
    setDetJ(basePreset.detJ);
    setSelectedJoint(basePreset.focusJoint);
    setTouched(false);
  }, [stageKey, basePreset]);

  useEffect(() => {
    if (!manualOverride) {
      setLoadKN(preset.loadKN);
      setLoadCase(preset.loadCase);
    }
  }, [preset, manualOverride]);

  const sim = useMemo(
    () => computeTrussJointsState(loadKN, loadCase, detM, detR, detJ),
    [loadKN, loadCase, detM, detR, detJ]
  );

  // SVG node coordinates for 5-joint Warren truss: A(0,0), C(4,0), E(8,0), B(2,3), D(6,3)
  const nodes: Record<'A' | 'B' | 'C' | 'D' | 'E', { x: number; y: number }> = {
    A: { x: 46, y: 162 },
    C: { x: 190, y: 162 },
    E: { x: 334, y: 162 },
    B: { x: 118, y: 54 },
    D: { x: 262, y: 54 },
  };

  const memberStroke = (state: 'tension' | 'compression' | 'zero') =>
    state === 'tension' ? '#0284C7' : state === 'compression' ? '#DC2626' : '#94A3B8';

  const handleReset = () => {
    setLoadKN(basePreset.loadKN);
    setLoadCase(basePreset.loadCase);
    setDetM(basePreset.detM);
    setDetR(basePreset.detR);
    setDetJ(basePreset.detJ);
    setSelectedJoint(basePreset.focusJoint);
    setTouched(false);
    onResumeAutoAnim();
  };

  return (
    <div className="space-y-3" data-sim-kind="truss_joints">
      <div
        className={`rounded-xl border transition-colors ${
          activeCueZone === 'simulator'
            ? 'border-[#0066D6] dark:border-sky-400 ring-2 ring-[#0066D6]/25'
            : 'border-slate-200/85 dark:border-slate-700/80'
        } bg-slate-50/90 dark:bg-[#0B1418] p-2.5 sm:p-3`}
      >
        <svg
          viewBox="0 0 380 208"
          className="w-full h-auto max-h-[235px]"
          role="img"
          aria-label={isFa ? 'خرپای وارن ۵ گره‌ای و ۷ عضوی' : '5-joint 7-member Warren truss'}
        >
          {/* Supports A (Pin) & E (Roller) */}
          <polygon points="46,166 36,182 56,182" fill="#64748B" />
          <circle cx={334} cy={175} r={8} fill="#64748B" />

          {/* 7 Truss Members */}
          {sim.members.map((m) => {
            const p1 = nodes[m.from];
            const p2 = nodes[m.to];
            const mx = (p1.x + p2.x) / 2;
            const my = (p1.y + p2.y) / 2;
            return (
              <g key={m.id}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={memberStroke(m.state)}
                  strokeWidth={m.state === 'zero' ? 2.2 : 4.2}
                  strokeDasharray={m.state === 'zero' ? '5 4' : undefined}
                  strokeLinecap="round"
                />
                <text
                  x={mx}
                  y={my - 5}
                  textAnchor="middle"
                  className="fill-slate-800 dark:fill-slate-100 text-[9.5px] font-bold"
                >
                  {m.id}: {m.forceKN >= 0 ? '+' : ''}
                  {m.forceKN.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Applied nodal load arrows */}
          {(loadCase === 'C' || loadCase === 'B' || loadCase === 'D' || loadCase === 'BD') && (
            <>
              {loadCase === 'C' && (
                <g>
                  <line x1={190} y1={168} x2={190} y2={200} stroke="#D97706" strokeWidth="3.2" />
                  <text x={190} y={196} dx={30} className="fill-amber-600 dark:fill-amber-400 text-[10px] font-bold">
                    P={sim.loadKN}kN
                  </text>
                </g>
              )}
              {(loadCase === 'B' || loadCase === 'BD') && (
                <g>
                  <line x1={118} y1={14} x2={118} y2={48} stroke="#D97706" strokeWidth="3.2" />
                  <text x={118} y={11} textAnchor="middle" className="fill-amber-600 dark:fill-amber-400 text-[10px] font-bold">
                    {loadCase === 'BD' ? sim.loadKN / 2 : sim.loadKN}kN
                  </text>
                </g>
              )}
              {(loadCase === 'D' || loadCase === 'BD') && (
                <g>
                  <line x1={262} y1={14} x2={262} y2={48} stroke="#D97706" strokeWidth="3.2" />
                  <text x={262} y={11} textAnchor="middle" className="fill-amber-600 dark:fill-amber-400 text-[10px] font-bold">
                    {loadCase === 'BD' ? sim.loadKN / 2 : sim.loadKN}kN
                  </text>
                </g>
              )}
            </>
          )}

          {/* Clickable Joints */}
          {(['A', 'B', 'C', 'D', 'E'] as const).map((jid) => {
            const pt = nodes[jid];
            const active = selectedJoint === jid;
            return (
              <g
                key={jid}
                onClick={() => setSelectedJoint(jid)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={isFa ? `انتخاب گره ${jid}` : `Select joint ${jid}`}
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={active ? 10 : 8}
                  fill={active ? '#0066D6' : '#FFFFFF'}
                  stroke="#173B59"
                  strokeWidth="2.2"
                />
                <text
                  x={pt.x}
                  y={pt.y + 3.5}
                  textAnchor="middle"
                  className={`text-[10px] font-bold ${active ? 'fill-white' : 'fill-[#173B59]'}`}
                >
                  {jid}
                </text>
              </g>
            );
          })}

          {/* Reactions labels */}
          <text x={46} y={198} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-bold">
            RA={sim.reactionAyKN.toFixed(1)}kN
          </text>
          <text x={334} y={198} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-bold">
            RE={sim.reactionEyKN.toFixed(1)}kN
          </text>
        </svg>
      </div>

      {/* Load Case Selector (C | B | D | BD) & Load P Slider */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 text-start">
            {isFa ? 'محل بارگذاری' : 'Load case'}
          </div>
          <div className="grid grid-cols-4 gap-1">
            {(['C', 'B', 'D', 'BD'] as const).map((lc) => (
              <button
                key={lc}
                type="button"
                onClick={() => {
                  onManualTakeover();
                  setTouched(true);
                  setLoadCase(lc);
                }}
                className={`min-h-[38px] rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  loadCase === lc
                    ? 'bg-[#0066D6] text-white border-[#0066D6]'
                    : 'bg-slate-50 dark:bg-[#0D161A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {lc}
              </button>
            ))}
          </div>
        </div>

        <label className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0D161A] p-2.5 space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">{isFa ? 'بزرگی بار P (kN)' : 'Load P (kN)'}</span>
            <span className="font-mono tabular-nums font-bold text-amber-600 dark:text-amber-400">{fmtInt(sim.loadKN, isFa)}</span>
          </div>
          <input
            type="range"
            min={10}
            max={100}
            step={5}
            value={loadKN}
            aria-label={isFa ? 'بزرگی بار P' : 'Load magnitude P'}
            onChange={(e) => {
              onManualTakeover();
              setTouched(true);
              setLoadKN(Number(e.target.value));
            }}
            className="w-full accent-amber-600 cursor-pointer"
          />
        </label>
      </div>

      {/* Determinacy m + r vs 2j interactive strip */}
      <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D161A] p-2.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-700 dark:text-slate-200">
            {isFa ? 'چک معینی: m + r در برابر 2j' : 'Determinacy: m + r vs 2j'}
          </span>
          <span
            className={`font-mono font-bold ${
              sim.determinacyStatus === 'determinate'
                ? 'text-emerald-600 dark:text-emerald-400'
                : sim.determinacyStatus === 'indeterminate'
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {sim.detM}+{sim.detR}={sim.detM + sim.detR} vs 2({sim.detJ})={2 * sim.detJ} ·{' '}
            {sim.determinacyStatus === 'determinate'
              ? isFa
                ? 'معین ✓'
                : 'Determinate'
              : sim.determinacyStatus === 'indeterminate'
                ? isFa
                  ? 'نامعین'
                  : 'Indeterminate'
                : isFa
                  ? 'ناپایدار!'
                  : 'Unstable!'}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-[11px]">
          <label className="space-y-0.5">
            <span className="font-mono">m = {sim.detM}</span>
            <input type="range" min={3} max={15} step={1} value={detM} onChange={(e) => setDetM(Number(e.target.value))} className="w-full accent-[#0066D6]" />
          </label>
          <label className="space-y-0.5">
            <span className="font-mono">r = {sim.detR}</span>
            <input type="range" min={2} max={6} step={1} value={detR} onChange={(e) => setDetR(Number(e.target.value))} className="w-full accent-[#0066D6]" />
          </label>
          <label className="space-y-0.5">
            <span className="font-mono">j = {sim.detJ}</span>
            <input type="range" min={3} max={10} step={1} value={detJ} onChange={(e) => setDetJ(Number(e.target.value))} className="w-full accent-[#0066D6]" />
          </label>
        </div>
      </div>

      {/* Zero-force & peak force summary */}
      <div className="grid grid-cols-3 gap-2 text-xs">
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0D161A] p-2">
          <div className="text-[10px] text-slate-500">{isFa ? 'بیشترین کشش (+)' : 'Max Tension'}</div>
          <div className="font-mono tabular-nums font-bold text-[#0284C7] dark:text-sky-400">+{fmtNum(sim.maxTensionKN, 1, isFa)} kN</div>
        </div>
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0D161A] p-2">
          <div className="text-[10px] text-slate-500">{isFa ? 'بیشترین فشار (−)' : 'Max Comp.'}</div>
          <div className="font-mono tabular-nums font-bold text-rose-600 dark:text-rose-400">−{fmtNum(sim.maxCompressionKN, 1, isFa)} kN</div>
        </div>
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0D161A] p-2">
          <div className="text-[10px] text-slate-500">{isFa ? 'اعضای صفرنیرو' : 'Zero-force'}</div>
          <div className="font-mono font-bold text-slate-700 dark:text-slate-200">
            {sim.zeroForceMemberIds.length > 0 ? sim.zeroForceMemberIds.join(', ') : isFa ? 'ندارد' : 'None'}
          </div>
        </div>
      </div>

      <SimMotionStatusRow
        isFa={isFa}
        isAutoAnimating={isAutoAnimating}
        manualOverride={manualOverride}
        touched={touched}
        onResumeAutoAnim={onResumeAutoAnim}
        onReset={handleReset}
      />
    </div>
  );
};

// =============================================================================
// 5. BEAM BENDING SIMULATOR (f1_bending / ch08)
// Manifest controls: loadType (udl|point|cantilever), L (2..10), w (5..40), P (10..120), b (100..400), h (200..700)
// =============================================================================

export const BeamBendingSimulator: React.FC<
  ExtraSimulatorCommonProps & {
    preset: BeamBendingStagePreset;
    basePreset: BeamBendingStagePreset;
  }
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
  const [loadType, setLoadType] = useState<BeamLoadType>(preset.loadType);
  const [spanM, setSpanM] = useState(preset.spanM);
  const [udlW, setUdlW] = useState(preset.udlKNm);
  const [pointP, setPointP] = useState(preset.pointLoadKN);
  const [secB, setSecB] = useState(preset.sectionWidthMm);
  const [secH, setSecH] = useState(preset.sectionHeightMm);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setLoadType(basePreset.loadType);
    setSpanM(basePreset.spanM);
    setUdlW(basePreset.udlKNm);
    setPointP(basePreset.pointLoadKN);
    setSecB(basePreset.sectionWidthMm);
    setSecH(basePreset.sectionHeightMm);
    setTouched(false);
  }, [stageKey, basePreset]);

  useEffect(() => {
    if (!manualOverride) {
      setLoadType(preset.loadType);
      setSpanM(preset.spanM);
      setUdlW(preset.udlKNm);
      setPointP(preset.pointLoadKN);
      setSecB(preset.sectionWidthMm);
      setSecH(preset.sectionHeightMm);
    }
  }, [preset, manualOverride]);

  const sim = useMemo(
    () => computeBeamBendingState(loadType, spanM, udlW, pointP, secB, secH),
    [loadType, spanM, udlW, pointP, secB, secH]
  );

  const x0 = 40;
  const x1 = 340;
  const toX = (xM: number) => x0 + (xM / sim.spanM) * (x1 - x0);

  const shearMidY = 104;
  const shearScale = sim.maxAbsShearKN > 0 ? 30 / sim.maxAbsShearKN : 1;
  const shearPath = sim.samples
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.xM).toFixed(1)} ${(shearMidY - pt.shearKN * shearScale).toFixed(1)}`)
    .join(' ');

  const momBaseY = 176;
  const momScale = sim.maxAbsMomentKNm > 0 ? 36 / sim.maxAbsMomentKNm : 1;
  const momPath = sim.samples
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.xM).toFixed(1)} ${(momBaseY - pt.momentKNm * momScale).toFixed(1)}`)
    .join(' ');

  const handleReset = () => {
    setLoadType(basePreset.loadType);
    setSpanM(basePreset.spanM);
    setUdlW(basePreset.udlKNm);
    setPointP(basePreset.pointLoadKN);
    setSecB(basePreset.sectionWidthMm);
    setSecH(basePreset.sectionHeightMm);
    setTouched(false);
    onResumeAutoAnim();
  };

  return (
    <div className="space-y-3" data-sim-kind="beam_bending">
      <div
        className={`rounded-xl border transition-colors ${
          activeCueZone === 'simulator'
            ? 'border-[#0066D6] dark:border-sky-400 ring-2 ring-[#0066D6]/25'
            : 'border-slate-200/85 dark:border-slate-700/80'
        } bg-slate-50/90 dark:bg-[#0B1418] p-2.5 sm:p-3`}
      >
        <svg
          viewBox="0 0 380 226"
          className="w-full h-auto max-h-[245px]"
          role="img"
          aria-label={isFa ? 'نمودار تیر، برش و لنگر خمشی' : 'Beam loading, shear V(x) and moment M(x) diagrams'}
        >
          {/* Beam & supports */}
          <rect x={x0} y={36} width={x1 - x0} height={8} rx={2} fill="#173B59" className="dark:fill-sky-500" />
          {loadType === 'cantilever' ? (
            <rect x={x0 - 8} y={24} width={8} height={32} fill="#475569" />
          ) : (
            <>
              <polygon points={`${x0},44 ${x0 - 8},56 ${x0 + 8},56`} fill="#64748B" />
              <circle cx={x1} cy={50} r={6} fill="#64748B" />
            </>
          )}

          {/* Load depiction */}
          {loadType === 'udl' &&
            [0, 1, 2, 3, 4, 5, 6].map((i) => {
              const ax = x0 + (i / 6) * (x1 - x0);
              return <line key={i} x1={ax} y1={14} x2={ax} y2={34} stroke="#D97706" strokeWidth="2.2" />;
            })}
          {loadType === 'point' && (
            <line x1={(x0 + x1) / 2} y1={8} x2={(x0 + x1) / 2} y2={34} stroke="#DC2626" strokeWidth="3.5" />
          )}
          {loadType === 'cantilever' && (
            <line x1={x1} y1={8} x2={x1} y2={34} stroke="#DC2626" strokeWidth="3.5" />
          )}

          {/* Shear Diagram V(x) */}
          <line x1={x0} y1={shearMidY} x2={x1} y2={shearMidY} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeDasharray="3 3" />
          <path d={shearPath} fill="none" stroke="#0284C7" strokeWidth="2.4" />
          <text x={14} y={shearMidY + 3} className="fill-sky-700 dark:fill-sky-400 text-[10px] font-bold">V(x)</text>

          {/* Moment Diagram M(x) */}
          <line x1={x0} y1={momBaseY} x2={x1} y2={momBaseY} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeDasharray="3 3" />
          <path d={momPath} fill="none" stroke="#DC2626" strokeWidth="2.6" />
          <text x={14} y={momBaseY + 3} className="fill-rose-600 dark:fill-rose-400 text-[10px] font-bold">M(x)</text>

          <text x={190} y={220} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px]">
            L={sim.spanM}m · b×h={sim.sectionWidthMm}×{sim.sectionHeightMm}mm · σmax={sim.maxBendingStressMPa.toFixed(2)} MPa
          </text>
        </svg>
      </div>

      {/* Load Type Selector + Upright/Flat Swap */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="grid grid-cols-3 gap-1 flex-1 min-w-[200px]">
          {(['udl', 'point', 'cantilever'] as const).map((lt) => (
            <button
              key={lt}
              type="button"
              onClick={() => {
                onManualTakeover();
                setTouched(true);
                setLoadType(lt);
              }}
              className={`min-h-[38px] px-2 rounded-xl border text-[11px] font-bold transition-colors cursor-pointer ${
                loadType === lt
                  ? 'bg-[#0066D6] text-white border-[#0066D6]'
                  : 'bg-slate-50 dark:bg-[#0D161A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              {lt === 'udl' ? (isFa ? 'بار گسترده' : 'UDL') : lt === 'point' ? (isFa ? 'بار متمرکز' : 'Point') : isFa ? 'طره‌ای' : 'Cantilever'}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            onManualTakeover();
            setTouched(true);
            setSecB(Math.min(400, Math.max(100, secH)));
            setSecH(Math.min(700, Math.max(200, secB)));
          }}
          className="min-h-[38px] px-2.5 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 text-[11px] font-bold transition-colors cursor-pointer"
        >
          {isFa ? 'چرخش ایستاده ↔ خوابیده' : 'Swap upright ↔ flat'}
        </button>
      </div>

      {/* Manifest Sliders: L, w/P, b, h */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <label className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0D161A] p-2.5 space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">{isFa ? 'طول دهانه L (m)' : 'Span L (m)'}</span>
            <span className="font-mono tabular-nums font-bold text-[#0066D6] dark:text-sky-400">{fmtNum(sim.spanM, 1, isFa)} m</span>
          </div>
          <input
            type="range"
            min={2}
            max={10}
            step={0.5}
            value={spanM}
            aria-label={isFa ? 'طول دهانه L' : 'Span L'}
            onChange={(e) => {
              onManualTakeover();
              setTouched(true);
              setSpanM(Number(e.target.value));
            }}
            className="w-full accent-[#0066D6] cursor-pointer"
          />
        </label>

        {loadType === 'udl' ? (
          <label className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0D161A] p-2.5 space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">{isFa ? 'شدت بار گسترده w (kN/m)' : 'UDL w (kN/m)'}</span>
              <span className="font-mono tabular-nums font-bold text-amber-600 dark:text-amber-400">{fmtInt(sim.udlKNm, isFa)}</span>
            </div>
            <input
              type="range"
              min={5}
              max={40}
              step={1}
              value={udlW}
              aria-label={isFa ? 'شدت بار گسترده w' : 'UDL intensity w'}
              onChange={(e) => {
                onManualTakeover();
                setTouched(true);
                setUdlW(Number(e.target.value));
              }}
              className="w-full accent-amber-600 cursor-pointer"
            />
          </label>
        ) : (
          <label className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0D161A] p-2.5 space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">{isFa ? 'بار متمرکز P (kN)' : 'Point load P (kN)'}</span>
              <span className="font-mono tabular-nums font-bold text-rose-600 dark:text-rose-400">{fmtInt(sim.pointLoadKN, isFa)}</span>
            </div>
            <input
              type="range"
              min={10}
              max={120}
              step={2}
              value={pointP}
              aria-label={isFa ? 'شدت بار متمرکز P' : 'Point load P'}
              onChange={(e) => {
                onManualTakeover();
                setTouched(true);
                setPointP(Number(e.target.value));
              }}
              className="w-full accent-rose-600 cursor-pointer"
            />
          </label>
        )}

        <label className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0D161A] p-2.5 space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">{isFa ? 'عرض مقطع b (mm)' : 'Width b (mm)'}</span>
            <span className="font-mono tabular-nums font-bold text-slate-700 dark:text-slate-200">{fmtInt(sim.sectionWidthMm, isFa)}</span>
          </div>
          <input
            type="range"
            min={100}
            max={400}
            step={10}
            value={secB}
            aria-label={isFa ? 'عرض مقطع b' : 'Section width b'}
            onChange={(e) => {
              onManualTakeover();
              setTouched(true);
              setSecB(Number(e.target.value));
            }}
            className="w-full accent-slate-600 cursor-pointer"
          />
        </label>

        <label className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0D161A] p-2.5 space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">{isFa ? 'ارتفاع مقطع h (mm)' : 'Height h (mm)'}</span>
            <span className="font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">{fmtInt(sim.sectionHeightMm, isFa)}</span>
          </div>
          <input
            type="range"
            min={200}
            max={700}
            step={10}
            value={secH}
            aria-label={isFa ? 'ارتفاع مقطع h' : 'Section height h'}
            onChange={(e) => {
              onManualTakeover();
              setTouched(true);
              setSecH(Number(e.target.value));
            }}
            className="w-full accent-emerald-600 cursor-pointer"
          />
        </label>
      </div>

      {/* Live Engineering Readouts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0D161A] p-2">
          <div className="text-[10px] text-slate-500">{isFa ? 'واکنش A' : 'Reaction A'}</div>
          <div className="font-mono tabular-nums font-bold text-[#0066D6] dark:text-sky-400">{fmtNum(sim.reactionAKN, 1, isFa)} kN</div>
        </div>
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0D161A] p-2">
          <div className="text-[10px] text-slate-500">{isFa ? 'لنگر ماکزیمم' : 'Peak M'}</div>
          <div className="font-mono tabular-nums font-bold text-rose-600 dark:text-rose-400">{fmtNum(sim.maxMomentSignedKNm, 1, isFa)} kN·m</div>
        </div>
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0D161A] p-2">
          <div className="text-[10px] text-slate-500">{isFa ? 'تنش σmax' : 'Peak σmax'}</div>
          <div className="font-mono tabular-nums font-bold text-amber-600 dark:text-amber-400">{fmtNum(sim.maxBendingStressMPa, 2, isFa)} MPa</div>
        </div>
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0D161A] p-2">
          <div className="text-[10px] text-slate-500">{isFa ? 'خیز δmax' : 'Max δ'}</div>
          <div className="font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">{fmtNum(sim.maxDeflectionMm, 2, isFa)} mm</div>
        </div>
      </div>

      <SimMotionStatusRow
        isFa={isFa}
        isAutoAnimating={isAutoAnimating}
        manualOverride={manualOverride}
        touched={touched}
        onResumeAutoAnim={onResumeAutoAnim}
        onReset={handleReset}
      />
    </div>
  );
};
