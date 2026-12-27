import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MASTERY_LEVELS,
  MISTAKE_CATEGORIES,
  PLACEMENT_SKILL_DOMAINS,
  SESSION_MODES_CATALOG,
} from '../../data/journey/journey_mastery_catalog';
import { initialProgress, recordAnswer } from './progress';
import {
  appendMasteryEvidence,
  appendMistakeEntry,
  classifyMistakeCategory,
  computeSkillMastery,
  emptyMasteryStore,
  evaluateAdaptivePlacement,
  isSuspectedGuess,
  pickNextAdaptiveQuestion,
  resolveMistakesForMission,
  setMistakeEntryCategory,
} from './mastery_engine';

const staticsDomain = PLACEMENT_SKILL_DOMAINS[0]; // skill_statics_equilibrium
const stressDomain = PLACEMENT_SKILL_DOMAINS[1]; // skill_stress_units
const bendingDomain = PLACEMENT_SKILL_DOMAINS[2]; // skill_bending_deflection

const DAY0 = '2026-12-20T09:00:00.000Z';
const DAY0_PLUS_1H = '2026-12-20T10:00:00.000Z';
const DAY1 = '2026-12-21T10:30:00.000Z'; // > 24h later
const DAY2 = '2026-12-22T11:00:00.000Z';

test('Phase 4 catalog defines 5 mastery levels + needs_assessment, 7 error categories, and 8 session modes', () => {
  assert.equal(MASTERY_LEVELS.length, 6);
  assert.deepEqual(
    MASTERY_LEVELS.map((l) => l.id),
    [
      'needs_assessment',
      'familiarity',
      'conceptual',
      'problem_solving',
      'engineering_application',
      'durable_mastery',
    ]
  );
  assert.equal(MISTAKE_CATEGORIES.length, 7);
  assert.equal(SESSION_MODES_CATALOG.length, 8);
  for (const domain of PLACEMENT_SKILL_DOMAINS) {
    assert.equal(domain.questions.length, 3, `Expected 3 adaptive tiers for ${domain.skillId}`);
  }
});

test('Phase 4 completion criterion 1: Guessed answer stays at needs_assessment and never grants mastery', () => {
  assert.equal(isSuspectedGuess(800, 3000), true);
  assert.equal(isSuspectedGuess(4500, 3000), false);

  let store = emptyMasteryStore();
  store = appendMasteryEvidence(store, {
    skillId: staticsDomain.skillId,
    missionId: staticsDomain.missionId,
    itemKey: 'pl_eq_t2',
    ok: true,
    hintUsed: false,
    elapsedMs: 750,
    suspectedGuess: true,
    isFreshItem: true,
    source: 'placement',
    answeredAt: DAY0,
  });

  // Even with massive XP, a guessed answer MUST NOT grant mastery
  const highXpProgress = { ...initialProgress('exam', 4), xp: 99999 };
  const summary = computeSkillMastery(staticsDomain, highXpProgress, store, new Date(DAY0));
  assert.equal(summary.level, 'needs_assessment');
  assert.equal(summary.guessedCount, 1);
  assert.equal(summary.independentCount, 0);
});

test('Phase 4 completion criterion 2: Hint-assisted answer caps at familiarity until solved independently', () => {
  let store = emptyMasteryStore();
  store = appendMasteryEvidence(store, {
    skillId: staticsDomain.skillId,
    missionId: staticsDomain.missionId,
    itemKey: 'f1_equilibrium.0',
    ok: true,
    hintUsed: true,
    elapsedMs: 12000,
    suspectedGuess: false,
    isFreshItem: true,
    source: 'mission',
    answeredAt: DAY0,
  });

  const p = initialProgress('engineer', 4);
  const s1 = computeSkillMastery(staticsDomain, p, store, new Date(DAY0));
  assert.equal(s1.level, 'familiarity');
  assert.equal(s1.assistedCount, 1);
  assert.equal(s1.independentCount, 0);
});

