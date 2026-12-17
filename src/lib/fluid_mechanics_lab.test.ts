import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getWaterProperties,
  getAtmosphericPressureKpa,
  solveCapillaryRise,
  solveHydrostaticGate,
  solveBuoyancyStability,
  solveVenturiAndPitot,
  solvePipeBendMomentum,
  solveBoundaryLayerDragSimilitude,
  solvePressureManometer,
  solveStreamlineContinuity,
  solveColebrookFriction,
  solvePipeEglMoody,
  solveOpenChannelAndJump,
} from './fluid_mechanics_lab';

describe('Fluid Mechanics Lab Solvers (Munson / White / Cengel SI Benchmarks)', () => {
  it('interpolates NIST/Munson water properties accurately across 0–100°C', () => {
    const p20 = getWaterProperties(20);
    assert.ok(Math.abs(p20.rho - 998.2) < 0.05);
    assert.ok(Math.abs(p20.muPaS - 1.002e-3) < 1e-6);
    assert.ok(Math.abs(p20.pvKpa - 2.339) < 0.02);

    // Midpoint interpolation between 20°C and 25°C
    const p225 = getWaterProperties(22.5);
    assert.ok(p225.rho < p20.rho && p225.rho > 997.0);
    assert.ok(p225.pvKpa > 2.34 && p225.pvKpa < 3.17);

    // Clamps out-of-range temperatures safely
    assert.equal(getWaterProperties(-10).tempC, 0);
    assert.equal(getWaterProperties(140).tempC, 100);
  });

  it('computes capillary rise in a 2 mm glass tube at 20°C accurately', () => {
    // h_c = 4 * 0.0728 * cos(0) / (9789 * 0.002) ≈ 14.87 mm
    const res = solveCapillaryRise({ diameterMm: 2, tempC: 20, contactAngleDeg: 0 });
    assert.ok(Math.abs(res.riseMm - 14.87) < 0.15, `expected ~14.87 mm, got ${res.riseMm}`);
  });

  it('solves vertical rectangular gate flush with water surface (y_p = 2/3 L)', () => {
    const res = solveHydrostaticGate({
      topDepthM: 0,
      gateLengthM: 3.0,
      gateWidthM: 2.0,
      inclinationDeg: 90,
      tempC: 20,
    });
    // Exact analytical center of pressure = 2/3 * 3.0 = 2.0 m
    assert.ok(Math.abs(res.centerOfPressureSlantM - 2.0) < 1e-6);
    assert.ok(Math.abs(res.centerOfPressureDepthM - 2.0) < 1e-6);
    // Moment about bottom hinge = F_R * (3.0 - 2.0) = F_R * 1.0
    assert.ok(Math.abs(res.hingeBottomMomentKnm - res.resultantForceKn) < 1e-5);
  });

  it('solves 45-degree inclined submerged gate matching textbook benchmark', () => {
    // b=2, L=3, topDepth=2.5, theta=45 deg => h_bar=3.5607, y_bar=5.0355, y_p=5.1845
    const res = solveHydrostaticGate({
      topDepthM: 2.5,
      gateLengthM: 3.0,
      gateWidthM: 2.0,
      inclinationDeg: 45,
      tempC: 20,
    });
    assert.ok(Math.abs(res.centroidDepthM - 3.5607) < 0.01);
    assert.ok(Math.abs(res.centroidSlantM - 5.0355) < 0.01);
    assert.ok(Math.abs(res.centerOfPressureSlantM - 5.1845) < 0.01);
    assert.ok(res.resultantForceKn > 205 && res.resultantForceKn < 212);
  });

  it('distinguishes stable vs unstable floating caisson via metacentric height GM', () => {
    // Wide caisson: B=8 m, L=16 m, H=4 m, d=2 m, KG=2.2 m => KB=1.0, BM=64/24=2.667, BG=1.2 => GM=+1.467 m (stable)
    const stable = solveBuoyancyStability({
      beamWidthM: 8,
      lengthM: 16,
      totalHeightM: 4,
      draftM: 2,
      cgHeightFromKeelM: 2.2,
    });
    assert.equal(stable.stabilityStatus, 'stable');
    assert.ok(Math.abs(stable.bmM - 8 * 8 / (12 * 2)) < 1e-6);
    assert.ok(Math.abs(stable.gmM - (2.6667 - 1.2)) < 0.002);

    // Narrow tall caisson: B=2 m, d=2 m, KG=2.5 m => KB=1.0, BM=4/24=0.167, BG=1.5 => GM=-1.333 m (unstable)
    const unstable = solveBuoyancyStability({
      beamWidthM: 2,
      lengthM: 12,
      totalHeightM: 5,
      draftM: 2,
      cgHeightFromKeelM: 2.5,
    });
    assert.equal(unstable.stabilityStatus, 'unstable');
    assert.ok(unstable.gmM < -1.3);
  });

  it('detects Venturi throat cavitation at high velocity and high altitude', () => {
    // Sea-level safe case
    const safe = solveVenturiAndPitot({
      d1Mm: 200,
      d2Mm: 100,
      dischargeLs: 50,
      inletPressureKpa: 180,
      manometerSG: 13.6,
      dischargeCoeffCd: 0.98,
      elevationM: 0,
      tempC: 20,
    });
    assert.equal(safe.cavitationStatus, 'safe');
    assert.ok(safe.v2Ms > safe.v1Ms * 3.99);
    assert.ok(safe.manometerDeflectionMm > 100);

    // Extreme high discharge + low inlet pressure + Tehran-like elevation => cavitation!
    const cavitating = solveVenturiAndPitot({
      d1Mm: 200,
      d2Mm: 80,
      dischargeLs: 95,
      inletPressureKpa: 60,
      manometerSG: 13.6,
      dischargeCoeffCd: 0.98,
      elevationM: 1500,
      tempC: 30,
    });
    assert.equal(cavitating.cavitationStatus, 'cavitation');
    assert.ok(cavitating.pAtmKpa < 86 && cavitating.pAtmKpa > 83);
    assert.ok(getAtmosphericPressureKpa(0) > getAtmosphericPressureKpa(1500));
  });

  it('computes 90-degree horizontal pipe bend thrust block reaction accurately', () => {
    // D1=D2=500 mm, Q=450 L/s, p1=350 kPa, K=0 => F_block ≈ 98.6 kN at -45 deg
    const res = solvePipeBendMomentum({
      d1Mm: 500,
      d2Mm: 500,
      dischargeLs: 450,
      bendAngleDeg: 90,
      inletPressureKpa: 350,
      minorLossK: 0,
      tempC: 20,
    });
    assert.ok(Math.abs(res.blockResultantKn - 98.6) < 0.4, `expected ~98.6 kN, got ${res.blockResultantKn}`);
    assert.ok(res.pressureSharePct > 97);
    assert.ok(Math.abs(res.blockAngleDeg - (-45)) < 0.2);
  });

  it('computes Blasius boundary layer, pier drag force, Stokes settling & Froude 1:50 scaling', () => {
    const res = solveBoundaryLayerDragSimilitude({
      velocityMs: 2.5,
      charLengthM: 1.2,
      frontalHeightM: 4.0,
      bodyShape: 'circular_pier',
      fluidType: 'water',
      tempC: 20,
      modelScaleLr: 50,
      prototypeDischargeM3s: 500,
      particleDiameterMm: 0.06,
    });
    // Froude Q_r = 50^2.5 = 17677.67 => Q_m = 500 / 17677.67 * 1000 = 28.28 L/s
    assert.ok(Math.abs(res.froudeDischargeRatioQr - Math.pow(50, 2.5)) < 1e-4);
    assert.ok(Math.abs(res.modelDischargeLs - 28.284) < 0.05);
    assert.ok(Math.abs(res.froudeVelocityRatioVr - Math.sqrt(50)) < 1e-6);
    assert.ok(res.stokesValid, '0.06 mm quartz silt should satisfy Re_p <= 0.5');
    assert.ok(res.dragForceKn > 0);
  });

  it('Phase 6 SIM-01: verifies linear hydrostatic pressure, U-tube deflection & 2x/4x depth scaling', () => {
    const res = solvePressureManometer({
      depthM: 5.0,
      fluidSG: 1.0,
      surfacePressureKpa: 0,
      manometerSG: 13.6,
      elevationM: 0,
      tempC: 20,
    });
    // At 20C gamma=9.789 => p = 48.945 kPa, Hg deflection = 5000 / 13.6 = 367.65 mm
    assert.ok(Math.abs(res.bottomGaugeKpa - 48.945) < 0.1);
    assert.ok(Math.abs(res.manometerDeflectionMm - 367.65) < 0.6);
    assert.ok(Math.abs(res.doubleDepthPressureRatio - 2.0) < 1e-6);
    assert.ok(Math.abs(res.doubleDepthForceRatio - 4.0) < 1e-6);
  });

  it('Phase 6 SIM-03: verifies converging nozzle V2/V1=(D1/D2)^2 and velocity head ratio (D1/D2)^4', () => {
    const res = solveStreamlineContinuity({
      dischargeLs: 40,
      d1Mm: 200,
      d2Mm: 100,
      nozzleLengthM: 0.8,
      tempC: 20,
    });
    // Halving diameter => 4x velocity, 16x velocity head
    assert.ok(Math.abs(res.velocityRatio - 4.0) < 1e-6);
    assert.ok(Math.abs(res.velocityHeadRatio - 16.0) < 1e-6);
    assert.equal(res.stations.length, 5);
    assert.ok(res.avgConvectiveAccelMs2 > 0);
  });

  it('Phase 6 SIM-05..08: verifies Laminar 64/Re, Colebrook-White vs Haaland accuracy, D^-5 law & negative summit HGL', () => {
    // Laminar check
    const lam = solveColebrookFriction(1200, 0.001);
    assert.ok(Math.abs(lam.exact - 64 / 1200) < 1e-9);

    // Turbulent Moody benchmark: Re=1e5, eps/D=0.001 => f ≈ 0.02217
    const turb = solveColebrookFriction(1e5, 0.001);
    assert.ok(Math.abs(turb.exact - 0.02217) < 0.0002, `expected ~0.02217, got ${turb.exact}`);
    assert.ok(turb.errorPct < 1.8, `Haaland error should be <1.8%, got ${turb.errorPct}`);

    // Full pipeline + D^-5 sensitivity + summit check
    const pipe = solvePipeEglMoody({
      dischargeLs: 80,
      diameterMm: 200,
      lengthM: 800,
      roughnessMm: 0.15,
      pumpHeadM: 20,
      valveK: 4.0,
      res1ElevM: 20,
      summitElevM: 42,
      tempC: 20,
    });
    assert.equal(pipe.stations.length, 7);
    assert.ok(pipe.hfReductionPlus20PctDiaPct > 55 && pipe.hfReductionPlus20PctDiaPct < 66);
    assert.ok(pipe.summitRisk === 'negative_gage' || pipe.summitRisk === 'cavitation');
  });

  it('Phase 6 SIM-09..12: verifies SI Manning normal depth, critical depth, choking limit & Belanger hydraulic jump', () => {
    // Rectangular channel: Q=12 m3/s, b=3 m => q=4 m2/s => yc = (16/9.80665)^(1/3) = 1.1773 m
    const res = solveOpenChannelAndJump({
      dischargeM3s: 12,
      bottomWidthM: 3,
      sideSlopeZ: 0,
      manningN: 0.015,
      bedSlopeS0: 0.0015,
      upstreamDepthM: 2.0,
      bedStepM: 0.15,
      jumpInflowDepthM: 0.35,
    });
    const ycExact = Math.cbrt((4 * 4) / 9.80665);
    assert.ok(Math.abs(res.criticalDepthM - ycExact) < 1e-4, `expected yc=${ycExact}, got ${res.criticalDepthM}`);
    assert.equal(res.slopeType, 'mild');
    assert.equal(res.isChoked, false);
    // In subcritical flow over a raised step, water surface drops: stepDepth < upstreamDepth
    assert.ok(res.stepDepthM < 2.0 && res.stepDepthM > res.criticalDepthM);

    // Choking check when step exceeds E1 - Emin
    const choked = solveOpenChannelAndJump({
      dischargeM3s: 12,
      bottomWidthM: 3,
      sideSlopeZ: 0,
      manningN: 0.015,
      bedSlopeS0: 0.0015,
      upstreamDepthM: 1.5,
      bedStepM: 0.9,
      jumpInflowDepthM: 0.35,
    });
    assert.equal(choked.isChoked, true);

    // Belanger jump check: q=4, y1=0.35 => V1=11.4286, Fr1=6.168 => y2 = 0.5*0.35*(sqrt(1+8*Fr1^2)-1) ≈ 2.885 m
    assert.equal(res.canJump, true);
    assert.equal(res.jumpClass, 'steady');
    assert.ok(Math.abs(res.jumpSequentDepthM - 2.885) < 0.02, `expected y2~2.885, got ${res.jumpSequentDepthM}`);
    assert.ok(res.jumpDissipationPct > 50 && res.jumpDissipationPct < 65);
  });
});

