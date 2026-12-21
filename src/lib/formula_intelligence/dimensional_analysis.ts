/**
 * Automatic Dimensional Consistency Engine for Interactive Formula Intelligence (IFI)
 *
 * Parses SI base dimension vectors (M: Mass, L: Length, T: Time, Theta: Temperature)
 * from verified symbol contexts and evaluates both LHS and RHS of any LaTeX equation
 * (including additive homogeneity checks across sums like m·ü + c·u̇ + k·u = p(t)).
 *
 * Strict Anti-Hallucination Policy:
 *  - Never guesses or invents dimensions for unverified symbols.
 *  - If any participating term has an unverified symbol, marks the equation `incomplete`
 *    and explicitly reports which symbols lack verified dimensional metadata.
 */

import { checkWorkedArithmetic, type ArithmeticCheck } from './worked_arithmetic';
import { compileScalarEquation } from './scalar_algebra';
import { unitAt } from './engineering_units';
import { resolveSymbolExplanation } from './context_and_explanation';
import { parseFormulaAst } from './formula_ast_parser';
import type { FormulaContextInput, ParsedFormulaResult, ParsedFormulaToken } from './types';

export interface DimensionVector {
  M: number; // Mass [M]
  L: number; // Length [L]
  T: number; // Time [T]
  Theta: number; // Temperature [Θ]
}

export type DimensionalStatus =
  | 'consistent'
  | 'mismatch'
  | 'expression_only'
  | 'incomplete';

export interface DimensionalTermBreakdown {
  side: 'lhs' | 'rhs' | 'expr';
  tex: string;
  dimension: DimensionVector | null;
  formattedDimension: string;
  physicalQuantityFa: string | null;
  physicalQuantityEn: string | null;
  missingSymbols: string[];
}

export interface DimensionalSymbolEntry {
  tex: string;
  canonicalKey: string;
  nameFa: string;
  nameEn: string;
  units: string | null;
  dimension: DimensionVector | null;
  formattedDimension: string;
  verified: boolean;
}

export interface DimensionalAnalysisReport {
  status: DimensionalStatus;
  hasEquation: boolean;
  lhsTex: string | null;
  rhsTex: string | null;
  lhsDimension: DimensionVector | null;
  rhsDimension: DimensionVector | null;
  lhsFormatted: string;
  rhsFormatted: string;
  lhsQuantityFa: string | null;
  lhsQuantityEn: string | null;
  rhsQuantityFa: string | null;
  rhsQuantityEn: string | null;
  additiveHomogeneous: boolean;
  terms: DimensionalTermBreakdown[];
  symbols: DimensionalSymbolEntry[];
  missingSymbols: string[];
  summaryFa: string;
  summaryEn: string;
  arithmetic?: ArithmeticCheck;
  noteFa?: string;
  noteEn?: string;
}

const ZERO_DIM: DimensionVector = { M: 0, L: 0, T: 0, Theta: 0 };
const EPS = 1e-6;

export function addDim(a: DimensionVector, b: DimensionVector): DimensionVector {
  return {
    M: a.M + b.M,
    L: a.L + b.L,
    T: a.T + b.T,
    Theta: a.Theta + b.Theta,
  };
}

export function subDim(a: DimensionVector, b: DimensionVector): DimensionVector {
  return {
    M: a.M - b.M,
    L: a.L - b.L,
    T: a.T - b.T,
    Theta: a.Theta - b.Theta,
  };
}

export function scaleDim(a: DimensionVector, factor: number): DimensionVector {
  return {
    M: a.M * factor,
    L: a.L * factor,
    T: a.T * factor,
    Theta: a.Theta * factor,
  };
}

export function dimsEqual(a: DimensionVector, b: DimensionVector): boolean {
  return (
    Math.abs(a.M - b.M) < EPS &&
    Math.abs(a.L - b.L) < EPS &&
    Math.abs(a.T - b.T) < EPS &&
    Math.abs(a.Theta - b.Theta) < EPS
  );
}

export function isDimensionless(d: DimensionVector): boolean {
  return dimsEqual(d, ZERO_DIM);
}

const SUP_DIGITS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '-': '⁻',
  '.': '·',
  '/': '⁄',
};

function toSuperscriptNum(n: number): string {
  const rounded = Math.abs(n - Math.round(n)) < 1e-4 ? String(Math.round(n)) : n.toFixed(2).replace(/\.?0+$/, '');
  return rounded
    .split('')
    .map((ch) => SUP_DIGITS[ch] ?? ch)
    .join('');
}

export function formatDimensionVector(d: DimensionVector | null): string {
  if (!d) return '—';
  const parts: string[] = [];
  const entries: [string, number][] = [
    ['M', d.M],
    ['L', d.L],
    ['T', d.T],
    ['Θ', d.Theta],
  ];
  for (const [sym, exp] of entries) {
    if (Math.abs(exp) < EPS) continue;
    if (Math.abs(exp - 1) < EPS) parts.push(sym);
    else parts.push(`${sym}${toSuperscriptNum(exp)}`);
  }
  return parts.length > 0 ? parts.join('·') : '1';
}

const KNOWN_QUANTITIES: readonly { dim: DimensionVector; fa: string; en: string }[] = [
  { dim: { M: 0, L: 0, T: 0, Theta: 0 }, fa: 'کمیت بی‌بعد (نسبت / زاویه / کرنش)', en: 'Dimensionless (ratio / angle / strain)' },
  { dim: { M: 1, L: 0, T: 0, Theta: 0 }, fa: 'جرم (kg)', en: 'Mass (kg)' },
  { dim: { M: 0, L: 1, T: 0, Theta: 0 }, fa: 'طول / جابه‌جایی (m)', en: 'Length / Displacement (m)' },
  { dim: { M: 0, L: 0, T: 1, Theta: 0 }, fa: 'زمان / دوره تناوب (s)', en: 'Time / Period (s)' },
  { dim: { M: 0, L: 0, T: -1, Theta: 0 }, fa: 'فرکانس / فرکانس زاویه‌ای (1/s یا rad/s)', en: 'Frequency (1/s or rad/s)' },
  { dim: { M: 0, L: 1, T: -1, Theta: 0 }, fa: 'سرعت (m/s)', en: 'Velocity (m/s)' },
  { dim: { M: 0, L: 1, T: -2, Theta: 0 }, fa: 'شتاب (m/s²)', en: 'Acceleration (m/s²)' },
  { dim: { M: 1, L: 1, T: -2, Theta: 0 }, fa: 'نیرو (N = kg·m/s²)', en: 'Force (N = kg·m/s²)' },
  { dim: { M: 1, L: 1, T: -1, Theta: 0 }, fa: 'تکانه / ضربه (N·s)', en: 'Impulse / Momentum (N·s)' },
  { dim: { M: 1, L: 2, T: -2, Theta: 0 }, fa: 'لنگر خمشی / گشتاور / انرژی (N·m یا J)', en: 'Moment / Torque / Energy (N·m or J)' },
  { dim: { M: 1, L: -1, T: -2, Theta: 0 }, fa: 'تنش / فشار / مدول الاستیسیته (Pa = N/m²)', en: 'Stress / Pressure / Modulus (Pa)' },
  { dim: { M: 1, L: 0, T: -2, Theta: 0 }, fa: 'سختی فنر (N/m)', en: 'Stiffness (N/m)' },
  { dim: { M: 1, L: 0, T: -1, Theta: 0 }, fa: 'ضریب میرایی ویسکوز (N·s/m)', en: 'Viscous Damping (N·s/m)' },
  { dim: { M: 1, L: -3, T: 0, Theta: 0 }, fa: 'چگالی جرمی (kg/m³)', en: 'Mass Density (kg/m³)' },
  { dim: { M: 1, L: -2, T: -2, Theta: 0 }, fa: 'وزن مخصوص (N/m³)', en: 'Unit Weight (N/m³)' },
  { dim: { M: 0, L: 2, T: 0, Theta: 0 }, fa: 'مساحت مقطع (m²)', en: 'Area (m²)' },
  { dim: { M: 0, L: 3, T: 0, Theta: 0 }, fa: 'حجم / اساس مقطع / ممان اول سطح (m³)', en: 'Volume / Section Modulus / Q (m³)' },
  { dim: { M: 0, L: 4, T: 0, Theta: 0 }, fa: 'ممان اینرسی سطح (m⁴)', en: 'Moment of Inertia (m⁴)' },
  { dim: { M: 0, L: -1, T: 0, Theta: 0 }, fa: 'انحنا (1/m)', en: 'Curvature (1/m)' },
  { dim: { M: 0, L: 2, T: -1, Theta: 0 }, fa: 'ضریب تحکیم / ویسکوزیته سینماتیکی (m²/s)', en: 'Consolidation / Diffusivity (m²/s)' },
  { dim: { M: 0, L: 3, T: -1, Theta: 0 }, fa: 'دبی حجمی جریان (m³/s)', en: 'Volumetric Flow Rate (m³/s)' },
  { dim: { M: 1, L: 3, T: -2, Theta: 0 }, fa: 'سختی خمشی EI (N·m²)', en: 'Flexural Rigidity EI (N·m²)' },
  { dim: { M: 1, L: -1, T: -1, Theta: 0 }, fa: 'ویسکوزیته دینامیکی (Pa·s)', en: 'Dynamic Viscosity (Pa·s)' },
  { dim: { M: 1, L: 2, T: -3, Theta: 0 }, fa: 'توان مکانیکی (W = J/s)', en: 'Mechanical Power (W = J/s)' },
  { dim: { M: 0, L: 6, T: 0, Theta: 0 }, fa: 'ثابت تابیدگی مقطع C_w (m⁶)', en: 'Warping Constant C_w (m⁶)' },
  { dim: { M: 0, L: 0, T: 0, Theta: 1 }, fa: 'دما / تغییر دما (°C یا K)', en: 'Temperature (K or °C)' },
  { dim: { M: 0, L: 0, T: 0, Theta: -1 }, fa: 'ضریب انبساط حرارتی (1/°C)', en: 'Thermal Expansion Coeff. (1/K)' },
];

