import { cable, planar, type Point, type Triple } from '../../../lib/mechanics/vector_lesson';
import { format as f, tuple, type Scene, type Translate } from './examples';

export const palette = ['var(--ce-blue)', 'var(--tr-gold)', 'var(--tr-red)'];
const result = 'var(--ce-ok)', ink = 'var(--ce-ink)';
const zero: Point = [0, 0];
const shift = ([x, y]: Point, [u, v]: Point): Point => [x + u, y + v];
const length = ([x, y]: Point) => Math.hypot(x, y);
type MapPoint = (p: Point) => Point;

// Use one scale for both axes, including head-to-tail translations.
function fit(points: Point[]): MapPoint {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const l = Math.min(0, ...xs), r = Math.max(0, ...xs), b = Math.min(0, ...ys), h = Math.max(0, ...ys);
  const k = Math.min(252 / (r - l), 133 / (h - b), 500);
  return ([x, y]) => [180 + (x - (l + r) / 2) * k, 109 - (y - (h + b) / 2) * k];
}

function Guide({ a, b }: { a: Point; b: Point }) {
  return <path className="tr-guide" d={`M${a} L${b}`} fill="none"/>;
}

function Axes({ at: [x, y] }: { at: Point }) {
  return <g>
    <path d={`M12 ${y}H341l-6 -4m6 4l-6 4 M${x} 204V15l-4 6m4 -6l4 6`} fill="none" stroke="var(--ce-quiet)" opacity=".55" strokeWidth="1.5"/>
    <text x="348" y={y + 5}>x</text><text x={x + 21} y="15">y</text>
  </g>;
}

function Arrow({ a, b, color, label, side = 1, lane = 0 }: {
  a: Point; b: Point; color: string; label: string; side?: number; lane?: number;
}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
  if (len < .2) return null;
  const u = dx / len, v = dy / len;
  const head = Math.min(12, len * .42);
  const t = len * .69, d = side * 16 + lane;
  return <g>
    <g transform={`translate(${a}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI}) translate(0,${lane})`} fill={color}>
      <rect x="0" y="-2.1" width={len - head * .7} height="4.2" rx="1.5"/>
      <path d={`M${len} 0l-${head} -6v12Z`}/>
    </g>
    {len > 24 && <text x={a[0] + t * u - d * v} y={a[1] + t * v + d * u + 5} fill={color}>{label}</text>}
  </g>;
}

function Origin({ at }: { at: Point }) {
  return <circle cx={at[0]} cy={at[1]} r="5.5" stroke={ink} strokeWidth="2.5" fill="var(--ce-paper)"/>;
}

function Sweep({ at, from, to }: { at: Point; from: number; to: number }) {
  const delta = to - from;
  if (!delta || Math.abs(delta) >= 360) return null;
  const onCircle = (a: number): Point => shift(at, [27 * Math.cos(a * Math.PI / 180), -27 * Math.sin(a * Math.PI / 180)]);
  return <path d={`M${onCircle(from)}A27 27 0 ${Math.abs(delta) > 180 ? 1 : 0} ${delta < 0 ? 1 : 0} ${onCircle(to)}`}
    fill="none" stroke="var(--ce-quiet)" strokeWidth="1.7" />;
}

function Plane({ scene }: { scene: Scene }) {
  const { mode, forces, triangle, balance, vertical } = scene;
  const { entries, resultant: r, opposite } = planar(forces);
  const map = fit([...entries, r, balance ? opposite : zero]);
  const o = map(zero), tip = map(r);
  const [a, b] = entries.map(map);
  const endX = map([r[0], 0]), endY = map([0, r[1]]);
  const resolve = mode === 'resolve';
  const collinear = (p: Point, q: Point) => Math.abs(p[0] * q[1] - p[1] * q[0]) < 1e-8 && p[0] * q[0] + p[1] * q[1] > 0;
  const overlap = entries.some(p => collinear(p, r));
  const sweep = mode === 'sum' ? ((forces[1].angle - forces[0].angle + 540) % 360) - 180 : 0;
  return <>
    <Axes at={o}/>
    {resolve && !!length(r) && <>
      {r[0] !== 0 && r[1] !== 0 && <>
        <path fill={palette[0]} fillOpacity=".08" d={`M${o}L${endX}L${tip}Z`}/>
        <Guide a={tip} b={endX}/><Guide a={tip} b={endY}/>
        <Arrow a={o} b={endX} color={palette[1]} label="Fₓ" side={Math.sign(r[0] * r[1])}/>
        <Arrow a={o} b={endY} color={palette[2]} label="Fᵧ" side={-Math.sign(r[0] * r[1])}/>
      </>}
      <Sweep at={o} from={vertical ? 90 : 0} to={vertical && forces[0].angle > 270 ? forces[0].angle - 360 : forces[0].angle}/>
      <Arrow a={o} b={a} color={palette[0]} label="F" side={r[0] < 0 ? 1 : -1}/>
    </>}
    {mode === 'sum' && <>
      <path fill={result} fillOpacity=".08" d={`M${o}L${a}L${tip}L${triangle ? o : b}Z`}/>
      {!triangle && <>
        <Guide a={a} b={tip}/><Guide a={b} b={tip}/>
        {forces.every(p => p.magnitude > 0) && <Sweep at={o} from={forces[0].angle} to={forces[0].angle + sweep}/>}
      </>}
    </>}
    {!resolve && <>
      {entries.map((p, i) => {
        const translated = triangle && i === 1;
        const aligned = entries.slice(0, i).filter(q => collinear(p, q)).length;
        return <Arrow key={i} a={translated ? a : o} b={translated ? tip : map(p)}
          color={palette[i]} label={'ABC'[i]} lane={aligned * 7}
          side={i === 0 || translated || collinear(p, r) ? 1 : -1}/>;
      })}
      <Arrow a={o} b={tip} color={result} label="R" lane={overlap ? -7 : 0} side={-1}/>
      {balance && <Arrow a={o} b={map(opposite)} color={ink} label="E"
        lane={entries.some(p => collinear(p, opposite)) ? -7 : 0} side={-1}/>}
      {!length(r) && <text x="68" y="27" fill={result}>R = 0</text>}
    </>}
    <Origin at={o}/>
  </>;
}

