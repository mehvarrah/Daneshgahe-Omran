import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calcStaticsLab,
  solve3DMomentAndAxis,
  solveBeltFriction,
  solveCompositeSectionCentroidInertia,
  solveTrussDeterminacy,
  solveVirtualWorkMechanism,
} from './statics_calculator';

test('solve3DMomentAndAxis computes exact cross product r × F and axis projection', () => {
  // r = (2, 3, 1) m, F = (10, -20, 30) kN
  // r × F = (3*30 - 1*(-20), 1*10 - 2*30, 2*(-20) - 3*10) = (110, -50, -70)
  const res = solve3DMomentAndAxis(
    { x: 2, y: 3, z: 1 },
    { x: 10, y: -20, z: 30 },
    { x: 3, y: 4, z: 0 }
  );
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.equal(res.momentVec.x, 110);
  assert.equal(res.momentVec.y, -50);
  assert.equal(res.momentVec.z, -70);
  // u = (0.6, 0.8, 0) => M_a = 0.6*110 + 0.8*(-50) = 66 - 40 = 26 kN·m
  assert.ok(Math.abs(res.axisProjection - 26) < 1e-9);
});

test('solve3DMomentAndAxis rejects zero axis vector and non-finite inputs', () => {
  const zeroAxis = solve3DMomentAndAxis({ x: 1, y: 0, z: 0 }, { x: 0, y: 5, z: 0 }, { x: 0, y: 0, z: 0 });
  assert.equal(zeroAxis.ok, false);
  const badNum = solve3DMomentAndAxis({ x: Number.NaN, y: 0, z: 0 }, { x: 1, y: 2, z: 3 });
  assert.equal(badNum.ok, false);
});

test('solveCompositeSectionCentroidInertia matches exact T-section and hollow rectangle formulas', () => {
  // Symmetric T-section: web 20×100 (cx=0, cy=50), flange 120×20 (cx=0, cy=110)
  // A_web = 2000, A_flange = 2400 => A = 4400 mm^2
  // yBar = (2000*50 + 2400*110)/4400 = (100000 + 264000)/4400 = 82.7272727... mm
  const tSec = solveCompositeSectionCentroidInertia([
    { width: 20, height: 100, cx: 0, cy: 50 },
    { width: 120, height: 20, cx: 0, cy: 110 },
  ]);
  assert.equal(tSec.ok, true);
  if (!tSec.ok) return;
  assert.equal(tSec.totalArea, 4400);
  assert.ok(Math.abs(tSec.xBar) < 1e-9);
  assert.ok(Math.abs(tSec.yBar - 364000 / 4400) < 1e-6);

  const dWeb = 50 - tSec.yBar;
  const dFlg = 110 - tSec.yBar;
  const expectedIx =
    (20 * Math.pow(100, 3)) / 12 +
    2000 * dWeb * dWeb +
    (120 * Math.pow(20, 3)) / 12 +
    2400 * dFlg * dFlg;
  assert.ok(Math.abs(tSec.Ix - expectedIx) < 1e-4);
  assert.ok(Math.abs(tSec.rx - Math.sqrt(expectedIx / 4400)) < 1e-6);

  // Hollow box: outer 100×200, inner hole 60×140 centered at (0,0)
  const hollow = solveCompositeSectionCentroidInertia([
    { width: 100, height: 200, cx: 0, cy: 0 },
    { width: 60, height: 140, cx: 0, cy: 0, isHole: true },
  ]);
  assert.equal(hollow.ok, true);
  if (!hollow.ok) return;
  assert.equal(hollow.totalArea, 100 * 200 - 60 * 140);
  const expectedHollowIx = (100 * Math.pow(200, 3) - 60 * Math.pow(140, 3)) / 12;
  assert.ok(Math.abs(hollow.Ix - expectedHollowIx) < 1e-4);
});

