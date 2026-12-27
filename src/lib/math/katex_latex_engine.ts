import { BoundedCache } from '../../platform/math/math_cache';

export const latexCache = new BoundedCache<string>(4000);
const formulaClausesCache = new BoundedCache<string[]>(2000);

const PERSIAN_CHAR_RE = /[\u0600-\u06FF]/;
const MORD_TEXT_OPEN = '<span class="mord text">';

/**
 * Post-processes KaTeX HTML so Persian/Arabic characters inside \text{...}
 * (including KaTeX's nested <span class="mord"> children) render right-to-left
 * with the Vazirmatn font instead of disconnected LTR glyphs.
 */
export function enhanceKatexPersianHtml(html: string): string {
  if (!PERSIAN_CHAR_RE.test(html) || !html.includes(MORD_TEXT_OPEN)) return html;

  let out = '';
  let pos = 0;
  while (pos < html.length) {
    const idx = html.indexOf(MORD_TEXT_OPEN, pos);
    if (idx === -1) {
      out += html.slice(pos);
      break;
    }
    out += html.slice(pos, idx);

    // Find matching </span> for this <span class="mord text">
    let depth = 1;
    let cursor = idx + MORD_TEXT_OPEN.length;
    while (cursor < html.length && depth > 0) {
      const nextOpen = html.indexOf('<span', cursor);
      const nextClose = html.indexOf('</span>', cursor);
      if (nextClose === -1) {
        cursor = html.length;
        break;
      }
      if (nextOpen !== -1 && nextOpen < nextClose) {
        depth++;
        cursor = nextOpen + 5;
      } else {
        depth--;
        cursor = nextClose + 7;
      }
    }

    const inner = html.slice(idx + MORD_TEXT_OPEN.length, cursor - 7);
    if (PERSIAN_CHAR_RE.test(inner)) {
      out += `<span class="mord text katex-fa-text" dir="rtl">${inner}</span>`;
    } else {
      out += html.slice(idx, cursor);
    }
    pos = cursor;
  }
  return out;
}

const GREEK_TO_TEX: Record<string, string> = {
  σ: '\\sigma',
  ς: '\\sigma',
  τ: '\\tau',
  ε: '\\varepsilon',
  γ: '\\gamma',
  δ: '\\delta',
  Δ: '\\Delta',
  θ: '\\theta',
  Θ: '\\Theta',
  φ: '\\varphi',
  ρ: '\\rho',
  ν: '\\nu',
  α: '\\alpha',
  β: '\\beta',
  ζ: '\\zeta',
  η: '\\eta',
  κ: '\\kappa',
  λ: '\\lambda',
  Λ: '\\Lambda',
  ξ: '\\xi',
  ψ: '\\psi',
  Ψ: '\\Psi',
  ω: '\\omega',
  π: '\\pi',
  Π: '\\Pi',
  Γ: '\\Gamma',
  Φ: '\\Phi',
  Ω: '\\Omega',
  μ: '\\mu',
};

export const SUPER_MAP: Record<string, string> = {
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
};

export const SUB_MAP: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
};

