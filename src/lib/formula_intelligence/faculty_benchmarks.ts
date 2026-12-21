import { ENGINEERING_UNITS } from './engineering_units';
import { compileScalarEquation } from './scalar_algebra';
import type { QuickCalcDefinition } from './quick_calculator';

/** Hand-computed checks, keyed to one course and one exact calculator.
 * The reference is background reading. The examples below are our own.
 * Expression uses a,b,... in the listed input order and explicitly includes
 * conversion constants for the model's declared units. */
export interface FacultyBenchmark {
  faculty: string;
  id: string;
  source: string;
  fa: string;
  en: string;
  inputs: Record<string, number>;
  units: string[];
  expression: string;
  expected: number;
  unit: string;
}
export const benchmarks: FacultyBenchmark[] = [
  {
    faculty: 'fac01',
    id: 'eq_axial_elongation',
    source: 'Hibbeler, Mechanics of Materials — axial load',
    fa: 'عضو منشوری با نیروی ثابت در محدودهٔ خطی. ضریب ۱۰۰۰ برای تبدیل مقیاس واحدهاست.',
    en: 'Prismatic bar under constant load in the linear range. The factor 1000 converts the unit scales.',
    inputs: { P: 100, L: 2, E: 200, A: 1000 },
    units: ['kN', 'm', 'GPa', 'mm²'],
    expression: '1000*a*b/(c*d)',
    expected: 1,
    unit: 'mm',
  },
  {
    faculty: 'fac02',
    id: 'eq_axial_stress',
    source: 'Hibbeler, Mechanics of Materials — average normal stress',
    fa: 'تنش متوسط ناشی از بار محوری مرکزی. هر کیلونیوتن هزار نیوتن است.',
    en: 'Average stress under concentric axial load. One kN is 1000 N.',
    inputs: { P: 80, A: 2000 },
    units: ['kN', 'mm²'],
    expression: '1000*a/b',
    expected: 40,
    unit: 'MPa',
  },
  {
    faculty: 'fac03',
    id: 'eq_geotech_eff_stress',
    source: 'Terzaghi, Peck & Mesri, Soil Mechanics in Engineering Practice — effective stress',
    fa: 'خاک اشباع با قرارداد فشار مثبت.',
    en: 'Saturated soil, compression positive.',
    inputs: { sigma: 150, u: 45 },
    units: ['kPa', 'kPa'],
    expression: 'a-b',
    expected: 105,
    unit: 'kPa',
  },
  {
    faculty: 'fac04',
    id: 'eq_kinetic_energy',
    source: 'Hibbeler, Engineering Mechanics: Dynamics — work and energy',
    fa: 'فقط انرژی جنبشی انتقالی خودرو.',
    en: 'Translational kinetic energy only.',
    inputs: { m: 1200, v: 10 },
    units: ['kg', 'm/s'],
    expression: 'a*b^2/2',
    expected: 60000,
    unit: 'J',
  },
  {
    faculty: 'fac05',
    id: 'eq_aci_ec',
    source: 'ACI 318M-19, Table 19.2.2.1(b)',
    fa: 'تخمین تجربی برای بتن معمولی. ضریب ۴۷۰۰ وابسته به واحد است و هر دو تنش باید برحسب MPa باشند.',
    en: 'Empirical estimate for normalweight concrete. The coefficient 4700 requires both stresses in MPa.',
    inputs: { fc: 25 },
    units: ['MPa'],
    expression: '4700*\\sqrt{a}',
    expected: 23500,
    unit: 'MPa',
  },
  {
    faculty: 'fac06',
    id: 'eq_steel_mp',
    source: 'AISC 360-16, F2-1 — yielding',
    fa: 'لنگر پلاستیک حول محور قوی، پیش از کنترل کمانش و اعمال ضرایب طراحی.',
    en: 'Strong-axis plastic moment before buckling checks or design factors.',
    inputs: { Fy: 250, Zx: 800 },
    units: ['MPa', 'cm³'],
    expression: 'a*b/1000',
    expected: 200,
    unit: 'kN·m',
  },
  {
    faculty: 'fac07',
    id: 'eq_natural_frequency',
    source: 'Chopra, Dynamics of Structures — free vibration',
    fa: 'بسامد زاویه‌ای سیستم خطی یک درجه آزادی بدون میرایی.',
    en: 'Undamped linear single-degree-of-freedom angular frequency.',
    inputs: { k: 900, m: 100 },
    units: ['N/m', 'kg'],
    expression: '\\sqrt{a/b}',
    expected: 3,
    unit: 'rad/s',
  },
  {
    faculty: 'fac08',
    id: 'eq_continuity_qav',
    source: 'Çengel & Cimbala, Fluid Mechanics — volume flow rate',
    fa: 'سرعت متوسط عمود بر مقطع جریان است.',
    en: 'Use the section-averaged normal velocity.',
    inputs: { A: 0.4, V: 3 },
    units: ['m²', 'm/s'],
    expression: 'a*b',
    expected: 1.2,
    unit: 'm³/s',
  },
  {
    faculty: 'fac09',
    id: 'survey_height',
    source: 'Ghilani & Wolf, Elementary Surveying — geoid heights',
    fa: 'ارتفاع بیضوی و ارتفاع ژئوئید باید مرجع سازگار داشته باشند.',
    en: 'Use compatible datums for ellipsoidal height and geoid undulation.',
    inputs: { h: 123, N: -7 },
    units: ['m', 'm'],
    expression: 'a-b',
    expected: 130,
    unit: 'm',
  },
  {
    faculty: 'fac10',
    id: 'eq_pert_te',
    source: 'PMBOK Guide, 6th ed., §6.4.2.4 — three-point estimating',
    fa: 'زمان خوش‌بینانه، محتمل و بدبینانه را به ترتیب وارد کن.',
    en: 'Enter optimistic, most likely and pessimistic durations in order.',
    inputs: { to: 2, tm: 5, tp: 8 },
    units: ['day', 'day', 'day'],
    expression: '(a+4*b+c)/6',
    expected: 5,
    unit: 'روز',
  },
  {
    faculty: 'fac11',
    id: 'eq_cable_tension',
    source: 'Hibbeler, Structural Analysis — cables',
    fa: 'کابل سهموی با تکیه‌گاه‌های هم‌تراز و بار یکنواخت روی تصویر افقی.',
    en: 'Parabolic cable with level supports and uniform load per horizontal length.',
    inputs: { w: 10, L: 80, f: 8 },
    units: ['kN/m', 'm', 'm'],
    expression: 'a*b^2/(8*c)',
    expected: 1000,
    unit: 'kN',
  },
  {
    faculty: 'fac12',
    id: 'rectangle_inertia',
    source: 'Hibbeler, Engineering Mechanics: Statics — area moments of inertia',
    fa: 'مستطیل توپر، حول محور مرکزی موازی عرض.',
    en: 'Solid rectangle about its centroidal axis parallel to the width.',
    inputs: { b: 3, h: 4 },
    units: ['m', 'm'],
    expression: 'a*b^3/12',
    expected: 16,
    unit: 'm⁴',
  },
  {
    faculty: 'fac13',
    id: 'eq_simple_beam_moment',
    source: 'Hibbeler, Structural Analysis — shear and moment diagrams',
    fa: 'بیشینهٔ لنگر تیر دوسر ساده با بار گستردهٔ یکنواخت در کل دهانه.',
    en: 'Maximum moment of a simply supported beam under full-span uniform loading.',
    inputs: { w: 12, L: 4 },
    units: ['kN/m', 'm'],
    expression: 'a*b^2/8',
    expected: 24,
    unit: 'kN·m',
  },
];

