import test from 'node:test';
import assert from 'node:assert/strict';
import { calcSteelLab } from './steel_calculator';
import type { CalcOutput } from '../mechanics/mechanics_calculators';

/**
 * Independent Analytical Benchmark & Boundary Verification Suite
 * Solver: Structural Steel Design & Connections Engine (`steel_calculator.ts`)
 *
 * Standards & Assumptions (SI: mm, m, MPa = N/mm², kN, kN·m):
 *  - AISC 360-22 LRFD:
 *    - Chapter D (Tension): φ_t = 0.90 yielding, φ_t = 0.75 fracture & J4-5 block shear
 *    - Chapter E (Compression): φ_c = 0.90, inelastic/elastic boundary KL/r = 4.71√(E/Fy)
 *    - Chapter F (Flexure F2): φ_b = 0.90, exact L_p, L_r, Zone 1/2/3 LTB continuity
 *    - Chapter G (Shear G2.1): compact web φ_v = 1.0 vs stiffened/unstiffened C_v1
 *    - Chapter J (Bolts & Fillet Welds) & Chapter I (Composite Columns I2)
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

test('Steel Benchmark 1 (tension_member): AISC D2 yielding, fracture & J4-5 block shear governing', () => {
  // Fy = 250 MPa, Fu = 400 MPa, Ag = 3000 mm², t = 10 mm, 2 bolts d=20 mm (dEff = 22 mm), U = 0.85
  // An = 3000 - 2*22*10 = 2560 mm²; Ae = 0.85 * 2560 = 2176 mm²
  // phiYield = 0.90 * 250 * 3000 * 1e-3 = 675.0 kN
  // phiRupt  = 0.75 * 400 * 2176 * 1e-3 = 652.8 kN
  // Block shear with small shear/tension planes so it governs:
  // Agv = 1400, Anv = 1000, Ant = 500, Ubs = 1.0:
  // Rn1 = (0.60*400*1000 + 400*500)*1e-3 = 440 kN; Rn2 = (0.60*250*1400 + 400*500)*1e-3 = 410 kN
  // phiBlock = 0.75 * 410 = 307.5 kN (governs!)
  const out = calcSteelLab('tension_member', {
    Fy_MPa: 250,
    Fu_MPa: 400,
    Ag_mm2: 3000,
    t_plate_mm: 10,
    n_bolts_sec: 2,
    d_bolt_mm: 20,
    U_lag: 0.85,
    Agv_mm2: 1400,
    Anv_mm2: 1000,
    Ant_mm2: 500,
    Ubs: 1.0,
    Tu_kN: 300,
  });

  assertClose(getVal(out, 'An'), 2560, 1e-6, 'Net area A_n');
  assertClose(getVal(out, 'Ae'), 2176, 1e-6, 'Effective net area A_e');
  assertClose(getVal(out, 'phiYield'), 675.0, 1e-6, 'Gross yielding capacity');
  assertClose(getVal(out, 'phiRupt'), 652.8, 1e-6, 'Net fracture capacity');
  assertClose(getVal(out, 'phiBlock'), 307.5, 1e-6, 'Block shear capacity');
  assertClose(getVal(out, 'phiGov'), 307.5, 1e-6, 'Governing capacity = block shear');
  assert.ok(out.warningsEn.some((w) => w.includes('Block shear')));
});

test('Steel Benchmark 2 (compression_member): AISC E3 inelastic/elastic transition continuity & local buckling warning', () => {
  // Fy = 250 MPa, E = 200 GPa => transition slenderness λ_c = 4.71 * sqrt(200000 / 250) = 133.2189
  // Check exact continuity across λ_c - ε (inelastic) vs λ_c + ε (elastic)
  const rMin = 50; // mm
  const lambdaCrit = 4.71 * Math.sqrt(200000 / 250);
  const klJustBelow = ((lambdaCrit - 0.01) * rMin) / 1000;
  const klJustAbove = ((lambdaCrit + 0.01) * rMin) / 1000;

  const inel = calcSteelLab('compression_member', {
    Fy_MPa: 250,
    Fu_MPa: 400,
    E_GPa: 200,
    Ag_mm2: 10000,
    KL_m: klJustBelow,
    r_min_mm: rMin,
    bf_mm: 200,
    tf_mm: 15,
    Pu_kN: 500,
  });
  const elas = calcSteelLab('compression_member', {
    Fy_MPa: 250,
    Fu_MPa: 400,
    E_GPa: 200,
    Ag_mm2: 10000,
    KL_m: klJustAbove,
    r_min_mm: rMin,
    bf_mm: 200,
    tf_mm: 15,
    Pu_kN: 500,
  });

  const fcrBelow = getVal(inel, 'Fcr');
  const fcrAbove = getVal(elas, 'Fcr');
  assert.ok(Math.abs(fcrBelow - fcrAbove) / fcrBelow < 0.002, `AISC E3 curve must be continuous across 4.71√(E/Fy): ${fcrBelow} vs ${fcrAbove}`);

  // Slender flange (bf / (2*tf) = 300 / 16 = 18.75 > 0.56*sqrt(800) = 15.84) + KL/r > 200 warnings
  const slender = calcSteelLab('compression_member', {
    Fy_MPa: 250,
    Fu_MPa: 400,
    E_GPa: 200,
    Ag_mm2: 6000,
    KL_m: 11.0,
    r_min_mm: 50, // KL/r = 220 > 200
    bf_mm: 300,
    tf_mm: 8,
    Pu_kN: 200,
  });
  assert.ok(slender.warningsEn.some((w) => w.includes('200')));
  assert.ok(slender.warningsEn.some((w) => w.includes('Flange width-thickness')));
});

test('Steel Benchmark 3 (beam_ltb): Exact AISC F2 continuity across Lp and Lr + Cb cap at Mp + G2.1 web shear', () => {
  const baseBeam = {
    Fy_MPa: 345,
    Fu_MPa: 450,
    E_GPa: 200,
    Zx_1e3mm3: 1000, // Mp = 345 kN·m
    Sx_1e3mm3: 880,  // Mr = 0.7*345*880*1e-3 = 212.52 kN·m
    ry_mm: 40,
    J_1e3mm4: 500,
    ho_mm: 340,
    rts_mm: 47,
    Cb: 1.0,
    d_beam_mm: 360,
    tw_mm: 8.0,
    Mu_kNm: 150,
  };

  // Probe Lp and Lr from Zone 1 run
  const z1 = calcSteelLab('beam_ltb', { ...baseBeam, Lb_m: 1.0 });
  const Mp = getVal(z1, 'Mp');
  const Lp = getVal(z1, 'Lp');
  const Lr = getVal(z1, 'Lr');
  assertClose(Mp, 345.0, 1e-6, 'Plastic moment Mp = Fy*Zx');
  assertClose(getVal(z1, 'Mn'), Mp, 1e-6, 'Zone 1 Mn === Mp');
  assert.ok(Lr > Lp, 'Lr must strictly exceed Lp');

  // Continuity across L_p
  const atLpMinus = calcSteelLab('beam_ltb', { ...baseBeam, Lb_m: Lp - 1e-4 });
  const atLpPlus = calcSteelLab('beam_ltb', { ...baseBeam, Lb_m: Lp + 1e-4 });
  assertClose(getVal(atLpMinus, 'Mn'), getVal(atLpPlus, 'Mn'), 0.05, 'Continuity at L_p');

  // Continuity across L_r (must equal Mr = 0.7 * Fy * Sx = 212.52 kN·m within AISC F2-6's 1.95/6.76 rounding ~0.094%)
  const MrExp = 0.7 * 345 * 880 * 1e-3;
  const atLrMinus = calcSteelLab('beam_ltb', { ...baseBeam, Lb_m: Lr - 1e-4 });
  const atLrPlus = calcSteelLab('beam_ltb', { ...baseBeam, Lb_m: Lr + 1e-4 });
  assertClose(getVal(atLrMinus, 'Mn'), MrExp, 0.05, 'Zone 2 approaches M_r at L_r');
  assertClose(getVal(atLrPlus, 'Mn'), MrExp, 0.35, 'Zone 3 matches M_r at L_r within AISC F2-6 0.15% rounding');

  // High Cb in Zone 2 must NEVER exceed M_p
  const highCb = calcSteelLab('beam_ltb', { ...baseBeam, Lb_m: (Lp + Lr) / 2, Cb: 2.2 });
  assertClose(getVal(highCb, 'Mn'), Mp, 1e-6, 'C_b uplift capped strictly at M_p');

  // Non-compact slender web (d/tw = 700 / 6 = 116.7 > 2.24*sqrt(200000/345) = 53.9) drops phiV to 0.90 and Cv1 < 1
  const slenderWeb = calcSteelLab('beam_ltb', { ...baseBeam, Lb_m: 1.0, d_beam_mm: 700, tw_mm: 6.0 });
  assert.ok(slenderWeb.warningsEn.some((w) => w.includes('Web slenderness')));
  const fullCompactVn = 1.0 * 0.6 * 345 * 700 * 6 * 1e-3;
  assert.ok(getVal(slenderWeb, 'phiVn') < 0.9 * fullCompactVn, 'Slender web must apply Cv1 < 1 reduction');
});

test('Steel Benchmark 4 (bolted_weld): Exact AISC J3 bolt shear/bearing and J2-4 fillet weld', () => {
  // 4 M20 bolts (Ab = pi*100 = 314.159 mm²), Fnv = 400 MPa, 2 shear planes:
  // phiBoltShear = 0.75 * 2 * 400 * (100*pi) * 1e-3 = 188.4956 kN
  // t = 10 mm, Lc = 25 mm, Fu = 400 MPa:
  // Bearing = 0.75 * min(1.2*25*10*400, 2.4*20*10*400) * 1e-3 = 0.75 * 120 = 90.0 kN (governs!)
  // Group of 4 bolts = 360.0 kN
  // Fillet weld: Fexx = 480 MPa, w = 8 mm, te = 0.7071*8 = 5.6568 mm, Lw = 200 mm:
  // phiWeld = 0.75 * 0.60 * 480 * 5.6568 * 200 * 1e-3 = 244.3738 kN
  const out = calcSteelLab('bolted_weld', {
    Fy_MPa: 240,
    Fu_MPa: 400,
    d_bolt_mm: 20,
    Fnv_MPa: 400,
    shear_planes: 2,
    N_bolts_tot: 4,
    t_plate_mm: 10,
    Lc_mm: 25,
    Fexx_MPa: 480,
    w_weld_mm: 8,
    L_weld_mm: 200,
    Pu_kN: 200,
  });

  assertClose(getVal(out, 'phiBoltShear'), 0.75 * 2 * 400 * Math.PI * 0.1, 1e-3, 'Single bolt double shear');
  assertClose(getVal(out, 'phiBoltBear'), 90.0, 1e-5, 'Single bolt tearout bearing');
  assertClose(getVal(out, 'phiBoltGroup'), 360.0, 1e-4, '4-bolt group governed by bearing');
  assertClose(getVal(out, 'phiWeld'), 0.75 * 0.6 * 480 * 0.7071 * 8 * 200 * 1e-3, 1e-3, 'Fillet weld AISC J2-4');
  assert.ok(out.warningsEn.some((w) => w.includes('Plate bearing/tearout governs')));
});

test('Steel Benchmark 5 (composite_plate): Stiffened vs unstiffened kv & AISC I2 composite column', () => {
  // Unstiffened (a/hw = 4.0 > 3.0) => kv === 5.34
  const unstiff = calcSteelLab('composite_plate', {
    Fy_MPa: 345,
    Fu_MPa: 450,
    E_GPa: 200,
    hw_mm: 1000,
    tw_mm: 10,
    a_stiff_mm: 4000,
    bf_mm: 350,
    tf_mm: 20,
    fc_MPa: 36,
    As_comp_mm2: 10000,
    Ac_mm2: 150000,
    Is_1e6mm4: 200,
    Ic_1e6mm4: 3000,
  });
  assertClose(getVal(unstiff, 'kv'), 5.34, 1e-6, 'Unstiffened web kv = 5.34');

  // Stiffened (a/hw = 1.0 <= 3.0) => kv = 5 + 5/1² = 10.0 => higher Cv1 & shear capacity
  const stiff = calcSteelLab('composite_plate', {
    Fy_MPa: 345,
    Fu_MPa: 450,
    E_GPa: 200,
    hw_mm: 1000,
    tw_mm: 10,
    a_stiff_mm: 1000,
    bf_mm: 350,
    tf_mm: 20,
    fc_MPa: 36,
    As_comp_mm2: 10000,
    Ac_mm2: 150000,
    Is_1e6mm4: 200,
    Ic_1e6mm4: 3000,
  });
  assertClose(getVal(stiff, 'kv'), 10.0, 1e-6, 'Stiffened panel a/hw = 1 => kv = 10.0');
  assert.ok(getVal(stiff, 'phiVn_pg') >= getVal(unstiff, 'phiVn_pg'));

  // Composite column exact P_no = Fy*As + 0.85*fc*Ac
  const pnoExp = (345 * 10000 + 0.85 * 36 * 150000) * 1e-3;
  assertClose(getVal(stiff, 'Pno_comp'), pnoExp, 1e-3, 'AISC I2 squash load P_no');
});

test('Steel Boundary Guards: Rejects invalid material, negative/zero geometry, and NaN inputs', () => {
  assert.equal(calcSteelLab('tension_member', { Fy_MPa: 400, Fu_MPa: 350 }).ok, false); // Fu < Fy
  assert.equal(calcSteelLab('tension_member', { Ag_mm2: 100, t_plate_mm: 10, n_bolts_sec: 2, d_bolt_mm: 20 }).ok, false); // An <= 0
  assert.equal(calcSteelLab('compression_member', { KL_m: 0 }).ok, false);
  assert.equal(calcSteelLab('beam_ltb', { Cb: 0.9 }).ok, false); // Cb < 1.0
  assert.equal(calcSteelLab('bolted_weld', { N_bolts_tot: 0 }).ok, false);
  assert.equal(calcSteelLab('composite_plate', { fc_MPa: Number.NaN }).ok, false);
});
