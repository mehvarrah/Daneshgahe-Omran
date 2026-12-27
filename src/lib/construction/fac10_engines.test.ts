/**
 * Faculty 10 (fac10 / CE-950 — Construction Engineering & Management)
 * Deterministic Unit Test Suite (node:test + node:assert/strict)
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  FAC10_CAREER_ROLES,
  FAC10_COMPETENCIES,
  FAC10_MODULES,
  FAC10_TRACKS,
  FAC10_VERIFIED_SOURCES,
  FAC10_WORKSHOPS,
} from '../../data/faculties/fac10/fac10_core_curriculum';
import { FAC10_RECALL_CARDS, FAC10_SKILL_NODES } from '../../data/faculties/fac10/fac10_skills_data';
import { FAC10_PORTFOLIO_CAPSTONES } from '../../data/faculties/fac10/fac10_portfolio_projects';
import { FAC10_CONSTRUCTION_LESSONS } from '../../data/faculties/fac10/fac10_construction_lessons';
import { UNIVERSITY_FACULTIES } from '../../data/university_faculties';

import {
  computeAllRoleReadiness,
  computeFac10DashboardSnapshot,
  FAC10_SOFTWARE_TOOLS,
  readFac10SoftwareProficiency,
  setFac10SoftwareProficiency,
} from './fac10_progress';
import {
  computeFac10LearningSnapshot,
  computeNextSm2Card,
  recordFac10RecallReview,
  resetFac10LearningStore,
} from './fac10_learning_engine';
import {
  evalAci214Target,
  evalEscalationFactor,
  evalEvmHealth,
  evalOverheadCap96,
  evalRebarWeight,
  normalizeEngineeringText,
  queryFac10OfflineAssistant,
} from './fac10_offline_assistant';

// Provide a clean in-memory window + localStorage mock for Node test environment
const memoryStore = new Map<string, string>();
const mockStorage: Storage = {
  get length() {
    return memoryStore.size;
  },
  clear() {
    memoryStore.clear();
  },
  getItem(key: string) {
    return memoryStore.has(key) ? memoryStore.get(key)! : null;
  },
  key(index: number) {
    return Array.from(memoryStore.keys())[index] ?? null;
  },
  removeItem(key: string) {
    memoryStore.delete(key);
  },
  setItem(key: string, value: string) {
    memoryStore.set(key, String(value));
  },
};
(globalThis as unknown as { localStorage: Storage; window: { localStorage: Storage; dispatchEvent: () => boolean } }).localStorage = mockStorage;
(globalThis as unknown as { window: { localStorage: Storage; dispatchEvent: () => boolean } }).window = {
  localStorage: mockStorage,
  dispatchEvent: () => true,
};

test('SM-2 pure transition differentiates Hard/Good/Easy on new cards and enforces ease floor', () => {
  const today = '2026-12-09';
  const hard = computeNextSm2Card(undefined, 'rc_01', 3, today);
  const good = computeNextSm2Card(undefined, 'rc_01', 4, today);
  const easy = computeNextSm2Card(undefined, 'rc_01', 5, today);

  assert.equal(hard.intervalDays, 1);
  assert.equal(good.intervalDays, 2);
  assert.equal(easy.intervalDays, 4);
  assert.equal(easy.nextDueDate, '2026-12-13');
  assert.equal(easy.repetitions, 1);

  // Second repetition progression
  const good2 = computeNextSm2Card(good, 'rc_01', 4, '2026-12-11');
  assert.equal(good2.intervalDays, 6);
  assert.equal(good2.repetitions, 2);

  // Lapse resets repetitions to 0 and interval to 1 day
  const lapsed = computeNextSm2Card(good2, 'rc_01', 1, '2026-12-17');
  assert.equal(lapsed.repetitions, 0);
  assert.equal(lapsed.intervalDays, 1);
  assert.ok(lapsed.easeFactor >= 1.3);

  // Repeated lapses never drop easeFactor below 1.30
  let stressed = lapsed;
  for (let i = 0; i < 15; i += 1) {
    stressed = computeNextSm2Card(stressed, 'rc_01', 1, '2026-12-18');
  }
  assert.equal(stressed.easeFactor, 1.3);
});

test('Learning engine logs mistakes on recall lapse, resolves them on recovery, and computes real XP only', () => {
  memoryStore.clear();
  resetFac10LearningStore();

  const initial = computeFac10LearningSnapshot('2026-12-09');
  assert.equal(initial.earnedXp, 0);
  assert.equal(initial.recallAccuracyPct, null);
  assert.equal(initial.dailySeries.length, 7);
  assert.equal(initial.openMistakes.length, 0);

  const cardId = FAC10_RECALL_CARDS[0].id;
  recordFac10RecallReview(cardId, 1, '2026-12-09');
  const afterMiss = computeFac10LearningSnapshot('2026-12-09');
  assert.equal(afterMiss.openMistakes.length, 1);
  assert.equal(afterMiss.openMistakes[0].missCount, 1);
  assert.equal(afterMiss.earnedXp, 0); // No fake XP for a failed recall
  assert.equal(afterMiss.recallAccuracyPct, 0);
  assert.equal(afterMiss.todayActions, 1);

  // Recover the same card with Good (4)
  recordFac10RecallReview(cardId, 4, '2026-12-09');
  const afterFix = computeFac10LearningSnapshot('2026-12-09');
  assert.equal(afterFix.openMistakes.length, 0);
  assert.equal(afterFix.resolvedMistakesTotal, 1);
  assert.equal(afterFix.earnedXp, 15); // Exactly 15 XP for 1 successful recall
  assert.equal(afterFix.recallAccuracyPct, 100);
  assert.equal(afterFix.todayActions, 2);
});

test('Software proficiency persistence validates IDs/levels and feeds all-10-role readiness cleanly', () => {
  memoryStore.clear();
  const baseSw = readFac10SoftwareProficiency();
  assert.equal(Object.keys(baseSw).length, FAC10_SOFTWARE_TOOLS.length);

  setFac10SoftwareProficiency('sw_spreadsheets', 3);
  setFac10SoftwareProficiency('sw_invalid_id', 3);
  const updatedSw = readFac10SoftwareProficiency();
  assert.equal(updatedSw.sw_spreadsheets, 3);
  assert.equal((updatedSw as Record<string, unknown>).sw_invalid_id, undefined);

  const readiness = computeAllRoleReadiness(
    ['f10_execution', 'f10_takeoff'],
    updatedSw,
    { completedCapstoneStepIds: [], checkedQaIds: [], roleArtifacts: {} }
  );
  assert.equal(readiness.length, 10);
  const techOffice = readiness.find((r) => r.roleId === 'role_tech_office')!;
  assert.ok(techOffice.coursesDone >= 1);
  assert.ok(techOffice.softwareScorePct > 0);
  assert.ok(techOffice.overallReadinessPct > 0 && techOffice.overallReadinessPct <= 100);
});

test('Offline assistant enforces strict Iranian regulatory guardrails and zero hallucination', () => {
  memoryStore.clear();
  const snap = computeFac10DashboardSnapshot();
  const learning = computeFac10LearningSnapshot('2026-12-09');

  // 1405 vs 1404 version-lock guardrail
  const ans1405 = queryFac10OfflineAssistant(
    'آیا فهرست‌بهای ابنیه ۱۴۰۵ ابلاغ شده؟',
    FAC10_CONSTRUCTION_LESSONS,
    snap,
    learning
  );
  assert.equal(ans1405.mode, 'guardrail');
  assert.ok(ans1405.answerFa.includes('۱۴۰۴'));
  assert.ok(ans1405.citations.length >= 1);

  // Circular 96/1232579 overhead cap guardrail
  const ans96 = queryFac10OfflineAssistant(
    'سقف تخفیف بالاسری ۹۶/۱۲۳۲۵۷۹ چقدر است؟',
    FAC10_CONSTRUCTION_LESSONS,
    snap,
    learning
  );
  assert.equal(ans96.mode, 'guardrail');
  assert.ok(ans96.answerFa.includes('۱.۱۷'));

  // Unknown gibberish returns zero citations and exact dynamic source count (not fabricated 15+)
  const ansNone = queryFac10OfflineAssistant(
    'xyzqwerty99999unknown',
    FAC10_CONSTRUCTION_LESSONS,
    snap,
    learning
  );
  assert.equal(ansNone.citations.length, 0);
  assert.ok(ansNone.bulletPointsEn[0].includes(`${FAC10_VERIFIED_SOURCES.length} verified official documents`));
  assert.ok(!ansNone.bulletPointsFa[0].includes('۱۵+'));
});

test('Offline micro-solvers handle verified engineering formulas and edge cases safely (no NaN/Infinity)', () => {
  // Overhead 96/1232579
  const ohOk = evalOverheadCap96('civil_130', 1.17);
  assert.equal(ohOk.compliant, true);
  assert.equal(ohOk.minFloor, 1.17);
  const ohLow = evalOverheadCap96('civil_130', 1.15);
  assert.equal(ohLow.compliant, false);
  const ohNan = evalOverheadCap96('noncivil_141', Number.NaN);
  assert.equal(ohNan.proposedCoef, 1.41);

  // EVM normal vs exhausted budget (AC >= BAC must return tcpi = null, not millions)
  const evmOk = evalEvmHealth(1000, 900, 1000, 2000);
  assert.equal(evmOk.budgetExhausted, false);
  assert.ok(evmOk.tcpi !== null && Math.abs(evmOk.tcpi - 1.1) < 1e-6);

  const evmOverrun = evalEvmHealth(1000, 900, 2200, 2000);
  assert.equal(evmOverrun.budgetExhausted, true);
  assert.equal(evmOverrun.tcpi, null);

  // Rebar unit weight d^2 / 162.2
  const rebar16 = evalRebarWeight(16, 6, 50);
  assert.ok(Math.abs(rebar16.unitWeightKgPerM - 256 / 162.2) < 1e-6);
  assert.ok(Math.abs(rebar16.totalKg - (256 / 162.2) * 300) < 1e-6);
  assert.equal(evalRebarWeight(-10, -5, -2).totalKg, 0);

  // Escalation & ACI 214
  const esc = evalEscalationFactor(1000, 120, 100, 0.95);
  assert.ok(Math.abs(esc.netEscalationAmount - 190) < 1e-6);

  const aci = evalAci214Target(30, 4, true);
  assert.ok(Math.abs(aci.requiredFcr - Math.max(30 + 1.34 * 4, 30 + 2.33 * 4 - 3.5)) < 1e-6);
});

test('Persian/Arabic digit normalization works cleanly for engineering searches', () => {
  assert.equal(normalizeEngineeringText('فهرست‌بهای ۱۴۰۴ — بخشنامه ۹۶/۱۲۳۲۵۷۹'), 'فهرست بهای 1404 بخشنامه 96/1232579');
});

test('Faculty 10 curriculum, skill tree, recall deck, sources, workshops & capstones have 100% referential integrity', () => {
  const fac10 = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac10');
  assert.ok(fac10);
  const lessonIds = new Set(Object.keys(FAC10_CONSTRUCTION_LESSONS));
  const moduleCodes = new Set(FAC10_MODULES.map((m) => m.code));
  const skillIds = new Set(FAC10_SKILL_NODES.map((s) => s.id));
  const workshopIds = new Set(FAC10_WORKSHOPS.map((w) => w.id));

  assert.equal(FAC10_TRACKS.length, 13);
  assert.equal(FAC10_COMPETENCIES.length, 6);
  assert.equal(FAC10_MODULES.length, 46);
  assert.equal(fac10.subtopics.length, 51); // 46 core + 5 MSc (CM-501..505)
  assert.equal(lessonIds.size, 51);
  assert.equal(FAC10_CAREER_ROLES.length, 10);
  assert.equal(FAC10_WORKSHOPS.length, 10);
  assert.equal(FAC10_SKILL_NODES.length, 18);
  assert.equal(FAC10_PORTFOLIO_CAPSTONES.length, 3);

  for (const mod of FAC10_MODULES) {
    assert.ok(mod.existingLessonId && lessonIds.has(mod.existingLessonId), `Missing lesson for ${mod.code}`);
    for (const prereq of mod.prereqCodes) {
      assert.ok(moduleCodes.has(prereq), `Broken module prereq ${prereq} in ${mod.code}`);
    }
  }
  for (const role of FAC10_CAREER_ROLES) {
    assert.ok(role.requiredModuleCodes.length >= 4);
    for (const c of role.requiredModuleCodes) {
      assert.ok(moduleCodes.has(c), `Broken career module ${c} in ${role.id}`);
    }
  }
  for (const node of FAC10_SKILL_NODES) {
    for (const pid of node.prereqNodeIds) {
      assert.ok(skillIds.has(pid), `Broken skill prereq ${pid} in ${node.id}`);
    }
    for (const mc of node.moduleCodes) {
      assert.ok(moduleCodes.has(mc), `Broken skill module ${mc} in ${node.id}`);
    }
  }
  for (const src of FAC10_VERIFIED_SOURCES) {
    assert.ok(src.officialUrl.startsWith('https://'), `Source ${src.id} must use HTTPS`);
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(src.verifiedDate), `Source ${src.id} verifiedDate must be YYYY-MM-DD`);
  }
  for (const cap of FAC10_PORTFOLIO_CAPSTONES) {
    for (const wsId of cap.linkedWorkshopIds) {
      assert.ok(workshopIds.has(wsId), `Broken capstone workshop ${wsId} in ${cap.id}`);
    }
  }
});

test('Upgraded offline assistant solves natural-language engineering queries inline without guardrail hijacking', () => {
  memoryStore.clear();
  const snap = computeFac10DashboardSnapshot();
  const learning = computeFac10LearningSnapshot('2026-12-09');

  // 1) Rebar weight query must compute exact weight inline (NOT hijack to BIM 5D!)
  const rebarAns = queryFac10OfflineAssistant(
    'وزن میلگرد ۱۶ به طول ۱۲ متر برای ۲۰ شاخه چقدره؟',
    FAC10_CONSTRUCTION_LESSONS,
    snap,
    learning
  );
  assert.equal(rebarAns.mode, 'solver');
  assert.equal(rebarAns.calculation?.solverType, 'rebar');
  const expectedTotalKg = ((16 * 16) / 162.2) * 12 * 20;
  assert.ok(rebarAns.answerFa.includes(expectedTotalKg.toFixed(2)));

  // 2) Starred / new work in Price List must hit Clause 29 guardrail (NOT 1404 vs 1405!)
  const newWorkAns = queryFac10OfflineAssistant(
    'کار جدید در فهرست بها چیست؟',
    FAC10_CONSTRUCTION_LESSONS,
    snap,
    learning
  );
  assert.equal(newWorkAns.mode, 'guardrail');
  assert.ok(newWorkAns.headlineFa.includes('ستاره‌دار') || newWorkAns.headlineFa.includes('ماده ۲۹'));

  // 3) Negative escalation inline solver must enforce full 1.00 (no 0.95 reduction)
  const negEscAns = queryFac10OfflineAssistant(
    'تعدیل منفی کارکرد ۱۰۰۰ با شاخص ۹۰ و مبنا ۱۰۰ چقدر می‌شود؟',
    FAC10_CONSTRUCTION_LESSONS,
    snap,
    learning
  );
  assert.equal(negEscAns.mode, 'solver');
  assert.equal(negEscAns.calculation?.solverType, 'escalation');
  assert.ok(negEscAns.answerFa.includes('-100.00'));

  // 4) EVM inline solver parses labeled EV/AC/PV/BAC
  const evmAns = queryFac10OfflineAssistant(
    'EV=800 AC=1000 PV=900 BAC=3000',
    FAC10_CONSTRUCTION_LESSONS,
    snap,
    learning
  );
  assert.equal(evmAns.mode, 'solver');
  assert.equal(evmAns.calculation?.solverType, 'evm');
  assert.ok(evmAns.headlineFa.includes('0.800'));

  // 5) Clause 29 inline 4-bound solver detects independent +ΔC + New > 25% violation
  const c29Ans = queryFac10OfflineAssistant(
    'ماده ۲۹ پیمان ۱۰۰۰ افزایش ۲۰۰ کاهش ۱۰۰ کار جدید ۱۲۰',
    FAC10_CONSTRUCTION_LESSONS,
    snap,
    learning
  );
  assert.equal(c29Ans.mode, 'solver');
  assert.equal(c29Ans.calculation?.solverType, 'clause29');
  assert.ok(c29Ans.headlineFa.includes('تخطی'));
});

test('Upgraded BM25 search separates CPM from EVM and rejects off-topic generic Persian chatter', () => {
  memoryStore.clear();
  const snap = computeFac10DashboardSnapshot();
  const learning = computeFac10LearningSnapshot('2026-12-09');

  // CPM Free Float must return CPM/PDM lesson or recall card—NOT EVM!
  const cpmAns = queryFac10OfflineAssistant(
    'شناوری آزاد در CPM چیست؟',
    FAC10_CONSTRUCTION_LESSONS,
    snap,
    learning
  );
  assert.equal(cpmAns.mode, 'rag');
  assert.ok(
    cpmAns.headlineFa.includes('CPM') || cpmAns.headlineFa.includes('شناوری') || cpmAns.headlineFa.includes('PDM'),
    `Expected CPM/PDM headline, got: ${cpmAns.headlineFa}`
  );

  // Generic non-engineering Persian sentence must return 0 citations (no stopword noise!)
  const noiseAns = queryFac10OfflineAssistant(
    'چطور در یک پروژه موفق بشم؟',
    FAC10_CONSTRUCTION_LESSONS,
    snap,
    learning
  );
  assert.equal(noiseAns.citations.length, 0);
});

test('Upgraded micro-solvers enforce Circular 101/173073 full 1.00 deflation and exact ACI 318 n<15 & n=15..29 rules', () => {
  // Negative deflation: I=90, I0=100, policy=0.95 -> MUST apply 1.00 => -100 (NOT -95!)
  const defl = evalEscalationFactor(1000, 90, 100, 0.95);
  assert.equal(defl.isNegativeDeflation, true);
  assert.equal(defl.appliedPolicyFactor, 1.0);
  assert.ok(Math.abs(defl.netEscalationAmount - -100) < 1e-6);

  // ACI 318 n < 15 fixed table margin (fc=30 -> 30 + 8.5 = 38.5 MPa)
  const aciSmall = evalAci214Target(30, 4, 10);
  assert.equal(aciSmall.usesFixedTableMargin, true);
  assert.equal(aciSmall.requiredFcr, 38.5);

  // ACI 318 n = 15 factor = 1.16 (exact Table 5.3.1.2)
  const aci15 = evalAci214Target(30, 4, 15);
  assert.equal(aci15.usesFixedTableMargin, false);
  assert.ok(Math.abs(aci15.sampleSizeFactor - 1.16) < 1e-6);
  assert.ok(Math.abs(aci15.modifiedStdDev - 4 * 1.16) < 1e-6);
});

