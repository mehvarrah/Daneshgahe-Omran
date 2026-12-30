/**
 * Pure, DOM-free Zero-Paper Mental Math & Engineering Unit Converter Engine.
 * Safe recursive-descent expression parser (ZERO eval / Function) supporting
 * Persian digits, Konkoor engineering constants, degree trig, fraction hints,
 * and instant SI/Konkoor unit conversions.
 */

export type EvalResult =
  | {
      ok: true;
      value: number;
      formatted: string;
      fractionHint: string | null;
    }
  | {
      ok: false;
      errorFa: string;
    };

export interface ExamConstantChip {
  id: string;
  label: string;
  insert: string;
  hintFa: string;
}

export const KONKOOR_CALC_CONSTANTS: readonly ExamConstantChip[] = [
  { id: 'pi2', label: 'π²≈10', insert: '9.8696', hintFa: 'تقریب کنکور: ۱۰' },
  { id: 'pi', label: 'π', insert: 'pi', hintFa: '۳٫۱۴۱۶' },
  { id: 'sqrt2', label: '√2', insert: 'sqrt(2)', hintFa: '۱٫۴۱۴' },
  { id: 'sqrt3', label: '√3', insert: 'sqrt(3)', hintFa: '۱٫۷۳۲' },
  { id: 'g', label: 'g', insert: '9.81', hintFa: '۹٫۸۱ m/s²' },
  { id: 'ln2', label: 'ln2', insert: 'ln(2)', hintFa: '۰٫۶۹۳' },
];

export type UnitFamilyId = 'stress' | 'moment' | 'inertia' | 'angle';

export interface UnitDefinition {
  id: string;
  label: string;
  /** Factor to convert 1 unit -> base unit of the family */
  toBase: number;
}

export interface UnitFamilyDefinition {
  id: UnitFamilyId;
  titleFa: string;
  konkoorTipFa: string;
  units: readonly UnitDefinition[];
}

export const ENGINEERING_UNIT_FAMILIES: readonly UnitFamilyDefinition[] = [
  {
    id: 'stress',
    titleFa: 'تنش و فشار',
    konkoorTipFa: 'قاعدهٔ طلایی بی‌قلم: ۱ MPa ≈ ۱۰ kgf/cm² = ۱۰۰۰ kPa = ۱ N/mm²',
    units: [
      { id: 'MPa', label: 'MPa (N/mm²)', toBase: 1_000_000 },
      { id: 'kgf_cm2', label: 'kgf/cm²', toBase: 98_066.5 },
      { id: 'kPa', label: 'kPa (kN/m²)', toBase: 1_000 },
      { id: 'Pa', label: 'Pa (N/m²)', toBase: 1 },
    ],
  },
  {
    id: 'moment',
    titleFa: 'لنگر خمشی',
    konkoorTipFa: 'برای تبدیل kN·m به N·mm شش صفر اضافه کن (×10⁶) · ۱ tonf·m ≈ ۱۰ kN·m',
    units: [
      { id: 'kNm', label: 'kN·m', toBase: 1_000 },
      { id: 'tonfm', label: 'tonf·m', toBase: 9_806.65 },
      { id: 'kgfm', label: 'kgf·m', toBase: 9.80665 },
      { id: 'Nmm', label: 'N·mm', toBase: 0.001 },
    ],
  },
  {
    id: 'inertia',
    titleFa: 'ممان اینرسی (I)',
    konkoorTipFa: 'هر ۱ متر = ۱۰۰ سانتی‌متر ⇒ ۱ m⁴ = 10⁸ cm⁴ = 10¹² mm⁴',
    units: [
      { id: 'cm4', label: 'cm⁴', toBase: 1e-8 },
      { id: 'mm4', label: 'mm⁴', toBase: 1e-12 },
      { id: 'm4', label: 'm⁴', toBase: 1 },
    ],
  },
  {
    id: 'angle',
    titleFa: 'زاویه',
    konkoorTipFa: '۱۸۰° = π رادیان · ۳۰°=π/۶ · ۴۵°=π/۴ · ۶۰°=π/۳ · ۱ rad ≈ ۵۷٫۳°',
    units: [
      { id: 'deg', label: 'درجه (°)', toBase: Math.PI / 180 },
      { id: 'rad', label: 'رادیان (rad)', toBase: 1 },
    ],
  },
];

