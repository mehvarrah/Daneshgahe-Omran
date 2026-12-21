import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseFormulaAst, buildHighlightedFormulaTex } from './formula_ast_parser';
import { analyzeFormulaDimensions, parseDimensionString } from './dimensional_analysis';
import { resolveSymbolExplanation } from './context_and_explanation';
import { renderSafeStaticKatex } from './prose_math_formatter';
import {
  ENGINEERING_UNITS,
  compatibleUnits,
  convertEngineeringUnit,
  unitForLabel,
  unitName,
} from './engineering_units';
import { resolveQuickCalculator } from './quick_calculator';
import { FAC03_GEOTECH_LESSONS } from '../../data/faculties/fac03/fac03_geotech_lessons';
import { solveFormula } from './solve_formula';
import { COURSE_TERM_COUNT } from './course_glossary';

function explain(facultyId: string, fullTex: string, key: string) {
  const parsed = parseFormulaAst(fullTex);
  const token = parsed.uniqueSymbols.find((t) => t.groupKey === key || t.tex === key);
  assert.ok(token, key + ' missing in ' + fullTex);
  return resolveSymbolExplanation(token, parsed, { facultyId, fullTex });
}
describe('Course glossary', () => {
  it('uses the entire symbol and course to disambiguate quantities across 13 faculties', () => {
    assert.ok(COURSE_TERM_COUNT >= 250);
    const cases: [string, string, string, string | undefined, string][] = [
      ['01', '\\sum F_y=0', 'F_y', 'kN', 'مؤلفه'],
      ['02', 'm+r=2j', 'j', '1', 'گره'],
      ['03', 'S_r e=w G_s', 'S_r', '%', 'اشباع'],
      ['04', 'V_a=4\\%', 'V_a', '%', 'آسفالت'],
      ['05', 'V_s=A_v f_{yt} d/s', 'V_s', 'kN', 'برشی'],
      ['06', '0.8\\tau_b EI', '\\tau_b', '1', 'کاهش'],
      ['07', 'f_S=ku', 'f_S', 'N', 'بازگرداننده'],
      ['08', 'p_{\\text{atm}}=101.325\\;\\text{kPa}', 'p_{\\text{atm}}', 'kPa', 'جو'],
      ['09', '\\Delta N=D\\cos\\alpha', 'N', 'm', 'شمال'],
      ['10', 'Q_{\\text{LCM}}=168.75', 'Q_{\\text{LCM}}', 'm³/h', 'سست'],
      ['11', 'N_\\phi=R q/2', 'N_\\phi', 'kN/m', 'غشایی'],
      ['12', '\\kappa_2=3', '\\kappa_2', '1', 'وضعیت'],
      ['13', '\\text{Passive}=\\text{be}+V_3', 'V_3', undefined, 'فعل'],
    ];
    for (const [fac, tex, key, unit, title] of cases) {
      const result = explain('fac' + fac, tex, key);
      assert.equal(result.reference, 'course', tex);
      assert.ok(result.titleFa.includes(title), tex);
      assert.equal(result.primaryContext?.units, unit, tex);
      assert.ok(result.primaryContext?.engineering_meaning_en, tex);
    }
  });
  it('uses the GT-301 phase names in titles, speech, subscripts and dimensional analysis', () => {
    const lesson = FAC03_GEOTECH_LESSONS.f3_phase;
    const fullTex = 'V_v = V_w + V_a';
    assert.ok(lesson.conceptualExplanationFa.some((p) => p.includes('$' + fullTex + '$')));
    const parsed = parseFormulaAst(fullTex);
    const ctx = { facultyId: lesson.facultyId, lessonId: lesson.subtopicId, fullTex };
    const report = analyzeFormulaDimensions(parsed, ctx);
    assert.equal(report.status, 'consistent');
    assert.equal(report.lhsFormatted, 'L³');
    assert.equal(report.rhsFormatted, 'L³');
    for (const [key, name, en] of [
      ['V_v', 'حجم حفره‌های خاک', 'Volume of voids'],
      ['V_w', 'حجم آب حفره‌ای', 'Volume of pore water'],
      ['V_a', 'حجم هوای حفره‌ای', 'Volume of pore air'],
    ]) {
      const token = parsed.uniqueSymbols.find((t) => t.groupKey === key)!;
      const item = resolveSymbolExplanation(token, parsed, ctx);
      assert.equal(item.titleFa, name);
      assert.equal(item.titleEn, en);
      assert.ok(item.structural.subscriptNoteFa?.includes(name));
      assert.ok(item.speechText?.includes(en));
      assert.ok(item.pronunciationFa?.includes('زیرنویس'));
      assert.equal(item.primaryContext?.units, 'm³');
      assert.equal(report.symbols.find((s) => s.tex === key)?.nameFa, name);
      assert.doesNotMatch(JSON.stringify(item), /نیروی برشی|shear force|velocity/i);
    }
    assert.equal(explain('fac03', 'V_{v}=V_{w}+V_{a}', 'V_w').titleFa, 'حجم آب حفره‌ای');
    assert.equal(explain('fac03', 'V=V_s+V_v', 'V').titleEn, 'Total soil volume');
    assert.equal(explain('fac03', 'e=V_v/V_s', 'V_s').titleEn, 'Volume of soil solids');
  });
  it('distinguishes total, dry and water weight throughout the GT-301 balance', () => {
    const lesson = FAC03_GEOTECH_LESSONS.f3_phase;
    const fullTex = 'W = W_s + W_w';
    assert.ok(lesson.conceptualExplanationFa.some((p) => p.includes('$' + fullTex + '$')));
    const parsed = parseFormulaAst(fullTex);
    const ctx = { facultyId: lesson.facultyId, lessonId: lesson.subtopicId, fullTex };
    const report = analyzeFormulaDimensions(parsed, ctx);
    assert.equal(report.status, 'consistent');
    assert.equal(report.lhsFormatted, 'M·L·T⁻²');
    assert.equal(report.rhsFormatted, report.lhsFormatted);
    for (const [key, name, en] of [
      ['W', 'وزن کل نمونهٔ خاک', 'Total weight of the soil sample'],
      ['W_s', 'وزن ذرات جامد خاک', 'Weight of soil solids'],
      ['W_w', 'وزن آب حفره‌ای', 'Weight of pore water'],
    ]) {
      const token = parsed.uniqueSymbols.find((t) => t.groupKey === key)!;
      const item = resolveSymbolExplanation(token, parsed, ctx);
      assert.equal(item.titleFa, name);
      assert.equal(item.titleEn, en);
      assert.equal(item.primaryContext?.units, 'kN');
      assert.equal(report.symbols.find((s) => s.tex === key)?.nameFa, name);
      assert.ok(item.speechText?.includes(en));
      if (token.subscript) {
        assert.ok(item.structural.subscriptNoteFa?.includes(name));
        assert.ok(item.pronunciationFa?.includes('زیرنویس'));
      }
      assert.doesNotMatch(JSON.stringify(item), /گوه|شیروانی|wedge|weight \/ work|kN\/m/i);
    }
    assert.equal(explain('fac03', 'W=W_{s}+W_{w}', 'W_w').titleFa, 'وزن آب حفره‌ای');
    assert.equal(explain('fac03', 'W_a \\approx 0', 'W_a').titleEn, 'Weight of pore air');
    assert.equal(explain('fac03', 'w=W_w/W_s', 'w').primaryContext?.units, '%');
    assert.equal(explain('fac03', 'w=W_w/W_s', 'W_s').titleEn, 'Weight of soil solids');
    assert.equal(explain('fac03', '\\gamma=W/V', 'W').titleEn, 'Total weight of the soil sample');
    assert.match(explain('fac03', 'W\\cos\\alpha', 'W').titleEn, /wedge/i);
    assert.equal(explain('fac03', 'W = F\\cdot d', 'W').primaryContext?.units, 'J');
    assert.notEqual(explain('fac01', 'W_w', 'W_w').titleEn, 'Weight of pore water');
  });
  it('adds soil weights in compatible force units and allows a dry sample', () => {
    const fullTex = 'W = W_s + W_w';
    const calc = resolveQuickCalculator(parseFormulaAst(fullTex), 'geotech', { facultyId: 'fac03', fullTex })!;
    assert.equal(calc.id, 'soil_total_weight');
    assert.equal(solveFormula(calc, {}).result.unit, 'kN');
    assert.equal(solveFormula(calc, { W_w: '4000', '@W_w': 'N' }).result.value, 20);
    assert.equal(solveFormula(calc, { W_w: '0' }).result.value, 16);
    assert.equal(solveFormula(calc, { W_w: '-1' }).result.valid, false);
    assert.equal(solveFormula(calc, { W_s: '0' }).result.valid, false);
    const inverse = solveFormula(calc, { '@unknown': 'W_w', '@goal': '20', '@lo': '0', '@hi': '8' });
    assert.equal(inverse.root?.value, 4);
  });
  it('distinguishes soil solids from wave speed and structural shear', () => {
    const parsed = parseFormulaAst('V_s');
    const item = resolveSymbolExplanation(parsed.uniqueSymbols[0], parsed, {
      facultyId: 'fac03', fullTex: 'V_s', lessonId: 'f3_seismic_liquefaction',
    });
    assert.equal(item.primaryContext?.units, 'm/s');
    assert.equal(explain('fac03', 'V_s=200\\;\\text{m/s}', 'V_s').primaryContext?.units, 'm/s');
    assert.equal(explain('fac03', 'V_{s,30}', 'V_s,30').primaryContext?.units, 'm/s');
    assert.match(explain('fac01', 'V', 'V').titleEn, /shear force/i);
    assert.notEqual(explain('fac03', '\\sum V', 'V').titleEn, 'Total soil volume');
  });
  it('adds compatible volumes and rejects negative input for soil phase balances', () => {
    for (const [fullTex, a, b, sum] of [
      ['V_v = V_w + V_a', 'V_w', 'V_a', 40],
      ['V = V_s + V_v', 'V_s', 'V_v', 100],
    ] as const) {
      const calc = resolveQuickCalculator(parseFormulaAst(fullTex), 'geotech', { facultyId: 'fac03', fullTex })!;
      const result = solveFormula(calc, {}).result;
      assert.equal(result.value, sum);
      assert.equal(result.unit, 'cm³');
      assert.equal(solveFormula(calc, { [a]: '0.025', ['@' + a]: 'L', [b]: '15' }).result.value, 40);
      assert.equal(calc.evaluate({ [a]: 25, [b]: 0 }).valid, true);
      assert.equal(calc.evaluate({ [a]: 25, [b]: -1 }).valid, false);
    }
  });
  it('distinguishes column inertia in Chopra from the soil behavior index in CPT', () => {
    for (const tex of [
      'k = \\sum 12EI_c/h^3',
      'I_c',
      'EI_c',
      'I_c=4.0\\times 10^{-5}\\;\\text{m}^4',
      'k=\\frac{12EI_{c}}{h^{3}}',
    ]) {
      const column = explain('fac07', tex, 'I_c');
      assert.equal(column.reference, 'course', tex);
      assert.equal(column.titleFa, 'ممان دوم سطح مقطع ستون', tex);
      assert.match(column.titleEn, /column/i);
      assert.match(column.structural.subscriptNoteFa!, /ستون/);
      assert.equal(column.primaryContext?.units, 'm⁴');
      assert.equal(column.primaryContext?.dimensions, 'L⁴');
      assert.doesNotMatch(JSON.stringify(column), /CPT|خاک|soil/i);
    }
    const soil = explain('fac03', 'I_c', 'I_c');
    assert.match(soil.titleEn, /CPT/);
    assert.equal(soil.primaryContext?.dimensions, '1');
    assert.doesNotMatch(soil.structural.subscriptNoteFa!, /ستون/);
  });
  it('identifies beam inertia and checks the frame stiffness ratio as dimensionless', () => {
    const fullTex = '\\rho = \\frac{I_b / L}{2\\,I_c / h}';
    const beam = explain('fac07', fullTex, 'I_b');
    assert.match(beam.titleFa, /تیر/);
    assert.match(beam.structural.subscriptNoteEn!, /beam/);
    assert.equal(beam.primaryContext?.units, 'm⁴');
    assert.equal(explain('fac07', fullTex, '\\rho').primaryContext?.dimensions, '1');
    assert.equal(explain('fac07', fullTex, 'h').primaryContext?.units, 'm');
    const result = analyzeFormulaDimensions(parseFormulaAst(fullTex), { facultyId: 'fac07', fullTex });
    assert.equal(result.status, 'consistent');
    assert.equal(result.rhsFormatted, '1');
  });
  it('keeps strength, frequency, pressure and recurrence intervals distinct from similarly named quantities', () => {
    assert.match(explain('fac06', 'F_y=345', 'F_y').primaryContext!.units!, /MPa/);
    assert.equal(explain('fac07', 'f_n=2', 'f_n').primaryContext?.units, 'Hz');
    assert.equal(explain('fac03', 'Q_{all}=200', 'Q_{all}').primaryContext?.units, 'kN');
    assert.equal(explain('fac03', 'q_{all}=100', 'q_{all}').primaryContext?.units, 'kPa');
    assert.match(explain('fac08', 'R=1-(1-1/T_R)^N', 'T_R').titleFa, /بازگشت/);
    assert.equal(explain('fac07', 'T_R=2\\pi/\\omega_R', 'T_R').primaryContext?.units, 's');
    assert.equal(explain('fac09', 'H=h-N', 'N').titleEn, 'Geoid undulation');
    assert.equal(explain('fac02', 'j=m k', 'j').verificationStatus, 'unverified');
  });
  it('propagates the correct dimension for each index without overwriting the base', () => {
    for (const [facultyId, fullTex] of [
      ['fac03', 'C_c=\\frac{D_{30}^2}{D_{10}D_{60}}'],
      ['fac03', 'S_r e=w G_s'],
      ['fac02', 'm+r=2j'],
      ['fac09', '\\Delta E=D\\sin\\alpha'],
      ['fac07', 'f_S=ku'],
      ['fac11', 'N_\\phi=R q/2'],
    ])
      assert.equal(
        analyzeFormulaDimensions(parseFormulaAst(fullTex), { facultyId, fullTex }).status,
        'consistent',
        fullTex
      );
  });
});

