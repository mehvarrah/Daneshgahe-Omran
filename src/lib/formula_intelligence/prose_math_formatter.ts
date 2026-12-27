import katex from 'katex';
import { BoundedCache } from '../../platform/math/math_cache';
import {
  enhanceKatexPersianHtml,
  expressionToLatex,
  sanitizeUnicodeInLatex,
} from '../math/katex_latex_engine';

export type ProseMathSegment =
  | { kind: 'text'; value: string }
  | { kind: 'math'; tex: string; raw: string; displayMode?: boolean };

const segmentCache = new BoundedCache<ProseMathSegment[]>(3000);
const safeKatexHtmlCache = new BoundedCache<string | null>(4000);

// -----------------------------------------------------------------------------
// Strict KaTeX Renderer (Zero .katex-error guarantee)
// -----------------------------------------------------------------------------
export function renderSafeStaticKatex(tex: string, displayMode = false): string | null {
  const cleanTex = sanitizeUnicodeInLatex(tex).trim();
  if (!cleanTex) return null;
  const cacheKey = `${displayMode ? 'D' : 'I'}:${cleanTex}`;
  const cached = safeKatexHtmlCache.get(cacheKey);
  if (cached !== undefined) return cached;

  try {
    const rawHtml = katex.renderToString(cleanTex, {
      displayMode,
      output: 'html',
      throwOnError: true,
      strict: false,
      trust: false,
      maxSize: 500,
      maxExpand: 200,
    });
    const enhanced = enhanceKatexPersianHtml(rawHtml);
    safeKatexHtmlCache.set(cacheKey, enhanced);
    return enhanced;
  } catch {
    // Attempt safe recovery for unbalanced \left/\right only; still throwOnError: true
    try {
      const recovered = cleanTex
        .replace(/\\left(?![(\[|.\\{])/g, '')
        .replace(/\\right(?![)\]|.\\}])/g, '');
      const rawHtml = katex.renderToString(recovered, {
        displayMode,
        output: 'html',
        throwOnError: true,
        strict: false,
        trust: false,
        maxSize: 500,
        maxExpand: 200,
      });
      const enhanced = enhanceKatexPersianHtml(rawHtml);
      safeKatexHtmlCache.set(cacheKey, enhanced);
      return enhanced;
    } catch {
      safeKatexHtmlCache.set(cacheKey, null);
      return null;
    }
  }
}

// -----------------------------------------------------------------------------
// Classification Dictionaries & Patterns
// -----------------------------------------------------------------------------
const GREEK_CHAR_RE = /[σςτεγδΔθΘφΦρναβζηκλΛξψΨωΩπΠΓμΣ∫∂∞]/;
const SUPER_OR_SUB_UNICODE_RE = /[⁰¹²³⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉]/;
const COMBINING_ACCENT_RE = /[\u0304\u0303\u0307\u0308\u00fc\u00dc]/;

const MATH_FUNCS = new Set([
  'sin',
  'cos',
  'tan',
  'cot',
  'sec',
  'csc',
  'arcsin',
  'arccos',
  'arctan',
  'sinh',
  'cosh',
  'tanh',
  'ln',
  'log',
  'exp',
  'max',
  'min',
]);

// Always-upright 3+ letter (or unambiguous mixed-case) civil engineering math acronyms
const ALWAYS_MATH_ACRONYMS = new Set([
  'OCR',
  'CBR',
  'SPT',
  'CPT',
  'BOD',
  'COD',
  'SOR',
  'PHF',
  'SSD',
  'ESAL',
  'LOS',
  'GSD',
  'BAC',
  'EAC',
  'CPI',
  'SPI',
  'NPV',
  'IRR',
  'DCR',
  'CEV',
  'Elev',
  'Re',
  'Fr',
]);

// Context-dependent 2-letter acronyms (recognized as math when inside equations or alongside peers)
const CONTEXT_MATH_ACRONYMS = new Set([
  'PI',
  'LL',
  'PL',
  'LI',
  'FS',
  'BS',
  'HI',
  'BM',
  'TF',
  'FF',
  'ES',
  'EF',
  'LS',
  'LF',
  'EV',
  'PV',
  'AC',
  'DO',
  'CN',
  'CM',
]);

// Non-math engineering standards, codes, classifications, and short prose words
const NON_MATH_PROSE_WORDS = new Set([
  // Standards & organizations
  'ACI', 'AISC', 'ASCE', 'ASTM', 'AASHTO', 'USCS', 'OSHA', 'ISO', 'DIN', 'BSI', 'EC2', 'EC3', 'EC8',
  'LRFD', 'ASD', 'SDOF', 'MDOF', 'SI', 'US', 'OC', 'NC', 'LHS', 'RHS', 'LTB', 'DAF', 'BIM', 'GIS',
  'GPS', 'EDM', 'CPM', 'PERT', 'EVM', 'WBS', 'PVC', 'HDPE', 'RCC', 'PCC', 'HMA', 'MSA', 'PCA',
  'IPE', 'IPB', 'HEB', 'HEA', 'UNP', 'W14', 'W18', 'W24', 'ST37', 'ST52', 'A36', 'A992', 'S235', 'S355',
  // Common English prose words (2-4 letters) that must never join a math run
  'a', 'an', 'the', 'in', 'on', 'at', 'to', 'of', 'by', 'as', 'is', 'be', 'or', 'if', 'it', 'no', 'so',
  'up', 'do', 'we', 'he', 'my', 'us', 'vs', 'ex', 'eg', 'ie', 'ch', 'eq', 'fig', 'sec', 'tab', 'ref',
  'and', 'for', 'not', 'but', 'are', 'was', 'has', 'had', 'can', 'may', 'all', 'any', 'one', 'two',
  'per', 'via', 'use', 'low', 'top', 'end', 'max', 'min', 'net', 'wet', 'dry', 'air', 'bar', 'pin',
  'tip', 'row', 'sum', 'run', 'way', 'set', 'law', 'due', 'its', 'our', 'out', 'off', 'too', 'yet',
  'with', 'from', 'that', 'this', 'than', 'then', 'when', 'only', 'also', 'both', 'each', 'such',
  'into', 'over', 'near', 'high', 'long', 'full', 'true', 'zero', 'load', 'beam', 'soil', 'wall',
  'slab', 'foot', 'pile', 'span', 'area', 'mass', 'time', 'rate', 'head', 'flow', 'pipe', 'node',
  'mode', 'peak', 'base', 'core', 'face', 'edge', 'line', 'axis', 'zone', 'code', 'type', 'case',
  'step', 'unit', 'rule', 'term', 'sign', 'part', 'side', 'drop', 'rise', 'loss', 'gain', 'cost',
  'life', 'risk', 'data', 'test', 'work', 'pure', 'real', 'free', 'safe', 'thin', 'deep', 'wide',
  'soft', 'hard', 'clay', 'sand', 'silt', 'rock', 'bold', 'form', 'mean', 'size', 'half', 'same',
  'Ch', 'Ed', 'Eq', 'Fig', 'Sec', 'Ref', 'Table', 'Section', 'Chapter', 'Example', 'Note', 'For',
  'With', 'From', 'When', 'Where', 'Here', 'Thus', 'Note', 'Ratio', 'Total', 'Mean', 'Peak', 'Base',
  'True', 'Zero', 'Pure', 'Free', 'Safe', 'Thin', 'Deep', 'Wide', 'Soft', 'Hard', 'Clay', 'Sand',
]);

