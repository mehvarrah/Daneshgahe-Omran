import test from 'node:test';
import assert from 'node:assert/strict';
import { calcSeismicLab } from './seismic_calculator';
import type { CalcOutput } from '../mechanics/mechanics_calculators';

/**
 * Independent Analytical Benchmark & Boundary Verification Suite
 * Solver: Earthquake Engineering & Structural Dynamics Engine (`seismic_calculator.ts`)
 *
 * References & Assumptions (SI: mm, m, s, rad/s, tonnes = Mg, kN, kN/m, g = 9.81 m/s²):
 *  - Chopra, Dynamics of Structures (SDOF harmonic DAF, logarithmic decrement, 2-DOF modal analysis)
 *  - Standard 2800 / ASCE 7 Equivalent Static Spectrum (T_a, B, C_min = 0.12*A*I, F_t)
 *  - Newmark-Hall inelastic reduction factor R_μ (equal-displacement vs equal-energy)
 *  - Bilinear LRB Base Isolation (K1 = 10*Kd, Qy, D_y = Qy/(9*Kd), E_D = 4*Qy*(D - Dy))
 */

function getVal(out: CalcOutput, id: string): number {
  assert.equal(out.ok, true, `Expected ok=true, got error: ${out.errorEn}`);
  const item = out.results.find((r) => r.id === id);
  assert.ok(item, `Missing result id '${id}'`);
  return item.value;
}

function assertClose(actual: number, expected: number, tol = 1e-3, label = '') {
  const diff = Math.abs(actual - expected);
  assert.ok(
    Number.isFinite(actual) && diff <= tol,
    `${label ? `${label}: ` : ''}expected ${expected} ± ${tol}, got ${actual} (diff=${diff})`
  );
}

test('Seismic Benchmark 1 (sdof_vibration): Exact static limit, damped resonance DAF = 1/(2ζ), and undamped divergence guard', () => {
  // m = 100 t, k = 10000 kN/m => wn = sqrt(100) = 10 rad/s, Tn = 2π/10 = 0.6283185 s, c_cr = 2*100*10 = 2000 kN·s/m
  // 1A: Exact damped resonance (omega = wn = 10 rad/s => beta = 1.0, zeta = 5%):
  // DAF = 1 / (2 * 0.05) = 10.0; u_st = 100 kN / 10000 kN/m = 10 mm => uSteady = 100.0 mm
  const res = calcSeismicLab('sdof_vibration', {
    mass_t: 100,
    stiff_kNm: 10000,
    zeta_pct: 5.0,
    u0_mm: 10,
    v0_mps: 0,
    F0_kN: 100,
    omega_exc_rads: 10.0,
  });
  assertClose(getVal(res, 'wn'), 10.0, 1e-6, 'Natural frequency ω_n');
  assertClose(getVal(res, 'Tn'), (2 * Math.PI) / 10, 1e-6, 'Natural period T_n');
  assertClose(getVal(res, 'ccr'), 2000.0, 1e-6, 'Critical damping c_cr');
  assertClose(getVal(res, 'daf'), 10.0, 1e-6, 'Exact damped resonance DAF = 1/(2ζ)');
  assertClose(getVal(res, 'uSteady'), 100.0, 1e-5, 'Resonant steady amplitude = 10 * u_st');
  assertClose(getVal(res, 'deltaLog'), (2 * Math.PI * 0.05) / Math.sqrt(1 - 0.05 * 0.05), 1e-6, 'Logarithmic decrement δ');
  assert.ok(res.warningsEn.some((w) => w.includes('near-resonance')));

  // 1B: Static limit (omega = 0 => beta = 0 => DAF === 1.0, uSteady === F0 / k)
  const stat = calcSeismicLab('sdof_vibration', {
    mass_t: 100,
    stiff_kNm: 10000,
    zeta_pct: 5.0,
    F0_kN: 100,
    omega_exc_rads: 0,
  });
  assertClose(getVal(stat, 'daf'), 1.0, 1e-9, 'Static limit DAF === 1');
  assertClose(getVal(stat, 'uSteady'), 10.0, 1e-6, 'Static limit u === F0/k');

  // 1C: Undamped exact resonance (zeta = 0, beta = 1.0) cleanly rejected
  const diverge = calcSeismicLab('sdof_vibration', {
    mass_t: 100,
    stiff_kNm: 10000,
    zeta_pct: 0,
    F0_kN: 100,
    omega_exc_rads: 10.0,
  });
  assert.equal(diverge.ok, false, 'Undamped exact resonance must return ok=false');
});

