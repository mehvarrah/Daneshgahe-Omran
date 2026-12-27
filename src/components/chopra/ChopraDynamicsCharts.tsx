import React, { useRef } from 'react';

export interface PlotSeries {
  name: string;
  color: string;
  x: number[];
  y: number[];
  dashed?: boolean;
  strokeWidth?: number;
  fillArea?: boolean;
}

interface SciLineChartProps {
  title: string;
  xLabel: string;
  yLabel: string;
  series: PlotSeries[];
  height?: number;
  cursorX?: number;
  highlightPoint?: { x: number; y: number; label?: string; color?: string };
  refVerticalX?: { x: number; label: string; color?: string }[];
  refHorizontalY?: { y: number; label: string; color?: string }[];
  onScrubX?: (xVal: number) => void;
  equalAxes?: boolean;
}

export const SciLineChart: React.FC<SciLineChartProps> = ({
  title,
  xLabel,
  yLabel,
  series,
  height = 205,
  cursorX,
  highlightPoint,
  refVerticalX,
  refHorizontalY,
  onScrubX,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const W = 540;
  const H = height;
  const padL = 52;
  const padR = 16;
  const padT = 26;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  let xMin = Infinity;
  let xMax = -Infinity;
  let yMin = Infinity;
  let yMax = -Infinity;

  for (const s of series) {
    for (let i = 0; i < s.x.length; i++) {
      const xv = s.x[i];
      const yv = s.y[i];
      if (!Number.isFinite(xv) || !Number.isFinite(yv)) continue;
      if (xv < xMin) xMin = xv;
      if (xv > xMax) xMax = xv;
      if (yv < yMin) yMin = yv;
      if (yv > yMax) yMax = yv;
    }
  }
  if (!Number.isFinite(xMin) || xMin === xMax) {
    xMin = 0;
    xMax = 1;
  }
  if (!Number.isFinite(yMin) || yMin === yMax) {
    yMin = -1;
    yMax = 1;
  }
  const ySpan = yMax - yMin;
  yMin -= ySpan * 0.08;
  yMax += ySpan * 0.1;

  const sx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const sy = (y: number) => padT + plotH - ((y - yMin) / (yMax - yMin)) * plotH;

  const handlePointer = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!onScrubX || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const frac = Math.max(0, Math.min(1, (px - padL) / plotW));
    onScrubX(xMin + frac * (xMax - xMin));
  };

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => yMin + f * (yMax - yMin));
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => xMin + f * (xMax - xMin));

  const fmt = (v: number) => {
    if (Math.abs(v) >= 1000) return `${(v / 1000).toFixed(1)}k`;
    if (Math.abs(v) >= 100) return v.toFixed(0);
    if (Math.abs(v) >= 10) return v.toFixed(1);
    return v.toFixed(2);
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-[#243B4E] bg-white dark:bg-[#0D1C2A] p-2.5 space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="text-[11px] font-bold text-[#173B59] dark:text-slate-100">{title}</span>
        <div className="flex flex-wrap items-center gap-2.5 text-[10px]">
          {series.map((s) => (
            <span key={s.name} className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
              <span
                className="w-3 h-0.5 inline-block"
                style={{
                  backgroundColor: s.color,
                  borderTop: s.dashed ? `2px dashed ${s.color}` : undefined,
                }}
              />
              <span>{s.name}</span>
            </span>
          ))}
        </div>
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className={`w-full block select-none ${onScrubX ? 'cursor-crosshair' : ''}`}
        style={{ height: `${H}px` }}
        onPointerDown={handlePointer}
        onPointerMove={(e) => {
          if (e.buttons === 1) handlePointer(e);
        }}
      >
        {/* Grid */}
        {yTicks.map((yt, i) => (
          <g key={`yg-${i}`}>
            <line
              x1={padL}
              y1={sy(yt)}
              x2={W - padR}
              y2={sy(yt)}
              className="stroke-slate-200 dark:stroke-slate-800"
              strokeWidth="0.9"
            />
            <text
              x={padL - 6}
              y={sy(yt) + 3}
              textAnchor="end"
              fontSize="9"
              className="fill-slate-500 dark:fill-slate-400 font-mono"
            >
              {fmt(yt)}
            </text>
          </g>
        ))}
        {xTicks.map((xt, i) => (
          <g key={`xg-${i}`}>
            <line
              x1={sx(xt)}
              y1={padT}
              x2={sx(xt)}
              y2={H - padB}
              className="stroke-slate-200/70 dark:stroke-slate-800/70"
              strokeWidth="0.8"
            />
            <text
              x={sx(xt)}
              y={H - padB + 13}
              textAnchor="middle"
              fontSize="9"
              className="fill-slate-500 dark:fill-slate-400 font-mono"
            >
              {fmt(xt)}
            </text>
          </g>
        ))}

        {/* Zero Horizontal Line if inside bounds */}
        {yMin < 0 && yMax > 0 && (
          <line x1={padL} y1={sy(0)} x2={W - padR} y2={sy(0)} className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1" />
        )}

        {/* Reference Lines */}
        {refVerticalX?.map((rv, i) => {
          if (rv.x < xMin || rv.x > xMax) return null;
          const px = sx(rv.x);
          return (
            <g key={`rv-${i}`}>
              <line x1={px} y1={padT} x2={px} y2={H - padB} stroke={rv.color || '#007AFF'} strokeDasharray="4 3" strokeWidth="1.3" />
              <text x={px + 3} y={padT + 10} fontSize="8.5" fontWeight="700" fill={rv.color || '#007AFF'} className="font-mono">
                {rv.label}
              </text>
            </g>
          );
        })}
        {refHorizontalY?.map((rh, i) => {
          if (rh.y < yMin || rh.y > yMax) return null;
          const py = sy(rh.y);
          return (
            <g key={`rh-${i}`}>
              <line x1={padL} y1={py} x2={W - padR} y2={py} stroke={rh.color || '#e11d48'} strokeDasharray="4 3" strokeWidth="1.2" />
              <text x={W - padR - 4} y={py - 4} textAnchor="end" fontSize="8.5" fontWeight="700" fill={rh.color || '#e11d48'} className="font-mono">
                {rh.label}
              </text>
            </g>
          );
        })}

        {/* Data Series */}
        {series.map((s) => {
          const pts: string[] = [];
          const stride = Math.max(1, Math.floor(s.x.length / 420));
          for (let i = 0; i < s.x.length; i += stride) {
            const xv = s.x[i];
            const yv = s.y[i];
            if (!Number.isFinite(xv) || !Number.isFinite(yv)) continue;
            pts.push(`${sx(xv).toFixed(1)},${sy(yv).toFixed(1)}`);
          }
          if (s.x.length > 0 && (s.x.length - 1) % stride !== 0) {
            const last = s.x.length - 1;
            if (Number.isFinite(s.x[last]) && Number.isFinite(s.y[last])) {
              pts.push(`${sx(s.x[last]).toFixed(1)},${sy(s.y[last]).toFixed(1)}`);
            }
          }
          const polyStr = pts.join(' ');
          const baseLineY = yMin < 0 && yMax > 0 ? sy(0) : H - padB;
          return (
            <g key={s.name}>
              {s.fillArea && pts.length > 1 && (
                <polygon
                  points={`${sx(s.x[0]).toFixed(1)},${baseLineY.toFixed(1)} ${polyStr} ${sx(s.x[s.x.length - 1]).toFixed(1)},${baseLineY.toFixed(1)}`}
                  fill={s.color}
                  fillOpacity="0.13"
                />
              )}
              <polyline
                points={polyStr}
                fill="none"
                stroke={s.color}
                strokeWidth={s.strokeWidth ?? 2}
                strokeDasharray={s.dashed ? '5 3' : undefined}
                strokeLinejoin="round"
              />
            </g>
          );
        })}

        {/* Live Time Cursor */}
        {cursorX !== undefined && cursorX >= xMin && cursorX <= xMax && (
          <line
            x1={sx(cursorX)}
            y1={padT}
            x2={sx(cursorX)}
            y2={H - padB}
            stroke="#007AFF"
            strokeWidth="1.8"
          />
        )}

        {/* Highlight Marker */}
        {highlightPoint &&
          highlightPoint.x >= xMin &&
          highlightPoint.x <= xMax &&
          highlightPoint.y >= yMin &&
          highlightPoint.y <= yMax && (
            <g>
              <circle
                cx={sx(highlightPoint.x)}
                cy={sy(highlightPoint.y)}
                r={5.5}
                fill={highlightPoint.color || '#e11d48'}
                stroke="#ffffff"
                strokeWidth="1.8"
              />
              {highlightPoint.label && (
                <text
                  x={Math.min(W - padR - 4, sx(highlightPoint.x) + 8)}
                  y={Math.max(padT + 12, sy(highlightPoint.y) - 7)}
                  fontSize="9.5"
                  fontWeight="700"
                  fill={highlightPoint.color || '#e11d48'}
                  className="font-mono"
                >
                  {highlightPoint.label}
                </text>
              )}
            </g>
          )}

        {/* Axes labels */}
        <text x={padL + plotW / 2} y={H - 4} textAnchor="middle" fontSize="9.5" className="fill-slate-500 dark:fill-slate-400 font-mono">
          {xLabel}
        </text>
        <text
          x={13}
          y={padT + plotH / 2}
          textAnchor="middle"
          fontSize="9.5"
          transform={`rotate(-90, 13, ${padT + plotH / 2})`}
          className="fill-slate-500 dark:fill-slate-400 font-mono"
        >
          {yLabel}
        </text>
      </svg>
    </div>
  );
};

