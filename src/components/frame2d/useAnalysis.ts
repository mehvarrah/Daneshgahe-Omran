import { useMemo } from 'react';
import { solveFrame2D } from '../../lib/structural/frame2d_engine';
import type { FrameState } from './useFrameState';
import type { Viewport } from './useViewport';

export function useAnalysis(state: FrameState & Viewport) {
  const { activeDiagram, animPhase, deformScale, model, probeRatio, selectedMemberId, selectedNodeId, zoomPct } =
    state;
  const solved = useMemo(() => solveFrame2D(model), [model]);
  const activeNode = model.nodes.find((n) => n.id === selectedNodeId) || null;
  const activeMember = model.members.find((m) => m.id === selectedMemberId) || null;
  const probeMember = activeMember || model.members[0] || null;
  const probeMemberResult =
    solved.ok && probeMember ? solved.memberResults.find((mr) => mr.memberId === probeMember.id) || null : null;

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

  const DIAG_MAX_PX = 52 * Math.min(1.45, Math.max(0.75, zoomPct / 100));
  const maxValForOverlay =
    activeDiagram === 'bmd'
      ? Math.max(1e-3, solved.maxAbsM_kNm)
      : activeDiagram === 'sfd'
        ? Math.max(1e-3, solved.maxAbsV_kN)
        : Math.max(1e-3, solved.maxAbsN_kN);

  const deformPxFactor =
    solved.ok && solved.maxDisp_mm > 1e-6
      ? (deformScale / 100) *
        (54 / solved.maxDisp_mm) *
        (zoomPct / 100) *
        (activeDiagram === 'deformed' ? animPhase : 1)
      : 0;

  return {
    solved,
    activeNode,
    activeMember,
    probeMember,
    probeMemberResult,
    probeStation,
    DIAG_MAX_PX,
    maxValForOverlay,
    deformPxFactor,
  };
}
export type Analysis = ReturnType<typeof useAnalysis>;
