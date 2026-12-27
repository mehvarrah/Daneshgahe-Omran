import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { CH04_ANIMATION_SPECS } from '../../data/faculties/fac07/chopra_ch04_textbook_core';
import {
  computeDuhamelDecomposition,
  evalPulseForceNorm,
  evalPulseResponseNorm,
  evalPureImpulseApproxNorm,
  evalStepFiniteRiseNorm,
  simulateBasePulseGroundMotion,
  type PulseShapeKind,
} from '../../lib/chopra/chopra_ch04_textbook_physics';
import { RichMathText } from '../lesson/TextbookMath';

function useAnimationClock(running: boolean, periodSec: number): [number, () => void] {
  const [phase, setPhase] = useState(0.32);
  const lastTsRef = useRef<number | null>(null);
  const accumRef = useRef(0);

  useEffect(() => {
    if (!running) {
      lastTsRef.current = null;
      return;
    }
    let rafId = 0;
    const tick = (ts: number) => {
      if (lastTsRef.current !== null) {
        const dt = Math.min(0.1, (ts - lastTsRef.current) / 1000);
        accumRef.current += dt;
        // Throttle React state updates to ~30fps for smooth CPU/headless responsiveness
        if (accumRef.current >= 0.033) {
          const step = accumRef.current / periodSec;
          accumRef.current = 0;
          setPhase((prev) => (prev + step) % 1);
        }
      }
      lastTsRef.current = ts;
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [running, periodSec]);

  const reset = () => {
    accumRef.current = 0;
    lastTsRef.current = null;
    setPhase(0);
  };

  return [phase, reset];
}

function toPolyline(pts: { x: number; y: number }[]): string {
  return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

function springPath(x1: number, x2: number, y: number, coils = 7, amp = 7): string {
  const len = x2 - x1;
  const lead = 8;
  const body = Math.max(10, len - 2 * lead);
  const step = body / (coils * 2);
  let d = `M ${x1.toFixed(1)} ${y.toFixed(1)} L ${(x1 + lead).toFixed(1)} ${y.toFixed(1)}`;
  for (let i = 0; i < coils * 2; i++) {
    const px = x1 + lead + (i + 0.5) * step;
    const py = y + (i % 2 === 0 ? -amp : amp);
    d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  d += ` L ${(x2 - lead).toFixed(1)} ${y.toFixed(1)} L ${x2.toFixed(1)} ${y.toFixed(1)}`;
  return d;
}

const LabControlsHeader: React.FC<{
  running: boolean;
  onToggle: () => void;
  onReset: () => void;
  isFa: boolean;
  label: string;
}> = ({ running, onToggle, onReset, isFa, label }) => (
  <div className="flex items-center gap-2 shrink-0">
    <button
      type="button"
      onClick={onToggle}
      aria-label={`${running ? 'Pause' : 'Play'} ${label}`}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white transition-colors cursor-pointer"
    >
      {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
      <span>{running ? (isFa ? 'توقف' : 'Pause') : isFa ? 'پخش' : 'Play'}</span>
    </button>
    <button
      type="button"
      onClick={onReset}
      aria-label={`Reset ${label}`}
      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
    >
      <RotateCcw className="w-3.5 h-3.5" />
      <span>{isFa ? 'بازنشانی' : 'Reset'}</span>
    </button>
  </div>
);

// ---------------------------------------------------------------------------
// ANIMATION 1: Live Duhamel's Integral Convolution Builder
// ---------------------------------------------------------------------------

const DuhamelLiveLab: React.FC<{ isFa: boolean }> = ({ isFa }) => {
  const [running, setRunning] = useState(true);
  const [loadType, setLoadType] = useState<'bimodal' | 'blast' | 'ramp_decay'>('bimodal');
  const [numSlices, setNumSlices] = useState(10);
  const [zeta, setZeta] = useState(0.08);
  const [phase, resetClock] = useAnimationClock(running, 7.5);

  const tMax = 2.0;
  const tNow = Math.max(0.08, phase * tMax);
  const wn = 2 * Math.PI;

  const decomp = useMemo(() => {
    const pFn =
      loadType === 'bimodal'
        ? (t: number) =>
            t <= 1.25
              ? Math.max(0, Math.sin((Math.PI * t) / 1.25) + 0.4 * Math.sin((2.4 * Math.PI * t) / 1.25))
              : 0
        : loadType === 'blast'
          ? (t: number) => (t >= 0 ? Math.exp(-2.2 * t) : 0)
          : (t: number) => (t <= 0.4 ? t / 0.4 : t <= 1.4 ? Math.max(0, 1 - (t - 0.4) / 1.0) : 0);

    return computeDuhamelDecomposition({
      pFn,
      m: 1,
      k: wn * wn,
      zeta,
      tTarget: tNow,
      tMaxPlot: tMax,
      numSlices,
      plotSteps: 96,
    });
  }, [loadType, zeta, tNow, numSlices, wn]);

  const ox = 46;
  const pw = 480;
  const scaleX = (t: number) => ox + (t / tMax) * pw;
  const maxF = Math.max(0.5, ...decomp.forceGrid.map((v) => Math.abs(v)));
  const maxU = Math.max(0.005, ...decomp.uExactRef.map((v) => Math.abs(v)), ...decomp.uDuhamelApprox.map((v) => Math.abs(v)));

  const forcePts = decomp.tGrid.map((t, i) => ({ x: scaleX(t), y: 88 - (decomp.forceGrid[i] / maxF) * 58 }));
  const exactPts = decomp.tGrid.map((t, i) => ({ x: scaleX(t), y: 168 - (decomp.uExactRef[i] / maxU) * 46 }));
  const approxPts = decomp.tGrid
    .map((t, i) => ({ x: scaleX(t), y: 168 - (decomp.uDuhamelApprox[i] / maxU) * 46 }))
    .filter((_, i) => decomp.tGrid[i] <= tNow + 0.025);

  const dTau = tNow / numSlices;
  const relErr =
    Math.abs(decomp.uTargetExact) > 1e-4
      ? (Math.abs(decomp.uTargetApprox - decomp.uTargetExact) / Math.abs(decomp.uTargetExact)) * 100
      : 0;

  return (
    <div data-testid="ch04-anim-lab-0" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'bimodal' as const, fa: 'پالس مرکب دلخواه', en: 'Arbitrary Bimodal' },
            { id: 'blast' as const, fa: 'موج انفجار نمایی', en: 'Exponential Blast' },
            { id: 'ramp_decay' as const, fa: 'خیز و افت نامتقارن', en: 'Asymmetric Ramp-Decay' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setLoadType(opt.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                loadType === opt.id
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
              }`}
            >
              {isFa ? opt.fa : opt.en}
            </button>
          ))}
        </div>
        <LabControlsHeader
          running={running}
          onToggle={() => setRunning((r) => !r)}
          onReset={resetClock}
          isFa={isFa}
          label="Duhamel convolution lab"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <label className="flex flex-col gap-1 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70">
          <span className="font-semibold text-slate-700 dark:text-slate-200 flex justify-between">
            <span><RichMathText text={isFa ? 'تعداد نوارهای ضربه ($N$):' : 'Impulse slices ($N$):'} /></span>
            <span className="font-mono text-sky-700 dark:text-sky-300">{numSlices}</span>
          </span>
          <input
            type="range"
            min={4}
            max={24}
            step={1}
            value={numSlices}
            onChange={(e) => setNumSlices(Number(e.target.value))}
            className="accent-sky-600"
          />
        </label>

        <label className="flex flex-col gap-1 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70">
          <span className="font-semibold text-slate-700 dark:text-slate-200 flex justify-between">
            <span><RichMathText text={isFa ? 'نسبت میرایی لزج ($\\zeta$):' : 'Viscous damping ($\\zeta$):'} /></span>
            <span className="font-mono text-emerald-700 dark:text-emerald-300">{(zeta * 100).toFixed(0)}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={0.3}
            step={0.01}
            value={zeta}
            onChange={(e) => setZeta(Number(e.target.value))}
            className="accent-emerald-600"
          />
        </label>
      </div>

      <div className="rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200/85 dark:border-slate-700/75 p-2.5">
        <svg viewBox="0 0 560 232" className="w-full h-auto block" role="img" aria-label="Interactive Duhamel integral animation">
          {/* Top force plot */}
          <line x1={ox} y1="88" x2={ox + pw} y2="88" stroke="#64748b" strokeWidth="1.1" />
          <line x1={ox} y1="18" x2={ox} y2="92" stroke="#64748b" strokeWidth="1.1" />
          {decomp.slices.map((sl, idx) => {
            const x0 = scaleX(idx * dTau);
            const wBar = Math.max(1.5, (dTau / tMax) * pw - 1);
            const hBar = Math.max(0, (sl.forceVal / maxF) * 58);
            const isLatest = idx === decomp.slices.length - 1;
            return (
              <rect
                key={idx}
                x={x0}
                y={88 - hBar}
                width={wBar}
                height={hBar}
                fill={isLatest ? 'rgba(220,38,38,0.45)' : 'rgba(2,132,199,0.22)'}
                stroke={isLatest ? '#dc2626' : '#0284c7'}
                strokeWidth="1"
              />
            );
          })}
          <polyline points={toPolyline(forcePts)} fill="none" stroke="#0f172a" strokeWidth="1.9" />
          <text x={ox + 6} y="27" fontSize="9.5" fontWeight="700" fill="#0f172a">
            p(τ) sliced on [0, t] into N = {numSlices} impulse bars
          </text>

          {/* Moving cursor t */}
          <line x1={scaleX(tNow)} y1="16" x2={scaleX(tNow)} y2="216" stroke="#dc2626" strokeWidth="1.4" strokeDasharray="4 3" />
          <text x={Math.min(500, scaleX(tNow) + 5)} y="30" fontSize="9.5" fontWeight="700" fill="#dc2626">
            t/Tn = {tNow.toFixed(2)}
          </text>

          {/* Bottom response plot */}
          <line x1={ox} y1="168" x2={ox + pw} y2="168" stroke="#64748b" strokeWidth="1.1" />
          <line x1={ox} y1="112" x2={ox} y2="216" stroke="#64748b" strokeWidth="1.1" />
          {decomp.slices.map((sl, idx) => {
            const pts = decomp.tGrid
              .map((t, i) => ({ x: scaleX(t), y: 168 - (sl.trace[i] / maxU) * 46 }))
              .filter((_, i) => decomp.tGrid[i] >= sl.tauMid && decomp.tGrid[i] <= tNow + 0.025);
            if (pts.length < 2) return null;
            return (
              <polyline
                key={idx}
                points={toPolyline(pts)}
                fill="none"
                stroke={idx === decomp.slices.length - 1 ? '#dc2626' : '#94a3b8'}
                strokeWidth={idx === decomp.slices.length - 1 ? 1.6 : 0.9}
                strokeOpacity={0.7}
              />
            );
          })}
          <polyline points={toPolyline(exactPts)} fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="5 3" />
          {approxPts.length > 1 && (
            <polyline points={toPolyline(approxPts)} fill="none" stroke="#059669" strokeWidth="2.5" />
          )}
          <circle
            cx={scaleX(tNow)}
            cy={168 - (decomp.uTargetApprox / maxU) * 46}
            r="4.2"
            fill="#059669"
            stroke="#ffffff"
            strokeWidth="1.5"
          />
          <text x={ox + 6} y="122" fontSize="9.5" fontWeight="700" fill="#065f46">
            Green: Duhamel Sum Σ Δuj(t) · Dashed: Exact RK4
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs font-mono" dir="ltr">
        <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/75 dark:border-slate-700/70 text-center">
          <div className="text-[10px] text-slate-500"><RichMathText text="$t / T_n$" /></div>
          <div className="font-bold text-slate-900 dark:text-slate-100">{tNow.toFixed(2)}</div>
        </div>
        <div className="p-2 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/75 dark:border-emerald-800/60 text-center">
          <div className="text-[10px] text-emerald-700 dark:text-emerald-300"><RichMathText text="$u_{\\text{Duhamel}} / u_{\\text{st}}$" /></div>
          <div className="font-bold text-emerald-800 dark:text-emerald-200">{(decomp.uTargetApprox * wn * wn).toFixed(3)}</div>
        </div>
        <div className="p-2 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/75 dark:border-amber-800/60 text-center">
          <div className="text-[10px] text-amber-700 dark:text-amber-300">Slice Error</div>
          <div className="font-bold text-amber-800 dark:text-amber-200">{Math.min(99.9, relErr).toFixed(1)}%</div>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// ANIMATION 2: Sudden Step vs. Finite Rise Time MSD Rig
// ---------------------------------------------------------------------------

const StepRiseTimeLab: React.FC<{ isFa: boolean }> = ({ isFa }) => {
  const [running, setRunning] = useState(false);
  const [trRatio, setTrRatio] = useState(0.0);
  const [zeta, setZeta] = useState(0.05);
  const [phase, resetClock] = useAnimationClock(running, 7.0);

  const wn = 2 * Math.PI;
  const tMax = 4.0;
  const tNow = phase * tMax;

  const { pts, peakRd, residualAmp } = useMemo(() => {
    const out: { t: number; u: number; f: number }[] = [];
    let maxV = 0;
    let maxPost = 0;
    let minPost = 10;
    for (let i = 0; i <= 200; i++) {
      const t = (i / 200) * tMax;
      const u = evalStepFiniteRiseNorm(t, trRatio, wn, zeta);
      const f = trRatio <= 1e-4 ? (t > 0 ? 1 : 0) : Math.min(1, t / trRatio);
      out.push({ t, u, f });
      if (u > maxV) maxV = u;
      if (t >= Math.max(trRatio, 0.2) + 0.05 && t <= tMax) {
        if (u > maxPost) maxPost = u;
        if (u < minPost) minPost = u;
      }
    }
    return {
      pts: out,
      peakRd: maxV,
      residualAmp: maxPost > minPost ? 0.5 * (maxPost - minPost) : 0,
    };
  }, [trRatio, zeta, wn]);

  const uNow = evalStepFiniteRiseNorm(tNow, trRatio, wn, zeta);
  const fNow = trRatio <= 1e-4 ? (tNow > 0 ? 1 : 0) : Math.min(1, tNow / trRatio);

  // Mechanical rig left (x: 16..205), time chart right (x: 235..545)
  const massX = 95 + uNow * 34; // static u=1 => 129, peak u=2 => 163
  const ox = 250;
  const pw = 290;
  const baseY = 186;
  const unitY = 66;
  const respPoly = pts.map((p) => ({ x: ox + (p.t / tMax) * pw, y: baseY - p.u * unitY }));
  const forcePoly = pts.map((p) => ({ x: ox + (p.t / tMax) * pw, y: baseY - p.f * unitY }));

  return (
    <div data-testid="ch04-anim-lab-1" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { v: 0, fa: 'پله ناگهانی (0)', en: 'Sudden (0)' },
            { v: 0.5, fa: 'خیز میانی (0.5)', en: 'Mid Rise (0.5)' },
            { v: 1.0, fa: 'توقف نوسان (1.0)', en: 'Zero Residual (1.0)' },
            { v: 3.0, fa: 'شبه‌استاتیک (3.0)', en: 'Quasi-Static (3.0)' },
          ].map((pr) => (
            <button
              key={pr.v}
              type="button"
              onClick={() => setTrRatio(pr.v)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                Math.abs(trRatio - pr.v) < 0.02
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
              }`}
            >
              {isFa ? pr.fa : pr.en}
            </button>
          ))}
        </div>
        <LabControlsHeader
          running={running}
          onToggle={() => setRunning((r) => !r)}
          onReset={resetClock}
          isFa={isFa}
          label="Step finite rise lab"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <label className="flex flex-col gap-1 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70">
          <span className="font-semibold text-slate-700 dark:text-slate-200 flex justify-between">
            <span><RichMathText text={isFa ? 'نسبت زمان خیز ($t_r / T_n$):' : 'Rise-time ratio ($t_r / T_n$):'} /></span>
            <span className="font-mono text-sky-700 dark:text-sky-300">{trRatio.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0}
            max={3}
            step={0.05}
            value={trRatio}
            onChange={(e) => setTrRatio(Number(e.target.value))}
            className="accent-sky-600"
          />
        </label>
        <label className="flex flex-col gap-1 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70">
          <span className="font-semibold text-slate-700 dark:text-slate-200 flex justify-between">
            <span><RichMathText text={isFa ? 'نسبت میرایی ($\\zeta$):' : 'Damping ratio ($\\zeta$):'} /></span>
            <span className="font-mono text-emerald-700 dark:text-emerald-300">{(zeta * 100).toFixed(0)}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={0.3}
            step={0.01}
            value={zeta}
            onChange={(e) => setZeta(Number(e.target.value))}
            className="accent-emerald-600"
          />
        </label>
      </div>

      <div className="rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200/85 dark:border-slate-700/75 p-2.5">
        <svg viewBox="0 0 560 220" className="w-full h-auto block" role="img" aria-label="Step and finite rise MSD animation">
          {/* Left: Mechanical MSD Rig */}
          <rect x="14" y="42" width="10" height="114" fill="#cbd5e1" stroke="#475569" strokeWidth="1.4" />
          <line x1="14" y1="156" x2="215" y2="156" stroke="#475569" strokeWidth="2" />
          {/* Static equilibrium marker line */}
          <line x1="148" y1="34" x2="148" y2="162" stroke="#d97706" strokeWidth="1.3" strokeDasharray="3 3" />
          <text x="148" y="27" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#b45309">u = ust</text>
          {/* Origin u=0 */}
          <line x1="114" y1="34" x2="114" y2="162" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2 3" />
          <text x="114" y="27" textAnchor="middle" fontSize="8.5" fill="#64748b">0</text>
          {/* Spring & Damper */}
          <path d={springPath(24, massX, 82, 6, 7)} fill="none" stroke="#0284c7" strokeWidth="2" />
          <line x1="24" y1="124" x2={massX} y2="124" stroke="#0f766e" strokeWidth="2" strokeDasharray="6 3" />
          {/* Mass block */}
          <rect x={massX} y="62" width="38" height="82" rx="6" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2" />
          <text x={massX + 19} y="108" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1e3a8a">m</text>
          <circle cx={massX + 10} cy="150" r="4.5" fill="#cbd5e1" stroke="#475569" strokeWidth="1.3" />
          <circle cx={massX + 28} cy="150" r="4.5" fill="#cbd5e1" stroke="#475569" strokeWidth="1.3" />
          {/* Applied Force Vector */}
          {fNow > 0.02 && (
            <line
              x1={massX + 38}
              y1="103"
              x2={Math.min(220, massX + 38 + fNow * 32)}
              y2="103"
              stroke="#dc2626"
              strokeWidth="2.8"
            />
          )}
          <text x="112" y="182" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
            Live SDOF Block (u/ust = {uNow.toFixed(2)})
          </text>

          {/* Right: Synchronized Time Plot */}
          <line x1={ox} y1={baseY} x2={ox + pw} y2={baseY} stroke="#475569" strokeWidth="1.2" />
          <line x1={ox} y1="26" x2={ox} y2={baseY} stroke="#475569" strokeWidth="1.2" />
          <line x1={ox} y1={baseY - unitY} x2={ox + pw} y2={baseY - unitY} stroke="#d97706" strokeDasharray="4 3" strokeWidth="1.1" />
          <line x1={ox} y1={baseY - 2 * unitY} x2={ox + pw} y2={baseY - 2 * unitY} stroke="#e2e8f0" strokeWidth="1" />
          <text x={ox - 5} y={baseY - unitY + 3} textAnchor="end" fontSize="9" fill="#b45309">1.0</text>
          <text x={ox - 5} y={baseY - 2 * unitY + 3} textAnchor="end" fontSize="9" fill="#475569">2.0</text>
          <polyline points={toPolyline(forcePoly)} fill="none" stroke="#dc2626" strokeWidth="1.5" strokeDasharray="4 2" />
          <polyline points={toPolyline(respPoly)} fill="none" stroke="#0284c7" strokeWidth="2.3" />
          <circle cx={ox + (tNow / tMax) * pw} cy={baseY - uNow * unitY} r="4.5" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
          <text x={ox + pw / 2} y="206" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#334155">
            t / Tn (Blue: u/ust · Red dashed: p/F0)
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs font-mono" dir="ltr">
        <div className="p-2 rounded-lg bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/75 dark:border-sky-800/60 text-center">
          <div className="text-[10px] text-sky-700 dark:text-sky-300">Peak Rd</div>
          <div className="font-bold text-sky-900 dark:text-sky-100">{peakRd.toFixed(3)}</div>
        </div>
        <div className="p-2 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/75 dark:border-amber-800/60 text-center">
          <div className="text-[10px] text-amber-700 dark:text-amber-300">Overshoot</div>
          <div className="font-bold text-amber-900 dark:text-amber-100">{Math.max(0, (peakRd - 1) * 100).toFixed(1)}%</div>
        </div>
        <div className="p-2 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/75 dark:border-emerald-800/60 text-center">
          <div className="text-[10px] text-emerald-700 dark:text-emerald-300">Residual Swing</div>
          <div className="font-bold text-emerald-900 dark:text-emerald-100">±{residualAmp.toFixed(3)}</div>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// ANIMATION 3: Live 3-Pulse Comparator (Equal Amplitude vs. Equal Impulse)
// ---------------------------------------------------------------------------

const ThreePulseComparatorLab: React.FC<{ isFa: boolean }> = ({ isFa }) => {
  const [running, setRunning] = useState(false);
  const [matchMode, setMatchMode] = useState<'amplitude' | 'impulse'>('amplitude');
  const [tdRatio, setTdRatio] = useState(0.55);
  const [zeta, setZeta] = useState(0.02);
  const [phase, resetClock] = useAnimationClock(running, 7.0);

  const wn = 2 * Math.PI;
  const tMax = 2.2;
  const tNow = phase * tMax;

  const pulseDefs: { kind: PulseShapeKind; color: string; nameFa: string; nameEn: string; impMult: number }[] = [
    { kind: 'rectangular', color: '#dc2626', nameFa: 'مستطیلی', nameEn: 'Rectangular', impMult: 1 },
    { kind: 'half_sine', color: '#0284c7', nameFa: 'نیم‌سینوسی', nameEn: 'Half-Sine', impMult: Math.PI / 2 },
    { kind: 'triangular', color: '#059669', nameFa: 'مثلثی متقارن', nameEn: 'Triangular', impMult: 2 },
  ];

  const data = useMemo(() => {
    return pulseDefs.map((p) => {
      const mult = matchMode === 'amplitude' ? 1 : p.impMult;
      const forcePts: { t: number; f: number }[] = [];
      const respPts: { t: number; u: number }[] = [];
      let peak = 0;
      let peakInFree = false;
      for (let i = 0; i <= 160; i++) {
        const t = (i / 160) * tMax;
        const f = mult * evalPulseForceNorm(p.kind, t, tdRatio);
        const u = mult * evalPulseResponseNorm(p.kind, t, tdRatio, wn, zeta);
        forcePts.push({ t, f });
        respPts.push({ t, u });
        if (Math.abs(u) > peak) {
          peak = Math.abs(u);
          peakInFree = t > tdRatio + 0.01;
        }
      }
      return { ...p, mult, forcePts, respPts, peak, peakInFree };
    });
  }, [matchMode, tdRatio, zeta, wn]);

  const ox = 48;
  const pw = 480;
  const maxResp = Math.max(1.5, ...data.map((d) => d.peak * 1.12));
  const maxForce = matchMode === 'amplitude' ? 1.15 : 2.15;

  return (
    <div data-testid="ch04-anim-lab-2" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setMatchMode('amplitude')}
            className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              matchMode === 'amplitude'
                ? 'bg-sky-600 text-white border-sky-600'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
            }`}
          >
            <RichMathText text={isFa ? 'دامنه برابر ($F_0$ یکسان)' : 'Equal Amplitude ($F_0$)'} />
          </button>
          <button
            type="button"
            onClick={() => setMatchMode('impulse')}
            className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              matchMode === 'impulse'
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
            }`}
          >
            <RichMathText text={isFa ? 'تکانه کل برابر ($I$ یکسان)' : 'Equal Impulse ($I$)'} />
          </button>
        </div>
        <LabControlsHeader
          running={running}
          onToggle={() => setRunning((r) => !r)}
          onReset={resetClock}
          isFa={isFa}
          label="Three pulse comparator"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <label className="flex flex-col gap-1 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70">
          <span className="font-semibold text-slate-700 dark:text-slate-200 flex justify-between">
            <span><RichMathText text={isFa ? 'نسبت مدت پالس ($t_d / T_n$):' : 'Pulse duration ratio ($t_d / T_n$):'} /></span>
            <span className="font-mono text-sky-700 dark:text-sky-300">{tdRatio.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0.1}
            max={1.6}
            step={0.05}
            value={tdRatio}
            onChange={(e) => setTdRatio(Number(e.target.value))}
            className="accent-sky-600"
          />
        </label>
        <label className="flex flex-col gap-1 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70">
          <span className="font-semibold text-slate-700 dark:text-slate-200 flex justify-between">
            <span><RichMathText text={isFa ? 'نسبت میرایی ($\\zeta$):' : 'Damping ratio ($\\zeta$):'} /></span>
            <span className="font-mono text-emerald-700 dark:text-emerald-300">{(zeta * 100).toFixed(0)}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={0.25}
            step={0.01}
            value={zeta}
            onChange={(e) => setZeta(Number(e.target.value))}
            className="accent-emerald-600"
          />
        </label>
      </div>

      <div className="rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200/85 dark:border-slate-700/75 p-2.5">
        <svg viewBox="0 0 560 225" className="w-full h-auto block" role="img" aria-label="Three pulse live comparator">
          {/* Forced phase shaded band */}
          <rect x={ox} y="16" width={(tdRatio / tMax) * pw} height="192" fill="rgba(14,165,233,0.06)" />
          <line x1={ox + (tdRatio / tMax) * pw} y1="16" x2={ox + (tdRatio / tMax) * pw} y2="208" stroke="#0284c7" strokeDasharray="4 3" strokeWidth="1.2" />
          <text x={ox + (tdRatio / tMax) * pw + 4} y="27" fontSize="8.8" fontWeight="700" fill="#0369a1">
            End of Pulse (td = {tdRatio.toFixed(2)} Tn) → Free Vibration
          </text>

          {/* Top: Force waveforms */}
          <line x1={ox} y1="74" x2={ox + pw} y2="74" stroke="#64748b" strokeWidth="1.1" />
          {data.map((d) => (
            <polyline
              key={d.kind}
              points={toPolyline(d.forcePts.map((pt) => ({ x: ox + (pt.t / tMax) * pw, y: 74 - (pt.f / maxForce) * 48 })))}
              fill="none"
              stroke={d.color}
              strokeWidth="1.8"
            />
          ))}

          {/* Bottom: Response waveforms */}
          <line x1={ox} y1="148" x2={ox + pw} y2="148" stroke="#475569" strokeWidth="1.2" />
          <line x1={ox} y1="88" x2={ox} y2="208" stroke="#475569" strokeWidth="1.2" />
          {data.map((d) => {
            const curU = d.mult * evalPulseResponseNorm(d.kind, tNow, tdRatio, wn, zeta);
            return (
              <g key={d.kind}>
                <polyline
                  points={toPolyline(d.respPts.map((pt) => ({ x: ox + (pt.t / tMax) * pw, y: 148 - (pt.u / maxResp) * 52 })))}
                  fill="none"
                  stroke={d.color}
                  strokeWidth="2.1"
                />
                <circle
                  cx={ox + (tNow / tMax) * pw}
                  cy={148 - (curU / maxResp) * 52}
                  r="4"
                  fill={d.color}
                  stroke="#ffffff"
                  strokeWidth="1.4"
                />
              </g>
            );
          })}
          <line x1={ox + (tNow / tMax) * pw} y1="16" x2={ox + (tNow / tMax) * pw} y2="208" stroke="#334155" strokeWidth="1" strokeDasharray="2 2" />
          <text x={ox + pw / 2} y="220" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#334155">
            Normalized Time t / Tn ({matchMode === 'amplitude' ? 'Equal F0' : 'Equal Total Impulse I'})
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs">
        {data.map((d) => (
          <div
            key={d.kind}
            className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/75 dark:border-slate-700/70 text-center"
          >
            <div className="font-bold text-[11px]" style={{ color: d.color }}>
              {isFa ? d.nameFa : d.nameEn}
            </div>
            <div className="font-mono font-bold text-slate-900 dark:text-slate-100 mt-0.5" dir="ltr">
              Peak = {d.peak.toFixed(2)}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400">
              {d.peakInFree
                ? isFa
                  ? 'قله در فاز آزاد'
                  : 'Peak in Free Phase'
                : isFa
                  ? 'قله در فاز اجباری'
                  : 'Peak in Forced Phase'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// ANIMATION 4: Short-Pulse Impulse Approximation Convergence Lab
// ---------------------------------------------------------------------------

const ShortPulseConvergenceLab: React.FC<{ isFa: boolean }> = ({ isFa }) => {
  const [running, setRunning] = useState(false);
  const [tdRatio, setTdRatio] = useState(0.22);
  const [zeta, setZeta] = useState(0.04);
  const [phase, resetClock] = useAnimationClock(running, 6.5);

  const wn = 2 * Math.PI;
  const tMax = 1.8;
  const tNow = phase * tMax;
  const isShortValid = tdRatio <= 0.25 + 1e-6;

  // Fixed total impulse I = F0_ref * td_ref -> normalize by pure-impulse peak I / (m ωn)
  const { purePts, shapes, errors } = useMemo(() => {
    const purePeak = Math.max(1e-6, 2 * Math.PI * tdRatio * Math.exp((-zeta * Math.PI) / (2 * Math.sqrt(1 - zeta * zeta))));
    const pure: { t: number; v: number }[] = [];
    for (let i = 0; i <= 160; i++) {
      const t = (i / 160) * tMax;
      pure.push({ t, v: evalPureImpulseApproxNorm('rectangular', t, tdRatio, wn, zeta) / purePeak });
    }
    const defs: { kind: PulseShapeKind; mult: number; color: string; fa: string; en: string }[] = [
      { kind: 'rectangular', mult: 1, color: '#dc2626', fa: 'مستطیلی', en: 'Rect' },
      { kind: 'half_sine', mult: Math.PI / 2, color: '#0284c7', fa: 'نیم‌سینوسی', en: 'Half-Sine' },
      { kind: 'triangular', mult: 2, color: '#059669', fa: 'مثلثی', en: 'Triangular' },
    ];
    const sh = defs.map((d) => {
      const pts: { t: number; v: number }[] = [];
      let peakExact = 0;
      for (let i = 0; i <= 160; i++) {
        const t = (i / 160) * tMax;
        const v = (d.mult * evalPulseResponseNorm(d.kind, t, tdRatio, wn, zeta)) / purePeak;
        pts.push({ t, v });
        if (Math.abs(v) > peakExact) peakExact = Math.abs(v);
      }
      const errPct = peakExact > 1e-6 ? ((1 - peakExact) / peakExact) * 100 : 0;
      return { ...d, pts, errPct };
    });
    return { purePts: pure, shapes: sh, errors: sh.map((s) => ({ ...s })) };
  }, [tdRatio, zeta, wn]);

  const ox = 48;
  const pw = 480;
  const cy = 116;

  return (
    <div data-testid="ch04-anim-lab-3" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {[0.1, 0.25, 0.55, 1.1].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setTdRatio(v)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                Math.abs(tdRatio - v) < 0.02
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
              }`}
            >
              td/Tn = {v.toFixed(2)}
            </button>
          ))}
        </div>
        <LabControlsHeader
          running={running}
          onToggle={() => setRunning((r) => !r)}
          onReset={resetClock}
          isFa={isFa}
          label="Short pulse convergence lab"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <label className="flex flex-col gap-1 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70">
          <span className="font-semibold text-slate-700 dark:text-slate-200 flex justify-between">
            <span><RichMathText text={isFa ? 'نسبت مدت پالس ($t_d / T_n$):' : 'Duration ratio ($t_d / T_n$):'} /></span>
            <span className={`font-mono font-bold ${isShortValid ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
              {tdRatio.toFixed(2)} ({isShortValid ? (isFa ? 'معتبر ≤ 0.25' : 'Valid ≤ 0.25') : isFa ? 'نامعتبر > 0.25' : 'Invalid > 0.25'})
            </span>
          </span>
          <input
            type="range"
            min={0.05}
            max={1.4}
            step={0.01}
            value={tdRatio}
            onChange={(e) => setTdRatio(Number(e.target.value))}
            className="accent-amber-600"
          />
        </label>
        <label className="flex flex-col gap-1 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70">
          <span className="font-semibold text-slate-700 dark:text-slate-200 flex justify-between">
            <span><RichMathText text={isFa ? 'نسبت میرایی ($\\zeta$):' : 'Damping ratio ($\\zeta$):'} /></span>
            <span className="font-mono text-sky-700 dark:text-sky-300">{(zeta * 100).toFixed(0)}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={0.2}
            step={0.01}
            value={zeta}
            onChange={(e) => setZeta(Number(e.target.value))}
            className="accent-sky-600"
          />
        </label>
      </div>

      <div className="rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200/85 dark:border-slate-700/75 p-2.5">
        <svg viewBox="0 0 560 220" className="w-full h-auto block" role="img" aria-label="Short pulse impulse approximation convergence">
          <rect x={ox} y="20" width={Math.min(pw, (tdRatio / tMax) * pw)} height="184" fill={isShortValid ? 'rgba(16,185,129,0.09)' : 'rgba(225,29,72,0.08)'} />
          <line x1={ox} y1={cy} x2={ox + pw} y2={cy} stroke="#64748b" strokeWidth="1.2" />
          <line x1={ox} y1="20" x2={ox} y2="204" stroke="#64748b" strokeWidth="1.2" />
          <polyline
            points={toPolyline(purePts.map((pt) => ({ x: ox + (pt.t / tMax) * pw, y: cy - pt.v * 76 })))}
            fill="none"
            stroke="#0f172a"
            strokeWidth="2.4"
            strokeDasharray="6 3"
          />
          {shapes.map((sh) => (
            <polyline
              key={sh.kind}
              points={toPolyline(sh.pts.map((pt) => ({ x: ox + (pt.t / tMax) * pw, y: cy - pt.v * 76 })))}
              fill="none"
              stroke={sh.color}
              strokeWidth="2"
            />
          ))}
          <line x1={ox + (tNow / tMax) * pw} y1="20" x2={ox + (tNow / tMax) * pw} y2="204" stroke="#475569" strokeWidth="1" strokeDasharray="2 2" />
          <text x={ox + pw / 2} y="216" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#334155">
            Dashed Black: Pure Impulse I·h(t) · Colored: Exact Equal-Impulse Responses
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs">
        {errors.map((e) => (
          <div
            key={e.kind}
            className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/75 dark:border-slate-700/70 text-center"
          >
            <div className="font-bold text-[11px]" style={{ color: e.color }}>
              {isFa ? `خطای تقریب (${e.fa})` : `${e.en} Approx Error`}
            </div>
            <div className="font-mono font-bold text-slate-900 dark:text-slate-100 mt-0.5" dir="ltr">
              {e.errPct >= 0 ? `+${e.errPct.toFixed(1)}%` : `${e.errPct.toFixed(1)}%`}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// ANIMATION 5: Base Ground-Motion Kinematics (u_g, Relative u & Absolute u^t)
// ---------------------------------------------------------------------------

const BaseGroundMotionLab: React.FC<{ isFa: boolean }> = ({ isFa }) => {
  const [running, setRunning] = useState(false);
  const [tpRatio, setTpRatio] = useState(0.75);
  const [ag0, setAg0] = useState(3.5);
  const [zeta, setZeta] = useState(0.06);
  const [phase, resetClock] = useAnimationClock(running, 7.5);

  const Tn = 1.0;
  const wn = 2 * Math.PI / Tn;
  const duration = 2.6;

  const samples = useMemo(
    () =>
      simulateBasePulseGroundMotion({
        ag0,
        pulsePeriodTp: tpRatio * Tn,
        omegaN: wn,
        zeta,
        duration,
        steps: 150,
      }),
    [ag0, tpRatio, wn, zeta]
  );

  const idx = Math.min(samples.length - 1, Math.floor(phase * (samples.length - 1)));
  const cur = samples[idx] ?? samples[0];
  const maxDisp = Math.max(
    0.02,
    ...samples.map((s) => Math.max(Math.abs(s.ug), Math.abs(s.uRel), Math.abs(s.uAbs)))
  );

  // Frame kinematics on left (x: 10..215)
  const centerBase = 104;
  const pxScale = 36 / maxDisp;
  const gx = centerBase + cur.ug * pxScale;
  const rx = centerBase + cur.uAbs * pxScale;

  // Time traces on right (x: 245..545)
  const ox = 248;
  const pw = 294;
  const cy = 128;
  const scaleX = (t: number) => ox + (t / duration) * pw;
  const ugPoly = samples.map((s) => ({ x: scaleX(s.t), y: cy - (s.ug / maxDisp) * 62 }));
  const relPoly = samples.map((s) => ({ x: scaleX(s.t), y: cy - (s.uRel / maxDisp) * 62 }));
  const absPoly = samples.map((s) => ({ x: scaleX(s.t), y: cy - (s.uAbs / maxDisp) * 62 }));

  return (
    <div data-testid="ch04-anim-lab-4" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          <RichMathText
            text={
              isFa
                ? 'پالس شتاب زمین تمام‌سینوسی با جابه‌جایی ماندگار $D_g$ — تفکیک زنده $u(t)$ از $u^t(t)$'
                : 'Full-cycle ground accel pulse with permanent offset $D_g$ — live $u(t)$ vs. $u^t(t)$'
            }
          />
        </div>
        <LabControlsHeader
          running={running}
          onToggle={() => setRunning((r) => !r)}
          onReset={resetClock}
          isFa={isFa}
          label="Base ground motion lab"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <label className="flex flex-col gap-1 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-xl border border-slate-200/80 dark:border-slate-700/70">
          <span className="font-semibold text-slate-700 dark:text-slate-200 flex justify-between">
            <span><RichMathText text="$T_p / T_n$:" /></span>
            <span className="font-mono text-sky-700 dark:text-sky-300">{tpRatio.toFixed(2)}</span>
          </span>
          <input type="range" min={0.35} max={1.6} step={0.05} value={tpRatio} onChange={(e) => setTpRatio(Number(e.target.value))} className="accent-sky-600" />
        </label>
        <label className="flex flex-col gap-1 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-xl border border-slate-200/80 dark:border-slate-700/70">
          <span className="font-semibold text-slate-700 dark:text-slate-200 flex justify-between">
            <span><RichMathText text="$a_{g0}$ (m/s²):" /></span>
            <span className="font-mono text-amber-700 dark:text-amber-300">{ag0.toFixed(1)}</span>
          </span>
          <input type="range" min={1.0} max={6.0} step={0.5} value={ag0} onChange={(e) => setAg0(Number(e.target.value))} className="accent-amber-600" />
        </label>
        <label className="flex flex-col gap-1 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-xl border border-slate-200/80 dark:border-slate-700/70">
          <span className="font-semibold text-slate-700 dark:text-slate-200 flex justify-between">
            <span><RichMathText text="$\\zeta$:" /></span>
            <span className="font-mono text-emerald-700 dark:text-emerald-300">{(zeta * 100).toFixed(0)}%</span>
          </span>
          <input type="range" min={0} max={0.25} step={0.01} value={zeta} onChange={(e) => setZeta(Number(e.target.value))} className="accent-emerald-600" />
        </label>
      </div>

      <div className="rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200/85 dark:border-slate-700/75 p-2.5">
        <svg viewBox="0 0 560 225" className="w-full h-auto block" role="img" aria-label="Base ground motion portal frame animation">
          {/* Fixed world reference vertical axis */}
          <line x1={centerBase} y1="22" x2={centerBase} y2="188" stroke="#cbd5e1" strokeDasharray="3 3" strokeWidth="1.2" />
          <text x={centerBase} y="16" textAnchor="middle" fontSize="8.5" fill="#64748b">Fixed Reference (x=0)</text>

          {/* Moving Ground Slab */}
          <rect x={gx - 58} y="166" width="116" height="16" rx="4" fill="#cbd5e1" stroke="#475569" strokeWidth="1.6" />
          <text x={gx} y="177" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#1e293b">Ground ug</text>

          {/* Flexible Portal Columns (cubic Bezier showing bending from gx to rx) */}
          <path
            d={`M ${gx - 34} 166 C ${gx - 34} 122, ${rx - 34} 112, ${rx - 34} 76`}
            fill="none"
            stroke="#dc2626"
            strokeWidth="3.2"
          />
          <path
            d={`M ${gx + 34} 166 C ${gx + 34} 122, ${rx + 34} 112, ${rx + 34} 76`}
            fill="none"
            stroke="#dc2626"
            strokeWidth="3.2"
          />

          {/* Roof Mass Slab */}
          <rect x={rx - 44} y="58" width="88" height="20" rx="5" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2" />
          <text x={rx} y="71.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1e3a8a">Roof Mass m</text>

          {/* Relative drift arrow u(t) between gx and rx */}
          <line x1={gx} y1="42" x2={rx} y2="42" stroke="#dc2626" strokeWidth="2.2" />
          <text x={(gx + rx) / 2} y="35" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#b91c1c">
            u (drift)
          </text>

          {/* Absolute offset arrow u^t(t) from centerBase to rx */}
          <line x1={centerBase} y1="202" x2={rx} y2="202" stroke="#0284c7" strokeWidth="2.2" />
          <text x={(centerBase + rx) / 2} y="214" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#0369a1">
            uᵗ = u + ug
          </text>

          {/* Right: Synchronized Time Histories */}
          <line x1={ox} y1={cy} x2={ox + pw} y2={cy} stroke="#475569" strokeWidth="1.2" />
          <line x1={ox} y1="28" x2={ox} y2="204" stroke="#475569" strokeWidth="1.2" />
          <polyline points={toPolyline(ugPoly)} fill="none" stroke="#64748b" strokeWidth="1.6" strokeDasharray="4 3" />
          <polyline points={toPolyline(relPoly)} fill="none" stroke="#dc2626" strokeWidth="2.2" />
          <polyline points={toPolyline(absPoly)} fill="none" stroke="#0284c7" strokeWidth="2.2" />
          <line x1={scaleX(cur.t)} y1="28" x2={scaleX(cur.t)} y2="204" stroke="#334155" strokeWidth="1" strokeDasharray="2 2" />
          <circle cx={scaleX(cur.t)} cy={cy - (cur.uRel / maxDisp) * 62} r="3.8" fill="#dc2626" />
          <circle cx={scaleX(cur.t)} cy={cy - (cur.uAbs / maxDisp) * 62} r="3.8" fill="#0284c7" />
          <text x={ox + pw / 2} y="216" textAnchor="middle" fontSize="9" fontWeight="700" fill="#334155">
            Gray: ug · Red: Relative u(t) · Blue: Absolute uᵗ(t)
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs font-mono" dir="ltr">
        <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/75 dark:border-slate-700/70 text-center">
          <div className="text-[10px] text-slate-500">Ground ug(t)</div>
          <div className="font-bold text-slate-800 dark:text-slate-100">{(cur.ug * 1000).toFixed(1)} mm</div>
        </div>
        <div className="p-2 rounded-lg bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/75 dark:border-rose-800/60 text-center">
          <div className="text-[10px] text-rose-700 dark:text-rose-300">Relative Drift u(t)</div>
          <div className="font-bold text-rose-900 dark:text-rose-100">{(cur.uRel * 1000).toFixed(1)} mm</div>
        </div>
        <div className="p-2 rounded-lg bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/75 dark:border-sky-800/60 text-center">
          <div className="text-[10px] text-sky-700 dark:text-sky-300">Absolute uᵗ(t)</div>
          <div className="font-bold text-sky-900 dark:text-sky-100">{(cur.uAbs * 1000).toFixed(1)} mm</div>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// MASTER ANIMATIONS SUITE WRAPPER
// ---------------------------------------------------------------------------

export const ChopraCh04InteractiveAnimations: React.FC<{ isFa: boolean }> = ({ isFa }) => {
  const labComponents = [
    <DuhamelLiveLab key="0" isFa={isFa} />,
    <StepRiseTimeLab key="1" isFa={isFa} />,
    <ThreePulseComparatorLab key="2" isFa={isFa} />,
    <ShortPulseConvergenceLab key="3" isFa={isFa} />,
    <BaseGroundMotionLab key="4" isFa={isFa} />,
  ];

  return (
    <div className="space-y-6">
      {CH04_ANIMATION_SPECS.map((spec) => (
        <section
          key={spec.id}
          className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white/95 dark:bg-slate-900/75 p-4 sm:p-5 space-y-3"
        >
          <div className="space-y-1">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100">
              <RichMathText text={isFa ? spec.titleFa : spec.titleEn} />
            </h3>
            <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
              <RichMathText text={isFa ? spec.objectiveFa : spec.objectiveEn} />
            </p>
          </div>

          {labComponents[spec.labIndex]}

          <div className="rounded-xl bg-sky-50/75 dark:bg-sky-950/25 border border-sky-200/75 dark:border-sky-800/50 px-3.5 py-2.5 text-xs text-sky-900 dark:text-sky-100 leading-relaxed">
            <span className="font-bold me-1.5">{isFa ? 'نکته فیزیکی:' : 'Physics Insight:'}</span>
            <RichMathText text={isFa ? spec.physicsTakeawayFa : spec.physicsTakeawayEn} />
          </div>
        </section>
      ))}
    </div>
  );
};
