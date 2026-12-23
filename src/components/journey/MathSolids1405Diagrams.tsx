import React from 'react';

interface DiagramProps {
  fa: boolean;
}

/**
 * Q28 (1405 Booklet 132A, p.6): Norman window — rectangle (height y) topped by dashed semicircle.
 */
const MathQ28WindowDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 320 230"
    className="mx-auto h-auto w-full max-w-[300px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'پنجره نورمن شامل مستطیل به ارتفاع y و نیم‌دایره بالای آن'
        : 'Norman window with rectangular lower part of height y and semicircle top'
    }
    direction="ltr"
  >
    {/* Subtle glass tint */}
    <path
      d="M95,195 L95,105 A60,60 0 0,1 215,105 L215,195 Z"
      fill="#0066D6"
      fillOpacity="0.06"
    />
    {/* Solid outline: rectangle + semicircle */}
    <path
      d="M95,195 L95,105 A60,60 0 0,1 215,105 L215,195 Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    {/* Dashed horizontal diameter separating semicircle and rectangle */}
    <line
      x1="95"
      y1="105"
      x2="215"
      y2="105"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeDasharray="6 4"
      strokeOpacity="0.8"
    />
    {/* Height y dimension on right side */}
    <line x1="230" y1="105" x2="230" y2="195" stroke="#0066D6" strokeWidth="1.3" />
    <line x1="224" y1="105" x2="236" y2="105" stroke="#0066D6" strokeWidth="1.2" />
    <line x1="224" y1="195" x2="236" y2="195" stroke="#0066D6" strokeWidth="1.2" />
    <text x="242" y="155" fill="#0066D6" className="text-[16px] font-bold italic">
      y
    </text>
  </svg>
);

/**
 * Q35 (1405 Booklet 132A, p.7): Green's theorem doubly-connected region:
 * outer square c1 (side 4, CCW) and inner unit circle c2 (CW).
 */
const MathQ35GreenDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 320 260"
    className="mx-auto h-auto w-full max-w-[300px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'مربع c1 به ضلع ۴ در جهت پادساعتگرد و دایره واحد c2 درون آن در جهت ساعتگرد'
        : 'Square c1 of side 4 oriented CCW with inner unit circle c2 oriented CW'
    }
    direction="ltr"
  >
    <defs>
      <marker id="m35-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
      <marker id="m35-axis" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.8" />
      </marker>
    </defs>

    {/* Axes */}
    <line x1="40" y1="210" x2="270" y2="210" stroke="currentColor" strokeWidth="1.5" markerEnd="url(#m35-axis)" />
    <line x1="75" y1="235" x2="75" y2="22" stroke="currentColor" strokeWidth="1.5" markerEnd="url(#m35-axis)" />
    <text x="275" y="214" className="fill-current text-[14px] font-bold italic">x</text>
    <text x="71" y="16" className="fill-current text-[14px] font-bold italic">y</text>

    {/* Shaded doubly connected region */}
    <path
      d="M75,60 H225 V210 H75 Z M143,168 A28,28 0 1,0 142.9,168 Z"
      fill="#0066D6"
      fillOpacity="0.09"
      fillRule="evenodd"
    />

    {/* Outer square c1 */}
    <rect x="75" y="60" width="150" height="150" fill="none" stroke="currentColor" strokeWidth="2.2" />
    {/* Right angle marker top-right */}
    <polyline points="215,60 215,70 225,70" fill="none" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.65" />
    {/* CCW arrow on right edge pointing up */}
    <line x1="225" y1="158" x2="225" y2="122" stroke="#0066D6" strokeWidth="2.4" markerEnd="url(#m35-arr)" />
    {/* CCW arrow on top edge pointing left */}
    <line x1="168" y1="60" x2="136" y2="60" stroke="#0066D6" strokeWidth="2.4" markerEnd="url(#m35-arr)" />

    <text x="148" y="50" className="fill-current text-[14px] font-bold">4</text>
    <text x="58" y="140" className="fill-current text-[14px] font-bold">4</text>
    <text x="234" y="140" fill="#0066D6" className="text-[14px] font-bold italic">
      c<tspan dy="3" fontSize="10" fontStyle="normal">1</tspan>
    </text>

    {/* Inner unit circle c2 (positioned slightly left-lower inside square as in booklet) */}
    <circle cx="115" cy="172" r="24" fill="none" stroke="currentColor" strokeWidth="2.1" />
    {/* CW arrow on right side of circle pointing down */}
    <line x1="139" y1="164" x2="139" y2="180" stroke="#0066D6" strokeWidth="2.2" markerEnd="url(#m35-arr)" />
    <text x="146" y="176" fill="#0066D6" className="text-[13px] font-bold italic">
      c<tspan dy="3" fontSize="9" fontStyle="normal">2</tspan>
    </text>
  </svg>
);

/**
 * Q41 (1405 Booklet 132A, p.9): Composite circular shaft (inner core 3 cm, G1=20 GPa; outer shell thickness 1 cm, G2=80 GPa).
 */
const SolidsQ41ShaftDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 220"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'میله مرکب استوانه‌ای با هسته داخلی به شعاع ۳ سانتی‌متر و پوسته خارجی به ضخامت ۱ سانتی‌متر'
        : 'Composite circular shaft with 3 cm inner core (G1=20 GPa) and 1 cm outer shell (G2=80 GPa)'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="s41-shell" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.2" />
      </pattern>
      <marker id="s41-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
    </defs>

    {/* Outer cylinder body */}
    <path
      d="M115,64 L320,64 A34,62 0 0,1 320,188 L115,188 Z"
      fill="#8AA3B8"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="2.1"
    />
    {/* Front face outer ellipse (shell) */}
    <ellipse cx="115" cy="126" rx="34" ry="62" fill="#D5E3EE" fillOpacity="0.55" stroke="currentColor" strokeWidth="2.2" />
    <ellipse cx="115" cy="126" rx="34" ry="62" fill="url(#s41-shell)" />
    {/* Front face inner core ellipse */}
    <ellipse cx="115" cy="126" rx="23" ry="44" fill="#0066D6" fillOpacity="0.2" stroke="currentColor" strokeWidth="2" />
    {/* Inner core center dot + hidden dashed lines */}
    <circle cx="115" cy="126" r="2.6" fill="currentColor" />
    <line x1="115" y1="82" x2="320" y2="82" stroke="currentColor" strokeWidth="1.2" strokeDasharray="5 4" strokeOpacity="0.45" />
    <line x1="115" y1="170" x2="320" y2="170" stroke="currentColor" strokeWidth="1.2" strokeDasharray="5 4" strokeOpacity="0.45" />

    {/* Vertical dimension lines above left face */}
    <line x1="115" y1="126" x2="115" y2="28" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.5" />
    <line x1="92" y1="82" x2="55" y2="82" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.5" />
    <line x1="92" y1="64" x2="55" y2="64" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.5" />
    <line x1="92" y1="126" x2="55" y2="126" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.5" />

    {/* 3 cm core radius dimension */}
    <line x1="65" y1="125" x2="65" y2="83" stroke="#0066D6" strokeWidth="1.4" markerStart="url(#s41-dim)" markerEnd="url(#s41-dim)" />
    <text x="16" y="109" fill="#0066D6" className="text-[12px] font-bold">3 cm</text>

    {/* 1 cm shell thickness dimension */}
    <line x1="65" y1="81" x2="65" y2="65" stroke="#0066D6" strokeWidth="1.4" markerStart="url(#s41-dim)" markerEnd="url(#s41-dim)" />
    <text x="16" y="76" fill="#0066D6" className="text-[12px] font-bold">1 cm</text>

    {/* Material labels */}
    <line x1="130" y1="126" x2="195" y2="126" stroke="#0066D6" strokeWidth="1.2" />
    <circle cx="130" cy="126" r="2.2" fill="#0066D6" />
    <text x="200" y="124" className="fill-current text-[12px] font-bold">
      G<tspan dy="3" fontSize="9">1</tspan><tspan dy="-3"> = 20 GPa</tspan>
    </text>

    <line x1="135" y1="74" x2="195" y2="42" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" />
    <circle cx="135" cy="74" r="2.2" fill="currentColor" />
    <text x="200" y="46" className="fill-current text-[12px] font-bold">
      G<tspan dy="3" fontSize="9">2</tspan><tspan dy="-3"> = 80 GPa</tspan>
    </text>

    {/* End torque hint */}
    <path d="M350,86 A22,42 0 0,1 350,164" fill="none" stroke="#0066D6" strokeWidth="2.1" markerEnd="url(#s41-dim)" />
    <text x="366" y="129" fill="#0066D6" className="text-[14px] font-bold italic">T</text>
  </svg>
);

