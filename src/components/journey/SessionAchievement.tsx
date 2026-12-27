import React from 'react';
import { OmranRunner } from './OmranRunner';

export function SessionAchievement() {
  return <svg className="qp-achievement" viewBox="0 0 230 195" aria-hidden="true" data-celebrate="yes">
    <circle cx="115" cy="99" r="77" fill="var(--foam)"/>
    <ellipse cx="115" cy="177" rx="44" ry="5" fill="var(--edge)"/>
    <g transform="translate(115 132) scale(.8)"><OmranRunner/></g>
    {['#ffac34','#2cc6a0','#468dfa','#f16bab','#9359f2','#22bdaa'].map((color, i) =>
      <g key={color} transform={`rotate(${i * 43 - 108} 115 102)`}>
        <path className="qp-star" d="M115 1l4 9 8 3-8 3-4 9-4-9-8-3 8-3Z" fill={color}
          style={{animationDelay: i * .06 + 's'}}/>
      </g>
    )}
  </svg>;
}
