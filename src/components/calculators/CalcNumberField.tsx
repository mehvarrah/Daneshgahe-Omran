import React, { createContext, useContext } from 'react';
import { parseCalcNumber, sanitizeLiveDecimalInput } from '../../lib/calculators/calc_input_utils';
import { formatCalcLabelMath, formatCalcUnitMath } from '../../lib/calculators/calc_math_format';
import { RichMathText } from '../lesson/TextbookMath';

/**
 * Shared calculator input field + context, extracted from
 * EngineeringCalculatorsView without behaviour change.
 */
export interface CalcFieldContextValue {
  inputs: Record<string, number | string>;
  uiLang: 'fa' | 'en';
  setVal: (key: string, val: number | string) => void;
}

export const CalcFieldContext = createContext<CalcFieldContextValue | null>(null);

export const NumberField: React.FC<{ k: string; fa: string; en: string; unit: string; step?: number }> = React.memo(
  ({ k, fa, en, unit, step }) => {
    const ctx = useContext(CalcFieldContext);
    if (!ctx) return null;
    const { inputs, uiLang, setVal } = ctx;
    const rawVal = inputs[k];
    const displayVal =
      rawVal === undefined || (typeof rawVal === 'number' && Number.isNaN(rawVal)) ? '' : String(rawVal);
    const formattedLabel = formatCalcLabelMath(uiLang === 'fa' ? fa : en);
    const unitLatex = formatCalcUnitMath(unit);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      const cur = parseCalcNumber(rawVal);
      if (!Number.isFinite(cur)) return;
      e.preventDefault();
      const delta = step ?? 1;
      const next = e.key === 'ArrowUp' ? cur + delta : cur - delta;
      // Avoid floating-point artifacts like 0.30000000000000004
      const rounded = Number(next.toPrecision(10));
      setVal(k, String(rounded));
    };

    return (
      <label className="lab-number block space-y-1.5">
        <div className="flex items-center justify-between text-xs gap-2">
          <span className="font-semibold text-[#173B59] dark:text-[#E6EDF3]">
            <RichMathText text={formattedLabel} disableInteractive />
          </span>
          {unit && (
            <span dir="ltr" className="font-mono-tabular text-xs text-[#647783] dark:text-[#94A8B6] shrink-0">
              {unitLatex ? <RichMathText text={unitLatex} disableInteractive /> : unit}
            </span>
          )}
        </div>
        <input
          type="text"
          inputMode="decimal"
          aria-invalid={!Number.isFinite(parseCalcNumber(rawVal))}
          autoComplete="off"
          spellCheck={false}
          value={displayVal}
          onKeyDown={handleKeyDown}
          onChange={(e) => {
            setVal(k, sanitizeLiveDecimalInput(e.target.value));
          }}
          dir="ltr"
          className="uni-input font-mono-tabular"
        />
      </label>
    );
  }
);
