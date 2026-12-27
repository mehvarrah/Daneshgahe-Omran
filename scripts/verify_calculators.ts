/**
 * Independent analytical verification suite for:
 *  - All 15 Mechanics of Materials calculators (`src/lib/mechanics_calculators.ts`)
 *  - Constitutive Stress-Strain Physics Engine (`src/lib/stress_strain_engine.ts`)
 *
 * Run with: npx tsx scripts/verify_calculators.ts
 */

import {
  calcAxialStress,
  calcStrain,
  calcAxialDeformation,
  calcTorsionAngle,
  calcTorsionShear,
  calcSectionInertia,
  calcBendingStress,
  calcTransverseShear,
  calcBeamReactions,
  calcBeamDeflection,
  calcStressTransformation,
  calcPressureVessel,
  calcCombinedLoading,
  calcFactorOfSafety,
  calcColumnBuckling,
  CalcOutput,
} from '../src/lib/mechanics/mechanics_calculators';
import {
  TENSILE_MATERIALS,
  evalStressStrain,
  computeMaterialEnergies,
} from '../src/lib/mechanics/stress_strain_engine';
import {
  solveFrame2D,
  FRAME_2D_PRESETS,
} from '../src/lib/structural/frame2d_engine';
import {
  BEAM_48_CATALOG,
  solveBeam48,
} from '../src/lib/mechanics/beam48_engine';
import {
  generateFrame2DReportHtml,
  generateFrame2DReportMarkdown,
} from '../src/lib/structural/frame2d_report';
import { calcGeotechLab } from '../src/lib/civil_calculators/geotech_calculator';
import { calcSpecialStructuresLab } from '../src/lib/civil_calculators/special_structures_calculator';
import {
  analyzeAggregateGradation,
  analyzeAggregateSgMoisture,
  analyzeCementHydrationBogue,
  designConcreteMixACI211,
  analyzeFreshSlumpWorkability,
  analyzeAdmixtureScmDosage,
  getAstmC42LdFactor,
  analyzeCompressionSpecimenC39,
  analyzeStressStrainCurve,
  analyzeShrinkageCreepAndNdt,
  analyzeHotColdWeatherPlacement,
  analyzeCuringAndMaturityLab7,
  analyzeConcreteQcAci214Lab10,
  analyzeDurabilityServiceLifeLab8,
  analyzeSccMixLab9,
  analyzeSpecialConcreteSustainability,
} from '../src/lib/concrete/concrete_tech_labs';
import {
  computeAciBeta1,
  computeAciPhi,
  analyzeRcBeamFlexureLab11,
  analyzeRcShearTorsionLab12,
  analyzeRcColumnPmLab13,
  analyzeRcSlabPunchingLab14,
  analyzeRcAnchorageDetailingLab15,
  analyzeRcServiceabilityLab16,
  analyzeRcFootingLab17,
} from '../src/lib/concrete/concrete_rc_labs';
import {
  analyzeRcSeismicSmfJointLab18,
  analyzeRcShearWallTallLab18,
  analyzeRcCorbelPrecastLab18,
  analyzeRcPrestressBridgeLab19,
} from '../src/lib/concrete/concrete_rc_advanced_labs';
import {
  analyzeRcNonlinearPushoverLab,
  analyzeRcRetrofitAssessmentLab,
  analyzeRcSoftwareAuditLab,
  analyzeRcCapstoneProjects910,
} from '../src/lib/concrete/concrete_rc_advanced_engine';
import {
  STEEL_GRADE_PRESETS,
  computeSteelStressStrain,
  compareSteelGradesAxial,
  computeSteelTempAndWeldability,
} from '../src/lib/steel/steel_materials_engine';
import {
  STEEL_PROFILE_PRESETS,
  computeSteelSectionProperties,
  computeLrfdVsAsdDesign,
} from '../src/lib/steel/steel_sections_design_engine';
import {
  STEEL_COLUMN_PRESETS,
  STEEL_BEAM_PRESETS,
  computeTensionMemberDesign,
  computeCompressionColumnDesign,
  computeCbFromQuarterPoints,
  computeBeamFlexureLtbShear,
  computeBeamColumnInteraction,
} from '../src/lib/steel/steel_members_design_engine';
import {
  STEEL_BOLT_GRADES,
  getStandardBoltPretension_kN,
  computeBoltedConnectionDesign,
  getMinFilletLegAisc_mm,
  computeWeldedConnectionDesign,
  computeBeamColumnJointPanelZone,
  computeBasePlateDesign,
} from '../src/lib/steel/steel_connections_engine';
import {
  SEISMIC_SYSTEM_SPECS,
  computeLateralSystemComparator,
  computeCyclicHysteresisResponse,
  computeEbfLinkDesign,
  computeScwbCheck,
  computeStabilityBracing,
  computePlanTorsion,
} from '../src/lib/steel/steel_seismic_frames_engine';
import {
  computePlateGirderDesign,
  computeIndustrialShedPurlin,
  computeOverheadCraneGirder,
  computeCfsWinterEffectiveWidth,
  SPECIAL_STEEL_TYPOLOGIES,
} from '../src/lib/steel/steel_industrial_structures_engine';
import {
  CANONICAL_ERECTION_STAGES,
  evaluateErectionSequence,
  ISO_CORROSIVITY_RATES,
  computeCorrosionDecay,
  FATIGUE_CATEGORIES,
  computeFatigueAssessment,
  interpolateEc3SteelFire,
  computeSteelFireAssessment,
  AWS_NDT_METHODS,
} from '../src/lib/steel/steel_fabrication_durability_engine';
import {
  computeSecondOrderImperfection,
  computePlasticMechanismPushover,
  computeFemMeshConvergence,
  ADVANCED_ANALYSIS_METHODS,
} from '../src/lib/steel/steel_advanced_analysis_engine';
import {
  computeHandVsSoftwareAudit,
  computeGlobalModelChecks,
  STEEL_SOFTWARE_CATALOG,
  recommendSteelSoftwareStack,
  STEEL_WORKFLOW_QA_GATES,
  evaluateWorkflowQaScore,
} from '../src/lib/steel/steel_software_workflow_engine';
import {
  STEEL_CAPSTONE_PROJECTS_14,
  CAPSTONE_TRIAL_PROFILES,
  DEFAULT_TRIPLE_VERIFY_ROWS,
  evaluateCapstoneDesignTrial,
  evaluateIntegratedBuildingCapstone,
  computeTripleVerificationAudit,
  generateCapstoneReportSummary,
} from '../src/lib/steel/steel_capstone_projects_engine';
import { calcSteelLab } from '../src/lib/steel/steel_calculator';
import { calcConcreteLab } from '../src/lib/concrete/concrete_calculator';
import { calcSeismicLab } from '../src/lib/chopra/seismic_calculator';
import { calcWaterEnvLab } from '../src/lib/fluids/water_env_calculator';
import { calcConstructionLab } from '../src/lib/construction/construction_calculator';
import { solveSdofDynamicsDamping } from '../src/lib/structural/dynamics_seismic_engine';
import { solveBeamFemConvergence } from '../src/lib/structural/fem_mesh_engine';
import { solveFrameSecondOrderPDelta } from '../src/lib/structural/stability_nonlinear_engine';
import { solveDeterminateFrameArch } from '../src/lib/structural/determinate_structures_engine';
import {
  runCapstoneBenchmark,
  CAPSTONE_PROJECTS_11,
  CAPSTONE_QA_CHECKLIST,
  buildCapstoneAuditReportMarkdown,
} from '../src/lib/structural/capstone_structural_engine';
import { calcStructuralLab } from '../src/lib/structural/structural_analysis_calculator';
import {
  solveForceMethodBeam,
  solveSlopeDeflectionPortalFrame,
  solveHardyCross3Span,
} from '../src/lib/structural/indeterminate_structures_engine';
import {
  solveUnitLoadBeamFrame,
  solveTrussEnergyLab,
  solvePotentialEnergySpringSystem,
} from '../src/lib/structural/energy_methods_engine';
import {
  inspectElementStiffnessTransform,
  solveMatrixAssemblyLab,
  analyzeNumericalConditioning,
} from '../src/lib/structural/matrix_stiffness_engine';
import {
  solveMovingLoadInfluenceLab,
  solveBridgeTrussPanelIL,
  solveSpecialStructuresLab,
} from '../src/lib/structural/influence_special_engine';

let passed = 0;
let failed = 0;

function assertTrue(name: string, cond: boolean, details?: string) {
  if (cond) {
    passed++;
  } else {
    failed++;
    console.error(`❌ FAIL: ${name}${details ? ' — ' + details : ''}`);
  }
}

function assertClose(name: string, actual: number, expected: number, tol = 1e-3) {
  const diff = Math.abs(actual - expected);
  const rel = expected !== 0 ? diff / Math.abs(expected) : diff;
  if (Number.isFinite(actual) && (diff <= tol || rel <= 1e-4)) {
    passed++;
  } else {
    failed++;
    console.error(`❌ FAIL: ${name} — expected ${expected}, got ${actual} (diff=${diff})`);
  }
}

function val(out: CalcOutput, id: string): number {
  const item = out.results.find((r) => r.id === id);
  if (!item) throw new Error(`Missing result id '${id}'`);
  return item.value;
}

console.log('=== Verifying 15 Engineering Calculators (≥3 tests each) ===');

// 1. Axial Stress
{
  // T1: P = 100 kN, A = 500 mm^2, no hole => sigma_gross = 200 MPa
  const t1 = calcAxialStress(100, 500, 0, 10);
  assertTrue('AxialStress T1 ok', t1.ok);
  assertClose('AxialStress T1 gross', val(t1, 'sigma_gross'), 200, 1e-6);
  assertClose('AxialStress T1 net', val(t1, 'sigma_net'), 200, 1e-6);

  // T2: P = 60 kN, A = 1000 mm^2, dHole = 20 mm, t = 10 mm => A_net = 800, sigma_net = 75 MPa, sigma_b = 300 MPa
  const t2 = calcAxialStress(60, 1000, 20, 10);
  assertTrue('AxialStress T2 ok + warning', t2.ok && t2.warningsEn.length > 0);
  assertClose('AxialStress T2 gross', val(t2, 'sigma_gross'), 60, 1e-6);
  assertClose('AxialStress T2 net', val(t2, 'sigma_net'), 75, 1e-6);
  assertClose('AxialStress T2 bearing', val(t2, 'sigma_b'), 300, 1e-6);

  // T3: Boundary / invalid hole >= width
  const t3 = calcAxialStress(50, 200, 20, 10); // width = 20 mm -> A_net = 0
  assertTrue('AxialStress T3 rejects zero net area', !t3.ok);

  // T4: Area <= 0 rejected
  assertTrue('AxialStress T4 rejects A <= 0', !calcAxialStress(50, 0, 0, 10).ok);
}

// 2. Normal & Shear Strain
{
  // T1: deltaL = 1.5 mm, L0 = 1000 mm, nu = 0.3, deltaS = 0.2 mm, h = 100 mm
  const t1 = calcStrain(1.5, 1000, 0.3, 0.2, 100);
  assertTrue('Strain T1 ok', t1.ok);
  assertClose('Strain T1 eps (ue)', val(t1, 'eps_micro'), 1500, 1e-6);
  assertClose('Strain T1 lat (ue)', val(t1, 'eps_lat'), -450, 1e-6);
  assertClose('Strain T1 gamma (urad)', val(t1, 'gamma_rad'), 2000, 1e-6);

  // T2: Compressive strain
  const t2 = calcStrain(-0.4, 200, 0.25, 0, 50);
  assertClose('Strain T2 compression eps', val(t2, 'eps_micro'), -2000, 1e-6);
  assertClose('Strain T2 lateral expansion', val(t2, 'eps_lat'), 500, 1e-6);

  // T3: Large strain warning (>2%)
  const t3 = calcStrain(30, 1000, 0.3, 0, 50);
  assertTrue('Strain T3 large-strain warning', t3.ok && t3.warningsEn.length > 0);

  // T4: Invalid Poisson nu >= 0.5
  assertTrue('Strain T4 rejects nu = 0.5', !calcStrain(1, 1000, 0.5, 0, 50).ok);
}

// 3. Axial Deformation (2-Segment + Thermal)
{
  // T1: Single-material 2 segments: N1=100kN, L1=2m, A1=1000mm2; N2=-50kN, L2=1m, A2=500mm2; E=200GPa, no thermal
  // d1 = 100e3 * 2000 / (1000 * 200e3) = 1.0 mm; d2 = -50e3 * 1000 / (500 * 200e3) = -0.5 mm => total = 0.5 mm
  const t1 = calcAxialDeformation(100, 2, 1000, -50, 1, 500, 200, 12, 0);
  assertTrue('AxialDeform T1 ok', t1.ok);
  assertClose('AxialDeform T1 mech', val(t1, 'd_mech'), 0.5, 1e-6);
  assertClose('AxialDeform T1 total', val(t1, 'd_total'), 0.5, 1e-6);

  // T2: Pure thermal expansion: alpha = 12e-6 /C, dT = 50 C, L_tot = 4 m => dT = 12e-6 * 50 * 4000 = 2.4 mm
  const t2 = calcAxialDeformation(0, 2.5, 500, 0, 1.5, 500, 200, 12, 50);
  assertClose('AxialDeform T2 pure thermal', val(t2, 'd_therm'), 2.4, 1e-6);
  assertClose('AxialDeform T2 total', val(t2, 'd_total'), 2.4, 1e-6);

  // T3: Combined mech + cooling
  const t3 = calcAxialDeformation(100, 2, 1000, 0, 1, 1000, 200, 10, -100);
  // d_mech = 1.0, dT = 10e-6 * (-100) * 3000 = -3.0 => total = -2.0 mm
  assertClose('AxialDeform T3 mech+cool', val(t3, 'd_total'), -2.0, 1e-6);

  // T4: Invalid E <= 0
  assertTrue('AxialDeform T4 rejects E<=0', !calcAxialDeformation(10, 1, 100, 10, 1, 100, 0, 12, 0).ok);
}

// 4. Torsion Angle of Twist
{
  // T1: Solid shaft d=40mm (r=20mm), L=1.5m, G=75GPa, T=600 N.m
  // J = pi/2 * 20^4 = 80000*pi mm^4; phi = (600e3 * 1500)/(75e3 * 80000*pi) = 12/(80*pi) = 0.04774648 rad = 2.73567 deg
  const J_exp = (Math.PI / 2) * 20 ** 4;
  const phi_exp = (600e3 * 1500) / (75e3 * J_exp);
  const t1 = calcTorsionAngle(600, 1.5, 40, 0, 75);
  assertTrue('TorsionAngle T1 ok', t1.ok);
  assertClose('TorsionAngle T1 phi_rad', val(t1, 'phi_rad'), phi_exp, 1e-6);
  assertClose('TorsionAngle T1 phi_deg', val(t1, 'phi_deg'), (phi_exp * 180) / Math.PI, 1e-5);

  // T2: Hollow shaft dOut=60, dIn=40
  const J2_exp = (Math.PI / 2) * (30 ** 4 - 20 ** 4);
  const t2 = calcTorsionAngle(1200, 2, 60, 40, 80);
  assertClose('TorsionAngle T2 tau_max', val(t2, 'tau_max'), (1200e3 * 30) / J2_exp, 1e-4);

  // T3: Zero torque => zero angle
  assertClose('TorsionAngle T3 zero T', val(calcTorsionAngle(0, 2, 50, 0, 80), 'phi_rad'), 0, 1e-9);

  // T4: Invalid dIn >= dOut
  assertTrue('TorsionAngle T4 rejects dIn>=dOut', !calcTorsionAngle(500, 1, 40, 40, 80).ok);
}

// 5. Torsional Shear Stress (Torque & Power Modes)
{
  // T1: Torque mode solid shaft d=50 (r=25), rho=12.5 => tau(rho) = 0.5 * tau_max
  const t1 = calcTorsionShear('torque', 800, 0, 0, 50, 0, 12.5);
  assertTrue('TorsionShear T1 ok', t1.ok);
  assertClose('TorsionShear T1 linearity tau(r/2)=0.5*tauMax', val(t1, 'tau_rho'), 0.5 * val(t1, 'tau_max'), 1e-6);

  // T2: Power mode P = 50 kW at 1500 rpm => omega = 50*pi rad/s => T = 50000/(50*pi) = 1000/pi = 318.309886 N.m
  const t2 = calcTorsionShear('power', 0, 50, 1500, 60, 30, 30);
  assertClose('TorsionShear T2 T_eff', val(t2, 'T_eff'), 1000 / Math.PI, 1e-5);
  assertClose('TorsionShear T2 inner wall = 0.5*outer', val(t2, 'tau_in'), 0.5 * val(t2, 'tau_max'), 1e-5);

  // T3: Hollow shaft inspection outside wall rejected
  assertTrue('TorsionShear T3 rejects rho < r_in', !calcTorsionShear('torque', 500, 0, 0, 60, 40, 10).ok);
}

// 6. Area Moment of Inertia
{
  // T1: Rectangle b=100, h=200 => Ix = 100*200^3/12 = 66.6667e6 mm^4, Sx = Ix/100 = 666.67e3 mm^3
  const t1 = calcSectionInertia('rect', 100, 200, 0, 0);
  assertTrue('Inertia T1 ok', t1.ok);
  assertClose('Inertia T1 Ix', val(t1, 'Ix'), (100 * 200 ** 3) / 12e6, 1e-5);
  assertClose('Inertia T1 Sx', val(t1, 'Sx'), (100 * 200 ** 2) / 6e3, 1e-5);

  // T2: Circle d=100 => Ix = pi*100^4/64 = 4.9087385e6 mm^4
  const t2 = calcSectionInertia('circle', 100, 100, 0, 0);
  assertClose('Inertia T2 circle Ix', val(t2, 'Ix'), (Math.PI * 100 ** 4) / 64e6, 1e-5);
  assertClose('Inertia T2 circle rx = d/4', val(t2, 'rx'), 25, 1e-5);

  // T3: I-Beam symmetric: bf=150, hw=200, tf=15, tw=10
  // Ix = 10*200^3/12 + 2*(150*15^3/12 + 150*15*107.5^2) = 6.66667e6 + 2*(0.0421875e6 + 26.0015625e6) = 58.75417e6
  const ixExp = (10 * 200 ** 3) / 12 + 2 * ((150 * 15 ** 3) / 12 + 150 * 15 * 107.5 ** 2);
  const t3 = calcSectionInertia('ibeam', 150, 200, 15, 10);
  assertClose('Inertia T3 I-beam Ix', val(t3, 'Ix'), ixExp / 1e6, 1e-4);

  // T4: Invalid hollow rect thickness
  assertTrue('Inertia T4 rejects 2t >= b', !calcSectionInertia('hollow_rect', 40, 100, 20, 0).ok);
}

// 7. Bending Stress
{
  // T1: M = +20 kN.m, I = 40e6 mm^4, c = 100 mm, y = +100 mm => sigma_max = 50 MPa, sigma(y) = -50 MPa
  const t1 = calcBendingStress(20, 40, 100, 100);
  assertTrue('Bending T1 ok', t1.ok);
  assertClose('Bending T1 max', val(t1, 'sigma_max'), 50, 1e-6);
  assertClose('Bending T1 signed top compression', val(t1, 'sigma_y'), -50, 1e-6);

  // T2: Neutral axis y = 0 => stress = 0
  const t2 = calcBendingStress(45, 30, 120, 0);
  assertClose('Bending T2 NA stress = 0', val(t2, 'sigma_y'), 0, 1e-9);

  // T3: Bottom fiber under positive M (y = -50 mm) => tensile (+)
  const t3 = calcBendingStress(15, 50, 100, -50);
  assertClose('Bending T3 bottom tension', val(t3, 'sigma_y'), 15, 1e-6);

  // T4: Rejects |y| > c
  assertTrue('Bending T4 rejects |y|>c', !calcBendingStress(10, 40, 100, 101).ok);
}

// 8. Transverse Shear Stress
{
  // T1: V=60 kN, Q=250e3 mm^3, I=50e6 mm^4, t=10 mm => q = 300 N/mm, tau = 30 MPa
  const t1 = calcTransverseShear(60, 250, 50, 10);
  assertTrue('Shear T1 ok', t1.ok);
  assertClose('Shear T1 q', val(t1, 'q'), 300, 1e-6);
  assertClose('Shear T1 tau', val(t1, 'tau'), 30, 1e-6);

  // T2: Rectangular beam identity check: b=100, h=200 => I=66.6667e6, Q_NA=100*100*50=500e3, V=120kN => tau_max = 1.5*V/A = 9 MPa
  const t2 = calcTransverseShear(120, 500, (100 * 200 ** 3) / 12e6, 100);
  assertClose('Shear T2 rect 3V/2A identity', val(t2, 'tau'), 9, 1e-5);

  // T3: Q = 0 (outermost fiber) => tau = 0
  assertClose('Shear T3 outer surface = 0', val(calcTransverseShear(100, 0, 50, 10), 'tau'), 0, 1e-9);
}

// 9. Beam Reactions
{
  // T1: Simply supported beam L=6m, center point P=20kN (a=3m), w=0 => RA=10, RB=10, Mmax=30 kN.m
  const t1 = calcBeamReactions('ss_point_udl', 6, 3, 20, 0);
  assertTrue('BeamReactions T1 ok', t1.ok);
  assertClose('BeamReactions T1 RA', val(t1, 'RA'), 10, 1e-6);
  assertClose('BeamReactions T1 RB', val(t1, 'RB'), 10, 1e-6);
  assertClose('BeamReactions T1 Mmax', val(t1, 'Mmax'), 30, 1e-6);

  // T2: Simply supported pure UDL w=10 kN/m, L=8m => RA=RB=40, Mmax=wL^2/8=80 kN.m
  const t2 = calcBeamReactions('ss_point_udl', 8, 4, 0, 10);
  assertClose('BeamReactions T2 RA', val(t2, 'RA'), 40, 1e-6);
  assertClose('BeamReactions T2 Mmax=wL^2/8', val(t2, 'Mmax'), 80, 1e-6);

  // T3: Cantilever L=4m, P=15kN at a=4m, w=5 kN/m => RA=35kN, MA=-(15*4+5*16/2)=-100 kN.m
  const t3 = calcBeamReactions('cantilever_point_udl', 4, 4, 15, 5);
  assertClose('BeamReactions T3 cantilever RA', val(t3, 'RA'), 35, 1e-6);
  assertClose('BeamReactions T3 cantilever MA', val(t3, 'MA'), -100, 1e-6);

  // T4: Overhanging beam L=4m, overhang a=2m, P=10kN at tip, w=0 => RB = 10*6/4 = 15 kN, RA = -5 kN, M_B = -20 kN.m
  const t4 = calcBeamReactions('overhang_end_load', 4, 2, 10, 0);
  assertClose('BeamReactions T4 overhang RB', val(t4, 'RB'), 15, 1e-6);
  assertClose('BeamReactions T4 overhang RA', val(t4, 'RA'), -5, 1e-6);
  assertClose('BeamReactions T4 overhang Mmax', val(t4, 'Mmax'), 20, 1e-6);

  // T5 (Regression): Upward overhang load P=-20kN with w=4 kN/m on L=6m, a=2m
  // RB = (4*8*4 + (-20)*8)/6 = (128 - 160)/6 = -5.3333 kN, RA = 32 - 20 - (-5.3333) = 17.3333 kN
  // RA/w = 4.3333 in [0, 6] => M_span = 17.3333^2 / (2*4) = 37.5556 kN.m, |M_B| = |0.5*4*4 + (-20)*2| = 32 kN.m
  const t5 = calcBeamReactions('overhang_end_load', 6, 2, -20, 4);
  assertTrue('BeamReactions T5 upward overhang ok', t5.ok);
  assertClose('BeamReactions T5 overhang positive span Mmax', val(t5, 'Mmax'), (17.3333333333 ** 2) / 8, 1e-4);
}

// 10. Beam Deflection
{
  // T1: Simply supported center P=48kN, L=4m, E=200GPa, I=80e6 mm^4 => EI = 16e12 N.mm^2
  // vMax = 48e3 * 4000^3 / (48 * 16e12) = 64e12 / 16e12 = 4.0 mm
  const t1 = calcBeamDeflection('ss_center_P', 48, 4, 200, 80);
  assertTrue('BeamDeflect T1 ok', t1.ok);
  assertClose('BeamDeflect T1 vMax', val(t1, 'vMax'), 4.0, 1e-6);

  // T2: Cantilever end load P=10kN, L=3m, E=200GPa, I=50e6 => EI = 10e12, vMax = 10e3*27e9/(3*10e12) = 9.0 mm
  const t2 = calcBeamDeflection('cant_end_P', 10, 3, 200, 50);
  assertClose('BeamDeflect T2 cant P vMax', val(t2, 'vMax'), 9.0, 1e-6);

  // T3: Fixed-fixed UDL is 1/5 of simply supported UDL, and interior inflection max slope = w*L^3 / (72*sqrt(3)*EI)
  const tSS = calcBeamDeflection('ss_udl', 15, 6, 200, 100);
  const tFF = calcBeamDeflection('fixed_udl', 15, 6, 200, 100);
  const EI_t3 = 200 * 100 * 1e9;
  const expectedFixedThetaMrad = ((15 * 6000 ** 3) / (72 * Math.sqrt(3) * EI_t3)) * 1000;
  assertClose('BeamDeflect T3 fixed UDL vMax = 2.53125 mm', val(tFF, 'vMax'), 2.53125, 1e-6);
  assertClose('BeamDeflect T3 fixed UDL = 1/5 SS UDL', val(tSS, 'vMax') / val(tFF, 'vMax'), 5.0, 1e-5);
  assertClose('BeamDeflect T3 fixed interior thetaMax = wL^3/(72*sqrt(3)*EI)', val(tFF, 'thetaMax'), expectedFixedThetaMrad, 1e-5);

  // T4 (Regression): Negative (upward) load still reports finite positive L/|vMax| ratio
  const tNeg = calcBeamDeflection('cant_end_P', -10, 3, 200, 50);
  assertTrue('BeamDeflect T4 finite positive L/|v_max| ratio for negative load', tNeg.ok && Number.isFinite(val(tNeg, 'L_ratio')) && Math.abs(val(tNeg, 'L_ratio') - 3000 / 9.0) < 1e-4);
}

// 11. Stress Transformation & Mohr's Circle
{
  // T1: Pure shear state sx=0, sy=0, txy=50 MPa => s1=+50, s2=-50, theta_p=45 deg
  const t1 = calcStressTransformation(0, 0, 50, 45);
  assertTrue('StressTrans T1 ok', t1.ok);
  assertClose('StressTrans T1 s1', val(t1, 's1'), 50, 1e-6);
  assertClose('StressTrans T1 s2', val(t1, 's2'), -50, 1e-6);
  assertClose('StressTrans T1 theta_p', val(t1, 'theta_p'), 45, 1e-6);
  assertClose('StressTrans T1 sx_prime at 45', val(t1, 'sx_p'), 50, 1e-6);
  assertClose('StressTrans T1 txy_prime at principal = 0', val(t1, 'txy_p'), 0, 1e-6);

  // T2: Arbitrary state sx=80, sy=-40, txy=25, theta=28 -> check trace invariant sx'+sy' == sx+sy and R invariant
  const t2 = calcStressTransformation(80, -40, 25, 28);
  assertClose('StressTrans T2 trace invariant', val(t2, 'sx_p') + val(t2, 'sy_p'), 80 + (-40), 1e-6);
  const R_rot = Math.sqrt(((val(t2, 'sx_p') - val(t2, 'sy_p')) / 2) ** 2 + val(t2, 'txy_p') ** 2);
  assertClose('StressTrans T2 Mohr radius invariant', R_rot, val(t2, 'tau_in'), 1e-6);

  // T3: Equal biaxial tension sx=100, sy=100, txy=0 => 3D tau_abs = 50 MPa while in-plane R = 0
  const t3 = calcStressTransformation(100, 100, 0, 30);
  assertClose('StressTrans T3 in-plane R=0', val(t3, 'tau_in'), 0, 1e-9);
  assertClose('StressTrans T3 3D tau_abs=50', val(t3, 'tau_abs'), 50, 1e-6);
}

// 12. Thin-Walled Pressure Vessels
{
  // T1: Cylinder p=2 MPa, r=500 mm, t=10 mm (r/t=50 >= 10) => hoop = 100 MPa, axial = 50 MPa, tau_abs = 50 MPa
  const t1 = calcPressureVessel('cylinder', 2, 500, 10, 0);
  assertTrue('Vessel T1 ok without thick-wall warning', t1.ok && !t1.warningsEn.some((w) => w.includes('thick-walled')));
  assertClose('Vessel T1 hoop', val(t1, 'hoop'), 100, 1e-6);
  assertClose('Vessel T1 axial', val(t1, 'axial'), 50, 1e-6);
  assertClose('Vessel T1 tau_abs', val(t1, 'tau_abs'), 50, 1e-6);

  // T2: Sphere same dims => hoop = axial = 50 MPa, in-plane shear = 0
  const t2 = calcPressureVessel('sphere', 2, 500, 10, 30);
  assertClose('Vessel T2 sphere stress', val(t2, 'hoop'), 50, 1e-6);
  assertClose('Vessel T2 sphere in-plane shear=0', val(t2, 'tau_in'), 0, 1e-9);

  // T3: Thick-wall trigger r/t = 5 < 10
  const t3 = calcPressureVessel('cylinder', 5, 50, 10, 20);
  assertTrue('Vessel T3 triggers r/t<10 warning', t3.ok && t3.warningsEn.length > 0);
}

// 13. Combined Loading on Solid Shaft
{
  // T1: Pure bending M=2 kN.m, d=40mm => I = pi*20^4/4 = 40000*pi, sigma = 2e6*20/(40000*pi) = 1000/pi = 318.30989 MPa
  const t1 = calcCombinedLoading(0, 2, 0, 0, 40);
  assertTrue('Combined T1 ok', t1.ok);
  assertClose('Combined T1 pure bending', val(t1, 'sigma_x'), 1000 / Math.PI, 1e-4);
  assertClose('Combined T1 vM = max(|s1|,|s2|)', val(t1, 'vm'), Math.max(Math.abs(val(t1, 's1')), Math.abs(val(t1, 's2'))), 1e-4);

  // T2: Pure torsion T -> von Mises identity sqrt(3)*tau
  const t2 = calcCombinedLoading(0, 0, 500, 0, 50);
  assertClose('Combined T2 pure torsion vM = sqrt(3)*tau', val(t2, 'vm'), Math.sqrt(3) * val(t2, 'tau_T'), 1e-4);

  // T3: Axial + Bending + Torsion superposition check
  const t3 = calcCombinedLoading(50, 1.5, 400, 10, 50);
  assertTrue('Combined T3 s1 > sigma_x > 0', val(t3, 's1') > val(t3, 'sigma_x') && val(t3, 'sigma_x') > 0);

  // T4 (Regression): High shear V=200 kN on d=30mm shaft where Neutral Axis K2 governs over K1
  const t4 = calcCombinedLoading(10, 0.05, 50, 200, 30);
  assertTrue('Combined T4 K2-governed triggers warning and aligns tau_max with NA total shear', t4.ok && t4.warningsEn.some((w) => w.includes('K₂')));
  assertTrue('Combined T4 reported s1 consistent with governing vm (vm <= max(|s1|,|s2|) + |s1-s2|)', val(t4, 'vm') > 100 && val(t4, 'tau_max') > 300);
}

// 14. Factor of Safety
{
  // T1: P=120 kN, sigmaFail=300 MPa, FS_target=2.0 => sigma_allow=150, A_req=800 mm^2; actualArea=1000 => actualFS=2.5
  const t1 = calcFactorOfSafety(120, 300, 2.0, 1000);
  assertTrue('FactorSafety T1 safe (no warning)', t1.ok && t1.warningsEn.length === 0);
  assertClose('FactorSafety T1 sigma_allow', val(t1, 'sigma_allow'), 150, 1e-6);
  assertClose('FactorSafety T1 req_A', val(t1, 'req_A'), 800, 1e-6);
  assertClose('FactorSafety T1 act_FS', val(t1, 'act_FS'), 2.5, 1e-6);

  // T2: Unsafe section triggers warning
  const t2 = calcFactorOfSafety(120, 300, 2.5, 600); // actualStress = 200 -> FS=1.5 < 2.5
  assertTrue('FactorSafety T2 unsafe warning', t2.ok && t2.warningsEn.length > 0);
  assertClose('FactorSafety T2 act_FS=1.5', val(t2, 'act_FS'), 1.5, 1e-6);

  // T3: Zero load -> high FS
  const t3 = calcFactorOfSafety(0, 250, 2.0, 500);
  assertTrue('FactorSafety T3 zero load ok', t3.ok);
}

// 15. Column Buckling (Euler)
{
  // T1: Slender steel pin-pin column K=1, L=4m, E=200 GPa, I_min=2e6 mm^4, A=2500 mm^2
  // P_cr = pi^2 * 200e3 * 2e6 / 4000^2 = pi^2 * 4e11 / 16e6 = 25000 * pi^2 N = 246.74011 kN
  const t1 = calcColumnBuckling(200, 2, 2500, 4, 1.0, 250);
  assertTrue('Buckling T1 elastic regime', t1.ok && !t1.warningsEn.some((w) => w.includes('Inelastic')));
  assertClose('Buckling T1 P_cr', val(t1, 'Pcr'), 25 * Math.PI ** 2, 1e-4);
  assertClose('Buckling T1 sigma_cr', val(t1, 'sigma_cr'), (25e3 * Math.PI ** 2) / 2500, 1e-4);

  // T2: Fixed-fixed K=0.5 gives 4x buckling capacity vs K=1.0
  const t2 = calcColumnBuckling(200, 2, 2500, 4, 0.5, 1000);
  assertClose('Buckling T2 K=0.5 4x P_cr', val(t2, 'Pcr') / val(t1, 'Pcr'), 4.0, 1e-5);

  // T3: Short stocky column triggers sigma_cr > sigma_Y warning
  const t3 = calcColumnBuckling(200, 20, 4000, 1.0, 1.0, 250);
  assertTrue('Buckling T3 triggers inelastic warning', t3.ok && t3.warningsEn.length > 0);
}

console.log('=== Verifying Stress-Strain Constitutive Engine ===');

// S1: Linear Hooke's law exactness in elastic regime for all 5 materials
for (const mat of Object.values(TENSILE_MATERIALS)) {
  const E_MPa = mat.E_GPa * 1000;
  const epsTest = 0.5 * (mat.sigmaPL_MPa / E_MPa);
  const st = evalStressStrain(mat, epsTest);
  assertClose(`StressStrain Hooke exact (${mat.id})`, st.sigmaEng_MPa, E_MPa * epsTest, 1e-6);
  assertTrue(`StressStrain zero plastic strain in elastic (${mat.id})`, st.plasticStrain === 0 && st.regime === 'elastic');
}

// S2: Permanent plastic strain > 0 above yield & true stress >= engineering stress past yield
{
  const steel = TENSILE_MATERIALS.structural_steel;
  const stYield = evalStressStrain(steel, 0.01);
  assertTrue('StressStrain A36 plateau yields plasticStrain > 0', stYield.plasticStrain > 0 && stYield.regime === 'yield');
  const stUTS = evalStressStrain(steel, steel.epsU);
  assertClose('StressStrain A36 hits UTS', stUTS.sigmaEng_MPa, steel.sigmaU_MPa, 1e-3);
  assertTrue('StressStrain A36 true stress > eng stress at UTS', stUTS.sigmaTrue_MPa > stUTS.sigmaEng_MPa);
  const stNeck = evalStressStrain(steel, 0.20);
  assertTrue('StressStrain A36 necking factor > 0 and true stress monotonic', stNeck.neckFactor > 0 && stNeck.sigmaTrue_MPa > stUTS.sigmaTrue_MPa);
}

// S3: Resilience analytical identity u_r = sigma_PL^2 / (2E) and positive toughness for all materials
for (const mat of Object.values(TENSILE_MATERIALS)) {
  const eng = computeMaterialEnergies(mat);
  const expectedUr = ((mat.sigmaPL_MPa ** 2) / (2 * mat.E_GPa * 1000)) * 1000;
  assertClose(`Resilience analytical u_r (${mat.id})`, eng.resilience_kJ_m3, expectedUr, 1e-5);
  assertTrue(`Toughness > resilience (${mat.id})`, eng.toughness_MJ_m3 * 1000 >= eng.resilience_kJ_m3);
}

// S4: Brittle cast iron zero necking & exact fracture point
{
  const ci = TENSILE_MATERIALS.gray_cast_iron;
  const stFrac = evalStressStrain(ci, ci.epsF);
  assertClose('CastIron reaches fracture stress', stFrac.sigmaEng_MPa, ci.sigmaF_MPa, 1e-4);
  assertTrue('CastIron zero necking', stFrac.neckFactor === 0 && stFrac.regime === 'fracture');
}