const TRIG_FUNCS = new Set(['sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'ln', 'log']);
const ITALIC_SUB_PAIRS = new Set(['xy', 'xi', 'yi', 'xf', 'yf', 'yz', 'xz', 'ab']);

/**
 * Safely normalizes stray Unicode math glyphs inside raw LaTeX expressions
 * (outside \text{...} blocks) so KaTeX renders crisp TeX glyphs with zero warnings.
 */
export function sanitizeUnicodeInLatex(tex: string): string {
  if (!tex) return '';
  // Math-only commands inside unit labels and accented text break KaTeX text mode.
  let prevTex = '';
  while (prevTex !== tex) {
    prevTex = tex;
    tex = tex.replace(/\\text\{([^{}]*?)\s*\\cdot(?:\s+|(?![a-zA-Z]))([^{}]*)\}/g, '\\text{$1·$2}');
  }
  tex = tex.replace(
    /\\text\{([^{}]*)\\acute\{([a-zA-Z])\}\}/g,
    (_, prefix, letter) => '\\text{' + prefix + (letter + '\u0301').normalize('NFC') + '}'
  );
  // Fast exit if pure ASCII
  if (!/[^\x00-\x7F]/.test(tex)) return tex;

  // Split around \text{...} so we preserve Persian/English prose inside \text{...}
  let out = '';
  let i = 0;
  while (i < tex.length) {
    if (tex.startsWith('\\text{', i)) {
      let depth = 0;
      let j = i + 5;
      while (j < tex.length) {
        if (tex[j] === '\\') {
          j += 2;
          continue;
        }
        if (tex[j] === '{') depth++;
        else if (tex[j] === '}') {
          depth--;
          if (depth === 0) {
            j++;
            break;
          }
        }
        j++;
      }
      out += tex.slice(i, j);
      i = j;
      continue;
    }

    // Collect maximal non-\text chunk
    const nextText = tex.indexOf('\\text{', i);
    const end = nextText === -1 ? tex.length : nextText;
    let chunk = tex.slice(i, end);

    chunk = chunk
      .replace(/\u2212/g, '-')
      .replace(/\u2032/g, "'")
      .replace(/\u2033/g, "''")
      .replace(/≤/g, '\\le ')
      .replace(/≥/g, '\\ge ')
      .replace(/≈/g, '\\approx ')
      .replace(/≠/g, '\\ne ')
      .replace(/⇒/g, '\\Rightarrow ')
      .replace(/→/g, '\\to ')
      .replace(/∝/g, '\\propto ')
      .replace(/≪/g, '\\ll ')
      .replace(/≫/g, '\\gg ')
      .replace(/∞/g, '\\infty ')
      .replace(/±/g, '\\pm ')
      .replace(/×/g, '\\times ')
      .replace(/·/g, '\\cdot ')
      .replace(/°/g, '^\\circ ')
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => {
        const ascii = m
          .split('')
          .map((ch) => SUPER_MAP[ch] ?? ch)
          .join('');
        return ascii.length > 1 ? `^{${ascii}}` : `^${ascii}`;
      })
      .replace(/[₀₁₂₃₄₅₆₇₈₉]+(?:,[₀₁₂₃₄₅₆₇₈₉]+)*/g, (m) => {
        const ascii = m
          .split('')
          .map((ch) => SUB_MAP[ch] ?? ch)
          .join('');
        return ascii.length > 1 ? `_{${ascii}}` : `_${ascii}`;
      })
      .replace(/[σςτεγδΔθφρναβζηκλΛξψΨωπΠΓΦΩμ]/g, (ch) => {
        const mapped = GREEK_TO_TEX[ch];
        return mapped ? `${mapped} ` : ch;
      });

    out += chunk;
    i = end;
  }
  return out;
}

// -----------------------------------------------------------------------------
// Printed-Textbook Mathematical Typesetting Engine (Recursive Parser)
// Supports both standard LaTeX delimiters ($...$, $$...$$, \(...\), \[...\])
// and automatic conversion of engineering formulas (fractions, radicals,
// Greek symbols, subscripts, superscripts, sums, integrals) to printed LaTeX.
// -----------------------------------------------------------------------------

type Token =
  | { type: 'SEP'; val: ',' | ';' }
  | { type: 'REL'; val: string }
  | { type: 'ADD'; val: string }
  | { type: 'MUL'; val: string }
  | { type: 'DIV' }
  | { type: 'LP'; kind: '(' | '[' | '{' }
  | { type: 'RP'; kind: ')' | ']' | '}' }
  | { type: 'BAR' }
  | { type: 'SQRT' }
  | { type: 'SUM' }
  | { type: 'INT' }
  | { type: 'DEG' }
  | { type: 'SUP'; val: string }
  | { type: 'FUNC'; val: string }
  | { type: 'ATOM'; tex: string }
  | { type: 'NUM'; val: string };

type AstNode =
  | { kind: 'atom'; tex: string; sup?: string }
  | { kind: 'group'; open: '(' | '[' | '{'; inner: AstNode; sup?: string }
  | { kind: 'abs'; inner: AstNode; sup?: string }
  | { kind: 'sqrt'; inner: AstNode; sup?: string }
  | { kind: 'unary'; op: string; right: AstNode }
  | { kind: 'prefix_op'; op: '\\sum' | '\\int'; right: AstNode }
  | { kind: 'func'; name: string; sup?: string; arg: AstNode }
  | { kind: 'mul'; items: { node: AstNode; sep: '' | '\\cdot' | '\\times' }[] }
  | { kind: 'div'; num: AstNode; den: AstNode }
  | { kind: 'add'; head: AstNode; tail: { op: string; node: AstNode }[] }
  | { kind: 'rel'; head: AstNode; tail: { op: string; node: AstNode }[] }
  | { kind: 'list'; head: AstNode; tail: { sep: ',' | ';'; node: AstNode }[] };

function formatSubscript(rawSub: string): string {
  const parts = rawSub.split(',').map((part) => {
    if (!part) return '';
    if (/^[0-9]+$/.test(part)) return part;
    if (part.length === 1) return part;
    if (ITALIC_SUB_PAIRS.has(part)) return part;
    return `\\text{${part}}`;
  });
  const joined = parts.join(',');
  return joined.length === 1 ? `_${joined}` : `_{${joined}}`;
}

function preNormalize(raw: string): string {
  let s = raw.trim();

  // Strip surrounding LaTeX delimiters if passed directly
  if (s.startsWith('$$') && s.endsWith('$$')) s = s.slice(2, -2).trim();
  else if (s.startsWith('$') && s.endsWith('$')) s = s.slice(1, -1).trim();
  else if (s.startsWith('\\(') && s.endsWith('\\)')) s = s.slice(2, -2).trim();
  else if (s.startsWith('\\[') && s.endsWith('\\]')) s = s.slice(2, -2).trim();

  // Accent combining marks: ȳ -> @By, ỹ -> @Ty, u̇ -> @Du, ü/ü -> @Uu
  s = s.replace(/([A-Za-z])\u0304/g, '@B$1');
  s = s.replace(/([A-Za-z])\u0303/g, '@T$1');
  s = s.replace(/([A-Za-z])\u0307/g, '@D$1');
  s = s.replace(/([A-Za-z])\u0308/g, '@U$1');
  s = s.replace(/\u00fc/g, '@Uu');
  s = s.replace(/\u00dc/g, '@UU');

  // Common shorthands without underscore
  s = s.replace(/\bIxy\b/g, 'I_xy');
  s = s.replace(/\bIx\b/g, 'I_x');
  s = s.replace(/\bIy\b/g, 'I_y');

  // Prime & Unicode minus
  s = s.replace(/\u2032/g, "'");
  s = s.replace(/\u2212/g, '-');

  // Unicode superscripts (e.g. 10⁻⁶ -> 10^{-6}, d² -> d^2)
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => {
    const ascii = m
      .split('')
      .map((ch) => SUPER_MAP[ch] ?? ch)
      .join('');
    return ascii.length > 1 ? `^{${ascii}}` : `^${ascii}`;
  });

  // Unicode subscripts (e.g. σ₁,₂ -> σ_1,2 , σ₀ -> σ_0)
  s = s.replace(/[₀₁₂₃₄₅₆₇₈₉]+(?:,[₀₁₂₃₄₅₆₇₈₉]+)*/g, (m) => {
    const ascii = m
      .split('')
      .map((ch) => SUB_MAP[ch] ?? ch)
      .join('');
    return `_${ascii}`;
  });

  s = s.replace(/__/g, '_');

  return s;
}

