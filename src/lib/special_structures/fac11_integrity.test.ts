import test from 'node:test';
import assert from 'node:assert/strict';
import { getFacultyById } from '../../data/university_faculties';
import { FAC11_SPECIAL_LESSONS } from '../../data/faculties/fac11/fac11_special_lessons';
import { FAC11_LEARNING_PATHS } from '../../data/faculties/fac11/fac11_learning_paths';
import { calcSpecialStructuresLab } from '../civil_calculators/special_structures_calculator';
import type { SpecialStructuresModeId } from '../../contracts/calculator_modes';

const EXPECTED_SUBTOPICS_AND_CODES: ReadonlyArray<{ id: string; code: string }> = [
  { id: 'f11_bridges', code: 'CE-991' },
  { id: 'f11_bridge_design', code: 'CE-992' },
  { id: 'f11_tunnels', code: 'CE-993' },
  { id: 'f11_underground', code: 'CE-998' },
  { id: 'f11_tall', code: 'CE-994' },
  { id: 'f11_industrial', code: 'CE-995' },
  { id: 'f11_offshore', code: 'CE-996' },
  { id: 'f11_coastal', code: 'CE-999' },
  { id: 'f11_special', code: 'CE-997' },
];

const SPECIAL_MODES: readonly SpecialStructuresModeId[] = [
  'bridge_girder',
  'tunnel_rock_support',
  'tall_building_wind',
  'offshore_coastal',
  'shell_cable_spatial',
];

test('Faculty 11 has 17 standalone non-aliased lessons (9 core CE-991..CE-999 + 8 MSc marine MAR-501..508) covering all 3 paths with >=3 exercises and zero stale Tool #27', () => {
  const fac11 = getFacultyById('fac11');
  assert.equal(fac11.subtopics.length, 17);

  // Every subtopic in university_faculties.ts must be standalone (no lessonId alias)
  for (const sub of fac11.subtopics) {
    assert.equal(sub.hasLesson, true, `${sub.id} should have hasLesson=true`);
    assert.equal(sub.lessonId, undefined, `${sub.id} should NOT alias another lesson`);
  }

  // All 3 learning paths must cover all 9 subtopics exactly once
  const pathIds = FAC11_LEARNING_PATHS.flatMap((p) => [...p.subtopicIds]);
  assert.equal(pathIds.length, 17);
  assert.equal(new Set(pathIds).size, 17);

  // Every lesson must exist in FAC11_SPECIAL_LESSONS with expected unique code, >=3 exercises, interactive lab, and zero stale Tool #27
  const seenCodes = new Set<string>();
  for (const { id, code } of EXPECTED_SUBTOPICS_AND_CODES) {
    const lesson = FAC11_SPECIAL_LESSONS[id];
    assert.ok(lesson, `Missing lesson ${id}`);
    assert.equal(lesson.code, code, `Unexpected code for ${id}`);
    assert.ok(!seenCodes.has(lesson.code), `Duplicate code ${lesson.code}`);
    seenCodes.add(lesson.code);

    assert.ok(
      lesson.exercises.length >= 3,
      `${id} should have at least 3 distinct exercises (found ${lesson.exercises.length})`
    );
    assert.ok(
      Boolean(lesson.academicExt?.interactiveSandboxType),
      `${id} should declare an interactiveSandboxType`
    );

    const serialized = JSON.stringify(lesson);
    assert.ok(!serialized.includes('ابزار ۲۷'), `${id} contains stale Persian "ابزار ۲۷"`);
    assert.ok(!serialized.includes('Tool #27'), `${id} contains stale English "Tool #27"`);
  }

  // Decoupling checks from Phases 4 & 5
  const industrialSub = fac11.subtopics.find((s) => s.id === 'f11_industrial');
  const coastalSub = fac11.subtopics.find((s) => s.id === 'f11_coastal');
  assert.notEqual(industrialSub?.linkedAssetId, 'f11_calc_shl');
  assert.notEqual(coastalSub?.linkedAssetId, 'f11_calc_off');
});

test('All 5 Tool #28 (special_structures_lab) modes execute cleanly with valid finite SI outputs', () => {
  for (const mode of SPECIAL_MODES) {
    const result = calcSpecialStructuresLab(mode, {});
    assert.equal(result.ok, true, `Mode ${mode} failed with defaults`);
    if (result.ok) {
      assert.ok(result.results.length >= 3, `Mode ${mode} returned fewer than 3 results`);
      for (const out of result.results) {
        assert.ok(
          Number.isFinite(out.value),
          `Mode ${mode} output ${out.labelEn} is not finite`
        );
      }
    }
  }
});
