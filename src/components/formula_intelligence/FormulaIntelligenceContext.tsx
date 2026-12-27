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
import { Loader2, Sparkles, X } from 'lucide-react';
import { prefetchOnce } from '../../lib/routing/route_prefetch';
import type {
  ExplorerSessionState,
  HoverPreviewState,
} from './FormulaExplorerOverlay';
import type { FormulaContextInput } from '../../lib/formula_intelligence/types';

type ExplorerModule = typeof import('./FormulaExplorerOverlay');
type AstParserModule = typeof import('../../lib/formula_intelligence/formula_ast_parser');
type KatexModule = typeof import('katex');

let astParserPromise: Promise<AstParserModule> | null = null;
function loadFormulaAstParser(): Promise<AstParserModule> {
  if (!astParserPromise) {
    astParserPromise = import('../../lib/formula_intelligence/formula_ast_parser').catch((err) => {
      astParserPromise = null;
      throw err;
    });
  }
  return astParserPromise;
}

let katexPromise: Promise<KatexModule> | null = null;
function loadKatexModule(): Promise<KatexModule> {
  if (!katexPromise) {
    katexPromise = import('katex').catch((err) => {
      katexPromise = null;
      throw err;
    });
  }
  return katexPromise;
}
let explorerModulePromise: Promise<ExplorerModule> | null = null;

function loadFormulaExplorerModule(): Promise<ExplorerModule> {
  if (!explorerModulePromise) {
    explorerModulePromise = import('./FormulaExplorerOverlay').catch((err) => {
      // Allow clean retry on transient network failure
      explorerModulePromise = null;
      throw err;
    });
  }
  return explorerModulePromise;
}

function prefetchFormulaExplorer(): void {
  prefetchOnce('ifi:explorer-overlay', async () => {
    await loadFormulaExplorerModule();
  });
}

// Lazy-load the interactive Explorer UI & curated knowledge base cleanly on demand or idle prefetch
const LazyFormulaExplorerOverlay = lazy(() => loadFormulaExplorerModule());
const LazyFormulaHoverPreviewCard = lazy(() =>
  loadFormulaExplorerModule().then((m) => ({ default: m.FormulaHoverPreviewCard }))
);

function computeLoadingPopoverStyle(anchorRect: DOMRect): React.CSSProperties {
  if (typeof window === 'undefined') {
    return { top: '80px', left: '24px' };
  }
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.min(480, vw - 32);
  const estHeight = 250;
  const gap = 12;
  let left = anchorRect.left + anchorRect.width / 2 - width / 2;
  left = Math.max(16, Math.min(left, vw - width - 16));

  let top = anchorRect.bottom + gap;
  if (top + estHeight > vh - 16) {
    top = Math.max(16, anchorRect.top - estHeight - gap);
  }
  return { top: `${Math.round(top)}px`, left: `${Math.round(left)}px` };
}