function tokenize(src: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  const isGreek = (ch: string) => ch in GREEK_TO_TEX;
  const isAlpha = (ch: string) => /[A-Za-z]/.test(ch);
  const isAlnum = (ch: string) => /[A-Za-z0-9]/.test(ch);

  while (i < src.length) {
    const ch = src[i];

    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (ch === '⇒') {
      tokens.push({ type: 'REL', val: '\\Rightarrow' });
      i++;
      continue;
    }
    if (ch === '≤') {
      tokens.push({ type: 'REL', val: '\\le' });
      i++;
      continue;
    }
    if (ch === '≥') {
      tokens.push({ type: 'REL', val: '\\ge' });
      i++;
      continue;
    }
    if (ch === '≈') {
      tokens.push({ type: 'REL', val: '\\approx' });
      i++;
      continue;
    }
    if (ch === '≠') {
      tokens.push({ type: 'REL', val: '\\ne' });
      i++;
      continue;
    }
    if (ch === '→') {
      tokens.push({ type: 'REL', val: '\\to' });
      i++;
      continue;
    }
    if (ch === '∝') {
      tokens.push({ type: 'REL', val: '\\propto' });
      i++;
      continue;
    }
    if (ch === '≪') {
      tokens.push({ type: 'REL', val: '\\ll' });
      i++;
      continue;
    }
    if (ch === '≫') {
      tokens.push({ type: 'REL', val: '\\gg' });
      i++;
      continue;
    }
    if (ch === '∞') {
      tokens.push({ type: 'ATOM', tex: '\\infty' });
      i++;
      continue;
    }
    if (ch === '%') {
      tokens.push({ type: 'ATOM', tex: '\\%' });
      i++;
      continue;
    }
    if (ch === ',' || ch === ';') {
      tokens.push({ type: 'SEP', val: ch });
      i++;
      continue;
    }
    if (ch === '=' || ch === '<' || ch === '>') {
      tokens.push({ type: 'REL', val: ch });
      i++;
      continue;
    }

    if (ch === '+' || ch === '-') {
      tokens.push({ type: 'ADD', val: ch });
      i++;
      continue;
    }
    if (ch === '±') {
      tokens.push({ type: 'ADD', val: '\\pm' });
      i++;
      continue;
    }

    if (ch === '·' || ch === '*') {
      tokens.push({ type: 'MUL', val: '\\cdot' });
      i++;
      continue;
    }
    if (ch === '×') {
      tokens.push({ type: 'MUL', val: '\\times' });
      i++;
      continue;
    }
    if (ch === '/') {
      tokens.push({ type: 'DIV' });
      i++;
      continue;
    }

    if (ch === '(' || ch === '[' || ch === '{') {
      tokens.push({ type: 'LP', kind: ch });
      i++;
      continue;
    }
    if (ch === ')' || ch === ']' || ch === '}') {
      tokens.push({ type: 'RP', kind: ch });
      i++;
      continue;
    }
    if (ch === '|') {
      tokens.push({ type: 'BAR' });
      i++;
      continue;
    }

    if (ch === '√') {
      tokens.push({ type: 'SQRT' });
      i++;
      continue;
    }
    if (ch === 'Σ') {
      tokens.push({ type: 'SUM' });
      i++;
      continue;
    }
    if (ch === '∫') {
      tokens.push({ type: 'INT' });
      i++;
      continue;
    }
    if (ch === '°') {
      tokens.push({ type: 'DEG' });
      i++;
      continue;
    }

    // Explicit exponent ^... (either {...}, digits [0-9]+, single letter, or math marker */+/-)
    if (ch === '^') {
      i++;
      if (src[i] === '{') {
        const end = src.indexOf('}', i + 1);
        if (end !== -1) {
          tokens.push({ type: 'SUP', val: src.slice(i + 1, end) });
          i = end + 1;
        }
      } else if (i < src.length && /[0-9]/.test(src[i])) {
        let j = i;
        while (j < src.length && /[0-9]/.test(src[j])) j++;
        tokens.push({ type: 'SUP', val: src.slice(i, j) });
        i = j;
      } else if (i < src.length && /[A-Za-z*+\-]/.test(src[i])) {
        tokens.push({ type: 'SUP', val: src[i] });
        i++;
      }
      continue;
    }

    // Number
    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < src.length && /[0-9.]/.test(src[j])) j++;
      tokens.push({ type: 'NUM', val: src.slice(i, j) });
      i = j;
      continue;
    }

    // Accented variable marker @B (\bar), @T (\tilde), @D (\dot), @U (\ddot)
    if (
      ch === '@' &&
      (src[i + 1] === 'B' || src[i + 1] === 'T' || src[i + 1] === 'D' || src[i + 1] === 'U') &&
      i + 2 < src.length
    ) {
      const cmd =
        src[i + 1] === 'B'
          ? '\\bar'
          : src[i + 1] === 'T'
            ? '\\tilde'
            : src[i + 1] === 'D'
              ? '\\dot'
              : '\\ddot';
      const base = src[i + 2];
      i += 3;
      let tex = `${cmd}{${base}}`;
      while (src[i] === "'") {
        tex += "'";
        i++;
      }
      if (src[i] === '_') {
        i++;
        let sub = '';
        if (src[i] === '{') {
          const end = src.indexOf('}', i + 1);
          if (end !== -1) {
            sub = src.slice(i + 1, end);
            i = end + 1;
          }
        } else {
          const start = i;
          while (i < src.length && (isAlnum(src[i]) || (src[i] === ',' && i + 1 < src.length && isAlnum(src[i + 1])))) {
            i++;
          }
          sub = src.slice(start, i);
        }
        if (sub) tex += formatSubscript(sub);
      }
      while (src[i] === "'") {
        tex += "'";
        i++;
      }
      tokens.push({ type: 'ATOM', tex });
      continue;
    }

    // Named function (sin, cos, tan, ...) or special multi-letter constant (FS)
    if (isAlpha(ch)) {
      const rest = src.slice(i);
      const funcMatch = rest.match(/^(sin|cos|tan|cot|sec|csc|ln|log)(?![A-Za-z])/);
      if (funcMatch) {
        tokens.push({ type: 'FUNC', val: funcMatch[1] });
        i += funcMatch[1].length;
        continue;
      }
      if (rest.startsWith('FS') && !isAlnum(rest[2] || '')) {
        tokens.push({ type: 'ATOM', tex: '\\text{FS}' });
        i += 2;
        continue;
      }
    }

    // Single variable atom (Greek or Latin letter) + optional primes + optional _sub
    if (isGreek(ch) || isAlpha(ch)) {
      const base = GREEK_TO_TEX[ch] ?? ch;
      i++;
      let primes = '';
      while (src[i] === "'") {
        primes += "'";
        i++;
      }
      let subTex = '';
      if (src[i] === '_') {
        i++;
        let sub = '';
        if (src[i] === '{') {
          const end = src.indexOf('}', i + 1);
          if (end !== -1) {
            sub = src.slice(i + 1, end);
            i = end + 1;
          }
        } else {
          const start = i;
          while (
            i < src.length &&
            (isAlnum(src[i]) ||
              src[i] in GREEK_TO_TEX ||
              (src[i] === ',' && i + 1 < src.length && (isAlnum(src[i + 1]) || src[i + 1] in GREEK_TO_TEX)))
          ) {
            i++;
          }
          sub = src.slice(start, i);
        }
        if (sub) {
          const mapped = sub
            .split('')
            .map((c) => (c in GREEK_TO_TEX ? GREEK_TO_TEX[c] + ' ' : c))
            .join('')
            .trim();
          if (mapped.includes('\\')) {
            subTex = `_{${mapped}}`;
          } else {
            subTex = formatSubscript(sub);
          }
        }
      }
      while (src[i] === "'") {
        primes += "'";
        i++;
      }
      tokens.push({ type: 'ATOM', tex: `${base}${subTex}${primes}` });
      continue;
    }

    i++;
  }

  return tokens;
}