const PERSIAN_DIGIT_MAP: Record<string, string> = {
  '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
  '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
  '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
  '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
};

export function normalizeMathInput(raw: string): string {
  let out = raw.replace(/[۰-۹٠-٩]/g, (ch) => PERSIAN_DIGIT_MAP[ch] ?? ch);
  out = out
    .replace(/[٫،]/g, '.')
    .replace(/[×·✕]/g, '*')
    .replace(/[÷]/g, '/')
    .replace(/[−–—]/g, '-')
    .replace(/π/g, 'pi')
    .replace(/√\s*\(/g, 'sqrt(')
    .replace(/√\s*([0-9]+(?:\.[0-9]+)?)/g, 'sqrt($1)')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3');
  return out.trim();
}

type Token =
  | { type: 'num'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: '+' | '-' | '*' | '/' | '^' }
  | { type: 'lparen' }
  | { type: 'rparen' };

function tokenize(expr: string): Token[] | null {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let start = i;
      let dotCount = 0;
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        if (expr[i] === '.') dotCount += 1;
        i += 1;
      }
      if (dotCount > 1) return null;
      const numStr = expr.slice(start, i);
      if (numStr === '.') return null;
      // Optional scientific notation e.g. 1e-4 or 2.5e6
      if (i < expr.length && (expr[i] === 'e' || expr[i] === 'E')) {
        const next = expr[i + 1];
        const next2 = expr[i + 2];
        if (
          (next && /[0-9]/.test(next)) ||
          ((next === '+' || next === '-') && next2 && /[0-9]/.test(next2))
        ) {
          i += 1;
          if (expr[i] === '+' || expr[i] === '-') i += 1;
          while (i < expr.length && /[0-9]/.test(expr[i])) i += 1;
        }
      }
      const value = Number(expr.slice(start, i));
      if (!Number.isFinite(value)) return null;
      tokens.push({ type: 'num', value });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      const start = i;
      while (i < expr.length && /[a-zA-Z]/.test(expr[i])) i += 1;
      tokens.push({ type: 'ident', value: expr.slice(start, i).toLowerCase() });
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({ type: 'op', value: ch });
      i += 1;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i += 1;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i += 1;
      continue;
    }
    return null;
  }

  // Insert implicit multiplication: e.g. 2pi, 3(4+1), (2)(3), pi(2)
  const expanded: Token[] = [];
  for (let idx = 0; idx < tokens.length; idx += 1) {
    const cur = tokens[idx];
    const prev = expanded[expanded.length - 1];
    if (prev) {
      const prevEndsValue =
        prev.type === 'num' ||
        prev.type === 'rparen' ||
        (prev.type === 'ident' && (prev.value === 'pi' || prev.value === 'e' || prev.value === 'g'));
      const curStartsValue =
        cur.type === 'lparen' || cur.type === 'ident' || cur.type === 'num';
      if (prevEndsValue && curStartsValue) {
        expanded.push({ type: 'op', value: '*' });
      }
    }
    expanded.push(cur);
  }
  return expanded;
}

const FUNCTIONS = new Set(['sqrt', 'abs', 'sin', 'cos', 'tan', 'ln', 'log']);

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

/**
 * Approximates a decimal value as a clean Konkoor fraction (denominator 2..24)
 * when within 1e-3 relative/absolute tolerance.
 */
export function approximateSimpleFraction(value: number): string | null {
  if (!Number.isFinite(value) || Math.abs(value) < 1e-9 || Math.abs(value) > 100) {
    return null;
  }
  if (Math.abs(value - Math.round(value)) < 1e-9) {
    return null; // Already an integer
  }
  const sign = value < 0 ? '-' : '';
  const absVal = Math.abs(value);
  let bestNum = 0;
  let bestDen = 1;
  let bestErr = Infinity;

  for (let den = 2; den <= 24; den += 1) {
    const num = Math.round(absVal * den);
    if (num === 0) continue;
    const err = Math.abs(absVal - num / den);
    if (err < bestErr) {
      bestErr = err;
      bestNum = num;
      bestDen = den;
    }
  }
  if (bestErr <= 0.0025 && bestDen > 1) {
    const d = gcd(bestNum, bestDen);
    const n = bestNum / d;
    const q = bestDen / d;
    if (q > 1) {
      const prefix = bestErr < 1e-9 ? '=' : '≈';
      return `${prefix} ${sign}${n}/${q}`;
    }
  }
  return null;
}

