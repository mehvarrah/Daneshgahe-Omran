import type { BenchResult, BenchValues } from '../../lib/calculators/engineering_bench';
import { computeHarmonicMetrics } from '../../lib/chopra/chopra_ch03_textbook_physics';
import { normalPdf } from '../../lib/math/math_stats_engine';

const cyan = '#52edeb';
const amber = '#ffbd66';
const ink = '#e1efff';
const dim = '#9bb8d6';
const red = '#ff8b86';
const bg = '#0c2343';

function verticalLoads({ x, y, width, count, height }: {
  x: number; y: number; width: number; count: number; height: number;
}) {
  return <g stroke={amber} strokeWidth="1.6" fill={amber}>
    <path d={`M${x} ${y}h${width}`}/>
    {Array.from({ length: count }, (_, i) =>
      <g key={i} transform={`translate(${x + i * width / (count - 1)} ${y + height})`}>
        <path d={`M0 ${-height}V-5`}/><path d="M-3.5 -7L0 0L3.5 -7Z" stroke="none"/>
      </g>)}
  </g>;
}

function Dimension({ x, y, length, label }: { x: number; y: number; length: number; label: string }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d={`M0 -4v8M0 0h${length}m0 -4v8`} stroke={dim}/>
    <text x={length / 2} y="14">{label}</text>
  </g>;
}

type DiagramProps = {
  result: BenchResult;
  values: BenchValues;
  view: number;
};

function Frame({ result, view, values }: DiagramProps) {
  if (result.id !== 'structures') return null;
  const [w, force] = values;
  const { solution } = result;
  const peak = result.metrics[view].value;
  // Keep the same ordinate scale across load cases, even when comparing with an unloaded frame.
  const scale = 30 / 120;
  const peakStation = view === 0 ? null : solution.memberResults.flatMap(m => m.stations)
    .find(s => Math.abs(view === 1 ? s.M_kNm : s.V_kN) === peak);
  const signedPeak = peakStation ? (view === 1 ? peakStation.M_kNm : peakStation.V_kN) : 0;
  // Positive M is drawn towards the tension side, normal to each undeformed member.
  return <>
    <path d="M50 144V53H310V144M180 144V53" fill="none" stroke={ink}
      strokeWidth={view === 0 ? 2 : 3} strokeDasharray={view === 0 ? '4 4' : undefined}/>
    {solution.memberResults.map(member => {
      const col = member.angleDeg === 90;
      const points = member.stations.map(s => {
        const offset = (view === 1 ? s.M_kNm : s.V_kN) * scale;
        const dx = view === 0 ? s.dx_m * 26 * 110 : col ? offset : 0;
        const dy = view === 0 ? -s.dy_m * 26 * 110 : col ? 0 : offset;
        return [50 + 26 * s.x + dx, 144 - 26 * s.y + dy].join(',');
      });
      const first = member.stations[0];
      const last = member.stations[member.stations.length - 1];
      return <g key={member.memberId}>
        <polygon points={`${50 + 26 * first.x},${144 - 26 * first.y} ${points.join(' ')} ${50 + 26 * last.x},${144 - 26 * last.y}`}
          fill={cyan} fillOpacity=".2"/>
        {view !== 0 && <path d={`M${50 + 26 * first.x} ${144 - 26 * first.y}L${points[0]} M${50 + 26 * last.x} ${144 - 26 * last.y}L${points.at(-1)}`}
          stroke={cyan} strokeWidth="1.5"/>}
        {peakStation && peak > 0 && member.stations.includes(peakStation) &&
          <circle r="4" fill={amber} transform={`translate(${points[member.stations.indexOf(peakStation)]})`}/>}
        <polyline points={points.join(' ')} fill="none" stroke={cyan} strokeWidth={view === 0 ? 3.2 : 2}/>
        {view === 0 && col && <circle cx={50 + 26 * last.x + last.dx_m * 26 * 110} cy={144 - 26 * last.y - last.dy_m * 26 * 110}
          r="3.6" fill={bg} stroke={cyan} strokeWidth="2"/>}
      </g>;
    })}
    {[50, 180, 310].map(x => <g key={x} transform={`translate(${x} 144)`} stroke={ink}>
      <path d="M-12 0H12" strokeWidth="3"/>
      <path d="M-8 1l-4 7M-2 1l-4 7M4 1l-4 7M10 1l-4 7" strokeWidth="1.3"/>
    </g>)}
    {view === 0 && <>
    {w > 0 && verticalLoads({ x: 50, width: 260, count: 11, height: 12 + w * .35, y: 35 - w * .35 })}
    <text x="180" y="14" fill={amber}>{w} kN/m</text>
    {force > 0 && <>
      <text x="25" y="32" fontSize="12" textLength="40" lengthAdjust="spacingAndGlyphs" fill={amber}>{force} kN</text>
      <path d={`M${29 - force * .46} 53H40`} stroke={amber} strokeWidth="2.5"/>
      <path d="M38 48L48 53L38 58Z" fill={amber}/>
    </>}
    </>}
    {view !== 0 && <>
      <text x="180" y="15" fill={amber}>{view === 1 ? 'M' : 'V'} = {signedPeak.toFixed(1)} {result.metrics[view].unit}</text>
      {['A','B','C','D','E','F'].map((node, i) =>
        <text key={node} x={34 + i % 3 * 130} y={i < 3 ? 139 : 39}>{node}</text>)}
    </>}
    <path d="M338 53h8m-4 0v91m-4 0h8" stroke={dim}/>
    <text transform="translate(355 99) rotate(-90)">3.5 m</text>
    <Dimension x={50} y={162} length={130} label="5 m"/>
    <Dimension x={180} y={162} length={130} label="5 m"/>
  </>;
}

