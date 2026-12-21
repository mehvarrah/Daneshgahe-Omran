import { compileUnivariate, latinDigits, parseFormulaNumber } from './scalar_algebra';

type Fn = (x: number) => number;
export type NumericResult = { value: number; steps: string[] };
export const show = (x: number) => String(+x.toPrecision(10));

/** Require a bracket and a small forward residual. Interval width alone would accept a pole. */
export function solveInterval(fn: Fn, target: number, a: number, b: number): NumericResult | null {
  if (![target, a, b, b - a].every(Number.isFinite) || a >= b) return null;
  const residual = (x: number) => fn(x) - target;
  let left = residual(a),
    right = residual(b);
  if (![left, right].every(Number.isFinite) || left === right) return null;
  if (Math.sign(left) === Math.sign(right)) return null;
  if (a < 0 && b > 0 && residual(0) === 0) return { value: 0, steps: ['f(0) − y = 0'] };
  const steps = ['f(' + show(a) + ') − y = ' + show(left), 'f(' + show(b) + ') − y = ' + show(right)];
  const scale = Math.max(Math.abs(target), Math.min(Math.abs(left), Math.abs(right)));
  for (let i = 0; i < 128; i++) {
    const x = left === 0 ? a : right === 0 ? b : a + (b - a) / 2;
    const r = residual(x);
    if (!Number.isFinite(r)) return null;
    if (i < 3) steps.push('x' + (i + 1) + ' = ' + show(x) + ',  f(x) − y = ' + show(r));
    if (
      r === 0 ||
      (Math.abs(r) <= 1e-10 * Math.min(scale, Math.abs(target) || 1) &&
        b - a <= 1e-11 * Math.max(Math.abs(x), Number.MIN_VALUE))
    ) {
      steps.push('[' + show(a) + ', ' + show(b) + '] → ' + show(x), 'f(x) − y = ' + show(r));
      return { value: x, steps };
    }
    if (x === a || x === b) break;
    if (Math.sign(r) === Math.sign(left)) {
      a = x;
      left = r;
    } else {
      b = x;
      right = r;
    }
  }
  return null;
}

/** One-sided slopes must agree too, otherwise |x| at zero looks differentiable. */
export function derivative(fn: Fn, x: number): NumericResult | null {
  if (!Number.isFinite(x)) return null;
  const y = fn(x),
    steps: string[] = [];
  let previous = NaN;
  for (let i = 0; i < 10; i++) {
    const h = (Math.max(1, Math.abs(x)) * 1e-3) / 2 ** i;
    const l = (y - fn(x - h)) / h,
      r = (fn(x + h) - y) / h;
    const value = (l + r) / 2;
    if (!Number.isFinite(value)) return null;
    steps.push('h = ' + show(h) + ',  [f(x+h) − f(x−h)] / (2h) ≈ ' + show(value));
    const tol = Math.max(1, Math.abs(value));
    if (Math.abs(value - previous) <= 1e-9 * tol && Math.abs(l - r) <= 1e-4 * tol) return { value, steps };
    previous = value;
  }
  return null;
}

/** Composite Simpson with a second, non-dyadic grid to reduce sampling aliasing. */
export function integral(fn: Fn, a: number, b: number): NumericResult | null {
  if (![a, b, b - a, fn(a), fn(b)].every(Number.isFinite)) return null;
  const steps: string[] = [];
  function estimate(n: number) {
    const h = (b - a) / n;
    let sum = fn(a) + fn(b);
    for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * fn(a + i * h);
    return (sum * h) / 3;
  }
  let previous = NaN;
  for (let n = 16; n <= 4096; n *= 2) {
    const value = estimate(n);
    if (!Number.isFinite(value)) return null;
    steps.push('n = ' + n + ',  S ≈ ' + show(value));
    const tolerance = 1e-8 * Math.max(1, Math.abs(value));
    if (Math.abs(value - previous) <= tolerance && Math.abs(estimate(n + 2) - value) <= tolerance)
      return { value, steps };
    previous = value;
  }
  return null;
}

export function compileFunction(raw: string): Fn | null {
  // Plain keyboard input and a subset of TeX, using only the existing safe parser.
  if (raw.length > 160 || /[=;]|\\(?:degree|percent|expconstant)|\\approx/.test(raw)) return null;
  const tex = latinDigits(raw)
    .replace(/(?<![\\A-Za-z])(sin|cos|tan|ln|exp|sqrt|abs|log|pi)(?![A-Za-z])/g, '\\$1')
    .replace(/\^([+-]?\d+(?:\.\d+)?)/g, '^{$1}');
  return compileUnivariate(tex);
}

export function readMatrix(raw: string) {
  return raw
    .trim()
    .split(/[;\n]/)
    .map((row) =>
      row
        .trim()
        .split(/[\s,،]+/)
        .map(parseFormulaNumber)
    );
}

