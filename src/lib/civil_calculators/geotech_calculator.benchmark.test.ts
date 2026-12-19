import test from 'node:test';
import assert from 'node:assert/strict';
import { calcGeotechLab } from './geotech_calculator';
import type { CalcOutput } from '../mechanics/mechanics_calculators';

/**
 * Independent Analytical Benchmark & Boundary Verification Suite
 * Solver: Geotechnical & Foundation Engineering Engine (`geotech_calculator.ts`)
 *
 * Standards & Assumptions (SI: kN, m, kPa = kN/m², kN/m³, mm, yr; γ_w = 9.81 kN/m³):
 *  - Three-phase soil mechanics identities (Das, Principles of Geotechnical Engineering)
 *  - Terzaghi 1D consolidation (NC / OC-1 / OC-2 regimes, Casagrande/Terzaghi T_v-U relation)
 *  - Rankine lateral earth pressure (tension crack truncation + hydrostatic water separation)
 *  - Prandtl-Reissner (N_c, N_q) & Vesic (N_γ) bearing capacity with Terzaghi shape factors
 */

const GAMMA_W = 9.81;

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

test('Geotech Benchmark 1 (phase_uscs): Exact three-phase invariants & Casagrande USCS classification', () => {
  // Gs = 2.70, e = 0.80, w = 20% => n = 0.8/1.8 = 44.444%, Sr = (0.20*2.70)/0.80 = 67.5%
  // gamma_d = 2.70*9.81/1.8 = 14.715 kN/m³; gamma_sat = (2.70+0.80)*9.81/1.8 = 19.075 kN/m³
  // Exact phase identity: gamma_sat - gamma_d === n * gamma_w
  // Exact submerged identity: gamma_sub === (Gs - 1) * gamma_w / (1 + e)
  const out = calcGeotechLab('phase_uscs', {
    Gs: 2.7,
    e: 0.8,
    w_pct: 20,
    LL: 60,
    PL: 25, // PI = 35 >= PI_A = 0.73*(60-20) = 29.2 => CH
  });

  const n = getVal(out, 'n_pct') / 100;
  const gammaD = getVal(out, 'gamma_d');
  const gammaSat = getVal(out, 'gamma_sat');
  const gammaSub = getVal(out, 'gamma_sub');

  assertClose(n, 0.8 / 1.8, 1e-6, 'Porosity n = e/(1+e)');
  assertClose(getVal(out, 'Sr_pct'), 67.5, 1e-5, 'Degree of saturation S_r = w*Gs/e');
  assertClose(gammaSat - gammaD, n * GAMMA_W, 1e-6, 'Identity: γ_sat - γ_d === n*γ_w');
  assertClose(gammaSub, ((2.7 - 1) * GAMMA_W) / 1.8, 1e-6, 'Identity: γ′ === (Gs-1)γ_w/(1+e)');
  assert.ok(out.warningsEn.some((w) => w.includes('CH (High-Plasticity Clay)')));

  // Oversaturated inconsistent (w, e, Gs) triggers physical warning (Sr > 100%)
  const overSat = calcGeotechLab('phase_uscs', { Gs: 2.7, e: 0.5, w_pct: 25, LL: 30, PL: 24 });
  assert.ok(getVal(overSat, 'Sr_pct') > 100);
  assert.ok(overSat.warningsEn.some((w) => w.includes('exceeds 100%')));
  assert.ok(overSat.warningsEn.some((w) => w.includes('ML')));
});

test('Geotech Benchmark 2 (effective_stress): Terzaghi σ′_v = σ_v - u & critical quicksand gradient i_cr', () => {
  // q = 25 kPa, H1 = 2.0 m (γ1 = 17.0), H2 = 5.0 m (γ_sat = 20.0), Gs = 2.65, e = 0.65
  // σ_v = 25 + 17*2 + 20*5 = 159.0 kPa; u = 9.81*5 = 49.05 kPa; σ'_v = 109.95 kPa
  // i_cr = (2.65 - 1) / (1 + 0.65) === 1.000 EXACTLY!
  const out = calcGeotechLab('effective_stress', {
    q_kPa: 25,
    H1_m: 2.0,
    gamma1_kNm3: 17.0,
    H2_m: 5.0,
    gammaSat_kNm3: 20.0,
    Gs: 2.65,
    e: 0.65,
  });

  assertClose(getVal(out, 'sigma_v'), 159.0, 1e-6, 'Total vertical stress σ_v');
  assertClose(getVal(out, 'u_pore'), 49.05, 1e-6, 'Hydrostatic pore pressure u');
  assertClose(getVal(out, 'sigma_eff'), 109.95, 1e-6, 'Effective vertical stress σ′_v');
  assertClose(getVal(out, 'i_cr'), 1.0, 1e-9, 'Exact critical hydraulic gradient i_cr = 1.0');
});

