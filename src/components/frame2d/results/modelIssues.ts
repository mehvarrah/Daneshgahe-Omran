import type { FrameModel, FrameNode } from '../../../lib/structural/frame2d_engine';

type Issue = 'empty' | 'isolated' | 'unsupported' | 'translation' | 'rotation';
type Restraint = { x: number; y: number; moment: number };

// Check rigid-body motion of each connected part only after a failed solve.
// Having three reactions alone is insufficient if their lines are parallel
// or concurrent. This check does not attempt to certify internal stability.
function freeMotion(nodes: FrameNode[], bends: Set<string>) {
  const axes: Restraint[] = [];
  let rotationFixed = false;
  const origin = nodes[0];
  for (const n of nodes) {
    const fixed = n.support === 'fixed';
    const pin = fixed || n.support === 'pin';
    const roller = n.support === 'roller_x' || n.support === 'roller_y';
    const angle = n.support === 'free' ? 0 : (n.supportAngleDeg ?? 0) - (n.support === 'roller_x' ? 90 : 0);
    const radians = (angle * Math.PI) / 180;
    const c = Math.cos(radians);
    const s = Math.sin(radians);
    const add = (x: number, y: number) => {
      axes.push({ x, y, moment: (n.x - origin.x) * y - (n.y - origin.y) * x });
    };
    if (pin || (n.springKx_kNm ?? 0) > 0) add(c, s);
    if (pin || roller || (n.springKy_kNm ?? 0) > 0) add(-s, c);
    if (bends.has(n.id) && (fixed || (n.springKrz_kNmRad ?? 0) > 0)) rotationFixed = true;
  }
  if (!axes.length) return 'unsupported';
  const a = axes[0];
  const b = axes.find((line) => Math.abs(a.x * line.y - a.y * line.x) > 1e-10);
  if (!b) return 'translation';
  if (rotationFixed) return null;
  // A third reaction must have a nonzero arm about the first two lines' intersection.
  const det = a.x * b.y - a.y * b.x;
  const cx = (a.x * b.moment - b.x * a.moment) / det;
  const cy = (a.y * b.moment - b.y * a.moment) / det;
  return axes.every((r) => Math.abs(r.moment - cx * r.y + cy * r.x) < 1e-8) ? 'rotation' : null;
}

export function findModelIssue(model: FrameModel): { kind: Issue; node?: FrameNode } | null {
  if (!model.members.length) return { kind: 'empty' };
  const nodes = new Map(model.nodes.map((n) => [n.id, n]));
  const neighbors = new Map(model.nodes.map((n) => [n.id, [] as FrameNode[]]));
  const bends = new Set<string>();
  for (const member of model.members) {
    const start = nodes.get(member.startId);
    const end = nodes.get(member.endId);
    if (!start || !end || Math.hypot(end.x - start.x, end.y - start.y) < 1e-6) return null;
    neighbors.get(start.id)!.push(end);
    neighbors.get(end.id)!.push(start);
    if (member.kind === 'frame') {
      if (!member.releaseStart) bends.add(start.id);
      if (!member.releaseEnd) bends.add(end.id);
    }
  }
  const isolated = model.nodes.find((n) => !neighbors.get(n.id)?.length);
  if (isolated) return { kind: 'isolated', node: isolated };
  const seen = new Set<string>();
  for (const node of model.nodes) {
    if (seen.has(node.id)) continue;
    const part = [node];
    seen.add(node.id);
    for (const n of part) {
      for (const next of neighbors.get(n.id)!) {
        if (seen.has(next.id)) continue;
        seen.add(next.id);
        part.push(next);
      }
    }
    const kind = freeMotion(part, bends);
    if (kind) return { kind, node };
  }
  return null;
}
