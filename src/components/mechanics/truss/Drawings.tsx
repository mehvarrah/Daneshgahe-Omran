import { direction } from '../../../lib/mechanics/truss/analysis';
import type { Analysis, Bar, cremona, ritter } from '../../../lib/mechanics/truss/analysis';
import type { Point } from '../../../lib/mechanics/truss/models';
import { number, paint, signed, type Translate } from './display';

type Section = ReturnType<typeof ritter>;
type Reciprocal = ReturnType<typeof cremona>;
type DrawingProps = {
  analysis: Analysis;
  t: Translate;
  pick: (bar: Bar) => void;
  selected?: Bar;
  visible: number[];
  colors: boolean;
};

export function Arrow({ x, y, dx, dy, color }: { x: number; y: number; dx: number; dy: number; color: string }) {
  const length = Math.hypot(dx, dy);
  return <g transform={`translate(${x} ${y}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI})`} pointerEvents="none">
    <path d={`M0 0 H${length - 7}`} stroke={color} strokeWidth="3.5" strokeLinecap="round" />
    <path d={`M${length} 0 l-11 -5.5 v11 Z`} fill={color} />
  </g>;
}

export function Truck({ x, y }: Point) {
  return <g transform={`translate(${x} ${y})`} strokeLinejoin="round" strokeWidth="2" stroke="#142f4b">
    <path d="M-32 -11v-24h40v24Zm40 0v-19h12l9 11v8Z" fill="#ffb02e" />
    <path d="M-26 -30h28M-26 -25h28M-26 -20h28" stroke="#e37c16" />
    <path d="M13 -26h6l6 8H13Z" fill="#c6edff"/>
    <rect x="-32" y="-13" width="63" height="5" rx="2" fill="#486883"/>
    {[-23, -10, 20].map(dx => <circle key={dx} cx={dx} cy="-6" r="5" strokeWidth="3.5" fill="#ecf7ff" />)}
  </g>;
}

