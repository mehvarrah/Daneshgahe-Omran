import React from 'react';
import type { LessonDiagramType } from '../data/university_lessons_types';
import { SvgSymText } from './TextbookMath';

interface WaterEnvDiagramProps {
  type: LessonDiagramType;
  params?: Record<string, number | string>;
  lang?: 'fa' | 'en';
}

export const WaterEnvDiagram: React.FC<WaterEnvDiagramProps> = ({
  type,
  params = {},
  lang = 'fa',
}) => {
  const num = (k: string, fb: number) => {
    const v = Number(params[k]);
    return Number.isFinite(v) ? v : fb;
  };

  if (type === 'water_pipe_egl') {
    const Dmm = num('D_mm', 300);
    const QLs = num('Q_Ls', 110);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Pipe Flow EGL and HGL Profile">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Reservoir tank */}
        <rect x="25" y="42" width="52" height="118" fill="#bae6fd" fillOpacity="0.65" stroke="#0284c7" strokeWidth="2" />
        <line x1="25" y1="54" x2="77" y2="54" stroke="#0284c7" strokeWidth="2" />
        {/* Pipe conduit */}
        <rect x="77" y="128" width="305" height="22" fill="#e0f2fe" stroke="#334155" strokeWidth="2" />
        {/* EGL & HGL slope lines */}
        <line x1="77" y1="54" x2="380" y2="96" stroke="#dc2626" strokeWidth="2.4" />
        <line x1="77" y1="68" x2="380" y2="110" stroke="#0d9488" strokeWidth="2.2" strokeDasharray="5 3" />
        {/* Velocity head V^2/2g gap */}
        <line x1="230" y1="75" x2="230" y2="89" stroke="#007AFF" strokeWidth="2" />
        <text x="236" y="84" textAnchor="start" className="fill-amber-700 dark:fill-amber-400 text-[9px] font-bold">V²/2g</text>
        <text x="150" y="56" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">EGL (Total Energy)</text>
        <text x="315" y="118" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">HGL (P/γ + z)</text>
        <text x="230" y="143" textAnchor="middle" className="fill-slate-800 text-[10px] font-bold">D = {Dmm} mm · Q = {QLs} L/s</text>
        <text x="210" y="202" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'خط انرژی کل (EGL)، خط پیزومتریک (HGL) و افت اصطکاکی لوله تحت فشار' : 'Energy Grade Line (EGL), Hydraulic Grade Line (HGL) & Pipe Friction Loss'}
        </text>
      </svg>
    );
  }

  if (type === 'water_open_channel') {
    const b = num('b_m', 3.5);
    const y = num('y_m', 1.4);
    const z = num('z_side', 1.5);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Trapezoidal Open Channel Cross Section">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Channel earth bank */}
        <path d="M 45 55 L 115 55 L 155 155 L 265 155 L 305 55 L 375 55" fill="none" stroke="#475569" strokeWidth="3.2" />
        {/* Water fill */}
        <polygon points="128,88 292,88 265,155 155,155" fill="#38bdf8" fillOpacity="0.35" stroke="#0284c7" strokeWidth="2" />
        <text x="210" y="80" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-bold">Top Width T</text>
        <line x1="210" y1="88" x2="210" y2="155" stroke="#0d9488" strokeWidth="2" strokeDasharray="3 3" />
        <text x="216" y="124" textAnchor="start" className="fill-teal-800 dark:fill-teal-300 text-[10px] font-bold">y = {y} m</text>
        <text x="210" y="172" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-bold">b = {b} m (Side Slope 1 : {z})</text>
        <text x="210" y="202" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'مقطع کانال باز ذوزنقه‌ای، محیط خیس‌شده P و شعاع هیدرولیکی R = A/P' : 'Trapezoidal Open Channel Geometry, Wetted Perimeter P & Hydraulic Radius'}
        </text>
      </svg>
    );
  }

  if (type === 'water_hydraulic_jump') {
    const y1 = num('y1_jump_m', 0.42);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Hydraulic Jump Stilling Basin">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Spillway toe & apron */}
        <path d="M 30 38 Q 65 42 85 155 L 385 155" fill="none" stroke="#334155" strokeWidth="3.5" />
        {/* Supercritical sheet -> Jump -> Subcritical tailwater */}
        <path d="M 85 136 L 165 136 Q 195 134 218 82 L 385 82 L 385 155 L 85 155 Z" fill="#0ea5e9" fillOpacity="0.32" stroke="#0284c7" strokeWidth="2.2" />
        {/* Energy line */}
        <path d="M 75 50 L 165 55 Q 200 68 235 76 L 385 78" fill="none" stroke="#dc2626" strokeWidth="2" strokeDasharray="5 3" />
        <text x="125" y="128" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[9px] font-bold">y₁ = {y1}m (Fr₁ &gt; 1)</text>
        <text x="305" y="75" textAnchor="middle" className="fill-sky-800 dark:fill-sky-300 text-[9px] font-bold">y₂ Sequent Depth (Fr₂ &lt; 1)</text>
        <text x="220" y="50" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">Energy Loss ΔE</text>
        <text x="210" y="202" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'جهش هیدرولیکی پای سرریز، تبدیل رژیم فوق‌بحرانی به زیربحرانی و استهلاک انرژی ΔE' : 'Hydraulic Jump Transition from Supercritical (y₁) to Subcritical (y₂)'}
        </text>
      </svg>
    );
  }

  if (type === 'water_treatment_basin') {
    const L = num('L_tank_m', 32);
    const H = num('H_tank_m', 3.6);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Rectangular Sedimentation Basin Flow Path">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <rect x="45" y="55" width="330" height="105" fill="#e0f2fe" fillOpacity="0.45" stroke="#334155" strokeWidth="2.5" />
        {/* Baffle & weir */}
        <line x1="75" y1="55" x2="75" y2="122" stroke="#0d9488" strokeWidth="2.5" />
        <line x1="345" y1="88" x2="345" y2="160" stroke="#0d9488" strokeWidth="2.5" />
        {/* Settling particle vector */}
        <line x1="85" y1="70" x2="295" y2="155" stroke="#dc2626" strokeWidth="2" strokeDasharray="5 3" />
        <line x1="85" y1="70" x2="180" y2="70" stroke="#0284c7" strokeWidth="2" />
        <text x="140" y="64" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold"><SvgSymText text="v_h" /></text>
        <text x="210" y="108" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold"><SvgSymText text="Settling v_s > SOR" /></text>
        <text x="210" y="176" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[9px] font-bold">L = {L} m · H = {H} m (Sludge Zone Below)</text>
        <text x="210" y="203" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'حوضچه ته‌نشینی مستطیلی، مسیر سقوط ذره و نرخ بارگذاری سطحی SOR' : 'Rectangular Clarifier Trajectory: Settling Velocity vs. Surface Overflow Rate'}
        </text>
      </svg>
    );
  }

  if (type === 'water_cycle_balance') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Catchment Hydrologic Water Balance">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <path d="M 30 148 Q 140 108 265 136 T 390 154 L 390 185 L 30 185 Z" fill="#0ea5e9" fillOpacity="0.16" stroke="#334155" strokeWidth="2.2" />
        <line x1="120" y1="36" x2="120" y2="108" stroke="#0284c7" strokeWidth="2.4" strokeDasharray="4 3" />
        <line x1="255" y1="112" x2="255" y2="42" stroke="#0d9488" strokeWidth="2.4" />
        <line x1="170" y1="130" x2="340" y2="148" stroke="#007AFF" strokeWidth="2.4" />
        <text x="120" y="28" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold">Precipitation (P)</text>
        <text x="255" y="34" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">ET (E + T)</text>
        <text x="275" y="164" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[9px] font-bold">Runoff Q + Storage ΔS + Groundwater G</text>
        <text x="210" y="204" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'بیلان جرم و حجم آب در حوضه: P - E - T - G - Q = ΔS' : 'Catchment Water Mass Balance: P - E - T - G - Q = ΔS'}
        </text>
      </svg>
    );
  }

  if (type === 'water_gvf_profile') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Gradually Varied Flow M1/M2 Water Surface Profile">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <line x1="40" y1="150" x2="380" y2="168" stroke="#334155" strokeWidth="3" />
        <line x1="40" y1="92" x2="380" y2="110" stroke="#0d9488" strokeWidth="1.6" strokeDasharray="5 3" />
        <line x1="40" y1="118" x2="380" y2="136" stroke="#dc2626" strokeWidth="1.6" strokeDasharray="4 4" />
        <path d="M 40 94 Q 210 92 360 66" fill="none" stroke="#0284c7" strokeWidth="2.8" />
        <rect x="360" y="54" width="12" height="114" fill="#64748b" />
        <text x="115" y="84" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold">M1 Backwater Curve</text>
        <text x="115" y="109" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">Normal Depth y_n</text>
        <text x="115" y="135" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">Critical Depth y_c</text>
        <text x="210" y="202" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'پروفیل جریان متغیر تدریجی (GVF) بالادست سرریز و انتقال رسوب' : 'Gradually Varied Flow (GVF) Backwater Profile Upstream of Control Weir'}
        </text>
      </svg>
    );
  }

  if (type === 'water_groundwater_well') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Pumping Well Cone of Depression">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <line x1="35" y1="54" x2="385" y2="54" stroke="#475569" strokeWidth="2.5" />
        <line x1="35" y1="74" x2="385" y2="74" stroke="#0d9488" strokeWidth="1.5" strokeDasharray="4 3" />
        <path d="M 35 76 Q 175 82 203 142" fill="none" stroke="#0284c7" strokeWidth="2.6" />
        <path d="M 385 76 Q 245 82 217 142" fill="none" stroke="#0284c7" strokeWidth="2.6" />
        <rect x="203" y="42" width="14" height="128" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
        <line x1="35" y1="170" x2="385" y2="170" stroke="#334155" strokeWidth="2.5" />
        <text x="110" y="68" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">Static Water Table</text>
        <text x="305" y="108" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold">Cone of Depression s(r)</text>
        <text x="210" y="202" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'مخروط افت سطح پیزومتریک چاه پمپاژ (معادله تیئم / تیس) و مدیریت آبخوان' : 'Aquifer Pumping Drawdown Cone (Thiem / Theis) & Groundwater Management'}
        </text>
      </svg>
    );
  }

  if (type === 'water_scs_hydrograph') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Catchment Flood Hydrograph">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <line x1="55" y1="165" x2="385" y2="165" stroke="#64748b" strokeWidth="1.6" />
        <line x1="55" y1="165" x2="55" y2="30" stroke="#64748b" strokeWidth="1.6" />
        <path d="M 55 162 Q 115 154 155 52 Q 205 64 265 135 Q 315 158 375 162" fill="#0ea5e9" fillOpacity="0.24" stroke="#0284c7" strokeWidth="2.8" />
        <line x1="155" y1="52" x2="155" y2="165" stroke="#dc2626" strokeWidth="1.5" strokeDasharray="3 3" />
        <text x="162" y="54" textAnchor="start" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">Peak Discharge Q_p</text>
        <text x="210" y="202" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'هیدروگراف رواناب حوضه و مدل‌سازی یکپارچه بارش–رواناب' : 'Catchment Flood Hydrograph & Integrated Hydrologic Modeling'}
        </text>
      </svg>
    );
  }

  if (type === 'water_sewer_profile') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Gravity Sewer Flow & Filling Ratio">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <circle cx="135" cy="108" r="52" fill="#f8fafc" stroke="#334155" strokeWidth="3" />
        <path d="M 88 128 A 52 52 0 0 0 182 128 Z" fill="#0284c7" fillOpacity="0.45" />
        <line x1="220" y1="74" x2="380" y2="96" stroke="#334155" strokeWidth="2.5" />
        <line x1="220" y1="134" x2="380" y2="156" stroke="#334155" strokeWidth="2.5" />
        <line x1="220" y1="100" x2="380" y2="122" stroke="#0284c7" strokeWidth="2.4" />
        <text x="135" y="176" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[9px] font-bold">d / D ≤ 0.70–0.85</text>
        <text x="300" y="64" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">Self-Cleansing V ≥ 0.6 m/s</text>
        <text x="210" y="202" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'پروفیل هیدرولیکی کلکتور ثقل فاضلاب و نسبت پرشدگی مجاز (ضابطه ۱۱۸)' : 'Gravity Sewer Profile, Self-Cleansing Velocity & Filling Ratio (Code 118)'}
        </text>
      </svg>
    );
  }

  // water_do_sag
  const DOsat = num('DO_sat_mgL', 9.1);
  return (
    <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Streeter-Phelps Dissolved Oxygen Sag Curve">
      <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
      <line x1="55" y1="168" x2="385" y2="168" stroke="#64748b" strokeWidth="1.6" />
      <line x1="55" y1="168" x2="55" y2="28" stroke="#64748b" strokeWidth="1.6" />
      {/* DO saturation line */}
      <line x1="55" y1="45" x2="385" y2="45" stroke="#0d9488" strokeWidth="1.5" strokeDasharray="5 3" />
      {/* Sag curve */}
      <path d="M 55 72 Q 130 156 175 142 Q 250 112 380 58" fill="none" stroke="#0284c7" strokeWidth="3" />
      <circle cx="152" cy="143" r="5" fill="#dc2626" />
      <line x1="152" y1="45" x2="152" y2="143" stroke="#dc2626" strokeWidth="1.4" strokeDasharray="3 3" />
      <text x="290" y="38" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold"><SvgSymText text={`DO_sat = ${DOsat} mg/L`} /></text>
      <text x="158" y="102" textAnchor="start" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold"><SvgSymText text="D_c (Critical Deficit at t_c)" /></text>
      <text x="215" y="202" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
        {lang === 'fa' ? 'منحنی افت اکسیژن محلول استریتر–فلپس در پایین‌دست تخلیه فاضلاب' : 'Streeter-Phelps River Dissolved Oxygen (DO) Sag Profile'}
      </text>
    </svg>
  );
};