export function referenceSteps(ref: FacultyBenchmark, values: Record<string, number>) {
  const model = compileScalarEquation('Y=' + ref.expression)!;
  const vars = Object.fromEntries(Object.keys(ref.inputs).map((key, i) => ['abcd'[i], values[key]]));
  return { value: model.evaluate(vars), steps: model.steps(vars) };
}

export function passesBenchmark(calc: QuickCalcDefinition, ref: FacultyBenchmark) {
  const out = calc.evaluate(ref.inputs);
  return (
    calc.id === ref.id &&
    out.valid &&
    out.unit === ref.unit &&
    calc.inputs.length === ref.units.length &&
    calc.inputs.every((f, i) => f.unit === ref.units[i] && f.key === Object.keys(ref.inputs)[i]) &&
    out.value !== null &&
    checkReferenceUnits(ref, ref.inputs, out.value) &&
    Math.abs(out.value - ref.expected) <= 1e-10 * Math.abs(ref.expected) &&
    Math.abs(referenceSteps(ref, ref.inputs).value - ref.expected) <= 1e-10 * Math.abs(ref.expected)
  );
}

// Second path uses coherent quantities (angular frequency is in rad/s).
// The concrete relation has a dimensional coefficient specified for MPa.
function siScale(unit: string) {
  if (unit === 'rad/s') return 1;
  return ENGINEERING_UNITS.get(unit === 'روز' ? 'day' : unit)?.factor ?? NaN;
}
export function checkReferenceUnits(ref: FacultyBenchmark, values: Record<string, number>, output: number) {
  const [a, b, c, d] = Object.keys(ref.inputs).map((key, i) => values[key] * siScale(ref.units[i]));
  const coherent: Record<string, () => number> = {
    eq_axial_elongation: () => (a * b) / (c * d),
    eq_axial_stress: () => a / b,
    eq_geotech_eff_stress: () => a - b,
    eq_kinetic_energy: () => (a * b * b) / 2,
    eq_aci_ec: () => 4700 * Math.sqrt(a / 1e6) * 1e6,
    eq_steel_mp: () => a * b,
    eq_natural_frequency: () => Math.sqrt(a / b),
    eq_continuity_qav: () => a * b,
    survey_height: () => a - b,
    eq_pert_te: () => (a + 4 * b + c) / 6,
    eq_cable_tension: () => (a * b * b) / (8 * c),
    rectangle_inertia: () => (a * b * b * b) / 12,
    eq_simple_beam_moment: () => (a * b * b) / 8,
  };
  const expected = coherent[ref.id]?.() / siScale(ref.unit);
  return Number.isFinite(expected) && Math.abs(expected - output) <= 1e-9 * Math.max(1e-12, Math.abs(output));
}
