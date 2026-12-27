import { recordEdit, type FrameHistory } from './model/history';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  FRAME_2D_PRESETS,
  type FrameModel,
  type FrameNode,
  type LoadDirection,
  type SupportType,
} from '../../lib/structural/frame2d_engine';
import { hasSelfWeightLoads, loadFrame2DDraft, saveFrame2DDraft } from '../../lib/structural/frame2d_utils';
import { type FramePage, useCompactFrame } from '../structural/FrameWorkspace';
import type { CameraState, CanvasTool, DiagramOverlay, DragInfo, InspectorTab } from './types';
import { BASE_SVG_H, BASE_SVG_W, computeFitCamera } from './canvas/geometry';
import { cloneModel } from './model/model';
import type { FrameReference } from './results/comparison';

export function useFrameState(langMode: LangMode, initialModel: FrameModel = FRAME_2D_PRESETS[0]) {
  const uiLang = langMode === 'en' ? ('en' as const) : ('fa' as const);

  const [presetId, setPresetId] = useState<string>(initialModel.id);
  const [historyState, setHistoryState] = useState<FrameHistory>(() => ({
    items: [cloneModel(initialModel)],
    idx: 0,
  }));
  const [showGeneratorModal, setShowGeneratorModal] = useState<boolean>(false);
  const [showShortcutsModal, setShowShortcutsModal] = useState<boolean>(false);
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'err' | 'info' } | null>(null);
  const [savedDraft, setSavedDraft] = useState<{ model: FrameModel; presetId: string; savedAt: number } | null>(
    () => loadFrame2DDraft()
  );
  const baseline = useRef(initialModel);
  const [reference, setReference] = useState<FrameReference | null>(null);
  const historyRef = useRef(historyState);
  const storeHistory = (next: typeof historyState) => {
    historyRef.current = next;
    liveRef.current.model = next.items[next.idx];
    liveRef.current.histIdx = next.idx;
    setHistoryState(next);
  };
  const hasUserEditedRef = useRef<boolean>(false);
  const toastTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const safeHistIdx = Math.max(0, Math.min(historyState.items.length - 1, historyState.idx));
  const model = historyState.items[safeHistIdx] || historyState.items[0];
  const selfWeightActive = useMemo(() => hasSelfWeightLoads(model), [model]);

  const showToast = (text: string, tone: 'ok' | 'err' | 'info' = 'ok') => {
    setToast({ text, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  const [camera, setCamera] = useState<CameraState>(() => computeFitCamera(initialModel.nodes));
  const [snapStep, setSnapStep] = useState<number>(0.5);
  const [activeDiagram, setActiveDiagram] = useState<DiagramOverlay>('none');
  const [showLoads, setShowLoads] = useState<boolean>(true);
  const [showReactions, setShowReactions] = useState<boolean>(false);
  const [showValues, setShowValues] = useState<boolean>(true);
  const [tool, setTool] = useState<CanvasTool>('select');
  const [brushVal, setBrushVal] = useState<number>(20);
  const [loadDirBrush, setLoadDirBrush] = useState<'auto' | LoadDirection>('auto');
  const [wEndBrush, setWEndBrush] = useState<number | null>(null);
  const [wSpanRange, setWSpanRange] = useState<[number, number]>([0, 1]);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('member_diag');
  const [selectedNodeId, setSelectedNodeId] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [selectedLoad, setSelectedLoad] = useState<{
    memberId: string;
    kind: 'w' | 'p' | 'm0';
    loadId: string;
  } | null>(null);
  const [pendingStartNodeId, setPendingStartNodeId] = useState<string | null>(null);
  const [deformScale, setDeformScale] = useState<number>(45);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [animPhase, setAnimPhase] = useState<number>(1);
  const [hoverInfo, setHoverInfo] = useState<{
    wx: number;
    wy: number;
    snapNodeId: string | null;
    memberSnap: { memberId: string; t: number; wx: number; wy: number } | null;
  } | null>(null);
  const [supportDragPreview, setSupportDragPreview] = useState<{
    wx: number;
    wy: number;
    snapNodeId: string | null;
    memberSnap: { memberId: string; t: number; wx: number; wy: number } | null;
    support: SupportType;
    angleDeg: number;
  } | null>(null);
  const [loadDragPreview, setLoadDragPreview] = useState<{
    loadTool: 'load_p' | 'load_w' | 'load_m0' | 'load_fy' | 'load_fx' | 'load_mz';
    val: number;
    clientX: number;
    clientY: number;
    overSvg: boolean;
    wx: number;
    wy: number;
    snapNodeId: string | null;
    memberSnap: { memberId: string; t: number; wx: number; wy: number } | null;
  } | null>(null);
  const [activeDragKind, setActiveDragKind] = useState<DragInfo['kind'] | null>(null);
  const [probeRatio, setProbeRatio] = useState<number>(0.5);
  const narrow = useCompactFrame();
  const fa = uiLang === 'fa';
  const [expanded, setIsExpanded] = useState(false);
  const [page, setPage] = useState<FramePage>('design');

  const [editGroup, setEditGroup] = useState<'node' | 'member' | 'loads'>('node');
  const [layersOpen, setLayersOpen] = useState(false);
  const workspaceRef = useRef<HTMLDivElement>(null);

  function switchPage(next: FramePage, editor?: 'loads') {
    setPage(next);
    setLayersOpen(false);
    if (next !== 'design') {
      setTool('select');
      setPendingStartNodeId(null);
      setHoverInfo(null);
    }
    if (next === 'edit' && editor === 'loads') {
      setEditGroup('loads');
    } else if (next === 'edit' && page !== 'edit') {
      const member = selectedMemberId && !selectedNodeId;
      setEditGroup(member ? 'member' : 'node');
      if (!member && !selectedNodeId) setSelectedNodeId(model.nodes[0]?.id || '');
    }
    requestAnimationFrame(() => {
      const area = workspaceRef.current;
      if (!area) return;
      if (expanded) area.scrollTop = 0;
      else if (area.getBoundingClientRect().top < 72) area.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  }
  const [normalStageSize, setNormalStageSize] = useState<{ w: number; h: number }>({
    w: BASE_SVG_W,
    h: BASE_SVG_H,
  });
  const svgRef = useRef<SVGSVGElement>(null);
  const viewportStageRef = useRef<HTMLDivElement>(null);
  const dragInfoRef = useRef<DragInfo | null>(null);
  const suppressClickRef = useRef<boolean>(false);
  const uidCounterRef = useRef<number>(100);
  const lastViewport = useRef({ w: 0, h: 0 });
  const activePointersRef = useRef<Map<number, { clientX: number; clientY: number; pointerType: string }>>(
    new Map()
  );
  const pinchRef = useRef<{ dist0: number; midX0: number; midY0: number; cam0: CameraState } | null>(null);
  const lastPointerTypeRef = useRef<string>('mouse');

  const svgW = normalStageSize.w;
  const svgH = normalStageSize.h;
  const nextUid = (prefix: string) => {
    uidCounterRef.current += 1;
    return `${prefix}${Date.now().toString(36)}_${uidCounterRef.current}`;
  };

  const nextNodeLabel = (nodes: FrameNode[]) => {
    const used = new Set(nodes.map((n) => n.label));
    for (let cycle = 0; cycle < 10; cycle++) {
      for (let i = 0; i < 26; i++) {
        const candidate = `${String.fromCharCode(65 + i)}${cycle === 0 ? '' : cycle}`;
        if (!used.has(candidate)) return candidate;
      }
    }
    return `N${nodes.length + 1}`;
  };

  // One snapshot per edit. Drag updates replace that snapshot until pointerup.
  const writeModel = (update: (model: FrameModel) => FrameModel, replace: boolean) => {
    const next = recordEdit(historyRef.current, update, replace);
    hasUserEditedRef.current = true;
    setSavedDraft(null);
    storeHistory(next);
  };
  const commitModel = (update: (model: FrameModel) => FrameModel) => writeModel(update, false);
  const replaceCurrentHistoryModel = (update: (model: FrameModel) => FrameModel) => writeModel(update, true);
  const goToEdit = (offset: number) => {
    const { items, idx } = historyRef.current;
    const pos = idx + offset;
    if (!items[pos]) return;
    storeHistory({ items, idx: pos });
    setSelectedLoad(null);
    setPendingStartNodeId(null);
    setSelectedNodeId((id) => (items[pos].nodes.some((n) => n.id === id) ? id : ''));
    setSelectedMemberId((id) => (items[pos].members.some((m) => m.id === id) ? id : ''));
  };
  const handleUndo = () => goToEdit(-1);
  const handleRedo = () => goToEdit(1);
  useEffect(
    () => () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    },
    []
  );
  // Persist the last pending edit even if the user switches calculators within the debounce interval.
  const unsaved = useRef<{ model: FrameModel; presetId: string } | null>(null);
  const flushDraft = () => {
    if (!unsaved.current) return;
    saveFrame2DDraft(unsaved.current.model, unsaved.current.presetId);
    unsaved.current = null;
  };
  useEffect(() => {
    window.addEventListener('pagehide', flushDraft);
    return () => {
      window.removeEventListener('pagehide', flushDraft);
      flushDraft();
    };
  }, []);
  useEffect(() => {
    if (!hasUserEditedRef.current) return;
    unsaved.current = { model, presetId };
    const timer = window.setTimeout(flushDraft, 800);
    return () => window.clearTimeout(timer);
  }, [model, presetId]);
  const liveRef = useRef({
    model,
    histIdx: safeHistIdx,
    camera,
    snapStep,
    tool,
    brushVal,
    loadDirBrush,
    wEndBrush,
    wSpanRange,
    selectedNodeId,
    selectedMemberId,
    selectedLoad,
    pendingStartNodeId,
    svgW: BASE_SVG_W,
    svgH: BASE_SVG_H,
    canUndo: false,
    canRedo: false,
  });

  const canUndo = safeHistIdx > 0;
  const canRedo = safeHistIdx < historyState.items.length - 1;

  liveRef.current = {
    model,
    histIdx: safeHistIdx,
    camera,
    snapStep,
    tool,
    brushVal,
    loadDirBrush,
    wEndBrush,
    wSpanRange,
    selectedNodeId,
    selectedMemberId,
    selectedLoad,
    pendingStartNodeId,
    svgW,
    svgH,
    canUndo,
    canRedo,
  };

  return {
    flushDraft,
    uiLang,
    presetId,
    setPresetId,
    showGeneratorModal,
    setShowGeneratorModal,
    showShortcutsModal,
    setShowShortcutsModal,
    toast,
    setToast,
    savedDraft,
    setSavedDraft,
    baseline,
    reference,
    setReference,
    storeHistory,
    hasUserEditedRef,
    fileInputRef,
    model,
    selfWeightActive,
    showToast,
    camera,
    setCamera,
    snapStep,
    setSnapStep,
    activeDiagram,
    setActiveDiagram,
    showLoads,
    setShowLoads,
    showReactions,
    setShowReactions,
    showValues,
    setShowValues,
    tool,
    setTool,
    brushVal,
    setBrushVal,
    loadDirBrush,
    setLoadDirBrush,
    wEndBrush,
    setWEndBrush,
    wSpanRange,
    setWSpanRange,
    setInspectorTab,
    selectedNodeId,
    setSelectedNodeId,
    selectedMemberId,
    setSelectedMemberId,
    selectedLoad,
    setSelectedLoad,
    pendingStartNodeId,
    setPendingStartNodeId,
    deformScale,
    setDeformScale,
    isAnimating,
    setIsAnimating,
    animPhase,
    setAnimPhase,
    hoverInfo,
    setHoverInfo,
    supportDragPreview,
    setSupportDragPreview,
    loadDragPreview,
    setLoadDragPreview,
    activeDragKind,
    setActiveDragKind,
    probeRatio,
    setProbeRatio,
    narrow,
    fa,
    expanded,
    setIsExpanded,
    page,
    inspectorTab,
    editGroup,
    setEditGroup,
    layersOpen,
    setLayersOpen,
    workspaceRef,
    switchPage,
    normalStageSize,
    setNormalStageSize,
    svgRef,
    viewportStageRef,
    dragInfoRef,
    suppressClickRef,
    uidCounterRef,
    lastViewport,
    activePointersRef,
    pinchRef,
    lastPointerTypeRef,
    svgW,
    svgH,
    nextUid,
    nextNodeLabel,
    commitModel,
    replaceCurrentHistoryModel,
    handleUndo,
    handleRedo,
    liveRef,
    canUndo,
    canRedo,
  };
}
export type FrameState = ReturnType<typeof useFrameState>;
