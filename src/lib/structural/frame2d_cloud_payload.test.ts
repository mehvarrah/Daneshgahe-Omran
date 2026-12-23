import assert from 'node:assert/strict';
import test from 'node:test';
import { FRAME_2D_PRESETS, solveFrame2D } from './frame2d_engine';
import {
  buildFrame2DCloudPayload,
  formatProjectSizeKb,
  FRAME2D_CLOUD_MAX_BYTES,
  hydrateFrame2DCloudPayload,
} from './frame2d_cloud_payload';

test('Frame 2D cloud payload round-trips every built-in preset with identical DSM solver results', () => {
  for (const preset of FRAME_2D_PRESETS) {
    const built = buildFrame2DCloudPayload(preset);
    assert.equal(built.exceedsLimit, false, `Preset ${preset.id} exceeded ${FRAME2D_CLOUD_MAX_BYTES} bytes`);
    assert.ok(built.sizeBytes > 100);

    const hydrated = hydrateFrame2DCloudPayload(built.payload as unknown as Record<string, unknown>);
    assert.equal(hydrated.ok, true, `Preset ${preset.id} failed to hydrate`);
    if (!hydrated.ok) continue;

    assert.equal(hydrated.model.nodes.length, preset.nodes.length);
    assert.equal(hydrated.model.members.length, preset.members.length);

    const before = solveFrame2D(preset);
    const after = solveFrame2D(hydrated.model);
    assert.equal(after.ok, before.ok);
    if (before.ok && after.ok) {
      assert.ok(Math.abs(before.maxDisp_mm - after.maxDisp_mm) < 1e-9);
      assert.ok(Math.abs(before.maxAbsM_kNm - after.maxAbsM_kNm) < 1e-9);
      assert.ok(Math.abs(before.maxAbsV_kN - after.maxAbsV_kN) < 1e-9);
    }
  }
});

test('buildFrame2DCloudPayload strips unknown extra keys and preserves P-Delta & loads', () => {
  const base = FRAME_2D_PRESETS[0];
  const polluted = {
    ...base,
    analysisMode: 'p_delta' as const,
    unexpectedTransientProp: 'should-not-leak',
  };
  const built = buildFrame2DCloudPayload(polluted);
  assert.equal('unexpectedTransientProp' in built.payload.model, false);
  assert.equal(built.payload.model.analysisMode, 'p_delta');
});

test('hydrateFrame2DCloudPayload rejects malformed payload cleanly', () => {
  const bad = hydrateFrame2DCloudPayload({ notAModel: true });
  assert.equal(bad.ok, false);
  assert.equal(formatProjectSizeKb(2048, false), '2.0 KB');
});
