import { useId } from 'react';
import type { workshopModel } from '../../lib/journey/workshop';

type Model = ReturnType<typeof workshopModel>;
const ice = '#a4eaff';
const gold = '#ffcb53';
const mint = '#50f1cd';
const fmt = (n: number) => Number(n.toFixed(2));

function Beam({ model }: { model: Extract<Model, { subject: 'solids' }> }) {
  const uid = useId();
  const x = 56 + 388 * model.loadPosM / model.spanM;
  return <>
    <defs>
      <linearGradient id={uid + 'steel'} x2="0" y2="1">
        <stop stopColor="#629bc8"/><stop offset=".45" stopColor="#e0f6ff"/><stop offset="1" stopColor="#7cb4de"/>
      </linearGradient>
      <linearGradient id={uid + 'web'} x2="0" y2="1">
        <stop stopColor="#234777"/><stop offset=".65" stopColor="#4a8cc2"/><stop offset="1" stopColor="#315d93"/>
      </linearGradient>
    </defs>
    {/* Simply supported span, pin at A and roller at B. */}
    <path d="M37 67l12-7h427l-12 7z" fill="#dcf6ff"/>
    <path d="M464 67l12-7v30l-12 7z" fill="#5688b0"/>
    <path d="M37 67h427v5H37zm0 25h427v5H37z" fill={`url(#${uid}steel)`}/>
    <path d="M42 72h419v20H42z" fill={`url(#${uid}web)`}/>
    <path d="M43 91h417M37 67h427" stroke={ice}/>
    {[56, 444].map((cx, i) => <g key={cx} transform={`translate(${cx} 0)`}>
      <path d="M-12 73h24v18h-24z" fill="#234778" stroke="#76ace2"/>
      {[-7, 7].flatMap(a => [78, 86].map(b => <circle key={a + ':' + b} cx={a} cy={b} r="2" fill={ice}/>))}
      <path d={i ? 'M0 97l18 19h-36z' : 'M0 97l20 26h-40z'} fill={`url(#${uid}steel)`} stroke={ice}/>
      <circle cy="103" r="4" fill="#173a5d" stroke="#fff"/>
      {i === 1 && [-12, 0, 12].map(a => <circle key={a} cx={a} cy="120" r="4" fill="#b9ddfa" stroke="#40698b"/>)}
      <path d="M-24 124h48v5h-48z" fill="#85accf"/>
      <path d="M-22 136l6-6m4 6 6-6m4 6 6-6m4 6 6-6m4 6 6-6" stroke={ice} strokeWidth="2"/>
      <text x={i ? 35 : -35} y="122">{i ? 'B' : 'A'}</text>
      <g transform={`translate(0 136) scale(1 ${(i ? model.rByKN : model.rAyKN) / model.loadKN})`} fill={mint}>
        <path d="M0 0l-10 18h7v36h6V18h7z"/>
      </g>
    </g>)}
    <path d="M56 127l20 16h136m76 0h136l20-16" fill="none" stroke={ice} strokeWidth="1.5"/>
    <text x="250" y="151" fill={ice}>{model.spanM} m</text>
    <g transform={`translate(${x} 0)`}>
      <rect x="-45" y="1" width="90" height="31" rx="9" fill={gold}/>
      <text y="24" fill="#132f4d">{model.loadKN} kN</text>
      <path d="M-3 32v15h-9L0 65l12-18H3V32z" fill={gold}/>
    </g>
  </>;
}

