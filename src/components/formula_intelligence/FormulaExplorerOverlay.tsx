import React, { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Type,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  Layers,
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
import type { resolveQuickCalculators as ResolveQuickCalculatorFn } from '../../lib/formula_intelligence/quick_calculator';
import { StaticKatex, PopupMathText } from './FormulaMarkup';
import { UnitConverter } from './UnitConverter';
import { NumericalTools } from './NumericalTools';
import { FormulaValues } from './FormulaValues';
import { FormulaCanvas, ExplorerTabs, SymbolBar, type ExplorerTab } from './ExplorerNavigation';
import './formula-explorer.css';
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
        cachedQuickCalcResolver = m.resolveQuickCalculators;
        return m.resolveQuickCalculators;
      })
      .catch((err) => {
        quickCalcModulePromise = null;
        throw err;
      });
  }
  return quickCalcModulePromise;
}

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
          {isEn
            ? 'Inspect all symbols and physical meanings.'
            : 'بررسی تحلیلی تمام نمادها و مفاهیم فیزیکی معادله.'}
        </p>
      )}

      <div className="mt-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          {parsed.uniqueSymbols.length} {isEn ? 'symbols detected' : 'نماد شناسایی شد'}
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

interface FormulaExplorerOverlayProps {
  session: ExplorerSessionState;
  onClose: () => void;
}

