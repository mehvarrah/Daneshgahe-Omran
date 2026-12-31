import { pointMoment } from '../../../lib/mechanics/moment_lesson';
import { fmt, results, type Scene, type Translate } from './examples';

const blue = 'var(--ce-blue)', gold = 'var(--tr-gold)', green = 'var(--ce-ok)', red = 'var(--tr-red)';
const ink = 'var(--ce-ink)', faint = 'var(--ce-quiet)';

function Pivot({ x, y }: { x: number; y: number }) {
  return <>
    <circle cx={x} cy={y} r="7" stroke={ink} strokeWidth="2.5" fill="var(--ce-paper)"/>
    <circle cx={x} cy={y} r="2" fill={ink}/>
    <text x={x - 11} y={y + 22}>O</text>
  </>;
}

function Arrow({ x, y, dx, dy, paint = blue }: { x: number; y: number; dx: number; dy: number; paint?: string }) {
  const size = Math.hypot(dx, dy);
  if (!size) return null;
  const h = Math.min(12, size / 2);
  return <g fill={paint} transform={`translate(${x} ${y}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI})`}>
    <rect width={size - h * .7} height="4" y="-2" rx="1"/>
    <path d={`M${size} 0l-${h} -6v12Z`}/>
  </g>;
}

// In screen coordinates positive angles run clockwise. Reflect for +CCW.
function Turn({ x, y, moment }: { x: number; y: number; moment: number }) {
  if (!moment) return null;
  const paint = moment > 0 ? green : red;
  return <g transform={`translate(${x} ${y}) scale(1 ${moment > 0 ? -1 : 1})`}>
    <path d="M-8 29A30 30 0 0 1 0 -30" fill="none" stroke={paint} strokeWidth="3.5"/>
    <path d="M9 -30L-3 -36V-24Z" fill={paint}/>
  </g>;
}

function Plane({ s }: { s: Extract<Scene, { mode: 'plane' }> }) {
  const { x, y, fx, fy, view } = s;
  const m = pointMoment(x, y, fx, fy);
  const h = view === 'arm' ? m.foot : null;
  const xmin = Math.min(0, x, h?.x ?? 0), xmax = Math.max(0, x, h?.x ?? 0);
  const ymin = Math.min(0, y, h?.y ?? 0), ymax = Math.max(0, y, h?.y ?? 0);
  const k = Math.min(70, 193 / (xmax - xmin), 84 / (ymax - ymin));
  const ox = 180 - (xmax + xmin) * k / 2, oy = 118 + (ymax + ymin) * k / 2;
  const ax = ox + k * x, ay = oy - k * y, hx = ox + k * (h?.x ?? 0), hy = oy - k * (h?.y ?? 0);
  const u = fx / (m.force || 1), v = -fy / (m.force || 1);
  const len = Math.min(56, 22 + m.force * 1.6);
  const parts = view === 'components';
  const diagonal = !!(fx && fy);
  const closeFoot = h && Math.hypot(ax - hx, ay - hy) < 31;
  const verticalArm = Math.abs(hx - ox) < 35;
  return <>
    <path d={`M16 ${oy}H342 M${ox} 223V14`} stroke={faint} strokeWidth="1.25" opacity=".45"/>
    <text x="349" y={oy + 5}>x</text><text x={ox - 13} y="19">y</text>
    <path d={`M${ox} ${oy}L${ax} ${ay}`} stroke={ink} strokeWidth="10" opacity=".72" strokeLinecap="round"/>
    {h && <>
      <path d={`M${ax - 400*u} ${ay - 400*v}l${800*u} ${800*v}`} stroke={blue} strokeWidth="1.8" strokeDasharray="6 5" opacity=".72"/>
      {m.distance! * k > 15 && <>
        <path d={`M${ox} ${oy}L${hx} ${hy}`} stroke={gold} strokeWidth="3"/>
        <path transform={`translate(${hx} ${hy}) rotate(${Math.atan2(v,u)*180/Math.PI}) scale(1 ${m.moment > 0 ? -1 : 1})`}
          d="M0 10H10V0" fill="none" stroke={gold} strokeWidth="2"/>
        <text fill={gold} x={(ox + hx)/2 + (verticalArm ? 17 : 0)} y={(oy + hy)/2 + (verticalArm ? 4 : 23)}>d</text>
        {(!closeFoot || diagonal) && <text x={hx + (closeFoot ? -19 : 15)} y={hy - 12} fill={gold}>H</text>}
      </>}
    </>}
    {parts && diagonal ? <>
      <path d={`M${ax + u*len} ${ay}v${v*len}h${-u*len}`} className="tr-guide"/>
      <Arrow x={ax} y={ay} dx={u * len} dy={0} paint={gold}/>
      <Arrow x={ax} y={ay} dx={0} dy={v * len} paint={red}/>
      <text x={ax + u * len} y={ay - 10} fill={gold}>Fₓ</text>
      <text x={ax + 16} y={ay + v * len + 5} fill={red}>Fᵧ</text>
    </> : m.force > 0 && <>
      <Arrow x={ax} y={ay} dx={u * len} dy={v * len}/>
      <text x={ax + u * len + (v > 0 ? 12 : -12)} y={ay + v * len + (v > 0 ? 8 : -6)} fill={blue}>F</text>
    </>}
    <Turn x={ox} y={oy} moment={m.moment}/>
    <Pivot x={ox} y={oy}/>
    {Math.hypot(x, y) * k > 22 && <>
      <circle cx={ax} cy={ay} r="4" fill={ink}/>
      <text x={ax + (closeFoot && diagonal ? 20 : u < 0 ? 13 : -13)} y={ay + (v < 0 ? 21 : -10)}>A</text>
    </>}
    {closeFoot && m.distance! * k > 15 &&
      <circle cx={hx} cy={hy} r="5" stroke={gold} strokeWidth="1.8" fill="none"/>}
  </>;
}

