import { useId, type ReactNode } from 'react';

// Shared landscape for the chapter trail and the exam timetable.
function Panorama({ campus }: { campus: boolean }) {
  const id = useId();
  const paint = (key: string) => `url(#${id}-${key})`;
  return (
    <svg className="rm-panorama" viewBox="0 0 640 260" aria-hidden="true" preserveAspectRatio="xMinYMid slice">
      <defs>
        <linearGradient id={id+'-sky'} x2="0" y2="1">
          <stop stopColor={campus ? '#172368' : '#0664b6'}/>
          <stop offset=".45" stopColor={campus ? '#8157b2' : '#50bdea'}/>
          <stop offset=".73" stopColor={campus ? '#ff97a1' : '#fcdda1'}/>
        </linearGradient>
        <linearGradient id={id+'-lake'} x2="0" y2="1">
          <stop stopColor="#31bbd5"/><stop offset="1" stopColor="#084580"/>
        </linearGradient>
        <radialGradient id={id+'-sun'}>
          <stop stopColor="#fff7ca" stopOpacity=".84"/><stop offset="1" stopColor="#ffc980" stopOpacity="0"/>
        </radialGradient>
        <g id={id+'-pine'}>
          <path d="M-3 0v-32h6V0" fill="#123d59"/>
          <path d="M0-83l15 33H9l15 23H15L30-8H-30l15-19h-9l15-23h-6Z" fill="currentColor"/>
          <path d="M0-83l15 33H9l15 23H15L30-8 0-19Z" fill="#06284e" opacity=".34"/>
        </g>
        <g id={id+'-arch'}>
          <path d="M0 0v68h9V40a25 25 0 0 1 50 0v28h9V0Z" fill="#112d59"/>
          <path d="M4 62V40a30 30 0 0 1 60 0v22" stroke="#356692" strokeWidth="5" fill="none"/>
          <path d="M0 0h68v7H0Z" fill="#ffdb9d"/>
        </g>
      </defs>
      <rect width="640" height="260" fill={paint('sky')}/>
      <circle cx="185" cy="85" r="118" fill={paint('sun')}/>
      <circle cx="185" cy="85" r="42" fill="#fff3cd"/>
      {campus && Array.from({length:42},(_,i) =>
        <circle key={i} cx={(i*73+10)%453} cy={(i*37+7)%96} r={i%4 ? 1 : 2} fill="#ffeedd" opacity=".85"/>)}
      <path d="M0 56h143q-10-13-30-10Q89 21 65 45Q45 33 32 51ZM201 81h149q-9-9-28-7Q298 47 264 73l-32 2Z" fill="#fff" opacity=".5"/>
      <path d="M0 129 88 71l61 52 24-12 48 10L320 31l124 97 90-29 106 39v87H0Z" fill={campus ? '#7a78b6' : '#6e9ecd'}/>
      <path d="M272 75l48-44 66 52-45-21 7 15-26-18-8 16-6-12-19 14 8-13Z" fill="#fff" opacity=".85"/>
      <path d="M0 87l70 46 37-18 105 53 73-36 35 3 81-48 103 45 136-9v107H0Z" fill="#326eab"/>
      <path d="M0 118q69 3 153 60l154-30 47-27 53 11 233-36v135H0Z" fill="#194b82"/>
      <rect y="195" width="640" height="65" fill={paint('lake')}/>
      {Array.from({length: 28},(_,i) =>
        <path key={i} d={`M${(i*87)%440} ${197+(i*19)%59}h${12+(i*5)%48}`} stroke={i%4 ? '#bce9fd' : '#ffebac'} opacity=".54" strokeWidth="2"/>)}
      {campus ? <g transform="translate(20 0)">
        <path d="M10 196V146H300V196Z" fill="#364482"/>
        <path d="M-1 146l18-15h277l18 15Z" fill="#142b5a"/>
        {Array.from({length:18},(_,i) => <rect key={i} x={18+i*15.6} y="155" rx="3" width="7" height="18" fill={i%4 ? '#ffdb91' : '#89cdef'}/>)}
        <path d="M103 182V83H172V182Z" fill="#e69f80"/>
        <path d="M100 83l38-39 38 39Z" fill="#142755"/>
        <path d="M138 51V24l21 6-21 6" fill="#ff9b66" stroke="#ffb26b" strokeWidth="2"/>
        <circle cx="138" cy="106" r="17" fill="#fff3cf" stroke="#914f60" strokeWidth="4"/>
        <path d="M138 94v12l9 5" stroke="#163767" fill="none" strokeWidth="3" strokeLinecap="round"/>
        <path d="M63 197v-47h149v47" fill="#ebbb95"/>
        <path d="M53 150l85-29 85 29Z" fill="#ffe0ae" stroke="#9e626e" strokeWidth="4"/>
        {[76,101,126,151,176].map(x => <path key={x} d={`M${x} 197v-29a8 8 0 0 1 16 0v29`} fill="#644365" stroke="#ffda91" strokeWidth="3"/>)}
        <path d="M45 195h198m-204 5h210" stroke="#fdd3a3" strokeWidth="4"/>
      </g> : <g>
        {[0,68,136,204,272,340].map(x => <use key={x} href={'#'+id+'-arch'} x={x} y="143"/>)}
        <path d="M0 141h423" stroke="#0a325d" strokeWidth="5"/>
        <g className="rm-train">
          <path d="M39 138v-18h148q16 0 28 18Z" fill="#fd9c43"/>
          <path d="M39 127h147l12 6H39Z" fill="#0c3560"/>
          <path d="M45 130h141" stroke="#fff5c3" strokeWidth="5" strokeDasharray="9 5"/>
          <path d="M93 120v18m50-18v18" stroke="#34466d" strokeWidth="3"/>
        </g>
        <path d="M45 37q10-2 14 6 3-10 15-11m167 5q10-1 15 7 4-9 13-9" stroke="#184875" strokeWidth="3" fill="none"/>
      </g>}
      <path d="M0 180Q76 193 152 260H0ZM243 260q89-82 209-88l188 29v59Z" fill="#0e4770"/>
      {[12,42,71,100,293,323,361,397,430].map((x,i) =>
        <use key={x} href={'#'+id+'-pine'} transform={`translate(${x} ${i<4 ? 213+i*13 : 244-(i-4)*9}) scale(${[1.4,.95,.59,.78][i%4]})`}
          color={i%2 ? '#0c787c' : '#10556c'}/>)}
      <path d="M0 218l115 31 44 11H0ZM249 260q105-47 198-50l193-5v55Z" fill="#092f58"/>
    </svg>
  );
}

export function RoadmapVista({campus = false, title, label, value, total, children}: {
  campus?: boolean; title: string; label: string; value: number; total: number; children: ReactNode;
}) {
  return <header className="rm-vista">
    <Panorama campus={campus}/>
    <div className="rm-vista-copy">
      <h1>{title}</h1>
      <span>{label}</span>
      <progress value={value} max={Math.max(1,total)} aria-label={label}/>
      <div>{children}</div>
    </div>
  </header>;
}