describe('Unit labels and conversion', () => {
  it('round-trips all scales and validates each dimension and unit name', () => {
    assert.ok(ENGINEERING_UNITS.size >= 140);
    for (const [key, u] of ENGINEERING_UNITS) {
      assert.ok(parseDimensionString(u.dimension), key);
      assert.ok(/[آ-ی]/.test(unitName(key, false)), key);
      assert.equal(unitForLabel(key)?.symbol, key, key);
      for (const to of compatibleUnits(key)) {
        const answer = convertEngineeringUnit(29.5, key, to.symbol);
        assert.ok(answer !== null);
        assert.ok(Math.abs(convertEngineeringUnit(answer, to.symbol, key)! - 29.5) < 1e-10);
      }
    }
  });
  it('converts real engineering scales with powers and frequency conventions', () => {
    for (const [n, a, b, expected] of [
      [1, 'MPa', 'N/mm²', 1],
      [1, 'MPa', 'kPa', 1000],
      [1, 'N/mm', 'kN/m', 1],
      [1, 'kN·m', 'N·mm', 1e6],
      [1, 'm⁴', 'mm⁴', 1e12],
      [1, 'm³/s', 'L/s', 1000],
      [1, 'g/cm³', 'kg/m³', 1000],
      [18, 'kN/m³', 'N/m³', 18000],
      [72, 'km/h', 'm/s', 20],
      [1, 'Hz', 'rad/s', 2 * Math.PI],
      [5, '%', '1', 0.05],
      [180, '°', 'rad', Math.PI],
    ] as const)
      assert.ok(Math.abs(convertEngineeringUnit(n, a, b)! / expected - 1) < 1e-12, a + ' to ' + b);
  });
  it('blocks invalid numbers and unrelated quantities even with identical dimensions', () => {
    for (const [a, b] of [
      ['N·m', 'J'],
      ['kg', 'kN'],
      ['kPa', 'kN'],
      ['m²', 'm³'],
      ['invented', 'm'],
    ])
      assert.equal(convertEngineeringUnit(1, a, b), null);
    assert.equal(convertEngineeringUnit(Infinity, 'm', 'cm'), null);
    assert.equal(convertEngineeringUnit(Number.MAX_VALUE, 'm', 'mm'), null);
    assert.equal(convertEngineeringUnit(0, 'kPa', 'MPa'), 0);
  });
  it('keeps compound factors together and highlights complete TeX safely', () => {
    for (const [tex, unit] of [
      ['20 kN/m^3', 'kN/m³'],
      ['2.5 MPa', 'MPa'],
      ['3kN', 'kN'],
      ['20\\;\\text{kN/m}^3', 'kN/m³'],
      ['4\\text{m}^{3}/\\text{s}', 'm³/s'],
      ['15\\,\\text{kN}\\cdot\\text{m}', 'kN·m'],
      ['2\\,\\mathrm{N/mm}^{2}', 'N/mm²'],
      ['1\\,\\text{kg/m}^3', 'kg/m³'],
      ['2\\,\\text{کیلوپاسکال}', 'kPa'],
      ['5\\%', '%'],
    ]) {
      const p = parseFormulaAst(tex);
      assert.deepEqual(
        p.uniqueSymbols.map((s) => s.groupKey),
        ['unit:' + unit],
        tex
      );
      const marked = buildHighlightedFormulaTex(p, 'unit:' + unit);
      assert.ok(marked.includes('underline') && renderSafeStaticKatex(marked), marked);
      const report = analyzeFormulaDimensions(p, { fullTex: tex });
      assert.equal(report.lhsFormatted, ENGINEERING_UNITS.get(unit)?.dimension, tex);
    }
  });
  it('keeps force and pressure labels out of the algebraic evaluator', () => {
    for (const fullTex of ['F=3 kN', 'p=15 MPa', 'F=3\\;\\text{kN}']) {
      assert.equal(resolveQuickCalculator(parseFormulaAst(fullTex), 'general_math', { fullTex }), null);
    }
  });
  it('does not turn a mass, force symbol, chemical or prose into a unit', () => {
    for (const fullTex of [
      'F=m a',
      'N=2m',
      '\\text{PI}=LL-PL',
      '\\text{H}_2\\text{O}',
      '\\text{in this case}',
      'V_{\\text{m}}',
      '\\mathrm{N}=m g',
    ])
      assert.ok(
        parseFormulaAst(fullTex).tokens.every((t) => t.tokenKind !== 'unit'),
        fullTex
      );
    const p = parseFormulaAst('m=50\\,\\text{kg},\\quad L=2\\,\\text{m}');
    assert.ok(p.uniqueSymbols.some((t) => t.groupKey === 'unit:m'));
    assert.ok(p.uniqueSymbols.some((t) => t.groupKey === 'm'));
  });
});
