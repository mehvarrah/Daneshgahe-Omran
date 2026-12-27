import React, { useMemo, useState } from 'react';
import { Compass, RotateCcw, Sigma, SlidersHorizontal, TrendingDown } from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { TextbookMath } from '../lesson/TextbookMath';
import {
  LP_PRESETS,
  OPTIMIZATION_PROBLEMS,
  getConstraintLinear,
  runGradientDescent2D,
  solveLinearProgram2D,
  type LpPresetId,
  type OptimizationProblemId,
} from '../../lib/math/math_optimization_engine';

export type MathOptimizationLabTab = 'gd_contour_lab' | 'lp_simplex_lab';

interface MathOptimizationLabProps {
  langMode: LangMode;
  defaultTab?: MathOptimizationLabTab;
}

export const MathOptimizationLab: React.FC<MathOptimizationLabProps> = ({
  langMode,
  defaultTab = 'gd_contour_lab',
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [tab, setTab] = useState<MathOptimizationLabTab>(defaultTab);
  const [showEqs, setShowEqs] = useState<boolean>(false);

  // Tab 1: 2D Contour & Gradient Descent / Constrained KKT state
  const [problemId, setProblemId] = useState<OptimizationProblemId>('beam_cost');
  const currentProblem = useMemo(
    () => OPTIMIZATION_PROBLEMS.find((p) => p.id === problemId) ?? OPTIMIZATION_PROBLEMS[0],
    [problemId]
  );
  const [startX, setStartX] = useState<number>(currentProblem.defaultStart[0]);
  const [startY, setStartY] = useState<number>(currentProblem.defaultStart[1]);
  const [alpha, setAlpha] = useState<number>(currentProblem.defaultAlpha);
  const [maxIter, setMaxIter] = useState<number>(35);
  const [enableConstraint, setEnableConstraint] = useState<boolean>(true);

  const handleProblemChange = (nextId: OptimizationProblemId) => {
    const meta = OPTIMIZATION_PROBLEMS.find((p) => p.id === nextId) ?? OPTIMIZATION_PROBLEMS[0];
    setProblemId(nextId);
    setStartX(meta.defaultStart[0]);
    setStartY(meta.defaultStart[1]);
    setAlpha(meta.defaultAlpha);
  };

  const gdResult = useMemo(
    () =>
      runGradientDescent2D({
        problemId,
        startX,
        startY,
        alpha,
        maxIter,
        enableConstraint,
      }),
    [problemId, startX, startY, alpha, maxIter, enableConstraint]
  );

  // Tab 2: 2D Linear Programming & Simplex Corner Explorer state
  const [lpPresetId, setLpPresetId] = useState<LpPresetId>('concrete_batching');
  const currentLpPreset = useMemo(
    () => LP_PRESETS.find((p) => p.id === lpPresetId) ?? LP_PRESETS[0],
    [lpPresetId]
  );
  const [c1, setC1] = useState<number>(currentLpPreset.defaultC1);
  const [c2, setC2] = useState<number>(currentLpPreset.defaultC2);
  const [rhs1, setRhs1] = useState<number>(currentLpPreset.defaultRhs1);

  const handleLpPresetChange = (nextId: LpPresetId) => {
    const meta = LP_PRESETS.find((p) => p.id === nextId) ?? LP_PRESETS[0];
    setLpPresetId(nextId);
    setC1(meta.defaultC1);
    setC2(meta.defaultC2);
    setRhs1(meta.defaultRhs1);
  };

  const lpResult = useMemo(
    () => solveLinearProgram2D({ presetId: lpPresetId, c1, c2, rhs1 }),
    [lpPresetId, c1, c2, rhs1]
  );

  // SVG Coordinate mappers for Tab 1 (Contour Field: 360x270)
  const gdPlot = useMemo(() => {
    const padL = 44;
    const padR = 16;
    const padT = 18;
    const padB = 34;
    const w = 360;
    const h = 270;
    const [xMin, xMax] = gdResult.problem.xRange;
    const [yMin, yMax] = gdResult.problem.yRange;
    const toPx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (w - padL - padR);
    const toPy = (y: number) => h - padB - ((y - yMin) / (yMax - yMin)) * (h - padT - padB);

    // Heatmap tiles (subtle petroleum-navy -> gold-tint depth)
    const { nx, ny, values, minVal, maxVal } = gdResult.gridValues;
    const cellW = (w - padL - padR) / (nx - 1);
    const cellH = (h - padT - padB) / (ny - 1);
    const span = Math.max(1e-6, Math.min(maxVal - minVal, problemId === 'rosenbrock_valley' ? 22 : 34));

    const tiles: { key: string; x: number; y: number; fill: string; opacity: number }[] = [];
    for (let iy = 0; iy < ny - 1; iy++) {
      for (let ix = 0; ix < nx - 1; ix++) {
        const v = values[iy * nx + ix];
        const norm = Math.max(0, Math.min(1, (v - minVal) / span));
        // Discrete contour-band feel so level curves pop cleanly
        const band = Math.floor(norm * 8) / 8;
        const opacity = 0.08 + band * 0.56;
        const fill = band < 0.25 ? '#007AFF' : band < 0.6 ? '#2A6391' : '#102B42';
        tiles.push({
          key: `${ix}-${iy}`,
          x: padL + ix * cellW,
          y: h - padB - (iy + 1) * cellH,
          fill,
          opacity,
        });
      }
    }

    // Linear constraint boundary segment inside box
    const { a, b, c } = getConstraintLinear(problemId);
    const segPts: [number, number][] = [];
    const addIfInRange = (xv: number, yv: number) => {
      if (xv >= xMin - 1e-5 && xv <= xMax + 1e-5 && yv >= yMin - 1e-5 && yv <= yMax + 1e-5) {
        if (!segPts.some((p) => Math.hypot(p[0] - xv, p[1] - yv) < 1e-4)) segPts.push([xv, yv]);
      }
    };
    if (Math.abs(b) > 1e-8) {
      addIfInRange(xMin, (c - a * xMin) / b);
      addIfInRange(xMax, (c - a * xMax) / b);
    }
    if (Math.abs(a) > 1e-8) {
      addIfInRange((c - b * yMin) / a, yMin);
      addIfInRange((c - b * yMax) / a, yMax);
    }

    // Trajectory polyline clamped to plot box
    const pathD = gdResult.steps
      .map((s, idx) => {
        const cx = Math.max(xMin, Math.min(xMax, s.x));
        const cy = Math.max(yMin, Math.min(yMax, s.y));
        return `${idx === 0 ? 'M' : 'L'} ${toPx(cx).toFixed(1)} ${toPy(cy).toFixed(1)}`;
      })
      .join(' ');

    // Convergence mini-chart (f(x_k) vs k)
    const convW = 240;
    const convH = 128;
    const finiteF = gdResult.steps.map((s) => (Number.isFinite(s.f) ? Math.min(s.f, 60) : 60));
    const fMax = Math.max(1e-3, ...finiteF);
    const fMin = Math.min(...finiteF);
    const fSpan = Math.max(1e-3, fMax - fMin);
    const convPath = finiteF
      .map((fv, idx) => {
        const px = 34 + (idx / Math.max(1, finiteF.length - 1)) * (convW - 44);
        const py = convH - 22 - ((fv - fMin) / fSpan) * (convH - 36);
        return `${idx === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
      })
      .join(' ');

    return { w, h, padL, padR, padT, padB, cellW, cellH, tiles, segPts, pathD, toPx, toPy, convW, convH, convPath, fMin, fMax };
  }, [gdResult, problemId]);

  // SVG Coordinate mappers for Tab 2 (LP Polygon: 380x285)
  const lpPlot = useMemo(() => {
    const padL = 44;
    const padR = 18;
    const padT = 18;
    const padB = 34;
    const w = 380;
    const h = 285;
    const M = lpResult.preset.maxAxis;
    const toPx = (x1: number) => padL + (x1 / M) * (w - padL - padR);
    const toPy = (x2: number) => h - padB - (x2 / M) * (h - padT - padB);

    const lineSegment = (a1: number, a2: number, rhs: number): [[number, number], [number, number]] | null => {
      const pts: [number, number][] = [];
      const pushIf = (x: number, y: number) => {
        if (x >= -1e-5 && x <= M + 1e-5 && y >= -1e-5 && y <= M + 1e-5) {
          if (!pts.some((p) => Math.hypot(p[0] - x, p[1] - y) < 1e-4)) pts.push([x, y]);
        }
      };
      if (Math.abs(a2) > 1e-8) {
        pushIf(0, rhs / a2);
        pushIf(M, (rhs - a1 * M) / a2);
      }
      if (Math.abs(a1) > 1e-8) {
        pushIf(rhs / a1, 0);
        pushIf((rhs - a2 * M) / a1, M);
      }
      return pts.length >= 2 ? [pts[0], pts[1]] : null;
    };

    const polyPoints = lpResult.polygon
      .map((v) => `${toPx(v.x1).toFixed(1)},${toPy(v.x2).toFixed(1)}`)
      .join(' ');

    const optIsoLine =
      lpResult.optimal !== null ? lineSegment(lpResult.c1, lpResult.c2, lpResult.optimal.z) : null;

    return { w, h, padL, padR, padT, padB, M, toPx, toPy, lineSegment, polyPoints, optIsoLine };
  }, [lpResult]);

  return (
    <section className="rounded-2xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 sm:p-6 space-y-5 shadow-xs">
      {/* Header + Segmented Lab Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[#647783]/18 dark:border-[#243B4E]">
        <div className="space-y-0.5">
          <div className="text-xs font-semibold text-[#007AFF] dark:text-[#64B5FF] flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span>{t('آزمایشگاه مجازی ۱۴ · بهینه‌سازی مهندسی', 'Virtual Lab 14 · Engineering Optimization')}</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-white">
            {tab === 'gd_contour_lab'
              ? t('خطوط تراز، قیود KKT و مسیر نزول گرادیان', 'Objective Contours, KKT Constraints & Gradient Descent')
              : t('برنامه‌ریزی خطی (LP)، ناحیه شدنی سیمپلکس و قیمت سایه', 'Linear Programming (LP), Simplex Vertices & Shadow Prices')}
          </h3>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/18 dark:border-[#1E3549] overflow-x-auto no-scrollbar max-w-full">
          <button
 type="button"
 onClick={() => setTab('gd_contour_lab')}
 className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
 tab === 'gd_contour_lab'
 ? 'bg-[#173B59] text-white shadow-xs'
 : 'text-[#647783] dark:text-[#94A8B6] hover:text-[#173B59] dark:hover:text-white'
 }`}
 >
            {uiLang === 'fa' ? 'نزول گرادیان و KKT' : 'Gradient & KKT'}
          </button>
          <button
 type="button"
 onClick={() => setTab('lp_simplex_lab')}
 className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
 tab === 'lp_simplex_lab'
 ? 'bg-[#173B59] text-white shadow-xs'
 : 'text-[#647783] dark:text-[#94A8B6] hover:text-[#173B59] dark:hover:text-white'
 }`}
 >
            {uiLang === 'fa' ? 'برنامه‌ریزی خطی و سیمپلکس' : 'LP & Simplex'}
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* TAB 1: 2D CONTOUR, GRADIENT DESCENT & CONSTRAINED KKT EXPLORER    */}
      {/* ================================================================= */}
      {tab === 'gd_contour_lab' && (
        <div className="space-y-4">
          {/* Problem selector */}
          <div className="flex flex-wrap items-center gap-2">
            {OPTIMIZATION_PROBLEMS.map((p) => (
              <button
 key={p.id}
 type="button"
 onClick={() => handleProblemChange(p.id)}
 className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
 problemId === p.id
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-[#CBD6DF] border-[#647783]/22 dark:border-[#243B4E] hover:border-[#007AFF]/65'
 }`}
 >
                {uiLang === 'fa' ? p.titleFa.split('(')[0].trim() : p.titleEn.split('(')[0].trim()}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Stage: Contour Map + Convergence Curve */}
            <div className="lg:col-span-7 space-y-3">
              <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#0B1722] p-3 overflow-hidden">
                <svg
                  viewBox={`0 0 ${gdPlot.w} ${gdPlot.h}`}
                  className="w-full h-auto select-none"
                  role="img"
                  aria-label="2D Optimization Contour and Gradient Descent Path"
                >
                  {/* Heatmap Contour Bands */}
                  {gdPlot.tiles.map((tile) => (
                    <rect
                      key={tile.key}
                      x={tile.x}
                      y={tile.y}
                      width={gdPlot.cellW + 0.6}
                      height={gdPlot.cellH + 0.6}
                      fill={tile.fill}
                      fillOpacity={tile.opacity}
                    />
                  ))}

                  {/* Plot Frame & Axes */}
                  <rect
                    x={gdPlot.padL}
                    y={gdPlot.padT}
                    width={gdPlot.w - gdPlot.padL - gdPlot.padR}
                    height={gdPlot.h - gdPlot.padT - gdPlot.padB}
                    fill="none"
                    stroke="#6BA0C7"
                    strokeOpacity="0.45"
                    strokeWidth="1"
                  />

                  {/* Axis labels */}
                  <text
                    x={(gdPlot.padL + gdPlot.w - gdPlot.padR) / 2}
                    y={gdPlot.h - 8}
                    textAnchor="middle"
                    fill="#C6D5E1"
                    fontSize="10"
                  >
                    {uiLang === 'fa' ? currentProblem.xLabelFa : currentProblem.xLabelEn}
                  </text>
                  <text
                    x="14"
                    y={(gdPlot.padT + gdPlot.h - gdPlot.padB) / 2}
                    textAnchor="middle"
                    fill="#C6D5E1"
                    fontSize="10"
                    transform={`rotate(-90 14 ${(gdPlot.padT + gdPlot.h - gdPlot.padB) / 2})`}
                  >
                    {uiLang === 'fa' ? currentProblem.yLabelFa : currentProblem.yLabelEn}
                  </text>

                  {/* Linear Constraint Hyperplane */}
                  {enableConstraint && gdPlot.segPts.length === 2 && (
                    <g>
                      <line
                        x1={gdPlot.toPx(gdPlot.segPts[0][0])}
                        y1={gdPlot.toPy(gdPlot.segPts[0][1])}
                        x2={gdPlot.toPx(gdPlot.segPts[1][0])}
                        y2={gdPlot.toPy(gdPlot.segPts[1][1])}
                        stroke="#E05A47"
                        strokeWidth="2.2"
                        strokeDasharray="6 3"
                      />
                      <text
                        x={gdPlot.toPx((gdPlot.segPts[0][0] + gdPlot.segPts[1][0]) * 0.5)}
                        y={gdPlot.toPy((gdPlot.segPts[0][1] + gdPlot.segPts[1][1]) * 0.5) - 6}
                        textAnchor="middle"
                        fill="#FCA5A5"
                        fontSize="9.5"
                        fontWeight="700"
                      >
                        g(x,y) = 0
                      </text>
                    </g>
                  )}

                  {/* Unconstrained true minimum marker */}
                  <circle
                    cx={gdPlot.toPx(currentProblem.unconstrainedOpt[0])}
                    cy={gdPlot.toPy(currentProblem.unconstrainedOpt[1])}
                    r="4.5"
                    fill="none"
                    stroke="#9AC0DC"
                    strokeWidth="1.6"
                  />

                  {/* Gradient Descent Trajectory */}
                  <path d={gdPlot.pathD} fill="none" stroke="#7CC4FF" strokeWidth="2.2" />

                  {/* Intermediate step dots */}
                  {gdResult.steps.map((s, idx) => {
                    if (idx === 0 || idx === gdResult.steps.length - 1 || idx % 3 !== 0) return null;
                    const cx = Math.max(currentProblem.xRange[0], Math.min(currentProblem.xRange[1], s.x));
                    const cy = Math.max(currentProblem.yRange[0], Math.min(currentProblem.yRange[1], s.y));
                    return (
                      <circle
                        key={s.iter}
                        cx={gdPlot.toPx(cx)}
                        cy={gdPlot.toPy(cy)}
                        r="2.3"
                        fill="#64B5FF"
                      />
                    );
                  })}

                  {/* Start Point (x0, y0) */}
                  <circle
                    cx={gdPlot.toPx(gdResult.steps[0].x)}
                    cy={gdPlot.toPy(gdResult.steps[0].y)}
                    r="5"
                    fill="#FFFFFF"
                    stroke="#173B59"
                    strokeWidth="2"
                  />

                  {/* Final Point (x*, y*) */}
                  {!gdResult.diverged && (
                    <circle
                      cx={gdPlot.toPx(
                        Math.max(currentProblem.xRange[0], Math.min(currentProblem.xRange[1], gdResult.finalPoint.x))
                      )}
                      cy={gdPlot.toPy(
                        Math.max(currentProblem.yRange[0], Math.min(currentProblem.yRange[1], gdResult.finalPoint.y))
                      )}
                      r="5.5"
                      fill="#10B981"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                  )}
                </svg>
              </div>

              {/* Objective Convergence History Mini-Plot */}
              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] p-3">
                <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                  <span className="font-semibold text-[#173B59] dark:text-[#CBD6DF] inline-flex items-center gap-1.5">
                    <TrendingDown className="w-3.5 h-3.5 text-[#007AFF]" />
                    <span>{t('منحنی همگرایی تابع هدف f(xₖ)', 'Objective Convergence f(xₖ)')}</span>
                  </span>
                  <span className="font-mono-tabular text-[11px] text-[#647783] dark:text-[#94A8B6]" dir="ltr">
                    k = 0 .. {gdResult.finalPoint.iter}
                  </span>
                </div>
                <svg viewBox={`0 0 ${gdPlot.convW} ${gdPlot.convH}`} className="w-full h-28 select-none">
                  <line x1="34" y1={gdPlot.convH - 22} x2={gdPlot.convW - 10} y2={gdPlot.convH - 22} stroke="#647783" strokeWidth="1" />
                  <line x1="34" y1="14" x2="34" y2={gdPlot.convH - 22} stroke="#647783" strokeWidth="1" />
                  <path d={gdPlot.convPath} fill="none" stroke="#007AFF" strokeWidth="2.2" />
                  <text x="30" y="20" textAnchor="end" fill="#647783" fontSize="8.5">
                    {gdPlot.fMax.toFixed(1)}
                  </text>
                  <text x="30" y={gdPlot.convH - 22} textAnchor="end" fill="#647783" fontSize="8.5">
                    {gdPlot.fMin.toFixed(1)}
                  </text>
                  <text x={gdPlot.convW / 2 + 12} y={gdPlot.convH - 5} textAnchor="middle" fill="#647783" fontSize="8.5">
                    {uiLang === 'fa' ? 'تکرار (Iteration k)' : 'Iteration k'}
                  </text>
                </svg>
              </div>
            </div>

            {/* Right Control & KPI Deck */}
            <div className="lg:col-span-5 space-y-4">
              {/* Sliders */}
              <div className="rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] p-4 space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#173B59] dark:text-white inline-flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#007AFF]" />
                    <span>{t('کنترل پارامترهای الگوریتم', 'Algorithm Controls')}</span>
                  </span>
                  <button
 type="button"
 onClick={() => handleProblemChange(problemId)}
 className="text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline inline-flex items-center gap-1 cursor-pointer"
 >
                    <RotateCcw className="w-3 h-3" />
                    <span>{uiLang === 'fa' ? 'بازنشانی' : 'Reset'}</span>
                  </button>
                </div>

                {/* Step size α */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="opt-alpha" className="text-[#1A242D] dark:text-[#CBD6DF] font-medium">
                      {t('نرخ گام (α)', 'Step Size (α)')}
                    </label>
                    <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#7CC4FF]" dir="ltr">
                      {alpha.toFixed(3)}
                    </span>
                  </div>
                  <input
                    id="opt-alpha"
                    type="range"
                    min={0.01}
                    max={problemId === 'rosenbrock_valley' ? 0.08 : 0.36}
                    step={0.005}
                    value={alpha}
                    onChange={(e) => setAlpha(Number(e.target.value))}
                    className="w-full home-eng-slider"
                  />
                </div>

                {/* Start X0 */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="opt-x0" className="text-[#1A242D] dark:text-[#CBD6DF] font-medium">
                      {t('نقطه شروع x₀', 'Start x₀')}
                    </label>
                    <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#7CC4FF]" dir="ltr">
                      {startX.toFixed(2)}
                    </span>
                  </div>
                  <input
                    id="opt-x0"
                    type="range"
                    min={currentProblem.xRange[0] + 0.1}
                    max={currentProblem.xRange[1] - 0.1}
                    step={0.1}
                    value={startX}
                    onChange={(e) => setStartX(Number(e.target.value))}
                    className="w-full home-eng-slider"
                  />
                </div>

                {/* Start Y0 */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="opt-y0" className="text-[#1A242D] dark:text-[#CBD6DF] font-medium">
                      {t('نقطه شروع y₀', 'Start y₀')}
                    </label>
                    <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#7CC4FF]" dir="ltr">
                      {startY.toFixed(2)}
                    </span>
                  </div>
                  <input
                    id="opt-y0"
                    type="range"
                    min={currentProblem.yRange[0] + 0.1}
                    max={currentProblem.yRange[1] - 0.1}
                    step={0.1}
                    value={startY}
                    onChange={(e) => setStartY(Number(e.target.value))}
                    className="w-full home-eng-slider"
                  />
                </div>

                {/* Max Iterations */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="opt-iter" className="text-[#1A242D] dark:text-[#CBD6DF] font-medium">
                      {t('حداکثر تکرار (N)', 'Max Iterations (N)')}
                    </label>
                    <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#7CC4FF]" dir="ltr">
                      {maxIter}
                    </span>
                  </div>
                  <input
                    id="opt-iter"
                    type="range"
                    min={5}
                    max={60}
                    step={1}
                    value={maxIter}
                    onChange={(e) => setMaxIter(Number(e.target.value))}
                    className="w-full home-eng-slider"
                  />
                </div>

                {/* Toggle Linear Constraint */}
                <label className="flex items-center justify-between gap-2 pt-2 border-t border-[#647783]/18 dark:border-[#243B4E] cursor-pointer text-xs">
                  <span className="font-semibold text-[#173B59] dark:text-white">
                    {t('اعمال قید مهندسی g(x,y) ≤ 0 (گرادیان تصویری / KKT)', 'Enforce Constraint g(x,y) ≤ 0 (Projected / KKT)')}
                  </span>
                  <input
                    type="checkbox"
                    checked={enableConstraint}
                    onChange={(e) => setEnableConstraint(e.target.checked)}
                    className="w-4 h-4 accent-[#173B59] cursor-pointer"
                  />
                </label>
              </div>

              {/* Readout Table */}
              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-2.5 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-[#647783] dark:text-[#94A8B6]">{t('نقطه نهایی (x*, y*)', 'Final Point (x*, y*)')}</div>
                    <div className="font-mono-tabular font-bold text-[#173B59] dark:text-white mt-0.5" dir="ltr">
                      {gdResult.diverged
                        ? 'Diverged'
                        : `(${gdResult.finalPoint.x.toFixed(3)}, ${gdResult.finalPoint.y.toFixed(3)})`}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#647783] dark:text-[#94A8B6]">{t('مقدار تابع هدف f*', 'Objective f*')}</div>
                    <div className="font-mono-tabular font-bold text-[#007AFF] dark:text-[#7CC4FF] mt-0.5" dir="ltr">
                      {gdResult.diverged ? '∞' : gdResult.finalPoint.f.toFixed(4)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#647783] dark:text-[#94A8B6]">{t('نرم گرادیان ||∇f||', 'Gradient Norm ||∇f||')}</div>
                    <div className="font-mono-tabular font-bold text-[#173B59] dark:text-white mt-0.5" dir="ltr">
                      {gdResult.diverged ? '∞' : gdResult.finalPoint.gradNorm.toFixed(4)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#647783] dark:text-[#94A8B6]">{t('ضریب لاگرانژ KKT (μ)', 'KKT Multiplier (μ)')}</div>
                    <div className="font-mono-tabular font-bold text-[#173B59] dark:text-white mt-0.5" dir="ltr">
                      {gdResult.constraintActive ? gdResult.kktMultiplier.toFixed(3) : '0.000 (inactive)'}
                    </div>
                  </div>
                </div>
                <div className="pt-2 border-t border-[#647783]/15 dark:border-[#243B4E] text-[11px] font-medium text-[#173B59] dark:text-[#CBD6DF]">
                  {gdResult.diverged
                    ? t('وضعیت: واگرا شد — نرخ گام α بیش از حد بزرگ است؛ آن را کاهش دهید.', 'Status: Diverged — Step size α is too large; reduce α.')
                    : gdResult.converged
                      ? t(`وضعیت: همگرا شد در تکرار ${gdResult.finalPoint.iter} (شرط توقف برقرار است).`, `Status: Converged in ${gdResult.finalPoint.iter} iterations.`)
                      : t('وضعیت: در حال نزول — برای دقت بیشتر تعداد تکرار N را افزایش دهید.', 'Status: Descending — increase max iterations N for tighter convergence.')}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: 2D LINEAR PROGRAMMING, SIMPLEX VERTICES & SHADOW PRICES    */}
      {/* ================================================================= */}
      {tab === 'lp_simplex_lab' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {LP_PRESETS.map((p) => (
              <button
 key={p.id}
 type="button"
 onClick={() => handleLpPresetChange(p.id)}
 className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
 lpPresetId === p.id
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-[#CBD6DF] border-[#647783]/22 dark:border-[#243B4E] hover:border-[#007AFF]/65'
 }`}
 >
                {uiLang === 'fa' ? p.titleFa : p.titleEn}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LP Polygon SVG Plot */}
            <div className="lg:col-span-7 rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#0B1722] p-3 overflow-hidden">
              <svg
                viewBox={`0 0 ${lpPlot.w} ${lpPlot.h}`}
                className="w-full h-auto select-none"
                role="img"
                aria-label="2D Linear Programming Feasible Region and Simplex Optimal Vertex"
              >
                <defs>
                  <pattern id="lp-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                    <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#6BA0C7" strokeOpacity="0.14" strokeWidth="0.7" />
                  </pattern>
                </defs>
                <rect
                  x={lpPlot.padL}
                  y={lpPlot.padT}
                  width={lpPlot.w - lpPlot.padL - lpPlot.padR}
                  height={lpPlot.h - lpPlot.padT - lpPlot.padB}
                  fill="url(#lp-grid)"
                  stroke="#6BA0C7"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                />

                {/* Feasible Region Polygon */}
                {lpResult.feasible && (
                  <polygon
                    points={lpPlot.polyPoints}
                    fill="#2A6391"
                    fillOpacity="0.42"
                    stroke="#72A8D1"
                    strokeWidth="2"
                  />
                )}

                {/* Constraint Boundary Lines */}
                {lpResult.constraints.map((c, idx) => {
                  const seg = lpPlot.lineSegment(c.a1, c.a2, c.rhs);
                  if (!seg) return null;
                  const colors = ['#64B5FF', '#72A8D1', '#A78BFA'];
                  return (
                    <line
                      key={c.id}
                      x1={lpPlot.toPx(seg[0][0])}
                      y1={lpPlot.toPy(seg[0][1])}
                      x2={lpPlot.toPx(seg[1][0])}
                      y2={lpPlot.toPy(seg[1][1])}
                      stroke={colors[idx % colors.length]}
                      strokeWidth="1.6"
                      strokeDasharray={idx === 0 ? 'none' : '5 3'}
                    />
                  );
                })}

                {/* Iso-Objective Line passing through Optimal Simplex Corner */}
                {lpPlot.optIsoLine && (
                  <line
                    x1={lpPlot.toPx(lpPlot.optIsoLine[0][0])}
                    y1={lpPlot.toPy(lpPlot.optIsoLine[0][1])}
                    x2={lpPlot.toPx(lpPlot.optIsoLine[1][0])}
                    y2={lpPlot.toPy(lpPlot.optIsoLine[1][1])}
                    stroke="#10B981"
                    strokeWidth="2.2"
                    strokeDasharray="6 3"
                  />
                )}

                {/* Feasible Corner Vertices */}
                {lpResult.polygon.map((v, idx) => (
                  <g key={idx}>
                    <circle
                      cx={lpPlot.toPx(v.x1)}
                      cy={lpPlot.toPy(v.x2)}
                      r={v.isOptimal ? 6 : 3.5}
                      fill={v.isOptimal ? '#10B981' : '#64B5FF'}
                      stroke="#FFFFFF"
                      strokeWidth={v.isOptimal ? 2 : 1}
                    />
                    {v.isOptimal && (
                      <text
                        x={Math.min(lpPlot.w - 65, lpPlot.toPx(v.x1) + 9)}
                        y={Math.max(30, lpPlot.toPy(v.x2) - 8)}
                        fill="#6EE7B7"
                        fontSize="10"
                        fontWeight="700"
                      >
                        ({v.x1.toFixed(1)}, {v.x2.toFixed(1)})
                      </text>
                    )}
                  </g>
                ))}

                {/* Axes labels */}
                <text
                  x={(lpPlot.padL + lpPlot.w - lpPlot.padR) / 2}
                  y={lpPlot.h - 8}
                  textAnchor="middle"
                  fill="#C6D5E1"
                  fontSize="10"
                >
                  {uiLang === 'fa' ? currentLpPreset.x1LabelFa : currentLpPreset.x1LabelEn}
                </text>
                <text
                  x="14"
                  y={(lpPlot.padT + lpPlot.h - lpPlot.padB) / 2}
                  textAnchor="middle"
                  fill="#C6D5E1"
                  fontSize="10"
                  transform={`rotate(-90 14 ${(lpPlot.padT + lpPlot.h - lpPlot.padB) / 2})`}
                >
                  {uiLang === 'fa' ? currentLpPreset.x2LabelFa : currentLpPreset.x2LabelEn}
                </text>
              </svg>
            </div>

            {/* LP Controls & Sensitivity Table */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] p-4 space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="lp-c1" className="text-[#1A242D] dark:text-[#CBD6DF] font-medium">
                      {t('ضریب هدف c₁', 'Objective Coefficient c₁')}
                    </label>
                    <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#7CC4FF]" dir="ltr">
                      {c1}
                    </span>
                  </div>
                  <input
                    id="lp-c1"
                    type="range"
                    min={10}
                    max={90}
                    step={5}
                    value={c1}
                    onChange={(e) => setC1(Number(e.target.value))}
                    className="w-full home-eng-slider"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="lp-c2" className="text-[#1A242D] dark:text-[#CBD6DF] font-medium">
                      {t('ضریب هدف c₂', 'Objective Coefficient c₂')}
                    </label>
                    <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#7CC4FF]" dir="ltr">
                      {c2}
                    </span>
                  </div>
                  <input
                    id="lp-c2"
                    type="range"
                    min={10}
                    max={90}
                    step={5}
                    value={c2}
                    onChange={(e) => setC2(Number(e.target.value))}
                    className="w-full home-eng-slider"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="lp-rhs1" className="text-[#1A242D] dark:text-[#CBD6DF] font-medium">
                      {uiLang === 'fa' ? currentLpPreset.constraints[0].labelFa : currentLpPreset.constraints[0].labelEn} (b₁)
                    </label>
                    <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#7CC4FF]" dir="ltr">
                      {rhs1}
                    </span>
                  </div>
                  <input
                    id="lp-rhs1"
                    type="range"
                    min={currentLpPreset.rhs1Min}
                    max={currentLpPreset.rhs1Max}
                    step={1}
                    value={rhs1}
                    onChange={(e) => setRhs1(Number(e.target.value))}
                    className="w-full home-eng-slider"
                  />
                </div>
              </div>

              {/* Optimal Corner Summary & Shadow Prices */}
              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-3 text-xs">
                {lpResult.feasible && lpResult.optimal ? (
                  <>
                    <div className="grid grid-cols-2 gap-3 pb-2.5 border-b border-[#647783]/15 dark:border-[#243B4E]">
                      <div>
                        <div className="text-[#647783] dark:text-[#94A8B6]">{t('رأس بهینه (x₁*, x₂*)', 'Optimal Vertex')}</div>
                        <div className="font-mono-tabular font-bold text-[#173B59] dark:text-white mt-0.5" dir="ltr">
                          ({lpResult.optimal.x1.toFixed(2)}, {lpResult.optimal.x2.toFixed(2)})
                        </div>
                      </div>
                      <div>
                        <div className="text-[#647783] dark:text-[#94A8B6]">
                          {currentLpPreset.sense === 'max' ? t('مقدار بیشینه Z*', 'Max Z*') : t('مقدار کمینه Z*', 'Min Z*')}
                        </div>
                        <div className="font-mono-tabular font-bold text-[#007AFF] dark:text-[#7CC4FF] mt-0.5" dir="ltr">
                          {lpResult.optimal.z.toFixed(1)} {uiLang === 'fa' ? currentLpPreset.unitZFa : currentLpPreset.unitZEn}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="font-bold text-[#173B59] dark:text-white">
                        {t('تحلیل حساسیت و قیمت سایه قیود (Shadow Price):', 'Constraint Slack & Shadow Prices:')}
                      </div>
                      {lpResult.constraintStatuses.map((st) => (
                        <div
                          key={st.id}
                          className="flex items-center justify-between gap-2 py-1 border-b last:border-b-0 border-[#647783]/12 dark:border-[#1E3549]"
                        >
                          <span className="text-[#1A242D] dark:text-[#CBD6DF] truncate">
                            {uiLang === 'fa' ? st.labelFa : st.labelEn}
                          </span>
                          <span className="font-mono-tabular text-[11px] shrink-0" dir="ltr">
                            {st.binding ? (
                              <span className="text-[#007AFF] dark:text-[#7CC4FF] font-bold">
                                {uiLang === 'fa' ? 'فعال' : 'Active'} · λ={st.shadowPrice.toFixed(1)}
                              </span>
                            ) : (
                              <span className="text-[#647783] dark:text-[#94A8B6]">
                                {uiLang === 'fa' ? 'آزاد' : 'Slack'}={st.slack.toFixed(1)}
                              </span>
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="text-rose-700 dark:text-rose-300 font-semibold">
                    {t('ناحیه شدنی تهی است (Infeasible) — مقدار b₁ را تغییر دهید.', 'Feasible region is empty (Infeasible) — adjust b₁.')}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Expandable Mathematical Formulation Drawer + Educational Data Disclaimer */}
      <div className="pt-2 border-t border-[#647783]/15 dark:border-[#243B4E] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#647783] dark:text-[#94A8B6]">
        <span>
          {t(
            'یادآوری آموزشی: پارامترهای این آزمایشگاه «داده آموزشی فرضی» برای درک شهودی بهینه‌سازی مهندسی هستند.',
            'Educational Note: Presets are hypothetical educational data for teaching optimization concepts.'
          )}
        </span>
        <button
 type="button"
 onClick={() => setShowEqs((v) => !v)}
 className="inline-flex items-center gap-1 font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer shrink-0 whitespace-nowrap"
 >
          <Sigma className="w-3.5 h-3.5 text-[#007AFF]" />
          <span>{showEqs ? t('بستن معادلات', 'Hide Equations') : t('مشاهده معادلات حاکم', 'Show Equations')}</span>
        </button>
      </div>

      {showEqs && (
        <div
          dir="ltr"
          className="rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] p-4 space-y-2 text-center overflow-x-auto"
        >
          {tab === 'gd_contour_lab' ? (
            <>
              <TextbookMath expr={currentProblem.objectiveLatex} displayMode size="xs" />
              <TextbookMath expr={currentProblem.constraintLatex} displayMode size="xs" />
              <TextbookMath
                expr="x_{k+1} = \Pi_{\mathcal{F}}\!\left(x_k - \alpha \nabla f(x_k)\right), \qquad \nabla f(x^*) + \mu \nabla g(x^*) = 0,\;\; \mu \ge 0,\;\; \mu g(x^*) = 0"
                displayMode
                size="xs"
              />
            </>
          ) : (
            <TextbookMath
              expr={`${currentLpPreset.sense === 'max' ? '\\max' : '\\min'}\\; Z = ${c1}x_1 + ${c2}x_2 \\quad \\text{s.t. } A\\mathbf{x} \\;(\\le / \\ge)\\; \\mathbf{b},\\; x_1, x_2 \\ge 0, \\quad \\lambda_i = \\dfrac{\\partial Z^*}{\\partial b_i}`}
              displayMode
              size="xs"
            />
          )}
        </div>
      )}
    </section>
  );
};
