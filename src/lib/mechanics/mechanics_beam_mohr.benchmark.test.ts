import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calcBeamDeflection,
  calcBeamReactions,
  calcBendingStress,
  calcColumnBuckling,
  calcCombinedLoading,
  calcPressureVessel,
  calcStressTransformation,
  calcTransverseShear,
  type CalcOutput,
} from './mechanics_calculators';
import { BEAM_48_CATALOG, solveBeam48 } from './beam48_engine';

/**
 * Independent Textbook Analytical Benchmarks (Audit Stage 2 — Continuation)
 * References:
 * - Hibbeler, R.C. (2022), Mechanics of Materials (11th ed., SI Units)
 * - Beer, Johnston, DeWolf & Mazurek (2020), Mechanics of Materials (8th ed.)
 * - Gere & Goodno (2018), Mechanics of Materials (9th ed.)
 *
 * Sign conventions:
 * - Beams: downward P, w positive; upward reactions RA, RB positive; sagging +M positive.
 * - Plane Stress (Mohr): tension +σ, CCW θ positive, τ_xy positive on +x face in +y direction.
 */

function getRes(out: CalcOutput, id: string): number {
  assert.equal(out.ok, true, `Expected ok=true, got error: ${out.errorEn ?? 'unknown'}`);
  const item = out.results.find((r) => r.id === id);
  assert.ok(item, `Missing result id "${id}" in [${out.results.map((r) => r.id).join(', ')}]`);
  return item.value;
}

test('Beam Reactions: opposing-sign point load and UDL capture exact interior peak shear & moment', () => {
  // 1) Simply supported beam: L = 6 m, a = 3 m, upward point load P = -120 kN, downward UDL w = 20 kN/m
  // Exact statics: RA = (-120)(3)/6 + 20(6)/2 = 0 kN, RB = 0 kN!
  // Yet V(3-) = 0 - 20*3 = -60 kN, V(3+) = +60 kN => |Vmax| = 60 kN (NOT 0!)
  // M(3) = 0 - 0.5*20*3^2 = -90 kN·m => |Mmax| = 90 kN·m
  const ss = calcBeamReactions('ss_point_udl', 6, 3, -120, 20);
  assert.ok(Math.abs(getRes(ss, 'RA')) < 1e-9);
  assert.ok(Math.abs(getRes(ss, 'RB')) < 1e-9);
  assert.ok(Math.abs(getRes(ss, 'Vmax') - 60) < 1e-6, `Expected |Vmax|=60 kN, got ${getRes(ss, 'Vmax')}`);
  assert.ok(Math.abs(getRes(ss, 'Mmax') - 90) < 1e-6, `Expected |Mmax|=90 kN·m, got ${getRes(ss, 'Mmax')}`);

  // 2) Cantilever beam: L = 6 m, a = 4 m, upward point load P = -100 kN, downward UDL w = 20 kN/m
  // Exact statics: RA = -100 + 120 = +20 kN, MA = -(-400 + 360) = +40 kN·m
  // Shear jumps: V(0+) = +20, V(4-) = 20 - 80 = -60 kN, V(4+) = +40 kN => |Vmax| = 60 kN
  // Zero-shear on [0,4]: x0 = RA/w = 1 m => M(1) = 40 + 20(1) - 10(1)^2 = +50 kN·m; M(4) = -40 kN·m => |Mmax| = 50 kN·m
  const cant = calcBeamReactions('cantilever_point_udl', 6, 4, -100, 20);
  assert.ok(Math.abs(getRes(cant, 'RA') - 20) < 1e-6);
  assert.ok(Math.abs(getRes(cant, 'MA') - 40) < 1e-6);
  assert.ok(Math.abs(getRes(cant, 'Vmax') - 60) < 1e-6, `Expected cantilever |Vmax|=60 kN, got ${getRes(cant, 'Vmax')}`);
  assert.ok(Math.abs(getRes(cant, 'Mmax') - 50) < 1e-6, `Expected cantilever |Mmax|=50 kN·m, got ${getRes(cant, 'Mmax')}`);

  // 3) Overhanging beam: L = 4 m, overhang a = 4 m, upward tip load P = -20 kN, downward UDL w = 10 kN/m
  // Overhang moment M(s) = -(-20)s - 5 s^2 = 20s - 5s^2 -> peaks at s = 2 m with M = +20 kN·m, M_B = 20(4) - 5(16) = 0!
  // RB = (-20*8 + 0.5*10*64)/4 = 160/4 = 40 kN, RA = -20 + 80 - 40 = 20 kN
  // Span M peaks at x = RA/w = 2 m with M = 20(2) - 5(4) = 20 kN·m; V(L+a-) = -20 kN, V(L+) = +20 kN, V(L-) = -20 kN
  const ov = calcBeamReactions('overhang_end_load', 4, 4, -20, 10);
  assert.ok(Math.abs(getRes(ov, 'RA') - 20) < 1e-6);
  assert.ok(Math.abs(getRes(ov, 'RB') - 40) < 1e-6);
  assert.ok(Math.abs(getRes(ov, 'Vmax') - 20) < 1e-6);
  assert.ok(Math.abs(getRes(ov, 'Mmax') - 20) < 1e-6);

  // Domain rejection: a > L on non-overhang, L <= 0, NaN
  assert.equal(calcBeamReactions('ss_point_udl', 6, 7, 10, 5).ok, false);
  assert.equal(calcBeamReactions('cantilever_point_udl', 0, 0, 10, 5).ok, false);
  assert.equal(calcBeamReactions('ss_point_udl', 6, 3, Number.NaN, 5).ok, false);
});