class Parser {
  private pos = 0;
  constructor(private readonly tokens: Token[]) {}

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private next(): Token | undefined {
    return this.tokens[this.pos++];
  }

  parse(stopAtBar = false): AstNode {
    return this.parseList(stopAtBar);
  }

  private parseList(stopAtBar: boolean): AstNode {
    const head = this.parseRel(stopAtBar);
    const tail: { sep: ',' | ';'; node: AstNode }[] = [];
    while (this.peek()?.type === 'SEP') {
      const sep = (this.next() as { type: 'SEP'; val: ',' | ';' }).val;
      const node = this.parseRel(stopAtBar);
      tail.push({ sep, node });
    }
    return tail.length ? { kind: 'list', head, tail } : head;
  }

  private parseRel(stopAtBar: boolean): AstNode {
    const head = this.parseAdd(stopAtBar);
    const tail: { op: string; node: AstNode }[] = [];
    while (this.peek()?.type === 'REL') {
      const op = (this.next() as { type: 'REL'; val: string }).val;
      const node = this.parseAdd(stopAtBar);
      tail.push({ op, node });
    }
    return tail.length ? { kind: 'rel', head, tail } : head;
  }

  private parseAdd(stopAtBar: boolean): AstNode {
    const head = this.parseFrac(stopAtBar);
    const tail: { op: string; node: AstNode }[] = [];
    while (this.peek()?.type === 'ADD') {
      const op = (this.next() as { type: 'ADD'; val: string }).val;
      const node = this.parseFrac(stopAtBar);
      tail.push({ op, node });
    }
    return tail.length ? { kind: 'add', head, tail } : head;
  }

