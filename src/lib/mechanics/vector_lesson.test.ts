import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cable, planar } from './vector_lesson';

const near = (x: number, y: number) => assert.ok(Math.abs(x - y) < 1e-8, x + ' ≠ ' + y);
const force = (magnitude: number, angle: number) => ({ magnitude, angle });

test('ST-102 planar addition agrees with the cosine rule across quadrants and wraparound', () => {
  for (const angle of [0, 30, 60, 120, 180, 230, 359]) {
    const m = planar([force(6, 350), force(8, angle)]);
    near(m.magnitude ** 2, 100 + 96 * Math.cos((angle - 350) * Math.PI / 180));
    assert.ok(m.included >= 0 && m.included <= 180);
  }
  const example = planar([force(60, 30), force(40, 120)]);
  near(example.magnitude, Math.sqrt(5200));
  near(example.angle!, 63.69006752598);
});

test('ST-102 zero resultant has no bearing and the equilibrant closes the polygon', () => {
  for (const angle of [0, 30, 90, 142]) {
    const opposite = planar([force(6, angle), force(6, angle + 180)]);
    assert.equal(opposite.magnitude, 0);
    assert.equal(opposite.angle, null);
  }
  const m = planar([force(6, 0), force(8, 90), force(12, 180)]);
  near(m.angle!, 126.86989764584);
  near(m.opposite[0], 6);
  near(m.opposite[1], -8);
  near(m.magnitude, 10);
});

test('ST-102 cable rejects coincident endpoints and resolves parallel and normal forces', () => {
  assert.equal(cable([0, 0, 0], 14, false), null);
  const a = cable([2, -3, 6], 14, false)!;
  const b = cable([2, -3, 6], 14, true)!;
  near(a.length, 7);
  near(Math.hypot(...a.unit), 1);
  near(a.scalar, -2.4);
  near(b.scalar, 2.4);
  near(a.perpendicular.reduce((sum, component, i) => sum + component * a.rail[i], 0), 0);
  [4, -6, 12].forEach((value, i) => {
    near(a.force[i], value);
    near(b.parallel[i], a.parallel[i]);
    near(a.parallel[i] + a.perpendicular[i], value);
  });
});
