import type { FrameModel } from '../../../lib/structural/frame2d_engine';
import type { Workspace } from '../useWorkspace';

export function finishPointer(state: Workspace, e: PointerEvent) {
  const {
    activePointersRef,
    addMemberBetween,
    appendMomentLoadToMember,
    appendPointLoadToMember,
    applyDistLoadToMember,
    clientToSvgAndSnap,
    commitModel,
    dragInfoRef,
    getOrCreateNodeAt,
    liveRef,
    pinchRef,
    setActiveDragKind,
    setLoadDragPreview,
    setPendingStartNodeId,
    setSelectedLoad,
    setSelectedMemberId,
    setSelectedNodeId,
    setShowLoads,
    setSupportDragPreview,
    splitMemberWithSupportNode,
    suppressClickRef,
    updateNode,
  } = state;
  const svgEl = state.svgRef.current;
  activePointersRef.current.delete(e.pointerId);
  if (activePointersRef.current.size < 2) {
    pinchRef.current = null;
  }
  const drag = dragInfoRef.current;
  if (!drag) {
    // A pinch cancels the drag. Do not swallow the next independent tap.
    if (!activePointersRef.current.size) suppressClickRef.current = false;
    return;
  }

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
      const attached = curM.members.filter((m) => m.startId === drag.sourceNodeId || m.endId === drag.sourceNodeId);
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
            (srcNode.x - otherA.x) * (otherB.y - otherA.y) - (srcNode.y - otherA.y) * (otherB.x - otherA.x);
          if (
            Math.abs(cross) < 1e-3 &&
            Math.hypot(memberSnap.wx - otherA.x, memberSnap.wy - otherA.y) > 0.15 &&
            Math.hypot(memberSnap.wx - otherB.x, memberSnap.wy - otherB.y) > 0.15
          ) {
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
        const otherId =
          m.startId === drag.sourceNodeId ? m.endId : m.endId === drag.sourceNodeId ? m.startId : null;
        if (!otherId) return false;
        const other = curM.nodes.find((n) => n.id === otherId);
        return other ? Math.hypot(other.x - wx, other.y - wy) < 0.2 : false;
      });
      if (!connectedBad) {
        commitModel((prev) => ({
          ...prev,
          nodes: prev.nodes.map((n) => (n.id === drag.sourceNodeId ? { ...n, x: wx, y: wy } : n)),
        }));
      }
    }
    setSupportDragPreview(null);
  } else if (drag.kind === 'drop_palette_load') {
    const shouldDrop = !(drag.fromDropdown && !drag.moved);
    if (shouldDrop && svgEl) {
      const rect = svgEl.getBoundingClientRect();
      const overSvg =
        e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
      if (overSvg) {
        const { snapNodeId, memberSnap } = clientToSvgAndSnap(e.clientX, e.clientY, drag.loadTool);
        if (
          (drag.loadTool === 'load_p' || drag.loadTool === 'load_w' || drag.loadTool === 'load_m0') &&
          memberSnap
        ) {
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
        } else if (
          (drag.loadTool === 'load_fy' || drag.loadTool === 'load_fx' || drag.loadTool === 'load_mz') &&
          snapNodeId
        ) {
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
}
