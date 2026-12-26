import test from 'node:test';
import assert from 'node:assert/strict';
import {
  journeyKey, readJourneyPendingOps, readJourneySyncMeta, readJourneyUserCache,
  readGuestJourneyRaw, writeGuestJourneyRaw, writeJourneyUserCache, writeJourneyPendingOps, writeJourneySyncMeta,
  clearGuestJourneyCache, purgeJourneyUserCache, purgeOtherJourneyUserCaches,
} from './journey_sync_store';

test('guest, two account queues, unsent goals and active exams are independent', () => {
  const values = new Map<string, string>();
  const original = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', {
    configurable: true, value: { localStorage: {
      get length() { return values.size; },
      key: (i: number) => [...values.keys()][i] ?? null,
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    } },
  });
  try {
    writeGuestJourneyRaw({ xp: 5 });
    writeJourneyUserCache('a', { xp: 10 });
    writeJourneyUserCache('b', { xp: 20 });
    writeJourneySyncMeta('a', { serverSeq: 3, lastSyncedAt: null, preferencesRevision: 'new', studyRevision: 'exam' });
    writeJourneyPendingOps('a', [{
      attemptId: 'offline', itemId: 'volume', slot: 0, mode: 'lesson', ok: true, answeredAt: new Date().toISOString(),
    }]);
    assert.notEqual(journeyKey('exam', 'a'), journeyKey('exam', 'b'));
    assert.equal(journeyKey('exam', null), 'exam');
    assert.equal(readJourneySyncMeta('a').preferencesRevision, 'new');
    assert.equal(readJourneySyncMeta('a').studyRevision, 'exam');
    assert.equal(readJourneyPendingOps('a').length, 1);
    assert.deepEqual(readJourneyPendingOps('b'), []);
    writeJourneyUserCache('c', { xp: 30 });
    purgeOtherJourneyUserCaches('b');
    assert.equal(readJourneyUserCache('c'), null);
    assert.deepEqual(readJourneyUserCache('a'), { xp: 10 });
    assert.equal(readJourneyPendingOps('a').length, 1);
    purgeJourneyUserCache('a');
    assert.equal(readJourneyUserCache('a'), null);
    assert.deepEqual(readJourneyUserCache('b'), { xp: 20 });
    assert.deepEqual(readGuestJourneyRaw(), { xp: 5 });
    clearGuestJourneyCache();
    assert.equal(readGuestJourneyRaw(), null);
  } finally {
    if (original) Object.defineProperty(globalThis, 'window', original);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});
