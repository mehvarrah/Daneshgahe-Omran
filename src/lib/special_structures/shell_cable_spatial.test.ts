import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SHELL_CABLE_INPUT,
  DOME_HOOP_TRANSITION_DEG,
  buildDomeForceProfile,
  compareDomeVsCableSameSpan,
  evaluateShellCableSpatial,
} from './shell_cable_spatial';
import { calcSpecialStructuresLab } from '../civil_calculators/special_structures_calculator';

test('Baseline thin dome & parabolic cable match Tool #28 (shell_cable_spatial) to < 1e-6', () => {
  const analysis = evaluateShellCableSpatial(DEFAULT_SHELL_CABLE_INPUT);
  const calc = calcSpecialStructuresLab('shell_cable_spatial', {
    R_dome_m: DEFAULT_SHELL_CABLE_INPUT.R_dome_m,
    phi_edge_deg: DEFAULT_SHELL_CABLE_INPUT.phi_edge_deg,
    t_shell_mm: DEFAULT_SHELL_CABLE_INPUT.t_shell_mm,
    q_surf_kPa: DEFAULT_SHELL_CABLE_INPUT.q_surf_kPa,
    E_shell_GPa: DEFAULT_SHELL_CABLE_INPUT.E_shell_GPa,
    L_cable_m: DEFAULT_SHELL_CABLE_INPUT.L_cable_m,
    sag_f_m: DEFAULT_SHELL_CABLE_INPUT.sag_f_m,
    w_cable_kNm: DEFAULT_SHELL_CABLE_INPUT.w_cable_kNm,
    A_cable_mm2: DEFAULT_SHELL_CABLE_INPUT.A_cable_mm2,
  });

  assert.equal(calc.ok, true);
  const byId = Object.fromEntries(calc.results.map((r) => [r.id, r.value]));

  assert.ok(Math.abs(Math.abs(analysis.N_phi_edge_kNm) - byId.n_phi) < 1e-6);
  assert.ok(Math.abs(analysis.T_ring_kN - byId.t_ring) < 1e-6);
  assert.ok(Math.abs(analysis.q_cr_knockdown_kPa - byId.q_cr) < 1e-6);
  assert.ok(Math.abs(analysis.H_cable_kN - byId.h_cab) < 1e-6);
  assert.ok(Math.abs(analysis.T_cable_max_kN - byId.t_cab) < 1e-6);
  assert.ok(Math.abs(analysis.sigma_cable_MPa - byId.sig_cab) < 1e-6);

  // Audited rounded reference values
  assert.equal(Number(Math.abs(analysis.N_phi_edge_kNm).toFixed(1)), 70.5);
  assert.equal(Number(analysis.N_theta_edge_kNm.toFixed(1)), -28.8);
  assert.equal(Number(analysis.T_ring_kN.toFixed(1)), 957.3);
  assert.equal(Number(analysis.q_cr_knockdown_kPa.toFixed(1)), 128.6);
  assert.equal(Number(analysis.fs_buckling.toFixed(1)), 28.6);
  assert.equal(Number(analysis.H_cable_kN.toFixed(1)), 1920.0);
  assert.equal(Number(analysis.T_cable_max_kN.toFixed(1)), 2050.6);
  assert.equal(Number(analysis.sigma_cable_MPa.toFixed(1)), 854.4);
  assert.equal(Number(analysis.L_arc_series_m.toFixed(2)), 81.88);
});

test('Halving cable sag f exactly doubles H (2.000x) while T_max grows by ~90.5% (V remains constant)', () => {
  const base = evaluateShellCableSpatial(DEFAULT_SHELL_CABLE_INPUT);
  const half = evaluateShellCableSpatial({ ...DEFAULT_SHELL_CABLE_INPUT, sag_f_m: 3.75 });

  assert.ok(Math.abs(half.H_cable_kN / base.H_cable_kN - 2.0) < 1e-9);
  assert.equal(Number(half.H_cable_kN.toFixed(1)), 3840.0);
  assert.equal(Number(half.V_support_kN.toFixed(1)), Number(base.V_support_kN.toFixed(1)));
  assert.equal(Number(half.T_cable_max_kN.toFixed(1)), 3906.9);
  assert.ok(half.T_cable_max_kN / base.T_cable_max_kN > 1.90 && half.T_cable_max_kN / base.T_cable_max_kN < 1.91);
});

