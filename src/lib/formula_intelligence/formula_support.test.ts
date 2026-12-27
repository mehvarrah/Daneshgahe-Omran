import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildHighlightedFormulaTex, matchDomGlyphToToken, parseFormulaAst } from './formula_ast_parser';
import { analyzeFormulaDimensions } from './dimensional_analysis';
import { renderSafeStaticKatex } from './prose_math_formatter';
import { CANONICAL_CALCULATORS, resolveQuickCalculator, resolveQuickCalculators } from './quick_calculator';
import { compileScalarEquation, parseFormulaNumber } from './scalar_algebra';
import { sanitizeUnicodeInLatex } from '../math/katex_latex_engine';

function model(tex: string) {
  return resolveQuickCalculator(parseFormulaAst(tex), 'general_math', { fullTex: tex });
}
function numeric(rhs: string, values: Record<string, number> = {}) {
  const calc = compileScalarEquation('Y=' + rhs);
  assert.ok(calc, rhs);
  return calc.evaluate(values);
}
describe('Formula explorer — exact matches and scalar substitution', () => {
  it('round-trips every curated model and validates its sample and missing fields', () => {
    assert.ok(Object.keys(CANONICAL_CALCULATORS).length >= 98);
    for (const expected of Object.values(CANONICAL_CALCULATORS)) {
      const calc = model(expected.equationTex);
      assert.ok(calc, expected.id);
      assert.equal(calc.id, expected.id);
      const values = Object.fromEntries(calc.inputs.map((f) => [f.key, f.defaultValue]));
      const result = calc.evaluate(values);
      assert.ok(result.valid && Number.isFinite(result.value), expected.id);
      for (const field of calc.inputs)
        assert.equal(calc.evaluate({ ...values, [field.key]: NaN }).valid, false, expected.id);
    }
  });
  it('checks the full equation including the eccentric bending contribution', () => {
    assert.equal(model('\\sigma=\\dfrac{P}{A}')?.id, 'eq_axial_stress');
    const calc = model('\\sigma=P/A+Pec/I');
    assert.equal(calc?.mode, 'generic_algebraic');
    assert.equal(calc?.evaluate({ P: 12, A: 6, e: 2, c: 1, I: 8 }).value, 5);
    assert.equal(model('\\sigma=P/A\\pm Pec/I'), null);
    assert.equal(model('Q=A**V'), null);
    assert.equal(model('\\delta=PL/AE')?.id, 'eq_axial_elongation');
    assert.notEqual(model('Q=A/V')?.mode, 'canonical');
  });
  it('respects input limits and does not replace missing values with zero', () => {
    const period = model('T_n=2\\pi\\sqrt{m/k}')!;
    assert.equal(period.evaluate({ m: 0, k: 1 }).valid, false);
    assert.equal(period.evaluate({ m: 1, k: 1 }).value, 2 * Math.PI);
    assert.equal(model('Y=x^0')!.evaluate({}).valid, false);
    assert.equal(model('Y=1/(b-d)')!.evaluate({ b: 4, d: 4 }).valid, false);
  });
  it('returns the independent formulas on the Rayleigh frequency and period card', () => {
    const tex = '\\omega_R=\\sqrt{\\tilde k/\\tilde m},\\quad T_R=2\\pi/\\omega_R';
    const list = resolveQuickCalculators(parseFormulaAst(tex), 'general_math', { fullTex: tex });
    assert.equal(list.length, 2);
    assert.deepEqual(
      list.map((c) => c.id),
      ['eq_rayleigh_frequency', 'eq_rayleigh_period']
    );
    assert.equal(list[0].evaluate({ G_tildek: -4, G_tildem: -2 }).valid, false);
    assert.ok(list.every((c) => c.workedExample));
    assert.equal(list[0].evaluate({ G_tildek: 16, G_tildem: 4 }).value, 2);
    assert.equal(list[1].evaluate({ G_omega_R: 2 }).value, Math.PI);
  });
  it('parses Persian and Arabic keyboards, decimal separators, signs and exponents', () => {
    assert.equal(parseFormulaNumber(' −۱٫۲۵e۲ '), -125);
    assert.equal(parseFormulaNumber('٣,٥'), 3.5);
    for (const invalid of ['', '  ', '-', 'NaN', '1.2.3', '1/0', '1e400', '1kg'])
      assert.ok(Number.isNaN(parseFormulaNumber(invalid)));
  });
  it('follows grouping, signs, powers, implicit products and real roots', () => {
    assert.equal(numeric('-x^2+2EI', { x: 3, E: 5, I: 2 }), 11);
    assert.equal(numeric('\\frac{1}{2}x^{-2}', { x: 2 }), 0.125);
    assert.equal(numeric('|x-y|', { x: -4, y: 3 }), 7);
    assert.equal(numeric('\\sqrt[3]{x}', { x: -8 }), -2);
    assert.equal(numeric('1.5e-2x', { x: 2 }), 0.03);
    assert.equal(numeric('25\\% x', { x: 120 }), 30);
    assert.equal(numeric('e/(1+e)', { e: 1 }), 0.5);
    assert.equal(numeric('e^{x}', { x: 1 }), Math.E);
  });
  it('keeps all digits of a trig argument and distinguishes degrees and radians', () => {
    assert.ok(Math.abs(numeric('\\sin 30^\\circ') - 0.5) < 1e-12);
    assert.ok(Math.abs(numeric('\\sin^2(\\pi/4)') - 0.5) < 1e-12);
    assert.equal(numeric('\\log_{2}(8)'), 3);
    assert.ok(Number.isNaN(numeric('\\tan(90^\\circ)')));
  });
  it('rejects unknown syntax and unsupported or implicit models without partial results', () => {
    for (const tex of [
      'y=\\sin 2x',
      'y=f(t)',
      'y=du/dx',
      'y=v^{(4)}',
      'y=1/ab',
      'y=\\foo{x}',
      'y=2+',
      'y=\\int x dx',
      'y=3\\pm x',
      'y=y+1',
      'a=b=c',
      'y=\\sum_{i=1}^n x_i',
      'y=\\sqrt{2',
      'y=1.2.3',
      'y=x;alert(1)',
      'y=' + '('.repeat(40) + 'x' + ')'.repeat(40),
    ])
      assert.equal(compileScalarEquation(tex), null, tex);
    assert.ok(Number.isNaN(numeric('0^0')));
    assert.ok(Number.isNaN(numeric('\\sqrt{x}', { x: -2 })));
  });
});
describe('Formula explorer — rendering and interpretation', () => {
  it('identifies repeated bases by the selected index (including Greek)', () => {
    const p = parseFormulaAst('x_1+x_2+\\sigma_1+\\sigma_2');
    assert.equal(matchDomGlyphToToken(p, 'x2')?.groupKey, 'x_2');
    assert.equal(matchDomGlyphToToken(p, 'σ2')?.groupKey, '\\sigma_2');
  });
  it('can highlight every part of a nested radical and ignores row spacing', () => {
    const p = parseFormulaAst('\\begin{aligned}y&=\\sqrt[3]{\\sqrt{a+b}}\\\\[6pt]z&=c\\end{aligned}');
    assert.ok(p.uniqueSymbols.some((t) => t.baseSymbol === '\\sqrt'));
    assert.ok(!p.uniqueSymbols.some((t) => ['p', 't'].includes(t.baseSymbol)));
    for (const token of p.uniqueSymbols) {
      const highlighted = buildHighlightedFormulaTex(p, token.groupKey);
      assert.ok(renderSafeStaticKatex(highlighted), highlighted);
    }
  });
  it('renders units and accented names in text', () => {
    for (const tex of ['\\text{kN\\cdot m}', '\\text{Barr\\acute{e}}'])
      assert.ok(renderSafeStaticKatex(sanitizeUnicodeInLatex(tex)));
  });
  it('separates mass per length from generalized mass and the earthquake load coefficient', () => {
    const fullTex = '\\tilde m=\\int_0^L m\\psi^2 dx,\\quad \\tilde L=\\int_0^L m\\psi\\,dx';
    const report = analyzeFormulaDimensions(parseFormulaAst(fullTex), { fullTex, facultyId: 'fac07' });
    assert.equal(report.symbols.find((s) => s.tex === 'm')?.units, 'kg/m');
    assert.equal(report.symbols.find((s) => s.tex === '\\tilde m')?.units, 'kg');
    assert.equal(report.symbols.find((s) => s.tex === '\\tilde L')?.units, 'kg');
  });
  it('does not report a definite mismatch for a model integral or a substituted value', () => {
    for (const tex of ['\\tilde m=\\int_0^L m\\psi^2 dx', 'F=30\\,\\text{kN}', 'F=30']) {
      assert.equal(
        analyzeFormulaDimensions(parseFormulaAst(tex), { fullTex: tex, facultyId: 'fac07' }).status,
        'incomplete',
        tex
      );
    }
  });
});