// Units that may trail a numerical value inside an equation (e.g., "u_y = 25 mm", "f′_c = 25 MPa")
const SI_UNIT_MAP: Record<string, string> = {
  MPa: '\\text{MPa}',
  GPa: '\\text{GPa}',
  kPa: '\\text{kPa}',
  Pa: '\\text{Pa}',
  kN: '\\text{kN}',
  MN: '\\text{MN}',
  N: '\\text{N}',
  mm: '\\text{mm}',
  cm: '\\text{cm}',
  km: '\\text{km}',
  m: '\\text{m}',
  kg: '\\text{kg}',
  g: '\\text{g}',
  t: '\\text{t}',
  ton: '\\text{ton}',
  Hz: '\\text{Hz}',
  rad: '\\text{rad}',
  deg: '\\text{deg}',
  s: '\\text{s}',
  sec: '\\text{s}',
  min: '\\text{min}',
  h: '\\text{h}',
  hr: '\\text{hr}',
  L: '\\text{L}',
  mL: '\\text{mL}',
  mg: '\\text{mg}',
  ksi: '\\text{ksi}',
  psi: '\\text{psi}',
  kip: '\\text{kip}',
  ft: '\\text{ft}',
  in: '\\text{in}',
  'kN·m': '\\text{kN}\\cdot\\text{m}',
  'kN.m': '\\text{kN}\\cdot\\text{m}',
  'N·m': '\\text{N}\\cdot\\text{m}',
  'N·s': '\\text{N}\\cdot\\text{s}',
  'N·mm': '\\text{N}\\cdot\\text{mm}',
  'kN/m': '\\text{kN/m}',
  'kN/m²': '\\text{kN/m}^2',
  'kN/m^2': '\\text{kN/m}^2',
  'kN/m³': '\\text{kN/m}^3',
  'kN/m^3': '\\text{kN/m}^3',
  'N/mm²': '\\text{N/mm}^2',
  'N/mm^2': '\\text{N/mm}^2',
  'N/m²': '\\text{N/m}^2',
  'kg/m³': '\\text{kg/m}^3',
  'kg/m^3': '\\text{kg/m}^3',
  'g/cm³': '\\text{g/cm}^3',
  't/m²': '\\text{t/m}^2',
  't/m³': '\\text{t/m}^3',
  'm/s': '\\text{m/s}',
  'm/s²': '\\text{m/s}^2',
  'm/s^2': '\\text{m/s}^2',
  'cm/s': '\\text{cm/s}',
  'mm/s': '\\text{mm/s}',
  'km/h': '\\text{km/h}',
  'm³/s': '\\text{m}^3/\\text{s}',
  'm^3/s': '\\text{m}^3/\\text{s}',
  'L/s': '\\text{L/s}',
  'mg/L': '\\text{mg/L}',
  'veh/h': '\\text{veh/h}',
  'pc/h/ln': '\\text{pc/h/ln}',
  'rad/s': '\\text{rad/s}',
  'mm²': '\\text{mm}^2',
  'mm^2': '\\text{mm}^2',
  'cm²': '\\text{cm}^2',
  'cm^2': '\\text{cm}^2',
  'm²': '\\text{m}^2',
  'm^2': '\\text{m}^2',
  'mm³': '\\text{mm}^3',
  'cm³': '\\text{cm}^3',
  'm³': '\\text{m}^3',
  'mm⁴': '\\text{mm}^4',
  'mm^4': '\\text{mm}^4',
  'cm⁴': '\\text{cm}^4',
  'cm^4': '\\text{cm}^4',
  'm⁴': '\\text{m}^4',
  'm^4': '\\text{m}^4',
  'μm': '\\mu\\text{m}',
  'μs': '\\mu\\text{s}',
  '°C': '^\\circ\\text{C}',
  '°F': '^\\circ\\text{F}',
};

// Multi-character standalone units that should NOT trigger KaTeX on their own in prose.
// Single-letter units (m, s, N, g, t, h, L) are intentionally excluded here so they stay
// normal math variables ('var') inside equations like F = m a or N_{60} = N · C_E,
// while still attaching as trailing units right after numerical values (e.g. L = 6 m).
const STANDALONE_UNIT_WORDS = new Set([
  ...Object.keys(SI_UNIT_MAP).filter((u) => u.length > 1),
  'mm2', 'cm2', 'm2', 'mm3', 'cm3', 'm3', 'mm4', 'cm4', 'm4',
]);

// Unambiguous single-letter/short variables that can appear as 2-3 char implicit products inside equations
const KNOWN_MATH_PRODUCTS = new Set([
  'EI', 'KL', 'wL', 'bh', 'bd', 'ma', 'ku', 'ki', 'dx', 'dy', 'dt', 'dz', 'dr', 'ds', 'dA', 'dV',
  'dM', 'du', 'dP', 'dT', 'dH', 'dL', 'dN', 'dQ', 'dq', 'df', 'dp', 'dv', 'dw', 'dh', 'gh', 'fy',
  'fc', 'My', 'Vy', 'VQ', 'Ib', 'It', 'Ag', 'An', 'Ae', 'As', 'Av', 'Ab', 'Fy', 'Fu', 'Fe', 'Fc',
  'Zx', 'Zy', 'Sx', 'Sy', 'Ix', 'Iy', 'Ig', 'Ie', 'Ic', 'Mn', 'Mu', 'Mp', 'Mr', 'Pn', 'Pu', 'Pr',
  'Vn', 'Vu', 'Vc', 'Vs', 'Tn', 'Tu', 'fr', 'Ec', 'Es', 'Ey', 'fy', 'dt', 'bw', 'tw', 'tf', 'bf',
  'ry', 'rx', 'Lp', 'Lr', 'Lb', 'Lc', 'Cb', 'Cm', 'Ct', 'Cv', 'Cc', 'Cs', 'Cr', 'cu', 'cv', 'qu',
  'qa', 'Nc', 'Nq', 'Ng', 'Df', 'Gs', 'Sr', 'Kd', 'Ka', 'Kp', 'Ko', 'Kh', 'Kv', 'Sa', 'Sv', 'Sd',
  'Tn', 'Td', 'Ts', 'To', 'Te', 'Tv', 'Rd', 'Ry', 'Ra', 'Rv', 'Rh', 'Rb', 'Re', 'Fr', 'We', 'Ma',
]);

