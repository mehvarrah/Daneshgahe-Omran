import { useId } from 'react';

// Original illustration for the planner. Coordinates stay independent of text direction.
export function PlannerBridge() {
  const id = useId();
  const paint = (key: string) => `url(#${id}-${key})`;
  return (
    <svg className="jy-pl-bridge" viewBox="0 0 760 280" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={id + '-sky'} x2="0" y2="1">
          <stop stopColor="#154bad"/><stop offset=".33" stopColor="#638fe1"/>
          <stop offset=".57" stopColor="#f4afb0"/><stop offset=".76" stopColor="#ffe196"/>
        </linearGradient>
        <radialGradient id={id + '-sun'}>
          <stop stopColor="#fffaab"/><stop offset=".38" stopColor="#ffc17e" stopOpacity=".84"/>
          <stop offset="1" stopColor="#ff9e7b" stopOpacity="0"/>
        </radialGradient>
        <linearGradient id={id + '-sea'} x2="0" y2="1">
          <stop stopColor="#8c9fde"/><stop offset="1" stopColor="#183a83"/>
        </linearGradient>
        <linearGradient id={id + '-mist'}>
          <stop stopColor="#ffc0a5" stopOpacity="0"/><stop offset=".45" stopColor="#fff5a4"/><stop offset="1" stopColor="#ffa276" stopOpacity="0"/>
        </linearGradient>
        <linearGradient id={id + '-fade'}>
          <stop offset=".34" stopColor="#0d3d8d" stopOpacity="0"/><stop offset=".68" stopColor="#0a357d" stopOpacity=".65"/><stop offset="1" stopColor="#082762"/>
        </linearGradient>
      </defs>
      <rect width="760" height="280" fill={paint('sky')}/>
      <circle cx="310" cy="151" r="175" fill={paint('sun')}/>
      <circle cx="310" cy="151" r="47" fill="#fff9cd"/>
      <g fill="#ffddc6" opacity=".6">
        <path d="M22 84l76-7 54 3 82-2-105 9zm245-18 83-6 39 3 58-1-51 5zm100 46 58-8 113 2-47 8z"/>
        <path d="M112 120l75-8 26 5 86 1-56 4zM0 50l59-2 42 5H0Z"/>
      </g>
      <path d="M0 159L48 132l46 15 51-25 79 48 30-7 67 21 73-43 23 5 45-30 55 27 72-37 171 51v69H0Z" fill="#a586b1"/>
      <path d="M0 163l61-10 42 12 32-13 104 38 44-7 51 9 54-22 48-3 52-28 94 32 178-49v91H0Z" fill="#596baf"/>
      <path d="M0 183l112 9 28-11 60 8 34 12 122-4 97-15 76 1 77-41 154 31v51H0Z" fill="#324d96"/>
      <rect y="204" width="760" height="76" fill={paint('sea')}/>
      {Array.from({ length: 22 }, (_, i) => <rect key={i} x={238 + (i * 43) % 46 - i * 2} y={204 + i * 3.5}
        height={i % 3 + 1} width={110 + i * 3} fill={paint('mist')} opacity={1 - i * .032}/>)}
      <g fill="#263e7a">
        {Array.from({ length: 19 }, (_, i) => <rect key={i} x={418 + i * 9} y={178 - (i * 23) % 42} width={i % 6 + 8} height="68"/>)}
        <path d="M469 205v-80l5-7 3-30 2 30 5 7v80z"/>
      </g>
      <g stroke="#132e65" fill="none" strokeLinecap="round" strokeWidth="2">
        <path d="M254 81q8-1 13 5 3-8 12-10m18 13q6-1 9 3 3-5 8-6m-68 16q5-1 8 3 2-5 7-6"/>
      </g>
      {/* Cable stays fan out to the sloping deck on both sides of each pylon. */}
      {[{ x: 364, y: 116, span: 73, w: 6 }, { x: 147, y: 31, span: 151, w: 12 }].map(({ x, y, span, w }) => (
        <g key={x}>
          <path d={`M${x-w} 228L${x} ${y}L${x+w} 228Z`} fill="#122d65"/>
          <path d={`M${x} ${y}L${x+w} 228h${-w / 2}z`} fill="#ffce96"/>
          <path d={`M${x-w*1.6} 222h${w*3.2}v10h${-w*3.2}Z`} fill="#112d65"/>
          {[-1, 1].flatMap(side => Array.from({ length: 9 }, (_, i) => {
            const end = x + side * span * (1 - i / 11);
            return <line key={side * (i + 1)} x1={x} y1={y + 6 + i * w * .5} x2={end} y2={154 + end * .088}
              stroke={side === 1 ? '#233d78' : '#1a3265'} strokeWidth={w / 9}/>;
          }))}
          <circle cx={x} cy={y} r={w / 5} fill="#ffdf92"/>
        </g>
      ))}
      <path d="M0 153l566 50v6L0 169Z" fill="#102856"/>
      <path d="M0 153l566 50M0 161l566 45" stroke="#ffcb92" strokeWidth="2"/>
      <path d="M0 148l566 53" stroke="#1b3469" strokeWidth="4" strokeDasharray="1 4"/>
      <path d="M0 195l46 18 42 7 28 21 73 18 46 21H0Zm760 85H353l66-42 45-15 37-30 65-10 43-34 151-12Z" fill="#0d2b63"/>
      <rect width="760" height="280" fill={paint('fade')}/>
    </svg>
  );
}
