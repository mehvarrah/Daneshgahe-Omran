import React from 'react';
import './runner.css';

// Local origin at the hips. Each knee and elbow follows its parent joint.
// The helmet, face and glasses use Omran-C's original university artwork.
function Leg({ far = false }: { far?: boolean }) {
  return <g transform={far ? 'translate(9 0)' : 'translate(-9 0)'} fill={far ? '#253351' : '#35496a'} stroke="#152943">
    <g className={far ? 'or-thigh or-far' : 'or-thigh'}>
      <path d="M-10-4Q-10-11 5-9Q13-6 10 5L8 24Q7 32-6 28L-9 24Z"/>
      <g transform="translate(0 23)">
        <g className="or-calf">
          <path d="M-8-3Q0-8 8-2L7 21H-7Z"/>
          <path d="M-5 3L-4 14" stroke="#6882a5" strokeWidth="2"/>
          <g transform="translate(0 20)">
            <g className="or-boot" stroke="#472b24">
              <path d="M-8 0L6-2Q9 3 16 4Q22 5 21 12L19 14H-9Z" fill="#995331"/>
              <path d="M-8 0L6-2L7 1L-8 3Z" fill="#ed9349"/>
              <path d="M-9 10Q2 12 21 10V14H-9Z" fill="#462c2b"/>
              <path d="M6 4l3-1m0 4 3-2" stroke="#ffdc90" strokeWidth="1.5"/>
            </g>
          </g>
        </g>
      </g>
    </g>
  </g>;
}

function Arm({ far = false }: { far?: boolean }) {
  return <g transform={far ? 'translate(19 -41)' : 'translate(-15 -41)'}>
    <g className={far ? 'or-arm or-far' : 'or-arm'}>
      <path fill={far ? '#136279' : '#20859a'} d="M-9 1Q-8-10 2-9Q11-7 9 2L8 21Q-3 27-9 21Z"/>
      <path fill="#55b5bb" d="M-10 16H9L10 22Q1 27-10 22Z"/>
      <g transform="translate(0 21)">
        <g className="or-forearm">
          <path d="M-7 0Q0-6 7 0L6 15Q12 18 9 25Q6 31-4 29Q-10 26-8 19Z" fill="#c97637"/>
          <path d="M-5 4V14" stroke="#ef9b57" strokeWidth="2"/>
          <path d="M-5 23L-6 19Q-7 14-1 14H5Q10 17 7 20L1 21" fill="#ea9550"/>
        </g>
      </g>
    </g>
  </g>;
}

export function OmranRunner() {
  const clip = React.useId();
  return <g className="or-actor" stroke="#26354c" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
    <g className="or-tail">
      <path d="M-9-3C-26 13-65 3-69-27C-73-53-40-45-24-31Z" fill="#87432c" stroke="#522d21"/>
      <path d="M-63-31L-34-3M-51-36L-22-9M-34-32L-55-12M-24-25L-44-6M-46-37L-62-22" stroke="#5d3126" fill="none"/>
      <path d="M-64-31Q-63-43-48-38" stroke="#b8693b" fill="none"/>
    </g>
    <Leg far/><Leg/>
    <g className="or-body">
      <Arm far/>
      <path d="M-25 0Q-26-41-17-48Q-9-57 14-51Q30-44 27-2Q6 6-25 0Z" fill="#16748d"/>
      <path fill="#349db1" d="M-10-48L9-37L15-47L18-38L11-32L9-37L1-31Z"/>
      <path d="M10-35L12-9" stroke="#13536b"/>
      <path fill="#ff851c" d="M-17-51L-10-52Q6-40 5 1L-24 0Q-27-48-17-51ZM17-47L21-46Q29-42 30-2H21Z"/>
      <path d="M-12-47Q-3-32-3-9M22-40L25-13" stroke="#ffe555" strokeWidth="4" fill="none"/>
      <path fill="#543531" d="M-23-8H28V-1H-23Z"/>
      <rect x="5" y="-10" width="13" height="10" rx="2" fill="#ffe6aa"/>
      <rect x="-14" y="-10" width="14" height="14" rx="4" fill="#ffb420"/>
      <circle cx="-7" cy="-3" r="3" fill="#ffe77d"/>
      <g className="or-face">
        <g transform="translate(-78 -116) scale(.34)">
          <clipPath id={clip}>
            <path d="M143 122Q133 107 151 97L161 81Q177 43 207 27Q229 4 261 6Q303 8 318 78Q340 100 311 106L320 117L323 138L334 162L327 160Q334 179 315 196L318 201L307 199Q293 220 257 213L208 205L169 200L152 182L156 179L146 168L154 148L146 151L151 135Z"/>
          </clipPath>
          <image href="/images/omran-c/hero.webp" width="486" height="648" clipPath={`url(#${clip})`}/>
          <g className="or-blink" transform="rotate(-5 250 130)">
            <path fill="#c8793f" stroke="none" d="M214 120h32v24h-32ZM278 120h25v24h-25Z"/>
            <path d="M216 131q12 12 25 0m39 0q10 10 20 0" fill="none" stroke="#49231a" strokeWidth="5"/>
          </g>
        </g>
      </g>
      <Arm/>
    </g>
  </g>;
}
