import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import katex from 'katex';
import { BoundedCache } from '../../platform/math/math_cache';
import { observeOnceNearViewport } from '../../platform/webgl/viewport_observer';

import {
  SUB_MAP,
  SUPER_MAP,
  enhanceKatexPersianHtml,
  expressionToLatex,
  latexCache,
  sanitizeUnicodeInLatex,
  splitFormulaClauses,
} from '../../lib/math/katex_latex_engine';
import {
  needsBidiMathIsolation,
  splitBidiProtectedPlainText,
} from '../../lib/math/bidi_math_isolate';

export {
  enhanceKatexPersianHtml,
  expressionToLatex,
  sanitizeUnicodeInLatex,
  splitFormulaClauses,
};

const katexHtmlCache = new BoundedCache<string>(4000);
let katexCssRequested = false;

function ensureKatexCss(): void {
  if (!katexCssRequested && typeof window !== 'undefined') {
    katexCssRequested = true;
    void import('katex/dist/katex.min.css').catch(() => {
      katexCssRequested = false;
    });
  }
}

function getCachedKatexHtml(tex: string, displayMode: boolean): string | undefined {
  return katexHtmlCache.get(`${displayMode ? 'D' : 'I'}:${tex}`);
}

function renderKatexCached(tex: string, displayMode: boolean): string {
  const cleanTex = sanitizeUnicodeInLatex(tex);
  const key = `${displayMode ? 'D' : 'I'}:${cleanTex}`;
  const cached = katexHtmlCache.get(key);
  if (cached !== undefined) return cached;
  let html: string;
  try {
    html = katex.renderToString(cleanTex, {
      displayMode,
      output: 'html',
      throwOnError: true,
      strict: false,
      trust: false,
      maxSize: 500,
      maxExpand: 200,
    });
  } catch {
    // Graceful recovery: strip unbalanced \left / \right modifiers and retry
    const recovered = cleanTex.replace(/\\left(?![(\[|.\\{])/g, '').replace(/\\right(?![)\]|.\\}])/g, '');
    html = katex.renderToString(recovered, {
      displayMode,
      output: 'html',
      throwOnError: false,
      strict: false,
      trust: false,
      maxSize: 500,
      maxExpand: 200,
    });
  }
  const finalHtml = enhanceKatexPersianHtml(html);
  katexHtmlCache.set(key, finalHtml);
  return finalHtml;
}

const GREEK_WORD_MAP: Record<string, string> = {
  '\\sigma': 'sigma',
  '\\Sigma': 'Sigma',
  '\\tau': 'tau',
  '\\alpha': 'alpha',
  '\\beta': 'beta',
  '\\gamma': 'gamma',
  '\\Gamma': 'Gamma',
  '\\delta': 'delta',
  '\\Delta': 'Delta',
  '\\epsilon': 'epsilon',
  '\\varepsilon': 'epsilon',
  '\\theta': 'theta',
  '\\Theta': 'Theta',
  '\\phi': 'phi',
  '\\varphi': 'phi',
  '\\Phi': 'Phi',
  '\\rho': 'rho',
  '\\lambda': 'lambda',
  '\\Lambda': 'Lambda',
  '\\omega': 'omega',
  '\\Omega': 'Omega',
  '\\mu': 'mu',
  '\\nu': 'nu',
  '\\zeta': 'zeta',
  '\\eta': 'eta',
  '\\pi': 'pi',
  '\\cdot': '*',
  '\\times': 'x',
  '\\pm': '+/-',
  '\\leq': '<=',
  '\\geq': '>=',
  '\\neq': '!=',
  '\\approx': '~=',
  '\\infty': 'infinity',
  '\\quad': ' ',
  '\\qquad': ' ',
  '\\,': ' ',
};

function texToAccessibleLabel(tex: string): string {
  if (!tex) return 'Engineering formula';
  let plain = tex
    .replace(/\$/g, '')
    .replace(/\\d?frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, '$1 / $2')
    .replace(/\\t?frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, '$1 / $2')
    .replace(/\\sqrt\s*\{([^{}]+)\}/g, 'sqrt($1)')
    .replace(/\\(?:text|mathrm|mathbf|mathit|operatorname|boldsymbol)\s*\{([^{}]*)\}/g, '$1')
    .replace(/\\(?:left|right|bigl|bigr|Bigl|Bigr)/g, '');
  for (const [cmd, rep] of Object.entries(GREEK_WORD_MAP)) {
    plain = plain.split(cmd).join(` ${rep} `);
  }
  plain = plain
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain || /\b(?:undefined|NaN)\b/.test(plain)) {
    return 'Engineering formula';
  }
  return `Formula: ${plain.slice(0, 120)}`;
}

