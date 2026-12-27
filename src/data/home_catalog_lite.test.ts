import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import mecmoviesRaw from './mecmovies.json';
import { UNIVERSITY_FACULTIES, getFacultyStats } from './university_faculties';
import { CALCULATORS } from './calculators_catalog';
import { FA_CHAPTERS } from './translations_fa';
import { FAC12_ACTIVE_VIRTUAL_LABS_COUNT } from '../lib/faculty/faculty_lessons_loader';
import { stations as SOIL_LAB_STATIONS } from '../lib/soil_lab/experiments';
import { STEEL_CONNECTIONS_CATALOG as STEEL_CONNECTIONS } from '../lib/steel_connections_3d/catalog';
import {
  HOME_CALCULATORS_COUNT,
  HOME_CHAPTERS_LITE,
  HOME_FAC12_ACTIVE_VIRTUAL_LABS_COUNT,
  HOME_FACULTIES_LITE,
  HOME_SOIL_3D_STATIONS_COUNT,
  HOME_STATS,
  HOME_STEEL_3D_CONNECTIONS_COUNT,
  HOME_TOTAL_MODULES_COUNT,
  VALID_CALC_IDS,
  VALID_FACULTY_IDS,
} from './home_catalog_lite';
import type { Chapter } from '../contracts/app';

test('home_catalog_lite matches canonical UNIVERSITY_FACULTIES, stats, and labs counts with 100% parity', () => {
  assert.deepEqual(HOME_STATS, getFacultyStats());
  assert.equal(HOME_FAC12_ACTIVE_VIRTUAL_LABS_COUNT, FAC12_ACTIVE_VIRTUAL_LABS_COUNT);
  assert.equal(HOME_CALCULATORS_COUNT, CALCULATORS.length);
  assert.equal(HOME_SOIL_3D_STATIONS_COUNT, SOIL_LAB_STATIONS.length);
  assert.equal(HOME_STEEL_3D_CONNECTIONS_COUNT, STEEL_CONNECTIONS.length);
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

test('index.html, public/llms.txt, and public/openapi.json stay aligned with canonical platform counts', () => {
  const root = process.cwd();
  const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf-8');
  const llmsTxt = fs.readFileSync(path.join(root, 'public/llms.txt'), 'utf-8');
  const openApi = fs.readFileSync(path.join(root, 'public/openapi.json'), 'utf-8');

  assert.match(indexHtml, new RegExp(`${HOME_STATS.totalFaculties} specialized faculties`));
  assert.match(indexHtml, new RegExp(`${HOME_TOTAL_MODULES_COUNT} Mechanics of Materials modules`));
  assert.match(indexHtml, new RegExp(`${HOME_CALCULATORS_COUNT} engineering SI solvers`));
  assert.match(indexHtml, new RegExp(`${HOME_SOIL_3D_STATIONS_COUNT}-station 3D Soil Mechanics Lab`));

  assert.match(llmsTxt, new RegExp(`${HOME_STATS.totalFaculties} specialized academic faculties`));
  assert.match(llmsTxt, new RegExp(`${HOME_TOTAL_MODULES_COUNT} interactive Mechanics of Materials modules`));
  assert.match(llmsTxt, new RegExp(`${HOME_CALCULATORS_COUNT} engineering SI solvers`));
  assert.match(llmsTxt, new RegExp(`${HOME_SOIL_3D_STATIONS_COUNT}-station Three\\.js 3D Soil Mechanics Lab`));
  assert.match(llmsTxt, new RegExp(`${HOME_STEEL_3D_CONNECTIONS_COUNT} Three\\.js 3D steel connection models`));

  assert.match(openApi, new RegExp(`${HOME_STATS.totalFaculties} faculties`));
  assert.match(openApi, new RegExp(`${HOME_TOTAL_MODULES_COUNT} interactive modules`));
  assert.match(openApi, new RegExp(`${HOME_CALCULATORS_COUNT} engineering solvers`));
});

test('START_HERE_EXPERIENCES contains 4 valid, concise, bilingual newcomer entry points', async () => {
  const { START_HERE_EXPERIENCES } = await import('./home_start_here');
  assert.equal(START_HERE_EXPERIENCES.length, 4);

  const ids = new Set<string>();
  for (const item of START_HERE_EXPERIENCES) {
    assert.ok(!ids.has(item.id), `Duplicate Start Here id: ${item.id}`);
    ids.add(item.id);
    assert.ok(fs.existsSync(path.join(process.cwd(), 'public', item.image)), `Missing Start Here image: ${item.image}`);
    assert.ok(item.titleFa.length >= 10 && item.titleFa.length <= 60);
    assert.ok(item.titleEn.length >= 10 && item.titleEn.length <= 60);
    assert.ok(item.summaryFa.length >= 20 && item.summaryFa.length <= 140);
    assert.ok(item.summaryEn.length >= 20 && item.summaryEn.length <= 140);
    assert.ok(item.ctaFa.length >= 4 && item.ctaEn.length >= 4);

    if (item.target.kind === 'calculator') {
      assert.ok(VALID_CALC_IDS.has(item.target.calcId), `Invalid calculator target: ${item.target.calcId}`);
    } else if (item.target.kind === 'faculty') {
      assert.ok(VALID_FACULTY_IDS.has(item.target.facultyId), `Invalid faculty target: ${item.target.facultyId}`);
    }
  }
});