/**
 * Q42 (1405 Booklet 132A, p.9): L-shaped cross-section made of 3 quadrants of a b×b square, point O at top-right corner.
 */
const SolidsQ42LSectionDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 300 240"
    className="mx-auto h-auto w-full max-w-[280px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'مقطع L شکل از سه مربع b/2 در b/2 با نقطه اثر بار O در گوشه بالا راست'
        : 'L-shaped column cross-section of three b/2 squares with point O at top-right corner'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="s42-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="8" stroke="#0066D6" strokeOpacity="0.32" strokeWidth="1.4" />
      </pattern>
      <marker id="s42-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.7" />
      </marker>
    </defs>

    {/* Empty top-right dashed outline completing the b×b square */}
    <rect
      x="160"
      y="40"
      width="70"
      height="70"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeDasharray="5 4"
      strokeOpacity="0.5"
    />

    {/* Shaded L-shape */}
    <path
      d="M90,40 H160 V110 H230 V180 H90 Z"
      fill="#0066D6"
      fillOpacity="0.13"
    />
    <path
      d="M90,40 H160 V110 H230 V180 H90 Z"
      fill="url(#s42-hatch)"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
    {/* Internal grid lines */}
    <line x1="90" y1="110" x2="160" y2="110" stroke="currentColor" strokeWidth="1.1" strokeDasharray="4 3" strokeOpacity="0.5" />
    <line x1="160" y1="110" x2="160" y2="180" stroke="currentColor" strokeWidth="1.1" strokeDasharray="4 3" strokeOpacity="0.5" />

    {/* Point O at top-right corner */}
    <circle cx="230" cy="40" r="4.5" fill="#DC2626" stroke="white" strokeWidth="1.3" />
    <text x="239" y="37" fill="#DC2626" className="text-[14px] font-extrabold italic">O</text>

    {/* Left dimensions b/2 and b/2 */}
    <line x1="68" y1="42" x2="68" y2="108" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s42-dim)" markerEnd="url(#s42-dim)" />
    <line x1="68" y1="112" x2="68" y2="178" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s42-dim)" markerEnd="url(#s42-dim)" />
    <line x1="62" y1="40" x2="84" y2="40" stroke="currentColor" strokeWidth="1" strokeOpacity="0.4" />
    <line x1="62" y1="110" x2="84" y2="110" stroke="currentColor" strokeWidth="1" strokeOpacity="0.4" />
    <line x1="62" y1="180" x2="84" y2="180" stroke="currentColor" strokeWidth="1" strokeOpacity="0.4" />
    <text x="38" y="79" className="fill-current text-[12px] font-bold">b/2</text>
    <text x="38" y="149" className="fill-current text-[12px] font-bold">b/2</text>

    {/* Bottom dimensions b/2 and b/2 */}
    <line x1="92" y1="202" x2="158" y2="202" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s42-dim)" markerEnd="url(#s42-dim)" />
    <line x1="162" y1="202" x2="228" y2="202" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s42-dim)" markerEnd="url(#s42-dim)" />
    <line x1="90" y1="186" x2="90" y2="208" stroke="currentColor" strokeWidth="1" strokeOpacity="0.4" />
    <line x1="160" y1="186" x2="160" y2="208" stroke="currentColor" strokeWidth="1" strokeOpacity="0.4" />
    <line x1="230" y1="186" x2="230" y2="208" stroke="currentColor" strokeWidth="1" strokeOpacity="0.4" />
    <text x="115" y="222" className="fill-current text-[12px] font-bold">b/2</text>
    <text x="185" y="222" className="fill-current text-[12px] font-bold">b/2</text>
  </svg>
);

/**
 * Q43 (1405 Booklet 132A, p.9): Thin-walled symmetric hat/channel section opening left with point O on web midpoint.
 */
const SolidsQ43ThinWallDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 340 245"
    className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'مقطع جدارنازک متقارن با ارتفاع جان ۶ سانتی‌متر، بال‌های افقی b و لبه‌های قائم ۴ سانتی‌متر'
        : 'Symmetric thin-walled section with 6 cm web, horizontal flanges b, vertical outer lips 4 cm, and point O'
    }
    direction="ltr"
  >
    <defs>
      <marker id="s43-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
    </defs>

    {/* Symmetry axis */}
    <line x1="55" y1="122" x2="292" y2="122" stroke="currentColor" strokeWidth="1.2" strokeDasharray="8 4 2 4" strokeOpacity="0.5" />

    {/* Thin-walled hat profile (thick line) */}
    <polyline
      points="115,32 115,82 225,82 225,162 115,162 115,212"
      fill="none"
      stroke="currentColor"
      strokeWidth="6.5"
      strokeLinecap="square"
      strokeLinejoin="miter"
    />
    <polyline
      points="115,32 115,82 225,82 225,162 115,162 115,212"
      fill="none"
      stroke="#0066D6"
      strokeWidth="1.5"
      strokeOpacity="0.5"
      strokeLinejoin="miter"
    />

    {/* Point O at midpoint of right vertical web */}
    <circle cx="225" cy="122" r="5" fill="#DC2626" stroke="white" strokeWidth="1.3" />
    <text x="235" y="118" fill="#DC2626" className="text-[14px] font-extrabold italic">O</text>

    {/* Dimensions */}
    {/* Top lip 4 cm */}
    <line x1="92" y1="34" x2="92" y2="80" stroke="#0066D6" strokeWidth="1.3" markerStart="url(#s43-dim)" markerEnd="url(#s43-dim)" />
    <text x="48" y="61" fill="#0066D6" className="text-[12px] font-bold">4 cm</text>

    {/* Bottom lip 4 cm */}
    <line x1="92" y1="164" x2="92" y2="210" stroke="#0066D6" strokeWidth="1.3" markerStart="url(#s43-dim)" markerEnd="url(#s43-dim)" />
    <text x="48" y="191" fill="#0066D6" className="text-[12px] font-bold">4 cm</text>

    {/* Flange width b */}
    <line x1="117" y1="62" x2="223" y2="62" stroke="#0066D6" strokeWidth="1.3" markerStart="url(#s43-dim)" markerEnd="url(#s43-dim)" />
    <text x="166" y="54" fill="#0066D6" className="text-[13px] font-bold italic">b</text>

    {/* Web height 6 cm */}
    <line x1="258" y1="84" x2="258" y2="160" stroke="#0066D6" strokeWidth="1.3" markerStart="url(#s43-dim)" markerEnd="url(#s43-dim)" />
    <text x="266" y="126" fill="#0066D6" className="text-[12px] font-bold">6 cm</text>
  </svg>
);