export function describePhysicalQuantity(d: DimensionVector | null): { fa: string; en: string } | null {
  if (!d) return null;
  const hit = KNOWN_QUANTITIES.find((q) => dimsEqual(q.dim, d));
  return hit ? { fa: hit.fa, en: hit.en } : null;
}

const UNICODE_SUP_TO_ASCII: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁻': '-',
  '⁄': '/',
};

/**
 * Parses a verified dimension string such as "M·L⁻¹·T⁻²", "L⁴", "T·L⁻¹/³", "Θ⁻¹", or "1".
 */
export function parseDimensionString(raw: string | undefined | null): DimensionVector | null {
  if (!raw) return null;
  // Take primary part before any Persian "یا" / English "or" / parenthetical alternative
  const primary = raw
    .split(/\s*(?:\(|یا|\bor\b|,)\s*/i)[0]
    .trim();
  if (!primary) return null;
  if (primary === '1' || primary === '—' || primary === '-') return { ...ZERO_DIM };

  // Normalize unicode superscripts and middle dots
  const normalized = primary
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁄]/g, (ch) => UNICODE_SUP_TO_ASCII[ch] ?? ch)
    .replace(/·|\*|×|\s+/g, ' ')
    .replace(/\u2212/g, '-')
    .trim();

  const vec: DimensionVector = { ...ZERO_DIM };
  const parts = normalized.split(/\s+/).filter(Boolean);
  let matchedAny = false;

  for (const part of parts) {
    const m = part.match(/^(M|L|T|Θ|Theta)(?:\^?(-?\d+(?:\.\d+)?(?:\/\d+)?))?$/);
    if (!m) return null;
    matchedAny = true;
    const axis = m[1];
    let exp = 1;
    if (m[2]) {
      if (m[2].includes('/')) {
        const [num, den] = m[2].split('/').map(Number);
        if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null;
        exp = num / den;
      } else {
        exp = Number(m[2]);
        if (!Number.isFinite(exp)) return null;
      }
    }
    if (axis === 'M') vec.M += exp;
    else if (axis === 'L') vec.L += exp;
    else if (axis === 'T') vec.T += exp;
    else vec.Theta += exp;
  }

  return matchedAny ? vec : null;
}

// -----------------------------------------------------------------------------
// Pure Recursive-Descent LaTeX Dimensional Expression Evaluator
// -----------------------------------------------------------------------------

interface DimEvalResult {
  dim: DimensionVector | null;
  missing: string[];
  additiveOk: boolean;
  terms: { tex: string; dim: DimensionVector | null; missing: string[] }[];
}

function readBracedArg(src: string, pos: number): { inner: string; nextPos: number } | null {
  let i = pos;
  while (i < src.length && /\s/.test(src[i])) i++;
  if (i >= src.length) return null;
  if (src[i] === '{') {
    let depth = 0;
    const start = i + 1;
    for (let j = i; j < src.length; j++) {
      if (src[j] === '\\') {
        j++;
        continue;
      }
      if (src[j] === '{') depth++;
      else if (src[j] === '}') {
        depth--;
        if (depth === 0) {
          return { inner: src.slice(start, j), nextPos: j + 1 };
        }
      }
    }
    return { inner: src.slice(start), nextPos: src.length };
  }
  // Single command or single char
  if (src[i] === '\\') {
    let j = i + 1;
    while (j < src.length && /[A-Za-z]/.test(src[j])) j++;
    return { inner: src.slice(i, j), nextPos: j };
  }
  return { inner: src[i], nextPos: i + 1 };
}

/**
 * Splits a LaTeX expression at top-level binary `+` or `-` (excluding leading unary signs
 * and anything inside braces, parens, brackets, or \left...\right).
 */
