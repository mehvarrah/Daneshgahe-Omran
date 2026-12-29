import test from 'node:test';
import assert from 'node:assert/strict';
import {
  needsBidiMathIsolation,
  splitBidiProtectedPlainText,
} from './bidi_math_isolate';

test('isolates ∑F prefix before Persian colon so it never flips to F∑:', () => {
  const input = '∑F: برآیند برداری تمام نیروهای خارجی وارد بر ذره یا جسم صلب.';
  assert.equal(needsBidiMathIsolation(input), true);
  assert.deepEqual(splitBidiProtectedPlainText(input), [
    { kind: 'ltr', val: '∑F' },
    { kind: 'text', val: ': برآیند برداری تمام نیروهای خارجی وارد بر ذره یا جسم صلب.' },
  ]);
});

test('isolates pure SI unit conversion equations completely in LTR', () => {
  const cases = [
    '1 kN = 1000 N = 10³ kg·m/s²',
    '1 tonne = 1000 kg',
    '1 m = 1000 mm',
    '1 MPa = 1 N/mm² = 10⁶ Pa',
  ];
  for (const expr of cases) {
    assert.deepEqual(splitBidiProtectedPlainText(expr), [
      { kind: 'ltr', val: expr },
    ]);
  }
});

test('isolates embedded SI units inside Persian sentences without eating punctuation', () => {
  const input = 'مدول فولاد 200000 MPa؛ جرم سازگار برابر 1 tonne = 1000 kg است.';
  assert.deepEqual(splitBidiProtectedPlainText(input), [
    { kind: 'text', val: 'مدول فولاد ' },
    { kind: 'ltr', val: '200000 MPa' },
    { kind: 'text', val: '؛ جرم سازگار برابر ' },
    { kind: 'ltr', val: '1 tonne = 1000 kg' },
    { kind: 'text', val: ' است.' },
  ]);
});

test('leaves pure Persian prose and Persian-unit counts untouched', () => {
  const prose = 'این درس شامل 25 دقیقه مطالعه و 3 آزمون تعاملی است.';
  assert.equal(needsBidiMathIsolation(prose), false);
  assert.deepEqual(splitBidiProtectedPlainText(prose), [
    { kind: 'text', val: prose },
  ]);
});

test('isolates variable-first inequalities and equations inside RTL headings', () => {
  assert.deepEqual(splitBidiProtectedPlainText('تنش در مخازن استوانه‌ای و کروی (r/t ≥ 10)'), [
    { kind: 'text', val: 'تنش در مخازن استوانه‌ای و کروی (' },
    { kind: 'ltr', val: 'r/t ≥ 10' },
    { kind: 'text', val: ')' },
  ]);
  assert.deepEqual(splitBidiProtectedPlainText('بیشینه تنش برشی مطلق سه‌بعدی (σ₃ = 0)'), [
    { kind: 'text', val: 'بیشینه تنش برشی مطلق سه‌بعدی (' },
    { kind: 'ltr', val: 'σ₃ = 0' },
    { kind: 'text', val: ')' },
  ]);
  assert.deepEqual(splitBidiProtectedPlainText('جریان برشی q = VQ/I در تیر'), [
    { kind: 'text', val: 'جریان برشی ' },
    { kind: 'ltr', val: 'q = VQ/I' },
    { kind: 'text', val: ' در تیر' },
  ]);
});