/**
 * Q44 (1405 Booklet 132A, p.10): Square thin plate ABCD under biaxial tension (120 MPa vertical, 80 MPa horizontal).
 */
const SolidsQ44PlateDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 265"
    className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'صفحه مربعی نازک ABCD تحت کشش قائم ۱۲۰ مگاپاسکال و افقی ۸۰ مگاپاسکال'
        : 'Square thin plate ABCD under biaxial tension 120 MPa vertical and 80 MPa horizontal'
    }
    direction="ltr"
  >
    <defs>
      <marker id="s44-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
    </defs>

    {/* Plate */}
    <rect x="130" y="72" width="120" height="120" fill="#0066D6" fillOpacity="0.1" stroke="currentColor" strokeWidth="2.4" />
    {/* Diagonal AD dashed hint */}
    <line x1="130" y1="72" x2="250" y2="192" stroke="#0066D6" strokeWidth="1.3" strokeDasharray="5 4" strokeOpacity="0.6" />

    {/* Corner labels */}
    <text x="112" y="68" className="fill-current text-[14px] font-extrabold">A</text>
    <text x="256" y="68" className="fill-current text-[14px] font-extrabold">B</text>
    <text x="112" y="205" className="fill-current text-[14px] font-extrabold">C</text>
    <text x="256" y="205" className="fill-current text-[14px] font-extrabold">D</text>

    {/* Vertical 120 MPa arrows (top & bottom) */}
    {[145, 175, 205, 235].map((x) => (
      <g key={x}>
        <line x1={x} y1="70" x2={x} y2="36" stroke="#0066D6" strokeWidth="1.6" markerEnd="url(#s44-arr)" />
        <line x1={x} y1="194" x2={x} y2="228" stroke="#0066D6" strokeWidth="1.6" markerEnd="url(#s44-arr)" />
      </g>
    ))}
    <text x="190" y="24" textAnchor="middle" fill="#0066D6" className="text-[13px] font-bold">120 MPa</text>
    <text x="190" y="250" textAnchor="middle" fill="#0066D6" className="text-[13px] font-bold">120 MPa</text>

    {/* Horizontal 80 MPa arrows (left & right) */}
    {[88, 118, 148, 178].map((y) => (
      <g key={y}>
        <line x1="128" y1={y} x2="94" y2={y} stroke="#0066D6" strokeWidth="1.6" markerEnd="url(#s44-arr)" />
        <line x1="252" y1={y} x2="286" y2={y} stroke="#0066D6" strokeWidth="1.6" markerEnd="url(#s44-arr)" />
      </g>
    ))}
    <text x="82" y="137" textAnchor="end" fill="#0066D6" className="text-[13px] font-bold">80 MPa</text>
    <text x="298" y="137" textAnchor="start" fill="#0066D6" className="text-[13px] font-bold">80 MPa</text>
  </svg>
);

/**
 * Q45 (1405 Booklet 132A, p.10): Rigid horizontal bar ACE supported by 3 vertical rods AB (h), CD (1.5h), EF (2h).
 */
const SolidsQ45RigidBarDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 420 265"
    className="mx-auto h-auto w-full max-w-[400px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'میله صلب افقی ACE متصل به سه میله قائم به طول‌های h و 1.5h و 2h'
        : 'Rigid horizontal bar ACE connected to three vertical rods AB (h), CD (1.5h), and EF (2h)'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="s45-gnd" width="10" height="8" patternUnits="userSpaceOnUse">
        <line x1="0" y1="8" x2="7" y2="0" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.2" />
      </pattern>
      <marker id="s45-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.7" />
      </marker>
    </defs>

    {/* Rigid bar ACE */}
    <rect x="82" y="196" width="236" height="9" fill="#0066D6" fillOpacity="0.25" stroke="currentColor" strokeWidth="2.1" />
    <text x="72" y="218" className="fill-current text-[13px] font-bold">A</text>
    <text x="196" y="220" className="fill-current text-[13px] font-bold">C</text>
    <text x="310" y="218" className="fill-current text-[13px] font-bold">E</text>

    {/* Rod AB (length h) */}
    <rect x="88" y="116" width="6" height="80" fill="currentColor" fillOpacity="0.7" />
    <line x1="68" y1="116" x2="114" y2="116" stroke="currentColor" strokeWidth="2.2" />
    <rect x="68" y="106" width="46" height="10" fill="url(#s45-gnd)" />
    <text x="96" y="102" className="fill-current text-[12px] font-bold">B</text>

    {/* Rod CD (length 1.5h) */}
    <rect x="197" y="76" width="6" height="120" fill="currentColor" fillOpacity="0.7" />
    <line x1="177" y1="76" x2="223" y2="76" stroke="currentColor" strokeWidth="2.2" />
    <rect x="177" y="66" width="46" height="10" fill="url(#s45-gnd)" />
    <text x="206" y="62" className="fill-current text-[12px] font-bold">D</text>

    {/* Rod EF (length 2h) */}
    <rect x="306" y="36" width="6" height="160" fill="currentColor" fillOpacity="0.7" />
    <line x1="286" y1="36" x2="332" y2="36" stroke="currentColor" strokeWidth="2.2" />
    <rect x="286" y="26" width="46" height="10" fill="url(#s45-gnd)" />
    <text x="316" y="22" className="fill-current text-[12px] font-bold">F</text>

    {/* Vertical step dimensions on right */}
    <line x1="122" y1="116" x2="360" y2="116" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.4" />
    <line x1="230" y1="76" x2="360" y2="76" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.4" />
    <line x1="336" y1="36" x2="360" y2="36" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.4" />
    <line x1="322" y1="196" x2="360" y2="196" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.4" />

    <line x1="354" y1="194" x2="354" y2="118" stroke="#0066D6" strokeWidth="1.2" markerStart="url(#s45-dim)" markerEnd="url(#s45-dim)" />
    <text x="364" y="160" fill="#0066D6" className="text-[12px] font-bold">h</text>
    <line x1="354" y1="114" x2="354" y2="78" stroke="#0066D6" strokeWidth="1.2" markerStart="url(#s45-dim)" markerEnd="url(#s45-dim)" />
    <text x="364" y="100" fill="#0066D6" className="text-[12px] font-bold">0.5h</text>
    <line x1="354" y1="74" x2="354" y2="38" stroke="#0066D6" strokeWidth="1.2" markerStart="url(#s45-dim)" markerEnd="url(#s45-dim)" />
    <text x="364" y="60" fill="#0066D6" className="text-[12px] font-bold">0.5h</text>

    {/* Span L dimensions below bar */}
    <line x1="91" y1="234" x2="198" y2="234" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s45-dim)" markerEnd="url(#s45-dim)" />
    <line x1="202" y1="234" x2="309" y2="234" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s45-dim)" markerEnd="url(#s45-dim)" />
    <text x="145" y="252" textAnchor="middle" className="fill-current text-[13px] font-bold italic">L</text>
    <text x="255" y="252" textAnchor="middle" className="fill-current text-[13px] font-bold italic">L</text>
  </svg>
);

