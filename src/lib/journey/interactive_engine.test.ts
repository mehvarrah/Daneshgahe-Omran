import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INTERACTIVE_EXERCISES,
  INTERACTIVE_EXERCISE_MAP,
  type AudioTranscriptExercise,
  type ConnectionVisualExercise,
  type DeflectionPredictionExercise,
  type ErrorSpottingExercise,
  type ExecutionDecisionExercise,
  type FormulaBuilderExercise,
  type SieveSelectionExercise,
  type SolutionCompletionExercise,
  type SymbolUnitMatchExercise,
} from '../../data/journey/journey_interactive_exercises';
import { missionIds, missionSlotCount } from './missions';
import {
  computeSimplySupportedBeam,
  createSingleAttemptGuard,
  evaluateAudioTranscript,
  evaluateBeamReactionsStep,
  evaluateBeamSupports,
  evaluateBmdStep,
  evaluateConnectionVisualId,
  evaluateDeflectionPrediction,
  evaluateErrorSpotting,
  evaluateExecutionDecision,
  evaluateFormulaBuilder,
  evaluateNumericWithUnit,
  evaluateReactionDirections,
  evaluateSieveSelection,
  evaluateSolutionCompletion,
  evaluateSymbolUnitMatch,
  evaluateTransferBeamStep,
  parseSignedEngineeringNumber,
} from './interactive_engine';
import { initialProgress, recordAnswer } from './progress';
import { applyAttemptEvents, createJourneyAttemptId } from './sync_merge';

test('Every interactive exercise has complete bilingual metadata, progressive hints, and valid Journey linkedItem', () => {
  assert.equal(INTERACTIVE_EXERCISES.length, 10);
  const archetypes = new Set(INTERACTIVE_EXERCISES.map((ex) => ex.archetype));
  assert.equal(archetypes.size, 10, 'All 10 requested Phase 3 archetypes must be covered');

  for (const ex of INTERACTIVE_EXERCISES) {
    assert.ok(ex.title[0].trim() && ex.title[1].trim(), ex.id);
    assert.ok(ex.objective[0].trim() && ex.objective[1].trim(), ex.id);
    assert.ok(ex.signConvention[0].trim() && ex.signConvention[1].trim(), ex.id);
    assert.ok(ex.expectedUnitLabel[0].trim() && ex.expectedUnitLabel[1].trim(), ex.id);
    assert.ok(ex.evaluationMethod[0].trim() && ex.evaluationMethod[1].trim(), ex.id);
    assert.ok(ex.dragFreeNote[0].trim() && ex.dragFreeNote[1].trim(), ex.id);
    assert.ok(ex.hints.length >= 2, `${ex.id} must have progressive hints`);
    assert.ok(missionIds.includes(ex.linkedItem.id), `${ex.id} linkedItem.id must exist in Journey`);
    assert.ok(
      ex.linkedItem.slot >= 0 && ex.linkedItem.slot < missionSlotCount(ex.linkedItem.id),
      `${ex.id} linkedItem.slot must be within valid slot range`
    );
  }
});

test('parseSignedEngineeringNumber accepts Persian, Arabic, and English digits and rejects invalid text', () => {
  assert.equal(parseSignedEngineeringNumber('۶'), 6);
  assert.equal(parseSignedEngineeringNumber(' ۱۸٫۵ '), 18.5);
  assert.equal(parseSignedEngineeringNumber('−۶٫۲۵'), -6.25);
  assert.equal(parseSignedEngineeringNumber('١٦'), 16);
  assert.equal(parseSignedEngineeringNumber('+8.0'), 8);
  assert.equal(parseSignedEngineeringNumber(''), undefined);
  assert.equal(parseSignedEngineeringNumber('6 kN'), undefined);
  assert.equal(parseSignedEngineeringNumber('1e2'), undefined);
  assert.equal(parseSignedEngineeringNumber('abc'), undefined);
});

