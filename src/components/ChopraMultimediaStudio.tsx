import { ChimneyPlayback } from './chopra/ChimneyPlayback';
import { prefersReducedMotion } from '../platform/motion_preferences';
import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Activity,
  LineChart,
  Image as ImageIcon,
  Play,
  Pause,
  RotateCcw,
  StepForward,
  Compass,
  ZoomIn,
  X,
  SlidersHorizontal,
} from 'lucide-react';
import {
  type RecordMotion,
  type RecordStudio,
  ChartSpec,
  ChopraScenarioId,
  SimParams,
  cantileverModeShape,
  evaluateScenario,
  solveBaseIsolationAndCodes,
  solveElasticInelasticMpa,
  solveHarmonicAndPulse,
  solveMdofAndTorsion,
  solveNonclassical,
  solveSdofFree,
  syntheticGroundAccelG,
} from '../lib/chopra/chopra_sim_engine';
import {
  ChopraMultimediaConfig,
  VisualPlate,
  getChopraMultimediaConfig,
  resolveSimParams,
} from '../data/faculties/fac07/chopra_multimedia_catalog';
const Chopra3DViewport = lazy(() =>
  import('./Chopra3DViewport').then((m) => ({ default: m.Chopra3DViewport }))
);

interface ChopraMultimediaStudioProps {
  recordStudio?: RecordStudio;
  lessonId: string;
  langMode?: 'bi' | 'bilingual' | 'fa' | 'en';
}

type StudioTab = '3d' | '2d' | 'charts' | 'gallery';

/* ============================================================================
 * Interactive Scientific SVG Chart with Live Crosshair Tooltip
 * ========================================================================== */