function isFormulaAlreadyCached(expr: string, displayMode: boolean): boolean {
  const clauses = splitFormulaClauses(expr);
  if (clauses.length === 0) return true;
  for (const clause of clauses) {
    const tex = latexCache.get(`${displayMode ? 'D' : 'I'}:${clause.trim()}`);
    if (tex === undefined) return false;
    if (getCachedKatexHtml(tex, displayMode) === undefined) return false;
  }
  return true;
}

// -----------------------------------------------------------------------------
// <TextbookMath /> — Full KaTeX Display / Inline Formula Block
// -----------------------------------------------------------------------------
interface TextbookMathProps {
  expr: string;
  displayMode?: boolean;
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Defer KaTeX typesetting until near viewport (bypasses instantly on cache hit) */
  defer?: boolean;
  /** Opt out of Interactive Formula Intelligence (e.g., inside previews) */
  disableInteractive?: boolean;
}

export const TextbookMath: React.FC<TextbookMathProps> = memo(({
  expr,
  displayMode = true,
  className = '',
  size = 'md',
  defer = false,
  disableInteractive = false,
}) => {
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const [ready, setReady] = useState<boolean>(
    () => !defer || isFormulaAlreadyCached(expr, displayMode)
  );

  useEffect(() => {
    ensureKatexCss();
    if (!defer) {
      setReady(true);
      return;
    }
    if (isFormulaAlreadyCached(expr, displayMode)) {
      setReady(true);
      return;
    }
    if (ready) return;
    const el = hostRef.current;
    if (!el) return;

    let cancelled = false;
    const reveal = () => {
      if (!cancelled) setReady(true);
    };

    const stopObserve = observeOnceNearViewport(el, reveal, '600px 0px');

    let idleId: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      idleId = (
        window as unknown as {
          requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number;
        }
      ).requestIdleCallback(reveal, { timeout: 450 });
    } else {
      timerId = setTimeout(reveal, 160);
    }

    return () => {
      cancelled = true;
      stopObserve();
      if (idleId !== null && typeof window !== 'undefined' && 'cancelIdleCallback' in window) {
        (
          window as unknown as { cancelIdleCallback: (id: number) => void }
        ).cancelIdleCallback(idleId);
      }
      if (timerId !== null) clearTimeout(timerId);
    };
  }, [defer, expr, displayMode, ready]);

  const renderedClauses = useMemo(() => {
    if (!ready) return null;
    const clauses = splitFormulaClauses(expr);
    return clauses.map((clause) => {
      const tex = expressionToLatex(clause, !displayMode);
      return { tex, html: renderKatexCached(tex, displayMode) };
    });
  }, [expr, displayMode, ready]);

  const sizeClass =
    size === 'xs'
      ? 'text-xs'
      : size === 'sm'
      ? 'text-sm'
      : size === 'lg'
      ? 'text-base sm:text-lg'
      : 'text-sm sm:text-base';

  if (!renderedClauses) {
    return (
      <span
        ref={hostRef}
        dir="ltr"
        data-katex-deferred="true"
        className={`katex-textbook inline-block align-middle font-mono-tabular opacity-75 min-h-[1.5em] select-text ${sizeClass} ${className}`}
      >
        {expr}
      </span>
    );
  }

  if (renderedClauses.length <= 1) {
    const clause = renderedClauses[0];
    const interactiveProps =
      !disableInteractive && clause?.tex
        ? {
            'data-ifi-tex': clause.tex,
            'data-ifi-display': displayMode ? '1' : '0',
            tabIndex: 0,
            role: 'button' as const,
            'aria-haspopup': 'dialog' as const,
            'aria-label': texToAccessibleLabel(clause.tex),
          }
        : {};
    return (
      <span
        ref={hostRef}
        dir="ltr"
        {...interactiveProps}
        className={`katex-textbook ${!disableInteractive ? 'ifi-formula-host' : ''} inline-block align-middle select-text ${sizeClass} ${className}`}
        dangerouslySetInnerHTML={{ __html: clause?.html || '' }}
      />
    );
  }

  return (
    <div
      dir="ltr"
      className={`katex-textbook flex flex-wrap items-center justify-center gap-x-4 gap-y-2 ${sizeClass} ${className}`}
    >
      {renderedClauses.map((clause, idx) => (
        <React.Fragment key={idx}>
          <span
            {...(!disableInteractive && clause.tex
              ? {
                  'data-ifi-tex': clause.tex,
                  'data-ifi-display': displayMode ? '1' : '0',
                  tabIndex: 0,
                  role: 'button' as const,
                  'aria-haspopup': 'dialog' as const,
                  'aria-label': texToAccessibleLabel(clause.tex),
                }
              : {})}
            className={`inline-block ${!disableInteractive ? 'ifi-formula-host' : ''}`}
            dangerouslySetInnerHTML={{ __html: clause.html }}
          />
          {idx < renderedClauses.length - 1 && (
            <span className="text-slate-400 dark:text-slate-500 font-serif text-base select-none">,</span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
});
TextbookMath.displayName = 'TextbookMath';

// -----------------------------------------------------------------------------
// <RichMathText /> — Parses markdown **bold** and `code` outside math, explicit
// LaTeX delimiters ($...$, $$...$$, \(...\), \[...\]) AND auto-formats
// engineering variables/subscripts inside prose so everything renders like
// a printed textbook!
// -----------------------------------------------------------------------------
const DELIMITER_OR_SYM_RE =
  /(\$\$[\s\S]+?\$\$|\$(?:\\.|[^$\n\\])+\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]|(?<![A-Za-z0-9_])[A-Za-zσςτεγδΔθφρναωπΣΦΩμζβλκηψξ][\u0304\u0303′']*_(?:\{[A-Za-z0-9,+\-′σςτεγδΔθφρναωπζβλκηψξ]+\}|[A-Za-z0-9,′σςτεγδΔθφρναωπζβλκηψξ]+)(?![A-Za-z0-9]*_)(?:\^(?:\{[0-9+\-]+\}|[0-9]+)|[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)?|[yI][\u0304\u0303]′?|[A-Za-zσςτεγδΔθφρναωπζβλκηψξ]+[₀₁₂₃₄₅₆₇₈₉]+(?:,[₀₁₂₃₄₅₆₇₈₉]+)*)/g;

type ProseSegment =
  | { kind: 'text'; val: string }
  | { kind: 'bold'; val: string }
  | { kind: 'code'; val: string };

function findClosingMathDelimiter(src: string, start: number): number {
  if (src.startsWith('$$', start)) {
    const close = src.indexOf('$$', start + 2);
    return close !== -1 ? close + 2 : -1;
  }
  if (src[start] === '$') {
    for (let j = start + 1; j < src.length; j++) {
      if (src[j] === '\n') return -1;
      if (src[j] === '\\') {
        j++;
        continue;
      }
      if (src[j] === '$') return j + 1;
    }
    return -1;
  }
  if (src.startsWith('\\(', start)) {
    const close = src.indexOf('\\)', start + 2);
    return close !== -1 ? close + 2 : -1;
  }
  if (src.startsWith('\\[', start)) {
    const close = src.indexOf('\\]', start + 2);
    return close !== -1 ? close + 2 : -1;
  }
  return -1;
}

function splitMarkdownProse(src: string): ProseSegment[] {
  const out: ProseSegment[] = [];
  let plainStart = 0;
  let i = 0;

  const pushPlain = (end: number) => {
    if (end > plainStart) {
      out.push({ kind: 'text', val: src.slice(plainStart, end) });
    }
  };

  while (i < src.length) {
    const mathEnd = findClosingMathDelimiter(src, i);
    if (mathEnd > i) {
      i = mathEnd;
      continue;
    }

    if (src[i] === '\\' && i + 1 < src.length) {
      i += 2;
      continue;
    }

    if (src.startsWith('**', i) && i + 2 < src.length && !/\s/.test(src[i + 2])) {
      let j = i + 2;
      let closeIdx = -1;
      while (j < src.length) {
        if (src[j] === '\n') break;
        const innerMathEnd = findClosingMathDelimiter(src, j);
        if (innerMathEnd > j) {
          j = innerMathEnd;
          continue;
        }
        if (src.startsWith('**', j) && j > i + 2 && !/\s/.test(src[j - 1])) {
          closeIdx = j;
          break;
        }
        j++;
      }
      if (closeIdx !== -1) {
        pushPlain(i);
        out.push({ kind: 'bold', val: src.slice(i + 2, closeIdx) });
        i = closeIdx + 2;
        plainStart = i;
        continue;
      }
    }

    if (src[i] === '`' && i + 1 < src.length && !/\s/.test(src[i + 1])) {
      let j = i + 1;
      let closeIdx = -1;
      while (j < src.length && j - i <= 80) {
        if (src[j] === '\n') break;
        if (src[j] === '`' && j > i + 1 && !/\s/.test(src[j - 1])) {
          closeIdx = j;
          break;
        }
        j++;
      }
      if (closeIdx !== -1) {
        pushPlain(i);
        out.push({ kind: 'code', val: src.slice(i + 1, closeIdx) });
        i = closeIdx + 1;
        plainStart = i;
        continue;
      }
    }

    i++;
  }

  pushPlain(src.length);
  return out;
}

type MathPart =
  | { kind: 'plain'; val: string }
  | { kind: 'math'; tex: string; html: string; isDisplay: boolean };

function tokenizeMathAndVars(fragment: string): MathPart[] {
  const parts: MathPart[] = [];
  let last = 0;
  const re = new RegExp(DELIMITER_OR_SYM_RE.source, 'g');
  let m: RegExpExecArray | null;

  while ((m = re.exec(fragment)) !== null) {
    if (m.index > last) {
      parts.push({ kind: 'plain', val: fragment.slice(last, m.index) });
    }
    const tok = m[0];
    const isDisplay = tok.startsWith('$$') || tok.startsWith('\\[');
    const tex = expressionToLatex(tok, !isDisplay);
    const html = renderKatexCached(tex, isDisplay);
    parts.push({ kind: 'math', tex, html, isDisplay });
    last = m.index + tok.length;
  }

  if (last < fragment.length) {
    parts.push({ kind: 'plain', val: fragment.slice(last) });
  }
  return parts;
}

type CompiledRichSegment =
  | { kind: 'code'; val: string }
  | { kind: 'plain'; parts: MathPart[] }
  | { kind: 'bold'; children: ({ kind: 'code'; val: string } | { kind: 'plain'; parts: MathPart[] })[] };

const RICH_SYNTAX_FAST_RE = /[$\\_`₀₁₂₃₄₅₆₇₈₉\u0304\u0303]|\*\*/;

export function hasRichMathSyntax(src: string): boolean {
  return RICH_SYNTAX_FAST_RE.test(src);
}

const richMathTextCache = new BoundedCache<CompiledRichSegment[]>(3000);

function compileRichMathText(src: string): CompiledRichSegment[] {
  if (!hasRichMathSyntax(src)) {
    return [{ kind: 'plain', parts: [{ kind: 'plain', val: src }] }];
  }
  const cached = richMathTextCache.get(src);
  if (cached !== undefined) return cached;

  const segments = splitMarkdownProse(src);
  const compiled: CompiledRichSegment[] = segments.map((seg) => {
    if (seg.kind === 'code') {
      return { kind: 'code', val: seg.val };
    }
    if (seg.kind === 'bold') {
      const innerParts = splitMarkdownProse(seg.val).map((part) =>
        part.kind === 'code'
          ? { kind: 'code' as const, val: part.val }
          : { kind: 'plain' as const, parts: tokenizeMathAndVars(part.val) }
      );
      return { kind: 'bold', children: innerParts };
    }
    return { kind: 'plain', parts: tokenizeMathAndVars(seg.val) };
  });
  richMathTextCache.set(src, compiled);
  return compiled;
}

function renderBidiProtectedText(val: string, keyPrefix: string): React.ReactNode {
  if (!needsBidiMathIsolation(val)) {
    return val;
  }
  const chunks = splitBidiProtectedPlainText(val);
  return chunks.map((chunk, i) =>
    chunk.kind === 'ltr' ? (
      <bdi key={`${keyPrefix}-b-${i}`} dir="ltr" className="inline [unicode-bidi:isolate]">
        {chunk.val}
      </bdi>
    ) : (
      <React.Fragment key={`${keyPrefix}-s-${i}`}>{chunk.val}</React.Fragment>
    )
  );
}

function renderCompiledParts(parts: MathPart[], keyPrefix: string, disableInteractive: boolean): React.ReactNode[] {
  return parts.map((p, k) =>
    p.kind === 'plain' ? (
      <React.Fragment key={`${keyPrefix}-t-${k}`}>
        {renderBidiProtectedText(p.val, `${keyPrefix}-t-${k}`)}
      </React.Fragment>
    ) : (
      <span
        key={`${keyPrefix}-m-${k}`}
        dir="ltr"
        {...(disableInteractive ? {} : {
          'data-ifi-tex': p.tex, 'data-ifi-display': p.isDisplay ? '1' : '0',
          tabIndex: 0, role: 'button', 'aria-haspopup': 'dialog' as const,
          'aria-label': texToAccessibleLabel(p.tex),
        })}
        className={`katex-textbook ${disableInteractive ? '' : 'ifi-formula-host'} ${p.isDisplay
          ? 'block my-2 text-center' : 'inline-block align-baseline mx-0.5 text-[0.95em]'}`}
        dangerouslySetInnerHTML={{ __html: p.html }}
      />
    )
  );
}

export const RichMathText: React.FC<{ text: string; className?: string; disableInteractive?: boolean }> = memo(({ text, className = '', disableInteractive = false }) => {
  const safeText = typeof text === 'string' ? text : String(text ?? '');
  const isPlain = !hasRichMathSyntax(safeText);
  const compiled = useMemo(
    () => (isPlain ? null : compileRichMathText(safeText)),
    [isPlain, safeText]
  );

  useEffect(() => {
    if (!isPlain) {
      ensureKatexCss();
    }
  }, [isPlain]);

  if (isPlain || !compiled) {
    return <span className={className}>{renderBidiProtectedText(safeText, 'plain')}</span>;
  }

  return (
    <span className={className}>
      {compiled.map((seg, idx) => {
        if (seg.kind === 'bold') {
          return (
            <strong key={`b-${idx}`} className="font-bold text-slate-900 dark:text-white">
              {seg.children.map((part, pIdx) =>
                part.kind === 'code' ? (
                  <code
                    key={`b-${idx}-c-${pIdx}`}
                    dir="ltr"
                    className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 dark:bg-slate-800 text-teal-800 dark:text-teal-300 font-mono text-[0.88em] font-semibold"
                  >
                    {part.val}
                  </code>
                ) : (
                  <React.Fragment key={`b-${idx}-t-${pIdx}`}>
                    {renderCompiledParts(part.parts, `b-${idx}-${pIdx}`, disableInteractive)}
                  </React.Fragment>
                )
              )}
            </strong>
          );
        }
        if (seg.kind === 'code') {
          return (
            <code
              key={`c-${idx}`}
              dir="ltr"
              className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 dark:bg-slate-800 text-teal-800 dark:text-teal-300 font-mono text-[0.88em]"
            >
              {seg.val}
            </code>
          );
        }
        return <React.Fragment key={`p-${idx}`}>{renderCompiledParts(seg.parts, `p-${idx}`, disableInteractive)}</React.Fragment>;
      })}
    </span>
  );
});
RichMathText.displayName = 'RichMathText';

// -----------------------------------------------------------------------------
// <SvgSymText /> — Renders SVG text with clean typographic <tspan> subscripts
// and superscripts inside SVG diagrams (no raw underscores like σ_gross!)
// -----------------------------------------------------------------------------
const SVG_TOKEN_RE =
  /([A-Za-zσςτεγδΔθφρναωπΣΦΩμ][\u0304\u0303′']*_[A-Za-z0-9,]+|[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+|[₀₁₂₃₄₅₆₇₈₉]+(?:,[₀₁₂₃₄₅₆₇₈₉]+)*)/g;

interface SvgSymTextProps {
  text: string;
}

export const SvgSymText: React.FC<SvgSymTextProps> = memo(({ text }) => {
  const runs = useMemo(() => {
    const out: React.ReactNode[] = [];
    let last = 0;
    const re = new RegExp(SVG_TOKEN_RE.source, 'g');
    let m: RegExpExecArray | null;
    let k = 0;

    while ((m = re.exec(text)) !== null) {
      if (m.index > last) {
        out.push(<React.Fragment key={k++}>{text.slice(last, m.index)}</React.Fragment>);
      }
      const tok = m[0];
      if (tok.includes('_')) {
        const [base, sub] = tok.split('_');
        out.push(
          <React.Fragment key={k++}>
            {base}
            <tspan dy="3" fontSize="0.72em">
              {sub}
            </tspan>
            <tspan dy="-3">{''}</tspan>
          </React.Fragment>
        );
      } else if (tok[0] in SUB_MAP) {
        const subAscii = tok
          .split('')
          .map((c) => SUB_MAP[c] ?? c)
          .join('');
        out.push(
          <React.Fragment key={k++}>
            <tspan dy="3" fontSize="0.72em">
              {subAscii}
            </tspan>
            <tspan dy="-3">{''}</tspan>
          </React.Fragment>
        );
      } else if (tok[0] in SUPER_MAP) {
        const supAscii = tok
          .split('')
          .map((c) => SUPER_MAP[c] ?? c)
          .join('');
        out.push(
          <React.Fragment key={k++}>
            <tspan dy="-4" fontSize="0.72em">
              {supAscii}
            </tspan>
            <tspan dy="4">{''}</tspan>
          </React.Fragment>
        );
      } else {
        out.push(<React.Fragment key={k++}>{tok}</React.Fragment>);
      }
      last = m.index + tok.length;
    }

    if (last < text.length) {
      out.push(<React.Fragment key={k++}>{text.slice(last)}</React.Fragment>);
    }

    return out;
  }, [text]);

  return <>{runs}</>;
});
SvgSymText.displayName = 'SvgSymText';