test('computeSimplySupportedBeam satisfies exact static equilibrium for midspan (a=3m) and shifted transfer (a=2m)', () => {
  const mid = computeSimplySupportedBeam(6, 12, 3);
  assert.equal(mid.rAxKN, 0);
  assert.equal(mid.rAyKN, 6);
  assert.equal(mid.rByKN, 6);
  assert.equal(mid.mMaxKNm, 18);
  assert.equal(mid.mMaxPosM, 3);

  const shifted = computeSimplySupportedBeam(6, 12, 2);
  assert.equal(shifted.rAxKN, 0);
  assert.equal(shifted.rAyKN, 8);
  assert.equal(shifted.rByKN, 4);
  assert.equal(shifted.mMaxKNm, 16);
  assert.equal(shifted.mMaxPosM, 2);
});

test('evaluateNumericWithUnit separates unit errors, sign errors, misconceptions, and tolerance passes', () => {
  const spec = {
    expectedValue: 6,
    expectedUnit: 'kN',
    tolerance: { abs: 0.1, rel: 0.015 },
    quantityNameFa: 'واکنش A',
    quantityNameEn: 'Reaction A',
    commonWrongValues: [
      { value: 12, feedbackFa: 'کل بار را نوشتی', feedbackEn: 'You entered full load' },
    ],
  };

  assert.equal(evaluateNumericWithUnit({ rawValue: '۶', unit: 'kN' }, spec).ok, true);
  assert.equal(evaluateNumericWithUnit({ rawValue: '6.05', unit: 'kN' }, spec).ok, true);

  const unitErr = evaluateNumericWithUnit({ rawValue: '۶', unit: 'kN·m' }, spec);
  assert.equal(unitErr.ok, false);
  assert.equal(unitErr.errorKind, 'unit_mismatch');

  const signErr = evaluateNumericWithUnit({ rawValue: '-۶', unit: 'kN' }, spec);
  assert.equal(signErr.ok, false);
  assert.equal(signErr.errorKind, 'sign_error');

  const misconception = evaluateNumericWithUnit({ rawValue: '۱۲', unit: 'kN' }, spec);
  assert.equal(misconception.ok, false);
  assert.equal(misconception.errorKind, 'common_misconception');

  const outOfTol = evaluateNumericWithUnit({ rawValue: '5.5', unit: 'kN' }, spec);
  assert.equal(outOfTol.ok, false);
  assert.equal(outOfTol.errorKind, 'value_out_of_tolerance');
});

