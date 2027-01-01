import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Play, RotateCcw, Zap } from 'lucide-react';
import {
  computeDerivativeState,
  computeStaticsEquilibriumState,
  computeStressStrainState,
  type DerivativeStagePreset,
  type StageCueZone,
  type StageSimulatorPreset,
  type StaticsStagePreset,
  type StressStrainStagePreset,
} from '../../lib/presentation/auto_presentation';
import {
  BeamBendingSimulator,
  ForceEquilibrium2DSimulator,
  IntegralRiemannSimulator,
  LimitContinuitySimulator,
  TrussJointsSimulator,
} from './PresentationSimulatorsExtra';

interface SimulatorProps {
  /** Currently evaluated (possibly RAF-animated) preset */
  preset: StageSimulatorPreset;
  /** Initial stage preset for clean reset */
  basePreset?: StageSimulatorPreset;
  stageKey: string;
  isFa: boolean;
  isAutoAnimating?: boolean;
  manualOverride?: boolean;
  activeCueZone?: StageCueZone | null;
  onManualTakeover?: () => void;
  onResumeAutoAnim?: () => void;
}

function fmtNum(value: number, digits = 2, isFa = true): string {
  const safe = Math.abs(value) < 1e-9 ? 0 : value;
  const formatted = safe.toFixed(digits);
  if (!isFa) return formatted;
  return formatted.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]).replace('-', '−');
}

