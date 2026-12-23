import React from 'react';

interface DiagramProps {
  fa: boolean;
}

/**
 * Q58 (1405 Booklet 132A, p.13): Cantilever retaining wall with uniform surcharge q.
 * Dimensions: stem height 5 m, stem thickness 0.5 m, base width 4 m, base thickness 0.5 m.
 * Soil properties: φ = 30°, c = 10 kPa, γ = 20 kN/m³. Point A at top back of stem (z = 0).
 */
export const GeotechQ58WallDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 460 280"
    className="mx-auto h-auto w-full max-w-[460px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'دیوار حائل طره‌ای به ارتفاع ۵ متر و عرض پی ۴ متر تحت سربار گسترده q'
        : 'Cantilever retaining wall: 5 m stem, 0.5 m thickness, 4 m base width under surcharge q'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="g58-conc" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="8" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.4" />
      </pattern>
      <pattern id="g58-soil" width="14" height="14" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="4" r="0.9" fill="#8C6D46" fillOpacity="0.35" />
        <circle cx="10" cy="10" r="0.8" fill="#8C6D46" fillOpacity="0.28" />
      </pattern>
      <pattern id="g58-gnd" width="10" height="8" patternUnits="userSpaceOnUse">
        <line x1="0" y1="8" x2="7" y2="0" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.1" />
      </pattern>
      <marker id="g58-arr-blue" viewBox="0 0 8 8" refX="4" refY="7" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1,1 L4,7 L7,1" fill="none" stroke="#0066D6" strokeWidth="1.5" />
      </marker>
      <marker id="g58-arr-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.7" />
      </marker>
    </defs>

    {/* Backfill soil region */}
    <rect x="190" y="64" width="228" height="156" fill="#D9C3A3" fillOpacity="0.22" />
    <rect x="190" y="64" width="228" height="156" fill="url(#g58-soil)" />

    {/* Surcharge load bar & arrows */}
    <line x1="190" y1="42" x2="416" y2="42" stroke="#0066D6" strokeWidth="1.8" />
    {[204, 228, 252, 276, 300, 324, 348, 372, 396].map((x) => (
      <line
        key={x}
        x1={x}
        y1="42"
        x2={x}
        y2="62"
        stroke="#0066D6"
        strokeWidth="1.4"
        markerEnd="url(#g58-arr-blue)"
      />
    ))}
    <text x="303" y="34" textAnchor="middle" className="fill-[#0066D6] text-[13px] font-bold italic dark:fill-[#64B5FF]">
      q (kN/m²)
    </text>

    {/* Ground surface behind wall */}
    <line x1="190" y1="64" x2="418" y2="64" stroke="currentColor" strokeWidth="2" />

    {/* Retaining wall concrete body (stem 5m -> 156px, t=0.5m -> 16px; base 4m -> 196px, t=0.5m -> 18px) */}
    <path
      d="M 174 64 L 190 64 L 190 220 L 306 220 L 306 238 L 110 238 L 110 220 L 174 220 Z"
      fill="#94A3B8"
      fillOpacity="0.2"
      stroke="currentColor"
      strokeWidth="2"
    />
    <path
      d="M 174 64 L 190 64 L 190 220 L 306 220 L 306 238 L 110 238 L 110 220 L 174 220 Z"
      fill="url(#g58-conc)"
    />

    {/* Ground hatching beneath base */}
    <line x1="68" y1="238" x2="365" y2="238" stroke="currentColor" strokeWidth="1.5" />
    <rect x="68" y="238" width="297" height="7" fill="url(#g58-gnd)" />

    {/* Point A marker at top back of wall (z = 0) */}
    <circle cx="190" cy="64" r="4.5" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
    <line x1="194" y1="68" x2="210" y2="82" stroke="#D97706" strokeWidth="1.2" />
    <text x="214" y="88" className="fill-[#B45309] text-[13px] font-extrabold dark:fill-[#FBBF24]">
      A (z = 0)
    </text>

    {/* Soil properties callout card */}
    <rect
      x="262"
      y="108"
      width="136"
      height="78"
      rx="8"
      fill="#FFFFFF"
      fillOpacity="0.82"
      stroke="currentColor"
      strokeOpacity="0.2"
      className="dark:fill-[#0E2438]"
    />
    <text x="276" y="130" className="fill-current text-[13px] font-bold">
      φ = 30°
    </text>
    <text x="276" y="151" className="fill-current text-[13px] font-bold">
      c = 10 kPa
    </text>
    <text x="276" y="173" className="fill-current text-[13px] font-bold">
      γ = 20 kN/m³
    </text>

    {/* Dimension: Stem thickness 0.5 m */}
    <line x1="174" y1="45" x2="174" y2="61" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1" />
    <line x1="190" y1="45" x2="190" y2="61" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1" />
    <line
      x1="158"
      y1="52"
      x2="174"
      y2="52"
      stroke="currentColor"
      strokeOpacity="0.7"
      strokeWidth="1"
      markerEnd="url(#g58-arr-dim)"
    />
    <text x="155" y="48" textAnchor="end" className="fill-current text-[11px] font-bold">
      0.5 m
    </text>

    {/* Dimension: Stem height 5 m */}
    <line x1="126" y1="64" x2="169" y2="64" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="3 2" />
    <line x1="126" y1="220" x2="138" y2="220" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
    <line
      x1="138"
      y1="67"
      x2="138"
      y2="217"
      stroke="currentColor"
      strokeOpacity="0.75"
      strokeWidth="1.2"
      markerStart="url(#g58-arr-dim)"
      markerEnd="url(#g58-arr-dim)"
    />
    <text x="128" y="147" textAnchor="end" className="fill-current text-[12px] font-bold">
      5 m
    </text>

    {/* Dimension: Base thickness 0.5 m */}
    <line x1="78" y1="220" x2="106" y2="220" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
    <line x1="78" y1="238" x2="106" y2="238" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
    <line x1="88" y1="220" x2="88" y2="238" stroke="currentColor" strokeOpacity="0.75" strokeWidth="1.2" />
    <text x="74" y="233" textAnchor="end" className="fill-current text-[11px] font-bold">
      0.5 m
    </text>

    {/* Dimension: Base width 4 m */}
    <line x1="110" y1="242" x2="110" y2="262" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
    <line x1="306" y1="242" x2="306" y2="262" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
    <line
      x1="113"
      y1="255"
      x2="303"
      y2="255"
      stroke="currentColor"
      strokeOpacity="0.75"
      strokeWidth="1.2"
      markerStart="url(#g58-arr-dim)"
      markerEnd="url(#g58-arr-dim)"
    />
    <text x="208" y="272" textAnchor="middle" className="fill-current text-[12px] font-bold">
      4 m
    </text>
  </svg>
);

