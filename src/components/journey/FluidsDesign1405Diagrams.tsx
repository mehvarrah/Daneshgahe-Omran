import React from 'react';

interface DiagramProps {
  fa: boolean;
}

/**
 * Q71 (1405 Booklet 132A, p.16): Schematic Moody diagram curves A–E (f vs Re).
 */
const FluidsQ71MoodyDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 230"
    className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'دیاگرام شماتیک مودی با منحنی‌های A تا E برحسب عدد رینولدز'
        : 'Schematic Moody diagram showing curves A (laminar) and B to E (turbulent)'
    }
    direction="ltr"
  >
    <defs>
      <marker id="f71-ax" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.8" />
      </marker>
    </defs>

    {/* Axes */}
    <line x1="56" y1="192" x2="345" y2="192" stroke="currentColor" strokeWidth="1.8" markerEnd="url(#f71-ax)" />
    <line x1="56" y1="192" x2="56" y2="24" stroke="currentColor" strokeWidth="1.8" markerEnd="url(#f71-ax)" />
    <text x="42" y="34" textAnchor="end" className="fill-current text-[14px] font-bold italic">f</text>
    <text x="348" y="196" className="fill-current text-[13px] font-bold italic">Re</text>

    {/* Laminar straight line A */}
    <line x1="78" y1="44" x2="122" y2="162" stroke="currentColor" strokeWidth="2.3" />
    <text x="72" y="54" className="fill-current text-[12px] font-extrabold">A</text>

    {/* Dashed transition boundary */}
    <line x1="128" y1="30" x2="128" y2="192" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" strokeOpacity="0.35" />

    {/* Turbulent curves B (top rough) -> C -> D -> E (smooth bottom) */}
    <path d="M128,84 C165,78 215,74 322,74" fill="none" stroke="currentColor" strokeWidth="2" />
    <text x="328" y="78" className="fill-current text-[12px] font-extrabold">B</text>

    <path d="M128,112 C168,104 220,101 322,100" fill="none" stroke="currentColor" strokeWidth="2" />
    <text x="328" y="104" className="fill-current text-[12px] font-extrabold">C</text>

    <path d="M128,136 C168,130 225,127 322,126" fill="none" stroke="currentColor" strokeWidth="2" />
    <text x="328" y="130" className="fill-current text-[12px] font-extrabold">D</text>

    <path d="M128,144 C172,158 232,169 322,175" fill="none" stroke="#0066D6" strokeWidth="2.4" />
    <text x="328" y="179" fill="#0066D6" className="text-[12px] font-extrabold">E</text>
  </svg>
);

/**
 * Q72 (1405 Booklet 132A, p.16): Siphon drawing from tank with points A, B, C, D.
 */
const FluidsQ72SiphonDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 230"
    className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'سیفون خارج‌شده از مخزن آب با نقاط A روی سطح آزاد، B و D هم‌تراز A و C در قله'
        : 'Siphon drawing from tank with points A (surface), B (rising, level with A), C (crest), D (descending, level with A)'
    }
    direction="ltr"
  >
    {/* Tank water */}
    <rect x="44" y="106" width="122" height="90" fill="#0066D6" fillOpacity="0.16" />
    <polyline points="44,68 44,196 166,196 166,68" fill="none" stroke="currentColor" strokeWidth="2.5" />
    {/* Water surface line */}
    <line x1="44" y1="106" x2="166" y2="106" stroke="#0066D6" strokeWidth="1.9" />
    <polygon points="74,106 68,97 80,97" fill="none" stroke="#0066D6" strokeWidth="1.4" />

    {/* Reference horizontal dashed line through A, B, D */}
    <line x1="166" y1="106" x2="318" y2="106" stroke="currentColor" strokeWidth="1.1" strokeDasharray="5 4" strokeOpacity="0.5" />

    {/* Siphon pipe */}
    <path
      d="M132,162 L132,68 A56,56 0 0,1 244,68 L244,186"
      fill="none"
      stroke="currentColor"
      strokeWidth="18"
      strokeLinecap="butt"
    />
    <path
      d="M132,162 L132,68 A56,56 0 0,1 244,68 L244,186"
      fill="none"
      stroke="#E5F2FF"
      strokeWidth="13"
      strokeLinecap="butt"
    />

    {/* Points A, B, C, D */}
    {[
      { x: 96, y: 106, lbl: 'A', dx: -14, dy: -8 },
      { x: 132, y: 106, lbl: 'B', dx: -22, dy: 4 },
      { x: 188, y: 12, lbl: 'C', dx: 0, dy: -3 },
      { x: 244, y: 106, lbl: 'D', dx: 18, dy: 4 },
    ].map((pt) => (
      <g key={pt.lbl}>
        <circle cx={pt.x} cy={pt.y === 12 ? 12 : pt.y} r="3.6" fill="#0066D6" stroke="white" strokeWidth="1.1" />
        <text
          x={pt.x + pt.dx}
          y={pt.y === 12 ? 29 : pt.y + pt.dy}
          textAnchor="middle"
          fill="#0066D6"
          className="text-[13px] font-extrabold"
        >
          {pt.lbl}
        </text>
      </g>
    ))}
  </svg>
);

/**
 * Q73 (1405 Booklet 132A, p.16): Pressurized pipe A1 -> nozzle -> free jet A2 impinging flat vertical plate (force F).
 */