const DerivativeSimulator: React.FC<{
  preset: DerivativeStagePreset;
  basePreset: DerivativeStagePreset;
  stageKey: string;
  isFa: boolean;
  isAutoAnimating: boolean;
  manualOverride: boolean;
  activeCueZone: StageCueZone | null;
  onManualTakeover: () => void;
  onResumeAutoAnim: () => void;
}> = ({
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
  const [x0, setX0] = useState(preset.x0);
  const [dx, setDx] = useState(preset.dx);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setX0(basePreset.x0);
    setDx(basePreset.dx);
    setTouched(false);
  }, [stageKey, basePreset]);

  useEffect(() => {
    if (!manualOverride) {
      setX0(preset.x0);
      setDx(preset.dx);
    }
  }, [preset, manualOverride]);

  const sim = useMemo(() => computeDerivativeState(x0, dx), [x0, dx]);

  const toSvgX = (x: number) => 180 + x * 48;
  const toSvgY = (y: number) => 184 - y * 23;

  const parabolaPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = -26; i <= 26; i += 1) {
      const x = i * 0.1;
      const y = x * x;
      pts.push(`${i === -26 ? 'M' : 'L'} ${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const tanXStart = sim.x0 - 1.15;
  const tanYStart = sim.y0 + sim.tangentSlope * (tanXStart - sim.x0);
  const tanXEnd = sim.x0 + 1.15;
  const tanYEnd = sim.y0 + sim.tangentSlope * (tanXEnd - sim.x0);

  const px0 = toSvgX(sim.x0);
  const py0 = toSvgY(sim.y0);
  const px1 = toSvgX(Math.min(2.75, sim.x1));
  const py1 = toSvgY(Math.min(7.2, sim.y1));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-bold text-[#173B59] dark:text-slate-200 text-start">
          {isFa ? 'شبیه‌ساز زندهٔ شیب خط مماس روی y = x²' : 'Live Tangent Slope Simulator on y = x²'}
        </div>
        <div className="flex items-center gap-2">
          {isAutoAnimating && !manualOverride && (
            <span className="text-[11px] font-semibold text-[#0066D6] dark:text-sky-400">
              {isFa ? 'حرکت خودکار' : 'Auto'}
            </span>
          )}
          {manualOverride && (
            <button
              type="button"
              onClick={onResumeAutoAnim}
              className="min-h-[36px] px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 text-[11px] font-bold text-[#0066D6] dark:text-sky-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <Play className="w-3 h-3" aria-hidden="true" />
              <span>{isFa ? 'ادامهٔ انیمیشن' : 'Resume'}</span>
            </button>
          )}
          {touched && (
            <button
              type="button"
              onClick={() => {
                setX0(basePreset.x0);
                setDx(basePreset.dx);
                setTouched(false);
                onResumeAutoAnim();
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0066D6] dark:text-sky-400 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isFa ? 'بازنشانی' : 'Reset'}</span>
            </button>
          )}
        </div>
      </div>

      <div
        className={`rounded-xl border bg-slate-50/90 dark:bg-[#0B1519] p-2.5 sm:p-3 transition-colors ${
          activeCueZone === 'simulator'
            ? 'border-[#0066D6] ring-2 ring-[#0066D6]/25'
            : 'border-slate-200/90 dark:border-slate-700/80'
        }`}
      >
        <svg
          viewBox="0 0 360 220"
          className="w-full h-auto max-h-[245px] block select-none"
          role="img"
          aria-label={
            isFa
              ? `نمودار سهمی y = x² با نقطه x₀ برابر ${sim.x0.toFixed(1)} و شیب مماس ${sim.tangentSlope.toFixed(2)}`
              : `Parabola y = x squared at x0 = ${sim.x0.toFixed(1)} with tangent slope ${sim.tangentSlope.toFixed(2)}`
          }
        >
          {[-2, -1, 1, 2].map((gx) => (
            <line key={`gx-${gx}`} x1={toSvgX(gx)} y1={16} x2={toSvgX(gx)} y2={204} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" />
          ))}
          {[1, 2, 3, 4, 5, 6].map((gy) => (
            <line key={`gy-${gy}`} x1={32} y1={toSvgY(gy)} x2={332} y2={toSvgY(gy)} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" />
          ))}
          <line x1={32} y1={toSvgY(0)} x2={334} y2={toSvgY(0)} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />
          <line x1={toSvgX(0)} y1={16} x2={toSvgX(0)} y2={204} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />
          <text x={336} y={toSvgY(0) + 4} className="fill-slate-500 dark:fill-slate-400 text-[11px] font-semibold">x</text>
          <text x={toSvgX(0) + 6} y={24} className="fill-slate-500 dark:fill-slate-400 text-[11px] font-semibold">y</text>
          {[-2, -1, 1, 2].map((gx) => (
            <text key={`tx-${gx}`} x={toSvgX(gx)} y={toSvgY(0) + 14} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
              {gx}
            </text>
          ))}
          <path d={parabolaPath} fill="none" stroke="#0066D6" strokeWidth="2.6" strokeLinecap="round" />
          <line x1={px0} y1={py0} x2={px1} y2={py0} stroke="#D97706" strokeWidth="1.4" strokeDasharray="3 3" />
          <line x1={px1} y1={py0} x2={px1} y2={py1} stroke="#D97706" strokeWidth="1.4" strokeDasharray="3 3" />
          <line x1={px0} y1={py0} x2={px1} y2={py1} stroke="#EA580C" strokeWidth="2" strokeDasharray="5 4" />
          <line x1={toSvgX(tanXStart)} y1={toSvgY(tanYStart)} x2={toSvgX(tanXEnd)} y2={toSvgY(tanYEnd)} stroke="#0D9488" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx={px1} cy={py1} r="4.5" fill="#EA580C" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx={px0} cy={py0} r="6" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />
          <g transform="translate(40, 22)">
            <line x1={0} y1={0} x2={16} y2={0} stroke="#0066D6" strokeWidth="2.5" />
            <text x={21} y={4} className="fill-slate-600 dark:fill-slate-300 text-[10px] font-semibold">y = x²</text>
            <line x1={0} y1={15} x2={16} y2={15} stroke="#0D9488" strokeWidth="2.5" />
            <text x={21} y={19} className="fill-teal-700 dark:fill-teal-300 text-[10px] font-semibold">{isFa ? 'مماس' : 'Tangent'}</text>
            <line x1={0} y1={30} x2={16} y2={30} stroke="#EA580C" strokeWidth="2" strokeDasharray="4 3" />
            <text x={21} y={34} className="fill-orange-700 dark:fill-orange-300 text-[10px] font-semibold">{isFa ? 'قاطع' : 'Secant'}</text>
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block space-y-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-3">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'موقعیت نقطه (x₀)' : 'Point position (x₀)'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums text-[#0066D6] dark:text-sky-400">
              {fmtNum(sim.x0, 2, isFa)}
            </bdi>
          </div>
          <input
            type="range"
            min={-2.2}
            max={2.2}
            step={0.1}
            value={x0}
            aria-label={isFa ? 'تنظیم موقعیت نقطه x₀ روی سهمی' : 'Adjust point x0 on parabola'}
            onChange={(e) => {
              onManualTakeover();
              setX0(Number(e.target.value));
              setTouched(true);
            }}
            className="w-full accent-[#0066D6] cursor-pointer"
          />
        </label>

        <label className="block space-y-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-3">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'گام افقی خط قاطع (Δx)' : 'Secant step (Δx)'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums text-orange-600 dark:text-orange-400">
              {fmtNum(sim.dx, 2, isFa)}
            </bdi>
          </div>
          <input
            type="range"
            min={0.05}
            max={1.4}
            step={0.05}
            value={dx}
            aria-label={isFa ? 'تنظیم فاصله افقی Δx برای تبدیل قاطع به مماس' : 'Adjust horizontal step delta x'}
            onChange={(e) => {
              onManualTakeover();
              setDx(Number(e.target.value));
              setTouched(true);
            }}
            className="w-full accent-orange-600 cursor-pointer"
          />
        </label>
      </div>

      <div className={`grid grid-cols-3 gap-2 text-center rounded-xl transition-colors ${activeCueZone === 'readout' ? 'ring-2 ring-[#0066D6]/35 p-1' : ''}`}>
        <div className="rounded-xl bg-slate-100/90 dark:bg-slate-800/70 px-2.5 py-2">
          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{isFa ? 'ارتفاع y = x₀²' : 'Height y = x₀²'}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">{fmtNum(sim.y0, 2, isFa)}</div>
        </div>
        <div className="rounded-xl bg-teal-50/90 dark:bg-teal-950/40 px-2.5 py-2 border border-teal-200/70 dark:border-teal-800/50">
          <div className="text-[11px] font-medium text-teal-800 dark:text-teal-300">{isFa ? "شیب مماس f'(x₀)" : "Tangent f'(x₀)"}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-teal-800 dark:text-teal-200 mt-0.5">{fmtNum(sim.tangentSlope, 2, isFa)}</div>
        </div>
        <div className="rounded-xl bg-orange-50/90 dark:bg-orange-950/35 px-2.5 py-2 border border-orange-200/70 dark:border-orange-800/50">
          <div className="text-[11px] font-medium text-orange-800 dark:text-orange-300">{isFa ? 'شیب قاطع Δy/Δx' : 'Secant Δy/Δx'}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-orange-800 dark:text-orange-200 mt-0.5">{fmtNum(sim.secantSlope, 2, isFa)}</div>
        </div>
      </div>

      {sim.isCriticalPoint && (
        <div className="flex items-center gap-2 rounded-xl border border-teal-200 dark:border-teal-800/60 bg-teal-50/80 dark:bg-teal-950/30 px-3 py-2 text-xs font-semibold text-teal-900 dark:text-teal-200 text-start">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
          <span>{isFa ? 'نقطهٔ بحرانی (کمینه): خط مماس کاملاً افقی است و شیب برابر صفر شد.' : 'Stationary minimum reached: tangent line is horizontal (slope = 0).'}</span>
        </div>
      )}
    </div>
  );
};

const StaticsEquilibriumSimulator: React.FC<{
  preset: StaticsStagePreset;
  basePreset: StaticsStagePreset;
  stageKey: string;
  isFa: boolean;
  isAutoAnimating: boolean;
  manualOverride: boolean;
  activeCueZone: StageCueZone | null;
  onManualTakeover: () => void;
  onResumeAutoAnim: () => void;
}> = ({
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
  const [force1, setForce1] = useState(preset.force1KN);
  const [angle, setAngle] = useState(preset.angleDeg);
  const [force2, setForce2] = useState(preset.force2KN);
  const [leverArm, setLeverArm] = useState(preset.leverArmM);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setForce1(basePreset.force1KN);
    setAngle(basePreset.angleDeg);
    setForce2(basePreset.force2KN);
    setLeverArm(basePreset.leverArmM);
    setTouched(false);
  }, [stageKey, basePreset]);

  useEffect(() => {
    if (!manualOverride) {
      setForce1(preset.force1KN);
      setAngle(preset.angleDeg);
      setForce2(preset.force2KN);
      setLeverArm(preset.leverArmM);
    }
  }, [preset, manualOverride]);

  const sim = useMemo(
    () => computeStaticsEquilibriumState(force1, angle, force2, leverArm),
    [force1, angle, force2, leverArm]
  );

  const cx = 180;
  const cy = 126;
  const scale = 0.92;
  const f1xEnd = cx + sim.fx1 * scale;
  const f1yEnd = cy - sim.fy1 * scale;
  const f2xEnd = cx - sim.force2KN * scale;
  const netDx = Math.max(-78, Math.min(78, sim.sumFx * 1.1));
  const showMomentArm = preset.highlightMode === 'moment_balance';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-bold text-[#173B59] dark:text-slate-200 text-start">
          {isFa ? 'شبیه‌ساز نمودار جسم آزاد (FBD) و تعادل نیروها' : 'Interactive Free-Body Diagram & Equilibrium'}
        </div>
        <div className="flex items-center gap-2">
          {isAutoAnimating && !manualOverride && (
            <span className="text-[11px] font-semibold text-[#0066D6] dark:text-sky-400">
              {isFa ? 'حرکت خودکار' : 'Auto'}
            </span>
          )}
          {manualOverride && (
            <button
              type="button"
              onClick={onResumeAutoAnim}
              className="min-h-[36px] px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 text-[11px] font-bold text-[#0066D6] dark:text-sky-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <Play className="w-3 h-3" aria-hidden="true" />
              <span>{isFa ? 'ادامهٔ انیمیشن' : 'Resume'}</span>
            </button>
          )}
          {touched && (
            <button
              type="button"
              onClick={() => {
                setForce1(basePreset.force1KN);
                setAngle(basePreset.angleDeg);
                setForce2(basePreset.force2KN);
                setLeverArm(basePreset.leverArmM);
                setTouched(false);
                onResumeAutoAnim();
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0066D6] dark:text-sky-400 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isFa ? 'بازنشانی' : 'Reset'}</span>
            </button>
          )}
        </div>
      </div>

      <div
        className={`rounded-xl border bg-slate-50/90 dark:bg-[#0B1519] p-2.5 sm:p-3 transition-colors ${
          activeCueZone === 'simulator'
            ? 'border-[#0066D6] ring-2 ring-[#0066D6]/25'
            : 'border-slate-200/90 dark:border-slate-700/80'
        }`}
      >
        <svg
          viewBox="0 0 360 210"
          className="w-full h-auto max-h-[240px] block select-none"
          role="img"
          aria-label={
            isFa
              ? `نمودار جسم آزاد با نیروی F1 برابر ${sim.force1KN} کیلونیوتن در زاویه ${sim.angleDeg} درجه و نیروی مقابل F2 برابر ${sim.force2KN} کیلونیوتن`
              : `Free-body diagram with F1 = ${sim.force1KN} kN at ${sim.angleDeg} deg and opposing F2 = ${sim.force2KN} kN`
          }
        >
          <defs>
            <marker id="ap-arrow-blue" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#0066D6" />
            </marker>
            <marker id="ap-arrow-orange" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#EA580C" />
            </marker>
            <marker id="ap-arrow-teal" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#0D9488" />
            </marker>
          </defs>
          <line x1={28} y1={164} x2={332} y2={164} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="2" />
          {[40, 68, 96, 124, 152, 180, 208, 236, 264, 292, 320].map((hx) => (
            <line key={hx} x1={hx} y1={164} x2={hx - 8} y2={174} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth="1.2" />
          ))}
          <rect x={cx - 32} y={cy - 24} width={64} height={48} rx={8} className="fill-white dark:fill-slate-800 stroke-slate-600 dark:stroke-slate-400" strokeWidth="2" />
          <circle cx={cx - 18} cy={156} r={6} className="fill-slate-200 dark:fill-slate-700 stroke-slate-500" strokeWidth="1.5" />
          <circle cx={cx + 18} cy={156} r={6} className="fill-slate-200 dark:fill-slate-700 stroke-slate-500" strokeWidth="1.5" />
          <circle cx={cx} cy={cy} r={3.5} fill="#0F172A" className="dark:fill-white" />
          {sim.angleDeg > 2 && sim.force1KN > 0 && (
            <>
              <line x1={cx} y1={cy} x2={f1xEnd} y2={cy} stroke="#0D9488" strokeWidth="2" strokeDasharray="4 3" />
              <line x1={f1xEnd} y1={cy} x2={f1xEnd} y2={f1yEnd} stroke="#0D9488" strokeWidth="2" strokeDasharray="4 3" />
              <text x={(cx + f1xEnd) / 2} y={cy + 14} textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-bold">Fx = {sim.fx1.toFixed(0)}</text>
              <text x={f1xEnd + 6} y={(cy + f1yEnd) / 2 + 3} className="fill-teal-700 dark:fill-teal-300 text-[10px] font-bold">Fy = {sim.fy1.toFixed(0)}</text>
            </>
          )}
          {sim.force1KN > 0 && (
            <>
              <line x1={cx} y1={cy} x2={f1xEnd} y2={f1yEnd} stroke="#0066D6" strokeWidth="3" markerEnd="url(#ap-arrow-blue)" />
              <text x={f1xEnd + 4} y={f1yEnd - 6} className="fill-[#0066D6] dark:fill-sky-400 text-[11px] font-bold">F₁ = {sim.force1KN} kN</text>
            </>
          )}
          {sim.force2KN > 0 && (
            <>
              <line x1={cx - 32} y1={cy} x2={Math.max(24, f2xEnd - 24)} y2={cy} stroke="#EA580C" strokeWidth="3" markerEnd="url(#ap-arrow-orange)" />
              <text x={Math.max(26, f2xEnd - 20)} y={cy - 10} className="fill-orange-600 dark:fill-orange-400 text-[11px] font-bold">F₂ = {sim.force2KN} kN</text>
            </>
          )}
          {!sim.isHorizontalBalanced && (
            <g transform="translate(0, -4)">
              <line x1={cx} y1={36} x2={cx + netDx} y2={36} stroke="#0D9488" strokeWidth="2.8" markerEnd="url(#ap-arrow-teal)" />
              <text x={cx} y={24} textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[11px] font-bold">
                ΣFx = {sim.sumFx > 0 ? '+' : ''}{sim.sumFx.toFixed(1)} kN
              </text>
            </g>
          )}
          {showMomentArm && (
            <g>
              <line x1={cx - 72} y1={188} x2={cx} y2={188} stroke="#64748B" strokeWidth="1.5" />
              <circle cx={cx - 72} cy={188} r={3.5} fill="#0066D6" />
              <text x={cx - 72} y={202} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-bold">O</text>
              <text x={cx - 36} y={183} textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">d = {sim.leverArmM.toFixed(1)} m</text>
            </g>
          )}
        </svg>
      </div>

      <div
        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold text-start ${
          sim.isHorizontalBalanced
            ? 'border-teal-200 dark:border-teal-800/60 bg-teal-50/85 dark:bg-teal-950/35 text-teal-900 dark:text-teal-200'
            : 'border-amber-200 dark:border-amber-800/60 bg-amber-50/85 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
        }`}
      >
        {sim.isHorizontalBalanced ? (
          <CheckCircle2 className="w-4 h-4 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
        ) : (
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
        )}
        <span>
          {sim.isHorizontalBalanced
            ? isFa ? 'در تعادل افقی است (ΣFₓ ≈ 0) — جسم ساکن می‌ماند.' : 'Horizontal equilibrium reached (ΣFx ≈ 0).'
            : isFa ? `نامتعادل (برآیند افقی ${fmtNum(sim.sumFx, 1, true)} kN).` : `Unbalanced (ΣFx = ${sim.sumFx.toFixed(1)} kN).`}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <label className="block space-y-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-2.5">
          <div className="flex items-center justify-between gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'نیروی F₁' : 'Force F₁'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums text-[#0066D6] dark:text-sky-400">{fmtNum(sim.force1KN, 0, isFa)} kN</bdi>
          </div>
          <input
            type="range"
            min={10}
            max={100}
            step={5}
            value={force1}
            aria-label={isFa ? 'تنظیم بزرگی نیروی اول F1 بر حسب کیلونیوتن' : 'Adjust force F1 in kilonewtons'}
            onChange={(e) => {
              onManualTakeover();
              setForce1(Number(e.target.value));
              setTouched(true);
            }}
            className="w-full accent-[#0066D6] cursor-pointer"
          />
        </label>

        <label className="block space-y-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-2.5">
          <div className="flex items-center justify-between gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'زاویه θ' : 'Angle θ'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums text-teal-700 dark:text-teal-400">{fmtNum(sim.angleDeg, 0, isFa)}°</bdi>
          </div>
          <input
            type="range"
            min={0}
            max={70}
            step={5}
            value={angle}
            aria-label={isFa ? 'تنظیم زاویه نیروی اول بر حسب درجه' : 'Adjust angle theta in degrees'}
            onChange={(e) => {
              onManualTakeover();
              setAngle(Number(e.target.value));
              setTouched(true);
            }}
            className="w-full accent-teal-600 cursor-pointer"
          />
        </label>

        <label className="block space-y-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-2.5">
          <div className="flex items-center justify-between gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'نیروی مقابل F₂' : 'Opposing F₂'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums text-orange-600 dark:text-orange-400">{fmtNum(sim.force2KN, 0, isFa)} kN</bdi>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={2}
            value={force2}
            aria-label={isFa ? 'تنظیم نیروی مقابل F2 بر حسب کیلونیوتن' : 'Adjust opposing force F2 in kilonewtons'}
            onChange={(e) => {
              onManualTakeover();
              setForce2(Number(e.target.value));
              setTouched(true);
            }}
            className="w-full accent-orange-600 cursor-pointer"
          />
        </label>
      </div>

      <div className={`grid grid-cols-3 gap-2 text-center rounded-xl transition-colors ${activeCueZone === 'readout' ? 'ring-2 ring-[#0066D6]/35 p-1' : ''}`}>
        <div className="rounded-xl bg-slate-100/90 dark:bg-slate-800/70 px-2.5 py-2">
          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{isFa ? 'مؤلفه افقی Fₓ' : 'Horizontal Fx'}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">{fmtNum(sim.fx1, 1, isFa)} kN</div>
        </div>
        <div className="rounded-xl bg-slate-100/90 dark:bg-slate-800/70 px-2.5 py-2">
          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{isFa ? 'مؤلفه عمودی Fᵧ' : 'Vertical Fy'}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">{fmtNum(sim.fy1, 1, isFa)} kN</div>
        </div>
        <div className="rounded-xl bg-slate-100/90 dark:bg-slate-800/70 px-2.5 py-2">
          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{showMomentArm ? (isFa ? 'لنگر M = Fᵧ·d' : 'Moment M') : isFa ? 'برآیند ΣFₓ' : 'Net ΣFx'}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
            {showMomentArm ? `${fmtNum(sim.momentKNm, 1, isFa)} kN·m` : `${fmtNum(sim.sumFx, 1, isFa)} kN`}
          </div>
        </div>
      </div>
    </div>
  );
};

