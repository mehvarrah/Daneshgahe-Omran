import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KONKOOR_VISUAL_SCENES,
  KONKOOR_ARSHAD_MATH_IDS,
  DIAGRAM_TYPE_TO_KONKOOR_SCENE,
  LESSON_ID_TO_KONKOOR_SCENE,
  isolateRtlMath,
  vec3Dot,
  vec3Cross,
  vec3Norm,
  vec3ScalarTriple,
  pointToPlaneDistance,
  project3D,
  computeDotProjectionState,
  computeCrossAreaState,
  computeTripleVolumeState,
  computePlaneDistanceState,
  computeSecantTangentState,
  computeExtremaDualState,
  computeRiemannFtcState,
  computeTaylorSeriesState,
  computeGradientDirectionalState,
  computeLagrangeState,
  computeJacobianPolarState,
  computeGreenGaussState,
  computeOdeSlopeState,
  computeOdeDampingState,
  computeComplexEulerState,
  computeFourierPdeState,
} from './konkoor_visual_engine';
import { FAC12_COURSES } from '../../data/faculties/fac12/fac12_core_curriculum';

test('3D vector identities: dot, cross, Lagrange identity, scalar triple & plane distance', () => {
  const a = { x: 3, y: 1, z: 0 };
  const b = { x: 1, y: 2, z: 0 };
  assert.equal(vec3Dot(a, b), 5);
  assert.deepEqual(vec3Cross({ x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }), { x: 0, y: 0, z: 1 });

  // Cross product & Lagrange identity |a x b|^2 + (a.b)^2 = |a|^2 |b|^2
  const crossState = computeCrossAreaState(53);
  assert.ok(Math.abs(crossState.lagrangeLhs - crossState.lagrangeRhs) < 1e-9);
  assert.ok(Math.abs(crossState.triangleArea * 2 - crossState.area) < 1e-9);

  // Coplanar collapse V = 0 when h = 0
  const flatBox = computeTripleVolumeState(0);
  assert.equal(flatBox.volume, 0);
  assert.equal(flatBox.isCoplanar, true);
  const tallBox = computeTripleVolumeState(2.0);
  assert.ok(tallBox.volume > 5);
  assert.ok(Math.abs(tallBox.tetraVolume * 6 - tallBox.volume) < 1e-9);

  // Point-to-plane distance exact recovery
  const planeState = computePlaneDistanceState(3.0);
  assert.ok(Math.abs(planeState.exactD - 3.0) < 1e-9);
  assert.ok(Math.abs(pointToPlaneDistance({ a: 1, b: 2, c: 2, d: 6 }, { x: 3, y: 3, z: 3 }) - 3.0) < 1e-9);

  // 3D projection produces finite coordinates
  const p = project3D({ x: 1, y: 2, z: 3 }, 280, 180, 42);
  assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
});

test('Dot product sign flips cleanly across 90 degrees', () => {
  assert.equal(computeDotProjectionState(30, 3).signState, 'positive');
  assert.equal(computeDotProjectionState(90, 3).signState, 'zero');
  assert.equal(computeDotProjectionState(150, 3).signState, 'negative');
});

test('Calculus I evaluators: secant->tangent, extrema, Riemann convergence & Taylor accuracy', () => {
  const wide = computeSecantTangentState(0.5, 1.5);
  const tight = computeSecantTangentState(0.5, 0.02);
  assert.ok(tight.error < wide.error);
  assert.ok(tight.error < 0.02);

  assert.equal(computeExtremaDualState(-1.0, 1.0).regime, 'max');
  assert.equal(computeExtremaDualState(1.0, 1.0).regime, 'min');
  assert.equal(computeExtremaDualState(0.0, 1.0).regime, 'inflection');

  const coarse = computeRiemannFtcState(4, 2.5);
  const fine = computeRiemannFtcState(36, 2.5);
  assert.ok(fine.relErrorPct < coarse.relErrorPct);
  assert.ok(fine.relErrorPct < 0.1);

  const t1 = computeTaylorSeriesState(1, 1.2);
  const t5 = computeTaylorSeriesState(5, 1.2);
  assert.ok(t5.absError < t1.absError);
  assert.ok(t5.absError < 1e-4);
});

