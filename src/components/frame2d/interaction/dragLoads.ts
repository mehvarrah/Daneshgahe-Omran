import {
  type FrameModel,
  getMemberDistLoads,
  getMemberMomentLoads,
  getMemberPointLoads,
  syncMemberLegacyLoadFields,
} from '../../../lib/structural/frame2d_engine';
import type { CameraState, DragInfo } from '../types';
import { loadDirUnitScreen } from '../canvas/geometry';
import type { Workspace } from '../useWorkspace';

export function dragLoads(
  state: Workspace,
  e: PointerEvent,
  drag: DragInfo,
  point: {
    curW: number;
    curH: number;
    cam: CameraState;
    curModel: FrameModel;
    px: number;
    py: number;
    svgScale: number;
    rect: DOMRect;
  }
) {
  const { applyModelUpdate, clientToSvgAndSnap, setLoadDragPreview, setShowLoads, setTool, suppressClickRef } =
    state;
  const { curW, curH, cam, curModel, px, py, svgScale, rect } = point;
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
    const snapped = e.shiftKey ? Math.round(rawT * 100) / 100 : Math.round(rawT * 20) / 20;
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
      drag.gestureAxis = spanFrac < 0.99 && Math.abs(dAlongPx) > Math.abs(dPerpOut) * 1.15 ? 'along' : 'perp';
    }

    if (drag.gestureAxis === 'along') {
      const spanLen = drag.origEr - drag.origSr;
      const dRatioRaw = dAlongPx / lenPx;
      const snappedDelta = e.shiftKey ? Math.round(dRatioRaw * 100) / 100 : Math.round(dRatioRaw * 20) / 20;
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
      setTool(drag.loadTool);
      setShowLoads(true);
    }
    drag.moved = true;
    suppressClickRef.current = true;
    const overSvg =
      e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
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
}
