import type { CanvasTool } from '../types';
import type { Workspace } from '../useWorkspace';

export function frameKeyboard(state: Workspace, e: KeyboardEvent) {
  const {
    deleteMember,
    deleteNode,
    dragInfoRef,
    expanded,
    handleFitView,
    handleRedo,
    handleUndo,
    handleZoomBy,
    layersOpen,
    liveRef,
    page,
    removeMemberLoadItem,
    selectCadTool,
    selectedLoad,
    selectedMemberId,
    selectedNodeId,
    setActiveDragKind,
    setIsExpanded,
    setLayersOpen,
    setLoadDragPreview,
    setSelectedLoad,
    setSelectedMemberId,
    setSelectedNodeId,
    setShowGeneratorModal,
    setShowShortcutsModal,
    setSupportDragPreview,
    showGeneratorModal,
    showShortcutsModal,
    switchPage,
    workspaceRef,
  } = state;
  const target = e.target instanceof Element ? e.target : null;
  if (e.defaultPrevented || e.isComposing) return;
  if (showGeneratorModal || showShortcutsModal) {
    if (e.key === 'Escape') {
      setShowGeneratorModal(false);
      setShowShortcutsModal(false);
    }
    return;
  }
  if (target?.closest('dialog,[role=dialog],input,textarea,select,[contenteditable=true]')) return;
  if (target && target !== document.body && !workspaceRef.current?.contains(target)) return;
  if (e.key === 'Escape') {
    if (layersOpen) {
      setLayersOpen(false);
      return;
    }
    if (expanded) {
      setIsExpanded(false);
      return;
    }
    if (page !== 'design') {
      switchPage('design');
      return;
    }
    selectCadTool('select');
    setSelectedLoad(null);
    setSelectedNodeId('');
    setSelectedMemberId('');
    dragInfoRef.current = null;
    setActiveDragKind(null);
    setSupportDragPreview(null);
    setLoadDragPreview(null);
    return;
  }
  if (page === 'project') return;
  const lower = e.key.toLowerCase();
  if ((e.metaKey || e.ctrlKey) && lower === 'z' && !e.shiftKey) {
    if (liveRef.current.canUndo) {
      e.preventDefault();
      handleUndo();
    }
    return;
  }
  if ((e.metaKey || e.ctrlKey) && (lower === 'y' || (e.shiftKey && lower === 'z'))) {
    if (liveRef.current.canRedo) {
      e.preventDefault();
      handleRedo();
    }
    return;
  }

  if (page !== 'design') return;
  if (e.key === 'Delete' || e.key === 'Backspace') {
    if (!target || !workspaceRef.current?.contains(target) || e.repeat) return;
    if (selectedLoad) removeMemberLoadItem(selectedLoad.memberId, selectedLoad.kind, selectedLoad.loadId);
    else if (selectedNodeId) deleteNode(selectedNodeId);
    else if (selectedMemberId) deleteMember(selectedMemberId);
    else return;
    e.preventDefault();
    return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const shortcuts: Record<string, CanvasTool> = {
    v: 'select',
    h: 'pan',
    f: 'add_frame',
    t: 'add_truss',
    n: 'add_node',
    j: 'hinge_release',
    e: 'delete_item',
  };
  if (shortcuts[lower]) selectCadTool(shortcuts[lower]);
  else if (lower === 'g') {
    e.preventDefault();
    setShowGeneratorModal(true);
  } else if (e.key === '?') {
    e.preventDefault();
    setShowShortcutsModal(true);
  } else if (e.key === '0') handleFitView();
  else if (e.key === '+' || e.key === '=') handleZoomBy(1.2);
  else if (e.key === '-') handleZoomBy(1 / 1.2);
}
