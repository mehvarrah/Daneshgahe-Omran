import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import {
  BENCHMARK_CRATE_BASE,
  evaluateCoulombFriction,
  sampleFrictionCurve,
  stepCoulombFriction,
  type FrictionMotionState,
} from '../../lib/physics/coulomb_friction';
import { prefersReducedMotion } from '../../platform/webgl/motion_preferences';

interface PresetSpec {
  id: string;
  labelFa: string;
  labelEn: string;
  pullN: number;
  angleDeg: number;
  v0: number;
}

const PRESETS: readonly PresetSpec[] = [
  {
    id: 'rest_120',
    labelFa: 'سکون · ۱۲۰ N',
    labelEn: 'Rest · 120 N',
    pullN: 120,
    angleDeg: 0,
    v0: 0,
  },
  {
    id: 'impending_196',
    labelFa: 'حد لغزش · ۱۹۶٫۲ N',
    labelEn: 'Impending · 196.2 N',
    pullN: 196.2,
    angleDeg: 0,
    v0: 0,
  },
  {
    id: 'slip_250',
    labelFa: 'لغزش · ۲۵۰ N',
    labelEn: 'Slip · 250 N',
    pullN: 250,
    angleDeg: 0,
    v0: 0,
  },
  {
    id: 'decel_120',
    labelFa: 'کاهش سرعت تا توقف',
    labelEn: 'Decel to Stop',
    pullN: 120,
    angleDeg: 0,
    v0: 1.5,
  },
  {
    id: 'angle_30',
    labelFa: 'کابل مایل · ۳۰°',
    labelEn: 'Angled Pull · 30°',
    pullN: 250,
    angleDeg: 30,
    v0: 0,
  },
];

