import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_METRO_STATION_HIGH_GWT,
  DEFAULT_METRO_STATION_LOW_GWT,
  GAMMA_WATER_SI,
  evaluateUndergroundStation,
} from './underground_excavation';

test('Cut-and-cover metro station: Low GWT (14 m) vs High GWT (3 m) exact lateral thrust & buoyancy audit', () => {
  const low = evaluateUndergroundStation(DEFAULT_METRO_STATION_LOW_GWT);
  const high = evaluateUndergroundStation(DEFAULT_METRO_STATION_HIGH_GWT);

  assert.equal(low.valid, true);
  assert.equal(high.valid, true);

  // φ' = 30° -> K0 = 0.50, Ka = 1/3
  assert.ok(Math.abs(low.K0 - 0.5) < 1e-9);
  assert.ok(Math.abs(low.Ka - 1 / 3) < 1e-9);

  // Independent hand calculation for LOW GWT (zw = 14 m, hDry = 14, hWet = 2):
  // gamma' = 20 - 9.81 = 10.19 kN/m³
  // sv'(0) = 20, sv'(14) = 20 + 18.5*14 = 279, sv'(16) = 279 + 10.19*2 = 299.38 kPa
  // sh'(0) = 10, sh'(14) = 139.5, sh'(16) = 149.69 kPa
  // P_soil = 0.5*(10+139.5)*14 + 0.5*(139.5+149.69)*2 = 1046.5 + 289.19 = 1335.69 kN/m
  // P_water = 0.5 * 9.81 * 2^2 = 19.62 kN/m -> P_total = 1355.31 kN/m
  assert.ok(Math.abs(low.P_soil_eff_kNm - 1335.69) < 1e-6);
  assert.ok(Math.abs(low.P_water_kNm - 19.62) < 1e-6);
  assert.ok(Math.abs(low.P_total_kNm - 1355.31) < 1e-6);

  // Buoyancy LOW GWT: W_cover = 2.5 * 18.5 * 18 = 832.5, W_total = 1050 + 832.5 = 1882.5 kN/m
  // U = 9.81 * 2 * 18 = 353.16 kN/m -> FS_buoy = 1882.5 / 353.16 = 5.3304
  assert.ok(Math.abs(low.totalDownwardWeight_kNm - 1882.5) < 1e-6);
  assert.ok(Math.abs(low.upliftForce_kNm - 353.16) < 1e-6);
  assert.equal(low.FS_buoyancy.toFixed(2), '5.33');
  assert.equal(low.isFloatingRisk, false);

  // Independent hand calculation for HIGH GWT (zw = 3 m, hDry = 3, hWet = 13):
  // sv'(0) = 20, sv'(3) = 20 + 18.5*3 = 75.5, sv'(16) = 75.5 + 10.19*13 = 207.97 kPa
  // sh'(0) = 10, sh'(3) = 37.75, sh'(16) = 103.985 kPa
  // P_soil = 0.5*(10+37.75)*3 + 0.5*(37.75+103.985)*13 = 71.625 + 921.2775 = 992.9025 kN/m
  // P_water = 0.5 * 9.81 * 13^2 = 828.945 kN/m -> P_total = 1821.8475 kN/m
  assert.ok(Math.abs(high.P_soil_eff_kNm - 992.9025) < 1e-6);
  assert.ok(Math.abs(high.P_water_kNm - 828.945) < 1e-6);
  assert.ok(Math.abs(high.P_total_kNm - 1821.8475) < 1e-6);

  // Rising groundwater ALWAYS increases total lateral thrust when K < 1 (since water pushes at K_w = 1.0)!
  assert.ok(high.P_total_kNm > low.P_total_kNm + 460);
  assert.ok(high.waterSharePct > 45 && high.waterSharePct < 46);

  // Buoyancy HIGH GWT: U = 9.81 * 13 * 18 = 2295.54 kN/m -> FS_buoy = 1882.5 / 2295.54 = 0.8201 < 1.0 (FLOATS!)
  assert.ok(Math.abs(high.upliftForce_kNm - GAMMA_WATER_SI * 13 * 18) < 1e-6);
  assert.equal(high.FS_buoyancy.toFixed(2), '0.82');
  assert.equal(high.isFloatingRisk, true);
  // Required extra hold-down for FS = 1.20: 1.2 * 2295.54 - 1882.5 = 872.148 kN/m
  assert.ok(Math.abs(high.extraHoldDownForFS120_kNm - 872.148) < 1e-3);
});

test('Adding required hold-down resistance lifts High GWT buoyancy safety factor exactly to 1.20', () => {
  const high = evaluateUndergroundStation(DEFAULT_METRO_STATION_HIGH_GWT);
  const anchored = evaluateUndergroundStation({
    ...DEFAULT_METRO_STATION_HIGH_GWT,
    holdDownResistance_kNm: high.extraHoldDownForFS120_kNm,
  });
  assert.ok(Math.abs(anchored.FS_buoyancy - 1.2) < 1e-6);
  assert.equal(anchored.isFloatingRisk, false);
});

test('Stiff diaphragm wall produces smaller surface settlement than flexible sheet-pile wall & invalid inputs fail cleanly', () => {
  const stiff = evaluateUndergroundStation(DEFAULT_METRO_STATION_HIGH_GWT);
  const flex = evaluateUndergroundStation({
    ...DEFAULT_METRO_STATION_HIGH_GWT,
    wallClass: 'flexible_sheetpile',
  });
  assert.ok(flex.deltaVmax_mm > stiff.deltaVmax_mm * 2);
  assert.ok(stiff.neighborNearSettlement_mm > stiff.neighborFarSettlement_mm);
  assert.equal(evaluateUndergroundStation({ ...DEFAULT_METRO_STATION_LOW_GWT, excavationDepth_m: 1 }).valid, false);
  assert.equal(evaluateUndergroundStation({ ...DEFAULT_METRO_STATION_LOW_GWT, phiDeg: 60 }).valid, false);
});
