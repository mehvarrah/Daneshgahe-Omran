import assert from 'node:assert/strict';
import test from 'node:test';
import { openingResponse } from './chopra_opening_experiments';

test('quadrupling stiffness halves the natural period without changing the release displacement', () => {
  const soft = openingResponse(1, 0);
  const stiff = openingResponse(1, 2);
  assert.equal(soft.metric, 2 * stiff.metric);
  assert.equal(stiff.points[0].mm, 10);
});

test('viscous damping reduces displacement after three nominal cycles', () => {
  const [free, light, heavy] = ([0, 1, 2] as const).map((i) => openingResponse(2, i).metric);
  assert.equal(free, 10);
  assert.ok(free > light && light > heavy && heavy > 0);
});

test('at equal frequencies 5% damping gives tenfold steady-state displacement with a quarter-cycle lag', () => {
  const { points, metric } = openingResponse(3, 1);
  assert.equal(metric, 10);
  assert.equal(points[0].mm, -10);
  assert.ok(Math.abs(points[15].mm) < 1e-10);
});

test('an undamped one-period pulse leaves no vibration despite motion during loading', () => {
  const { points, metric } = openingResponse(4, 2);
  assert.equal(points[30].mm, 10);
  assert.ok(metric < 1e-10);
  assert.ok(points.slice(60).every((p) => Math.abs(p.mm) < 1e-10));
  assert.equal(openingResponse(4, 1).metric, 10);
});