const InteractiveEngineeringChart: React.FC<{
  chart: ChartSpec;
  isPersian: boolean;
  fitToWidth?: boolean;
}> = ({ chart, isPersian, fitToWidth = false }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [W, setWidth] = useState(560);
  useEffect(() => {
    if (!fitToWidth || !svgRef.current || typeof ResizeObserver === 'undefined') return;
    // Keep tick labels legible by resizing the plot, not scaling down the entire SVG.
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setWidth(Math.min(560, Math.max(220, Math.round(entry.contentRect.width))));
    });
    observer.observe(svgRef.current);
    return () => observer.disconnect();
  }, [fitToWidth]);
  const H = W < 420 ? 222 : 260;
  const padL = fitToWidth ? 58 : 52;
  const padR = 20;
  const padT = 18;
  const padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const { xMin, xMax, yMin, yMax } = useMemo(() => {
    let xMn = Infinity,
      xMx = -Infinity,
      yMn = Infinity,
      yMx = -Infinity;
    for (const s of chart.series) {
      for (const pt of s.points) {
        if (pt.x < xMn) xMn = pt.x;
        if (pt.x > xMx) xMx = pt.x;
        if (pt.y < yMn) yMn = pt.y;
        if (pt.y > yMx) yMx = pt.y;
      }
    }
    if (!Number.isFinite(xMn)) {
      return { xMin: 0, xMax: 1, yMin: 0, yMax: 1 };
    }
    const dx = xMx - xMn || 1;
    const dy = yMx - yMn || 1;
    return {
      xMin: fitToWidth ? xMn : xMn - dx * 0.02,
      xMax: fitToWidth ? xMx : xMx + dx * 0.02,
      yMin: fitToWidth && yMn === 0 ? 0 : yMn - dy * 0.08,
      yMax: yMx + dy * 0.08,
    };
  }, [chart, fitToWidth]);

  const mapX = (x: number) => padL + ((x - xMin) / (xMax - xMin || 1)) * plotW;
  const mapY = (y: number) => padT + plotH - ((y - yMin) / (yMax - yMin || 1)) * plotH;

  const primarySeries = chart.series[0];
  const hoverPt =
    hoverIdx !== null && primarySeries && primarySeries.points[hoverIdx]
      ? primarySeries.points[hoverIdx]
      : null;

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!primarySeries || primarySeries.points.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const relY = ((e.clientY - rect.top) / rect.height) * H;
    let bestI = 0;
    let bestDist = Infinity;
    for (let i = 0; i < primarySeries.points.length; i++) {
      // A loop can have several forces at the same displacement.
      const pt = primarySeries.points[i];
      const d = Math.hypot(mapX(pt.x) - relX, chart.parametric ? mapY(pt.y) - relY : 0);
      if (d < bestDist) {
        bestDist = d;
        bestI = i;
      }
    }
    setHoverIdx(bestI);
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/90 p-3.5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <h5 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
          {isPersian ? chart.titleFa : chart.titleEn}
        </h5>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
          {chart.series.map((s) => (
            <span key={s.id} className="inline-flex items-center gap-1.5">
              <span
                className="inline-block w-3.5 h-0.5"
                style={{
                  backgroundColor: s.color,
                  borderTop: s.dashed ? `2px dashed ${s.color}` : undefined,
                }}
              />
              <span>{isPersian ? s.labelFa : s.labelEn}</span>
            </span>
          ))}
        </div>
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        direction={fitToWidth ? 'ltr' : undefined}
        className={`w-full h-auto select-none cursor-crosshair ${fitToWidth ? '[&_text]:text-xs' : ''}`}
        onPointerDown={fitToWidth ? handleMouseMove : undefined}
        onPointerMove={handleMouseMove}
        onMouseLeave={() => setHoverIdx(null)}
        role="img"
        aria-label={isPersian ? chart.titleFa : chart.titleEn}
      >
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((f) => {
          const gy = padT + f * plotH;
          const valY = yMax - f * (yMax - yMin);
          return (
            <g key={`hy-${f}`}>
              <line
                x1={padL}
                y1={gy}
                x2={W - padR}
                y2={gy}
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeWidth="1"
              />
              <text
                x={padL - 7}
                y={gy + 3.5}
                textAnchor="end"
                className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {Math.abs(valY) < 10 ? valY.toFixed(2) : valY.toFixed(0)}
              </text>
            </g>
          );
        })}

        {(W < 285 ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1]).map((f) => {
          const gx = padL + f * plotW;
          const valX = xMin + f * (xMax - xMin);
          return (
            <g key={`vx-${f}`}>
              <line
                x1={gx}
                y1={padT}
                x2={gx}
                y2={padT + plotH}
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeWidth="1"
              />
              <text
                x={gx}
                y={H - 22}
                textAnchor="middle"
                className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {fitToWidth ? Number(valX.toFixed(2)) : Math.abs(valX) < 10 ? valX.toFixed(2) : valX.toFixed(0)}
              </text>
            </g>
          );
        })}

        {/* Zero reference lines when inside domain */}
        {yMin < 0 && yMax > 0 && (
          <line
            x1={padL}
            y1={mapY(0)}
            x2={W - padR}
            y2={mapY(0)}
            className="stroke-slate-400 dark:stroke-slate-600"
            strokeWidth="1.2"
          />
        )}
        {xMin < 0 && xMax > 0 && (
          <line
            x1={mapX(0)}
            y1={padT}
            x2={mapX(0)}
            y2={padT + plotH}
            className="stroke-slate-400 dark:stroke-slate-600"
            strokeWidth="1.2"
          />
        )}

        {/* Plot Frame */}
        <rect
          x={padL}
          y={padT}
          width={plotW}
          height={plotH}
          fill="none"
          className="stroke-slate-300 dark:stroke-slate-700"
          strokeWidth="1"
        />

        {/* Vertical Operating Marker */}
        {typeof chart.markerX === 'number' &&
          chart.markerX >= xMin &&
          chart.markerX <= xMax && (
            <g>
              <line
                x1={mapX(chart.markerX)}
                y1={padT}
                x2={mapX(chart.markerX)}
                y2={padT + plotH}
                stroke="#007AFF"
                strokeWidth="1.6"
                strokeDasharray="4 3"
              />
              {chart.markerLabel && (
                <text
                  x={Math.min(W - (fitToWidth ? 58 : padR + 4), mapX(chart.markerX) + 5)}
                  y={padT + 13}
                  className="fill-amber-600 dark:fill-amber-400 text-[10px] font-bold"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {chart.markerLabel}
                </text>
              )}
            </g>
          )}

        {/* Data Series Paths */}
        {chart.series.map((s) => {
          const d = s.points
            .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(pt.x).toFixed(1)} ${mapY(pt.y).toFixed(1)}`)
            .join(' ');
          return (
            <path
              key={s.id}
              d={d}
              fill="none"
              stroke={s.color}
              strokeWidth={s.dashed ? 1.8 : 2.3}
              strokeDasharray={s.dashed ? '5 4' : undefined}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}

        {/* Hover Crosshair & Value Readout */}
        {hoverPt && (
          <g>
            <line
              x1={mapX(hoverPt.x)}
              y1={padT}
              x2={mapX(hoverPt.x)}
              y2={padT + plotH}
              className="stroke-slate-400 dark:stroke-slate-500"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
            <circle
              cx={mapX(hoverPt.x)}
              cy={mapY(hoverPt.y)}
              r="4.2"
              fill={primarySeries.color}
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <rect
              x={Math.min(W - 135, Math.max(padL + 4, mapX(hoverPt.x) + 8))}
              y={Math.max(padT + 4, mapY(hoverPt.y) - 24)}
              width="124"
              height="20"
              rx="4"
              className="fill-slate-900/90 dark:fill-slate-100/95"
            />
            <text
              x={Math.min(W - 135, Math.max(padL + 4, mapX(hoverPt.x) + 8)) + 62}
              y={Math.max(padT + 4, mapY(hoverPt.y) - 24) + 13}
              textAnchor="middle"
              className="fill-white dark:fill-slate-900 text-[10px] font-semibold"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {fitToWidth
                ? `${hoverPt.x.toFixed(2)} ${chart.id === 'history' ? 's' : 'm'} · ${hoverPt.y.toFixed(1)} mm`
                : `x=${hoverPt.x.toFixed(2)} · y=${hoverPt.y.toFixed(2)}`}
            </text>
          </g>
        )}

        {/* Axis Titles */}
        <text
          x={padL + plotW / 2}
          y={H - 5}
          textAnchor="middle"
          className="fill-slate-600 dark:fill-slate-300 text-[11px] font-semibold"
        >
          {isPersian ? chart.xLabelFa : chart.xLabelEn}
        </text>
        <text
          x={14}
          y={padT + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 14 ${padT + plotH / 2})`}
          className="fill-slate-600 dark:fill-slate-300 text-[11px] font-semibold"
        >
          {isPersian ? chart.yLabelFa : chart.yLabelEn}
        </text>
      </svg>
    </div>
  );
};