/** Only import a complete numeric matrix, never a factor of a product such as k[K]. */
export function lessonMatrix(tex: string) {
  const literal = tex
    .trim()
    .match(/^(?:(?:[A-Za-z]|\\mathbf\{[A-Za-z]\})\s*=\s*)?\\begin\{([bp]?matrix)\}([\s\S]+?)\\end\{\1\}$/);
  if (!literal) return null;
  const rows = literal[2].split('\\\\').map((row) => row.split('&').map(parseFormulaNumber));
  if (
    rows.length < 2 ||
    rows.length > 6 ||
    rows.some((row) => row.length !== rows.length || !row.every(Number.isFinite))
  )
    return null;
  return rows.map((r) => r.join(' ')).join('\n');
}

/** Partial pivoting on a copy. Optional last column is b in Ax=b. */
export function eliminate(rows: number[][], system: boolean) {
  const n = rows.length;
  if (n < 2 || n > 6 || rows.some((r) => r.length !== n + Number(system) || !r.every(Number.isFinite)))
    return null;
  const m = rows.map((r) => r.slice()),
    steps: string[] = [];
  const scale = Math.max(...m.flatMap((r) => r.slice(0, n).map(Math.abs)));
  let determinant = 1;
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let j = i + 1; j < n; j++) if (Math.abs(m[j][i]) > Math.abs(m[p][i])) p = j;
    if (m[p][i] === 0) {
      if (system) return null;
      steps.push('pivot ' + (i + 1) + ' = 0');
      return { determinant: 0, steps, solution: [] };
    }
    if (Math.abs(m[p][i]) <= 1e-12 * scale) return null;
    if (p !== i) {
      [m[i], m[p]] = [m[p], m[i]];
      determinant *= -1;
      steps.push('R' + (i + 1) + ' ↔ R' + (p + 1));
    }
    const pivot = m[i][i];
    determinant *= pivot;
    steps.push('pivot ' + (i + 1) + ' = ' + show(pivot));
    for (let j = i + 1; j < n; j++) {
      const ratio = m[j][i] / pivot;
      if (ratio === 0) continue;
      for (let k = i; k < m[j].length; k++) m[j][k] -= ratio * m[i][k];
      steps.push('R' + (j + 1) + ' ← R' + (j + 1) + ' − (' + show(ratio) + ') R' + (i + 1));
    }
  }
  if (!Number.isFinite(determinant) || determinant === 0) return null;
  const solution: number[] = [];
  if (system) {
    for (let i = n - 1; i >= 0; i--) {
      let v = m[i][n];
      for (let j = i + 1; j < n; j++) v -= solution[j] * m[i][j];
      solution[i] = v / m[i][i];
      steps.push('x' + (i + 1) + ' = ' + show(v) + ' / ' + show(m[i][i]) + ' ≈ ' + show(solution[i]));
    }
    const residual = Math.max(
      ...rows.map((row) => Math.abs(solution.reduce((s, x, i) => s + x * row[i], -row[n])))
    );
    if (!Number.isFinite(residual) || residual > 1e-8 * Math.max(1, ...rows.map((r) => Math.abs(r[n]))))
      return null;
    steps.push('‖Ax − b‖∞ = ' + show(residual));
  }
  return { determinant, steps, solution };
}

export function lessonFunction(tex: string) {
  const source = tex.trim().replace(/\\[,;! ]/g, ' ');
  const definite = source.match(
    /^\\int_(?:\{([+-]?[\d.]+)\}|(\d))\^(?:\{([+-]?[\d.]+)\}|(\d))\s*(.+?)\s*d\s*x$/
  );
  if (definite && compileFunction(definite[5])) {
    const a = definite[1] ?? definite[2],
      b = definite[3] ?? definite[4];
    if ([a, b].every((v) => Number.isFinite(parseFormulaNumber(v))))
      return { method: 'integral', expr: definite[5], a, b };
  }
  const derivative = source.match(/^\\(?:d?frac)\{d\}\{dx\}\s*(\(.+\)|\{.+\}|\[.+\])$/);
  if (derivative && compileFunction(derivative[1])) return { method: 'derivative', expr: derivative[1] };
  const equation = source.match(/^(?:[yf]\s*(?:\(\s*x\s*\))?)\s*=\s*(.+)$/);
  if (equation && compileFunction(equation[1])) return { method: 'derivative', expr: equation[1] };
  const sides = source.split('=');
  if (sides.length === 2 && /\bx\b/.test(source) && sides.every((s) => compileFunction(s))) {
    const expr = '(' + sides[0] + ')-(' + sides[1] + ')';
    if (compileFunction(expr)) return { method: 'root', expr };
  }
  return null;
}
