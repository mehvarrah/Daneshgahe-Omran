import React from 'react';
import { OmranRunner } from './OmranRunner';

// Decorative elevation, mirrored with the reading direction. The otter uses
// the university's existing transparent artwork.
export function BridgeSkyline() {
  return <div className="jy-landscape" aria-hidden="true">
    <svg className="jy-skyline" viewBox="0 0 540 310" preserveAspectRatio="xMinYMax slice">
      <defs>
        <linearGradient id="jy-sky" x2="0" y2="1">
          <stop stopColor="#278cfa"/><stop offset=".76" stopColor="#9be5ff"/><stop offset="1" stopColor="#a1edf8"/>
        </linearGradient>
        <linearGradient id="jy-bay" x2="0" y2="1">
          <stop stopColor="#40c5ef"/><stop offset="1" stopColor="#187be4"/>
        </linearGradient>
        <pattern id="jy-windows" width="9" height="10" patternUnits="userSpaceOnUse">
          <path stroke="#baf4ff" strokeWidth="5" d="M4 3v4"/>
        </pattern>
      </defs>
      <path fill="url(#jy-sky)" d="M0 0h540v310H0z"/>
      <circle cx="275" cy="111" r="52" fill="#ffffec" opacity=".16"/>
      <circle cx="275" cy="111" r="38" fill="#fff4cc"/>
      <g className="jy-clouds" fill="#e1faff" opacity=".74">
        <path d="M-25 71q9-22 25-16C8 28 44 31 52 54q28-6 34 17Z"/>
        <path d="M188 115q6-15 25-13c11-30 47-20 49-2q18-4 28 15Z"/>
      </g>
      <path fill="#66b6ed" d="M0 130l55 36 39-12 26 12 51-11 38 14 29-8 42 17 42-31 54 18 42-8 122 38v60H0Z"/>
      <g fill="#408fe0">
        <path d="M0 233V144h25v-23h22v48h23v-72h31v120h133v-62h32v78h23V118h22v-18h22v112h12v-67h41v88Z"/>
        <path fill="url(#jy-windows)" opacity=".48" d="M0 154h21v59H0zM75 103h21v76H75zm218 24h14v75h-14zm58 26h26v48h-26z"/>
      </g>
      <path fill="url(#jy-bay)" d="M0 229h540v81H0z"/>
      <path className="jy-ripples" stroke="#c3ffff" strokeWidth="3" strokeLinecap="round" opacity=".57" d="M15 245h24m-15 22h48m121-19h27m-10 15h70m-31 23h43m-51 9h15m41-46h43m-32 31h58"/>
      <g stroke="#eafcff" fill="none" strokeWidth="2">
        {[20,40,60,80,100,120].map((x,i) => <path key={x} d={`M${219-x} 202L219 ${137-i*7}l${x} ${65+i*7}`}/>)}
        <path stroke="#216bb3" strokeWidth="12" d="M219 91v149"/>
        <path strokeWidth="6" d="M216 91v149"/>
        <path strokeWidth="10" stroke="#154d9c" d="M0 207h409"/>
        <path strokeWidth="5" d="M0 201h409"/>
        <path stroke="#254b89" strokeWidth="7" d="M203 241h33M17 211v32M360 209v34"/>
        <path className="jy-birds" stroke="#155caa" strokeLinecap="round" d="M37 89q6-2 10 5 1-7 9-9m128-35q6-2 11 4 2-7 9-9m10 23q4-2 7 3 2-4 6-5"/>
      </g>
      <g transform="translate(152 198)">
        <g className="jy-mixer">
          <path fill="#153d73" d="M0 -6h28v4H0z"/>
          <path fill="#ffc353" d="M18 -14h6l6 7v4H18z"/>
          <path fill="#184b89" d="M20 -12h3l4 5h-7z"/>
          <path fill="#edfaff" d="M0 -13l6 -4 9 2 2 7 -6 3 -9 -3z"/>
          <path stroke="#14b6bf" strokeWidth="3" d="M9 -16l-3 9m7 -8 -2 9"/>
          {[4, 11, 24].map(cx => <circle key={cx} cx={cx} cy="-2" r="2.3" fill="#10396e"/>)}
        </g>
      </g>
      <path fill="#1e62b9" d="M0 253L192 278l44 32H0Z"/>
      <path fill="#114696" d="M0 275l169 11 28 24H0Z"/>
    </svg>
    <svg className="jy-greeter" viewBox="-76 -134 150 202" preserveAspectRatio="xMidYMax meet">
      <g className="jy-greeting">
        <ellipse rx="47" ry="7" cy="56" fill="#062c64" opacity=".36"/>
        <OmranRunner/>
      </g>
    </svg>
  </div>;
}