const FluidsQ73JetDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 180"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'لوله تحت فشار A1 متصل به نازل خروجی جت A2 برخوردکننده به صفحه تخت عمودی با نیروی F'
        : 'Pressurized pipe A1 narrowing through nozzle to free jet A2 impinging flat plate held by force F'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="f73-gnd" width="8" height="8" patternUnits="userSpaceOnUse">
        <line x1="0" y1="8" x2="8" y2="0" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.1" />
      </pattern>
      <marker id="f73-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
    </defs>

    {/* Fluid inside pipe + nozzle + jet */}
    <path
      d="M40,56 L175,56 L225,74 L304,74 L304,106 L225,106 L175,124 L40,124 Z"
      fill="#0066D6"
      fillOpacity="0.16"
    />
    {/* Pipe & nozzle walls */}
    <polyline points="40,56 175,56 225,74" fill="none" stroke="currentColor" strokeWidth="2.4" />
    <polyline points="40,124 175,124 225,106" fill="none" stroke="currentColor" strokeWidth="2.4" />
    {/* Free jet edges */}
    <line x1="225" y1="74" x2="302" y2="74" stroke="#0066D6" strokeWidth="1.6" />
    <line x1="225" y1="106" x2="302" y2="106" stroke="#0066D6" strokeWidth="1.6" />

    {/* Vertical spray splash at plate */}
    <path d="M304,74 Q304,46 286,38 M304,106 Q304,134 286,142" fill="none" stroke="#0066D6" strokeWidth="1.7" />
    <line x1="234" y1="90" x2="288" y2="90" stroke="#0066D6" strokeWidth="2" markerEnd="url(#f73-arr)" />

    {/* Flat vertical plate */}
    <rect x="306" y="34" width="12" height="112" fill="url(#f73-gnd)" stroke="currentColor" strokeWidth="2.2" />

    {/* Resisting force F arrow */}
    <line x1="382" y1="90" x2="324" y2="90" stroke="#DC2626" strokeWidth="2.4" markerEnd="url(#f73-arr)" />
    <text x="389" y="95" fill="#DC2626" className="text-[14px] font-bold italic">F</text>

    {/* Labels */}
    <text x="108" y="84" textAnchor="middle" className="fill-current text-[13px] font-bold italic">P</text>
    <text x="108" y="106" textAnchor="middle" className="fill-current text-[12px] font-bold">A₁</text>
    <text x="262" y="66" textAnchor="middle" fill="#0066D6" className="text-[12px] font-bold">A₂</text>
  </svg>
);

/**
 * Q74 (1405 Booklet 132A, p.17): Combined gate hinged at A (horizontal flat length d + left semicircle diameter d), water depth d/2 above A.
 */
const FluidsQ74GateDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 215"
    className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'دریچه ترکیبی شامل صفحه افقی d و نیم‌دایره به قطر d لولاشده در A با تراز آب d/2 بالاتر از A'
        : 'Combined gate hinged at A with horizontal plate d, semicircular arc diameter d, and water at d/2 above A'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="f74-gnd" width="8" height="8" patternUnits="userSpaceOnUse">
        <line x1="0" y1="8" x2="8" y2="0" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.1" />
      </pattern>
      <marker id="f74-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.7" />
      </marker>
    </defs>

    {/* Water fill up to d/2 above A (y=98) */}
    <path d="M62,98 L98,98 A50,50 0 0,0 148,148 L62,148 Z" fill="#0066D6" fillOpacity="0.16" />
    <line x1="48" y1="98" x2="100" y2="98" stroke="#0066D6" strokeWidth="1.8" />
    <polygon points="72,98 66,89 78,89" fill="none" stroke="#0066D6" strokeWidth="1.3" />

    {/* Hatched support wall on right */}
    <path d="M248,138 L315,138 L315,152 L262,152 L262,195 L248,195 Z" fill="url(#f74-gnd)" stroke="currentColor" strokeWidth="1.4" />

    {/* Combined gate: left semicircle (center 148,98, radius 50) + flat plate (148,148 -> 248,148) */}
    <path d="M148,48 A50,50 0 0,0 148,148 L248,148" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />

    {/* Hinge A */}
    <polygon points="148,150 140,162 156,162" fill="currentColor" />
    <circle cx="148" cy="148" r="3" fill="white" />
    <text x="128" y="164" className="fill-current text-[13px] font-extrabold">A</text>

    {/* Dimensions */}
    {/* d/2 left */}
    <line x1="88" y1="100" x2="88" y2="146" stroke="#0066D6" strokeWidth="1.2" markerStart="url(#f74-dim)" markerEnd="url(#f74-dim)" />
    <text x="64" y="128" fill="#0066D6" className="text-[12px] font-bold">d/2</text>

    {/* Diameter d right of semicircle */}
    <line x1="164" y1="50" x2="164" y2="146" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#f74-dim)" markerEnd="url(#f74-dim)" />
    <text x="172" y="102" className="fill-current text-[13px] font-bold italic">d</text>

    {/* Plate length d bottom */}
    <line x1="150" y1="176" x2="246" y2="176" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#f74-dim)" markerEnd="url(#f74-dim)" />
    <text x="198" y="194" textAnchor="middle" className="fill-current text-[13px] font-bold italic">d</text>
  </svg>
);

/**
 * Q75 (1405 Booklet 132A, p.17): Mild-to-steep open channel transition with tailwater (S2 - J - S1).
 */
const FluidsQ75ChannelDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 190"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'انتقال جریان از کانال با شیب ملایم ۱ به شیب تند ۲ با عمق بالای پایاب در انتها'
        : 'Open channel flow transition from mild slope (1) to steep slope (2) with high tailwater'
    }
    direction="ltr"
  >
    {/* Channel bed */}
    <path d="M24,108 L185,120 L380,170 L380,180 L185,130 L24,118 Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.8" />
    {/* Water fill at start of 1 & high tailwater at end of 2 */}
    <path d="M24,78 L185,90 L380,140 L380,170 L185,120 L24,108 Z" fill="#0066D6" fillOpacity="0.1" />
    <rect x="342" y="96" width="38" height="74" fill="#0066D6" fillOpacity="0.22" />
    <line x1="342" y1="96" x2="380" y2="96" stroke="#0066D6" strokeWidth="1.8" />
    <polygon points="360,96 355,88 365,88" fill="none" stroke="#0066D6" strokeWidth="1.3" />

    {/* Inlet water surface */}
    <line x1="24" y1="78" x2="80" y2="82" stroke="#0066D6" strokeWidth="1.8" />
    <polygon points="48,79 43,71 53,71" fill="none" stroke="#0066D6" strokeWidth="1.3" />

    {/* Critical depth line (dotted) */}
    <polyline points="24,68 185,80 380,126" fill="none" stroke="currentColor" strokeWidth="1.3" strokeDasharray="3 4" strokeOpacity="0.7" />
    {/* Normal depth lines (dashed) */}
    <line x1="24" y1="79" x2="185" y2="91" stroke="#0066D6" strokeWidth="1.4" strokeDasharray="6 4" />
    <line x1="185" y1="104" x2="380" y2="152" stroke="#0066D6" strokeWidth="1.4" strokeDasharray="6 4" />

    {/* Channel labels */}
    <text x="108" y="142" textAnchor="middle" className="fill-current text-[14px] font-extrabold">1</text>
    <text x="275" y="170" textAnchor="middle" className="fill-current text-[14px] font-extrabold">2</text>
  </svg>
);

/**
 * Q81 (1405 Booklet 132A, p.18): 10 cm cube floating across SG=1 (6 cm) and SG=1.5 (2 cm), with 2 cm above surface and SG=2 below.
 */
