import React, {
  Component,
  createContext,
  lazy,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  matchDomGlyphToToken,
  parseFormulaAst,
} from '../../lib/formula_intelligence/formula_ast_parser';
import type {
  ExplorerSessionState,
  HoverPreviewState,
} from './FormulaExplorerOverlay';
import type { FormulaContextInput } from '../../lib/formula_intelligence/types';

// Lazy-load the interactive Explorer UI & curated knowledge base strictly on first interaction
const LazyFormulaExplorerOverlay = lazy(() => import('./FormulaExplorerOverlay'));
const LazyFormulaHoverPreviewCard = lazy(() =>
  import('./FormulaExplorerOverlay').then((m) => ({ default: m.FormulaHoverPreviewCard }))
);

// -----------------------------------------------------------------------------
// Safety Error Boundary: guarantees formulas & page never break if Explorer fails
// -----------------------------------------------------------------------------
class IfiErrorBoundary extends Component<
  { children: React.ReactNode; onReset?: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onReset?: () => void }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  componentDidCatch(): void {
    this.props.onReset?.();
  }
  render(): React.ReactNode {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

interface FormulaIntelligenceContextValue {
  openFormulaExplorer: (tex: string, anchorEl: HTMLElement, clickedGlyph?: string | null) => void;
  closeFormulaExplorer: () => void;
  isExplorerOpen: boolean;
}

const FormulaIntelligenceContext = createContext<FormulaIntelligenceContextValue>({
  openFormulaExplorer: () => {},
  closeFormulaExplorer: () => {},
  isExplorerOpen: false,
});

export function useFormulaIntelligence(): FormulaIntelligenceContextValue {
  return useContext(FormulaIntelligenceContext);
}

interface FormulaIntelligenceProviderProps {
  children: React.ReactNode;
  langMode?: 'fa' | 'bi' | 'en';
  activeView?: string;
  activeFacultyId?: string;
  activeLessonId?: string;
}

function extractSurroundingContext(hostEl: HTMLElement): { pageTitle: string; surroundingText: string } {
  const pageTitle =
    (document.querySelector('h1, h2')?.textContent ?? document.title ?? '').trim().slice(0, 140);
  const block = hostEl.closest('p, li, section, article, div');
  const surroundingText = (block?.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 260);
  return { pageTitle, surroundingText };
}

function extractClickedGlyphText(target: EventTarget | null, hostEl: HTMLElement): string | null {
  if (!(target instanceof HTMLElement)) return null;
  // Walk up from target until hostEl looking for the tightest single KaTeX glyph span
  let cur: HTMLElement | null = target;
  while (cur && cur !== hostEl) {
    const txt = (cur.textContent ?? '').trim();
    if (txt.length > 0 && txt.length <= 4) {
      return txt;
    }
    cur = cur.parentElement;
  }
  return null;
}

function hasActiveTextSelection(): boolean {
  if (typeof window === 'undefined') return false;
  const sel = window.getSelection();
  return Boolean(sel && !sel.isCollapsed && sel.toString().trim().length > 0);
}

/**
 * Global Document-Level Event Delegation Provider for Interactive Formula Intelligence.
 * Zero per-formula listeners; automatically covers all 13 faculties, lessons, Read Mode,
 * calculators, and dynamic components rendering through <TextbookMath /> or <RichMathText />.
 */
export const FormulaIntelligenceProvider: React.FC<FormulaIntelligenceProviderProps> = ({
  children,
  langMode = 'fa',
  activeView,
  activeFacultyId,
  activeLessonId,
}) => {
  const [hoverPreview, setHoverPreview] = useState<HoverPreviewState | null>(null);
  const [explorerSession, setExplorerSession] = useState<ExplorerSessionState | null>(null);

  const originElRef = useRef<HTMLElement | null>(null);
  const hoverShowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverHideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoveredHostRef = useRef<HTMLElement | null>(null);
  const isPointerInPreviewRef = useRef<boolean>(false);

  // Touch long-press tracking (scroll-safe: cancels on >10px finger drift)
  const touchStateRef = useRef<{
    hostEl: HTMLElement | null;
    startX: number;
    startY: number;
    startTime: number;
    moved: boolean;
    longPressFired: boolean;
    clickedGlyph: string | null;
    timer: ReturnType<typeof setTimeout> | null;
  }>({
    hostEl: null,
    startX: 0,
    startY: 0,
    startTime: 0,
    moved: false,
    longPressFired: false,
    clickedGlyph: null,
    timer: null,
  });

  const clearHoverTimers = useCallback(() => {
    if (hoverShowTimerRef.current) {
      clearTimeout(hoverShowTimerRef.current);
      hoverShowTimerRef.current = null;
    }
    if (hoverHideTimerRef.current) {
      clearTimeout(hoverHideTimerRef.current);
      hoverHideTimerRef.current = null;
    }
  }, []);

  const buildContextInput = useCallback(
    (tex: string, hostEl: HTMLElement): FormulaContextInput => {
      const { pageTitle, surroundingText } = extractSurroundingContext(hostEl);
      return {
        fullTex: tex,
        facultyId: activeFacultyId,
        lessonId: activeLessonId,
        pageTitle,
        surroundingText,
        langMode,
      };
    },
    [activeFacultyId, activeLessonId, langMode]
  );

  const openFormulaExplorer = useCallback(
    (tex: string, anchorEl: HTMLElement, clickedGlyph?: string | null) => {
      const parsed = parseFormulaAst(tex);
      if (parsed.uniqueSymbols.length === 0) return;

      clearHoverTimers();
      setHoverPreview(null);
      originElRef.current = anchorEl;

      const matched = clickedGlyph ? matchDomGlyphToToken(parsed, clickedGlyph) : null;
      const anchorRect = anchorEl.getBoundingClientRect();
      setExplorerSession({
        tex,
        anchorRect,
        initialGroupKey: matched?.groupKey ?? parsed.uniqueSymbols[0]?.groupKey ?? null,
        contextInput: buildContextInput(tex, anchorEl),
      });
    },
    [buildContextInput, clearHoverTimers]
  );

  const closeFormulaExplorer = useCallback(() => {
    setExplorerSession(null);
    const origin = originElRef.current;
    originElRef.current = null;
    if (origin && document.contains(origin)) {
      origin.focus({ preventScroll: true });
    }
  }, []);

  // Auto-close overlay when navigating to another page/lesson
  useEffect(() => {
    setExplorerSession(null);
    setHoverPreview(null);
  }, [activeView, activeFacultyId, activeLessonId]);

  // Document-level event delegation (Desktop Hover + Click + Touch Long-Press/Tap + Keyboard)
  useEffect(() => {
    const findHost = (target: EventTarget | null): HTMLElement | null => {
      if (!(target instanceof Element)) return null;
      // Never trigger inside the Explorer or Preview itself
      if (target.closest('[data-testid="ifi-explorer-dialog"], [data-testid="ifi-explorer-sheet"], [data-testid="ifi-hover-preview"]')) {
        return null;
      }
      // Never hijack navigation chrome, sidebar drawers, links, or action buttons
      if (target.closest('nav, header, footer, button, a, [role="navigation"], [role="menuitem"], [role="tab"], [data-reader-chrome="hide"]')) {
        return null;
      }
      const host = target.closest('[data-ifi-tex]') as HTMLElement | null;
      if (!host) return null;
      if (host.closest('nav, header, footer, button, a, [role="navigation"], [role="menuitem"], [role="tab"], [data-reader-chrome="hide"]')) {
        return null;
      }
      return host;
    };

    const handleMouseOver = (e: MouseEvent) => {
      // Desktop fine pointer only
      if (typeof window !== 'undefined' && window.innerWidth < 768) return;
      if (explorerSession) return;
      if (hasActiveTextSelection()) return;

      const host = findHost(e.target);
      if (!host) return;
      if (hoveredHostRef.current === host) {
        if (hoverHideTimerRef.current) {
          clearTimeout(hoverHideTimerRef.current);
          hoverHideTimerRef.current = null;
        }
        return;
      }

      hoveredHostRef.current = host;
      clearHoverTimers();
      const tex = host.getAttribute('data-ifi-tex') ?? '';
      if (!tex) return;
      const glyph = extractClickedGlyphText(e.target, host);

      hoverShowTimerRef.current = setTimeout(() => {
        if (hasActiveTextSelection() || hoveredHostRef.current !== host) return;
        const parsed = parseFormulaAst(tex);
        if (parsed.uniqueSymbols.length === 0) return;
        const matched = glyph ? matchDomGlyphToToken(parsed, glyph) : null;
        setHoverPreview({
          tex,
          anchorRect: host.getBoundingClientRect(),
          initialSymbolKey: matched?.groupKey ?? parsed.uniqueSymbols[0]?.groupKey ?? null,
          contextInput: buildContextInput(tex, host),
        });
      }, 260);
    };

    const handleMouseOut = (e: MouseEvent) => {
      const host = findHost(e.target);
      if (!host) return;
      const related = e.relatedTarget as Node | null;
      if (related && host.contains(related)) return;

      hoveredHostRef.current = null;
      if (hoverShowTimerRef.current) {
        clearTimeout(hoverShowTimerRef.current);
        hoverShowTimerRef.current = null;
      }
      hoverHideTimerRef.current = setTimeout(() => {
        if (!isPointerInPreviewRef.current) {
          setHoverPreview(null);
        }
      }, 180);
    };

    const handleClick = (e: MouseEvent) => {
      const host = findHost(e.target);
      if (host) {
        // Respect text drag-selection
        if (hasActiveTextSelection()) return;
        const tex = host.getAttribute('data-ifi-tex') ?? '';
        if (!tex) return;
        e.preventDefault();
        e.stopPropagation();
        const glyph = extractClickedGlyphText(e.target, host);
        openFormulaExplorer(tex, host, glyph);
        return;
      }

      // Click outside desktop popover dismisses it cleanly
      if (
        explorerSession &&
        e.target instanceof Element &&
        !e.target.closest('[data-testid="ifi-explorer-dialog"], [data-testid="ifi-explorer-sheet"]')
      ) {
        closeFormulaExplorer();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && hoverPreview && !explorerSession) {
        setHoverPreview(null);
        return;
      }
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const host = findHost(e.target);
      if (!host) return;
      const tex = host.getAttribute('data-ifi-tex') ?? '';
      if (!tex) return;
      e.preventDefault();
      openFormulaExplorer(tex, host, null);
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const host = findHost(e.target);
      if (!host) return;
      const touch = e.touches[0];
      const tex = host.getAttribute('data-ifi-tex') ?? '';
      if (!tex) return;

      const ts = touchStateRef.current;
      if (ts.timer) clearTimeout(ts.timer);
      ts.hostEl = host;
      ts.startX = touch.clientX;
      ts.startY = touch.clientY;
      ts.startTime = Date.now();
      ts.moved = false;
      ts.longPressFired = false;
      ts.clickedGlyph = extractClickedGlyphText(e.target, host);

      ts.timer = setTimeout(() => {
        if (!ts.moved && ts.hostEl === host) {
          ts.longPressFired = true;
          openFormulaExplorer(tex, host, ts.clickedGlyph);
        }
      }, 420);
    };

    const handleTouchMove = (e: TouchEvent) => {
      const ts = touchStateRef.current;
      if (!ts.hostEl || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const dx = Math.abs(touch.clientX - ts.startX);
      const dy = Math.abs(touch.clientY - ts.startY);
      if (dx > 10 || dy > 10) {
        ts.moved = true;
        if (ts.timer) {
          clearTimeout(ts.timer);
          ts.timer = null;
        }
      }
    };

    const handleTouchEnd = () => {
      const ts = touchStateRef.current;
      if (ts.timer) {
        clearTimeout(ts.timer);
        ts.timer = null;
      }
      if (ts.longPressFired) {
        ts.hostEl = null;
        ts.longPressFired = false;
      }
    };

    const handleScrollOrResize = () => {
      if (hoverShowTimerRef.current) {
        clearTimeout(hoverShowTimerRef.current);
        hoverShowTimerRef.current = null;
      }
      setHoverPreview(null);
    };

    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseout', handleMouseOut);
    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchmove', handleTouchMove, { passive: true });
    document.addEventListener('touchend', handleTouchEnd, { passive: true });
    document.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    window.addEventListener('scroll', handleScrollOrResize, { passive: true, capture: true });

    return () => {
      clearHoverTimers();
      if (touchStateRef.current.timer) clearTimeout(touchStateRef.current.timer);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseout', handleMouseOut);
      document.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
      document.removeEventListener('touchcancel', handleTouchEnd);
      window.removeEventListener('scroll', handleScrollOrResize, { capture: true });
    };
  }, [
    buildContextInput,
    clearHoverTimers,
    closeFormulaExplorer,
    explorerSession,
    hoverPreview,
    openFormulaExplorer,
  ]);

  return (
    <FormulaIntelligenceContext.Provider
      value={{
        openFormulaExplorer,
        closeFormulaExplorer,
        isExplorerOpen: Boolean(explorerSession),
      }}
    >
      {children}

      {/* Desktop Hover Preview Card (Lazy-loaded on first hover) */}
      {hoverPreview && !explorerSession && (
        <IfiErrorBoundary onReset={() => setHoverPreview(null)}>
          <Suspense fallback={null}>
            <LazyFormulaHoverPreviewCard
              preview={hoverPreview}
              onPointerEnter={() => {
                isPointerInPreviewRef.current = true;
                if (hoverHideTimerRef.current) {
                  clearTimeout(hoverHideTimerRef.current);
                  hoverHideTimerRef.current = null;
                }
              }}
              onPointerLeave={() => {
                isPointerInPreviewRef.current = false;
                hoverHideTimerRef.current = setTimeout(() => {
                  setHoverPreview(null);
                }, 160);
              }}
              onOpenFull={() => {
                const targetHost = hoveredHostRef.current ?? document.body;
                setExplorerSession({
                  tex: hoverPreview.tex,
                  anchorRect: hoverPreview.anchorRect,
                  initialGroupKey: hoverPreview.initialSymbolKey,
                  contextInput: hoverPreview.contextInput,
                });
                originElRef.current = targetHost;
                setHoverPreview(null);
              }}
              onDismiss={() => setHoverPreview(null)}
            />
          </Suspense>
        </IfiErrorBoundary>
      )}

      {/* Lazy-Loaded Full Formula Explorer (Desktop Floating Popover / Mobile Bottom Sheet) */}
      {explorerSession && (
        <IfiErrorBoundary onReset={closeFormulaExplorer}>
          <Suspense fallback={null}>
            <LazyFormulaExplorerOverlay
              session={explorerSession}
              onClose={closeFormulaExplorer}
            />
          </Suspense>
        </IfiErrorBoundary>
      )}
    </FormulaIntelligenceContext.Provider>
  );
};
