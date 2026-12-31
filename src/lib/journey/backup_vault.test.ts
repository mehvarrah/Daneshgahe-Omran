import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createJourneyBackupBundle,
  mergeRestoredBackup,
  sha256Hex,
  verifyAndParseJourneyBackup,
} from './backup_vault';
import { initialProgress, recordAnswer } from './progress_state';
import { emptyMotivationStore } from './motivation_engine';
import { emptyCityStore } from './capstone_city_engine';
import { defaultPlannerConfig } from './smart_planner';
import { trackIds } from './mission_catalog';
import { missionItems } from './progress';

test('sha256Hex matches FIPS 180-4 standard test vectors', () => {
  assert.equal(
    sha256Hex(''),
    'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
  );
  assert.equal(
    sha256Hex('abc'),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
  );
});

test('createJourneyBackupBundle & verifyAndParseJourneyBackup round-trip full state and catch tampering', () => {
  const now = new Date('2026-06-15T10:00:00.000Z');
  const firstMission = trackIds('exam')[0];
  const item = missionItems(firstMission)[0];
  let p = initialProgress('exam', 4);
  p = recordAnswer(p, item, true, 'lesson', now);
  p = {
    ...p,
    study: {
      motivation: {
        ...emptyMotivationStore(),
        blueprintPoints: 125,
        claimedRewardIds: ['weekly:2026-W25:mission_1', 'badge:structural'],
        unlockedGearIds: ['gear_classic_helmet', 'gear_laser_level'],
      },
      city: {
        ...emptyCityStore(),
        unlockedLandmarkIds: ['landmark_library', 'landmark_bridge'],
      },
      planner: {
        ...defaultPlannerConfig('structures'),
        dailyHours: 5,
      },
      mockHistory: [
        {
          id: 'mock_001',
          bookletCode: 'SIM-412A',
          blueprintId: 'modern_110',
          sourceMix: 'balanced_50_50',
          focusSubjectId: 'all',
          completedAt: '2026-06-15T09:00:00.000Z',
          elapsedSeconds: 3600,
          total: 110,
          officialCount: 55,
          syntheticCount: 55,
          correct: 66,
          wrong: 12,
          blank: 32,
          overallPercent: 56.36,
          officialPercent: 54.55,
          syntheticPercent: 58.18,
          subjectPercents: { solids: 70, math: 50 },
        },
      ],
      mockSeenIds: ['arshad1405_q001', 'syn_solids_001'],
    },
  };

  const { bundle, jsonText, filename } = createJourneyBackupBundle(p, now);
  assert.equal(bundle.format, 'daneshgahe_omran_journey_backup_v2');
  assert.match(filename, /^daneshgahe-omran-journey-backup-2026-06-15\.json$/);
  assert.equal(bundle.summary.xp, 10);
  assert.equal(bundle.summary.completedItems, 1);
  assert.equal(bundle.summary.mockExamsCount, 1);
  assert.equal(bundle.summary.claimedRewardsCount, 2);

  // Valid round-trip
  const parsed = verifyAndParseJourneyBackup(jsonText);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.verifiedChecksum, true);
  assert.equal(parsed.sourceFormat, 'journey_backup_v2');
  assert.equal(parsed.progress.xp, 10);
  assert.equal(parsed.progress.study?.motivation?.blueprintPoints, 125);
  assert.equal(parsed.progress.study?.city?.unlockedLandmarkIds.length, 2);
  assert.equal(parsed.progress.study?.mockHistory?.length, 1);
  assert.equal(parsed.progress.study?.planner?.dailyHours, 5);

  // Tamper detection: alter payload data inside JSON without updating checksum
  const tampered = jsonText.replace('"blueprintPoints": 125', '"blueprintPoints": 9999');
  const tamperedResult = verifyAndParseJourneyBackup(tampered);
  assert.equal(tamperedResult.ok, false);
  if (!tamperedResult.ok) {
    assert.equal(tamperedResult.code, 'CHECKSUM_MISMATCH');
  }

  // Corrupt JSON detection
  const corruptResult = verifyAndParseJourneyBackup('{invalid json');
  assert.equal(corruptResult.ok, false);
  if (!corruptResult.ok) {
    assert.equal(corruptResult.code, 'INVALID_JSON');
  }
});

test('verifyAndParseJourneyBackup accepts official account_export_v1 documents containing journeyState', () => {
  const now = new Date('2026-06-15T10:00:00.000Z');
  const firstMission = trackIds('engineer')[0];
  let p = initialProgress('engineer', 4);
  p = recordAnswer(p, missionItems(firstMission)[0], true, 'lesson', now);

  const accountExport = JSON.stringify({
    schemaVersion: 1,
    exportFormat: 'daneshgahe_omran_account_export_v1',
    exportedAt: '2026-06-15T11:00:00.000Z',
    journeyState: {
      serverSeq: 7,
      updatedAt: '2026-06-15T10:59:00.000Z',
      progress: p,
    },
  });

  const parsed = verifyAndParseJourneyBackup(accountExport);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.sourceFormat, 'account_export_v1');
  assert.equal(parsed.progress.xp, 10);
});

test('mergeRestoredBackup is strictly non-destructive: older backup never erases newer progress or rewards', () => {
  const ids = trackIds('exam');
  const itemA = missionItems(ids[0])[0];
  const itemB = missionItems(ids[1])[0];

  // Older backup has itemA + reward_A + landmark_A
  let backup = initialProgress('exam', 4);
  backup = recordAnswer(backup, itemA, true, 'lesson', new Date('2026-06-10T10:00:00.000Z'));
  backup = {
    ...backup,
    study: {
      motivation: {
        ...emptyMotivationStore(),
        blueprintPoints: 60,
        claimedRewardIds: ['reward_A'],
        unlockedGearIds: ['gear_classic_helmet', 'gear_old'],
      },
      city: {
        ...emptyCityStore(),
        unlockedLandmarkIds: ['landmark_A'],
      },
    },
  };

  // Current device has itemB (newer!) + reward_B + landmark_B
  let current = initialProgress('exam', 4);
  current = recordAnswer(current, itemB, true, 'lesson', new Date('2026-06-15T10:00:00.000Z'));
  current = {
    ...current,
    study: {
      motivation: {
        ...emptyMotivationStore(),
        blueprintPoints: 90,
        claimedRewardIds: ['reward_B'],
        unlockedGearIds: ['gear_classic_helmet', 'gear_new'],
      },
      city: {
        ...emptyCityStore(),
        unlockedLandmarkIds: ['landmark_B'],
      },
    },
  };

  const { merged, delta } = mergeRestoredBackup(current, backup);
  assert.ok(merged.records[`${itemA.id}.${itemA.slot}`]?.passed, 'Backup item A restored');
  assert.ok(merged.records[`${itemB.id}.${itemB.slot}`]?.passed, 'Newer item B preserved');
  assert.equal(delta.addedRecords, 1);
  assert.ok(merged.study?.motivation?.claimedRewardIds.includes('reward_A'));
  assert.ok(merged.study?.motivation?.claimedRewardIds.includes('reward_B'));
  assert.ok(merged.study?.motivation?.unlockedGearIds.includes('gear_old'));
  assert.ok(merged.study?.motivation?.unlockedGearIds.includes('gear_new'));
  assert.ok(merged.study?.city?.unlockedLandmarkIds.includes('landmark_A'));
  assert.ok(merged.study?.city?.unlockedLandmarkIds.includes('landmark_B'));
});
