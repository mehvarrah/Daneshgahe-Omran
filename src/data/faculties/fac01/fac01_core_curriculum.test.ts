import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FAC01_BIBLIOGRAPHY,
  FAC01_CORE_ORIENTATION,
  FAC01_GLOSSARY,
  FAC01_MOM_TRACK,
  FAC01_SIGN_CONVENTIONS,
  FAC01_STATICS_TRACK,
} from './fac01_core_curriculum';
import { FAC01_STATICS_LESSONS } from './fac01_statics_lessons';
import { FAC01_MOM_VALIDITY } from './fac01_mom_validity';
import { UNIVERSITY_FACULTIES } from '../../university_faculties';

test('FAC01 Statics track places Moments & Couples before Rigid-Body Equilibrium', () => {
  const momentsIdx = FAC01_STATICS_TRACK.findIndex((m) => m.subtopicId === 'f1_moments');
  const eqIdx = FAC01_STATICS_TRACK.findIndex((m) => m.subtopicId === 'f1_equilibrium');
  assert.ok(momentsIdx >= 0, 'f1_moments must exist in FAC01_STATICS_TRACK');
  assert.ok(eqIdx >= 0, 'f1_equilibrium must exist in FAC01_STATICS_TRACK');
  assert.ok(momentsIdx < eqIdx, 'Moments & Force Couples must precede Rigid-Body Equilibrium');
  assert.equal(FAC01_STATICS_TRACK.length, 11, 'Expected 11 Statics track modules (ST-101..ST-111)');
});

test('All 11 FAC01 Statics modules (ST-101..ST-111) are active full lessons backed by FAC01_STATICS_LESSONS', () => {
  const fac01 = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac01');
  assert.ok(fac01, 'fac01 must exist in UNIVERSITY_FACULTIES');

  for (const mod of FAC01_STATICS_TRACK) {
    assert.equal(mod.status, 'active', `${mod.code} must be active`);
    assert.equal(mod.hasFullLesson, true, `${mod.code} must have a full lesson`);
    assert.ok(mod.subtopicId, `${mod.code} must define subtopicId`);
    const lesson = FAC01_STATICS_LESSONS[mod.subtopicId!];
    assert.ok(lesson, `Lesson ${mod.subtopicId} (${mod.code}) must exist in FAC01_STATICS_LESSONS`);
    assert.equal(lesson.code, mod.code, `Lesson code mismatch for ${mod.subtopicId}`);

    const sub = fac01.subtopics.find((s) => s.id === mod.subtopicId);
    assert.ok(sub?.hasLesson, `fac01.subtopics[${mod.subtopicId}] must have hasLesson: true`);
  }
});

test('FAC01 Statics lessons contain zero accidental JS control characters from unescaped LaTeX', () => {
  // \x08 = \b (e.g. unescaped \bar), \x0c = \f (unescaped \frac), \t = unescaped \tau/\text/\theta/\tilde
  const badControlChar = /[\x08\x0c\t]/;
  for (const [id, lesson] of Object.entries(FAC01_STATICS_LESSONS)) {
    const serialized = JSON.stringify(lesson);
    assert.equal(
      badControlChar.test(JSON.parse(serialized) ? Object.values(lesson).map((v) => JSON.stringify(v)).join(' ') : ''),
      false,
      `Lesson ${id} must not contain raw control characters`
    );
    // Check raw strings recursively
    const walk = (val: unknown, path: string) => {
      if (typeof val === 'string') {
        assert.equal(
          badControlChar.test(val),
          false,
          `Unescaped control char found in ${id}.${path}: ${JSON.stringify(val.slice(0, 80))}`
        );
      } else if (Array.isArray(val)) {
        val.forEach((item, idx) => walk(item, `${path}[${idx}]`));
      } else if (val && typeof val === 'object') {
        for (const [k, v] of Object.entries(val)) {
          walk(v, `${path}.${k}`);
        }
      }
    };
    walk(lesson, 'root');
  }
});

test('UNIVERSITY_FACULTIES fac01 subtopics order Moments before Equilibrium', () => {
  const fac01 = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac01');
  assert.ok(fac01, 'fac01 must exist in UNIVERSITY_FACULTIES');
  const momentsIdx = fac01.subtopics.findIndex((s) => s.id === 'f1_moments');
  const eqIdx = fac01.subtopics.findIndex((s) => s.id === 'f1_equilibrium');
  assert.ok(momentsIdx >= 0 && eqIdx >= 0, 'Both f1_moments and f1_equilibrium must exist');
  assert.ok(momentsIdx < eqIdx, 'fac01.subtopics must place f1_moments before f1_equilibrium');
});

test('FAC01 Mechanics of Materials track maps all 16 chapters plus Buckling & Failure to valid Statics prereqs', () => {
  const validStaticsCodes = new Set(FAC01_STATICS_TRACK.map((m) => m.code));
  assert.equal(FAC01_MOM_TRACK.length, 18, 'Expected 16 chapters + Buckling + Failure Criteria');
  for (const mod of FAC01_MOM_TRACK) {
    assert.ok(mod.staticsPrereqCodes.length > 0, `${mod.code} must declare at least one Statics prereq`);
    for (const prereq of mod.staticsPrereqCodes) {
      assert.ok(validStaticsCodes.has(prereq), `${mod.code} references unknown Statics prereq ${prereq}`);
    }
  }
});

test('FAC01 orientation, sign conventions, bibliography, and glossary are complete and unique', () => {
  assert.ok(FAC01_CORE_ORIENTATION.readinessQuestions.length >= 2);
  assert.ok(FAC01_SIGN_CONVENTIONS.length >= 4);
  assert.ok(FAC01_BIBLIOGRAPHY.length >= 6);
  assert.ok(FAC01_GLOSSARY.length >= 10);

  const bibIds = new Set(FAC01_BIBLIOGRAPHY.map((b) => b.id));
  assert.equal(bibIds.size, FAC01_BIBLIOGRAPHY.length, 'Bibliography IDs must be unique');

  const glossaryIds = new Set(FAC01_GLOSSARY.map((g) => g.id));
  assert.equal(glossaryIds.size, FAC01_GLOSSARY.length, 'Glossary IDs must be unique');
});

test('FAC01_MOM_VALIDITY covers all 16 Mechanics chapters (ch01..ch16) with zero unescaped LaTeX control chars', () => {
  const badControlChar = /[\x08\x0c\t]/;
  for (let i = 1; i <= 16; i += 1) {
    const chId = `ch${String(i).padStart(2, '0')}`;
    const spec = FAC01_MOM_VALIDITY[chId];
    assert.ok(spec, `Missing validity spec for ${chId}`);
    assert.ok(spec.coreAssumptionsFa.length >= 2, `${chId} must list at least 2 Persian assumptions`);
    assert.ok(spec.coreAssumptionsEn.length >= 2, `${chId} must list at least 2 English assumptions`);
    assert.ok(spec.whenItBreaksFa.length > 20 && spec.whenItBreaksEn.length > 20, `${chId} must describe breakdown boundary`);
    const allStrings = [
      ...spec.coreAssumptionsFa,
      ...spec.coreAssumptionsEn,
      spec.whenItBreaksFa,
      spec.whenItBreaksEn,
      spec.nextBridgeFa,
      spec.nextBridgeEn,
    ];
    for (const s of allStrings) {
      assert.equal(badControlChar.test(s), false, `Unescaped LaTeX control char in ${chId}: ${JSON.stringify(s.slice(0, 60))}`);
    }
  }
});
