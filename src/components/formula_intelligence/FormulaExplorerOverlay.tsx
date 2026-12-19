import React, { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Info,
  Layers,
  RotateCcw,
  Ruler,
  Scale,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  buildHighlightedFormulaTex,
  parseFormulaAst,
} from '../../lib/formula_intelligence/formula_ast_parser';
import {
  detectFormulaDomain,
  resolveFormulaOverview,
  resolveSymbolExplanation,
  speakSymbolPronunciation,
} from '../../lib/formula_intelligence/context_and_explanation';
import { analyzeFormulaDimensions } from '../../lib/formula_intelligence/dimensional_analysis';
import type { resolveQuickCalculator as ResolveQuickCalculatorFn } from '../../lib/formula_intelligence/quick_calculator';
import {
  renderSafeStaticKatex,
  segmentProseMath,
} from '../../lib/formula_intelligence/prose_math_formatter';
import type {
  FormulaContextInput,
  ParsedFormulaToken,
  ResolvedSymbolExplanation,
} from '../../lib/formula_intelligence/types';

let cachedQuickCalcResolver: typeof ResolveQuickCalculatorFn | null = null;
let quickCalcModulePromise: Promise<typeof ResolveQuickCalculatorFn> | null = null;

function loadQuickCalcResolver(): Promise<typeof ResolveQuickCalculatorFn> {
  if (cachedQuickCalcResolver) return Promise.resolve(cachedQuickCalcResolver);
  if (!quickCalcModulePromise) {
    quickCalcModulePromise = import('../../lib/formula_intelligence/quick_calculator')
      .then((m) => {
        cachedQuickCalcResolver = m.resolveQuickCalculator;
        return m.resolveQuickCalculator;
      })
      .catch((err) => {
        quickCalcModulePromise = null;
        throw err;
      });
  }
  return quickCalcModulePromise;
}