const FluidsQ81BuoyancyDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 360 220"
    className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'مکعب ۱۰ سانتی‌متری شناور میان مایعات SG=1 و SG=1.5 بالای مایع SG=2'
        : '10 cm cube floating with 2 cm in air, 6 cm in SG=1, 2 cm in SG=1.5, above SG=2 layer'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="f81-cube" width="6" height="6" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="0.8" fill="currentColor" fillOpacity="0.45" />
      </pattern>
      <marker id="f81-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.7" />
      </marker>
    </defs>

    {/* Tank liquid layers */}
    {/* SG=1 (y=58 to 112) */}
    <rect x="65" y="58" width="160" height="54" fill="#0066D6" fillOpacity="0.1" />
    {/* SG=1.5 (y=112 to 152) */}
    <rect x="65" y="112" width="160" height="40" fill="#0066D6" fillOpacity="0.2" />
    {/* SG=2 (y=152 to 202) */}
    <rect x="65" y="152" width="160" height="50" fill="#0066D6" fillOpacity="0.32" />

    {/* Tank outline */}
    <polyline points="65,30 65,202 225,202 225,30" fill="none" stroke="currentColor" strokeWidth="2.4" />
    <line x1="65" y1="58" x2="225" y2="58" stroke="#0066D6" strokeWidth="1.5" />
    <line x1="65" y1="112" x2="225" y2="112" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.6" />
    <line x1="65" y1="152" x2="225" y2="152" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.6" />

    {/* Floating 10 cm cube (2 cm air: y=40..58, 6 cm SG=1: y=58..112, 2 cm SG=1.5: y=112..130) */}
    <rect x="130" y="40" width="76" height="90" fill="#64748B" fillOpacity="0.28" stroke="currentColor" strokeWidth="2" />
    <rect x="130" y="40" width="76" height="90" fill="url(#f81-cube)" />

    {/* Liquid labels */}
    <text x="76" y="88" className="fill-current text-[12px] font-bold">SG = 1</text>
    <text x="76" y="136" className="fill-current text-[12px] font-bold">SG = 1.5</text>
    <text x="76" y="182" className="fill-current text-[12px] font-bold">SG = 2</text>

    {/* Right vertical dimensions */}
    {[40, 58, 112, 130].map((y) => (
      <line key={y} x1="234" y1={y} x2="262" y2={y} stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.5" />
    ))}
    <line x1="248" y1="42" x2="248" y2="56" stroke="#0066D6" strokeWidth="1.3" markerStart="url(#f81-dim)" markerEnd="url(#f81-dim)" />
    <line x1="248" y1="60" x2="248" y2="110" stroke="#0066D6" strokeWidth="1.3" markerStart="url(#f81-dim)" markerEnd="url(#f81-dim)" />
    <line x1="248" y1="114" x2="248" y2="128" stroke="#0066D6" strokeWidth="1.3" markerStart="url(#f81-dim)" markerEnd="url(#f81-dim)" />

    <text x="270" y="53" fill="#0066D6" className="text-[12px] font-bold">2 cm</text>
    <text x="270" y="89" fill="#0066D6" className="text-[12px] font-bold">6 cm</text>
    <text x="270" y="125" fill="#0066D6" className="text-[12px] font-bold">2 cm</text>
  </svg>
);

/**
 * Q84 (1405 Booklet 132A, p.19): Pipe nozzle + U-tube manometer (SG=5, H) connecting static tap to Pitot tube facing jet V2.
 */
const FluidsQ84ManometerDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 220"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'لوله و نازل متصل به مانومتر U شکل (SG=5، ارتفاع H) بین فشار استاتیک لوله و لوله پیتو مقابل جت V2'
        : 'Pipe nozzle with U-tube manometer (SG=5, H) between static wall tap and stagnation tube facing jet V2'
    }
    direction="ltr"
  >
    <defs>
      <marker id="f84-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
    </defs>

    {/* Pipe + nozzle */}
    <path d="M24,36 L195,36 Q220,36 240,52 L288,52 L288,78 L240,78 Q220,94 195,94 L24,94 Z" fill="#0066D6" fillOpacity="0.14" />
    <path d="M24,36 L195,36 Q220,36 240,52 L288,52" fill="none" stroke="currentColor" strokeWidth="2.3" />
    <path d="M24,94 L72,94 M84,94 L195,94 Q220,94 240,78 L288,78" fill="none" stroke="currentColor" strokeWidth="2.3" />

    {/* Uniform velocity profile V1 */}
    <line x1="24" y1="36" x2="24" y2="94" stroke="currentColor" strokeWidth="1.3" />
    {[45, 57, 69, 81].map((y) => (
      <line key={y} x1="24" y1={y} x2="54" y2={y} stroke="#0066D6" strokeWidth="1.4" markerEnd="url(#f84-arr)" />
    ))}
    <text x="61" y="70" fill="#0066D6" className="text-[12px] font-bold italic">V₁</text>
    <text x="128" y="64" textAnchor="middle" className="fill-current text-[12px] font-bold">Water</text>

    {/* Jet V2 */}
    <line x1="296" y1="65" x2="365" y2="65" stroke="#0066D6" strokeWidth="2.1" markerEnd="url(#f84-arr)" />
    <text x="372" y="69" fill="#0066D6" className="text-[13px] font-bold italic">V₂</text>

    {/* U-tube manometer */}
    <path d="M78,94 L78,180 L306,180 L306,65 L288,65" fill="none" stroke="currentColor" strokeWidth="11" strokeLinejoin="round" />
    <path d="M78,94 L78,180 L306,180 L306,65 L288,65" fill="none" stroke="#E5F2FF" strokeWidth="7" strokeLinejoin="round" />

    {/* Heavy manometer fluid (SG=5): higher on left, lower on right */}
    <path d="M78,136 L78,180 L306,180 L306,162" fill="none" stroke="#1E3A5F" strokeWidth="7" strokeLinejoin="round" />

    {/* Height difference H */}
    <line x1="100" y1="136" x2="294" y2="136" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.55" />
    <line x1="262" y1="136" x2="262" y2="162" stroke="#0066D6" strokeWidth="1.5" />
    <line x1="254" y1="136" x2="270" y2="136" stroke="#0066D6" strokeWidth="1.1" />
    <line x1="254" y1="162" x2="296" y2="162" stroke="#0066D6" strokeWidth="1.1" />
    <text x="272" y="153" fill="#0066D6" className="text-[13px] font-bold italic">H</text>

    <text x="192" y="206" textAnchor="middle" className="fill-current text-[12px] font-bold">SG = 5</text>
  </svg>
);

