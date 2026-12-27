import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Film,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Sparkles,
  Waves,
} from 'lucide-react';
import {
  CH03_ANIMATION_STORYBOARDS,
} from '../../data/faculties/fac07/chopra_ch03_textbook_core';
import {
  computeCoulombHarmonicApprox,
  computeHalfPowerBandwidth,
  computeHarmonicMetrics,
  computePeriodicSDOFResponse,
  computeResonancePeak,
  computeVibrationGenerator,
  computeViscousCycleEnergy,
  simulateHarmonicTimeHistory,
  simulateViscousVsCoulomb,
  type PeriodicWaveformKind,
} from '../../lib/chopra/chopra_ch03_textbook_physics';
import { RichMathText } from '../lesson/TextbookMath';

interface Props {
  isFa: boolean;
}

const LAB_TABS = [
  {
    idx: 0,
    shortFa: '۱. گذرا → ماندگار و فاز',
    shortEn: '1. Transient → Steady & Phase',
    titleFa: 'آزمایشگاه ۱: ارتعاش هارمونیک، گذار گذرا به ماندگار و اختلاف فاز دقیق',
    titleEn: 'Lab 1: Harmonic SDOF Transient → Steady-State & Exact Phase Lag',
    subFa: 'پوشش انیمیشن‌های ۱، ۲ و ۵ (مدل جرم–فنر–میراگر، جداسازی پاسخ گذرا/ماندگار و تغییر فاز از ۰° تا ۱۸۰°)',
    subEn: 'Covers Animations 1, 2 & 5 (MSD harmonic motion, transient/steady decomposition & 0°–180° phase shift)',
  },
  {
    idx: 1,
    shortFa: '۲. تشدید و منحنی DMF',
    shortEn: '2. Resonance & DMF Sweep',
    titleFa: 'آزمایشگاه ۲: تشدید نامیرا (رشد خطی نامحدود) در برابر میرایی ویسکوز و نمودار $R_d$',
    titleEn: 'Lab 2: Undamped Linear Resonance Growth vs. Viscous Damping & $R_d$ Sweep',
    subFa: 'پوشش انیمیشن‌های ۳ و ۴ (رشد واقعی نامحدود در $r=1, \\zeta=0$ و مقایسه با اثر میرایی بر $R_d$ و $\\phi$)',
    subEn: 'Covers Animations 3 & 4 (true unbounded linear growth at $r=1, \\zeta=0$ vs. damped $R_d$ and $\\phi$ sweep)',
  },
  {
    idx: 2,
    shortFa: '۳. مولد دوار و نیم‌توان',
    shortEn: '3. Shaker & Half-Power ID',
    titleFa: 'آزمایشگاه ۳: مولد ارتعاش جرم نامتعادل چرخان و شناسایی پهنای باند نیم‌توان',
    titleEn: 'Lab 3: Rotating-Mass Vibration Generator & Half-Power Bandwidth System ID',
    subFa: 'پوشش انیمیشن‌های ۶ و ۷ (جفت جرم هم‌زمان پادساعتگرد/ساعتگرد، نیروی $F_0=m_e e \\omega^2$ و برآورد $\\zeta$ از $\\omega_a, \\omega_b$)',
    subEn: 'Covers Animations 6 & 7 (counter-rotating eccentric masses, $F_0=m_e e \\omega^2$, and Half-Power $\\zeta$ estimation)',
  },
  {
    idx: 3,
    shortFa: '۴. انتقال نیرو و جداسازی',
    shortEn: '4. Isolation Comparator',
    titleFa: 'آزمایشگاه ۴: ضریب انتقال نیرو ($T_F$) و مقایسه نصب صلب با سیستم جداسازی‌شده',
    titleEn: 'Lab 4: Force Transmissibility ($T_F$) & Rigid vs. Isolated Dual Comparator',
    subFa: 'پوشش انیمیشن ۸ (آستانه بحرانی $r = \\sqrt{2}$ و پارادوکس میرایی بالا در ناحیه جداسازی)',
    subEn: 'Covers Animation 8 ($r = \\sqrt{2}$ isolation threshold & high-$r$ damping amplification trade-off)',
  },
  {
    idx: 4,
    shortFa: '۵. تحریک پایه و حسگرها',
    shortEn: '5. Base Motion & Sensors',
    titleFa: 'آزمایشگاه ۵: تحریک پایه (جداسازی لرزه‌ای) و طراحی شتاب‌سنج در برابر لرزه‌نگار',
    titleEn: 'Lab 5: Base Excitation (Seismic Isolation) & Accelerometer vs. Seismometer Lab',
    subFa: 'پوشش انیمیشن‌های ۹ و ۱۰ (تفکیک $u_g, u, u^t$ و کالیبراسیون $\\zeta \\approx 0.70$ برای حسگرها)',
    subEn: 'Covers Animations 9 & 10 ($u_g, u, u^t$ kinematics & $\\zeta \\approx 0.70$ sensor tuning)',
  },
  {
    idx: 5,
    shortFa: '۶. انرژی، ویسکوز و کولن',
    shortEn: '6. Energy: Viscous vs. Coulomb',
    titleFa: 'آزمایشگاه ۶: اتلاف انرژی ویسکوز و مقایسه عددی RK4 میرایی ویسکوز با اصطکاک کولنی',
    titleEn: 'Lab 6: Viscous Energy Dissipation & RK4 Viscous vs. Coulomb Friction Comparator',
    subFa: 'پوشش انیمیشن ۱۱ (حلقه هیسترزیس بیضوی $\\Delta E = \\pi c \\omega U^2$ در برابر متوازی‌الاضلاع کولنی و شرط $F_0 > (4/\\pi)\\mu N$)',
    subEn: 'Covers Animation 11 (viscous ellipse $\\Delta E = \\pi c \\omega U^2$ vs. Coulomb parallelogram & $F_0 > (4/\\pi)\\mu N$)',
  },
  {
    idx: 6,
    shortFa: '۷. سری فوریه و برهم‌نهی',
    shortEn: '7. Fourier & Superposition',
    titleFa: 'آزمایشگاه ۷: سازنده موج سری فوریه و اصل برهم‌نهی هارمونیک در پاسخ سازه SDOF',
    titleEn: 'Lab 7: Fourier Series Wave Builder & Periodic SDOF Harmonic Superposition',
    subFa: 'پوشش انیمیشن‌های ۱۲ و ۱۳ (همگرایی فوریه، پدیده گیبس و تشدید خطرناک هارمونیک سوم در $r_1 = 1/3$)',
    subEn: 'Covers Animations 12 & 13 (Fourier convergence, Gibbs overshoot & 3rd-harmonic resonance at $r_1 = 1/3$)',
  },
] as const;

