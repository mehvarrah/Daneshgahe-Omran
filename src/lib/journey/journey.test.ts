import test from 'node:test';
import assert from 'node:assert/strict';
import { specialties, stagesFor, type Goal, type Specialty } from '../../data/journey';
import { parseAppLocation } from '../routing/hash_route';
import { validateProgressBackup } from '../../platform/storage/safe_storage';
import { missionIds, loadMission, parseNumber, trackIds } from './missions';
import { completed, initialProgress, missionItems, plan, recordAnswer, sprintItems, validateJourney } from './progress';
import { fromSql, addDays, today } from './scheduler';

const date = new Date(2026, 11, 31, 16, 0);
const first = missionItems('volume')[0];
const second = missionItems('volume')[1];

test('Journey routes support direct, legacy and backup navigation', () => {
  for (const route of [{ pathname: '/journey' }, { hash: '#journey' }]) {
    const parsed = parseAppLocation(route);
    assert.equal(parsed.activeView, 'journey');
    assert.equal(parsed.canonicalPath, '/journey');
  }
  const journey = recordAnswer(initialProgress('graduate', 4, 'water'), first, true, 'lesson', date);
  const backup = validateProgressBackup(JSON.stringify({ schemaVersion: 1, completedIds: [], savedIds: [], journey }));
  assert.deepEqual(validateJourney(backup?.journey), journey);
  assert.equal(validateJourney({ ...journey, goal: 'x' }), null);
  // Unknown/legacy entries are dropped; the valid progress is salvaged.
  assert.deepEqual(validateJourney({ ...journey, records: { 'volume.0': {} } })?.records, {});
  assert.deepEqual(validateJourney({ ...journey, placed: ['f1_vectors'] })?.placed, []);
  assert.deepEqual(validateJourney({ ...journey, records: { 'volume.0': { ...journey.records['volume.0'], card: { ...journey.records['volume.0'].card, due: 'x' } } } })?.records, {});
});

test('All journey missions load bilingual content with complete scorable questions and live course routes', async () => {
  assert.ok(missionIds.length >= 150);
  for (const id of missionIds) {
    for (const fa of [true, false]) {
      const mission = await loadMission(id, fa);
      assert.ok(mission.notes.length > 0 && mission.notes.every(note => note.trim()), id);
      assert.ok(mission.title.every(title => title.trim()), id);
      const url = new URL(mission.lessonUrl, 'https://localhost');
      const route = parseAppLocation(url);
      assert.ok(['faculties', 'chapter'].includes(route.activeView), id);
      if (route.activeView === 'faculties') {
        assert.ok(route.selectedFacultyId, id);
        if (route.selectedFacultyId !== 'fac13') assert.ok(route.selectedLessonId, id);
      }
      if (/^f[0-9]/.test(id)) {
        assert.ok(mission.worked?.steps.length && mission.hint?.trim(), id);
        assert.ok(fa ? mission.worked.titleFa : mission.worked.titleEn, id);
      }
      assert.equal(mission.questions.length, missionItems(id).length, id);
      for (const q of mission.questions) {
        assert.ok(q.prompt.trim() && q.solution.trim(), id);
        assert.ok(Number.isFinite(q.answer), id);
        if (q.options) {
          assert.ok(q.options.length > 1 && q.options[q.answer]?.trim(), id);
          assert.equal(new Set(q.options).size, q.options.length, id);
          assert.ok(q.options.every(o => o.trim()), id);
        } else {
          assert.equal(parseNumber(String(q.answer)), q.answer, id);
        }
      }
    }
  }
});

test('Every path is completable, branches are unique and sprints span five chapters', () => {
  for (const goal of ['exam', 'engineer', 'graduate'] as Goal[]) {
    for (const branch of Object.keys(specialties) as Specialty[]) {
      const ids = trackIds(goal, branch);
      assert.equal(ids.length, new Set(ids).size);
      const chapters = stagesFor(goal, branch);
      const sample = sprintItems(goal, branch);
      assert.equal(sample.length, 5);
      assert.equal(new Set(sample.map(item => chapters.findIndex(s => s.ids.includes(item.id)))).size, 5);
      let p = initialProgress(goal, 4, branch);
      for (const id of ids) {
        assert.equal(plan(p, date).next, id);
        for (const item of missionItems(id)) p = recordAnswer(p, item, true, 'lesson', date);
      }
      assert.equal(plan(p, date).next, undefined);
      assert.equal(plan(p, date).finished.length, ids.length);
      assert.ok(validateJourney(p));
    }
  }
});