test('Beam Deflection, Bending & Jourawski Shear: closed-form Euler-Bernoulli ratios and boundary zeros', () => {
  // Exact closed-form ratios for identical L = 6 m, E = 200 GPa, I = 100e6 mm^4 (EI = 20e12 N·mm^2)
  const L = 6;
  const E = 200;
  const I = 100;
  const EI = E * I * 1e9; // N·mm^2
  const Lmm = L * 1000;

  // Simply supported UDL w = 12 kN/m (= 12 N/mm) vs cantilever UDL vs fixed-fixed UDL
  const ssUdl = calcBeamDeflection('ss_udl', 12, L, E, I);
  const cantUdl = calcBeamDeflection('cant_udl', 12, L, E, I);
  const ffUdl = calcBeamDeflection('fixed_udl', 12, L, E, I);

  assert.ok(Math.abs(getRes(ssUdl, 'vMax') - (5 * 12 * Lmm ** 4) / (384 * EI)) < 1e-9);
  assert.ok(Math.abs(getRes(ssUdl, 'thetaMax') - ((12 * Lmm ** 3) / (24 * EI)) * 1000) < 1e-9);
  assert.ok(Math.abs(getRes(cantUdl, 'vMax') / getRes(ssUdl, 'vMax') - 48 / 5) < 1e-9); // (1/8) / (5/384) = 48/5 = 9.6
  assert.ok(Math.abs(getRes(ssUdl, 'vMax') / getRes(ffUdl, 'vMax') - 5) < 1e-9);
  assert.ok(Math.abs(getRes(ffUdl, 'thetaMax') - ((12 * Lmm ** 3) / (72 * Math.sqrt(3) * EI)) * 1000) < 1e-9);

  // Cantilever end load P = 24 kN vs SS center load P = 24 kN => exact ratio (1/3)/(1/48) = 16
  const ssP = calcBeamDeflection('ss_center_P', 24, L, E, I);
  const cantP = calcBeamDeflection('cant_end_P', 24, L, E, I);
  assert.ok(Math.abs(getRes(cantP, 'vMax') / getRes(ssP, 'vMax') - 16) < 1e-9);
  assert.ok(Math.abs(getRes(cantP, 'thetaMax') / getRes(ssP, 'thetaMax') - 8) < 1e-9);

  // Bending stress sign convention: +M compresses +y (-sigma) and tensions -y (+sigma)
  const bendTop = calcBendingStress(120, 80, 150, 150);
  const bendBot = calcBendingStress(120, 80, 150, -150);
  assert.ok(Math.abs(getRes(bendTop, 'sigma_y') - (-225)) < 1e-9);
  assert.ok(Math.abs(getRes(bendBot, 'sigma_y') - 225) < 1e-9);
  assert.equal(calcBendingStress(120, 80, 150, 151).ok, false); // |y| > c rejected

  // Jourawski shear: exact 3V/(2A) for rect NA, 4V/(3A) for circle NA, and 0 at free top/bottom edges
  const rectNA = calcTransverseShear(90, 0, 0, 0, { mode: 'rect', b_mm: 100, h_mm: 300, y_mm: 0 });
  const rectTop = calcTransverseShear(90, 0, 0, 0, { mode: 'rect', b_mm: 100, h_mm: 300, y_mm: 150 });
  assert.ok(Math.abs(getRes(rectNA, 'tau') - 4.5) < 1e-9); // 1.5 * 90000 / 30000 = 4.5 MPa
  assert.ok(Math.abs(getRes(rectTop, 'tau')) < 1e-9);

  const d = 100;
  const A_circ = (Math.PI * d * d) / 4;
  const circNA = calcTransverseShear(60, 0, 0, 0, { mode: 'circle', d_mm: d, y_mm: 0 });
  const circRim = calcTransverseShear(60, 0, 0, 0, { mode: 'circle', d_mm: d, y_mm: 50 });
  assert.ok(Math.abs(getRes(circNA, 'tau') - (4 * 60000) / (3 * A_circ)) < 1e-9);
  assert.ok(Math.abs(getRes(circRim, 'tau')) < 1e-9);
});