  private parseFrac(stopAtBar: boolean): AstNode {
    let left = this.parseMul(stopAtBar);
    while (this.peek()?.type === 'DIV') {
      this.next();
      const right = this.parseMul(stopAtBar);
      left = { kind: 'div', num: left, den: right };
    }
    return left;
  }

  private canStartPrimary(tok: Token | undefined, stopAtBar: boolean): boolean {
    if (!tok) return false;
    if (tok.type === 'BAR') return !stopAtBar;
    return (
      tok.type === 'LP' ||
      tok.type === 'SQRT' ||
      tok.type === 'SUM' ||
      tok.type === 'INT' ||
      tok.type === 'FUNC' ||
      tok.type === 'ATOM' ||
      tok.type === 'NUM'
    );
  }

  private parseMul(stopAtBar: boolean): AstNode {
    const items: { node: AstNode; sep: '' | '\\cdot' | '\\times' }[] = [];
    items.push({ node: this.parseUnary(stopAtBar), sep: '' });

    while (true) {
      const tok = this.peek();
      if (tok?.type === 'MUL') {
        const sep = tok.val as '\\cdot' | '\\times';
        this.next();
        const right = this.parseUnary(stopAtBar);
        items.push({ node: right, sep });
      } else if (this.canStartPrimary(tok, stopAtBar)) {
        const right = this.parseUnary(stopAtBar);
        items.push({ node: right, sep: '' });
      } else {
        break;
      }
    }

    return items.length === 1 ? items[0].node : { kind: 'mul', items };
  }