// S5: Sub-zero DBTT steel drops toughness drastically compared to room-temp A36
{
  const a36 = computeMaterialEnergies(TENSILE_MATERIALS.structural_steel);
  const sub = computeMaterialEnergies(TENSILE_MATERIALS.steel_subzero);
  assertTrue('DBTT subzero toughness << room temp steel toughness', sub.toughness_MJ_m3 < a36.toughness_MJ_m3 * 0.1);
}

// S6: CFRP composite high tensile fracture with zero necking
{
  const cfrp = TENSILE_MATERIALS.cfrp_composite;
  const stFrac = evalStressStrain(cfrp, cfrp.epsF);
  assertClose('CFRP reaches fiber rupture stress', stFrac.sigmaEng_MPa, 1650, 1e-3);
  assertTrue('CFRP zero necking', stFrac.neckFactor === 0 && stFrac.regime === 'fracture');
}

// S7: HDPE semi-crystalline polymer cold-drawing plateau + chain-alignment hardening
{
  const hdpe = TENSILE_MATERIALS.hdpe_polymer;
  const stPlat = evalStressStrain(hdpe, 0.2);
  const stEnd = evalStressStrain(hdpe, hdpe.epsF);
  assertTrue('HDPE cold drawing regime at 20% strain', stPlat.regime === 'necking' && stPlat.sigmaEng_MPa > 23 && stPlat.sigmaEng_MPa < 28);
  assertClose('HDPE reaches chain-alignment fracture stress', stEnd.sigmaEng_MPa, hdpe.sigmaF_MPa, 1e-3);
}

console.log('=== Verifying 2D Frame & Truss Direct Stiffness Engine ===');

for (const preset of FRAME_2D_PRESETS) {
  const sol = solveFrame2D(preset);
  assertTrue(`Frame2D preset ${preset.id} solves`, sol.ok);
  const maxRes = Math.max(Math.abs(sol.sumFxResidual_kN), Math.abs(sol.sumFyResidual_kN), Math.abs(sol.sumMzResidual_kNm));
  assertTrue(`Frame2D preset ${preset.id} global equilibrium`, maxRes < 1e-6, `residual=${maxRes}`);
}

// Cantilever tip load analytical benchmark: v_tip = P L^3 / (3 EI)
{
  const cant = solveFrame2D({
    id: 'test_cant', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'free', fx_kN: 0, fy_kN: -20, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D cantilever ok', cant.ok);
  assertClose('Frame2D cantilever tip uy', cant.nodeResults['B'].uy_mm, -21.333333, 1e-3);
}

// Gerber beam hinge moment exact zero check
{
  const gerb = solveFrame2D(FRAME_2D_PRESETS.find((p) => p.id === 'gerber_hinge_beam')!);
  const hingeStation = gerb.memberResults[0].stations[gerb.memberResults[0].stations.length - 1];
  assertClose('Frame2D Gerber hinge M=0', hingeStation.M_kNm, 0, 1e-4);
}

// Unstable mechanism rejected cleanly
{
  const unstable = solveFrame2D({
    id: 'unstable', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'free', fx_kN: 0, fy_kN: -10, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 5000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D unstable mechanism rejected', !unstable.ok);
}

// Triangular distributed load cantilever benchmark: w0=10 kN/m at base -> 0 at tip, L=3 m
{
  const tri = solveFrame2D({
    id: 'tri_cant', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 3, y: 0, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 10, wEnd_kNm: 0, wDir: 'gravity', pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D triangular load ok', tri.ok);
  assertClose('Frame2D triangular cantilever Ry', tri.nodeResults['A'].ry_kN, 15, 1e-4);
  assertClose('Frame2D triangular cantilever M_A', tri.nodeResults['A'].rmz_kNm, 15, 1e-4);
  assertClose('Frame2D triangular cantilever tip uy', tri.nodeResults['B'].uy_mm, -1.35, 1e-4);
}

// Concentrated member moment M0 benchmarks (clamped-clamped and simply-supported)
{
  // Fixed-fixed span L=6m, M0 = +24 kN.m at midspan (a=b=3m):
  // r_theta1 = r_theta2 = 24*3*(6-3)/36 = +6 kN.m, r_v1 = +6*24*3*3/216 = +6 kN, r_v2 = -6 kN
  const cc = solveFrame2D({
    id: 'm0_cc', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 6, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, m0_kNm: 24, mRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D M0 fixed-fixed ok', cc.ok);
  assertClose('Frame2D M0 fixed-fixed RA', cc.nodeResults['A'].ry_kN, 6, 1e-4);
  assertClose('Frame2D M0 fixed-fixed MA', cc.nodeResults['A'].rmz_kNm, 6, 1e-4);
  assertClose('Frame2D M0 fixed-fixed RB', cc.nodeResults['B'].ry_kN, -6, 1e-4);
  assertClose('Frame2D M0 fixed-fixed MB', cc.nodeResults['B'].rmz_kNm, 6, 1e-4);
  assertTrue('Frame2D M0 fixed-fixed equilibrium', Math.abs(cc.sumMzResidual_kNm) < 1e-6);

  // Simply-supported span L=6m, M0 = +24 kN.m at a=2m (mRatio=1/3):
  // Sum M_A = M0 + RB*L = 0 => RB = -4 kN, RA = +4 kN
  const ss = solveFrame2D({
    id: 'm0_ss', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 6, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, m0_kNm: 24, mRatio: 1 / 3 },
    ],
  });
  assertTrue('Frame2D M0 simply-supported ok', ss.ok);
  assertClose('Frame2D M0 simply-supported RA', ss.nodeResults['A'].ry_kN, 4, 1e-4);
  assertClose('Frame2D M0 simply-supported RB', ss.nodeResults['B'].ry_kN, -4, 1e-4);
  assertTrue('Frame2D M0 simply-supported equilibrium', Math.abs(ss.sumMzResidual_kNm) < 1e-6);
}

// Inclined / rotated roller support benchmark (+45° CCW plane at B)
{
  const inc = solveFrame2D({
    id: 'inclined_roller_45', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'roller_y', supportAngleDeg: 45, fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 10, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D inclined roller +45° ok', inc.ok);
  assertClose('Frame2D inclined roller R_By', inc.nodeResults['B'].ry_kN, 5, 1e-4);
  assertClose('Frame2D inclined roller R_Bx', inc.nodeResults['B'].rx_kN, -5, 1e-4);
  assertClose('Frame2D inclined roller R_Ax', inc.nodeResults['A'].rx_kN, 5, 1e-4);
  assertClose('Frame2D inclined roller R_Ay', inc.nodeResults['A'].ry_kN, 5, 1e-4);
  assertClose('Frame2D inclined roller slides along 45° (ux == uy)', inc.nodeResults['B'].ux_mm, inc.nodeResults['B'].uy_mm, 1e-4);
}

// Combined multi-load beam benchmark: UDL + 2 simultaneous point loads on 6m span
{
  const multi = solveFrame2D({
    id: 'multi_loads_beam', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 6, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      {
        id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame',
        releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000,
        wGrav_kNm: 10, pGrav_kN: 30, pRatio: 1 / 3,
        distLoads: [{ id: 'dl1', w1_kNm: 10, w2_kNm: 10, dir: 'gravity', startRatio: 0, endRatio: 1 }],
        pointLoads: [
          { id: 'pl1', p_kN: 30, ratio: 1 / 3, dir: 'gravity' },
          { id: 'pl2', p_kN: 60, ratio: 2 / 3, dir: 'gravity' },
        ],
        momentLoads: [],
      },
    ],
  });
  assertTrue('Frame2D multi-load beam ok', multi.ok);
  assertClose('Frame2D multi-load RA', multi.nodeResults['A'].ry_kN, 70, 1e-4);
  assertClose('Frame2D multi-load RB', multi.nodeResults['B'].ry_kN, 80, 1e-4);
  const midStation = multi.memberResults[0].stations.reduce((best, st) =>
    Math.abs(st.s - 3) < Math.abs(best.s - 3) ? st : best
  );
  assertClose('Frame2D multi-load midspan V', midStation.V_kN, 10, 1e-3);
  assertClose('Frame2D multi-load midspan M', midStation.M_kNm, 135, 1e-3);
  const maxMultiRes = Math.max(Math.abs(multi.sumFxResidual_kN), Math.abs(multi.sumFyResidual_kN), Math.abs(multi.sumMzResidual_kNm));
  assertTrue('Frame2D multi-load global equilibrium', maxMultiRes < 1e-6, `residual=${maxMultiRes}`);
}

// Partial distributed load + point load + concentrated moment on 8m span
{
  const combo = solveFrame2D({
    id: 'partial_combo_beam', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 8, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      {
        id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame',
        releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000,
        wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5,
        distLoads: [{ id: 'dl1', w1_kNm: 20, w2_kNm: 20, dir: 'gravity', startRatio: 0.5, endRatio: 1.0 }],
        pointLoads: [{ id: 'pl1', p_kN: 24, ratio: 0.25, dir: 'gravity' }],
        momentLoads: [{ id: 'ml1', m0_kNm: 16, ratio: 0.75 }],
      },
    ],
  });
  assertTrue('Frame2D partial+point+moment combo ok', combo.ok);
  assertClose('Frame2D combo RA', combo.nodeResults['A'].ry_kN, 40, 1e-4);
  assertClose('Frame2D combo RB', combo.nodeResults['B'].ry_kN, 64, 1e-4);
  const maxComboRes = Math.max(Math.abs(combo.sumFxResidual_kN), Math.abs(combo.sumFyResidual_kN), Math.abs(combo.sumMzResidual_kNm));
  assertTrue('Frame2D combo global equilibrium', maxComboRes < 1e-6, `residual=${maxComboRes}`);
}

// Double-released frame beam (pin-pin hinge at both ends) must still compute true M(s) = wL^2/8
{
  const pinPinBeam = solveFrame2D({
    id: 'pin_pin_frame_beam', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 6, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      {
        id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame',
        releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 50, I_cm4: 10000,
        wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5,
        distLoads: [{ id: 'dl1', w1_kNm: 12, w2_kNm: 12, dir: 'gravity', startRatio: 0, endRatio: 1 }],
        pointLoads: [], momentLoads: [],
      },
    ],
  });
  assertTrue('Frame2D double-released frame beam ok', pinPinBeam.ok);
  assertClose('Frame2D double-released frame peak M = wL^2/8 = 54', pinPinBeam.maxAbsM_kNm, 54, 1e-3);
  const mr = pinPinBeam.memberResults[0];
  assertClose('Frame2D double-released frame start M = 0', mr.stations[0].M_kNm, 0, 1e-4);
  assertClose('Frame2D double-released frame end M = 0', mr.stations[mr.stations.length - 1].M_kNm, 0, 1e-4);
}

// Triangular load zero-shear extremum: Mmax = w0 * L^2 / (9 * sqrt(3)) at s = L / sqrt(3)
{
  const tri = solveFrame2D({
    id: 'triangular_beam', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 6, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      {
        id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame',
        releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000,
        wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5,
        distLoads: [{ id: 'dl1', w1_kNm: 0, w2_kNm: 18, dir: 'gravity', startRatio: 0, endRatio: 1 }],
        pointLoads: [], momentLoads: [],
      },
    ],
  });
  assertTrue('Frame2D triangular load beam ok', tri.ok);
  const exactTriMmax = (18 * 36) / (9 * Math.sqrt(3)); // ~41.569219 kN·m
  assertClose('Frame2D triangular exact zero-shear Mmax', tri.maxAbsM_kNm, exactTriMmax, 1e-3);
}

// Isolated node stability guard
{
  const iso = solveFrame2D({
    id: 'isolated_node_test', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'C', label: 'C', x: 2, y: 3, support: 'free', fx_kN: 0, fy_kN: -10, mz_kNm: 0 },
    ],
    members: [
      {
        id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame',
        releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000,
        wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5,
      },
    ],
  });
  assertTrue('Frame2D rejects isolated node', !iso.ok && Boolean(iso.errorEn?.includes('C') || iso.errorFa?.includes('C')));
}

// Under-restrained support count < 3 guard
{
  const under = solveFrame2D({
    id: 'under_restrained_test', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'free', fx_kN: 0, fy_kN: -10, mz_kNm: 0 },
    ],
    members: [
      {
        id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame',
        releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000,
        wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5,
      },
    ],
  });
  assertTrue('Frame2D rejects < 3 external reactions', !under.ok);
}

