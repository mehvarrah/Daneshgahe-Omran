import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyPendingOpsToCompletedSet,
  applyPendingOpsToLibraryItems,
  computeSyncRetryDelayMs,
  enqueueUserSyncOperation,
  markQueuedOperationsRetry,
  purgeOtherUsersSyncCaches,
  purgeUserSyncCache,
  readActiveSyncOwner,
  readUserSyncMeta,
  readUserSyncQueue,
  removeQueuedOperationsById,
  selectPushableOperationsForUser,
  writeUserSyncMeta,
  type StorageLike,
} from './sync_queue.ts';

class MemoryStorage implements StorageLike {
  private map = new Map<string, string>();
  get length(): number {
    return this.map.size;
  }
  key(index: number): string | null {
    return [...this.map.keys()][index] ?? null;
  }
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
}

test('sync_queue: strict per-user isolation prevents User A ops from ever leaking to User B', () => {
  const storage = new MemoryStorage();
  storage.setItem('daneshkade_completed_lessons_v1', '["f1_equilibrium"]');

  const { op: opA } = enqueueUserSyncOperation(
    'user-a',
    {
      entityType: 'lesson_note',
      opKind: 'upsert',
      payload: { contentId: 'f7_ch08', body: 'یادداشت آفلاین کاربر الف' },
    },
    storage
  );
  writeUserSyncMeta({ ownerUserId: 'user-a', cursor: 14, lastSyncedAt: '2026-12-22T00:00:00Z' }, storage);

  assert.equal(readUserSyncQueue('user-a', storage).length, 1);
  assert.equal(readUserSyncQueue('user-b', storage).length, 0);

  // Even if caller mistakenly passes User A's queue array under User B's session, selector rejects it!
  const userAOps = readUserSyncQueue('user-a', storage);
  assert.equal(selectPushableOperationsForUser(userAOps, 'user-b').length, 0);
  assert.equal(selectPushableOperationsForUser(userAOps, 'user-a').length, 1);

  // Account switch to user-b purges user-a's signed-in sync cache while leaving guest localStorage intact
  const purged = purgeOtherUsersSyncCaches('user-b', storage);
  assert.equal(purged, 2);
  assert.equal(readUserSyncQueue('user-a', storage).length, 0);
  assert.equal(readUserSyncMeta('user-a', storage).cursor, 0);
  assert.equal(readActiveSyncOwner(storage), 'user-b');
  assert.equal(storage.getItem('daneshkade_completed_lessons_v1'), '["f1_equilibrium"]');

  // Purge specific user cache on logout
  enqueueUserSyncOperation(
    'user-b',
    {
      entityType: 'lesson_progress',
      opKind: 'set_state',
      payload: { contentKind: 'lesson', contentId: 'f7_ch08', facultyId: 'fac07', status: 'completed' },
    },
    storage
  );
  purgeUserSyncCache('user-b', storage);
  assert.equal(readUserSyncQueue('user-b', storage).length, 0);
  assert.equal(readActiveSyncOwner(storage), null);
  assert.ok(opA.opId.length >= 32);
});

test('sync_queue: exponential retry backoff and removal after acknowledgement', () => {
  const storage = new MemoryStorage();
  assert.equal(computeSyncRetryDelayMs(0), 1000);
  assert.equal(computeSyncRetryDelayMs(1), 2000);
  assert.equal(computeSyncRetryDelayMs(2), 4000);
  assert.equal(computeSyncRetryDelayMs(6), 30000);

  const { op } = enqueueUserSyncOperation(
    'user-a',
    {
      entityType: 'lesson_bookmark',
      opKind: 'delete',
      payload: { contentKind: 'lesson', contentId: 'f7_ch08', anchorId: '', label: '', saved: false },
    },
    storage
  );

  const retried = markQueuedOperationsRetry('user-a', new Set([op.opId]), 'offline', 10_000, storage);
  assert.equal(retried[0].attempts, 1);
  assert.equal(retried[0].nextRetryAt, 12_000);

  const afterAck = removeQueuedOperationsById('user-a', new Set([op.opId]), storage);
  assert.equal(afterAck.length, 0);
});

test('sync_queue: optimistic pending overlay reflects offline completions, notes, and tombstoned deletes', () => {
  const storage = new MemoryStorage();
  enqueueUserSyncOperation(
    'user-a',
    {
      entityType: 'lesson_progress',
      opKind: 'set_state',
      payload: { contentKind: 'lesson', contentId: 'f7_ch08', facultyId: 'fac07', status: 'completed' },
    },
    storage
  );
  enqueueUserSyncOperation(
    'user-a',
    {
      entityType: 'lesson_bookmark',
      opKind: 'delete',
      payload: { contentKind: 'lesson', contentId: 'f4_geom', anchorId: '', label: '', saved: false },
    },
    storage
  );
  enqueueUserSyncOperation(
    'user-a',
    {
      entityType: 'lesson_note',
      opKind: 'upsert',
      payload: { contentId: 'f7_ch08', body: 'یادداشت آفلاین جدید' },
    },
    storage
  );

  const pending = readUserSyncQueue('user-a', storage);
  const completedSet = applyPendingOpsToCompletedSet(['f1_equilibrium'], pending);
  assert.equal(completedSet.has('f1_equilibrium'), true);
  assert.equal(completedSet.has('f7_ch08'), true);

  const overlaid = applyPendingOpsToLibraryItems(
    [
      {
        itemType: 'bookmark',
        id: 'bm-1',
        contentKind: 'lesson',
        contentId: 'f4_geom',
        facultyId: 'fac04',
        anchorId: '',
        label: 'قوس افقی',
        body: '',
        conflictParentId: null,
        version: 1,
        updatedAt: '2026-12-21T00:00:00Z',
      },
    ],
    pending
  );
  assert.equal(overlaid.some((i) => i.contentId === 'f4_geom'), false, 'Tombstoned bookmark must disappear');
  assert.equal(overlaid.some((i) => i.contentId === 'f7_ch08' && i.body === 'یادداشت آفلاین جدید'), true);
});
