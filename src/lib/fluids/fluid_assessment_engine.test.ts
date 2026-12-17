import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FLUID_COMPETENCY_OUTCOMES_9,
  FLUID_OFFICIAL_STANDARDS_AND_GUIDES,
  FLUID_PROBLEM_BANK,
  FLUID_SELF_ASSESSMENT_EXAMS,
  FLUID_SOFTWARE_EXERCISES,
} from '../../data/fluids_course/assessment_and_resources';
import { FLUID_CHAPTERS_14 } from '../../data/fluids_course/curriculum_map';
import {
  DEFAULT_FLUID_ASSESSMENT_STATE,
  computeFluidMasteryDashboard,
  evaluateNumericExerciseAnswer,
  gradeFluidExam,
  parseStudentNumber,
} from './fluid_assessment_engine';

test('Phase 7 problem bank covers all 14 chapters, all 5 categories, and flags hypothetical numeric data', () => {
  assert.equal(FLUID_PROBLEM_BANK.length, 20);
  const coveredChapters = new Set(FLUID_PROBLEM_BANK.map((p) => p.chapterNumber));
  for (let ch = 1; ch <= 14; ch += 1) {
    assert.ok(coveredChapters.has(ch), `Missing problem coverage for Chapter ${ch}`);
  }

  const categories = new Set(FLUID_PROBLEM_BANK.map((p) => p.category));
  assert.ok(categories.has('conceptual'));
  assert.ok(categories.has('numerical'));
  assert.ok(categories.has('combined'));
  assert.ok(categories.has('diagram_sketch'));
  assert.ok(categories.has('civil_applied'));

  for (const p of FLUID_PROBLEM_BANK) {
    assert.ok(p.solutionStepsFa.length >= 3, `${p.code} needs >=3 separate solution steps`);
    assert.ok(p.sanityCheckFa.length > 10, `${p.code} needs engineering sanity check`);
    assert.ok(p.commonTrapFa.length > 10, `${p.code} needs common misconception trap`);
    if (p.numericCheck) {
      assert.equal(p.isHypotheticalData, true, `${p.code} numeric scenario must flag isHypotheticalData`);
      assert.ok(
        p.promptFa.includes('داده آموزشی فرضی'),
        `${p.code} prompt must explicitly label synthetic educational data`
      );
    }
  }
});

