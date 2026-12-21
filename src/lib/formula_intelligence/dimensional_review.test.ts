import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FAC08_GROUP_B_LESSONS } from '../../data/faculties/fac08/fac08_group_b_lessons';
import { FAC08_GROUP_G_LESSONS } from '../../data/faculties/fac08/fac08_group_g_lessons';
import { parseFormulaAst } from './formula_ast_parser';
import { analyzeFormulaDimensions } from './dimensional_analysis';
import { resolveQuickCalculator } from './quick_calculator';
import { solveFormula, solveFor } from './solve_formula';
import { compileScalarEquation } from './scalar_algebra';

function inspect(fullTex: string, facultyId = 'fac07') {
  const parsed = parseFormulaAst(fullTex),
    ctx = { fullTex, facultyId };
  return {
    report: analyzeFormulaDimensions(parsed, ctx),
    calc: resolveQuickCalculator(parsed, 'general_math', ctx),
  };
}

describe('Course dimensions and worked substitutions', () => {
  it('propagates incompatible sums through products, fractions, roots and standalone groups', () => {
    for (const tex of [
      'F=m(a+t)',
      'F=\\frac{m(a+t)}{2}',
      'F=\\frac{ma}{1+t}',
      'F=m\\sqrt{a^2+t^2}',
      'F=m\\left(a+t\\right)',
      'm(a+t)',
    ]) {
      const { report } = inspect(tex);
      assert.equal(report.status, 'mismatch', tex);
      assert.equal(report.additiveHomogeneous, false);
      assert.equal(report.rhsDimension, null);
    }
    for (const tex of ['F=m(a+a)', 'F=m\\sqrt{a^2+a^2}', '0\\le t', 't>0', 'F=m/2 a'])
      assert.equal(inspect(tex).report.status, 'consistent', tex);
  });
  it('separates time arguments from multiplication in force and energy balances', () => {
    for (const tex of [
      'f_S(t)=k u(t)',
      'f_I+f_D+f_S=p\\left(t\\right)',
      'E_K\\left(t\\right)+E_S(t)+E_D(t)=E_0',
      'P_D=c\\dot{u}^2',
      '\\Delta_{\\text{st}}=mg/k',
    ]) {
      assert.equal(inspect(tex).report.status, 'consistent', tex);
    }
    assert.equal(compileScalarEquation('Y=E_K\\left(t\\right)+E_D(t)'), null);
    assert.equal(inspect('F=ma t').report.status, 'mismatch');
  });
  it('binds symbols to the right course and verifies scales in both directions', () => {
    const traffic = inspect('q=u k', 'fac04');
    assert.equal(traffic.report.status, 'consistent');
    assert.equal(solveFormula(traffic.calc!, { u: '۲۰', '@u': 'm/s', k: '25' }).result.value, 1800);
    assert.equal(inspect('q=u k', 'fac07').calc?.mode, 'generic_algebraic');
    assert.equal(inspect('q=u/k', 'fac04').calc?.mode, 'generic_algebraic');
    assert.equal(inspect('w=\\Delta q/\\Delta k', 'fac04').report.status, 'consistent');
    const stiffness = inspect('k=\\frac{3 E I}{h^3}');
    assert.equal(stiffness.report.status, 'consistent');
    const values = { E: '200', '@E': 'GPa', I: '4000', '@I': 'cm⁴', h: '2' };
    assert.ok(Math.abs(solveFormula(stiffness.calc!, values).result.value! - 3000000) < 1e-8);
    assert.equal(solveFormula(stiffness.calc!, solveFor(stiffness.calc!, values, 'h')).root?.value, 2);
    assert.equal(stiffness.calc!.evaluate({ E: 200, I: 3, h: 0 }).valid, false);
    assert.notEqual(inspect('k=\\frac{12 E I}{h^3}').calc?.id, stiffness.calc?.id);
    const arc = inspect('s=R\\theta', 'fac12');
    assert.equal(arc.report.status, 'consistent');
    assert.equal(solveFormula(arc.calc!, { R: '2', G_theta: '۹۰', '@G_theta': '°' }).result.value, Math.PI);
    assert.equal(inspect('F_x^2+F_y^2=F^2', 'fac12').report.status, 'consistent');
    assert.equal(inspect('F_y=F\\sin\\theta', 'fac12').report.symbols[0].units, 'N');
    assert.notEqual(inspect('F_y=240', 'fac06').report.symbols[0].units, 'N');
  });
  it('distinguishes omitted units, potential conversions and real arithmetic discrepancies', () => {
    const numeric = inspect('F=\\frac{100}{3}=33.33\\,\\text{N}').report;
    assert.equal(numeric.status, 'incomplete');
    assert.equal(numeric.arithmetic?.withinRounding, true);
    assert.equal(inspect('F=\\frac{100}{3}=33.31').report.arithmetic?.withinRounding, false);
    const scaled = inspect('u=\\frac{120}{8000}=15.00\\;\\text{mm}').report.arithmetic!;
    assert.equal(scaled.withinRounding, false);
    assert.equal(scaled.possibleFrom, 'm');
    assert.equal(inspect('F=\\frac{100}{t}').report.status, 'mismatch');
    for (const tex of [
      '3+075=3075\\;\\text{m}',
      'A=5000+5500=10,500',
      'F=3P+4=12',
      'Y=10/2\\times 3=15',
      'F=2+2=4P',
    ]) {
      assert.equal(inspect(tex).report.arithmetic, undefined, tex);
    }
  });
  it('recomputes the actual CE-802 and CE-809 answers with the SI calculator', () => {
    const { calc, report } = inspect('h_{\\text{HW}}=\\frac{10.67LQ^{1.852}}{C^{1.852}D^{4.87}}', 'fac08');
    assert.equal(calc?.id, 'eq_hazen_williams_headloss');
    assert.equal(report.status, 'incomplete');
    assert.match(report.summaryEn, /10\.67/);
    const cases = [
      [FAC08_GROUP_B_LESSONS.f8_hydraulics, 0, { L: 600, Q: 0.045, C: 140, D: 0.2 }, 5.51],
      [FAC08_GROUP_G_LESSONS.f8_software_capstone, 1, { L: 400, Q: 0.088, C: 120, D: 0.3 }, 2.35],
    ] as const;
    for (const [lesson, index, values, expected] of cases) {
      const example = lesson.academicExt!.tieredExamples![index];
      const step = example.steps.at(-1)!.latex!;
      const check = inspect(step, 'fac08').report.arithmetic!;
      assert.equal(check.printed, expected);
      assert.equal(check.withinRounding, true);
      assert.ok(Math.abs(calc!.evaluate(values).value! - check.computed) < 1e-10);
      assert.ok(example.answerFa.includes(String(expected)) && example.answerEn.includes(String(expected)));
    }
  });
});
