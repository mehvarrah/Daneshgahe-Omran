import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advance, binders, complete, density, freshRun, marshall, mean, mixes, penetration,
  softening, stations, validRun,
} from './experiments';

test('SSD volume, air voids and aggregate voids agree with hand calculation', () => {
  const { Gmb, Va, VMA, VFA } = density(mixes[1]);
  assert.equal(Gmb, 2.4); // 1200 / (1203 - 703)
  assert.ok(Math.abs(Va - 4) < 1e-10);
  assert.ok(Math.abs(VMA - 13.96226415) < 1e-8);
  assert.ok(Math.abs(VFA - 71.35135135) < 1e-8);
  assert.deepEqual(density({ ...mixes[1], dry: 2400, ssd: 2406, submerged: 1406 }), { Gmb, Va, VMA, VFA });
  assert.equal(density({ ...mixes[1], Gmm: 2.4 }).Va, 0);
  assert.throws(() => density({ ...mixes[1], submerged: 1203 }), RangeError);
  assert.throws(() => density({ ...mixes[1], Gmm: 2.3 }), RangeError);
  for (const mix of mixes) assert.ok(density(mix).VFA < 100);
});

test('Marshall stability and flow are taken at the peak, before unloading', () => {
  assert.equal(marshall(1, 0).force, 0);
  assert.equal(marshall(1, 0.3).force, 9);
  assert.equal(marshall(1, 0.6).force, 12);
  assert.equal(marshall(1, 0.6).x, 3);
  mixes.forEach(({peak, flow}, i) => {
    assert.equal(marshall(i, flow / 5).force, peak);
    assert.ok(marshall(i, 1).force < peak);
  });
});

test('binder readings use tenths of a millimetre and separate ring endpoints', () => {
  assert.equal(mean(binders[1].dmm), 65);
  assert.equal(penetration(1, 1).mm, 6.5);
  assert.equal(penetration(1, 1).elapsed, 5);
  assert.equal(mean(binders[1].celsius), 49);
  const bath = softening(1, 43.5 / 44.5);
  assert.equal(bath.minutes, 8.7);
  assert.equal(bath.drops[0], 1);
  assert.ok(bath.drops[1] < 1);
  assert.deepEqual(softening(1, 1).drops, [1, 1]);
});

test('completed specimens survive comparisons, repeats and serialized resume', () => {
  for (const id of stations) {
    let run = freshRun();
    for (const option of [1, 0, 1, 2]) {
      run = { ...run, step: 0, option };
      for (let step = 0; step < 3; step++) {
        assert.ok(validRun(id, JSON.parse(JSON.stringify(run))));
        assert.ok(!complete(id, run));
        run = advance(id, run);
      }
      assert.ok(complete(id, run) && validRun(id, run));
      assert.equal(advance(id, run), run);
    }
    assert.deepEqual(run.trials, [1, 0, 2]);
    for (const invalid of [{ option: 3 }, { step: 4 }, { step: -1 }, { trials: [] }, { trials: [2, 2] }])
      assert.ok(!validRun(id, { ...run, ...invalid }));
  }
});