test('Independent SI mathematical verification of EVERY numerical problem in FLUID_PROBLEM_BANK', () => {
  const byId = new Map(FLUID_PROBLEM_BANK.map((p) => [p.id, p]));
  const expectClose = (id: string, exact: number) => {
    const prob = byId.get(id);
    assert.ok(prob?.numericCheck, `${id} must have numericCheck`);
    const tol = Math.abs(exact) * (prob.numericCheck.tolerancePct / 100);
    assert.ok(
      Math.abs(prob.numericCheck.expectedValue - exact) <= tol,
      `${id}: expectedValue=${prob.numericCheck.expectedValue}, exact=${exact}`
    );
  };

  // PR-02: Couette shear F = mu * (V/h) * A
  expectClose('prob_02_couette_viscosity', 0.08 * (2.0 / 0.0025) * 0.5);

  // PR-03: Vertical flush rectangular gate F_R = gamma * (L/2) * (b*L)
  expectClose('prob_03_vertical_sluice_gate', 9.81 * 1.5 * 6.0);

  // PR-04: Mercury U-tube manometer deflection dh_m = (h / SG_m) * 1000
  expectClose('prob_04_utube_manometer', (4.0 / 13.6) * 1000);

  // PR-06: 1D steady convective acceleration u(x)=3+4x at x=0.5
  expectClose('prob_06_convective_accel', (3 + 4 * 0.5) * 4);

  // PR-07: Continuity exit velocity V2 = 4Q / (pi D2^2)
  expectClose('prob_07_continuity_reducer', (4 * 0.12) / (Math.PI * 0.15 ** 2));

  // PR-08: Horizontal Venturi pressure drop (kPa)
  const v1 = (4 * 0.05) / (Math.PI * 0.2 ** 2);
  const v2 = 4 * v1;
  expectClose('prob_08_venturi_bernoulli', (0.5 * 998 * (v2 ** 2 - v1 ** 2)) / 1000);

  // PR-10: 90-degree horizontal uniform pipe bend resultant thrust (kN)
  const a10 = (Math.PI * 0.4 ** 2) / 4;
  const v10 = 0.4 / a10;
  const fx10 = 250 * a10 + 0.998 * 0.4 * v10;
  expectClose('prob_10_pipe_bend_thrust', Math.SQRT2 * fx10);

  // PR-11: Froude 1:25 spillway model discharge (L/s)
  expectClose('prob_11_froude_model_scale', (500 / 25 ** 2.5) * 1000);

  // PR-12: Darcy-Weisbach friction head loss (m)
  expectClose('prob_12_darcy_weisbach_hf', 0.02 * (500 / 0.25) * (2.0 ** 2 / (2 * 9.81)));

  // PR-14: Pump shaft power (kW)
  expectClose('prob_14_pump_shaft_power', (9.81 * 0.08 * 30.0) / 0.8);

  // PR-15: SI Manning uniform channel discharge (m³/s)
  const rh15 = 6.0 / 7.0;
  expectClose('prob_15_manning_si_channel', (1 / 0.015) * 6.0 * rh15 ** (2 / 3) * Math.sqrt(0.0009));

  // PR-16: Rectangular critical depth y_c = (q^2 / g)^(1/3)
  expectClose('prob_16_critical_depth_rect', (6.0 ** 2 / 9.81) ** (1 / 3));

  // PR-17: Belanger hydraulic jump conjugate depth y_2
  const fr17 = 9.0 / Math.sqrt(9.81 * 0.4);
  expectClose('prob_17_hydraulic_jump_belanger', 0.2 * (Math.sqrt(1 + 8 * fr17 ** 2) - 1));

  // PR-19: Cylindrical bridge pier flood drag (kN)
  expectClose('prob_19_bridge_pier_drag', (0.5 * 0.7 * 998 * 3.0 ** 2 * 6.0) / 1000);
});

test('parseStudentNumber and evaluateNumericExerciseAnswer handle Persian digits, commas, and invalid inputs cleanly', () => {
  assert.equal(parseStudentNumber('۸۸.۲۹'), 88.29);
  assert.equal(parseStudentNumber('۳۲،۰'), 32.0);
  assert.equal(parseStudentNumber('  160  '), 160);
  assert.equal(parseStudentNumber(''), null);
  assert.equal(parseStudentNumber('88 kN'), null);
  assert.equal(parseStudentNumber('abc'), null);

  assert.equal(evaluateNumericExerciseAnswer('', 88.29, 1.5).status, 'empty');
  assert.equal(evaluateNumericExerciseAnswer('xyz', 88.29, 1.5).status, 'invalid');
  assert.equal(evaluateNumericExerciseAnswer('۸۸.۳', 88.29, 1.5).status, 'correct');
  assert.equal(evaluateNumericExerciseAnswer('85.0', 88.29, 1.5).status, 'close');
  assert.equal(evaluateNumericExerciseAnswer('44.0', 88.29, 1.5).status, 'incorrect');
});