// -----------------------------------------------------------------------------
// Pass 1: Extract Explicit LaTeX Delimiters ($$...$$, $...$, \(...\), \[...\])
// -----------------------------------------------------------------------------
interface RawChunk {
  kind: 'plain' | 'delimited';
  value: string;
  inner?: string;
  displayMode?: boolean;
}

function splitExplicitDelimiters(input: string): RawChunk[] {
  const chunks: RawChunk[] = [];
  let i = 0;
  let plainStart = 0;

  const pushPlain = (end: number) => {
    if (end > plainStart) {
      chunks.push({ kind: 'plain', value: input.slice(plainStart, end) });
    }
  };

  while (i < input.length) {
    // 1) $$ ... $$
    if (input[i] === '$' && input[i + 1] === '$') {
      const close = input.indexOf('$$', i + 2);
      if (close !== -1) {
        const inner = input.slice(i + 2, close).trim();
        if (inner) {
          pushPlain(i);
          chunks.push({
            kind: 'delimited',
            value: input.slice(i, close + 2),
            inner,
            displayMode: true,
          });
          i = close + 2;
          plainStart = i;
          continue;
        }
      }
    }

    // 2) $ ... $ (guard against currency like "$500" or "$1,000")
    if (input[i] === '$' && input[i + 1] !== '$' && input[i + 1] && !/\s/.test(input[i + 1])) {
      let close = i + 1;
      let found = -1;
      while (close < input.length) {
        if (input[close] === '\\') {
          close += 2;
          continue;
        }
        if (input[close] === '$' && !/\s/.test(input[close - 1])) {
          found = close;
          break;
        }
        if (input[close] === '\n') break;
        close++;
      }
      if (found !== -1) {
        const inner = input.slice(i + 1, found).trim();
        // Avoid matching two currency amounts like "$100 to $200"
        const looksLikeCurrencyPair = /^\d[\d,.]*\s+[A-Za-z\u0600-\u06FF]{2,}/.test(inner);
        if (inner && !looksLikeCurrencyPair) {
          pushPlain(i);
          chunks.push({
            kind: 'delimited',
            value: input.slice(i, found + 1),
            inner,
            displayMode: false,
          });
          i = found + 1;
          plainStart = i;
          continue;
        }
      }
    }

    // 3) \( ... \)
    if (input[i] === '\\' && input[i + 1] === '(') {
      const close = input.indexOf('\\)', i + 2);
      if (close !== -1) {
        const inner = input.slice(i + 2, close).trim();
        if (inner) {
          pushPlain(i);
          chunks.push({
            kind: 'delimited',
            value: input.slice(i, close + 2),
            inner,
            displayMode: false,
          });
          i = close + 2;
          plainStart = i;
          continue;
        }
      }
    }

    // 4) \[ ... \]
    if (input[i] === '\\' && input[i + 1] === '[') {
      const close = input.indexOf('\\]', i + 2);
      if (close !== -1) {
        const inner = input.slice(i + 2, close).trim();
        if (inner) {
          pushPlain(i);
          chunks.push({
            kind: 'delimited',
            value: input.slice(i, close + 2),
            inner,
            displayMode: true,
          });
          i = close + 2;
          plainStart = i;
          continue;
        }
      }
    }

    i++;
  }

  pushPlain(input.length);
  return chunks;
}

// -----------------------------------------------------------------------------
// Pass 2: Tokenize & Extract Inline Math Runs inside Non-Persian Segments
// -----------------------------------------------------------------------------
type LexKind =
  | 'strong_math'
  | 'group_math'
  | 'rel_op'
  | 'arith_op'
  | 'math_func'
  | 'math_acronym'
  | 'var'
  | 'number'
  | 'unit'
  | 'prose'
  | 'punct';

interface LexToken {
  kind: LexKind;
  raw: string;
  start: number;
  end: number;
}

const REL_CHARS = new Set(['=', '≤', '≥', '≈', '≠', '∝', '≪', '≫', '⇒', '→', '<', '>']);
const ARITH_CHARS = new Set(['+', '-', '−', '±', '×', '·', '*', '/']);

