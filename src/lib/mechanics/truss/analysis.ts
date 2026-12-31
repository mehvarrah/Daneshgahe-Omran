import type { Member, Point, Truss } from './models';

const epsilon = 1e-9;
const clean = (x: number) => Math.abs(x) < epsilon ? 0 : x;
const cross = (a: Point, b: Point) => a.x * b.y - a.y * b.x;
const subtract = (a: Point, b: Point) => ({ x: a.x - b.x, y: a.y - b.y });
const along = (a: Point, d: Point, n: number) => ({ x: a.x + n * d.x, y: a.y + n * d.y });

function divide(num: number, den: number) {
  if (Math.abs(den) < epsilon) throw new Error('Degenerate truss geometry');
  return clean(num / den);
}

export function direction(model: Truss, m: Member, from = m.u) {
  const { x, y } = subtract(model.nodes[from === m.u ? m.v : m.u], model.nodes[from]);
  const length = Math.hypot(x, y);
  return { x: divide(x, length), y: divide(y, length), length };
}

// A single axle is transferred by a simply supported deck panel to its endpoints.
export function truckLoads({ roller, span }: Truss, position: number, weight: number) {
  const x = Math.max(0, Math.min(1, position)) * roller;
  const left = Math.min(roller - 1, Math.floor(x));
  const loads = Array<number>(roller + 1).fill(0);
  loads[left] = weight * (left + 1 - x);
  loads[left + 1] = weight * (x - left);
  return loads;
}

export type Bar = Member & { index: number; force: number; length: number };
export type JointStep = {
  node: number;
  solved: number[];
  balance: Point;
  terms: { bar: Bar; x: number; y: number }[];
};

export function analyse(model: Truss, loads: number[]) {
  const { nodes, members, order, span, roller } = model;
  if (loads.length !== roller + 1 || loads.some(p => !Number.isFinite(p) || p < 0))
    throw new Error('Expected one nonnegative vertical load per deck joint');
  const total = loads.reduce((a, p) => a + p, 0);
  const moment = loads.reduce((a, p, i) => a + p * nodes[i].x, 0);
  const right = moment / span;
  const left = total - right;
  // A load applied at a support still contributes to the gross reaction.
  const external = nodes.map((_, i) => (i === 0 ? left : i === roller ? right : 0) - (loads[i] ?? 0));
  const bars: Bar[] = members.map((m, index) => ({
    ...m, index, length: direction(model, m).length, force: 0,
  }));
  const known = new Set<number>();
  const steps: JointStep[] = order.map(node => {
    const terms = bars.filter(b => b.u === node || b.v === node)
      .map(bar => ({ bar, ...direction(model, bar, node) }));
    const unknown = terms.filter(t => !known.has(t.bar.index));
    const sum = () => terms.reduce((a, t) => along(a, t, t.bar.force), { x: 0, y: external[node] });
    const target = subtract({ x: 0, y: 0 }, sum());
    const [a, b] = unknown;
    if (unknown.length > 2) throw new Error('Joint has too many unknowns');
    if (b) {
      a.bar.force = divide(cross(target, b), cross(a, b));
      b.bar.force = divide(cross(a, target), cross(a, b));
    } else if (a) {
      a.bar.force = clean(target.x * a.x + target.y * a.y);
    }
    const solved = unknown.map(t => t.bar.index);
    solved.forEach(i => known.add(i));
    return { node, terms, solved, balance: sum() };
  });
  const residual = Math.max(...steps.map(s => Math.hypot(s.balance.x, s.balance.y)));
  if (known.size !== bars.length || residual > 1e-7) throw new Error('Joint equilibrium failed');
  return { model, loads, external, total, moment, left, right, bars, steps, residual };
}

export type Analysis = ReturnType<typeof analyse>;

// Construct the reciprocal directly from the load line and intersections of
// member parallels. No joint force is used to position a point.
export function cremona({ model, external, steps, bars }: Analysis) {
  const points: Record<string, Point> = { A: { x: 0, y: 0 } };
  let y = 0;
  for (let i = model.roller; i > 0; i--) {
    y += external[i];
    points[String.fromCharCode(66 + model.roller - i)] = { x: 0, y };
  }
  for (const { solved } of steps) {
    if (solved.length !== 2) continue;
    const [a, b] = solved.map(k => bars[k]);
    const region = points[a.left] ? a.right : a.left;
    const p = points[a.left] ?? points[a.right];
    const q = points[b.left] ?? points[b.right];
    const u = direction(model, a), v = direction(model, b);
    points[region] = along(p, u, divide(cross(subtract(q, p), v), cross(u, v)));
  }
  const lines = bars.map(bar => {
    const start = points[bar.left], end = points[bar.right];
    const vector = subtract(end, start);
    const d = direction(model, bar);
    const force = clean(vector.x * d.x + vector.y * d.y);
    const error = subtract(end, along(start, d, bar.force));
    return { bar, start, end, force, error: Math.hypot(error.x, error.y) };
  });
  const closure = Math.max(Math.abs(y + external[0]), ...lines.map(l => l.error));
  return { points, lines, closure };
}

// Sort the actual intersections from top to bottom, so the free body and
// the calculation always use the same three members on either side.
export function ritter({ model, bars, external }: Analysis, cut: number, side: 'left' | 'right') {
  const { nodes } = model;
  const kept = nodes.map(n => side === 'left' ? n.x < cut : n.x > cut);
  const crossing = bars.filter(b => kept[b.u] !== kept[b.v]).map(bar => {
    const tail = kept[bar.u] ? bar.u : bar.v;
    const dir = direction(model, bar, tail);
    const point = along(nodes[tail], dir, divide(cut - nodes[tail].x, dir.x));
    return { bar, dir, point };
  }).sort((a, b) => b.point.y - a.point.y);
  if (crossing.length !== 3) throw new Error('Expected a three-member section');
  const [upper, diagonal, lower] = crossing;
  const fy = external.reduce((s, f, i) => kept[i] ? s + f : s, 0);
  function chord(item: typeof upper, other: typeof upper) {
    const center = [other.bar.u, other.bar.v].find(i => i === diagonal.bar.u || i === diagonal.bar.v);
    if (center === undefined) throw new Error('Missing moment centre');
    const pivot = nodes[center];
    const moment = external.reduce((s, f, i) => kept[i] ? s + f * (nodes[i].x - pivot.x) : s, 0);
    const arm = cross(subtract(item.point, pivot), item.dir);
    const foot = { x: pivot.x + arm * item.dir.y, y: pivot.y - arm * item.dir.x };
    return { ...item, center, arm, foot, moment, force: divide(-moment, arm) };
  }
  const top = chord(upper, lower), bottom = chord(lower, upper);
  const remaining = fy + top.dir.y * top.force + bottom.dir.y * bottom.force;
  const web = { ...diagonal, force: divide(-remaining, diagonal.dir.y) };
  const results = [top, bottom, web];
  const error = Math.max(...results.map(r => Math.abs(r.force - r.bar.force)));
  return { kept, cut, top, bottom, web, results, remaining, error };
}
