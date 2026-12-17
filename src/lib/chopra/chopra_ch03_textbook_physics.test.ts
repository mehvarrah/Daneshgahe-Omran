import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import {
  computeCoulombHarmonicApprox,
  computeFourierSeries,
  computeHalfPowerBandwidth,
  computeHarmonicMetrics,
  computePeriodicSDOFResponse,
  computeRateIndependentResponse,
  computeResonancePeak,
  computeVibrationGenerator,
  computeViscousCycleEnergy,
  evalExactPeriodicWave,
  simulateHarmonicTimeHistory,
  simulateViscousVsCoulomb,
} from './chopra_ch03_textbook_physics';
import {
  CH03_ANIMATION_STORYBOARDS,
  CH03_CONCEPT_CARDS,
  CH03_DERIVATIONS,
  CH03_DIAGRAM_SPECS,
  CH03_EDITION_PROVENANCE,
} from '../../data/faculties/fac07/chopra_ch03_textbook_core';
import {
  CH03_ASSESSMENT_PROBLEMS,
  CH03_FORMULA_SHEET,
  CH03_MISCONCEPTIONS,
  CH03_REFERENCE_TABLES,
  CH03_SEISMIC_BRIDGE,
  CH03_WORKED_EXAMPLES,
} from '../../data/faculties/fac07/chopra_ch03_textbook_practice';

const PERSIAN_RE = /[\u0600-\u06FF]/;

function assertValidLatex(expr: string, context: string) {
  assert.ok(expr.trim().length > 0, `Empty LaTeX in ${context}`);
  assert.equal(
    PERSIAN_RE.test(expr),
    false,
    `Persian characters found inside LaTeX in ${context}: ${expr}`
  );
  const html = katex.renderToString(expr, { throwOnError: true, strict: 'ignore' });
  assert.ok(html.includes('katex'), `KaTeX did not render in ${context}`);
}

function assertValidProseMath(text: string, context: string) {
  // Strip escaped \$ if any, then split by $...$
  const parts = text.split('$');
  assert.equal(
    parts.length % 2,
    1,
    `Unmatched '$' delimiter in ${context}: ${text.slice(0, 120)}`
  );
  for (let i = 1; i < parts.length; i += 2) {
    assertValidLatex(parts[i], `${context} inline #${(i + 1) / 2}`);
  }
}

