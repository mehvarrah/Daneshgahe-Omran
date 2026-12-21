import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { QuickCalcDefinition } from '../../lib/formula_intelligence/quick_calculator';
import { parseFormulaNumber } from '../../lib/formula_intelligence/scalar_algebra';
import { StaticKatex, PopupMathText } from './FormulaMarkup';

interface Props {
  calc: QuickCalcDefinition;
  en: boolean;
  values: Record<string, string>;
  setValues: (values: Record<string, string>) => void;
}

export function FormulaValues({ calc, en, values, setValues }: Props) {
  const [detail, setDetail] = useState(false);
  const generic = calc.mode === 'generic_algebraic';
  const num: Record<string, number> = {};
  const problems: Record<string, string> = {};
  for (const field of calc.inputs) {
    const value = parseFormulaNumber(values[field.key] ?? String(field.defaultValue));
    num[field.key] = value;
    if (!Number.isFinite(value)) problems[field.key] = en ? 'Enter a valid number' : 'عدد معتبر وارد کن';
    else if (field.positiveOnly && value <= 0)
      problems[field.key] = en ? 'Must be positive' : 'باید مثبت باشد';
    else if (field.min !== undefined && value < field.min)
      problems[field.key] = (en ? 'Minimum ' : 'حداقل ') + field.min;
    else if (field.max !== undefined && value > field.max)
      problems[field.key] = (en ? 'Maximum ' : 'حداکثر ') + field.max;
  }
  const result = Object.keys(problems).length ? null : calc.evaluate(num);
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
      {generic && calc.inputs.length > 0 && (
        <p className="ifi-hint">
          {en ? 'Keep all units consistent.' : 'واحدها را هماهنگ وارد کن.'}
          {/\\(?:sin|cos|tan)(?![a-z])/i.test(calc.equationTex) &&
            (en
              ? ' Angles are in radians unless ° is shown.'
              : ' زاویه‌ها بر حسب رادیان‌اند مگر اینکه علامت درجه آمده باشد.')}
        </p>
      )}
      <div
        data-testid="ifi-calc-output"
        aria-live="polite"
        aria-atomic="true"
        className="ifi-result"
        data-error={!result?.valid}
      >
        {result?.valid ? (
          <>
            <span>
              <PopupMathText text={en ? result.outputLabelEn : result.outputLabelFa} />
            </span>
            <div
              className="flex items-center justify-center flex-wrap gap-2 font-bold text-xl mt-1"
              dir="ltr"
            >
              <StaticKatex tex={result.outputSymbolTex} /> = <output>{result.formattedValue}</output>
              {result.unit && (
                <bdi className="text-base">{en && result.unit === 'بی‌بعد' ? 'unitless' : result.unit}</bdi>
              )}
            </div>
          </>
        ) : (
          <PopupMathText
            text={
              (en ? result?.errorEn : result?.errorFa) ??
              (en ? 'Check the highlighted inputs.' : 'ورودی‌های مشخص‌شده را بررسی کن.')
            }
          />
        )}
      </div>
      <div className="ifi-fields">
        {calc.inputs.map((f) => (
          <label key={f.key} className="min-w-0 flex flex-col gap-1">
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
                data-testid={'ifi-calc-input-' + f.key}
                aria-invalid={!!problems[f.key]}
                value={values[f.key] ?? String(f.defaultValue)}
                onChange={(e) => setValues({ ...values, [f.key]: e.currentTarget.value })}
                onFocus={(e) => e.currentTarget.select()}
              />
              {f.unit && <bdi>{en && f.unit === 'بی‌بعد' ? 'unitless' : f.unit}</bdi>}
            </span>
            {problems[f.key] && (
              <span className="text-sm text-red-700 dark:text-red-300">{problems[f.key]}</span>
            )}
          </label>
        ))}
      </div>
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