function Plot({ result, values, view }: DiagramProps) {
  const [a, b] = values;
  switch (result.id) {
    case 'structures':
      return <Frame result={result} values={values} view={view}/>;
    case 'special': {
      const { bridge } = result;
      const x = 30 + bridge.positionRatio * 300;
      const y = 104 + bridge.maxMoment_kNm * .059;
      return <>
        <g transform={`translate(${x} 0)`}>
          <text y="16" fill={amber} fontSize={String(b).length > 4 ? 11 : 13}>{b} kN</text>
          <path d="M0 22V47" stroke={amber} strokeWidth="2.5"/>
          <path d="M-5 41L0 51L5 41Z" fill={amber}/>
          <rect y="53" x="-14" width="28" height="8" rx="3" fill={amber}/>
          {[-9,9].map(v => <circle key={v} cx={v} cy="64" r="4" fill={bg} stroke={amber} strokeWidth="2"/>)}
        </g>
        <path d="M30 70H330" stroke={ink} strokeWidth="5"/>
        <path d="M30 72l-8 13h16ZM330 72l-8 13h16Z" fill={dim}/>
        <path d="M20 88h20M320 92h20" stroke={ink} strokeWidth="1.8"/>
        {[326,334].map(v => <circle key={v} cx={v} cy="88" r="2" fill={ink}/>)}
        <text x="11" y="85">A</text><text x="349" y="85">B</text>
        <path d="M30 104H330" stroke={dim} strokeDasharray="4 3"/>
        <path d={`M30 104L${x} ${y}L330 104`} fill={cyan} fillOpacity=".25" stroke={cyan} strokeWidth="2"/>
        <path d={`M${x} 73V${y}`} stroke={amber} strokeDasharray="3 4"/>
        <circle cx={x} cy={y} r="4" fill={cyan}/>
        <text x="180" y="92" fill={cyan}>M (kN·m)</text>
        <Dimension x={30} y={164} length={300} label="20 m"/>
      </>;
    }
    case 'soil': {
      const level = 43 + 19 * a;
      const [effective, total] = result.metrics;
      const x = (stress: number) => 179 + stress * .73;
      return <>
        {b > 0 && verticalLoads({ x: 14, width: 106, count: 6, height: 18, y: 21 })}
        <text x="67" y="15" fill={amber}>{b} kPa</text>
        <rect x="14" y="43" width="106" height="114" fill="#795641"/>
        <rect x="14" y={level} width="106" height={157 - level} fill="#136592"/>
        <rect x="14" y="43" width="106" height="114" fill="url(#bench-grains)"/>
        <path d="M10 43H124M10 157H124" stroke={ink} strokeWidth="2"/>
        <path d={`M14 ${level}H166`} stroke={cyan} strokeWidth="2"/>
        <path d={`M35 ${level}l-6 -9h12Z`} fill={cyan}/>
        <text x="144" y={level - 5} fill={cyan} fontSize={String(a).length > 3 ? 11 : 13}>{a} m</text>
        <text x="67" y="176">6 m</text>
        <path d="M179 35V157H345" stroke={dim} fill="none"/>
        <text x="259" y="19">σ (kPa)</text>
        <path d={`M${x(b)} 43L${x(b + 18 * a)} ${level}L${x(total.value)} 157`} stroke={amber} strokeWidth="3" fill="none"/>
        <path d={`M${x(b)} 43L${x(b + 18 * a)} ${level}L${x(effective.value)} 157`} stroke={cyan} strokeDasharray="5 3" strokeWidth="2.6" fill="none"/>
        <circle cx={x(effective.value)} cy="157" r="4" fill={cyan}/>
        <text x="207" y="176" fill={cyan}>σ′ᵥ</text>
        <text x="314" y="176" fill={amber}>σᵥ</text>
      </>;
    }
    case 'infra': {
      const depth = a * 27;
      const left = 132.75 - depth * 1.5;
      const surface = 140 - depth;
      return <>
        <path d="M7 59H11.25L132.75 140H227.25L348.75 59H353V151H7Z" fill="url(#bench-grains)"/>
        <path d="M7 59H11.25L132.75 140H227.25L348.75 59H353" stroke={ink} strokeWidth="3" fill="none"/>
        <path d={`M${left} ${surface}L132.75 140H227.25L${360 - left} ${surface}Z`} fill="#2096dd" fillOpacity=".56"/>
        <path d={`M${left} ${surface}H${360 - left}`} stroke={cyan} strokeWidth="2.5"/>
        <path d={`M180 ${surface}V140`} stroke={ink} strokeDasharray="3 3"/>
        <path d={`M180 ${surface}l-6 -10h12Z`} fill={cyan}/>
        <text x="180" y={surface - 16} fill={cyan}>y = {a} m</text>
        <text x="180" y="24">A = {result.area.toFixed(2)} m²</text>
        <text x="60" y="71" transform="rotate(33.7 60 71)">1.5 : 1</text>
        <Dimension x={132.75} y={160} length={94.5} label="3.5 m"/>
      </>;
    }
    case 'seismic': {
      // The same vertical scale shows how damping reduces the peak.
      const top = 25;
      const y = (gain: number) => 147 - gain * 116 / top;
      const x = 40 + a * 148;
      const points = Array.from({ length: 201 }, (_, i) =>
        `${40 + i * 1.48},${y(computeHarmonicMetrics(i / 100, result.response.zeta).Rd)}`).join(' ');
      return <>
        <path d="M40 23V147H337" stroke={dim} fill="none"/>
        <path d="M40 89H336M188 29V147" stroke={dim} strokeOpacity=".6" strokeDasharray="4 4"/>
        <text x="21" y="19" fill={cyan}>R<tspan dy="3" fontSize="10">d</tspan></text>
        <text x="22" y="38">{top}</text><text x="20" y="94">{top / 2}</text>
        <polyline points={`40,147 ${points} 336,147`} fill={cyan} fillOpacity=".14"/>
        <polyline points={points} fill="none" stroke={cyan} strokeWidth="2.5"/>
        <path d={`M${x} 27V147`} stroke={amber} strokeWidth="1.5"/>
        <circle cx={x} cy={y(result.response.Rd)} r="5" stroke={bg} strokeWidth="2" fill={amber}/>
        <text x={Math.min(x, 324)} y="18" fill={amber}>{a} Hz</text>
        {[0, 0.5, 1, 1.5, 2].map(n => <text key={n} x={40 + n * 148} y="168">{n}</text>)}
        <text x="293" y="58">f (Hz)</text>
      </>;
    }
    case 'math': {
      const { mean, sigma } = result;
      const x = (margin: number) => 150 + margin * .62;
      const curve = (end: number) => Array.from({ length: 161 }, (_, i) => {
        const margin = -210 + (end + 210) * i / 160;
        return `${x(margin)},${143 - 8000 * normalPdf(margin, mean, sigma)}`;
      }).join(' ');
      return <>
        <polyline points={`${x(-210)},143 ${curve(310)} ${x(310)},143`} fill={cyan} fillOpacity=".14"/>
        <polygon points={`${x(-210)},143 ${curve(0)} 150,143`} fill={red} fillOpacity=".72"/>
        <polyline points={curve(310)} fill="none" stroke={cyan} strokeWidth="2.6"/>
        <path d="M20 143H342" stroke={dim}/>
        <path d="M150 14V143" stroke={red} strokeWidth="2"/>
        <text x="76" y="22" fill={red}>R &lt; S</text>
        <text x="262" y="22" fill={cyan}>R − S (kN)</text>
        {[-200,-100,0,100,200,300].map(n => <text key={n} x={x(n)} y="165">{n}</text>)}
      </>;
    }
  }
}

export function BenchDiagram(props: DiagramProps & { label: string }) {
  return <svg className="bench-diagram" viewBox="0 0 360 184" direction="ltr" role="img" aria-label={props.label}
    fill={ink} textAnchor="middle" strokeLinejoin="round">
    <defs>
      <pattern id="bench-grains" width="26" height="16" patternUnits="userSpaceOnUse">
        <path d="M2 5l4 -2m7 9h5m5 -8h2M6 14h1" stroke="#ffd99e" strokeOpacity=".55" strokeWidth="1.8"/>
      </pattern>
    </defs>
    <Plot {...props}/>
  </svg>;
}
