import React from 'react';
import type { FrameMember, FrameNode, SupportType } from '../../../lib/structural/frame2d_engine';
import type { Workspace } from '../useWorkspace';

export function createElementHandlers(state: Workspace) {
  const {
    page,
    setEditGroup,
    activePointersRef,
    addMemberBetween,
    appendMomentLoadToMember,
    appendPointLoadToMember,
    applyDistLoadToMember,
    bounds,
    brushVal,
    clearMemberDistLoads,
    clientToSvgAndSnap,
    commitModel,
    deleteMember,
    deleteNode,
    dragInfoRef,
    loadDirBrush,
    model,
    pendingStartNodeId,
    removeNearestMomentLoad,
    removeNearestPointLoad,
    setActiveDragKind,
    setPendingStartNodeId,
    setSelectedLoad,
    setSelectedMemberId,
    setSelectedNodeId,
    setShowLoads,
    splitMemberWithSupportNode,
    supportToolToType,
    suppressClickRef,
    tool,
    updateMember,
    updateNode,
    wEndBrush,
    wSpanRange,
  } = state;
  const handleNodePointerDown = (e: React.PointerEvent, node: FrameNode) => {
    if (e.button === 1 || activePointersRef.current.size >= 2) return;

    if (tool === 'select') {
      if (page === 'edit') setEditGroup('node');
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

    if (tool === 'select') {
      if (page === 'edit') setEditGroup('member');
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
          const loadId = applyDistLoadToMember(m.id, brushVal, w2Init, wSpanRange[0], wSpanRange[1], loadDirBrush);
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

  return {
    handleNodePointerDown,
    handleNodeDoubleClick,
    handleNodeClick,
    handleSupportPointerDown,
    handleSupportClick,
    handleMemberPointerDown,
    handleMemberClick,
  };
}
export type ElementHandlers = ReturnType<typeof createElementHandlers>;