test('gradeFluidExam computes score, weak chapters, and track recommendation accurately', () => {
  assert.equal(FLUID_SELF_ASSESSMENT_EXAMS.length, 3);
  const totalQuestions = FLUID_SELF_ASSESSMENT_EXAMS.reduce((s, e) => s + e.questions.length, 0);
  assert.equal(totalQuestions, 24);

  const diag = FLUID_SELF_ASSESSMENT_EXAMS[0];
  // Perfect score -> extended track, 0 weak chapters
  const perfectAnswers: Record<string, number> = {};
  for (const q of diag.questions) perfectAnswers[q.id] = q.correctIndex;
  const perfectGrade = gradeFluidExam(diag, perfectAnswers);
  assert.equal(perfectGrade.score, diag.questions.length);
  assert.equal(perfectGrade.pct, 100);
  assert.equal(perfectGrade.passed, true);
  assert.equal(perfectGrade.recommendedTrackId, 'extended');
  assert.deepEqual(perfectGrade.weakChapterNumbers, []);

  // Low score -> foundation track, weak chapters flagged
  const lowAnswers: Record<string, number> = {};
  for (const q of diag.questions) lowAnswers[q.id] = (q.correctIndex + 1) % 4;
  const lowGrade = gradeFluidExam(diag, lowAnswers);
  assert.equal(lowGrade.score, 0);
  assert.equal(lowGrade.passed, false);
  assert.equal(lowGrade.recommendedTrackId, 'foundation');
  assert.ok(lowGrade.weakChapterNumbers.length >= 3);
});

test('computeFluidMasteryDashboard tracks all 9 official competencies and overall readiness', () => {
  assert.equal(FLUID_COMPETENCY_OUTCOMES_9.length, 9);

  const empty = computeFluidMasteryDashboard(DEFAULT_FLUID_ASSESSMENT_STATE, FLUID_CHAPTERS_14, []);
  assert.equal(empty.overallReadinessPct, 0);
  assert.equal(empty.competencies.length, 9);
  assert.ok(empty.competencies.every((c) => c.status === 'not_started'));

  const diag = FLUID_SELF_ASSESSMENT_EXAMS[0];
  const perfectDiagAnswers: Record<string, number> = {};
  for (const q of diag.questions) perfectDiagAnswers[q.id] = q.correctIndex;
  const diagGrade = gradeFluidExam(diag, perfectDiagAnswers);

  const active = computeFluidMasteryDashboard(
    {
      ...DEFAULT_FLUID_ASSESSMENT_STATE,
      solvedProblemIds: ['prob_01_head_vs_pressure', 'prob_02_couette_viscosity', 'prob_03_vertical_sluice_gate'],
      completedRefresherIds: ['ref_math'],
      examAttempts: {
        diag_prereq: {
          examId: 'diag_prereq',
          score: diagGrade.score,
          total: diagGrade.total,
          pct: diagGrade.pct,
          passed: diagGrade.passed,
          weakChapterNumbers: diagGrade.weakChapterNumbers,
          recommendedTrackId: diagGrade.recommendedTrackId,
          answers: perfectDiagAnswers,
          completedAt: '2026-12-17T00:00:00Z',
        },
      },
    },
    FLUID_CHAPTERS_14,
    ['fm_ch01', 'fm_ch02']
  );

  assert.equal(active.chaptersCompleted, 2);
  assert.equal(active.problemsSolved, 3);
  assert.equal(active.examsCompleted, 1);
  assert.equal(active.avgExamPct, 100);
  assert.ok(active.overallReadinessPct > 15);
  assert.equal(active.competencies[0].status, 'mastered');
});

test('Official standards/manuals and software exercises have valid HTTPS URLs and strict pedagogical boundaries', () => {
  assert.ok(FLUID_OFFICIAL_STANDARDS_AND_GUIDES.length >= 6);
  for (const std of FLUID_OFFICIAL_STANDARDS_AND_GUIDES) {
    assert.ok(std.officialUrl.startsWith('https://'), `Invalid HTTPS URL on ${std.id}`);
    assert.ok(std.separationNoteFa.length > 15, `${std.id} must separate standard from textbook`);
  }

  assert.equal(FLUID_SOFTWARE_EXERCISES.length, 5);
  for (const ex of FLUID_SOFTWARE_EXERCISES) {
    assert.ok(ex.officialDocsUrl.startsWith('https://'), `Invalid docs URL on ${ex.softwareId}`);
    assert.ok(ex.stepsFa.length >= 2);
    assert.ok(ex.boundaryReminderFa.length > 15);
  }
});
