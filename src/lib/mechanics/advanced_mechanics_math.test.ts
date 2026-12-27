import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeEulerJohnsonStress,
  computeFailureCriteria,
  computeFractureLEFM,
  computeHoleKt,
  computeLTBMoment,
  computeSecantColumn,
  evaluateBucklingModeShape,
} from './advanced_mechanics_math';
import { ADVANCED_TOPICS } from '../../components/views/AdvancedTopicsView';
import { ADVANCED_TOPICS_GUIDES } from '../../data/chapters/advanced_topics_data';

test('evaluateBucklingModeShape satisfies exact boundary conditions for all 4 K factors', () => {
  // K = 1.0 (Pinned-Pinned): w(0)=0, w(0.5)=1, w(1)=0
  assert.ok(Math.abs(evaluateBucklingModeShape(0, 1.0)) < 1e-9);
  assert.ok(Math.abs(evaluateBucklingModeShape(0.5, 1.0) - 1) < 1e-9);
  assert.ok(Math.abs(evaluateBucklingModeShape(1, 1.0)) < 1e-9);

  // K = 0.5 (Fixed-Fixed): w(0)=0, w'(0)=0, w(0.5)=1, w(1)=0
  assert.ok(Math.abs(evaluateBucklingModeShape(0, 0.5)) < 1e-9);
  assert.ok(Math.abs(evaluateBucklingModeShape(0.5, 0.5) - 1) < 1e-9);
  assert.ok(Math.abs(evaluateBucklingModeShape(1, 0.5)) < 1e-9);

  // K = 2.0 (Fixed-Free): w(0)=0, w(1)=1
  assert.ok(Math.abs(evaluateBucklingModeShape(0, 2.0)) < 1e-9);
  assert.ok(Math.abs(evaluateBucklingModeShape(1, 2.0) - 1) < 1e-9);

  // K = 0.7 (Fixed-Pinned): w(0)=0, w(1)=0, zero slope at s=0, peak near 1.0 around s~0.585
  assert.ok(Math.abs(evaluateBucklingModeShape(0, 0.7)) < 1e-6);
  assert.ok(Math.abs(evaluateBucklingModeShape(1, 0.7)) < 1e-5);
  assert.ok(Math.abs(evaluateBucklingModeShape(0.001, 0.7)) < 1e-4);
  const peakFixedPinned = Math.max(
    ...Array.from({ length: 100 }, (_, i) => evaluateBucklingModeShape(i / 99, 0.7))
  );
  assert.ok(Math.abs(peakFixedPinned - 1.0) < 0.01);
});

test('Euler-Johnson transition is continuous at C_c', () => {
  const { Cc } = computeEulerJohnsonStress(100, 200, 250);
  const left = computeEulerJohnsonStress(Cc - 1e-4, 200, 250);
  const right = computeEulerJohnsonStress(Cc + 1e-4, 200, 250);
  assert.equal(left.regime, 'inelastic');
  assert.equal(right.regime, 'elastic');
  assert.ok(Math.abs(left.sigmaCr - right.sigmaCr) < 0.01);
  assert.ok(Math.abs(left.sigmaCr - 125) < 0.05);
});

test('Secant column formula matches concentric stress when e=0 and magnifies when e>0', () => {
  const concentric = computeSecantColumn({
    P_kN: 100,
    A_mm2: 2500,
    cOverR2_invMm: 0.04,
    ecc_mm: 0,
    slenderness: 80,
    E_GPa: 200,
  });
  assert.ok(Math.abs(concentric.sigmaAvg - 40) < 1e-6);
  assert.ok(Math.abs(concentric.sigmaMax - 40) < 1e-6);
  assert.equal(concentric.deltaMax_mm, 0);

  const eccentric = computeSecantColumn({
    P_kN: 140,
    A_mm2: 2500,
    cOverR2_invMm: 0.04,
    ecc_mm: 25,
    slenderness: 90,
    E_GPa: 200,
  });
  assert.ok(eccentric.sigmaMax > eccentric.sigmaAvg * (1 + 25 * 0.04));
  assert.ok(eccentric.deltaMax_mm > 0);
});

test('Failure criteria compute accurate von Mises, Tresca, Rankine, and asymmetric Mohr-Coulomb FS', () => {
  // Pure shear: sig1 = 100, sig2 = -100, sigY = 250
  const ps = computeFailureCriteria(100, -100, 250, 2.0);
  assert.ok(Math.abs(ps.vm - Math.sqrt(3) * 100) < 1e-6);
  assert.equal(ps.tresca, 200);
  assert.equal(ps.rankine, 100);
  // Mohr-Coulomb Q-IV: 100/250 - (-100)/500 = 0.4 + 0.2 = 0.6 => FS = 1/0.6
  assert.ok(Math.abs(ps.fsMC - 1 / 0.6) < 1e-6);
  assert.ok(ps.fsTresca < ps.fsVM);
});

test('Kirsch hole Kt and LEFM K_I / critical crack length behave physically', () => {
  const hole = computeHoleKt(0.0, 100);
  assert.ok(Math.abs(hole.kt - 3.0) < 1e-6);

  const frac = computeFractureLEFM(14, 160, 55, 1.12);
  assert.ok(frac.KI > 35 && frac.KI < 40);
  assert.equal(frac.unstable, false);
  const atCrit = computeFractureLEFM(frac.aCrit_mm, 160, 55, 1.12);
  assert.ok(Math.abs(atCrit.KI - 55) < 1e-4);
});

test('Timoshenko LTB moment decreases with unbraced length and scales linearly with Cb', () => {
  const shortBeam = computeLTBMoment({ Lb_m: 3.0, Cb: 1.0 });
  const longBeam = computeLTBMoment({ Lb_m: 6.0, Cb: 1.0 });
  const gradBeam = computeLTBMoment({ Lb_m: 6.0, Cb: 1.5 });
  assert.ok(shortBeam.Mcr_kNm > longBeam.Mcr_kNm);
  assert.ok(Math.abs(gradBeam.Mcr_kNm - 1.5 * longBeam.Mcr_kNm) < 1e-6);
});

test('All 18 advanced topics have matching complete bilingual guides and valid interactive kinds', () => {
  assert.equal(ADVANCED_TOPICS.length, 18);
  const ids = new Set<string>();
  for (const t of ADVANCED_TOPICS) {
    assert.ok(!ids.has(t.id), `Duplicate topic id: ${t.id}`);
    ids.add(t.id);
    const guide = ADVANCED_TOPICS_GUIDES[t.id];
    assert.ok(guide, `Missing rich textbook guide for topic: ${t.id}`);
    assert.ok(guide.parameters.length >= 3, `Expected >=3 parameters for ${t.id}`);
    assert.ok(guide.lessonSections.length >= 2, `Expected >=2 lesson sections for ${t.id}`);
    assert.ok(guide.workedExample.steps.length >= 2, `Expected worked example steps for ${t.id}`);
    assert.ok(guide.pitfallsFa.length >= 2 && guide.applicationsFa.length >= 2);
  }
});
