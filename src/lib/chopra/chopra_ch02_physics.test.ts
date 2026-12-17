import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import {
  computeCoulombStoppingSummary,
  computeInitialEnergy,
  computeSdofParams,
  computeUndampedAmplitudeAndPhase,
  evaluateCoulombFreeVibration,
  evaluateViscousFreeVibration,
  solveLogarithmicDecrement,
} from './chopra_ch02_physics';
import {
  CH02_ACADEMIC_REFERENCES,
  CH02_ANIMATION_STORYBOARDS,
  CH02_ASSESSMENT_PROBLEMS,
  CH02_DAMPING_REGIME_CARDS,
  CH02_DERIVATIONS,
  CH02_DIAGRAM_SPECS,
  CH02_EDITION_PROVENANCE,
  CH02_FORMULA_SHEET,
  CH02_MISCONCEPTIONS,
  CH02_PART1_CONCEPTS,
  CH02_REFERENCE_TABLES,
  CH02_SEISMIC_BRIDGE,
  CH02_WORKED_EXAMPLES,
} from '../../data/faculties/fac07/chopra_ch02_textbook_data';

test('undamped free vibration conserves mechanical energy exactly and matches Example 2.1', () => {
  const m = 60_000; // kg
  const k = 9_600_000; // N/m
  const params = computeSdofParams(m, k, 0);
  assert.equal(params.regime, 'undamped');
  assert.ok(Math.abs(params.omegaN - Math.sqrt(160)) < 1e-9);
  assert.ok(Math.abs(params.Tn - 0.496729) < 1e-4);

  const u0 = 0.018;
  const v0 = 0.24;
  const { amplitude, phaseDeg } = computeUndampedAmplitudeAndPhase(params.omegaN, u0, v0);
  assert.ok(Math.abs(amplitude - 0.02615) < 1e-4);
  assert.ok(Math.abs(phaseDeg - 46.5) < 0.2);

  const e0 = computeInitialEnergy(m, k, u0, v0);
  for (let i = 0; i <= 20; i++) {
    const t = (i / 20) * params.Tn * 2;
    const s = evaluateViscousFreeVibration(params, u0, v0, t);
    assert.ok(Math.abs(s.em - e0) < 1e-6, `Energy drift at t=${t}`);
    assert.ok(Math.abs(s.a + params.omegaN * params.omegaN * s.u) < 1e-6, 'ODE residual');
    assert.equal(s.ed, 0);
  }
});

test('all three viscous damping regimes satisfy exact ODE, monotonicity, and settling order', () => {
  const m = 20_000;
  const k = 3_200_000;
  const cCr = 2 * Math.sqrt(m * k);
  const u0 = 0.04;
  const v0 = 0;

  const under = computeSdofParams(m, k, 0.1 * cCr);
  const crit = computeSdofParams(m, k, 1.0 * cCr);
  const over = computeSdofParams(m, k, 2.0 * cCr);

  assert.equal(under.regime, 'underdamped');
  assert.equal(crit.regime, 'critical');
  assert.equal(over.regime, 'overdamped');

  // Verify exact ODE residual and non-negativity for critical & overdamped released from rest
  for (const p of [under, crit, over]) {
    for (let t = 0; t <= 1.5; t += 0.05) {
      const s = evaluateViscousFreeVibration(p, u0, v0, t);
      const residual = s.a + 2 * p.zeta * p.omegaN * s.v + p.omegaN * p.omegaN * s.u;
      assert.ok(Math.abs(residual) < 1e-6, `ODE residual failed for ${p.regime}`);
      if (p.regime !== 'underdamped') {
        assert.ok(s.u >= -1e-12, `${p.regime} must not overshoot zero from rest`);
      }
    }
  }

  // Verify Example Problem 4: critically damped at t = 0.25s -> 7.05 mm
  const sCrit025 = evaluateViscousFreeVibration(crit, 0.04, 0, 0.25);
  assert.ok(Math.abs(sCrit025.u * 1000 - 7.05) < 0.03);

  // Critical settles strictly faster than overdamped for t > 0
  const sOver025 = evaluateViscousFreeVibration(over, 0.04, 0, 0.25);
  assert.ok(sCrit025.u < sOver025.u, 'Critically damped must settle faster than overdamped');
});

test('logarithmic decrement solver matches Worked Example 2.2 accurately', () => {
  const res = solveLogarithmicDecrement(32.0, 6.4, 6, 4.5);
  assert.ok(Math.abs(res.Td - 0.75) < 1e-9);
  assert.ok(Math.abs(res.delta - 0.26824) < 1e-4);
  assert.ok(Math.abs(res.zetaExact - 0.04265) < 1e-4);
  assert.ok(Math.abs(res.Tn - 0.7493) < 1e-3);
});