/**
 * Q47 (1405 Booklet 132A, p.10): Two composite axial columns (الف: E1=E, E2=3E; ب: E1=3E, E2=E).
 */
const SolidsQ47ColumnsDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 245"
    className="mx-auto h-auto w-full max-w-[410px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'دو ستون مرکب الف و ب تحت بار محوری P با هسته میانی ۱ و دو نوار کناری ۲'
        : 'Two composite columns A and B under axial load P with core 1 and outer strips 2'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="s47-gnd" width="10" height="8" patternUnits="userSpaceOnUse">
        <line x1="0" y1="8" x2="7" y2="0" stroke="currentColor" strokeOpacity="0.48" strokeWidth="1.2" />
      </pattern>
      <marker id="s47-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
    </defs>

    {[
      { x: 65, label: fa ? '(الف)' : '(a)', e1: 'E₁ = E', e2: 'E₂ = 3E' },
      { x: 255, label: fa ? '(ب)' : '(b)', e1: 'E₁ = 3E', e2: 'E₂ = E' },
    ].map((col) => (
      <g key={col.x}>
        {/* Axial load P */}
        <line x1={col.x + 55} y1="18" x2={col.x + 55} y2="54" stroke="#0066D6" strokeWidth="2.4" markerEnd="url(#s47-arr)" />
        <text x={col.x + 65} y="34" fill="#0066D6" className="text-[14px] font-bold italic">P</text>

        {/* Rigid cap */}
        <rect x={col.x} y="56" width="110" height="9" fill="currentColor" fillOpacity="0.8" />

        {/* Outer strips (2) */}
        <rect x={col.x + 10} y="65" width="22" height="110" fill="#8AA3B8" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.8" />
        <rect x={col.x + 78} y="65" width="22" height="110" fill="#8AA3B8" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.8" />
        {/* Core (1) */}
        <rect x={col.x + 32} y="65" width="46" height="110" fill="#0066D6" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.8" />

        {/* Region labels */}
        <text x={col.x + 21} y="124" textAnchor="middle" className="fill-current text-[12px] font-bold">2</text>
        <text x={col.x + 55} y="124" textAnchor="middle" className="fill-current text-[12px] font-bold">1</text>
        <text x={col.x + 89} y="124" textAnchor="middle" className="fill-current text-[12px] font-bold">2</text>

        {/* Base ground */}
        <line x1={col.x - 8} y1="175" x2={col.x + 118} y2="175" stroke="currentColor" strokeWidth="2.4" />
        <rect x={col.x - 8} y="175" width="126" height="11" fill="url(#s47-gnd)" />

        {/* Properties + caption */}
        <text x={col.x + 55} y="206" textAnchor="middle" className="fill-current text-[12px] font-bold">
          {col.e1} · {col.e2}
        </text>
        <text x={col.x + 55} y="229" textAnchor="middle" fill="#0066D6" className="text-[13px] font-extrabold">
          {col.label}
        </text>
      </g>
    ))}
  </svg>
);

/**
 * Q48 (1405 Booklet 132A, p.11): Beam with guided roller at left end, point A at L/2, roller at L, hinge at 2L, pin at 3L.
 */
const SolidsQ48BeamDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 165"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'تیر پیوسته با تکیه‌گاه لغزنده عمودی در چپ، نقطه A در L/2، غلتک در L، مفصل داخلی در 2L و مفصل در 3L'
        : 'Continuous beam with vertical guided roller at left, point A at L/2, roller at L, hinge at 2L, pin at 3L'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="s48-gnd" width="9" height="7" patternUnits="userSpaceOnUse">
        <line x1="0" y1="7" x2="6" y2="0" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.1" />
      </pattern>
      <marker id="s48-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.65" />
      </marker>
    </defs>

    {/* Left vertical guided roller (moment resisting, shear free) */}
    <rect x="44" y="42" width="12" height="58" fill="url(#s48-gnd)" />
    <line x1="56" y1="42" x2="56" y2="100" stroke="currentColor" strokeWidth="2.1" />
    {[50, 62, 74, 86].map((y) => (
      <circle key={y} cx="60" cy={y} r="3.4" fill="white" stroke="currentColor" strokeWidth="1.4" />
    ))}
    <line x1="65" y1="48" x2="65" y2="92" stroke="currentColor" strokeWidth="2.6" />

    {/* Main beam */}
    <line x1="65" y1="70" x2="365" y2="70" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />

    {/* Point A marker at L/2 */}
    <line x1="115" y1="54" x2="115" y2="86" stroke="#DC2626" strokeWidth="1.8" strokeDasharray="3 2" />
    <circle cx="115" cy="70" r="3.8" fill="#DC2626" />
    <text x="115" y="44" textAnchor="middle" fill="#DC2626" className="text-[13px] font-extrabold">A</text>

    {/* Middle roller at L (x=165) */}
    <polygon points="165,73 153,93 177,93" fill="none" stroke="currentColor" strokeWidth="2" />
    <circle cx="158" cy="96.5" r="3" fill="none" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="172" cy="96.5" r="3" fill="none" stroke="currentColor" strokeWidth="1.4" />
    <line x1="145" y1="100" x2="185" y2="100" stroke="currentColor" strokeWidth="1.8" />
    <rect x="145" y="100" width="40" height="8" fill="url(#s48-gnd)" />

    {/* Internal hinge at 2L (x=265) */}
    <circle cx="265" cy="70" r="5" fill="white" stroke="#0066D6" strokeWidth="2.2" />

    {/* Right pin at 3L (x=365) */}
    <polygon points="365,73 353,95 377,95" fill="none" stroke="currentColor" strokeWidth="2" />
    <line x1="345" y1="95" x2="385" y2="95" stroke="currentColor" strokeWidth="1.8" />
    <rect x="345" y="95" width="40" height="8" fill="url(#s48-gnd)" />

    {/* Dimension ticks */}
    {[65, 115, 165, 265, 365].map((x) => (
      <line key={x} x1={x} y1="116" x2={x} y2="136" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.5" />
    ))}
    <line x1="67" y1="126" x2="113" y2="126" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s48-dim)" markerEnd="url(#s48-dim)" />
    <line x1="117" y1="126" x2="163" y2="126" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s48-dim)" markerEnd="url(#s48-dim)" />
    <line x1="167" y1="126" x2="263" y2="126" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s48-dim)" markerEnd="url(#s48-dim)" />
    <line x1="267" y1="126" x2="363" y2="126" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s48-dim)" markerEnd="url(#s48-dim)" />

    <text x="90" y="148" textAnchor="middle" className="fill-current text-[12px] font-bold">L/2</text>
    <text x="140" y="148" textAnchor="middle" className="fill-current text-[12px] font-bold">L/2</text>
    <text x="215" y="148" textAnchor="middle" className="fill-current text-[12px] font-bold italic">L</text>
    <text x="315" y="148" textAnchor="middle" className="fill-current text-[12px] font-bold italic">L</text>
  </svg>
);