test('Geotech Benchmark 3 (consolidation): NC/OC-1/OC-2 regime continuity & double-vs-single drainage 4x scaling', () => {
  const base = {
    H_clay_m: 4.0,
    e0: 1.0,
    Cc: 0.4,
    Cs: 0.08,
    sigma0_kPa: 100,
    Cv_m2yr: 2.0,
    t_yr: 1.0,
  };

  // 3A: Normally Consolidated (sigma_p = sigma0 = 100, dSigma = 100 => ratio = 2 => log10(2))
  // Sc_ult = (0.4 * 4.0 / 2.0) * log10(2) * 1000 = 800 * 0.30103 = 240.824 mm
  const nc = calcGeotechLab('consolidation', { ...base, sigmaP_kPa: 100, deltaSigma_kPa: 100, drainage: 'double' });
  assertClose(getVal(nc, 'Sc_ult'), 800 * Math.log10(2), 1e-3, 'NC ultimate settlement');

  // 3B: OC-1 vs OC-2 continuity at σ′_0 + Δσ === σ′_p (σ′_p = 150, Δσ = 50 - ε vs 50 + ε)
  const oc1Edge = calcGeotechLab('consolidation', { ...base, sigmaP_kPa: 150, deltaSigma_kPa: 50 - 1e-4, drainage: 'double' });
  const oc2Edge = calcGeotechLab('consolidation', { ...base, sigmaP_kPa: 150, deltaSigma_kPa: 50 + 1e-4, drainage: 'double' });
  assertClose(getVal(oc1Edge, 'Sc_ult'), getVal(oc2Edge, 'Sc_ult'), 1e-2, 'Continuity across preconsolidation pressure σ′_p');

  // 3C: Single drainage (H_dr = H) takes EXACTLY 4x longer than double drainage (H_dr = H/2)
  const single = calcGeotechLab('consolidation', { ...base, sigmaP_kPa: 100, deltaSigma_kPa: 100, drainage: 'single' });
  assertClose(getVal(single, 't90'), 4 * getVal(nc, 't90'), 1e-6, 'Single drainage t_90 === 4 * double drainage t_90');

  // 3D: Boundary times t = 0 => U = 0%; very large t => U capped at 99.99%
  const t0 = calcGeotechLab('consolidation', { ...base, sigmaP_kPa: 100, deltaSigma_kPa: 100, t_yr: 0 });
  const tInf = calcGeotechLab('consolidation', { ...base, sigmaP_kPa: 100, deltaSigma_kPa: 100, t_yr: 500 });
  assertClose(getVal(t0, 'U_pct'), 0, 1e-9, 't = 0 gives U = 0%');
  assertClose(getVal(tInf, 'U_pct'), 99.99, 1e-4, 'Large t approaches 100% consolidation');
});

test('Geotech Benchmark 4 (lateral_earth): Rankine Ka*Kp === 1, dry triangle z̄ = H/3, surcharge & cohesive tension crack', () => {
  // 4A: Dry cohesionless backfill (φ = 30° => Ka = 1/3, Kp = 3, K0 = 0.5), H = 6 m, γ = 18 kN/m³, q = 0, c = 0
  // Pa = 0.5 * (1/3) * 18 * 36 = 108 kN/m; center of pressure z_bar = H/3 = 2.0 m
  const dry = calcGeotechLab('lateral_earth', {
    H_wall_m: 6.0,
    phi_deg: 30,
    c_kPa: 0,
    gamma_kNm3: 18.0,
    q_kPa: 0,
    GWT_depth_m: 6.0,
  });
  const Ka = getVal(dry, 'Ka');
  const Kp = getVal(dry, 'Kp');
  assertClose(Ka, 1 / 3, 1e-6, 'Rankine Ka(30°) = 1/3');
  assertClose(Kp, 3.0, 1e-6, 'Rankine Kp(30°) = 3');
  assertClose(Ka * Kp, 1.0, 1e-9, 'Exact Rankine identity Ka * Kp === 1');
  assertClose(getVal(dry, 'K0'), 0.5, 1e-6, 'Jaky K0(30°) = 1 - sin(30°) = 0.5');
  assertClose(getVal(dry, 'Pa_total'), 108.0, 1e-4, 'Dry active thrust Pa = 0.5*Ka*γ*H²');
  assertClose(getVal(dry, 'z_bar'), 2.0, 1e-5, 'Triangular diagram resultant z̄ = H/3');

  // 4B: Cohesive undrained clay (φ = 0 => Ka = Kp = 1.0), c = 20 kPa, γ = 20 kN/m³, H = 6 m, q = 0
  // Tension crack depth z_c = 2c/γ = 2.0 m; active positive triangle from z=2 to z=6 (height 4 m, base σ_a = 20*6 - 40 = 80 kPa)
  // Pa = 0.5 * 80 * 4 = 160 kN/m; resultant height z_bar = 4/3 = 1.3333 m above base
  const clay = calcGeotechLab('lateral_earth', {
    H_wall_m: 6.0,
    phi_deg: 0,
    c_kPa: 20,
    gamma_kNm3: 20.0,
    q_kPa: 0,
    GWT_depth_m: 6.0,
  });
  assertClose(getVal(clay, 'Ka'), 1.0, 1e-9, 'Undrained φ = 0 => Ka = 1');
  assertClose(getVal(clay, 'Pa_total'), 160.0, 1e-4, 'Cohesive active thrust ignoring tension crack');
  assertClose(getVal(clay, 'z_bar'), 4 / 3, 1e-4, 'Cohesive active resultant at (H - z_c)/3');

  // 4C: Submerged wall (GWT at ground surface z = 0) adds hydrostatic Pw = 0.5 * 9.81 * H²
  const wet = calcGeotechLab('lateral_earth', {
    H_wall_m: 4.0,
    phi_deg: 30,
    c_kPa: 0,
    gamma_kNm3: 19.81, // γ' = 10.0 kN/m³ exact
    q_kPa: 0,
    GWT_depth_m: 0,
  });
  const pwExp = 0.5 * GAMMA_W * 16;
  const paSoilExp = 0.5 * (1 / 3) * 10.0 * 16;
  assertClose(getVal(wet, 'Pw'), pwExp, 1e-4, 'Hydrostatic thrust Pw');
  assertClose(getVal(wet, 'Pa_total'), paSoilExp + pwExp, 1e-3, 'Total submerged thrust Pa′ + Pw');
});