const FormulaExplorerOverlay: React.FC<FormulaExplorerOverlayProps> = ({ session, onClose }) => {
  const panelRef = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [activeTab, setActiveTab] = useState<ExplorerTab>('symbol');
  const [fontScale, setFontScale] = useState<'sm' | 'md' | 'lg'>('md');
  const [overviewOpen, setOverviewOpen] = useState<boolean>(false);
  const [speaking, setSpeaking] = useState<boolean>(false);
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(
    () => typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );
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
  const [loadAttempt, retry] = useState(0);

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
  }, [activeTab, quickCalcResolver, loadAttempt]);

  const options = useMemo(
    () =>
      activeTab === 'calc' && quickCalcResolver
        ? quickCalcResolver(parsed, detectedDomain, session.contextInput)
        : [],
    [activeTab, quickCalcResolver, parsed, detectedDomain, session.contextInput]
  );

  const [calcIndex, setCalcIndex] = useState(0);
  const quickCalc = options[calcIndex];
  const [calcInputs, setCalcInputs] = useState<Record<number, Record<string, string>>>({});
  useEffect(() => {
    setCalcIndex(0);
    setCalcInputs({});
  }, [session.tex]);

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
    setIsDarkTheme(
      document.documentElement.classList.contains('dark') ||
        document.documentElement.dataset.readerTheme === 'dark'
    );
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // The native modal isolates focus and pointer input, including in the reader.
  useLayoutEffect(() => {
    const panel = panelRef.current!;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.showModal();
    panel.focus({ preventScroll: true });
    return () => {
      panel.close();
      document.body.style.overflow = previous;
    };
  }, []);
  useLayoutEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [selectedIndex, activeTab, session.tex]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }
      if (
        e.target instanceof Element &&
        e.target.closest('input, textarea, [role=tab], select, [contenteditable=true]')
      )
        return;
      if (e.altKey || e.ctrlKey || e.metaKey || parsed.uniqueSymbols.length < 2) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        const n = parsed.uniqueSymbols.length;
        setSelectedIndex((i) => (i + (e.key === 'ArrowRight' ? 1 : -1) + n) % n);
        setActiveTab('symbol');
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose, parsed]);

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
  const bodySizeClass = 'ifi-reading';

  const handleSpeak = () => {
    if (!explanation?.speechText) return;
    const ok = speakSymbolPronunciation(explanation.speechText);
    if (ok) {
      setSpeaking(true);
      setTimeout(() => setSpeaking(false), 1100);
    }
  };

  const statusMeta = explanation
    ? explanation.verificationStatus === 'verified'
      ? {
          icon: CheckCircle2,
          color: 'text-emerald-700 dark:text-emerald-400',
          label: isEn ? 'Verified' : 'تعریف ثبت‌شده',
        }
      : explanation.verificationStatus === 'context_dependent'
        ? {
            icon: Layers,
            color: 'text-sky-700 dark:text-sky-400',
            label: isEn ? 'Context-dependent' : 'وابسته به درس',
          }
        : {
            icon: AlertTriangle,
            color: 'text-amber-700 dark:text-amber-400',
            label: isEn ? 'Unverified' : 'تأییدنشده در این زمینه',
          }
    : null;

  return (
    <dialog
      ref={panelRef}
      data-testid={isMobile ? 'ifi-explorer-sheet' : 'ifi-explorer-dialog'}
      aria-modal="true"
      aria-label={isEn ? 'Interactive Formula Explorer' : 'کاشف هوشمند فرمول'}
      dir={isEn ? 'ltr' : 'rtl'}
      className="ifi-surface ifi-modal"
      data-size={fontScale}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.currentTarget === e.target) onClose();
      }}
    >
      <div className="ifi-inner">
        <div className="ifi-heading">
          <div className="ifi-mark">
            <Sparkles size={20} />
          </div>
          <div className="min-w-0 flex-1">
            <h2>{isEn ? 'Formula Intelligence' : 'کاشف هوشمند فرمول'}</h2>
            <div className="ifi-meta truncate">
              {isEn ? explanation?.detectedDomainLabelEn : explanation?.detectedDomainLabelFa}
            </div>
          </div>
          <button
            type="button"
            className="ifi-tool"
            title={isEn ? 'Change text size' : 'تغییر اندازهٔ متن'}
            aria-label={
              (isEn ? 'Change text size' : 'تغییر اندازهٔ متن') +
              ' ' +
              (fontScale === 'lg' ? '125%' : fontScale === 'sm' ? '90%' : '100%')
            }
            onClick={() => setFontScale((v) => (v === 'md' ? 'lg' : v === 'lg' ? 'sm' : 'md'))}
          >
            <Type size={fontScale === 'lg' ? 23 : fontScale === 'sm' ? 15 : 19} />
          </button>
          <button
            type="button"
            className="ifi-tool"
            onClick={onClose}
            data-testid="ifi-close-btn"
            aria-label={isEn ? 'Close explorer' : 'بستن کاشف'}
          >
            <X size={21} />
          </button>
        </div>
        <FormulaCanvas source={parsed.rawTex} highlight={highlightedTex} en={isEn} />
        <ExplorerTabs active={activeTab} en={isEn} select={setActiveTab} />
        <div
          ref={bodyRef}
          className="ifi-body"
          id="ifi-panel"
          role="tabpanel"
          aria-labelledby={'ifi-tab-' + activeTab}
          tabIndex={0}
        >
          {(activeTab === 'symbol' || activeTab === 'similar') && (
            <SymbolBar
              symbols={parsed.uniqueSymbols}
              selected={selectedIndex}
              en={isEn}
              select={setSelectedIndex}
            />
          )}
          {!activeToken && ['symbol', 'all', 'similar'].includes(activeTab) && (
            <p className="ifi-hint">
              {isEn
                ? 'There are no individual symbols to explain in this expression. You can still copy the LaTeX.'
                : 'در این عبارت نماد مستقلی برای توضیح پیدا نشد. می‌توانی کد لاتک را از کنار فرمول کپی کنی.'}
            </p>
          )}
          {/* TAB 1: Selected Symbol Deep Explanation */}
          {activeTab === 'symbol' && explanation && activeToken && (
            <div className={`space-y-3 ${bodySizeClass}`} aria-live="polite">
              <div className="flex items-center justify-between flex-wrap gap-1 ifi-meta">
                <span>
                  {isEn ? 'Symbol' : 'نماد'} {selectedIndex + 1} {isEn ? 'of' : 'از'}{' '}
                  {parsed.uniqueSymbols.length}
                  {activeToken.totalOccurrences > 1 &&
                    ' · ' + activeToken.totalOccurrences + (isEn ? ' occurrences' : ' تکرار')}
                </span>
                {statusMeta && (
                  <span className={'flex items-center gap-1 ' + statusMeta.color}>
                    <statusMeta.icon size={14} />
                    {statusMeta.label}
                  </span>
                )}
              </div>
              {/* Identity & Pronunciation Row */}
              <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-200/70 dark:border-slate-800">
                <div className="min-w-0 space-y-1">
                  <h3 className="ifi-title font-extrabold text-slate-900 dark:text-white leading-snug">
                    <PopupMathText text={isEn ? explanation.titleEn : explanation.titleFa} />
                  </h3>
                  {(isBi || !isEn) && (explanation.entry || explanation.reference) && (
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

              {/* Verified Explanation OR Honest Unverified Fallback (Zero Hallucination) */}
              {explanation.reference && explanation.primaryContext ? (
                <div className="space-y-3" data-testid="ifi-reference">
                  <p>
                    {isEn
                      ? explanation.primaryContext.engineering_meaning_en
                      : explanation.primaryContext.engineering_meaning_fa}
                  </p>
                  {explanation.primaryContext.units && (
                    <div className="ifi-unit-summary">
                      <span>
                        {isEn ? 'Unit' : 'واحد'}{' '}
                        <bdi dir="ltr">
                          {explanation.primaryContext.units === '1'
                            ? isEn
                              ? 'Dimensionless'
                              : 'بی‌بعد'
                            : explanation.primaryContext.units}
                        </bdi>
                      </span>
                      <span>
                        {isEn ? 'Dimension' : 'بُعد فیزیکی'}{' '}
                        <bdi dir="ltr">{explanation.primaryContext.dimensions}</bdi>
                      </span>
                    </div>
                  )}
                  <UnitConverter item={explanation} tex={parsed.rawTex} en={isEn} />
                </div>
              ) : explanation.primaryContext && explanation.entry ? (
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

                  <UnitConverter item={explanation} tex={parsed.rawTex} en={isEn} />
                  {/* Units & Dimensions (Clean unboxed typography, zero static pills) */}
                  {(explanation.primaryContext.units || explanation.primaryContext.dimensions) && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 border-y border-slate-200/70 dark:border-slate-800 text-xs">
                      {explanation.primaryContext.units && (
                        <span>
                          <strong className="text-slate-500 dark:text-slate-400">
                            {isEn ? 'Unit' : 'واحد'}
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
                          <span
                            className="font-mono font-semibold text-slate-800 dark:text-slate-200"
                            dir="ltr"
                          >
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
                          isEn ? explanation.primaryContext.example_en : explanation.primaryContext.example_fa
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
                        {isEn
                          ? 'Meanings in Other Engineering Fields'
                          : 'معانی دیگر این نماد در سایر دروس عمران'}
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
                      {isEn ? 'Sources:' : 'منابع علمی:'} {explanation.entry.source_references.join(' · ')}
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

          {activeTab === 'symbol' && explanation && activeToken && (
            <>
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
                          isEn ? explanation.structural.accentNoteEn : explanation.structural.accentNoteFa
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
            </>
          )}
          {/* Collapsible Canonical Formula Overview */}
          {formulaOverview && activeTab === 'symbol' && (
            <div className="rounded-xl border border-sky-200/80 dark:border-sky-800/70 bg-sky-50/70 dark:bg-sky-950/30">
              <button
                type="button"
                aria-expanded={overviewOpen}
                onClick={() => setOverviewOpen((v) => !v)}
                className={`w-full flex items-center justify-between gap-2 px-3 ${
                  isMobile ? 'min-h-[44px]' : 'py-2'
                } text-start`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <BookOpen className="w-3.5 h-3.5 text-[#173B59] dark:text-sky-400 shrink-0" />
                  <span className="text-xs font-bold text-[#173B59] dark:text-sky-300 truncate">
                    {isEn ? 'Related topic · ' : 'موضوع مرتبط · '}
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
                    panelRef.current?.focus({ preventScroll: true });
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
              {(session.tex.match(/=/g)?.length ?? 0) > 1 && (
                <p className="ifi-hint">
                  {isEn
                    ? 'The check covers the first equation only.'
                    : 'بررسی ابعاد فقط برای رابطهٔ اول انجام شده است.'}
                </p>
              )}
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
                          ? 'Possible dimensional mismatch'
                          : 'اختلاف احتمالی در ابعاد'
                        : dimensionalReport.status === 'expression_only'
                          ? isEn
                            ? 'Expression Dimensional Profile'
                            : 'بُعد فیزیکی عبارت'
                          : isEn
                            ? 'More information needed'
                            : 'برای بررسی ابعاد، اطلاعات بیشتری لازم است'}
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
              {dimensionalReport.hasEquation && dimensionalReport.status !== 'incomplete' && (
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-900/50 p-2.5 space-y-1">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {isEn ? 'Left-Hand Side (LHS)' : 'بُعد سمت چپ (LHS)'}
                    </div>
                    <div
                      className="font-mono font-extrabold text-sm text-slate-900 dark:text-white tabular-nums"
                      dir="ltr"
                    >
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
                    <div
                      className="font-mono font-extrabold text-sm text-slate-900 dark:text-white tabular-nums"
                      dir="ltr"
                    >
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
                        <span
                          className="font-mono font-bold text-[#173B59] dark:text-sky-300 shrink-0 tabular-nums"
                          dir="ltr"
                        >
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
                      <div
                        key={`${sym.canonicalKey}-${idx}`}
                        className="flex items-center justify-between gap-2 py-1.5"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#0066D6] dark:text-sky-300 font-semibold min-w-[30px] text-center shrink-0">
                            <StaticKatex tex={sym.tex} />
                          </span>
                          <span className="truncate text-slate-700 dark:text-slate-200">
                            <PopupMathText text={isEn ? sym.nameEn : sym.nameFa} />
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 text-[11px]" dir="ltr">
                          {sym.units && (
                            <span className="text-slate-500 dark:text-slate-400">{sym.units}</span>
                          )}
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

          {activeTab === 'calc' && (
            <div data-testid="ifi-calc-panel">
              {quickCalcLoading ? (
                <p role="status">{isEn ? 'Loading calculator…' : 'در حال آماده‌سازی محاسبه…'}</p>
              ) : !quickCalcResolver ? (
                <button type="button" onClick={() => retry((i) => i + 1)} className="ifi-tool px-3">
                  {isEn ? 'Retry loading calculator' : 'تلاش دوباره برای بارگیری ماشین‌حساب'}
                </button>
              ) : quickCalc ? (
                <div className="space-y-3">
                  {options.length > 1 && (
                    <div
                      role="group"
                      aria-label={isEn ? 'Choose equation' : 'انتخاب رابطه'}
                      className="ifi-strip"
                    >
                      <span className="ifi-hint shrink-0">{isEn ? 'Equation' : 'انتخاب رابطه'}</span>
                      {options.map((calc, i) => (
                        <button
                          type="button"
                          key={i}
                          aria-pressed={i === calcIndex}
                          onClick={() => setCalcIndex(i)}
                          data-testid={'ifi-equation-' + i}
                        >
                          <StaticKatex tex={calc.equationTex.split('=')[0]} />
                        </button>
                      ))}
                    </div>
                  )}
                  <FormulaValues
                    key={calcIndex}
                    calc={quickCalc}
                    faculty={session.contextInput.facultyId}
                    dimensions={dimensionalReport}
                    en={isEn}
                    values={calcInputs[calcIndex] ?? {}}
                    setValues={(values) =>
                      setCalcInputs((previous) => ({ ...previous, [calcIndex]: values }))
                    }
                  />
                </div>
              ) : (
                <div className="space-y-3">
                  <h3 className="font-bold">
                    {isEn ? 'No direct numerical solution' : 'جایگذاری مستقیم ممکن نیست'}
                  </h3>
                  <p>
                    {parsed.features.hasIntegral ||
                    parsed.features.hasMatrix ||
                    parsed.features.hasDerivative ||
                    parsed.features.hasSummation
                      ? isEn
                        ? 'This expression requires a model, bounds or a numerical method. The symbol list can help you identify the data you need.'
                        : 'این رابطه به مدل، حدود یا روش حل عددی نیاز دارد. در فهرست نمادها می‌توانی داده‌های موردنیاز را بررسی کنی.'
                      : isEn
                        ? 'Automatic substitution needs one explicit output. You can enter your data in the numerical tools below.'
                        : 'محاسبه به یک خروجی مشخص و عملگرهای پشتیبانی‌شده نیاز دارد. می‌توانی داده‌ها را در ابزار عددی پایین وارد کنی.'}
                  </p>
                  <button type="button" className="ifi-link" onClick={() => setActiveTab('all')}>
                    {isEn ? 'Explore symbols' : 'بررسی نمادها'}
                  </button>
                </div>
              )}
              <NumericalTools key={session.tex} tex={session.tex} en={isEn} autoOpen={!quickCalc} />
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

        {!isMobile && (
          <div className="ifi-foot">
            {isEn
              ? '← →  Switch symbols     ·     Esc  Close'
              : 'کلیدهای جهت برای تغییر نماد     ·     Esc برای بستن'}
          </div>
        )}
      </div>
    </dialog>
  );
};
export default FormulaExplorerOverlay;