/**
 * Inline influence-line option SVGs for Q48 choices (1)–(4).
 * x coordinates mapped to beam: 0 -> 14, L/2 (A) -> 40, L -> 66, 2L (hinge) -> 118, 3L (pin) -> 170.
 * Baseline y = 34.
 */
const SolidsQ48OptionDiagram: React.FC<{ variant: 1 | 2 | 3 | 4 }> = ({ variant }) => {
  const path =
    variant === 1
      ? 'M14,34 L40,14 L66,34 L118,54 L170,34'
      : variant === 2
        ? 'M14,12 L66,34 L118,54 L170,34'
        : variant === 3
          ? 'M14,34 L40,50 L40,34 L66,34 L118,54 L170,34'
          : 'M14,34 L14,16 L40,16 L40,34 L66,34 L118,54 L170,34';

  return (
    <svg
      viewBox="0 0 184 68"
      className="mt-2 h-14 w-full max-w-[200px] text-[#102B42] dark:text-[#E6EDF3]"
      direction="ltr"
      aria-hidden="true"
    >
      {/* Zero axis */}
      <line x1="8" y1="34" x2="176" y2="34" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.45" />
      {/* Vertical guide ticks at A, L, hinge */}
      <line x1="40" y1="10" x2="40" y2="58" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 2" strokeOpacity="0.25" />
      <line x1="118" y1="10" x2="118" y2="58" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 2" strokeOpacity="0.25" />
      {/* Curve */}
      <path d={path} fill="#0066D6" fillOpacity="0.14" stroke="#0066D6" strokeWidth="2.1" strokeLinejoin="round" />
    </svg>
  );
};

/**
 * Q49 (1405 Booklet 132A, p.11): Beam ABC fixed at A, roller at B, pin at C (AB=4 m, BC=3 m), CW moment M at B.
 */
const SolidsQ49BeamDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 420 165"
    className="mx-auto h-auto w-full max-w-[400px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'تیر ABC گیردار در A با غلتک در B و مفصل در C تحت لنگر متمرکز M در B'
        : 'Beam ABC fixed at A, roller at B, pin at C (AB=4 m, BC=3 m) with moment M at B'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="s49-gnd" width="9" height="7" patternUnits="userSpaceOnUse">
        <line x1="0" y1="7" x2="6" y2="0" stroke="currentColor" strokeOpacity="0.48" strokeWidth="1.1" />
      </pattern>
      <marker id="s49-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
      <marker id="s49-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.68" />
      </marker>
    </defs>

    {/* Fixed wall at A */}
    <rect x="46" y="34" width="12" height="72" fill="url(#s49-gnd)" />
    <line x1="58" y1="34" x2="58" y2="106" stroke="currentColor" strokeWidth="2.4" />
    <text x="66" y="54" className="fill-current text-[13px] font-extrabold">A</text>

    {/* Beam */}
    <line x1="58" y1="70" x2="352" y2="70" stroke="currentColor" strokeWidth="5" />

    {/* Roller at B (x=226) */}
    <polygon points="226,73 214,93 238,93" fill="none" stroke="currentColor" strokeWidth="2" />
    <circle cx="219" cy="96.5" r="3" fill="none" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="233" cy="96.5" r="3" fill="none" stroke="currentColor" strokeWidth="1.4" />
    <line x1="206" y1="100" x2="246" y2="100" stroke="currentColor" strokeWidth="1.8" />
    <rect x="206" y="100" width="40" height="8" fill="url(#s49-gnd)" />
    <text x="204" y="48" className="fill-current text-[13px] font-extrabold">B</text>

    {/* Clockwise moment arrow M at B */}
    <path d="M206,62 A24,24 0 0,1 246,58" fill="none" stroke="#0066D6" strokeWidth="2.2" markerEnd="url(#s49-arr)" />
    <text x="252" y="52" fill="#0066D6" className="text-[14px] font-bold italic">M</text>

    {/* Pin at C (x=352) */}
    <polygon points="352,73 340,95 364,95" fill="none" stroke="currentColor" strokeWidth="2" />
    <line x1="332" y1="95" x2="372" y2="95" stroke="currentColor" strokeWidth="1.8" />
    <rect x="332" y="95" width="40" height="8" fill="url(#s49-gnd)" />
    <text x="342" y="54" className="fill-current text-[13px] font-extrabold">C</text>

    {/* Dimensions */}
    {[58, 226, 352].map((x) => (
      <line key={x} x1={x} y1="118" x2={x} y2="140" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.45" />
    ))}
    <line x1="60" y1="129" x2="224" y2="129" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s49-dim)" markerEnd="url(#s49-dim)" />
    <line x1="228" y1="129" x2="350" y2="129" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s49-dim)" markerEnd="url(#s49-dim)" />
    <text x="142" y="148" textAnchor="middle" className="fill-current text-[12px] font-bold">4 m</text>
    <text x="289" y="148" textAnchor="middle" className="fill-current text-[12px] font-bold">3 m</text>
  </svg>
);

/**
 * Q50 (1405 Booklet 132A, p.11): Rectangular X-braced truss ABCD (4 m × 3 m), pin A, roller D.
 */