test('Beam48 Engine: all 48 catalog beams satisfy global equilibrium, hinge M=0, and dM/dx = V quadrature', () => {
  assert.equal(BEAM_48_CATALOG.length, 48);

  for (const beam of BEAM_48_CATALOG) {
    const sol = solveBeam48(beam, 1);

    // 1) Global vertical equilibrium: sum(R_force) === sum(pointLoads) + sum(distLoad areas)
    const sumReactForce = sol.reactions
      .filter((r) => r.kind === 'force')
      .reduce((acc, r) => acc + r.value, 0);
    const sumPoint = beam.pointLoads.reduce((acc, p) => acc + p.P, 0);
    const sumDist = beam.distLoads.reduce((acc, d) => acc + 0.5 * (d.w1 + d.w2) * (d.x2 - d.x1), 0);
    assert.ok(
      Math.abs(sumReactForce - (sumPoint + sumDist)) < 1e-5,
      `${beam.code}: ΣFy mismatch (${sumReactForce} vs ${sumPoint + sumDist})`
    );

    // 2) Internal hinge condition for Gerber beams: M(xHinge) === 0
    if (beam.xHinge !== undefined) {
      const hingeKP = sol.keyPoints.find((kp) => Math.abs(kp.x - beam.xHinge!) < 1e-3);
      assert.ok(hingeKP, `${beam.code}: missing internal hinge keyPoint at x=${beam.xHinge}`);
      assert.ok(
        Math.abs(hingeKP.mLeft) < 1e-4 && Math.abs(hingeKP.mRight) < 1e-4,
        `${beam.code}: non-zero hinge moment M=(${hingeKP.mLeft}, ${hingeKP.mRight})`
      );
    }

    // 3) Differential check: integrate V(x) between consecutive smooth samples (away from couples) => ΔM ≈ ∫V dx
    const coupleXs = beam.couples.map((c) => c.x);
    const wallMomentXs = sol.reactions.filter((r) => r.kind === 'moment').map((r) => r.x);
    const mJumpXs = [...coupleXs, ...wallMomentXs];

    for (let i = 0; i < sol.samples.length - 1; i++) {
      const s0 = sol.samples[i];
      const s1 = sol.samples[i + 1];
      const dx = s1.x - s0.x;
      if (dx < 1e-3) continue;
      const crossesMomentJump = mJumpXs.some((jx) => jx >= s0.x - 1e-3 && jx <= s1.x + 1e-3);
      if (crossesMomentJump) continue;

      const dM = s1.M - s0.M;
      const intV = 0.5 * (s0.V + s1.V) * dx;
      const tol = Math.max(0.05, 0.015 * sol.vMaxAbs * dx);
      assert.ok(
        Math.abs(dM - intV) <= tol,
        `${beam.code} [${s0.x.toFixed(3)}, ${s1.x.toFixed(3)}]: dM=${dM.toFixed(4)} vs ∫Vdx=${intV.toFixed(4)}`
      );
    }
  }
});

