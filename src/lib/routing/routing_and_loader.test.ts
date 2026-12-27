import test from 'node:test';
import assert from 'node:assert/strict';
import mecmoviesRaw from '../../data/mecmovies.json';
import { FAC12_VIRTUAL_LABS } from '../../data/faculties/fac12/fac12_core_curriculum';
import { FAC04_HIGHWAY_LESSONS } from '../../data/faculties/fac04/fac04_highway_lessons';
import { FAC10_CONSTRUCTION_LESSONS } from '../../data/faculties/fac10/fac10_construction_lessons';
import {
  buildCleanPath,
  canonicalizeRouteUrl,
  parseAppLocation,
  parseCleanPathRoute,
  parseHashRoute,
  type RouteChapter,
} from './hash_route';
import {
  FAC12_ACTIVE_VIRTUAL_LABS_COUNT,
  getCachedFacultyLessons,
  hasFacultyLessonsLoader,
  loadFacultyLessonChunk,
  loadFacultyLessons,
  resolveLessonChunkKey,
} from '../faculty/faculty_lessons_loader';
import { mapDiagramTo3DMode } from '../mechanics/mechanics_3d_mode';

const chapters = (mecmoviesRaw as { chapters: RouteChapter[] }).chapters;

test('parseHashRoute resolves empty and #home to home', () => {
  assert.equal(parseHashRoute('', chapters).activeView, 'home');
  assert.equal(parseHashRoute('#home', chapters).activeView, 'home');
});

test('parseHashRoute resolves deep links directly without home fallback', () => {
  const anim = parseHashRoute('#animations', chapters);
  assert.equal(anim.activeView, 'animations');

  const ch = parseHashRoute('#ch04', chapters);
  assert.equal(ch.activeView, 'chapter');
  assert.equal(ch.selectedChapterId, 'ch04');

  const facQuery = parseHashRoute('#faculty/fac03?lesson=f3_soil_phase', chapters);
  assert.equal(facQuery.activeView, 'faculties');
  assert.equal(facQuery.selectedFacultyId, 'fac03');
  assert.equal(facQuery.selectedLessonId, 'f3_soil_phase');

  const facSlash = parseHashRoute('#faculty/fac04/hw_01', chapters);
  assert.equal(facSlash.activeView, 'faculties');
  assert.equal(facSlash.selectedFacultyId, 'fac04');
  assert.equal(facSlash.selectedLessonId, 'hw_01');

  const calc = parseHashRoute('#calculators/frame_2d', chapters);
  assert.equal(calc.activeView, 'calculators');
  assert.equal(calc.calcInitialId, 'frame_2d');

  const solved = parseHashRoute('#solved', chapters);
  assert.equal(solved.activeView, 'assignments');
  assert.equal(solved.activeAssignmentTab, 'solved');
});

test('parseCleanPathRoute & parseAppLocation resolve clean History API URLs directly', () => {
  const root = parseAppLocation({ pathname: '/', search: '', hash: '' }, chapters);
  assert.equal(root.activeView, 'home');
  assert.equal(root.canonicalPath, '/');
  assert.equal(root.isLegacyHash, false);

  const facLesson = parseAppLocation(
    { pathname: '/faculty/fac01', search: '?lesson=f1_trusses', hash: '' },
    chapters
  );
  assert.equal(facLesson.activeView, 'faculties');
  assert.equal(facLesson.selectedFacultyId, 'fac01');
  assert.equal(facLesson.selectedLessonId, 'f1_trusses');
  assert.equal(facLesson.canonicalPath, '/faculty/fac01?lesson=f1_trusses');
  assert.equal(facLesson.isLegacyHash, false);

  const calc = parseCleanPathRoute('/calculators/frame_2d', '', chapters);
  assert.equal(calc.activeView, 'calculators');
  assert.equal(calc.calcInitialId, 'frame_2d');

  const invalidCalc = parseAppLocation({ pathname: '/calculators/nonexistent', search: '' }, chapters);
  assert.equal(invalidCalc.activeView, 'calculators');
  assert.equal(invalidCalc.calcInitialId, undefined);
  assert.equal(invalidCalc.canonicalPath, '/calculators');

  const invalidFac = parseAppLocation({ pathname: '/faculty/fac99', search: '?lesson=foo' }, chapters);
  assert.equal(invalidFac.activeView, 'faculties');
  assert.equal(invalidFac.selectedFacultyId, null);
  assert.equal(invalidFac.selectedLessonId, null);
  assert.equal(invalidFac.canonicalPath, '/faculties');

  const firstMovie = chapters[0].movies[0];
  const player = parseAppLocation(
    {
      pathname: `/player/${chapters[0].id}/${encodeURIComponent(firstMovie.file)}`,
      search: '?idx=0',
    },
    chapters
  );
  assert.equal(player.activeView, 'player');
  assert.equal(player.selectedChapterId, chapters[0].id);
  assert.equal(player.activeMovie?.file, firstMovie.file);
  assert.equal(player.activeMovieIdx, 0);
  assert.equal(player.isLegacyHash, false);

  const dashboard = parseAppLocation({ pathname: '/dashboard', search: '', hash: '' }, chapters);
  assert.equal(dashboard.activeView, 'dashboard');
  assert.equal(dashboard.canonicalPath, '/dashboard');
  assert.equal(dashboard.isLegacyHash, false);
});