const SolidsQ50TrussDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 360 220"
    className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'خرپای مستطیلی مهاربندی ضربدری ABCD به ابعاد ۴ در ۳ متر با مفصل در A و غلتک در D'
        : 'Rectangular X-braced truss ABCD (4 m x 3 m) with pin at A and roller at D'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="s50-gnd" width="9" height="7" patternUnits="userSpaceOnUse">
        <line x1="0" y1="7" x2="6" y2="0" stroke="currentColor" strokeOpacity="0.48" strokeWidth="1.1" />
      </pattern>
      <marker id="s50-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.7" />
      </marker>
    </defs>

    {/* Truss members */}
    <rect x="85" y="42" width="160" height="115" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <line x1="85" y1="157" x2="245" y2="42" stroke="#0066D6" strokeWidth="2.1" />
    <line x1="85" y1="42" x2="245" y2="157" stroke="#0066D6" strokeWidth="2.1" />

    {/* Hinge joints */}
    {[[85, 42], [245, 42], [85, 157], [245, 157]].map(([cx, cy]) => (
      <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4.5" fill="white" stroke="currentColor" strokeWidth="2" />
    ))}

    {/* Joint labels */}
    <text x="64" y="42" className="fill-current text-[13px] font-extrabold">B</text>
    <text x="256" y="42" className="fill-current text-[13px] font-extrabold">C</text>
    <text x="62" y="156" className="fill-current text-[13px] font-extrabold">A</text>
    <text x="258" y="156" className="fill-current text-[13px] font-extrabold">D</text>

    {/* Pin at A */}
    <polygon points="85,161 73,179 97,179" fill="none" stroke="currentColor" strokeWidth="1.9" />
    <line x1="65" y1="179" x2="105" y2="179" stroke="currentColor" strokeWidth="1.8" />
    <rect x="65" y="179" width="40" height="8" fill="url(#s50-gnd)" />

    {/* Roller at D */}
    <polygon points="245,161 233,177 257,177" fill="none" stroke="currentColor" strokeWidth="1.9" />
    <circle cx="238" cy="180.5" r="2.8" fill="none" stroke="currentColor" strokeWidth="1.3" />
    <circle cx="252" cy="180.5" r="2.8" fill="none" stroke="currentColor" strokeWidth="1.3" />
    <line x1="225" y1="184" x2="265" y2="184" stroke="currentColor" strokeWidth="1.8" />
    <rect x="225" y="184" width="40" height="8" fill="url(#s50-gnd)" />

    {/* Dimensions */}
    <line x1="87" y1="205" x2="243" y2="205" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s50-dim)" markerEnd="url(#s50-dim)" />
    <text x="165" y="218" textAnchor="middle" className="fill-current text-[12px] font-bold">4 m</text>

    <line x1="292" y1="44" x2="292" y2="155" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s50-dim)" markerEnd="url(#s50-dim)" />
    <text x="302" y="104" className="fill-current text-[12px] font-bold">3 m</text>
  </svg>
);

/**
 * Q51 (1405 Booklet 132A, p.11): Fixed-base portal frame (span L, height L) with right cantilever overhang (3/5)L under point load P.
 */
const SolidsQ51PortalDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 230"
    className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'قاب دو ستونی گیردار با دهانه و ارتفاع L و کنسول (3/5)L در سمت راست تحت بار قائم P'
        : 'Fixed-base portal frame (span L, height L) with right cantilever (3/5)L under load P'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="s51-gnd" width="9" height="7" patternUnits="userSpaceOnUse">
        <line x1="0" y1="7" x2="6" y2="0" stroke="currentColor" strokeOpacity="0.48" strokeWidth="1.1" />
      </pattern>
      <marker id="s51-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
      <marker id="s51-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.7" />
      </marker>
    </defs>

    {/* Frame members */}
    <polyline points="85,175 85,68 275,68" fill="none" stroke="currentColor" strokeWidth="5.2" strokeLinejoin="miter" />
    <line x1="204" y1="68" x2="204" y2="175" stroke="currentColor" strokeWidth="5.2" />

    {/* Fixed bases */}
    {[85, 204].map((x) => (
      <g key={x}>
        <line x1={x - 20} y1="175" x2={x + 20} y2="175" stroke="currentColor" strokeWidth="2.4" />
        <rect x={x - 20} y="175" width="40" height="10" fill="url(#s51-gnd)" />
      </g>
    ))}

    {/* Load P at tip of cantilever */}
    <line x1="275" y1="22" x2="275" y2="63" stroke="#0066D6" strokeWidth="2.4" markerEnd="url(#s51-arr)" />
    <text x="285" y="34" fill="#0066D6" className="text-[14px] font-bold italic">P</text>

    {/* Horizontal dimensions */}
    <line x1="87" y1="200" x2="202" y2="200" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s51-dim)" markerEnd="url(#s51-dim)" />
    <line x1="206" y1="200" x2="273" y2="200" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s51-dim)" markerEnd="url(#s51-dim)" />
    <text x="145" y="218" textAnchor="middle" className="fill-current text-[13px] font-bold italic">L</text>
    <text x="240" y="218" textAnchor="middle" className="fill-current text-[12px] font-bold">(3/5)L</text>

    {/* Vertical height dimension */}
    <line x1="312" y1="70" x2="312" y2="173" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s51-dim)" markerEnd="url(#s51-dim)" />
    <line x1="282" y1="68" x2="320" y2="68" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.4" />
    <line x1="228" y1="175" x2="320" y2="175" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.4" />
    <text x="322" y="126" className="fill-current text-[13px] font-bold italic">L</text>
  </svg>
);

/**
 * Q52 (1405 Booklet 132A, p.12): L-shaped cantilever frame ABC fixed at A, horizontal P1 at B, vertical P2 at C.
 */
const SolidsQ52LFrameDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 360 220"
    className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'قاب L شکل ABC گیردار در A تحت بار افقی P1 در B و بار قائم P2 در C'
        : 'L-shaped cantilever frame ABC fixed at A with horizontal P1 at B and vertical P2 at C'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="s52-gnd" width="9" height="7" patternUnits="userSpaceOnUse">
        <line x1="0" y1="7" x2="6" y2="0" stroke="currentColor" strokeOpacity="0.48" strokeWidth="1.1" />
      </pattern>
      <marker id="s52-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
    </defs>

    {/* L-frame */}
    <polyline points="125,180 125,70 275,70" fill="none" stroke="currentColor" strokeWidth="5.4" strokeLinejoin="miter" />
    {/* Fixed base at A */}
    <line x1="95" y1="180" x2="155" y2="180" stroke="currentColor" strokeWidth="2.6" />
    <rect x="95" y="180" width="60" height="11" fill="url(#s52-gnd)" />

    {/* Labels A, B, C */}
    <text x="164" y="176" className="fill-current text-[14px] font-extrabold">A</text>
    <text x="122" y="56" textAnchor="middle" className="fill-current text-[14px] font-extrabold">B</text>
    <text x="285" y="75" className="fill-current text-[14px] font-extrabold">C</text>

    {/* P1 horizontal at B */}
    <line x1="68" y1="70" x2="118" y2="70" stroke="#0066D6" strokeWidth="2.5" markerEnd="url(#s52-arr)" />
    <text x="64" y="60" fill="#0066D6" className="text-[14px] font-bold italic">
      P<tspan dy="3" fontSize="10" fontStyle="normal">1</tspan>
    </text>

    {/* P2 vertical downward at C */}
    <line x1="275" y1="22" x2="275" y2="63" stroke="#0066D6" strokeWidth="2.5" markerEnd="url(#s52-arr)" />
    <text x="284" y="34" fill="#0066D6" className="text-[14px] font-bold italic">
      P<tspan dy="3" fontSize="10" fontStyle="normal">2</tspan>
    </text>
  </svg>
);

