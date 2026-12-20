import React from 'react';
import type { Workspace } from '../useWorkspace';

export function createCanvasHandlers(state: Workspace) {
  const {
    activePointersRef,
    addMemberBetween,
    appendMomentLoadToMember,
    appendPointLoadToMember,
    applyDistLoadToMember,
    brushVal,
    camera,
    clearMemberDistLoads,
    clientToSvgAndSnap,
    commitModel,
    dragInfoRef,
    getOrCreateNodeAt,
    lastPointerTypeRef,
    liveRef,
    loadDirBrush,
    model,
    pendingStartNodeId,
    pinchRef,
    removeNearestMomentLoad,
    removeNearestPointLoad,
    setActiveDragKind,
    setHoverInfo,
    setLoadDragPreview,
    setPendingStartNodeId,
    setSelectedLoad,
    setSelectedMemberId,
    setSelectedNodeId,
    setShowLoads,
    setSupportDragPreview,
    splitMemberWithSupportNode,
    supportToolToType,
    suppressClickRef,
    tool,
    updateNode,
    wEndBrush,
    wSpanRange,
  } = state;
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
            dragInfoRef.current = {
              kind: 'place_load_p',
              memberId: memberSnap.memberId,
              loadId,
              val: brushVal,
              moved: false,
            };
            setActiveDragKind('place_load_p');
          }
          suppressClickRef.current = true;
        } else if (tool === 'load_m0') {
          if (e.shiftKey) {
            removeNearestMomentLoad(memberSnap.memberId, memberSnap.t);
          } else {
            const loadId = appendMomentLoadToMember(memberSnap.memberId, memberSnap.t, brushVal);
            setSelectedLoad({ memberId: memberSnap.memberId, kind: 'm0', loadId });
            dragInfoRef.current = {
              kind: 'place_load_m0',
              memberId: memberSnap.memberId,
              loadId,
              val: brushVal,
              moved: false,
            };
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
          addMemberBetween(
            pendingStartNodeId,
            endNode.id,
            tool === 'add_truss' ? 'truss' : 'frame',
            added || undefined
          );
        }
        setPendingStartNodeId(null);
      }
    }
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragInfoRef.current || activePointersRef.current.size >= 2) return;
    if (e.pointerType === 'touch' || tool === 'select' || tool === 'pan' || tool === 'delete_item') return;
    const { wx, wy, snapNodeId, memberSnap } = clientToSvgAndSnap(e.clientX, e.clientY, tool, false);
    setHoverInfo({ wx, wy, snapNodeId, memberSnap });
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (suppressClickRef.current) return;
    const sup = supportToolToType(tool);
    if (sup) {
      const springDefaults = sup === 'spring' ? { springKy_kNm: 1000, springKx_kNm: 0, springKrz_kNmRad: 0 } : {};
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
              nodes: res.nextModel.nodes.map((nd) => (nd.id === createdId ? { ...nd, ...springDefaults } : nd)),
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
            const lid = applyDistLoadToMember(
              memberSnap.memberId,
              brushVal,
              wEndBrush ?? brushVal,
              wSpanRange[0],
              wSpanRange[1],
              loadDirBrush
            );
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

      return;
    }
    const { node, added } = getOrCreateNodeAt(model.nodes, wx, wy, null);
    if (added) {
      commitModel((prev) => ({ ...prev, nodes: [...prev.nodes, added] }));
    }
    setSelectedNodeId(node.id);
    setSelectedMemberId('');
  };

  return { handleSvgPointerDownCapture, handleSvgPointerDown, handleSvgPointerMove, handleSvgClick };
}
export type CanvasHandlers = ReturnType<typeof createCanvasHandlers>;