test('Coulomb dry-friction solver preserves period Tn, linear decay 4*uF/cycle, and matches Example 2.4', () => {
  const m = 25_000;
  const k = 2_452_500;
  const muF = 0.04;
  const u0 = 0.042; // 42 mm

  const summary = computeCoulombStoppingSummary(m, k, muF, u0);
  assert.ok(Math.abs(summary.frictionForce - 9810) < 1e-6);
  assert.ok(Math.abs(summary.uF - 0.004) < 1e-9); // 4.0 mm
  assert.ok(Math.abs(summary.decayPerCycle - 0.016) < 1e-9); // 16 mm/cycle
  assert.equal(summary.activeHalfCycles, 5);
  assert.ok(Math.abs(summary.stopTime - 1.586) < 0.002);
  assert.ok(Math.abs(summary.permanentOffset - -0.002) < 1e-9); // -2.0 mm

  // Verify peak sequence at n * Tn / 2: +42, -34, +26, -18, +10, -2 mm
  const expectedPeaksMm = [42, -34, 26, -18, 10, -2];
  for (let n = 0; n < expectedPeaksMm.length; n++) {
    const sample = evaluateCoulombFreeVibration(m, k, muF, u0, n * (summary.Tn / 2));
    assert.ok(
      Math.abs(sample.u * 1000 - expectedPeaksMm[n]) < 1e-5,
      `Peak ${n} mismatch: got ${sample.u * 1000} mm, expected ${expectedPeaksMm[n]} mm`
    );
  }

  // Verify dead stop stays permanently locked after stopTime
  const afterStop = evaluateCoulombFreeVibration(m, k, muF, u0, summary.stopTime + 2.0);
  assert.equal(afterStop.stopped, true);
  assert.equal(afterStop.v, 0);
  assert.ok(Math.abs(afterStop.u - -0.002) < 1e-9);

  // Verify no motion if |u0| <= uF
  const stuck = computeCoulombStoppingSummary(m, k, muF, 0.003);
  assert.equal(stuck.activeHalfCycles, 0);
  assert.equal(stuck.stopTime, 0);
  assert.equal(stuck.permanentOffset, 0.003);
});