test('Geotech Benchmark 5 (bearing_capacity): Prandtl undrained clay (φ=0) & classic φ=30° Prandtl-Vesic factors', () => {
  // 5A: Undrained clay φ = 0°, strip footing B=2m, Df=1m, γ=18, c=50 kPa, FS=2.5
  // Exact Prandtl: Nc = π + 2 = 5.14159265, Nq = 1.0, Nγ = 0.0
  // q_u = 50*(π+2) + 18*1 = 275.0796 kPa; q_allow_net = (q_u - 18)/2.5 + 18
  const clayStrip = calcGeotechLab('bearing_capacity', {
    shape: 'strip',
    B_m: 2.0,
    Df_m: 1.0,
    gamma_kNm3: 18.0,
    phi_deg: 0,
    c_kPa: 50,
    FS: 2.5,
  });
  const quClayExp = 50 * (Math.PI + 2) + 18;
  assertClose(getVal(clayStrip, 'Nc'), Math.PI + 2, 1e-6, 'Prandtl Nc(0°) = π + 2');
  assertClose(getVal(clayStrip, 'Nq'), 1.0, 1e-6, 'Prandtl Nq(0°) = 1');
  assertClose(getVal(clayStrip, 'Ngamma'), 0.0, 1e-6, 'Vesic Nγ(0°) = 0');
  assertClose(getVal(clayStrip, 'q_ult'), quClayExp, 1e-3, 'Undrained clay strip q_u');
  assertClose(getVal(clayStrip, 'q_allow_net'), (quClayExp - 18) / 2.5 + 18, 1e-3, 'Net allowable bearing identity');

  // 5B: Standard φ = 30° textbook factors: Nq = 18.4011, Nc = 30.1396, Nγ = 22.4024
  const sandSquare = calcGeotechLab('bearing_capacity', {
    shape: 'square',
    B_m: 2.0,
    Df_m: 1.0,
    gamma_kNm3: 18.0,
    phi_deg: 30,
    c_kPa: 0,
    FS: 3.0,
  });
  const phi30 = Math.PI / 6;
  const nqExp = Math.exp(Math.PI * Math.tan(phi30)) * Math.pow(Math.tan(Math.PI / 4 + phi30 / 2), 2);
  const ncExp = (nqExp - 1) / Math.tan(phi30);
  const ngExp = 2 * (nqExp + 1) * Math.tan(phi30);
  assertClose(getVal(sandSquare, 'Nq'), nqExp, 1e-3, 'Prandtl-Reissner Nq(30°)');
  assertClose(getVal(sandSquare, 'Nc'), ncExp, 1e-3, 'Prandtl Nc(30°)');
  assertClose(getVal(sandSquare, 'Ngamma'), ngExp, 1e-3, 'Vesic Nγ(30°)');
  // Square shape factor s_gamma = 0.8 => q_u = 18*1*Nq + 0.8 * 0.5 * 18 * 2 * Ngamma
  const quSqExp = 18 * nqExp + 0.8 * 0.5 * 18 * 2 * ngExp;
  assertClose(getVal(sandSquare, 'q_ult'), quSqExp, 1e-2, 'Square footing q_u');
  assertClose(getVal(sandSquare, 'Q_allow'), (quSqExp / 3.0) * 4.0, 1e-2, 'Square footing total Q_allow = q_all * B²');
});

test('Geotech Boundary Guards: Rejects non-finite and out-of-range inputs across all 5 modes', () => {
  assert.equal(calcGeotechLab('phase_uscs', { e: 0 }).ok, false);
  assert.equal(calcGeotechLab('phase_uscs', { Gs: Number.NaN }).ok, false);
  assert.equal(calcGeotechLab('effective_stress', { Gs: 0.9 }).ok, false);
  assert.equal(calcGeotechLab('consolidation', { Cv_m2yr: 0 }).ok, false);
  assert.equal(calcGeotechLab('lateral_earth', { phi_deg: 55 }).ok, false);
  assert.equal(calcGeotechLab('bearing_capacity', { FS: 0.8 }).ok, false);
  assert.equal(calcGeotechLab('bearing_capacity', { phi_deg: 49 }).ok, false);
});
