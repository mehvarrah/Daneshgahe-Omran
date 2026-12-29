import test from 'node:test';
import assert from 'node:assert/strict';
import { formatCalcLabelMath, formatCalcUnitMath } from './calc_math_format';

test('formatCalcLabelMath converts surveying summation and trailing symbols to inline LaTeX', () => {
  assert.equal(formatCalcLabelMath('مجموع قرائت‌های عقب ∑BS'), 'مجموع قرائت‌های عقب $\\sum \\mathrm{BS}$');
  assert.equal(formatCalcLabelMath('مجموع قرائت‌های جلو ∑FS'), 'مجموع قرائت‌های جلو $\\sum \\mathrm{FS}$');
  assert.equal(formatCalcLabelMath('مجموع ضرایب افت موضعی ∑K'), 'مجموع ضرایب افت موضعی $\\sum K$');
  assert.equal(formatCalcLabelMath('طول کل مسیر ترازیابی K'), 'طول کل مسیر ترازیابی $K$');
  assert.equal(formatCalcLabelMath('ضریب دقت مجاز آیین‌نامه k'), 'ضریب دقت مجاز آیین‌نامه $k$');
  assert.equal(formatCalcLabelMath('قطر سوراخ پین d (۰=بدون سوراخ)'), 'قطر سوراخ پین $d$ (۰=بدون سوراخ)');
  // Subscript tokens like H_A remain cleanly intact for RichMathText auto-KaTeX
  assert.equal(formatCalcLabelMath('تراز بنچمارک مبدأ H_A'), 'تراز بنچمارک مبدأ H_A');
});

test('formatCalcLabelMath converts concrete f′c, primed geotech symbols, and Greek/Delta variables', () => {
  assert.equal(formatCalcLabelMath('مقاومت فشاری بتن f′c'), "مقاومت فشاری بتن $f'_c$");
  assert.equal(formatCalcLabelMath('زاویه اصطکاک خاک φ′'), "زاویه اصطکاک خاک $\\varphi'$");
  assert.equal(formatCalcLabelMath('تنش مؤثر اولیه σ′₀'), "تنش مؤثر اولیه $\\sigma'_0$");
  assert.equal(formatCalcLabelMath('تنش پیش‌تحکیمی σ′_p'), "تنش پیش‌تحکیمی $\\sigma'_p$");
  assert.equal(formatCalcLabelMath('تغییرطول ΔL'), 'تغییرطول $\\Delta L$');
  assert.equal(formatCalcLabelMath('نسبت پواسون ν'), 'نسبت پواسون $\\nu$');
  // Already explicit LaTeX passes through untouched
  assert.equal(formatCalcLabelMath('تراز $H_A$'), 'تراز $H_A$');
});

test('formatCalcUnitMath converts radical units like mm/√km into inline LaTeX and keeps plain SI units null', () => {
  assert.equal(formatCalcUnitMath('mm/√km'), '$\\mathrm{mm}/\\sqrt{\\mathrm{km}}$');
  assert.equal(formatCalcUnitMath('m'), null);
  assert.equal(formatCalcUnitMath('MPa'), null);
  assert.equal(formatCalcUnitMath(''), null);
});
