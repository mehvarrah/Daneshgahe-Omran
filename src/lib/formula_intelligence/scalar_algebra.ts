/** Input fields accept either keyboard, including Persian decimals and scientific notation. */
export function latinDigits(value: string) {
  return value
    .replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) & 15))
    .replace(/٫/g, '.')
    .replace(/[−–]/g, '-');
}
export function parseFormulaNumber(raw: string): number {
  const s = latinDigits(raw.trim()).replace(/,/g, '.');
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(s)) return NaN;
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

type AlgToken = { type: 'num' | 'var' | 'op' | 'lp' | 'rp' | 'fn'; val: string };
type Scalar = (values: Record<string, number>) => number;
const greek =
  /^\\(?:alpha|beta|gamma|delta|epsilon|varepsilon|zeta|eta|theta|vartheta|iota|kappa|lambda|mu|nu|xi|rho|varrho|sigma|tau|upsilon|phi|varphi|chi|psi|omega|Gamma|Delta|Theta|Lambda|Xi|Pi|Sigma|Upsilon|Phi|Psi|Omega)$/;
const functions: Record<string, (n: number) => number> = {
  abs: Math.abs,
  sqrt: Math.sqrt,
  ln: Math.log,
  log: Math.log10,
  exp: Math.exp,
  sin: Math.sin,
  cos: Math.cos,
  tan: (x) => (Math.abs(Math.cos(x)) < 1e-14 ? NaN : Math.tan(x)),
  arcsin: Math.asin,
  arccos: Math.acos,
  arctan: Math.atan,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
};
const number = (n: number): AlgToken => ({ type: 'num', val: String(n) });
const op = (val: string): AlgToken => ({ type: 'op', val });
const lp: AlgToken = { type: 'lp', val: '(' },
  rp: AlgToken = { type: 'rp', val: ')' };
const grouped = (a: AlgToken[]) => [lp, ...a, rp];
function invalid(): never {
  throw new SyntaxError('Unsupported scalar expression');
}

