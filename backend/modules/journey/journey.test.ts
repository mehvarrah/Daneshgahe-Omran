import test from 'node:test';
import assert from 'node:assert/strict';
import { InMemoryJourneyRepository } from './memory_repo.ts';
import { InMemoryLearningRepository } from '../learning/memory_repo.ts';
import { initialProgress, progressSchema } from '../../../src/lib/journey/progress_state.ts';
import { applyAttemptEvents } from '../../../src/lib/journey/sync_merge.ts';
import { PLACEMENT_SKILL_DOMAINS } from '../../../src/data/journey/journey_mastery_catalog.ts';

const events = PLACEMENT_SKILL_DOMAINS.map(({ missionId }) => ({
  attemptId: missionId, itemId: missionId, slot: 1, ok: true,
  mode: 'placement' as const, answeredAt: '2026-01-02T12:00:00.000Z',
}));

test('journey repository keeps all credits, FSRS and XP on concurrent device retries and guest import', async () => {
  const repo = new InMemoryJourneyRepository();
  const first = { userId: 'a', pendingAttempts: events.slice(0, 2) };
  await repo.sync(first);
  const second = await repo.sync({ userId: 'a', baseServerSeq: 0, pendingAttempts: events });
  assert.equal(second.duplicateCount, 2);
  assert.equal(second.conflictMerged, true);
  const progress = progressSchema.parse(second.state.progress);
  assert.deepEqual(progress, applyAttemptEvents(null, events));
  assert.equal(progress.placed.length, 4);
  assert.equal(progress.xp, 40);
  assert.equal((await repo.sync(first)).appliedCount, 0);
  assert.equal(await repo.getState('b'), null);
  const guest = { userId: 'a', migrationId: 'm', guestProgress: { ...initialProgress('exam', 4), placed: ['volume', 'stress'] } };
  const migrated = await repo.migrateGuest(guest);
  assert.equal(progressSchema.parse(migrated.state.progress).placed.length, 5);
  assert.equal((await repo.migrateGuest(guest)).alreadyMigrated, true);
  await assert.rejects(repo.migrateGuest({ ...guest, migrationId: 'bad', guestProgress: {} }));
  assert.deepEqual((await repo.getState('a'))?.progress, migrated.state.progress);
});

test('v1 credits without events can sync once without extra XP or a fictitious review', async () => {
  const repo = new InMemoryJourneyRepository();
  const input = { userId: 'legacy', pendingAttempts: [], placed: ['volume', 'stress', 'pressure'] };
  const first = await repo.sync(input);
  const retry = await repo.sync(input);
  assert.deepEqual(retry.state, first.state);
  assert.equal(first.state.progress.xp, 0);
  assert.deepEqual(first.state.progress.records, {});
  assert.deepEqual(first.state.progress.placed, input.placed);
  const preferences = { goal: 'graduate' as const, target: 8 as const, specialty: 'structures' as const };
  await repo.sync({ ...input, preferences });
  const result = await repo.migrateGuest({
    userId: input.userId, migrationId: 'legacy-only',
    guestProgress: { ...initialProgress('exam', 4), study: { history: [] } },
  });
  assert.equal(result.state.progress.goal, 'graduate');
  assert.equal(result.state.progress.target, 8);
});

test('a live exam fingerprint is idempotent and only unique inside the same account', async () => {
  const repo = new InMemoryLearningRepository();
  const data = { examKind: 'practice' as const, examId: 'arshad-1264-1405', score: 1, total: 25, fingerprint: 'live:attempt' };
  const a = await repo.createExamAttempt('a', data);
  const retry = await repo.createExamAttempt('a', { ...data, score: 2 });
  assert.deepEqual(retry, a);
  assert.notEqual((await repo.createExamAttempt('b', data)).id, a.id);
  assert.equal((await repo.listExamAttempts('a')).length, 1);
});

test('arcade XP survives retries and two devices without changing lesson XP or reviews', async () => {
  const repo = new InMemoryJourneyRepository();
  const save = (source: string, xp: number) => repo.sync({
    userId: 'player', pendingAttempts: [], study: { arcadeXp: { [source]: xp } },
  });
  await save('browserA', 100);
  await save('browserB', 50);
  await save('browserA', 340);
  await save('browserA', 340);
  const retry = await save('browserA', 100);
  const progress = progressSchema.parse(retry.state.progress);
  assert.deepEqual(progress.study?.arcadeXp, { browserA: 340, browserB: 50 });
  assert.equal(progress.xp, 0);
  assert.deepEqual(progress.records, {});
  assert.equal(await repo.getState('other'), null);
});
