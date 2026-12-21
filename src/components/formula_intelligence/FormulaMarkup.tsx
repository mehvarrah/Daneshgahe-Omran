import React, { memo, useMemo } from 'react';
import { renderSafeStaticKatex, segmentProseMath } from '../../lib/formula_intelligence/prose_math_formatter';

// Static KaTeX renderer for inside the Explorer (non-interactive so it never nests)
// -----------------------------------------------------------------------------
export const StaticKatex: React.FC<{
  tex: string;
  displayMode?: boolean;
  className?: string;
  fallback?: string;
}> = memo(({ tex, displayMode = false, className = '', fallback }) => {
  const html = useMemo(
    () =>
      renderSafeStaticKatex(tex, displayMode) ??
      (fallback ? renderSafeStaticKatex(fallback, displayMode) : null),
    [tex, displayMode, fallback]
  );

  if (!html) {
    return (
      <span dir="ltr" className={`inline-block align-baseline font-mono ${className}`}>
        {fallback ?? tex}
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
export const PopupMathText: React.FC<{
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
