import type { FrameNode, LoadDirection } from '../../../lib/structural/frame2d_engine';
import type { CameraState } from '../types';

export const BASE_SVG_W = 860;
export const BASE_SVG_H = 540;
const PAD_X = 92;
const PAD_Y = 82;
export function computeFitCamera(nodes: FrameNode[], svgW = BASE_SVG_W, svgH = BASE_SVG_H): CameraState {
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
  const availW = Math.max(240, svgW - Math.min(2 * PAD_X, svgW * 0.25));
  // Keep the end reactions inside a short landscape canvas.
  const availH = svgH < 280 ? svgH - 60 : Math.max(220, svgH - Math.min(2 * PAD_Y, svgH * 0.25));
  const rawPx = Math.min(availW / (spanX * 1.32), availH / (spanY * 1.48));
  const pxPerM = Math.max(1, Math.min(180, rawPx));
  return {
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    pxPerM,
  };
}

export function clientToSvgCoords(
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

export function loadDirUnitScreen(dir: LoadDirection | undefined, dxPx: number, dyPx: number): [number, number] {
  const len = Math.hypot(dxPx, dyPx) || 1;
  const ux = dxPx / len;
  const uy = dyPx / len;
  if (dir === 'global_x') return [1, 0];
  if (dir === 'local_n') return [-uy, ux];
  return [0, 1];
}

export function distLoadVisualHeights(w1: number, w2: number): [number, number] {
  const peakAbs = Math.max(Math.abs(w1), Math.abs(w2));
  if (peakAbs < 1e-6) return [0, 0];
  const peakH = Math.min(58, Math.max(9, Math.pow(peakAbs, 0.85) * 1.12));
  return [(w1 / peakAbs) * peakH, (w2 / peakAbs) * peakH];
}

export function getSupportVisualAngle(n: Pick<FrameNode, 'support' | 'supportAngleDeg'>): number {
  if (n.support === 'free') return 0;
  const base = n.support === 'roller_x' ? -90 : 0;
  return base + (n.supportAngleDeg ?? 0);
}