test('solveTrussDeterminacy classifies determinate, indeterminate, and unstable trusses', () => {
  const det = solveTrussDeterminacy(9, 3, 6); // 9 + 3 = 12 = 2*6
  assert.equal(det.ok, true);
  if (det.ok) assert.equal(det.classification, 'determinate');

  const indet = solveTrussDeterminacy(11, 3, 6); // 11 + 3 - 12 = +2
  assert.equal(indet.ok, true);
  if (indet.ok) {
    assert.equal(indet.classification, 'indeterminate');
    assert.equal(indet.degree, 2);
  }

  const unstable = solveTrussDeterminacy(8, 3, 6); // 8 + 3 - 12 = -1
  assert.equal(unstable.ok, true);
  if (unstable.ok) assert.equal(unstable.classification, 'unstable');
});

test('solveBeltFriction and solveVirtualWorkMechanism match textbook analytical formulas', () => {
  // Flat belt wrapped 180 deg (pi rad) with mu_s = 0.30, T1 = 10 kN => T2 = 10 * exp(0.3*pi) ≈ 25.663 kN
  const belt = solveBeltFriction(10, 0.3, 180);
  assert.equal(belt.ok, true);
  if (belt.ok) {
    assert.ok(Math.abs(belt.T2Max - 10 * Math.exp(0.3 * Math.PI)) < 1e-6);
  }

  // Uniform rod W = 20 kN at theta = 45 deg => P = (20/2) * cot(45°) = 10 kN
  const vw = solveVirtualWorkMechanism(20, 45, 50, 4); // d2V = 50 - 20*2 = +10 > 0 => stable
  assert.equal(vw.ok, true);
  if (vw.ok) {
    assert.ok(Math.abs(vw.requiredHorizontalForce_kN - 10) < 1e-9);
    assert.equal(vw.stability, 'stable');
  }
});

test('calcStaticsLab supports all 5 Phase 6 modes with exact outputs, LaTeX steps, and bilingual warnings', () => {
  const m3 = calcStaticsLab('moment_3d', {
    rx_m: 2,
    ry_m: 3,
    rz_m: 1,
    Fx3_kN: 10,
    Fy3_kN: -20,
    Fz3_kN: 30,
    ax_u: 3,
    ay_u: 4,
    az_u: 0,
  });
  assert.equal(m3.ok, true);
  assert.equal(m3.results.find((r) => r.id === 'Mx')?.value, 110);
  assert.ok(Math.abs((m3.results.find((r) => r.id === 'Ma')?.value ?? 0) - 26) < 1e-6);
  assert.ok(m3.steps.length >= 2);
  assert.ok(m3.warningsFa.length >= 1 && m3.warningsEn.length >= 1);

  const ci = calcStaticsLab('composite_inertia', {
    webW_mm: 20,
    webH_mm: 100,
    flangeW_mm: 120,
    flangeT_mm: 20,
  });
  assert.equal(ci.ok, true);
  assert.ok(Math.abs((ci.results.find((r) => r.id === 'yBar')?.value ?? 0) - 82.7272727) < 1e-4);
  assert.ok((ci.results.find((r) => r.id === 'Ix')?.value ?? 0) > 5);

  const tr = calcStaticsLab('truss_determinacy', { trussM: 11, trussR: 3, trussJ: 7 });
  assert.equal(tr.ok, true);
  assert.equal(tr.results.find((r) => r.id === 'dsi')?.value, 0);

  const bf = calcStaticsLab('belt_friction', { T1_kN: 10, muBelt: 0.3, beta_deg: 180 });
  assert.equal(bf.ok, true);
  assert.ok((bf.results.find((r) => r.id === 'T2')?.value ?? 0) > 25.6);

  const vw = calcStaticsLab('virtual_work', {
    W_vw_kN: 20,
    L_vw_m: 4,
    theta_vw_deg: 45,
    k_rot_kNm: 50,
  });
  assert.equal(vw.ok, true);
  assert.ok(Math.abs((vw.results.find((r) => r.id === 'P_vw')?.value ?? 0) - 10) < 1e-6);
  assert.ok(Math.abs((vw.results.find((r) => r.id === 'd2V')?.value ?? 0) - 10) < 1e-6);
});