function findMatchingClose(src: string, openIdx: number): number {
  const openCh = src[openIdx];
  const closeCh = openCh === '(' ? ')' : openCh === '[' ? ']' : '}';
  let depth = 0;
  for (let i = openIdx; i < src.length; i++) {
    if (src[i] === '\\') {
      i++;
      continue;
    }
    if (src[i] === openCh) depth++;
    else if (src[i] === closeCh) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function looksLikeEnglishProseInsideParens(inner: string): boolean {
  const t = inner.trim();
  if (!t) return true;
  if (STANDALONE_UNIT_WORDS.has(t)) return true;
  if (NON_MATH_PROSE_WORDS.has(t)) return true;
  // Standard / code references like "ACI 318", "AISC 360-22", "6th Ed.", "Ch. 7", "long periods"
  if (/^(?:ACI|AISC|ASCE|ASTM|AASHTO|USCS|Table|Section|Ch\.|Eq\.|Fig\.)\b/i.test(t)) return true;
  // Multiple English words (>= 4 letters) without math relations/subscripts/Greek/radical
  if (
    !/[=≤≥≈≠∝<>√_^]/.test(t) &&
    !GREEK_CHAR_RE.test(t) &&
    !SUPER_OR_SUB_UNICODE_RE.test(t) &&
    !/\\/.test(t)
  ) {
    const words = t.match(/[A-Za-z]{3,}/g) ?? [];
    if (words.some((w) => !MATH_FUNCS.has(w) && !ALWAYS_MATH_ACRONYMS.has(w))) {
      return true;
    }
  }
  return false;
}

function hasValidSubscript(tok: string): boolean {
  const idx = tok.indexOf('_');
  if (idx <= 0 || idx === tok.length - 1) return false;
  const base = tok.slice(0, idx).replace(/[′″']+$/, '');
  const sub = tok.slice(idx + 1);
  if (!base || !sub) return false;
  // Reject snake_case software identifiers like "engineering_meaning"
  if (/^[a-z]{3,}$/.test(base) && /^[a-z]{3,}$/.test(sub)) return false;
  // Base must be a single Latin/Greek char, a math acronym, or a short symbol (1-4 chars)
  if (base.length <= 4 || ALWAYS_MATH_ACRONYMS.has(base) || GREEK_CHAR_RE.test(base)) {
    return true;
  }
  return false;
}

function isMathSlashRatio(tok: string): boolean {
  if (!tok.includes('/')) return false;
  if (STANDALONE_UNIT_WORDS.has(tok)) return false;
  const parts = tok.split('/');
  if (parts.length !== 2) return false;
  const [lhs, rhs] = parts;
  if (!lhs || !rhs) return false;
  // Reject English word pairs like "and/or", "static/dynamic", "LRFD/ASD", "SI/US"
  if (NON_MATH_PROSE_WORDS.has(lhs) || NON_MATH_PROSE_WORDS.has(rhs)) return false;
  if (/^[A-Za-z]{3,}$/.test(lhs) && !ALWAYS_MATH_ACRONYMS.has(lhs) && !KNOWN_MATH_PRODUCTS.has(lhs)) {
    return false;
  }
  if (
    /^[A-Za-z]{3,}$/.test(rhs) &&
    !ALWAYS_MATH_ACRONYMS.has(rhs) &&
    !KNOWN_MATH_PRODUCTS.has(rhs) &&
    rhs !== 'cm' // allow w/cm (water-cementitious ratio in Concrete)
  ) {
    return false;
  }
  // Reject dates like "12/2026" or "01/05"
  if (/^\d+$/.test(lhs) && /^\d+$/.test(rhs)) return false;
  // Must have at least one variable/Greek/subscript/superscript on either side
  const sideHasMath = (s: string) =>
    GREEK_CHAR_RE.test(s) ||
    SUPER_OR_SUB_UNICODE_RE.test(s) ||
    hasValidSubscript(s) ||
    s.includes('^') ||
    /^[A-Za-z][′″']?$/.test(s) ||
    /^d[A-Za-z]$/.test(s) ||
    /^∂[A-Za-z]/.test(s) ||
    KNOWN_MATH_PRODUCTS.has(s) ||
    ALWAYS_MATH_ACRONYMS.has(s) ||
    CONTEXT_MATH_ACRONYMS.has(s) ||
    /^\d*[A-Za-z](?:[A-Za-z]|[⁰¹²³⁴⁵⁶⁷⁸⁹])?$/.test(s);

  const lhsIsNum = /^\d+(?:\.\d+)?$/.test(lhs);
  const rhsIsNum = /^\d+(?:\.\d+)?$/.test(rhs);
  const lhsHasMath = sideHasMath(lhs);
  const rhsHasMath = sideHasMath(rhs) || rhs === 'cm';

  return (lhsHasMath && (rhsHasMath || rhsIsNum)) || (lhsIsNum && rhsHasMath);
}

function classifyAtom(tok: string): LexKind {
  if (!tok) return 'prose';

  // Raw LaTeX command
  if (/\\[A-Za-z]+/.test(tok)) return 'strong_math';

  // Standalone SI unit (keep crisp unless attached to equation number)
  if (STANDALONE_UNIT_WORDS.has(tok)) return 'unit';

  // Known prose/code words (ACI, AISC, Table, and, is, ...)
  if (NON_MATH_PROSE_WORDS.has(tok)) return 'prose';

  // Pure numbers (with optional decimal, %, °)
  if (/^\d+(?:[.,]\d+)?%?°?$/.test(tok)) return 'number';

  // Scientific notation or exponentiated number like 10⁻⁶, 10^6, 10^{-6}
  if (/^\d+(?:\.\d+)?(?:\^(?:\{[^}]+\}|[+-]?\d+)|[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)$/.test(tok)) {
    return 'strong_math';
  }

  // Code designations like C25, M20, S235, ST37, W14, A36, IPE300, 318-19
  if (/^(?:[A-Z]{1,3}\d{2,4}|\d+-\d+)$/.test(tok)) return 'prose';

  // Radical prefix
  if (tok.includes('√')) return 'strong_math';

  // Greek symbol (except standalone units already caught above)
  if (GREEK_CHAR_RE.test(tok)) return 'strong_math';

  // Combining math accents (u̇, ü, ȳ)
  if (COMBINING_ACCENT_RE.test(tok)) return 'strong_math';

  // Subscripted variable (f_r, M_{cr}, f′_c, BOD_5, C_v1, L_c/r)
  if (hasValidSubscript(tok)) return 'strong_math';

  // Superscripted expression (wL²/8, R^{2/3}, e^{-k_d t}, Fr_1^2, L^3)
  if (
    (tok.includes('^') || SUPER_OR_SUB_UNICODE_RE.test(tok)) &&
    !STANDALONE_UNIT_WORDS.has(tok)
  ) {
    return 'strong_math';
  }

  // Primed single variable (c′, f′, u′, c', f') — never English contractions (don't, Euler's)
  if (/^[A-Za-z][′″']+$/.test(tok)) return 'strong_math';

  // Math slash ratio (dV/dx, w/cm, KL/r, L/360, M/I, v/c, 1/n, wL²/8)
  if (isMathSlashRatio(tok)) return 'strong_math';

  // Math functions (sin, cos, tan, log, ln, ...)
  if (MATH_FUNCS.has(tok)) return 'math_func';

  // Engineering acronyms
  if (ALWAYS_MATH_ACRONYMS.has(tok) || CONTEXT_MATH_ACRONYMS.has(tok)) return 'math_acronym';

  // Single Latin letter (excluding 'a' and 'I' which are handled carefully by context)
  if (/^[A-Za-z]$/.test(tok)) return 'var';

  // Short implicit variable products (EI, KL, wL, ma, ku, 2g, 48EI, 127R, 0.5B)
  if (KNOWN_MATH_PRODUCTS.has(tok)) return 'var';
  if (/^\d+(?:\.\d+)?[A-Za-z](?:[A-Za-z])?$/.test(tok)) {
    const letters = tok.replace(/^\d+(?:\.\d+)?/, '');
    if (!STANDALONE_UNIT_WORDS.has(letters) && !NON_MATH_PROSE_WORDS.has(letters)) {
      return 'var';
    }
  }

  // Hyphenated words or multi-letter English words
  return 'prose';
}

function lexNonPersianChunk(src: string): LexToken[] {
  const tokens: LexToken[] = [];
  let i = 0;

  while (i < src.length) {
    // Skip whitespace (preserved via start/end slices in parent)
    if (/\s/.test(src[i])) {
      i++;
      continue;
    }

    const ch = src[i];

    // Raw LaTeX command (e.g. \frac{a}{b}, \sqrt{x}, \varphi_c, \text{PI})
    if (ch === '\\' && i + 1 < src.length && /[A-Za-z]/.test(src[i + 1])) {
      const start = i;
      i++;
      while (i < src.length && /[A-Za-z]/.test(src[i])) i++;
      // Consume balanced {…} args, subscripts, superscripts, primes
      let progressed = true;
      while (progressed && i < src.length) {
        progressed = false;
        if (src[i] === '{') {
          const close = findMatchingClose(src, i);
          if (close !== -1) {
            i = close + 1;
            progressed = true;
          }
        } else if (src[i] === '_' || src[i] === '^') {
          i++;
          if (src[i] === '{') {
            const close = findMatchingClose(src, i);
            if (close !== -1) i = close + 1;
          } else if (i < src.length) {
            i++;
          }
          progressed = true;
        } else if (src[i] === "'" || src[i] === '′') {
          i++;
          progressed = true;
        }
      }
      tokens.push({ kind: 'strong_math', raw: src.slice(start, i), start, end: i });
      continue;
    }

    // Relational operators
    if (REL_CHARS.has(ch)) {
      tokens.push({ kind: 'rel_op', raw: ch, start: i, end: i + 1 });
      i++;
      continue;
    }

    // Arithmetic operators (handle '-' carefully: hyphen inside English word is consumed with word)
    if (ARITH_CHARS.has(ch)) {
      // Check if '-' is a hyphen inside a compound English word (letter-letter) like "constant-acceleration"
      if (
        ch === '-' &&
        i > 0 &&
        i + 1 < src.length &&
        /[a-z]/.test(src[i - 1]) &&
        /[a-z]/.test(src[i + 1])
      ) {
        tokens.push({ kind: 'punct', raw: ch, start: i, end: i + 1 });
      } else {
        tokens.push({ kind: 'arith_op', raw: ch, start: i, end: i + 1 });
      }
      i++;
      continue;
    }

    // Parentheses / brackets / curly set braces (e.g. min{a, b}, [0, t_d], (N_1)_{60})
    if (ch === '(' || ch === '[' || ch === '{') {
      const close = findMatchingClose(src, i);
      if (close !== -1) {
        const inner = src.slice(i + 1, close);
        const prevChar = i > 0 ? src[i - 1] : ' ';
        const nextChar = close + 1 < src.length ? src[close + 1] : ' ';
        const prevTok = tokens[tokens.length - 1];
        const attachedLeft =
          !/\s/.test(prevChar) &&
          prevTok &&
          (prevTok.kind === 'strong_math' ||
            prevTok.kind === 'math_func' ||
            prevTok.kind === 'var' ||
            prevTok.kind === 'number' ||
            prevTok.kind === 'math_acronym' ||
            prevTok.kind === 'arith_op');
        const attachedRight =
          !/\s/.test(nextChar) &&
          (nextChar === '^' ||
            nextChar === '_' ||
            nextChar === '/' ||
            SUPER_OR_SUB_UNICODE_RE.test(nextChar) ||
            nextChar === '(');

        if (!looksLikeEnglishProseInsideParens(inner)) {
          const hasInnerStrongMath =
            /[_^√]/.test(inner) ||
            GREEK_CHAR_RE.test(inner) ||
            SUPER_OR_SUB_UNICODE_RE.test(inner) ||
            /\\[A-Za-z]+/.test(inner);
          const hasInnerFormulaStructure =
            hasInnerStrongMath || /[+\-−×·*/=≤≥≈<>]/.test(inner);
          const isBracketInterval = ch === '[' && (hasInnerFormulaStructure || /,/.test(inner));
          const isSetBraces = ch === '{' && (attachedLeft || hasInnerFormulaStructure);

          if (
            attachedLeft ||
            attachedRight ||
            isBracketInterval ||
            isSetBraces ||
            (hasInnerFormulaStructure &&
              tokens.length > 0 &&
              (prevTok?.kind === 'rel_op' ||
                prevTok?.kind === 'arith_op' ||
                prevTok?.kind === 'math_func' ||
                prevTok?.kind === 'strong_math' ||
                prevTok?.kind === 'number'))
          ) {
            // Absorb immediate superscript and/or subscript after closing delimiter: (KL/r)^2, (N_1)_60, (N_1)_{60}
            let endIdx = close + 1;
            let scriptProgressed = true;
            while (scriptProgressed && endIdx < src.length) {
              scriptProgressed = false;
              if (src[endIdx] === '^' || src[endIdx] === '_') {
                endIdx++;
                if (src[endIdx] === '{') {
                  const supClose = findMatchingClose(src, endIdx);
                  if (supClose !== -1) endIdx = supClose + 1;
                } else {
                  while (endIdx < src.length && /[A-Za-z0-9+\-]/.test(src[endIdx])) endIdx++;
                }
                scriptProgressed = true;
              } else if (SUPER_OR_SUB_UNICODE_RE.test(src[endIdx])) {
                while (endIdx < src.length && SUPER_OR_SUB_UNICODE_RE.test(src[endIdx])) endIdx++;
                scriptProgressed = true;
              }
            }
            const hasAttachedScript = endIdx > close + 1;
            let tokenStart = i;
            if (
              hasAttachedScript &&
              prevTok &&
              prevTok.end === i &&
              (prevTok.kind === 'prose' || prevTok.kind === 'strong_math') &&
              /^[A-Z][a-z]?(?:[₀₁₂₃₄₅₆₇₈₉]+|_\d+)?$/.test(prevTok.raw)
            ) {
              tokens.pop();
              tokenStart = prevTok.start;
            }
            tokens.push({
              kind: hasInnerStrongMath || hasAttachedScript ? 'strong_math' : 'group_math',
              raw: src.slice(tokenStart, endIdx),
              start: tokenStart,
              end: endIdx,
            });
            i = endIdx;
            continue;
          }
        }
      }
      // Otherwise emit delimiter as punctuation so its interior is scanned independently
      tokens.push({ kind: 'punct', raw: ch, start: i, end: i + 1 });
      i++;
      continue;
    }

    if (ch === ')' || ch === ']' || ch === '}' || ch === ',' || ch === ';' || ch === '!' || ch === '?' || ch === '"' || ch === '`' || ch === '|') {
      tokens.push({ kind: 'punct', raw: ch, start: i, end: i + 1 });
      i++;
      continue;
    }

    // Radical √ optionally glued directly to following term/group: √f′_c, √(2μ − 1), √(I/A)
    if (ch === '√') {
      const start = i;
      i++;
      if (src[i] === '(' || src[i] === '[') {
        const close = findMatchingClose(src, i);
        if (close !== -1) {
          i = close + 1;
          tokens.push({ kind: 'strong_math', raw: src.slice(start, i), start, end: i });
          continue;
        }
      }
      // Consume attached operand token (e.g. f′_c, 2gh)
      while (i < src.length && !/[\s,;()[\]=≤≥≈≠<>+\-−×·*/]/.test(src[i])) {
        if ((src[i] === '_' || src[i] === '^') && src[i + 1] === '{') {
          const close = findMatchingClose(src, i + 1);
          if (close !== -1) {
            i = close + 1;
            continue;
          }
        }
        i++;
      }
      tokens.push({ kind: 'strong_math', raw: src.slice(start, i), start, end: i });
      continue;
    }

    // Word / symbol / number / subscripted / superscripted / ratio atom
    const start = i;
    while (i < src.length) {
      const c = src[i];
      if (/\s/.test(c)) break;
      if (REL_CHARS.has(c)) break;
      if (c === '(' || c === ')' || c === '[' || c === ']' || c === '{' || c === '}' || c === ';' || c === '!' || c === '?' || c === '"') {
        break;
      }
      // Allow comma inside comma-separated subscripts like s₁,₂ or σ₁,₂ or x_1,2
      if (c === ',') {
        const prev = i > start ? src[i - 1] : '';
        const next = src[i + 1] ?? '';
        if (/[₀₁₂₃₄₅₆₇₈₉]/.test(prev) && /[₀₁₂₃₄₅₆₇₈₉]/.test(next)) {
          i++;
          continue;
        }
        break;
      }
      if (c === '+' || c === '−' || c === '±' || c === '×' || c === '*' || c === '√') break;
      // Allow '·' only inside known compound units like kN·m, N·s
      if (c === '·') {
        const ahead = src.slice(start, i + 3);
        if (/^(?:kN|N|MN|kg)·[ms]/.test(ahead)) {
          i++;
          continue;
        }
        break;
      }
      // Allow '-' inside hyphenated prose/codes like "318-19" or "constant-acceleration", NOT between math symbols
      if (c === '-') {
        const prev = src.slice(start, i);
        const next = src[i + 1] ?? '';
        if ((/^[A-Za-z]{2,}$/.test(prev) && /[A-Za-z]/.test(next)) || (/^\d+$/.test(prev) && /\d/.test(next))) {
          i++;
          continue;
        }
        break;
      }
      // Allow '/' inside compact ratios/units like "dV/dx", "w/cm", "kN/m³", "N/mm²", "wL²/8"
      // ONLY if immediately flanked by non-space non-paren chars
      if (c === '/') {
        const next = src[i + 1] ?? '';
        if (next && !/[\s([\]=≤≥≈≠<>+\-−×·*]/.test(next)) {
          i++;
          continue;
        }
        break;
      }
      // Balanced {...} right after _ or ^ (e.g., M_{cr}, R^{2/3}, e^{-k_d t})
      if ((c === '_' || c === '^') && src[i + 1] === '{') {
        const close = findMatchingClose(src, i + 1);
        if (close !== -1) {
          i = close + 1;
          continue;
        }
      }
      i++;
    }

    let raw = src.slice(start, i);
    let end = i;

    // Strip trailing sentence-ending period (e.g., "2.65." or "y_t." or "f_y.")
    while (raw.length > 1 && raw.endsWith('.')) {
      // Keep abbreviations like "Ch." or "Eq." as prose, strip period from math/numbers
      if (/^(?:Ch|Eq|Fig|Ed|Sec|Ref|al|vs|e\.g|i\.e)\.$/i.test(raw)) break;
      raw = raw.slice(0, -1);
      end--;
    }

    if (raw) {
      tokens.push({ kind: classifyAtom(raw), raw, start, end });
    }
    if (end < i) {
      tokens.push({ kind: 'punct', raw: src.slice(end, i), start: end, end: i });
    }
  }

  return tokens;
}

function isMathCandidateKind(kind: LexKind): boolean {
  return (
    kind === 'strong_math' ||
    kind === 'group_math' ||
    kind === 'rel_op' ||
    kind === 'arith_op' ||
    kind === 'math_func' ||
    kind === 'math_acronym' ||
    kind === 'var' ||
    kind === 'number'
  );
}

function canExtendRunWithToken(
  tokens: LexToken[],
  idx: number,
  runHasStrongOrRel: boolean
): boolean {
  const tok = tokens[idx];
  if (isMathCandidateKind(tok.kind)) {
    // Guard English "a" or "I": only allow if directly adjacent to an operator/strong_math/var in an active equation
    if (tok.kind === 'var' && (tok.raw === 'a' || tok.raw === 'I')) {
      const prev = tokens[idx - 1];
      const next = tokens[idx + 1];
      const adjPrev =
        prev &&
        (prev.kind === 'rel_op' ||
          prev.kind === 'arith_op' ||
          prev.kind === 'strong_math' ||
          prev.kind === 'group_math' ||
          prev.kind === 'math_func' ||
          prev.kind === 'number');
      const adjNext =
        next &&
        (next.kind === 'rel_op' ||
          next.kind === 'arith_op' ||
          next.kind === 'strong_math' ||
          next.kind === 'group_math' ||
          next.kind === 'var');
      return Boolean(adjPrev || adjNext);
    }
    return true;
  }

  // Allow attaching a trailing SI unit right after a numerical RHS (e.g. "u_y = 25 mm", "f′_c = 25 MPa")
  if (tok.kind === 'unit' && runHasStrongOrRel) {
    const prev = tokens[idx - 1];
    if (prev && prev.kind === 'number') {
      return true;
    }
  }

  return false;
}

function isValidMathRun(run: LexToken[]): boolean {
  if (run.length === 0) return false;

  const hasStrong = run.some((t) => t.kind === 'strong_math');
  const hasRel = run.some((t) => t.kind === 'rel_op');
  const hasFunc = run.some((t) => t.kind === 'math_func');
  const hasGroup = run.some((t) => t.kind === 'group_math');
  const hasArith = run.some((t) => t.kind === 'arith_op');
  const hasVarOrAcronym = run.some((t) => t.kind === 'var' || t.kind === 'math_acronym');

  if (hasStrong) return true;

  if (hasRel) {
    // Reject bare operator without operands
    if (run.length < 2) return false;
    // Reject arrow between two non-math items
    if (run.length === 3 && run[1].raw === '→' && !hasVarOrAcronym && !hasGroup) return false;
    // Accept equations/inequalities like "PI = LL - PL", "F = m a", "μ > 1", "0.65 ≤ x ≤ 0.90", "≥ 0.005"
    const hasOperand = run.some(
      (t) => t.kind === 'var' || t.kind === 'math_acronym' || t.kind === 'number' || t.kind === 'group_math'
    );
    return hasOperand;
  }

  if (hasFunc && run.length >= 2) return true;

  if (hasGroup && (hasArith || hasVarOrAcronym || run.some((t) => t.kind === 'number'))) {
    return true;
  }

  // Arithmetic expression involving variables/acronyms (e.g. "LL − PL", "b − d_h", "M / I", "2 × 4")
  if (hasArith && hasVarOrAcronym && run.length >= 3) {
    // Avoid matching "-a" or "+1" unless genuine binary expression
    const opIdx = run.findIndex((t) => t.kind === 'arith_op');
    if (opIdx > 0 && opIdx < run.length - 1) return true;
  }

  // Scientific multiplication like "2.5 × 10" or "500 × 500" -> keep plain unless exponent present (already strong_math)
  return false;
}

function trimMathRun(run: LexToken[]): LexToken[] {
  let start = 0;
  let end = run.length - 1;

  // Trim leading loose operators except unary +/-/−/± or leading comparator (≤, ≥, <, >, ≈) before a number/var
  while (start <= end) {
    const t = run[start];
    if (t.kind === 'arith_op' && t.raw !== '-' && t.raw !== '−' && t.raw !== '±') {
      start++;
      continue;
    }
    if (t.kind === 'rel_op' && !['≤', '≥', '<', '>', '≈'].includes(t.raw)) {
      start++;
      continue;
    }
    break;
  }

  // Trim trailing loose operators
  while (end >= start) {
    const t = run[end];
    if (t.kind === 'arith_op' || t.kind === 'rel_op') {
      end--;
      continue;
    }
    break;
  }

  return run.slice(start, end + 1);
}

// -----------------------------------------------------------------------------
// Pass 3: Convert Detected Prose Math Expression to Crisp KaTeX LaTeX
// -----------------------------------------------------------------------------
function applyUprightAcronyms(tex: string, rawSource: string): string {
  let out = tex;

  // 1) Always-safe acronyms: expressionToLatex splits "B O D" -> "B O D", "E A C" -> "E A C", "F r" -> "F r"
  const alwaysPairs: [RegExp, string][] = [
    [/\bE\s+S\s+A\s+L\b/g, '\\text{ESAL}'],
    [/\bE\s+l\s+e\s+v\b/g, '\\text{Elev}'],
    [/\bU\s+S\s+C\s+S\b/g, '\\text{USCS}'],
    [/\bO\s+C\s+R\b/g, '\\text{OCR}'],
    [/\bC\s+B\s+R\b/g, '\\text{CBR}'],
    [/\bS\s+P\s+T\b/g, '\\text{SPT}'],
    [/\bC\s+P\s+T\b/g, '\\text{CPT}'],
    [/\bB\s+O\s+D(?=_|\b)/g, '\\text{BOD}'],
    [/\bC\s+O\s+D(?=_|\b)/g, '\\text{COD}'],
    [/\bS\s+O\s+R\b/g, '\\text{SOR}'],
    [/\bP\s+H\s+F\b/g, '\\text{PHF}'],
    [/\bS\s+S\s+D\b/g, '\\text{SSD}'],
    [/\bL\s+O\s+S\b/g, '\\text{LOS}'],
    [/\bG\s+S\s+D\b/g, '\\text{GSD}'],
    [/\bB\s+A\s+C\b/g, '\\text{BAC}'],
    [/\bE\s+A\s+C\b/g, '\\text{EAC}'],
    [/\bC\s+P\s+I\b/g, '\\text{CPI}'],
    [/\bS\s+P\s+I\b/g, '\\text{SPI}'],
    [/\bN\s+P\s+V\b/g, '\\text{NPV}'],
    [/\bI\s+R\s+R\b/g, '\\text{IRR}'],
    [/\bD\s+C\s+R\b/g, '\\text{DCR}'],
    [/\bC\s+E\s+V\b/g, '\\text{CEV}'],
    [/\bR\s+e(?=_|\b)/g, '\\text{Re}'],
    [/\bF\s+r(?=_|\b)/g, '\\text{Fr}'],
  ];

  for (const [re, rep] of alwaysPairs) {
    out = out.replace(re, rep);
  }

  // 2) Context-safe 2-letter acronyms (only when that acronym family appears in rawSource)
  if (/\b(?:PI|LL|LI)\b/.test(rawSource)) {
    out = out
      .replace(/\bP\s+I\b/g, '\\text{PI}')
      .replace(/\bL\s+L\b/g, '\\text{LL}')
      .replace(/\bP\s+L\b(?!\s*\^)/g, '\\text{PL}')
      .replace(/\bL\s+I\b/g, '\\text{LI}');
  }

  if (/\b(?:TF|FF|ES|EF|LS|LF)\b/.test(rawSource) && (/\b(?:TF|FF|LS|LF)\b/.test(rawSource) || /\bES\b/.test(rawSource))) {
    out = out
      .replace(/\bT\s+F\b/g, '\\text{TF}')
      .replace(/\bF\s+F\b/g, '\\text{FF}')
      .replace(/\bE\s+S\b/g, '\\text{ES}')
      .replace(/\bE\s+F\b/g, '\\text{EF}')
      .replace(/\bL\s+S\b/g, '\\text{LS}')
      .replace(/\bL\s+F\b/g, '\\text{LF}');
  }

  if (/\b(?:CPI|SPI|EAC|BAC|EV|PV)\b/.test(rawSource)) {
    out = out
      .replace(/\bE\s+V\b/g, '\\text{EV}')
      .replace(/\bP\s+V\b/g, '\\text{PV}')
      .replace(/\bA\s+C\b/g, '\\text{AC}');
  }

  if (/\b(?:HI|BM|BS|Elev)\b/.test(rawSource)) {
    out = out
      .replace(/\bH\s+I\b/g, '\\text{HI}')
      .replace(/\bB\s+M\b/g, '\\text{BM}')
      .replace(/\bB\s+S\b/g, '\\text{BS}');
  }

  if (/\bw\/cm\b/.test(rawSource)) {
    out = out.replace(/\\frac\{w\}\{c\s+m\}/g, '\\frac{w}{\\text{cm}}');
  }

  return out;
}

function convertRunToLatex(run: LexToken[], rawSlice: string): string {
  // Check if the last token is an attached SI unit after a number (e.g., "u_y = 25 mm", "L = 6 m", "f′_c = 25 MPa")
  let unitLatex = '';
  let coreRaw = rawSlice.trim();

  const lastTok = run[run.length - 1];
  const prevTok = run.length >= 2 ? run[run.length - 2] : null;
  const hasRelInRun = run.some((t) => t.kind === 'rel_op');
  if (
    lastTok &&
    prevTok &&
    prevTok.kind === 'number' &&
    (lastTok.kind === 'unit' || (hasRelInRun && lastTok.kind === 'var' && lastTok.raw in SI_UNIT_MAP))
  ) {
    const mapped = SI_UNIT_MAP[lastTok.raw];
    if (mapped) {
      unitLatex = `\\,${mapped}`;
      const stripLen = rawSlice.length - (lastTok.start - run[0].start);
      coreRaw = rawSlice.slice(0, rawSlice.length - stripLen).trim();
    }
  }

  let tex: string;
  if (/\\[A-Za-z]+/.test(coreRaw)) {
    tex = sanitizeUnicodeInLatex(coreRaw);
  } else {
    // Handle subscripted closing parentheses like (N_1)_{60} or (N_1)_60 which TextbookMath's AST doesn't attach to RP
    const parenSubMatch = coreRaw.match(/^\((.+)\)_(\{[^}]+\}|[A-Za-z0-9]+)$/);
    if (parenSubMatch) {
      const innerTex = applyUprightAcronyms(expressionToLatex(parenSubMatch[1], true), parenSubMatch[1]);
      const rawSub = parenSubMatch[2].startsWith('{')
        ? parenSubMatch[2].slice(1, -1)
        : parenSubMatch[2];
      const subTex = rawSub.length === 1 ? `_${rawSub}` : `_{${rawSub}}`;
      tex = `\\left(${innerTex}\\right)${subTex}`;
    } else {
      // Normalize any embedded (X)_sub inside a larger expression before expressionToLatex
      const hasEmbeddedParenSub = /\([^()]+\)_(\{[^}]+\}|[A-Za-z0-9]+)/.test(coreRaw);
      if (hasEmbeddedParenSub) {
        const replaced = coreRaw.replace(
          /\(([^()]+)\)_(\{[^}]+\}|[A-Za-z0-9]+)/g,
          (_, inner, sub) => {
            const innerTex = expressionToLatex(inner, true);
            const cleanSub = sub.startsWith('{') ? sub : `{${sub}}`;
            return `\\left(${innerTex}\\right)_${cleanSub}`;
          }
        );
        tex = sanitizeUnicodeInLatex(replaced);
      } else {
        tex = expressionToLatex(coreRaw, true);
        tex = applyUprightAcronyms(tex, coreRaw);
      }
    }
  }

  return unitLatex ? `${tex}${unitLatex}` : tex;
}

function processNonPersianChunk(src: string): ProseMathSegment[] {
  const tokens = lexNonPersianChunk(src);
  if (tokens.length === 0) {
    return src ? [{ kind: 'text', value: src }] : [];
  }

  const segments: ProseMathSegment[] = [];
  let cursor = 0;
  let i = 0;

  while (i < tokens.length) {
    const startTok = tokens[i];
    if (!isMathCandidateKind(startTok.kind)) {
      i++;
      continue;
    }

    // Greedily collect a maximal candidate math run
    let j = i;
    let runHasStrongOrRel = startTok.kind === 'strong_math' || startTok.kind === 'rel_op';
    while (j < tokens.length) {
      if (j > i) {
        // Never bridge across punctuation or prose tokens
        const gap = src.slice(tokens[j - 1].end, tokens[j].start);
        if (/[^\s]/.test(gap)) break;
        if (!canExtendRunWithToken(tokens, j, runHasStrongOrRel)) break;
      } else {
        if (!canExtendRunWithToken(tokens, j, runHasStrongOrRel)) break;
      }
      if (tokens[j].kind === 'strong_math' || tokens[j].kind === 'rel_op') {
        runHasStrongOrRel = true;
      }
      j++;
    }

    if (j === i) {
      i++;
      continue;
    }

    const trimmedRun = trimMathRun(tokens.slice(i, j));
    if (trimmedRun.length > 0 && isValidMathRun(trimmedRun)) {
      const runStart = trimmedRun[0].start;
      const runEnd = trimmedRun[trimmedRun.length - 1].end;
      const rawSlice = src.slice(runStart, runEnd);
      const tex = convertRunToLatex(trimmedRun, rawSlice);

      // Verify KaTeX compiles with throwOnError: true; otherwise fall back to plain text
      if (tex && renderSafeStaticKatex(tex, false) !== null) {
        if (runStart > cursor) {
          segments.push({ kind: 'text', value: src.slice(cursor, runStart) });
        }
        segments.push({ kind: 'math', tex, raw: rawSlice, displayMode: false });
        cursor = runEnd;
      }
    }

    i = j;
  }

  if (cursor < src.length) {
    segments.push({ kind: 'text', value: src.slice(cursor) });
  }

  return segments;
}

// Hard prose boundaries that never appear inside an inline math expression:
// Persian/Arabic letters, Persian punctuation, em/en dashes, colons (except \:), newlines
const HARD_PROSE_BOUNDARY_RE = /([\u0600-\u06FF\u200C]+|[؛،؟«»—–\n\r]+|(?<!\\):)/;

function processPlainSegment(plain: string): ProseMathSegment[] {
  if (!plain) return [];
  const parts = plain.split(HARD_PROSE_BOUNDARY_RE);
  const out: ProseMathSegment[] = [];

  for (const part of parts) {
    if (!part) continue;
    if (HARD_PROSE_BOUNDARY_RE.test(part)) {
      out.push({ kind: 'text', value: part });
    } else {
      const sub = processNonPersianChunk(part);
      for (const seg of sub) {
        out.push(seg);
      }
    }
  }
  return out;
}

function mergeAdjacentTextSegments(segments: ProseMathSegment[]): ProseMathSegment[] {
  const merged: ProseMathSegment[] = [];
  for (const seg of segments) {
    const prev = merged[merged.length - 1];
    if (seg.kind === 'text' && prev && prev.kind === 'text') {
      prev.value += seg.value;
    } else {
      merged.push(seg);
    }
  }
  return merged;
}

/**
 * Segments bilingual Persian/English engineering prose into alternating plain text
 * and validated KaTeX math spans. Supports both explicit LaTeX ($...$, $$...$$,
 * \(...\), \[...\]) and un-delimited textbook math (M_{cr} = f_r I_g / y_t,
 * f_r = 0.62 λ √f′_c, Ω_t = 1.67, τ_f = c′ + σ′ tan φ′, V = (1/n) R^{2/3} S_0^{1/2}).
 *
 * Guarantees zero KaTeX runtime errors: any candidate that fails KaTeX strict parsing
 * gracefully falls back to plain text.
 */
export function segmentProseMath(text: string): ProseMathSegment[] {
  if (!text) return [];
  const cached = segmentCache.get(text);
  if (cached !== undefined) return cached;

  const explicitChunks = splitExplicitDelimiters(text);
  const rawSegments: ProseMathSegment[] = [];

  for (const chunk of explicitChunks) {
    if (chunk.kind === 'delimited' && chunk.inner) {
      const tex = sanitizeUnicodeInLatex(chunk.inner);
      if (renderSafeStaticKatex(tex, Boolean(chunk.displayMode)) !== null) {
        rawSegments.push({
          kind: 'math',
          tex,
          raw: chunk.value,
          displayMode: chunk.displayMode,
        });
      } else {
        rawSegments.push({ kind: 'text', value: chunk.value });
      }
    } else {
      rawSegments.push(...processPlainSegment(chunk.value));
    }
  }

  const finalSegments = mergeAdjacentTextSegments(rawSegments);
  segmentCache.set(text, finalSegments);
  return finalSegments;
}
