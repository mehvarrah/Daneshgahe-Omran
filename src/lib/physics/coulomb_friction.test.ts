import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BENCHMARK_CRATE_BASE,
  evaluateCoulombFriction,
  sampleFrictionCurve,
  stepCoulombFriction,
} from './coulomb_friction';
import { UNIVERSITY_FACULTIES } from '../../data/university_faculties';
import { loadFacultyLessons } from '../faculty/faculty_lessons_loader';

function closeTo(actual: number, expected: number, tol = 1e-3, label = '') {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${label}: expected ${expected} ± ${tol}, got ${actual}`
  );
}

test('Section 7 benchmark: 50 kg crate static hold, impending limit, kinetic slip, and decel to stop', () => {
  // 1) Rest + T = 120 N -> N = 490.5 N, f_s,max = 196.2 N, f = -120 N, a = 0
  const hold = evaluateCoulombFriction({ ...BENCHMARK_CRATE_BASE, pullN: 120, v0: 0 });
  assert.equal(hold.valid, true);
  assert.equal(hold.regime, 'static_hold');
  closeTo(hold.normalN, 490.5, 1e-6, 'N');
  closeTo(hold.fStaticMaxN, 196.2, 1e-6, 'f_s,max');
  closeTo(hold.frictionSignedN, -120, 1e-6, 'f_s at 120 N');
  closeTo(hold.accelMs2, 0, 1e-9, 'a at 120 N');

  // 2) Rest + T = 196.2 N -> impending equilibrium (still a = 0, NOT definite motion!)
  const impending = evaluateCoulombFriction({ ...BENCHMARK_CRATE_BASE, pullN: 196.2, v0: 0 });
  assert.equal(impending.regime, 'impending_limit');
  closeTo(impending.frictionSignedN, -196.2, 1e-6, 'f_s at 196.2 N');
  closeTo(impending.accelMs2, 0, 1e-9, 'a at impending limit');

  // 3) T = 250 N starting forward slip -> f_k = 147.15 N, a = (250 - 147.15)/50 = 2.057 m/s^2
  const slip = evaluateCoulombFriction({ ...BENCHMARK_CRATE_BASE, pullN: 250, v0: 0 });
  assert.equal(slip.regime, 'kinetic_forward');
  closeTo(slip.fKineticN, 147.15, 1e-6, 'f_k');
  closeTo(slip.frictionSignedN, -147.15, 1e-6, 'f_k signed');
  closeTo(slip.accelMs2, 2.057, 1e-6, 'a at 250 N');

  // 4) Moving forward + T reduced to 120 N -> a = (120 - 147.15)/50 = -0.543 m/s^2
  const decel = evaluateCoulombFriction({ ...BENCHMARK_CRATE_BASE, pullN: 120, v0: 1.0 });
  assert.equal(decel.regime, 'kinetic_forward');
  closeTo(decel.frictionSignedN, -147.15, 1e-6, 'f_k while slowing forward');
  closeTo(decel.accelMs2, -0.543, 1e-6, 'a slowing down');
  assert.ok(decel.timeToStopS !== null);
  closeTo(decel.timeToStopS!, 1.0 / 0.543, 1e-4, 't_stop');

  // 5) Stepping PAST t_stop must capture block at v = 0 (static friction holds; NO backward motion)
  const stepped = stepCoulombFriction(
    { tS: 0, xM: 0, vMs: 1.0 },
    { massKg: 50, g: 9.81, muS: 0.4, muK: 0.3, pullN: 120, angleDeg: 0 },
    3.0
  );
  assert.equal(stepped.stoppedDuringStep, true);
  assert.equal(stepped.state.vMs, 0);
  assert.equal(stepped.eval.regime, 'static_hold');
  closeTo(stepped.eval.frictionSignedN, -120, 1e-6, 'post-stop static friction');
  closeTo(stepped.state.xM, 1.0 / (2 * 0.543), 1e-4, 'exact stop displacement');
});

test('Edge cases: zero force, direction reversal, frictionless, invalid mass, and angled lift-off', () => {
  // Zero force at rest
  const zero = evaluateCoulombFriction({ ...BENCHMARK_CRATE_BASE, pullN: 0, v0: 0 });
  assert.equal(zero.regime, 'static_hold');
  assert.equal(zero.frictionSignedN, 0);
  assert.equal(zero.accelMs2, 0);

  // Moving backward while pulled forward -> kinetic friction aids forward (+147.15 N)
  const reverse = evaluateCoulombFriction({ ...BENCHMARK_CRATE_BASE, pullN: 250, v0: -1.0 });
  assert.equal(reverse.regime, 'kinetic_backward');
  closeTo(reverse.frictionSignedN, 147.15, 1e-6, 'friction opposes -x motion');
  closeTo(reverse.accelMs2, (250 + 147.15) / 50, 1e-6, 'reverse braking accel');

  // Stepping across stop with T = 250 N (> 196.2 N) breaks forward cleanly after halting
  const flip = stepCoulombFriction(
    { tS: 0, xM: 0, vMs: -1.0 },
    { massKg: 50, g: 9.81, muS: 0.4, muK: 0.3, pullN: 250, angleDeg: 0 },
    1.0
  );
  assert.equal(flip.stoppedDuringStep, true);
  assert.ok(flip.state.vMs > 0, 'should accelerate forward after stopping when T > f_s,max');

  // Frictionless surface
  const smooth = evaluateCoulombFriction({ ...BENCHMARK_CRATE_BASE, muS: 0, muK: 0, pullN: 100 });
  assert.equal(smooth.regime, 'frictionless_accel');
  closeTo(smooth.accelMs2, 2.0, 1e-6, 'frictionless a');

  // Invalid inputs
  assert.equal(evaluateCoulombFriction({ ...BENCHMARK_CRATE_BASE, massKg: 0 }).valid, false);
  assert.equal(evaluateCoulombFriction({ ...BENCHMARK_CRATE_BASE, massKg: -5 }).valid, false);
  assert.equal(evaluateCoulombFriction({ ...BENCHMARK_CRATE_BASE, muK: 0.5, muS: 0.4 }).error, 'mu_k_exceeds_mu_s');

  // Transfer case: upward cable pull at theta = 30 deg reduces N and slip threshold
  const angled = evaluateCoulombFriction({ ...BENCHMARK_CRATE_BASE, pullN: 250, angleDeg: 30, v0: 0 });
  closeTo(angled.normalN, 490.5 - 125, 1e-6, 'angled N');
  closeTo(angled.fStaticMaxN, 0.4 * 365.5, 1e-6, 'angled f_s,max');
  assert.equal(angled.regime, 'kinetic_forward');

  // Lift-off when T * sin(theta) > m * g
  const lift = evaluateCoulombFriction({ ...BENCHMARK_CRATE_BASE, pullN: 1000, angleDeg: 30, v0: 0 });
  assert.equal(lift.hasContact, false);
  assert.equal(lift.regime, 'lift_off');
  assert.equal(lift.normalN, 0);

  // Curve sampling hits peak then kinetic plateau
  const pts = sampleFrictionCurve({ massKg: 50, g: 9.81, muS: 0.4, muK: 0.3, angleDeg: 0 }, 300, 30);
  assert.ok(pts.some((p) => p.regime === 'impending_limit'));
  assert.ok(pts.some((p) => p.regime === 'kinetic_forward'));
});

test('Faculty isolation: f12_physics1_newton lives exclusively in fac14 with no leak to fac01/fac10/fac12', async () => {
  const [f14, f01, f10, f12] = await Promise.all([
    loadFacultyLessons('fac14'),
    loadFacultyLessons('fac01'),
    loadFacultyLessons('fac10'),
    loadFacultyLessons('fac12'),
  ]);
  assert.ok(f14['f12_physics1_newton'], 'must exist in fac14');
  assert.equal(f14['f12_physics1_newton'].facultyId, 'fac14');
  assert.equal(f01['f12_physics1_newton'], undefined, 'must not leak into fac01');
  assert.equal(f10['f12_physics1_newton'], undefined, 'must not leak into fac10');
  assert.equal(f12['f12_physics1_newton'], undefined, 'must not leak into fac12');

  const fac14Meta = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac14');
  assert.equal(fac14Meta?.subtopics.length, 34);
});
