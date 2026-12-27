import test from 'node:test';
import assert from 'node:assert/strict';
import { optimizeKatexCss } from './katex_css_optimizer';
import {
  expressionToLatex,
  hasRichMathSyntax,
  splitFormulaClauses,
} from '../../components/lesson/TextbookMath';

test('optimizeKatexCss rewrites font-display:block to swap and strips legacy woff/ttf when woff2 exists', () => {
  const sampleCss = [
    '@font-face{font-display:block;font-family:KaTeX_AMS;font-style:normal;font-weight:400;src:url(fonts/KaTeX_AMS-Regular.woff2) format("woff2"),url(fonts/KaTeX_AMS-Regular.woff) format("woff"),url(fonts/KaTeX_AMS-Regular.ttf) format("truetype")}',
    '@font-face{font-display:block;font-family:LegacyOnly;src:url(fonts/Legacy.woff) format("woff"),url(fonts/Legacy.ttf) format("truetype")}',
    '.katex{font:normal 1.21em KaTeX_Main,Times New Roman,serif}',
  ].join('\n');

  const out = optimizeKatexCss(sampleCss);

  assert.ok(!out.includes('font-display:block'), 'Should replace all font-display:block rules');
  assert.ok(out.includes('font-display:swap'), 'Should apply font-display:swap');
  assert.ok(out.includes('KaTeX_AMS-Regular.woff2'), 'Should preserve woff2 source');
  assert.ok(!out.includes('KaTeX_AMS-Regular.woff)'), 'Should drop redundant woff fallback');
  assert.ok(!out.includes('KaTeX_AMS-Regular.ttf)'), 'Should drop redundant ttf fallback');
  assert.ok(
    out.includes('Legacy.woff') && out.includes('Legacy.ttf'),
    'Should preserve legacy fallbacks when a @font-face has no woff2'
  );
  assert.ok(
    out.includes('.katex{font:normal 1.21em KaTeX_Main,Times New Roman,serif}'),
    'Should leave non-@font-face CSS untouched'
  );
});

test('hasRichMathSyntax fast-path distinguishes plain prose from rich/math strings accurately', () => {
  assert.equal(hasRichMathSyntax('تحلیل سازه‌های فولادی و بارگذاری ثقلی در ساختمان‌ها'), false);
  assert.equal(hasRichMathSyntax('Structural steel design under AISC 360-22 LRFD'), false);
  assert.equal(hasRichMathSyntax('بار نهایی برابر 240 kN·m است.'), false);

  assert.equal(hasRichMathSyntax('تنش خمشی $\\sigma = M y / I$ است.'), true);
  assert.equal(hasRichMathSyntax('مقدار **تنش تسلیم** بحرانی است.'), true);
  assert.equal(hasRichMathSyntax('کلید `LRFD` را فعال کنید.'), true);
  assert.equal(hasRichMathSyntax('پارامتر σ_max و F_y در مقطع'), true);
  assert.equal(hasRichMathSyntax('کرنش محوری ε₀ در نقطه تعادل'), true);
  assert.equal(hasRichMathSyntax('مرکز سطح ȳ از محور خنثی'), true);
});

test('expressionToLatex and splitFormulaClauses preserve engineering symbols and SI units deterministically', () => {
  const expr = 'σ = M·y / I , τ = V·Q / (I·t)';
  const clauses = splitFormulaClauses(expr);
  assert.equal(clauses.length, 2);
  // Function-argument commas without leading space must remain intact
  assert.equal(splitFormulaClauses('f(x, y) = x^2 + y^2').length, 1);

  const tex1a = expressionToLatex(clauses[0]);
  const tex1b = expressionToLatex(clauses[0]);
  assert.equal(tex1a, tex1b);
  assert.ok(tex1a.includes('\\sigma'), 'Must preserve Greek sigma');
  assert.ok(tex1a.includes('\\dfrac') || tex1a.includes('\\frac'), 'Must convert division to printed fraction');

  const unitExpr = 'F_y = 240 \\text{ MPa} , E = 200 \\text{ GPa}';
  const unitClauses = splitFormulaClauses(unitExpr);
  assert.equal(unitClauses.length, 2);
  assert.ok(expressionToLatex(unitClauses[0]).includes('MPa'));
  assert.ok(expressionToLatex(unitClauses[1]).includes('GPa'));
});

test('expressionToLatex preserves t^*, inline compact fractions, Greek damping/frequency symbols, and dotted derivatives', () => {
  // Single-character math exponent markers like t^* must stay superscripts rather than becoming \cdot
  const tStar = expressionToLatex('t^*', true);
  assert.equal(tStar, 't^*');

  // Inline mode emits compact \frac while display mode keeps \dfrac
  const inlineFrac = expressionToLatex('t = T_n / 2', true);
  const displayFrac = expressionToLatex('t = T_n / 2', false);
  assert.ok(inlineFrac.includes('\\frac{') && !inlineFrac.includes('\\dfrac{'), `Expected inline \\frac, got: ${inlineFrac}`);
  assert.ok(displayFrac.includes('\\dfrac{'), `Expected display \\dfrac, got: ${displayFrac}`);

  // Extended engineering Greek symbols (ζ, β) and dotted derivatives (u̇, ü)
  const dampTex = expressionToLatex('ζ = c / (2 m ω_n)', true);
  assert.ok(dampTex.includes('\\zeta'), `Expected \\zeta, got: ${dampTex}`);
  assert.ok(dampTex.includes('\\omega'), `Expected \\omega, got: ${dampTex}`);

  const betaTex = expressionToLatex('β = ω / ω_n', true);
  assert.ok(betaTex.includes('\\beta'), `Expected \\beta, got: ${betaTex}`);

  const eomTex = expressionToLatex('m ü + c u̇ + k u = p(t)', true);
  assert.ok(eomTex.includes('\\ddot{u}'), `Expected \\ddot{u}, got: ${eomTex}`);
  assert.ok(eomTex.includes('\\dot{u}'), `Expected \\dot{u}, got: ${eomTex}`);
});

test('expressionToLatex preserves commas, double primes, LaTeX spacing commands, and thousands separators', () => {
  const listTex = expressionToLatex('$m, k, c$', true);
  assert.ok(listTex.includes(',') && listTex.includes('m') && listTex.includes('k') && listTex.includes('c'), `Got: ${listTex}`);

  const pairTex = expressionToLatex('$(u_y, f_y)$', true);
  assert.ok(pairTex.includes(','), `Expected comma in pair, got: ${pairTex}`);

  const bcTex = expressionToLatex("$v(0)=0, v''(0)=0, v(h)=u, v'(h)=0$", true);
  assert.ok(bcTex.includes("v''"), `Expected double prime v'', got: ${bcTex}`);
  assert.ok(bcTex.includes(','), `Expected commas in boundary conditions, got: ${bcTex}`);

  const spacingTex = expressionToLatex('I_c,\\, I_b', true);
  assert.equal(spacingTex, 'I_c,\\, I_b');

  const thousandsTex = expressionToLatex('$60{,}000$', true);
  assert.equal(thousandsTex, '60{,}000');
});
