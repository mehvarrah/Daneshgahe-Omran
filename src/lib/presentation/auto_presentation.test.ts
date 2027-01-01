import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTO_PRESENTATIONS,
  AUTO_PRESENTATION_ORDER,
  computeDerivativeState,
  computeStaticsEquilibriumState,
  computeStressStrainState,
  computeWatchdogTimeoutMs,
  getAutoPresentationForChapter,
  getAutoPresentationForLesson,
  resolveStageAudioUrls,
} from './auto_presentation';

test('Auto-presentation catalog defines the 3 beginner lessons in exact requested order with 5 stages each', () => {
  assert.deepEqual(
    AUTO_PRESENTATIONS.map((deck) => deck.lessonId),
    ['f12_b2', 'f1_statics_basics', 'f1_stress_strain']
  );
  assert.deepEqual(AUTO_PRESENTATION_ORDER, ['f12_b2', 'f1_statics_basics', 'f1_stress_strain']);

  for (const deck of AUTO_PRESENTATIONS) {
    assert.equal(deck.stages.length, 5, `${deck.lessonId} must have exactly 5 stages`);
    deck.stages.forEach((stage, idx) => {
      assert.equal(stage.index, idx + 1);
      assert.equal(stage.id, `stage-0${idx + 1}`);
      assert.ok(stage.analogyFa.trim().length > 20, `${deck.lessonId} stage ${idx + 1} needs Persian analogy`);
      assert.ok(stage.formulaLatex.trim().length > 3, `${deck.lessonId} stage ${idx + 1} needs formula`);
      assert.ok(stage.estimatedDurationSec >= 10, `${deck.lessonId} stage ${idx + 1} needs realistic duration`);
    });
  }
});

test('Audio paths match media repo layout and resolve to jsDelivr primary + GitHub Raw fallback', () => {
  const expectedPrefixes: Record<string, string> = {
    f12_b2: 'presentation/fac12-math/f12_b2',
    f1_statics_basics: 'presentation/fac01-statics/f1_statics_basics',
    f1_stress_strain: 'presentation/fac01-statics/f1_stress_strain',
  };

  for (const deck of AUTO_PRESENTATIONS) {
    const prefix = expectedPrefixes[deck.lessonId];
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

test('Lesson and chapter lookups resolve correctly without leaking unrelated IDs', () => {
  assert.equal(getAutoPresentationForLesson('f12_b2')?.simulatorKind, 'derivative');
  assert.equal(getAutoPresentationForLesson('f1_statics_basics')?.simulatorKind, 'statics_equilibrium');
  assert.equal(getAutoPresentationForLesson('f1_stress_strain')?.simulatorKind, 'stress_strain');
  assert.equal(getAutoPresentationForLesson('unknown_lesson'), null);

  assert.equal(getAutoPresentationForChapter('ch01')?.lessonId, 'f1_stress_strain');
  assert.equal(getAutoPresentationForChapter('ch02'), null);
});

test('computeWatchdogTimeoutMs guards against stalled audio ended events and bounds timers safely', () => {
  // Known audio duration (15s) from start -> 15 + 2.5s grace = 17500 ms
  assert.equal(computeWatchdogTimeoutMs(15, 20, 0, true), 17_500);
  // Mid-track resume at 10s of 15s -> 5 + 2.5s grace = 7500 ms
  assert.equal(computeWatchdogTimeoutMs(15, 20, 10, true), 7_500);
  // Unknown / NaN duration falls back to estimated duration (18s) + 2.5s grace
  assert.equal(computeWatchdogTimeoutMs(Number.NaN, 18, 0, true), 20_500);
  // Visual fallback timer (audio unavailable) uses tight 0.25s buffer
  assert.equal(computeWatchdogTimeoutMs(null, 12, 0, false), 12_250);
  // Clamps to [2000, 180000]
  assert.equal(computeWatchdogTimeoutMs(0.1, 0.2, 0, false), 2_000);
  assert.equal(computeWatchdogTimeoutMs(999, 20, 0, true), 180_000);
});

test('computeDerivativeState verifies tangent slope 2x and secant convergence on y = x²', () => {
  const s = computeDerivativeState(1.5, 0.1);
  assert.equal(s.y0, 2.25);
  assert.equal(s.tangentSlope, 3.0);
  assert.ok(Math.abs(s.secantSlope - 3.1) < 1e-9);
  assert.equal(s.isCriticalPoint, false);

  const vertex = computeDerivativeState(0, 0.05);
  assert.equal(vertex.tangentSlope, 0);
  assert.equal(vertex.isCriticalPoint, true);
});

test('computeStaticsEquilibriumState resolves components and detects horizontal equilibrium', () => {
  const balanced = computeStaticsEquilibriumState(100, 60, 50, 2);
  assert.ok(Math.abs(balanced.fx1 - 50) < 1e-6);
  assert.ok(Math.abs(balanced.fy1 - 86.60254) < 1e-3);
  assert.equal(balanced.isHorizontalBalanced, true);
  assert.equal(balanced.isFullyBalanced, false);

  const fullBalance = computeStaticsEquilibriumState(60, 0, 60, 2);
  assert.equal(fullBalance.isHorizontalBalanced, true);
  assert.equal(fullBalance.isFullyBalanced, true);
  assert.equal(fullBalance.momentKNm, 0);
});

test('computeStressStrainState verifies σ = P/A, Hooke elastic range, and yield transition', () => {
  // P = 100 kN, A = 10 cm² (1000 mm²) => σ = 100 MPa; E = 200 GPa => ε = 0.5‰, ΔL = 0.5 mm on 1 m bar
  const elastic = computeStressStrainState(100, 10, 200, 240);
  assert.equal(elastic.stressMPa, 100);
  assert.equal(elastic.regime, 'elastic');
  assert.ok(Math.abs(elastic.strainMilli - 0.5) < 1e-9);
  assert.ok(Math.abs(elastic.elongationMm - 0.5) < 1e-9);

  // P = 280 kN, A = 10 cm² => σ = 280 MPa > 240 MPa => plastic regime
  const plastic = computeStressStrainState(280, 10, 200, 240);
  assert.equal(plastic.stressMPa, 280);
  assert.equal(plastic.regime, 'plastic');
  assert.ok(plastic.strainMilli > plastic.yieldStrainMilli);
});
