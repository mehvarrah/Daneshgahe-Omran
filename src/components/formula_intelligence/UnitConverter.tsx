import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import {
  compatibleUnits,
  convertEngineeringUnit,
  unitForLabel,
  unitName,
} from '../../lib/formula_intelligence/engineering_units';
import { parseFormulaNumber } from '../../lib/formula_intelligence/scalar_algebra';
import type { ResolvedSymbolExplanation } from '../../lib/formula_intelligence/types';

// Only prefill a plain, standalone numerical value immediately before a unit.
// In particular, do not extract the final digit of a calculation or exponent.
function initialValue(tex: string, start: number) {
  const prefix = tex.slice(0, start).replace(/(?:\\[,;! ]|\s)+$/g, '');
  const literal = prefix.match(
    /(?:^|=|\\approx)\s*([+\-−]?(?:[0-9۰-۹٠-٩]+(?:[.٫][0-9۰-۹٠-٩]*)?|[.٫][0-9۰-۹٠-٩]+))$/
  )?.[1];
  return literal ?? '1';
}
function display(n: number) {
  return Number(n.toPrecision(10)).toString();
}
export function UnitConverter({
  item,
  tex,
  en,
}: {
  item: ResolvedSymbolExplanation;
  tex: string;
  en: boolean;
}) {
  const context = item.primaryContext;
  const unit = unitForLabel(context?.units);
  const choices = compatibleUnits(unit?.symbol ?? '');
  if (!unit || unit.symbol === '1' || choices.length < 2 || unit.dimension !== context?.dimensions)
    return null;
  const explicit = item.reference === 'unit';
  return (
    <Conversion
      key={item.token.groupKey}
      from={unit.symbol}
      en={en}
      expanded={explicit}
      value={explicit ? initialValue(tex, item.token.startOffset) : '1'}
    />
  );
}
function Conversion({
  from,
  en,
  expanded,
  value,
}: {
  from: string;
  en: boolean;
  expanded: boolean;
  value: string;
}) {
  const choices = compatibleUnits(from);
  const [source, changeSource] = useState(from);
  const [target, changeTarget] = useState(choices.find((item) => item.symbol !== from)!.symbol);
  const [raw, setRaw] = useState(value);
  const result = convertEngineeringUnit(parseFormulaNumber(raw), source, target);
  function select(isSource: boolean, symbol: string) {
    if (isSource) {
      if (symbol === target) changeTarget(source);
      changeSource(symbol);
    } else {
      if (symbol === source) changeSource(target);
      changeTarget(symbol);
    }
  }
  const selector = (first: boolean) => (
    <select
      aria-label={first ? (en ? 'Source unit' : 'واحد مبدأ') : en ? 'Target unit' : 'واحد مقصد'}
      data-testid={first ? 'ifi-unit-from' : 'ifi-unit-to'}
      value={first ? source : target}
      onChange={(event) => select(first, event.currentTarget.value)}
    >
      {choices.map(({ symbol }) => (
        <option key={symbol} value={symbol}>
          {symbol}
        </option>
      ))}
    </select>
  );
  return (
    <details className="ifi-converter" open={expanded} data-testid="ifi-unit-converter">
      <summary>{en ? 'Convert units' : 'تبدیل واحد'}</summary>
      <div className="ifi-convert-fields" dir="ltr">
        <div className="ifi-field">
          <input
            type="text"
            inputMode="decimal"
            aria-label={en ? 'Value to convert' : 'مقدار ورودی'}
            aria-invalid={result === null}
            data-testid="ifi-unit-input"
            autoComplete="off"
            value={raw}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => setRaw(e.currentTarget.value)}
          />
          {selector(true)}
        </div>
        <button
          className="ifi-tool"
          type="button"
          aria-label={en ? 'Swap units' : 'جابه‌جایی واحدها'}
          data-testid="ifi-unit-swap"
          onClick={() => {
            changeSource(target);
            changeTarget(source);
            if (result !== null) setRaw(String(result));
          }}
        >
          <ArrowLeftRight size={17} />
        </button>
        <div className="ifi-field">
          <output
            data-testid="ifi-unit-result"
            aria-live="polite"
            aria-label={en ? 'Converted value' : 'مقدار تبدیل‌شده'}
          >
            {result === null ? '—' : display(result)}
          </output>
          {selector(false)}
        </div>
      </div>
      <p className="ifi-hint">
        {result === null
          ? en
            ? 'Enter a valid number.'
            : 'عدد معتبر وارد کن.'
          : en
            ? unitName(source, true) + ' to ' + unitName(target, true)
            : unitName(source, false) + ' به ' + unitName(target, false)}
      </p>
    </details>
  );
}