describe('Chopra Chapter 3 Physics & Math Kernel', () => {
  it('computes exact R_d, R_v, R_a and four-quadrant atan2 phase across regimes', () => {
    const sub = computeHarmonicMetrics(0.4, 0.1);
    assert.ok(sub.Rd > 1.1 && sub.Rd < 1.25);
    assert.ok(sub.phaseDeg > 0 && sub.phaseDeg < 20);

    const res = computeHarmonicMetrics(1.0, 0.05);
    assert.ok(Math.abs(res.Rd - 10) < 1e-9);
    assert.ok(Math.abs(res.Rv - 10) < 1e-9);
    assert.ok(Math.abs(res.Ra - 10) < 1e-9);
    assert.ok(Math.abs(res.phaseDeg - 90) < 1e-9);

    const sup = computeHarmonicMetrics(2.0, 0.1);
    assert.ok(sup.phaseDeg > 165 && sup.phaseDeg < 180, `Expected >165 deg for r=2, got ${sup.phaseDeg}`);
  });

  it('computes exact resonance peak r_peak = sqrt(1 - 2ζ²) and disappears for ζ ≥ 1/√2', () => {
    const pLow = computeResonancePeak(0.1);
    assert.equal(pLow.hasPeak, true);
    assert.ok(Math.abs(pLow.rPeak - Math.sqrt(0.98)) < 1e-12);
    assert.ok(pLow.RdMax > pLow.RdAtR1);

    const pHigh = computeResonancePeak(0.75);
    assert.equal(pHigh.hasPeak, false);
    assert.equal(pHigh.RdMax, 1);
  });

  it('models exact undamped linear resonance growth u/u_st = 0.5*(sin(ω_n t) - ω_n t cos(ω_n t))', () => {
    const omegaN = 4;
    const samples = simulateHarmonicTimeHistory({
      omegaN,
      r: 1.0,
      zeta: 0.0,
      duration: 10,
      steps: 200,
    });
    const last = samples[samples.length - 1];
    const expected = 0.5 * (Math.sin(40) - 40 * Math.cos(40));
    assert.ok(Math.abs(last.uTotal - expected) < 1e-9);
    // Amplitude envelope must grow unboundedly well past 15
    const peak = Math.max(...samples.map((s) => Math.abs(s.uTotal)));
    assert.ok(peak > 18, `Expected unbounded linear resonance growth > 18, got ${peak}`);
  });

  it('verifies universal force transmissibility crossover T_F(√2, ζ) === 1 and high-r damping paradox', () => {
    for (const zeta of [0.02, 0.1, 0.35, 0.7]) {
      const cross = computeHarmonicMetrics(Math.SQRT2, zeta);
      assert.ok(Math.abs(cross.transmissibilityF - 1) < 1e-9, `T_F(√2, ${zeta}) = ${cross.transmissibilityF}`);
    }
    const lowDamp = computeHarmonicMetrics(3.0, 0.05).transmissibilityF;
    const highDamp = computeHarmonicMetrics(3.0, 0.4).transmissibilityF;
    assert.ok(lowDamp < 1 && highDamp < 1);
    assert.ok(highDamp > lowDamp, 'For r > √2, increasing damping MUST increase force transmissibility');
  });

  it('computes vibration generator centrifugal force and Half-Power Bandwidth accuracy', () => {
    const gen = computeVibrationGenerator({
      totalMassKg: 2000,
      eccentricMassKg: 20,
      eccentricityM: 0.1,
      stiffnessNm: 200000,
      zeta: 0.05,
      omegaRadS: 10, // ω_n = 10 => r = 1
    });
    assert.ok(Math.abs(gen.forceAmplitudeN - 200) < 1e-9);
    assert.ok(Math.abs(gen.r - 1) < 1e-9);
    assert.ok(Math.abs(gen.dispAmplitudeM - 0.01) < 1e-9);

    const hp = computeHalfPowerBandwidth(10, 0.05);
    assert.ok(Math.abs(hp.zetaEstimatedApprox - 0.05) < 0.001);
  });

  it('verifies viscous energy dissipation, rate-independent damping, and Coulomb unbounded resonance criterion', () => {
    const en = computeViscousCycleEnergy({ k: 1000, c: 20, omega: 10, omegaN: 10, amplitudeU: 0.1 });
    assert.ok(Math.abs(en.energyPerCycleJ - Math.PI * 20 * 10 * 0.01) < 1e-9);
    assert.ok(Math.abs(en.equivalentZetaAtResonance - 0.1) < 1e-9);

    const hyst = computeRateIndependentResponse(1.0, 0.1);
    assert.ok(Math.abs(hyst.Rd - 10) < 1e-9);
    assert.ok(Math.abs(hyst.phaseDeg - 90) < 1e-9);

    const unbounded = computeCoulombHarmonicApprox({ r: 1.0, forceRatioFrictionToF0: 0.5, uStatic: 0.1 });
    assert.equal(unbounded.unboundedAtResonance, true);
    assert.equal(unbounded.steadyStateAmplitude, Number.POSITIVE_INFINITY);

    const bounded = computeCoulombHarmonicApprox({ r: 1.0, forceRatioFrictionToF0: 0.85, uStatic: 0.1 });
    assert.equal(bounded.unboundedAtResonance, false);

    const rk4 = simulateViscousVsCoulomb({
      m: 10,
      k: 1000,
      zeta: 0.1,
      frictionForceN: 30,
      F0: 100,
      omega: 10,
      duration: 4,
      steps: 100,
    });
    assert.equal(rk4.length, 101);
    assert.ok(rk4.every((s) => Number.isFinite(s.uViscous) && Number.isFinite(s.uCoulomb)));
  });

  it('computes exact Fourier series and detects 3rd-harmonic periodic resonance at r₁ = 1/3', () => {
    const sq = computeFourierSeries('square', 10, 5);
    assert.equal(sq.a0, 0);
    assert.ok(Math.abs(sq.terms[0].bn - 40 / Math.PI) < 1e-9);
    assert.equal(sq.terms[1].bn, 0);
    assert.ok(Math.abs(sq.terms[2].bn - 40 / (3 * Math.PI)) < 1e-9);
    assert.equal(evalExactPeriodicWave('square', 10, Math.PI / 2), 10);
    assert.equal(evalExactPeriodicWave('square', 10, (3 * Math.PI) / 2), -10);

    const resp = computePeriodicSDOFResponse({
      kind: 'square',
      P0: 10,
      k: 10,
      zeta: 0.05,
      r1: 1 / 3,
      maxHarmonic: 7,
      samples: 80,
    });
    const h1 = resp.harmonicResponses[0];
    const h3 = resp.harmonicResponses[2];
    assert.ok(Math.abs(h3.rn - 1) < 1e-9);
    assert.ok(Math.abs(h3.Rd - 10) < 1e-9);
    assert.ok(h3.dispAmp > h1.dispAmp * 2, '3rd harmonic must dominate total displacement at r1 = 1/3!');
  });
});