export function formatCalcNumber(value: number): string {
  if (!Number.isFinite(value)) return '∞';
  const cleaned = Math.abs(value) < 1e-12 ? 0 : value;
  const abs = Math.abs(cleaned);
  if (abs !== 0 && (abs >= 1e7 || abs < 1e-4)) {
    return cleaned.toExponential(4).replace(/\.?0+e/, 'e');
  }
  const rounded = Number(cleaned.toFixed(6));
  return String(rounded);
}

export function evaluateMentalExpression(rawInput: string): EvalResult {
  const normalized = normalizeMathInput(rawInput);
  if (!normalized) {
    return { ok: false, errorFa: 'عبارتی وارد نشده است.' };
  }
  const tokens = tokenize(normalized);
  if (!tokens || tokens.length === 0) {
    return { ok: false, errorFa: 'عبارت نامعتبر است.' };
  }

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseAddSub(): number {
    let left = parseMulDiv();
    while (true) {
      const tok = peek();
      if (tok && tok.type === 'op' && (tok.value === '+' || tok.value === '-')) {
        consume();
        const right = parseMulDiv();
        left = tok.value === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  function parseMulDiv(): number {
    let left = parsePower();
    while (true) {
      const tok = peek();
      if (tok && tok.type === 'op' && (tok.value === '*' || tok.value === '/')) {
        consume();
        const right = parsePower();
        if (tok.value === '/') {
          if (Math.abs(right) < 1e-15) {
            throw new Error('تقسیم بر صفر ممکن نیست.');
          }
          left = left / right;
        } else {
          left = left * right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  function parsePower(): number {
    const base = parseUnary();
    const tok = peek();
    if (tok && tok.type === 'op' && tok.value === '^') {
      consume();
      const exp = parsePower(); // right-associative: 2^3^2 = 512
      return Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    const tok = peek();
    if (tok && tok.type === 'op' && (tok.value === '+' || tok.value === '-')) {
      consume();
      const val = parseUnary();
      return tok.value === '-' ? -val : val;
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    const tok = peek();
    if (!tok) throw new Error('عبارت ناقص است.');

    if (tok.type === 'num') {
      consume();
      return tok.value;
    }

    if (tok.type === 'ident') {
      consume();
      if (tok.value === 'pi') return Math.PI;
      if (tok.value === 'e') return Math.E;
      if (tok.value === 'g') return 9.81;

      if (FUNCTIONS.has(tok.value)) {
        const next = peek();
        if (!next || next.type !== 'lparen') {
          throw new Error(`پس از ${tok.value} پرانتز لازم است.`);
        }
        consume();
        const arg = parseAddSub();
        const close = peek();
        if (!close || close.type !== 'rparen') {
          throw new Error('پرانتز بسته نشده است.');
        }
        consume();

        switch (tok.value) {
          case 'sqrt':
            if (arg < 0) throw new Error('رادیکال عدد منفی تعریف نشده است.');
            return Math.sqrt(arg);
          case 'abs':
            return Math.abs(arg);
          case 'sin':
            return Math.sin((arg * Math.PI) / 180);
          case 'cos':
            return Math.cos((arg * Math.PI) / 180);
          case 'tan':
            return Math.tan((arg * Math.PI) / 180);
          case 'ln':
            if (arg <= 0) throw new Error('لگاریتم فقط برای عدد مثبت است.');
            return Math.log(arg);
          case 'log':
            if (arg <= 0) throw new Error('لگاریتم فقط برای عدد مثبت است.');
            return Math.log10(arg);
        }
      }
      throw new Error(`شناسهٔ ناشناخته: ${tok.value}`);
    }

    if (tok.type === 'lparen') {
      consume();
      const val = parseAddSub();
      const close = peek();
      if (!close || close.type !== 'rparen') {
        throw new Error('پرانتز بسته نشده است.');
      }
      consume();
      return val;
    }

    throw new Error('ساختار عبارت نادرست است.');
  }

  try {
    const value = parseAddSub();
    if (pos !== tokens.length) {
      return { ok: false, errorFa: 'عبارت اضافی یا پرانتز نامتوازن دارد.' };
    }
    if (!Number.isFinite(value)) {
      return { ok: false, errorFa: 'حاصل عدد حقیقی متناهی نیست.' };
    }
    return {
      ok: true,
      value,
      formatted: formatCalcNumber(value),
      fractionHint: approximateSimpleFraction(value),
    };
  } catch (err) {
    return {
      ok: false,
      errorFa: err instanceof Error ? err.message : 'خطا در محاسبه.',
    };
  }
}

export interface UnitConversionRow {
  unitId: string;
  label: string;
  value: number;
  formatted: string;
}

export function convertEngineeringUnit(
  familyId: UnitFamilyId,
  fromUnitId: string,
  rawValue: number
): UnitConversionRow[] {
  const family = ENGINEERING_UNIT_FAMILIES.find((f) => f.id === familyId);
  if (!family || !Number.isFinite(rawValue)) return [];
  const source = family.units.find((u) => u.id === fromUnitId) ?? family.units[0];
  const baseVal = rawValue * source.toBase;
  return family.units.map((u) => {
    const converted = baseVal / u.toBase;
    return {
      unitId: u.id,
      label: u.label,
      value: converted,
      formatted: formatCalcNumber(converted),
    };
  });
}

export interface QuickCheatGroup {
  id: string;
  titleFa: string;
  items: readonly { labelFa: string; expr: string }[];
}

export const ZERO_PAPER_CHEAT_GROUPS: readonly QuickCheatGroup[] = [
  {
    id: 'beams',
    titleFa: 'تیر و سازه',
    items: [
      { labelFa: 'حداکثر لنگر تیر ساده (بار گسترده)', expr: 'M_{\\max}=\\frac{qL^2}{8}' },
      { labelFa: 'حداکثر لنگر تیر ساده (بار متمرکز وسط)', expr: 'M_{\\max}=\\frac{PL}{4}' },
      { labelFa: 'حداکثر لنگر طره (بار گسترده)', expr: 'M_{\\max}=\\frac{qL^2}{2}' },
      { labelFa: 'خیز وسط تیر ساده (بار گسترده)', expr: '\\Delta=\\frac{5qL^4}{384EI}' },
      { labelFa: 'بار بحرانی اویلر', expr: 'P_{cr}=\\frac{\\pi^2 EI}{(KL)^2}' },
      { labelFa: 'حداکثر برش مقطع مستطیلی', expr: '\\tau_{\\max}=\\frac{3V}{2bh}' },
    ],
  },
  {
    id: 'math',
    titleFa: 'ریاضی و لاپلاس',
    items: [
      { labelFa: 'لاپلاس نمایی', expr: '\\mathcal{L}\\{e^{at}\\}=\\frac{1}{s-a}' },
      { labelFa: 'لاپلاس سینوس و کسینوس', expr: '\\mathcal{L}\\{\\sin\\omega t\\}=\\frac{\\omega}{s^2+\\omega^2}' },
      { labelFa: 'جمع و ضرب مقادیر ویژه', expr: '\\sum\\lambda_i=\\mathrm{tr}(A),\\quad \\prod\\lambda_i=\\det(A)' },
      { labelFa: 'تابع گاما', expr: '\\Gamma(n)=(n-1)!,\\quad \\Gamma(\\tfrac{1}{2})=\\sqrt{\\pi}' },
    ],
  },
  {
    id: 'geotech',
    titleFa: 'خاک و سیالات',
    items: [
      { labelFa: 'رابطهٔ پوکی و تخلخل', expr: 'e=\\frac{n}{1-n},\\quad n=\\frac{e}{1+e}' },
      { labelFa: 'گرادیان بحرانی جوشش', expr: 'i_c=\\frac{G_s-1}{1+e}' },
      { labelFa: 'ضریب فشار خاک رنکین', expr: 'K_a=\\tan^2(45^\\circ-\\tfrac{\\phi}{2})' },
      { labelFa: 'عدد فرود (کانال مستطیلی)', expr: 'Fr=\\frac{V}{\\sqrt{gy}}' },
    ],
  },
];
