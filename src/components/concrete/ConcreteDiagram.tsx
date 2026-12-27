import React from 'react';
import type { LessonDiagramType } from '../../data/university_lessons_types';
import { SvgSymText } from '../lesson/TextbookMath';

interface ConcreteDiagramProps {
  type: LessonDiagramType;
  params?: Record<string, number | string>;
  lang?: 'fa' | 'en';
}

export const ConcreteDiagram: React.FC<ConcreteDiagramProps> = ({
  type,
  params = {},
  lang = 'fa',
}) => {
  const num = (k: string, fb: number) => {
    const v = Number(params[k]);
    return Number.isFinite(v) ? v : fb;
  };

  if (type === 'conc_mix_volumes') {
    const wc = num('wc_ratio', 0.48);
    const Ww = num('W_water_kg', 185);
    const air = num('air_pct', 2.0);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Concrete Absolute Volume Proportions">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="28" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[11px] font-bold">
          1.00 m³ Absolute Volume Composition (w/c = {wc.toFixed(2)}, Water = {Ww.toFixed(0)} kg)
        </text>
        {/* Horizontal stacked volume bar */}
        <rect x="35" y="60" width="48" height="72" fill="#475569" />
        <rect x="83" y="60" width="66" height="72" fill="#0284c7" />
        <rect x="149" y="60" width="136" height="72" fill="#78716c" />
        <rect x="285" y="60" width="90" height="72" fill="#007AFF" fillOpacity="0.82" />
        <rect x="375" y="60" width="12" height="72" fill="#e2e8f0" stroke="#94a3b8" />
        <text x="59" y="100" textAnchor="middle" className="fill-white text-[9px] font-bold">Cement</text>
        <text x="116" y="100" textAnchor="middle" className="fill-white text-[9px] font-bold">Water</text>
        <text x="217" y="100" textAnchor="middle" className="fill-white text-[10px] font-bold">Coarse Agg</text>
        <text x="330" y="100" textAnchor="middle" className="fill-white text-[10px] font-bold">Fine Agg</text>
        <text x="381" y="50" textAnchor="middle" className="fill-slate-500 text-[9px]">Air {air.toFixed(1)}%</text>
        <text x="210" y="162" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-semibold">
          <SvgSymText text="V_c + V_w + V_CA + V_FA + V_air = 1.000 m³" />
        </text>
        <text x="210" y="200" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'توازن حجم مطلق اجزای بتن در یک مترمکعب (روش ACI 211)' : 'ACI 211 Absolute Volume Method for 1 m³ Concrete'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_cement_kiln_hydration') {
    return (
      <svg viewBox="0 0 420 230" className="w-full h-auto" role="img" aria-label="Cement Kiln & Hydration Calorimetry Stages">
        <rect x="0" y="0" width="420" height="230" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="22" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10.5px] font-bold">
          {lang === 'fa' ? 'تولید کلینکر (۱۴۵۰°C) و منحنی ۵مرحله‌ای نرخ گرمای هیدراتاسیون' : 'Clinker Production (1450°C) & 5-Stage Hydration Heat Rate'}
        </text>
        {/* Top strip: Kiln process flow */}
        <rect x="20" y="34" width="76" height="28" rx="5" fill="#e2e8f0" stroke="#64748b" />
        <text x="58" y="51" textAnchor="middle" className="fill-slate-800 text-[8.5px] font-bold">CaCO₃ + Clay</text>
        <line x1="96" y1="48" x2="118" y2="48" stroke="#475569" strokeWidth="1.5" />
        <polygon points="118,45 124,48 118,51" fill="#475569" />
        <rect x="124" y="34" width="108" height="28" rx="5" fill="#0066D6" fillOpacity="0.16" stroke="#0066D6" />
        <text x="178" y="47" textAnchor="middle" className="fill-orange-800 dark:fill-orange-300 text-[8.5px] font-bold">Rotary Kiln 1450°C</text>
        <text x="178" y="57" textAnchor="middle" className="fill-orange-700 dark:fill-orange-400 text-[7.5px]">C₃S · C₂S · C₃A · C₄AF</text>
        <line x1="232" y1="48" x2="254" y2="48" stroke="#475569" strokeWidth="1.5" />
        <polygon points="254,45 260,48 254,51" fill="#475569" />
        <rect x="260" y="34" width="140" height="28" rx="5" fill="#059669" fillOpacity="0.14" stroke="#047857" />
        <text x="330" y="47" textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-300 text-[8.5px] font-bold">+ 3–5% Gypsum → Mill</text>
        <text x="330" y="57" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[7.5px]">Prevents C₃A Flash Set</text>

        {/* Bottom chart: Calorimetry heat evolution curve */}
        <line x1="48" y1="188" x2="394" y2="188" stroke="#64748b" strokeWidth="1.3" />
        <line x1="48" y1="84" x2="48" y2="188" stroke="#64748b" strokeWidth="1.3" />
        <text x="20" y="138" textAnchor="middle" transform="rotate(-90 20 138)" className="fill-slate-500 text-[8px]">Heat Rate (dQ/dt)</text>
        <text x="220" y="216" textAnchor="middle" className="fill-slate-500 text-[8px]">
          {lang === 'fa' ? 'زمان از اختلاط با آب (مقیاس لگاریتمی: دقیقه ← ساعت ← روز)' : 'Time After Mixing (Log Scale: min → hr → days)'}
        </text>
        {/* Stage vertical markers */}
        <line x1="88" y1="86" x2="88" y2="188" stroke="#cbd5e1" strokeDasharray="3 3" />
        <line x1="150" y1="86" x2="150" y2="188" stroke="#cbd5e1" strokeDasharray="3 3" />
        <line x1="252" y1="86" x2="252" y2="188" stroke="#cbd5e1" strokeDasharray="3 3" />
        <line x1="334" y1="86" x2="334" y2="188" stroke="#cbd5e1" strokeDasharray="3 3" />
        {/* Curve */}
        <path
          d="M 52 102 C 62 112, 72 174, 88 176 L 146 175 C 175 170, 210 100, 248 98 C 276 98, 294 148, 334 166 C 358 176, 378 180, 392 182"
          fill="none"
          stroke="#047857"
          strokeWidth="2.6"
        />
        {/* Stage labels */}
        <text x="68" y="94" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[7.5px] font-bold">I. Initial</text>
        <text x="119" y="168" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[7.5px] font-bold">II. Dormant</text>
        <text x="202" y="94" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[7.5px] font-bold">III. Acceleration</text>
        <text x="294" y="114" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[7.5px] font-bold">IV. Decel.</text>
        <text x="364" y="162" textAnchor="middle" className="fill-slate-500 text-[7.5px]">V. Steady</text>
        {/* Initial & Final Set annotations */}
        <circle cx="158" cy="170" r="3.5" fill="#007AFF" />
        <text x="164" y="201" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[7.5px] font-bold">Initial Set (~2–4h)</text>
        <circle cx="222" cy="116" r="3.5" fill="#dc2626" />
        <text x="278" y="201" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[7.5px] font-bold">Final Set (~5–8h)</text>
      </svg>
    );
  }

  if (type === 'conc_agg_gradation_ssd') {
    return (
      <svg viewBox="0 0 420 225" className="w-full h-auto" role="img" aria-label="Four Aggregate Moisture States OD AD SSD Wet">
        <rect x="0" y="0" width="420" height="225" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10.5px] font-bold">
          {lang === 'fa' ? 'چهار حالت رطوبتی سنگ‌دانه و اثر آن بر آب اختلاط (مبنا: SSD)' : 'Four Aggregate Moisture States & Effect on Mix Water'}
        </text>
        {[
          { x: 24, label: '1. Oven-Dry (OD)', sub: 'Absorbs Full w_abs', fill: '#cbd5e1', ring: 'none', badge: '−Water', col: '#0066D6' },
          { x: 120, label: '2. Air-Dry (AD)', sub: 'Absorbs (w_abs−w)', fill: '#93c5fd', ring: 'none', badge: '−Water', col: '#0066D6' },
          { x: 216, label: '3. SSD (Baseline)', sub: 'Zero Water Shift', fill: '#0284c7', ring: 'none', badge: 'ΔW = 0', col: '#047857' },
          { x: 312, label: '4. Wet / Damp', sub: 'Adds Free Water', fill: '#0284c7', ring: '#0ea5e9', badge: '+Water', col: '#dc2626' },
        ].map((st, idx) => (
          <g key={idx}>
            <rect x={st.x} y="42" width="84" height="142" rx="8" className="fill-white dark:fill-[#122333]" stroke={idx === 2 ? '#059669' : '#cbd5e1'} strokeWidth={idx === 2 ? '2' : '1'} />
            {/* Aggregate rock with internal pores */}
            <circle cx={st.x + 42} cy="94" r="24" fill="#94a3b8" stroke={st.ring === 'none' ? '#475569' : st.ring} strokeWidth={st.ring === 'none' ? '1.5' : '4.5'} />
            <circle cx={st.x + 34} cy="88" r="5" fill={st.fill} />
            <circle cx={st.x + 49} cy="96" r="6" fill={st.fill} />
            <circle cx={st.x + 38} cy="103" r="4.5" fill={st.fill} />
            <text x={st.x + 42} y="140" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[8.5px] font-bold">{st.label}</text>
            <text x={st.x + 42} y="155" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[7.5px]">{st.sub}</text>
            <text x={st.x + 42} y="173" textAnchor="middle" fill={st.col} className="text-[8.5px] font-bold">{st.badge}</text>
          </g>
        ))}
        <text x="210" y="208" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-semibold">
          <SvgSymText text="W_field = W_OD (1 + w_field)   ·   ΔW_w = W_field − W_SSD" />
        </text>
      </svg>
    );
  }

  if (type === 'conc_water_quality') {
    return (
      <svg viewBox="0 0 420 215" className="w-full h-auto" role="img" aria-label="Mixing Water Impurity Limits">
        <rect x="0" y="0" width="420" height="215" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10.5px] font-bold">
          {lang === 'fa' ? 'حدود راهنمای املاح آب اختلاط (ASTM C1602 — مقایسه بتن ساده، مسلح و پیش‌تنیده)' : 'ASTM C1602 Mixing Water Limits (Prestressed vs. RC vs. Plain)'}
        </text>
        {[
          { y: 54, label: 'Cl⁻ (Prestressed)', val: '≤ 500 ppm', w: 62, col: '#dc2626' },
          { y: 88, label: 'Cl⁻ (Reinforced RC)', val: '≤ 1,000 ppm', w: 124, col: '#007AFF' },
          { y: 122, label: 'SO₄²⁻ (Sulfates)', val: '≤ 3,000 ppm', w: 196, col: '#0284c7' },
          { y: 156, label: 'Alkalis (Na₂O eq)', val: '≤ 600 ppm', w: 74, col: '#059669' },
        ].map((bar, i) => (
          <g key={i}>
            <text x="22" y={bar.y + 13} className="fill-slate-700 dark:fill-slate-200 text-[9px] font-semibold">{bar.label}</text>
            <rect x="135" y={bar.y} width="210" height="18" rx="4" fill="#e2e8f0" />
            <rect x="135" y={bar.y} width={bar.w} height="18" rx="4" fill={bar.col} fillOpacity="0.85" />
            <text x="355" y={bar.y + 13} className="fill-slate-700 dark:fill-slate-200 text-[9px] font-mono font-bold">{bar.val}</text>
          </g>
        ))}
        <text x="210" y="198" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8.5px]">
          {lang === 'fa' ? 'آب غیرشرب نیازمند آزمون مقاومت ۷روزه ≥ ۹۰٪ شاهد و کنترل گیرش است' : 'Non-potable water requires 7-day strength ≥ 90% of control & setting-time check'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_beam_flexure') {
    const b = num('b_mm', 300);
    const d = num('d_mm', 520);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="RC Beam Whitney Stress Block">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Beam cross section */}
        <rect x="38" y="34" width="84" height="145" rx="4" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
        <line x1="38" y1="88" x2="122" y2="88" stroke="#0f766e" strokeWidth="1.5" strokeDasharray="4 3" />
        <circle cx="56" cy="158" r="4.5" fill="#dc2626" />
        <circle cx="80" cy="158" r="4.5" fill="#dc2626" />
        <circle cx="104" cy="158" r="4.5" fill="#dc2626" />
        <text x="80" y="25" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">b = {b.toFixed(0)} mm</text>
        <text x="80" y="173" textAnchor="middle" className="fill-rose-700 text-[9px] font-bold"><SvgSymText text={`A_s (d=${d.toFixed(0)})`} /></text>
        {/* Linear strain profile */}
        <line x1="195" y1="34" x2="195" y2="158" stroke="#64748b" strokeWidth="1.8" />
        <line x1="230" y1="34" x2="155" y2="158" stroke="#0284c7" strokeWidth="2.5" />
        <line x1="195" y1="34" x2="230" y2="34" stroke="#0284c7" strokeWidth="2" />
        <line x1="155" y1="158" x2="195" y2="158" stroke="#dc2626" strokeWidth="2" />
        <text x="234" y="37" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold"><SvgSymText text="ε_cu=0.003" /></text>
        <text x="150" y="171" textAnchor="end" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold"><SvgSymText text="ε_t" /></text>
        {/* Whitney rectangular stress block */}
        <line x1="295" y1="34" x2="295" y2="158" stroke="#64748b" strokeWidth="1.8" />
        <rect x="295" y="34" width="65" height="46" fill="#0f766e" fillOpacity="0.28" stroke="#0f766e" strokeWidth="2" />
        <line x1="360" y1="57" x2="310" y2="57" stroke="#0f766e" strokeWidth="2.5" />
        <polygon points="304,57 314,52 314,62" className="fill-teal-700" />
        <line x1="295" y1="158" x2="368" y2="158" stroke="#dc2626" strokeWidth="2.5" />
        <polygon points="374,158 364,153 364,163" className="fill-rose-600" />
        <text x="366" y="47" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold"><SvgSymText text="0.85 f′_c" /></text>
        <text x="366" y="61" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-semibold"><SvgSymText text="C_c (a = β₁c)" /></text>
        <text x="374" y="148" textAnchor="end" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold"><SvgSymText text="T_s = A_s f_s" /></text>
        <text x="210" y="206" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'پروفیل کرنش خطی و بلوک مستطیلی تنش معادل ویتنی (ACI 318)' : 'Linear Strain Compatibility & Whitney Rectangular Stress Block'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_shear_truss') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="RC Beam Shear Crack and Stirrups">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <rect x="40" y="55" width="340" height="102" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
        {/* Top/bottom longitudinal bars */}
        <line x1="48" y1="68" x2="372" y2="68" stroke="#334155" strokeWidth="3" />
        <line x1="48" y1="144" x2="372" y2="144" stroke="#dc2626" strokeWidth="4" />
        {/* Stirrups spaced s */}
        {[85, 130, 175, 220, 265, 310].map((x) => (
          <line key={x} x1={x} y1="68" x2={x} y2="144" stroke="#0284c7" strokeWidth="2.5" />
        ))}
        {/* Diagonal 45° shear crack */}
        <path d="M 110 155 L 155 112 L 175 94 L 210 62" fill="none" stroke="#e11d48" strokeWidth="3" strokeDasharray="5 3" />
        <text x="152" y="46" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-bold">Stirrup Spacing s</text>
        <text x="275" y="112" className="fill-rose-700 text-[10px] font-bold">45° Diagonal Crack</text>
        <text x="210" y="200" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          <SvgSymText text={lang === 'fa' ? 'مقاومت برشی مرکب بتن (V_c) و خاموت‌های عرضی (V_s = A_v f_yt d / s)' : 'Combined Concrete (V_c) + Stirrup (V_s) Diagonal Tension Resistance'} />
        </text>
      </svg>
    );
  }

  if (type === 'conc_column_pm') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="RC Column P-M Interaction Diagram">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <line x1="75" y1="175" x2="365" y2="175" stroke="#64748b" strokeWidth="1.8" />
        <line x1="75" y1="175" x2="75" y2="25" stroke="#64748b" strokeWidth="1.8" />
        {/* Nominal P-M curve */}
        <path d="M 75 36 Q 210 62 290 105 Q 250 148 165 175" fill="#0f766e" fillOpacity="0.12" stroke="#0f766e" strokeWidth="3" />
        {/* Design phi P-M inner curve + cap */}
        <line x1="75" y1="74" x2="175" y2="74" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="5 3" />
        <path d="M 175 74 Q 222 92 232 108 Q 202 146 146 175" fill="none" stroke="#0284c7" strokeWidth="2.5" />
        <circle cx="290" cy="105" r="4.5" className="fill-rose-600" />
        <text x="298" y="103" className="fill-rose-700 dark:fill-rose-400 text-[10px] font-bold"><SvgSymText text="Balanced (P_b, M_b)" /></text>
        <text x="82" y="38" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-bold"><SvgSymText text="P_0" /></text>
        <text x="82" y="67" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-semibold"><SvgSymText text="0.80 φP_0 Cap" /></text>
        <text x="355" y="190" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-bold">M (kN·m)</text>
        <text x="210" y="208" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'نمودار اندرکنش محوری–خمشی ستون (ناحیه فشارکنترل بالای نقطه بالانس)' : 'Column P-M Interaction Envelope (Nominal vs. Factored Design)'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_slab_two_way') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="One-Way vs Two-Way Slab Load Path">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Two-way slab */}
        <rect x="40" y="45" width="145" height="115" fill="#0f766e" fillOpacity="0.16" stroke="#0f766e" strokeWidth="2.2" />
        <line x1="40" y1="45" x2="97" y2="102" stroke="#64748b" strokeDasharray="4 3" />
        <line x1="40" y1="160" x2="97" y2="102" stroke="#64748b" strokeDasharray="4 3" />
        <line x1="185" y1="45" x2="128" y2="102" stroke="#64748b" strokeDasharray="4 3" />
        <line x1="185" y1="160" x2="128" y2="102" stroke="#64748b" strokeDasharray="4 3" />
        <line x1="97" y1="102" x2="128" y2="102" stroke="#64748b" strokeDasharray="4 3" />
        <text x="112" y="176" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[10px] font-bold"><SvgSymText text="Two-Way (l_y / l_x < 2)" /></text>
        {/* One-way slab */}
        <rect x="230" y="45" width="150" height="72" fill="#0284c7" fillOpacity="0.16" stroke="#0284c7" strokeWidth="2.2" />
        <line x1="305" y1="54" x2="305" y2="108" stroke="#0284c7" strokeWidth="2.5" />
        <text x="305" y="138" textAnchor="middle" className="fill-sky-800 dark:fill-sky-300 text-[10px] font-bold"><SvgSymText text="One-Way (l_y / l_x ≥ 2)" /></text>
        <text x="210" y="206" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'مسیر انتقال بار دوطرفه به ۴ تیر در برابر خمش یک‌طرفه در دهانه کوتاه' : 'Tributary Load Paths in Two-Way vs. One-Way RC Slabs'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_footing_shear') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="RC Footing One-Way and Punching Shear">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Footing pad */}
        <rect x="65" y="96" width="290" height="58" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
        {/* Column */}
        <rect x="180" y="34" width="60" height="62" fill="#64748b" stroke="#1e293b" strokeWidth="2" />
        {/* Punching d/2 cones */}
        <line x1="180" y1="96" x2="150" y2="154" stroke="#dc2626" strokeWidth="2.4" strokeDasharray="4 3" />
        <line x1="240" y1="96" x2="270" y2="154" stroke="#dc2626" strokeWidth="2.4" strokeDasharray="4 3" />
        {/* One-way shear at d */}
        <line x1="125" y1="88" x2="125" y2="162" stroke="#0284c7" strokeWidth="2.2" strokeDasharray="3 3" />
        <text x="125" y="79" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold">1-Way (at d)</text>
        <text x="282" y="130" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">Punching (d/2)</text>
        <text x="210" y="176" textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 text-[10px] font-semibold"><SvgSymText text="q_u Upward Soil Bearing" /></text>
        <text x="210" y="205" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'مقاطع بحرانی برش یک‌طرفه (فاصله d) و برش پانچ (فاصله d/2 از بر ستون)' : 'Critical Shear Perimeters in Isolated RC Footings (d and d/2)'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_anchorage_lap') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Rebar Development Length and Lap Splice">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <rect x="35" y="55" width="350" height="105" rx="6" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.8" />
        {/* Lap spliced bars */}
        <line x1="50" y1="98" x2="265" y2="98" stroke="#dc2626" strokeWidth="5" />
        <line x1="155" y1="112" x2="370" y2="112" stroke="#0f766e" strokeWidth="5" />
        <line x1="155" y1="74" x2="265" y2="74" stroke="#0284c7" strokeWidth="2" />
        <text x="210" y="67" textAnchor="middle" className="fill-sky-700 text-[10px] font-bold"><SvgSymText text="Lap Splice Length (1.3 l_d)" /></text>
        <text x="210" y="142" textAnchor="middle" className="fill-slate-700 text-[10px] font-semibold"><SvgSymText text="Bond Transfer Stress τ_b" /></text>
        <text x="210" y="198" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'انتقال تنش پیوستگی بتن و میلگرد در طول مهاری و وصله پوششی رده B' : 'Steel-Concrete Bond Stress Transfer & Class B Lap Splice'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_admixtures_scm') {
    return (
      <svg viewBox="0 0 420 225" className="w-full h-auto" role="img" aria-label="PCE Steric Dispersion and Pozzolanic Secondary C-S-H">
        <rect x="0" y="0" width="420" height="225" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Left: Flocculated vs PCE Steric Hindrance */}
        <rect x="14" y="16" width="188" height="170" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
        <text x="108" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">
          {lang === 'fa' ? 'ممانعت فضایی فوق‌روان‌کننده (PCE)' : 'PCE Steric Hindrance Dispersion'}
        </text>
        {/* Flocculated cluster */}
        <circle cx="52" cy="82" r="14" fill="#64748b" />
        <circle cx="72" cy="96" r="13" fill="#475569" />
        <circle cx="54" cy="112" r="12" fill="#64748b" />
        <text x="62" y="140" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[8.5px] font-semibold">
          {lang === 'fa' ? 'کلوخه‌شدن (آب محبوس)' : 'Flocculated (Trapped H₂O)'}
        </text>
        {/* Arrow */}
        <line x1="94" y1="96" x2="116" y2="96" stroke="#0d9488" strokeWidth="2.2" />
        <polygon points="116,92 124,96 116,100" fill="#0d9488" />
        {/* Dispersed with PCE side-chains */}
        <circle cx="152" cy="76" r="12" fill="#0f766e" />
        <circle cx="152" cy="76" r="18" fill="none" stroke="#14b8a6" strokeWidth="1.5" strokeDasharray="2 2" />
        <circle cx="174" cy="114" r="11" fill="#0f766e" />
        <circle cx="174" cy="114" r="17" fill="none" stroke="#14b8a6" strokeWidth="1.5" strokeDasharray="2 2" />
        <text x="158" y="148" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[8.5px] font-semibold">
          {lang === 'fa' ? 'پخش‌شدن + آزادسازی آب' : 'Dispersed + Free Water'}
        </text>
        <text x="108" y="172" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8px]">
          {lang === 'fa' ? 'کاهش آب ۱۲ تا ۳۰٪ بدون افت روانی' : '12–30% Water Reduction'}
        </text>

        {/* Right: Pozzolanic Reaction SCM */}
        <rect x="218" y="16" width="188" height="170" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
        <text x="312" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">
          {lang === 'fa' ? 'واکنش پوزولانی (SCM)' : 'Pozzolanic Pore Refinement'}
        </text>
        <rect x="234" y="50" width="66" height="32" rx="5" fill="#F2F8FF" stroke="#007AFF" strokeWidth="1.3" />
        <text x="267" y="64" textAnchor="middle" className="fill-amber-900 text-[8.5px] font-bold">Ca(OH)₂</text>
        <text x="267" y="76" textAnchor="middle" className="fill-amber-700 text-[7.5px]">
          {lang === 'fa' ? 'ضعیف و حل‌شونده' : 'Weak Portlandite'}
        </text>
        <text x="312" y="70" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[12px] font-bold">+</text>
        <rect x="324" y="50" width="68" height="32" rx="5" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.3" />
        <text x="358" y="64" textAnchor="middle" className="fill-sky-900 text-[8.5px] font-bold">SiO₂ (SCM)</text>
        <text x="358" y="76" textAnchor="middle" className="fill-sky-700 text-[7.5px]">
          {lang === 'fa' ? 'سیلیس آمورف' : 'Amorphous Silica'}
        </text>
        {/* Down arrow */}
        <line x1="312" y1="88" x2="312" y2="110" stroke="#0f766e" strokeWidth="2.2" />
        <polygon points="308,110 312,118 316,110" fill="#0f766e" />
        <rect x="234" y="122" width="158" height="36" rx="6" fill="#ccfbf1" stroke="#0f766e" strokeWidth="1.6" />
        <text x="313" y="138" textAnchor="middle" className="fill-teal-900 text-[9.5px] font-bold">Secondary C–S–H Gel</text>
        <text x="313" y="151" textAnchor="middle" className="fill-teal-800 text-[8px]">
          {lang === 'fa' ? 'پرکردن منافذ موئینه و تقویت ITZ' : 'Dense Capillaries & Stronger ITZ'}
        </text>
        <text x="312" y="175" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8px]">
          {lang === 'fa' ? 'سرباره · خاکستر بادی · میکروسیلیس' : 'Slag · Fly Ash · Silica Fume'}
        </text>

        <text x="210" y="208" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px]">
          {lang === 'fa'
            ? 'افزودنی‌های شیمیایی (کارایی و گیرش) + مکمل‌های سیمانی (ریزساختار و دوام)'
            : 'Chemical Admixtures (Rheology & Set) + SCMs (Microstructure & Durability)'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_mix_flowchart') {
    return (
      <svg viewBox="0 0 420 228" className="w-full h-auto" role="img" aria-label="ACI 211 Absolute Volume Mix Design Flowchart">
        <rect x="0" y="0" width="420" height="228" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Step boxes top row */}
        <rect x="16" y="20" width="84" height="44" rx="6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
        <text x="58" y="38" textAnchor="middle" className="fill-sky-900 text-[9px] font-bold">1. f&apos;cr &amp; Exp.</text>
        <text x="58" y="52" textAnchor="middle" className="fill-sky-700 text-[8px]">{lang === 'fa' ? 'مقاومت + دوام' : 'Strength + Exp.'}</text>

        <line x1="100" y1="42" x2="116" y2="42" stroke="#64748b" strokeWidth="1.8" />
        <polygon points="116,38 122,42 116,46" fill="#64748b" />

        <rect x="122" y="20" width="86" height="44" rx="6" fill="#ccfbf1" stroke="#0f766e" strokeWidth="1.5" />
        <text x="165" y="38" textAnchor="middle" className="fill-teal-900 text-[9px] font-bold">2. Water &amp; Air</text>
        <text x="165" y="52" textAnchor="middle" className="fill-teal-800 text-[8px]">{lang === 'fa' ? 'اسلامپ و d_max' : 'Slump & d_max'}</text>

        <line x1="208" y1="42" x2="224" y2="42" stroke="#64748b" strokeWidth="1.8" />
        <polygon points="224,38 230,42 224,46" fill="#64748b" />

        <rect x="230" y="20" width="84" height="44" rx="6" fill="#F2F8FF" stroke="#007AFF" strokeWidth="1.5" />
        <text x="272" y="38" textAnchor="middle" className="fill-amber-900 text-[9px] font-bold">3. min(w/cm)</text>
        <text x="272" y="52" textAnchor="middle" className="fill-amber-800 text-[8px]">{lang === 'fa' ? 'عیار کل سیمان' : 'Binder Mass'}</text>

        <line x1="314" y1="42" x2="330" y2="42" stroke="#64748b" strokeWidth="1.8" />
        <polygon points="330,38 336,42 330,46" fill="#64748b" />

        <rect x="336" y="20" width="68" height="44" rx="6" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
        <text x="370" y="38" textAnchor="middle" className="fill-slate-900 text-[9px] font-bold">4. CA &amp; FA</text>
        <text x="370" y="52" textAnchor="middle" className="fill-slate-700 text-[8px]">ΣV = 1.000 m³</text>

        {/* Down arrow from 4 to 5 */}
        <line x1="370" y1="64" x2="370" y2="86" stroke="#64748b" strokeWidth="1.8" />
        <polygon points="366,86 370,92 374,86" fill="#64748b" />

        {/* Bottom row: Moisture Correction -> Trial Batch */}
        <rect x="218" y="92" width="186" height="48" rx="7" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.5" />
        <text x="311" y="111" textAnchor="middle" className="fill-rose-900 text-[9.5px] font-bold">
          {lang === 'fa' ? '۵. تصحیح رطوبت کارگاهی (SSD → Field)' : '5. Field Moisture Adjustment (SSD → Field)'}
        </text>
        <text x="311" y="128" textAnchor="middle" className="fill-rose-700 text-[8px]">
          W_mixer = W_SSD − (M_CA − M_CA,SSD) − (M_FA − M_FA,SSD)
        </text>

        <line x1="218" y1="116" x2="196" y2="116" stroke="#dc2626" strokeWidth="2" />
        <polygon points="196,112 188,116 196,120" fill="#dc2626" />

        <rect x="16" y="92" width="172" height="48" rx="7" fill="#0f766e" />
        <text x="102" y="111" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
          {lang === 'fa' ? '۶. بچ آزمایشی الزامی (Trial Batch)' : '6. Mandatory Lab Trial Batch'}
        </text>
        <text x="102" y="128" textAnchor="middle" className="fill-teal-100 text-[8px]">
          {lang === 'fa' ? 'اسلامپ · هوا · جرم حجمی · نمونه ۲۸ روزه' : 'Slump · Air · Density · 28-day Cylinders'}
        </text>

        {/* Absolute volume bar summary */}
        <rect x="24" y="156" width="372" height="24" rx="4" className="fill-slate-200 dark:fill-slate-800" />
        <rect x="24" y="156" width="46" height="24" rx="3" fill="#475569" />
        <rect x="70" y="156" width="66" height="24" fill="#0284c7" />
        <rect x="136" y="156" width="14" height="24" fill="#cbd5e1" />
        <rect x="150" y="156" width="148" height="24" fill="#007AFF" />
        <rect x="298" y="156" width="98" height="24" rx="3" fill="#0f766e" />
        <text x="47" y="172" textAnchor="middle" className="fill-white text-[8px] font-bold">Binder</text>
        <text x="103" y="172" textAnchor="middle" className="fill-white text-[8px] font-bold">Water</text>
        <text x="224" y="172" textAnchor="middle" className="fill-white text-[8px] font-bold">Coarse Agg (SSD)</text>
        <text x="347" y="172" textAnchor="middle" className="fill-white text-[8px] font-bold">Fine Agg (SSD)</text>

        <text x="210" y="206" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px]">
          {lang === 'fa'
            ? 'چرخه کامل طرح اختلاط حجم مطلق ACI 211.1 تا اعتبارسنجی بچ آزمایشی'
            : 'Complete ACI 211.1 Absolute-Volume Cycle from f\'cr to Trial Batch Validation'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_fresh_slump_bleed') {
    return (
      <svg viewBox="0 0 420 225" className="w-full h-auto" role="img" aria-label="ASTM C143 Slump Forms and Fresh Concrete Bleeding">
        <rect x="0" y="0" width="420" height="225" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* 1. True Slump */}
        <polygon points="34,154 50,62 86,62 102,154" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
        <path d="M 32 154 Q 44 96 68 96 Q 92 96 104 154 Z" fill="#0f766e" fillOpacity="0.82" />
        <line x1="68" y1="62" x2="68" y2="96" stroke="#dc2626" strokeWidth="1.8" />
        <text x="80" y="82" className="fill-rose-700 dark:fill-rose-400 text-[8px] font-bold">Slump</text>
        <text x="68" y="172" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[9px] font-bold">
          {lang === 'fa' ? 'اسلامپ حقیقی (True)' : 'True Slump (Valid)'}
        </text>

        {/* 2. Shear Slump */}
        <polygon points="154,154 170,62 206,62 222,154" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
        <polygon points="154,154 170,84 196,88 188,154" fill="#007AFF" fillOpacity="0.82" />
        <polygon points="188,154 198,108 232,126 226,154" fill="#007AFF" fillOpacity="0.85" />
        <text x="188" y="172" textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 text-[9px] font-bold">
          {lang === 'fa' ? 'برشی (Shear — نامعتبر)' : 'Shear (Retest)'}
        </text>

        {/* 3. Collapse Slump & Bleeding */}
        <polygon points="282,154 298,62 334,62 350,154" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
        <path d="M 262 154 Q 316 118 372 154 Z" fill="#dc2626" fillOpacity="0.72" />
        <line x1="274" y1="138" x2="358" y2="138" stroke="#0284c7" strokeWidth="2" strokeDasharray="3 2" />
        <text x="316" y="129" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[8px] font-bold">
          {lang === 'fa' ? 'آب‌انداختگی / جداشدگی' : 'Bleeding & Segregation'}
        </text>
        <text x="316" y="172" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">
          {lang === 'fa' ? 'فروریخته (Collapse)' : 'Collapse (Segregated)'}
        </text>

        {/* Base plate */}
        <line x1="20" y1="154" x2="400" y2="154" stroke="#334155" strokeWidth="2.5" />
        <text x="210" y="194" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[8.8px] font-semibold">
          {lang === 'fa'
            ? 'مخروط آبرامز: ارتفاع 300mm · قطر بالا 100mm · قطر پایین 200mm (۳ لایه × ۲۵ ضربه)'
            : 'Abrams Cone: H = 300 mm · Top Ø100 mm · Base Ø200 mm (3 Layers × 25 Tamps)'}
        </text>
        <text x="210" y="210" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8.5px]">
          {lang === 'fa'
            ? 'هشدار: اسلامپ به‌تنهایی هرگز مقاومت یا دوام بتن را اثبات نمی‌کند'
            : 'Warning: Slump alone never proves concrete strength or durability'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_microstructure_itz') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Concrete Microstructure and ITZ">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="20" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10.5px] font-bold">
          {lang === 'fa'
            ? 'ریزساختار بتن: مقایسه ناحیه انتقال ضعیف (ITZ) و ITZ متراکم با دوده سیلیسی'
            : 'Concrete Microstructure: Porous Normal ITZ vs. Silica-Fume Densified ITZ'}
        </text>

        {/* Left Panel: Normal Concrete Porous ITZ */}
        <rect x="16" y="34" width="188" height="148" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
        {/* Coarse Aggregate */}
        <path d="M 16 112 Q 72 82 96 124 Q 104 160 66 182 L 16 182 Z" fill="#64748b" fillOpacity="0.88" stroke="#334155" strokeWidth="1.4" />
        <text x="54" y="150" textAnchor="middle" className="fill-white text-[9px] font-bold">
          {lang === 'fa' ? 'سنگ‌دانه' : 'Aggregate'}
        </text>
        {/* Porous ITZ Halo (20-50 um) */}
        <path d="M 16 86 Q 92 58 122 118 Q 128 158 92 182 L 66 182 Q 104 160 96 124 Q 72 82 16 112 Z" fill="#F2F8FF" fillOpacity="0.85" stroke="#007AFF" strokeWidth="1.2" strokeDasharray="3 2" />
        {/* CH hexagonal crystals & capillary pores in ITZ */}
        <polygon points="94,86 101,82 108,86 108,94 101,98 94,94" fill="#007AFF" fillOpacity="0.8" />
        <circle cx="112" cy="118" r="5" fill="#0ea5e9" fillOpacity="0.55" />
        <circle cx="105" cy="144" r="4" fill="#0ea5e9" fillOpacity="0.55" />
        <path d="M 88 98 L 106 112 L 116 108" fill="none" stroke="#dc2626" strokeWidth="1.5" />
        {/* Bulk Paste labels */}
        <text x="156" y="64" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[8.5px] font-semibold">
          {lang === 'fa' ? 'خمیر اصلی' : 'Bulk Paste'}
        </text>
        <text x="156" y="76" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[7.5px]">
          C–S–H + CH
        </text>
        <text x="154" y="138" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[8px] font-bold">
          ITZ (20–50 µm)
        </text>
        <text x="154" y="150" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[7.5px]">
          {lang === 'fa' ? 'تخلخل بالا + ریزترک' : 'High w/c · Microcracks'}
        </text>
        <text x="110" y="198" textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 text-[8.5px] font-bold">
          {lang === 'fa' ? 'بتن معمولی (w/c ≈ 0.55 — حلقه ضعیف)' : 'Normal Concrete (w/c ≈ 0.55 — Weak Link)'}
        </text>

        {/* Right Panel: Densified ITZ with Silica Fume */}
        <rect x="216" y="34" width="188" height="148" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
        <path d="M 216 112 Q 272 82 296 124 Q 304 160 266 182 L 216 182 Z" fill="#475569" fillOpacity="0.92" stroke="#1e293b" strokeWidth="1.4" />
        <text x="254" y="150" textAnchor="middle" className="fill-white text-[9px] font-bold">
          {lang === 'fa' ? 'سنگ‌دانه' : 'Aggregate'}
        </text>
        {/* Thin Dense ITZ */}
        <path d="M 216 102 Q 280 72 306 120 Q 312 160 278 182 L 266 182 Q 304 160 296 124 Q 272 82 216 112 Z" fill="#ccfbf1" fillOpacity="0.88" stroke="#0d9488" strokeWidth="1.2" />
        {/* Secondary C-S-H dots */}
        <circle cx="284" cy="96" r="2.2" fill="#0f766e" />
        <circle cx="300" cy="118" r="2.2" fill="#0f766e" />
        <circle cx="294" cy="146" r="2.2" fill="#0f766e" />
        <circle cx="330" cy="106" r="2.4" fill="#0d9488" />
        <circle cx="354" cy="126" r="2.4" fill="#0d9488" />
        <text x="352" y="64" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[8.5px] font-semibold">
          {lang === 'fa' ? 'خمیر متراکم C–S–H' : 'Dense C–S–H Matrix'}
        </text>
        <text x="352" y="77" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[7.5px]">
          {lang === 'fa' ? 'پرکننده + پوزولانی' : 'Filler + Pozzolanic'}
        </text>
        <text x="352" y="148" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[7.8px] font-bold">
          {lang === 'fa' ? 'ITZ نازک و کم‌نفوذ' : 'Thin Low-Porosity ITZ'}
        </text>
        <text x="310" y="198" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[8.5px] font-bold">
          {lang === 'fa' ? 'بتن توانمند (w/cm ≤ 0.35 + میکروسیلیس)' : 'HPC (w/cm ≤ 0.35 + Silica Fume)'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_hardened_stress_strain') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Concrete Stress-Strain Curves and Cube vs Cylinder">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="19" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10.2px] font-bold">
          {lang === 'fa'
            ? 'منحنی تنش–کرنش بتن: مقایسه معمولی، پرمقاومت ترد و محصورشده'
            : 'Concrete Stress–Strain Curves: Normal vs. Brittle HSC vs. Confined'}
        </text>

        {/* Axes */}
        <line x1="52" y1="172" x2="274" y2="172" stroke="#475569" strokeWidth="1.6" />
        <line x1="52" y1="172" x2="52" y2="34" stroke="#475569" strokeWidth="1.6" />
        <text x="46" y="42" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-bold">σ (MPa)</text>
        <text x="272" y="186" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-bold">ε (Strain)</text>

        {/* 1. Normal Strength 30 MPa */}
        <path d="M 52 172 Q 86 112 114 112 Q 140 112 178 158" fill="none" stroke="#0284c7" strokeWidth="2.4" />
        <text x="150" y="152" className="fill-sky-700 dark:fill-sky-300 text-[7.8px] font-bold">
          {lang === 'fa' ? 'معمولی (30 MPa)' : 'NSC (30 MPa)'}
        </text>

        {/* 2. High Strength 70 MPa (steep linear rise, sharp brittle drop) */}
        <path d="M 52 172 L 106 54 Q 116 44 126 56 L 146 164" fill="none" stroke="#dc2626" strokeWidth="2.2" strokeDasharray="5 2.5" />
        <text x="128" y="46" className="fill-rose-700 dark:fill-rose-400 text-[7.8px] font-bold">
          {lang === 'fa' ? 'پرمقاومت ترد (70 MPa)' : 'Brittle HSC (70 MPa)'}
        </text>

        {/* 3. Confined Concrete (Mander) */}
        <path d="M 52 172 Q 94 94 148 84 Q 204 80 264 112" fill="none" stroke="#0d9488" strokeWidth="2.5" />
        <text x="210" y="84" className="fill-teal-700 dark:fill-teal-300 text-[7.8px] font-bold">
          {lang === 'fa' ? 'محصورشده با خاموت' : 'Confined (Ductile)'}
        </text>

        {/* Secant Ec line */}
        <line x1="52" y1="172" x2="90" y2="112" stroke="#64748b" strokeWidth="1.2" strokeDasharray="3 2" />
        <text x="64" y="132" className="fill-slate-600 dark:fill-slate-300 text-[7.5px] font-semibold">Ec</text>

        {/* Right Inset: Platen Friction Cube vs Cylinder */}
        <rect x="292" y="38" width="114" height="136" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.1" />
        <text x="349" y="53" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[8px] font-bold">
          {lang === 'fa' ? 'مکعب در برابر استوانه' : 'Cube vs. Cylinder'}
        </text>
        {/* Cube */}
        <rect x="305" y="76" width="32" height="32" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />
        <polygon points="305,76 337,76 321,92" fill="#007AFF" fillOpacity="0.45" />
        <polygon points="305,108 337,108 321,92" fill="#007AFF" fillOpacity="0.45" />
        <text x="321" y="122" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[7.5px] font-bold">L/D = 1</text>
        {/* Cylinder */}
        <rect x="358" y="62" width="28" height="56" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />
        <polygon points="358,62 386,62 372,78" fill="#007AFF" fillOpacity="0.4" />
        <polygon points="358,118 386,118 372,102" fill="#007AFF" fillOpacity="0.4" />
        <text x="372" y="130" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[7.5px] font-bold">L/D = 2</text>
        <text x="349" y="150" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[7.4px]">
          {lang === 'fa' ? 'محدودیت فک در مکعب' : 'Platen restraint'}
        </text>
        <text x="349" y="162" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[7.6px] font-bold">
          f_cyl ≈ 0.80–0.86 f_cube
        </text>

        <text x="210" y="206" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8.5px]">
          {lang === 'fa'
            ? 'ε₀ ≈ 0.0020–0.0026 (اوج تنش) · Ec ≈ 4700√f\'c (وزن معمولی) · شکل‌پذیری نیازمند محصورشدگی است'
            : 'ε₀ ≈ 0.0020–0.0026 · Ec ≈ 4700√f\'c (normal-weight) · Transverse confinement unlocks post-peak ductility'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_lab_compression_ndt') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Concrete Laboratory Destructive and NDT Hierarchy">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="19" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10.2px] font-bold">
          {lang === 'fa'
            ? 'سلسله‌مراتب آزمایشگاه بتن: مخرب استاندارد، مغزه‌گیری و غیرمخرب (NDT)'
            : 'Concrete Lab Reliability Hierarchy: Standard Cylinders, Cores & NDT'}
        </text>

        {/* Box 1: ASTM C39 Compression Press */}
        <rect x="16" y="34" width="122" height="142" rx="8" className="fill-white dark:fill-slate-900 stroke-emerald-500/70" strokeWidth="1.4" />
        <text x="77" y="50" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[8.5px] font-bold">
          {lang === 'fa' ? '۱. جک فشاری C39' : '1. ASTM C39 Press'}
        </text>
        {/* Top & Bottom platens */}
        <rect x="52" y="60" width="50" height="8" fill="#334155" />
        <rect x="52" y="124" width="50" height="8" fill="#334155" />
        {/* Cylinder with Type 1 cones */}
        <rect x="61" y="68" width="32" height="56" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />
        <polygon points="61,68 93,68 77,94" fill="#10b981" fillOpacity="0.45" />
        <polygon points="61,124 93,124 77,98" fill="#10b981" fillOpacity="0.45" />
        <text x="77" y="146" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[7.8px] font-semibold">
          {lang === 'fa' ? 'الگوی نوع ۱ (معتبر)' : 'Type 1 Cone (Valid)'}
        </text>
        <text x="77" y="160" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[7.5px]">
          {lang === 'fa' ? 'مرجع پذیرش بچ' : 'Batch Acceptance Ref'}
        </text>

        {/* Box 2: Core Drilling ASTM C42 */}
        <rect x="149" y="34" width="122" height="142" rx="8" className="fill-white dark:fill-slate-900 stroke-sky-500/70" strokeWidth="1.4" />
        <text x="210" y="50" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[8.5px] font-bold">
          {lang === 'fa' ? '۲. مغزه‌گیری C42' : '2. ASTM C42 Cores'}
        </text>
        <rect x="174" y="66" width="72" height="52" rx="4" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.2" />
        <rect x="196" y="72" width="28" height="40" fill="#0284c7" fillOpacity="0.35" stroke="#0369a1" strokeWidth="1.4" strokeDasharray="3 2" />
        <text x="210" y="96" textAnchor="middle" className="fill-sky-900 dark:fill-sky-200 text-[8px] font-bold">L/D</text>
        <text x="210" y="136" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[7.8px] font-semibold">
          {lang === 'fa' ? 'ارزیابی بتن درجا' : 'In-Place Strength'}
        </text>
        <text x="210" y="150" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[7.5px]">
          Mean ≥ 0.85 f&apos;c
        </text>
        <text x="210" y="163" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[7.5px]">
          Min ≥ 0.75 f&apos;c
        </text>

        {/* Box 3: NDT (Schmidt C805 & UPV C597) */}
        <rect x="282" y="34" width="122" height="142" rx="8" className="fill-white dark:fill-slate-900 stroke-amber-500/70" strokeWidth="1.4" />
        <text x="343" y="50" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[8.5px] font-bold">
          {lang === 'fa' ? '۳. غیرمخرب (NDT)' : '3. NDT (C805 / C597)'}
        </text>
        {/* UPV Transducers & wave */}
        <rect x="300" y="76" width="12" height="24" fill="#007AFF" rx="2" />
        <rect x="374" y="76" width="12" height="24" fill="#007AFF" rx="2" />
        <path d="M 314 88 Q 326 76 338 88 T 362 88 T 372 88" fill="none" stroke="#007AFF" strokeWidth="2" />
        <text x="343" y="116" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[7.8px] font-semibold">
          UPV (km/s) · Rebound R
        </text>
        <text x="343" y="138" textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 text-[7.6px] font-bold">
          {lang === 'fa' ? 'تخمین و یکنواختی' : 'Uniformity & Estimate'}
        </text>
        <text x="343" y="154" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[7.4px] font-bold">
          {lang === 'fa' ? 'جایگزین مغزه نیست!' : 'Not Standalone Code Proof'}
        </text>

        <text x="210" y="200" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.6px] font-semibold">
          {lang === 'fa'
            ? 'ایمنی آزمایشگاه: بستن حفاظ جک فشاری، عینک ایمنی و دستکش در برابر شکست انفجاری الزامی است'
            : 'Lab Safety: Closed press shield, safety goggles & gloves are mandatory against explosive concrete failure'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_batching_weather') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Concrete Batching, Transit & Hot/Cold Weather Envelope">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="20" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">
          {lang === 'fa'
            ? 'زنجیره بچینگ تا تخلیه (ASTM C94) و مرزهای دمایی هوای سرد (ACI 306) و گرم (ACI 305)'
            : 'Batching-to-Placement Chain (ASTM C94) & Hot/Cold Weather Envelopes (ACI 305/306)'}
        </text>

        {/* Top workflow strip */}
        <rect x="16" y="32" width="84" height="36" rx="6" className="fill-white dark:fill-slate-900 stroke-emerald-600" strokeWidth="1.3" />
        <text x="58" y="48" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[8px] font-bold">
          {lang === 'fa' ? '۱. بچینگ وزنی' : '1. Weight Batch'}
        </text>
        <text x="58" y="61" textAnchor="middle" className="fill-slate-500 text-[7px]">±1% Cem · ±2% Agg</text>

        <line x1="100" y1="50" x2="118" y2="50" stroke="#64748b" strokeWidth="1.4" />
        <polygon points="118,47 123,50 118,53" fill="#64748b" />

        <rect x="124" y="32" width="96" height="36" rx="6" className="fill-white dark:fill-slate-900 stroke-sky-600" strokeWidth="1.3" />
        <text x="172" y="48" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[8px] font-bold">
          {lang === 'fa' ? '۲. حمل تراک‌میکسر' : '2. Ready-Mix Transit'}
        </text>
        <text x="172" y="61" textAnchor="middle" className="fill-slate-500 text-[7px]">≤ 90 min / 300 rev</text>

        <line x1="220" y1="50" x2="238" y2="50" stroke="#64748b" strokeWidth="1.4" />
        <polygon points="238,47 243,50 238,53" fill="#64748b" />

        <rect x="244" y="32" width="160" height="36" rx="6" className="fill-white dark:fill-slate-900 stroke-amber-600" strokeWidth="1.3" />
        <text x="324" y="48" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[8px] font-bold">
          {lang === 'fa' ? '۳. کنترل تحویل و تخلیه' : '3. Delivery Check & Pour'}
        </text>
        <text x="324" y="61" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[7px] font-semibold">
          {lang === 'fa' ? 'ممنوعیت افزودن آب آزاد در کارگاه' : 'No Unauthorized Site Water!'}
        </text>

        {/* Bottom Temperature & Evaporation Envelope */}
        <rect x="16" y="80" width="388" height="106" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
        <text x="210" y="96" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[8.5px] font-bold">
          {lang === 'fa' ? 'نوار دمای بتن تازه و آستانه‌های حفاظتی (°C)' : 'Fresh Concrete Temperature Spectrum & Protection Zones (°C)'}
        </text>

        {/* Cold Zone */}
        <rect x="30" y="108" width="96" height="36" rx="4" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.2" />
        <text x="78" y="123" textAnchor="middle" fill="#1d4ed8" className="text-[8px] font-bold">
          {lang === 'fa' ? 'هوای سرد (ACI 306)' : 'Cold (ACI 306)'}
        </text>
        <text x="78" y="136" textAnchor="middle" fill="#1e40af" className="text-[7.2px]">
          {lang === 'fa' ? 'حداقل ۱۰–۱۳°C · حفاظ ≥3.5MPa' : 'Min 10–13°C · Protect ≥3.5MPa'}
        </text>

        {/* Ideal Zone */}
        <rect x="132" y="108" width="146" height="36" rx="4" fill="#d1fae5" stroke="#059669" strokeWidth="1.2" />
        <text x="205" y="123" textAnchor="middle" fill="#065f46" className="text-[8px] font-bold">
          {lang === 'fa' ? 'بازه بهینه اجرا (۱۰ تا ۳۰°C)' : 'Optimal Placement (10–30°C)'}
        </text>
        <text x="205" y="136" textAnchor="middle" fill="#047857" className="text-[7.2px]">
          {lang === 'fa' ? 'تبخیر E < 0.50 kg/m²/h' : 'Evap E < 0.50 kg/m²/h'}
        </text>

        {/* Hot Zone */}
        <rect x="284" y="108" width="106" height="36" rx="4" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.2" />
        <text x="337" y="123" textAnchor="middle" fill="#b91c1c" className="text-[8px] font-bold">
          {lang === 'fa' ? 'هوای گرم (> 32°C)' : 'Hot (> 32°C)'}
        </text>
        <text x="337" y="136" textAnchor="middle" fill="#991b1b" className="text-[7.2px]">
          {lang === 'fa' ? 'E ≥ 1.0 → ترک پلاستیک!' : 'E ≥ 1.0 → Plastic Cracks!'}
        </text>

        <text x="210" y="168" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[7.8px] font-mono">
          E = 5 · [(Tc + 18)^2.5 − r·(Ta + 18)^2.5] · (V + 4) × 10⁻⁶  (kg/m²/h)
        </text>

        <text x="210" y="204" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.4px] font-semibold">
          {lang === 'fa'
            ? 'در هوای گرم یخ پولکی و سایه‌بان سنگ‌دانه، و در هوای سرد پتوی عایق و گرمایش آب مانع افت مقاومت می‌شوند'
            : 'Use shaved ice & shaded aggregates in hot weather; insulated blankets & heated water in cold weather'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_vibration_curing') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Concrete Layered Vibration and Curing Strength Curves">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="20" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">
          {lang === 'fa'
            ? 'الگوی ویبره‌زنی لایه‌ای (ACI 309) و مقایسه رشد مقاومت در رژیم‌های عمل‌آوری (ACI 308)'
            : 'Layered Internal Vibration (ACI 309) & Curing Regime Strength Curves (ACI 308)'}
        </text>

        {/* Left panel: Layered Vibration */}
        <rect x="16" y="32" width="174" height="154" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
        <text x="103" y="47" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[8.4px] font-bold">
          {lang === 'fa' ? '۱. ویبره قائم لایه‌ای (نفوذ ۱۰–۱۵ cm)' : '1. Vertical Layered Vibration'}
        </text>
        {/* Formwork & two lifts */}
        <rect x="34" y="62" width="138" height="46" fill="#e2e8f0" stroke="#475569" strokeWidth="1.3" />
        <rect x="34" y="108" width="138" height="46" fill="#cbd5e1" stroke="#475569" strokeWidth="1.3" />
        <line x1="34" y1="108" x2="172" y2="108" stroke="#0f766e" strokeWidth="1.5" strokeDasharray="4 2" />
        {/* Vibrator poker penetrating 10-15 cm into lower lift */}
        <rect x="70" y="54" width="8" height="68" rx="3" fill="#0f766e" />
        <ellipse cx="74" cy="108" rx="22" ry="16" fill="none" stroke="#14b8a6" strokeWidth="1.2" strokeDasharray="3 2" />
        <rect x="124" y="54" width="8" height="68" rx="3" fill="#0284c7" />
        <ellipse cx="128" cy="108" rx="22" ry="16" fill="none" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="3 2" />
        <text x="103" y="170" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[7.6px]">
          {lang === 'fa' ? 'فاصله نقاط ≤ 1.5 R · خروج آهسته ۵–۱۵ ثانیه' : 'Spacing ≤ 1.5 R · Withdraw slowly (5–15 s)'}
        </text>

        {/* Right panel: Curing Curves */}
        <rect x="200" y="32" width="204" height="154" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
        <text x="302" y="47" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[8.4px] font-bold">
          {lang === 'fa' ? '۲. اثر عمل‌آوری بر درصد مقاومت ۲۸روزه' : '2. Curing Duration vs. Relative Strength'}
        </text>
        <line x1="226" y1="162" x2="392" y2="162" stroke="#64748b" strokeWidth="1.2" />
        <line x1="226" y1="58" x2="226" y2="162" stroke="#64748b" strokeWidth="1.2" />
        {/* Continuous moist */}
        <path d="M 226 162 Q 254 96 312 76 T 388 64" fill="none" stroke="#059669" strokeWidth="2.4" />
        <text x="386" y="60" textAnchor="end" fill="#059669" className="text-[7px] font-bold">
          {lang === 'fa' ? 'مرطوب مداوم (۱۰۰٪+)' : 'Moist Continuous'}
        </text>
        {/* 7-day moist */}
        <path d="M 226 162 Q 252 100 282 90 L 388 86" fill="none" stroke="#0284c7" strokeWidth="1.9" />
        <text x="386" y="83" textAnchor="end" fill="#0284c7" className="text-[7px] font-bold">
          {lang === 'fa' ? '۷ روز مرطوب (~۹۰٪)' : '7-Day Moist'}
        </text>
        {/* 3-day moist */}
        <path d="M 226 162 Q 248 112 268 108 L 388 104" fill="none" stroke="#007AFF" strokeWidth="1.8" strokeDasharray="4 2" />
        <text x="386" y="101" textAnchor="end" fill="#007AFF" className="text-[7px] font-bold">
          {lang === 'fa' ? '۳ روز مرطوب (~۸۰٪)' : '3-Day Moist'}
        </text>
        {/* Air dry */}
        <path d="M 226 162 Q 246 130 272 128 L 388 126" fill="none" stroke="#dc2626" strokeWidth="2" />
        <text x="386" y="123" textAnchor="end" fill="#dc2626" className="text-[7px] font-bold">
          {lang === 'fa' ? 'هوای خشک (~۵۵٪!)' : 'Uncured Air (~55%!)'}
        </text>
        <text x="308" y="176" textAnchor="middle" className="fill-slate-500 text-[7.3px]">
          {lang === 'fa' ? 'سن بتن: ۱ ← ۳ ← ۷ ← ۲۸ ← ۹۰ روز' : 'Concrete Age: 1 → 3 → 7 → 28 → 90 days'}
        </text>

        <text x="210" y="204" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.4px] font-semibold">
          {lang === 'fa'
            ? 'بلوغ بتن: M = Σ(T − T₀)·Δt — در عمل‌آوری بخار دمای مغز باید ≤ ۶۵–۷۰°C بماند تا ریسک DEF فعال نشود'
            : 'Maturity M = Σ(T − T₀)·Δt — Cap steam-curing peak temperature ≤ 65–70°C to avoid DEF'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_qc_control_chart') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="ACI 214 Statistical QC and ACI 318 Acceptance Chart">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="20" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">
          {lang === 'fa'
            ? 'نمودار کنترل کیفیت آماری (ACI 214) و دو شرط پذیرش مقاومت ۲۸روزه (ACI 318)'
            : 'Statistical Concrete QC Chart (ACI 214) & Dual Acceptance Criteria (ACI 318)'}
        </text>

        {/* Chart Area */}
        <rect x="20" y="32" width="380" height="148" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
        <line x1="48" y1="158" x2="384" y2="158" stroke="#64748b" strokeWidth="1.2" />
        <line x1="48" y1="44" x2="48" y2="158" stroke="#64748b" strokeWidth="1.2" />

        {/* Horizontal Reference Lines */}
        {/* Target f'cr */}
        <line x1="48" y1="68" x2="384" y2="68" stroke="#059669" strokeWidth="1.3" strokeDasharray="5 3" />
        <text x="54" y="64" fill="#059669" className="text-[7.5px] font-bold">f'cr (Target Mean)</text>

        {/* Specified f'c */}
        <line x1="48" y1="102" x2="384" y2="102" stroke="#0284c7" strokeWidth="1.6" />
        <text x="54" y="98" fill="#0284c7" className="text-[7.5px] font-bold">f'c (Avg-3 Floor)</text>

        {/* Individual lower limit f'c - 3.5 */}
        <line x1="48" y1="132" x2="384" y2="132" stroke="#dc2626" strokeWidth="1.4" strokeDasharray="3 3" />
        <text x="54" y="143" fill="#dc2626" className="text-[7.4px] font-bold">f'c − 3.5 MPa (or 0.90 f'c)</text>

        {/* Sample Individual Points */}
        <polyline
          fill="none"
          stroke="#94a3b8"
          strokeWidth="1.2"
          points="72,82 104,70 136,88 168,62 200,96 232,124 264,74 296,66 328,78 360,64"
        />
        {[
          [72, 82],
          [104, 70],
          [136, 88],
          [168, 62],
          [200, 96],
          [232, 124],
          [264, 74],
          [296, 66],
          [328, 78],
          [360, 64],
        ].map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r="3.2"
            fill={cy > 118 ? '#007AFF' : '#0f766e'}
          />
        ))}

        {/* Moving Average 3-Test Curve */}
        <polyline
          fill="none"
          stroke="#0f766e"
          strokeWidth="2.4"
          points="136,80 168,73 200,82 232,94 264,98 296,88 328,73 360,69"
        />
        <text x="380" y="56" textAnchor="end" fill="#0f766e" className="text-[7.6px] font-bold">
          {lang === 'fa' ? '— میانگین متحرک ۳تایی' : '— 3-Test Moving Avg'}
        </text>
        <text x="216" y="172" textAnchor="middle" className="fill-slate-500 text-[7.5px]">
          {lang === 'fa' ? 'شماره آزمون متوالی ۲۸روزه (میانگین ۲ استوانه ۱۵۰×۳۰۰ از هر بچ)' : 'Consecutive 28-Day Test Number (Avg of Companion Cylinders)'}
        </text>

        <text x="210" y="202" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.4px] font-semibold">
          {lang === 'fa'
            ? 'شرط پذیرش ACI 318: (۱) میانگین هر ۳ آزمون متوالی ≥ f\'c  و  (۲) هیچ تک‌آزمونی زیر f\'c − 3.5 MPa (یا 0.90 f\'c) نباشد'
            : 'ACI 318 Acceptance: (1) Every 3-test average ≥ f\'c  AND  (2) No single test below f\'c − 3.5 MPa (or 0.90 f\'c)'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_durability_tuutti') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Tuutti Corrosion Service Life & Chloride/Carbonation Ingress">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="20" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10.5px] font-bold">
          {lang === 'fa'
            ? 'مدل دومرحله‌ای عمر مفید توتی (Tuutti) و نفوذ کلرید / کربناسیون به میلگرد'
            : 'Tuutti Two-Stage Service-Life Model & Chloride / Carbonation Ingress'}
        </text>
        {/* Left panel: Tuutti two-stage curve */}
        <rect x="16" y="30" width="194" height="152" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
        <line x1="36" y1="162" x2="198" y2="162" stroke="#64748b" strokeWidth="1.2" />
        <line x1="36" y1="44" x2="36" y2="162" stroke="#64748b" strokeWidth="1.2" />
        <rect x="36" y="44" width="100" height="118" fill="#dcfce7" opacity="0.35" />
        <rect x="136" y="44" width="62" height="118" fill="#fee2e2" opacity="0.45" />
        <line x1="136" y1="44" x2="136" y2="162" stroke="#dc2626" strokeWidth="1.3" strokeDasharray="4 3" />
        {/* Initiation flat then propagation ramp */}
        <polyline fill="none" stroke="#0f766e" strokeWidth="2.4" points="36,156 136,156" />
        <path d="M 136 156 Q 165 135 194 58" fill="none" stroke="#dc2626" strokeWidth="2.6" />
        <line x1="36" y1="84" x2="198" y2="84" stroke="#0066D6" strokeWidth="1.1" strokeDasharray="3 3" />
        <text x="86" y="60" textAnchor="middle" fill="#047857" className="text-[8px] font-bold">
          {lang === 'fa' ? 'مرحله ۱: آغاز (t_i)' : 'Stage 1: Initiation (t_i)'}
        </text>
        <text x="167" y="60" textAnchor="middle" fill="#b91c1c" className="text-[8px] font-bold">
          {lang === 'fa' ? 'گسترش (t_p)' : 'Prop. (t_p)'}
        </text>
        <text x="42" y="80" fill="#0066D6" className="text-[7px] font-bold">
          {lang === 'fa' ? 'آستانه ترک و پوسته‌شدن' : 'Spalling Limit State'}
        </text>
        <text x="136" y="175" textAnchor="middle" fill="#dc2626" className="text-[7.2px] font-bold">
          {lang === 'fa' ? 'رفع رویینگی' : 'Depassivation'}
        </text>

        {/* Right panel: Cover cross-section with Cl- & CO2 front */}
        <rect x="220" y="30" width="184" height="152" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
        <rect x="234" y="54" width="156" height="104" rx="4" fill="#e2e8f0" stroke="#475569" strokeWidth="1.3" />
        {/* Carbonated / Chloride front */}
        <rect x="234" y="54" width="156" height="38" rx="2" fill="#007AFF" opacity="0.28" />
        <line x1="234" y1="92" x2="390" y2="92" stroke="#007AFF" strokeWidth="1.6" strokeDasharray="4 2" />
        <text x="312" y="70" textAnchor="middle" fill="#0066D6" className="text-[7.6px] font-bold">
          {lang === 'fa' ? 'جبهه نفوذ کلرید Cl⁻ و کربناسیون CO₂' : 'Cl⁻ Diffusion & CO₂ Carbonation Front'}
        </text>
        {/* Rebars & rust expansion */}
        <circle cx="275" cy="116" r="11" fill="#ef4444" opacity="0.28" />
        <circle cx="275" cy="116" r="7.5" fill="#475569" stroke="#b91c1c" strokeWidth="1.5" />
        <circle cx="348" cy="116" r="7.5" fill="#475569" stroke="#0f766e" strokeWidth="1.5" />
        <path d="M 275 106 L 263 54 M 275 106 L 290 54" stroke="#dc2626" strokeWidth="1.3" strokeDasharray="2 2" />
        {/* Cover dimension arrow */}
        <line x1="372" y1="54" x2="372" y2="108" stroke="#0284c7" strokeWidth="1.5" />
        <text x="366" y="85" textAnchor="end" fill="#0284c7" className="text-[7.5px] font-bold">c</text>
        <text x="312" y="146" textAnchor="middle" className="fill-slate-700 text-[7.3px] font-semibold">
          {lang === 'fa' ? 'انبساط زنگ ۲–۶ برابر ← ترک و پوسته‌شدن' : 'Rust expands 2–6× → Cover Spalling'}
        </text>

        <text x="210" y="204" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.4px] font-semibold">
          {lang === 'fa'
            ? 'قانون دوم فیک: زمان آغاز خوردگی با مجذور پوشش (c²) افزایش و با نفوذپذیری (D_app) کاهش می‌یابد'
            : 'Fick’s 2nd Law: Initiation time scales with cover squared (c²) and inversely with diffusivity (D_app)'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_crack_pathology_atlas') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Concrete Crack Pathology Atlas">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="19" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10.5px] font-bold">
          {lang === 'fa'
            ? 'اطلس تشخیص آسیب‌شناسی ترک‌های بتن (پیش از سخت‌شدن در برابر سخت‌شده و سازه‌ای)'
            : 'Forensic Concrete Crack Atlas (Pre-Hardening vs. Hardened & Structural)'}
        </text>

        {/* Box 1: Plastic Shrinkage (0.5-6h) */}
        <rect x="14" y="29" width="124" height="74" rx="7" className="fill-white dark:fill-slate-900 stroke-amber-400" strokeWidth="1.3" />
        <text x="76" y="42" textAnchor="middle" fill="#0066D6" className="text-[8px] font-bold">
          {lang === 'fa' ? 'جمع‌شدگی پلاستیک (۰.۵–۶h)' : 'Plastic Shrinkage (0.5–6h)'}
        </text>
        <path d="M 32 54 L 46 68 M 52 52 L 68 72 M 78 55 L 95 75 M 102 56 L 116 70" stroke="#007AFF" strokeWidth="1.8" strokeLinecap="round" />
        <text x="76" y="94" textAnchor="middle" className="fill-slate-500 text-[7px]">
          {lang === 'fa' ? 'موازی کم‌عمق در دال بادخور' : 'Shallow parallel diagonal in slabs'}
        </text>

        {/* Box 2: Plastic Settlement (1-4h) */}
        <rect x="148" y="29" width="124" height="74" rx="7" className="fill-white dark:fill-slate-900 stroke-orange-400" strokeWidth="1.3" />
        <text x="210" y="42" textAnchor="middle" fill="#0066D6" className="text-[8px] font-bold">
          {lang === 'fa' ? 'نشست پلاستیک (۱–۴h)' : 'Plastic Settlement (1–4h)'}
        </text>
        <circle cx="184" cy="72" r="5" fill="#475569" />
        <circle cx="236" cy="72" r="5" fill="#475569" />
        <line x1="184" y1="50" x2="184" y2="66" stroke="#0066D6" strokeWidth="2" />
        <line x1="236" y1="50" x2="236" y2="66" stroke="#0066D6" strokeWidth="2" />
        <text x="210" y="94" textAnchor="middle" className="fill-slate-500 text-[7px]">
          {lang === 'fa' ? 'دقیقاً روی امتداد میلگرد بالایی' : 'Directly along top rebar lines'}
        </text>

        {/* Box 3: Map / ASR / Freeze-Thaw */}
        <rect x="282" y="29" width="124" height="74" rx="7" className="fill-white dark:fill-slate-900 stroke-purple-400" strokeWidth="1.3" />
        <text x="344" y="42" textAnchor="middle" fill="#7e22ce" className="text-[8px] font-bold">
          {lang === 'fa' ? 'نقشه‌ای / ASR (ماه‌ها–سال‌ها)' : 'Map Cracking / ASR (Yrs)'}
        </text>
        <path d="M 304 54 L 324 64 L 316 80 M 324 64 L 348 58 L 364 72 L 382 62 M 348 58 L 344 82" fill="none" stroke="#9333ea" strokeWidth="1.6" />
        <text x="344" y="94" textAnchor="middle" className="fill-slate-500 text-[7px]">
          {lang === 'fa' ? 'شبکه چندضلعی + ژل سفید ASR' : 'Polygonal mesh + white ASR gel'}
        </text>

        {/* Box 4: Thermal / Drying Restraint */}
        <rect x="14" y="112" width="124" height="74" rx="7" className="fill-white dark:fill-slate-900 stroke-sky-400" strokeWidth="1.3" />
        <text x="76" y="125" textAnchor="middle" fill="#0369a1" className="text-[8px] font-bold">
          {lang === 'fa' ? 'حرارتی و خشک‌شدن مقید' : 'Restrained Thermal/Drying'}
        </text>
        <rect x="28" y="135" width="96" height="28" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
        <line x1="56" y1="135" x2="56" y2="163" stroke="#0284c7" strokeWidth="1.8" />
        <line x1="94" y1="135" x2="94" y2="163" stroke="#0284c7" strokeWidth="1.8" />
        <text x="76" y="177" textAnchor="middle" className="fill-slate-500 text-[7px]">
          {lang === 'fa' ? 'سرتاسری قائم در دیوار مقید به پی' : 'Full-height vertical in walls'}
        </text>

        {/* Box 5: Structural Flexure vs Shear */}
        <rect x="148" y="112" width="124" height="74" rx="7" className="fill-white dark:fill-slate-900 stroke-rose-500" strokeWidth="1.3" />
        <text x="210" y="125" textAnchor="middle" fill="#be123c" className="text-[8px] font-bold">
          {lang === 'fa' ? 'سازه‌ای: خمش و برش ۴۵°' : 'Structural: Flexure & 45° Shear'}
        </text>
        <rect x="160" y="136" width="100" height="26" fill="#e2e8f0" stroke="#475569" strokeWidth="1" />
        <line x1="168" y1="162" x2="182" y2="142" stroke="#dc2626" strokeWidth="1.8" />
        <line x1="252" y1="162" x2="238" y2="142" stroke="#dc2626" strokeWidth="1.8" />
        <line x1="202" y1="162" x2="202" y2="146" stroke="#2563eb" strokeWidth="1.6" />
        <line x1="218" y1="162" x2="218" y2="146" stroke="#2563eb" strokeWidth="1.6" />
        <text x="210" y="177" textAnchor="middle" className="fill-slate-500 text-[7px]">
          {lang === 'fa' ? 'برش مایل نزدیک تکیه‌گاه (خطر ترد!)' : '45° shear near support (brittle!)'}
        </text>

        {/* Box 6: Corrosion Delamination */}
        <rect x="282" y="112" width="124" height="74" rx="7" className="fill-white dark:fill-slate-900 stroke-red-500" strokeWidth="1.3" />
        <text x="344" y="125" textAnchor="middle" fill="#b91c1c" className="text-[8px] font-bold">
          {lang === 'fa' ? 'خوردگی میلگرد و پوسته‌شدن' : 'Rebar Corrosion Spalling'}
        </text>
        <line x1="300" y1="152" x2="388" y2="152" stroke="#991b1b" strokeWidth="2.4" />
        <path d="M 304 146 L 384 146" stroke="#b91c1c" strokeWidth="1.5" strokeDasharray="3 2" />
        <text x="344" y="177" textAnchor="middle" className="fill-slate-500 text-[7px]">
          {lang === 'fa' ? 'لکه زنگ‌زدگی موازی میلگردها' : 'Rust staining along bar lines'}
        </text>

        <text x="210" y="206" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.3px] font-semibold">
          {lang === 'fa'
            ? 'اصل طلایی آسیب‌شناسی (ACI 224.1R): هرگز پیش از تشخیص علت و فعال/غیرفعال‌بودن ترک، اقدام به تزریق یا ترمیم نکنید'
            : 'Forensic Golden Rule (ACI 224.1R): Never inject or patch a crack before diagnosing root cause & active vs. dormant status'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_scc_hpc_frc') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="SCC Tests, UHPC Dense Packing & FRC Toughness">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="19" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10.5px] font-bold">
          {lang === 'fa'
            ? 'بتن‌های ویژه: سه‌گانه SCC (جریان/J-Ring/L-Box)، تراکم UHPC و چقرمگی الیافی FRC'
            : 'Special Concretes: SCC Flow/J-Ring/L-Box, UHPC Packing & FRC Post-Crack Toughness'}
        </text>

        {/* Panel 1: SCC Slump Flow & J-Ring */}
        <rect x="14" y="30" width="128" height="154" rx="8" className="fill-white dark:fill-slate-900 stroke-emerald-400" strokeWidth="1.2" />
        <text x="78" y="45" textAnchor="middle" fill="#047857" className="text-[8.2px] font-bold">
          {lang === 'fa' ? '۱) بتن خودتراکم SCC' : '1) SCC Flow & J-Ring'}
        </text>
        <circle cx="78" cy="96" r="36" fill="#10b981" opacity="0.22" stroke="#059669" strokeWidth="1.6" />
        <circle cx="78" cy="96" r="22" fill="none" stroke="#334155" strokeWidth="1.5" strokeDasharray="3 4" />
        <line x1="42" y1="96" x2="114" y2="96" stroke="#047857" strokeWidth="1.2" />
        <text x="78" y="93" textAnchor="middle" fill="#065f46" className="text-[7.2px] font-bold">SF: 660–750 mm</text>
        <text x="78" y="148" textAnchor="middle" className="fill-slate-600 text-[7.1px]">
          {lang === 'fa' ? 'Δ J-Ring ≤ 25 mm | H₂/H₁ ≥ 0.80' : 'Δ J-Ring ≤ 25 mm | L-Box ≥ 0.80'}
        </text>
        <text x="78" y="162" textAnchor="middle" fill="#0066D6" className="text-[7px] font-semibold">
          {lang === 'fa' ? 'VSI ≤ 1 و فشار کامل قالب' : 'VSI ≤ 1 & Full Fluid Head'}
        </text>

        {/* Panel 2: HPC / UHPC Dense Packing */}
        <rect x="148" y="30" width="124" height="154" rx="8" className="fill-white dark:fill-slate-900 stroke-indigo-400" strokeWidth="1.2" />
        <text x="210" y="45" textAnchor="middle" fill="#4338ca" className="text-[8.2px] font-bold">
          {lang === 'fa' ? '۲) تراکم ذرات UHPC' : '2) UHPC Dense Packing'}
        </text>
        <rect x="166" y="58" width="88" height="72" rx="6" fill="#e0e7ff" stroke="#4f46e5" strokeWidth="1.2" />
        <circle cx="188" cy="82" r="11" fill="#6366f1" opacity="0.65" />
        <circle cx="215" cy="80" r="12" fill="#6366f1" opacity="0.65" />
        <circle cx="236" cy="96" r="10" fill="#6366f1" opacity="0.65" />
        <circle cx="194" cy="108" r="11" fill="#6366f1" opacity="0.65" />
        <circle cx="217" cy="109" r="9" fill="#6366f1" opacity="0.65" />
        {/* Silica fume nano/micro-fillers + steel micro-fibers */}
        <circle cx="202" cy="94" r="3" fill="#0f766e" />
        <circle cx="226" cy="86" r="3" fill="#0f766e" />
        <circle cx="177" cy="98" r="3" fill="#0f766e" />
        <line x1="176" y1="68" x2="196" y2="74" stroke="#1e293b" strokeWidth="1.6" />
        <line x1="224" y1="116" x2="244" y2="108" stroke="#1e293b" strokeWidth="1.6" />
        <text x="210" y="148" textAnchor="middle" className="fill-slate-600 text-[7.1px]">
          {lang === 'fa' ? 'w/cm ≈ 0.20 + دوده سیلیسی' : 'w/cm ≈ 0.20 + Silica Fume'}
        </text>
        <text x="210" y="162" textAnchor="middle" fill="#4338ca" className="text-[7px] font-semibold">
          {lang === 'fa' ? 'f\'c > 120 MPa + الیاف فولادی' : 'f\'c > 120 MPa + Steel Fibers'}
        </text>

        {/* Panel 3: FRC Load-Deflection Toughness */}
        <rect x="278" y="30" width="128" height="154" rx="8" className="fill-white dark:fill-slate-900 stroke-rose-400" strokeWidth="1.2" />
        <text x="342" y="45" textAnchor="middle" fill="#be123c" className="text-[8.2px] font-bold">
          {lang === 'fa' ? '۳) چقرمگی پس‌ازترک FRC' : '3) FRC Crack Bridging'}
        </text>
        <line x1="292" y1="138" x2="396" y2="138" stroke="#64748b" strokeWidth="1.1" />
        <line x1="292" y1="58" x2="292" y2="138" stroke="#64748b" strokeWidth="1.1" />
        {/* Plain concrete brittle drop */}
        <polyline fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="3 2" points="292,138 312,72 315,138" />
        {/* FRC residual load */}
        <path d="M 292 138 L 313 68 Q 332 90 356 96 T 392 114" fill="none" stroke="#e11d48" strokeWidth="2.3" />
        <text x="358" y="84" textAnchor="middle" fill="#be123c" className="text-[7.1px] font-bold">
          {lang === 'fa' ? 'جذب انرژی پس‌ازترک' : 'Post-Crack Toughness'}
        </text>
        <text x="342" y="152" textAnchor="middle" className="fill-slate-600 text-[7px]">
          {lang === 'fa' ? 'میکرو: ترک پلاستیک | ماکرو: چقرمگی' : 'Micro: plastic | Macro: C1609'}
        </text>

        <text x="210" y="205" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.2px] font-semibold">
          {lang === 'fa'
            ? 'SCC بدون ویبره متراکم می‌شود | HPC/UHPC با حذف تخلخل مویین | FRC با پل‌زدن الیاف روی ترک تردی را مهار می‌کند'
            : 'SCC consolidates without vibration | HPC/UHPC eliminates capillary pores | FRC bridges cracks for ductile energy absorption'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_special_mass_carbon') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Mass Concrete Thermal Gradient & Embodied CO2 Comparison">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="19" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10.5px] font-bold">
          {lang === 'fa'
            ? 'بتن حجیم (کنترل ΔT ≤ 20°C)، لوله ترمی زیرآب و کاهش ردپای کربن (OPC در برابر SCM / LC3)'
            : 'Mass Concrete Thermal Control (ΔT ≤ 20°C), Tremie Pour & Embodied CO₂ Reduction (LC3)'}
        </text>

        {/* Left: Mass concrete thermal dome */}
        <rect x="14" y="30" width="194" height="154" rx="8" className="fill-white dark:fill-slate-900 stroke-amber-400" strokeWidth="1.2" />
        <text x="111" y="45" textAnchor="middle" fill="#0066D6" className="text-[8.3px] font-bold">
          {lang === 'fa' ? 'پروفیل دمای بتن حجیم (ACI 207.1R)' : 'Mass Concrete Core vs Surface (ACI 207.1R)'}
        </text>
        <rect x="36" y="58" width="150" height="84" rx="4" fill="#F2F8FF" stroke="#0066D6" strokeWidth="1.2" />
        <ellipse cx="111" cy="100" rx="46" ry="26" fill="#ef4444" opacity="0.32" />
        <text x="111" y="97" textAnchor="middle" fill="#991b1b" className="text-[7.8px] font-bold">Core T_max ≤ 70°C</text>
        <text x="111" y="109" textAnchor="middle" fill="#991b1b" className="text-[7px]">(DEF Safety Cap)</text>
        <text x="111" y="68" textAnchor="middle" fill="#0369a1" className="text-[7.2px] font-bold">
          {lang === 'fa' ? 'سطح عایق‌بندی‌شده: ΔT ≤ 20°C' : 'Insulated Surface: ΔT ≤ 20°C'}
        </text>
        <text x="111" y="158" textAnchor="middle" className="fill-slate-600 text-[7.2px]">
          {lang === 'fa' ? 'پوزولان/سرباره + یخ پولکی + لوله خنک‌کننده' : 'Slag/Pozzolan + Ice Cooling + Thermal Blanket'}
        </text>

        {/* Right: Embodied CO2 bar comparison */}
        <rect x="216" y="30" width="190" height="154" rx="8" className="fill-white dark:fill-slate-900 stroke-emerald-400" strokeWidth="1.2" />
        <text x="311" y="45" textAnchor="middle" fill="#047857" className="text-[8.3px] font-bold">
          {lang === 'fa' ? 'کربن نهفته (kg CO₂e/m³ — عیار ۳۸۰)' : 'Embodied CO₂ (kg CO₂e/m³ @ 380 kg/m³)'}
        </text>
        {/* OPC Bar */}
        <text x="226" y="72" className="fill-slate-700 text-[7.5px] font-bold">100% OPC</text>
        <rect x="282" y="62" width="108" height="14" rx="3" fill="#ef4444" opacity="0.82" />
        <text x="386" y="72" textAnchor="end" fill="#fff" className="text-[7px] font-bold">~347</text>
        {/* 25% Fly Ash */}
        <text x="226" y="98" className="fill-slate-700 text-[7.5px] font-bold">25% FA</text>
        <rect x="282" y="88" width="85" height="14" rx="3" fill="#007AFF" opacity="0.85" />
        <text x="363" y="98" textAnchor="end" fill="#fff" className="text-[7px] font-bold">~275</text>
        {/* 40% Slag */}
        <text x="226" y="124" className="fill-slate-700 text-[7.5px] font-bold">40% Slag</text>
        <rect x="282" y="114" width="72" height="14" rx="3" fill="#10b981" opacity="0.85" />
        <text x="350" y="124" textAnchor="end" fill="#fff" className="text-[7px] font-bold">~233</text>
        {/* LC3 */}
        <text x="226" y="150" className="fill-slate-700 text-[7.5px] font-bold">LC3 (~45%)</text>
        <rect x="282" y="140" width="66" height="14" rx="3" fill="#0d9488" opacity="0.92" />
        <text x="344" y="150" textAnchor="end" fill="#fff" className="text-[7px] font-bold">~222</text>

        <text x="311" y="172" textAnchor="middle" fill="#047857" className="text-[7.2px] font-semibold">
          {lang === 'fa' ? 'کاهش ۳۰ تا ۴۰٪ CO₂ + بهبود دوام کلریدی' : '30–40% CO₂ Reduction + Better Cl⁻ Resistance'}
        </text>

        <text x="210" y="205" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.2px] font-semibold">
          {lang === 'fa'
            ? 'بتن سبک (λ < 1) · بتن سنگین باریت · شاتکریت · RCC · زیرآب (ترمی) · RCA · چاپ سه‌بعدی (3DCP)'
            : 'Lightweight (λ < 1) · Heavyweight Barite · Shotcrete · RCC · Tremie · RCA · 3D-Printed Concrete (3DCP)'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_rc_cracking_phi') {
    return (
      <svg viewBox="0 0 420 225" className="w-full h-auto" role="img" aria-label="RC 3-Stage Behavior and ACI 318 Strength Reduction Factor phi">
        <rect x="0" y="0" width="420" height="225" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="19" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">
          {lang === 'fa'
            ? 'سه مرحله رفتار بتن‌آرمه (Mcr → سرویس → نهایی) و نمودار ضریب کاهش مقاومت φ(εt)'
            : 'RC 3-Stage Flexural Response (I: Uncracked · II: Cracked · III: Ultimate) & ACI 318 φ(εt)'}
        </text>
        {/* Left Panel: Moment-Curvature 3 stages */}
        <rect x="14" y="30" width="190" height="155" rx="8" className="fill-white dark:fill-slate-900 stroke-emerald-400" strokeWidth="1.2" />
        <text x="109" y="45" textAnchor="middle" fill="#047857" className="text-[8.2px] font-bold">
          {lang === 'fa' ? 'نمودار لنگر–انحنا (M–κ)' : 'Moment–Curvature (M–κ)'}
        </text>
        <line x1="34" y1="166" x2="192" y2="166" stroke="#64748b" strokeWidth="1.2" />
        <line x1="34" y1="56" x2="34" y2="166" stroke="#64748b" strokeWidth="1.2" />
        <path d="M 34 166 L 56 128 L 116 78 C 145 72, 170 70, 188 73" fill="none" stroke="#0d9488" strokeWidth="2.4" />
        <circle cx="56" cy="128" r="3.2" fill="#007AFF" />
        <text x="66" y="135" fill="#0066D6" className="text-[7.3px] font-bold">M_cr (I→II)</text>
        <circle cx="116" cy="78" r="3.2" fill="#2563eb" />
        <text x="116" y="68" textAnchor="middle" fill="#1d4ed8" className="text-[7.3px] font-bold">M_y (Yield)</text>
        <circle cx="188" cy="73" r="3.2" fill="#dc2626" />
        <text x="172" y="90" textAnchor="middle" fill="#dc2626" className="text-[7.3px] font-bold">M_n (εcu=0.003)</text>
        <text x="112" y="180" textAnchor="middle" className="fill-slate-500 text-[7px]">Curvature κ = εcu / c</text>

        {/* Right Panel: ACI 318-19 phi(eps_t) curve */}
        <rect x="214" y="30" width="192" height="155" rx="8" className="fill-white dark:fill-slate-900 stroke-sky-400" strokeWidth="1.2" />
        <text x="310" y="45" textAnchor="middle" fill="#0369a1" className="text-[8.2px] font-bold">
          {lang === 'fa' ? 'منحنی φ برحسب εt (ACI 318-19)' : 'ACI 318-19 Strength Factor φ(εt)'}
        </text>
        <line x1="234" y1="166" x2="394" y2="166" stroke="#64748b" strokeWidth="1.2" />
        <line x1="234" y1="58" x2="234" y2="166" stroke="#64748b" strokeWidth="1.2" />
        {/* Tied curve: 0.65 -> 0.90 */}
        <path d="M 234 134 L 278 134 L 336 74 L 392 74" fill="none" stroke="#0284c7" strokeWidth="2.4" />
        {/* Spiral dashed curve: 0.75 -> 0.90 */}
        <path d="M 234 110 L 278 110 L 336 74" fill="none" stroke="#7c3aed" strokeWidth="1.6" strokeDasharray="4 2" />
        <line x1="278" y1="62" x2="278" y2="166" stroke="#cbd5e1" strokeDasharray="3 2" />
        <line x1="336" y1="62" x2="336" y2="166" stroke="#cbd5e1" strokeDasharray="3 2" />
        <text x="254" y="128" textAnchor="middle" fill="#0284c7" className="text-[7.2px] font-bold">0.65 (Tied)</text>
        <text x="254" y="104" textAnchor="middle" fill="#7c3aed" className="text-[6.8px] font-bold">0.75 (Spiral)</text>
        <text x="364" y="69" textAnchor="middle" fill="#047857" className="text-[7.4px] font-bold">φ = 0.90</text>
        <text x="278" y="177" textAnchor="middle" className="fill-slate-600 text-[7px]">εty</text>
        <text x="336" y="177" textAnchor="middle" className="fill-slate-600 text-[7px]">εty+0.003</text>
        <text x="368" y="102" textAnchor="middle" fill="#047857" className="text-[7px]">Tension-Ctrl</text>

        <text x="210" y="208" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-semibold">
          {lang === 'fa'
            ? 'طراحی شکل‌پذیر: Ru ≤ φRn  |  تیرها باید در ناحیه کشش‌کنترل (εt ≥ εty + 0.003) قرار گیرند'
            : 'LRFD Ductile Design: Ru ≤ φRn  |  Beams require tension-controlled strain (εt ≥ εty + 0.003)'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_serviceability_deflection') {
    return (
      <svg viewBox="0 0 420 225" className="w-full h-auto" role="img" aria-label="Serviceability Branson vs Bischoff Ie and Long-Term Creep Deflection">
        <rect x="0" y="0" width="420" height="225" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="19" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">
          {lang === 'fa'
            ? 'بهره‌برداری: افت سختی پس از Mcr (برانسون در برابر بیشاف ACI 318-19) و رشد خیز بلندمدت (λΔ)'
            : 'Serviceability: Post-Cracking Stiffness (Branson vs. Bischoff Ie) & Long-Term Creep Deflection (λΔ)'}
        </text>
        {/* Left: Load-Deflection Curve */}
        <rect x="14" y="30" width="192" height="156" rx="8" className="fill-white dark:fill-slate-900 stroke-teal-400" strokeWidth="1.2" />
        <text x="110" y="45" textAnchor="middle" fill="#0f766e" className="text-[8.1px] font-bold">
          {lang === 'fa' ? 'تغییر سختی مؤثر Ie (M > ⅔Mcr)' : 'Effective Stiffness Drop (Ig → Ie → Icr)'}
        </text>
        <line x1="34" y1="168" x2="194" y2="168" stroke="#64748b" strokeWidth="1.2" />
        <line x1="34" y1="56" x2="34" y2="168" stroke="#64748b" strokeWidth="1.2" />
        {/* Uncracked Ig slope */}
        <line x1="34" y1="168" x2="90" y2="62" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1.2" />
        {/* Cracked Icr slope */}
        <line x1="34" y1="168" x2="188" y2="86" stroke="#cbd5e1" strokeDasharray="3 3" strokeWidth="1.2" />
        {/* Branson curve (stiffer) */}
        <path d="M 34 168 L 58 122 C 88 106, 132 90, 174 74" fill="none" stroke="#0284c7" strokeWidth="1.8" strokeDasharray="4 2" />
        {/* Bischoff ACI 318-19 curve */}
        <path d="M 34 168 L 52 134 C 95 114, 145 96, 186 78" fill="none" stroke="#0d9488" strokeWidth="2.4" />
        <text x="92" y="64" className="fill-slate-500 text-[7px]">Ig</text>
        <text x="176" y="69" fill="#0284c7" className="text-[7px] font-bold">Branson</text>
        <text x="152" y="106" fill="#0f766e" className="text-[7.2px] font-bold">Bischoff (318-19)</text>
        <text x="112" y="181" textAnchor="middle" className="fill-slate-500 text-[7px]">Deflection Δ (mm)</text>

        {/* Right: Time-Dependent Multiplier lambda_Delta */}
        <rect x="214" y="30" width="192" height="156" rx="8" className="fill-white dark:fill-slate-900 stroke-amber-400" strokeWidth="1.2" />
        <text x="310" y="45" textAnchor="middle" fill="#0066D6" className="text-[8.1px] font-bold">
          {lang === 'fa' ? 'اثر آرماتور فشاری ρ\' بر خیز ۵ساله' : 'Compression Steel ρ\' Restraining Creep'}
        </text>
        <line x1="236" y1="168" x2="394" y2="168" stroke="#64748b" strokeWidth="1.2" />
        <line x1="236" y1="56" x2="236" y2="168" stroke="#64748b" strokeWidth="1.2" />
        {/* rho' = 0 curve */}
        <path d="M 236 144 C 266 106, 308 82, 390 72" fill="none" stroke="#dc2626" strokeWidth="2.2" />
        {/* rho' = 0.01 curve */}
        <path d="M 236 144 C 266 122, 312 106, 390 100" fill="none" stroke="#059669" strokeWidth="2.2" />
        <text x="348" y="68" textAnchor="middle" fill="#dc2626" className="text-[7.2px] font-bold">ρ&apos; = 0 (λΔ = 2.0)</text>
        <text x="342" y="114" textAnchor="middle" fill="#047857" className="text-[7.2px] font-bold">ρ&apos; = 1% (λΔ = 1.33)</text>
        <text x="314" y="181" textAnchor="middle" className="fill-slate-500 text-[7px]">Time (3 mo → 12 mo → 60+ mo)</text>

        <text x="210" y="208" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.3px] font-semibold">
          {lang === 'fa'
            ? 'کنترل خیز: ΔL ≤ L/360 · Δinc ≤ L/240 یا L/480  |  کنترل ترک: smax = 380(280/fs) − 2.5cc'
            : 'Deflection Limits: ΔL ≤ L/360 · Δinc ≤ L/240 (or L/480)  |  Crack Control: smax = 380(280/fs) − 2.5cc'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_seismic_smf_wall') {
    return (
      <svg viewBox="0 0 420 225" className="w-full h-auto" role="img" aria-label="Seismic Capacity Design SMF Joint and Special Structural Wall Boundary Element">
        <rect x="0" y="0" width="420" height="225" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="19" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">
          {lang === 'fa'
            ? 'طراحی لرزه‌ای بر اساس ظرفیت: قاب خمشی ویژه (SCWB و چشمه اتصال) و دیوار برشی ویژه (SBE و تیر پیوند)'
            : 'Seismic Capacity Design: SMF Beam-Column Joint (SCWB) & Special Structural Wall (SBE + Coupling Beam)'}
        </text>

        {/* Left Panel: SMF Beam-Column Joint */}
        <rect x="14" y="30" width="192" height="156" rx="8" className="fill-white dark:fill-slate-900 stroke-teal-400" strokeWidth="1.2" />
        <text x="110" y="45" textAnchor="middle" fill="#0f766e" className="text-[8.1px] font-bold">
          {lang === 'fa' ? 'قاب خمشی ویژه (ΣMnc ≥ 1.2 ΣMnb)' : 'SMF Joint (ΣMnc ≥ 1.2 ΣMnb)'}
        </text>
        {/* Column */}
        <rect x="92" y="54" width="36" height="118" fill="#cbd5e1" stroke="#475569" strokeWidth="1.3" />
        {/* Beams */}
        <rect x="26" y="96" width="66" height="32" fill="#e2e8f0" stroke="#475569" strokeWidth="1.3" />
        <rect x="128" y="96" width="66" height="32" fill="#e2e8f0" stroke="#475569" strokeWidth="1.3" />
        {/* Joint core & diagonal compression strut */}
        <rect x="92" y="96" width="36" height="32" fill="#F2F8FF" stroke="#007AFF" strokeWidth="1.3" />
        <line x1="94" y1="98" x2="126" y2="126" stroke="#dc2626" strokeWidth="2.4" strokeDasharray="3 2" />
        {/* Beam plastic hinge zones 2h */}
        <rect x="58" y="97" width="32" height="30" fill="#14b8a6" fillOpacity="0.28" stroke="#0d9488" strokeWidth="1.1" />
        <rect x="130" y="97" width="32" height="30" fill="#14b8a6" fillOpacity="0.28" stroke="#0d9488" strokeWidth="1.1" />
        {/* Confinement hoops in column l_o */}
        {[64, 72, 80, 88, 136, 144, 152, 160].map((y) => (
          <line key={y} x1="95" y1={y} x2="125" y2={y} stroke="#0284c7" strokeWidth="1.3" />
        ))}
        <text x="74" y="91" textAnchor="middle" fill="#0f766e" className="text-[7px] font-bold">2h (Hinge)</text>
        <text x="148" y="91" textAnchor="middle" fill="#0f766e" className="text-[7px] font-bold">2h (Hinge)</text>
        <text x="150" y="72" textAnchor="start" fill="#0369a1" className="text-[7px] font-bold">l_o Hoops</text>
        <text x="110" y="180" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[7.1px]">
          Vuj = T1 + T2 − Vcol ≤ φγ√f&apos;c·Aj
        </text>

        {/* Right Panel: Coupled Special Structural Wall + SBE */}
        <rect x="214" y="30" width="192" height="156" rx="8" className="fill-white dark:fill-slate-900 stroke-sky-400" strokeWidth="1.2" />
        <text x="310" y="45" textAnchor="middle" fill="#0369a1" className="text-[8.1px] font-bold">
          {lang === 'fa' ? 'دیوار برشی ویژه (SBE) و تیر پیوند قطری' : 'Special Wall SBE & Diagonal Coupling Beam'}
        </text>
        {/* Left & Right Wall Piers */}
        <rect x="230" y="56" width="56" height="114" fill="#e2e8f0" stroke="#475569" strokeWidth="1.3" />
        <rect x="334" y="56" width="56" height="114" fill="#e2e8f0" stroke="#475569" strokeWidth="1.3" />
        {/* SBE Boundary Zones at base */}
        <rect x="230" y="114" width="15" height="56" fill="#007AFF" fillOpacity="0.38" stroke="#007AFF" strokeWidth="1.3" />
        <rect x="271" y="114" width="15" height="56" fill="#007AFF" fillOpacity="0.38" stroke="#007AFF" strokeWidth="1.3" />
        <rect x="334" y="114" width="15" height="56" fill="#007AFF" fillOpacity="0.38" stroke="#007AFF" strokeWidth="1.3" />
        <rect x="375" y="114" width="15" height="56" fill="#007AFF" fillOpacity="0.38" stroke="#007AFF" strokeWidth="1.3" />
        {/* Coupling Beams with X-bars */}
        <rect x="286" y="72" width="48" height="24" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.2" />
        <line x1="288" y1="74" x2="332" y2="94" stroke="#dc2626" strokeWidth="2" />
        <line x1="288" y1="94" x2="332" y2="74" stroke="#dc2626" strokeWidth="2" />
        <rect x="286" y="120" width="48" height="24" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.2" />
        <line x1="288" y1="122" x2="332" y2="142" stroke="#dc2626" strokeWidth="2" />
        <line x1="288" y1="142" x2="332" y2="122" stroke="#dc2626" strokeWidth="2" />
        <text x="310" y="67" textAnchor="middle" fill="#dc2626" className="text-[7px] font-bold">X-Bars (Avd)</text>
        <text x="258" y="108" textAnchor="middle" fill="#0066D6" className="text-[7px] font-bold">SBE (l_be)</text>
        <text x="310" y="180" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[7.1px]">
          c ≥ lw/[600(1.5δu/hw)] → SBE
        </text>

        <text x="210" y="208" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.3px] font-semibold">
          {lang === 'fa'
            ? 'سلسله‌مراتب شکست شکل‌پذیر: مفصل پلاستیک در تیرها و تیرهای پیوند ← حفاظت از ستون‌ها، چشمه اتصال و برش دیوار'
            : 'Ductile Yield Hierarchy: Fuse in beams & coupling beams → Protect columns, joints, and brittle wall shear'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_corbel_precast_stm') {
    return (
      <svg viewBox="0 0 420 225" className="w-full h-auto" role="img" aria-label="Corbel Strut-and-Tie Model and Precast Optimal Lifting">
        <rect x="0" y="0" width="420" height="225" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="19" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">
          {lang === 'fa'
            ? 'ناحیه D کنسول کوتاه (مدل دستک–مهار STM و برش اصطکاکی) + بلندکردن بهینه قطعات پیش‌ساخته (0.207L)'
            : 'D-Region Corbel (Strut-and-Tie STM & Shear-Friction) + Precast Optimal Stripping Lift (0.207L)'}
        </text>

        {/* Left Panel: Corbel STM */}
        <rect x="14" y="30" width="192" height="156" rx="8" className="fill-white dark:fill-slate-900 stroke-amber-400" strokeWidth="1.2" />
        <text x="110" y="45" textAnchor="middle" fill="#0066D6" className="text-[8.1px] font-bold">
          {lang === 'fa' ? 'کنسول کوتاه (av/d ≤ 1.0)' : 'Corbel STM (av/d ≤ 1.0)'}
        </text>
        {/* Column & Corbel outline */}
        <rect x="34" y="54" width="48" height="118" fill="#cbd5e1" stroke="#475569" strokeWidth="1.3" />
        <polygon points="82,76 174,76 174,116 82,152" fill="#e2e8f0" stroke="#475569" strokeWidth="1.3" />
        {/* Bearing plate & loads */}
        <rect x="132" y="70" width="28" height="6" fill="#334155" />
        <line x1="146" y1="52" x2="146" y2="69" stroke="#dc2626" strokeWidth="2.2" />
        <polygon points="143,66 146,71 149,66" fill="#dc2626" />
        <text x="152" y="61" fill="#dc2626" className="text-[7.5px] font-bold">Vu</text>
        <line x1="160" y1="73" x2="186" y2="73" stroke="#007AFF" strokeWidth="1.8" />
        <polygon points="183,70 189,73 183,76" fill="#007AFF" />
        <text x="172" y="69" fill="#0066D6" className="text-[7px] font-bold">Nuc</text>
        {/* Tie Asc (blue solid) & Strut (red dashed) & Ah stirrups */}
        <line x1="56" y1="86" x2="150" y2="86" stroke="#2563eb" strokeWidth="2.6" />
        <line x1="146" y1="86" x2="74" y2="142" stroke="#dc2626" strokeWidth="2.8" strokeDasharray="4 2" />
        <line x1="78" y1="102" x2="132" y2="102" stroke="#0d9488" strokeWidth="1.3" />
        <line x1="78" y1="114" x2="122" y2="114" stroke="#0d9488" strokeWidth="1.3" />
        <text x="114" y="83" textAnchor="middle" fill="#1d4ed8" className="text-[7.2px] font-bold">Tie Asc</text>
        <text x="128" y="132" fill="#dc2626" className="text-[7.2px] font-bold">Strut (θ≥25°)</text>
        <text x="110" y="180" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[7.1px]">
          Ah ≥ 0.5(Asc − An) in top ⅔d
        </text>

        {/* Right Panel: Precast Lifting 0.207L */}
        <rect x="214" y="30" width="192" height="156" rx="8" className="fill-white dark:fill-slate-900 stroke-emerald-400" strokeWidth="1.2" />
        <text x="310" y="45" textAnchor="middle" fill="#047857" className="text-[8.1px] font-bold">
          {lang === 'fa' ? 'بلندکردن پیش‌ساخته (0.207L vs انتها)' : 'Precast Stripping (0.207L vs End)'}
        </text>
        {/* Precast Beam */}
        <rect x="230" y="92" width="160" height="22" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="1.3" />
        {/* Pick Hooks at 0.207L */}
        <line x1="263" y1="62" x2="263" y2="92" stroke="#059669" strokeWidth="2" />
        <line x1="357" y1="62" x2="357" y2="92" stroke="#059669" strokeWidth="2" />
        <circle cx="263" cy="92" r="3" fill="#059669" />
        <circle cx="357" cy="92" r="3" fill="#059669" />
        <text x="246" y="84" textAnchor="middle" fill="#047857" className="text-[7px] font-bold">0.207L</text>
        <text x="374" y="84" textAnchor="middle" fill="#047857" className="text-[7px] font-bold">0.207L</text>
        {/* Bending moment comparison */}
        <path d="M 230 142 Q 310 174 390 142" fill="none" stroke="#dc2626" strokeWidth="1.6" strokeDasharray="3 2" />
        <path d="M 230 142 Q 248 134 263 130 Q 310 152 357 130 Q 372 134 390 142" fill="none" stroke="#059669" strokeWidth="2.3" />
        <text x="310" y="168" textAnchor="middle" fill="#dc2626" className="text-[7px] font-bold">End Pick: 0.125 wL²</text>
        <text x="310" y="128" textAnchor="middle" fill="#047857" className="text-[7.2px] font-bold">0.207L: 0.0214 wL² (−83%!)</text>
        <text x="310" y="180" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[7.1px]">
          f_t = M_lift / S_b ≤ 0.62√f&apos;ci
        </text>

        <text x="210" y="208" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.3px] font-semibold">
          {lang === 'fa'
            ? 'در نواحی D فرض برنولی برقرار نیست | در قطعات پیش‌ساخته، جابه‌جایی و اتصالات تر/خشک اغلب حاکم بر طراحی‌اند'
            : 'Bernoulli plane sections fail in D-regions | Stripping stresses & wet/dry joints govern precast design'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_nonlinear_pushover') {
    return (
      <svg viewBox="0 0 420 225" className="w-full h-auto" role="img" aria-label="Nonlinear Pushover Capacity Curve IO LS CP and Fiber Section">
        <rect x="0" y="0" width="420" height="225" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="19" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">
          {lang === 'fa'
            ? 'منحنی ظرفیت پوش‌آور (IO / LS / CP و تغییرمکان هدف δt) + مدل مقطع الیافی (Fiber FEM)'
            : 'Nonlinear Pushover Capacity Curve (IO / LS / CP & Target δt) + Fiber Section Discretization'}
        </text>

        {/* Left Panel: Pushover Backbone Curve */}
        <rect x="14" y="30" width="218" height="156" rx="8" className="fill-white dark:fill-slate-900 stroke-teal-400" strokeWidth="1.2" />
        <line x1="36" y1="168" x2="220" y2="168" stroke="#64748b" strokeWidth="1.2" />
        <line x1="36" y1="46" x2="36" y2="168" stroke="#64748b" strokeWidth="1.2" />
        {/* Backbone O -> Yield -> IO -> LS -> CP -> Drop */}
        <polyline
          fill="none"
          stroke="#0d9488"
          strokeWidth="2.6"
          points="36,168 74,78 106,72 152,65 186,61 194,132 214,132"
        />
        {/* Target displacement vertical line */}
        <line x1="138" y1="50" x2="138" y2="168" stroke="#2563eb" strokeWidth="1.5" strokeDasharray="4 2" />
        <circle cx="74" cy="78" r="3" fill="#0f766e" />
        <circle cx="106" cy="72" r="3.4" fill="#10b981" />
        <circle cx="152" cy="65" r="3.4" fill="#007AFF" />
        <circle cx="186" cy="61" r="3.4" fill="#dc2626" />
        <circle cx="138" cy="67" r="4" fill="#2563eb" />
        <text x="64" y="72" fill="#0f766e" className="text-[7px] font-bold">B (Vy)</text>
        <text x="106" y="62" textAnchor="middle" fill="#047857" className="text-[7.2px] font-bold">IO</text>
        <text x="152" y="55" textAnchor="middle" fill="#0066D6" className="text-[7.2px] font-bold">LS</text>
        <text x="186" y="52" textAnchor="middle" fill="#dc2626" className="text-[7.2px] font-bold">CP</text>
        <text x="138" y="162" textAnchor="middle" fill="#1d4ed8" className="text-[7.2px] font-bold">δt</text>
        <text x="128" y="180" textAnchor="middle" className="fill-slate-500 text-[7px]">
          {lang === 'fa' ? 'تغییرمکان بام Δroof (mm)' : 'Roof Displacement Δroof (mm)'}
        </text>
        <text x="27" y="108" textAnchor="middle" transform="rotate(-90 27 108)" className="fill-slate-500 text-[7px]">
          Vb (kN)
        </text>

        {/* Right Panel: Confined Fiber Section + Software Audit */}
        <rect x="240" y="30" width="166" height="156" rx="8" className="fill-white dark:fill-slate-900 stroke-sky-400" strokeWidth="1.2" />
        <text x="323" y="45" textAnchor="middle" fill="#0369a1" className="text-[8px] font-bold">
          {lang === 'fa' ? 'مقطع الیافی (Mander + فولاد)' : 'Fiber Section (Confined + Steel)'}
        </text>
        {/* Outer unconfined cover mesh */}
        <rect x="276" y="56" width="94" height="86" rx="3" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.3" />
        {/* Inner confined core fiber grid */}
        <rect x="290" y="70" width="66" height="58" rx="2" fill="#ccfbf1" stroke="#0d9488" strokeWidth="1.6" />
        <line x1="312" y1="70" x2="312" y2="128" stroke="#14b8a6" strokeWidth="0.7" />
        <line x1="334" y1="70" x2="334" y2="128" stroke="#14b8a6" strokeWidth="0.7" />
        <line x1="290" y1="89" x2="356" y2="89" stroke="#14b8a6" strokeWidth="0.7" />
        <line x1="290" y1="109" x2="356" y2="109" stroke="#14b8a6" strokeWidth="0.7" />
        {/* Rebar fibers */}
        {[[294, 74], [323, 74], [352, 74], [294, 124], [323, 124], [352, 124]].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="3.4" fill="#1e293b" />
        ))}
        <text x="323" y="156" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[7px] font-semibold">
          {lang === 'fa' ? 'کاور نامحصور | هسته Mander | الیاف فولاد' : 'Cover Concrete | Mander Core | Steel Fibers'}
        </text>
        <text x="323" y="172" textAnchor="middle" fill="#0369a1" className="text-[7px] font-bold">
          ETABS · OpenSees · ABAQUS CDP
        </text>

        <text x="210" y="208" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.2px] font-semibold">
          {lang === 'fa'
            ? 'ASCE 41 / نشریه ۳۶۰: کنترل δt = C₀·C₁·C₂·Sa·(Te²/4π²)·g در برابر ظرفیت چرخش مفاصل پلاستیک و راستی‌آزمایی دستی'
            : 'ASCE 41 / Pub. 360: Verify target δt against plastic hinge IO/LS/CP capacities & independent hand equilibrium'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_frp_retrofit_capstone') {
    return (
      <svg viewBox="0 0 420 225" className="w-full h-auto" role="img" aria-label="CFRP Confinement vs RC Jacketing Retrofit and Track A to B Capstone">
        <rect x="0" y="0" width="420" height="225" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="19" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">
          {lang === 'fa'
            ? 'مقاوم‌سازی لرزه‌ای ستون (دورپیچی CFRP در برابر ژاکت بتن‌آرمه) و زنجیره پروژه جامع (A → B)'
            : 'RC Column Seismic Retrofit (ACI 440.2R CFRP Wrap vs. RC Jacketing) & Track A → B Capstone'}
        </text>

        {/* Left Panel: CFRP Confined Column */}
        <rect x="14" y="30" width="128" height="154" rx="8" className="fill-white dark:fill-slate-900 stroke-sky-400" strokeWidth="1.2" />
        <text x="78" y="45" textAnchor="middle" fill="#0369a1" className="text-[8px] font-bold">
          {lang === 'fa' ? '۱. دورپیچی CFRP' : '1. CFRP Wrap (440.2R)'}
        </text>
        <rect x="44" y="60" width="68" height="68" rx="12" fill="#e2e8f0" stroke="#0284c7" strokeWidth="4.2" />
        <path d="M 54 68 Q 78 82 102 68 M 54 120 Q 78 106 102 120 M 52 70 Q 66 94 52 118 M 104 70 Q 90 94 104 118" fill="none" stroke="#0284c7" strokeWidth="1.1" strokeDasharray="3 2" />
        <text x="78" y="97" textAnchor="middle" fill="#0369a1" className="text-[7.2px] font-bold">f&apos;cc &gt; f&apos;c</text>
        <text x="78" y="144" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[7px]">
          rc ≥ 20 mm · f_l = 2Ef·n·tf·εfe/D
        </text>
        <text x="78" y="160" textAnchor="middle" fill="#047857" className="text-[7px] font-semibold">
          {lang === 'fa' ? 'سریع · کم‌حجم · +شکل‌پذیری' : 'Fast · Minimal Footprint'}
        </text>

        {/* Middle Panel: RC Jacketing */}
        <rect x="148" y="30" width="124" height="154" rx="8" className="fill-white dark:fill-slate-900 stroke-emerald-400" strokeWidth="1.2" />
        <text x="210" y="45" textAnchor="middle" fill="#047857" className="text-[8px] font-bold">
          {lang === 'fa' ? '۲. ژاکت بتن‌آرمه (SCC)' : '2. RC Concrete Jacket'}
        </text>
        <rect x="166" y="56" width="88" height="76" rx="4" fill="#d1fae5" stroke="#059669" strokeWidth="1.6" />
        <rect x="184" y="72" width="52" height="44" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" strokeDasharray="3 2" />
        {[[174, 64], [210, 64], [246, 64], [174, 124], [210, 124], [246, 124]].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="3" fill="#065f46" />
        ))}
        <text x="210" y="97" textAnchor="middle" className="fill-slate-700 text-[6.8px] font-bold">Old Core</text>
        <text x="210" y="144" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[7px]">
          {lang === 'fa' ? 'ضخامت ≥ ۸۰–۱۰۰mm + کاشت میلگرد' : 'tj ≥ 80–100mm + Dowels'}
        </text>
        <text x="210" y="160" textAnchor="middle" fill="#047857" className="text-[7px] font-semibold">
          {lang === 'fa' ? '+مقاومت محوری و سختی خمشی' : '+Axial, Shear & Flexural EI'}
        </text>

        {/* Right Panel: Integrated Capstone Chain */}
        <rect x="278" y="30" width="128" height="154" rx="8" className="fill-white dark:fill-slate-900 stroke-amber-400" strokeWidth="1.2" />
        <text x="342" y="45" textAnchor="middle" fill="#0066D6" className="text-[8px] font-bold">
          {lang === 'fa' ? '۳. پروژه جامع (A → B)' : '3. Capstone Flow (A → B)'}
        </text>
        <rect x="292" y="56" width="100" height="24" rx="4" fill="#F2F8FF" stroke="#007AFF" strokeWidth="1" />
        <text x="342" y="71" textAnchor="middle" fill="#0066D6" className="text-[7px] font-bold">
          {lang === 'fa' ? 'Track A: دوام، w/cm، f\'c' : 'Track A: Mix, w/cm, f\'c'}
        </text>
        <line x1="342" y1="80" x2="342" y2="94" stroke="#64748b" strokeWidth="1.4" />
        <rect x="292" y="94" width="100" height="26" rx="4" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1" />
        <text x="342" y="110" textAnchor="middle" fill="#075985" className="text-[7px] font-bold">
          {lang === 'fa' ? 'دال + تیر + ستون SCWB' : 'Slab + Beam + Col SCWB'}
        </text>
        <line x1="342" y1="120" x2="342" y2="134" stroke="#64748b" strokeWidth="1.4" />
        <rect x="292" y="134" width="100" height="26" rx="4" fill="#dcfce7" stroke="#059669" strokeWidth="1" />
        <text x="342" y="150" textAnchor="middle" fill="#065f46" className="text-[7px] font-bold">
          {lang === 'fa' ? 'پی (پانچ + کاور ۷۵mm)' : 'Footing (Punch + 75mm)'}
        </text>

        <text x="210" y="208" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.2px] font-semibold">
          {lang === 'fa'
            ? 'پروژه ۹: پیوند مغزه‌گیری و آسیب‌شناسی خوردگی با مقاوم‌سازی FRP/ژاکت  |  پروژه ۱۰: طراحی یکپارچه از طرح اختلاط تا پی'
            : 'Project 9: Core & Corrosion Pathology → FRP/Jacket Retrofit  |  Project 10: Unified Mix-to-Footing Capstone'}
        </text>
      </svg>
    );
  }

  // conc_prestress_tendon
  return (
    <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Prestressed Concrete Tendon Drape">
      <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
      <rect x="45" y="58" width="330" height="92" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
      <line x1="45" y1="104" x2="375" y2="104" stroke="#94a3b8" strokeDasharray="4 3" />
      {/* Parabolic tendon */}
      <path d="M 45 104 Q 210 154 375 104" fill="none" stroke="#0f766e" strokeWidth="3.5" />
      <line x1="210" y1="104" x2="210" y2="129" stroke="#dc2626" strokeWidth="2" />
      <text x="220" y="122" className="fill-rose-700 text-[10px] font-bold"><SvgSymText text="e_p" /></text>
      <text x="32" y="108" textAnchor="end" className="fill-teal-700 text-[10px] font-bold"><SvgSymText text="P_i" /></text>
      <text x="388" y="108" textAnchor="start" className="fill-teal-700 text-[10px] font-bold"><SvgSymText text="P_i" /></text>
      <text x="210" y="45" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">
        σ = −P/A ± P·e·y/I ± M·y/I
      </text>
      <text x="210" y="196" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
        {lang === 'fa' ? 'پروفیل سهموی کابل پیش‌تنیدگی و پیش‌فشردگی تار کششی تیر' : 'Parabolic Prestressing Tendon Drape Balancing Gravity Tension'}
      </text>
    </svg>
  );
};
