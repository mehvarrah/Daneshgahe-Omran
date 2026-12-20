import {
  type FrameMember,
  type FrameModel,
  type FrameNode,
  type MemberDistLoad,
  type MemberMomentLoad,
  type MemberPointLoad,
  type SupportType,
  getMemberDistLoads,
  getMemberMomentLoads,
  getMemberPointLoads,
  syncMemberLegacyLoadFields,
} from '../../../lib/structural/frame2d_engine';
import type { CameraState, CanvasTool } from '../types';
import { clientToSvgCoords } from '../canvas/geometry';
import type { FrameState } from '../useFrameState';

export function createGeometryActions(state: FrameState) {
  const {
    commitModel,
    lastPointerTypeRef,
    liveRef,
    nextNodeLabel,
    nextUid,
    replaceCurrentHistoryModel,
    setSelectedMemberId,
    svgRef,
  } = state;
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
    const touchBoost = (isTouch ?? lastPointerTypeRef.current === 'touch') ? 1.45 : 1;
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
    const wx =
      isMemberLoadTool && memberSnap
        ? memberSnap.wx
        : snappedNode
          ? snappedNode.x
          : memberSnap
            ? memberSnap.wx
            : snapVal(rawWx, step);
    const wy =
      isMemberLoadTool && memberSnap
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

  const addMemberBetween = (
    startId: string,
    endId: string,
    memberKind: 'frame' | 'truss',
    extraNode?: FrameNode
  ) => {
    if (startId === endId) return;
    commitModel((prev) => {
      const nodes =
        extraNode && !prev.nodes.some((n) => n.id === extraNode.id) ? [...prev.nodes, extraNode] : prev.nodes;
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

  return {
    snapVal,
    findMemberSnap,
    splitMemberWithSupportNode,
    clientToSvgAndSnap,
    applyModelUpdate,
    getOrCreateNodeAt,
    addMemberBetween,
    supportToolToType,
  };
}
export type GeometryActions = ReturnType<typeof createGeometryActions>;
