import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SIM_PARAMS } from './chopra_sim_engine';
import { elCentroNS, EL_CENTRO_DT } from './chopra_el_centro_record';
import { dt, endTime, acceleration } from './chopra_el_centro_input';
import { solveBilinearSdof, GRAVITY } from './chopra_dynamics_engine';
import { designFrame, yieldResponse, inelasticStudio } from './chopra_ch07_response';

const model = { ...DEFAULT_SIM_PARAMS, Tn: 0.5, zeta: 0.05, alpha: 0, Ry: 4 };
function near(value: number, expected: number, tolerance: number) {
  assert.ok(Math.abs(value - expected) < tolerance, `${value} vs ${expected}`);
}

test('Appendix 6 has 1559 table values plus zero at rest and covers 31.18 s', () => {
  assert.equal(elCentroNS.length, 1560);
  assert.equal(endTime, 31.18);
  assert.deepEqual(elCentroNS.slice(0, 3), [0, 0.0063, 0.00364]);
  assert.deepEqual(elCentroNS.slice(-2), [-0.00006, 0]);
  assert.equal(acceleration.length, 15591);
  near(acceleration[1020], -0.31882 * GRAVITY, 1e-10);
});

test('Chopra 4e Fig. 7.4.3 and §7.5.2 – 0.5 s, 5% El Centro peaks over the full record', () => {
  // Reference values are rounded by the author. The integration time steps differ.
  for (const [Ry, inches, mu] of [
    [1, 2.25, 1],
    [2, 1.62, 1.44],
    [4, 1.75, 3.11],
    [8, 2.07, 7.36],
  ]) {
    const r = yieldResponse({ ...model, Ry });
    near(r.peakU / 0.0254, inches, 0.006);
    near(r.mu, mu, 0.01);
    near((Ry * r.fy) / GRAVITY, 0.919, 0.0005);
    near(r.ratio, r.mu / Ry, 1e-10);
    near(Math.max(...r.fs.map(Math.abs)), r.fy, 1e-9);
    if (Ry === 1) {
      assert.equal(r.firstYield, -1);
      assert.equal(r.firstRelease, -1);
      assert.equal(r.eHyst.at(-1), 0);
    } else {
      assert.ok(r.firstRelease > r.firstYield && r.firstYield > 0);
      assert.ok(!r.yielding(r.firstRelease));
      const i = r.firstRelease;
      const weight = r.releaseTime! / dt - i + 1;
      assert.ok(weight >= 0 && weight <= 1);
      near((1 - weight) * r.fs[i - 1] + weight * r.fs[i], 0, 1e-10);
      near((1 - weight) * r.u[i - 1] + weight * r.u[i], r.offset(i), 1e-10);
      assert.ok(Math.abs(r.offset(r.firstRelease)) > 1e-4);
    }
  }
});

test('undamped elastic peak agrees with the exact solution on each linear acceleration ramp', () => {
  // For a linear ag over one sample interval y = u + ag / omega² is a free oscillator.
  // Propagate from the original table independently of Newmark and of the interpolation helper.
  const omega = (2 * Math.PI) / model.Tn;
  const k = omega ** 2;
  let u = 0,
    v = 0,
    peak = 0,
    peakTime = 0;
  for (let i = 1; i < elCentroNS.length; i++) {
    const a = elCentroNS[i - 1] * GRAVITY;
    const slope = (elCentroNS[i] * GRAVITY - a) / EL_CENTRO_DT;
    const y = u + a / k;
    const vy = v + slope / k;
    for (let j = 1; j <= 10; j++) {
      const t = (EL_CENTRO_DT * j) / 10;
      const c = Math.cos(omega * t);
      const s = Math.sin(omega * t);
      u = y * c + (vy * s) / omega - (a + slope * t) / k;
      v = vy * c - omega * y * s - slope / k;
      if (Math.abs(u) > peak) {
        peak = Math.abs(u);
        peakTime = (i - 1) * EL_CENTRO_DT + t;
      }
    }
  }
  const r = yieldResponse({ ...model, Ry: 1, zeta: 0 });
  near(peakTime, 11.528, 0.001);
  near(r.peakU, peak, 0.00006);
  // Fig. 7.4.1 reports 3.34 in. Preserve the independently verified result for Table A6.1.
  assert.equal((r.peakU / 0.0254).toFixed(2), '3.23');
});

test('half time step gives a consistent ductility demand', () => {
  const r = yieldResponse(model);
  const ag = acceleration.flatMap((x, i, a) => (i === 0 ? [x] : [(x + a[i - 1]) / 2, x]));
  const refined = solveBilinearSdof(model.Tn, model.zeta, r.fy, 0, ag, dt / 2);
  near(refined.peakU / r.uy, r.mu, 0.002);
});

test('plastic work, recoverable energy and input work balance under hardening and perfect plasticity', () => {
  const k = ((2 * Math.PI) / model.Tn) ** 2;
  const fy = yieldResponse(model).fy;
  for (const alpha of [0, 0.05, 0.2]) {
    const r = solveBilinearSdof(model.Tn, model.zeta, fy, alpha, acceleration, dt);
    let work = 0,
      previous = 0;
    for (let i = 1; i < r.u.length; i++) {
      const plastic = r.u[i] - r.fs[i] / k;
      work += fy * Math.abs(plastic - previous);
      previous = plastic;
      const backStress = (k * alpha * plastic) / (1 - alpha);
      assert.ok(Math.abs(r.fs[i] - backStress) <= fy + 1e-8);
      assert.ok(r.eHyst[i] >= r.eHyst[i - 1]);
      near(r.eStrain[i], r.fs[i] ** 2 / (2 * k) + (backStress * plastic) / 2, 1e-9);
      near(r.eIn[i], r.eKin[i] + r.eDamp[i] + r.eStrain[i] + r.eHyst[i], 0.0002);
    }
    near(r.eHyst.at(-1)!, work, 0.0002);
    if (alpha > 0) assert.ok(Math.max(...r.fs.map(Math.abs)) > fy);
  }
});

test('the frame, hysteresis curve and timeline display the same solution', () => {
  const r = yieldResponse(model);
  const { motion, charts } = inelasticStudio(model);
  near(motion.mmAt(dt * r.peak), 1000 * r.u[r.peak], 1e-8);
  assert.equal(motion.mmAt(endTime), 0);
  assert.ok(motion.isYielding?.(dt * (r.firstYield - 0.5)));
  assert.equal(motion.isYielding?.(dt * r.firstRelease), false);
  assert.ok(
    charts[1].series[0].points.some((pt) => pt.x === 1000 * r.u[r.peak] && pt.y === r.fs[r.peak] / GRAVITY)
  );
  assert.throws(() => yieldResponse({ ...model, alpha: 1 }), RangeError);
});

test('Chopra 4e Examples 7.1 and 7.2 – forward design and inverse assessment', () => {
  for (const [mu, strength, inches] of [
    [1, 1.355, 0.828],
    [4, 0.512, 1.252],
    [8, 0.35, 1.71],
  ]) {
    const r = designFrame({ mu });
    near(r.fyOverW, strength, 0.0005);
    near(r.umIn, inches, 0.0005);
  }
  const existing = designFrame({ fyOverW: 0.512 });
  near(existing.mu, 4, 0.003);
  near(existing.umIn, 1.252, 0.0005);
});