  private parseUnary(stopAtBar: boolean): AstNode {
    const tok = this.peek();
    if (tok?.type === 'ADD') {
      const op = tok.val;
      this.next();
      const right = this.parseUnary(stopAtBar);
      return { kind: 'unary', op, right };
    }
    if (tok?.type === 'SUM' || tok?.type === 'INT') {
      const op = tok.type === 'SUM' ? '\\sum' : '\\int';
      this.next();
      const right = this.parsePrimary(stopAtBar);
      return { kind: 'prefix_op', op, right };
    }
    if (tok?.type === 'SQRT') {
      this.next();
      const inner = this.parsePrimary(stopAtBar);
      const sup = this.consumePostModifiers();
      return { kind: 'sqrt', inner, sup };
    }
    if (tok?.type === 'FUNC') {
      const name = tok.val;
      this.next();
      let sup: string | undefined;
      if (this.peek()?.type === 'SUP') {
        sup = (this.next() as { type: 'SUP'; val: string }).val;
      }
      const arg = this.parsePrimary(stopAtBar);
      return { kind: 'func', name, sup, arg };
    }
    return this.parsePrimary(stopAtBar);
  }

  private consumePostModifiers(): string | undefined {
    const parts: string[] = [];
    while (true) {
      const tok = this.peek();
      if (tok?.type === 'DEG') {
        this.next();
        parts.push('\\circ');
      } else if (tok?.type === 'SUP') {
        this.next();
        parts.push(tok.val);
      } else {
        break;
      }
    }
    if (!parts.length) return undefined;
    return parts.join('');
  }

  private parsePrimary(stopAtBar: boolean): AstNode {
    const tok = this.peek();
    if (!tok) return { kind: 'atom', tex: '' };

    if (tok.type === 'LP') {
      const open = tok.kind;
      const expectedClose = open === '(' ? ')' : open === '[' ? ']' : '}';
      this.next();
      const inner = this.parseList(false);
      if (this.peek()?.type === 'RP' && (this.peek() as { type: 'RP'; kind: string }).kind === expectedClose) {
        this.next();
      } else if (this.peek()?.type === 'RP') {
        this.next();
      }
      const sup = this.consumePostModifiers();
      return { kind: 'group', open, inner, sup };
    }

    if (tok.type === 'BAR' && !stopAtBar) {
      this.next();
      const inner = this.parseRel(true);
      if (this.peek()?.type === 'BAR') {
        this.next();
      }
      const sup = this.consumePostModifiers();
      return { kind: 'abs', inner, sup };
    }

    if (tok.type === 'ATOM') {
      this.next();
      const sup = this.consumePostModifiers();
      return { kind: 'atom', tex: tok.tex, sup };
    }

    if (tok.type === 'NUM') {
      this.next();
      const sup = this.consumePostModifiers();
      return { kind: 'atom', tex: tok.val, sup };
    }

    this.next();
    return { kind: 'atom', tex: '' };
  }
}

function formatSup(sup?: string): string {
  if (!sup) return '';
  return sup.length === 1 ? `^${sup}` : `^{${sup}}`;
}

function unwrapGroupForContainer(node: AstNode): AstNode {
  if (node.kind === 'group' && !node.sup && (node.open === '(' || node.open === '[')) {
    return node.inner;
  }
  return node;
}

function stripLeadingUnaryMinus(node: AstNode): { neg: boolean; inner: AstNode } {
  if (node.kind === 'unary' && node.op === '-') {
    return { neg: true, inner: unwrapGroupForContainer(node.right) };
  }
  if (node.kind === 'group' && !node.sup && node.open === '(') {
    const res = stripLeadingUnaryMinus(node.inner);
    if (res.neg) return res;
  }
  return { neg: false, inner: node };
}