// All geometry, including the perpendicular lever arm, uses one isotropic scale.
export function Structure({ analysis, t, pick, selected, visible, colors, step, section, truck, graphic, values }: DrawingProps & {
  step: number; section?: Section; truck?: number; graphic: boolean; values: boolean;
}) {
  const { model, bars, loads, steps, left, right } = analysis;
  const { nodes, roller } = model;
  const X = (x: number) => 54 + 36 * x;
  const Y = (y: number) => 180 - 36 * y;
  const joint = !section && truck == null ? steps[step - 1] : undefined;
  const moment = step === 1 ? section?.top : step === 2 ? section?.bottom : undefined;
  const active = joint?.node ?? moment?.center;
  const regions = new Set(bars.flatMap(b => [b.left, b.right]).filter(r => /\d/.test(r)));
  const base = Y(0);
  return <svg viewBox="0 0 540 286" className="ts-structure" direction="ltr" role="img"
    aria-label={t('خرپای صفحه‌ای، بارها و واکنش‌ها بر حسب کیلونیوتن', 'Plane truss, loads and reactions in kN')}>
    {section && <>
      <rect x={section.kept[0] ? 6 : X(section.cut)} y="12"
        width={section.kept[0] ? X(section.cut) - 6 : 534 - X(section.cut)} height="244" rx="8" fill="var(--ce-blue)" opacity=".07" />
      <path d={`M${X(section.cut)} 15 V253`} stroke="var(--ts-load)" strokeWidth="2.5" strokeDasharray="7 5"/>
    </>}
    {graphic && <g className="ts-region">
      <text x="270" y="21">A</text>
      {nodes.slice(0, roller).map(({ x }, i) =>
        <text key={i} x={X((x + nodes[i + 1].x) / 2)} y={base + 43}>{String.fromCharCode(65 + roller - i)}</text>
      )}
    </g>}
    {graphic && Array.from(regions, r => {
      const corners = new Set(bars.filter(b => b.left === r || b.right === r).flatMap(b => [b.u, b.v]));
      const avg = (axis: 'x' | 'y') => [...corners].reduce((s, i) => s + nodes[i][axis], 0) / corners.size;
      return <text key={r} x={X(avg('x'))} y={Y(avg('y')) + 5} className="ts-region">{r}</text>;
    })}
    {bars.map(bar => {
      const { u, v, index, force } = bar;
      const x1 = X(nodes[u].x), y1 = Y(nodes[u].y), x2 = X(nodes[v].x), y2 = Y(nodes[v].y);
      const highlight = selected === bar;
      const known = visible.includes(index);
      const discarded = section && !section.kept[u] && !section.kept[v];
      const stroke = !known ? 'var(--ts-idle)' : colors ? paint(force) : 'var(--ce-ink)';
      const zero = known && force === 0;
      const path = `M${x1} ${y1} L${x2} ${y2}`;
      return <g key={index} onClick={() => pick(bar)} className="ts-member" opacity={discarded && !highlight ? .2 : 1}>
        <title>{bar.name} · {signed(force)} kN</title>
        <path d={path} stroke={highlight ? 'var(--ts-halo)' : 'transparent'} strokeWidth={highlight ? 17 : 24}/>
        <path d={path} stroke={stroke} strokeWidth={zero ? 4 : known ? 8 : 5} strokeDasharray={zero ? '6 8' : undefined}/>
        {known && !zero && <path d={path} stroke="white" opacity=".28" strokeWidth="1.6" transform="translate(0,-1.7)" />}
      </g>;
    })}
    {moment && <g stroke="var(--ts-load)" strokeWidth="2.2" strokeDasharray="5 4">
      <line x1={X(nodes[moment.center].x)} y1={Y(nodes[moment.center].y)} x2={X(moment.foot.x)} y2={Y(moment.foot.y)}/>
      <circle cx={X(moment.foot.x)} cy={Y(moment.foot.y)} r="4" fill="var(--ts-load)"/>
    </g>}
    {section?.results.map(({ point, dir, force, bar }, i) => {
      if (!force || (step > 0 && step < 4 && step !== i + 1)) return null;
      const sign = Math.sign(force);
      return <Arrow key={bar.index} x={X(point.x) - 8 * dir.x * sign} y={Y(point.y) + 8 * dir.y * sign}
        dx={34 * dir.x * sign} dy={-34 * dir.y * sign} color="var(--ts-load)" />;
    })}
    {joint && !graphic && joint.terms.map(({ x, y, bar }) => {
      if (!bar.force) return null;
      const n = nodes[joint.node], sign = Math.sign(bar.force);
      const distance = sign > 0 ? 13 : 51;
      return <Arrow key={bar.index} x={X(n.x) + x * distance} y={Y(n.y) - y * distance}
        dx={38 * x * sign} dy={-38 * y * sign} color="var(--ce-ink)"/>;
    })}
    {nodes.map(({ x, y, name }, i) => {
      const support = i === 0 || i === roller;
      const reaction = i === 0 ? left : right;
      const isKept = !section || section.kept[i];
      const load = loads[i] ?? 0;
      return <g key={name} transform={`translate(${X(x)} ${Y(y)})`} opacity={isKept || active === i ? 1 : .45}>
        {support && <g stroke="var(--ce-quiet)" strokeWidth="2.3" fill="var(--ce-paper)" strokeLinejoin="round">
          <path d="M0 4 L-13 20 H13 Z"/>
          {i === roller && [-8, 0, 8].map(dx => <circle key={dx} cx={dx} cy="24" r="3"/>)}
          <path d={`M-18 ${i ? 29 : 23}h36`} strokeLinecap="round"/>
        </g>}
        {active === i && <circle r="16" stroke="var(--ts-load)" strokeWidth="3" fill="var(--ts-halo)"/>}
        <circle r="7.5" stroke="var(--ce-ink)" strokeWidth="2.5" fill="var(--ce-paper)"/>
        <circle r="2.7" fill="var(--ce-ink)"/>
        <text x={support ? (i ? 25 : -25) : y ? 0 : -20} y={y ? -17 : support ? -5 : 23}>{name}</text>
        {isKept && support && <>
          {reaction > 1e-8 && <Arrow x={0} y={61} dx={0} dy={-29} color="var(--ce-ok)"/>}
          <text y="80" fill="var(--ce-ok)">{number(reaction, 1)}</text>
        </>}
        {isKept && load > 1e-8 && <g transform={support ? `translate(${i ? 33 : -33},0)` : undefined}>
          <Arrow x={0} y={12} dx={0} dy={32 + Math.min(load * .15, 15)} color="var(--ts-load)"/>
          <text y="79" fill="var(--ts-load)">{number(load, 1)}</text>
        </g>}
      </g>;
    })}
    {values && bars.filter(b => visible.includes(b.index)).map(b => {
      const a = nodes[b.u], c = nodes[b.v];
      const text = signed(Number(b.force.toFixed(1)));
      const width = text.length * 9 + 12;
      return <g key={b.index} transform={`translate(${X((a.x + c.x) / 2)} ${Y((a.y + c.y) / 2)})`} pointerEvents="none">
        <rect x={-width / 2} y="-11" width={width} height="22" rx="6" fill="var(--ce-paper)" stroke={paint(b.force)}/>
        <text y="5" fill={paint(b.force)} className="ts-value">{text}</text>
      </g>;
    })}
    {truck != null && <Truck x={X(truck * model.span)} y={base - 6}/>}
    <g className="ts-dimension">
      <path d="M54 274H486 M54 269v10 M486 269v10" stroke="currentColor"/>
      <text x="270" y="279">{roller} × {model.span / roller} m</text>
    </g>
  </svg>;
}