const FormulaExplorerLoadingShell: React.FC<{
  session: ExplorerSessionState;
  langMode: 'fa' | 'bi' | 'en';
  onClose: () => void;
}> = ({ session, langMode, onClose }) => {
  const isEn = langMode === 'en';
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  const [renderedFormulaHtml, setRenderedFormulaHtml] = useState('');

  useEffect(() => {
    let cancelled = false;
    void loadKatexModule()
      .then((mod) => {
        if (cancelled) return;
        try {
          const html = mod.default.renderToString(session.tex, {
            throwOnError: false,
            displayMode: false,
            output: 'html',
            strict: false,
            trust: false,
          });
          setRenderedFormulaHtml(html);
        } catch {
          setRenderedFormulaHtml('');
        }
      })
      .catch(() => {
        if (!cancelled) setRenderedFormulaHtml('');
      });
    return () => {
      cancelled = true;
    };
  }, [session.tex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const card = (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      data-testid="ifi-explorer-loading"
      dir={isEn ? 'ltr' : 'rtl'}
      style={isMobile ? undefined : computeLoadingPopoverStyle(session.anchorRect)}
      className={
        isMobile
          ? 'ifi-surface relative w-full flex flex-col rounded-t-3xl border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E2D] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden'
          : 'ifi-surface fixed z-[1060] w-[480px] max-w-[calc(100vw-32px)] flex flex-col rounded-2xl border border-slate-200/90 dark:border-slate-700/90 bg-white/97 dark:bg-[#0F1E2D]/97 backdrop-blur-xl text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden'
      }
    >
      {isMobile && (
        <div className="flex justify-center pt-2.5 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
        </div>
      )}

      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-sky-50 dark:bg-sky-900/40 text-sky-600 dark:text-sky-300 shrink-0">
            <Loader2 className="w-4 h-4 animate-spin" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#173B59] dark:text-sky-300">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {isEn ? 'Formula Intelligence' : 'کاشف هوشمند فرمول'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {isEn
                ? 'Loading symbol knowledge base & interactive analyzer…'
                : 'در حال بارگذاری دانشنامه نمادها و تحلیلگر هوشمند فرمول…'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={isEn ? 'Close' : 'بستن'}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Animated loading skeleton body */}
      <div className="p-4 space-y-3">
        <div
          dir="ltr"
          className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700/70 text-slate-800 dark:text-slate-100 text-center overflow-x-auto"
        >
          {renderedFormulaHtml ? (
            <span
              className="text-sm leading-relaxed"
              dangerouslySetInnerHTML={{ __html: renderedFormulaHtml }}
            />
          ) : (
            <span className="font-mono text-xs text-slate-600 dark:text-slate-300 truncate block">
              {session.tex}
            </span>
          )}
        </div>
        <div className="space-y-2 animate-pulse" aria-hidden="true">
          <div className="h-3.5 w-2/3 rounded bg-slate-200/90 dark:bg-slate-700/70" />
          <div className="h-3 w-full rounded bg-slate-200/70 dark:bg-slate-700/50" />
          <div className="h-3 w-5/6 rounded bg-slate-200/70 dark:bg-slate-700/50" />
        </div>
        <div className="flex items-center gap-2 pt-1 text-[11px] text-sky-700 dark:text-sky-300 font-medium">
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
          <span>
            {isEn
              ? 'First launch caches locally — subsequent formulas open instantly.'
              : 'بار اول در حافظه مرورگر ذخیره می‌شود؛ دفعات بعدی آنی باز خواهد شد.'}
          </span>
        </div>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <div
        className="fixed inset-0 z-[1060] flex items-end bg-slate-950/45 backdrop-blur-[2px]"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {card}
      </div>
    );
  }

  return card;
};