test('Calculus II evaluators: gradient orthogonality, Lagrange tangency, Jacobian & Green theorem', () => {
  const gMax = computeGradientDirectionalState(0, 1.2);
  const gZero = computeGradientDirectionalState(90, 1.2);
  assert.ok(Math.abs(gMax.dirDeriv - gMax.gradNorm) < 1e-9);
  assert.ok(Math.abs(gZero.dirDeriv) < 1e-9);
  assert.equal(gZero.isTangent, true);

  const lagOpt = computeLagrangeState(40, 40);
  assert.equal(lagOpt.isOptimal, true);
  assert.ok(Math.abs(lagOpt.fVal - lagOpt.maxVal) < 1e-9);

  const jac = computeJacobianPolarState(1.0, 2.4);
  assert.ok(Math.abs(jac.polarArea - jac.rectArea * jac.jacobianAtMid) < 1e-9);

  const green = computeGreenGaussState(1.5, 3);
  assert.equal(green.circulation, 13.5);
});

test('ODE & Engineering Math evaluators: equilibrium, damping regimes, Cauchy residues & Fourier decay', () => {
  const ode = computeOdeSlopeState(4.0, 1.0);
  assert.ok(Math.abs(ode.evalY(0) - 4.0) < 1e-9);
  assert.ok(Math.abs(ode.yAtEnd - ode.yInf) < 0.05);

  const under = computeOdeDampingState(0.2, 2.0);
  assert.equal(under.regime, 'underdamped');
  assert.ok(Math.abs(under.roots[0].im) > 0);

  const crit = computeOdeDampingState(1.0, 2.0);
  assert.equal(crit.regime, 'critical');
  assert.equal(crit.roots[0].im, 0);

  const over = computeOdeDampingState(1.5, 2.0);
  assert.equal(over.regime, 'overdamped');
  assert.notEqual(over.roots[0].re, over.roots[1].re);

  // Cauchy residue jumps as contour radius crosses poles at 1.1 and 2.1
  assert.equal(computeComplexEulerState(0.8, 45).sumRes, 0);
  assert.equal(computeComplexEulerState(1.6, 45).sumRes, -1);
  assert.equal(computeComplexEulerState(2.4, 45).sumRes, 0);
  assert.ok(Math.abs(computeComplexEulerState(1.6, 60).modulus - 1) < 1e-9);

  // Fourier heat PDE damps higher harmonics faster
  const fZero = computeFourierPdeState(7, 0);
  const fHeated = computeFourierPdeState(7, 0.25);
  assert.ok(fHeated.harmonics[3].decayedAmp < fZero.harmonics[3].amp * 0.05);
});

test('Catalog integrity: all 16 scenes and Konkoor mappings point to valid fac12 courses and scenes', () => {
  assert.equal(KONKOOR_VISUAL_SCENES.length, 16);
  const courseIds = new Set(FAC12_COURSES.map((c) => c.id));
  const sceneIds = new Set(KONKOOR_VISUAL_SCENES.map((s) => s.id));

  for (const id of KONKOOR_ARSHAD_MATH_IDS) {
    assert.ok(courseIds.has(id), `Konkoor course ${id} must exist in FAC12_COURSES`);
  }
  for (const scene of KONKOOR_VISUAL_SCENES) {
    assert.ok(courseIds.has(scene.lessonId), `Scene ${scene.id} references unknown lesson ${scene.lessonId}`);
    assert.ok(scene.params.length >= 1, `Scene ${scene.id} must define interactive parameters`);
  }
  for (const [diag, sId] of Object.entries(DIAGRAM_TYPE_TO_KONKOOR_SCENE)) {
    assert.ok(sceneIds.has(sId), `Diagram ${diag} references unknown scene ${sId}`);
  }
  for (const [lId, sId] of Object.entries(LESSON_ID_TO_KONKOOR_SCENE)) {
    assert.ok(courseIds.has(lId), `Lesson mapping ${lId} unknown`);
    assert.ok(sceneIds.has(sId), `Lesson mapping ${lId} references unknown scene ${sId}`);
  }
});

test('isolateRtlMath wraps inline inequalities, operators, and equations in Unicode LRI/PDI', () => {
  const sample = 'تا وقتی (ζ < 1) است و گرادیان ∇f عمود بر خط تراز بوده و معادله r(r−1)+ar+b=0 برقرار است.';
  const out = isolateRtlMath(sample);
  assert.ok(out.includes('\u2066ζ < 1\u2069'));
  assert.ok(out.includes('\u2066∇f\u2069'));
  assert.ok(out.includes('\u2066r(r−1)+ar+b=0\u2069'));
  assert.equal(isolateRtlMath('متن فارسی ساده بدون فرمول'), 'متن فارسی ساده بدون فرمول');
});