export function Polygon({ diagram, visible, pick, selected, colors, t, analysis, step }: DrawingProps & {
  diagram: Reciprocal; step: number;
}) {
  const { points, lines } = diagram;
  const entries = Object.entries(points);
  const xs = entries.map(([, p]) => p.x), ys = entries.map(([, p]) => p.y);
  const left = Math.min(...xs), right = Math.max(...xs), top = Math.max(...ys), bottom = Math.min(...ys);
  const scale = Math.min(214 / Math.max(1, right - left), 186 / Math.max(1, top - bottom));
  const X = (p: Point) => 150 + (p.x - (right + left) / 2) * scale;
  const Y = (p: Point) => 114 - (p.y - (bottom + top) / 2) * scale;
  const current = analysis.steps[step - 1];
  const shown = lines.filter(l => visible.includes(l.bar.index)).sort((a, b) => Number(a.bar === selected) - Number(b.bar === selected));
  const labels: { x: number; y: number; names: string[] }[] = [];
  for (const [r, p] of entries) {
    if (/\d/.test(r) && !shown.some(l => l.bar.left === r || l.bar.right === r)) continue;
    const x = X(p), y = Y(p);
    const near = labels.find(l => Math.hypot(l.x - x, l.y - y) < 1e-6);
    if (near) near.names.push(r);
    else labels.push({ x, y, names: [r] });
  }
  // Keep distinct points distinct even when small loads bring labels close.
  const placed: Point[] = [];
  const annotated = labels.map(l => {
    const width = l.names.join('·').length * 7;
    const dx = l.x > 150 ? 9 : -9;
    const x = Math.max(3, Math.min(297 - width, l.x + dx - (dx < 0 ? width : 0)));
    let y = l.y;
    for (let i = 1; i < 22 && placed.some(v => Math.abs(v.x - x) < width + 6 && Math.abs(v.y - y) < 14); i++) {
      const trial = l.y + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 15;
      if (trial > 10 && trial < 222) y = trial;
    }
    placed.push({ x, y });
    return { ...l, tx: x, ty: y };
  });
  const unit = 10 ** Math.floor(Math.log10(100 / scale));
  return <svg viewBox="0 0 300 255" direction="ltr" role="img" aria-label={t('نمودار نیروهای کرمونا', 'Cremona force diagram')}>
    <line x1={X(points.A)} y1={Y(points.B)} x2={X(points.A)} y2={Y({ x: 0, y: -analysis.external[0] })}
      stroke="var(--ts-load)" strokeWidth="4" />
    {current?.solved.map(i => {
      const { bar, start } = lines[i];
      const dir = direction(analysis.model, bar);
      return <line key={i} x1={X(start) - 320 * dir.x} y1={Y(start) + 320 * dir.y}
        x2={X(start) + 320 * dir.x} y2={Y(start) - 320 * dir.y}
        stroke="var(--ce-quiet)" opacity=".55" strokeDasharray="4 4"/>;
    })}
    {shown.map(({ start, end, bar, force }) => {
      const path = `M${X(start)} ${Y(start)} L${X(end)} ${Y(end)}`;
      const active = selected === bar || (!selected && current?.solved.includes(bar.index));
      return <g className="ts-member" key={bar.name} onClick={() => pick(bar)}>
        <title>{bar.name} · {signed(force)} kN</title>
        <path d={path} stroke={active ? 'var(--ts-halo)' : 'transparent'} strokeWidth="13"/>
        <path d={path} className={current?.solved.includes(bar.index) ? 'ts-draw' : undefined} pathLength={1} stroke={colors ? paint(force) : 'var(--ce-ink)'} strokeWidth={active ? 5 : 2.5}/>
      </g>;
    })}
    {analysis.bars.every(b => b.force === 0)
      ? <text x="150" y="120">{t('همهٔ نیروهای داخلی صفرند', 'All member forces are zero')}</text>
      : <>
        {annotated.map(({ x, y, names, tx, ty }) => <g key={names[0]} pointerEvents="none">
          <circle cx={x} cy={y} r="4" fill="var(--ce-paper)" stroke="var(--ce-ink)" strokeWidth="2" />
          {y !== ty && <line x1={x} y1={y} x2={tx + 3} y2={ty} stroke="var(--ce-quiet)"/>}
          <text x={tx} y={ty + 4} textAnchor="start">{names.join('·')}</text>
        </g>)}
        <path d={`M26 235h${unit * scale} M26 230v10 M${26 + unit * scale} 230v10`} stroke="var(--ce-quiet)" strokeWidth="1.5"/>
        <text x={40 + unit * scale} y="240" textAnchor="start">{unit} kN</text>
      </>}
  </svg>;
}
