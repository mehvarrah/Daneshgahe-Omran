import React from 'react';

// The solver draws the deck at y=216, with its bearings at x=66 and x=614.
export function BridgeLandscape() {
  return (
    <g aria-hidden="true">
      <defs>
        <linearGradient id="m6-sky" x2="0" y2="1">
          <stop stopColor="#0b2050"/><stop offset=".46" stopColor="#32488b"/>
          <stop offset=".78" stopColor="#986cb2"/><stop offset="1" stopColor="#ffafb2"/>
        </linearGradient>
        <linearGradient id="m6-water" x2="0" y2="1">
          <stop stopColor="#598dc0"/><stop offset=".3" stopColor="#1c5590"/><stop offset="1" stopColor="#09234e"/>
        </linearGradient>
        <radialGradient id="m6-halo">
          <stop stopColor="#ffe7bc" stopOpacity=".66"/><stop offset="1" stopColor="#f4d0ff" stopOpacity="0"/>
        </radialGradient>
        <pattern id="m6-windows" width="12" height="16" patternUnits="userSpaceOnUse">
          <path stroke="#bceaff" strokeWidth="2" d="M1 3h3m3 5h3M1 13h3" opacity=".58"/>
          <path stroke="#ffdf96" strokeWidth="2" d="M7 3h3M1 8h3"/>
        </pattern>
        <g id="m6-pier">
          <path d="M0 235h91l-4 59H0" fill="#102548"/>
          <path d="M0 235h91l-5 12H0" fill="#3b5f87"/>
          <path d="M0 235h91" stroke="#9cd5ec" strokeWidth="4"/>
          <path d="M11 252v42m19-42v42m19-42v42m19-42v42" stroke="#213e6b" strokeWidth="11"/>
          <path d="M0 216h66M17 216v-30h8" stroke="#c3e6fb" strokeWidth="3" fill="none"/>
          <circle cx="25" cy="188" r="13" fill="url(#m6-halo)"/><circle cx="25" cy="188" r="3" fill="#fff1ba"/>
        </g>
      </defs>
      <rect width="680" height="241" fill="url(#m6-sky)"/>
      <circle cx="550" cy="57" r="88" fill="url(#m6-halo)"/>
      <circle cx="550" cy="57" r="27" fill="#fff3cd"/>
      <path d="M468 72h124l-56-6-21 2-23-1zM39 87h148L123 79 90 81zM598 98h82v-6l-37-1z" fill="#ffd7eb" opacity=".42"/>
      {Array.from({length: 56}, (_, k) => <circle key={k} cx={(131*k+13)%680} cy={k*k*7%112} r={k%5 ? .85 : 1.65} fill="#fbf8ff" opacity=".74"/>)}
      <path d="M0 145l60-30 47 29 24-9 138 60 136-9 95-38 33 8 70-41 22 6 55-32v160H0" fill="#524d92"/>
      <path d="M0 116l66 40 14-7 130 47 118 18 179-38 49-20 23 5 101-37v120H0" fill="#303e7a"/>
      {Array.from({length: 34}, (_, k) => {
        const height = 22 + (k*43 % 29) + Math.abs(k-17)*2;
        return <g key={k} transform={`translate(${k*20} ${242-height})`}>
          <rect width="19" height={height} fill={k%3 ? '#223362' : '#162856'}/>
          <rect x="3" y="5" width="13" height={height-7} fill="url(#m6-windows)" opacity=".55"/>
          {k%5 === 0 && <path d="M9 0v-12" stroke="#25335e" strokeWidth="2"/>}
        </g>;
      })}
      <rect y="242" width="680" height="52" fill="url(#m6-water)"/>
      {Array.from({length: 65}, (_, k) =>
        <rect key={k} x={k*79%670} y={244+k*13%49} width={8+k%12} height="2" rx="1" fill={k%3 ? '#91dbff' : '#ffe3a2'} opacity=".46"/>)}
      <path d="M522 245h61l-58 6h37l-41 6h55l-31 6h-21l32-6h-36z" fill="#ffddaa" opacity=".7"/>
      <use href="#m6-pier"/><use href="#m6-pier" transform="translate(680) scale(-1 1)"/>
      <g className="trip-m6-boat" transform="translate(408 267)">
        <path d="M-19 0h38l-8 7h-22z" fill="#f3a05f"/>
        <path d="M0 -25v22h-15zM3-18v15h10z" fill="#fff4e1"/>
        <path d="M-17 10h34m-26 4h15" stroke="#aadffc" strokeWidth="1.5"/>
      </g>
    </g>
  );
}
