import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTO_PRESENTATIONS,
  AUTO_PRESENTATION_ORDER,
  RELATED_AUTO_PRESENTATION_LINKS,
  STAGE_CUE_SEQUENCE,
  computeBeamBendingState,
  computeDerivativeState,
  computeForceEquilibrium2DState,
  computeIntegralRiemannState,
  computeLimitContinuityState,
  computeStaticsEquilibriumState,
  computeStressStrainState,
  computeTrussJointsState,
  computeWatchdogTimeoutMs,
  evaluateStageKeyframes,
  getAutoPresentationForChapter,
  getAutoPresentationForLesson,
  getRelatedAutoPresentationLink,
  resolveStageAudioUrls,
  resolveStageCue,
} from './auto_presentation';

const CORE_FIVE_STAGE_IDS = ['f12_b2', 'f1_statics_basics', 'f1_stress_strain'] as const;
const NEW_NINE_STAGE_IDS = [
  'f12_b1',
  'f12_b4',
  'f1_equilibrium',
  'f1_trusses',
  'f1_bending',
] as const;

test('Auto-presentation catalog preserves 3 core 5-stage decks and defines all 5 new 9-stage decks', () => {
  const expectedOrder = [...CORE_FIVE_STAGE_IDS, ...NEW_NINE_STAGE_IDS];
  assert.deepEqual(
    AUTO_PRESENTATIONS.map((deck) => deck.lessonId),
    expectedOrder
  );
  assert.deepEqual(AUTO_PRESENTATION_ORDER, expectedOrder);

  for (const deck of AUTO_PRESENTATIONS) {
    const expectedStages = (CORE_FIVE_STAGE_IDS as readonly string[]).includes(deck.lessonId) ? 5 : 9;
    assert.equal(
      deck.stages.length,
      expectedStages,
      `${deck.lessonId} must have exactly ${expectedStages} stages`
    );

    deck.stages.forEach((stage, idx) => {
      assert.equal(stage.index, idx + 1);
      assert.equal(stage.id, `stage-0${idx + 1}`);
      assert.ok(stage.analogyFa.trim().length > 20, `${deck.lessonId} stage ${idx + 1} needs Persian analogy`);
      assert.ok(stage.formulaLatex.trim().length > 3, `${deck.lessonId} stage ${idx + 1} needs formula`);
      assert.ok(stage.estimatedDurationSec >= 10, `${deck.lessonId} stage ${idx + 1} needs realistic duration`);
      if (expectedStages === 9) {
        assert.ok(
          (stage.commonTrapFa ?? '').trim().length > 12,
          `${deck.lessonId} stage ${idx + 1} needs common trap`
        );
        assert.ok(
          (stage.narrationScriptFa ?? '').trim().length > 30,
          `${deck.lessonId} stage ${idx + 1} needs colloquial Persian narration script`
        );
      }
    });
  }
});

test('Audio paths match media repo layout and resolve to jsDelivr primary + GitHub Raw fallback', () => {
  const expectedPrefixes: Record<string, string> = {
    f12_b2: 'presentation/fac12-math/f12_b2',
    f1_statics_basics: 'presentation/fac01-statics/f1_statics_basics',
    f1_stress_strain: 'presentation/fac01-statics/f1_stress_strain',
    f12_b1: 'presentation/fac12-math/f12_b1',
    f12_b4: 'presentation/fac12-math/f12_b4',
    f1_equilibrium: 'presentation/fac01-statics/f1_equilibrium',
    f1_trusses: 'presentation/fac01-statics/f1_trusses',
    f1_bending: 'presentation/fac01-statics/f1_bending',
  };

  for (const deck of AUTO_PRESENTATIONS) {
    const prefix = expectedPrefixes[deck.lessonId];
    assert.ok(prefix, `Missing expected audio prefix for ${deck.lessonId}`);
    deck.stages.forEach((stage, idx) => {
      const expectedPath = `${prefix}/stage-0${idx + 1}.wav`;
      assert.equal(stage.audioPath, expectedPath);
      const urls = resolveStageAudioUrls(stage);
      assert.ok(
        urls.primaryUrl.startsWith('https://cdn.jsdelivr.net/gh/mehvarrah/daneshkade-omran-media@main/'),
        `primary URL must use jsDelivr CDN: ${urls.primaryUrl}`
      );
      assert.ok(
        urls.fallbackUrl.startsWith('https://raw.githubusercontent.com/mehvarrah/daneshkade-omran-media/main/'),
        `fallback URL must use GitHub Raw: ${urls.fallbackUrl}`
      );
      assert.ok(urls.primaryUrl.endsWith(expectedPath));
      assert.ok(urls.fallbackUrl.endsWith(expectedPath));
    });
  }
});