function hasLeadingNeg(node: AstNode): boolean {
  if (node.kind === 'unary' && (node.op === '-' || node.op === '\\pm')) return true;
  if (node.kind === 'div') return hasLeadingNeg(node.num);
  if (node.kind === 'mul' && node.items.length > 0) return hasLeadingNeg(node.items[0].node);
  return false;
}

function astToLatex(node: AstNode, inlineMode = false): string {
  switch (node.kind) {
    case 'atom':
      return `${node.tex}${formatSup(node.sup)}`;

    case 'unary': {
      const rightTex = astToLatex(node.right, inlineMode);
      const sep = node.op.startsWith('\\') && /^[A-Za-z]/.test(rightTex) ? ' ' : '';
      return `${node.op}${sep}${rightTex}`;
    }

    case 'prefix_op': {
      const inner = unwrapGroupForContainer(node.right);
      if (node.op === '\\sum' && node.right.kind === 'group' && node.right.open === '[') {
        return `\\sum ${astToLatex(inner, inlineMode)}`;
      }
      return `${node.op} ${astToLatex(node.right, inlineMode)}`;
    }

    case 'sqrt': {
      const inner = unwrapGroupForContainer(node.inner);
      return `\\sqrt{${astToLatex(inner, inlineMode)}}${formatSup(node.sup)}`;
    }

    case 'abs':
      return `\\left|${astToLatex(node.inner, inlineMode)}\\right|${formatSup(node.sup)}`;

    case 'func': {
      const fn = TRIG_FUNCS.has(node.name) ? `\\${node.name}` : `\\text{${node.name}}`;
      const sup = formatSup(node.sup);
      if (node.arg.kind === 'group' && !node.arg.sup && node.arg.inner.kind === 'atom' && !node.arg.inner.sup) {
        return `${fn}${sup}\\,${astToLatex(node.arg.inner, inlineMode)}`;
      }
      const argTex = astToLatex(node.arg, inlineMode);
      const sep = !sup && fn.startsWith('\\') && /^[A-Za-z]/.test(argTex) ? ' ' : '';
      return `${fn}${sup}${sep}${argTex}`;
    }

    case 'group': {
      if (!node.sup && node.open === '(' && node.inner.kind === 'div' && !hasLeadingNeg(node.inner)) {
        return astToLatex(node.inner, inlineMode);
      }
      if (node.open === '[') {
        return `\\left[${astToLatex(node.inner, inlineMode)}\\right]${formatSup(node.sup)}`;
      }
      if (node.open === '{') {
        return `\\left\\{${astToLatex(node.inner, inlineMode)}\\right\\}${formatSup(node.sup)}`;
      }
      return `\\left(${astToLatex(node.inner, inlineMode)}\\right)${formatSup(node.sup)}`;
    }

    case 'div': {
      const { neg, inner: cleanNum } = stripLeadingUnaryMinus(unwrapGroupForContainer(node.num));
      const finalNum = unwrapGroupForContainer(cleanNum);
      const finalDen = unwrapGroupForContainer(node.den);
      const fracCmd = inlineMode ? '\\frac' : '\\dfrac';
      const frac = `${fracCmd}{${astToLatex(finalNum, inlineMode)}}{${astToLatex(finalDen, inlineMode)}}`;
      return neg ? `-${frac}` : frac;
    }

    case 'mul': {
      return node.items
        .map((it, idx) => {
          const piece = astToLatex(it.node, inlineMode);
          if (idx === 0) return piece;
          if (!it.sep) {
            // Add thin space before differential d if inside integral expression
            return piece === 'd' ? `\\,${piece}` : `${piece}`;
          }
          return `${it.sep} ${piece}`;
        })
        .join(' ');
    }

    case 'add': {
      const headTex = astToLatex(node.head, inlineMode);
      const tailTex = node.tail.map((t) => `${t.op} ${astToLatex(t.node, inlineMode)}`).join(' ');
      return `${headTex} ${tailTex}`;
    }

    case 'rel': {
      const headTex = astToLatex(node.head, inlineMode);
      const tailTex = node.tail.map((t) => `${t.op} ${astToLatex(t.node, inlineMode)}`).join(' ');
      return `${headTex} ${tailTex}`;
    }

    case 'list': {
      const headTex = astToLatex(node.head, inlineMode);
      const tailTex = node.tail
        .map((t) => `${t.sep}\\, ${astToLatex(t.node, inlineMode)}`)
        .join('');
      return `${headTex}${tailTex}`;
    }
  }
}

