import type { QuickCalcDefinition, QuickCalcInputField } from './quick_calculator';
import { convertEngineeringUnit, compatibleUnits } from './engineering_units';
import { parseFormulaNumber } from './scalar_algebra';
import { solveInterval, show } from './numerical_methods';

type Form = Record<string, string>;
export function modelDefaults(calc: QuickCalcDefinition) {
  return Object.fromEntries(calc.inputs.map((f) => [f.key, f.defaultValue]));
}

export function unitOptions(f: QuickCalcInputField) {
  return compatibleUnits(f.unit);
}

export function convertField(f: QuickCalcInputField, values: Form) {
  const raw = parseFormulaNumber(values[f.key] ?? String(f.defaultValue));
  const unit = values['@' + f.key] ?? f.unit;
  return unit === f.unit ? raw : (convertEngineeringUnit(raw, unit, f.unit) ?? NaN);
}

export function changeUnit(f: QuickCalcInputField, values: Form, to: string) {
  const converted = convertEngineeringUnit(convertField(f, values), f.unit, to);
  if (converted === null) return values;
  return { ...values, ['@' + f.key]: to, [f.key]: String(+converted.toPrecision(14)) };
}

export function solveFor(calc: QuickCalcDefinition, values: Form, key: string): Form {
  if (key === values['@unknown']) return values;
  const field = calc.inputs.find((f) => f.key === key && !f.auxiliary);
  const next = { ...values, '@unknown': key };
  if (!field) return next;
  const inputs = Object.fromEntries(calc.inputs.map((f) => [f.key, convertField(f, values)]));
  const result = calc.evaluate(inputs);
  const x = result.valid ? inputs[key] : field.defaultValue;
  let radius = Math.abs(x) * 0.25 || 1;
  let lo = x,
    hi = x;
  // Respect coupled bounds (e.g. mass fractions) and local turning points.
  // Never change a bracket supplied by the user.
  for (let i = 0; i < 8; i++) {
    lo = Math.max(field.min ?? -Infinity, field.positiveOnly ? x / 2 : -Infinity, x - radius);
    hi = Math.min(field.max ?? Infinity, x + radius);
    if (!result.valid || calc.residual) break;
    const left = calc.evaluate({ ...inputs, [key]: lo });
    const right = calc.evaluate({ ...inputs, [key]: hi });
    if (
      left.valid &&
      right.valid &&
      Math.sign(left.value! - result.value!) !== Math.sign(right.value! - result.value!)
    )
      break;
    radius /= 2;
  }
  return {
    ...next,
    '@goal': calc.residual
      ? '0'
      : String(result.valid ? result.value : (calc.evaluate(modelDefaults(calc)).value ?? '')),
    '@lo': String(lo),
    '@hi': String(hi),
  };
}

/** Run the original evaluator, including its physical limits, in both directions. */
export function solveFormula(calc: QuickCalcDefinition, values: Form) {
  const unknown = calc.inputs.find((f) => !f.auxiliary && f.key === values['@unknown']);
  const inputs = Object.fromEntries(calc.inputs.map((f) => [f.key, convertField(f, values)]));
  const goal = calc.residual ? 0 : parseFormulaNumber(values['@goal'] ?? '');
  const root = unknown
    ? solveInterval(
        (x) => {
          const out = calc.evaluate({ ...inputs, [unknown.key]: x });
          return out.valid ? (out.value ?? NaN) : NaN;
        },
        goal,
        parseFormulaNumber(values['@lo'] ?? ''),
        parseFormulaNumber(values['@hi'] ?? '')
      )
    : null;
  if (unknown) inputs[unknown.key] = root?.value ?? NaN;
  const result = calc.evaluate(inputs);
  const conversions = calc.inputs
    .filter((f) => f !== unknown && values['@' + f.key] && values['@' + f.key] !== f.unit)
    .map(
      (f) =>
        show(parseFormulaNumber(values[f.key])) +
        ' ' +
        values['@' + f.key] +
        ' ≈ ' +
        show(inputs[f.key]) +
        ' ' +
        f.unit
    );
  return { unknown, root, inputs, result, conversions };
}
