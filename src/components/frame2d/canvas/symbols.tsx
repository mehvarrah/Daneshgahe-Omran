import React from 'react';
import type { SupportType } from '../../../lib/structural/frame2d_engine';

// Crisp CAD Toolbar Icons (inspired by SW Frame 2D)
export const CadSvgIcon: React.FC<{
  kind:
    | 'node'
    | 'member'
    | 'hinge'
    | 'fixed'
    | 'pin'
    | 'roller'
    | 'point_load'
    | 'udl'
    | 'moment'
    | 'diagram'
    | 'section';
}> = ({ kind }) => {
  switch (kind) {
    case 'node':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="9" cy="11" r="4.5" fill="currentColor" stroke="none" />
          <path d="M14.5 3.5v4M12.5 5.5h4" strokeLinecap="round" />
        </svg>
      );
    case 'member':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2">
          <line x1="4" y1="16" x2="16" y2="4" strokeLinecap="round" />
        </svg>
      );
    case 'hinge':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
          <line x1="3.5" y1="16.5" x2="16.5" y2="3.5" strokeLinecap="round" />
          <circle cx="10" cy="10" r="3" fill="currentColor" fillOpacity="0.2" />
        </svg>
      );
    case 'section':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M5 4h10M10 4v12M5 16h10" strokeLinecap="round" />
        </svg>
      );
    case 'fixed':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d="M10 4v9M4 13h12" strokeLinecap="round" />
          <path
            d="M5.5 13l-1.5 3.5M8.5 13l-1.5 3.5M11.5 13l-1.5 3.5M14.5 13l-1.5 3.5"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'pin':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7">
          <polygon points="10,4 4.5,13.5 15.5,13.5" strokeLinejoin="round" />
          <line x1="3.5" y1="15.5" x2="16.5" y2="15.5" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'roller':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7">
          <circle cx="10" cy="8.5" r="4" />
          <line x1="4" y1="15" x2="16" y2="15" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'point_load':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M15 5L5.5 14.5M5.5 9.5v5h5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'udl':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M3.5 6l13 3v5.5h-13z" />
          <path d="M6.5 7v5M10 8v4M13.5 9v3" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'moment':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M14.5 7.5A5.5 5.5 0 1 0 15 12" strokeLinecap="round" />
          <path d="M12.5 7.5h2.5V5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'diagram':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d="M3 10h14M3 10c2.5-6 5.5-6 7 0s4.5 6 7 0" strokeLinecap="round" />
        </svg>
      );
  }
};

// Compact High-Contrast Label for SVG Load, Reaction & Diagram Numbers
export const SvgBadge: React.FC<{
  x: number;
  y: number;
  text: string;
  textClass: string;
  boxClass?: string;
  anchor?: 'middle' | 'start' | 'end';
  leaderX?: number;
  leaderY?: number;
}> = ({
  x,
  y,
  text,
  textClass,
  boxClass = 'fill-white/95 dark:fill-[#0B1216]/95 stroke-slate-300/85 dark:stroke-slate-700/85',
  anchor = 'middle',
  leaderX,
  leaderY,
}) => {
  const w = Math.max(28, text.length * 7.5 + 12);
  const h = 20;
  const cx = anchor === 'middle' ? x : anchor === 'start' ? x + w / 2 - 3 : x - w / 2 + 3;
  const rx = cx - w / 2;
  const showLeader = leaderX !== undefined && leaderY !== undefined && Math.hypot(cx - leaderX, y - leaderY) > 16;
  return (
    <g className="pointer-events-none">
      {showLeader && (
        <>
          <line
            x1={leaderX}
            y1={leaderY}
            x2={cx}
            y2={y}
            className="stroke-slate-400/75 dark:stroke-slate-500/75"
            strokeWidth="1"
            strokeDasharray="2.5 2"
          />
          <circle
            cx={leaderX}
            cy={leaderY}
            r="2"
            className="fill-slate-400/85 dark:fill-slate-500/85 stroke-none"
          />
        </>
      )}
      <rect x={rx} y={y - h / 2} width={w} height={h} rx={4} className={boxClass} strokeWidth="0.85" />
      <text
        x={cx}
        y={y + 4.4}
        textAnchor="middle"
        direction="ltr"
        stroke="none"
        className={`font-mono-tabular text-[13px] font-semibold [direction:ltr] [unicode-bidi:bidi-override] ${textClass}`}
      >
        {text}
      </text>
    </g>
  );
};

