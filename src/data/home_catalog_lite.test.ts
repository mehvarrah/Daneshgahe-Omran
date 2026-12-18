import test from 'node:test';
import assert from 'node:assert/strict';
import mecmoviesRaw from './mecmovies.json';
import { UNIVERSITY_FACULTIES, getFacultyStats } from './university_faculties';
import { CALCULATORS } from './calculators_catalog';
import { FA_CHAPTERS } from './translations_fa';
import { FAC12_ACTIVE_VIRTUAL_LABS_COUNT } from '../lib/faculty_lessons_loader';
import {
  HOME_CALCULATORS_COUNT,
  HOME_CHAPTERS_LITE,
  HOME_FAC12_ACTIVE_VIRTUAL_LABS_COUNT,
  HOME_FACULTIES_LITE,
  HOME_STATS,
  HOME_TOTAL_MODULES_COUNT,
  VALID_CALC_IDS,
  VALID_FACULTY_IDS,
} from './home_catalog_lite';
import type { Chapter } from '../contracts/app';

test('home_catalog_lite matches canonical UNIVERSITY_FACULTIES, stats, and labs counts with 100% parity', () => {
  assert.deepEqual(HOME_STATS, getFacultyStats());
  assert.equal(HOME_FAC12_ACTIVE_VIRTUAL_LABS_COUNT, FAC12_ACTIVE_VIRTUAL_LABS_COUNT);
  assert.equal(HOME_CALCULATORS_COUNT, CALCULATORS.length);
  assert.deepEqual(Array.from(VALID_CALC_IDS).sort(), CALCULATORS.map((c) => c.id).sort());
  assert.deepEqual(
    Array.from(VALID_FACULTY_IDS).sort(),
    UNIVERSITY_FACULTIES.map((f) => f.id).sort()
  );

  assert.equal(HOME_FACULTIES_LITE.length, UNIVERSITY_FACULTIES.length);
  for (let i = 0; i < UNIVERSITY_FACULTIES.length; i++) {
    const full = UNIVERSITY_FACULTIES[i];
    const lite = HOME_FACULTIES_LITE[i];
    assert.equal(lite.id, full.id);
    assert.equal(lite.num, full.num);
    assert.equal(lite.code, full.code);
    assert.equal(lite.titleFa, full.titleFa);
    assert.equal(lite.titleEn, full.titleEn);
    assert.equal(lite.summaryFa, full.summaryFa);
    assert.equal(lite.summaryEn, full.summaryEn);
    assert.equal(lite.totalLessons, full.subtopics.length);
    assert.equal(
      lite.activeLessons,
      full.subtopics.filter((s) => s.status !== 'upcoming').length
    );
    assert.equal(lite.canonicalAssetsCount, full.canonicalAssets.length);
  }
});

test('home_catalog_lite chapters match mecmovies.json and FA_CHAPTERS with 100% parity', () => {
  const chapters = (mecmoviesRaw as { chapters: Chapter[] }).chapters;
  assert.equal(HOME_CHAPTERS_LITE.length, chapters.length);
  assert.equal(
    HOME_TOTAL_MODULES_COUNT,
    chapters.reduce((sum, ch) => sum + ch.movies.length, 0)
  );

  for (let i = 0; i < chapters.length; i++) {
    const full = chapters[i];
    const lite = HOME_CHAPTERS_LITE[i];
    assert.equal(lite.id, full.id);
    assert.equal(lite.num, full.num);
    assert.equal(lite.faShort, FA_CHAPTERS[full.id] || full.title);
    assert.equal(lite.enShort, full.title);
    assert.equal(lite.total, full.movies.length);
    const expectedKeys = full.movies.map((m, idx) =>
      full.id === 'ch12' && idx === 13 ? 'ch12/m12_14_dup' : `${full.id}/${m.file}`
    );
    assert.deepEqual(Array.from(lite.movieKeys), expectedKeys);
  }
});
