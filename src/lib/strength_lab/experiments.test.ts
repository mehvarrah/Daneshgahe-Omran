import test from 'node:test';
import assert from 'node:assert/strict';
import {
  benches,
  checkpoints,
  controlAxis,
  defaults,
  instrument,
  sample,
  seek,
  stations,
  validSpecimen,
} from './experiments';
import { exportCsv, notebook, readings } from './notebook';

// Absolute 1e-8 for zeros, relative 1e-8 for rounded reference calculations.
function near(actual: number, expected: number) {
  assert.ok(Math.abs(actual - expected) <= 1e-8 * Math.max(1, Math.abs(expected)), actual + ' ≠ ' + expected);
}

test('all material and geometry limits yield finite channels and forward graph axes', () => {
  for (const id of stations) {
    const bench = benches[id];
    for (const [material] of bench.choices.entries()) {
      for (let mask = 0; mask < 2 ** bench.fields.length; mask++) {
        const dimensions = bench.fields.map((field, i) => field[mask & (1 << i) ? 4 : 3]);
        const s = { id, dimensions, material };
        assert.ok(validSpecimen(s));
        let prev = -1;
        for (const row of sample(s)) {
          assert.ok(row.every(Number.isFinite), id);
          assert.ok(row[0] >= prev - 1e-8, id);
          prev = row[0];
        }
      }
    }
  }
});
test('tension measures axial strain, force and fracture. Concrete peaks at 0.2 percent', () => {
  const read = instrument(defaults('tension'));
  const [strain, stress, force, dl] = read(0.1).values;
  near(stress, 117.5);
  near((stress / strain) * 100, 200000);
  near(force, 13.28893692);
  near(dl, 0.029375);
  near(read(1).values[1], 315);
  const concrete = instrument(defaults('compression'));
  near(concrete(4 / 7).values[2], 441.78646691);
  assert.ok(concrete(1).values[2] < concrete(4 / 7).values[2]);
});
test('solid shaft at 100 Nm and pin force sharing', () => {
  const torsion = instrument(defaults('torsion'));
  const [angle, , tau] = torsion(100 / torsion(1).values[1]).values;
  near(tau, 63.66197724);
  near(angle, 2.297964445);
  const pin = defaults('shear');
  const double = instrument(pin)(0.25).values;
  const single = instrument({ ...pin, dimensions: [12, 1] })(0.5).values;
  near(double[0], single[0]);
  near(double[1], single[1] / 2);
  near(double[3] * 2, double[0]);
});
test('600 mm simple beam with 30 × 20 section at 1 kN, and depth scaling', () => {
  const s = defaults('bending');
  const oneKN = (h: number) => {
    const read = instrument({ ...s, dimensions: [600, 30, h] });
    return read(1 / read(1).values[1]).values;
  };
  const [deflection, , stress, moment] = oneKN(20);
  near(deflection, 1.125);
  near(stress, 75);
  near(moment, 150);
  near(oneKN(40)[0], deflection / 8);
});
test('imperfection doubles at half Euler, coil energy equals triangular area', () => {
  const column = instrument(defaults('buckling'));
  near(column(0).values[1], 1);
  near(column(5 / 9).values[1], 2);
  near(column(1).values[2], 2.00920673);
  const spring = instrument(defaults('spring'));
  const [d, P, k, U] = spring(0.5).values;
  near(k, 12.11015005);
  near(U, (P * d) / 2000);
});
test('closed cylinder under 2 MPa, restrained bar heated by 50 K', () => {
  const vessel = instrument(defaults('pressure'));
  const [, hoop, long, dr] = vessel(2 / vessel(1).values[0]).values;
  near(hoop, 80);
  near(long, 40);
  near(dr, 0.0696);
  const heat = instrument(defaults('thermal'));
  const [, stress, free] = heat(50 / heat(1).values[0]).values;
  near(stress, 120);
  near(free, 0.24);
});
test('indentation satisfies cap geometry, pendulum energy balance and reference fatigue life', () => {
  const [d, P, hbw, h] = instrument(defaults('hardness'))(1).values;
  near(h * (10 - h), (d * d) / 4);
  near((102 * P) / (Math.PI * 10 * h), hbw);
  const [, K, U, beta] = instrument(defaults('impact'))(1).values;
  near(K, 0);
  near(U, 110);
  near(147.15 * (Math.cos((beta * Math.PI) / 180) - Math.cos((140 * Math.PI) / 180)), 110);
  const fatigue = instrument({ ...defaults('fatigue'), dimensions: [10, 160] });
  near(fatigue(1).values[0], 1e6);
  near(fatigue(0.25).values[1], 25);
});
test('bad geometry, invalid progress and malformed notebook data are rejected', () => {
  const bar = defaults('tension');
  for (const dimensions of [[0, 50], [NaN, 50], [12.5, 50], [12], [12, 50, 5]]) {
    assert.throws(() => instrument({ ...bar, dimensions }), RangeError);
  }
  assert.throws(() => instrument(bar)(-0.1), RangeError);
  const r = { ...bar, time: 1700000000000, progress: 0.47 };
  assert.deepEqual(notebook('broken'), []);
  assert.deepEqual(
    notebook(JSON.stringify([null, {}, r, { ...r, id: '__proto__' }, { ...r, progress: 2 }])),
    [r],
  );
  const last = exportCsv(r, true).split('\r\n').at(-1)!.split(',').slice(-4);
  last.forEach((value, i) => near(+value.replaceAll('"', ''), readings(r)[i]));
});

test('numerical control recovers requested test value and rejects invalid commands', () => {
  for (const id of stations) {
    const s = defaults(id),
      read = instrument(s),
      axis = controlAxis(id);
    for (const p of [0, 0.07, 0.2, 0.62, 0.9, 1]) {
      const target = read(p).values[axis];
      near(read(seek(s, target)!).values[axis], target);
    }
    for (const v of [-1, Number.NaN, Infinity, read(1).values[axis] * 1.1])
      assert.equal(seek(s, v), undefined);
  }
  assert.equal(seek(defaults('fatigue'), 2.1), undefined);
});

test('chart stops isolate peaks and both sides of the impact discontinuity', () => {
  for (const id of stations) {
    for (const [material] of benches[id].choices.entries()) {
      const s = { ...defaults(id), material };
      const read = instrument(s);
      const stops = checkpoints(s).map(([, p]) => read(p).values);
      assert.deepEqual(stops.at(-1), read(1).values);
      if (id === 'tension' && material === 0) near(stops[1][1], 400);
      if (id === 'impact') near(stops[0][1] - stops[1][1], stops[1][2]);
    }
  }
});

test('resampling an arbitrary slider stop includes the exact recorded endpoint', () => {
  const s = defaults('tension');
  const read = instrument(s);
  for (const p of [0.007, 0.099, 0.333, 0.637, 0.957]) {
    assert.deepEqual(sample(s, p).at(-1), read(p).values);
  }
});
