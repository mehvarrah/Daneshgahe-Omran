import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advance, compactionPeak, complete, degreeOfConsolidation, duration, elapsedMinutes, freshRun,
  gradation, grainDrop, hammer, loadReading, maxStep, minutes, moistureLevels, nextStroke, oedometer, oven, strokeDuration,
  proctor, sampleMass, stations, validRun,
} from './experiments';

test('Sieve specimens conserve dry mass and separate the pan from retained No. 200 mass', () => {
  for (const sample of [0, 1]) {
    const rows = gradation(sample);
    assert.equal(rows.reduce((a, r) => a + r.mass, 0), sampleMass);
    assert.equal(rows.reduce((a, r) => a + r.retained, 0), 100);
    assert.equal(rows[3].passing, sample === 0 ? 5 : 19);
    assert.equal(rows[3].passing, rows[4].retained);
    assert.equal(rows[4].passing, 0);
    rows.slice(1).forEach((r, i) => assert.equal(r.passing, rows[i].passing - r.retained));
  }
});

test('Standard Proctor uses wet soil alone, then divides by 1 + fractional moisture', () => {
  const peak = compactionPeak([4, 3, 0, 1, 2]);
  assert.equal(peak.w, 12);
  assert.equal(peak.dry.toFixed(3), '1.840');
  assert.equal(proctor(0).wet, (5741 - 4130) / 944);
  assert.equal(peak.dry, peak.wet / 1.12);
  assert.equal(compactionPeak([1, 4]).w, 9);
});

test('Each compacted layer receives 25 individual impacts within the stroke limits', () => {
  let prev = 0;
  for (let frame = 0; frame <= 1000; frame++) {
    const h = hammer(frame / 1000);
    assert.ok(h.height >= 0 && h.height <= 1);
    assert.ok(h.blows === prev || (h.blows === prev + 1 && h.height < 0.01));
    prev = h.blows;
  }
  assert.equal(prev, 25);
});

test('Terzaghi time factors match U50 and U90 and drainage length sets time scale', () => {
  assert.equal(degreeOfConsolidation(0), 0);
  assert.ok(Math.abs(degreeOfConsolidation(0.197) - 0.5) < 0.001);
  assert.ok(Math.abs(degreeOfConsolidation(0.848) - 0.9) < 0.001);
  assert.equal(oedometer(1, 24, true).settlement, oedometer(1, 6, false).settlement);
  assert.ok(oedometer(1, 25, true).settlement < oedometer(1, 25, false).settlement);
});

test('Each 24-hour load stage starts from the preceding reading, even with one drainage face', () => {
  for (const option of [0, 1]) {
    for (let step = 2; step < maxStep('oedometer'); step++) {
      const r = { option, step, trials: [] };
      const a = loadReading(r, 0), b = loadReading(r, 0.1), c = loadReading(r, 1);
      assert.equal(a.settlement, b.settlement);
      assert.equal(b.pressure, 2 * a.pressure);
      assert.ok(c.settlement > b.settlement);
      assert.ok(c.e < b.e);
      assert.equal(c.time, 1440);
      assert.deepEqual(c, loadReading(advance('oedometer', r), 0));
    }
  }
  minutes.forEach((time, i) => assert.equal(elapsedMinutes(i / (minutes.length - 1)), time));
});

test('Oven results exclude the tin from solids mass', () => {
  assert.equal(oven(0).w, 20);
  assert.equal(oven(1).solids, 135);
  assert.equal(oven(1).w.toFixed(1), '16.0');
});

test('All complete sequences persist only valid states and stop on the last specimen', () => {
  for (const id of stations) {
    let r = freshRun(id);
    const count = maxStep(id) * (id === 'proctor' ? moistureLevels.length : 1);
    for (let i = 0; i < count; i++) {
      assert.ok(validRun(id, JSON.parse(JSON.stringify(r))));
      assert.ok(!complete(id, r));
      assert.ok(duration(id, r.step) > 0);
      r = advance(id, r);
    }
    assert.ok(validRun(id, r));
    assert.ok(complete(id, r));
    assert.equal(advance(id, r), r);
    if (id === 'proctor') assert.deepEqual(r.trials, [2, 0, 1, 3, 4]);
  }
});

test('Corrupt persisted entries and repeated compaction trials are rejected', () => {
  assert.ok(!validRun('sieve', { step: 9, option: 1, trials: [] }));
  assert.ok(!validRun('oven', { step: 3, option: 2, trials: [] }));
  assert.ok(!validRun('proctor', { step: 0, option: 1, trials: [2, 2] }));
  assert.ok(!validRun('proctor', { step: 2, option: 1, trials: [1] }));
  assert.ok(!validRun('proctor', { step: 5, option: 2, trials: [] }));
});

test('The same 3 mm grain falls to the receiving plate below No. 4 and rests on the wires of No. 10', () => {
  const fine = grainDrop(3, 4.75, 2), coarse = grainDrop(3, 2, 2);
  assert.ok(fine.passes && !coarse.passes);
  assert.equal(fine.y - fine.radius, -2);
  assert.ok(coarse.y > 0);
  assert.ok(Math.abs(Math.hypot(coarse.y, 0.58) - (coarse.radius + 0.08)) < 1e-10);
  assert.ok(grainDrop(3, 4.75, 0).y > fine.y);
});

test('Manual compaction advances exactly one stroke per press and withdraws after the 25th', () => {
  let progress = 0;
  for (let i = 1; i <= 25; i++) {
    assert.ok(strokeDuration(progress) > 500);
    progress = nextStroke(progress);
    assert.equal(hammer(progress).blows, i);
    assert.ok(hammer(progress).height < 1e-10);
  }
  assert.equal(progress, 1);
});
