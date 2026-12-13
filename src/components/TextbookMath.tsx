import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import katex from 'katex';
import { BoundedCache } from '../lib/math_cache';
import { observeOnceNearViewport } from '../lib/viewport_observer';

const latexCache = new BoundedCache<string>(4000);
const katexHtmlCache = new BoundedCache<string>(4000);
const formulaClausesCache = new BoundedCache<string[]>(2000);

function getCachedKatexHtml(tex: string, displayMode: boolean): string | undefined {
  return katexHtmlCache.get(`${displayMode ? 'D' : 'I'}:${tex}`);
}

function renderKatexCached(tex: string, displayMode: boolean): string {
  const key = `${displayMode ? 'D' : 'I'}:${tex}`;
  const cached = katexHtmlCache.get(key);
  if (cached !== undefined) return cached;
  const html = katex.renderToString(tex, {
    displayMode,
    output: 'html',
    throwOnError: false,
    strict: false,
    trust: false,
    maxSize: 500,
    maxExpand: 200,
  });
  katexHtmlCache.set(key, html);
  return html;
}

// -----------------------------------------------------------------------------
// Printed-Textbook Mathematical Typesetting Engine (KaTeX + Recursive Parser)
// Supports both standard LaTeX delimiters ($...$, $$...$$, \(...\), \[...\])
// and automatic conversion of engineering formulas (fractions, radicals,
// Greek symbols, subscripts, superscripts, sums, integrals) to printed LaTeX.
// -----------------------------------------------------------------------------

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

