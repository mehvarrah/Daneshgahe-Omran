import React from 'react';
import type { LessonDiagramType } from '../../data/university_lessons_types';
import { SvgSymText } from '../lesson/TextbookMath';

interface GeotechDiagramProps {
  type: LessonDiagramType;
  params?: Record<string, number | string>;
  lang?: 'fa' | 'en';
}

export const GeotechDiagram: React.FC<GeotechDiagramProps> = ({
  type,
  params,
  lang = 'fa',
}) => {
  if (type === 'geo_phase_block') {
    const e = Math.max(0.2, Math.min(1.6, Number(params?.e ?? 0.65)));
    const Gs = Math.max(1.5, Number(params?.Gs ?? 2.68));
    const w = Math.max(0, Number(params?.w_pct ?? 18)) / 100;
    const Sr = Math.min(1, Math.max(0, (w * Gs) / e));

    // Visual proportions: total height = 140px
    const totalPx = 136;
    const solidH = totalPx / (1 + e);
    const voidH = totalPx - solidH;
    const waterH = voidH * Sr;
    const airH = voidH - waterH;

    return (
      <svg viewBox="0 0 420 205" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        {/* Phase Column Box */}
        <rect x="135" y="28" width="120" height={airH} fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
        <rect x="135" y={28 + airH} width="120" height={waterH} fill="#bae6fd" stroke="#0284c7" strokeWidth="1.5" />
        <rect x="135" y={28 + voidH} width="120" height={solidH} fill="#64B5FF" fillOpacity="0.55" stroke="#0066D6" strokeWidth="1.8" />

        {/* Labels */}
        {airH > 14 && <text x="195" y={28 + airH / 2 + 4} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#64748b">Air (Va)</text>}
        {waterH > 14 && <text x="195" y={28 + airH + waterH / 2 + 4} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0369a1">Water (Vw)</text>}
        <text x="195" y={28 + voidH + solidH / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0066D6">Solids (Vs = 1)</text>

        {/* Left Dimension Brackets: Volumes */}
        <line x1="120" y1="28" x2="120" y2={28 + voidH} stroke="#0284c7" strokeWidth="1.8" />
        <text x="58" y={28 + voidH / 2 + 4} fontSize="10.5" fontWeight="700" fill="#0284c7">Vv = e ({e.toFixed(2)})</text>
        <line x1="120" y1={28 + voidH} x2="120" y2={28 + totalPx} stroke="#0066D6" strokeWidth="1.8" />
        <text x="68" y={28 + voidH + solidH / 2 + 4} fontSize="10.5" fontWeight="700" fill="#0066D6">Vs = 1.0</text>

        {/* Right Weights */}
        <text x="270" y={28 + airH / 2 + 4} fontSize="10" fill="#64748b">Wa = 0</text>
        <text x="270" y={28 + airH + waterH / 2 + 4} fontSize="10" fontWeight="700" fill="#0284c7">Ww = w·Ws</text>
        <text x="270" y={28 + voidH + solidH / 2 + 4} fontSize="10" fontWeight="700" fill="#0066D6">Ws = Gs·γw</text>

        <text x="20" y="190" fontSize="10.5" fontWeight="600" fill="#475569">
          {lang === 'fa'
            ? `نمودار سه‌فازی خاک (Sr = ${(Sr * 100).toFixed(0)}%, e = ${e.toFixed(2)}, Gs = ${Gs.toFixed(2)})`
            : `Three-Phase Soil Diagram (Sr = ${(Sr * 100).toFixed(0)}%, e = ${e.toFixed(2)}, Gs = ${Gs.toFixed(2)})`}
        </text>
      </svg>
    );
  }

  if (type === 'geo_classification_chart') {
    return (
      <svg viewBox="0 0 420 205" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        {/* Axes */}
        <line x1="50" y1="168" x2="390" y2="168" stroke="#334155" strokeWidth="1.8" />
        <line x1="50" y1="22" x2="50" y2="168" stroke="#334155" strokeWidth="1.8" />
        {/* LL = 50 dashed line */}
        <line x1="220" y1="22" x2="220" y2="168" stroke="#e11d48" strokeWidth="1.6" strokeDasharray="5 3" />
        <text x="224" y="34" fontSize="10" fontWeight="700" fill="#e11d48">LL = 50%</text>
        {/* A-Line: PI = 0.73(LL - 20) starting at LL=20 */}
        <line x1="118" y1="168" x2="380" y2="54" stroke="#0f766e" strokeWidth="2.4" />
        <text x="295" y="72" fontSize="10" fontWeight="700" fill="#0f766e" transform="rotate(-23 295 72)">A-Line: PI = 0.73(LL-20)</text>
        {/* CL-ML box */}
        <rect x="75" y="148" width="48" height="11" fill="#F2F8FF" stroke="#007AFF" strokeWidth="1" />
        <text x="150" y="96" fontSize="12" fontWeight="700" fill="#0284c7">CL</text>
        <text x="275" y="56" fontSize="12" fontWeight="700" fill="#0284c7">CH</text>
        <text x="165" y="150" fontSize="11" fontWeight="700" fill="#64748b">ML</text>
        <text x="295" y="135" fontSize="11" fontWeight="700" fill="#64748b">MH</text>
        <text x="180" y="190" fontSize="10.5" fill="#475569">Liquid Limit LL (%)</text>
        <text x="14" y="96" fontSize="10.5" fill="#475569" transform="rotate(-90 14 96)">PI (%)</text>
      </svg>
    );
  }

  if (type === 'geo_seepage_flownet') {
    return (
      <svg viewBox="0 0 420 205" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        {/* Upstream water & soil */}
        <rect x="25" y="34" width="175" height="36" fill="#bae6fd" fillOpacity="0.65" />
        <rect x="25" y="70" width="370" height="106" fill="#7CC4FF" fillOpacity="0.35" />
        <line x1="25" y1="70" x2="395" y2="70" stroke="#0066D6" strokeWidth="2" />
        <line x1="25" y1="176" x2="395" y2="176" stroke="#334155" strokeWidth="3" />
        {/* Sheet pile wall */}
        <rect x="198" y="24" width="8" height="104" fill="#334155" />
        {/* Flow lines */}
        <path d="M 130 70 Q 155 138 202 142 Q 250 138 275 70" fill="none" stroke="#0284c7" strokeWidth="1.8" />
        <path d="M 85 70 Q 125 162 202 162 Q 280 162 320 70" fill="none" stroke="#0284c7" strokeWidth="1.8" />
        {/* Equipotential lines */}
        <path d="M 162 115 L 145 148" stroke="#e11d48" strokeWidth="1.4" strokeDasharray="4 3" />
        <path d="M 202 128 L 202 176" stroke="#e11d48" strokeWidth="1.4" strokeDasharray="4 3" />
        <path d="M 242 115 L 260 148" stroke="#e11d48" strokeWidth="1.4" strokeDasharray="4 3" />
        <text x="58" y="56" fontSize="11" fontWeight="700" fill="#0369a1">ΔH (Head)</text>
        <text x="235" y="56" fontSize="10.5" fontWeight="600" fill="#0f766e">q = k · ΔH · (Nf / Nd)</text>
        <text x="115" y="194" fontSize="10" fill="#475569"><SvgSymText text="Impervious Stratum · Exit Gradient i_e < i_cr / FS" /></text>
      </svg>
    );
  }

  if (type === 'geo_effective_stress') {
    const H1 = Number(params?.H1_m ?? 2.5);
    const H2 = Number(params?.H2_m ?? 4.0);
    return (
      <svg viewBox="0 0 420 205" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        {/* Soil layers */}
        <rect x="25" y="34" width="165" height="54" fill="#F2F8FF" stroke="#007AFF" strokeWidth="1.4" />
        <rect x="25" y="88" width="165" height="82" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.4" />
        <line x1="20" y1="88" x2="195" y2="88" stroke="#0284c7" strokeWidth="2.2" strokeDasharray="5 3" />
        <text x="108" y="64" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0066D6">H₁={H1}m (Moist)</text>
        <text x="108" y="132" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0369a1">H₂={H2}m (Sat.)</text>
        <text x="150" y="83" fontSize="10" fontWeight="700" fill="#0284c7">GWT ▽</text>

        {/* Stress Triangles on Right */}
        <line x1="230" y1="34" x2="230" y2="170" stroke="#334155" strokeWidth="1.5" />
        <polygon points="230,34 252,34 295,88 375,170 230,170" fill="#fecdd3" fillOpacity="0.45" stroke="#e11d48" strokeWidth="1.8" />
        <polygon points="230,88 282,170 230,170" fill="#bae6fd" fillOpacity="0.65" stroke="#0284c7" strokeWidth="1.8" />
        <text x="342" y="164" fontSize="10.5" fontWeight="700" fill="#e11d48"><SvgSymText text="σ_v" /></text>
        <text x="255" y="164" fontSize="10.5" fontWeight="700" fill="#0284c7">u</text>
        <text x="242" y="192" fontSize="10.5" fontWeight="700" fill="#0f766e"><SvgSymText text="σ′_v = σ_v − u" /></text>
      </svg>
    );
  }

  if (type === 'geo_consolidation') {
    return (
      <svg viewBox="0 0 420 205" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        {/* Left: Double-drained clay layer */}
        <rect x="28" y="34" width="145" height="24" fill="#7CC4FF" stroke="#0066D6" strokeWidth="1.2" />
        <rect x="28" y="58" width="145" height="82" fill="#cbd5e1" stroke="#334155" strokeWidth="1.8" />
        <rect x="28" y="140" width="145" height="24" fill="#7CC4FF" stroke="#0066D6" strokeWidth="1.2" />
        <text x="100" y="50" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0066D6">Sand (Drain)</text>
        <text x="100" y="96" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f172a"><SvgSymText text="Clay (H_dr = H/2)" /></text>
        <text x="100" y="156" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0066D6">Sand (Drain)</text>

        {/* Right: e - log sigma' curve */}
        <line x1="218" y1="30" x2="218" y2="165" stroke="#334155" strokeWidth="1.6" />
        <line x1="218" y1="165" x2="392" y2="165" stroke="#334155" strokeWidth="1.6" />
        <polyline points="228,54 295,70 375,142" fill="none" stroke="#0f766e" strokeWidth="2.6" />
        <circle cx="295" cy="70" r="4" fill="#e11d48" />
        <text x="250" y="55" fontSize="10" fontWeight="700" fill="#0284c7">Slope Cs</text>
        <text x="336" y="102" fontSize="10" fontWeight="700" fill="#0f766e">Slope Cc</text>
        <text x="286" y="182" fontSize="10" fontWeight="700" fill="#e11d48"><SvgSymText text="σ′_p (log σ′)" /></text>
        <text x="205" y="100" fontSize="10" fill="#475569" transform="rotate(-90 205 100)">Void Ratio e</text>
      </svg>
    );
  }

  if (type === 'geo_lateral_pressure') {
    const H = Number(params?.H_wall_m ?? 5);
    return (
      <svg viewBox="0 0 420 205" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id="latArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
        </defs>
        {/* Cantilever Retaining Wall */}
        <polygon points="105,36 125,36 135,152 175,152 175,172 80,172 80,152 105,152" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
        {/* Backfill */}
        <rect x="135" y="36" width="250" height="116" fill="#F2F8FF" fillOpacity="0.55" />
        <line x1="135" y1="36" x2="385" y2="36" stroke="#0066D6" strokeWidth="2" />
        {/* Failure wedge line 45 + phi/2 */}
        <line x1="135" y1="152" x2="255" y2="36" stroke="#0066D6" strokeWidth="1.6" strokeDasharray="5 3" />
        {/* Pressure diagram */}
        <polygon points="270,36 300,36 368,152 270,152" fill="#fecdd3" fillOpacity="0.6" stroke="#e11d48" strokeWidth="1.8" />
        {/* Resultant Pa */}
        <line x1="255" y1="112" x2="142" y2="112" stroke="#e11d48" strokeWidth="2.6" markerEnd="url(#latArr)" />
        <text x="195" y="104" fontSize="11.5" fontWeight="700" fill="#e11d48"><SvgSymText text="P_a (at z̄)" /></text>
        <text x="40" y="96" fontSize="10.5" fontWeight="700" fill="#334155">H={H}m</text>
        <text x="275" y="170" fontSize="10" fontWeight="600" fill="#0f766e">Ka = tan²(45° - φ/2)</text>
      </svg>
    );
  }

  if (type === 'geo_bearing_failure') {
    const B = Number(params?.B_m ?? 2.0);
    const Df = Number(params?.Df_m ?? 1.2);
    return (
      <svg viewBox="0 0 420 205" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id="bcArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0f766e" />
          </marker>
        </defs>
        {/* Ground Surface & Soil */}
        <rect x="20" y="54" width="380" height="128" fill="#F2F8FF" fillOpacity="0.45" />
        <line x1="20" y1="54" x2="155" y2="54" stroke="#0066D6" strokeWidth="2" />
        <line x1="265" y1="54" x2="400" y2="54" stroke="#0066D6" strokeWidth="2" />
        {/* Footing */}
        <rect x="196" y="18" width="28" height="44" fill="#94a3b8" stroke="#334155" strokeWidth="1.5" />
        <rect x="155" y="62" width="110" height="24" fill="#64748b" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="210" y1="8" x2="210" y2="34" stroke="#0f766e" strokeWidth="2.8" markerEnd="url(#bcArr)" />
        <text x="224" y="24" fontSize="11" fontWeight="700" fill="#0f766e"><SvgSymText text="Q_all" /></text>

        {/* General Shear Failure Zones */}
        <polygon points="155,86 265,86 210,126" fill="#fecdd3" fillOpacity="0.6" stroke="#e11d48" strokeWidth="1.6" />
        <path d="M 155 86 Q 110 148 56 54" fill="none" stroke="#e11d48" strokeWidth="1.8" strokeDasharray="4 3" />
        <path d="M 265 86 Q 310 148 364 54" fill="none" stroke="#e11d48" strokeWidth="1.8" strokeDasharray="4 3" />
        <text x="210" y="78" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#ffffff">B = {B}m</text>
        <text x="275" y="76" fontSize="10" fontWeight="700" fill="#0066D6">Df = {Df}m</text>
        <text x="86" y="194" fontSize="10.5" fontWeight="600" fill="#0f766e"><SvgSymText text="q_u = s_c·c·N_c + γ·D_f·N_q + s_γ·0.5·γ·B·N_γ" /></text>
      </svg>
    );
  }

  if (type === 'geo_slope_stability') {
    return (
      <svg viewBox="0 0 420 205" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id="slpArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
        </defs>
        {/* Slope Profile */}
        <polygon points="20,175 110,175 235,55 395,55 395,175" fill="#F2F8FF" fillOpacity="0.45" />
        <polyline points="20,175 110,175 235,55 395,55" fill="none" stroke="#0066D6" strokeWidth="2.2" />

        {/* Phreatic groundwater line */}
        <path d="M 110 175 Q 205 122 395 104" fill="none" stroke="#0284c7" strokeWidth="1.8" strokeDasharray="5 3" />
        <text x="305" y="98" fontSize="9.5" fontWeight="700" fill="#0284c7">GWT / Phreatic</text>

        {/* Circular slip arc */}
        <path d="M 115 175 A 138 138 0 0 0 308 55" fill="none" stroke="#e11d48" strokeWidth="2.4" />
        {/* Center O and Radius R */}
        <circle cx="145" cy="36" r="3.5" fill="#0f766e" />
        <text x="153" y="34" fontSize="10" fontWeight="700" fill="#0f766e">O (Center)</text>
        <line x1="145" y1="36" x2="215" y2="148" stroke="#0f766e" strokeWidth="1.3" strokeDasharray="3 3" />
        <text x="168" y="88" fontSize="10" fontWeight="700" fill="#0f766e">R</text>

        {/* Vertical slices */}
        <line x1="175" y1="112" x2="175" y2="168" stroke="#64748b" strokeWidth="1.2" />
        <line x1="215" y1="74" x2="215" y2="150" stroke="#64748b" strokeWidth="1.2" />
        <line x1="255" y1="55" x2="255" y2="120" stroke="#64748b" strokeWidth="1.2" />

        {/* Slice weight & angle */}
        <line x1="235" y1="76" x2="235" y2="112" stroke="#e11d48" strokeWidth="2" markerEnd="url(#slpArr)" />
        <text x="239" y="94" fontSize="10" fontWeight="700" fill="#e11d48"><SvgSymText text="W_i" /></text>
        <text x="218" y="166" fontSize="9.5" fontWeight="700" fill="#334155"><SvgSymText text="α_i, u_i" /></text>

        <text x="24" y="194" fontSize="10" fontWeight="700" fill="#0f766e">
          <SvgSymText text="FS = Σ[c'·b_i + (W_i − u_i·b_i)tanφ'] / [m_α · ΣW_i·sinα_i]" />
        </text>
      </svg>
    );
  }

  if (type === 'geo_seismic_liquefaction') {
    return (
      <svg viewBox="0 0 420 205" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        {/* Left: Untreated Liquefiable Zone */}
        <rect x="20" y="54" width="175" height="24" fill="#F2F8FF" fillOpacity="0.6" stroke="#007AFF" strokeWidth="1.2" />
        <rect x="20" y="78" width="175" height="68" fill="#bae6fd" fillOpacity="0.55" stroke="#0284c7" strokeWidth="1.2" />
        <rect x="20" y="146" width="175" height="28" fill="#cbd5e1" stroke="#334155" strokeWidth="1.4" />
        <line x1="20" y1="78" x2="195" y2="78" stroke="#0284c7" strokeWidth="2" strokeDasharray="4 3" />
        {/* Tilted building & sand boil */}
        <polygon points="75,54 135,62 140,28 80,20" fill="#fecdd3" stroke="#e11d48" strokeWidth="1.6" />
        <path d="M 46 78 L 46 52 M 40 52 Q 46 44 52 52" fill="none" stroke="#e11d48" strokeWidth="1.6" />
        <text x="32" y="114" fontSize="9.5" fontWeight="700" fill="#e11d48"><SvgSymText text="Loose Sand (r_u → 1)" /></text>
        <text x="48" y="164" fontSize="9.5" fontWeight="700" fill="#334155">Bedrock (Vs,30)</text>

        {/* Right: Stone Columns Mitigation */}
        <rect x="225" y="54" width="175" height="24" fill="#F2F8FF" fillOpacity="0.6" stroke="#007AFF" strokeWidth="1.2" />
        <rect x="225" y="78" width="175" height="68" fill="#d1fae5" fillOpacity="0.45" stroke="#059669" strokeWidth="1.2" />
        <rect x="225" y="146" width="175" height="28" fill="#cbd5e1" stroke="#334155" strokeWidth="1.4" />
        {/* Stone columns */}
        <rect x="248" y="54" width="16" height="92" fill="#94a3b8" stroke="#334155" strokeWidth="1.2" />
        <rect x="292" y="54" width="16" height="92" fill="#94a3b8" stroke="#334155" strokeWidth="1.2" />
        <rect x="336" y="54" width="16" height="92" fill="#94a3b8" stroke="#334155" strokeWidth="1.2" />
        <rect x="372" y="54" width="16" height="92" fill="#94a3b8" stroke="#334155" strokeWidth="1.2" />
        {/* Level building */}
        <rect x="268" y="20" width="84" height="34" fill="#ccfbf1" stroke="#0f766e" strokeWidth="1.6" />
        <text x="275" y="40" fontSize="9.5" fontWeight="700" fill="#0f766e">Stone Columns</text>
        <text x="234" y="164" fontSize="9.5" fontWeight="700" fill="#059669"><SvgSymText text="Reduced CSR (K_G), Drain" /></text>

        <text x="64" y="193" fontSize="10.5" fontWeight="700" fill="#0f766e">
          <SvgSymText text="FS_liq = (CRR_7.5 · MSF) / CSR ≥ 1.25" />
        </text>
      </svg>
    );
  }

  if (type === 'geo_software_capstone') {
    return (
      <svg viewBox="0 0 420 205" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        {/* Left Zone: FEM Mesh (PLAXIS 2D / RS2) vs LEM */}
        <rect x="16" y="18" width="188" height="148" rx="8" fill="#f8fafc" fillOpacity="0.85" stroke="#cbd5e1" strokeWidth="1.2" />
        <text x="110" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f766e">
          FEM Mesh (Hardening Soil)
        </text>
        {/* Excavation cutaway + diaphragm wall + tieback anchors */}
        <polygon points="28,62 96,62 96,104 192,104 192,150 28,150" fill="#bae6fd" fillOpacity="0.45" stroke="#0284c7" strokeWidth="1.3" />
        {/* Triangular mesh lines */}
        <polyline points="28,62 62,84 96,62 62,104 28,104 62,84 62,130 96,104 144,126 192,104" fill="none" stroke="#0f766e" strokeOpacity="0.45" strokeWidth="1" />
        <line x1="62" y1="130" x2="144" y2="126" stroke="#0f766e" strokeOpacity="0.45" strokeWidth="1" />
        <line x1="96" y1="104" x2="96" y2="150" stroke="#0f766e" strokeOpacity="0.45" strokeWidth="1" />
        <line x1="144" y1="104" x2="144" y2="150" stroke="#0f766e" strokeOpacity="0.45" strokeWidth="1" />
        {/* Diaphragm wall + anchors */}
        <rect x="93" y="56" width="6" height="84" fill="#475569" stroke="#0f172a" strokeWidth="1.2" />
        <line x1="93" y1="74" x2="52" y2="90" stroke="#e11d48" strokeWidth="1.8" />
        <line x1="93" y1="90" x2="54" y2="106" stroke="#e11d48" strokeWidth="1.8" />
        <text x="40" y="52" fontSize="8.5" fontWeight="700" fill="#e11d48">
          <SvgSymText text="E_ur ≈ 3·E_50" />
        </text>
        <text x="145" y="96" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0369a1">
          <SvgSymText text="δ_h < 0.002H" />
        </text>

        {/* Right Zone: 5 Capstone Modules Matrix */}
        <rect x="216" y="18" width="188" height="148" rx="8" fill="#f8fafc" fillOpacity="0.85" stroke="#cbd5e1" strokeWidth="1.2" />
        <text x="310" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">
          5 Capstone Projects + Hand QA
        </text>
        <rect x="226" y="44" width="168" height="20" rx="4" fill="#ccfbf1" stroke="#0f766e" strokeWidth="1" />
        <text x="232" y="57" fontSize="8.5" fontWeight="700" fill="#0f766e">1. Piled-Raft Mat (SAFE k_s)</text>

        <rect x="226" y="68" width="168" height="20" rx="4" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1" />
        <text x="232" y="81" fontSize="8.5" fontWeight="700" fill="#0369a1">2. Deep Cut Anchors (PLAXIS HS)</text>

        <rect x="226" y="92" width="168" height="20" rx="4" fill="#F2F8FF" stroke="#007AFF" strokeWidth="1" />
        <text x="232" y="105" fontSize="8.5" fontWeight="700" fill="#0066D6">3. Dam Seepage + Slope (SEEP/W)</text>

        <rect x="226" y="116" width="168" height="20" rx="4" fill="#ede9fe" stroke="#7c3aed" strokeWidth="1" />
        <text x="232" y="129" fontSize="8.5" fontWeight="700" fill="#5b21b6">4. Bridge Pile Group (GEC-12)</text>

        <rect x="226" y="140" width="168" height="20" rx="4" fill="#ffe4e6" stroke="#e11d48" strokeWidth="1" />
        <text x="232" y="153" fontSize="8.5" fontWeight="700" fill="#be123c">5. Liquefaction Columns (K_G, PVD)</text>

        <text x="48" y="191" fontSize="10" fontWeight="700" fill="#0f766e">
          <SvgSymText text="ΣM_sf (FEM) ≈ FS_Bishop (LEM) — Always Cross-Check by Hand" />
        </text>
      </svg>
    );
  }

  // geo_deep_piles
  return (
    <svg viewBox="0 0 420 205" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
      <defs>
        <marker id="plArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
        </marker>
      </defs>
      <rect x="30" y="50" width="360" height="72" fill="#e2e8f0" fillOpacity="0.5" />
      <rect x="30" y="122" width="360" height="58" fill="#7CC4FF" fillOpacity="0.55" />
      <text x="42" y="90" fontSize="10" fill="#475569">Soft Clay (qs1)</text>
      <text x="42" y="154" fontSize="10" fill="#0066D6">Dense Bearing Sand (qp, qs2)</text>

      {/* Pile Cap + Shaft */}
      <rect x="165" y="34" width="90" height="18" fill="#64748b" stroke="#0f172a" strokeWidth="1.6" />
      <rect x="194" y="52" width="32" height="104" fill="#94a3b8" stroke="#1e293b" strokeWidth="1.8" />
      <line x1="210" y1="8" x2="210" y2="32" stroke="#e11d48" strokeWidth="2.8" markerEnd="url(#plArr)" />
      <text x="220" y="24" fontSize="11" fontWeight="700" fill="#e11d48"><SvgSymText text="Q_u = Q_p + Q_s" /></text>

      {/* Skin friction & End bearing arrows */}
      <line x1="184" y1="115" x2="184" y2="75" stroke="#0f766e" strokeWidth="2" markerEnd="url(#plArr)" />
      <line x1="236" y1="115" x2="236" y2="75" stroke="#0f766e" strokeWidth="2" markerEnd="url(#plArr)" />
      <line x1="210" y1="178" x2="210" y2="158" stroke="#0284c7" strokeWidth="2.5" markerEnd="url(#plArr)" />
      <text x="255" y="102" fontSize="10" fontWeight="700" fill="#0f766e"><SvgSymText text="Shaft Friction Q_s" /></text>
      <text x="232" y="172" fontSize="10" fontWeight="700" fill="#0284c7"><SvgSymText text="Tip Bearing Q_p" /></text>
    </svg>
  );
};