test('Phase 4 completion criterion 3: Same-day repetition & high XP alone never grant Durable Mastery', () => {
  let store = emptyMasteryStore();
  // Repeat the exact same item 4 times on Day 0
  for (let k = 0; k < 4; k++) {
    store = appendMasteryEvidence(store, {
      skillId: staticsDomain.skillId,
      missionId: staticsDomain.missionId,
      itemKey: 'f1_equilibrium.0',
      ok: true,
      hintUsed: false,
      elapsedMs: 8000,
      suspectedGuess: false,
      isFreshItem: k === 0,
      source: 'mission',
      answeredAt: DAY0,
    });
  }

  const pRich = { ...initialProgress('exam', 4), xp: 50000 };
  const sSameItem = computeSkillMastery(staticsDomain, pRich, store, new Date(DAY0_PLUS_1H));
  assert.equal(sSameItem.level, 'conceptual');

  // Solve a second distinct interactive/transfer item on the SAME day -> reaches engineering_application, STILL NOT durable_mastery!
  store = appendMasteryEvidence(store, {
    skillId: staticsDomain.skillId,
    missionId: staticsDomain.missionId,
    itemKey: 'ex_statics_beam_6m',
    ok: true,
    hintUsed: false,
    elapsedMs: 45000,
    suspectedGuess: false,
    isFreshItem: true,
    source: 'interactive',
    answeredAt: DAY0_PLUS_1H,
  });

  const sSameDayApp = computeSkillMastery(staticsDomain, pRich, store, new Date(DAY0_PLUS_1H));
  assert.equal(sSameDayApp.level, 'engineering_application');
  assert.equal(sSameDayApp.hasSpacedFreshSolve, false);
});

test('Phase 4 completion criteria 4 & 5: Forgetting/lapse demotes mastery; next-day independent fresh review unlocks Durable Mastery', () => {
  let p = initialProgress('engineer', 4);
  let store = emptyMasteryStore();

  // Day 0: two distinct independent solves -> engineering_application
  p = recordAnswer(p, { id: 'f1_equilibrium', slot: 0 }, true, 'lesson', new Date(DAY0));
  store = appendMasteryEvidence(store, {
    skillId: staticsDomain.skillId,
    missionId: staticsDomain.missionId,
    itemKey: 'f1_equilibrium.0',
    ok: true,
    hintUsed: false,
    elapsedMs: 9000,
    suspectedGuess: false,
    isFreshItem: true,
    source: 'mission',
    answeredAt: DAY0,
  });
  store = appendMasteryEvidence(store, {
    skillId: staticsDomain.skillId,
    missionId: staticsDomain.missionId,
    itemKey: 'ex_statics_beam_6m',
    ok: true,
    hintUsed: false,
    elapsedMs: 32000,
    suspectedGuess: false,
    isFreshItem: true,
    source: 'interactive',
    answeredAt: DAY0_PLUS_1H,
  });
  assert.equal(
    computeSkillMastery(staticsDomain, p, store, new Date(DAY0_PLUS_1H)).level,
    'engineering_application'
  );

  // Day 1: Student forgets on a review item -> lapse demotes mastery back to familiarity
  p = recordAnswer(p, { id: 'f1_equilibrium', slot: 1 }, false, 'review', new Date(DAY1));
  store = appendMasteryEvidence(store, {
    skillId: staticsDomain.skillId,
    missionId: staticsDomain.missionId,
    itemKey: 'f1_equilibrium.1',
    ok: false,
    hintUsed: false,
    elapsedMs: 11000,
    suspectedGuess: false,
    isFreshItem: true,
    source: 'review',
    answeredAt: DAY1,
  });
  const afterForget = computeSkillMastery(staticsDomain, p, store, new Date(DAY1));
  assert.equal(afterForget.hadRecentLapse, true);
  assert.equal(afterForget.level, 'familiarity');

  // Day 2 (>= 24h after Day 0 AND after the Day 1 lapse): Successful independent review on a fresh problem!
  p = recordAnswer(p, { id: 'f1_equilibrium', slot: 1 }, true, 'review', new Date(DAY2));
  store = appendMasteryEvidence(store, {
    skillId: staticsDomain.skillId,
    missionId: staticsDomain.missionId,
    itemKey: 'pl_eq_t3_fresh',
    ok: true,
    hintUsed: false,
    elapsedMs: 14000,
    suspectedGuess: false,
    isFreshItem: true,
    source: 'review',
    answeredAt: DAY2,
  });
  const afterRecovery = computeSkillMastery(staticsDomain, p, store, new Date(DAY2));
  assert.equal(afterRecovery.hadRecentLapse, false);
  assert.equal(afterRecovery.hasSpacedFreshSolve, true);
  assert.equal(afterRecovery.level, 'durable_mastery');
});