test("Mohr's Circle & Stress Transformation: Hibbeler 3-4-5 benchmark, tensor invariants, principal alignment & 3D shear", () => {
  // Hibbeler classic 3-4-5 triangle: sx = 80 MPa, sy = 20 MPa, txy = 40 MPa
  // s_avg = 50, halfDiff = 30, txy = 40 => R = sqrt(30^2 + 40^2) = 50 MPa
  // sigma_1 = 100 MPa, sigma_2 = 0 MPa, 2*theta_p = atan2(40, 30) = 53.130102° => theta_p = 26.565051°
  const base = calcStressTransformation(80, 20, 40, 0);
  const s1 = getRes(base, 's1');
  const s2 = getRes(base, 's2');
  const R = getRes(base, 'tau_in');
  const thetaP = getRes(base, 'theta_p');
  assert.ok(Math.abs(s1 - 100) < 1e-9);
  assert.ok(Math.abs(s2 - 0) < 1e-9);
  assert.ok(Math.abs(R - 50) < 1e-9);
  assert.ok(Math.abs(thetaP - (Math.atan2(40, 30) * 180) / (2 * Math.PI)) < 1e-9);

  // Rotate directly onto principal plane theta = theta_p => sx' = sigma_1, sy' = sigma_2, txy' = 0
  const atPrincipal = calcStressTransformation(80, 20, 40, thetaP);
  assert.ok(Math.abs(getRes(atPrincipal, 'sx_p') - s1) < 1e-9);
  assert.ok(Math.abs(getRes(atPrincipal, 'sy_p') - s2) < 1e-9);
  assert.ok(Math.abs(getRes(atPrincipal, 'txy_p')) < 1e-9);

  // Rotate onto max in-plane shear plane theta = theta_p + 45° => sx' = sy' = s_avg, |txy'| = R
  const atMaxShear = calcStressTransformation(80, 20, 40, thetaP + 45);
  assert.ok(Math.abs(getRes(atMaxShear, 'sx_p') - 50) < 1e-9);
  assert.ok(Math.abs(getRes(atMaxShear, 'sy_p') - 50) < 1e-9);
  assert.ok(Math.abs(Math.abs(getRes(atMaxShear, 'txy_p')) - 50) < 1e-9);

  // Trace I1 = sx'+sy', Determinant I2 = sx'sy' - txy'^2, and 180° periodicity across angles
  const detRef = 80 * 20 - 40 * 40;
  for (const deg of [-135, -37.5, 17, 63.2, 180, 360]) {
    const r = calcStressTransformation(80, 20, 40, deg);
    const sxp = getRes(r, 'sx_p');
    const syp = getRes(r, 'sy_p');
    const txyp = getRes(r, 'txy_p');
    assert.ok(Math.abs(sxp + syp - 100) < 1e-9, `Trace failed at ${deg}°`);
    assert.ok(Math.abs(sxp * syp - txyp * txyp - detRef) < 1e-7, `Determinant failed at ${deg}°`);
  }
  const rot180 = calcStressTransformation(80, 20, 40, 180);
  assert.ok(Math.abs(getRes(rot180, 'sx_p') - 80) < 1e-9);
  assert.ok(Math.abs(getRes(rot180, 'sy_p') - 20) < 1e-9);
  assert.ok(Math.abs(getRes(rot180, 'txy_p') - 40) < 1e-9);

  // 3D Absolute Max Shear with out-of-plane sigma_3 = 0 for same-sign principal stresses
  const biaxComp = calcStressTransformation(-90, -30, 0, 20);
  assert.ok(Math.abs(getRes(biaxComp, 'tau_in') - 30) < 1e-9); // in-plane R = (-30 - (-90))/2 = 30
  assert.ok(Math.abs(getRes(biaxComp, 'tau_abs') - 45) < 1e-9); // 3D abs = (0 - (-90))/2 = 45
});