function splitTopLevelSumTerms(expr: string): string[] {
  const s = expr.trim();
  if (!s) return [];
  const terms: string[] = [];
  let brace = 0;
  let paren = 0;
  let bracket = 0;
  let start = 0;
  let i = 0;

  while (i < s.length) {
    if (s[i] === '\\') {
      if (s.startsWith('\\left', i) && !/[A-Za-z]/.test(s[i + 5] || '')) {
        paren++;
        i += 6;
        continue;
      }
      if (s.startsWith('\\right', i) && !/[A-Za-z]/.test(s[i + 6] || '')) {
        paren = Math.max(0, paren - 1);
        i += 7;
        continue;
      }
      if (s.startsWith('\\pm', i) && brace === 0 && paren === 0 && bracket === 0) {
        const piece = s.slice(start, i).trim();
        if (piece) terms.push(piece);
        i += 3;
        start = i;
        continue;
      }
      i += 2;
      continue;
    }

    const ch = s[i];
    if (ch === '{') brace++;
    else if (ch === '}') brace = Math.max(0, brace - 1);
    else if (ch === '(') paren++;
    else if (ch === ')') paren = Math.max(0, paren - 1);
    else if (ch === '[') bracket++;
    else if (ch === ']') bracket = Math.max(0, bracket - 1);
    else if ((ch === '+' || ch === '-') && brace === 0 && paren === 0 && bracket === 0) {
      const before = s.slice(start, i).trim();
      // Only split if this is a binary operator (not leading unary sign or after *, /, ^, _)
      if (before && !/[*^_/(,]$/.test(before)) {
        terms.push(before);
        start = i + 1;
      }
    }
    i++;
  }

  const tail = s.slice(start).trim();
  if (tail) terms.push(tail);
  return terms;
}

/**
 * Extracts independent clauses separated by top-level implications (\implies, \Rightarrow, \iff, \xrightarrow)
 * or top-level commas/semicolons so multi-step derivations analyze their primary equation cleanly.
 */
function extractTopLevelClauses(rawTex: string): string[] {
  const tex = rawTex.replace(/\\'/g, "'").trim();
  const clauses: string[] = [];
  let brace = 0;
  let paren = 0;
  let env = 0;
  let start = 0;
  let i = 0;

  const clauseSeps = ['\\Longleftrightarrow', '\\Longrightarrow', '\\Rightarrow', '\\implies', '\\iff', '\\xrightarrow'];

  while (i < tex.length) {
    if (tex.startsWith('\\begin{', i)) {
      env++;
      i += 7;
      continue;
    }
    if (tex.startsWith('\\end{', i)) {
      env = Math.max(0, env - 1);
      i += 5;
      continue;
    }
    if (tex[i] === '\\') {
      if (brace === 0 && paren === 0 && env === 0) {
        let matched = false;
        for (const sep of clauseSeps) {
          if (tex.startsWith(sep, i) && !/[A-Za-z]/.test(tex[i + sep.length] || '')) {
            const piece = tex.slice(start, i).trim();
            if (piece) clauses.push(piece);
            i += sep.length;
            if (sep === '\\xrightarrow') {
              const label = readBracedArg(tex, i);
              if (label) i = label.nextPos;
            }
            start = i;
            matched = true;
            break;
          }
        }
        if (matched) continue;
      }
      i += 2;
      continue;
    }
    if (tex[i] === '{') brace++;
    else if (tex[i] === '}') brace = Math.max(0, brace - 1);
    else if (tex[i] === '(' || tex[i] === '[') paren++;
    else if (tex[i] === ')' || tex[i] === ']') paren = Math.max(0, paren - 1);
    else if ((tex[i] === ',' || tex[i] === ';') && brace === 0 && paren === 0 && env === 0) {
      const piece = tex.slice(start, i).trim();
      if (piece) clauses.push(piece);
      start = i + 1;
    }
    i++;
  }
  const tail = tex.slice(start).trim();
  if (tail) clauses.push(tail);
  return clauses;
}

function splitSingleClauseSides(tex: string): { lhs: string; rhs: string } | null {
  let brace = 0;
  let paren = 0;
  let env = 0;
  let i = 0;
  while (i < tex.length) {
    if (tex.startsWith('\\begin{', i)) {
      env++;
      i += 7;
      continue;
    }
    if (tex.startsWith('\\end{', i)) {
      env = Math.max(0, env - 1);
      i += 5;
      continue;
    }
    if (tex[i] === '\\') {
      if (brace === 0 && paren === 0 && env === 0) {
        for (const rel of ['\\approx', '\\equiv', '\\leq', '\\geq', '\\le', '\\ge', '\\neq', '\\ne', '\\ll', '\\gg', '\\sim']) {
          if (tex.startsWith(rel, i) && !/[A-Za-z]/.test(tex[i + rel.length] || '')) {
            const lhs = tex.slice(0, i).trim();
            const rhs = tex.slice(i + rel.length).trim();
            const rhsOnly = splitFirstClauseBeforeRel(rhs);
            if (lhs && rhsOnly) return { lhs, rhs: rhsOnly };
          }
        }
      }
      i += 2;
      continue;
    }
    if (tex[i] === '{') brace++;
    else if (tex[i] === '}') brace = Math.max(0, brace - 1);
    else if (tex[i] === '(' || tex[i] === '[') paren++;
    else if (tex[i] === ')' || tex[i] === ']') paren = Math.max(0, paren - 1);
    else if ((tex[i] === '=' || tex[i] === '<' || tex[i] === '>') && brace === 0 && paren === 0 && env === 0) {
      const lhs = tex.slice(0, i).trim();
      const rhs = tex.slice(i + 1).trim();
      // If chained equalities like "a = b = c", compare the first two complete sides
      const rhsOnly = splitFirstClauseBeforeRel(rhs);
      if (lhs && rhsOnly) return { lhs, rhs: rhsOnly };
    }
    i++;
  }
  return null;
}

/**
 * Splits a LaTeX equation at the primary top-level relation (`=`, `\approx`, `\le`, `\ge`, `<`, `>`),
 * cleanly isolating the first equation clause in multi-clause expressions (`a = b, \; c = d` or `A \implies B`).
 */
function splitEquationSides(rawTex: string): { lhs: string; rhs: string } | null {
  const clauses = extractTopLevelClauses(rawTex);
  for (const clause of clauses) {
    const split = splitSingleClauseSides(clause);
    if (split) return split;
  }
  return null;
}

function splitFirstClauseBeforeRel(s: string): string {
  let brace = 0;
  let paren = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\') {
      if (brace === 0 && paren === 0) {
        for (const rel of ['\\approx', '\\equiv', '\\leq', '\\geq', '\\le', '\\ge', '\\neq', '\\ne', '\\ll', '\\gg']) {
          if (s.startsWith(rel, i) && !/[A-Za-z]/.test(s[i + rel.length] || '')) {
            return s.slice(0, i).trim();
          }
        }
      }
      i++;
      continue;
    }
    if (s[i] === '{') brace++;
    else if (s[i] === '}') brace = Math.max(0, brace - 1);
    else if (s[i] === '(' || s[i] === '[') paren++;
    else if (s[i] === ')' || s[i] === ']') paren = Math.max(0, paren - 1);
    else if ((s[i] === '=' || s[i] === '<' || s[i] === '>') && brace === 0 && paren === 0) {
      return s.slice(0, i).trim();
    }
  }
  return s.trim();
}

function parseNumericExponent(raw: string): number | null {
  const clean = raw.replace(/^\s*\{|\}\s*$/g, '').trim();
  if (/^[+-]?\d+(?:\.\d+)?$/.test(clean)) return Number(clean);
  const fracMatch = clean.match(/^([+-]?\d+)\s*\/\s*(\d+)$/);
  if (fracMatch) return Number(fracMatch[1]) / Number(fracMatch[2]);
  const texFrac = clean.match(/^\\(?:d|t)?frac\{([+-]?\d+)\}\{(\d+)\}$/);
  if (texFrac) return Number(texFrac[1]) / Number(texFrac[2]);
  return null;
}

function stripOuterParens(s: string): string {
  let cur = s.trim();
  while (cur.startsWith('\\left(') && cur.endsWith('\\right)')) {
    cur = cur.slice(6, -7).trim();
  }
  while (cur.startsWith('\\left[') && cur.endsWith('\\right]')) {
    cur = cur.slice(6, -7).trim();
  }
  while (cur.startsWith('(') && cur.endsWith(')')) {
    let depth = 0;
    let wrapsAll = true;
    for (let i = 0; i < cur.length; i++) {
      if (cur[i] === '(') depth++;
      else if (cur[i] === ')') depth--;
      if (depth === 0 && i < cur.length - 1) {
        wrapsAll = false;
        break;
      }
    }
    if (!wrapsAll) break;
    cur = cur.slice(1, -1).trim();
  }
  return cur;
}

const TRANSCENDENTAL_FNS = new Set([
  '\\sin',
  '\\cos',
  '\\tan',
  '\\cot',
  '\\sec',
  '\\csc',
  '\\arcsin',
  '\\arccos',
  '\\arctan',
  '\\sinh',
  '\\cosh',
  '\\tanh',
  '\\ln',
  '\\log',
  '\\exp',
]);

