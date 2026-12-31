import test from 'node:test';
import assert from 'node:assert/strict';
import { ARSHAD_1264_QUESTIONS } from '../../data/arshad/arshad_1264_questions';
import { getSyntheticArshadBank } from './arshad_synthetic_bank';
import { runFullArshadScientificAudit } from './arshad_scientific_audit';
import { getUnifiedPoolStats } from './arshad_mock_simulator';
import { initialProgress, recordAnswer, plan, missionItems } from './progress';
import { trackIds, loadMission } from './missions';
import { validateJourney } from './progress_state';
import { mergeStudy } from './study_records';
import { emptyMotivationStore } from './motivation_engine';
import { emptyCityStore } from './capstone_city_engine';
import { defaultPlannerConfig } from './smart_planner';
import type { Goal, Specialty } from '../../data/journey';

test('100% completion across all 7 Journey tracks (engineer, exam, and all 5 graduate specialties) has zero dead ends', async () => {
  const now = new Date('2026-06-15T10:00:00.000Z');
  const tracks: Array<{ goal: Goal; specialty?: Specialty }> = [
    { goal: 'engineer' },
    { goal: 'exam' },
    { goal: 'graduate', specialty: 'structures' },
    { goal: 'graduate', specialty: 'soil' },
    { goal: 'graduate', specialty: 'water' },
    { goal: 'graduate', specialty: 'transport' },
    { goal: 'graduate', specialty: 'management' },
  ];

  const loadedCache = new Map<string, Awaited<ReturnType<typeof loadMission>>>();

  for (const track of tracks) {
    let p = initialProgress(track.goal, 4, track.specialty);
    const ids = trackIds(track.goal, track.specialty);
    assert.ok(ids.length > 0, `Track ${track.goal}/${track.specialty ?? ''} must have missions`);

    let expectedItems = 0;
    for (const id of ids) {
      const items = missionItems(id);
      assert.ok(items.length > 0, `Mission ${id} must expose at least one practice item`);
      let loaded = loadedCache.get(id);
      if (!loaded) {
        loaded = await loadMission(id, true);
        loadedCache.set(id, loaded);
      }
      for (const item of items) {
        expectedItems += 1;
        const q = loaded.questions[item.slot];
        assert.ok(q, `Missing question for ${item.id}.${item.slot}`);
        assert.ok(q.prompt.trim().length > 0, `Empty prompt for ${item.id}.${item.slot}`);
        assert.ok(Number.isFinite(q.answer), `Non-finite answer for ${item.id}.${item.slot}`);
        if (q.options) {
          assert.ok(q.options.length >= 2, `Too few options for ${item.id}.${item.slot}`);
          assert.ok(
            q.answer >= 0 && q.answer < q.options.length,
            `Answer index out of range for ${item.id}.${item.slot}`
          );
        }
        p = recordAnswer(p, item, true, 'lesson', now);
      }
    }

    const summary = plan(p, now);
    assert.equal(
      summary.finished.length,
      summary.total,
      `Track ${track.goal}/${track.specialty ?? ''} must reach 100% completion`
    );
    assert.equal(summary.next, undefined, `Completed track ${track.goal} must have no blocked next node`);
    assert.equal(p.xp, expectedItems * 10, `XP must equal 10 per passed fresh item on ${track.goal}`);
    assert.ok(validateJourney(p), `Completed progress for ${track.goal} must pass schema validation`);
  }
});

test('Scientific & structural integrity across all 3,120 Arshad questions (1,560 official + 1,560 synthetic)', () => {
  // 1. Official 12-year archive audit
  const audit = runFullArshadScientificAudit();
  assert.equal(audit.overallAll12Years.totalQuestions, 1560);
  assert.equal(audit.overallAll12Years.extractedCount, 1560);
  assert.equal(audit.overallAll12Years.keyMismatchCount, 0);
  assert.equal(audit.overallAll12Years.outOfRangePageCount, 0);
  assert.equal(audit.overallAll12Years.invalidOptionsCount, 0);
  // Honest pilot tracking: 15 deeply audited items (13 verified + 2 print-error discrepancies excluded from penalty)
  assert.equal(audit.pilotSummary.reviewed, 15);
  assert.equal(audit.pilotSummary.verified, 13);
  assert.equal(audit.pilotSummary.discrepancyFlagged, 2);

  // 2. Official questions uniqueness & clean choices
  const offIds = new Set<string>();
  for (const q of ARSHAD_1264_QUESTIONS) {
    assert.ok(!offIds.has(q.id), `Duplicate official question ID: ${q.id}`);
    offIds.add(q.id);
    assert.ok([1, 2, 3, 4].includes(q.correctChoice), `Invalid choice on ${q.id}`);
    assert.equal(q.optionsFa.length, 4, `Official ${q.id} must have 4 options`);
  }

  // 3. Synthetic 1,560 designer-pattern bank: zero NaN/Infinity/undefined, zero duplicate options
  const synBank = getSyntheticArshadBank();
  assert.equal(synBank.length, 1560);
  const synIds = new Set<string>();
  for (const q of synBank) {
    assert.ok(!synIds.has(q.id), `Duplicate synthetic question ID: ${q.id}`);
    synIds.add(q.id);
    assert.ok([1, 2, 3, 4].includes(q.correctChoice), `Invalid choice on ${q.id}`);
    assert.equal(q.optionsFa.length, 4, `Synthetic ${q.id} must have 4 Persian options`);
    assert.equal(new Set(q.optionsFa.map((o) => o.trim())).size, 4, `Duplicate options on ${q.id}`);
    const combined = [q.promptFa, q.promptEn, ...q.optionsFa, ...q.optionsEn, q.solutionFa].join(' ');
    assert.ok(!/\bNaN\b|\bInfinity\b|\bundefined\b/.test(combined), `Corrupt numeric token in ${q.id}`);
  }

  // 4. Unified pool stats: 3,120 total, 680/680 English translated, >=800 illustrated synthetic CAD diagrams
  const pool = getUnifiedPoolStats();
  assert.equal(pool.totalPool, 3120);
  assert.equal(pool.officialTotal, 1560);
  assert.equal(pool.syntheticTotal, 1560);
  assert.equal(pool.translatedEnglishCount, 680);
  assert.ok(pool.illustratedSyntheticCount >= 800);
});