/** Only an explicit subset of TeX is numeric. Never drop unrecognized commands or branches. */
function scan(tex: string) {
  const source = latinDigits(tex)
    .replace(/\\(?:left|right|displaystyle|textstyle|quad|qquad)(?![a-zA-Z])|\\[,;:! ]/g, ' ')
    .replace(/\\(?:cdot|times|div|lvert|rvert)(?![a-zA-Z])|[×·÷]/g, (s) =>
      s.endsWith('vert') ? '|' : s === '\\div' || s === '÷' ? '/' : '*'
    )
    .replace(/\\mathrm\{e\}/g, '\\expconstant ')
    .replace(/\\(?:mathrm|text)\{([a-zA-Z]+)\}/g, (m, s, off, src) =>
      src.slice(0, off).match(/_\{?\s*$/) ? s : m
    )
    .replace(/\^(?:\{\\circ\}|\\circ(?![A-Za-z]))|°/g, '\\degree ')
    .replace(/\\%/g, '\\percent ')
    .trim();
  if (!source || source.length > 600 || /(?:^|[^\\A-Za-z])[a-z]{3,}(?![a-zA-Z}])/.test(source)) invalid();
  // Ordinary derivatives are not multiplication by a variable called d.
  if (/d\s*(?:[a-zA-Z]|\\[a-zA-Z]+)\s*\/\s*d\s*(?:[a-zA-Z]|\\[a-zA-Z]+)|\^\{\(\d+\)\}/.test(source))
    invalid();
  // Indexed histories denote functions of time, never multiplication by t.
  if (/(?:E_[KMPSDIY]|f_[IDS]|P_[Dd]|V_b|u\^t)\s*\(\s*t\s*\)/.test(source)) invalid();
  const inputs = new Map<string, string>();
  let i = 0;
  const space = () => {
    while (i < source.length && /\s/.test(source[i])) i++;
  };
  function argument(depth: number): AlgToken[] {
    space();
    if (source[i] === '{') return atom(depth + 1);
    // TeX takes just one token for an unbraced argument.
    if (i >= source.length) invalid();
    if (/[0-9]/.test(source[i])) return [number(+source[i++])];
    return atom(depth + 1);
  }
  function atom(depth: number): AlgToken[] {
    if (depth > 32 || i >= source.length) invalid();
    const c = source[i];
    if ('({[|'.includes(c)) {
      i++;
      const end = ')}]|'['({[|'.indexOf(c)];
      const list = read(depth + 1, end);
      return c === '|' ? [{ type: 'fn', val: 'abs' }, ...grouped(list)] : grouped(list);
    }
    const num = source.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/)?.[0];
    if (num) {
      i += num.length;
      if (source[i] === '.') invalid();
      return [number(+num)];
    }
    const name = source.slice(i).match(/^\\[A-Za-z]+|^[A-Za-z]|^π/)?.[0];
    if (!name) invalid();
    i += name.length;
    if (/^\\[dt]?frac$/.test(name)) {
      const a = argument(depth),
        b = argument(depth);
      return grouped([...grouped(a), op('/'), ...grouped(b)]);
    }
    if (name === '\\pi' || name === 'π') return [number(Math.PI)];
    if (name === '\\expconstant' || (name === 'e' && source.slice(i).trimStart().startsWith('^')))
      return [number(Math.E)];
    if (name === '\\degree' || name === '\\percent')
      return [number(name === '\\degree' ? Math.PI / 180 : 0.01)];
    if (name.startsWith('\\') && Object.hasOwn(functions, name.slice(1))) {
      const fn = name.slice(1);
      space();
      let base = 0,
        power: AlgToken[] = [];
      if (fn === 'sqrt' && source[i] === '[') {
        const index = source.slice(i).match(/^\[(\d+)\]/);
        if (!index || +index[1] < 2 || +index[1] > 99) invalid();
        i += index[0].length;
        return [{ type: 'fn', val: 'root' + index[1] }, ...grouped(argument(depth))];
      }
      if (fn === 'log' && source[i] === '_') {
        const sub = source.slice(i).match(/^_(?:\{(\d+)\}|(\d))/);
        if (!sub) invalid();
        base = Number(sub[1] ?? sub[2]);
        if (base <= 1) invalid();
        i += sub[0].length;
      }
      if (fn !== 'sqrt' && source[i] === '^') {
        i++;
        power = argument(depth);
        if (power.some((t) => t.val === '-')) invalid(); // inverse or reciprocal is ambiguous
      }
      space();
      const delimited = '({['.includes(source[i]);
      const arg = fn === 'sqrt' ? argument(depth) : atom(depth + 1);
      if (fn !== 'sqrt' && !delimited) {
        space();
        if (source.startsWith('\\degree', i)) {
          arg.push(op('*'), number(Math.PI / 180));
          i += '\\degree'.length;
          space();
        }
        // Unparenthesized products such as sin 2x have ambiguous scope.
        if (i < source.length && !'+-*/)]}|'.includes(source[i])) invalid();
      }
      const call: AlgToken[] = [{ type: 'fn', val: base ? 'log' + base : fn }, ...grouped(arg)];
      return power.length ? grouped([...call, op('^'), ...grouped(power)]) : call;
    }
    let symbol = name;
    if (/^\\(?:bar|hat|tilde|overline)$/.test(name)) {
      space();
      const accent = source.slice(i).match(/^(?:\{([A-Za-z]|\\[a-zA-Z]+)\}|([A-Za-z]|\\[a-zA-Z]+))/);
      if (!accent) invalid();
      const base = accent[1] ?? accent[2];
      if (base.length > 1 && !greek.test(base)) invalid();
      symbol += '{' + base + '}';
      i += accent[0].length;
    } else if (name.length > 1 && !greek.test(name)) invalid();
    if (name === '\\Delta' && /^ *[A-Za-z]/.test(source.slice(i))) {
      space();
      symbol += ' ' + source[i++];
    }
    space();
    if (source[i] === "'") {
      symbol += "'";
      i++;
    }
    if (source[i] === '_') {
      const sub = source.slice(i).match(/^_(?:\{([a-zA-Z0-9,]+|\\[a-zA-Z]+)\}|([a-zA-Z0-9]|\\[a-zA-Z]+))/);
      if (!sub) invalid();
      const value = sub[1] ?? sub[2];
      if (value.startsWith('\\') && !greek.test(value) && !['\\max', '\\min'].includes(value)) invalid();
      symbol += '_' + (value.length === 1 ? value : '{' + value + '}');
      i += sub[0].length;
    }
    if (source[i] === "'") {
      symbol += "'";
      i++;
    }
    if (/^[fghpuxyvwm]$/.test(symbol) && /^\s*\(\s*[a-zA-Z]\s*\)/.test(source.slice(i))) invalid();
    const key = symbol.replace(/^\\/, 'G_').replace(/[{}]/g, '').replace(/ /g, '_').replace(/\\/g, 'g_');
    if (inputs.has(key) && inputs.get(key) !== symbol) invalid();
    inputs.set(key, symbol);
    return [{ type: 'var', val: key }];
  }
  function read(depth: number, end = '') {
    const result: AlgToken[] = [];
    let denominator = false;
    space();
    while (i < source.length && source[i] !== end) {
      if ('+-*/^'.includes(source[i])) {
        if (source[i] !== '^') denominator = source[i] === '/';
        result.push(op(source[i++]));
        if (result.at(-1)?.val === '^') result.push(...grouped(argument(depth)));
      } else {
        const prev = result.at(-1);
        const part = atom(depth);
        if (prev && prev.type !== 'op') {
          // a/bc can mean either a/(bc) or (a/b)c. Require grouping.
          if (denominator) invalid();
          if (prev.type === 'num' && part[0].type === 'num' && /[\d.]$/.test(source.slice(0, i))) invalid();
          result.push(op('*'));
        }
        result.push(...part);
      }
      space();
    }
    if (end) {
      if (source[i] !== end) invalid();
      i++;
    }
    if (result.length === 0) invalid();
    return result;
  }
  const tokens = read(0);
  return { tokens, inputs };
}

