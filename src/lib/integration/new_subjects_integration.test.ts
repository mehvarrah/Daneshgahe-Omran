import assert from 'node:assert/strict';
import test from 'node:test';
import { UNIVERSITY_FACULTIES } from '../../data/university_faculties';
import { loadFacultyLessons } from '../faculty/faculty_lessons_loader';
import { getPracticeGroups } from '../learning/lesson_practice';

/**
 * Integration proof for the nine completed subjects (dynamics, physics 1/2,
 * chemistry, technical drawing, engineering geology, masonry, internship,
 * general/professional courses): every lesson exists in the registry, loads
 * through the real loader, has balanced quizzes, flashcards, references and
 * resolvable cross-faculty links. No orphan lessons.
 */
const SUBJECTS: Record<string, { facultyId: string; ids: string[] }> = {
  dynamics: {
    facultyId: 'fac14',
    ids: ['f1_dynamics_basics', 'f1_dynamics_kinematics', 'f1_dynamics_kinetics', 'f1_dynamics_work_energy', 'f1_dynamics_impulse_momentum', 'f1_dynamics_rigid_body', 'f1_dynamics_vibration_intro'],
  },
  physics1: {
    facultyId: 'fac14',
    ids: ['f12_physics1', 'f12_physics1_newton', 'f12_physics1_energy', 'f12_physics1_momentum_rotation', 'f12_physics1_oscillation'],
  },
  physics2: {
    facultyId: 'fac14',
    ids: ['f12_physics2', 'f12_physics2_thermo', 'f12_physics2_electrostatics', 'f12_physics2_circuits', 'f12_physics2_magnetism_optics'],
  },
  chemistry: {
    facultyId: 'fac14',
    ids: ['f12_chemistry', 'f12_chemistry_stoichiometry', 'f12_chemistry_acid_base', 'f12_chemistry_redox_corrosion', 'f12_chemistry_cement_materials'],
  },
  drawing: {
    facultyId: 'fac14',
    ids: ['f10_technical_drawing', 'f10_drawing_standards', 'f10_drawing_projection', 'f10_drawing_architectural', 'f10_drawing_structural', 'f10_drawing_practice_cad'],
  },
  geology: {
    facultyId: 'fac03',
    ids: ['f3_eng_geology', 'f3_geology_rocks_minerals', 'f3_geology_structures_maps', 'f3_geology_weathering_soil', 'f3_geology_groundwater_hazards', 'f3_geology_site_investigation'],
  },
  masonry: {
    facultyId: 'fac10',
    ids: ['f10_masonry', 'f10_masonry_materials', 'f10_masonry_confined_details', 'f10_masonry_geometry_limits', 'f10_masonry_seismic_retrofit', 'f10_masonry_design_execution'],
  },
  internship: {
    facultyId: 'fac10',
    ids: ['f10_internship', 'f10_internship_safety', 'f10_internship_drawings_logs', 'f10_internship_takeoff_billing', 'f10_internship_qc_tests', 'f10_internship_report_ethics'],
  },
  general: {
    facultyId: 'fac14',
    ids: ['f10_general_courses', 'f10_general_curriculum_plan', 'f10_general_ethics', 'f10_general_law_contracts', 'f10_general_professional_skills', 'f10_general_technical_english'],
  },
};

test('all 52 completed-subject lessons are registered in their faculty', () => {
  let total = 0;
  for (const [subject, { facultyId, ids }] of Object.entries(SUBJECTS)) {
    const faculty = UNIVERSITY_FACULTIES.find((f) => f.id === facultyId);
    assert.ok(faculty, `${subject}: faculty ${facultyId} missing`);
    const registered = new Set(faculty.subtopics.map((s) => s.id));
    for (const id of ids) {
      assert.ok(registered.has(id), `${subject}: ${id} not registered in ${facultyId}`);
      total += 1;
    }
  }
  assert.equal(total, 52);
});

test('every completed lesson loads with exercises, quiz, flashcards and references', async () => {
  for (const [subject, { facultyId, ids }] of Object.entries(SUBJECTS)) {
    const lessons = await loadFacultyLessons(facultyId);
    for (const id of ids) {
      const lesson = lessons[id];
      assert.ok(lesson, `${subject}: ${id} does not load`);
      assert.equal(lesson.facultyId, facultyId, `${id} facultyId`);
      assert.ok(lesson.exercises.length >= 2, `${id} exercises`);
      assert.ok(lesson.references.length >= 2, `${id} references`);
      const ext = lesson.academicExt;
      assert.ok(ext, `${id} academicExt`);
      const quiz = (ext.tieredExercises ?? []).filter((item) => item.category === 'quiz');
      // Effective quiz set includes flashcard-derived retrieval questions.
      const effective = getPracticeGroups(
        { exercises: lesson.exercises, tiered: ext.tieredExercises, flashcards: ext.flashcards }, true,
      ).quiz;
      assert.ok(effective.length >= 4, `${id} effective quiz count ${effective.length}`);
      const groups = getPracticeGroups(
        { exercises: lesson.exercises, tiered: ext.tieredExercises, flashcards: ext.flashcards }, true,
      );
      assert.ok(groups.written.length + groups.quiz.length >= 6, `${id} total effective practice`);
      assert.ok((ext.flashcards ?? []).length >= 4, `${id} flashcards`);
      // Quiz keys must not collapse onto one slot (gameable pattern).
      const positions = new Set(effective.map((item) => item.choices?.correct));
      assert.ok(positions.size >= 3, `${id} quiz correct positions ${[...positions]}`);
      for (const item of quiz) {
        assert.ok(item.optionsFa && item.correctIndex !== undefined);
        assert.ok(item.correctIndex >= 0 && item.correctIndex < item.optionsFa.length, `${id} quiz key range`);
      }
      // No quadruple-backslash KaTeX breakage in rendered text.
      const text = JSON.stringify(lesson);
      assert.ok(!/\\\\\\\\[a-zA-Z]/.test(text), `${id} quadruple backslash before letter`);
    }
  }
});

test('cross-faculty links of completed lessons resolve to real lessons', async () => {
  const cache = new Map<string, Awaited<ReturnType<typeof loadFacultyLessons>>>();
  const load = async (facultyId: string) => {
    if (!cache.has(facultyId)) cache.set(facultyId, await loadFacultyLessons(facultyId));
    return cache.get(facultyId)!;
  };
  let checked = 0;
  for (const { facultyId, ids } of Object.values(SUBJECTS)) {
    const lessons = await load(facultyId);
    for (const id of ids) {
      for (const link of lessons[id]?.academicExt?.crossFacultyLinks ?? []) {
        if (link.facultyId === 'fac13') {
          // English faculty uses its own studio, not the standard lesson loader;
          // verify against the faculty registry instead.
          const fac13 = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac13');
          assert.ok(fac13?.subtopics.some((s) => s.id === link.lessonId), `${id} -> fac13/${link.lessonId} broken`);
        } else {
          const target = await load(link.facultyId);
          assert.ok(target[link.lessonId], `${id} -> ${link.facultyId}/${link.lessonId} broken`);
        }
        checked += 1;
      }
    }
  }
  assert.ok(checked >= 52, `expected many cross links, checked ${checked}`);
});