function Diagram({ s }: { s: Scene }) {
  if (s.mode === 'plane') return <Plane s={s}/>;
  if (s.mode === 'couple') {
    const d = s.gap * 62, top = 117 - d/2, bottom = 117 + d/2;
    const dx = Math.sign(s.topFx) * (45 + 2 * Math.abs(s.topFx));
    const oy = s.middle ? 117 : bottom;
    return <>
      <rect x="83" y={top - 12} width="186" height={d + 24} rx="8" fill={blue} fillOpacity=".08" stroke={blue}/>
      {[top, bottom].map((y, i) => <g key={i}>
        <path className="tr-guide" d={`M60 ${y}H298`}/>
        <Arrow x={182} y={y} dx={i ? -dx : dx} dy={0} paint={i ? gold : blue}/>
        <text x="314" y={y + (i ? 12 : -4)} fill={i ? gold : blue}>{i ? 'F₂' : 'F₁'}</text>
      </g>)}
      <path d={`M50 ${top}v${d}m-5 0h10 M45 ${top}h10`} stroke={faint} strokeWidth="2"/>
      <text x="31" y="122">d</text>
      <Turn x={123} y={oy} moment={-s.topFx * s.gap}/>
      <Pivot x={123} y={oy}/>
      <text x="180" y="221">d = {fmt(s.gap)} m</text>
    </>;
  }
  if (s.mode === 'shift') {
    const loadX = 180 + s.offset * 40, x = s.moved ? 180 : loadX;
    return <>
      <rect x="32" y="145" width="296" height="32" rx="5" fill={blue} fillOpacity=".14" stroke={blue} strokeWidth="2"/>
      {Array.from({ length: 19 }, (_, i) => <path key={i} d={`M${46+15*i} 179l-12 11`} stroke={faint} opacity=".6"/>)}
      <path d={`M${loadX} 64V195M180 64V195`} className="tr-guide"/>
      <Arrow x={x} y={139 - s.load * 2 - 35} dx={0} dy={35 + s.load * 2}/>
      <text x={x} y={91 - s.load * 2} fill={blue}>{s.load} kN</text>
      <Pivot x={180} y={145}/>
      {s.moved && <Turn x={180} y={145} moment={-s.offset * s.load}/>}
      <text x="180" y="219">e = {fmt(s.offset)} m</text>
    </>;
  }
  const ox = 168, oy = 93;
  const dx = 29*s.x - 19*s.y, dy = 8*s.x + 12*s.y;
  const dir = s.reverse ? -1 : 1;
  return <>
    <path d="M168 93l160 44M168 93L35 177M168 93V14" fill="none" stroke={faint} strokeWidth="1.6"/>
    <text x="338" y="143">x</text><text x="24" y="186">y</text><text x="183" y="19">z</text>
    <path className="tr-guide" d={`M${ox+29*s.x} ${oy+8*s.x}l${-19*s.y} ${12*s.y}l${-29*s.x} ${-8*s.x}`}/>
    {s.axis && <>
      <path className="tr-guide" d="M156 14L186 211"/>
      <Arrow x={ox} y={oy} dx={10*dir} dy={65.45*dir} paint={green}/>
      <text x={ox - 20 + 10*dir} y={oy + 66*dir} fill={green}>u</text>
    </>}
    <path d={`M168 93l${dx} ${dy}`} stroke={gold} strokeLinecap="round" strokeWidth="6"/>
    <Arrow x={ox + dx} y={oy + dy} dx={0} dy={-Math.sign(s.fz)*(25 + Math.abs(s.fz)*2)}/>
    <text x={ox + dx + 13} y={oy + dy + 6}>A</text>
    {s.fz !== 0 && <text x={ox + dx + 14} y={oy + dy - Math.sign(s.fz)*33} fill={blue}>F</text>}
    <Pivot x={ox} y={oy}/>
  </>;
}

export function MomentDiagram({ scene, t }: { scene: Scene; t: Translate }) {
  const r = results(scene);
  const label = r.label + ' = ' + fmt(r.value) + ' kN·m';
  const sense = r.value > 0 ? t('پادساعتگرد', 'CCW') : r.value < 0 ? t('ساعتگرد', 'CW') : t('صفر', 'Zero');
  const extra = scene.mode === 'space' ? r.details[1] : sense;
  return <>
    <svg viewBox="0 0 360 236" role="img" direction="ltr" aria-label={label + ' · ' + extra}>
      <Diagram s={scene}/>
    </svg>
    <figcaption aria-live="polite">
      <bdi dir="ltr">{label}</bdi> · <bdi>{extra}</bdi>
      {scene.mode === 'plane' && scene.view === 'arm' && <>
        <br/>{r.arm == null ? t('خط اثر تعریف نمی‌شود', 'No force line') : <bdi dir="ltr">d = {fmt(r.arm)} m</bdi>}
      </>}
    </figcaption>
  </>;
}