test('parseAppLocation upgrades legacy #hash routes while ignoring in-page DOM anchors', () => {
  const legacyFac = parseAppLocation(
    { pathname: '/', search: '', hash: '#faculty/fac06?lesson=f6_bolts' },
    chapters
  );
  assert.equal(legacyFac.activeView, 'faculties');
  assert.equal(legacyFac.selectedFacultyId, 'fac06');
  assert.equal(legacyFac.selectedLessonId, 'f6_bolts');
  assert.equal(legacyFac.isLegacyHash, true);
  assert.equal(legacyFac.canonicalPath, '/faculty/fac06?lesson=f6_bolts');

  const legacySlash = parseAppLocation(
    { pathname: '/', search: '', hash: '#faculty/fac04/hw_01' },
    chapters
  );
  assert.equal(legacySlash.isLegacyHash, true);
  assert.equal(legacySlash.canonicalPath, '/faculty/fac04?lesson=hw_01');

  const legacySolved = parseAppLocation({ pathname: '/', hash: '#solved' }, chapters);
  assert.equal(legacySolved.activeView, 'assignments');
  assert.equal(legacySolved.activeAssignmentTab, 'solved');
  assert.equal(legacySolved.isLegacyHash, true);
  assert.equal(legacySolved.canonicalPath, '/solved');

  const legacyDashboard = parseAppLocation({ pathname: '/', hash: '#dashboard' }, chapters);
  assert.equal(legacyDashboard.activeView, 'dashboard');
  assert.equal(legacyDashboard.isLegacyHash, true);
  assert.equal(legacyDashboard.canonicalPath, '/dashboard');

  // In-page anchors (skip-link and home sections) must NOT trigger hash route hijacking
  for (const anchor of ['#main-content', '#start-here', '#live-observatory', '#faculties-directory']) {
    const anchored = parseAppLocation({ pathname: '/faculty/fac03', search: '', hash: anchor }, chapters);
    assert.equal(anchored.activeView, 'faculties');
    assert.equal(anchored.selectedFacultyId, 'fac03');
    assert.equal(anchored.isLegacyHash, false);
    assert.equal(anchored.canonicalPath, '/faculty/fac03');
  }
});

