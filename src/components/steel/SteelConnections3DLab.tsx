import '../steel-mobile.css';
import { createPortal } from 'react-dom';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Activity,
  BookOpen,
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Eye,
  EyeOff,
  Layers,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import {
  computeStudioLayoutTier,
  CONNECTION_CATEGORIES,
  filterConnections,
  getAdjacentConnectionId,
  getConnectionById,
  STEEL_CONNECTIONS_CATALOG,
  type StudioLayoutTier,
} from '../../lib/steel_connections_3d/catalog';
import { SteelConnections3DEngine } from '../../lib/steel_connections_3d/engine';
import type {
  BoltFinish,
  CameraPreset,
  ConnectionCategoryId,
  SteelConnectionDef,
  EndPlateVariant,
  EngineSnapshot,
  MaterialMode,
  PartSummary,
} from '../../lib/steel_connections_3d/types';

export interface SteelConnections3DLabProps {
  langMode?: 'fa' | 'bi' | 'en';
  initialConnectionId?: string;
  embedded?: boolean;
  onSelectConnection?: (connId: string) => void;
}

type InspectorTab = 'parts' | 'behavior' | 'guide';

const MemoCatalogList = React.memo(function MemoCatalogList({
  groupedConnections,
  activeConnectionId,
  isEn,
  emptyLabel,
  onSelect,
}: {
  groupedConnections: { cat: (typeof CONNECTION_CATEGORIES)[number]; items: SteelConnectionDef[] }[];
  activeConnectionId: string;
  isEn: boolean;
  emptyLabel: string;
  onSelect: (connId: string) => void;
}) {
  if (groupedConnections.length === 0) {
    return (
      <div className="text-center py-8 text-xs text-[#647783] dark:text-[#94A8B6]">
        {emptyLabel}
      </div>
    );
  }
  return (
    <>
      {groupedConnections.map(({ cat, items }) => (
        <div key={cat.id} className="space-y-1.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-bold text-[#46555F] dark:text-[#94A8B6]">
              {isEn ? cat.titleEn : cat.titleFa}
            </span>
            <span className="text-[11px] font-mono-tabular font-semibold text-[#647783] dark:text-[#7E94A3]">
              {items.length}
            </span>
          </div>

          {items.map((c) => {
            const isActive = c.id === activeConnectionId;
            return (
              <button
                key={c.id}
                type="button"
                data-connection-id={c.id}
                onClick={() => onSelect(c.id)}
                className={`w-full min-h-[44px] ${isEn ? 'text-left' : 'text-right'} p-2.5 rounded-xl border transition flex flex-col gap-0.5 cursor-pointer ${
                  isActive
                    ? 'bg-[#E5F2FF]/75 dark:bg-[#007AFF]/18 border-[#007AFF] text-[#173B59] dark:text-white shadow-xs'
                    : 'bg-white dark:bg-[#112030] border-[#173B59]/10 dark:border-white/8 text-[#1A242D] dark:text-[#E6EDF3] hover:bg-[#F2F6FA] dark:hover:bg-[#16293D] hover:border-[#173B59]/25'
                }`}
              >
                <div className="flex items-start justify-between gap-1.5 w-full">
                  <span className="text-xs font-bold leading-snug">
                    {isEn ? c.nameEn : c.nameFa}
                  </span>
                </div>
                <span
                  dir="ltr"
                  className={`text-[10px] font-mono-tabular text-[#647783] dark:text-[#94A8B6] truncate w-full ${
                    isEn ? 'text-left' : 'text-right'
                  }`}
                >
                  {isEn ? c.codeRef : c.nameEn}
                </span>
              </button>
            );
          })}
        </div>
      ))}
    </>
  );
});

