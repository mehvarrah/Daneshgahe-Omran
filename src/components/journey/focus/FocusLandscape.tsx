import React from 'react';
import { DraftingOtter } from './DraftingOtter';

const towers = [98, 220, 580, 702];
const blocks = [63, 39, 68, 89, 49, 74, 46, 37, 45, 80, 68, 30, 71, 100, 79, 45, 85, 68, 49, 63, 37, 33, 72, 54, 44];

export function FocusLandscape({ night }: { night: boolean }) {
  return <svg className="fc-scene" viewBox="0 0 800 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id="fc-water" x2="0" y2="1">
        <stop stopColor="var(--fc-lagoon)"/><stop offset="1" stopColor="var(--fc-deep)"/>
      </linearGradient>
      <pattern id="fc-windows" width="9" height="12" patternUnits="userSpaceOnUse">
        <path stroke="var(--fc-light)" strokeWidth="4" d="M3 3v4"/>
      </pattern>
      <g id="fc-cloud" fill="var(--fc-cloud)">
        <path d="M0 26q3-13 22-13C30-7 54-5 60 17Q86 13 87 26Z"/>
        <path d="M21 32h49" stroke="var(--fc-cloud)" strokeWidth="3" strokeLinecap="round"/>
      </g>
    </defs>
    {night && Array.from({length:28},(_,i) => <circle key={i} cx={(i*179)%800} cy={(i*37)%95} r={i%3===0?1.8:1} fill="#fbf8bc"/>)}
    <circle cx="266" cy="61" r="52" fill="var(--fc-sun)" opacity=".15"/>
    <circle cx="266" cy="61" r="38" fill="var(--fc-sun)" opacity=".35"/>
    <circle cx="266" cy="61" r="29" fill="var(--fc-sun)"/>
    {night && <path d="M267 32a29 29 0 1 1-29 34q33 2 29-34" fill="#dbeeff"/>}
    <g className="fc-clouds">
      <use href="#fc-cloud" x="125" y="46"/><use href="#fc-cloud" x="475" y="18"/>
      <use href="#fc-cloud" x="676" y="62"/><use href="#fc-cloud" x="35" y="13"/>
    </g>
    <path d="M0 48L85 104L125 91L180 122L235 93L276 118L309 106L401 141L515 116L592 132L678 69L756 104L800 77V198H0Z" fill="var(--fc-far)"/>
    <g fill="var(--fc-buildings)">
      {blocks.map((height,i) => <g key={i} transform={`translate(${i*33} ${184-height})`}>
        <rect width="29" height={height} rx="2"/><rect x="4" y="6" width="21" height={height-8} fill="url(#fc-windows)" opacity=".72"/>
      </g>)}
    </g>
    <g stroke="var(--fc-crane)" strokeWidth="3" fill="none" strokeLinejoin="round">
      <path d="M603 153V45L609 17L616 45V155M604 46L546 46L550 37H662V46H617L604 57L616 68L604 79L616 90L604 101L616 112L604 123"/>
      <path d="M550 37L609 17L658 37M563 46V78" strokeWidth="1.8"/>
      <path d="M548 78H578V83H548ZM643 46H660V58H643Z" fill="var(--fc-crane)"/>
    </g>
    <path fill="url(#fc-water)" d="M0 174H800V300H0Z"/>
    <path className="fc-ripples" d="M20 219h61m9-14h54m-43 29h14m14-12h43m-15-24h42m28 11h20m21-10h36m194 4h50m15-12h37m26 27h39m8-14h59m-28 31h58m-15-23h47" stroke="var(--fc-light)" strokeWidth="4" strokeLinecap="round" opacity=".8"/>
    <g stroke="var(--fc-steel)" fill="none">
      {towers.map(x => <g key={x}>
        <path d={`M${x} 199V86`} strokeWidth="9"/>
        <path d={`M${x-2} 186V86`} strokeWidth="3" stroke="var(--fc-light)"/>
        <path d={`M${x-13} 195h26`} strokeWidth="8"/>
        <path d={`M${x} 86Q${x-61} 202 ${x-122} 86M${x} 86Q${x+61} 202 ${x+122} 86`} strokeWidth="3"/>
        {[-1,1].map(side => <g key={side}>{[1,2,3,4,5].map(i =>
          <path key={i} d={`M${x+12*side*i} 156V${86+232*i*.098*(1-i*.098)}`} strokeWidth="2"/>)}</g>)}
      </g>)}
      <path d="M0 161H800" strokeWidth="9"/>
      <path d="M0 156H800" stroke="var(--fc-light)" strokeWidth="3"/>
    </g>
    <g className="fc-bus">
      <rect x="35" y="142" width="34" height="12" rx="3" fill="#ffb448"/>
      <path d="M40 147h23" stroke="#1b4660" strokeWidth="4"/>
      <circle cx="43" cy="154" r="3" fill="#174162"/><circle cx="61" cy="154" r="3" fill="#174162"/>
    </g>
    <path d="M0 182Q115 193 239 294H0ZM800 189Q693 180 560 290H800Z" fill="var(--fc-hill)"/>
    <path d="M0 234Q68 183 122 232Q182 210 214 279H573Q623 204 677 226Q718 190 800 219V300H0Z" fill="var(--fc-leaves)"/>
    <DraftingOtter/>
    <g className="fc-party">
      {Array.from({ length: 28 }, (_, i) => <rect key={i} x={160+(i*101)%480} y={(i*43)%174}
        rx="2" width="7" height="14" fill={['#ffb619','#ff5f91','#407dff','#11bdb3','#a864fc'][i%5]}
        style={{ animationDelay: (i%7)*.09+'s' }}/>)}
    </g>
  </svg>;
}
