import test from 'node:test';
import assert from 'node:assert/strict';
import mecmoviesRaw from './mecmovies.json';
import { UNIVERSITY_FACULTIES, type FacultyId } from './university_faculties';
import {
  CHAPTER_CURRICULUM_LINKS,
  FACULTY_CURRICULUM_GRAPH,
  getNextFaculties,
  hasCurriculumCycle,
} from './curriculum_graph';
import { VALID_CALC_IDS, VALID_FACULTY_IDS } from './home_catalog_lite';
import { hasFacultyLessonsLoader, loadFacultyLessons } from '../lib/faculty/faculty_lessons_loader';
import { FLUID_CHAPTERS_14 } from './fluids_course/curriculum_map';

test('Audit Stage 3: 14-faculty curriculum prerequisite graph is complete, valid, and strictly acyclic (DAG)', () => {
  const graphIds = Object.keys(FACULTY_CURRICULUM_GRAPH) as FacultyId[];
  assert.equal(graphIds.length, 14);
  assert.equal(hasCurriculumCycle(), false, 'Curriculum prerequisite graph must not contain cycles');

  for (const fac of UNIVERSITY_FACULTIES) {
    const node = FACULTY_CURRICULUM_GRAPH[fac.id];
    assert.ok(node, `Missing FACULTY_CURRICULUM_GRAPH entry for ${fac.id}`);
    assert.equal(node.facultyId, fac.id);
    assert.ok(node.recommendedTermFa.trim().length > 0);
    assert.ok(node.recommendedTermEn.trim().length > 0);

    for (const prereq of node.prerequisiteFaculties) {
      assert.ok(VALID_FACULTY_IDS.has(prereq), `Invalid prerequisite ${prereq} on ${fac.id}`);
      assert.notEqual(prereq, fac.id, `Faculty ${fac.id} cannot be a prerequisite of itself`);
      assert.ok(
        getNextFaculties(prereq).includes(fac.id),
        `getNextFaculties(${prereq}) must include ${fac.id}`
      );
    }
  }

  // Foundational faculties (fac12 Math & fac13 English) have zero faculty prerequisites
  assert.deepEqual(FACULTY_CURRICULUM_GRAPH.fac12.prerequisiteFaculties, []);
  assert.deepEqual(FACULTY_CURRICULUM_GRAPH.fac13.prerequisiteFaculties, []);
  // Capstone faculty fac11 unlocks zero further faculties and builds on structural/geotech/seismic foundations
  assert.deepEqual(getNextFaculties('fac11'), []);
  assert.ok(FACULTY_CURRICULUM_GRAPH.fac11.prerequisiteFaculties.includes('fac07'));
});

test('Audit Stage 3: all 16 MecMovies chapters are canonically linked to fac01 assets and downstream civil faculties', () => {
  const chapters = (mecmoviesRaw as { chapters: Array<{ id: string }> }).chapters;
  assert.equal(chapters.length, 16);
  assert.equal(CHAPTER_CURRICULUM_LINKS.length, 16);

  const fac01 = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac01')!;
  const fac01SubIds = new Set(fac01.subtopics.map((s) => s.id));
  const fac01LinkedChapterIds = new Set(
    fac01.canonicalAssets
      .filter((a) => a.target.kind === 'chapter')
      .map((a) => (a.target as { kind: 'chapter'; chapterId: string }).chapterId)
  );

  for (const ch of chapters) {
    const bridge = CHAPTER_CURRICULUM_LINKS.find((b) => b.chapterId === ch.id);
    assert.ok(bridge, `Missing CHAPTER_CURRICULUM_LINKS entry for ${ch.id}`);
    assert.equal(bridge.ownerFacultyId, 'fac01');
    assert.ok(fac01LinkedChapterIds.has(ch.id), `Chapter ${ch.id} must be linked in fac01.canonicalAssets`);
    if (bridge.fac01SubtopicId) {
      assert.ok(fac01SubIds.has(bridge.fac01SubtopicId), `Unknown fac01 subtopic ${bridge.fac01SubtopicId}`);
    }
    assert.ok(bridge.downstreamFaculties.length > 0, `Chapter ${ch.id} must declare downstream faculties`);
    for (const down of bridge.downstreamFaculties) {
      assert.ok(VALID_FACULTY_IDS.has(down), `Invalid downstream faculty ${down} on ${ch.id}`);
    }
  }
});

test('Audit Stage 3: every loaded lesson across fac01..fac12 passes full depth, prerequisite, citation & calculator-link guards', async () => {
  let auditedCount = 0;

  for (const fac of UNIVERSITY_FACULTIES) {
    if (!hasFacultyLessonsLoader(fac.id)) continue;
    const lessons = await loadFacultyLessons(fac.id);

    for (const [key, les] of Object.entries(lessons) as [string, any][]) {
      auditedCount++;
      assert.equal(les.facultyId, fac.id, `Lesson ${key} has wrong facultyId ${les.facultyId}`);
      assert.equal(les.subtopicId, key, `Lesson ${key} has mismatched subtopicId ${les.subtopicId}`);
      assert.ok(
        Array.isArray(les.prerequisitesFa) && les.prerequisitesFa.length > 0,
        `Lesson ${fac.id}/${key} missing prerequisitesFa`
      );
      assert.ok(
        Array.isArray(les.prerequisitesEn) && les.prerequisitesEn.length > 0,
        `Lesson ${fac.id}/${key} missing prerequisitesEn`
      );
      assert.ok(
        Array.isArray(les.references) && les.references.length > 0,
        `Lesson ${fac.id}/${key} missing academic textbook references`
      );
      assert.ok(
        Array.isArray(les.learningObjectivesFa) && les.learningObjectivesFa.length > 0,
        `Lesson ${fac.id}/${key} missing learning objectives`
      );
      assert.ok(
        Array.isArray(les.exercises) && les.exercises.length > 0,
        `Lesson ${fac.id}/${key} missing exercises`
      );
      assert.ok(
        JSON.stringify(les).length >= 2500,
        `Lesson ${fac.id}/${key} appears to be a stub (< 2500 chars serialized)`
      );
      if (les.recommendedCalcId) {
        assert.ok(
          VALID_CALC_IDS.has(les.recommendedCalcId),
          `Lesson ${fac.id}/${key} references unknown recommendedCalcId "${les.recommendedCalcId}"`
        );
      }
    }
  }

  assert.ok(auditedCount >= 280, `Expected >= 280 full lessons audited, got ${auditedCount}`);
});

test('Audit Stage 3: fac08 CE-801 Fluid Mechanics published chapters (fm_ch01..fm_ch04) are all reachable in loader with valid prerequisites', async () => {
  const fac08Lessons = await loadFacultyLessons('fac08');
  const published = FLUID_CHAPTERS_14.filter((c) => c.linkedLessonId);
  assert.ok(published.length >= 4, 'Expected at least 4 published CE-801 Fluid Mechanics chapters');

  const allFluidIds = new Set(FLUID_CHAPTERS_14.map((c) => c.id));
  for (const ch of published) {
    assert.ok(fac08Lessons[ch.linkedLessonId!], `Published CE-801 chapter ${ch.id} missing in fac08 loader`);
    for (const pre of ch.prereqChapterIds ?? []) {
      assert.ok(allFluidIds.has(pre), `Unknown prerequisite chapter ${pre} on ${ch.id}`);
      assert.notEqual(pre, ch.id);
    }
  }
});
