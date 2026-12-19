import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cupBlows, cupProgress, directShear, failure, fitLine, flow, limits, strength, triaxial,
} from './advanced';
import { advance, freshRun, validRun } from './experiments';

function near(actual: number, expected: number, tol = 1e-8) {
  assert.ok(Math.abs(actual - expected) < tol, actual + ' vs ' + expected);
}

test('direct shear nominal stress and Mohr–Coulomb fit are independent of test order', () => {
  const peak = directShear(0, 0.5);
  near(peak.displacement, 3);
  near(peak.vertical, 180);
  near(peak.shear, 38.5);
  assert.ok(directShear(0, 1).shear < peak.shear);
  const a = strength('shear', [2, 0, 1]);
  near(a.cohesion, 8);
  near(Math.tan(a.phi * Math.PI / 180), 0.61);
  assert.throws(() => fitLine([[1, 0], [1, 3]]));
});

test('CD triaxial stresses satisfy the effective stress law and corrected volume balance', () => {
  const a = strength('triaxial', [1, 2, 0]);
  near(a.phi, 30);
  near(a.cohesion, 15 / Math.sqrt(3));
  for (const i of [0, 1, 2]) {
    const d = triaxial(i, 0.6);
    near(d.minor, d.cell - 100);
    near(d.major, failure('triaxial', i)[1]);
    near(d.area * 100 * (1 - d.strain) + 1000 * d.outflow, Math.PI * 25 ** 2 * 100);
    near(d.force * 1000 / d.area, d.major - d.minor);
    assert.ok(triaxial(i, 1).q < d.q);
  }
});

test('strength trials retain the chosen order and refuse duplicate or premature results', () => {
  for (const id of ['shear', 'triaxial'] as const) {
    let run = { ...freshRun(id), option: 2 };
    for (let i = 0; i < 5; i++) run = advance(id, run);
    assert.deepEqual(run, { step: 0, option: 0, trials: [2] });
    assert.ok(!validRun(id, { ...run, option: 2 }));
    assert.ok(!validRun(id, { ...run, step: 5 }));
    assert.ok(!validRun(id, { ...run, option: 3 }));
  }
});

test('cup counts individual blows and closes 12.7 mm on the last blow only', () => {
  cupBlows.forEach((n, i) => {
    for (let j = 0; j <= n; j++) {
      const cup = cupProgress(i + 2, j / n);
      assert.equal(cup.blows, j);
      near(cup.lift, 0);
      if (j === n) near(cup.closure, 12.7);
      else assert.ok(cup.closure < 12.7);
    }
  });
});

test('liquid limit is a semilog fit at 25 blows and plastic limit averages both threads', () => {
  for (const i of [0, 1]) {
    const a = limits(i);
    near(a.plastic, i ? 28 : 20);
    assert.ok(a.liquid > a.readings[0].w && a.liquid < a.readings[1].w);
    near(a.liquid, i ? 60.01790724 : 40.41074434);
    near(a.index, a.liquid - a.plastic);
  }
});

test('Darcy readings give the same conductivity at intermediate and final times', () => {
  assert.equal(flow(0, 0).k, null);
  assert.equal(flow(1, 0).k, null);
  near(flow(0, 1).volume, 180);
  near(flow(1, 1).head, 24);
  for (const t of [0.1, 0.5, 1]) {
    near(flow(0, t).k!, 0.03);
    near(flow(1, t).k!, 12 * Math.LN2 / (50 * 600));
    near(flow(1, t).volume, 48 - flow(1, t).head);
  }
});