/**
 * Q53 (1405 Booklet 132A, p.12): Simply supported beam of length 6 (2|2|2), stepped stiffness I0 | 2I0 | I0, two loads P at x=2 and x=4.
 */
const SolidsQ53SteppedBeamDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 185"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'تیر ساده به طول ۶ متر با ممان اینرسی متغیر I0 در کناره‌ها و 2I0 در دهانه میانی و دو بار P'
        : 'Simply supported stepped beam (I0, 2I0, I0) across spans 2, 2, 2 with two loads P'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="s53-gnd" width="9" height="7" patternUnits="userSpaceOnUse">
        <line x1="0" y1="7" x2="6" y2="0" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.1" />
      </pattern>
      <marker id="s53-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
      <marker id="s53-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.7" />
      </marker>
    </defs>

    {/* Left & right thin spans (I0) */}
    <rect x="65" y="76" width="100" height="8" fill="#8AA3B8" fillOpacity="0.35" stroke="currentColor" strokeWidth="2" />
    <rect x="265" y="76" width="100" height="8" fill="#8AA3B8" fillOpacity="0.35" stroke="currentColor" strokeWidth="2" />
    {/* Middle stiff span (2I0) */}
    <rect x="165" y="70" width="100" height="20" fill="#0066D6" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.2" />

    <text x="115" y="106" textAnchor="middle" className="fill-current text-[12px] font-bold">I₀</text>
    <text x="215" y="108" textAnchor="middle" fill="#0066D6" className="text-[12px] font-extrabold">2I₀</text>
    <text x="315" y="106" textAnchor="middle" className="fill-current text-[12px] font-bold">I₀</text>

    {/* Loads P at x=2 and x=4 */}
    <line x1="165" y1="24" x2="165" y2="66" stroke="#0066D6" strokeWidth="2.4" markerEnd="url(#s53-arr)" />
    <text x="174" y="34" fill="#0066D6" className="text-[14px] font-bold italic">P</text>
    <line x1="265" y1="24" x2="265" y2="66" stroke="#0066D6" strokeWidth="2.4" markerEnd="url(#s53-arr)" />
    <text x="274" y="34" fill="#0066D6" className="text-[14px] font-bold italic">P</text>

    {/* Left pin support */}
    <polygon points="65,86 53,106 77,106" fill="none" stroke="currentColor" strokeWidth="2" />
    <line x1="45" y1="106" x2="85" y2="106" stroke="currentColor" strokeWidth="1.8" />
    <rect x="45" y="106" width="40" height="8" fill="url(#s53-gnd)" />

    {/* Right roller support */}
    <polygon points="365,86 353,104 377,104" fill="none" stroke="currentColor" strokeWidth="2" />
    <circle cx="358" cy="107.5" r="2.8" fill="none" stroke="currentColor" strokeWidth="1.3" />
    <circle cx="372" cy="107.5" r="2.8" fill="none" stroke="currentColor" strokeWidth="1.3" />
    <line x1="345" y1="111" x2="385" y2="111" stroke="currentColor" strokeWidth="1.8" />
    <rect x="345" y="111" width="40" height="8" fill="url(#s53-gnd)" />

    {/* x-axis arrow */}
    <line x1="65" y1="138" x2="115" y2="138" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#s53-dim)" />
    <text x="121" y="142" className="fill-current text-[13px] font-bold italic">x</text>

    {/* Dimensions */}
    {[65, 165, 265, 365].map((x) => (
      <line key={x} x1={x} y1="146" x2={x} y2="165" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.45" />
    ))}
    <line x1="67" y1="156" x2="163" y2="156" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s53-dim)" markerEnd="url(#s53-dim)" />
    <line x1="167" y1="156" x2="263" y2="156" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s53-dim)" markerEnd="url(#s53-dim)" />
    <line x1="267" y1="156" x2="363" y2="156" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s53-dim)" markerEnd="url(#s53-dim)" />
    <text x="115" y="174" textAnchor="middle" className="fill-current text-[12px] font-bold">2</text>
    <text x="215" y="174" textAnchor="middle" className="fill-current text-[12px] font-bold">2</text>
    <text x="315" y="174" textAnchor="middle" className="fill-current text-[12px] font-bold">2</text>
  </svg>
);

/**
 * Q54 (1405 Booklet 132A, p.12): Continuous beam ABC (pin A, roller B, roller C), spans 2m | 2m | 2m, load P at midpoint of BC.
 */
const SolidsQ54ContinuousBeamDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 185"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'تیر پیوسته ABC با دهانه‌های ۲ متر و ۴ متر و بار P در وسط دهانه BC'
        : 'Continuous beam ABC with spans AB=2 m, BC=4 m and load P at midpoint of BC'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="s54-gnd" width="9" height="7" patternUnits="userSpaceOnUse">
        <line x1="0" y1="7" x2="6" y2="0" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.1" />
      </pattern>
      <marker id="s54-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
      <marker id="s54-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.7" />
      </marker>
    </defs>

    {/* Beam */}
    <line x1="65" y1="72" x2="365" y2="72" stroke="currentColor" strokeWidth="5.2" />

    {/* Load P at midpoint of BC (x=265) */}
    <line x1="265" y1="22" x2="265" y2="66" stroke="#0066D6" strokeWidth="2.4" markerEnd="url(#s54-arr)" />
    <text x="275" y="34" fill="#0066D6" className="text-[14px] font-bold italic">P</text>

    {/* Support labels above */}
    <text x="65" y="54" textAnchor="middle" className="fill-current text-[13px] font-extrabold">A</text>
    <text x="165" y="54" textAnchor="middle" className="fill-current text-[13px] font-extrabold">B</text>
    <text x="365" y="54" textAnchor="middle" className="fill-current text-[13px] font-extrabold">C</text>

    {/* Pin at A */}
    <polygon points="65,75 53,95 77,95" fill="none" stroke="currentColor" strokeWidth="2" />
    <line x1="45" y1="95" x2="85" y2="95" stroke="currentColor" strokeWidth="1.8" />
    <rect x="45" y="95" width="40" height="8" fill="url(#s54-gnd)" />

    {/* Rollers at B and C */}
    {[165, 365].map((x) => (
      <g key={x}>
        <polygon points={`${x},75 ${x - 12},93 ${x + 12},93`} fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx={x - 7} cy="96.5" r="2.8" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <circle cx={x + 7} cy="96.5" r="2.8" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <line x1={x - 20} y1="100" x2={x + 20} y2="100" stroke="currentColor" strokeWidth="1.8" />
        <rect x={x - 20} y="100" width="40" height="8" fill="url(#s54-gnd)" />
      </g>
    ))}

    {/* Upward reactions R_A, R_B, R_C */}
    {[
      { x: 65, lbl: 'A' },
      { x: 165, lbl: 'B' },
      { x: 365, lbl: 'C' },
    ].map((r) => (
      <g key={r.lbl}>
        <line x1={r.x} y1="138" x2={r.x} y2="112" stroke="#0066D6" strokeWidth="1.6" markerEnd="url(#s54-arr)" />
        <text x={r.x + 8} y="132" fill="#0066D6" className="text-[11px] font-bold italic">
          R<tspan dy="2" fontSize="9" fontStyle="normal">{r.lbl}</tspan>
        </text>
      </g>
    ))}

    {/* Dimensions */}
    {[65, 165, 265, 365].map((x) => (
      <line key={x} x1={x} y1="146" x2={x} y2="164" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.45" />
    ))}
    <line x1="67" y1="155" x2="163" y2="155" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s54-dim)" markerEnd="url(#s54-dim)" />
    <line x1="167" y1="155" x2="263" y2="155" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s54-dim)" markerEnd="url(#s54-dim)" />
    <line x1="267" y1="155" x2="363" y2="155" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s54-dim)" markerEnd="url(#s54-dim)" />
    <text x="115" y="174" textAnchor="middle" className="fill-current text-[12px] font-bold">2 m</text>
    <text x="215" y="174" textAnchor="middle" className="fill-current text-[12px] font-bold">2 m</text>
    <text x="315" y="174" textAnchor="middle" className="fill-current text-[12px] font-bold">2 m</text>
  </svg>
);