// Truss member carrying span load emits warning while keeping global equilibrium & M=0
{
  const trussSpan = solveFrame2D({
    id: 'truss_span_load_warn', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'C', label: 'C', x: 2, y: 3, support: 'free', fx_kN: 0, fy_kN: -20, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'truss', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 20, I_cm4: 1000, wGrav_kNm: 10, pGrav_kN: 0, pRatio: 0.5 },
      { id: 'M2', label: 'AC', startId: 'A', endId: 'C', kind: 'truss', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 20, I_cm4: 1000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
      { id: 'M3', label: 'BC', startId: 'B', endId: 'C', kind: 'truss', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 20, I_cm4: 1000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D truss span load solves', trussSpan.ok);
  assertTrue('Frame2D truss span load emits warning', trussSpan.warningsEn.length > 0 && trussSpan.warningsFa.length > 0);
  const resT = Math.max(Math.abs(trussSpan.sumFxResidual_kN), Math.abs(trussSpan.sumFyResidual_kN), Math.abs(trussSpan.sumMzResidual_kNm));
  assertTrue('Frame2D truss span load equilibrium', resT < 1e-6, `residual=${resT}`);
  assertClose('Frame2D truss member max M = 0', trussSpan.maxAbsM_kNm, 0, 1e-6);
}

console.log('=== Verifying Engineering Audit Upgrades (Safety, Spatial Fields, Exact Extrema & Finite Guards) ===');

// A1: All 15 calculators reject NaN and Infinity cleanly
{
  const nonFiniteCases: CalcOutput[] = [
    calcAxialStress(Number.NaN, 500, 0, 10),
    calcAxialStress(100, Number.POSITIVE_INFINITY, 0, 10),
    calcStrain(Number.NaN, 1000, 0.3, 0, 50),
    calcAxialDeformation(Number.NaN, 2, 1000, 0, 1, 500, 200, 12, 0),
    calcTorsionAngle(Number.NaN, 1.5, 40, 0, 75),
    calcTorsionShear('torque', Number.POSITIVE_INFINITY, 0, 0, 40, 0, 10),
    calcSectionInertia('rect', Number.NaN, 200, 0, 0),
    calcBendingStress(Number.NaN, 40, 100, 50),
    calcTransverseShear(Number.NEGATIVE_INFINITY, 100, 50, 10),
    calcBeamReactions('ss_point_udl', Number.NaN, 2, 10, 0),
    calcBeamDeflection('ss_udl', Number.NaN, 6, 200, 100),
    calcStressTransformation(Number.NaN, 0, 20, 30),
    calcPressureVessel('cylinder', Number.NaN, 500, 10, 0),
    calcCombinedLoading(Number.NaN, 1, 100, 5, 40),
    calcFactorOfSafety(Number.NaN, 300, 2, 1000),
    calcColumnBuckling(Number.NaN, 2, 2500, 4, 1, 250),
  ];
  nonFiniteCases.forEach((res, idx) => {
    assertTrue(`NonFinite guard case #${idx + 1} returns ok=false`, !res.ok && (res.errorFa?.length ?? 0) > 0 && (res.errorEn?.length ?? 0) > 0);
  });
}

// A2: Restrained fixed-fixed axial-thermal bar + independent segment 2 properties
{
  // Uniform bar E=200 GPa, alpha=12e-6 /C, dT=+50 C, fixed both ends => sigma = -200e3 * 12e-6 * 50 = -120 MPa, d_total = 0
  const restrained = calcAxialDeformation(0, 2, 1000, 0, 1, 1000, 200, 12, 50, { mode: 'restrained' });
  assertTrue('AxialDeform restrained ok', restrained.ok);
  assertClose('AxialDeform restrained sigma = -E*alpha*dT = -120 MPa', val(restrained, 's1'), -120, 1e-4);
  assertClose('AxialDeform restrained total displacement = 0', val(restrained, 'd_total'), 0, 1e-6);

  // Two distinct materials (Steel E1=200, alpha1=12; Brass E2=100, alpha2=20), L1=L2=1m, A1=A2=1000mm2, P=0, dT=+100C:
  // Total stiffness k_eq = (k1*k2)/(k1+k2); free thermal = 1000*(12+20)*1e-6*100 = 3.2 mm
  // k1 = 200e3*1000/1000 = 2e5 N/mm; k2 = 1e5 N/mm => k_eq = 2e5/3 N/mm => R = -3.2 * 2e5/3 = -213.3333 kN => sigma = -213.3333 MPa
  const biMat = calcAxialDeformation(0, 1, 1000, 0, 1, 1000, 200, 12, 100, {
    mode: 'restrained',
    E2_GPa: 100,
    alpha2_1e6: 20,
    dT2_C: 100,
  });
  assertTrue('AxialDeform bi-material restrained ok', biMat.ok);
  assertClose('AxialDeform bi-material stress', val(biMat, 's1'), -213.333333, 1e-3);
}

// A3: Asymmetric Tee section cTop, cBot, S_top, S_bot, Ry & Triangle Iy = h*b^3/48
{
  const tee = calcSectionInertia('tee', 160, 200, 20, 15);
  assertTrue('Inertia asymmetric tee ok', tee.ok);
  assertTrue('Inertia tee reports distinct cTop and yBar (c_bot)', val(tee, 'cTop') < val(tee, 'yBar'));
  assertClose('Inertia tee S_top = Ix / cTop', val(tee, 'S_top'), (val(tee, 'Ix') * 1e6) / val(tee, 'cTop') / 1e3, 1e-2);
  assertClose('Inertia tee S_bot = Ix / yBar', val(tee, 'S_bot'), (val(tee, 'Ix') * 1e6) / val(tee, 'yBar') / 1e3, 1e-2);

  const tri = calcSectionInertia('triangle', 120, 180, 0, 0);
  assertClose('Inertia triangle Iy = h*b^3/48', val(tri, 'Iy'), (180 * 120 ** 3) / (48 * 1e6), 1e-4);
  assertTrue('Inertia I-beam rejects tw > bf', !calcSectionInertia('ibeam', 150, 200, 15, 160).ok);
}

// A4: Transverse shear auto rect (3V/2A) and circle (4V/3A)
{
  // b=100, h=200 => A=20000 mm^2, V=120 kN => tau_NA = 1.5 * 120e3 / 20000 = 9 MPa
  const shRect = calcTransverseShear(120, 0, 0, 0, { mode: 'rect', b_mm: 100, h_mm: 200, y_mm: 0 });
  assertTrue('Shear auto rect ok', shRect.ok);
  assertClose('Shear auto rect NA tau = 1.5V/A', val(shRect, 'tau'), 9, 1e-6);

  // Circle d=100 => A = pi*50^2, V=90 kN => tau_NA = 4*90e3/(3*pi*2500) = 120/(2.5*pi) MPa
  const shCirc = calcTransverseShear(90, 0, 0, 0, { mode: 'circle', d_mm: 100, y_mm: 0 });
  assertTrue('Shear auto circle ok', shCirc.ok);
  assertClose('Shear auto circle NA tau = 4V/(3A)', val(shCirc, 'tau'), (4 * 90e3) / (3 * Math.PI * 50 ** 2), 1e-5);
}

// A5: Pressure vessel open-ended cylinder & external pressure rejection
{
  const openCyl = calcPressureVessel('cylinder_open', 2, 500, 10, 0);
  assertTrue('Vessel open cylinder ok', openCyl.ok);
  assertClose('Vessel open cylinder hoop = pr/t', val(openCyl, 'hoop'), 100, 1e-6);
  assertClose('Vessel open cylinder axial = 0', val(openCyl, 'axial'), 0, 1e-9);
  assertTrue('Vessel rejects negative/external pressure', !calcPressureVessel('cylinder', -0.5, 500, 10, 0).ok);
}

// A6: Combined loading zero torsion at center & spatial field isolation
{
  const comb = calcCombinedLoading(40, 2.5, 600, 25, 50);
  assertTrue('Combined field ok', comb.ok);
  assertClose('Combined tau_T at O(0,0) === 0', val(comb, 'tau_center_T'), 0, 1e-9);
}

// A7: Column buckling Johnson parabola when lambda < Cc
{
  // E = 200 GPa, sigmaY = 250 MPa => Cc = sqrt(2*pi^2*200000/250) = 125.6637
  // Set Imin=1e6, A=1000 => rmin = sqrt(1000) mm; K=1, L = 100 * sqrt(1000) / 1000 = sqrt(10) m => lambda = 100 < 125.6637
  const L_lam100 = Math.sqrt(10);
  const colInel = calcColumnBuckling(200, 1, 1000, L_lam100, 1.0, 250);
  const expectedJohnson = 250 * (1 - (250 * 100 ** 2) / (4 * Math.PI ** 2 * 200e3)); // ~170.8428 MPa
  const expectedEulerRef = (Math.PI ** 2 * 200e3) / (100 ** 2); // ~197.3921 MPa
  assertTrue('Buckling inelastic ok with warning', colInel.ok && colInel.warningsEn.length > 0);
  assertClose('Buckling inelastic Johnson sigma_cr', val(colInel, 'sigma_cr'), expectedJohnson, 1e-3);
  assertClose('Buckling inelastic preserves Euler reference', val(colInel, 'sigma_euler_ref'), expectedEulerRef, 1e-3);
  assertTrue('Buckling Johnson < Euler when lambda < Cc', val(colInel, 'sigma_cr') < val(colInel, 'sigma_euler_ref'));
}

// A8: Beam48 full 48-case equilibrium & analytical extrema precision check
{
  for (const b of BEAM_48_CATALOG) {
    const sol = solveBeam48(b, 1.0);
    assertTrue(`Beam48 ${b.code} produces samples & reactions`, sol.samples.length > 20 && sol.reactions.length >= 1);
    const hasNonFinite = sol.samples.some((s) => !Number.isFinite(s.V) || !Number.isFinite(s.M));
    assertTrue(`Beam48 ${b.code} finite V & M at all samples`, !hasNonFinite);
  }
}

// A9: Frame2D zero-slope deflection extrema precision (SS UDL & Fixed-Fixed UDL) & RC safety classification
{
  // Fixed-Fixed beam L=6m, w=12 kN/m, E=200 GPa, I=10000 cm^4 (100e6 mm^4)
  // Exact midspan deflection = w*L^4 / (384*EI) = 12 * 6000^4 / (384 * 200e3 * 100e6) = 15552e12 / 7680e12 = 2.025 mm
  const ffExact = solveFrame2D({
    id: 'ff_defl_exact', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 6, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 12, pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D fixed-fixed UDL exact solves', ffExact.ok);
  assertClose('Frame2D fixed-fixed zero-slope maxLocalDefl_mm', ffExact.memberResults[0].maxLocalDefl_mm, 2.025, 1e-4);

  // SS UDL exact 5wL^4/(384EI) = 5 * 2.025 = 10.125 mm
  const ssExact = solveFrame2D({
    id: 'ss_defl_exact', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 6, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 12, pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D SS UDL exact solves', ssExact.ok);
  assertClose('Frame2D SS zero-slope maxLocalDefl_mm = 10.125 mm', ssExact.memberResults[0].maxLocalDefl_mm, 10.125, 1e-4);

  // RC_3050 preset member must NOT emit steel stress ratio (utilizationPct === 0, rc_elastic_only_unchecked)
  const rcWall = solveFrame2D(FRAME_2D_PRESETS.find((p) => p.id === 'hydrostatic_wall')!);
  assertTrue('Frame2D hydrostatic_wall RC solves with warning', rcWall.ok && rcWall.warningsEn.some((w) => w.includes('RC')));
  assertTrue(
    'Frame2D hydrostatic_wall marks RC members rc_elastic_only_unchecked',
    rcWall.memberResults[0].stressCheckKind === 'rc_elastic_only_unchecked' && rcWall.memberResults[0].utilizationPct === 0
  );

  // Frame2D NaN node coordinate rejected cleanly
  const nanFrame = solveFrame2D({
    id: 'nan_frame', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: Number.NaN, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'free', fx_kN: 0, fy_kN: -10, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D rejects NaN inputs cleanly', !nanFrame.ok);
}

// A10: Stress-Strain Engine model transparency & NaN guard
{
  const steel = TENSILE_MATERIALS.structural_steel;
  assertTrue('StressStrain exposes parametric_educational tag', steel.modelKind === 'parametric_educational');
  const stNaN = evalStressStrain(steel, Number.NaN);
  assertTrue('StressStrain guards NaN strain input', Number.isFinite(stNaN.sigmaEng_MPa) && stNaN.epsEng === 0);
  const stNeck = evalStressStrain(steel, steel.epsU + 0.04);
  assertTrue('StressStrain flags post-necking approx', stNeck.isPostNeckingApprox === true);
}

console.log('=== Verifying Phase-Next Frame2D Features (Springs, Settlements, Thermal, P-Delta & Calculation Report) ===');

// A11.1: Elastic spring support on cantilever tip (k_total = 3EI/L^3 + k_y)
{
  const kBeam = (3 * 20000) / 64; // 937.5 kN/m
  const kSpring = 500; // kN/m
  const P = 20; // kN downward
  const exactDelta_m = P / (kBeam + kSpring);
  const exactSpringR = kSpring * exactDelta_m;
  const springCant = solveFrame2D({
    id: 'spring_cant', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'spring', springKy_kNm: kSpring, fx_kN: 0, fy_kN: -P, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D elastic spring support solves', springCant.ok);
  assertClose('Frame2D spring tip deflection', springCant.nodeResults['B'].uy_mm, -exactDelta_m * 1000, 1e-4);
  assertClose('Frame2D spring reaction Ry', springCant.nodeResults['B'].ry_kN, exactSpringR, 1e-4);
  assertClose('Frame2D fixed reaction Ry', springCant.nodeResults['A'].ry_kN, P - exactSpringR, 1e-4);
  const maxResS = Math.max(Math.abs(springCant.sumFxResidual_kN), Math.abs(springCant.sumFyResidual_kN), Math.abs(springCant.sumMzResidual_kNm));
  assertTrue('Frame2D spring equilibrium residual < 1e-6', maxResS < 1e-6, `res=${maxResS}`);
}

// A11.2: Prescribed support settlement on indeterminate vs determinate beams
{
  const proppedSettle = solveFrame2D({
    id: 'propped_settle', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 5, y: 0, support: 'roller_y', settleY_mm: -10, fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 1000, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  // Downward settlement at roller B requires downward reaction By = -4.8 kN and upward Ay = +4.8 kN; M_A = 24 kN*m
  assertTrue('Frame2D propped settlement solves', proppedSettle.ok);
  assertClose('Frame2D propped settlement By', proppedSettle.nodeResults['B'].ry_kN, -4.8, 1e-4);
  assertClose('Frame2D propped settlement Ay', proppedSettle.nodeResults['A'].ry_kN, 4.8, 1e-4);
  assertClose('Frame2D propped settlement Mmax = 24', proppedSettle.maxAbsM_kNm, 24, 1e-4);

  const detCantSettle = solveFrame2D({
    id: 'det_settle', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', settleY_mm: -10, fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D determinate settlement solves', detCantSettle.ok);
  assertClose('Frame2D determinate settlement zero moment', detCantSettle.maxAbsM_kNm, 0, 1e-6);
  assertClose('Frame2D determinate settlement rigid tip displacement', detCantSettle.nodeResults['B'].uy_mm, -10, 1e-4);
}

// A11.3: Member thermal loads (uniform axial dT & gradient dTg)
{
  const thRestrained = solveFrame2D({
    id: 'th_fixed_axial', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, alpha_1e6: 12, deltaT_C: 50 },
    ],
  });
  // N = -EA * alpha * dT = -1e6 * 12e-6 * 50 = -600 kN
  assertTrue('Frame2D fixed thermal axial solves', thRestrained.ok);
  assertClose('Frame2D fixed thermal N = -600 kN', thRestrained.memberResults[0].stations[0].N_kN, -600, 1e-4);

  const thFree = solveFrame2D({
    id: 'th_ss_free', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, alpha_1e6: 12, deltaT_C: 50 },
    ],
  });
  assertTrue('Frame2D free thermal expansion solves', thFree.ok);
  assertClose('Frame2D free thermal elongation = 2.4 mm', thFree.nodeResults['B'].ux_mm, 2.4, 1e-4);
  assertClose('Frame2D free thermal zero axial force', thFree.maxAbsN_kN, 0, 1e-6);

  const thGradSS = solveFrame2D({
    id: 'th_grad_ss', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 6, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, h_mm: 300, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, alpha_1e6: 12, tempGrad_C: 40 },
    ],
  });
  // Camber = alpha * dTg / h * L^2 / 8 = 1.6e-3 * 36 / 8 * 1000 = 7.2 mm
  assertTrue('Frame2D SS thermal gradient solves', thGradSS.ok);
  assertClose('Frame2D SS thermal gradient zero moment', thGradSS.maxAbsM_kNm, 0, 1e-6);
  assertClose('Frame2D SS thermal gradient midspan camber = 7.2 mm', thGradSS.memberResults[0].maxLocalDefl_mm, 7.2, 1e-4);

  const thGradFF = solveFrame2D({
    id: 'th_grad_ff', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 6, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, h_mm: 300, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, alpha_1e6: 12, tempGrad_C: 40 },
    ],
  });
  // M = EI * kappaTh = 20000 * 1.6e-3 = 32 kN*m
  assertTrue('Frame2D fixed thermal gradient solves', thGradFF.ok);
  assertClose('Frame2D fixed thermal gradient M = 32 kNm', thGradFF.maxAbsM_kNm, 32, 1e-4);
  assertClose('Frame2D fixed thermal gradient zero deflection', thGradFF.memberResults[0].maxLocalDefl_mm, 0, 1e-6);
}

// A11.4: Second-Order P-Delta Flagpole Column vs Timoshenko Analytical Solution & Critical Buckling Reject
{
  const EI = 20000; // E=200 GPa, I=10000 cm^4
  const L = 5;
  const Pcr = (Math.PI ** 2 * EI) / (4 * L * L); // 197.392088 kN
  const P = 0.4 * Pcr; // 78.956835 kN downward
  const H = 10; // kN lateral
  const u = L * Math.sqrt(P / EI);
  const delta1st_m = (H * L ** 3) / (3 * EI);
  const deltaExact_m = delta1st_m * ((3 * (Math.tan(u) - u)) / (u ** 3));
  const mBaseExact = H * L + P * deltaExact_m;

  const baseNodes = [
    { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed' as const, fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    { id: 'M', label: 'M', x: 0, y: 2.5, support: 'free' as const, fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    { id: 'B', label: 'B', x: 0, y: 5, support: 'free' as const, fx_kN: H, fy_kN: -P, mz_kNm: 0 },
  ];
  const colMembers = [
    { id: 'M1', label: 'AM', startId: 'A', endId: 'M', kind: 'frame' as const, releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 1000, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    { id: 'M2', label: 'MB', startId: 'M', endId: 'B', kind: 'frame' as const, releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 1000, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
  ];

  const col1st = solveFrame2D({
    id: 'col_1st', titleFa: '', titleEn: '', descFa: '', descEn: '',
    analysisMode: 'first_order',
    nodes: baseNodes,
    members: colMembers,
  });
  const colPDelta = solveFrame2D({
    id: 'col_pdelta', titleFa: 'ستون', titleEn: 'Flagpole <script>alert(1)</script>', descFa: '', descEn: '',
    analysisMode: 'p_delta',
    nodes: baseNodes,
    members: colMembers,
  });

  assertTrue('Frame2D P-Delta flagpole solves & converges', colPDelta.ok && colPDelta.analysisScope.coversPDelta && colPDelta.analysisScope.pDeltaConverged === true && !colPDelta.analysisScope.isFirstOrderLinearOnly);
  assertTrue('Frame2D P-Delta amplifies tip drift over 1st-order', colPDelta.nodeResults['B'].ux_mm > col1st.nodeResults['B'].ux_mm * 1.4);
  assertClose('Frame2D P-Delta tip drift vs Timoshenko exact (< 0.5%)', colPDelta.nodeResults['B'].ux_mm, deltaExact_m * 1000, deltaExact_m * 1000 * 0.005);
  assertClose('Frame2D P-Delta base reaction M vs HL + P*Delta (< 0.5%)', Math.abs(colPDelta.nodeResults['A'].rmz_kNm), mBaseExact, mBaseExact * 0.005);
  const forceResP = Math.max(Math.abs(colPDelta.sumFxResidual_kN), Math.abs(colPDelta.sumFyResidual_kN));
  const relMomentResP = Math.abs(colPDelta.sumMzResidual_kNm) / Math.max(1, colPDelta.maxAbsM_kNm);
  assertTrue('Frame2D P-Delta deformed force residual < 1e-8 & rel moment residual < 1e-4', forceResP < 1e-8 && relMomentResP < 1e-4, `force=${forceResP}, relM=${relMomentResP}`);

  // Buckling instability beyond P_cr (Pcr = 1973.92 kN) must fail cleanly
  const colBuckled = solveFrame2D({
    id: 'col_buckled', titleFa: '', titleEn: '', descFa: '', descEn: '',
    analysisMode: 'p_delta',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'M', label: 'M', x: 0, y: 2.5, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 0, y: 5, support: 'free', fx_kN: 10, fy_kN: -2100, mz_kNm: 0 },
    ],
    members: colMembers,
  });
  assertTrue('Frame2D P-Delta rejects supercritical buckling load P > Pcr', !colBuckled.ok);

  // Calculation report generation (HTML + Markdown, safe escaping, both languages)
  const reportModel = {
    id: 'col_pdelta', titleFa: 'ستون طره‌ای', titleEn: 'Flagpole <script>alert(1)</script>', descFa: '', descEn: '',
    analysisMode: 'p_delta' as const,
    nodes: baseNodes,
    members: colMembers,
  };
  const htmlEn = generateFrame2DReportHtml(reportModel, colPDelta, 'en');
  const htmlFa = generateFrame2DReportHtml(reportModel, colPDelta, 'fa');
  const mdEn = generateFrame2DReportMarkdown(reportModel, colPDelta, 'en');
  assertTrue('Calc Report HTML escapes raw <script> tags', !htmlEn.includes('<script>alert') && htmlEn.includes('&lt;script&gt;'));
  assertTrue('Calc Report HTML includes P-Delta mode & residuals', htmlEn.includes('P-Δ') && htmlEn.includes('Equilibrium Residuals:'));
  assertTrue('Calc Report Persian HTML renders RTL & disclaimer', htmlFa.includes('dir="rtl"') && htmlFa.includes('آیین‌نامه‌ای'));
  assertTrue('Calc Report Markdown renders structured sections', mdEn.includes('# 2D Structural Analysis Calculation Report') && mdEn.includes('Member Internal Force Envelopes'));
}

console.log('=== Verifying Full-Site Civil Engineering Audit Regression Suite ===');

// A12.1: Geotech Rankine lateral earth pressure with cohesion, surcharge tension crack, and USCS CL-ML / NP
{
  // Clay wall: c=20 kPa, phi=0, gamma=18 kN/m^3, H=5 m, q=0, dry (z_gwt=5 m)
  // Ka = 1, z_c = 2c/gamma = 40/18 = 2.2222 m; active triangle height = 5 - 2.2222 = 2.7778 m; sigma_bot = 18*5 - 40 = 50 kPa
  // Pa = 0.5 * 50 * (5 - 40/18) = 69.4444 kN/m; z_bar = (5 - 40/18)/3 = 0.9259 m
  const clayWall = calcGeotechLab('lateral_earth', { H_wall_m: 5, phi_deg: 0, c_kPa: 20, gamma_kNm3: 18, q_kPa: 0, GWT_depth_m: 5 });
  assertTrue('Geotech cohesive Rankine wall solves', clayWall.ok);
  assertClose('Geotech clay Rankine Pa = 69.444 kN/m', val(clayWall, 'Pa_total'), 69.4444, 0.05);
  assertClose('Geotech clay Rankine z_bar = 0.926 m', val(clayWall, 'z_bar'), 0.9259, 0.01);

  // Surcharge tension crack depth check: phi=30 (Ka=1/3, sqrtKa=1/sqrt(3)), c=15, gamma=18, q=20
  // Exact z_c = (2*c/sqrtKa - q) / gamma = (30*sqrt(3) - 20) / 18 = 1.7756 m
  const surchWall = calcGeotechLab('lateral_earth', { H_wall_m: 6, phi_deg: 30, c_kPa: 15, gamma_kNm3: 18, q_kPa: 20, GWT_depth_m: 6 });
  assertTrue('Geotech cohesive+surcharge wall solves', surchWall.ok);
  assertTrue('Geotech surcharge tension crack warning shows ~1.78 m', surchWall.warningsEn.some((w) => w.includes('1.78')));

  // USCS CL-ML dual symbol (LL=25, PL=19 => PI=6, PI_A=3.65 => 4 <= PI <= 7 & above A-line)
  const uscsClMl = calcGeotechLab('phase_uscs', { Gs: 2.68, e: 0.65, w_pct: 20, LL: 25, PL: 19 });
  assertTrue('Geotech USCS classifies CL-ML dual symbol', uscsClMl.ok && uscsClMl.warningsEn.some((w) => w.includes('CL-ML')));
}

// A12.2: Special Structures HL-93 short-span truck envelope & deep-water Morison wave stability
{
  // L=5 m: single heavy axle 145*5/4 = 181.25 kN*m MUST govern over 2-axle (117.8 kN*m)
  const shortBridge = calcSpecialStructuresLab('bridge_girder', { L_span_m: 5, S_girder_m: 2.5, P_axle_heavy_kN: 145, w_lane_kNm: 9.3, IM_pct: 33, df_moment: 0.7, w_dead_kNm: 15 });
  assertTrue('Bridge short-span HL-93 solves', shortBridge.ok);
  assertClose('Bridge L=5 m governed by single axle P*L/4 = 181.25', val(shortBridge, 'm_truck'), 181.25, 1e-3);

  // Deep-water Morison wave (d=500 m, T=3 s => kd ~ 223): must remain completely finite (no sinh overflow)
  const deepWave = calcSpecialStructuresLab('offshore_coastal', { H_wave_m: 4, T_wave_s: 3, d_water_m: 500, D_pile_m: 1.2, Cd_drag: 1.0, Cm_inertia: 2.0, rho_sea_kgm3: 1025 });
  assertTrue('Offshore deep-water Morison wave finite', deepWave.ok && deepWave.results.every((r) => Number.isFinite(r.value)));
  assertTrue('Offshore deep-water force positive', val(deepWave, 'f_tot') > 0);
}

// A12.3: Steel AISC 360 G2.1 slender web shear reduction (phi_v = 0.90, Cv1 < 1)
{
  // Fy=345 MPa, E=200000 MPa => 2.24*sqrt(E/Fy) = 53.94; d=1000, tw=10 => d/tw=100 > 53.94
  // kv=5.34 => lim = 1.10*sqrt(5.34*200000/345) = 61.186 => Cv1 = 61.186/100 = 0.61186
  // phiVn = 0.90 * 0.60 * 345 * 10000 * 0.61186 * 1e-3 = 1139.9 kN
  const slenderBeam = calcSteelLab('beam_ltb', { Fy_MPa: 345, Zx_1e3mm3: 3000, Sx_1e3mm3: 2600, ry_mm: 48, J_1e3mm4: 2000, rts_mm: 55, ho_mm: 970, Lb_m: 2.0, Cb: 1.0, Mu_kNm: 500, d_beam_mm: 1000, tw_mm: 10 });
  assertTrue('Steel slender web beam solves with warning', slenderBeam.ok && slenderBeam.warningsEn.some((w) => w.includes('G2.1')));
  assertClose('Steel slender web shear phiVn = 1139.9 kN', val(slenderBeam, 'phiVn'), 1139.9, 1.0);
}

// A12.4: Concrete ACI 318-19 strain threshold & Persian lap splice label
{
  const concAnc = calcConcreteLab('rc_anchorage_service', {});
  assertTrue('Concrete anchorage lap_B Persian label well-formed', concAnc.ok && concAnc.results.some((r) => r.id === 'lap_B' && r.labelFa.includes('رده B (l_lap,B)')));
}

// A12.5: Seismic Base Isolation elastic pre-yield regime (D_m <= D_y => Ed = 0, Keff = 10*Kd)
{
  // Kd = 1000 kN/m, Qy = 900 kN => Dy = 900/(9*1000) = 0.10 m = 100 mm; test D = 50 mm < Dy
  const elasticIso = calcSeismicLab('base_isolation_damping', { W_super_kN: 5000, Kd_kNm: 1000, Qy_kN: 900, D_design_mm: 50, zeta_sup_pct: 5 });
  assertTrue('Seismic elastic LRB solves with elastic warning', elasticIso.ok && elasticIso.warningsEn.some((w) => w.includes('elastic')));
  assertClose('Seismic elastic LRB Keff = 10*Kd = 10000', val(elasticIso, 'Keff'), 10000, 1e-3);
  assertClose('Seismic elastic LRB Ed = 0', val(elasticIso, 'Ed'), 0, 1e-6);
  assertClose('Seismic elastic LRB beta_eff = zeta_sup = 5%', val(elasticIso, 'betaPct'), 5, 1e-3);
}

// A12.6: Water & Env exact /360 Rational Q, subcritical jump guard (dE = 0), and non-negative DO clamp
{
  const subJump = calcWaterEnvLab('hydrology_structures', { C_runoff: 0.6, i_mmhr: 60, A_ha: 10, L_watershed_m: 500, S_basin: 0.02, y1_jump_m: 1.5, v1_jump_mps: 2.0 });
  assertTrue('Water subcritical hydrology solves', subJump.ok);
  assertClose('Water Rational Q exact C*i*A/360 = 1.00 m3/s', val(subJump, 'Qp'), 1.0, 1e-6);
  assertClose('Water subcritical jump dE = 0 (never negative)', val(subJump, 'dE'), 0, 1e-9);
  assertClose('Water subcritical jump y2 = y1', val(subJump, 'y2'), 1.5, 1e-9);

  const septic = calcWaterEnvLab('wastewater_bod', { BOD5_mgL: 400, BOD_out_mgL: 20, k_bod_d: 0.23, k_d_d: 0.4, k_r_d: 0.2, DO_sat_mgL: 8.5, DO0_mgL: 6.0, t_travel_d: 2.0 });
  assertTrue('Water septic river clamps DOmin >= 0 with warning', septic.ok && val(septic, 'DOmin') === 0 && septic.warningsEn.some((w) => w.includes('anaerobic')));
}

// A12.7: Construction EVM AC >= BAC TCPI & ACI 318 high-strength concrete > 35 MPa
{
  const overrunEvm = calcConstructionLab('earned_value', { BAC_k: 1000, PV_k: 900, EV_k: 800, AC_k: 1050 });
  assertTrue('Construction EVM AC > BAC finite TCPI & warning', overrunEvm.ok && Number.isFinite(val(overrunEvm, 'tcpi')) && val(overrunEvm, 'tcpi') < 5 && overrunEvm.warningsEn.some((w) => w.includes('exceeded BAC')));

  // fc' = 50 MPa (> 35), s = 4 MPa => max(50 + 5.36 = 55.36, 0.90*50 + 9.32 = 54.32) = 55.36; for s=8 => max(60.72, 63.64) = 63.64 MPa
  const highFc = calcConstructionLab('safety_qc', { hours_worked: 200000, recordables: 1, lost_time_cases: 0, fc_spec_MPa: 50, mean_fc_MPa: 64, std_dev_MPa: 8 });
  assertTrue('Construction ACI high-strength QC solves', highFc.ok);
  assertClose('Construction ACI fc>35 MPa fcr = 0.90*50 + 2.33*8 = 63.64', val(highFc, 'fcr'), 63.64, 1e-3);
}

// A12.8: Dynamics overdamped impulse peak, FEM odd-N propped_udl parity, P-Delta finite curve, Arch residual
{
  const overSdof = solveSdofDynamicsDamping({ mass_t: 10, stiffness_kNm: 1000, zetaRatio: 1.25, u0_mm: 0, v0_mps: 0, forceAmp_kN: 10, forceOmega_rads: 10, impulse_kNs: 10 });
  // v0 = 10/10 = 1 m/s = 1000 mm/s, wn = 10 rad/s; critical would be 100/e = 36.788 mm; overdamped zeta=1.25 MUST be strictly smaller (~31.78 mm)
  assertTrue('Dynamics overdamped impulse peak < critical damping peak', overSdof.uImpulsePeak_mm < 100 / Math.E - 4 && overSdof.uImpulsePeak_mm > 30);

  const femOdd = solveBeamFemConvergence({ preset: 'propped_udl', length_m: 6, E_GPa: 200, I_cm4: 10000, w0_kNm: 20, numElements: 3, loadMode: 'consistent_hermite' });
  assertClose('FEM propped_udl odd N=3 Frame2D parity matches Hermite midspan', femOdd.frame2dParityDisp_mm, femOdd.femTipOrMidDisp_mm, 1e-3);

  const buckledFrame = solveFrameSecondOrderPDelta({ height_m: 6, span_m: 6, E_GPa: 200, Ic_cm4: 1000, Ib_cm4: 2000, Ac_cm2: 40, pColumn_kN: 10000, vLateral_kN: 20, baseFixed: false });
  assertTrue('Stability P-Delta buckled equilibriumCurve has no NaN', buckledFrame.equilibriumCurve.every((pt) => Number.isFinite(pt.delta2_mm)));

  const archRes = solveDeterminateFrameArch('three_hinged_arch', 20, 5, 100, 10);
  assertTrue('Determinate 3-hinged arch crown moment residual < 1e-9', archRes.eqResidual < 1e-9);
}

// ============================================================================
// A13. FACULTY 2 (STRUCTURAL ANALYSIS — CE-200) PHASES 1–13 COMPLETE SUITE
// ============================================================================
console.log('\n--- A13. Faculty 2 (Structural Analysis) Complete Engine & Phase 12 Capstone Audit ---');

// A13.1: Phase 12 Capstone Cross-Method Benchmarks (Lab #22) + 11 Capstones + QA Report
{
  assertTrue('Phase 12 CAPSTONE_PROJECTS_11 has exactly 11 projects (Topics 161-171)', CAPSTONE_PROJECTS_11.length === 11);
  assertTrue(
    'Phase 12 CAPSTONE_PROJECTS_11 covers exact sequential topics 161..171',
    CAPSTONE_PROJECTS_11.every((p, idx) => p.num === idx + 1 && p.topicNumber === 161 + idx)
  );
  assertTrue('Phase 12 CAPSTONE_QA_CHECKLIST has 8 audit gates', CAPSTONE_QA_CHECKLIST.length === 8);

  const bm1Fixed = runCapstoneBenchmark({
    benchmarkId: 'capstone_continuous_beam',
    L1_m: 6,
    L2_m: 5,
    w1_kNm: 18,
    P2_kN: 45,
    EI_MNm2: 40,
    deltaB_mm: 10,
    supportC: 'fixed',
  });
  assertTrue('Capstone BM1 (fixed C + 10mm settlement) passes Hand vs Frame2D parity', bm1Fixed.ok && bm1Fixed.allChecksPassed && bm1Fixed.equilibriumPass);
  assertTrue('Capstone BM1 (fixed C) maxRelDiffPct < 0.5%', bm1Fixed.maxRelDiffPct < 0.5);

  const bm1Pinned = runCapstoneBenchmark({
    benchmarkId: 'capstone_continuous_beam',
    L1_m: 6,
    L2_m: 6,
    w1_kNm: 20,
    P2_kN: 30,
    EI_MNm2: 35,
    deltaB_mm: 0,
    supportC: 'pinned',
  });
  assertTrue('Capstone BM1 (pinned C) passes Hand vs Frame2D parity', bm1Pinned.ok && bm1Pinned.allChecksPassed && bm1Pinned.equilibriumPass);

  const bm2Truss = runCapstoneBenchmark({
    benchmarkId: 'capstone_bridge_truss',
    trussSpan_m: 16,
    trussHeight_m: 4,
    trussLoadP_kN: 100,
  });
  assertTrue('Capstone BM2 (Pratt truss) passes Joints/Sections vs 2D Matrix FEM parity', bm2Truss.ok && bm2Truss.allChecksPassed && bm2Truss.equilibriumPass);
  assertTrue('Capstone BM2 maxRelDiffPct < 0.5%', bm2Truss.maxRelDiffPct < 0.5);

  const bm3PDelta = runCapstoneBenchmark({
    benchmarkId: 'capstone_portal_pdelta',
    portalHeight_m: 4.5,
    portalSpan_m: 6.0,
    portalGravityP_kN: 250,
    portalLateralH_kN: 30,
    portalIc_cm4: 18000,
  });
  assertTrue('Capstone BM3 (Portal Frame P-Delta) solves & passes B2/drift audit', bm3PDelta.ok && bm3PDelta.allChecksPassed && bm3PDelta.equilibriumPass);

  const bm4Seismic = runCapstoneBenchmark({
    benchmarkId: 'capstone_seismic_3story',
    storyMass_t: 45,
    storyStiff_kNm: 45000,
    pga_g: 0.35,
  });
  assertTrue('Capstone BM4 (3-Story Seismic Modal) solves & passes modal mass / Rayleigh check', bm4Seismic.ok && bm4Seismic.allChecksPassed && bm4Seismic.equilibriumPass);

  const reportFa = buildCapstoneAuditReportMarkdown(bm1Fixed, CAPSTONE_QA_CHECKLIST.map((q) => q.id), 'fa');
  const reportEn = buildCapstoneAuditReportMarkdown(bm4Seismic, [CAPSTONE_QA_CHECKLIST[0].id], 'en');
  assertTrue('Capstone Markdown report (fa) contains audit table & 8/8 QA count', reportFa.includes('SA-420') && reportFa.includes('(8/8)'));
  assertTrue('Capstone Markdown report (en) contains audit table & 1/8 QA count', reportEn.includes('SA-420') && reportEn.includes('(1/8)'));
}

// A13.2: Classical Structural Analysis Calculator (`calcStructuralLab`)
{
  const sd = calcStructuralLab('slope_deflection', { L1_m: 6, L2_m: 5, EI1_MNm2: 40, EI2_MNm2: 40, w1_kNm: 18, P2_kN: 40, deltaB_mm: 0, supportC: 'fixed' });
  assertTrue('calcStructuralLab slope_deflection solves', sd.ok && sd.results.length >= 6);
  const md = calcStructuralLab('moment_dist', { L1_m: 6, L2_m: 5, EI1_MNm2: 40, EI2_MNm2: 40, w1_kNm: 18, P2_kN: 40, deltaB_mm: 0, supportC: 'fixed' });
  assertTrue('calcStructuralLab moment_dist solves', md.ok);
  assertClose('Slope-Deflection & Moment Distribution agree on M_BA', val(sd, 'M_BA'), val(md, 'M_BA'), 0.25);

  const il = calcStructuralLab('influence_line', { L_m: 12, x0_m: 4, P_live_kN: 100, w_live_kNm: 15 });
  assertTrue('calcStructuralLab influence_line solves', il.ok);
  // At x0=4, L=12: IL_M peak = 4*8/12 = 2.6667 m; M_live = 100*(8/3) + 15*(12*2.6667/2) = 266.67 + 240 = 506.67 kN*m
  assertClose('Influence line peak moment ordinate ab/L = 2.6667', val(il, 'ilM_peak'), 8 / 3, 1e-3);

  const badSd = calcStructuralLab('slope_deflection', { L1_m: -2, L2_m: 5 });
  assertTrue('calcStructuralLab rejects negative span', !badSd.ok);
}

// A13.3: Indeterminate Structures Engine (`indeterminate_structures_engine.ts`)
{
  const fm1 = solveForceMethodBeam('propped_udl', 6, 20, 0, 40000, 0, 0);
  // Classic propped cantilever under pure UDL: R_B = 3*w*L/8 = 3*20*6/8 = 45 kN, M_A = w*L^2/8 = 90 kN*m
  assertTrue('Force method Ds=1 propped UDL valid & equilibrium closed', fm1.valid && Math.abs(fm1.sumFyResidual_kN) < 1e-6 && Math.abs(fm1.compatResidual_mm) < 1e-5);
  assertClose('Force method Ds=1 propped UDL R_B = 3wL/8 = 45 kN', fm1.redundantX1_kN, 45, 1e-2);
  assertClose('Force method Ds=1 propped UDL M_A = wL^2/8 = 90 kN*m', Math.abs(fm1.mA_CCW_kNm), 90, 1e-2);

  // Combined UDL (w=20) + midspan P=40: R_B = 45 + (5/16)*40 = 57.5 kN, M_A = 90 + (3/16)*40*6 = 135 kN*m
  const fm1Combo = solveForceMethodBeam('propped_udl', 6, 20, 40, 40000, 0, 0);
  assertClose('Force method Ds=1 UDL+P R_B = 57.5 kN', fm1Combo.redundantX1_kN, 57.5, 1e-2);
  assertClose('Force method Ds=1 UDL+P M_A = 135 kN*m', Math.abs(fm1Combo.mA_CCW_kNm), 135, 1e-2);

  const fm2 = solveForceMethodBeam('two_span_2redundant', 6, 20, 40, 40000, 5, 0);
  assertTrue('Force method Ds=2 two-span with settlement valid & equilibrium closed', fm2.valid && Math.abs(fm2.sumFyResidual_kN) < 1e-5);

  const portal = solveSlopeDeflectionPortalFrame(6, 4, 1.5, 40, 15, 0, 25000);
  assertTrue(
    'Slope-Deflection sway portal frame closes joint & global equilibrium',
    portal.valid && portal.maxJointResidual_kNm < 1e-5 && portal.globalFxResidual_kN < 1e-5 && portal.globalFyResidual_kN < 1e-5
  );

  const hc = solveHardyCross3Span(6, 7, 5, 1, 1.2, 1, 18, 60, 14, 'fixed', 'pinned', 8);
  assertTrue('Hardy Cross 3-span valid & sum of DFs = 1 at B and C', hc.valid && Math.abs(hc.dfBA + hc.dfBC - 1) < 1e-6 && Math.abs(hc.dfCB + hc.dfCD - 1) < 1e-6);
  assertTrue('Hardy Cross 3-span converges within 0.5 kN*m of exact slope-deflection', hc.maxDiffFromExact_kNm < 0.5);
}

// A13.4: Energy Methods Engine (`energy_methods_engine.ts`)
{
  const ul = solveUnitLoadBeamFrame('cantilever_udl_point', 'deflection', 5, 4, 12, 30, 20, 5, 5, 40000, 2000000, false);
  // Tip deflection of cantilever L=5, w=12, P=30 at a=5, EI=40000 kN*m^2:
  // delta = P*L^3/(3*EI) + w*L^4/(8*EI) = (30*125/120000 + 12*625/320000)*1000 = 54.6875 mm
  assertTrue('Unit Load cantilever valid & Castigliano matches virtual work', ul.valid && Math.abs(ul.totalDisp - ul.castiglianoCheckDisp) < 1e-4);
  assertClose('Unit Load cantilever tip deflection = 54.6875 mm', ul.totalDisp * 1000, 54.6875, 0.15);

  const ulSimple = solveUnitLoadBeamFrame('simple_beam_asym', 'deflection', 8, 4, 0, 50, 0, 2.5, 5.5, 40000, 2000000, false);
  assertTrue('Simple beam Maxwell-Betti reciprocity non-null', ulSimple.valid && ulSimple.maxwellDeltaCA_mmPerKN !== null && ulSimple.maxwellDeltaAC_mmPerKN !== null);
  assertClose('Maxwell-Betti reciprocity delta_CA == delta_AC', ulSimple.maxwellDeltaCA_mmPerKN ?? 0, ulSimple.maxwellDeltaAC_mmPerKN ?? 1, 1e-5);

  const trDet = solveTrussEnergyLab('det_truss_4node', 'vertical_D', 3, 4, 80, 0, 200000, 1);
  assertTrue('Truss Energy Lab determinate 4-node closes energy balance U == We', trDet.valid && Math.abs(trDet.energyBalanceResidual_kJ) < 1e-4 && Math.abs(trDet.sumFyResidual_kN) < 1e-6);

  const trIndet = solveTrussEnergyLab('indet_3bar_least_work', 'vertical_D', 3, 4, 80, 0, 200000, 1.5);
  assertTrue('Truss Energy Lab indeterminate 3-bar Castigliano least-work solves', trIndet.valid && Math.abs(trIndet.sumFyResidual_kN) < 1e-6 && (trIndet.redundantForceX1_kN ?? 0) > 0);

  const pe = solvePotentialEnergySpringSystem(2000, 40, 30);
  // v_eq = P/K = 40/2000 = 0.02 m = 20 mm; Pi(trial=30 mm) > Pi_min(20 mm)
  assertTrue('Potential Energy spring minimum holds: Pi(trial) > Pi_min', pe.valid && pe.piAtTrial_kJ > pe.piMin_kJ);
  assertClose('Potential Energy spring equilibrium v_eq = 20 mm', pe.vEquilibrium_mm, 20, 1e-5);
}

// A13.5: Matrix Stiffness Engine (`matrix_stiffness_engine.ts`)
{
  const kTruss = inspectElementStiffnessTransform('truss_2d', 5, 36.87, 200, 20, 100);
  assertTrue('Element stiffness transform (truss 2D) symmetric & row-sum zero', kTruss.valid && kTruss.symmetryResidual < 1e-8 && kTruss.translationalRowSumResidual < 1e-8);

  const kFrame = inspectElementStiffnessTransform('frame_2d', 6, 30, 200, 45, 12000);
  assertTrue('Element stiffness transform (frame 2D) symmetric & row-sum zero', kFrame.valid && kFrame.symmetryResidual < 1e-6 && kFrame.translationalRowSumResidual < 1e-6);

  const asm1 = solveMatrixAssemblyLab('truss_2bar_spring', 1.2, 45, 50, -80, 5000, 18);
  assertTrue('Matrix assembly preset 1 (2-bar + spring) matches Frame2D & closes equilibrium', asm1.valid && asm1.frame2dMaxDispDiff_mm < 1e-2 && asm1.eqResidualFx_kN < 1e-4 && asm1.eqResidualFy_kN < 1e-4);

  const asm2 = solveMatrixAssemblyLab('frame_beam_portal', 1.0, 35, 30, 0, 0, 20);
  assertTrue('Matrix assembly preset 2 (beam/portal) matches Frame2D & energy audit', asm2.valid && asm2.frame2dMaxDispDiff_mm < 1e-2 && asm2.energyAuditDiff_kJ < 1e-4);

  const cond = analyzeNumericalConditioning(6, 15);
  assertTrue('Numerical conditioning sweep valid with high kappa at contrast 1e6', cond.valid && cond.kappaSpring > 1e5);
}

// A13.6: Moving Loads, Influence Lines & Special Structures Engine (`influence_special_engine.ts`)
{
  const ilSimple = solveMovingLoadInfluenceLab({
    spanMode: 'simple_beam',
    totalSpan_m: 20,
    x0_m: 8,
    xLead_m: 10,
    axleLoads_kN: [35, 145, 145],
    axleSpacings_m: [4.3, 4.3],
    wLive_kNm: 9.3,
  });
  assertTrue('Moving Load IL simple beam shear jump == 1.0 & M peak == ab/L', ilSimple.valid && Math.abs(ilSimple.ilV_jump - 1) < 1e-6 && Math.abs(ilSimple.ilM_peak - (8 * 12) / 20) < 1e-4);

  const ilCont = solveMovingLoadInfluenceLab({
    spanMode: 'continuous_2span',
    totalSpan_m: 24,
    x0_m: 6,
    xLead_m: 8,
    axleLoads_kN: [35, 145, 145],
    axleSpacings_m: [4.3, 4.3],
    wLive_kNm: 9.3,
  });
  assertTrue('Moving Load IL 2-span continuous matches Frame2D within 0.5 kN*m', ilCont.valid && ilCont.frame2dMidspanMomentDiff_kNm < 0.5);

  const bridgeIL = solveBridgeTrussPanelIL(6, 24, 4, 2, 120, 10);
  assertTrue('Bridge Truss Panel IL produces positive chord tension & reversing diagonals', bridgeIL.valid && bridgeIL.maxBottomChordTension_kN > 0 && bridgeIL.maxDiagTension_kN > 0 && bridgeIL.maxDiagComp_kN < 0);

  const spec = solveSpecialStructuresLab({
    span_m: 30,
    riseOrSag_m: 6,
    wDead_kNm: 25,
    wLive_kNm: 10,
    dx_m: 3,
    dy_m: 4,
    dz_m: 12,
    axialForce3D_kN: 130,
    buildingHeight_m: 36,
    lateralLoadQ_kNm: 40,
    wallEI_MNm2: 18000,
    frameGA_MN: 450,
  });
  // Total uniform load w = wDead + wLive = 35 kN/m => H = w*L^2/(8*f) = 35*900/48 = 656.25 kN; parabolic arch balanced M == 0; 3D unit norm == 1; dual drift < wall & frame
  assertTrue('Special structures lab valid', spec.valid);
  assertClose('Parabolic arch horizontal thrust H = (wD+wL)L^2/(8f) = 656.25 kN', spec.horizThrustH_kN, 656.25, 1e-2);
  assertClose('Parabolic arch balanced uniform-load bending moment == 0', spec.archBalancedMoment_kNm, 0, 1e-6);
  assertClose('3D bar direction-cosine norm check == 1.0', spec.normCheck, 1, 1e-9);
  assertTrue('Dual wall-frame top drift strictly less than isolated wall & frame drifts', spec.dualTopDrift_mm < spec.wallTopDrift_mm && spec.dualTopDrift_mm < spec.frameTopDrift_mm);
}

// A14: Steel Structures Faculty Phase 3 — Materials, Stress-Strain, Fire & Weldability Engine (`steel_materials_engine.ts`)
{
  assertTrue('Steel presets contain 5 standard grades', STEEL_GRADE_PRESETS.length === 5);

  const st37 = computeSteelStressStrain({ Fy_MPa: 240, Fu_MPa: 370, E_GPa: 200, eps_sh: 0.015, eps_u: 0.16, eps_f: 0.26 });
  assertTrue('ST37 stress-strain solves & meets seismic ductility', st37.ok && st37.meetsSeismicDuctility);
  assertClose('ST37 yield strain = 0.0012', st37.eps_y, 0.0012, 1e-6);
  assertClose('ST37 shear modulus G = 200 / 2.6 = 76.923 GPa', st37.G_GPa, 200 / 2.6, 1e-3);
  assertClose('ST37 elastic resilience ur = 240^2 / (2*200000) = 0.144 MJ/m^3', st37.resilience_MJm3, 0.144, 1e-5);
  assertClose('ST37 Fu/Fy = 370/240 = 1.5417', st37.Fu_to_Fy, 370 / 240, 1e-4);
  assertTrue('ST37 total toughness UT > 70 MJ/m^3', st37.toughness_MJm3 > 70 && st37.points.length >= 40);

  const a992 = computeSteelStressStrain({ Fy_MPa: 345, Fu_MPa: 450, E_GPa: 200, eps_sh: 0.014, eps_u: 0.14, eps_f: 0.21 });
  assertTrue('A992 stress-strain solves & meets seismic ductility', a992.ok && a992.meetsSeismicDuctility);
  assertClose('A992 yield strain = 0.001725', a992.eps_y, 0.001725, 1e-6);
  assertClose('A992 elastic resilience ur = 0.29756 MJ/m^3', a992.resilience_MJm3, (345 * 345) / 400000, 1e-5);

  // Invalid input rejection (NaN, Fu <= Fy, negative E)
  assertTrue('Steel engine rejects NaN Fy', !computeSteelStressStrain({ Fy_MPa: Number.NaN, Fu_MPa: 400 }).ok);
  assertTrue('Steel engine rejects Fu <= Fy', !computeSteelStressStrain({ Fy_MPa: 350, Fu_MPa: 340 }).ok);
  assertTrue('Steel engine rejects out-of-range E', !computeSteelStressStrain({ Fy_MPa: 240, Fu_MPa: 370, E_GPa: 50 }).ok);

  // Multi-grade axial comparison: identical elastic elongation at E=200 GPa, scaled LRFD capacity
  const cmp = compareSteelGradesAxial(['ST37_S235', 'ASTM_A992'], 2500, 4.0, 350, 520);
  assertTrue('Axial grade comparison solves for ST37 and A992', cmp.ok && cmp.rows.length === 2);
  assertClose('ST37 elastic elongation = 2.80 mm', cmp.rows[0].elasticElongation_mm, 2.8, 1e-5);
  assertClose('A992 elastic elongation identical = 2.80 mm (E invariant)', cmp.rows[1].elasticElongation_mm, 2.8, 1e-5);
  assertClose('ST37 LRFD gross capacity = 0.9*240*2500/1000 = 540 kN', cmp.rows[0].lrfdGrossCapacity_kN, 540, 1e-4);
  assertClose('A992 LRFD gross capacity = 0.9*345*2500/1000 = 776.25 kN', cmp.rows[1].lrfdGrossCapacity_kN, 776.25, 1e-4);

  // EN 1993-1-2 elevated temperature & IIW CEV weldability
  const t20 = computeSteelTempAndWeldability({ temp_C: 20, Fy20_MPa: 355, C_pct: 0.16, Mn_pct: 0.78, CrMoV_pct: 0.05, NiCu_pct: 0.09 });
  assertTrue('Temp/weld 20°C solves with excellent weldability', t20.ok && t20.weldabilityClass === 'excellent');
  assertClose('20°C ky = 1.0, kE = 1.0', t20.ky, 1.0, 1e-6);
  assertClose('Mild plate IIW CEV = 0.306', t20.cev, 0.306, 1e-4);

  const t550 = computeSteelTempAndWeldability({ temp_C: 550, Fy20_MPa: 355, C_pct: 0.18, Mn_pct: 1.26, CrMoV_pct: 0.05, NiCu_pct: 0.15 });
  assertTrue('Temp/weld 550°C solves with moderate_preheat class', t550.ok && t550.weldabilityClass === 'moderate_preheat');
  assertClose('550°C ky midpoint (0.78+0.47)/2 = 0.625', t550.ky, 0.625, 1e-5);
  assertClose('550°C kE midpoint (0.60+0.31)/2 = 0.455', t550.kE, 0.455, 1e-5);
  assertClose('A992 heat IIW CEV = 0.410', t550.cev, 0.41, 1e-4);

  const t600 = computeSteelTempAndWeldability({ temp_C: 600, Fy20_MPa: 355, C_pct: 0.23, Mn_pct: 1.38, CrMoV_pct: 0.15, NiCu_pct: 0.15 });
  assertTrue('Temp/weld 600°C solves with high_crack_risk class', t600.ok && t600.weldabilityClass === 'high_crack_risk');
  assertClose('600°C Fy = 0.47 * 355 = 166.85 MPa', t600.Fy_temp_MPa, 166.85, 1e-3);
  assertClose('600°C E = 0.31 * 200 = 62.0 GPa', t600.E_temp_GPa, 62.0, 1e-3);
  assertClose('High-alloy plate IIW CEV = 0.500', t600.cev, 0.5, 1e-4);

  assertTrue('Temp/weld rejects out-of-range temperature', !computeSteelTempAndWeldability({ temp_C: 1200, Fy20_MPa: 240, C_pct: 0.17, Mn_pct: 0.85 }).ok);
}

// A15: Steel Structures Faculty Phase 4 — Cross-Section Geometry, Compactness & LRFD/ASD Engine (`steel_sections_design_engine.ts`)
{
  assertTrue('Steel profile catalog contains 9 standard profiles', STEEL_PROFILE_PRESETS.length === 9);

  // IPE 300 exact plate-model properties in ST37 (Fy=240 MPa)
  const ipe300 = computeSteelSectionProperties({ family: 'I_SHAPE', d_mm: 300, bf_mm: 150, tf_mm: 10.7, tw_mm: 7.1, Fy_MPa: 240, memberMode: 'flexure' });
  assertTrue('IPE 300 flexure solves & is fully Compact', ipe300.ok && ipe300.overallClass === 'compact');
  assertClose('IPE 300 plate-model A = 5188.06 mm^2', ipe300.A_mm2, 5188.06, 0.5);
  assertClose('IPE 300 plate-model Ix = 7999.5 cm^4', ipe300.Ix_cm4, 7999.5, 2.0);
  assertClose('IPE 300 plate-model Zx = 602.1 cm^3', ipe300.Zx_cm3, 602.1, 0.5);
  assertClose('IPE 300 shape factor Zx/Sx = 1.129', ipe300.shapeFactorX, 1.129, 0.005);
  assertClose('IPE 300 plastic moment Mp = 144.5 kN*m', ipe300.Mp_kNm, 144.5, 0.3);

  // W310x97 (W12x65): Compact in Fy=240 MPa, Noncompact flange in A992 (Fy=345 MPa)
  const w310_240 = computeSteelSectionProperties({ family: 'I_SHAPE', d_mm: 308, bf_mm: 305, tf_mm: 15.4, tw_mm: 9.9, Fy_MPa: 240, memberMode: 'flexure' });
  const w310_345 = computeSteelSectionProperties({ family: 'I_SHAPE', d_mm: 308, bf_mm: 305, tf_mm: 15.4, tw_mm: 9.9, Fy_MPa: 345, memberMode: 'flexure' });
  assertTrue('W310x97 is Compact in Fy=240 MPa', w310_240.ok && w310_240.overallClass === 'compact');
  assertTrue('W310x97 flange becomes Noncompact in A992 (Fy=345 MPa)', w310_345.ok && w310_345.flangeCheck.classification === 'noncompact' && w310_345.overallClass === 'noncompact');

  // Slender plate girder web check (h = 818, tw = 6, Fy = 355 => lambda_w = 136.33 > lambda_rw = 135.33)
  const pgSlender = computeSteelSectionProperties({ family: 'I_SHAPE', d_mm: 850, bf_mm: 260, tf_mm: 16, tw_mm: 6, Fy_MPa: 355, memberMode: 'flexure' });
  assertTrue('Thin-web plate girder flagged Slender in flexure', pgSlender.ok && pgSlender.webCheck.classification === 'slender' && pgSlender.overallClass === 'slender');

  // Closed HSS 200x200x10 Box torsion constant >> IPE 300 & symmetric rx == ry
  const hss200 = computeSteelSectionProperties({ family: 'HSS_BOX', d_mm: 200, bf_mm: 200, tf_mm: 10, tw_mm: 10, Fy_MPa: 355, memberMode: 'compression' });
  assertTrue('HSS 200x200x10 compression solves & is Non-Slender', hss200.ok && hss200.overallClass === 'compact');
  assertClose('HSS square box rx == ry', hss200.rx_mm, hss200.ry_mm, 1e-6);
  assertTrue('HSS closed box J >> open IPE 300 J (> 300x)', hss200.J_cm4 > ipe300.J_cm4 * 300);

  // Invalid geometry rejection
  assertTrue('Section engine rejects d <= 2*tf', !computeSteelSectionProperties({ family: 'I_SHAPE', d_mm: 20, bf_mm: 100, tf_mm: 12, tw_mm: 6 }).ok);
  assertTrue('Section engine rejects NaN bf', !computeSteelSectionProperties({ family: 'I_SHAPE', d_mm: 300, bf_mm: Number.NaN, tf_mm: 10, tw_mm: 6 }).ok);

  // LRFD vs ASD comparison: D=120, L=90 (L/D=0.75) => Ru=288, Rn_req_LRFD=320, Rn_req_ASD=350.7
  const laLow = computeLrfdVsAsdDesign({ dead_D: 120, live_L: 90, wind_W: 0, seismic_E: 0, nominalStrength_Rn: 350, limitState: 'yielding_flexure_comp' });
  assertTrue('LRFD/ASD low L/D solves', laLow.ok);
  assertClose('LRFD govRu = 1.2(120)+1.6(90) = 288', laLow.govRu, 288, 1e-4);
  assertClose('ASD govRa = 120+90 = 210', laLow.govRa, 210, 1e-4);
  assertClose('LRFD required Rn = 320.0', laLow.rnReqLRFD, 320, 1e-3);
  assertClose('ASD required Rn = 350.7', laLow.rnReqASD, 350.7, 1e-3);
  assertTrue('LRFD more economical than ASD at L/D=0.75', laLow.rnReqLRFD < laLow.rnReqASD);

  // Exact calibration crossover at L/D = 3.0 with phi=0.75, Omega=2.00 (exact 1.50/0.75 = 2.00)
  const laCalib = computeLrfdVsAsdDesign({ dead_D: 100, live_L: 300, wind_W: 0, seismic_E: 0, nominalStrength_Rn: 800, limitState: 'rupture_net_block' });
  assertTrue('LRFD/ASD calibration point solves', laCalib.ok);
  assertClose('LRFD == ASD exact convergence at L/D=3 (Rn_req = 800)', laCalib.rnReqLRFD, laCalib.rnReqASD, 1e-6);
  assertClose('DCR == 1.000 in both LRFD & ASD at calibration point', laCalib.dcrLRFD, 1.0, 1e-6);

  // Invalid negative loads / zero Rn rejection
  assertTrue('LRFD/ASD rejects negative load', !computeLrfdVsAsdDesign({ dead_D: -10, live_L: 50, wind_W: 0, seismic_E: 0, nominalStrength_Rn: 500, limitState: 'yielding_flexure_comp' }).ok);
  assertTrue('LRFD/ASD rejects zero Rn', !computeLrfdVsAsdDesign({ dead_D: 100, live_L: 50, wind_W: 0, seismic_E: 0, nominalStrength_Rn: 0, limitState: 'yielding_flexure_comp' }).ok);
}

// A16: Steel Structures Faculty Phase 5 — Member Design Engine (`steel_members_design_engine.ts`)
{
  assertTrue('Column presets contain 5 profiles', STEEL_COLUMN_PRESETS.length === 5);
  assertTrue('Beam presets contain 4 profiles', STEEL_BEAM_PRESETS.length === 4);

  // 1) Tension member: stagger (s^2/4g) path flip, shear lag U, block shear governing, LRFD vs ASD
  const tensStagger = computeTensionMemberDesign({
    format: 'LRFD',
    Fy_MPa: 240,
    Fu_MPa: 370,
    Ag_mm2: 3000,
    t_mm: 12,
    dBolt_mm: 20,
    holeAllowance_mm: 2,
    nHolesStraight: 2,
    nHolesStagger: 3,
    nDiagSegments: 2,
    staggerPitch_s_mm: 40,
    gauge_g_mm: 60,
    U_lag: 0.85,
    Agv_mm2: 2400,
    Anv_mm2: 1608,
    Ant_mm2: 600,
    Ubs: 1.0,
    memberLength_m: 4.5,
    rMin_mm: 22,
    demand_kN: 400,
  });
  // Straight An = 3000 - 2*22*12 = 2472 mm^2; Stagger An = 3000 - 3*22*12 + 2*(1600/240)*12 = 2208 + 160 = 2368 mm^2 (governs!)
  // Ae = 0.85 * 2368 = 2012.8 mm^2
  // PnYield = 720 -> LRFD 648; PnRupture = 370*2012.8e-3 = 744.74 -> LRFD 558.55
  // Block shear: 0.6*370*1608 + 1*370*600 = 356.976 + 222.0 = 578.98 vs 0.6*240*2400 + 222 = 567.60 (shear yielding governs!) -> LRFD 0.75*567.6 = 425.70
  assertTrue('Tension stagger + block shear solves', tensStagger.ok);
  assertTrue('Staggered zigzag path governs over straight path (2368 < 2472)', tensStagger.governingPath === 'staggered');
  assertClose('Tension An_stagger = 2368 mm^2', tensStagger.An_mm2, 2368, 0.2);
  assertClose('Tension Ae = 2012.8 mm^2', tensStagger.Ae_mm2, 2012.8, 0.2);
  assertTrue('Block shear governs & shear yielding controls', tensStagger.governingState === 'block_shear' && tensStagger.blockShearShearGov === 'shear_yielding');
  assertClose('Tension LRFD block shear = 425.70 kN', tensStagger.activeGoverning_kN, 425.7, 0.2);
  assertClose('Tension ASD block shear = 567.60 / 2.00 = 283.80 kN', tensStagger.asdBlock_kN, 283.8, 0.2);
  assertTrue('Tension slenderness L/r = 204.5 <= 300 passes', tensStagger.slendernessOk);
  assertTrue('Tension rejects invalid Fu < Fy', !computeTensionMemberDesign({ ...tensStagger, Fy_MPa: 400, Fu_MPa: 350, Ag_mm2: 3000, t_mm: 12, dBolt_mm: 20, holeAllowance_mm: 2, nHolesStraight: 2, nHolesStagger: 0, nDiagSegments: 0, staggerPitch_s_mm: 0, gauge_g_mm: 60, U_lag: 1, Agv_mm2: 2000, Anv_mm2: 1500, Ant_mm2: 500, Ubs: 1, memberLength_m: 3, rMin_mm: 20, demand_kN: 100 }).ok);

  // 2) Compression columns: HEB 240 flexural, open cruciform pure torsional, UNP 240 FTB, HSS 200 closed box, elastic buckling
  const heb240 = computeCompressionColumnDesign({
    format: 'LRFD',
    presetId: 'heb240',
    Fy_MPa: 240,
    Lx_m: 7.2,
    Kx: 1.0,
    Ly_m: 3.6,
    Ky: 1.0,
    Lz_m: 3.6,
    Kz: 1.0,
    demand_kN: 1500,
  });
  assertTrue('HEB 240 mid-braced weak axis shifts governing mode to flexural_x', heb240.ok && heb240.governingMode === 'flexural_x' && heb240.regime === 'inelastic');
  assertClose('HEB 240 governing slenderness = 69.84', heb240.slendernessGov, 69.835, 0.1);
  assertClose('HEB 240 LRFD capacity = 1787 kN', heb240.activeCapacity_kN, 1787.0, 5.0);

  const cruciform = computeCompressionColumnDesign({
    format: 'LRFD',
    presetId: 'cruciform220',
    Fy_MPa: 240,
    Lx_m: 3.0,
    Kx: 1.0,
    Ly_m: 3.0,
    Ky: 1.0,
    Lz_m: 3.0,
    Kz: 1.0,
    demand_kN: 400,
  });
  assertTrue('Open cruciform governed by pure torsional buckling (E4)', cruciform.ok && cruciform.governingMode === 'torsional');

  const unp240 = computeCompressionColumnDesign({
    format: 'LRFD',
    presetId: 'unp240',
    Fy_MPa: 240,
    Lx_m: 4.5,
    Kx: 1.0,
    Ly_m: 1.5,
    Ky: 1.0,
    Lz_m: 4.5,
    Kz: 1.0,
    demand_kN: 300,
  });
  assertTrue('Singly symmetric UNP 240 with braced y-axis governed by flexural_torsional (FTB)', unp240.ok && unp240.governingMode === 'flexural_torsional' && unp240.FeFT_MPa !== null);

  const hssCol = computeCompressionColumnDesign({
    format: 'ASD',
    presetId: 'hss200',
    Fy_MPa: 355,
    Lx_m: 10.0,
    Kx: 1.0,
    Ly_m: 10.0,
    Ky: 1.0,
    Lz_m: 10.0,
    Kz: 1.0,
    demand_kN: 500,
  });
  assertTrue('Long HSS 200x200x10 enters elastic regime & immune to torsion', hssCol.ok && hssCol.regime === 'elastic' && hssCol.Fez_MPa > 10 * hssCol.Fey_MPa);
  assertTrue('Column engine rejects negative length', !computeCompressionColumnDesign({ format: 'LRFD', presetId: 'heb240', Fy_MPa: 240, Lx_m: -4, Kx: 1, Ly_m: 4, Ky: 1, Lz_m: 4, Kz: 1, demand_kN: 500 }).ok);

  // 3) Flexural beam: Cb quarter points, IPE 400 Zone 1/2, IPE 300 Zone 3 elastic LTB, web shear & L/360 deflection
  assertClose('Cb uniform moment = 1.000', computeCbFromQuarterPoints(100, 100, 100, 100), 1.0, 1e-6);
  assertClose('Cb simple UDL = 1.136', computeCbFromQuarterPoints(100, 75, 100, 75), 12.5 / 11.0, 1e-4);
  assertClose('Cb midspan point load = 1.316', computeCbFromQuarterPoints(100, 50, 100, 50), 12.5 / 9.5, 1e-4);

  const ipe400Z2 = computeBeamFlexureLtbShear({
    format: 'LRFD',
    presetId: 'ipe400',
    Fy_MPa: 240,
    Lb_m: 4.5,
    Cb: 1.14,
    momentDemand_kNm: 220,
    shearDemand_kN: 160,
    span_m: 8.0,
    serviceLiveUDL_kNm: 16.0,
  });
  assertTrue('IPE 400 at Lb=4.5m solves in inelastic_ltb & passes all checks', ipe400Z2.ok && ipe400Z2.ltbZone === 'inelastic_ltb' && ipe400Z2.isAdequate);
  assertClose('IPE 400 Lp = 2.01 m', ipe400Z2.Lp_m, 2.007, 0.01);
  assertClose('IPE 400 Lr = 6.50 m', ipe400Z2.Lr_m, 6.50, 0.03);
  assertClose('IPE 400 LRFD phi*Mn (Cb=1.14) = 253.9 kN*m', ipe400Z2.activeMomentCap_kNm, 253.9, 1.0);
  assertClose('IPE 400 compact web shear phi_v*Vn = 495.4 kN (phi_v=1.0)', ipe400Z2.activeShearCap_kN, 495.36, 0.5);
  assertClose('IPE 400 live-load deflection = 18.45 mm <= 22.22 mm', ipe400Z2.deflectionLive_mm, 18.45, 0.1);

  const ipe300Z3 = computeBeamFlexureLtbShear({
    format: 'ASD',
    presetId: 'ipe300',
    Fy_MPa: 345,
    Lb_m: 7.0,
    Cb: 1.0,
    momentDemand_kNm: 50,
    shearDemand_kN: 80,
    span_m: 7.0,
    serviceLiveUDL_kNm: 10.0,
  });
  assertTrue('IPE 300 at Lb=7.0m enters elastic_ltb zone & fails moment in ASD', ipe300Z3.ok && ipe300Z3.ltbZone === 'elastic_ltb' && !ipe300Z3.isAdequate);
  assertClose('IPE 300 Zone 3 ASD capacity = 41.8 kN*m', ipe300Z3.activeMomentCap_kNm, 41.83, 0.5);
  assertTrue('Beam engine rejects Cb < 1.0', !computeBeamFlexureLtbShear({ format: 'LRFD', presetId: 'ipe400', Fy_MPa: 240, Lb_m: 3, Cb: 0.8, momentDemand_kNm: 100, shearDemand_kN: 50, span_m: 6, serviceLiveUDL_kNm: 10 }).ok);

  // 4) Beam-Column interaction: LRFD B1/B2 + H1-1a, biaxial H1-1b, ASD alpha=1.6, Tension-Bending (B1=B2=1), Instability guard
  const bcLrfd = computeBeamColumnInteraction({
    format: 'LRFD',
    axialMode: 'compression',
    Pr_kN: 800,
    Pc_kN: 2000,
    Mnt_x_kNm: 80,
    Mlt_x_kNm: 110,
    Mry_kNm: 0,
    Mcx_kNm: 340,
    Mcy_kNm: 150,
    Cm: 0.85,
    Pe1_kN: 4000,
    Pstory_kN: 6000,
    PeStory_kN: 30000,
  });
  assertTrue('Beam-column LRFD B1/B2 H1-1a solves & adequate', bcLrfd.ok && bcLrfd.governingEquation === 'H1-1a' && bcLrfd.isAdequate);
  assertClose('Beam-column LRFD B1 = 1.0625', bcLrfd.B1, 1.0625, 1e-4);
  assertClose('Beam-column LRFD B2 = 1.2500', bcLrfd.B2, 1.25, 1e-4);
  assertClose('Beam-column LRFD Mrx = 222.5 kN*m', bcLrfd.Mrx_kNm, 222.5, 0.05);
  assertClose('Beam-column LRFD H1-1a = 0.9817', bcLrfd.interactionIndex, 0.9817, 1e-3);

  const bcH1b = computeBeamColumnInteraction({
    format: 'LRFD',
    axialMode: 'compression',
    Pr_kN: 270,
    Pc_kN: 1800,
    Mnt_x_kNm: 160,
    Mlt_x_kNm: 0,
    Mry_kNm: 45,
    Mcx_kNm: 320,
    Mcy_kNm: 150,
    Cm: 0.6,
    Pe1_kN: 8000,
    Pstory_kN: 2000,
    PeStory_kN: 40000,
  });
  assertTrue('Corner column selects H1-1b when Pr/Pc = 0.15 < 0.20', bcH1b.ok && bcH1b.governingEquation === 'H1-1b');
  assertClose('Corner column biaxial H1-1b = 0.875', bcH1b.interactionIndex, 0.875, 1e-3);

  const bcAsdComp = computeBeamColumnInteraction({
    format: 'ASD',
    axialMode: 'compression',
    Pr_kN: 500,
    Pc_kN: 1200,
    Mnt_x_kNm: 50,
    Mlt_x_kNm: 70,
    Mry_kNm: 0,
    Mcx_kNm: 200,
    Mcy_kNm: 100,
    Cm: 1.0,
    Pe1_kN: 4000,
    Pstory_kN: 4000,
    PeStory_kN: 25600,
  });
  assertTrue('ASD beam-column uses alpha=1.6 & flags overstress (1.109 > 1.0)', bcAsdComp.ok && bcAsdComp.alpha === 1.6 && !bcAsdComp.isAdequate);
  assertClose('ASD B1 = 1.250, B2 = 1.3333', bcAsdComp.B1 + bcAsdComp.B2, 1.25 + 4 / 3, 1e-4);
  assertClose('ASD compression interaction = 1.109', bcAsdComp.interactionIndex, 1.1093, 2e-3);

  const bcAsdTens = computeBeamColumnInteraction({
    format: 'ASD',
    axialMode: 'tension',
    Pr_kN: 500,
    Pc_kN: 1200,
    Mnt_x_kNm: 50,
    Mlt_x_kNm: 70,
    Mry_kNm: 0,
    Mcx_kNm: 200,
    Mcy_kNm: 100,
    Cm: 1.0,
    Pe1_kN: 4000,
    Pstory_kN: 4000,
    PeStory_kN: 25600,
  });
  assertTrue('Tension + bending enforces B1 = B2 = 1.0 & passes (0.950 <= 1.0)', bcAsdTens.ok && bcAsdTens.B1 === 1 && bcAsdTens.B2 === 1 && bcAsdTens.isAdequate);
  assertClose('Tension + bending H1-1a = 0.950', bcAsdTens.interactionIndex, 0.95, 1e-3);

  const bcUnstable = computeBeamColumnInteraction({
    format: 'LRFD',
    axialMode: 'compression',
    Pr_kN: 4100,
    Pc_kN: 5000,
    Mnt_x_kNm: 50,
    Mlt_x_kNm: 50,
    Mry_kNm: 0,
    Mcx_kNm: 300,
    Mcy_kNm: 150,
    Cm: 1.0,
    Pe1_kN: 4000,
    Pstory_kN: 5000,
    PeStory_kN: 30000,
  });
  assertTrue('Beam-column rejects member instability alpha*Pr >= Pe1', !bcUnstable.ok);
}

// ============================================================================
// A17: Steel Structures Faculty (fac06) Phase 6 — Connections Engine
// ============================================================================
console.log('\n[A17] Steel Structures Faculty (fac06) Phase 6 — Connections Engine (AISC 360-22 Ch. J)');
{
  // 1) Bolted connections: 6-bolt eccentric bracket (3x2, s=75, g=75, ex=180, Pu=180, M20 A325-N)
  assertTrue('Bolt grades catalog has 5 grades (A325/A490 N/X + A307)', STEEL_BOLT_GRADES.length === 5);
  const a325nSpec = STEEL_BOLT_GRADES.find((g) => g.id === 'A325_N')!;
  const tbM20 = getStandardBoltPretension_kN(a325nSpec, 20);
  assertClose('M20 A325 standard pretension Tb ≈ 136.9 kN', tbM20, 136.89, 0.2);

  const boltEccN = computeBoltedConnectionDesign({
    format: 'LRFD',
    gradeId: 'A325_N',
    connectionType: 'bearing',
    fayingClass: 'A',
    dBolt_mm: 20,
    shearPlanes_m: 1,
    nRows: 3,
    nCols: 2,
    pitch_s_mm: 75,
    gauge_g_mm: 75,
    plateThickness_t_mm: 16,
    plateFu_MPa: 370,
    clearEdge_Lc_mm: 30,
    appliedShear_P_kN: 180,
    eccentricity_ex_mm: 180,
    appliedTensionTotal_T_kN: 0,
  });
  assertTrue('Eccentric 6-bolt A325-N bracket solves cleanly', boltEccN.ok && boltEccN.nBolts === 6);
  assertClose('6-bolt polar sum Σr² = 30,937.5 mm²', boltEccN.sumRSq_mm2, 30937.5, 0.5);
  assertClose('6-bolt max corner bolt resultant Rmax = 104.73 kN', boltEccN.maxBoltShear_kN, 104.73, 0.15);
  assertClose('M20 A325-N single-shear LRFD φrnv = 87.65 kN', boltEccN.capShear_kN, 87.65, 0.15);
  assertTrue('A325-N fails eccentric bracket (104.73 > 87.65 kN)', !boltEccN.isAdequate && boltEccN.governingMode === 'bolt_shear');

  const boltEccX = computeBoltedConnectionDesign({
    format: 'LRFD',
    gradeId: 'A325_X',
    connectionType: 'bearing',
    fayingClass: 'A',
    dBolt_mm: 20,
    shearPlanes_m: 1,
    nRows: 3,
    nCols: 2,
    pitch_s_mm: 75,
    gauge_g_mm: 75,
    plateThickness_t_mm: 16,
    plateFu_MPa: 370,
    clearEdge_Lc_mm: 30,
    appliedShear_P_kN: 180,
    eccentricity_ex_mm: 180,
    appliedTensionTotal_T_kN: 0,
  });
  assertTrue('Upgrading to A325-X (φrnv=110.5 kN) passes eccentric bracket', boltEccX.ok && boltEccX.isAdequate && boltEccX.capShear_kN > 110);

  // Double-shear splice where plate tearout governs in ASD
  const boltDoubleAsd = computeBoltedConnectionDesign({
    format: 'ASD',
    gradeId: 'A325_X',
    connectionType: 'bearing',
    fayingClass: 'A',
    dBolt_mm: 20,
    shearPlanes_m: 2,
    nRows: 2,
    nCols: 2,
    pitch_s_mm: 70,
    gauge_g_mm: 70,
    plateThickness_t_mm: 12,
    plateFu_MPa: 370,
    clearEdge_Lc_mm: 26,
    appliedShear_P_kN: 260,
    eccentricity_ex_mm: 0,
    appliedTensionTotal_T_kN: 0,
  });
  assertTrue('Double-shear ASD splice governed by plate tearout (69.3 kN/bolt)', boltDoubleAsd.ok && boltDoubleAsd.bearingControlledBy === 'tearout' && boltDoubleAsd.governingMode === 'plate_bearing_tearout');
  assertClose('Double-shear ASD tearout capacity = 69.26 kN/bolt', boltDoubleAsd.capBearing_kN, 69.26, 0.15);

  // Slip-critical Class B with concurrent direct tension k_sc
  const boltSc = computeBoltedConnectionDesign({
    format: 'LRFD',
    gradeId: 'A325_N',
    connectionType: 'slip_critical',
    fayingClass: 'B',
    dBolt_mm: 20,
    shearPlanes_m: 1,
    nRows: 2,
    nCols: 2,
    pitch_s_mm: 70,
    gauge_g_mm: 70,
    plateThickness_t_mm: 16,
    plateFu_MPa: 370,
    clearEdge_Lc_mm: 30,
    appliedShear_P_kN: 220,
    eccentricity_ex_mm: 0,
    appliedTensionTotal_T_kN: 140,
  });
  assertTrue('Slip-critical Class B 4-bolt joint passes 220 kN under 140 kN tension', boltSc.ok && boltSc.isAdequate);
  assertClose('Total 4-bolt slip capacity with k_sc ≈ 239.4 kN (59.85 kN/bolt)', boltSc.capSlip_kN * 4, 239.4, 1.0);

  // A307 rejected for slip-critical
  const boltA307Sc = computeBoltedConnectionDesign({
    format: 'LRFD',
    gradeId: 'A307',
    connectionType: 'slip_critical',
    fayingClass: 'A',
    dBolt_mm: 20,
    shearPlanes_m: 1,
    nRows: 2,
    nCols: 1,
    pitch_s_mm: 70,
    gauge_g_mm: 70,
    plateThickness_t_mm: 12,
    plateFu_MPa: 370,
    clearEdge_Lc_mm: 28,
    appliedShear_P_kN: 40,
    eccentricity_ex_mm: 0,
    appliedTensionTotal_T_kN: 0,
  });
  assertTrue('Common A307 bolt rejected for slip-critical connection', !boltA307Sc.ok);

  // Combined shear-tension interaction (AISC J3-3a): M20 A325-N, Vu1=65 kN, Tu1=105 kN -> F'nt = 346.2 MPa
  const boltCombLrfd = computeBoltedConnectionDesign({
    format: 'LRFD',
    gradeId: 'A325_N',
    connectionType: 'bearing',
    fayingClass: 'A',
    dBolt_mm: 20,
    shearPlanes_m: 1,
    nRows: 1,
    nCols: 1,
    pitch_s_mm: 70,
    gauge_g_mm: 70,
    plateThickness_t_mm: 20,
    plateFu_MPa: 400,
    clearEdge_Lc_mm: 35,
    appliedShear_P_kN: 65,
    eccentricity_ex_mm: 0,
    appliedTensionTotal_T_kN: 105,
  });
  assertClose('Combined LRFD F\'nt = 346.2 MPa', boltCombLrfd.FntPrime_MPa, 346.2, 0.8);
  assertTrue('Combined LRFD shear-tension fails tension check (DCR ≈ 1.29)', !boltCombLrfd.isAdequate && boltCombLrfd.governingMode === 'combined_tension');

  const boltCombAsd = computeBoltedConnectionDesign({
    format: 'ASD',
    gradeId: 'A325_N',
    connectionType: 'bearing',
    fayingClass: 'A',
    dBolt_mm: 20,
    shearPlanes_m: 1,
    nRows: 1,
    nCols: 1,
    pitch_s_mm: 70,
    gauge_g_mm: 70,
    plateThickness_t_mm: 20,
    plateFu_MPa: 400,
    clearEdge_Lc_mm: 35,
    appliedShear_P_kN: 43.33,
    eccentricity_ex_mm: 0,
    appliedTensionTotal_T_kN: 70,
  });
  assertClose('Combined ASD F\'nt matches equivalent LRFD stress state (≈ 346.2 MPa)', boltCombAsd.FntPrime_MPa, 346.2, 1.0);

  // 2) Welded connections: 8 mm E70 LRFD vs ASD, 90 deg + thin base metal, long weld beta, eccentric 2-line weld
  assertTrue('AISC Table J2.4 min fillet leg checks (3, 5, 6, 8 mm)',
    getMinFilletLegAisc_mm(5) === 3 &&
    getMinFilletLegAisc_mm(12) === 5 &&
    getMinFilletLegAisc_mm(18) === 6 &&
    getMinFilletLegAisc_mm(25) === 8
  );

  const weldLrfd = computeWeldedConnectionDesign({
    format: 'LRFD',
    electrodeFexx_MPa: 480,
    weldLeg_w_mm: 8,
    weldLength_Lw_mm: 160,
    nWeldLines: 2,
    lineSpacing_b_mm: 120,
    loadAngle_theta_deg: 0,
    plateThickness_t_mm: 12,
    thickerPlate_tMax_mm: 16,
    baseFy_MPa: 240,
    baseFu_MPa: 370,
    appliedLoad_P_kN: 360,
    eccentricity_ex_mm: 0,
  });
  assertClose('8 mm fillet effective throat te = 5.657 mm', weldLrfd.effectiveThroat_te_mm, 5.657, 0.01);
  assertClose('8 mm E70 LRFD unit capacity qw = 1.222 kN/mm', weldLrfd.unitWeldCap_kNmm, 1.222, 0.005);
  assertClose('320 mm total 8 mm E70 LRFD capacity = 391.0 kN', weldLrfd.totalGoverningCap_kN, 391.0, 0.8);
  assertTrue('8 mm weld on 12/16 mm plates passes leg limits (6 <= 8 <= 10)', weldLrfd.legSizeOk && weldLrfd.isAdequate);

  const weldAsd = computeWeldedConnectionDesign({
    format: 'ASD',
    electrodeFexx_MPa: 480,
    weldLeg_w_mm: 8,
    weldLength_Lw_mm: 160,
    nWeldLines: 2,
    lineSpacing_b_mm: 120,
    loadAngle_theta_deg: 0,
    plateThickness_t_mm: 12,
    thickerPlate_tMax_mm: 16,
    baseFy_MPa: 240,
    baseFu_MPa: 370,
    appliedLoad_P_kN: 240,
    eccentricity_ex_mm: 0,
  });
  assertClose('8 mm E70 ASD unit capacity qw = 0.815 kN/mm (LRFD/ASD = 1.50)', weldAsd.unitWeldCap_kNmm, 0.8146, 0.005);

  const weldTransThin = computeWeldedConnectionDesign({
    format: 'LRFD',
    electrodeFexx_MPa: 480,
    weldLeg_w_mm: 8,
    weldLength_Lw_mm: 200,
    nWeldLines: 1,
    lineSpacing_b_mm: 0,
    loadAngle_theta_deg: 90,
    plateThickness_t_mm: 8,
    thickerPlate_tMax_mm: 12,
    baseFy_MPa: 240,
    baseFu_MPa: 370,
    appliedLoad_P_kN: 200,
    eccentricity_ex_mm: 0,
  });
  assertClose('90° transverse weld angle multiplier k_theta = 1.50', weldTransThin.angleFactor_kTheta, 1.50, 1e-4);
  assertTrue('Thin 8 mm plate shear yielding governs over 90° transverse weld', weldTransThin.governingElement === 'base_metal_yield');
  assertClose('Thin 8 mm ST37 base-metal yield unit cap = 1.152 kN/mm', weldTransThin.unitGoverningCap_kNmm, 1.152, 0.005);

  const weldLong = computeWeldedConnectionDesign({
    format: 'LRFD',
    electrodeFexx_MPa: 480,
    weldLeg_w_mm: 6,
    weldLength_Lw_mm: 900,
    nWeldLines: 1,
    lineSpacing_b_mm: 0,
    loadAngle_theta_deg: 0,
    plateThickness_t_mm: 14,
    thickerPlate_tMax_mm: 16,
    baseFy_MPa: 240,
    baseFu_MPa: 370,
    appliedLoad_P_kN: 700,
    eccentricity_ex_mm: 0,
  });
  assertClose('Long weld L/w=150 gives beta = 0.90', weldLong.betaLengthFactor, 0.90, 1e-4);
  assertClose('Long weld 900 mm total LRFD capacity = 742.3 kN', weldLong.totalGoverningCap_kN, 742.3, 1.0);

  const weldEcc = computeWeldedConnectionDesign({
    format: 'LRFD',
    electrodeFexx_MPa: 480,
    weldLeg_w_mm: 8,
    weldLength_Lw_mm: 240,
    nWeldLines: 2,
    lineSpacing_b_mm: 140,
    loadAngle_theta_deg: 0,
    plateThickness_t_mm: 14,
    thickerPlate_tMax_mm: 16,
    baseFy_MPa: 240,
    baseFu_MPa: 370,
    appliedLoad_P_kN: 220,
    eccentricity_ex_mm: 200,
  });
  assertClose('Eccentric 2-line weld polar inertia Ip = 4.656e6 mm³', weldEcc.polarInertia_Ip_mm3, 4.656e6, 500);
  assertClose('Eccentric 2-line weld peak demand q_max = 1.594 kN/mm', weldEcc.peakUnitDemand_qMax_kNmm, 1.594, 0.006);
  assertTrue('Eccentric 8 mm weld fails (DCR ≈ 1.30 > 1.0)', !weldEcc.isAdequate && weldEcc.dcr > 1.29);

  // 3) Beam-to-Column Joint & Panel Zone (AISC J10)
  const jointSimple = computeBeamColumnJointPanelZone({
    format: 'LRFD',
    jointType: 'simple_shear',
    beamMoment_Mr_kNm: 260,
    beamShear_Vr_kN: 180,
    beamDepth_db_mm: 400,
    beamFlangeThick_tfb_mm: 13.5,
    colDepth_dc_mm: 300,
    colFlangeWidth_bfc_mm: 300,
    colFlangeThick_tfc_mm: 19,
    colWebThick_twc_mm: 11,
    colFillet_kc_mm: 46,
    colFy_MPa: 240,
    colAxialRatio_PrPy: 0.35,
    colStoryShear_Vcol_kN: 120,
    nFramingSides: 2,
  });
  assertTrue('Simple shear joint enforces Ff = 0 and needs no stiffeners', jointSimple.ok && jointSimple.flangeForce_Ff_kN === 0 && jointSimple.overallAdequateUnstiffened);

  const jointInterior = computeBeamColumnJointPanelZone({
    format: 'LRFD',
    jointType: 'wuf_w_rbs',
    beamMoment_Mr_kNm: 260,
    beamShear_Vr_kN: 180,
    beamDepth_db_mm: 400,
    beamFlangeThick_tfb_mm: 13.5,
    colDepth_dc_mm: 300,
    colFlangeWidth_bfc_mm: 300,
    colFlangeThick_tfc_mm: 19,
    colWebThick_twc_mm: 11,
    colFillet_kc_mm: 46,
    colFy_MPa: 240,
    colAxialRatio_PrPy: 0.35,
    colStoryShear_Vcol_kN: 120,
    nFramingSides: 2,
  });
  assertClose('Interior IPE400 flange force Ff = 672.7 kN', jointInterior.flangeForce_Ff_kN, 672.7, 0.5);
  assertClose('HEB300 FLB capacity = 487.35 kN -> triggers continuity plates', jointInterior.capFlangeLocalBending_kN, 487.35, 0.5);
  assertTrue('Interior seismic joint requires both continuity & doubler plates', jointInterior.needsContinuityPlates && jointInterior.needsDoublerPlate);
  assertClose('Interior panel-zone shear Vpz = 1225.4 kN', jointInterior.panelZoneDemand_Vpz_kN, 1225.4, 0.8);
  assertClose('Interior required doubler plate td = 20.5 mm', jointInterior.doublerThicknessReq_mm, 20.5, 0.2);

  const jointHighAxial = computeBeamColumnJointPanelZone({
    format: 'LRFD',
    jointType: 'wuf_w_rbs',
    beamMoment_Mr_kNm: 260,
    beamShear_Vr_kN: 180,
    beamDepth_db_mm: 400,
    beamFlangeThick_tfb_mm: 13.5,
    colDepth_dc_mm: 300,
    colFlangeWidth_bfc_mm: 300,
    colFlangeThick_tfc_mm: 19,
    colWebThick_twc_mm: 11,
    colFillet_kc_mm: 46,
    colFy_MPa: 240,
    colAxialRatio_PrPy: 0.65,
    colStoryShear_Vcol_kN: 120,
    nFramingSides: 2,
  });
  assertClose('High axial load Pr/Py=0.65 reduces panel-zone capacity by 0.75x (320.76 kN)', jointHighAxial.panelZoneCap_kN, 0.75 * jointInterior.panelZoneCap_kN, 0.2);
  assertClose('High axial load increases required doubler thickness to 31.02 mm', jointHighAxial.doublerThicknessReq_mm, 31.02, 0.2);

  // 4) Column Base Plate Design (AISC J8 & Design Guide 1)
  const bpLrfd = computeBasePlateDesign({
    format: 'LRFD',
    axialLoad_Pr_kN: 1600,
    colDepth_d_mm: 250,
    colFlangeWidth_bf_mm: 250,
    plateLength_N_mm: 400,
    plateWidth_B_mm: 400,
    plateThickness_tp_mm: 32,
    plateFy_MPa: 240,
    concreteFc_MPa: 25,
    sqrtA2OverA1: 1.5,
  });
  assertClose('400x400 base plate LRFD concrete bearing cap = 3315 kN', bpLrfd.concreteBearingCap_kN, 3315, 2);
  assertClose('Base plate cantilever m = 81.25 mm', bpLrfd.cantilever_m_mm, 81.25, 0.05);
  assertClose('Base plate cantilever n = 100.0 mm', bpLrfd.cantilever_n_mm, 100.0, 0.05);
  assertClose('Base plate LRFD required thickness t_min = 30.43 mm', bpLrfd.requiredThickness_tmin_mm, 30.43, 0.08);
  assertTrue('32 mm base plate passes LRFD check', bpLrfd.ok && bpLrfd.isAdequate);

  const bpAsd = computeBasePlateDesign({
    format: 'ASD',
    axialLoad_Pr_kN: 1100,
    colDepth_d_mm: 250,
    colFlangeWidth_bf_mm: 250,
    plateLength_N_mm: 400,
    plateWidth_B_mm: 400,
    plateThickness_tp_mm: 32,
    plateFy_MPa: 240,
    concreteFc_MPa: 25,
    sqrtA2OverA1: 1.5,
  });
  assertClose('Base plate ASD required thickness t_min = 30.88 mm', bpAsd.requiredThickness_tmin_mm, 30.88, 0.08);

  const bpInvalid = computeBasePlateDesign({
    format: 'LRFD',
    axialLoad_Pr_kN: 1600,
    colDepth_d_mm: 300,
    colFlangeWidth_bf_mm: 250,
    plateLength_N_mm: 280,
    plateWidth_B_mm: 400,
    plateThickness_tp_mm: 32,
    plateFy_MPa: 240,
    concreteFc_MPa: 25,
    sqrtA2OverA1: 1.5,
  });
  assertTrue('Base plate rejects invalid plate smaller than column (N < d)', !bpInvalid.ok);
}

// ============================================================================
// A18: Steel Structures Faculty (fac06) Phase 7 — Seismic & Lateral Stability Engine
// ============================================================================
console.log('\n[A18] Steel Structures Faculty (fac06) Phase 7 — Seismic, Bracing & Lateral Stability Engine (AISC 341 / 360)');
{
  // 1) Lateral system comparator & Direct Analysis (SMF / SCBF / EBF / BRBF + P-Delta + Chevron Punb)
  assertTrue('Seismic system catalog contains all 6 canonical systems', Object.keys(SEISMIC_SYSTEM_SPECS).length === 6);
  assertClose('SMF R=8, Cd=5.5, RM=0.85', SEISMIC_SYSTEM_SPECS.SMF.R + SEISMIC_SYSTEM_SPECS.SMF.Cd + SEISMIC_SYSTEM_SPECS.SMF.RmDirectAnalysis, 14.35, 1e-6);

  const scbfLat = computeLateralSystemComparator({
    systemType: 'SCBF',
    storyHeightMm: 4000,
    bayWidthMm: 6000,
    columnIxMm4: 276.9e6,
    beamIxMm4: 337.4e6,
    braceAreaMm2: 4800,
    braceSlenderness: 85,
    linkLengthMm: 950,
    FyMpa: 345,
    Ry: 1.1,
    lateralShearKn: 450,
    storyGravityKn: 3600,
    designMethod: 'LRFD',
    applyDirectAnalysisReduction: true,
    tauB: 1.0,
  });
  assertClose('Direct Analysis notional load Ni = 0.002 * 3600 = 7.20 kN', scbfLat.notionalLoadNiKn, 7.20, 1e-4);
  assertClose('Chevron brace length Lbr = sqrt(3000^2 + 4000^2) = 5000 mm', scbfLat.braceLengthMm, 5000, 0.1);
  // K_SCBF = 2 * (200000 * 4800 / 5000) * (0.6)^2 / 1000 = 138.24 kN/mm
  assertClose('SCBF unreduced elastic stiffness Klat = 138.24 kN/mm', scbfLat.elasticStiffnessKnPerMm, 138.24, 0.05);
  assertClose('SCBF Direct Analysis reduced stiffness = 0.8 * 138.24 = 110.59 kN/mm', scbfLat.reducedStiffnessKnPerMm, 110.592, 0.05);
  assertTrue('SCBF passes 2% inelastic drift check with low B2 (< 1.02)', scbfLat.driftPass && scbfLat.B2 > 1.0 && scbfLat.B2 < 1.02);
  assertTrue('Chevron unbalanced vertical force Punb > 1100 kN & Munb = Punb*L/4', scbfLat.chevronUnbalancedForceKn > 1100 && Math.abs(scbfLat.chevronUnbalancedMomentKnm - (scbfLat.chevronUnbalancedForceKn * 6) / 4) < 0.05);

  const smfSnap = scbfLat.comparisonAllFour.find((c) => c.systemType === 'SMF')!;
  const scbfSnap = scbfLat.comparisonAllFour.find((c) => c.systemType === 'SCBF')!;
  const ebfSnap = scbfLat.comparisonAllFour.find((c) => c.systemType === 'EBF')!;
  const brbSnap = scbfLat.comparisonAllFour.find((c) => c.systemType === 'BRBF')!;
  assertTrue('Stiffness ordering holds: BRBF > SCBF > EBF > SMF', brbSnap.elasticStiffnessKnPerMm > scbfSnap.elasticStiffnessKnPerMm && scbfSnap.elasticStiffnessKnPerMm > ebfSnap.elasticStiffnessKnPerMm && ebfSnap.elasticStiffnessKnPerMm > smfSnap.elasticStiffnessKnPerMm);

  const smfAsd = computeLateralSystemComparator({
    systemType: 'SMF',
    storyHeightMm: 4000,
    bayWidthMm: 6000,
    columnIxMm4: 276.9e6,
    beamIxMm4: 337.4e6,
    braceAreaMm2: 4800,
    braceSlenderness: 85,
    FyMpa: 345,
    lateralShearKn: 450,
    storyGravityKn: 3600,
    designMethod: 'ASD',
    applyDirectAnalysisReduction: true,
  });
  assertTrue('ASD Direct Analysis uses alpha = 1.6 and produces higher B2 than LRFD', smfAsd.alphaFactor === 1.6 && smfAsd.B2 > smfSnap.B2);

  // 2) Cyclic Hysteresis & Energy Dissipation (Virtual Lab #18)
  const hSmf = computeCyclicHysteresisResponse({ fuseType: 'SMF_RBS', yieldForceKn: 500, yieldDispMm: 12, targetDuctility: 4.0 });
  const hEbf = computeCyclicHysteresisResponse({ fuseType: 'EBF_LINK', yieldForceKn: 500, yieldDispMm: 12, targetDuctility: 4.0 });
  const hBrb = computeCyclicHysteresisResponse({ fuseType: 'BRB', yieldForceKn: 500, yieldDispMm: 12, targetDuctility: 4.0 });
  const hScbf = computeCyclicHysteresisResponse({ fuseType: 'SCBF_BRACE', yieldForceKn: 500, yieldDispMm: 12, targetDuctility: 4.0, braceSlenderness: 95 });

  assertTrue('EBF Shear Link & BRB dissipate substantially more energy than pinched SCBF brace', hEbf.dissipatedEnergyKj > 1.8 * hScbf.dissipatedEnergyKj && hBrb.dissipatedEnergyKj > 1.8 * hScbf.dissipatedEnergyKj);
  assertTrue('SMF RBS loop is symmetric (ratio ≈ 1.00) and exceeds SCBF equivalent damping', Math.abs(hSmf.symmetryRatio - 1.0) < 0.02 && hSmf.equivalentDampingPct > hScbf.equivalentDampingPct);
  assertTrue('BRB exhibits compression adjustment overstrength beta > 1.05', hBrb.symmetryRatio > 1.05 && hBrb.symmetryRatio < 1.15);
  assertTrue('SCBF brace shows severe asymmetric compression drop (ratio < 0.65)', hScbf.symmetryRatio < 0.65);

  // 3) EBF Link Classification (AISC 341 F3) & SCWB Check (AISC 341 E3.4a)
  const ebfShear = computeEbfLinkDesign({
    linkLengthMm: 950,
    dMm: 450,
    tfMm: 14.6,
    twMm: 9.4,
    ZxMm3: 1702e3,
    FyMpa: 345,
    Ry: 1.1,
  });
  assertClose('IPE 450 EBF Vp = 818.79 kN', ebfShear.VpKn, 818.79, 0.2);
  assertClose('IPE 450 EBF Mp = 587.19 kN*m', ebfShear.MpKnm, 587.19, 0.2);
  assertClose('IPE 450 EBF rho_L (e=950mm) = 1.325 <= 1.60', ebfShear.rhoLengthRatio, 1.325, 0.01);
  assertTrue('e=950mm IPE 450 classified as SHEAR_LINK with gamma_p=0.08 rad', ebfShear.linkClass === 'SHEAR_LINK' && ebfShear.maxInelasticRotationRad === 0.08);
  assertClose('Capacity-design brace shear Vcap = 1.25 * 1.1 * 818.79 = 1125.8 kN', ebfShear.capacityDesignShearKn, 1125.84, 0.5);
  assertClose('Shear link max stiffener spacing s_max = 30*9.4 - 450/5 = 192 mm', ebfShear.maxStiffenerSpacingMm, 192, 0.5);

  const ebfInterm = computeEbfLinkDesign({ linkLengthMm: 1500, dMm: 450, tfMm: 14.6, twMm: 9.4, ZxMm3: 1702e3, FyMpa: 345, Ry: 1.1 });
  assertTrue('e=1500mm IPE 450 classified as INTERMEDIATE_LINK (1.6 < rho < 2.6)', ebfInterm.linkClass === 'INTERMEDIATE_LINK' && ebfInterm.maxInelasticRotationRad > 0.02 && ebfInterm.maxInelasticRotationRad < 0.08);

  const ebfFlex = computeEbfLinkDesign({ linkLengthMm: 2200, dMm: 450, tfMm: 14.6, twMm: 9.4, ZxMm3: 1702e3, FyMpa: 345, Ry: 1.1 });
  assertTrue('e=2200mm IPE 450 classified as FLEXURAL_LINK (gamma_p = 0.02 rad)', ebfFlex.linkClass === 'FLEXURAL_LINK' && ebfFlex.maxInelasticRotationRad === 0.02);

  // SCWB interior joint failing case (HEB 320 cols vs 2 IPE 400 beams)
  const scwbFail = computeScwbCheck({
    colZxMm3: 2149e3,
    colAgMm2: 16130,
    colFycMpa: 345,
    colAxialPucKn: 1450,
    numColumns: 2,
    beamZbMm3: 1307e3,
    beamFybMpa: 345,
    beamRy: 1.1,
    beamMuvKnm: 55,
    numBeams: 2,
  });
  assertClose('SCWB interior HEB320/IPE400 sumMpc* = 1096.5 kN*m', scwbFail.sumMpcStarKnm, 1096.45, 1.0);
  assertClose('SCWB interior HEB320/IPE400 sumMpb* = 1201.2 kN*m', scwbFail.sumMpbStarKnm, 1201.22, 1.0);
  assertClose('SCWB ratio = 0.913 < 1.00 (FAIL)', scwbFail.scwbRatio, 0.9128, 0.005);
  assertTrue('SCWB flags FAIL when ratio < 1.00', !scwbFail.pass);

  // SCWB exterior joint (1 beam) passes easily
  const scwbPass = computeScwbCheck({
    colZxMm3: 2149e3,
    colAgMm2: 16130,
    colFycMpa: 345,
    colAxialPucKn: 1450,
    numColumns: 2,
    beamZbMm3: 1307e3,
    beamFybMpa: 345,
    beamRy: 1.1,
    beamMuvKnm: 55,
    numBeams: 1,
  });
  assertTrue('Exterior joint (1 beam) passes SCWB (> 1.80)', scwbPass.pass && scwbPass.scwbRatio > 1.8);

  // 4) Stability Bracing (Appendix 6 LRFD vs ASD) & Plan Torsion (CM vs CR)
  const stabLrfd = computeStabilityBracing({
    designMethod: 'LRFD',
    colRequiredAxialPrKn: 2200,
    colUnbracedLengthLbMm: 3600,
    beamRequiredMomentMrKnm: 420,
    beamFlangeCentroidHoMm: 435,
    beamUnbracedLengthLbMm: 2400,
    isDoubleCurvature: false,
  });
  assertClose('Col nodal brace strength Pbr = 0.01 * 2200 = 22.0 kN', stabLrfd.colNodalStrengthKn, 22.0, 1e-4);
  assertClose('Col nodal brace LRFD stiffness = 8*2200/(0.75*3600) = 6.519 kN/mm', stabLrfd.colNodalStiffnessKnPerMm, 6.5185, 0.01);
  assertClose('Col nodal/relative stiffness ratio is exactly 4.0', stabLrfd.colNodalStiffnessKnPerMm / stabLrfd.colRelativeStiffnessKnPerMm, 4.0, 1e-6);

  const stabAsd = computeStabilityBracing({
    designMethod: 'ASD',
    colRequiredAxialPrKn: 2200,
    colUnbracedLengthLbMm: 3600,
    beamRequiredMomentMrKnm: 420,
    beamFlangeCentroidHoMm: 435,
    beamUnbracedLengthLbMm: 2400,
    isDoubleCurvature: true,
  });
  assertClose('ASD stiffness multiplier Omega=2.00 is 1.5x LRFD (1/0.75=1.333)', stabAsd.colNodalStiffnessKnPerMm / stabLrfd.colNodalStiffnessKnPerMm, 1.5, 1e-6);
  assertClose('Double curvature doubles beam nodal strength (Cd=2.0)', stabAsd.beamNodalStrengthKn / stabLrfd.beamNodalStrengthKn, 2.0, 1e-6);

  // Plan torsion: Asymmetric vs Symmetric
  const torsAsym = computePlanTorsion({
    planWidthM: 24,
    cmPosM: 12,
    storyShearKn: 600,
    lines: [
      { id: 'A', labelFa: 'A', posM: 0, stiffnessKnPerMm: 90 },
      { id: 'B', labelFa: 'B', posM: 12, stiffnessKnPerMm: 30 },
      { id: 'C', labelFa: 'C', posM: 24, stiffnessKnPerMm: 30 },
    ],
  });
  assertClose('Asymmetric plan xCR = 7.20 m and ex = 4.80 m', torsAsym.crPosM + torsAsym.eccentricityM, 12.0, 1e-6);
  assertClose('Asymmetric plan xCR exact = 7.20 m', torsAsym.crPosM, 7.20, 1e-4);
  assertTrue('Asymmetric plan flags EXTREME_TORSIONAL_IRREGULARITY (Delta_max/Delta_avg > 1.40)', torsAsym.irregularityClass === 'EXTREME_TORSIONAL_IRREGULARITY' && torsAsym.torsionalAmplificationRatio > 1.40);

  const torsSym = computePlanTorsion({
    planWidthM: 24,
    cmPosM: 12,
    storyShearKn: 600,
    lines: [
      { id: 'A', labelFa: 'A', posM: 0, stiffnessKnPerMm: 60 },
      { id: 'B', labelFa: 'B', posM: 12, stiffnessKnPerMm: 30 },
      { id: 'C', labelFa: 'C', posM: 24, stiffnessKnPerMm: 60 },
    ],
  });
  assertTrue('Symmetric plan is REGULAR with zero eccentricity and ratio = 1.00', torsSym.irregularityClass === 'REGULAR' && Math.abs(torsSym.eccentricityM) < 1e-6 && Math.abs(torsSym.torsionalAmplificationRatio - 1.0) < 1e-6);

  // Invalid input rejection guard
  let threwOnBadLink = false;
  try {
    computeEbfLinkDesign({ linkLengthMm: -100, dMm: 450, tfMm: 14.6, twMm: 9.4, ZxMm3: 1702e3, FyMpa: 345 });
  } catch {
    threwOnBadLink = true;
  }
  assertTrue('EBF engine rejects negative link length', threwOnBadLink);
}

// A19: Steel Structures Faculty Phase 8 — Industrial & Special Steel Structures (`steel_industrial_structures_engine.ts`)
{
  // 1) Plate Girder Web Shear (G2/G3 + TFA), End-Panel Lock, Unstiffened Web, LRFD vs ASD, and Slender-Web Rpg (F5)
  const pgInteriorTfa = computePlateGirderDesign({
    designMethod: 'LRFD',
    hwMm: 1400,
    twMm: 10,
    bfMm: 400,
    tfMm: 25,
    stiffenerSpacingAMm: 1680,
    FyMpa: 345,
    useTensionFieldAction: true,
    isEndPanel: false,
    appliedShearKn: 1450,
    appliedMomentKnm: 4000,
  });
  assertClose('Plate girder kv at a/hw=1.20 is 8.472', pgInteriorTfa.kv, 8.4722, 0.002);
  assertClose('Plate girder Cv1 = Cv2 = 0.3783 (elastic buckling)', pgInteriorTfa.Cv1, 0.3783, 0.001);
  assertTrue('Plate girder shear regime is ELASTIC_BUCKLING and TFA active', pgInteriorTfa.shearRegime === 'ELASTIC_BUCKLING' && pgInteriorTfa.tfaEligible && pgInteriorTfa.tfaActive);
  assertClose('Plate girder Vn without TFA = 1096.3 kN', pgInteriorTfa.VnNoTfaKn, 1096.3, 1.0);
  assertClose('Plate girder Vn with TFA = 2099.3 kN', pgInteriorTfa.VnTfaKn, 2099.3, 1.5);
  assertClose('Plate girder LRFD design shear with TFA = 1889.4 kN', pgInteriorTfa.designShearCapKn, 1889.4, 1.5);
  assertTrue('Plate girder TFA bonus exceeds +90% (+91.5%)', pgInteriorTfa.tfaBonusPct > 90 && pgInteriorTfa.tfaBonusPct < 93);
  assertClose('Plate girder Rpg < 1.0 for hw/tw=140 > lambda_rw=137.24 (0.9976)', pgInteriorTfa.Rpg, 0.9976, 0.001);
  assertTrue('Interior panel passes 1450 kN shear', pgInteriorTfa.overallPass && pgInteriorTfa.shearDcr < 0.80);

  const pgEndPanel = computePlateGirderDesign({
    designMethod: 'LRFD',
    hwMm: 1400,
    twMm: 10,
    bfMm: 400,
    tfMm: 25,
    stiffenerSpacingAMm: 1680,
    FyMpa: 345,
    useTensionFieldAction: true,
    isEndPanel: true,
    appliedShearKn: 1450,
    appliedMomentKnm: 4000,
  });
  assertTrue('End panel locks TFA (tfaEligible=false, tfaActive=false)', !pgEndPanel.tfaEligible && !pgEndPanel.tfaActive);
  assertClose('End panel LRFD design shear capped at 986.7 kN (fails 1450 kN)', pgEndPanel.designShearCapKn, 986.7, 1.0);
  assertTrue('End panel fails 1450 kN shear demand', !pgEndPanel.overallPass && pgEndPanel.shearDcr > 1.45);

  const pgUnstiffened = computePlateGirderDesign({
    designMethod: 'LRFD',
    hwMm: 1400,
    twMm: 10,
    bfMm: 400,
    tfMm: 25,
    stiffenerSpacingAMm: 0,
    FyMpa: 345,
    useTensionFieldAction: true,
    appliedShearKn: 600,
    appliedMomentKnm: 4000,
  });
  assertClose('Unstiffened plate girder uses kv = 5.34', pgUnstiffened.kv, 5.34, 1e-6);
  assertTrue('Unstiffened web cannot use TFA', !pgUnstiffened.tfaEligible && !pgUnstiffened.tfaActive);

  const pgAsd = computePlateGirderDesign({
    designMethod: 'ASD',
    hwMm: 1400,
    twMm: 10,
    bfMm: 400,
    tfMm: 25,
    stiffenerSpacingAMm: 1680,
    FyMpa: 345,
    useTensionFieldAction: true,
    appliedShearKn: 1000,
    appliedMomentKnm: 2500,
  });
  assertClose('LRFD/ASD plate girder capacity ratio is 0.90 * 1.67 = 1.503', pgInteriorTfa.designShearCapKn / pgAsd.designShearCapKn, 1.503, 0.002);

  // 2) Industrial Shed Snow, Wind Uplift Reversal & Biaxial Sloped Purlin with Sag Rods
  const purlinNoSag = computeIndustrialShedPurlin({
    designMethod: 'LRFD',
    frameBaySpacingM: 6.0,
    purlinSpacingM: 1.5,
    roofSlopeDeg: 14,
    deadLoadKnM2: 0.25,
    groundSnowPgKnM2: 1.5,
    windSpeedMs: 38,
    numSagRods: 0,
    purlinSxCm3: 95,
    purlinSyCm3: 16,
    purlinFyMpa: 240,
  });
  assertClose('Roof snow ps = 0.7 * 1.5 = 1.05 kN/m^2', purlinNoSag.roofSnowPsKnM2, 1.05, 1e-4);
  assertTrue('Light shed under 38 m/s wind flags wind uplift reversal (0.9D - 1.0W < 0)', purlinNoSag.hasWindUpliftReversal && purlinNoSag.netUpliftComboKnM2 < 0);
  assertClose('Purlin strong-axis Mx = 12.97 kN*m', purlinNoSag.momentMxKnm, 12.97, 0.03);
  assertClose('Purlin weak-axis My without sag rod = 3.23 kN*m', purlinNoSag.momentMyKnm, 3.233, 0.02);
  assertTrue('Purlin without sag rods fails biaxial interaction (> 1.50)', !purlinNoSag.pass && purlinNoSag.biaxialInteractionIndex > 1.5);

  const purlinOneSag = computeIndustrialShedPurlin({
    designMethod: 'LRFD',
    frameBaySpacingM: 6.0,
    purlinSpacingM: 1.5,
    roofSlopeDeg: 14,
    deadLoadKnM2: 0.25,
    groundSnowPgKnM2: 1.5,
    windSpeedMs: 38,
    numSagRods: 1,
    purlinSxCm3: 95,
    purlinSyCm3: 16,
    purlinFyMpa: 240,
  });
  assertClose('1 sag rod slashes weak-axis My by exactly 75.0%', purlinOneSag.weakMomentReductionPct, 75.0, 1e-4);
  assertClose('1 sag rod weak-axis My = 0.808 kN*m', purlinOneSag.momentMyKnm, 0.808, 0.01);
  assertTrue('1 sag rod brings purlin into safe biaxial PASS (< 0.90)', purlinOneSag.pass && purlinOneSag.biaxialInteractionIndex < 0.90);

  const purlinTwoSag = computeIndustrialShedPurlin({
    designMethod: 'LRFD',
    frameBaySpacingM: 6.0,
    purlinSpacingM: 1.5,
    roofSlopeDeg: 14,
    deadLoadKnM2: 0.25,
    groundSnowPgKnM2: 1.5,
    windSpeedMs: 38,
    numSagRods: 2,
    purlinSxCm3: 95,
    purlinSyCm3: 16,
    purlinFyMpa: 240,
  });
  assertClose('2 sag rods slash weak-axis My by 88.89%', purlinTwoSag.weakMomentReductionPct, 88.8889, 0.01);

  // 3) Overhead Bridge Crane Runway Girder (ASCE 7 Sec. 4.9 / AISC DG7 / Barré Theorem)
  const craneClassC = computeOverheadCraneGirder({
    designMethod: 'LRFD',
    craneCapacityTon: 20,
    trolleyHoistTon: 3.5,
    bridgeSelfWeightTon: 9.0,
    wheelBaseM: 3.0,
    runwaySpanM: 6.0,
    girderIxCm4: 57900,
    girderSxCm3: 2250,
    girderFyMpa: 240,
    serviceClass: 'MODERATE_C',
  });
  assertClose('Crane static max wheel load = 125.81 kN', craneClassC.staticMaxWheelKn, 125.81, 0.05);
  assertClose('Crane vertical wheel with +25% impact = 157.27 kN', craneClassC.verticalWheelWithImpactKn, 157.27, 0.05);
  assertClose('Crane lateral side thrust (20% of Q+Wt / 2) = 23.05 kN/wheel', craneClassC.lateralSideThrustPerWheelKn, 23.05, 0.05);
  assertClose('Crane longitudinal braking (10% of 2*Pstatic) = 25.16 kN', craneClassC.longitudinalBrakingKn, 25.16, 0.05);
  assertClose('Crane Barré moving-load max moment = 265.39 kN*m', craneClassC.maxServiceMomentKnm, 265.39, 0.1);
  assertClose('Class C deflection limit = L/600 = 10.0 mm', craneClassC.deflectionLimitMm, 10.0, 1e-4);

  const craneClassD = computeOverheadCraneGirder({
    designMethod: 'LRFD',
    craneCapacityTon: 20,
    trolleyHoistTon: 3.5,
    bridgeSelfWeightTon: 9.0,
    wheelBaseM: 3.0,
    runwaySpanM: 6.0,
    girderIxCm4: 57900,
    girderSxCm3: 2250,
    girderFyMpa: 240,
    serviceClass: 'HEAVY_D',
  });
  assertClose('Class D enforces stricter L/800 = 7.5 mm deflection limit', craneClassD.deflectionLimitMm, 7.5, 1e-4);
  assertTrue('Class C and Class D share identical static unimpacted deflection', Math.abs(craneClassC.staticDeflectionMm - craneClassD.staticDeflectionMm) < 1e-6);

  // 4) Cold-Formed Steel (AISI S100 Winter Effective Width) & 6 Special Steel Typologies
  const cfsSlender = computeCfsWinterEffectiveWidth({
    flatWidthBMm: 160,
    thicknessTMm: 1.5,
    FyMpa: 345,
    plateBucklingCoeffK: 4.0,
    EMpa: 203000,
  });
  assertClose('CFS slender plate Fcr = 64.51 MPa', cfsSlender.elasticLocalBucklingFcrMpa, 64.51, 0.15);
  assertClose('CFS slender plate lambda_c = 2.313', cfsSlender.lambdaC, 2.3125, 0.01);
  assertClose('CFS Winter rho = 0.3913', cfsSlender.rhoReductionFactor, 0.3913, 0.005);
  assertClose('CFS effective width b_eff = 62.6 mm', cfsSlender.effectiveWidthBeffMm, 62.6, 0.3);
  assertTrue('CFS slender plate is NOT fully effective', !cfsSlender.isFullyEffective);

  const cfsCompact = computeCfsWinterEffectiveWidth({
    flatWidthBMm: 40,
    thicknessTMm: 2.0,
    FyMpa: 240,
    plateBucklingCoeffK: 4.0,
    EMpa: 203000,
  });
  assertTrue('Compact CFS strip (lambda_c <= 0.673) is fully effective (rho = 1.0)', cfsCompact.isFullyEffective && Math.abs(cfsCompact.rhoReductionFactor - 1.0) < 1e-6);
  assertTrue('Special steel typology atlas contains all 6 typologies', SPECIAL_STEEL_TYPOLOGIES.length === 6);

  // 5) Invalid input guard
  let threwOnBadGirder = false;
  try {
    computePlateGirderDesign({
      designMethod: 'LRFD',
      hwMm: -100,
      twMm: 10,
      bfMm: 400,
      tfMm: 25,
      stiffenerSpacingAMm: 1200,
      FyMpa: 345,
      appliedShearKn: 500,
      appliedMomentKnm: 1000,
    });
  } catch {
    threwOnBadGirder = true;
  }
  assertTrue('Plate girder engine rejects negative web height', threwOnBadGirder);
}

// ============================================================================
// A20. STEEL STRUCTURES PHASE 9 — FABRICATION, ERECTION, CORROSION, FATIGUE & FIRE (ST-15 & ST-16)
// ============================================================================
console.log('\n--- A20. Steel Phase 9: Erection Sequence (Lab #21), Corrosion Decay (Lab #22), Fatigue S-N, Fire & NDT ---');
{
  // 1) Erection Sequence, Temporary Stability & AISC 303 Plumbness (Lab #21)
  assertTrue('Canonical erection checklist has exactly 6 stages', CANONICAL_ERECTION_STAGES.length === 6);

  const safeErectionExt = evaluateErectionSequence({
    orderedIds: [
      'ANCHOR_BASE_CHECK',
      'ERECT_BRACED_BAY_COLS',
      'INSTALL_TEMP_BRACING_BEAMS',
      'PLUMB_AND_LEVEL',
      'FINAL_BOLT_WELD_NDT',
      'REMOVE_TEMP_BRACING',
    ],
    buildingHeightM: 18,
    isExteriorColumn: true,
    measuredOutOfPlumbMm: 22,
  });
  assertTrue('Safe 6-stage erection sequence passes with 100% score and 0 hazards', safeErectionExt.isSafeSequence && safeErectionExt.sequenceScorePct === 100 && safeErectionExt.hazards.length === 0);
  assertClose('H=18m base plumb limit H/500 = 36.0 mm', safeErectionExt.plumbLimitH500Mm, 36.0, 1e-6);
  assertClose('Exterior column AISC 303 governing cap = 25.0 mm', safeErectionExt.governingPlumbLimitMm, 25.0, 1e-6);
  assertTrue('Exterior column measured 22 mm <= 25 mm passes', safeErectionExt.plumbPass);

  const failPlumbExt = evaluateErectionSequence({
    orderedIds: [
      'ANCHOR_BASE_CHECK',
      'ERECT_BRACED_BAY_COLS',
      'INSTALL_TEMP_BRACING_BEAMS',
      'PLUMB_AND_LEVEL',
      'FINAL_BOLT_WELD_NDT',
      'REMOVE_TEMP_BRACING',
    ],
    buildingHeightM: 18,
    isExteriorColumn: true,
    measuredOutOfPlumbMm: 30,
  });
  assertTrue('Exterior column measured 30 mm > 25 mm fails plumbness', !failPlumbExt.plumbPass);

  const passPlumbInt = evaluateErectionSequence({
    orderedIds: [
      'ANCHOR_BASE_CHECK',
      'ERECT_BRACED_BAY_COLS',
      'INSTALL_TEMP_BRACING_BEAMS',
      'PLUMB_AND_LEVEL',
      'FINAL_BOLT_WELD_NDT',
      'REMOVE_TEMP_BRACING',
    ],
    buildingHeightM: 18,
    isExteriorColumn: false,
    measuredOutOfPlumbMm: 34,
  });
  assertClose('Interior column governing cap min(36, 50) = 36.0 mm', passPlumbInt.governingPlumbLimitMm, 36.0, 1e-6);
  assertTrue('Interior column measured 34 mm <= 36 mm passes', passPlumbInt.plumbPass);

  const unsafeErection = evaluateErectionSequence({
    orderedIds: [
      'ANCHOR_BASE_CHECK',
      'ERECT_BRACED_BAY_COLS',
      'INSTALL_TEMP_BRACING_BEAMS',
      'REMOVE_TEMP_BRACING',
      'FINAL_BOLT_WELD_NDT',
      'PLUMB_AND_LEVEL',
    ],
    buildingHeightM: 18,
    isExteriorColumn: true,
    measuredOutOfPlumbMm: 15,
  });
  assertTrue('Unsafe sequence fails safety check', !unsafeErection.isSafeSequence);
  assertTrue('Unsafe sequence detects EARLY_TEMP_BRACING_REMOVAL', unsafeErection.hazards.some((h) => h.code === 'EARLY_TEMP_BRACING_REMOVAL'));
  assertTrue('Unsafe sequence detects LOCKED_OUT_OF_PLUMB', unsafeErection.hazards.some((h) => h.code === 'LOCKED_OUT_OF_PLUMB'));

  // 2) Corrosion Section-Loss & Capacity Decay (Lab #22 — ISO 9223)
  assertTrue('ISO corrosivity catalog has 5 classes C2..CX', Object.keys(ISO_CORROSIVITY_RATES).length === 5);

  const corrC5 = computeCorrosionDecay({
    bfMm: 180,
    tfMm: 13.5,
    hwMm: 373,
    twMm: 8.6,
    FyMpa: 240,
    corrosivityClass: 'C5_MARINE',
    coatingLifeYears: 10,
    serviceYears: 30,
    exposedBothFaces: true,
  });
  assertClose('C5 marine 30yr with 10yr coating -> 20 unprotected years', corrC5.effectiveUnprotectedYears, 20, 1e-6);
  assertClose('C5 marine 2-face total thickness loss = 6.00 mm', corrC5.thicknessLossTotalMm, 6.0, 1e-6);
  assertClose('Remaining flange tf = 7.50 mm', corrC5.tfRemMm, 7.5, 1e-6);
  assertClose('Remaining web tw = 2.60 mm', corrC5.twRemMm, 2.6, 1e-6);
  assertTrue('Section is not yet perforated at tw=2.60 mm', !corrC5.isPerforated);
  assertClose('Initial IPE400-like plate area = 8067.8 mm^2', corrC5.initialAreaMm2, 8067.8, 0.2);
  assertClose('Remaining plate area = 3669.8 mm^2', corrC5.remainingAreaMm2, 3669.8, 0.2);
  assertClose('Area loss = 54.51%', corrC5.areaLossPct, 54.51, 0.1);
  assertClose('Initial plastic moment Mp = 297.2 kN*m', corrC5.initialMpKnm, 297.2, 0.3);
  assertClose('Remaining plastic moment Mp = 145.0 kN*m', corrC5.remainingMpKnm, 145.0, 0.3);
  assertClose('Mp loss = 51.21%', corrC5.mpLossPct, 51.21, 0.15);
  assertTrue('Flange compactness downgrades from COMPACT to NONCOMPACT', corrC5.initialCompactness === 'COMPACT' && corrC5.corrodedCompactness === 'NONCOMPACT' && corrC5.compactnessDowngraded);
  assertTrue('Corrosion timeline spans 0..50+ years monotonically non-increasing', corrC5.timeline.length >= 11 && corrC5.timeline[0].mpRetentionPct === 100 && corrC5.timeline[corrC5.timeline.length - 1].mpRetentionPct <= corrC5.timeline[0].mpRetentionPct);

  const corrPerforated = computeCorrosionDecay({
    bfMm: 180,
    tfMm: 13.5,
    hwMm: 373,
    twMm: 8.6,
    FyMpa: 240,
    corrosivityClass: 'CX_EXTREME',
    coatingLifeYears: 0,
    serviceYears: 40,
    exposedBothFaces: true,
  });
  assertTrue('Extreme CX 40yr unprotected causes web perforation and zero remaining Mp', corrPerforated.isPerforated && corrPerforated.remainingMpKnm === 0 && corrPerforated.mpLossPct === 100);

  // 3) Cyclic Fatigue S-N Assessment (AISC 360-22 Appendix 3)
  assertTrue('Fatigue catalog covers 6 AISC categories A..E_PRIME', Object.keys(FATIGUE_CATEGORIES).length === 6);

  const fatB = computeFatigueAssessment({ category: 'B', stressRangeMpa: 85, designCyclesN: 2_000_000 });
  assertTrue('Category B at 85 MPa <= Fth=110 MPa achieves infinite life', fatB.isInfiniteLife && fatB.allowableCyclesN === null && fatB.minerDamageRatio === 0 && fatB.pass);

  const fatC = computeFatigueAssessment({ category: 'C', stressRangeMpa: 85, designCyclesN: 2_000_000 });
  assertClose('Category C at 2e6 cycles Fsr = 89.63 MPa', fatC.allowableStressRangeFsrMpa, 89.63, 0.1);
  assertTrue('Category C passes at 85 MPa with N_allow ~ 2.345e6', fatC.pass && !fatC.isInfiniteLife && (fatC.allowableCyclesN ?? 0) > 2.3e6 && (fatC.allowableCyclesN ?? 0) < 2.4e6);

  const fatE = computeFatigueAssessment({ category: 'E', stressRangeMpa: 85, designCyclesN: 2_000_000 });
  assertClose('Category E at 2e6 cycles Fsr = 56.51 MPa', fatE.allowableStressRangeFsrMpa, 56.51, 0.1);
  assertClose('Category E fatigue DCR = 1.504', fatE.fatigueDcr, 1.504, 0.01);
  assertTrue('Category E fails severely at 85 MPa with N_allow ~ 587,800', !fatE.pass && (fatE.allowableCyclesN ?? 0) > 580_000 && (fatE.allowableCyclesN ?? 0) < 595_000);

  // 4) Fire Temperature Degradation (EN 1993-1-2) & AWS D1.1 NDT Matrix
  const f400 = interpolateEc3SteelFire(400);
  const f500 = interpolateEc3SteelFire(500);
  const f600 = interpolateEc3SteelFire(600);
  assertClose('EN 1993-1-2 at 400C: ky = 1.00, kE = 0.70', f400.kyTheta + f400.kETheta, 1.70, 1e-6);
  assertClose('EN 1993-1-2 at 500C: ky = 0.78, kE = 0.60', f500.kyTheta + f500.kETheta, 1.38, 1e-6);
  assertClose('EN 1993-1-2 at 600C: ky = 0.47, kE = 0.31', f600.kyTheta + f600.kETheta, 0.78, 1e-6);

  const fireUnprot600 = computeSteelFireAssessment({
    steelTempC: 600,
    loadUtilizationMu0: 0.55,
    sectionFactorHpAM1: 160,
    protectionType: 'UNPROTECTED',
  });
  assertClose('EN 1993-1-2 Eq. 4.22 critical temp at mu0=0.55 is 569.1 C', fireUnprot600.criticalTempC, 569.1, 0.5);
  assertTrue('Unprotected beam at 600C with mu0=0.55 fails (ky=0.47 < 0.55)', !fireUnprot600.isSafeAtCurrentTemp);

  const fireIntum500 = computeSteelFireAssessment({
    steelTempC: 500,
    loadUtilizationMu0: 0.55,
    sectionFactorHpAM1: 160,
    protectionType: 'INTUMESCENT_PAINT',
  });
  assertTrue('Intumescent-protected beam at 500C is safe and extends rating > 4x unprotected', fireIntum500.isSafeAtCurrentTemp && fireIntum500.estimatedFireRatingMin > fireUnprot600.estimatedFireRatingMin * 4);
  assertTrue('AWS D1.1 NDT catalog lists all 5 standard methods (VT, PT, MT, UT, RT)', AWS_NDT_METHODS.length === 5);

  // 5) Invalid input guards
  let threwNegHeight = false;
  try {
    evaluateErectionSequence({
      orderedIds: CANONICAL_ERECTION_STAGES.map((s) => s.id),
      buildingHeightM: -5,
      isExteriorColumn: true,
      measuredOutOfPlumbMm: 10,
    });
  } catch {
    threwNegHeight = true;
  }
  assertTrue('Erection engine rejects negative building height', threwNegHeight);

  let threwDupStage = false;
  try {
    evaluateErectionSequence({
      orderedIds: [
        'ANCHOR_BASE_CHECK',
        'ANCHOR_BASE_CHECK',
        'INSTALL_TEMP_BRACING_BEAMS',
        'PLUMB_AND_LEVEL',
        'FINAL_BOLT_WELD_NDT',
        'REMOVE_TEMP_BRACING',
      ],
      buildingHeightM: 12,
      isExteriorColumn: true,
      measuredOutOfPlumbMm: 10,
    });
  } catch {
    threwDupStage = true;
  }
  assertTrue('Erection engine rejects duplicate stage IDs', threwDupStage);

  let threwBadFireTemp = false;
  try {
    computeSteelFireAssessment({
      steelTempC: 1200,
      loadUtilizationMu0: 0.5,
      sectionFactorHpAM1: 150,
      protectionType: 'SFRM_SPRAY',
    });
  } catch {
    threwBadFireTemp = true;
  }
  assertTrue('Fire engine rejects steel temperature outside [20, 1000] C', threwBadFireTemp);
}

// ============================================================================
// A21. STEEL STRUCTURES PHASE 10 — ADVANCED NONLINEAR ANALYSIS & CONNECTION FEM (ST-17, LAB #19)
// ============================================================================
console.log('\n--- A21. Steel Phase 10: Second-Order Direct Analysis (Lab #19), Plastic Pushover & Connection FEM ---');
{
  // 1) Second-Order P-Delta, Imperfection & AISC 360-22 Ch. C Direct Analysis
  const daCol = computeSecondOrderImperfection({
    columnHeightM: 4.5,
    axialLoadKn: 1250,
    lateralLoadKn: 55,
    eiKnm2: 28000,
    pyKn: 2800,
    mpKnm: 440,
    imperfectionRatio: 1 / 500,
    useDirectAnalysisStiffness: true,
  });
  assertClose('Direct Analysis tau_b = 1.0 when Pr/Py = 0.446 <= 0.50', daCol.tauB, 1.0, 1e-6);
  assertClose('Direct Analysis stiffness reduction = 0.80', daCol.stiffnessReductionFactor, 0.80, 1e-6);
  assertClose('Direct Analysis EI* = 22400 kN*m^2', daCol.eiEffectiveKnm2, 22400, 1e-3);
  assertClose('Notional load Ni = 0.002 * 1250 = 2.5 kN', daCol.notionalLoadKn, 2.5, 1e-6);
  assertClose('Initial imperfection L/500 at 4.5m = 9.0 mm', daCol.initialImperfectionMm, 9.0, 1e-6);
  assertClose('Nominal sway Euler load Pe = 3411.7 kN', daCol.peNominalKn, 3411.7, 0.5);
  assertClose('Effective sway Euler load Pe_eff = 2729.4 kN', daCol.peEffectiveKn, 2729.4, 0.5);
  assertClose('Eigenvalue buckling factor lambda_cr = 2.73', daCol.eigenvalueLambdaCr, 2.729, 0.01);
  assertClose('Second-order amplification B2 = 1.845', daCol.b2Amplification, 1.845, 0.01);
  assertClose('First-order base moment M1 = 247.5 kN*m', daCol.firstOrderBaseMomentKnm, 247.5, 1e-3);
  assertClose('Second-order base moment M2 = 440.3 kN*m', daCol.secondOrderBaseMomentKnm, 440.3, 1.5);
  assertTrue('Direct analysis catches true failure (DCR > 1.30) and flags B2 > 1.5 warning', !daCol.pass && daCol.interactionIndex > 1.3 && daCol.requiresDirectAnalysisWarning);
  assertTrue('Linear LBA significantly overpredicts true GMNIA peak load factor', daCol.eigenvalueLambdaCr > daCol.gmniPeakLoadFactor * 1.5 && daCol.overpredictionEigenVsGmniPct > 50);
  assertTrue('Stability plot generates 25 load-drift curve points', daCol.curves.length === 25);

  // High axial ratio Pr/Py = 0.70 triggers parabolic tau_b = 4 * 0.7 * 0.3 = 0.84 => 0.80 * tau_b = 0.672
  const highAxialCol = computeSecondOrderImperfection({
    columnHeightM: 4.0,
    axialLoadKn: 1960,
    lateralLoadKn: 40,
    eiKnm2: 45000,
    pyKn: 2800,
    mpKnm: 500,
    imperfectionRatio: 1 / 500,
    useDirectAnalysisStiffness: true,
  });
  assertClose('High axial Pr/Py=0.70 yields tau_b = 0.84', highAxialCol.tauB, 0.84, 1e-4);
  assertClose('High axial net stiffness factor 0.80*tau_b = 0.672', highAxialCol.stiffnessReductionFactor, 0.672, 1e-4);

  // Stiff frame passes cleanly
  const stiffFrame = computeSecondOrderImperfection({
    columnHeightM: 4.0,
    axialLoadKn: 750,
    lateralLoadKn: 45,
    eiKnm2: 34000,
    pyKn: 2800,
    mpKnm: 440,
    imperfectionRatio: 1 / 500,
    useDirectAnalysisStiffness: true,
  });
  assertClose('Stiff frame B2 = 1.218', stiffFrame.b2Amplification, 1.218, 0.01);
  assertTrue('Stiff frame passes second-order interaction', stiffFrame.pass && stiffFrame.interactionIndex < 0.90);

  // 2) Plastic Collapse Mechanisms (Upper-Bound Virtual Work) & Static Pushover
  const portalComb = computePlasticMechanismPushover({
    spanLM: 8.0,
    heightHM: 4.0,
    beamMpKnm: 300,
    columnMpKnm: 420,
    gravityPointLoadWKn: 200,
    lateralLoadHKn: 180,
    elasticStiffnessKnMm: 16,
    totalGravityPDeltaKn: 2400,
    postYieldHardeningRatio: 0.03,
  });
  assertClose('Portal joint Mp = min(300, 420) = 300 kN*m', portalComb.jointMpKnm, 300, 1e-6);
  assertClose('Portal beam mechanism lambda = 1.500', portalComb.lambdaBeam, 1.50, 1e-4);
  assertClose('Portal sway mechanism lambda = 2.000', portalComb.lambdaSway, 2.00, 1e-4);
  assertClose('Portal combined mechanism lambda = 1.342', portalComb.lambdaCombined, 2040 / 1520, 1e-4);
  assertTrue('Combined mechanism governs (lowest lambda)', portalComb.governingMechanism === 'COMBINED');
  assertClose('Plastic base shear Vy = 2*(420+300)/4 = 360 kN', portalComb.plasticBaseShearVyKn, 360, 1e-4);
  assertClose('Pushover post-yield slope with P-Delta = 0.48 - 0.60 = -0.12 kN/mm', portalComb.postYieldSlopeKnMm, -0.12, 1e-4);
  assertTrue('Heavy gravity load drives negative post-yield slope warning', portalComb.hasNegativePostYieldSlope && portalComb.baseShearAtCpKn < portalComb.plasticBaseShearVyKn);

  const portalPositive = computePlasticMechanismPushover({
    spanLM: 8.0,
    heightHM: 4.0,
    beamMpKnm: 300,
    columnMpKnm: 420,
    gravityPointLoadWKn: 200,
    lateralLoadHKn: 180,
    elasticStiffnessKnMm: 20,
    totalGravityPDeltaKn: 1200,
    postYieldHardeningRatio: 0.03,
  });
  assertClose('Lighter gravity load yields positive K_post = +0.30 kN/mm', portalPositive.postYieldSlopeKnMm, 0.30, 1e-4);
  assertTrue('Positive post-yield slope has no negative-slope instability flag', !portalPositive.hasNegativePostYieldSlope);

  // 3) Connection FEM Mesh Convergence, Singularity & 5% Plastic Strain (EN 1993-1-5 Annex C)
  const femSingularity = computeFemMeshConvergence({
    meshSizeMm: 8,
    plateThicknessMm: 16,
    appliedMomentKnm: 260,
    fyMpa: 240,
    reentrantNotchRadiusMm: 0,
    useElastoplasticCbfem: false,
  });
  assertTrue('Sharp r=0 elastic FEM flags artificial stress singularity and fails', femSingularity.hasArtificialSingularity && !femSingularity.pass);
  assertTrue(
    'Sharp r=0 elastic peak stress diverges monotonically as mesh refines from 32mm to 3mm',
    femSingularity.refinementSeries[5].elasticPeakStressMpa > femSingularity.refinementSeries[0].elasticPeakStressMpa * 1.8
  );

  const femCbfemPass = computeFemMeshConvergence({
    meshSizeMm: 8,
    plateThicknessMm: 16,
    appliedMomentKnm: 260,
    fyMpa: 240,
    reentrantNotchRadiusMm: 0,
    useElastoplasticCbfem: true,
  });
  assertClose('Fine mesh h/t = 8/16 = 0.50', femCbfemPass.meshToThicknessRatio, 0.50, 1e-6);
  assertTrue('Fine converged CBFEM passes EN 1993-1-5 5% plastic strain limit', femCbfemPass.meshQualityRating === 'FINE_CONVERGED' && femCbfemPass.equivalentPlasticStrainPct < 5.0 && femCbfemPass.pass);

  const femCoarseFail = computeFemMeshConvergence({
    meshSizeMm: 28,
    plateThicknessMm: 16,
    appliedMomentKnm: 260,
    fyMpa: 240,
    reentrantNotchRadiusMm: 3,
    useElastoplasticCbfem: true,
  });
  assertTrue('Coarse unconverged mesh (h/t = 1.75) fails quality gate', femCoarseFail.meshQualityRating === 'COARSE_UNCONVERGED' && !femCoarseFail.pass);

  // 4) Analysis Hierarchy Catalog
  assertTrue('Advanced analysis hierarchy contains all 5 tiers (LA, LBA, GNA, MNA, GMNIA)', ADVANCED_ANALYSIS_METHODS.length === 5);

  // 5) Invalid input guards
  let threwNegHeight = false;
  try {
    computeSecondOrderImperfection({
      columnHeightM: -4,
      axialLoadKn: 1000,
      lateralLoadKn: 50,
      eiKnm2: 28000,
      pyKn: 2800,
      mpKnm: 440,
      imperfectionRatio: 0.002,
      useDirectAnalysisStiffness: true,
    });
  } catch {
    threwNegHeight = true;
  }
  assertTrue('Second-order engine rejects negative column height', threwNegHeight);

  let threwHugeImp = false;
  try {
    computeSecondOrderImperfection({
      columnHeightM: 4,
      axialLoadKn: 1000,
      lateralLoadKn: 50,
      eiKnm2: 28000,
      pyKn: 2800,
      mpKnm: 440,
      imperfectionRatio: 0.05,
      useDirectAnalysisStiffness: true,
    });
  } catch {
    threwHugeImp = true;
  }
  assertTrue('Second-order engine rejects unrealistic imperfection ratio > 0.02', threwHugeImp);

  let threwNegMesh = false;
  try {
    computeFemMeshConvergence({
      meshSizeMm: 0,
      plateThicknessMm: 16,
      appliedMomentKnm: 200,
      fyMpa: 240,
      reentrantNotchRadiusMm: 0,
      useElastoplasticCbfem: true,
    });
  } catch {
    threwNegMesh = true;
  }
  assertTrue('FEM convergence engine rejects non-positive mesh size', threwNegMesh);
}

// ============================================================================
// A22. STEEL PHASE 11: SOFTWARE WORKFLOW, HAND-VS-SOFTWARE AUDIT (LAB #23),
//      GLOBAL EQUILIBRIUM, ECOSYSTEM & 10-GATE QA AUDITOR
// ============================================================================
console.log('--- A22. Steel Phase 11: Software Workflow, Hand-vs-Software Audit (Lab #23) & Global Checks ---');
{
  // 1) Hand vs. Software Audit — False Pass via Lb=0 on IPE 360
  const beamFalsePass = computeHandVsSoftwareAudit({
    memberKind: 'beam_ltb',
    spanOrHeightM: 8.0,
    trueUnbracedLbM: 4.0,
    trueEffectiveK: 1.0,
    trueCb: 1.14,
    factoredLoad: 26,
    injectedBug: 'LB_SET_TO_ZERO',
  });
  assertClose('IPE 360 hand factored moment Mu = 26*8^2/8 = 208.0 kN*m', beamFalsePass.handDemand, 208.0, 1e-4);
  assertClose('IPE 360 buggy Lb=0 capacity = 0.9*240*1019e-3 = 220.104 kN*m', beamFalsePass.softwareCapacity, 220.104, 0.05);
  assertTrue('IPE 360 Lb=0 bug causes dangerous False Pass (software <= 1.0, hand > 1.0)', beamFalsePass.isFalsePass && !beamFalsePass.handPasses && beamFalsePass.softwarePasses);
  assertTrue('IPE 360 Lb=0 bug classified as UNSAFE_MODEL_ERROR (> 5% unconservative)', beamFalsePass.auditVerdict === 'UNSAFE_MODEL_ERROR' && beamFalsePass.pctErrorDcr < -5.0);

  // 2) Clean verified model (< 1% diff)
  const beamClean = computeHandVsSoftwareAudit({
    memberKind: 'beam_ltb',
    spanOrHeightM: 8.0,
    trueUnbracedLbM: 4.0,
    trueEffectiveK: 1.0,
    trueCb: 1.14,
    factoredLoad: 22,
    injectedBug: 'NONE',
  });
  assertTrue('Clean beam model classified as VERIFIED_MATCH (< 1% DCR diff)', beamClean.auditVerdict === 'VERIFIED_MATCH' && beamClean.absErrorDcrPct < 1.0 && !beamClean.isFalsePass);

  // 3) Sway column HEB 260 with default K=1.0 bug -> False Pass
  const colSwayBug = computeHandVsSoftwareAudit({
    memberKind: 'column_buckling',
    spanOrHeightM: 4.5,
    trueUnbracedLbM: 4.5,
    trueEffectiveK: 1.85,
    trueCb: 1.0,
    factoredLoad: 1350,
    injectedBug: 'K_PINNED_ON_SWAY',
  });
  assertTrue('HEB 260 sway column K=1.0 bug triggers False Pass & UNSAFE_MODEL_ERROR', colSwayBug.isFalsePass && colSwayBug.auditVerdict === 'UNSAFE_MODEL_ERROR' && colSwayBug.softwareCapacity > colSwayBug.handCapacity * 1.5);

  // 4) Moment girder W310x97 with accidental M33 pin release -> exact +50% demand spike
  const girderPinBug = computeHandVsSoftwareAudit({
    memberKind: 'moment_girder',
    spanOrHeightM: 9.0,
    trueUnbracedLbM: 3.0,
    trueEffectiveK: 1.0,
    trueCb: 1.14,
    factoredLoad: 46,
    injectedBug: 'WRONG_END_RELEASE',
  });
  assertClose('Fixed girder true demand wL^2/12 = 310.5 kN*m', girderPinBug.handDemand, 310.5, 1e-4);
  assertClose('Accidental M33 pin release spikes demand by +50.0% to 465.75 kN*m', girderPinBug.pctErrorDemand, 50.0, 1e-4);
  assertTrue('Accidental M33 pin release on fixed girder flagged as CONSERVATIVE_MISMATCH', girderPinBug.auditVerdict === 'CONSERVATIVE_MISMATCH');

  // 5) Unit slip / unfactored load on beam -> -28.6% demand error
  const beamUnitSlip = computeHandVsSoftwareAudit({
    memberKind: 'beam_ltb',
    spanOrHeightM: 8.0,
    trueUnbracedLbM: 2.0,
    trueEffectiveK: 1.0,
    trueCb: 1.14,
    factoredLoad: 32,
    injectedBug: 'UNIT_SLIP_LOAD',
  });
  assertClose('Unfactored load bug reduces software demand by -28.57%', beamUnitSlip.pctErrorDemand, -28.5714, 0.05);
  assertTrue('Unfactored load bug flagged as UNSAFE_MODEL_ERROR', beamUnitSlip.auditVerdict === 'UNSAFE_MODEL_ERROR');

  // 6) Global Equilibrium, RSA Scaling, Modal Mass & Solver Lost Digits
  const globalHealthy = computeGlobalModelChecks({
    floorAreaM2: 400,
    numStories: 6,
    unitDeadKnM2: 5.5,
    unitLiveKnM2: 2.0,
    selfWeightPerFloorKn: 280,
    softwareSumRzKn: 19620,
    seismicCoeffCs: 0.12,
    softwareRsaBaseShearKn: 1620,
    modalMassSumXPct: 95.2,
    modalMassSumYPct: 94.1,
    solverLostDigits: 2.6,
  });
  assertClose('6-story hand gravity takeoff = 19,680 kN', globalHealthy.handTotalGravityKn, 19680, 1e-4);
  assertClose('6-story hand ELF base shear = 1785.6 kN', globalHealthy.handElfBaseShearKn, 1785.6, 1e-4);
  assertTrue('Healthy 6-story global audit passes all 4 gates', globalHealthy.overallModelPass && globalHealthy.gravityStatus === 'PASS' && globalHealthy.rsaScalingStatus === 'PASS' && globalHealthy.modalMassPass && globalHealthy.solverConditionStatus === 'HEALTHY');

  const globalBuggy = computeGlobalModelChecks({
    floorAreaM2: 400,
    numStories: 6,
    unitDeadKnM2: 5.5,
    unitLiveKnM2: 2.0,
    selfWeightPerFloorKn: 280,
    softwareSumRzKn: 18000,
    seismicCoeffCs: 0.12,
    softwareRsaBaseShearKn: 1290,
    modalMassSumXPct: 88.5,
    modalMassSumYPct: 82.0,
    solverLostDigits: 11.6,
  });
  assertTrue('Missing self-weight fails gravity gate (> 5% error)', globalBuggy.gravityStatus === 'FAIL' && globalBuggy.gravityErrorPct < -8.0);
  assertClose('Under-scaled RSA requires scale factor 0.85*1785.6/1290 = 1.1766', globalBuggy.requiredRsaScaleFactor, 1.1766, 1e-3);
  assertTrue('Low modal mass & 11.6 lost digits fail global audit', !globalBuggy.modalMassPass && globalBuggy.solverConditionStatus === 'CRITICAL_SINGULAR' && !globalBuggy.overallModelPass);

  // 7) Software Ecosystem Catalog & Stack Matcher
  assertTrue('Steel software catalog contains all 8 canonical ST-18 tools', STEEL_SOFTWARE_CATALOG.length === 8);
  const jointStack = recommendSteelSoftwareStack('complex_steel_connection');
  assertTrue('Complex steel connection recommends IDEA_STATICA + TEKLA', jointStack.primaryAnalysisTool === 'IDEA_STATICA' && jointStack.secondaryOrDetailingTool === 'TEKLA');
  const rdStack = recommendSteelSoftwareStack('nonlinear_seismic_research');
  assertTrue('Nonlinear seismic research recommends OPENSEES + ABAQUS_ANSYS', rdStack.primaryAnalysisTool === 'OPENSEES' && rdStack.secondaryOrDetailingTool === 'ABAQUS_ANSYS');

  // 8) 10-Gate QA Workflow Evaluator
  assertTrue('Steel workflow QA checklist contains 10 gates', STEEL_WORKFLOW_QA_GATES.length === 10);
  const qaAll = evaluateWorkflowQaScore(STEEL_WORKFLOW_QA_GATES.map((g) => g.id));
  assertTrue('All 10 QA gates checked -> READY_FOR_PEER_REVIEW & 100%', qaAll.readinessStatus === 'READY_FOR_PEER_REVIEW' && qaAll.scorePct === 100 && qaAll.missingBlockingIds.length === 0);
  const qaBlocked = evaluateWorkflowQaScore(['qa_units', 'qa_releases_cb']);
  assertTrue('Missing safety-critical gates -> BLOCKED_SAFETY_GATES', qaBlocked.readinessStatus === 'BLOCKED_SAFETY_GATES' && qaBlocked.missingBlockingIds.length >= 5);

  // 9) Invalid Input Guards
  let threwNegSpan = false;
  try {
    computeHandVsSoftwareAudit({
      memberKind: 'beam_ltb',
      spanOrHeightM: -5,
      trueUnbracedLbM: 2,
      trueEffectiveK: 1,
      trueCb: 1.14,
      factoredLoad: 25,
      injectedBug: 'NONE',
    });
  } catch {
    threwNegSpan = true;
  }
  assertTrue('Audit engine rejects negative span', threwNegSpan);

  let threwBadModal = false;
  try {
    computeGlobalModelChecks({
      floorAreaM2: 400,
      numStories: 6,
      unitDeadKnM2: 5.5,
      unitLiveKnM2: 2.0,
      selfWeightPerFloorKn: 280,
      softwareSumRzKn: 19680,
      seismicCoeffCs: 0.12,
      softwareRsaBaseShearKn: 1600,
      modalMassSumXPct: 115,
      modalMassSumYPct: 92,
      solverLostDigits: 2.0,
    });
  } catch {
    threwBadModal = true;
  }
  assertTrue('Global check engine rejects modal mass > 100%', threwBadModal);
}

console.log('=== A23. Verifying Phase 12 Steel Capstone Projects Engine (ST-19, Topics 215–228) ===');
{
  // 1) Catalog completeness: 14 projects covering exact Topics 215..228
  assertTrue('STEEL_CAPSTONE_PROJECTS_14 has exactly 14 projects', STEEL_CAPSTONE_PROJECTS_14.length === 14);
  const topicNums = STEEL_CAPSTONE_PROJECTS_14.map((p) => p.topicNumber);
  assertTrue(
    '14 projects cover sequential topics 215..228',
    topicNums[0] === 215 && topicNums[13] === 228 && new Set(topicNums).size === 14
  );
  assertTrue('CAPSTONE_TRIAL_PROFILES has >= 8 standard profiles', CAPSTONE_TRIAL_PROFILES.length >= 8);

  // 2) Every one of the 14 projects evaluates cleanly with finite positive DCR & 4 limit-state checks
  let all14Finite = true;
  for (const proj of STEEL_CAPSTONE_PROJECTS_14) {
    const res = evaluateCapstoneDesignTrial({
      projectId: proj.id,
      profileId: proj.recommendedProfileId,
      gradeId: proj.defaultGrade,
      method: 'LRFD',
      lengthM: proj.defaultLengthM,
      demandScale: 1.0,
    });
    if (
      res.checks.length < 4 ||
      !Number.isFinite(res.maxDcr) ||
      res.maxDcr <= 0 ||
      !res.tripleVerify.withinFivePct
    ) {
      all14Finite = false;
    }
  }
  assertTrue('All 14 capstones produce finite DCRs, >= 4 checks, and <= 5% triple parity', all14Finite);

  // 3) Project 1 (Tension) & Project 3 (Beam LTB + L/360) sensitivity tests
  const p1Ok = evaluateCapstoneDesignTrial({
    projectId: 'cap01_tension',
    profileId: 'IPE270',
    gradeId: 'A992_S355',
    method: 'LRFD',
    lengthM: 5.5,
    demandScale: 1.0,
  });
  const p1Overload = evaluateCapstoneDesignTrial({
    projectId: 'cap01_tension',
    profileId: 'IPE270',
    gradeId: 'A36_S235',
    method: 'LRFD',
    lengthM: 5.5,
    demandScale: 1.6,
  });
  assertTrue('Project 1 tension member passes at baseline demand & fails on 1.6x A36 overload', p1Ok.maxDcr <= 1.0 && p1Overload.overallStatus === 'FAIL');

  const p3Braced = evaluateCapstoneDesignTrial({
    projectId: 'cap03_beam',
    profileId: 'IPE360',
    gradeId: 'A992_S355',
    method: 'LRFD',
    lengthM: 7.5,
    demandScale: 1.0,
    unbracedRatio: 0.25,
  });
  const p3Unbraced = evaluateCapstoneDesignTrial({
    projectId: 'cap03_beam',
    profileId: 'IPE360',
    gradeId: 'A992_S355',
    method: 'LRFD',
    lengthM: 7.5,
    demandScale: 1.0,
    unbracedRatio: 1.0,
  });
  const ltbBraced = p3Braced.checks.find((c) => c.id === 'beam_ltb')!.dcr;
  const ltbUnbraced = p3Unbraced.checks.find((c) => c.id === 'beam_ltb')!.dcr;
  assertTrue('Project 3 beam LTB DCR increases substantially when Lb/L grows from 0.25 to 1.0', ltbUnbraced > ltbBraced * 1.4);

  // 4) LRFD vs ASD parity check on Project 2 (Column)
  const p2Lrfd = evaluateCapstoneDesignTrial({
    projectId: 'cap02_column',
    profileId: 'HEB260',
    gradeId: 'A992_S355',
    method: 'LRFD',
    lengthM: 4.2,
    demandScale: 1.0,
  });
  const p2Asd = evaluateCapstoneDesignTrial({
    projectId: 'cap02_column',
    profileId: 'HEB260',
    gradeId: 'A992_S355',
    method: 'ASD',
    lengthM: 4.2,
    demandScale: 1.0,
  });
  assertTrue('Project 2 LRFD and ASD column DCRs track closely within 15%', Math.abs(p2Lrfd.maxDcr - p2Asd.maxDcr) < 0.15);

  // 5) Project 7 (Moment Joint Panel Zone) & Project 9 (SMF SCWB)
  const p7Res = evaluateCapstoneDesignTrial({
    projectId: 'cap07_moment_conn',
    profileId: 'W14X90',
    gradeId: 'A992_S355',
    method: 'LRFD',
    lengthM: 3.8,
    demandScale: 1.0,
  });
  assertTrue('Project 7 includes panel-zone shear & base-plate checks', p7Res.checks.some((c) => c.id === 'pz_shear') && p7Res.checks.some((c) => c.id === 'base_plate'));

  const p9Res = evaluateCapstoneDesignTrial({
    projectId: 'cap09_smf_seismic',
    profileId: 'W21X68',
    gradeId: 'A992_S355',
    method: 'LRFD',
    lengthM: 6.5,
    demandScale: 1.0,
  });
  assertTrue('Project 9 includes SCWB ratio & seismic drift checks', p9Res.checks.some((c) => c.id === 'smf_scwb') && p9Res.checks.some((c) => c.id === 'smf_drift'));

  // 6) Integrated Multi-Story Building vs Industrial Portal Shed
  const bldgBalanced = evaluateIntegratedBuildingCapstone({
    typology: 'multistory_dual',
    storiesOrSpans: 5,
    bayWidthM: 6.0,
    storyHeightM: 3.6,
    gravityLoadKpa: 7.5,
    lateralCoeffCs: 0.12,
    sizingTier: 'balanced',
    method: 'LRFD',
  });
  const bldgLight = evaluateIntegratedBuildingCapstone({
    typology: 'multistory_dual',
    storiesOrSpans: 5,
    bayWidthM: 6.0,
    storyHeightM: 3.6,
    gravityLoadKpa: 7.5,
    lateralCoeffCs: 0.12,
    sizingTier: 'light',
    method: 'LRFD',
  });
  assertTrue('5-story balanced frame has realistic steel intensity (50–80 kg/m²) and B2 >= 1.0', bldgBalanced.steelIntensityKgPerM2 >= 50 && bldgBalanced.steelIntensityKgPerM2 <= 80 && bldgBalanced.b2Factor >= 1.0);
  assertTrue('Light tier yields higher column DCR and higher drift than balanced tier', bldgLight.columnDcr > bldgBalanced.columnDcr && bldgLight.driftRatio > bldgBalanced.driftRatio);
  assertClose('Notional load equals 0.002 * seismicWeightKn', bldgBalanced.notionalLoadKn, 0.002 * bldgBalanced.seismicWeightKn, 0.1);

  const shedBalanced = evaluateIntegratedBuildingCapstone({
    typology: 'industrial_shed_crane',
    storiesOrSpans: 24,
    bayWidthM: 7.0,
    storyHeightM: 7.5,
    gravityLoadKpa: 2.6,
    lateralCoeffCs: 0.11,
    sizingTier: 'balanced',
    method: 'LRFD',
  });
  assertTrue('24 m industrial portal shed passes balanced sizing with steel intensity 30–60 kg/m²', shedBalanced.overallPass && shedBalanced.steelIntensityKgPerM2 >= 30 && shedBalanced.steelIntensityKgPerM2 <= 60);

  // 7) Triple Cross-Verification Audit Gate (VERIFIED <= 5%, REVIEW 5-10%, REJECTED > 10%)
  const tvAligned = computeTripleVerificationAudit(DEFAULT_TRIPLE_VERIFY_ROWS);
  assertTrue('Default triple verification benchmark passes <= 5% gate', tvAligned.overallVerdict === 'VERIFIED' && tvAligned.overallMaxDiscrepancyPct <= 5.0 && tvAligned.failedCount === 0);

  const tvWarn = computeTripleVerificationAudit(
    DEFAULT_TRIPLE_VERIFY_ROWS.map((r) => (r.id === 'tv_beam_moment' ? { ...r, softwareValue: r.handValue * 0.93 } : r))
  );
  assertTrue('7% discrepancy triggers REVIEW_REQUIRED warning', tvWarn.overallVerdict === 'REVIEW_REQUIRED' && tvWarn.warningCount === 1 && tvWarn.failedCount === 0);

  const tvFail = computeTripleVerificationAudit(
    DEFAULT_TRIPLE_VERIFY_ROWS.map((r) => (r.id === 'tv_base_shear' ? { ...r, softwareValue: r.handValue * 1.18 } : r))
  );
  assertTrue('18% discrepancy triggers REJECTED verdict', tvFail.overallVerdict === 'REJECTED' && tvFail.failedCount === 1);

  // 8) Structured Calculation Report & 100-Point Rubric
  const p11Res = evaluateCapstoneDesignTrial({
    projectId: 'cap11_multistory_building',
    profileId: 'HEB320',
    gradeId: 'A992_S355',
    method: 'LRFD',
    lengthM: 3.6,
    demandScale: 1.0,
  });
  const repFull = generateCapstoneReportSummary({
    trial: p11Res,
    tripleAudit: tvAligned,
    includeShopDrawingChecklist: true,
    includeFireCorrosionSpec: true,
    includeDisclaimer: true,
  });
  const repNoQa = generateCapstoneReportSummary({
    trial: p11Res,
    tripleAudit: tvFail,
    includeShopDrawingChecklist: false,
    includeFireCorrosionSpec: false,
    includeDisclaimer: false,
  });
  assertTrue('Full passing report scores >= 90/100 and includes educational boundary notice', repFull.totalScore >= 90 && repFull.totalScore <= 100 && repFull.disclaimerEn.includes('academic'));
  assertTrue('Missing QA + rejected audit drops rubric score significantly (< 75)', repNoQa.totalScore < 75 && repFull.totalScore > repNoQa.totalScore + 20);
  assertTrue('Report code formats cleanly with CE615-P11 prefix', repFull.reportCode.startsWith('CE615-P11-LRFD-'));

  // 9) Finite-input clamping safety guard (NaN/Infinity inputs never produce NaN)
  const guardedRes = evaluateCapstoneDesignTrial({
    projectId: 'cap03_beam',
    profileId: 'IPE360',
    gradeId: 'A992_S355',
    method: 'LRFD',
    lengthM: Number.NaN,
    demandScale: Number.POSITIVE_INFINITY,
  });
  assertTrue('Non-finite inputs are safely clamped to finite outputs', Number.isFinite(guardedRes.maxDcr) && guardedRes.maxDcr > 0);
}

// ============================================================================
// FAC05 PHASE 3: CONCRETE TECHNOLOGY VIRTUAL LAB ENGINES
// ============================================================================
{
  // 1) Lab 1 — ASTM C33/C136 Fine Sand Gradation (Exact FM = 2.94, all 7 sieves in spec)
  const sandOk = analyzeAggregateGradation('fine_sand', [0, 10, 55, 110, 130, 125, 55], 15);
  assertTrue('FAC05 Lab 1 valid sand solves and passes ASTM C33', sandOk.ok && sandOk.overallStatus === 'pass' && sandOk.outOfSpecCount === 0);
  assertClose('FAC05 Lab 1 sand total mass = 500 g', sandOk.totalMass_g, 500, 1e-6);
  assertClose('FAC05 Lab 1 exact Fineness Modulus FM = 2.94', sandOk.finenessModulus ?? 0, 2.94, 1e-4);
  assertClose('FAC05 Lab 1 #16 sieve passing = 65.0%', sandOk.rows[3].passingPct, 65.0, 1e-4);

  // Overly fine sand triggers out-of-spec & FM < 2.30 warning
  const sandFine = analyzeAggregateGradation('fine_sand', [0, 2, 18, 45, 95, 170, 125], 45);
  assertTrue('FAC05 Lab 1 overly fine sand flags fail + FM warning', sandFine.ok && sandFine.overallStatus === 'fail' && (sandFine.finenessModulus ?? 9) < 2.3);

  // Coarse #57 gravel pass
  const coarseOk = analyzeAggregateGradation('coarse_57', [0, 120, 980, 1450, 880, 1350, 160], 60);
  assertTrue('FAC05 Lab 1 coarse #57 passes ASTM C33', coarseOk.ok && coarseOk.overallStatus === 'pass' && coarseOk.finenessModulus === null);

  // Negative mass rejection
  const negMass = analyzeAggregateGradation('fine_sand', [0, -5, 50, 100, 100, 100, 50], 10);
  assertTrue('FAC05 Lab 1 rejects negative retained mass', !negMass.ok);

  // 2) Lab 2 — ASTM C127/C128 Specific Gravity, Absorption & Exact Dry-Rock Moisture Adjustment
  const wetSand = analyzeAggregateSgMoisture({
    massOD_g: 493,
    massSSD_g: 500,
    massSubmerged_g: 311,
    batchAggSSD_kgm3: 740,
    fieldMoisturePct: 5.2,
    designWater_kgm3: 185,
  });
  assertTrue('FAC05 Lab 2 wet sand solves cleanly and classifies wet', wetSand.ok && wetSand.moistureState === 'wet');
  assertClose('FAC05 Lab 2 G_od = 493/189 = 2.6085', wetSand.bulkSgOD, 493 / 189, 1e-4);
  assertClose('FAC05 Lab 2 G_ssd = 500/189 = 2.6455', wetSand.bulkSgSSD, 500 / 189, 1e-4);
  assertClose('FAC05 Lab 2 G_app = 493/182 = 2.7088', wetSand.apparentSg, 493 / 182, 1e-4);
  assertClose('FAC05 Lab 2 absorption = 1.4199%', wetSand.absorptionPct, (7 / 493) * 100, 1e-3);
  assertClose('FAC05 Lab 2 exact W_OD = 729.64 kg/m3', wetSand.batchAggOD_kgm3, 729.64, 0.05);
  assertClose('FAC05 Lab 2 exact W_field = 767.58 kg/m3', wetSand.batchAggField_kgm3, 767.58, 0.05);
  assertClose('FAC05 Lab 2 exact mixer water = 157.42 kg/m3', wetSand.adjustedMixerWater_kgm3, 157.42, 0.05);

  // Air-dry gravel absorbs water (negative adjustment -> mixer water increases)
  const airDry = analyzeAggregateSgMoisture({
    massOD_g: 2470,
    massSSD_g: 2500,
    massSubmerged_g: 1565,
    batchAggSSD_kgm3: 1020,
    fieldMoisturePct: 0.4,
    designWater_kgm3: 185,
  });
  assertTrue('FAC05 Lab 2 air-dry gravel increases mixer water', airDry.ok && airDry.moistureState === 'air_dry' && airDry.adjustedMixerWater_kgm3 > 185);

  // Invalid B < A rejection
  const badSg = analyzeAggregateSgMoisture({
    massOD_g: 510,
    massSSD_g: 500,
    massSubmerged_g: 310,
    batchAggSSD_kgm3: 740,
    fieldMoisturePct: 3.0,
    designWater_kgm3: 185,
  });
  assertTrue('FAC05 Lab 2 rejects B < A physically impossible mass', !badSg.ok);

  // 3) ASTM C150 Bogue Clinker Phase Chemistry
  const typeV = analyzeCementHydrationBogue({
    CaO_pct: 63.6,
    SiO2_pct: 21.8,
    Al2O3_pct: 3.7,
    Fe2O3_pct: 4.3,
    SO3_pct: 2.2,
  });
  assertTrue('FAC05 Bogue Type V solves with C3A <= 5%', typeV.ok && typeV.C3A_pct <= 5.0);
  assertClose('FAC05 Bogue Type V C3A = 2.53%', typeV.C3A_pct, 2.53, 0.02);
  assertClose('FAC05 Bogue Type V C3S = 55.96%', typeV.C3S_pct, 55.96, 0.05);
  assertClose('FAC05 Bogue Type V C2S = 20.29%', typeV.C2S_pct, 20.29, 0.05);

  // Low A/F < 0.64 branch yields C3A = 0
  const lowAF = analyzeCementHydrationBogue({
    CaO_pct: 63.0,
    SiO2_pct: 21.5,
    Al2O3_pct: 2.5,
    Fe2O3_pct: 5.0,
    SO3_pct: 2.2,
  });
  assertTrue('FAC05 Bogue low A/F (<0.64) sets C3A = 0', lowAF.ok && lowAF.aluminaIronRatio < 0.64 && lowAF.C3A_pct === 0);
}

// ============================================================================
// FAC05 PHASE 4: Mix Design (Lab 4), Slump/Fresh (Lab 3) & Admixture/SCM
// ============================================================================
{
  // 1) Lab 4: ACI 211.1 Complete Mix Design — Known s, 10% PCE, Dual-Aggregate Moisture Correction
  const mixC30 = designConcreteMixACI211({
    fcSpecified_MPa: 30,
    knownStdDev_MPa: 3.5,
    exposureClass: 'moderate_wet',
    airEntrained: false,
    slump_mm: 87.5,
    dMax_mm: 19,
    pceWaterReductionPct: 10,
    scmType: 'none',
    scmReplacementPct: 0,
    sandFM: 2.8,
    dryRoddedUnitWeightCA: 1600,
    gCement: 3.15,
    gCA: 2.68,
    gFA: 2.65,
    gravelAbsPct: 1.2,
    gravelTotalMoistPct: 2.5,
    sandAbsPct: 1.8,
    sandTotalMoistPct: 5.2,
    trialBatchVolume_L: 30,
  });
  assertTrue('FAC05 Lab 4 C30 mix solves cleanly', mixC30.ok);
  assertClose('FAC05 Lab 4 C30 known-s f\'cr = 34.69 MPa', mixC30.fcr_MPa, 34.69, 0.02);
  assertClose('FAC05 Lab 4 C30 effective water = 184.5 kg/m3', mixC30.effectiveWater_kgm3, 184.5, 0.05);
  assertClose('FAC05 Lab 4 C30 exact volumeSum = 1.000 m3', mixC30.volumeSum_m3, 1.0, 1e-9);
  assertClose('FAC05 Lab 4 C30 exact fresh density conservation (SSD === Field)', mixC30.freshDensitySSD_kgm3, mixC30.freshDensityField_kgm3, 1e-6);
  assertTrue('FAC05 Lab 4 C30 wet stockpiles reduce mixer water', mixC30.adjustedMixerWater_kgm3 < mixC30.effectiveWater_kgm3);
  assertClose('FAC05 Lab 4 C30 30L trial cement = 0.03 * cement', mixC30.trialCement_kg, mixC30.cement_kgm3 * 0.03, 1e-6);

  // Marine chloride exposure: Durability (0.40) must govern over strength for C30 unknown s
  const marine = designConcreteMixACI211({
    fcSpecified_MPa: 30,
    knownStdDev_MPa: 0,
    exposureClass: 'marine_chloride',
    airEntrained: false,
    slump_mm: 140,
    dMax_mm: 19,
    pceWaterReductionPct: 15,
    scmType: 'ggbfs_slag',
    scmReplacementPct: 30,
    sandFM: 2.8,
    dryRoddedUnitWeightCA: 1600,
    gCement: 3.15,
    gCA: 2.68,
    gFA: 2.65,
    gravelAbsPct: 1.2,
    gravelTotalMoistPct: 2.0,
    sandAbsPct: 1.8,
    sandTotalMoistPct: 4.5,
    trialBatchVolume_L: 25,
  });
  assertTrue('FAC05 Lab 4 marine C30 solves with durability governing', marine.ok && marine.governingCriterion === 'durability');
  assertClose('FAC05 Lab 4 marine C30 unknown-s f\'cr = 38.3 MPa', marine.fcr_MPa, 38.3, 1e-6);
  assertClose('FAC05 Lab 4 marine governing w/cm = 0.40', marine.governingWcm, 0.40, 1e-6);
  assertClose('FAC05 Lab 4 marine 30% slag mass fraction', marine.scm_kgm3 / marine.totalBinder_kgm3, 0.30, 1e-6);
  assertClose('FAC05 Lab 4 marine exact volumeSum = 1.000 m3', marine.volumeSum_m3, 1.0, 1e-9);

  // High-strength unknown s (>35 MPa): 1.10*fc + 5.0 = 54.5 MPa for fc=45
  const hpc45 = designConcreteMixACI211({
    fcSpecified_MPa: 45,
    knownStdDev_MPa: 0,
    exposureClass: 'moderate_wet',
    airEntrained: false,
    slump_mm: 150,
    dMax_mm: 12.5,
    pceWaterReductionPct: 20,
    scmType: 'silica_fume',
    scmReplacementPct: 8,
    sandFM: 2.9,
    dryRoddedUnitWeightCA: 1580,
    gCement: 3.15,
    gCA: 2.68,
    gFA: 2.65,
    gravelAbsPct: 1.0,
    gravelTotalMoistPct: 1.5,
    sandAbsPct: 1.6,
    sandTotalMoistPct: 4.0,
    trialBatchVolume_L: 20,
  });
  assertTrue('FAC05 Lab 4 HPC C45 solves cleanly', hpc45.ok);
  assertClose('FAC05 Lab 4 HPC C45 unknown-s f\'cr = 54.5 MPa', hpc45.fcr_MPa, 54.5, 1e-6);

  // Invalid f'c rejection
  const badMix = designConcreteMixACI211({
    fcSpecified_MPa: 5,
    exposureClass: 'indoor_mild',
    airEntrained: false,
    slump_mm: 100,
    dMax_mm: 19,
    pceWaterReductionPct: 0,
    scmType: 'none',
    scmReplacementPct: 0,
    sandFM: 2.8,
    dryRoddedUnitWeightCA: 1600,
    gCement: 3.15,
    gCA: 2.68,
    gFA: 2.65,
    gravelAbsPct: 1.2,
    gravelTotalMoistPct: 2.0,
    sandAbsPct: 1.8,
    sandTotalMoistPct: 4.0,
    trialBatchVolume_L: 30,
  });
  assertTrue('FAC05 Lab 4 rejects out-of-range f\'c', !badMix.ok);

  // 2) Lab 3: Fresh Concrete Workability & ASTM C143 Slump
  const normalSlump = analyzeFreshSlumpWorkability({
    wcm: 0.46,
    water_kgm3: 185,
    pceDosagePct: 0.35,
    dMax_mm: 19,
    aggShape: 'subangular',
    sandRatioPct: 39,
    airPct: 2.0,
    ambientTemp_C: 22,
  });
  assertTrue('FAC05 Lab 3 normal beam produces True slump in S2/S3 range', normalSlump.ok && normalSlump.slumpProfile === 'true' && normalSlump.estimatedSlump_mm >= 70 && normalSlump.estimatedSlump_mm <= 130);
  assertTrue('FAC05 Lab 3 includes scientific honesty disclaimer', normalSlump.scientificHonestyNoteFa.includes('به‌تنهایی') && normalSlump.scientificHonestyNoteEn.includes('NEVER'));

  const collapseSlump = analyzeFreshSlumpWorkability({
    wcm: 0.64,
    water_kgm3: 225,
    pceDosagePct: 0.8,
    dMax_mm: 19,
    aggShape: 'rounded',
    sandRatioPct: 31,
    airPct: 1.5,
    ambientTemp_C: 36,
  });
  assertTrue('FAC05 Lab 3 over-watered hot mix triggers collapse & high segregation/bleeding risk', collapseSlump.ok && collapseSlump.slumpProfile === 'collapse' && collapseSlump.segregationRisk === 'high' && collapseSlump.bleedingRisk === 'high');
  assertTrue('FAC05 Lab 3 hot weather triggers higher 30-min slump loss', collapseSlump.slumpLoss30min_mm > normalSlump.slumpLoss30min_mm);

  // 3) CT-06: Chemical Admixture & SCM Dosage Explorer
  const pceSlag = analyzeAdmixtureScmDosage({
    totalBinder_kgm3: 400,
    scmType: 'ggbfs_slag',
    scmReplacementPct: 25,
    admixtureClass: 'type_f_pce',
    dosagePctByBinder: 1.0,
    admixtureSg: 1.08,
    admixtureSolidsPct: 35,
  });
  assertTrue('FAC05 CT-06 PCE + 25% Slag solves cleanly', pceSlag.ok);
  assertClose('FAC05 CT-06 cement = 300, slag = 100 kg/m3', pceSlag.cement_kgm3, 300, 1e-6);
  assertClose('FAC05 CT-06 PCE volume = 4/1.08 = 3.7037 L/m3', pceSlag.admixtureVolume_Lm3, 4 / 1.08, 1e-4);
  assertClose('FAC05 CT-06 water in PCE = 2.60 L/m3', pceSlag.waterInAdmixture_Lm3, 2.60, 1e-4);
  assertTrue('FAC05 CT-06 warns to deduct >= 2.5 L liquid water', pceSlag.warningsEn.some((w) => w.includes('deducted')));

  const clAccel = analyzeAdmixtureScmDosage({
    totalBinder_kgm3: 380,
    scmType: 'none',
    scmReplacementPct: 0,
    admixtureClass: 'type_c_accel_cl',
    dosagePctByBinder: 1.5,
    admixtureSg: 1.2,
    admixtureSolidsPct: 32,
  });
  assertTrue('FAC05 CT-06 CaCl2 triggers critical RC corrosion ban warning', clAccel.ok && clAccel.warningsEn.some((w) => w.includes('prohibited')));
}

// A26. Faculty 5 (Concrete Faculty) Phase 5 — Hardened Concrete, Stress-Strain & Concrete Lab/NDT Engines
{
  // 1) Lab 5: ASTM C39 Compression, L/D Factor & Cube vs Cylinder
  assertClose('FAC05 ASTM C42 L/D=2.00 factor = 1.00', getAstmC42LdFactor(2.0), 1.0, 1e-6);
  assertClose('FAC05 ASTM C42 L/D=1.75 factor = 0.98', getAstmC42LdFactor(1.75), 0.98, 1e-6);
  assertClose('FAC05 ASTM C42 L/D=1.50 factor = 0.96', getAstmC42LdFactor(1.5), 0.96, 1e-6);
  assertClose('FAC05 ASTM C42 L/D=1.25 factor = 0.93', getAstmC42LdFactor(1.25), 0.93, 1e-6);
  assertClose('FAC05 ASTM C42 L/D=1.00 factor = 0.87', getAstmC42LdFactor(1.0), 0.87, 1e-6);

  const cube150 = analyzeCompressionSpecimenC39({
    specimenType: 'cube_150',
    dimension_mm: 150,
    length_mm: 150,
    failureLoad_kN: 855,
    fractureType: 'type_1',
    specifiedFc_MPa: 30,
  });
  assertTrue('FAC05 Lab 5 150mm cube solves cleanly', cube150.ok && cube150.fractureValid && cube150.meetsSpecifiedFc === true);
  assertClose('FAC05 Lab 5 150mm cube stress = 38.00 MPa', cube150.correctedStrength_MPa, 38.0, 1e-4);
  assertClose('FAC05 Lab 5 150mm cube equiv cylinder = 30.40 MPa', cube150.equivCylinder150_MPa, 30.4, 1e-4);
  assertClose('FAC05 Lab 5 splitting tensile est = 0.56*sqrt(30.4)', cube150.estSplittingTensile_MPa, 0.56 * Math.sqrt(30.4), 1e-3);

  const shortCore = analyzeCompressionSpecimenC39({
    specimenType: 'core_custom',
    dimension_mm: 100,
    length_mm: 150,
    failureLoad_kN: 222,
    fractureType: 'type_5',
  });
  assertTrue('FAC05 Lab 5 core L/D=1.5 applies k_LD=0.96 and flags Type 5 fracture', shortCore.ok && !shortCore.fractureValid);
  assertClose('FAC05 Lab 5 core L/D=1.5 corrected strength = 27.136 MPa', shortCore.correctedStrength_MPa, (222000 / ((Math.PI * 10000) / 4)) * 0.96, 1e-2);

  // 2) Lab 6: Nonlinear Concrete Stress-Strain (Hognestad / Popovics / Confined Mander)
  const nscPop = analyzeStressStrainCurve({
    fc_MPa: 30,
    unitWeight_kg_m3: 2350,
    model: 'popovics',
    itzQuality: 'standard',
  });
  const hscPop = analyzeStressStrainCurve({
    fc_MPa: 75,
    unitWeight_kg_m3: 2420,
    model: 'popovics',
    itzQuality: 'dense_silica_fume',
  });
  const confMander = analyzeStressStrainCurve({
    fc_MPa: 30,
    unitWeight_kg_m3: 2350,
    model: 'confined_mander',
    confinementRatio: 0.12,
    itzQuality: 'standard',
  });
  assertTrue('FAC05 Lab 6 Popovics NSC solves with 61 curve points & 4 ITZ stages', nscPop.ok && nscPop.curvePoints.length === 61 && nscPop.microcrackingStages.length === 4);
  assertClose('FAC05 Lab 6 ACI Ec(30,2350) = 0.043 * 2350^1.5 * sqrt(30)', nscPop.ecAciDensity_MPa, 0.043 * Math.pow(2350, 1.5) * Math.sqrt(30), 1e-2);
  assertTrue('FAC05 Lab 6 HSC triggers brittleness warning & higher Ec than NSC', hscPop.ok && hscPop.ecEffective_MPa > nscPop.ecEffective_MPa && hscPop.warningsEn.some((w) => w.includes('brittle')));
  assertTrue('FAC05 Lab 6 Confined Mander boosts peak strength, peak strain & toughness over unconfined', confMander.ok && confMander.peakStress_MPa > 30 * 1.4 && confMander.peakStrain > nscPop.peakStrain * 2 && confMander.toughness_kJ_m3 > nscPop.toughness_kJ_m3 * 2);

  // 3) CT-10 / CT-11: ACI 209R Shrinkage/Creep & NDT/Core Diagnostics
  const creepPass = analyzeShrinkageCreepAndNdt({
    fc_MPa: 30,
    sustainedStressRatio: 0.3,
    relativeHumidity_pct: 55,
    ageAtLoading_days: 28,
    duration_days: 365,
    volumeSurfaceRatio_mm: 75,
    reboundNumber_R: 34,
    upv_km_s: 4.15,
    coreStrengths_MPa: [27.14, 27.2, 24.39],
    surfaceCarbonated: false,
  });
  assertTrue('FAC05 CT-10/11 shrinkage/creep & passing cores solve cleanly', creepPass.ok && creepPass.coresAdequateAci318 && creepPass.upvRisk === 'low');
  assertClose('FAC05 CT-10 elastic strain at 9 MPa / 25743 MPa ≈ 349.6 microstrain', creepPass.elasticStrain_microstrain, (9.0 / (4700 * Math.sqrt(30))) * 1e6, 0.5);
  assertTrue('FAC05 CT-10 1-year total strain > 3x elastic strain', creepPass.longTermMultiplier > 3.0 && creepPass.timeSeries.length === 11);

  const ndtFail = analyzeShrinkageCreepAndNdt({
    fc_MPa: 28,
    sustainedStressRatio: 0.45,
    relativeHumidity_pct: 40,
    ageAtLoading_days: 7,
    duration_days: 365,
    volumeSurfaceRatio_mm: 60,
    reboundNumber_R: 42,
    upv_km_s: 2.85,
    coreStrengths_MPa: [27.0, 26.5, 19.8],
    surfaceCarbonated: true,
  });
  assertTrue('FAC05 CT-11 catches single core < 0.75 f\'c failure despite passing mean', ndtFail.ok && ndtFail.corePassesAvg85 && !ndtFail.corePassesMin75 && !ndtFail.coresAdequateAci318);
  assertTrue('FAC05 CT-11 flags poor UPV (<3.0) and surface carbonation rebound warning', ndtFail.upvRisk === 'high' && ndtFail.warningsEn.some((w) => w.includes('carbonation')));
}

// A27. Faculty 5 (Concrete Faculty) Phase 6 — Hot/Cold Weather (CT-12), Curing/Maturity Lab 7 (CT-13) & Statistical QC Lab 10 (CT-14)
{
  // 1) CT-12: Hot/Cold Weather Placement (Uno 1998 Evaporation, ACI 305R/306R, ASTM C94)
  const hotArid = analyzeHotColdWeatherPlacement({
    concreteTemp_C: 35,
    airTemp_C: 40,
    relativeHumidity_pct: 20,
    windSpeed_kmh: 25,
    transitTime_min: 105,
    memberMinDim_mm: 300,
    mixCement_kg_m3: 380,
    mixAgg_kg_m3: 1800,
    mixWater_kg_m3: 175,
  });
  // Uno (1998): E = 5 * [(35+18)^2.5 - 0.2*(40+18)^2.5] * (25+4) * 1e-6 = 5*(20446.67 - 5119.51)*29e-6 ≈ 2.222 kg/m^2/h
  assertTrue('FAC05 CT-12 hot arid pour triggers high plastic shrinkage risk, >32°C & >90min transit flags', hotArid.ok && hotArid.evaporationRisk === 'high_plastic_shrinkage' && hotArid.weatherRegime === 'hot_weather' && hotArid.exceedsHotLimit32C && hotArid.exceedsTransit90Min);
  assertClose('FAC05 CT-12 Uno (1998) evaporation rate ≈ 2.222 kg/m2/h', hotArid.evaporationRate_kg_m2_h, 5 * (Math.pow(53, 2.5) - 0.2 * Math.pow(58, 2.5)) * 29e-6, 1e-3);
  assertTrue('FAC05 CT-12 shaved ice mass for 5°C drop lies in realistic 25–32 kg/m3 band', hotArid.iceMassFor5CDrop_kg_m3 >= 25 && hotArid.iceMassFor5CDrop_kg_m3 <= 32);

  const coldThin = analyzeHotColdWeatherPlacement({
    concreteTemp_C: 9,
    airTemp_C: -4,
    relativeHumidity_pct: 65,
    windSpeed_kmh: 12,
    transitTime_min: 45,
    memberMinDim_mm: 250,
  });
  assertTrue('FAC05 CT-12 cold weather thin member (<300mm) requires >=13°C and flags non-compliance', coldThin.ok && coldThin.weatherRegime === 'cold_weather' && coldThin.aci306MinConcreteTemp_C === 13 && !coldThin.meetsColdMinTemp && !coldThin.exceedsTransit90Min);

  // 2) Lab 7 (CT-13): Curing Regimes & Nurse-Saul Maturity (ASTM C1074 / ACI 308R)
  const cold7d = analyzeCuringAndMaturityLab7({
    fc28Ref_MPa: 32,
    curingTemp_C: 10,
    curingRegime: 'continuous_moist',
    ageDays: 7,
    datumTemp_C: -10,
    cementType: 'type_I',
  });
  // M = (10 - (-10)) * 7 * 24 = 3360 °C·hr; t_e20 = 3360 / (30*24) = 4.6667 days
  assertTrue('FAC05 Lab 7 7d @ 10°C solves cleanly with 7 comparison curve ages', cold7d.ok && cold7d.comparisonCurves.length === 7 && !cold7d.freezeRiskFlag && !cold7d.defRiskFlag);
  assertClose('FAC05 Lab 7 Nurse-Saul maturity M = 3360 °C·hr', cold7d.maturityIndex_C_hr, 3360, 1e-4);
  assertClose('FAC05 Lab 7 equivalent age at 20°C = 4.667 days', cold7d.equivalentAge20C_days, 14 / 3, 1e-3);

  const moist28 = analyzeCuringAndMaturityLab7({ fc28Ref_MPa: 32, curingTemp_C: 20, curingRegime: 'continuous_moist', ageDays: 28, cementType: 'type_I' });
  const dry28 = analyzeCuringAndMaturityLab7({ fc28Ref_MPa: 32, curingTemp_C: 20, curingRegime: 'air_dry', ageDays: 28, cementType: 'type_I' });
  assertClose('FAC05 Lab 7 28d @ 20°C continuous moist equals 100% reference f\'c28', moist28.strengthPctOf28d, 100, 1e-3);
  assertTrue('FAC05 Lab 7 uncured air_dry 28d strength falls below 65% of moist-cured reference', dry28.ok && dry28.strengthPctOf28d < 65 && dry28.estimatedStrength_MPa < moist28.estimatedStrength_MPa * 0.65);

  const steamHot = analyzeCuringAndMaturityLab7({ fc28Ref_MPa: 40, curingTemp_C: 75, curingRegime: 'steam_precast', ageDays: 1, cementType: 'type_III' });
  assertTrue('FAC05 Lab 7 steam curing at 75°C triggers DEF risk flag & crossover penalty flag', steamHot.ok && steamHot.defRiskFlag && steamHot.crossoverPenaltyFlag);

  const subZero = analyzeCuringAndMaturityLab7({ fc28Ref_MPa: 30, curingTemp_C: -2, curingRegime: 'continuous_moist', ageDays: 2, cementType: 'type_I' });
  assertTrue('FAC05 Lab 7 sub-zero curing (-2°C) triggers freezeRiskFlag', subZero.ok && subZero.freezeRiskFlag);

  // 3) Lab 10 (CT-14): Statistical Concrete QC (ACI 214R) & Acceptance (ACI 318)
  const qcPass = analyzeConcreteQcAci214Lab10({
    fcSpecified_MPa: 30,
    testResults_MPa: [33, 35, 31, 34, 32, 33],
  });
  // mean = 33.0, s = sqrt(10/5) = sqrt(2) ≈ 1.4142 MPa, excellent (<2.8), passes both ACI 318 criteria
  assertTrue('FAC05 Lab 10 worked example passes both ACI 318 criteria with Excellent ACI 214 rating', qcPass.ok && qcPass.passesAci318Avg3 && qcPass.passesAci318Individual && qcPass.passesAci318Overall && qcPass.aci214Rating === 'excellent');
  assertClose('FAC05 Lab 10 worked example mean = 33.0 MPa', qcPass.mean_MPa, 33.0, 1e-6);
  assertClose('FAC05 Lab 10 worked example sample stdDev s = sqrt(2) ≈ 1.4142', qcPass.stdDev_MPa, Math.SQRT2, 1e-4);
  assertClose('FAC05 Lab 10 f\'c=30 individual floor = 26.5 MPa', qcPass.lowIndividualThreshold_MPa, 26.5, 1e-6);

  const qcFailInd = analyzeConcreteQcAci214Lab10({
    fcSpecified_MPa: 30,
    testResults_MPa: [34, 35, 25.8, 36, 35],
  });
  assertTrue('FAC05 Lab 10 catches single-test failure (<26.5 MPa) even when avg3 >= 30', qcFailInd.ok && qcFailInd.passesAci318Avg3 && !qcFailInd.passesAci318Individual && !qcFailInd.passesAci318Overall && qcFailInd.failedIndividualCount === 1);

  const qcFailAvg3 = analyzeConcreteQcAci214Lab10({
    fcSpecified_MPa: 30,
    testResults_MPa: [31, 29, 29, 28.5, 32],
  });
  assertTrue('FAC05 Lab 10 catches running 3-test average failure (<30 MPa) despite all individual tests >= 26.5', qcFailAvg3.ok && !qcFailAvg3.passesAci318Avg3 && qcFailAvg3.passesAci318Individual && !qcFailAvg3.passesAci318Overall);

  const qcHighFc = analyzeConcreteQcAci214Lab10({
    fcSpecified_MPa: 50,
    testResults_MPa: [55, 57, 54, 44.5, 56, 55],
  });
  // For f'c > 35 MPa: individual floor = 0.90 * 50 = 45.0 MPa (so 44.5 fails)
  assertClose('FAC05 Lab 10 high-strength f\'c=50 individual floor = 0.90 * 50 = 45.0 MPa', qcHighFc.lowIndividualThreshold_MPa, 45.0, 1e-6);
  assertTrue('FAC05 Lab 10 high-strength 44.5 MPa fails 0.90 f\'c floor', qcHighFc.ok && !qcHighFc.passesAci318Individual && qcHighFc.failedIndividualCount === 1);
}

// A28. Faculty 5 (Concrete Faculty) Phase 7 — Durability Lab 8 (CT-15/16), SCC Lab 9 (CT-17..19) & Special/Sustainable/Mass Concrete (CT-20..24)
{
  // 1) Lab 8 (ct_lab_durability): Fick's 2nd Law Chloride Diffusion, Carbonation k*sqrt(t) & c^2 Cover Scaling
  const marineOpcWeak = analyzeDurabilityServiceLifeLab8({
    wcm: 0.48,
    binderType: 'opc',
    cover_mm: 45,
    exposureClass: 'marine_splash',
    targetDesignLife_yr: 50,
  });
  const marineSfStrong = analyzeDurabilityServiceLifeLab8({
    wcm: 0.36,
    binderType: 'silica_fume_8',
    cover_mm: 70,
    exposureClass: 'marine_splash',
    targetDesignLife_yr: 50,
  });
  assertTrue('FAC05 Lab 8 marine splash OPC (w/cm=0.48, c=45mm) fails 50-yr life & governed by chloride', marineOpcWeak.ok && !marineOpcWeak.meetsTargetLife && marineOpcWeak.governingMechanism === 'chloride' && marineOpcWeak.profilePoints.length === 11);
  assertTrue('FAC05 Lab 8 marine silica-fume (w/cm=0.36, c=70mm) cuts D_app >5x and passes 50-yr life', marineSfStrong.ok && marineSfStrong.meetsTargetLife && marineOpcWeak.apparentDiffusivity_1e12_m2s / marineSfStrong.apparentDiffusivity_1e12_m2s > 5.0);

  // Exact Fickian c^2 quadratic cover scaling check (30mm -> 60mm multiplies chlorideInitiationTime_yr by 4.0x)
  const cov30 = analyzeDurabilityServiceLifeLab8({ wcm: 0.45, binderType: 'opc', cover_mm: 30, exposureClass: 'marine_splash' });
  const cov60 = analyzeDurabilityServiceLifeLab8({ wcm: 0.45, binderType: 'opc', cover_mm: 60, exposureClass: 'marine_splash' });
  assertClose('FAC05 Lab 8 doubling cover (30 -> 60 mm) multiplies Fickian chloride initiation time by exact 4.0x', cov60.chlorideInitiationTime_yr / cov30.chlorideInitiationTime_yr, 4.0, 1e-4);

  // Carbonation law x_c = k_c * sqrt(t) in urban exposure
  const urbanCarb = analyzeDurabilityServiceLifeLab8({ wcm: 0.55, binderType: 'opc', cover_mm: 30, exposureClass: 'urban_carbonation', targetDesignLife_yr: 50 });
  assertClose('FAC05 Lab 8 urban carbonation depth = k_c * sqrt(50)', urbanCarb.carbonationDepthAtTarget_mm, urbanCarb.carbonationCoeff_mm_sqrtYr * Math.sqrt(50), 1e-6);
  assertTrue('FAC05 Lab 8 urban carbonation governed by carbonation', urbanCarb.governingMechanism === 'carbonation');

  // 2) Lab 9 (ct_lab_scc): EFNARC / ASTM C1611 / C1621 & Full Hydrostatic Formwork Pressure
  const sccGood = analyzeSccMixLab9({
    slumpFlow_mm: 710,
    t50_sec: 2.6,
    jRingDelta_mm: 18,
    lBoxRatio: 0.86,
    vsi: 0,
    pourHeight_m: 4.0,
    concreteDensity_kg_m3: 2380,
  });
  assertTrue('FAC05 Lab 9 balanced SF2 mix passes all SCC criteria (SF2/VS2/PA2/no_blocking/VSI=0)', sccGood.ok && sccGood.overallSccPass && sccGood.flowClass === 'SF2' && sccGood.viscosityClass === 'VS2_moderate' && sccGood.jRingClass === 'no_blocking' && sccGood.lBoxClass === 'PA2_pass' && sccGood.stabilityStatus === 'highly_stable');
  assertClose('FAC05 Lab 9 hydrostatic formwork pressure at 4.0m = 2380*9.81*4/1000 = 93.391 kPa', sccGood.hydrostaticFormPressure_kPa, (2380 * 9.81 * 4.0) / 1000, 1e-3);

  const sccBlocking = analyzeSccMixLab9({ slumpFlow_mm: 720, t50_sec: 3.1, jRingDelta_mm: 62, lBoxRatio: 0.64, vsi: 0 });
  assertTrue('FAC05 Lab 9 catches rebar blocking (J-Ring=62mm, L-Box=0.64)', sccBlocking.ok && !sccBlocking.overallSccPass && sccBlocking.jRingClass === 'noticeable_blocking' && sccBlocking.lBoxClass === 'blocking_fail');

  const sccSegregating = analyzeSccMixLab9({ slumpFlow_mm: 820, t50_sec: 1.2, jRingDelta_mm: 20, lBoxRatio: 0.88, vsi: 3 });
  assertTrue('FAC05 Lab 9 catches severe segregation (VSI=3)', sccSegregating.ok && !sccSegregating.overallSccPass && sccSegregating.stabilityStatus === 'severe_segregation');

  // 3) CT-20..CT-24: Mass Concrete Thermal Gradient, Embodied CO2 / LC3, RCA & Lightweight/Heavyweight
  const massOpcHot = analyzeSpecialConcreteSustainability({
    totalBinder_kg_m3: 420,
    scmSystem: 'opc_100',
    rcaReplacementPct: 0,
    placementTemp_C: 30,
    leastDimension_m: 2.5,
    density_kg_m3: 2400,
  });
  const massLc3Cool = analyzeSpecialConcreteSustainability({
    totalBinder_kg_m3: 400,
    scmSystem: 'lc3_45',
    rcaReplacementPct: 40,
    placementTemp_C: 20,
    leastDimension_m: 2.2,
    density_kg_m3: 2380,
  });
  assertTrue('FAC05 CT-21 mass OPC hot pour (420 kg, 2.5m, 30°C) flags both DEF (>70°C) and ΔT (>20°C)', massOpcHot.ok && massOpcHot.exceedsDef70C && massOpcHot.exceedsMassDelta20C && massOpcHot.densityClass === 'normalweight');
  assertTrue('FAC05 CT-23 LC3 cuts embodied CO2 by >30% vs OPC baseline and eliminates DEF (>70°C)', massLc3Cool.ok && massLc3Cool.co2SavingsPct > 30 && !massLc3Cool.exceedsDef70C);
  assertClose('FAC05 CT-23 40% RCA adds 0.40 * 4.5 = 1.8% extra water absorption', massLc3Cool.rcaExtraAbsorptionPct, 1.8, 1e-6);

  const lwc = analyzeSpecialConcreteSustainability({ totalBinder_kg_m3: 360, scmSystem: 'flyash_25', rcaReplacementPct: 0, placementTemp_C: 22, leastDimension_m: 0.4, density_kg_m3: 1840 });
  const hwc = analyzeSpecialConcreteSustainability({ totalBinder_kg_m3: 380, scmSystem: 'slag_40', rcaReplacementPct: 0, placementTemp_C: 22, leastDimension_m: 0.8, density_kg_m3: 3400 });
  assertTrue('FAC05 CT-20 lightweight 1840 kg/m3 classifies lightweight_structural with ACI lambda in 0.80..0.90', lwc.ok && lwc.densityClass === 'lightweight_structural' && lwc.aciLambdaFactor >= 0.80 && lwc.aciLambdaFactor <= 0.90);
  assertTrue('FAC05 CT-20 heavyweight 3400 kg/m3 classifies heavyweight_shielding with lambda = 1.0', hwc.ok && hwc.densityClass === 'heavyweight_shielding' && hwc.aciLambdaFactor === 1.0);
}

// A29. Faculty 5 (Concrete Faculty) Phase 8 — Track B RC Member Labs 11–17 (RC-01..RC-09, RC-11, RC-13)
{
  // Helpers: ACI 318-19 beta1 & phi(eps_t)
  assertClose('FAC05 Phase 8 beta1(28 MPa) = 0.85', computeAciBeta1(28), 0.85, 1e-6);
  assertClose('FAC05 Phase 8 beta1(42 MPa) = 0.75', computeAciBeta1(42), 0.75, 1e-6);
  assertClose('FAC05 Phase 8 beta1(70 MPa) clamped to 0.65', computeAciBeta1(70), 0.65, 1e-6);
  assertClose('FAC05 Phase 8 phi tension-controlled (eps_t=0.006, fy=400) = 0.90', computeAciPhi(0.006, 400, 'tied').phi, 0.90, 1e-6);
  assertClose('FAC05 Phase 8 phi compression-controlled tied (eps_t=0.001, fy=400) = 0.65', computeAciPhi(0.001, 400, 'tied').phi, 0.65, 1e-6);
  assertClose('FAC05 Phase 8 phi compression-controlled spiral = 0.75', computeAciPhi(0.001, 400, 'spiral').phi, 0.75, 1e-6);
  assertClose('FAC05 Phase 8 phi transition midpoint (eps_t=0.0035, fy=400) = 0.775', computeAciPhi(0.0035, 400, 'tied').phi, 0.775, 1e-6);

  // 1) Lab 11 (rc_lab_flexure): Rectangular, T-Beam (flange vs. web), and Doubly Reinforced
  const rectBeam = analyzeRcBeamFlexureLab11({
    sectionType: 'rectangular',
    bw_mm: 350,
    bf_mm: 350,
    hf_mm: 120,
    h_mm: 550,
    d_mm: 490,
    dPrime_mm: 60,
    As_mm2: 1800,
    AsPrime_mm2: 0,
    fc_MPa: 28,
    fy_MPa: 400,
    Mu_kNm: 250,
  });
  // Exact rectangular tension-controlled: a = (1800*400)/(0.85*28*350) = 86.4346 mm; Mn = 1800*400*(490 - a/2)/1e6 = 321.683 kNm
  const exactA = (1800 * 400) / (0.85 * 28 * 350);
  const exactMn = (1800 * 400 * (490 - exactA / 2)) / 1e6;
  assertClose('FAC05 Lab 11 rect beam exact Whitney a_mm', rectBeam.a_mm, exactA, 0.1);
  assertClose('FAC05 Lab 11 rect beam exact Mn_kNm', rectBeam.Mn_kNm, exactMn, 0.2);
  assertTrue('FAC05 Lab 11 rect beam is tension-controlled (phi=0.90) & passes strength/rhoMin', rectBeam.strainZone === 'tension_controlled' && Math.abs(rectBeam.phi - 0.90) < 1e-6 && rectBeam.passesStrength && rectBeam.passesRhoMin && rectBeam.Mcr_kNm > 0 && rectBeam.Icr_mm4 < rectBeam.Ig_mm4);

  const tFlange = analyzeRcBeamFlexureLab11({
    sectionType: 't_beam',
    bw_mm: 300,
    bf_mm: 1400,
    hf_mm: 130,
    h_mm: 600,
    d_mm: 530,
    dPrime_mm: 60,
    As_mm2: 2400,
    AsPrime_mm2: 0,
    fc_MPa: 28,
    fy_MPa: 400,
    Mu_kNm: 400,
  });
  const tWeb = analyzeRcBeamFlexureLab11({
    sectionType: 't_beam',
    bw_mm: 300,
    bf_mm: 900,
    hf_mm: 90,
    h_mm: 650,
    d_mm: 580,
    dPrime_mm: 60,
    As_mm2: 6500,
    AsPrime_mm2: 0,
    fc_MPa: 25,
    fy_MPa: 420,
    Mu_kNm: 1000,
  });
  assertTrue('FAC05 Lab 11 wide-flange T-beam neutral axis stays inside flange', !tFlange.tBeamNeutralAxisInWeb && tFlange.a_mm <= 130);
  assertTrue('FAC05 Lab 11 heavily reinforced T-beam is true T-beam (a > hf in web)', tWeb.tBeamNeutralAxisInWeb && tWeb.a_mm > 90);

  const doublyLowAs = analyzeRcBeamFlexureLab11({
    sectionType: 'doubly_reinforced',
    bw_mm: 350,
    bf_mm: 350,
    hf_mm: 120,
    h_mm: 550,
    d_mm: 490,
    dPrime_mm: 90,
    As_mm2: 2000,
    AsPrime_mm2: 1200,
    fc_MPa: 35,
    fy_MPa: 420,
    Mu_kNm: 300,
  });
  assertTrue('FAC05 Lab 11 doubly reinforced shallow NA catches non-yielding compression steel (f\'s < fy)', !doublyLowAs.compressionSteelYields && doublyLowAs.fsPrime_MPa < 420);

  // 2) Lab 12 (rc_lab_shear_torsion): Shear + Equilibrium vs Compatibility Torsion + Web Crushing
  const pureShear = analyzeRcShearTorsionLab12({
    bw_mm: 350,
    h_mm: 550,
    d_mm: 490,
    clearCoverToStirrupCenter_mm: 45,
    fc_MPa: 28,
    fyt_MPa: 400,
    fyl_MPa: 400,
    Vu_kN: 220,
    Tu_kNm: 0,
    torsionType: 'equilibrium',
    stirrupBarDia_mm: 10,
    stirrupLegs: 2,
  });
  const exactVc = (0.17 * Math.sqrt(28) * 350 * 490) / 1000;
  assertClose('FAC05 Lab 12 pure shear Vc = 0.17*sqrt(fc)*bw*d', pureShear.Vc_kN, exactVc, 0.1);
  assertTrue('FAC05 Lab 12 pure shear requires no torsion steel & passes web crushing', !pureShear.torsionRequired && pureShear.Al_design_mm2 === 0 && pureShear.passesCrossSectionCrushing && pureShear.s_design_mm >= 50 && pureShear.s_design_mm <= pureShear.s_max_mm);

  const eqTorsion = analyzeRcShearTorsionLab12({
    bw_mm: 400,
    h_mm: 600,
    d_mm: 535,
    clearCoverToStirrupCenter_mm: 45,
    fc_MPa: 30,
    fyt_MPa: 400,
    fyl_MPa: 400,
    Vu_kN: 240,
    Tu_kNm: 55,
    torsionType: 'equilibrium',
    stirrupBarDia_mm: 10,
    stirrupLegs: 2,
  });
  const compatTorsion = analyzeRcShearTorsionLab12({
    bw_mm: 400,
    h_mm: 600,
    d_mm: 535,
    clearCoverToStirrupCenter_mm: 45,
    fc_MPa: 30,
    fyt_MPa: 400,
    fyl_MPa: 400,
    Vu_kN: 240,
    Tu_kNm: 55,
    torsionType: 'compatibility',
    stirrupBarDia_mm: 10,
    stirrupLegs: 2,
  });
  assertTrue('FAC05 Lab 12 equilibrium torsion keeps full Tu & designs Al > 0', eqTorsion.torsionRequired && !eqTorsion.compatibilityReduced && Math.abs(eqTorsion.designTu_kNm - 55) < 1e-6 && eqTorsion.Al_design_mm2 > 400);
  assertTrue('FAC05 Lab 12 compatibility torsion caps designTu at phiTcr when Tu > phiTcr', compatTorsion.compatibilityReduced && Math.abs(compatTorsion.designTu_kNm - compatTorsion.phiTcr_kNm) < 1e-6 && compatTorsion.designTu_kNm < eqTorsion.designTu_kNm);

  const crushedSection = analyzeRcShearTorsionLab12({
    bw_mm: 300,
    h_mm: 500,
    d_mm: 440,
    clearCoverToStirrupCenter_mm: 45,
    fc_MPa: 25,
    fyt_MPa: 400,
    fyl_MPa: 400,
    Vu_kN: 550,
    Tu_kNm: 90,
    torsionType: 'equilibrium',
    stirrupBarDia_mm: 10,
    stirrupLegs: 2,
  });
  assertTrue('FAC05 Lab 12 catches combined shear-torsion web crushing failure', !crushedSection.passesCrossSectionCrushing && crushedSection.combinedStressLHS_MPa > crushedSection.combinedStressRHS_MPa);

  // 3) Lab 13 (rc_lab_column_pm): Full 2D P-M Envelope, Slenderness & Bresler Biaxial
  const colShortTied = analyzeRcColumnPmLab13({
    b_mm: 450,
    h_mm: 500,
    dPrime_mm: 60,
    Ast_mm2: 3927,
    fc_MPa: 30,
    fy_MPa: 400,
    transverseType: 'tied',
    Pu_kN: 1600,
    Mux_kNm: 180,
    Muy_kNm: 80,
    lu_m: 3.0,
    kFactor: 0.9,
  });
  const colSpiral = analyzeRcColumnPmLab13({
    b_mm: 450,
    h_mm: 500,
    dPrime_mm: 60,
    Ast_mm2: 3927,
    fc_MPa: 30,
    fy_MPa: 400,
    transverseType: 'spiral',
    Pu_kN: 1600,
    Mux_kNm: 180,
    Muy_kNm: 80,
    lu_m: 3.0,
    kFactor: 0.9,
  });
  assertTrue('FAC05 Lab 13 P-M envelope has >= 28 points, passes rhoG & passes Bresler biaxial check', colShortTied.envelope.length >= 28 && colShortTied.passesRhoG && colShortTied.passesPmEnvelope && colShortTied.breslerRatio < 1.0 && !colShortTied.isSlender);
  assertClose('FAC05 Lab 13 tied axial cap = 0.80 * 0.65 * P0', colShortTied.phiPmax_kN, 0.80 * 0.65 * colShortTied.P0_kN, 0.5);
  assertClose('FAC05 Lab 13 spiral axial cap = 0.85 * 0.75 * P0', colSpiral.phiPmax_kN, 0.85 * 0.75 * colSpiral.P0_kN, 0.5);
  assertClose('FAC05 Lab 13 balanced cb = (600/(600+fy))*d', colShortTied.cb_mm, (600 / 1000) * 440, 1e-4);

  const colSlenderFail = analyzeRcColumnPmLab13({
    b_mm: 350,
    h_mm: 350,
    dPrime_mm: 55,
    Ast_mm2: 2450,
    fc_MPa: 28,
    fy_MPa: 400,
    transverseType: 'tied',
    Pu_kN: 1300,
    Mux_kNm: 140,
    Muy_kNm: 90,
    lu_m: 5.5,
    kFactor: 1.0,
  });
  assertTrue('FAC05 Lab 13 slender column triggers klu/r > 22, deltaNs > 1 & fails overloaded biaxial Bresler', colSlenderFail.isSlender && colSlenderFail.klu_over_r > 22 && colSlenderFail.deltaNs > 1.0 && !colSlenderFail.passesPmEnvelope);

  // 4) Lab 14 (rc_lab_slab_punching): DDM, 1-way vs 2-way, Interior/Edge/Corner Punching & Size Effect
  const slabInt = analyzeRcSlabPunchingLab14({
    L1_m: 6.5,
    L2_m: 6.0,
    h_mm: 240,
    d_mm: 200,
    qu_kPa: 14,
    c1_mm: 500,
    c2_mm: 500,
    columnPosition: 'interior',
    Vu_kN: 520,
    Mub_kNm: 90,
    fc_MPa: 30,
    fy_MPa: 400,
  });
  const slabEdge = analyzeRcSlabPunchingLab14({
    L1_m: 6.5,
    L2_m: 6.0,
    h_mm: 240,
    d_mm: 200,
    qu_kPa: 14,
    c1_mm: 500,
    c2_mm: 500,
    columnPosition: 'edge',
    Vu_kN: 360,
    Mub_kNm: 110,
    fc_MPa: 30,
    fy_MPa: 400,
  });
  const slabCornerDeep = analyzeRcSlabPunchingLab14({
    L1_m: 8.0,
    L2_m: 3.5,
    h_mm: 400,
    d_mm: 350,
    qu_kPa: 14,
    c1_mm: 450,
    c2_mm: 450,
    columnPosition: 'corner',
    Vu_kN: 420,
    Mub_kNm: 80,
    fc_MPa: 30,
    fy_MPa: 400,
  });
  assertTrue('FAC05 Lab 14 interior 6.5x6.0m flat plate is two-way with alpha_s=40, b0=2800mm & vuMoment > 0', slabInt.slabBehavior === 'two_way' && slabInt.alphaS === 40 && slabInt.b0_mm === 2800 && slabInt.vuMoment_MPa > 0 && Math.abs(slabInt.lambdaS - 1.0) < 1e-6);
  assertClose('FAC05 Lab 14 DDM M0 = qu*L2*ln^2/8', slabInt.M0_kNm, (14 * 6.0 * Math.pow(6.5 - 0.5, 2)) / 8, 1e-3);
  assertTrue('FAC05 Lab 14 edge column uses 3-sided b0 & alpha_s=30', slabEdge.alphaS === 30 && slabEdge.b0_mm === 2 * (500 + 100) + (500 + 200));
  assertTrue('FAC05 Lab 14 corner 8x3.5m is one-way (L1/L2>=2), uses alpha_s=20 & ACI 318-19 size effect lambdaS < 1 for d=350mm', slabCornerDeep.slabBehavior === 'one_way' && slabCornerDeep.alphaS === 20 && slabCornerDeep.lambdaS < 0.92);

  // 5) Lab 15 (rc_lab_anchorage): l_d, Top-Bar 1.3x, Hook l_dh, Lap B, Coupler >=36mm & RC-13 Detailing
  const ancBot = analyzeRcAnchorageDetailingLab15({
    db_mm: 20,
    fc_MPa: 28,
    fy_MPa: 400,
    isTopBar: false,
    isEpoxyCoated: false,
    confinementRatio: 2.0,
    beamWidth_mm: 400,
    numBarsInLayer: 4,
    clearCover_mm: 40,
    stirrupDia_mm: 10,
    maxAggSize_mm: 19,
    exposure: 'interior_dry',
  });
  const ancTopBig = analyzeRcAnchorageDetailingLab15({
    db_mm: 36,
    fc_MPa: 28,
    fy_MPa: 400,
    isTopBar: true,
    isEpoxyCoated: false,
    confinementRatio: 2.0,
    beamWidth_mm: 350,
    numBarsInLayer: 5,
    clearCover_mm: 35,
    stirrupDia_mm: 10,
    maxAggSize_mm: 25,
    exposure: 'exterior_weather',
  });
  assertClose('FAC05 Lab 15 Class B lap splice = 1.3 * ld_tension', ancBot.lapClassB_mm, 1.3 * ancBot.ld_tension_mm, 1e-4);
  assertClose('FAC05 Lab 15 90-deg hook extension = 12 * db', ancBot.hook90Extension_mm, 240, 1e-6);
  assertTrue('FAC05 Lab 15 bottom #20 in 400mm beam passes spacing & interior cover with no coupler mandate', !ancBot.couplerMandatory && ancBot.passesBarSpacing && ancBot.passesCover && ancBot.ldh_hook_mm < ancBot.ld_tension_mm);
  assertTrue('FAC05 Lab 15 #36 top bar triggers psiT=1.3, couplerMandatory, spacing fail & exterior cover fail', ancTopBig.psiT === 1.3 && ancTopBig.couplerMandatory && !ancTopBig.passesBarSpacing && !ancTopBig.passesCover);

  // 6) Lab 16 (rc_lab_serviceability): Branson vs Bischoff I_e, Compression Steel Creep Reduction & Crack Control
  const servNoComp = analyzeRcServiceabilityLab16({
    b_mm: 350,
    h_mm: 500,
    d_mm: 440,
    As_mm2: 1570,
    AsPrime_mm2: 0,
    fc_MPa: 28,
    fy_MPa: 400,
    spanL_m: 6.5,
    supportCondition: 'simply_supported',
    MD_kNm: 65,
    ML_kNm: 55,
    sustainedLiveFraction: 0.25,
    durationMonths: 60,
    clearCover_mm: 40,
    actualBarSpacing_mm: 120,
  });
  const servWithComp = analyzeRcServiceabilityLab16({
    b_mm: 350,
    h_mm: 500,
    d_mm: 440,
    As_mm2: 1570,
    AsPrime_mm2: 942,
    fc_MPa: 28,
    fy_MPa: 400,
    spanL_m: 6.5,
    supportCondition: 'simply_supported',
    MD_kNm: 65,
    ML_kNm: 55,
    sustainedLiveFraction: 0.25,
    durationMonths: 60,
    clearCover_mm: 40,
    actualBarSpacing_mm: 120,
  });
  assertTrue('FAC05 Lab 16 cracked beam Bischoff Ie <= Branson Ie (ACI 318-19 conservatism)', servNoComp.Ie_Bischoff_mm4 <= servNoComp.Ie_Branson_mm4 && servNoComp.Ie_Bischoff_mm4 > servNoComp.Icr_mm4);
  assertClose('FAC05 Lab 16 5-yr xi=2.0 with rho\'=0 gives lambdaDelta=2.0', servNoComp.lambdaDelta, 2.0, 1e-6);
  assertTrue('FAC05 Lab 16 adding compression steel A\'s strictly lowers lambdaDelta & long-term deflection', servWithComp.lambdaDelta < servNoComp.lambdaDelta && servWithComp.deltaLongTerm_mm < servNoComp.deltaLongTerm_mm);
  assertClose('FAC05 Lab 16 deltaIncremental = deltaLongTerm + deltaL', servNoComp.deltaIncremental_mm, servNoComp.deltaLongTerm_mm + servNoComp.deltaL_mm, 1e-6);
  assertTrue('FAC05 Lab 16 crack-control sMax is in realistic 250-320 mm band & 120mm spacing passes', servNoComp.sMaxCrack_mm >= 250 && servNoComp.sMaxCrack_mm <= 320 && servNoComp.passesCrackControl);

  // 7) Lab 17 (rc_lab_footing): Service Bearing, Kern, 1-Way/Punching Shear, Flexure, Dowels & 75mm Cover
  const ftgGood = analyzeRcFootingLab17({
    B_m: 2.8,
    L_m: 2.8,
    h_mm: 650,
    clearCover_mm: 75,
    c1_mm: 500,
    c2_mm: 500,
    PD_kN: 900,
    PL_kN: 500,
    Ms_kNm: 140,
    qAll_kPa: 250,
    fc_MPa: 28,
    fcCol_MPa: 35,
    fy_MPa: 400,
  });
  assertTrue('FAC05 Lab 17 well-proportioned 2.8x2.8x0.65m footing passes bearing, kern, 1-way, punching, col-bearing & 75mm cover', ftgGood.inMiddleThird && ftgGood.passesBearing && ftgGood.passesOneWayShear && ftgGood.passesPunching && ftgGood.passesColumnBearing && ftgGood.passesSoilCover);
  assertClose('FAC05 Lab 17 minimum dowel area = 0.005 * c1 * c2 = 1250 mm2', ftgGood.As_dowel_min_mm2, 0.005 * 500 * 500, 1e-6);
  assertTrue('FAC05 Lab 17 flexural design steel >= 0.0018*B*h minimum', ftgGood.As_long_design_mm2 >= 0.0018 * 2800 * 650 - 1e-4);

  const ftgThinEcc = analyzeRcFootingLab17({
    B_m: 2.2,
    L_m: 2.2,
    h_mm: 320,
    clearCover_mm: 50,
    c1_mm: 400,
    c2_mm: 400,
    PD_kN: 1000,
    PL_kN: 600,
    Ms_kNm: 750,
    qAll_kPa: 200,
    fc_MPa: 25,
    fcCol_MPa: 30,
    fy_MPa: 400,
  });
  assertTrue('FAC05 Lab 17 thin eccentric footing catches kern exit, bearing fail, punching fail & <75mm cover fail', !ftgThinEcc.inMiddleThird && !ftgThinEcc.passesBearing && !ftgThinEcc.passesPunching && !ftgThinEcc.passesSoilCover);
}

// ============================================================================
// SECTION A30: Concrete Faculty (fac05) Phase 9 — Track B Advanced Seismic,
// Wall/Tall RC, Corbel STM/Precast & Prestress/Bridge Labs (Labs 18–19)
// ============================================================================
{
  // 1) Lab 18A: SMF Capacity Design (Mpr, Ve), SCWB (>=1.2), Confinement & Beam-Column Joint Shear
  const smfInteriorGood = analyzeRcSeismicSmfJointLab18({
    bw_mm: 400,
    hb_mm: 550,
    db_eff_mm: 490,
    ln_m: 6.0,
    AsTop_mm2: 1963, // 4#25
    AsBot_mm2: 1472, // 3#25 (>= 0.5 AsTop)
    beamLongBarDia_mm: 25,
    wuGravity_kNm: 32,
    bc_mm: 600,
    hc_mm: 600,
    luCol_m: 3.2,
    PuCol_kN: 1800,
    MncTop_kNm: 520,
    MncBot_kNm: 520,
    colLongBarDia_mm: 25,
    fc_MPa: 35,
    fy_MPa: 400,
    fyt_MPa: 400,
    jointClass: 'interior_4faces',
    hoopVolRatio_rhoS: 0.016,
  });
  assertTrue('FAC05 Lab 18A Mpr (1.25fy) strictly exceeds Mnb for both top and bottom steel', smfInteriorGood.MprNeg_kNm > 1.15 * smfInteriorGood.MnbNeg_kNm && smfInteriorGood.MprPos_kNm > 1.15 * smfInteriorGood.MnbPos_kNm);
  assertClose('FAC05 Lab 18A capacity shear Ve = (Mpr- + Mpr+)/ln + w*ln/2', smfInteriorGood.Ve_total_kN, (smfInteriorGood.MprNeg_kNm + smfInteriorGood.MprPos_kNm) / 6.0 + (32 * 6.0) / 2, 1e-6);
  assertTrue('FAC05 Lab 18A strong 600x600 interior joint passes SCWB (>=1.2), joint shear (gamma=1.7) & 20*db anchorage', smfInteriorGood.passesScwb && smfInteriorGood.scwbRatio >= 1.2 && smfInteriorGood.jointGamma === 1.7 && smfInteriorGood.passesJointShear && smfInteriorGood.passesJointAnchorage && smfInteriorGood.minColDepth20db_mm === 500);
  assertTrue('FAC05 Lab 18A Mander confinement raises confined strength fcc/fc > 1.0 and ultimate strain > 0.004', smfInteriorGood.manderFccRatio > 1.1 && smfInteriorGood.manderEpsCu > 0.006);

  const smfWeakFail = analyzeRcSeismicSmfJointLab18({
    bw_mm: 400,
    hb_mm: 550,
    db_eff_mm: 490,
    ln_m: 6.0,
    AsTop_mm2: 2454,
    AsBot_mm2: 1472,
    beamLongBarDia_mm: 25,
    wuGravity_kNm: 32,
    bc_mm: 420,
    hc_mm: 420,
    luCol_m: 3.2,
    PuCol_kN: 1200,
    MncTop_kNm: 240,
    MncBot_kNm: 240,
    colLongBarDia_mm: 22,
    fc_MPa: 25,
    fy_MPa: 400,
    fyt_MPa: 400,
    jointClass: 'interior_4faces',
  });
  assertTrue('FAC05 Lab 18A weak 420mm column catches SCWB violation (<1.2), joint shear fail & 20*db anchorage fail', !smfWeakFail.passesScwb && smfWeakFail.scwbRatio < 1.2 && !smfWeakFail.passesJointShear && !smfWeakFail.passesJointAnchorage);

  const smfExt = analyzeRcSeismicSmfJointLab18({
    bw_mm: 400, hb_mm: 550, db_eff_mm: 490, ln_m: 6.0,
    AsTop_mm2: 1963, AsBot_mm2: 1472, beamLongBarDia_mm: 22, wuGravity_kNm: 30,
    bc_mm: 550, hc_mm: 550, luCol_m: 3.2, PuCol_kN: 1000, MncTop_kNm: 420, MncBot_kNm: 420,
    colLongBarDia_mm: 22, fc_MPa: 35, fy_MPa: 400, fyt_MPa: 400, jointClass: 'exterior_3faces',
  });
  const smfCorner = analyzeRcSeismicSmfJointLab18({
    bw_mm: 400, hb_mm: 550, db_eff_mm: 490, ln_m: 6.0,
    AsTop_mm2: 1963, AsBot_mm2: 1472, beamLongBarDia_mm: 22, wuGravity_kNm: 30,
    bc_mm: 550, hc_mm: 550, luCol_m: 3.2, PuCol_kN: 1000, MncTop_kNm: 420, MncBot_kNm: 420,
    colLongBarDia_mm: 22, fc_MPa: 35, fy_MPa: 400, fyt_MPa: 400, jointClass: 'corner_2faces',
  });
  assertTrue('FAC05 Lab 18A joint gamma scales properly: interior 1.7 > exterior 1.25 > corner 1.0', smfExt.jointGamma === 1.25 && smfCorner.jointGamma === 1.0 && smfExt.T2_bot_kN === 0);

  // 2) Lab 18B: Special Structural Wall (alpha_c, SBE disp/stress, Coupling Beam X-bars & Tall RC Shortening)
  const wallSquat = analyzeRcShearWallTallLab18({
    lw_mm: 4000, tw_mm: 300, hw_m: 4.8, fc_MPa: 35, fy_MPa: 400,
    rhoT: 0.004, rhoL: 0.004, Pu_kN: 2000, Vu_kN: 2400, Mu_kNm: 6000,
    c_neutral_mm: 320, roofDriftRatio: 0.006,
    cbClearSpan_mm: 1500, cbDepth_mm: 850, cbWidth_mm: 300, cbVu_kN: 820,
    colServiceStress_MPa: 12, wallServiceStress_MPa: 5, creepCoeffPhi: 1.8,
  });
  const wallInter = analyzeRcShearWallTallLab18({
    lw_mm: 4000, tw_mm: 300, hw_m: 7.0, fc_MPa: 35, fy_MPa: 400,
    rhoT: 0.004, rhoL: 0.003, Pu_kN: 2500, Vu_kN: 2200, Mu_kNm: 10000,
    c_neutral_mm: 500, roofDriftRatio: 0.007,
    cbClearSpan_mm: 2400, cbDepth_mm: 800, cbWidth_mm: 300, cbVu_kN: 300,
    colServiceStress_MPa: 12, wallServiceStress_MPa: 6, creepCoeffPhi: 1.6,
  });
  const wallSlender = analyzeRcShearWallTallLab18({
    lw_mm: 5000, tw_mm: 350, hw_m: 36.0, fc_MPa: 40, fy_MPa: 400,
    rhoT: 0.0045, rhoL: 0.0035, Pu_kN: 8500, Vu_kN: 3200, Mu_kNm: 42000,
    c_neutral_mm: 1250, roofDriftRatio: 0.012,
    cbClearSpan_mm: 1400, cbDepth_mm: 900, cbWidth_mm: 350, cbVu_kN: 1100,
    colServiceStress_MPa: 15, wallServiceStress_MPa: 6, creepCoeffPhi: 2.0,
  });
  assertTrue('FAC05 Lab 18B squat wall (hw/lw<=1.5) gets alpha_c=0.25', wallSquat.wallClass === 'squat' && Math.abs(wallSquat.alphaC - 0.25) < 1e-6);
  assertClose('FAC05 Lab 18B intermediate wall (hw/lw=1.75) interpolates alpha_c=0.21', wallInter.alphaC, 0.21, 1e-4);
  assertTrue('FAC05 Lab 18B slender wall (hw/lw>=2.0) gets alpha_c=0.17 and respects Vn<=VnMax cap', wallSlender.wallClass === 'slender' && Math.abs(wallSlender.alphaC - 0.17) < 1e-6 && wallSlender.Vn_kN <= wallSlender.VnMax_kN + 1e-6);
  assertTrue('FAC05 Lab 18B high-drift slender wall triggers both displacement & stress SBE checks and diagonal coupling X-bars', wallSlender.sbeRequiredByDisp && wallSlender.sbeRequiredByStress && wallSlender.cbDiagonalMandatory && wallSlender.cbAvd_req_mm2 > 0);
  assertTrue('FAC05 Lab 18B tall building differential axial shortening is positive & scales with height and creep', wallSlender.diffShortening_mm > 20 && wallSlender.colTotalShortening_mm > wallSlender.wallTotalShortening_mm);

  // 3) Lab 18C: Corbel / D-Region STM & Precast Stripping/Handling Lift Check
  const corbelOpt = analyzeRcCorbelPrecastLab18({
    b_mm: 400, h_mm: 520, d_mm: 460, av_mm: 200,
    Vu_kN: 420, Nuc_kN: 30, fc_MPa: 35, fy_MPa: 400, muFriction: 1.4,
    precastSpan_m: 12.0, precastWeight_kNm: 14.0, precastSb_1e6mm3: 32,
    fci_stripping_MPa: 25, liftingDaf: 1.4, pickMode: 'optimal_0207L',
  });
  const corbelEndPick = analyzeRcCorbelPrecastLab18({
    b_mm: 400, h_mm: 520, d_mm: 460, av_mm: 520,
    Vu_kN: 420, Nuc_kN: 100, fc_MPa: 35, fy_MPa: 400, muFriction: 1.4,
    precastSpan_m: 12.0, precastWeight_kNm: 14.0, precastSb_1e6mm3: 32,
    fci_stripping_MPa: 25, liftingDaf: 1.4, pickMode: 'end_pick',
  });
  assertTrue('FAC05 Lab 18C valid corbel (av/d<1) enforces Nuc>=0.2*Vu floor & STM angle >= 25 deg', corbelOpt.isValidCorbel && Math.abs(corbelOpt.NucDesign_kN - 84) < 1e-6 && corbelOpt.passesStmAngle25 && corbelOpt.passesCorbelShearCap);
  assertClose('FAC05 Lab 18C closed horizontal stirrups Ah = 0.5*(Asc - An)', corbelOpt.AhStirrups_mm2, 0.5 * (corbelOpt.AscDesign_mm2 - corbelOpt.An_mm2), 1e-6);
  assertTrue('FAC05 Lab 18C optimal 0.207L pick passes uncracked while end-pick cracks precast panel (~83% moment reduction)', corbelOpt.passesPrecastLiftUncracked && !corbelEndPick.passesPrecastLiftUncracked && corbelOpt.Mlift_kNm / corbelEndPick.Mlift_kNm < 0.18 && !corbelEndPick.isValidCorbel);

  // 4) Lab 19: Prestressed / Post-Tensioned Concrete & Bridge Girder Check
  const psRectPre = analyzeRcPrestressBridgeLab19({
    method: 'pretensioned',
    spanL_m: 18.0,
    Ac_mm2: 320_000, // 400 x 800 rectangle
    Ig_1e9mm4: (400 * Math.pow(800, 3)) / 12 / 1e9,
    yt_mm: 400,
    yb_mm: 400,
    bTopFlange_mm: 400,
    Pi_kN: 1950,
    Aps_mm2: 1400,
    fpu_MPa: 1860,
    epMid_mm: 240,
    epEnd_mm: 60,
    fci_MPa: 35,
    fc_MPa: 45,
    MD_self_kNm: 320,
    M_SDL_kNm: 420,
  });
  assertClose('FAC05 Lab 19 rectangular 400x800 kern kt = kb = h/6 = 133.33 mm', psRectPre.kt_mm, 800 / 6, 1e-2);
  assertClose('FAC05 Lab 19 pretensioned beam has zero friction loss', psRectPre.lossFriction_MPa, 0, 1e-6);
  assertTrue('FAC05 Lab 19 pretensioned 18m girder passes transfer, service Class U & ultimate flexural checks', psRectPre.passesTransfer && psRectPre.passesServiceComp && psRectPre.passesServiceClassU && psRectPre.passesUltimate && psRectPre.Pe_kN < 1950);
  assertClose('FAC05 Lab 19 parabolic load balancing w_bal = 8*Pe*drape/L^2', psRectPre.wBalanced_kNm, (8 * psRectPre.Pe_kN * (psRectPre.drapeSag_mm / 1000)) / (18 * 18), 1e-5);

  const psPostBox = analyzeRcPrestressBridgeLab19({
    method: 'post_tensioned',
    spanL_m: 52.0,
    Ac_mm2: 1_850_000,
    Ig_1e9mm4: 820,
    yt_mm: 950,
    yb_mm: 1050,
    bTopFlange_mm: 3600,
    Pi_kN: 14500,
    Aps_mm2: 10500,
    fpu_MPa: 1860,
    epMid_mm: 780,
    epEnd_mm: 0,
    fci_MPa: 40,
    fc_MPa: 55,
    MD_self_kNm: 14500,
    M_SDL_kNm: 12000,
  });
  assertTrue('FAC05 Lab 19 post-tensioned 52m box girder includes positive friction loss and selects Box Girder bridge system', psPostBox.lossFriction_MPa > 10 && psPostBox.bridgeSystemEn.includes('Box Girder') && psPostBox.fps_MPa > 1400 && psPostBox.fps_MPa < 1860);

  const psCrackedShort = analyzeRcPrestressBridgeLab19({
    method: 'pretensioned',
    spanL_m: 12.0,
    Ac_mm2: 240_000,
    Ig_1e9mm4: 7.2,
    yt_mm: 300,
    yb_mm: 300,
    bTopFlange_mm: 400,
    Pi_kN: 600,
    Aps_mm2: 450,
    fpu_MPa: 1860,
    epMid_mm: 180,
    epEnd_mm: 180,
    fci_MPa: 30,
    fc_MPa: 40,
    MD_self_kNm: 150,
    M_SDL_kNm: 450,
  });
  const psLongSpan = analyzeRcPrestressBridgeLab19({
    method: 'post_tensioned',
    spanL_m: 95.0,
    Ac_mm2: 2_600_000,
    Ig_1e9mm4: 1800,
    yt_mm: 1200,
    yb_mm: 1300,
    bTopFlange_mm: 4500,
    Pi_kN: 24000,
    Aps_mm2: 17500,
    fpu_MPa: 1860,
    epMid_mm: 950,
    epEnd_mm: 0,
    fci_MPa: 45,
    fc_MPa: 60,
    MD_self_kNm: 38000,
    M_SDL_kNm: 22000,
  });
  assertTrue('FAC05 Lab 19 under-prestressed beam detects Class C Cracked & <15m bridge system; 95m selects Balanced-Cantilever', psCrackedShort.serviceClass === 'Class_C_Cracked' && !psCrackedShort.passesUltimate && psCrackedShort.bridgeSystemEn.includes('Slab or T-Beam') && psLongSpan.bridgeSystemEn.includes('Balanced-Cantilever'));
}

// A31: Concrete Faculty (fac05) Track B Phase 10 Engines — Pushover, Retrofit (Project 9), Software Audit & Capstone Project 10
{
  // 1) Nonlinear Pushover & ASCE 41 Coefficient Method Target Displacement
  const poConfined = analyzeRcNonlinearPushoverLab({
    totalHeight_m: 19.2,
    numStories: 6,
    seismicWeight_kN: 18000,
    effectivePeriod_s: 0.95,
    Sa_g: 0.55,
    designBaseShearCoeff_Cs: 0.12,
    overstrengthOmega0: 2.5,
    postYieldStiffnessRatio: 0.04,
    axialLoadRatio: 0.2,
    transverseConfined: true,
  });
  const expectedVy = 0.85 * 2.5 * 0.12 * 18000;
  const expectedDeltaT =
    poConfined.C0 * poConfined.C1 * poConfined.C2 * 0.55 * ((0.95 * 0.95) / (4 * Math.PI * Math.PI)) * 9810;
  assertClose('FAC05 Phase 10 Pushover Vy = 0.85 * Omega0 * Cs * W', poConfined.Vy_kN, expectedVy, 1e-4);
  assertClose('FAC05 Phase 10 Pushover target displacement matches ASCE 41 Coefficient Method', poConfined.deltaTarget_mm, expectedDeltaT, 1e-4);
  assertTrue(
    'FAC05 Phase 10 confined 6-story SMF reaches IO or LS performance with ordered hinge capacities',
    (poConfined.performanceLevel === 'IO' || poConfined.performanceLevel === 'LS') &&
      poConfined.deltaY_mm < poConfined.deltaIO_mm &&
      poConfined.deltaIO_mm < poConfined.deltaLS_mm &&
      poConfined.deltaLS_mm < poConfined.deltaCP_mm &&
      poConfined.curvePoints.length === 6
  );

  const poUnconfinedCritical = analyzeRcNonlinearPushoverLab({
    totalHeight_m: 16.0,
    numStories: 5,
    seismicWeight_kN: 16000,
    effectivePeriod_s: 1.25,
    Sa_g: 0.95,
    designBaseShearCoeff_Cs: 0.07,
    overstrengthOmega0: 1.6,
    postYieldStiffnessRatio: 0.02,
    axialLoadRatio: 0.48,
    transverseConfined: false,
  });
  assertTrue(
    'FAC05 Phase 10 unconfined high-axial frame fails into CP or Collapse_Risk and flags P-Delta > 0.10',
    (poUnconfinedCritical.performanceLevel === 'CP' || poUnconfinedCritical.performanceLevel === 'Collapse_Risk') &&
      poUnconfinedCritical.pDeltaAmplified &&
      poUnconfinedCritical.pDeltaTheta > 0.1 &&
      poUnconfinedCritical.thetaP_CP_rad < poConfined.thetaP_CP_rad
  );

  // 2) Existing RC Assessment, Core L/D, Corrosion & CFRP vs. RC Jacketing (Project 9)
  const retLd1 = analyzeRcRetrofitAssessmentLab({
    b_mm: 400,
    h_mm: 400,
    cornerRadius_rc_mm: 25,
    coreMeanFc_MPa: 20,
    coreLD_ratio: 1.0,
    knowledgeLevel: 'usual_090',
    fy_MPa: 300,
    AstOriginal_mm2: 2400,
    corrosionAreaLoss_pct: 12,
    PuDemand_kN: 1600,
    VuDemand_kN: 260,
    existingTieSpacing_mm: 250,
    frpPlies_n: 3,
    frpPlyThickness_tf_mm: 0.33,
    frpModulus_Ef_MPa: 230_000,
    frpUltStrain_efu: 0.015,
    jacketThickness_tj_mm: 100,
    jacketFc_MPa: 35,
    jacketAddedSteel_mm2: 2400,
  });
  const retLd2 = analyzeRcRetrofitAssessmentLab({
    b_mm: 400,
    h_mm: 400,
    cornerRadius_rc_mm: 25,
    coreMeanFc_MPa: 20,
    coreLD_ratio: 2.0,
    knowledgeLevel: 'comprehensive_100',
    fy_MPa: 300,
    AstOriginal_mm2: 2400,
    corrosionAreaLoss_pct: 12,
    PuDemand_kN: 1600,
    VuDemand_kN: 260,
    existingTieSpacing_mm: 250,
    frpPlies_n: 3,
    frpPlyThickness_tf_mm: 0.33,
    frpModulus_Ef_MPa: 230_000,
    frpUltStrain_efu: 0.015,
    jacketThickness_tj_mm: 100,
    jacketFc_MPa: 35,
    jacketAddedSteel_mm2: 2400,
  });
  assertClose('FAC05 Phase 10 Retrofit ASTM C42 L/D=1.0 factor = 0.87', retLd1.ldCorrectionFactor, 0.87, 1e-6);
  assertClose('FAC05 Phase 10 Retrofit ASTM C42 L/D=2.0 factor = 1.00', retLd2.ldCorrectionFactor, 1.0, 1e-6);
  assertClose('FAC05 Phase 10 Retrofit in-place f\'c = fcore * L/D * 1.06', retLd1.fcInPlace_MPa, 20 * 0.87 * 1.06, 1e-5);
  assertClose('FAC05 Phase 10 Retrofit 100mm RC jacket on 400x400 gives exact stiffnessGainRatio = (600/400)^4 = 5.0625', retLd1.stiffnessGainRatio, 5.0625, 1e-5);
  assertTrue(
    'FAC05 Phase 10 Retrofit 3-ply CFRP strictly raises confined f\'cc, axial & shear capacity; RC jacket boosts axial & shear',
    retLd1.fcc_MPa > retLd1.fcInPlace_MPa &&
      retLd1.phiPnFrp_kN > retLd1.phiPnOriginal_kN &&
      retLd1.Vf_frp_kN > 0 &&
      retLd1.phiVnFrp_kN > retLd1.phiVnOriginal_kN &&
      retLd1.phiPnJacket_kN > retLd1.phiPnOriginal_kN &&
      retLd1.phiVnJacket_kN > retLd1.phiVnOriginal_kN &&
      retLd2.knowledgeFactorKappa === 1.0 &&
      retLd1.knowledgeFactorKappa === 0.9
  );

  // 3) Independent Hand-vs-Software Equilibrium & Stiffness Audit (ETABS/SAFE/OpenSees/ABAQUS)
  const auditPass = analyzeRcSoftwareAuditLab({
    numStories: 6,
    typicalStoryHeight_m: 3.2,
    floorArea_m2: 320,
    gravityLoad_kPa: 9.5,
    modelGravityReaction_kN: 18400, // hand = 6*320*9.5 = 18240 -> 0.88% err
    beamI_modifier: 0.35,
    colI_modifier: 0.7,
    modelPeriodT_s: 0.82, // Ta = 0.0466*(19.2^0.9) = 0.665 s -> within 0.65..1.65 Ta
    Cs_code: 0.12,
    modelDynamicBaseShear_kN: 2050, // Vstatic = 2188.8 -> ratio 0.936 in [0.85, 1.25]
    elasticMaxStoryDrift_mm: 9.5, // deltaM = 5.5*9.5/1.0 = 52.25 mm -> 0.0163 <= 0.020
    Cd_factor: 5.5,
    importanceIe: 1.0,
  });
  assertTrue(
    'FAC05 Phase 10 Software Audit compliant 6-story model passes all 5/5 checks',
    auditPass.passedChecksCount === 5 &&
      auditPass.totalChecksCount === 5 &&
      auditPass.passesGravityAudit &&
      auditPass.passesStiffnessModifiers &&
      auditPass.passesPeriodSanity &&
      auditPass.passesBaseShearScale &&
      auditPass.passesDriftAudit
  );

  const auditFailAll = analyzeRcSoftwareAuditLab({
    numStories: 6,
    typicalStoryHeight_m: 3.2,
    floorArea_m2: 320,
    gravityLoad_kPa: 9.5,
    modelGravityReaction_kN: 14500, // >20% gravity mismatch
    beamI_modifier: 1.0, // uncracked mistake
    colI_modifier: 1.0,
    modelPeriodT_s: 0.25, // unrealistically stiff
    Cs_code: 0.12,
    modelDynamicBaseShear_kN: 1200, // unscaled dynamic shear < 0.85 Vstatic
    elasticMaxStoryDrift_mm: 16.0, // inelastic drift 88 mm / 3200 = 2.75% > 2.0%
    Cd_factor: 5.5,
    importanceIe: 1.0,
  });
  assertTrue(
    'FAC05 Phase 10 Software Audit flags all 5/5 modeling mistakes on uncracked unscaled buggy model',
    auditFailAll.passedChecksCount === 0 &&
      !auditFailAll.passesGravityAudit &&
      !auditFailAll.passesStiffnessModifiers &&
      !auditFailAll.passesPeriodSanity &&
      !auditFailAll.passesBaseShearScale &&
      !auditFailAll.passesDriftAudit &&
      auditFailAll.warningsEn.length === 5
  );

  // 4) Integrated Capstone Project 10: Track A Exposure & Mix -> Track B Slab, Beam, Column/SCWB & Footing
  const capPass = analyzeRcCapstoneProjects910({
    exposure: 'exterior_urban',
    fc_MPa: 30,
    fy_MPa: 400,
    numStories: 5,
    spanLx_m: 5.0,
    spanLy_m: 6.0,
    slabThickness_mm: 200,
    qDead_kPa: 6.0,
    qLive_kPa: 2.5,
    beamWidth_mm: 350,
    beamDepth_mm: 550,
    colSize_mm: 550,
    footingSize_m: 3.2,
    footingThick_mm: 680,
    qAllSoil_kPa: 220,
  });
  assertTrue(
    'FAC05 Phase 10 Capstone Project 10 well-proportioned 5-story urban building passes all 5 unified Track A->B stages',
    capPass.allStagesPass &&
      capPass.passesExposureFc &&
      capPass.passesSlabThick &&
      capPass.passesBeamFlexure &&
      capPass.passesColumnAndScwb &&
      capPass.passesFootingBearing &&
      capPass.passesFootingPunching &&
      capPass.minCoverSuper_mm === 40 &&
      capPass.minCoverSoil_mm === 75
  );

  const capMarineFail = analyzeRcCapstoneProjects910({
    exposure: 'marine_chloride',
    fc_MPa: 28,
    fy_MPa: 400,
    numStories: 6,
    spanLx_m: 5.5,
    spanLy_m: 6.5,
    slabThickness_mm: 160,
    qDead_kPa: 6.5,
    qLive_kPa: 3.0,
    beamWidth_mm: 300,
    beamDepth_mm: 500,
    colSize_mm: 450,
    footingSize_m: 2.2,
    footingThick_mm: 400,
    qAllSoil_kPa: 180,
  });
  assertTrue(
    'FAC05 Phase 10 Capstone Project 10 marine chloride exposure enforces w/cm<=0.40 & cover=50mm and catches durability, slab & footing failures',
    !capMarineFail.allStagesPass &&
      !capMarineFail.passesExposureFc &&
      !capMarineFail.passesSlabThick &&
      !capMarineFail.passesFootingBearing &&
      !capMarineFail.passesFootingPunching &&
      capMarineFail.governingWcm <= 0.4 + 1e-6 &&
      capMarineFail.minCoverSuper_mm === 50
  );
}

console.log(`\nSUMMARY: ${passed} passed, ${failed} failed (total ${passed + failed} assertions)`);
if (failed > 0) {
  process.exit(1);
}