test('Flagship 6m Statics Beam Lab evaluates all 5 stages accurately including error diagnostics and load-shift transfer', () => {
  // Step 1: Supports
  assert.equal(evaluateBeamSupports('roller', 'roller').ok, false);
  assert.equal(evaluateBeamSupports('pin', 'pin').ok, false);
  assert.equal(evaluateBeamSupports('pin', 'none').ok, false);
  assert.equal(evaluateBeamSupports('pin', 'roller').ok, true);
  assert.equal(evaluateBeamSupports('roller', 'pin').ok, true);

  // Step 2: Reaction directions
  assert.equal(evaluateReactionDirections('down', 'up', 'zero').errorKind, 'sign_error');
  assert.equal(evaluateReactionDirections('up', 'up', 'right').errorKind, 'concept_error');
  assert.equal(evaluateReactionDirections('up', 'up', 'zero').ok, true);

  // Step 3: Midspan 12 kN reactions (6 kN each)
  assert.equal(
    evaluateBeamReactionsStep(
      { rawValue: '۶', unit: 'kN·m' },
      { rawValue: '۶', unit: 'kN' },
      6,
      12,
      3
    ).errorKind,
    'unit_mismatch'
  );
  assert.equal(
    evaluateBeamReactionsStep(
      { rawValue: '۱۲', unit: 'kN' },
      { rawValue: '۶', unit: 'kN' },
      6,
      12,
      3
    ).errorKind,
    'common_misconception'
  );
  assert.equal(
    evaluateBeamReactionsStep(
      { rawValue: '۶', unit: 'kN' },
      { rawValue: '6', unit: 'kN' },
      6,
      12,
      3
    ).ok,
    true
  );

  // Step 4: BMD shape + peak 18 kN·m
  assert.equal(
    evaluateBmdStep('parabola_positive', 3, { rawValue: '18', unit: 'kN·m' }, 6, 12, 3).errorKind,
    'concept_error'
  );
  assert.equal(
    evaluateBmdStep('triangle_positive', 3, { rawValue: '۱۸', unit: 'kN' }, 6, 12, 3).errorKind,
    'unit_mismatch'
  );
  assert.equal(
    evaluateBmdStep('triangle_positive', 3, { rawValue: '۹', unit: 'kN·m' }, 6, 12, 3).errorKind,
    'common_misconception'
  );
  assert.equal(
    evaluateBmdStep('triangle_positive', 3, { rawValue: '۱۸', unit: 'kN·m' }, 6, 12, 3).ok,
    true
  );

  // Step 5: Transfer check (load shifted to a = 2 m -> R_A = 8 kN, R_B = 4 kN, M_max = 16 kN·m at x = 2 m)
  assert.equal(
    evaluateTransferBeamStep(
      { rawValue: '۴', unit: 'kN' },
      { rawValue: '۸', unit: 'kN' },
      2,
      { rawValue: '۱۶', unit: 'kN·m' },
      6,
      12,
      2
    ).errorKind,
    'common_misconception'
  );
  assert.equal(
    evaluateTransferBeamStep(
      { rawValue: '۸', unit: 'kN' },
      { rawValue: '۴', unit: 'kN' },
      3,
      { rawValue: '۱۶', unit: 'kN·m' },
      6,
      12,
      2
    ).errorKind,
    'concept_error'
  );
  assert.equal(
    evaluateTransferBeamStep(
      { rawValue: '۸', unit: 'kN' },
      { rawValue: '۴', unit: 'kN' },
      2,
      { rawValue: '۱۸', unit: 'kN·m' },
      6,
      12,
      2
    ).errorKind,
    'common_misconception'
  );
  assert.equal(
    evaluateTransferBeamStep(
      { rawValue: '۸', unit: 'kN' },
      { rawValue: '۴', unit: 'kN' },
      2,
      { rawValue: '۱۶', unit: 'kN·m' },
      6,
      12,
      2
    ).ok,
    true
  );
});