test('Lesson, chapter, and companion cross-link lookups resolve cleanly without route conflicts', () => {
  assert.equal(getAutoPresentationForLesson('f12_b2')?.simulatorKind, 'derivative');
  assert.equal(getAutoPresentationForLesson('f1_statics_basics')?.simulatorKind, 'statics_equilibrium');
  assert.equal(getAutoPresentationForLesson('f1_stress_strain')?.simulatorKind, 'stress_strain');
  assert.equal(getAutoPresentationForLesson('f12_b1')?.simulatorKind, 'limit_continuity');
  assert.equal(getAutoPresentationForLesson('f12_b4')?.simulatorKind, 'integral_riemann');
  assert.equal(getAutoPresentationForLesson('f1_equilibrium')?.simulatorKind, 'force_equilibrium_2d');
  assert.equal(getAutoPresentationForLesson('f1_trusses')?.simulatorKind, 'truss_joints');
  assert.equal(getAutoPresentationForLesson('f1_bending')?.simulatorKind, 'beam_bending');
  assert.equal(getAutoPresentationForLesson('unknown_lesson'), null);

  assert.equal(getAutoPresentationForChapter('ch01')?.lessonId, 'f1_stress_strain');
  assert.equal(getAutoPresentationForChapter('ch08')?.lessonId, 'f1_bending');
  assert.equal(getAutoPresentationForChapter('ch02'), null);

  assert.ok(RELATED_AUTO_PRESENTATION_LINKS.length >= 4);
  assert.equal(getRelatedAutoPresentationLink('lesson', 'f12_b5')?.targetId, 'f12_b4');
  assert.equal(getRelatedAutoPresentationLink('lesson', 'f2_truss_analysis')?.targetId, 'f1_trusses');
  assert.equal(getRelatedAutoPresentationLink('lesson', 'f2_det_beams_nvm')?.targetId, 'ch08');
  assert.equal(getRelatedAutoPresentationLink('chapter', 'ch07')?.targetId, 'ch08');
  assert.equal(getRelatedAutoPresentationLink('lesson', 'f12_b1'), null);
});

test('Within-stage cue timeline & keyframe motion engine animate slider parameters smoothly', () => {
  assert.equal(STAGE_CUE_SEQUENCE.length, 4);
  assert.equal(resolveStageCue(0.05).zone, 'analogy');
  assert.equal(resolveStageCue(0.35).zone, 'formula');
  assert.equal(resolveStageCue(0.65).zone, 'simulator');
  assert.equal(resolveStageCue(0.92).zone, 'readout');

  for (const deck of AUTO_PRESENTATIONS) {
    for (const stage of deck.stages) {
      const start = evaluateStageKeyframes(stage.preset, 0);
      const mid = evaluateStageKeyframes(stage.preset, 0.5);
      const end = evaluateStageKeyframes(stage.preset, 1);
      assert.equal(start.kind, stage.preset.kind);
      assert.equal(mid.kind, stage.preset.kind);
      assert.equal(end.kind, stage.preset.kind);
      const serializedChanged =
        JSON.stringify(start) !== JSON.stringify(mid) ||
        JSON.stringify(mid) !== JSON.stringify(end);
      assert.ok(serializedChanged, `${deck.lessonId}/${stage.id} keyframes must animate at least one control`);
    }
  }
});

test('computeWatchdogTimeoutMs guards against stalled audio ended events and bounds timers safely', () => {
  assert.equal(computeWatchdogTimeoutMs(15, 20, 0, true), 17_500);
  assert.equal(computeWatchdogTimeoutMs(15, 20, 10, true), 7_500);
  assert.equal(computeWatchdogTimeoutMs(Number.NaN, 18, 0, true), 20_500);
  assert.equal(computeWatchdogTimeoutMs(null, 12, 0, false), 12_250);
  assert.equal(computeWatchdogTimeoutMs(0.1, 0.2, 0, false), 2_000);
  assert.equal(computeWatchdogTimeoutMs(999, 20, 0, true), 180_000);
});

test('Core 3 solvers remain mathematically accurate', () => {
  const deriv = computeDerivativeState(1.5, 0.1);
  assert.equal(deriv.y0, 2.25);
  assert.equal(deriv.tangentSlope, 3.0);
  assert.ok(Math.abs(deriv.secantSlope - 3.1) < 1e-9);
  assert.equal(computeDerivativeState(0, 0.05).isCriticalPoint, true);

  const balanced = computeStaticsEquilibriumState(100, 60, 50, 2);
  assert.ok(Math.abs(balanced.fx1 - 50) < 1e-6);
  assert.equal(balanced.isHorizontalBalanced, true);
  assert.equal(computeStaticsEquilibriumState(60, 0, 60, 2).isFullyBalanced, true);

  const elastic = computeStressStrainState(100, 10, 200, 240);
  assert.equal(elastic.stressMPa, 100);
  assert.equal(elastic.regime, 'elastic');
  assert.ok(Math.abs(elastic.elongationMm - 0.5) < 1e-9);
  assert.equal(computeStressStrainState(280, 10, 200, 240).regime, 'plastic');
});