function Drawing({ m }: { m: Model }) {
  switch (m.subject) {
    case 'solids': return <Beam model={m}/>;
    case 'math': {
      const px = (x: number) => 250 + 92 * x;
      const py = (y: number) => 148 - 35 * y;
      const points = Array.from({ length: 101 }, (_, i) => (i - 50) / 22);
      return <>
        <path d="M20 148H480M250 6V166m-92-23v10m184-10v10" stroke={ice} strokeWidth="2"/>
        <text x="474" y="138">x</text><text x="233" y="21">y</text>
        <polyline points={points.map(x => `${px(x)},${py(m.f(x))}`).join(' ')} stroke={mint} fill="none" strokeWidth="4"/>
        <path d={`M${px(m.x)} 148V${py(m.y0)}`} stroke={gold} strokeDasharray="5 5" strokeWidth="2"/>
        <line x1={px(m.x - 1.4)} y1={py(m.y0 - 1.4 * m.tangentSlope)} x2={px(m.x + 1.4)} y2={py(m.y0 + 1.4 * m.tangentSlope)} stroke={gold} strokeWidth="4"/>
        <circle cx={px(m.x)} cy={py(m.y0)} r="7" stroke="#fff" strokeWidth="2" fill={gold}/>
      </>;
    }
    case 'geotech': {
      const water = 14 + m.depth * 28;
      return <>
        <rect x="76" y="14" width="348" height="140" fill="#c08248"/>
        {Array.from({ length: 126 }, (_, i) => <circle key={i} cx={81 + (i * 47) % 336} cy={18 + (i * 13) % 132} r={2 + i % 4} fill="#fedca9" opacity=".55"/>)}
        <rect x="76" y={water} width="348" height={154 - water} fill="#0479cb" opacity=".81"/>
        <path d={`M61 ${water}H439`} stroke={mint} strokeWidth="4"/>
        <path d="M76 14H424M76 154H424M65 14H53v140h12" stroke={ice} strokeWidth="2" fill="none"/>
        <text x="28" y="90">5 m</text>
        <rect x="144" y="55" width="212" height="56" rx="9" fill="#062342d9"/>
        <text x="250" y="78">γ = 18 kN/m³</text><text x="250" y="102">γsat = 20 kN/m³</text>
        <path d={`M440 ${water - 11}h22l-11 11z`} fill={mint}/>
        <circle cx="250" cy="154" r="7" fill={gold} stroke="white" strokeWidth="2"/>
      </>;
    }
    case 'fluids': {
      const radius = m.diameter * .28;
      return <>
        <path d={`M22 30H152L345 ${86 - radius}H478V${86 + radius}H345L152 142H22Z`} fill="#1585db77"/>
        <path d={`M22 30H152L345 ${86 - radius}H478M478 ${86 + radius}H345L152 142H22`} fill="none" stroke={ice} strokeWidth="7" strokeLinejoin="round"/>
        {[-.7, -.35, 0, .35, .7].map(a => <path key={a} d={`M20 ${86 + 56 * a}H152L345 ${86 + radius * a}H478`} fill="none" stroke={mint} strokeWidth="2" opacity=".8"/>)}
        <path d="M64 82h35V75l16 11-16 11v-7H64zM370 82h62v-7l16 11-16 11v-7h-62z" fill={gold}/>
        <text x="90" y="21">200 mm</text><text x="408" y={72 - radius}>{m.diameter} mm</text>
      </>;
    }
    case 'design': {
      const r = m.radius * .4;
      const endX = 250 + r * Math.sin(Math.PI / 6);
      const centerY = 24 + r;
      const endY = centerY - r * Math.cos(Math.PI / 6);
      const startX = 250 - r * Math.sin(Math.PI / 6);
      const arc = `M${startX} ${endY}A${r} ${r} 0 0 1 ${endX} ${endY}`;
      const edgeY = endY + (startX - 30) / Math.sqrt(3);
      const road = `M30 ${edgeY}L${startX} ${endY}A${r} ${r} 0 0 1 ${endX} ${endY}L470 ${edgeY}`;
      return <>
        <path d={`M${startX} ${endY}L250 ${centerY}L${endX} ${endY}`} stroke={ice} fill="none" strokeDasharray="5 4" strokeWidth="2"/>
        <path d={road} stroke={ice} strokeWidth="28" fill="none"/>
        <path d={road} stroke="#143353" strokeWidth="23" fill="none"/>
        <path d={road} stroke="white" strokeWidth="2" strokeDasharray="12 7" fill="none"/>
        <path d={arc} stroke={gold} strokeWidth="5" fill="none"/>
        <circle cx="250" cy={centerY} r="4" fill={ice}/>
        <text x="250" y={centerY + 22}>Δ = 60°</text>
      </>;
    }
  }
}

function readings(m: Model) {
  switch (m.subject) {
    case 'solids': return [['RA', m.rAyKN, 'kN'], ['Mmax', m.mMaxKNm, 'kN·m'], ['RB', m.rByKN, 'kN']] as const;
    case 'math': return [['x', m.x, ''], ['f′(x)', m.tangentSlope, ''], ['f(x)', m.y0, '']] as const;
    case 'geotech': return [['σ', m.stress, 'kPa'], ['σ′', m.effective, 'kPa'], ['u', m.pore, 'kPa']] as const;
    case 'fluids': return [['V₁', m.v1Ms, 'm/s'], ['V₂ / V₁', m.velocityRatio, ''], ['V₂', m.v2Ms, 'm/s']] as const;
    case 'design': return [['R', m.radius, 'm'], ['L', m.length, 'm'], ['T', m.tangent, 'm']] as const;
  }
}

export function WorkshopDiagram({ model, description }: { model: Model; description: string }) {
  const height = model.subject === 'design' ? 215 : model.subject === 'solids' ? 192 : 172;
  return <div dir="ltr" className="workshop-visual">
    <svg viewBox={`0 0 500 ${height}`} role="img" aria-label={description}
      fill="white" textAnchor="middle" fontSize="21" fontWeight="700">
      <Drawing m={model}/>
    </svg>
    <dl aria-live="polite" aria-atomic="true">
      {readings(model).map(([label, value, unit]) => <div key={label}>
        <dt>{label}</dt><dd>{fmt(value)} {unit}</dd>
      </div>)}
    </dl>
  </div>;
}
