import React from 'react';
import {
  CH04_DIAGRAM_SPECS,
  type Ch04DiagramId,
} from '../../data/faculties/fac07/chopra_ch04_textbook_core';
import {
  computeDuhamelDecomposition,
  computeShockSpectrum,
  evalHalfSinePulseNorm,
  evalPulseForceNorm,
  evalPulseResponseNorm,
  evalPureImpulseApproxNorm,
  evalRampResponseNorm,
  evalStepFiniteRiseNorm,
  evalStepResponseNorm,
  evalUnitImpulseResponse,
  simulateBasePulseGroundMotion,
} from '../../lib/chopra/chopra_ch04_textbook_physics';
import { RichMathText } from '../lesson/TextbookMath';

function toPolyline(pts: { x: number; y: number }[]): string {
  return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

function springPath(x1: number, x2: number, y: number, coils = 7, amp = 7): string {
  const len = x2 - x1;
  const lead = 10;
  const body = Math.max(12, len - 2 * lead);
  const step = body / (coils * 2);
  let d = `M ${x1.toFixed(1)} ${y.toFixed(1)} L ${(x1 + lead).toFixed(1)} ${y.toFixed(1)}`;
  for (let i = 0; i < coils * 2; i++) {
    const px = x1 + lead + (i + 0.5) * step;
    const py = y + (i % 2 === 0 ? -amp : amp);
    d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  d += ` L ${(x2 - lead).toFixed(1)} ${y.toFixed(1)} L ${x2.toFixed(1)} ${y.toFixed(1)}`;
  return d;
}

// ---------------------------------------------------------------------------
// 1. CONCEPT MAP SVG (Section 1)
// ---------------------------------------------------------------------------

export const ChopraCh04ConceptMapSvg: React.FC<{ isFa: boolean }> = ({ isFa }) => (
  <div className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white/95 dark:bg-slate-900/80 p-4">
    <div className="text-xs font-bold text-sky-700 dark:text-sky-300 mb-2">
      {isFa
        ? 'نقشه مفهومی کلان فصل ۴: از نیروی دلخواه و ضربه واحد تا طیف شوک و تحریک زمین'
        : 'Chapter 4 Concept Architecture: From Arbitrary Loads & Impulse Response to Shock Spectra & Ground Motion'}
    </div>
    <svg
      viewBox="0 0 760 220"
      className="w-full h-auto block"
      role="img"
      aria-label="Chapter 4 Concept Architecture Flowchart"
    >
      <defs>
        <marker id="ch04MapArrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill="#0284c7" />
        </marker>
      </defs>

      {/* Column 1: Inputs */}
      <rect x="14" y="24" width="146" height="68" rx="10" fill="#f0f9ff" stroke="#0284c7" strokeWidth="1.6" />
      <text x="87" y="47" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0c4a6e">
        Arbitrary Force p(t)
      </text>
      <text x="87" y="65" textAnchor="middle" fontSize="9.5" fill="#0369a1">
        Step · Ramp · Pulses
      </text>
      <text x="87" y="80" textAnchor="middle" fontSize="9" fill="#475569">
        Non-periodic / Transient
      </text>

      <rect x="14" y="126" width="146" height="68" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="1.6" />
      <text x="87" y="149" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#78350f">
        Ground Motion üg(t)
      </text>
      <text x="87" y="167" textAnchor="middle" fontSize="9.5" fill="#92400e">
        peff(t) = −m üg(t)
      </text>
      <text x="87" y="182" textAnchor="middle" fontSize="9" fill="#78350f">
        u(t) vs. uᵗ(t) = u + ug
      </text>

      {/* Arrows Col 1 -> Col 2 */}
      <line x1="160" y1="58" x2="206" y2="96" stroke="#0284c7" strokeWidth="1.7" markerEnd="url(#ch04MapArrow)" />
      <line x1="160" y1="160" x2="206" y2="122" stroke="#0284c7" strokeWidth="1.7" markerEnd="url(#ch04MapArrow)" />

      {/* Column 2: Core LTI Kernel */}
      <rect x="210" y="54" width="156" height="108" rx="12" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
      <text x="288" y="79" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#064e3b">
        Unit Impulse h(t)
      </text>
      <text x="288" y="99" textAnchor="middle" fontSize="10" fontWeight="600" fill="#047857">
        (1/mωd) e⁻ζωnt sin(ωdt)
      </text>
      <line x1="226" y1="111" x2="350" y2="111" stroke="#a7f3d0" strokeWidth="1" />
      <text x="288" y="129" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065f46">
        Duhamel Convolution
      </text>
      <text x="288" y="147" textAnchor="middle" fontSize="9.5" fill="#047857">
        u(t) = ∫ p(τ) h(t − τ) dτ
      </text>

      {/* Arrows Col 2 -> Col 3 */}
      <line x1="366" y1="88" x2="410" y2="54" stroke="#0284c7" strokeWidth="1.7" markerEnd="url(#ch04MapArrow)" />
      <line x1="366" y1="108" x2="410" y2="108" stroke="#0284c7" strokeWidth="1.7" markerEnd="url(#ch04MapArrow)" />
      <line x1="366" y1="128" x2="410" y2="162" stroke="#0284c7" strokeWidth="1.7" markerEnd="url(#ch04MapArrow)" />

      {/* Column 3: Canonical Families */}
      <rect x="414" y="20" width="152" height="54" rx="9" fill="#f8fafc" stroke="#475569" strokeWidth="1.4" />
      <text x="490" y="42" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f172a">
        Step, Ramp &amp; Rise tr
      </text>
      <text x="490" y="59" textAnchor="middle" fontSize="9" fill="#475569">
        Rd ≤ 2 · Zero residual at tr = nTn
      </text>

      <rect x="414" y="82" width="152" height="54" rx="9" fill="#f8fafc" stroke="#475569" strokeWidth="1.4" />
      <text x="490" y="104" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f172a">
        3 Canonical Pulses
      </text>
      <text x="490" y="121" textAnchor="middle" fontSize="9" fill="#475569">
        Rect · Half-Sine · Triangular
      </text>

      <rect x="414" y="144" width="152" height="54" rx="9" fill="#f8fafc" stroke="#475569" strokeWidth="1.4" />
      <text x="490" y="166" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f172a">
        Short Pulse &amp; Damping
      </text>
      <text x="490" y="183" textAnchor="middle" fontSize="9" fill="#475569">
        td/Tn ≤ 0.25 → I·h(t) · ζ role
      </text>

      {/* Arrows Col 3 -> Col 4 */}
      <line x1="566" y1="47" x2="604" y2="95" stroke="#0284c7" strokeWidth="1.6" markerEnd="url(#ch04MapArrow)" />
      <line x1="566" y1="109" x2="604" y2="109" stroke="#0284c7" strokeWidth="1.6" markerEnd="url(#ch04MapArrow)" />
      <line x1="566" y1="171" x2="604" y2="123" stroke="#0284c7" strokeWidth="1.6" markerEnd="url(#ch04MapArrow)" />

      {/* Column 4: Engineering Outputs & Ch. 5/6 Bridge */}
      <rect x="608" y="48" width="138" height="122" rx="12" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="1.7" />
      <text x="677" y="75" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1e3a8a">
        Shock Spectrum
      </text>
      <text x="677" y="94" textAnchor="middle" fontSize="10" fontWeight="600" fill="#1d4ed8">
        Rd(td/Tn, ζ)
      </text>
      <line x1="622" y1="106" x2="732" y2="106" stroke="#bfdbfe" strokeWidth="1" />
      <text x="677" y="124" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#1e40af">
        Bridge to Ch. 5 &amp; 6
      </text>
      <text x="677" y="141" textAnchor="middle" fontSize="8.8" fill="#334155">
        Numerical Δt Solvers
      </text>
      <text x="677" y="155" textAnchor="middle" fontSize="8.8" fill="#334155">
        Earthquake Spectra
      </text>
    </svg>
  </div>
);

// ---------------------------------------------------------------------------
// 2. SOLUTION-METHOD DECISION MAP SVG (Section 18)
// ---------------------------------------------------------------------------

export const ChopraCh04DecisionMapSvg: React.FC<{ isFa: boolean }> = ({ isFa }) => (
  <div className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white/95 dark:bg-slate-900/80 p-4">
    <div className="text-xs font-bold text-indigo-700 dark:text-indigo-300 mb-2">
      {isFa
        ? 'درخت تصمیم انتخاب روش حل در فصل ۴ (تحلیلی، ضربه کوتاه، دوهامل یا عددی فصل ۵)'
        : 'Chapter 4 Solution-Method Decision Flowchart'}
    </div>
    <svg
      viewBox="0 0 760 230"
      className="w-full h-auto block"
      role="img"
      aria-label="Chapter 4 Solution Method Decision Flowchart"
    >
      <defs>
        <marker id="ch04DecArrow" markerWidth="7" markerHeight="6" refX="6" refY="3" orient="auto">
          <path d="M0,0 L7,3 L0,6 Z" fill="#475569" />
        </marker>
      </defs>

      {/* Root question */}
      <rect x="20" y="84" width="144" height="58" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.6" />
      <text x="92" y="108" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#312e81">
        Linear SDOF &amp;
      </text>
      <text x="92" y="124" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#312e81">
        Analytical p(t)?
      </text>

      {/* No -> Numerical Ch 5 */}
      <path d="M 92 142 L 92 192 L 210 192" fill="none" stroke="#475569" strokeWidth="1.5" markerEnd="url(#ch04DecArrow)" />
      <text x="104" y="176" fontSize="9.5" fontWeight="700" fill="#b91c1c">NO</text>
      <rect x="214" y="168" width="234" height="46" rx="9" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.5" />
      <text x="331" y="188" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#991b1b">
        Numerical Time-Stepping (Ch. 5)
      </text>
      <text x="331" y="204" textAnchor="middle" fontSize="9" fill="#7f1d1d">
        Digitized earthquake or yielding (Δt/Tn ≤ 0.1)
      </text>

      {/* Yes -> Short pulse check */}
      <line x1="164" y1="113" x2="210" y2="113" stroke="#475569" strokeWidth="1.5" markerEnd="url(#ch04DecArrow)" />
      <text x="184" y="106" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#047857">YES</text>

      <rect x="214" y="84" width="144" height="58" rx="10" fill="#ecfdf5" stroke="#059669" strokeWidth="1.6" />
      <text x="286" y="108" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065f46">
        Short Pulse
      </text>
      <text x="286" y="125" textAnchor="middle" fontSize="10" fontWeight="600" fill="#047857">
        td / Tn ≤ 0.25 ?
      </text>

      {/* Yes -> Pure Impulse */}
      <path d="M 286 84 L 286 36 L 414 36" fill="none" stroke="#475569" strokeWidth="1.5" markerEnd="url(#ch04DecArrow)" />
      <text x="296" y="56" fontSize="9.5" fontWeight="700" fill="#047857">YES</text>
      <rect x="418" y="14" width="320" height="44" rx="9" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.5" />
      <text x="578" y="33" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#14532d">
        Pure-Impulse Approximation: u(t) ≈ I·h(t)
      </text>
      <text x="578" y="49" textAnchor="middle" fontSize="9" fill="#166534">
        Shape-independent · umax ≈ I / (m ωn) (&lt; 10% error)
      </text>

      {/* No -> Canonical vs General */}
      <line x1="358" y1="113" x2="414" y2="96" stroke="#475569" strokeWidth="1.5" markerEnd="url(#ch04DecArrow)" />
      <line x1="358" y1="113" x2="414" y2="146" stroke="#475569" strokeWidth="1.5" markerEnd="url(#ch04DecArrow)" />
      <text x="382" y="104" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0369a1">NO</text>

      <rect x="418" y="68" width="320" height="46" rx="9" fill="#f0f9ff" stroke="#0284c7" strokeWidth="1.5" />
      <text x="578" y="88" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0c4a6e">
        Canonical Step / Ramp / Pulse → Classical ODE
      </text>
      <text x="578" y="104" textAnchor="middle" fontSize="9" fill="#0369a1">
        Or Ramp/Step Superposition + Shock Spectrum Rd(td/Tn)
      </text>

      <rect x="418" y="122" width="320" height="46" rx="9" fill="#fffbeb" stroke="#d97706" strokeWidth="1.5" />
      <text x="578" y="142" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#78350f">
        General Analytical p(t) → Duhamel’s Integral
      </text>
      <text x="578" y="158" textAnchor="middle" fontSize="9" fill="#92400e">
        u(t) = uIC(t) + ∫₀ᵗ p(τ) h(t − τ) dτ (exact LTI)
      </text>
    </svg>
  </div>
);

// ---------------------------------------------------------------------------
// 3. ALL 11 MATHEMATICALLY ACCURATE ENGINEERING SVG DIAGRAMS
// ---------------------------------------------------------------------------

const Ch04DiagramSvg: React.FC<{ id: Ch04DiagramId }> = ({ id }) => {
  const W = 540;
  const H = 225;

  // Fig 4.1: SDOF under arbitrary force + input-output waveform
  if (id === 'sdof_arbitrary_input') {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 80; i++) {
      const s = i / 80;
      const val = s < 0.05 ? 0 : Math.exp(-3.2 * (s - 0.05)) * Math.sin(Math.PI * 2.2 * (s - 0.05)) + 0.45 * Math.exp(-2 * (s - 0.05));
      pts.push({ x: 325 + s * 190, y: 140 - Math.max(0, val) * 68 });
    }
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="SDOF arbitrary force diagram">
        <defs>
          <marker id="arr41" markerWidth="7" markerHeight="6" refX="6" refY="3" orient="auto">
            <path d="M0,0 L7,3 L0,6 Z" fill="#dc2626" />
          </marker>
          <marker id="arr41b" markerWidth="7" markerHeight="6" refX="6" refY="3" orient="auto">
            <path d="M0,0 L7,3 L0,6 Z" fill="#0284c7" />
          </marker>
        </defs>
        {/* Fixed wall */}
        <rect x="24" y="44" width="10" height="128" fill="#cbd5e1" stroke="#475569" strokeWidth="1.4" />
        {[52, 72, 92, 112, 132, 152].map((yy) => (
          <line key={yy} x1="16" y1={yy + 8} x2="24" y2={yy} stroke="#64748b" strokeWidth="1.2" />
        ))}
        {/* Ground floor */}
        <line x1="24" y1="172" x2="275" y2="172" stroke="#475569" strokeWidth="2" />
        {/* Spring k */}
        <path d={springPath(34, 152, 84, 7, 8)} fill="none" stroke="#0284c7" strokeWidth="2" />
        <text x="93" y="68" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0369a1">k</text>
        {/* Damper c */}
        <line x1="34" y1="136" x2="80" y2="136" stroke="#0f766e" strokeWidth="2" />
        <path d="M 80 124 L 112 124 M 80 148 L 112 148 M 80 124 L 80 148" fill="none" stroke="#0f766e" strokeWidth="2" />
        <line x1="98" y1="129" x2="98" y2="143" stroke="#0f766e" strokeWidth="2.5" />
        <line x1="98" y1="136" x2="152" y2="136" stroke="#0f766e" strokeWidth="2" />
        <text x="95" y="162" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f766e">c</text>
        {/* Mass m */}
        <rect x="152" y="64" width="66" height="92" rx="8" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2" />
        <text x="185" y="114" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1e3a8a">m</text>
        {/* Rollers */}
        <circle cx="168" cy="164" r="6" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
        <circle cx="202" cy="164" r="6" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
        {/* Displacement u(t) */}
        <line x1="185" y1="36" x2="185" y2="58" stroke="#64748b" strokeDasharray="3 3" strokeWidth="1.2" />
        <line x1="185" y1="42" x2="238" y2="42" stroke="#0284c7" strokeWidth="2" markerEnd="url(#arr41b)" />
        <text x="215" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369a1">+u(t)</text>
        {/* Arbitrary force p(t) */}
        <line x1="218" y1="110" x2="274" y2="110" stroke="#dc2626" strokeWidth="2.3" markerEnd="url(#arr41)" />
        <text x="249" y="100" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#b91c1c">+p(t)</text>
        {/* Equation label */}
        <text x="145" y="198" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#334155">
          m ü + c u̇ + k u = p(t)
        </text>

        {/* Right panel: arbitrary force trace */}
        <rect x="304" y="22" width="222" height="176" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
        <text x="415" y="42" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f172a">
          Arbitrary Non-Periodic Input p(t)
        </text>
        <line x1="322" y1="140" x2="514" y2="140" stroke="#64748b" strokeWidth="1.3" />
        <line x1="325" y1="158" x2="325" y2="56" stroke="#64748b" strokeWidth="1.3" />
        <polygon
          points={`325,140 ${toPolyline(pts)} 515,140`}
          fill="rgba(220,38,38,0.12)"
        />
        <polyline points={toPolyline(pts)} fill="none" stroke="#dc2626" strokeWidth="2.2" />
        <text x="514" y="153" textAnchor="end" fontSize="9.5" fill="#475569">t</text>
        <text x="331" y="64" fontSize="9.5" fontWeight="700" fill="#b91c1c">p(t)</text>
        <text x="415" y="182" textAnchor="middle" fontSize="9.5" fill="#475569">
          Area = Total Impulse I = ∫ p(t) dt
        </text>
      </svg>
    );
  }

  // Fig 4.2: Unit Impulse Response h(t) for ζ = 0, 0.05, 0.20, 1.0
  if (id === 'unit_impulse_response') {
    const ox = 54;
    const oy = 114;
    const pw = 456;
    const ph = 78;
    const wn = 2 * Math.PI;
    const tMax = 2.5; // 2.5 cycles
    const series = [
      { z: 0, color: '#94a3b8', dash: '4 3', label: 'ζ = 0' },
      { z: 0.05, color: '#0284c7', dash: '', label: 'ζ = 0.05' },
      { z: 0.2, color: '#059669', dash: '', label: 'ζ = 0.20' },
      { z: 1.0, color: '#d97706', dash: '', label: 'ζ = 1.00 (critical)' },
    ];
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Unit impulse response curves">
        {/* Axes */}
        <line x1={ox} y1={oy} x2={ox + pw} y2={oy} stroke="#64748b" strokeWidth="1.2" />
        <line x1={ox} y1="24" x2={ox} y2="198" stroke="#64748b" strokeWidth="1.2" />
        {[0.5, 1, 1.5, 2, 2.5].map((tick) => {
          const x = ox + (tick / tMax) * pw;
          return (
            <g key={tick}>
              <line x1={x} y1="26" x2={x} y2="196" stroke="#e2e8f0" strokeWidth="0.9" />
              <text x={x} y="211" textAnchor="middle" fontSize="9.5" fill="#475569">{tick}</text>
            </g>
          );
        })}
        {/* Curves normalized by (1 / m ωn) so peak undamped = 1.0 */}
        {series.map((s) => {
          const pts: { x: number; y: number }[] = [];
          for (let i = 0; i <= 180; i++) {
            const t = (i / 180) * tMax;
            const hNorm = wn * evalUnitImpulseResponse(t, 1, wn, s.z);
            pts.push({ x: ox + (t / tMax) * pw, y: oy - hNorm * ph });
          }
          return (
            <polyline
              key={s.label}
              points={toPolyline(pts)}
              fill="none"
              stroke={s.color}
              strokeWidth={s.z === 0 ? 1.5 : 2.1}
              strokeDasharray={s.dash || undefined}
            />
          );
        })}
        {/* Common initial slope tangent */}
        <line x1={ox} y1={oy} x2={ox + (0.16 / tMax) * pw} y2={oy - 1.0 * ph} stroke="#dc2626" strokeWidth="1.4" strokeDasharray="3 2" />
        <text x={ox + 34} y="37" fontSize="9.5" fontWeight="700" fill="#dc2626">Common slope ḣ(0⁺) = 1/m</text>
        <text x="16" y="114" fontSize="9.5" fontWeight="700" fill="#334155" transform="rotate(-90 16 114)" textAnchor="middle">
          m ωn · h(t)
        </text>
        <text x={ox + pw / 2} y="222" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
          Normalized Time t / Tn
        </text>
        {/* Legend */}
        <g transform="translate(335, 22)">
          <rect width="176" height="66" rx="7" fill="white" fillOpacity="0.92" stroke="#cbd5e1" strokeWidth="1" />
          {series.map((s, idx) => (
            <g key={s.label} transform={`translate(10, ${14 + idx * 14})`}>
              <line x1="0" y1="0" x2="22" y2="0" stroke={s.color} strokeWidth="2.2" strokeDasharray={s.dash || undefined} />
              <text x="28" y="3.5" fontSize="9.5" fill="#1e293b">{s.label}</text>
            </g>
          ))}
        </g>
      </svg>
    );
  }

  // Fig 4.3: Duhamel Superposition (Impulse slices + shifted contributions + total sum)
  if (id === 'duhamel_superposition') {
    const wn = 2 * Math.PI;
    const pFn = (t: number) => (t <= 1.2 ? Math.sin((Math.PI * t) / 1.2) + 0.35 * Math.sin((2 * Math.PI * t) / 1.2) : 0);
    const decomp = computeDuhamelDecomposition({
      pFn,
      m: 1,
      k: wn * wn,
      zeta: 0.08,
      tTarget: 1.05,
      tMaxPlot: 1.8,
      numSlices: 8,
      plotSteps: 90,
    });
    const ox = 46;
    const pw = 468;
    const tMax = 1.8;
    const scaleX = (t: number) => ox + (t / tMax) * pw;

    // Top half: p(τ) slices (y: 18..96), Bottom half: responses (y: 112..205)
    const forcePts = decomp.tGrid.map((t, i) => ({ x: scaleX(t), y: 92 - decomp.forceGrid[i] * 56 }));
    const maxU = Math.max(0.01, ...decomp.uExactRef.map((v) => Math.abs(v)));
    const respPts = decomp.tGrid.map((t, i) => ({ x: scaleX(t), y: 162 - (decomp.uExactRef[i] / maxU) * 42 }));
    const dTau = 1.05 / 8;

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Duhamel integral superposition diagram">
        {/* Top panel: force slices */}
        <line x1={ox} y1="92" x2={ox + pw} y2="92" stroke="#64748b" strokeWidth="1.1" />
        <line x1={ox} y1="18" x2={ox} y2="96" stroke="#64748b" strokeWidth="1.1" />
        {decomp.slices.map((sl, idx) => {
          const x0 = scaleX(idx * dTau);
          const wBar = (dTau / tMax) * pw;
          const hBar = Math.max(0, sl.forceVal * 56);
          const highlight = idx === 3;
          return (
            <rect
              key={idx}
              x={x0}
              y={92 - hBar}
              width={Math.max(1, wBar - 1)}
              height={hBar}
              fill={highlight ? 'rgba(220,38,38,0.45)' : 'rgba(2,132,199,0.22)'}
              stroke={highlight ? '#dc2626' : '#0284c7'}
              strokeWidth="1"
            />
          );
        })}
        <polyline points={toPolyline(forcePts)} fill="none" stroke="#0f172a" strokeWidth="1.9" />
        <text x={ox + 6} y="28" fontSize="9.5" fontWeight="700" fill="#0f172a">
          1) Slice p(τ) into impulses Ij = p(τj) Δτ
        </text>

        {/* Vertical observation line t */}
        <line x1={scaleX(1.05)} y1="18" x2={scaleX(1.05)} y2="206" stroke="#dc2626" strokeWidth="1.3" strokeDasharray="4 3" />
        <text x={scaleX(1.05) + 5} y="30" fontSize="9.5" fontWeight="700" fill="#dc2626">t (now)</text>

        {/* Bottom panel: individual slice traces + sum */}
        <line x1={ox} y1="162" x2={ox + pw} y2="162" stroke="#64748b" strokeWidth="1.1" />
        <line x1={ox} y1="112" x2={ox} y2="204" stroke="#64748b" strokeWidth="1.1" />
        {decomp.slices.map((sl, idx) => {
          const pts = decomp.tGrid
            .map((t, i) => ({ x: scaleX(t), y: 162 - (sl.trace[i] / maxU) * 42 }))
            .filter((_, i) => decomp.tGrid[i] >= sl.tauMid);
          return (
            <polyline
              key={idx}
              points={toPolyline(pts)}
              fill="none"
              stroke={idx === 3 ? '#dc2626' : '#94a3b8'}
              strokeWidth={idx === 3 ? 1.8 : 1}
              strokeOpacity={idx === 3 ? 0.95 : 0.65}
            />
          );
        })}
        <polyline points={toPolyline(respPts)} fill="none" stroke="#059669" strokeWidth="2.4" />
        <text x={ox + 6} y="122" fontSize="9.5" fontWeight="700" fill="#065f46">
          2) Superpose shifted h(t − τj) → Total u(t)
        </text>
        <text x={ox + pw} y="217" textAnchor="end" fontSize="9.5" fill="#475569">Time τ, t (normalized by Tn)</text>
      </svg>
    );
  }

  // Fig 4.4: Step Force & Undamped vs Damped Response
  if (id === 'step_force_response') {
    const ox = 52;
    const baseY = 186;
    const pw = 460;
    const unitY = 66; // u/ust = 1 => 66px up
    const wn = 2 * Math.PI;
    const tMax = 3.0;
    const curves = [
      { z: 0, color: '#94a3b8', dash: '5 3', label: 'ζ = 0 (Rd = 2.00)' },
      { z: 0.05, color: '#0284c7', dash: '', label: 'ζ = 0.05 (Rd = 1.85)' },
      { z: 0.2, color: '#059669', dash: '', label: 'ζ = 0.20 (Rd = 1.53)' },
    ];
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Step force response diagram">
        <line x1={ox} y1={baseY} x2={ox + pw} y2={baseY} stroke="#475569" strokeWidth="1.3" />
        <line x1={ox} y1="28" x2={ox} y2={baseY} stroke="#475569" strokeWidth="1.3" />
        {/* Static equilibrium line u/ust = 1 */}
        <line x1={ox} y1={baseY - unitY} x2={ox + pw} y2={baseY - unitY} stroke="#d97706" strokeWidth="1.4" strokeDasharray="5 3" />
        <text x={ox - 6} y={baseY - unitY + 3} textAnchor="end" fontSize="9.5" fontWeight="700" fill="#b45309">1.0</text>
        {/* Peak line 2.0 */}
        <line x1={ox} y1={baseY - 2 * unitY} x2={ox + pw} y2={baseY - 2 * unitY} stroke="#e2e8f0" strokeWidth="1" />
        <text x={ox - 6} y={baseY - 2 * unitY + 3} textAnchor="end" fontSize="9.5" fontWeight="700" fill="#475569">2.0</text>
        {[0.5, 1, 1.5, 2, 2.5, 3].map((tk) => (
          <text key={tk} x={ox + (tk / tMax) * pw} y="201" textAnchor="middle" fontSize="9.5" fill="#475569">{tk}</text>
        ))}
        {curves.map((c) => {
          const pts: { x: number; y: number }[] = [];
          for (let i = 0; i <= 180; i++) {
            const t = (i / 180) * tMax;
            pts.push({ x: ox + (t / tMax) * pw, y: baseY - evalStepResponseNorm(t, wn, c.z) * unitY });
          }
          return (
            <polyline
              key={c.label}
              points={toPolyline(pts)}
              fill="none"
              stroke={c.color}
              strokeWidth={c.z === 0 ? 1.7 : 2.3}
              strokeDasharray={c.dash || undefined}
            />
          );
        })}
        {/* Peak dot at t = 0.5 Tn */}
        <circle cx={ox + (0.5 / tMax) * pw} cy={baseY - 2 * unitY} r="4" fill="#dc2626" />
        <text x={ox + (0.5 / tMax) * pw + 8} y={baseY - 2 * unitY - 4} fontSize="9.5" fontWeight="700" fill="#dc2626">
          Undamped Peak = 2.0 at Tn/2
        </text>
        <text x={ox + pw - 6} y={baseY - unitY - 5} textAnchor="end" fontSize="9.5" fontWeight="700" fill="#b45309">
          Static equilibrium (ust = F0/k)
        </text>
        <text x={ox + pw / 2} y="218" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
          Normalized Time t / Tn
        </text>
        <text x="16" y="110" fontSize="9.5" fontWeight="700" fill="#334155" transform="rotate(-90 16 110)" textAnchor="middle">
          u(t) / ust
        </text>
        {/* Legend */}
        <g transform="translate(342, 24)">
          <rect width="168" height="54" rx="7" fill="white" fillOpacity="0.92" stroke="#cbd5e1" strokeWidth="1" />
          {curves.map((c, i) => (
            <g key={c.label} transform={`translate(9, ${14 + i * 14})`}>
              <line x1="0" y1="0" x2="20" y2="0" stroke={c.color} strokeWidth="2.2" strokeDasharray={c.dash || undefined} />
              <text x="26" y="3.5" fontSize="9" fill="#1e293b">{c.label}</text>
            </g>
          ))}
        </g>
      </svg>
    );
  }

  // Fig 4.5: Ramp Force Response vs Quasi-Static & Damping Lag
  if (id === 'ramp_force_response') {
    const ox = 52;
    const baseY = 190;
    const pw = 456;
    const ph = 152;
    const wn = 2 * Math.PI;
    const tr = 1.5;
    const tMax = 2.4;
    const yMax = tMax / tr;
    const ptsQS: { x: number; y: number }[] = [];
    const ptsUnd: { x: number; y: number }[] = [];
    const ptsDmp: { x: number; y: number }[] = [];
    for (let i = 0; i <= 150; i++) {
      const t = (i / 150) * tMax;
      const x = ox + (t / tMax) * pw;
      ptsQS.push({ x, y: baseY - ((t / tr) / yMax) * ph });
      ptsUnd.push({ x, y: baseY - (evalRampResponseNorm(t, tr, wn, 0) / yMax) * ph });
      ptsDmp.push({ x, y: baseY - (evalRampResponseNorm(t, tr, wn, 0.25) / yMax) * ph });
    }
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Ramp force response diagram">
        <line x1={ox} y1={baseY} x2={ox + pw} y2={baseY} stroke="#475569" strokeWidth="1.3" />
        <line x1={ox} y1="26" x2={ox} y2={baseY} stroke="#475569" strokeWidth="1.3" />
        <polyline points={toPolyline(ptsQS)} fill="none" stroke="#94a3b8" strokeWidth="1.7" strokeDasharray="5 4" />
        <polyline points={toPolyline(ptsUnd)} fill="none" stroke="#0284c7" strokeWidth="2.1" />
        <polyline points={toPolyline(ptsDmp)} fill="none" stroke="#059669" strokeWidth="2.3" />
        {/* Lag callout */}
        <line x1={ox + (1.7 / tMax) * pw} y1={baseY - ((1.7 / tr) / yMax) * ph} x2={ox + (1.7 / tMax) * pw} y2={baseY - (evalRampResponseNorm(1.7, tr, wn, 0.25) / yMax) * ph} stroke="#dc2626" strokeWidth="2" />
        <text x={ox + (1.72 / tMax) * pw} y={baseY - ((1.45 / tr) / yMax) * ph} fontSize="9.5" fontWeight="700" fill="#dc2626">
          Viscous lag Δt = 2ζ / ωn
        </text>
        <text x={ox + pw / 2} y="214" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
          Normalized Time t / Tn (tr = 1.5 Tn)
        </text>
        <text x="16" y="110" fontSize="9.5" fontWeight="700" fill="#334155" transform="rotate(-90 16 110)" textAnchor="middle">
          u(t) / ust
        </text>
        <g transform="translate(66, 26)">
          <rect width="194" height="54" rx="7" fill="white" fillOpacity="0.92" stroke="#cbd5e1" strokeWidth="1" />
          <line x1="10" y1="14" x2="32" y2="14" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 3" />
          <text x="38" y="17.5" fontSize="9.2" fill="#1e293b">Quasi-static p(t)/k = t/tr</text>
          <line x1="10" y1="28" x2="32" y2="28" stroke="#0284c7" strokeWidth="2.2" />
          <text x="38" y="31.5" fontSize="9.2" fill="#1e293b">Undamped dynamic (ζ = 0)</text>
          <line x1="10" y1="42" x2="32" y2="42" stroke="#059669" strokeWidth="2.2" />
          <text x="38" y="45.5" fontSize="9.2" fill="#1e293b">Damped dynamic (ζ = 0.25)</text>
        </g>
      </svg>
    );
  }

  // Fig 4.6: Step with Finite Rise Time (tr/Tn = 0.1, 0.5, 1.0, 2.5)
  if (id === 'finite_rise_step') {
    const ox = 52;
    const baseY = 188;
    const pw = 456;
    const unitY = 66;
    const wn = 2 * Math.PI;
    const tMax = 4.0;
    const cases = [
      { tr: 0.1, color: '#dc2626', label: 'tr/Tn = 0.10 (Rd ≈ 1.98)' },
      { tr: 0.5, color: '#d97706', label: 'tr/Tn = 0.50 (Rd ≈ 1.64)' },
      { tr: 1.0, color: '#059669', label: 'tr/Tn = 1.00 (Zero residual!)' },
      { tr: 2.5, color: '#0284c7', label: 'tr/Tn = 2.50 (Rd ≈ 1.13)' },
    ];
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Finite rise time step response">
        <line x1={ox} y1={baseY} x2={ox + pw} y2={baseY} stroke="#475569" strokeWidth="1.3" />
        <line x1={ox} y1="24" x2={ox} y2={baseY} stroke="#475569" strokeWidth="1.3" />
        <line x1={ox} y1={baseY - unitY} x2={ox + pw} y2={baseY - unitY} stroke="#64748b" strokeWidth="1.1" strokeDasharray="4 3" />
        <text x={ox - 6} y={baseY - unitY + 3} textAnchor="end" fontSize="9.5" fill="#475569">1.0</text>
        <text x={ox - 6} y={baseY - 2 * unitY + 3} textAnchor="end" fontSize="9.5" fill="#475569">2.0</text>
        {[1, 2, 3, 4].map((tk) => (
          <text key={tk} x={ox + (tk / tMax) * pw} y="202" textAnchor="middle" fontSize="9.5" fill="#475569">{tk}</text>
        ))}
        {cases.map((cs) => {
          const pts: { x: number; y: number }[] = [];
          for (let i = 0; i <= 200; i++) {
            const t = (i / 200) * tMax;
            pts.push({ x: ox + (t / tMax) * pw, y: baseY - evalStepFiniteRiseNorm(t, cs.tr, wn, 0) * unitY });
          }
          return (
            <polyline
              key={cs.label}
              points={toPolyline(pts)}
              fill="none"
              stroke={cs.color}
              strokeWidth={cs.tr === 1.0 ? 2.6 : 1.9}
            />
          );
        })}
        <text x={ox + pw / 2} y="218" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
          Normalized Time t / Tn (Undamped ζ = 0)
        </text>
        <text x="16" y="108" fontSize="9.5" fontWeight="700" fill="#334155" transform="rotate(-90 16 108)" textAnchor="middle">
          u(t) / ust
        </text>
        <g transform="translate(312, 20)">
          <rect width="198" height="66" rx="7" fill="white" fillOpacity="0.93" stroke="#cbd5e1" strokeWidth="1" />
          {cases.map((cs, i) => (
            <g key={cs.label} transform={`translate(9, ${14 + i * 14})`}>
              <line x1="0" y1="0" x2="18" y2="0" stroke={cs.color} strokeWidth="2.3" />
              <text x="24" y="3.5" fontSize="8.8" fill="#1e293b">{cs.label}</text>
            </g>
          ))}
        </g>
      </svg>
    );
  }

  // Fig 4.7: Three Pulses Compare (Equal Amplitude F0 & Duration td = 0.60 Tn)
  if (id === 'three_pulses_compare') {
    const ox = 52;
    const pw = 456;
    const wn = 2 * Math.PI;
    const td = 0.6;
    const tMax = 2.0;
    const pulses = [
      { kind: 'rectangular' as const, color: '#dc2626', label: 'Rectangular (I = F0 td)' },
      { kind: 'half_sine' as const, color: '#0284c7', label: 'Half-Sine (I = 0.637 F0 td)' },
      { kind: 'triangular' as const, color: '#059669', label: 'Triangular (I = 0.50 F0 td)' },
    ];
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Three canonical pulses comparison">
        {/* Top strip: normalized force */}
        <line x1={ox} y1="68" x2={ox + pw} y2="68" stroke="#64748b" strokeWidth="1" />
        <line x1={ox + (td / tMax) * pw} y1="16" x2={ox + (td / tMax) * pw} y2="200" stroke="#94a3b8" strokeDasharray="4 3" strokeWidth="1.2" />
        <text x={ox + (td / tMax) * pw + 5} y="26" fontSize="9" fontWeight="700" fill="#475569">t = td (0.6 Tn)</text>
        {pulses.map((p) => {
          const pts: { x: number; y: number }[] = [];
          for (let i = 0; i <= 80; i++) {
            const t = (i / 80) * td;
            pts.push({ x: ox + (t / tMax) * pw, y: 68 - evalPulseForceNorm(p.kind, t, td) * 44 });
          }
          pts.push({ x: ox + (td / tMax) * pw, y: 68 });
          return <polyline key={p.kind} points={toPolyline(pts)} fill="none" stroke={p.color} strokeWidth="1.8" />;
        })}
        <text x={ox - 5} y="46" textAnchor="end" fontSize="9" fontWeight="700" fill="#334155">p/F0</text>

        {/* Bottom strip: response u(t)/ust */}
        <line x1={ox} y1="146" x2={ox + pw} y2="146" stroke="#64748b" strokeWidth="1.2" />
        <line x1={ox} y1="84" x2={ox} y2="202" stroke="#64748b" strokeWidth="1.2" />
        {pulses.map((p) => {
          const pts: { x: number; y: number }[] = [];
          for (let i = 0; i <= 180; i++) {
            const t = (i / 180) * tMax;
            pts.push({ x: ox + (t / tMax) * pw, y: 146 - evalPulseResponseNorm(p.kind, t, td, wn, 0) * 28 });
          }
          return <polyline key={p.kind} points={toPolyline(pts)} fill="none" stroke={p.color} strokeWidth="2.1" />;
        })}
        <text x={ox - 5} y="146" textAnchor="end" fontSize="9" fill="#475569">0</text>
        <text x={ox - 5} y="90" textAnchor="end" fontSize="9" fill="#475569">+2</text>
        <text x={ox - 5} y="200" textAnchor="end" fontSize="9" fill="#475569">-2</text>
        <text x={ox + pw / 2} y="218" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
          Normalized Time t / Tn (Forced Phase → Free Vibration)
        </text>
        <g transform="translate(322, 18)">
          <rect width="188" height="52" rx="7" fill="white" fillOpacity="0.93" stroke="#cbd5e1" strokeWidth="1" />
          {pulses.map((p, i) => (
            <g key={p.kind} transform={`translate(8, ${13 + i * 14})`}>
              <line x1="0" y1="0" x2="18" y2="0" stroke={p.color} strokeWidth="2.2" />
              <text x="24" y="3.5" fontSize="8.8" fill="#1e293b">{p.label}</text>
            </g>
          ))}
        </g>
      </svg>
    );
  }

  // Fig 4.8: Equal-Impulse Pulses at Short Duration td/Tn = 0.20 collapsing to I·h(t)
  if (id === 'equal_impulse_pulses') {
    const ox = 52;
    const cy = 122;
    const pw = 456;
    const wn = 2 * Math.PI;
    const td = 0.2;
    const tMax = 1.6;
    // Scale each pulse's F0 so total impulse I = 1 * td is identical: rect=1, half_sine=pi/2, tri=2
    const items = [
      { kind: 'rectangular' as const, mult: 1, color: '#dc2626', label: 'Rectangular (F0 = I/td)' },
      { kind: 'half_sine' as const, mult: Math.PI / 2, color: '#0284c7', label: 'Half-Sine (F0 = πI / 2td)' },
      { kind: 'triangular' as const, mult: 2, color: '#059669', label: 'Triangular (F0 = 2I / td)' },
    ];
    const scaleY = 58 / (2 * Math.PI * td); // normalize so pure-impulse peak = 58px
    const purePts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 160; i++) {
      const t = (i / 160) * tMax;
      purePts.push({ x: ox + (t / tMax) * pw, y: cy - evalPureImpulseApproxNorm('rectangular', t, td, wn, 0) * scaleY });
    }
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Equal impulse short pulses convergence">
        <rect x={ox} y="30" width={(td / tMax) * pw} height="172" fill="rgba(14,165,233,0.08)" />
        <line x1={ox + (td / tMax) * pw} y1="30" x2={ox + (td / tMax) * pw} y2="202" stroke="#0284c7" strokeDasharray="3 3" strokeWidth="1.1" />
        <text x={ox + (td / tMax) * pw + 4} y="42" fontSize="9" fontWeight="700" fill="#0369a1">td = 0.20 Tn</text>
        <line x1={ox} y1={cy} x2={ox + pw} y2={cy} stroke="#64748b" strokeWidth="1.2" />
        <line x1={ox} y1="30" x2={ox} y2="202" stroke="#64748b" strokeWidth="1.2" />
        <polyline points={toPolyline(purePts)} fill="none" stroke="#0f172a" strokeWidth="2.2" strokeDasharray="5 3" />
        {items.map((it) => {
          const pts: { x: number; y: number }[] = [];
          for (let i = 0; i <= 160; i++) {
            const t = (i / 160) * tMax;
            pts.push({ x: ox + (t / tMax) * pw, y: cy - it.mult * evalPulseResponseNorm(it.kind, t, td, wn, 0) * scaleY });
          }
          return <polyline key={it.kind} points={toPolyline(pts)} fill="none" stroke={it.color} strokeWidth="2" />;
        })}
        <text x={ox + pw / 2} y="218" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
          Normalized Time t / Tn — Equal Total Impulse I (Short Pulse)
        </text>
        <text x="16" y="116" fontSize="9.5" fontWeight="700" fill="#334155" transform="rotate(-90 16 116)" textAnchor="middle">
          u(t) / (I / mωn)
        </text>
        <g transform="translate(306, 20)">
          <rect width="204" height="66" rx="7" fill="white" fillOpacity="0.93" stroke="#cbd5e1" strokeWidth="1" />
          <line x1="9" y1="14" x2="27" y2="14" stroke="#0f172a" strokeWidth="2.2" strokeDasharray="4 2" />
          <text x="33" y="17.5" fontSize="8.8" fontWeight="700" fill="#0f172a">Pure Impulse I·h(t)</text>
          {items.map((it, i) => (
            <g key={it.kind} transform={`translate(9, ${28 + i * 14})`}>
              <line x1="0" y1="0" x2="18" y2="0" stroke={it.color} strokeWidth="2.2" />
              <text x="24" y="3.5" fontSize="8.8" fill="#1e293b">{it.label}</text>
            </g>
          ))}
        </g>
      </svg>
    );
  }

  // Fig 4.9: Shock Spectra Rd(td/Tn) for 3 Pulses + Finite-Rise Step
  if (id === 'shock_spectra_compare') {
    const ox = 52;
    const baseY = 188;
    const pw = 456;
    const maxR = 2.2;
    const ph = 154;
    const grid = Array.from({ length: 56 }, (_, i) => 0.04 + (i / 55) * 2.46);
    const specs = [
      { kind: 'rectangular' as const, color: '#dc2626', label: 'Rectangular Pulse' },
      { kind: 'half_sine' as const, color: '#0284c7', label: 'Half-Sine Pulse' },
      { kind: 'triangular' as const, color: '#059669', label: 'Sym. Triangular Pulse' },
      { kind: 'finite_rise_step' as const, color: '#7c3aed', label: 'Finite-Rise Step (tr/Tn)' },
    ];
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Shock spectra comparison">
        {/* Short-pulse shaded zone td/Tn <= 0.25 */}
        <rect x={ox} y="30" width={(0.25 / 2.5) * pw} height={baseY - 30} fill="rgba(245,158,11,0.12)" />
        <line x1={ox + (0.25 / 2.5) * pw} y1="30" x2={ox + (0.25 / 2.5) * pw} y2={baseY} stroke="#d97706" strokeDasharray="3 3" strokeWidth="1.2" />
        <text x={ox + (0.25 / 2.5) * pw + 4} y="42" fontSize="8.6" fontWeight="700" fill="#b45309">Short-pulse ≤ 0.25</text>

        <line x1={ox} y1={baseY} x2={ox + pw} y2={baseY} stroke="#475569" strokeWidth="1.3" />
        <line x1={ox} y1="28" x2={ox} y2={baseY} stroke="#475569" strokeWidth="1.3" />
        {[1.0, 2.0].map((v) => (
          <g key={v}>
            <line x1={ox} y1={baseY - (v / maxR) * ph} x2={ox + pw} y2={baseY - (v / maxR) * ph} stroke="#e2e8f0" strokeWidth="1" />
            <text x={ox - 6} y={baseY - (v / maxR) * ph + 3} textAnchor="end" fontSize="9.5" fill="#475569">{v.toFixed(1)}</text>
          </g>
        ))}
        {[0.5, 1.0, 1.5, 2.0, 2.5].map((xVal) => (
          <text key={xVal} x={ox + (xVal / 2.5) * pw} y="202" textAnchor="middle" fontSize="9.5" fill="#475569">{xVal}</text>
        ))}
        {specs.map((sp) => {
          const res = computeShockSpectrum({ kind: sp.kind, tdOverTnGrid: grid, zeta: 0 });
          const pts = res.map((r) => ({
            x: ox + (r.tdOverTn / 2.5) * pw,
            y: baseY - (r.RdMax / maxR) * ph,
          }));
          return <polyline key={sp.kind} points={toPolyline(pts)} fill="none" stroke={sp.color} strokeWidth="2.1" />;
        })}
        <text x={ox + pw / 2} y="218" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
          Duration Ratio td / Tn (or Rise Ratio tr / Tn)
        </text>
        <text x="16" y="110" fontSize="9.5" fontWeight="700" fill="#334155" transform="rotate(-90 16 110)" textAnchor="middle">
          Peak Rd = umax / ust
        </text>
        <g transform="translate(324, 108)">
          <rect width="184" height="66" rx="7" fill="white" fillOpacity="0.93" stroke="#cbd5e1" strokeWidth="1" />
          {specs.map((sp, i) => (
            <g key={sp.kind} transform={`translate(9, ${14 + i * 14})`}>
              <line x1="0" y1="0" x2="18" y2="0" stroke={sp.color} strokeWidth="2.2" />
              <text x="24" y="3.5" fontSize="8.8" fill="#1e293b">{sp.label}</text>
            </g>
          ))}
        </g>
      </svg>
    );
  }

  // Fig 4.10: Effect of Viscous Damping on Half-Sine Pulse (td/Tn = 0.60)
  if (id === 'damping_effect_step_pulse') {
    const ox = 52;
    const cy = 122;
    const pw = 456;
    const wn = 2 * Math.PI;
    const td = 0.6;
    const tMax = 2.8;
    const curves = [
      { z: 0, color: '#94a3b8', dash: '4 3', label: 'ζ = 0% (Undamped)' },
      { z: 0.05, color: '#0284c7', dash: '', label: 'ζ = 5% (Typical Steel/RC)' },
      { z: 0.15, color: '#059669', dash: '', label: 'ζ = 15% (Added Dampers)' },
      { z: 0.3, color: '#d97706', dash: '', label: 'ζ = 30% (Heavy Damping)' },
    ];
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Damping effect on half-sine pulse">
        <rect x={ox} y="24" width={(td / tMax) * pw} height="176" fill="rgba(14,165,233,0.07)" />
        <line x1={ox + (td / tMax) * pw} y1="24" x2={ox + (td / tMax) * pw} y2="200" stroke="#0284c7" strokeDasharray="3 3" strokeWidth="1.2" />
        <text x={ox + (td / tMax) * pw + 4} y="36" fontSize="8.8" fontWeight="700" fill="#0369a1">Pulse ends (t = td)</text>
        <line x1={ox} y1={cy} x2={ox + pw} y2={cy} stroke="#64748b" strokeWidth="1.2" />
        <line x1={ox} y1="24" x2={ox} y2="200" stroke="#64748b" strokeWidth="1.2" />
        {curves.map((c) => {
          const pts: { x: number; y: number }[] = [];
          for (let i = 0; i <= 200; i++) {
            const t = (i / 200) * tMax;
            pts.push({ x: ox + (t / tMax) * pw, y: cy - evalHalfSinePulseNorm(t, td, wn, c.z) * 44 });
          }
          return (
            <polyline
              key={c.label}
              points={toPolyline(pts)}
              fill="none"
              stroke={c.color}
              strokeWidth={c.z === 0 ? 1.6 : 2.1}
              strokeDasharray={c.dash || undefined}
            />
          );
        })}
        <text x={ox + pw / 2} y="218" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
          Normalized Time t / Tn — Modest 1st-Peak Drop vs. Rapid Post-Pulse Decay
        </text>
        <text x="16" y="114" fontSize="9.5" fontWeight="700" fill="#334155" transform="rotate(-90 16 114)" textAnchor="middle">
          u(t) / ust
        </text>
        <g transform="translate(322, 22)">
          <rect width="186" height="66" rx="7" fill="white" fillOpacity="0.93" stroke="#cbd5e1" strokeWidth="1" />
          {curves.map((c, i) => (
            <g key={c.label} transform={`translate(8, ${14 + i * 14})`}>
              <line x1="0" y1="0" x2="18" y2="0" stroke={c.color} strokeWidth="2.2" strokeDasharray={c.dash || undefined} />
              <text x="24" y="3.5" fontSize="8.8" fill="#1e293b">{c.label}</text>
            </g>
          ))}
        </g>
      </svg>
    );
  }

  // Fig 4.11: Base Ground Motion — üg(t), ug(t), Relative u(t) & Absolute uᵗ(t)
  const samples = simulateBasePulseGroundMotion({
    ag0: 3.5,
    pulsePeriodTp: 0.7,
    omegaN: 2 * Math.PI,
    zeta: 0.08,
    duration: 2.4,
    steps: 160,
  });
  const ox = 52;
  const pw = 456;
  const tMax = 2.4;
  const maxDisp = Math.max(
    0.01,
    ...samples.map((s) => Math.max(Math.abs(s.ug), Math.abs(s.uRel), Math.abs(s.uAbs)))
  );
  const scaleX = (t: number) => ox + (t / tMax) * pw;
  const agPts = samples.map((s) => ({ x: scaleX(s.t), y: 46 - (s.ag / 3.5) * 24 }));
  const ugPts = samples.map((s) => ({ x: scaleX(s.t), y: 156 - (s.ug / maxDisp) * 52 }));
  const uRelPts = samples.map((s) => ({ x: scaleX(s.t), y: 156 - (s.uRel / maxDisp) * 52 }));
  const uAbsPts = samples.map((s) => ({ x: scaleX(s.t), y: 156 - (s.uAbs / maxDisp) * 52 }));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Ground motion relative vs absolute displacement">
      {/* Top strip: ground acceleration üg(t) */}
      <line x1={ox} y1="46" x2={ox + pw} y2="46" stroke="#94a3b8" strokeWidth="1" />
      <polyline points={toPolyline(agPts)} fill="none" stroke="#d97706" strokeWidth="2" />
      <text x={ox + 6} y="24" fontSize="9.2" fontWeight="700" fill="#b45309">
        Ground Accel üg(t) (Full-cycle near-fault pulse)
      </text>

      {/* Bottom strip: ug, uRel, uAbs */}
      <line x1={ox} y1="156" x2={ox + pw} y2="156" stroke="#475569" strokeWidth="1.2" />
      <line x1={ox} y1="86" x2={ox} y2="200" stroke="#475569" strokeWidth="1.2" />
      <polyline points={toPolyline(ugPts)} fill="none" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 3" />
      <polyline points={toPolyline(uRelPts)} fill="none" stroke="#dc2626" strokeWidth="2.2" />
      <polyline points={toPolyline(uAbsPts)} fill="none" stroke="#0284c7" strokeWidth="2.2" />
      <text x={ox + pw / 2} y="217" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
        Time t (s) — Relative Drift u(t) Decays to 0 While uᵗ(t) Settles at Permanent Offset Dg
      </text>
      <g transform="translate(310, 12)">
        <rect width="198" height="54" rx="7" fill="white" fillOpacity="0.93" stroke="#cbd5e1" strokeWidth="1" />
        <line x1="8" y1="13" x2="26" y2="13" stroke="#64748b" strokeWidth="2" strokeDasharray="4 2" />
        <text x="32" y="16.5" fontSize="8.8" fill="#1e293b">Ground ug(t) (Permanent Dg)</text>
        <line x1="8" y1="27" x2="26" y2="27" stroke="#dc2626" strokeWidth="2.2" />
        <text x="32" y="30.5" fontSize="8.8" fill="#991b1b">Relative Drift u(t) → Base Shear</text>
        <line x1="8" y1="41" x2="26" y2="41" stroke="#0284c7" strokeWidth="2.2" />
        <text x="32" y="44.5" fontSize="8.8" fill="#0369a1">Absolute Roof uᵗ(t) = u + ug</text>
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------------------
// 4. DIAGRAM CARD WRAPPER
// ---------------------------------------------------------------------------

