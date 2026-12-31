import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coupleMoment, pointMoment, spatialMoment } from './moment_lesson';

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-8);

test('ST-103 Varignon, line of action and perpendicular foot agree in all quadrants', () => {
  for (const fx of [-12, 0, 12]) for (const fy of [-20, 0, 20]) {
    const m = pointMoment(3, 1.5, fx, fy);
    near(m.moment, m.horizontal + m.vertical);
    near(m.moment, pointMoment(3 + 2 * fx, 1.5 + 2 * fy, fx, fy).moment);
    if (!m.force) {
      assert.equal(m.distance, null);
      assert.equal(m.foot, null);
      continue;
    }
    const { x, y } = m.foot!;
    near(x * fx + y * fy, 0);
    near(Math.hypot(x, y) * m.force, Math.abs(m.moment));
    near(pointMoment(x, y, fx, fy).moment, m.moment);
  }
  assert.equal(pointMoment(3, 1.5, 12, -20).moment, -78);
  assert.equal(pointMoment(3, 2, 6, 4).distance, 0);
});

test('ST-103 a couple is independent of origin and transferred loads preserve moments', () => {
  for (const h of [-2, 0, .4, 1]) {
    const c = coupleMoment(-15, .8, h);
    near(c.top + c.bottom, 12);
    near(c.moment, 12);
    near(pointMoment(2 - h, 0, 0, -12).moment, pointMoment(-h, 0, 0, -12).moment - 24);
  }
});

test('ST-103 normalized axis projection keeps its sense and is invariant along the axis', () => {
  const m = spatialMoment([2, 1, 0], [0, 0, -6], [3, 4, 0]);
  assert.deepEqual(m.moment, [-6, 12, 0]);
  assert.equal(m.projection, 6);
  assert.equal(spatialMoment([-1, -3, 0], [0, 0, -6], [-6, -8, 0]).projection, -6);
  assert.equal(spatialMoment([2, 1, 0], [0, 0, -6], [0, 0, 0]).projection, null);
});
