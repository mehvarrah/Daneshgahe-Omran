import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeVisibilityState,
  createUiProgressThrottler,
  disposeThreeTree,
  getAdaptivePixelRatio,
  markSharedMaterials,
} from './webgl_lifecycle';

test('getAdaptivePixelRatio caps software WebGL at 1, mobile at 1.5, and desktop at 2', () => {
  assert.equal(getAdaptivePixelRatio(true, 3, 1440), 1);
  assert.equal(getAdaptivePixelRatio(true, 2, 390), 1);
  assert.equal(getAdaptivePixelRatio(false, 3, 390), 1.5);
  assert.equal(getAdaptivePixelRatio(false, 1.25, 390), 1.25);
  assert.equal(getAdaptivePixelRatio(false, 3, 1440), 2);
  assert.equal(getAdaptivePixelRatio(false, 1.5, 1440), 1.5);
});

test('computeVisibilityState requires both viewport intersection and active tab', () => {
  assert.equal(computeVisibilityState(true, false), true);
  assert.equal(computeVisibilityState(false, false), false);
  assert.equal(computeVisibilityState(true, true), false);
  assert.equal(computeVisibilityState(false, true), false);
});

test('createUiProgressThrottler reduces 60fps progress updates to ~15Hz while flushing jumps immediately', () => {
  const throttler = createUiProgressThrottler(66, 0.04);
  let emits = 0;

  // Simulate 60 frames over 1 second (16.67ms each, progress += 0.003 per frame)
  for (let frame = 0; frame < 60; frame++) {
    const nowMs = frame * 16.67;
    const progress = (frame * 0.003) % 1;
    if (throttler.shouldEmit(progress, nowMs)) {
      emits++;
    }
  }

  // Expect ~15-16 emits instead of 60 (>70% reduction in React re-renders)
  assert.ok(emits >= 13 && emits <= 17, `Expected ~15 emits in 1s, got ${emits}`);

  // Large jump (e.g., loop wrap or manual scrub) should emit immediately even 10ms later
  assert.equal(throttler.shouldEmit(0.01, 60 * 16.67 + 10), true);
});

test('disposeThreeTree disposes unique geometries, materials, and texture maps while honoring shared flags', () => {
  let geo1Disposed = 0;
  let geoSharedDisposed = 0;
  let mat1Disposed = 0;
  let matSharedDisposed = 0;
  let mapDisposed = 0;
  let normalDisposed = 0;
  let excludedTexDisposed = 0;

  const texMap = { dispose: () => { mapDisposed++; } };
  const texNormal = { dispose: () => { normalDisposed++; } };
  const texExcluded = { dispose: () => { excludedTexDisposed++; } };

  const geo1 = { dispose: () => { geo1Disposed++; } };
  const geoShared = { dispose: () => { geoSharedDisposed++; }, userData: { shared: true } };

  const mat1 = {
    dispose: () => { mat1Disposed++; },
    map: texMap,
    normalMap: texNormal,
    roughnessMap: texExcluded,
  };
  const matShared: { dispose: () => void; map: unknown; userData?: Record<string, unknown> } = {
    dispose: () => { matSharedDisposed++; },
    map: texExcluded,
  };
  markSharedMaterials(matShared);

  const mockRoot = {
    traverse(cb: (obj: unknown) => void) {
      // Two meshes sharing geo1 and mat1 (should dispose only once each)
      cb({ geometry: geo1, material: mat1 });
      cb({ geometry: geo1, material: [mat1, matShared] });
      cb({ geometry: geoShared, material: matShared });
    },
  };

  // Intermediate rebuild disposal: preserve shared resources & excluded textures
  disposeThreeTree(mockRoot, {
    includeShared: false,
    excludeTextures: new Set([texExcluded]),
  });

  assert.equal(geo1Disposed, 1);
  assert.equal(geoSharedDisposed, 0);
  assert.equal(mat1Disposed, 1);
  assert.equal(matSharedDisposed, 0);
  assert.equal(mapDisposed, 1);
  assert.equal(normalDisposed, 1);
  assert.equal(excludedTexDisposed, 0);

  // Unmount disposal: dispose shared resources too
  disposeThreeTree(mockRoot, { includeShared: true });
  assert.equal(geoSharedDisposed, 1);
  assert.equal(matSharedDisposed, 1);
  assert.equal(excludedTexDisposed, 1);
});
