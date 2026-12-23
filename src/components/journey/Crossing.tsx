import React from 'react';

// Each completed chapter installs another truss panel in the river crossing.
export function Crossing({ built, total }: { built: number; total: number }) {
  const pitch = 420 / total;
  return <svg className="trip-crossing" viewBox="0 0 480 204" aria-hidden="true">
    <circle cx="336" cy="69" r="44" fill="#ffce6b"/>
    <path d="M37 110 106 60 162 89 250 42 356 103 420 55 480 78V160H0Z" fill="#2A6391"/>
    <path d="M0 65 96 113 184 76 279 119 422 81 480 99V183H0Z" fill="#1F4E75"/>
    <path d="M0 96 87 130 188 114 347 134 480 107V174H0Z" fill="#173B59"/>
    <path d="M0 140H480V204H0Z" fill="#1B5A96"/>
    <g fill="none" stroke="#64B5FF" strokeWidth="3" strokeLinecap="round">
      <path d="M33 176h28m-8-20h81m-19 31h63m35-23h40m-23 13h8m104-19h39m-20 21h82m-66 12h32"/>
      <path stroke="#ffe0a4" d="M318 150h32m-51 9h33m-16 10h23m-17 10h9"/>
    </g>
    <path d="M0 113H54L36 145 0 161M480 113H425L438 142 480 154" fill="#102B42"/>
    <path d="M109 117H133L129 155H113ZM348 117H372L368 155H352Z" fill="#CADCEB"/>
    <path d="M30 118H450" stroke="#0C2133" strokeWidth="9" strokeLinecap="round"/>
    {Array.from({ length: total }, (_, i) => <g key={i} transform={'translate(' + (30 + i * pitch) + ' 0)'}>
      <path d={'M0 114L' + pitch / 2 + ' 84L' + pitch + ' 114H0'} fill="none"
        stroke={i < built ? '#ffb841' : '#E5F2FF'} strokeOpacity={i < built ? 1 : .65}
        strokeWidth={i < built ? 5 : 2.5} strokeDasharray={i < built ? undefined : '4 5'} strokeLinejoin="round"/>
      {i > 0 && <path d={'M' + -pitch / 2 + ' 84h' + pitch} stroke={i < built ? '#ffcb62' : '#E5F2FF90'} strokeWidth="3"/>}
    </g>)}
    <path d="M100 54q6-6 13 0 4-10 14-9M145 33q7-6 12 0 5-9 12-8" fill="none" stroke="#E5F2FF" strokeWidth="3" strokeLinecap="round"/>
  </svg>;
}