/**
 * Q85 (1405 Booklet 132A, p.19): Control-volume junction box with 2 equal inlets (right horizontal V, top-left 60° V) and 1 left outlet.
 */
const FluidsQ85ControlVolumeDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 360 225"
    className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'جعبه حجم کنترل با دو ورودی هم‌مقطع با سرعت V و یک خروجی افقی سمت چپ'
        : 'Control volume junction with horizontal right inlet V, 60-degree top-left inlet V, and horizontal left outlet'
    }
    direction="ltr"
  >
    <defs>
      <marker id="f85-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
    </defs>

    {/* Box body */}
    <path
      d="M115,96 L152,96 L138,70 L166,56 L186,96 L225,96 L225,134 L250,134 L250,162 L225,162 L225,180 L115,180 L115,162 L85,162 L85,134 L115,134 Z"
      fill="#0066D6"
      fillOpacity="0.09"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />

    {/* Right inlet V pointing left */}
    <line x1="305" y1="148" x2="255" y2="148" stroke="#0066D6" strokeWidth="2.3" markerEnd="url(#f85-arr)" />
    <text x="313" y="152" fill="#0066D6" className="text-[14px] font-bold italic">V</text>

    {/* Left outlet pointing left */}
    <line x1="80" y1="148" x2="34" y2="148" stroke="currentColor" strokeWidth="2.2" markerEnd="url(#f85-arr)" />

    {/* Top-left angled inlet V (60 deg to horizontal) pointing down-right into box */}
    <line x1="120" y1="26" x2="148" y2="62" stroke="#0066D6" strokeWidth="2.3" markerEnd="url(#f85-arr)" />
    <text x="108" y="25" fill="#0066D6" className="text-[14px] font-bold italic">V</text>
    {/* Horizontal reference + 60° arc */}
    <line x1="78" y1="96" x2="128" y2="96" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.6" />
    <path d="M126,96 A26,26 0 0,1 139,73" fill="none" stroke="currentColor" strokeWidth="1.2" />
    <text x="104" y="88" className="fill-current text-[11.5px] font-bold">60°</text>

    {/* Axes inside box */}
    <line x1="168" y1="158" x2="206" y2="158" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#f85-arr)" />
    <line x1="168" y1="158" x2="168" y2="124" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#f85-arr)" />
    <text x="208" y="162" className="fill-current text-[11.5px] font-bold italic">x</text>
    <text x="156" y="128" className="fill-current text-[11.5px] font-bold italic">y</text>
  </svg>
);

/**
 * Q86 (1405 Booklet 132A, p.19): Rigid top beam ABCD (5m | 3m | 4m) with columns BE (L, EI, fixed E) and CF (2L, 2EI, pinned F).
 */
const DesignQ86FrameDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 220"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'سازه با تیر صلب ABCD و دو ستون BE گیردار و CF مفصلی'
        : 'Frame with rigid top beam ABCD (5 m, 3 m, 4 m), column BE (L, EI fixed), and column CF (2L, 2EI pinned)'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="d86-gnd" width="9" height="7" patternUnits="userSpaceOnUse">
        <line x1="0" y1="7" x2="6" y2="0" stroke="currentColor" strokeOpacity="0.48" strokeWidth="1.1" />
      </pattern>
    </defs>

    {/* Rigid beam ABCD */}
    <line x1="48" y1="62" x2="382" y2="62" stroke="#0066D6" strokeWidth="6.5" />
    <text x="115" y="50" textAnchor="middle" className="fill-current text-[11px] font-bold">
      {fa ? 'صلب' : 'Rigid'}
    </text>
    <text x="218" y="50" textAnchor="middle" className="fill-current text-[11px] font-bold">
      {fa ? 'صلب' : 'Rigid'}
    </text>
    <text x="320" y="50" textAnchor="middle" className="fill-current text-[11px] font-bold">
      {fa ? 'صلب' : 'Rigid'}
    </text>

    {/* End supports A (pin) and D (pin) */}
    {[48, 382].map((x) => (
      <g key={x}>
        <polygon points={`${x},66 ${x - 10},82 ${x + 10},82`} fill="none" stroke="currentColor" strokeWidth="1.9" />
        <line x1={x - 16} y1="82" x2={x + 16} y2="82" stroke="currentColor" strokeWidth="1.8" />
        <rect x={x - 16} y="82" width="32" height="7" fill="url(#d86-gnd)" />
      </g>
    ))}

    {/* Column BE (x=180, length L -> y=62..136, fixed E) */}
    <line x1="180" y1="64" x2="180" y2="136" stroke="currentColor" strokeWidth="4.2" />
    <line x1="162" y1="136" x2="198" y2="136" stroke="currentColor" strokeWidth="2.3" />
    <rect x="162" y="136" width="36" height="9" fill="url(#d86-gnd)" />
    <text x="166" y="106" textAnchor="end" className="fill-current text-[12px] font-bold">L, EI</text>

    {/* Column CF (x=256, length 2L -> y=62..192, pin F) */}
    <line x1="256" y1="64" x2="256" y2="192" stroke="currentColor" strokeWidth="4.8" />
    <polygon points="256,192 246,208 266,208" fill="none" stroke="currentColor" strokeWidth="1.9" />
    <line x1="240" y1="208" x2="272" y2="208" stroke="currentColor" strokeWidth="1.8" />
    <rect x="240" y="208" width="32" height="7" fill="url(#d86-gnd)" />
    <text x="270" y="136" className="fill-current text-[12px] font-bold">2L, 2EI</text>

    {/* Joint Labels */}
    <text x="48" y="46" textAnchor="middle" className="fill-current text-[13px] font-extrabold">A</text>
    <text x="180" y="46" textAnchor="middle" className="fill-current text-[13px] font-extrabold">B</text>
    <text x="256" y="46" textAnchor="middle" className="fill-current text-[13px] font-extrabold">C</text>
    <text x="382" y="46" textAnchor="middle" className="fill-current text-[13px] font-extrabold">D</text>
    <text x="154" y="138" className="fill-current text-[12px] font-extrabold">E</text>
    <text x="276" y="200" className="fill-current text-[12px] font-extrabold">F</text>

    {/* Span labels */}
    <text x="114" y="84" textAnchor="middle" className="fill-current text-[12px] font-bold">5 m</text>
    <text x="218" y="84" textAnchor="middle" className="fill-current text-[12px] font-bold">3 m</text>
    <text x="319" y="84" textAnchor="middle" className="fill-current text-[12px] font-bold">4 m</text>
  </svg>
);

