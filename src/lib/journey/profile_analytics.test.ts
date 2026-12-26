import assert from 'node:assert/strict';
import test from 'node:test';
import { initialProgress } from './progress_state.ts';
import { buildProfileAnalytics, inferSubjectFromMission } from './profile_analytics.ts';
import type { MasteryNotebookStore } from './study_records.ts';

const NOW = new Date('2026-12-26T12:00:00');

test('inferSubjectFromMission maps konkoor and core missions accurately', () => {
  assert.equal(inferSubjectFromMission('k1405_geotech'), 'geotech');
  assert.equal(inferSubjectFromMission('k1399_english'), 'english');
  assert.equal(inferSubjectFromMission('f1_equilibrium'), 'solids');
  assert.equal(inferSubjectFromMission('pressure'), 'geotech');
  assert.equal(inferSubjectFromMission('f8_open_channel'), 'fluids');
  assert.equal(inferSubjectFromMission('f6_steel_beam'), 'design');
  assert.equal(inferSubjectFromMission('unknown_custom_node'), null);
});

test('empty student progress returns zero fake scores and prompts placement', () => {
  const p = initialProgress('exam', 4);
  const report = buildProfileAnalytics(p, undefined, NOW, '7d');
  assert.equal(report.totalMinutes, 0);
  assert.equal(report.totalAnswers, 0);
  assert.equal(report.overallAccuracy, null);
  assert.equal(report.strengths.length, 0);
  assert.equal(report.weaknesses.length, 0);
  assert.equal(report.examTrend.length, 0);
  assert.equal(report.calendar.length, 28);
  assert.ok(report.calendar.every((c) => c.level === 0));
  assert.equal(report.suggestions[0]?.action, 'placement');
  assert.equal(report.rings[0].percent, 0);
  assert.equal(report.rings[2].current, 0);
});

test('buildProfileAnalytics deduplicates overlapping focus & solving intervals and computes real subject/exam stats', () => {
  const start = new Date('2026-12-26T10:00:00').getTime();
  const focusEnd = start + 30 * 60_000; // 30 minutes focus
  const store: MasteryNotebookStore = {
    version: 1,
    evidence: [
      {
        id: 'ev1',
        skillId: 'skill_geotech_effective_stress',
        missionId: 'k1405_geotech',
        itemKey: 'k1405_geotech.0',
        ok: true,
        hintUsed: false,
        elapsedMs: 10 * 60_000, // overlaps inside focus block
        suspectedGuess: false,
        isFreshItem: true,
        source: 'mission',
        answeredAt: new Date(start + 15 * 60_000).toISOString(),
      },
      {
        id: 'ev2',
        skillId: 'skill_geotech_effective_stress',
        missionId: 'k1405_geotech',
        itemKey: 'k1405_geotech.1',
        ok: true,
        hintUsed: false,
        elapsedMs: 5 * 60_000,
        suspectedGuess: false,
        isFreshItem: true,
        source: 'mission',
        answeredAt: new Date(start + 25 * 60_000).toISOString(),
      },
      {
        id: 'ev3',
        skillId: 'skill_statics_equilibrium',
        missionId: 'f1_equilibrium',
        itemKey: 'f1_equilibrium.0',
        ok: false,
        hintUsed: false,
        elapsedMs: 120_000,
        suspectedGuess: false,
        isFreshItem: true,
        source: 'mission',
        answeredAt: '2026-12-25T10:00:00.000Z',
      },
      {
        id: 'ev4',
        skillId: 'skill_statics_equilibrium',
        missionId: 'f1_equilibrium',
        itemKey: 'f1_equilibrium.1',
        ok: false,
        hintUsed: false,
        elapsedMs: 120_000,
        suspectedGuess: false,
        isFreshItem: true,
        source: 'mission',
        answeredAt: '2026-12-25T10:05:00.000Z',
      },
    ],
    mistakes: [
      {
        id: 'm1',
        skillId: 'skill_statics_equilibrium',
        missionId: 'f1_equilibrium',
        slot: 0,
        prompt: 'Sum of moments',
        category: 'sign',
        studentClassified: true,
        remedialMissionId: 'f1_equilibrium',
        lessonUrl: '/faculty/fac01',
        resolved: false,
        createdAt: '2026-12-25T10:00:00.000Z',
      },
    ],
  };

  const p = {
    ...initialProgress('exam', 4),
    day: '2026-12-26',
    daily: 2,
    streak: 2,
    study: {
      focus: [
        {
          id: 'f1',
          kind: 'work' as const,
          minutes: 30,
          round: 1,
          pomodoro: false,
          spans: [[start, focusEnd]] as [number, number][],
        },
      ],
      notebook: store,
      history: [
        {
          id: 'h1',
          year: 1405 as const,
          scopeSubjectId: 'all' as const,
          completedAt: '2026-12-24T11:00:00.000Z',
          elapsedSeconds: 600,
          total: 10,
          correct: 6,
          wrong: 3,
          blank: 1,
          overallPercent: 50,
          subjectPercents: { geotech: 75, solids: 20 },
        },
      ],
    },
  };

  const report = buildProfileAnalytics(p, store, NOW, '7d');
  // Today's focus was 30 min; overlapping 10m + 5m solving spans must NOT inflate it to 45 min!
  assert.equal(report.series[6].minutes, 30);
  assert.equal(report.rings[1].current, 30);
  assert.equal(report.rings[2].current, 3); // Dec 24, 25, 26 active
  assert.equal(report.unresolvedMistakes, 1);
  assert.equal(report.examTrend.length, 1);
  assert.equal(report.examTrend[0].overallPercent, 50);

  const geotech = report.subjects.find((s) => s.id === 'geotech')!;
  const solids = report.subjects.find((s) => s.id === 'solids')!;
  assert.equal(geotech.accuracy, 100);
  assert.equal(geotech.avgPercent, 75);
  assert.equal(solids.accuracy, 0);
  assert.equal(solids.avgPercent, 20);
  assert.equal(report.strengths[0]?.id, 'geotech');
  assert.equal(report.weaknesses[0]?.id, 'solids');
  assert.equal(report.suggestions[0]?.action, 'mistakes');
  assert.ok(report.skills.length === 4);

  const report30 = buildProfileAnalytics(p, store, NOW, '30d');
  assert.equal(report30.series.length, 30);
  assert.equal(report30.activeDays, 3);
});
