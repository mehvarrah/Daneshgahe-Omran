import { useLayoutEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  List,
  Ruler,
  Scale,
} from 'lucide-react';
import type { ParsedFormulaToken } from '../../lib/formula_intelligence/types';
import { StaticKatex } from './FormulaMarkup';

const tabs = [
  ['symbol', 'نماد', 'Symbol', BookOpen],
  ['all', 'فهرست', 'List', List],
  ['dimensions', 'ابعاد', 'Units', Ruler],
  ['calc', 'محاسبه', 'Calc', Calculator],
  ['similar', 'مشابه', 'Similar', Scale],
] as const;
export type ExplorerTab = (typeof tabs)[number][0];

export function ExplorerTabs({
  active,
  en,
  select,
}: {
  active: ExplorerTab;
  en: boolean;
  select: (tab: ExplorerTab) => void;
}) {
  return (
    <div role="tablist" aria-label={en ? 'Explore formula' : 'بررسی فرمول'} className="ifi-tabs">
      {tabs.map(([id, fa, label, Icon], index) => (
        <button
          type="button"
          key={id}
          role="tab"
          aria-selected={active === id}
          tabIndex={active === id ? 0 : -1}
          id={'ifi-tab-' + id}
          data-testid={'ifi-tab-' + id}
          aria-controls="ifi-panel"
          onClick={() => select(id)}
          onKeyDown={(e) => {
            let next = index;
            if (e.key === 'Home') next = 0;
            else if (e.key === 'End') next = tabs.length - 1;
            else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
              const forward = en ? 'ArrowRight' : 'ArrowLeft';
              next = (index + (e.key === forward ? 1 : -1) + tabs.length) % tabs.length;
            } else return;
            e.preventDefault();
            select(tabs[next][0]);
            (e.currentTarget.parentElement?.children[next] as HTMLElement)?.focus();
          }}
        >
          <Icon size={16} aria-hidden="true" />
          {en ? label : fa}
        </button>
      ))}
    </div>
  );
}

// Keep the selection visible after rotation, font resizing or line wrapping.
// scrollIntoView would also move the surrounding panel or lesson.
function followSelection(host: HTMLElement | null, selection: Element | null | undefined) {
  if (!host || !selection) return;
  const reveal = () => {
    const p = host.getBoundingClientRect();
    const r = selection.getBoundingClientRect();
    if (r.left < p.left || r.right > p.right) host.scrollLeft += (r.left + r.right - p.left - p.right) / 2;
    if (r.top < p.top || r.bottom > p.bottom) host.scrollTop += (r.top + r.bottom - p.top - p.bottom) / 2;
  };
  reveal();
  const observer = new ResizeObserver(reveal);
  observer.observe(host);
  observer.observe(selection);
  return () => observer.disconnect();
}

export function FormulaCanvas({ source, highlight, en }: { source: string; highlight: string; en: boolean }) {
  const [copy, setCopy] = useState<'ready' | 'copied' | 'manual'>('ready');
  const scroller = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const host = scroller.current;
    return followSelection(host, host?.querySelector('.underline, [style*="color"]'));
  }, [highlight, copy]);
  useLayoutEffect(() => {
    if (copy !== 'copied') return;
    const timer = setTimeout(() => setCopy('ready'), 1800);
    return () => clearTimeout(timer);
  }, [copy]);
  const label =
    copy === 'manual'
      ? en
        ? 'Back to formula'
        : 'بازگشت به فرمول'
      : copy === 'copied'
        ? en
          ? 'Copied'
          : 'کپی شد'
        : en
          ? 'Copy LaTeX'
          : 'کپی کد لاتک';
  return (
    <div className="ifi-formula">
      <div ref={scroller} tabIndex={0} dir="ltr" className="ifi-equation" aria-label={source}>
        {copy === 'manual' ? (
          <textarea
            aria-label="LaTeX"
            className="w-full font-mono text-base"
            readOnly
            autoFocus
            onFocus={(e) => e.currentTarget.select()}
            value={source}
          />
        ) : (
          <StaticKatex tex={highlight} fallback={source} displayMode />
        )}
      </div>
      <button
        type="button"
        className="ifi-tool"
        aria-label={label}
        title={label}
        onClick={async () => {
          if (copy === 'manual') {
            setCopy('ready');
            return;
          }
          try {
            await navigator.clipboard.writeText(source);
            setCopy('copied');
          } catch {
            setCopy('manual');
          }
        }}
      >
        {copy === 'ready' ? <Copy size={17} /> : <Check size={18} />}
      </button>
    </div>
  );
}

export function SymbolBar({
  symbols,
  selected,
  en,
  select,
}: {
  symbols: ParsedFormulaToken[];
  selected: number;
  en: boolean;
  select: (index: number) => void;
}) {
  const row = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const rail = row.current;
    return followSelection(rail, rail?.children[selected]);
  }, [selected, symbols]);
  if (!symbols.length) return null;
  return (
    <div className="ifi-selector" dir="ltr">
      {symbols.length > 1 && (
        <button
          className="ifi-tool"
          type="button"
          data-testid="ifi-prev-symbol"
          aria-label={en ? 'Previous symbol' : 'نماد قبلی'}
          onClick={() => select((selected + symbols.length - 1) % symbols.length)}
        >
          <ChevronLeft size={19} />
        </button>
      )}
      <div className="ifi-strip" ref={row} role="group" aria-label={en ? 'Select a symbol' : 'انتخاب نماد'}>
        {symbols.map((t, i) => (
          <button
            key={t.id}
            type="button"
            aria-label={t.tex}
            className="shrink-0"
            data-testid={'ifi-sym-btn-' + i}
            aria-pressed={i === selected}
            onClick={() => select(i)}
          >
            <StaticKatex tex={t.tex} />
          </button>
        ))}
      </div>
      {symbols.length > 1 && (
        <button
          className="ifi-tool"
          type="button"
          data-testid="ifi-next-symbol"
          aria-label={en ? 'Next symbol' : 'نماد بعدی'}
          onClick={() => select((selected + 1) % symbols.length)}
        >
          <ChevronRight size={19} />
        </button>
      )}
    </div>
  );
}
