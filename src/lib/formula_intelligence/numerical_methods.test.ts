import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  compileFunction,
  derivative,
  integral,
  lessonFunction,
  lessonMatrix,
  readMatrix,
  eliminate,
  solveInterval,
} from './numerical_methods';
import { solveFormula, solveFor, changeUnit } from './solve_formula';
import { CANONICAL_CALCULATORS, resolveQuickCalculator } from './quick_calculator';
import { parseFormulaAst } from './formula_ast_parser';
import { analyzeFormulaDimensions } from './dimensional_analysis';
import { benchmarks, passesBenchmark } from './faculty_benchmarks';

function model(fullTex: string, facultyId = 'fac01') {
  return resolveQuickCalculator(parseFormulaAst(fullTex), 'general_math', { fullTex, facultyId });
}
function near(actual: number, expected: number) {
  assert.ok(Math.abs(actual - expected) < 1e-8 * Math.max(1, Math.abs(expected)), actual + ' ≠ ' + expected);
}

describe('Formula explorer — solve for any scalar input', () => {
  it('round-trips every primary input at the example point in all curated calculators', () => {
    for (const raw of Object.values(CANONICAL_CALCULATORS)) {
      const calc = model(raw.equationTex)!;
      for (const field of calc.inputs) {
        const { root } = solveFormula(calc, solveFor(calc, {}, field.key));
        if (field.auxiliary) assert.equal(root, null);
        else {
          assert.ok(root, calc.id + ' ' + field.key);
          near(root.value, field.defaultValue);
        }
      }
    }
  });
  it('converts only compatible quantities and evaluates in the original model units', () => {
    const calc = model('\\sigma=P/A')!;
    const changed = changeUnit(calc.inputs[0], { P: '۸۰' }, 'N');
    assert.equal(changed.P, '80000');
    assert.equal(changeUnit(calc.inputs[0], changed, 'm'), changed);
    const solved = solveFormula(calc, changed);
    assert.equal(solved.result.value, 40);
    assert.equal(solved.conversions.length, 1);
    assert.equal(solveFormula(calc, { ...changed, '@P': 'J' }).result.valid, false);
    assert.equal(solveFormula(calc, { ...changed, A: '-1' }).result.valid, false);
  });
  it('solves using model scales, respects bounds and confirms the forward result', () => {
    const calc = model('\\sigma=P/A')!;
    const inverse = solveFor(calc, {}, 'A');
    const result = solveFormula(calc, { ...inverse, '@goal': '۱۰۰', '@lo': '۱۰۰', '@hi': '۴۰۰۰' });
    near(result.root!.value, 2500);
    near(result.result.value!, 100);
    assert.equal(solveFormula(calc, { ...inverse, '@lo': '0' }).root, null);
    assert.equal(solveFormula(calc, { ...inverse, '@goal': '' }).root, null);
  });
  it('supports repeated unknowns, two branches and implicit scalar balances', () => {
    const calc = model('x^2+2x=3')!;
    assert.equal(calc.residual, true);
    const state = solveFor(calc, {}, 'x');
    near(solveFormula(calc, { ...state, '@lo': '-6', '@hi': '-1' }).root!.value, -3);
    const right = solveFormula(calc, { ...state, '@lo': '0', '@hi': '3' });
    near(right.root!.value, 1);
    near(right.result.value!, 0);
    assert.deepEqual(calc.steps!({ x: 2 }), ['2 ^ (2) ≈ 4', '2 * (2) ≈ 4', '4 + (4) ≈ 8', '8 - (3) ≈ 5']);
    for (const tex of [
      'd^2y/dx^2=2',
      'x^2=3=4',
      'x^2=3\\,\\text{m}',
      'H_1(x)+H_2(x)=1',
      'x^2=\\int y dx',
      'A^T+B=0',
    ])
      assert.equal(model(tex), null, tex);
  });
  it('rejects flat outputs, missing brackets, jumps, poles and non-finite inputs', () => {
    assert.equal(
      solveInterval(() => 3, 3, 1, 2),
      null
    );
    assert.equal(
      solveInterval((x) => x * x, -1, 0, 1),
      null
    );
    assert.equal(
      solveInterval((x) => 1 / (x - 0.1), 0, -1, 1),
      null
    );
    assert.equal(
      solveInterval((x) => (x < 0 ? -1 : 1), 0, -1, 2),
      null
    );
    assert.equal(solveInterval((x) => x, 0, -1, 2)?.value, 0);
    assert.equal(solveInterval(Math.sqrt, 1, -1, 4), null);
    assert.equal(solveInterval((x) => x, 0, 0, 1)!.value, 0);
  });
});
describe('Numerical tools', () => {
  it('accepts localized numbers and safe functions, including multi-digit exponents', () => {
    near(compileFunction('sin(pi/2)+x^10')!(2), 1025);
    near(compileFunction('sqrt(x)+۲*x')!(4), 10);
    near(compileFunction('x^۱۰')!(2), 1024);
    near(compileFunction('x^-2')!(2), 0.25);
    for (const expr of ['x+y', 'x=2', 'eval(x)', 'x;alert(1)', 'x**2', '1/xy', 'x'.repeat(170)])
      assert.equal(compileFunction(expr), null, expr);
  });
  it('rejects nonsmooth points and divergent integrals and reports converged estimates', () => {
    near(derivative((x) => x ** 3, 2)!.value, 12);
    near(derivative(Math.sin, 0)!.value, 1);
    assert.equal(derivative(Math.abs, 0), null);
    assert.equal(
      derivative(() => 2, NaN),
      null
    );
    near(integral(Math.sin, 0, Math.PI)!.value, 2);
    near(integral((x) => x * x, 3, 0)!.value, -9);
    assert.equal(
      integral((x) => 1 / x, -1, 1),
      null
    );
  });
  it('imports only complete functions, numeric bounds and standalone matrices', () => {
    assert.equal(lessonFunction('\\int_{0}^{2} x^2\\,dx')?.b, '2');
    assert.equal(lessonFunction('\\frac{d}{dx}(x^2)')?.expr, '(x^2)');
    assert.equal(lessonFunction('x^2=3')?.method, 'root');
    assert.equal(lessonFunction('y=sin(x)')?.method, 'derivative');
    assert.equal(lessonFunction('\\int_0^L x^2 dx'), null);
    const tex = '\\begin{bmatrix} 2 & -1 \\\\ -1 & 1 \\end{bmatrix}';
    assert.equal(lessonMatrix('\\mathbf{K}=' + tex), '2 -1\n-1 1');
    assert.equal(lessonMatrix('k' + tex), null);
    assert.equal(lessonMatrix(tex + '+' + tex), null);
  });
  it('pivots, checks determinants and back substitutes without mutating input', () => {
    const input = readMatrix('۰ ۲ ۴\n۱ ۳ ۷');
    const out = eliminate(input, true)!;
    assert.deepEqual(out.solution, [1, 2]);
    assert.equal(out.determinant, -2);
    assert.deepEqual(input[0], [0, 2, 4]);
    assert.deepEqual(eliminate(readMatrix('1 1 1 6; 0 2 3 13; 0 0 1 3'), true)!.solution, [1, 2, 3]);
    assert.equal(eliminate(readMatrix('1 2; 2 4'), false)!.determinant, 0);
    for (const m of ['1 2 3; 2 4 6', '1 2 3;4', '0 0 1;0 2 3', '1 2 3;4 z 6', '1 1 3;1 1.00000000000001 3'])
      assert.equal(eliminate(readMatrix(m), true), null);
  });
});
describe('Faculty reference cases', () => {
  it('covers 13 distinct courses with independently specified outputs and unit contracts', () => {
    assert.equal(new Set(benchmarks.map((b) => b.faculty)).size, 13);
    for (const ref of benchmarks) {
      const tex =
        CANONICAL_CALCULATORS[ref.id]?.equationTex ??
        (ref.faculty === 'fac09' ? 'H=h-N' : 'I=\\frac{bh^3}{12}');
      const calc = model(tex, ref.faculty)!;
      assert.ok(passesBenchmark(calc, ref), ref.id);
      assert.equal(passesBenchmark(calc, { ...ref, unit: 'wrong' }), false);
      assert.equal(passesBenchmark(calc, { ...ref, expected: ref.expected + 1 }), false);
    }
  });
  it('accounts for the dimensional empirical coefficient only in the ACI model', () => {
    for (const [fullTex, status] of [
      ["E_c=4700\\sqrt{f'_c}", 'incomplete'],
      ["E_c=3\\sqrt{f'_c}", 'mismatch'],
    ]) {
      const report = analyzeFormulaDimensions(parseFormulaAst(fullTex), { facultyId: 'fac05', fullTex });
      assert.equal(report.status, status);
      assert.equal(report.summaryEn.includes('4700'), status === 'incomplete');
    }
  });
  it('resolves height and inertia units only in the intended course', () => {
    for (const [facultyId, fullTex] of [
      ['fac09', 'H=h-N'],
      ['fac12', 'I=\\frac{bh^3}{12}'],
    ]) {
      assert.equal(
        analyzeFormulaDimensions(parseFormulaAst(fullTex), { facultyId, fullTex }).status,
        'consistent'
      );
      assert.equal(model(fullTex, facultyId)?.mode, 'canonical');
      assert.equal(model(fullTex, 'fac08')?.mode, 'generic_algebraic');
    }
  });
});