const LATEX_CMD_RE = /\\(?:[A-Za-z]+|[,;:!\s{}|])/;

export function expressionToLatex(raw: string, inlineMode = false): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const cacheKey = `${inlineMode ? 'I' : 'D'}:${trimmed}`;
  const cached = latexCache.get(cacheKey);
  if (cached !== undefined) return cached;
  const hasDelimiters =
    (trimmed.startsWith('$$') && trimmed.endsWith('$$')) ||
    (trimmed.startsWith('$') && trimmed.endsWith('$')) ||
    (trimmed.startsWith('\\(') && trimmed.endsWith('\\)')) ||
    (trimmed.startsWith('\\[') && trimmed.endsWith('\\]'));
  const cleaned = preNormalize(trimmed);
  let result: string;
  if (
    cleaned.startsWith('\\') ||
    cleaned.includes('{,}') ||
    (hasDelimiters && cleaned.includes('\\')) ||
    LATEX_CMD_RE.test(trimmed)
  ) {
    const unwrapped = hasDelimiters
      ? trimmed.replace(/^\$\$?|^\\\(|^\\\[|\$\$?$|\\\)$|\\\]$/g, '').trim()
      : trimmed;
    result = sanitizeUnicodeInLatex(unwrapped);
  } else {
    const tokens = tokenize(cleaned);
    if (!tokens.length) {
      result = cleaned;
    } else {
      const parser = new Parser(tokens);
      const ast = parser.parse(false);
      result = astToLatex(ast, inlineMode);
    }
  }
  latexCache.set(cacheKey, result);
  return result;
}

export function splitFormulaClauses(expr: string): string[] {
  const cached = formulaClausesCache.get(expr);
  if (cached !== undefined) return cached;

  // Depth-aware clause splitting: ONLY split on top-level " , " outside braces,
  // \left...\right delimiters, and \begin{...}...\end{...} environments.
  const clauses: string[] = [];
  let braceDepth = 0;
  let lrDepth = 0;
  let envDepth = 0;
  let parenDepth = 0;
  let start = 0;
  let i = 0;

  while (i < expr.length) {
    if (expr.startsWith('\\begin{', i)) {
      envDepth++;
      i += 7;
      continue;
    }
    if (expr.startsWith('\\end{', i)) {
      envDepth = Math.max(0, envDepth - 1);
      i += 5;
      continue;
    }
    if (expr.startsWith('\\left', i) && !/[A-Za-z]/.test(expr[i + 5] || '')) {
      lrDepth++;
      let next = i + 5;
      while (next < expr.length && /\s/.test(expr[next])) next++;
      if (expr[next] === '\\') next += 2;
      else if (next < expr.length) next += 1;
      i = next;
      continue;
    }
    if (expr.startsWith('\\right', i) && !/[A-Za-z]/.test(expr[i + 6] || '')) {
      lrDepth = Math.max(0, lrDepth - 1);
      let next = i + 6;
      while (next < expr.length && /\s/.test(expr[next])) next++;
      if (expr[next] === '\\') next += 2;
      else if (next < expr.length) next += 1;
      i = next;
      continue;
    }
    if (expr[i] === '\\' && i + 1 < expr.length) {
      i += 2;
      continue;
    }
    if (expr[i] === '{') braceDepth++;
    else if (expr[i] === '}') braceDepth = Math.max(0, braceDepth - 1);
    else if (expr[i] === '(' || expr[i] === '[') parenDepth++;
    else if (expr[i] === ')' || expr[i] === ']') parenDepth = Math.max(0, parenDepth - 1);

    if (
      braceDepth === 0 &&
      lrDepth === 0 &&
      envDepth === 0 &&
      parenDepth === 0 &&
      expr[i] === ',' &&
      i > start &&
      /\s/.test(expr[i - 1]) &&
      i + 1 < expr.length &&
      /\s/.test(expr[i + 1])
    ) {
      const part = expr.slice(start, i).trim();
      if (part) clauses.push(part);
      start = i + 1;
    }
    i++;
  }

  const tail = expr.slice(start).trim();
  if (tail) clauses.push(tail);
  formulaClausesCache.set(expr, clauses);
  return clauses;
}
