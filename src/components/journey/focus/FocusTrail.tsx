import React from 'react';
import { OmranRunner } from '../OmranRunner';
import './trail.css';

// Tile the illustrated riverbank in SVG units. Each plane moves exactly one
// tile per cycle, so pausing preserves its position even on a wide screen.
function Plane({ id, children }: React.PropsWithChildren<{ id: string }>) {
  return <>
    <defs><g id={id}>{children}</g></defs>
    <g className={`ft-plane ${id}`}>
      {[-800, 0, 800, 1600].map(x => <use key={x} href={'#' + id} x={x}/>)}
    </g>
  </>;
}

function Bridge() {
  return <g transform="translate(0 167)" stroke="var(--ft-cable)" fill="none">
    <path d="M0 0Q74-8 120-64Q237 46 356-64Q400-11 477 0" strokeWidth="3"/>
    {Array.from({ length: 19 }, (_, i) => <path key={i} d={`M${130 + i * 12} 0v${-9 - 55 * ((i - 9) * 12 / 118) ** 2}`}/>)}
    {[120,356].map(x => <g key={x} transform={`translate(${x})`}>
      <path d="M-5 24L-3-69Q0-72 3-69L6 24Z" fill="var(--ft-bridge)" strokeWidth="2"/>
      <path strokeWidth="4" d="M-7 21H8"/>
      <circle cy="-72" r="2" fill="#ff9072" stroke="none"/>
    </g>)}
    <path d="M-2 2H480M27 3V24M451 3V24" stroke="var(--ft-bridge)" strokeWidth="6"/>
    <path d="M-2-2H480" strokeWidth="3"/>
  </g>;
}

