import test from 'node:test';
import assert from 'node:assert/strict';
import { calcConcreteLab } from './concrete_calculator';
import type { CalcOutput } from '../mechanics/mechanics_calculators';

/**
 * Independent Analytical Benchmark & Boundary Verification Suite
 * Solver: Concrete Technology & Reinforced Concrete Engine (`concrete_calculator.ts`)
 *
 * Standards & Assumptions (SI: mm, m, MPa = N/mm², kN, kN·m, kg/m³):
 *  - ACI 211.1 absolute-volume mix proportioning (1.000 m³ mass/volume balance)
 *  - ACI 318-19 rectangular Whitney stress block (ε_cu = 0.003, Es = 200,000 MPa)
 *  - ACI 318-19 Table 22.2.2.4.3 β₁ and Table 21.2.2 φ transition (ε_ty to ε_ty + 0.003)
 *  - Sign convention for prestress fiber stress: + tension, - compression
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

test('Concrete Benchmark 1 (mix_design): ACI 211.1 exact absolute-volume closure and ACI 318 Ec / fr', () => {
  // f'c = 36 MPa => sqrt(36) = 6 => Ec = 28200 MPa, fr = 3.72 MPa
  // w/c = 0.50, Ww = 180 kg/m³ => Wc = 360 kg/m³
  // Vc = 360/3150, Vw = 0.180, Vca = 1000/2650, Vair = 0.02
  const out = calcConcreteLab('mix_design', {
    fc_MPa: 36,
    wc_ratio: 0.5,
    W_water_kg: 180,
    W_CA_kg: 1000,
    air_pct: 2.0,
    Gc: 3.15,
    G_CA: 2.65,
    G_FA: 2.65,
  });

  const Wc = getVal(out, 'W_cement');
  const Wfa = getVal(out, 'W_FA');
  const density = getVal(out, 'unit_wt');

  assertClose(Wc, 360, 1e-6, 'Cement mass W_c');
  assertClose(getVal(out, 'Ec'), 4700 * 6, 1e-6, 'ACI Ec = 4700*sqrt(fc)');
  assertClose(getVal(out, 'fr'), 0.62 * 6, 1e-6, 'ACI fr = 0.62*sqrt(fc)');
  assertClose(density, Wc + 180 + 1000 + Wfa, 1e-6, 'Unit weight mass balance');

  // Exact absolute volume conservation: Vc + Vw + Vca + Vfa + Vair === 1.000 m³
  const totalVol = Wc / 3150 + 180 / 1000 + 1000 / 2650 + Wfa / 2650 + 0.02;
  assertClose(totalVol, 1.0, 1e-9, 'Absolute volume conservation === 1.000 m³');

  // High w/c (> 0.55) durability warning triggers
  const highWc = calcConcreteLab('mix_design', { wc_ratio: 0.62 });
  assert.equal(highWc.ok, true);
  assert.ok(highWc.warningsEn.length > 0 && highWc.warningsFa.length > 0);
});

test('Concrete Benchmark 2 (rc_beam_flexure): Tension-controlled, β₁ cap, and over-reinforced strain compatibility', () => {
  // 2A: Under-reinforced tension-controlled beam: b=300, d=500, f'c=28 (β1=0.85), fy=400, As=1500 mm²
  // a = (1500 * 400) / (0.85 * 28 * 300) = 600000 / 7140 = 84.033613 mm
  // c = a / 0.85 = 98.863075 mm; eps_t = 0.003 * (500 - c)/c = 0.012172 >= 0.005 => phi = 0.90
  // Mn = 1500 * 400 * (500 - a/2) * 1e-6 = 274.7899 kN·m; phiMn = 247.3109 kN·m
  const tc = calcConcreteLab('rc_beam_flexure', {
    b_mm: 300,
    d_mm: 500,
    fc_MPa: 28,
    fy_MPa: 400,
    As_mm2: 1500,
    Mu_kNm: 200,
  });
  const aExp = (1500 * 400) / (0.85 * 28 * 300);
  const mnExp = (1500 * 400 * (500 - aExp / 2)) * 1e-6;
  assertClose(getVal(tc, 'a_mm'), aExp, 1e-4, 'Whitney depth a');
  assertClose(getVal(tc, 'phi'), 0.9, 1e-6, 'Tension-controlled φ = 0.90');
  assertClose(getVal(tc, 'Mn'), mnExp, 1e-3, 'Nominal moment Mn');
  assertClose(getVal(tc, 'phiMn'), 0.9 * mnExp, 1e-3, 'Design moment φMn');
  assertClose(getVal(tc, 'util'), 200 / (0.9 * mnExp), 1e-4, 'Utilization ratio');

  // 2B: Over-reinforced beam (compression-controlled, steel does NOT yield: fs < fy, φ = 0.65)
  // Verify exact horizontal force equilibrium Cc === Ts (0.85 * fc * a * b === As * Es * eps_t)
  const over = calcConcreteLab('rc_beam_flexure', {
    b_mm: 300,
    d_mm: 500,
    fc_MPa: 25,
    fy_MPa: 500,
    As_mm2: 7500,
    Mu_kNm: 400,
  });
  const aOver = getVal(over, 'a_mm');
  const epsOver = getVal(over, 'eps_t');
  const phiOver = getVal(over, 'phi');
  assert.ok(epsOver < 500 / 200000, 'Over-reinforced steel must remain elastic (ε_t < ε_y)');
  assertClose(phiOver, 0.65, 1e-6, 'Compression-controlled φ = 0.65');
  const Cc = 0.85 * 25 * aOver * 300;
  const Ts = 7500 * 200000 * epsOver;
  assertClose(Cc, Ts, 1.0, 'Over-reinforced internal equilibrium Cc === Ts (N)');

  // 2C: High-strength concrete β₁ = 0.65 floor check (f'c = 70 MPa >= 56 MPa)
  const hsc = calcConcreteLab('rc_beam_flexure', {
    b_mm: 300,
    d_mm: 500,
    fc_MPa: 70,
    fy_MPa: 400,
    As_mm2: 2000,
    Mu_kNm: 250,
  });
  const aHsc = (2000 * 400) / (0.85 * 70 * 300);
  const cHsc = aHsc / 0.65;
  const epsHscExp = 0.003 * ((500 - cHsc) / cHsc);
  assertClose(getVal(hsc, 'eps_t'), epsHscExp, 1e-5, 'High-strength concrete β₁ = 0.65 floor');
});

test('Concrete Benchmark 3 (rc_beam_shear): ACI 318 Vc, spacing tier transition, and Vs,max section cap', () => {
  // bw = 300, d = 500, f'c = 25 MPa (sqrt = 5), fyt = 400, Av = 157 mm² (2-leg Ø10)
  // Vc = 0.17 * 5 * 300 * 500 * 1e-3 = 127.5 kN; phiVc = 95.625 kN
  // Vs_thresh = 0.33 * 5 * 300 * 500 * 1e-3 = 247.5 kN
  // Vs_max = 0.66 * 5 * 300 * 500 * 1e-3 = 495.0 kN
  const lowShear = calcConcreteLab('rc_beam_shear', {
    b_mm: 300,
    d_mm: 500,
    fc_MPa: 25,
    fy_MPa: 400,
    Vu_kN: 200,
    Av_mm2: 157,
  });
  assertClose(getVal(lowShear, 'Vc'), 127.5, 1e-4, 'Vc = 0.17*sqrt(fc)*bw*d');
  assertClose(getVal(lowShear, 'phiVc'), 95.625, 1e-4, 'phiVc = 0.75*Vc');
  assertClose(getVal(lowShear, 'Vs_req'), 200 / 0.75 - 127.5, 1e-3, 'Vs_req');
  assertClose(getVal(lowShear, 's_max_code'), 250, 1e-4, 'Low shear s_max = min(d/2, 600) = 250 mm');

  // High shear crossing 0.33*sqrt(fc)*bw*d => s_max drops to min(d/4, 300) = 125 mm
  const highShear = calcConcreteLab('rc_beam_shear', {
    b_mm: 300,
    d_mm: 500,
    fc_MPa: 25,
    fy_MPa: 400,
    Vu_kN: 360, // Vu/0.75 - 127.5 = 352.5 > 247.5
    Av_mm2: 157,
  });
  assertClose(getVal(highShear, 's_max_code'), 125, 1e-4, 'High shear s_max = min(d/4, 300) = 125 mm');

  // Crushing cap exceeded (Vs > 495 kN) triggers critical warning
  const crushShear = calcConcreteLab('rc_beam_shear', {
    b_mm: 300,
    d_mm: 500,
    fc_MPa: 25,
    fy_MPa: 400,
    Vu_kN: 500, // Vs_req = 539.17 > 495
    Av_mm2: 157,
  });
  assert.ok(crushShear.warningsEn.some((w) => w.includes('CRITICAL')));
});

test('Concrete Benchmark 4 (rc_column_pm): Balanced point exactness & pure axial squash asymptotic invariant', () => {
  // Symmetric column b=400, h=400, d'=60 (d=340), f'c=35, fy=400, Ast=3200 mm²
  // Balanced depth c_b = (600 / (600 + 400)) * 340 = 0.6 * 340 = 204 mm
  // At c = c_b: eps_t = 0.002 = eps_y => phi === 0.65
  const bal = calcConcreteLab('rc_column_pm', {
    b_mm: 400,
    h_mm: 400,
    dPrime_mm: 60,
    fc_MPa: 35,
    fy_MPa: 400,
    Ast_mm2: 3200,
    c_na_mm: 204,
  });
  assertClose(getVal(bal, 'c_bal'), 204, 1e-5, 'Balanced depth c_b');
  const P0_exp = (0.85 * 35 * (400 * 400 - 3200) + 400 * 3200) * 1e-3;
  assertClose(getVal(bal, 'P0'), P0_exp, 1e-2, 'Pure axial squash P_0');
  assertClose(getVal(bal, 'phiPn_cap'), 0.8 * 0.65 * P0_exp, 1e-2, 'ACI tied column cap 0.80*0.65*P_0');

  // Asymptotic pure-compression invariant: as c -> very large (1e6 mm), a = h, Pn === P0, Mn === 0, phiPn === 0.80*0.65*P0
  const squash = calcConcreteLab('rc_column_pm', {
    b_mm: 400,
    h_mm: 400,
    dPrime_mm: 60,
    fc_MPa: 35,
    fy_MPa: 400,
    Ast_mm2: 3200,
    c_na_mm: 1e6,
  });
  assertClose(getVal(squash, 'Pn'), P0_exp, 1e-2, 'Asymptotic c -> ∞ recovers Pn === P_0');
  assertClose(getVal(squash, 'Mn'), 0, 1e-2, 'Asymptotic c -> ∞ recovers Mn === 0');
  assertClose(getVal(squash, 'phiPn'), 0.8 * 0.65 * P0_exp, 1e-2, 'ACI axial cap governs at pure compression');
});

test('Concrete Benchmark 5 (rc_anchorage_service): Development length, creep multiplier, and prestress kern point', () => {
  // Prestress kern point identity for rectangular equivalent section:
  // If Ac = 300 * 600 = 180,000 mm² and Ig = 300 * 600^3 / 12 = 5400e6 mm⁴ => h_eq = 600 mm, kern e_p = h/6 = 100 mm
  // At e_p = 100 mm: sigma_top = -P/Ac + P*(h/6)*(h/2)/(Ac*h²/12) === 0 MPa EXACTLY!
  //                  sigma_bot = -2*P/Ac
  const out = calcConcreteLab('rc_anchorage_service', {
    db_mm: 16, // <= 19 mm => psi_s = 0.8
    fc_MPa: 36,
    fy_MPa: 400,
    psi_t: 1.0,
    psi_e: 1.0,
    confinement: 3.5, // must be capped at 2.5 per ACI 318
    Ig_1e6mm4: 5400,
    L_span_m: 6,
    w_ser_kNm: 20,
    xi_time: 2.0,
    rho_prime: 0.01, // lambda_delta = 2.0 / (1 + 0.5) = 4/3
    Pi_kN: 900,
    ep_mm: 100, // exact kern point h/6
    Ac_mm2: 180000,
  });

  const ldExp = Math.max(300, ((400 * 1.0 * 1.0 * 0.8) / (1.1 * 6 * 2.5)) * 16);
  assertClose(getVal(out, 'ld'), ldExp, 1e-4, 'ACI development length with psi_s=0.8 & conf cap=2.5');
  assertClose(getVal(out, 'lap_B'), 1.3 * ldExp, 1e-4, 'Class B lap splice = 1.3 * l_d');
  assertClose(getVal(out, 'lambda_delta'), 2.0 / 1.5, 1e-6, 'Long-term multiplier λ_Δ');
  assertClose(getVal(out, 'sigma_top'), 0, 1e-6, 'Kern eccentricity e_p = h/6 gives exact zero top stress');
  assertClose(getVal(out, 'sigma_bot'), (-2 * 900e3) / 180000, 1e-6, 'Kern eccentricity gives -2P/Ac bottom stress');
});

test('Concrete Boundary Guards: Rejects non-finite and out-of-domain inputs across all 5 modes', () => {
  assert.equal(calcConcreteLab('mix_design', { wc_ratio: 0.15 }).ok, false);
  assert.equal(calcConcreteLab('mix_design', { W_CA_kg: 3000 }).ok, false); // leaves V_FA <= 0.05
  assert.equal(calcConcreteLab('rc_beam_flexure', { fc_MPa: Number.NaN }).ok, false);
  assert.equal(calcConcreteLab('rc_beam_flexure', { As_mm2: 0 }).ok, false);
  assert.equal(calcConcreteLab('rc_beam_shear', { Vu_kN: -10 }).ok, false);
  assert.equal(calcConcreteLab('rc_column_pm', { h_mm: 120, dPrime_mm: 60 }).ok, false); // h <= 2d'+20
  assert.equal(calcConcreteLab('rc_anchorage_service', { confinement: 0.4 }).ok, false);
});
