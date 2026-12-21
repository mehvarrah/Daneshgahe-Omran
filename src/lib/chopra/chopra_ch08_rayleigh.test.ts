import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SIM_PARAMS } from './chopra_sim_engine';
import {
  bridgeCrossing,
  createTowerStudio,
  fiveStoryFrame,
  initialTower,
  towerProperties,
  trialShapes,
  type TrialShape,
} from './chopra_ch08_rayleigh';

function near(actual: number, expected: number, tolerance = 1e-6) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} vs ${expected}`);
}

test('Table 8.5.1 – admissible shapes and independent numerical integration of the Rayleigh quotient', () => {
  const table = { cubic: 3.57, cosine: 3.66, quadratic: 4.47 };
  for (const shape of Object.keys(table) as TrialShape[]) {
    const { shape: psi, mass, stiffness, load } = trialShapes[shape];
    near(psi(0), 0);
    near(psi(1), 1);
    near(psi(1e-7) / 1e-7, 0);
    const h = 1 / 2000;
    let m = 0,
      k = 0,
      l = 0;
    for (let i = 0; i < 2000; i++) {
      const s = (i + 0.5) * h;
      const curvature = (4 * (psi(s + h / 2) - 2 * psi(s) + psi(s - h / 2))) / h ** 2;
      m += psi(s) ** 2 * h;
      l += psi(s) * h;
      k += curvature ** 2 * h;
    }
    near(m, mass);
    near(l, load);
    near(k, stiffness);
    const model = towerProperties({ ...initialTower, shape });
    near(model.coefficient, table[shape], 0.005);
    assert.ok(model.omega > model.exactOmega);
    assert.ok(model.effectiveMass < 120);
  }
});

test('Example 8.2 cosine shape with SI exercise data – modal quantities and scaling', () => {
  const a = towerProperties(initialTower);
  near(a.mass, 27.21125, 1e-5);
  near(a.stiffness, 2029.36, 0.005);
  near(a.gamma, 1.602, 0.0005);
  near(a.effectiveMass, 69.88, 0.005);
  near(a.exactOmega, 8.287, 0.0005);
  near(a.period, 0.72757, 0.00001);
  near(a.errorPct, 4.2, 0.05);
  const b = towerProperties({ ...initialTower, height: 60 });
  near(b.period, 4 * a.period);
  near(b.effectiveMass, 2 * a.effectiveMass);
  near(b.gamma, a.gamma);
  for (const height of [0, -1, NaN, Infinity])
    assert.throws(() => towerProperties({ ...initialTower, height }), RangeError);
});

test('§8.3 – El Centro peak is shared by animation and both charts, Vb = M* A, response scales with PGA', () => {
  const studio = createTowerStudio(initialTower);
  const params = { ...DEFAULT_SIM_PARAMS, zeta: 0.05, pga: 0.31882 };
  const { motion, metrics, charts } = studio(params);
  const values = Object.fromEntries(metrics.map((m) => [m.id, Number(m.value)]));
  const history = charts[0].series[0].points;
  const peak = history.reduce((a, b) => (Math.abs(a.y) > Math.abs(b.y) ? a : b));
  const profile = charts[1].series[0].points;
  assert.equal(motion.duration, 31.18);
  near(Math.abs(peak.y), 98.8, 0.05);
  near(peak.y, motion.mmAt(peak.x));
  near(profile[50].y, Math.abs(peak.y) * (1 - Math.SQRT1_2));
  near(profile[100].y, Math.abs(peak.y));
  near(motion.shapeAt!(0.5), 1 - Math.SQRT1_2);
  near(values.peak, Math.abs(peak.y), 0.05);
  const { effectiveMass, omega, gamma } = towerProperties(initialTower);
  near(values.shear, (effectiveMass * omega ** 2 * Math.abs(peak.y)) / 1000 / gamma, 0.05);
  near(values.shear, 321.3, 0.05);
  near(studio({ ...params, pga: params.pga * 2 }).motion.mmAt(peak.x), 2 * peak.y);
});

test('Examples 8.6–8.9 – equal-story shear frame and the static lateral load improvement', () => {
  const a = fiveStoryFrame(false);
  near(a.mass, 11 / 5);
  near(a.stiffness, 1 / 5);
  near(a.load, 3);
  near(a.gamma * 8.28, 11.29, 0.005);
  near(a.coefficient, 1 / Math.sqrt(11));
  near(a.errorPct, 5.93, 0.005);
  const b = fiveStoryFrame(true);
  assert.deepEqual(
    b.psi,
    [5, 9, 12, 14, 15].map((x) => x / 15)
  );
  near(b.coefficient, Math.sqrt(55 / 671));
  near(b.errorPct, 0.59, 0.005);
});

test('Example 8.4 – moving force over 200 ft, exact static normalization and free response after exit', () => {
  const b = bridgeCrossing(55);
  near(b.transit, 2.47933884);
  near(b.period, 0.7412219);
  near(b.peakTime, 1.289665);
  near(b.impact, 1.15641854);
  for (const mph of [20, 35, 55, 72, 90]) {
    const { transit, period, omega, response, duration, impact } = bridgeCrossing(mph);
    const r = Math.PI / (transit * omega);
    const forced = (t: number) =>
      ((96 / Math.PI ** 4) * (Math.sin(r * omega * t) - r * Math.sin(omega * t))) / (1 - r * r);
    let largest = 0;
    for (let i = 0; i <= 20000; i++) {
      const t = (duration * i) / 20000;
      const u = forced(t) + (t > transit ? forced(t - transit) : 0);
      largest = Math.max(largest, Math.abs(u));
      if (i % 200 === 0) near(response(t), u);
    }
    near(impact, largest);
    near(response(transit - 1e-8), response(transit + 1e-8));
    near(response(transit + period), response(transit));
  }
  assert.throws(() => bridgeCrossing(0), RangeError);
});
