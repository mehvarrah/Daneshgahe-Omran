import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BRIDGE_GIRDER_INPUT_SPECS,
  DEFAULT_BRIDGE_DESIGN_30M,
  computeTandemTruckCrossoverSpan,
  evaluateBridgeGirderDesign,
  evaluateBridgeGirderLabSensitivity,
} from './bridge_girder_design';
import { calcSpecialStructuresLab } from '../civil_calculators/special_structures_calculator';

test('30 m preliminary bridge girder worked example: independent check & parity with bridge_girder lab', () => {
  const res = evaluateBridgeGirderDesign(DEFAULT_BRIDGE_DESIGN_30M);
  assert.equal(res.valid, true);

  // 1. Independent Barré 3-axle Design Truck on L = 30 m (35 + 145 + 145 kN @ 4.3 m + 4.3 m)
  // Resultant offset from middle axle: e = (145*4.3 - 35*4.3)/325 = 473/325 = 1.4553846 m
  // Critical section: s = 15 - e/2 = 14.2723077 m; M_truck = 2056.2367 kN·m
  assert.equal(res.truckPeak.activeAxles, 3);
  assert.ok(Math.abs(res.truckPeak.criticalSection_m - 14.272308) < 1e-4);
  assert.ok(Math.abs(res.truckPeak.moment_kNm - 2056.2367) < 1e-3);

  // 2. Design Tandem on L = 30 m (110 + 110 kN @ 1.2 m): 220*(30 - 0.6)^2 / (4*30) = 1584.66 kN·m < Truck
  assert.equal(res.tandemPeak.activeAxles, 2);
  assert.ok(Math.abs(res.tandemPeak.moment_kNm - 1584.66) < 1e-2);
  assert.equal(res.governingVehicle, 'truck');

  // 3. Uniform dead load (22 kN/m) and lane load (9.3 kN/m) at midspan s = 15.0 m
  assert.ok(Math.abs(res.mDC_mid_kNm - 2475.0) < 1e-6);
  assert.ok(Math.abs(res.mLane_mid_kNm - 1046.25) < 1e-6);
  assert.ok(Math.abs(res.vDeadEnd_kN - 330.0) < 1e-6);

  // 4. Separate-peak envelope upper bound matches calcSpecialStructuresLab('bridge_girder', ...)
  const lab = calcSpecialStructuresLab('bridge_girder', {
    L_span_m: 30,
    S_girder_m: 2.6,
    w_dead_kNm: 22.0,
    w_lane_kNm: 9.3,
    P_axle_heavy_kN: 145,
    IM_pct: 33,
    df_moment: 0.72,
  });
  assert.equal(lab.ok, true);
  const labVal = (id: string) => lab.results.find((r) => r.id === id)!.value;

  assert.ok(Math.abs(res.truckPeak.moment_kNm - labVal('m_truck')) < 1e-6);
  assert.ok(Math.abs(res.mLLIM_girder_envelope_truckOnly_kNm - labVal('m_ll_im')) < 1e-6);
  assert.ok(Math.abs(res.mDC_mid_kNm - labVal('m_dc')) < 1e-6);
  assert.ok(Math.abs(res.mu_envelope_truckOnly_kNm - labVal('m_u')) < 1e-6);
  assert.ok(Math.abs(res.vDeadEnd_kN - labVal('v_dc')) < 1e-6);

  // Exact numeric expectation: 7857.87 kN·m (displays as 7857.9 kN·m without premature rounding)
  assert.ok(Math.abs(res.mu_envelope_truckOnly_kNm - 7857.865) < 1e-2);

  // 5. Exact co-located Strength I check (must NOT falsely equate separate-peak sum with co-located peak)
  // Midspan co-located (s = 15.0 m): M_truck(15) = 2050.5 kN·m -> M_u = 7848.25 kN·m
  assert.ok(Math.abs(res.midspanSnapshot.mTruck_kNm - 2050.5) < 1e-3);
  assert.ok(Math.abs(res.midspanSnapshot.mu_truckOnly_kNm - 7848.253) < 1e-2);

  // Exact co-located optimum sits between truck peak (14.272 m) and midspan (15.0 m), at s* ≈ 14.650 m
  assert.ok(Math.abs(res.exactColocatedTruckOnly.section_m - 14.6502) < 1e-2);
  assert.ok(Math.abs(res.exactColocatedTruckOnly.mu_truckOnly_kNm - 7852.87) < 0.05);
  // Envelope upper bound is strictly >= exact co-located optimum (+5.0 kN·m conservative margin)
  assert.ok(res.envelopeExcessTruckOnly_kNm > 4.5 && res.envelopeExcessTruckOnly_kNm < 5.5);

  // 6. Service deflection limits for L = 30 m
  assert.ok(Math.abs(res.deflectionLimitVehicular_mm - 37.5) < 1e-6);
  assert.ok(Math.abs(res.deflectionLimitPedestrian_mm - 30.0) < 1e-6);
});

