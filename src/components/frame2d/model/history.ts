import type { FrameModel } from '../../../lib/structural/frame2d_engine';
import { cloneModel } from './model';

export interface FrameHistory {
  items: FrameModel[];
  idx: number;
}

// Pointer moves update one snapshot, never the state before the drag.
// A new edit after Undo discards the old future, even for a long history.
export function recordEdit(
  history: FrameHistory,
  update: (model: FrameModel) => FrameModel,
  replace = false
): FrameHistory {
  const { items, idx } = history;
  const next = update(cloneModel(items[idx]));
  const keep = replace && idx > 0 ? idx : idx + 1;
  const snapshots = items.slice(0, keep).concat(next).slice(-40);
  return { items: snapshots, idx: snapshots.length - 1 };
}
