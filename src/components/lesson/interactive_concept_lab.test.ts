import assert from 'node:assert/strict';
import test from 'node:test';
import { conceptLabForLesson, lessonHeroImage } from './InteractiveConceptLab';
import { UNIVERSITY_FACULTIES } from '../../data/university_faculties';

test('FEM lessons get the manipulable mesh lab', () => {
  for (const id of [
    'f2_fem_basics',
    'f2_msc_fem_foundations',
    'f2_msc_fem_bar_beam_frame',
    'f2_msc_fem_shape_gauss',
    'f2_msc_fem_2d_elements',
    'f2_msc_fem_assembly_bc',
    'f2_msc_fem_convergence',
    'f2_msc_fem_dynamic_nonlinear',
  ]) {
    assert.equal(conceptLabForLesson(id), 'fem', id);
  }
});

test('hero image mapping covers dynamics, geology, MSc groups and every faculty', () => {
  const dyn = lessonHeroImage('f1_dynamics_basics');
  assert.ok(dyn?.src.includes('daneshkade-omran-media@main/lessons/dynamics-hero.webp'), dyn?.src);
  assert.ok(dyn?.fallbackSrc.includes('raw.githubusercontent.com/mehvarrah/daneshkade-omran-media/main/lessons/dynamics-hero.webp'));
  assert.ok(lessonHeroImage('f3_eng_geology')?.src.endsWith('lessons/geology-hero.webp'));
  assert.ok(lessonHeroImage('f2_msc_fem_convergence')?.src.endsWith('lessons/msc-fem-hero.webp'));
  assert.ok(lessonHeroImage('f11_msc_wave_hydro')?.src.endsWith('lessons/msc-marine-hero.webp'));
  // Every registered subtopic in the university resolves to a hero image
  // (media-repo lessons/ file; the component hides itself until upload).
  let covered = 0;
  for (const faculty of UNIVERSITY_FACULTIES) {
    for (const sub of faculty.subtopics) {
      const hero = lessonHeroImage(sub.lessonId ?? sub.id);
      assert.ok(hero, `${faculty.id}/${sub.id} has no hero image mapping`);
      assert.ok(hero.altFa.length > 5, `${sub.id} Persian alt text`);
      covered += 1;
    }
  }
  assert.equal(covered, 450);
});

test('every mathematics lesson (fac12 tracks A-K and MSc core) has an interactive lab and a track hero image', () => {
  const math = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac12');
  assert.ok(math, 'fac12 exists');
  let labs = 0;
  for (const sub of math.subtopics) {
    const id = sub.lessonId ?? sub.id;
    if (/^f12_[a-k]\d/.test(id) || id.startsWith('f12_msc_')) {
      assert.ok(conceptLabForLesson(id), `${id} has no interactive math lab`);
      labs += 1;
    }
    assert.ok(lessonHeroImage(id), `${id} has no hero image`);
  }
  assert.equal(labs, 63);
  assert.ok(lessonHeroImage('f12_b5')?.src.endsWith('lessons/fac12-math-b-hero.webp'));
  assert.ok(lessonHeroImage('f12_h2')?.src.endsWith('lessons/fac12-math-h-hero.webp'));
  assert.equal(conceptLabForLesson('f12_b1'), 'limit');
  assert.equal(conceptLabForLesson('f12_b5'), 'integral');
  assert.equal(conceptLabForLesson('f12_a2'), 'trig');
  assert.equal(conceptLabForLesson('f12_d6'), 'matrix');
  assert.equal(conceptLabForLesson('f12_f2'), 'fourier');
  assert.equal(conceptLabForLesson('f12_h6'), 'normal');
});
