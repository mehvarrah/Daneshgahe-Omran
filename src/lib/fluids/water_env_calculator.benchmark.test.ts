import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calcWaterEnvLab,
  solveHardyCrossTwoLoop,
  solveSpecificEnergyAndGvf,
} from './water_env_calculator';
import type { CalcOutput } from '../mechanics/mechanics_calculators';

/**
 * Independent Textbook Analytical Benchmarks (Audit Stage 2 — Hydraulics & Environmental)
 * References:
 * - Munson, Okiishi, Huebsch & Rothmayer, Fundamentals of Fluid Mechanics (SI)
 * - Chow, V.T., Open-Channel Hydraulics
 * - Streeter, Wylie & Bedford, Fluid Mechanics (Colebrook-White, Hardy-Cross, Joukowsky)
 * - Metcalf & Eddy / Davis & Cornwell, Environmental Engineering (Streeter-Phelps DO Sag)
 */

const G = 9.81;

function getRes(out: CalcOutput, id: string): number {
  assert.equal(out.ok, true, `Expected ok=true, got error: ${out.errorEn ?? 'unknown'}`);
  const item = out.results.find((r) => r.id === id);
  assert.ok(item, `Missing result id "${id}" in [${out.results.map((r) => r.id).join(', ')}]`);
  return item.value;
}

/** Independent Newton/fixed-point solver for exact implicit Colebrook-White equation */
function solveExactColebrookWhite(Re: number, epsD: number): number {
  let invSqrtF = -2 * Math.log10(epsD / 3.7 + 5.74 / Math.pow(Re, 0.9));
  for (let i = 0; i < 40; i++) {
    invSqrtF = -2 * Math.log10(epsD / 3.7 + (2.51 / Re) * invSqrtF);
  }
  return 1 / (invSqrtF * invSqrtF);
}

test('Pipe Hydraulics: exact laminar Hagen-Poiseuille (including Re < 1) and turbulent Colebrook-White parity', () => {
  // 1) Laminar Hagen-Poiseuille: D = 50 mm, L = 100 m, Q = 0.05 L/s, nu = 1.0e-6 m^2/s, sumK = 0
  // V = 5e-5 / (pi*0.05^2/4) = 0.0254648 m/s, Re = 1273.24 < 2100
  // Exact Hagen-Poiseuille: h_f = 32 * nu * L * V / (g * D^2)
  const lam = calcWaterEnvLab('pipe_hydraulics', {
    D_mm: 50,
    L_m: 100,
    Q_Ls: 0.05,
    eps_mm: 0.2,
    nu_1e6m2s: 1.0,
    C_hw: 130,
    sumK_minor: 0,
  });
  const D = 0.05;
  const Q = 5e-5;
  const V_ex = Q / ((Math.PI * D * D) / 4);
  const Re_ex = (V_ex * D) / 1e-6;
  const hf_hp = (32 * 1e-6 * 100 * V_ex) / (G * D * D);
  assert.ok(Math.abs(getRes(lam, 'Re') - Re_ex) < 1e-6);
  assert.ok(Math.abs(getRes(lam, 'f') - 64 / Re_ex) < 1e-9);
  assert.ok(Math.abs(getRes(lam, 'hTotal') - hf_hp) < 1e-6);

  // Creeping laminar flow Re < 1 (no arbitrary floor at Re=1)
  const creep = calcWaterEnvLab('pipe_hydraulics', {
    D_mm: 50,
    L_m: 10,
    Q_Ls: 0.001,
    eps_mm: 0,
    nu_1e6m2s: 100, // high-viscosity oil (100 cSt) => Re ≈ 0.2546
    C_hw: 100,
    sumK_minor: 0,
  });
  const Re_creep = getRes(creep, 'Re');
  assert.ok(Re_creep < 1, `Expected creeping Re < 1, got ${Re_creep}`);
  assert.ok(Math.abs(getRes(creep, 'f') - 64 / Re_creep) < 1e-6);

  // 2) Turbulent Swamee-Jain vs independent implicit Colebrook-White across smooth & rough pipes
  const turbulentCases = [
    { D_mm: 200, Q_Ls: 40, eps_mm: 0.0015 }, // smooth PVC
    { D_mm: 300, Q_Ls: 110, eps_mm: 0.15 },  // commercial ductile iron
    { D_mm: 500, Q_Ls: 450, eps_mm: 1.5 },   // rough concrete
  ];
  for (const c of turbulentCases) {
    const out = calcWaterEnvLab('pipe_hydraulics', {
      D_mm: c.D_mm,
      L_m: 500,
      Q_Ls: c.Q_Ls,
      eps_mm: c.eps_mm,
      nu_1e6m2s: 1.004,
      C_hw: 120,
      sumK_minor: 2.0,
    });
    const Re = getRes(out, 'Re');
    const fCalc = getRes(out, 'f');
    const fExact = solveExactColebrookWhite(Re, c.eps_mm / c.D_mm);
    const relErr = Math.abs(fCalc - fExact) / fExact;
    assert.ok(relErr < 0.015, `Swamee-Jain vs Colebrook-White error ${(relErr * 100).toFixed(2)}% > 1.5%`);

    // Shaft power closure: P_shaft = rho * g * Q * h_total / eta (eta = 0.75)
    const hTotal = getRes(out, 'hTotal');
    const pShaft = getRes(out, 'Ppump');
    const expectedP = (9.81 * (c.Q_Ls / 1000) * hTotal) / 0.75;
    assert.ok(Math.abs(pShaft - expectedP) < 1e-9);
  }
});

