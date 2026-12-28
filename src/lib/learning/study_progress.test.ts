import assert from 'node:assert/strict';
import test, { beforeEach } from 'node:test';
import {
  STUDY_STORAGE_KEYS,
  STUDY_WRITE_OK,
  clearLessonNoteDraft,
  lessonNoteDraftKey,
  purgeUserLessonNoteDrafts,
  readCompletedLessonIds,
  readLessonBookmarks,
  readLessonNoteDraft,
  readLessonNotes,
  saveLessonNote,
  saveLessonNoteDraft,
  saveMathPlacementResult,
  toggleLessonBookmark,
  toggleLessonCompleted,
  writeLastStudiedLesson,
} from './study_progress';

const store = new Map<string, string>();
let failWrites = false;

const localStorageMock = {
  get length() {
    return store.size;
  },
  key: (index: number) => [...store.keys()][index] ?? null,
  getItem: (key: string) => store.get(key) ?? null,
  setItem: (key: string, value: string) => {
    if (failWrites) throw new Error('QuotaExceededError');
    store.set(key, String(value));
  },
  removeItem: (key: string) => {
    store.delete(key);
  },
};

(globalThis as unknown as { window: unknown }).window = {
  localStorage: localStorageMock,
  dispatchEvent: () => true,
};

beforeEach(() => {
  store.clear();
  failWrites = false;
});

test('guest writers report success and keep their usual return values', () => {
  const completed = toggleLessonCompleted('f1_vectors');
  assert.equal(completed[STUDY_WRITE_OK], true);
  assert.deepEqual([...completed], ['f1_vectors']);
  assert.deepEqual(readCompletedLessonIds(), ['f1_vectors']);

  const bookmarks = toggleLessonBookmark('f4_earthwork');
  assert.equal(bookmarks[STUDY_WRITE_OK], true);
  assert.deepEqual(readLessonBookmarks(), ['f4_earthwork']);

  const notes = saveLessonNote('f4_earthwork', 'یادداشت من');
  assert.equal(notes[STUDY_WRITE_OK], true);
  assert.equal(notes['f4_earthwork'], 'یادداشت من');
  // The success flag must not pollute the notes map seen by existing callers.
  assert.deepEqual(Object.keys(notes), ['f4_earthwork']);
  assert.equal(JSON.stringify(notes), JSON.stringify({ f4_earthwork: 'یادداشت من' }));
  assert.equal(readLessonNotes()['f4_earthwork'], 'یادداشت من');

  assert.equal(writeLastStudiedLesson('fac04', 'f4_earthwork'), true);
  assert.equal(
    saveMathPlacementResult({
      answers: {}, score: 1, total: 2, recommendedTrackId: 'A', remedialCourseIds: [],
    }),
    true
  );
});

test('guest writers report failure instead of silently pretending to save', () => {
  failWrites = true;

  const completed = toggleLessonCompleted('f1_vectors');
  assert.equal(completed[STUDY_WRITE_OK], false);
  assert.deepEqual(readCompletedLessonIds(), []);

  const bookmarks = toggleLessonBookmark('f4_earthwork');
  assert.equal(bookmarks[STUDY_WRITE_OK], false);
  assert.deepEqual(readLessonBookmarks(), []);

  const notes = saveLessonNote('f4_earthwork', 'یادداشت من');
  assert.equal(notes[STUDY_WRITE_OK], false);
  assert.deepEqual(readLessonNotes(), {});

  assert.equal(writeLastStudiedLesson('fac04', 'f4_earthwork'), false);
  assert.equal(
    saveMathPlacementResult({
      answers: {}, score: 1, total: 2, recommendedTrackId: 'A', remedialCourseIds: [],
    }),
    false
  );
  assert.equal(store.size, 0);
});

test('unsaved note drafts are stored per lesson and restored on return', () => {
  assert.equal(readLessonNoteDraft('f1_vectors'), null);

  assert.equal(saveLessonNoteDraft('f1_vectors', 'پیش‌نویس درس اول'), true);
  assert.equal(saveLessonNoteDraft('f4_earthwork', 'پیش‌نویس درس دوم'), true);
  assert.equal(readLessonNoteDraft('f1_vectors'), 'پیش‌نویس درس اول');
  assert.equal(readLessonNoteDraft('f4_earthwork'), 'پیش‌نویس درس دوم');

  // Clearing the text is itself an unsaved draft, distinct from "no draft".
  assert.equal(saveLessonNoteDraft('f1_vectors', ''), true);
  assert.equal(readLessonNoteDraft('f1_vectors'), '');

  assert.equal(clearLessonNoteDraft('f1_vectors'), true);
  assert.equal(readLessonNoteDraft('f1_vectors'), null);
  assert.equal(readLessonNoteDraft('f4_earthwork'), 'پیش‌نویس درس دوم');

  failWrites = true;
  assert.equal(saveLessonNoteDraft('f1_vectors', 'ذخیره نمی‌شود'), false);
  assert.equal(readLessonNoteDraft('f1_vectors'), null);
});

test('lesson note drafts are strictly isolated per account owner and purged on logout', () => {
  // Legacy unscoped draft is readable only by guest, NEVER by signed-in accounts
  store.set(`${STUDY_STORAGE_KEYS.noteDraftPrefix}f3_phase`, 'پیش‌نویس قدیمی مهمان');
  assert.equal(readLessonNoteDraft('f3_phase', 'guest'), 'پیش‌نویس قدیمی مهمان');
  assert.equal(readLessonNoteDraft('f3_phase', 'user-a'), null);

  assert.equal(saveLessonNoteDraft('f3_phase', 'یادداشت خصوصی الف', 'user-a'), true);
  assert.equal(saveLessonNoteDraft('f3_phase', 'یادداشت خصوصی ب', 'user-b'), true);
  assert.equal(saveLessonNoteDraft('f3_phase', 'یادداشت جدید مهمان', 'guest'), true);

  assert.equal(lessonNoteDraftKey('f3_phase', 'user-a'), 'daneshkade_study_note_draft_v1::user-a::f3_phase');
  assert.equal(readLessonNoteDraft('f3_phase', 'user-a'), 'یادداشت خصوصی الف');
  assert.equal(readLessonNoteDraft('f3_phase', 'user-b'), 'یادداشت خصوصی ب');
  assert.equal(readLessonNoteDraft('f3_phase', 'guest'), 'یادداشت جدید مهمان');

  // Purging user-a removes only user-a drafts
  purgeUserLessonNoteDrafts('user-a');
  assert.equal(readLessonNoteDraft('f3_phase', 'user-a'), null);
  assert.equal(readLessonNoteDraft('f3_phase', 'user-b'), 'یادداشت خصوصی ب');
  assert.equal(readLessonNoteDraft('f3_phase', 'guest'), 'یادداشت جدید مهمان');
});