const MemoPartsTree = React.memo(function MemoPartsTree({
  parts,
  selectedPartId,
  isEn,
  isWide,
  isCompact,
  hideLabel,
  showLabel,
  onSelectPart,
  onToggleVisibility,
}: {
  parts: PartSummary[];
  selectedPartId: string | null;
  isEn: boolean;
  isWide: boolean;
  isCompact: boolean;
  hideLabel: string;
  showLabel: string;
  onSelectPart: (partId: string) => void;
  onToggleVisibility: (partId: string) => void;
}) {
  return (
    <div
      data-testid="steel-3d-parts-list"
      className={isWide || isCompact ? 'space-y-1.5' : 'grid grid-cols-1 sm:grid-cols-2 gap-1.5'}
    >
      {parts.map((p) => {
        const isSel = selectedPartId === p.id;
        return (
          <div
            key={p.id}
            className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border text-xs transition ${
              isSel
                ? 'bg-[#007AFF]/10 dark:bg-[#007AFF]/20 border-[#007AFF] text-[#173B59] dark:text-[#E6F2FF] font-bold'
                : 'bg-white dark:bg-[#112233] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
            }`}
          >
            <button
              type="button"
              onClick={() => onSelectPart(p.id)}
              className={`flex-1 ${isEn ? 'text-left' : 'text-right'} truncate cursor-pointer`}
            >
              {isEn ? p.nameEn : p.nameFa}
            </button>
            <button
              type="button"
              onClick={() => onToggleVisibility(p.id)}
              title={p.visibleUser ? hideLabel : showLabel}
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 cursor-pointer"
            >
              {p.visibleUser ? (
                <Eye className="w-3.5 h-3.5 text-[#007AFF] dark:text-[#64B5FF]" />
              ) : (
                <EyeOff className="w-3.5 h-3.5 text-slate-400" />
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
});

const INITIAL_SNAPSHOT = (connId: string): EngineSnapshot => {
  const conn = getConnectionById(connId);
  return {
    connectionId: conn.id,
    parts: [],
    selectedPartId: null,
    currentStep: Math.max(0, conn.steps.length - 2),
    totalSteps: conn.steps.length,
    isPlaying: false,
    explodePct: 0,
    autoExplode: false,
    showCadLines: true,
    showGrid: true,
    materialMode: 'realistic',
    boltFinish: 'zinc',
    endPlateVariant: '8es',
    isOrtho: false,
    showForceFlow: false,
    showStressZones: false,
    reverseLoad: false,
    deformPct: 0,
    arrowsActive: false,
    hasBolts: true,
    isSoftwareGl: false,
    contextLost: false,
  };
};

export default function SteelConnections3DLab({
  langMode = 'fa',
  initialConnectionId = 'extended-end-plate',
  embedded = false,
  onSelectConnection,
}: SteelConnections3DLabProps) {
  const isEn = langMode === 'en';
  const isBi = langMode === 'bi';
  const dir = isEn ? 'ltr' : 'rtl';
  const t = useCallback((fa: string, en: string) => (isEn ? en : fa), [isEn]);

  const slotRef = useRef<HTMLDivElement>(null);
  const [studioHost] = useState(() => typeof document === 'undefined' ? null : document.createElement('div'));
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SteelConnections3DEngine | null>(null);

  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );
  const [snap, setSnap] = useState<EngineSnapshot>(() => INITIAL_SNAPSHOT(initialConnectionId));
  const [rendererAttempt, setRendererAttempt] = useState(0);
  const [webglError, setWebglError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCatFilter, setActiveCatFilter] = useState<ConnectionCategoryId | 'all'>('all');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('parts');
  const [animSpeed, setAnimSpeed] = useState<number>(1);
  const [viewOptions, setViewOptions] = useState(false);
  const [isTheater, setIsTheater] = useState(false);

  // Container-aware responsive layout tier (ResizeObserver on rootRef)
  const [containerWidth, setContainerWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );
  const layoutTier: StudioLayoutTier = useMemo(
    () => computeStudioLayoutTier(containerWidth, isTheater),
    [containerWidth, isTheater]
  );
  const isCompact = layoutTier === 'compact';
  const isWide = layoutTier === 'wide';

  // Collapsible rails (medium/wide) + mobile slide-over catalog/inspector drawers + Zen HUD toggle
  const [catalogOpenDesktop, setCatalogOpenDesktop] = useState(true);
  const [inspectorOpenDesktop, setInspectorOpenDesktop] = useState(true);
  const [catalogDrawerOpen, setCatalogDrawerOpen] = useState(false);
  const [inspectorDrawerOpen, setInspectorDrawerOpen] = useState(false);
  const [stepDockExpanded, setStepDockExpanded] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 680 : true
  );
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const isOverlayInspector = isTheater && !isWide;

  // Give compact mobile screens maximum unobstructed 3D viewport when crossing into compact tier
  useEffect(() => {
    if (isCompact) {
      setStepDockExpanded(false);
    }
  }, [isCompact]);

  // Track exact rendered studio width so layout adapts cleanly inside narrow faculty columns, tablets, phones, and ultrawides
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => {
      const nextW = Math.round(el.getBoundingClientRect().width);
      if (nextW > 0) setContainerWidth(nextW);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isTheater]);

  // The faculty page has transformed ancestors, which would otherwise trap a fixed viewport.
  // Move a stable portal host so entering/exiting full view keeps the same WebGL canvas and playhead.
  useLayoutEffect(() => {
    const slot = slotRef.current;
    if (!studioHost || !slot) return;
    if (isTheater) {
      document.body.appendChild(studioHost);
      rootRef.current?.focus({ preventScroll: true });
    } else {
      slot.appendChild(studioHost);
      slot.style.height = '';
    }
    return () => { studioHost.remove(); };
  }, [studioHost, isTheater]);

  useLayoutEffect(() => {
    if (!isTheater) return;
    const prev = document.body.style.overflow;
    const gutter = document.documentElement.style.scrollbarGutter;
    document.documentElement.style.scrollbarGutter = 'auto';
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
      document.documentElement.style.scrollbarGutter = gutter;
    };
  }, [isTheater]);

  // Close mobile drawers automatically when resizing up or toggling Theater mode
  useEffect(() => {
    if (!isCompact && catalogDrawerOpen) {
      setCatalogDrawerOpen(false);
    }
  }, [isCompact, catalogDrawerOpen]);

  useEffect(() => {
    if (!isOverlayInspector && inspectorDrawerOpen) {
      setInspectorDrawerOpen(false);
    }
  }, [isOverlayInspector, inspectorDrawerOpen]);

  // Sync site Light / Dark theme dynamically via MutationObserver on <html>
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const sync = () => {
      const darkNow =
        document.documentElement.classList.contains('dark') ||
        document.documentElement.getAttribute('data-theme') === 'dark';
      setIsDark(darkNow);
      engineRef.current?.setTheme(darkNow);
    };
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    return () => obs.disconnect();
  }, []);

  // A lost or failed WebGL context needs a new renderer, not just another model.
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    try {
      const initialDark = document.documentElement.classList.contains('dark');
      const engine = new SteelConnections3DEngine(
        mountEl,
        rendererAttempt ? snap.connectionId : initialConnectionId,
        initialDark,
        (nextSnap) => {
          setSnap(nextSnap);
        }
      );
      engine.setAnimSpeed(animSpeed);
      engineRef.current = engine;
      setWebglError(null);
    } catch (err) {
      mountEl.replaceChildren();
      setWebglError(
        err instanceof Error
          ? err.message
          : 'WebGL could not be initialized on this browser.'
      );
    }

    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rendererAttempt]);

  // Sync external initialConnectionId changes when embedded inside lessons
  useEffect(() => {
    if (!engineRef.current || !initialConnectionId) return;
    if (engineRef.current.getSnapshot().connectionId !== initialConnectionId) {
      engineRef.current.loadConnection(initialConnectionId);
    }
  }, [initialConnectionId]);

  // Trigger WebGL resize cleanly across layout tier, rail collapse, Theater toggle, and mobile visualViewport changes
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      engineRef.current?.updateSize();
    });
    const timer = window.setTimeout(() => {
      engineRef.current?.updateSize();
    }, 110);
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    const onVvResize = () => engineRef.current?.updateSize();
    vv?.addEventListener('resize', onVvResize);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timer);
      vv?.removeEventListener('resize', onVvResize);
    };
  }, [catalogOpenDesktop, inspectorOpenDesktop, isTheater, layoutTier]);

  const activeConn = useMemo(() => getConnectionById(snap.connectionId), [snap.connectionId]);
  const activeConnIndex = useMemo(
    () => Math.max(0, STEEL_CONNECTIONS_CATALOG.findIndex((c) => c.id === activeConn.id)),
    [activeConn.id]
  );
  const activeStep = activeConn.steps[snap.currentStep] ?? activeConn.steps[0];
  const selectedPart = useMemo(
    () => snap.parts.find((p) => p.id === snap.selectedPartId) ?? null,
    [snap.parts, snap.selectedPartId]
  );

  // Switch inspector tab automatically to Parts when user clicks a 3D piece
  const prevSelectedRef = useRef<string | null>(null);
  useEffect(() => {
    if (snap.selectedPartId && snap.selectedPartId !== prevSelectedRef.current) {
      setInspectorTab('parts');
    }
    prevSelectedRef.current = snap.selectedPartId;
  }, [snap.selectedPartId]);

  const filteredConnections = useMemo(
    () => filterConnections(searchQuery, activeCatFilter),
    [searchQuery, activeCatFilter]
  );

  const groupedConnections = useMemo(() => {
    return CONNECTION_CATEGORIES.map((cat) => ({
      cat,
      items: filteredConnections.filter((c) => c.cat === cat.id),
    })).filter((g) => g.items.length > 0);
  }, [filteredConnections]);

  const handleSelectConnection = useCallback(
    (connId: string) => {
      engineRef.current?.loadConnection(connId);
      onSelectConnection?.(connId);
      setCatalogDrawerOpen(false);
    },
    [onSelectConnection]
  );

  const handleCycleConnection = useCallback(
    (delta: -1 | 1) => {
      const nextId = getAdjacentConnectionId(snap.connectionId, delta);
      handleSelectConnection(nextId);
    },
    [snap.connectionId, handleSelectConnection]
  );

  // Iframe-safe & mobile-safe Theater / Full-viewport toggle (works identically on desktop, iOS, Android, and iframes)
  const handleToggleTheater = useCallback(() => {
    setCatalogDrawerOpen(false);
    setInspectorDrawerOpen(false);
    const slot = slotRef.current;
    if (!isTheater && slot) slot.style.height = `${slot.offsetHeight}px`;
    setIsTheater((prev) => !prev);
  }, [isTheater]);

  const handleSwitchInspectorTab = useCallback((tab: InspectorTab) => {
    setInspectorTab(tab);
    if (tab === 'behavior') {
      engineRef.current?.prepareBehaviorTab();
    }
  }, []);

  const handleSelectPartById = useCallback((partId: string) => {
    engineRef.current?.selectPart(partId);
  }, []);

  const handleTogglePartVisById = useCallback((partId: string) => {
    engineRef.current?.togglePartVisibility(partId);
  }, []);

  // Scoped keyboard shortcuts (only when focus is inside the 3D lab and not typing in an input)
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (e.key !== 'Escape' && target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.code === 'Space' && target?.closest('button')) return;
      if (e.repeat && (e.code === 'Space' || e.key.toLowerCase() === 'e')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        engineRef.current?.togglePlay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (isEn) engineRef.current?.stepNext();
        else engineRef.current?.stepPrev();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (isEn) engineRef.current?.stepPrev();
        else engineRef.current?.stepNext();
      } else if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        engineRef.current?.setExplodePct(snap.explodePct > 10 ? 0 : 100, true);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        engineRef.current?.setCameraPreset('iso');
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        setHudCollapsed((v) => !v);
      } else if (e.key === 'Escape') {
        if (catalogDrawerOpen) {
          setCatalogDrawerOpen(false);
        } else if (inspectorDrawerOpen) {
          setInspectorDrawerOpen(false);
        } else if (isTheater) {
          setIsTheater(false);
        } else if (snap.selectedPartId) {
          engineRef.current?.selectPart(null);
        }
      }
    },
    [isEn, snap.explodePct, snap.selectedPartId, catalogDrawerOpen, inspectorDrawerOpen, isTheater]
  );

  const viewportBg = isDark
    ? 'radial-gradient(circle at 50% 42%, #172b40 0%, #0d1b2a 64%, #08121c 100%)'
    : 'radial-gradient(circle at 50% 42%, #ffffff 0%, #f1f5f9 64%, #e2e8f0 100%)';

  const containerShellClass = isTheater
    ? 'fixed inset-0 z-[90] h-dvh w-screen rounded-none border-0 shadow-none'
    : 'relative rounded-2xl border border-[#173B59]/12 dark:border-white/10 shadow-sm';

  const workspaceRowHeightClass = isTheater
    ? 'flex-1 min-h-0'
    : isWide
      ? embedded
        ? 'h-[clamp(540px,68dvh,700px)]'
        : 'h-[clamp(560px,70dvh,760px)]'
      : '';

  const stageHeightClass = isTheater
    ? 'flex-1 min-h-0'
    : isWide
      ? 'flex-1 min-h-0'
      : isCompact
        ? 'h-[clamp(520px,66dvh,590px)]'
        : embedded
          ? 'h-[clamp(530px,65dvh,645px)]'
          : 'h-[clamp(490px,60dvh,590px)]';

  const explodedPresets = (
    <div className="flex items-center gap-1">
      {(
        [
          [0, isCompact ? t('۰٪', '0%') : t('مونتاژ ۰٪', '0%')],
          [50, isCompact ? t('۵۰٪', '50%') : t('نیمه‌باز ۵۰٪', '50%')],
          [100, isCompact ? t('۱۰۰٪', '100%') : t('کامل ۱۰۰٪', '100%')],
        ] as [number, string][]
      ).map(([pct, label]) => {
        const active = Math.abs(snap.explodePct - pct) < 4;
        return (
          <button
            key={pct}
            type="button"
            onClick={() => engineRef.current?.setExplodePct(pct, true)}
            className={`px-2 py-0.5 rounded-md border font-semibold transition whitespace-nowrap cursor-pointer ${
              active
                ? 'bg-[#E5F2FF] dark:bg-[#007AFF]/20 text-[#007AFF] dark:text-[#64B5FF] border-[#007AFF]/40'
                : 'bg-[#F4F6F8] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#46555F] dark:text-slate-300 border-[#173B59]/12 dark:border-slate-700'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );

  const studio = (
    <div
      ref={rootRef}
      dir={dir}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      data-testid="steel-connections-3d-lab"
      data-layout-tier={layoutTier}
      data-steel-mobile={isCompact || undefined}
      className={`flex flex-col overflow-hidden bg-white dark:bg-[#0B1722] text-[#1A242D] dark:text-[#E6EDF3] focus:outline-none ${containerShellClass}`}
    >
      {/* ==================== TOP STUDIO HEADER (LIGHT & DARK HARMONIZED 2-TIER CHROME) ==================== */}
      <header className="shrink-0 bg-white dark:bg-[#0D1B2A] text-[#173B59] dark:text-[#EDF4FA] border-b border-[#173B59]/12 dark:border-white/10 z-20">
        {/* Tier 1: Identity + Primary Quick Actions */}
        <div className={`px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 ${isCompact ? 'flex-wrap' : ''}`}>
          {/* Start: Catalog Toggle + Active Connection Identity */}
          <div className={`flex items-center gap-2 sm:gap-2.5 min-w-0 ${isCompact ? 'w-full' : 'flex-1'}`}>
            {isCompact ? (
              <button
                type="button"
                onClick={() => {
                  setInspectorDrawerOpen(false);
                  setCatalogDrawerOpen((v) => !v);
                }}
                className="shrink-0 min-h-[38px] px-2.5 py-1.5 rounded-lg bg-[#F0F5FA] hover:bg-[#E3EDF6] dark:bg-white/10 dark:hover:bg-white/16 border border-[#173B59]/12 dark:border-white/12 text-[#173B59] dark:text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                aria-label={t('فهرست اتصالات فولادی', 'Open Steel Connections Catalog')}
              >
                <Layers className="w-4 h-4 shrink-0 text-[#007AFF] dark:text-[#64B5FF]" />
                <span className="whitespace-nowrap font-mono-tabular">
                  {activeConnIndex + 1}/{STEEL_CONNECTIONS_CATALOG.length}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCatalogOpenDesktop((v) => !v)}
                className="shrink-0 p-2 rounded-lg bg-[#F0F5FA] hover:bg-[#E3EDF6] dark:bg-white/10 dark:hover:bg-white/16 border border-[#173B59]/12 dark:border-white/12 text-[#173B59] dark:text-sky-100 transition cursor-pointer"
                title={t('باز/بسته کردن کاتالوگ اتصالات', 'Toggle Connections Catalog')}
                aria-label={t('باز/بسته کردن کاتالوگ اتصالات', 'Toggle Connections Catalog')}
              >
                {catalogOpenDesktop ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
              </button>
            )}

            <div className="hidden sm:flex w-8 h-8 rounded-lg bg-[#007AFF] items-center justify-center shrink-0 shadow-xs">
              <Box className="w-4 h-4 text-white" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <h2 className="text-xs sm:text-sm font-extrabold tracking-tight text-[#173B59] dark:text-white truncate">
                  {isEn ? activeConn.nameEn : activeConn.nameFa}
                </h2>
                <span aria-hidden="true" className="hidden md:inline text-[#173B59]/30 dark:text-white/30">·</span>
                <span
                  dir="ltr"
                  className="hidden md:inline text-[11px] font-mono-tabular font-semibold text-[#0066D6] dark:text-sky-300 whitespace-nowrap shrink-0"
                >
                  {activeConn.codeRef}
                </span>
              </div>
              <p className="text-[11px] text-[#5B7080] dark:text-sky-200/75 truncate">
                {isEn
                  ? `${activeConn.codeRef} · Interactive 3D AISC Studio`
                  : isBi
                    ? `${activeConn.nameEn} · ${activeConn.codeRef}`
                    : `${activeConn.nameEn}`}
              </p>
            </div>
            {isCompact && (
              <button type="button" className="steel-options-button" aria-expanded={viewOptions}
                onClick={() => setViewOptions(v => !v)} aria-label={t('تنظیمات نمایش و دوربین', 'Display and camera settings')}>
                <SlidersHorizontal size={17} aria-hidden="true" />
                <span>{t('نما', 'View')}</span>
              </button>
            )}
          </div>

          {/* End: Mobile Prev/Next + Primary 3D Mode Actions + Theater Mode */}
          <div className={`steel-shortcuts flex items-center gap-1.5 shrink-0 ${isCompact ? 'w-full justify-between' : ''}`}>
            {isCompact && (
              <div className="flex items-center bg-[#EEF3F8] dark:bg-black/30 rounded-lg p-0.5 border border-[#173B59]/12 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => handleCycleConnection(-1)}
                  className="p-1.5 rounded-md text-[#173B59] dark:text-sky-100 hover:bg-white dark:hover:bg-white/15 transition cursor-pointer"
                  aria-label={t('اتصال قبلی', 'Previous Connection')}
                >
                  {isEn ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => handleCycleConnection(1)}
                  className="p-1.5 rounded-md text-[#173B59] dark:text-sky-100 hover:bg-white dark:hover:bg-white/15 transition cursor-pointer"
                  aria-label={t('اتصال بعدی', 'Next Connection')}
                >
                  {isEn ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                </button>
              </div>
            )}

            {/* Quick Force Flow Toggle */}
            <button
              type="button"
              onClick={() => engineRef.current?.setShowForceFlow(!snap.showForceFlow)}
              className={`min-h-[36px] px-2.5 py-1.5 text-[11px] font-bold rounded-lg border transition whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                snap.showForceFlow
                  ? 'bg-[#E11D48] text-white border-[#FB7185] shadow-xs'
                  : 'bg-[#F0F5FA] hover:bg-[#E3EDF6] text-[#173B59] border-[#173B59]/12 dark:bg-white/10 dark:hover:bg-white/16 dark:text-white dark:border-white/14'
              }`}
              aria-label={t('مسیر نیرو', 'Force flow')}
              aria-pressed={snap.showForceFlow}
              title={t('نمایش/مخفی مسیر انتقال نیرو', 'Toggle 3D Force Paths')}
            >
              <Activity className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{t('مسیر نیرو', 'Force Flow')}</span>
            </button>

            {/* Quick Explode Toggle (explicit gold hex immune to amber->blue CSS remap) */}
            <button
              type="button"
              onClick={() => engineRef.current?.setExplodePct(snap.explodePct > 10 ? 0 : 100, true)}
              className={`min-h-[36px] px-2.5 py-1.5 text-[11px] font-bold rounded-lg border transition whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                snap.explodePct > 10
                  ? 'bg-[#F59E0B] text-slate-950 border-[#FCD34D] shadow-xs'
                  : 'bg-[#F0F5FA] hover:bg-[#E3EDF6] text-[#173B59] border-[#173B59]/12 dark:bg-white/10 dark:hover:bg-white/16 dark:text-white dark:border-white/14'
              }`}
              aria-label={t('نمای انفجاری', 'Exploded view')}
              title={t('باز/بسته کردن نمای انفجاری (E)', 'Toggle Exploded View (E)')}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{t('انفجاری', 'Explode')}</span>
            </button>

            {/* Overlay Inspector Toggle when in Fullscreen on Mobile / Tablet */}
            {isOverlayInspector && (
              <button
                type="button"
                onClick={() => {
                  setCatalogDrawerOpen(false);
                  setInspectorDrawerOpen((v) => !v);
                }}
                className={`min-h-[36px] px-2 py-1.5 rounded-lg border transition flex items-center gap-1 text-[11px] font-bold cursor-pointer ${
                  inspectorDrawerOpen
                    ? 'bg-[#007AFF] text-white border-[#64B5FF]'
                    : 'bg-[#F0F5FA] hover:bg-[#E3EDF6] text-[#173B59] border-[#173B59]/12 dark:bg-white/10 dark:hover:bg-white/16 dark:text-white dark:border-white/14'
                }`}
                title={t('مشخصات قطعات و آموزش AISC', 'Parts & AISC Guide')}
                aria-label={t('مشخصات قطعات و آموزش AISC', 'Parts & AISC Guide')}
              >
                <Wrench className="w-3.5 h-3.5 shrink-0" />
              </button>
            )}

            {/* Theater / Full-Viewport Toggle (works on mobile, desktop & iframes) */}
            <button
              type="button"
              onClick={handleToggleTheater}
              className={`min-h-[36px] px-2 py-1.5 rounded-lg border transition flex items-center gap-1 text-[11px] font-bold cursor-pointer ${
                isTheater
                  ? 'bg-[#007AFF] text-white border-[#64B5FF]'
                  : 'bg-[#F0F5FA] hover:bg-[#E3EDF6] text-[#173B59] border-[#173B59]/12 dark:bg-white/10 dark:hover:bg-white/16 dark:text-white dark:border-white/14'
              }`}
              title={isTheater ? t('خروج از نمای تمام‌صفحه (Esc)', 'Exit Full View (Esc)') : t('نمای گسترده تمام‌صفحه', 'Expand Full View')}
              aria-label={isTheater ? t('خروج از نمای تمام‌صفحه', 'Exit Full View') : t('نمای گسترده تمام‌صفحه', 'Expand Full View')}
            >
              {isTheater ? <Minimize2 className="w-4 h-4 shrink-0" /> : <Maximize2 className="w-4 h-4 shrink-0" />}
              <span className="hidden md:inline whitespace-nowrap">
                {isTheater ? t('بستن تمام‌صفحه', 'Exit') : t('تمام‌صفحه', 'Expand')}
              </span>
            </button>

            {/* Inspector Collapse Toggle (medium / wide when not overlay) */}
            {!isCompact && !isOverlayInspector && (
              <button
                type="button"
                onClick={() => setInspectorOpenDesktop((v) => !v)}
                className="min-h-[36px] p-2 rounded-lg bg-[#F0F5FA] hover:bg-[#E3EDF6] dark:bg-white/10 dark:hover:bg-white/16 border border-[#173B59]/12 dark:border-white/12 text-[#173B59] dark:text-sky-100 transition cursor-pointer"
                title={t('باز/بسته کردن پنل مشخصات و آموزش', 'Toggle Inspector Panel')}
                aria-label={t('باز/بسته کردن پنل مشخصات و آموزش', 'Toggle Inspector Panel')}
              >
                {inspectorOpenDesktop ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>

        {/* Tier 2: Horizontally Scrollable Engineering Control Ribbon (Light/Dark harmonized & 100% mobile accessible) */}
        <div hidden={isCompact && !viewOptions} className="steel-view-options bg-[#F4F7FB] dark:bg-[#091420] border-t border-[#173B59]/10 dark:border-white/10 px-3 sm:px-4 py-1.5 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 min-w-max">
            {/* Render Mode */}
            <div className="flex items-center bg-[#E6EEF6] dark:bg-[#112233] p-0.5 rounded-lg border border-[#173B59]/10 dark:border-white/10 shrink-0">
              {(
                [
                  ['realistic', t('واقع‌گرایانه', 'Realistic')],
                  ['colorcoded', t('تفکیک رنگی', 'Color')],
                  ['cad', 'CAD'],
                ] as [MaterialMode, string][]
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => engineRef.current?.setMaterialMode(mode)}
                  className={`px-2.5 py-1 text-[11px] rounded-md transition whitespace-nowrap cursor-pointer ${
                    snap.materialMode === mode
                      ? 'bg-[#007AFF] text-white font-bold shadow-xs'
                      : 'text-[#445B6B] dark:text-sky-100/80 hover:text-[#173B59] dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Bolt Finish (Clearly labeled + visual metallic swatches + disabled feedback on all-welded joints) */}
            <div
              className={`flex items-center gap-1 bg-[#E6EEF6] dark:bg-[#112233] p-0.5 ps-2 rounded-lg border border-[#173B59]/10 dark:border-white/10 shrink-0 ${
                snap.hasBolts ? '' : 'opacity-55'
              }`}
              title={
                snap.hasBolts
                  ? t('پوشش سطحی پیچ‌ها، مهره‌ها و واشرها (تغییر زنده)', 'Bolts, nuts & washers finish (live update)')
                  : t('این اتصال تمام‌جوشی است و پیچ ندارد', 'All-welded connection (no bolts)')
              }
            >
              <span className="text-[10px] font-bold text-[#52697A] dark:text-[#8CA6BC] whitespace-nowrap select-none">
                {t('پیچ:', 'Bolts:')}
              </span>
              {(
                [
                  ['zinc', t('گالوانیزه', 'Zinc'), 'bg-[#DCE6F0] border-[#8EA3B8]'],
                  ['oxide', t('اکسید تیره', 'Oxide'), 'bg-[#1D242E] border-[#64748B]'],
                ] as [BoltFinish, string, string][]
              ).map(([fin, label, swatchCls]) => (
                <button
                  key={fin}
                  type="button"
                  disabled={!snap.hasBolts}
                  onClick={() => engineRef.current?.setBoltFinish(fin)}
                  className={`px-2 py-1 text-[11px] rounded-md transition whitespace-nowrap flex items-center gap-1.5 ${
                    !snap.hasBolts ? 'cursor-not-allowed' : 'cursor-pointer'
                  } ${
                    snap.boltFinish === fin && snap.hasBolts
                      ? 'bg-white dark:bg-[#1E3A54] text-[#173B59] dark:text-white font-bold shadow-xs border border-[#173B59]/12 dark:border-sky-300/30'
                      : 'text-[#445B6B] dark:text-sky-100/80 hover:text-[#173B59] dark:hover:text-white border border-transparent'
                  }`}
                >
                  <span aria-hidden="true" className={`w-2.5 h-2.5 rounded-full border shrink-0 ${swatchCls}`} />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* Camera Projection */}
            <div className="flex items-center bg-[#E6EEF6] dark:bg-[#112233] p-0.5 rounded-lg border border-[#173B59]/10 dark:border-white/10 shrink-0">
              <button
                type="button"
                onClick={() => engineRef.current?.setCameraMode(false)}
                className={`px-2.5 py-1 text-[11px] rounded-md transition whitespace-nowrap cursor-pointer ${
                  !snap.isOrtho
                    ? 'bg-[#007AFF] text-white font-bold shadow-xs'
                    : 'text-[#445B6B] dark:text-sky-100/80 hover:text-[#173B59] dark:hover:text-white'
                }`}
              >
                {t('پرسپکتیو', 'Persp')}
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.setCameraMode(true)}
                className={`px-2.5 py-1 text-[11px] rounded-md transition whitespace-nowrap cursor-pointer ${
                  snap.isOrtho
                    ? 'bg-[#007AFF] text-white font-bold shadow-xs'
                    : 'text-[#445B6B] dark:text-sky-100/80 hover:text-[#173B59] dark:hover:text-white'
                }`}
              >
                {t('ارتوگرافیک', 'Ortho')}
              </button>
            </div>

            {/* View Presets */}
            <div className="flex items-center gap-0.5 bg-[#E6EEF6] dark:bg-[#112233] p-0.5 rounded-lg border border-[#173B59]/10 dark:border-white/10 shrink-0">
              {(
                [
                  ['iso', t('ایزو', 'Iso')],
                  ['front', t('روبه‌رو', 'Front')],
                  ['side', t('جانبی', 'Side')],
                  ['top', t('بالا', 'Top')],
                ] as [CameraPreset, string][]
              ).map(([preset, label]) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => engineRef.current?.setCameraPreset(preset)}
                  className="px-2 py-1 text-[11px] rounded-md text-[#3B5263] dark:text-sky-100/85 hover:bg-white dark:hover:bg-white/12 hover:text-[#173B59] dark:hover:text-white transition whitespace-nowrap cursor-pointer"
                >
                  {label}
                </button>
              ))}
            </div>

            {isCompact && (
              <div className="flex items-center gap-2 text-sm">
                <span>{t('نمای انفجاری', 'Explode')}</span>
                {explodedPresets}
              </div>
            )}

            {/* Reset Camera */}
            <button
              type="button"
              onClick={() => engineRef.current?.setCameraPreset('iso')}
              className="px-2.5 py-1 rounded-lg bg-[#E6EEF6] hover:bg-[#DAE5F0] dark:bg-white/10 dark:hover:bg-white/18 border border-[#173B59]/10 dark:border-white/10 text-[#173B59] dark:text-sky-100 text-[11px] font-semibold flex items-center gap-1 transition whitespace-nowrap shrink-0 cursor-pointer"
              title={t('بازنشانی دوربین (R)', 'Reset Camera (R)')}
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>{t('بازنشانی دید', 'Reset')}</span>
            </button>
          </div>
        </div>
      </header>
      {/* ==================== ADAPTIVE WORKSPACE (COMPACT / MEDIUM / WIDE) ==================== */}
      <div className={`relative flex ${isWide ? `flex-row overflow-hidden ${workspaceRowHeightClass}` : `flex-col ${isTheater ? 'flex-1 min-h-0' : ''}`}`}>
        <div className={`relative flex min-w-0 overflow-hidden ${stageHeightClass}`}>
          {/* ---------- CATALOG SIDEBAR (Docked on Medium/Wide, Slide-Over Drawer on Compact) ---------- */}
          <aside
            aria-label={t('کاتالوگ ۱۹ اتصال فولادی', '19 AISC Steel Connections Catalog')}
            className={`${
              isCompact
                ? catalogDrawerOpen
                  ? 'absolute inset-y-0 start-0 w-[min(90%,320px)] z-[96] shadow-2xl flex'
                  : 'hidden'
                : catalogOpenDesktop
                  ? isWide
                    ? 'flex static w-[264px] shrink-0'
                    : 'flex static w-[236px] shrink-0'
                  : 'hidden'
            } flex-col bg-[#F6F8FA] dark:bg-[#0D1A27] border-e border-[#173B59]/12 dark:border-white/10`}
          >
            <div className="p-3 border-b border-[#173B59]/10 dark:border-white/10 space-y-2.5 bg-white dark:bg-[#101F2E]">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-extrabold text-[#173B59] dark:text-[#64B5FF]">
                  {t(
                    `کاتالوگ اتصالات (${STEEL_CONNECTIONS_CATALOG.length})`,
                    `Steel Connections (${STEEL_CONNECTIONS_CATALOG.length})`
                  )}
                </h3>
                {isCompact && (
                  <button
                    type="button"
                    onClick={() => setCatalogDrawerOpen(false)}
                    aria-label={t('بستن فهرست اتصالات', 'Close Catalog')}
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-300 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('جستجو (RBS، گاست، صفحه ستون...)', 'Search (RBS, Gusset, Base...)')}
                  className="w-full ps-8 pe-7 py-2 text-xs rounded-lg bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#173B59]/15 dark:border-white/12 text-[#1A242D] dark:text-[#E6EDF3] placeholder-[#647783] focus:outline-none focus:border-[#007AFF]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={t('پاک کردن جستجو', 'Clear search')}
                    className="absolute top-1/2 -translate-y-1/2 end-2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Category Quick Filter */}
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setActiveCatFilter('all')}
                  className={`px-2 py-1 text-[11px] font-bold rounded-md border transition cursor-pointer ${
                    activeCatFilter === 'all'
                      ? 'bg-[#173B59] text-white border-[#173B59] dark:bg-[#007AFF] dark:border-[#007AFF]'
                      : 'bg-white dark:bg-[#0B1722] text-[#46555F] dark:text-[#94A8B6] border-[#173B59]/12 dark:border-white/10 hover:border-[#007AFF]'
                  }`}
                >
                  {t('همه', 'All')}
                </button>
                {CONNECTION_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCatFilter(cat.id)}
                    className={`px-2 py-1 text-[11px] font-bold rounded-md border transition cursor-pointer ${
                      activeCatFilter === cat.id
                        ? 'bg-[#173B59] text-white border-[#173B59] dark:bg-[#007AFF] dark:border-[#007AFF]'
                        : 'bg-white dark:bg-[#0B1722] text-[#46555F] dark:text-[#94A8B6] border-[#173B59]/12 dark:border-white/10 hover:border-[#007AFF]'
                    }`}
                  >
                    {isEn
                      ? cat.id === 'moment'
                        ? 'Moment'
                        : cat.id === 'shear'
                          ? 'Shear'
                          : cat.id === 'bracing'
                            ? 'Bracing'
                            : cat.id === 'splice'
                              ? 'Splice'
                              : 'Base'
                      : cat.id === 'moment'
                        ? 'خمشی'
                        : cat.id === 'shear'
                          ? 'برشی'
                          : cat.id === 'bracing'
                            ? 'مهاربند'
                            : cat.id === 'splice'
                              ? 'وصله'
                              : 'پای ستون'}
                  </button>
                ))}
              </div>
            </div>

            {/* Connection List */}
            <div className="flex-1 overflow-y-auto p-2.5 space-y-4">
              <MemoCatalogList
                groupedConnections={groupedConnections}
                activeConnectionId={snap.connectionId}
                isEn={isEn}
                emptyLabel={t('اتصالی با این عبارت پیدا نشد.', 'No matching connections found.')}
                onSelect={handleSelectConnection}
              />
            </div>
          </aside>

        {/* ---------- CENTRAL 3D VIEWPORT ---------- */}
        <main className="relative flex-1 min-w-0 flex flex-col overflow-hidden" style={{ background: viewportBg }}>
          <div className="relative flex justify-center w-full flex-1 min-h-0 overflow-hidden">
            <div ref={canvasMountRef} className="absolute inset-0" />
            {/* Force path legend */}
            {(snap.arrowsActive || snap.showStressZones) && (
              <div className="pointer-events-none absolute bottom-1 z-10 bg-white/95 dark:bg-[#0E1E2E]/95 border border-[#173B59]/15 dark:border-white/15 rounded-xl px-2 py-1 shadow-sm text-[10px] flex flex-wrap items-center justify-center gap-2">
                <div className="hidden lg:block font-bold text-[#1A242D] dark:text-slate-100">
                  {t('راهنمای مسیر نیرو', 'Force Path Legend')}
                </div>
                <div className="flex items-center gap-2 text-[#1A242D] dark:text-slate-200">
                  <span className="w-3 h-1.5 rounded-xs bg-[#E11D48] inline-block shrink-0" />
                  <span>{t('کشش (T)', 'Tension (T)')}</span>
                </div>
                <div className="flex items-center gap-2 text-[#1A242D] dark:text-slate-200">
                  <span className="w-3 h-1.5 rounded-xs bg-[#2563EB] inline-block shrink-0" />
                  <span>{t('فشار (C)', 'Compression (C)')}</span>
                </div>
                <div className="flex items-center gap-2 text-[#1A242D] dark:text-slate-200">
                  <span className="w-3 h-1.5 rounded-xs bg-[#F59E0B] inline-block shrink-0" />
                  <span>{t('برش (V)', 'Shear (V)')}</span>
                </div>
              </div>
            )}
          </div>

          {/* WebGL Error or Context Loss Fallback */}
          {(webglError || snap.contextLost) && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-100/95 dark:bg-[#0B1722]/95 p-6">
              <div className="max-w-md rounded-2xl bg-white dark:bg-[#101F2E] border border-slate-200 dark:border-slate-700 p-6 text-center space-y-3 shadow-lg">
                <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {snap.contextLost
                    ? t('ارتباط گرافیکی WebGL موقتاً قطع شد', 'WebGL Context Temporarily Lost')
                    : t('عدم پشتیبانی از نمایشگر سه‌بعدی WebGL', '3D WebGL Renderer Unavailable')}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {webglError ??
                    t(
                      'مرورگر منبع گرافیکی را آزاد کرد. روی دکمه زیر بزنید یا صفحه را تازه کنید.',
                      'The browser reclaimed the GPU context. Reload or switch connections to restore.'
                    )}
                </p>
                <button
                  type="button"
                  onClick={() => setRendererAttempt(n => n + 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0284C7] hover:bg-sky-700 text-white text-xs font-bold transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{t('تلاش مجدد', 'Retry Renderer')}</span>
                </button>
              </div>
            </div>
          )}

          {/* Top-Start Floating Bar: 4E vs 8ES Variant Switcher OR Compact Selected-Part Callout */}
          {activeConn.hasVariantToggle ? (
            <div className="absolute top-2.5 start-2.5 z-10 bg-white/95 dark:bg-[#0E1E2E]/95 border border-[#173B59]/15 dark:border-white/15 rounded-xl px-2.5 py-1.5 shadow-md flex items-center gap-1.5 max-w-[calc(100%-20px)]">
              <span className="hidden sm:inline text-[11px] font-bold text-[#1A242D] dark:text-slate-200 whitespace-nowrap">
                {t('آرایش پیچ:', 'Bolt Layout:')}
              </span>
              {(
                [
                  ['4e', t('۴ پیچه (4E)', '4E')],
                  ['8es', t('۸ پیچه سخت‌شده (8ES)', '8ES Stiffened')],
                ] as [EndPlateVariant, string][]
              ).map(([variant, label]) => (
                <button
                  key={variant}
                  type="button"
                  onClick={() => engineRef.current?.setEndPlateVariant(variant)}
                  className={`px-2.5 py-1 text-[11px] rounded-lg font-bold transition whitespace-nowrap cursor-pointer ${
                    snap.endPlateVariant === variant
                      ? 'bg-[#007AFF] text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : isCompact && selectedPart ? (
            <div className="absolute top-2.5 start-2.5 z-10 bg-white/95 dark:bg-[#0E1E2E]/95 border border-[#007AFF]/40 rounded-xl px-2.5 py-1.5 shadow-md flex items-center gap-2 max-w-[calc(100%-20px)]">
              <div className="min-w-0">
                <div className="text-[11px] font-extrabold text-[#173B59] dark:text-white truncate">
                  {isEn ? selectedPart.nameEn : selectedPart.nameFa}
                </div>
                <div dir="ltr" className="text-[10px] font-mono-tabular text-[#007AFF] dark:text-[#64B5FF] truncate">
                  {selectedPart.std}
                </div>
              </div>
              <button
                type="button"
                onClick={() => engineRef.current?.selectPart(null)}
                aria-label={t('لغو انتخاب قطعه', 'Clear selection')}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : null}

          {/* Bottom Step-by-Step Assembly & Collapsible Zen/Cinema CAD Dock (solid surface, zero backdrop-blur!) */}
          <div className="steel-playback relative mx-2.5 mb-2.5 sm:mx-3 z-10 flex flex-col shrink-0 items-center gap-1.5 max-h-[55%] overflow-y-auto [&>*]:shrink-0">
            {/* Zen HUD Collapse / Expand Pill */}
            <button
              type="button"
              onClick={() => setHudCollapsed((v) => !v)}
              className="pointer-events-auto inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/95 dark:bg-[#0E1E2E]/95 border border-[#173B59]/15 dark:border-white/15 text-[10px] font-bold text-[#46555F] dark:text-[#94A8B6] hover:text-[#173B59] dark:hover:text-white shadow-xs transition cursor-pointer"
              title={t('باز/بسته کردن کنترل‌های پایین (H)', 'Toggle Bottom Controls (H)')}
            >
              {hudCollapsed ? (
                <>
                  <ChevronUp className="w-3 h-3" />
                  <span>{t('نمایش کنترل‌های مونتاژ و انفجاری', 'Show Controls')}</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3 h-3" />
                  <span>{t('پنهان کردن کنترل‌ها', 'Hide controls')}</span>
                </>
              )}
            </button>

            {!hudCollapsed && (
              <>
                {stepDockExpanded && (
                  <div className="pointer-events-auto w-full max-w-2xl bg-white/95 dark:bg-[#0E1E2E]/95 border border-[#173B59]/15 dark:border-white/12 rounded-xl px-3 py-2 shadow-md">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[11px] font-mono-tabular font-bold text-[#007AFF] dark:text-[#64B5FF] shrink-0">
                          {t(
                            `مرحله ${snap.currentStep + 1} از ${snap.totalSteps}`,
                            `Step ${snap.currentStep + 1}/${snap.totalSteps}`
                          )}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                        <h4 className="text-xs font-extrabold text-[#1A242D] dark:text-white truncate">
                          {isEn ? activeStep.titleEn : activeStep.titleFa}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStepDockExpanded(false)}
                        className="text-[10px] font-semibold text-[#647783] hover:text-[#173B59] dark:text-[#94A8B6] dark:hover:text-white shrink-0 cursor-pointer"
                      >
                        {t('بستن', 'Hide')}
                      </button>
                    </div>
                    <p className="text-[11px] text-[#46555F] dark:text-slate-300 leading-relaxed h-9 line-clamp-2">
                      {isEn ? activeStep.descEn : activeStep.descFa}
                    </p>
                  </div>
                )}

                <div className="pointer-events-auto w-full max-w-2xl bg-white/95 dark:bg-[#0E1E2E]/95 border border-[#173B59]/15 dark:border-white/12 rounded-xl px-2.5 sm:px-3 py-2 shadow-md flex flex-col gap-2">
                  {/* Row 1: Step Controls + Progress Dots + Explode Slider */}
                  <div className="steel-steps flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => engineRef.current?.stepPrev()}
                        disabled={snap.currentStep === 0}
                        title={t('مرحله قبل', 'Previous Step')}
                        aria-label={t('مرحله قبل', 'Previous Step')}
                        className="p-1.5 rounded-lg bg-[#F4F6F8] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 text-[#1A242D] dark:text-slate-200 border border-[#173B59]/12 dark:border-slate-700 transition cursor-pointer"
                      >
                        {isEn ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => engineRef.current?.togglePlay()}
                        className="px-2.5 py-1.5 rounded-lg bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-bold flex items-center gap-1 shadow-xs transition cursor-pointer"
                      >
                        {snap.isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        <span>{snap.isPlaying ? t('توقف', 'Pause') : t('پخش', 'Play')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => engineRef.current?.stepNext()}
                        disabled={snap.currentStep >= snap.totalSteps - 1}
                        title={t('مرحله بعد', 'Next Step')}
                        aria-label={t('مرحله بعد', 'Next Step')}
                        className="p-1.5 rounded-lg bg-[#F4F6F8] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 text-[#1A242D] dark:text-slate-200 border border-[#173B59]/12 dark:border-slate-700 transition cursor-pointer"
                      >
                        {isEn ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
                      </button>

                      <select
                        dir="ltr"
                        value={animSpeed}
                        onChange={(e) => {
                          const spd = parseFloat(e.target.value);
                          setAnimSpeed(spd);
                          engineRef.current?.setAnimSpeed(spd);
                        }}
                        aria-label={t('سرعت انیمیشن', 'Animation Speed')}
                        className="bg-[#F4F6F8] dark:bg-slate-800 border border-[#173B59]/12 dark:border-slate-700 text-[#1A242D] dark:text-slate-200 text-[11px] font-mono-tabular font-semibold rounded-lg px-1.5 py-1 focus:outline-none focus:border-[#007AFF]"
                      >
                        <option value={0.5}>0.5x</option>
                        <option value={1}>1x</option>
                        <option value={1.5}>1.5x</option>
                        <option value={2}>2x</option>
                      </select>
                    </div>

                    {/* Offer named steps in place of tiny progress dots on phones. */}
                    {isCompact ? (
                      <select aria-label={t('مرحلهٔ مونتاژ', 'Assembly step')} value={snap.currentStep}
                        onChange={event => engineRef.current?.setStep(Number(event.target.value))}
                        className="uni-select">
                        {activeConn.steps.map((step, index) => (
                          <option key={index} value={index}>{index + 1}. {isEn ? step.titleEn : step.titleFa}</option>
                        ))}
                      </select>
                    ) : <div className="flex items-center gap-1">
                      {activeConn.steps.map((s, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => engineRef.current?.setStep(idx)}
                          aria-current={idx === snap.currentStep ? 'step' : undefined}
                          title={`${idx + 1}. ${isEn ? s.titleEn : s.titleFa}`}
                          aria-label={`${idx + 1}. ${isEn ? s.titleEn : s.titleFa}`}
                          className={`h-2 rounded-full transition-[width,background-color] cursor-pointer ${
                            idx === snap.currentStep
                              ? 'w-5 bg-[#007AFF]'
                              : idx < snap.currentStep
                                ? 'w-2 bg-[#64B5FF] dark:bg-[#1F4E75]'
                                : 'w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
                          }`}
                        />
                      ))}
                    </div>}

                    {/* Exploded View Slider */}
                    <div className="flex items-center gap-1.5 flex-1 justify-end min-w-[148px]">
                      <span className="text-[11px] font-bold text-[#1A242D] dark:text-slate-200 whitespace-nowrap">
                        {t('انفجاری:', 'Explode:')}
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={snap.explodePct}
                        onChange={(e) => engineRef.current?.setExplodePct(Number(e.target.value))}
                        aria-label={t('درصد نمای انفجاری', 'Exploded View Percentage')}
                        className="w-20 min-w-0 flex-1 accent-[#007AFF] cursor-pointer"
                      />
                      <span dir="ltr" className="text-[11px] font-mono-tabular font-bold text-[#007AFF] dark:text-[#64B5FF] w-8 text-end">
                        {snap.explodePct}%
                      </span>
                    </div>
                  </div>

                  {/* Row 2: CAD Exploded Presets + Auto-Loop + CAD Guide Lines + Show Caption */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-[#173B59]/10 dark:border-white/10 text-[11px]">
                    {!isCompact && explodedPresets}
                    <div className="steel-extra flex items-center gap-2">
                      {!stepDockExpanded && (
                        <button
                          type="button"
                          onClick={() => setStepDockExpanded(true)}
                          className="px-2 py-0.5 rounded-md bg-[#F4F6F8] dark:bg-slate-800 text-[#46555F] dark:text-slate-300 border border-[#173B59]/12 dark:border-slate-700 font-semibold whitespace-nowrap cursor-pointer"
                        >
                          {t('شرح مرحله', 'Step Info')}
                        </button>
                      )}

                      <button
                        type="button"
                        aria-pressed={snap.autoExplode}
                        onClick={() => engineRef.current?.toggleAutoExplode()}
                        className={`px-2 py-0.5 rounded-md border font-semibold transition whitespace-nowrap cursor-pointer ${
                          snap.autoExplode
                            ? 'bg-[#173B59] text-white border-[#173B59] dark:bg-[#007AFF] dark:border-[#007AFF]'
                            : 'bg-[#F2F6FA] dark:bg-[#102B42] hover:bg-[#E5EFF6] dark:hover:bg-[#173B59] text-[#173B59] dark:text-[#9AC0DC] border-[#173B59]/20 dark:border-white/15'
                        }`}
                      >
                        {t('پویا ⇄', 'Auto ⇄')}
                      </button>

                      <label className="flex items-center gap-1 cursor-pointer text-[#46555F] dark:text-slate-300 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={snap.showCadLines}
                          onChange={(e) => engineRef.current?.setShowCadLines(e.target.checked)}
                          className="accent-[#007AFF] rounded cursor-pointer"
                        />
                        <span>{t('خطوط CAD', 'CAD')}</span>
                      </label>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </main>
        </div>

        {/* ---------- INSPECTOR PANEL (Side Panel on Wide, Bottom Sheet Overlay in Mobile/Tablet Fullscreen, Stacked Below in Normal Scroll) ---------- */}
        <aside
          aria-label={t('بازرس قطعات و آموزش AISC', 'Component Inspector & AISC Guide')}
          className={`${
            isOverlayInspector
              ? inspectorDrawerOpen
                ? 'fixed inset-x-0 bottom-0 max-h-[65dvh] z-[96] flex flex-col rounded-t-2xl shadow-2xl border-t overflow-hidden'
                : 'hidden'
              : !isCompact && !inspectorOpenDesktop
                ? 'hidden'
                : isWide
                  ? 'flex static w-[324px] xl:w-[350px] shrink-0 flex-col border-s'
                  : 'flex static w-full shrink-0 flex-col border-t'
          } bg-white dark:bg-[#0D1A27] border-[#173B59]/12 dark:border-white/10`}
        >
          {/* Inspector Tabs */}
          <div className="steel-tabs flex items-center border-b border-[#173B59]/12 dark:border-white/10 bg-[#F6F8FA] dark:bg-[#101F2E] px-2 pt-2 gap-1 shrink-0">
            {(
              [
                ['parts', Wrench, t('قطعات و اجزا', 'Parts')],
                ['behavior', Compass, t('عملکرد سازه‌ای', 'Behavior')],
                ['guide', BookOpen, t('آموزش AISC', 'AISC Guide')],
              ] as [InspectorTab, React.FC<{ className?: string }>, string][]
            ).map(([tabKey, Icon, label]) => {
              const active = inspectorTab === tabKey;
              return (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => handleSwitchInspectorTab(tabKey)}
                  className={`flex-1 py-2 px-1.5 text-[11px] rounded-t-lg border-b-2 transition flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
                    active
                      ? 'border-[#007AFF] text-[#173B59] dark:text-[#64B5FF] bg-white dark:bg-[#0D1A27] font-extrabold'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-semibold'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
            {isOverlayInspector && (
              <button
                type="button"
                onClick={() => setInspectorDrawerOpen(false)}
                aria-label={t('بستن پنل مشخصات', 'Close inspector')}
                className="p-1.5 mb-1 rounded-lg text-slate-500 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* TAB 1: PARTS & VISIBILITY TREE */}
          {inspectorTab === 'parts' && (
            <div
              className={`flex-1 overflow-y-auto p-3.5 ${
                isWide ? 'space-y-4' : 'grid grid-cols-1 md:grid-cols-2 gap-4 items-start'
              }`}
            >
              {/* Selected Part Card */}
              <div className="rounded-xl bg-slate-50 dark:bg-[#112233] border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-[#007AFF] dark:text-[#64B5FF]">
                    {t('مشخصات قطعه انتخاب‌شده', 'Selected Component')}
                  </span>
                  {selectedPart && (
                    <button
                      type="button"
                      onClick={() => engineRef.current?.selectPart(null)}
                      className="text-[11px] text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {t('لغو انتخاب', 'Clear')}
                    </button>
                  )}
                </div>

                {!selectedPart ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-2 text-center leading-relaxed">
                    {t(
                      'روی هر قطعه در مدل سه‌بعدی کلیک کنید (تیر، ستون، ورق، سخت‌کننده، پیچ، میل‌مهار یا جوش) تا استاندارد و نقش سازه‌ای آن نمایش داده شود.',
                      'Click any 3D element (beam, column, plate, stiffener, bolt, anchor rod, or weld) to inspect its ASTM/AISC specification and structural role.'
                    )}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {isEn ? selectedPart.nameEn : selectedPart.nameFa}
                      </h4>
                      {!isEn && (
                        <p dir="ltr" className="text-[11px] font-mono-tabular text-[#007AFF] dark:text-[#64B5FF] text-right mt-0.5">
                          {selectedPart.nameEn}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <span
                        dir="ltr"
                        className="text-[10px] font-mono-tabular font-bold px-2 py-0.5 rounded bg-[#FEF3C7] dark:bg-[#451A03]/60 border border-[#F59E0B]/45 text-[#92400E] dark:text-[#FCD34D]"
                      >
                        {selectedPart.std}
                      </span>
                    </div>
                    <div className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed border-t border-slate-200 dark:border-slate-700 pt-2">
                      <span className="font-bold text-slate-900 dark:text-white block mb-0.5">
                        {t('عملکرد سازه‌ای:', 'Structural Role:')}
                      </span>
                      <span>{isEn ? selectedPart.roleEn : selectedPart.roleFa}</span>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-white dark:bg-[#0B1722] p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                      <span className="font-bold text-slate-800 dark:text-slate-100 block mb-0.5">
                        {t('نکته اجرایی و AISC:', 'Detailing & AISC Note:')}
                      </span>
                      <span>{isEn ? selectedPart.noteEn : selectedPart.noteFa}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Parts Visibility Tree */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {t('مدیریت نمایش اجزا', 'Component Visibility')}
                  </h4>
                  <div className="flex items-center gap-2.5">
                    <label className="flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={snap.showGrid}
                        onChange={(e) => engineRef.current?.setShowGrid(e.target.checked)}
                        className="accent-[#007AFF] rounded cursor-pointer"
                      />
                      <span>{t('شبکه کف', 'Grid')}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.showAllParts()}
                      className="text-[11px] font-bold text-[#007AFF] dark:text-[#64B5FF] hover:underline cursor-pointer"
                    >
                      {t('نمایش همه', 'Show All')}
                    </button>
                  </div>
                </div>

                <MemoPartsTree
                  parts={snap.parts}
                  selectedPartId={snap.selectedPartId}
                  isEn={isEn}
                  isWide={isWide}
                  isCompact={isCompact}
                  hideLabel={t('مخفی کردن', 'Hide')}
                  showLabel={t('نمایش دادن', 'Show')}
                  onSelectPart={handleSelectPartById}
                  onToggleVisibility={handleTogglePartVisById}
                />
              </div>
            </div>
          )}

          {/* TAB 2: STRUCTURAL BEHAVIOR */}
          {inspectorTab === 'behavior' && (
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5">
              <div className="rounded-xl bg-[#FEF3C7]/75 dark:bg-[#451A03]/45 border border-[#F59E0B]/45 p-2.5 text-xs text-[#78350F] dark:text-[#FDE68A] leading-relaxed flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-[#D97706] dark:text-[#FBBF24] mt-0.5" />
                <div>
                  <span className="font-bold text-[#92400E] dark:text-[#FCD34D]">
                    {t('شبیه‌سازی آموزشی و کیفی: ', 'Qualitative Visualization: ')}
                  </span>
                  {t(
                    'این نمایش برای درک شهودی مسیر انتقال نیرو طراحی شده و جایگزین تحلیل عددی آیین‌نامه‌ای نیست.',
                    'Illustrates qualitative load paths and mechanics; use the analytical AISC tabs for code calculations.'
                  )}
                </div>
              </div>

              <div className={isWide ? 'space-y-4' : 'grid grid-cols-1 md:grid-cols-2 gap-4 items-start'}>
                <div className="rounded-xl bg-slate-50 dark:bg-[#112233] border border-slate-200 dark:border-slate-800 p-3.5 space-y-3">
                  <label className="flex items-center justify-between cursor-pointer gap-2">
                    <div>
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        {t('مسیر انتقال نیرو (Force Paths)', '3D Force Paths')}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t('بردارهای سه‌بعدی کشش، فشار و برش', '3D tension, compression & shear vectors')}
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={snap.showForceFlow}
                      onChange={(e) => engineRef.current?.setShowForceFlow(e.target.checked)}
                      className="w-4 h-4 accent-[#007AFF] rounded cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between cursor-pointer gap-2 border-t border-slate-200 dark:border-slate-700 pt-3">
                    <div>
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        {t('نواحی کششی و فشاری', 'Stress Zone Coloring')}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t('رنگ‌بندی کیفی قطعات تحت بار', 'Highlight tension, compression & shear parts')}
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={snap.showStressZones}
                      onChange={(e) => engineRef.current?.setShowStressZones(e.target.checked)}
                      className="w-4 h-4 accent-rose-600 rounded cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between cursor-pointer gap-2 border-t border-slate-200 dark:border-slate-700 pt-3">
                    <div>
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        {t('معکوس‌سازی بار لرزه‌ای (±M / ±V)', 'Cyclic Seismic Reversal (±M / ±V)')}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t('بررسی تغییر جایگاه کشش و فشار', 'Inspect reversed tension/compression zones')}
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={snap.reverseLoad}
                      onChange={(e) => engineRef.current?.setReverseLoad(e.target.checked)}
                      className="w-4 h-4 accent-[#D97706] rounded cursor-pointer"
                    />
                  </label>

                  <div className="border-t border-slate-200 dark:border-slate-700 pt-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        {t('تغییر شکل مفهومی (بزرگ‌نمایی‌شده)', 'Exaggerated Conceptual Drift')}
                      </span>
                      <span dir="ltr" className="text-xs font-mono-tabular font-bold text-[#007AFF] dark:text-[#64B5FF]">
                        {snap.deformPct}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      aria-label={t('تغییر شکل مفهومی', 'Conceptual drift')}
                      value={snap.deformPct}
                      onChange={(e) => engineRef.current?.setDeformPct(Number(e.target.value))}
                      className="w-full accent-[#007AFF] cursor-pointer"
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 dark:bg-[#112233] border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5">
                  <h4 className="text-xs font-extrabold text-[#173B59] dark:text-[#64B5FF]">
                    {t('مکانیسم عملکرد اجزا تحت بارگذاری', 'Component Force Mechanism')}
                  </h4>
                  <div className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed space-y-2">
                    <div className="p-2.5 rounded-lg bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
                      <strong className="text-[#007AFF] dark:text-[#64B5FF]">
                        {t('عملکرد پیچ‌ها / میل‌مهارها: ', 'Bolts / Anchor Rods: ')}
                      </strong>
                      {isEn ? activeConn.behavior.boltsEn : activeConn.behavior.boltsFa}
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
                      <strong className="text-emerald-700 dark:text-emerald-400">
                        {t('عملکرد ورق‌ها: ', 'Plates & Angles: ')}
                      </strong>
                      {isEn ? activeConn.behavior.platesEn : activeConn.behavior.platesFa}
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
                      <strong className="text-[#B45309] dark:text-[#FBBF24]">
                        {t('عملکرد جوش‌ها: ', 'Welds: ')}
                      </strong>
                      {isEn ? activeConn.behavior.weldsEn : activeConn.behavior.weldsFa}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: AISC ENGINEERING GUIDE */}
          {inspectorTab === 'guide' && (
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs leading-relaxed">
              <div className="rounded-xl bg-[#007AFF]/8 dark:bg-[#007AFF]/16 border border-[#007AFF]/25 p-3.5">
                <h3 className="text-sm font-extrabold text-[#173B59] dark:text-[#E6F2FF]">
                  {isEn ? activeConn.nameEn : activeConn.nameFa}
                </h3>
                <p dir="ltr" className={`text-[11px] font-mono-tabular text-[#007AFF] dark:text-[#64B5FF] mt-0.5 ${isEn ? 'text-left' : 'text-right'}`}>
                  {isEn ? activeConn.codeRef : `${activeConn.nameEn} (${activeConn.codeRef})`}
                </p>
              </div>

              <div className={isWide ? 'space-y-3' : 'grid grid-cols-1 md:grid-cols-2 gap-3'}>
                {(
                  [
                    [t('اجزای تشکیل‌دهنده', 'Components'), isEn ? activeConn.guide.componentsEn : activeConn.guide.componentsFa, 'text-[#0066D6] dark:text-[#64B5FF]'],
                    [t('کاربرد مهندسی', 'Engineering Application'), isEn ? activeConn.guide.applicationEn : activeConn.guide.applicationFa, 'text-emerald-700 dark:text-emerald-300'],
                    [t('ملاحظات لرزه‌ای (AISC 341 / 358)', 'Seismic Provisions (AISC 341 / 358)'), isEn ? activeConn.guide.seismicEn : activeConn.guide.seismicFa, 'text-rose-700 dark:text-rose-300'],
                    [t('نحوه انتقال نیرو', 'Load Transfer Path'), isEn ? activeConn.guide.loadPathEn : activeConn.guide.loadPathFa, 'text-[#B45309] dark:text-[#FBBF24]'],
                    [t('مزایا و محدودیت‌ها', 'Advantages & Limitations'), isEn ? activeConn.guide.prosConsEn : activeConn.guide.prosConsFa, 'text-[#173B59] dark:text-slate-200'],
                    [t('مقایسه با اتصالات مشابه', 'Comparison'), isEn ? activeConn.guide.comparisonEn : activeConn.guide.comparisonFa, 'text-cyan-700 dark:text-cyan-300'],
                    [t('نکات اجرایی و ساخت', 'Fabrication & Inspection'), isEn ? activeConn.guide.executionEn : activeConn.guide.executionFa, 'text-teal-700 dark:text-teal-300'],
                    [t('اشتباهات رایج در شناخت و اجرا', 'Common Detailing Mistakes'), isEn ? activeConn.guide.mistakesEn : activeConn.guide.mistakesFa, 'text-orange-700 dark:text-orange-300'],
                  ] as [string, string, string][]
                ).map(([title, body, colorCls]) => (
                  <div
                    key={title}
                    className="rounded-xl bg-slate-50 dark:bg-[#112233] border border-slate-200 dark:border-slate-800 p-3 space-y-1"
                  >
                    <h4 className={`font-extrabold ${colorCls}`}>{title}</h4>
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Compact Catalog / Fullscreen Inspector Drawer Backdrop */}
        {((isCompact && catalogDrawerOpen) || (isOverlayInspector && inspectorDrawerOpen)) && (
          <button
            type="button"
            aria-label={t('بستن پنل کشویی', 'Close drawer')}
            onClick={() => {
              setCatalogDrawerOpen(false);
              setInspectorDrawerOpen(false);
            }}
            className="absolute inset-0 z-[95] bg-slate-950/45"
          />
        )}
      </div>
    </div>
  );

  if (!studioHost) return studio;
  return <div ref={slotRef} className="w-full min-w-0">{createPortal(studio, studioHost)}</div>;
}