test('Open-Channel Specific Energy & GVF: bidirectional alternate depth conservation and slope-profile signs', () => {
  // Trapezoidal channel: b = 3 m, z = 1.5, Q = 15 m^3/s, n = 0.015
  // Test both subcritical -> supercritical AND supercritical -> subcritical alternate depths
  const sub = solveSpecificEnergyAndGvf({
    Q_m3s: 15,
    b_m: 3,
    z_side: 1.5,
    S0_slope: 0.0006,
    n_manning: 0.015,
    y_ctrl_m: 2.4,
  });
  assert.ok(sub.yAlt !== null && sub.yAlt < sub.yc);
  assert.ok(sub.Fr_curr < 1);
  // Feed the computed supercritical alternate depth back in -> must recover y_ctrl_m = 2.4 m & same E!
  const sup = solveSpecificEnergyAndGvf({
    Q_m3s: 15,
    b_m: 3,
    z_side: 1.5,
    S0_slope: 0.0006,
    n_manning: 0.015,
    y_ctrl_m: sub.yAlt!,
  });
  assert.ok(sup.Fr_curr > 1);
  assert.ok(Math.abs(sup.E_curr - sub.E_curr) < 1e-4, `Specific energy not conserved: ${sup.E_curr} vs ${sub.E_curr}`);
  assert.ok(sup.yAlt !== null && Math.abs(sup.yAlt - 2.4) < 1e-3, `Alternate depth inverse mismatch: ${sup.yAlt} vs 2.4`);

  // Verify GVF dy/dx signs across canonical Chow profiles:
  // Mild M1 (y > yn > yc) -> dy/dx > 0; M2 (yn > y > yc) -> dy/dx < 0; M3 (y < yc) -> dy/dx > 0
  const m1 = solveSpecificEnergyAndGvf({ Q_m3s: 6, b_m: 2, z_side: 0, S0_slope: 0.0005, n_manning: 0.015, y_ctrl_m: 3.5 });
  const m2 = solveSpecificEnergyAndGvf({ Q_m3s: 6, b_m: 2, z_side: 0, S0_slope: 0.0005, n_manning: 0.015, y_ctrl_m: 1.8 });
  const m3 = solveSpecificEnergyAndGvf({ Q_m3s: 6, b_m: 2, z_side: 0, S0_slope: 0.0005, n_manning: 0.015, y_ctrl_m: 0.4 });
  assert.equal(m1.profileCode, 'M1');
  assert.ok(m1.dyDx > 0);
  assert.equal(m2.profileCode, 'M2');
  assert.ok(m2.dyDx < 0);
  assert.equal(m3.profileCode, 'M3');
  assert.ok(m3.dyDx > 0);

  // Adverse slope A2 (S0 < 0, y > yc) -> dy/dx < 0, yn === null
  const a2 = solveSpecificEnergyAndGvf({ Q_m3s: 6, b_m: 2, z_side: 0, S0_slope: -0.002, n_manning: 0.015, y_ctrl_m: 1.6 });
  assert.equal(a2.slopeClass, 'A');
  assert.equal(a2.profileCode, 'A2');
  assert.equal(a2.yn, null);
  assert.ok(a2.dyDx < 0);
});