describe('Chopra Chapter 3 Content Completeness & Strict KaTeX Integrity', () => {
  it('meets all deliverable counts from the Chapter 3 syllabus brief', () => {
    const partsCovered = new Set(CH03_CONCEPT_CARDS.map((c) => c.part));
    assert.equal(partsCovered.size, 14, 'All 14 monograph parts must have concept cards');
    assert.equal(CH03_DERIVATIONS.length, 10);
    assert.equal(CH03_DIAGRAM_SPECS.length, 17);
    assert.equal(CH03_ANIMATION_STORYBOARDS.length, 13);
    assert.equal(CH03_REFERENCE_TABLES.length, 10);
    assert.equal(CH03_WORKED_EXAMPLES.length, 12);
    assert.equal(CH03_SEISMIC_BRIDGE.length, 8);
    assert.equal(CH03_MISCONCEPTIONS.length, 12);
    assert.equal(CH03_ASSESSMENT_PROBLEMS.length, 5);
    assert.ok(CH03_WORKED_EXAMPLES.some((e) => e.isHypotheticalLabData), 'Hypothetical lab example must be explicitly flagged');
  });

  it('validates 100% of display and inline KaTeX formulas across core & practice data modules', () => {
    assertValidProseMath(CH03_EDITION_PROVENANCE.differencesFa, 'provenance.differencesFa');
    assertValidProseMath(CH03_EDITION_PROVENANCE.differencesEn, 'provenance.differencesEn');
    for (const s of CH03_EDITION_PROVENANCE.subsections) {
      assertValidProseMath(s.noteFa, `sub.${s.sec}.noteFa`);
      assertValidProseMath(s.noteEn, `sub.${s.sec}.noteEn`);
    }

    for (const c of CH03_CONCEPT_CARDS) {
      assertValidProseMath(c.titleFa, `${c.id}.titleFa`);
      assertValidProseMath(c.titleEn, `${c.id}.titleEn`);
      assertValidProseMath(c.bodyFa, `${c.id}.bodyFa`);
      assertValidProseMath(c.bodyEn, `${c.id}.bodyEn`);
      assertValidProseMath(c.keyTakeawayFa, `${c.id}.keyTakeawayFa`);
      assertValidProseMath(c.keyTakeawayEn, `${c.id}.keyTakeawayEn`);
    }

    for (const d of CH03_DERIVATIONS) {
      assertValidProseMath(d.titleFa, `${d.id}.titleFa`);
      assertValidProseMath(d.titleEn, `${d.id}.titleEn`);
      assertValidProseMath(d.physicalConceptFa, `${d.id}.physFa`);
      assertValidProseMath(d.physicalConceptEn, `${d.id}.physEn`);
      assertValidLatex(d.finalResultTex, `${d.id}.finalResultTex`);
      assertValidProseMath(d.limitationsFa, `${d.id}.limFa`);
      assertValidProseMath(d.limitationsEn, `${d.id}.limEn`);
      d.assumptionsFa.forEach((a, i) => assertValidProseMath(a, `${d.id}.aFa[${i}]`));
      d.assumptionsEn.forEach((a, i) => assertValidProseMath(a, `${d.id}.aEn[${i}]`));
      d.steps.forEach((st, i) => {
        assertValidProseMath(st.labelFa, `${d.id}.step[${i}].labelFa`);
        assertValidProseMath(st.labelEn, `${d.id}.step[${i}].labelEn`);
        assertValidLatex(st.tex, `${d.id}.step[${i}].tex`);
      });
      d.parameters.forEach((p, i) => {
        assertValidLatex(p.symbolTex, `${d.id}.param[${i}].symbolTex`);
        assertValidProseMath(p.meaningFa, `${d.id}.param[${i}].meaningFa`);
        assertValidProseMath(p.meaningEn, `${d.id}.param[${i}].meaningEn`);
      });
    }

    for (const fig of CH03_DIAGRAM_SPECS) {
      assertValidProseMath(fig.titleFa, `${fig.id}.titleFa`);
      assertValidProseMath(fig.titleEn, `${fig.id}.titleEn`);
      assertValidProseMath(fig.captionFa, `${fig.id}.captionFa`);
      assertValidProseMath(fig.captionEn, `${fig.id}.captionEn`);
      assertValidProseMath(fig.educationalGoalFa, `${fig.id}.goalFa`);
      assertValidProseMath(fig.educationalGoalEn, `${fig.id}.goalEn`);
      fig.componentsFa.forEach((c, i) => assertValidProseMath(c, `${fig.id}.cFa[${i}]`));
      fig.componentsEn.forEach((c, i) => assertValidProseMath(c, `${fig.id}.cEn[${i}]`));
    }

    for (const sb of CH03_ANIMATION_STORYBOARDS) {
      assertValidProseMath(sb.titleFa, `${sb.id}.titleFa`);
      assertValidProseMath(sb.titleEn, `${sb.id}.titleEn`);
      assertValidProseMath(sb.objectiveFa, `${sb.id}.objFa`);
      assertValidProseMath(sb.objectiveEn, `${sb.id}.objEn`);
      assertValidProseMath(sb.narrationFa, `${sb.id}.narFa`);
      assertValidProseMath(sb.narrationEn, `${sb.id}.narEn`);
      sb.sequenceFa.forEach((s, i) => assertValidProseMath(s, `${sb.id}.seqFa[${i}]`));
      sb.sequenceEn.forEach((s, i) => assertValidProseMath(s, `${sb.id}.seqEn[${i}]`));
    }

    for (const tbl of CH03_REFERENCE_TABLES) {
      assertValidProseMath(tbl.titleFa, `${tbl.id}.titleFa`);
      assertValidProseMath(tbl.titleEn, `${tbl.id}.titleEn`);
      tbl.headersFa.forEach((h, i) => assertValidProseMath(h, `${tbl.id}.hFa[${i}]`));
      tbl.headersEn.forEach((h, i) => assertValidProseMath(h, `${tbl.id}.hEn[${i}]`));
      tbl.rows.forEach((r, ri) => {
        r.cellsFa.forEach((c, ci) => assertValidProseMath(c, `${tbl.id}.r[${ri}].fa[${ci}]`));
        r.cellsEn.forEach((c, ci) => assertValidProseMath(c, `${tbl.id}.r[${ri}].en[${ci}]`));
      });
    }

    for (const ex of CH03_WORKED_EXAMPLES) {
      assertValidProseMath(ex.titleFa, `${ex.id}.titleFa`);
      assertValidProseMath(ex.titleEn, `${ex.id}.titleEn`);
      assertValidProseMath(ex.problemStatementFa, `${ex.id}.probFa`);
      assertValidProseMath(ex.problemStatementEn, `${ex.id}.probEn`);
      assertValidLatex(ex.equationsTex, `${ex.id}.equationsTex`);
      assertValidProseMath(ex.finalAnswerFa, `${ex.id}.ansFa`);
      assertValidProseMath(ex.finalAnswerEn, `${ex.id}.ansEn`);
      assertValidProseMath(ex.interpretationFa, `${ex.id}.intFa`);
      assertValidProseMath(ex.interpretationEn, `${ex.id}.intEn`);
      ex.steps.forEach((st, i) => {
        assertValidProseMath(st.titleFa, `${ex.id}.st[${i}].fa`);
        assertValidProseMath(st.titleEn, `${ex.id}.st[${i}].en`);
        assertValidLatex(st.tex, `${ex.id}.st[${i}].tex`);
      });
    }

    for (const s of CH03_SEISMIC_BRIDGE) {
      assertValidProseMath(s.questionFa, `${s.id}.qFa`);
      assertValidProseMath(s.questionEn, `${s.id}.qEn`);
      assertValidProseMath(s.answerFa, `${s.id}.aFa`);
      assertValidProseMath(s.answerEn, `${s.id}.aEn`);
      assertValidProseMath(s.caveatFa, `${s.id}.cFa`);
      assertValidProseMath(s.caveatEn, `${s.id}.cEn`);
      assertValidLatex(s.keyEquationTex, `${s.id}.eq`);
    }

    for (const m of CH03_MISCONCEPTIONS) {
      assertValidProseMath(m.titleFa, `${m.id}.tFa`);
      assertValidProseMath(m.titleEn, `${m.id}.tEn`);
      assertValidProseMath(m.wrongFa, `${m.id}.wFa`);
      assertValidProseMath(m.wrongEn, `${m.id}.wEn`);
      assertValidProseMath(m.correctFa, `${m.id}.cFa`);
      assertValidProseMath(m.correctEn, `${m.id}.cEn`);
      assertValidProseMath(m.exampleFa, `${m.id}.eFa`);
      assertValidProseMath(m.exampleEn, `${m.id}.eEn`);
      assertValidProseMath(m.preventionFa, `${m.id}.pFa`);
      assertValidProseMath(m.preventionEn, `${m.id}.pEn`);
    }

    for (const f of CH03_FORMULA_SHEET) {
      assertValidProseMath(f.labelFa, `formula.${f.labelEn}.fa`);
      assertValidProseMath(f.labelEn, `formula.${f.labelEn}.en`);
      assertValidLatex(f.tex, `formula.${f.labelEn}.tex`);
      assertValidProseMath(f.scopeFa, `formula.${f.labelEn}.scopeFa`);
      assertValidProseMath(f.scopeEn, `formula.${f.labelEn}.scopeEn`);
    }

    for (const p of CH03_ASSESSMENT_PROBLEMS) {
      assertValidProseMath(p.promptFa, `${p.id}.pFa`);
      assertValidProseMath(p.promptEn, `${p.id}.pEn`);
      assertValidProseMath(p.solutionFa, `${p.id}.sFa`);
      assertValidProseMath(p.solutionEn, `${p.id}.sEn`);
      assertValidLatex(p.solutionTex, `${p.id}.sTex`);
    }
  });
});
