/**
 * Pure Bidi-Isolation Engine for Mixed Persian/RTL Engineering Prose.
 *
 * In the Unicode Bidirectional Algorithm (UAX #9), neutral math operators
 * (∑, Δ, ±, √, ∂, ∇, ∫, ≤, ≥, ≈) and leading European digits in SI unit
 * conversions ("1 tonne = 1000 kg", "1 kN = 1000 N = 10³ kg·m/s²") invert
 * visually inside RTL blocks (rendering as "F∑:" or "tonne = 1000 kg 1").
 *
 * This module splits plain text into untouched prose runs and LTR-isolated
 * technical tokens so consumers can wrap the latter in <bdi dir="ltr">.
 */

export interface BidiTextPart {
  kind: 'text' | 'ltr';
  val: string;
}

const BIDI_MATH_FAST_RE =
  /[∑∏∫∂∇√±∓≤≥≠≈≡∝∞∠]|\d[\d.,⁰¹²³⁴⁵⁶⁷⁸⁹]*\s*[A-Za-z°µμΩ]|[A-Za-zσςτεγδΔθφρναωπΣΦΩμζβλκηψξ][A-Za-z0-9σςτεγδΔθφρναωπΣΦΩμζβλκηψξ_⁰¹²³⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉′'\u0304\u0303/()]*\s*[=≤≥≠≈<>]\s*[-+±−]?[A-Za-z0-9σςτεγδΔθφρναωπΣΦΩμζβλκηψξ]/;

/**
 * Matches either:
 * 1) A math operator/symbol prefix followed by Latin/Greek/digits/expression
 *    (e.g. "∑F", "∑M = 0", "±0.5 mm", "√f'c", "∂u/∂x", "≈ 9.81 m/s²")
 * 2) A numeric-leading SI unit expression or conversion equation
 *    (e.g. "1 kN = 1000 N = 10³ kg·m/s²", "1 tonne = 1000 kg", "200000 MPa")
 * 3) A variable/ratio comparison or short equation
 *    (e.g. "r/t ≥ 10", "D/t ≥ 20", "σ₃ = 0", "q = VQ/I")
 */
const BIDI_LTR_SPAN_RE =
  /(?:[∑∏∫∂∇√±∓≤≥≠≈≡∝∞∠]\s*[A-Za-z0-9σςτεγδΔθφρναωπΣΦΩμζβλκηψξ⁰¹²³⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉′'](?:[A-Za-z0-9σςτεγδΔθφρναωπΣΦΩμζβλκηψξ⁰¹²³⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉′'·×/^*+\-=<>≤≥≠≈±.,°µ\s]*[A-Za-z0-9σςτεγδΔθφρναωπΣΦΩμζβλκηψξ⁰¹²³⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉′'°])?|[+\-±]?\d+(?:[.,]\d+)?[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]*\s*[A-Za-z°µμΩ][A-Za-z0-9⁰¹²³⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉′'·×/^*+\-=<>≤≥≠≈±.,°µμΩ\s]*?(?=$|[\u0600-\u06FF،؛؟:!?)}\]"]|\.(?:\s|$))|[A-Za-zσςτεγδΔθφρναωπΣΦΩμζβλκηψξ][A-Za-z0-9σςτεγδΔθφρναωπΣΦΩμζβλκηψξ_⁰¹²³⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉′'\u0304\u0303/()]*\s*[=≤≥≠≈<>]\s*[-+±−]?[A-Za-z0-9σςτεγδΔθφρναωπΣΦΩμζβλκηψξ][A-Za-z0-9σςτεγδΔθφρναωπΣΦΩμζβλκηψξ_⁰¹²³⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉′'\u0304\u0303·×/^*+\-=<>≤≥≠≈±.,°µμΩ()]*)/g;

function trimTrailingNonExprChars(raw: string): { core: string; trailing: string } {
  let end = raw.length;
  while (end > 0) {
    const ch = raw[end - 1];
    if (/[\s.,;:،؛؟\-–—/]/.test(ch)) {
      end -= 1;
      continue;
    }
    if (ch === ')') {
      const slice = raw.slice(0, end);
      const opens = (slice.match(/\(/g) || []).length;
      const closes = (slice.match(/\)/g) || []).length;
      if (closes > opens) {
        end -= 1;
        continue;
      }
    }
    break;
  }
  return {
    core: raw.slice(0, end),
    trailing: raw.slice(end),
  };
}

export function needsBidiMathIsolation(text: string): boolean {
  return BIDI_MATH_FAST_RE.test(text);
}

export function splitBidiProtectedPlainText(text: string): BidiTextPart[] {
  if (!text || !needsBidiMathIsolation(text)) {
    return text ? [{ kind: 'text', val: text }] : [];
  }

  const out: BidiTextPart[] = [];
  let last = 0;
  const re = new RegExp(BIDI_LTR_SPAN_RE.source, 'g');
  let m: RegExpExecArray | null;

  while ((m = re.exec(text)) !== null) {
    const { core, trailing } = trimTrailingNonExprChars(m[0]);
    if (!core) continue;

    if (m.index > last) {
      out.push({ kind: 'text', val: text.slice(last, m.index) });
    }
    out.push({ kind: 'ltr', val: core });
    last = m.index + core.length;

    if (trailing.length > 0) {
      re.lastIndex = last;
    }
  }

  if (last < text.length) {
    out.push({ kind: 'text', val: text.slice(last) });
  }

  return out;
}