test('Hardy-Cross 2-Loop Network: KCL at all 6 nodes, KVL path-independent head drop H_A - H_F, and Joukowsky continuity', () => {
  const Qin = 160;
  const hc = solveHardyCrossTwoLoop({
    Q_in_Ls: Qin,
    D_main_mm: 300,
    D_branch_mm: 200,
    L_loop_m: 400,
    C_hw: 120,
    c_wave_mps: 1050,
    t_close_s: 1.2,
  });
  assert.equal(hc.converged, true);

  // 1) Kirchhoff's Current Law (nodal continuity) at ALL 6 nodes (A, B, C, D, E, F)
  const [p1, p2, p3, p4, p5, p6, p7] = hc.pipes;
  assert.ok(Math.abs(p1.Q_Ls + p2.Q_Ls - Qin) < 1e-5, 'Node A continuity violated');
  assert.ok(Math.abs(p1.Q_Ls - p3.Q_Ls - p5.Q_Ls - 0.25 * Qin) < 1e-5, 'Node B continuity violated');
  assert.ok(Math.abs(p3.Q_Ls + p4.Q_Ls - p7.Q_Ls) < 1e-5, 'Node C continuity violated');
  assert.ok(Math.abs(p2.Q_Ls - p4.Q_Ls - 0.20 * Qin) < 1e-5, 'Node D continuity violated');
  assert.ok(Math.abs(p5.Q_Ls - p6.Q_Ls - 0.30 * Qin) < 1e-5, 'Node E continuity violated');
  assert.ok(Math.abs(p6.Q_Ls + p7.Q_Ls - 0.25 * Qin) < 1e-5, 'Node F continuity violated');

  // 2) Kirchhoff's Voltage Law (energy conservation / path independence from A to F)
  const signedHf = (p: { Q_Ls: number; hf_m: number }) => (p.Q_Ls >= 0 ? p.hf_m : -p.hf_m);
  const pathABEF = signedHf(p1) + signedHf(p5) + signedHf(p6);
  const pathABCF = signedHf(p1) + signedHf(p3) + signedHf(p7);
  const pathADCF = signedHf(p2) + signedHf(p4) + signedHf(p7);

  assert.ok(Math.abs(pathABEF - pathABCF) < 1e-3, `Path head-loss mismatch ABEF=${pathABEF} vs ABCF=${pathABCF}`);
  assert.ok(Math.abs(pathABEF - pathADCF) < 1e-3, `Path head-loss mismatch ABEF=${pathABEF} vs ADCF=${pathADCF}`);
  assert.ok(
    Math.abs(hc.totalPathHeadLossM - Math.abs(pathABEF)) < 1e-5,
    `totalPathHeadLossM=${hc.totalPathHeadLossM} must equal true signed piezometric drop ${Math.abs(pathABEF)}`
  );

  // 3) Joukowsky rapid vs gradual surge continuity at t_close === t_crit
  const tCrit = hc.tCritS;
  const rapidEdge = solveHardyCrossTwoLoop({
    Q_in_Ls: Qin, D_main_mm: 300, D_branch_mm: 200, L_loop_m: 400, C_hw: 120, c_wave_mps: 1050, t_close_s: tCrit * 0.9999,
  });
  const gradEdge = solveHardyCrossTwoLoop({
    Q_in_Ls: Qin, D_main_mm: 300, D_branch_mm: 200, L_loop_m: 400, C_hw: 120, c_wave_mps: 1050, t_close_s: tCrit * 1.0001,
  });
  assert.equal(rapidEdge.isRapidClosure, true);
  assert.equal(gradEdge.isRapidClosure, false);
  assert.ok(Math.abs(rapidEdge.deltaH_surge_m - gradEdge.deltaH_surge_m) < 0.05);
});

