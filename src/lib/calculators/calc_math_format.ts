/**
 * Pure KaTeX math normalization helpers for engineering calculator input labels and SI units.
 *
 * Ensures subscripted/primed/summation/Greek engineering symbols (e.g. "H_A", "∑BS",
 * "f′c", "φ′", "ΔL", "K", "mm/√km") render via KaTeX with proper LTR bidi isolation
 * instead of raw underscores or RTL-reversed symbols ("BSΣ").
 */

const GREEK_TO_LATEX: Record<string, string> = {
  'α': '\\alpha',
  'β': '\\beta',
  'γ': '\\gamma',
  'δ': '\\delta',
  'Δ': '\\Delta',
  'ε': '\\varepsilon',
  'ζ': '\\zeta',
  'η': '\\eta',
  'θ': '\\theta',
  'λ': '\\lambda',
  'μ': '\\mu',
  'ν': '\\nu',
  'ρ': '\\rho',
  'σ': '\\sigma',
  'τ': '\\tau',
  'φ': '\\varphi',
  'Φ': '\\Phi',
  'ω': '\\omega',
  'Ω': '\\Omega',
};

const SUB_DIGIT_MAP: Record<string, string> = {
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

function toLatexBase(ch: string): string {
  return GREEK_TO_LATEX[ch] ?? ch;
}

/**
 * Normalizes a calculator field label into RichMathText-ready text with explicit
 * inline `$...$` LaTeX around summation, concrete strength, primed/Greek, and
 * trailing variable symbols while leaving plain prose untouched.
 */
export function formatCalcLabelMath(raw: string): string {
  if (!raw || raw.includes('$') || raw.includes('\\(')) {
    return raw;
  }

  let out = raw;

  // 1) Summation expressions: ∑BS, ∑FS, ∑K, ΣM -> $\sum \mathrm{BS}$ / $\sum K$
  out = out.replace(/[∑Σ]\s*([A-Za-z][A-Za-z0-9]*)/g, (_m, sym: string) => {
    const formatted = sym.length > 1 ? `\\mathrm{${sym}}` : sym;
    return `$\\sum ${formatted}$`;
  });

  // 2) Concrete compressive strength f′c / f'c -> $f'_c$
  out = out.replace(/(?<![A-Za-z0-9_])f[′']c(?![A-Za-z0-9_])/g, "$f'_c$");

  // 3) Primed variables with subscript: σ′₀, σ′_p -> $\sigma'_0$, $\sigma'_p$
  out = out.replace(
    /(?<![A-Za-z0-9_$\\])([A-Za-zαβγδΔεζηθλμνρστφΦωΩ])[′'](?:_([A-Za-z0-9]+)|([₀₁₂₃₄₅₆₇₈₉]+))(?![A-Za-z0-9_$])/g,
    (_m, base: string, asciiSub?: string, uniSub?: string) => {
      const sub = asciiSub ?? [...(uniSub ?? '')].map((c) => SUB_DIGIT_MAP[c] ?? c).join('');
      const subLatex = sub.length > 1 ? `{${sub}}` : sub;
      return `$${toLatexBase(base)}'_${subLatex}$`;
    }
  );

  // 4) Standalone primed variables: φ′, c′, d′, ρ′ -> $\varphi'$, $c'$, $d'$, $\rho'$
  out = out.replace(
    /(?<![A-Za-z0-9_$\\])([A-Za-zαβγδΔεζηθλμνρστφΦωΩ])[′'](?![A-Za-z0-9_$])/g,
    (_m, base: string) => `$${toLatexBase(base)}'$`
  );

  // 5) Delta-prefixed variables: ΔL, ΔT (when not already followed by subscript handled by RichMathText)
  out = out.replace(
    /(?<![A-Za-z0-9_$\\])Δ([A-Za-z])(?![A-Za-z0-9_₀₁₂₃₄₅₆₇₈₉$])/g,
    (_m, v: string) => `$\\Delta ${v}$`
  );

  // 6) Standalone Greek symbols in labels: ν, ρ, θ, β, φ, σ, Δ, ω, etc. (not already inside $...$ or subscripted)
  out = out.replace(
    /(?<![A-Za-z0-9_$\\])([αβγδΔεζηθλμνρστφΦωΩ])(?![A-Za-z0-9_₀₁₂₃₄₅₆₇₈₉′'$])/g,
    (_m, g: string) => `$${toLatexBase(g)}$`
  );

  // 7) Single Latin engineering variable at end of Persian label or before a parenthetical note
  //    e.g. "طول کل مسیر ترازیابی K", "قطر سوراخ پین d (۰=بدون سوراخ)"
  out = out.replace(
    /([\u0600-\u06FF»)\u200C])\s+([A-Za-z])(?=$|\s*\()/gu,
    (_m, prefix: string, sym: string) => `${prefix} $${sym}$`
  );

  // 8) Parenthesized single Latin variable in Persian labels: (C), (c), (t)
  out = out.replace(
    /([\u0600-\u06FF\u200C]\s*)\(([A-Za-z])\)/gu,
    (_m, prefix: string, sym: string) => `${prefix}($${sym}$)`
  );

  return out;
}

/**
 * Converts engineering unit strings containing radical/math notation (e.g. "mm/√km")
 * into inline KaTeX strings. Returns null for standard plain SI units so they can
 * keep lightweight monospace rendering.
 */
export function formatCalcUnitMath(unit: string): string | null {
  if (!unit) return null;
  if (unit.includes('$')) return unit;
  if (!unit.includes('√')) return null;

  const converted = unit.replace(/√\s*\(([^)]+)\)/g, '\\sqrt{\\mathrm{$1}}')
    .replace(/√([A-Za-z0-9]+)/g, '\\sqrt{\\mathrm{$1}}')
    .replace(/(^|\/)([A-Za-z]+)(?=\/|$)/g, '$1\\mathrm{$2}');
  return `$${converted}$`;
}
