import React from 'react';
import type { LessonDiagramType } from '../../data/university_lessons_types';
import { SvgSymText } from '../lesson/TextbookMath';

interface SurveyingDiagramProps {
  type: LessonDiagramType;
  params?: Record<string, number | string>;
  lang?: 'fa' | 'en';
}

export const SurveyingDiagram: React.FC<SurveyingDiagramProps> = ({
  type,
  params = {},
  lang = 'fa',
}) => {
  const num = (k: string, fb: number) => {
    const v = Number(params[k]);
    return Number.isFinite(v) ? v : fb;
  };

  if (type === 'surv_leveling_loop') {
    const bmA = num('BM_A_m', 1245.62);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Differential Leveling Sight Line">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Rolling ground */}
        <path d="M 30 160 Q 150 148 240 135 T 390 112" fill="none" stroke="#64748b" strokeWidth="2.5" />
        {/* Level tripod in center */}
        <line x1="205" y1="86" x2="190" y2="142" stroke="#334155" strokeWidth="2" />
        <line x1="205" y1="86" x2="220" y2="142" stroke="#334155" strokeWidth="2" />
        <rect x="193" y="76" width="24" height="10" fill="#007AFF" rx="2" />
        {/* Staff A & Staff B */}
        <rect x="65" y="70" width="8" height="86" fill="#0d9488" />
        <rect x="335" y="55" width="8" height="68" fill="#0284c7" />
        {/* Line of collimation HI */}
        <line x1="73" y1="81" x2="335" y2="81" stroke="#dc2626" strokeWidth="2" strokeDasharray="5 3" />
        <text x="135" y="74" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">BS (Backsight)</text>
        <text x="275" y="74" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold">FS (Foresight)</text>
        <text x="68" y="176" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[9px] font-bold">BM A={bmA}</text>
        <text x="339" y="142" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[9px] font-bold">Station B</text>
        <text x="210" y="203" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'ترازیابی تفاضلی: قرائت عقب (BS)، خط افق دوربین (HI) و قرائت جلو (FS)' : 'Differential Leveling Sight: Backsight (BS), Instrument Height (HI) & Foresight (FS)'}
        </text>
      </svg>
    );
  }

  if (type === 'surv_traverse_compass') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Closed Traverse Loop & Linear Misclosure">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* North arrow */}
        <line x1="65" y1="95" x2="65" y2="38" stroke="#0d9488" strokeWidth="2" />
        <polygon points="65,32 60,42 70,42" fill="#0d9488" />
        <text x="65" y="26" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-bold">N</text>
        {/* Closed polygon */}
        <path d="M 125 145 L 210 52 L 340 82 L 295 162 L 138 152" fill="#0ea5e9" fillOpacity="0.08" stroke="#0284c7" strokeWidth="2.5" />
        {/* Misclosure vector e_L */}
        <line x1="125" y1="145" x2="138" y2="152" stroke="#dc2626" strokeWidth="3" />
        {[
          [125, 145, 'A (Start)'],
          [210, 52, 'B'],
          [340, 82, 'C'],
          [295, 162, 'D'],
        ].map(([cx, cy, lbl]) => (
          <React.Fragment key={String(lbl)}>
            <circle cx={Number(cx)} cy={Number(cy)} r="4.5" fill="#0f172a" className="dark:fill-white" />
            <text x={Number(cx) + 8} y={Number(cy) - 6} className="fill-slate-700 dark:fill-slate-300 text-[9px] font-bold">{lbl}</text>
          </React.Fragment>
        ))}
        <text x="148" y="168" textAnchor="start" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold"><SvgSymText text="Misclosure e_L" /></text>
        <text x="210" y="203" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          <SvgSymText text={lang === 'fa' ? 'پیمایش بسته چندضلعی، آزیموت اضلاع و بردار خطای بست خطی برای سرشکنی باودیچ' : 'Closed Traverse Polygon, Azimuth Legs & Linear Misclosure Vector e_L'} />
        </text>
      </svg>
    );
  }

  if (type === 'surv_curve_layout') {
    const R = num('R_m', 320);
    const Delta = num('Delta_deg', 38);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Circular Route Curve Setting-Out">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <line x1="55" y1="150" x2="210" y2="42" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 3" />
        <line x1="210" y1="42" x2="365" y2="150" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 3" />
        {/* Circular arc */}
        <path d="M 95 122 Q 210 56 325 122" fill="none" stroke="#0d9488" strokeWidth="3.2" />
        {/* Long chord */}
        <line x1="95" y1="122" x2="325" y2="122" stroke="#0284c7" strokeWidth="1.8" strokeDasharray="4 3" />
        <circle cx="95" cy="122" r="4.5" fill="#0d9488" />
        <circle cx="325" cy="122" r="4.5" fill="#0d9488" />
        <circle cx="210" cy="42" r="4.5" fill="#dc2626" />
        <text x="210" y="32" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">PI (Δ = {Delta}°)</text>
        <text x="85" y="138" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">PC</text>
        <text x="335" y="138" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">PT</text>
        <text x="210" y="114" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold">R = {R} m · Long Chord C</text>
        <text x="210" y="203" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'اجزای پیاده‌سازی قوس دایره‌ای مسیر: مماس T، نقاط PC/PT و زوایای انحراف' : 'Route Circular Curve Stakeout: PC, PI, PT, Tangent T & Deflection Chords'}
        </text>
      </svg>
    );
  }

  if (type === 'surv_earthwork_prism') {
    const A1 = num('A1_m2', 48);
    const A2 = num('A2_m2', 92);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Earthwork Prismoidal Section Volume">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* End sections A1 and A2 */}
        <polygon points="75,155 95,95 155,95 175,155" fill="#007AFF" fillOpacity="0.28" stroke="#007AFF" strokeWidth="2.2" />
        <polygon points="245,155 268,62 342,62 365,155" fill="#007AFF" fillOpacity="0.42" stroke="#007AFF" strokeWidth="2.2" />
        <line x1="95" y1="95" x2="268" y2="62" stroke="#475569" strokeWidth="1.6" strokeDasharray="4 3" />
        <line x1="155" y1="95" x2="342" y2="62" stroke="#475569" strokeWidth="1.6" strokeDasharray="4 3" />
        <line x1="175" y1="155" x2="245" y2="155" stroke="#475569" strokeWidth="2" />
        <text x="125" y="130" textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 text-[10px] font-bold">A₁={A1}m²</text>
        <text x="305" y="115" textAnchor="middle" className="fill-amber-900 dark:fill-amber-300 text-[10px] font-bold">A₂={A2}m²</text>
        <text x="210" y="174" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[9px] font-bold"><SvgSymText text="Mid-Section A_m at L/2" /></text>
        <text x="210" y="203" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          <SvgSymText text={lang === 'fa' ? 'محاسبه دقیق حجم عملیات خاکی بین دو مقطع عرضی با فرمول منشوری' : 'Prismoidal Earthwork Volume Interpolation Between Cross-Sections A₁, A_m, A₂'} />
        </text>
      </svg>
    );
  }

  // surv_photogram_gnss
  const H = num('H_agl_m', 180);
  return (
    <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="UAV Photogrammetry Scale & GNSS Baseline">
      <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
      {/* Camera sensor + rays */}
      <rect x="175" y="34" width="70" height="12" fill="#0f172a" rx="2" />
      <circle cx="210" cy="58" r="5" fill="#007AFF" />
      <line x1="210" y1="58" x2="95" y2="162" stroke="#0284c7" strokeWidth="1.6" strokeDasharray="4 3" />
      <line x1="210" y1="58" x2="325" y2="162" stroke="#0284c7" strokeWidth="1.6" strokeDasharray="4 3" />
      {/* Ground & Tall building */}
      <line x1="65" y1="162" x2="355" y2="162" stroke="#334155" strokeWidth="2.8" />
      <rect x="278" y="118" width="24" height="44" fill="#0d9488" fillOpacity="0.65" />
      <line x1="210" y1="58" x2="290" y2="118" stroke="#dc2626" strokeWidth="1.6" />
      <text x="210" y="26" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[9px] font-bold">UAV Camera Focal Plane (f)</text>
      <text x="198" y="112" textAnchor="end" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold">H = {H} m</text>
      <text x="310" y="135" textAnchor="start" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">Δr Relief</text>
      <text x="210" y="203" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
        {lang === 'fa' ? 'هندسه عکس‌برداری هوایی پهپاد، مقیاس (H/f)، جابه‌جایی ارتفاعی و شبکه GNSS' : 'Aerial Photogrammetry Perspective Geometry, Scale H/f & Relief Displacement Δr'}
      </text>
    </svg>
  );
};
