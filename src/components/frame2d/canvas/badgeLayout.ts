import { BASE_SVG_H, BASE_SVG_W } from './geometry';

export interface SvgBadgeCandidate {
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

export interface PlacedSvgBadge extends SvgBadgeCandidate {
  cx: number;
  cy: number;
  w: number;
  h: number;
}

export interface ObstacleRect {
  cx: number;
  cy: number;
  w: number;
  h: number;
}

export interface SegmentObstacle {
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

export function resolveSvgBadgePositions(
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