/**
 * Q89 (1405 Booklet 132A, p.20): Two fixed-fixed beams (الف: point load P at midpoint, ب: uniform load q).
 */
const DesignQ89BeamsDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 140"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'دو تیر دو سر گیردار الف (بار متمرکز P در وسط) و ب (بار گسترده q)'
        : 'Two fixed-fixed beams (a) point load P at midspan and (b) uniform load q'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="d89-gnd" width="8" height="7" patternUnits="userSpaceOnUse">
        <line x1="0" y1="7" x2="6" y2="0" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.1" />
      </pattern>
      <marker id="d89-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
    </defs>

    {/* Beam (a) */}
    <g>
      <rect x="28" y="42" width="10" height="44" fill="url(#d89-gnd)" />
      <line x1="38" y1="42" x2="38" y2="86" stroke="currentColor" strokeWidth="2.4" />
      <rect x="180" y="42" width="10" height="44" fill="url(#d89-gnd)" />
      <line x1="180" y1="42" x2="180" y2="86" stroke="currentColor" strokeWidth="2.4" />
      <line x1="38" y1="64" x2="180" y2="64" stroke="currentColor" strokeWidth="4.6" />
      <line x1="109" y1="24" x2="109" y2="59" stroke="#0066D6" strokeWidth="2.3" markerEnd="url(#d89-arr)" />
      <text x="109" y="18" textAnchor="middle" fill="#0066D6" className="text-[12px] font-bold">P</text>
      <text x="109" y="88" textAnchor="middle" className="fill-current text-[12px] font-bold">EI, L</text>
      <text x="109" y="118" textAnchor="middle" fill="#0066D6" className="text-[13px] font-extrabold">
        {fa ? '(الف)' : '(a)'}
      </text>
    </g>

    {/* Beam (b) */}
    <g>
      <rect x="236" y="42" width="10" height="44" fill="url(#d89-gnd)" />
      <line x1="246" y1="42" x2="246" y2="86" stroke="currentColor" strokeWidth="2.4" />
      <rect x="388" y="42" width="10" height="44" fill="url(#d89-gnd)" />
      <line x1="388" y1="42" x2="388" y2="86" stroke="currentColor" strokeWidth="2.4" />
      <line x1="246" y1="64" x2="388" y2="64" stroke="currentColor" strokeWidth="4.6" />
      <line x1="246" y1="36" x2="388" y2="36" stroke="#0066D6" strokeWidth="1.6" />
      {[254, 272, 290, 308, 326, 344, 362, 380].map((x) => (
        <line key={x} x1={x} y1="36" x2={x} y2="59" stroke="#0066D6" strokeWidth="1.4" markerEnd="url(#d89-arr)" />
      ))}
      <text x="317" y="26" textAnchor="middle" fill="#0066D6" className="text-[12px] font-bold italic">q</text>
      <text x="317" y="88" textAnchor="middle" className="fill-current text-[12px] font-bold">EI, L</text>
      <text x="317" y="118" textAnchor="middle" fill="#0066D6" className="text-[13px] font-extrabold">
        {fa ? '(ب)' : '(b)'}
      </text>
    </g>
  </svg>
);

/**
 * Q93 (1405 Booklet 132A, p.20): Buckling frames (الف) portal with rigid beam & hinge, (ب) symmetric T-frame with two hinges.
 */
const DesignQ93BucklingDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 205"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'قاب‌های کمانشی الف و ب با اعضای صلب و مفاصل داخلی'
        : 'Buckling frames (a) portal frame with rigid beam and top-left hinge, and (b) symmetric T-frame with two hinges'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="d93-gnd" width="8" height="7" patternUnits="userSpaceOnUse">
        <line x1="0" y1="7" x2="6" y2="0" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.1" />
      </pattern>
      <marker id="d93-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
    </defs>

    {/* Frame (a) */}
    <g>
      {/* Rigid left col + top beam */}
      <line x1="56" y1="150" x2="56" y2="62" stroke="#0066D6" strokeWidth="6" />
      <line x1="56" y1="62" x2="148" y2="62" stroke="#0066D6" strokeWidth="6" />
      {/* Right elastic col EI */}
      <line x1="148" y1="62" x2="148" y2="150" stroke="currentColor" strokeWidth="3.6" />
      {/* Internal hinge top-left */}
      <circle cx="56" cy="62" r="5" fill="white" stroke="currentColor" strokeWidth="2" />
      {/* Fixed bases */}
      {[56, 148].map((x) => (
        <g key={x}>
          <line x1={x - 16} y1="150" x2={x + 16} y2="150" stroke="currentColor" strokeWidth="2.2" />
          <rect x={x - 16} y="150" width="32" height="8" fill="url(#d93-gnd)" />
        </g>
      ))}
      {/* Load Pcr */}
      <line x1="148" y1="22" x2="148" y2="56" stroke="#0066D6" strokeWidth="2.3" markerEnd="url(#d93-arr)" />
      <text x="156" y="34" fill="#0066D6" className="text-[12px] font-bold italic">Pcr</text>
      <text x="102" y="52" textAnchor="middle" className="fill-current text-[11px] font-bold">{fa ? 'صلب' : 'Rigid'}</text>
      <text x="68" y="110" className="fill-current text-[11px] font-bold">h</text>
      <text x="156" y="110" className="fill-current text-[11.5px] font-bold">EI</text>
      <text x="102" y="186" textAnchor="middle" fill="#0066D6" className="text-[13px] font-extrabold">
        {fa ? '(الف)' : '(a)'}
      </text>
    </g>

    {/* Frame (b) */}
    <g>
      {/* Horizontal rigid beams with hinges */}
      <line x1="215" y1="68" x2="405" y2="68" stroke="#0066D6" strokeWidth="5.5" />
      {/* Internal hinges at L/2 from center */}
      <circle cx="272" cy="68" r="5" fill="white" stroke="currentColor" strokeWidth="2" />
      <circle cx="348" cy="68" r="5" fill="white" stroke="currentColor" strokeWidth="2" />

      {/* Outer roller supports */}
      {[215, 405].map((x) => (
        <g key={x}>
          <polygon points={`${x},71 ${x - 9},86 ${x + 9},86`} fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx={x - 5} cy="89" r="2.4" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <circle cx={x + 5} cy="89" r="2.4" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <line x1={x - 14} y1="92" x2={x + 14} y2="92" stroke="currentColor" strokeWidth="1.5" />
        </g>
      ))}

      {/* Central column EI */}
      <line x1="310" y1="68" x2="310" y2="150" stroke="currentColor" strokeWidth="3.8" />
      <line x1="292" y1="150" x2="328" y2="150" stroke="currentColor" strokeWidth="2.2" />
      <rect x="292" y="150" width="36" height="8" fill="url(#d93-gnd)" />

      {/* Load Pcr */}
      <line x1="310" y1="22" x2="310" y2="62" stroke="#0066D6" strokeWidth="2.3" markerEnd="url(#d93-arr)" />
      <text x="319" y="34" fill="#0066D6" className="text-[12px] font-bold italic">Pcr</text>
      <text x="298" y="114" textAnchor="end" className="fill-current text-[11px] font-bold">h</text>
      <text x="318" y="114" className="fill-current text-[11.5px] font-bold">EI</text>
      <text x="310" y="186" textAnchor="middle" fill="#0066D6" className="text-[13px] font-extrabold">
        {fa ? '(ب)' : '(b)'}
      </text>
    </g>
  </svg>
);

