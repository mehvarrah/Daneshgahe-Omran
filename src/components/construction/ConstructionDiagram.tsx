import React from 'react';
import type { LessonDiagramType } from '../../data/university_lessons_types';

interface ConstructionDiagramProps {
  type: LessonDiagramType;
  params?: Record<string, number | string>;
  lang?: 'fa' | 'en';
}

export const ConstructionDiagram: React.FC<ConstructionDiagramProps> = ({
  type,
  params = {},
  lang = 'fa',
}) => {
  const num = (k: string, fb: number) => {
    const v = Number(params[k]);
    return Number.isFinite(v) ? v : fb;
  };

  if (type === 'const_cpm_network') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="CPM Critical Path Network Diagram">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Critical path top/bottom arrows */}
        <line x1="78" y1="95" x2="145" y2="55" stroke="#dc2626" strokeWidth="2.5" />
        <line x1="205" y1="55" x2="275" y2="95" stroke="#dc2626" strokeWidth="2.5" />
        <line x1="78" y1="108" x2="145" y2="148" stroke="#64748b" strokeWidth="2" />
        <line x1="205" y1="148" x2="275" y2="108" stroke="#64748b" strokeWidth="2" />
        {/* Nodes */}
        {[
          { x: 35, y: 82, lbl: 'Start (A)', crit: true },
          { x: 145, y: 38, lbl: 'B (Crit TF=0)', crit: true },
          { x: 145, y: 132, lbl: 'C (TF > 0)', crit: false },
          { x: 275, y: 82, lbl: 'Finish (D)', crit: true },
        ].map((n) => (
          <React.Fragment key={n.lbl}>
            <rect
              x={n.x}
              y={n.y}
              width="78"
              height="36"
              rx="6"
              fill={n.crit ? '#fee2e2' : '#e0f2fe'}
              stroke={n.crit ? '#dc2626' : '#0284c7'}
              strokeWidth="2"
            />
            <text x={n.x + 39} y={n.y + 22} textAnchor="middle" className="fill-slate-900 text-[9px] font-bold">
              {n.lbl}
            </text>
          </React.Fragment>
        ))}
        <text x="210" y="203" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'شبکه فعالیت‌های CPM/PERT: مسیر بحرانی با شناوری کل صفر (TF=0)' : 'CPM/PERT Precedence Network: Zero-Float Critical Path vs. Non-Critical Float'}
        </text>
      </svg>
    );
  }

  if (type === 'const_evm_scurve') {
    const bac = num('BAC_k', 1200);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Earned Value S-Curve Performance">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <line x1="55" y1="168" x2="380" y2="168" stroke="#64748b" strokeWidth="1.6" />
        <line x1="55" y1="168" x2="55" y2="28" stroke="#64748b" strokeWidth="1.6" />
        {/* Planned Value S-curve */}
        <path d="M 55 168 Q 145 145 215 95 T 360 36" fill="none" stroke="#0d9488" strokeWidth="2.5" />
        {/* Actual Cost AC up to Data Date */}
        <path d="M 55 168 Q 145 135 215 82" fill="none" stroke="#dc2626" strokeWidth="2.5" />
        {/* Earned Value EV up to Data Date */}
        <path d="M 55 168 Q 145 152 215 112" fill="none" stroke="#0284c7" strokeWidth="2.8" />
        <line x1="215" y1="30" x2="215" y2="168" stroke="#94a3b8" strokeWidth="1.3" strokeDasharray="4 3" />
        <text x="220" y="78" textAnchor="start" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">AC (Actual Cost)</text>
        <text x="220" y="96" textAnchor="start" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">PV (Planned)</text>
        <text x="220" y="116" textAnchor="start" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold">EV (Earned)</text>
        <text x="360" y="28" textAnchor="end" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">BAC={bac}</text>
        <text x="215" y="203" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'نمودار S مدیریت ارزش کسب‌شده (EVM): مقایسه PV، EV و AC در تاریخ گزارش' : 'Earned Value S-Curve: PV, EV, AC, Cost Variance (CV) & EAC Forecasting'}
        </text>
      </svg>
    );
  }

  if (type === 'const_takeoff_frame') {
    const nCols = num('n_cols', 16);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Concrete & Formwork Quantity Take-Off Grid">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Structural bay grid */}
        {[85, 205, 325].map((x) => (
          <rect key={x} x={x} y="62" width="16" height="96" fill="#0d9488" rx="1" />
        ))}
        <rect x="85" y="48" width="256" height="16" fill="#0284c7" />
        <line x1="75" y1="158" x2="350" y2="158" stroke="#334155" strokeWidth="3" />
        {/* Formwork casing outline */}
        <rect x="82" y="45" width="262" height="22" fill="none" stroke="#007AFF" strokeWidth="1.8" strokeDasharray="4 2" />
        <text x="210" y="36" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[9px] font-bold">Formwork Contact Area + Rebar kg/m³</text>
        <text x="210" y="176" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">Columns ({nCols}x) & Beams Net Volume</text>
        <text x="210" y="203" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'متره و برآورد حجم بتن سازه، سطح قالب‌بندی و تناژ میلگرد مصرفی' : 'Structural Concrete Take-Off: Member Volume, Formwork Area & Rebar Tonnage'}
        </text>
      </svg>
    );
  }

  if (type === 'const_fleet_cycle') {
    const cap = num('truck_cap_m3', 16);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Excavator & Dump Truck Fleet Cycle">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Closed cycle loop */}
        <ellipse cx="210" cy="105" rx="135" ry="52" fill="none" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="6 3" />
        {/* Excavator station */}
        <rect x="42" y="88" width="66" height="34" rx="6" fill="#007AFF" />
        <text x="75" y="109" textAnchor="middle" className="fill-white text-[9px] font-bold">Excavator</text>
        {/* Dump site */}
        <rect x="312" y="88" width="66" height="34" rx="6" fill="#0d9488" />
        <text x="345" y="109" textAnchor="middle" className="fill-white text-[9px] font-bold">Dump Zone</text>
        <text x="210" y="45" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold">Loaded Haul (LCM) · Truck={cap} m³</text>
        <text x="210" y="172" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px] font-bold">Empty Return Cycle</text>
        <text x="210" y="203" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'چرخه بارگیری و حمل ناوگان ماشین‌آلات خاکی برای بهینه‌سازی تعداد کامیون' : 'Excavator-Truck Earthmoving Cycle & Balanced Fleet Sizing'}
        </text>
      </svg>
    );
  }

  // const_qc_hse_bell
  const fc = num('fc_spec_MPa', 30);
  return (
    <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="ACI 214 Concrete Quality Control Normal Distribution">
      <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
      <line x1="45" y1="165" x2="375" y2="165" stroke="#64748b" strokeWidth="1.6" />
      {/* Normal bell curve */}
      <path d="M 65 164 Q 145 162 185 88 Q 225 22 265 88 Q 305 162 365 164" fill="#0d9488" fillOpacity="0.16" stroke="#0d9488" strokeWidth="2.8" />
      <line x1="158" y1="45" x2="158" y2="165" stroke="#dc2626" strokeWidth="2" strokeDasharray="4 3" />
      <line x1="225" y1="38" x2="225" y2="165" stroke="#0284c7" strokeWidth="1.8" strokeDasharray="4 3" />
      <text x="155" y="180" textAnchor="end" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">f′c = {fc} MPa</text>
      <text x="225" y="180" textAnchor="start" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold">Required Mean f′cr</text>
      <text x="210" y="203" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
        {lang === 'fa' ? 'منحنی توزیع نرمال مقاومت بتن (ACI 214)، ضریب پراکندگی COV و کنترل ایمنی کارگاه' : 'ACI 214 Normal Strength Distribution, COV Margin & HSE Safety Control'}
      </text>
    </svg>
  );
};
