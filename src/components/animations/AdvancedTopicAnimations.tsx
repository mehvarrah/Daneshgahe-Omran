import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { SvgSymText } from '../lesson/TextbookMath';

/** Shared lightweight rAF phase hook (respects prefers-reduced-motion) */
function useAnimPhase(playing: boolean, speed = 1.0): number {
  const [phase, setPhase] = useState(0);
  const lastRef = useRef<number | null>(null);

  useEffect(() => {
    if (!playing || typeof window === 'undefined') {
      lastRef.current = null;
      return;
    }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = 0;
    const step = (now: number) => {
      if (lastRef.current !== null) {
        const dt = Math.min(0.05, (now - lastRef.current) / 1000);
        setPhase((p) => (p + dt * speed) % (Math.PI * 200));
      }
      lastRef.current = now;
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      lastRef.current = null;
    };
  }, [playing, speed]);

  return phase;
}

const AnimToggleBtn: React.FC<{
  playing: boolean;
  onToggle: () => void;
  uiLang: 'fa' | 'en';
}> = ({ playing, onToggle, uiLang }) => (
  <button
 type="button"
 onClick={onToggle}
 className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold flex items-center gap-1 cursor-pointer hover:border-teal-500 transition-colors"
 >
    {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
    <span>{playing ? (uiLang === 'fa' ? 'توقف' : 'Pause') : uiLang === 'fa' ? 'پخش' : 'Play'}</span>
  </button>
);

// ============================================================================
// 1. TOPIC 04: STRESS CONCENTRATION FLOW STREAMLINES & PEAK PROFILE (K_t)
// ============================================================================
export const StressConcentrationAnimator: React.FC<{
  holeDw: number;
  nomStress: number;
  ktVal: number;
  langMode: LangMode;
}> = ({ holeDw, nomStress, ktVal, langMode }) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [playing, setPlaying] = useState(true);
  const phase = useAnimPhase(playing, 1.8);
  const dashOffset = -(phase * 14) % 28;

  const rHole = 10 + holeDw * 34; // hole radius in SVG units
  const sigMax = ktVal * nomStress;

  // Potential-flow inspired stress streamlines around circular hole
  const streamlineYs = [-42, -30, -18, -8, 8, 18, 30, 42];
  const makeStreamline = (y0: number) => {
    const pts: string[] = [];
    const sign = y0 >= 0 ? 1 : -1;
    for (let i = 0; i <= 36; i++) {
      const x = -115 + (i / 36) * 230;
      const dist2 = x * x + y0 * y0;
      // Smooth deflection around hole radius rHole
      const deflect = (rHole * rHole * Math.abs(y0)) / Math.max(rHole * rHole * 0.7, dist2 + rHole * rHole * 0.35);
      const y = y0 + sign * deflect * 0.72 * Math.exp(-(x * x) / (rHole * rHole * 5.2));
      const clampedY = Math.max(-52, Math.min(52, y));
      pts.push(`${i === 0 ? 'M' : 'L'} ${(145 + x).toFixed(1)},${(75 + clampedY).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  // Nonlinear stress decay profile along net ligament y in [rHole, 55]
  const profilePts = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 20; i++) {
      const frac = i / 20;
      const y = rHole + frac * (54 - rHole);
      const ratio = rHole / Math.max(rHole, y);
      // Kirsch-type stress decay: 1 + 0.5*(a/r)^2 + 1.5*(a/r)^4 scaled to ktVal
      const kLocal = 1 + (ktVal - 1) * (0.35 * ratio * ratio + 0.65 * Math.pow(ratio, 4));
      const xOff = Math.min(72, (kLocal / 3.2) * 68);
      pts.push(`${(320 + xOff).toFixed(1)},${(75 - y).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [rHole, ktVal]);

  return (
    <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-bold text-teal-800 dark:text-teal-300">
          {uiLang === 'fa'
            ? 'شبیه‌ساز خطوط جریان تنش (Stress Flow) و جهش موضعی در لبه سوراخ'
            : 'Animated Stress-Flow Streamlines & Kirsch Net-Ligament Profile'}
        </span>
        <AnimToggleBtn playing={playing} onToggle={() => setPlaying((v) => !v)} uiLang={uiLang} />
      </div>
      <svg viewBox="0 0 430 150" className="w-full h-40 select-none">
        {/* Plate body */}
        <rect x="28" y="18" width="234" height="114" rx="5" className="fill-teal-600/10 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
        {/* Animated stress flow streamlines */}
        {streamlineYs.map((y0, idx) => (
          <path
            key={idx}
            d={makeStreamline(y0)}
            fill="none"
            className={Math.abs(y0) <= 18 ? 'stroke-rose-500/80' : 'stroke-sky-600/70 dark:stroke-sky-400/70'}
            strokeWidth={Math.abs(y0) <= 18 ? '1.6' : '1.2'}
            strokeDasharray="6 4"
            strokeDashoffset={dashOffset}
          />
        ))}
        {/* Hole */}
        <circle cx="145" cy="75" r={rHole} className="fill-white dark:fill-[#0B1722] stroke-rose-600" strokeWidth="2.4" />
        {/* Peak hot-spot markers at top & bottom of hole */}
        <circle cx="145" cy={75 - rHole} r="4.2" className="fill-rose-600" />
        <circle cx="145" cy={75 + rHole} r="4.2" className="fill-rose-600" />
        {/* Tensile pull arrows */}
        <line x1="6" y1="75" x2="24" y2="75" className="stroke-amber-600" strokeWidth="2.4" />
        <polygon points="10,71 10,79 3,75" className="fill-amber-600" />
        <line x1="266" y1="75" x2="284" y2="75" className="stroke-amber-600" strokeWidth="2.4" />
        <polygon points="280,71 280,79 287,75" className="fill-amber-600" />

        {/* Right pane: Nonlinear Kirsch stress distribution on upper ligament */}
        <line x1="320" y1="20" x2="320" y2={75 - rHole} className="stroke-slate-500" strokeWidth="1.6" />
        <line x1="320" y1="75" x2="405" y2="75" className="stroke-slate-400" strokeWidth="1" strokeDasharray="3 3" />
        <line
          x1={320 + (1 / 3.2) * 68}
          y1="20"
          x2={320 + (1 / 3.2) * 68}
          y2={75 - rHole}
          className="stroke-amber-500"
          strokeWidth="1.4"
          strokeDasharray="4 2"
        />
        <polyline fill="none" stroke="#e11d48" strokeWidth="2.6" points={profilePts} />
        <text x="322" y="15" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[9.5px] font-bold">
          <SvgSymText text={`σ_max = ${sigMax.toFixed(0)} MPa (K_t=${ktVal.toFixed(2)})`} />
        </text>
        <text x="322" y="102" className="fill-amber-600 dark:fill-amber-400 font-mono-tabular text-[9px]">
          <SvgSymText text={`σ_nom = ${nomStress} MPa`} />
        </text>
        <text x="145" y="144" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 font-mono-tabular text-[9.5px]">
          {uiLang === 'fa'
            ? `تراکم خطوط نیرو در لبه سوراخ · d/w = ${holeDw.toFixed(2)}`
            : `Streamline crowding at hole edge · d/w = ${holeDw.toFixed(2)}`}
        </text>
      </svg>
    </div>
  );
};

// ============================================================================
// 2. TOPIC 05: DEDICATED FATIGUE S-N CURVE + CYCLIC WAVE + GOODMAN ENVELOPE
// ============================================================================
export const FatigueSNExplorer: React.FC<{ langMode: LangMode }> = ({ langMode }) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [alloy, setAlloy] = useState<'steel' | 'aluminum'>('steel');
  const [sigMean, setSigMean] = useState<number>(120); // MPa
  const [sigAmp, setSigAmp] = useState<number>(150); // MPa
  const [playing, setPlaying] = useState(true);
  const phase = useAnimPhase(playing, 3.2);

  // Material baselines
  const Su = alloy === 'steel' ? 620 : 450; // MPa
  const Sy = alloy === 'steel' ? 420 : 320; // MPa
  const Se = alloy === 'steel' ? 270 : 140; // MPa (steel knee at 1e6; Al reference at 1e7)

  // Modified Goodman equivalent completely reversed stress & safety factor
  const goodmanRatio = sigAmp / Se + Math.max(0, sigMean) / Su;
  const fsGoodman = goodmanRatio > 0 ? 1 / goodmanRatio : 99;
  const fsYield = Sy / Math.max(1, Math.abs(sigMean) + sigAmp);
  const sigRevEq = sigMean < Su ? sigAmp / Math.max(0.05, 1 - Math.max(0, sigMean) / Su) : Su * 2;

  // Basquin life estimate N_f between 10^3 (0.9 Su) and 10^6 (Se for steel) or 10^7 (Al)
  const s1000 = 0.9 * Su;
  const nKnee = alloy === 'steel' ? 1e6 : 5e7;
  const bSlope = Math.log10(Se / s1000) / Math.log10(nKnee / 1e3);
  const infiniteLife = alloy === 'steel' && sigRevEq <= Se;
  const estCycles = infiniteLife
    ? Infinity
    : sigRevEq >= s1000
    ? 1000
    : Math.max(1000, Math.min(1e9, 1e3 * Math.pow(sigRevEq / s1000, 1 / bSlope)));

  // Cyclic waveform path
  const wavePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 48; i++) {
      const x = 18 + (i / 48) * 165;
      const val = sigMean + sigAmp * Math.sin((i / 48) * Math.PI * 6 - phase);
      const y = 78 - (val / (Su * 0.95)) * 52;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${Math.max(12, Math.min(126, y)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [sigMean, sigAmp, Su, phase]);

  // Goodman map coordinates: X = sigMean (0..Su -> 225..395), Y = sigAmp (0..Sy -> 124..22)
  const gx = (sm: number) => 225 + (Math.max(0, Math.min(Su, sm)) / Su) * 170;
  const gy = (sa: number) => 124 - (Math.max(0, Math.min(Sy, sa)) / Sy) * 102;
  const gerberPts = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 20; i++) {
      const sm = (i / 20) * Su;
      const sa = Se * (1 - (sm / Su) ** 2);
      pts.push(`${i === 0 ? 'M' : 'L'} ${gx(sm).toFixed(1)},${gy(sa).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [Su, Se, Sy]);

  return (
    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-slate-800 dark:text-white">
          {uiLang === 'fa'
            ? 'آزمایشگاه خستگی چرخه‌ای: موج تنش، نمودار S–N و معیار گودمن / گربر'
            : 'Interactive Fatigue Lab: Cyclic Stress Wave, S–N Life & Goodman / Gerber Diagram'}
        </span>
        <div className="flex items-center gap-1.5">
          <button
 type="button"
 onClick={() => setAlloy('steel')}
 className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
 alloy === 'steel' ? 'bg-teal-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
 }`}
 >
            {uiLang === 'fa' ? 'فولاد (دارای حد دوام Se)' : 'Steel (Endurance Knee)'}
          </button>
          <button
 type="button"
 onClick={() => setAlloy('aluminum')}
 className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
 alloy === 'aluminum' ? 'bg-teal-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
 }`}
 >
            {uiLang === 'fa' ? 'آلومینیوم (بدون حد افقی)' : 'Aluminum (No Knee)'}
          </button>
          <AnimToggleBtn playing={playing} onToggle={() => setPlaying((v) => !v)} uiLang={uiLang} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div dir="ltr" className="lg:col-span-7 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
          <svg viewBox="0 0 420 148" className="w-full h-44 select-none">
            {/* Left Pane: Animated Cyclic Stress Waveform */}
            <text x="103" y="13" textAnchor="middle" className="fill-teal-700 dark:fill-teal-400 text-[9.5px] font-bold">
              {uiLang === 'fa' ? 'موج تنش چرخه‌ای σ(t)' : 'Cyclic Stress σ(t)'}
            </text>
            <line x1="18" y1="78" x2="188" y2="78" className="stroke-slate-400" strokeWidth="1" />
            <line
              x1="18"
              y1={78 - (sigMean / (Su * 0.95)) * 52}
              x2="188"
              y2={78 - (sigMean / (Su * 0.95)) * 52}
              className="stroke-amber-500"
              strokeWidth="1.2"
              strokeDasharray="4 2"
            />
            <path d={wavePath} fill="none" className="stroke-teal-600 dark:stroke-teal-400" strokeWidth="2.3" />
            <text x="103" y="139" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 font-mono-tabular text-[9px]">
              σ_max={(sigMean + sigAmp).toFixed(0)} · σ_min={(sigMean - sigAmp).toFixed(0)} MPa
            </text>

            {/* Divider */}
            <line x1="202" y1="10" x2="202" y2="140" className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="1" />

            {/* Right Pane: Modified Goodman vs Gerber vs Langer Yield Line */}
            <text x="312" y="13" textAnchor="middle" className="fill-sky-700 dark:fill-sky-400 text-[9.5px] font-bold">
              {uiLang === 'fa' ? 'نمودار گودمن (خطی) و گربر (سهموی)' : 'Modified Goodman vs. Gerber Envelope'}
            </text>
            <line x1="225" y1="124" x2="402" y2="124" className="stroke-slate-500" strokeWidth="1.4" />
            <line x1="225" y1="124" x2="225" y2="18" className="stroke-slate-500" strokeWidth="1.4" />

            {/* Gerber parabola */}
            <path d={gerberPts} fill="none" className="stroke-sky-500/80" strokeWidth="1.6" strokeDasharray="4 2" />
            {/* Langer First-Cycle Yield Line (Sy -> Sy) */}
            <line x1={gx(0)} y1={gy(Sy)} x2={gx(Sy)} y2={gy(0)} className="stroke-amber-500" strokeWidth="1.5" strokeDasharray="3 3" />
            {/* Modified Goodman Line (Se -> Su) */}
            <line x1={gx(0)} y1={gy(Se)} x2={gx(Su)} y2={gy(0)} className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.4" />
            {/* Radial load ray */}
            <line x1={gx(0)} y1={gy(0)} x2={gx(sigMean)} y2={gy(sigAmp)} className="stroke-rose-500/70" strokeWidth="1.4" strokeDasharray="2 2" />
            <circle
              cx={gx(sigMean)}
              cy={gy(sigAmp)}
              r="5"
              className={fsGoodman < 1 || fsYield < 1 ? 'fill-rose-600 stroke-white' : 'fill-emerald-500 stroke-white'}
              strokeWidth="1.6"
            />
            <text x="398" y="138" textAnchor="end" className="fill-slate-500 font-mono-tabular text-[9px]">σ_m (Su={Su})</text>
            <text x="230" y={Math.max(30, gy(Se) - 6)} className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[8.5px] font-bold">Se={Se}</text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-2.5 text-xs">
          <div className="space-y-1">
            <div className="flex justify-between">
              <span>{uiLang === 'fa' ? 'تنش متناوب σ_a' : 'Alternating Stress σ_a'}</span>
              <span dir="ltr" className="font-mono-tabular font-bold">{sigAmp} MPa</span>
            </div>
            <input type="range" min={20} max={320} step={10} value={sigAmp} onChange={(e) => setSigAmp(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span>{uiLang === 'fa' ? 'تنش میانگین σ_m' : 'Mean Stress σ_m'}</span>
              <span dir="ltr" className="font-mono-tabular font-bold">{sigMean} MPa</span>
            </div>
            <input type="range" min={0} max={420} step={10} value={sigMean} onChange={(e) => setSigMean(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 font-mono-tabular">
            <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5">
              <div className="text-[10px] text-slate-500">{uiLang === 'fa' ? 'ضریب اطمینان گودمن' : 'Goodman FS'}</div>
              <div className={`text-sm font-bold ${fsGoodman < 1 ? 'text-rose-600' : 'text-teal-700 dark:text-teal-400'}`}>
                n = {fsGoodman.toFixed(2)}
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5">
              <div className="text-[10px] text-slate-500">{uiLang === 'fa' ? 'عمر تخمینی S–N' : 'Est. S–N Life N_f'}</div>
              <div className={`text-sm font-bold ${infiniteLife ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                {infiniteLife ? (uiLang === 'fa' ? 'عمر نامحدود (∞)' : 'Infinite (∞)') : `${estCycles.toExponential(1)} cyc`}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. TOPIC 08: COMPOSITE OFF-AXIS LAMINA ANISOTROPY E_x(theta) ANIMATOR
// ============================================================================
export const CompositeAnisotropyAnimator: React.FC<{
  E1: number;
  E2: number;
  langMode: LangMode;
}> = ({ E1, E2, langMode }) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [thetaDeg, setThetaDeg] = useState(25);
  const [playing, setPlaying] = useState(true);
  const phase = useAnimPhase(playing, 1.4);

  const G12 = Math.max(2.0, E2 * 0.42);
  const nu12 = 0.28;

  const evalEx = (deg: number) => {
    const r = (deg * Math.PI) / 180;
    const c = Math.cos(r);
    const s = Math.sin(r);
    const inv =
      (c ** 4) / E1 +
      (1 / G12 - (2 * nu12) / E1) * (s * s * c * c) +
      (s ** 4) / E2;
    return 1 / inv;
  };

  const ExCurr = evalEx(thetaDeg);
  const stretchPx = 4 + 6 * (0.5 + 0.5 * Math.sin(phase * 1.6));
  const shearSkew = Math.sin((2 * thetaDeg * Math.PI) / 180) * stretchPx * 0.85;

  const curvePts = useMemo(() => {
    const pts: string[] = [];
    for (let deg = 0; deg <= 90; deg += 3) {
      const ex = evalEx(deg);
      const px = 228 + (deg / 90) * 165;
      const py = 122 - (ex / Math.max(10, E1)) * 92;
      pts.push(`${deg === 0 ? 'M' : 'L'} ${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [E1, E2, G12]);

  const dotX = 228 + (thetaDeg / 90) * 165;
  const dotY = 122 - (ExCurr / Math.max(10, E1)) * 92;

  return (
    <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-teal-800 dark:text-teal-300">
          {uiLang === 'fa'
            ? 'شبیه‌ساز لایه ارتوتروپیک زاویه‌دار θ و افت شدید سختی خارج‌محوری E_x(θ)'
            : 'Off-Axis Orthotropic Lamina Angle θ & Transformed Stiffness E_x(θ)'}
        </span>
        <div className="flex items-center gap-2">
          <span dir="ltr" className="font-mono-tabular font-bold text-amber-600 dark:text-amber-400">
            θ = {thetaDeg}° · E_x = {ExCurr.toFixed(1)} GPa
          </span>
          <AnimToggleBtn playing={playing} onToggle={() => setPlaying((v) => !v)} uiLang={uiLang} />
        </div>
      </div>

      <svg viewBox="0 0 420 144" className="w-full h-40 select-none">
        {/* Left: Animated shearing & stretching ply specimen with angled fibers */}
        <g transform="translate(100,72)">
          <polygon
            points={`${-56 - stretchPx},${-36} ${56 + stretchPx + shearSkew},${-36} ${56 + stretchPx - shearSkew},${36} ${-56 - stretchPx},${36}`}
            className="fill-teal-600/15 stroke-teal-700 dark:stroke-teal-400"
            strokeWidth="2"
          />
          <g clipPath="url(#plyClip)">
            <defs>
              <clipPath id="plyClip">
                <rect x="-54" y="-34" width="108" height="68" />
              </clipPath>
            </defs>
            <g transform={`rotate(${-thetaDeg})`}>
              {[-48, -36, -24, -12, 0, 12, 24, 36, 48].map((y) => (
                <line key={y} x1="-80" y1={y} x2="80" y2={y} className="stroke-amber-600/80 dark:stroke-amber-400/80" strokeWidth="2.2" />
              ))}
            </g>
          </g>
          {/* Tensile arrows */}
          <line x1={-84} y1="0" x2={-62 - stretchPx} y2="0" className="stroke-rose-600" strokeWidth="2.2" />
          <line x1={62 + stretchPx} y1="0" x2={84} y2="0" className="stroke-rose-600" strokeWidth="2.2" />
          <text x="0" y="54" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 font-mono-tabular text-[9px]">
            {uiLang === 'fa' ? `زاویه الیاف θ = ${thetaDeg}° (کوپلینگ برشی)` : `Fiber Angle θ = ${thetaDeg}° (Shear Coupling)`}
          </text>
        </g>

        {/* Right: E_x(theta) Curve */}
        <line x1="228" y1="122" x2="398" y2="122" className="stroke-slate-500" strokeWidth="1.4" />
        <line x1="228" y1="122" x2="228" y2="20" className="stroke-slate-500" strokeWidth="1.4" />
        <path d={curvePts} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.6" />
        <circle cx={dotX} cy={dotY} r="4.8" className="fill-rose-600 stroke-white" strokeWidth="1.5" />
        <text x="234" y="25" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[9px] font-bold">
          E₁={E1.toFixed(0)} → E₂={E2.toFixed(1)} GPa
        </text>
        <text x="394" y="136" textAnchor="end" className="fill-slate-500 font-mono-tabular text-[9px]">
          0° → θ → 90°
        </text>
      </svg>

      <div className="flex items-center gap-3 text-xs">
        <span className="shrink-0 text-slate-600 dark:text-slate-300">
          {uiLang === 'fa' ? 'زاویه الیاف θ:' : 'Ply Angle θ:'}
        </span>
        <input
          type="range"
          min={0}
          max={90}
          step={5}
          value={thetaDeg}
          onChange={(e) => setThetaDeg(Number(e.target.value))}
          className="flex-1 accent-amber-500 cursor-pointer"
        />
      </div>
    </div>
  );
};

// ============================================================================
// 4. TOPIC 09: SHEAR CENTER ANIMATED SHEAR FLOW q(s) & TWIST VS PURE BENDING
// ============================================================================
export const ShearCenterTwistAnimator: React.FC<{
  chanB_mm: number;
  chanH_mm: number;
  e_mm: number;
  langMode: LangMode;
}> = ({ chanB_mm, chanH_mm, e_mm, langMode }) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [loadAt, setLoadAt] = useState<'centroid' | 'shear_center'>('centroid');
  const [playing, setPlaying] = useState(true);
  const phase = useAnimPhase(playing, 2.2);

  const bPx = Math.min(68, Math.max(30, chanB_mm * 0.62));
  const hHalf = Math.min(48, Math.max(24, chanH_mm * 0.25));
  const ePx = Math.min(54, Math.max(12, e_mm * 0.95));
  const xCentroidPx = (bPx * bPx) / (2 * bPx + 2 * hHalf); // centroid inside channel

  const twistDeg = loadAt === 'centroid' ? Math.sin(phase) * 16 : 0;
  const vertDip = Math.sin(phase) * 7;
  const dashOffset = -(phase * 18) % 24;

  return (
    <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-teal-800 dark:text-teal-300">
          {uiLang === 'fa'
            ? 'انیمیشن شار برشی q(s) و مقایسه اعمال بار در مرکز سطح (پیچش!) با مرکز برش (خمش خالص)'
            : 'Animated Shear Flow q(s): Load at Centroid (Twist!) vs. Shear Center (Pure Bending)'}
        </span>
        <div className="flex items-center gap-1.5">
          <button
 type="button"
 onClick={() => setLoadAt('centroid')}
 className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
 loadAt === 'centroid' ? 'bg-rose-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
 }`}
 >
            {uiLang === 'fa' ? 'بار روی مرکز سطح C' : 'Load at Centroid C'}
          </button>
          <button
 type="button"
 onClick={() => setLoadAt('shear_center')}
 className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
 loadAt === 'shear_center' ? 'bg-teal-700 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
 }`}
 >
            {uiLang === 'fa' ? 'بار روی مرکز برش S' : 'Load at Shear Center S'}
          </button>
          <AnimToggleBtn playing={playing} onToggle={() => setPlaying((v) => !v)} uiLang={uiLang} />
        </div>
      </div>

      <svg viewBox="0 0 400 155" className="w-full h-40 select-none">
        {/* Reference centerline */}
        <line x1="40" y1="82" x2="360" y2="82" strokeDasharray="4 3" className="stroke-slate-400/70" strokeWidth="1" />

        {/* Animated twisting / translating C-Channel */}
        <g transform={`translate(0,${vertDip.toFixed(1)}) rotate(${twistDeg.toFixed(1)}, 190, 82)`}>
          <polyline
            points={`${190 + bPx},${82 - hHalf} 190,${82 - hHalf} 190,${82 + hHalf} ${190 + bPx},${82 + hHalf}`}
            fill="none"
            className="stroke-teal-700 dark:stroke-teal-400"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Animated Shear Flow path along midline (top flange left -> web down -> bottom flange right) */}
          <polyline
            points={`${190 + bPx - 4},${82 - hHalf} 190,${82 - hHalf} 190,${82 + hHalf} ${190 + bPx - 4},${82 + hHalf}`}
            fill="none"
            className="stroke-amber-400"
            strokeWidth="2.6"
            strokeDasharray="6 6"
            strokeDashoffset={dashOffset}
          />
          {/* Centroid C */}
          <circle cx={190 + xCentroidPx} cy="82" r="4" className="fill-sky-600 stroke-white" strokeWidth="1.2" />
          <text x={190 + xCentroidPx + 7} y="86" className="fill-sky-600 dark:fill-sky-400 font-mono-tabular text-[9.5px] font-bold">C</text>

          {/* Shear Center S */}
          <circle cx={190 - ePx} cy="82" r="4.5" className="fill-rose-600 stroke-white" strokeWidth="1.2" />
          <text x={190 - ePx - 12} y="86" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[9.5px] font-bold">S</text>
        </g>

        {/* Applied vertical shear force V */}
        {(() => {
          const lx = loadAt === 'shear_center' ? 190 - ePx : 190 + xCentroidPx;
          return (
            <>
              <line x1={lx} y1="16" x2={lx} y2="66" className={loadAt === 'shear_center' ? 'stroke-emerald-600' : 'stroke-rose-600'} strokeWidth="2.6" />
              <polygon points={`${lx - 4.5},62 ${lx + 4.5},62 ${lx},71`} className={loadAt === 'shear_center' ? 'fill-emerald-600' : 'fill-rose-600'} />
              <text x={lx} y="12" textAnchor="middle" className={`font-mono-tabular text-[9.5px] font-bold ${loadAt === 'shear_center' ? 'fill-emerald-700 dark:fill-emerald-400' : 'fill-rose-600 dark:fill-rose-400'}`}>
                V ({loadAt === 'shear_center' ? 'S · Twist = 0°' : 'C · Twisting!'})
              </text>
            </>
          );
        })()}

        <text x="200" y="148" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 font-mono-tabular text-[9.5px]">
          {loadAt === 'shear_center'
            ? uiLang === 'fa'
              ? `گشتاور کوپل بال‌ها (H·h) با گشتاور V·e متعادل شده و خمش خالص رخ می‌دهد (e = ${e_mm.toFixed(1)} mm)`
              : `Flange force couple H·h exactly balances V·e → pure bending with zero twist`
            : uiLang === 'fa'
            ? `بار از مرکز سطح C عبور می‌کند → لنگر پیچشی خالص T = V·(e + x̄) مقطع را می‌پیچاند!`
            : `Load at centroid C creates unbalanced torque T = V·(e + x̄) twisting the channel!`}
        </text>
      </svg>
    </div>
  );
};

// ============================================================================
// 5. TOPIC 11: UNSYMMETRICAL BENDING SHADED TENSION/COMPRESSION & CORNER STRESS
// ============================================================================
export const UnsymBendingAnimator: React.FC<{
  b_mm: number;
  h_mm: number;
  thetaDeg: number;
  langMode: LangMode;
}> = ({ b_mm, h_mm, thetaDeg, langMode }) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [playing, setPlaying] = useState(true);
  const phase = useAnimPhase(playing, 1.3);

  const M_kNm = 12; // reference bending moment = 12 kN·m
  const Iz = (b_mm * h_mm ** 3) / 12;
  const Iy = (h_mm * b_mm ** 3) / 12;
  const thRad = (thetaDeg * Math.PI) / 180;
  const Mz = M_kNm * 1e6 * Math.cos(thRad);
  const My = M_kNm * 1e6 * Math.sin(thRad);
  const betaRad = Math.atan((Iz / Iy) * Math.tan(thRad));
  const betaDeg = (betaRad * 180) / Math.PI;

  // Corner stresses sigma = -Mz*y/Iz + My*z/Iy at (±b/2, ±h/2)
  const sigCorner = (z: number, y: number) => (-Mz * y) / Iz + (My * z) / Iy;
  const sTR = sigCorner(b_mm / 2, h_mm / 2);
  const sTL = sigCorner(-b_mm / 2, h_mm / 2);
  const sBR = sigCorner(b_mm / 2, -h_mm / 2);
  const sBL = sigCorner(-b_mm / 2, -h_mm / 2);
  const sigPeak = Math.max(Math.abs(sTR), Math.abs(sTL), Math.abs(sBR), Math.abs(sBL));

  const rx = Math.min(50, Math.max(20, b_mm * 0.44));
  const ry = Math.min(54, Math.max(24, h_mm * 0.36));
  const pulse = 0.85 + 0.15 * Math.sin(phase * 2);

  return (
    <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-bold text-teal-800 dark:text-teal-300">
          {uiLang === 'fa'
            ? 'توزیع نواحی کشش (+) و فشار (−) و تنش چهار گوشه مقطع (M = 12 kN·m)'
            : 'Live Tension (+) vs. Compression (−) Zones & 4-Corner Stresses (M = 12 kN·m)'}
        </span>
        <AnimToggleBtn playing={playing} onToggle={() => setPlaying((v) => !v)} uiLang={uiLang} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        <svg viewBox="-125 -82 250 164" className="sm:col-span-7 w-full h-40 select-none">
          <defs>
            <clipPath id="unsymRectClip">
              <rect x={-rx} y={-ry} width={2 * rx} height={2 * ry} />
            </clipPath>
          </defs>
          {/* Tension/Compression half-planes clipped to rectangle */}
          <g clipPath="url(#unsymRectClip)">
            <g transform={`rotate(${-betaDeg})`}>
              <rect x="-120" y="-120" width="240" height="120" fill="rgba(14,165,233,0.22)" />
              <rect x="-120" y="0" width="240" height="120" fill="rgba(225,29,72,0.22)" />
            </g>
          </g>
          <rect x={-rx} y={-ry} width={2 * rx} height={2 * ry} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
          {/* Principal axes */}
          <line x1="-90" y1="0" x2="90" y2="0" strokeDasharray="3 3" className="stroke-slate-400" strokeWidth="1" />
          <line x1="0" y1="-68" x2="0" y2="68" strokeDasharray="3 3" className="stroke-slate-400" strokeWidth="1" />
          {/* Tilted Neutral Axis */}
          <line
            x1={-82 * Math.cos(betaRad)}
            y1={82 * Math.sin(betaRad)}
            x2={82 * Math.cos(betaRad)}
            y2={-82 * Math.sin(betaRad)}
            className="stroke-rose-600"
            strokeWidth="2.6"
          />
          {/* Animated Moment Vector M */}
          <line
            x1="0"
            y1="0"
            x2={(62 * pulse * Math.cos(thRad)).toFixed(1)}
            y2={(-62 * pulse * Math.sin(thRad)).toFixed(1)}
            className="stroke-amber-500"
            strokeWidth="2.8"
          />
          {/* Corner markers */}
          <text x={-rx - 6} y={-ry - 4} textAnchor="end" className="fill-sky-700 dark:fill-sky-300 font-mono-tabular text-[8.5px] font-bold">
            {sTL.toFixed(0)}
          </text>
          <text x={rx + 6} y={-ry - 4} textAnchor="start" className="fill-slate-600 dark:fill-slate-300 font-mono-tabular text-[8.5px] font-bold">
            {sTR >= 0 ? '+' : ''}{sTR.toFixed(0)}
          </text>
          <text x={-rx - 6} y={ry + 10} textAnchor="end" className="fill-slate-600 dark:fill-slate-300 font-mono-tabular text-[8.5px] font-bold">
            {sBL >= 0 ? '+' : ''}{sBL.toFixed(0)}
          </text>
          <text x={rx + 6} y={ry + 10} textAnchor="start" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[8.5px] font-bold">
            +{sBR.toFixed(0)}
          </text>
        </svg>

        <div className="sm:col-span-5 space-y-2 text-[11px] font-mono-tabular">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] p-2.5 space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-500">N.A. Angle β</span>
              <span className="font-bold text-rose-600 dark:text-rose-400">{betaDeg.toFixed(1)}°</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Tilt |β − θ|</span>
              <span className="font-bold text-amber-600 dark:text-amber-400">{Math.abs(betaDeg - thetaDeg).toFixed(1)}°</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">σ_max (Corner)</span>
              <span className="font-bold text-teal-700 dark:text-teal-300">±{sigPeak.toFixed(1)} MPa</span>
            </div>
          </div>
          <p className="font-sans text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
            {uiLang === 'fa'
              ? 'محور خنثی (قرمز) همواره به سمت محور ضعیف‌تر مقطع می‌چرخد و گوشه‌های دورتر از محور خنثی بیشینه کشش و فشار را تحمل می‌کنند.'
              : 'The neutral axis (red) rotates toward the weaker principal axis; the farthest opposite corners carry peak tension (+) and compression (−).'}
          </p>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 6. TOPICS 02 & 03: STRAIN ENERGY P-DELTA AREA + CASTIGLIANO DUMMY LOAD ANIMATOR
// ============================================================================
export const CastiglianoEnergyAnimator: React.FC<{
  mode: 'energy_methods' | 'castigliano';
  P_kN: number;
  L_m: number;
  EI_MNm2: number;
  langMode: LangMode;
}> = ({ mode, P_kN, L_m, EI_MNm2, langMode }) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [playing, setPlaying] = useState(true);
  const phase = useAnimPhase(playing, 1.8);

  const loadFrac = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(phase));
  const P_curr = P_kN * loadFrac;
  const tipDefMm = ((P_curr * 1e3) * (L_m * 1000) ** 3) / (3 * EI_MNm2 * 1e12);
  const tipSlopeMrad = (((P_curr * 1e3) * (L_m * 1000) ** 2) / (2 * EI_MNm2 * 1e12)) * 1000;
  const uStrainJ = 0.5 * (P_curr * 1e3) * (tipDefMm / 1000);
  const fullDefMm = ((P_kN * 1e3) * (L_m * 1000) ** 3) / (3 * EI_MNm2 * 1e12);
  const dipPx = Math.min(44, Math.max(4, (tipDefMm / Math.max(10, fullDefMm)) * 38));

  // Exact cubic cantilever curve w(s) = s^2*(3-s)/2
  const beamPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 24; i++) {
      const s = i / 24;
      const x = 32 + s * 165;
      const y = 44 + dipPx * (s * s * (3 - s)) / 2;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [dipPx]);

  const pdX = 245 + loadFrac * 135;
  const pdY = 118 - loadFrac * 86;

  return (
    <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-bold text-teal-800 dark:text-teal-300">
          {mode === 'castigliano'
            ? uiLang === 'fa'
              ? 'انیمیشن قضیه کاستیلیانو: مشتق انرژی ∂U/∂P = δ و بار مجازی لنگر ∂U/∂M₀ = θ'
              : "Castigliano's Theorem Animation: δ = ∂U/∂P & Tip Slope θ = ∂U/∂M₀"
            : uiLang === 'fa'
            ? 'انیمیشن انرژی کرنشی خمشی U = ∫M²/(2EI)dx و مساحت زیر نمودار P–Δ'
            : 'Strain Energy Animation: Flexural U = ∫M²/(2EI)dx & P–Δ Work Area'}
        </span>
        <AnimToggleBtn playing={playing} onToggle={() => setPlaying((v) => !v)} uiLang={uiLang} />
      </div>

      <svg viewBox="0 0 410 140" className="w-full h-40 select-none">
        {/* Left: Animated Cantilever Beam + Bending Moment M(x) / Virtual dM/dP */}
        <rect x="20" y="22" width="12" height="58" className="fill-slate-400 dark:fill-slate-600" />
        <line x1="32" y1="44" x2="197" y2="44" strokeDasharray="4 3" className="stroke-slate-400" strokeWidth="1.2" />
        <path d={beamPath} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="3.4" />
        {/* Moving Tip Load Arrow */}
        <line x1="197" y1="12" x2="197" y2={39 + dipPx} className="stroke-amber-600" strokeWidth="2.4" />
        <polygon points={`193,${35 + dipPx} 201,${35 + dipPx} 197,${43 + dipPx}`} className="fill-amber-600" />
        {/* Triangular Moment Diagram M(x) = -P(L-x) underneath */}
        <polygon
          points={`32,118 197,118 32,${118 - 26 * loadFrac}`}
          fill="rgba(15,118,110,0.18)"
          className="stroke-teal-600 dark:stroke-teal-400"
          strokeWidth="1.4"
        />
        <text x="36" y="132" className="fill-slate-600 dark:fill-slate-300 font-mono-tabular text-[8.8px]">
          {mode === 'castigliano'
            ? `δ=${tipDefMm.toFixed(2)} mm · θ=${tipSlopeMrad.toFixed(2)} mrad`
            : `M_max = ${(P_curr * L_m).toFixed(1)} kN·m · δ=${tipDefMm.toFixed(2)} mm`}
        </text>

        {/* Right: P–Delta Linear Work Area = Strain Energy U */}
        <line x1="245" y1="118" x2="395" y2="118" className="stroke-slate-500" strokeWidth="1.4" />
        <line x1="245" y1="118" x2="245" y2="20" className="stroke-slate-500" strokeWidth="1.4" />
        <polygon points={`245,118 ${pdX.toFixed(1)},118 ${pdX.toFixed(1)},${pdY.toFixed(1)}`} fill="rgba(0, 122, 255,0.28)" />
        <line x1="245" y1="118" x2="380" y2="32" className="stroke-slate-400" strokeWidth="1.2" strokeDasharray="3 3" />
        <line x1="245" y1="118" x2={pdX} y2={pdY} className="stroke-amber-600" strokeWidth="2.4" />
        <circle cx={pdX} cy={pdY} r="4.5" className="fill-rose-600 stroke-white" strokeWidth="1.5" />
        <text x="252" y="30" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[9.5px] font-bold">
          U = ½Pδ = {uStrainJ.toFixed(1)} J
        </text>
        <text x="392" y="132" textAnchor="end" className="fill-slate-500 font-mono-tabular text-[9px]">
          Δ (mm)
        </text>
      </svg>
    </div>
  );
};

// ============================================================================
// 7. TOPIC 13: CURVED BEAMS (WINKLER-BACH HYPERBOLIC STRESS VS STRAIGHT BEAM)
// ============================================================================
export const CurvedBeamExplorer: React.FC<{ langMode: LangMode }> = ({ langMode }) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [ri_mm, setRi] = useState(60);
  const [h_mm, setH] = useState(80);
  const [M_kNm, setM] = useState(8);
  const [playing, setPlaying] = useState(true);
  const phase = useAnimPhase(playing, 1.8);

  const b_mm = 40;
  const ro_mm = ri_mm + h_mm;
  const rBar = ri_mm + h_mm / 2;
  const R_na = h_mm / Math.log(ro_mm / ri_mm);
  const e_mm = rBar - R_na;
  const A = b_mm * h_mm;
  const M_Nmm = M_kNm * 1e6;
  const ci = R_na - ri_mm;
  const co = ro_mm - R_na;
  const sigI = (M_Nmm * ci) / (A * e_mm * ri_mm);
  const sigO = -(M_Nmm * co) / (A * e_mm * ro_mm);
  const sigStraight = (6 * M_Nmm) / (b_mm * h_mm * h_mm);
  const ampFactor = sigI / sigStraight;

  // Build hyperbolic stress profile vs straight-beam profile
  const maxAbs = Math.max(Math.abs(sigI), sigStraight, 10);
  const hyperPts = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 24; i++) {
      const f = i / 24;
      const r = ri_mm + f * h_mm;
      const s = (M_Nmm * (R_na - r)) / (A * e_mm * r);
      const px = 295 + (s / maxAbs) * 78;
      const py = 128 - f * 96;
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [ri_mm, h_mm, M_Nmm, R_na, A, e_mm, maxAbs]);

  const yNA = 128 - ((R_na - ri_mm) / h_mm) * 96;
  const yCent = 128 - 0.5 * 96;
  const flexAmp = Math.sin(phase) * 5;

  return (
    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-slate-800 dark:text-white">
          {uiLang === 'fa'
            ? 'آزمایشگاه تیر منحنی وینکلر–باخ: جابه‌جایی محور خنثی (e) و تنش هذلولوی در برابر تیر مستقیم'
            : 'Winkler–Bach Curved Beam Lab: Inward NA Shift (e) & Hyperbolic vs. Linear Stress'}
        </span>
        <AnimToggleBtn playing={playing} onToggle={() => setPlaying((v) => !v)} uiLang={uiLang} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-7 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
          <svg viewBox="0 0 410 155" className="w-full h-44 select-none">
            {/* Left: Animated Curved Hook Arch opening under M */}
            <g transform="translate(95,126)">
              {(() => {
                const rInPx = Math.max(24, Math.min(54, (ri_mm / ro_mm) * 85));
                const rOutPx = 86;
                const rNAPx = rInPx + ((R_na - ri_mm) / h_mm) * (rOutPx - rInPx);
                const rCentPx = (rInPx + rOutPx) * 0.5;
                const aStart = -Math.PI * 0.85 - flexAmp * 0.015;
                const aEnd = -Math.PI * 0.15 + flexAmp * 0.015;
                const arc = (rad: number) =>
                  `M ${(rad * Math.cos(aStart)).toFixed(1)},${(rad * Math.sin(aStart)).toFixed(1)} A ${rad.toFixed(1)} ${rad.toFixed(1)} 0 0 1 ${(rad * Math.cos(aEnd)).toFixed(1)},${(rad * Math.sin(aEnd)).toFixed(1)}`;
                return (
                  <>
                    <path d={arc(rOutPx)} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.5" />
                    <path d={arc(rInPx)} fill="none" className="stroke-rose-600" strokeWidth="3.2" />
                    <path d={arc(rCentPx)} fill="none" className="stroke-slate-400" strokeWidth="1.2" strokeDasharray="4 3" />
                    <path d={arc(rNAPx)} fill="none" className="stroke-amber-500" strokeWidth="1.8" strokeDasharray="5 2" />
                    <circle cx="0" cy="0" r="3" className="fill-slate-500" />
                    <text x="0" y="14" textAnchor="middle" className="fill-slate-500 font-mono-tabular text-[9px]">
                      O (r̄/h = {(rBar / h_mm).toFixed(2)})
                    </text>
                  </>
                );
              })()}
            </g>

            {/* Right: Stress Profile Comparison */}
            <line x1="295" y1="24" x2="295" y2="134" className="stroke-slate-500" strokeWidth="1.5" />
            <line x1="212" y1={yCent} x2="380" y2={yCent} className="stroke-slate-400" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="212" y1={yNA} x2="380" y2={yNA} className="stroke-amber-500" strokeWidth="1.4" strokeDasharray="4 2" />
            {/* Straight beam linear profile (dashed sky) */}
            <line
              x1={295 - (sigStraight / maxAbs) * 78}
              y1="32"
              x2={295 + (sigStraight / maxAbs) * 78}
              y2="128"
              className="stroke-sky-500"
              strokeWidth="1.8"
              strokeDasharray="5 3"
            />
            {/* Hyperbolic curved-beam profile (solid rose) */}
            <polyline fill="none" stroke="#e11d48" strokeWidth="2.8" points={hyperPts} />
            <text x="378" y="126" textAnchor="end" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[9px] font-bold">
              σ_i = +{sigI.toFixed(0)} MPa
            </text>
            <text x="214" y="34" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[9px] font-bold">
              σ_o = {sigO.toFixed(0)} MPa
            </text>
            <text x="214" y="146" className="fill-amber-600 dark:fill-amber-400 font-mono-tabular text-[8.8px] font-bold">
              e = {e_mm.toFixed(2)} mm · Curved/Straight = {ampFactor.toFixed(2)}×
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-2.5 text-xs">
          <div className="space-y-1">
            <div className="flex justify-between"><span>{uiLang === 'fa' ? 'شعاع داخلی r_i' : 'Inner Radius r_i'}</span><span dir="ltr" className="font-mono-tabular font-bold">{ri_mm} mm</span></div>
            <input type="range" min={25} max={180} step={5} value={ri_mm} onChange={(e) => setRi(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between"><span>{uiLang === 'fa' ? 'ارتفاع مقطع h' : 'Section Depth h'}</span><span dir="ltr" className="font-mono-tabular font-bold">{h_mm} mm</span></div>
            <input type="range" min={40} max={140} step={5} value={h_mm} onChange={(e) => setH(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between"><span>{uiLang === 'fa' ? 'لنگر بازکننده M' : 'Opening Moment M'}</span><span dir="ltr" className="font-mono-tabular font-bold">{M_kNm} kN·m</span></div>
            <input type="range" min={2} max={20} step={1} value={M_kNm} onChange={(e) => setM(Number(e.target.value))} className="w-full accent-rose-600 cursor-pointer" />
          </div>
          <div className="grid grid-cols-2 gap-2 font-mono-tabular">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-2">
              <div className="text-[10px] text-slate-500">Winkler σ_i</div>
              <div className="text-sm font-bold text-rose-600 dark:text-rose-400">+{sigI.toFixed(1)} MPa</div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-2">
              <div className="text-[10px] text-slate-500">Straight My/I</div>
              <div className="text-sm font-bold text-sky-700 dark:text-sky-400">±{sigStraight.toFixed(1)} MPa</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 8. TOPIC 14: LAMÉ THICK-WALLED CYLINDER EXPLORER
// ============================================================================
export const ThickCylinderExplorer: React.FC<{ langMode: LangMode }> = ({ langMode }) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [ri, setRi] = useState(100);
  const [ro, setRo] = useState(150);
  const [pi, setPi] = useState(80);
  const [po, setPo] = useState(0);
  const [playing, setPlaying] = useState(true);
  const phase = useAnimPhase(playing, 2.2);

  const safeRo = Math.max(ri + 15, ro);
  const denom = safeRo * safeRo - ri * ri;
  const A = (pi * ri * ri - po * safeRo * safeRo) / denom;
  const B = ((pi - po) * ri * ri * safeRo * safeRo) / denom;

  const sigThetaIn = A + B / (ri * ri);
  const sigRadIn = A - B / (ri * ri);
  const sigThetaOut = A + B / (safeRo * safeRo);
  const tauMaxIn = Math.abs(sigThetaIn - sigRadIn) / 2;

  const scaleStress = Math.max(100, Math.abs(sigThetaIn), Math.abs(sigThetaOut), Math.abs(sigRadIn), pi, po) * 1.15;
  const { hoopPts, radPts } = useMemo(() => {
    const hp: string[] = [];
    const rp: string[] = [];
    for (let i = 0; i <= 24; i++) {
      const f = i / 24;
      const r = ri + f * (safeRo - ri);
      const st = A + B / (r * r);
      const sr = A - B / (r * r);
      const x = 215 + f * 175;
      const yt = 88 - (st / scaleStress) * 58;
      const yr = 88 - (sr / scaleStress) * 58;
      hp.push(`${x.toFixed(1)},${yt.toFixed(1)}`);
      rp.push(`${x.toFixed(1)},${yr.toFixed(1)}`);
    }
    return { hoopPts: hp.join(' '), radPts: rp.join(' ') };
  }, [ri, safeRo, A, B, scaleStress]);

  const pulse = 1 + 0.045 * Math.sin(phase) * (pi >= po ? 1 : -1);
  const rOutPx = 56 * pulse;
  const rInPx = Math.max(18, (ri / safeRo) * rOutPx);

  return (
    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-slate-800 dark:text-white">
          {uiLang === 'fa'
            ? 'آزمایشگاه معادلات لامه: توزیع تنش محیطی σ_θ(r) و شعاعی σ_r(r) در ضخامت دیوار'
            : 'Lamé Thick-Walled Cylinder Lab: Through-Thickness σ_θ(r) & σ_r(r) Profiles'}
        </span>
        <AnimToggleBtn playing={playing} onToggle={() => setPlaying((v) => !v)} uiLang={uiLang} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-7 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
          <svg viewBox="0 0 410 155" className="w-full h-44 select-none">
            {/* Left: Pulsating Pressurized Thick Ring */}
            <g transform="translate(88,78)">
              <circle cx="0" cy="0" r={rOutPx} className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
              <circle cx="0" cy="0" r={rInPx} className="fill-white dark:fill-[#0B1722] stroke-rose-600" strokeWidth="2.4" />
              {pi > 0 &&
                [0, 60, 120, 180, 240, 300].map((deg) => {
                  const rad = (deg * Math.PI) / 180;
                  const x1 = (rInPx - 14) * Math.cos(rad);
                  const y1 = (rInPx - 14) * Math.sin(rad);
                  const x2 = (rInPx - 3) * Math.cos(rad);
                  const y2 = (rInPx - 3) * Math.sin(rad);
                  return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-rose-500" strokeWidth="1.8" />;
                })}
              <text x="0" y="3" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[8.5px] font-bold">
                p_i={pi}
              </text>
              <text x="0" y="70" textAnchor="middle" className="fill-slate-500 font-mono-tabular text-[8.8px]">
                r_i/t = {(ri / (safeRo - ri)).toFixed(2)}
              </text>
            </g>

            {/* Right: Through-Thickness Lamé Stress Plot */}
            <line x1="215" y1="88" x2="395" y2="88" className="stroke-slate-500" strokeWidth="1.2" />
            <line x1="215" y1="22" x2="215" y2="142" className="stroke-slate-500" strokeWidth="1.4" />
            <line x1="390" y1="22" x2="390" y2="142" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" strokeDasharray="3 3" />
            <polyline fill="none" stroke="#e11d48" strokeWidth="2.6" points={hoopPts} />
            <polyline fill="none" stroke="#0284c7" strokeWidth="2.4" strokeDasharray="5 3" points={radPts} />
            <text x="220" y="20" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[9px] font-bold">
              σ_θ(r_i) = {sigThetaIn.toFixed(0)} MPa
            </text>
            <text x="220" y="148" className="fill-sky-600 dark:fill-sky-400 font-mono-tabular text-[9px] font-bold">
              σ_r(r_i) = {sigRadIn.toFixed(0)} MPa · τ_max = {tauMaxIn.toFixed(0)} MPa
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-2 text-xs">
          <div className="space-y-1">
            <div className="flex justify-between"><span>{uiLang === 'fa' ? 'فشار داخلی p_i' : 'Internal Pressure p_i'}</span><span dir="ltr" className="font-mono-tabular font-bold">{pi} MPa</span></div>
            <input type="range" min={0} max={160} step={5} value={pi} onChange={(e) => setPi(Number(e.target.value))} className="w-full accent-rose-600 cursor-pointer" />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between"><span>{uiLang === 'fa' ? 'فشار خارجی p_o (خاک/پرسی)' : 'External Pressure p_o'}</span><span dir="ltr" className="font-mono-tabular font-bold">{po} MPa</span></div>
            <input type="range" min={0} max={120} step={5} value={po} onChange={(e) => setPo(Number(e.target.value))} className="w-full accent-sky-600 cursor-pointer" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <div className="flex justify-between"><span>r_i</span><span dir="ltr" className="font-mono-tabular font-bold">{ri}</span></div>
              <input type="range" min={50} max={140} step={5} value={ri} onChange={(e) => { const v = Number(e.target.value); setRi(v); if (ro < v + 20) setRo(v + 20); }} className="w-full accent-teal-700 cursor-pointer" />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between"><span>r_o</span><span dir="ltr" className="font-mono-tabular font-bold">{safeRo}</span></div>
              <input type="range" min={ri + 20} max={240} step={5} value={safeRo} onChange={(e) => setRo(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 9. TOPIC 15: BEAMS ON WINKLER ELASTIC FOUNDATION EXPLORER
// ============================================================================
export const ElasticFoundationExplorer: React.FC<{ langMode: LangMode }> = ({ langMode }) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [P_kN, setP] = useState(400);
  const [EI_MNm2, setEI] = useState(500);
  const [k_MNm2, setK] = useState(40);
  const [playing, setPlaying] = useState(true);
  const phase = useAnimPhase(playing, 2.0);

  const beta = Math.pow(k_MNm2 / (4 * EI_MNm2), 0.25); // m^-1
  const wMax_mm = ((P_kN / 1000) * beta) / (2 * k_MNm2) * 1000;
  const mMax_kNm = P_kN / (4 * beta);
  const x0_m = Math.PI / (4 * beta);
  const loadPulse = 0.55 + 0.45 * Math.sin(phase);

  const spanHalfM = Math.max(4, Math.min(12, 4.5 / beta));
  const { wPath, mPath, springXs } = useMemo(() => {
    const wp: string[] = [];
    const mp: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const f = i / 60;
      const xM = -spanHalfM + f * 2 * spanHalfM;
      const bx = beta * Math.abs(xM);
      const wNorm = Math.exp(-bx) * (Math.cos(bx) + Math.sin(bx));
      const mNorm = Math.exp(-bx) * (Math.cos(bx) - Math.sin(bx));
      const px = 22 + f * 366;
      const pyW = 54 + wNorm * 32 * loadPulse;
      const pyM = 126 - mNorm * 26 * loadPulse;
      wp.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)},${pyW.toFixed(1)}`);
      mp.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)},${pyM.toFixed(1)}`);
    }
    const sx = Array.from({ length: 15 }, (_, idx) => {
      const f = (idx + 0.5) / 15;
      const xM = -spanHalfM + f * 2 * spanHalfM;
      const bx = beta * Math.abs(xM);
      const wNorm = Math.exp(-bx) * (Math.cos(bx) + Math.sin(bx));
      return { x: 22 + f * 366, yTop: 54 + wNorm * 32 * loadPulse };
    });
    return { wPath: wp.join(' '), mPath: mp.join(' '), springXs: sx };
  }, [beta, spanHalfM, loadPulse]);

  return (
    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-slate-800 dark:text-white">
          {uiLang === 'fa'
            ? 'آزمایشگاه پی نواری روی بستر فنری وینکلر: موج میراشونده نشست w(x) و لنگر خمشی M(x)'
            : 'Winkler Elastic Foundation Lab: Damped Settlement w(x) & Bending Moment M(x)'}
        </span>
        <AnimToggleBtn playing={playing} onToggle={() => setPlaying((v) => !v)} uiLang={uiLang} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-7 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
          <svg viewBox="0 0 410 162" className="w-full h-44 select-none">
            {/* Soil bed springs */}
            <line x1="18" y1="98" x2="392" y2="98" className="stroke-slate-500" strokeWidth="1.6" />
            {springXs.map((sp, i) => (
              <line
                key={i}
                x1={sp.x}
                y1={sp.yTop}
                x2={sp.x}
                y2="98"
                className="stroke-amber-600/75"
                strokeWidth="1.6"
                strokeDasharray="3 2"
              />
            ))}
            {/* Undeformed axis & deformed Winkler beam */}
            <line x1="22" y1="54" x2="388" y2="54" strokeDasharray="4 3" className="stroke-slate-400" strokeWidth="1" />
            <path d={wPath} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="3.2" />
            {/* Column load arrow */}
            <line x1="205" y1="10" x2="205" y2={50 + 32 * loadPulse} className="stroke-rose-600" strokeWidth="2.6" />
            <polygon points={`200,${45 + 32 * loadPulse} 210,${45 + 32 * loadPulse} 205,${53 + 32 * loadPulse}`} className="fill-rose-600" />
            <text x="214" y="22" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[9.5px] font-bold">
              P = {P_kN} kN
            </text>

            {/* Bottom: Moment wave M(x) */}
            <line x1="22" y1="126" x2="388" y2="126" className="stroke-slate-400" strokeWidth="1" />
            <path d={mPath} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.2" />
            <text x="22" y="155" className="fill-slate-600 dark:fill-slate-300 font-mono-tabular text-[8.8px] font-bold">
              β = {beta.toFixed(3)} m⁻¹ · w_max = {wMax_mm.toFixed(2)} mm · M_max = {mMax_kNm.toFixed(1)} kN·m · x₀ = {x0_m.toFixed(2)} m
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-2.5 text-xs">
          <div className="space-y-1">
            <div className="flex justify-between"><span>{uiLang === 'fa' ? 'بار ستون P' : 'Column Load P'}</span><span dir="ltr" className="font-mono-tabular font-bold">{P_kN} kN</span></div>
            <input type="range" min={100} max={1000} step={50} value={P_kN} onChange={(e) => setP(Number(e.target.value))} className="w-full accent-rose-600 cursor-pointer" />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between"><span>{uiLang === 'fa' ? 'سختی خمشی پی EI' : 'Footing Stiffness EI'}</span><span dir="ltr" className="font-mono-tabular font-bold">{EI_MNm2} MN·m²</span></div>
            <input type="range" min={100} max={1500} step={50} value={EI_MNm2} onChange={(e) => setEI(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between"><span>{uiLang === 'fa' ? 'سختی بستر خاک k' : 'Soil Modulus k'}</span><span dir="ltr" className="font-mono-tabular font-bold">{k_MNm2} MN/m²</span></div>
            <input type="range" min={10} max={160} step={5} value={k_MNm2} onChange={(e) => setK(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 10. TOPIC 16: PLATE BUCKLING TIMOSHENKO GARLAND CURVE & 2D WAVE MODE EXPLORER
// ============================================================================
export const PlateBucklingExplorer: React.FC<{ langMode: LangMode }> = ({ langMode }) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [aspectAB, setAspectAB] = useState(2.2);
  const [btRatio, setBtRatio] = useState(60);
  const [playing, setPlaying] = useState(true);
  const phase = useAnimPhase(playing, 2.0);

  // Find governing longitudinal half-wave number m in {1..5}
  const { mBest, kcBest } = useMemo(() => {
    let bestM = 1;
    let bestK = Infinity;
    for (let m = 1; m <= 6; m++) {
      const k = Math.pow((m / aspectAB) + (aspectAB / m), 2);
      if (k < bestK) {
        bestK = k;
        bestM = m;
      }
    }
    return { mBest: bestM, kcBest: bestK };
  }, [aspectAB]);

  const sigCrPlate = (kcBest * Math.PI * Math.PI * 200000) / (12 * (1 - 0.09) * btRatio * btRatio);
  const waveAmp = Math.sin(phase);

  const garlandPaths = useMemo(() => {
    return [1, 2, 3, 4].map((m) => {
      const pts: string[] = [];
      for (let i = 0; i <= 40; i++) {
        const ab = 0.4 + (i / 40) * 3.8;
        const k = Math.pow(m / ab + ab / m, 2);
        if (k > 11) continue;
        const x = 34 + ((ab - 0.4) / 3.8) * 168;
        const y = 132 - ((k - 3.5) / 7.5) * 102;
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`);
      }
      return { m, d: pts.join(' ') };
    });
  }, []);

  return (
    <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-teal-800 dark:text-teal-300">
          {uiLang === 'fa'
            ? 'کمانش موضعی ورق چهارلبه مفصلی: منحنی گارلند تیموشنکو k_c(a/b) و نیم‌موج‌های سینوسی'
            : 'Simply Supported Plate Buckling: Timoshenko Garland Curve k_c(a/b) & Half-Waves'}
        </span>
        <AnimToggleBtn playing={playing} onToggle={() => setPlaying((v) => !v)} uiLang={uiLang} />
      </div>

      <svg viewBox="0 0 420 150" className="w-full h-40 select-none">
        {/* Left: Garland curves k_c vs a/b */}
        <line x1="34" y1="132" x2="205" y2="132" className="stroke-slate-500" strokeWidth="1.3" />
        <line x1="34" y1="132" x2="34" y2="20" className="stroke-slate-500" strokeWidth="1.3" />
        {/* k_c = 4.0 lower envelope */}
        <line x1="34" y1={132 - (0.5 / 7.5) * 102} x2="205" y2={132 - (0.5 / 7.5) * 102} className="stroke-amber-500" strokeWidth="1.2" strokeDasharray="4 2" />
        {garlandPaths.map((g) => (
          <path
            key={g.m}
            d={g.d}
            fill="none"
            className={g.m === mBest ? 'stroke-teal-700 dark:stroke-teal-400' : 'stroke-slate-400/70'}
            strokeWidth={g.m === mBest ? '2.4' : '1.3'}
          />
        ))}
        <circle
          cx={34 + ((aspectAB - 0.4) / 3.8) * 168}
          cy={132 - ((Math.min(11, kcBest) - 3.5) / 7.5) * 102}
          r="4.5"
          className="fill-rose-600 stroke-white"
          strokeWidth="1.4"
        />
        <text x="38" y="20" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[9px] font-bold">
          k_c = {kcBest.toFixed(2)} (m = {mBest})
        </text>
        <text x="202" y="146" textAnchor="end" className="fill-slate-500 font-mono-tabular text-[8.8px]">
          a/b = {aspectAB.toFixed(1)}
        </text>

        {/* Right: Animated 2D Buckled Plate Lobes (m half-waves) */}
        <rect x="235" y="34" width="160" height="82" className="fill-slate-100 dark:fill-[#122333] stroke-slate-500" strokeWidth="1.8" />
        {Array.from({ length: mBest }).map((_, idx) => {
          const wLobe = 160 / mBest;
          const cx = 235 + (idx + 0.5) * wLobe;
          const sign = idx % 2 === 0 ? 1 : -1;
          const bulge = sign * waveAmp;
          const isUp = bulge >= 0;
          const opacity = 0.15 + Math.abs(bulge) * 0.52;
          return (
            <ellipse
              key={idx}
              cx={cx}
              cy="75"
              rx={wLobe * 0.42}
              ry={32 * (0.65 + 0.35 * Math.abs(bulge))}
              fill={isUp ? `rgba(225,29,72,${opacity.toFixed(2)})` : `rgba(2,132,199,${opacity.toFixed(2)})`}
              stroke={isUp ? '#e11d48' : '#0284c7'}
              strokeWidth="1.3"
            />
          );
        })}
        <text x="315" y="138" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[9.5px] font-bold">
          σ_cr = {sigCrPlate.toFixed(1)} MPa (b/t = {btRatio})
        </text>
      </svg>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="space-y-1">
          <div className="flex justify-between"><span>{uiLang === 'fa' ? 'نسبت طول به عرض ورق a/b' : 'Plate Aspect Ratio a/b'}</span><span dir="ltr" className="font-mono-tabular font-bold">{aspectAB.toFixed(1)}</span></div>
          <input type="range" min={0.5} max={4.0} step={0.1} value={aspectAB} onChange={(e) => setAspectAB(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between"><span>{uiLang === 'fa' ? 'لاغری ورق b/t' : 'Plate Slenderness b/t'}</span><span dir="ltr" className="font-mono-tabular font-bold">{btRatio}</span></div>
          <input type="range" min={25} max={120} step={5} value={btRatio} onChange={(e) => setBtRatio(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 11. TOPIC 17: INELASTIC BUCKLING (ENGESSER TANGENT VS SHANLEY VS AISC)
// ============================================================================
export const InelasticBucklingExplorer: React.FC<{ langMode: LangMode }> = ({ langMode }) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [lambda, setLambda] = useState(65);
  const [etRatio, setEtRatio] = useState(0.48); // E_t / E
  const [sigY, setSigY] = useState(300);
  const [playing, setPlaying] = useState(true);
  const phase = useAnimPhase(playing, 1.5);

  const E = 200; // GPa
  const Et = E * etRatio;
  const Er = (4 * E * Et) / Math.pow(Math.sqrt(E) + Math.sqrt(Et), 2);
  const sigEuler = (Math.PI * Math.PI * E * 1000) / (lambda * lambda);
  const sigT = (Math.PI * Math.PI * Et * 1000) / (lambda * lambda);
  const sigR = (Math.PI * Math.PI * Er * 1000) / (lambda * lambda);
  const Cc = Math.sqrt((2 * Math.PI * Math.PI * E * 1000) / sigY);
  const sigJohnson = lambda < Cc ? sigY * (1 - 0.5 * (lambda / Cc) ** 2) : sigEuler;
  const sigAISC = sigEuler >= 0.44 * sigY ? Math.pow(0.658, sigY / sigEuler) * sigY : 0.877 * sigEuler;

  // Animated point climbing Shanley rising post-bifurcation path from P_t toward P_r
  const shanleyProg = 0.5 - 0.5 * Math.cos(phase);
  const shanleyPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 20; i++) {
      const f = i / 20;
      // Asymptotically approaches P_r from P_t as lateral deflection grows
      const yFrac = f / (f + 0.35);
      const px = 240 + f * 145;
      const py = 104 - yFrac * 44;
      pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);
  const sX = 240 + shanleyProg * 145;
  const sY = 104 - (shanleyProg / (shanleyProg + 0.35)) * 44;

  // Column curve (left pane): Euler + AISC/Johnson
  const { eulerCurve, aiscCurve } = useMemo(() => {
    const ep: string[] = [];
    const ap: string[] = [];
    for (let sr = 20; sr <= 180; sr += 5) {
      const fe = (Math.PI * Math.PI * E * 1000) / (sr * sr);
      const fa = fe >= 0.44 * sigY ? Math.pow(0.658, sigY / fe) * sigY : 0.877 * fe;
      const x = 30 + ((sr - 20) / 160) * 165;
      const ye = 132 - (Math.min(480, fe) / 480) * 108;
      const ya = 132 - (Math.min(480, fa) / 480) * 108;
      ep.push(`${ep.length === 0 ? 'M' : 'L'} ${x.toFixed(1)},${ye.toFixed(1)}`);
      ap.push(`${ap.length === 0 ? 'M' : 'L'} ${x.toFixed(1)},${ya.toFixed(1)}`);
    }
    return { eulerCurve: ep.join(' '), aiscCurve: ap.join(' ') };
  }, [sigY]);

  return (
    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-slate-800 dark:text-white">
          {uiLang === 'fa'
            ? 'آزمایشگاه کمانش غیرالاستیک: حد پایین انگسر (P_t)، مسیر صعودی شنلی و منحنی AISC'
            : 'Inelastic Buckling Lab: Engesser P_t, Shanley Rising Path & AISC Column Curve'}
        </span>
        <AnimToggleBtn playing={playing} onToggle={() => setPlaying((v) => !v)} uiLang={uiLang} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-7 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
          <svg viewBox="0 0 410 152" className="w-full h-44 select-none">
            {/* Left: Euler vs AISC Column Curve */}
            <line x1="30" y1="132" x2="198" y2="132" className="stroke-slate-500" strokeWidth="1.3" />
            <line x1="30" y1="132" x2="30" y2="20" className="stroke-slate-500" strokeWidth="1.3" />
            <path d={eulerCurve} fill="none" className="stroke-slate-400" strokeWidth="1.6" strokeDasharray="4 3" />
            <path d={aiscCurve} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.6" />
            <circle
              cx={30 + ((lambda - 20) / 160) * 165}
              cy={132 - (Math.min(480, sigAISC) / 480) * 108}
              r="4.5"
              className="fill-rose-600 stroke-white"
              strokeWidth="1.4"
            />
            <text x="34" y="18" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[9px] font-bold">
              AISC F_cr = {sigAISC.toFixed(0)} MPa
            </text>
            <text x="195" y="146" textAnchor="end" className="fill-slate-500 font-mono-tabular text-[8.8px]">
              KL/r = {lambda} (Cc={Cc.toFixed(0)})
            </text>

            {/* Right: Shanley Post-Bifurcation Path between P_t and P_r */}
            <line x1="240" y1="132" x2="395" y2="132" className="stroke-slate-500" strokeWidth="1.3" />
            <line x1="240" y1="132" x2="240" y2="20" className="stroke-slate-500" strokeWidth="1.3" />
            <line x1="240" y1="104" x2="390" y2="104" className="stroke-teal-600" strokeWidth="1.5" strokeDasharray="4 2" />
            <line x1="240" y1="54" x2="390" y2="54" className="stroke-amber-500" strokeWidth="1.5" strokeDasharray="4 2" />
            <path d={shanleyPath} fill="none" className="stroke-rose-600" strokeWidth="2.5" />
            <circle cx={sX} cy={sY} r="4.5" className="fill-rose-600 stroke-white" strokeWidth="1.5" />
            <text x="246" y="48" className="fill-amber-600 dark:fill-amber-400 font-mono-tabular text-[8.8px] font-bold">
              P_r (Upper): σ_r = {sigR.toFixed(0)} MPa
            </text>
            <text x="246" y="116" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[8.8px] font-bold">
              P_t (Engesser): σ_t = {sigT.toFixed(0)} MPa
            </text>
            <text x="392" y="146" textAnchor="end" className="fill-slate-500 font-mono-tabular text-[8.8px]">
              δ (Shanley Path)
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-2.5 text-xs">
          <div className="space-y-1">
            <div className="flex justify-between"><span>{uiLang === 'fa' ? 'لاغری ستون KL/r' : 'Slenderness KL/r'}</span><span dir="ltr" className="font-mono-tabular font-bold">{lambda}</span></div>
            <input type="range" min={25} max={165} step={5} value={lambda} onChange={(e) => setLambda(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between"><span>{uiLang === 'fa' ? 'نسبت مدول مماسی E_t / E' : 'Tangent Ratio E_t / E'}</span><span dir="ltr" className="font-mono-tabular font-bold">{(etRatio * 100).toFixed(0)}%</span></div>
            <input type="range" min={0.15} max={0.95} step={0.05} value={etRatio} onChange={(e) => setEtRatio(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between"><span>σ_Y</span><span dir="ltr" className="font-mono-tabular font-bold">{sigY} MPa</span></div>
            <input type="range" min={200} max={450} step={25} value={sigY} onChange={(e) => setSigY(Number(e.target.value))} className="w-full accent-rose-600 cursor-pointer" />
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-2 font-mono-tabular text-[11px] flex justify-between">
            <span>Johnson: <strong>{sigJohnson.toFixed(0)} MPa</strong></span>
            <span>Euler: <strong>{sigEuler.toFixed(0)} MPa</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 12. TOPIC 18: CLOSED VS SLIT TORSION (BREDT-BATHO) & HERTZIAN CONTACT LAB
// ============================================================================
export const TorsionContactExplorer: React.FC<{ langMode: LangMode }> = ({ langMode }) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [subTab, setSubTab] = useState<'torsion' | 'hertz'>('torsion');
  const [tubeR, setTubeR] = useState(50); // mm
  const [tubeT, setTubeT] = useState(4); // mm
  const [rollerR, setRollerR] = useState(100); // mm
  const [lineLoad, setLineLoad] = useState(200); // N/mm
  const [playing, setPlaying] = useState(true);
  const phase = useAnimPhase(playing, 2.2);

  // Bredt-Batho closed vs slit open tube (T = 2 kN·m)
  const T_Nmm = 2e6;
  const Am = Math.PI * tubeR * tubeR;
  const J_closed = 2 * Math.PI * tubeR ** 3 * tubeT;
  const J_open = (2 * Math.PI * tubeR * tubeT ** 3) / 3;
  const stiffRatio = J_closed / J_open;
  const tauClosed = T_Nmm / (2 * Am * tubeT);
  const tauOpen = (3 * T_Nmm) / (2 * Math.PI * tubeR * tubeT * tubeT);

  // Hertzian line contact (steel on steel: E=200 GPa, nu=0.3 -> E*=109890 MPa)
  const EStar = 200000 / (2 * (1 - 0.09));
  const b_mm = Math.sqrt((4 * lineLoad * rollerR) / (Math.PI * EStar));
  const pMax = (2 * lineLoad) / (Math.PI * b_mm);
  const tauSub = 0.3 * pMax;
  const zPeak = 0.78 * b_mm;

  const dashOffset = -(phase * 18) % 24;
  const twistClosed = Math.sin(phase) * 3;
  const twistOpen = Math.sin(phase) * 28;
  const pressPulse = 0.8 + 0.2 * Math.sin(phase);

  return (
    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5">
          <button
 type="button"
 onClick={() => setSubTab('torsion')}
 className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
 subTab === 'torsion' ? 'bg-teal-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
 }`}
 >
            {uiLang === 'fa' ? 'الف) پیچش لوله بسته در برابر شکاف‌دار' : 'A. Closed vs. Slit Tube Torsion'}
          </button>
          <button
 type="button"
 onClick={() => setSubTab('hertz')}
 className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
 subTab === 'hertz' ? 'bg-teal-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
 }`}
 >
            {uiLang === 'fa' ? 'ب) تنش تماسی هرتز و برش زیرسطحی' : 'B. Hertzian Contact & Subsurface Shear'}
          </button>
        </div>
        <AnimToggleBtn playing={playing} onToggle={() => setPlaying((v) => !v)} uiLang={uiLang} />
      </div>

      {subTab === 'torsion' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-7 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
            <svg viewBox="0 0 410 150" className="w-full h-40 select-none">
              {/* Closed Tube */}
              <g transform={`translate(105,72) rotate(${twistClosed.toFixed(1)})`}>
                <circle cx="0" cy="0" r="42" fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="9" />
                <circle cx="0" cy="0" r="42" fill="none" className="stroke-amber-400" strokeWidth="2.5" strokeDasharray="7 5" strokeDashoffset={dashOffset} />
              </g>
              <text x="105" y="136" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[9px] font-bold">
                Closed: τ = {tauClosed.toFixed(1)} MPa
              </text>

              {/* Open Slit Tube */}
              <g transform={`translate(300,72) rotate(${twistOpen.toFixed(1)})`}>
                <path
                  d="M 41,-5 A 42 42 0 1 0 41,5"
                  fill="none"
                  className="stroke-rose-600"
                  strokeWidth="9"
                  strokeLinecap="butt"
                />
              </g>
              <text x="300" y="136" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[9px] font-bold">
                Slit Open: τ = {tauOpen.toFixed(0)} MPa ({(tauOpen / tauClosed).toFixed(1)}×!)
              </text>

              <text x="205" y="16" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[10px] font-bold">
                J_closed / J_open = {stiffRatio.toFixed(0)}×
              </text>
            </svg>
          </div>
          <div className="lg:col-span-5 space-y-2.5 text-xs">
            <div className="space-y-1">
              <div className="flex justify-between"><span>{uiLang === 'fa' ? 'شعاع میانی R' : 'Mean Radius R'}</span><span dir="ltr" className="font-mono-tabular font-bold">{tubeR} mm</span></div>
              <input type="range" min={25} max={90} step={5} value={tubeR} onChange={(e) => setTubeR(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between"><span>{uiLang === 'fa' ? 'ضخامت جداره t' : 'Wall Thickness t'}</span><span dir="ltr" className="font-mono-tabular font-bold">{tubeT} mm</span></div>
              <input type="range" min={2} max={10} step={0.5} value={tubeT} onChange={(e) => setTubeT(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {uiLang === 'fa'
                ? `با نسبت R/t = ${(tubeR / tubeT).toFixed(1)}، یک شکاف طولی ساده سختی پیچشی را ${stiffRatio.toFixed(0)} برابر کاهش می‌دهد!`
                : `At R/t = ${(tubeR / tubeT).toFixed(1)}, cutting one tiny slit cuts torsional stiffness by ${stiffRatio.toFixed(0)}×!`}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-7 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
            <svg viewBox="0 0 410 155" className="w-full h-40 select-none">
              {/* Steel plate & subsurface Hertzian shear stress bulb */}
              <rect x="30" y="88" width="350" height="54" className="fill-slate-200/70 dark:fill-slate-800/80 stroke-slate-500" strokeWidth="1.6" />
              {/* Concentric subsurface shear contours peaking at z = 0.78b */}
              <ellipse cx="205" cy="112" rx={48 * pressPulse} ry={22 * pressPulse} fill="rgba(245,158,11,0.22)" />
              <ellipse cx="205" cy="112" rx={30 * pressPulse} ry={14 * pressPulse} fill="rgba(225,29,72,0.34)" />
              <circle cx="205" cy="112" r="4.5" className="fill-rose-600 stroke-white" strokeWidth="1.3" />
              {/* Bridge steel roller */}
              <circle cx="205" cy="48" r="40" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.4" />
              <line x1="205" y1="6" x2="205" y2="34" className="stroke-rose-600" strokeWidth="2.6" />
              <polygon points="200,30 210,30 205,39" className="fill-rose-600" />
              <text x="220" y="22" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[9.5px] font-bold">
                F/L = {lineLoad} N/mm
              </text>
              <text x="260" y="115" className="fill-rose-700 dark:fill-rose-300 font-mono-tabular text-[9px] font-bold">
                τ_max = {tauSub.toFixed(1)} MPa (z = {zPeak.toFixed(2)} mm)
              </text>
              <text x="36" y="102" className="fill-teal-800 dark:fill-teal-300 font-mono-tabular text-[8.8px] font-bold">
                p_max = {pMax.toFixed(0)} MPa · 2b = {(2 * b_mm).toFixed(2)} mm
              </text>
            </svg>
          </div>
          <div className="lg:col-span-5 space-y-2.5 text-xs">
            <div className="space-y-1">
              <div className="flex justify-between"><span>{uiLang === 'fa' ? 'شعاع غلتک R' : 'Roller Radius R'}</span><span dir="ltr" className="font-mono-tabular font-bold">{rollerR} mm</span></div>
              <input type="range" min={30} max={220} step={10} value={rollerR} onChange={(e) => setRollerR(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between"><span>{uiLang === 'fa' ? 'بار خطی F/L' : 'Line Load F/L'}</span><span dir="ltr" className="font-mono-tabular font-bold">{lineLoad} N/mm</span></div>
              <input type="range" min={50} max={600} step={25} value={lineLoad} onChange={(e) => setLineLoad(Number(e.target.value))} className="w-full accent-rose-600 cursor-pointer" />
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {uiLang === 'fa'
                ? 'نقطه قرمز زیر سطح تماس (عمق z = 0.78b) محل وقوع بیشینه تنش برشی و شروع ترک‌های خستگی تماسی است.'
                : 'The red dot beneath the surface (z = 0.78b) marks peak subsurface shear where rolling-contact spalling nucleates.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