/**
 * Q96 (1405 Booklet 132A, p.21): RC column lap splice above floor beam under Pu, Mu, Vu.
 */
const DesignQ96SpliceDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 360 230"
    className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'ستون بتن آرمه با وصله پوششی آرماتورهای طولی بالای تیر طبقه'
        : 'RC column lap splice zone directly above floor beam under Pu, Vu, Mu'
    }
    direction="ltr"
  >
    <defs>
      <marker id="d96-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
      <marker id="d96-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="#DC2626" />
      </marker>
    </defs>

    {/* Floor beam + column concrete */}
    <path
      d="M52,162 L138,162 L138,52 L222,52 L222,162 L308,162 L308,198 L52,198 Z"
      fill="#8AA3B8"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="2.1"
    />

    {/* Lower dowel bars */}
    <line x1="154" y1="198" x2="154" y2="96" stroke="currentColor" strokeWidth="3.2" />
    <line x1="206" y1="198" x2="206" y2="96" stroke="currentColor" strokeWidth="3.2" />
    {/* Upper column bars overlapping */}
    <line x1="162" y1="162" x2="162" y2="52" stroke="#0066D6" strokeWidth="3.2" />
    <line x1="198" y1="162" x2="198" y2="52" stroke="#0066D6" strokeWidth="3.2" />

    {/* Lap splice dimension */}
    <line x1="112" y1="98" x2="112" y2="160" stroke="#DC2626" strokeWidth="1.6" markerStart="url(#d96-dim)" markerEnd="url(#d96-dim)" />
    <line x1="104" y1="96" x2="148" y2="96" stroke="#DC2626" strokeWidth="1" strokeDasharray="3 2" />
    <line x1="104" y1="162" x2="148" y2="162" stroke="#DC2626" strokeWidth="1" strokeDasharray="3 2" />
    <text x="98" y="133" textAnchor="end" fill="#DC2626" className="text-[12px] font-bold">
      {fa ? 'طول وصله' : 'Splice len.'}
    </text>

    {/* Applied loads Pu, Vu, Mu */}
    <line x1="180" y1="14" x2="180" y2="48" stroke="#0066D6" strokeWidth="2.2" markerEnd="url(#d96-arr)" />
    <text x="188" y="24" fill="#0066D6" className="text-[12px] font-bold italic">Pᵤ</text>
    <line x1="102" y1="54" x2="132" y2="54" stroke="#0066D6" strokeWidth="2" markerEnd="url(#d96-arr)" />
    <text x="94" y="57" textAnchor="end" fill="#0066D6" className="text-[12px] font-bold italic">Vᵤ</text>
    <path d="M228,44 A22,22 0 0,1 248,68" fill="none" stroke="#0066D6" strokeWidth="2" markerEnd="url(#d96-arr)" />
    <text x="252" y="62" fill="#0066D6" className="text-[12px] font-bold italic">Mᵤ</text>

    <text x="268" y="185" textAnchor="middle" className="fill-current text-[11.5px] font-bold">
      {fa ? 'تیر طبقه' : 'Floor beam'}
    </text>
    <text x="252" y="114" className="fill-current text-[11.5px] font-bold">
      {fa ? 'ستون' : 'Column'}
    </text>
  </svg>
);

/**
 * Q97 (1405 Booklet 132A, p.22): Square RC section 400×400 mm, closed stirrup centerline 300×300 mm, Φ12@100.
 */
const DesignQ97TorsionDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 360 220"
    className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'مقطع مربع بتن آرمه ۴۰۰ در ۴۰۰ میلی‌متر با خاموت بسته ۳۰۰ در ۳۰۰ میلی‌متر'
        : '400x400 mm RC beam cross-section with 300x300 mm closed stirrup centerline Φ12@100'
    }
    direction="ltr"
  >
    <defs>
      <marker id="d97-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.7" />
      </marker>
    </defs>

    {/* Outer concrete 400x400 */}
    <rect x="92" y="34" width="136" height="136" fill="#8AA3B8" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.4" />
    {/* Closed stirrup 300x300 */}
    <rect x="109" y="51" width="102" height="102" rx="8" fill="none" stroke="#0066D6" strokeWidth="2.4" />

    {/* 8 longitudinal bars */}
    {[
      [118, 60], [160, 60], [202, 60],
      [118, 102], [202, 102],
      [118, 144], [160, 144], [202, 144],
    ].map(([cx, cy]) => (
      <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4.5" fill="currentColor" />
    ))}

    {/* Outer 400 dims */}
    <line x1="70" y1="36" x2="70" y2="168" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#d97-dim)" markerEnd="url(#d97-dim)" />
    <text x="62" y="106" textAnchor="end" className="fill-current text-[12px] font-bold">400</text>
    <line x1="94" y1="190" x2="226" y2="190" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#d97-dim)" markerEnd="url(#d97-dim)" />
    <text x="160" y="208" textAnchor="middle" className="fill-current text-[12px] font-bold">400</text>

    {/* Inner 300 dims */}
    <line x1="111" y1="18" x2="209" y2="18" stroke="#0066D6" strokeWidth="1.2" markerStart="url(#d97-dim)" markerEnd="url(#d97-dim)" />
    <text x="160" y="13" textAnchor="middle" fill="#0066D6" className="text-[11.5px] font-bold">300</text>
    <line x1="242" y1="53" x2="242" y2="151" stroke="#0066D6" strokeWidth="1.2" markerStart="url(#d97-dim)" markerEnd="url(#d97-dim)" />
    <text x="250" y="106" fill="#0066D6" className="text-[11.5px] font-bold">300</text>

    {/* Stirrup callout */}
    <line x1="211" y1="74" x2="262" y2="56" stroke="#0066D6" strokeWidth="1.2" />
    <text x="267" y="59" fill="#0066D6" className="text-[12.5px] font-bold">Φ12@100</text>
  </svg>
);

