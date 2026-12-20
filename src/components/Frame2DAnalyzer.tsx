import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eraser,
  FilePlus2,
  FileText,
  Hand,
  Keyboard,
  Layers,
  Maximize2,
  Minimize2,
  Minus,
  MousePointerClick,
  Pause,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  RotateCw,
  Scale,
  Scissors,
  Sigma,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { FrameNavigation, FrameViewportTools, useCompactFrame, type FramePage } from './FrameWorkspace';
import type { LangMode } from './ChapterSandbox';
import { RichMathText, TextbookMath } from './TextbookMath';
import { UniversityGlassButton } from './university-glass';
import {
  AnalysisMode,
  FRAME_2D_PRESETS,
  FrameMember,
  FrameModel,
  FrameNode,
  LoadDirection,
  MemberDistLoad,
  MemberMomentLoad,
  MemberPointLoad,
  SECTION_PROFILES,
  SupportType,
  getMemberDistLoads,
  getMemberMomentLoads,
  getMemberPointLoads,
  solveFrame2D,
  syncMemberLegacyLoadFields,
} from '../lib/structural/frame2d_engine';
import { generateFrame2DReportHtml } from '../lib/structural/frame2d_report';
import {
  buildMembersTableCsv,
  buildNodesTableCsv,
  clearAllModelLoads,
  clearFrame2DDraft,
  hasSelfWeightLoads,
  loadFrame2DDraft,
  parseAndValidateFrame2DJson,
  saveFrame2DDraft,
  scaleAllModelLoads,
  serializeStandaloneSvg,
  splitMemberAtRatio,
  toggleSelfWeightOnModel,
} from '../lib/structural/frame2d_utils';
import { Frame2DQuickGeneratorModal, Frame2DShortcutsModal } from './Frame2DQuickGeneratorModal';

type DiagramOverlay = 'none' | 'bmd' | 'sfd' | 'afd' | 'deformed' | 'stress';
type CanvasTool =
  | 'select'
  | 'pan'
  | 'add_node'
  | 'add_frame'
  | 'add_truss'
  | 'hinge_release'
  | 'delete_item'
  | 'sup_pin'
  | 'sup_roller_y'
  | 'sup_roller_x'
  | 'sup_fixed'
  | 'sup_spring'
  | 'sup_free'
  | 'load_fy'
  | 'load_fx'
  | 'load_mz'
  | 'load_w'
  | 'load_p'
  | 'load_m0';

type MenuKey = 'member' | 'support' | 'load' | 'diagram' | null;
type InspectorTab = 'editor' | 'member_diag' | 'nodes_table' | 'members_table' | 'equations';

interface CameraState {
  cx: number;
  cy: number;
  pxPerM: number;
}

type DragInfo =
  | {
      kind: 'pan';
      startClientX: number;
      startClientY: number;
      origCx: number;
      origCy: number;
      moved: boolean;
    }
  | {
      kind: 'node';
      nodeId: string;
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
      moved: boolean;
    }
  | {
      kind: 'member';
      memberId: string;
      startId: string;
      endId: string;
      startClientX: number;
      startClientY: number;
      origStartX: number;
      origStartY: number;
      origEndX: number;
      origEndY: number;
      moved: boolean;
    }
  | {
      kind: 'draw_member';
      memberKind: 'frame' | 'truss';
      startNodeId: string;
      startClientX: number;
      startClientY: number;
      moved: boolean;
    }
  | { kind: 'move_p'; memberId: string; loadId: string; moved: boolean }
  | { kind: 'scale_p'; memberId: string; loadId: string; moved: boolean }
  | { kind: 'move_m0'; memberId: string; loadId: string; moved: boolean }
  | { kind: 'scale_m0'; memberId: string; loadId: string; startClientY: number; origM0: number; moved: boolean }
  | {
      kind: 'scale_w1' | 'scale_w2' | 'scale_w_both';
      memberId: string;
      loadId: string;
      startClientX: number;
      startClientY: number;
      origW1: number;
      origW2: number;
      moved: boolean;
    }
  | {
      kind: 'scale_w_body';
      memberId: string;
      loadId: string;
      startClientX: number;
      startClientY: number;
      origW1: number;
      origW2: number;
      origSr: number;
      origEr: number;
      gestureAxis: 'undecided' | 'along' | 'perp';
      moved: boolean;
    }
  | { kind: 'span_w_start' | 'span_w_end'; memberId: string; loadId: string; moved: boolean }
  | {
      kind: 'scale_node_fy' | 'scale_node_fx' | 'scale_node_mz';
      nodeId: string;
      startClientY: number;
      origVal: number;
      moved: boolean;
    }
  | {
      kind: 'rotate_support';
      nodeId: string;
      moved: boolean;
    }
  | {
      kind: 'move_support';
      sourceNodeId: string;
      support: SupportType;
      supportAngleDeg?: number;
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
      moved: boolean;
    }
  | {
      kind: 'place_load_p';
      memberId: string;
      loadId: string;
      val: number;
      moved: boolean;
    }
  | {
      kind: 'place_load_m0';
      memberId: string;
      loadId: string;
      val: number;
      moved: boolean;
    }
  | {
      kind: 'place_scale_w';
      memberId: string;
      loadId: string;
      startClientX: number;
      startClientY: number;
      origW1: number;
      origW2: number;
      moved: boolean;
    }
  | {
      kind: 'place_scale_node';
      subKind: 'scale_node_fy' | 'scale_node_fx' | 'scale_node_mz';
      nodeId: string;
      startClientX: number;
      startClientY: number;
      origVal: number;
      moved: boolean;
    }
  | {
      kind: 'drop_palette_load';
      loadTool: 'load_p' | 'load_w' | 'load_m0' | 'load_fy' | 'load_fx' | 'load_mz';
      val: number;
      moved: boolean;
      startClientX?: number;
      startClientY?: number;
      fromDropdown?: boolean;
    };

interface Frame2DAnalyzerProps {
  langMode: LangMode;
  compact?: boolean;
}

const drawTools = [
  { id: 'add_frame', icon: 'member', fa: 'عضو قاب (خمشی)', en: 'Frame Element' },
  { id: 'add_truss', icon: 'member', fa: 'عضو خرپا (محوری)', en: 'Truss Element' },
  { id: 'add_node', icon: 'node', fa: 'افزودن گره', en: 'Add Node' },
  { id: 'hinge_release', icon: 'hinge', fa: 'مفصل داخلی (M=0)', en: 'Internal Hinge' },
] as const;

const supportTools = [
  { id: 'sup_pin', icon: 'pin', fa: 'مفصلی (Pin)', en: 'Pin' },
  { id: 'sup_roller_y', icon: 'roller', fa: 'غلتک افقی', en: 'Roller Y' },
  { id: 'sup_roller_x', icon: 'roller', fa: 'غلتک قائم', en: 'Roller X' },
  { id: 'sup_fixed', icon: 'fixed', fa: 'گیردار (Fixed)', en: 'Fixed' },
  { id: 'sup_spring', icon: 'fixed', fa: 'فنر (Spring)', en: 'Spring' },
  { id: 'sup_free', icon: 'node', fa: 'حذف تکیه‌گاه', en: 'Free' },
] as const;

const loadQuickModes = [
  { id: 'load_p', fa: 'متمرکز P', en: 'Point P' },
  { id: 'load_w', fa: 'گسترده w', en: 'Dist w' },
  { id: 'load_m0', fa: 'ممان M₀', en: 'Moment M₀' },
  { id: 'load_fy', fa: 'گره Fy', en: 'Node Fy' },
  { id: 'load_fx', fa: 'گره Fx', en: 'Node Fx' },
  { id: 'load_mz', fa: 'گره Mz', en: 'Node Mz' },
] as const;

const BASE_SVG_W = 860;
const BASE_SVG_H = 540;
const PAD_X = 92;
const PAD_Y = 82;

// Crisp CAD Toolbar Icons (inspired by SW Frame 2D)
const CadSvgIcon: React.FC<{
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
          <path d="M5.5 13l-1.5 3.5M8.5 13l-1.5 3.5M11.5 13l-1.5 3.5M14.5 13l-1.5 3.5" strokeWidth="1.3" strokeLinecap="round" />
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
const SvgBadge: React.FC<{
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
  const showLeader =
    leaderX !== undefined &&
    leaderY !== undefined &&
    Math.hypot(cx - leaderX, y - leaderY) > 16;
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

interface SvgBadgeCandidate {
  id: string;
  text: string;
  textClass: string;
  boxClass?: string;
  prefX: number;
  prefY: number;
  anchorX: number;
  anchorY: number;
  priority: number;
}

interface PlacedSvgBadge extends SvgBadgeCandidate {
  cx: number;
  cy: number;
  w: number;
  h: number;
}

interface ObstacleRect {
  cx: number;
  cy: number;
  w: number;
  h: number;
}

interface SegmentObstacle {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function pointToSegmentDistSq(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const lenSq = vx * vx + vy * vy;
  if (lenSq < 1e-6) {
    const dx = px - x1;
    const dy = py - y1;
    return dx * dx + dy * dy;
  }
  const t = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / lenSq));
  const projX = x1 + t * vx;
  const projY = y1 + t * vy;
  const dx = px - projX;
  const dy = py - projY;
  return dx * dx + dy * dy;
}

function rectOverlapArea(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  pad = 0
): number {
  const ox = Math.min(ax + aw / 2 + pad, bx + bw / 2) - Math.max(ax - aw / 2 - pad, bx - bw / 2);
  if (ox <= 0) return 0;
  const oy = Math.min(ay + ah / 2 + pad, by + bh / 2) - Math.max(ay - ah / 2 - pad, by - bh / 2);
  if (oy <= 0) return 0;
  return ox * oy;
}

function badgeHitsSegment(
  cx: number,
  cy: number,
  w: number,
  h: number,
  seg: SegmentObstacle,
  clearance = 5
): boolean {
  const threshSq = (h / 2 + clearance) * (h / 2 + clearance);
  const sampleFracs = [-0.42, -0.21, 0, 0.21, 0.42];
  for (const f of sampleFracs) {
    if (pointToSegmentDistSq(cx + f * w, cy, seg.x1, seg.y1, seg.x2, seg.y2) < threshSq) {
      return true;
    }
  }
  // Check vertical edge samples in case a near-vertical member crosses horizontally through the box
  const halfW = w / 2 + clearance;
  const halfH = h / 2 + clearance;
  const minX = Math.min(seg.x1, seg.x2);
  const maxX = Math.max(seg.x1, seg.x2);
  const minY = Math.min(seg.y1, seg.y2);
  const maxY = Math.max(seg.y1, seg.y2);
  if (maxX >= cx - halfW && minX <= cx + halfW && maxY >= cy - halfH && minY <= cy + halfH) {
    // Sample along segment for vertical/diagonal members intersecting middle
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      const sx = seg.x1 + (seg.x2 - seg.x1) * t;
      const sy = seg.y1 + (seg.y2 - seg.y1) * t;
      if (Math.abs(sx - cx) < halfW && Math.abs(sy - cy) < halfH) {
        return true;
      }
    }
  }
  return false;
}

function resolveSvgBadgePositions(
  candidates: SvgBadgeCandidate[],
  hardRects: ObstacleRect[],
  hudRects: ObstacleRect[],
  softRects: ObstacleRect[],
  segments: SegmentObstacle[],
  svgW = BASE_SVG_W,
  svgH = BASE_SVG_H
): PlacedSvgBadge[] {
  const sorted = [...candidates].sort((a, b) => b.priority - a.priority);
  const placed: PlacedSvgBadge[] = [];
  const angleOffsets = [
    0,
    Math.PI / 6,
    -Math.PI / 6,
    Math.PI / 3,
    -Math.PI / 3,
    Math.PI / 2,
    -Math.PI / 2,
    (2 * Math.PI) / 3,
    -(2 * Math.PI) / 3,
    (5 * Math.PI) / 6,
    -(5 * Math.PI) / 6,
    Math.PI,
  ];
  const radii = [20, 32, 46, 62, 82, 104];

  for (const cand of sorted) {
    const w = Math.max(28, cand.text.length * 7.5 + 12);
    const h = 20;
    const minCx = w / 2 + 10;
    const maxCx = svgW - w / 2 - 10;
    const minCy = h / 2 + 10;
    const maxCy = svgH - h / 2 - 10;
    const clampX = (x: number) => Math.max(minCx, Math.min(maxCx, x));
    const clampY = (y: number) => Math.max(minCy, Math.min(maxCy, y));

    const dxPref = cand.prefX - cand.anchorX;
    const dyPref = cand.prefY - cand.anchorY;
    const baseAngle = Math.hypot(dxPref, dyPref) > 2 ? Math.atan2(dyPref, dxPref) : -Math.PI / 2;

    const testCoords: [number, number][] = [[clampX(cand.prefX), clampY(cand.prefY)]];
    for (const r of radii) {
      for (const da of angleOffsets) {
        const ang = baseAngle + da;
        testCoords.push([clampX(cand.prefX + Math.cos(ang) * r), clampY(cand.prefY + Math.sin(ang) * r)]);
      }
    }
    for (const r of [28, 44, 64]) {
      for (const da of angleOffsets) {
        const ang = baseAngle + da;
        testCoords.push([clampX(cand.anchorX + Math.cos(ang) * r), clampY(cand.anchorY + Math.sin(ang) * r)]);
      }
    }

    let bestX = testCoords[0][0];
    let bestY = testCoords[0][1];
    let bestScore = Infinity;

    for (let idx = 0; idx < testCoords.length; idx++) {
      const [cx, cy] = testCoords[idx];
      let penalty = 0;

      for (const p of placed) {
        const area = rectOverlapArea(cx, cy, w, h, p.cx, p.cy, p.w, p.h, 5);
        if (area > 0) penalty += 15000 + area * 12;
      }
      for (const hr of hardRects) {
        const area = rectOverlapArea(cx, cy, w, h, hr.cx, hr.cy, hr.w, hr.h, 3);
        if (area > 0) penalty += 4500 + area * 6;
      }
      for (const seg of segments) {
        if (badgeHitsSegment(cx, cy, w, h, seg, 5)) {
          penalty += 2100;
        }
      }
      for (const hud of hudRects) {
        const area = rectOverlapArea(cx, cy, w, h, hud.cx, hud.cy, hud.w, hud.h, 4);
        if (area > 0) penalty += 1400 + area * 3;
      }
      for (const sr of softRects) {
        const area = rectOverlapArea(cx, cy, w, h, sr.cx, sr.cy, sr.w, sr.h, 2);
        if (area > 0) penalty += 380 + area * 2;
      }

      const distPref = Math.hypot(cx - cand.prefX, cy - cand.prefY);
      const distAnchor = Math.hypot(cx - cand.anchorX, cy - cand.anchorY);
      const score = penalty + distPref * 0.38 + distAnchor * 0.1;

      if (score < bestScore) {
        bestScore = score;
        bestX = cx;
        bestY = cy;
        if (idx === 0 && penalty === 0) break;
      }
    }

    placed.push({ ...cand, cx: bestX, cy: bestY, w, h });
  }

  return placed;
}

function cloneModel(m: FrameModel): FrameModel {
  return {
    ...m,
    nodes: m.nodes.map((n) => ({ ...n })),
    members: m.members.map((mem) => ({
      ...mem,
      pointLoads: mem.pointLoads ? mem.pointLoads.map((l) => ({ ...l })) : undefined,
      momentLoads: mem.momentLoads ? mem.momentLoads.map((l) => ({ ...l })) : undefined,
      distLoads: mem.distLoads ? mem.distLoads.map((l) => ({ ...l })) : undefined,
    })),
  };
}

function computeFitCamera(nodes: FrameNode[], svgW = BASE_SVG_W, svgH = BASE_SVG_H): CameraState {
  if (nodes.length === 0) {
    return { cx: 3, cy: 2, pxPerM: svgW > 1050 ? 78 : 68 };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  nodes.forEach((n) => {
    minX = Math.min(minX, n.x);
    maxX = Math.max(maxX, n.x);
    minY = Math.min(minY, n.y);
    maxY = Math.max(maxY, n.y);
  });
  if (!Number.isFinite(minX)) {
    return { cx: 3, cy: 2, pxPerM: 68 };
  }
  const spanX = Math.max(3, maxX - minX);
  const spanY = Math.max(2.6, maxY - minY);
  const availW = Math.max(240, svgW - 2 * PAD_X);
  // Keep the end reactions inside a short landscape canvas.
  const availH = svgH < 280 ? svgH - 60 : Math.max(220, svgH - 2 * PAD_Y);
  const rawPx = Math.min(availW / (spanX * 1.32), availH / (spanY * 1.48));
  const pxPerM = Math.max(1, Math.min(180, rawPx));
  return {
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    pxPerM,
  };
}

function clientToSvgCoords(
  svgEl: SVGSVGElement,
  clientX: number,
  clientY: number,
  svgW = BASE_SVG_W,
  svgH = BASE_SVG_H
): { px: number; py: number; scale: number } {
  const ctm = typeof svgEl.getScreenCTM === 'function' ? svgEl.getScreenCTM() : null;
  if (ctm && Math.abs(ctm.a) > 1e-6 && typeof svgEl.createSVGPoint === 'function') {
    const pt = svgEl.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const local = pt.matrixTransform(ctm.inverse());
    return { px: local.x, py: local.y, scale: ctm.a };
  }
  const rect = svgEl.getBoundingClientRect();
  return {
    px: ((clientX - rect.left) / Math.max(1, rect.width)) * svgW,
    py: ((clientY - rect.top) / Math.max(1, rect.height)) * svgH,
    scale: Math.max(0.1, rect.width / svgW),
  };
}

function loadDirUnitScreen(dir: LoadDirection | undefined, dxPx: number, dyPx: number): [number, number] {
  const len = Math.hypot(dxPx, dyPx) || 1;
  const ux = dxPx / len;
  const uy = dyPx / len;
  if (dir === 'global_x') return [1, 0];
  if (dir === 'local_n') return [-uy, ux];
  return [0, 1];
}

function distLoadVisualHeights(w1: number, w2: number): [number, number] {
  const peakAbs = Math.max(Math.abs(w1), Math.abs(w2));
  if (peakAbs < 1e-6) return [0, 0];
  const peakH = Math.min(58, Math.max(9, Math.pow(peakAbs, 0.85) * 1.12));
  return [(w1 / peakAbs) * peakH, (w2 / peakAbs) * peakH];
}

function getSupportVisualAngle(n: Pick<FrameNode, 'support' | 'supportAngleDeg'>): number {
  if (n.support === 'free') return 0;
  const base = n.support === 'roller_x' ? -90 : 0;
  return base + (n.supportAngleDeg ?? 0);
}

const SupportGraphic: React.FC<{
  support: SupportType;
  px: number;
  py: number;
  angleDeg: number;
  ghost?: boolean;
}> = ({ support, px, py, angleDeg, ghost = false }) => {
  if (support === 'free') return null;
  const strokeCls = ghost
    ? 'stroke-amber-500 dark:stroke-amber-400'
    : 'stroke-slate-600 dark:stroke-slate-300';
  const fillCls = ghost
    ? 'fill-amber-400/20'
    : 'fill-slate-200 dark:fill-slate-700';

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
const MomentArrowGraphic: React.FC<{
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
      {!strokeOnly && (
        <polygon points={arrowPts} stroke="none" className="fill-current pointer-events-none" />
      )}
    </>
  );
};

const BLANK_STARTER_MODEL: FrameModel = {
  id: 'custom_blank',
  titleFa: 'بوم خالی جدید (طراحی از صفر)',
  titleEn: 'Blank Canvas (Build from Zero)',
  descFa:
    'صفحه کاملاً خالی برای طراحی آزاد؛ از نوار ابزار بالا «عضو» یا «گره» را بزنید و مستقیم روی شبکه کلیک یا درگ کنید.',
  descEn:
    'Clean empty workspace: pick Member or Node above and click-drag directly on the grid to build your structure from scratch.',
  nodes: [],
  members: [],
};

/**
 * Controlled numeric input that preserves intermediate drafts ("", "-", "-0.", ".")
 * so users can smoothly type negative and decimal engineering values without snapping to 0.
 */
interface NumericFieldProps {
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  step?: number | string;
  disabled?: boolean;
  className?: string;
}

const NumericField: React.FC<NumericFieldProps> = ({
  value,
  onChange,
  min,
  max,
  step,
  disabled,
  className,
}) => {
  const [draft, setDraft] = useState<string>(() => (Number.isFinite(value) ? String(value) : '0'));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setDraft(Number.isFinite(value) ? String(value) : '0');
    }
  }, [value, focused]);

  const clamp = (n: number) => {
    let out = n;
    if (min !== undefined && out < min) out = min;
    if (max !== undefined && out > max) out = max;
    return out;
  };

  return (
    <input
      type="text"
      inputMode="decimal"
      dir="ltr"
      disabled={disabled}
      value={focused ? draft : Number.isFinite(value) ? String(value) : '0'}
      onFocus={(e) => {
        setFocused(true);
        setDraft(Number.isFinite(value) ? String(value) : '0');
        e.currentTarget.select();
      }}
      onChange={(e) => {
        const raw = e.target.value.replace(/,/g, '.');
        setDraft(raw);
        if (raw === '' || raw === '-' || raw === '.' || raw === '-.') return;
        const parsed = Number(raw);
        if (Number.isFinite(parsed)) {
          onChange(clamp(parsed));
        }
      }}
      onBlur={() => {
        setFocused(false);
        const parsed = Number(draft);
        if (draft.trim() === '' || !Number.isFinite(parsed)) {
          const fallback = clamp(0);
          setDraft(String(fallback));
          if (fallback !== value) onChange(fallback);
        } else {
          const clamped = clamp(parsed);
          setDraft(String(clamped));
          if (clamped !== value) onChange(clamped);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          const inc = typeof step === 'number' ? step : Number(step) || 1;
          e.preventDefault();
          const cur = Number.isFinite(Number(draft)) ? Number(draft) : value;
          const next = clamp(Math.round((cur + (e.key === 'ArrowUp' ? inc : -inc)) * 10000) / 10000);
          setDraft(String(next));
          onChange(next);
        } else if (e.key === 'Enter') {
          e.currentTarget.blur();
        }
      }}
      className={className}
    />
  );
};

export const Frame2DAnalyzer: React.FC<Frame2DAnalyzerProps> = ({
  langMode,
  compact = false,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';

  const [presetId, setPresetId] = useState<string>(FRAME_2D_PRESETS[0].id);
  const [historyState, setHistoryState] = useState<{ items: FrameModel[]; idx: number }>(() => ({
    items: [cloneModel(FRAME_2D_PRESETS[0])],
    idx: 0,
  }));
  const [showGeneratorModal, setShowGeneratorModal] = useState<boolean>(false);
  const [showShortcutsModal, setShowShortcutsModal] = useState<boolean>(false);
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'err' | 'info' } | null>(null);
  const [savedDraft, setSavedDraft] = useState<{ model: FrameModel; presetId: string; savedAt: number } | null>(() =>
    loadFrame2DDraft()
  );
  const hasUserEditedRef = useRef<boolean>(false);
  const toastTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const safeHistIdx = Math.max(0, Math.min(historyState.items.length - 1, historyState.idx));
  const model = historyState.items[safeHistIdx] || historyState.items[0];
  const selfWeightActive = useMemo(() => hasSelfWeightLoads(model), [model]);

  const showToast = (text: string, tone: 'ok' | 'err' | 'info' = 'ok') => {
    setToast({ text, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  const [camera, setCamera] = useState<CameraState>(() => computeFitCamera(FRAME_2D_PRESETS[0].nodes));
  const [snapStep, setSnapStep] = useState<number>(0.5);
  const [activeDiagram, setActiveDiagram] = useState<DiagramOverlay>('bmd');
  const [showLoads, setShowLoads] = useState<boolean>(true);
  const [showReactions, setShowReactions] = useState<boolean>(true);
  const [showValues, setShowValues] = useState<boolean>(true);
  const [tool, setTool] = useState<CanvasTool>('select');
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);
  const [brushVal, setBrushVal] = useState<number>(20);
  const [loadDirBrush, setLoadDirBrush] = useState<'auto' | LoadDirection>('auto');
  const [wEndBrush, setWEndBrush] = useState<number | null>(null);
  const [wSpanRange, setWSpanRange] = useState<[number, number]>([0, 1]);
  const [activeInspector, setInspectorTab] = useState<InspectorTab>('editor');
  const [selectedNodeId, setSelectedNodeId] = useState<string>(FRAME_2D_PRESETS[0].nodes[1]?.id || 'N1');
  const [selectedMemberId, setSelectedMemberId] = useState<string>(FRAME_2D_PRESETS[0].members[1]?.id || 'M1');
  const [selectedLoad, setSelectedLoad] = useState<{
    memberId: string;
    kind: 'w' | 'p' | 'm0';
    loadId: string;
  } | null>(null);
  const [pendingStartNodeId, setPendingStartNodeId] = useState<string | null>(null);
  const [deformScale, setDeformScale] = useState<number>(45);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [animPhase, setAnimPhase] = useState<number>(1);
  const [hoverInfo, setHoverInfo] = useState<{
    wx: number;
    wy: number;
    snapNodeId: string | null;
    memberSnap: { memberId: string; t: number; wx: number; wy: number } | null;
  } | null>(null);
  const [supportDragPreview, setSupportDragPreview] = useState<{
    wx: number;
    wy: number;
    snapNodeId: string | null;
    memberSnap: { memberId: string; t: number; wx: number; wy: number } | null;
    support: SupportType;
    angleDeg: number;
  } | null>(null);
  const [loadDragPreview, setLoadDragPreview] = useState<{
    loadTool: 'load_p' | 'load_w' | 'load_m0' | 'load_fy' | 'load_fx' | 'load_mz';
    val: number;
    clientX: number;
    clientY: number;
    overSvg: boolean;
    wx: number;
    wy: number;
    snapNodeId: string | null;
    memberSnap: { memberId: string; t: number; wx: number; wy: number } | null;
  } | null>(null);
  const [activeDragKind, setActiveDragKind] = useState<DragInfo['kind'] | null>(null);
  const [probeRatio, setProbeRatio] = useState<number>(0.5);
  const narrow = useCompactFrame();
  const fa = uiLang === 'fa';
  const [expanded, setIsExpanded] = useState(false);
  const isExpanded = expanded && !narrow;
  const [page, setPage] = useState<FramePage>('design');
  const inspectorTab = narrow && page === 'edit' ? 'editor'
    : narrow && page === 'results' && activeInspector === 'editor' ? 'member_diag' : activeInspector;
  const [editGroup, setEditGroup] = useState<'node' | 'member' | 'loads'>('node');
  const [layersOpen, setLayersOpen] = useState(false);
  const workspaceRef = useRef<HTMLDivElement>(null);

  function switchPage(next: FramePage) {
    setPage(next);
    if (next === 'edit') {
      setInspectorTab('editor');
      setEditGroup(selectedMemberId && !selectedNodeId ? 'member' : 'node');
    }
    if (next === 'results' && inspectorTab === 'editor') setInspectorTab('member_diag');
    requestAnimationFrame(() => {
      const area = workspaceRef.current;
      if (!area) return;
      if (expanded) area.scrollTop = 0;
      else if (area.getBoundingClientRect().top < 72) area.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  }
  const [showInspectorInFs, setShowInspectorInFs] = useState<boolean>(false);
  const [fsStageSize, setFsStageSize] = useState<{ w: number; h: number }>({ w: 1280, h: 720 });
  const [normalStageSize, setNormalStageSize] = useState<{ w: number; h: number }>({ w: BASE_SVG_W, h: BASE_SVG_H });
  const [toolGroup, setToolGroup] = useState<'select' | 'draw' | 'support' | 'load'>('select');
  const [showMobileLayersBar, setShowMobileLayersBar] = useState<boolean>(false);

  const svgRef = useRef<SVGSVGElement>(null);
  const viewportStageRef = useRef<HTMLDivElement>(null);
  const ribbonRef = useRef<HTMLDivElement>(null);
  const inspectorSectionRef = useRef<HTMLDivElement>(null);
  const dragInfoRef = useRef<DragInfo | null>(null);
  const suppressClickRef = useRef<boolean>(false);
  const uidCounterRef = useRef<number>(100);
  const prevExpandedRef = useRef<boolean>(false);
  const lastViewport = useRef({ w: 0, h: 0 });
  const activePointersRef = useRef<Map<number, { clientX: number; clientY: number; pointerType: string }>>(new Map());
  const pinchRef = useRef<{ dist0: number; midX0: number; midY0: number; cam0: CameraState } | null>(null);
  const lastPointerTypeRef = useRef<string>('mouse');

  const svgW = isExpanded ? fsStageSize.w : normalStageSize.w;
  const svgH = isExpanded ? fsStageSize.h : normalStageSize.h;

  const nextUid = (prefix: string) => {
    uidCounterRef.current += 1;
    return `${prefix}${Date.now().toString(36)}_${uidCounterRef.current}`;
  };

  const nextNodeLabel = (nodes: FrameNode[]) => {
    const used = new Set(nodes.map((n) => n.label));
    for (let cycle = 0; cycle < 10; cycle++) {
      for (let i = 0; i < 26; i++) {
        const candidate = `${String.fromCharCode(65 + i)}${cycle === 0 ? '' : cycle}`;
        if (!used.has(candidate)) return candidate;
      }
    }
    return `N${nodes.length + 1}`;
  };

  const commitModel = (updater: (prev: FrameModel) => FrameModel) => {
    hasUserEditedRef.current = true;
    setSavedDraft(null);
    setHistoryState((prevState) => {
      const clampedIdx = Math.max(0, Math.min(prevState.items.length - 1, prevState.idx));
      const baseModel = prevState.items[clampedIdx] || prevState.items[0];
      const next = updater(cloneModel(baseModel));
      liveRef.current.model = next;
      const trimmed = prevState.items.slice(0, clampedIdx + 1);
      const updated = [...trimmed, next].slice(-40);
      const nextIdx = updated.length - 1;
      liveRef.current.histIdx = nextIdx;
      return { items: updated, idx: nextIdx };
    });
  };

  const replaceCurrentHistoryModel = (updater: (prev: FrameModel) => FrameModel) => {
    hasUserEditedRef.current = true;
    setHistoryState((prevState) => {
      const clampedIdx = Math.max(0, Math.min(prevState.items.length - 1, prevState.idx));
      const baseModel = prevState.items[clampedIdx] || prevState.items[0];
      const next = updater(cloneModel(baseModel));
      liveRef.current.model = next;
      return {
        items: prevState.items.map((h, i) => (i === clampedIdx ? next : h)),
        idx: clampedIdx,
      };
    });
  };

  const handleUndo = () => {
    setHistoryState((prev) => {
      if (prev.idx <= 0) return prev;
      const nextIdx = prev.idx - 1;
      liveRef.current.histIdx = nextIdx;
      liveRef.current.model = prev.items[nextIdx];
      return { ...prev, idx: nextIdx };
    });
  };

  const handleRedo = () => {
    setHistoryState((prev) => {
      if (prev.idx >= prev.items.length - 1) return prev;
      const nextIdx = prev.idx + 1;
      liveRef.current.histIdx = nextIdx;
      liveRef.current.model = prev.items[nextIdx];
      return { ...prev, idx: nextIdx };
    });
  };

  // Debounced auto-save to localStorage whenever user edits the structure
  useEffect(() => {
    if (!hasUserEditedRef.current) return;
    const id = window.setTimeout(() => {
      saveFrame2DDraft(model, presetId);
    }, 800);
    return () => window.clearTimeout(id);
  }, [model, presetId]);

  const liveRef = useRef({
    model,
    histIdx: safeHistIdx,
    camera,
    snapStep,
    tool,
    brushVal,
    loadDirBrush,
    wEndBrush,
    wSpanRange,
    selectedNodeId,
    selectedMemberId,
    selectedLoad,
    pendingStartNodeId,
    svgW: BASE_SVG_W,
    svgH: BASE_SVG_H,
    canUndo: false,
    canRedo: false,
  });

  const canUndo = safeHistIdx > 0;
  const canRedo = safeHistIdx < historyState.items.length - 1;

  liveRef.current = {
    model,
    histIdx: safeHistIdx,
    camera,
    snapStep,
    tool,
    brushVal,
    loadDirBrush,
    wEndBrush,
    wSpanRange,
    selectedNodeId,
    selectedMemberId,
    selectedLoad,
    pendingStartNodeId,
    svgW,
    svgH,
    canUndo,
    canRedo,
  };

  // Measure normal & fullscreen viewport stage so SVG adapts cleanly to phones (1:1 CSS parity) and 100vw x 100vh desktop
  useEffect(() => {
    if (!isExpanded) {
      const overflow = document.body.style.overflow;
      if (expanded) document.body.style.overflow = 'hidden';
      const measureNormal = (forceRefit: boolean) => {
        const el = viewportStageRef.current;
        const rect = el ? el.getBoundingClientRect() : null;
        // A hidden design pane has no usable dimensions. Keep its camera while editing.
        if (!rect?.width) return;
        const cw = Math.round(rect.width);
        const nextW = Math.max(320, cw);
        const shortLandscape = window.innerHeight <= 550 && window.innerWidth >= 700;
        const nextH = expanded
          ? Math.round(Math.max(218, Math.min(window.innerHeight - (shortLandscape ? 174 : 278), nextW * 1.65)))
          : narrow ? Math.min(450, Math.max(318, cw - 14))
          : Math.min(BASE_SVG_H, Math.max(348, window.innerHeight - 430));
        setNormalStageSize((prev) => (prev.w === nextW && prev.h === nextH ? prev : { w: nextW, h: nextH }));
        const previous = lastViewport.current;
        const nodes = liveRef.current.model.nodes;
        if (forceRefit || previous.w !== nextW) {
          setCamera(computeFitCamera(nodes, nextW, nextH));
        } else if (previous.h !== nextH) {
          // Keep manual zoom and pan when browser chrome or the keyboard changes height.
          const fit = computeFitCamera(nodes, previous.w, previous.h);
          setCamera(cam => cam.pxPerM === fit.pxPerM && cam.cx === fit.cx && cam.cy === fit.cy
            ? computeFitCamera(nodes, nextW, nextH) : cam);
        }
        lastViewport.current = { w: nextW, h: nextH };
      };

      const exitingFs = prevExpandedRef.current;
      prevExpandedRef.current = false;
      measureNormal(exitingFs || narrow);

      let ro: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined' && viewportStageRef.current) {
        ro = new ResizeObserver(() => measureNormal(false));
        ro.observe(viewportStageRef.current);
      }
      const onResize = () => measureNormal(false);
      window.addEventListener('resize', onResize);
      return () => {
        if (expanded) document.body.style.overflow = overflow;
        ro?.disconnect();
        window.removeEventListener('resize', onResize);
      };
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const measure = (shouldRefit: boolean) => {
      const el = viewportStageRef.current;
      const rect = el ? el.getBoundingClientRect() : null;
      const w = Math.max(320, Math.round(rect?.width || window.innerWidth || 1280));
      const h = Math.max(360, Math.round(rect?.height || window.innerHeight || 720));
      setFsStageSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
      if (shouldRefit) {
        setCamera(computeFitCamera(liveRef.current.model.nodes, w, h));
      }
    };

    const entering = !prevExpandedRef.current;
    prevExpandedRef.current = true;
    measure(entering);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && viewportStageRef.current) {
      ro = new ResizeObserver(() => measure(false));
      ro.observe(viewportStageRef.current);
    }
    const onResize = () => measure(false);
    window.addEventListener('resize', onResize);

    return () => {
      document.body.style.overflow = prevOverflow;
      ro?.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [isExpanded, expanded, narrow]);

  // Close CAD ribbon dropdowns on outside click / touch
  useEffect(() => {
    const onDocDown = (e: PointerEvent) => {
      if (ribbonRef.current && !ribbonRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('pointerdown', onDocDown);
    return () => document.removeEventListener('pointerdown', onDocDown);
  }, []);

  // Animation loop for Deformed shape
  useEffect(() => {
    if (!isAnimating || activeDiagram !== 'deformed') {
      setAnimPhase(1);
      return;
    }
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setIsAnimating(false);
      setAnimPhase(1);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const s = 0.5 + 0.5 * Math.sin(((now - t0) / 1000) * 3.1);
      setAnimPhase(s);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isAnimating, activeDiagram]);

  const bounds = useMemo(() => {
    const { cx, cy, pxPerM } = camera;
    return {
      cx,
      cy,
      pxPerM,
      toPxX: (wx: number) => svgW / 2 + (wx - cx) * pxPerM,
      toPxY: (wy: number) => svgH / 2 - (wy - cy) * pxPerM,
      toWorldX: (px: number) => cx + (px - svgW / 2) / pxPerM,
      toWorldY: (py: number) => cy - (py - svgH / 2) / pxPerM,
    };
  }, [camera, svgW, svgH]);

  const snapVal = (v: number, step: number) => Math.round(v / step) * step;

  const findMemberSnap = (
    px: number,
    py: number,
    curModel: FrameModel,
    cam: CameraState,
    maxPxDist = 18,
    allowNearEnds = false
  ): { memberId: string; t: number; wx: number; wy: number } | null => {
    const curW = liveRef.current.svgW;
    const curH = liveRef.current.svgH;
    let bestDist = maxPxDist;
    let best: { memberId: string; t: number; wx: number; wy: number } | null = null;
    const minT = allowNearEnds ? -0.15 : 0.04;
    const maxT = allowNearEnds ? 1.15 : 0.96;
    for (const m of curModel.members) {
      const n1 = curModel.nodes.find((n) => n.id === m.startId);
      const n2 = curModel.nodes.find((n) => n.id === m.endId);
      if (!n1 || !n2) continue;
      const x1 = curW / 2 + (n1.x - cam.cx) * cam.pxPerM;
      const y1 = curH / 2 - (n1.y - cam.cy) * cam.pxPerM;
      const x2 = curW / 2 + (n2.x - cam.cx) * cam.pxPerM;
      const y2 = curH / 2 - (n2.y - cam.cy) * cam.pxPerM;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len2 = dx * dx + dy * dy;
      if (len2 < 4) continue;
      const rawT = ((px - x1) * dx + (py - y1) * dy) / len2;
      if (rawT <= minT || rawT >= maxT) continue;
      const clampedRaw = Math.min(1, Math.max(0, rawT));
      const projX = x1 + dx * clampedRaw;
      const projY = y1 + dy * clampedRaw;
      const dist = Math.hypot(px - projX, py - projY);
      if (dist < bestDist) {
        bestDist = dist;
        const tSnap = Math.round(clampedRaw * 20) / 20;
        const clampedT = Math.min(0.95, Math.max(0.05, tSnap));
        best = {
          memberId: m.id,
          t: clampedT,
          wx: Math.round((n1.x + (n2.x - n1.x) * clampedT) * 100) / 100,
          wy: Math.round((n1.y + (n2.y - n1.y) * clampedT) * 100) / 100,
        };
      }
    }
    return best;
  };

  const splitMemberWithSupportNode = (
    prev: FrameModel,
    memberId: string,
    t: number,
    support: SupportType,
    supportAngleDeg?: number
  ): { nextModel: FrameModel; createdNodeId: string } => {
    const orig = prev.members.find((m) => m.id === memberId);
    if (!orig) return { nextModel: prev, createdNodeId: '' };
    const n1 = prev.nodes.find((n) => n.id === orig.startId);
    const n2 = prev.nodes.find((n) => n.id === orig.endId);
    if (!n1 || !n2) return { nextModel: prev, createdNodeId: '' };

    const clampedT = Math.min(0.95, Math.max(0.05, t));
    const nx = Math.round((n1.x + (n2.x - n1.x) * clampedT) * 100) / 100;
    const ny = Math.round((n1.y + (n2.y - n1.y) * clampedT) * 100) / 100;

    const newId = nextUid('N');
    const newLabel = nextNodeLabel(prev.nodes);
    const newNode: FrameNode = {
      id: newId,
      label: newLabel,
      x: nx,
      y: ny,
      support,
      supportAngleDeg,
      fx_kN: 0,
      fy_kN: 0,
      mz_kNm: 0,
    };

    const pts = getMemberPointLoads(orig);
    const moms = getMemberMomentLoads(orig);
    const dists = getMemberDistLoads(orig);

    const ptsA: MemberPointLoad[] = [];
    const ptsB: MemberPointLoad[] = [];
    pts.forEach((p) => {
      if (p.ratio <= clampedT) {
        ptsA.push({ ...p, ratio: Math.min(0.95, Math.max(0.05, Math.round((p.ratio / clampedT) * 100) / 100)) });
      } else {
        ptsB.push({
          ...p,
          ratio: Math.min(0.95, Math.max(0.05, Math.round(((p.ratio - clampedT) / (1 - clampedT)) * 100) / 100)),
        });
      }
    });

    const momsA: MemberMomentLoad[] = [];
    const momsB: MemberMomentLoad[] = [];
    moms.forEach((mm) => {
      if (mm.ratio <= clampedT) {
        momsA.push({ ...mm, ratio: Math.min(0.95, Math.max(0.05, Math.round((mm.ratio / clampedT) * 100) / 100)) });
      } else {
        momsB.push({
          ...mm,
          ratio: Math.min(0.95, Math.max(0.05, Math.round(((mm.ratio - clampedT) / (1 - clampedT)) * 100) / 100)),
        });
      }
    });

    const distsA: MemberDistLoad[] = [];
    const distsB: MemberDistLoad[] = [];
    dists.forEach((d) => {
      const sr = d.startRatio ?? 0;
      const er = d.endRatio ?? 1;
      const w1 = d.w1_kNm;
      const w2 = d.w2_kNm ?? d.w1_kNm;
      const span = Math.max(1e-4, er - sr);
      const evalW = (tPos: number) => Math.round((w1 + (w2 - w1) * ((tPos - sr) / span)) * 100) / 100;

      if (sr < clampedT - 1e-4) {
        const subEnd = Math.min(er, clampedT);
        distsA.push({
          ...d,
          id: `${d.id}_a`,
          w1_kNm: evalW(sr),
          w2_kNm: evalW(subEnd),
          startRatio: Math.round((sr / clampedT) * 100) / 100,
          endRatio: Math.round((subEnd / clampedT) * 100) / 100,
        });
      }
      if (er > clampedT + 1e-4) {
        const subStart = Math.max(sr, clampedT);
        distsB.push({
          ...d,
          id: `${d.id}_b`,
          w1_kNm: evalW(subStart),
          w2_kNm: evalW(er),
          startRatio: Math.round(((subStart - clampedT) / (1 - clampedT)) * 100) / 100,
          endRatio: Math.round(((er - clampedT) / (1 - clampedT)) * 100) / 100,
        });
      }
    });

    const mA: FrameMember = syncMemberLegacyLoadFields({
      ...orig,
      id: `${orig.id}_a_${Date.now().toString().slice(-3)}`,
      label: `${n1.label}${newLabel}`,
      startId: n1.id,
      endId: newId,
      releaseEnd: orig.kind === 'truss',
      pointLoads: ptsA,
      momentLoads: momsA,
      distLoads: distsA,
    });

    const mB: FrameMember = syncMemberLegacyLoadFields({
      ...orig,
      id: `${orig.id}_b_${Date.now().toString().slice(-3)}`,
      label: `${newLabel}${n2.label}`,
      startId: newId,
      endId: n2.id,
      releaseStart: orig.kind === 'truss',
      pointLoads: ptsB,
      momentLoads: momsB,
      distLoads: distsB,
    });

    return {
      createdNodeId: newId,
      nextModel: {
        ...prev,
        nodes: [...prev.nodes, newNode],
        members: prev.members.flatMap((m) => (m.id === memberId ? [mA, mB] : [m])),
      },
    };
  };

  const clientToSvgAndSnap = (clientX: number, clientY: number, overrideTool?: CanvasTool, isTouch?: boolean) => {
    const svgEl = svgRef.current;
    const cam = liveRef.current.camera;
    const step = liveRef.current.snapStep;
    const curModel = liveRef.current.model;
    const effTool = overrideTool ?? liveRef.current.tool;
    const isMemberLoadTool = effTool === 'load_p' || effTool === 'load_w' || effTool === 'load_m0';
    const isNodalLoadTool = effTool === 'load_fy' || effTool === 'load_fx' || effTool === 'load_mz';
    const touchBoost = isTouch ?? lastPointerTypeRef.current === 'touch' ? 1.45 : 1;
    if (!svgEl) {
      return {
        px: 0,
        py: 0,
        wx: 0,
        wy: 0,
        snapNodeId: null as string | null,
        memberSnap: null as { memberId: string; t: number; wx: number; wy: number } | null,
      };
    }
    const curW = liveRef.current.svgW;
    const curH = liveRef.current.svgH;
    const { px, py } = clientToSvgCoords(svgEl, clientX, clientY, curW, curH);
    const rawWx = cam.cx + (px - curW / 2) / cam.pxPerM;
    const rawWy = cam.cy - (py - curH / 2) / cam.pxPerM;

    let snapNodeId: string | null = null;
    let bestDist = (isNodalLoadTool ? 40 : 18) * touchBoost;
    for (const n of curModel.nodes) {
      const nx = curW / 2 + (n.x - cam.cx) * cam.pxPerM;
      const ny = curH / 2 - (n.y - cam.cy) * cam.pxPerM;
      const d = Math.hypot(px - nx, py - ny);
      if (d < bestDist) {
        bestDist = d;
        snapNodeId = n.id;
      }
    }

    const snappedNode = snapNodeId ? curModel.nodes.find((n) => n.id === snapNodeId) : undefined;
    const memberSnap =
      snapNodeId && !isMemberLoadTool
        ? null
        : findMemberSnap(px, py, curModel, cam, (isMemberLoadTool ? 40 : 22) * touchBoost, isMemberLoadTool);
    const wx = isMemberLoadTool && memberSnap
      ? memberSnap.wx
      : snappedNode
      ? snappedNode.x
      : memberSnap
      ? memberSnap.wx
      : snapVal(rawWx, step);
    const wy = isMemberLoadTool && memberSnap
      ? memberSnap.wy
      : snappedNode
      ? snappedNode.y
      : memberSnap
      ? memberSnap.wy
      : snapVal(rawWy, step);
    return { px, py, wx, wy, snapNodeId, memberSnap };
  };

  const applyModelUpdate = (movedFlag: boolean, updater: (prev: FrameModel) => FrameModel) => {
    if (!movedFlag) {
      commitModel(updater);
    } else {
      replaceCurrentHistoryModel(updater);
    }
  };

  const getOrCreateNodeAt = (
    curNodes: FrameNode[],
    wx: number,
    wy: number,
    preferredId: string | null,
    support: SupportType = 'free',
    supportAngleDeg?: number
  ): { node: FrameNode; added: FrameNode | null } => {
    if (preferredId) {
      const ex = curNodes.find((n) => n.id === preferredId);
      if (ex) return { node: ex, added: null };
    }
    const nearExisting = curNodes.find((n) => Math.hypot(n.x - wx, n.y - wy) < 0.08);
    if (nearExisting) return { node: nearExisting, added: null };

    const created: FrameNode = {
      id: nextUid('N'),
      label: nextNodeLabel(curNodes),
      x: wx,
      y: wy,
      support,
      supportAngleDeg,
      fx_kN: 0,
      fy_kN: 0,
      mz_kNm: 0,
    };
    return { node: created, added: created };
  };

  const addMemberBetween = (startId: string, endId: string, memberKind: 'frame' | 'truss', extraNode?: FrameNode) => {
    if (startId === endId) return;
    commitModel((prev) => {
      const nodes = extraNode && !prev.nodes.some((n) => n.id === extraNode.id) ? [...prev.nodes, extraNode] : prev.nodes;
      const n1 = nodes.find((n) => n.id === startId);
      const n2 = nodes.find((n) => n.id === endId);
      if (!n1 || !n2 || Math.hypot(n2.x - n1.x, n2.y - n1.y) < 0.1) return prev;
      const isTruss = memberKind === 'truss';
      const newId = nextUid('M');
      const newMem: FrameMember = {
        id: newId,
        label: `${n1.label}${n2.label}`,
        startId: n1.id,
        endId: n2.id,
        kind: memberKind,
        releaseStart: isTruss,
        releaseEnd: isTruss,
        E_GPa: 200,
        A_cm2: isTruss ? 25 : 39.1,
        I_cm4: isTruss ? 400 : 3890,
        wGrav_kNm: 0,
        wEnd_kNm: 0,
        wDir: 'gravity',
        pGrav_kN: 0,
        pRatio: 0.5,
        m0_kNm: 0,
        mRatio: 0.5,
        h_mm: isTruss ? 150 : 240,
        fy_MPa: 240,
      };
      setSelectedMemberId(newId);
      return { ...prev, nodes, members: [...prev.members, newMem] };
    });
  };

  const resolveMemberLoadDir = (
    m: FrameMember,
    nodes: FrameNode[],
    dirPref: 'auto' | LoadDirection = 'auto'
  ): LoadDirection => {
    if (dirPref !== 'auto') return dirPref;
    const n1 = nodes.find((n) => n.id === m.startId);
    const n2 = nodes.find((n) => n.id === m.endId);
    if (!n1 || !n2) return 'gravity';
    const isNearlyVertical = Math.abs(n2.x - n1.x) < 0.25 * Math.abs(n2.y - n1.y);
    return isNearlyVertical ? 'global_x' : 'gravity';
  };

  const nextFreeLoadRatio = (existingRatios: number[]): number => {
    const candidates = [0.5, 0.33, 0.67, 0.25, 0.75, 0.2, 0.8, 0.4, 0.6];
    for (const c of candidates) {
      if (existingRatios.every((r) => Math.abs(r - c) > 0.08)) return c;
    }
    return 0.5;
  };

  const appendPointLoadToMember = (
    memberId: string,
    ratio: number,
    p_kN: number,
    dirPref: 'auto' | LoadDirection = liveRef.current.loadDirBrush
  ): string => {
    const loadId = nextUid('PL');
    const clampedR = Math.round(Math.min(0.95, Math.max(0.05, ratio)) * 100) / 100;
    commitModel((prev) => ({
      ...prev,
      members: prev.members.map((m) => {
        if (m.id !== memberId) return m;
        const dir = resolveMemberLoadDir(m, prev.nodes, dirPref);
        const existing = getMemberPointLoads(m);
        const nextPts: MemberPointLoad[] = [...existing, { id: loadId, p_kN, ratio: clampedR, dir }];
        return syncMemberLegacyLoadFields({ ...m, pointLoads: nextPts });
      }),
    }));
    return loadId;
  };

  const removeNearestPointLoad = (memberId: string, ratio: number) => {
    commitModel((prev) => ({
      ...prev,
      members: prev.members.map((m) => {
        if (m.id !== memberId) return m;
        const existing = getMemberPointLoads(m);
        if (existing.length === 0) return m;
        let bestIdx = 0;
        let bestDist = Infinity;
        existing.forEach((p, idx) => {
          const d = Math.abs(p.ratio - ratio);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = idx;
          }
        });
        const nextPts = existing.filter((_, idx) => idx !== bestIdx);
        return syncMemberLegacyLoadFields({ ...m, pointLoads: nextPts });
      }),
    }));
  };

  const appendMomentLoadToMember = (memberId: string, ratio: number, m0_kNm: number): string => {
    const loadId = nextUid('ML');
    const clampedR = Math.round(Math.min(0.95, Math.max(0.05, ratio)) * 100) / 100;
    commitModel((prev) => ({
      ...prev,
      members: prev.members.map((m) => {
        if (m.id !== memberId) return m;
        const existing = getMemberMomentLoads(m);
        const nextMoms: MemberMomentLoad[] = [...existing, { id: loadId, m0_kNm, ratio: clampedR }];
        return syncMemberLegacyLoadFields({ ...m, momentLoads: nextMoms });
      }),
    }));
    return loadId;
  };

  const removeNearestMomentLoad = (memberId: string, ratio: number) => {
    commitModel((prev) => ({
      ...prev,
      members: prev.members.map((m) => {
        if (m.id !== memberId) return m;
        const existing = getMemberMomentLoads(m);
        if (existing.length === 0) return m;
        let bestIdx = 0;
        let bestDist = Infinity;
        existing.forEach((mm, idx) => {
          const d = Math.abs(mm.ratio - ratio);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = idx;
          }
        });
        const nextMoms = existing.filter((_, idx) => idx !== bestIdx);
        return syncMemberLegacyLoadFields({ ...m, momentLoads: nextMoms });
      }),
    }));
  };

  const applyDistLoadToMember = (
    memberId: string,
    w1_kNm: number,
    w2_kNm: number,
    startRatio: number,
    endRatio: number,
    dirPref: 'auto' | LoadDirection = liveRef.current.loadDirBrush,
    forceAppend = false
  ): string => {
    const sr = Math.max(0, Math.min(0.95, Math.min(startRatio, endRatio)));
    const er = Math.min(1, Math.max(sr + 0.05, Math.max(startRatio, endRatio)));
    let targetId = nextUid('DL');
    commitModel((prev) => ({
      ...prev,
      members: prev.members.map((m) => {
        if (m.id !== memberId) return m;
        const dir = resolveMemberLoadDir(m, prev.nodes, dirPref);
        const existing = getMemberDistLoads(m);
        const matchIdx = forceAppend
          ? -1
          : existing.findIndex(
              (d) =>
                Math.abs((d.startRatio ?? 0) - sr) < 0.02 &&
                Math.abs((d.endRatio ?? 1) - er) < 0.02 &&
                (d.dir || 'gravity') === dir
            );
        let nextDists: MemberDistLoad[];
        if (matchIdx >= 0) {
          targetId = existing[matchIdx].id;
          nextDists = existing.map((d, idx) =>
            idx === matchIdx ? { ...d, w1_kNm, w2_kNm, startRatio: sr, endRatio: er, dir } : d
          );
        } else {
          nextDists = [...existing, { id: targetId, w1_kNm, w2_kNm, startRatio: sr, endRatio: er, dir }];
        }
        return syncMemberLegacyLoadFields({ ...m, distLoads: nextDists });
      }),
    }));
    return targetId;
  };

  const removeMemberLoadItem = (memberId: string, kind: 'p' | 'm0' | 'w', loadId: string) => {
    setSelectedLoad((prevSel) =>
      prevSel && prevSel.memberId === memberId && prevSel.kind === kind && prevSel.loadId === loadId
        ? null
        : prevSel
    );
    commitModel((prev) => ({
      ...prev,
      members: prev.members.map((m) => {
        if (m.id !== memberId) return m;
        if (kind === 'p') {
          return syncMemberLegacyLoadFields({
            ...m,
            pointLoads: getMemberPointLoads(m).filter((l) => l.id !== loadId),
          });
        }
        if (kind === 'm0') {
          return syncMemberLegacyLoadFields({
            ...m,
            momentLoads: getMemberMomentLoads(m).filter((l) => l.id !== loadId),
          });
        }
        return syncMemberLegacyLoadFields({
          ...m,
          distLoads: getMemberDistLoads(m).filter((l) => l.id !== loadId),
        });
      }),
    }));
  };

  const clearMemberDistLoads = (memberId: string) => {
    setSelectedLoad((prevSel) =>
      prevSel && prevSel.memberId === memberId && prevSel.kind === 'w' ? null : prevSel
    );
    commitModel((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId ? syncMemberLegacyLoadFields({ ...m, distLoads: [] }) : m
      ),
    }));
  };

  // Global Unified Pointer Drag, Two-Finger Pinch-Zoom/Pan, Wheel-to-Cursor Zoom, and Keyboard Shortcuts
  useEffect(() => {
    const svgEl = svgRef.current;

    const handleWheel = (e: WheelEvent) => {
      if (!svgEl) return;
      e.preventDefault();
      const curW = liveRef.current.svgW;
      const curH = liveRef.current.svgH;
      const { px, py } = clientToSvgCoords(svgEl, e.clientX, e.clientY, curW, curH);
      const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
      setCamera((prev) => {
        const nextPx = Math.max(1, Math.min(220, prev.pxPerM * factor));
        const wx = prev.cx + (px - curW / 2) / prev.pxPerM;
        const wy = prev.cy - (py - curH / 2) / prev.pxPerM;
        return {
          cx: wx - (px - curW / 2) / nextPx,
          cy: wy + (py - curH / 2) / nextPx,
          pxPerM: nextPx,
        };
      });
    };

    if (svgEl) {
      svgEl.addEventListener('wheel', handleWheel, { passive: false });
    }

    const handleWinPointerMove = (e: PointerEvent) => {
      lastPointerTypeRef.current = e.pointerType || 'mouse';
      if (activePointersRef.current.has(e.pointerId)) {
        activePointersRef.current.set(e.pointerId, {
          clientX: e.clientX,
          clientY: e.clientY,
          pointerType: e.pointerType,
        });
      }

      // Two-Finger Pinch-to-Zoom & Two-Finger Pan
      if (activePointersRef.current.size >= 2 && pinchRef.current && svgEl) {
        const pts = Array.from(activePointersRef.current.values());
        const p1 = pts[0];
        const p2 = pts[1];
        const dist = Math.max(10, Math.hypot(p2.clientX - p1.clientX, p2.clientY - p1.clientY));
        const midX = (p1.clientX + p2.clientX) / 2;
        const midY = (p1.clientY + p2.clientY) / 2;
        const { dist0, midX0, midY0, cam0 } = pinchRef.current;
        const curW = liveRef.current.svgW;
        const curH = liveRef.current.svgH;
        const { px: midPx0, py: midPy0 } = clientToSvgCoords(svgEl, midX0, midY0, curW, curH);
        const { px: midPx, py: midPy } = clientToSvgCoords(svgEl, midX, midY, curW, curH);
        const nextPx = Math.max(1, Math.min(220, cam0.pxPerM * (dist / Math.max(10, dist0))));
        const wx0 = cam0.cx + (midPx0 - curW / 2) / cam0.pxPerM;
        const wy0 = cam0.cy - (midPy0 - curH / 2) / cam0.pxPerM;
        setCamera({
          cx: wx0 - (midPx - curW / 2) / nextPx,
          cy: wy0 + (midPy - curH / 2) / nextPx,
          pxPerM: nextPx,
        });
        return;
      }

      const drag = dragInfoRef.current;
      if (!drag || !svgEl) return;

      const isTouch = e.pointerType === 'touch';
      const slop = isTouch ? 8 : 4;
      const curW = liveRef.current.svgW;
      const curH = liveRef.current.svgH;
      const rect = svgEl.getBoundingClientRect();
      const { px, py, scale: svgScale } = clientToSvgCoords(svgEl, e.clientX, e.clientY, curW, curH);
      const cam = liveRef.current.camera;
      const step = liveRef.current.snapStep;
      const curModel = liveRef.current.model;

      if (drag.kind === 'pan') {
        const dxClient = e.clientX - drag.startClientX;
        const dyClient = e.clientY - drag.startClientY;
        if (Math.hypot(dxClient, dyClient) > slop) {
          drag.moved = true;
          suppressClickRef.current = true;
        }
        const dxSvg = dxClient / Math.max(0.1, svgScale);
        const dySvg = dyClient / Math.max(0.1, svgScale);
        setCamera({
          cx: drag.origCx - dxSvg / cam.pxPerM,
          cy: drag.origCy + dySvg / cam.pxPerM,
          pxPerM: cam.pxPerM,
        });
        return;
      }

      if (drag.kind === 'draw_member') {
        const { wx, wy, snapNodeId, memberSnap } = clientToSvgAndSnap(e.clientX, e.clientY, undefined, isTouch);
        setHoverInfo({ wx, wy, snapNodeId, memberSnap });
        if (Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY) > (isTouch ? 14 : 10)) {
          drag.moved = true;
        }
        return;
      }

      if (drag.kind === 'rotate_support') {
        const node = curModel.nodes.find((n) => n.id === drag.nodeId);
        if (!node) return;
        const nodePxX = curW / 2 + (node.x - cam.cx) * cam.pxPerM;
        const nodePxY = curH / 2 - (node.y - cam.cy) * cam.pxPerM;
        const rawDeg = (Math.atan2(px - nodePxX, py - nodePxY) * 180) / Math.PI;
        const stepDeg = e.shiftKey ? 1 : 5;
        let snappedDeg = Math.round(rawDeg / stepDeg) * stepDeg;
        if (snappedDeg === -180) snappedDeg = 180;

        const curVisDeg = getSupportVisualAngle(node);
        if (snappedDeg === curVisDeg) return;
        const wasMoved = drag.moved;
        drag.moved = true;
        suppressClickRef.current = true;
        applyModelUpdate(wasMoved, (prev) => ({
          ...prev,
          nodes: prev.nodes.map((n) => {
            if (n.id !== drag.nodeId) return n;
            return {
              ...n,
              support: n.support === 'roller_x' ? 'roller_y' : n.support,
              supportAngleDeg: snappedDeg,
            };
          }),
        }));
        return;
      }

      if (drag.kind === 'move_support') {
        if (!drag.moved && Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY) < 4) {
          return;
        }
        drag.moved = true;
        suppressClickRef.current = true;
        const { wx, wy, snapNodeId, memberSnap } = clientToSvgAndSnap(e.clientX, e.clientY);
        const effSnapNode = snapNodeId && snapNodeId !== drag.sourceNodeId ? snapNodeId : null;
        setSupportDragPreview({
          wx,
          wy,
          snapNodeId: effSnapNode,
          memberSnap,
          support: drag.support,
          angleDeg: getSupportVisualAngle({ support: drag.support, supportAngleDeg: drag.supportAngleDeg }),
        });
        return;
      }

      if (drag.kind === 'node') {
        const dxWorld = (e.clientX - drag.startClientX) / Math.max(0.1, svgScale * cam.pxPerM);
        const dyWorld = -(e.clientY - drag.startClientY) / Math.max(0.1, svgScale * cam.pxPerM);
        const nx = snapVal(drag.origX + dxWorld, step);
        const ny = snapVal(drag.origY + dyWorld, step);
        const curNode = curModel.nodes.find((n) => n.id === drag.nodeId);
        if (!curNode || (curNode.x === nx && curNode.y === ny)) return;

        const connectedBad = curModel.members.some((m) => {
          const otherId = m.startId === drag.nodeId ? m.endId : m.endId === drag.nodeId ? m.startId : null;
          if (!otherId) return false;
          const other = curModel.nodes.find((n) => n.id === otherId);
          return other ? Math.hypot(other.x - nx, other.y - ny) < 0.2 : false;
        });
        if (connectedBad) return;

        const wasMoved = drag.moved;
        drag.moved = true;
        suppressClickRef.current = true;
        applyModelUpdate(wasMoved, (prev) => ({
          ...prev,
          nodes: prev.nodes.map((n) => (n.id === drag.nodeId ? { ...n, x: nx, y: ny } : n)),
        }));
        return;
      }

      if (drag.kind === 'member') {
        const dxWorld = snapVal((e.clientX - drag.startClientX) / Math.max(0.1, svgScale * cam.pxPerM), step);
        const dyWorld = snapVal(-(e.clientY - drag.startClientY) / Math.max(0.1, svgScale * cam.pxPerM), step);
        const nStart = curModel.nodes.find((n) => n.id === drag.startId);
        const nEnd = curModel.nodes.find((n) => n.id === drag.endId);
        const targetStartX = drag.origStartX + dxWorld;
        const targetStartY = drag.origStartY + dyWorld;
        const targetEndX = drag.origEndX + dxWorld;
        const targetEndY = drag.origEndY + dyWorld;
        if (
          !nStart ||
          !nEnd ||
          (nStart.x === targetStartX && nStart.y === targetStartY && nEnd.x === targetEndX && nEnd.y === targetEndY)
        ) {
          return;
        }
        const wasMoved = drag.moved;
        drag.moved = true;
        suppressClickRef.current = true;
        applyModelUpdate(wasMoved, (prev) => ({
          ...prev,
          nodes: prev.nodes.map((n) => {
            if (n.id === drag.startId) return { ...n, x: targetStartX, y: targetStartY };
            if (n.id === drag.endId) return { ...n, x: targetEndX, y: targetEndY };
            return n;
          }),
        }));
        return;
      }

      if (drag.kind === 'move_p' || drag.kind === 'move_m0') {
        const mem = curModel.members.find((m) => m.id === drag.memberId);
        const n1 = mem ? curModel.nodes.find((n) => n.id === mem.startId) : undefined;
        const n2 = mem ? curModel.nodes.find((n) => n.id === mem.endId) : undefined;
        if (!mem || !n1 || !n2) return;
        const x1 = curW / 2 + (n1.x - cam.cx) * cam.pxPerM;
        const y1 = curH / 2 - (n1.y - cam.cy) * cam.pxPerM;
        const x2 = curW / 2 + (n2.x - cam.cx) * cam.pxPerM;
        const y2 = curH / 2 - (n2.y - cam.cy) * cam.pxPerM;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len2 = dx * dx + dy * dy;
        if (len2 < 1) return;
        const rawT = ((px - x1) * dx + (py - y1) * dy) / len2;
        const ratio = Math.round(Math.min(0.95, Math.max(0.05, rawT)) * 20) / 20;

        if (drag.kind === 'move_p') {
          const pts = getMemberPointLoads(mem);
          const item = pts.find((l) => l.id === drag.loadId);
          if (!item || item.ratio === ratio) return;
          const wasMoved = drag.moved;
          drag.moved = true;
          suppressClickRef.current = true;
          applyModelUpdate(wasMoved, (prev) => ({
            ...prev,
            members: prev.members.map((m) => {
              if (m.id !== drag.memberId) return m;
              const nextPts = getMemberPointLoads(m).map((l) => (l.id === drag.loadId ? { ...l, ratio } : l));
              return syncMemberLegacyLoadFields({ ...m, pointLoads: nextPts });
            }),
          }));
        } else {
          const moms = getMemberMomentLoads(mem);
          const item = moms.find((l) => l.id === drag.loadId);
          if (!item || item.ratio === ratio) return;
          const wasMoved = drag.moved;
          drag.moved = true;
          suppressClickRef.current = true;
          applyModelUpdate(wasMoved, (prev) => ({
            ...prev,
            members: prev.members.map((m) => {
              if (m.id !== drag.memberId) return m;
              const nextMoms = getMemberMomentLoads(m).map((l) => (l.id === drag.loadId ? { ...l, ratio } : l));
              return syncMemberLegacyLoadFields({ ...m, momentLoads: nextMoms });
            }),
          }));
        }
        return;
      }

      if (drag.kind === 'scale_p') {
        const mem = curModel.members.find((m) => m.id === drag.memberId);
        const n1 = mem ? curModel.nodes.find((n) => n.id === mem.startId) : undefined;
        const n2 = mem ? curModel.nodes.find((n) => n.id === mem.endId) : undefined;
        const item = mem ? getMemberPointLoads(mem).find((l) => l.id === drag.loadId) : undefined;
        if (!mem || !n1 || !n2 || !item) return;
        const x1 = curW / 2 + (n1.x - cam.cx) * cam.pxPerM;
        const y1 = curH / 2 - (n1.y - cam.cy) * cam.pxPerM;
        const x2 = curW / 2 + (n2.x - cam.cx) * cam.pxPerM;
        const y2 = curH / 2 - (n2.y - cam.cy) * cam.pxPerM;
        const bx = x1 + (x2 - x1) * item.ratio;
        const by = y1 + (y2 - y1) * item.ratio;
        const [pDx, pDy] = loadDirUnitScreen(item.dir, x2 - x1, y2 - y1);
        const proj = (bx - px) * pDx + (by - py) * pDy;
        let nextP = Math.max(-250, Math.min(250, Math.round(proj * 0.85)));
        if (Math.abs(nextP) < 2) nextP = nextP >= 0 ? 2 : -2;
        if (nextP === item.p_kN) return;
        const wasMoved = drag.moved;
        drag.moved = true;
        suppressClickRef.current = true;
        applyModelUpdate(wasMoved, (prev) => ({
          ...prev,
          members: prev.members.map((m) => {
            if (m.id !== drag.memberId) return m;
            const nextPts = getMemberPointLoads(m).map((l) => (l.id === drag.loadId ? { ...l, p_kN: nextP } : l));
            return syncMemberLegacyLoadFields({ ...m, pointLoads: nextPts });
          }),
        }));
        return;
      }

      if (drag.kind === 'scale_m0') {
        const mem = curModel.members.find((m) => m.id === drag.memberId);
        const item = mem ? getMemberMomentLoads(mem).find((l) => l.id === drag.loadId) : undefined;
        if (!mem || !item) return;
        let nextM0 = Math.max(-300, Math.min(300, Math.round(drag.origM0 + (drag.startClientY - e.clientY) * 0.6)));
        if (Math.abs(nextM0) < 2) nextM0 = nextM0 >= 0 ? 2 : -2;
        if (nextM0 === item.m0_kNm) return;
        const wasMoved = drag.moved;
        drag.moved = true;
        suppressClickRef.current = true;
        applyModelUpdate(wasMoved, (prev) => ({
          ...prev,
          members: prev.members.map((m) => {
            if (m.id !== drag.memberId) return m;
            const nextMoms = getMemberMomentLoads(m).map((l) => (l.id === drag.loadId ? { ...l, m0_kNm: nextM0 } : l));
            return syncMemberLegacyLoadFields({ ...m, momentLoads: nextMoms });
          }),
        }));
        return;
      }

      if (drag.kind === 'scale_w1' || drag.kind === 'scale_w2' || drag.kind === 'scale_w_both') {
        if (!drag.moved && Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY) < 3) {
          return;
        }
        const mem = curModel.members.find((m) => m.id === drag.memberId);
        const n1 = mem ? curModel.nodes.find((n) => n.id === mem.startId) : undefined;
        const n2 = mem ? curModel.nodes.find((n) => n.id === mem.endId) : undefined;
        const item = mem ? getMemberDistLoads(mem).find((l) => l.id === drag.loadId) : undefined;
        if (!mem || !n1 || !n2 || !item) return;
        const x1 = curW / 2 + (n1.x - cam.cx) * cam.pxPerM;
        const y1 = curH / 2 - (n1.y - cam.cy) * cam.pxPerM;
        const x2 = curW / 2 + (n2.x - cam.cx) * cam.pxPerM;
        const y2 = curH / 2 - (n2.y - cam.cy) * cam.pxPerM;
        const [wDx, wDy] = loadDirUnitScreen(item.dir, x2 - x1, y2 - y1);
        const dSvgX = (e.clientX - drag.startClientX) / Math.max(0.1, svgScale);
        const dSvgY = (e.clientY - drag.startClientY) / Math.max(0.1, svgScale);
        const dOut = -(dSvgX * wDx + dSvgY * wDy);
        const rawDelta = e.shiftKey ? Math.round(dOut * 0.65) : Math.round((dOut * 0.65) / 2) * 2;
        const clampW = (v: number, nonZero: boolean) => {
          let c = Math.max(-150, Math.min(150, v));
          if (nonZero && Math.abs(c) < 2) c = c >= 0 ? 2 : -2;
          return c;
        };
        let nextW1 = drag.origW1;
        let nextW2 = drag.origW2;
        if (drag.kind === 'scale_w1') {
          nextW1 = clampW(drag.origW1 + rawDelta, Math.abs(drag.origW2) < 1e-3);
        } else if (drag.kind === 'scale_w2') {
          nextW2 = clampW(drag.origW2 + rawDelta, Math.abs(drag.origW1) < 1e-3);
        } else {
          const diff = drag.origW2 - drag.origW1;
          nextW1 = clampW(drag.origW1 + rawDelta, Math.abs(diff) < 1e-3);
          nextW2 = Math.max(-150, Math.min(150, nextW1 + diff));
          if (Math.abs(nextW1) < 1e-3 && Math.abs(nextW2) < 1e-3) {
            nextW1 = nextW1 >= 0 ? 2 : -2;
            nextW2 = nextW1;
          }
        }
        const curW2 = item.w2_kNm ?? item.w1_kNm;
        if (nextW1 === item.w1_kNm && nextW2 === curW2) return;
        const wasMoved = drag.moved;
        drag.moved = true;
        suppressClickRef.current = true;
        applyModelUpdate(wasMoved, (prev) => ({
          ...prev,
          members: prev.members.map((m) => {
            if (m.id !== drag.memberId) return m;
            const nextDists = getMemberDistLoads(m).map((l) =>
              l.id === drag.loadId ? { ...l, w1_kNm: nextW1, w2_kNm: nextW2 } : l
            );
            return syncMemberLegacyLoadFields({ ...m, distLoads: nextDists });
          }),
        }));
        return;
      }

      if (drag.kind === 'span_w_start' || drag.kind === 'span_w_end') {
        const mem = curModel.members.find((m) => m.id === drag.memberId);
        const n1 = mem ? curModel.nodes.find((n) => n.id === mem.startId) : undefined;
        const n2 = mem ? curModel.nodes.find((n) => n.id === mem.endId) : undefined;
        const item = mem ? getMemberDistLoads(mem).find((l) => l.id === drag.loadId) : undefined;
        if (!mem || !n1 || !n2 || !item) return;
        const x1 = curW / 2 + (n1.x - cam.cx) * cam.pxPerM;
        const y1 = curH / 2 - (n1.y - cam.cy) * cam.pxPerM;
        const x2 = curW / 2 + (n2.x - cam.cx) * cam.pxPerM;
        const y2 = curH / 2 - (n2.y - cam.cy) * cam.pxPerM;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len2 = dx * dx + dy * dy;
        if (len2 < 1) return;
        const rawT = ((px - x1) * dx + (py - y1) * dy) / len2;
        const curSr = item.startRatio ?? 0;
        const curEr = item.endRatio ?? 1;
        const snapped = e.shiftKey
          ? Math.round(rawT * 100) / 100
          : Math.round(rawT * 20) / 20;
        let nextSr = curSr;
        let nextEr = curEr;
        if (drag.kind === 'span_w_start') {
          nextSr = Math.round(Math.max(0, Math.min(curEr - 0.05, snapped)) * 100) / 100;
        } else {
          nextEr = Math.round(Math.min(1, Math.max(curSr + 0.05, snapped)) * 100) / 100;
        }
        if (Math.abs(nextSr - curSr) < 1e-4 && Math.abs(nextEr - curEr) < 1e-4) return;
        const wasMoved = drag.moved;
        drag.moved = true;
        suppressClickRef.current = true;
        applyModelUpdate(wasMoved, (prev) => ({
          ...prev,
          members: prev.members.map((m) => {
            if (m.id !== drag.memberId) return m;
            const nextDists = getMemberDistLoads(m).map((l) =>
              l.id === drag.loadId ? { ...l, startRatio: nextSr, endRatio: nextEr } : l
            );
            return syncMemberLegacyLoadFields({ ...m, distLoads: nextDists });
          }),
        }));
        return;
      }

      if (drag.kind === 'scale_w_body') {
        if (!drag.moved && Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY) < 4) {
          return;
        }
        const mem = curModel.members.find((m) => m.id === drag.memberId);
        const n1 = mem ? curModel.nodes.find((n) => n.id === mem.startId) : undefined;
        const n2 = mem ? curModel.nodes.find((n) => n.id === mem.endId) : undefined;
        const item = mem ? getMemberDistLoads(mem).find((l) => l.id === drag.loadId) : undefined;
        if (!mem || !n1 || !n2 || !item) return;
        const x1 = curW / 2 + (n1.x - cam.cx) * cam.pxPerM;
        const y1 = curH / 2 - (n1.y - cam.cy) * cam.pxPerM;
        const x2 = curW / 2 + (n2.x - cam.cx) * cam.pxPerM;
        const y2 = curH / 2 - (n2.y - cam.cy) * cam.pxPerM;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const lenPx = Math.hypot(dx, dy) || 1;
        const ux = dx / lenPx;
        const uy = dy / lenPx;
        const [wDx, wDy] = loadDirUnitScreen(item.dir, dx, dy);
        const dSvgX = (e.clientX - drag.startClientX) / Math.max(0.1, svgScale);
        const dSvgY = (e.clientY - drag.startClientY) / Math.max(0.1, svgScale);
        const dAlongPx = dSvgX * ux + dSvgY * uy;
        const dPerpOut = -(dSvgX * wDx + dSvgY * wDy);

        if (drag.gestureAxis === 'undecided') {
          const spanFrac = drag.origEr - drag.origSr;
          drag.gestureAxis =
            spanFrac < 0.99 && Math.abs(dAlongPx) > Math.abs(dPerpOut) * 1.15 ? 'along' : 'perp';
        }

        if (drag.gestureAxis === 'along') {
          const spanLen = drag.origEr - drag.origSr;
          const dRatioRaw = dAlongPx / lenPx;
          const snappedDelta = e.shiftKey
            ? Math.round(dRatioRaw * 100) / 100
            : Math.round(dRatioRaw * 20) / 20;
          const nextSr = Math.round(Math.max(0, Math.min(1 - spanLen, drag.origSr + snappedDelta)) * 100) / 100;
          const nextEr = Math.round((nextSr + spanLen) * 100) / 100;
          if (Math.abs(nextSr - (item.startRatio ?? 0)) < 1e-4 && Math.abs(nextEr - (item.endRatio ?? 1)) < 1e-4) {
            return;
          }
          const wasMoved = drag.moved;
          drag.moved = true;
          suppressClickRef.current = true;
          applyModelUpdate(wasMoved, (prev) => ({
            ...prev,
            members: prev.members.map((m) => {
              if (m.id !== drag.memberId) return m;
              const nextDists = getMemberDistLoads(m).map((l) =>
                l.id === drag.loadId ? { ...l, startRatio: nextSr, endRatio: nextEr } : l
              );
              return syncMemberLegacyLoadFields({ ...m, distLoads: nextDists });
            }),
          }));
        } else {
          const rawDelta = e.shiftKey ? Math.round(dPerpOut * 0.65) : Math.round((dPerpOut * 0.65) / 2) * 2;
          const diff = drag.origW2 - drag.origW1;
          let nextW1 = Math.max(-150, Math.min(150, drag.origW1 + rawDelta));
          let nextW2 = Math.max(-150, Math.min(150, nextW1 + diff));
          if (Math.abs(nextW1) < 1e-3 && Math.abs(nextW2) < 1e-3) {
            nextW1 = nextW1 >= 0 ? 2 : -2;
            nextW2 = nextW1;
          }
          const curW2 = item.w2_kNm ?? item.w1_kNm;
          if (nextW1 === item.w1_kNm && nextW2 === curW2) return;
          const wasMoved = drag.moved;
          drag.moved = true;
          suppressClickRef.current = true;
          applyModelUpdate(wasMoved, (prev) => ({
            ...prev,
            members: prev.members.map((m) => {
              if (m.id !== drag.memberId) return m;
              const nextDists = getMemberDistLoads(m).map((l) =>
                l.id === drag.loadId ? { ...l, w1_kNm: nextW1, w2_kNm: nextW2 } : l
              );
              return syncMemberLegacyLoadFields({ ...m, distLoads: nextDists });
            }),
          }));
        }
        return;
      }

      if (drag.kind === 'scale_node_fy' || drag.kind === 'scale_node_fx' || drag.kind === 'scale_node_mz') {
        const node = curModel.nodes.find((n) => n.id === drag.nodeId);
        if (!node) return;
        const nodePxX = curW / 2 + (node.x - cam.cx) * cam.pxPerM;
        const nodePxY = curH / 2 - (node.y - cam.cy) * cam.pxPerM;
        let nextVal = 0;
        if (drag.kind === 'scale_node_fy') {
          nextVal = Math.max(-300, Math.min(300, -Math.round((nodePxY - py) * 0.9)));
        } else if (drag.kind === 'scale_node_fx') {
          nextVal = Math.max(-300, Math.min(300, Math.round((nodePxX - px) * 0.9)));
        } else {
          nextVal = Math.max(-300, Math.min(300, Math.round(drag.origVal + (drag.startClientY - e.clientY) * 0.6)));
        }
        if (Math.abs(nextVal) < 2) nextVal = nextVal >= 0 ? 2 : -2;
        const wasMoved = drag.moved;
        drag.moved = true;
        suppressClickRef.current = true;
        applyModelUpdate(wasMoved, (prev) => ({
          ...prev,
          nodes: prev.nodes.map((n) => {
            if (n.id !== drag.nodeId) return n;
            if (drag.kind === 'scale_node_fy') return { ...n, fy_kN: nextVal };
            if (drag.kind === 'scale_node_fx') return { ...n, fx_kN: nextVal };
            return { ...n, mz_kNm: nextVal };
          }),
        }));
        return;
      }

      if (drag.kind === 'place_load_p' || drag.kind === 'place_load_m0') {
        const mem = curModel.members.find((m) => m.id === drag.memberId);
        const n1 = mem ? curModel.nodes.find((n) => n.id === mem.startId) : undefined;
        const n2 = mem ? curModel.nodes.find((n) => n.id === mem.endId) : undefined;
        if (!mem || !n1 || !n2) return;
        const x1 = curW / 2 + (n1.x - cam.cx) * cam.pxPerM;
        const y1 = curH / 2 - (n1.y - cam.cy) * cam.pxPerM;
        const x2 = curW / 2 + (n2.x - cam.cx) * cam.pxPerM;
        const y2 = curH / 2 - (n2.y - cam.cy) * cam.pxPerM;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len2 = dx * dx + dy * dy;
        if (len2 < 1) return;
        const rawT = ((px - x1) * dx + (py - y1) * dy) / len2;
        const ratio = Math.round(Math.min(0.95, Math.max(0.05, rawT)) * 20) / 20;
        drag.moved = true;
        suppressClickRef.current = true;
        if (drag.kind === 'place_load_p') {
          const item = getMemberPointLoads(mem).find((l) => l.id === drag.loadId);
          if (!item || item.ratio === ratio) return;
          applyModelUpdate(true, (prev) => ({
            ...prev,
            members: prev.members.map((m) => {
              if (m.id !== drag.memberId) return m;
              const nextPts = getMemberPointLoads(m).map((l) => (l.id === drag.loadId ? { ...l, ratio } : l));
              return syncMemberLegacyLoadFields({ ...m, pointLoads: nextPts });
            }),
          }));
        } else {
          const item = getMemberMomentLoads(mem).find((l) => l.id === drag.loadId);
          if (!item || item.ratio === ratio) return;
          applyModelUpdate(true, (prev) => ({
            ...prev,
            members: prev.members.map((m) => {
              if (m.id !== drag.memberId) return m;
              const nextMoms = getMemberMomentLoads(m).map((l) => (l.id === drag.loadId ? { ...l, ratio } : l));
              return syncMemberLegacyLoadFields({ ...m, momentLoads: nextMoms });
            }),
          }));
        }
        return;
      }

      if (drag.kind === 'place_scale_w') {
        if (!drag.moved && Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY) < 8) {
          return;
        }
        drag.moved = true;
        suppressClickRef.current = true;
        const mem = curModel.members.find((m) => m.id === drag.memberId);
        const n1 = mem ? curModel.nodes.find((n) => n.id === mem.startId) : undefined;
        const n2 = mem ? curModel.nodes.find((n) => n.id === mem.endId) : undefined;
        const item = mem ? getMemberDistLoads(mem).find((l) => l.id === drag.loadId) : undefined;
        if (!mem || !n1 || !n2 || !item) return;
        const x1 = curW / 2 + (n1.x - cam.cx) * cam.pxPerM;
        const y1 = curH / 2 - (n1.y - cam.cy) * cam.pxPerM;
        const x2 = curW / 2 + (n2.x - cam.cx) * cam.pxPerM;
        const y2 = curH / 2 - (n2.y - cam.cy) * cam.pxPerM;
        const [wDx, wDy] = loadDirUnitScreen(item.dir, x2 - x1, y2 - y1);
        const dSvgX = (e.clientX - drag.startClientX) / Math.max(0.1, svgScale);
        const dSvgY = (e.clientY - drag.startClientY) / Math.max(0.1, svgScale);
        const dOut = -(dSvgX * wDx + dSvgY * wDy);
        const rawDelta = Math.round((dOut * 0.65) / 2) * 2;
        const diff = drag.origW2 - drag.origW1;
        let nextW1 = Math.max(-150, Math.min(150, drag.origW1 + rawDelta));
        let nextW2 = Math.max(-150, Math.min(150, nextW1 + diff));
        if (Math.abs(nextW1) < 1e-3 && Math.abs(nextW2) < 1e-3) {
          nextW1 = nextW1 >= 0 ? 2 : -2;
          nextW2 = nextW1;
        }
        if (nextW1 === item.w1_kNm && nextW2 === (item.w2_kNm ?? item.w1_kNm)) return;
        applyModelUpdate(true, (prev) => ({
          ...prev,
          members: prev.members.map((m) => {
            if (m.id !== drag.memberId) return m;
            const nextDists = getMemberDistLoads(m).map((l) =>
              l.id === drag.loadId ? { ...l, w1_kNm: nextW1, w2_kNm: nextW2 } : l
            );
            return syncMemberLegacyLoadFields({ ...m, distLoads: nextDists });
          }),
        }));
        return;
      }

      if (drag.kind === 'place_scale_node') {
        if (!drag.moved && Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY) < 8) {
          return;
        }
        drag.moved = true;
        suppressClickRef.current = true;
        const node = curModel.nodes.find((n) => n.id === drag.nodeId);
        if (!node) return;
        const nodePxX = curW / 2 + (node.x - cam.cx) * cam.pxPerM;
        const nodePxY = curH / 2 - (node.y - cam.cy) * cam.pxPerM;
        let nextVal = 0;
        if (drag.subKind === 'scale_node_fy') {
          nextVal = Math.max(-300, Math.min(300, -Math.round((nodePxY - py) * 0.9)));
        } else if (drag.subKind === 'scale_node_fx') {
          nextVal = Math.max(-300, Math.min(300, Math.round((nodePxX - px) * 0.9)));
        } else {
          nextVal = Math.max(-300, Math.min(300, Math.round(drag.origVal + (drag.startClientY - e.clientY) * 0.6)));
        }
        if (Math.abs(nextVal) < 2) nextVal = nextVal >= 0 ? 2 : -2;
        applyModelUpdate(true, (prev) => ({
          ...prev,
          nodes: prev.nodes.map((n) => {
            if (n.id !== drag.nodeId) return n;
            if (drag.subKind === 'scale_node_fy') return { ...n, fy_kN: nextVal };
            if (drag.subKind === 'scale_node_fx') return { ...n, fx_kN: nextVal };
            return { ...n, mz_kNm: nextVal };
          }),
        }));
        return;
      }

      if (drag.kind === 'drop_palette_load') {
        if (
          drag.fromDropdown &&
          !drag.moved &&
          drag.startClientX !== undefined &&
          drag.startClientY !== undefined &&
          Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY) < 6
        ) {
          return;
        }
        if (!drag.moved && drag.fromDropdown) {
          setOpenMenu(null);
          setTool(drag.loadTool);
          setShowLoads(true);
        }
        drag.moved = true;
        suppressClickRef.current = true;
        const overSvg =
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;
        const { wx, wy, snapNodeId, memberSnap } = overSvg
          ? clientToSvgAndSnap(e.clientX, e.clientY, drag.loadTool)
          : { wx: 0, wy: 0, snapNodeId: null, memberSnap: null };
        setLoadDragPreview({
          loadTool: drag.loadTool,
          val: drag.val,
          clientX: e.clientX,
          clientY: e.clientY,
          overSvg,
          wx,
          wy,
          snapNodeId,
          memberSnap,
        });
      }
    };

    const handleWinPointerUp = (e: PointerEvent) => {
      activePointersRef.current.delete(e.pointerId);
      if (activePointersRef.current.size < 2) {
        pinchRef.current = null;
      }
      const drag = dragInfoRef.current;
      if (!drag) return;

      const isTouch = e.pointerType === 'touch';
      if (drag.kind === 'draw_member' && drag.moved) {
        const { wx, wy, snapNodeId } = clientToSvgAndSnap(e.clientX, e.clientY, undefined, isTouch);
        const curNodes = liveRef.current.model.nodes;
        const { node: endNode, added } = getOrCreateNodeAt(curNodes, wx, wy, snapNodeId);
        if (endNode.id !== drag.startNodeId) {
          addMemberBetween(drag.startNodeId, endNode.id, drag.memberKind, added || undefined);
          setPendingStartNodeId(null);
          suppressClickRef.current = true;
        }
      } else if (drag.kind === 'move_support' && drag.moved) {
        const { wx, wy, snapNodeId, memberSnap } = clientToSvgAndSnap(e.clientX, e.clientY);
        const curM = liveRef.current.model;
        if (snapNodeId && snapNodeId !== drag.sourceNodeId) {
          // Move support from sourceNodeId to target existing node
          commitModel((prev) => ({
            ...prev,
            nodes: prev.nodes.map((n) => {
              if (n.id === drag.sourceNodeId) return { ...n, support: 'free', supportAngleDeg: undefined };
              if (n.id === snapNodeId) return { ...n, support: drag.support, supportAngleDeg: drag.supportAngleDeg };
              return n;
            }),
          }));
          setSelectedNodeId(snapNodeId);
        } else if (memberSnap) {
          const attached = curM.members.filter(
            (m) => m.startId === drag.sourceNodeId || m.endId === drag.sourceNodeId
          );
          const connectedOnTarget = attached.some((m) => m.id === memberSnap.memberId);
          // If sliding an interior collinear node along one of its two adjacent spans, slide coordinates cleanly
          let slidExisting = false;
          if (attached.length === 2 && connectedOnTarget) {
            const mA = attached[0];
            const mB = attached[1];
            const otherA = curM.nodes.find((n) => n.id === (mA.startId === drag.sourceNodeId ? mA.endId : mA.startId));
            const otherB = curM.nodes.find((n) => n.id === (mB.startId === drag.sourceNodeId ? mB.endId : mB.startId));
            const srcNode = curM.nodes.find((n) => n.id === drag.sourceNodeId);
            if (otherA && otherB && srcNode) {
              const cross =
                (srcNode.x - otherA.x) * (otherB.y - otherA.y) -
                (srcNode.y - otherA.y) * (otherB.x - otherA.x);
              if (Math.abs(cross) < 1e-3 && Math.hypot(memberSnap.wx - otherA.x, memberSnap.wy - otherA.y) > 0.15 && Math.hypot(memberSnap.wx - otherB.x, memberSnap.wy - otherB.y) > 0.15) {
                commitModel((prev) => ({
                  ...prev,
                  nodes: prev.nodes.map((n) =>
                    n.id === drag.sourceNodeId ? { ...n, x: memberSnap.wx, y: memberSnap.wy } : n
                  ),
                }));
                slidExisting = true;
              }
            }
          }
          if (!slidExisting) {
            let createdId = '';
            commitModel((prev) => {
              const cleared: FrameModel = {
                ...prev,
                nodes: prev.nodes.map((n) =>
                  n.id === drag.sourceNodeId ? { ...n, support: 'free', supportAngleDeg: undefined } : n
                ),
              };
              const split = splitMemberWithSupportNode(
                cleared,
                memberSnap.memberId,
                memberSnap.t,
                drag.support,
                drag.supportAngleDeg
              );
              createdId = split.createdNodeId;
              return split.nextModel;
            });
            if (createdId) setSelectedNodeId(createdId);
          }
        } else {
          // Dropped on empty grid space: move supported node smoothly to (wx, wy)
          const connectedBad = curM.members.some((m) => {
            const otherId = m.startId === drag.sourceNodeId ? m.endId : m.endId === drag.sourceNodeId ? m.startId : null;
            if (!otherId) return false;
            const other = curM.nodes.find((n) => n.id === otherId);
            return other ? Math.hypot(other.x - wx, other.y - wy) < 0.2 : false;
          });
          if (!connectedBad) {
            commitModel((prev) => ({
              ...prev,
              nodes: prev.nodes.map((n) =>
                n.id === drag.sourceNodeId ? { ...n, x: wx, y: wy } : n
              ),
            }));
          }
        }
        setSupportDragPreview(null);
      } else if (drag.kind === 'drop_palette_load') {
        const shouldDrop = !(drag.fromDropdown && !drag.moved);
        if (shouldDrop && svgEl) {
          const rect = svgEl.getBoundingClientRect();
          const overSvg =
            e.clientX >= rect.left &&
            e.clientX <= rect.right &&
            e.clientY >= rect.top &&
            e.clientY <= rect.bottom;
          if (overSvg) {
            const curM = liveRef.current.model;
            const { snapNodeId, memberSnap } = clientToSvgAndSnap(e.clientX, e.clientY, drag.loadTool);
            if ((drag.loadTool === 'load_p' || drag.loadTool === 'load_w' || drag.loadTool === 'load_m0') && memberSnap) {
              const { loadDirBrush: dirPref, wEndBrush: w2Pref, wSpanRange: spanPref } = liveRef.current;
              let newLoadId = '';
              let newKind: 'p' | 'w' | 'm0' = 'w';
              if (drag.loadTool === 'load_p') {
                newKind = 'p';
                newLoadId = appendPointLoadToMember(memberSnap.memberId, memberSnap.t, drag.val, dirPref);
              } else if (drag.loadTool === 'load_w') {
                newKind = 'w';
                newLoadId = applyDistLoadToMember(
                  memberSnap.memberId,
                  drag.val,
                  w2Pref ?? drag.val,
                  spanPref[0],
                  spanPref[1],
                  dirPref
                );
              } else {
                newKind = 'm0';
                newLoadId = appendMomentLoadToMember(memberSnap.memberId, memberSnap.t, drag.val);
              }
              setSelectedMemberId(memberSnap.memberId);
              setSelectedNodeId('');
              setSelectedLoad({ memberId: memberSnap.memberId, kind: newKind, loadId: newLoadId });
              setShowLoads(true);
              suppressClickRef.current = true;
            } else if ((drag.loadTool === 'load_fy' || drag.loadTool === 'load_fx' || drag.loadTool === 'load_mz') && snapNodeId) {
              if (drag.loadTool === 'load_fy') {
                updateNode(snapNodeId, { fy_kN: -drag.val });
              } else if (drag.loadTool === 'load_fx') {
                updateNode(snapNodeId, { fx_kN: drag.val });
              } else {
                updateNode(snapNodeId, { mz_kNm: drag.val });
              }
              setSelectedNodeId(snapNodeId);
              setSelectedMemberId('');
              setShowLoads(true);
              suppressClickRef.current = true;
            }
          }
        }
        setLoadDragPreview(null);
      }

      dragInfoRef.current = null;
      setActiveDragKind(null);
      setSupportDragPreview(null);
      setLoadDragPreview(null);
      if (suppressClickRef.current) {
        setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('dialog[open]')) return;
      const tag = targetEl?.tagName?.toLowerCase();

      if (e.key === 'Escape') {
        if (tag === 'input' || tag === 'textarea' || tag === 'select') {
          targetEl?.blur();
        }
        setShowGeneratorModal(false);
        setShowShortcutsModal(false);
        const hadActiveToolOrSel =
          liveRef.current.tool !== 'select' ||
          Boolean(liveRef.current.selectedLoad) ||
          Boolean(liveRef.current.selectedNodeId) ||
          Boolean(liveRef.current.selectedMemberId) ||
          Boolean(liveRef.current.pendingStartNodeId) ||
          Boolean(dragInfoRef.current);
        setOpenMenu(null);
        setPendingStartNodeId(null);
        setTool('select');
        setSelectedLoad(null);
        setSelectedNodeId('');
        setSelectedMemberId('');
        dragInfoRef.current = null;
        setActiveDragKind(null);
        setSupportDragPreview(null);
        setLoadDragPreview(null);
        if (!hadActiveToolOrSel) {
          setIsExpanded(false);
        }
        return;
      }

      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      const lower = e.key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && lower === 'z' && !e.shiftKey) {
        if (liveRef.current.canUndo) {
          e.preventDefault();
          handleUndo();
        }
        return;
      }
      if ((e.metaKey || e.ctrlKey) && (lower === 'y' || (e.shiftKey && lower === 'z'))) {
        if (liveRef.current.canRedo) {
          e.preventDefault();
          handleRedo();
        }
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        const curM = liveRef.current.model;
        const curSelLoad = liveRef.current.selectedLoad;
        if (curSelLoad) {
          e.preventDefault();
          removeMemberLoadItem(curSelLoad.memberId, curSelLoad.kind, curSelLoad.loadId);
          return;
        }
        if (liveRef.current.selectedMemberId && curM.members.length > 0) {
          e.preventDefault();
          const delMemberId = liveRef.current.selectedMemberId;
          commitModel((prev) => ({
            ...prev,
            members: prev.members.filter((m) => m.id !== delMemberId),
          }));
          setSelectedMemberId('');
        } else if (liveRef.current.selectedNodeId && curM.nodes.length > 0) {
          e.preventDefault();
          const delId = liveRef.current.selectedNodeId;
          commitModel((prev) => ({
            ...prev,
            nodes: prev.nodes.filter((n) => n.id !== delId),
            members: prev.members.filter((m) => m.startId !== delId && m.endId !== delId),
          }));
          setSelectedNodeId('');
        }
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (lower === 'v') {
        setTool('select');
        setToolGroup('select');
        setPendingStartNodeId(null);
      } else if (lower === 'h') {
        setTool('pan');
        setToolGroup('select');
        setPendingStartNodeId(null);
      } else if (lower === 'f') {
        setTool('add_frame');
        setToolGroup('draw');
        setPendingStartNodeId(null);
      } else if (lower === 't') {
        setTool('add_truss');
        setToolGroup('draw');
        setPendingStartNodeId(null);
      } else if (lower === 'n') {
        setTool('add_node');
        setToolGroup('draw');
        setPendingStartNodeId(null);
      } else if (lower === 'j') {
        setTool('hinge_release');
        setToolGroup('draw');
        setPendingStartNodeId(null);
      } else if (lower === 'e') {
        setTool('delete_item');
        setToolGroup('select');
        setPendingStartNodeId(null);
      } else if (lower === 'g') {
        e.preventDefault();
        setShowGeneratorModal((v) => !v);
      } else if (e.key === '?') {
        e.preventDefault();
        setShowShortcutsModal((v) => !v);
      } else if (e.key === '0') {
        setCamera(computeFitCamera(liveRef.current.model.nodes, liveRef.current.svgW, liveRef.current.svgH));
      } else if (e.key === '+' || e.key === '=') {
        setCamera((prev) => ({ ...prev, pxPerM: Math.max(1, Math.min(220, prev.pxPerM * 1.2)) }));
      } else if (e.key === '-') {
        setCamera((prev) => ({ ...prev, pxPerM: Math.max(1, Math.min(220, prev.pxPerM / 1.2)) }));
      }
    };

    const handleWinPointerCancel = (e: PointerEvent) => {
      activePointersRef.current.delete(e.pointerId);
      if (activePointersRef.current.size < 2) {
        pinchRef.current = null;
      }
      dragInfoRef.current = null;
      setActiveDragKind(null);
      setSupportDragPreview(null);
      setLoadDragPreview(null);
    };

    window.addEventListener('pointermove', handleWinPointerMove);
    window.addEventListener('pointerup', handleWinPointerUp);
    window.addEventListener('pointercancel', handleWinPointerCancel);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      if (svgEl) svgEl.removeEventListener('wheel', handleWheel);
      window.removeEventListener('pointermove', handleWinPointerMove);
      window.removeEventListener('pointerup', handleWinPointerUp);
      window.removeEventListener('pointercancel', handleWinPointerCancel);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const solved = useMemo(() => solveFrame2D(model), [model]);

  const resetToModel = (target: FrameModel, nextPresetId: string, initialTool: CanvasTool = 'select') => {
    const cloned = cloneModel(target);
    liveRef.current.model = cloned;
    liveRef.current.histIdx = 0;
    setPresetId(nextPresetId);
    setHistoryState({ items: [cloned], idx: 0 });
    setSelectedNodeId(cloned.nodes[1]?.id || cloned.nodes[0]?.id || '');
    setSelectedMemberId(cloned.members[0]?.id || '');
    setSelectedLoad(null);
    setPendingStartNodeId(null);
    setTool(initialTool);
    setToolGroup(initialTool === 'add_frame' ? 'draw' : 'select');
    setLayersOpen(false);
    if (narrow) switchPage('design');
    setOpenMenu(null);
    setCamera(computeFitCamera(cloned.nodes, svgW, svgH));
  };

  const handleSelectPreset = (id: string) => {
    const found = FRAME_2D_PRESETS.find((p) => p.id === id) || FRAME_2D_PRESETS[0];
    resetToModel(found, found.id, 'select');
  };

  const handleNewBlank = () => {
    resetToModel(BLANK_STARTER_MODEL, 'custom_blank', 'add_frame');
  };

  const handleReset = () => {
    if (presetId === 'custom_blank') {
      resetToModel(BLANK_STARTER_MODEL, 'custom_blank', 'add_frame');
    } else if (FRAME_2D_PRESETS.some((p) => p.id === presetId)) {
      handleSelectPreset(presetId);
    } else {
      handleSelectPreset(FRAME_2D_PRESETS[0].id);
    }
  };

  const handleGeneratedModel = (genModel: FrameModel) => {
    hasUserEditedRef.current = true;
    setSavedDraft(null);
    resetToModel(genModel, genModel.id, 'select');
    showToast(
      uiLang === 'fa'
        ? `سازه «${genModel.titleFa}» ساخته شد (${genModel.nodes.length} گره، ${genModel.members.length} عضو).`
        : `Generated "${genModel.titleEn}" (${genModel.nodes.length} nodes, ${genModel.members.length} members).`,
      'ok'
    );
  };

  const handleRestoreDraft = () => {
    if (!savedDraft) return;
    hasUserEditedRef.current = true;
    resetToModel(savedDraft.model, savedDraft.presetId, 'select');
    setSavedDraft(null);
    showToast(
      uiLang === 'fa' ? 'پیش‌نویس ذخیره‌شده قبلی بازیابی شد.' : 'Restored previous auto-saved draft.',
      'info'
    );
  };

  const handleDiscardDraft = () => {
    clearFrame2DDraft();
    setSavedDraft(null);
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = parseAndValidateFrame2DJson(text);
      if (!res.ok) {
        showToast(uiLang === 'fa' ? res.errorFa : res.errorEn, 'err');
        return;
      }
      hasUserEditedRef.current = true;
      setSavedDraft(null);
      resetToModel(res.model, res.model.id, 'select');
      showToast(
        uiLang === 'fa'
          ? `مدل «${res.model.titleFa}» با موفقیت بارگذاری شد (${res.model.nodes.length} گره، ${res.model.members.length} عضو).`
          : `Imported "${res.model.titleEn}" (${res.model.nodes.length} nodes, ${res.model.members.length} members).`,
        'ok'
      );
    };
    reader.onerror = () => {
      showToast(
        uiLang === 'fa' ? 'خطا در خواندن فایل انتخاب‌شده.' : 'Failed to read selected file.',
        'err'
      );
    };
    reader.readAsText(file);
  };

  const fitCamera = useMemo(() => computeFitCamera(model.nodes, svgW, svgH), [model.nodes, svgW, svgH]);
  const zoomPct = Math.round((camera.pxPerM / Math.max(1, fitCamera.pxPerM)) * 100);

  const handleZoomBy = (factor: number) => {
    setCamera((prev) => ({
      ...prev,
      pxPerM: Math.max(1, Math.min(220, prev.pxPerM * factor)),
    }));
  };

  const handleFitView = () => {
    setCamera(computeFitCamera(model.nodes, svgW, svgH));
  };

  const toggleFullscreen = () => {
    setIsExpanded((prev) => {
      const next = !prev;
      if (next) setShowInspectorInFs(false);
      return next;
    });
  };

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportSvg = () => {
    if (!svgRef.current) return;
    const xml = serializeStandaloneSvg(svgRef.current);
    triggerDownload(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }), `frame2d-${model.id}-${activeDiagram}.svg`);
    showToast(uiLang === 'fa' ? 'فایل برداری SVG با رنگ‌بندی کامل ذخیره شد.' : 'Standalone vector SVG exported.', 'ok');
  };

  const handleExportJson = () => {
    const payload = { model, solved };
    triggerDownload(
      new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
      `frame2d-project-${model.id}.json`
    );
    showToast(uiLang === 'fa' ? 'فایل پروژه JSON ذخیره شد.' : 'Project JSON exported.', 'ok');
  };

  const handleExportReport = () => {
    const html = generateFrame2DReportHtml(model, solved, uiLang);
    triggerDownload(
      new Blob([html], { type: 'text/html;charset=utf-8' }),
      `frame2d-calc-report-${model.id}-${uiLang}.html`
    );
    showToast(uiLang === 'fa' ? 'گزارش محاسباتی HTML آماده و ذخیره شد.' : 'HTML calculation report exported.', 'ok');
  };

  const handleExportNodesCsv = () => {
    if (!solved.ok) return;
    const csv = buildNodesTableCsv(model, solved);
    triggerDownload(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `frame2d-nodes-${model.id}.csv`);
    showToast(uiLang === 'fa' ? 'جدول گره‌ها به فرمت CSV ذخیره شد.' : 'Nodes table exported as CSV.', 'ok');
  };

  const handleExportMembersCsv = () => {
    if (!solved.ok) return;
    const csv = buildMembersTableCsv(model, solved);
    triggerDownload(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `frame2d-members-${model.id}.csv`);
    showToast(uiLang === 'fa' ? 'جدول اعضا به فرمت CSV ذخیره شد.' : 'Members table exported as CSV.', 'ok');
  };

  const handleToggleSelfWeight = () => {
    const nextEnable = !selfWeightActive;
    commitModel((prev) => toggleSelfWeightOnModel(prev, nextEnable));
    setShowLoads(true);
    showToast(
      nextEnable
        ? uiLang === 'fa'
          ? 'وزن خود سازه (γ·A) به تمام اعضا اضافه شد.'
          : 'Member self-weight (γ·A) added to all members.'
        : uiLang === 'fa'
        ? 'وزن خود سازه از اعضا حذف شد.'
        : 'Member self-weight removed.',
      'info'
    );
  };

  const handleSplitMember = (memberId: string, ratio = 0.5) => {
    let createdNode = '';
    let createdFirstMember = '';
    commitModel((prev) => {
      const nId = nextUid('N');
      const nLabel = nextNodeLabel(prev.nodes);
      const mId1 = nextUid('M');
      const mId2 = nextUid('M');
      const res = splitMemberAtRatio(prev, memberId, ratio, nId, nLabel, mId1, mId2);
      if (!res) return prev;
      createdNode = res.createdNodeId;
      createdFirstMember = res.createdMemberIds[0];
      return res.nextModel;
    });
    if (createdNode) {
      setSelectedNodeId(createdNode);
      setSelectedMemberId(createdFirstMember);
      setSelectedLoad(null);
      showToast(
        uiLang === 'fa' ? 'عضو با حفظ بارها و مشخصات مقطع به دو بخش تقسیم شد.' : 'Member split into two segments with loads preserved.',
        'ok'
      );
    }
  };

  const handleApplySectionToAll = (srcMember: FrameMember) => {
    commitModel((prev) => ({
      ...prev,
      members: prev.members.map((m) => ({
        ...m,
        sectionName: srcMember.sectionName,
        A_cm2: srcMember.A_cm2,
        I_cm4: srcMember.I_cm4,
        h_mm: srcMember.h_mm,
        E_GPa: srcMember.E_GPa,
        fy_MPa: srcMember.fy_MPa,
        materialClass: srcMember.materialClass,
      })),
    }));
    showToast(
      uiLang === 'fa' ? 'مشخصات مقطع و مصالح به تمام اعضا اعمال شد.' : 'Section & material applied to all members.',
      'info'
    );
  };

  const handleScaleAllLoads = (factor: number) => {
    commitModel((prev) => scaleAllModelLoads(prev, factor));
    showToast(
      uiLang === 'fa' ? `همه بارهای سازه در ضریب ${factor}× ضرب شدند.` : `Scaled all applied loads by ${factor}×.`,
      'info'
    );
  };

  const handleClearAllLoads = () => {
    setSelectedLoad(null);
    commitModel((prev) => clearAllModelLoads(prev));
    showToast(uiLang === 'fa' ? 'تمام بارهای گره‌ای و عضوی پاک شدند.' : 'Cleared all nodal and member loads.', 'info');
  };

  const handleToggleAnalysisMode = (mode: AnalysisMode) => {
    commitModel((prev) => ({ ...prev, analysisMode: mode }));
  };

  const activeNode = model.nodes.find((n) => n.id === selectedNodeId) || null;
  const activeMember = model.members.find((m) => m.id === selectedMemberId) || null;
  const probeMember = activeMember || model.members[0] || null;
  const probeMemberResult =
    solved.ok && probeMember
      ? solved.memberResults.find((mr) => mr.memberId === probeMember.id) || null
      : null;

  const probeStation = useMemo(() => {
    if (!probeMemberResult || probeMemberResult.stations.length === 0) return null;
    const targetS = probeRatio * probeMemberResult.length_m;
    let best = probeMemberResult.stations[0];
    let bestDist = Infinity;
    for (const st of probeMemberResult.stations) {
      const d = Math.abs(st.s - targetS);
      if (d < bestDist) {
        bestDist = d;
        best = st;
      }
    }
    return best;
  }, [probeMemberResult, probeRatio]);

  const updateNode = (id: string, patch: Partial<FrameNode>) => {
    commitModel((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => (n.id === id ? { ...n, ...patch } : n)),
    }));
  };

  const updateMember = (id: string, patch: Partial<FrameMember>) => {
    commitModel((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const deleteNode = (id: string) => {
    let fallbackNodeId = '';
    let fallbackMemberId = '';
    commitModel((prev) => {
      const remNodes = prev.nodes.filter((n) => n.id !== id);
      const remMembers = prev.members.filter((m) => m.startId !== id && m.endId !== id);
      fallbackNodeId = remNodes[0]?.id || '';
      fallbackMemberId = remMembers.some((m) => m.id === selectedMemberId)
        ? selectedMemberId
        : remMembers[0]?.id || '';
      return { ...prev, nodes: remNodes, members: remMembers };
    });
    setSelectedNodeId(fallbackNodeId);
    setSelectedLoad(null);
    setSelectedMemberId(fallbackMemberId);
  };

  const deleteMember = (id: string) => {
    let fallbackMemberId = '';
    commitModel((prev) => {
      const rem = prev.members.filter((m) => m.id !== id);
      fallbackMemberId = rem[0]?.id || '';
      return { ...prev, members: rem };
    });
    setSelectedMemberId(fallbackMemberId);
    setSelectedLoad((prev) => (prev?.memberId === id ? null : prev));
  };

  const supportToolToType = (t: CanvasTool): SupportType | null => {
    const map: Partial<Record<CanvasTool, SupportType>> = {
      sup_pin: 'pin',
      sup_roller_y: 'roller_y',
      sup_roller_x: 'roller_x',
      sup_fixed: 'fixed',
      sup_spring: 'spring',
      sup_free: 'free',
    };
    return map[t] ?? null;
  };

  const handleSvgPointerDownCapture = (e: React.PointerEvent<SVGSVGElement>) => {
    lastPointerTypeRef.current = e.pointerType || 'mouse';
    activePointersRef.current.set(e.pointerId, {
      clientX: e.clientX,
      clientY: e.clientY,
      pointerType: e.pointerType,
    });
    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist0 = Math.max(10, Math.hypot(pts[1].clientX - pts[0].clientX, pts[1].clientY - pts[0].clientY));
      const midX0 = (pts[0].clientX + pts[1].clientX) / 2;
      const midY0 = (pts[0].clientY + pts[1].clientY) / 2;
      pinchRef.current = { dist0, midX0, midY0, cam0: { ...liveRef.current.camera } };
      dragInfoRef.current = null;
      setActiveDragKind(null);
      setSupportDragPreview(null);
      setLoadDragPreview(null);
      suppressClickRef.current = true;
    }
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    setOpenMenu(null);
    if (activePointersRef.current.size >= 2) return;
    if (e.button === 1 || tool === 'pan' || (tool === 'select' && e.target === e.currentTarget)) {
      e.preventDefault();
      dragInfoRef.current = {
        kind: 'pan',
        startClientX: e.clientX,
        startClientY: e.clientY,
        origCx: camera.cx,
        origCy: camera.cy,
        moved: false,
      };
      setActiveDragKind('pan');
      return;
    }

    if ((tool === 'load_p' || tool === 'load_w' || tool === 'load_m0') && e.button === 0) {
      const { memberSnap } = clientToSvgAndSnap(e.clientX, e.clientY, tool);
      if (memberSnap) {
        e.preventDefault();
        setShowLoads(true);
        setSelectedMemberId(memberSnap.memberId);
        setSelectedNodeId('');
        if (tool === 'load_p') {
          if (e.shiftKey) {
            removeNearestPointLoad(memberSnap.memberId, memberSnap.t);
          } else {
            const loadId = appendPointLoadToMember(memberSnap.memberId, memberSnap.t, brushVal, loadDirBrush);
            setSelectedLoad({ memberId: memberSnap.memberId, kind: 'p', loadId });
            dragInfoRef.current = { kind: 'place_load_p', memberId: memberSnap.memberId, loadId, val: brushVal, moved: false };
            setActiveDragKind('place_load_p');
          }
          suppressClickRef.current = true;
        } else if (tool === 'load_m0') {
          if (e.shiftKey) {
            removeNearestMomentLoad(memberSnap.memberId, memberSnap.t);
          } else {
            const loadId = appendMomentLoadToMember(memberSnap.memberId, memberSnap.t, brushVal);
            setSelectedLoad({ memberId: memberSnap.memberId, kind: 'm0', loadId });
            dragInfoRef.current = { kind: 'place_load_m0', memberId: memberSnap.memberId, loadId, val: brushVal, moved: false };
            setActiveDragKind('place_load_m0');
          }
          suppressClickRef.current = true;
        } else if (tool === 'load_w') {
          if (e.shiftKey) {
            clearMemberDistLoads(memberSnap.memberId);
          } else {
            const w2Init = wEndBrush ?? brushVal;
            const loadId = applyDistLoadToMember(
              memberSnap.memberId,
              brushVal,
              w2Init,
              wSpanRange[0],
              wSpanRange[1],
              loadDirBrush
            );
            setSelectedLoad({ memberId: memberSnap.memberId, kind: 'w', loadId });
            dragInfoRef.current = {
              kind: 'place_scale_w',
              memberId: memberSnap.memberId,
              loadId,
              startClientX: e.clientX,
              startClientY: e.clientY,
              origW1: brushVal,
              origW2: w2Init,
              moved: false,
            };
            setActiveDragKind('place_scale_w');
          }
          suppressClickRef.current = true;
        }
        return;
      }
    }

    if ((tool === 'load_fy' || tool === 'load_fx' || tool === 'load_mz') && e.button === 0) {
      const { snapNodeId } = clientToSvgAndSnap(e.clientX, e.clientY, tool);
      if (snapNodeId) {
        e.preventDefault();
        setShowLoads(true);
        setSelectedNodeId(snapNodeId);
        setSelectedMemberId('');
        const val = e.shiftKey ? 0 : tool === 'load_fy' ? -brushVal : brushVal;
        if (tool === 'load_fy') updateNode(snapNodeId, { fy_kN: val });
        else if (tool === 'load_fx') updateNode(snapNodeId, { fx_kN: val });
        else updateNode(snapNodeId, { mz_kNm: val });
        if (!e.shiftKey) {
          dragInfoRef.current = {
            kind: 'place_scale_node',
            subKind: tool === 'load_fy' ? 'scale_node_fy' : tool === 'load_fx' ? 'scale_node_fx' : 'scale_node_mz',
            nodeId: snapNodeId,
            startClientX: e.clientX,
            startClientY: e.clientY,
            origVal: val,
            moved: false,
          };
          setActiveDragKind('place_scale_node');
        }
        suppressClickRef.current = true;
        return;
      }
    }

    if ((tool === 'add_frame' || tool === 'add_truss') && e.button === 0) {
      e.preventDefault();
      const { wx, wy, snapNodeId } = clientToSvgAndSnap(e.clientX, e.clientY);
      if (!pendingStartNodeId) {
        let startId = snapNodeId;
        if (!startId) {
          const { node, added } = getOrCreateNodeAt(model.nodes, wx, wy, null);
          startId = node.id;
          if (added) {
            commitModel((prev) => ({ ...prev, nodes: [...prev.nodes, added] }));
          }
        }
        setPendingStartNodeId(startId);
        setSelectedNodeId(startId);
        dragInfoRef.current = {
          kind: 'draw_member',
          memberKind: tool === 'add_truss' ? 'truss' : 'frame',
          startNodeId: startId,
          startClientX: e.clientX,
          startClientY: e.clientY,
          moved: false,
        };
        setActiveDragKind('draw_member');
      } else {
        const { node: endNode, added } = getOrCreateNodeAt(model.nodes, wx, wy, snapNodeId);
        if (endNode.id !== pendingStartNodeId) {
          addMemberBetween(pendingStartNodeId, endNode.id, tool === 'add_truss' ? 'truss' : 'frame', added || undefined);
        }
        setPendingStartNodeId(null);
      }
    }
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragInfoRef.current || activePointersRef.current.size >= 2) return;
    if (e.pointerType === 'touch') return;
    const { wx, wy, snapNodeId, memberSnap } = clientToSvgAndSnap(e.clientX, e.clientY, tool, false);
    setHoverInfo({ wx, wy, snapNodeId, memberSnap });
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (suppressClickRef.current) return;
    const sup = supportToolToType(tool);
    if (sup) {
      const springDefaults =
        sup === 'spring'
          ? { springKy_kNm: 1000, springKx_kNm: 0, springKrz_kNmRad: 0 }
          : {};
      const { wx, wy, snapNodeId, memberSnap } = clientToSvgAndSnap(e.clientX, e.clientY);
      if (snapNodeId) {
        updateNode(snapNodeId, {
          support: sup,
          supportAngleDeg: sup === 'free' ? undefined : 0,
          ...springDefaults,
        });
        setSelectedNodeId(snapNodeId);
        return;
      }
      if (sup === 'free') return;
      if (memberSnap) {
        let createdId = '';
        commitModel((prev) => {
          const res = splitMemberWithSupportNode(prev, memberSnap.memberId, memberSnap.t, sup, 0);
          createdId = res.createdNodeId;
          if (sup === 'spring') {
            return {
              ...res.nextModel,
              nodes: res.nextModel.nodes.map((nd) =>
                nd.id === createdId ? { ...nd, ...springDefaults } : nd
              ),
            };
          }
          return res.nextModel;
        });
        if (createdId) setSelectedNodeId(createdId);
        return;
      }
      const { node, added } = getOrCreateNodeAt(model.nodes, wx, wy, null, sup, 0);
      if (added) {
        const addedWithSpring = sup === 'spring' ? { ...added, ...springDefaults } : added;
        commitModel((prev) => ({ ...prev, nodes: [...prev.nodes, addedWithSpring] }));
      } else {
        updateNode(node.id, { support: sup, supportAngleDeg: 0, ...springDefaults });
      }
      setSelectedNodeId(node.id);
      setInspectorTab('editor');
      return;
    }

    if (tool === 'load_p' || tool === 'load_w' || tool === 'load_m0') {
      const { memberSnap } = clientToSvgAndSnap(e.clientX, e.clientY, tool);
      if (memberSnap) {
        setShowLoads(true);
        if (tool === 'load_w') {
          if (e.shiftKey) {
            clearMemberDistLoads(memberSnap.memberId);
          } else {
            const lid = applyDistLoadToMember(memberSnap.memberId, brushVal, wEndBrush ?? brushVal, wSpanRange[0], wSpanRange[1], loadDirBrush);
            setSelectedLoad({ memberId: memberSnap.memberId, kind: 'w', loadId: lid });
          }
        } else if (tool === 'load_p') {
          if (e.shiftKey) {
            removeNearestPointLoad(memberSnap.memberId, memberSnap.t);
          } else {
            const lid = appendPointLoadToMember(memberSnap.memberId, memberSnap.t, brushVal, loadDirBrush);
            setSelectedLoad({ memberId: memberSnap.memberId, kind: 'p', loadId: lid });
          }
        } else {
          if (e.shiftKey) {
            removeNearestMomentLoad(memberSnap.memberId, memberSnap.t);
          } else {
            const lid = appendMomentLoadToMember(memberSnap.memberId, memberSnap.t, brushVal);
            setSelectedLoad({ memberId: memberSnap.memberId, kind: 'm0', loadId: lid });
          }
        }
        setSelectedMemberId(memberSnap.memberId);
        setSelectedNodeId('');
      }
      return;
    }

    if (tool === 'load_fy' || tool === 'load_fx' || tool === 'load_mz') {
      const { snapNodeId } = clientToSvgAndSnap(e.clientX, e.clientY, tool);
      if (snapNodeId) {
        setShowLoads(true);
        if (tool === 'load_fy') updateNode(snapNodeId, { fy_kN: e.shiftKey ? 0 : -brushVal });
        else if (tool === 'load_fx') updateNode(snapNodeId, { fx_kN: e.shiftKey ? 0 : brushVal });
        else updateNode(snapNodeId, { mz_kNm: e.shiftKey ? 0 : brushVal });
        setSelectedNodeId(snapNodeId);
        setSelectedMemberId('');
        setSelectedLoad(null);
      }
      return;
    }

    if (tool !== 'add_node') {
      if (tool !== 'add_frame' && tool !== 'add_truss') {
        setSelectedNodeId('');
        setSelectedMemberId('');
        setSelectedLoad(null);
      }
      return;
    }
    const { wx, wy, snapNodeId, memberSnap } = clientToSvgAndSnap(e.clientX, e.clientY);
    if (snapNodeId) {
      setSelectedNodeId(snapNodeId);
      setSelectedMemberId('');
      return;
    }
    if (memberSnap) {
      let createdId = '';
      commitModel((prev) => {
        const res = splitMemberWithSupportNode(prev, memberSnap.memberId, memberSnap.t, 'free');
        createdId = res.createdNodeId;
        return res.nextModel;
      });
      if (createdId) {
        setSelectedNodeId(createdId);
        setSelectedMemberId('');
      }
      setInspectorTab('editor');
      return;
    }
    const { node, added } = getOrCreateNodeAt(model.nodes, wx, wy, null);
    if (added) {
      commitModel((prev) => ({ ...prev, nodes: [...prev.nodes, added] }));
    }
    setSelectedNodeId(node.id);
    setSelectedMemberId('');
    setInspectorTab('editor');
  };

  const handleNodePointerDown = (e: React.PointerEvent, node: FrameNode) => {
    if (e.button === 1 || activePointersRef.current.size >= 2) return;
    setOpenMenu(null);
    if (tool === 'select') {
      e.stopPropagation();
      setSelectedNodeId(node.id);
      setSelectedMemberId('');
      setSelectedLoad(null);
      dragInfoRef.current = {
        kind: 'node',
        nodeId: node.id,
        startClientX: e.clientX,
        startClientY: e.clientY,
        origX: node.x,
        origY: node.y,
        moved: false,
      };
      setActiveDragKind('node');
    } else if ((tool === 'load_fy' || tool === 'load_fx' || tool === 'load_mz') && e.button === 0) {
      e.stopPropagation();
      e.preventDefault();
      setShowLoads(true);
      setSelectedNodeId(node.id);
      setSelectedMemberId('');
      const val = e.shiftKey ? 0 : tool === 'load_fy' ? -brushVal : brushVal;
      if (tool === 'load_fy') updateNode(node.id, { fy_kN: val });
      else if (tool === 'load_fx') updateNode(node.id, { fx_kN: val });
      else updateNode(node.id, { mz_kNm: val });
      if (!e.shiftKey) {
        dragInfoRef.current = {
          kind: 'place_scale_node',
          subKind: tool === 'load_fy' ? 'scale_node_fy' : tool === 'load_fx' ? 'scale_node_fx' : 'scale_node_mz',
          nodeId: node.id,
          startClientX: e.clientX,
          startClientY: e.clientY,
          origVal: val,
          moved: false,
        };
        setActiveDragKind('place_scale_node');
      }
      suppressClickRef.current = true;
    } else if (tool === 'add_frame' || tool === 'add_truss') {
      e.stopPropagation();
      if (!pendingStartNodeId) {
        setPendingStartNodeId(node.id);
        setSelectedNodeId(node.id);
        dragInfoRef.current = {
          kind: 'draw_member',
          memberKind: tool === 'add_truss' ? 'truss' : 'frame',
          startNodeId: node.id,
          startClientX: e.clientX,
          startClientY: e.clientY,
          moved: false,
        };
        setActiveDragKind('draw_member');
      } else if (pendingStartNodeId !== node.id) {
        addMemberBetween(pendingStartNodeId, node.id, tool === 'add_truss' ? 'truss' : 'frame');
        setPendingStartNodeId(null);
      } else {
        setPendingStartNodeId(null);
      }
    }
  };

  const handleNodeDoubleClick = (e: React.MouseEvent, node: FrameNode) => {
    if (tool !== 'select') return;
    e.stopPropagation();
    const order: SupportType[] = ['free', 'pin', 'roller_y', 'fixed', 'roller_x', 'spring'];
    const nextSup = order[(order.indexOf(node.support) + 1) % order.length];
    updateNode(node.id, {
      support: nextSup,
      supportAngleDeg: nextSup === 'free' ? undefined : 0,
      ...(nextSup === 'spring'
        ? {
            springKy_kNm: node.springKy_kNm ?? 1000,
            springKx_kNm: node.springKx_kNm ?? 0,
            springKrz_kNmRad: node.springKrz_kNmRad ?? 0,
          }
        : {}),
    });
    setSelectedNodeId(node.id);
  };

  const handleNodeClick = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    if (suppressClickRef.current) return;

    const sup = supportToolToType(tool);
    if (sup) {
      updateNode(nodeId, {
        support: sup,
        supportAngleDeg: sup === 'free' ? undefined : 0,
        ...(sup === 'spring' ? { springKy_kNm: 1000, springKx_kNm: 0, springKrz_kNmRad: 0 } : {}),
      });
      setSelectedNodeId(nodeId);
      return;
    }

    if (tool === 'load_fy') {
      updateNode(nodeId, { fy_kN: e.shiftKey ? 0 : -brushVal });
      setSelectedNodeId(nodeId);
      return;
    }
    if (tool === 'load_fx') {
      updateNode(nodeId, { fx_kN: e.shiftKey ? 0 : brushVal });
      setSelectedNodeId(nodeId);
      return;
    }
    if (tool === 'load_mz') {
      updateNode(nodeId, { mz_kNm: e.shiftKey ? 0 : brushVal });
      setSelectedNodeId(nodeId);
      return;
    }
    if (tool === 'delete_item') {
      deleteNode(nodeId);
      return;
    }

    setSelectedNodeId(nodeId);
    setSelectedMemberId('');
  };

  const handleSupportPointerDown = (e: React.PointerEvent, node: FrameNode) => {
    if (e.button === 1 || node.support === 'free' || activePointersRef.current.size >= 2) return;
    setOpenMenu(null);
    if (tool === 'select' || supportToolToType(tool)) {
      e.stopPropagation();
      setSelectedNodeId(node.id);
      setSelectedMemberId('');
      dragInfoRef.current = {
        kind: 'move_support',
        sourceNodeId: node.id,
        support: node.support,
        supportAngleDeg: node.supportAngleDeg,
        startClientX: e.clientX,
        startClientY: e.clientY,
        origX: node.x,
        origY: node.y,
        moved: false,
      };
      setActiveDragKind('move_support');
    }
  };

  const handleSupportClick = (e: React.MouseEvent, node: FrameNode) => {
    e.stopPropagation();
    if (suppressClickRef.current) return;
    if (tool === 'delete_item' || tool === 'sup_free') {
      updateNode(node.id, { support: 'free', supportAngleDeg: undefined });
      setSelectedNodeId(node.id);
      setSelectedMemberId('');
      return;
    }
    const sup = supportToolToType(tool);
    if (sup) {
      updateNode(node.id, {
        support: sup,
        supportAngleDeg: 0,
        ...(sup === 'spring' ? { springKy_kNm: 1000, springKx_kNm: 0, springKrz_kNmRad: 0 } : {}),
      });
      setSelectedNodeId(node.id);
      setSelectedMemberId('');
      return;
    }
    setSelectedNodeId(node.id);
    setSelectedMemberId('');
  };

  const handleMemberPointerDown = (e: React.PointerEvent, m: FrameMember) => {
    if (e.button === 1 || activePointersRef.current.size >= 2) return;
    setOpenMenu(null);
    if (tool === 'select') {
      e.stopPropagation();
      setSelectedMemberId(m.id);
      setSelectedNodeId('');
      setSelectedLoad(null);
      const n1 = model.nodes.find((n) => n.id === m.startId);
      const n2 = model.nodes.find((n) => n.id === m.endId);
      if (n1 && n2) {
        dragInfoRef.current = {
          kind: 'member',
          memberId: m.id,
          startId: n1.id,
          endId: n2.id,
          startClientX: e.clientX,
          startClientY: e.clientY,
          origStartX: n1.x,
          origStartY: n1.y,
          origEndX: n2.x,
          origEndY: n2.y,
          moved: false,
        };
        setActiveDragKind('member');
      }
      return;
    }

    if ((tool === 'load_p' || tool === 'load_w' || tool === 'load_m0') && e.button === 0) {
      e.stopPropagation();
      e.preventDefault();
      setShowLoads(true);
      setSelectedMemberId(m.id);
      setSelectedNodeId('');
      const n1 = model.nodes.find((n) => n.id === m.startId);
      const n2 = model.nodes.find((n) => n.id === m.endId);
      let clickRatio = 0.5;
      if (n1 && n2) {
        const { px, py } = clientToSvgAndSnap(e.clientX, e.clientY, tool);
        const x1 = bounds.toPxX(n1.x);
        const y1 = bounds.toPxY(n1.y);
        const x2 = bounds.toPxX(n2.x);
        const y2 = bounds.toPxY(n2.y);
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len2 = dx * dx + dy * dy;
        if (len2 > 1) {
          const raw = ((px - x1) * dx + (py - y1) * dy) / len2;
          clickRatio = Math.round(Math.min(0.95, Math.max(0.05, raw)) * 20) / 20;
        }
      }
      if (tool === 'load_p') {
        if (e.shiftKey) {
          removeNearestPointLoad(m.id, clickRatio);
        } else {
          const loadId = appendPointLoadToMember(m.id, clickRatio, brushVal, loadDirBrush);
          setSelectedLoad({ memberId: m.id, kind: 'p', loadId });
          dragInfoRef.current = { kind: 'place_load_p', memberId: m.id, loadId, val: brushVal, moved: false };
          setActiveDragKind('place_load_p');
        }
      } else if (tool === 'load_m0') {
        if (e.shiftKey) {
          removeNearestMomentLoad(m.id, clickRatio);
        } else {
          const loadId = appendMomentLoadToMember(m.id, clickRatio, brushVal);
          setSelectedLoad({ memberId: m.id, kind: 'm0', loadId });
          dragInfoRef.current = { kind: 'place_load_m0', memberId: m.id, loadId, val: brushVal, moved: false };
          setActiveDragKind('place_load_m0');
        }
      } else {
        if (e.shiftKey) {
          clearMemberDistLoads(m.id);
        } else {
          const w2Init = wEndBrush ?? brushVal;
          const loadId = applyDistLoadToMember(
            m.id,
            brushVal,
            w2Init,
            wSpanRange[0],
            wSpanRange[1],
            loadDirBrush
          );
          setSelectedLoad({ memberId: m.id, kind: 'w', loadId });
          dragInfoRef.current = {
            kind: 'place_scale_w',
            memberId: m.id,
            loadId,
            startClientX: e.clientX,
            startClientY: e.clientY,
            origW1: brushVal,
            origW2: w2Init,
            moved: false,
          };
          setActiveDragKind('place_scale_w');
        }
      }
      suppressClickRef.current = true;
    }
  };

  const handleMemberClick = (e: React.MouseEvent, m: FrameMember) => {
    e.stopPropagation();
    if (suppressClickRef.current) return;

    const n1 = model.nodes.find((n) => n.id === m.startId);
    const n2 = model.nodes.find((n) => n.id === m.endId);
    let clickRatio = 0.5;
    if (n1 && n2) {
      const { px, py } = clientToSvgAndSnap(e.clientX, e.clientY);
      const x1 = bounds.toPxX(n1.x);
      const y1 = bounds.toPxY(n1.y);
      const x2 = bounds.toPxX(n2.x);
      const y2 = bounds.toPxY(n2.y);
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len2 = dx * dx + dy * dy;
      if (len2 > 1) {
        const raw = ((px - x1) * dx + (py - y1) * dy) / len2;
        clickRatio = Math.round(Math.min(0.95, Math.max(0.05, raw)) * 20) / 20;
      }
    }

    if (tool === 'delete_item') {
      deleteMember(m.id);
      return;
    }

    const sup = supportToolToType(tool);
    if (sup && sup !== 'free') {
      let createdId = '';
      commitModel((prev) => {
        const res = splitMemberWithSupportNode(prev, m.id, clickRatio, sup, 0);
        createdId = res.createdNodeId;
        return res.nextModel;
      });
      if (createdId) setSelectedNodeId(createdId);
      return;
    }

    if (tool === 'hinge_release') {
      if (m.kind === 'truss') return;
      if (clickRatio < 0.5) {
        updateMember(m.id, { releaseStart: !m.releaseStart });
      } else {
        updateMember(m.id, { releaseEnd: !m.releaseEnd });
      }
      setSelectedMemberId(m.id);
      return;
    }
    if (tool === 'load_w') {
      setShowLoads(true);
      if (e.shiftKey) clearMemberDistLoads(m.id);
      else applyDistLoadToMember(m.id, brushVal, wEndBrush ?? brushVal, wSpanRange[0], wSpanRange[1], loadDirBrush);
      setSelectedMemberId(m.id);
      return;
    }
    if (tool === 'load_p') {
      setShowLoads(true);
      if (e.shiftKey) removeNearestPointLoad(m.id, clickRatio);
      else appendPointLoadToMember(m.id, clickRatio, brushVal, loadDirBrush);
      setSelectedMemberId(m.id);
      return;
    }
    if (tool === 'load_m0') {
      setShowLoads(true);
      if (e.shiftKey) removeNearestMomentLoad(m.id, clickRatio);
      else appendMomentLoadToMember(m.id, clickRatio, brushVal);
      setSelectedMemberId(m.id);
      return;
    }

    setSelectedMemberId(m.id);
    setSelectedNodeId('');
  };

  const DIAG_MAX_PX = 52 * Math.min(1.45, Math.max(0.75, zoomPct / 100));
  const maxValForOverlay =
    activeDiagram === 'bmd'
      ? Math.max(1e-3, solved.maxAbsM_kNm)
      : activeDiagram === 'sfd'
      ? Math.max(1e-3, solved.maxAbsV_kN)
      : Math.max(1e-3, solved.maxAbsN_kN);

  const deformPxFactor =
    solved.ok && solved.maxDisp_mm > 1e-6
      ? (deformScale / 100) * (54 / solved.maxDisp_mm) * (zoomPct / 100) * (activeDiagram === 'deformed' ? animPhase : 1)
      : 0;

  // Collision-Free Top-Layer Value Badge Layout (Reactions, Nodal Loads, Member Loads, Stress %, Diagram Peaks)
  const resolvedBadges = useMemo(() => {
    if (!showValues) return [];

    const hardRects: ObstacleRect[] = [];
    const softRects: ObstacleRect[] = [];
    const hudRects: ObstacleRect[] = narrow ? [{ cx: 32, cy: svgH - 28, w: 60, h: 48 }] : isExpanded
      ? [
          { cx: svgW / 2, cy: 36, w: svgW, h: 72 }, // Top floating HUD bar
          { cx: svgW / 2, cy: svgH - 28, w: svgW, h: 56 }, // Bottom floating status & telemetry bars
          { cx: svgW - 60, cy: svgH - 94, w: 110, h: 76 }, // Zoom / Fit stack
          { cx: 60, cy: svgH / 2, w: 116, h: 240 }, // Start floating layer/diagram dock
        ]
      : [
          { cx: svgW - 44, cy: 24, w: 86, h: 38 }, // Undo / Redo top-right buttons
          { cx: svgW - 50, cy: svgH - 60, w: 96, h: 68 }, // Zoom / Fit bottom-right stack
          { cx: 40, cy: svgH - 34, w: 62, h: 52 }, // Origin axis triad gizmo
        ];
    const segments: SegmentObstacle[] = [];
    const candidates: SvgBadgeCandidate[] = [];

    // 1. Node & Support obstacles + Nodal Loads + Reactions
    model.nodes.forEach((n) => {
      const px = bounds.toPxX(n.x);
      const py = bounds.toPxY(n.y);
      hardRects.push({ cx: px, cy: py, w: 20, h: 20 });
      softRects.push({ cx: px + 14, cy: py - 11, w: 18, h: 14 }); // node label n.label

      if (n.support !== 'free') {
        const visAngle = getSupportVisualAngle(n);
        const radSup = (visAngle * Math.PI) / 180;
        hardRects.push({
          cx: px + 12 * Math.sin(radSup),
          cy: py + 12 * Math.cos(radSup),
          w: 40,
          h: 32,
        });
      }

      if (showLoads && Math.abs(n.fx_kN) > 1e-3) {
        const dir = n.fx_kN > 0 ? 1 : -1;
        const lenF = Math.max(22, Math.min(40, Math.abs(n.fx_kN) * 0.65 + 14));
        const startX = px - dir * lenF;
        const text = `${n.fx_kN} kN`;
        const w = Math.max(28, text.length * 7.5 + 12);
        candidates.push({
          id: `n-fx-${n.id}`,
          text,
          textClass: 'fill-rose-700 dark:fill-rose-300',
          prefX: startX - dir * (w / 2 + 8),
          prefY: py - 12,
          anchorX: startX,
          anchorY: py,
          priority: 3,
        });
      }

      if (showLoads && Math.abs(n.fy_kN) > 1e-3) {
        const down = n.fy_kN < 0;
        const lenF = Math.max(22, Math.min(40, Math.abs(n.fy_kN) * 0.65 + 14));
        const startY = down ? py - lenF : py + lenF;
        candidates.push({
          id: `n-fy-${n.id}`,
          text: `${Math.abs(n.fy_kN)} kN`,
          textClass: 'fill-rose-700 dark:fill-rose-300',
          prefX: px,
          prefY: startY + (down ? -13 : 13),
          anchorX: px,
          anchorY: startY,
          priority: 3,
        });
      }

      if (showLoads && Math.abs(n.mz_kNm) > 1e-3) {
        candidates.push({
          id: `n-mz-${n.id}`,
          text: `${n.mz_kNm} kN·m`,
          textClass: 'fill-violet-700 dark:fill-violet-300',
          prefX: px,
          prefY: py - 24,
          anchorX: px,
          anchorY: py - 14,
          priority: 3,
        });
      }

      const nr = solved.ok ? solved.nodeResults[n.id] : undefined;
      if (solved.ok && nr && showReactions && n.support !== 'free') {
        if (Math.abs(nr.ry_kN) > 0.05) {
          const yBot = py + 41;
          candidates.push({
            id: `r-ry-${n.id}`,
            text: `Ry ${nr.ry_kN.toFixed(1)}`,
            textClass: 'fill-emerald-700 dark:fill-emerald-300',
            prefX: px,
            prefY: yBot + 12,
            anchorX: px,
            anchorY: yBot,
            priority: 4,
          });
        }
        if (Math.abs(nr.rx_kN) > 0.05) {
          const xInner = n.support === 'roller_x' ? px - 22 : px - 14;
          const xOuter = xInner - 21;
          const text = `Rx ${nr.rx_kN.toFixed(1)}`;
          const w = Math.max(28, text.length * 7.5 + 12);
          candidates.push({
            id: `r-rx-${n.id}`,
            text,
            textClass: 'fill-emerald-700 dark:fill-emerald-300',
            prefX: xOuter - w / 2 - 5,
            prefY: py + 6,
            anchorX: xOuter,
            anchorY: py + 6,
            priority: 4,
          });
        }
        if (Math.abs(nr.rmz_kNm) > 0.05) {
          const text = `M ${nr.rmz_kNm.toFixed(1)}`;
          const w = Math.max(28, text.length * 7.5 + 12);
          candidates.push({
            id: `r-rmz-${n.id}`,
            text,
            textClass: 'fill-emerald-700 dark:fill-emerald-300',
            prefX: px - 20 - w / 2,
            prefY: py - 18,
            anchorX: px - 12,
            anchorY: py - 10,
            priority: 4,
          });
        }
      }
    });

    // 2. Member segments, labels, Stress %, and Member Loads (w, P, M0)
    model.members.forEach((m) => {
      const n1 = model.nodes.find((n) => n.id === m.startId);
      const n2 = model.nodes.find((n) => n.id === m.endId);
      if (!n1 || !n2) return;

      const x1 = bounds.toPxX(n1.x);
      const y1 = bounds.toPxY(n1.y);
      const x2 = bounds.toPxX(n2.x);
      const y2 = bounds.toPxY(n2.y);
      const dxPx = x2 - x1;
      const dyPx = y2 - y1;
      const pxLen = Math.hypot(dxPx, dyPx) || 1;
      const uy = dyPx / pxLen;
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;

      segments.push({ x1, y1, x2, y2 });

      const distLoads = getMemberDistLoads(m);
      const pointLoads = getMemberPointLoads(m);
      const momentLoads = getMemberMomentLoads(m);
      const hasDist = distLoads.length > 0;
      const primaryWDir = distLoads[0]?.dir;
      const [primaryWDx, primaryWDy] = loadDirUnitScreen(primaryWDir, dxPx, dyPx);

      if (activeDiagram !== 'stress') {
        const labelOffsetX = showLoads && hasDist ? primaryWDx * 14 : Math.abs(uy) > 0.5 ? 12 : 0;
        const labelOffsetY = showLoads && hasDist ? primaryWDy * 14 : Math.abs(uy) > 0.5 ? 4 : 13;
        softRects.push({ cx: mx + labelOffsetX, cy: my + labelOffsetY, w: 24, h: 14 });
      }

      const mr = solved.ok ? solved.memberResults.find((r) => r.memberId === m.id) : undefined;
      if (activeDiagram === 'stress' && mr) {
        const isRc = mr.stressCheckKind === 'rc_elastic_only_unchecked';
        const util = mr.utilizationPct;
        candidates.push({
          id: `m-stress-${m.id}`,
          text: isRc
            ? uiLang === 'fa'
              ? 'RC (الاستیک)'
              : 'RC (Elastic)'
            : `${util.toFixed(0)}% σ/σ_ref`,
          textClass: isRc
            ? 'fill-slate-600 dark:fill-slate-300'
            : util > 100
            ? 'fill-rose-600 dark:fill-rose-400'
            : util > 75
            ? 'fill-amber-600 dark:fill-amber-300'
            : 'fill-teal-700 dark:fill-teal-300',
          prefX: mx,
          prefY: my - 15,
          anchorX: mx,
          anchorY: my,
          priority: 2,
        });
      }

      if (showLoads) {
        distLoads.forEach((dl) => {
          const w1 = dl.w1_kNm;
          const w2 = dl.w2_kNm ?? w1;
          const sr = dl.startRatio ?? 0;
          const er = dl.endRatio ?? 1;
          const [wDx, wDy] = loadDirUnitScreen(dl.dir, dxPx, dyPx);
          const span = Math.max(0.05, er - sr);
          const tCandidates = [0.5, 0.25, 0.75, 0.15, 0.85].map((f) => sr + span * f);
          let bestT = (sr + er) / 2;
          let bestClear = -1;
          for (const tc of tCandidates) {
            let clr = 1;
            pointLoads.forEach((pl) => {
              clr = Math.min(clr, Math.abs(tc - pl.ratio));
            });
            momentLoads.forEach((ml) => {
              clr = Math.min(clr, Math.abs(tc - ml.ratio));
            });
            if (clr > bestClear) {
              bestClear = clr;
              bestT = tc;
            }
            if (pointLoads.length === 0 && momentLoads.length === 0) break;
          }
          const frac = (bestT - sr) / span;
          const [h1, h2] = distLoadVisualHeights(w1, w2);
          const ht = h1 + (h2 - h1) * frac;
          const bx = x1 + dxPx * bestT;
          const by = y1 + dyPx * bestT;
          const ax = bx - wDx * ht;
          const ay = by - wDy * ht;
          const baseText = Math.abs(w1 - w2) < 1e-3 ? `${w1} kN/m` : `${w1}→${w2} kN/m`;
          const rangeSuffix = sr > 0.01 || er < 0.99 ? ` (${Math.round(sr * 100)}–${Math.round(er * 100)}%)` : '';
          candidates.push({
            id: `m-w-${m.id}-${dl.id}`,
            text: `${baseText}${rangeSuffix}`,
            textClass: 'fill-amber-700 dark:fill-amber-300',
            prefX: ax - wDx * 12,
            prefY: ay - wDy * 12,
            anchorX: ax,
            anchorY: ay,
            priority: 2,
          });
        });

        pointLoads.forEach((pl) => {
          const [pDx, pDy] = loadDirUnitScreen(pl.dir, dxPx, dyPx);
          const bx = x1 + dxPx * pl.ratio;
          const by = y1 + dyPx * pl.ratio;
          const signP = pl.p_kN >= 0 ? 1 : -1;
          const lenP = Math.max(22, Math.min(40, Math.abs(pl.p_kN) * 0.7 + 14));
          const sx = bx - pDx * signP * lenP;
          const sy = by - pDy * signP * lenP;
          candidates.push({
            id: `m-p-${m.id}-${pl.id}`,
            text: `${pl.p_kN} kN`,
            textClass: 'fill-rose-700 dark:fill-rose-300',
            prefX: sx - pDx * signP * 13,
            prefY: sy - pDy * signP * 13,
            anchorX: sx,
            anchorY: sy,
            priority: 2,
          });
        });

        momentLoads.forEach((ml) => {
          const cx = x1 + dxPx * ml.ratio;
          const cy = y1 + dyPx * ml.ratio;
          candidates.push({
            id: `m-m0-${m.id}-${ml.id}`,
            text: `${ml.m0_kNm} kN·m`,
            textClass: 'fill-violet-700 dark:fill-violet-300',
            prefX: cx,
            prefY: cy - 23,
            anchorX: cx,
            anchorY: cy - 11,
            priority: 2,
          });
        });
      }
    });

    // 3. Diagram Peak Badges (deduplicated at shared joints)
    if (solved.ok && (activeDiagram === 'bmd' || activeDiagram === 'sfd' || activeDiagram === 'afd')) {
      const signFlip = activeDiagram === 'bmd' ? -1 : 1;
      const recordedPeaks: { x: number; y: number; absVal: number }[] = [];

      solved.memberResults.forEach((mr) => {
        if (mr.stations.length < 2) return;
        const angle = (mr.angleDeg * Math.PI) / 180;
        const nxScreen = -Math.sin(angle);
        const nyScreen = -Math.cos(angle);

        let peakVal = 0;
        let peakPxX = 0;
        let peakPxY = 0;

        mr.stations.forEach((st) => {
          const val = activeDiagram === 'bmd' ? st.M_kNm : activeDiagram === 'sfd' ? st.V_kN : st.N_kN;
          const offset = (val / maxValForOverlay) * DIAG_MAX_PX * signFlip;
          const sx = bounds.toPxX(st.x) + nxScreen * offset;
          const sy = bounds.toPxY(st.y) + nyScreen * offset;
          if (Math.abs(val) >= Math.abs(peakVal)) {
            peakVal = val;
            peakPxX = sx;
            peakPxY = sy;
          }
        });

        if (Math.abs(peakVal) <= 0.05) return;

        // Avoid duplicate identical corner values where two members meet at a joint
        const isDuplicateCorner = recordedPeaks.some(
          (rp) => Math.hypot(rp.x - peakPxX, rp.y - peakPxY) < 24 && Math.abs(rp.absVal - Math.abs(peakVal)) < 0.2
        );
        if (isDuplicateCorner) return;
        recordedPeaks.push({ x: peakPxX, y: peakPxY, absVal: Math.abs(peakVal) });

        const outSign = peakVal * signFlip >= 0 ? 1 : -1;
        const prefX = peakPxX + nxScreen * outSign * 14;
        const prefY = peakPxY + nyScreen * outSign * 14;
        const peakTextCls =
          activeDiagram === 'bmd'
            ? 'fill-rose-700 dark:fill-rose-300'
            : activeDiagram === 'sfd'
            ? 'fill-sky-700 dark:fill-sky-300'
            : peakVal >= 0
            ? 'fill-teal-700 dark:fill-teal-300'
            : 'fill-amber-700 dark:fill-amber-300';

        const peakLabel =
          activeDiagram === 'afd'
            ? `${peakVal >= 0 ? '+' : ''}${peakVal.toFixed(1)} ${peakVal >= 0 ? 'T' : 'C'}`
            : peakVal.toFixed(1);

        candidates.push({
          id: `diag-${mr.memberId}`,
          text: peakLabel,
          textClass: peakTextCls,
          prefX,
          prefY,
          anchorX: peakPxX,
          anchorY: peakPxY,
          priority: 1,
        });
      });
    }

    return resolveSvgBadgePositions(candidates, hardRects, hudRects, softRects, segments, svgW, svgH);
  }, [activeDiagram, bounds, maxValForOverlay, model.members, model.nodes, showLoads, showReactions, showValues, solved, DIAG_MAX_PX, svgW, svgH, isExpanded, narrow]);

  // Dynamic numbered axis grid based on camera scale
  const gridLines = useMemo(() => {
    const step = camera.pxPerM >= 42 ? 1 : camera.pxPerM >= 18 ? 2 : camera.pxPerM >= 8 ? 5 : camera.pxPerM >= 4 ? 10 : camera.pxPerM >= 2 ? 20 : 50;
    const minWorldX = bounds.toWorldX(0);
    const maxWorldX = bounds.toWorldX(svgW);
    const minWorldY = bounds.toWorldY(svgH);
    const maxWorldY = bounds.toWorldY(0);
    const gx0 = Math.floor(minWorldX / step) * step;
    const gx1 = Math.ceil(maxWorldX / step) * step;
    const gy0 = Math.floor(minWorldY / step) * step;
    const gy1 = Math.ceil(maxWorldY / step) * step;
    const xs: number[] = [];
    const ys: number[] = [];
    for (let x = gx0; x <= gx1; x += step) xs.push(x);
    for (let y = gy0; y <= gy1; y += step) ys.push(y);
    return { xs, ys };
  }, [bounds, camera.pxPerM, svgW, svgH]);

  const activePresetMeta =
    presetId === 'custom_blank'
      ? BLANK_STARTER_MODEL
      : FRAME_2D_PRESETS.find((p) => p.id === presetId);

  const isPureStructure = activeDiagram === 'none' && !showLoads && !showReactions;

  const togglePureStructure = () => {
    if (isPureStructure) {
      setShowLoads(true);
      setShowReactions(true);
    } else {
      setActiveDiagram('none');
      setShowLoads(false);
      setShowReactions(false);
    }
  };

  const selectCadTool = (id: CanvasTool) => {
    setLayersOpen(false);
    setTool(id);
    setPendingStartNodeId(null);
    setOpenMenu(null);
    if (id === 'add_node' || id === 'add_frame' || id === 'add_truss' || id === 'hinge_release') {
      setToolGroup('draw');
    } else if (id.startsWith('sup_')) {
      setToolGroup('support');
    } else if (id.startsWith('load_')) {
      setToolGroup('load');
      setShowLoads(true);
    } else if (id === 'select' || id === 'pan' || id === 'delete_item') {
      setToolGroup('select');
    }
  };

  const isMemberMenuActive = tool === 'add_frame' || tool === 'add_truss' || tool === 'hinge_release';
  const isDrawGroupActive = isMemberMenuActive || tool === 'add_node';
  const isSupportMenuActive =
    tool === 'sup_fixed' || tool === 'sup_pin' || tool === 'sup_roller_y' || tool === 'sup_roller_x' || tool === 'sup_spring' || tool === 'sup_free';
  const isLoadMenuActive =
    tool === 'load_fy' || tool === 'load_fx' || tool === 'load_mz' || tool === 'load_w' || tool === 'load_p' || tool === 'load_m0';

  const modes = isDrawGroupActive ? drawTools : isSupportMenuActive ? supportTools : isLoadMenuActive ? loadQuickModes : null;
  const toolHint = useMemo(() => {
    if (narrow) {
      if (tool === 'add_frame' || tool === 'add_truss') {
        return pendingStartNodeId
          ? (fa ? 'انتهای عضو را روی بوم بزن.' : 'Tap the end of the element.')
          : (fa ? 'از نقطهٔ شروع تا انتهای عضو بکش یا دو سر آن را به‌ترتیب بزن.' : 'Drag between two points or tap the two ends in sequence.');
      }
      if (tool === 'pan') return fa ? 'برای جابه‌جایی، بوم را بکش.' : 'Drag to move the canvas.';
      if (isLoadMenuActive) {
        const nodeLoad = tool === 'load_fx' || tool === 'load_fy' || tool === 'load_mz';
        const units = tool === 'load_w' ? 'kN/m' : tool === 'load_mz' || tool === 'load_m0' ? 'kN·m' : 'kN';
        const value = (tool === 'load_fy' ? -brushVal : brushVal) + ' ' + units;
        return fa
          ? `برای اعمال بار \u2066${value}\u2069 روی ${nodeLoad ? 'گره' : 'عضو'} بزن. برای تغییر مقدار، «تنظیم بار» را باز کن.`
          : `Tap a ${nodeLoad ? 'node' : 'member'} to apply ${value}. Change the value in Load setup.`;
      }
    }
    switch (tool) {
      case 'select':
        if (selectedLoad?.kind === 'w') {
          return uiLang === 'fa'
            ? 'بار گسترده انتخاب شد — دستگیره چپ/راست: تغییر طول روی دهانه · لبه/گوشه بالا: تغییر ارتفاع و شدت (w₁/w₂) · کشیدن بدنه: جابه‌جایی بازه · Delete: حذف'
            : 'Dist. load selected — Side grips: resize span length · Top edge/corners: scale intensity (w₁/w₂) · Drag body: slide span · Delete: remove';
        }
        return uiLang === 'fa'
          ? 'انتخاب/جابجایی: روی بار گسترده کلیک کنید تا دستگیره‌های طول و شدت نمایان شوند؛ گره، عضو، تکیه‌گاه یا بارها (w/P/M₀) را بکشید؛ اسکرول = زوم.'
          : 'Select / Drag: click any distributed load to resize length & width, or drag nodes, members, support body, and P/M₀ handles · Scroll zooms.';
      case 'pan':
        return uiLang === 'fa'
          ? 'جابجایی بوم: صفحه را با ماوس بکشید؛ اسکرول = زوم دقیق روی نشانگر.'
          : 'Pan View: drag anywhere on the canvas · Scroll zooms toward cursor.';
      case 'add_node':
        return uiLang === 'fa'
          ? 'افزودن گره: روی شبکه یا عضو کلیک کنید تا گره ایجاد شود.'
          : 'Add Node: click anywhere on grid or along a member.';
      case 'add_frame':
      case 'add_truss':
        return pendingStartNodeId
          ? uiLang === 'fa'
            ? 'نقطه یا گره دوم را انتخاب کنید تا عضو متصل شود (Esc = لغو).'
            : 'Click or release on end grid point / node to finish member.'
          : uiLang === 'fa'
          ? 'ترسیم عضو: روی بوم یا گره کلیک-درگ یا کلیک-کلیک کنید.'
          : 'Draw Member: click-drag or click-click across nodes/grid.';
      case 'hinge_release':
        return uiLang === 'fa'
          ? 'مفصل داخلی (M=0): روی نیمه ابتدا یا انتهای عضو کلیک کنید.'
          : 'Add Internal Pin/Hinge: click start or end half of a frame element.';
      case 'delete_item':
        return uiLang === 'fa'
          ? 'پاک‌کن: روی هر گره، عضو، تکیه‌گاه، مفصل یا بار (w/P/M₀/F) کلیک کنید تا حذف شود.'
          : 'Eraser: click any node, member, support, hinge, or load to delete it.';
      case 'sup_fixed':
      case 'sup_pin':
      case 'sup_roller_y':
      case 'sup_roller_x':
      case 'sup_spring':
        return uiLang === 'fa'
          ? 'تکیه‌گاه جدید: روی گره، روی هر نقطه از عضو یا هر جای صفحه کلیک کنید تا نصب شود.'
          : 'Place Support: click a node, any point on a member, or empty grid.';
      case 'sup_free':
        return uiLang === 'fa'
          ? 'حذف تکیه‌گاه: روی گره یا تکیه‌گاه کلیک کنید تا آزاد شود.'
          : 'Remove Support: click any supported node or support symbol.';
      case 'load_fy':
      case 'load_fx':
      case 'load_mz':
        return uiLang === 'fa'
          ? `اعمال بار گره‌ای (${brushVal}): برچسب بار بالا را روی گره بکشید یا مستقیم روی گره کلیک/درگ کنید (Shift+کلیک = حذف).`
          : `Nodal Load (${brushVal}): drag the load chip onto a node or click/drag directly on a node (Shift+Click clears).`;
      case 'load_w':
        return uiLang === 'fa'
          ? `بار گسترده (${brushVal} kN/m): برچسب بار را روی عضو بکشید یا مستقیم روی عضو کلیک/درگ کنید (Shift+کلیک = حذف).`
          : `Distributed Load (${brushVal} kN/m): drag load chip onto a member or click/drag on a member (Shift+Click clears).`;
      case 'load_p':
        return uiLang === 'fa'
          ? `بار نقطه‌ای (${brushVal} kN): روی عضو کلیک یا درگ کنید تا در موقعیت دلخواه بنشیند (یا برچسب بالا را روی عضو بکشید).`
          : `Point Load (${brushVal} kN): click/drag along a member or drag the load chip onto any member.`;
      case 'load_m0':
        return uiLang === 'fa'
          ? `ممان عضو (${brushVal} kN·m): روی عضو کلیک یا درگ کنید تا ممان روی دهانه جابجا و نصب شود.`
          : `Member Moment (${brushVal} kN·m): click/drag along a member or drop the load chip onto it.`;
    }
  }, [tool, pendingStartNodeId, brushVal, uiLang, selectedLoad, narrow, isLoadMenuActive]);

  const cadToolDockBody = (
    <div
      ref={ribbonRef}
      data-frame-tools=""
      className={
        isExpanded
          ? 'flex flex-wrap items-center justify-center gap-1.5 bg-white/92 dark:bg-[#0F191E]/92 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 rounded-2xl shadow-xl px-2 py-1.5 max-w-[calc(100vw-20px)]'
          : 'flex flex-wrap items-center justify-between gap-2 bg-slate-100 dark:bg-[#172126] border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 sm:px-3 py-2'
      }
    >
      <div className="flex items-center gap-1 overflow-x-auto max-w-full pb-0.5 sm:pb-0">
        {/* Select / Move */}
        <button
 type="button"
 onClick={() => selectCadTool('select')}
 title={uiLang === 'fa' ? 'انتخاب و کشیدن' : 'Select & Drag'}
 className={`min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
 tool === 'select'
 ? 'bg-teal-700 text-white shadow-sm'
 : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
 }`}
 >
          <MousePointerClick className="w-4 h-4 shrink-0" />
          <span>{uiLang === 'fa' ? 'انتخاب' : 'Select'}</span>
        </button>

        {/* Pan */}
        <button
 type="button"
 onClick={() => selectCadTool('pan')}
 title={uiLang === 'fa' ? 'جابجایی بوم' : 'Pan View'}
 className={`min-h-[40px] px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
 tool === 'pan'
 ? 'bg-teal-700 text-white shadow-sm'
 : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
 }`}
 >
          <Hand className="w-4 h-4 shrink-0" />
          <span className="lg:hidden">{uiLang === 'fa' ? 'بوم' : 'Pan'}</span>
        </button>

        <span className="w-px h-5 bg-slate-300 dark:bg-slate-700 mx-0.5 shrink-0" />

        {/* Draw Group (Member / Node / Hinge) */}
        <button
 type="button"
 onClick={() => {
 if (!isDrawGroupActive) {
 selectCadTool('add_frame');
 } else {
 setToolGroup((g) => (g === 'draw' ? 'select' : 'draw'));
 }
 }}
 title={uiLang === 'fa' ? 'رسم عضو، گره و مفصل' : 'Draw Members, Nodes & Hinges'}
 className={`min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
 isDrawGroupActive || toolGroup === 'draw'
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white shadow-sm'
 : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
 }`}
 >
          <CadSvgIcon kind="member" />
          <span>{uiLang === 'fa' ? 'ترسیم' : 'Draw'}</span>
        </button>

        {/* Supports Group */}
        <button
 type="button"
 onClick={() => {
 if (!isSupportMenuActive) {
 selectCadTool('sup_pin');
 } else {
 setToolGroup((g) => (g === 'support' ? 'select' : 'support'));
 }
 }}
 title={uiLang === 'fa' ? 'تکیه‌گاه‌ها' : 'Supports'}
 className={`min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
 isSupportMenuActive || toolGroup === 'support'
 ? 'bg-teal-700 text-white shadow-sm'
 : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
 }`}
 >
          <CadSvgIcon kind="fixed" />
          <span>{uiLang === 'fa' ? 'تکیه‌گاه' : 'Support'}</span>
        </button>

        {/* Loads & Moments Group */}
        <button
 type="button"
 onClick={() => {
 if (!isLoadMenuActive) {
 selectCadTool('load_p');
 } else {
 setToolGroup((g) => (g === 'load' ? 'select' : 'load'));
 }
 }}
 title={uiLang === 'fa' ? 'بارها و ممان‌ها' : 'Loads & Moments'}
 className={`min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
 isLoadMenuActive || toolGroup === 'load'
 ? 'bg-rose-600 text-white shadow-sm'
 : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
 }`}
 >
          <CadSvgIcon kind="point_load" />
          <span>{fa ? (narrow ? 'بار' : 'بار / ممان') : 'Loads'}</span>
        </button>

        {/* Eraser */}
        <button
 type="button"
 onClick={() => selectCadTool('delete_item')}
 title={uiLang === 'fa' ? 'حذف گره، عضو، تکیه‌گاه یا بار با لمس/کلیک' : 'Eraser'}
 className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
 tool === 'delete_item'
 ? 'bg-rose-600 text-white shadow-sm'
 : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
 }`}
 >
          <Eraser className="w-4 h-4 shrink-0" />
          <span>{uiLang === 'fa' ? 'پاک‌کن' : 'Erase'}</span>
        </button>
      </div>

      {/* Snap Step & Mobile Inspector Shortcut */}
      <div hidden={narrow} className="flex items-center gap-1.5 shrink-0">
        <div className="flex items-center gap-1 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 px-2 py-1.5 rounded-lg text-[11px] min-h-[36px]">
          <span className="text-slate-500 dark:text-slate-400">
            {uiLang === 'fa' ? 'گرید:' : 'Grid:'}
          </span>
          <select
            value={snapStep}
            onChange={(e) => setSnapStep(Number(e.target.value))}
            dir="ltr"
            className="bg-transparent font-mono-tabular font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <option value={0.25}>0.25m</option>
            <option value={0.5}>0.5m</option>
            <option value={1}>1.0m</option>
          </select>
        </div>

        {!isExpanded && (
          <button
 type="button"
 onClick={() => inspectorSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
 className="xl:hidden min-h-[36px] px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-teal-700 dark:text-teal-300 flex items-center gap-1 cursor-pointer whitespace-nowrap"
 >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{uiLang === 'fa' ? 'جدول/ویرایش' : 'Inspector'}</span>
          </button>
        )}
      </div>
    </div>
  );

  const contextualActionBars = (
    <>
          {/* Tier 2 Draw Sub-Ribbon (Inline, Mobile-Friendly 1-Tap Chips) */}
          {!narrow && (isDrawGroupActive || toolGroup === 'draw') && (
            <div
              className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs ${
                isExpanded
                  ? 'bg-white/94 dark:bg-[#131D22]/94 backdrop-blur-md border border-amber-300/80 dark:border-amber-700/70 shadow-xl'
                  : 'bg-amber-50/75 dark:bg-[#1D1912] border border-amber-200/80 dark:border-amber-900/50'
              }`}
            >
              <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-0.5 sm:pb-0">
                {drawTools.map((item) => {
                  const active = tool === item.id;
                  return (
                    <button
 key={item.id}
 type="button"
 onClick={() => selectCadTool(item.id)}
 className={`min-h-[38px] px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
 active
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white shadow-sm'
 : 'bg-white dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
 }`}
 >
                      <CadSvgIcon kind={item.icon} />
                      <span>{uiLang === 'fa' ? item.fa : item.en}</span>
                    </button>
                  );
                })}
              </div>
              <button
 type="button"
 onClick={() => selectCadTool('select')}
 className="min-h-[34px] px-2.5 py-1 rounded-lg bg-teal-700 text-white text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
 >
                {uiLang === 'fa' ? 'اتمام رسم' : 'Done'}
              </button>
            </div>
          )}

          {/* Tier 2 Support Sub-Ribbon (Inline 1-Tap Chips — No Clipped Popovers) */}
          {!narrow && (isSupportMenuActive || toolGroup === 'support') && (
            <div
              className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs ${
                isExpanded
                  ? 'bg-white/94 dark:bg-[#131D22]/94 backdrop-blur-md border border-teal-300/80 dark:border-teal-700/70 shadow-xl'
                  : 'bg-teal-50/75 dark:bg-[#101C20] border border-teal-200/80 dark:border-teal-900/50'
              }`}
            >
              <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-0.5 sm:pb-0">
                {supportTools.map((item) => {
                  const active = tool === item.id;
                  return (
                    <button
 key={item.id}
 type="button"
 onClick={() => selectCadTool(item.id)}
 className={`min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
 active
 ? item.id === 'sup_free'
 ? 'bg-rose-600 text-white shadow-sm'
 : 'bg-teal-700 text-white shadow-sm'
 : 'bg-white dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
 }`}
 >
                      {item.id === 'sup_free' ? <Trash2 className="w-3.5 h-3.5 text-rose-500" /> : <CadSvgIcon kind={item.icon} />}
                      <span>{uiLang === 'fa' ? item.fa : item.en}</span>
                    </button>
                  );
                })}
              </div>
              <button
 type="button"
 onClick={() => selectCadTool('select')}
 className="min-h-[34px] px-2.5 py-1 rounded-lg bg-teal-700 text-white text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
 >
                {uiLang === 'fa' ? 'انتخاب' : 'Select'}
              </button>
            </div>
          )}

          {/* Pro Load Studio Contextual Floating Bar */}
          {isLoadMenuActive && (!narrow || layersOpen) && (() => {
            const loadToolKey = tool as typeof loadQuickModes[number]['id'];
            const chipIconKind: 'point_load' | 'udl' | 'moment' =
              tool === 'load_w' ? 'udl' : tool === 'load_m0' || tool === 'load_mz' ? 'moment' : 'point_load';
            const chipColorCls =
              tool === 'load_w'
                ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-400'
                : tool === 'load_m0' || tool === 'load_mz'
                ? 'bg-violet-600 hover:bg-violet-700 text-white border-violet-500'
                : 'bg-rose-600 hover:bg-rose-700 text-white border-rose-500';
            const effW2 = wEndBrush ?? brushVal;
            const spanTag =
              tool === 'load_w' && (wSpanRange[0] > 0.01 || wSpanRange[1] < 0.99)
                ? ` (${Math.round(wSpanRange[0] * 100)}–${Math.round(wSpanRange[1] * 100)}%)`
                : '';
            const chipLabel =
              tool === 'load_w'
                ? (Math.abs(brushVal - effW2) < 1e-3 ? `w = ${brushVal}` : `w = ${brushVal}→${effW2}`) + ` kN/m${spanTag}`
                : tool === 'load_p'
                ? `P = ${brushVal} kN`
                : tool === 'load_m0'
                ? `M₀ = ${brushVal} kN·m`
                : tool === 'load_fy'
                ? `Fy = ${-brushVal > 0 ? `+${-brushVal}` : -brushVal} kN`
                : tool === 'load_fx'
                ? `Fx = ${brushVal} kN`
                : `Mz = ${brushVal} kN·m`;
            const isMemberTarget = tool === 'load_w' || tool === 'load_p' || tool === 'load_m0';

            return (
              <div
                className={`flex flex-col gap-2 rounded-xl px-2.5 sm:px-3 py-2 text-xs ${
                  isExpanded
                    ? 'bg-white/94 dark:bg-[#131D22]/94 backdrop-blur-md border border-rose-300/80 dark:border-rose-800/70 shadow-xl'
                    : 'bg-rose-50/75 dark:bg-[#1A161B] border border-rose-200/80 dark:border-rose-900/40'
                }`}
              >
                {/* Top row: Quick load-type tabs + Stamp onto Selected Member + Done */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div hidden={narrow} className="flex items-center gap-1 overflow-x-auto max-w-full bg-white/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/80 rounded-lg p-0.5">
                    {loadQuickModes.map((qm) => {
                      const active = tool === qm.id;
                      const activeCls =
                        qm.id === 'load_w'
                          ? 'bg-amber-500 text-white shadow-sm'
                          : qm.id === 'load_m0' || qm.id === 'load_mz'
                          ? 'bg-violet-600 text-white shadow-sm'
                          : 'bg-rose-600 text-white shadow-sm';
                      return (
                        <button
 key={qm.id}
 type="button"
 onClick={() => selectCadTool(qm.id)}
 className={`min-h-[34px] px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
 active
 ? activeCls
 : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
 }`}
 >
                          {uiLang === 'fa' ? qm.fa : qm.en}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isMemberTarget && activeMember && (
                      <button
 type="button"
 onClick={() => {
 setShowLoads(true);
 if (tool === 'load_p') {
 const r = nextFreeLoadRatio(getMemberPointLoads(activeMember).map((l) => l.ratio));
 appendPointLoadToMember(activeMember.id, r, brushVal, loadDirBrush);
 } else if (tool === 'load_m0') {
 const r = nextFreeLoadRatio(getMemberMomentLoads(activeMember).map((l) => l.ratio));
 appendMomentLoadToMember(activeMember.id, r, brushVal);
 } else {
 applyDistLoadToMember(
 activeMember.id,
 brushVal,
 wEndBrush ?? brushVal,
 wSpanRange[0],
 wSpanRange[1],
 loadDirBrush,
 true
 );
 }
 }}
 className="min-h-[34px] px-2.5 py-1 rounded-md bg-white dark:bg-slate-800 border border-teal-600/50 dark:border-teal-500/50 text-teal-700 dark:text-teal-300 text-[11px] font-semibold cursor-pointer hover:bg-teal-50 dark:hover:bg-teal-950/40 whitespace-nowrap flex items-center gap-1"
 >
                        <Plus className="w-3.5 h-3.5" />
                        <span>
                          {uiLang === 'fa' ? `افزودن به ${activeMember.label}` : `Add to ${activeMember.label}`}
                        </span>
                      </button>
                    )}
                    <button
 type="button"
 onClick={() => selectCadTool('select')}
 className="min-h-[34px] px-2.5 py-1 rounded-md bg-teal-700 text-white text-[11px] font-semibold cursor-pointer whitespace-nowrap"
 >
                      {uiLang === 'fa' ? 'انتخاب' : 'Done'}
                    </button>
                  </div>
                </div>

                {/* Bottom row: Draggable Load Chip + Steppers + Direction + W Span/Trapezoid */}
                <div className="flex flex-wrap items-center gap-2">
                  {/* Draggable Load Token (Touch + Pointer Friendly) */}
                  <button
 type="button"
 onPointerDown={(e) => {
 if (e.button === 2) return;
 e.preventDefault();
 setShowLoads(true);
 dragInfoRef.current = {
 kind: 'drop_palette_load',
 loadTool: loadToolKey,
 val: brushVal,
 moved: true,
 };
 setActiveDragKind('drop_palette_load');
 setLoadDragPreview({
 loadTool: loadToolKey,
 val: brushVal,
 clientX: e.clientX,
 clientY: e.clientY,
 overSvg: false,
 wx: 0,
 wy: 0,
 snapNodeId: null,
 memberSnap: null,
 });
 }}
 title={
 uiLang === 'fa'
 ? isMemberTarget
 ? 'این نشان را بکشید یا مستقیم روی عضو لمس/کلیک کنید'
 : 'این نشان را روی گره بکشید یا گره را لمس کنید'
 : isMemberTarget
 ? 'Drag onto any member or tap directly on a member'
 : 'Drag onto any node or tap a node'
 }
 className={`touch-none min-h-[38px] px-2.5 py-1 rounded-lg border shadow-sm font-mono-tabular font-bold flex items-center gap-1.5 cursor-grab active:cursor-grabbing select-none transition-transform active:scale-95 whitespace-nowrap ${chipColorCls}`}
 >
                    <CadSvgIcon kind={chipIconKind} />
                    <span dir="ltr">{chipLabel}</span>
                    <span className="text-[10px] font-sans opacity-90 bg-black/15 px-1.5 py-0.5 rounded">
                      {uiLang === 'fa' ? 'بکشید' : 'Drag'}
                    </span>
                  </button>

                  {/* Primary Magnitude Input with −5 / +5 Steppers */}
                  <div className="flex items-center gap-1 font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap" dir="ltr">
                    <span className="text-[11px]">{tool === 'load_w' ? 'w₁:' : tool === 'load_m0' || tool === 'load_mz' ? 'M:' : 'P:'}</span>
                    <button
 type="button"
 onClick={() => setBrushVal((v) => v - 5)}
 aria-label="Decrease load by 5"
 className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-md bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
 >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="number"
                      step="5"
                      dir="ltr"
                      value={brushVal}
                      onChange={(e) => setBrushVal(Number(e.target.value) || 0)}
                      className="w-16 min-h-[34px] px-2 py-1 text-center rounded-md bg-white dark:bg-[#122333] border border-slate-300 dark:border-slate-700 font-mono-tabular font-bold text-slate-900 dark:text-white"
                    />
                    <button
 type="button"
 onClick={() => setBrushVal((v) => v + 5)}
 aria-label="Increase load by 5"
 className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-md bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
 >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Optional w2 (Trapezoidal/Triangular) for load_w */}
                  {tool === 'load_w' && (
                    <label className="flex items-center gap-1 font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap" dir="ltr">
                      <span>w₂:</span>
                      <input
                        type="number"
                        step="5"
                        dir="ltr"
                        placeholder={String(brushVal)}
                        value={wEndBrush ?? ''}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setWEndBrush(raw === '' ? null : Number(raw) || 0);
                        }}
                        className="w-16 min-h-[34px] px-2 py-1 rounded-md bg-white dark:bg-[#122333] border border-slate-300 dark:border-slate-700 font-mono-tabular font-bold text-slate-900 dark:text-white"
                      />
                    </label>
                  )}

                  {/* Quick Magnitudes */}
                  <div className="flex items-center gap-1" dir="ltr">
                    {[10, 20, 35, 50, -20].map((v) => (
                      <button
 key={v}
 type="button"
 onClick={() => setBrushVal(v)}
 className={`px-2 py-0.5 rounded font-mono-tabular text-[11px] cursor-pointer ${
 brushVal === v
 ? 'bg-rose-600 text-white'
 : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
 }`}
 >
                        {v}
                      </button>
                    ))}
                  </div>

                  {/* Direction Switcher for P / w */}
                  {(tool === 'load_p' || tool === 'load_w') && (
                    <div className="flex items-center gap-1 bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5">
                      {(
                        [
                          { id: 'auto', fa: 'خودکار', en: 'Auto' },
                          { id: 'gravity', fa: '↓ ثقلی', en: '↓ Grav' },
                          { id: 'global_x', fa: '→ افقی', en: '→ Horz' },
                          { id: 'local_n', fa: '⊥ عمود', en: '⊥ Norm' },
                        ] as const
                      ).map((d) => (
                        <button
 key={d.id}
 type="button"
 onClick={() => setLoadDirBrush(d.id)}
 className={`px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer whitespace-nowrap ${
 loadDirBrush === d.id
 ? 'bg-teal-700 text-white'
 : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
 }`}
 >
                          {uiLang === 'fa' ? d.fa : d.en}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Span Range Presets for Distributed Load w */}
                  {tool === 'load_w' && (
                    <div className="flex items-center gap-1 bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5">
                      {(
                        [
                          { range: [0, 1] as [number, number], fa: 'کل دهانه', en: 'Full' },
                          { range: [0, 0.5] as [number, number], fa: 'نیمه ۱', en: 'Left 50%' },
                          { range: [0.5, 1] as [number, number], fa: 'نیمه ۲', en: 'Right 50%' },
                          { range: [0.25, 0.75] as [number, number], fa: 'میانی', en: 'Mid 50%' },
                        ]
                      ).map((sp) => {
                        const active =
                          Math.abs(wSpanRange[0] - sp.range[0]) < 0.01 && Math.abs(wSpanRange[1] - sp.range[1]) < 0.01;
                        return (
                          <button
 key={sp.en}
 type="button"
 onClick={() => setWSpanRange(sp.range)}
 className={`px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer whitespace-nowrap ${
 active
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white'
 : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
 }`}
 >
                            {uiLang === 'fa' ? sp.fa : sp.en}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {activeDiagram === 'deformed' && (
            <div
              className={`flex items-center gap-3 text-xs rounded-xl px-3 py-2 ${
                isExpanded
                  ? 'bg-white/92 dark:bg-[#0F191E]/92 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 shadow-xl'
                  : 'bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800'
              }`}
            >
              <button
 type="button"
 onClick={() => setIsAnimating((v) => !v)}
 className="px-2.5 py-1 rounded-md bg-teal-700 text-white font-semibold flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
 >
                {isAnimating ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{isAnimating ? (uiLang === 'fa' ? 'توقف' : 'Pause') : uiLang === 'fa' ? 'پخش نوسان' : 'Animate'}</span>
              </button>
              <SlidersHorizontal className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
              <span className="text-slate-600 dark:text-slate-300 whitespace-nowrap">
                {uiLang === 'fa' ? 'بزرگنمایی' : 'Scale'}
              </span>
              <input
                type="range"
                min={10}
                max={120}
                step={5}
                value={deformScale}
                onChange={(e) => setDeformScale(Number(e.target.value))}
                className="w-32 sm:w-44 accent-teal-700 cursor-pointer"
              />
              <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400 whitespace-nowrap">
                {deformScale}%
              </span>
            </div>
          )}
    </>
  );

  const inspectorPanelBody = (
    <>
      {narrow && page === 'edit' && (
        <div className="frame-groups">
          {(['node', 'member', 'loads'] as const).map((id, i) => (
            <button type="button" key={id} aria-pressed={editGroup === id}
              disabled={id === 'loads' && !model.members.length} onClick={() => setEditGroup(id)}>
              {(fa ? ['گره', 'عضو', 'بارهای کل'] : ['Node', 'Member', 'All loads'])[i]}
            </button>
          ))}
        </div>
      )}
      <div hidden={narrow && page === 'edit'} className="frame-tabs flex flex-wrap gap-1.5 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl">
        {(
          [
            { id: 'editor', fa: 'ویرایش عددی', en: 'Edit' },
            { id: 'member_diag', fa: 'نمودار عضو', en: 'Plot' },
            { id: 'nodes_table', fa: 'گره‌ها', en: 'Nodes' },
            { id: 'members_table', fa: 'اعضا', en: 'Members' },
            { id: 'equations', fa: 'فرمول FEM', en: 'DSM' },
          ] as const
        ).map((t) => (
          <button
 hidden={narrow && t.id === 'editor'}
 aria-pressed={inspectorTab === t.id}
 key={t.id}
 type="button"
 onClick={() => setInspectorTab(t.id)}
 className={`flex-1 min-w-fit px-2.5 py-2 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
 inspectorTab === t.id
 ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-sm'
 : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
 }`}
 >
            {uiLang === 'fa' ? t.fa : t.en}
          </button>
        ))}
      </div>

      {inspectorTab === 'editor' && (
        <div className="space-y-4 text-xs">
          {/* Node Editor */}
          <div hidden={narrow && editGroup !== 'node'} className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-white">
                <span>{uiLang === 'fa' ? 'گره' : 'Node'}</span>
                <select
                  value={selectedNodeId}
                  onChange={(e) => setSelectedNodeId(e.target.value)}
                  className="px-2 py-1 rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular text-xs"
                >
                  <option value="">{uiLang === 'fa' ? '— انتخاب گره —' : '— Select Node —'}</option>
                  {model.nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.label} ({n.x}, {n.y})
                    </option>
                  ))}
                </select>
              </div>
              {activeNode && model.nodes.length > 0 && (
                <button
 type="button"
 onClick={() => deleteNode(activeNode.id)}
 className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
 aria-label="Delete Node"
 >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {!activeNode ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {uiLang === 'fa'
                  ? 'گره‌ای انتخاب نشده است — روی بوم یا از فهرست بالا انتخاب کنید.'
                  : 'No node selected — click on canvas or choose above.'}
              </p>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">X (m)</span>
                    <NumericField
                      step={0.5}
                      value={activeNode.x}
                      onChange={(val) => updateNode(activeNode.id, { x: val })}
                      className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Y (m)</span>
                    <NumericField
                      step={0.5}
                      value={activeNode.y}
                      onChange={(val) => updateNode(activeNode.id, { y: val })}
                      className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                    />
                  </label>
                  <label className="space-y-1 col-span-2">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'نوع تکیه‌گاه' : 'Support Type'}</span>
                    <select
                      value={activeNode.support}
                      onChange={(e) => {
                        const nextSup = e.target.value as SupportType;
                        updateNode(activeNode.id, {
                          support: nextSup,
                          supportAngleDeg: nextSup === 'free' ? undefined : activeNode.supportAngleDeg ?? 0,
                          ...(nextSup === 'spring'
                            ? {
                                springKy_kNm: activeNode.springKy_kNm ?? 1000,
                                springKx_kNm: activeNode.springKx_kNm ?? 0,
                                springKrz_kNmRad: activeNode.springKrz_kNmRad ?? 0,
                              }
                            : {}),
                        });
                      }}
                      className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700"
                    >
                      <option value="free">{uiLang === 'fa' ? 'آزاد' : 'Free'}</option>
                      <option value="pin">{uiLang === 'fa' ? 'مفصلی' : 'Pin'}</option>
                      <option value="roller_y">{uiLang === 'fa' ? 'غلتکی افقی' : 'Roller Y'}</option>
                      <option value="roller_x">{uiLang === 'fa' ? 'غلتکی قائم' : 'Roller X'}</option>
                      <option value="fixed">{uiLang === 'fa' ? 'گیردار' : 'Fixed'}</option>
                      <option value="spring">{uiLang === 'fa' ? 'فنر الاستیک (Spring)' : 'Elastic Spring'}</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Fx (kN)</span>
                    <NumericField
                      step={5}
                      value={activeNode.fx_kN}
                      onChange={(val) => updateNode(activeNode.id, { fx_kN: val })}
                      className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Fy (kN)</span>
                    <NumericField
                      step={5}
                      value={activeNode.fy_kN}
                      onChange={(val) => updateNode(activeNode.id, { fy_kN: val })}
                      className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                    />
                  </label>
                  <label className="space-y-1 col-span-2">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Mz (kN·m)</span>
                    <NumericField
                      step={5}
                      value={activeNode.mz_kNm}
                      onChange={(val) => updateNode(activeNode.id, { mz_kNm: val })}
                      className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                    />
                  </label>
                </div>

                {activeNode.support !== 'free' && (
                  <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-600 dark:text-slate-300 font-semibold">
                        {uiLang === 'fa' ? 'زاویه تکیه‌گاه (درجه)' : 'Support Angle (°)'}
                      </span>
                      <div className="flex items-center gap-1.5" dir="ltr">
                        <NumericField
                          step={5}
                          min={-180}
                          max={180}
                          value={getSupportVisualAngle(activeNode)}
                          onChange={(val) =>
                            updateNode(activeNode.id, {
                              support: activeNode.support === 'roller_x' ? 'roller_y' : activeNode.support,
                              supportAngleDeg: val,
                            })
                          }
                          className="w-20 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular text-sm font-bold"
                        />
                        <button
 type="button"
 onClick={() => {
 const next = ((getSupportVisualAngle(activeNode) + 45 + 180) % 360) - 180;
 updateNode(activeNode.id, {
 support: activeNode.support === 'roller_x' ? 'roller_y' : activeNode.support,
 supportAngleDeg: next === -180 ? 180 : next,
 });
 }}
 className="px-2.5 py-1.5 rounded-lg bg-[#173B59] hover:bg-[#1F4E75]/15 text-amber-700 dark:text-amber-300 border border-amber-400/40 font-mono-tabular text-xs font-bold hover:bg-[#173B59] hover:bg-[#1F4E75]/25 cursor-pointer"
 >
                          +45°
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
                      {[0, 30, 45, 90, -45, -90, 180].map((deg) => {
                        const curDeg = getSupportVisualAngle(activeNode);
                        return (
                          <button
 key={deg}
 type="button"
 onClick={() =>
 updateNode(activeNode.id, {
 support: activeNode.support === 'roller_x' ? 'roller_y' : activeNode.support,
 supportAngleDeg: deg,
 })
 }
 className={`px-2 py-1 rounded-md font-mono-tabular text-xs cursor-pointer border ${
 curDeg === deg
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
 }`}
 >
                            {deg}°
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activeNode.support === 'spring' && (
                  <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 space-y-2">
                    <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">
                      {uiLang === 'fa' ? 'سختی فنرهای الاستیک تکیه‌گاه' : 'Elastic Spring Stiffness'}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">kx (kN/m)</span>
                        <NumericField
                          min={0}
                          step={100}
                          value={activeNode.springKx_kNm ?? 0}
                          onChange={(val) => updateNode(activeNode.id, { springKx_kNm: Math.max(0, val) })}
                          className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">ky (kN/m)</span>
                        <NumericField
                          min={0}
                          step={100}
                          value={activeNode.springKy_kNm ?? 0}
                          onChange={(val) => updateNode(activeNode.id, { springKy_kNm: Math.max(0, val) })}
                          className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">kθ (kN·m/rad)</span>
                        <NumericField
                          min={0}
                          step={100}
                          value={activeNode.springKrz_kNmRad ?? 0}
                          onChange={(val) => updateNode(activeNode.id, { springKrz_kNmRad: Math.max(0, val) })}
                          className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {activeNode.support !== 'free' && activeNode.support !== 'spring' && (
                  <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 space-y-2">
                    <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {uiLang === 'fa' ? 'نشست تکیه‌گاه (اختیاری)' : 'Prescribed Support Settlement'}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">Δx (mm)</span>
                        <NumericField
                          step={1}
                          value={activeNode.settleX_mm ?? 0}
                          onChange={(val) => updateNode(activeNode.id, { settleX_mm: val })}
                          className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">Δy (mm)</span>
                        <NumericField
                          step={1}
                          value={activeNode.settleY_mm ?? 0}
                          onChange={(val) => updateNode(activeNode.id, { settleY_mm: val })}
                          className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">Δθ (mrad)</span>
                        <NumericField
                          step={0.5}
                          value={activeNode.settleTheta_mrad ?? 0}
                          onChange={(val) => updateNode(activeNode.id, { settleTheta_mrad: val })}
                          className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Member Editor */}
          <div hidden={narrow && editGroup !== 'member'} className="frame-member bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-sm text-slate-800 dark:text-white">
                {!narrow && <span>{uiLang === 'fa' ? 'عضو' : 'Member'}</span>}
                <select
                  aria-label={fa ? 'عضو' : 'Member'}
                  value={activeMember?.id || ''}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular text-xs sm:text-sm"
                >
                  <option value="">{uiLang === 'fa' ? '— انتخاب عضو —' : '— Select Member —'}</option>
                  {model.members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {narrow ? m.label : `${m.label} (${m.kind})`}
                    </option>
                  ))}
                </select>
              </div>
              {activeMember && model.members.length > 0 && (
                <div className="flex items-center gap-1">
                  <button
 type="button"
 onClick={() => handleSplitMember(activeMember.id, 0.5)}
 title={uiLang === 'fa' ? 'تقسیم عضو در میانه (½) با حفظ بارها' : 'Split member at midpoint (½)'}
 className="px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/40 flex items-center gap-1 cursor-pointer"
 >
                    <Scissors className="w-3.5 h-3.5" />
                    <span>{uiLang === 'fa' ? 'تقسیم ½' : 'Split ½'}</span>
                  </button>
                  <button
 type="button"
 onClick={() => deleteMember(activeMember.id)}
 className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
 aria-label="Delete Member"
 >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {!activeMember ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {uiLang === 'fa'
                  ? 'عضوی انتخاب نشده است — روی میله‌ای در بوم یا از فهرست بالا انتخاب کنید.'
                  : 'No member selected — click a bar on canvas or choose above.'}
              </p>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {uiLang === 'fa' ? 'پروفیل استاندارد' : 'Profile'}
                    </span>
                    <select
                      value={activeMember.sectionName || 'custom'}
                      onChange={(e) => {
                        const prof = SECTION_PROFILES.find((p) => p.id === e.target.value);
                        if (prof) {
                          updateMember(activeMember.id, {
                            sectionName: prof.id,
                            A_cm2: prof.A_cm2,
                            I_cm4: prof.I_cm4,
                            h_mm: prof.h_mm,
                            E_GPa: prof.E_GPa,
                            fy_MPa: prof.fy_MPa,
                            materialClass: prof.materialClass ?? 'homogeneous_isotropic',
                          });
                        } else {
                          updateMember(activeMember.id, {
                            sectionName: 'custom',
                            materialClass: 'homogeneous_isotropic',
                          });
                        }
                      }}
                      className="w-full px-2.5 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700"
                    >
                      <option value="custom">{uiLang === 'fa' ? 'سفارشی' : 'Custom'}</option>
                      {SECTION_PROFILES.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'نوع عضو' : 'Behavior'}</span>
                    <select
                      value={activeMember.kind}
                      onChange={(e) =>
                        updateMember(activeMember.id, {
                          kind: e.target.value as 'frame' | 'truss',
                        })
                      }
                      className="w-full px-2.5 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700"
                    >
                      <option value="frame">{uiLang === 'fa' ? 'قابی (خمشی)' : 'Frame'}</option>
                      <option value="truss">{uiLang === 'fa' ? 'خرپایی (محوری)' : 'Truss'}</option>
                    </select>
                  </label>
                </div>

                {/* Combinable Member Loads Stack */}
                {(() => {
                  const activeDists = getMemberDistLoads(activeMember);
                  const activePts = getMemberPointLoads(activeMember);
                  const activeMoms = getMemberMomentLoads(activeMember);
                  const totalLoads = activeDists.length + activePts.length + activeMoms.length;
                  return (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#122333] p-3 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                          {uiLang === 'fa'
                            ? `بارهای هم‌زمان عضو (${totalLoads})`
                            : `Combined Loads (${totalLoads})`}
                        </span>
                        <div className="flex flex-wrap items-center gap-1">
                          <button
 type="button"
 onClick={() => {
 setShowLoads(true);
 const r = nextFreeLoadRatio(activePts.map((l) => l.ratio));
 appendPointLoadToMember(activeMember.id, r, 25, 'auto');
 }}
 className="px-2 py-1 rounded-md bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 text-[11px] font-semibold cursor-pointer hover:bg-rose-100 dark:hover:bg-rose-900/50 whitespace-nowrap"
 >
                            + P
                          </button>
                          <button
 type="button"
 onClick={() => {
 setShowLoads(true);
 applyDistLoadToMember(activeMember.id, 12, 12, 0, 1, 'auto', true);
 }}
 className="px-2 py-1 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 text-[11px] font-semibold cursor-pointer hover:bg-amber-100 dark:hover:bg-amber-900/50 whitespace-nowrap"
 >
                            + w
                          </button>
                          <button
 type="button"
 onClick={() => {
 setShowLoads(true);
 const r = nextFreeLoadRatio(activeMoms.map((l) => l.ratio));
 appendMomentLoadToMember(activeMember.id, r, 20);
 }}
 className="px-2 py-1 rounded-md bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800/60 text-[11px] font-semibold cursor-pointer hover:bg-violet-100 dark:hover:bg-violet-900/50 whitespace-nowrap"
 >
                            + M₀
                          </button>
                        </div>
                      </div>

                      {activeMember.kind === 'truss' && totalLoads > 0 && (
                        <div className="rounded-lg border border-amber-300/80 dark:border-amber-700/70 bg-amber-50/80 dark:bg-amber-950/35 px-2.5 py-2 text-[11px] text-amber-800 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
                          <span>
                            {uiLang === 'fa'
                              ? 'عضو خرپایی فقط نیروی محوری تحمل می‌کند (لنگر صفر است).'
                              : 'Truss members carry axial load only (M=0).'}
                          </span>
                          <button
 type="button"
 onClick={() => updateMember(activeMember.id, { kind: 'frame', releaseStart: false, releaseEnd: false })}
 className="px-2 py-1 rounded bg-[#173B59] hover:bg-[#1F4E75] text-white text-[10px] font-semibold cursor-pointer whitespace-nowrap"
 >
                            {uiLang === 'fa' ? 'تبدیل به قابی (Frame)' : 'Convert to Frame'}
                          </button>
                        </div>
                      )}

                      {totalLoads === 0 && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-[#0B1722] rounded-lg px-2.5 py-2">
                          <span>
                            {uiLang === 'fa'
                              ? 'بدون بار — می‌توانید چند بار متمرکز، گسترده و ممان را هم‌زمان ترکیب کنید.'
                              : 'No loads yet — combine multiple point, distributed & moment loads.'}
                          </span>
                          <button
 type="button"
 onClick={() => {
 setShowLoads(true);
 commitModel((prev) => ({
 ...prev,
 members: prev.members.map((m) => {
 if (m.id !== activeMember.id) return m;
 const dir = resolveMemberLoadDir(m, prev.nodes, 'auto');
 return syncMemberLegacyLoadFields({
 ...m,
 distLoads: [{ id: nextUid('DL'), w1_kNm: 10, w2_kNm: 10, dir, startRatio: 0, endRatio: 1 }],
 pointLoads: [
 { id: nextUid('PL'), p_kN: 20, ratio: 0.33, dir },
 { id: nextUid('PL'), p_kN: 20, ratio: 0.67, dir },
 ],
 });
 }),
 }));
 }}
 className="px-2 py-1 rounded bg-teal-700 text-white text-[10px] font-semibold cursor-pointer whitespace-nowrap"
 >
                            {uiLang === 'fa' ? 'الگوی ترکیبی w + 2×P' : 'Preset: w + 2×P'}
                          </button>
                        </div>
                      )}

                      {/* Distributed Loads List */}
                      {activeDists.map((dl, idx) => {
                        const isThisLoadSel =
                          selectedLoad?.memberId === activeMember.id &&
                          selectedLoad?.kind === 'w' &&
                          selectedLoad?.loadId === dl.id;
                        return (
                        <div
                          key={dl.id}
                          onClick={() => setSelectedLoad({ memberId: activeMember.id, kind: 'w', loadId: dl.id })}
                          className={`rounded-lg border p-2 space-y-2 transition-shadow cursor-pointer ${
                            isThisLoadSel
                              ? 'border-teal-500 ring-2 ring-teal-500/35 bg-amber-50/75 dark:bg-amber-950/35'
                              : 'border-amber-200/80 dark:border-amber-800/50 bg-amber-50/40 dark:bg-amber-950/20'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300">
                              {uiLang === 'fa' ? `بار گسترده w#${idx + 1}` : `Dist. Load w#${idx + 1}`}
                              {isThisLoadSel && (
                                <span className="ms-1.5 text-[10px] font-semibold text-teal-700 dark:text-teal-300">
                                  {uiLang === 'fa' ? '· فعال روی بوم' : '· Selected'}
                                </span>
                              )}
                            </span>
                            <button
 type="button"
 onClick={() => removeMemberLoadItem(activeMember.id, 'w', dl.id)}
 className="p-1 rounded text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-950/40 cursor-pointer"
 aria-label="Remove distributed load"
 >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="grid grid-cols-3 gap-1.5">
                            <label className="space-y-0.5">
                              <span className="text-[10px] text-slate-600 dark:text-slate-300">w₁ (kN/m)</span>
                              <NumericField
                                step={2}
                                value={dl.w1_kNm}
                                onChange={(val) => {
                                  commitModel((prev) => ({
                                    ...prev,
                                    members: prev.members.map((m) => {
                                      if (m.id !== activeMember.id) return m;
                                      const next = getMemberDistLoads(m).map((item) => {
                                        if (item.id !== dl.id) return item;
                                        const syncEnd = item.w2_kNm === undefined || item.w2_kNm === item.w1_kNm;
                                        return { ...item, w1_kNm: val, ...(syncEnd ? { w2_kNm: val } : {}) };
                                      });
                                      return syncMemberLegacyLoadFields({ ...m, distLoads: next });
                                    }),
                                  }));
                                }}
                                className="w-full px-2 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                              />
                            </label>
                            <label className="space-y-0.5">
                              <span className="text-[10px] text-slate-600 dark:text-slate-300">w₂ (kN/m)</span>
                              <NumericField
                                step={2}
                                value={dl.w2_kNm ?? dl.w1_kNm}
                                onChange={(val) => {
                                  commitModel((prev) => ({
                                    ...prev,
                                    members: prev.members.map((m) => {
                                      if (m.id !== activeMember.id) return m;
                                      const next = getMemberDistLoads(m).map((item) =>
                                        item.id === dl.id ? { ...item, w2_kNm: val } : item
                                      );
                                      return syncMemberLegacyLoadFields({ ...m, distLoads: next });
                                    }),
                                  }));
                                }}
                                className="w-full px-2 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                              />
                            </label>
                            <label className="space-y-0.5">
                              <span className="text-[10px] text-slate-600 dark:text-slate-300">
                                {uiLang === 'fa' ? 'جهت' : 'Dir'}
                              </span>
                              <select
                                value={dl.dir || 'gravity'}
                                onChange={(e) => {
                                  const dir = e.target.value as LoadDirection;
                                  commitModel((prev) => ({
                                    ...prev,
                                    members: prev.members.map((m) => {
                                      if (m.id !== activeMember.id) return m;
                                      const next = getMemberDistLoads(m).map((item) =>
                                        item.id === dl.id ? { ...item, dir } : item
                                      );
                                      return syncMemberLegacyLoadFields({ ...m, distLoads: next });
                                    }),
                                  }));
                                }}
                                className="w-full px-1.5 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700"
                              >
                                <option value="gravity">{uiLang === 'fa' ? 'ثقلی ↓' : 'Grav'}</option>
                                <option value="global_x">{uiLang === 'fa' ? 'افقی →' : 'Horz'}</option>
                                <option value="local_n">{uiLang === 'fa' ? 'عمود ⊥' : 'Norm'}</option>
                              </select>
                            </label>
                            <label className="space-y-0.5">
                              <span className="text-[10px] text-slate-600 dark:text-slate-300">
                                {uiLang === 'fa' ? 'از (a/L)' : 'Start'}
                              </span>
                              <NumericField
                                step={0.05}
                                min={0}
                                max={0.95}
                                value={dl.startRatio ?? 0}
                                onChange={(val) => {
                                  const sr = Math.min(0.95, Math.max(0, val));
                                  commitModel((prev) => ({
                                    ...prev,
                                    members: prev.members.map((m) => {
                                      if (m.id !== activeMember.id) return m;
                                      const next = getMemberDistLoads(m).map((item) =>
                                        item.id === dl.id
                                          ? { ...item, startRatio: sr, endRatio: Math.max(sr + 0.05, item.endRatio ?? 1) }
                                          : item
                                      );
                                      return syncMemberLegacyLoadFields({ ...m, distLoads: next });
                                    }),
                                  }));
                                }}
                                className="w-full px-2 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                              />
                            </label>
                            <label className="space-y-0.5 col-span-2">
                              <span className="text-[10px] text-slate-600 dark:text-slate-300">
                                {uiLang === 'fa' ? 'تا (b/L)' : 'End'}
                              </span>
                              <NumericField
                                step={0.05}
                                min={0.05}
                                max={1}
                                value={dl.endRatio ?? 1}
                                onChange={(val) => {
                                  const er = Math.min(1, Math.max((dl.startRatio ?? 0) + 0.05, val));
                                  commitModel((prev) => ({
                                    ...prev,
                                    members: prev.members.map((m) => {
                                      if (m.id !== activeMember.id) return m;
                                      const next = getMemberDistLoads(m).map((item) =>
                                        item.id === dl.id ? { ...item, endRatio: er } : item
                                      );
                                      return syncMemberLegacyLoadFields({ ...m, distLoads: next });
                                    }),
                                  }));
                                }}
                                className="w-full px-2 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                              />
                            </label>
                          </div>
                        </div>
                        );
                      })}

                      {/* Point Loads List */}
                      {activePts.map((pl, idx) => (
                        <div
                          key={pl.id}
                          className="rounded-lg border border-rose-200/80 dark:border-rose-800/50 bg-rose-50/40 dark:bg-rose-950/20 p-2 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300">
                              {uiLang === 'fa' ? `بار متمرکز P#${idx + 1}` : `Point Load P#${idx + 1}`}
                            </span>
                            <button
 type="button"
 onClick={() => removeMemberLoadItem(activeMember.id, 'p', pl.id)}
 className="p-1 rounded text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-950/40 cursor-pointer"
 aria-label="Remove point load"
 >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="grid grid-cols-3 gap-1.5">
                            <label className="space-y-0.5">
                              <span className="text-[10px] text-slate-600 dark:text-slate-300">P (kN)</span>
                              <NumericField
                                step={5}
                                value={pl.p_kN}
                                onChange={(val) => {
                                  commitModel((prev) => ({
                                    ...prev,
                                    members: prev.members.map((m) => {
                                      if (m.id !== activeMember.id) return m;
                                      const next = getMemberPointLoads(m).map((item) =>
                                        item.id === pl.id ? { ...item, p_kN: val } : item
                                      );
                                      return syncMemberLegacyLoadFields({ ...m, pointLoads: next });
                                    }),
                                  }));
                                }}
                                className="w-full px-2 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                              />
                            </label>
                            <label className="space-y-0.5">
                              <span className="text-[10px] text-slate-600 dark:text-slate-300">a/L</span>
                              <NumericField
                                step={0.05}
                                min={0.05}
                                max={0.95}
                                value={pl.ratio}
                                onChange={(val) => {
                                  const r = Math.min(0.95, Math.max(0.05, val));
                                  commitModel((prev) => ({
                                    ...prev,
                                    members: prev.members.map((m) => {
                                      if (m.id !== activeMember.id) return m;
                                      const next = getMemberPointLoads(m).map((item) =>
                                        item.id === pl.id ? { ...item, ratio: r } : item
                                      );
                                      return syncMemberLegacyLoadFields({ ...m, pointLoads: next });
                                    }),
                                  }));
                                }}
                                className="w-full px-2 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                              />
                            </label>
                            <label className="space-y-0.5">
                              <span className="text-[10px] text-slate-600 dark:text-slate-300">
                                {uiLang === 'fa' ? 'جهت' : 'Dir'}
                              </span>
                              <select
                                value={pl.dir || 'gravity'}
                                onChange={(e) => {
                                  const dir = e.target.value as LoadDirection;
                                  commitModel((prev) => ({
                                    ...prev,
                                    members: prev.members.map((m) => {
                                      if (m.id !== activeMember.id) return m;
                                      const next = getMemberPointLoads(m).map((item) =>
                                        item.id === pl.id ? { ...item, dir } : item
                                      );
                                      return syncMemberLegacyLoadFields({ ...m, pointLoads: next });
                                    }),
                                  }));
                                }}
                                className="w-full px-1.5 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700"
                              >
                                <option value="gravity">{uiLang === 'fa' ? 'ثقلی ↓' : 'Grav'}</option>
                                <option value="global_x">{uiLang === 'fa' ? 'افقی →' : 'Horz'}</option>
                                <option value="local_n">{uiLang === 'fa' ? 'عمود ⊥' : 'Norm'}</option>
                              </select>
                            </label>
                          </div>
                        </div>
                      ))}

                      {/* Moment Loads List */}
                      {activeMoms.map((ml, idx) => (
                        <div
                          key={ml.id}
                          className="rounded-lg border border-violet-200/80 dark:border-violet-800/50 bg-violet-50/40 dark:bg-violet-950/20 p-2 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-violet-700 dark:text-violet-300">
                              {uiLang === 'fa' ? `ممان متمرکز M₀#${idx + 1}` : `Moment M₀#${idx + 1}`}
                            </span>
                            <button
 type="button"
 onClick={() => removeMemberLoadItem(activeMember.id, 'm0', ml.id)}
 className="p-1 rounded text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-950/40 cursor-pointer"
 aria-label="Remove moment load"
 >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <label className="space-y-0.5">
                              <span className="text-[10px] text-slate-600 dark:text-slate-300">M₀ (kN·m)</span>
                              <NumericField
                                step={5}
                                value={ml.m0_kNm}
                                onChange={(val) => {
                                  commitModel((prev) => ({
                                    ...prev,
                                    members: prev.members.map((m) => {
                                      if (m.id !== activeMember.id) return m;
                                      const next = getMemberMomentLoads(m).map((item) =>
                                        item.id === ml.id ? { ...item, m0_kNm: val } : item
                                      );
                                      return syncMemberLegacyLoadFields({ ...m, momentLoads: next });
                                    }),
                                  }));
                                }}
                                className="w-full px-2 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                              />
                            </label>
                            <label className="space-y-0.5">
                              <span className="text-[10px] text-slate-600 dark:text-slate-300">a/L</span>
                              <NumericField
                                step={0.05}
                                min={0.05}
                                max={0.95}
                                value={ml.ratio}
                                onChange={(val) => {
                                  const r = Math.min(0.95, Math.max(0.05, val));
                                  commitModel((prev) => ({
                                    ...prev,
                                    members: prev.members.map((m) => {
                                      if (m.id !== activeMember.id) return m;
                                      const next = getMemberMomentLoads(m).map((item) =>
                                        item.id === ml.id ? { ...item, ratio: r } : item
                                      );
                                      return syncMemberLegacyLoadFields({ ...m, momentLoads: next });
                                    }),
                                  }));
                                }}
                                className="w-full px-2 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                              />
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}

                <details open={!narrow} className="frame-properties space-y-2" key={narrow ? 'compact' : 'full'}>
                  <summary hidden={!narrow}>{fa ? 'مشخصات مقطع و مفصل‌ها' : 'Section properties and hinges'}</summary>
                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">E (GPa)</span>
                    <NumericField
                      step={10}
                      min={0.1}
                      value={activeMember.E_GPa}
                      onChange={(val) => updateMember(activeMember.id, { E_GPa: Math.max(0.1, val) })}
                      className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">A (cm²)</span>
                    <NumericField
                      step={5}
                      min={0.1}
                      value={activeMember.A_cm2}
                      onChange={(val) => updateMember(activeMember.id, { A_cm2: Math.max(0.1, val) })}
                      className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">I (cm⁴)</span>
                    <NumericField
                      step={500}
                      min={0.1}
                      value={activeMember.I_cm4}
                      onChange={(val) => updateMember(activeMember.id, { I_cm4: Math.max(0.1, val) })}
                      className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">h (mm)</span>
                    <NumericField
                      step={20}
                      min={1}
                      value={activeMember.h_mm ?? 240}
                      onChange={(val) => updateMember(activeMember.id, { h_mm: Math.max(1, val) })}
                      className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">fy (MPa)</span>
                    <NumericField
                      step={10}
                      min={0}
                      value={activeMember.fy_MPa ?? 240}
                      onChange={(val) => updateMember(activeMember.id, { fy_MPa: Math.max(0, val) })}
                      className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                    />
                  </label>
                  <div className="flex items-end">
                    <button
 type="button"
 onClick={() => handleApplySectionToAll(activeMember)}
 className="w-full min-h-[38px] px-2.5 py-2 rounded-lg text-[11px] font-semibold bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-teal-500 hover:text-teal-700 dark:hover:text-teal-300 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
 >
                      <Copy className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{uiLang === 'fa' ? 'اعمال به همه اعضا' : 'Apply to All'}</span>
                    </button>
                  </div>
                </div>

                {activeMember.kind === 'frame' && (
                  <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-slate-600 dark:text-slate-300">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activeMember.releaseStart}
                        onChange={(e) => updateMember(activeMember.id, { releaseStart: e.target.checked })}
                        className="accent-teal-700"
                      />
                      <span>{uiLang === 'fa' ? 'مفصل ابتدا (M₁=0)' : 'Hinge Start'}</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activeMember.releaseEnd}
                        onChange={(e) => updateMember(activeMember.id, { releaseEnd: e.target.checked })}
                        className="accent-teal-700"
                      />
                      <span>{uiLang === 'fa' ? 'مفصل انتها (M₂=0)' : 'Hinge End'}</span>
                    </label>
                  </div>
                )}

                </details>
                <details open={!narrow || !!activeMember.deltaT_C || !!activeMember.tempGrad_C}
                  className="frame-properties pt-2.5 border-t border-slate-200/70 dark:border-slate-800 space-y-2">
                  <summary className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                    {uiLang === 'fa' ? 'بارگذاری حرارتی عضو' : 'Member Thermal Load'}
                  </summary>
                  <div className="grid grid-cols-3 gap-2">
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-500">ΔT (°C)</span>
                      <NumericField
                        step={5}
                        value={activeMember.deltaT_C ?? 0}
                        onChange={(val) => updateMember(activeMember.id, { deltaT_C: val })}
                        className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-500">ΔTg (°C)</span>
                      <NumericField
                        step={5}
                        disabled={activeMember.kind === 'truss'}
                        value={activeMember.tempGrad_C ?? 0}
                        onChange={(val) => updateMember(activeMember.id, { tempGrad_C: val })}
                        className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular disabled:opacity-45"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-500">α (10⁻⁶/°C)</span>
                      <NumericField
                        min={0}
                        step={0.5}
                        value={activeMember.alpha_1e6 ?? 12}
                        onChange={(val) => updateMember(activeMember.id, { alpha_1e6: Math.max(0, val) })}
                        className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                      />
                    </label>
                  </div>
                </details>
              </div>
            )}
          </div>

          {/* Global Load Controls (Self-Weight, Load Scaling, Clear All) */}
          {model.members.length > 0 && (
            <div hidden={narrow && editGroup !== 'loads'} className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                  <span>{uiLang === 'fa' ? 'ابزارهای بارگذاری کل سازه' : 'Global Load Actions'}</span>
                </span>
                <button
 type="button"
 onClick={handleClearAllLoads}
 className="px-2 py-1 rounded-md text-[11px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
 >
                  {uiLang === 'fa' ? 'حذف همه بارها' : 'Clear All'}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
 type="button"
 onClick={handleToggleSelfWeight}
 className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
 selfWeightActive
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-teal-500'
 }`}
 >
                  {selfWeightActive
                    ? uiLang === 'fa'
                      ? 'وزن خود سازه: فعال'
                      : 'Self-Weight: ON'
                    : uiLang === 'fa'
                    ? '+ وزن خود سازه (γ·A)'
                    : '+ Self-Weight (γ·A)'}
                </button>
                {[1.2, 1.4, 1.6, 0.5].map((fac) => (
                  <button
 key={fac}
 type="button"
 dir="ltr"
 onClick={() => handleScaleAllLoads(fac)}
 className="px-2 py-1.5 rounded-lg text-[11px] font-mono-tabular font-semibold bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-500 cursor-pointer"
 >
                    ×{fac}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {inspectorTab === 'member_diag' && !probeMemberResult && (
        <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-xs text-slate-500 dark:text-slate-400">
          {uiLang === 'fa'
            ? 'ابتدا حداقل یک عضو ترسیم و تکیه‌گاه‌ها را نصب کنید تا نمودارهای داخلی عضو نمایش داده شوند.'
            : 'Draw and constrain at least one member to inspect its section M/V/N plots.'}
        </div>
      )}

      {inspectorTab === 'member_diag' && probeMemberResult && (
        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-slate-800 dark:text-white">
              {uiLang === 'fa' ? 'بررسی مقطعی عضو' : 'Section Probe'} {probeMemberResult.label}
            </span>
            <select
              value={probeMemberResult.memberId}
              onChange={(e) => setSelectedMemberId(e.target.value)}
              className="px-2 py-1 rounded bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-700 font-mono-tabular"
            >
              {solved.memberResults.map((mr) => (
                <option key={mr.memberId} value={mr.memberId}>
                  {mr.label} ({mr.length_m.toFixed(2)} m)
                </option>
              ))}
            </select>
          </div>

          <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2">
            <div className="flex justify-between font-mono-tabular">
              <span>{uiLang === 'fa' ? 'مکان مقطع s' : 'Position s'}</span>
              <span dir="ltr" className="font-bold text-teal-700 dark:text-teal-400">
                {(probeStation?.s ?? 0).toFixed(2)} / {probeMemberResult.length_m.toFixed(2)} m
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={probeRatio}
              onChange={(e) => setProbeRatio(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            {probeStation && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-mono-tabular">
                <div>
                  <div className="text-[10px] text-slate-500">N(s)</div>
                  <div className={`font-bold ${probeStation.N_kN >= 0 ? 'text-teal-700 dark:text-teal-400' : 'text-amber-600 dark:text-amber-400'}`}>
                    {probeStation.N_kN.toFixed(2)} kN{' '}
                    <span className="text-[9px]">{Math.abs(probeStation.N_kN) < 1e-2 ? '' : probeStation.N_kN >= 0 ? '(T)' : '(C)'}</span>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">V(s)</div>
                  <div className="font-bold text-sky-600 dark:text-sky-400">{probeStation.V_kN.toFixed(2)} kN</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">M(s)</div>
                  <div className="font-bold text-rose-600 dark:text-rose-400">{probeStation.M_kNm.toFixed(2)} kN·m</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">σ_max(s)</div>
                  <div className="font-bold text-slate-900 dark:text-white">{probeStation.sigmaMax_MPa.toFixed(1)} MPa</div>
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5">
            {(() => {
              const x0 = 38;
              const x1 = 318;
              const scrubFromEvent = (e: React.PointerEvent<SVGSVGElement>) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const svgX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 340;
                const nextR = Math.min(1, Math.max(0, (svgX - x0) / (x1 - x0)));
                setProbeRatio(Math.round(nextR * 100) / 100);
              };
              const L = Math.max(0.01, probeMemberResult.length_m);
              const maxN = Math.max(1e-3, probeMemberResult.maxAbsN_kN);
              const maxV = Math.max(1e-3, probeMemberResult.maxAbsV_kN);
              const maxM = Math.max(1e-3, probeMemberResult.maxAbsM_kNm);
              const mapX = (s: number) => x0 + (s / L) * (x1 - x0);
              const nZero = 36;
              const vZero = 96;
              const mZero = 158;
              const nPts = probeMemberResult.stations.map((st) => `${mapX(st.s).toFixed(1)},${(nZero - (st.N_kN / maxN) * 20).toFixed(1)}`).join(' ');
              const vPts = probeMemberResult.stations.map((st) => `${mapX(st.s).toFixed(1)},${(vZero - (st.V_kN / maxV) * 24).toFixed(1)}`).join(' ');
              const mPts = probeMemberResult.stations.map((st) => `${mapX(st.s).toFixed(1)},${(mZero + (st.M_kNm / maxM) * 26).toFixed(1)}`).join(' ');
              const pxProbe = mapX(probeStation?.s ?? 0);
              const midN = probeMemberResult.stations[Math.floor(probeMemberResult.stations.length / 2)]?.N_kN ?? 0;
              return (
                <svg
                  viewBox="0 0 340 206"
                  className="w-full h-48 select-none cursor-ew-resize touch-none"
                  onPointerDown={(e) => {
                    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
                    scrubFromEvent(e);
                  }}
                  onPointerMove={(e) => {
                    if (e.buttons === 1 || e.pointerType === 'touch') scrubFromEvent(e);
                  }}
                >
                  <line x1={x0} y1={nZero} x2={x1} y2={nZero} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" />
                  <line x1={x0} y1={vZero} x2={x1} y2={vZero} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" />
                  <line x1={x0} y1={mZero} x2={x1} y2={mZero} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" />
                  <polygon
                    points={`${x0},${nZero} ${nPts} ${x1},${nZero}`}
                    className={
                      midN >= 0
                        ? 'fill-teal-500/20 stroke-teal-600 dark:stroke-teal-400'
                        : 'fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400'
                    }
                    strokeWidth="1.6"
                  />
                  <polygon points={`${x0},${vZero} ${vPts} ${x1},${vZero}`} className="fill-sky-500/20 stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.7" />
                  <polygon points={`${x0},${mZero} ${mPts} ${x1},${mZero}`} className="fill-rose-500/20 stroke-rose-600 dark:stroke-rose-400" strokeWidth="1.7" />
                  <line x1={pxProbe} y1={10} x2={pxProbe} y2={188} className="stroke-amber-500" strokeWidth="1.5" strokeDasharray="3 2" />
                  <text x="6" y={nZero + 3} className="fill-teal-700 dark:fill-teal-400 font-mono-tabular text-[10px] font-bold">N</text>
                  <text x="6" y={vZero + 3} className="fill-sky-700 dark:fill-sky-400 font-mono-tabular text-[10px] font-bold">V</text>
                  <text x="6" y={mZero + 3} className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[10px] font-bold">M</text>
                  <text x="178" y="200" textAnchor="middle" className="fill-slate-500 font-mono-tabular text-[9px]">
                    L={L.toFixed(2)}m · |N|={probeMemberResult.maxAbsN_kN.toFixed(1)} · |V|={probeMemberResult.maxAbsV_kN.toFixed(1)} · |M|={probeMemberResult.maxAbsM_kNm.toFixed(1)} · δ={probeMemberResult.maxLocalDefl_mm.toFixed(2)}mm
                  </text>
                </svg>
              );
            })()}
          </div>
        </div>
      )}

      {inspectorTab === 'nodes_table' && solved.ok && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="text-slate-500 dark:text-slate-400">
              {uiLang === 'fa' ? 'برای انتخاب روی بوم، روی ردیف گره کلیک کنید.' : 'Click any row to highlight node on canvas.'}
            </span>
            <button
 type="button"
 onClick={handleExportNodesCsv}
 className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-mono-tabular font-semibold flex items-center gap-1 cursor-pointer shrink-0"
 >
              <Download className="w-3 h-3" />
              <span>CSV</span>
            </button>
          </div>
          <div className="overflow-x-auto">
          <table className="w-full text-[11px] text-start border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400">
                <th className="py-2 px-1 text-start">{uiLang === 'fa' ? 'گره' : 'Node'}</th>
                <th className="py-2 px-1 text-end" dir="ltr">ux (mm)</th>
                <th className="py-2 px-1 text-end" dir="ltr">uy (mm)</th>
                <th className="py-2 px-1 text-end" dir="ltr">θ (mrad)</th>
                <th className="py-2 px-1 text-end" dir="ltr">Rx (kN)</th>
                <th className="py-2 px-1 text-end" dir="ltr">Ry (kN)</th>
                <th className="py-2 px-1 text-end" dir="ltr">Mz (kN·m)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-mono-tabular">
              {model.nodes.map((n) => {
                const nr = solved.nodeResults[n.id];
                const isNodeSel = n.id === selectedNodeId;
                return (
                  <tr
                    key={n.id}
                    onClick={() => {
                      setSelectedNodeId(n.id);
                      setSelectedMemberId('');
                    }}
                    className={`cursor-pointer ${
                      isNodeSel
                        ? 'bg-teal-50/80 dark:bg-teal-950/35'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="py-2 px-1 font-bold text-slate-800 dark:text-slate-200">{n.label}</td>
                    <td className="py-2 px-1 text-end" dir="ltr">{nr.ux_mm.toFixed(2)}</td>
                    <td className="py-2 px-1 text-end" dir="ltr">{nr.uy_mm.toFixed(2)}</td>
                    <td className="py-2 px-1 text-end text-slate-500 dark:text-slate-400" dir="ltr">{nr.theta_mrad.toFixed(2)}</td>
                    <td className="py-2 px-1 text-end text-teal-700 dark:text-teal-400" dir="ltr">
                      {Math.abs(nr.rx_kN) > 1e-3 ? nr.rx_kN.toFixed(1) : '—'}
                    </td>
                    <td className="py-2 px-1 text-end text-teal-700 dark:text-teal-400" dir="ltr">
                      {Math.abs(nr.ry_kN) > 1e-3 ? nr.ry_kN.toFixed(1) : '—'}
                    </td>
                    <td className="py-2 px-1 text-end text-amber-600 dark:text-amber-400" dir="ltr">
                      {Math.abs(nr.rmz_kNm) > 1e-3 ? nr.rmz_kNm.toFixed(1) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </div>
      )}

      {inspectorTab === 'members_table' && solved.ok && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="text-slate-500 dark:text-slate-400">
              {uiLang === 'fa' ? 'کلیک روی نام عضو = نمایش نمودار مقطعی.' : 'Click member name to open section plot.'}
            </span>
            <button
 type="button"
 onClick={handleExportMembersCsv}
 className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-mono-tabular font-semibold flex items-center gap-1 cursor-pointer shrink-0"
 >
              <Download className="w-3 h-3" />
              <span>CSV</span>
            </button>
          </div>
          <div className="overflow-x-auto">
          <table className="w-full text-[11px] text-start border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400">
                <th className="py-2 px-1 text-start">{uiLang === 'fa' ? 'عضو' : 'Mem'}</th>
                <th className="py-2 px-1 text-end" dir="ltr">L (m)</th>
                <th className="py-2 px-1 text-end" dir="ltr">N (kN)</th>
                <th className="py-2 px-1 text-end" dir="ltr">|V| (kN)</th>
                <th className="py-2 px-1 text-end" dir="ltr">|M| (kN·m)</th>
                <th className="py-2 px-1 text-end" dir="ltr">δ (mm)</th>
                <th className="py-2 px-1 text-end" dir="ltr">σ/fy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-mono-tabular">
              {solved.memberResults.map((mr) => {
                const isMemSel = mr.memberId === selectedMemberId;
                const midN = mr.stations[Math.floor(mr.stations.length / 2)]?.N_kN ?? 0;
                const nTag = Math.abs(midN) < 0.05 ? '0.0' : `${midN >= 0 ? '+' : ''}${midN.toFixed(1)}${midN >= 0 ? 'T' : 'C'}`;
                return (
                  <tr
                    key={mr.memberId}
                    onClick={() => {
                      setSelectedMemberId(mr.memberId);
                      setSelectedNodeId('');
                    }}
                    className={`cursor-pointer ${
                      isMemSel
                        ? 'bg-teal-50/80 dark:bg-teal-950/35'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="py-2 px-1 font-bold text-slate-800 dark:text-slate-200">
                      <button
 type="button"
 onClick={(e) => {
 e.stopPropagation();
 setSelectedMemberId(mr.memberId);
 setInspectorTab('member_diag');
 }}
 title={uiLang === 'fa' ? 'مشاهده نمودار عضو' : 'Open Member Plot'}
 className="hover:underline text-start cursor-pointer"
 >
                        {mr.label}
                      </button>
                    </td>
                    <td className="py-2 px-1 text-end text-slate-500 dark:text-slate-400" dir="ltr">{mr.length_m.toFixed(2)}</td>
                    <td
                      className={`py-2 px-1 text-end ${
                        Math.abs(midN) < 0.05
                          ? 'text-slate-400'
                          : midN >= 0
                          ? 'text-teal-700 dark:text-teal-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                      dir="ltr"
                    >
                      {nTag}
                    </td>
                    <td className="py-2 px-1 text-end text-sky-600 dark:text-sky-400" dir="ltr">{mr.maxAbsV_kN.toFixed(1)}</td>
                    <td className="py-2 px-1 text-end text-rose-600 dark:text-rose-400" dir="ltr">{mr.maxAbsM_kNm.toFixed(1)}</td>
                    <td className="py-2 px-1 text-end text-slate-700 dark:text-slate-200" dir="ltr">{mr.maxLocalDefl_mm.toFixed(2)}</td>
                    <td
                      className={`py-2 px-1 text-end font-bold ${
                        mr.stressCheckKind === 'rc_elastic_only_unchecked'
                          ? 'text-slate-500 dark:text-slate-400'
                          : mr.utilizationPct > 100
                          ? 'text-rose-600 dark:text-rose-400'
                          : mr.utilizationPct > 75
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-teal-700 dark:text-teal-400'
                      }`}
                      dir="ltr"
                    >
                      {mr.stressCheckKind === 'rc_elastic_only_unchecked' ? 'N/A (RC)' : `${mr.utilizationPct.toFixed(0)}%`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </div>
      )}

      {inspectorTab === 'equations' && (
        <div className="space-y-3 text-xs">
          <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-white">
            <Sigma className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            <span>
              {uiLang === 'fa'
                ? 'ماتریس سختی المان قاب و بارهای متمرکز / ذوزنقه‌ای'
                : '2D Frame Stiffness Matrix & Work-Equivalent Nodal Loads'}
            </span>
          </div>
          {solved.ok && (
            <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2">
              <div className="font-bold text-teal-700 dark:text-teal-400">
                {uiLang === 'fa' ? 'خلاصه کنترل مهندسی مدل فعلی' : 'Live Engineering Equilibrium Audit'}
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono-tabular text-[11px]" dir="ltr">
                <div className="text-slate-600 dark:text-slate-300">Nodes / Members: <strong>{model.nodes.length} / {model.members.length}</strong></div>
                <div className="text-slate-600 dark:text-slate-300">DOF (Free/Tot): <strong>{solved.freeDofCount}/{solved.dofCount}</strong></div>
                <div className="text-slate-600 dark:text-slate-300">Reactions (r): <strong>{solved.reactionCount}</strong></div>
                <div className="text-slate-600 dark:text-slate-300">Determinacy Ds: <strong>{solved.indeterminacyDeg === 0 ? '0 (Det)' : `${solved.indeterminacyDeg}°`}</strong></div>
                <div className="col-span-2 text-emerald-700 dark:text-emerald-400">
                  ΣFx={solved.sumFxResidual_kN.toExponential(1)} · ΣFy={solved.sumFyResidual_kN.toExponential(1)} · ΣMz={solved.sumMzResidual_kNm.toExponential(1)}
                </div>
              </div>
            </div>
          )}
          <div dir="ltr" className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 overflow-x-auto text-teal-800 dark:text-teal-300">
            <TextbookMath
              expr={`[K^{(e)}] = [T]^T [k^{(e)}]_{\\text{local}} [T] \\;,\\quad \\sigma_{\\max} = \\dfrac{|N|}{A} + \\dfrac{|M|\\,(h/2)}{I} \\le f_y`}
              displayMode
              size="sm"
            />
          </div>
          <div dir="ltr" className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 overflow-x-auto text-slate-800 dark:text-slate-200">
            <TextbookMath
              expr={`r_{v1}^{(M_0)} = +\\dfrac{6 M_0 a b}{L^3} \\;,\\quad r_{\\theta 1}^{(M_0)} = \\dfrac{M_0 b(2a - b)}{L^2}`}
              displayMode
              size="sm"
            />
          </div>
          <div className="text-slate-600 dark:text-slate-300 leading-relaxed">
            <RichMathText
              text={
                uiLang === 'fa'
                  ? 'علاوه بر بارهای گسترده خطی ($w_1 \\to w_2$) و نقطه‌ای ($P$)، ممان متمرکز $M_0$ روی دهانه نیز با فرمول دقیق هرمی‌تی تبدیل شده و نقاط صفر برش ($V=0$) برای دقت بیشینه لنگر در نمودار $M(s)$ محاسبه می‌شوند.'
                  : 'Linear distributed loads ($w_1 \\to w_2$), point forces ($P$), and member moments ($M_0$) use exact Hermite fixed-end actions with exact zero-shear ($V=0$) peak moment tracking.'
              }
            />
          </div>
        </div>
      )}

      {inspectorTab !== 'equations' && (!narrow || page === 'results') && (
        <div dir="ltr" className="pt-2 border-t border-slate-100 dark:border-slate-800 formula-scroll-box text-teal-800 dark:text-teal-300">
          <TextbookMath
            expr={`[K]_{ff}\\,\\{d_f\\} = \\{F_f\\} + \\{F_{\\text{eq},f}\\} \\;\\;\\longrightarrow\\;\\; \\sigma_{\\max} = \\dfrac{|N|}{A} + \\dfrac{|M|\\,c}{I}`}
            size="sm"
          />
        </div>
      )}
    </>
  );

  return (
    <div
      ref={workspaceRef}
      data-frame-workspace=""
      data-page={narrow ? page : undefined}
      data-expanded={expanded}
      className={
        isExpanded
          ? 'fixed inset-0 z-50 bg-slate-100 dark:bg-[#070E12] overflow-hidden'
          : 'space-y-4'
      }
    >
      {narrow && <FrameNavigation fa={fa} page={page} select={switchPage} expanded={expanded}
        hasDraft={!!savedDraft} toggle={toggleFullscreen} />}
      {/* Hidden File Input for JSON Project Import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportJsonFile}
        className="hidden"
      />

      {/* Inline Toast Feedback Banner */}
      {toast && (
        <div
          className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-[80] max-w-[92vw] px-4 py-2.5 rounded-xl shadow-xl border text-xs font-semibold flex items-center gap-2 backdrop-blur-md ${
            toast.tone === 'err'
              ? 'bg-rose-600/95 border-rose-400 text-white'
              : toast.tone === 'info'
              ? 'bg-slate-900/95 border-slate-700 text-white dark:bg-slate-100/95 dark:border-slate-300 dark:text-slate-900'
              : 'bg-teal-700/95 border-teal-500 text-white'
          }`}
        >
          <span>{toast.text}</span>
          <button
 type="button"
 onClick={() => setToast(null)}
 className="opacity-80 hover:opacity-100 cursor-pointer"
 aria-label="Dismiss"
 >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Normal Mode Studio Header & Presets Bar */}
      {!isExpanded && (
        <div hidden={narrow && page !== 'project'} className="frame-project uni-panel px-4 py-3.5 sm:px-5 sm:py-4 space-y-3">
          {savedDraft && (
            <div className="uni-callout flex flex-wrap items-center justify-between gap-2 text-xs text-[#173B59] dark:text-[#E6EDF3]">
              <span>
                {uiLang === 'fa'
                  ? `پیش‌نویس ذخیره‌شده قبلی («${savedDraft.model.titleFa}» · ${savedDraft.model.nodes.length} گره، ${savedDraft.model.members.length} عضو) موجود است.`
                  : `Auto-saved draft ("${savedDraft.model.titleEn}" · ${savedDraft.model.nodes.length} nodes, ${savedDraft.model.members.length} members) found.`}
              </span>
              <div className="flex items-center gap-1.5">
                <button
 type="button"
 onClick={handleRestoreDraft}
 className="px-3 py-1.5 rounded-lg bg-[#173B59] hover:bg-[#1F4E75] text-white font-semibold cursor-pointer"
 >
                  {uiLang === 'fa' ? 'بازیابی پیش‌نویس' : 'Restore Draft'}
                </button>
                <button
 type="button"
 onClick={handleDiscardDraft}
 className="px-2.5 py-1.5 rounded-lg text-[#647783] dark:text-[#94A8B6] hover:bg-white/70 dark:hover:bg-[#182C3F] cursor-pointer"
 >
                  {uiLang === 'fa' ? 'نادیده گرفتن' : 'Dismiss'}
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2.5 w-full">
            {narrow ? <h2 className="uni-h2">{fa ? 'پروژهٔ سازه' : 'Frame project'}</h2> : (
              <select aria-label={fa ? 'انتخاب مدل سازه' : 'Choose a structural model'}
                className="uni-select frame-model" value={presetId}
                onChange={event => event.target.value === 'custom_blank' ? handleNewBlank() : handleSelectPreset(event.target.value)}>
                {!activePresetMeta && <option value={presetId}>{fa ? model.titleFa : model.titleEn}</option>}
                <option value="custom_blank">{fa ? 'بوم خالی (از صفر)' : 'Blank Canvas'}</option>
                {FRAME_2D_PRESETS.map(p => <option key={p.id} value={p.id}>{fa ? p.titleFa : p.titleEn}</option>)}
              </select>
            )}
            <div className="frame-files flex items-center flex-wrap gap-2">
              <UniversityGlassButton
 size="sm"
 material="tinted"
 onClick={() => setShowGeneratorModal(true)}
 title={uiLang === 'fa' ? 'سازنده پارامتریک قاب، خرپا و تیر (G)' : 'Parametric Structure Builder (G)'}
 className="bg-[#173B59] hover:bg-[#1F4E75] text-white font-bold"
 >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{uiLang === 'fa' ? 'سازنده سریع' : 'Builder'}</span>
              </UniversityGlassButton>
              <UniversityGlassButton
 size="sm"
 material="tinted"
 onClick={toggleFullscreen}
 className="hidden! lg:inline-flex! bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0284C7] dark:hover:bg-[#0369A1]"
 >
                <Maximize2 className="w-3.5 h-3.5 text-white" />
                <span>{uiLang === 'fa' ? 'تمام‌صفحه' : 'Fullscreen'}</span>
              </UniversityGlassButton>
              <UniversityGlassButton
 size="sm"
 material="clear"
 tint={0.35}
 onClick={handleNewBlank}
 >
                <FilePlus2 className="w-3.5 h-3.5 text-[#647783] dark:text-[#94A8B6]" />
                <span>{uiLang === 'fa' ? 'جدید' : 'Blank'}</span>
              </UniversityGlassButton>
              <UniversityGlassButton
 size="sm"
 material="clear"
 tint={0.35}
 onClick={handleReset}
 >
                <RotateCcw className="w-3.5 h-3.5 text-[#173B59] dark:text-[#64B5FF]" />
                <span>{uiLang === 'fa' ? 'بازنشانی' : 'Reset'}</span>
              </UniversityGlassButton>
              <UniversityGlassButton
 size="sm"
 material="clear"
 tint={0.35}
 onClick={() => fileInputRef.current?.click()}
 title={uiLang === 'fa' ? 'بارگذاری فایل پروژه JSON' : 'Import JSON Project'}
 >
                <Upload className="w-3.5 h-3.5 text-[#647783] dark:text-[#94A8B6]" />
                <span>{uiLang === 'fa' ? 'ورود JSON' : 'Import'}</span>
              </UniversityGlassButton>
              <button
 type="button"
 onClick={handleExportReport}
 className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-indigo-300 dark:border-indigo-700/70 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
 >
                <FileText className="w-3.5 h-3.5" />
                <span>{uiLang === 'fa' ? 'گزارش' : 'Report'}</span>
              </button>
              <button
 type="button"
 onClick={handleExportSvg}
 className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
 >
                <Download className="w-3.5 h-3.5" />
                <span>SVG</span>
              </button>
              <button
 type="button"
 onClick={handleExportJson}
 className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
 >
                <Download className="w-3.5 h-3.5" />
                <span>JSON</span>
              </button>
              <button
 type="button"
 onClick={() => setShowShortcutsModal(true)}
 title={uiLang === 'fa' ? 'کلیدهای میانبر (?)' : 'Keyboard Shortcuts (?)'}
 className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
 >
                <Keyboard className="w-3.5 h-3.5" />
                {narrow && <span>{fa ? 'میانبرها' : 'Shortcuts'}</span>}
              </button>
            </div>
          </div>

          {narrow && <div className="frame-presets flex items-center gap-1.5 pb-1">
            <button
 type="button"
 onClick={handleNewBlank}
 className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
 presetId === 'custom_blank'
 ? 'bg-teal-700 text-white'
 : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
 }`}
 >
              {uiLang === 'fa' ? 'بوم خالی (از صفر)' : 'Blank Canvas'}
            </button>
            {FRAME_2D_PRESETS.map((p) => {
              const active = p.id === presetId;
              return (
                <button
 key={p.id}
 type="button"
 onClick={() => handleSelectPreset(p.id)}
 className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
 active
 ? 'bg-teal-700 text-white'
 : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
 }`}
 >
                  {uiLang === 'fa' ? p.titleFa : p.titleEn}
                </button>
              );
            })}
          </div>}

          {(activePresetMeta || model.descFa) && (
            <div className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none">
              <RichMathText
                text={
                  activePresetMeta
                    ? uiLang === 'fa'
                      ? activePresetMeta.descFa
                      : activePresetMeta.descEn
                    : uiLang === 'fa'
                    ? model.descFa
                    : model.descEn
                }
              />
            </div>
          )}
        </div>
      )}

      {/* Main CAD Workspace: Fullscreen 100vw x 100vh Canvas + Floating HUD OR Normal Grid */}
      <div
        className={
          isExpanded
            ? 'relative w-full h-full'
            : `grid grid-cols-1 gap-3 items-start ${
                compact
                  ? 'xl:grid-cols-[minmax(0,1fr)_360px]'
                  : 'xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_440px]'
              }`
        }
      >
        {/* CAD Viewport Container */}
        <div
          data-frame-stage=""
          hidden={narrow && page !== 'design' && page !== 'results'}
          className={
            isExpanded
              ? 'w-full h-full'
              : 'min-w-0 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-2 sm:p-4 flex flex-col gap-2'
          }
        >
          {/* Normal Mode Top Tool Ribbon, Layer Strip & Contextual Bars */}
          {!isExpanded && (
            <>
              <div className="frame-ribbon">
              {cadToolDockBody}
              {narrow && (
                <div className="frame-display">
                  {modes ? (
                    <select className="uni-select" aria-label={fa ? 'نوع ابزار' : 'Tool type'} value={tool}
                      onChange={event => selectCadTool(event.target.value as CanvasTool)}>
                      {modes.map(mode => <option key={mode.id} value={mode.id}>{fa ? mode.fa : mode.en}</option>)}
                    </select>
                  ) : (
                    <select className="uni-select" aria-label={fa ? 'نمودار روی سازه' : 'Overlay'} value={activeDiagram}
                      onChange={event => setActiveDiagram(event.target.value as DiagramOverlay)}>
                      <option value="none">{fa ? 'بدون نمودار' : 'No diagram'}</option>
                      <option value="bmd">{fa ? 'لنگر خمشی M' : 'Moment M'}</option>
                      <option value="sfd">{fa ? 'نیروی برشی V' : 'Shear V'}</option>
                      <option value="afd">{fa ? 'نیروی محوری N' : 'Axial N'}</option>
                      <option value="deformed">{fa ? 'تغییرشکل' : 'Deflection'}</option>
                      <option value="stress">{fa ? 'تنش' : 'Stress'}</option>
                    </select>
                  )}
                  <button type="button" aria-expanded={layersOpen} onClick={() => setLayersOpen(v => !v)}>
                    <Layers size={17} aria-hidden="true" />
                    {isLoadMenuActive ? (fa ? 'تنظیم بار' : 'Load setup') : (fa ? 'تنظیمات' : 'Settings')}
                  </button>
                </div>
              )}
              <div hidden={narrow && (!layersOpen || isLoadMenuActive)} className="frame-layers flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-[#0E171C] border border-slate-200/80 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs">
                <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-0.5 sm:pb-0">
                  <button
 type="button"
 onClick={togglePureStructure}
 className={`min-h-[34px] px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
 isPureStructure
 ? 'bg-teal-700 text-white shadow-sm'
 : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
 }`}
 >
                    {uiLang === 'fa' ? 'سازه خالص' : 'Pure'}
                  </button>

                  <span className="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-0.5 shrink-0" />

                  {(
                    [
                      { checked: showLoads, toggle: () => setShowLoads((v) => !v), fa: 'بارها', en: 'Loads' },
                      { checked: showReactions, toggle: () => setShowReactions((v) => !v), fa: 'عکس‌العمل', en: 'Reactions' },
                      { checked: showValues, toggle: () => setShowValues((v) => !v), fa: 'اعداد', en: 'Values' },
                    ] as const
                  ).map((ly, i) => (
                    <button
 key={i}
 type="button"
 onClick={ly.toggle}
 className={`min-h-[34px] px-2 py-1 rounded-lg font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
 ly.checked
 ? 'bg-teal-50 dark:bg-teal-950/50 border-teal-300 dark:border-teal-700 text-teal-800 dark:text-teal-300'
 : 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
 }`}
 >
                      <span
                        className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center shrink-0 ${
                          ly.checked ? 'bg-teal-700 border-teal-700 text-white' : 'border-slate-400 dark:border-slate-500'
                        }`}
                      >
                        {ly.checked && (
                          <svg viewBox="0 0 12 12" className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth="2.4">
                            <path d="M2.5 6.2l2.3 2.3 4.7-4.8" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </span>
                      <span>{uiLang === 'fa' ? ly.fa : ly.en}</span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1 overflow-x-auto max-w-full pb-0.5 sm:pb-0">
                  <div className="flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 text-[11px] shrink-0">
                    <button
 type="button"
 onClick={() => handleToggleAnalysisMode('first_order')}
 className={`min-h-[30px] px-2 py-0.5 rounded font-semibold cursor-pointer whitespace-nowrap ${
 (model.analysisMode ?? 'first_order') === 'first_order'
 ? 'bg-teal-700 text-white'
 : 'text-slate-600 dark:text-slate-300'
 }`}
 >
                      {uiLang === 'fa' ? 'مرتبه ۱' : '1st'}
                    </button>
                    <button
 type="button"
 onClick={() => handleToggleAnalysisMode('p_delta')}
 className={`min-h-[30px] px-2 py-0.5 rounded font-semibold cursor-pointer whitespace-nowrap ${
 model.analysisMode === 'p_delta'
 ? 'bg-indigo-600 text-white'
 : 'text-slate-600 dark:text-slate-300'
 }`}
 >
                      P-Δ
                    </button>
                  </div>
                  {narrow && <label className="flex items-center gap-1">{fa ? 'شبکه' : 'Grid'}
                    <select className="uni-select" value={snapStep} dir="ltr" onChange={e => setSnapStep(Number(e.target.value))}>
                      {[0.25, 0.5, 1].map(n => <option key={n} value={n}>{n} m</option>)}
                    </select>
                  </label>}
                  {!narrow && (
                    [
                      { id: 'none', fa: 'هیچ', en: 'Off' },
                      { id: 'bmd', fa: 'M', en: 'M' },
                      { id: 'sfd', fa: 'V', en: 'V' },
                      { id: 'afd', fa: 'N', en: 'N' },
                      { id: 'deformed', fa: 'خیز', en: 'Disp' },
                      { id: 'stress', fa: 'تنش', en: 'σ/fy' },
                    ] as const
                  ).map((d) => (
                    <button
 key={d.id}
 type="button"
 onClick={() => setActiveDiagram(d.id)}
 className={`min-h-[34px] px-2.5 py-1 rounded-lg font-mono-tabular font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
 activeDiagram === d.id
 ? 'bg-slate-800 dark:bg-teal-700 text-white'
 : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
 }`}
 >
                      {uiLang === 'fa' ? d.fa : d.en}
                    </button>
                  ))}
                </div>
              </div>

              <div className="frame-context">{contextualActionBars}</div>
              </div>
            </>
          )}

          {/* Full-Width / Full-Screen Interactive 2D CAD Viewport Stage */}
          <div
            data-frame-canvas=""
            ref={viewportStageRef}
            className={
              isExpanded
                ? 'relative w-full h-full bg-slate-50 dark:bg-[#081014] overflow-hidden touch-none'
                : 'relative bg-slate-50 dark:bg-[#0B1216] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden touch-none'
            }
          >
            <svg
              ref={svgRef}
              direction="ltr"
              viewBox={`0 0 ${svgW} ${svgH}`}
              preserveAspectRatio="xMidYMid meet"
              onPointerDownCapture={handleSvgPointerDownCapture}
              onPointerDown={handleSvgPointerDown}
              onPointerMove={handleSvgPointerMove}
              onPointerLeave={() => setHoverInfo(null)}
              onClick={handleSvgClick}
              className={`w-full block select-none touch-none [direction:ltr] ${
                isExpanded ? 'h-full' : 'h-auto'
              } ${
                tool === 'add_node' ||
                tool === 'add_frame' ||
                tool === 'add_truss' ||
                tool === 'delete_item' ||
                isSupportMenuActive ||
                isLoadMenuActive
                  ? 'cursor-crosshair'
                  : tool === 'pan' || activeDragKind === 'pan'
                  ? 'cursor-grabbing'
                  : 'cursor-default'
              }`}
            >
              {/* Coordinate Grid & Axis Numbers (inspired by SW Frame 2D) */}
              <g className="stroke-slate-200/80 dark:stroke-slate-800/75 pointer-events-none" strokeWidth="1">
                {gridLines.xs.map((gx) => {
                  const px = bounds.toPxX(gx);
                  const isZero = Math.abs(gx) < 1e-6;
                  return (
                    <g key={`gx-${gx}`}>
                      <line
                        x1={px}
                        y1={0}
                        x2={px}
                        y2={svgH}
                        className={isZero ? 'stroke-slate-400/70 dark:stroke-slate-600/80' : undefined}
                        strokeWidth={isZero ? 1.4 : 1}
                      />
                      {px > 26 && px < svgW - 70 && (
                        <text
                          x={px + 3}
                          y={isExpanded ? svgH - 48 : svgH - 7}
                          stroke="none"
                          className="fill-slate-400 dark:fill-slate-500 font-mono-tabular text-[10px]"
                        >
                          {gx}
                        </text>
                      )}
                    </g>
                  );
                })}
                {gridLines.ys.map((gy) => {
                  const py = bounds.toPxY(gy);
                  const isZero = Math.abs(gy) < 1e-6;
                  return (
                    <g key={`gy-${gy}`}>
                      <line
                        x1={0}
                        y1={py}
                        x2={svgW}
                        y2={py}
                        className={isZero ? 'stroke-slate-400/70 dark:stroke-slate-600/80' : undefined}
                        strokeWidth={isZero ? 1.4 : 1}
                      />
                      {py > (isExpanded ? 68 : 14) && py < svgH - (isExpanded ? 54 : 22) && (
                        <text
                          x={6}
                          y={py - 3}
                          stroke="none"
                          className="fill-slate-400 dark:fill-slate-500 font-mono-tabular text-[10px]"
                        >
                          {gy}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>

              {/* Coordinate Origin Triad Gizmo (Bottom-Left: Red Y, Blue X) */}
              <g className="pointer-events-none" transform={`translate(28, ${svgH - (isExpanded ? 54 : 26)})`}>
                <line x1="0" y1="0" x2="0" y2="-22" stroke="#EF4444" strokeWidth="2" />
                <line x1="0" y1="0" x2="22" y2="0" stroke="#38BDF8" strokeWidth="2" />
                <text x="-3" y="-25" stroke="none" fill="#EF4444" className="font-mono-tabular text-[10px] font-bold">
                  Y
                </text>
                <text x="25" y="3" stroke="none" fill="#38BDF8" className="font-mono-tabular text-[10px] font-bold">
                  X
                </text>
              </g>

              {/* Hover Snap Crosshair for Add/Draw */}
              {(tool === 'add_node' || tool === 'add_frame' || tool === 'add_truss') && hoverInfo && (
                <circle
                  cx={bounds.toPxX(hoverInfo.wx)}
                  cy={bounds.toPxY(hoverInfo.wy)}
                  r={hoverInfo.snapNodeId || hoverInfo.memberSnap ? 9 : 6}
                  className="fill-amber-400/25 stroke-amber-500 pointer-events-none"
                  strokeWidth="1.6"
                  strokeDasharray={hoverInfo.snapNodeId ? undefined : '2 2'}
                />
              )}

              {/* Hover Ghost Preview for Adding Supports Anywhere */}
              {(() => {
                const sup = supportToolToType(tool);
                if (!sup || sup === 'free' || !hoverInfo || supportDragPreview) return null;
                const px = bounds.toPxX(hoverInfo.wx);
                const py = bounds.toPxY(hoverInfo.wy);
                const ang = sup === 'roller_x' ? -90 : 0;
                return (
                  <g className="pointer-events-none">
                    <circle cx={px} cy={py} r="7" className="fill-amber-400/25 stroke-amber-500" strokeWidth="1.5" />
                    <SupportGraphic support={sup} px={px} py={py} angleDeg={ang} ghost />
                  </g>
                );
              })()}

              {/* Dragging Support Ghost Preview (Moving Support to Node, Member, or Grid) */}
              {supportDragPreview && (
                <g className="pointer-events-none">
                  <circle
                    cx={bounds.toPxX(supportDragPreview.wx)}
                    cy={bounds.toPxY(supportDragPreview.wy)}
                    r={supportDragPreview.snapNodeId ? 11 : 7}
                    className="fill-amber-400/25 stroke-amber-500"
                    strokeWidth="2"
                    strokeDasharray="3 2"
                  />
                  <SupportGraphic
                    support={supportDragPreview.support}
                    px={bounds.toPxX(supportDragPreview.wx)}
                    py={bounds.toPxY(supportDragPreview.wy)}
                    angleDeg={supportDragPreview.angleDeg}
                    ghost
                  />
                </g>
              )}



              {/* Rubber-band preview when drawing Frame/Truss member */}
              {(tool === 'add_frame' || tool === 'add_truss') &&
                pendingStartNodeId &&
                hoverInfo &&
                (() => {
                  const startN = model.nodes.find((n) => n.id === pendingStartNodeId);
                  if (!startN) return null;
                  const x1 = bounds.toPxX(startN.x);
                  const y1 = bounds.toPxY(startN.y);
                  const x2 = bounds.toPxX(hoverInfo.wx);
                  const y2 = bounds.toPxY(hoverInfo.wy);
                  const dist = Math.hypot(hoverInfo.wx - startN.x, hoverInfo.wy - startN.y);
                  const ang = (Math.atan2(hoverInfo.wy - startN.y, hoverInfo.wx - startN.x) * 180) / Math.PI;
                  return (
                    <g className="pointer-events-none">
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        className="stroke-amber-500"
                        strokeWidth="2.4"
                        strokeDasharray={tool === 'add_truss' ? '5 3' : '6 4'}
                      />
                      <SvgBadge
                        x={(x1 + x2) / 2}
                        y={(y1 + y2) / 2 - 14}
                        text={`L=${dist.toFixed(2)}m (${ang.toFixed(0)}°)`}
                        textClass="fill-amber-700 dark:fill-amber-300"
                      />
                    </g>
                  );
                })()}

              {/* Internal Force Diagrams (BMD / SFD / AFD) */}
              {solved.ok &&
                (activeDiagram === 'bmd' || activeDiagram === 'sfd' || activeDiagram === 'afd') &&
                solved.memberResults.map((mr) => {
                  const n1 = model.nodes.find((n) => n.id === mr.startId);
                  const n2 = model.nodes.find((n) => n.id === mr.endId);
                  if (!n1 || !n2 || mr.stations.length < 2) return null;

                  const angle = (mr.angleDeg * Math.PI) / 180;
                  const nxScreen = -Math.sin(angle);
                  const nyScreen = -Math.cos(angle);
                  const signFlip = activeDiagram === 'bmd' ? -1 : 1;

                  const pts: string[] = [];
                  pts.push(`${bounds.toPxX(n1.x).toFixed(1)},${bounds.toPxY(n1.y).toFixed(1)}`);

                  let peakVal = 0;
                  let peakPxX = 0;
                  let peakPxY = 0;

                  mr.stations.forEach((st) => {
                    const val = activeDiagram === 'bmd' ? st.M_kNm : activeDiagram === 'sfd' ? st.V_kN : st.N_kN;
                    const offset = (val / maxValForOverlay) * DIAG_MAX_PX * signFlip;
                    const sx = bounds.toPxX(st.x) + nxScreen * offset;
                    const sy = bounds.toPxY(st.y) + nyScreen * offset;
                    pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
                    if (Math.abs(val) >= Math.abs(peakVal)) {
                      peakVal = val;
                      peakPxX = sx;
                      peakPxY = sy;
                    }
                  });
                  pts.push(`${bounds.toPxX(n2.x).toFixed(1)},${bounds.toPxY(n2.y).toFixed(1)}`);

                  const strokeCls =
                    activeDiagram === 'bmd'
                      ? 'stroke-rose-600 dark:stroke-rose-400 fill-rose-500/18'
                      : activeDiagram === 'sfd'
                      ? 'stroke-sky-600 dark:stroke-sky-400 fill-sky-500/18'
                      : peakVal >= 0
                      ? 'stroke-teal-700 dark:stroke-teal-400 fill-teal-500/18'
                      : 'stroke-amber-600 dark:stroke-amber-400 fill-amber-500/18';

                  const peakTextCls =
                    activeDiagram === 'bmd'
                      ? 'fill-rose-700 dark:fill-rose-300'
                      : activeDiagram === 'sfd'
                      ? 'fill-sky-700 dark:fill-sky-300'
                      : 'fill-teal-700 dark:fill-teal-300';

                  return (
                    <g key={`diag-${mr.memberId}`} className="pointer-events-none">
                      <polygon points={pts.join(' ')} className={strokeCls} strokeWidth="1.7" />
                    </g>
                  );
                })}

              {/* Deformed Shape Curve */}
              {solved.ok &&
                activeDiagram === 'deformed' &&
                solved.memberResults.map((mr) => {
                  const pts = mr.stations
                    .map((st) => {
                      const sx = bounds.toPxX(st.x) + st.dx_m * 1000 * deformPxFactor;
                      const sy = bounds.toPxY(st.y) - st.dy_m * 1000 * deformPxFactor;
                      return `${sx.toFixed(1)},${sy.toFixed(1)}`;
                    })
                    .join(' ');
                  return (
                    <polyline
                      key={`def-${mr.memberId}`}
                      points={pts}
                      fill="none"
                      className="stroke-rose-600 dark:stroke-rose-400 pointer-events-none"
                      strokeWidth="2.6"
                    />
                  );
                })}

              {/* Members + Interactive Loads & Decluttered Badges */}
              {model.members.map((m) => {
                const n1 = model.nodes.find((n) => n.id === m.startId);
                const n2 = model.nodes.find((n) => n.id === m.endId);
                if (!n1 || !n2) return null;
                const x1 = bounds.toPxX(n1.x);
                const y1 = bounds.toPxY(n1.y);
                const x2 = bounds.toPxX(n2.x);
                const y2 = bounds.toPxY(n2.y);
                const dxPx = x2 - x1;
                const dyPx = y2 - y1;
                const pxLen = Math.hypot(dxPx, dyPx) || 1;
                const ux = dxPx / pxLen;
                const uy = dyPx / pxLen;
                const isSel = m.id === selectedMemberId;
                const mx = (x1 + x2) / 2;
                const my = (y1 + y2) / 2;

                const mr = solved.ok ? solved.memberResults.find((r) => r.memberId === m.id) : undefined;
                const util = mr?.utilizationPct ?? 0;

                const memberStrokeClass =
                  activeDiagram === 'stress' && mr
                    ? mr.stressCheckKind === 'rc_elastic_only_unchecked'
                      ? 'stroke-slate-500 dark:stroke-slate-400'
                      : util > 100
                      ? 'stroke-rose-600 dark:stroke-rose-400'
                      : util > 75
                      ? 'stroke-amber-500 dark:stroke-amber-400'
                      : 'stroke-teal-700 dark:stroke-teal-400'
                    : isSel
                    ? 'stroke-teal-700 dark:stroke-teal-400'
                    : activeDiagram === 'deformed'
                    ? 'stroke-slate-400/60 dark:stroke-slate-600/60'
                    : 'stroke-slate-800 dark:stroke-slate-200';

                const distLoads = getMemberDistLoads(m);
                const pointLoads = getMemberPointLoads(m);
                const momentLoads = getMemberMomentLoads(m);
                const hasDist = distLoads.length > 0;
                const [primaryWDx, primaryWDy] = loadDirUnitScreen(distLoads[0]?.dir, dxPx, dyPx);
                const memberAngleDeg = (Math.atan2(dyPx, dxPx) * 180) / Math.PI;
                const spanCursorCls = Math.abs(dyPx) > Math.abs(dxPx) ? 'cursor-ns-resize' : 'cursor-ew-resize';
                const scaleCursorCls = Math.abs(primaryWDy) >= Math.abs(primaryWDx) ? 'cursor-ns-resize' : 'cursor-ew-resize';
                const memberLenWorld = Math.hypot(n2.x - n1.x, n2.y - n1.y);

                const labelOffsetX =
                  showLoads && hasDist ? primaryWDx * 14 : Math.abs(uy) > 0.5 ? 12 : 0;
                const labelOffsetY =
                  showLoads && hasDist ? primaryWDy * 14 : Math.abs(uy) > 0.5 ? 4 : 13;

                return (
                  <g key={m.id}>
                    <g
                      onPointerDown={(e) => handleMemberPointerDown(e, m)}
                      onClick={(e) => handleMemberClick(e, m)}
                      className={tool === 'select' ? 'cursor-move' : 'cursor-pointer'}
                    >
                      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth="24" />
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        className={memberStrokeClass}
                        strokeWidth={activeDiagram === 'stress' ? 5.5 : isSel ? 4.2 : 3.1}
                        strokeDasharray={m.kind === 'truss' ? '6 3' : undefined}
                      />
                    </g>

                    {(m.kind === 'truss' || m.releaseStart) && (
                      <circle
                        cx={x1 + ux * 11}
                        cy={y1 + uy * 11}
                        r="3.8"
                        onClick={(e) => {
                          if (tool === 'delete_item' && m.kind === 'frame') {
                            e.stopPropagation();
                            updateMember(m.id, { releaseStart: false });
                          }
                        }}
                        className={`fill-white dark:fill-[#0B1216] stroke-amber-500 ${
                          tool === 'delete_item' && m.kind === 'frame' ? 'cursor-pointer' : 'pointer-events-none'
                        }`}
                        strokeWidth="1.9"
                      />
                    )}
                    {(m.kind === 'truss' || m.releaseEnd) && (
                      <circle
                        cx={x2 - ux * 11}
                        cy={y2 - uy * 11}
                        r="3.8"
                        onClick={(e) => {
                          if (tool === 'delete_item' && m.kind === 'frame') {
                            e.stopPropagation();
                            updateMember(m.id, { releaseEnd: false });
                          }
                        }}
                        className={`fill-white dark:fill-[#0B1216] stroke-amber-500 ${
                          tool === 'delete_item' && m.kind === 'frame' ? 'cursor-pointer' : 'pointer-events-none'
                        }`}
                        strokeWidth="1.9"
                      />
                    )}

                    {/* All Distributed Loads w_k over [startRatio..endRatio] (selectable, length & height resizable by mouse) */}
                    {showLoads &&
                      distLoads.map((dl) => {
                        const w1 = dl.w1_kNm;
                        const w2 = dl.w2_kNm ?? w1;
                        const sr = dl.startRatio ?? 0;
                        const er = dl.endRatio ?? 1;
                        const ax1 = x1 + dxPx * sr;
                        const ay1 = y1 + dyPx * sr;
                        const ax2 = x1 + dxPx * er;
                        const ay2 = y1 + dyPx * er;
                        const [wDx, wDy] = loadDirUnitScreen(dl.dir, dxPx, dyPx);
                        const [h1, h2] = distLoadVisualHeights(w1, w2);
                        const tx1 = ax1 - wDx * h1;
                        const ty1 = ay1 - wDy * h1;
                        const tx2 = ax2 - wDx * h2;
                        const ty2 = ay2 - wDy * h2;
                        const tMidX = (tx1 + tx2) / 2;
                        const tMidY = (ty1 + ty2) / 2;
                        const isLoadSel =
                          selectedLoad?.memberId === m.id &&
                          selectedLoad?.kind === 'w' &&
                          selectedLoad?.loadId === dl.id;
                        const showDistHandles =
                          tool === 'select' ||
                          (isLoadSel && (tool === 'load_w' || tool === 'load_p' || tool === 'load_m0'));
                        const avgSign = w1 + w2 >= 0 ? 1 : -1;
                        const oppX = wDx * avgSign;
                        const oppY = wDy * avgSign;
                        const gx1 = ax1 + oppX * 12;
                        const gy1 = ay1 + oppY * 12;
                        const gx2 = ax2 + oppX * 12;
                        const gy2 = ay2 + oppY * 12;
                        const spanLabel = `${sr.toFixed(2)}–${er.toFixed(2)}L (${((er - sr) * memberLenWorld).toFixed(2)}m) · ${
                          Math.abs(w1 - w2) < 1e-3 ? `w=${w1}` : `${w1}→${w2}`
                        } kN/m`;
                        const readX = (gx1 + gx2) / 2 + oppX * 20;
                        const readY = (gy1 + gy2) / 2 + oppY * 20;

                        return (
                          <g
                            key={dl.id}
                            className={`stroke-amber-600 dark:stroke-amber-400 ${
                              isLoadSel ? 'fill-amber-500/26 dark:fill-amber-400/22' : 'fill-amber-500/14'
                            } ${tool === 'delete_item' ? 'cursor-pointer' : ''}`}
                            onClick={(e) => {
                              if (tool === 'delete_item') {
                                e.stopPropagation();
                                removeMemberLoadItem(m.id, 'w', dl.id);
                              } else if (tool === 'select') {
                                e.stopPropagation();
                                setSelectedMemberId(m.id);
                                setSelectedNodeId('');
                                setSelectedLoad({ memberId: m.id, kind: 'w', loadId: dl.id });
                              }
                            }}
                          >
                            {isLoadSel && (
                              <g className="pointer-events-none">
                                <line
                                  x1={tx1}
                                  y1={ty1}
                                  x2={gx1}
                                  y2={gy1}
                                  strokeDasharray="3 2"
                                  strokeWidth="1.2"
                                  className="stroke-teal-600 dark:stroke-teal-300"
                                />
                                <line
                                  x1={tx2}
                                  y1={ty2}
                                  x2={gx2}
                                  y2={gy2}
                                  strokeDasharray="3 2"
                                  strokeWidth="1.2"
                                  className="stroke-teal-600 dark:stroke-teal-300"
                                />
                                <line
                                  x1={gx1}
                                  y1={gy1}
                                  x2={gx2}
                                  y2={gy2}
                                  strokeWidth="1.4"
                                  className="stroke-teal-600/80 dark:stroke-teal-300/80"
                                />
                              </g>
                            )}

                            <polygon
                              points={`${ax1},${ay1} ${tx1},${ty1} ${tx2},${ty2} ${ax2},${ay2}`}
                              strokeWidth={isLoadSel ? '2' : '1.15'}
                              className={`${
                                isLoadSel ? 'stroke-teal-600 dark:stroke-teal-300' : ''
                              } ${
                                tool === 'delete_item'
                                  ? 'cursor-pointer'
                                  : tool === 'select'
                                  ? er - sr < 0.99
                                    ? 'cursor-move'
                                    : scaleCursorCls
                                  : 'pointer-events-none'
                              }`}
                              onPointerDown={(e) => {
                                if (tool !== 'select' || activePointersRef.current.size >= 2) return;
                                e.stopPropagation();
                                setSelectedMemberId(m.id);
                                setSelectedNodeId('');
                                setSelectedLoad({ memberId: m.id, kind: 'w', loadId: dl.id });
                                dragInfoRef.current = {
                                  kind: 'scale_w_body',
                                  memberId: m.id,
                                  loadId: dl.id,
                                  startClientX: e.clientX,
                                  startClientY: e.clientY,
                                  origW1: w1,
                                  origW2: w2,
                                  origSr: sr,
                                  origEr: er,
                                  gestureAxis: 'undecided',
                                  moved: false,
                                };
                                setActiveDragKind('scale_w_body');
                              }}
                            />
                            {[0.14, 0.38, 0.62, 0.86].map((frac) => {
                              const t = sr + (er - sr) * frac;
                              const bx = x1 + dxPx * t;
                              const by = y1 + dyPx * t;
                              const ht = h1 + (h2 - h1) * frac;
                              if (Math.abs(ht) < 2) return null;
                              const sx = bx - wDx * ht;
                              const sy = by - wDy * ht;
                              const tipX = bx - wDx * 3.5;
                              const tipY = by - wDy * 3.5;
                              return <line key={frac} x1={sx} y1={sy} x2={tipX} y2={tipY} strokeWidth="1.25" className="pointer-events-none" />;
                            })}

                            {showDistHandles && (
                              <>
                                {/* Top edge: scale uniform height/width (w1 & w2 together) */}
                                <line
                                  x1={tx1}
                                  y1={ty1}
                                  x2={tx2}
                                  y2={ty2}
                                  stroke="transparent"
                                  strokeWidth="20"
                                  className={scaleCursorCls}
                                  onPointerDown={(e) => {
                                    if (activePointersRef.current.size >= 2) return;
                                    e.stopPropagation();
                                    setSelectedMemberId(m.id);
                                    setSelectedNodeId('');
                                    setSelectedLoad({ memberId: m.id, kind: 'w', loadId: dl.id });
                                    dragInfoRef.current = {
                                      kind: 'scale_w_both',
                                      memberId: m.id,
                                      loadId: dl.id,
                                      startClientX: e.clientX,
                                      startClientY: e.clientY,
                                      origW1: w1,
                                      origW2: w2,
                                      moved: false,
                                    };
                                    setActiveDragKind('scale_w_both');
                                  }}
                                />
                                {/* Top-mid pill handle */}
                                <g
                                  transform={`rotate(${memberAngleDeg} ${tMidX} ${tMidY})`}
                                  className="pointer-events-none"
                                >
                                  <rect
                                    x={tMidX - 9}
                                    y={tMidY - 3.2}
                                    width="18"
                                    height="6.4"
                                    rx="3"
                                    className={`${
                                      isLoadSel
                                        ? 'fill-teal-600 dark:fill-teal-400'
                                        : 'fill-amber-500/90'
                                    } stroke-white dark:stroke-slate-900`}
                                    strokeWidth="1.2"
                                  />
                                </g>

                                {/* Side edges on trapezoid for dragging start/end length */}
                                <line
                                  x1={ax1}
                                  y1={ay1}
                                  x2={tx1}
                                  y2={ty1}
                                  stroke="transparent"
                                  strokeWidth="20"
                                  className={spanCursorCls}
                                  onPointerDown={(e) => {
                                    if (activePointersRef.current.size >= 2) return;
                                    e.stopPropagation();
                                    setSelectedMemberId(m.id);
                                    setSelectedNodeId('');
                                    setSelectedLoad({ memberId: m.id, kind: 'w', loadId: dl.id });
                                    dragInfoRef.current = {
                                      kind: 'span_w_start',
                                      memberId: m.id,
                                      loadId: dl.id,
                                      moved: false,
                                    };
                                    setActiveDragKind('span_w_start');
                                  }}
                                />
                                <line
                                  x1={ax2}
                                  y1={ay2}
                                  x2={tx2}
                                  y2={ty2}
                                  stroke="transparent"
                                  strokeWidth="20"
                                  className={spanCursorCls}
                                  onPointerDown={(e) => {
                                    if (activePointersRef.current.size >= 2) return;
                                    e.stopPropagation();
                                    setSelectedMemberId(m.id);
                                    setSelectedNodeId('');
                                    setSelectedLoad({ memberId: m.id, kind: 'w', loadId: dl.id });
                                    dragInfoRef.current = {
                                      kind: 'span_w_end',
                                      memberId: m.id,
                                      loadId: dl.id,
                                      moved: false,
                                    };
                                    setActiveDragKind('span_w_end');
                                  }}
                                />

                                {/* Dedicated Base Span Start Handle (◀) */}
                                <g
                                  className={spanCursorCls}
                                  onPointerDown={(e) => {
                                    if (activePointersRef.current.size >= 2) return;
                                    e.stopPropagation();
                                    setSelectedMemberId(m.id);
                                    setSelectedNodeId('');
                                    setSelectedLoad({ memberId: m.id, kind: 'w', loadId: dl.id });
                                    dragInfoRef.current = {
                                      kind: 'span_w_start',
                                      memberId: m.id,
                                      loadId: dl.id,
                                      moved: false,
                                    };
                                    setActiveDragKind('span_w_start');
                                  }}
                                >
                                  <circle cx={gx1} cy={gy1} r="20" fill="transparent" stroke="none" />
                                  <g transform={`rotate(${memberAngleDeg} ${gx1} ${gy1})`} className="pointer-events-none">
                                    <rect
                                      x={gx1 - 4.5}
                                      y={gy1 - 6.5}
                                      width="9"
                                      height="13"
                                      rx="2.5"
                                      className={`${
                                        isLoadSel
                                          ? 'fill-teal-600 dark:fill-teal-400'
                                          : 'fill-slate-600/85 dark:fill-slate-300/85'
                                      } stroke-white dark:stroke-slate-900`}
                                      strokeWidth="1.2"
                                    />
                                    <line x1={gx1} y1={gy1 - 3} x2={gx1} y2={gy1 + 3} className="stroke-white dark:stroke-slate-900" strokeWidth="1.2" />
                                  </g>
                                </g>

                                {/* Dedicated Base Span End Handle (▶) */}
                                <g
                                  className={spanCursorCls}
                                  onPointerDown={(e) => {
                                    if (activePointersRef.current.size >= 2) return;
                                    e.stopPropagation();
                                    setSelectedMemberId(m.id);
                                    setSelectedNodeId('');
                                    setSelectedLoad({ memberId: m.id, kind: 'w', loadId: dl.id });
                                    dragInfoRef.current = {
                                      kind: 'span_w_end',
                                      memberId: m.id,
                                      loadId: dl.id,
                                      moved: false,
                                    };
                                    setActiveDragKind('span_w_end');
                                  }}
                                >
                                  <circle cx={gx2} cy={gy2} r="20" fill="transparent" stroke="none" />
                                  <g transform={`rotate(${memberAngleDeg} ${gx2} ${gy2})`} className="pointer-events-none">
                                    <rect
                                      x={gx2 - 4.5}
                                      y={gy2 - 6.5}
                                      width="9"
                                      height="13"
                                      rx="2.5"
                                      className={`${
                                        isLoadSel
                                          ? 'fill-teal-600 dark:fill-teal-400'
                                          : 'fill-slate-600/85 dark:fill-slate-300/85'
                                      } stroke-white dark:stroke-slate-900`}
                                      strokeWidth="1.2"
                                    />
                                    <line x1={gx2} y1={gy2 - 3} x2={gx2} y2={gy2 + 3} className="stroke-white dark:stroke-slate-900" strokeWidth="1.2" />
                                  </g>
                                </g>

                                {/* Top-Start Corner Handle (w₁) */}
                                <circle
                                  cx={tx1}
                                  cy={ty1}
                                  r="20"
                                  fill="transparent"
                                  stroke="none"
                                  className={scaleCursorCls}
                                  onPointerDown={(e) => {
                                    if (activePointersRef.current.size >= 2) return;
                                    e.stopPropagation();
                                    setSelectedMemberId(m.id);
                                    setSelectedNodeId('');
                                    setSelectedLoad({ memberId: m.id, kind: 'w', loadId: dl.id });
                                    dragInfoRef.current = {
                                      kind: 'scale_w1',
                                      memberId: m.id,
                                      loadId: dl.id,
                                      startClientX: e.clientX,
                                      startClientY: e.clientY,
                                      origW1: w1,
                                      origW2: w2,
                                      moved: false,
                                    };
                                    setActiveDragKind('scale_w1');
                                  }}
                                />
                                <circle
                                  cx={tx1}
                                  cy={ty1}
                                  r={isLoadSel ? '5.2' : '4.3'}
                                  className={`${
                                    isLoadSel ? 'fill-teal-500' : 'fill-amber-500'
                                  } stroke-white dark:stroke-slate-900 pointer-events-none`}
                                  strokeWidth="1.4"
                                />

                                {/* Top-End Corner Handle (w₂) */}
                                <circle
                                  cx={tx2}
                                  cy={ty2}
                                  r="20"
                                  fill="transparent"
                                  stroke="none"
                                  className={scaleCursorCls}
                                  onPointerDown={(e) => {
                                    if (activePointersRef.current.size >= 2) return;
                                    e.stopPropagation();
                                    setSelectedMemberId(m.id);
                                    setSelectedNodeId('');
                                    setSelectedLoad({ memberId: m.id, kind: 'w', loadId: dl.id });
                                    dragInfoRef.current = {
                                      kind: 'scale_w2',
                                      memberId: m.id,
                                      loadId: dl.id,
                                      startClientX: e.clientX,
                                      startClientY: e.clientY,
                                      origW1: w1,
                                      origW2: w2,
                                      moved: false,
                                    };
                                    setActiveDragKind('scale_w2');
                                  }}
                                />
                                <circle
                                  cx={tx2}
                                  cy={ty2}
                                  r={isLoadSel ? '5.2' : '4.3'}
                                  className={`${
                                    isLoadSel ? 'fill-teal-500' : 'fill-amber-500'
                                  } stroke-white dark:stroke-slate-900 pointer-events-none`}
                                  strokeWidth="1.4"
                                />
                              </>
                            )}

                            {isLoadSel && (
                              <g className="pointer-events-none">
                                <rect
                                  x={readX - Math.max(66, spanLabel.length * 3.1)}
                                  y={readY - 9}
                                  width={Math.max(132, spanLabel.length * 6.2)}
                                  height="18"
                                  rx="4"
                                  className="fill-slate-900/90 dark:fill-slate-100/95 stroke-teal-500/80"
                                  strokeWidth="1"
                                />
                                <text
                                  x={readX}
                                  y={readY + 3.2}
                                  textAnchor="middle"
                                  direction="ltr"
                                  fontSize="9.5"
                                  fontWeight="700"
                                  className="fill-white dark:fill-slate-900 font-mono-tabular"
                                >
                                  {spanLabel}
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}

                    {/* All Point Loads P_i (clickable individually with Eraser, independently draggable) */}
                    {showLoads &&
                      pointLoads.map((pl) => {
                        const [pDx, pDy] = loadDirUnitScreen(pl.dir, dxPx, dyPx);
                        const bx = x1 + dxPx * pl.ratio;
                        const by = y1 + dyPx * pl.ratio;
                        const signP = pl.p_kN >= 0 ? 1 : -1;
                        const lenP = Math.max(22, Math.min(40, Math.abs(pl.p_kN) * 0.7 + 14));
                        const sx = bx - pDx * signP * lenP;
                        const sy = by - pDy * signP * lenP;
                        const ex = bx - pDx * signP * 5;
                        const ey = by - pDy * signP * 5;
                        const ax = pDx * signP;
                        const ay = pDy * signP;
                        const pxTip = -ay;
                        const pyTip = ax;
                        const arrowPts = `${ex},${ey} ${ex - ax * 6 + pxTip * 3},${ey - ay * 6 + pyTip * 3} ${ex - ax * 6 - pxTip * 3},${ey - ay * 6 - pyTip * 3}`;
                        const isPSel =
                          selectedLoad?.memberId === m.id &&
                          selectedLoad?.kind === 'p' &&
                          selectedLoad?.loadId === pl.id;
                        return (
                          <g
                            key={pl.id}
                            className={
                              isPSel
                                ? 'stroke-teal-600 dark:stroke-teal-300 fill-teal-600 dark:fill-teal-300'
                                : 'stroke-rose-600 dark:stroke-rose-400 fill-rose-600 dark:fill-rose-400'
                            }
                          >
                            <g
                              className={tool === 'select' ? 'cursor-grab active:cursor-grabbing' : tool === 'delete_item' ? 'cursor-pointer' : undefined}
                              onPointerDown={(e) => {
                                if (tool !== 'select' || activePointersRef.current.size >= 2) return;
                                e.stopPropagation();
                                setSelectedMemberId(m.id);
                                setSelectedNodeId('');
                                setSelectedLoad({ memberId: m.id, kind: 'p', loadId: pl.id });
                                dragInfoRef.current = { kind: 'move_p', memberId: m.id, loadId: pl.id, moved: false };
                                setActiveDragKind('move_p');
                              }}
                              onClick={(e) => {
                                if (tool === 'delete_item') {
                                  e.stopPropagation();
                                  removeMemberLoadItem(m.id, 'p', pl.id);
                                }
                              }}
                            >
                              <line x1={sx} y1={sy} x2={ex} y2={ey} stroke="transparent" strokeWidth="22" />
                              <line x1={sx} y1={sy} x2={ex - ax * 3} y2={ey - ay * 3} strokeWidth={isPSel ? '2.8' : '2.1'} />
                              <polygon points={arrowPts} stroke="none" />
                            </g>
                            {tool === 'select' && (
                              <>
                                <circle
                                  cx={sx}
                                  cy={sy}
                                  r="20"
                                  fill="transparent"
                                  stroke="none"
                                  className="cursor-ns-resize"
                                  onPointerDown={(e) => {
                                    if (activePointersRef.current.size >= 2) return;
                                    e.stopPropagation();
                                    setSelectedMemberId(m.id);
                                    setSelectedNodeId('');
                                    setSelectedLoad({ memberId: m.id, kind: 'p', loadId: pl.id });
                                    dragInfoRef.current = { kind: 'scale_p', memberId: m.id, loadId: pl.id, moved: false };
                                    setActiveDragKind('scale_p');
                                  }}
                                />
                                <circle
                                  cx={sx}
                                  cy={sy}
                                  r={isPSel ? '5.2' : '4.5'}
                                  className={`${isPSel ? 'fill-teal-500' : 'fill-rose-500'} stroke-white dark:stroke-slate-900 pointer-events-none`}
                                  strokeWidth="1.4"
                                />
                              </>
                            )}
                          </g>
                        );
                      })}

                    {/* All Concentrated Member Moments M0_j (clickable individually with Eraser, independently draggable) */}
                    {showLoads &&
                      momentLoads.map((ml) => {
                        const cx = x1 + dxPx * ml.ratio;
                        const cy = y1 + dyPx * ml.ratio;
                        const isMSel =
                          selectedLoad?.memberId === m.id &&
                          selectedLoad?.kind === 'm0' &&
                          selectedLoad?.loadId === ml.id;
                        return (
                          <g
                            key={ml.id}
                            className={`${
                              isMSel
                                ? 'stroke-teal-600 dark:stroke-teal-300 text-teal-600 dark:text-teal-300'
                                : 'stroke-violet-600 dark:stroke-violet-400 text-violet-600 dark:text-violet-400'
                            }`}
                          >
                            <g
                              className={tool === 'select' ? 'cursor-grab active:cursor-grabbing' : tool === 'delete_item' ? 'cursor-pointer' : undefined}
                              onPointerDown={(e) => {
                                if (tool !== 'select' || activePointersRef.current.size >= 2) return;
                                e.stopPropagation();
                                setSelectedMemberId(m.id);
                                setSelectedNodeId('');
                                setSelectedLoad({ memberId: m.id, kind: 'm0', loadId: ml.id });
                                dragInfoRef.current = { kind: 'move_m0', memberId: m.id, loadId: ml.id, moved: false };
                                setActiveDragKind('move_m0');
                              }}
                              onClick={(e) => {
                                if (tool === 'delete_item') {
                                  e.stopPropagation();
                                  removeMemberLoadItem(m.id, 'm0', ml.id);
                                }
                              }}
                            >
                              <circle cx={cx} cy={cy} r="22" fill="transparent" stroke="none" />
                              <MomentArrowGraphic cx={cx} cy={cy} r={11.5} val={ml.m0_kNm} strokeWidth={isMSel ? '2.7' : '2'} />
                              <circle cx={cx} cy={cy} r="2.6" className={isMSel ? 'fill-teal-600' : 'fill-violet-600'} />
                            </g>
                            {tool === 'select' && (
                              <>
                                <circle
                                  cx={cx}
                                  cy={cy - 11.5}
                                  r="20"
                                  fill="transparent"
                                  stroke="none"
                                  className="cursor-ns-resize"
                                  onPointerDown={(e) => {
                                    if (activePointersRef.current.size >= 2) return;
                                    e.stopPropagation();
                                    setSelectedMemberId(m.id);
                                    setSelectedNodeId('');
                                    setSelectedLoad({ memberId: m.id, kind: 'm0', loadId: ml.id });
                                    dragInfoRef.current = {
                                      kind: 'scale_m0',
                                      memberId: m.id,
                                      loadId: ml.id,
                                      startClientY: e.clientY,
                                      origM0: ml.m0_kNm,
                                      moved: false,
                                    };
                                    setActiveDragKind('scale_m0');
                                  }}
                                />
                                <circle
                                  cx={cx}
                                  cy={cy - 11.5}
                                  r={isMSel ? '5.2' : '4.5'}
                                  className={`${isMSel ? 'fill-teal-500' : 'fill-violet-600'} stroke-white dark:stroke-slate-900 pointer-events-none`}
                                  strokeWidth="1.4"
                                />
                              </>
                            )}
                          </g>
                        );
                      })}

                    {activeDiagram !== 'stress' && (
                      <text
                        x={mx + labelOffsetX}
                        y={my + labelOffsetY}
                        textAnchor="middle"
                        direction="ltr"
                        strokeWidth="3.2"
                        strokeLinejoin="round"
                        className="pointer-events-none fill-slate-600 dark:fill-slate-300 stroke-white/95 dark:stroke-[#0B1216]/95 [paint-order:stroke] font-mono-tabular text-[11px] font-bold"
                      >
                        {m.label}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Member Station Probe Cursor */}
              {probeStation && (activeMember || inspectorTab === 'member_diag') && (
                <circle
                  cx={bounds.toPxX(probeStation.x)}
                  cy={bounds.toPxY(probeStation.y)}
                  r="6"
                  className="fill-amber-400 stroke-slate-900 dark:stroke-white pointer-events-none"
                  strokeWidth="1.8"
                />
              )}

              {/* Support Symbols, Rotation Handle, Interactive Nodal Loads, Reactions & Nodes */}
              {model.nodes.map((n) => {
                const px = bounds.toPxX(n.x);
                const py = bounds.toPxY(n.y);
                const isSel = n.id === selectedNodeId || n.id === pendingStartNodeId;
                const nr = solved.ok ? solved.nodeResults[n.id] : undefined;
                const visAngle = getSupportVisualAngle(n);
                const radSup = (visAngle * Math.PI) / 180;
                const rotKnobX = px + 32 * Math.sin(radSup);
                const rotKnobY = py + 32 * Math.cos(radSup);

                return (
                  <g key={n.id}>
                    {/* Interactive Support Symbol (grab body to move position, click with Eraser to remove support) */}
                    {n.support !== 'free' && (
                      <g
                        onPointerDown={(e) => handleSupportPointerDown(e, n)}
                        onClick={(e) => handleSupportClick(e, n)}
                        className={tool === 'select' ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}
                      >
                        <SupportGraphic support={n.support} px={px} py={py} angleDeg={visAngle} />
                      </g>
                    )}

                    {/* Direct Support Rotation Handle on selected supported node */}
                    {n.support !== 'free' && (isSel || (activeDragKind === 'rotate_support' && n.id === selectedNodeId)) && tool === 'select' && (
                      <g>
                        <line
                          x1={px + 15 * Math.sin(radSup)}
                          y1={py + 15 * Math.cos(radSup)}
                          x2={rotKnobX}
                          y2={rotKnobY}
                          className="stroke-amber-500/85 pointer-events-none"
                          strokeWidth="1.6"
                          strokeDasharray="2 2"
                        />
                        <circle
                          cx={rotKnobX}
                          cy={rotKnobY}
                          r="20"
                          fill="transparent"
                          className="cursor-grab active:cursor-grabbing"
                          onPointerDown={(e) => {
                            if (activePointersRef.current.size >= 2) return;
                            e.stopPropagation();
                            setSelectedNodeId(n.id);
                            setSelectedMemberId('');
                            dragInfoRef.current = { kind: 'rotate_support', nodeId: n.id, moved: false };
                            setActiveDragKind('rotate_support');
                          }}
                        />
                        <circle
                          cx={rotKnobX}
                          cy={rotKnobY}
                          r="5.6"
                          className="fill-amber-500 stroke-white dark:stroke-slate-900 pointer-events-none"
                          strokeWidth="1.6"
                        />
                        {activeDragKind === 'rotate_support' && (
                          <SvgBadge
                            x={rotKnobX + 18 * Math.sin(radSup)}
                            y={rotKnobY + 16 * Math.cos(radSup)}
                            text={`${visAngle}°`}
                            textClass="fill-amber-700 dark:fill-amber-300"
                          />
                        )}
                      </g>
                    )}

                    {/* Node Dot (grab center dot to move node coordinates) */}
                    <g
                      onPointerDown={(e) => handleNodePointerDown(e, n)}
                      onDoubleClick={(e) => handleNodeDoubleClick(e, n)}
                      onClick={(e) => handleNodeClick(e, n.id)}
                      className={tool === 'select' ? 'cursor-move' : 'cursor-pointer'}
                    >
                      <circle cx={px} cy={py} r="22" fill="transparent" />
                      <circle
                        cx={px}
                        cy={py}
                        r={isSel ? 7.2 : 5.6}
                        className={
                          isSel
                            ? 'fill-amber-500 stroke-white dark:stroke-slate-900'
                            : 'fill-teal-700 dark:fill-teal-400 stroke-white dark:stroke-slate-900'
                        }
                        strokeWidth="2"
                      />
                      <text
                        x={px + 10}
                        y={py - 9}
                        direction="ltr"
                        strokeWidth="3.2"
                        strokeLinejoin="round"
                        className="fill-slate-800 dark:fill-slate-100 stroke-white/95 dark:stroke-[#0B1216]/95 [paint-order:stroke] font-mono-tabular text-[12px] font-bold pointer-events-none"
                      >
                        {n.label}
                      </text>
                    </g>

                    {/* Interactive Nodal Fx (clickable with Eraser) */}
                    {showLoads && Math.abs(n.fx_kN) > 1e-3 && (() => {
                      const dir = n.fx_kN > 0 ? 1 : -1;
                      const lenF = Math.max(22, Math.min(40, Math.abs(n.fx_kN) * 0.65 + 14));
                      const startX = px - dir * lenF;
                      const endX = px - dir * 7;
                      return (
                        <g
                          className={`stroke-rose-600 dark:stroke-rose-400 fill-rose-600 dark:fill-rose-400 ${
                            tool === 'delete_item' ? 'cursor-pointer' : ''
                          }`}
                          onClick={(e) => {
                            if (tool === 'delete_item') {
                              e.stopPropagation();
                              updateNode(n.id, { fx_kN: 0 });
                            }
                          }}
                        >
                          <line x1={startX} y1={py} x2={endX} y2={py} stroke="transparent" strokeWidth="20" />
                          <line x1={startX} y1={py} x2={endX} y2={py} strokeWidth="2.1" className="pointer-events-none" />
                          <polygon points={`${endX - dir * 5},${py - 3.2} ${endX - dir * 5},${py + 3.2} ${endX},${py}`} className="pointer-events-none" />
                          {tool === 'select' && (
                            <>
                              <circle
                                cx={startX}
                                cy={py}
                                r="20"
                                fill="transparent"
                                stroke="none"
                                className="cursor-ew-resize"
                                onPointerDown={(e) => {
                                  if (activePointersRef.current.size >= 2) return;
                                  e.stopPropagation();
                                  setSelectedNodeId(n.id);
                                  setSelectedMemberId('');
                                  dragInfoRef.current = {
                                    kind: 'scale_node_fx',
                                    nodeId: n.id,
                                    startClientY: e.clientY,
                                    origVal: n.fx_kN,
                                    moved: false,
                                  };
                                  setActiveDragKind('scale_node_fx');
                                }}
                              />
                              <circle
                                cx={startX}
                                cy={py}
                                r="4.5"
                                className="fill-rose-500 stroke-white dark:stroke-slate-900 pointer-events-none"
                                strokeWidth="1.4"
                              />
                            </>
                          )}
                        </g>
                      );
                    })()}

                    {/* Interactive Nodal Fy (clickable with Eraser) */}
                    {showLoads && Math.abs(n.fy_kN) > 1e-3 && (() => {
                      const down = n.fy_kN < 0;
                      const lenF = Math.max(22, Math.min(40, Math.abs(n.fy_kN) * 0.65 + 14));
                      const startY = down ? py - lenF : py + lenF;
                      const endY = down ? py - 7 : py + 7;
                      return (
                        <g
                          className={`stroke-rose-600 dark:stroke-rose-400 fill-rose-600 dark:fill-rose-400 ${
                            tool === 'delete_item' ? 'cursor-pointer' : ''
                          }`}
                          onClick={(e) => {
                            if (tool === 'delete_item') {
                              e.stopPropagation();
                              updateNode(n.id, { fy_kN: 0 });
                            }
                          }}
                        >
                          <line x1={px} y1={startY} x2={px} y2={endY} stroke="transparent" strokeWidth="20" />
                          <line x1={px} y1={startY} x2={px} y2={endY} strokeWidth="2.1" className="pointer-events-none" />
                          <polygon points={`${px - 3.2},${endY + (down ? -5 : 5)} ${px + 3.2},${endY + (down ? -5 : 5)} ${px},${endY}`} className="pointer-events-none" />
                          {tool === 'select' && (
                            <>
                              <circle
                                cx={px}
                                cy={startY}
                                r="20"
                                fill="transparent"
                                stroke="none"
                                className="cursor-ns-resize"
                                onPointerDown={(e) => {
                                  if (activePointersRef.current.size >= 2) return;
                                  e.stopPropagation();
                                  setSelectedNodeId(n.id);
                                  setSelectedMemberId('');
                                  dragInfoRef.current = {
                                    kind: 'scale_node_fy',
                                    nodeId: n.id,
                                    startClientY: e.clientY,
                                    origVal: n.fy_kN,
                                    moved: false,
                                  };
                                  setActiveDragKind('scale_node_fy');
                                }}
                              />
                              <circle
                                cx={px}
                                cy={startY}
                                r="4.5"
                                className="fill-rose-500 stroke-white dark:stroke-slate-900 pointer-events-none"
                                strokeWidth="1.4"
                              />
                            </>
                          )}
                        </g>
                      );
                    })()}

                    {/* Interactive Nodal Mz (clickable with Eraser) */}
                    {showLoads && Math.abs(n.mz_kNm) > 1e-3 && (
                      <g
                        className={`stroke-violet-600 dark:stroke-violet-400 text-violet-600 dark:text-violet-400 ${
                          tool === 'delete_item' ? 'cursor-pointer' : ''
                        }`}
                        onClick={(e) => {
                          if (tool === 'delete_item') {
                            e.stopPropagation();
                            updateNode(n.id, { mz_kNm: 0 });
                          }
                        }}
                      >
                        <circle cx={px} cy={py} r="22" fill="transparent" stroke="none" />
                        <MomentArrowGraphic cx={px} cy={py} r={12.5} val={n.mz_kNm} strokeWidth="1.9" />
                        {tool === 'select' && (
                          <>
                            <circle
                              cx={px}
                              cy={py - 12.5}
                              r="20"
                              fill="transparent"
                              stroke="none"
                              className="cursor-ns-resize"
                              onPointerDown={(e) => {
                                if (activePointersRef.current.size >= 2) return;
                                e.stopPropagation();
                                setSelectedNodeId(n.id);
                                setSelectedMemberId('');
                                dragInfoRef.current = {
                                  kind: 'scale_node_mz',
                                  nodeId: n.id,
                                  startClientY: e.clientY,
                                  origVal: n.mz_kNm,
                                  moved: false,
                                };
                                setActiveDragKind('scale_node_mz');
                              }}
                            />
                            <circle
                              cx={px}
                              cy={py - 12.5}
                              r="4.5"
                              className="fill-violet-600 stroke-white dark:stroke-slate-900 pointer-events-none"
                              strokeWidth="1.4"
                            />
                          </>
                        )}
                      </g>
                    )}

                    {/* Crisp Support Reaction Vectors (Rx, Ry, Rmz) */}
                    {solved.ok && nr && showReactions && n.support !== 'free' && (
                      <g className="pointer-events-none stroke-emerald-600 dark:stroke-emerald-400 fill-emerald-600 dark:fill-emerald-400">
                        {Math.abs(nr.ry_kN) > 0.05 && (() => {
                          const up = nr.ry_kN > 0;
                          const yTop = py + 20;
                          const yBot = py + 41;
                          const tipY = up ? yTop : yBot;
                          const tailY = up ? yBot : yTop;
                          const dirY = up ? -1 : 1;
                          return (
                            <g>
                              <line x1={px} y1={tailY} x2={px} y2={tipY - dirY * 3} strokeWidth="2" />
                              <polygon
                                points={`${px},${tipY} ${px - 3.2},${tipY - dirY * 5} ${px + 3.2},${tipY - dirY * 5}`}
                                stroke="none"
                              />
                            </g>
                          );
                        })()}

                        {Math.abs(nr.rx_kN) > 0.05 && (() => {
                          const dirX = nr.rx_kN > 0 ? 1 : -1;
                          const xInner = n.support === 'roller_x' ? px - 22 : px - 14;
                          const xOuter = xInner - 21;
                          const tipX = dirX > 0 ? xInner : xOuter;
                          const tailX = dirX > 0 ? xOuter : xInner;
                          return (
                            <g>
                              <line x1={tailX} y1={py + 6} x2={tipX - dirX * 3} y2={py + 6} strokeWidth="2" />
                              <polygon
                                points={`${tipX},${py + 6} ${tipX - dirX * 5},${py + 2.8} ${tipX - dirX * 5},${py + 9.2}`}
                                stroke="none"
                              />
                            </g>
                          );
                        })()}

                        {Math.abs(nr.rmz_kNm) > 0.05 && (
                          <g>
                            <path
                              d={`M ${px - 15},${py - 2} A 11 11 0 0 1 ${px - 5},${py - 14}`}
                              fill="none"
                              strokeWidth="1.8"
                            />
                            <polygon
                              points={
                                nr.rmz_kNm >= 0
                                  ? `${px - 15},${py - 1} ${px - 17.5},${py - 5.5} ${px - 12},${py - 4.5}`
                                  : `${px - 4},${py - 14} ${px - 8.5},${py - 16.5} ${px - 7.5},${py - 11}`
                              }
                              stroke="none"
                            />
                          </g>
                        )}
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Top-Layer Collision-Free Numeric Value Badges (Always above bars, diagrams & supports) */}
              <g className="pointer-events-none">
                {resolvedBadges.map((b) => (
                  <SvgBadge
                    key={b.id}
                    x={b.cx}
                    y={b.cy}
                    text={b.text}
                    textClass={b.textClass}
                    boxClass={b.boxClass}
                    leaderX={b.anchorX}
                    leaderY={b.anchorY}
                  />
                ))}
              </g>

              {/* Topmost Live Ghost Load Preview (Hovering with Load Tool OR Dragging Load Chip onto Member/Node) */}
              {((isLoadMenuActive && hoverInfo && !activeDragKind) || loadDragPreview?.overSvg) && (() => {
                const previewTool = (loadDragPreview?.overSvg ? loadDragPreview.loadTool : tool) as
                  | 'load_p'
                  | 'load_w'
                  | 'load_m0'
                  | 'load_fy'
                  | 'load_fx'
                  | 'load_mz';
                const previewVal = loadDragPreview?.overSvg ? loadDragPreview.val : brushVal;
                const pHover = loadDragPreview?.overSvg ? loadDragPreview : hoverInfo;
                if (!pHover) return null;

                const curPx = bounds.toPxX(pHover.wx);
                const curPy = bounds.toPxY(pHover.wy);
                const isMemTool = previewTool === 'load_p' || previewTool === 'load_w' || previewTool === 'load_m0';

                if (isMemTool) {
                  const snapMem = pHover.memberSnap
                    ? model.members.find((m) => m.id === pHover.memberSnap?.memberId)
                    : undefined;
                  const sn1 = snapMem ? model.nodes.find((n) => n.id === snapMem.startId) : undefined;
                  const sn2 = snapMem ? model.nodes.find((n) => n.id === snapMem.endId) : undefined;

                  return (
                    <g className="pointer-events-none">
                      {model.members.map((tm) => {
                        const tn1 = model.nodes.find((n) => n.id === tm.startId);
                        const tn2 = model.nodes.find((n) => n.id === tm.endId);
                        if (!tn1 || !tn2) return null;
                        const isTarget = tm.id === snapMem?.id;
                        return (
                          <line
                            key={`ghost-target-${tm.id}`}
                            x1={bounds.toPxX(tn1.x)}
                            y1={bounds.toPxY(tn1.y)}
                            x2={bounds.toPxX(tn2.x)}
                            y2={bounds.toPxY(tn2.y)}
                            className={
                              isTarget
                                ? previewTool === 'load_w'
                                  ? 'stroke-amber-400/75'
                                  : previewTool === 'load_m0'
                                  ? 'stroke-violet-400/75'
                                  : 'stroke-rose-400/75'
                                : 'stroke-rose-400/20'
                            }
                            strokeWidth={isTarget ? 12 : 8}
                            strokeLinecap="round"
                            strokeDasharray={isTarget ? undefined : '4 4'}
                          />
                        );
                      })}

                      {snapMem && sn1 && sn2 && pHover.memberSnap ? (
                        (() => {
                          const x1 = bounds.toPxX(sn1.x);
                          const y1 = bounds.toPxY(sn1.y);
                          const x2 = bounds.toPxX(sn2.x);
                          const y2 = bounds.toPxY(sn2.y);
                          const dxPx = x2 - x1;
                          const dyPx = y2 - y1;
                          const bx = x1 + dxPx * pHover.memberSnap.t;
                          const by = y1 + dyPx * pHover.memberSnap.t;

                          if (previewTool === 'load_w') {
                            const effWDir = resolveMemberLoadDir(snapMem, model.nodes, loadDirBrush);
                            const [wDx, wDy] = loadDirUnitScreen(effWDir, dxPx, dyPx);
                            const [sr, er] = wSpanRange;
                            const ax1 = x1 + dxPx * sr;
                            const ay1 = y1 + dyPx * sr;
                            const ax2 = x1 + dxPx * er;
                            const ay2 = y1 + dyPx * er;
                            const w2Preview = wEndBrush ?? previewVal;
                            const mW = Math.max(1, Math.abs(previewVal), Math.abs(w2Preview));
                            const h1 = (previewVal / mW) * 22;
                            const h2 = (w2Preview / mW) * 22;
                            const tx1 = ax1 - wDx * h1;
                            const ty1 = ay1 - wDy * h1;
                            const tx2 = ax2 - wDx * h2;
                            const ty2 = ay2 - wDy * h2;
                            return (
                              <g className="stroke-amber-500 fill-amber-500/25 opacity-95">
                                <polygon points={`${ax1},${ay1} ${tx1},${ty1} ${tx2},${ty2} ${ax2},${ay2}`} strokeWidth="1.8" strokeDasharray="4 2" />
                                {[0.14, 0.38, 0.62, 0.86].map((frac) => {
                                  const t = sr + (er - sr) * frac;
                                  const ax = x1 + dxPx * t;
                                  const ay = y1 + dyPx * t;
                                  const ht = h1 + (h2 - h1) * frac;
                                  if (Math.abs(ht) < 2) return null;
                                  return (
                                    <line
                                      key={frac}
                                      x1={ax - wDx * ht}
                                      y1={ay - wDy * ht}
                                      x2={ax - wDx * 3.5}
                                      y2={ay - wDy * 3.5}
                                      strokeWidth="1.6"
                                    />
                                  );
                                })}
                                <SvgBadge
                                  x={(tx1 + tx2) / 2}
                                  y={(ty1 + ty2) / 2 - 14}
                                  text={
                                    Math.abs(previewVal - w2Preview) < 1e-3
                                      ? `w = ${previewVal} kN/m`
                                      : `w = ${previewVal}→${w2Preview} kN/m`
                                  }
                                  textClass="fill-amber-700 dark:fill-amber-300"
                                />
                              </g>
                            );
                          }

                          if (previewTool === 'load_p') {
                            const effPDir = resolveMemberLoadDir(snapMem, model.nodes, loadDirBrush);
                            const [pDx, pDy] = loadDirUnitScreen(effPDir, dxPx, dyPx);
                            const signP = previewVal >= 0 ? 1 : -1;
                            const lenP = 32;
                            const sx = bx - pDx * signP * lenP;
                            const sy = by - pDy * signP * lenP;
                            const ex = bx - pDx * signP * 5;
                            const ey = by - pDy * signP * 5;
                            const ax = pDx * signP;
                            const ay = pDy * signP;
                            const pxTip = -ay;
                            const pyTip = ax;
                            const arrowPts = `${ex},${ey} ${ex - ax * 6 + pxTip * 3},${ey - ay * 6 + pyTip * 3} ${ex - ax * 6 - pxTip * 3},${ey - ay * 6 - pyTip * 3}`;
                            return (
                              <g className="stroke-rose-500 fill-rose-500 opacity-95">
                                <circle cx={bx} cy={by} r="5.5" className="fill-rose-500/30 stroke-rose-500" strokeWidth="1.6" />
                                <line x1={sx} y1={sy} x2={ex - ax * 3} y2={ey - ay * 3} strokeWidth="2.4" strokeDasharray="4 2" />
                                <polygon points={arrowPts} stroke="none" />
                                <SvgBadge
                                  x={sx}
                                  y={sy - 14}
                                  text={`+ P = ${previewVal} kN (${Math.round(pHover.memberSnap.t * 100)}%)`}
                                  textClass="fill-rose-700 dark:fill-rose-300"
                                />
                              </g>
                            );
                          }

                          return (
                            <g className="stroke-violet-500 text-violet-500 opacity-95">
                              <circle cx={bx} cy={by} r="4.5" className="fill-violet-500/35 stroke-violet-500" strokeWidth="1.5" />
                              <MomentArrowGraphic cx={bx} cy={by} r={13} val={previewVal} strokeWidth={2.2} dashed />
                              <SvgBadge
                                x={bx}
                                y={by - 26}
                                text={`+ M₀ = ${previewVal} kN·m (${Math.round(pHover.memberSnap.t * 100)}%)`}
                                textClass="fill-violet-700 dark:fill-violet-300"
                              />
                            </g>
                          );
                        })()
                      ) : (
                        <g className="opacity-85">
                          {previewTool === 'load_w' ? (
                            <g className="stroke-amber-500 fill-amber-500/20">
                              <rect x={curPx - 24} y={curPy - 20} width={48} height={18} strokeWidth="1.6" strokeDasharray="3 2" rx="2" />
                              {[-16, 0, 16].map((ox) => (
                                <line key={ox} x1={curPx + ox} y1={curPy - 18} x2={curPx + ox} y2={curPy - 4} strokeWidth="1.5" />
                              ))}
                              <SvgBadge
                                x={curPx}
                                y={curPy - 30}
                                text={`w = ${previewVal} kN/m`}
                                textClass="fill-amber-700 dark:fill-amber-300"
                              />
                            </g>
                          ) : previewTool === 'load_p' ? (
                            <g className="stroke-rose-500 fill-rose-500">
                              <line x1={curPx} y1={curPy - 34} x2={curPx} y2={curPy - 6} strokeWidth="2.2" strokeDasharray="3 2" />
                              <polygon points={`${curPx},${curPy - 3} ${curPx - 4},${curPy - 10} ${curPx + 4},${curPy - 10}`} stroke="none" />
                              <SvgBadge
                                x={curPx}
                                y={curPy - 44}
                                text={`P = ${previewVal} kN`}
                                textClass="fill-rose-700 dark:fill-rose-300"
                              />
                            </g>
                          ) : (
                            <g className="stroke-violet-500 text-violet-500">
                              <MomentArrowGraphic cx={curPx} cy={curPy} r={13} val={previewVal} strokeWidth={2.2} dashed />
                              <circle cx={curPx} cy={curPy} r="3.5" className="fill-violet-500/40" />
                              <SvgBadge
                                x={curPx}
                                y={curPy - 26}
                                text={`M₀ = ${previewVal} kN·m`}
                                textClass="fill-violet-700 dark:fill-violet-300"
                              />
                            </g>
                          )}
                        </g>
                      )}
                    </g>
                  );
                }

                const snapNode = pHover.snapNodeId ? model.nodes.find((n) => n.id === pHover.snapNodeId) : undefined;
                const tx = snapNode ? bounds.toPxX(snapNode.x) : curPx;
                const ty = snapNode ? bounds.toPxY(snapNode.y) : curPy;
                const effFy = -previewVal;
                const upFy = effFy > 0;

                return (
                  <g className="pointer-events-none">
                    {model.nodes.map((tn) => {
                      const isTarget = tn.id === snapNode?.id;
                      return (
                        <circle
                          key={`ghost-node-${tn.id}`}
                          cx={bounds.toPxX(tn.x)}
                          cy={bounds.toPxY(tn.y)}
                          r={isTarget ? 13 : 9}
                          className={
                            isTarget
                              ? 'fill-rose-500/25 stroke-rose-500'
                              : 'fill-rose-400/10 stroke-rose-400/45'
                          }
                          strokeWidth={isTarget ? 2 : 1.2}
                          strokeDasharray={isTarget ? undefined : '2 2'}
                        />
                      );
                    })}
                    {previewTool === 'load_fy' ? (
                      <g className="stroke-rose-500 fill-rose-500 opacity-95">
                        <line
                          x1={tx}
                          y1={upFy ? ty + 36 : ty - 36}
                          x2={tx}
                          y2={upFy ? ty + 8 : ty - 8}
                          strokeWidth="2.4"
                          strokeDasharray="4 2"
                        />
                        <polygon
                          points={
                            upFy
                              ? `${tx},${ty + 5} ${tx - 4},${ty + 12} ${tx + 4},${ty + 12}`
                              : `${tx},${ty - 5} ${tx - 4},${ty - 12} ${tx + 4},${ty - 12}`
                          }
                          stroke="none"
                        />
                        <SvgBadge
                          x={tx}
                          y={upFy ? ty + 46 : ty - 46}
                          text={`Fy = ${effFy > 0 ? `+${effFy}` : effFy} kN`}
                          textClass="fill-rose-700 dark:fill-rose-300"
                        />
                      </g>
                    ) : previewTool === 'load_fx' ? (
                      <g className="stroke-rose-500 fill-rose-500 opacity-95">
                        {(() => {
                          const dir = previewVal >= 0 ? 1 : -1;
                          return (
                            <>
                              <line x1={tx - dir * 36} y1={ty} x2={tx - dir * 8} y2={ty} strokeWidth="2.4" strokeDasharray="4 2" />
                              <polygon
                                points={`${tx - dir * 5},${ty} ${tx - dir * 12},${ty - 4} ${tx - dir * 12},${ty + 4}`}
                                stroke="none"
                              />
                              <SvgBadge
                                x={tx - dir * 24}
                                y={ty - 18}
                                text={`Fx = ${previewVal} kN`}
                                textClass="fill-rose-700 dark:fill-rose-300"
                              />
                            </>
                          );
                        })()}
                      </g>
                    ) : (
                      <g className="stroke-violet-500 text-violet-500 opacity-95">
                        <MomentArrowGraphic cx={tx} cy={ty} r={13} val={previewVal} strokeWidth={2.2} dashed />
                        <SvgBadge
                          x={tx}
                          y={ty - 26}
                          text={`Mz = ${previewVal} kN·m`}
                          textClass="fill-violet-700 dark:fill-violet-300"
                        />
                      </g>
                    )}
                  </g>
                );
              })()}
            </svg>

            {/* Live Touch Drag HUD Pill (above finger during drags & draws) */}
            {(activeDragKind || pendingStartNodeId) && (
              <div
                dir="ltr"
                className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 z-30 px-3 py-1 rounded-full bg-slate-900/90 dark:bg-slate-100/95 text-white dark:text-slate-900 font-mono-tabular text-[11px] font-bold shadow-lg flex items-center gap-2 whitespace-nowrap"
              >
                <span>
                  {pendingStartNodeId
                    ? uiLang === 'fa'
                      ? 'انتخاب گره دوم برای اتصال عضو'
                      : 'Tap end node / grid to finish member'
                    : activeDragKind === 'rotate_support' && activeNode
                    ? `${getSupportVisualAngle(activeNode)}°`
                    : activeDragKind === 'pan'
                    ? uiLang === 'fa'
                      ? 'جابجایی بوم'
                      : 'Panning Canvas'
                    : hoverInfo
                    ? `X=${hoverInfo.wx.toFixed(2)}m · Y=${hoverInfo.wy.toFixed(2)}m`
                    : uiLang === 'fa'
                    ? 'در حال تنظیم...'
                    : 'Adjusting...'}
                </span>
              </div>
            )}

            {/* Normal Mode Overlay Controls inside SVG Viewport */}
            {!isExpanded && !narrow && (
              <>
                <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                  <button
 type="button"
 onClick={handleUndo}
 disabled={!canUndo}
 title={uiLang === 'fa' ? 'واگرد (Ctrl+Z)' : 'Undo'}
 className="min-h-[40px] min-w-[40px] p-2.5 rounded-lg bg-white/90 dark:bg-[#1A2429]/90 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-sm disabled:opacity-35 cursor-pointer hover:bg-white dark:hover:bg-slate-800 flex items-center justify-center"
 >
                    <Undo2 className="w-4 h-4" />
                  </button>
                  <button
 type="button"
 onClick={handleRedo}
 disabled={!canRedo}
 title={uiLang === 'fa' ? 'ازنو (Ctrl+Y)' : 'Redo'}
 className="min-h-[40px] min-w-[40px] p-2.5 rounded-lg bg-white/90 dark:bg-[#1A2429]/90 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-sm disabled:opacity-35 cursor-pointer hover:bg-white dark:hover:bg-slate-800 flex items-center justify-center"
 >
                    <Redo2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="absolute bottom-9 right-2.5 flex flex-col items-end gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <button
 type="button"
 onClick={handleFitView}
 title={uiLang === 'fa' ? 'فیت کردن سازه در صفحه' : 'Fit View'}
 className="min-h-[40px] min-w-[40px] p-2.5 rounded-lg bg-white/90 dark:bg-[#1A2429]/90 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-sm cursor-pointer hover:bg-white dark:hover:bg-slate-800 flex items-center justify-center"
 >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                    <button
 type="button"
 onClick={() => handleZoomBy(1.2)}
 title={uiLang === 'fa' ? 'بزرگ‌نمایی' : 'Zoom In'}
 className="min-h-[40px] min-w-[40px] p-2.5 rounded-lg bg-white/90 dark:bg-[#1A2429]/90 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-sm cursor-pointer hover:bg-white dark:hover:bg-slate-800 flex items-center justify-center"
 >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span dir="ltr" className="px-2 py-1 rounded-md bg-white/90 dark:bg-[#1A2429]/90 border border-slate-200 dark:border-slate-700 font-mono-tabular text-[11px] font-bold text-slate-700 dark:text-slate-200">
                      {zoomPct}%
                    </span>
                    <button
 type="button"
 onClick={() => handleZoomBy(1 / 1.2)}
 title={uiLang === 'fa' ? 'کوچک‌نمایی' : 'Zoom Out'}
 className="min-h-[40px] min-w-[40px] p-2.5 rounded-lg bg-white/90 dark:bg-[#1A2429]/90 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-sm cursor-pointer hover:bg-white dark:hover:bg-slate-800 flex items-center justify-center"
 >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 bg-white/90 dark:bg-[#121B20]/95 border-t border-slate-200 dark:border-slate-800 px-3 py-1.5 text-[11px] text-slate-700 dark:text-slate-200">
                  <span className="min-w-0">{toolHint}</span>
                  <div className="flex items-center gap-2.5 shrink-0 font-mono-tabular" dir="ltr">
                    {hoverInfo ? (
                      <span className="font-bold text-teal-700 dark:text-teal-400">
                        X={hoverInfo.wx.toFixed(2)}m · Y={hoverInfo.wy.toFixed(2)}m
                        {hoverInfo.snapNodeId ? ' [Node]' : hoverInfo.memberSnap ? ' [Member]' : ''}
                      </span>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500">
                        Grid {snapStep}m · {model.nodes.length}N / {model.members.length}M
                      </span>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Fullscreen Pro CAD Floating Glass HUD Directly ON the Fullscreen Canvas */}
            {isExpanded && (
              <>
                {/* Top Floating Command Bar */}
                <div className="absolute top-2.5 inset-x-2.5 sm:top-3 sm:inset-x-3 z-30 flex flex-wrap items-center justify-center xl:justify-between gap-1.5 sm:gap-2 pointer-events-none">
                  {/* Start Cluster: Presets & File Actions */}
                  <div className="pointer-events-auto flex items-center gap-1 overflow-x-auto max-w-full bg-white/92 dark:bg-[#0F191E]/92 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 rounded-2xl shadow-lg px-2 py-1.5">
                    <select
                      value={presetId}
                      onChange={(e) => {
                        if (e.target.value === 'custom_blank') handleNewBlank();
                        else if (FRAME_2D_PRESETS.some((p) => p.id === e.target.value)) handleSelectPreset(e.target.value);
                      }}
                      className="max-w-[140px] sm:max-w-[180px] px-2 py-1.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 cursor-pointer shrink-0"
                    >
                      {presetId !== 'custom_blank' && !FRAME_2D_PRESETS.some((p) => p.id === presetId) && (
                        <option value={presetId}>{uiLang === 'fa' ? model.titleFa : model.titleEn}</option>
                      )}
                      <option value="custom_blank">{uiLang === 'fa' ? 'بوم خالی (از صفر)' : 'Blank Canvas'}</option>
                      {FRAME_2D_PRESETS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {uiLang === 'fa' ? p.titleFa : p.titleEn}
                        </option>
                      ))}
                    </select>
                    <button
 type="button"
 onClick={() => setShowGeneratorModal(true)}
 title={uiLang === 'fa' ? 'سازنده پارامتریک سازه (G)' : 'Parametric Builder (G)'}
 className="min-h-[34px] px-2 py-1.5 rounded-xl text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
 >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{uiLang === 'fa' ? 'سازنده' : 'Build'}</span>
                    </button>
                    <button
 type="button"
 onClick={handleNewBlank}
 title={uiLang === 'fa' ? 'شروع بوم خالی جدید' : 'New Blank Canvas'}
 className="min-h-[34px] px-2 py-1.5 rounded-xl text-xs font-medium bg-slate-100/80 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
 >
                      <FilePlus2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                      <span className="hidden sm:inline">{uiLang === 'fa' ? 'جدید' : 'Blank'}</span>
                    </button>
                    <button
 type="button"
 onClick={handleReset}
 title={uiLang === 'fa' ? 'بازنشانی مدل فعلی' : 'Reset Model'}
 className="min-h-[34px] px-2 py-1.5 rounded-xl text-xs font-medium bg-slate-100/80 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
 >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span className="hidden md:inline">{uiLang === 'fa' ? 'بازنشانی' : 'Reset'}</span>
                    </button>
                    <button
 type="button"
 onClick={() => fileInputRef.current?.click()}
 title={uiLang === 'fa' ? 'بارگذاری فایل JSON' : 'Import JSON'}
 className="hidden sm:flex min-h-[34px] px-2 py-1.5 rounded-xl text-[11px] font-semibold bg-slate-100/80 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 items-center gap-1 cursor-pointer shrink-0"
 >
                      <Upload className="w-3 h-3" />
                      <span>JSON</span>
                    </button>
                    <button
 type="button"
 onClick={handleExportSvg}
 title="SVG"
 className="hidden sm:flex min-h-[34px] px-2 py-1.5 rounded-xl text-[11px] font-mono-tabular font-semibold bg-slate-100/80 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 items-center gap-1 cursor-pointer shrink-0"
 >
                      <Download className="w-3 h-3" />
                      <span>SVG</span>
                    </button>
                    <button
 type="button"
 onClick={handleExportJson}
 title="JSON"
 className="hidden sm:flex min-h-[34px] px-2 py-1.5 rounded-xl text-[11px] font-mono-tabular font-semibold bg-slate-100/80 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 items-center gap-1 cursor-pointer shrink-0"
 >
                      <Download className="w-3 h-3" />
                      <span>JSON</span>
                    </button>
                    <button
 type="button"
 onClick={handleExportReport}
 title={uiLang === 'fa' ? 'گزارش محاسباتی' : 'Calculation Report'}
 className="min-h-[34px] px-2 py-1.5 rounded-xl text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-700/70 text-indigo-800 dark:text-indigo-300 flex items-center gap-1 cursor-pointer shrink-0"
 >
                      <FileText className="w-3 h-3" />
                      <span>{uiLang === 'fa' ? 'گزارش' : 'Report'}</span>
                    </button>
                    <button
 type="button"
 onClick={() => handleToggleAnalysisMode(model.analysisMode === 'p_delta' ? 'first_order' : 'p_delta')}
 title={uiLang === 'fa' ? 'تغییر بین تحلیل مرتبه ۱ و مرتبه ۲ P-Δ' : 'Toggle 1st Order vs P-Delta 2nd Order'}
 className={`min-h-[34px] px-2 py-1.5 rounded-xl text-[11px] font-mono-tabular font-bold cursor-pointer border shrink-0 ${
 model.analysisMode === 'p_delta'
 ? 'bg-indigo-600 border-indigo-500 text-white'
 : 'bg-slate-100/80 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
 }`}
 >
                      {model.analysisMode === 'p_delta' ? 'P-Δ ON' : '1st Ord'}
                    </button>
                  </div>

                  {/* Center Cluster: Floating Main CAD Tool Ribbon */}
                  <div className="pointer-events-auto max-w-full">{cadToolDockBody}</div>

                  {/* End Cluster: Undo/Redo, Inspector Drawer Toggle, Exit Fullscreen */}
                  <div className="pointer-events-auto flex items-center gap-1 bg-white/92 dark:bg-[#0F191E]/92 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 rounded-2xl shadow-lg px-2 py-1.5">
                    <button
 type="button"
 onClick={handleUndo}
 disabled={!canUndo}
 title={uiLang === 'fa' ? 'واگرد (Ctrl+Z)' : 'Undo'}
 className="min-h-[34px] min-w-[34px] p-2 rounded-xl bg-slate-100/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-35 cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center"
 >
                      <Undo2 className="w-4 h-4" />
                    </button>
                    <button
 type="button"
 onClick={handleRedo}
 disabled={!canRedo}
 title={uiLang === 'fa' ? 'ازنو (Ctrl+Y)' : 'Redo'}
 className="min-h-[34px] min-w-[34px] p-2 rounded-xl bg-slate-100/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-35 cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center"
 >
                      <Redo2 className="w-4 h-4" />
                    </button>
                    <span className="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-0.5" />
                    <button
 type="button"
 onClick={() => setShowInspectorInFs((v) => !v)}
 className={`min-h-[34px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
 showInspectorInFs
 ? 'bg-teal-700 text-white shadow-sm'
 : 'bg-slate-100/90 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700'
 }`}
 >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>{uiLang === 'fa' ? 'پنل' : 'Inspector'}</span>
                    </button>
                    <button
 type="button"
 onClick={toggleFullscreen}
 className="min-h-[34px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
 >
                      <Minimize2 className="w-3.5 h-3.5" />
                      <span>{uiLang === 'fa' ? 'خروج' : 'Exit'}</span>
                    </button>
                  </div>
                </div>

                {/* Top-Center Contextual Floating Bar (Draw/Support/Load Chip/Deflection Animation) */}
                {!narrow && (isDrawGroupActive || toolGroup === 'draw' || isSupportMenuActive || toolGroup === 'support' || isLoadMenuActive || activeDiagram === 'deformed') && (
                  <div className="absolute top-[156px] md:top-[116px] xl:top-[72px] left-1/2 -translate-x-1/2 z-20 pointer-events-auto max-w-[calc(100vw-20px)] space-y-1.5">
                    {contextualActionBars}
                  </div>
                )}

                {/* Start-Edge Vertical Floating Layers & Diagrams Dock */}
                <div className="hidden md:flex absolute top-1/2 -translate-y-1/2 start-3 z-20 flex-col gap-1.5 p-2 rounded-2xl bg-white/90 dark:bg-[#0F191E]/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 shadow-xl pointer-events-auto text-xs w-[118px]">
                  <button
 type="button"
 onClick={togglePureStructure}
 className={`w-full px-2.5 py-1.5 rounded-xl font-semibold transition-colors cursor-pointer text-center ${
 isPureStructure
 ? 'bg-teal-700 text-white shadow-sm'
 : 'bg-slate-100/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
 }`}
 >
                    {uiLang === 'fa' ? 'سازه خالص' : 'Pure'}
                  </button>

                  <div className="space-y-1 pt-0.5">
                    {(
                      [
                        { checked: showLoads, toggle: () => setShowLoads((v) => !v), fa: 'بارها', en: 'Loads' },
                        { checked: showReactions, toggle: () => setShowReactions((v) => !v), fa: 'عکس‌العمل', en: 'Reactions' },
                        { checked: showValues, toggle: () => setShowValues((v) => !v), fa: 'اعداد', en: 'Values' },
                      ] as const
                    ).map((ly, i) => (
                      <button
 key={i}
 type="button"
 onClick={ly.toggle}
 className={`w-full px-2 py-1.5 rounded-lg font-medium flex items-center justify-between gap-1.5 transition-colors cursor-pointer border ${
 ly.checked
 ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-300 dark:border-teal-700 text-teal-800 dark:text-teal-300'
 : 'bg-white/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
 }`}
 >
                        <span className="truncate">{uiLang === 'fa' ? ly.fa : ly.en}</span>
                        <span
                          className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center shrink-0 ${
                            ly.checked ? 'bg-teal-700 border-teal-700 text-white' : 'border-slate-400 dark:border-slate-500'
                          }`}
                        >
                          {ly.checked && (
                            <svg viewBox="0 0 12 12" className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth="2.4">
                              <path d="M2.5 6.2l2.3 2.3 4.7-4.8" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="h-px bg-slate-200 dark:bg-slate-700 my-0.5" />

                  <div className="grid grid-cols-2 gap-1">
                    {(
                      [
                        { id: 'none', fa: 'هیچ', en: 'Off' },
                        { id: 'bmd', fa: 'M', en: 'M' },
                        { id: 'sfd', fa: 'V', en: 'V' },
                        { id: 'afd', fa: 'N', en: 'N' },
                        { id: 'deformed', fa: 'خیز', en: 'Disp' },
                        { id: 'stress', fa: 'تنش', en: 'σ/fy' },
                      ] as const
                    ).map((d) => (
                      <button
 key={d.id}
 type="button"
 onClick={() => setActiveDiagram(d.id)}
 className={`px-1.5 py-1.5 rounded-lg font-mono-tabular font-semibold transition-colors cursor-pointer text-center ${
 activeDiagram === d.id
 ? 'bg-slate-800 dark:bg-teal-700 text-white shadow-sm'
 : 'bg-slate-100/70 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
 }`}
 >
                        {uiLang === 'fa' ? d.fa : d.en}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bottom Floating HUD Stack: Live Telemetry + Zoom Controls + Status Strip */}
                <div className="absolute bottom-2.5 inset-x-3 z-20 flex flex-col gap-2 pointer-events-none">
                  <div className="flex items-end justify-between gap-2">
                    {/* Live Solver Telemetry Strip */}
                    <div className="pointer-events-auto max-w-[calc(100vw-150px)]">
                      {model.members.length === 0 ? (
                        <div className="bg-teal-50/92 dark:bg-[#0D2126]/92 backdrop-blur-md border border-teal-300/80 dark:border-teal-700/70 rounded-xl px-3 py-2 flex items-center gap-2 text-xs text-teal-900 dark:text-teal-200 shadow-lg">
                          <FilePlus2 className="w-4 h-4 shrink-0 text-teal-700 dark:text-teal-400" />
                          <span>
                            {uiLang === 'fa'
                              ? 'بوم خالی آماده طراحی — روی صفحه کلیک یا درگ کنید تا اعضا ساخته شوند.'
                              : 'Blank canvas ready — click or drag anywhere on the grid to draw members.'}
                          </span>
                        </div>
                      ) : !solved.ok ? (
                        <div className="bg-rose-50/92 dark:bg-rose-950/90 backdrop-blur-md border border-rose-300/80 dark:border-rose-800 rounded-xl px-3 py-2 flex items-center gap-2 text-xs text-rose-800 dark:text-rose-200 shadow-lg">
                          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                          <span>{uiLang === 'fa' ? solved.errorFa : solved.errorEn}</span>
                        </div>
                      ) : (
                        <div className="bg-white/90 dark:bg-[#0F191E]/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 rounded-xl px-3 py-1.5 shadow-lg flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono-tabular">
                          <span className="flex items-center gap-1 font-sans font-semibold text-teal-700 dark:text-teal-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{uiLang === 'fa' ? 'تعادل برقرار' : 'Solved'}</span>
                          </span>
                          <span className="text-slate-300 dark:text-slate-700">|</span>
                          <span className="text-slate-700 dark:text-slate-200">
                            {uiLang === 'fa' ? 'خیز' : 'Δ'}: <strong dir="ltr">{solved.maxDisp_mm.toFixed(2)} mm</strong>
                          </span>
                          <span className="text-rose-600 dark:text-rose-400">
                            |M|: <strong dir="ltr">{solved.maxAbsM_kNm.toFixed(1)}</strong>
                          </span>
                          <span className="text-sky-600 dark:text-sky-400">
                            |V|: <strong dir="ltr">{solved.maxAbsV_kN.toFixed(1)}</strong>
                          </span>
                          <span className="text-teal-700 dark:text-teal-400">
                            |N|: <strong dir="ltr">{solved.maxAbsN_kN.toFixed(1)}</strong>
                          </span>
                          {(() => {
                            const allRc =
                              solved.memberResults.length > 0 &&
                              solved.memberResults.every((m) => m.stressCheckKind === 'rc_elastic_only_unchecked');
                            return (
                              <span
                                className={
                                  allRc
                                    ? 'text-slate-500 dark:text-slate-400 font-semibold'
                                    : solved.maxUtilizationPct > 100
                                    ? 'text-rose-600 dark:text-rose-400 font-bold'
                                    : solved.maxUtilizationPct > 75
                                    ? 'text-amber-600 dark:text-amber-400 font-bold'
                                    : 'text-emerald-700 dark:text-emerald-400 font-bold'
                                }
                              >
                                {allRc ? 'RC Elastic' : `${solved.maxUtilizationPct.toFixed(0)}%`}
                              </span>
                            );
                          })()}
                          <span className="text-slate-500 dark:text-slate-400">
                            Ds={solved.indeterminacyDeg}°
                          </span>
                        </div>
                      )}
                      {solved.ok && solved.warningsFa.length > 0 && (
                        <div className="mt-1.5 bg-amber-50/95 dark:bg-amber-950/85 backdrop-blur-md border border-amber-300/80 dark:border-amber-700/70 rounded-xl px-3 py-1.5 flex items-start gap-1.5 text-[11px] text-amber-800 dark:text-amber-200 shadow-md">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                          <span>{(uiLang === 'fa' ? solved.warningsFa : solved.warningsEn)[0]}</span>
                        </div>
                      )}
                    </div>

                    {/* Floating Zoom / Fit Stack (shifts left cleanly when Inspector Drawer is open) */}
                    <div
                      className={`pointer-events-auto flex flex-col items-end gap-1.5 transition-transform ${
                        showInspectorInFs ? 'xl:me-[392px]' : ''
                      }`}
                    >
                      <div className="flex items-center gap-1">
                        <button
 type="button"
 onClick={handleFitView}
 title={uiLang === 'fa' ? 'فیت کردن سازه در صفحه' : 'Fit View'}
 className="p-2 rounded-xl bg-white/92 dark:bg-[#0F191E]/92 backdrop-blur-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-lg cursor-pointer hover:bg-white dark:hover:bg-slate-800"
 >
                          <Maximize2 className="w-4 h-4" />
                        </button>
                        <button
 type="button"
 onClick={() => handleZoomBy(1.2)}
 title={uiLang === 'fa' ? 'بزرگ‌نمایی' : 'Zoom In'}
 className="p-2 rounded-xl bg-white/92 dark:bg-[#0F191E]/92 backdrop-blur-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-lg cursor-pointer hover:bg-white dark:hover:bg-slate-800"
 >
                          <ZoomIn className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1">
                        <span dir="ltr" className="px-2 py-1 rounded-lg bg-white/92 dark:bg-[#0F191E]/92 backdrop-blur-md border border-slate-200 dark:border-slate-700 font-mono-tabular text-[11px] font-bold text-slate-700 dark:text-slate-200 shadow-md">
                          {zoomPct}%
                        </span>
                        <button
 type="button"
 onClick={() => handleZoomBy(1 / 1.2)}
 title={uiLang === 'fa' ? 'کوچک‌نمایی' : 'Zoom Out'}
 className="p-2 rounded-xl bg-white/92 dark:bg-[#0F191E]/92 backdrop-blur-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-lg cursor-pointer hover:bg-white dark:hover:bg-slate-800"
 >
                          <ZoomOut className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Mobile Fullscreen Diagram & Layers Strip (< md) */}
                  <div className="md:hidden pointer-events-auto flex flex-col gap-1.5">
                    {showMobileLayersBar && (
                      <div className="bg-white/95 dark:bg-[#0F191E]/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 shadow-xl flex flex-wrap items-center gap-1.5 text-xs">
                        <button
 type="button"
 onClick={togglePureStructure}
 className={`min-h-[34px] px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
 isPureStructure ? 'bg-teal-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
 }`}
 >
                          {uiLang === 'fa' ? 'سازه خالص' : 'Pure'}
                        </button>
                        <button
 type="button"
 onClick={() => setShowLoads((v) => !v)}
 className={`min-h-[34px] px-2.5 py-1 rounded-lg font-medium border cursor-pointer ${
 showLoads ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-400 text-teal-800 dark:text-teal-300' : 'border-slate-200 dark:border-slate-700 text-slate-500'
 }`}
 >
                          {uiLang === 'fa' ? 'بارها' : 'Loads'}
                        </button>
                        <button
 type="button"
 onClick={() => setShowReactions((v) => !v)}
 className={`min-h-[34px] px-2.5 py-1 rounded-lg font-medium border cursor-pointer ${
 showReactions ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-400 text-teal-800 dark:text-teal-300' : 'border-slate-200 dark:border-slate-700 text-slate-500'
 }`}
 >
                          {uiLang === 'fa' ? 'عکس‌العمل' : 'Reactions'}
                        </button>
                        <button
 type="button"
 onClick={() => setShowValues((v) => !v)}
 className={`min-h-[34px] px-2.5 py-1 rounded-lg font-medium border cursor-pointer ${
 showValues ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-400 text-teal-800 dark:text-teal-300' : 'border-slate-200 dark:border-slate-700 text-slate-500'
 }`}
 >
                          {uiLang === 'fa' ? 'اعداد' : 'Values'}
                        </button>
                      </div>
                    )}
                    <div className="bg-white/92 dark:bg-[#0F191E]/92 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 rounded-xl px-2 py-1.5 shadow-lg flex items-center gap-1 overflow-x-auto text-xs">
                      <button
 type="button"
 onClick={() => setShowMobileLayersBar((v) => !v)}
 className={`min-h-[34px] px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 cursor-pointer shrink-0 ${
 showMobileLayersBar ? 'bg-teal-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
 }`}
 >
                        <Layers className="w-3.5 h-3.5" />
                        <span>{uiLang === 'fa' ? 'لایه' : 'Layers'}</span>
                      </button>
                      <span className="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-0.5 shrink-0" />
                      {(
                        [
                          { id: 'none', fa: 'هیچ', en: 'Off' },
                          { id: 'bmd', fa: 'M', en: 'M' },
                          { id: 'sfd', fa: 'V', en: 'V' },
                          { id: 'afd', fa: 'N', en: 'N' },
                          { id: 'deformed', fa: 'خیز', en: 'Disp' },
                          { id: 'stress', fa: 'تنش', en: 'σ/fy' },
                        ] as const
                      ).map((d) => (
                        <button
 key={d.id}
 type="button"
 onClick={() => setActiveDiagram(d.id)}
 className={`min-h-[34px] px-2.5 py-1 rounded-lg font-mono-tabular font-semibold cursor-pointer shrink-0 ${
 activeDiagram === d.id
 ? 'bg-slate-800 dark:bg-teal-700 text-white'
 : 'bg-slate-100/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300'
 }`}
 >
                          {uiLang === 'fa' ? d.fa : d.en}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bottom Hint, Quick Selected Member Actions & Live Coordinates Bar */}
                  <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 bg-white/92 dark:bg-[#0F191E]/92 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 shadow-lg rounded-xl px-3 py-1.5 text-[11px] text-slate-700 dark:text-slate-200">
                    <span className="truncate max-w-full sm:max-w-[55%]">{toolHint}</span>
                    <div className="flex flex-wrap items-center gap-2">
                      {activeMember && (() => {
                        const dCount = getMemberDistLoads(activeMember).length;
                        const pts = getMemberPointLoads(activeMember);
                        const moms = getMemberMomentLoads(activeMember);
                        return (
                          <div className="flex items-center gap-1 font-mono-tabular">
                            <span className="font-bold text-teal-700 dark:text-teal-400">
                              {uiLang === 'fa' ? `عضو ${activeMember.label}` : activeMember.label}
                            </span>
                            <button
 type="button"
 onClick={() => {
 setShowLoads(true);
 applyDistLoadToMember(activeMember.id, 12, 12, 0, 1, 'auto', true);
 }}
 className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
 >
                              {dCount > 0 ? `+w (${dCount})` : '+w'}
                            </button>
                            <button
 type="button"
 onClick={() => {
 setShowLoads(true);
 const r = nextFreeLoadRatio(pts.map((l) => l.ratio));
 appendPointLoadToMember(activeMember.id, r, brushVal || 25, 'auto');
 }}
 className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
 >
                              {pts.length > 0 ? `+P (${pts.length})` : '+P'}
                            </button>
                            <button
 type="button"
 onClick={() => {
 setShowLoads(true);
 const r = nextFreeLoadRatio(moms.map((l) => l.ratio));
 appendMomentLoadToMember(activeMember.id, r, brushVal || 20);
 }}
 className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
 >
                              {moms.length > 0 ? `+M₀ (${moms.length})` : '+M₀'}
                            </button>
                            {(dCount > 0 || pts.length > 0 || moms.length > 0) && (
                              <button
 type="button"
 onClick={() => {
 setSelectedLoad(null);
 commitModel((prev) => ({
 ...prev,
 members: prev.members.map((m) =>
 m.id === activeMember.id
 ? syncMemberLegacyLoadFields({ ...m, distLoads: [], pointLoads: [], momentLoads: [] })
 : m
 ),
 }));
 }}
 title={uiLang === 'fa' ? 'حذف همه بارهای عضو' : 'Clear all member loads'}
 className="px-1.5 py-0.5 rounded text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 hover:bg-rose-100 cursor-pointer"
 >
                                ×
                              </button>
                            )}
                          </div>
                        );
                      })()}
                      {hoverInfo && (
                        <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400 shrink-0">
                          X={hoverInfo.wx.toFixed(2)}m · Y={hoverInfo.wy.toFixed(2)}m
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Floating Slide-Over Inspector Drawer (bottom sheet on mobile, side drawer on desktop) */}
                {showInspectorInFs && (
                  <div className="absolute bottom-14 inset-x-2 h-[54vh] md:h-auto md:inset-x-auto md:top-[116px] xl:top-[72px] md:bottom-14 md:end-3 z-30 md:w-[380px] max-w-[calc(100vw-16px)] bg-white/95 dark:bg-[#0F191E]/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden pointer-events-auto">
                    <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
                      <span className="text-xs font-bold text-slate-800 dark:text-white">
                        {uiLang === 'fa' ? 'مشخصات عددی، جداول و نمودار عضو' : 'Numeric Inspector & Member Plots'}
                      </span>
                      <button
 type="button"
 onClick={() => setShowInspectorInFs(false)}
 title={uiLang === 'fa' ? 'بستن پنل' : 'Close Inspector'}
 className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
 >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
                      {inspectorPanelBody}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {narrow && page === 'design' && (
            <>
              <FrameViewportTools fa={fa} undo={handleUndo} redo={handleRedo} canUndo={canUndo} canRedo={canRedo}
                zoom={handleZoomBy} fit={handleFitView} percentage={zoomPct} />
              <p className="frame-hint">{tool === 'select' && !selectedLoad
                ? fa ? 'برای ویرایش، روی گره یا عضو بزن. برای جابه‌جایی، آن را بکش.' : 'Tap a node or member to edit it. Drag to move it.'
                : toolHint}</p>
              <button type="button" className="frame-status" onClick={() => switchPage('results')}>
                {solved.ok ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                {solved.ok ? (fa ? 'بیشترین جابه‌جایی' : 'Max. displacement') : (fa ? 'بررسی مدل' : 'Check model')}
                {solved.ok && <bdi dir="ltr">{solved.maxDisp_mm.toFixed(2)} mm</bdi>}
                {fa ? <ChevronLeft size={17} /> : <ChevronRight size={17} />}
              </button>
            </>
          )}
          {/* Normal Mode Selection Quick-Action Strip (Mobile Touch Alternative to Keyboard) */}
          {!isExpanded && (!narrow || page === 'design') && (
            <>
              {/* Quick-Edit Bar when a Load is Selected */}
              {selectedLoad && (() => {
                const targetMem = model.members.find((m) => m.id === selectedLoad.memberId);
                if (!targetMem) return null;
                if (selectedLoad.kind === 'w') {
                  const dl = getMemberDistLoads(targetMem).find((d) => d.id === selectedLoad.loadId);
                  if (!dl) return null;
                  const patchDl = (patch: Partial<MemberDistLoad>) => {
                    commitModel((prev) => ({
                      ...prev,
                      members: prev.members.map((m) => {
                        if (m.id !== targetMem.id) return m;
                        const nextDists = getMemberDistLoads(m).map((item) =>
                          item.id === dl.id ? { ...item, ...patch } : item
                        );
                        return syncMemberLegacyLoadFields({ ...m, distLoads: nextDists });
                      }),
                    }));
                  };
                  return (
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-300/80 dark:border-amber-800/70 rounded-xl px-2.5 py-2 text-xs">
                      <div className="flex items-center gap-1.5 font-mono-tabular font-bold text-amber-800 dark:text-amber-300" dir="ltr">
                        <span>w ({targetMem.label}):</span>
                        <span>{dl.w1_kNm}→{dl.w2_kNm ?? dl.w1_kNm} kN/m</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1" dir="ltr">
                        <button
 type="button"
 onClick={() => patchDl({ w1_kNm: dl.w1_kNm - 5, w2_kNm: (dl.w2_kNm ?? dl.w1_kNm) - 5 })}
 className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-tabular font-bold cursor-pointer"
 >
                          −5
                        </button>
                        <button
 type="button"
 onClick={() => patchDl({ w1_kNm: dl.w1_kNm + 5, w2_kNm: (dl.w2_kNm ?? dl.w1_kNm) + 5 })}
 className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-tabular font-bold cursor-pointer"
 >
                          +5
                        </button>
                        <button
 type="button"
 onClick={() => patchDl({ w1_kNm: -dl.w1_kNm, w2_kNm: -(dl.w2_kNm ?? dl.w1_kNm) })}
 className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer"
 >
                          ±
                        </button>
                        <button
 type="button"
 onClick={() => patchDl({ startRatio: 0, endRatio: 1 })}
 className="min-h-[34px] px-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] cursor-pointer"
 >
                          Full
                        </button>
                        <button
 type="button"
 onClick={() => patchDl({ startRatio: 0, endRatio: 0.5 })}
 className="min-h-[34px] px-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] cursor-pointer"
 >
                          ½ L
                        </button>
                        <button
 type="button"
 onClick={() => patchDl({ startRatio: 0.5, endRatio: 1 })}
 className="min-h-[34px] px-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] cursor-pointer"
 >
                          ½ R
                        </button>
                        <button
 type="button"
 onClick={() => removeMemberLoadItem(targetMem.id, 'w', dl.id)}
 className="min-h-[34px] px-2.5 rounded-lg bg-rose-600 text-white font-semibold flex items-center gap-1 cursor-pointer"
 >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{uiLang === 'fa' ? 'حذف' : 'Del'}</span>
                        </button>
                      </div>
                    </div>
                  );
                }

                if (selectedLoad.kind === 'p') {
                  const pl = getMemberPointLoads(targetMem).find((p) => p.id === selectedLoad.loadId);
                  if (!pl) return null;
                  const patchPl = (patch: Partial<MemberPointLoad>) => {
                    commitModel((prev) => ({
                      ...prev,
                      members: prev.members.map((m) => {
                        if (m.id !== targetMem.id) return m;
                        const nextPts = getMemberPointLoads(m).map((item) =>
                          item.id === pl.id ? { ...item, ...patch } : item
                        );
                        return syncMemberLegacyLoadFields({ ...m, pointLoads: nextPts });
                      }),
                    }));
                  };
                  return (
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-rose-50/80 dark:bg-rose-950/30 border border-rose-300/80 dark:border-rose-800/70 rounded-xl px-2.5 py-2 text-xs">
                      <div className="flex items-center gap-1.5 font-mono-tabular font-bold text-rose-700 dark:text-rose-300" dir="ltr">
                        <span>P ({targetMem.label}):</span>
                        <span>{pl.p_kN} kN @ {Math.round(pl.ratio * 100)}%</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1" dir="ltr">
                        <button
 type="button"
 onClick={() => patchPl({ p_kN: pl.p_kN - 5 })}
 className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-tabular font-bold cursor-pointer"
 >
                          −5
                        </button>
                        <button
 type="button"
 onClick={() => patchPl({ p_kN: pl.p_kN + 5 })}
 className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-tabular font-bold cursor-pointer"
 >
                          +5
                        </button>
                        <button
 type="button"
 onClick={() => patchPl({ p_kN: -pl.p_kN })}
 className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer"
 >
                          ±
                        </button>
                        <button
 type="button"
 onClick={() => patchPl({ ratio: Math.max(0.05, Math.round((pl.ratio - 0.05) * 100) / 100) })}
 className="min-h-[34px] px-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center cursor-pointer"
 title="Move -5%"
 >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
 type="button"
 onClick={() => patchPl({ ratio: Math.min(0.95, Math.round((pl.ratio + 0.05) * 100) / 100) })}
 className="min-h-[34px] px-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center cursor-pointer"
 title="Move +5%"
 >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                        <button
 type="button"
 onClick={() => removeMemberLoadItem(targetMem.id, 'p', pl.id)}
 className="min-h-[34px] px-2.5 rounded-lg bg-rose-600 text-white font-semibold flex items-center gap-1 cursor-pointer"
 >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{uiLang === 'fa' ? 'حذف' : 'Del'}</span>
                        </button>
                      </div>
                    </div>
                  );
                }

                const ml = getMemberMomentLoads(targetMem).find((mm) => mm.id === selectedLoad.loadId);
                if (!ml) return null;
                const patchMl = (patch: Partial<MemberMomentLoad>) => {
                  commitModel((prev) => ({
                    ...prev,
                    members: prev.members.map((m) => {
                      if (m.id !== targetMem.id) return m;
                      const nextMoms = getMemberMomentLoads(m).map((item) =>
                        item.id === ml.id ? { ...item, ...patch } : item
                      );
                      return syncMemberLegacyLoadFields({ ...m, momentLoads: nextMoms });
                    }),
                  }));
                };
                return (
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-violet-50/80 dark:bg-violet-950/30 border border-violet-300/80 dark:border-violet-800/70 rounded-xl px-2.5 py-2 text-xs">
                    <div className="flex items-center gap-1.5 font-mono-tabular font-bold text-violet-700 dark:text-violet-300" dir="ltr">
                      <span>M₀ ({targetMem.label}):</span>
                      <span>{ml.m0_kNm} kN·m @ {Math.round(ml.ratio * 100)}%</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1" dir="ltr">
                      <button
 type="button"
 onClick={() => patchMl({ m0_kNm: ml.m0_kNm - 5 })}
 className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-tabular font-bold cursor-pointer"
 >
                        −5
                      </button>
                      <button
 type="button"
 onClick={() => patchMl({ m0_kNm: ml.m0_kNm + 5 })}
 className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-tabular font-bold cursor-pointer"
 >
                        +5
                      </button>
                      <button
 type="button"
 onClick={() => patchMl({ m0_kNm: -ml.m0_kNm })}
 className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer"
 >
                        ±
                      </button>
                      <button
 type="button"
 onClick={() => patchMl({ ratio: Math.max(0.05, Math.round((ml.ratio - 0.05) * 100) / 100) })}
 className="min-h-[34px] px-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center cursor-pointer"
 >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
 type="button"
 onClick={() => patchMl({ ratio: Math.min(0.95, Math.round((ml.ratio + 0.05) * 100) / 100) })}
 className="min-h-[34px] px-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center cursor-pointer"
 >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                      <button
 type="button"
 onClick={() => removeMemberLoadItem(targetMem.id, 'm0', ml.id)}
 className="min-h-[34px] px-2.5 rounded-lg bg-rose-600 text-white font-semibold flex items-center gap-1 cursor-pointer"
 >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{uiLang === 'fa' ? 'حذف' : 'Del'}</span>
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Quick-Edit Bar when a Node is Selected */}
              {activeNode && !selectedLoad && (
                <div className="flex flex-wrap items-center justify-between gap-2 bg-teal-50/75 dark:bg-[#0D1E22] border border-teal-200 dark:border-teal-800/70 rounded-xl px-2.5 py-2 text-xs">
                  <div className="flex items-center gap-2 font-mono-tabular text-slate-800 dark:text-slate-100">
                    <span className="font-bold text-teal-700 dark:text-teal-400">
                      {uiLang === 'fa' ? `گره ${activeNode.label}` : `Node ${activeNode.label}`}
                    </span>
                    <span dir="ltr" className="text-[11px] text-slate-500 dark:text-slate-400">
                      ({activeNode.x}, {activeNode.y})
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    {(
                      [
                        { id: 'free' as const, fa: 'آزاد', en: 'Free' },
                        { id: 'pin' as const, fa: 'مفصل', en: 'Pin' },
                        { id: 'roller_y' as const, fa: 'غلتک', en: 'Roller' },
                        { id: 'fixed' as const, fa: 'گیردار', en: 'Fixed' },
                        { id: 'spring' as const, fa: 'فنر', en: 'Spring' },
                      ]
                    ).map((sp) => (
                      <button
 key={sp.id}
 type="button"
 onClick={() =>
 updateNode(activeNode.id, {
 support: sp.id,
 supportAngleDeg: sp.id === 'free' ? undefined : activeNode.supportAngleDeg ?? 0,
 ...(sp.id === 'spring'
 ? {
 springKy_kNm: activeNode.springKy_kNm ?? 1000,
 springKx_kNm: activeNode.springKx_kNm ?? 0,
 springKrz_kNmRad: activeNode.springKrz_kNmRad ?? 0,
 }
 : {}),
 })
 }
 className={`min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer border ${
 activeNode.support === sp.id
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
 }`}
 >
                        {uiLang === 'fa' ? sp.fa : sp.en}
                      </button>
                    ))}
                    {activeNode.support !== 'free' && (
                      <button
 type="button"
 onClick={() => {
 const next = ((getSupportVisualAngle(activeNode) + 45 + 180) % 360) - 180;
 updateNode(activeNode.id, {
 support: activeNode.support === 'roller_x' ? 'roller_y' : activeNode.support,
 supportAngleDeg: next === -180 ? 180 : next,
 });
 }}
 className="min-h-[34px] px-2 py-1 rounded-lg bg-[#173B59] hover:bg-[#1F4E75]/15 text-amber-700 dark:text-amber-300 border border-amber-400/50 font-mono-tabular font-bold flex items-center gap-1 cursor-pointer"
 dir="ltr"
 >
                        <RotateCw className="w-3 h-3" />
                        <span>45°</span>
                      </button>
                    )}
                    {model.nodes.length > 0 && (
                      <button
 type="button"
 onClick={() => deleteNode(activeNode.id)}
 className="min-h-[34px] px-2.5 py-1 rounded-lg bg-rose-600 text-white font-semibold flex items-center gap-1 cursor-pointer"
 >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{uiLang === 'fa' ? 'حذف' : 'Del'}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {activeMember && (() => {
                const dists = getMemberDistLoads(activeMember);
                const pts = getMemberPointLoads(activeMember);
                const moms = getMemberMomentLoads(activeMember);
                const hasAnyLoad = dists.length > 0 || pts.length > 0 || moms.length > 0;
                return (
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 sm:px-3 py-2 text-[11px]">
                    <div className="flex flex-wrap items-center gap-1.5 font-mono-tabular text-slate-700 dark:text-slate-200">
                      <span className="font-bold text-teal-700 dark:text-teal-400">
                        {uiLang === 'fa' ? `عضو ${activeMember.label}` : `Member ${activeMember.label}`}
                      </span>
                      <span>·</span>
                      <span>
                        {dists.length === 0
                          ? 'w=0'
                          : dists
                              .map((d) =>
                                Math.abs(d.w1_kNm - (d.w2_kNm ?? d.w1_kNm)) < 1e-3
                                  ? `w=${d.w1_kNm}`
                                  : `w=${d.w1_kNm}→${d.w2_kNm ?? d.w1_kNm}`
                              )
                              .join(' + ') + ' kN/m'}
                      </span>
                      <span>·</span>
                      <span>
                        {pts.length === 0
                          ? 'P=0'
                          : pts.map((p) => `${p.p_kN}kN@${p.ratio.toFixed(2)}L`).join(' + ')}
                      </span>
                      <span>·</span>
                      <span>
                        {moms.length === 0
                          ? 'M₀=0'
                          : moms.map((mm) => `${mm.m0_kNm}@${mm.ratio.toFixed(2)}L`).join(' + ')}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      <button
 type="button"
 onClick={() => {
 const nextKind = activeMember.kind === 'frame' ? 'truss' : 'frame';
 updateMember(activeMember.id, {
 kind: nextKind,
 releaseStart: nextKind === 'truss',
 releaseEnd: nextKind === 'truss',
 });
 }}
 className="min-h-[34px] px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer"
 >
                        {activeMember.kind === 'frame'
                          ? uiLang === 'fa' ? 'قاب' : 'Frame'
                          : uiLang === 'fa' ? 'خرپا' : 'Truss'}
                      </button>
                      {activeMember.kind === 'frame' && (
                        <>
                          <button
 type="button"
 onClick={() => updateMember(activeMember.id, { releaseStart: !activeMember.releaseStart })}
 className={`min-h-[34px] px-2 py-1 rounded border font-mono-tabular cursor-pointer ${
 activeMember.releaseStart
 ? 'bg-[#173B59] hover:bg-[#1F4E75] border-amber-500 text-white'
 : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
 }`}
 title={uiLang === 'fa' ? 'مفصل ابتدا' : 'Start Hinge'}
 >
                            ○—
                          </button>
                          <button
 type="button"
 onClick={() => updateMember(activeMember.id, { releaseEnd: !activeMember.releaseEnd })}
 className={`min-h-[34px] px-2 py-1 rounded border font-mono-tabular cursor-pointer ${
 activeMember.releaseEnd
 ? 'bg-[#173B59] hover:bg-[#1F4E75] border-amber-500 text-white'
 : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
 }`}
 title={uiLang === 'fa' ? 'مفصل انتها' : 'End Hinge'}
 >
                            —○
                          </button>
                        </>
                      )}
                      <button
 type="button"
 onClick={() => {
 setShowLoads(true);
 applyDistLoadToMember(activeMember.id, 12, 12, 0, 1, 'auto', true);
 }}
 className="min-h-[34px] px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
 >
                        + w {dists.length > 0 ? `(${dists.length})` : ''}
                      </button>
                      <button
 type="button"
 onClick={() => {
 setShowLoads(true);
 const r = nextFreeLoadRatio(pts.map((l) => l.ratio));
 appendPointLoadToMember(activeMember.id, r, brushVal || 25, 'auto');
 }}
 className="min-h-[34px] px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
 >
                        + P {pts.length > 0 ? `(${pts.length})` : ''}
                      </button>
                      <button
 type="button"
 onClick={() => {
 setShowLoads(true);
 const r = nextFreeLoadRatio(moms.map((l) => l.ratio));
 appendMomentLoadToMember(activeMember.id, r, brushVal || 20);
 }}
 className="min-h-[34px] px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
 >
                        + M₀ {moms.length > 0 ? `(${moms.length})` : ''}
                      </button>
                      {hasAnyLoad && (
                        <button
 type="button"
 onClick={() => {
 setSelectedLoad(null);
 commitModel((prev) => ({
 ...prev,
 members: prev.members.map((m) =>
 m.id === activeMember.id
 ? syncMemberLegacyLoadFields({ ...m, distLoads: [], pointLoads: [], momentLoads: [] })
 : m
 ),
 }));
 }}
 className="min-h-[34px] px-2 py-1 rounded text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 hover:bg-rose-100 cursor-pointer"
 >
                          {uiLang === 'fa' ? 'پاک‌کردن بار' : 'Clear'}
                        </button>
                      )}
                      {model.members.length > 0 && (
                        <>
                          <button
 type="button"
 onClick={() => handleSplitMember(activeMember.id, 0.5)}
 title={uiLang === 'fa' ? 'تقسیم عضو در میانه (½)' : 'Split member at midpoint (½)'}
 className="min-h-[34px] px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-teal-700 dark:text-teal-300 font-semibold flex items-center gap-1 cursor-pointer hover:bg-teal-50 dark:hover:bg-teal-950/30"
 >
                            <Scissors className="w-3.5 h-3.5" />
                            <span>½</span>
                          </button>
                          <button
 type="button"
 onClick={() => deleteMember(activeMember.id)}
 className="min-h-[34px] px-2 py-1 rounded bg-rose-600 text-white font-semibold flex items-center gap-1 cursor-pointer"
 >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{uiLang === 'fa' ? 'حذف عضو' : 'Del'}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })()}

            </>
          )}
          {!isExpanded && (!narrow || page === 'results') && (
            <>
              {model.members.length === 0 ? (
                <div className="bg-teal-50/80 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800/60 rounded-xl p-3 flex items-center gap-2 text-xs text-teal-800 dark:text-teal-200">
                  <FilePlus2 className="w-4 h-4 shrink-0 text-teal-700 dark:text-teal-400" />
                  <span>
                    {uiLang === 'fa'
                      ? 'بوم خالی آماده طراحی از صفر است — روی شبکه کلیک یا درگ کنید تا اعضا و گره‌ها رسم شوند، سپس تکیه‌گاه و بار اضافه نمایید.'
                      : 'Blank workspace ready — click or drag on the grid to draw members and nodes, then assign supports and loads.'}
                  </span>
                </div>
              ) : !solved.ok ? (
                <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 rounded-xl p-3 flex items-start gap-2 text-xs text-rose-800 dark:text-rose-200">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                  <span>{uiLang === 'fa' ? solved.errorFa : solved.errorEn}</span>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
                  <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {uiLang === 'fa' ? 'حداکثر خیز' : 'Max Disp'}
                    </div>
                    <div dir="ltr" className="font-mono-tabular font-bold text-sm sm:text-base text-slate-900 dark:text-white mt-1 whitespace-nowrap">
                      {solved.maxDisp_mm.toFixed(2)} mm
                    </div>
                  </div>
                  <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {uiLang === 'fa' ? 'بیشینه |M|' : 'Peak |M|'}
                    </div>
                    <div dir="ltr" className="font-mono-tabular font-bold text-sm sm:text-base text-rose-600 dark:text-rose-400 mt-1 whitespace-nowrap">
                      {solved.maxAbsM_kNm.toFixed(1)} kN·m
                    </div>
                  </div>
                  <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {uiLang === 'fa' ? 'بیشینه |V|' : 'Peak |V|'}
                    </div>
                    <div dir="ltr" className="font-mono-tabular font-bold text-sm sm:text-base text-sky-600 dark:text-sky-400 mt-1 whitespace-nowrap">
                      {solved.maxAbsV_kN.toFixed(1)} kN
                    </div>
                  </div>
                  <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {uiLang === 'fa' ? 'بیشینه |N|' : 'Peak |N|'}
                    </div>
                    <div dir="ltr" className="font-mono-tabular font-bold text-sm sm:text-base text-teal-700 dark:text-teal-400 mt-1 whitespace-nowrap">
                      {solved.maxAbsN_kN.toFixed(1)} kN
                    </div>
                  </div>
                  <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {uiLang === 'fa' ? 'نسبت σ / مرجع' : 'Elastic σ / Ref'}
                    </div>
                    {(() => {
                      const allRc = solved.memberResults.length > 0 && solved.memberResults.every((m) => m.stressCheckKind === 'rc_elastic_only_unchecked');
                      return (
                        <div
                          dir="ltr"
                          className={`font-mono-tabular font-bold text-sm sm:text-base mt-1 whitespace-nowrap ${
                            allRc
                              ? 'text-slate-600 dark:text-slate-300'
                              : solved.maxUtilizationPct > 100
                              ? 'text-rose-600 dark:text-rose-400'
                              : solved.maxUtilizationPct > 75
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-teal-700 dark:text-teal-400'
                          }`}
                        >
                          {allRc
                            ? 'N/A (RC Elastic)'
                            : `${solved.maxUtilizationPct.toFixed(0)}%${solved.maxUtilizationPct > 100 ? ' (>Ref)' : ''}`}
                        </div>
                      );
                    })()}
                  </div>
                  <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {uiLang === 'fa' ? 'نامعینی (Ds)' : 'Indet. (Ds)'}
                    </div>
                    <div className="font-mono-tabular font-bold text-sm sm:text-base text-slate-800 dark:text-slate-100 mt-1 whitespace-nowrap">
                      {solved.indeterminacyDeg === 0
                        ? uiLang === 'fa'
                          ? 'معین (0)'
                          : 'Det. (0)'
                        : `${solved.indeterminacyDeg}°`}
                    </div>
                  </div>
                </div>
              )}

              {solved.ok && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-1.5 text-teal-700 dark:text-teal-400 font-medium">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        {solved.analysisScope.coversPDelta
                          ? uiLang === 'fa'
                            ? `تعادل در پیکربندی تغییرشکل‌یافته تایید شد (مرتبه دوم P-Δ · ${solved.analysisScope.pDeltaIterations ?? 1} تکرار · غیرآیین‌نامه‌ای)`
                            : `Second-Order P-Δ Equilibrium Verified (${solved.analysisScope.pDeltaIterations ?? 1} iters · Not Code Design)`
                          : uiLang === 'fa'
                          ? 'تعادل استاتیکی تایید شد (تحلیل خطی مرتبه اول · غیرآیین‌نامه‌ای)'
                          : 'Global Equilibrium Verified (First-Order Elastic · Not Code Design)'}
                      </span>
                    </div>
                    <div dir="ltr" className="font-mono-tabular">
                      Free DOF: {solved.freeDofCount}/{solved.dofCount} · ΣFx={solved.sumFxResidual_kN.toExponential(1)} · ΣFy={solved.sumFyResidual_kN.toExponential(1)}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {uiLang === 'fa' ? solved.analysisScope.signConventionFa : solved.analysisScope.signConventionEn}
                  </p>
                </div>
              )}

              {solved.ok && solved.warningsFa.length > 0 && (
                <div className="bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 rounded-xl p-2.5 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-200">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <div className="space-y-1">
                    {(uiLang === 'fa' ? solved.warningsFa : solved.warningsEn).map((w, idx) => (
                      <div key={idx}>{w}</div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Normal Mode Right Inspector Deck */}
        {!isExpanded && (
          <div
            ref={inspectorSectionRef}
            hidden={narrow && page !== 'edit' && page !== 'results'}
            className="frame-inspector uni-panel p-4 sm:p-5 space-y-4"
          >
            {inspectorPanelBody}
          </div>
        )}
      </div>

      {/* Floating Cursor Badge while dragging load token outside the SVG stage */}
      {loadDragPreview && !loadDragPreview.overSvg && (
        <div
          style={{ left: loadDragPreview.clientX + 14, top: loadDragPreview.clientY + 14 }}
          className={`fixed pointer-events-none z-50 px-2.5 py-1.5 rounded-lg shadow-xl border font-mono-tabular text-xs font-bold flex items-center gap-1.5 ${
            loadDragPreview.loadTool === 'load_w'
              ? 'bg-amber-500 text-white border-amber-300'
              : loadDragPreview.loadTool === 'load_m0' || loadDragPreview.loadTool === 'load_mz'
              ? 'bg-violet-600 text-white border-violet-400'
              : 'bg-rose-600 text-white border-rose-400'
          }`}
        >
          <CadSvgIcon
            kind={
              loadDragPreview.loadTool === 'load_w'
                ? 'udl'
                : loadDragPreview.loadTool === 'load_m0' || loadDragPreview.loadTool === 'load_mz'
                ? 'moment'
                : 'point_load'
            }
          />
          <span dir="ltr">
            {loadDragPreview.loadTool === 'load_w'
              ? `w = ${loadDragPreview.val} kN/m`
              : loadDragPreview.loadTool === 'load_p'
              ? `P = ${loadDragPreview.val} kN`
              : loadDragPreview.loadTool === 'load_m0'
              ? `M₀ = ${loadDragPreview.val} kN·m`
              : loadDragPreview.loadTool === 'load_fy'
              ? `Fy = ${-loadDragPreview.val > 0 ? `+${-loadDragPreview.val}` : -loadDragPreview.val} kN`
              : loadDragPreview.loadTool === 'load_fx'
              ? `Fx = ${loadDragPreview.val} kN`
              : `Mz = ${loadDragPreview.val} kN·m`}
          </span>
        </div>
      )}
      {/* Parametric Structure Generator & Keyboard Shortcuts Modals */}
      <Frame2DQuickGeneratorModal
        open={showGeneratorModal}
        uiLang={uiLang}
        onClose={() => setShowGeneratorModal(false)}
        onGenerate={handleGeneratedModel}
      />
      <Frame2DShortcutsModal
        open={showShortcutsModal}
        uiLang={uiLang}
        onClose={() => setShowShortcutsModal(false)}
      />
    </div>
  );
};
