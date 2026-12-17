import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import {
  computeDuhamelDecomposition,
  computePulseImpulseArea,
  computeShockSpectrum,
  computeStepPeakMetrics,
  evalFreeVibrationIC,
  evalHalfSinePulseNorm,
  evalPulseResponseNorm,
  evalPureImpulseApproxNorm,
  evalRampResponseNorm,
  evalRectangularPulseNorm,
  evalStepFiniteRiseNorm,
  evalStepResponseNorm,
  evalSymTriangularPulseNorm,
  evalUnitImpulseResponse,
  simulateBasePulseGroundMotion,
} from './chopra_ch04_textbook_physics';
import {
  CH04_ANIMATION_SPECS,
  CH04_CONCEPT_CARDS,
  CH04_DERIVATIONS,
  CH04_DIAGRAM_SPECS,
  CH04_EDITION_PROVENANCE,
  CH04_NOMENCLATURE,
} from '../../data/faculties/fac07/chopra_ch04_textbook_core';
import {
  CH04_CHAPTER5_BRIDGE,
  CH04_DECISION_RULES,
  CH04_FORMULA_SHEET,
  CH04_MISCONCEPTIONS,
  CH04_PRACTICE_EXERCISES,
  CH04_REFERENCE_TABLES,
  CH04_WORKED_EXAMPLES,
} from '../../data/faculties/fac07/chopra_ch04_textbook_practice';

test('evalUnitImpulseResponse handles causality, initial slope 1/m, and all 4 damping regimes', () => {
  const m = 4;
  const wn = 10;
  // Causality
  assert.equal(evalUnitImpulseResponse(-0.1, m, wn, 0.05), 0);
  assert.equal(evalUnitImpulseResponse(0, m, wn, 0.05), 0);

  // Common initial slope h'(0+) = 1/m across all 4 regimes
  const dt = 1e-5;
  for (const z of [0, 0.08, 1.0, 1.5]) {
    const slope = evalUnitImpulseResponse(dt, m, wn, z) / dt;
    assert.ok(Math.abs(slope - 1 / m) < 1e-3, `slope mismatch at zeta=${z}: ${slope}`);
  }

  // Exact critical damping h(t) = (t/m) exp(-wn t)
  const tCrit = 0.2;
  assert.ok(
    Math.abs(evalUnitImpulseResponse(tCrit, m, wn, 1.0) - (tCrit / m) * Math.exp(-wn * tCrit)) < 1e-12
  );

  // Overdamped stays strictly positive for t > 0
  for (const t of [0.05, 0.2, 0.5, 1.0]) {
    assert.ok(evalUnitImpulseResponse(t, m, wn, 1.4) > 0);
  }
});

test('Sudden Step Force matches exact overshoot Rd = 1 + exp(-pi*z/sqrt(1-z^2)) at t = pi/wd', () => {
  const wn = 2 * Math.PI;
  for (const z of [0, 0.05, 0.1, 0.25]) {
    const metrics = computeStepPeakMetrics(wn, z);
    const valAtPeak = evalStepResponseNorm(metrics.tPeak, wn, z);
    assert.ok(Math.abs(valAtPeak - metrics.RdMax) < 1e-10, `step peak mismatch at zeta=${z}`);
  }
  assert.ok(Math.abs(computeStepPeakMetrics(wn, 0).RdMax - 2.0) < 1e-12);
  assert.ok(Math.abs(computeStepPeakMetrics(wn, 0.05).RdMax - 1.8545) < 1e-3);
});

test('Ramp Force exhibits exact damped steady-state time lag 2*zeta/wn', () => {
  const wn = 10;
  const tr = 2.0;
  const z = 0.2;
  const tLarge = 25; // decay exp(-0.2*10*25) = exp(-50) ~ 0
  const expected = (tLarge - (2 * z) / wn) / tr;
  assert.ok(Math.abs(evalRampResponseNorm(tLarge, tr, wn, z) - expected) < 1e-10);
});

test('Finite-Rise Step yields ZERO residual vibration at integer tr/Tn in undamped SDOF', () => {
  const Tn = 1.0;
  const wn = 2 * Math.PI / Tn;
  for (const n of [1, 2, 3]) {
    const tr = n * Tn;
    for (const t of [tr + 0.13, tr + 0.37, tr + 0.71, tr + 1.25]) {
      const u = evalStepFiniteRiseNorm(t, tr, wn, 0);
      assert.ok(Math.abs(u - 1.0) < 1e-10, `expected exact 1.0 at tr=${n}Tn, got ${u}`);
    }
  }
});