/**
 * Q98 (1405 Booklet 132A, p.22): Two cantilever beams A (4000, Vu=200 kN) and B (l=?, Vu=?).
 */
const DesignQ98CantileversDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 205"
    className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'دو تیر طره‌ای A (طول ۴۰۰۰ و برش ۲۰۰ کیلونیوتن) و B (طول و برش مجهول)'
        : 'Two cantilever beams A (4000 mm, Vu=200 kN) and B (l=?, Vu=?)'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="d98-gnd" width="8" height="7" patternUnits="userSpaceOnUse">
        <line x1="0" y1="7" x2="6" y2="0" stroke="currentColor" strokeOpacity="0.48" strokeWidth="1.1" />
      </pattern>
      <marker id="d98-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
      <marker id="d98-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.7" />
      </marker>
    </defs>

    {/* Cantilever A */}
    <g>
      <text x="58" y="54" className="fill-current text-[14px] font-extrabold">A)</text>
      <rect x="82" y="28" width="10" height="44" fill="url(#d98-gnd)" />
      <line x1="92" y1="28" x2="92" y2="72" stroke="currentColor" strokeWidth="2.4" />
      <rect x="92" y="42" width="180" height="16" fill="#8AA3B8" fillOpacity="0.22" stroke="currentColor" strokeWidth="2" />
      <line x1="272" y1="14" x2="272" y2="39" stroke="#0066D6" strokeWidth="2.3" markerEnd="url(#d98-arr)" />
      <text x="281" y="24" fill="#0066D6" className="text-[12.5px] font-bold">Vᵤ = 200 kN</text>
      <line x1="94" y1="74" x2="270" y2="74" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#d98-dim)" markerEnd="url(#d98-dim)" />
      <text x="182" y="90" textAnchor="middle" className="fill-current text-[12px] font-bold">4000</text>
    </g>

    {/* Cantilever B */}
    <g>
      <text x="58" y="150" className="fill-current text-[14px] font-extrabold">B)</text>
      <rect x="82" y="124" width="10" height="44" fill="url(#d98-gnd)" />
      <line x1="92" y1="124" x2="92" y2="168" stroke="currentColor" strokeWidth="2.4" />
      <rect x="92" y="138" width="140" height="16" fill="#8AA3B8" fillOpacity="0.22" stroke="currentColor" strokeWidth="2" />
      <line x1="232" y1="110" x2="232" y2="135" stroke="#DC2626" strokeWidth="2.3" markerEnd="url(#d98-arr)" />
      <text x="242" y="120" fill="#DC2626" className="text-[12.5px] font-bold">Vᵤ = ?</text>
      <line x1="94" y1="170" x2="230" y2="170" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#d98-dim)" markerEnd="url(#d98-dim)" />
      <text x="162" y="186" textAnchor="middle" className="fill-current text-[12px] font-bold italic">l = ?</text>
    </g>
  </svg>
);

/**
 * Q99 (1405 Booklet 132A, p.22): Combined actions 3D schematic (الف) + T-beam rebar arrangement A, B, C, D (ب).
 */
const DesignQ99DeepBeamDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 225"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'تیر تحت اثر توأم محوری، برش، خمش و پیچش (الف) و چیدمان آرماتورهای A، B، C، D در مقطع T شکل (ب)'
        : 'Combined axial/shear/bending/torsion actions (a) and T-beam rebar arrangement A, B, C, D (b)'
    }
    direction="ltr"
  >
    <defs>
      <marker id="d99-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
    </defs>

    {/* (a) 3D prism with Pu, Vu, Mu, Tu */}
    <g>
      <polygon points="36,112 96,74 176,102 116,144" fill="#8AA3B8" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.9" />
      <polygon points="36,112 116,144 116,178 36,146" fill="#8AA3B8" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.9" />
      <polygon points="116,144 176,102 176,136 116,178" fill="#8AA3B8" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.9" />

      {/* Pu */}
      <line x1="150" y1="138" x2="184" y2="114" stroke="#0066D6" strokeWidth="1.8" markerEnd="url(#d99-arr)" />
      <text x="186" y="114" fill="#0066D6" className="text-[11px] font-bold">Pᵤ</text>
      {/* Vu */}
      <line x1="142" y1="106" x2="142" y2="152" stroke="#DC2626" strokeWidth="1.9" markerEnd="url(#d99-arr)" />
      <text x="128" y="156" fill="#DC2626" className="text-[11px] font-bold">Vᵤ</text>
      {/* Tu curved arrow */}
      <path d="M98,108 A22,30 0 0,1 130,148" fill="none" stroke="#0066D6" strokeWidth="1.8" markerEnd="url(#d99-arr)" />
      <text x="86" y="146" fill="#0066D6" className="text-[11px] font-bold">Tᵤ</text>

      <text x="108" y="210" textAnchor="middle" fill="#0066D6" className="text-[13px] font-extrabold">
        {fa ? '(الف)' : '(a)'}
      </text>
    </g>

    {/* (b) T-beam cross section h=1200 */}
    <g>
      {/* T-beam concrete outline */}
      <path
        d="M236,36 L402,36 L402,68 L354,68 L354,174 L284,174 L284,68 L236,68 Z"
        fill="#8AA3B8"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="2.1"
      />
      {/* Closed outer stirrup */}
      <rect x="292" y="44" width="54" height="122" rx="4" fill="none" stroke="#0066D6" strokeWidth="1.8" />
      {/* Inner vertical stirrup leg D */}
      <line x1="319" y1="48" x2="319" y2="162" stroke="#DC2626" strokeWidth="1.8" strokeDasharray="5 3" />

      {/* Top bars A */}
      {[297, 319, 341].map((x) => (
        <circle key={x} cx={x} cy="49" r="3" fill="currentColor" />
      ))}
      <text x="319" y="61" textAnchor="middle" className="fill-current text-[10px] font-extrabold">A</text>

      {/* Side bars B */}
      {[80, 108, 136].map((y) => (
        <g key={y}>
          <circle cx="297" cy={y} r="2.6" fill="currentColor" />
          <circle cx="341" cy={y} r="2.6" fill="currentColor" />
        </g>
      ))}
      <text x="303" y="111" className="fill-current text-[10px] font-extrabold">B</text>
      <text x="331" y="111" className="fill-current text-[10px] font-extrabold">B</text>

      {/* Inner leg D label */}
      <text x="323" y="88" fill="#DC2626" className="text-[10.5px] font-extrabold">D</text>
      <text x="323" y="138" fill="#DC2626" className="text-[10.5px] font-extrabold">D</text>

      {/* Bottom bars C */}
      {[298, 312, 326, 340].map((x) => (
        <circle key={x} cx={x} cy="161" r="3" fill="currentColor" />
      ))}
      <text x="319" y="155" textAnchor="middle" className="fill-current text-[10px] font-extrabold">C</text>

      {/* Height 1200 */}
      <line x1="224" y1="36" x2="224" y2="174" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.65" />
      <text x="220" y="110" textAnchor="end" className="fill-current text-[11px] font-bold">1200</text>

      <text x="319" y="210" textAnchor="middle" fill="#0066D6" className="text-[13px] font-extrabold">
        {fa ? '(ب)' : '(b)'}
      </text>
    </g>
  </svg>
);

