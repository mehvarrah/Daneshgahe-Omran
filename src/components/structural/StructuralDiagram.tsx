import React, { useId } from 'react';
import type { LessonDiagramType } from '../../data/university_lessons_types';
import { SvgSymText } from '../lesson/TextbookMath';

interface StructuralDiagramProps {
  type: LessonDiagramType;
  params?: Record<string, number | string>;
  lang?: 'fa' | 'en';
}

export const StructuralDiagram: React.FC<StructuralDiagramProps> = ({
  type,
  params,
  lang = 'fa',
}) => {
  const uid = useId().replace(/:/g, '');

  if (type === 'struct_load_path') {
    const arrRed = `lpRed_${uid}`;
    const arrTeal = `lpTeal_${uid}`;
    const arrSky = `lpSky_${uid}`;
    return (
      <svg viewBox="0 0 440 245" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id={arrRed} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
          <marker id={arrTeal} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#173B59" />
          </marker>
          <marker id={arrSky} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#2B5E86" />
          </marker>
        </defs>
        {/* Title */}
        <text x="16" y="19" fontSize="10.8" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'مسیر انتقال بار ثقلی و قرارداد محورهای مختصات' : 'Gravity Load Path & Global Coordinate Convention'}
        </text>

        {/* UDL Label & Arrows (cleanly above slab, zero overlap) */}
        <text x="154" y="34" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#e11d48">
          w = D + L (kN/m²)
        </text>
        {[56, 88, 120, 154, 188, 220, 252].map((x) => (
          <line key={x} x1={x} y1="39" x2={x} y2="54" stroke="#e11d48" strokeWidth="1.7" markerEnd={`url(#${arrRed})`} />
        ))}

        {/* Slab */}
        <rect x="38" y="57" width="232" height="15" rx="2" fill="#EEF3F7" stroke="#2B5E86" strokeWidth="1.6" />
        <text x="154" y="68" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? '۱. دال (Slab)' : '1. Slab'}
        </text>

        {/* Main Beam / Girder */}
        <rect x="46" y="72" width="216" height="16" rx="2" fill="#E6EEF5" stroke="#173B59" strokeWidth="1.8" />
        <text x="154" y="83.5" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? '۲. تیر (برش V + لنگر M)' : '2. Beam (V + M)'}
        </text>

        {/* Columns */}
        <rect x="52" y="88" width="14" height="80" fill="#e2e8f0" stroke="#334155" strokeWidth="1.8" />
        <rect x="242" y="88" width="14" height="80" fill="#e2e8f0" stroke="#334155" strokeWidth="1.8" />
        <line x1="59" y1="96" x2="59" y2="159" stroke="#173B59" strokeWidth="2" markerEnd={`url(#${arrTeal})`} />
        <line x1="249" y1="96" x2="249" y2="159" stroke="#173B59" strokeWidth="2" markerEnd={`url(#${arrTeal})`} />
        <text x="154" y="131" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
          {lang === 'fa' ? '۳. ستون (فشار محوری N)' : '3. Column (Axial N)'}
        </text>

        {/* Footings + Soil Pressure */}
        <rect x="34" y="168" width="50" height="16" rx="2" fill="#cbd5e1" stroke="#334155" strokeWidth="1.8" />
        <rect x="224" y="168" width="50" height="16" rx="2" fill="#cbd5e1" stroke="#334155" strokeWidth="1.8" />
        <line x1="22" y1="185" x2="286" y2="185" stroke="#0066D6" strokeWidth="1.5" strokeDasharray="4 3" />
        {[42, 59, 76, 232, 249, 266].map((x) => (
          <line key={x} x1={x} y1="205" x2={x} y2="188" stroke="#007AFF" strokeWidth="1.8" markerEnd={`url(#${arrSky})`} />
        ))}
        <text x="154" y="179" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#0066D6">
          {lang === 'fa' ? '۴. پی و عکس‌العمل خاک (q)' : '4. Footing → Soil (q)'}
        </text>

        {/* Coordinate axes & Sign Convention panel */}
        <rect x="300" y="38" width="128" height="152" rx="8" fill="#F4F6F8" stroke="#cbd5e1" strokeWidth="1.2" />
        <text x="364" y="54" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'دستگاه مختصات' : 'Axes & Signs'}
        </text>
        <line x1="326" y1="130" x2="394" y2="130" stroke="#2B5E86" strokeWidth="2" markerEnd={`url(#${arrSky})`} />
        <line x1="326" y1="130" x2="326" y2="76" stroke="#173B59" strokeWidth="2" markerEnd={`url(#${arrTeal})`} />
        <path d="M 353 111 A 17 17 0 1 0 368 98" fill="none" stroke="#e11d48" strokeWidth="1.8" markerEnd={`url(#${arrRed})`} />
        <text x="398" y="133" fontSize="9.8" fontWeight="700" fill="#2B5E86">+X</text>
        <text x="326" y="70" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#173B59">+Y</text>
        <text x="378" y="86" textAnchor="middle" fontSize="9" fontWeight="700" fill="#e11d48">+M (CCW)</text>
        <text x="364" y="156" textAnchor="middle" fontSize="8.3" fill="#475569">
          {lang === 'fa' ? 'تار پایین کششی (+M تیر)' : 'Beam Sagging: +M'}
        </text>
        <text x="364" y="172" textAnchor="middle" fontSize="8.3" fill="#475569">
          {lang === 'fa' ? 'تحلیل: (P,E,I) → V,M,Δ' : 'Analysis → V, M, Δ'}
        </text>

        {/* Footer note */}
        <text x="16" y="232" fontSize="9.2" fontWeight="600" fill="#475569">
          {lang === 'fa'
            ? 'چیدمان سلسله‌مراتبی بار: سقف → تیر فرعی → تیر اصلی → ستون → پی → بستر خاک'
            : 'Load hierarchy: Slab → Joist/Girder → Column → Footing → Subgrade Soil'}
        </text>
      </svg>
    );
  }

  if (type === 'struct_prereq_fbd_chain') {
    const arrRed = `prRed_${uid}`;
    const arrTeal = `prTeal_${uid}`;
    const arrSky = `prSky_${uid}`;
    return (
      <svg viewBox="0 0 440 235" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id={arrRed} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
          <marker id={arrTeal} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#173B59" />
          </marker>
          <marker id={arrSky} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#2B5E86" />
          </marker>
        </defs>

        {/* Panel 1: Vector Resolution */}
        <rect x="12" y="14" width="198" height="106" rx="8" fill="#F4F6F8" stroke="#cbd5e1" />
        <text x="22" y="32" fontSize="10" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? '۱. تجزیه بردار نیرو' : '1. Force Decomposition'}
        </text>
        <line x1="36" y1="98" x2="178" y2="98" stroke="#94a3b8" strokeWidth="1.2" />
        <line x1="36" y1="98" x2="36" y2="42" stroke="#94a3b8" strokeWidth="1.2" />
        <line x1="36" y1="98" x2="145" y2="54" stroke="#e11d48" strokeWidth="2.4" markerEnd={`url(#${arrRed})`} />
        <line x1="36" y1="98" x2="145" y2="98" stroke="#2B5E86" strokeWidth="2" strokeDasharray="3 2" markerEnd={`url(#${arrSky})`} />
        <line x1="145" y1="98" x2="145" y2="54" stroke="#173B59" strokeWidth="2" strokeDasharray="3 2" markerEnd={`url(#${arrTeal})`} />
        <text x="88" y="64" fontSize="10" fontWeight="700" fill="#e11d48">F</text>
        <text x="68" y="92" fontSize="9.5" fill="#334155">θ</text>
        <text x="82" y="112" fontSize="9.5" fontWeight="700" fill="#2B5E86">Fx = F·cosθ</text>
        <text x="150" y="78" fontSize="9.5" fontWeight="700" fill="#173B59">Fy = F·sinθ</text>

        {/* Panel 2: Rigid Body FBD */}
        <rect x="224" y="14" width="204" height="106" rx="8" fill="#F4F6F8" stroke="#cbd5e1" />
        <text x="234" y="32" fontSize="10" fontWeight="700" fill="#2B5E86">
          {lang === 'fa' ? '۲. نمودار جسم آزاد (FBD)' : '2. Free-Body Diagram'}
        </text>
        <line x1="252" y1="74" x2="396" y2="74" stroke="#334155" strokeWidth="4" />
        <line x1="324" y1="42" x2="324" y2="71" stroke="#e11d48" strokeWidth="2.2" markerEnd={`url(#${arrRed})`} />
        <text x="330" y="54" fontSize="9.5" fontWeight="700" fill="#e11d48">P</text>
        <line x1="252" y1="106" x2="252" y2="78" stroke="#173B59" strokeWidth="2.2" markerEnd={`url(#${arrTeal})`} />
        <line x1="226" y1="74" x2="248" y2="74" stroke="#173B59" strokeWidth="2" markerEnd={`url(#${arrTeal})`} />
        <line x1="396" y1="106" x2="396" y2="78" stroke="#173B59" strokeWidth="2.2" markerEnd={`url(#${arrTeal})`} />
        <text x="256" y="106" fontSize="9" fontWeight="700" fill="#173B59">Ay</text>
        <text x="228" y="66" fontSize="9" fontWeight="700" fill="#173B59">Ax</text>
        <text x="401" y="106" fontSize="9" fontWeight="700" fill="#173B59">By</text>

        {/* Panel 3: Differential & Integral Calculus Chain */}
        <rect x="12" y="132" width="416" height="90" rx="8" fill="#F4F6F8" stroke="#C4D2DD" />
        <text x="24" y="150" fontSize="10.5" fontWeight="700" fill="#173B59">
          {lang === 'fa'
            ? '۳. زنجیره دیفرانسیلی و انتگرالی تیر (از بار تا خیز)'
            : '3. Beam Calculus Chain: Load → Shear → Moment → Deflection'}
        </text>

        {/* 4 connected boxes */}
        {[
          { x: 24, t: 'w(x)', s: lang === 'fa' ? 'بار' : 'Load', c: '#e11d48' },
          { x: 130, t: 'V(x)', s: 'dV/dx = -w', c: '#2B5E86' },
          { x: 236, t: 'M(x)', s: 'dM/dx = V', c: '#173B59' },
          { x: 342, t: 'y(x)', s: "EI y'' = M", c: '#647783' },
        ].map((b, i) => (
          <g key={b.t}>
            <rect x={b.x} y="162" width="76" height="44" rx="6" fill="#ffffff" stroke={b.c} strokeWidth="1.6" />
            <text x={b.x + 38} y="180" textAnchor="middle" fontSize="11" fontWeight="700" fill={b.c}>{b.t}</text>
            <text x={b.x + 38} y="196" textAnchor="middle" fontSize="8.8" fontWeight="600" fill="#475569">{b.s}</text>
            {i < 3 && (
              <line
                x1={b.x + 78}
                y1="184"
                x2={b.x + 104}
                y2="184"
                stroke="#334155"
                strokeWidth="1.8"
                markerEnd={`url(#${arrTeal})`}
              />
            )}
          </g>
        ))}
      </svg>
    );
  }

  if (type === 'struct_supports_dof') {
    const arrRed = `sdRed_${uid}`;
    const arrTeal = `sdTeal_${uid}`;
    return (
      <svg viewBox="0 0 440 245" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id={arrRed} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
          <marker id={arrTeal} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#173B59" />
          </marker>
        </defs>
        <text x="16" y="20" fontSize="11" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'تکیه‌گاه‌های دوبعدی: واکنش‌های مقید در برابر درجات آزادی (DOF)' : '2D Supports: Restrained Reactions vs. Free Degrees of Freedom'}
        </text>

        {/* Roller */}
        <rect x="14" y="34" width="130" height="88" rx="8" fill="#F4F6F8" stroke="#cbd5e1" />
        <text x="24" y="51" fontSize="10" fontWeight="700" fill="#2B5E86">1. {lang === 'fa' ? 'غلتکی (Roller)' : 'Roller'}</text>
        <line x1="42" y1="74" x2="112" y2="74" stroke="#334155" strokeWidth="3.5" />
        <circle cx="77" cy="82" r="7" fill="#2B5E86" />
        <line x1="58" y1="90" x2="96" y2="90" stroke="#647783" strokeWidth="2" />
        <line x1="77" y1="112" x2="77" y2="92" stroke="#e11d48" strokeWidth="2" markerEnd={`url(#${arrRed})`} />
        <text x="86" y="108" fontSize="9.5" fontWeight="700" fill="#e11d48">Ry (r=1)</text>
        <text x="22" y="116" fontSize="8.5" fill="#475569">Free: Δx, θ</text>

        {/* Pin */}
        <rect x="155" y="34" width="130" height="88" rx="8" fill="#F4F6F8" stroke="#cbd5e1" />
        <text x="165" y="51" fontSize="10" fontWeight="700" fill="#173B59">2. {lang === 'fa' ? 'مفصلی (Pin)' : 'Pin / Hinge'}</text>
        <line x1="185" y1="74" x2="255" y2="74" stroke="#334155" strokeWidth="3.5" />
        <polygon points="220,74 211,90 229,90" fill="#173B59" />
        <line x1="220" y1="112" x2="220" y2="93" stroke="#e11d48" strokeWidth="2" markerEnd={`url(#${arrRed})`} />
        <line x1="188" y1="82" x2="210" y2="82" stroke="#e11d48" strokeWidth="2" markerEnd={`url(#${arrRed})`} />
        <text x="228" y="108" fontSize="9.5" fontWeight="700" fill="#e11d48">Rx, Ry (r=2)</text>
        <text x="162" y="116" fontSize="8.5" fill="#475569">Free: θ</text>

        {/* Fixed */}
        <rect x="296" y="34" width="130" height="88" rx="8" fill="#F4F6F8" stroke="#cbd5e1" />
        <text x="306" y="51" fontSize="10" fontWeight="700" fill="#334155">3. {lang === 'fa' ? 'گیردار (Fixed)' : 'Fixed'}</text>
        <rect x="318" y="60" width="8" height="36" fill="#334155" />
        <line x1="326" y1="78" x2="404" y2="78" stroke="#334155" strokeWidth="3.5" />
        <line x1="322" y1="112" x2="322" y2="98" stroke="#e11d48" strokeWidth="1.8" markerEnd={`url(#${arrRed})`} />
        <line x1="300" y1="78" x2="316" y2="78" stroke="#e11d48" strokeWidth="1.8" markerEnd={`url(#${arrRed})`} />
        <path d="M 338 66 A 12 12 0 1 0 342 89" fill="none" stroke="#e11d48" strokeWidth="1.8" markerEnd={`url(#${arrRed})`} />
        <text x="421" y="106" textAnchor="end" fontSize="8.8" fontWeight="700" fill="#e11d48">Rx, Ry, M (r=3)</text>
        <text x="304" y="116" fontSize="8.5" fill="#475569">Free: 0 DOF</text>

        {/* Internal Hinge + Stability Check */}
        <rect x="14" y="132" width="412" height="98" rx="8" fill="#FBF5EA" stroke="#007AFF" />
        <text x="26" y="150" fontSize="10" fontWeight="700" fill="#0066D6">
          {lang === 'fa' ? '۴. مفصل داخلی (c = n - 1) و مقایسه پایداری هندسی' : '4. Internal Hinge (c = n - 1) & Geometric Stability Check'}
        </text>
        <line x1="34" y1="184" x2="112" y2="184" stroke="#173B59" strokeWidth="3.5" />
        <circle cx="117" cy="184" r="5" fill="#ffffff" stroke="#e11d48" strokeWidth="2.2" />
        <line x1="122" y1="184" x2="196" y2="184" stroke="#173B59" strokeWidth="3.5" />
        <text x="117" y="207" textAnchor="middle" fontSize="9" fontWeight="700" fill="#e11d48">M = 0 (c = 1)</text>

        {/* Unstable parallel comparison */}
        <line x1="238" y1="184" x2="404" y2="184" stroke="#e11d48" strokeWidth="3" />
        <circle cx="255" cy="191" r="5" fill="#e11d48" />
        <circle cx="321" cy="191" r="5" fill="#e11d48" />
        <circle cx="387" cy="191" r="5" fill="#e11d48" />
        <text x="321" y="212" textAnchor="middle" fontSize="9" fontWeight="700" fill="#e11d48">
          {lang === 'fa' ? 'خطا: ۳ غلتک موازی (r=3 ولی ناپایدار در X)' : 'Unstable: 3 parallel rollers (ΣFx ≠ 0)'}
        </text>
      </svg>
    );
  }

  if (type === 'struct_det_beam_nvm') {
    const arrRed = `dbRed_${uid}`;
    const arrTeal = `dbTeal_${uid}`;
    return (
      <svg viewBox="0 0 440 275" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id={arrRed} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
          <marker id={arrTeal} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#173B59" />
          </marker>
        </defs>
        <text x="16" y="19" fontSize="10.5" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'تطابق هم‌زمان FBD، نمودار برش V، لنگر M و منحنی تغییرشکل' : 'Aligned FBD → Shear V(x) → Moment M(x) → Elastic Deflection y(x)'}
        </text>

        {/* Top: Simple Beam with UDL + Point Load */}
        <rect x="46" y="34" width="320" height="14" fill="#E5F2FF" fillOpacity="0.65" stroke="#007AFF" strokeWidth="1" />
        <line x1="206" y1="24" x2="206" y2="48" stroke="#e11d48" strokeWidth="2.2" markerEnd={`url(#${arrRed})`} />
        <text x="213" y="32" fontSize="9.5" fontWeight="700" fill="#e11d48">P</text>
        <text x="80" y="44" fontSize="9" fontWeight="700" fill="#0066D6">w (kN/m)</text>
        <line x1="46" y1="50" x2="366" y2="50" stroke="#334155" strokeWidth="3.8" />
        <polygon points="46,50 40,61 52,61" fill="#173B59" />
        <circle cx="366" cy="56" r="5" fill="#2B5E86" />
        <line x1="206" y1="52" x2="206" y2="255" stroke="#cbd5e1" strokeDasharray="3 3" />

        {/* SFD */}
        <text x="12" y="96" fontSize="9.5" fontWeight="700" fill="#173B59">V(x)</text>
        <line x1="46" y1="98" x2="366" y2="98" stroke="#94a3b8" strokeWidth="1" />
        <polygon points="46,98 46,72 206,84 206,98" fill="#D5E3EE" fillOpacity="0.7" stroke="#173B59" strokeWidth="1.6" />
        <polygon points="206,98 206,112 366,124 366,98" fill="#fecdd3" fillOpacity="0.7" stroke="#e11d48" strokeWidth="1.6" />
        <text x="214" y="88" fontSize="8.8" fontWeight="700" fill="#475569">{lang === 'fa' ? 'پرش ΔV = -P' : 'Jump ΔV = -P'}</text>

        {/* BMD */}
        <text x="12" y="162" fontSize="9.5" fontWeight="700" fill="#2B5E86">M(x)</text>
        <line x1="46" y1="142" x2="366" y2="142" stroke="#94a3b8" strokeWidth="1" />
        <path d="M 46 142 Q 126 168 206 184 Q 286 168 366 142 Z" fill="#D5E3EE" fillOpacity="0.7" stroke="#2B5E86" strokeWidth="1.8" />
        <text x="212" y="185" fontSize="9" fontWeight="700" fill="#2B5E86">M_max (V=0)</text>

        {/* Deflected shape */}
        <text x="12" y="226" fontSize="9.5" fontWeight="700" fill="#647783">y(x)</text>
        <line x1="46" y1="214" x2="366" y2="214" stroke="#cbd5e1" strokeDasharray="4 3" />
        <path d="M 46 214 Q 206 254 366 214" fill="none" stroke="#647783" strokeWidth="2.4" />
        <line x1="46" y1="214" x2="88" y2="225" stroke="#173B59" strokeWidth="1.4" strokeDasharray="2 2" />
        <text x="92" y="232" fontSize="8.8" fontWeight="700" fill="#173B59">θ_A</text>
        <text x="212" y="246" fontSize="9" fontWeight="700" fill="#647783">y_max (θ = 0)</text>

        <text x="16" y="266" fontSize="9" fontWeight="600" fill="#475569">
          {lang === 'fa' ? 'تار پایین کششی (+M) → انحنای رو به بالا (لبخندی / Concave Up)' : 'Positive sagging moment (+M) curves beam concave upward'}
        </text>
      </svg>
    );
  }

  if (type === 'struct_truss_joints_sections') {
    const arrRed = `trRed_${uid}`;
    const arrTeal = `trTeal_${uid}`;
    return (
      <svg viewBox="0 0 440 235" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id={arrRed} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
          <marker id={arrTeal} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#173B59" />
          </marker>
        </defs>
        <text x="16" y="19" fontSize="10.5" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'تحلیل خرپای معین: روش گره‌ها، روش مقاطع (ریتر) و عضو صفر' : 'Determinate Truss: Method of Joints, Ritter Section Cut & Zero-Force Bar'}
        </text>

        {/* Left: Truss & Section cut */}
        <polygon points="36,145 126,75 216,145" fill="none" stroke="#334155" strokeWidth="2.4" />
        <line x1="126" y1="75" x2="126" y2="145" stroke="#94a3b8" strokeWidth="2.2" strokeDasharray="4 2" />
        <line x1="126" y1="75" x2="296" y2="75" stroke="#e11d48" strokeWidth="2.6" />
        <line x1="216" y1="145" x2="296" y2="145" stroke="#2B5E86" strokeWidth="2.6" />
        <line x1="216" y1="145" x2="296" y2="75" stroke="#173B59" strokeWidth="2.2" />
        <line x1="296" y1="75" x2="296" y2="145" stroke="#334155" strokeWidth="2.2" />
        <polygon points="36,145 30,157 42,157" fill="#173B59" />
        <circle cx="296" cy="151" r="5" fill="#2B5E86" />
        <line x1="126" y1="45" x2="126" y2="72" stroke="#e11d48" strokeWidth="2.2" markerEnd={`url(#${arrRed})`} />
        <text x="132" y="55" fontSize="9.5" fontWeight="700" fill="#e11d48">P</text>

        {/* Dashed Ritter cut line */}
        <line x1="176" y1="54" x2="176" y2="165" stroke="#647783" strokeWidth="2" strokeDasharray="5 3" />
        <text x="176" y="177" textAnchor="middle" fontSize="9" fontWeight="700" fill="#647783">Section a-a (≤3 bars)</text>
        <text x="126" y="160" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#647783">Zero-Force (N=0)</text>

        {/* Right: Joint FBD box */}
        <rect x="315" y="38" width="114" height="142" rx="8" fill="#F4F6F8" stroke="#cbd5e1" />
        <text x="372" y="55" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2B5E86">
          {lang === 'fa' ? 'FBD گره (۲ مجهول)' : 'Joint FBD (2 eqns)'}
        </text>
        <circle cx="350" cy="112" r="4.5" fill="#173B59" />
        <line x1="350" y1="112" x2="405" y2="112" stroke="#2B5E86" strokeWidth="2" markerEnd={`url(#${arrTeal})`} />
        <line x1="350" y1="112" x2="395" y2="75" stroke="#e11d48" strokeWidth="2" markerEnd={`url(#${arrRed})`} />
        <line x1="350" y1="145" x2="350" y2="117" stroke="#173B59" strokeWidth="2" markerEnd={`url(#${arrTeal})`} />
        <text x="424" y="72" textAnchor="end" fontSize="8.8" fontWeight="700" fill="#e11d48">N_diag</text>
        <text x="424" y="126" textAnchor="end" fontSize="8.8" fontWeight="700" fill="#2B5E86">N_bot (T)</text>
        <text x="372" y="164" textAnchor="middle" fontSize="8.5" fill="#475569">∑Fx=0, ∑Fy=0</text>

        <text x="16" y="216" fontSize="9" fontWeight="600" fill="#475569">
          {lang === 'fa' ? 'قرمز = فشار (C) | آبی = کشش (T) | خط‌چین = عضو صفر بدون بار در گره هم‌امتداد' : 'Red = Compression (C) | Blue = Tension (T) | Dashed = Zero-Force bar'}
        </text>
      </svg>
    );
  }

  if (type === 'struct_det_frame_arch') {
    const arrRed = `faRed_${uid}`;
    const arrTeal = `faTeal_${uid}`;
    return (
      <svg viewBox="0 0 440 230" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id={arrRed} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
          <marker id={arrTeal} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#173B59" />
          </marker>
        </defs>
        <text x="16" y="19" fontSize="10.5" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'قاب سه‌مفصلی و قوس سه‌مفصلی معین (r = 4, c = 1 → Ds = 0)' : 'Determinate 3-Hinged Frame & 3-Hinged Arch (r = 4, c = 1 → Ds = 0)'}
        </text>

        {/* Left: 3-Hinged Frame */}
        <polyline points="42,174 42,66 196,66 196,174" fill="none" stroke="#334155" strokeWidth="3.5" />
        <circle cx="119" cy="66" r="5" fill="#ffffff" stroke="#e11d48" strokeWidth="2.2" />
        <polygon points="42,174 35,187 49,187" fill="#173B59" />
        <polygon points="196,174 189,187 203,187" fill="#173B59" />
        <line x1="14" y1="66" x2="39" y2="66" stroke="#e11d48" strokeWidth="2.2" markerEnd={`url(#${arrRed})`} />
        <text x="16" y="57" fontSize="9.5" fontWeight="700" fill="#e11d48">F_lat</text>
        <text x="119" y="54" textAnchor="middle" fontSize="9" fontWeight="700" fill="#e11d48">Mc = 0</text>
        <text x="119" y="128" textAnchor="middle" fontSize="9" fontWeight="700" fill="#173B59">Ax, Ay, Bx, By</text>

        {/* Right: 3-Hinged Arch */}
        <path d="M 244 174 Q 326 42 408 174" fill="none" stroke="#2B5E86" strokeWidth="3.5" />
        <circle cx="326" cy="108" r="5" fill="#ffffff" stroke="#e11d48" strokeWidth="2.2" />
        <polygon points="244,174 237,187 251,187" fill="#173B59" />
        <polygon points="408,174 401,187 415,187" fill="#173B59" />
        <line x1="326" y1="68" x2="326" y2="100" stroke="#e11d48" strokeWidth="2.2" markerEnd={`url(#${arrRed})`} />
        <line x1="218" y1="174" x2="238" y2="174" stroke="#173B59" strokeWidth="2" markerEnd={`url(#${arrTeal})`} />
        <line x1="434" y1="174" x2="414" y2="174" stroke="#173B59" strokeWidth="2" markerEnd={`url(#${arrTeal})`} />
        <text x="333" y="80" fontSize="9.5" fontWeight="700" fill="#e11d48">P</text>
        <text x="326" y="130" textAnchor="middle" fontSize="9" fontWeight="700" fill="#2B5E86">H = M_beam / h</text>
        <text x="234" y="164" fontSize="8.8" fontWeight="700" fill="#173B59">H</text>
        <text x="415" y="164" fontSize="8.8" fontWeight="700" fill="#173B59">H</text>

        <text x="16" y="216" fontSize="9" fontWeight="600" fill="#475569">
          {lang === 'fa' ? 'رانش افقی H در قوس، لنگر خمشی دهانه را کاهش داده و بار را به فشار محوری تبدیل می‌کند' : 'Horizontal arch thrust H reduces span bending moment by carrying load via axial thrust'}
        </text>
      </svg>
    );
  }

  if (type === 'struct_determinacy') {
    return (
      <svg viewBox="0 0 420 210" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        {/* Top: Determinate beam r=3 */}
        <text x="16" y="22" fontSize="11" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? '۱. معین استاتیکی (r = 3, Ds = 0)' : '1. Statically Determinate (r = 3, Ds = 0)'}
        </text>
        <line x1="40" y1="54" x2="360" y2="54" stroke="#334155" strokeWidth="4" />
        <polygon points="40,54 32,70 48,70" fill="#173B59" />
        <circle cx="360" cy="61" r="6" fill="#2B5E86" />
        <line x1="346" y1="70" x2="374" y2="70" stroke="#647783" strokeWidth="2" />
        <text x="54" y="45" fontSize="10" fill="#647783">Pin (Rx, Ry)</text>
        <text x="305" y="45" fontSize="10" fill="#647783">Roller (Ry)</text>

        {/* Middle: Indeterminate frame Ds = 3 */}
        <text x="16" y="106" fontSize="11" fontWeight="700" fill="#2B5E86">
          {lang === 'fa' ? '۲. نامعین از درجه ۳ (3m + r - 3j = 3)' : '2. Indeterminate Frame (Ds = 3m + r - 3j = 3)'}
        </text>
        <polyline points="80,178 80,124 220,124 220,178" fill="none" stroke="#2B5E86" strokeWidth="4" />
        <line x1="65" y1="180" x2="95" y2="180" stroke="#334155" strokeWidth="3" />
        <line x1="205" y1="180" x2="235" y2="180" stroke="#334155" strokeWidth="3" />
        <text x="96" y="142" fontSize="10" fill="#2B5E86">m=3, j=4, r=6</text>

        {/* Bottom right: Unstable parallel rollers */}
        <text x="255" y="128" fontSize="10" fontWeight="700" fill="#e11d48">
          {lang === 'fa' ? 'ناپایدار هندسی' : 'Geometrically Unstable'}
        </text>
        <line x1="265" y1="156" x2="385" y2="156" stroke="#e11d48" strokeWidth="3.5" />
        <circle cx="275" cy="163" r="5" fill="#e11d48" />
        <circle cx="375" cy="163" r="5" fill="#e11d48" />
        <text x="276" y="182" fontSize="9.5" fill="#e11d48">ΣFx ≠ 0 (3 Rollers)</text>
      </svg>
    );
  }

  if (type === 'struct_force_method') {
    const fmRed = `fmRed_${uid}`;
    const fmTeal = `fmTeal_${uid}`;
    return (
      <svg viewBox="0 0 420 215" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id={fmRed} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
          <marker id={fmTeal} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#173B59" />
          </marker>
        </defs>
        <text x="16" y="18" fontSize="10" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'برهم‌نهی روش نیرو (حذف قید اضافی + سازگاری تغییرشکل)' : 'Force Method Superposition (Primary Structure + Unit Redundant)'}
        </text>
        {/* Top: Primary system under real load -> Delta_10 */}
        <rect x="30" y="34" width="8" height="44" fill="#334155" />
        <line x1="38" y1="56" x2="345" y2="56" stroke="#334155" strokeWidth="3.5" />
        <path d="M 38 56 Q 210 60 345 88" fill="none" stroke="#e11d48" strokeWidth="2.2" strokeDasharray="5 3" />
        <line x1="345" y1="56" x2="345" y2="86" stroke="#e11d48" strokeWidth="2" markerEnd={`url(#${fmRed})`} />
        <text x="140" y="46" fontSize="10.5" fontWeight="700" fill="#e11d48">w / ΔT (Primary)</text>
        <text x="352" y="78" fontSize="11" fontWeight="700" fill="#e11d48">Δ₁₀</text>

        {/* Bottom: Unit redundant X1 = 1 -> f_11 */}
        <rect x="30" y="122" width="8" height="44" fill="#334155" />
        <line x1="38" y1="144" x2="345" y2="144" stroke="#334155" strokeWidth="3.5" />
        <path d="M 38 144 Q 210 140 345 112" fill="none" stroke="#173B59" strokeWidth="2.2" strokeDasharray="5 3" />
        <line x1="345" y1="170" x2="345" y2="147" stroke="#173B59" strokeWidth="2.5" markerEnd={`url(#${fmTeal})`} />
        <text x="352" y="166" fontSize="11" fontWeight="700" fill="#173B59">X₁ = 1</text>
        <text x="352" y="120" fontSize="11" fontWeight="700" fill="#173B59">f₁₁</text>
        <text x="16" y="200" fontSize="10" fontWeight="600" fill="#475569">
          {lang === 'fa' ? 'معادله سازگاری: Δ₁₀ + f₁₁ · X₁ = Δ₁s (با نشست یا گرادیان دمایی)' : 'Compatibility: Δ₁₀ + f₁₁ · X₁ = Δ₁s (incl. settlement / thermal)'}
        </text>
      </svg>
    );
  }

  if (type === 'struct_disp_method') {
    const dmSky = `dmSky_${uid}`;
    return (
      <svg viewBox="0 0 420 205" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id={dmSky} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#2B5E86" />
          </marker>
        </defs>
        <rect x="32" y="70" width="8" height="50" fill="#334155" />
        <rect x="380" y="70" width="8" height="50" fill="#334155" />
        <line x1="40" y1="95" x2="380" y2="95" stroke="#334155" strokeWidth="3.5" />
        <polygon points="210,95 202,113 218,113" fill="#2B5E86" />
        <path d="M 40 95 Q 125 96 210 95 Q 295 94 380 95" fill="none" stroke="#94a3b8" strokeWidth="1" />
        {/* Rotated tangent curve at B */}
        <path d="M 40 95 Q 130 120 210 95 Q 290 70 380 95" fill="none" stroke="#2B5E86" strokeWidth="2.4" strokeDasharray="5 3" />
        <path d="M 192 84 A 20 20 0 0 1 228 84" fill="none" stroke="#e11d48" strokeWidth="2" markerEnd={`url(#${dmSky})`} />
        <text x="196" y="72" fontSize="12" fontWeight="700" fill="#e11d48"><SvgSymText text="θ_B (DOF)" /></text>
        <text x="48" y="84" fontSize="10.5" fill="#475569">A (Fixed)</text>
        <text x="330" y="84" fontSize="10.5" fill="#475569">C (Fixed)</text>
        <text x="18" y="176" fontSize="10.5" fontWeight="600" fill="#173B59">
          <SvgSymText text="[K] · {d} = {F_ext} - {FEM}  →  K_BB · θ_B = M_0  (4EI/L₁ + 4EI/L₂)" />
        </text>
      </svg>
    );
  }

  if (type === 'struct_slope_deflection') {
    const L1 = Number(params?.L1_m ?? 6);
    const L2 = Number(params?.L2_m ?? 5);
    const dB = Number(params?.deltaB_mm ?? 0);
    const supC = params?.supportC === 'pinned' ? 'pinned' : 'fixed';
    const settlePx = Math.max(-18, Math.min(24, dB * 0.6));
    const sdArr = `sdArr_${uid}`;

    return (
      <svg viewBox="0 0 420 210" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id={sdArr} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
        </defs>
        {/* Reference axis */}
        <line x1="40" y1="88" x2="380" y2="88" stroke="#cbd5e1" strokeDasharray="4 3" />
        {/* Fixed A */}
        <rect x="32" y="64" width="8" height="48" fill="#334155" />
        {/* Support C */}
        {supC === 'fixed' ? (
          <rect x="380" y="64" width="8" height="48" fill="#334155" />
        ) : (
          <circle cx="380" cy="96" r="7" fill="#2B5E86" />
        )}
        {/* Deformed / chord beam lines with optional settlement deltaB */}
        <line x1="40" y1="88" x2="220" y2={88 + settlePx} stroke="#173B59" strokeWidth="3.5" />
        <line x1="220" y1={88 + settlePx} x2="380" y2="88" stroke="#2B5E86" strokeWidth="3.5" />
        {/* Roller B */}
        <circle cx="220" cy={96 + settlePx} r="7" fill="#007AFF" />
        {Math.abs(dB) > 0.1 && (
          <>
            <line x1="220" y1="88" x2="220" y2={88 + settlePx} stroke="#e11d48" strokeWidth="2" markerEnd={`url(#${sdArr})`} />
            <text x="228" y={88 + settlePx / 2 + 4} fontSize="10" fontWeight="700" fill="#e11d48">ΔB={dB}mm</text>
          </>
        )}
        {/* Loads indicator */}
        <text x="108" y="72" fontSize="10.5" fontWeight="700" fill="#173B59">AB (L₁={L1}m, w₁)</text>
        <text x="270" y="72" fontSize="10.5" fontWeight="700" fill="#2B5E86">BC (L₂={L2}m, P₂)</text>
        <text x="48" y="138" fontSize="10" fill="#475569"><SvgSymText text="M_AB" /></text>
        <text x="180" y="138" fontSize="10" fill="#475569"><SvgSymText text="M_BA | M_BC" /></text>
        <text x="342" y="138" fontSize="10" fill="#475569"><SvgSymText text={supC === 'pinned' ? 'M_CB=0' : 'M_CB'} /></text>
        <text x="16" y="185" fontSize="10.5" fontWeight="600" fill="#173B59">
          <SvgSymText text="M_ij = (2EI/L)(2θ_i + θ_j - 3ψ_ij) + FEM_ij  (CCW +)" />
        </text>
      </svg>
    );
  }

  if (type === 'struct_moment_dist') {
    const mdArr = `mdArr_${uid}`;
    return (
      <svg viewBox="0 0 420 205" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id={mdArr} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#647783" />
          </marker>
        </defs>
        <rect x="34" y="68" width="8" height="44" fill="#334155" />
        <rect x="378" y="68" width="8" height="44" fill="#334155" />
        <line x1="42" y1="90" x2="378" y2="90" stroke="#334155" strokeWidth="3.5" />
        <polygon points="210,90 202,107 218,107" fill="#007AFF" />

        {/* Distribution boxes around joint B */}
        <rect x="135" y="42" width="66" height="24" rx="5" fill="#EEF3F7" stroke="#2B5E86" />
        <text x="145" y="58" fontSize="10.5" fontWeight="700" fill="#173B59"><SvgSymText text="DF_BA" /></text>
        <rect x="219" y="42" width="66" height="24" rx="5" fill="#E6EEF5" stroke="#173B59" />
        <text x="229" y="58" fontSize="10.5" fontWeight="700" fill="#173B59"><SvgSymText text="DF_BC" /></text>

        {/* Carry-over curved arrows */}
        <path d="M 168 116 Q 105 150 48 116" fill="none" stroke="#647783" strokeWidth="2" markerEnd={`url(#${mdArr})`} />
        <path d="M 252 116 Q 315 150 372 116" fill="none" stroke="#647783" strokeWidth="2" markerEnd={`url(#${mdArr})`} />
        <text x="72" y="148" fontSize="10" fontWeight="700" fill="#647783">COF = 0.5 → A</text>
        <text x="275" y="148" fontSize="10" fontWeight="700" fill="#647783">COF = 0.5 → C</text>
        <text x="24" y="186" fontSize="10.5" fill="#475569">
          <SvgSymText text={lang === 'fa' ? 'DF_BA + DF_BC = 1.0 · لنگر متعادل‌کننده = -DF · ΔM_B' : 'DF_BA + DF_BC = 1.0 · Balanced Moment = -DF · ΔM_B'} />
        </text>
      </svg>
    );
  }

  if (type === 'struct_frame_sway_compare') {
    const swRed = `swRed_${uid}`;
    const swSky = `swSky_${uid}`;
    return (
      <svg viewBox="0 0 430 220" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id={swRed} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
          <marker id={swSky} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#2B5E86" />
          </marker>
        </defs>
        <text x="16" y="19" fontSize="10.5" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'قاب نامعین با تغییرمکان جانبی Δ (۳ درجه آزادی: θ_B, θ_C, Δ)' : 'Indeterminate Sway Portal Frame (3 DOFs: θ_B, θ_C, Δ)'}
        </text>

        {/* Undeformed frame (dashed) */}
        <polyline points="75,172 75,64 255,64 255,172" fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 3" />
        {/* Swayed frame */}
        <path d="M 75 172 C 75 128 96 104 108 64" fill="none" stroke="#173B59" strokeWidth="3.2" />
        <path d="M 108 64 Q 198 76 288 64" fill="none" stroke="#2B5E86" strokeWidth="3.5" />
        <path d="M 255 172 C 255 128 276 104 288 64" fill="none" stroke="#173B59" strokeWidth="3.2" />

        {/* Fixed bases */}
        <rect x="61" y="172" width="28" height="6" fill="#334155" />
        <rect x="241" y="172" width="28" height="6" fill="#334155" />

        {/* Lateral load Fh and Sway Delta arrow */}
        <line x1="25" y1="64" x2="70" y2="64" stroke="#e11d48" strokeWidth="2.4" markerEnd={`url(#${swRed})`} />
        <text x="24" y="55" fontSize="9.5" fontWeight="700" fill="#e11d48">Fh</text>
        <line x1="75" y1="44" x2="106" y2="44" stroke="#2B5E86" strokeWidth="1.8" markerEnd={`url(#${swSky})`} />
        <text x="90" y="38" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2B5E86">Δ (ψ = -Δ/h)</text>

        {/* Equations summary box */}
        <rect x="305" y="40" width="114" height="136" rx="8" fill="#F4F6F8" stroke="#cbd5e1" />
        <text x="362" y="58" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2B5E86">3×3 Equilibrium</text>
        <text x="313" y="80" fontSize="8.8" fill="#334155">1) M_BA + M_BC = 0</text>
        <text x="313" y="102" fontSize="8.8" fill="#334155">2) M_CB + M_CD = 0</text>
        <text x="313" y="124" fontSize="8.8" fill="#e11d48">3) ΣM_col / h = Fh</text>
        <text x="313" y="150" fontSize="8.5" fontWeight="700" fill="#173B59">Ib/Ic ↑ ⇒ Δ ↓</text>

        <text x="16" y="204" fontSize="9.2" fontWeight="600" fill="#475569">
          {lang === 'fa' ? 'تغییر نسبت سختی تیر به ستون (Ib/Ic) مستقیماً سهم لنگر گره و جابه‌جایی جانبی Δ را کنترل می‌کند' : 'Girder-to-column stiffness ratio Ib/Ic directly governs joint moment sharing and lateral sway Δ'}
        </text>
      </svg>
    );
  }

  if (type === 'struct_influence_line') {
    const L = Math.max(1, Number(params?.L_m ?? 12));
    const x0 = Math.max(0.5, Math.min(L - 0.5, Number(params?.x0_m ?? 4)));
    const ratio = x0 / L;
    const x0Px = 40 + ratio * 330;

    // Peak heights scaled cleanly
    const vNegPx = ratio * 34;
    const vPosPx = (1 - ratio) * 34;

    return (
      <svg viewBox="0 0 420 225" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        {/* Top Beam */}
        <line x1="40" y1="30" x2="370" y2="30" stroke="#334155" strokeWidth="3.5" />
        <polygon points="40,30 34,42 46,42" fill="#173B59" />
        <circle cx="370" cy="36" r="5" fill="#2B5E86" />
        <line x1={x0Px} y1="16" x2={x0Px} y2="210" stroke="#94a3b8" strokeDasharray="3 3" />
        <text x={x0Px - 12} y="14" fontSize="10" fontWeight="700" fill="#e11d48">x₀={x0}m</text>

        {/* IL(V_x0) */}
        <line x1="40" y1="88" x2="370" y2="88" stroke="#cbd5e1" strokeWidth="1.2" />
        <polygon points={`40,88 ${x0Px},88 ${x0Px},${88 + vNegPx}`} fill="#fecdd3" fillOpacity="0.65" stroke="#e11d48" strokeWidth="1.8" />
        <polygon points={`${x0Px},88 ${x0Px},${88 - vPosPx} 370,88`} fill="#D5E3EE" fillOpacity="0.7" stroke="#173B59" strokeWidth="1.8" />
        <text x="14" y="84" fontSize="10" fontWeight="700" fill="#173B59">IL(V)</text>
        <text x={x0Px + 5} y={88 - vPosPx + 10} fontSize="9.5" fontWeight="700" fill="#173B59">+{(1 - ratio).toFixed(2)}</text>
        <text x={x0Px - 36} y={88 + vNegPx + 4} fontSize="9.5" fontWeight="700" fill="#e11d48">-{ratio.toFixed(2)}</text>

        {/* IL(M_x0) */}
        <line x1="40" y1="184" x2="370" y2="184" stroke="#cbd5e1" strokeWidth="1.2" />
        <polygon points={`40,184 ${x0Px},140 370,184`} fill="#D5E3EE" fillOpacity="0.65" stroke="#2B5E86" strokeWidth="2" />
        <text x="12" y="176" fontSize="10" fontWeight="700" fill="#2B5E86">IL(M)</text>
        <text x={x0Px + 6} y="148" fontSize="10" fontWeight="700" fill="#2B5E86">
          {((x0 * (L - x0)) / L).toFixed(2)} m
        </text>
      </svg>
    );
  }

  if (type === 'struct_energy_virtual_work') {
    const ewRed = `ewRed_${uid}`;
    const ewSky = `ewSky_${uid}`;
    const ewTeal = `ewTeal_${uid}`;
    return (
      <svg viewBox="0 0 430 230" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id={ewRed} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
          <marker id={ewSky} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#2B5E86" />
          </marker>
          <marker id={ewTeal} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#173B59" />
          </marker>
        </defs>
        <text x="14" y="18" fontSize="10.2" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'روش بار واحد کار مجازی: هم‌زمانی سیستم واقعی M(x) و سیستم مجازی m(x)' : 'Unit-Load Virtual Work: Paired Real M(x) & Virtual Unit m(x) Systems'}
        </text>

        {/* Left Top: Real Load Cantilever + M(x) */}
        <rect x="20" y="32" width="188" height="84" rx="8" fill="#fff1f2" fillOpacity="0.45" stroke="#fecdd3" />
        <text x="28" y="45" fontSize="9.2" fontWeight="700" fill="#be123c">
          {lang === 'fa' ? '۱. سیستم بار واقعی → M(x)' : '1. Real System → M(x)'}
        </text>
        <rect x="30" y="54" width="6" height="28" fill="#334155" />
        <line x1="36" y1="68" x2="188" y2="68" stroke="#334155" strokeWidth="3" />
        {[58, 86, 114, 142, 170].map((x) => (
          <line key={x} x1={x} y1="50" x2={x} y2="65" stroke="#e11d48" strokeWidth="1.5" markerEnd={`url(#${ewRed})`} />
        ))}
        <line x1="188" y1="45" x2="188" y2="64" stroke="#e11d48" strokeWidth="2.2" markerEnd={`url(#${ewRed})`} />
        <text x="193" y="56" fontSize="9" fontWeight="700" fill="#e11d48">P</text>
        {/* Parabolic M(x) */}
        <path d="M 36 108 Q 112 103 188 86 L 188 86 L 36 86 Z" fill="#fda4af" fillOpacity="0.55" stroke="#e11d48" strokeWidth="1.6" />
        <text x="42" y="101" fontSize="8.8" fontWeight="700" fill="#be123c">M(x) = -Ps - ws²/2</text>

        {/* Right Top: Virtual Unit Load + m(x) */}
        <rect x="220" y="32" width="196" height="84" rx="8" fill="#F4F6F8" fillOpacity="0.65" stroke="#D5E3EE" />
        <text x="228" y="45" fontSize="9.2" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? '۲. سیستم بار واحد (Pv=1) → m(x)' : '2. Virtual System (Pv=1) → m(x)'}
        </text>
        <rect x="230" y="54" width="6" height="28" fill="#334155" />
        <line x1="236" y1="68" x2="392" y2="68" stroke="#334155" strokeWidth="3" />
        <line x1="392" y1="45" x2="392" y2="64" stroke="#2B5E86" strokeWidth="2.4" markerEnd={`url(#${ewSky})`} />
        <text x="360" y="54" fontSize="9.2" fontWeight="700" fill="#2B5E86">Pv = 1</text>
        {/* Linear m(x) */}
        <polygon points="236,86 392,86 236,108" fill="#B9D0E2" fillOpacity="0.55" stroke="#2B5E86" strokeWidth="1.6" />
        <text x="242" y="100" fontSize="8.8" fontWeight="700" fill="#173B59">m(x) = -s</text>

        {/* Bottom Left: Work-Energy Triangle We = U */}
        <rect x="20" y="126" width="160" height="86" rx="8" fill="#F4F6F8" stroke="#cbd5e1" />
        <text x="28" y="140" fontSize="9" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'کار خارجی و انرژی کرنشی' : 'Work We = Strain Energy U'}
        </text>
        <line x1="40" y1="196" x2="162" y2="196" stroke="#475569" strokeWidth="1.4" markerEnd={`url(#${ewTeal})`} />
        <line x1="40" y1="196" x2="40" y2="148" stroke="#475569" strokeWidth="1.4" markerEnd={`url(#${ewTeal})`} />
        <polygon points="40,196 144,196 144,154" fill="#C4D2DD" fillOpacity="0.65" stroke="#173B59" strokeWidth="1.8" />
        <text x="92" y="186" fontSize="9.2" fontWeight="700" fill="#173B59">U = ½ P·Δ</text>
        <text x="150" y="206" fontSize="8.5" fill="#475569">Δ</text>
        <text x="28" y="156" fontSize="8.5" fill="#475569">P</text>

        {/* Bottom Right: Governing Equation Box */}
        <rect x="190" y="126" width="226" height="86" rx="8" fill="#F4F6F8" stroke="#C4D2DD" />
        <text x="200" y="146" fontSize="9.5" fontWeight="700" fill="#173B59">
          <SvgSymText text="1·Δ = ∫ (m·M / EI) dx + Σ (n·N·L / EA)" />
        </text>
        <text x="200" y="168" fontSize="8.8" fill="#334155">
          {lang === 'fa' ? '• انتگرال خمشی تیر/قاب + مجموع محوری خرپا' : '• Flexural beam/frame integral + truss bar sum'}
        </text>
        <text x="200" y="186" fontSize="8.8" fill="#334155">
          {lang === 'fa' ? '• علامت مثبت جواب = هم‌جهت با بار واحد فرضی' : '• Positive output matches assumed Pv = 1 direction'}
        </text>
        <text x="200" y="203" fontSize="8.5" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'تغییرشکل برشی در تیر لاغر < 1% ناچیز' : 'Shear distortion negligible (<1%) in slender spans'}
        </text>
      </svg>
    );
  }

  if (type === 'struct_castigliano_potential') {
    const cpRed = `cpRed_${uid}`;
    const cpViolet = `cpViolet_${uid}`;
    return (
      <svg viewBox="0 0 430 225" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id={cpRed} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
          <marker id={cpViolet} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#647783" />
          </marker>
        </defs>
        <text x="14" y="18" fontSize="10.2" fontWeight="700" fill="#647783">
          {lang === 'fa' ? 'کمینه انرژی پتانسیل کل Π(v) = U + Ω  و  تقارن ماکسول–بتی' : 'Minimum Total Potential Energy Π(v) = U + Ω & Maxwell–Betti'}
        </text>

        {/* Left: Parabolic Π(v) curve */}
        <rect x="18" y="30" width="205" height="176" rx="8" fill="#F4F6F8" fillOpacity="0.65" stroke="#CBD5E1" />
        <text x="26" y="45" fontSize="9.2" fontWeight="700" fill="#4E606C">
          {lang === 'fa' ? 'منحنی انرژی پتانسیل کل Π(v)' : 'Total Potential Energy Π(v)'}
        </text>
        <line x1="36" y1="98" x2="210" y2="98" stroke="#94a3b8" strokeDasharray="3 3" />
        <line x1="44" y1="54" x2="44" y2="190" stroke="#475569" strokeWidth="1.5" />
        {/* U(v) upward */}
        <path d="M 44 98 Q 124 94 202 52" fill="none" stroke="#173B59" strokeWidth="1.6" strokeDasharray="4 3" />
        <text x="172" y="55" fontSize="8.5" fontWeight="700" fill="#173B59">U(v)</text>
        {/* Ω(v) downward */}
        <line x1="44" y1="98" x2="202" y2="188" stroke="#007AFF" strokeWidth="1.6" strokeDasharray="4 3" />
        <text x="172" y="186" fontSize="8.5" fontWeight="700" fill="#007AFF">Ω=-Pv</text>
        {/* Π(v) minimum parabola */}
        <path d="M 44 98 Q 124 192 202 98" fill="none" stroke="#647783" strokeWidth="2.6" />
        <circle cx="123" cy="145" r="4.5" fill="#647783" />
        <line x1="88" y1="145" x2="158" y2="145" stroke="#e11d48" strokeWidth="1.5" />
        <text x="90" y="162" fontSize="8.8" fontWeight="700" fill="#4E606C">δΠ = 0 (veq = P/K)</text>
        <text x="90" y="176" fontSize="8.4" fill="#be123c">δ²Π = K &gt; 0 (Stable)</text>

        {/* Right: Castigliano & Maxwell-Betti */}
        <rect x="232" y="30" width="182" height="84" rx="8" fill="#F4F6F8" stroke="#C4D2DD" />
        <text x="242" y="47" fontSize="9.2" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'قضیه دوم کاستیلیانو و کمترین کار' : 'Castigliano 2nd & Least Work'}
        </text>
        <text x="242" y="67" fontSize="9.5" fontWeight="700" fill="#173B59">
          <SvgSymText text="Δ_i = ∂U / ∂P_i = ∫ (M/EI)(∂M/∂P_i) dx" />
        </text>
        <text x="242" y="88" fontSize="9.2" fontWeight="700" fill="#be123c">
          <SvgSymText text="Indeterminate (Ds):  ∂U / ∂X_1 = 0" />
        </text>
        <text x="242" y="104" fontSize="8.3" fill="#475569">
          {lang === 'fa' ? 'نکته: تغییرمکان سازگار بدون قید اضافی' : 'Redundant takes value minimizing U'}
        </text>

        <rect x="232" y="122" width="182" height="84" rx="8" fill="#F4F6F8" stroke="#D5E3EE" />
        <text x="242" y="139" fontSize="9.2" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'تقارن ماکسول–بتی (خطی الاستیک)' : 'Maxwell–Betti Reciprocity'}
        </text>
        <line x1="250" y1="168" x2="394" y2="168" stroke="#334155" strokeWidth="2.6" />
        <line x1="295" y1="146" x2="295" y2="165" stroke="#e11d48" strokeWidth="2" markerEnd={`url(#${cpRed})`} />
        <line x1="350" y1="146" x2="350" y2="165" stroke="#647783" strokeWidth="2" markerEnd={`url(#${cpViolet})`} />
        <text x="282" y="156" fontSize="8.5" fontWeight="700" fill="#e11d48">P₁</text>
        <text x="355" y="156" fontSize="8.5" fontWeight="700" fill="#647783">P₂</text>
        <text x="242" y="192" fontSize="9.5" fontWeight="700" fill="#173B59">
          <SvgSymText text="δ_12 = δ_21   ⇒   [F]ᵀ = [F]" />
        </text>
      </svg>
    );
  }

  if (type === 'struct_matrix_assembly') {
    const maSky = `maSky_${uid}`;
    const maTeal = `maTeal_${uid}`;
    return (
      <svg viewBox="0 0 430 230" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id={maSky} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#2B5E86" />
          </marker>
          <marker id={maTeal} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#173B59" />
          </marker>
        </defs>
        <text x="14" y="18" fontSize="10.2" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'تبدیل مختصات [k] = [T]ᵀ[k′][T] و مونتاژ در ماتریس کل [K]' : 'Coordinate Transform [k] = [T]ᵀ[k′][T] & Global [K] Assembly'}
        </text>

        {/* Left: Inclined bar local (x',y') vs Global (X,Y) */}
        <rect x="16" y="30" width="194" height="114" rx="8" fill="#F4F6F8" fillOpacity="0.65" stroke="#D5E3EE" />
        <text x="24" y="45" fontSize="9.2" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? '۱. عضو مایل و درجات آزادی' : '1. Local (x′,y′) vs Global (X,Y)'}
        </text>
        <line x1="46" y1="126" x2="178" y2="126" stroke="#94a3b8" strokeDasharray="3 3" />
        <line x1="46" y1="126" x2="46" y2="62" stroke="#94a3b8" strokeDasharray="3 3" />
        <line x1="46" y1="126" x2="162" y2="68" stroke="#173B59" strokeWidth="3.5" />
        {/* Local axes at start node */}
        <line x1="46" y1="126" x2="102" y2="98" stroke="#2B5E86" strokeWidth="1.8" markerEnd={`url(#${maSky})`} />
        <line x1="46" y1="126" x2="28" y2="90" stroke="#2B5E86" strokeWidth="1.8" markerEnd={`url(#${maSky})`} />
        <text x="104" y="102" fontSize="8.8" fontWeight="700" fill="#2B5E86">x′</text>
        <text x="18" y="88" fontSize="8.8" fontWeight="700" fill="#2B5E86">y′</text>
        <text x="86" y="121" fontSize="9" fontWeight="700" fill="#be123c">θ (c, s)</text>
        <circle cx="46" cy="126" r="4" fill="#334155" />
        <circle cx="162" cy="68" r="4" fill="#334155" />
        <text x="150" y="61" fontSize="8.5" fontWeight="700" fill="#173B59">u₂X, u₂Y, θ₂</text>

        {/* Right: Global Assembly Grid highlighting Member 1 & Member 2 overlap */}
        <rect x="220" y="30" width="194" height="114" rx="8" fill="#F4F6F8" stroke="#cbd5e1" />
        <text x="228" y="45" fontSize="9.2" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? '۲. هم‌پوشانی مونتاژ در [K] کل' : '2. Scatter-Add into Global [K]'}
        </text>
        {/* 4x4 visual grid */}
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2, 3].map((col) => {
            const isM1 = r < 3 && col < 3;
            const isM2 = r > 0 && col > 0;
            const fill = isM1 && isM2 ? '#CBD5E1' : isM1 ? '#E6EEF5' : isM2 ? '#EEF3F7' : '#ffffff';
            const stroke = isM1 && isM2 ? '#647783' : '#94a3b8';
            return (
              <rect
                key={`${r}_${col}`}
                x={256 + col * 28}
                y={54 + r * 20}
                width="26"
                height="18"
                rx="2"
                fill={fill}
                stroke={stroke}
                strokeWidth="1"
              />
            );
          })
        )}
        <text x="228" y="138" fontSize="8.2" fontWeight="700" fill="#647783">
          {lang === 'fa' ? 'ناحیه مشترک گره‌ها: k⁽¹⁾ + k⁽²⁾' : 'Shared Joint DOFs: k⁽¹⁾ + k⁽²⁾'}
        </text>

        {/* Bottom equations bar */}
        <rect x="16" y="154" width="398" height="62" rx="8" fill="#F4F6F8" stroke="#C4D2DD" />
        <text x="26" y="174" fontSize="9.5" fontWeight="700" fill="#173B59">
          <SvgSymText text="[k_global] = [T]ᵀ · [k_local] · [T],     [K] = ∑ [k_global]  (Symmetric K = Kᵀ)" />
        </text>
        <text x="26" y="196" fontSize="8.8" fill="#334155">
          {lang === 'fa' ? 'اعمال قیود تکیه‌گاهی و فنرها: [K_ff]{d_f} = {F_ext} − {F_FEM}  سپس بازیافت {R} و {q′}' : 'Partition [K_ff]{d_f} = {F_ext} − {F_FEM}, then recover {R} & member {q′}'}
        </text>
      </svg>
    );
  }

  if (type === 'struct_stiffness_conditioning') {
    return (
      <svg viewBox="0 0 430 225" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <text x="14" y="18" fontSize="10.2" fontWeight="700" fill="#647783">
          {lang === 'fa' ? 'تفکیک بلوکی، فنر تکیه‌گاهی (+k_s) و بدشرطی عددی κ([K])' : 'Block Partitioning, Spring Support (+k_s) & Conditioning κ([K])'}
        </text>

        {/* Left: Partitioned matrix & spring */}
        <rect x="16" y="30" width="194" height="176" rx="8" fill="#F4F6F8" stroke="#cbd5e1" />
        <text x="26" y="47" fontSize="9.2" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? '۱. تفکیک آزاد/مقید و فنر (+k_s)' : '1. Free/Restrained Partition'}
        </text>
        <rect x="30" y="58" width="84" height="58" rx="4" fill="#E6EEF5" stroke="#173B59" strokeWidth="1.6" />
        <text x="72" y="90" textAnchor="middle" fontSize="10" fontWeight="700" fill="#173B59">[K_ff]</text>
        <rect x="118" y="58" width="76" height="58" rx="4" fill="#e2e8f0" stroke="#647783" />
        <text x="156" y="90" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#475569">[K_fr]</text>
        <rect x="30" y="120" width="84" height="50" rx="4" fill="#EEF3F7" stroke="#2B5E86" />
        <text x="72" y="148" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#173B59">[K_rf]</text>
        <rect x="118" y="120" width="76" height="50" rx="4" fill="#f1f5f9" stroke="#94a3b8" />
        <text x="156" y="148" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#647783">[K_rr]</text>
        <text x="26" y="192" fontSize="8.5" fontWeight="700" fill="#647783">K_ii ← K_ii + k_spring</text>

        {/* Right: Conditioning curve */}
        <rect x="220" y="30" width="194" height="176" rx="8" fill="#fff1f2" fillOpacity="0.45" stroke="#fecdd3" />
        <text x="228" y="47" fontSize="9.2" fontWeight="700" fill="#be123c">
          {lang === 'fa' ? '۲. تضعیف دقت در نسبت سختی بالا' : '2. Precision Loss vs Stiffness Ratio'}
        </text>
        <line x1="244" y1="168" x2="398" y2="168" stroke="#475569" strokeWidth="1.4" />
        <line x1="244" y1="168" x2="244" y2="62" stroke="#475569" strokeWidth="1.4" />
        <line x1="244" y1="168" x2="394" y2="68" stroke="#e11d48" strokeWidth="2.4" />
        <line x1="244" y1="100" x2="398" y2="100" stroke="#647783" strokeDasharray="3 3" />
        <text x="250" y="94" fontSize="8.2" fontWeight="700" fill="#647783">IEEE-754 Danger (κ &gt; 10⁸)</text>
        <text x="248" y="182" fontSize="8.2" fill="#475569">log₁₀(k_max / k_min)</text>
        <text x="228" y="198" fontSize="8.3" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'حفظ ۳ تا ۵ رقم اعشار خطا در مدل بدشرط' : 'Avoid artificial k = 10¹² links!'}
        </text>
      </svg>
    );
  }

  if (type === 'struct_moving_envelope') {
    const mvArrow = `mvArr_${uid}`;
    return (
      <svg viewBox="0 0 430 230" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id={mvArrow} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
        </defs>
        <text x="14" y="18" fontSize="10" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'عبور قطار بار متحرک ← خط تأثیر مولر–برسلو و پوش M_max(x)' : 'Moving Axle Train → Müller–Breslau IL(M) & Moment Envelope M_max(x)'}
        </text>
        {/* Truck axles on top bridge */}
        <rect x="130" y="29" width="110" height="14" rx="4" fill="#fff1f2" stroke="#e11d48" strokeWidth="1.4" />
        <text x="185" y="39" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#be123c">P₃ + P₂ + P₁ →</text>
        {[142, 185, 228].map((ax, i) => (
          <g key={ax}>
            <line x1={ax} y1="43" x2={ax} y2="57" stroke="#e11d48" strokeWidth="2" markerEnd={`url(#${mvArrow})`} />
            <circle cx={ax} cy="59" r="3" fill="#be123c" />
            <text x={ax - 6} y="26" fontSize="8" fontWeight="700" fill="#be123c">P{3 - i}</text>
          </g>
        ))}
        {/* Bridge deck */}
        <line x1="34" y1="64" x2="396" y2="64" stroke="#334155" strokeWidth="3.5" />
        <polygon points="34,64 28,74 40,74" fill="#173B59" />
        <polygon points="215,64 209,74 221,74" fill="#2B5E86" />
        <circle cx="396" cy="70" r="4.5" fill="#2B5E86" />
        <line x1="125" y1="54" x2="125" y2="215" stroke="#94a3b8" strokeDasharray="3 3" />
        <text x="129" y="77" fontSize="8.5" fontWeight="700" fill="#e11d48">x₀</text>

        {/* Continuous 2-span curved IL(M_x0) */}
        <line x1="34" y1="124" x2="396" y2="124" stroke="#cbd5e1" strokeWidth="1.2" />
        <path d="M 34 124 L 125 88 Q 170 112 215 124 Q 305 144 396 124 Z" fill="#D5E3EE" fillOpacity="0.55" stroke="#2B5E86" strokeWidth="1.9" />
        <text x="14" y="114" fontSize="8.8" fontWeight="700" fill="#173B59">IL(M)</text>
        <text x="278" y="148" fontSize="8.2" fontWeight="700" fill="#be123c">Negative Lobe (−)</text>

        {/* Bottom Moment Envelope M+(x) / M-(x) */}
        <line x1="34" y1="184" x2="396" y2="184" stroke="#cbd5e1" strokeWidth="1.2" />
        <path d="M 34 184 Q 125 145 215 184 Q 305 145 396 184 Z" fill="#C4D2DD" fillOpacity="0.55" stroke="#173B59" strokeWidth="1.8" />
        <path d="M 160 184 L 215 212 L 270 184 Z" fill="#fecdd3" fillOpacity="0.6" stroke="#e11d48" strokeWidth="1.6" />
        <text x="14" y="176" fontSize="8.5" fontWeight="700" fill="#173B59">Env M</text>
        <text x="220" y="212" fontSize="8.2" fontWeight="700" fill="#be123c">M⁻_hogging (B)</text>
      </svg>
    );
  }

  if (type === 'struct_arch_cable_tall') {
    return (
      <svg viewBox="0 0 430 225" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <text x="14" y="18" fontSize="10" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'مقایسه قوس فشاری (Arch)، کابل کششی (Cable) و سیستم جانبی قاب–دیوار بلند' : 'Compression Arch vs. Tension Cable (H = wL²/8h) & Tall Lateral Dual System'}
        </text>
        {/* Left: Parabolic Arch */}
        <rect x="14" y="30" width="130" height="176" rx="8" fill="#F4F6F8" stroke="#C4D2DD" />
        <text x="22" y="45" fontSize="8.8" fontWeight="700" fill="#173B59">1. Parabolic Arch</text>
        <path d="M 26 146 Q 79 62 132 146" fill="none" stroke="#173B59" strokeWidth="3.5" />
        <line x1="26" y1="68" x2="132" y2="68" stroke="#e11d48" strokeWidth="1.6" />
        <text x="34" y="166" fontSize="8.5" fontWeight="700" fill="#173B59">H = wL²/(8h) →←</text>
        <text x="24" y="186" fontSize="8" fill="#334155">M_balanced ≈ 0 (Comp.)</text>

        {/* Middle: Suspension Cable */}
        <rect x="150" y="30" width="130" height="176" rx="8" fill="#F4F6F8" stroke="#D5E3EE" />
        <text x="158" y="45" fontSize="8.8" fontWeight="700" fill="#173B59">2. Suspension Cable</text>
        <line x1="162" y1="65" x2="162" y2="150" stroke="#334155" strokeWidth="3" />
        <line x1="268" y1="65" x2="268" y2="150" stroke="#334155" strokeWidth="3" />
        <path d="M 162 72 Q 215 142 268 72" fill="none" stroke="#2B5E86" strokeWidth="3" />
        <line x1="162" y1="145" x2="268" y2="145" stroke="#475569" strokeWidth="2.5" />
        <text x="160" y="170" fontSize="8.5" fontWeight="700" fill="#173B59">T_max = √(H² + V²)</text>
        <text x="160" y="186" fontSize="8" fill="#334155">Pure Tension (M = 0)</text>

        {/* Right: Tall Wall + Frame Dual Drift */}
        <rect x="286" y="30" width="130" height="176" rx="8" fill="#fff1f2" fillOpacity="0.45" stroke="#fecdd3" />
        <text x="294" y="45" fontSize="8.8" fontWeight="700" fill="#be123c">3. Tall Lateral Drift</text>
        <line x1="305" y1="158" x2="404" y2="158" stroke="#334155" strokeWidth="2" />
        {/* Cantilever wall curve */}
        <path d="M 326 158 Q 332 108 358 64" fill="none" stroke="#e11d48" strokeWidth="2.2" />
        {/* Frame shear curve */}
        <path d="M 358 158 Q 378 122 390 64" fill="none" stroke="#647783" strokeWidth="2.2" strokeDasharray="3 2" />
        <text x="294" y="176" fontSize="8" fontWeight="700" fill="#e11d48">Wall ~ H⁴/(8EI)</text>
        <text x="294" y="191" fontSize="8" fontWeight="700" fill="#647783">Frame ~ H²/(2GA)</text>
      </svg>
    );
  }

  if (type === 'struct_buckling_pdelta') {
    return (
      <svg viewBox="0 0 430 225" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <text x="14" y="18" fontSize="10" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'کمانش اویلری ستون، مسیر دوشاخه/نقص اولیه و اثر مرتبه دوم P-Δ / P-δ' : 'Euler Bifurcation vs. Initial Imperfection (e₀) & Frame P-Δ / Member P-δ'}
        </text>
        {/* Left: Bifurcation vs Imperfection */}
        <rect x="14" y="30" width="194" height="178" rx="8" fill="#F4F6F8" stroke="#cbd5e1" />
        <text x="24" y="46" fontSize="9" fontWeight="700" fill="#173B59">1. P vs. δ (Bifurcation vs e₀)</text>
        <line x1="36" y1="184" x2="192" y2="184" stroke="#475569" strokeWidth="1.4" />
        <line x1="36" y1="184" x2="36" y2="58" stroke="#475569" strokeWidth="1.4" />
        <line x1="36" y1="90" x2="188" y2="90" stroke="#e11d48" strokeWidth="1.8" strokeDasharray="4 3" />
        <path d="M 36 184 Q 58 104 185 95" fill="none" stroke="#2B5E86" strokeWidth="2.4" />
        <text x="96" y="83" fontSize="8.5" fontWeight="700" fill="#be123c">P_cr = π²EI/(KL)²</text>
        <text x="96" y="136" fontSize="8.2" fontWeight="700" fill="#2B5E86">δ = e₀ / (1 − P/P_cr)</text>
        <text x="26" y="198" fontSize="8" fill="#475569">δ (mm) →</text>

        {/* Right: Global P-Delta + Local P-delta */}
        <rect x="220" y="30" width="196" height="178" rx="8" fill="#fff1f2" fillOpacity="0.45" stroke="#fecdd3" />
        <text x="228" y="46" fontSize="9" fontWeight="700" fill="#be123c">2. P-Δ (Sway) &amp; P-δ (Chord)</text>
        <line x1="250" y1="184" x2="395" y2="184" stroke="#475569" strokeWidth="2" />
        {/* Undeformed chord */}
        <line x1="278" y1="184" x2="278" y2="66" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" />
        {/* Sway chord */}
        <line x1="278" y1="184" x2="342" y2="66" stroke="#2B5E86" strokeWidth="1.5" strokeDasharray="4 2" />
        {/* Curved member P-delta */}
        <path d="M 278 184 Q 332 128 342 66" fill="none" stroke="#e11d48" strokeWidth="2.6" />
        <line x1="278" y1="66" x2="342" y2="66" stroke="#173B59" strokeWidth="1.6" />
        <text x="304" y="61" fontSize="8.5" fontWeight="700" fill="#173B59">Δ</text>
        <text x="336" y="128" fontSize="8.5" fontWeight="700" fill="#be123c">δ</text>
        <line x1="342" y1="45" x2="342" y2="64" stroke="#e11d48" strokeWidth="2" />
        <text x="348" y="56" fontSize="8.5" fontWeight="700" fill="#e11d48">P↓</text>
        <text x="230" y="198" fontSize="8.2" fontWeight="700" fill="#334155">[K_eff] = [K_e] + [K_g(N)]</text>
      </svg>
    );
  }

  if (type === 'struct_nonlinear_pushover') {
    return (
      <svg viewBox="0 0 430 225" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <text x="14" y="18" fontSize="10" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'توالی تشکیل مفاصل پلاستیک (M_p) و مقایسه منحنی پوش‌اور با رفتار خطی' : 'Sequential Plastic Hinge Formation (M_p) & Linear vs. Pushover Capacity Curve'}
        </text>
        {/* Left: Plastic Hinges on Portal */}
        <rect x="14" y="30" width="176" height="178" rx="8" fill="#F4F6F8" stroke="#C4D2DD" />
        <text x="22" y="46" fontSize="9" fontWeight="700" fill="#173B59">1. Hinge Sequence</text>
        <line x1="32" y1="176" x2="172" y2="176" stroke="#334155" strokeWidth="2" />
        <path d="M 52 176 L 64 76 L 154 76 L 142 176" fill="none" stroke="#334155" strokeWidth="2.8" />
        <line x1="24" y1="76" x2="60" y2="76" stroke="#2B5E86" strokeWidth="2.2" />
        <text x="22" y="69" fontSize="8.5" fontWeight="700" fill="#2B5E86">V →</text>
        {[[52, 174, '1'], [142, 174, '2'], [68, 76, '3'], [150, 76, '4']].map(([cx, cy, lbl]) => (
          <g key={String(lbl)}>
            <circle cx={Number(cx)} cy={Number(cy)} r="7" fill="#e11d48" />
            <text x={Number(cx)} y={Number(cy) + 3} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#fff">
              {lbl}
            </text>
          </g>
        ))}
        <text x="24" y="196" fontSize="8.2" fontWeight="700" fill="#be123c">4 Hinges → Collapse</text>

        {/* Right: Pushover Capacity Curve */}
        <rect x="200" y="30" width="216" height="178" rx="8" fill="#F4F6F8" stroke="#cbd5e1" />
        <text x="210" y="46" fontSize="9" fontWeight="700" fill="#173B59">2. V_base vs. δ_roof</text>
        <line x1="226" y1="178" x2="402" y2="178" stroke="#475569" strokeWidth="1.4" />
        <line x1="226" y1="178" x2="226" y2="58" stroke="#475569" strokeWidth="1.4" />
        {/* Linear elastic */}
        <line x1="226" y1="178" x2="318" y2="62" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 3" />
        {/* Nonlinear pushover */}
        <polyline fill="none" stroke="#173B59" strokeWidth="2.8" points="226,178 262,126 296,98 326,86 388,83" />
        {/* P-Delta softened */}
        <polyline fill="none" stroke="#e11d48" strokeWidth="1.8" strokeDasharray="3 2" points="326,86 388,118" />
        <text x="328" y="77" fontSize="8" fontWeight="700" fill="#173B59">V_u (Hardening)</text>
        <text x="328" y="128" fontSize="8" fontWeight="700" fill="#be123c">P-Δ Softening</text>
        <text x="234" y="194" fontSize="8" fill="#475569">μ = δ_u / δ_y  (Ductility) →</text>
      </svg>
    );
  }

  if (type === 'struct_dynamics_sdof_mdof') {
    return (
      <svg viewBox="0 0 430 225" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <text x="14" y="18" fontSize="10" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'مدل SDOF جرم–فنر–میراگر، منحنی تشدید DAF و مودهای قاب سه‌طبقه MDOF' : 'SDOF Oscillator (m,k,c), Harmonic DAF Resonance & 3-Story MDOF Modes'}
        </text>
        {/* Left: SDOF Oscillator + Resonance */}
        <rect x="14" y="30" width="194" height="178" rx="8" fill="#F4F6F8" stroke="#cbd5e1" />
        <text x="24" y="46" fontSize="9" fontWeight="700" fill="#173B59">1. SDOF: m ü + c u̇ + k u = p(t)</text>
        <line x1="30" y1="92" x2="188" y2="92" stroke="#475569" strokeWidth="1.4" />
        <rect x="30" y="64" width="12" height="28" fill="#cbd5e1" stroke="#334155" />
        <polyline fill="none" stroke="#173B59" strokeWidth="2" points="42,74 52,66 62,82 72,66 82,82 92,74 104,74" />
        <rect x="104" y="62" width="38" height="24" rx="4" fill="#2B5E86" />
        <text x="123" y="77" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff">m</text>
        <text x="148" y="77" fontSize="8.5" fontWeight="700" fill="#be123c">→ p(t)</text>
        {/* DAF mini curve */}
        <line x1="34" y1="184" x2="190" y2="184" stroke="#475569" strokeWidth="1.2" />
        <line x1="34" y1="184" x2="34" y2="108" stroke="#475569" strokeWidth="1.2" />
        <path d="M 34 166 Q 76 160 92 114 Q 108 164 185 180" fill="none" stroke="#e11d48" strokeWidth="2.2" />
        <path d="M 34 166 Q 74 162 92 134 Q 112 166 185 180" fill="none" stroke="#173B59" strokeWidth="1.8" />
        <text x="98" y="122" fontSize="8" fontWeight="700" fill="#e11d48">ζ=2% (Peak)</text>
        <text x="108" y="142" fontSize="8" fontWeight="700" fill="#173B59">ζ=5%</text>
        <text x="86" y="196" fontSize="8" fill="#475569">β = ω / ωₙ = 1.0</text>

        {/* Right: 3-Story MDOF Mode 1 & Mode 2 + Rayleigh */}
        <rect x="218" y="30" width="198" height="178" rx="8" fill="#F4F6F8" stroke="#C4D2DD" />
        <text x="228" y="46" fontSize="9" fontWeight="700" fill="#173B59">2. MDOF Modes ([K]Φ = ω²[M]Φ)</text>
        <line x1="234" y1="162" x2="402" y2="162" stroke="#334155" strokeWidth="1.8" />
        {/* Mode 1 */}
        <line x1="272" y1="162" x2="272" y2="62" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1.2" />
        <polyline fill="none" stroke="#173B59" strokeWidth="2.5" points="272,162 284,128 298,96 308,64" />
        <text x="256" y="176" fontSize="8" fontWeight="700" fill="#173B59">Φ₁ (M*≈85%)</text>
        {/* Mode 2 */}
        <line x1="358" y1="162" x2="358" y2="62" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1.2" />
        <polyline fill="none" stroke="#2B5E86" strokeWidth="2.5" points="358,162 378,128 362,96 336,64" />
        <text x="342" y="176" fontSize="8" fontWeight="700" fill="#2B5E86">Φ₂ (S-Shape)</text>
        <text x="228" y="196" fontSize="8.2" fontWeight="700" fill="#334155">[C] = α[M] + β[K] · SRSS / CQC</text>
      </svg>
    );
  }

  if (type === 'struct_seismic_spectrum_th') {
    return (
      <svg viewBox="0 0 430 225" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <text x="14" y="18" fontSize="10" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'تاریخچه زمانی نیومارک–بتا و تبدیل بیشینه‌های پاسخ SDOF به طیف الاستیک Sₐ(T)' : 'Newmark-β Time-History u(t) & Elastic Response Spectrum Sₐ(T)'}
        </text>
        {/* Left: Earthquake Base Motion + Newmark Time History */}
        <rect x="14" y="30" width="194" height="178" rx="8" fill="#F4F6F8" stroke="#cbd5e1" />
        <text x="24" y="46" fontSize="9" fontWeight="700" fill="#173B59">1. Ground Motion ü_g(t) → u(t)</text>
        <line x1="28" y1="92" x2="194" y2="92" stroke="#cbd5e1" strokeWidth="1.1" />
        <polyline fill="none" stroke="#e11d48" strokeWidth="1.5" points="28,92 42,84 54,104 68,66 80,114 96,74 112,102 128,82 146,96 168,90 192,92" />
        <text x="28" y="64" fontSize="7.8" fontWeight="700" fill="#be123c">ü_g(t) [g]</text>
        <line x1="28" y1="154" x2="194" y2="154" stroke="#cbd5e1" strokeWidth="1.1" />
        <polyline fill="none" stroke="#2B5E86" strokeWidth="2" points="28,154 46,148 64,168 84,126 104,178 126,134 148,166 170,146 192,155" />
        <text x="28" y="128" fontSize="7.8" fontWeight="700" fill="#2B5E86">Newmark u(t)</text>
        <text x="28" y="196" fontSize="8" fontWeight="700" fill="#334155">Peak |u(t)| → S_d(Tₙ, ζ)</text>

        {/* Right: Elastic Response Spectrum Sa(T) */}
        <rect x="218" y="30" width="198" height="178" rx="8" fill="#fff1f2" fillOpacity="0.45" stroke="#fecdd3" />
        <text x="228" y="46" fontSize="9" fontWeight="700" fill="#be123c">2. Response Spectrum Sₐ(T)</text>
        <line x1="240" y1="178" x2="402" y2="178" stroke="#475569" strokeWidth="1.4" />
        <line x1="240" y1="178" x2="240" y2="58" stroke="#475569" strokeWidth="1.4" />
        <polyline fill="none" stroke="#e11d48" strokeWidth="2.4" points="240,142 264,78 312,78 345,112 396,154" />
        <polyline fill="none" stroke="#173B59" strokeWidth="1.7" strokeDasharray="3 2" points="240,142 264,96 312,96 345,126 396,160" />
        <circle cx="312" cy="78" r="4" fill="#007AFF" />
        <text x="266" y="71" fontSize="7.8" fontWeight="700" fill="#be123c">Plateau (T₀..Tₛ)</text>
        <text x="326" y="102" fontSize="7.8" fontWeight="700" fill="#173B59">Higher ζ</text>
        <text x="244" y="195" fontSize="8" fontWeight="700" fill="#334155">V_b = (Sₐ/R_μ)·W (Ed. Concept)</text>
      </svg>
    );
  }

  if (type === 'struct_fem_mesh_conv') {
    return (
      <svg viewBox="0 0 430 225" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <text x="14" y="18" fontSize="10" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'گسسته‌سازی المان محدود، توابع شکل هرمیت و منحنی همگرایی مش (h-Refinement)' : 'FEM Discretization, Hermite Shape Functions & h-Refinement Convergence'}
        </text>
        {/* Left: Hermite Shape Functions & Discretized Mesh */}
        <rect x="14" y="30" width="194" height="178" rx="8" fill="#F4F6F8" stroke="#cbd5e1" />
        <text x="24" y="46" fontSize="9" fontWeight="700" fill="#173B59">1. Mesh + Hermite N₁(ξ)..N₄(ξ)</text>
        <line x1="28" y1="76" x2="192" y2="76" stroke="#334155" strokeWidth="2.5" />
        {[28, 69, 110, 151, 192].map((cx, i) => (
          <g key={cx}>
            <circle cx={cx} cy="76" r="4" fill="#173B59" />
            <text x={cx - 4} y="66" fontSize="8" fill="#475569">n{i + 1}</text>
          </g>
        ))}
        <text x="28" y="92" fontSize="8" fill="#173B59">Element e: h = L / N · DOFs [v₁, θ₁, v₂, θ₂]</text>
        {/* Shape curve */}
        <line x1="30" y1="168" x2="190" y2="168" stroke="#94a3b8" strokeWidth="1" />
        <path d="M 30 112 C 75 112, 130 168, 190 168" fill="none" stroke="#173B59" strokeWidth="2.2" />
        <path d="M 30 168 C 85 168, 145 112, 190 112" fill="none" stroke="#2B5E86" strokeWidth="2.2" />
        <path d="M 30 168 C 68 124, 132 152, 190 168" fill="none" stroke="#007AFF" strokeWidth="1.7" strokeDasharray="3 2" />
        <text x="32" y="186" fontSize="8" fontWeight="700" fill="#173B59">H₁(ξ)   H₃(ξ)   H₂/L</text>
        <text x="28" y="198" fontSize="8" fill="#334155">[k]^(e) = ∫ Bᵀ D B dV</text>

        {/* Right: Stress Jump + h-Refinement Error Decay */}
        <rect x="218" y="30" width="198" height="178" rx="8" fill="#F4F6F8" stroke="#C4D2DD" />
        <text x="228" y="46" fontSize="9" fontWeight="700" fill="#173B59">2. Mesh Convergence &amp; U_FEM ≤ U_exact</text>
        <line x1="242" y1="166" x2="402" y2="166" stroke="#475569" strokeWidth="1.3" />
        <line x1="242" y1="166" x2="242" y2="62" stroke="#475569" strokeWidth="1.3" />
        {/* Smooth error curve O(1/N^2) */}
        <path d="M 244 74 Q 275 136 396 160" fill="none" stroke="#e11d48" strokeWidth="2.3" />
        <path d="M 244 102 Q 285 148 396 163" fill="none" stroke="#2B5E86" strokeWidth="2" />
        <text x="268" y="88" fontSize="8" fontWeight="700" fill="#e11d48">Lumped / Stress Err O(1/N²)</text>
        <text x="286" y="128" fontSize="8" fontWeight="700" fill="#2B5E86">Consistent Energy Err</text>
        <text x="246" y="180" fontSize="8" fill="#475569">N = 1      4      8      16      20</text>
        <text x="228" y="196" fontSize="8" fontWeight="700" fill="#334155">Coarse Mesh (Stiffer) → Exact Limit</text>
      </svg>
    );
  }

  if (type === 'struct_software_workflow') {
    return (
      <svg viewBox="0 0 430 225" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <text x="14" y="18" fontSize="10" fontWeight="700" fill="#173B59">
          {lang === 'fa' ? 'چرخه مهندسی مدل‌سازی نرم‌افزاری، کنترل خطاها و ممیزی مستقل با حل دستی' : 'Pre-Software Modeling, Diagnostic Triage & Independent Hand-Calculation Audit Loop'}
        </text>
        {/* Box 1: Conceptual Pre-Model */}
        <rect x="14" y="34" width="122" height="72" rx="8" fill="#F4F6F8" stroke="#2B5E86" strokeWidth="1.5" />
        <text x="24" y="52" fontSize="9" fontWeight="700" fill="#173B59">1. Pre-Model Hand Bound</text>
        <text x="24" y="68" fontSize="8" fill="#334155">Load Path, Units (kN-m)</text>
        <text x="24" y="81" fontSize="8" fill="#334155">ΣFy, wL²/8, T₁ ≈ 0.1N</text>
        <text x="24" y="94" fontSize="8" fill="#475569">Before opening GUI!</text>

        {/* Arrow 1 -> 2 */}
        <line x1="136" y1="70" x2="154" y2="70" stroke="#173B59" strokeWidth="2" />
        <polygon points="154,66 162,70 154,74" fill="#173B59" />

        {/* Box 2: Software Selection */}
        <rect x="162" y="34" width="122" height="72" rx="8" fill="#F4F6F8" stroke="#173B59" strokeWidth="1.5" />
        <text x="170" y="52" fontSize="9" fontWeight="700" fill="#173B59">2. Solver &amp; Element</text>
        <text x="170" y="68" fontSize="8" fill="#334155">ETABS / SAP2000 / STAAD</text>
        <text x="170" y="81" fontSize="8" fill="#334155">Robot / OpenSees</text>
        <text x="170" y="94" fontSize="8" fill="#475569">ABAQUS / ANSYS (3D)</text>

        {/* Arrow 2 -> 3 */}
        <line x1="284" y1="70" x2="302" y2="70" stroke="#173B59" strokeWidth="2" />
        <polygon points="302,66 310,70 302,74" fill="#173B59" />

        {/* Box 3: Independent Audit */}
        <rect x="310" y="34" width="106" height="72" rx="8" fill="#fff1f2" fillOpacity="0.6" stroke="#e11d48" strokeWidth="1.5" />
        <text x="318" y="52" fontSize="9" fontWeight="700" fill="#be123c">3. QA Audit Gate</text>
        <text x="318" y="68" fontSize="8" fill="#334155">ΣFx=ΣFy=ΣMz ≈ 0</text>
        <text x="318" y="81" fontSize="8" fill="#334155">Check Zero Pivots</text>
        <text x="318" y="94" fontSize="8" fill="#be123c">|Diff vs Hand| &lt; 2%</text>

        {/* Bottom diagnostic strip */}
        <rect x="14" y="122" width="402" height="86" rx="8" fill="#F4F6F8" stroke="#cbd5e1" />
        <text x="24" y="140" fontSize="9" fontWeight="700" fill="#173B59">4. Classic Trap Triage &amp; License Boundaries (Topics 156–160)</text>
        <text x="24" y="158" fontSize="8.3" fill="#334155">• Unit Mismatch (E in MPa vs GPa): 1000× deflection jump while determinate reactions look normal</text>
        <text x="24" y="174" fontSize="8.3" fill="#334155">• Zero Pivot / Mechanism: Missing u_x support OR both-end torsion release on 3D beam</text>
        <text x="24" y="190" fontSize="8.3" fill="#be123c">• Engineering Sign-off: Log software version/edition; numerical output ≠ licensed structural stamp</text>
      </svg>
    );
  }

  if (type === 'struct_capstone_audit') {
    return (
      <svg viewBox="0 0 430 228" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <text x="14" y="18" fontSize="10" fontWeight="700" fill="#173B59">
          {lang === 'fa'
            ? 'مثلث ممیزی سه‌جانبه پروژه‌های جامع تحلیل سازه (حل دستی ↔ ماتریس سختی ↔ گزارش QA)'
            : 'Tri-Method Capstone Audit Loop (Hand Mechanics ↔ Direct Stiffness FEM ↔ QA Report)'}
        </text>
        {/* Top node: Classical Hand Analysis */}
        <rect x="135" y="30" width="160" height="44" rx="8" fill="#F4F6F8" stroke="#173B59" strokeWidth="1.6" />
        <text x="215" y="48" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#173B59">
          1. Classical Hand Check
        </text>
        <text x="215" y="63" textAnchor="middle" fontSize="7.8" fill="#334155">
          Slope-Deflection / Ritter / B₂ / Rayleigh
        </text>

        {/* Bottom-left node: Direct Stiffness Matrix Solver */}
        <rect x="16" y="102" width="164" height="46" rx="8" fill="#F4F6F8" stroke="#2B5E86" strokeWidth="1.6" />
        <text x="98" y="120" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#173B59">
          2. Direct Stiffness Matrix
        </text>
        <text x="98" y="136" textAnchor="middle" fontSize="7.8" fill="#334155">
          [K]&#123;d&#125;=&#123;F&#125; · P-Δ · Jacobi MDOF
        </text>

        {/* Bottom-right node: Software & Report QA Gate */}
        <rect x="250" y="102" width="164" height="46" rx="8" fill="#FBF5EA" stroke="#007AFF" strokeWidth="1.6" />
        <text x="332" y="120" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#0066D6">
          3. Engineering QA &amp; Report
        </text>
        <text x="332" y="136" textAnchor="middle" fontSize="7.8" fill="#334155">
          ΣF=0, ΣM=0 · L/δ · Units · Stamp Note
        </text>

        {/* Connecting triangle lines */}
        <line x1="162" y1="74" x2="118" y2="102" stroke="#173B59" strokeWidth="1.8" />
        <line x1="268" y1="74" x2="312" y2="102" stroke="#007AFF" strokeWidth="1.8" />
        <line x1="180" y1="125" x2="250" y2="125" stroke="#2B5E86" strokeWidth="1.8" strokeDasharray="4 2" />
        <text x="215" y="119" textAnchor="middle" fontSize="8" fontWeight="700" fill="#173B59">
          |Δ| ≤ 1–2%
        </text>

        {/* Bottom summary bar */}
        <rect x="16" y="162" width="398" height="52" rx="8" fill="#F4F6F8" stroke="#cbd5e1" />
        <text x="26" y="179" fontSize="8.5" fontWeight="700" fill="#173B59">
          11 Integrated Capstones (Topics 161–171) · 8-Point Engineering QA Gate:
        </text>
        <text x="26" y="194" fontSize="8" fill="#334155">
          • Global Equilibrium (|ΣFx|, |ΣFy|, |ΣM| &lt; 10⁻³)  • Compatibility &amp; Symmetry  • Modal Mass ΣM* = 100%
        </text>
        <text x="26" y="207" fontSize="8" fill="#475569">
          • Units Homogeneity (kN–m)  • Serviceability L/δ &amp; Drift θ  • Independent Reproducibility &amp; Code Boundary
        </text>
      </svg>
    );
  }

  // struct_3d_space
  const spArr = `spArr_${uid}`;
  return (
    <svg viewBox="0 0 420 205" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
      <defs>
        <marker id={spArr} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#2B5E86" />
        </marker>
      </defs>
      {/* 3D isometric space frame bay */}
      <polygon points="105,65 255,40 325,78 175,103" fill="#EEF3F7" fillOpacity="0.4" stroke="#2B5E86" strokeWidth="2.4" />
      <line x1="105" y1="65" x2="105" y2="165" stroke="#334155" strokeWidth="2.5" />
      <line x1="175" y1="103" x2="175" y2="185" stroke="#173B59" strokeWidth="2.8" />
      <line x1="325" y1="78" x2="325" y2="160" stroke="#334155" strokeWidth="2.5" />
      <line x1="255" y1="40" x2="255" y2="122" stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="4 3" />

      {/* 6-DOF triad at node */}
      <line x1="175" y1="103" x2="220" y2="103" stroke="#e11d48" strokeWidth="2" markerEnd={`url(#${spArr})`} />
      <line x1="175" y1="103" x2="175" y2="60" stroke="#173B59" strokeWidth="2" markerEnd={`url(#${spArr})`} />
      <line x1="175" y1="103" x2="145" y2="128" stroke="#007AFF" strokeWidth="2" markerEnd={`url(#${spArr})`} />
      <text x="223" y="106" fontSize="10" fontWeight="700" fill="#e11d48">ux, θx</text>
      <text x="180" y="64" fontSize="10" fontWeight="700" fill="#173B59">uy, θy</text>
      <text x="115" y="138" fontSize="10" fontWeight="700" fill="#007AFF">uz, θz</text>
      <text x="20" y="194" fontSize="10.5" fontWeight="600" fill="#475569">
        {lang === 'fa' ? 'گره فضایی ۶ درجه آزادی (6 DOF/Node → ماتریس موضعی 12×12)' : '3D Frame Node: 6 DOFs/Node → 12×12 Element Stiffness'}
      </text>
    </svg>
  );
};
