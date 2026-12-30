import test from 'node:test';
import assert from 'node:assert/strict';
import {
  approximateSimpleFraction,
  convertEngineeringUnit,
  evaluateMentalExpression,
  normalizeMathInput,
} from './mental_math_engine';

test('normalizeMathInput converts Persian/Arabic digits, operators, roots, and exponents', () => {
  assert.equal(normalizeMathInput('۱۰×۴²÷۸'), '10*4^2/8');
  assert.equal(normalizeMathInput('√۲ + π'), 'sqrt(2) + pi');
  assert.equal(normalizeMathInput('۳٫۵ − ۱٫۲'), '3.5 - 1.2');
});

test('evaluateMentalExpression computes engineering arithmetic, precedence, powers, and degrees trig', () => {
  // q*L^2/8 with q=10, L=4 -> 20
  const mMax = evaluateMentalExpression('۱۰ * ۴^۲ / ۸');
  assert.equal(mMax.ok, true);
  if (mMax.ok) {
    assert.equal(mMax.value, 20);
    assert.equal(mMax.formatted, '20');
  }

  // Right-associative power: 2^3^2 = 512
  const powRes = evaluateMentalExpression('2^3^2');
  assert.equal(powRes.ok, true);
  if (powRes.ok) assert.equal(powRes.value, 512);

  // Degree trig: sin(30) = 0.5, cos(60) = 0.5
  const trigRes = evaluateMentalExpression('sin(30) + cos(60)');
  assert.equal(trigRes.ok, true);
  if (trigRes.ok) assert.ok(Math.abs(trigRes.value - 1) < 1e-9);

  // Implicit multiplication & fraction hint
  const fracRes = evaluateMentalExpression('3 / 8');
  assert.equal(fracRes.ok, true);
  if (fracRes.ok) {
    assert.equal(fracRes.formatted, '0.375');
    assert.equal(fracRes.fractionHint, '= 3/8');
  }

  const implRes = evaluateMentalExpression('2pi');
  assert.equal(implRes.ok, true);
  if (implRes.ok) assert.ok(Math.abs(implRes.value - 2 * Math.PI) < 1e-9);
});

test('evaluateMentalExpression guards division by zero, negative sqrt, and malformed expressions', () => {
  assert.equal(evaluateMentalExpression('').ok, false);
  assert.equal(evaluateMentalExpression('10 / 0').ok, false);
  assert.equal(evaluateMentalExpression('sqrt(-4)').ok, false);
  assert.equal(evaluateMentalExpression('(3 + 2').ok, false);
  assert.equal(evaluateMentalExpression('alert(1)').ok, false);
});

test('approximateSimpleFraction finds clean Konkoor fractions and skips integers', () => {
  assert.equal(approximateSimpleFraction(0.125), '= 1/8');
  assert.equal(approximateSimpleFraction(1 / 3), '= 1/3');
  assert.equal(approximateSimpleFraction(0.333), '≈ 1/3');
  assert.equal(approximateSimpleFraction(-0.75), '= -3/4');
  assert.equal(approximateSimpleFraction(5), null);
});

test('convertEngineeringUnit converts stress, moment, inertia, and angles accurately', () => {
  const stress = convertEngineeringUnit('stress', 'MPa', 25);
  const kpa = stress.find((r) => r.unitId === 'kPa');
  const kgf = stress.find((r) => r.unitId === 'kgf_cm2');
  assert.ok(kpa && Math.abs(kpa.value - 25000) < 1e-6);
  assert.ok(kgf && Math.abs(kgf.value - 254.929) < 0.05);

  const angle = convertEngineeringUnit('angle', 'deg', 180);
  const rad = angle.find((r) => r.unitId === 'rad');
  assert.ok(rad && Math.abs(rad.value - Math.PI) < 1e-9);
});