/**
 * Q55 (1405 Booklet 132A, p.13): Symmetric frame ABCDE with overhangs, internal hinge at C, load P at C, spans 3|3|3|3 m, columns height 6 m.
 */
const SolidsQ55FrameDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 230"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'قاب متقارن ABCDE با دهانه‌های ۳ متری، مفصل داخلی در C، بار P و ستون‌های گیردار به ارتفاع ۶ متر'
        : 'Symmetric frame ABCDE with 3 m spans, internal hinge at C, load P, and 6 m fixed columns BF and DG'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="s55-gnd" width="9" height="7" patternUnits="userSpaceOnUse">
        <line x1="0" y1="7" x2="6" y2="0" stroke="currentColor" strokeOpacity="0.48" strokeWidth="1.1" />
      </pattern>
      <marker id="s55-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
      <marker id="s55-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.7" />
      </marker>
    </defs>

    {/* Beam ABCDE */}
    <line x1="65" y1="72" x2="345" y2="72" stroke="currentColor" strokeWidth="5" />
    {/* Columns BF and DG */}
    <line x1="135" y1="72" x2="135" y2="178" stroke="currentColor" strokeWidth="5" />
    <line x1="275" y1="72" x2="275" y2="178" stroke="currentColor" strokeWidth="5" />

    {/* Fixed bases F and G */}
    {[135, 275].map((x) => (
      <g key={x}>
        <line x1={x - 20} y1="178" x2={x + 20} y2="178" stroke="currentColor" strokeWidth="2.4" />
        <rect x={x - 20} y="178" width="40" height="10" fill="url(#s55-gnd)" />
      </g>
    ))}

    {/* Internal hinge at C */}
    <circle cx="205" cy="72" r="5.5" fill="white" stroke="#0066D6" strokeWidth="2.2" />

    {/* Load P at hinge C */}
    <line x1="205" y1="20" x2="205" y2="62" stroke="#0066D6" strokeWidth="2.4" markerEnd="url(#s55-arr)" />
    <text x="215" y="34" fill="#0066D6" className="text-[14px] font-bold italic">P</text>

    {/* Labels */}
    <text x="56" y="64" className="fill-current text-[13px] font-extrabold">A</text>
    <text x="122" y="62" className="fill-current text-[13px] font-extrabold">B</text>
    <text x="188" y="60" className="fill-current text-[13px] font-extrabold">C</text>
    <text x="281" y="62" className="fill-current text-[13px] font-extrabold">D</text>
    <text x="348" y="64" className="fill-current text-[13px] font-extrabold">E</text>
    <text x="115" y="173" className="fill-current text-[13px] font-extrabold">F</text>
    <text x="298" y="173" className="fill-current text-[13px] font-extrabold">G</text>

    {/* Height 6 m dimension */}
    <line x1="378" y1="74" x2="378" y2="176" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s55-dim)" markerEnd="url(#s55-dim)" />
    <line x1="350" y1="72" x2="386" y2="72" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.4" />
    <line x1="298" y1="178" x2="386" y2="178" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.4" />
    <text x="388" y="129" className="fill-current text-[12px] font-bold">6 m</text>

    {/* Span 3 m dimensions */}
    {[65, 135, 205, 275, 345].map((x) => (
      <line key={x} x1={x} y1="196" x2={x} y2="212" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.45" />
    ))}
    {[65, 135, 205, 275].map((x) => (
      <g key={x}>
        <line x1={x + 2} y1="204" x2={x + 68} y2="204" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#s55-dim)" markerEnd="url(#s55-dim)" />
        <text x={x + 35} y="223" textAnchor="middle" className="fill-current text-[11.5px] font-bold">3 m</text>
      </g>
    ))}
  </svg>
);

export function renderMathSolids1405Diagram(
  diagramId: string | undefined,
  fa: boolean
): React.ReactNode {
  switch (diagramId) {
    case 'm1405_q28':
      return <MathQ28WindowDiagram fa={fa} />;
    case 'm1405_q35':
      return <MathQ35GreenDiagram fa={fa} />;
    case 's1405_q41':
      return <SolidsQ41ShaftDiagram fa={fa} />;
    case 's1405_q42':
      return <SolidsQ42LSectionDiagram fa={fa} />;
    case 's1405_q43':
      return <SolidsQ43ThinWallDiagram fa={fa} />;
    case 's1405_q44':
      return <SolidsQ44PlateDiagram fa={fa} />;
    case 's1405_q45':
      return <SolidsQ45RigidBarDiagram fa={fa} />;
    case 's1405_q47':
      return <SolidsQ47ColumnsDiagram fa={fa} />;
    case 's1405_q48':
      return <SolidsQ48BeamDiagram fa={fa} />;
    case 's1405_q49':
      return <SolidsQ49BeamDiagram fa={fa} />;
    case 's1405_q50':
      return <SolidsQ50TrussDiagram fa={fa} />;
    case 's1405_q51':
      return <SolidsQ51PortalDiagram fa={fa} />;
    case 's1405_q52':
      return <SolidsQ52LFrameDiagram fa={fa} />;
    case 's1405_q53':
      return <SolidsQ53SteppedBeamDiagram fa={fa} />;
    case 's1405_q54':
      return <SolidsQ54ContinuousBeamDiagram fa={fa} />;
    case 's1405_q55':
      return <SolidsQ55FrameDiagram fa={fa} />;
    default:
      return null;
  }
}

export function getMathSolids1405OptionDiagram(
  questionId: string,
  choice: 1 | 2 | 3 | 4
): React.ReactNode {
  if (questionId === 'q_1405_48') {
    return <SolidsQ48OptionDiagram variant={choice} />;
  }
  return null;
}