test('Pressure Vessels, Combined Loading & Euler-Johnson Buckling: analytical identities & transition continuity', () => {
  // 1) Thin-walled closed cylinder weld seam at beta = 30°:
  // p = 3 MPa, r = 400 mm, t = 10 mm => hoop = 120 MPa, axial = 60 MPa
  // sigma_n = 60 sin^2(30) + 120 cos^2(30) = 15 + 90 = 105 MPa
  // tau_weld = (120 - 60) sin(30) cos(30) = 60 * sqrt(3)/4 = 25.980762 MPa
  const cyl = calcPressureVessel('cylinder_closed', 3, 400, 10, 30);
  assert.ok(Math.abs(getRes(cyl, 'hoop') - 120) < 1e-9);
  assert.ok(Math.abs(getRes(cyl, 'axial') - 60) < 1e-9);
  assert.ok(Math.abs(getRes(cyl, 'weld_n') - 105) < 1e-9);
  assert.ok(Math.abs(getRes(cyl, 'weld_t') - 15 * Math.sqrt(3)) < 1e-9);

  // Thick-walled Lamé inner hoop check (r = 50, t = 10 => r/t = 5 < 10, ro = 60, k^2 = 1.44):
  // sigma_hoop_lame = p * (1.44 + 1) / (1.44 - 1) = 4 * 2.44 / 0.44 = 22.181818 MPa
  const thick = calcPressureVessel('cylinder_closed', 4, 50, 10, 0);
  assert.ok(Math.abs(getRes(thick, 'sigma_lame_in') - (4 * 2.44) / 0.44) < 1e-6);
  // External/vacuum negative pressure rejected
  assert.equal(calcPressureVessel('cylinder_closed', -0.5, 400, 10, 0).ok, false);

  // 2) Combined loading on solid circular shaft: pure torsion + bending at d = 100 mm (r = 50 mm)
  // Check exact zero torsional shear at center O(0,0) and exact von Mises = sqrt(sigma_b^2 + 3*tau_T^2) at K1
  const comb = calcCombinedLoading(0, 10, 5000, 0, 100);
  const I_shaft = (Math.PI * 50 ** 4) / 4;
  const J_shaft = 2 * I_shaft;
  const expectedSig = (10e6 * 50) / I_shaft;
  const expectedTau = (5000e3 * 50) / J_shaft;
  const expectedVm = Math.sqrt(expectedSig ** 2 + 3 * expectedTau ** 2);
  assert.equal(getRes(comb, 'tau_center_T'), 0);
  assert.ok(Math.abs(getRes(comb, 'sigma_x') - expectedSig) < 1e-6);
  assert.ok(Math.abs(getRes(comb, 'tau_T') - expectedTau) < 1e-6);
  assert.ok(Math.abs(getRes(comb, 'vm') - expectedVm) < 1e-5);

  // 3) Column Buckling: exact C1 continuity between J.B. Johnson and Euler at lambda = Cc where sigma_cr = sigmaY / 2
  const E_GPa = 200;
  const sigmaY = 250;
  const A = 4000; // mm^2
  const Imin = 10; // 10^6 mm^4 => r_min = sqrt(10e6 / 4000) = 50 mm
  const Cc = Math.sqrt((2 * Math.PI ** 2 * E_GPa * 1000) / sigmaY);
  const L_crit_m = (Cc * 50) / 1000; // with K = 1
  const justBelow = calcColumnBuckling(E_GPa, Imin, A, L_crit_m * 0.9999, 1, sigmaY);
  const justAbove = calcColumnBuckling(E_GPa, Imin, A, L_crit_m * 1.0001, 1, sigmaY);
  assert.ok(Math.abs(getRes(justBelow, 'sigma_cr') - sigmaY / 2) < 0.05);
  assert.ok(Math.abs(getRes(justAbove, 'sigma_cr') - sigmaY / 2) < 0.05);
  assert.ok(Math.abs(getRes(justBelow, 'sigma_cr') - getRes(justAbove, 'sigma_cr')) < 0.06);
});