test('buildCleanPath and canonicalizeRouteUrl generate deterministic canonical URLs', () => {
  assert.equal(buildCleanPath({ view: 'home' }), '/');
  assert.equal(buildCleanPath({ view: 'faculties' }), '/faculties');
  assert.equal(
    buildCleanPath({ view: 'faculties', facultyId: 'fac01', lessonId: 'f1_trusses' }),
    '/faculty/fac01?lesson=f1_trusses'
  );
  assert.equal(buildCleanPath({ view: 'calculators', calcId: 'frame_2d' }), '/calculators/frame_2d');
  assert.equal(buildCleanPath({ view: 'assignments', tab: 'solved' }), '/solved');
  assert.equal(buildCleanPath({ view: 'assignments', tab: 'calendar' }), '/assignments');
  assert.equal(buildCleanPath({ view: 'chapter', chapterId: 'ch08' }), '/ch08');
  assert.equal(buildCleanPath({ view: 'dashboard' }), '/dashboard');

  assert.equal(
    canonicalizeRouteUrl('https://daneshgaheomran.ai.studio/', '/faculty/fac01/', '?lesson=f1_trusses&utm_source=test'),
    'https://daneshgaheomran.ai.studio/faculty/fac01?lesson=f1_trusses'
  );
  assert.equal(
    canonicalizeRouteUrl('https://daneshgaheomran.ai.studio', '/', '?ref=share'),
    'https://daneshgaheomran.ai.studio/'
  );
});


test('FAC12_ACTIVE_VIRTUAL_LABS_COUNT matches FAC12_VIRTUAL_LABS active length', () => {
  const realActiveCount = FAC12_VIRTUAL_LABS.filter((l) => l.status === 'active').length;
  assert.equal(FAC12_ACTIVE_VIRTUAL_LABS_COUNT, realActiveCount);
});

test('faculty_lessons_loader dynamically loads and caches per-faculty lessons', async () => {
  assert.equal(hasFacultyLessonsLoader('fac01'), true);
  assert.equal(hasFacultyLessonsLoader('fac12'), true);
  assert.equal(hasFacultyLessonsLoader('fac13'), false);

  const [first, second] = await Promise.all([
    loadFacultyLessons('fac01'),
    loadFacultyLessons('fac01'),
  ]);
  assert.equal(first, second);
  assert.ok(Object.keys(first).length > 0);
  assert.equal(getCachedFacultyLessons('fac01'), first);
});

test('mapDiagramTo3DMode maps representative diagrams accurately without Three.js', () => {
  assert.equal(mapDiagramTo3DMode('beam_diagrams'), 'beam');
  assert.equal(mapDiagramTo3DMode('torsion_shaft'), 'torsion');
  assert.equal(mapDiagramTo3DMode('pressure_vessel'), 'vessel');
  assert.equal(mapDiagramTo3DMode('mohr_circle'), 'stress_cube');
});

test('fac04 and fac10 split-chunk loaders map every lesson and load single priority chunks before full hydration', async () => {
  const fac04Keys = Object.keys(FAC04_HIGHWAY_LESSONS);
  const fac10Keys = Object.keys(FAC10_CONSTRUCTION_LESSONS);
  assert.equal(fac04Keys.length, 35); // 29 core + 6 MSc
  assert.equal(fac10Keys.length, 51); // 46 core + 5 MSc

  for (const k of fac04Keys) {
    assert.ok(resolveLessonChunkKey('fac04', k), `Missing fac04 chunk mapping for ${k}`);
  }
  for (const k of fac10Keys) {
    assert.ok(resolveLessonChunkKey('fac10', k), `Missing fac10 chunk mapping for ${k}`);
  }

  // Priority single-chunk fetch should load only that topic/phase subset
  const fac04Single = await loadFacultyLessonChunk('fac04', 'f4_flex_pave');
  assert.ok(fac04Single.f4_flex_pave, 'Priority fac04 chunk should contain requested lesson');
  assert.ok(Object.keys(fac04Single).length < fac04Keys.length, 'Priority fac04 chunk should be a subset');

  const fac10Single = await loadFacultyLessonChunk('fac10', 'f10_billing');
  assert.ok(fac10Single.f10_billing, 'Priority fac10 chunk should contain requested lesson');
  assert.ok(Object.keys(fac10Single).length < fac10Keys.length, 'Priority fac10 chunk should be a subset');

  // Full parallel faculty load must reconstruct 100% of keys identically
  const [fac04Full, fac10Full] = await Promise.all([
    loadFacultyLessons('fac04'),
    loadFacultyLessons('fac10'),
  ]);
  assert.deepEqual(Object.keys(fac04Full).sort(), fac04Keys.sort());
  assert.deepEqual(Object.keys(fac10Full).sort(), fac10Keys.sort());
});