test('Placement skips demonstrated skills only, changing chapters grants no credit', () => {
  let p = recordAnswer(initialProgress('exam', 2), second, true, 'placement', date);
  assert.equal(plan(p, date).next, 'moment');
  p = recordAnswer(p, {id: 'moment', slot: 1}, false, 'placement', date);
  assert.equal(plan(p, date).next, 'moment');
  const moved = plan({ ...p, startAt: 'f3_phase' }, date);
  assert.equal(moved.next, 'f3_phase');
  assert.deepEqual(moved.finished, ['volume']);
  assert.ok(completed({ ...p, goal: 'engineer' }, 'volume'));
});

test('Mistakes have priority, a repair unlocks progress, replays grant no extra XP', () => {
  let p = initialProgress('engineer', 4);
  p = recordAnswer(p, first, false, 'lesson', date);
  assert.equal(p.xp, 0);
  assert.deepEqual(plan(p, date).mistakes, [first]);
  p = recordAnswer(p, second, true, 'lesson', date);
  assert.equal(plan(p, date).next, 'volume');
  p = recordAnswer(p, first, true, 'review', date);
  assert.equal(plan(p, date).next, 'moment');
  assert.equal(plan(p, date).mistakes.length, 0);
  assert.equal(p.xp, 20);
  assert.deepEqual(recordAnswer(p, first, true, 'lesson', date), p);
  p = recordAnswer(p, first, false, 'lesson', date);
  p = recordAnswer(p, first, true, 'review', date);
  assert.equal(p.xp, 20);
  assert.equal(p.daily, 2);
});

test('FSRS review counts once on the due day, streaks respect local day rollover', () => {
  const p = recordAnswer(initialProgress('graduate', 8), first, true, 'lesson', date);
  const due = fromSql(p.records['volume.0'].card.due);
  due.setHours(0, 0, 0, 0);
  assert.equal(plan(p, date).due.length, 0);
  assert.deepEqual(plan(p, due).due, [first]);
  assert.equal(recordAnswer(p, first, true, 'review', due).xp, 15);
  assert.equal(addDays(today(date), 1), '2027-01-01');
  const next = new Date(2027, 0, 1, 0, 1);
  assert.equal(plan(p, next).daily, 0);
  const p2 = recordAnswer(p, second, true, 'lesson', next);
  assert.equal(p2.streak, 2);
  assert.equal(plan(p2, new Date(2027, 0, 3)).streak, 0);
});

test('Numeric responses accept Persian and Arabic digits and reject blank and mixed text', () => {
  for (const text of ['۶', ' ۶٫۰ ', '٦', '6.0']) assert.equal(parseNumber(text), 6);
  for (const text of ['', ' ', '6e0', '۶ کیلو', '0x6', '∞']) assert.equal(parseNumber(text), undefined);
});

test('Journey lesson links resolve to real lessons and frame2d asset targets are valid calculators', async () => {
  const { UNIVERSITY_FACULTIES } = await import('../../data/university_faculties');
  const { VALID_CALC_IDS } = await import('../../data/home_catalog_lite');
  const { canonicalLessonId, getMissionLessonUrl } = await import('./missions');
  const lessonIds = new Set(UNIVERSITY_FACULTIES.flatMap(f => f.subtopics.map(s => s.lessonId ?? s.id)));
  // Subtopic aliases must canonicalize to the real lesson (the 2D-frame style bug:
  // links pointed at subtopic ids that are not lessons).
  assert.equal(canonicalLessonId('f8_pipe_flow'), 'f8_hydraulics');
  assert.equal(canonicalLessonId('f3_atterberg'), 'f3_classification');
  for (const id of missionIds) {
    const url = new URL(getMissionLessonUrl(id), 'https://localhost');
    const lesson = url.searchParams.get('lesson');
    if (lesson) assert.ok(lessonIds.has(lesson), `${id} -> ${lesson} is not a real lesson`);
  }
  // Every linked tool asset (incl. all frame2d variants) targets a valid calculator.
  for (const f of UNIVERSITY_FACULTIES) {
    for (const a of f.canonicalAssets ?? []) {
      if (a.target.kind === 'calculator') {
        assert.ok(VALID_CALC_IDS.has(a.target.calcId), `${f.id}/${a.id} -> ${a.target.calcId}`);
      }
    }
    for (const s of f.subtopics) {
      if (s.linkedAssetId) {
        assert.ok((f.canonicalAssets ?? []).some(a => a.id === s.linkedAssetId), `${f.id}/${s.id} -> ${s.linkedAssetId}`);
      }
    }
  }
  assert.ok(VALID_CALC_IDS.has('frame_2d'));
});

test('Graduate branches include their prerequisite bachelor stages', () => {
  const titles = (branch: Specialty) => stagesFor('graduate', branch).map(s => s.title[1]);
  assert.ok(titles('structures').includes('Reinforced concrete'));
  assert.ok(titles('structures').includes('Steel frame'));
  assert.ok(titles('marine').includes('Flow & channels'));
  assert.ok(titles('transport').includes('Below ground'));
  assert.ok(titles('transport').includes('Soil to foundation'));
});