test('Seismic Benchmark 2 (mdof_modal): Uniform 2-story shear building golden-ratio eigenvalues & 100% modal mass completeness', () => {
  // Classic Chopra uniform 2-DOF shear frame: m1 = m2 = 100 t, k1 = k2 = 10000 kN/m (k/m = 100)
  // Exact closed-form:
  //   λ_1 = ((3 - √5)/2) * 100 = 38.1966011 rad²/s² => ω_1 = 6.1803399 rad/s, T_1 = 1.0166407 s
  //   λ_2 = ((3 + √5)/2) * 100 = 261.8033989 rad²/s² => ω_2 = 16.1803399 rad/s, T_2 = 0.3883222 s
  //   φ_12 = (1 + √5)/2 = 1.618033989 (Golden Ratio)
  //   Modal mass completeness invariant: pct1 + pct2 === 100.000%
  const out = calcSeismicLab('mdof_modal', {
    m1_t: 100,
    m2_t: 100,
    k1_kNm: 10000,
    k2_kNm: 10000,
    Sa1_g: 0.5,
    Sa2_g: 0.8,
  });

  const phiGolden = (1 + Math.sqrt(5)) / 2;
  const w1Exp = Math.sqrt(((3 - Math.sqrt(5)) / 2) * 100);
  const w2Exp = Math.sqrt(((3 + Math.sqrt(5)) / 2) * 100);

  assertClose(getVal(out, 'T1'), (2 * Math.PI) / w1Exp, 1e-5, 'Fundamental period T_1 (golden ratio)');
  assertClose(getVal(out, 'T2'), (2 * Math.PI) / w2Exp, 1e-5, 'Second mode period T_2');
  assertClose(getVal(out, 'phi1'), phiGolden, 1e-6, 'Mode 1 shape ratio φ_12 = golden ratio');
  assertClose(getVal(out, 'pct1') + getVal(out, 'pct2'), 100.0, 1e-6, 'Exact modal mass completeness ΣM*_i / M === 100%');

  // Verify SRSS base shear identity: V_srss === sqrt(Vb1^2 + Vb2^2)
  const pct1 = getVal(out, 'pct1') / 100;
  const pct2 = getVal(out, 'pct2') / 100;
  const vb1Exp = pct1 * 200 * 9.81 * 0.5;
  const vb2Exp = pct2 * 200 * 9.81 * 0.8;
  assertClose(getVal(out, 'Vb1'), vb1Exp, 1e-2, 'Mode 1 base shear');
  assertClose(getVal(out, 'Vsrss'), Math.hypot(vb1Exp, vb2Exp), 1e-2, 'SRSS combined base shear');
});

test('Seismic Benchmark 3 (equiv_static): All 3 spectral branches, C_min floor, and F_t whipping force threshold', () => {
  const base = {
    W_total_kN: 10000,
    Ct_coeff: 0.1,
    x_exp: 1.0, // makes Ta = 0.1 * H for exact period targeting
    PGA_g: 0.35,
    T0_s: 0.2,
    Ts_s: 0.6,
    B_max: 2.5,
    R_factor: 5.0,
    I_imp: 1.0,
  };

  // Branch 1: Ramp (H = 1.0 m => Ta = 0.10 s = 0.5 * T0 => B = 1.0 + 1.5*0.5 = 1.75, Ft = 0)
  const ramp = calcSeismicLab('equiv_static', { ...base, H_m: 1.0 });
  assertClose(getVal(ramp, 'B_spec'), 1.75, 1e-6, 'Linear spectral ramp B');
  assertClose(getVal(ramp, 'Ft_top'), 0, 1e-9, 'No whipping force for Ta <= 0.7 s');

  // Branch 2: Plateau (H = 4.0 m => Ta = 0.40 s in [0.2, 0.6] => B = 2.50)
  const plateau = calcSeismicLab('equiv_static', { ...base, H_m: 4.0 });
  assertClose(getVal(plateau, 'B_spec'), 2.5, 1e-6, 'Plateau B = B_max');
  assertClose(getVal(plateau, 'C_gov'), (0.35 * 2.5 * 1.0) / 5.0, 1e-6, 'Plateau seismic coeff C');

  // Branch 3: Long-period decay + C_min governing + Ft whipping force (H = 20 m => Ta = 2.0 s > 0.7 s, R = 10 => C_raw < 0.12*A*I)
  const longP = calcSeismicLab('equiv_static', { ...base, H_m: 20.0, R_factor: 10.0 });
  const cMinExp = 0.12 * 0.35 * 1.0;
  assertClose(getVal(longP, 'C_gov'), cMinExp, 1e-6, 'Minimum seismic coefficient C_min = 0.12*A*I governs');
  const vExp = cMinExp * 10000;
  assertClose(getVal(longP, 'Ft_top'), 0.07 * 2.0 * vExp, 1e-3, 'Roof whipping force Ft = 0.07*Ta*V');
  assert.ok(longP.warningsEn.some((w) => w.includes('C_min')));
  assert.ok(longP.warningsEn.some((w) => w.includes('whipping force')));
});

