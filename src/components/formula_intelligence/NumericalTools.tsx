import { useState } from 'react';
import {
  compileFunction,
  derivative,
  integral,
  lessonMatrix,
  lessonFunction,
  readMatrix,
  eliminate,
  show,
  solveInterval,
} from '../../lib/formula_intelligence/numerical_methods';
import { parseFormulaNumber } from '../../lib/formula_intelligence/scalar_algebra';

interface Props {
  tex: string;
  en: boolean;
  autoOpen: boolean;
}
export function NumericalTools({ tex, en, autoOpen }: Props) {
  const matrix = lessonMatrix(tex);
  const formula = lessonFunction(tex);
  const methods = [
    ['derivative', 'Derivative', 'مشتق'],
    ['integral', 'Integral', 'انتگرال'],
    ['root', 'Root', 'ریشه'],
    ['matrix', 'Determinant', 'دترمینان'],
    ['system', 'Linear system', 'دستگاه خطی'],
  ];
  const initial = matrix
    ? 'matrix'
    : (formula?.method ??
      (/\\int/.test(tex)
        ? 'integral'
        : /\\mathbf|matrix|\\begin\{cases/.test(tex)
          ? 'system'
          : 'derivative'));
  const [method, setMethod] = useState(initial);
  const [expr, setExpr] = useState(formula?.expr ?? 'x^2-2');
  const [a, setA] = useState(formula?.a ?? '0');
  const [b, setB] = useState(formula?.b ?? '2');
  const [point, setPoint] = useState('2');
  const [entries, setEntries] = useState({ matrix: matrix ?? '2 -1\n-1 2', system: '2 -1 3\n-1 2 0' });
  const [open, setOpen] = useState(
    autoOpen && !!(matrix || formula || /\\int|\\mathbf|matrix|\\frac\{d/.test(tex))
  );
  const [edited, setEdited] = useState(false);
  const system = method === 'system';
  const table = method === 'matrix' || system;
  const rows = entries[system ? 'system' : 'matrix'];
  const model = !table && open ? compileFunction(expr) : null;
  const l = parseFormulaNumber(a),
    r = parseFormulaNumber(b);
  const scalar = model
    ? method === 'derivative'
      ? derivative(model, parseFormulaNumber(point))
      : method === 'root'
        ? solveInterval(model, 0, l, r)
        : integral(model, l, r)
    : null;
  const linear = table && open ? eliminate(readMatrix(rows), system) : null;
  const steps = linear?.steps ?? scalar?.steps;
  const answer = linear
    ? system
      ? 'x ≈ (' + linear.solution.map(show).join(', ') + ')'
      : 'det A ≈ ' + show(linear.determinant)
    : scalar
      ? { derivative: 'f′(x)', integral: '∫ f(x) dx', root: 'x' }[method] + ' ≈ ' + show(scalar.value)
      : null;
  const imported = table ? !!matrix && !system : !!formula;
  const field = (label: string, value: string, set: (v: string) => void, numeric = true) => (
    <label className="block min-w-0">
      {label}
      <span className="ifi-field" dir="ltr">
        <input
          inputMode={numeric ? 'decimal' : 'text'}
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(e) => {
            set(e.target.value);
            setEdited(true);
          }}
        />
      </span>
    </label>
  );
  return (
    <details className="ifi-working mt-4" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        {en ? 'Numerical tools · calculus and matrices' : 'ابزار عددی · مشتق، انتگرال، ریشه و ماتریس'}
      </summary>
      {open && (
        <div className="space-y-3">
          <div className="ifi-strip" role="group" aria-label={en ? 'Method' : 'روش حل'}>
            {methods.map(([id, english, fa]) => (
              <button
                type="button"
                key={id}
                aria-pressed={method === id}
                data-testid={'ifi-method-' + id}
                onClick={() => setMethod(id)}
              >
                {en ? english : fa}
              </button>
            ))}
          </div>
          <p className="ifi-hint">
            {edited
              ? en
                ? 'Using the entries below.'
                : 'محاسبه با داده‌های زیر انجام می‌شود.'
              : imported
                ? en
                  ? 'Copied from the lesson. Check the method, point and bounds before using the result.'
                  : 'از رابطهٔ درس گرفته شده است. روش، نقطه و کران‌ها را پیش از استفاده بررسی کن.'
                : en
                  ? 'Separate practice example. Replace the sample with your own data.'
                  : 'این مثال تمرینی مستقل از رابطهٔ درس است. داده‌های خودت را جایگزین کن.'}
          </p>
          {table ? (
            <label className="block">
              {system
                ? en
                  ? 'Augmented matrix [A | b], last column is b'
                  : 'ماتریس افزودهٔ دستگاه، ستون آخر مقادیر سمت راست است'
                : en
                  ? 'Square matrix A'
                  : 'ماتریس مربعی A'}
              <textarea
                dir="ltr"
                rows={Math.max(3, Math.min(6, rows.split('\n').length))}
                maxLength={500}
                value={rows}
                onChange={(e) => {
                  setEntries({ ...entries, [method]: e.target.value });
                  setEdited(true);
                }}
              />
              <span className="ifi-hint">
                {en
                  ? '2–6 rows. Separate columns with spaces and rows with new lines. Use consistent units.'
                  : '۲ تا ۶ سطر. ستون‌ها را با فاصله و سطرها را با کلید ورود جدا کن. واحدها را یکسان بگیر.'}
              </span>
            </label>
          ) : (
            <>
              {field(method === 'root' ? 'f(x) = 0' : 'f(x)', expr, setExpr, false)}
              <p className="ifi-hint">
                {en
                  ? 'One variable x, radians, consistent units. Examples'
                  : 'فقط متغیر x، زاویه برحسب رادیان و واحدهای یکسان. نمونه‌ها'}{' '}
                <bdi dir="ltr">3*x^2 + sin(x), sqrt(x)</bdi>
              </p>
              {method === 'derivative' ? (
                field(en ? 'Point x' : 'نقطهٔ x', point, setPoint)
              ) : (
                <div className="ifi-fields">
                  {field(en ? 'From a' : 'از a', a, setA)}
                  {field(en ? 'To b' : 'تا b', b, setB)}
                </div>
              )}
            </>
          )}
          <div role="status" data-testid="ifi-numeric-answer" className="ifi-result" data-error={!answer}>
            {answer ? (
              <bdi dir="ltr">{answer}</bdi>
            ) : table ? (
              en ? (
                'Check dimensions and numbers. Singular or ill-conditioned systems cannot be solved.'
              ) : (
                'ابعاد و اعداد را بررسی کن. دستگاه تکین یا بدشرط قابل حل نیست.'
              )
            ) : !model ? (
              en ? (
                'Use a supported expression in x.'
              ) : (
                'عبارت مجاز برحسب x وارد کن.'
              )
            ) : method === 'root' ? (
              en ? (
                'Choose increasing bounds with opposite function signs.'
              ) : (
                'کران‌ها را صعودی و با علامت مخالف تابع انتخاب کن.'
              )
            ) : en ? (
              'Check the domain, inputs and convergence.'
            ) : (
              'دامنه، داده‌ها و همگرایی را بررسی کن.'
            )}
          </div>
          <p className="ifi-hint">
            {table
              ? en
                ? 'Gaussian elimination with partial pivoting'
                : 'حذف گاوسی با محورگیری جزئی'
              : method === 'derivative'
                ? en
                  ? 'Central difference for smooth functions.'
                  : 'تفاضل مرکزی برای توابع هموار.'
                : method === 'integral'
                  ? en
                    ? 'Composite Simpson for smooth functions on a finite interval.'
                    : 'سیمپسون مرکب برای توابع هموار روی بازهٔ محدود.'
                  : en
                    ? 'Bisection for one root of a continuous function.'
                    : 'دونیم‌سازی برای یک ریشهٔ تابع پیوسته.'}
          </p>
          {steps && (
            <details>
              <summary>{en ? 'Show steps' : 'نمایش مراحل'}</summary>
              {steps.map((line, i) => (
                <div dir="ltr" key={i}>
                  {line}
                </div>
              ))}
            </details>
          )}
        </div>
      )}
    </details>
  );
}
