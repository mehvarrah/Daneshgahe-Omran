import { createRecordStudio } from './chopra_ch06_studio';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  endTime,
  corners,
  periods,
  recordSpectrum,
  spectrumPoint,
  tankResponse,
} from './chopra_ch06_spectrum';
import { elCentroAgAt } from './chopra_ch01_lab_engine';
import { GRAVITY } from './chopra_dynamics_engine';

test('the 0.5 s response peak agrees with independent Duhamel quadrature', () => {
  const z = 0.05;
  const point = spectrumPoint(0.5, z, true);
  const omega = 4 * Math.PI;
  const damped = omega * Math.sqrt(1 - z * z);
  const step = 0.0005;
  let u = 0;
  const n = Math.round(point.peakTime / step);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) * step;
    const lag = point.peakTime - t;
    u -= (GRAVITY * elCentroAgAt(t) * Math.exp(-z * omega * lag) * Math.sin(damped * lag) * step) / damped;
  }
  assert.ok(Math.abs(u * 1000 - point.peakMm) < 0.04);
  assert.equal(point.displacementMm.toFixed(1), '57.1');
  assert.equal(point.pseudoG.toFixed(3), '0.919');
  assert.equal(point.history.at(-1)?.x, endTime);
  assert.equal(endTime, 11);
  assert.equal(point.history.find((s) => s.x === point.peakTime)?.y, point.peakMm);
});

test('each spectral ordinate represents a separate oscillator with the same damping', () => {
  const results = recordSpectrum(0.05);
  assert.equal(results.length, 59);
  assert.deepEqual(
    results.map((p) => p.period),
    periods
  );
  for (const p of results) {
    const omega = (2 * Math.PI) / p.period;
    assert.equal(p.displacementMm, Math.abs(p.peakMm));
    assert.ok(Math.abs(p.pseudoVelocity * omega - p.pseudoG * GRAVITY) < 1e-10);
    assert.ok(p.peakTime > 0 && p.peakTime <= endTime);
  }
  const one = results[periods.indexOf(1)];
  assert.equal(one.displacementMm.toFixed(1), '113.1');
  assert.equal(one.pseudoG.toFixed(3), '0.455');
});

test('absolute and pseudo acceleration coincide without damping and can differ with damping', () => {
  const undamped = spectrumPoint(0.5, 0);
  assert.ok(Math.abs(undamped.absoluteG - undamped.pseudoG) < 1e-8);
  const damped = spectrumPoint(0.5, 0.1);
  assert.equal(damped.pseudoG.toFixed(3), '0.702');
  assert.equal(damped.absoluteG.toFixed(3), '0.719');
  assert.throws(() => spectrumPoint(0, 0.05), RangeError);
  assert.throws(() => spectrumPoint(1, NaN), RangeError);
});

test('the three design bands and tank example satisfy the elastic force balance', () => {
  assert.equal(corners.tc.toFixed(3), '0.598');
  assert.equal(corners.td.toFixed(2), '3.97');
  assert.equal(tankResponse(0.4).band, 'acceleration');
  const p = tankResponse(0.8);
  assert.equal(p.band, 'velocity');
  assert.equal(p.shearKN.toFixed(1), '933.1');
  assert.equal(p.momentKNm.toFixed(0), '11197');
  assert.ok(Math.abs(p.shearKN - (150 * p.omega ** 2 * p.displacementMm) / 1000) < 1e-10);
  assert.equal(p.displacementMm.toFixed(1), '100.8');
  assert.ok(Math.abs(p.shearKN / tankResponse(2).shearKN - 2.5) < 1e-10);
  assert.equal(tankResponse(5).band, 'displacement');
  assert.equal(tankResponse(5).displacementMm.toFixed(1), '500.4');
});

test('both frame views follow the chart, including the sign and amplitude of the scaled El Centro motion', () => {
  const simulate = createRecordStudio();
  const base = { Tn: 0.5, zeta: 0.05, pga: 0.31882 };
  const { motion, metrics, charts } = simulate(base);
  assert.equal(metrics[0].value, '57.1');
  assert.equal(motion.mmAt(0), 0);
  assert.equal(motion.mmAt(2.334).toFixed(1), '-57.1');
  assert.equal(motion.mmAt(11), 0);
  const doubled = simulate({ ...base, pga: 0.63764 });
  assert.equal(doubled.motion.mmAt(2.334), 2 * motion.mmAt(2.334));
  assert.equal(doubled.charts[1].series[0].points[8].y, 2 * charts[1].series[0].points[8].y);
  const damped = simulate({ ...base, zeta: 0.1 });
  assert.equal(damped.metrics[2].value, '0.702');
  assert.equal(damped.charts[1].series[0].points[8].y.toFixed(3), '0.702');
});