function drawSpringPath(x1: number, y: number, x2: number, coils = 7, amp = 8): string {
  const lead = 8;
  const body = Math.max(12, x2 - x1 - 2 * lead);
  const pts: string[] = [`${x1.toFixed(1)},${y.toFixed(1)}`, `${(x1 + lead).toFixed(1)},${y.toFixed(1)}`];
  for (let i = 0; i < coils; i++) {
    const px = x1 + lead + ((i + 0.5) / coils) * body;
    const py = y + (i % 2 === 0 ? -amp : amp);
    pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  pts.push(`${(x2 - lead).toFixed(1)},${y.toFixed(1)}`, `${x2.toFixed(1)},${y.toFixed(1)}`);
  return pts.join(' ');
}

function drawVerticalSpringPath(x: number, yBottom: number, yTop: number, coils = 6, amp = 7): string {
  const lead = 6;
  const span = yBottom - yTop;
  const body = Math.max(10, span - 2 * lead);
  const pts: string[] = [`${x.toFixed(1)},${yBottom.toFixed(1)}`, `${x.toFixed(1)},${(yBottom - lead).toFixed(1)}`];
  for (let i = 0; i < coils; i++) {
    const py = yBottom - lead - ((i + 0.5) / coils) * body;
    const px = x + (i % 2 === 0 ? -amp : amp);
    pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  pts.push(`${x.toFixed(1)},${(yTop + lead).toFixed(1)}`, `${x.toFixed(1)},${yTop.toFixed(1)}`);
  return pts.join(' ');
}

/** Shared animation clock hook */
function useSimClock(playing: boolean, speed = 1, maxTime = 14) {
  const [simTime, setSimTime] = useState(0);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) {
      lastRef.current = null;
      return;
    }
    const tick = (now: number) => {
      if (lastRef.current === null) lastRef.current = now;
      const elapsed = (now - lastRef.current) / 1000;
      if (elapsed >= 0.033) {
        const dt = Math.min(0.06, elapsed);
        lastRef.current = now;
        setSimTime((prev) => {
          const next = prev + dt * speed;
          return next > maxTime ? next - maxTime : next;
        });
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, speed, maxTime]);

  const reset = () => {
    setSimTime(0);
    lastRef.current = null;
  };

  return { simTime, setSimTime, reset };
}

/* ============================================================================
 * LAB 0: Transient → Steady-State & Exact Phase Lag
 * ============================================================================ */
const Lab0TransientPhase: React.FC<{ isFa: boolean }> = ({ isFa }) => {
  const [r, setR] = useState(0.82);
  const [zeta, setZeta] = useState(0.08);
  const [playing, setPlaying] = useState(true);
  const duration = 12;
  const omegaN = 4.0;
  const { simTime, reset } = useSimClock(playing, 0.9, duration);

  const metrics = useMemo(() => computeHarmonicMetrics(r, zeta), [r, zeta]);
  const history = useMemo(
    () => simulateHarmonicTimeHistory({ omegaN, r, zeta, duration, steps: 240 }),
    [r, zeta]
  );

  const curIdx = Math.min(history.length - 1, Math.floor((simTime / duration) * (history.length - 1)));
  const cur = history[curIdx] ?? history[0];
  const maxAbs = useMemo(
    () => Math.max(1.5, ...history.map((s) => Math.max(Math.abs(s.uTotal), Math.abs(s.uSteady), 1))),
    [history]
  );

  const massShift = Math.max(-44, Math.min(44, (cur.uTotal / maxAbs) * 40));
  const forceArrow = cur.forceNorm * 34;

  const trace = (fn: (s: (typeof history)[number]) => number) =>
    history
      .map((s, i) => {
        const x = 36 + (i / (history.length - 1)) * 450;
        const y = 94 - (fn(s) / maxAbs) * 72;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  const cursorX = 36 + (simTime / duration) * 450;

  return (
    <div data-testid="ch03-anim-lab-0" className="space-y-4">
      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 p-3.5">
        <div className="space-y-1">
          <label htmlFor="ch03-lab0-r" className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>
              <RichMathText text={isFa ? 'نسبت فرکانسی $r = \\omega/\\omega_n$' : 'Frequency ratio $r = \\omega/\\omega_n$'} />
            </span>
            <span className="font-mono text-sky-700 dark:text-sky-300">{r.toFixed(2)}</span>
          </label>
          <input
            id="ch03-lab0-r"
            type="range"
            min={0.2}
            max={2.4}
            step={0.02}
            value={r}
            onChange={(e) => setR(Number(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="ch03-lab0-zeta" className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'نسبت میرایی ویسکوز ζ' : 'Viscous damping ζ'}</span>
            <span className="font-mono text-emerald-700 dark:text-emerald-300">{(zeta * 100).toFixed(0)}%</span>
          </label>
          <input
            id="ch03-lab0-zeta"
            type="range"
            min={0.01}
            max={0.6}
            step={0.01}
            value={zeta}
            onChange={(e) => setZeta(Number(e.target.value))}
            className="w-full accent-emerald-600"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{playing ? (isFa ? 'توقف' : 'Pause') : isFa ? 'پخش' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={reset}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isFa ? 'شروع مجدد' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* Live Metrics Readout */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">R_d = U / u_st</div>
          <div className="text-base font-extrabold font-mono text-sky-700 dark:text-sky-300">{metrics.Rd.toFixed(2)}</div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'اختلاف فاز دقیق φ' : 'Exact Phase Lag φ'}</div>
          <div className="text-base font-extrabold font-mono text-rose-600 dark:text-rose-400">{metrics.phaseDeg.toFixed(1)}°</div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'ناحیه دینامیکی' : 'Dynamic Regime'}</div>
          <div className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-1">
            {r < 0.75
              ? isFa ? 'کنترل سختی (هم‌فاز)' : 'Stiffness-controlled'
              : r > 1.25
                ? isFa ? 'کنترل جرم (پادفاز)' : 'Inertia-controlled'
                : isFa ? 'ناحیه تشدید (کنترل میرایی)' : 'Resonance (Damping)'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'زمان t' : 'Time t'}</div>
          <div className="text-base font-extrabold font-mono text-slate-800 dark:text-slate-200">{simTime.toFixed(2)} s</div>
        </div>
      </div>

      {/* Mechanical Rig + Synchronized Time Plot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3">
          <svg viewBox="0 0 260 190" className="w-full h-auto" role="img" aria-label="Animated harmonic SDOF mass-spring-damper">
            <text x="130" y="18" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">
              {isFa ? 'مدل جرم–فنر–میراگر تحت p(t)=F₀sin(ωt)' : 'Harmonic SDOF Rig: p(t) = F₀ sin(ωt)'}
            </text>
            {/* Fixed wall */}
            <rect x="16" y="42" width="12" height="106" className="fill-slate-300 dark:fill-slate-700" />
            <line x1="28" y1="42" x2="28" y2="148" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
            {/* Spring */}
            <polyline
              points={drawSpringPath(28, 72, 126 + massShift, 7, 8)}
              fill="none"
              className="stroke-sky-600 dark:stroke-sky-400"
              strokeWidth="2.2"
            />
            <text x="72" y="57" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-mono">k</text>
            {/* Damper */}
            <line x1="28" y1="118" x2="72" y2="118" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2" />
            <rect x="72" y="108" width="26" height="20" fill="none" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="1.8" />
            <line x1={82 + massShift * 0.25} y1="111" x2={82 + massShift * 0.25} y2="125" className="stroke-emerald-700 dark:stroke-emerald-300" strokeWidth="2.4" />
            <line x1={82 + massShift * 0.25} y1="118" x2={126 + massShift} y2="118" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2" />
            <text x="72" y="142" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[9px] font-mono">c</text>
            {/* Mass */}
            <rect
              x={126 + massShift}
              y="56"
              width="52"
              height="78"
              rx="8"
              className="fill-sky-100 dark:fill-sky-900/60 stroke-sky-700 dark:stroke-sky-400"
              strokeWidth="2.2"
            />
            <text x={152 + massShift} y="98" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[13px] font-bold font-mono">m</text>
            {/* Equilibrium line */}
            <line x1="152" y1="36" x2="152" y2="156" className="stroke-slate-400" strokeWidth="1" strokeDasharray="3 3" />
            <text x="152" y="169" textAnchor="middle" className="fill-slate-500 text-[8.5px] font-mono">u = 0</text>
            {/* External Force Vector */}
            <line
              x1={178 + massShift}
              y1="95"
              x2={178 + massShift + forceArrow}
              y2="95"
              className="stroke-rose-600 dark:stroke-rose-400"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx={178 + massShift + forceArrow} cy="95" r="3.5" className="fill-rose-600 dark:fill-rose-400" />
            <text x="214" y="82" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[9px] font-mono font-bold">
              p(t)
            </text>
            {/* Phasor badge */}
            <text x="130" y="184" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-mono">
              u/u_st = {cur.uTotal.toFixed(2)} | φ = {metrics.phaseDeg.toFixed(1)}°
            </text>
          </svg>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3">
          <svg viewBox="0 0 500 190" className="w-full h-auto" role="img" aria-label="Transient, steady-state, and total displacement waveforms">
            <text x="250" y="16" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">
              {isFa ? 'تفکیک پاسخ کل u(t) = u_c(t) + u_p(t) و نیروی ورودی' : 'Total u(t) = u_c(t) + u_p(t) vs. Input Force'}
            </text>
            <line x1="36" y1="94" x2="486" y2="94" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" />
            <line x1="36" y1="24" x2="36" y2="164" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" />
            {/* Input force normalized */}
            <polyline points={trace((s) => s.forceNorm)} fill="none" className="stroke-rose-400/70" strokeWidth="1.2" strokeDasharray="3 3" />
            {/* Transient */}
            <polyline points={trace((s) => s.uTransient)} fill="none" className="stroke-amber-500" strokeWidth="1.4" strokeDasharray="4 2" />
            {/* Steady-state */}
            <polyline points={trace((s) => s.uSteady)} fill="none" className="stroke-emerald-500" strokeWidth="1.5" />
            {/* Total */}
            <polyline points={trace((s) => s.uTotal)} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.3" />
            {/* Playhead */}
            <line x1={cursorX} y1="24" x2={cursorX} y2="164" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="1.5" />
            <circle cx={cursorX} cy={94 - (cur.uTotal / maxAbs) * 72} r="4" className="fill-sky-600 dark:fill-sky-400" />
            {/* Legend */}
            <text x="42" y="182" className="fill-sky-700 dark:fill-sky-300 text-[8.5px] font-mono font-bold">― u_total</text>
            <text x="125" y="182" className="fill-emerald-600 dark:fill-emerald-400 text-[8.5px] font-mono">― u_steady (u_p)</text>
            <text x="255" y="182" className="fill-amber-600 dark:fill-amber-400 text-[8.5px] font-mono">--- u_transient (u_c)</text>
            <text x="405" y="182" className="fill-rose-500 text-[8.5px] font-mono">··· p(t)/F₀</text>
          </svg>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * LAB 1: Undamped Linear Resonance vs. Damped DMF & Phase Sweep
 * ============================================================================ */
const Lab1ResonanceDMF: React.FC<{ isFa: boolean }> = ({ isFa }) => {
  const [r, setR] = useState(1.0);
  const [zeta, setZeta] = useState(0.0);
  const [playing, setPlaying] = useState(true);
  const duration = 12;
  const omegaN = 3.5;
  const { simTime, reset } = useSimClock(playing, 0.85, duration);

  const isUndampedResonance = zeta < 0.001 && Math.abs(r - 1) < 0.015;
  const metrics = useMemo(() => computeHarmonicMetrics(r, zeta), [r, zeta]);
  const peak = useMemo(() => computeResonancePeak(zeta), [zeta]);

  const history = useMemo(
    () => simulateHarmonicTimeHistory({ omegaN, r, zeta, duration, steps: 260 }),
    [r, zeta]
  );

  const curIdx = Math.min(history.length - 1, Math.floor((simTime / duration) * (history.length - 1)));
  const cur = history[curIdx] ?? history[0];
  const maxAbs = useMemo(
    () => Math.max(2, ...history.map((s) => Math.abs(s.uTotal))),
    [history]
  );

  const timeTrace = useMemo(
    () =>
      history
        .map((s, i) => {
          const x = 36 + (i / (history.length - 1)) * 224;
          const y = 96 - (s.uTotal / maxAbs) * 72;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' '),
    [history, maxAbs]
  );

  const dmfPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const rv = (i / 140) * 2.5;
      const m = computeHarmonicMetrics(rv, Math.max(0.0001, zeta));
      const rd = Math.min(8, m.Rd);
      const x = 34 + (rv / 2.5) * 204;
      const y = 160 - (rd / 8) * 134;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [zeta]);

  const cursorTimeX = 36 + (simTime / duration) * 224;
  const cursorDmfX = 34 + (Math.min(2.5, r) / 2.5) * 204;
  const cursorDmfY = 160 - (Math.min(8, Number.isFinite(metrics.Rd) ? metrics.Rd : 8) / 8) * 134;

  return (
    <div data-testid="ch03-anim-lab-1" className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 p-3.5">
        <div className="space-y-1">
          <label htmlFor="ch03-lab1-r" className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>
              <RichMathText text={isFa ? 'نسبت فرکانسی $r = \\omega/\\omega_n$' : 'Frequency ratio $r = \\omega/\\omega_n$'} />
            </span>
            <span className="font-mono text-sky-700 dark:text-sky-300">{r.toFixed(2)}</span>
          </label>
          <input id="ch03-lab1-r" type="range" min={0.2} max={2.5} step={0.02} value={r} onChange={(e) => setR(Number(e.target.value))} className="w-full accent-sky-600" />
        </div>
        <div className="space-y-1">
          <label htmlFor="ch03-lab1-zeta" className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'نسبت میرایی ζ (۰ = نامیرا)' : 'Damping ζ (0 = undamped)'}</span>
            <span className="font-mono text-rose-600 dark:text-rose-400">{zeta.toFixed(2)}</span>
          </label>
          <input id="ch03-lab1-zeta" type="range" min={0} max={0.75} step={0.01} value={zeta} onChange={(e) => setZeta(Number(e.target.value))} className="w-full accent-rose-600" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setR(1.0);
              setZeta(0.0);
              reset();
              setPlaying(true);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold transition-colors cursor-pointer"
          >
            {isFa ? 'تشدید نامیرا (r=1, ζ=0)' : 'Undamped r=1, ζ=0'}
          </button>
          <button
            type="button"
            onClick={() => {
              setR(1.0);
              setZeta(0.05);
              reset();
            }}
            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition-colors cursor-pointer"
          >
            {isFa ? 'تشدید با ζ=۵٪' : 'Damped ζ=5%'}
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-[11px] font-bold cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {isUndampedResonance && (
        <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50/90 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-900 dark:text-rose-200">
          <RichMathText
            text={
              isFa
                ? 'هشدار فیزیکی تشدید نامیرا ($r=1, \\zeta=0$): پاسخ بدون هیچ محدودیت مصنوعی و دقیقاً با پوش خطی $\\pm \\frac{1}{2}\\omega_n t$ رشد می‌کند. در انتهای بازه ۱۲ ثانیه‌ای، دامنه به $u/u_{st} \\approx 21.0$ می‌رسد.'
                : 'Undamped resonance ($r=1, \\zeta=0$): exact L’Hôpital linear envelope $\\pm \\frac{1}{2}\\omega_n t$ grows unboundedly without artificial clamping.'
            }
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Time-domain response */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3">
          <svg viewBox="0 0 280 188" className="w-full h-auto" role="img" aria-label="Time history of resonance response">
            <text x="140" y="16" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-bold">
              {isUndampedResonance
                ? isFa ? 'رشد خطی نامحدود تشدید نامیرا u(t)/uₛₜ' : 'Unbounded Linear Resonance u(t)/uₛₜ'
                : isFa ? `پاسخ زمانی با r=${r.toFixed(2)}، ζ=${zeta.toFixed(2)}` : `Time Response (r=${r.toFixed(2)}, ζ=${zeta.toFixed(2)})`}
            </text>
            <line x1="36" y1="96" x2="260" y2="96" className="stroke-slate-300 dark:stroke-slate-700" />
            <line x1="36" y1="24" x2="36" y2="168" className="stroke-slate-300 dark:stroke-slate-700" />
            {isUndampedResonance && (
              <>
                <line x1="36" y1="96" x2="260" y2="24" className="stroke-rose-500" strokeWidth="1.2" strokeDasharray="4 3" />
                <line x1="36" y1="96" x2="260" y2="168" className="stroke-rose-500" strokeWidth="1.2" strokeDasharray="4 3" />
              </>
            )}
            <polyline points={timeTrace} fill="none" className={isUndampedResonance ? 'stroke-rose-600 dark:stroke-rose-400' : 'stroke-sky-600 dark:stroke-sky-400'} strokeWidth="2" />
            <line x1={cursorTimeX} y1="24" x2={cursorTimeX} y2="168" className="stroke-amber-500" strokeWidth="1.2" />
            <text x="148" y="182" textAnchor="middle" className="fill-slate-500 text-[8.5px] font-mono">
              Current u(t)/u_st = {cur.uTotal.toFixed(2)} | Peak in window = ±{maxAbs.toFixed(1)}
            </text>
          </svg>
        </div>

        {/* DMF Curve */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3">
          <svg viewBox="0 0 260 188" className="w-full h-auto" role="img" aria-label="Dynamic Magnification Factor R_d curve">
            <text x="130" y="16" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-bold">
              {isFa ? 'منحنی ضریب بزرگنمایی دینامیکی Rd(r, ζ)' : 'Dynamic Magnification Factor Rd(r, ζ)'}
            </text>
            <line x1="34" y1="160" x2="238" y2="160" className="stroke-slate-400" />
            <line x1="34" y1="24" x2="34" y2="160" className="stroke-slate-400" />
            {/* r = 1 vertical line */}
            <line x1={34 + (1 / 2.5) * 204} y1="24" x2={34 + (1 / 2.5) * 204} y2="160" className="stroke-slate-300 dark:stroke-slate-700" strokeDasharray="3 3" />
            <polyline points={dmfPath} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.3" />
            <circle cx={cursorDmfX} cy={cursorDmfY} r="4.5" className="fill-rose-600 dark:fill-rose-400" />
            <text x="136" y="182" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-mono">
              R_d = {Number.isFinite(metrics.Rd) ? metrics.Rd.toFixed(2) : '∞'} | r_peak = {peak.hasPeak ? peak.rPeak.toFixed(3) : 'none (ζ≥0.707)'}
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * LAB 2: Rotating Eccentric-Mass Shaker & Half-Power Bandwidth Identification
 * ============================================================================ */
const Lab2ShakerHalfPower: React.FC<{ isFa: boolean }> = ({ isFa }) => {
  const [r, setR] = useState(1.0);
  const [zeta, setZeta] = useState(0.06);
  const [playing, setPlaying] = useState(true);
  const omegaN = 10.0; // rad/s
  const { simTime } = useSimClock(playing, 1.0, 20);

  const gen = useMemo(
    () =>
      computeVibrationGenerator({
        totalMassKg: 4000,
        eccentricMassKg: 40,
        eccentricityM: 0.15,
        stiffnessNm: 4000 * omegaN * omegaN,
        zeta,
        omegaRadS: r * omegaN,
      }),
    [r, zeta]
  );

  const hp = useMemo(() => computeHalfPowerBandwidth(omegaN, zeta), [zeta]);

  const theta = simTime * r * 4.5;
  const r1x = 76 + 22 * Math.cos(theta);
  const r1y = 95 - 22 * Math.sin(theta);
  const r2x = 148 - 22 * Math.cos(theta);
  const r2y = 95 - 22 * Math.sin(theta);
  const horizForceNorm = Math.cos(theta); // cancels vertical if counter-rotating with cosine horizontal

  const frfPath = useMemo(() => {
    const pts: string[] = [];
    const yMax = Math.max(4, hp.RdPeak * 1.15);
    for (let i = 0; i <= 140; i++) {
      const rv = 0.2 + (i / 140) * 1.6;
      const m = computeHarmonicMetrics(rv, zeta);
      const x = 32 + ((rv - 0.2) / 1.6) * 218;
      const y = 158 - (Math.min(yMax, m.Rd) / yMax) * 126;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return { pts: pts.join(' '), yMax };
  }, [zeta, hp.RdPeak]);

  const xA = 32 + ((hp.rA - 0.2) / 1.6) * 218;
  const xB = 32 + ((hp.rB - 0.2) / 1.6) * 218;
  const yHP = 158 - (hp.RdHalfPower / frfPath.yMax) * 126;
  const xCur = 32 + ((Math.max(0.2, Math.min(1.8, r)) - 0.2) / 1.6) * 218;

  return (
    <div data-testid="ch03-anim-lab-2" className="space-y-4">
      <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 px-3.5 py-2 text-xs text-amber-900 dark:text-amber-200">
        {isFa
          ? 'توجه آموزشی: داده‌های آزمایشگاه مجازی زیر (m=4000 kg، m_e=40 kg، e=0.15 m، ω_n=10 rad/s) پارامترهای فرضی و تحلیلی جهت آموزش روش شناسایی پهنای باند نیم‌توان هستند.'
          : 'Note: Virtual shaker parameters (m=4000 kg, m_e=40 kg, e=0.15 m, ω_n=10 rad/s) are hypothetical analytical data for Half-Power Bandwidth instruction.'}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 p-3.5">
        <div className="space-y-1">
          <label htmlFor="ch03-lab2-r" className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'نسبت فرکانسی چرخش r' : 'Rotor speed ratio r'}</span>
            <span className="font-mono text-sky-700 dark:text-sky-300">{r.toFixed(2)}</span>
          </label>
          <input id="ch03-lab2-r" type="range" min={0.25} max={1.8} step={0.01} value={r} onChange={(e) => setR(Number(e.target.value))} className="w-full accent-sky-600" />
        </div>
        <div className="space-y-1">
          <label htmlFor="ch03-lab2-zeta" className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'میرایی واقعی سازه ζ' : 'True structural damping ζ'}</span>
            <span className="font-mono text-emerald-700 dark:text-emerald-300">{(zeta * 100).toFixed(1)}%</span>
          </label>
          <input id="ch03-lab2-zeta" type="range" min={0.02} max={0.2} step={0.005} value={zeta} onChange={(e) => setZeta(Number(e.target.value))} className="w-full accent-emerald-600" />
        </div>
        <div>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{playing ? (isFa ? 'توقف روتورها' : 'Pause Rotors') : isFa ? 'چرخش روتورها' : 'Spin Rotors'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Counter-rotating eccentric masses */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3">
          <svg viewBox="0 0 240 185" className="w-full h-auto" role="img" aria-label="Counter-rotating eccentric mass shaker">
            <text x="120" y="16" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-bold">
              {isFa ? 'مولد ارتعاش دو جرم نامتعادل پادساعتگرد/ساعتگرد' : 'Counter-Rotating Eccentric Shaker'}
            </text>
            <rect x="34" y="46" width="156" height="96" rx="12" className="fill-slate-100 dark:fill-slate-900 stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.6" />
            <circle cx="76" cy="95" r="24" fill="none" className="stroke-sky-500/70" strokeWidth="1.5" strokeDasharray="3 2" />
            <circle cx="148" cy="95" r="24" fill="none" className="stroke-sky-500/70" strokeWidth="1.5" strokeDasharray="3 2" />
            <line x1="76" y1="95" x2={r1x} y2={r1y} className="stroke-slate-700 dark:stroke-slate-200" strokeWidth="2" />
            <line x1="148" y1="95" x2={r2x} y2={r2y} className="stroke-slate-700 dark:stroke-slate-200" strokeWidth="2" />
            <circle cx={r1x} cy={r1y} r="6.5" className="fill-rose-600" />
            <circle cx={r2x} cy={r2y} r="6.5" className="fill-rose-600" />
            {/* Resultant vertical force arrow (horizontal cancels!) */}
            <line
              x1="112"
              y1="95"
              x2="112"
              y2={95 - Math.sin(theta) * 44}
              className="stroke-emerald-600 dark:stroke-emerald-400"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <text x="120" y="162" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[8.5px] font-mono">
              F₀ = m_e·e·ω² = {gen.forceAmplitudeN.toFixed(0)} N | U = {(gen.dispAmplitudeM * 1000).toFixed(2)} mm
            </text>
            <text x="120" y="177" textAnchor="middle" className="fill-slate-500 text-[8px] font-mono">
              Horiz. components cancel (±{Math.abs(horizForceNorm).toFixed(2)}); pure unidirectional force!
            </text>
          </svg>
        </div>

        {/* Half-Power Bandwidth Identification */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3">
          <svg viewBox="0 0 264 185" className="w-full h-auto" role="img" aria-label="Half-power bandwidth curve">
            <text x="132" y="16" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-bold">
              {isFa ? 'شناسایی میرایی با پهنای باند نیم‌توان (0.707 R_max)' : 'Half-Power Bandwidth Damping ID'}
            </text>
            <line x1="32" y1="158" x2="250" y2="158" className="stroke-slate-400" />
            <line x1="32" y1="26" x2="32" y2="158" className="stroke-slate-400" />
            <polyline points={frfPath.pts} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.2" />
            {/* Half-power line & bracket */}
            <line x1={xA} y1={yHP} x2={xB} y2={yHP} className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2" />
            <line x1={xA} y1={yHP} x2={xA} y2="158" className="stroke-rose-400" strokeDasharray="3 2" />
            <line x1={xB} y1={yHP} x2={xB} y2="158" className="stroke-rose-400" strokeDasharray="3 2" />
            <line x1={xCur} y1="26" x2={xCur} y2="158" className="stroke-emerald-500" strokeDasharray="2 2" />
            <text x="140" y="172" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[8.5px] font-mono font-bold">
              ω_a={hp.omegaA.toFixed(2)}, ω_b={hp.omegaB.toFixed(2)} rad/s → ζ_hp={(hp.zetaEstimatedApprox * 100).toFixed(2)}%
            </text>
            <text x="140" y="183" textAnchor="middle" className="fill-slate-500 text-[8px] font-mono">
              True ζ={(zeta * 100).toFixed(1)}% (Approx error: {hp.relativeErrorPct >= 0 ? '+' : ''}{hp.relativeErrorPct.toFixed(2)}%)
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * LAB 3: Force Transmissibility & Dual Rigid vs. Isolated Comparator
 * ============================================================================ */
const Lab3Transmissibility: React.FC<{ isFa: boolean }> = ({ isFa }) => {
  const [r, setR] = useState(2.2);
  const [zeta, setZeta] = useState(0.08);
  const [playing, setPlaying] = useState(true);
  const { simTime } = useSimClock(playing, 1.0, 20);

  const metrics = useMemo(() => computeHarmonicMetrics(r, zeta), [r, zeta]);
  const isIsolated = r > Math.SQRT2;
  const tCurve = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const rv = (i / 140) * 3.5;
      const m = computeHarmonicMetrics(rv, zeta);
      const x = 32 + (rv / 3.5) * 214;
      const y = 158 - (Math.min(3.5, m.transmissibilityF) / 3.5) * 128;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [zeta]);

  const rigidShake = Math.sin(simTime * 8) * 12;
  const isoShake = Math.sin(simTime * 8 - metrics.phaseRad) * Math.min(20, metrics.transmissibilityF * 12);
  const xSqrt2 = 32 + (Math.SQRT2 / 3.5) * 214;
  const yOne = 158 - (1 / 3.5) * 128;
  const xCur = 32 + (Math.min(3.5, r) / 3.5) * 214;
  const yCur = 158 - (Math.min(3.5, metrics.transmissibilityF) / 3.5) * 128;

  return (
    <div data-testid="ch03-anim-lab-3" className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 p-3.5">
        <div className="space-y-1">
          <label htmlFor="ch03-lab3-r" className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'نسبت فرکانسی r (مرز جداسازی 1.414)' : 'Frequency ratio r (threshold 1.414)'}</span>
            <span className="font-mono text-sky-700 dark:text-sky-300">{r.toFixed(2)}</span>
          </label>
          <input id="ch03-lab3-r" type="range" min={0.2} max={3.5} step={0.02} value={r} onChange={(e) => setR(Number(e.target.value))} className="w-full accent-sky-600" />
        </div>
        <div className="space-y-1">
          <label htmlFor="ch03-lab3-zeta" className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'میرایی جداساز ζ' : 'Isolator damping ζ'}</span>
            <span className="font-mono text-amber-700 dark:text-amber-300">{(zeta * 100).toFixed(0)}%</span>
          </label>
          <input id="ch03-lab3-zeta" type="range" min={0.02} max={0.6} step={0.01} value={zeta} onChange={(e) => setZeta(Number(e.target.value))} className="w-full accent-amber-600" />
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className={`text-xs font-bold ${isIsolated ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
            {isIsolated
              ? isFa ? `جداسازی فعال: کاهش ${((1 - metrics.transmissibilityF) * 100).toFixed(0)}٪ نیرو` : `Isolated: ${((1 - metrics.transmissibilityF) * 100).toFixed(0)}% cut`
              : isFa ? `تشدید نیرو: T_F = ${metrics.transmissibilityF.toFixed(2)}` : `Amplified: T_F = ${metrics.transmissibilityF.toFixed(2)}`}
          </div>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-bold cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Dual comparator */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3">
          <svg viewBox="0 0 260 185" className="w-full h-auto" role="img" aria-label="Rigid vs isolated machine mount comparison">
            <text x="68" y="16" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-bold">
              {isFa ? 'نصب صلب (T_F = 1.00)' : 'Rigid Mount (T_F = 1.00)'}
            </text>
            <text x="192" y="16" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[9.5px] font-bold">
              {isFa ? `جداساز (T_F = ${metrics.transmissibilityF.toFixed(2)})` : `Isolated (T_F = ${metrics.transmissibilityF.toFixed(2)})`}
            </text>
            {/* Left rigid */}
            <rect x="34" y={54 + rigidShake * 0.2} width="68" height="44" rx="7" className="fill-rose-100 dark:fill-rose-950/50 stroke-rose-600" strokeWidth="1.8" />
            <text x="68" y={80 + rigidShake * 0.2} textAnchor="middle" className="fill-rose-900 dark:fill-rose-100 text-[10px] font-bold">Machine</text>
            <rect x="44" y="98" width="12" height="42" className="fill-slate-400" />
            <rect x="80" y="98" width="12" height="42" className="fill-slate-400" />
            <rect x="20" y={140 + rigidShake * 0.28} width="96" height="16" rx="4" className="fill-rose-500/80" />
            <text x="68" y="174" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[8.5px] font-mono">100% Force → Floor</text>

            {/* Right isolated */}
            <rect x="158" y={52 + isoShake * 0.6} width="68" height="44" rx="7" className="fill-emerald-100 dark:fill-emerald-950/50 stroke-emerald-600" strokeWidth="1.8" />
            <text x="192" y={78 + isoShake * 0.6} textAnchor="middle" className="fill-emerald-900 dark:fill-emerald-100 text-[10px] font-bold">Machine</text>
            <polyline points={drawVerticalSpringPath(174, 140, 96 + isoShake * 0.6, 5, 6)} fill="none" className="stroke-sky-600" strokeWidth="2" />
            <line x1="210" y1={96 + isoShake * 0.6} x2="210" y2="140" className="stroke-amber-600" strokeWidth="2.5" strokeDasharray="4 2" />
            <rect x="144" y={140 + isoShake * 0.22} width="96" height="16" rx="4" className={isIsolated ? 'fill-emerald-600/80' : 'fill-rose-600/80'} />
            <text x="192" y="174" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[8.5px] font-mono">
              {(metrics.transmissibilityF * 100).toFixed(0)}% Force → Floor
            </text>
          </svg>
        </div>

        {/* T_F curve */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3">
          <svg viewBox="0 0 260 185" className="w-full h-auto" role="img" aria-label="Force transmissibility curve">
            <text x="130" y="16" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-bold">
              {isFa ? 'منحنی ضریب انتقال نیرو T_F(r, ζ)' : 'Force Transmissibility T_F(r, ζ)'}
            </text>
            {/* Isolation zone shading */}
            <rect x={xSqrt2} y="26" width={246 - xSqrt2} height="132" className="fill-emerald-500/10" />
            <line x1="32" y1="158" x2="246" y2="158" className="stroke-slate-400" />
            <line x1="32" y1="26" x2="32" y2="158" className="stroke-slate-400" />
            <line x1="32" y1={yOne} x2="246" y2={yOne} className="stroke-slate-400" strokeDasharray="3 3" />
            <line x1={xSqrt2} y1="26" x2={xSqrt2} y2="158" className="stroke-emerald-600" strokeDasharray="4 2" />
            <polyline points={tCurve} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.3" />
            <circle cx={xSqrt2} cy={yOne} r="3.5" className="fill-emerald-600" />
            <circle cx={xCur} cy={yCur} r="4.5" className="fill-rose-600" />
            <text x={xSqrt2 + 4} y="38" className="fill-emerald-700 dark:fill-emerald-300 text-[8.5px] font-mono font-bold">r &gt; √2 (Isolation)</text>
            <text x="136" y="177" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-mono">
              Crossover (√2, 1.0) · For r&gt;√2, higher ζ INCREASES T_F!
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * LAB 4: Base Excitation & Accelerometer vs. Seismometer Sensor Lab
 * ============================================================================ */
const Lab4BaseAndSensors: React.FC<{ isFa: boolean }> = ({ isFa }) => {
  const [mode, setMode] = useState<'base_iso' | 'accelerometer' | 'seismometer'>('base_iso');
  const [r, setR] = useState(2.6);
  const [zeta, setZeta] = useState(0.12);
  const [playing, setPlaying] = useState(true);
  const { simTime } = useSimClock(playing, 1.0, 20);

  const selectMode = (m: 'base_iso' | 'accelerometer' | 'seismometer') => {
    setMode(m);
    if (m === 'base_iso') {
      setR(2.6);
      setZeta(0.12);
    } else if (m === 'accelerometer') {
      setR(0.25);
      setZeta(0.7);
    } else {
      setR(3.5);
      setZeta(0.65);
    }
  };

  const metrics = useMemo(() => computeHarmonicMetrics(r, zeta), [r, zeta]);
  const ug = Math.sin(simTime * 5.0);
  const uRel = metrics.transmissibilityRel * Math.sin(simTime * 5.0 - metrics.phaseRad);
  const uTot = ug + uRel;

  const scale = 22 / Math.max(1.2, Math.abs(metrics.transmissibilityF), Math.abs(metrics.transmissibilityRel));
  const ugPx = ug * scale;
  const uTotPx = Math.max(-36, Math.min(36, uTot * scale));

  // Sensor fidelity metric
  const accFidelityPct = Math.max(0, 100 - Math.abs(metrics.Rd - 1) * 100);
  const seisFidelityPct = Math.max(0, 100 - Math.abs(metrics.transmissibilityRel - 1) * 100);

  return (
    <div data-testid="ch03-anim-lab-4" className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['base_iso', isFa ? 'جداسازی لرزه‌ای پایه (سازه)' : 'Seismic Base Isolation'],
            ['accelerometer', isFa ? 'شتاب‌سنج (r≪1, ζ≈0.70)' : 'Accelerometer (r≪1, ζ≈0.70)'],
            ['seismometer', isFa ? 'لرزه‌نگار جابه‌جایی (r≫1, ζ≈0.65)' : 'Seismometer (r≫1, ζ≈0.65)'],
          ] as const
        ).map(([m, lbl]) => (
          <button
            key={m}
            type="button"
            onClick={() => selectMode(m)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              mode === m
                ? 'bg-sky-600 text-white border-sky-600'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 p-3.5">
        <div className="space-y-1">
          <label htmlFor="ch03-lab4-r" className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'نسبت فرکانسی r = ω/ω_n' : 'Frequency ratio r'}</span>
            <span className="font-mono text-sky-700 dark:text-sky-300">{r.toFixed(2)}</span>
          </label>
          <input id="ch03-lab4-r" type="range" min={0.1} max={4.5} step={0.05} value={r} onChange={(e) => setR(Number(e.target.value))} className="w-full accent-sky-600" />
        </div>
        <div className="space-y-1">
          <label htmlFor="ch03-lab4-zeta" className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'نسبت میرایی ζ' : 'Damping ratio ζ'}</span>
            <span className="font-mono text-emerald-700 dark:text-emerald-300">{zeta.toFixed(2)}</span>
          </label>
          <input id="ch03-lab4-zeta" type="range" min={0.03} max={0.9} step={0.01} value={zeta} onChange={(e) => setZeta(Number(e.target.value))} className="w-full accent-emerald-600" />
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-mono text-slate-700 dark:text-slate-200">
            T_abs={metrics.transmissibilityF.toFixed(2)} · T_rel={metrics.transmissibilityRel.toFixed(2)}
          </div>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-bold cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3">
          <svg viewBox="0 0 280 185" className="w-full h-auto" role="img" aria-label="Base motion and sensor kinematics">
            <text x="140" y="16" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-bold">
              {mode === 'base_iso'
                ? isFa ? 'سینماتیک تحریک پایه: u^t = u_g + u' : 'Base Kinematics: u^t = u_g + u'
                : mode === 'accelerometer'
                  ? isFa ? 'شتاب‌سنج: فنر سخت، جرم همراه قاب (u ∝ ü_g)' : 'Accelerometer: Stiff Spring (u ∝ ü_g)'
                  : isFa ? 'لرزه‌نگار: فنر نرم، جرم تقریباً ساکن (u ≈ −u_g)' : 'Seismometer: Soft Spring (u ≈ −u_g)'}
            </text>
            {/* Reference vertical line */}
            <line x1="140" y1="26" x2="140" y2="162" className="stroke-slate-300 dark:stroke-slate-700" strokeDasharray="3 3" />
            {/* Moving ground / housing */}
            <rect x={80 + ugPx} y="132" width="120" height="22" rx="5" className="fill-amber-200 dark:fill-amber-900/60 stroke-amber-600" strokeWidth="1.8" />
            <text x={140 + ugPx} y="146" textAnchor="middle" className="fill-amber-950 dark:fill-amber-100 text-[9px] font-bold font-mono">
              Ground / Base u_g
            </text>
            {/* Flexible columns / spring-damper */}
            <line x1={104 + ugPx} y1="132" x2={104 + uTotPx} y2="82" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.8" />
            <line x1={176 + ugPx} y1="132" x2={176 + uTotPx} y2="82" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.8" />
            {/* Roof / proof mass */}
            <rect x={92 + uTotPx} y="44" width="96" height="38" rx="8" className="fill-sky-100 dark:fill-sky-900/60 stroke-sky-700 dark:stroke-sky-400" strokeWidth="2" />
            <text x={140 + uTotPx} y="67" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[10px] font-bold font-mono">
              Mass u^t
            </text>
            <text x="140" y="176" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-mono">
              u_g={ug.toFixed(2)} | u_rel={uRel.toFixed(2)} | u_total={uTot.toFixed(2)}
            </text>
          </svg>
        </div>

        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 flex flex-col justify-center space-y-3 text-xs">
          <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-2">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {isFa ? 'ضریب انتقال شتاب و جابه‌جایی مطلق (T_abs = T_acc)' : 'Absolute Accel/Disp Transmissibility (T_abs)'}
            </span>
            <span className="font-mono font-bold text-sky-700 dark:text-sky-300">{metrics.transmissibilityF.toFixed(3)}</span>
          </div>
          <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-2">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {isFa ? 'ضریب جابه‌جایی نسبی درز جداسازی (T_rel = r² R_d)' : 'Relative Drift Transmissibility (T_rel)'}
            </span>
            <span className="font-mono font-bold text-amber-700 dark:text-amber-300">{metrics.transmissibilityRel.toFixed(3)}</span>
          </div>
          <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-2">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {isFa ? 'دقت دامنه‌ای شتاب‌سنج (نزدیکی R_d به ۱)' : 'Accelerometer Fidelity (R_d ≈ 1)'}
            </span>
            <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">{accFidelityPct.toFixed(1)}%</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {isFa ? 'دقت دامنه‌ای لرزه‌نگار (نزدیکی r²R_d به ۱)' : 'Seismometer Fidelity (r²R_d ≈ 1)'}
            </span>
            <span className="font-mono font-bold text-indigo-700 dark:text-indigo-300">{seisFidelityPct.toFixed(1)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * LAB 5: Viscous Energy Dissipation & Viscous vs. Coulomb RK4 Comparator
 * ============================================================================ */
const Lab5EnergyViscousCoulomb: React.FC<{ isFa: boolean }> = ({ isFa }) => {
  const [r, setR] = useState(0.95);
  const [zeta, setZeta] = useState(0.1);
  const [frictionRatio, setFrictionRatio] = useState(0.35); // μN / F0

  const k = 1000;
  const m = 10;
  const omegaN = Math.sqrt(k / m);
  const omega = r * omegaN;
  const F0 = 100;
  const uStatic = F0 / k;

  const rk4 = useMemo(
    () =>
      simulateViscousVsCoulomb({
        m,
        k,
        zeta,
        frictionForceN: frictionRatio * F0,
        F0,
        omega,
        duration: 8.5,
        steps: 240,
      }),
    [zeta, frictionRatio, omega]
  );

  const coulombTheory = useMemo(
    () => computeCoulombHarmonicApprox({ r, forceRatioFrictionToF0: frictionRatio, uStatic }),
    [r, frictionRatio, uStatic]
  );

  const metrics = useMemo(() => computeHarmonicMetrics(r, zeta), [r, zeta]);
  const energy = useMemo(
    () =>
      computeViscousCycleEnergy({
        k,
        c: 2 * zeta * m * omegaN,
        omega,
        omegaN,
        amplitudeU: uStatic * metrics.Rd,
      }),
    [zeta, omega, omegaN, uStatic, metrics.Rd]
  );

  const maxU = useMemo(
    () => Math.max(0.15, ...rk4.map((s) => Math.max(Math.abs(s.uViscous), Math.abs(s.uCoulomb)))),
    [rk4]
  );

  const vTrace = rk4
    .map((s, i) => `${(32 + (i / (rk4.length - 1)) * 228).toFixed(1)},${(94 - (s.uViscous / maxU) * 70).toFixed(1)}`)
    .join(' ');
  const cTrace = rk4
    .map((s, i) => `${(32 + (i / (rk4.length - 1)) * 228).toFixed(1)},${(94 - (s.uCoulomb / maxU) * 70).toFixed(1)}`)
    .join(' ');

  // Hysteresis loops from final 40% of simulation (steady state)
  const steadySlice = rk4.slice(Math.floor(rk4.length * 0.6));
  const maxF = Math.max(10, ...steadySlice.map((s) => Math.max(Math.abs(s.fDampViscous), Math.abs(s.fDampCoulomb))));
  const viscLoop = steadySlice
    .map((s) => `${(130 + (s.uViscous / maxU) * 84).toFixed(1)},${(94 - (s.fDampViscous / maxF) * 62).toFixed(1)}`)
    .join(' ');
  const coulLoop = steadySlice
    .map((s) => `${(130 + (s.uCoulomb / maxU) * 84).toFixed(1)},${(94 - (s.fDampCoulomb / maxF) * 62).toFixed(1)}`)
    .join(' ');

  return (
    <div data-testid="ch03-anim-lab-5" className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 p-3.5">
        <div className="space-y-1">
          <label htmlFor="ch03-lab5-r" className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'نسبت فرکانسی r' : 'Frequency ratio r'}</span>
            <span className="font-mono text-sky-700 dark:text-sky-300">{r.toFixed(2)}</span>
          </label>
          <input id="ch03-lab5-r" type="range" min={0.4} max={1.8} step={0.05} value={r} onChange={(e) => setR(Number(e.target.value))} className="w-full accent-sky-600" />
        </div>
        <div className="space-y-1">
          <label htmlFor="ch03-lab5-zeta" className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'میرایی ویسکوز ζ' : 'Viscous damping ζ'}</span>
            <span className="font-mono text-emerald-700 dark:text-emerald-300">{(zeta * 100).toFixed(0)}%</span>
          </label>
          <input id="ch03-lab5-zeta" type="range" min={0.03} max={0.35} step={0.01} value={zeta} onChange={(e) => setZeta(Number(e.target.value))} className="w-full accent-emerald-600" />
        </div>
        <div className="space-y-1">
          <label htmlFor="ch03-lab5-mu" className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'نسبت اصطکاک μN / F₀' : 'Friction ratio μN / F₀'}</span>
            <span className="font-mono text-rose-700 dark:text-rose-300">{frictionRatio.toFixed(2)}</span>
          </label>
          <input id="ch03-lab5-mu" type="range" min={0.05} max={0.9} step={0.05} value={frictionRatio} onChange={(e) => setFrictionRatio(Number(e.target.value))} className="w-full accent-rose-600" />
        </div>
      </div>

      {coulombTheory.unboundedAtResonance && (
        <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50/85 dark:bg-rose-950/35 px-3.5 py-2 text-xs text-rose-900 dark:text-rose-200">
          <RichMathText
            text={
              isFa
                ? `شرط بحرانی کولن فعال است: چون $\\mu N / F_0 = ${frictionRatio.toFixed(2)} < \\pi/4 \\approx 0.785$ (یعنی $F_0 > (4/\\pi)\\mu N$)، در تشدید دقیق $r=1$ اصطکاک خشک به‌تنهایی قادر به محدود کردن دامنه نیست و پاسخ کولنی بی‌کران رشد می‌کند!`
                : `Coulomb unbounded criterion met: $\\mu N / F_0 = ${frictionRatio.toFixed(2)} < \\pi/4 \\approx 0.785$ ($F_0 > (4/\\pi)\\mu N$), so dry friction alone cannot bound $r=1$ resonance!`
            }
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3">
          <svg viewBox="0 0 274 186" className="w-full h-auto" role="img" aria-label="RK4 time response comparison of viscous and Coulomb damping">
            <text x="137" y="16" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-bold">
              {isFa ? 'مقایسه عددی RK4: پاسخ زمانی ویسکوز در برابر کولنی' : 'RK4 Time History: Viscous vs. Coulomb'}
            </text>
            <line x1="32" y1="94" x2="260" y2="94" className="stroke-slate-300 dark:stroke-slate-700" />
            <polyline points={vTrace} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2" />
            <polyline points={cTrace} fill="none" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="1.8" strokeDasharray="4 2" />
            <text x="137" y="177" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-mono">
              ― Viscous (ΔE={energy.energyPerCycleJ.toFixed(1)} J/cyc) · --- Coulomb (F_d=±μN)
            </text>
          </svg>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3">
          <svg viewBox="0 0 260 186" className="w-full h-auto" role="img" aria-label="Hysteresis loops viscous ellipse versus Coulomb rectangle">
            <text x="130" y="16" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-bold">
              {isFa ? 'حلقه‌های اتلاف انرژی (f_D در برابر u)' : 'Damping Hysteresis Loops (f_D vs. u)'}
            </text>
            <line x1="26" y1="94" x2="236" y2="94" className="stroke-slate-300 dark:stroke-slate-700" />
            <line x1="130" y1="24" x2="130" y2="164" className="stroke-slate-300 dark:stroke-slate-700" />
            <polyline points={viscLoop} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.1" />
            <polyline points={coulLoop} fill="none" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2" />
            <text x="130" y="177" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-mono">
              Ellipse = πcωU² | Rectangle = 4μNU | Avg P_d = {energy.avgDampingPowerW.toFixed(1)} W
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * LAB 6: Fourier Series Builder & Periodic SDOF Harmonic Superposition
 * ============================================================================ */
const Lab6FourierSuperposition: React.FC<{ isFa: boolean }> = ({ isFa }) => {
  const [kind, setKind] = useState<PeriodicWaveformKind>('square');
  const [maxH, setMaxH] = useState(7);
  const [r1, setR1] = useState(0.333);
  const [zeta, setZeta] = useState(0.05);

  const result = useMemo(
    () =>
      computePeriodicSDOFResponse({
        kind,
        P0: 10,
        k: 10, // u_st = 1.0
        zeta,
        r1,
        maxHarmonic: maxH,
        samples: 200,
        cycles: 2,
      }),
    [kind, maxH, r1, zeta]
  );

  const maxF = 14;
  const maxU = Math.max(1.8, ...result.waveform.map((p) => Math.abs(p.uTotal)));

  const traceForce = (fn: (p: (typeof result.waveform)[number]) => number) =>
    result.waveform
      .map((p, i) => `${(30 + (i / (result.waveform.length - 1)) * 224).toFixed(1)},${(94 - (fn(p) / maxF) * 66).toFixed(1)}`)
      .join(' ');

  const traceDisp = (fn: (p: (typeof result.waveform)[number]) => number) =>
    result.waveform
      .map((p, i) => `${(30 + (i / (result.waveform.length - 1)) * 224).toFixed(1)},${(94 - (fn(p) / maxU) * 66).toFixed(1)}`)
      .join(' ');

  const dominantHarmonic = useMemo(
    () =>
      result.harmonicResponses.reduce(
        (best, h) => (h.dispAmp > best.dispAmp ? h : best),
        result.harmonicResponses[0]
      ),
    [result.harmonicResponses]
  );

  return (
    <div data-testid="ch03-anim-lab-6" className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['square', isFa ? 'موج مربعی' : 'Square Wave'],
            ['triangle', isFa ? 'موج مثلثی' : 'Triangle Wave'],
            ['sawtooth', isFa ? 'دندان‌اره‌ای' : 'Sawtooth'],
            ['rectified_pulse', isFa ? 'پالس مستطیلی' : 'Rect. Pulse'],
          ] as const
        ).map(([kVal, lbl]) => (
          <button
            key={kVal}
            type="button"
            onClick={() => setKind(kVal)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              kind === kVal
                ? 'bg-sky-600 text-white border-sky-600'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
            }`}
          >
            {lbl}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setKind('square');
            setR1(0.333);
            setZeta(0.05);
            setMaxH(7);
          }}
          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors cursor-pointer"
        >
          {isFa ? 'تشدید هارمونیک سوم (r₁ = 1/3)' : '3rd-Harmonic Resonance (r₁ = 1/3)'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 p-3.5">
        <div className="space-y-1">
          <label htmlFor="ch03-lab6-n" className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'تعداد هارمونیک‌ها N' : 'Harmonics N'}</span>
            <span className="font-mono text-sky-700 dark:text-sky-300">{maxH}</span>
          </label>
          <input id="ch03-lab6-n" type="range" min={1} max={15} step={1} value={maxH} onChange={(e) => setMaxH(Number(e.target.value))} className="w-full accent-sky-600" />
        </div>
        <div className="space-y-1">
          <label htmlFor="ch03-lab6-r1" className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'نسبت فرکانس پایه r₁ = ω₀/ω_n' : 'Fundamental ratio r₁'}</span>
            <span className="font-mono text-rose-700 dark:text-rose-300">{r1.toFixed(3)}</span>
          </label>
          <input id="ch03-lab6-r1" type="range" min={0.15} max={1.4} step={0.01} value={r1} onChange={(e) => setR1(Number(e.target.value))} className="w-full accent-rose-600" />
        </div>
        <div className="space-y-1">
          <label htmlFor="ch03-lab6-zeta" className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'نسبت میرایی ζ' : 'Damping ζ'}</span>
            <span className="font-mono text-emerald-700 dark:text-emerald-300">{(zeta * 100).toFixed(0)}%</span>
          </label>
          <input id="ch03-lab6-zeta" type="range" min={0.02} max={0.35} step={0.01} value={zeta} onChange={(e) => setZeta(Number(e.target.value))} className="w-full accent-emerald-600" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Fourier Partial Sum */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3">
          <svg viewBox="0 0 264 186" className="w-full h-auto" role="img" aria-label="Fourier series approximation of periodic wave">
            <text x="132" y="16" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-bold">
              {isFa ? `مجموع جزئی فوریه (N = ${maxH}) در برابر موج دقیق` : `Fourier Partial Sum (N = ${maxH}) vs. Exact`}
            </text>
            <line x1="30" y1="94" x2="254" y2="94" className="stroke-slate-300 dark:stroke-slate-700" />
            <polyline points={traceForce((p) => p.forceExact)} fill="none" className="stroke-slate-400" strokeWidth="1.5" strokeDasharray="3 2" />
            <polyline points={traceForce((p) => p.forceApprox)} fill="none" className="stroke-amber-500" strokeWidth="2.1" />
            <text x="132" y="177" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-mono">
              --- Exact p(t) · ― Fourier Σ (Note ~9% Gibbs overshoot at jumps)
            </text>
          </svg>
        </div>

        {/* SDOF Superposition Response */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3">
          <svg viewBox="0 0 264 186" className="w-full h-auto" role="img" aria-label="SDOF periodic superposition response">
            <text x="132" y="16" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-bold">
              {isFa ? 'پاسخ برهم‌نهی سازه u(t) = Σ u_n(t)' : 'Superposed SDOF Response u(t) = Σ u_n(t)'}
            </text>
            <line x1="30" y1="94" x2="254" y2="94" className="stroke-slate-300 dark:stroke-slate-700" />
            <polyline points={traceDisp((p) => p.uByHarmonic[0] ?? 0)} fill="none" className="stroke-emerald-500" strokeWidth="1.3" strokeDasharray="3 2" />
            {maxH >= 3 && (
              <polyline points={traceDisp((p) => p.uByHarmonic[2] ?? 0)} fill="none" className="stroke-rose-500" strokeWidth="1.5" strokeDasharray="4 2" />
            )}
            <polyline points={traceDisp((p) => p.uTotal)} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.3" />
            <text x="132" y="177" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-mono">
              Dominant: n={dominantHarmonic?.n ?? 1} (r_n={dominantHarmonic?.rn.toFixed(2) ?? '0'}, R_d={dominantHarmonic?.Rd.toFixed(1) ?? '0'})
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
};

export const ChopraCh03InteractiveAnimations: React.FC<Props> = ({ isFa }) => {
  const [activeLab, setActiveLab] = useState(0);
  const [showStoryboards, setShowStoryboards] = useState(false);

  const currentTab = LAB_TABS[activeLab];

  return (
    <div className="space-y-6">
      {/* Lab Switcher Bar */}
      <div className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white/95 dark:bg-slate-900/75 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {isFa
                ? 'آزمایشگاه‌های انیمیشن فیزیکی تعاملی فصل سوم (پوشش کامل ۱۳ موضوع انیمیشن)'
                : 'Interactive Physics Animation Labs — Chapter 3 (All 13 Topics)'}
            </h3>
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {isFa ? '۷ شبیه‌ساز زنده · ۱۳ استوری‌بورد تخصصی' : '7 Live Simulators · 13 Storyboards'}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Chapter 3 interactive labs">
          {LAB_TABS.map((tab) => {
            const active = tab.idx === activeLab;
            return (
              <button
                key={tab.idx}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`ch03-lab-btn-${tab.idx}`}
                onClick={() => setActiveLab(tab.idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {isFa ? tab.shortFa : tab.shortEn}
              </button>
            );
          })}
        </div>

        <div className="pt-2 border-t border-slate-200/75 dark:border-slate-800">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              <RichMathText text={isFa ? currentTab.titleFa : currentTab.titleEn} />
            </span>
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            <RichMathText text={isFa ? currentTab.subFa : currentTab.subEn} />
          </p>
        </div>

        {/* Active Lab Body */}
        <div>
          {activeLab === 0 && <Lab0TransientPhase isFa={isFa} />}
          {activeLab === 1 && <Lab1ResonanceDMF isFa={isFa} />}
          {activeLab === 2 && <Lab2ShakerHalfPower isFa={isFa} />}
          {activeLab === 3 && <Lab3Transmissibility isFa={isFa} />}
          {activeLab === 4 && <Lab4BaseAndSensors isFa={isFa} />}
          {activeLab === 5 && <Lab5EnergyViscousCoulomb isFa={isFa} />}
          {activeLab === 6 && <Lab6FourierSuperposition isFa={isFa} />}
        </div>
      </div>

      {/* Collapsible 13-Animation Director's Storyboard Drawer */}
      <div className="rounded-2xl border border-indigo-200/85 dark:border-indigo-800/65 bg-indigo-50/35 dark:bg-indigo-950/20 overflow-hidden">
        <button
          type="button"
          data-testid="ch03-storyboards-toggle"
          onClick={() => setShowStoryboards((s) => !s)}
          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-indigo-50/70 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Film className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {isFa
                  ? 'دفترچه کامل طراحی و استوری‌بورد ۱۳ انیمیشن علمی فصل سوم'
                  : 'Complete Director’s Storyboards for All 13 Chapter 3 Animations'}
              </div>
              <div className="text-[11.5px] text-slate-600 dark:text-slate-400">
                {isFa
                  ? 'شامل هدف آموزشی، نمای آغازین، توالی فریم‌به‌فریم، حرکت اجزا، زاویه دوربین، نمایش نیروها، نمودارهای هم‌زمان و متن گفتار علمی'
                  : 'Includes objectives, opening views, frame-by-frame sequences, camera cues, force vectors, sync plots & narration'}
              </div>
            </div>
          </div>
          {showStoryboards ? (
            <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
          )}
        </button>

        {showStoryboards && (
          <div className="p-4 pt-1 grid grid-cols-1 md:grid-cols-2 gap-3.5 border-t border-indigo-200/60 dark:border-indigo-800/50">
            {CH03_ANIMATION_STORYBOARDS.map((sb) => (
              <article
                key={sb.id}
                className="rounded-xl border border-slate-200/85 dark:border-slate-700/75 bg-white dark:bg-slate-900/90 p-3.5 space-y-2 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                      {isFa ? `انیمیشن ${sb.number} · مدت پیشنهادی ${sb.durationSec} ثانیه` : `Animation ${sb.number} · ${sb.durationSec}s`}
                    </div>
                    <h5 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      <RichMathText text={isFa ? sb.titleFa : sb.titleEn} />
                    </h5>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveLab(sb.linkedLabIndex);
                      setShowStoryboards(false);
                    }}
                    className="shrink-0 px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300 text-[11px] font-bold hover:bg-sky-100 dark:hover:bg-sky-900/70 transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <Waves className="w-3 h-3" />
                    <span>{isFa ? `اجرا در آزمایشگاه ${sb.linkedLabIndex + 1}` : `Open Lab ${sb.linkedLabIndex + 1}`}</span>
                  </button>
                </div>

                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  <strong>{isFa ? 'هدف آموزشی: ' : 'Objective: '}</strong>
                  <RichMathText text={isFa ? sb.objectiveFa : sb.objectiveEn} />
                </p>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  <strong>{isFa ? 'نمای آغازین: ' : 'Opening View: '}</strong>
                  <RichMathText text={isFa ? sb.openingViewFa : sb.openingViewEn} />
                </p>
                <div className="space-y-1">
                  <div className="font-bold text-slate-800 dark:text-slate-200">
                    {isFa ? 'توالی مراحل:' : 'Sequence:'}
                  </div>
                  <ol className="list-decimal list-inside space-y-0.5 text-slate-700 dark:text-slate-300">
                    {(isFa ? sb.sequenceFa : sb.sequenceEn).map((step, i) => (
                      <li key={i}>
                        <RichMathText text={step} />
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="grid grid-cols-1 gap-1 pt-1 border-t border-slate-100 dark:border-slate-800 text-[11.5px] text-slate-600 dark:text-slate-400">
                  <div>
                    <strong>{isFa ? 'حرکت اجزا: ' : 'Kinematics: '}</strong>
                    <RichMathText text={isFa ? sb.componentMotionFa : sb.componentMotionEn} />
                  </div>
                  <div>
                    <strong>{isFa ? 'دوربین: ' : 'Camera: '}</strong>
                    <RichMathText text={isFa ? sb.cameraFa : sb.cameraEn} />
                  </div>
                  <div>
                    <strong>{isFa ? 'نمایش نیروها: ' : 'Force Vectors: '}</strong>
                    <RichMathText text={isFa ? sb.forceVizFa : sb.forceVizEn} />
                  </div>
                  <div>
                    <strong>{isFa ? 'نمودارهای هم‌زمان: ' : 'Sync Plots: '}</strong>
                    <RichMathText text={isFa ? sb.syncChartsFa : sb.syncChartsEn} />
                  </div>
                  <div className="italic text-slate-700 dark:text-slate-300">
                    <strong>{isFa ? 'گفتار علمی: ' : 'Narration: '}</strong>
                    <RichMathText text={isFa ? sb.narrationFa : sb.narrationEn} />
                  </div>
                  <div className="text-emerald-800 dark:text-emerald-300 flex items-start gap-1">
                    <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      <strong>{isFa ? 'نتیجه یادگیری: ' : 'Outcome: '}</strong>
                      <RichMathText text={isFa ? sb.outcomeFa : sb.outcomeEn} />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