function compile(tokens: AlgToken[], trace?: string[]): Scalar {
  const format = (n: number) => String(+n.toPrecision(10));
  function step(operator: string, value: number, a: number, b?: number) {
    if (trace) {
      const term =
        b === undefined
          ? operator + '(' + format(a) + ')'
          : format(a) + ' ' + operator + ' (' + format(b) + ')';
      trace.push(term + ' ≈ ' + format(value));
    }
    return value;
  }
  if (tokens.length > 1024) invalid();
  let i = 0;
  function primary(): Scalar {
    const token = tokens[i++];
    if (!token) invalid();
    const { type, val } = token;
    if (type === 'num') return () => Number(val);
    if (type === 'var') return (v) => (Object.hasOwn(v, val) ? v[val] : NaN);
    if (type === 'lp') {
      const expr = sum();
      if (tokens[i++]?.type !== 'rp') invalid();
      return expr;
    }
    if (type === 'fn') {
      const arg = primary();
      if (/^root\d+$/.test(val)) {
        const n = +val.slice(4);
        return (v) => {
          const x = arg(v);
          return step(val, x < 0 && n % 2 === 1 ? -Math.pow(-x, 1 / n) : Math.pow(x, 1 / n), x);
        };
      }
      if (/^log\d+$/.test(val))
        return (v) => {
          const a = arg(v);
          return step(val, Math.log(a) / Math.log(+val.slice(3)), a);
        };
      if (!Object.hasOwn(functions, val)) invalid();
      return (v) => {
        const a = arg(v);
        return step(val, functions[val](a), a);
      };
    }
    invalid();
  }
  function unary(): Scalar {
    if (tokens[i]?.val === '+' || tokens[i]?.val === '-') {
      const sign = tokens[i++].val === '-' ? -1 : 1,
        rhs = unary();
      return (v) => {
        const a = rhs(v);
        return sign === 1 ? a : step('−', -a, a);
      };
    }
    const left = primary();
    if (tokens[i]?.val !== '^') return left;
    i++;
    const right = unary();
    return (v) => {
      const a = left(v),
        b = right(v);
      return !Number.isFinite(a) || !Number.isFinite(b) || (a === 0 && b === 0)
        ? NaN
        : step('^', Math.pow(a, b), a, b);
    };
  }
  function product(): Scalar {
    let expr = unary();
    while (tokens[i]?.val === '*' || tokens[i]?.val === '/') {
      const left = expr,
        op = tokens[i++].val,
        right = unary();
      expr = (v) => {
        const a = left(v),
          b = right(v);
        return !Number.isFinite(a) || !Number.isFinite(b)
          ? NaN
          : step(op, op === '*' ? a * b : b === 0 ? NaN : a / b, a, b);
      };
    }
    return expr;
  }
  function sum(): Scalar {
    let expr = product();
    while (tokens[i]?.val === '+' || tokens[i]?.val === '-') {
      const left = expr,
        op = tokens[i++].val,
        right = product();
      expr = (v) => {
        const a = left(v),
          b = right(v);
        return step(op, op === '+' ? a + b : a - b, a, b);
      };
    }
    return expr;
  }
  const expr = sum();
  if (i !== tokens.length) invalid();
  return expr;
}

export function evaluateSafeAlgebraTokens(tokens: AlgToken[], values: Record<string, number>) {
  try {
    return compile(tokens)(values);
  } catch {
    return NaN;
  }
}
export function compileScalarEquation(tex: string) {
  const parts = tex.replace(/\\approx(?![A-Za-z])/g, '=').split('=');
  if (parts.length !== 2) return null;
  try {
    const lhs = parts[0].trim(),
      rhs = parts[1].trim();
    const target = scan(lhs).tokens;
    if (target.length !== 1 || target[0].type !== 'var') return null;
    const { tokens, inputs } = scan(rhs);
    if (inputs.size > 12 || inputs.has(target[0].val)) return null;
    // A standalone assigned number is data, not a calculator.
    if (!inputs.size && tokens.length === 1) return null;
    const evaluate = compile(tokens);
    function steps(values: Record<string, number>) {
      const trace: string[] = [];
      compile(tokens, trace)(values);
      return trace;
    }
    return { lhs, rhs, inputs, evaluate, steps };
  } catch {
    return null;
  }
}

/** Editable single-variable functions can also be constants. */
export function compileUnivariate(tex: string) {
  try {
    const { inputs, tokens } = scan(tex);
    if ([...inputs.keys()].some((k) => k !== 'x')) return null;
    const evaluate = compile(tokens);
    return (x: number) => evaluate({ x });
  } catch {
    return null;
  }
}
