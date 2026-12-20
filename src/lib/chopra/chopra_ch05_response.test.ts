import test from 'node:test';
import assert from 'node:assert/strict';
import { exactDisplacementMm, sampleResponse } from './chopra_ch05_response';
import { integrateLinearSdof } from './chopra_dynamics_engine';

test('chapter 5 plots exactly three periods and matches the analytical discrete phase', () => {
  for (const method of ['newmark_avg', 'newmark_lin', 'central_diff'] as const) {
    for (let n = 3; n <= 40; n++) {
      const { points, periodError } = sampleResponse(method, n);
      assert.equal(points.length, 3 * n + 1);
      assert.equal(points[0].mm, 10);
      assert.ok(Math.abs(points[3 * n].time - 3) < 1e-12);
      if (method === 'central_diff' && n === 3) {
        assert.equal(periodError, null);
        assert.ok(Math.abs(points[9].mm) > 1000);
        continue;
      }
      assert.ok(periodError !== null);
      assert.equal(periodError < 0, method === 'central_diff');
      for (const { time, mm } of points) {
        assert.ok(Math.abs(mm - exactDisplacementMm(time / (1 + periodError / 100))) < 1e-8);
      }
    }
  }
});

test('halving Δt nearly quarters the period error for each second-order method', () => {
  for (const method of ['newmark_avg', 'newmark_lin', 'central_diff'] as const) {
    const ratio = sampleResponse(method, 20).periodError! / sampleResponse(method, 40).periodError!;
    assert.ok(Math.abs(ratio - 4) < 0.05);
  }
  assert.throws(() => sampleResponse('newmark_avg', 0), RangeError);
});

test('chapter 5 worked example satisfies dynamic equilibrium at the first step', () => {
  const { u, v, a } = integrateLinearSdof(10, 10, 1000, (t) => 500 * t, 0.1, 0.2, 'newmark_avg');
  assert.ok(Math.abs(u[1] - 50 / 5200) < 1e-12);
  assert.ok(Math.abs(10 * a[1] + 10 * v[1] + 1000 * u[1] - 50) < 1e-10);
});

test('reported average acceleration errors agree with the closed-form period ratio', () => {
  for (const [n, expected] of [
    [10, '3.21'],
    [20, '0.82'],
    [40, '0.21'],
  ] as const) {
    const x = Math.PI / n;
    const percent = sampleResponse('newmark_avg', n).periodError!;
    assert.equal(percent.toFixed(2), expected);
    assert.ok(Math.abs(percent - 100 * (x / Math.atan(x) - 1)) < 1e-10);
  }
});