const StressStrainSimulator: React.FC<{
  preset: StressStrainStagePreset;
  basePreset: StressStrainStagePreset;
  stageKey: string;
  isFa: boolean;
  isAutoAnimating: boolean;
  manualOverride: boolean;
  activeCueZone: StageCueZone | null;
  onManualTakeover: () => void;
  onResumeAutoAnim: () => void;
}> = ({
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
  const [areaCm2, setAreaCm2] = useState(preset.areaCm2);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setLoadKN(basePreset.loadKN);
    setAreaCm2(basePreset.areaCm2);
    setTouched(false);
  }, [stageKey, basePreset]);

  useEffect(() => {
    if (!manualOverride) {
      setLoadKN(preset.loadKN);
      setAreaCm2(preset.areaCm2);
    }
  }, [preset, manualOverride]);

  const sim = useMemo(
    () => computeStressStrainState(loadKN, areaCm2, preset.modulusGPa, preset.yieldMPa),
    [loadKN, areaCm2, preset.modulusGPa, preset.yieldMPa]
  );

  const maxStrain = 5.2;
  const maxStress = 360;
  const toX = (eps: number) => 44 + (Math.min(eps, maxStrain) / maxStrain) * 292;
  const toY = (sig: number) => 168 - (Math.min(sig, maxStress) / maxStress) * 144;

  const curvePath = useMemo(
    () =>
      sim.curvePoints
        .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.strainMilli).toFixed(1)} ${toY(pt.stressMPa).toFixed(1)}`)
        .join(' '),
    [sim.curvePoints]
  );

  const opX = toX(sim.strainMilli);
  const opY = toY(sim.stressMPa);
  const yieldX = toX(sim.yieldStrainMilli);
  const yieldY = toY(sim.yieldMPa);
  const allowY = toY(sim.allowableMPa);

  const barThickness = Math.max(10, Math.min(24, 6 + sim.areaCm2 * 0.85));
  const stretchPx = Math.min(36, sim.strainMilli * 7.5);
  const dotColor = sim.regime === 'elastic' ? '#0D9488' : sim.regime === 'yielding' ? '#D97706' : '#DC2626';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-bold text-[#173B59] dark:text-slate-200 text-start">
          {isFa ? 'شبیه‌ساز زندهٔ منحنی تنش–کرنش (σ–ε) و کشیدگی میله' : 'Live Stress–Strain (σ–ε) Curve & Bar Stretch'}
        </div>
        <div className="flex items-center gap-2">
          {isAutoAnimating && !manualOverride && (
            <span className="text-[11px] font-semibold text-[#0066D6] dark:text-sky-400">
              {isFa ? 'حرکت خودکار' : 'Auto'}
            </span>
          )}
          {manualOverride && (
            <button
              type="button"
              onClick={onResumeAutoAnim}
              className="min-h-[36px] px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 text-[11px] font-bold text-[#0066D6] dark:text-sky-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <Play className="w-3 h-3" aria-hidden="true" />
              <span>{isFa ? 'ادامهٔ انیمیشن' : 'Resume'}</span>
            </button>
          )}
          {touched && (
            <button
              type="button"
              onClick={() => {
                setLoadKN(basePreset.loadKN);
                setAreaCm2(basePreset.areaCm2);
                setTouched(false);
                onResumeAutoAnim();
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0066D6] dark:text-sky-400 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isFa ? 'بازنشانی' : 'Reset'}</span>
            </button>
          )}
        </div>
      </div>

      <div
        className={`rounded-xl border bg-slate-50/90 dark:bg-[#0B1519] p-2.5 sm:p-3 space-y-2 transition-colors ${
          activeCueZone === 'simulator'
            ? 'border-[#0066D6] ring-2 ring-[#0066D6]/25'
            : 'border-slate-200/90 dark:border-slate-700/80'
        }`}
      >
        <svg viewBox="0 0 360 44" className="w-full h-auto block select-none" aria-hidden="true">
          <rect x={24} y={6} width={8} height={32} className="fill-slate-400 dark:fill-slate-600" rx={2} />
          <rect x={32} y={22 - barThickness / 2} width={185} height={barThickness} fill="none" stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeDasharray="4 3" strokeWidth="1.2" />
          <rect x={32} y={22 - barThickness / 2} width={185 + stretchPx} height={barThickness} rx={3} fill={dotColor} fillOpacity="0.22" stroke={dotColor} strokeWidth="2" />
          <line x1={217 + stretchPx} y1={22} x2={265 + stretchPx} y2={22} stroke={dotColor} strokeWidth="2.5" />
          <polygon points={`${265 + stretchPx},17 ${274 + stretchPx},22 ${265 + stretchPx},27`} fill={dotColor} />
          <text x={282 + Math.min(20, stretchPx * 0.5)} y={26} className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">P = {sim.loadKN} kN</text>
        </svg>

        <svg
          viewBox="0 0 360 194"
          className="w-full h-auto max-h-[225px] block select-none"
          role="img"
          aria-label={isFa ? `نمودار تنش کرنش در تنش ${sim.stressMPa.toFixed(0)} مگاپاسکال` : `Stress-strain curve at ${sim.stressMPa.toFixed(0)} MPa`}
        >
          <rect x={44} y={yieldY} width={Math.max(0, yieldX - 44)} height={168 - yieldY} fill="#0D9488" fillOpacity="0.08" />
          {[100, 200, 300].map((s) => (
            <g key={s}>
              <line x1={44} y1={toY(s)} x2={340} y2={toY(s)} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" />
              <text x={38} y={toY(s) + 3} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[9px] font-mono">{s}</text>
            </g>
          ))}
          <line x1={44} y1={168} x2={342} y2={168} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />
          <line x1={44} y1={16} x2={44} y2={168} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />
          <text x={48} y={24} className="fill-slate-600 dark:fill-slate-300 text-[10px] font-bold">σ (MPa)</text>
          <text x={340} y={185} textAnchor="end" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-bold">ε (‰)</text>
          <line x1={44} y1={allowY} x2={336} y2={allowY} stroke="#0066D6" strokeWidth="1.2" strokeDasharray="4 4" />
          <text x={334} y={allowY - 4} textAnchor="end" className="fill-[#0066D6] dark:fill-sky-400 text-[9px] font-semibold">σ_allow ≈ {sim.allowableMPa.toFixed(0)} MPa</text>
          <line x1={44} y1={yieldY} x2={yieldX} y2={yieldY} stroke="#D97706" strokeWidth="1.2" strokeDasharray="3 3" />
          <circle cx={yieldX} cy={yieldY} r={4} fill="#D97706" />
          <text x={yieldX + 6} y={yieldY - 5} className="fill-amber-700 dark:fill-amber-300 text-[9.5px] font-bold">σy = {sim.yieldMPa} MPa</text>
          <path d={curvePath} fill="none" stroke="#1E3A5F" className="dark:stroke-sky-400" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <line x1={44} y1={opY} x2={opX} y2={opY} stroke={dotColor} strokeWidth="1.4" strokeDasharray="3 3" />
          <line x1={opX} y1={opY} x2={opX} y2={168} stroke={dotColor} strokeWidth="1.4" strokeDasharray="3 3" />
          <circle cx={opX} cy={opY} r={6.5} fill={dotColor} stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      </div>

      <div
        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold text-start ${
          sim.regime === 'elastic'
            ? 'border-teal-200 dark:border-teal-800/60 bg-teal-50/85 dark:bg-teal-950/35 text-teal-900 dark:text-teal-200'
            : sim.regime === 'yielding'
              ? 'border-amber-200 dark:border-amber-800/60 bg-amber-50/85 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
              : 'border-rose-200 dark:border-rose-800/60 bg-rose-50/85 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
        }`}
      >
        {sim.regime === 'elastic' ? (
          <CheckCircle2 className="w-4 h-4 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
        ) : sim.regime === 'yielding' ? (
          <Zap className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
        ) : (
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
        )}
        <span>
          {sim.regime === 'elastic'
            ? isFa ? 'ناحیهٔ الاستیک (بازگشت‌پذیر)' : 'Elastic zone (recoverable)'
            : sim.regime === 'yielding'
              ? isFa ? 'آستانهٔ تسلیم (σ ≈ σy)' : 'Yield threshold (σ ≈ σy)'
              : isFa ? 'ناحیهٔ پلاستیک (تغییرشکل ماندگار)' : 'Plastic zone (permanent set)'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block space-y-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-3">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'بار کششی محوری (P)' : 'Axial load (P)'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums text-[#0066D6] dark:text-sky-400">{fmtNum(sim.loadKN, 0, isFa)} kN</bdi>
          </div>
          <input
            type="range"
            min={20}
            max={320}
            step={10}
            value={loadKN}
            aria-label={isFa ? 'تنظیم بار کششی محوری P بر حسب کیلونیوتن' : 'Adjust axial load P in kilonewtons'}
            onChange={(e) => {
              onManualTakeover();
              setLoadKN(Number(e.target.value));
              setTouched(true);
            }}
            className="w-full accent-[#0066D6] cursor-pointer"
          />
        </label>

        <label className="block space-y-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-[#111D22] p-3">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'مساحت مقطع میله (A)' : 'Cross-section area (A)'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums text-teal-700 dark:text-teal-400">{fmtNum(sim.areaCm2, 1, isFa)} cm²</bdi>
          </div>
          <input
            type="range"
            min={5}
            max={20}
            step={0.5}
            value={areaCm2}
            aria-label={isFa ? 'تنظیم مساحت سطح مقطع A بر حسب سانتی‌متر مربع' : 'Adjust cross-section area A in square cm'}
            onChange={(e) => {
              onManualTakeover();
              setAreaCm2(Number(e.target.value));
              setTouched(true);
            }}
            className="w-full accent-teal-600 cursor-pointer"
          />
        </label>
      </div>

      <div className={`grid grid-cols-3 gap-2 text-center rounded-xl transition-colors ${activeCueZone === 'readout' ? 'ring-2 ring-[#0066D6]/35 p-1' : ''}`}>
        <div className="rounded-xl bg-slate-100/90 dark:bg-slate-800/70 px-2.5 py-2">
          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{isFa ? 'تنش σ = P/A' : 'Stress σ'}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">{fmtNum(sim.stressMPa, 0, isFa)} MPa</div>
        </div>
        <div className="rounded-xl bg-slate-100/90 dark:bg-slate-800/70 px-2.5 py-2">
          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{isFa ? 'کرنش ε' : 'Strain ε'}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">{fmtNum(sim.strainMilli, 2, isFa)} ‰</div>
        </div>
        <div className="rounded-xl bg-slate-100/90 dark:bg-slate-800/70 px-2.5 py-2">
          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{isFa ? 'کشیدگی (L₀=1m)' : 'Stretch (1 m)'}</div>
          <div dir="ltr" className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">{fmtNum(sim.elongationMm, 2, isFa)} mm</div>
        </div>
      </div>
    </div>
  );
};