// ============================================================================
// GROUPED BAR COMPARISON CHART (e.g. Modal Mass % or RHA vs CQC vs SRSS)
// ============================================================================

export interface BarGroup {
  label: string;
  values: { name: string; val: number; color: string }[];
}

export const SciBarChart: React.FC<{
  title: string;
  yUnit: string;
  groups: BarGroup[];
  refLineY?: { val: number; label: string; color?: string };
  height?: number;
}> = ({ title, yUnit, groups, refLineY, height = 195 }) => {
  const W = 540;
  const H = height;
  const padL = 48;
  const padR = 14;
  const padT = 24;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  let yMax = refLineY ? refLineY.val * 1.1 : 1;
  for (const g of groups) {
    for (const v of g.values) {
      if (v.val > yMax) yMax = v.val;
    }
  }
  yMax = Math.max(1e-6, yMax * 1.12);
  const sy = (v: number) => padT + plotH - (v / yMax) * plotH;

  const legend = groups[0]?.values ?? [];
  const groupW = plotW / Math.max(1, groups.length);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-[#243B4E] bg-white dark:bg-[#0D1C2A] p-2.5 space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="text-[11px] font-bold text-[#173B59] dark:text-slate-100">{title}</span>
        <div className="flex flex-wrap items-center gap-2.5 text-[10px]">
          {legend.map((l) => (
            <span key={l.name} className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-xs inline-block" style={{ backgroundColor: l.color }} />
              <span>{l.name}</span>
            </span>
          ))}
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full block select-none" style={{ height: `${H}px` }}>
        {[0, 0.25, 0.5, 0.75, 1].map((f, i) => {
          const v = f * yMax;
          return (
            <g key={i}>
              <line x1={padL} y1={sy(v)} x2={W - padR} y2={sy(v)} className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="0.8" />
              <text x={padL - 6} y={sy(v) + 3} textAnchor="end" fontSize="9" className="fill-slate-500 dark:fill-slate-400 font-mono">
                {v >= 100 ? v.toFixed(0) : v.toFixed(1)}
              </text>
            </g>
          );
        })}

        {refLineY && (
          <g>
            <line
              x1={padL}
              y1={sy(refLineY.val)}
              x2={W - padR}
              y2={sy(refLineY.val)}
              stroke={refLineY.color || '#e11d48'}
              strokeDasharray="4 3"
              strokeWidth="1.4"
            />
            <text x={W - padR - 4} y={sy(refLineY.val) - 4} textAnchor="end" fontSize="8.5" fontWeight="700" fill={refLineY.color || '#e11d48'} className="font-mono">
              {refLineY.label}
            </text>
          </g>
        )}

        {groups.map((g, gi) => {
          const xBase = padL + gi * groupW + groupW * 0.14;
          const innerW = groupW * 0.72;
          const bw = innerW / Math.max(1, g.values.length);
          return (
            <g key={g.label}>
              {g.values.map((v, vi) => {
                const bh = Math.max(1, (v.val / yMax) * plotH);
                return (
                  <rect
                    key={v.name}
                    x={xBase + vi * bw + 1}
                    y={padT + plotH - bh}
                    width={Math.max(4, bw - 2)}
                    height={bh}
                    rx={2}
                    fill={v.color}
                  >
                    <title>{`${g.label} · ${v.name}: ${v.val.toFixed(2)} ${yUnit}`}</title>
                  </rect>
                );
              })}
              <text
                x={padL + (gi + 0.5) * groupW}
                y={H - padB + 14}
                textAnchor="middle"
                fontSize="9"
                className="fill-slate-600 dark:fill-slate-300 font-mono"
              >
                {g.label}
              </text>
            </g>
          );
        })}
        <text
          x={13}
          y={padT + plotH / 2}
          textAnchor="middle"
          fontSize="9"
          transform={`rotate(-90, 13, ${padT + plotH / 2})`}
          className="fill-slate-500 dark:fill-slate-400 font-mono"
        >
          {yUnit}
        </text>
      </svg>
    </div>
  );
};