test('studySchema, mergeStudy, and validateJourney preserve motivation, city, mockHistory, mockSeenIds, and planner losslessly', () => {
  const base = {
    motivation: {
      ...emptyMotivationStore(),
      blueprintPoints: 80,
      claimedRewardIds: ['weekly:2026-W24:m1'],
      unlockedGearIds: ['gear_classic_helmet', 'gear_safety_vest'],
      restDaysUsed: ['2026-06-10'],
    },
    city: {
      ...emptyCityStore(),
      unlockedLandmarkIds: ['landmark_library'],
    },
    mockHistory: [
      {
        id: 'mock_a',
        bookletCode: 'SIM-101A',
        blueprintId: 'half_55' as const,
        sourceMix: 'balanced_50_50' as const,
        focusSubjectId: 'all' as const,
        completedAt: '2026-06-10T12:00:00.000Z',
        elapsedSeconds: 1800,
        total: 55,
        officialCount: 28,
        syntheticCount: 27,
        correct: 30,
        wrong: 6,
        blank: 19,
        overallPercent: 50.91,
        officialPercent: 50,
        syntheticPercent: 51.85,
        subjectPercents: { solids: 60 },
      },
    ],
    mockSeenIds: ['q1', 'q2'],
    planner: { ...defaultPlannerConfig('structures'), dailyHours: 4 },
  };

  const incoming = {
    motivation: {
      ...emptyMotivationStore(),
      blueprintPoints: 110,
      claimedRewardIds: ['weekly:2026-W25:m2'],
      unlockedGearIds: ['gear_classic_helmet', 'gear_laser_level'],
      restDaysUsed: ['2026-06-14'],
    },
    city: {
      ...emptyCityStore(),
      unlockedLandmarkIds: ['landmark_bridge'],
    },
    mockHistory: [
      {
        id: 'mock_b',
        bookletCode: 'SIM-202B',
        blueprintId: 'subject_focus' as const,
        sourceMix: 'designer_heavy_70_30' as const,
        focusSubjectId: 'solids' as const,
        completedAt: '2026-06-15T12:00:00.000Z',
        elapsedSeconds: 900,
        total: 15,
        officialCount: 5,
        syntheticCount: 10,
        correct: 12,
        wrong: 1,
        blank: 2,
        overallPercent: 77.78,
        officialPercent: 80,
        syntheticPercent: 76.67,
        subjectPercents: { solids: 77.78 },
      },
    ],
    mockSeenIds: ['q2', 'q3'],
    planner: { ...defaultPlannerConfig('soil'), dailyHours: 6 },
  };

  const merged = mergeStudy(base, incoming);
  assert.ok(merged);
  assert.equal(merged.motivation?.blueprintPoints, 110);
  assert.equal(merged.motivation?.claimedRewardIds.length, 2);
  assert.equal(merged.motivation?.unlockedGearIds.length, 3);
  assert.equal(merged.motivation?.restDaysUsed.length, 2);
  assert.equal(merged.city?.unlockedLandmarkIds.length, 2);
  assert.equal(merged.mockHistory?.length, 2);
  assert.equal(merged.mockHistory?.[0].id, 'mock_b');
  assert.deepEqual(merged.mockSeenIds, ['q1', 'q2', 'q3']);
  assert.equal(merged.planner?.dailyHours, 6);
  assert.equal(merged.planner?.subdisciplineId, 'geotechnical');

  // Verify validateJourney accepts the full merged progress
  const p = { ...initialProgress('exam', 4), study: merged };
  const validated = validateJourney(p);
  assert.ok(validated);
  assert.equal(validated.study?.motivation?.claimedRewardIds.length, 2);
  assert.equal(validated.study?.mockHistory?.length, 2);
});