const noop = () => {};

export const PresentationSimulator: React.FC<SimulatorProps> = ({
  preset,
  basePreset,
  stageKey,
  isFa,
  isAutoAnimating = false,
  manualOverride = false,
  activeCueZone = null,
  onManualTakeover = noop,
  onResumeAutoAnim = noop,
}) => {
  const base = basePreset ?? preset;
  const common = {
    stageKey,
    isFa,
    isAutoAnimating,
    manualOverride,
    activeCueZone,
    onManualTakeover,
    onResumeAutoAnim,
  };

  if (preset.kind === 'derivative') {
    return (
      <DerivativeSimulator
        preset={preset}
        basePreset={base.kind === 'derivative' ? base : preset}
        {...common}
      />
    );
  }
  if (preset.kind === 'statics_equilibrium') {
    return (
      <StaticsEquilibriumSimulator
        preset={preset}
        basePreset={base.kind === 'statics_equilibrium' ? base : preset}
        {...common}
      />
    );
  }
  if (preset.kind === 'stress_strain') {
    return (
      <StressStrainSimulator
        preset={preset}
        basePreset={base.kind === 'stress_strain' ? base : preset}
        {...common}
      />
    );
  }
  if (preset.kind === 'limit_continuity') {
    return (
      <LimitContinuitySimulator
        preset={preset}
        basePreset={base.kind === 'limit_continuity' ? base : preset}
        {...common}
      />
    );
  }
  if (preset.kind === 'integral_riemann') {
    return (
      <IntegralRiemannSimulator
        preset={preset}
        basePreset={base.kind === 'integral_riemann' ? base : preset}
        {...common}
      />
    );
  }
  if (preset.kind === 'force_equilibrium_2d') {
    return (
      <ForceEquilibrium2DSimulator
        preset={preset}
        basePreset={base.kind === 'force_equilibrium_2d' ? base : preset}
        {...common}
      />
    );
  }
  if (preset.kind === 'truss_joints') {
    return (
      <TrussJointsSimulator
        preset={preset}
        basePreset={base.kind === 'truss_joints' ? base : preset}
        {...common}
      />
    );
  }
  if (preset.kind === 'beam_bending') {
    return (
      <BeamBendingSimulator
        preset={preset}
        basePreset={base.kind === 'beam_bending' ? base : preset}
        {...common}
      />
    );
  }
  return null;
};
