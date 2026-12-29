import test from 'node:test';
import assert from 'node:assert/strict';
import { portraitFov } from './portrait_fov';

test('3D workshops preserve horizontal framing in portrait and the original camera in landscape', () => {
  for (const [fov, reference] of [
    [42, 1 / 0.85],
    [40, 1.23],
    [42, 1.12],
    [42, 1.4],
  ]) {
    const target = reference * Math.tan((fov * Math.PI) / 360);
    for (const aspect of [300 / 501, 370 / 678, 334 / 378, 1]) {
      const actual = aspect * Math.tan((portraitFov(fov, aspect, reference) * Math.PI) / 360);
      assert.ok(Math.abs(target - actual) < 1e-10);
    }
    assert.equal(portraitFov(fov, 1.8, reference), fov);
    assert.equal(portraitFov(fov, 0, reference), fov);
  }
});