const FormulaHoverLoadingBadge: React.FC<{
  preview: HoverPreviewState;
  langMode: 'fa' | 'bi' | 'en';
}> = ({ preview, langMode }) => {
  const isEn = langMode === 'en';
  const top = Math.max(12, Math.round(preview.anchorRect.bottom + 8));
  const left =
    typeof window !== 'undefined'
      ? Math.max(12, Math.min(Math.round(preview.anchorRect.left), window.innerWidth - 250))
      : 12;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="ifi-hover-loading"
      dir={isEn ? 'ltr' : 'rtl'}
      style={{ top: `${top}px`, left: `${left}px` }}
      className="fixed z-[1055] inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200/90 dark:border-slate-700/90 bg-white/95 dark:bg-[#0F1E2D]/95 backdrop-blur-md text-xs font-medium text-slate-700 dark:text-slate-200 shadow-lg pointer-events-none"
    >
      <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-600 dark:text-sky-400 shrink-0" />
      <span>{isEn ? 'Loading formula analyzer…' : 'در حال آماده‌سازی کاشف فرمول…'}</span>
    </div>
  );
};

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
  // KaTeX puts the base and index in separate spans. Keep the pair together
  // so clicking x₂ does not jump to the first occurrence of x₁.
  let indexed = target.closest('.mord');
  while (indexed && hostEl.contains(indexed)) {
    if (!indexed.querySelector(':scope > .msupsub')) {
      indexed = indexed.parentElement?.closest('.mord') ?? null;
      continue;
    }
    const glyph = indexed.textContent?.replace(/[\s\u200B-\u200F\u2060]/g, '');
    if (glyph && glyph.length <= 20) return glyph;
    break;
  }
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
  const previewSourceRef = useRef<HTMLElement | null>(null);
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
      // A local experiment can represent a faculty even on the shared home page.
      const faculty = hostEl.closest<HTMLElement>('[data-ifi-faculty]')?.dataset.ifiFaculty;
      return {
        fullTex: tex,
        facultyId: faculty ?? activeFacultyId,
        lessonId: faculty ? undefined : activeLessonId,
        pageTitle,
        surroundingText,
        langMode,
      };
    },
    [activeFacultyId, activeLessonId, langMode]
  );

  const openFormulaExplorer = useCallback(
    (tex: string, anchorEl: HTMLElement, clickedGlyph?: string | null) => {
      prefetchFormulaExplorer();
      clearHoverTimers();
      setHoverPreview(null);
      hoveredHostRef.current = null;
      originElRef.current = anchorEl;
      const anchorRect = anchorEl.getBoundingClientRect();
      const contextInput = buildContextInput(tex, anchorEl);

      void loadFormulaAstParser().then(({ parseFormulaAst, matchDomGlyphToToken }) => {
        if (originElRef.current !== anchorEl || !anchorEl.isConnected) return;
        const parsed = parseFormulaAst(tex);
        const matched = clickedGlyph ? matchDomGlyphToToken(parsed, clickedGlyph) : null;
        setExplorerSession({
          tex,
          anchorRect,
          initialGroupKey: matched?.groupKey ?? parsed.uniqueSymbols[0]?.groupKey ?? null,
          contextInput,
        });
      });
    },
    [buildContextInput, clearHoverTimers]
  );

  const closeFormulaExplorer = useCallback(() => {
    setExplorerSession(null);
    const origin = originElRef.current;
    originElRef.current = null;
    requestAnimationFrame(() => {
      if (origin?.isConnected && !originElRef.current) origin.focus({ preventScroll: true });
    });
  }, []);

  // Auto-close overlay when navigating to another page/lesson
  useEffect(() => {
    originElRef.current = null;
    previewSourceRef.current = null;
    hoveredHostRef.current = null;
    setExplorerSession(null);
    setHoverPreview(null);
  }, [activeView, activeFacultyId, activeLessonId]);

  // Warm-prefetch Formula Intelligence during idle time on formula-rich views (Save-Data aware)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (
      activeView !== 'faculties' &&
      activeView !== 'chapter' &&
      activeView !== 'calculators' &&
      activeView !== 'assignments' &&
      activeView !== 'journey'
    ) {
      return;
    }
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const idleId = w.requestIdleCallback(() => prefetchFormulaExplorer(), { timeout: 2500 });
      return () => w.cancelIdleCallback?.(idleId);
    }
    const timer = setTimeout(() => prefetchFormulaExplorer(), 1800);
    return () => clearTimeout(timer);
  }, [activeView]);

  // Document-level event delegation (Desktop Hover + Click + Touch Long-Press/Tap + Keyboard)
  useEffect(() => {
    const findHost = (target: EventTarget | null): HTMLElement | null => {
      if (!(target instanceof Element)) return null;
      // Never trigger inside the Explorer, Loading Shell, or Preview itself
      if (
        target.closest(
          '[data-testid="ifi-explorer-dialog"], [data-testid="ifi-explorer-sheet"], [data-testid="ifi-explorer-loading"], [data-testid="ifi-hover-preview"]'
        )
      ) {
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
      prefetchFormulaExplorer();
      const glyph = extractClickedGlyphText(e.target, host);

      hoverShowTimerRef.current = setTimeout(() => {
        if (hasActiveTextSelection() || hoveredHostRef.current !== host) return;
        const anchorRect = host.getBoundingClientRect();
        const contextInput = buildContextInput(tex, host);
        void loadFormulaAstParser().then(({ parseFormulaAst, matchDomGlyphToToken }) => {
          if (hasActiveTextSelection() || hoveredHostRef.current !== host) return;
          const parsed = parseFormulaAst(tex);
          if (parsed.uniqueSymbols.length === 0) return;
          const matched = glyph ? matchDomGlyphToToken(parsed, glyph) : null;
          previewSourceRef.current = host;
          setHoverPreview({
            tex,
            anchorRect,
            initialSymbolKey: matched?.groupKey ?? parsed.uniqueSymbols[0]?.groupKey ?? null,
            contextInput,
          });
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
        if (explorerSession || (originElRef.current === host && touchStateRef.current.longPressFired)) return;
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
        !e.target.closest(
          '[data-testid="ifi-explorer-dialog"], [data-testid="ifi-explorer-sheet"], [data-testid="ifi-explorer-loading"]'
        )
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
      const ts = touchStateRef.current;
      if (ts.timer) clearTimeout(ts.timer);
      ts.timer = null;
      ts.hostEl = null;
      if (e.touches.length !== 1) return;
      const host = findHost(e.target);
      if (!host) return;
      const touch = e.touches[0];
      const tex = host.getAttribute('data-ifi-tex') ?? '';
      if (!tex) return;
      prefetchFormulaExplorer();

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
    window.addEventListener('resize', handleScrollOrResize);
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
      window.removeEventListener('resize', handleScrollOrResize);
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
          <Suspense fallback={<FormulaHoverLoadingBadge preview={hoverPreview} langMode={langMode} />}>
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
                const targetHost = previewSourceRef.current;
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
          <Suspense
            fallback={
              <FormulaExplorerLoadingShell
                session={explorerSession}
                langMode={langMode}
                onClose={closeFormulaExplorer}
              />
            }
          >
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
