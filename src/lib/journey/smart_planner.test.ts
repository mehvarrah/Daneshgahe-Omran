import assert from 'node:assert/strict';
import test from 'node:test';
import { initialProgress } from './progress_state.ts';
import { buildSmartKonkoorPlan, defaultPlannerConfig } from './smart_planner.ts';
import type { MasteryNotebookStore } from './study_records.ts';

const NOW = new Date('2026-12-26T10:00:00Z'); // Saturday (day 6)

test('never guesses examDate when unset and marks official zero-weight subject excluded', () => {
  const cfg = { ...defaultPlannerConfig('structures'), subdisciplineId: 'earthquake' as const };
  const p = initialProgress('exam', 4);
  const plan = buildSmartKonkoorPlan(cfg, p, undefined, NOW);

  assert.equal(plan.daysRemaining, null);
  assert.equal(plan.totalStudyHoursRemaining, null);
  assert.equal(plan.milestones.length, 0);

  const fluids = plan.priorities.find((s) => s.id === 'fluids')!;
  assert.equal(fluids.coefficient, 0);
  assert.equal(fluids.excluded, true);
  assert.equal(fluids.weeklyMinutes, 0);
  assert.ok(plan.priorities[0].id === 'solids' || plan.priorities[0].id === 'math');
});

test('computes 4 milestones, honors free days, boosts weak real-data subjects, and caps catch-up', () => {
  const cfg = {
    ...defaultPlannerConfig('soil'),
    dailyHours: 4,
    freeWeekdays: [5], // Friday off
    missedDays: 5, // 20h missed -> > 90 min/day -> overloaded cap!
  };
  const store: MasteryNotebookStore = {
    version: 1,
    evidence: [
      {
        id: 'e1',
        skillId: 'skill_geotech_effective_stress',
        missionId: 'k1405_geotech',
        itemKey: 'k1405_geotech.0',
        ok: false,
        hintUsed: false,
        elapsedMs: 60_000,
        suspectedGuess: false,
        isFreshItem: true,
        source: 'mission',
        answeredAt: '2026-12-25T10:00:00.000Z',
      },
      {
        id: 'e2',
        skillId: 'skill_geotech_effective_stress',
        missionId: 'k1405_geotech',
        itemKey: 'k1405_geotech.1',
        ok: false,
        hintUsed: false,
        elapsedMs: 60_000,
        suspectedGuess: false,
        isFreshItem: true,
        source: 'mission',
        answeredAt: '2026-12-25T10:05:00.000Z',
      },
    ],
    mistakes: [
      {
        id: 'm1',
        skillId: 'skill_geotech_effective_stress',
        missionId: 'k1405_geotech',
        slot: 0,
        prompt: 'Effective stress',
        category: 'sign',
        studentClassified: true,
        remedialMissionId: 'pressure',
        lessonUrl: '/faculty/fac03',
        resolved: false,
        createdAt: '2026-12-25T10:00:00.000Z',
      },
    ],
  };

  const p = { ...initialProgress('exam', 4), examDate: '2027-04-30' };
  const plan = buildSmartKonkoorPlan(cfg, p, store, NOW, 3);

  assert.ok(plan.daysRemaining !== null && plan.daysRemaining > 100);
  assert.equal(plan.milestones.length, 4);
  assert.ok(plan.totalStudyHoursRemaining! > 0);
  assert.equal(plan.activeDaysPerWeek, 6);

  const friday = plan.weekPlan.find((d) => d.weekday === 5)!;
  assert.equal(friday.isFreeDay, true);
  assert.equal(friday.totalMinutes, 0);

  const geotech = plan.priorities.find((s) => s.id === 'geotech')!;
  assert.equal(geotech.usedRealData, true);
  assert.equal(geotech.currentEstimate, 0);
  assert.equal(plan.priorities[0].id, 'geotech');

  assert.ok(plan.todayBlocks.some((b) => b.kind === 'mistakes'));
  assert.ok(plan.catchUp !== null);
  assert.equal(plan.catchUp.overloaded, true);
  assert.equal(plan.catchUp.extraMinutesPerDay, 90);
});