const SKIP_FORMATTING_CMDS = new Set([
  '\\,',
  '\\;',
  '\\:',
  '\\!',
  '\\ ',
  '\\%',
  '\\quad',
  '\\qquad',
  '\\displaystyle',
  '\\textstyle',
  '\\limits',
  '\\nolimits',
  '\\cdot',
  '\\times',
  '\\left',
  '\\right',
  '\\big',
  '\\Big',
  '\\bigg',
  '\\Bigg',
  '\\bigl',
  '\\bigr',
  '\\Bigl',
  '\\Bigr',
  '\\|',
  '\\lvert',
  '\\rvert',
  '\\lVert',
  '\\rVert',
  '\\{',
  '\\}',
  '\\dots',
  '\\cdots',
  '\\ldots',
  '\\circ',
  '\\degree',
]);

const RECOGNIZED_TEXT_ACRONYMS = new Set([
  'FS', 'SF', 'Re', 'Fr', 'PGA', 'PGV', 'PGD', 'SSD', 'SPI', 'CPI', 'EV', 'PV', 'AC', 'TF', 'OCR',
]);

function evaluateProductTermDim(
  termTex: string,
  symbolDimMap: Map<string, DimensionVector | null>
): { dim: DimensionVector | null; missing: string[]; additiveOk: boolean } {
  const s = termTex.replace(/\\'/g, "'").trim().replace(/^[+-]\s*/, '');
  if (!s) return { dim: { ...ZERO_DIM }, missing: [], additiveOk: true };
  let additiveOk = true;
  function nested(inner: string) {
    const result = evaluateExpressionDim(inner, symbolDimMap);
    if (!result.additiveOk) additiveOk = false;
    return result;
  }

  let acc: DimensionVector = { ...ZERO_DIM };
  const missing: string[] = [];
  let divNext = false;
  let i = 0;

  const combine = (d: DimensionVector | null) => {
    if (!d) return;
    acc = divNext ? subDim(acc, d) : addDim(acc, d);
    divNext = false;
  };

  const applyExponentIfPresent = (baseDim: DimensionVector | null): DimensionVector | null => {
    let k = i;
    while (k < s.length && /\s/.test(s[k])) k++;
    if (s[k] === '^') {
      const arg = readBracedArg(s, k + 1);
      if (arg) {
        const expNum = parseNumericExponent(arg.inner);
        if (expNum !== null) {
          i = arg.nextPos;
          return baseDim ? scaleDim(baseDim, expNum) : null;
        }
        // Non-numeric superscript (e.g. e^{-\zeta\omega_n t} or u^t)
        i = arg.nextPos;
        return baseDim;
      }
    }
    return baseDim;
  };

  // Detect function application parentheses like p(t), u(t), h(t-\tau) so (t) isn't multiplied as L*T!
  const skipFunctionCallArgIfApplied = (symbolKey: string) => {
    const FUNCTION_LIKE = new Set(['u', '\\dot{u}', '\\ddot{u}', '\\ddot{u}_g', 'u_g', 'u^t', 'p', 'h', 'f', 'R_d', 'R_v', 'R_a', 'T_F', 'V', 'M', 'y', '\\phi', '\\varphi', '\\psi']);
    const transient = /^(?:f_[IDS]|E_[KMPSDIY]|P_[Dd]|V_b|u_i)$/.test(symbolKey);
    if (!FUNCTION_LIKE.has(symbolKey) && !transient) return;
    let k = i;
    while (k < s.length && /\s/.test(s[k])) k++;
    if (s[k] === '(') {
      let depth = 0;
      let j = k;
      while (j < s.length) {
        if (s[j] === '(') depth++;
        else if (s[j] === ')') {
          depth--;
          if (depth === 0) {
            const inner = s.slice(k + 1, j).trim();
            if (transient && inner !== 't' && inner !== '0') return;
            // Only skip if inner looks like independent argument (t, x, \tau, t-\tau, r, \beta, \omega)
            if (/^(?:t|x|\\tau|t\s*-\s*\\tau|r|\\beta|\\omega|\\omega_n|0)$/.test(inner)) {
              i = j + 1;
            }
            return;
          }
        }
        j++;
      }
    }
  };

  while (i < s.length) {
    if (/\s/.test(s[i])) {
      i++;
      continue;
    }

    if (s[i] === '/') {
      divNext = true;
      i++;
      continue;
    }

    if (s[i] === '%' || s[i] === '*' || s[i] === '·' || s[i] === '×') {
      i++;
      continue;
    }

    // Numeric literal (dimensionless)
    if (/[0-9]/.test(s[i])) {
      while (i < s.length && /[0-9.]/.test(s[i])) i++;
      combine(applyExponentIfPresent({ ...ZERO_DIM }));
      continue;
    }

    // Parenthesized or bracketed group
    if (s[i] === '(' || s[i] === '[' || s[i] === '{' || s.startsWith('\\left(', i) || s.startsWith('\\left[', i) || s.startsWith('\\left|', i)) {
      let openLen = 1;
      let openCh = s[i];
      if (s.startsWith('\\left', i)) {
        openLen = 6;
        openCh = s[i + 5];
      }
      const closeCh = openCh === '(' ? ')' : openCh === '[' ? ']' : openCh === '{' ? '}' : '|';
      let depth = 1;
      let j = i + openLen;
      while (j < s.length && depth > 0) {
        if (s.startsWith('\\left', j)) {
          depth++;
          j += 6;
          continue;
        }
        if (s.startsWith('\\right', j)) {
          depth--;
          if (depth === 0) {
            const inner = s.slice(i + openLen, j);
            i = j + 7;
            const sub = nested(inner);
            missing.push(...sub.missing);
            const powered = applyExponentIfPresent(sub.dim);
            combine(powered);
            break;
          }
          j += 7;
          continue;
        }
        if (s[j] === '\\') {
          j += 2;
          continue;
        }
        if (s[j] === openCh && openCh !== '|') depth++;
        else if (s[j] === closeCh) {
          depth--;
          if (depth === 0) {
            const inner = s.slice(i + openLen, j);
            i = j + 1;
            const sub = nested(inner);
            missing.push(...sub.missing);
            const powered = applyExponentIfPresent(sub.dim);
            combine(powered);
            break;
          }
        }
        j++;
      }
      if (depth > 0) i = s.length;
      continue;
    }

    const unit = unitAt(s, i);
    if (unit && symbolDimMap.has('unit:' + unit.symbol)) {
      combine(symbolDimMap.get('unit:' + unit.symbol) ?? null);
      i = unit.end;
      continue;
    }

    // LaTeX commands
    if (s[i] === '\\') {
      let j = i + 1;
      if (j < s.length && /[A-Za-z]/.test(s[j])) {
        while (j < s.length && /[A-Za-z]/.test(s[j])) j++;
      } else {
        j = Math.min(s.length, i + 2);
      }
      const cmd = s.slice(i, j);
      i = j;

      if (SKIP_FORMATTING_CMDS.has(cmd)) continue;

      // \text{...}, \mathrm{...}, \mathbf{...}, \boldsymbol{...}, \bm{...}, \mathcal{...}, \mathbb{...}, \operatorname{...}
      if (cmd === '\\text' || cmd === '\\textrm' || cmd === '\\mathrm' || cmd === '\\mathbf' || cmd === '\\boldsymbol' || cmd === '\\bm' || cmd === '\\mathcal' || cmd === '\\mathbb' || cmd === '\\operatorname') {
        const arg = readBracedArg(s, i);
        if (arg) {
          const innerKey = arg.inner.trim();
          i = arg.nextPos;
          if (cmd === '\\mathbf' || cmd === '\\boldsymbol' || cmd === '\\bm') {
            // Bold physics variable like \mathbf{K} or \boldsymbol{\phi}
            const dim = lookupSymbolDim(innerKey, symbolDimMap);
            if (dim === undefined) missing.push(innerKey);
            else combine(applyExponentIfPresent(dim));
          } else if (RECOGNIZED_TEXT_ACRONYMS.has(innerKey)) {
            const dim = lookupSymbolDim(innerKey, symbolDimMap);
            if (dim !== undefined) combine(applyExponentIfPresent(dim));
          }
        }
        continue;
      }

      // Fraction: \frac{num}{den}, \dfrac{num}{den}, \tfrac{num}{den}
      if (cmd === '\\frac' || cmd === '\\dfrac' || cmd === '\\tfrac') {
        const numArg = readBracedArg(s, i);
        if (!numArg) continue;
        const denArg = readBracedArg(s, numArg.nextPos);
        if (!denArg) continue;
        i = denArg.nextPos;

        // Special calculus derivative operator \frac{d}{dt} or \frac{d^2}{dt^2}
        const numClean = numArg.inner.trim();
        const denClean = denArg.inner.trim();
        if (/^d\^?2?$/.test(numClean) && /^dt\^?2?$/.test(denClean)) {
          const order = numClean.includes('2') ? 2 : 1;
          combine({ M: 0, L: 0, T: -order, Theta: 0 });
          continue;
        }
        if (/^d\^?2?u$/.test(numClean) && /^dt\^?2?$/.test(denClean)) {
          const order = numClean.includes('2') ? 2 : 1;
          combine({ M: 0, L: 1, T: -order, Theta: 0 });
          continue;
        }

        const numRes = nested(numArg.inner);
        const denRes = nested(denArg.inner);
        missing.push(...numRes.missing, ...denRes.missing);
        if (numRes.dim && denRes.dim) {
          const fracDim = subDim(numRes.dim, denRes.dim);
          combine(applyExponentIfPresent(fracDim));
        } else {
          divNext = false;
        }
        continue;
      }

      // Square root / nth root: \sqrt[n]{inner}
      if (cmd === '\\sqrt') {
        let rootN = 2;
        while (i < s.length && /\s/.test(s[i])) i++;
        if (s[i] === '[') {
          const closeIdx = s.indexOf(']', i + 1);
          if (closeIdx !== -1) {
            const parsedN = Number(s.slice(i + 1, closeIdx).trim());
            if (Number.isFinite(parsedN) && parsedN > 0) rootN = parsedN;
            i = closeIdx + 1;
          }
        }
        const arg = readBracedArg(s, i);
        if (arg) {
          i = arg.nextPos;
          const innerRes = nested(arg.inner);
          missing.push(...innerRes.missing);
          if (innerRes.dim) {
            const rootDim = scaleDim(innerRes.dim, 1 / rootN);
            combine(applyExponentIfPresent(rootDim));
          } else {
            divNext = false;
          }
        }
        continue;
      }

      // Transcendental functions (\sin, \cos, \tan, \exp, \ln) -> dimensionless output
      if (TRANSCENDENTAL_FNS.has(cmd)) {
        // Consume optional exponent (like \sin^2) and argument
        applyExponentIfPresent({ ...ZERO_DIM });
        while (i < s.length && /\s/.test(s[i])) i++;
        if (s[i] === '(' || s.startsWith('\\left(', i)) {
          const openLen = s.startsWith('\\left(', i) ? 6 : 1;
          let depth = 1;
          let k = i + openLen;
          while (k < s.length && depth > 0) {
            if (s.startsWith('\\left', k)) {
              depth++;
              k += 6;
              continue;
            }
            if (s.startsWith('\\right', k)) {
              depth--;
              k += 7;
              continue;
            }
            if (s[k] === '(') depth++;
            else if (s[k] === ')') depth--;
            k++;
          }
          i = k;
        }
        combine({ ...ZERO_DIM });
        continue;
      }

      // Integral, summation, product, max/min/lim/det — consume limits/subscripts cleanly
      if (cmd === '\\int' || cmd === '\\iint' || cmd === '\\sum' || cmd === '\\oint' || cmd === '\\prod' || cmd === '\\max' || cmd === '\\min' || cmd === '\\lim' || cmd === '\\det' || cmd === '\\sup' || cmd === '\\inf') {
        for (let lim = 0; lim < 2; lim++) {
          while (i < s.length && /\s/.test(s[i])) i++;
          if (s[i] === '_' || s[i] === '^') {
            const arg = readBracedArg(s, i + 1);
            if (arg) i = arg.nextPos;
          }
        }
        continue;
      }

      // Differential/gradient operators (\partial, \nabla)
      if (cmd === '\\partial') {
        // Preserves dimension of numerator/denominator differential ratio
        continue;
      }
      if (cmd === '\\nabla') {
        const gradDim = applyExponentIfPresent({ M: 0, L: -1, T: 0, Theta: 0 });
        combine(gradDim);
        continue;
      }

      // Accented symbols (\ddot{u}, \dot{u}, \bar{y}, \hat{p})
      if (cmd === '\\ddot' || cmd === '\\dot' || cmd === '\\bar' || cmd === '\\hat' || cmd === '\\tilde' || cmd === '\\vec') {
        const arg = readBracedArg(s, i);
        if (arg) {
          i = arg.nextPos;
          let fullKey = `${cmd}{${arg.inner.trim()}}`;
          // Consume subscript if present (e.g. \ddot{u}_g)
          if (s[i] === '_') {
            const subArg = readBracedArg(s, i + 1);
            if (subArg) {
              fullKey += subArg.inner.length === 1 ? `_${subArg.inner}` : `_{${subArg.inner}}`;
              i = subArg.nextPos;
            }
          }
          skipFunctionCallArgIfApplied(fullKey);
          const dim = lookupSymbolDim(fullKey, symbolDimMap);
          if (dim === undefined) missing.push(fullKey);
          else combine(applyExponentIfPresent(dim));
        }
        continue;
      }

      // \Delta followed by variable (e.g. \Delta T, \Delta L, \Delta E, \Delta u)
      if (cmd === '\\Delta' && s[i] !== '_') {
        // \Delta is a finite-difference operator preserving the dimension of what follows!
        continue;
      }

      // Greek symbol or constant (\pi, \omega_n, \sigma, \zeta, \kappa, \gamma, ...)
      let fullKey = cmd;
      while (s[i] === "'") {
        fullKey += "'";
        i++;
      }
      if (s[i] === '_') {
        const subArg = readBracedArg(s, i + 1);
        if (subArg) {
          fullKey += subArg.inner.length === 1 ? `_${subArg.inner}` : `_{${subArg.inner}}`;
          i = subArg.nextPos;
        }
      }
      while (s[i] === "'") {
        fullKey += "'";
        i++;
      }
      skipFunctionCallArgIfApplied(fullKey);
      if (cmd === '\\pi' || cmd === '\\infty') {
        combine(applyExponentIfPresent({ ...ZERO_DIM }));
      } else {
        const dim = lookupSymbolDim(fullKey, symbolDimMap) ?? lookupSymbolDim(cmd, symbolDimMap);
        if (dim === undefined) missing.push(fullKey);
        else combine(applyExponentIfPresent(dim));
      }
      continue;
    }

    // Latin letter variable (e.g. m, k, c, E, I, M, y, t, d\tau, dt, e^{...})
    if (/[A-Za-z]/.test(s[i])) {
      const ch = s[i];
      // Differential dt, d\tau, dx
      if (ch === 'd' && i + 1 < s.length && (s[i + 1] === 't' || s[i + 1] === 'x' || s.startsWith('\\tau', i + 1))) {
        if (s.startsWith('\\tau', i + 1)) {
          i += 5;
          combine({ M: 0, L: 0, T: 1, Theta: 0 });
          continue;
        }
        if (s[i + 1] === 't' && !/[A-Za-z]/.test(s[i + 2] || '')) {
          i += 2;
          combine({ M: 0, L: 0, T: 1, Theta: 0 });
          continue;
        }
        if (s[i + 1] === 'x' && !/[A-Za-z]/.test(s[i + 2] || '')) {
          i += 2;
          combine({ M: 0, L: 1, T: 0, Theta: 0 });
          continue;
        }
      }

      // Euler's e^{...} -> dimensionless
      if (ch === 'e' && s[i + 1] === '^') {
        i++;
        applyExponentIfPresent({ ...ZERO_DIM });
        combine({ ...ZERO_DIM });
        continue;
      }

      i++;
      let fullKey = ch;
      while (s[i] === "'") {
        fullKey += "'";
        i++;
      }
      if (s[i] === '_') {
        const subArg = readBracedArg(s, i + 1);
        if (subArg) {
          fullKey += subArg.inner.length === 1 ? `_${subArg.inner}` : `_{${subArg.inner}}`;
          i = subArg.nextPos;
        }
      }
      while (s[i] === "'") {
        fullKey += "'";
        i++;
      }
      // Special non-exponent superscript like u^t or M_n^*
      if (fullKey === 'u' && s.startsWith('^t', i)) {
        fullKey = 'u^t';
        i += 2;
      } else if (fullKey === 'M_n' && (s.startsWith('^*', i) || s.startsWith('^{*}', i))) {
        fullKey = 'M_n^*';
        i += s.startsWith('^{*}', i) ? 4 : 2;
      }

      skipFunctionCallArgIfApplied(fullKey);
      const dim = lookupSymbolDim(fullKey, symbolDimMap) ?? lookupSymbolDim(ch, symbolDimMap);
      if (dim === undefined) missing.push(fullKey);
      else combine(applyExponentIfPresent(dim));
      continue;
    }

    i++;
  }

  return {
    additiveOk,
    dim: missing.length === 0 ? acc : null,
    missing: Array.from(new Set(missing)),
  };
}

function lookupSymbolDim(
  key: string,
  map: Map<string, DimensionVector | null>
): DimensionVector | null | undefined {
  if (map.has(key)) return map.get(key) ?? undefined;
  // Clean \text{...} inside subscript (e.g. u_{\text{st}} -> u_{st})
  const stripped = key.replace(/\\text\{([^}]*)\}/g, '$1').replace(/\\mathrm\{([^}]*)\}/g, '$1');
  if (map.has(stripped)) return map.get(stripped) ?? undefined;
  return undefined;
}

