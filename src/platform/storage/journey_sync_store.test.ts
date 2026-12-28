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

test('purgeJourneyUserCache sweeps all account-scoped ::userId and ::userId:: keys without touching guest or other accounts', () => {
  const values = new Map<string, string>();
  const original = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      localStorage: {
        get length() { return values.size; },
        key: (i: number) => [...values.keys()][i] ?? null,
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value),
        removeItem: (key: string) => values.delete(key),
      },
    },
  });
  try {
    // Account A keys across Journey, Arshad, Custom Exam, Focus, Reverse Konkoor, and Lesson Note Drafts
    values.set('daneshkade_journey_user_v1::user-a', '{"xp":50}');
    values.set('omran_arshad_timed_exam_v1::user-a', '{"year":1404}');
    values.set('omran_custom_exam_draft_v1::user-a', '{"examIdx":2}');
    values.set('omran_custom_exam_report_v1::user-a', '{"netPercent":40}');
    values.set('omran_focus_v1::user-a', '{"active":true}');
    values.set('omran_reverse_konkoor_v1::user-a', '{"answered":3}');
    values.set('daneshkade_study_note_draft_v1::user-a::f3_phase', 'یادداشت خصوصی کاربر الف');

    // Account B and Guest keys that MUST survive
    values.set('daneshkade_journey_user_v1::user-b', '{"xp":90}');
    values.set('daneshkade_study_note_draft_v1::user-b::f3_phase', 'یادداشت خصوصی کاربر ب');
    values.set('daneshkade_study_note_draft_v1::guest::f3_phase', 'پیش‌نویس مهمان');
    values.set('omran_focus_v1', '{"guest":true}');

    purgeJourneyUserCache('user-a');

    assert.equal(values.has('daneshkade_journey_user_v1::user-a'), false);
    assert.equal(values.has('omran_arshad_timed_exam_v1::user-a'), false);
    assert.equal(values.has('omran_custom_exam_draft_v1::user-a'), false);
    assert.equal(values.has('omran_custom_exam_report_v1::user-a'), false);
    assert.equal(values.has('omran_focus_v1::user-a'), false);
    assert.equal(values.has('omran_reverse_konkoor_v1::user-a'), false);
    assert.equal(values.has('daneshkade_study_note_draft_v1::user-a::f3_phase'), false);

    assert.equal(values.get('daneshkade_journey_user_v1::user-b'), '{"xp":90}');
    assert.equal(values.get('daneshkade_study_note_draft_v1::user-b::f3_phase'), 'یادداشت خصوصی کاربر ب');
    assert.equal(values.get('daneshkade_study_note_draft_v1::guest::f3_phase'), 'پیش‌نویس مهمان');
    assert.equal(values.get('omran_focus_v1'), '{"guest":true}');
  } finally {
    if (original) Object.defineProperty(globalThis, 'window', original);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});

