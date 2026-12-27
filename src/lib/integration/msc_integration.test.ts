import assert from 'node:assert/strict';
import test from 'node:test';
import { UNIVERSITY_FACULTIES } from '../../data/university_faculties';
import { loadFacultyLessons } from '../faculty/faculty_lessons_loader';
import { getPracticeGroups } from '../learning/lesson_practice';

/**
 * Integration proof for the 57 MSc (graduate) lessons added 2026-12-27:
 * marine/coastal (8), environment + water (11), structures + FEM series (13),
 * earthquake (4), geotechnical (5), highway/transport (6), construction
 * management (5) and the shared graduate core (5). Every lesson must be
 * registered with track 'msc_graduate', load through the real loader, carry
 * exercises/quiz/flashcards/references, and have resolvable cross-links.
 */
const MSC: { facultyId: string; id: string }[] = UNIVERSITY_FACULTIES.flatMap((faculty) =>
  faculty.subtopics
    .filter((sub) => sub.track === 'msc_graduate')
    .map((sub) => ({ facultyId: faculty.id, id: sub.id })),
);

test('exactly 57 MSc lessons are registered across the specialist faculties', () => {
  assert.equal(MSC.length, 57);
  const perFaculty = new Map<string, number>();
  for (const { facultyId } of MSC) perFaculty.set(facultyId, (perFaculty.get(facultyId) ?? 0) + 1);
  assert.deepEqual(Object.fromEntries(perFaculty), {
    fac02: 13,
    fac03: 5,
    fac04: 6,
    fac07: 4,
    fac08: 11,
    fac10: 5,
    fac11: 8,
    fac12: 5,
  });
  // FEM is a full series, not a single lesson.
  assert.equal(MSC.filter(({ id }) => id.startsWith('f2_msc_fem_')).length, 7);
});

test('every MSc lesson loads with exercises, quiz, flashcards and references', async () => {
  const cache = new Map<string, Awaited<ReturnType<typeof loadFacultyLessons>>>();
  for (const { facultyId, id } of MSC) {
    if (!cache.has(facultyId)) cache.set(facultyId, await loadFacultyLessons(facultyId));
    const lesson = cache.get(facultyId)![id];
    assert.ok(lesson, `${id} does not load from ${facultyId}`);
    assert.equal(lesson.facultyId, facultyId, `${id} facultyId`);
    assert.ok(lesson.exercises.length >= 2, `${id} exercises`);
    assert.ok(lesson.references.length >= 2, `${id} references`);
    const ext = lesson.academicExt;
    assert.ok(ext, `${id} academicExt`);
    const groups = getPracticeGroups(
      { exercises: lesson.exercises, tiered: ext.tieredExercises, flashcards: ext.flashcards },
      true,
    );
    assert.ok(groups.quiz.length >= 4, `${id} effective quiz count ${groups.quiz.length}`);
    assert.ok(groups.written.length + groups.quiz.length >= 6, `${id} total effective practice`);
    assert.ok((ext.flashcards ?? []).length >= 4, `${id} flashcards`);
    const positions = new Set(groups.quiz.map((item) => item.choices?.correct));
    assert.ok(positions.size >= 3, `${id} quiz correct positions ${[...positions]}`);
    const quiz = (ext.tieredExercises ?? []).filter((item) => item.category === 'quiz');
    for (const item of quiz) {
      assert.ok(item.optionsFa && item.correctIndex !== undefined, `${id} quiz shape`);
      assert.ok(item.correctIndex >= 0 && item.correctIndex < item.optionsFa.length, `${id} quiz key range`);
    }
    const text = JSON.stringify(lesson);
    assert.ok(!/\\\\\\\\\\\\\\\\[a-zA-Z]/.test(text), `${id} quadruple backslash before letter`);
  }
});

test('cross-faculty links of MSc lessons resolve to real lessons', async () => {
  const cache = new Map<string, Awaited<ReturnType<typeof loadFacultyLessons>>>();
  const load = async (facultyId: string) => {
    if (!cache.has(facultyId)) cache.set(facultyId, await loadFacultyLessons(facultyId));
    return cache.get(facultyId)!;
  };
  let checked = 0;
  for (const { facultyId, id } of MSC) {
    const lessons = await load(facultyId);
    for (const link of lessons[id]?.academicExt?.crossFacultyLinks ?? []) {
      if (link.facultyId === 'fac13') {
        const fac13 = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac13');
        assert.ok(fac13?.subtopics.some((s) => s.id === link.lessonId), `${id} -> fac13/${link.lessonId} broken`);
      } else {
        const target = await load(link.facultyId);
        assert.ok(target[link.lessonId], `${id} -> ${link.facultyId}/${link.lessonId} broken`);
      }
      checked += 1;
    }
  }
  assert.ok(checked >= 150, `expected many cross links, checked ${checked}`);
});