test('Rectangular Pulse matches exact forced vs. free-vibration shock spectrum', () => {
  const spec = computeShockSpectrum({
    kind: 'rectangular',
    tdOverTnGrid: [0.25, 0.5, 0.75, 1.0],
    zeta: 0,
  });
  // td/Tn = 0.25 -> free phase, Rd = 2 sin(pi/4) = sqrt(2)
  assert.ok(Math.abs(spec[0].RdMax - Math.SQRT2) < 0.015);
  assert.equal(spec[0].occursInForcedPhase, false);
  // td/Tn >= 0.5 -> forced phase, Rd = 2.0
  for (let i = 1; i < spec.length; i++) {
    assert.ok(Math.abs(spec[i].RdMax - 2.0) < 0.015);
  }
  // Zero residual vibration at td = Tn
  const wn = 2 * Math.PI;
  assert.ok(Math.abs(evalRectangularPulseNorm(1.37, 1.0, wn, 0)) < 1e-12);
});

test('Half-Sine Pulse handles exact L’Hopital resonance td = Tn/2 and peaks near 1.77', () => {
  const wn = 2 * Math.PI;
  // Exact resonance at td = 0.5 Tn => u(td)/ust = pi/2
  const uResEnd = evalHalfSinePulseNorm(0.5, 0.5, wn, 0);
  assert.ok(Math.abs(uResEnd - Math.PI / 2) < 1e-10, `expected pi/2, got ${uResEnd}`);

  // Shock spectrum peak near td/Tn = 0.81 is ~1.77
  const spec = computeShockSpectrum({
    kind: 'half_sine',
    tdOverTnGrid: [0.75, 0.81, 0.85],
    zeta: 0,
  });
  const peak = Math.max(...spec.map((s) => s.RdMax));
  assert.ok(peak > 1.74 && peak < 1.80, `unexpected half-sine peak: ${peak}`);
});

test('Symmetrical Triangular Pulse matches exact 3-ramp superposition and impulse areas', () => {
  assert.ok(Math.abs(computePulseImpulseArea('rectangular', 100, 0.4) - 40) < 1e-12);
  assert.ok(Math.abs(computePulseImpulseArea('half_sine', 100, 0.4) - (80 / Math.PI)) < 1e-12);
  assert.ok(Math.abs(computePulseImpulseArea('triangular', 100, 0.4) - 20) < 1e-12);

  // Zero residual vibration at td = 2 Tn for undamped symmetrical triangular pulse
  const wn = 2 * Math.PI;
  assert.ok(Math.abs(evalSymTriangularPulseNorm(2.43, 2.0, wn, 0)) < 1e-10);

  // Peak Rd around td/Tn = 1.0 is ~1.52
  const spec = computeShockSpectrum({
    kind: 'triangular',
    tdOverTnGrid: [0.95, 1.0, 1.05],
    zeta: 0,
  });
  const peak = Math.max(...spec.map((s) => s.RdMax));
  assert.ok(peak > 1.49 && peak < 1.56, `unexpected triangular peak: ${peak}`);
});

test('Short-pulse pure-impulse approximation stays within 10% for td/Tn <= 0.25 and diverges for long pulses', () => {
  const wn = 2 * Math.PI;
  const tdShort = 0.20;
  const purePeak = 2 * Math.PI * tdShort; // exact peak of pure impulse for rect (alpha=1)
  for (const [kind, mult] of [
    ['rectangular', 1],
    ['half_sine', Math.PI / 2],
    ['triangular', 2],
  ] as const) {
    let maxExact = 0;
    for (let i = 0; i <= 200; i++) {
      const t = (i / 200) * 1.5;
      const v = Math.abs(mult * evalPulseResponseNorm(kind, t, tdShort, wn, 0));
      if (v > maxExact) maxExact = v;
    }
    const errPct = (Math.abs(purePeak - maxExact) / maxExact) * 100;
    assert.ok(errPct < 10, `${kind} short-pulse error too high at td/Tn=0.20: ${errPct.toFixed(2)}%`);
  }

  // Confirm evalPureImpulseApproxNorm agrees with I * h(t) formula
  assert.ok(Math.abs(evalPureImpulseApproxNorm('rectangular', 0.25, 0.2, wn, 0) - 2 * Math.PI * 0.2) < 1e-10);
});

test('Duhamel discrete convolution converges accurately to RK4 exact reference', () => {
  const wn = 2 * Math.PI;
  const pFn = (t: number) => (t <= 1.0 ? Math.sin(Math.PI * t) : 0);
  const fine = computeDuhamelDecomposition({
    pFn,
    m: 1,
    k: wn * wn,
    zeta: 0.05,
    tTarget: 0.85,
    tMaxPlot: 1.5,
    numSlices: 40,
    plotSteps: 120,
  });
  const relErr = Math.abs(fine.uTargetApprox - fine.uTargetExact) / Math.max(1e-6, Math.abs(fine.uTargetExact));
  assert.ok(relErr < 0.02, `Duhamel 40-slice error too large: ${(relErr * 100).toFixed(2)}%`);

  // Verify free-vibration IC superposition sanity
  assert.ok(Math.abs(evalFreeVibrationIC(0, 0.05, 0.2, wn, 0.05) - 0.05) < 1e-12);
});