/* ============================================================================
 * High-DPI 2D Live Structural Dynamics Canvas (All 10 Scenarios + Oscilloscope)
 * ========================================================================== */
const Chopra2DLiveCanvas: React.FC<{
  scenarioId: ChopraScenarioId;
  params: SimParams;
  isPlaying: boolean;
  simTimeRef: React.MutableRefObject<number>;
  isPersian: boolean;
  motion?: RecordMotion;
}> = ({ scenarioId, params, isPlaying, simTimeRef, isPersian, motion }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const paramsRef = useRef(params);
  const playRef = useRef(isPlaying);
  const historyRef = useRef<number[]>([]);

  useEffect(() => {
    paramsRef.current = params;
  }, [params]);
  useEffect(() => {
    playRef.current = isPlaying;
  }, [isPlaying]);
  useEffect(() => {
    historyRef.current = [];
  }, [scenarioId, motion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastNow = performance.now();

    const drawSpring = (x1: number, y1: number, x2: number, y2: number, coils: number, color: string) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const px = -uy;
      const py = ux;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      const lead = 12;
      ctx.lineTo(x1 + ux * lead, y1 + uy * lead);
      const span = Math.max(10, len - 2 * lead);
      for (let i = 1; i <= coils; i++) {
        const t = (i - 0.5) / coils;
        const side = i % 2 === 0 ? 1 : -1;
        ctx.lineTo(x1 + ux * (lead + t * span) + px * side * 9, y1 + uy * (lead + t * span) + py * side * 9);
      }
      ctx.lineTo(x2 - ux * lead, y2 - uy * lead);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    };

    const drawArrow = (x1: number, y1: number, x2: number, y2: number, color: string, label?: string) => {
      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 9 * Math.cos(ang - 0.42), y2 - 9 * Math.sin(ang - 0.42));
      ctx.lineTo(x2 - 9 * Math.cos(ang + 0.42), y2 - 9 * Math.sin(ang + 0.42));
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      if (label) {
        ctx.fillStyle = color;
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.fillText(label, (x1 + x2) / 2 + 6, (y1 + y2) / 2 - 6);
      }
    };

    const renderFrame = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      if (playRef.current) {
        simTimeRef.current += dt;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 720;
      const cssH = canvas.clientHeight || 390;
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isDark = document.documentElement.classList.contains('dark');
      const bg = isDark ? '#0f172a' : '#f8fafc';
      const ink = isDark ? '#e2e8f0' : '#1e293b';
      const muted = isDark ? '#475569' : '#cbd5e1';

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, cssW, cssH);

      // Subtle architectural blueprint grid
      ctx.strokeStyle = isDark ? 'rgba(51,65,85,0.4)' : 'rgba(203,213,225,0.55)';
      ctx.lineWidth = 0.8;
      for (let gx = 0; gx < cssW; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, cssH);
        ctx.stroke();
      }
      for (let gy = 0; gy < cssH; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(cssW, gy);
        ctx.stroke();
      }

      const t = simTimeRef.current;
      const p = paramsRef.current;
      const stacked = motion && cssW < 560;
      const leftW = stacked ? cssW : cssW * 0.56;
      const rightX = stacked ? 18 : leftW + 18;
      const rightW = cssW - rightX - 18;
      const groundY = stacked ? 237 : cssH - 58;
      let traceVal = 0;

      // Ground line on left structural canvas
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(24, groundY);
      ctx.lineTo(leftW - 14, groundY);
      ctx.stroke();
      for (let hx = 30; hx < leftW - 22; hx += 14) {
        ctx.beginPath();
        ctx.moveTo(hx, groundY);
        ctx.lineTo(hx - 8, groundY + 10);
        ctx.strokeStyle = muted;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Draw Scenario-Specific 2D Live Structural Diagram
      const cx = leftW * 0.5;
      if (motion) {
        ctx.save();
        ctx.translate(cx, groundY);
        const zoom = Math.min(1, leftW / 344);
        ctx.scale(zoom, zoom);
        ctx.translate(-cx, -groundY);
      }
      if (
        scenarioId === 'sdof_free_eq' ||
        scenarioId === 'sdof_harmonic_pulse' ||
        scenarioId === 'newmark_spectra_inelastic' ||
        scenarioId === 'frequency_domain_fft'
      ) {
        const wn = (2 * Math.PI) / Math.max(0.2, p.Tn);
        let u = 0;
        let yielding = false;
        if (motion) {
          u = 58 * motion.mmAt(t) / motion.scaleMm;
          yielding = motion.isYielding?.(t) ?? false;
        } else if (scenarioId === 'sdof_free_eq') {
          const fr = solveSdofFree(p);
          u = fr.evalAt(t % fr.tMax).u * 6.5;
        } else if (scenarioId === 'sdof_harmonic_pulse') {
          const hm = solveHarmonicAndPulse(p);
          const phi = (hm.currentPhi * Math.PI) / 180;
          u = Math.min(72, 16 * hm.currentRd) * Math.sin(wn * p.beta * t - phi);
        } else if (scenarioId === 'newmark_spectra_inelastic') {
          const tL = t % 9.5;
          const env = tL < 1.2 ? tL / 1.2 : Math.exp(-0.22 * (tL - 1.2));
          u = 70 * p.pga * 2.1 * env * Math.sin(wn * tL - 0.5);
          yielding = p.Ry > 1.2 && Math.abs(u) > 58 / p.Ry;
        } else {
          u = 48 * Math.sin(wn * 0.9 * t) + 18 * Math.sin(wn * 1.9 * t);
        }
        traceVal = u / 72;

        const roofY = groundY - 155;
        const colSpan = 92;

        // Curved deflected columns (cubic Bezier for realistic double curvature)
        [-colSpan, colSpan].forEach((ox) => {
          ctx.beginPath();
          ctx.moveTo(cx + ox, groundY);
          ctx.bezierCurveTo(cx + ox, groundY - 62, cx + ox + u, roofY + 62, cx + ox + u, roofY);
          ctx.strokeStyle = yielding ? '#e11d48' : '#2563eb';
          ctx.lineWidth = 4;
          ctx.stroke();

          if (yielding) {
            [groundY - 4, roofY + 4].forEach((hy, hi) => {
              ctx.beginPath();
              ctx.arc(hi === 0 ? cx + ox : cx + ox + u, hy, 8, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(245, 158, 11, 0.85)';
              ctx.fill();
            });
          }
        });

        if (motion) {
          // A telescoping damper between the same two frame joints as the 3D model.
          ctx.save();
          ctx.translate(cx - colSpan, groundY);
          const span = 2 * colSpan + u;
          ctx.rotate(Math.atan2(roofY - groundY, span));
          ctx.fillStyle = '#158acb';
          ctx.fillRect(0, -5, 96, 10);
          ctx.fillStyle = ink;
          ctx.fillRect(96, -2, Math.hypot(span, groundY - roofY) - 96, 4);
          ctx.restore();
        } else {
          // Horizontal spring & viscous damper inside portal
          drawSpring(cx - colSpan + 4, roofY + 55, cx + u - 10, roofY + 55, 8, '#10b981');

          // Dashpot symbol
          ctx.strokeStyle = '#0ea5e9';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(cx - colSpan + 4, roofY + 105);
          ctx.lineTo(cx - 12, roofY + 105);
          ctx.stroke();
          ctx.strokeRect(cx - 12, roofY + 95, 28, 20);
          ctx.beginPath();
          ctx.moveTo(cx + u, roofY + 99);
          ctx.lineTo(cx + u, roofY + 111);
          ctx.moveTo(cx + u, roofY + 105);
          ctx.lineTo(cx + colSpan + u - 4, roofY + 105);
          ctx.stroke();
        }

        // Rigid Roof Mass Beam
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(cx - colSpan - 16 + u, roofY - 18, colSpan * 2 + 32, 22);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(motion ? "m" : `m (u = ${(u / 8).toFixed(1)} cm)`, cx + u, roofY - 3);
        ctx.textAlign = 'start';

        // Restoring & inertial force arrows
        if (Math.abs(u) > 6) {
          drawArrow(cx + u, roofY - 32, cx + u - Math.sign(u) * Math.min(58, Math.abs(u)), roofY - 32, '#007AFF', 'fS');
        }
      } else if (scenarioId === 'continuous_fem_tower') {
        const mode = Math.max(1, Math.min(3, Math.round(p.beamMode)));
        const shapeAt = motion?.shapeAt ?? ((xi: number) => cantileverModeShape(mode, xi));
        const osc = motion ? motion.mmAt(t) / motion.scaleMm : Math.sin((mode === 1 ? 2.4 : mode === 2 ? 4.2 : 5.8) * t);
        const towerH = motion ? Math.min(240, groundY - 58) : 240;

        // Dashed undeformed reference centerline
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = muted;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx, groundY);
        ctx.lineTo(cx, groundY - towerH);
        ctx.stroke();
        ctx.setLineDash([]);

        // Continuous deformed curve
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const xi = i / 40;
          const dx = shapeAt(xi) * 78 * osc;
          const py = groundY - xi * towerH;
          if (i === 0) ctx.moveTo(cx + dx, py);
          else ctx.lineTo(cx + dx, py);
        }
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 5;
        ctx.stroke();

        // FEM element nodes highlighted in emerald
        const ne = Math.max(1, Math.min(8, Math.round(p.femElements)));
        for (let k = 1; k <= ne; k++) {
          const xi = k / ne;
          const dx = shapeAt(xi) * 78 * osc;
          const py = groundY - xi * towerH;
          ctx.beginPath();
          ctx.arc(cx + dx, py, 6, 0, Math.PI * 2);
          ctx.fillStyle = '#10b981';
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        traceVal = osc;
      } else if (scenarioId === 'base_isolation_3d') {
        const iso = solveBaseIsolationAndCodes(p);
        const wG = (2 * Math.PI) / Math.max(0.35, p.Tn * 0.9);
        const ug = 24 * Math.sin(wG * t);
        const drawMiniBuilding = (baseX: number, isolated: boolean) => {
          const wB = 64;
          const stH = 44;
          const uBase = isolated ? -0.58 * ug + 12 * Math.sin(((2 * Math.PI) / p.Tb) * t) : 0;
          const driftAmp = isolated ? Math.max(4, 38 * (1 - iso.shearReductionPct / 100)) : 46;
          const topU = driftAmp * Math.sin(wG * t - (isolated ? 0.4 : 0.95));

          // Bearings if isolated
          const baseY = isolated ? groundY - 22 : groundY;
          if (isolated) {
            [-wB / 2 + 8, wB / 2 - 8].forEach((ox) => {
              ctx.strokeStyle = '#10b981';
              ctx.lineWidth = 5;
              ctx.beginPath();
              ctx.moveTo(baseX + ug + ox, groundY);
              ctx.lineTo(baseX + ug + uBase + ox, baseY);
              ctx.stroke();
            });
          }

          let prevX = baseX + ug + uBase;
          let prevY = baseY;
          for (let f = 1; f <= 4; f++) {
            const curX = baseX + ug + uBase + topU * (f / 4);
            const curY = baseY - f * stH;
            ctx.strokeStyle = isolated ? '#10b981' : '#007AFF';
            ctx.lineWidth = 2.6;
            [-wB / 2, wB / 2].forEach((ox) => {
              ctx.beginPath();
              ctx.moveTo(prevX + ox, prevY);
              ctx.lineTo(curX + ox, curY);
              ctx.stroke();
            });
            ctx.fillStyle = isolated ? '#059669' : '#007AFF';
            ctx.fillRect(curX - wB / 2 - 4, curY - 6, wB + 8, 8);
            prevX = curX;
            prevY = curY;
          }
          ctx.fillStyle = ink;
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(
            isolated ? (isPersian ? 'جداسازی‌شده (LRB)' : 'Base-Isolated') : isPersian ? 'پایه‌ثابت (Fixed)' : 'Fixed-Base',
            baseX,
            groundY + 28,
          );
          ctx.textAlign = 'start';
        };
        drawMiniBuilding(leftW * 0.28, false);
        drawMiniBuilding(leftW * 0.72, true);
        traceVal = Math.sin(wG * t);
      } else {
        // Multistory MDOF / Nonclassical / MPA 2D Schematic
        const nF = scenarioId === 'nonclassical_state_space' ? 2 : scenarioId === 'elastic_inelastic_mpa' ? 5 : 3;
        const stH = 220 / nF;
        const mdof = solveMdofAndTorsion(p);
        const mpa = solveElasticInelasticMpa(p);
        const nc = solveNonclassical(p);

        const displacements: number[] = [];
        const hinges: number[] = [];
        for (let f = 0; f < nF; f++) {
          if (scenarioId === 'nonclassical_state_space') {
            const lag = f === 1 ? (nc.phaseLagDeg * Math.PI) / 180 : 0;
            displacements.push((f === 0 ? 42 : 66) * Math.sin(nc.w1 * 0.8 * t - lag));
            hinges.push(0);
          } else if (scenarioId === 'elastic_inelastic_mpa') {
            const osc = Math.sin(((2 * Math.PI) / Math.max(0.5, p.Tn)) * t * 0.6);
            const prev = f === 0 ? 0 : displacements[f - 1];
            displacements.push(prev + mpa.storyDrifts[f] * 11 * osc);
            hinges.push(mpa.hingeLevels[f]);
          } else {
            const mi = Math.max(0, Math.min(2, Math.round(p.modeIdx) - 1));
            displacements.push(mdof.modes[mi][f] * 64 * Math.sin(mdof.omegas[mi] * 0.6 * t));
            hinges.push(0);
          }
        }
        traceVal = (displacements[nF - 1] || 0) / 70;

        // Draw undeformed dashed frame
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = muted;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(cx - 58, groundY - nF * stH, 116, nF * stH);
        ctx.setLineDash([]);

        let prevU = 0;
        for (let f = 0; f < nF; f++) {
          const curU = displacements[f];
          const yBot = groundY - f * stH;
          const yTop = groundY - (f + 1) * stH;
          [-58, 58].forEach((ox) => {
            ctx.beginPath();
            ctx.moveTo(cx + ox + prevU, yBot);
            ctx.lineTo(cx + ox + curU, yTop);
            ctx.strokeStyle = '#2563eb';
            ctx.lineWidth = 3.2;
            ctx.stroke();

            if (hinges[f] > 0.05) {
              ctx.beginPath();
              ctx.arc(cx + ox + curU, yTop + 4, 6 + hinges[f] * 3, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(245,158,11,0.9)';
              ctx.fill();
            }
          });

          // Localized Story-1 damper for Ch. 14
          if (scenarioId === 'nonclassical_state_space' && f === 0 && p.damperStory1 > 0.01) {
            ctx.strokeStyle = '#10b981';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(cx - 54, yBot);
            ctx.lineTo(cx + 54 + curU, yTop);
            ctx.stroke();
          }

          ctx.fillStyle = f === nF - 1 ? '#2563eb' : '#475569';
          ctx.fillRect(cx - 64 + curU, yTop - 6, 128, 10);
          prevU = curU;
        }
      }

      if (motion) {
        ctx.restore();
        ctx.textAlign = 'center';
        ctx.fillStyle = ink;
        ctx.font = 'bold 13px system-ui, sans-serif';
        ctx.fillText(`u = ${motion.mmAt(t).toFixed(1)} mm`, cx, 32);
        ctx.textAlign = 'left';
        ctx.direction = 'ltr';
      }
      // Live synchronized oscilloscope strip on right panel
      if (motion) {
        const elapsed = t % motion.duration;
        for (let i = 0; i < 150; i++) {
          historyRef.current[i] = motion.mmAt(Math.max(0, elapsed - (149 - i) / 50)) / motion.scaleMm;
        }
      } else if (playRef.current || historyRef.current.length === 0) {
        historyRef.current.push(Math.max(-1.2, Math.min(1.2, traceVal)));
        if (historyRef.current.length > 150) historyRef.current.shift();
      }

      const oscTop = stacked ? groundY + 45 : 44;
      const oscH = stacked ? cssH - oscTop - 34 : cssH - 102;
      ctx.fillStyle = isDark ? '#1e293b' : '#ffffff';
      ctx.strokeStyle = isDark ? '#334155' : '#cbd5e1';
      ctx.lineWidth = 1.2;
      ctx.fillRect(rightX, oscTop, rightW, oscH);
      ctx.strokeRect(rightX, oscTop, rightW, oscH);

      // Center zero line
      const oscMid = oscTop + oscH / 2;
      ctx.strokeStyle = muted;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(rightX, oscMid);
      ctx.lineTo(rightX + rightW, oscMid);
      ctx.stroke();
      ctx.setLineDash([]);

      // Oscilloscope trace
      const hist = historyRef.current;
      if (hist.length > 1) {
        ctx.beginPath();
        for (let i = 0; i < hist.length; i++) {
          const px = rightX + (i / 149) * rightW;
          const py = oscMid - hist[i] * (oscH * 0.42);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }

      ctx.fillStyle = ink;
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText(
        motion ? 'u(t) · 3 s' : isPersian ? 'نوسان‌نگار زنده تغییرمکان (Real-Time Trace)' : 'Live Response Oscilloscope u(t)',
        rightX + 8,
        oscTop - 12,
      );
      ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
      ctx.font = '11px monospace';
      ctx.fillText(`t = ${(motion ? t % motion.duration : t).toFixed(2)} s`, rightX + 8, oscTop + oscH + 20);

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [scenarioId, isPersian, simTimeRef, motion]);

  return (
    <div className="w-full h-[380px] sm:h-[430px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};

/* ============================================================================
 * Studio Artwork Plate Card with Error Fallback & Lightbox Trigger
 * ========================================================================== */
const StudioPlateCard: React.FC<{
  plate: VisualPlate;
  isPersian: boolean;
  onZoom: (plate: VisualPlate) => void;
}> = ({ plate, isPersian, onZoom }) => {
  const [imgErr, setImgErr] = useState(false);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-sm flex flex-col">
      <div className="relative aspect-[16/9] bg-slate-100 dark:bg-slate-800 overflow-hidden group">
        {!imgErr ? (
          <img
            src={plate.src}
            alt={isPersian ? plate.altFa : plate.altEn}
            width={1376}
            height={768}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgErr(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-slate-500">
            <ImageIcon className="w-8 h-8 mb-2 opacity-60" />
            <span className="text-xs">{isPersian ? plate.titleFa : plate.titleEn}</span>
          </div>
        )}
        <button
 type="button"
 onClick={() => onZoom(plate)}
 className="absolute bottom-2.5 end-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900/85 hover:bg-slate-900 text-white text-[11px] font-semibold transition-colors"
 >
          <ZoomIn className="w-3.5 h-3.5" />
          <span>{isPersian ? 'بزرگنمایی' : 'Inspect'}</span>
        </button>
      </div>
      <div className="p-4 flex-1 flex flex-col gap-2">
        <h5 className="text-sm font-bold text-slate-900 dark:text-white">
          {isPersian ? plate.titleFa : plate.titleEn}
        </h5>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {isPersian ? plate.captionFa : plate.captionEn}
        </p>
        <ul className="mt-1 space-y-1 border-t border-slate-100 dark:border-slate-800 pt-2">
          {(isPersian ? plate.calloutsFa : plate.calloutsEn).map((note, idx) => (
            <li key={idx} className="text-[11px] text-slate-700 dark:text-slate-300 flex items-start gap-2">
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-sm bg-blue-600/10 text-blue-700 dark:text-blue-400 font-bold text-[10px] shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

/* ============================================================================
 * Main Chopra Interactive Multimedia Studio Component (All 26 Chapters)
 * ========================================================================== */
export const ChopraMultimediaStudio: React.FC<ChopraMultimediaStudioProps> = ({
  lessonId,
  recordStudio,
  langMode = 'bilingual',
}) => {
  const config: ChopraMultimediaConfig | null = useMemo(
    () => getChopraMultimediaConfig(lessonId),
    [lessonId],
  );

  const isPersian = langMode !== 'en';
  const [activeTab, setActiveTab] = useState<StudioTab>('3d');
  const [paramOverrides, setParamOverrides] = useState<Partial<SimParams>>({});
  const [isPlaying, setIsPlaying] = useState(() => !prefersReducedMotion());
  const [lightboxPlate, setLightboxPlate] = useState<VisualPlate | null>(null);
  const simTimeRef = useRef<number>(0);

  // Reset per-chapter state cleanly whenever student navigates to another chapter
  useEffect(() => {
    setParamOverrides({});
    setIsPlaying(!prefersReducedMotion());
    simTimeRef.current = 0;
  }, [lessonId]);

  const simParams = useMemo(
    () => config ? resolveSimParams(config, paramOverrides) : null,
    [config, paramOverrides]
  );
  const result = useMemo(() => {
    if (!config || !simParams) return null;
    if (recordStudio) return recordStudio(simParams);
    return { ...evaluateScenario(config.scenarioId, simParams), motion: undefined };
  }, [config, simParams, recordStudio]);
  if (!config || !simParams || !result) return null;
  const { charts, metrics, motion } = result;

  const handleParamChange = (key: keyof SimParams, val: number) => {
    setParamOverrides((prev) => ({ ...prev, [key]: val }));
  };

  const handleReset = () => {
    setParamOverrides({});
    simTimeRef.current = 0;
    setIsPlaying(!prefersReducedMotion());
  };

  const handleStep = () => {
    setIsPlaying(false);
    simTimeRef.current += 0.12;
  };

  const accentText: Record<string, string> = {
    primary: 'text-blue-700 dark:text-blue-400',
    emerald: 'text-emerald-700 dark:text-emerald-400',
    amber: 'text-amber-700 dark:text-amber-400',
    rose: 'text-rose-700 dark:text-rose-400',
  };

  return (
    <section
      dir={isPersian ? 'rtl' : 'ltr'}
      data-record-studio={motion ? true : undefined}
      className="my-6 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 shadow-sm overflow-hidden"
    >
      {/* Clean Editorial Header — Zero Static Pills, Crisp Typography */}
      <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <div hidden={!!motion} className="text-[11px] font-semibold tracking-wide text-blue-700 dark:text-blue-400">
            {isPersian
              ? `${config.chapterBadgeFa} · آزمایشگاه تعاملی سه‌بعدی، دوبعدی و نمودار زنده`
              : `${config.chapterBadgeEn} · Interactive 3D, 2D & Engineering Chart Studio`}
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
            {isPersian ? config.labTitleFa : config.labTitleEn}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            {isPersian ? config.labSubtitleFa : config.labSubtitleEn}
          </p>
        </div>

        {/* Segmented Mode Switcher */}
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 self-start lg:self-auto"
          role="tablist"
        >
          {(
            [
              { id: '3d', icon: Box, fa: 'سه‌بعدی 3D', en: '3D Model' },
              { id: '2d', icon: Activity, fa: 'انیمیشن 2D', en: '2D Physics' },
              { id: 'charts', icon: LineChart, fa: 'نمودارهای زنده', en: 'Live Charts' },
              { id: 'gallery', icon: ImageIcon, fa: 'تصاویر مهندسی', en: 'Visual Plates' },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
 key={tab.id}
 type="button"
 role="tab"
 aria-selected={active}
 onClick={() => setActiveTab(tab.id)}
 className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-[background-color,color,box-shadow] ${
 active
 ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-sm'
 : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
 }`}
 >
                <Icon className="w-3.5 h-3.5" />
                <span>{isPersian ? tab.fa : tab.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Numeric Readout Strip (tabular-nums) */}
      <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 divide-x divide-x-reverse border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        {metrics.map((m) => (
          <div key={m.id} className="px-4 py-2.5 flex flex-col justify-center">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {isPersian ? m.labelFa : m.labelEn}
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5" style={{ fontVariantNumeric: 'tabular-nums' }}>
              <span className={`text-base sm:text-lg font-extrabold ${accentText[m.accent || 'primary']}`}>
                {m.value}
              </span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{m.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Two-Zone Workspace: Stage (left/main) + Interactive Controls (right/side) */}
      <div className="p-4 sm:p-5 grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Stage Canvas / Charts / Visual Gallery */}
        <div className="xl:col-span-8 space-y-4">
          {activeTab === '3d' && (
            <Suspense
              fallback={
                <div className="h-[360px] rounded-xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                  {isPersian ? 'در حال بارگذاری صحنه سه‌بعدی...' : 'Loading 3D viewport...'}
                </div>
              }
            >
              <Chopra3DViewport
                motion={motion}
                scenarioId={config.scenarioId}
                params={simParams}
                isPlaying={isPlaying}
                simTimeRef={simTimeRef}
                isPersian={isPersian}
              />
            </Suspense>
          )}

          {activeTab === '2d' && (
            <Chopra2DLiveCanvas
              motion={motion}
              scenarioId={config.scenarioId}
              params={simParams}
              isPlaying={isPlaying}
              simTimeRef={simTimeRef}
              isPersian={isPersian}
            />
          )}

          {activeTab === 'charts' && (
            <div className="grid grid-cols-1 gap-4">
              {charts.map((ch) => (
                <InteractiveEngineeringChart fitToWidth={!!motion?.shapeAt} key={ch.id} chart={ch} isPersian={isPersian} />
              ))}
            </div>
          )}

          {activeTab === 'gallery' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <StudioPlateCard plate={config.primaryPlate} isPersian={isPersian} onZoom={setLightboxPlate} />
              <StudioPlateCard plate={config.secondaryPlate} isPersian={isPersian} onZoom={setLightboxPlate} />
            </div>
          )}

          {motion?.shapeAt && charts[0]?.markerX != null && (activeTab === '3d' || activeTab === '2d') && (
            <ChimneyPlayback
              fa={isPersian}
              motion={motion}
              peakTime={charts[0].markerX}
              clock={simTimeRef}
              playing={isPlaying}
              setPlaying={setIsPlaying}
              reset={handleReset}
            />
          )}

          {/* Always show Primary Live Chart right underneath 3D/2D so student sees Cause -> Effect simultaneously! */}
          {(activeTab === '3d' || activeTab === '2d') && charts[0] && (
            <InteractiveEngineeringChart fitToWidth={!!motion?.shapeAt} chart={charts[0]} isPersian={isPersian} />
          )}
        </div>

        {/* Interactive Parameter Controls + Transport + Presets + Guided Student Challenge */}
        <aside className="xl:col-span-4 space-y-4">
          {/* The chimney has its own transport next to the model. */}
          {!motion?.shapeAt && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
 type="button"
 onClick={() => setIsPlaying((v) => !v)}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
 >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? (isPersian ? 'توقف' : 'Pause') : isPersian ? 'پخش' : 'Play'}</span>
              </button>
              <button
 type="button"
 onClick={handleStep}
 title={isPersian ? 'گام زمانی بعدی' : 'Step forward'}
 className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
 >
                <StepForward className="w-3.5 h-3.5" />
                <span>{isPersian ? 'تک‌گام' : 'Step'}</span>
              </button>
            </div>
            <button
 type="button"
 onClick={handleReset}
 className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 text-xs font-semibold transition-colors"
 >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isPersian ? 'بازنشانی' : 'Reset'}</span>
            </button>
          </div>
          )}

          {/* Sliders Panel */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
              <SlidersHorizontal className="w-4 h-4 text-blue-600" />
              <span>{isPersian ? 'پارامترهای فیزیکی زنده' : 'Live Physical Parameters'}</span>
            </div>

            {config.controls.map((ctrl) => {
              const currentVal = Number(simParams[ctrl.key]);
              return (
                <div key={ctrl.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor={`chopra-slider-${lessonId}-${ctrl.key}`}
                      className="font-medium text-slate-700 dark:text-slate-200"
                    >
                      {isPersian ? ctrl.labelFa : ctrl.labelEn}
                    </label>
                    <span
                      className="font-bold text-blue-700 dark:text-blue-400"
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {motion && ctrl.key === 'zeta' ? `${Math.round(currentVal * 100)}%` : currentVal.toFixed(ctrl.step >= 1 ? 0 : motion && ctrl.key === 'pga' ? 5 : 2)}
                      {ctrl.unit ? ` ${ctrl.unit}` : ''}
                    </span>
                  </div>
                  <input
                    id={`chopra-slider-${lessonId}-${ctrl.key}`}
                    type="range"
                    min={ctrl.min}
                    max={ctrl.max}
                    step={ctrl.step}
                    value={currentVal}
                    onChange={(e) => handleParamChange(ctrl.key, parseFloat(e.target.value))}
                    dir={motion ? "ltr" : undefined}
                    className="w-full accent-blue-600 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg"
                  />
                </div>
              );
            })}

            {/* One-Click Chapter Presets */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {isPersian ? 'سناریوهای آماده این فصل:' : 'Chapter Quick Scenarios:'}
              </div>
              <div className="flex flex-col gap-1.5">
                {config.presets.map((preset) => (
                  <button
 key={preset.id}
 type="button"
 onClick={() => setParamOverrides((prev) => ({ ...prev, ...preset.patch }))}
 className="w-full text-start px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-400 hover:bg-blue-50/60 dark:hover:bg-blue-950/40 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
 >
                    {isPersian ? preset.labelFa : preset.labelEn}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Student Exploration Prompt */}
          <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
              <Compass className="w-4 h-4 shrink-0" />
              <span>{isPersian ? 'آزمایش تعاملی دانشجو' : 'Guided Student Experiment'}</span>
            </div>
            <p className="text-xs leading-relaxed text-amber-950 dark:text-amber-100/90">
              {isPersian ? config.challengeFa : config.challengeEn}
            </p>
          </div>

          {/* Mini Preview Card of Primary Visual Artwork (click opens Gallery/Lightbox) */}
          {activeTab !== 'gallery' && (
            <button
 type="button"
 onClick={() => setLightboxPlate(config.primaryPlate)}
 className="w-full text-start rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden hover:border-blue-500 transition-colors group"
 >
              <div className="relative aspect-[16/9] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <img
                  src={config.primaryPlate.src}
                  alt={isPersian ? config.primaryPlate.altFa : config.primaryPlate.altEn}
                  width={1376}
                  height={768}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <span className="absolute bottom-2 end-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900/85 text-white text-[10px] font-semibold">
                  <ZoomIn className="w-3 h-3" />
                  {isPersian ? 'تصویر مهندسی فصل' : 'Inspect Plate'}
                </span>
              </div>
              <div className="px-3 py-2">
                <div className="text-[11px] font-bold text-slate-800 dark:text-slate-100 line-clamp-1">
                  {isPersian ? config.primaryPlate.titleFa : config.primaryPlate.titleEn}
                </div>
              </div>
            </button>
          )}
        </aside>
      </div>

      {/* High-Resolution Lightbox Modal */}
      {lightboxPlate && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4"
          onClick={() => setLightboxPlate(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="max-w-4xl w-full bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                {isPersian ? lightboxPlate.titleFa : lightboxPlate.titleEn}
              </h4>
              <button
 type="button"
 onClick={() => setLightboxPlate(null)}
 className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
 aria-label="Close"
 >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-slate-950 flex items-center justify-center max-h-[65vh] overflow-hidden">
              <img
                src={lightboxPlate.src}
                alt={isPersian ? lightboxPlate.altFa : lightboxPlate.altEn}
                width={1376}
                height={768}
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-auto max-h-[65vh] object-contain"
              />
            </div>
            <div className="p-4 space-y-2">
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                {isPersian ? lightboxPlate.captionFa : lightboxPlate.captionEn}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                {(isPersian ? lightboxPlate.calloutsFa : lightboxPlate.calloutsEn).map((c, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-[11px] text-slate-700 dark:text-slate-200"
                  >
                    <span className="font-bold text-blue-600 dark:text-blue-400 me-1">{idx + 1}.</span>
                    {c}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