function evaluateExpressionDim(
  exprTex: string,
  symbolDimMap: Map<string, DimensionVector | null>
): DimEvalResult {
  // Delimiter sizing must not turn a time argument into an extra factor of T.
  const clean = stripOuterParens(exprTex.replace(/\\(?:left|right)(?=[()[\]])/g, ''));
  const sumParts = splitTopLevelSumTerms(clean);
  if (sumParts.length === 0) {
    return { dim: null, missing: [], additiveOk: true, terms: [] };
  }

  let additiveOk = true;
  const termResults = sumParts.map((part) => {
    const res = evaluateProductTermDim(part, symbolDimMap);
    if (!res.additiveOk) additiveOk = false;
    return { tex: part, dim: res.dim, missing: res.missing };
  });

  const allMissing = Array.from(new Set(termResults.flatMap((t) => t.missing)));
  const resolvedDims = termResults.map((t) => t.dim).filter((d): d is DimensionVector => d !== null);

  if (resolvedDims.length === 0) {
    return { dim: null, missing: allMissing, additiveOk: true, terms: termResults };
  }

  // Check additive homogeneity across all resolved terms
  const refDim = resolvedDims[0];
  for (let idx = 1; idx < resolvedDims.length; idx++) {
    if (!dimsEqual(refDim, resolvedDims[idx])) {
      additiveOk = false;
      break;
    }
  }

  return {
    dim: allMissing.length === 0 ? refDim : null,
    missing: allMissing,
    additiveOk,
    terms: termResults,
  };
}