const SUPER_MAP: Record<string, string> = {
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

const SUB_MAP: Record<string, string> = {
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

    case 'unary':
      return `${node.op}${astToLatex(node.right, inlineMode)}`;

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
      return `${fn}${sup}${astToLatex(node.arg, inlineMode)}`;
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
    result = hasDelimiters ? trimmed.replace(/^\$\$?|^\\\(|^\\\[|\$\$?$|\\\)$|\\\]$/g, '').trim() : trimmed;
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
  const clauses = expr
    .split(/\s+,\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  formulaClausesCache.set(expr, clauses);
  return clauses;
}

function isFormulaAlreadyCached(expr: string, displayMode: boolean): boolean {
  const clauses = splitFormulaClauses(expr);
  if (clauses.length === 0) return true;
  for (const clause of clauses) {
    const tex = latexCache.get(`${displayMode ? 'D' : 'I'}:${clause.trim()}`);
    if (tex === undefined) return false;
    if (getCachedKatexHtml(tex, displayMode) === undefined) return false;
  }
  return true;
}

// -----------------------------------------------------------------------------
// <TextbookMath /> — Full KaTeX Display / Inline Formula Block
// -----------------------------------------------------------------------------
interface TextbookMathProps {
  expr: string;
  displayMode?: boolean;
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Defer KaTeX typesetting until near viewport (bypasses instantly on cache hit) */
  defer?: boolean;
}

export const TextbookMath: React.FC<TextbookMathProps> = memo(({
  expr,
  displayMode = true,
  className = '',
  size = 'md',
  defer = false,
}) => {
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const [ready, setReady] = useState<boolean>(
    () => !defer || isFormulaAlreadyCached(expr, displayMode)
  );

  useEffect(() => {
    if (!defer) {
      setReady(true);
      return;
    }
    if (isFormulaAlreadyCached(expr, displayMode)) {
      setReady(true);
      return;
    }
    if (ready) return;
    const el = hostRef.current;
    if (!el) return;

    let cancelled = false;
    const reveal = () => {
      if (!cancelled) setReady(true);
    };

    const stopObserve = observeOnceNearViewport(el, reveal, '600px 0px');

    let idleId: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      idleId = (
        window as unknown as {
          requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number;
        }
      ).requestIdleCallback(reveal, { timeout: 450 });
    } else {
      timerId = setTimeout(reveal, 160);
    }

    return () => {
      cancelled = true;
      stopObserve();
      if (idleId !== null && typeof window !== 'undefined' && 'cancelIdleCallback' in window) {
        (
          window as unknown as { cancelIdleCallback: (id: number) => void }
        ).cancelIdleCallback(idleId);
      }
      if (timerId !== null) clearTimeout(timerId);
    };
  }, [defer, expr, displayMode, ready]);

  const renderedClauses = useMemo(() => {
    if (!ready) return null;
    const clauses = splitFormulaClauses(expr);
    return clauses.map((clause) => {
      const tex = expressionToLatex(clause, !displayMode);
      return renderKatexCached(tex, displayMode);
    });
  }, [expr, displayMode, ready]);

  const sizeClass =
    size === 'xs'
      ? 'text-xs'
      : size === 'sm'
      ? 'text-sm'
      : size === 'lg'
      ? 'text-base sm:text-lg'
      : 'text-sm sm:text-base';

  if (!renderedClauses) {
    return (
      <span
        ref={hostRef}
        dir="ltr"
        data-katex-deferred="true"
        className={`katex-textbook inline-block align-middle font-mono-tabular opacity-75 min-h-[1.5em] select-text ${sizeClass} ${className}`}
      >
        {expr}
      </span>
    );
  }

  if (renderedClauses.length <= 1) {
    return (
      <span
        ref={hostRef}
        dir="ltr"
        className={`katex-textbook inline-block align-middle select-text ${sizeClass} ${className}`}
        dangerouslySetInnerHTML={{ __html: renderedClauses[0] || '' }}
      />
    );
  }

  return (
    <div
      dir="ltr"
      className={`katex-textbook flex flex-wrap items-center justify-center gap-x-4 gap-y-2 ${sizeClass} ${className}`}
    >
      {renderedClauses.map((html, idx) => (
        <React.Fragment key={idx}>
          <span className="inline-block" dangerouslySetInnerHTML={{ __html: html }} />
          {idx < renderedClauses.length - 1 && (
            <span className="text-slate-400 dark:text-slate-500 font-serif text-base select-none">,</span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
});
TextbookMath.displayName = 'TextbookMath';

// -----------------------------------------------------------------------------
// <RichMathText /> — Parses markdown **bold** and `code` outside math, explicit
// LaTeX delimiters ($...$, $$...$$, \(...\), \[...\]) AND auto-formats
// engineering variables/subscripts inside prose so everything renders like
// a printed textbook!
// -----------------------------------------------------------------------------
const DELIMITER_OR_SYM_RE =
  /(\$\$[\s\S]+?\$\$|\$(?:\\.|[^$\n\\])+\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]|(?<![A-Za-z0-9_])[A-Za-zσςτεγδΔθφρναωπΣΦΩμζβλκηψξ][\u0304\u0303′']*_[A-Za-z0-9,′σςτεγδΔθφρναωπζβλκηψξ]+(?![A-Za-z0-9]*_)(?:\^[0-9]+|[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)?|[yI][\u0304\u0303]′?|[A-Za-zσςτεγδΔθφρναωπζβλκηψξ]+[₀₁₂₃₄₅₆₇₈₉]+(?:,[₀₁₂₃₄₅₆₇₈₉]+)*)/g;

type ProseSegment =
  | { kind: 'text'; val: string }
  | { kind: 'bold'; val: string }
  | { kind: 'code'; val: string };

function findClosingMathDelimiter(src: string, start: number): number {
  if (src.startsWith('$$', start)) {
    const close = src.indexOf('$$', start + 2);
    return close !== -1 ? close + 2 : -1;
  }
  if (src[start] === '$') {
    for (let j = start + 1; j < src.length; j++) {
      if (src[j] === '\n') return -1;
      if (src[j] === '\\') {
        j++;
        continue;
      }
      if (src[j] === '$') return j + 1;
    }
    return -1;
  }
  if (src.startsWith('\\(', start)) {
    const close = src.indexOf('\\)', start + 2);
    return close !== -1 ? close + 2 : -1;
  }
  if (src.startsWith('\\[', start)) {
    const close = src.indexOf('\\]', start + 2);
    return close !== -1 ? close + 2 : -1;
  }
  return -1;
}

function splitMarkdownProse(src: string): ProseSegment[] {
  const out: ProseSegment[] = [];
  let plainStart = 0;
  let i = 0;

  const pushPlain = (end: number) => {
    if (end > plainStart) {
      out.push({ kind: 'text', val: src.slice(plainStart, end) });
    }
  };

  while (i < src.length) {
    const mathEnd = findClosingMathDelimiter(src, i);
    if (mathEnd > i) {
      i = mathEnd;
      continue;
    }

    if (src[i] === '\\' && i + 1 < src.length) {
      i += 2;
      continue;
    }

    if (src.startsWith('**', i) && i + 2 < src.length && !/\s/.test(src[i + 2])) {
      let j = i + 2;
      let closeIdx = -1;
      while (j < src.length) {
        if (src[j] === '\n') break;
        const innerMathEnd = findClosingMathDelimiter(src, j);
        if (innerMathEnd > j) {
          j = innerMathEnd;
          continue;
        }
        if (src.startsWith('**', j) && j > i + 2 && !/\s/.test(src[j - 1])) {
          closeIdx = j;
          break;
        }
        j++;
      }
      if (closeIdx !== -1) {
        pushPlain(i);
        out.push({ kind: 'bold', val: src.slice(i + 2, closeIdx) });
        i = closeIdx + 2;
        plainStart = i;
        continue;
      }
    }

    if (src[i] === '`' && i + 1 < src.length && !/\s/.test(src[i + 1])) {
      let j = i + 1;
      let closeIdx = -1;
      while (j < src.length && j - i <= 80) {
        if (src[j] === '\n') break;
        if (src[j] === '`' && j > i + 1 && !/\s/.test(src[j - 1])) {
          closeIdx = j;
          break;
        }
        j++;
      }
      if (closeIdx !== -1) {
        pushPlain(i);
        out.push({ kind: 'code', val: src.slice(i + 1, closeIdx) });
        i = closeIdx + 1;
        plainStart = i;
        continue;
      }
    }

    i++;
  }

  pushPlain(src.length);
  return out;
}

type MathPart =
  | { kind: 'plain'; val: string }
  | { kind: 'math'; html: string; isDisplay: boolean };

function tokenizeMathAndVars(fragment: string): MathPart[] {
  const parts: MathPart[] = [];
  let last = 0;
  const re = new RegExp(DELIMITER_OR_SYM_RE.source, 'g');
  let m: RegExpExecArray | null;

  while ((m = re.exec(fragment)) !== null) {
    if (m.index > last) {
      parts.push({ kind: 'plain', val: fragment.slice(last, m.index) });
    }
    const tok = m[0];
    const isDisplay = tok.startsWith('$$') || tok.startsWith('\\[');
    const tex = expressionToLatex(tok, !isDisplay);
    const html = renderKatexCached(tex, isDisplay);
    parts.push({ kind: 'math', html, isDisplay });
    last = m.index + tok.length;
  }

  if (last < fragment.length) {
    parts.push({ kind: 'plain', val: fragment.slice(last) });
  }
  return parts;
}

type CompiledRichSegment =
  | { kind: 'code'; val: string }
  | { kind: 'plain'; parts: MathPart[] }
  | { kind: 'bold'; children: ({ kind: 'code'; val: string } | { kind: 'plain'; parts: MathPart[] })[] };

const RICH_SYNTAX_FAST_RE = /[$\\_`₀₁₂₃₄₅₆₇₈₉\u0304\u0303]|\*\*/;

export function hasRichMathSyntax(src: string): boolean {
  return RICH_SYNTAX_FAST_RE.test(src);
}

const richMathTextCache = new BoundedCache<CompiledRichSegment[]>(3000);

function compileRichMathText(src: string): CompiledRichSegment[] {
  if (!hasRichMathSyntax(src)) {
    return [{ kind: 'plain', parts: [{ kind: 'plain', val: src }] }];
  }
  const cached = richMathTextCache.get(src);
  if (cached !== undefined) return cached;

  const segments = splitMarkdownProse(src);
  const compiled: CompiledRichSegment[] = segments.map((seg) => {
    if (seg.kind === 'code') {
      return { kind: 'code', val: seg.val };
    }
    if (seg.kind === 'bold') {
      const innerParts = splitMarkdownProse(seg.val).map((part) =>
        part.kind === 'code'
          ? { kind: 'code' as const, val: part.val }
          : { kind: 'plain' as const, parts: tokenizeMathAndVars(part.val) }
      );
      return { kind: 'bold', children: innerParts };
    }
    return { kind: 'plain', parts: tokenizeMathAndVars(seg.val) };
  });
  richMathTextCache.set(src, compiled);
  return compiled;
}

function renderCompiledParts(parts: MathPart[], keyPrefix: string): React.ReactNode[] {
  return parts.map((p, k) =>
    p.kind === 'plain' ? (
      <React.Fragment key={`${keyPrefix}-t-${k}`}>{p.val}</React.Fragment>
    ) : (
      <span
        key={`${keyPrefix}-m-${k}`}
        dir="ltr"
        className={
          p.isDisplay
            ? 'katex-textbook block my-2 text-center'
            : 'katex-textbook inline-block align-baseline mx-0.5 text-[0.95em]'
        }
        dangerouslySetInnerHTML={{ __html: p.html }}
      />
    )
  );
}

export const RichMathText: React.FC<{ text: string; className?: string }> = memo(({ text, className = '' }) => {
  const safeText = typeof text === 'string' ? text : String(text ?? '');
  const isPlain = !hasRichMathSyntax(safeText);
  const compiled = useMemo(
    () => (isPlain ? null : compileRichMathText(safeText)),
    [isPlain, safeText]
  );

  if (isPlain || !compiled) {
    return <span className={className}>{safeText}</span>;
  }

  return (
    <span className={className}>
      {compiled.map((seg, idx) => {
        if (seg.kind === 'bold') {
          return (
            <strong key={`b-${idx}`} className="font-bold text-slate-900 dark:text-white">
              {seg.children.map((part, pIdx) =>
                part.kind === 'code' ? (
                  <code
                    key={`b-${idx}-c-${pIdx}`}
                    dir="ltr"
                    className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 dark:bg-slate-800 text-teal-800 dark:text-teal-300 font-mono text-[0.88em] font-semibold"
                  >
                    {part.val}
                  </code>
                ) : (
                  <React.Fragment key={`b-${idx}-t-${pIdx}`}>
                    {renderCompiledParts(part.parts, `b-${idx}-${pIdx}`)}
                  </React.Fragment>
                )
              )}
            </strong>
          );
        }
        if (seg.kind === 'code') {
          return (
            <code
              key={`c-${idx}`}
              dir="ltr"
              className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 dark:bg-slate-800 text-teal-800 dark:text-teal-300 font-mono text-[0.88em]"
            >
              {seg.val}
            </code>
          );
        }
        return <React.Fragment key={`p-${idx}`}>{renderCompiledParts(seg.parts, `p-${idx}`)}</React.Fragment>;
      })}
    </span>
  );
});
RichMathText.displayName = 'RichMathText';

// -----------------------------------------------------------------------------
// <SvgSymText /> — Renders SVG text with clean typographic <tspan> subscripts
// and superscripts inside SVG diagrams (no raw underscores like σ_gross!)
// -----------------------------------------------------------------------------
const SVG_TOKEN_RE =
  /([A-Za-zσςτεγδΔθφρναωπΣΦΩμ][\u0304\u0303′']*_[A-Za-z0-9,]+|[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+|[₀₁₂₃₄₅₆₇₈₉]+(?:,[₀₁₂₃₄₅₆₇₈₉]+)*)/g;

interface SvgSymTextProps {
  text: string;
}

export const SvgSymText: React.FC<SvgSymTextProps> = memo(({ text }) => {
  const runs = useMemo(() => {
    const out: React.ReactNode[] = [];
    let last = 0;
    const re = new RegExp(SVG_TOKEN_RE.source, 'g');
    let m: RegExpExecArray | null;
    let k = 0;

    while ((m = re.exec(text)) !== null) {
      if (m.index > last) {
        out.push(<React.Fragment key={k++}>{text.slice(last, m.index)}</React.Fragment>);
      }
      const tok = m[0];
      if (tok.includes('_')) {
        const [base, sub] = tok.split('_');
        out.push(
          <React.Fragment key={k++}>
            {base}
            <tspan dy="3" fontSize="0.72em">
              {sub}
            </tspan>
            <tspan dy="-3">{''}</tspan>
          </React.Fragment>
        );
      } else if (tok[0] in SUB_MAP) {
        const subAscii = tok
          .split('')
          .map((c) => SUB_MAP[c] ?? c)
          .join('');
        out.push(
          <React.Fragment key={k++}>
            <tspan dy="3" fontSize="0.72em">
              {subAscii}
            </tspan>
            <tspan dy="-3">{''}</tspan>
          </React.Fragment>
        );
      } else if (tok[0] in SUPER_MAP) {
        const supAscii = tok
          .split('')
          .map((c) => SUPER_MAP[c] ?? c)
          .join('');
        out.push(
          <React.Fragment key={k++}>
            <tspan dy="-4" fontSize="0.72em">
              {supAscii}
            </tspan>
            <tspan dy="4">{''}</tspan>
          </React.Fragment>
        );
      } else {
        out.push(<React.Fragment key={k++}>{tok}</React.Fragment>);
      }
      last = m.index + tok.length;
    }

    if (last < text.length) {
      out.push(<React.Fragment key={k++}>{text.slice(last)}</React.Fragment>);
    }

    return out;
  }, [text]);

  return <>{runs}</>;
});
SvgSymText.displayName = 'SvgSymText';
