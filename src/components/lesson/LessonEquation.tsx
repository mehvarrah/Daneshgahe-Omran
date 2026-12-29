import React, { useEffect, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { splitFormulaClauses, TextbookMath } from './TextbookMath';

interface EquationProps {
  expr: string;
  fa: boolean;
  enlarged?: boolean;
}

export function LessonEquation({ expr, fa, enlarged }: EquationProps) {
  // Give the existing depth-aware splitter the textbook's comma + \quad separators.
  const clauses = splitFormulaClauses(expr.replace(/,(?=\s*\\q?quad\b)/g, ' , '));
  return (
    <div dir="ltr" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 bg-white dark:bg-[#0b1722] rounded-xl border border-[#173b59]/15 dark:border-white/15 p-3 text-[#103c6b] dark:text-[#badeff]">
      {clauses.map((clause, index) => (
        <EquationLine key={index} expr={index ? clause.replace(/^\\q?quad\b\s*/, '') : clause} fa={fa} enlarged={enlarged} />
      ))}
    </div>
  );
}

function EquationLine({ expr, fa, enlarged }: EquationProps) {
  const box = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const viewport = box.current;
    const equation = content.current;
    if (!viewport || !equation || typeof ResizeObserver === 'undefined') return;
    // KaTeX renders on approach to the viewport. Its finished width can differ from the placeholder.
    const observer = new ResizeObserver(() => setWide(viewport.scrollWidth > viewport.clientWidth + 1));
    observer.observe(viewport);
    observer.observe(equation);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-w-0 max-w-full">
      <div ref={box} dir="ltr" role={wide ? 'region' : undefined} tabIndex={wide ? 0 : undefined}
        data-scrollable={wide ? 'true' : undefined}
        aria-label={wide ? (fa ? 'فرمول با پیمایش افقی' : 'Horizontally scrollable equation') : undefined}
        className="formula-scroll-box rounded-md focus-visible:outline-2 focus-visible:outline-[#007aff]">
        <div ref={content} className="w-max">
          <TextbookMath expr={expr} displayMode defer className={enlarged ? 'text-xl sm:text-2xl!' : 'text-sm sm:text-base!'} />
        </div>
      </div>
      {wide && (
        <span dir={fa ? 'rtl' : 'ltr'} className="flex items-center justify-center gap-1.5 mt-1.5 text-xs text-[#476177] dark:text-[#b4ccdf]">
          <MoveHorizontal size={15} aria-hidden="true" />
          {fa ? 'برای دیدن ادامهٔ فرمول، افقی پیمایش کن.' : 'Scroll sideways for the full equation.'}
        </span>
      )}
    </div>
  );
}
