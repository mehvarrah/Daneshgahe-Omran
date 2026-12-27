import React from 'react';

export function FocusCompanion() {
  const enamel = React.useId();
  return <g className="ft-pal">
    <defs>
      <linearGradient id={enamel} x2=".35" y2="1">
        <stop stopColor="#31d4ff"/><stop offset="1" stopColor="#0551df"/>
      </linearGradient>
    </defs>
    <path fill="none" stroke="#142e58" strokeWidth="5" d="M-28 1V-8a28 28 0 0 1 56 0V1"/>
    <rect x="-25" y="-25" width="50" height="49" rx="17" fill={`url(#${enamel})`} stroke="#d3faff" strokeWidth="2"/>
    <path d="M-18-13Q-16-19-9-19" fill="none" stroke="#baf4ff" strokeLinecap="round" strokeWidth="3"/>
    <rect x="-33" y="-6" width="10" height="22" rx="5" fill="#163360"/>
    <rect x="23" y="-6" width="10" height="22" rx="5" fill="#163360"/>
    <g fill="#fff" className="ft-open">
      <rect x="-7" y="-8" width="6" height="13" rx="3"/><rect x="10" y="-8" width="6" height="13" rx="3"/>
    </g>
    <path className="ft-happy" d="M-9 0q4-9 9 0m8 0q4-9 9 0" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none"/>
    <path d="M1 8q4 5 8 0" stroke="white" fill="none" strokeWidth="2.5" strokeLinecap="round"/>
    <path d="M-13 6h3m28 0h1" stroke="#ffacbe" strokeWidth="4" strokeLinecap="round"/>
  </g>;
}