function Space({ scene }: { scene: Scene }) {
  const { offset, tension, reverseRail, projection } = scene;
  const model = cable(offset, tension, !!reverseRail);
  if (!model) return <text x="180" y="110">A = B · L = 0</text>;
  if (projection) {
    const { force, rail, parallel } = model;
    const span = Math.max(1, Math.hypot(force[0], force[1]));
    const multiply = (n: number): Point => [rail[0] * n, rail[1] * n];
    const xy: Point = [force[0], force[1]], projected: Point = [parallel[0], parallel[1]];
    const map = fit([xy, projected, multiply(-span), multiply(span)]);
    const o = map(zero);
    return <>
      <Axes at={o}/>
      <Guide a={map(multiply(-span))} b={map(multiply(span))}/>
      <Arrow a={o} b={map(multiply(span))} label="+s" color={ink} lane={-4} side={-1}/>
      <Guide a={map(xy)} b={map(projected)}/>
      <Arrow a={o} b={map(xy)} label="Fₓᵧ" color={palette[0]}/>
      <Arrow a={o} b={map(projected)} label="F∥" color={result} lane={3}/>
      <Origin at={o}/>
    </>;
  }
  // An oblique drawing of the cable and its rectangular construction box.
  const view = ([x, y, z]: Triple): Point => [.85 * x - .72 * y, z - .36 * x - .44 * y];
  const [x, y, z] = offset;
  const corners = Array.from({ length: 8 }, (_, i) => view([i & 1 ? x : 0, i & 2 ? y : 0, i & 4 ? z : 0]));
  const size = model.length * .52;
  const directions = [view([size, 0, 0]), view([0, size, 0]), view([0, 0, size])];
  const map = fit([...corners, ...directions]), o = map(zero), tip = map(corners[7]);
  return <>
    {corners.map((p, i) => [1, 2, 4].map(bit =>
      !(i & bit) && <Guide key={bit} a={map(p)} b={map(corners[i + bit])}/>))}
    {directions.map((p, i) => <Arrow key={i} a={o} b={map(p)} label={'xyz'[i]} color="var(--ce-quiet)"/>)}
    <Arrow a={o} b={tip} color={palette[0]} label=""/>
    <Origin at={o}/>
    <text x={o[0] - 12} y={o[1] - 8}>A</text>
    <text x={tip[0] + (tip[0] < o[0] ? -14 : 14)} y={tip[1] + (tip[1] < o[1] ? -5 : 14)}>B</text>
  </>;
}

export function description(s: Scene, t: Translate) {
  if (s.mode === 'space') {
    const m = cable(s.offset, s.tension, !!s.reverseRail);
    if (!m) return t('دو سر کابل منطبق‌اند. یکی از مختصات را تغییر دهید.', 'Endpoints coincide. Change one coordinate.');
    return s.projection ? t('نمای بالا · تصویر روی ریل', 'Top view · Rail projection') + '  Fₛ = ' + f(m.scalar) + ' kN'
      : 'AB = ' + tuple(s.offset) + ' m    ·    F = ' + tuple(m.force) + ' kN';
  }
  const { resultant, magnitude, angle, included } = planar(s.forces);
  const direction = angle === null ? t('زاویه تعریف نمی‌شود', 'Direction undefined') : 'θ = ' + f(angle) + '°';
  if (s.mode === 'resolve') {
    const ref = s.vertical ? t('از قائم', 'from y') : t('از افق', 'from x');
    const value = angle === null ? null : s.vertical ? Math.abs((angle + 90) % 360 - 180) : angle;
    return (value === null ? direction : f(value) + '° ' + ref) + '  ·  F = ' + tuple(resultant) + ' kN';
  }
  if (s.balance) return t('پس از افزودن متعادل‌کننده', 'With equilibrant') + '  ·  ΣF = (0, 0) kN';
  const prefix = s.mode === 'sum' && s.forces.every(p => p.magnitude) ? 'α = ' + f(included) + '°   ·   ' : '';
  return prefix + 'R = ' + f(magnitude) + ' kN   ·   ' + direction;
}

export function VectorDiagram({ scene, t }: { scene: Scene; t: Translate }) {
  return <svg viewBox="0 0 360 218" direction="ltr" role="img" aria-label={description(scene, t)}>
    {scene.mode === 'space' ? <Space scene={scene}/> : <Plane scene={scene}/>}
  </svg>;
}
