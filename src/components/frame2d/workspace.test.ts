import test from 'node:test';
import assert from 'node:assert/strict';
import { FRAME_2D_PRESETS } from '../../lib/structural/frame2d_engine';
import { computeFitCamera } from './canvas/geometry';
import { recordEdit, type FrameHistory } from './model/history';
import { parseFrameNumber } from './editor/numbers';

test('Frame editor reads Persian, Arabic and signed decimal values', () => {
  assert.equal(parseFrameNumber('−۱۲٫۵'), -12.5);
  assert.equal(parseFrameNumber('١٬٢٣٤٫٥'), 1234.5);
  assert.equal(parseFrameNumber('0,25'), 0.25);
  assert.equal(parseFrameNumber('-2.5e-2'), -0.025);
  assert.equal(parseFrameNumber('۱۰', 0.05, 0.95), 0.95);
});
test('Frame editor rejects incomplete or invalid drafts without substituting zero', () => {
  for (const raw of ['', ' ', '-', '.', '−٫', '1x', '1e3000', '1.2.3', '۳٫۴٫۵'])
    assert.equal(parseFrameNumber(raw), null);
  assert.equal(parseFrameNumber('۰'), 0);
});
test('Frame camera keeps the eight preset structures in view on portrait, landscape and desktop screens', () => {
  for (const model of FRAME_2D_PRESETS)
    for (const [w, h] of [
      [320, 330],
      [344, 331],
      [796, 226],
      [1246, 478],
    ]) {
      const { cx, cy, pxPerM } = computeFitCamera(model.nodes, w, h);
      assert.ok(pxPerM > 0);
      for (const node of model.nodes) {
        assert.ok(Math.abs((node.x - cx) * pxPerM) <= w / 2 - 36, model.id);
        assert.ok(Math.abs((node.y - cy) * pxPerM) <= h / 2 - 36, model.id);
      }
    }
});
test('Frame drag updates preserve the pre-drag model and create a single undo step', () => {
  const original = FRAME_2D_PRESETS[0];
  const before = original.nodes[0].x;
  const edit = recordEdit({ items: [original], idx: 0 }, (draft) => {
    draft.nodes[0].x += 1;
    return draft;
  });
  const moved = recordEdit(
    edit,
    (draft) => {
      draft.nodes[0].x += 2;
      return draft;
    },
    true
  );
  assert.equal(moved.items.length, 2);
  assert.equal(moved.items[0].nodes[0].x, before);
  assert.equal(edit.items[1].nodes[0].x, before + 1);
  assert.equal(moved.items[1].nodes[0].x, before + 3);
});
test('Frame history limits snapshots and discards stale redo edits when branching', () => {
  let history: FrameHistory = { items: [FRAME_2D_PRESETS[0]], idx: 0 };
  for (let i = 1; i <= 53; i++) history = recordEdit(history, (model) => ({ ...model, titleEn: String(i) }));
  assert.equal(history.items.length, 40);
  assert.equal(history.idx, 39);
  const branch = recordEdit({ ...history, idx: 37 }, (model) => ({ ...model, titleEn: 'new' }));
  assert.equal(branch.items.length, 39);
  assert.equal(branch.items[37].titleEn, '51');
  assert.equal(branch.items[38].titleEn, 'new');
});