export const SupportGraphic: React.FC<{
  support: SupportType;
  px: number;
  py: number;
  angleDeg: number;
  ghost?: boolean;
}> = ({ support, px, py, angleDeg, ghost = false }) => {
  if (support === 'free') return null;
  const strokeCls = ghost ? 'stroke-amber-500 dark:stroke-amber-400' : 'stroke-slate-600 dark:stroke-slate-300';
  const fillCls = ghost ? 'fill-amber-400/20' : 'fill-slate-200 dark:fill-slate-700';

  return (
    <g
      transform={`rotate(${-angleDeg} ${px} ${py})`}
      className={ghost ? 'opacity-75 pointer-events-none' : undefined}
    >
      {!ghost && <rect x={px - 22} y={py} width={44} height={34} rx={8} fill="transparent" />}
      {support === 'fixed' && (
        <g className={strokeCls}>
          <line x1={px - 12} y1={py + 5} x2={px + 12} y2={py + 5} strokeWidth="2.4" />
          {[-9, -3, 3, 9].map((dx) => (
            <line key={dx} x1={px + dx} y1={py + 5} x2={px + dx - 4} y2={py + 12} strokeWidth="1.4" />
          ))}
        </g>
      )}
      {support === 'pin' && (
        <g className={`${strokeCls} ${fillCls}`}>
          <polygon points={`${px},${py + 2} ${px - 9},${py + 14} ${px + 9},${py + 14}`} strokeWidth="1.6" />
          <line x1={px - 12} y1={py + 14} x2={px + 12} y2={py + 14} strokeWidth="1.8" />
        </g>
      )}
      {(support === 'roller_y' || support === 'roller_x') && (
        <g className={`${strokeCls} ${fillCls}`}>
          <polygon points={`${px},${py + 2} ${px - 8},${py + 12} ${px + 8},${py + 12}`} strokeWidth="1.5" />
          <circle cx={px - 5} cy={py + 15} r="2.2" />
          <circle cx={px + 5} cy={py + 15} r="2.2" />
          <line x1={px - 11} y1={py + 18} x2={px + 11} y2={py + 18} strokeWidth="1.6" />
        </g>
      )}
      {support === 'spring' && (
        <g className="stroke-indigo-600 dark:stroke-indigo-400" fill="none">
          <path
            d={`M ${px},${py + 3} L ${px - 5},${py + 6.5} L ${px + 5},${py + 9.5} L ${px - 5},${py + 12.5} L ${px + 5},${py + 15.5} L ${px},${py + 18}`}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <line x1={px - 10} y1={py + 19} x2={px + 10} y2={py + 19} strokeWidth="1.8" />
        </g>
      )}
    </g>
  );
};

/**
 * Curved directional moment arrow obeying right-hand rule in world axes:
 * val >= 0 -> CCW (+Mz / +M0), val < 0 -> CW (-Mz / -M0).
 */
export const MomentArrowGraphic: React.FC<{
  cx: number;
  cy: number;
  r?: number;
  val: number;
  strokeWidth?: number | string;
  dashed?: boolean;
  strokeOnly?: boolean;
}> = ({ cx, cy, r = 11.5, val, strokeWidth = 2, dashed = false, strokeOnly = false }) => {
  const ccw = val >= 0;
  const k = Math.SQRT1_2 * r;
  const xBR = cx + k;
  const yBR = cy + k;
  const xBL = cx - k;
  const yBL = cy + k;
  // CCW goes from bottom-right over top (sweep=0) to bottom-left; CW goes bottom-left over top (sweep=1) to bottom-right
  const dArc = ccw
    ? `M ${xBR.toFixed(2)},${yBR.toFixed(2)} A ${r} ${r} 0 1 0 ${xBL.toFixed(2)},${yBL.toFixed(2)}`
    : `M ${xBL.toFixed(2)},${yBL.toFixed(2)} A ${r} ${r} 0 1 1 ${xBR.toFixed(2)},${yBR.toFixed(2)}`;
  const tipX = ccw ? xBL + 1.5 : xBR - 1.5;
  const tipY = (ccw ? yBL : yBR) + 1.5;
  // Tangent unit vector at endpoint: CCW at +135° -> (+0.707, +0.707); CW at +45° -> (-0.707, +0.707)
  const tx = ccw ? Math.SQRT1_2 : -Math.SQRT1_2;
  const ty = Math.SQRT1_2;
  const nx = -ty;
  const ny = tx;
  const bx = tipX - tx * 6.2;
  const by = tipY - ty * 6.2;
  const arrowPts = `${tipX.toFixed(2)},${tipY.toFixed(2)} ${(bx + nx * 3.1).toFixed(2)},${(by + ny * 3.1).toFixed(2)} ${(bx - nx * 3.1).toFixed(2)},${(by - ny * 3.1).toFixed(2)}`;
  return (
    <>
      <path
        d={dArc}
        fill="none"
        strokeWidth={strokeWidth}
        strokeDasharray={dashed ? '3 2' : undefined}
        className="pointer-events-none"
      />
      {!strokeOnly && <polygon points={arrowPts} stroke="none" className="fill-current pointer-events-none" />}
    </>
  );
};
