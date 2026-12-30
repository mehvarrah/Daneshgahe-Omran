// An evening skyline for the practice banner. The horizon fades into the text area.
export function BridgeScene() {
  return (
    <svg className="kr-skyline" viewBox="0 0 720 240" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="kr-sky" x2="0" y2="1">
          <stop stopColor="#285ee5"/><stop offset=".48" stopColor="#91bdfc"/>
          <stop offset=".78" stopColor="#ffd2b2"/>
        </linearGradient>
        <radialGradient id="kr-haze">
          <stop stopColor="#ffdcac"/><stop offset="1" stopColor="#ffabb2" stopOpacity="0"/>
        </radialGradient>
        <linearGradient id="kr-water" x2="0" y2="1">
          <stop stopColor="#73bcff"/><stop offset="1" stopColor="#14459f"/>
        </linearGradient>
        <linearGradient id="kr-pylon" x2="0" y2="1">
          <stop stopColor="#fff"/><stop offset=".66" stopColor="#c5e1ff"/><stop offset="1" stopColor="#3762b3"/>
        </linearGradient>
        <pattern id="kr-windows" width="7" height="9" patternUnits="userSpaceOnUse">
          <path stroke="#ffdfaa" strokeWidth="2" d="M1 1h3"/>
        </pattern>
      </defs>
      <path fill="url(#kr-sky)" d="M0 0h720v240H0z"/>
      <ellipse cx="311" cy="127" rx="195" ry="138" fill="url(#kr-haze)"/>
      <circle cx="311" cy="123" r="39" fill="#fff5cc"/>
      <path fill="#fff" opacity=".42" d="m0 79 72-3 15 3 35 1H0zm329-34 51-4 19 2 38 2zm-66 59 114-4 42 4zm-59-38 47-3 74 3z"/>
      <path stroke="#193d8e" strokeLinecap="round" strokeWidth="1.6" d="M262 56q6 0 8 4 2-6 7-7m6-11q4 0 6 3 2-4 5-4m-47 8q3 0 5 2 1-3 4-4"/>
      <path fill="#778cdb" d="M0 126 86 99l29 13 32-7 69 36 29-8 22 5 25-8 15 5 33-14 15 4 59-33 9 2 66-37 25 16 10-2 92 53 104 8v55H0z"/>
      <path fill="#d2deff" opacity=".86" d="m423 94 66-37 25 16 10-2 34 21-40-14 6 8-32-14-13 13 2-11-25 13 8-8z"/>
      <path fill="#506fc5" d="m0 102 37 7 28-4 76 41 22-4 69 16 105-18 25-10 56-9 9 5 71-23 23 3 54-22 145 57v55H0z"/>
      <path fill="#3057ad" d="M0 134h23v-13h9v18h6v-8h14v16h8v-29h14v23h16v16h60v-13h47v20h28v-22h17v18h11v-10h18v14h73v-18h12v-8h9v9h68v-14h22v-16h17v22h20v-11h42v-11h25v73H0z"/>
      <path fill="#274da2" d="m91 149 4-51-4-10h12l-4 10 4 51zm-1-63 2-7h4V48h2v31h4l2 7z"/>
      <path stroke="#ffe0a6" d="M90 87h14"/>
      <path fill="#123d92" d="M0 141h17v5h19v12h17v-6h13v-9h16v12h24v7h62v-7h22v11h45v-11h9v12h35v-8h16v8h22v-16h12v7h13v9h81v-11h44v-14h14v10h24v-16h17v-8h13v11h42v59H0z"/>
      <path fill="url(#kr-windows)" opacity=".65" d="M2 146h12v24H2zm66 0h12v22H68zm250 8h9v12h-9zm190-13h11v25h-11z"/>
      <path fill="url(#kr-water)" d="M0 187h720v53H0z"/>
      <path fill="#ffe1ba" opacity=".83" d="M273 187h83l-35 3 21 3-81 1 43-3zm12 10h52l-26 3zm24 7h43l-67 3zm-54 8h81l-25 2zm47 9h52l-73 2z"/>
      <path fill="#123985" opacity=".68" d="m0 187 101 4-41 5 19 2-79 9zm134 1h46l-9 12-27 4 30 3-10 33h-24l8-28-25-3 31-4-30-10zm257 0h35l-23 9 23 4-25 28z"/>
      {[ [409, 73, .68], [159, 20, 1] ].map(([x,y,scale]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
          <g stroke="#fff5dd" strokeWidth="1.25" opacity=".95">
            {Array.from({length: 10}, (_, i) => <path key={i}
              d={`M${-151 + i*14} 143 0 ${4+i*6} ${149-i*14} 143`}/>)}
          </g>
          <path fill="#103779" d="M-1 0h6l22 171h-12L2 36l-11 135h-13z"/>
          <path fill="url(#kr-pylon)" d="M-4 0h6l19 171H10L-1 42l-15 129h-10z"/>
          <path stroke="#ffe6aa" strokeWidth="2" d="m-4 1-21 169M2 0l19 169"/>
          <path fill="#193677" d="M-33 168h61v8h-61z"/>
          <circle r="2" fill="#fff5dd"/>
        </g>
      ))}
      <path fill="#0b286a" d="M0 159q250 1 620 12v5Q260 167 0 170z"/>
      <path stroke="#ffbf64" strokeWidth="2" d="M0 163q265-1 620 10"/>
      <path stroke="#fff4cc" strokeDasharray="2 7" strokeWidth="2" d="M0 159q265-1 620 11"/>
      <path fill="#0a3279" d="M0 186h34l16 5 36 4-51 3-35 8zm264-18h14v20h-13zm61 1h10v19h-10zm154 4h11v14h-11z"/>
      <path stroke="#a8e8ff" opacity=".65" d="M0 221h53m-21 7h83m-46-17h60m52 14h37m-12-29h26m148 11h34m28 17h57m-66-25h53M70 202h30m112 29h49"/>
    </svg>
  );
}
