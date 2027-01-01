import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  AUTO_PRESENTATIONS,
  AUTO_PRESENTATION_ORDER,
  RELATED_AUTO_PRESENTATION_LINKS,
  STAGE_CUE_SEQUENCE,
  TRUSS_MEMBER_TABLE_ORDER,
  computeBeamBendingState,
  computeDerivativeState,
  computeForceEquilibrium2DState,
  computeIntegralRiemannState,
  computeLimitContinuityState,
  computeStaticsEquilibriumState,
  computeStressStrainState,
  computeTrussJointFbd,
  computeTrussJointsState,
  computeWatchdogTimeoutMs,
  evaluateStageKeyframes,
  getAutoPresentationForChapter,
  getAutoPresentationForLesson,
  getRelatedAutoPresentationLink,
  resolveStageAudioUrls,
  resolveStageCue,
} from './auto_presentation';

const PILOT_FIVE_STAGE_IDS = ['f12_b2', 'f1_statics_basics', 'f1_stress_strain'] as const;
const NEW_NINE_STAGE_IDS = [
  'f12_b1',
  'f12_b5',
  'f1_equilibrium',
  'f1_trusses',
  'f1_bending',
] as const;

test('Catalog preserves 3 pilot 5-stage decks and binds all 5 manifest 9-stage decks', () => {
  const expectedOrder = [...PILOT_FIVE_STAGE_IDS, ...NEW_NINE_STAGE_IDS];
  assert.deepEqual(
    AUTO_PRESENTATIONS.map((deck) => deck.lessonId),
    expectedOrder
  );
  assert.deepEqual(AUTO_PRESENTATION_ORDER, expectedOrder);

  for (const deck of AUTO_PRESENTATIONS) {
    const isPilot = (PILOT_FIVE_STAGE_IDS as readonly string[]).includes(deck.lessonId);
    const expectedStages = isPilot ? 5 : 9;
    assert.equal(
      deck.stages.length,
      expectedStages,
      `${deck.lessonId} must have exactly ${expectedStages} stages`
    );
    assert.ok(deck.simulatorKind.length > 0, `${deck.lessonId} must declare simulatorKind`);

    deck.stages.forEach((stage, idx) => {
      assert.equal(stage.index, idx + 1);
      assert.equal(stage.id, `stage-0${idx + 1}`);
      assert.equal(stage.preset.kind, deck.simulatorKind);
      assert.ok(stage.titleFa.trim().length > 4, `${deck.lessonId} stage ${idx + 1} needs Persian title`);
      assert.ok(stage.analogyFa.trim().length > 20, `${deck.lessonId} stage ${idx + 1} needs Persian analogy`);
      assert.ok(stage.formulaLatex.trim().length > 3, `${deck.lessonId} stage ${idx + 1} needs formula`);
      assert.ok(stage.estimatedDurationSec >= 10, `${deck.lessonId} stage ${idx + 1} needs realistic duration`);
      if (!isPilot) {
        assert.ok(
          (stage.narrationScriptFa ?? '').trim().length >= 150,
          `${deck.lessonId} stage ${idx + 1} must embed full manifest Persian narration text`
        );
      }
    });
  }
});