export const ChopraCh04DiagramCard: React.FC<{
  id: Ch04DiagramId;
  isFa: boolean;
}> = ({ id, isFa }) => {
  const spec = CH04_DIAGRAM_SPECS.find((d) => d.id === id);
  if (!spec) return null;

  return (
    <figure className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white/95 dark:bg-slate-900/75 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200/70 dark:border-slate-700/60 flex items-baseline justify-between gap-2 flex-wrap">
        <div className="min-w-0">
          <span className="text-[11px] font-bold text-sky-700 dark:text-sky-300 me-2">
            {spec.figNum}
          </span>
          <span className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-slate-100">
            <RichMathText text={isFa ? spec.titleFa : spec.titleEn} />
          </span>
        </div>
      </div>

      <div className="p-3 sm:p-4 bg-slate-50/60 dark:bg-slate-950/50">
        <Ch04DiagramSvg id={id} />
      </div>

      <figcaption className="px-4 py-3 border-t border-slate-200/70 dark:border-slate-700/60 space-y-2 text-xs leading-relaxed">
        <p className="text-slate-700 dark:text-slate-300">
          <RichMathText text={isFa ? spec.captionFa : spec.captionEn} />
        </p>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-600 dark:text-slate-400">
          {(isFa ? spec.componentsFa : spec.componentsEn).map((comp, idx) => (
            <span key={idx} className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
              <RichMathText text={comp} />
            </span>
          ))}
        </div>
        <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
          <span className="font-bold me-1">{isFa ? 'هدف آموزشی:' : 'Learning Goal:'}</span>
          <RichMathText text={isFa ? spec.educationalGoalFa : spec.educationalGoalEn} />
        </div>
      </figcaption>
    </figure>
  );
};