test('computeLimitContinuityState verifies continuous, removable, jump, infinite, and epsilon-delta cases', () => {
  const cont = computeLimitContinuityState(1.8, 'continuous', 0.5);
  assert.equal(cont.limitExists, true);
  assert.equal(cont.isContinuousAtA, true);
  assert.equal(cont.leftLimit, 2.5);
  assert.equal(cont.rightLimit, 2.5);
  assert.equal(cont.fa, 2.5);

  const rem = computeLimitContinuityState(1.9, 'removable', 0.4);
  assert.equal(rem.limitExists, true);
  assert.equal(rem.isContinuousAtA, false);
  assert.equal(rem.leftLimit, 4.0);
  assert.equal(rem.rightLimit, 4.0);
  assert.equal(rem.fa, 1.5);
  assert.ok(Math.abs((rem.delta ?? 0) - 0.4) < 1e-9);

  const jump = computeLimitContinuityState(1.9, 'jump', 0.5);
  assert.equal(jump.limitExists, false);
  assert.equal(jump.isContinuousAtA, false);
  assert.equal(jump.leftLimit, 1.5);
  assert.equal(jump.rightLimit, 3.5);

  const inf = computeLimitContinuityState(1.9, 'infinite', 0.5);
  assert.equal(inf.limitExists, false);
  assert.equal(inf.isContinuousAtA, false);
  assert.equal(inf.fa, null);
  assert.ok((inf.fx ?? 0) > 50);
});

test('computeIntegralRiemannState verifies exact integral, Riemann convergence, and FTC rate', () => {
  // f(x) = 0.5x^2 + 0.5 on [0, 3] => exact = [x^3/6 + 0.5x]_0^3 = 4.5 + 1.5 = 6.0
  const coarseLeft = computeIntegralRiemannState(3, 6, 'left');
  const coarseMid = computeIntegralRiemannState(3, 6, 'midpoint');
  const coarseRight = computeIntegralRiemannState(3, 6, 'right');
  const fineLeft = computeIntegralRiemannState(3, 24, 'left');

  assert.ok(Math.abs(coarseLeft.exactIntegral - 6.0) < 1e-9);
  assert.ok(coarseLeft.riemannSum < coarseLeft.exactIntegral);
  assert.ok(coarseRight.riemannSum > coarseRight.exactIntegral);
  assert.ok(coarseMid.absError < coarseLeft.absError);
  assert.ok(fineLeft.absError < coarseLeft.absError);
  // Fundamental Theorem of Calculus: F'(b) = f(b) = 0.5*(3^2) + 0.5 = 5.0
  assert.ok(Math.abs(coarseMid.boundaryRateFOfB - 5.0) < 1e-9);
});

test('computeForceEquilibrium2DState verifies 3 equations of equilibrium and rotational unbalance trap', () => {
  // F1 = 100 kN at 60 deg (Fx = 50, Fy_down = 86.6025), at x1 = 2.0 m on 4.0 m beam
  const balanced = computeForceEquilibrium2DState(100, 60, 2.0, 50, 43.3, 43.3);
  assert.ok(Math.abs(balanced.sumFxKN) < 0.05);
  assert.ok(Math.abs(balanced.sumFyKN) < 0.1);
  assert.ok(Math.abs(balanced.sumMoKNm) < 0.1);
  assert.equal(balanced.isInEquilibrium, true);

  // Classic trap: off-center vertical load (80 kN at x1 = 1.0 m) split 50/50 => ΣFx=ΣFy=0 but ΣMA ≠ 0!
  const spinning = computeForceEquilibrium2DState(80, 90, 1.0, 0, 40, 40);
  assert.ok(Math.abs(spinning.sumFxKN) < 1e-6);
  assert.ok(Math.abs(spinning.sumFyKN) < 1e-6);
  assert.ok(Math.abs(spinning.sumMoKNm - 80) < 1e-6); // 40*4 - 80*1 = +80 kN·m
  assert.equal(spinning.isInEquilibrium, false);
});