test('Hydrology, Hydraulic Jump (Belanger Momentum) & Streeter-Phelps DO Sag L-Hopital continuity', () => {
  // 1) Rational method + Belanger hydraulic jump specific force conservation
  // y1 = 0.5 m, v1 = 6.0 m/s => q = 3.0 m^2/s, Fr1 = 6 / sqrt(9.81*0.5) = 2.70914
  const hydro = calcWaterEnvLab('hydrology_structures', {
    C_runoff: 0.72,
    i_mmhr: 50,
    A_ha: 20,
    L_watershed_m: 1000,
    S_basin: 0.01,
    y1_jump_m: 0.5,
    v1_jump_mps: 6.0,
  });
  assert.ok(Math.abs(getRes(hydro, 'Qp') - (0.72 * 50 * 20) / 360) < 1e-9); // exact 2.0 m^3/s
  const y1 = 0.5;
  const q = 3.0;
  const y2 = getRes(hydro, 'y2');
  const dE = getRes(hydro, 'dE');
  // Momentum (specific force per unit width): M(y) = y^2 / 2 + q^2 / (g * y) must be strictly conserved across jump!
  const M1 = (y1 * y1) / 2 + (q * q) / (G * y1);
  const M2 = (y2 * y2) / 2 + (q * q) / (G * y2);
  assert.ok(Math.abs(M1 - M2) < 1e-6, `Specific force not conserved across jump: M1=${M1}, M2=${M2}`);
  // Energy dissipation identity: E1 - E2 === (y2 - y1)^3 / (4*y1*y2)
  const E1 = y1 + (q / y1) ** 2 / (2 * G);
  const E2 = y2 + (q / y2) ** 2 / (2 * G);
  assert.ok(Math.abs((E1 - E2) - dE) < 1e-6);

  // Subcritical entry (Fr1 < 1) must produce zero jump (y2 === y1, dE === 0)
  const noJump = calcWaterEnvLab('hydrology_structures', { y1_jump_m: 1.5, v1_jump_mps: 1.0 });
  assert.equal(getRes(noJump, 'y2'), 1.5);
  assert.equal(getRes(noJump, 'dE'), 0);

  // 2) Streeter-Phelps DO Sag: exact L'Hopital continuity as kr -> kd and stationary dD/dt = 0 at t = tc
  const baseBod = {
    BOD5_mgL: 25,
    k_bod_d: 0.23,
    k_d_d: 0.35,
    DO_sat_mgL: 9.0,
    DO0_mgL: 7.5,
    t_travel_d: 1.5,
    BOD_out_mgL: 5,
  };
  const spEqual = calcWaterEnvLab('wastewater_bod', { ...baseBod, k_r_d: 0.35 });
  const spNear = calcWaterEnvLab('wastewater_bod', { ...baseBod, k_r_d: 0.35001 });
  assert.ok(Math.abs(getRes(spEqual, 'tc') - getRes(spNear, 'tc')) < 1e-3, 'Streeter-Phelps tc discontinuity at kr=kd');
  assert.ok(Math.abs(getRes(spEqual, 'Dc') - getRes(spNear, 'Dc')) < 1e-3, 'Streeter-Phelps Dc discontinuity at kr=kd');

  // Verify tc is a genuine maximum of D(t) for standard kr != kd (kr = 0.65, kd = 0.28)
  const spStd = calcWaterEnvLab('wastewater_bod', { ...baseBod, k_d_d: 0.28, k_r_d: 0.65 });
  const tc = getRes(spStd, 'tc');
  const Dc = getRes(spStd, 'Dc');
  const spMinus = calcWaterEnvLab('wastewater_bod', { ...baseBod, k_d_d: 0.28, k_r_d: 0.65, t_travel_d: Math.max(0, tc - 0.05) });
  const spPlus = calcWaterEnvLab('wastewater_bod', { ...baseBod, k_d_d: 0.28, k_r_d: 0.65, t_travel_d: tc + 0.05 });
  const dMinus = 9.0 - getRes(spMinus, 'DOt');
  const dPlus = 9.0 - getRes(spPlus, 'DOt');
  assert.ok(Dc >= dMinus - 1e-6 && Dc >= dPlus - 1e-6, `Dc=${Dc} is not peak over [tc-0.05, tc+0.05]: (${dMinus}, ${dPlus})`);

  // 3) Domain rejection across modes
  assert.equal(calcWaterEnvLab('pipe_hydraulics', { D_mm: -100 }).ok, false);
  assert.equal(calcWaterEnvLab('open_channel', { S0_slope: 0 }).ok, false);
  assert.equal(calcWaterEnvLab('hydrology_structures', { C_runoff: 1.2 }).ok, false);
  assert.equal(calcWaterEnvLab('water_treatment', { P_mix_W: 0 }).ok, false);
  assert.equal(calcWaterEnvLab('wastewater_bod', { DO0_mgL: 10, DO_sat_mgL: 9 }).ok, false);
});