test('Audio paths match pilot .wav layout and manifest .mp3 layout via jsDelivr + GitHub Raw', () => {
  const expectedSpec: Record<string, { prefix: string; ext: '.wav' | '.mp3' }> = {
    f12_b2: { prefix: 'presentation/fac12-math/f12_b2', ext: '.wav' },
    f1_statics_basics: { prefix: 'presentation/fac01-statics/f1_statics_basics', ext: '.wav' },
    f1_stress_strain: { prefix: 'presentation/fac01-statics/f1_stress_strain', ext: '.wav' },
    f12_b1: { prefix: 'presentation/fac12-math/f12_b1', ext: '.mp3' },
    f12_b5: { prefix: 'presentation/fac12-math/f12_b5', ext: '.mp3' },
    f1_equilibrium: { prefix: 'presentation/fac01-statics/f1_equilibrium', ext: '.mp3' },
    f1_trusses: { prefix: 'presentation/fac01-statics/f1_trusses', ext: '.mp3' },
    f1_bending: { prefix: 'presentation/fac01-statics/f1_bending', ext: '.mp3' },
  };

  for (const deck of AUTO_PRESENTATIONS) {
    const spec = expectedSpec[deck.lessonId];
    assert.ok(spec, `Missing audio spec for ${deck.lessonId}`);
    deck.stages.forEach((stage, idx) => {
      const expectedPath = `${spec.prefix}/stage-0${idx + 1}${spec.ext}`;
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

test('Lesson, chapter, and companion cross-link lookups bind all 8 decks cleanly', () => {
  assert.equal(getAutoPresentationForLesson('f12_b2')?.simulatorKind, 'derivative');
  assert.equal(getAutoPresentationForLesson('f1_statics_basics')?.simulatorKind, 'statics_equilibrium');
  assert.equal(getAutoPresentationForLesson('f1_stress_strain')?.simulatorKind, 'stress_strain');
  assert.equal(getAutoPresentationForLesson('f12_b1')?.simulatorKind, 'limit_continuity');
  assert.equal(getAutoPresentationForLesson('f12_b5')?.simulatorKind, 'integral_riemann');
  assert.equal(getAutoPresentationForLesson('f1_equilibrium')?.simulatorKind, 'force_equilibrium_2d');
  assert.equal(getAutoPresentationForLesson('f1_trusses')?.simulatorKind, 'truss_joints');
  assert.equal(getAutoPresentationForLesson('f1_bending')?.simulatorKind, 'beam_bending');
  assert.equal(getAutoPresentationForLesson('unknown_lesson'), null);

  assert.equal(getAutoPresentationForChapter('ch01')?.lessonId, 'f1_stress_strain');
  assert.equal(getAutoPresentationForChapter('ch08')?.lessonId, 'f1_bending');
  assert.equal(getAutoPresentationForChapter('ch02'), null);

  assert.ok(RELATED_AUTO_PRESENTATION_LINKS.length >= 4);
  assert.equal(getRelatedAutoPresentationLink('lesson', 'f12_b4')?.targetId, 'f12_b5');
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
      if (deck.lessonId === 'f1_trusses') {
        // Truss simulator sliders must remain strictly user-controlled across all narration ticks
        assert.deepEqual(start, stage.preset);
        assert.deepEqual(mid, stage.preset);
        assert.deepEqual(end, stage.preset);
      } else {
        const serializedChanged =
          JSON.stringify(start) !== JSON.stringify(mid) ||
          JSON.stringify(mid) !== JSON.stringify(end);
        assert.ok(serializedChanged, `${deck.lessonId}/${stage.id} keyframes must animate at least one control`);
      }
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

test('Pilot 3 solvers remain mathematically accurate', () => {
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

test('computeLimitContinuityState verifies continuous, removable, jump, infinite, and piecewise k=2 lock', () => {
  const cont = computeLimitContinuityState(0.4, 'continuous', 0.6, 0, 2.0, 0);
  assert.equal(cont.limitExists, true);
  assert.equal(cont.isContinuousAtC, true);
  assert.equal(cont.leftLimit, 2.0);
  assert.equal(cont.fc, 2.0);
  assert.equal(cont.piecewiseLocked, false);

  const locked = computeLimitContinuityState(0.4, 'continuous', 0.6, 0, 2.0, 2.0);
  assert.equal(locked.piecewiseLeftAt3, 7);
  assert.equal(locked.piecewiseRightAt3, 7);
  assert.equal(locked.piecewiseLocked, true);

  const rem = computeLimitContinuityState(0.2, 'removable', 0.6, 0, 2.0, 0);
  assert.equal(rem.limitExists, true);
  assert.equal(rem.isContinuousAtC, false);
  assert.equal(rem.fc, 0);

  const jump = computeLimitContinuityState(0.2, 'jump', 0.6, 0, 2.0, 0);
  assert.equal(jump.limitExists, false);
  assert.equal(jump.leftLimit, 1.5);
  assert.equal(jump.rightLimit, 3.5);

  const inf = computeLimitContinuityState(0.1, 'infinite', 0.6, 0, 2.0, 0);
  assert.equal(inf.limitExists, false);
  assert.equal(inf.fc, null);
  assert.ok((inf.fx ?? 0) > 50);
});

test('computeIntegralRiemannState verifies linear/parabolic/sinusoidal loads, convergence, and centroid x̄', () => {
  // Parabolic w(x) = 2x² on [0, 4]: exact = 2*64/3 = 42.6667 kN, first moment = 0.5*256 = 128 => x̄ = 3.0 m
  const left = computeIntegralRiemannState(4.0, 8, 'left', 'parabolic');
  const mid = computeIntegralRiemannState(4.0, 8, 'midpoint', 'parabolic');
  const right = computeIntegralRiemannState(4.0, 8, 'right', 'parabolic');
  const fine = computeIntegralRiemannState(4.0, 60, 'midpoint', 'parabolic');

  assert.ok(Math.abs(mid.exactIntegral - 128 / 3) < 1e-9);
  assert.ok(Math.abs(mid.centroidXM - 3.0) < 1e-9);
  assert.ok(left.riemannSum < left.exactIntegral);
  assert.ok(right.riemannSum > right.exactIntegral);
  assert.ok(mid.absError < left.absError);
  assert.ok(fine.absError < mid.absError);

  // Linear w(x) = 5x on [0, 4]: exact = 40 kN, centroid = 2/3 * 4 = 2.6667 m
  const lin = computeIntegralRiemannState(4.0, 16, 'midpoint', 'linear');
  assert.ok(Math.abs(lin.exactIntegral - 40) < 1e-9);
  assert.ok(Math.abs(lin.centroidXM - 8 / 3) < 1e-9);
});

test('computeForceEquilibrium2DState matches manifest Stage 5 6m beam example and detects manual unbalance', () => {
  // Manifest Stage 5: 6m beam, P=50 kN at 3-4-5 slope (atan(4/3) ≈ 53.13°), x = 2 m
  const deg345 = (Math.atan2(4, 3) * 180) / Math.PI;
  const ex = computeForceEquilibrium2DState(50, deg345, 2.0, 0, false);
  assert.ok(Math.abs(ex.fx1KN - 30) < 1e-6);
  assert.ok(Math.abs(ex.fy1DownKN - 40) < 1e-6);
  assert.ok(Math.abs(ex.axKN - -30) < 1e-6);
  assert.ok(Math.abs(ex.byKN - 40 / 3) < 1e-6);
  assert.ok(Math.abs(ex.ayKN - 80 / 3) < 1e-6);
  assert.ok(Math.abs(ex.sumMbCheckKNm) < 1e-6);
  assert.equal(ex.isInEquilibrium, true);

  // Manual wrong reactions -> unbalanced
  const wrong = computeForceEquilibrium2DState(50, deg345, 2.0, 0, true, -10, 20, 20);
  assert.equal(wrong.isInEquilibrium, false);
  assert.ok(Math.abs(wrong.sumMaKNm - 40) < 1e-6);
});

test('computeTrussJointsState matches manifest Stage 5/6 5-joint Warren truss & BD zero-force diagonals', () => {
  // Manifest Stage 5: P = 60 kN at C -> RAy=REy=30, AB=-10√13, AC=+20, BC=+10√13, BD=-40
  const sC = computeTrussJointsState(60, 'C', 7, 3, 5);
  assert.equal(sC.determinacyStatus, 'determinate');
  assert.equal(sC.reactionAyKN, 30);
  assert.equal(sC.reactionEyKN, 30);
  const mC = Object.fromEntries(sC.members.map((m) => [m.id, m.forceKN]));
  const tenRoot13 = 10 * Math.sqrt(13);
  assert.ok(Math.abs(mC.AB + tenRoot13) < 1e-6);
  assert.ok(Math.abs(mC.AC - 20) < 1e-6);
  assert.ok(Math.abs(mC.BC - tenRoot13) < 1e-6);
  assert.ok(Math.abs(mC.BD + 40) < 1e-6);
  assert.ok(Math.abs(mC.CD - tenRoot13) < 1e-6);
  assert.ok(Math.abs(mC.DE + tenRoot13) < 1e-6);
  assert.ok(Math.abs(mC.CE - 20) < 1e-6);

  // Asymmetric load at B (P = 80 kN): verify ΣFx = 0 and ΣFy = 0 at ALL 5 joints
  const sB = computeTrussJointsState(80, 'B', 7, 3, 5);
  const mB = Object.fromEntries(sB.members.map((m) => [m.id, m.forceKN]));
  const L = Math.sqrt(13);
  const c = 2 / L;
  const s = 3 / L;
  assert.ok(Math.abs(mB.AB * c + mB.AC) < 1e-6, 'Joint A ΣFx = 0');
  assert.ok(Math.abs(sB.reactionAyKN + mB.AB * s) < 1e-6, 'Joint A ΣFy = 0');
  assert.ok(Math.abs(-mB.AB * c + mB.BC * c + mB.BD) < 1e-6, 'Joint B ΣFx = 0');
  assert.ok(Math.abs(-80 - mB.AB * s - mB.BC * s) < 1e-6, 'Joint B ΣFy = 0');
  assert.ok(Math.abs(-mB.AC + mB.CE - mB.BC * c + mB.CD * c) < 1e-6, 'Joint C ΣFx = 0');
  assert.ok(Math.abs(mB.BC * s + mB.CD * s) < 1e-6, 'Joint C ΣFy = 0');

  // Symmetric top load BD: interior diagonals BC and CD MUST be exact zero-force members!
  const sBD = computeTrussJointsState(60, 'BD', 7, 3, 5);
  assert.deepEqual(sBD.zeroForceMemberIds, ['BC', 'CD']);
});

test('computeBeamBendingState matches manifest Stage 5/6 upright vs flat benchmarks and cantilever sign', () => {
  // Manifest Stage 5: UDL L=6m, w=12 kN/m, b=200mm, h=400mm => RA=RB=36 kN, Mmax=54 kN·m, σmax=10.125 MPa
  const upright = computeBeamBendingState('udl', 6, 12, 40, 200, 400);
  assert.ok(Math.abs(upright.reactionAKN - 36) < 1e-6);
  assert.ok(Math.abs(upright.maxAbsMomentKNm - 54) < 1e-3);
  assert.ok(Math.abs(upright.maxBendingStressMPa - 10.125) < 1e-4);

  // Manifest Stage 6: Flat 400×200 => I drops 4×, σmax doubles to 20.25 MPa!
  const flat = computeBeamBendingState('udl', 6, 12, 40, 400, 200);
  assert.ok(Math.abs(upright.inertiaMm4 / flat.inertiaMm4 - 4.0) < 1e-6);
  assert.ok(Math.abs(flat.maxBendingStressMPa - 20.25) < 1e-4);

  // Cantilever: L=4m, P=20 kN => RA=20 kN, M_A = -80 kN·m (negative hogging moment)
  const cant = computeBeamBendingState('cantilever', 4, 12, 20, 200, 400);
  assert.equal(cant.reactionAKN, 20);
  assert.equal(cant.fixedMomentAKNm, -80);
  assert.ok(cant.maxMomentSignedKNm < 0);
});

test('f1_trusses Step 4 exact P=60 kN @ C member table & Joint FBD equilibrium across all joints/cases', () => {
  const deck = getAutoPresentationForLesson('f1_trusses');
  assert.ok(deck, 'f1_trusses deck must exist');
  assert.equal(deck.stages.length, 9, 'f1_trusses must have exactly 9 steps');

  // Verify exact Gemini Step 4 table values at P = 60 kN, load at C
  const sim60C = computeTrussJointsState(60, 'C', 7, 3, 5);
  assert.equal(Number(sim60C.reactionAyKN.toFixed(1)), 30.0);
  assert.equal(Number(sim60C.reactionEyKN.toFixed(1)), 30.0);

  const expectedOrder = ['AB', 'AC', 'BC', 'BD', 'CD', 'CE', 'DE'];
  assert.deepEqual([...TRUSS_MEMBER_TABLE_ORDER], expectedOrder);

  const byId = Object.fromEntries(
    sim60C.members.map((m) => [m.id, Number(m.forceKN.toFixed(1))])
  );
  assert.deepEqual(
    expectedOrder.map((id) => [id, byId[id]]),
    [
      ['AB', -36.1],
      ['AC', 20.0],
      ['BC', 36.1],
      ['BD', -40.0],
      ['CD', 36.1],
      ['CE', 20.0],
      ['DE', -36.1],
    ]
  );

  // Verify Joint FBD equilibrium (ΣFx = 0, ΣFy = 0, maxResidual < 1e-9) at every joint for all 4 load cases
  for (const loadCase of ['C', 'B', 'D', 'BD'] as const) {
    const sim = computeTrussJointsState(60, loadCase, 7, 3, 5);
    for (const joint of ['A', 'B', 'C', 'D', 'E'] as const) {
      const fbd = computeTrussJointFbd(sim, joint);
      assert.ok(
        Math.abs(fbd.sumFxKN) < 1e-9,
        `Joint ${joint} (${loadCase}) ΣFx must be 0, got ${fbd.sumFxKN}`
      );
      assert.ok(
        Math.abs(fbd.sumFyKN) < 1e-9,
        `Joint ${joint} (${loadCase}) ΣFy must be 0, got ${fbd.sumFyKN}`
      );
      assert.ok(
        fbd.maxResidualKN < 1e-9,
        `Joint ${joint} (${loadCase}) maxResidual must be 0, got ${fbd.maxResidualKN}`
      );
    }
  }
});

test('f1_trusses player guard: zero page-scroll calls, zero bare focus(), and user-only Step 4 controls', () => {
  const playerPath = path.resolve(
    process.cwd(),
    'src/components/presentation/TrussPresentationPlayer.tsx'
  );
  const simPath = path.resolve(
    process.cwd(),
    'src/components/presentation/TrussStep4Simulator.tsx'
  );
  const playerSrc = fs.readFileSync(playerPath, 'utf8');
  const simSrc = fs.readFileSync(simPath, 'utf8');

  for (const [label, src] of [
    ['TrussPresentationPlayer.tsx', playerSrc],
    ['TrussStep4Simulator.tsx', simSrc],
  ] as const) {
    assert.equal(
      /scrollIntoView\s*\(/.test(src),
      false,
      `${label} must never call scrollIntoView()`
    );
    assert.equal(
      /window\.scroll(?:To|By)?\s*\(/.test(src),
      false,
      `${label} must never call window.scroll / window.scrollTo / window.scrollBy`
    );
    assert.equal(
      /\.focus\(\s*\)/.test(src),
      false,
      `${label} must never call .focus() without { preventScroll: true }`
    );
    assert.equal(
      /requestAnimationFrame\s*\(/.test(src),
      false,
      `${label} must not run RAF slider animation`
    );
  }

  // Step 4 simulator must have touch-none on its range slider and must NOT render m/r/j sliders
  assert.ok(simSrc.includes('touch-none'), 'Step 4 P slider must set touch-none');
  assert.equal(/setDetM|setDetR|setDetJ/.test(simSrc), false, 'Step 4 must not include m/r/j sliders');
  assert.ok(
    playerSrc.includes('const isStep4Simulator = activeStage.index === 4;'),
    'Interactive Warren truss simulator must only render in Step 4'
  );

  // Narration ticks must leave f1_trusses preset values strictly identical across t ∈ [0, 1]
  const deck = getAutoPresentationForLesson('f1_trusses')!;
  const step4Preset = deck.stages[3].preset;
  for (const t of [0, 0.15, 0.33, 0.5, 0.72, 1]) {
    assert.deepEqual(evaluateStageKeyframes(step4Preset, t), step4Preset);
  }
});

test('standard player guard: zero page-scroll calls and no keyframe-animated simulator presets', () => {
  const src = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/presentation/AutoPresentationPlayer.tsx'),
    'utf8'
  );
  assert.equal(/scrollIntoView\s*\(/.test(src), false, 'AutoPresentationPlayer.tsx must never call scrollIntoView()');
  assert.equal(
    /window\.scroll(?:To|By)?\s*\(/.test(src),
    false,
    'AutoPresentationPlayer.tsx must never call window.scroll / window.scrollTo / window.scrollBy'
  );
  assert.equal(
    /evaluateStageKeyframes/.test(src),
    false,
    'Standard player must not feed RAF keyframe-animated presets to the simulator; sliders are user-only'
  );
  assert.ok(src.includes('preset={stagePreset}'), 'Simulator must receive the static stage preset');
  assert.ok(src.includes('isAutoAnimating={false}'), 'Simulator auto-animation must stay off in the standard player');
});