// -----------------------------------------------------------------------------
// Static KaTeX renderer for inside the Explorer (non-interactive so it never nests)
// -----------------------------------------------------------------------------
const StaticKatex: React.FC<{
  tex: string;
  displayMode?: boolean;
  className?: string;
}> = memo(({ tex, displayMode = false, className = '' }) => {
  const html = useMemo(() => renderSafeStaticKatex(tex, displayMode), [tex, displayMode]);

  if (!html) {
    return (
      <span dir="ltr" className={`inline-block align-baseline font-mono ${className}`}>
        {tex}
      </span>
    );
  }

  return (
    <span
      dir="ltr"
      className={`inline-block align-middle ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});
StaticKatex.displayName = 'StaticKatex';

// -----------------------------------------------------------------------------
// Inline Prose + KaTeX Renderer for Popup Explanations (Strictly Non-Interactive)
// Automatically typesets embedded equations, symbols, Greek letters, subscripts,
// superscripts, and explicit LaTeX without ever nesting interactive formula hosts.
// -----------------------------------------------------------------------------
const PopupMathText: React.FC<{
  text?: string | null;
  className?: string;
}> = memo(({ text, className = '' }) => {
  const segments = useMemo(() => (text ? segmentProseMath(text) : []), [text]);

  if (!text) return null;
  if (segments.length === 1 && segments[0].kind === 'text') {
    return className ? <span className={className}>{text}</span> : <>{text}</>;
  }

  return (
    <span className={className || undefined}>
      {segments.map((seg, idx) => {
        if (seg.kind === 'text') {
          return <React.Fragment key={idx}>{seg.value}</React.Fragment>;
        }
        const html = renderSafeStaticKatex(seg.tex, Boolean(seg.displayMode));
        if (!html) {
          return <React.Fragment key={idx}>{seg.raw}</React.Fragment>;
        }
        if (seg.displayMode) {
          return (
            <span
              key={idx}
              dir="ltr"
              className="block my-1.5 text-center overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        return (
          <span
            key={idx}
            dir="ltr"
            className="inline-block align-baseline mx-[1.5px] text-[0.98em]"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </span>
  );
});
PopupMathText.displayName = 'PopupMathText';

// -----------------------------------------------------------------------------
// Compact Desktop Hover Preview Card (WCAG 2.2 1.4.13 Hoverable/Dismissible)
// -----------------------------------------------------------------------------
export interface HoverPreviewState {
  tex: string;
  anchorRect: DOMRect;
  initialSymbolKey: string | null;
  contextInput: FormulaContextInput;
}

export const FormulaHoverPreviewCard: React.FC<{
  preview: HoverPreviewState;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
  onOpenFull: () => void;
  onDismiss: () => void;
}> = ({ preview, onPointerEnter, onPointerLeave, onOpenFull, onDismiss }) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState<{ top: number; left: number }>({
    top: preview.anchorRect.bottom + 8,
    left: preview.anchorRect.left,
  });

  const parsed = useMemo(() => parseFormulaAst(preview.tex), [preview.tex]);
  const firstToken = useMemo(() => {
    if (preview.initialSymbolKey) {
      const m = parsed.uniqueSymbols.find((t) => t.groupKey === preview.initialSymbolKey);
      if (m) return m;
    }
    return parsed.uniqueSymbols[0] ?? null;
  }, [parsed, preview.initialSymbolKey]);

  const explanation = useMemo(
    () => (firstToken ? resolveSymbolExplanation(firstToken, parsed, preview.contextInput) : null),
    [firstToken, parsed, preview.contextInput]
  );

  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 12;

    let top = preview.anchorRect.bottom + 8;
    if (top + rect.height > vh - margin) {
      const above = preview.anchorRect.top - rect.height - 8;
      top = above >= margin ? above : Math.max(margin, vh - rect.height - margin);
    }

    let left = preview.anchorRect.left + preview.anchorRect.width / 2 - rect.width / 2;
    left = Math.max(margin, Math.min(left, vw - rect.width - margin));
    setPos({ top, left });
  }, [preview.anchorRect]);

  const isEn = preview.contextInput.langMode === 'en';

  return (
    <div
      ref={cardRef}
      role="tooltip"
      data-testid="ifi-hover-preview"
      onMouseEnter={onPointerEnter}
      onMouseLeave={onPointerLeave}
      style={{ top: `${pos.top}px`, left: `${pos.left}px` }}
      className="ifi-surface fixed z-[1050] w-[300px] max-w-[calc(100vw-24px)] rounded-2xl border border-slate-200/90 dark:border-slate-700/90 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-xl p-3 text-slate-800 dark:text-slate-100"
    >
      <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-200/70 dark:border-slate-800">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#173B59] dark:text-sky-300">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>{isEn ? 'Formula Intelligence' : 'کاشف هوشمند فرمول'}</span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={isEn ? 'Dismiss preview' : 'بستن پیش‌نمایش'}
          className="p-0.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {explanation && firstToken ? (
        <div className="mt-2 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                <PopupMathText text={isEn ? explanation.titleEn : explanation.titleFa} />
              </div>
              {explanation.pronunciationFa && (
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isEn ? explanation.pronunciationEn : `تلفظ: ${explanation.pronunciationFa}`}
                </div>
              )}
            </div>
            <div className="px-2 py-1 rounded-lg bg-slate-100/90 dark:bg-slate-800/90 text-[#0066D6] dark:text-sky-300 font-semibold text-sm shrink-0">
              <StaticKatex tex={firstToken.tex} />
            </div>
          </div>
          <p className="text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
            {explanation.primaryContext ? (
              <PopupMathText
                text={
                  isEn
                    ? explanation.primaryContext.engineering_meaning_en
                    : explanation.primaryContext.engineering_meaning_fa
                }
              />
            ) : isEn ? (
              'Meaning not yet verified for this context.'
            ) : (
              'معنی این نماد در این زمینه هنوز تأیید نشده است.'
            )}
          </p>
        </div>
      ) : (
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
          {isEn ? 'Inspect all symbols and physical meanings.' : 'بررسی تحلیلی تمام نمادها و مفاهیم فیزیکی معادله.'}
        </p>
      )}

      <div className="mt-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          {parsed.uniqueSymbols.length}{' '}
          {isEn ? 'symbols detected' : 'نماد شناسایی شد'}
        </span>
        <button
          type="button"
          onClick={onOpenFull}
          className="text-[11.5px] font-bold text-[#0066D6] dark:text-sky-400 hover:underline focus:outline-none"
        >
          {isEn ? 'Explore formula →' : 'مشاهده کامل ←'}
        </button>
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// Main Formula Explorer Overlay (Desktop Floating Popover + Mobile Bottom Sheet)
// -----------------------------------------------------------------------------
export interface ExplorerSessionState {
  tex: string;
  anchorRect: DOMRect;
  initialGroupKey: string | null;
  contextInput: FormulaContextInput;
}

type ExplorerTab = 'symbol' | 'all' | 'dimensions' | 'calc' | 'similar';

interface FormulaExplorerOverlayProps {
  session: ExplorerSessionState;
  onClose: () => void;
}

const FormulaExplorerOverlay: React.FC<FormulaExplorerOverlayProps> = ({ session, onClose }) => {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [activeTab, setActiveTab] = useState<ExplorerTab>('symbol');
  const [fontScale, setFontScale] = useState<'sm' | 'md' | 'lg'>('md');
  const [overviewOpen, setOverviewOpen] = useState<boolean>(false);
  const [speaking, setSpeaking] = useState<boolean>(false);
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );
  const [popoverPos, setPopoverPos] = useState<{ top: number; left: number; maxHeight: number }>({
    top: 80,
    left: 24,
    maxHeight: 560,
  });

  const parsed = useMemo(() => parseFormulaAst(session.tex), [session.tex]);
  const detectedDomain = useMemo(
    () => detectFormulaDomain(parsed, session.contextInput),
    [parsed, session.contextInput]
  );
  const formulaOverview = useMemo(
    () => resolveFormulaOverview(parsed, detectedDomain),
    [parsed, detectedDomain]
  );
  const dimensionalReport = useMemo(
    () => analyzeFormulaDimensions(parsed, session.contextInput),
    [parsed, session.contextInput]
  );
  const [quickCalcResolver, setQuickCalcResolver] = useState<typeof ResolveQuickCalculatorFn | null>(
    () => cachedQuickCalcResolver
  );
  const [quickCalcLoading, setQuickCalcLoading] = useState<boolean>(false);

  useEffect(() => {
    if (activeTab !== 'calc' || quickCalcResolver) return;
    let cancelled = false;
    setQuickCalcLoading(true);
    loadQuickCalcResolver()
      .then((fn) => {
        if (!cancelled) {
          setQuickCalcResolver(() => fn);
          setQuickCalcLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setQuickCalcLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, quickCalcResolver]);

  const quickCalc = useMemo(
    () =>
      activeTab === 'calc' && quickCalcResolver
        ? quickCalcResolver(parsed, detectedDomain, session.contextInput)
        : null,
    [activeTab, quickCalcResolver, parsed, detectedDomain, session.contextInput]
  );

  const [calcInputs, setCalcInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!quickCalc) {
      setCalcInputs({});
      return;
    }
    const init: Record<string, string> = {};
    for (const f of quickCalc.inputs) {
      init[f.key] = String(f.defaultValue);
    }
    setCalcInputs(init);
  }, [quickCalc, session.tex]);

  const calcResult = useMemo(() => {
    if (!quickCalc) return null;
    const numeric: Record<string, number> = {};
    for (const f of quickCalc.inputs) {
      const raw = calcInputs[f.key];
      const v = raw === undefined || raw.trim() === '' ? Number.NaN : Number(raw);
      numeric[f.key] = v;
    }
    return quickCalc.evaluate(numeric);
  }, [quickCalc, calcInputs]);

  const [selectedIndex, setSelectedIndex] = useState<number>(() => {
    if (session.initialGroupKey) {
      const idx = parsed.uniqueSymbols.findIndex((t) => t.groupKey === session.initialGroupKey);
      if (idx >= 0) return idx;
    }
    return 0;
  });

  // Sync selected symbol when opening a different formula or symbol
  useEffect(() => {
    if (session.initialGroupKey) {
      const idx = parsed.uniqueSymbols.findIndex((t) => t.groupKey === session.initialGroupKey);
      if (idx >= 0) {
        setSelectedIndex(idx);
        setActiveTab('symbol');
        return;
      }
    }
    setSelectedIndex(0);
    setActiveTab('symbol');
  }, [session.tex, session.initialGroupKey, parsed]);

  // Track viewport resize & dark theme
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    setIsDarkTheme(document.documentElement.classList.contains('dark'));
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Lock background scroll only on mobile bottom sheet
  useEffect(() => {
    if (!isMobile) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isMobile]);

  // Focus dialog on mount for screen readers & keyboard navigation
  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true });
  }, [session.tex]);

  // Keyboard navigation: ArrowLeft/ArrowRight cycle symbols (skip when typing inside calculator inputs), Escape closes
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }
      const targetTag = (e.target as HTMLElement | null)?.tagName;
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA') return;
      if (parsed.uniqueSymbols.length <= 1) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelectedIndex((i) => (i + 1) % parsed.uniqueSymbols.length);
        setActiveTab('symbol');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelectedIndex((i) => (i - 1 + parsed.uniqueSymbols.length) % parsed.uniqueSymbols.length);
        setActiveTab('symbol');
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose, parsed.uniqueSymbols.length]);

  // Smart collision-aware desktop positioning (never clips off viewport & stays generous in height)
  useLayoutEffect(() => {
    if (isMobile) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 16;
    const width = Math.min(540, vw - margin * 2);
    const desiredHeight = Math.min(580, vh - margin * 2);
    const spaceBelow = vh - session.anchorRect.bottom - margin - 10;
    const spaceAbove = session.anchorRect.top - margin - 10;

    let top: number;
    let maxHeight: number;
    if (spaceBelow >= 440) {
      top = session.anchorRect.bottom + 10;
      maxHeight = Math.min(desiredHeight, vh - top - margin);
    } else if (spaceAbove >= 440) {
      maxHeight = Math.min(desiredHeight, spaceAbove);
      top = Math.max(margin, session.anchorRect.top - maxHeight - 10);
    } else {
      // Formula sits near vertical center: place cleanly beside or clamped with full readable height
      maxHeight = desiredHeight;
      top = Math.max(margin, Math.min(session.anchorRect.bottom + 10, vh - maxHeight - margin));
    }

    top = Math.max(margin, Math.min(top, Math.max(margin, vh - maxHeight - margin)));
    let left = session.anchorRect.left + session.anchorRect.width / 2 - width / 2;
    left = Math.max(margin, Math.min(left, vw - width - margin));
    setPopoverPos({ top, left, maxHeight });
  }, [isMobile, session.anchorRect]);

  const activeToken: ParsedFormulaToken | null = parsed.uniqueSymbols[selectedIndex] ?? null;

  const explanation: ResolvedSymbolExplanation | null = useMemo(
    () => (activeToken ? resolveSymbolExplanation(activeToken, parsed, session.contextInput) : null),
    [activeToken, parsed, session.contextInput]
  );

  const allExplanations = useMemo(
    () => parsed.uniqueSymbols.map((tok) => resolveSymbolExplanation(tok, parsed, session.contextInput)),
    [parsed, session.contextInput]
  );

  const highlightedTex = useMemo(
    () => buildHighlightedFormulaTex(parsed, activeToken?.groupKey ?? null, isDarkTheme),
    [parsed, activeToken?.groupKey, isDarkTheme]
  );

  const isEn = session.contextInput.langMode === 'en';
  const isBi = session.contextInput.langMode === 'bi';
  const bodySizeClass =
    fontScale === 'sm' ? 'text-xs' : fontScale === 'lg' ? 'text-[15px]' : 'text-[13.5px]';

  const handleSpeak = () => {
    if (!explanation?.speechText) return;
    const ok = speakSymbolPronunciation(explanation.speechText);
    if (ok) {
      setSpeaking(true);
      setTimeout(() => setSpeaking(false), 1100);
    }
  };

  const handleStep = (delta: number) => {
    if (parsed.uniqueSymbols.length === 0) return;
    setSelectedIndex((i) => (i + delta + parsed.uniqueSymbols.length) % parsed.uniqueSymbols.length);
    setActiveTab('symbol');
  };

  const statusMeta = explanation
    ? explanation.verificationStatus === 'verified'
      ? {
          icon: CheckCircle2,
          color: 'text-emerald-700 dark:text-emerald-400',
          label: isEn ? 'Verified' : 'تأییدشده علمی',
        }
      : explanation.verificationStatus === 'context_dependent'
        ? {
            icon: Layers,
            color: 'text-sky-700 dark:text-sky-400',
            label: isEn ? 'Context-dependent' : 'وابسته به زمینه درس',
          }
        : {
            icon: AlertTriangle,
            color: 'text-amber-700 dark:text-amber-400',
            label: isEn ? 'Unverified' : 'تأییدنشده در این زمینه',
          }
    : null;

  const content = (
    <div
      ref={panelRef}
      tabIndex={-1}
      role="dialog"
      aria-modal={isMobile ? 'true' : 'false'}
      aria-label={isEn ? 'Interactive Formula Explorer' : 'کاشف هوشمند فرمول و نمادهای مهندسی'}
      data-testid={isMobile ? 'ifi-explorer-sheet' : 'ifi-explorer-dialog'}
      dir={isEn ? 'ltr' : 'rtl'}
      style={
        isMobile
          ? undefined
          : {
              top: `${popoverPos.top}px`,
              left: `${popoverPos.left}px`,
              maxHeight: `${popoverPos.maxHeight}px`,
            }
      }
      className={
        isMobile
          ? 'ifi-surface relative w-full max-h-[82vh] flex flex-col rounded-t-3xl border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E2D] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden focus:outline-none'
          : 'ifi-surface fixed z-[1060] w-[540px] max-w-[calc(100vw-32px)] flex flex-col rounded-2xl border border-slate-200/90 dark:border-slate-700/90 bg-white/97 dark:bg-[#0F1E2D]/97 backdrop-blur-xl text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden focus:outline-none'
      }
    >
      {/* Mobile drag indicator */}
      {isMobile && (
        <div className="flex justify-center pt-2.5 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
        </div>
      )}

      {/* Header bar */}
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#173B59] dark:text-sky-300">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {isEn ? 'Formula Intelligence' : 'کاشف هوشمند فرمول'}
            </span>
          </div>
          {explanation && (
            <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-x-2 gap-y-0.5 flex-wrap">
              <span>{isEn ? explanation.detectedDomainLabelEn : explanation.detectedDomainLabelFa}</span>
              {statusMeta && (
                <span className={`inline-flex items-center gap-1 font-medium ${statusMeta.color}`}>
                  <statusMeta.icon className="w-3 h-3" />
                  {statusMeta.label}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {/* Font size quick controls */}
          <div
            className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden"
            role="group"
            aria-label={isEn ? 'Text size' : 'اندازه متن'}
          >
            {(['sm', 'md', 'lg'] as const).map((sz, i) => (
              <button
                key={sz}
                type="button"
                onClick={() => setFontScale(sz)}
                className={`px-2 ${isMobile ? 'min-h-[38px]' : 'h-7'} text-[11px] font-bold transition-colors ${
                  fontScale === sz
                    ? 'bg-[#173B59] text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {i === 0 ? 'A-' : i === 1 ? 'A' : 'A+'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            data-testid="ifi-close-btn"
            aria-label={isEn ? 'Close explorer' : 'بستن پنجره کاشف'}
            className={`inline-flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
              isMobile ? 'min-w-[44px] min-h-[44px]' : 'w-8 h-8'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable interior */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-3 space-y-3">
        {/* Highlighted Formula Canvas */}
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/90 dark:bg-slate-900/75 px-3 py-3 overflow-x-auto text-center">
          <StaticKatex tex={highlightedTex} displayMode={false} className="text-base sm:text-lg" />
          {activeToken && activeToken.totalOccurrences > 1 && (
            <div className="mt-1.5 text-[11px] font-medium text-[#0066D6] dark:text-sky-400">
              {isEn
                ? `Highlighted across all ${activeToken.totalOccurrences} occurrences in this equation`
                : `این نماد ${activeToken.totalOccurrences} بار در معادله تکرار شده و همه موارد هایلایت شده‌اند`}
            </div>
          )}
        </div>

        {/* Interactive Symbol Selector Strip + Prev/Next */}
        {parsed.uniqueSymbols.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span>
                {isEn
                  ? `Select a symbol (${selectedIndex + 1} / ${parsed.uniqueSymbols.length})`
                  : `انتخاب نماد (${selectedIndex + 1} از ${parsed.uniqueSymbols.length})`}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  data-testid="ifi-prev-symbol"
                  aria-label={isEn ? 'Previous symbol' : 'نماد قبلی'}
                  className={`inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors ${
                    isMobile ? 'min-w-[44px] min-h-[44px]' : 'w-7 h-7'
                  }`}
                >
                  {isEn ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  data-testid="ifi-next-symbol"
                  aria-label={isEn ? 'Next symbol' : 'نماد بعدی'}
                  className={`inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors ${
                    isMobile ? 'min-w-[44px] min-h-[44px]' : 'w-7 h-7'
                  }`}
                >
                  {isEn ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap" dir="ltr">
              {parsed.uniqueSymbols.map((tok, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={tok.id}
                    type="button"
                    onClick={() => {
                      setSelectedIndex(idx);
                      setActiveTab('symbol');
                    }}
                    data-testid={`ifi-sym-btn-${idx}`}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center justify-center px-2.5 rounded-xl border text-sm font-medium transition-colors ${
                      isMobile ? 'min-h-[44px] min-w-[44px]' : 'h-8 min-w-[34px]'
                    } ${
                      isSelected
                        ? 'border-[#0066D6] bg-[#0066D6]/10 text-[#0066D6] dark:border-sky-400 dark:bg-sky-400/15 dark:text-sky-300 shadow-xs'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                  >
                    <StaticKatex tex={tok.tex} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Collapsible Canonical Formula Overview */}
        {formulaOverview && (
          <div className="rounded-xl border border-sky-200/80 dark:border-sky-800/70 bg-sky-50/70 dark:bg-sky-950/30">
            <button
              type="button"
              onClick={() => setOverviewOpen((v) => !v)}
              className={`w-full flex items-center justify-between gap-2 px-3 ${
                isMobile ? 'min-h-[44px]' : 'py-2'
              } text-start`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <BookOpen className="w-3.5 h-3.5 text-[#173B59] dark:text-sky-400 shrink-0" />
                <span className="text-xs font-bold text-[#173B59] dark:text-sky-300 truncate">
                  <PopupMathText text={isEn ? formulaOverview.titleEn : formulaOverview.titleFa} />
                </span>
              </div>
              {overviewOpen ? (
                <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
              )}
            </button>
            {overviewOpen && (
              <div className={`px-3 pb-2.5 space-y-1 text-slate-700 dark:text-slate-300 ${bodySizeClass}`}>
                <p className="leading-relaxed">
                  <PopupMathText text={isEn ? formulaOverview.overviewEn : formulaOverview.overviewFa} />
                </p>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isEn ? 'Reference:' : 'مرجع:'} {formulaOverview.sourceRef}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Segmented Navigation Tabs (5 crisp single-line controls) */}
        <div
          role="tablist"
          className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 overflow-x-auto no-scrollbar"
        >
          {(
            [
              { id: 'symbol', fa: 'نماد', en: 'Symbol' },
              { id: 'all', fa: `متغیرها (${parsed.uniqueSymbols.length})`, en: `All (${parsed.uniqueSymbols.length})` },
              { id: 'dimensions', fa: 'تحلیل ابعادی', en: 'Dimensions' },
              { id: 'calc', fa: 'محاسبه سریع', en: 'Quick Calc' },
              { id: 'similar', fa: 'مشابه', en: 'Similar' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              data-testid={`ifi-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 whitespace-nowrap shrink-0 rounded-lg px-2.5 font-semibold text-[11.5px] transition-colors ${
                isMobile ? 'min-h-[40px]' : 'py-1.5'
              } ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-slate-900 text-[#173B59] dark:text-sky-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {isEn ? tab.en : tab.fa}
            </button>
          ))}
        </div>

        {/* TAB 1: Selected Symbol Deep Explanation */}
        {activeTab === 'symbol' && explanation && activeToken && (
          <div className={`space-y-3 ${bodySizeClass}`} aria-live="polite">
            {/* Identity & Pronunciation Row */}
            <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-200/70 dark:border-slate-800">
              <div className="min-w-0 space-y-1">
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                  <PopupMathText text={isEn ? explanation.titleEn : explanation.titleFa} />
                </h3>
                {(isBi || !isEn) && explanation.entry && (
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400" dir="ltr">
                    <PopupMathText text={explanation.titleEn} />
                  </div>
                )}
                {explanation.pronunciationFa && (
                  <div className="flex items-center gap-2 flex-wrap pt-0.5 text-xs text-slate-600 dark:text-slate-300">
                    <span>
                      <strong className="font-semibold text-slate-800 dark:text-slate-100">
                        {isEn ? 'Pronunciation:' : 'تلفظ:'}
                      </strong>{' '}
                      {isEn
                        ? explanation.pronunciationEn
                        : `${explanation.pronunciationFa} · ${explanation.pronunciationEn}`}
                    </span>
                    {explanation.speechText && (
                      <button
                        type="button"
                        onClick={handleSpeak}
                        aria-label={isEn ? 'Listen to pronunciation' : 'پخش تلفظ صوتی'}
                        className={`inline-flex items-center gap-1 px-2 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold transition-colors ${
                          isMobile ? 'min-h-[36px]' : 'py-0.5'
                        } ${
                          speaking
                            ? 'bg-sky-100 dark:bg-sky-900/50 text-[#0066D6] dark:text-sky-300'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Listen' : 'شنیدن'}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/90 text-[#0066D6] dark:text-sky-300 text-xl font-bold shrink-0">
                <StaticKatex tex={activeToken.tex} />
              </div>
            </div>

            {/* Case Distinction Note (Greek Letters) */}
            {explanation.entry?.case_note_fa && (
              <div className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 rounded-xl px-3 py-2 border border-slate-200/70 dark:border-slate-700/60">
                <PopupMathText
                  text={isEn ? explanation.entry.case_note_en : explanation.entry.case_note_fa}
                />
              </div>
            )}

            {/* Structural Breakdown (Subscript / Superscript / Accent / Construct) */}
            {(explanation.structural.accentNoteFa ||
              explanation.structural.subscriptNoteFa ||
              explanation.structural.superscriptNoteFa ||
              explanation.structural.constructNoteFa) && (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 px-3 py-2 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                <div className="font-bold text-[#173B59] dark:text-sky-300 text-[11.5px]">
                  {isEn ? 'Structural Breakdown' : 'ساختار ریاضی این نماد'}
                </div>
                {explanation.structural.accentNoteFa && (
                  <p>
                    •{' '}
                    <PopupMathText
                      text={
                        isEn
                          ? explanation.structural.accentNoteEn
                          : explanation.structural.accentNoteFa
                      }
                    />
                  </p>
                )}
                {explanation.structural.subscriptNoteFa && (
                  <p>
                    •{' '}
                    <PopupMathText
                      text={
                        isEn
                          ? explanation.structural.subscriptNoteEn
                          : explanation.structural.subscriptNoteFa
                      }
                    />
                  </p>
                )}
                {explanation.structural.superscriptNoteFa && (
                  <p>
                    •{' '}
                    <PopupMathText
                      text={
                        isEn
                          ? explanation.structural.superscriptNoteEn
                          : explanation.structural.superscriptNoteFa
                      }
                    />
                  </p>
                )}
                {explanation.structural.constructNoteFa && (
                  <p>
                    •{' '}
                    <PopupMathText
                      text={
                        isEn
                          ? explanation.structural.constructNoteEn
                          : explanation.structural.constructNoteFa
                      }
                    />
                  </p>
                )}
              </div>
            )}

            {/* Verified Explanation OR Honest Unverified Fallback (Zero Hallucination) */}
            {explanation.primaryContext && explanation.entry ? (
              <div className="space-y-2.5">
                <div>
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-0.5">
                    {isEn ? 'Engineering & Mathematical Meaning' : 'معنای علمی و مهندسی در این زمینه'}
                  </div>
                  <p className="leading-relaxed text-slate-800 dark:text-slate-100 font-medium">
                    <PopupMathText
                      text={
                        isEn
                          ? explanation.primaryContext.engineering_meaning_en
                          : explanation.primaryContext.engineering_meaning_fa
                      }
                    />
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
                    <PopupMathText
                      text={
                        isEn
                          ? explanation.primaryContext.mathematical_meaning_en
                          : explanation.primaryContext.mathematical_meaning_fa
                      }
                    />
                  </p>
                </div>

                <div>
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-0.5">
                    {isEn ? 'Physical Interpretation' : 'تفسیر فیزیکی'}
                  </div>
                  <p className="leading-relaxed text-slate-700 dark:text-slate-300">
                    <PopupMathText
                      text={
                        isEn
                          ? explanation.primaryContext.physical_interpretation_en
                          : explanation.primaryContext.physical_interpretation_fa
                      }
                    />
                  </p>
                </div>

                {/* Units & Dimensions (Clean unboxed typography, zero static pills) */}
                {(explanation.primaryContext.units || explanation.primaryContext.dimensions) && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 border-y border-slate-200/70 dark:border-slate-800 text-xs">
                    {explanation.primaryContext.units && (
                      <span>
                        <strong className="text-slate-500 dark:text-slate-400">
                          {isEn ? 'SI Unit:' : 'واحد SI:'}
                        </strong>{' '}
                        <span className="font-bold text-slate-900 dark:text-white" dir="ltr">
                          {explanation.primaryContext.units}
                        </span>
                      </span>
                    )}
                    {explanation.primaryContext.units && explanation.primaryContext.dimensions && (
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                    )}
                    {explanation.primaryContext.dimensions && (
                      <span>
                        <strong className="text-slate-500 dark:text-slate-400">
                          {isEn ? 'Dimension:' : 'بُعد فیزیکی:'}
                        </strong>{' '}
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200" dir="ltr">
                          {explanation.primaryContext.dimensions}
                        </span>
                      </span>
                    )}
                  </div>
                )}

                <div>
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-0.5">
                    {isEn ? 'Role in Equation & Example' : 'نقش در معادله و مثال عددی'}
                  </div>
                  <p className="leading-relaxed text-slate-700 dark:text-slate-300">
                    <PopupMathText
                      text={
                        isEn
                          ? explanation.primaryContext.role_in_equation_en
                          : explanation.primaryContext.role_in_equation_fa
                      }
                    />
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-400 text-xs">
                    {isEn ? 'Example: ' : 'مثال: '}
                    <PopupMathText
                      text={
                        isEn
                          ? explanation.primaryContext.example_en
                          : explanation.primaryContext.example_fa
                      }
                    />
                  </p>
                </div>

                {/* Common Mistake Callout */}
                <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 px-3 py-2 text-xs text-amber-950 dark:text-amber-200">
                  <div className="font-bold flex items-center gap-1.5 mb-0.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>{isEn ? 'Common Mistake to Avoid' : 'اشتباه رایج دانشجویی'}</span>
                  </div>
                  <p className="leading-relaxed">
                    <PopupMathText
                      text={
                        isEn
                          ? explanation.primaryContext.common_mistakes_en
                          : explanation.primaryContext.common_mistakes_fa
                      }
                    />
                  </p>
                </div>

                {/* Alternative Meanings in Other Civil Disciplines */}
                {explanation.alternativeContexts.length > 0 && (
                  <div className="pt-1 space-y-1.5">
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      {isEn ? 'Meanings in Other Engineering Fields' : 'معانی دیگر این نماد در سایر دروس عمران'}
                    </div>
                    {explanation.alternativeContexts.map((alt, i) => (
                      <div
                        key={`${alt.domain}-${i}`}
                        className="text-xs text-slate-600 dark:text-slate-300 border-s-2 border-slate-300 dark:border-slate-700 ps-2.5"
                      >
                        <span className="font-bold text-slate-800 dark:text-slate-100">
                          {isEn ? alt.domainLabelEn : alt.domainLabelFa}:
                        </span>{' '}
                        <PopupMathText
                          text={isEn ? alt.engineering_meaning_en : alt.engineering_meaning_fa}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Source References */}
                <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between gap-2 flex-wrap">
                  <span>
                    {isEn ? 'Sources:' : 'منابع علمی:'}{' '}
                    {explanation.entry.source_references.join(' · ')}
                  </span>
                </div>
              </div>
            ) : (
              <div
                data-testid="ifi-unverified-notice"
                className="rounded-xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3.5 py-3 space-y-1.5 text-xs text-amber-950 dark:text-amber-100"
              >
                <div className="font-bold flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>
                    {isEn
                      ? 'The meaning of this symbol has not yet been verified for this context.'
                      : 'معنی این نماد در این زمینه هنوز تأیید نشده است.'}
                  </span>
                </div>
                <p className="leading-relaxed text-amber-900/90 dark:text-amber-200/90">
                  {isEn
                    ? 'To protect academic accuracy, no definition, unit, or pronunciation is guessed. Please refer to the surrounding lesson prose for its local definition.'
                    : 'برای حفظ دقت علمی دانشگاهی، از تولید تعریف یا واحد حدسی خودداری شده است. لطفاً تعریف محلی این نماد را در متن همین بخش از درس مشاهده کنید.'}
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: All Variables in Formula */}
        {activeTab === 'all' && (
          <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
            {allExplanations.map((item, idx) => (
              <button
                key={item.token.id}
                type="button"
                onClick={() => {
                  setSelectedIndex(idx);
                  setActiveTab('symbol');
                }}
                className={`w-full flex items-center justify-between gap-3 py-2.5 px-1.5 text-start hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-lg transition-colors ${
                  isMobile ? 'min-h-[48px]' : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    <PopupMathText text={isEn ? item.titleEn : item.titleFa} />
                  </div>
                  <div className="text-[11.5px] text-slate-600 dark:text-slate-400 truncate mt-0.5">
                    {item.primaryContext ? (
                      <PopupMathText
                        text={
                          isEn
                            ? item.primaryContext.engineering_meaning_en
                            : item.primaryContext.engineering_meaning_fa
                        }
                      />
                    ) : isEn ? (
                      'Unverified in this context'
                    ) : (
                      'در این زمینه تأیید نشده است'
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.primaryContext?.units && (
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400" dir="ltr">
                      {item.primaryContext.units}
                    </span>
                  )}
                  <span className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#0066D6] dark:text-sky-300 font-semibold text-sm min-w-[36px] text-center">
                    <StaticKatex tex={item.token.tex} />
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* TAB 3: Automatic Dimensional Consistency Analysis */}
        {activeTab === 'dimensions' && (
          <div className={`space-y-3 ${bodySizeClass}`} data-testid="ifi-dimensions-panel">
            {/* Status summary banner */}
            <div
              className={`rounded-xl border px-3.5 py-2.5 space-y-1 text-xs ${
                dimensionalReport.status === 'consistent'
                  ? 'border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/75 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100'
                  : dimensionalReport.status === 'mismatch'
                    ? 'border-rose-200 dark:border-rose-800/80 bg-rose-50/75 dark:bg-rose-950/35 text-rose-950 dark:text-rose-100'
                    : dimensionalReport.status === 'expression_only'
                      ? 'border-sky-200 dark:border-sky-800/80 bg-sky-50/75 dark:bg-sky-950/35 text-sky-950 dark:text-sky-100'
                      : 'border-amber-200 dark:border-amber-800/80 bg-amber-50/75 dark:bg-amber-950/35 text-amber-950 dark:text-amber-100'
              }`}
            >
              <div className="font-bold flex items-center gap-1.5">
                {dimensionalReport.status === 'consistent' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : dimensionalReport.status === 'mismatch' ? (
                  <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                ) : (
                  <Ruler className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                )}
                <span>
                  {dimensionalReport.status === 'consistent'
                    ? isEn
                      ? 'Dimensionally Consistent (Homogeneous)'
                      : 'همگن و سازگار ابعادی (SI)'
                    : dimensionalReport.status === 'mismatch'
                      ? isEn
                        ? 'Dimensional Mismatch / Empirical Constants'
                        : 'ناسازگاری ابعادی یا ضریب تجربی واحددار'
                      : dimensionalReport.status === 'expression_only'
                        ? isEn
                          ? 'Expression Dimensional Profile'
                          : 'بُعد فیزیکی عبارت'
                        : isEn
                          ? 'Incomplete — Unverified Symbols Present'
                          : 'تحلیل ناتمام (نماد بدون بُعد تأییدشده)'}
                </span>
              </div>
              <p className="leading-relaxed">
                <PopupMathText text={isEn ? dimensionalReport.summaryEn : dimensionalReport.summaryFa} />
              </p>
              {dimensionalReport.noteFa && (
                <p className="text-[11px] opacity-85 pt-0.5">
                  <PopupMathText text={isEn ? dimensionalReport.noteEn : dimensionalReport.noteFa} />
                </p>
              )}
            </div>

            {/* LHS vs RHS Dimension Comparison */}
            {dimensionalReport.hasEquation && (
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-900/50 p-2.5 space-y-1">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {isEn ? 'Left-Hand Side (LHS)' : 'بُعد سمت چپ (LHS)'}
                  </div>
                  <div className="font-mono font-extrabold text-sm text-slate-900 dark:text-white tabular-nums" dir="ltr">
                    [{dimensionalReport.lhsFormatted}]
                  </div>
                  {dimensionalReport.lhsQuantityFa && (
                    <div className="text-[11px] text-slate-600 dark:text-slate-300">
                      <PopupMathText
                        text={isEn ? dimensionalReport.lhsQuantityEn : dimensionalReport.lhsQuantityFa}
                      />
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-900/50 p-2.5 space-y-1">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {isEn ? 'Right-Hand Side (RHS)' : 'بُعد سمت راست (RHS)'}
                  </div>
                  <div className="font-mono font-extrabold text-sm text-slate-900 dark:text-white tabular-nums" dir="ltr">
                    [{dimensionalReport.rhsFormatted}]
                  </div>
                  {dimensionalReport.rhsQuantityFa && (
                    <div className="text-[11px] text-slate-600 dark:text-slate-300">
                      <PopupMathText
                        text={isEn ? dimensionalReport.rhsQuantityEn : dimensionalReport.rhsQuantityFa}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Additive Term-by-Term Homogeneity Breakdown */}
            {dimensionalReport.terms.length > 1 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {isEn ? 'Term-by-Term Dimensional Breakdown' : 'بررسی همگنی تک‌تک جملات معادله'}
                </div>
                <div className="divide-y divide-slate-200/70 dark:divide-slate-800 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900/40 overflow-hidden">
                  {dimensionalReport.terms.map((term, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10.5px] font-mono text-slate-400 uppercase shrink-0">
                          {term.side === 'lhs' ? 'LHS' : term.side === 'rhs' ? 'RHS' : 'TERM'}
                        </span>
                        <span className="truncate">
                          <StaticKatex tex={term.tex} />
                        </span>
                      </div>
                      <span className="font-mono font-bold text-[#173B59] dark:text-sky-300 shrink-0 tabular-nums" dir="ltr">
                        [{term.formattedDimension}]
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Symbol Base Dimension Reference Table */}
            {dimensionalReport.symbols.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {isEn ? 'SI Dimensions of Participating Symbols' : 'جدول ابعاد پایه SI نمادهای معادله'}
                </div>
                <div className="divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
                  {dimensionalReport.symbols.map((sym, idx) => (
                    <div key={`${sym.canonicalKey}-${idx}`} className="flex items-center justify-between gap-2 py-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#0066D6] dark:text-sky-300 font-semibold min-w-[30px] text-center shrink-0">
                          <StaticKatex tex={sym.tex} />
                        </span>
                        <span className="truncate text-slate-700 dark:text-slate-200">
                          <PopupMathText text={isEn ? sym.nameEn : sym.nameFa} />
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 text-[11px]" dir="ltr">
                        {sym.units && <span className="text-slate-500 dark:text-slate-400">{sym.units}</span>}
                        <span
                          className={`font-mono font-bold tabular-nums ${
                            sym.verified
                              ? 'text-slate-900 dark:text-white'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          [{sym.formattedDimension}]
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Quick Value Plug-in Calculator */}
        {activeTab === 'calc' && (
          <div className={`space-y-3 ${bodySizeClass}`} data-testid="ifi-calc-panel">
            {quickCalcLoading ? (
              <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/40 px-3.5 py-4 text-xs text-slate-600 dark:text-slate-300">
                {isEn ? 'Loading interactive formula calculator…' : 'در حال بارگذاری ماشین‌حساب سریع فرمول…'}
              </div>
            ) : quickCalc && calcResult ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#173B59] dark:text-sky-300 min-w-0">
                    <Calculator className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      <PopupMathText text={isEn ? quickCalc.titleEn : quickCalc.titleFa} />
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const reset: Record<string, string> = {};
                      for (const f of quickCalc.inputs) reset[f.key] = String(f.defaultValue);
                      setCalcInputs(reset);
                    }}
                    className={`inline-flex items-center gap-1 px-2 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 ${
                      isMobile ? 'min-h-[36px]' : 'py-1'
                    }`}
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{isEn ? 'Reset' : 'بازنشانی'}</span>
                  </button>
                </div>

                {/* Computed Output Readout (placed above inputs for instant live visibility) */}
                <div
                  data-testid="ifi-calc-output"
                  className={`rounded-xl border px-3.5 py-2.5 space-y-1 ${
                    calcResult.valid
                      ? 'border-sky-200/90 dark:border-sky-800/80 bg-sky-50/75 dark:bg-sky-950/35'
                      : 'border-amber-200 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      <PopupMathText text={isEn ? calcResult.outputLabelEn : calcResult.outputLabelFa} />
                    </div>
                    <div className="flex items-baseline gap-1.5" dir="ltr">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        <StaticKatex tex={calcResult.outputSymbolTex} /> =
                      </span>
                      <span className="font-mono text-lg font-extrabold text-[#173B59] dark:text-sky-300 tabular-nums">
                        {calcResult.formattedValue}
                      </span>
                      {calcResult.unit && (
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          {calcResult.unit}
                        </span>
                      )}
                    </div>
                  </div>
                  {calcResult.valid && calcResult.interpretationFa && (
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300 pt-0.5">
                      <PopupMathText
                        text={isEn ? calcResult.interpretationEn : calcResult.interpretationFa}
                      />
                    </p>
                  )}
                  {!calcResult.valid && calcResult.errorFa && (
                    <p className="text-xs font-medium text-amber-900 dark:text-amber-200 flex items-center gap-1.5 pt-0.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        <PopupMathText text={isEn ? calcResult.errorEn : calcResult.errorFa} />
                      </span>
                    </p>
                  )}
                </div>

                {/* Live Inputs Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {quickCalc.inputs.map((field) => (
                    <label
                      key={field.key}
                      className="block rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-900/50 px-2.5 py-2 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                          <PopupMathText text={isEn ? field.labelEn : field.labelFa} />
                        </span>
                        <span className="text-[#0066D6] dark:text-sky-300 font-semibold shrink-0">
                          <StaticKatex tex={field.symbolTex} />
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5" dir="ltr">
                        <input
                          type="number"
                          inputMode="decimal"
                          step={field.step ?? 'any'}
                          min={field.min}
                          max={field.max}
                          data-testid={`ifi-calc-input-${field.key}`}
                          value={calcInputs[field.key] ?? ''}
                          onChange={(e) =>
                            setCalcInputs((prev) => ({ ...prev, [field.key]: e.target.value }))
                          }
                          className={`w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 px-2.5 font-mono text-xs font-bold text-slate-900 dark:text-white tabular-nums focus:outline-none focus:border-[#0066D6] dark:focus:border-sky-400 ${
                            isMobile ? 'min-h-[40px]' : 'h-8'
                          }`}
                        />
                        {field.unit && (
                          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0 min-w-[34px] text-end">
                            {field.unit}
                          </span>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/40 px-3.5 py-4 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                <div className="font-bold text-slate-800 dark:text-slate-100">
                  {isEn
                    ? 'Symbolic / Differential Expression'
                    : 'معادله نمادین یا دیفرانسیلی–انتگرالی'}
                </div>
                <p className="leading-relaxed">
                  {isEn
                    ? 'This formula contains integral, matrix, or purely symbolic operators rather than a closed-form scalar LHS = RHS relation. Inspect individual symbols or the Dimensional Analysis tab instead.'
                    : 'این فرمول شامل عملگرهای انتگرالی، ماتریسی یا صرفاً نمادین است و شکل عددی اسکالر بسته ندارد. می‌توانید از تب‌های «نماد» و «تحلیل ابعادی» برای بررسی کامل آن استفاده کنید.'}
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: Visually Similar / Confusable Symbols Comparison */}
        {activeTab === 'similar' && (
          <div className="space-y-2.5">
            {explanation?.entry && explanation.entry.similar_symbols.length > 0 ? (
              explanation.entry.similar_symbols.map((sim, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/40 p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                      <Scale className="w-3.5 h-3.5 text-[#173B59] dark:text-sky-400 shrink-0" />
                      <span>
                        <PopupMathText text={isEn ? sim.nameEn : sim.nameFa} />
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm" dir="ltr">
                      {activeToken && (
                        <span className="px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-900/50 text-[#0066D6] dark:text-sky-300 font-semibold">
                          <StaticKatex tex={activeToken.tex} />
                        </span>
                      )}
                      <span className="text-slate-400 text-xs">vs</span>
                      <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 font-semibold">
                        <StaticKatex tex={sim.tex} />
                      </span>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    <PopupMathText text={isEn ? sim.diffEn : sim.diffFa} />
                  </p>
                </div>
              ))
            ) : (
              <div className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
                {isEn
                  ? 'No high-confusion look-alike symbols are registered for this symbol.'
                  : 'برای این نماد، جفت مشابه پرتکرارِ اشتباه‌برانگیزی ثبت نشده است.'}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Subtle keyboard navigation footer on desktop */}
      {!isMobile && (
        <div className="px-4 py-1.5 border-t border-slate-200/70 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between gap-2 shrink-0">
          <span>
            {isEn ? '← / → switch symbols · Esc close' : 'کلیدهای ← و → تعویض نماد · Esc بستن'}
          </span>
          <span>{isEn ? 'Click any symbol to highlight' : 'با انتخاب هر نماد، کل معادله هایلایت می‌شود'}</span>
        </div>
      )}
    </div>
  );

  if (isMobile) {
    return (
      <div
        className="fixed inset-0 z-[1060] flex flex-col justify-end bg-slate-950/45 backdrop-blur-[2px]"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {content}
      </div>
    );
  }

  return content;
};

export default FormulaExplorerOverlay;
