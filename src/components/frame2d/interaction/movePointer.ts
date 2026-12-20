import { clientToSvgCoords, getSupportVisualAngle } from '../canvas/geometry';
import type { Workspace } from '../useWorkspace';
import { dragLoads } from './dragLoads';

export function movePointer(state: Workspace, e: PointerEvent) {
  const {
    activePointersRef,
    applyModelUpdate,
    clientToSvgAndSnap,
    dragInfoRef,
    lastPointerTypeRef,
    liveRef,
    pinchRef,
    setCamera,
    setHoverInfo,
    setSupportDragPreview,
    snapVal,
    suppressClickRef,
    svgRef,
  } = state;
  const svgEl = svgRef.current;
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

  dragLoads(state, e, drag, { curW, curH, cam, curModel, px, py, svgScale, rect });
}
