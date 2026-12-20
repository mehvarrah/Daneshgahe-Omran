import { useMemo } from 'react';
import {
  getMemberDistLoads,
  getMemberMomentLoads,
  getMemberPointLoads,
} from '../../../lib/structural/frame2d_engine';
import { distLoadVisualHeights, getSupportVisualAngle, loadDirUnitScreen } from './geometry';
import { SvgBadge } from './symbols';
import {
  type ObstacleRect,
  type SegmentObstacle,
  type SvgBadgeCandidate,
  resolveSvgBadgePositions,
} from './badgeLayout';
import { useFrame } from '../FrameContext';

export function ValueLabels() {
  const {
    DIAG_MAX_PX,
    activeDiagram,
    bounds,
    maxValForOverlay,
    model,
    showLoads,
    showReactions,
    showValues,
    solved,
    svgH,
    svgW,
    uiLang,
  } = useFrame();
  // Collision-Free Top-Layer Value Badge Layout (Reactions, Nodal Loads, Member Loads, Stress %, Diagram Peaks)
  const resolvedBadges = useMemo(() => {
    if (!showValues) return [];

    const hardRects: ObstacleRect[] = [];
    const softRects: ObstacleRect[] = [];
    const hudRects: ObstacleRect[] = [{ cx: 32, cy: svgH - 28, w: 60, h: 48 }];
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
          text: isRc ? (uiLang === 'fa' ? 'RC (الاستیک)' : 'RC (Elastic)') : `${util.toFixed(0)}% σ/σ_ref`,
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
  }, [
    activeDiagram,
    bounds,
    maxValForOverlay,
    model.members,
    model.nodes,
    showLoads,
    showReactions,
    showValues,
    solved,
    DIAG_MAX_PX,
    svgW,
    svgH,
  ]);

  return (
    <>
      {' '}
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
    </>
  );
}