function Companion() {
  return <g className="ft-pal">
    <path fill="none" stroke="#142e58" strokeWidth="5" d="M-28 1V-8a28 28 0 0 1 56 0V1"/>
    <rect x="-25" y="-25" width="50" height="49" rx="17" fill="url(#ft-enamel)" stroke="#d3faff" strokeWidth="2"/>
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

export function FocusTrail({ night }: { night: boolean }) {
  return <svg className="ft-scene" data-testid="focus-trail" viewBox="0 0 400 306" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <defs>
      <linearGradient id="ft-enamel" x2=".35" y2="1">
        <stop stopColor="#31d4ff"/><stop offset="1" stopColor="#0551df"/>
      </linearGradient>
      <linearGradient id="ft-water" x2="0" y2="1">
        <stop stopColor="var(--ft-river)"/><stop offset="1" stopColor="var(--ft-edge)"/>
      </linearGradient>
      <g id="ft-tree">
        <path stroke="#905a43" strokeWidth="6" d="M0-31V1"/>
        <path d="M-24-20Q-29-24-21-46L-6-88Q0-101 6-88L23-41Q32-17 13-16Z" fill="var(--ft-tree)"/>
        <path d="M0-93Q4-95 7-84L23-41Q32-17 13-16H-8Q8-23 4-50Z" fill="var(--ft-leaf)"/>
      </g>
      <path id="ft-cloud" d="M0 0Q0-13 18-14C26-47 67-36 70-18Q88-18 92 0Z" fill="var(--fc-cloud)"/>
      <pattern id="ft-check" width="14" height="14" patternUnits="userSpaceOnUse">
        <rect width="14" height="14" fill="#fff"/><path fill="#13335a" d="M0 0H7V7H0ZM7 7H14V14H7Z"/>
      </pattern>
    </defs>
    {night && Array.from({length: 28}, (_, i) => <circle key={i} cx={(i*157)%554-77} cy={(i*37)%109} r={i%3 === 0 ? 1.6 : .8} fill="#fffece"/>)}
    <g transform="translate(302 48)">
      <circle r="48" opacity=".16" fill="var(--fc-sun)"/>
      <circle r="36" opacity=".35" fill="var(--fc-sun)"/>
      <circle r="29" fill="var(--fc-sun)"/>
      {night && <path d="M0-29a29 29 0 1 1-29 34q33 2 29-34" fill="#dbeeff"/>}
    </g>
    <Plane id="ft-clouds">
      <use href="#ft-cloud" x="30" y="61"/>
      <use href="#ft-cloud" transform="translate(261 68) scale(.66)"/>
      <use href="#ft-cloud" transform="translate(427 75) scale(1.3)"/>
      <use href="#ft-cloud" transform="translate(684 39) scale(.57)"/>
    </Plane>
    <Plane id="ft-hills">
      <path fill="var(--ft-mountain)" d="M-1 116Q65 78 149 130Q180 152 243 110T406 111Q456 150 596 104T801 116V192H-1Z"/>
      <path fill="var(--ft-hill)" d="M-1 133Q59 108 199 160Q278 119 380 147T545 141Q608 114 675 127T801 133V194H-1Z"/>
      <g fill="var(--ft-city)">
        {[32,43,59,25,38,78,57,38,23,26,34,27,51,60,55,35,54,23,46,74,55,40,25,21,24].map((h,i) =>
          <rect key={i} x={i*32} y={185-h} height={h} width="29" rx="3"/>)}
        <path d="M50 185L56 97L50 84L52 77H56L59 41L61 77H65L67 84L61 97L69 185Z"/>
        <path d="M51 83H67M167 118V142M440 147V165M617 117H627V122H617M650 140V158M93 135H78" stroke="var(--fc-light)" strokeDasharray="3 4" strokeWidth="4"/>
      </g>
    </Plane>
    <path d="M-500 180H900V216H-500Z" fill="url(#ft-water)"/>
    <Plane id="ft-riverbank">
      <Bridge/>
      <g transform="translate(639 21)" stroke="var(--ft-cable)" strokeWidth="3" fill="none">
        <path d="M-5 171L0 55L6 171M-93 90L0 61L101 90ZM-93 96H101M-51 96V124" strokeLinejoin="round"/>
        <path d="M-59 122h16v6h-16Zm136-25h20v9H77Z" fill="var(--ft-bridge)"/>
      </g>
      <path d="M0 195h35m24 7h67m31-17h39m76 4h52m32 5h40m43 7h80m45-14h44m47 9h43m-5-7h41" fill="none" stroke="var(--fc-light)" strokeWidth="3" strokeLinecap="round"/>
    </Plane>
    <path d="M-500 211H900V306H-500Z" fill="var(--ft-road)"/>
    <path d="M-500 211H900" stroke="var(--ft-tree)" strokeWidth="9"/>
    <Plane id="ft-lane">
      <path d="M0 219H800" stroke="var(--ft-line)" strokeWidth="4"/>
      <path d="M0 278H800" stroke="var(--ft-line)" strokeWidth="5" strokeDasharray="38 42" strokeLinecap="round"/>
      <use href="#ft-tree" transform="translate(15 214) scale(.79)"/>
      <use href="#ft-tree" transform="translate(382 214) scale(.97)"/>
      <use href="#ft-tree" transform="translate(417 214) scale(.57)"/>
      <use href="#ft-tree" transform="translate(665 214) scale(.64)"/>
      <g transform="translate(540 220)">
        <path d="M-11 0L-2-27H2L11 0Z" fill="#ff883d"/>
        <path d="M-7-10H7" stroke="white" strokeWidth="5"/>
        <path d="M-14 0H14" stroke="#b95529" strokeWidth="4"/>
      </g>
    </Plane>
    <g className="ft-flag">
      <path d="M358 133V252" stroke="#244269" strokeWidth="5"/>
      <circle cx="358" cy="133" r="5" fill="#ffc545"/>
      <path d="M312 140Q321 137 335 140T358 140V168Q348 171 335 168T312 168Z" fill="url(#ft-check)"/>
    </g>
    <ellipse cx="145" cy="255" rx="51" ry="7" fill="var(--ft-shadow)"/>
    <ellipse cx="261" cy="250" rx="32" ry="6" fill="var(--ft-shadow)"/>
    <g transform="translate(145 201) scale(.92)"><OmranRunner/></g>
    <g transform="translate(261 211)"><Companion/></g>
    <g className="ft-confetti">
      {Array.from({length:36},(_,i) => <rect key={i} x={18+i*47%365} y={i*13%81} width="5" height="10" rx="2"
        fill={['#ffd746','#fe649a','#12e6b3','#6782ff','#ff9741','#fff'][i%6]} style={{animationDelay: (i%9)*.13+'s'}}/>)}
    </g>
  </svg>;
}
