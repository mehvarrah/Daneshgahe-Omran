import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  loadFacultyLessonChunk,
  loadFacultyLessons,
  resolveLessonChunkKey,
} from '../../lib/faculty/faculty_lessons_loader';
import { FAC12_MATH_LESSONS } from '../../data/faculties/fac12/fac12_math_lessons';

const LANE_B_WEBGL_VIEWERS = [
  'src/components/animations/TopicAnimationPlayer.tsx',
  'src/components/chopra/Chopra3DViewport.tsx',
  'src/components/animations/Advanced3DViewer.tsx',
  'src/components/mechanics/Mechanics3DViewer.tsx',
  'src/components/structural/StructuralAnimationStudio.tsx',
  'src/components/mechanics/CantileverVideoReplica.tsx',
] as const;

test('fac12 math lessons are split across 11 modular track chunks with 100% lesson coverage', async () => {
  const allCanonicalIds = Object.keys(FAC12_MATH_LESSONS);
  assert.equal(allCanonicalIds.length, 63, `Expected 63 canonical fac12 lessons (58 math + 5 MSc core), found ${allCanonicalIds.length}`);

  const seenTracks = new Set<string>();
  for (const lessonId of allCanonicalIds) {
    const chunkKey = resolveLessonChunkKey('fac12', lessonId);
    assert.ok(
      chunkKey && (/^track_[a-k]$/.test(chunkKey) || chunkKey === 'msc'),
      `fac12 lesson "${lessonId}" must map to track_a..track_k, got "${chunkKey}"`
    );
    seenTracks.add(chunkKey);
  }
  assert.equal(seenTracks.size, 12, 'Expected 11 fac12 track chunks (track_a..track_k) + MSc chunk to be active');

  // Deep-link single-chunk load should return only the targeted track (~4-6 lessons), not all 58
  const trackALessons = await loadFacultyLessonChunk('fac12', 'f12_a1');
  assert.ok('f12_a1' in trackALessons, 'Single-chunk loader must include requested lesson f12_a1');
  assert.ok(
    Object.keys(trackALessons).length <= 8,
    `Single-chunk load should stay lightweight (<=8 lessons), got ${Object.keys(trackALessons).length}`
  );

  // Full parallel faculty load must hydrate all 58 lessons
  const allLoaded = await loadFacultyLessons('fac12');
  assert.equal(Object.keys(allLoaded).length, 63);
  for (const id of allCanonicalIds) {
    assert.ok(id in allLoaded, `Missing lesson "${id}" in parallel fac12 load`);
  }
});

test('all 6 Lane B Three.js viewers enforce PBR Studio IBL, ACES tone mapping, visibility pause, context-loss guard, and zero backdrop-blur over WebGL', () => {
  for (const rel of LANE_B_WEBGL_VIEWERS) {
    const fullPath = path.resolve(process.cwd(), rel);
    const src = fs.readFileSync(fullPath, 'utf8');

    assert.ok(
      src.includes('createStudioEnvironment'),
      `${rel} must configure RoomEnvironment studio IBL via createStudioEnvironment`
    );
    assert.ok(
      src.includes('ACESFilmicToneMapping'),
      `${rel} must configure THREE.ACESFilmicToneMapping`
    );
    assert.ok(
      src.includes('getAdaptivePixelRatio'),
      `${rel} must use getAdaptivePixelRatio`
    );
    assert.ok(
      src.includes('createViewportVisibilityController'),
      `${rel} must pause WebGL rendering when off-screen or backgrounded`
    );
    assert.ok(
      src.includes('createWebGLFrameScheduler'),
      `${rel} must use createWebGLFrameScheduler for software-WebGL pacing`
    );
    assert.ok(
      src.includes('webglcontextlost'),
      `${rel} must handle webglcontextlost gracefully`
    );
    assert.ok(
      src.includes('disposeThreeTree'),
      `${rel} must dispose scene geometries, materials, and textures via disposeThreeTree`
    );
    assert.ok(
      src.includes('disposeWebGLRenderer') || src.includes('renderLists.dispose'),
      `${rel} must release renderer & renderLists via disposeWebGLRenderer or renderLists.dispose()`
    );

    // Strip single-line comments before checking for Tailwind backdrop-blur classes over WebGL
    const codeOnly = src.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.ok(
      !/backdrop-blur/.test(codeOnly),
      `${rel} must not apply CSS backdrop-blur over an active WebGL canvas`
    );
  }
});

test('Advanced3DViewer enters idle on-demand rendering mode when paused and disposes studioEnv', () => {
  const src = fs.readFileSync(path.resolve(process.cwd(), 'src/components/animations/Advanced3DViewer.tsx'), 'utf8');
  assert.ok(src.includes("host.dataset.webglActive = 'idle'"), 'Advanced3DViewer must enter idle state when paused');
  assert.ok(src.includes("controls.addEventListener('change', requestRender)"), 'Advanced3DViewer must wake on OrbitControls change');
  assert.ok(src.includes('studioEnv.dispose()'), 'Advanced3DViewer must dispose PMREM studio environment texture on unmount');
});

test('FormulaExplorerOverlay lazy-loads quick_calculator.ts on demand and vite.config.ts splits Formula KB chunks', () => {
  const overlaySrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/formula_intelligence/FormulaExplorerOverlay.tsx'),
    'utf8'
  );
  assert.ok(
    !overlaySrc.includes("import { resolveQuickCalculator } from '../../lib/formula_intelligence/quick_calculator'"),
    'FormulaExplorerOverlay must not statically import quick_calculator.ts'
  );
  assert.ok(
    overlaySrc.includes("import('../../lib/formula_intelligence/quick_calculator')"),
    'FormulaExplorerOverlay must dynamically import quick_calculator.ts on demand'
  );

  const viteCfg = fs.readFileSync(path.resolve(process.cwd(), 'vite.config.ts'), 'utf8');
  for (const chunkName of [
    'data-formula-kb-core',
    'data-formula-kb-civil',
    'data-formula-kb-university',
  ]) {
    assert.ok(viteCfg.includes(chunkName), `vite.config.ts must define manual chunk "${chunkName}"`);
  }
});