function fmt(value: number, fa: boolean, digits = 2): string {
  return value.toLocaleString(fa ? 'fa-IR' : 'en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function regimeBadge(regime: ReturnType<typeof evaluateCoulombFriction>['regime'], fa: boolean) {
  switch (regime) {
    case 'static_hold':
      return {
        label: fa ? 'تعادل ایستایی (ساکن)' : 'Static Equilibrium (At Rest)',
        cls: 'bg-emerald-500/15 text-emerald-800 border-emerald-500/40 dark:text-emerald-200',
      };
    case 'impending_limit':
      return {
        label: fa ? 'تعادل حدی (آستانهٔ لغزش — حرکت قطعی نیست)' : 'Impending Equilibrium (Limit — Not Definite Motion)',
        cls: 'bg-amber-500/15 text-amber-900 border-amber-500/40 dark:text-amber-200',
      };
    case 'kinetic_forward':
      return {
        label: fa ? 'لغزش رو به جلو (اصطکاک جنبشی)' : 'Sliding Forward (Kinetic Friction)',
        cls: 'bg-sky-500/15 text-sky-900 border-sky-500/40 dark:text-sky-200',
      };
    case 'kinetic_backward':
      return {
        label: fa ? 'لغزش رو به عقب (اصطکاک رو به جلو)' : 'Sliding Backward (Friction Points +x)',
        cls: 'bg-indigo-500/15 text-indigo-900 border-indigo-500/40 dark:text-indigo-200',
      };
    case 'frictionless_accel':
      return {
        label: fa ? 'سطح بدون اصطکاک' : 'Frictionless Motion',
        cls: 'bg-slate-500/15 text-slate-800 border-slate-500/40 dark:text-slate-200',
      };
    case 'lift_off':
      return {
        label: fa ? 'جدا شدن از سطح (تماس قطع شده!)' : 'Lift-Off (No Surface Contact!)',
        cls: 'bg-rose-500/15 text-rose-900 border-rose-500/40 dark:text-rose-200',
      };
  }
}

export default function FrictionNewtonLab({ fa }: { fa: boolean }) {
  const [massKg, setMassKg] = useState(BENCHMARK_CRATE_BASE.massKg);
  const [muS, setMuS] = useState(BENCHMARK_CRATE_BASE.muS);
  const [muK, setMuK] = useState(BENCHMARK_CRATE_BASE.muK);
  const [pullN, setPullN] = useState(BENCHMARK_CRATE_BASE.pullN);
  const [angleDeg, setAngleDeg] = useState(0);
  const [v0, setV0] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [motion, setMotion] = useState<FrictionMotionState>({ tS: 0, xM: 0, vMs: 0 });
  const [prediction, setPrediction] = useState<number | null>(null);
  const [showTransfer, setShowTransfer] = useState(false);

  const liveInput = useMemo(
    () => ({ massKg, g: 9.81, muS, muK: Math.min(muK, muS), pullN, angleDeg }),
    [massKg, muS, muK, pullN, angleDeg]
  );

  const evalState = useMemo(
    () => evaluateCoulombFriction({ ...liveInput, v0: motion.vMs }),
    [liveInput, motion.vMs]
  );

  const curvePoints = useMemo(
    () => sampleFrictionCurve(liveInput, 360, 48),
    [liveInput]
  );

  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);

  // Stop playback automatically when paused, reduced-motion, or unmounted.
  useEffect(() => {
    if (!playing) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTsRef.current = null;
      return;
    }
    const tick = (ts: number) => {
      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTsRef.current) / 1000));
      lastTsRef.current = ts;
      setMotion((prev) => stepCoulombFriction(prev, liveInput, dt).state);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTsRef.current = null;
    };
  }, [playing, liveInput]);

  const applyPreset = (p: PresetSpec) => {
    setPlaying(false);
    setMassKg(50);
    setMuS(0.4);
    setMuK(0.3);
    setPullN(p.pullN);
    setAngleDeg(p.angleDeg);
    setV0(p.v0);
    setMotion({ tS: 0, xM: 0, vMs: p.v0 });
  };

  const resetAll = () => {
    setPlaying(false);
    setMotion({ tS: 0, xM: 0, vMs: v0 });
  };

  const stepOnce = () => {
    setPlaying(false);
    setMotion((prev) => stepCoulombFriction(prev, liveInput, 0.25).state);
  };

  // Vector scaling for FBD SVG (proportional to real Newtons, clamped cleanly inside viewBox).
  const maxRefForce = Math.max(500, evalState.weightN, pullN * 1.1);
  const scale = (force: number) => Math.min(92, (Math.abs(force) / maxRefForce) * 92);
  const crateShift = Math.max(-52, Math.min(68, motion.xM * 16));
  const cx = 175 + crateShift;
  const cy = 114;
  const rad = (angleDeg * Math.PI) / 180;
  const pullLen = scale(pullN);
  const pullEndX = cx + 30 + pullLen * Math.cos(rad);
  const pullEndY = cy - pullLen * Math.sin(rad);
  const weightLen = Math.max(24, scale(evalState.weightN));
  const normalLen = evalState.hasContact ? Math.max(16, scale(evalState.normalN)) : 0;
  const fricLen = scale(evalState.frictionMagN);
  const fricDir = evalState.frictionSignedN >= 0 ? 1 : -1;

  // f(T) Curve SVG geometry
  const plotX = (tVal: number) => 42 + (Math.min(360, Math.max(0, tVal)) / 360) * 260;
  const maxFPlot = Math.max(240, evalState.fStaticMaxN * 1.25);
  const plotY = (fVal: number) => 136 - (Math.min(maxFPlot, Math.max(0, fVal)) / maxFPlot) * 108;
  const curvePath = curvePoints
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${plotX(pt.pullN).toFixed(1)} ${plotY(pt.frictionMagN).toFixed(1)}`)
    .join(' ');
  const badge = regimeBadge(evalState.regime, fa);

  return (
    <section
      className="my-5 rounded-3xl border border-[#0066D6]/20 bg-white/85 p-4 shadow-sm backdrop-blur-md dark:border-[#64B5FF]/20 dark:bg-[#0D2136]/85 sm:p-5"
      data-testid="friction-newton-lab"
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-base font-extrabold text-[#0B2239] dark:text-white sm:text-lg">
            {fa
              ? 'آزمایشگاه تعاملی قانون دوم نیوتن و اصطکاک کولمب'
              : 'Interactive Newton’s 2nd Law & Coulomb Friction Lab'}
          </h3>
          <p className="mt-1 text-xs leading-6 text-[#456078] dark:text-[#9AC0DC] sm:text-sm">
            {fa
              ? 'همهٔ بردارهای شکل جسم آزاد (FBD) و نمودار اصطکاک از معادلهٔ واحد و برحسب واحدهای SI محاسبه می‌شوند.'
              : 'Every vector in the FBD and every point on the friction curve is computed live from the same SI model.'}
          </p>
        </div>
        <span className={`inline-flex items-center rounded-xl border px-2.5 py-1 text-xs font-extrabold ${badge.cls}`} data-testid="friction-regime-badge">
          {badge.label}
        </span>
      </div>

      {/* Prediction micro-challenge */}
      <div className="mb-4 rounded-2xl border border-[#0066D6]/20 bg-[#F2F7FC] p-3 dark:border-[#244766] dark:bg-[#132C47]">
        <p className="text-xs font-bold leading-6 text-[#0B2239] dark:text-[#E5F2FF] sm:text-sm">
          {fa
            ? 'پیش‌بینی قبل از اجرا: صندوق ۵۰ کیلوگرمی با سرعت رو به جلو در حرکت است (μs=۰٫۴۰، μk=۰٫۳۰). اگر کشش ناگهان به ۱۲۰ N کاهش یابد، چه اتفاقی می‌افتد؟'
            : 'Predict first: A 50 kg crate slides forward (μs=0.40, μk=0.30). If pull drops to 120 N, what happens?'}
        </p>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {[
            fa ? 'بلافاصله به عقب برمی‌گردد' : 'Immediately reverses backward',
            fa ? 'با شتاب ۰٫۵۴۳− تا توقف کُند می‌شود و می‌ایستد' : 'Decelerates at -0.543 m/s² to stop and stays stopped',
            fa ? 'با سرعت ثابت ادامه می‌دهد' : 'Continues at constant velocity',
          ].map((opt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPrediction(idx)}
              className={`min-h-[44px] rounded-xl border px-3 py-2 text-start text-xs font-bold transition-colors ${
                prediction === idx
                  ? idx === 1
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
                  : 'border-[#C9DCEF] bg-white text-[#1E3A56] hover:border-[#0066D6] dark:border-[#284E73] dark:bg-[#0D2136] dark:text-[#CBE3F7]'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
        {prediction !== null && (
          <p className="mt-2 text-xs leading-6 text-[#1E3A56] dark:text-[#CBE3F7]">
            {prediction === 1
              ? fa
                ? 'درست است! تا لحظهٔ توقف، اصطکاک جنبشی ۱۴۷٫۱۵ N بزرگ‌تر از کشش ۱۲۰ N است (a = -0.543 m/s²)؛ پس از رسیدن سرعت به صفر، اصطکاک ایستایی برقرار می‌شود و صندوق نمی‌چرخد.'
                : 'Correct! While moving, f_k = 147.15 N opposes the 120 N pull (a = -0.543 m/s²). Once v hits zero, static friction holds it stopped.'
              : fa
                ? 'دوباره بررسی کنید: پس از توقف، اصطکاک ایستایی فقط نیروی ۱۲۰ N را خنثی می‌کند و خودبه‌خود باعث حرکت به عقب نمی‌شود. دکمهٔ «کاهش سرعت تا توقف» را آزمایش کنید.'
                : 'Try again: after stopping, static friction only balances the 120 N pull and never pushes the crate backward. Click "Decel to Stop" to watch.'}
          </p>
        )}
      </div>

      {/* Benchmark Scenario Presets */}
      <div className="mb-4 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            data-testid={`friction-preset-${p.id}`}
            onClick={() => applyPreset(p)}
            className="min-h-[44px] rounded-xl border border-[#C9DCEF] bg-[#F6FAFF] px-3 py-1.5 text-xs font-extrabold text-[#0057BA] transition-colors hover:border-[#0066D6] hover:bg-[#E5F2FF] dark:border-[#284E73] dark:bg-[#132C47] dark:text-[#8BC4FF]"
          >
            {fa ? p.labelFa : p.labelEn}
          </button>
        ))}
      </div>

      {/* Two Synchronized Numbered Scientific SVGs */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Figure 1: Free-Body Diagram */}
        <figure className="rounded-2xl border border-[#D5E3EE] bg-[#F8FBFF] p-3 dark:border-[#244766] dark:bg-[#091829]">
          <figcaption className="mb-1 text-xs font-extrabold text-[#1E3A56] dark:text-[#CBE3F7]">
            {fa ? 'شکل ۱ — نمودار جسم آزاد (FBD) و بردارهای مقیاس‌دار' : 'Figure 1 — Scaled Free-Body Diagram (FBD)'}
          </figcaption>
          <div dir="ltr">
          <svg
            viewBox="0 0 350 185"
            className="h-auto w-full"
            role="img"
            aria-label={fa ? 'نمودار جسم آزاد صندوق روی سطح افقی' : 'Free-body diagram of crate on horizontal surface'}
          >
            <defs>
              <marker id="fn-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#0066D6" />
              </marker>
              <marker id="fn-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#059669" />
              </marker>
              <marker id="fn-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#D97706" />
              </marker>
              <marker id="fn-slate" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#475569" />
              </marker>
            </defs>

            {/* Surface & hatching */}
            <line x1="16" y1="138" x2="334" y2="138" stroke="#64748B" strokeWidth="2.5" />
            {Array.from({ length: 16 }, (_, k) => (
              <line key={k} x1={24 + k * 20} y1="138" x2={14 + k * 20} y2="148" stroke="#94A3B8" strokeWidth="1.2" />
            ))}

            {/* Coordinate axes */}
            <g opacity="0.65">
              <line x1="28" y1="42" x2="62" y2="42" stroke="#64748B" strokeWidth="1.4" markerEnd="url(#fn-slate)" />
              <line x1="28" y1="42" x2="28" y2="14" stroke="#64748B" strokeWidth="1.4" markerEnd="url(#fn-slate)" />
              <text x="66" y="45" fontSize="10" fill="#475569" fontWeight="700">+x</text>
              <text x="23" y="11" fontSize="10" fill="#475569" fontWeight="700">+y</text>
            </g>

            {/* Crate body */}
            <rect
              x={cx - 30}
              y={evalState.hasContact ? cy - 22 : cy - 34}
              width="60"
              height="46"
              rx="6"
              fill="#DBEAFE"
              stroke="#0066D6"
              strokeWidth="2"
            />
            <text
              x={cx}
              y={evalState.hasContact ? cy + 5 : cy - 7}
              textAnchor="middle"
              fontSize="11"
              fill="#0B2239"
              fontWeight="800"
            >
              {massKg} kg
            </text>

            {/* 1. Weight W = mg */}
            <line x1={cx} y1={cy + 2} x2={cx} y2={cy + 2 + weightLen * 0.55} stroke="#475569" strokeWidth="2.5" markerEnd="url(#fn-slate)" />
            <text x={cx + 7} y={cy + 16 + weightLen * 0.45} fontSize="10" fill="#334155" fontWeight="800">
              ① W={evalState.weightN.toFixed(1)} N
            </text>

            {/* 2. Normal N */}
            {evalState.hasContact && (
              <>
                <line x1={cx} y1={cy - 22} x2={cx} y2={cy - 22 - normalLen * 0.65} stroke="#059669" strokeWidth="2.5" markerEnd="url(#fn-green)" />
                <text x={cx} y={Math.max(12, cy - 29 - normalLen * 0.65)} textAnchor="middle" fontSize="10" fill="#047857" fontWeight="800">
                  ② N={evalState.normalN.toFixed(1)} N
                </text>
              </>
            )}

            {/* 3. Pull T */}
            {pullN > 0.1 && (
              <>
                <line x1={cx + 30} y1={cy} x2={pullEndX} y2={pullEndY} stroke="#0066D6" strokeWidth="2.8" markerEnd="url(#fn-blue)" />
                <text x={Math.min(342, pullEndX + 4)} y={Math.max(16, pullEndY - 5)} fontSize="10" fill="#0057BA" fontWeight="800">
                  ③ T={pullN.toFixed(1)} N
                </text>
                {angleDeg > 0 && (
                  <line x1={cx + 30} y1={cy} x2={pullEndX} y2={cy} stroke="#0066D6" strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
                )}
              </>
            )}

            {/* 4. Friction f */}
            {evalState.frictionMagN > 0.1 && (
              <>
                <line
                  x1={cx}
                  y1={136}
                  x2={cx + fricDir * Math.max(20, fricLen)}
                  y2={136}
                  stroke="#D97706"
                  strokeWidth="2.8"
                  markerEnd="url(#fn-amber)"
                />
                <text
                  x={cx + fricDir * Math.max(22, fricLen * 0.5)}
                  y={168}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#B45309"
                  fontWeight="800"
                >
                  ④ f={evalState.frictionMagN.toFixed(1)} N
                </text>
              </>
            )}
          </svg>
          </div>
        </figure>

        {/* Figure 2: f(T) Coulomb Regime Curve */}
        <figure className="rounded-2xl border border-[#D5E3EE] bg-[#F8FBFF] p-3 dark:border-[#244766] dark:bg-[#091829]">
          <figcaption className="mb-1 text-xs font-extrabold text-[#1E3A56] dark:text-[#CBE3F7]">
            {fa ? 'شکل ۲ — منحنی اصطکاک برحسب کشش f(T) از حالت سکون' : 'Figure 2 — Friction Magnitude vs. Pull f(T) from Rest'}
          </figcaption>
          <div dir="ltr">
          <svg
            viewBox="0 0 330 170"
            className="h-auto w-full"
            role="img"
            aria-label={fa ? 'منحنی تغییر اصطکاک برحسب نیروی کشش' : 'Friction force vs applied pull curve'}
          >
            {/* Axes */}
            <line x1="42" y1="136" x2="310" y2="136" stroke="#64748B" strokeWidth="1.8" />
            <line x1="42" y1="136" x2="42" y2="18" stroke="#64748B" strokeWidth="1.8" />
            <text x="306" y="154" textAnchor="end" fontSize="10" fill="#475569" fontWeight="700">T (N)</text>
            <text x="12" y="24" fontSize="10" fill="#475569" fontWeight="700">f (N)</text>

            {/* Impending dashed line */}
            {evalState.impendingPullN !== null && evalState.impendingPullN <= 360 && (
              <>
                <line
                  x1={plotX(evalState.impendingPullN)}
                  y1="136"
                  x2={plotX(evalState.impendingPullN)}
                  y2={plotY(evalState.fStaticMaxN)}
                  stroke="#D97706"
                  strokeWidth="1.1"
                  strokeDasharray="3 3"
                />
                <text x={plotX(evalState.impendingPullN)} y="150" textAnchor="middle" fontSize="9.5" fill="#B45309" fontWeight="700">
                  {evalState.impendingPullN.toFixed(1)}
                </text>
              </>
            )}

            {/* f(T) curve */}
            {curvePath && (
              <path d={curvePath} fill="none" stroke="#0066D6" strokeWidth="2.4" strokeLinejoin="round" />
            )}

            {/* Current operating point */}
            <circle
              cx={plotX(pullN)}
              cy={plotY(evalState.frictionMagN)}
              r="5.5"
              fill="#D97706"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="48" y="34" fontSize="9.5" fill="#059669" fontWeight="700">
              f_s,max = {evalState.fStaticMaxN.toFixed(1)} N
            </text>
            <text x="48" y="48" fontSize="9.5" fill="#0057BA" fontWeight="700">
              f_k = {evalState.fKineticN.toFixed(1)} N
            </text>
          </svg>
          </div>
        </figure>
      </div>

      {/* Live Numeric Readouts */}
      <div className="mt-4 grid grid-cols-2 gap-2 text-center sm:grid-cols-3 lg:grid-cols-6" dir="ltr">
        {[
          { k: 'N', v: `${fmt(evalState.normalN, fa, 1)} N` },
          { k: 'f_s,max', v: `${fmt(evalState.fStaticMaxN, fa, 1)} N` },
          { k: 'f', v: `${fmt(evalState.frictionSignedN, fa, 2)} N` },
          { k: 'a', v: `${fmt(evalState.accelMs2, fa, 3)} m/s²` },
          { k: 'v', v: `${fmt(motion.vMs, fa, 2)} m/s` },
          { k: 't', v: `${fmt(motion.tS, fa, 2)} s` },
        ].map((item) => (
          <div
            key={item.k}
            className="rounded-xl border border-[#D5E3EE] bg-[#F8FBFF] px-2 py-2 dark:border-[#244766] dark:bg-[#0D2136]"
          >
            <div className="text-[11px] font-bold text-[#516B7E] dark:text-[#9AC0DC]">{item.k}</div>
            <div className="mt-0.5 text-sm font-extrabold tabular-nums text-[#0B2239] dark:text-white">
              {item.v}
            </div>
          </div>
        ))}
      </div>

      {/* Sliders */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="block rounded-xl border border-[#E0EAF3] bg-white/70 p-2.5 text-xs font-bold text-[#1E3A56] dark:border-[#244766] dark:bg-[#102B42]/70 dark:text-[#CBE3F7]">
          <div className="mb-1 flex justify-between">
            <span>{fa ? 'جرم m (kg)' : 'Mass m (kg)'}</span>
            <span className="tabular-nums">{fmt(massKg, fa, 0)}</span>
          </div>
          <input
            type="range"
            min={10}
            max={120}
            step={5}
            value={massKg}
            onChange={(e) => { setPlaying(false); setMassKg(Number(e.target.value)); }}
            className="w-full accent-[#0066D6]"
          />
        </label>

        <label className="block rounded-xl border border-[#E0EAF3] bg-white/70 p-2.5 text-xs font-bold text-[#1E3A56] dark:border-[#244766] dark:bg-[#102B42]/70 dark:text-[#CBE3F7]">
          <div className="mb-1 flex justify-between">
            <span>{fa ? 'کشش کابل T (N)' : 'Cable Pull T (N)'}</span>
            <span className="tabular-nums">{fmt(pullN, fa, 1)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={360}
            step={0.1}
            value={pullN}
            onChange={(e) => setPullN(Number(e.target.value))}
            className="w-full accent-[#0066D6]"
          />
        </label>

        <label className="block rounded-xl border border-[#E0EAF3] bg-white/70 p-2.5 text-xs font-bold text-[#1E3A56] dark:border-[#244766] dark:bg-[#102B42]/70 dark:text-[#CBE3F7]">
          <div className="mb-1 flex justify-between">
            <span>{fa ? 'زاویهٔ کابل θ (°)' : 'Cable Angle θ (°)'}</span>
            <span className="tabular-nums">{fmt(angleDeg, fa, 0)}°</span>
          </div>
          <input
            type="range"
            min={0}
            max={60}
            step={1}
            value={angleDeg}
            onChange={(e) => setAngleDeg(Number(e.target.value))}
            className="w-full accent-[#0066D6]"
          />
        </label>

        <label className="block rounded-xl border border-[#E0EAF3] bg-white/70 p-2.5 text-xs font-bold text-[#1E3A56] dark:border-[#244766] dark:bg-[#102B42]/70 dark:text-[#CBE3F7]">
          <div className="mb-1 flex justify-between">
            <span>{fa ? 'اصطکاک ایستایی μs' : 'Static μs'}</span>
            <span className="tabular-nums">{fmt(muS, fa, 2)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={0.8}
            step={0.02}
            value={muS}
            onChange={(e) => {
              const next = Number(e.target.value);
              setMuS(next);
              if (muK > next) setMuK(next);
            }}
            className="w-full accent-[#0066D6]"
          />
        </label>

        <label className="block rounded-xl border border-[#E0EAF3] bg-white/70 p-2.5 text-xs font-bold text-[#1E3A56] dark:border-[#244766] dark:bg-[#102B42]/70 dark:text-[#CBE3F7]">
          <div className="mb-1 flex justify-between">
            <span>{fa ? 'اصطکاک جنبشی μk' : 'Kinetic μk'}</span>
            <span className="tabular-nums">{fmt(Math.min(muK, muS), fa, 2)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={muS}
            step={0.02}
            value={Math.min(muK, muS)}
            onChange={(e) => setMuK(Number(e.target.value))}
            className="w-full accent-[#0066D6]"
          />
        </label>

        <label className="block rounded-xl border border-[#E0EAF3] bg-white/70 p-2.5 text-xs font-bold text-[#1E3A56] dark:border-[#244766] dark:bg-[#102B42]/70 dark:text-[#CBE3F7]">
          <div className="mb-1 flex justify-between">
            <span>{fa ? 'سرعت اولیه v₀ (m/s)' : 'Initial v₀ (m/s)'}</span>
            <span className="tabular-nums">{fmt(v0, fa, 1)}</span>
          </div>
          <input
            type="range"
            min={-2}
            max={3}
            step={0.1}
            value={v0}
            onChange={(e) => {
              const next = Number(e.target.value);
              setPlaying(false);
              setV0(next);
              setMotion({ tS: 0, xM: 0, vMs: next });
            }}
            className="w-full accent-[#0066D6]"
          />
        </label>
      </div>

      {/* Motion Controls */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (prefersReducedMotion()) {
              stepOnce();
            } else {
              setPlaying((p) => !p);
            }
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0066D6] px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-[#0052AD]"
        >
          {playing ? <Pause size={15} /> : <Play size={15} />}
          <span>{playing ? (fa ? 'توقف' : 'Pause') : fa ? 'پخش حرکت' : 'Play'}</span>
        </button>
        <button
          type="button"
          onClick={stepOnce}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#C9DCEF] bg-white px-4 py-2 text-xs font-extrabold text-[#1E3A56] transition-colors hover:border-[#0066D6] dark:border-[#284E73] dark:bg-[#132C47] dark:text-[#CBE3F7]"
        >
          <StepForward size={15} />
          <span>{fa ? 'گام ۰٫۲۵ ثانیه' : 'Step +0.25 s'}</span>
        </button>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#C9DCEF] bg-white px-4 py-2 text-xs font-extrabold text-[#1E3A56] transition-colors hover:border-[#0066D6] dark:border-[#284E73] dark:bg-[#132C47] dark:text-[#CBE3F7]"
        >
          <RotateCcw size={15} />
          <span>{fa ? 'بازنشانی' : 'Reset'}</span>
        </button>
      </div>

      {/* Transfer question */}
      <div className="mt-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3">
        <button
          type="button"
          onClick={() => setShowTransfer((s) => !s)}
          className="min-h-[44px] w-full text-start text-xs font-extrabold text-amber-900 dark:text-amber-200 sm:text-sm"
        >
          {fa
            ? 'سؤال انتقالی: اگر کابل با زاویهٔ θ رو به بالا کشیده شود، نیروی عمودی N و حد لغزش چه تغییری می‌کنند؟'
            : 'Transfer question: If the cable pulls upward at angle θ, how do N and the slip limit change?'}
        </button>
        {showTransfer && (
          <p className="mt-1 text-xs leading-7 text-amber-950 dark:text-amber-100 sm:text-sm">
            {fa
              ? 'مؤلفهٔ قائم T sin θ بخشی از وزن را تحمل می‌کند: N = mg − T sin θ. بنابراین سقف اصطکاک ایستایی μs(mg − T sin θ) کاهش می‌یابد و در T = μs mg / (cos θ + μs sin θ) لغزش آغاز می‌شود. این مدل فقط تا زمانی معتبر است که T sin θ < mg (تماس با سطح برقرار باشد).'
              : 'The upward component T sin θ relieves the floor: N = mg − T sin θ, lowering the static cap to μs(mg − T sin θ). Slip begins at T = μs mg / (cos θ + μs sin θ). Contact holds only while T sin θ < mg.'}
          </p>
        )}
      </div>
    </section>
  );
}