test('All 9 additional Phase 3 archetypes evaluate correct and erroneous submissions deterministically', () => {
  const symEx = INTERACTIVE_EXERCISE_MAP['ex_symbol_unit_match'] as SymbolUnitMatchExercise;
  assert.equal(
    evaluateSymbolUnitMatch(symEx, {
      sigma: 'kN·m',
      moment: 'MPa (N/mm²)',
      inertia: 'mm⁴',
      permeability: 'm/s',
    }).errorKind,
    'unit_mismatch'
  );
  assert.equal(
    evaluateSymbolUnitMatch(symEx, {
      sigma: 'MPa (N/mm²)',
      moment: 'kN·m',
      inertia: 'mm⁴',
      permeability: 'm/s',
    }).ok,
    true
  );

  const formEx = INTERACTIVE_EXERCISE_MAP['ex_formula_builder'] as FormulaBuilderExercise;
  assert.equal(
    evaluateFormulaBuilder(formEx, ['pi2', 'E', 'I', 'div', 'KL']).errorKind,
    'common_misconception'
  );
  assert.equal(
    evaluateFormulaBuilder(formEx, ['pi2', 'I', 'E', 'div', 'KL2']).ok,
    true
  );

  const solEx = INTERACTIVE_EXERCISE_MAP['ex_solution_completion'] as SolutionCompletionExercise;
  assert.equal(
    evaluateSolutionCompletion(solEx, {
      sigma_total: { rawValue: '۱۰۰', unit: 'kPa' },
      pore_u: { rawValue: '۵۰', unit: 'kPa' },
      sigma_eff: { rawValue: '۱۵۰', unit: 'kPa' },
    }).errorKind,
    'common_misconception'
  );
  assert.equal(
    evaluateSolutionCompletion(solEx, {
      sigma_total: { rawValue: '۱۰۰', unit: 'kPa' },
      pore_u: { rawValue: '۵۰', unit: 'kPa' },
      sigma_eff: { rawValue: '۵۰', unit: 'kPa' },
    }).ok,
    true
  );

  const connEx = INTERACTIVE_EXERCISE_MAP['ex_connection_visual_id'] as ConnectionVisualExercise;
  assert.equal(evaluateConnectionVisualId(connEx, 'moment_rigid').ok, false);
  assert.equal(evaluateConnectionVisualId(connEx, 'shear_simple').ok, true);

  const sieveEx = INTERACTIVE_EXERCISE_MAP['ex_sieve_selection'] as SieveSelectionExercise;
  assert.equal(evaluateSieveSelection(sieveEx, ['sieve_10', 'sieve_200']).ok, false);
  assert.equal(evaluateSieveSelection(sieveEx, ['sieve_4']).errorKind, 'incomplete');
  assert.equal(evaluateSieveSelection(sieveEx, ['sieve_4', 'sieve_200']).ok, true);

  const errEx = INTERACTIVE_EXERCISE_MAP['ex_error_spotting'] as ErrorSpottingExercise;
  assert.equal(evaluateErrorSpotting(errEx, 'line_3', 'unit_factor_10e6').ok, false);
  assert.equal(evaluateErrorSpotting(errEx, 'line_2', 'wrong_formula_ms').errorKind, 'unit_mismatch');
  assert.equal(evaluateErrorSpotting(errEx, 'line_2', 'unit_factor_10e6').ok, true);

  const deflEx = INTERACTIVE_EXERCISE_MAP['ex_deflection_prediction'] as DeflectionPredictionExercise;
  assert.equal(evaluateDeflectionPrediction(deflEx, 'cant_down_zero_slope', 'bottom').errorKind, 'sign_error');
  assert.equal(evaluateDeflectionPrediction(deflEx, 'cant_down_zero_slope', 'top').ok, true);

  const audioEx = INTERACTIVE_EXERCISE_MAP['ex_audio_transcript'] as AudioTranscriptExercise;
  assert.equal(evaluateAudioTranscript(audioEx, 'reduces_slump').ok, false);
  assert.equal(evaluateAudioTranscript(audioEx, 'raises_wc').ok, true);

  const execEx = INTERACTIVE_EXERCISE_MAP['ex_execution_decision'] as ExecutionDecisionExercise;
  assert.equal(evaluateExecutionDecision(execEx, 'add_water_continue').ok, false);
  assert.equal(evaluateExecutionDecision(execEx, 'shift_cool_cure').ok, true);
});

test('Single-attempt guard and idempotent commit record exactly one attempt without XP inflation', () => {
  const guard = createSingleAttemptGuard();
  const base = initialProgress('exam', 4);
  const attemptId = createJourneyAttemptId();
  const answeredAt = '2026-12-25T10:00:00.000Z';
  const item = INTERACTIVE_EXERCISE_MAP['ex_statics_beam_6m'].linkedItem;

  let committedCount = 0;
  let state = base;

  const submitOnce = () => {
    if (!guard.tryCommit()) return;
    committedCount += 1;
    state = applyAttemptEvents(state, [
      { attemptId, itemId: item.id, slot: item.slot, ok: true, mode: 'lesson', answeredAt },
    ]);
  };

  submitOnce();
  submitOnce(); // duplicate click must be ignored
  assert.equal(committedCount, 1);
  assert.equal(state.xp, 10);
  assert.equal(state.records['f1_equilibrium.0']?.passed, true);

  // Even a direct replay of the same item on the same day cannot inflate XP
  const replay = applyAttemptEvents(state, [
    { attemptId, itemId: item.id, slot: item.slot, ok: true, mode: 'lesson', answeredAt },
  ]);
  assert.equal(replay.xp, 10);

  // Also verify direct recordAnswer replay yields 0 extra XP
  const directReplay = recordAnswer(state, item, true, 'lesson', new Date(answeredAt));
  assert.equal(directReplay.xp, 10);
});