test('all Chopra Chapter 2 textbook data, tables, storyboards, and problems compile cleanly in KaTeX with zero raw underscore math', () => {
  assert.equal(CH02_DERIVATIONS.length, 4);
  assert.equal(CH02_DAMPING_REGIME_CARDS.length, 3);
  assert.equal(CH02_WORKED_EXAMPLES.length, 4);
  assert.equal(CH02_ANIMATION_STORYBOARDS.length, 5);
  assert.equal(CH02_DIAGRAM_SPECS.length, 7);
  assert.equal(CH02_REFERENCE_TABLES.length, 6);
  assert.equal(CH02_SEISMIC_BRIDGE.length, 5);
  assert.equal(CH02_MISCONCEPTIONS.length, 8);
  assert.equal(CH02_ASSESSMENT_PROBLEMS.length, 11);

  const inlineStrings: string[] = [
    CH02_EDITION_PROVENANCE.scopeFa,
    CH02_EDITION_PROVENANCE.scopeEn,
    CH02_EDITION_PROVENANCE.differencesFa,
    CH02_EDITION_PROVENANCE.differencesEn,
    ...CH02_ACADEMIC_REFERENCES.flatMap((r) => [r.roleFa, r.roleEn]),
    ...CH02_PART1_CONCEPTS.flatMap((p) => [p.titleFa, p.titleEn, p.bodyFa, p.bodyEn]),
    ...CH02_DERIVATIONS.flatMap((d) => [
      d.titleFa,
      d.titleEn,
      d.physicalConceptFa,
      d.physicalConceptEn,
      ...d.assumptionsFa,
      ...d.assumptionsEn,
      ...d.steps.flatMap((s) => [s.labelFa, s.labelEn]),
      ...d.parameters.flatMap((p) => [p.meaningFa, p.meaningEn]),
      d.limitationsFa,
      d.limitationsEn,
    ]),
    ...CH02_DAMPING_REGIME_CARDS.flatMap((c) => [
      c.titleFa,
      c.titleEn,
      c.physicsFa,
      c.physicsEn,
      c.comparisonFa,
      c.comparisonEn,
      c.structuralAppFa,
      c.structuralAppEn,
    ]),
    ...CH02_WORKED_EXAMPLES.flatMap((e) => [
      e.titleFa,
      e.titleEn,
      e.problemStatementFa,
      e.problemStatementEn,
      ...e.givenDataFa,
      ...e.givenDataEn,
      ...e.assumptionsFa,
      ...e.assumptionsEn,
      ...e.steps.flatMap((s) => [s.titleFa, s.titleEn]),
      e.finalAnswerFa,
      e.finalAnswerEn,
      e.interpretationFa,
      e.interpretationEn,
    ]),
    ...CH02_ANIMATION_STORYBOARDS.flatMap((a) => [
      a.titleFa,
      a.titleEn,
      a.learningObjectiveFa,
      a.learningObjectiveEn,
      a.initialViewFa,
      a.initialViewEn,
      ...a.eventSequenceFa,
      ...a.eventSequenceEn,
      a.structuralMotionFa,
      a.structuralMotionEn,
      a.synchronizedChartsFa,
      a.synchronizedChartsEn,
      a.narrationFa,
      a.narrationEn,
      ...a.keyScienceHighlightsFa,
      ...a.keyScienceHighlightsEn,
      ...a.keyframes.flatMap((k) => [k.descFa, k.descEn]),
    ]),
    ...CH02_DIAGRAM_SPECS.flatMap((d) => [
      d.titleFa,
      d.titleEn,
      d.explanationFa,
      d.explanationEn,
      ...d.componentsFa,
      ...d.componentsEn,
      d.learningGoalFa,
      d.learningGoalEn,
    ]),
    ...CH02_REFERENCE_TABLES.flatMap((t) => [
      t.titleFa,
      t.titleEn,
      ...t.headersFa,
      ...t.headersEn,
      ...t.rows.flatMap((r) => [...r.cellsFa, ...r.cellsEn]),
    ]),
    ...CH02_SEISMIC_BRIDGE.flatMap((s) => [s.questionFa, s.questionEn, s.explanationFa, s.explanationEn]),
    ...CH02_MISCONCEPTIONS.flatMap((m) => [
      m.topicFa,
      m.topicEn,
      m.misconceptionFa,
      m.misconceptionEn,
      m.correctionFa,
      m.correctionEn,
      m.miniExampleFa,
      m.miniExampleEn,
    ]),
    ...CH02_FORMULA_SHEET.flatMap((g) =>
      g.items.flatMap((i) => [i.nameFa, i.nameEn, i.noteFa, i.noteEn])
    ),
    ...CH02_ASSESSMENT_PROBLEMS.flatMap((p) => [
      p.promptFa,
      p.promptEn,
      p.solutionSummaryFa,
      p.solutionSummaryEn,
      ...(p.solutionSteps?.flatMap((s) => [s.labelFa, s.labelEn]) ?? []),
      p.finalAnswerFa ?? '',
      p.finalAnswerEn ?? '',
    ]),
  ];

  const displayTexExpressions: string[] = [
    ...CH02_DERIVATIONS.flatMap((d) => [
      d.governingTex,
      d.finalResultTex,
      ...d.steps.map((s) => s.tex),
      ...d.parameters.map((p) => p.symbolTex),
    ]),
    ...CH02_DAMPING_REGIME_CARDS.flatMap((c) => [c.conditionTex, c.responseTex]),
    ...CH02_WORKED_EXAMPLES.flatMap((e) => [e.equationsTex, ...e.steps.map((s) => s.tex)]),
    ...CH02_SEISMIC_BRIDGE.map((s) => s.keyRelationTex),
    ...CH02_FORMULA_SHEET.flatMap((g) => g.items.map((i) => i.tex)),
    ...CH02_ASSESSMENT_PROBLEMS.flatMap((p) => p.solutionSteps?.map((s) => s.tex) ?? []),
  ];

  let count = 0;
  for (const tex of displayTexExpressions) {
    count++;
    assert.doesNotThrow(
      () => katex.renderToString(tex, { displayMode: true, throwOnError: true, strict: false }),
      `Display KaTeX failed for: ${tex}`
    );
  }

  for (const str of inlineStrings) {
    const dollarRe = /\$([^$\n]+)\$/g;
    let m: RegExpExecArray | null;
    while ((m = dollarRe.exec(str)) !== null) {
      count++;
      assert.doesNotThrow(
        () => katex.renderToString(m![1], { throwOnError: true, strict: false }),
        `Inline KaTeX failed for: ${m[1]}`
      );
    }
    const outsideMath = str.replace(/\$(?:\\.|[^$\n\\])+\$/g, '');
    assert.equal(
      /[A-Za-zωζβρ]_[A-Za-z0-9{]/.test(outsideMath),
      false,
      `Raw un-delimited underscore math found outside $...$: ${outsideMath}`
    );
  }

  assert.ok(count >= 250, `Expected comprehensive KaTeX math coverage, got ${count}`);
});
