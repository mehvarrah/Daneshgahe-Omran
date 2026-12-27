import test from 'node:test';
import assert from 'node:assert/strict';
import { scanLocalGuestData, type ReadableStorageLike } from './migration_scanner';

function createFakeStorage(initial: Record<string, string>): ReadableStorageLike {
  const map = new Map(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    key(index: number) {
      return [...map.keys()][index] ?? null;
    },
    getItem(k: string) {
      return map.get(k) ?? null;
    },
  };
}

test('scanLocalGuestData collects v1, legacy fac03/fac04, Chopra, and reader keys read-only with exact UTF-8 notes', () => {
  const persianNote = 'یادداشت فصل ۸ چوپرا — روش ریلی و تغییرشکل دودکش ۳۰ متری';
  const legacyFac04Note = 'یادداشت قدیمی راهسازی — طرح هندسی قوس افقی';

  const initial: Record<string, string> = {
    daneshkade_completed_lessons_v1: JSON.stringify(['f7_ch08', 'f3_soil_intro']),
    mecmovies_completed_v1: JSON.stringify(['m01_stress']),
    daneshkade_study_bookmarks_v1: JSON.stringify(['f7_ch08']),
    daneshkade_fac03_bookmarks: JSON.stringify(['f3_soil_intro', 'f7_ch08']),
    daneshkade_fac04_bookmarks: JSON.stringify(['f4_highway_geo']),
    mecmovies_saved_v1: JSON.stringify(['m01_stress']),
    daneshkade_study_notes_v1: JSON.stringify({ f7_ch08: persianNote }),
    daneshkade_fac04_notes: JSON.stringify({ f4_highway_geo: legacyFac04Note }),
    daneshkade_last_lesson_v1: JSON.stringify({ facultyId: 'fac07', lessonId: 'f7_ch08' }),
    'chopra:reading-part:v1:8': '3',
    'chopra:reading-part:v1:6': '2',
    civil_uni_chopra_flashcards_v1: JSON.stringify({
      ch8_c1: { easeFactor: 2.5, intervalDays: 3, repetitions: 2 },
    }),
    civil_uni_chopra_exam_scores_v1: JSON.stringify({ f7_ch08_quiz: { score: 2, total: 3 } }),
    omran_reader_bookmarks_v1: JSON.stringify([{ docId: 'f7_ch08', headingId: 'sec-8-2', label: 'ریلی' }]),
    omran_reader_progress_v1: JSON.stringify({ f7_ch08: { progressPct: 65, scrollY: 1200 } }),
    daneshkade_fac03_notes: '{corrupt-json',
  };

  const storage = createFakeStorage(initial);
  const scan = scanLocalGuestData(storage);

  assert.equal(scan.hasAnyData, true);
  assert.equal(scan.counts.completedLessons, 2);
  assert.equal(scan.counts.completedModules, 1);
  // 3 unique lesson bookmarks + 1 module + 1 reader anchor = 5
  assert.equal(scan.counts.bookmarks, 5);
  assert.equal(scan.counts.notes, 2);
  // f7_ch08 + f7_ch06 = 2 unique positions
  assert.equal(scan.counts.studyPositions, 2);
  assert.equal(scan.counts.examAttempts, 1);
  assert.equal(scan.counts.flashcards, 1);
  assert.equal(scan.counts.corruptKeys, 1);
  assert.deepEqual(scan.payload.corruptLocalKeys, ['daneshkade_fac03_notes']);
  assert.equal(scan.payload.lessonNotes.f7_ch08, persianNote);
  assert.equal(scan.payload.legacyFac04Notes.f4_highway_geo, legacyFac04Note);
  assert.deepEqual(scan.payload.chopraReadingParts, { '8': 3, '6': 2 });
  assert.equal(scan.payload.readerProgress.f7_ch08.progressPct, 65);
  // Ensure source storage is completely untouched
  assert.equal(storage.getItem('daneshkade_study_notes_v1'), initial.daneshkade_study_notes_v1);
  assert.equal(storage.getItem('daneshkade_fac03_notes'), '{corrupt-json');
});

test('scanLocalGuestData returns clean empty state when storage is empty or unavailable', () => {
  const empty = scanLocalGuestData(createFakeStorage({}));
  assert.equal(empty.hasAnyData, false);
  assert.equal(empty.counts.totalItems, 0);

  const nullScan = scanLocalGuestData(null);
  assert.equal(nullScan.hasAnyData, false);
});