test('Spherical dome hoop force N_theta switches from compression to tension at exact golden-ratio angle 51.83 deg', () => {
  assert.ok(Math.abs(DOME_HOOP_TRANSITION_DEG - 51.8273) < 0.001);

  const shallow = evaluateShellCableSpatial({ ...DEFAULT_SHELL_CABLE_INPUT, phi_edge_deg: 50 });
  const atTransition = evaluateShellCableSpatial({
    ...DEFAULT_SHELL_CABLE_INPUT,
    phi_edge_deg: DOME_HOOP_TRANSITION_DEG,
  });
  const deep = evaluateShellCableSpatial({ ...DEFAULT_SHELL_CABLE_INPUT, phi_edge_deg: 65 });

  assert.ok(shallow.N_theta_edge_kNm < 0);
  assert.equal(shallow.hasHoopTensionZone, false);
  assert.ok(Math.abs(atTransition.N_theta_edge_kNm) < 1e-9);
  assert.ok(deep.N_theta_edge_kNm > 0);
  assert.equal(deep.hasHoopTensionZone, true);

  const sweep = buildDomeForceProfile(28, 65, 4.5, 13);
  assert.equal(sweep.length, 14);
  assert.ok(sweep[0].N_phi_kNm < 0 && sweep[0].N_theta_kNm < 0);
  assert.ok(sweep[sweep.length - 1].N_theta_kNm > 0);
});

test('Parabolic vs. catenary comparison is close at shallow sag (f/L=0.094) and diverges at deep sag (f/L=0.30)', () => {
  const shallow = evaluateShellCableSpatial(DEFAULT_SHELL_CABLE_INPUT);
  const deep = evaluateShellCableSpatial({ ...DEFAULT_SHELL_CABLE_INPUT, sag_f_m: 24.0 });

  assert.equal(shallow.catenary.isShallowApproxClose, true);
  assert.ok(Math.abs(shallow.catenary.H_diffPct) < 2.0);
  assert.equal(deep.catenary.isShallowApproxClose, false);
  assert.ok(deep.catenary.H_diffPct > 10.0);
  assert.ok(deep.catenary.L_arc_catenary_m > deep.input.L_cable_m);
});

test('Knockdown shell buckling scales as (t/R)^2 and flags ultra-thin dome despite low membrane stress', () => {
  const base = evaluateShellCableSpatial(DEFAULT_SHELL_CABLE_INPUT);
  const ultraThin = evaluateShellCableSpatial({ ...DEFAULT_SHELL_CABLE_INPUT, t_shell_mm: 40 });

  // 1/3 thickness => 1/9 buckling capacity
  assert.ok(Math.abs(ultraThin.q_cr_knockdown_kPa / base.q_cr_knockdown_kPa - 1 / 9) < 1e-9);
  assert.equal(ultraThin.isBucklingAdequate, false);
  assert.ok(ultraThin.sigma_phi_MPa < 2.0);
  assert.ok(base.q_cr_zoelly_kPa > base.q_cr_knockdown_kPa * 4.5);
});

test('Same-span head-to-head comparison matches clear span L and rise/sag geometry identically', () => {
  const cmp = compareDomeVsCableSameSpan(60, 1 / 6, 4.5, 120, 28, 4.0);
  assert.equal(cmp.span_m, 60);
  assert.equal(cmp.riseOrSag_m, 10);
  assert.ok(Math.abs(2 * cmp.dome_R_m * Math.sin((cmp.dome_phi_deg * Math.PI) / 180) - 60) < 1e-6);
  assert.ok(Math.abs(cmp.dome_R_m * (1 - Math.cos((cmp.dome_phi_deg * Math.PI) / 180)) - 10) < 1e-6);
  assert.ok(cmp.dome_T_ring_kN > 0 && cmp.cable_H_kN > 0 && cmp.cable_T_max_kN > cmp.cable_H_kN);
});
