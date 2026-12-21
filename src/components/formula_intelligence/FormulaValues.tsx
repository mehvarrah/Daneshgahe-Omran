import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { QuickCalcDefinition } from '../../lib/formula_intelligence/quick_calculator';
import {
  benchmarks,
  checkReferenceUnits,
  passesBenchmark,
  referenceSteps,
} from '../../lib/formula_intelligence/faculty_benchmarks';
import { show } from '../../lib/formula_intelligence/numerical_methods';
import {
  changeUnit,
  modelDefaults,
  solveFor,
  solveFormula,
  unitOptions,
} from '../../lib/formula_intelligence/solve_formula';
import type { DimensionalAnalysisReport } from '../../lib/formula_intelligence/dimensional_analysis';
import { StaticKatex, PopupMathText } from './FormulaMarkup';

interface Props {
  calc: QuickCalcDefinition;
  en: boolean;
  faculty?: string;
  dimensions: DimensionalAnalysisReport;
  values: Record<string, string>;
  setValues: (values: Record<string, string>) => void;
}

export function FormulaValues({ calc, en, faculty, dimensions, values, setValues }: Props) {
  const [detail, setDetail] = useState(false);
  const generic = calc.mode === 'generic_algebraic';
  const sample = calc.evaluate(modelDefaults(calc));
  const { unknown, root, inputs, conversions, result } = solveFormula(calc, values);
  const ref = benchmarks.find((b) => b.id === calc.id && b.faculty === faculty && passesBenchmark(calc, b));
  const trace = ref && result.valid ? referenceSteps(ref, inputs) : null;
  const matches =
    trace &&
    result.value !== null &&
    Math.abs(trace.value - result.value) <= 1e-9 * Math.max(1, Math.abs(result.value));
  const unitCheck = ref && result.value !== null && checkReferenceUnits(ref, inputs, result.value);
  const steps = matches ? trace.steps : result.valid ? calc.steps?.(inputs) : undefined;
  const displayUnit = (unit: string) =>
    en && unit === 'روز' ? 'day' : en && unit === 'بی‌بعد' ? 'unitless' : unit;
  const problems: Record<string, string> = {};
  for (const field of calc.inputs) {
    if (field === unknown) continue;
    const value = inputs[field.key];
    if (!Number.isFinite(value)) problems[field.key] = en ? 'Enter a valid number' : 'عدد معتبر وارد کن';
    else if (field.positiveOnly && value <= 0)
      problems[field.key] = en ? 'Must be positive' : 'باید مثبت باشد';
    else if (field.min !== undefined && value < field.min)
      problems[field.key] = (en ? 'Minimum ' : 'حداقل ') + field.min + ' ' + field.unit;
    else if (field.max !== undefined && value > field.max)
      problems[field.key] = (en ? 'Maximum ' : 'حداکثر ') + field.max + ' ' + field.unit;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold">
          <PopupMathText text={en ? calc.titleEn : calc.titleFa} />
        </h3>
        {calc.inputs.length > 0 && (
          <button
            type="button"
            className="ifi-tool shrink-0"
            onClick={() => setValues({})}
            aria-label={en ? 'Restore examples' : 'بازنشانی مقادیر نمونه'}
            title={en ? 'Reset' : 'بازنشانی'}
          >
            <RotateCcw size={18} />
          </button>
        )}
      </div>
      {calc.workedExample && (
        <p className="ifi-hint">
          {en ? 'The result applies only to the equation below.' : 'نتیجه فقط برای رابطهٔ زیر محاسبه می‌شود.'}
        </p>
      )}
      {(calc.workedExample || !generic) && (
        <div className="text-center overflow-x-auto py-1" dir="ltr">
          <StaticKatex tex={calc.equationTex} />
        </div>
      )}
      {calc.residual && (
        <p className="ifi-hint">
          {en
            ? 'A zero residual satisfies the equation. Choose a variable to seek a root.'
            : 'وقتی اختلاف صفر است، معادله برقرار است. برای یافتن ریشه، مجهول را انتخاب کن.'}
        </p>
      )}
      {generic && calc.inputs.length > 0 && (
        <p className="ifi-hint">
          {en ? 'Keep all units consistent.' : 'واحدها را هماهنگ وارد کن.'}
          {!calc.workedExample &&
            dimensions.status === 'mismatch' &&
            (en
              ? ' Possible dimension mismatch. Review the Dimensions tab.'
              : ' احتمال ناسازگاری ابعاد وجود دارد. زبانهٔ ابعاد را بررسی کن.')}
          {/\\(?:sin|cos|tan)(?![a-z])/i.test(calc.equationTex) &&
            (en
              ? ' Angles are in radians unless ° is shown.'
              : ' زاویه‌ها بر حسب رادیان‌اند مگر اینکه علامت درجه آمده باشد.')}
        </p>
      )}
      {calc.inputs.length > 0 && sample.valid && (
        <>
          <div className="ifi-strip" role="group" aria-label={en ? 'Solve for' : 'انتخاب مجهول'}>
            <span className="ifi-hint shrink-0">{en ? 'Solve for' : 'مجهول'}</span>
            {[{ key: '', symbolTex: sample.outputSymbolTex }, ...calc.inputs.filter((f) => !f.auxiliary)].map(
              (f) => (
                <button
                  type="button"
                  key={f.key}
                  aria-label={(en ? 'Solve for ' : 'مجهول ') + f.symbolTex}
                  data-testid={'ifi-target-' + (f.key || 'output')}
                  aria-pressed={(unknown?.key ?? '') === f.key}
                  onClick={() => setValues(solveFor(calc, values, f.key))}
                >
                  <StaticKatex tex={f.symbolTex} />
                </button>
              )
            )}
          </div>
          {unknown && (
            <>
              <p className="ifi-hint">
                {en
                  ? 'Bisection finds one solution. Choose a continuous interval with the desired output between its endpoint values.'
                  : 'دونیم‌سازی یک جواب پیدا می‌کند. بازه‌ای پیوسته انتخاب کن که مقدار هدف بین خروجی‌های دو سر آن باشد.'}
              </p>
              <div className="ifi-fields">
                {['@goal', '@lo', '@hi'].map((key, i) => (
                  <label key={key} className="text-sm">
                    {
                      (en
                        ? ['Desired output', 'Lower bound', 'Upper bound']
                        : ['خروجی هدف', 'کران پایین', 'کران بالا'])[i]
                    }{' '}
                    <StaticKatex tex={i ? unknown.symbolTex : sample.outputSymbolTex} />
                    <span className="ifi-field" dir="ltr">
                      <input
                        inputMode="decimal"
                        readOnly={calc.residual && i === 0}
                        value={values[key] ?? ''}
                        onChange={(e) => setValues({ ...values, [key]: e.target.value })}
                      />
                      <bdi>{displayUnit(i ? unknown.unit : sample.unit)}</bdi>
                    </span>
                  </label>
                ))}
              </div>
            </>
          )}
        </>
      )}
      <div
        data-testid="ifi-calc-output"
        aria-live="polite"
        aria-atomic="true"
        className="ifi-result"
        data-error={!result.valid}
      >
        {result.valid ? (
          <>
            <span>
              <PopupMathText
                text={
                  unknown
                    ? en
                      ? unknown.labelEn
                      : unknown.labelFa
                    : en
                      ? result.outputLabelEn
                      : result.outputLabelFa
                }
              />
            </span>
            <div
              className="flex items-center justify-center flex-wrap gap-2 font-bold text-xl mt-1"
              dir="ltr"
            >
              <StaticKatex tex={unknown?.symbolTex ?? result.outputSymbolTex} /> {root ? '≈' : '='}
              <output>{root ? show(root.value) : result.formattedValue}</output>
              <bdi className="text-base">{displayUnit(unknown?.unit ?? result.unit)}</bdi>
            </div>
            {root && (
              <div className="text-sm">
                {en ? 'Forward check' : 'کنترل با جایگذاری'}{' '}
                <bdi dir="ltr">
                  <StaticKatex tex={result.outputSymbolTex} /> ≈ {show(result.value!)}{' '}
                  {displayUnit(result.unit)}
                </bdi>
              </div>
            )}
          </>
        ) : (
          <PopupMathText
            text={
              Object.keys(problems).length
                ? en
                  ? 'Check the highlighted inputs.'
                  : 'ورودی‌های مشخص‌شده را بررسی کن.'
                : unknown
                  ? en
                    ? 'No verified root. Check the target, bounds and model limits.'
                    : 'ریشه‌ای تأیید نشد. هدف، کران‌ها و محدودیت‌های رابطه را بررسی کن.'
                  : ((en ? result.errorEn : result.errorFa) ?? (en ? 'Invalid result' : 'پاسخ نامعتبر'))
            }
          />
        )}
      </div>
      <div className="ifi-fields">
        {calc.inputs
          .filter((f) => f !== unknown)
          .map((f) => (
            <div key={f.key} className="min-w-0 flex flex-col gap-1">
              <span className="flex items-center justify-between gap-1 text-sm flex-1">
                <span>
                  <PopupMathText text={en ? f.labelEn : f.labelFa} />
                </span>
                <StaticKatex tex={f.symbolTex} className="text-base" />
              </span>
              <span className="ifi-field" dir="ltr" data-error={!!problems[f.key]}>
                <input
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  spellCheck={false}
                  aria-label={(en ? f.labelEn : f.labelFa) + ' ' + f.symbolTex}
                  data-testid={'ifi-calc-input-' + f.key}
                  aria-invalid={!!problems[f.key]}
                  value={values[f.key] ?? String(f.defaultValue)}
                  onChange={(e) => setValues({ ...values, [f.key]: e.currentTarget.value })}
                  onFocus={(e) => e.currentTarget.select()}
                />
                {unitOptions(f).length > 1 ? (
                  <select
                    aria-label={(en ? 'Unit of ' : 'واحد ') + f.symbolTex}
                    value={values['@' + f.key] ?? f.unit}
                    disabled={!Number.isFinite(inputs[f.key])}
                    onChange={(e) => setValues(changeUnit(f, values, e.target.value))}
                  >
                    {unitOptions(f).map((u) => (
                      <option key={u.symbol}>{u.symbol}</option>
                    ))}
                  </select>
                ) : (
                  <bdi>{displayUnit(f.unit)}</bdi>
                )}
              </span>
              {problems[f.key] && (
                <span className="text-sm text-red-700 dark:text-red-300">{problems[f.key]}</span>
              )}
            </div>
          ))}
      </div>
      {result.valid && (
        <details className="ifi-working">
          <summary>{en ? 'Solution steps and units' : 'مراحل حل و کنترل واحدها'}</summary>
          <ol className="space-y-2 list-decimal ps-5">
            <li>
              {en ? 'Use the model units' : 'یکسان‌سازی با واحدهای رابطه'}
              {conversions.map((line, i) => (
                <div key={i} dir="ltr">
                  {line}
                </div>
              ))}
              <p className="ifi-hint">
                {ref
                  ? en
                    ? ref.en
                    : ref.fa
                  : generic && !calc.workedExample
                    ? en
                      ? dimensions.summaryEn
                      : dimensions.summaryFa
                    : en
                      ? 'Check the stated input units. No independent dimensional check for this model.'
                      : 'واحدهای مشخص‌شده را بررسی کن. برای این مدل کنترل ابعادی مستقل انجام نشده است.'}
              </p>
            </li>
            {root && (
              <li>
                {en ? 'Bisect the interval' : 'دونیم‌سازی بازه'}
                {root.steps.map((line, i) => (
                  <div dir="ltr" key={i}>
                    {line}
                  </div>
                ))}
              </li>
            )}
            <li>
              {en ? 'Substitute in the original equation' : 'جایگذاری در رابطهٔ اصلی'}
              <div className="overflow-x-auto py-1" dir="ltr">
                <StaticKatex tex={calc.equationTex} />
              </div>
              {calc.inputs.map((f) => (
                <div key={f.key} dir="ltr">
                  <StaticKatex tex={f.symbolTex} /> ≈ {show(inputs[f.key])} {displayUnit(f.unit)}
                </div>
              ))}
            </li>
            {!!steps?.length && (
              <li>
                {en ? 'Evaluate in order' : 'محاسبه به ترتیب عملگرها'}
                {steps.map((line, i) => (
                  <div dir="ltr" key={i}>
                    {line}
                  </div>
                ))}
              </li>
            )}
            <li>
              {en ? 'Check the output' : 'کنترل خروجی'}
              {ref && (
                <p className="ifi-hint">
                  {unitCheck
                    ? en
                      ? 'Recalculation in coherent SI units agrees.'
                      : 'محاسبهٔ دوباره با واحدهای هماهنگ SI همین نتیجه را می‌دهد.'
                    : en
                      ? 'Unit check failed. Review the scales.'
                      : 'کنترل واحدها ناموفق بود. مقیاس‌ها را بررسی کن.'}
                </p>
              )}
              <div dir="ltr">
                <StaticKatex tex={result.outputSymbolTex} /> ≈ {show(result.value!)}{' '}
                {displayUnit(result.unit)}
              </div>
            </li>
          </ol>
        </details>
      )}
      {ref && (
        <details className="ifi-working">
          <summary>{en ? 'Faculty benchmark and reading' : 'نمونهٔ کنترل دانشکده و منبع درسی'}</summary>
          <p>{en ? ref.en : ref.fa}</p>
          <p dir="ltr">{ref.source}</p>
          <div dir="ltr">
            {calc.inputs.map((f) => (
              <div key={f.key}>
                <StaticKatex tex={f.symbolTex} /> = {ref.inputs[f.key]} {f.unit}
              </div>
            ))}
            <strong>
              <StaticKatex tex={sample.outputSymbolTex} /> = {ref.expected} {displayUnit(ref.unit)}
            </strong>
          </div>
          <button
            type="button"
            className="ifi-link"
            onClick={() =>
              setValues(Object.fromEntries(Object.entries(ref.inputs).map(([k, v]) => [k, String(v)])))
            }
          >
            {en ? 'Load benchmark inputs' : 'بارگذاری داده‌های نمونه'}
          </button>
        </details>
      )}
      {!generic && result?.valid && result.interpretationFa && (
        <details open={detail} onToggle={(e) => setDetail(e.currentTarget.open)}>
          <summary className="font-bold cursor-pointer py-2">
            {en ? 'Interpret the result' : 'تفسیر نتیجه'}
          </summary>
          <PopupMathText text={en ? result.interpretationEn : result.interpretationFa} />
        </details>
      )}
    </div>
  );
}