/**
 * Runs complete Automatic Dimensional Consistency Analysis on a parsed LaTeX formula.
 */
function analyzeDimensions(
  parsed: ParsedFormulaResult,
  ctx: FormulaContextInput
): DimensionalAnalysisReport {
  const symbolDimMap = new Map<string, DimensionVector | null>();
  const symbols: DimensionalSymbolEntry[] = [];

  for (const tok of parsed.uniqueSymbols) {
    if (tok.tokenKind === 'operator' || tok.tokenKind === 'relation' || tok.tokenKind === 'function' || tok.tokenKind === 'number') {
      continue;
    }
    const exp = resolveSymbolExplanation(tok, parsed, ctx);
    const dim = exp.primaryContext ? parseDimensionString(exp.primaryContext.dimensions) : null;
    const verified = Boolean(exp.primaryContext && dim !== null);
    // A subscript can change the quantity entirely. S_r and S cannot
    // overwrite one another merely because the parser knows the base letter.
    const normalized = tok.groupKey.replace(/\\(?:text|mathrm)\{([^{}]*)\}/g, '$1');
    const withBraces = normalized.replace(/_([^{}]{2,})$/, '_{$1}');
    symbolDimMap.set(withBraces, dim);
    symbolDimMap.set(tok.groupKey, dim);
    if (!tok.subscript || tok.canonicalKey.includes('_')) symbolDimMap.set(tok.canonicalKey, dim);
    if (!symbolDimMap.has(tok.tex)) symbolDimMap.set(tok.tex, dim);
    if (!symbolDimMap.has(tok.baseSymbol) && !tok.subscript && tok.accentKind === 'none') {
      symbolDimMap.set(tok.baseSymbol, dim);
    }

    symbols.push({
      tex: tok.tex,
      canonicalKey: tok.canonicalKey,
      nameFa: exp.titleFa,
      nameEn: exp.titleEn,
      units: exp.primaryContext?.units ?? null,
      dimension: dim,
      formattedDimension: formatDimensionVector(dim),
      verified,
    });
  }

  const sides = splitEquationSides(parsed.rawTex);
  const hasChemicalSpecies = parsed.uniqueSymbols.some((t) => t.tokenKind === 'chemical');
  const hasReactionArrow = /\\(?:to|rightarrow|longrightarrow|rightleftharpoons|longleftrightarrow|implies|Rightarrow)/.test(parsed.rawTex);
  if (!sides && hasChemicalSpecies && hasReactionArrow) {
    return {
      status: 'expression_only',
      hasEquation: false,
      lhsTex: parsed.rawTex,
      rhsTex: null,
      lhsDimension: null,
      rhsDimension: null,
      lhsFormatted: 'استوکیومتری شیمیایی',
      rhsFormatted: '—',
      lhsQuantityFa: 'موازنه جرم و بار شیمیایی',
      lhsQuantityEn: 'Stoichiometric Mass & Charge Balance',
      rhsQuantityFa: null,
      rhsQuantityEn: null,
      additiveHomogeneous: true,
      terms: [],
      symbols,
      missingSymbols: [],
      summaryFa: 'این رابطه یک واکنش شیمیایی است که بر پایه موازنه استوکیومتری جرم اتم‌ها و بار یونی تعریف می‌شود (نه همگنی ابعادی فیزیکی SI).',
      summaryEn: 'This is a chemical reaction governed by stoichiometric atom-mass and ionic-charge balance rather than SI dimensional homogeneity.',
    };
  }
  if (!sides) {
    const exprRes = evaluateExpressionDim(parsed.rawTex, symbolDimMap);
    const qty = exprRes.additiveOk ? describePhysicalQuantity(exprRes.dim) : null;
    const terms: DimensionalTermBreakdown[] = exprRes.terms.map((t) => {
      const tQty = describePhysicalQuantity(t.dim);
      return {
        side: 'expr',
        tex: t.tex,
        dimension: t.dim,
        formattedDimension: formatDimensionVector(t.dim),
        physicalQuantityFa: tQty?.fa ?? null,
        physicalQuantityEn: tQty?.en ?? null,
        missingSymbols: t.missing,
      };
    });

    if (exprRes.missing.length > 0 || !exprRes.dim) {
      return {
        status: 'incomplete',
        hasEquation: false,
        lhsTex: parsed.rawTex,
        rhsTex: null,
        lhsDimension: null,
        rhsDimension: null,
        lhsFormatted: '—',
        rhsFormatted: '—',
        lhsQuantityFa: null,
        lhsQuantityEn: null,
        rhsQuantityFa: null,
        rhsQuantityEn: null,
        additiveHomogeneous: exprRes.additiveOk,
        terms,
        symbols,
        missingSymbols: exprRes.missing,
        summaryFa: 'برای برخی نمادهای این عبارت بُعد فیزیکی تأییدشده ثبت نشده است؛ بنابراین از حدس‌زدن بُعد خودداری شد.',
        summaryEn: 'Some symbols in this expression lack verified dimensional metadata, so no dimension was guessed.',
      };
    }

    return {
      status: exprRes.additiveOk ? 'expression_only' : 'mismatch',
      hasEquation: false,
      lhsTex: parsed.rawTex,
      rhsTex: null,
      lhsDimension: exprRes.additiveOk ? exprRes.dim : null,
      rhsDimension: null,
      lhsFormatted: exprRes.additiveOk ? formatDimensionVector(exprRes.dim) : '—',
      rhsFormatted: '—',
      lhsQuantityFa: qty?.fa ?? null,
      lhsQuantityEn: qty?.en ?? null,
      rhsQuantityFa: null,
      rhsQuantityEn: null,
      additiveHomogeneous: exprRes.additiveOk,
      terms,
      symbols,
      missingSymbols: [],
      summaryFa: !exprRes.additiveOk ? 'جمله‌های جمع یا تفریق بُعد یکسان ندارند.' : `بُعد خالص این عبارت برابر [${formatDimensionVector(exprRes.dim)}]${qty ? ` (${qty.fa})` : ''} است.`,
      summaryEn: !exprRes.additiveOk ? 'Terms in a sum or difference have incompatible dimensions.' : `Net physical dimension of this expression is [${formatDimensionVector(exprRes.dim)}]${qty ? ` (${qty.en})` : ''}.`,
    };
  }

  // A scalar product of symbol dimensions cannot account for integration
  // measures, array entries or numerical substitutions with explicit units.
  // ACI 318M normalweight concrete: 4700 carries sqrt(MPa), not a pure number.
  const empiricalModulus = ctx.facultyId === 'fac05' &&
    /^E_c=4700\\sqrt\{f'_c\}$/.test(parsed.rawTex.replace(/\s+/g, ''));
  const hazen = ctx.facultyId === 'fac08' &&
    /^h_\{\\text\{HW\}\}$/.test(sides.lhs) &&
    ['\\frac{10.67LQ^{1.852}}{C^{1.852}D^{4.87}}','10.67\\frac{LQ^{1.852}}{C^{1.852}D^{4.87}}'].includes(sides.rhs.replace(/\\,|\s+/g,''));
  const requiresModel = /\\(?:int|oint|iint|iiint|partial|begin|nabla|prod|sum)(?![a-zA-Z])/.test(sides.lhs + ' ' + sides.rhs);
  const hasUnits = parsed.tokens.some(t =>
    t.tokenKind === 'unit' && t.baseSymbol !== 'unit:%' &&
    (sides.lhs.includes(t.tex) || sides.rhs.includes(t.tex))
  ) || /\\(?:text|mathrm)\s*\{\s*(?:[kMGmcµu]?N|[kmcµu]?m|[kMG]?Pa|kg|s|Hz|J|W|rad|kips?|psi|ft|in|lb|ton|[آ-ی])(?:[^a-zA-Z]|$)/.test(sides.rhs);
  // A worked example may omit the units until the final equality. Only
  // recognize complete numerical expressions, never discard symbolic terms.
  const numericRhs = /\d/.test(sides.rhs) && /\\(?:[td]?frac|sqrt|times|cdot)/.test(sides.rhs)
    ? compileScalarEquation('Y=' + sides.rhs) : null;
  const isSubstitution = numericRhs?.inputs.size === 0 || /^[\s+\-−.\d,×·*/^(){}]+$/.test(sides.rhs) && !/^\s*0(?:\.0+)?\s*$/.test(sides.rhs);
  if (empiricalModulus || hazen || requiresModel || hasUnits || isSubstitution) {
    return {
      status: 'incomplete', hasEquation: true,
      lhsTex: sides.lhs, rhsTex: sides.rhs, lhsDimension: null, rhsDimension: null,
      lhsFormatted: '—', rhsFormatted: '—',
      lhsQuantityFa: null, lhsQuantityEn: null, rhsQuantityFa: null, rhsQuantityEn: null,
      additiveHomogeneous: false, terms: [], symbols, missingSymbols: [],
      summaryFa: hazen
        ? 'ضریب تجربی ۱۰٫۶۷ به دستگاه واحدها وابسته است. طول و قطر را به متر و دبی را به متر مکعب بر ثانیه تبدیل کن.'
        : empiricalModulus
        ? 'ضریب تجربی ۴۷۰۰ دارای بُعد ریشهٔ تنش است. برای بتن با وزن معمولی، مقاومت و مدول را بر حسب مگاپاسکال وارد و تفسیر کن.'
        : requiresModel
        ? 'برای بررسی این رابطه باید بُعد اجزای مدل و متغیرهای عملگرها مشخص باشد. جدول پایین، بُعد پیشنهادی هر نماد را جداگانه نشان می‌دهد.'
        : 'این رابطه شامل مقدار عددی یا واحد است. برای مقایسهٔ ابعاد، رابطهٔ نمادی پیش از جایگذاری را بررسی کن.',
      summaryEn: hazen
        ? 'The empirical coefficient 10.67 depends on the units. Use metres for length and diameter and cubic metres per second for flow.'
        : empiricalModulus
        ? 'The empirical coefficient 4700 carries the square root of stress. For normalweight concrete, use MPa for both strength and modulus.'
        : requiresModel
        ? 'The dimensions of the model components and operator variables are needed. The table shows individual symbol estimates.'
        : 'This equation includes a numerical substitution or a unit. Check its symbolic form before substitution.',
    };
  }

  const lhsRes = evaluateExpressionDim(sides.lhs, symbolDimMap);
  const rhsRes = evaluateExpressionDim(sides.rhs, symbolDimMap);
  // A zero boundary has the dimension of the quantity it bounds, in either order.
  if (/^0(?:\.0+)?$/.test(sides.lhs) && rhsRes.dim) {
    lhsRes.dim = rhsRes.dim;
    lhsRes.terms[0].dim = rhsRes.dim;
  }
  const missingSymbols = Array.from(new Set([...lhsRes.missing, ...rhsRes.missing]));
  const additiveHomogeneous = lhsRes.additiveOk && rhsRes.additiveOk;

  const terms: DimensionalTermBreakdown[] = [
    ...lhsRes.terms.map((t) => {
      const q = describePhysicalQuantity(t.dim);
      return {
        side: 'lhs' as const,
        tex: t.tex,
        dimension: t.dim,
        formattedDimension: formatDimensionVector(t.dim),
        physicalQuantityFa: q?.fa ?? null,
        physicalQuantityEn: q?.en ?? null,
        missingSymbols: t.missing,
      };
    }),
    ...rhsRes.terms.map((t) => {
      const q = describePhysicalQuantity(t.dim);
      return {
        side: 'rhs' as const,
        tex: t.tex,
        dimension: t.dim,
        formattedDimension: formatDimensionVector(t.dim),
        physicalQuantityFa: q?.fa ?? null,
        physicalQuantityEn: q?.en ?? null,
        missingSymbols: t.missing,
      };
    }),
  ];

  const lhsQty = lhsRes.additiveOk ? describePhysicalQuantity(lhsRes.dim) : null;
  const rhsQty = rhsRes.additiveOk ? describePhysicalQuantity(rhsRes.dim) : null;

  // Special case: RHS is identically zero (e.g. m\ddot{u} + c\dot{u} + ku = 0)
  const rhsIsZeroLiteral = /^\s*0(?:\.0+)?\s*$/.test(sides.rhs);

  if (missingSymbols.length > 0 || !lhsRes.dim || (!rhsRes.dim && !rhsIsZeroLiteral)) {
    return {
      status: 'incomplete',
      hasEquation: true,
      lhsTex: sides.lhs,
      rhsTex: sides.rhs,
      lhsDimension: lhsRes.dim,
      rhsDimension: rhsRes.dim,
      lhsFormatted: formatDimensionVector(lhsRes.dim),
      rhsFormatted: rhsIsZeroLiteral ? formatDimensionVector(lhsRes.dim) : formatDimensionVector(rhsRes.dim),
      lhsQuantityFa: lhsQty?.fa ?? null,
      lhsQuantityEn: lhsQty?.en ?? null,
      rhsQuantityFa: rhsIsZeroLiteral ? (lhsQty?.fa ?? null) : (rhsQty?.fa ?? null),
      rhsQuantityEn: rhsIsZeroLiteral ? (lhsQty?.en ?? null) : (rhsQty?.en ?? null),
      additiveHomogeneous,
      terms,
      symbols,
      missingSymbols,
      summaryFa: 'بُعد یک یا چند نماد در این معادله هنوز تأیید نشده است؛ تحلیل ابعادی برای جلوگیری از حدس علمی ناتمام گزارش می‌شود.',
      summaryEn: 'One or more symbols lack verified dimensional definitions; dimensional check is reported as incomplete to preserve rigor.',
    };
  }

  const effectiveRhsDim = rhsIsZeroLiteral ? lhsRes.dim : rhsRes.dim!;
  const isConsistent = additiveHomogeneous && dimsEqual(lhsRes.dim, effectiveRhsDim);

  if (isConsistent) {
    return {
      status: 'consistent',
      hasEquation: true,
      lhsTex: sides.lhs,
      rhsTex: sides.rhs,
      lhsDimension: lhsRes.dim,
      rhsDimension: effectiveRhsDim,
      lhsFormatted: formatDimensionVector(lhsRes.dim),
      rhsFormatted: formatDimensionVector(effectiveRhsDim),
      lhsQuantityFa: lhsQty?.fa ?? null,
      lhsQuantityEn: lhsQty?.en ?? null,
      rhsQuantityFa: lhsQty?.fa ?? null,
      rhsQuantityEn: lhsQty?.en ?? null,
      additiveHomogeneous: true,
      terms,
      symbols,
      missingSymbols: [],
      summaryFa: `با فرض معنی‌های جدول، هر دو سمت دارای بُعد [${formatDimensionVector(lhsRes.dim)}]${lhsQty ? ` (${lhsQty.fa})` : ''} هستند.`,
      summaryEn: `With these symbol definitions, both sides share [${formatDimensionVector(lhsRes.dim)}]${lhsQty ? ` (${lhsQty.en})` : ''}.`,
    };
  }

  return {
    status: 'mismatch',
    hasEquation: true,
    lhsTex: sides.lhs,
    rhsTex: sides.rhs,
    lhsDimension: lhsRes.additiveOk ? lhsRes.dim : null,
    rhsDimension: rhsRes.additiveOk ? effectiveRhsDim : null,
    lhsFormatted: lhsRes.additiveOk ? formatDimensionVector(lhsRes.dim) : '—',
    rhsFormatted: rhsRes.additiveOk ? formatDimensionVector(effectiveRhsDim) : '—',
    lhsQuantityFa: lhsQty?.fa ?? null,
    lhsQuantityEn: lhsQty?.en ?? null,
    rhsQuantityFa: rhsQty?.fa ?? null,
    rhsQuantityEn: rhsQty?.en ?? null,
    additiveHomogeneous,
    terms,
    symbols,
    missingSymbols: [],
    summaryFa: !additiveHomogeneous
      ? 'جملات جمع‌شونده در یکی از دو سمت معادله دارای بُعد یکسان نیستند (یا معادله حاوی ضرایب تجربی واحددار است).'
      : `اختلاف بُعد بین سمت چپ [${formatDimensionVector(lhsRes.dim)}] و سمت راست [${formatDimensionVector(effectiveRhsDim)}] شناسایی شد.`,
    summaryEn: !additiveHomogeneous
      ? 'Additive terms on one side do not share identical dimensions (or contain empirical unit-bearing constants).'
      : `Dimensional mismatch detected between LHS [${formatDimensionVector(lhsRes.dim)}] and RHS [${formatDimensionVector(effectiveRhsDim)}].`,
    noteFa: 'نکته علمی: در روابط تجربی (مانند معادله مانینگ یا ACI) یا روابط دارای ضریب تبدیل واحد (مانند g یا 10⁶)، ممکن است ثابت عددی خود دارای بُعد پنهان باشد.',
    noteEn: 'Note: In empirical formulas (e.g., Manning or ACI) or equations with implicit unit factors, numeric constants may carry hidden dimensions.',
  };
}

/** The value comparison has its own outcome, independent of dimensional status. */
export function analyzeFormulaDimensions(
  parsed: ParsedFormulaResult,
  ctx: FormulaContextInput
): DimensionalAnalysisReport {
  const report = analyzeDimensions(parsed, ctx);
  if (!report.hasEquation) return report;
  // Never split a thousands separator into a truncated answer.
  if (/\d,\d/.test(parsed.rawTex)) return report;
  const first = extractTopLevelClauses(parsed.rawTex).find((clause) => splitSingleClauseSides(clause));
  const check = first && checkWorkedArithmetic(first.split(/\\(?:neq|ne)(?![a-zA-Z])/)[0]);
  if (!check) return report;
  const value = Number(check.computed.toPrecision(10));
  const fa = check.possibleFrom
    ? 'اگر واحد محاسبه ' +
      check.possibleFrom +
      ' باشد، تبدیل به ' +
      check.unit +
      ' با جواب چاپ‌شده سازگار است. واحدها را از صورت مسئله کنترل کن.'
    : check.withinRounding
      ? 'عدد چاپ‌شده با دقت گرد کردن سازگار است.'
      : 'اختلاف از حد گرد کردن بیشتر است. مقیاس واحدها و اعداد میانی را بررسی کن.';
  const en = check.possibleFrom
    ? 'Converting from ' +
      check.possibleFrom +
      ' to ' +
      check.unit +
      ' would match. Confirm the units in the problem.'
    : check.withinRounding
      ? 'The printed value agrees at the displayed precision.'
      : 'The difference exceeds rounding. Review the unit scales and intermediate values.';
  return {
    ...report,
    arithmetic: check,
    noteFa: [
      report.noteFa,
      'بازمحاسبهٔ آخرین گام عددی بدون تبدیل واحد: ' + value + '، مقدار چاپ‌شده: ' + check.printed + '. ' + fa,
    ]
      .filter(Boolean)
      .join(' '),
    noteEn: [
      report.noteEn,
      'Last numerical step without unit conversion gives ' +
        value +
        ', printed value ' +
        check.printed +
        '. ' +
        en,
    ]
      .filter(Boolean)
      .join(' '),
  };
}