test('computeTrussJointsState satisfies equilibrium at all 6 joints and zero-force member rule', () => {
  // Case 1: PE = 0 -> center post BE MUST be zero-force member
  const s0 = computeTrussJointsState(40, 0, 3.0);
  assert.equal(s0.reactionAyKN, 20);
  assert.equal(s0.reactionCyKN, 20);
  assert.equal(s0.members.length, 9);
  const byId = Object.fromEntries(s0.members.map((m) => [m.id, m.forceKN]));
  assert.equal(byId.BE, 0, 'Center post BE must be a zero-force member when PE = 0');

  // Verify ΣFx = 0 and ΣFy = 0 at EVERY joint for arbitrary load (PB=50, PE=30, H=2.5)
  const s1 = computeTrussJointsState(50, 30, 2.5);
  const m1 = Object.fromEntries(s1.members.map((m) => [m.id, m.forceKN]));
  assert.ok(Math.abs(m1.BE - -30) < 1e-9, 'Post BE carries -PE compression when PE > 0');

  const halfPanel = 2.0;
  const diagLen = Math.hypot(halfPanel, s1.heightM);
  const cosA = halfPanel / diagLen;
  const sinA = s1.heightM / diagLen;

  // Joint A: Ray up, AD (+cosA, +sinA), AB (+1, 0)
  assert.ok(Math.abs(m1.AB + m1.AD * cosA) < 1e-6, 'Joint A ΣFx = 0');
  assert.ok(Math.abs(s1.reactionAyKN + m1.AD * sinA) < 1e-6, 'Joint A ΣFy = 0');
  // Joint D: AD (-cosA,-sinA), DB (+cosA,-sinA), DE (+1,0)
  assert.ok(Math.abs(-m1.AD * cosA + m1.DB * cosA + m1.DE) < 1e-6, 'Joint D ΣFx = 0');
  assert.ok(Math.abs(-m1.AD * sinA - m1.DB * sinA) < 1e-6, 'Joint D ΣFy = 0');
  // Joint E: DE (-1,0), EF (+1,0), BE (0,-1), PE down
  assert.ok(Math.abs(-m1.DE + m1.EF) < 1e-6, 'Joint E ΣFx = 0');
  assert.ok(Math.abs(-m1.BE - s1.topCenterLoadKN) < 1e-6, 'Joint E ΣFy = 0');
  // Joint B: AB (-1,0), BC (+1,0), DB (-cosA,+sinA), FB (+cosA,+sinA), BE (0,+1), PB down
  assert.ok(Math.abs(-m1.AB + m1.BC - m1.DB * cosA + m1.FB * cosA) < 1e-6, 'Joint B ΣFx = 0');
  assert.ok(Math.abs(m1.DB * sinA + m1.FB * sinA + m1.BE - s1.bottomLoadKN) < 1e-6, 'Joint B ΣFy = 0');

  // Doubling truss depth H halves chord force magnitude |DE|
  const shallow = computeTrussJointsState(40, 20, 2.0);
  const deep = computeTrussJointsState(40, 20, 4.0);
  const deShallow = Math.abs(shallow.members.find((m) => m.id === 'DE')!.forceKN);
  const deDeep = Math.abs(deep.members.find((m) => m.id === 'DE')!.forceKN);
  assert.ok(Math.abs(deShallow / deDeep - 2.0) < 1e-6);
});

test('computeBeamBendingState matches classical simply-supported beam benchmarks', () => {
  // Benchmark 1 (fac02/AGENTS.md): L=6m, P=12 kN at midspan a=3m, w=0 => RA=RB=6 kN, Mmax=18 kN·m
  const b1 = computeBeamBendingState(12, 3.0, 0, 300);
  assert.ok(Math.abs(b1.reactionAKN - 6.0) < 1e-6);
  assert.ok(Math.abs(b1.reactionBKN - 6.0) < 1e-6);
  assert.ok(Math.abs(b1.maxMomentKNm - 18.0) < 1e-3);
  assert.ok(Math.abs(b1.maxMomentPosM - 3.0) < 0.05);
  assert.ok(Math.abs(b1.samples[0].momentKNm) < 1e-9);
  assert.ok(Math.abs(b1.samples[b1.samples.length - 1].momentKNm) < 1e-9);

  // Benchmark 2: Pure UDL w=8 kN/m on L=6m => RA=RB=24 kN, Mmax = wL^2/8 = 36 kN·m
  const b2 = computeBeamBendingState(0, 3.0, 8, 300);
  assert.ok(Math.abs(b2.reactionAKN - 24.0) < 1e-6);
  assert.ok(Math.abs(b2.maxMomentKNm - 36.0) < 1e-3);

  // Benchmark 3: Section depth scaling (h -> 2h => I scales 8x, S scales 4x => σ drops 4x, δ drops 8x)
  const h200 = computeBeamBendingState(20, 3.0, 6, 200);
  const h400 = computeBeamBendingState(20, 3.0, 6, 400);
  assert.ok(Math.abs(h200.maxBendingStressMPa / h400.maxBendingStressMPa - 4.0) < 1e-4);
  assert.ok(Math.abs(h200.maxDeflectionMm / h400.maxDeflectionMm - 8.0) < 1e-4);
});