test('Design Tandem vs. 3-Axle Design Truck governing crossover (~11.73 m)', () => {
  const crossover = computeTandemTruckCrossoverSpan(145, 4.3, 110, 1.2);
  assert.ok(Math.abs(crossover - 11.734) < 0.02, `Expected crossover ~11.734 m, got ${crossover}`);

  // Short span L = 10 m: Tandem 220*(9.4)^2/40 = 485.98 kN·m > Truck 290*(7.85)^2/40 = 446.76 kN·m
  const s10 = evaluateBridgeGirderDesign({
    ...DEFAULT_BRIDGE_DESIGN_30M,
    span_m: 10,
  });
  assert.equal(s10.governingVehicle, 'tandem');
  assert.ok(Math.abs(s10.tandemPeak.moment_kNm - 485.98) < 0.02);
  assert.ok(Math.abs(s10.truckPeak.moment_kNm - 446.763) < 0.02);
  assert.ok(s10.mu_envelope_governing_kNm > s10.mu_envelope_truckOnly_kNm);

  // L = 11.5 m: Tandem (568.23) still exceeds 3-axle Truck (560.68)
  const s115 = evaluateBridgeGirderDesign({ ...DEFAULT_BRIDGE_DESIGN_30M, span_m: 11.5 });
  assert.equal(s115.governingVehicle, 'tandem');

  // L = 12 m: All 3 truck axles fit on span (602.34 kN·m > Tandem 595.65 kN·m) -> Truck governs
  const s12 = evaluateBridgeGirderDesign({ ...DEFAULT_BRIDGE_DESIGN_30M, span_m: 12 });
  assert.equal(s12.governingVehicle, 'truck');
  assert.equal(s12.truckPeak.activeAxles, 3);
  assert.ok(Math.abs(s12.truckPeak.moment_kNm - 602.34) < 0.05);
});

test('Separate DW wearing surface (1.50 factor) and dynamic allowance IM applied ONLY to vehicle', () => {
  const base = evaluateBridgeGirderDesign({
    ...DEFAULT_BRIDGE_DESIGN_30M,
    wDW_kNm: 0,
    impactPct: 0,
  });
  const withDW = evaluateBridgeGirderDesign({
    ...DEFAULT_BRIDGE_DESIGN_30M,
    wDW_kNm: 4.0,
    impactPct: 0,
  });
  // M_DW = 4 * 30^2 / 8 = 450 kN·m; Strength I increment = 1.50 * 450 = 675 kN·m
  assert.ok(Math.abs(withDW.mDW_mid_kNm - 450.0) < 1e-6);
  assert.ok(
    Math.abs(withDW.mu_envelope_truckOnly_kNm - base.mu_envelope_truckOnly_kNm - 675.0) < 1e-6
  );

  // Raising IM from 0% to 33% must increase M_LL+IM,g by STRICTLY LESS than 33% because lane load is unimpacted
  const withIM = evaluateBridgeGirderDesign({
    ...DEFAULT_BRIDGE_DESIGN_30M,
    wDW_kNm: 0,
    impactPct: 33,
  });
  const pctJump =
    ((withIM.mLLIM_girder_envelope_truckOnly_kNm - base.mLLIM_girder_envelope_truckOnly_kNm) /
      base.mLLIM_girder_envelope_truckOnly_kNm) *
    100;
  assert.ok(pctJump > 20 && pctJump < 23, `Expected ~21.87% jump (not 33%), got ${pctJump}%`);
});

test('bridge_girder input-to-output coupling map matches live calcSpecialStructuresLab behavior', () => {
  for (const spec of BRIDGE_GIRDER_INPUT_SPECS) {
    const sens = evaluateBridgeGirderLabSensitivity(spec.key, 1.2);
    const actualChanged = sens.rows.filter((r) => r.changed).map((r) => r.outputId);
    assert.deepEqual(
      actualChanged,
      spec.affectedOutputs,
      `Input ${spec.key} affected outputs mismatch`
    );
  }
});

test('input validation rejects non-physical bridge girder design inputs', () => {
  assert.equal(
    evaluateBridgeGirderDesign({ ...DEFAULT_BRIDGE_DESIGN_30M, span_m: 1.5 }).valid,
    false
  );
  assert.equal(
    evaluateBridgeGirderDesign({ ...DEFAULT_BRIDGE_DESIGN_30M, distributionFactor: 0 }).valid,
    false
  );
  assert.equal(
    evaluateBridgeGirderDesign({ ...DEFAULT_BRIDGE_DESIGN_30M, wDC_kNm: -5 }).valid,
    false
  );
});