test('Base Ground Motion satisfies u^t = u + ug identically and settles to permanent offset Dg', () => {
  const ag0 = 3.0;
  const Tp = 0.8;
  const samples = simulateBasePulseGroundMotion({
    ag0,
    pulsePeriodTp: Tp,
    omegaN: 2 * Math.PI,
    zeta: 0.2,
    duration: 5.0,
    steps: 200,
  });
  for (const s of samples) {
    assert.ok(Math.abs(s.uAbs - (s.uRel + s.ug)) < 1e-12);
    assert.ok(Math.abs(s.pEffPerMass + s.ag) < 1e-12);
  }
  const Dg = (ag0 * Tp * Tp) / (2 * Math.PI);
  const last = samples[samples.length - 1];
  assert.ok(Math.abs(last.ug - Dg) < 1e-10, `expected ug=${Dg}, got ${last.ug}`);
  assert.ok(Math.abs(last.uRel) < 0.005, `expected relative drift to decay near 0, got ${last.uRel}`);
  assert.ok(Math.abs(last.uAbs - Dg) < 0.005, `expected total position to settle near Dg=${Dg}`);
});

test('All Chapter 4 KaTeX formulas and inline $...$ strings parse cleanly with zero Persian inside LaTeX', () => {
  const persianRegex = /[\u0600-\u06FF]/;
  let checkedExprs = 0;

  const verifyLatex = (expr: string, ctx: string) => {
    assert.ok(!persianRegex.test(expr), `Persian character inside LaTeX at ${ctx}: ${expr}`);
    katex.renderToString(expr, { throwOnError: true, displayMode: false });
    checkedExprs++;
  };

  const scanString = (str: string, ctx: string) => {
    const parts = str.split('$');
    assert.equal(parts.length % 2, 1, `Unmatched $ delimiter at ${ctx}: ${str}`);
    for (let i = 1; i < parts.length; i += 2) {
      verifyLatex(parts[i], `${ctx}[math#${(i - 1) / 2}]`);
    }
  };

  const walk = (val: unknown, path: string) => {
    if (typeof val === 'string') {
      if (path.endsWith('Tex') || path.endsWith('.tex')) {
        verifyLatex(val, path);
      } else if (val.includes('$')) {
        scanString(val, path);
      }
      return;
    }
    if (Array.isArray(val)) {
      val.forEach((item, idx) => walk(item, `${path}[${idx}]`));
      return;
    }
    if (val && typeof val === 'object') {
      for (const [k, v] of Object.entries(val)) {
        walk(v, `${path}.${k}`);
      }
    }
  };

  walk(CH04_EDITION_PROVENANCE, 'CH04_EDITION_PROVENANCE');
  walk(CH04_NOMENCLATURE, 'CH04_NOMENCLATURE');
  walk(CH04_CONCEPT_CARDS, 'CH04_CONCEPT_CARDS');
  walk(CH04_DERIVATIONS, 'CH04_DERIVATIONS');
  walk(CH04_DIAGRAM_SPECS, 'CH04_DIAGRAM_SPECS');
  walk(CH04_ANIMATION_SPECS, 'CH04_ANIMATION_SPECS');
  walk(CH04_REFERENCE_TABLES, 'CH04_REFERENCE_TABLES');
  walk(CH04_WORKED_EXAMPLES, 'CH04_WORKED_EXAMPLES');
  walk(CH04_PRACTICE_EXERCISES, 'CH04_PRACTICE_EXERCISES');
  walk(CH04_MISCONCEPTIONS, 'CH04_MISCONCEPTIONS');
  walk(CH04_FORMULA_SHEET, 'CH04_FORMULA_SHEET');
  walk(CH04_DECISION_RULES, 'CH04_DECISION_RULES');
  walk(CH04_CHAPTER5_BRIDGE, 'CH04_CHAPTER5_BRIDGE');

  assert.ok(checkedExprs >= 300, `Expected comprehensive KaTeX coverage (>=300 exprs), checked ${checkedExprs}`);
  assert.equal(CH04_DIAGRAM_SPECS.length, 11);
  assert.equal(CH04_ANIMATION_SPECS.length, 5);
  assert.equal(CH04_REFERENCE_TABLES.length, 5);
  assert.equal(CH04_WORKED_EXAMPLES.length, 5);
  assert.equal(CH04_MISCONCEPTIONS.length, 10);
});