/**
 * Q100 (1405 Booklet 132A, p.23): RC beam section 300×760 mm, d=700 mm, top 3Φ28, bottom 3Φ16, moment Mn.
 */
const DesignQ100BeamSectionDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 360 245"
    className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'مقطع تیر بتن آرمه ۳۰۰ در ۷۶۰ میلی‌متر با عمق مؤثر ۷۰۰ میلی‌متر و آرماتورهای ۳Φ۲۸ و ۳Φ۱۶'
        : 'RC beam section 300x760 mm (d=700 mm) with 3Φ28 top bars and 3Φ16 bottom bars'
    }
    direction="ltr"
  >
    <defs>
      <marker id="d100-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
      <marker id="d100-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.7" />
      </marker>
    </defs>

    {/* Concrete section (b=300 -> 108px, h=760 -> 170px) */}
    <rect x="122" y="28" width="108" height="170" fill="#8AA3B8" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.4" />

    {/* Top bars 3Φ28 */}
    {[144, 176, 208].map((x) => (
      <circle key={x} cx={x} cy="48" r="5.5" fill="none" stroke="currentColor" strokeWidth="2.1" />
    ))}
    <text x="176" y="70" textAnchor="middle" className="fill-current text-[12px] font-bold">3Φ28</text>

    {/* Bottom bars 3Φ16 */}
    {[144, 176, 208].map((x) => (
      <circle key={x} cx={x} cy="178" r="4" fill="none" stroke="#0066D6" strokeWidth="2" />
    ))}
    <text x="176" y="165" textAnchor="middle" fill="#0066D6" className="text-[12px] font-bold">3Φ16</text>

    {/* Dashed centroid line to left dim d=700 */}
    <line x1="88" y1="178" x2="212" y2="178" stroke="#0066D6" strokeWidth="1.2" strokeDasharray="4 3" strokeOpacity="0.6" />
    <line x1="94" y1="30" x2="94" y2="176" stroke="#0066D6" strokeWidth="1.2" markerStart="url(#d100-dim)" markerEnd="url(#d100-dim)" />
    <line x1="86" y1="28" x2="118" y2="28" stroke="currentColor" strokeWidth="1" strokeOpacity="0.4" />
    <text x="86" y="108" textAnchor="end" fill="#0066D6" className="text-[12px] font-bold">700</text>

    {/* Total height h=760 on right */}
    <line x1="252" y1="30" x2="252" y2="196" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#d100-dim)" markerEnd="url(#d100-dim)" />
    <line x1="234" y1="28" x2="258" y2="28" stroke="currentColor" strokeWidth="1" strokeOpacity="0.4" />
    <line x1="234" y1="198" x2="258" y2="198" stroke="currentColor" strokeWidth="1" strokeOpacity="0.4" />
    <text x="260" y="118" className="fill-current text-[12px] font-bold">760</text>

    {/* Width b=300 on bottom */}
    <line x1="124" y1="214" x2="228" y2="214" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" markerStart="url(#d100-dim)" markerEnd="url(#d100-dim)" />
    <text x="176" y="232" textAnchor="middle" className="fill-current text-[12px] font-bold">300</text>

    {/* Moment Mn curved arrow on right */}
    <path d="M294,76 A40,60 0 0,1 294,166" fill="none" stroke="#0066D6" strokeWidth="2.1" markerEnd="url(#d100-arr)" />
    <text x="322" y="122" fill="#0066D6" className="text-[13px] font-bold italic">Mₙ</text>
  </svg>
);

export function renderFluidsDesign1405Diagram(
  diagramId: string | undefined,
  fa: boolean
): React.ReactNode {
  switch (diagramId) {
    case 'f1405_q71':
      return <FluidsQ71MoodyDiagram fa={fa} />;
    case 'f1405_q72':
      return <FluidsQ72SiphonDiagram fa={fa} />;
    case 'f1405_q73':
      return <FluidsQ73JetDiagram fa={fa} />;
    case 'f1405_q74':
      return <FluidsQ74GateDiagram fa={fa} />;
    case 'f1405_q75':
      return <FluidsQ75ChannelDiagram fa={fa} />;
    case 'f1405_q81':
      return <FluidsQ81BuoyancyDiagram fa={fa} />;
    case 'f1405_q84':
      return <FluidsQ84ManometerDiagram fa={fa} />;
    case 'f1405_q85':
      return <FluidsQ85ControlVolumeDiagram fa={fa} />;
    case 'd1405_q86':
      return <DesignQ86FrameDiagram fa={fa} />;
    case 'd1405_q89':
      return <DesignQ89BeamsDiagram fa={fa} />;
    case 'd1405_q93':
      return <DesignQ93BucklingDiagram fa={fa} />;
    case 'd1405_q96':
      return <DesignQ96SpliceDiagram fa={fa} />;
    case 'd1405_q97':
      return <DesignQ97TorsionDiagram fa={fa} />;
    case 'd1405_q98':
      return <DesignQ98CantileversDiagram fa={fa} />;
    case 'd1405_q99':
      return <DesignQ99DeepBeamDiagram fa={fa} />;
    case 'd1405_q100':
      return <DesignQ100BeamSectionDiagram fa={fa} />;
    default:
      return null;
  }
}
