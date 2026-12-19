import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBeamEquilibrium,
  computeCompositeTCentroid,
  computeFbdIntro,
  computeHollowBoxInertia,
  computeInclineFriction,
  computeRetainingWallStability,
  computeTrussForces,
  computeTwoForceFrame,
  computeVarignonMoment,
  computeVectorResultant2D,
  computeVirtualWorkEquilibrium,
  oscillateRange,
} from './statics_diagram_math';

test('computeFbdIntro satisfies vertical and rotational equilibrium', () => {
  const sym = computeFbdIntro(60, 0.5);
  assert.equal(sym.T1_kN, 30);
  assert.equal(sym.T2_kN, 30);
  assert.ok(Math.abs(sym.sumFy_kN) < 1e-9);

  const asym = computeFbdIntro(100, 0.75);
  assert.equal(asym.T1_kN, 25);
  assert.equal(asym.T2_kN, 75);
  assert.ok(Math.abs(asym.sumFy_kN) < 1e-9);
});

test('computeVectorResultant2D matches orthogonal 3-4-5 vector sum', () => {
  const r = computeVectorResultant2D(30, 0, 40, 90);
  assert.ok(Math.abs(r.R_kN - 50) < 1e-9);
  assert.ok(Math.abs(r.theta_deg - 53.13010235) < 1e-4);
});

test('computeVarignonMoment computes M_O = x*Fy - y*Fx and perpendicular lever arm', () => {
  const res = computeVarignonMoment(3, 1.5, 20, -35);
  // 3*(-35) - 1.5*(20) = -105 - 30 = -135 kN·m
  assert.equal(res.M_O_kNm, -135);
  assert.ok(Math.abs(res.leverArm_m - 135 / Math.hypot(20, -35)) < 1e-9);
});

test('computeBeamEquilibrium satisfies ΣFy = 0 and ΣM_A = 0', () => {
  const res = computeBeamEquilibrium(6, 2, 40, 10);
  // Total = 40 + 60 = 100; By = (40*2 + 60*3)/6 = 260/6 = 43.3333; Ay = 56.6667
  assert.ok(Math.abs(res.Ay_kN + res.By_kN - 100) < 1e-9);
  assert.ok(Math.abs(res.By_kN - 260 / 6) < 1e-9);
  assert.ok(Math.abs(res.momentAboutA_kNm) < 1e-9);
});

test('computeTrussForces solves symmetric 3-4-5 triangular truss with zero-force member CD', () => {
  const res = computeTrussForces(24, 8, 3);
  // halfSpan = 4, height = 3 => sin = 3/5 = 0.6, tan = 3/4 = 0.75
  assert.equal(res.Ay_kN, 12);
  assert.equal(res.By_kN, 12);
  assert.ok(Math.abs(res.F_AC_kN - -20) < 1e-9);
  assert.ok(Math.abs(res.F_AD_kN - 16) < 1e-9);
  assert.equal(res.F_CD_kN, 0);
});

test('computeTwoForceFrame satisfies equilibrium on beam AB supported by two-force strut BC', () => {
  const res = computeTwoForceFrame(30, 0.5, 4, 3);
  // sin(theta) = 3/5, cos(theta) = 4/5, a = 2m
  // F_BC * (3/5) * 4 = 30 * 2 => F_BC = 25 kN
  assert.ok(Math.abs(res.F_BC_comp_kN - 25) < 1e-9);
  assert.ok(Math.abs(res.Ax_kN - -20) < 1e-9);
  assert.ok(Math.abs(res.Ay_kN - 15) < 1e-9);
  assert.ok(Math.abs(res.A_mag_kN - 25) < 1e-9);
});

test('computeCompositeTCentroid and computeHollowBoxInertia match analytical section geometry', () => {
  const cen = computeCompositeTCentroid(120);
  // A1 = 2000 @ 50, A2 = 2400 @ 110 => yBar = (100000 + 264000) / 4400 = 82.72727...
  assert.ok(Math.abs(cen.yBar_mm - 364000 / 4400) < 1e-9);

  const box = computeHollowBoxInertia(200);
  const expectedI = (100 * 200 ** 3 - 60 * 140 ** 3) / 12;
  assert.ok(Math.abs(box.Ix_mm4 - expectedI) < 1e-6);
  assert.ok(box.rx_mm > 50 && box.rx_mm < 100);
});

test('computeVirtualWorkEquilibrium, retaining wall stability, and friction threshold match physics', () => {
  const vw = computeVirtualWorkEquilibrium(45, 20);
  assert.ok(Math.abs(vw.P_kN - 10) < 1e-9);

  const narrowWall = computeRetainingWallStability(1.5);
  const wideWall = computeRetainingWallStability(2.8);
  assert.equal(narrowWall.safe, false);
  assert.equal(wideWall.safe, true);

  const staticCase = computeInclineFriction(20, 0.5); // phi_s = 26.565 deg
  const slipCase = computeInclineFriction(30, 0.5);
  assert.equal(staticCase.willSlip, false);
  assert.equal(slipCase.willSlip, true);
});

test('oscillateRange stays strictly within [min, max]', () => {
  for (let t = 0; t <= 10; t += 0.37) {
    const val = oscillateRange(t, 10, 50, 4);
    assert.ok(val >= 10 - 1e-9 && val <= 50 + 1e-9);
  }
});
