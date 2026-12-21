import { compatibleUnits, convertEngineeringUnit, unitAt } from './engineering_units';
import { compileScalarEquation, latinDigits } from './scalar_algebra';

export interface ArithmeticCheck {
  expression: string;
  computed: number;
  printed: number;
  unit?: string;
  withinRounding: boolean;
  possibleFrom?: string;
}

/** Check a single adjacent pair in a worked equality chain. Units are often
 * printed only on the last number. No scales or meanings are inferred here. */
export function checkWorkedArithmetic(clause: string): ArithmeticCheck | null {
  const parts = latinDigits(clause)
    .replace(/(\d)\{,\}(?=\d{3}(?!\d))/g, '$1')
    .split(/=|\\approx(?![A-Za-z])/);
  if (parts.length < 2) return null;
  const printedTex = parts.at(-1)!.trim();
  const number = printedTex.match(/^([+-]?\d+)(?:\.(\d+))?/);
  if (!number) return null;
  const rest = printedTex.slice(number[0].length).replace(/^(?:\s|\\[,;! ])+/, '');
  const unit = rest ? unitAt(printedTex, printedTex.length - rest.length) : null;
  if (rest && (!unit || unit.end !== printedTex.length || unit.symbol === '%' || unit.symbol === '°'))
    return null;

  const expression = parts.at(-2)!.trim();
  // Metric road stationing (3+075) is not addition.
  if (/^\d+\s*\+\s*\d{3}$/.test(expression) && unit?.symbol === 'm') return null;
  // Adjacent parentheses indicate products. Slash notation, trigonometric
  // conventions and bare unit names can be ambiguous in worked substitutions.
  if (
    !/\d/.test(expression) ||
    !/[+\-*/^()]|\\(?:times|cdot|[td]?frac|sqrt)/.test(expression) ||
    /[A-Za-z]/.test(expression.replace(/\\(?:times|cdot|[td]?frac|sqrt|left|right|pi)(?![A-Za-z])/g, '')) ||
    /\\%|°|\/\s*[\d.]+\s*(?:[×·]|\\times|\\cdot)/.test(expression)
  )
    return null;
  const model = compileScalarEquation('Y=' + expression);
  if (!model || model.inputs.size) return null;
  const computed = model.evaluate({});
  const printed = Number(number[0]);
  if (![computed, printed].every(Number.isFinite)) return null;
  const halfUnit = 0.5 * 10 ** -(number[2]?.length ?? 0);
  const tolerance = halfUnit + Number.EPSILON * 8 * Math.max(1, Math.abs(computed), Math.abs(printed));
  const withinRounding = Math.abs(computed - printed) <= tolerance;
  // A matching scale is only a hypothesis. Require a unique candidate,
  // keep it separate from direct arithmetic and never infer the input unit.
  const possible =
    unit && !withinRounding && printed !== 0
      ? compatibleUnits(unit.symbol).filter((from) => {
          const v = convertEngineeringUnit(computed, from.symbol, unit.symbol);
          return v !== null && Math.abs(v - printed) <= tolerance;
        })
      : [];
  return {
    expression,
    computed,
    printed,
    unit: unit?.symbol,
    withinRounding,
    possibleFrom: possible.length === 1 ? possible[0].symbol : undefined,
  };
}