test('Adaptive placement prevents 1-question false skip, branches adaptively, and detects weak prerequisites', () => {
  // Adaptive branching check
  const q1 = pickNextAdaptiveQuestion(staticsDomain, []);
  assert.equal(q1?.tier, 2);

  // Passing Tier 2 independently probes Tier 3
  const q2Hard = pickNextAdaptiveQuestion(staticsDomain, [
    {
      skillId: staticsDomain.skillId,
      questionId: 'pl_eq_t2',
      tier: 2,
      ok: true,
      hintUsed: false,
      elapsedMs: 6000,
      suspectedGuess: false,
    },
  ]);
  assert.equal(q2Hard?.tier, 3);

  // Missing Tier 2 drops to Tier 1
  const q2Easy = pickNextAdaptiveQuestion(staticsDomain, [
    {
      skillId: staticsDomain.skillId,
      questionId: 'pl_eq_t2',
      tier: 2,
      ok: false,
      hintUsed: false,
      elapsedMs: 6000,
      suspectedGuess: false,
    },
  ]);
  assert.equal(q2Easy?.tier, 1);

  // Single correct answer on statics -> needs_more_assessment (NOT placed!)
  // Missing bending -> flags unplaced prerequisites (statics & stress) as weak_prerequisite!
  const report = evaluateAdaptivePlacement([
    {
      skillId: staticsDomain.skillId,
      questionId: 'pl_eq_t2',
      tier: 2,
      ok: true,
      hintUsed: false,
      elapsedMs: 5000,
      suspectedGuess: false,
    },
    {
      skillId: stressDomain.skillId,
      questionId: 'pl_st_t2',
      tier: 2,
      ok: true,
      hintUsed: false,
      elapsedMs: 5000,
      suspectedGuess: false,
    },
    {
      skillId: stressDomain.skillId,
      questionId: 'pl_st_t3',
      tier: 3,
      ok: true,
      hintUsed: false,
      elapsedMs: 7000,
      suspectedGuess: false,
    },
    {
      skillId: bendingDomain.skillId,
      questionId: 'pl_bd_t2',
      tier: 2,
      ok: false,
      hintUsed: false,
      elapsedMs: 8000,
      suspectedGuess: false,
    },
  ]);

  const staticsRep = report.skills.find((s) => s.skillId === staticsDomain.skillId)!;
  const stressRep = report.skills.find((s) => s.skillId === stressDomain.skillId)!;
  const bendingRep = report.skills.find((s) => s.skillId === bendingDomain.skillId)!;

  assert.equal(stressRep.verdict, 'placed');
  assert.equal(bendingRep.verdict, 'needs_practice');
  // Statics wasn't placed (only 1 Q answered) AND bending (which depends on statics) failed -> weak_prerequisite!
  assert.equal(staticsRep.verdict, 'weak_prerequisite');
  assert.ok(report.weakPrerequisiteIds.includes(staticsDomain.skillId));
  assert.deepEqual(report.placedMissionIds, ['stress']);
});

test('Mistake notebook separates all 7 categories, supports ask-student unknown classification, and resolves on repair', () => {
  assert.equal(classifyMistakeCategory({ engineErrorKind: 'unit_mismatch' }), 'unit');
  assert.equal(classifyMistakeCategory({ engineErrorKind: 'sign_error' }), 'sign');
  assert.equal(classifyMistakeCategory({ engineErrorKind: 'value_out_of_tolerance' }), 'calculation');
  assert.equal(classifyMistakeCategory({ engineErrorKind: 'common_misconception', isFormulaExercise: true }), 'formula_selection');
  assert.equal(classifyMistakeCategory({ timedOut: true }), 'time');
  assert.equal(classifyMistakeCategory({ prerequisiteWeak: true }), 'prerequisite');
  assert.equal(classifyMistakeCategory({}), 'unknown');

  const initial = emptyMasteryStore();
  const added = appendMistakeEntry(initial, {
    skillId: staticsDomain.skillId,
    missionId: 'f1_equilibrium',
    slot: 0,
    prompt: 'Calculate R_Ay for a 6 m beam',
    category: 'unknown',
    studentClassified: false,
    remedialMissionId: 'f1_equilibrium',
    remedialExerciseId: 'ex_statics_beam_6m',
    lessonUrl: '#/faculty/fac01?lesson=f1_equilibrium',
    createdAt: DAY0,
  });
  assert.equal(added.entry.category, 'unknown');
  assert.equal(added.entry.resolved, false);

  const classified = setMistakeEntryCategory(added.store, added.entry.id, 'sign');
  assert.equal(classified.mistakes[0].category, 'sign');
  assert.equal(classified.mistakes[0].studentClassified, true);

  const resolved = resolveMistakesForMission(classified, 'f1_equilibrium', 0, DAY1);
  assert.equal(resolved.mistakes[0].resolved, true);
  assert.equal(resolved.mistakes[0].resolvedAt, DAY1);
});
