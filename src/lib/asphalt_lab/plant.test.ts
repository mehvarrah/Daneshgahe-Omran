import test from 'node:test';
import assert from 'node:assert/strict';
import { batchBalance, plantCycle } from './plant';

test('batch mass closes with separate filler and cold-feed moisture on a dry basis', () => {
  const b = batchBalance(2000, 5, 3);
  assert.deepEqual(b, {
    binder: 100,
    minerals: 1900,
    filler: 76,
    dryFeed: 1824,
    water: 54.72,
    wetFeed: 1878.72,
  });
  for (const moisture of [0, 0.1, 3, 10]) {
    const m = batchBalance(2000, 5, moisture);
    assert.equal(m.dryFeed, b.dryFeed);
    assert.equal(m.binder, b.binder);
    assert.ok(Math.abs(m.wetFeed + m.filler + m.binder - m.water - 2000) < 1e-8);
  }
});

test('rejects invalid mass and percentages', () => {
  for (const bad of [
    [0, 5, 1],
    [1, -1, 1],
    [1, 100, 1],
    [1, 5, NaN],
    [1, 5, -1],
    [1, 5, 1, 101],
  ]) {
    assert.throws(() => batchBalance(bad[0], bad[1], bad[2], bad[3]), RangeError);
  }
});

test('charge, spray and discharge are sequential and do not overlap', () => {
  for (let i = 0; i < 1000; i++) {
    const { phase, ...gates } = plantCycle(i / 100);
    assert.ok(phase < 10 && Object.values(gates).every((x) => x >= 0 && x <= 1));
    assert.ok([gates.charging, gates.injecting, gates.discharge].filter((x) => x > 0).length <= 1);
    if (gates.discharge > 0) assert.equal(gates.coating, 1);
    if (gates.injecting > 0) assert.equal(gates.mixLevel, 1);
  }
  assert.equal(plantCycle(1).charging, 1);
  assert.equal(plantCycle(3).injecting, 1);
  assert.equal(plantCycle(8).discharge, 1);
  assert.deepEqual(plantCycle(0), plantCycle(10));
});