/**
 * Q59 (1405 Booklet 132A, p.14): Two-layer soil profile behind a vertical wall.
 * Layer 1 (2 m): γ = 16 kN/m³, φ₁ = 30°, c₁ = 0.
 * GWT at z = 2 m.
 * Layer 2 (2 m): γ_sat = 19 kN/m³, φ₂ = 36°, c₂ = 0.
 */
export const GeotechQ59LayersDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 236"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'پروفیل دو لایه خاک پشت دیوار: لایه اول ۲ متر خشک و لایه دوم ۲ متر اشباع زیر سطح آب زیرزمینی'
        : 'Two-layer soil profile: 2 m dry sand above water table, 2 m saturated sand below'
    }
    direction="ltr"
  >
    <defs>
      <marker id="g59-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.72" />
      </marker>
    </defs>

    {/* Layer 1: Dry sand */}
    <rect x="78" y="34" width="234" height="84" fill="#E6C99E" fillOpacity="0.28" />
    {/* Layer 2: Saturated sand */}
    <rect x="78" y="118" width="234" height="84" fill="#60A5FA" fillOpacity="0.2" />

    {/* Vertical wall */}
    <rect x="64" y="34" width="14" height="168" fill="currentColor" fillOpacity="0.82" />
    <line x1="56" y1="202" x2="314" y2="202" stroke="currentColor" strokeWidth="1.6" />

    {/* Ground surface */}
    <line x1="64" y1="34" x2="314" y2="34" stroke="currentColor" strokeWidth="1.8" />

    {/* Groundwater table line + inverted triangle */}
    <line x1="78" y1="118" x2="312" y2="118" stroke="#0066D6" strokeWidth="1.8" strokeDasharray="6 3" />
    <polygon points="222,118 214,108 230,108" fill="#0066D6" />
    <line x1="214" y1="122" x2="230" y2="122" stroke="#0066D6" strokeWidth="1.2" />
    <line x1="217" y1="126" x2="227" y2="126" stroke="#0066D6" strokeWidth="1.1" />
    <text x="236" y="110" className="fill-[#0066D6] text-[10.5px] font-bold dark:fill-[#64B5FF]">
      {fa ? 'سطح آب زیرزمینی' : 'GWT'}
    </text>

    {/* Depth axis z on left */}
    <line x1="34" y1="36" x2="34" y2="196" stroke="currentColor" strokeWidth="1.5" markerEnd="url(#g59-arr)" />
    <line x1="26" y1="34" x2="42" y2="34" stroke="currentColor" strokeWidth="1.5" />
    <text x="28" y="122" textAnchor="end" className="fill-current text-[12px] font-bold italic">
      z
    </text>

    {/* Layer thickness dimensions */}
    <line x1="94" y1="37" x2="94" y2="115" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.1" markerStart="url(#g59-arr)" markerEnd="url(#g59-arr)" />
    <text x="102" y="80" className="fill-current text-[11.5px] font-bold">2 m</text>
    <line x1="94" y1="121" x2="94" y2="199" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.1" markerStart="url(#g59-arr)" markerEnd="url(#g59-arr)" />
    <text x="102" y="164" className="fill-current text-[11.5px] font-bold">2 m</text>

    {/* Layer 1 soil props */}
    <text x="150" y="60" className="fill-current text-[12px] font-bold">γ = 16 kN/m³</text>
    <text x="150" y="79" className="fill-current text-[12px] font-bold">φ₁ = 30°</text>
    <text x="150" y="98" className="fill-current text-[12px] font-bold">c₁ = 0</text>

    {/* Layer 2 soil props */}
    <text x="150" y="146" className="fill-current text-[12px] font-bold">γₛₐₜ = 19 kN/m³</text>
    <text x="150" y="165" className="fill-current text-[12px] font-bold">φ₂ = 36°</text>
    <text x="150" y="184" className="fill-current text-[12px] font-bold">c₂ = 0</text>

    {/* Origin 0 at wall toe */}
    <text x="71" y="219" textAnchor="middle" className="fill-current text-[11px] font-bold">0</text>
  </svg>
);

/**
 * Crisp schematic choice diagram for Q59 (options 1..4).
 * 1: Inward jump (left) at mid-depth, then flatter slope down (correct active effective distribution).
 * 2: No jump, kink to steeper/smaller slope down.
 * 3: No jump, kink to wider/larger slope down.
 * 4: Outward jump (right) at mid-depth, then continues sloping right.
 */
export const GeotechQ59OptionDiagram: React.FC<{ variant: 1 | 2 | 3 | 4 }> = ({ variant }) => {
  let d = '';
  if (variant === 1) {
    d = 'M 18 10 L 42 52 L 31 52 L 50 96 L 18 96 Z';
  } else if (variant === 2) {
    d = 'M 18 10 L 40 52 L 52 96 L 18 96 Z';
  } else if (variant === 3) {
    d = 'M 18 10 L 34 52 L 68 96 L 18 96 Z';
  } else {
    d = 'M 18 10 L 32 52 L 43 52 L 66 96 L 18 96 Z';
  }

  return (
    <svg
      viewBox="0 0 88 108"
      className="h-[88px] w-[76px] shrink-0 text-[#102B42] dark:text-[#E6EDF3]"
      aria-hidden="true"
      direction="ltr"
    >
      {/* Mid-depth dashed line */}
      <line x1="14" y1="52" x2="72" y2="52" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="3 2" />
      {/* Pressure polygon */}
      <path d={d} fill="#0066D6" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
      {/* Wall axis */}
      <line x1="18" y1="8" x2="18" y2="98" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
};

/**
 * Q65 (1405 Booklet 132A, p.15): Circular arc slip surface in saturated clay slope.
 * Geometry matches booklet: R = 12 m, central angle = 90°, W = 2100 kN/m, lever arm = 3 m.
 */
export const GeotechQ65SlopeDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 460 276"
    className="mx-auto h-auto w-full max-w-[460px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'شیروانی در خاک رس اشباع با سطح گسیختگی دایره‌ای به شعاع ۱۲ متر، زاویه مرکزی ۹۰ درجه و بازوی ۳ متر'
        : 'Circular slip surface in saturated clay slope: R = 12 m, angle = 90°, W lever arm = 3 m'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="g65-hatch" width="9" height="8" patternUnits="userSpaceOnUse">
        <line x1="0" y1="8" x2="6" y2="0" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.1" />
      </pattern>
      <marker id="g65-arr-w" viewBox="0 0 8 8" refX="4" refY="7" markerWidth="6.5" markerHeight="6.5" orient="auto">
        <path d="M1,1 L4,7 L7,1" fill="#0066D6" stroke="#0066D6" strokeWidth="0.6" />
      </marker>
      <marker id="g65-arr-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.72" />
      </marker>
    </defs>

    {/* Sliding soil wedge fill (bounded by slope surface and circular arc)
        Center O = (176, 36), R = 148
        Entry on lower toe: left radius angle ~ 112° -> (176 + 148*cos(112), 36 + 148*sin(112)) = (120.6, 173.2)
        Exit on upper crest: right radius angle ~ 22° -> (176 + 148*cos(22), 36 + 148*sin(22)) = (313.2, 91.4)
        Central angle = 112° - 22° = 90° EXACTLY!
    */}
    <path
      d="M 120.6 173.2 L 154 173.2 L 204 91.4 L 313.2 91.4 A 148 148 0 0 1 120.6 173.2 Z"
      fill="#60A5FA"
      fillOpacity="0.16"
    />

    {/* Slope ground line */}
    <path d="M 60 173.2 L 154 173.2 L 204 91.4 L 368 91.4" fill="none" stroke="currentColor" strokeWidth="2.1" />
    {/* Hatch below toe and crest */}
    <rect x="60" y="173.2" width="60" height="7" fill="url(#g65-hatch)" />
    <rect x="313" y="91.4" width="55" height="7" fill="url(#g65-hatch)" />

    {/* Circular slip arc (90 deg exact) */}
    <path
      d="M 120.6 173.2 A 148 148 0 0 0 313.2 91.4"
      fill="none"
      stroke="#D97706"
      strokeWidth="2.4"
    />

    {/* Radii from center O = (176, 36) */}
    <line x1="176" y1="36" x2="120.6" y2="173.2" stroke="currentColor" strokeWidth="1.5" />
    <line x1="176" y1="36" x2="313.2" y2="91.4" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="176" cy="36" r="3.5" fill="currentColor" />
    <text x="176" y="25" textAnchor="middle" className="fill-current text-[12px] font-extrabold">O</text>

    {/* 90° right-angle marker at O */}
    <path
      d="M 171.2 48.0 L 183.2 52.8 L 188.0 40.8"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
    />
    <text x="192" y="64" className="fill-current text-[12px] font-bold">90°</text>

    {/* Radius labels R = 12 m */}
    <text x="128" y="106" textAnchor="end" className="fill-current text-[12px] font-bold">12 m</text>
    <text x="255" y="54" textAnchor="middle" className="fill-current text-[12px] font-bold">12 m</text>

    {/* Vertical reference line down from O */}
    <line x1="176" y1="36" x2="176" y2="188" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.1" strokeDasharray="4 3" />

    {/* Weight vector W (lever arm 3 m -> 42px to right of O) */}
    <line x1="218" y1="126" x2="218" y2="186" stroke="#0066D6" strokeWidth="2.2" markerEnd="url(#g65-arr-w)" />
    <text x="226" y="168" className="fill-[#0066D6] text-[13px] font-extrabold italic dark:fill-[#64B5FF]">W</text>

    {/* Lever arm dimension 3 m */}
    <line x1="179" y1="150" x2="215" y2="150" stroke="currentColor" strokeOpacity="0.75" strokeWidth="1.2" markerStart="url(#g65-arr-dim)" markerEnd="url(#g65-arr-dim)" />
    <text x="197" y="143" textAnchor="middle" className="fill-current text-[11.5px] font-bold">3 m</text>

    {/* Printed soil parameters callout box */}
    <rect
      x="306"
      y="162"
      width="136"
      height="58"
      rx="8"
      fill="#FFFFFF"
      fillOpacity="0.88"
      stroke="currentColor"
      strokeOpacity="0.2"
      className="dark:fill-[#0E2438]"
    />
    <text x="320" y="185" className="fill-current text-[12.5px] font-bold">
      cᵤ = 6 kPa*
    </text>
    <text x="320" y="206" className="fill-current text-[12.5px] font-bold">
      cᵤ = 10 kPa*
    </text>
    <text x="230" y="256" textAnchor="middle" className="fill-current/70 text-[10.5px] font-medium">
      {fa
        ? '(*) برچسب‌های چاپی دفترچه ۱۴۰۵ (توضیح عددی دقیق در پاسخ تشریحی)'
        : '(*) Printed 1405 booklet labels (numerical note in solution)'}
    </text>
  </svg>
);

/**
 * Q67 (1405 Booklet 132A, p.15): Retaining wall stress element A + mathematically tangent
 * Mohr-Coulomb envelope with circles I (active), II (initial K0), III (intermediate), IV (passive).
 */
export const GeotechQ67MohrDiagram: React.FC<DiagramProps> = ({ fa }) => {
  // Exact Mohr-Coulomb line in SVG coordinates (origin at x=170, y=170):
  // Let σ scale be 1 unit = 1 px. Envelope: τ = c + σ tan(φ)
  // Pick c = 28 px, φ = 24° (sin φ = 0.4067, cos φ = 0.9135, tan φ = 0.4452)
  // Fix σ_v = 84 px (x = 170 + 84 = 254).
  // Active circle I (right edge at σ_v = 84): R_a = (c cos φ + σ_v sin φ) / (1 + sin φ)
  //   = (28*0.9135 + 84*0.4067) / 1.4067 = (25.58 + 34.16) / 1.4067 = 42.47 px -> center = 84 - 42.47 = 41.53 (x=211.53), left edge = -0.94!
  // Let's use slightly smaller c = 18, φ = 22° (sin=0.3746, cos=0.9272, tan=0.4040), σ_v = 86:
  //   Active circle I: R_a = (18*0.9272 + 86*0.3746) / 1.3746 = (16.69 + 32.22) / 1.3746 = 35.58 -> center = 50.42, left = 14.84 (cleanly right of τ-axis!)
  //   Passive circle IV: R_p = (18*0.9272 + 86*0.3746) / (1 - 0.3746) = 48.91 / 0.6254 = 78.20 -> center = 86 + 78.20 = 164.20, right = 242.40!
  //   Initial K0 circle II: σ_h = 46, σ_v = 86 -> center = 66, R = 20 (comfortably inside failure envelope!).
  //   Intermediate passive circle III: σ_v = 86, σ_h' = 122 -> center = 104, R = 18 (clearly below failure envelope!).
  const ox = 168;
  const oy = 186;
  const cPx = 18;
  const tanPhi = 0.404; // tan(22°)
  const svX = ox + 86; // 254
  const shX = ox + 46; // 214

  // Line endpoints: from σ = -36 to σ = 248
  const envX1 = ox - 36;
  const envY1 = oy - (cPx + -36 * tanPhi);
  const envX2 = ox + 252;
  const envY2 = oy - (cPx + 252 * tanPhi);

  return (
    <svg
      viewBox="0 0 460 292"
      className="mx-auto h-auto w-full max-w-[460px] text-[#102B42] dark:text-[#E6EDF3]"
      role="img"
      aria-label={
        fa
          ? 'عنصر خاک A پشت دیوار حائل و چهار دایره مور I، II، III و IV نسبت به پوش گسیختگی مور-کولمب'
          : 'Soil element A behind retaining wall and four Mohr circles I, II, III, IV with Mohr-Coulomb envelope'
      }
      direction="ltr"
    >
      <defs>
        <marker id="g67-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5.5" markerHeight="5.5" orient="auto">
          <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" />
        </marker>
      </defs>

      {/* Left panel: Wall + element A */}
      <g>
        <rect x="20" y="96" width="14" height="90" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.6" />
        <line x1="8" y1="186" x2="112" y2="186" stroke="currentColor" strokeWidth="1.4" />
        <line x1="34" y1="112" x2="112" y2="112" stroke="currentColor" strokeWidth="1.4" />
        {/* Element A */}
        <rect x="52" y="138" width="22" height="22" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.5" className="dark:fill-[#0E2438]" />
        <text x="63" y="153" textAnchor="middle" className="fill-current text-[12px] font-extrabold">A</text>
        {/* σ_v arrow */}
        <line x1="63" y1="118" x2="63" y2="134" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#g67-arr)" />
        <text x="72" y="128" className="fill-current text-[12px] font-bold italic">σᵥ</text>
        {/* σ_h arrow */}
        <line x1="94" y1="149" x2="77" y2="149" stroke="#0066D6" strokeWidth="1.5" markerEnd="url(#g67-arr)" />
        <text x="97" y="153" className="fill-[#0066D6] text-[12px] font-bold italic dark:fill-[#64B5FF]">σₕ</text>
        {/* Subtle divider */}
        <line x1="126" y1="28" x2="126" y2="256" stroke="currentColor" strokeOpacity="0.14" strokeDasharray="4 4" />
      </g>

      {/* Mohr axes */}
      <line x1={ox - 32} y1={oy} x2="438" y2={oy} stroke="currentColor" strokeWidth="1.6" markerEnd="url(#g67-arr)" />
      <line x1={ox} y1="258" x2={ox} y2="26" stroke="currentColor" strokeWidth="1.6" markerEnd="url(#g67-arr)" />
      <text x="442" y={oy + 4} className="fill-current text-[13px] font-bold italic">σ</text>
      <text x={ox + 8} y="30" className="fill-current text-[13px] font-bold italic">τ</text>

      {/* Mohr-Coulomb failure envelope */}
      <line x1={envX1} y1={envY1} x2={envX2} y2={envY2} stroke="#B45309" strokeWidth="2.1" className="dark:stroke-[#FBBF24]" />
      <text x="278" y="102" className="fill-[#B45309] text-[10.5px] font-bold dark:fill-[#FBBF24]">
        τ = c + σ tan φ
      </text>

      {/* Circle IV (Passive, tangent to envelope on right) */}
      <circle cx={ox + 164.2} cy={oy} r={78.2} fill="none" stroke="currentColor" strokeWidth="1.6" strokeOpacity="0.88" />
      <text x={ox + 164.2} y={oy + 88} textAnchor="middle" className="fill-current text-[12px] font-extrabold">IV</text>

      {/* Circle I (Active, tangent to envelope on left) */}
      <circle cx={ox + 50.4} cy={oy} r={35.6} fill="none" stroke="currentColor" strokeWidth="1.6" strokeOpacity="0.88" />
      <text x={ox + 26} y={oy + 44} textAnchor="middle" className="fill-current text-[12px] font-extrabold">I</text>

      {/* Circle II (Initial K0 between σ_h and σ_v) */}
      <circle cx={ox + 66} cy={oy} r={20} fill="#0066D6" fillOpacity="0.08" stroke="#0066D6" strokeWidth="1.6" className="dark:stroke-[#64B5FF]" />
      <text x={ox + 66} y={oy + 34} textAnchor="middle" className="fill-[#0066D6] text-[12px] font-extrabold dark:fill-[#64B5FF]">II</text>

      {/* Circle III (Intermediate passive) */}
      <circle cx={ox + 104} cy={oy} r={18} fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="4 2" />
      <text x={ox + 104} y={oy + 32} textAnchor="middle" className="fill-current text-[12px] font-extrabold">III</text>

      {/* Principal stress anchor dots */}
      <circle cx={shX} cy={oy} r="4.2" fill="currentColor" />
      <text x={shX} y={oy - 9} textAnchor="middle" className="fill-current text-[11.5px] font-bold italic">σₕ</text>

      <circle cx={svX} cy={oy} r="4.2" fill="currentColor" />
      <text x={svX + 10} y={oy - 9} textAnchor="start" className="fill-current text-[11.5px] font-bold italic">σᵥ</text>
    </svg>
  );
};

/**
 * Q68 (1405 Booklet 132A, p.15): Flow parallel to infinite slope (β = 30°).
 * Horizontal distance CB = 200 m, k = 5 m/s, seepage from A to B along slope.
 */
export const GeotechQ68SeepageDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 460 220"
    className="mx-auto h-auto w-full max-w-[460px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={
      fa
        ? 'تراوش موازی با شیروانی به زاویه β = 30° و فاصله افقی CB = 200 m از نقطه A به B'
        : 'Seepage parallel to slope at β = 30°, horizontal distance CB = 200 m from A to B'
    }
    direction="ltr"
  >
    <defs>
      <pattern id="g68-hatch" width="10" height="8" patternUnits="userSpaceOnUse">
        <line x1="0" y1="8" x2="6" y2="0" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.1" />
      </pattern>
      <marker id="g68-arr-blue" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1,1 L7,4 L1,7 Z" fill="#0066D6" />
      </marker>
    </defs>

    {/* Ground surface sloping down from (52, 42) to (412, 168) (~19.3° visual for crisp layout) */}
    <polygon
      points="52,70 412,196 412,210 52,210"
      fill="#D9C3A3"
      fillOpacity="0.16"
    />
    {/* Saturated permeable band along slope */}
    <polygon
      points="52,70 412,196 412,158 52,32"
      fill="#60A5FA"
      fillOpacity="0.16"
    />
    {/* Top slope boundary (ground surface) with hatching */}
    <line x1="52" y1="32" x2="412" y2="158" stroke="currentColor" strokeWidth="2.1" />
    {/* Lower impervious boundary */}
    <line x1="52" y1="70" x2="412" y2="196" stroke="currentColor" strokeWidth="1.6" />

    {/* Water table / flow line A -> B */}
    {/* A = (104, 88)? Wait place A & B neatly inside saturated zone on the middle flow line:
        Let's slope y = 0.35*x + 51.8
        A at x = 100 -> y = 86.8
        B at x = 300 -> y = 156.8
        C directly below A at y_B = 156.8 -> C = (100, 156.8)
    */}
    <line x1="52" y1="70" x2="412" y2="196" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.3" />
    <line x1="52" y1="70" x2="412" y2="196" stroke="none" />

    {/* Triangle ABC */}
    <line x1="100" y1="86.8" x2="100" y2="156.8" stroke="currentColor" strokeWidth="1.3" strokeDasharray="4 3" />
    <line x1="100" y1="156.8" x2="300" y2="156.8" stroke="currentColor" strokeWidth="1.6" />
    {/* Right-angle square at C */}
    <polyline points="100,147.8 109,147.8 109,156.8" fill="none" stroke="currentColor" strokeWidth="1.2" />

    {/* Seepage arrow from A toward B */}
    <line x1="100" y1="86.8" x2="294" y2="154.7" stroke="#0066D6" strokeWidth="2.2" markerEnd="url(#g68-arr-blue)" />

    {/* Groundwater table triangle at A */}
    <polygon points="84,81 78,72 90,72" fill="#0066D6" />
    <line x1="78" y1="84" x2="90" y2="84" stroke="#0066D6" strokeWidth="1.1" />

    {/* Points A, B, C */}
    <circle cx="100" cy="86.8" r="4" fill="#0066D6" stroke="#FFFFFF" strokeWidth="1.2" />
    <text x="108" y="79" className="fill-current text-[13px] font-extrabold">A</text>

    <circle cx="300" cy="156.8" r="4" fill="#0066D6" stroke="#FFFFFF" strokeWidth="1.2" />
    <text x="307" y="149" className="fill-current text-[13px] font-extrabold">B</text>

    <text x="86" y="162" textAnchor="end" className="fill-current text-[13px] font-extrabold">C</text>

    {/* Angle β arc at B (between horizontal CB extension and slope line) */}
    <path d="M 334 156.8 A 34 34 0 0 1 332 168.1" fill="none" stroke="#B45309" strokeWidth="1.6" className="dark:stroke-[#FBBF24]" />
    <line x1="300" y1="156.8" x2="365" y2="156.8" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.1" strokeDasharray="3 3" />
    <text x="342" y="168" className="fill-[#B45309] text-[12.5px] font-extrabold italic dark:fill-[#FBBF24]">
      β = 30°
    </text>

    {/* Horizontal distance label CB = 200 m */}
    <text x="200" y="176" textAnchor="middle" className="fill-current text-[12.5px] font-bold">
      200 m
    </text>

    {/* Parameters badge */}
    <rect
      x="284"
      y="28"
      width="148"
      height="50"
      rx="8"
      fill="#FFFFFF"
      fillOpacity="0.88"
      stroke="currentColor"
      strokeOpacity="0.2"
      className="dark:fill-[#0E2438]"
    />
    <text x="298" y="49" className="fill-current text-[12px] font-bold">
      β = 30°
    </text>
    <text x="298" y="68" className="fill-current text-[12px] font-bold">
      k = 5 m/s
    </text>
  </svg>
);

export function renderGeotech1405Diagram(diagramId: string | undefined, fa: boolean): React.ReactNode {
  switch (diagramId) {
    case 'g1405_q58':
      return <GeotechQ58WallDiagram fa={fa} />;
    case 'g1405_q59':
      return <GeotechQ59LayersDiagram fa={fa} />;
    case 'g1405_q65':
      return <GeotechQ65SlopeDiagram fa={fa} />;
    case 'g1405_q67':
      return <GeotechQ67MohrDiagram fa={fa} />;
    case 'g1405_q68':
      return <GeotechQ68SeepageDiagram fa={fa} />;
    default:
      return null;
  }
}

export function getGeotech1405OptionDiagram(
  questionId: string,
  choice: 1 | 2 | 3 | 4
): React.ReactNode {
  if (questionId === 'q_1405_59') {
    return <GeotechQ59OptionDiagram variant={choice} />;
  }
  return null;
}
