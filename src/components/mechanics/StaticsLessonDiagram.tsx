import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { LessonDiagramType } from '../../data/university_lessons_types';
import { SvgSymText } from '../lesson/TextbookMath';
import {
  computeBeamEquilibrium,
  computeCompositeTCentroid,
  computeFbdIntro,
  computeHollowBoxInertia,
  computeInclineFriction,
  computeRetainingWallStability,
  computeTrussForces,
  computeTwoForceFrame,
  computeVarignonMoment,
  computeVectorResultant2D,
  computeVirtualWorkEquilibrium,
  oscillateRange,
} from '../../lib/mechanics/statics_diagram_math';

interface StaticsLessonDiagramProps {
  type: LessonDiagramType;
  params?: Record<string, number>;
  lang?: 'fa' | 'en';
}

interface ControlBarProps {
  lang: 'fa' | 'en';
  summary: string;
  isAnimating: boolean;
  reducedMotion: boolean;
  onToggleAnimate: () => void;
  onReset: () => void;
  children: React.ReactNode;
}

const InteractiveControlBar: React.FC<ControlBarProps> = ({
  lang,
  summary,
  isAnimating,
  reducedMotion,
  onToggleAnimate,
  onReset,
  children,
}) => (
  <div
    dir={lang === 'fa' ? 'rtl' : 'ltr'}
    className="mt-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/95 dark:bg-[#0D1A26] px-3.5 py-2.5 space-y-2 text-xs"
  >
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="font-bold text-[#173B59] dark:text-[#64B5FF]">
        {lang === 'fa' ? 'آزمایش زنده پارامترهای شکل' : 'Interactive Parameter Explorer'}
      </span>
      <div className="flex items-center gap-1.5">
        {!reducedMotion ? (
          <button
            type="button"
            onClick={onToggleAnimate}
            aria-pressed={isAnimating}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              isAnimating
                ? 'bg-[#007AFF] text-white'
                : 'bg-white dark:bg-[#132434] border border-slate-200 dark:border-slate-700 text-[#173B59] dark:text-slate-200 hover:border-[#007AFF]'
            }`}
          >
            {isAnimating ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>
              {isAnimating
                ? lang === 'fa'
                  ? 'توقف حرکت'
                  : 'Pause'
                : lang === 'fa'
                  ? 'پخش انیمیشن'
                  : 'Animate'}
            </span>
          </button>
        ) : (
          <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
            {lang === 'fa' ? 'حالت ایستا (کاهش حرکت فعال)' : 'Static mode (reduced motion)'}
          </span>
        )}
        <button
          type="button"
          onClick={onReset}
          aria-label={lang === 'fa' ? 'بازنشانی پارامترها' : 'Reset parameters'}
          title={lang === 'fa' ? 'بازنشانی پارامترها' : 'Reset parameters'}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium bg-white dark:bg-[#132434] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-[#173B59] dark:hover:text-white cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3 h-3" />
          <span className="hidden sm:inline">{lang === 'fa' ? 'بازنشانی' : 'Reset'}</span>
        </button>
      </div>
    </div>
    <div dir="ltr" className="text-[11px] font-mono-tabular font-semibold text-[#0F273B] dark:text-[#E6EDF3] bg-white/70 dark:bg-[#0B1722]/70 rounded-lg px-2.5 py-1 border border-slate-200/70 dark:border-slate-800">
      {summary}
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{children}</div>
  </div>
);

export const StaticsLessonDiagram: React.FC<StaticsLessonDiagramProps> = ({
  type,
  params,
  lang = 'fa',
}) => {
  const isInteractive = !params;

  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [isAnimating, setIsAnimating] = useState<boolean>(false);

  // Interactive local states for all 11 Statics diagrams
  const [fbdWLocal, setFbdWLocal] = useState(60);
  const [fbdPosLocal, setFbdPosLocal] = useState(0.5);
  const [f1Local, setF1Local] = useState(40);
  const [t1Local, setT1Local] = useState(30);
  const [momXLocal, setMomXLocal] = useState(3);
  const [momYLocal, setMomYLocal] = useState(1.5);
  const [beamALocal, setBeamALocal] = useState(2);
  const [trussPLocal, setTrussPLocal] = useState(24);
  const [trussHLocal, setTrussHLocal] = useState(3.0);
  const [framePLocal, setFramePLocal] = useState(30);
  const [frameFracLocal, setFrameFracLocal] = useState(0.5);
  const [flangeWLocal, setFlangeWLocal] = useState(120);
  const [boxHLocal, setBoxHLocal] = useState(200);
  const [vwThetaLocal, setVwThetaLocal] = useState(45);
  const [wallBLocal, setWallBLocal] = useState(2.4);
  const [slopeLocal, setSlopeLocal] = useState(25);
  const [muLocal, setMuLocal] = useState(0.45);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setIsAnimating(false);
    };
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  // Purposeful parameter sweep animation (paused by default & gated by reduced-motion)
  useEffect(() => {
    if (!isInteractive || !isAnimating || reducedMotion) return;
    let rafId = 0;
    const start = performance.now();
    const step = (now: number) => {
      const elapsed = (now - start) / 1000;
      if (type === 'statics_fbd_intro') {
        setFbdPosLocal(Number(oscillateRange(elapsed, 0.22, 0.78, 4.4).toFixed(2)));
      } else if (type === 'vector_parallelogram') {
        setT1Local(Math.round(oscillateRange(elapsed, -45, 80, 4.8)));
      } else if (type === 'moment_varignon_couple') {
        setMomXLocal(Number(oscillateRange(elapsed, 0.8, 4.0, 4.4).toFixed(1)));
      } else if (type === 'equilibrium_beam_fbd') {
        setBeamALocal(Number(oscillateRange(elapsed, 0.6, 5.4, 4.6).toFixed(2)));
      } else if (type === 'truss_joint_section') {
        setTrussPLocal(Math.round(oscillateRange(elapsed, 12, 72, 4.4)));
      } else if (type === 'frame_two_force_member') {
        setFrameFracLocal(Number(oscillateRange(elapsed, 0.2, 0.88, 4.6).toFixed(2)));
      } else if (type === 'statics_centroid_distributed') {
        setFlangeWLocal(Math.round(oscillateRange(elapsed, 50, 180, 4.6)));
      } else if (type === 'statics_moment_inertia') {
        setBoxHLocal(Math.round(oscillateRange(elapsed, 120, 240, 4.6)));
      } else if (type === 'statics_virtual_work') {
        setVwThetaLocal(Math.round(oscillateRange(elapsed, 22, 72, 4.8)));
      } else if (type === 'statics_load_path') {
        setWallBLocal(Number(oscillateRange(elapsed, 1.5, 3.3, 4.8).toFixed(1)));
      } else {
        setSlopeLocal(Math.round(oscillateRange(elapsed, 8, 46, 5.0)));
      }
      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [isInteractive, isAnimating, reducedMotion, type]);

  const stopAnimation = () => {
    if (isAnimating) setIsAnimating(false);
  };

  const resetCurrent = () => {
    setIsAnimating(false);
    setFbdWLocal(60);
    setFbdPosLocal(0.5);
    setF1Local(40);
    setT1Local(30);
    setMomXLocal(3);
    setMomYLocal(1.5);
    setBeamALocal(2);
    setTrussPLocal(24);
    setTrussHLocal(3.0);
    setFramePLocal(30);
    setFrameFracLocal(0.5);
    setFlangeWLocal(120);
    setBoxHLocal(200);
    setVwThetaLocal(45);
    setWallBLocal(2.4);
    setSlopeLocal(25);
    setMuLocal(0.45);
  };

  if (type === 'statics_fbd_intro') {
    const res = computeFbdIntro(params?.W_kN ?? fbdWLocal, params?.offsetFrac ?? fbdPosLocal);
    const cgX = 120 + res.offsetFrac * 180;
    const t1Len = Math.max(26, Math.min(70, (res.T1_kN / res.weight_kN) * 86));
    const t2Len = Math.max(26, Math.min(70, (res.T2_kN / res.weight_kN) * 86));

    return (
      <div>
        <svg
          role="img"
          aria-label={
            lang === 'fa'
              ? 'نمودار جسم آزاد تعادل تیر معلق با دو کابل'
              : 'Free-body diagram of a beam suspended by two cables'
          }
          viewBox="0 0 420 205"
          className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800"
        >
          <defs>
            <marker id="stArrTeal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0d9488" />
            </marker>
            <marker id="stArrRose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
            </marker>
          </defs>
          <line x1="60" y1="22" x2="360" y2="22" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="3" />
          <line x1="120" y1="95" x2="120" y2={95 - t1Len} stroke="#0d9488" strokeWidth="2.6" markerEnd="url(#stArrTeal)" />
          <line x1="300" y1="95" x2="300" y2={95 - t2Len} stroke="#0d9488" strokeWidth="2.6" markerEnd="url(#stArrTeal)" />
          <text x="58" y="56" fontSize="11.5" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">
            T₁ = {res.T1_kN.toFixed(1)} kN
          </text>
          <text x="310" y="56" fontSize="11.5" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">
            T₂ = {res.T2_kN.toFixed(1)} kN
          </text>
          <rect x="85" y="95" width="250" height="32" rx="4" className="fill-slate-200 dark:fill-slate-700 stroke-slate-700 dark:stroke-slate-300" strokeWidth="2" />
          <circle cx={cgX} cy="111" r="4.5" className="fill-slate-900 dark:fill-white" />
          <text x={cgX + 8} y="114" fontSize="11" fontWeight="700" className="fill-slate-900 dark:fill-slate-100">
            G
          </text>
          <line x1={cgX} y1="116" x2={cgX} y2="178" stroke="#e11d48" strokeWidth="2.8" markerEnd="url(#stArrRose)" />
          <text x={Math.min(312, cgX + 10)} y="168" fontSize="11.5" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">
            W = {res.weight_kN.toFixed(0)} kN
          </text>
          <text x="16" y="194" fontSize="10.5" className="fill-slate-500 dark:fill-slate-400">
            {lang === 'fa'
              ? 'نمودار جسم آزاد (FBD) — تعادل صلب: ΣFy = T₁ + T₂ − W = 0'
              : 'Free-Body Diagram: Rigid Equilibrium ΣFy = T₁ + T₂ − W = 0'}
          </text>
        </svg>
        {isInteractive && (
          <InteractiveControlBar
            lang={lang}
            summary={`T₁ = ${res.T1_kN.toFixed(1)} kN · T₂ = ${res.T2_kN.toFixed(1)} kN (ΣFy = 0)`}
            isAnimating={isAnimating}
            reducedMotion={reducedMotion}
            onToggleAnimate={() => setIsAnimating((p) => !p)}
            onReset={resetCurrent}
          >
            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-slate-300">
                {lang === 'fa' ? `وزن تیر W: ${res.weight_kN.toFixed(0)} kN` : `Beam Weight W: ${res.weight_kN.toFixed(0)} kN`}
              </span>
              <input
                type="range"
                dir="ltr"
                min={20}
                max={120}
                step={5}
                value={fbdWLocal}
                onChange={(e) => {
                  stopAnimation();
                  setFbdWLocal(Number(e.target.value));
                }}
                className="accent-[#007AFF] cursor-pointer"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-slate-300">
                {lang === 'fa'
                  ? `موقعیت مرکز ثقل (x_G / L): ${Math.round(res.offsetFrac * 100)}٪`
                  : `CG Position (x_G / L): ${Math.round(res.offsetFrac * 100)}%`}
              </span>
              <input
                type="range"
                dir="ltr"
                min={0.2}
                max={0.8}
                step={0.02}
                value={fbdPosLocal}
                onChange={(e) => {
                  stopAnimation();
                  setFbdPosLocal(Number(e.target.value));
                }}
                className="accent-[#007AFF] cursor-pointer"
              />
            </label>
          </InteractiveControlBar>
        )}
      </div>
    );
  }

  if (type === 'vector_parallelogram') {
    const f1 = params?.F1_kN ?? f1Local;
    const t1Deg = params?.theta1_deg ?? t1Local;
    const f2 = params?.F2_kN ?? 30;
    const t2Deg = params?.theta2_deg ?? 120;
    const f3 = params?.F3_kN ?? 0;
    const t3Deg = params?.theta3_deg ?? -60;

    const { R_kN: Rmag, theta_deg: Rdeg } = computeVectorResultant2D(f1, t1Deg, f2, t2Deg, f3, t3Deg);
    const t1 = (t1Deg * Math.PI) / 180;
    const t2 = (t2Deg * Math.PI) / 180;
    const t3 = (t3Deg * Math.PI) / 180;

    const scale = 65 / Math.max(20, f1, f2, f3, Rmag);
    const ox = 185;
    const oy = 112;
    const x1 = ox + f1 * Math.cos(t1) * scale;
    const y1 = oy - f1 * Math.sin(t1) * scale;
    const x2 = ox + f2 * Math.cos(t2) * scale;
    const y2 = oy - f2 * Math.sin(t2) * scale;
    const x3 = ox + f3 * Math.cos(t3) * scale;
    const y3 = oy - f3 * Math.sin(t3) * scale;
    const rx = x1 + (x2 - ox) + (f3 > 0 ? x3 - ox : 0);
    const ry = y1 + (y2 - oy) + (f3 > 0 ? y3 - oy : 0);

    return (
      <div>
        <svg
          role="img"
          aria-label={lang === 'fa' ? 'متوازی‌الاضلاع برآیند بردارهای نیرو' : 'Force vector parallelogram resultant diagram'}
          viewBox="0 0 420 210"
          className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800"
        >
          <defs>
            <marker id="vecSky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0284c7" />
            </marker>
            <marker id="vecBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#007AFF" />
            </marker>
            <marker id="vecRose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
            </marker>
          </defs>
          <line x1="35" y1={oy} x2="385" y2={oy} className="stroke-slate-300 dark:stroke-slate-600" strokeDasharray="4 3" />
          <line x1={ox} y1="18" x2={ox} y2="195" className="stroke-slate-300 dark:stroke-slate-600" strokeDasharray="4 3" />
          <text x="372" y={oy - 6} fontSize="11" className="fill-slate-500 dark:fill-slate-400">+x</text>
          <text x={ox + 6} y="25" fontSize="11" className="fill-slate-500 dark:fill-slate-400">+y</text>

          {f3 === 0 && (
            <>
              <line x1={x1} y1={y1} x2={rx} y2={ry} className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="1.2" strokeDasharray="4 3" />
              <line x1={x2} y1={y2} x2={rx} y2={ry} className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="1.2" strokeDasharray="4 3" />
            </>
          )}

          {f1 > 0 && <line x1={ox} y1={oy} x2={x1} y2={y1} stroke="#0284c7" strokeWidth="2.4" markerEnd="url(#vecSky)" />}
          {f2 > 0 && <line x1={ox} y1={oy} x2={x2} y2={y2} stroke="#007AFF" strokeWidth="2.4" markerEnd="url(#vecBlue)" />}
          {f3 > 0 && <line x1={ox} y1={oy} x2={x3} y2={y3} stroke="#7c3aed" strokeWidth="2.0" markerEnd="url(#vecSky)" />}
          <line x1={ox} y1={oy} x2={rx} y2={ry} stroke="#e11d48" strokeWidth="3" markerEnd="url(#vecRose)" />

          {f1 > 0 && <text x={x1 + 5} y={y1 - 4} fontSize="11" fontWeight="700" className="fill-sky-600 dark:fill-sky-400">F₁</text>}
          {f2 > 0 && <text x={x2 - 14} y={y2 - 5} fontSize="11" fontWeight="700" className="fill-[#007AFF] dark:fill-[#5AC8FA]">F₂</text>}
          <text x={rx + 6} y={ry - 4} fontSize="12" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">R = ΣF</text>
          <circle cx={ox} cy={oy} r="3.5" className="fill-slate-900 dark:fill-white" />
        </svg>
        {isInteractive && (
          <InteractiveControlBar
            lang={lang}
            summary={`R = ${Rmag.toFixed(1)} kN ∠ ${Rdeg.toFixed(1)}°`}
            isAnimating={isAnimating}
            reducedMotion={reducedMotion}
            onToggleAnimate={() => setIsAnimating((p) => !p)}
            onReset={resetCurrent}
          >
            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-slate-300">{lang === 'fa' ? `اندازه F₁: ${f1} kN` : `Force F₁: ${f1} kN`}</span>
              <input
                type="range"
                dir="ltr"
                min={10}
                max={80}
                step={5}
                value={f1Local}
                onChange={(e) => {
                  stopAnimation();
                  setF1Local(Number(e.target.value));
                }}
                className="accent-[#007AFF] cursor-pointer"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-slate-300">{lang === 'fa' ? `زاویه θ₁: ${t1Deg}°` : `Angle θ₁: ${t1Deg}°`}</span>
              <input
                type="range"
                dir="ltr"
                min={-60}
                max={90}
                step={5}
                value={t1Local}
                onChange={(e) => {
                  stopAnimation();
                  setT1Local(Number(e.target.value));
                }}
                className="accent-[#007AFF] cursor-pointer"
              />
            </label>
          </InteractiveControlBar>
        )}
      </div>
    );
  }

  if (type === 'moment_varignon_couple') {
    const x = params?.x_m ?? momXLocal;
    const y = params?.y_m ?? momYLocal;
    const px = 110 + Math.max(-60, Math.min(200, x * 45));
    const py = 148 - Math.max(-45, Math.min(95, y * 42));
    const { M_O_kNm: MoDemo, leverArm_m } = computeVarignonMoment(x, y, 20, -35);
    return (
      <div>
        <svg
          role="img"
          aria-label={lang === 'fa' ? 'گشتاور نیرو و قضیه وارینیون حول مبدأ' : 'Force moment and Varignon theorem about origin O'}
          viewBox="0 0 420 200"
          className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800"
        >
          <defs>
            <marker id="momArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0d9488" />
            </marker>
            <marker id="momRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
            </marker>
          </defs>
          <line x1="65" y1="148" x2="365" y2="148" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
          <line x1="110" y1="20" x2="110" y2="178" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
          <line x1="110" y1="148" x2={px} y2={py} stroke="#0d9488" strokeWidth="2.2" markerEnd="url(#momArr)" />
          <text x={(110 + px) / 2 - 14} y={(148 + py) / 2 - 6} fontSize="11" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">
            r({x.toFixed(1)}, {y.toFixed(1)})
          </text>
          <line x1={px} y1={py} x2={px + 42} y2={py} stroke="#0284c7" strokeWidth="2" strokeDasharray="3 2" markerEnd="url(#momArr)" />
          <line x1={px} y1={py} x2={px} y2={py + 44} stroke="#e11d48" strokeWidth="2.2" markerEnd="url(#momRed)" />
          <text x={px + 44} y={py + 4} fontSize="11" fontWeight="700" className="fill-sky-600 dark:fill-sky-400">Fx</text>
          <text x={px + 6} y={py + 42} fontSize="11" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">Fy</text>
          <circle cx="110" cy="148" r="4.5" className="fill-slate-900 dark:fill-white" />
          <text x="92" y="164" fontSize="12" fontWeight="700" className="fill-slate-900 dark:fill-slate-100">O</text>
          <path d="M 134 134 A 26 26 0 1 1 92 126" fill="none" stroke="#007AFF" strokeWidth="2" markerEnd="url(#momRed)" />
          <text x="20" y="34" fontSize="11" fontWeight="600" className="fill-[#007AFF] dark:fill-[#5AC8FA]">
            <SvgSymText text="M_O = x·Fy − y·Fx" />
          </text>
          <text x="20" y="50" fontSize="10" className="fill-slate-500 dark:fill-slate-400">
            d⊥ = {leverArm_m.toFixed(2)} m
          </text>
        </svg>
        {isInteractive && (
          <InteractiveControlBar
            lang={lang}
            summary={`M_O = ${MoDemo.toFixed(1)} kN·m · d⊥ = ${leverArm_m.toFixed(2)} m`}
            isAnimating={isAnimating}
            reducedMotion={reducedMotion}
            onToggleAnimate={() => setIsAnimating((p) => !p)}
            onReset={resetCurrent}
          >
            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-slate-300">{lang === 'fa' ? `بازوی افقی x: ${x.toFixed(1)} m` : `Arm x: ${x.toFixed(1)} m`}</span>
              <input
                type="range"
                dir="ltr"
                min={0.5}
                max={4.2}
                step={0.1}
                value={momXLocal}
                onChange={(e) => {
                  stopAnimation();
                  setMomXLocal(Number(e.target.value));
                }}
                className="accent-[#007AFF] cursor-pointer"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-slate-300">{lang === 'fa' ? `ارتفاع y: ${y.toFixed(1)} m` : `Height y: ${y.toFixed(1)} m`}</span>
              <input
                type="range"
                dir="ltr"
                min={0.2}
                max={2.2}
                step={0.1}
                value={momYLocal}
                onChange={(e) => {
                  stopAnimation();
                  setMomYLocal(Number(e.target.value));
                }}
                className="accent-[#007AFF] cursor-pointer"
              />
            </label>
          </InteractiveControlBar>
        )}
      </div>
    );
  }

  if (type === 'equilibrium_beam_fbd') {
    const L = Math.max(1, params?.L_m ?? 6);
    const a = Math.max(0, Math.min(L, params?.a_m ?? beamALocal));
    const axPos = 70 + (a / L) * 280;
    const { Ay_kN: Ay, By_kN: By } = computeBeamEquilibrium(L, a, 40, 10);
    const ayLen = Math.max(24, Math.min(54, (Ay / 100) * 64));
    const byLen = Math.max(24, Math.min(54, (By / 100) * 64));
    return (
      <div>
        <svg
          role="img"
          aria-label={lang === 'fa' ? 'نمودار جسم آزاد و واکنش‌های تکیه‌گاهی تیر ساده' : 'Simply supported beam free-body diagram and reactions'}
          viewBox="0 0 420 200"
          className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800"
        >
          <defs>
            <marker id="eqArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0d9488" />
            </marker>
            <marker id="eqLoad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
            </marker>
          </defs>
          <rect x="70" y="68" width="280" height="22" className="fill-rose-100 dark:fill-rose-950/50 stroke-rose-300 dark:stroke-rose-700" strokeWidth="1" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <line key={i} x1={70 + i * 46.6} y1="68" x2={70 + i * 46.6} y2="95" stroke="#e11d48" strokeWidth="1.5" markerEnd="url(#eqLoad)" />
          ))}
          <text x="200" y="60" fontSize="11" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">w = 10 kN/m</text>
          <line x1={axPos} y1="30" x2={axPos} y2="96" stroke="#e11d48" strokeWidth="2.6" markerEnd="url(#eqLoad)" />
          <text x={Math.max(70, Math.min(300, axPos - 24))} y="24" fontSize="11" fontWeight="700" className="fill-rose-700 dark:fill-rose-400">
            P = 40 kN
          </text>
          <rect x="70" y="100" width="280" height="12" rx="2" className="fill-slate-400 dark:fill-slate-600 stroke-slate-700 dark:stroke-slate-300" strokeWidth="1.8" />
          <line x1="25" y1="106" x2="64" y2="106" stroke="#0d9488" strokeWidth="2.2" markerEnd="url(#eqArr)" />
          <text x="20" y="98" fontSize="11" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">Ax</text>
          <line x1="70" y1={118 + ayLen} x2="70" y2="118" stroke="#0d9488" strokeWidth="2.6" markerEnd="url(#eqArr)" />
          <text x="40" y="186" fontSize="11" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">
            Ay = {Ay.toFixed(1)} kN
          </text>
          <line x1="350" y1={118 + byLen} x2="350" y2="118" stroke="#0d9488" strokeWidth="2.6" markerEnd="url(#eqArr)" />
          <text x="306" y="186" fontSize="11" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">
            By = {By.toFixed(1)} kN
          </text>
        </svg>
        {isInteractive && (
          <InteractiveControlBar
            lang={lang}
            summary={`Ay = ${Ay.toFixed(1)} kN · By = ${By.toFixed(1)} kN (ΣFy = 0)`}
            isAnimating={isAnimating}
            reducedMotion={reducedMotion}
            onToggleAnimate={() => setIsAnimating((p) => !p)}
            onReset={resetCurrent}
          >
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-slate-600 dark:text-slate-300">
                {lang === 'fa' ? `موقعیت بار متمرکز a از تکیه‌گاه A: ${a.toFixed(2)} m (از L = 6 m)` : `Point load position a from Pin A: ${a.toFixed(2)} m (L = 6 m)`}
              </span>
              <input
                type="range"
                dir="ltr"
                min={0.5}
                max={5.5}
                step={0.1}
                value={beamALocal}
                onChange={(e) => {
                  stopAnimation();
                  setBeamALocal(Number(e.target.value));
                }}
                className="accent-[#007AFF] cursor-pointer"
              />
            </label>
          </InteractiveControlBar>
        )}
      </div>
    );
  }

  if (type === 'truss_joint_section') {
    const res = computeTrussForces(params?.P_kN ?? trussPLocal, 8, params?.h_m ?? trussHLocal);
    const apexY = 150 - Math.round((res.height_m / 5) * 102);

    return (
      <div>
        <svg
          role="img"
          aria-label={lang === 'fa' ? 'تحلیل نیروهای اعضای خرپا و عضو صفرنیرو' : 'Truss member tension, compression, and zero-force member diagram'}
          viewBox="0 0 420 205"
          className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800"
        >
          <defs>
            <marker id="trLoad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
            </marker>
            <marker id="trReact" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0d9488" />
            </marker>
          </defs>
          <line x1="70" y1="150" x2="350" y2="150" stroke="#0284c7" strokeWidth="4.2" />
          <line x1="70" y1="150" x2="210" y2={apexY} stroke="#007AFF" strokeWidth="4.2" />
          <line x1="350" y1="150" x2="210" y2={apexY} stroke="#007AFF" strokeWidth="4.2" />
          <line x1="210" y1={apexY} x2="210" y2="150" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="2.2" strokeDasharray="4 3" />
          <line x1="152" y1="34" x2="152" y2="178" stroke="#e11d48" strokeWidth="1.6" strokeDasharray="5 4" />
          <text x="108" y="192" fontSize="10" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">
            {lang === 'fa' ? 'برش a–a' : 'Section Cut a–a'}
          </text>
          <line x1="210" y1="10" x2="210" y2={Math.max(30, apexY - 8)} stroke="#e11d48" strokeWidth="2.8" markerEnd="url(#trLoad)" />
          <text x="218" y="25" fontSize="11" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">
            P = {res.P_kN.toFixed(0)} kN
          </text>
          <line x1="70" y1="190" x2="70" y2="158" stroke="#0d9488" strokeWidth="2.2" markerEnd="url(#trReact)" />
          <line x1="350" y1="190" x2="350" y2="158" stroke="#0d9488" strokeWidth="2.2" markerEnd="url(#trReact)" />
          {[
            [70, 150, 'A'],
            [350, 150, 'B'],
            [210, apexY, 'C'],
            [210, 150, 'D'],
          ].map(([cx, cy, lbl]) => (
            <g key={String(lbl)}>
              <circle cx={Number(cx)} cy={Number(cy)} r="5" className="fill-white dark:fill-slate-900 stroke-slate-900 dark:stroke-slate-100" strokeWidth="2" />
              <text x={Number(cx) + 8} y={Number(cy) + 14} fontSize="11" fontWeight="700" className="fill-slate-900 dark:fill-slate-100">
                {lbl}
              </text>
            </g>
          ))}
          <text x="228" y="172" fontSize="10.5" fontWeight="700" className="fill-sky-600 dark:fill-sky-400">
            F_AD = +{res.F_AD_kN.toFixed(1)} kN (T)
          </text>
          <text x="26" y={Math.max(46, apexY + 26)} fontSize="10.5" fontWeight="700" className="fill-[#007AFF] dark:fill-[#5AC8FA]">
            F_AC = {res.F_AC_kN.toFixed(1)} kN (C)
          </text>
          <text x="216" y={(apexY + 150) / 2} fontSize="10" fontWeight="600" className="fill-slate-500 dark:fill-slate-400">
            F_CD = 0
          </text>
        </svg>
        {isInteractive && (
          <InteractiveControlBar
            lang={lang}
            summary={`AC = ${res.F_AC_kN.toFixed(1)} kN (C) · AD = +${res.F_AD_kN.toFixed(1)} kN (T) · CD = 0`}
            isAnimating={isAnimating}
            reducedMotion={reducedMotion}
            onToggleAnimate={() => setIsAnimating((p) => !p)}
            onReset={resetCurrent}
          >
            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-slate-300">
                {lang === 'fa' ? `بار رأس خرپا P: ${res.P_kN.toFixed(0)} kN` : `Apex Load P: ${res.P_kN.toFixed(0)} kN`}
              </span>
              <input
                type="range"
                dir="ltr"
                min={10}
                max={80}
                step={2}
                value={trussPLocal}
                onChange={(e) => {
                  stopAnimation();
                  setTrussPLocal(Number(e.target.value));
                }}
                className="accent-[#007AFF] cursor-pointer"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-slate-300">
                {lang === 'fa'
                  ? `ارتفاع خرپا h: ${res.height_m.toFixed(1)} m (θ = ${res.angleDeg.toFixed(1)}°)`
                  : `Truss Height h: ${res.height_m.toFixed(1)} m (θ = ${res.angleDeg.toFixed(1)}°)`}
              </span>
              <input
                type="range"
                dir="ltr"
                min={1.8}
                max={4.8}
                step={0.2}
                value={trussHLocal}
                onChange={(e) => {
                  stopAnimation();
                  setTrussHLocal(Number(e.target.value));
                }}
                className="accent-[#007AFF] cursor-pointer"
              />
            </label>
          </InteractiveControlBar>
        )}
      </div>
    );
  }

  if (type === 'frame_two_force_member') {
    const res = computeTwoForceFrame(params?.P_kN ?? framePLocal, params?.loadFrac ?? frameFracLocal, 4, 3);
    const loadX = 70 + (res.loadPos_m / res.span_m) * 250;

    return (
      <div>
        <svg
          role="img"
          aria-label={lang === 'fa' ? 'قاب سازه‌ای با عضو دونیروای فشاری BC و تیر چندنیروای AB' : 'Structural frame with two-force strut BC and multi-force beam AB'}
          viewBox="0 0 420 205"
          className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800"
        >
          <defs>
            <marker id="frArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0d9488" />
            </marker>
            <marker id="frLoad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
            </marker>
          </defs>
          <line x1="70" y1="28" x2="70" y2="184" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="5" />
          <line x1="70" y1="62" x2="320" y2="62" stroke="#0284c7" strokeWidth="7" strokeLinecap="round" />
          <line x1="70" y1="162" x2="320" y2="62" stroke="#007AFF" strokeWidth="5" strokeLinecap="round" />
          <line x1={loadX} y1="14" x2={loadX} y2="54" stroke="#e11d48" strokeWidth="2.8" markerEnd="url(#frLoad)" />
          <text x={Math.min(315, loadX + 8)} y="32" fontSize="11.5" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">
            P = {res.P_kN.toFixed(0)} kN
          </text>
          <line x1="278" y1="86" x2="314" y2="70" stroke="#0d9488" strokeWidth="2.4" markerEnd="url(#frArr)" />
          <text x="195" y="138" fontSize="11" fontWeight="700" className="fill-[#007AFF] dark:fill-[#5AC8FA]">
            F_BC = {res.F_BC_comp_kN.toFixed(1)} kN (C)
          </text>
          <text x="195" y="156" fontSize="10" className="fill-slate-500 dark:fill-slate-400">
            {lang === 'fa' ? 'عضو دونیروای فشاری (راستای BC)' : 'Two-Force Strut (along BC)'}
          </text>
          <circle cx="70" cy="62" r="5" className="fill-white dark:fill-slate-900 stroke-slate-900 dark:stroke-slate-100" strokeWidth="2" />
          <circle cx="320" cy="62" r="5" className="fill-white dark:fill-slate-900 stroke-slate-900 dark:stroke-slate-100" strokeWidth="2" />
          <circle cx="70" cy="162" r="5" className="fill-white dark:fill-slate-900 stroke-slate-900 dark:stroke-slate-100" strokeWidth="2" />
          <text x="80" y="52" fontSize="10.5" fontWeight="700" className="fill-slate-900 dark:fill-slate-100">
            A (|A|={res.A_mag_kN.toFixed(1)} kN)
          </text>
          <text x="328" y="66" fontSize="11" fontWeight="700" className="fill-slate-900 dark:fill-slate-100">B</text>
          <text x="80" y="172" fontSize="11" fontWeight="700" className="fill-slate-900 dark:fill-slate-100">C</text>
        </svg>
        {isInteractive && (
          <InteractiveControlBar
            lang={lang}
            summary={`F_BC = ${res.F_BC_comp_kN.toFixed(1)} kN (C) · Ax = ${res.Ax_kN.toFixed(1)} kN · Ay = ${res.Ay_kN.toFixed(1)} kN`}
            isAnimating={isAnimating}
            reducedMotion={reducedMotion}
            onToggleAnimate={() => setIsAnimating((p) => !p)}
            onReset={resetCurrent}
          >
            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-slate-300">
                {lang === 'fa' ? `نیروی عمودی P: ${res.P_kN.toFixed(0)} kN` : `Vertical Load P: ${res.P_kN.toFixed(0)} kN`}
              </span>
              <input
                type="range"
                dir="ltr"
                min={10}
                max={60}
                step={5}
                value={framePLocal}
                onChange={(e) => {
                  stopAnimation();
                  setFramePLocal(Number(e.target.value));
                }}
                className="accent-[#007AFF] cursor-pointer"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-slate-300">
                {lang === 'fa'
                  ? `فاصله بار از مفصل A: ${res.loadPos_m.toFixed(2)} m (از ۴ m)`
                  : `Load distance from Pin A: ${res.loadPos_m.toFixed(2)} m (L = 4 m)`}
              </span>
              <input
                type="range"
                dir="ltr"
                min={0.2}
                max={0.9}
                step={0.05}
                value={frameFracLocal}
                onChange={(e) => {
                  stopAnimation();
                  setFrameFracLocal(Number(e.target.value));
                }}
                className="accent-[#007AFF] cursor-pointer"
              />
            </label>
          </InteractiveControlBar>
        )}
      </div>
    );
  }

  if (type === 'statics_centroid_distributed') {
    const cen = computeCompositeTCentroid(params?.flangeW_mm ?? flangeWLocal);
    const flangeSvgW = 48 + ((cen.bf_mm - 40) / 160) * 100;
    const flangeX = 104 - flangeSvgW / 2;
    const naY = 166 - (cen.yBar_mm / 120) * 128;

    return (
      <div>
        <svg
          role="img"
          aria-label={lang === 'fa' ? 'مرکز سطح مقطع T مرکب و برآیند بار مثلثی' : 'Composite T-section centroid and triangular load resultant'}
          viewBox="0 0 460 210"
          className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800"
        >
          <defs>
            <marker id="cenArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
            </marker>
            <marker id="cenTeal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0d9488" />
            </marker>
          </defs>
          <text x="20" y="22" fontSize="11" fontWeight="700" className="fill-slate-800 dark:fill-slate-100">
            {lang === 'fa' ? 'مرکز سطح مقطع T مرکب' : 'Composite T-Section'}
          </text>
          <rect x={flangeX} y="38" width={flangeSvgW} height="22" rx="2" className="fill-sky-100 dark:fill-sky-900/50 stroke-sky-700 dark:stroke-sky-400" strokeWidth="1.8" />
          <rect x="92" y="60" width="24" height="106" rx="2" className="fill-teal-100 dark:fill-teal-900/50 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
          <line x1="28" y1="166" x2="180" y2="166" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.4" strokeDasharray="3 2" />
          <text x="150" y="180" fontSize="10" className="fill-slate-500 dark:fill-slate-400">y = 0</text>
          <line x1="28" y1={naY} x2="184" y2={naY} stroke="#e11d48" strokeWidth="1.8" strokeDasharray="5 3" />
          <circle cx="104" cy={naY} r="4.5" fill="#e11d48" />
          <text x="118" y={naY - 6} fontSize="10.5" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">
            ȳ = {cen.yBar_mm.toFixed(1)} mm
          </text>
          <circle cx="104" cy="49" r="3" fill="#0284c7" />
          <circle cx="104" cy="113" r="3" fill="#0d9488" />
          <text x="20" y="196" fontSize="10.5" className="fill-slate-600 dark:fill-slate-300">
            bf = {cen.bf_mm} mm · A = {cen.totalA_mm2.toFixed(0)} mm²
          </text>

          <line x1="215" y1="20" x2="215" y2="195" className="stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.2" />

          <text x="234" y="22" fontSize="11" fontWeight="700" className="fill-slate-800 dark:fill-slate-100">
            {lang === 'fa' ? 'برآیند بار مثلثی' : 'Triangular Load Resultant'}
          </text>
          <polygon points="240,126 426,126 426,52" className="fill-rose-100/80 dark:fill-rose-950/50 stroke-rose-500 dark:stroke-rose-400" strokeWidth="1.6" />
          <line x1="364" y1="42" x2="364" y2="122" stroke="#e11d48" strokeWidth="2.8" markerEnd="url(#cenArr)" />
          <text x="312" y="38" fontSize="11" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">F_R = ½·w₀·L</text>
          <rect x="240" y="126" width="186" height="10" rx="2" className="fill-slate-400 dark:fill-slate-600 stroke-slate-700 dark:stroke-slate-300" strokeWidth="1.5" />
          <line x1="240" y1="168" x2="240" y2="140" stroke="#0d9488" strokeWidth="2.2" markerEnd="url(#cenTeal)" />
          <line x1="426" y1="168" x2="426" y2="140" stroke="#0d9488" strokeWidth="2.2" markerEnd="url(#cenTeal)" />
          <text x="232" y="182" fontSize="10.5" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">Ay</text>
          <text x="418" y="182" fontSize="10.5" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">By</text>
          <line x1="240" y1="154" x2="364" y2="154" stroke="#007AFF" strokeWidth="1.5" />
          <text x="285" y="168" fontSize="10.5" fontWeight="700" className="fill-[#007AFF] dark:fill-[#5AC8FA]">x̄ = ⅔ L</text>
          <text x="376" y="168" fontSize="10.5" className="fill-slate-500 dark:fill-slate-400">⅓ L</text>
        </svg>
        {isInteractive && (
          <InteractiveControlBar
            lang={lang}
            summary={`ȳ = ${cen.yBar_mm.toFixed(2)} mm · A = ${cen.totalA_mm2} mm²`}
            isAnimating={isAnimating}
            reducedMotion={reducedMotion}
            onToggleAnimate={() => setIsAnimating((p) => !p)}
            onReset={resetCurrent}
          >
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-slate-600 dark:text-slate-300">
                {lang === 'fa' ? `عرض بال بالایی مقطع T (b_f): ${cen.bf_mm} mm` : `Top Flange Width (b_f): ${cen.bf_mm} mm`}
              </span>
              <input
                type="range"
                dir="ltr"
                min={50}
                max={180}
                step={10}
                value={flangeWLocal}
                onChange={(e) => {
                  stopAnimation();
                  setFlangeWLocal(Number(e.target.value));
                }}
                className="accent-[#007AFF] cursor-pointer"
              />
            </label>
          </InteractiveControlBar>
        )}
      </div>
    );
  }

  if (type === 'statics_moment_inertia') {
    const box = computeHollowBoxInertia((params?.webH_mm ?? boxHLocal - 20) + 20);
    const boxSvgH = 82 + ((box.H_mm - 120) / 120) * 58;
    const boxY = 104 - boxSvgH / 2;

    return (
      <div>
        <svg
          role="img"
          aria-label={lang === 'fa' ? 'ممان دوم سطح مقطع قوطی و قضیه محورهای موازی' : 'Hollow box moment of inertia and parallel-axis theorem'}
          viewBox="0 0 460 210"
          className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800"
        >
          <defs>
            <marker id="inBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#007AFF" />
            </marker>
          </defs>
          <text x="24" y="22" fontSize="11" fontWeight="700" className="fill-slate-800 dark:fill-slate-100">
            {lang === 'fa' ? `مقطع قوطی (H = ${box.H_mm} mm)` : `Hollow Box (H = ${box.H_mm} mm)`}
          </text>
          <rect x="46" y={boxY} width="96" height={boxSvgH} rx="3" className="fill-sky-100 dark:fill-sky-900/50 stroke-sky-700 dark:stroke-sky-400" strokeWidth="2" />
          <rect x="66" y={boxY + 18} width="56" height={Math.max(24, boxSvgH - 36)} rx="2" className="fill-white dark:fill-[#0B1722] stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.5" strokeDasharray="4 2" />
          <line x1="24" y1="104" x2="168" y2="104" stroke="#e11d48" strokeWidth="1.8" strokeDasharray="5 3" />
          <text x="150" y="99" fontSize="10.5" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">NA (x)</text>
          <text x="26" y="192" fontSize="10.5" className="fill-slate-600 dark:fill-slate-300">
            Ix = {(box.Ix_mm4 / 1e6).toFixed(1)}×10⁶ mm⁴
          </text>

          <line x1="196" y1="20" x2="196" y2="195" className="stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.2" />

          <text x="218" y="22" fontSize="11" fontWeight="700" className="fill-slate-800 dark:fill-slate-100">
            {lang === 'fa' ? 'قضیه محورهای موازی (اشتاینر)' : 'Parallel-Axis Theorem (Steiner)'}
          </text>
          <rect x="255" y="42" width="130" height="22" rx="2" className="fill-teal-100 dark:fill-teal-900/50 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
          <line x1="230" y1="53" x2="412" y2="53" stroke="#0d9488" strokeWidth="1.4" strokeDasharray="4 2" />
          <text x="394" y="47" fontSize="10" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">Īx,i</text>
          <rect x="308" y="64" width="24" height="92" className="fill-slate-200 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5" />
          <line x1="226" y1="108" x2="424" y2="108" stroke="#e11d48" strokeWidth="1.8" strokeDasharray="5 3" />
          <text x="395" y="122" fontSize="10.5" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">NA</text>
          <line x1="242" y1="106" x2="242" y2="58" stroke="#007AFF" strokeWidth="2" markerEnd="url(#inBlue)" />
          <text x="218" y="86" fontSize="11" fontWeight="700" className="fill-[#007AFF] dark:fill-[#5AC8FA]">dy</text>
          <text x="218" y="176" fontSize="11" fontWeight="700" className="fill-slate-900 dark:fill-slate-100">Ix = Σ(Īx,i + Ai·dy,i²)</text>
          <text x="218" y="194" fontSize="10.5" className="fill-teal-700 dark:fill-teal-400">
            rx = √(Ix / A) = {box.rx_mm.toFixed(1)} mm
          </text>
        </svg>
        {isInteractive && (
          <InteractiveControlBar
            lang={lang}
            summary={`Ix = ${(box.Ix_mm4 / 1e6).toFixed(2)}×10⁶ mm⁴ · rx = ${box.rx_mm.toFixed(1)} mm`}
            isAnimating={isAnimating}
            reducedMotion={reducedMotion}
            onToggleAnimate={() => setIsAnimating((p) => !p)}
            onReset={resetCurrent}
          >
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-slate-600 dark:text-slate-300">
                {lang === 'fa' ? `ارتفاع مقطع قوطی H (اثر توان سوم H³): ${box.H_mm} mm` : `Box Section Depth H (Cubic H³ Effect): ${box.H_mm} mm`}
              </span>
              <input
                type="range"
                dir="ltr"
                min={120}
                max={240}
                step={10}
                value={boxHLocal}
                onChange={(e) => {
                  stopAnimation();
                  setBoxHLocal(Number(e.target.value));
                }}
                className="accent-[#007AFF] cursor-pointer"
              />
            </label>
          </InteractiveControlBar>
        )}
      </div>
    );
  }

  if (type === 'statics_virtual_work') {
    const vw = computeVirtualWorkEquilibrium(params?.theta_vw_deg ?? vwThetaLocal, 20);
    const rad = (vw.theta_deg * Math.PI) / 180;
    const barLen = 148;
    const topY = 174 - barLen * Math.sin(rad);
    const botX = 48 + barLen * Math.cos(rad);
    const midX = (48 + botX) / 2;
    const midY = (topY + 174) / 2;

    return (
      <div>
        <svg
          role="img"
          aria-label={lang === 'fa' ? 'اصل کار مجازی و پایداری انرژی پتانسیل' : 'Principle of virtual work and potential energy stability'}
          viewBox="0 0 460 210"
          className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800"
        >
          <defs>
            <marker id="vwRose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
            </marker>
            <marker id="vwBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#007AFF" />
            </marker>
          </defs>
          <text x="20" y="22" fontSize="11" fontWeight="700" className="fill-slate-800 dark:fill-slate-100">
            {lang === 'fa' ? 'کار مجازی (δU = 0)' : 'Virtual Work (δU = 0)'}
          </text>
          <line x1="48" y1="36" x2="48" y2="174" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="3.5" />
          <line x1="48" y1="174" x2="214" y2="174" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="3.5" />
          <line x1="48" y1={topY} x2={botX} y2="174" stroke="#0284c7" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="48" y1={Math.min(168, topY + 14)} x2={Math.min(208, botX + 14)} y2="174" stroke="#0d9488" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx={midX} cy={midY} r="3.5" className="fill-slate-900 dark:fill-white" />
          <line x1={midX} y1={midY + 3} x2={midX} y2={Math.min(168, midY + 38)} stroke="#e11d48" strokeWidth="2.4" markerEnd="url(#vwRose)" />
          <text x={midX + 6} y={Math.min(166, midY + 30)} fontSize="10.5" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">W</text>
          <line x1={Math.min(214, botX + 32)} y1="164" x2={botX + 4} y2="164" stroke="#007AFF" strokeWidth="2.4" markerEnd="url(#vwBlue)" />
          <text x={Math.min(198, botX + 12)} y="154" fontSize="10.5" fontWeight="700" className="fill-[#007AFF] dark:fill-[#5AC8FA]">P</text>
          <text x="20" y="196" fontSize="10.5" className="fill-slate-600 dark:fill-slate-300">
            θ = {vw.theta_deg}° · P = {vw.P_kN.toFixed(1)} kN
          </text>

          <line x1="230" y1="20" x2="230" y2="195" className="stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.2" />

          <text x="248" y="22" fontSize="11" fontWeight="700" className="fill-slate-800 dark:fill-slate-100">
            {lang === 'fa' ? 'پایداری انرژی پتانسیل V(θ)' : 'Potential Energy Stability V(θ)'}
          </text>
          <line x1="252" y1="166" x2="438" y2="166" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.4" />
          <line x1="252" y1="40" x2="252" y2="166" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.4" />
          <path d="M 262 72 Q 305 162 342 104 T 426 132" fill="none" stroke="#007AFF" strokeWidth="2.6" />
          <circle cx="301" cy="122" r="5" fill="#10b981" />
          <text x="264" y="148" fontSize="10" fontWeight="700" className="fill-emerald-600 dark:fill-emerald-400">
            {lang === 'fa' ? 'پایدار (V″ > 0)' : 'Stable (V″ > 0)'}
          </text>
          <circle cx="386" cy="79" r="5" fill="#e11d48" />
          <text x="342" y="64" fontSize="10" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">
            {lang === 'fa' ? 'ناپایدار (V″ < 0)' : 'Unstable (V″ < 0)'}
          </text>
          <text x="256" y="194" fontSize="10.5" className="fill-slate-600 dark:fill-slate-300">dV/dθ = 0</text>
        </svg>
        {isInteractive && (
          <InteractiveControlBar
            lang={lang}
            summary={`θ = ${vw.theta_deg}° → P = (W/2)cot(θ) = ${vw.P_kN.toFixed(2)} kN (W=20 kN)`}
            isAnimating={isAnimating}
            reducedMotion={reducedMotion}
            onToggleAnimate={() => setIsAnimating((p) => !p)}
            onReset={resetCurrent}
          >
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-slate-600 dark:text-slate-300">
                {lang === 'fa' ? `زاویه میله با افق θ: ${vw.theta_deg}°` : `Leaning Bar Angle θ: ${vw.theta_deg}°`}
              </span>
              <input
                type="range"
                dir="ltr"
                min={20}
                max={75}
                step={1}
                value={vwThetaLocal}
                onChange={(e) => {
                  stopAnimation();
                  setVwThetaLocal(Number(e.target.value));
                }}
                className="accent-[#007AFF] cursor-pointer"
              />
            </label>
          </InteractiveControlBar>
        )}
      </div>
    );
  }

  if (type === 'statics_load_path') {
    const wall = computeRetainingWallStability(params?.wallB_m ?? wallBLocal);
    const wallSvgW = 36 + ((wall.B_m - 1.4) / 2.0) * 44;

    return (
      <div>
        <svg
          role="img"
          aria-label={lang === 'fa' ? 'مسیر انتقال بار ثقلی ساختمان و پایداری دیوار حائل' : 'Building gravity load path and retaining wall stability'}
          viewBox="0 0 460 210"
          className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800"
        >
          <defs>
            <marker id="lpArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#007AFF" />
            </marker>
            <marker id="lpRose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
            </marker>
          </defs>
          <text x="20" y="22" fontSize="11" fontWeight="700" className="fill-slate-800 dark:fill-slate-100">
            {lang === 'fa' ? 'مسیر انتقال بار ثقلی' : 'Building Gravity Load Path'}
          </text>
          {[
            { y: 36, label: lang === 'fa' ? 'دال کف (q kN/m²)' : 'Slab (q kN/m²)' },
            { y: 74, label: lang === 'fa' ? 'تیر و شاه‌تیر (V, M)' : 'Beam / Girder (V, M)' },
            { y: 112, label: lang === 'fa' ? 'ستون (محوری N)' : 'Column (Axial N)' },
            { y: 150, label: lang === 'fa' ? 'پی ← بستر خاک' : 'Footing → Soil Bearing' },
          ].map((step, i) => (
            <g key={step.y}>
              <rect x="26" y={step.y} width="174" height="26" rx="5" className="fill-sky-50 dark:fill-sky-950/50 stroke-sky-600/60 dark:stroke-sky-400/60" strokeWidth="1.4" />
              <text x="34" y={step.y + 16} fontSize="10" fontWeight="700" className="fill-slate-900 dark:fill-slate-100">
                {step.label}
              </text>
              {i < 3 && <line x1="113" y1={step.y + 26} x2="113" y2={step.y + 36} stroke="#007AFF" strokeWidth="1.8" markerEnd="url(#lpArr)" />}
            </g>
          ))}

          <line x1="220" y1="20" x2="220" y2="195" className="stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.2" />

          <text x="236" y="22" fontSize="11" fontWeight="700" className="fill-slate-800 dark:fill-slate-100">
            {lang === 'fa' ? `دیوار حائل (B = ${wall.B_m.toFixed(1)} m)` : `Retaining Wall (B = ${wall.B_m.toFixed(1)} m)`}
          </text>
          <line x1="234" y1="162" x2="442" y2="162" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="2.5" />
          <rect x={346 - wallSvgW} y="54" width={wallSvgW} height="108" rx="2" className="fill-slate-200 dark:fill-slate-700 stroke-slate-700 dark:stroke-slate-300" strokeWidth="2" />
          <polygon points="346,162 418,162 346,66" className="fill-amber-100/80 dark:fill-amber-950/45 stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.4" />
          <line x1="418" y1="126" x2="352" y2="126" stroke="#e11d48" strokeWidth="2.6" markerEnd="url(#lpRose)" />
          <text x="382" y="118" fontSize="10.5" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">P_H</text>
          <line x1={346 - wallSvgW / 2} y1="88" x2={346 - wallSvgW / 2} y2="148" stroke="#007AFF" strokeWidth="2.4" markerEnd="url(#lpArr)" />
          <circle cx={346 - wallSvgW} cy="162" r="4.5" fill="#e11d48" />
          <text x="236" y="184" fontSize="10" fontWeight="700" className={wall.safe ? 'fill-emerald-600 dark:fill-emerald-400' : 'fill-rose-600 dark:fill-rose-400'}>
            FS_OT = {wall.fsOT.toFixed(2)} · FS_slide = {wall.fsSlide.toFixed(2)} ({wall.safe ? 'OK' : 'UNSAFE'})
          </text>
        </svg>
        {isInteractive && (
          <InteractiveControlBar
            lang={lang}
            summary={`FS_OT = ${wall.fsOT.toFixed(2)} · FS_slide = ${wall.fsSlide.toFixed(2)} ${wall.safe ? '✓' : '⚠'}`}
            isAnimating={isAnimating}
            reducedMotion={reducedMotion}
            onToggleAnimate={() => setIsAnimating((p) => !p)}
            onReset={resetCurrent}
          >
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-slate-600 dark:text-slate-300">
                {lang === 'fa'
                  ? `عرض کف دیوار حائل B: ${wall.B_m.toFixed(1)} m (H = 4 m, P_H = 60 kN/m)`
                  : `Retaining Wall Base Width B: ${wall.B_m.toFixed(1)} m (H = 4 m)`}
              </span>
              <input
                type="range"
                dir="ltr"
                min={1.4}
                max={3.4}
                step={0.1}
                value={wallBLocal}
                onChange={(e) => {
                  stopAnimation();
                  setWallBLocal(Number(e.target.value));
                }}
                className="accent-[#007AFF] cursor-pointer"
              />
            </label>
          </InteractiveControlBar>
        )}
      </div>
    );
  }

  // friction_incline_wedge
  const fric = computeInclineFriction(params?.theta_slope_deg ?? slopeLocal, params?.mu_s ?? muLocal);
  const slipOffset = fric.willSlip ? Math.min(34, (fric.theta_deg - fric.phi_s_deg) * 1.4) : 0;
  return (
    <div>
      <svg
        role="img"
        aria-label={lang === 'fa' ? 'اصطکاک کولمب روی سطح شیب‌دار و آستانه لغزش' : 'Coulomb friction on an inclined plane and slip threshold'}
        viewBox="0 0 420 200"
        className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800"
      >
        <defs>
          <marker id="fricTeal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0d9488" />
          </marker>
          <marker id="fricRose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
        </defs>
        <line x1="40" y1="175" x2="380" y2="175" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="2.5" />
        <g transform={`translate(90, 175) rotate(${-fric.theta_deg})`}>
          <line x1="0" y1="0" x2="275" y2="0" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="3.5" />
          <g transform={`translate(${-slipOffset}, 0)`}>
            <rect
              x="110"
              y="-44"
              width="66"
              height="44"
              rx="4"
              className={
                fric.willSlip
                  ? 'fill-rose-100 dark:fill-rose-950/60 stroke-rose-600 dark:stroke-rose-400'
                  : 'fill-slate-200 dark:fill-slate-700 stroke-slate-900 dark:stroke-slate-200'
              }
              strokeWidth="2"
            />
            <line x1="143" y1="-22" x2="143" y2="-84" stroke="#0d9488" strokeWidth="2.4" markerEnd="url(#fricTeal)" />
            <text x="150" y="-76" fontSize="11.5" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">N</text>
            <line x1="176" y1="-6" x2="232" y2="-6" stroke="#007AFF" strokeWidth="2.4" markerEnd="url(#fricTeal)" />
            <text x="218" y="-14" fontSize="11.5" fontWeight="700" className="fill-[#007AFF] dark:fill-[#5AC8FA]">f ≤ μsN</text>
            <line x1="176" y1="-28" x2="242" y2="-28" stroke="#0284c7" strokeWidth="2.4" markerEnd="url(#fricTeal)" />
            <text x="234" y="-34" fontSize="11.5" fontWeight="700" className="fill-sky-600 dark:fill-sky-400">P</text>
          </g>
        </g>
        <text x="35" y="160" fontSize="12" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">
          θ = {fric.theta_deg.toFixed(0)}°
        </text>
        <text x="25" y="28" fontSize="11" fontWeight="700" className={fric.willSlip ? 'fill-rose-600 dark:fill-rose-400' : 'fill-emerald-600 dark:fill-emerald-400'}>
          {fric.willSlip
            ? lang === 'fa'
              ? `آستانه لغزش عبور شد (θ > φ_s = ${fric.phi_s_deg.toFixed(1)}°)`
              : `Slipping (θ > φ_s = ${fric.phi_s_deg.toFixed(1)}°)`
            : lang === 'fa'
              ? `در تعادل ساکن (θ ≤ φ_s = ${fric.phi_s_deg.toFixed(1)}°)`
              : `Static Equilibrium (θ ≤ φ_s = ${fric.phi_s_deg.toFixed(1)}°)`}
        </text>
      </svg>
      {isInteractive && (
        <InteractiveControlBar
          lang={lang}
          summary={`φ_s = ${fric.phi_s_deg.toFixed(1)}° · ${
            fric.willSlip
              ? lang === 'fa'
                ? 'لغزش (θ > φ_s)'
                : 'SLIPS (θ > φ_s)'
              : lang === 'fa'
                ? 'ساکن (θ ≤ φ_s)'
                : 'STATIC (θ ≤ φ_s)'
          }`}
          isAnimating={isAnimating}
          reducedMotion={reducedMotion}
          onToggleAnimate={() => setIsAnimating((p) => !p)}
          onReset={resetCurrent}
        >
          <label className="flex flex-col gap-1">
            <span className="text-slate-600 dark:text-slate-300">
              {lang === 'fa' ? `شیب سطح θ: ${fric.theta_deg}°` : `Slope θ: ${fric.theta_deg}°`}
            </span>
            <input
              type="range"
              dir="ltr"
              min={5}
              max={50}
              step={1}
              value={slopeLocal}
              onChange={(e) => {
                stopAnimation();
                setSlopeLocal(Number(e.target.value));
              }}
              className="accent-[#007AFF] cursor-pointer"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-slate-600 dark:text-slate-300">
              {lang === 'fa' ? `ضریب اصطکاک μ_s: ${fric.mu_s.toFixed(2)}` : `Friction μ_s: ${fric.mu_s.toFixed(2)}`}
            </span>
            <input
              type="range"
              dir="ltr"
              min={0.15}
              max={0.8}
              step={0.05}
              value={muLocal}
              onChange={(e) => {
                stopAnimation();
                setMuLocal(Number(e.target.value));
              }}
              className="accent-[#007AFF] cursor-pointer"
            />
          </label>
        </InteractiveControlBar>
      )}
    </div>
  );
};