test('Seismic Benchmark 4 (ductility_torsion): Newmark-Hall equal-displacement vs equal-energy & torsion', () => {
  // mu = 80 / 20 = 4.0
  // Long period (T = 0.8 >= 0.5 s): R_mu = mu = 4.0
  const longT = calcSeismicLab('ductility_torsion', {
    Vy_kN: 2000,
    Ve_el_kN: 8000,
    delta_y_mm: 20,
    delta_u_mm: 80,
    T_struct_s: 0.8,
    B_plan_m: 20,
    e_inherent_m: 1.5,
    V_story_kN: 2000,
  });
  assertClose(getVal(longT, 'mu'), 4.0, 1e-6, 'Ductility μ');
  assertClose(getVal(longT, 'Rmu'), 4.0, 1e-6, 'Equal-displacement R_μ = μ');
  assertClose(getVal(longT, 'ea'), 1.0, 1e-6, 'Accidental eccentricity e_a = 0.05*B');
  assertClose(getVal(longT, 'ed'), 2.5, 1e-6, 'Design eccentricity e + e_a');
  assertClose(getVal(longT, 'Mt'), 5000.0, 1e-4, 'Story torsional moment M_t = V * e_d');

  // Short period (T = 0.3 < 0.5 s): R_mu = sqrt(2*4 - 1) = sqrt(7) = 2.64575
  const shortT = calcSeismicLab('ductility_torsion', {
    Vy_kN: 2000,
    Ve_el_kN: 8000,
    delta_y_mm: 20,
    delta_u_mm: 80,
    T_struct_s: 0.3,
    B_plan_m: 20,
    e_inherent_m: 1.5,
    V_story_kN: 2000,
  });
  assertClose(getVal(shortT, 'Rmu'), Math.sqrt(7), 1e-6, 'Equal-energy R_μ = √(2μ - 1)');
});

test('Seismic Benchmark 5 (base_isolation_damping): Bilinear LRB continuity across D_y & hysteretic damping identity', () => {
  // W = 9810 kN (m = 1000 t exact), Kd = 9000 kN/m, Qy = 810 kN => Dy = 810 / (9 * 9000) = 0.010 m = 10.0 mm EXACT!
  const baseIso = {
    W_super_kN: 9810,
    Kd_kNm: 9000,
    Qy_kN: 810,
    zeta_sup_pct: 5.0,
  };

  // Elastic branch (D = 8 mm <= Dy = 10 mm): Keff = 10 * Kd = 90000 kN/m, Ed = 0, beta_eff = 5.0%
  const elastic = calcSeismicLab('base_isolation_damping', { ...baseIso, D_design_mm: 8.0 });
  assertClose(getVal(elastic, 'Keff'), 90000, 1e-4, 'Elastic pre-yield stiffness K1 = 10*Kd');
  assertClose(getVal(elastic, 'Ed'), 0, 1e-9, 'Zero hysteretic energy in elastic regime');
  assertClose(getVal(elastic, 'betaPct'), 5.0, 1e-6, 'Effective damping equals superstructure damping only');

  // Exact continuity across D = D_y = 10.0 mm:
  const atDyMinus = calcSeismicLab('base_isolation_damping', { ...baseIso, D_design_mm: 10.0 });
  const atDyPlus = calcSeismicLab('base_isolation_damping', { ...baseIso, D_design_mm: 10.001 });
  assertClose(getVal(atDyMinus, 'Keff'), getVal(atDyPlus, 'Keff'), 15, 'K_eff continuous across yield displacement D_y');

  // Yielded branch (D = 200 mm = 0.20 m):
  // Keff = 9000 + 810/0.20 = 13050 kN/m; Ed = 4 * 810 * (0.20 - 0.01) = 615.6 kJ
  // beta_hyst = 615.6 / (2 * pi * 13050 * 0.04) = 0.187692 => beta_eff = 23.769%
  const yielded = calcSeismicLab('base_isolation_damping', { ...baseIso, D_design_mm: 200 });
  const keffExp = 9000 + 810 / 0.2;
  const edExp = 4 * 810 * (0.2 - 0.01);
  const betaExpPct = (edExp / (2 * Math.PI * keffExp * 0.04) + 0.05) * 100;
  assertClose(getVal(yielded, 'Keff'), keffExp, 1e-4, 'Yielded secant stiffness K_eff');
  assertClose(getVal(yielded, 'Ed'), edExp, 1e-4, 'Hysteretic energy per cycle E_D');
  assertClose(getVal(yielded, 'betaPct'), betaExpPct, 1e-3, 'Equivalent viscous damping β_eff');
  assertClose(getVal(yielded, 'Viso'), keffExp * 0.2, 1e-3, 'Transmitted base shear V_iso = K_eff * D');
});

test('Seismic Boundary Guards: Rejects non-finite and physically invalid inputs across all 5 modes', () => {
  assert.equal(calcSeismicLab('sdof_vibration', { zeta_pct: 100 }).ok, false);
  assert.equal(calcSeismicLab('sdof_vibration', { mass_t: Number.NaN }).ok, false);
  assert.equal(calcSeismicLab('mdof_modal', { k2_kNm: 0 }).ok, false);
  assert.equal(calcSeismicLab('equiv_static', { T0_s: 0.6, Ts_s: 0.5 }).ok, false); // Ts <= T0
  assert.equal(calcSeismicLab('ductility_torsion', { Ve_el_kN: 1000, Vy_kN: 2000 }).ok, false); // Ve < Vy
  assert.equal(calcSeismicLab('ductility_torsion', { delta_u_mm: 10, delta_y_mm: 20 }).ok, false); // du < dy
  assert.equal(calcSeismicLab('base_isolation_damping', { D_design_mm: 0 }).ok, false);
});
