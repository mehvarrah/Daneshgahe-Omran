import React from 'react';
import type { LessonDiagramType } from '../../data/university_lessons_types';
import { SvgSymText } from '../lesson/TextbookMath';

interface HighwayDiagramProps {
  type: LessonDiagramType;
  params?: Record<string, number | string>;
  lang?: 'fa' | 'en';
}

export const HighwayDiagram: React.FC<HighwayDiagramProps> = ({
  type,
  params = {},
  lang = 'fa',
}) => {
  const num = (k: string, fb: number) => {
    const v = Number(params[k]);
    return Number.isFinite(v) ? v : fb;
  };

  if (type === 'hwy_horizontal_curve') {
    const R = num('R_m', 360);
    const Delta = num('Delta_deg', 36);
    const e = num('e_pct', 6);
    const V = num('V_kmh', 90);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Horizontal Circular Curve Plan">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Tangents & PI */}
        <line x1="40" y1="165" x2="210" y2="42" stroke="#64748b" strokeWidth="2" strokeDasharray="5 4" />
        <line x1="210" y1="42" x2="380" y2="165" stroke="#64748b" strokeWidth="2" strokeDasharray="5 4" />
        {/* Circular arc PC -> PT */}
        <path d="M 92 127 Q 210 56 328 127" fill="none" stroke="#0f766e" strokeWidth="4" />
        {/* Long Chord & Middle Ordinate */}
        <line x1="92" y1="127" x2="328" y2="127" stroke="#0284c7" strokeWidth="1.6" strokeDasharray="4 3" />
        <line x1="210" y1="91" x2="210" y2="127" stroke="#007AFF" strokeWidth="2" />
        {/* External distance E */}
        <line x1="210" y1="42" x2="210" y2="91" stroke="#e11d48" strokeWidth="2" />
        {/* Radii to Center O */}
        <line x1="92" y1="127" x2="210" y2="200" stroke="#94a3b8" strokeWidth="1.4" />
        <line x1="328" y1="127" x2="210" y2="200" stroke="#94a3b8" strokeWidth="1.4" />
        <circle cx="92" cy="127" r="4" className="fill-teal-700" />
        <circle cx="328" cy="127" r="4" className="fill-teal-700" />
        <circle cx="210" cy="42" r="4" className="fill-rose-600" />
        <circle cx="210" cy="200" r="3.5" className="fill-slate-600" />
        <text x="210" y="32" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[11px] font-bold">
          PI (Δ = {Delta.toFixed(0)}°)
        </text>
        <text x="72" y="128" textAnchor="end" className="fill-teal-800 dark:fill-teal-300 text-[11px] font-bold">PC</text>
        <text x="348" y="128" textAnchor="start" className="fill-teal-800 dark:fill-teal-300 text-[11px] font-bold">PT</text>
        <text x="220" y="70" className="fill-rose-700 dark:fill-rose-400 text-[10px] font-semibold">E</text>
        <text x="220" y="114" className="fill-amber-700 dark:fill-amber-400 text-[10px] font-semibold">M</text>
        <text x="210" y="141" textAnchor="middle" className="fill-sky-700 dark:fill-sky-400 text-[10px] font-semibold">Long Chord C</text>
        <text x="142" y="172" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">R = {R.toFixed(0)} m</text>
        <text x="210" y="213" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          O | V = {V.toFixed(0)} km/h, e = {e.toFixed(1)}%
        </text>
      </svg>
    );
  }

  if (type === 'hwy_vertical_sight') {
    const g1 = num('g1_pct', 3.5);
    const g2 = num('g2_pct', -2.5);
    const SSD = num('SSD', 185);
    const isSag = g1 < g2;
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Vertical Curve & Sight Distance">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {!isSag ? (
          <>
            <line x1="40" y1="155" x2="210" y2="55" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 4" />
            <line x1="210" y1="55" x2="380" y2="145" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 4" />
            <path d="M 75 135 Q 210 56 345 127" fill="none" stroke="#0f766e" strokeWidth="4" />
            <line x1="120" y1="100" x2="305" y2="100" stroke="#e11d48" strokeWidth="2" strokeDasharray="3 3" />
            <circle cx="210" cy="55" r="4" className="fill-rose-600" />
            <text x="210" y="42" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[11px] font-bold">
              PVI (Crest: g₁={g1.toFixed(1)}%, g₂={g2.toFixed(1)}%)
            </text>
            <text x="210" y="114" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[10px] font-semibold">
              Sight Line SSD ({SSD.toFixed(0)} m), h₁=1.08m, h₂=0.60m
            </text>
          </>
        ) : (
          <>
            <line x1="40" y1="65" x2="210" y2="160" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 4" />
            <line x1="210" y1="160" x2="380" y2="70" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 4" />
            <path d="M 75 84 Q 210 158 345 88" fill="none" stroke="#0f766e" strokeWidth="4" />
            <line x1="115" y1="98" x2="295" y2="112" stroke="#007AFF" strokeWidth="2" strokeDasharray="3 3" />
            <circle cx="210" cy="160" r="4" className="fill-rose-600" />
            <text x="210" y="177" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[11px] font-bold">
              PVI (Sag: g₁={g1.toFixed(1)}%, g₂={g2.toFixed(1)}%)
            </text>
            <text x="210" y="88" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[10px] font-semibold">
              Headlight Beam (β=1°, h=0.60m) | SSD ≈ {SSD.toFixed(0)} m
            </text>
          </>
        )}
        <line x1="75" y1="190" x2="345" y2="190" stroke="#0284c7" strokeWidth="1.8" />
        <text x="210" y="205" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-bold">
          {lang === 'fa' ? 'طول افقی قوس قائم L (از PVC تا PVT)' : 'Horizontal Curve Length L (PVC to PVT)'}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_pavement_layers') {
    const D1 = num('D1_cm', 12);
    const D2 = num('D2_cm', 20);
    const D3 = num('D3_cm', 25);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Pavement Layer System">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Wheel load */}
        <rect x="182" y="16" width="56" height="20" rx="6" className="fill-slate-800 dark:fill-slate-200" />
        <line x1="210" y1="36" x2="210" y2="54" stroke="#e11d48" strokeWidth="2.5" />
        <polygon points="210,56 205,47 215,47" className="fill-rose-600" />
        {/* Layer 1: Surface HMA / PCC */}
        <rect x="45" y="56" width="330" height="28" fill="#334155" />
        <text x="210" y="74" textAnchor="middle" className="fill-white text-[11px] font-bold">
          HMA Surface Course (a₁, D₁ = {D1.toFixed(0)} cm)
        </text>
        {/* Layer 2: Base */}
        <rect x="45" y="84" width="330" height="34" fill="#64748b" />
        <text x="210" y="105" textAnchor="middle" className="fill-white text-[11px] font-semibold">
          Crushed Aggregate Base (a₂, m₂, D₂ = {D2.toFixed(0)} cm)
        </text>
        {/* Layer 3: Subbase */}
        <rect x="45" y="118" width="330" height="38" fill="#cbd5e1" />
        <text x="210" y="141" textAnchor="middle" className="fill-slate-900 text-[11px] font-semibold">
          Granular Subbase (a₃, m₃, D₃ = {D3.toFixed(0)} cm)
        </text>
        {/* Subgrade */}
        <rect x="45" y="156" width="330" height="42" fill="#007AFF" fillOpacity="0.28" stroke="#007AFF" strokeDasharray="4 3" />
        <text x="210" y="180" textAnchor="middle" className="fill-amber-900 dark:fill-amber-300 text-[11px] font-bold">
          Natural Subgrade (M_R, CBR)
        </text>
        {/* Load dispersion lines */}
        <line x1="185" y1="56" x2="105" y2="156" stroke="#007AFF" strokeWidth="1.6" strokeDasharray="4 3" />
        <line x1="235" y1="56" x2="315" y2="156" stroke="#007AFF" strokeWidth="1.6" strokeDasharray="4 3" />
        <text x="210" y="212" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'پخش تنش چرخ از رویه با مدول بالا به بستر خاک' : 'Wheel stress dispersion from stiff surface to subgrade'}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_traffic_greenshields') {
    const uf = num('uf_kmh', 100);
    const kj = num('kj_vpkpl', 140);
    const k = num('k_vpkpl', 42);
    const kRatio = Math.min(1, Math.max(0, k / Math.max(1, kj)));
    const qNorm = 4 * kRatio * (1 - kRatio);
    const px = 65 + kRatio * 290;
    const py = 175 - qNorm * 120;
    const isCongested = k > kj / 2;
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Greenshields Flow Density Curve">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Regime Shading */}
        <rect x="65" y="48" width="145" height="127" fill="#0f766e" fillOpacity="0.06" />
        <rect x="210" y="48" width="145" height="127" fill="#e11d48" fillOpacity="0.06" />
        {/* Axes */}
        <line x1="65" y1="175" x2="370" y2="175" stroke="#64748b" strokeWidth="1.8" />
        <line x1="65" y1="175" x2="65" y2="32" stroke="#64748b" strokeWidth="1.8" />
        {/* Parabolic q-k curve */}
        <path d="M 65 175 Q 210 -65 355 175" fill="none" stroke="#0f766e" strokeWidth="3.2" />
        {/* Capacity line */}
        <line x1="210" y1="55" x2="210" y2="175" stroke="#0284c7" strokeWidth="1.5" strokeDasharray="4 3" />
        <circle cx="210" cy="55" r="4" className="fill-sky-600" />
        {/* Shockwave chord example */}
        <line x1="125" y1="100" x2={px} y2={py} stroke="#007AFF" strokeWidth="1.6" strokeDasharray="3 2" />
        {/* Operating point */}
        <circle cx={px} cy={py} r="5.5" className="fill-rose-600" />
        <text x="137" y="42" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-semibold">
          {lang === 'fa' ? 'پایدار (k < k_m)' : 'Stable Flow'}
        </text>
        <text x="282" y="42" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-semibold">
          {lang === 'fa' ? 'ناپایدار / صف (k > k_m)' : 'Congested / Shockwave'}
        </text>
        <text x="210" y="26" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-bold">
          q_max = {((uf * kj) / 4).toFixed(0)} veh/h/ln @ k_m = {(kj / 2).toFixed(0)}
        </text>
        <text x="355" y="192" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px]">
          k_j = {kj.toFixed(0)}
        </text>
        <text x="45" y="25" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-bold">q (veh/h)</text>
        <text x="210" y="208" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[10px] font-semibold">
          {lang === 'fa'
            ? `نقطه عملیاتی: k = ${k.toFixed(0)} veh/km/ln (${isCongested ? 'موج پس‌رونده' : 'جریان روان'})`
            : `Operating Point: k = ${k.toFixed(0)} veh/km/ln (${isCongested ? 'Congested Branch' : 'Uncongested'})`}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_earthwork_masshaul') {
    const Ac1 = num('con_Ac1_m2', num('Ac1_m2', 28));
    const Ac2 = num('con_Ac2_m2', num('Ac2_m2', 44));
    const Af1 = num('con_Af1_m2', num('Af1_m2', 14));
    const Af2 = num('con_Af2_m2', num('Af2_m2', 20));
    const Lst = num('con_L_st_m', num('L_st_m', 100));
    const shrinkPct = num('con_shrink_pct', 12);
    const freeM = num('con_free_haul_m', 300);
    const haulM = num('con_haul_dist_m', 520);
    const vCutComp = 0.5 * (Ac1 + Ac2) * Lst * (1 - shrinkPct / 100);
    const vFillComp = 0.5 * (Af1 + Af2) * Lst;
    const netM = vCutComp - vFillComp;
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Earthwork Cut Fill and Mass Haul Diagram">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Datum / Grade Line */}
        <line x1="30" y1="115" x2="390" y2="115" stroke="#475569" strokeWidth="1.8" />
        {/* Cut hill + Fill valley */}
        <path d="M 40 115 Q 120 42 200 115" fill="#007AFF" fillOpacity="0.28" stroke="#007AFF" strokeWidth="2.4" />
        <path d="M 200 115 Q 288 175 378 115" fill="#0284c7" fillOpacity="0.22" stroke="#0284c7" strokeWidth="2.4" />
        {/* Free haul vs Overhaul bracket */}
        <line x1="150" y1="95" x2="250" y2="95" stroke="#0f766e" strokeWidth="2.2" />
        <line x1="120" y1="82" x2="290" y2="140" stroke="#e11d48" strokeWidth="1.8" strokeDasharray="4 3" />
        <text x="120" y="64" textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 text-[10px] font-bold">
          {lang === 'fa' ? `برش متراکم: ${vCutComp.toFixed(0)} m³` : `Cut CCM: ${vCutComp.toFixed(0)} m³`}
        </text>
        <text x="292" y="164" textAnchor="middle" className="fill-sky-800 dark:fill-sky-300 text-[10px] font-bold">
          {lang === 'fa' ? `خاکریز: ${vFillComp.toFixed(0)} m³` : `Fill CCM: ${vFillComp.toFixed(0)} m³`}
        </text>
        <text x="200" y="88" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-semibold">
          {`Free <= ${freeM.toFixed(0)}m | Haul ${haulM.toFixed(0)}m`}
        </text>
        <text x="210" y="206" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-semibold">
          {lang === 'fa'
            ? `تراز جرم (ΔM) = ${netM >= 0 ? '+' : ''}${netM.toFixed(0)} m³ (${netM >= 0 ? 'مازاد' : 'نیاز به قرضه'})`
            : `Mass Balance ΔM = ${netM >= 0 ? '+' : ''}${netM.toFixed(0)} m³ (${netM >= 0 ? 'Surplus' : 'Borrow'})`}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_drainage_ditch') {
    const bD = num('drn_ditch_b_m', 0.8);
    const yD = num('drn_ditch_y_m', 0.55);
    const A = num('drn_A_ha', 6.5);
    const C = num('drn_C_rational', 0.62);
    const I = num('drn_I_mmhr', 78);
    const Qpeak = (C * I * A) / 360;
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Highway Crown Drainage and Side Ditch">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Crowned roadway + ditches */}
        <polyline points="20,90 55,155 95,155 120,108 210,96 300,108 325,155 365,155 400,90" fill="none" stroke="#334155" strokeWidth="3" />
        {/* Water surface in ditches */}
        <polygon points="48,140 102,140 95,155 55,155" fill="#0284c7" fillOpacity="0.35" />
        <polygon points="318,140 372,140 365,155 325,155" fill="#0284c7" fillOpacity="0.35" />
        {/* Subsurface OGDB drainage blanket under crown */}
        <rect x="122" y="108" width="176" height="9" fill="#0f766e" fillOpacity="0.3" stroke="#0f766e" strokeWidth="1" strokeDasharray="3 2" />
        <circle cx="116" cy="117" r="4" fill="none" stroke="#0284c7" strokeWidth="1.5" />
        <circle cx="304" cy="117" r="4" fill="none" stroke="#0284c7" strokeWidth="1.5" />
        {/* Surface runoff arrows */}
        <line x1="195" y1="88" x2="128" y2="98" stroke="#0284c7" strokeWidth="2" />
        <line x1="225" y1="88" x2="292" y2="98" stroke="#0284c7" strokeWidth="2" />
        <text x="210" y="76" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10.5px] font-bold">
          Crown (e_c = 2%) · Q = {Qpeak.toFixed(2)} m³/s
        </text>
        <text x="75" y="175" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9.5px] font-semibold">
          b={bD.toFixed(2)}m, y={yD.toFixed(2)}m
        </text>
        <text x="210" y="132" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[8.5px] font-semibold">
          {lang === 'fa' ? 'لایه زهکش زیرسطحی OGDB + لوله زهکش سوراخ‌دار' : 'Subsurface OGDB Blanket + Edge Underdrains'}
        </text>
        <text x="345" y="175" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9.5px] font-semibold">
          Side Ditch (1V:2H)
        </text>
        <text x="210" y="205" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px]">
          {lang === 'fa' ? 'شیب عرضی تاج جاده، زهکش زیرسطحی OGDB و جوی ذوزنقه‌ای مانینگ' : 'Crowned cross-slope, subsurface OGDB drain & Manning trapezoidal ditch'}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_maintenance_pci') {
    const pci = Math.max(0, Math.min(100, num('con_pci_now', 68)));
    const capK = num('con_lcca_cap_k', 420);
    const ratePct = num('con_lcca_rate_pct', 5.0);
    const lifeYr = Math.max(1, num('con_lcca_life_yr', 12));
    const r = ratePct / 100;
    const crf = r === 0 ? 1 / lifeYr : (r * Math.pow(1 + r, lifeYr)) / (Math.pow(1 + r, lifeYr) - 1);
    const euac = capK * crf;
    // Map PCI 100..0 linearly to y = 40..172 and roughly quadratic along curve x = 55..365
    const tNorm = Math.sqrt(Math.max(0, (100 - pci) / 100));
    const markerX = 55 + tNorm * 305;
    const markerY = 172 - (pci / 100) * 132;
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Pavement PCI Deterioration Curve">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Zone bands */}
        <rect x="55" y="40" width="325" height="39" fill="#10b981" fillOpacity="0.10" />
        <rect x="55" y="79" width="325" height="40" fill="#007AFF" fillOpacity="0.10" />
        <rect x="55" y="119" width="325" height="53" fill="#e11d48" fillOpacity="0.10" />
        <line x1="55" y1="175" x2="380" y2="175" stroke="#64748b" strokeWidth="1.8" />
        <line x1="55" y1="175" x2="55" y2="30" stroke="#64748b" strokeWidth="1.8" />
        {/* PCI curve */}
        <path d="M 55 40 C 185 45 255 82 365 172" fill="none" stroke="#0f766e" strokeWidth="3.2" />
        {/* Preventive treatment jump */}
        <line x1="210" y1="84" x2="210" y2="48" stroke="#0284c7" strokeWidth="2.2" strokeDasharray="3 3" />
        <path d="M 210 48 C 280 54 325 75 370 112" fill="none" stroke="#0284c7" strokeWidth="2" strokeDasharray="5 3" />
        {/* Operating PCI marker */}
        <circle cx={markerX} cy={markerY} r="5.5" fill="#e11d48" stroke="#ffffff" strokeWidth="1.5" />
        <text x="55" y="22" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-bold">PCI (100)</text>
        <text x="128" y="62" className="fill-emerald-700 dark:fill-emerald-300 text-[9px] font-semibold">
          {lang === 'fa' ? 'ناحیه طلایی پیشگیرانه (۷۰+)' : 'Preventive Zone (70+)'}
        </text>
        <text x="320" y="160" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-semibold">
          {lang === 'fa' ? 'بازسازی (<۴۰)' : 'Rehab (<40)'}
        </text>
        <text x={Math.min(330, Math.max(95, markerX))} y={Math.max(36, markerY - 9)} textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-bold">
          {`PCI = ${pci.toFixed(0)}`}
        </text>
        <text x="215" y="205" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-semibold">
          {lang === 'fa'
            ? `منحنی افت PCI و بازگشت سرمایه LCCA: هزینه معادل سالانه EUAC = ${euac.toFixed(1)} k/km/yr`
            : `PCI Deterioration & LCCA Trigger: Annualized EUAC = ${euac.toFixed(1)} k/km/yr`}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_intersection_interchange') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Intersections, Roundabouts & Interchanges Comparison">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Panel 1: 4-leg at-grade conflict zone */}
        <rect x="14" y="18" width="122" height="162" rx="8" className="fill-white dark:fill-[#122333]" stroke="#cbd5e1" strokeWidth="1" />
        <line x1="75" y1="36" x2="75" y2="152" stroke="#475569" strokeWidth="16" />
        <line x1="25" y1="94" x2="125" y2="94" stroke="#475569" strokeWidth="16" />
        <circle cx="68" cy="87" r="3" className="fill-rose-600" />
        <circle cx="82" cy="87" r="3" className="fill-rose-600" />
        <circle cx="68" cy="101" r="3" className="fill-rose-600" />
        <circle cx="82" cy="101" r="3" className="fill-rose-600" />
        <text x="75" y="168" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9.5px] font-bold">
          {lang === 'fa' ? 'هم‌سطح: ۳۲ نقطه تداخل' : 'At-Grade: 32 Conflicts'}
        </text>

        {/* Panel 2: Modern Roundabout */}
        <rect x="149" y="18" width="122" height="162" rx="8" className="fill-white dark:fill-[#122333]" stroke="#cbd5e1" strokeWidth="1" />
        <line x1="210" y1="36" x2="210" y2="152" stroke="#64748b" strokeWidth="12" />
        <line x1="160" y1="94" x2="260" y2="94" stroke="#64748b" strokeWidth="12" />
        <circle cx="210" cy="94" r="24" fill="none" stroke="#0f766e" strokeWidth="12" />
        <circle cx="210" cy="94" r="14" className="fill-emerald-100 dark:fill-emerald-950" stroke="#0f766e" strokeWidth="1.5" />
        <text x="210" y="168" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-bold">
          {lang === 'fa' ? 'میدان مدرن: ۸ نقطه تداخل' : 'Roundabout: 8 Conflicts'}
        </text>

        {/* Panel 3: Grade-Separated Interchange + Ped/Bike */}
        <rect x="284" y="18" width="122" height="162" rx="8" className="fill-white dark:fill-[#122333]" stroke="#cbd5e1" strokeWidth="1" />
        <line x1="345" y1="36" x2="345" y2="152" stroke="#334155" strokeWidth="12" />
        <line x1="295" y1="94" x2="395" y2="94" stroke="#0284c7" strokeWidth="14" />
        <path d="M 308 94 Q 345 48 345 56" fill="none" stroke="#007AFF" strokeWidth="3.5" />
        <path d="M 345 132 Q 345 136 382 94" fill="none" stroke="#007AFF" strokeWidth="3.5" />
        <line x1="295" y1="112" x2="395" y2="112" stroke="#10b981" strokeWidth="2.5" strokeDasharray="3 2" />
        <text x="345" y="168" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9.5px] font-bold">
          {lang === 'fa' ? 'غیرهم‌سطح + مسیر دوچرخه/عابر' : 'Interchange + Bike/Ped'}
        </text>

        <text x="210" y="204" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px]">
          {lang === 'fa'
            ? 'کاهش نقاط تداخل از تقاطع چهارراه هم‌سطح به میدان و تبادل غیرهم‌سطح + مسیر ایمن عابر'
            : 'Conflict reduction hierarchy: At-grade -> Modern Roundabout -> Interchange + VRU buffer'}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_signal_queue') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Signal Timing D/D/1 Cumulative Arrival Departure Queue Diagram">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Axes */}
        <line x1="55" y1="168" x2="375" y2="168" stroke="#64748b" strokeWidth="1.8" />
        <line x1="55" y1="168" x2="55" y2="28" stroke="#64748b" strokeWidth="1.8" />
        {/* Signal phases bar along bottom */}
        <rect x="55" y="172" width="145" height="9" rx="2" fill="#e11d48" />
        <rect x="200" y="172" width="160" height="9" rx="2" fill="#0f766e" />
        {/* Cumulative queue triangle */}
        <polygon points="55,168 200,98 318,42 200,168" fill="#0284c7" fillOpacity="0.18" />
        {/* Arrival line A(t): slope q */}
        <line x1="55" y1="168" x2="360" y2="22" stroke="#0284c7" strokeWidth="2.8" />
        {/* Departure line D(t): flat on red, steep s on green until A(t), then slope q */}
        <polyline points="55,168 200,168 318,42 360,22" fill="none" stroke="#0f766e" strokeWidth="2.8" />
        {/* Max Queue Q_max vertical line */}
        <line x1="200" y1="98" x2="200" y2="168" stroke="#e11d48" strokeWidth="2" strokeDasharray="3 2" />
        <circle cx="200" cy="98" r="3.5" className="fill-sky-600" />
        <circle cx="318" cy="42" r="4" className="fill-teal-700" />
        {/* Labels */}
        <text x="55" y="20" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-bold">Veh (N)</text>
        <text x="127" y="191" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9.5px] font-bold">
          {lang === 'fa' ? 'قرمز مؤثر (r)' : 'Effective Red (r)'}
        </text>
        <text x="280" y="191" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-bold">
          {lang === 'fa' ? 'سبز مؤثر (g)' : 'Effective Green (g)'}
        </text>
        <text x="193" y="136" textAnchor="end" className="fill-rose-700 dark:fill-rose-400 text-[9.5px] font-bold"><SvgSymText text="Q_max = q·r" /></text>
        <text x="155" y="106" textAnchor="end" className="fill-sky-700 dark:fill-sky-300 text-[9.5px] font-bold">A(t) ~ q</text>
        <text x="275" y="114" textAnchor="start" className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-bold">D(t) ~ s</text>
        <text x="318" y="34" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-semibold">
          {lang === 'fa' ? 'تخلیه صف' : 'Queue Clears'}
        </text>
        <text x="210" y="210" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px]">
          {lang === 'fa'
            ? 'نمودار تجمعی D/D/1 صف و تأخیر یکنواخت تقاطع چراغ‌دار (مساحت مثلث = تأخیر کل)'
            : 'Deterministic D/D/1 Signal Queueing & Uniform Delay Triangle (Area = Total Delay)'}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_rigid_slab') {
    const h = num('h_rigid_cm', 25);
    const k = num('k_sub_MPam', 50);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Rigid Concrete Pavement Slab, Dowels, Curling and Winkler Springs">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Wheel load */}
        <rect x="120" y="14" width="52" height="18" rx="5" className="fill-slate-800 dark:fill-slate-200" />
        <line x1="146" y1="32" x2="146" y2="52" stroke="#e11d48" strokeWidth="2.5" />
        <polygon points="146,54 141,45 151,45" className="fill-rose-600" />
        {/* Two concrete slabs separated by transverse joint */}
        <rect x="35" y="54" width="190" height="44" fill="#94a3b8" stroke="#334155" strokeWidth="1.5" />
        <rect x="229" y="54" width="156" height="44" fill="#94a3b8" stroke="#334155" strokeWidth="1.5" />
        {/* Transverse contraction joint saw-cut */}
        <rect x="225" y="54" width="4" height="14" fill="#e11d48" />
        {/* Smooth Dowel Bar across joint */}
        <rect x="200" y="73" width="54" height="6" rx="2" fill="#0f766e" />
        {/* Treated Subbase */}
        <rect x="35" y="98" width="350" height="24" fill="#cbd5e1" stroke="#64748b" strokeWidth="1" />
        {/* Winkler Subgrade Springs */}
        <rect x="35" y="122" width="350" height="58" fill="#007AFF" fillOpacity="0.18" stroke="#007AFF" strokeDasharray="4 3" />
        {[70, 125, 180, 235, 290, 345].map((sx) => (
          <polyline
            key={sx}
            points={`${sx},122 ${sx - 6},132 ${sx + 6},140 ${sx - 6},148 ${sx + 6},156 ${sx},166`}
            fill="none"
            stroke="#0066D6"
            strokeWidth="1.8"
          />
        ))}
        {/* Flexural tension arc */}
        <path d="M 85 94 Q 146 105 205 94" fill="none" stroke="#e11d48" strokeWidth="2" strokeDasharray="3 2" />
        <text x="130" y="78" textAnchor="middle" className="fill-slate-900 text-[10.5px] font-bold">
          PCC Slab (h = {h.toFixed(0)} cm)
        </text>
        <text x="307" y="78" textAnchor="middle" className="fill-slate-900 text-[10px] font-semibold">
          {lang === 'fa' ? 'دال مجاور' : 'Adjacent Slab'}
        </text>
        <text x="227" y="42" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-bold">
          {lang === 'fa' ? 'درز انقباضی + داول‌بار' : 'Joint + Dowel Bar'}
        </text>
        <text x="210" y="114" textAnchor="middle" className="fill-slate-800 text-[9.5px] font-semibold">
          {lang === 'fa' ? 'زیراساس تثبیت‌شده (جلوگیری از پمپاژ)' : 'Stabilized Subbase (Anti-Pumping)'}
        </text>
        <text x="210" y="176" textAnchor="middle" className="fill-amber-900 dark:fill-amber-300 text-[9.5px] font-bold">
          Winkler Foundation Springs (k = {k.toFixed(0)} MPa/m)
        </text>
        <text x="210" y="206" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px]">
          {lang === 'fa'
            ? 'مدل خمشی وسترگارد (شعاع سختی نسبی ℓ)، انتقال برش با داول و فنرهای بستر k'
            : 'Westergaard Flexural Slab (Radius ℓ), Dowel Shear Transfer & Winkler k Springs'}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_pavement_distress') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Mechanistic-Empirical Pavement Strains Fatigue and Rutting">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Dual tire wheel */}
        <rect x="165" y="16" width="38" height="18" rx="4" className="fill-slate-800 dark:fill-slate-200" />
        <rect x="217" y="16" width="38" height="18" rx="4" className="fill-slate-800 dark:fill-slate-200" />
        <line x1="210" y1="34" x2="210" y2="54" stroke="#e11d48" strokeWidth="2.5" />
        {/* HMA layer */}
        <rect x="40" y="54" width="340" height="42" fill="#334155" />
        {/* Bottom-up fatigue tensile strain arrows */}
        <line x1="175" y1="90" x2="145" y2="90" stroke="#64B5FF" strokeWidth="2.2" />
        <polygon points="142,90 150,86 150,94" fill="#64B5FF" />
        <line x1="245" y1="90" x2="275" y2="90" stroke="#64B5FF" strokeWidth="2.2" />
        <polygon points="278,90 270,86 270,94" fill="#64B5FF" />
        {/* Cracks initiating bottom-up */}
        <polyline points="205,96 208,82 203,72 209,62" fill="none" stroke="#fb7185" strokeWidth="2" />
        <polyline points="215,96 213,84 218,74" fill="none" stroke="#fb7185" strokeWidth="1.8" />
        {/* Base / Subbase */}
        <rect x="40" y="96" width="340" height="46" fill="#94a3b8" />
        {/* Subgrade */}
        <rect x="40" y="142" width="340" height="44" fill="#007AFF" fillOpacity="0.22" stroke="#007AFF" strokeDasharray="4 3" />
        {/* Vertical compressive strain at top of subgrade */}
        <line x1="210" y1="126" x2="210" y2="152" stroke="#0284c7" strokeWidth="2.8" />
        <polygon points="210,156 205,146 215,146" fill="#0284c7" />
        <path d="M 160 142 Q 210 154 260 142" fill="none" stroke="#0284c7" strokeWidth="2.2" />
        <text x="210" y="72" textAnchor="middle" className="fill-white text-[10px] font-bold">
          {lang === 'fa' ? 'لایه آسفالت (کشش افقی ε_t -> ترک خستگی از پایین به بالا)' : 'HMA Layer (Tensile Strain ε_t -> Bottom-Up Fatigue)'}
        </text>
        <text x="210" y="118" textAnchor="middle" className="fill-slate-900 text-[9.5px] font-semibold">
          {lang === 'fa' ? 'لایه اساس و زیراساس / یا لایه روکش ترکیبی' : 'Granular Base & Subbase / Structural Overlay'}
        </text>
        <text x="210" y="175" textAnchor="middle" className="fill-sky-800 dark:fill-sky-300 text-[9.5px] font-bold">
          {lang === 'fa' ? 'فشار قائم بالای بستر (ε_v -> شیارشدگی رد چرخ)' : 'Top of Subgrade Vertical Strain (ε_v -> Permanent Rutting)'}
        </text>
        <text x="210" y="206" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px]">
          {lang === 'fa'
            ? 'دو کرنش بحرانی طراحی مکانیستیک–تجربی (MEPDG): خستگی آسفالت (ε_t) و شیارافتادگی بستر (ε_v)'
            : 'MEPDG Critical Strains: HMA Tensile Fatigue (ε_t) & Subgrade Rutting Compression (ε_v)'}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_cbr_gradation') {
    const p25 = num('mat_p25_MPa', 0.55);
    const cbrPct = Math.max(0, Math.min(100, (p25 / 6.9) * 100));
    const laPct = num('mat_LA_pct', 24);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Aggregate Sieve Gradation Curve and Soaked CBR Penetration Test">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Left panel: 0.45-Power Fuller Gradation & Control Points */}
        <line x1="34" y1="30" x2="34" y2="170" stroke="#64748b" strokeWidth="1.5" />
        <line x1="34" y1="170" x2="215" y2="170" stroke="#64748b" strokeWidth="1.5" />
        {/* Upper/Lower envelope */}
        <polyline points="42,162 85,134 135,96 175,54 205,36" fill="none" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 2" />
        <polyline points="42,168 85,152 135,120 175,78 205,46" fill="none" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 2" />
        {/* Fuller 0.45 max density line */}
        <line x1="42" y1="166" x2="205" y2="38" stroke="#007AFF" strokeWidth="1.4" strokeDasharray="4 3" />
        {/* Job Mix Formula gradation curve */}
        <path d="M 42 165 Q 100 144 135 108 T 205 40" fill="none" stroke="#0d9488" strokeWidth="2.4" />
        {/* Superpave Restricted Zone box */}
        <polygon points="105,124 130,104 130,115 105,134" fill="#e11d48" fillOpacity="0.22" stroke="#e11d48" strokeWidth="1" />
        <text x="124" y="22" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[9.5px] font-bold">
          {lang === 'fa' ? 'منحنی دانه‌بندی ۰.۴۵ فولر + نقاط کنترل' : '0.45-Power Gradation & Control Points'}
        </text>
        <text x="124" y="184" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8.5px]">
          Sieve Size d^0.45 (LA = {laPct.toFixed(0)}%)
        </text>

        {/* Right panel: CBR Mold + Penetration Piston */}
        <rect x="255" y="72" width="128" height="96" fill="#007AFF" fillOpacity="0.22" stroke="#0066D6" strokeWidth="2" />
        {/* Surcharge weights */}
        <rect x="262" y="64" width="42" height="8" fill="#64748b" />
        <rect x="334" y="64" width="42" height="8" fill="#64748b" />
        {/* Loading piston */}
        <rect x="311" y="34" width="16" height="44" rx="2" fill="#0284c7" />
        <line x1="319" y1="16" x2="319" y2="32" stroke="#e11d48" strokeWidth="2.4" />
        <polygon points="319,35 314,27 324,27" fill="#e11d48" />
        <text x="319" y="114" textAnchor="middle" className="fill-amber-950 dark:fill-amber-200 text-[10px] font-bold">
          CBR ≈ {cbrPct.toFixed(1)}%
        </text>
        <text x="319" y="130" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[8.5px]">
          @ 2.54 mm ({p25.toFixed(2)} / 6.90 MPa)
        </text>
        <text x="319" y="184" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8.5px]">
          {lang === 'fa' ? 'قالب اشباع ۹۶ ساعته CBR' : '96-hr Soaked CBR Mold'}
        </text>
        <text x="210" y="206" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px]">
          {lang === 'fa'
            ? 'آزمایش دانه‌بندی/سایش سنگدانه (سمت چپ) و نفوذ پیستون استاندارد CBR بستر (سمت راست)'
            : 'Aggregate Gradation/LA Check (Left) & Standard Subgrade CBR Piston Test (Right)'}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_marshall_volumetrics') {
    const Gmb = num('mat_Gmb', 2.357);
    const Gmm = num('mat_Gmm', 2.455);
    const Gsb = num('mat_Gsb', 2.620);
    const Pb = num('mat_Pb_pct', 5.2);
    const Va = Math.max(0, Math.min(20, 100 * (1 - Gmb / Gmm)));
    const VMA = Math.max(0, Math.min(35, 100 - (Gmb * (100 - Pb)) / Gsb));
    const VFA = VMA > 0 ? Math.max(0, Math.min(100, (100 * (VMA - Va)) / VMA)) : 0;

    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="HMA Marshall and Superpave Volumetric Phase Diagram">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Left: HMA Volumetric Block Diagram */}
        {/* Air Voids Va */}
        <rect x="44" y="34" width="94" height="26" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
        {/* Effective Binder Vbe */}
        <rect x="44" y="60" width="94" height="38" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
        {/* Absorbed Binder Vba */}
        <rect x="44" y="98" width="94" height="14" fill="#475569" stroke="#334155" strokeWidth="1" />
        {/* Aggregate Solids Vsb */}
        <rect x="44" y="112" width="94" height="62" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5" />

        {/* Labels on phase block */}
        <text x="91" y="51" textAnchor="middle" className="fill-sky-900 text-[9.5px] font-bold">
          Air Va = {Va.toFixed(1)}%
        </text>
        <text x="91" y="83" textAnchor="middle" className="fill-white text-[9px] font-bold">
          Effective P_be
        </text>
        <text x="91" y="109" textAnchor="middle" className="fill-slate-100 text-[8px]">
          Absorbed P_ba
        </text>
        <text x="91" y="146" textAnchor="middle" className="fill-slate-900 text-[9.5px] font-bold">
          Aggregate G_sb
        </text>

        {/* VMA & VFA Brackets */}
        <line x1="145" y1="34" x2="152" y2="34" stroke="#0d9488" strokeWidth="1.5" />
        <line x1="152" y1="34" x2="152" y2="98" stroke="#0d9488" strokeWidth="1.5" />
        <line x1="145" y1="98" x2="152" y2="98" stroke="#0d9488" strokeWidth="1.5" />
        <text x="157" y="69" textAnchor="start" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">
          VMA={VMA.toFixed(1)}%
        </text>
        <text x="157" y="83" textAnchor="start" className="fill-slate-600 dark:fill-slate-300 text-[8.5px]">
          VFA={VFA.toFixed(0)}%
        </text>

        {/* Right: Marshall Binder Optimization Curves */}
        <line x1="238" y1="32" x2="238" y2="170" stroke="#64748b" strokeWidth="1.5" />
        <line x1="238" y1="170" x2="392" y2="170" stroke="#64748b" strokeWidth="1.5" />
        {/* Stability bell curve */}
        <path d="M 248 135 Q 315 44 382 142" fill="none" stroke="#0d9488" strokeWidth="2.4" />
        {/* Va decreasing curve */}
        <path d="M 248 64 Q 315 110 382 154" fill="none" stroke="#e11d48" strokeWidth="2.2" strokeDasharray="4 2" />
        {/* Optimum 4% Va vertical line */}
        <line x1="315" y1="40" x2="315" y2="170" stroke="#0284c7" strokeWidth="1.5" strokeDasharray="3 3" />
        <circle cx="315" cy="108" r="4" fill="#e11d48" />
        <circle cx="315" cy="89" r="4" fill="#0d9488" />
        <text x="315" y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[9.5px] font-bold">
          {lang === 'fa' ? 'بهینه‌سازی مارشال (هدف Va = ۴٪)' : 'Marshall Mix Opt. (4% Va Target)'}
        </text>
        <text x="355" y="60" textAnchor="start" className="fill-teal-700 dark:fill-teal-300 text-[8.5px] font-semibold">
          Stability
        </text>
        <text x="355" y="138" textAnchor="start" className="fill-rose-600 text-[8.5px] font-semibold">
          V_a (%)
        </text>
        <text x="315" y="184" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8.5px]">
          Binder Content P_b = {Pb.toFixed(1)}%
        </text>
        <text x="210" y="206" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px]">
          {lang === 'fa'
            ? 'نمودار فازی حجمی آسفالت (V_a، VMA، VFA، P_be) و منحنی بهینه‌سازی درصد قیر مارشال'
            : 'HMA Phase Diagram (V_a, VMA, VFA, P_be) & Marshall Binder Optimization Curves'}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_four_step_planning') {
    const Pi = num('plan_Pi', 2400);
    const Ucar = num('plan_U_car', -1.2);
    const Utr = num('plan_U_transit', -1.55);
    const maxU = Math.max(Ucar, Utr);
    const pCar = 100 * (Math.exp(Ucar - maxU) / (Math.exp(Ucar - maxU) + Math.exp(Utr - maxU)));
    const pTr = 100 - pCar;

    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Four-Step Urban Transportation Planning Flowchart">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Land Use & Socioeconomics Top Banner */}
        <rect x="115" y="14" width="190" height="24" rx="6" fill="#0f766e" fillOpacity="0.14" stroke="#0f766e" strokeWidth="1.2" />
        <text x="210" y="30" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[9.5px] font-bold">
          {lang === 'fa' ? 'کاربری اراضی و جمعیت‌شناسی (TAZ / LUTI)' : 'Land Use, Zoning & Demographics (TAZ / LUTI)'}
        </text>

        {/* Step 1: Trip Generation */}
        <rect x="16" y="64" width="84" height="58" rx="8" fill="#0284c7" fillOpacity="0.14" stroke="#0284c7" strokeWidth="1.5" />
        <text x="58" y="82" textAnchor="middle" className="fill-sky-800 dark:fill-sky-300 text-[9px] font-bold">
          {lang === 'fa' ? '۱. تولید سفر' : '1. Generation'}
        </text>
        <text x="58" y="96" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[8.5px]">
          P_i, A_j
        </text>
        <text x="58" y="111" textAnchor="middle" className="fill-sky-700 dark:fill-sky-400 text-[8.5px] font-semibold">
          {Pi.toFixed(0)} trips/h
        </text>

        {/* Step 2: Trip Distribution */}
        <rect x="116" y="64" width="84" height="58" rx="8" fill="#0d9488" fillOpacity="0.14" stroke="#0d9488" strokeWidth="1.5" />
        <text x="158" y="82" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[9px] font-bold">
          {lang === 'fa' ? '۲. توزیع سفر' : '2. Distribution'}
        </text>
        <text x="158" y="96" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[8.5px]">
          Gravity Model
        </text>
        <text x="158" y="111" textAnchor="middle" className="fill-teal-700 dark:fill-teal-400 text-[8.5px] font-semibold">
          Matrix [T_ij]
        </text>

        {/* Step 3: Mode Choice */}
        <rect x="216" y="64" width="84" height="58" rx="8" fill="#007AFF" fillOpacity="0.14" stroke="#007AFF" strokeWidth="1.5" />
        <text x="258" y="82" textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 text-[9px] font-bold">
          {lang === 'fa' ? '۳. انتخاب شیوه' : '3. Mode Split'}
        </text>
        <text x="258" y="96" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[8.5px]">
          Logit: {pCar.toFixed(0)}% Car
        </text>
        <text x="258" y="111" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[8.5px] font-semibold">
          {pTr.toFixed(0)}% Transit
        </text>

        {/* Step 4: Traffic Assignment */}
        <rect x="316" y="64" width="88" height="58" rx="8" fill="#e11d48" fillOpacity="0.14" stroke="#e11d48" strokeWidth="1.5" />
        <text x="360" y="82" textAnchor="middle" className="fill-rose-800 dark:fill-rose-300 text-[9px] font-bold">
          {lang === 'fa' ? '۴. تخصیص شبکه' : '4. Assignment'}
        </text>
        <text x="360" y="96" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[8.5px]">
          Wardrop UE
        </text>
        <text x="360" y="111" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[8.5px] font-semibold">
          V/C &amp; BPR t*
        </text>

        {/* Forward arrows */}
        <line x1="100" y1="93" x2="114" y2="93" stroke="#64748b" strokeWidth="1.8" />
        <polygon points="116,93 110,89 110,97" fill="#64748b" />
        <line x1="200" y1="93" x2="214" y2="93" stroke="#64748b" strokeWidth="1.8" />
        <polygon points="216,93 210,89 210,97" fill="#64748b" />
        <line x1="300" y1="93" x2="314" y2="93" stroke="#64748b" strokeWidth="1.8" />
        <polygon points="316,93 310,89 310,97" fill="#64748b" />

        {/* Vertical arrow from Land Use to Step 1 */}
        <line x1="210" y1="38" x2="58" y2="62" stroke="#0f766e" strokeWidth="1.2" strokeDasharray="3 2" />

        {/* Congestion Feedback Loop from Assignment back to Distribution / Mode Split */}
        <path d="M 360 122 L 360 162 L 158 162 L 158 124" fill="none" stroke="#0284c7" strokeWidth="1.8" strokeDasharray="4 3" />
        <polygon points="158,122 154,128 162,128" fill="#0284c7" />
        <text x="259" y="155" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[8.5px] font-semibold">
          {lang === 'fa' ? 'بازخورد تراکم (تغییر زمان سفر t_ij و تقاضای القایی)' : 'Congestion Feedback Loop (Updated Travel Skims t_ij)'}
        </text>

        <text x="210" y="204" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px]">
          {lang === 'fa'
            ? 'مدل کلاسیک چهارمرحله‌ای برنامه‌ریزی حمل‌ونقل شهری با حلقه بازخورد تعادلی'
            : 'Classic Four-Step Travel Demand Modeling Architecture with Equilibrium Feedback'}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_user_equilibrium') {
    const Q = Math.max(100, num('plan_Q_od', 3200));
    const t01 = num('plan_r1_t0', 10.0);
    const cap1 = Math.max(100, num('plan_r1_cap', 1800));
    const t02 = num('plan_r2_t0', 14.0);
    const cap2 = Math.max(100, num('plan_r2_cap', 2200));

    const bpr = (t0: number, c: number, v: number) => t0 * (1 + 0.15 * Math.pow(Math.max(0, v) / c, 4));
    let v1Star = Q / 2;
    if (bpr(t01, cap1, Q) <= bpr(t02, cap2, 0)) v1Star = Q;
    else if (bpr(t02, cap2, Q) <= bpr(t01, cap1, 0)) v1Star = 0;
    else {
      let lo = 0;
      let hi = Q;
      for (let i = 0; i < 40; i++) {
        const m = 0.5 * (lo + hi);
        if (bpr(t01, cap1, m) - bpr(t02, cap2, Q - m) < 0) lo = m;
        else hi = m;
      }
      v1Star = 0.5 * (lo + hi);
    }
    const v2Star = Q - v1Star;
    const tEq = bpr(t01, cap1, v1Star);
    const tMaxPlot = Math.max(25, bpr(t01, cap1, Q), bpr(t02, cap2, Q), tEq * 1.4);

    const xOfV1 = (v: number) => 46 + (v / Q) * 324;
    const yOfT = (t: number) => 172 - Math.min(1, t / tMaxPlot) * 136;

    const pts1: string[] = [];
    const pts2: string[] = [];
    for (let i = 0; i <= 20; i++) {
      const v1 = (i / 20) * Q;
      const v2 = Q - v1;
      pts1.push(`${xOfV1(v1).toFixed(1)},${yOfT(bpr(t01, cap1, v1)).toFixed(1)}`);
      pts2.push(`${xOfV1(v1).toFixed(1)},${yOfT(bpr(t02, cap2, v2)).toFixed(1)}`);
    }
    const eqX = xOfV1(v1Star);
    const eqY = yOfT(tEq);

    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Wardrop User Equilibrium Two-Route BPR Curves">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Plot Axes */}
        <line x1="46" y1="30" x2="46" y2="172" stroke="#64748b" strokeWidth="1.5" />
        <line x1="370" y1="30" x2="370" y2="172" stroke="#64748b" strokeWidth="1.5" />
        <line x1="46" y1="172" x2="370" y2="172" stroke="#64748b" strokeWidth="1.5" />

        {/* BPR Curves */}
        <polyline points={pts1.join(' ')} fill="none" stroke="#0d9488" strokeWidth="2.6" />
        <polyline points={pts2.join(' ')} fill="none" stroke="#0284c7" strokeWidth="2.6" />

        {/* Equilibrium Intersection */}
        <line x1={eqX} y1={eqY} x2={eqX} y2="172" stroke="#e11d48" strokeWidth="1.5" strokeDasharray="3 3" />
        <line x1="46" y1={eqY} x2={eqX} y2={eqY} stroke="#e11d48" strokeWidth="1.2" strokeDasharray="3 3" />
        <circle cx={eqX} cy={eqY} r="4.8" fill="#e11d48" stroke="#ffffff" strokeWidth="1.2" />

        <text x="210" y="20" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[9.5px] font-bold">
          {lang === 'fa'
            ? `تخصیص تعادل کاربر واردروپ (Q = ${Q.toFixed(0)} veh/h · t* = ${tEq.toFixed(1)} min)`
            : `Wardrop User Equilibrium (Q = ${Q.toFixed(0)} veh/h · t* = ${tEq.toFixed(1)} min)`}
        </text>

        <text x="64" y="44" textAnchor="start" className="fill-teal-700 dark:fill-teal-300 text-[8.5px] font-bold">
          t₁(V₁) · t₀={t01.toFixed(0)}m
        </text>
        <text x="356" y="44" textAnchor="end" className="fill-sky-700 dark:fill-sky-300 text-[8.5px] font-bold">
          t₂(V₂=Q-V₁) · t₀={t02.toFixed(0)}m
        </text>
        <text x={Math.min(330, Math.max(85, eqX))} y={Math.max(56, eqY - 10)} textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[8.5px] font-bold">
          V₁*={v1Star.toFixed(0)} | V₂*={v2Star.toFixed(0)}
        </text>

        <text x="46" y="186" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8px]">V₁ = 0</text>
        <text x="370" y="186" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8px]">V₁ = {Q.toFixed(0)}</text>

        <text x="210" y="206" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px]">
          {lang === 'fa'
            ? 'نقطه تقاطع دو منحنی BPR: برابری زمان سفر هر دو مسیر فعال (Wardrop 1st Principle)'
            : 'Intersection of Route BPR Curves: Equal Travel Times on Used Routes (Wardrop UE)'}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_safety_eb_clearzone') {
    const T_yr = Math.max(1, num('saf_years', 3));
    const N_obs = Math.max(0, num('saf_obs_crashes', 68));
    const spfYr = Math.max(0.5, num('saf_spf_per_yr', 14.5));
    const kDisp = Math.max(0, num('saf_k_disp', 0.35));
    const cmf = Math.max(0.05, Math.min(2.0, num('saf_cmf_counter', 0.68)));

    const nPredTot = spfYr * T_yr;
    const wEB = 1 / (1 + kDisp * nPredTot);
    const nEB = wEB * nPredTot + (1 - wEB) * N_obs;
    const nAfter = nEB * cmf;
    const maxN = Math.max(10, N_obs, nPredTot, nEB, nAfter) * 1.15;

    const barH = (val: number) => Math.max(8, (val / maxN) * 108);
    const bars = [
      { x: 56, val: N_obs, color: '#e11d48', fa: 'مشاهده‌ای (Obs)', en: 'Observed' },
      { x: 146, val: nPredTot, color: '#0284c7', fa: 'میانگین SPF', en: 'SPF Baseline' },
      { x: 236, val: nEB, color: '#007AFF', fa: 'بیز تجربی (EB)', en: 'EB Expected' },
      { x: 326, val: nAfter, color: '#059669', fa: 'پس از اصلاح CMF', en: 'After CMF' },
    ];

    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Empirical Bayes Crash Screening and CMF Countermeasure Effect">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="20" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[9.5px] font-bold">
          {lang === 'fa'
            ? `غربالگری بیز تجربی (w = ${wEB.toFixed(2)}) و کاهش تصادف با ضریب CMF = ${cmf.toFixed(2)}`
            : `Empirical Bayes Screening (w = ${wEB.toFixed(2)}) & CMF = ${cmf.toFixed(2)} Reduction`}
        </text>
        <line x1="36" y1="154" x2="392" y2="154" stroke="#64748b" strokeWidth="1.5" />
        <line x1="36" y1="36" x2="36" y2="154" stroke="#64748b" strokeWidth="1.5" />
        {bars.map((b, idx) => {
          const h = barH(b.val);
          const y = 154 - h;
          return (
            <g key={idx}>
              <rect x={b.x} y={y} width="46" height={h} rx="5" fill={b.color} fillOpacity="0.86" />
              <text x={b.x + 23} y={Math.max(36, y - 5)} textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[9.5px] font-bold font-mono">
                {b.val.toFixed(1)}
              </text>
              <text x={b.x + 23} y="170" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[8.5px] font-semibold">
                {lang === 'fa' ? b.fa : b.en}
              </text>
            </g>
          );
        })}
        <text x="210" y="205" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9px]">
          {lang === 'fa'
            ? `تصحیح خطای رگرسیون به میانگین (RTM) در دوره ${T_yr.toFixed(0)} ساله و پیش‌بینی ایمنی پس از اصلاح`
            : `Regression-to-the-Mean correction over ${T_yr.toFixed(0)}-year horizon & countermeasure benefit`}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_roadside_workzone') {
    const V = Math.max(30, num('saf_v_kmh', 90));
    const W = Math.max(1.5, num('saf_lane_w', 3.65));
    const taperM = V <= 65 ? (W * V * V) / 155 : 0.625 * W * V;

    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Forgiving Clear Zone Guardrail & Work Zone Taper">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="18" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[9.5px] font-bold">
          {lang === 'fa'
            ? 'حاشیه بخشنده (Clear Zone + گاردریل) و ناحیه‌های ایمنی کارگاه جاده‌ای'
            : 'Forgiving Roadside Clear Zone, W-Beam Barrier & Work-Zone Taper'}
        </text>

        {/* Top Panel: Cross-Section Clear Zone */}
        <rect x="18" y="28" width="384" height="82" rx="8" className="fill-white dark:fill-[#122333]" stroke="#cbd5e1" strokeWidth="1" />
        {/* Road pavement */}
        <rect x="34" y="64" width="120" height="12" fill="#334155" />
        <rect x="154" y="65" width="36" height="10" fill="#94a3b8" />
        {/* Recoverable foreslope 1V:4H */}
        <polygon points="190,65 280,90 280,96 190,75" fill="#0d9488" fillOpacity="0.25" stroke="#0d9488" strokeWidth="1.2" />
        {/* Guardrail post + W-beam */}
        <line x1="202" y1="53" x2="202" y2="70" stroke="#475569" strokeWidth="3" />
        <rect x="196" y="54" width="12" height="5" fill="#0284c7" />
        {/* Fixed Hazard beyond clear zone */}
        <rect x="336" y="50" width="22" height="40" rx="3" fill="#e11d48" fillOpacity="0.25" stroke="#e11d48" strokeWidth="1.3" />
        <line x1="154" y1="42" x2="332" y2="42" stroke="#0f766e" strokeWidth="1.3" strokeDasharray="3 2" />
        <text x="94" y="56" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[8px] font-semibold">
          {lang === 'fa' ? 'خط عبور و شانه' : 'Travel Lane + Shldr'}
        </text>
        <text x="243" y="38" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[8px] font-bold">
          Clear Zone (1V:4H Recoverable)
        </text>
        <text x="347" y="45" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[7.5px] font-bold">
          Hazard
        </text>
        <text x="235" y="102" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[8px] font-semibold">
          {lang === 'fa' ? 'گاردریل MASH و پایانه جاذب انرژی' : 'W-Beam Shielding + Energy-Absorbing Terminal'}
        </text>

        {/* Bottom Panel: 4-Area Work Zone Taper Plan */}
        <rect x="18" y="118" width="384" height="74" rx="8" className="fill-amber-50/40 dark:fill-amber-950/15" stroke="#007AFF" strokeWidth="1" />
        <rect x="28" y="138" width="76" height="34" fill="#334155" fillOpacity="0.18" />
        <polygon points="104,138 192,155 192,172 104,172" fill="#007AFF" fillOpacity="0.35" stroke="#007AFF" strokeWidth="1.5" />
        <rect x="192" y="138" width="138" height="17" fill="#e11d48" fillOpacity="0.25" stroke="#e11d48" strokeWidth="1.2" />
        <rect x="192" y="155" width="138" height="17" fill="#0d9488" fillOpacity="0.16" />
        <polygon points="330,155 390,138 390,172 330,172" fill="#0284c7" fillOpacity="0.18" />
        <text x="66" y="132" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[7.5px] font-bold">
          {lang === 'fa' ? '۱. هشدار پیشین' : '1. Advance Warn'}
        </text>
        <text x="148" y="132" textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 text-[7.5px] font-bold">
          {lang === 'fa' ? `۲. تیپر L=${taperM.toFixed(0)}m` : `2. Taper L=${taperM.toFixed(0)}m`}
        </text>
        <text x="261" y="149" textAnchor="middle" className="fill-rose-800 dark:fill-rose-300 text-[7.5px] font-bold">
          {lang === 'fa' ? '۳. حریم کارگاه + سپر طولی' : '3. Buffer + Work Space'}
        </text>
        <text x="360" y="132" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[7.5px] font-bold">
          {lang === 'fa' ? '۴. خاتمه' : '4. Term.'}
        </text>

        <text x="210" y="208" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9px]">
          {lang === 'fa'
            ? `کنترل سرعت V = ${V.toFixed(0)} km/h، عرض جابه‌جایی W = ${W.toFixed(2)} m · حداقل تیپر کارگاه = ${taperM.toFixed(1)} متر`
            : `Operating V = ${V.toFixed(0)} km/h, Shift W = ${W.toFixed(2)} m · Work-Zone Taper = ${taperM.toFixed(1)} m`}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_culvert_subsurface') {
    const D = Math.max(0.3, Math.min(3.5, num('drn_culv_D_m', 0.9)));
    const A = num('drn_A_ha', 6.5);
    const C = num('drn_C_rational', 0.62);
    const I = num('drn_I_mmhr', 78);
    const S0 = num('drn_S0_pct', 1.2);
    const Q_peak = (C * I * A) / 360;
    const A_pipe = (Math.PI * D * D) / 4;
    const HW_est = 0.5 * D + Math.pow(Q_peak / (0.62 * A_pipe), 2) / (2 * 9.81);
    const hwRatio = HW_est / D;
    const hwPx = Math.max(12, Math.min(54, hwRatio * 34));
    const pipeH = Math.max(26, Math.min(44, D * 34));
    const overtop = hwRatio > 1.35;

    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Highway Culvert Hydraulics and Riprap Scour Protection">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Roadway Embankment Trapezoid */}
        <polygon points="105,165 145,56 275,56 315,165" fill="#007AFF" fillOpacity="0.22" stroke="#0066D6" strokeWidth="1.5" />
        {/* Pavement + Subsurface OGDB underdrain layer at crest */}
        <rect x="145" y="48" width="130" height="8" fill="#334155" />
        <rect x="148" y="56" width="124" height="7" fill="#0f766e" fillOpacity="0.35" stroke="#0f766e" strokeWidth="0.9" />
        {/* Upstream Headwater Pond */}
        <rect x="24" y={165 - hwPx} width="102" height={hwPx} fill={overtop ? '#e11d48' : '#0284c7'} fillOpacity="0.32" stroke={overtop ? '#e11d48' : '#0284c7'} strokeWidth="1.5" />
        {/* Culvert Barrel */}
        <polygon
          points={`118,${165 - pipeH} 302,${170 - pipeH} 302,170 118,165`}
          fill="#0284c7"
          fillOpacity="0.22"
          stroke="#0f172a"
          strokeWidth="2"
        />
        {/* Headwall & Wingwall */}
        <rect x="115" y={156 - pipeH} width="8" height={pipeH + 10} fill="#475569" />
        <rect x="299" y={162 - pipeH} width="8" height={pipeH + 10} fill="#475569" />
        {/* Downstream Riprap Scour Apron */}
        <rect x="307" y="164" width="84" height="12" rx="3" fill="#64748b" fillOpacity="0.45" stroke="#475569" strokeDasharray="3 2" />
        <circle cx="322" cy="170" r="3.5" fill="#64748b" />
        <circle cx="337" cy="170" r="4" fill="#64748b" />
        <circle cx="354" cy="170" r="3.5" fill="#64748b" />
        <circle cx="371" cy="170" r="4" fill="#64748b" />
        {/* Flow arrow */}
        <line x1="50" y1="150" x2="365" y2="154" stroke="#0284c7" strokeWidth="2.2" strokeDasharray="5 3" />
        <polygon points="370,154 361,149 361,159" fill="#0284c7" />

        {/* Labels */}
        <text x="210" y="38" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[9.5px] font-bold">
          {lang === 'fa' ? 'جاده + لایه زهکش زیرسطحی OGDB روی خاکریز' : 'Road Crest + Subsurface OGDB Drainage Layer'}
        </text>
        <text x="68" y={155 - hwPx} textAnchor="middle" className={`text-[9px] font-bold ${overtop ? 'fill-rose-700 dark:fill-rose-400' : 'fill-sky-700 dark:fill-sky-300'}`}>
          HW/D = {hwRatio.toFixed(2)}
        </text>
        <text x="210" y={165 - pipeH * 0.45} textAnchor="middle" className="fill-slate-900 dark:fill-white text-[9px] font-bold">
          Culvert D={D.toFixed(2)}m (S₀={S0.toFixed(1)}%)
        </text>
        <text x="352" y="138" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[8.5px] font-semibold">
          {lang === 'fa' ? 'حوضچه سنگ‌چین ضدآب‌شستگی' : 'Riprap Scour Apron'}
        </text>
        <text x="210" y="205" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9px]">
          {lang === 'fa'
            ? `دبی طرح Q = ${Q_peak.toFixed(2)} m³/s · عمق بالاآب HW = ${HW_est.toFixed(2)} m · کنترل ورود/خروج کالورت`
            : `Design Q = ${Q_peak.toFixed(2)} m³/s · Headwater HW = ${HW_est.toFixed(2)} m (HW/D = ${hwRatio.toFixed(2)})`}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_construction_fleet') {
    const cap = num('con_truck_cap_m3', 16);
    const cyc = num('con_cycle_min', 18);
    const exc = num('con_exc_m3hr', 220);
    const truckHr = cap * (50 / Math.max(1, cyc));
    const nTrucks = Math.max(1, Math.ceil(exc / Math.max(1, truckHr)));
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Highway Construction Fleet and Paving Train">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Stage 1: Excavator / Loader */}
        <rect x="20" y="42" width="112" height="118" rx="8" className="fill-amber-50 dark:fill-amber-950/30" stroke="#007AFF" strokeWidth="1.5" />
        <rect x="44" y="88" width="52" height="26" rx="4" fill="#007AFF" />
        <path d="M 94 94 L 116 66 L 124 80" fill="none" stroke="#0066D6" strokeWidth="4" />
        <text x="76" y="132" textAnchor="middle" className="fill-amber-900 dark:fill-amber-300 text-[9.5px] font-bold">
          {lang === 'fa' ? '۱. بیل مکانیکی / لودر' : '1. Excavator / Loader'}
        </text>
        <text x="76" y="146" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[9px]">
          {`${exc.toFixed(0)} LCM/h`}
        </text>
        {/* Arrow 1 */}
        <line x1="136" y1="100" x2="154" y2="100" stroke="#0f766e" strokeWidth="2.2" />
        {/* Stage 2: Balanced Dump Truck Fleet */}
        <rect x="156" y="42" width="112" height="118" rx="8" className="fill-sky-50 dark:fill-sky-950/30" stroke="#0284c7" strokeWidth="1.5" />
        <rect x="176" y="84" width="48" height="24" rx="3" fill="#0284c7" />
        <rect x="226" y="92" width="18" height="16" rx="2" fill="#0369a1" />
        <circle cx="188" cy="112" r="6" fill="#334155" />
        <circle cx="234" cy="112" r="6" fill="#334155" />
        <text x="212" y="132" textAnchor="middle" className="fill-sky-900 dark:fill-sky-300 text-[9.5px] font-bold">
          {lang === 'fa' ? `۲. ناوگان ${nTrucks} کامیون` : `2. Fleet: ${nTrucks} Trucks`}
        </text>
        <text x="212" y="146" textAnchor="middle" className="fill-sky-700 dark:fill-sky-400 text-[9px]">
          {`${cap.toFixed(0)} m³ | ${cyc.toFixed(0)} min`}
        </text>
        {/* Arrow 2 */}
        <line x1="272" y1="100" x2="290" y2="100" stroke="#0f766e" strokeWidth="2.2" />
        {/* Stage 3: Paver & Vibratory Compaction */}
        <rect x="292" y="42" width="110" height="118" rx="8" className="fill-teal-50 dark:fill-teal-950/30" stroke="#0f766e" strokeWidth="1.5" />
        <rect x="306" y="94" width="44" height="18" rx="3" fill="#334155" />
        <circle cx="376" cy="100" r="14" fill="#0f766e" />
        <circle cx="376" cy="100" r="6" fill="#cbd5e1" />
        <text x="347" y="132" textAnchor="middle" className="fill-teal-900 dark:fill-teal-300 text-[9.5px] font-bold">
          {lang === 'fa' ? '۳. فینیشر و غلتک تراکم' : '3. Paver & Compaction'}
        </text>
        <text x="347" y="146" textAnchor="middle" className="fill-teal-700 dark:fill-teal-400 text-[9px]">
          {lang === 'fa' ? 'تراکم >= ۹۲٪ Gmm' : 'Density >= 92% Gmm'}
        </text>
        <text x="210" y="198" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-semibold">
          {lang === 'fa'
            ? `هماهنگی زنجیره عملیات خاکی و آسفالت: ${nTrucks} کامیون متعادل برای تولید ${Math.min(exc, nTrucks * truckHr).toFixed(0)} LCM/h`
            : `Matched Earthmoving & Paving Train: ${nTrucks} trucks delivering ${Math.min(exc, nTrucks * truckHr).toFixed(0)} LCM/h`}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_transit_brt') {
    const dem = Math.max(100, num('trn_demand_pphpd', 9000));
    const cap = Math.max(20, num('trn_veh_cap', 160));
    const lf = Math.min(1, Math.max(0.25, num('trn_load_factor', 0.85)));
    const cyc = Math.max(10, num('trn_cycle_min', 54));
    const berths = Math.max(1, num('trn_berths', 1.6));
    const dwell = Math.max(5, num('trn_dwell_s', 28));
    const gC = Math.min(1, Math.max(0.15, num('trn_gC_ratio', 1.0)));
    const effLoad = cap * lf;
    const freq = dem / effLoad;
    const fleet = Math.max(1, Math.ceil(freq * (cyc / 60)));
    const lineCap = ((berths * 3600 * gC) / (15 + dwell)) * effLoad;
    const vc = dem / Math.max(1, lineCap);
    const barW = Math.min(196, Math.max(20, vc * 140));
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="BRT Transit Station Capacity and Fleet Loop">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Dedicated BRT Median Lane & Station Platform */}
        <rect x="24" y="42" width="372" height="24" rx="4" fill="#cbd5e1" />
        <text x="210" y="57" textAnchor="middle" className="fill-slate-800 text-[9.5px] font-bold">
          {lang === 'fa' ? `سکوی ایستگاه (${berths.toFixed(1)} جایگاه) · توقف ${dwell.toFixed(0)}s` : `BRT / Metro Station (${berths.toFixed(1)} berths) · Dwell ${dwell.toFixed(0)}s`}
        </text>
        <rect x="24" y="70" width="372" height="36" rx="4" fill="#0f766e" opacity="0.16" stroke="#0f766e" strokeWidth="1.5" />
        {/* Articulated BRT Buses / Trainset */}
        <rect x="46" y="76" width="96" height="22" rx="4" fill="#0284c7" />
        <rect x="150" y="76" width="76" height="22" rx="4" fill="#0369a1" />
        <rect x="268" y="76" width="96" height="22" rx="4" fill="#0d9488" />
        <text x="135" y="90" textAnchor="middle" fill="#ffffff" className="text-[8.5px] font-bold">
          {`${cap.toFixed(0)} pass × ${(lf * 100).toFixed(0)}%`}
        </text>
        <text x="316" y="90" textAnchor="middle" fill="#ffffff" className="text-[8.5px] font-bold">
          {`h = ${(60 / freq).toFixed(2)} min`}
        </text>
        {/* Demand vs Station Capacity Gauge */}
        <rect x="24" y="124" width="210" height="46" rx="6" className="fill-white dark:fill-[#101C22]" stroke="#cbd5e1" />
        <text x="34" y="139" className="fill-slate-700 dark:fill-slate-200 text-[9px] font-bold">
          {lang === 'fa' ? `اشباع ایستگاه v/c = ${vc.toFixed(2)}` : `Station Saturation v/c = ${vc.toFixed(2)}`}
        </text>
        <rect x="34" y="146" width="190" height="12" rx="3" fill="#e2e8f0" />
        <rect x="34" y="146" width={Math.min(190, barW)} height="12" rx="3" fill={vc > 1 ? '#dc2626' : vc > 0.85 ? '#007AFF' : '#0d9488'} />
        <line x1="174" y1="143" x2="174" y2="161" stroke="#334155" strokeWidth="1.5" strokeDasharray="2 2" />
        {/* Fleet Summary Box */}
        <rect x="246" y="124" width="150" height="46" rx="6" className="fill-sky-50 dark:fill-sky-950/30" stroke="#0284c7" />
        <text x="321" y="142" textAnchor="middle" className="fill-sky-900 dark:fill-sky-200 text-[9.5px] font-bold">
          {lang === 'fa' ? `ناوگان مورد نیاز: ${fleet} دستگاه` : `Fleet Needed: ${fleet} vehicles`}
        </text>
        <text x="321" y="158" textAnchor="middle" className="fill-sky-700 dark:fill-sky-400 text-[9px]">
          {`f = ${freq.toFixed(1)}/h | T_c = ${cyc.toFixed(0)}m`}
        </text>
        <text x="210" y="198" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-semibold">
          {lang === 'fa'
            ? `تقاضا ${dem.toFixed(0)} در برابر ظرفیت کریدور ${lineCap.toFixed(0)} مسافر/ساعت/جهت (TCQSM)`
            : `Demand ${dem.toFixed(0)} vs. TCQSM Corridor Capacity ${lineCap.toFixed(0)} pphpd`}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_railway_track') {
    const v = Math.max(20, num('trn_rail_v_kmh', 100));
    const R = Math.max(60, num('trn_rail_r_m', 750));
    const G = Math.max(600, num('trn_gauge_mm', 1435));
    const Ea = Math.max(0, num('trn_rail_cant_mm', 95));
    const Gc = G + 65;
    const Eeq = (Gc * v * v) / (127.14 * R);
    const Ed = Eeq - Ea;
    const tiltPx = Math.min(28, Math.max(0, (Ea / 160) * 24));
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Railway Track Cross Section and Cant Deficiency">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Ballast Trapezoid */}
        <polygon points="75,172 115,134 305,134 345,172" fill="#94a3b8" opacity="0.45" stroke="#64748b" />
        {/* Cant-tilted Concrete Sleeper */}
        <polygon
          points={`105,136 315,${(136 - tiltPx).toFixed(1)} 315,${(148 - tiltPx).toFixed(1)} 105,148`}
          fill="#475569"
        />
        {/* Inner & Outer Steel Rails */}
        <rect x="132" y="114" width="12" height="22" rx="2" fill="#0f766e" />
        <rect x="276" y={114 - tiltPx} width="12" height="22" rx="2" fill="#0f766e" />
        {/* Horizontal Datum vs Cant Rise */}
        <line x1="120" y1="136" x2="328" y2="136" stroke="#94a3b8" strokeDasharray="4 3" />
        <line x1="306" y1="136" x2="306" y2={136 - tiltPx} stroke="#dc2626" strokeWidth="2.5" />
        <text x="348" y={132 - tiltPx / 2} textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-bold">
          {`Ea=${Ea.toFixed(0)}mm`}
        </text>
        {/* Rail Gauge Arrow */}
        <line x1="144" y1="106" x2="276" y2={106 - tiltPx} stroke="#0284c7" strokeWidth="1.5" />
        <text x="210" y="64" textAnchor="middle" className="fill-sky-800 dark:fill-sky-300 text-[10px] font-bold">
          {lang === 'fa' ? `عرض خط G = ${G.toFixed(0)} mm | V = ${v.toFixed(0)} km/h | R = ${R.toFixed(0)} m` : `Gauge G = ${G.toFixed(0)} mm | V = ${v.toFixed(0)} km/h | R = ${R.toFixed(0)} m`}
        </text>
        <text x="210" y="84" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[9.5px] font-semibold">
          {lang === 'fa' ? `بربلندی تعادلی E_eq = ${Eeq.toFixed(1)} mm` : `Equilibrium Cant E_eq = ${Eeq.toFixed(1)} mm`}
        </text>
        <text x="210" y="198" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-semibold">
          {lang === 'fa'
            ? `کسری بربلندی ریل E_d = ${Ed.toFixed(1)} mm (بالاست، تراورس و تعادل نیروی گریز از مرکز)`
            : `Track Cant Deficiency E_d = ${Ed.toFixed(1)} mm (Ballast, Sleeper & Lateral Equilibrium)`}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_its_v2x') {
    const p = Math.min(100, Math.max(0, num('trn_v2x_pen_pct', 40)));
    const baseCap = Math.max(500, num('trn_base_cap_vphpl', 2100));
    const hH = 3600 / baseCap;
    const capAt = (pct: number) => 3600 / ((1 - pct / 100) * hH + (pct / 100) * 0.85);
    const curCap = capAt(p);
    const xPos = 45 + (p / 100) * 330;
    const pts = [0, 20, 40, 60, 80, 100]
      .map((pct) => {
        const x = 45 + (pct / 100) * 330;
        const c = capAt(pct);
        const y = 165 - ((c - 1500) / 3000) * 115;
        return `${x.toFixed(1)},${Math.max(36, Math.min(168, y)).toFixed(1)}`;
      })
      .join(' ');
    const curY = Math.max(36, Math.min(168, 165 - ((curCap - 1500) / 3000) * 115));
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="ITS V2X CACC Penetration vs Freeway Lane Capacity">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Grid & Axes */}
        <line x1="45" y1="34" x2="45" y2="168" stroke="#64748b" strokeWidth="1.5" />
        <line x1="45" y1="168" x2="385" y2="168" stroke="#64748b" strokeWidth="1.5" />
        <text x="52" y="44" className="fill-slate-500 text-[8.5px]">4500 vph/ln</text>
        <text x="378" y="182" textAnchor="end" className="fill-slate-500 text-[8.5px]">100% V2X / CACC</text>
        <text x="45" y="182" className="fill-slate-500 text-[8.5px]">0%</text>
        {/* Capacity Uplift Curve */}
        <polyline points={pts} fill="none" stroke="#0d9488" strokeWidth="3" />
        <circle cx={xPos} cy={curY} r="5.5" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
        <text x={Math.min(315, Math.max(95, xPos))} y={curY - 11} textAnchor="middle" className="fill-sky-800 dark:fill-sky-300 text-[9.5px] font-bold">
          {`${p.toFixed(0)}% V2X → ${curCap.toFixed(0)} vph/ln`}
        </text>
        {/* RSU Beacon Icon */}
        <rect x="305" y="34" width="88" height="32" rx="6" className="fill-teal-50 dark:fill-teal-950/40" stroke="#0d9488" />
        <text x="349" y="48" textAnchor="middle" className="fill-teal-900 dark:fill-teal-200 text-[8.5px] font-bold">RSU · V2I/V2V</text>
        <text x="349" y="60" textAnchor="middle" className="fill-teal-700 dark:fill-teal-400 text-[8.5px]"><SvgSymText text="h_CACC = 0.85 s" /></text>
        <text x="210" y="202" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-semibold">
          {lang === 'fa'
            ? `ظرفیت هوشمند ITS/V2X: افزایش از ${baseCap.toFixed(0)} به ${curCap.toFixed(0)} خودرو/ساعت/خط (+${(((curCap - baseCap) / baseCap) * 100).toFixed(1)}٪)`
            : `ITS V2X Capacity Curve: ${baseCap.toFixed(0)} → ${curCap.toFixed(0)} veh/h/ln (+${(((curCap - baseCap) / baseCap) * 100).toFixed(1)}%)`}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_transport_cba') {
    const capex = Math.max(1, num('eco_capex_m', 45));
    const om = Math.max(0, num('eco_om_m_yr', 1.2));
    const life = Math.max(5, Math.min(60, num('eco_life_yr', 25)));
    const aadt = Math.max(100, num('eco_aadt', 24000));
    const tt = Math.max(0, num('eco_tt_save_min', 6.5));
    const vott = Math.max(0.5, num('eco_vott_hr', 12.5));
    const crashRed = Math.max(0, num('eco_crash_red_yr', 9.5));
    const crashK = Math.max(1, num('eco_crash_cost_k', 180));
    const rate = Math.max(0.005, num('eco_rate_pct', 5.0) / 100);
    const pwf = (1 - Math.pow(1 + rate, -life)) / rate;
    const annBen = ((aadt * 365 * (tt / 60) * vott) / 1e6) + ((crashRed * crashK) / 1000);
    const pvb = annBen * pwf;
    const pvc = capex + om * pwf;
    const npv = pvb - pvc;
    const bc = pvb / Math.max(0.01, pvc);
    const maxV = Math.max(pvb, pvc, 1);
    const hBen = Math.max(14, (pvb / maxV) * 110);
    const hCost = Math.max(14, (pvc / maxV) * 110);
    const isViable = bc >= 1.0;

    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Transport Economics Cost-Benefit Cash Flow">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Baseline */}
        <line x1="35" y1="158" x2="220" y2="158" stroke="#64748b" strokeWidth="1.5" />
        {/* PV Cost vs PV Benefit Bars */}
        <rect x="55" y={158 - hCost} width="54" height={hCost} rx="4" fill="#007AFF" opacity="0.88" />
        <rect x="135" y={158 - hBen} width="54" height={hBen} rx="4" fill="#0d9488" opacity="0.9" />
        <text x="82" y={158 - hCost - 7} textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[9.5px] font-bold">
          {`PVC: ${pvc.toFixed(1)}M`}
        </text>
        <text x="162" y={158 - hBen - 7} textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[9.5px] font-bold">
          {`PVB: ${pvb.toFixed(1)}M`}
        </text>
        <text x="82" y="172" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px]">
          {lang === 'fa' ? 'ارزش حال هزینه' : 'PV Costs'}
        </text>
        <text x="162" y="172" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px]">
          {lang === 'fa' ? 'ارزش حال منافع' : 'PV Benefits'}
        </text>
        {/* Summary CBA Card Inside SVG */}
        <rect x="236" y="34" width="160" height="128" rx="8" className="fill-white dark:fill-[#122333]" stroke={isViable ? '#0d9488' : '#e11d48'} strokeWidth="1.5" />
        <text x="316" y="54" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9px] font-semibold">
          {lang === 'fa' ? `افق ${life.toFixed(0)} سال · تنزیل ${(rate * 100).toFixed(1)}٪` : `${life.toFixed(0)}-yr Horizon @ ${(rate * 100).toFixed(1)}%`}
        </text>
        <text x="316" y="80" textAnchor="middle" className={isViable ? 'fill-teal-700 dark:fill-teal-300 text-[15px] font-bold' : 'fill-rose-600 text-[15px] font-bold'}>
          {`B/C = ${bc.toFixed(2)}`}
        </text>
        <text x="316" y="102" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[11px] font-bold">
          {`NPV = ${npv >= 0 ? '+' : ''}${npv.toFixed(1)} M`}
        </text>
        <text x="316" y="124" textAnchor="middle" className="fill-sky-700 dark:fill-sky-400 text-[9.5px]">
          {`VTTS + Safety: ${annBen.toFixed(2)} M/yr`}
        </text>
        <text x="316" y="146" textAnchor="middle" className={isViable ? 'fill-emerald-700 dark:fill-emerald-400 text-[9.5px] font-bold' : 'fill-rose-600 text-[9.5px] font-bold'}>
          {isViable ? (lang === 'fa' ? '✓ توجیه اقتصادی مثبت' : '✓ Economically Viable') : (lang === 'fa' ? '✕ غیراقتصادی (B/C < 1)' : '✕ Infeasible (B/C < 1)')}
        </text>
        <text x="210" y="202" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-semibold">
          {lang === 'fa'
            ? `تحلیل هزینه–فایده اقتصادی راه (CBA): مقایسه PV منافع زمان/ایمنی و PV هزینه‌ها`
            : `Transport Economic CBA: Discounted Time & Crash Benefits vs. Lifecycle Costs`}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_noise_emissions') {
    const srcDb = num('eco_noise_src_db', 76);
    const dist = Math.max(15, num('eco_dist_m', 45));
    const barDb = Math.max(0, num('eco_barrier_atten_db', 8));
    const recDb = srcDb - 15 * Math.log10(dist / 15) - barDb;
    const isOver = recDb > 67;
    const barH = Math.min(54, Math.max(8, barDb * 2.4));
    const recX = Math.min(350, Math.max(175, 145 + Math.log10(dist / 15) * 145));

    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Highway Traffic Noise Spreading & Acoustic Barrier">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Ground & Roadway */}
        <line x1="25" y1="158" x2="395" y2="158" stroke="#64748b" strokeWidth="2" />
        <rect x="36" y="146" width="66" height="12" fill="#334155" />
        <text x="69" y="138" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[9px] font-bold">
          {`${srcDb.toFixed(0)} dBA @ 15m`}
        </text>
        {/* Noise Barrier */}
        {barDb > 0.5 && (
          <>
            <rect x="118" y={158 - barH} width="9" height={barH} fill="#0d9488" />
            <text x="122" y={158 - barH - 6} textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[8.5px] font-bold">
              {`-${barDb.toFixed(1)} dB`}
            </text>
          </>
        )}
        {/* Diffracted Acoustic Rays */}
        <path d={`M 69 144 Q 122 ${158 - barH - 12} ${recX} 138`} fill="none" stroke="#0284c7" strokeWidth="2" strokeDasharray="5 3" />
        {/* Receptor Building */}
        <rect x={recX - 16} y="116" width="32" height="42" rx="3" fill={isOver ? '#e11d48' : '#059669'} opacity="0.2" stroke={isOver ? '#e11d48' : '#059669'} strokeWidth="1.5" />
        <text x={recX} y="108" textAnchor="middle" className={isOver ? 'fill-rose-700 dark:fill-rose-400 text-[10px] font-bold' : 'fill-emerald-800 dark:fill-emerald-300 text-[10px] font-bold'}>
          {`${recDb.toFixed(1)} dBA`}
        </text>
        <text x={recX} y="172" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px]">
          {`d = ${dist.toFixed(0)} m`}
        </text>
        {/* FHWA NAC 67 dBA Threshold Badge */}
        <rect x="242" y="24" width="154" height="36" rx="7" className="fill-white dark:fill-[#122333]" stroke={isOver ? '#e11d48' : '#059669'} />
        <text x="319" y="40" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8.5px]">FHWA NAC Residential Limit: 67 dBA</text>
        <text x="319" y="53" textAnchor="middle" className={isOver ? 'fill-rose-600 text-[9px] font-bold' : 'fill-emerald-700 dark:fill-emerald-400 text-[9px] font-bold'}>
          {isOver ? '▲ Exceeds 67 dBA Criterion' : '✓ Within 67 dBA NAC Limit'}
        </text>
        <text x="210" y="202" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-semibold">
          {lang === 'fa'
            ? `پخش صوت خطی کنار بزرگراه و کاهش تراز صدا با دیوار صوتی (-15 log10(d/15))`
            : `Highway Line-Source Acoustic Spreading & Noise Barrier Attenuation`}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_green_resilience') {
    const rap = Math.max(0, Math.min(60, num('eco_rap_pct', 30)));
    const tr = Math.max(2, num('eco_flood_return_yr', 50));
    const life = Math.max(5, num('eco_life_yr', 25));
    const risk = (1 - Math.pow(1 - 1 / tr, life)) * 100;
    const rapCut = 0.65 * rap;
    const riskHigh = risk > 30;

    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Green Highway RAP & Climate Flood Resilience">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Left Card: Green Pavement RAP Share */}
        <rect x="26" y="34" width="174" height="128" rx="8" className="fill-white dark:fill-[#122333]" stroke="#0d9488" strokeWidth="1.5" />
        <text x="113" y="56" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[10px] font-bold">
          {lang === 'fa' ? 'آسفالت بازیافتی راه سبز (RAP)' : 'Green Highway RAP Mix'}
        </text>
        <rect x="44" y="74" width="138" height="18" rx="4" className="fill-slate-200 dark:fill-slate-800" />
        <rect x="44" y="74" width={Math.max(6, (rap / 60) * 138)} height="18" rx="4" fill="#0d9488" />
        <text x="113" y="112" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[12px] font-bold">
          {`${rap.toFixed(0)}% RAP`}
        </text>
        <text x="113" y="132" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[9.5px] font-semibold">
          {lang === 'fa' ? `کاهش کربن نهفته: -${rapCut.toFixed(1)}٪` : `Embodied Carbon Cut: -${rapCut.toFixed(1)}%`}
        </text>
        <text x="113" y="150" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8.5px]">
          {rap > 40 ? 'WMA + Rejuvenator Req.' : 'Virgin Binder & Aggregate Saved'}
        </text>

        {/* Right Card: Climate Flood Resilience */}
        <rect x="220" y="34" width="174" height="128" rx="8" className="fill-white dark:fill-[#122333]" stroke={riskHigh ? '#007AFF' : '#0284c7'} strokeWidth="1.5" />
        <text x="307" y="56" textAnchor="middle" className="fill-sky-800 dark:fill-sky-300 text-[10px] font-bold">
          {lang === 'fa' ? 'تاب‌آوری سیلاب اقلیمی' : 'Climate Flood Resilience'}
        </text>
        <text x="307" y="84" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px]">
          {`T_r = ${tr.toFixed(0)} yr | Life = ${life.toFixed(0)} yr`}
        </text>
        <text x="307" y="114" textAnchor="middle" className={riskHigh ? 'fill-amber-600 text-[16px] font-bold' : 'fill-sky-700 dark:fill-sky-300 text-[16px] font-bold'}>
          {`${risk.toFixed(1)}% Risk`}
        </text>
        <text x="307" y="142" textAnchor="middle" className={riskHigh ? 'fill-amber-700 dark:fill-amber-400 text-[8.5px] font-semibold' : 'fill-emerald-700 dark:fill-emerald-400 text-[8.5px] font-semibold'}>
          {riskHigh ? '▲ Elevate T_r & Freeboard' : '✓ Resilient Return Period'}
        </text>

        <text x="210" y="202" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-semibold">
          {lang === 'fa'
            ? `چرخه راه سبز (کاهش کربن RAP) و احتمال رخداد سیلاب اقلیمی در طول عمر سازه`
            : `Green Highway RAP Circularity & Multi-Decade Flood Risk Resilience`}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_bim_workflow') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Highway BIM, GIS & Traffic Simulation Toolchain">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Stage 1: GIS / DEM */}
        <rect x="18" y="34" width="84" height="72" rx="8" className="fill-white dark:fill-[#122333]" stroke="#0d9488" strokeWidth="1.5" />
        <text x="60" y="54" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-bold">GIS / DEM</text>
        <text x="60" y="70" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px]">QGIS · ArcGIS</text>
        <text x="60" y="84" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8px]">LiDAR / Corridor</text>
        <line x1="102" y1="70" x2="118" y2="70" stroke="#0d9488" strokeWidth="1.8" />
        <polygon points="118,66 125,70 118,74" fill="#0d9488" />
        {/* Stage 2: Corridor 3D BIM */}
        <rect x="125" y="34" width="86" height="72" rx="8" className="fill-white dark:fill-[#122333]" stroke="#0284c7" strokeWidth="1.5" />
        <text x="168" y="54" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9.5px] font-bold">3D BIM Design</text>
        <text x="168" y="70" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px]">Civil 3D / OpenRoads</text>
        <text x="168" y="84" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8px]">Align · Cut/Fill</text>
        <line x1="211" y1="70" x2="227" y2="70" stroke="#0284c7" strokeWidth="1.8" />
        <polygon points="227,66 234,70 227,74" fill="#0284c7" />
        {/* Stage 3: Traffic & Pavement */}
        <rect x="234" y="34" width="84" height="72" rx="8" className="fill-white dark:fill-[#122333]" stroke="#7c3aed" strokeWidth="1.5" />
        <text x="276" y="54" textAnchor="middle" className="fill-violet-700 dark:fill-violet-300 text-[9.5px] font-bold">Sim & Pavement</text>
        <text x="276" y="70" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px]">SUMO · Vissim · HCS</text>
        <text x="276" y="84" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8px]">HDM-4 / ME</text>
        <line x1="318" y1="70" x2="334" y2="70" stroke="#7c3aed" strokeWidth="1.8" />
        <polygon points="334,66 341,70 334,74" fill="#7c3aed" />
        {/* Stage 4: Open Automation */}
        <rect x="341" y="34" width="62" height="72" rx="8" className="fill-white dark:fill-[#122333]" stroke="#059669" strokeWidth="1.5" />
        <text x="372" y="54" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[9.5px] font-bold">QA / Auto</text>
        <text x="372" y="70" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px]">Python</text>
        <text x="372" y="84" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8px]">Excel / IFC</text>

        {/* Open-Source vs Commercial Bar */}
        <rect x="18" y="126" width="186" height="52" rx="8" className="fill-emerald-50 dark:fill-emerald-950/30" stroke="#059669" strokeWidth="1.2" />
        <text x="111" y="146" textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-300 text-[9.5px] font-bold">
          {lang === 'fa' ? 'رایگان و متن‌باز (Open-Source)' : 'Free & Open-Source Stack'}
        </text>
        <text x="111" y="164" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px]">
          QGIS · Eclipse SUMO · Python · LibreOffice
        </text>

        <rect x="216" y="126" width="187" height="52" rx="8" className="fill-amber-50 dark:fill-amber-950/30" stroke="#007AFF" strokeWidth="1.2" />
        <text x="309" y="146" textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 text-[9.5px] font-bold">
          {lang === 'fa' ? 'تجاری / لایسنس‌دار (Commercial)' : 'Commercial / Licensed Suite'}
        </text>
        <text x="309" y="164" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px]">
          Civil 3D · OpenRoads · Vissim · ArcGIS · HCS
        </text>

        <text x="210" y="202" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-semibold">
          {lang === 'fa'
            ? 'گردش‌کار یکپارچه GIS تا BIM سه‌بعدی، شبیه‌سازی ترافیک و کنترل کیفیت داده‌محور'
            : 'Integrated Highway GIS -> 3D BIM Corridor -> Micro-Simulation & Python QA Workflow'}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_capstone_cycle') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="8 Virtual Labs and 13 Capstone Projects Engineering Cycle">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Top Row: 8 Virtual Labs */}
        <rect x="24" y="24" width="372" height="70" rx="10" className="fill-white dark:fill-[#122333]" stroke="#0284c7" strokeWidth="1.5" />
        <text x="210" y="44" textAnchor="middle" className="fill-sky-800 dark:fill-sky-300 text-[10.5px] font-bold">
          {lang === 'fa' ? '۸ آزمایشگاه مجازی تعاملی (ورودی متغیر + محدودیت علمی)' : '8 Interactive Virtual Highway & Traffic Labs'}
        </text>
        <text x="210" y="64" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[8.5px]">
          1. Geometry · 2. Traffic Flow · 3. Intersections · 4. Pavement
        </text>
        <text x="210" y="80" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[8.5px]">
          5. Materials Lab · 6. Drainage · 7. Safety EB · 8. 4-Step Network
        </text>

        {/* Connecting arrow */}
        <line x1="210" y1="94" x2="210" y2="110" stroke="#0d9488" strokeWidth="2" />
        <polygon points="205,110 215,110 210,117" fill="#0d9488" />

        {/* Bottom Row: 13 Capstone Projects */}
        <rect x="24" y="118" width="372" height="68" rx="10" className="fill-teal-50/70 dark:fill-teal-950/25" stroke="#0d9488" strokeWidth="1.5" />
        <text x="210" y="138" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[10.5px] font-bold">
          {lang === 'fa' ? '۱۳ پروژه عملی مرحله‌ای (فرض صریح داده فرضی تا گزارش نهایی)' : '13 Step-by-Step Practical Capstone Projects'}
        </text>
        <text x="210" y="156" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[8.5px]">
          2-Lane · Mountain · Signal · Roundabout · Freeway · Network · Pavement
        </text>
        <text x="210" y="172" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[8.5px]">
          Distress · Drainage · Safety · PMS Maintenance · Econ Compare · BRT
        </text>

        <text x="210" y="204" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-semibold">
          {lang === 'fa'
            ? 'چرخه یادگیری از شبیه‌ساز آزمایشگاهی تا طراحی کامل پروژه واقعی و معیار ارزیابی'
            : 'Lab Simulation Verification -> Multi-Stage Capstone Engineering Deliverables'}
        </text>
      </svg>
    );
  }

  // Default: hwy_functional_crosssection
  return (
    <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Highway Typical Cross Section">
      <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
      {/* ROW boundary */}
      <line x1="25" y1="36" x2="25" y2="178" stroke="#94a3b8" strokeDasharray="4 3" />
      <line x1="395" y1="36" x2="395" y2="178" stroke="#94a3b8" strokeDasharray="4 3" />
      {/* Travel lanes + shoulders */}
      <rect x="75" y="108" width="45" height="16" fill="#94a3b8" />
      <rect x="120" y="106" width="90" height="18" fill="#334155" />
      <rect x="210" y="106" width="90" height="18" fill="#334155" />
      <rect x="300" y="108" width="45" height="16" fill="#94a3b8" />
      <line x1="210" y1="106" x2="210" y2="124" stroke="#64B5FF" strokeWidth="2.5" strokeDasharray="3 2" />
      <text x="165" y="96" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[10px] font-bold">Lane (3.65m)</text>
      <text x="255" y="96" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[10px] font-bold">Lane (3.65m)</text>
      <text x="97" y="140" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px]">Shoulder</text>
      <text x="322" y="140" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px]">Shoulder</text>
      <text x="210" y="42" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-bold">Right-of-Way (ROW)</text>
      <text x="210" y="202" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
        {lang === 'fa' ? 'اجزای نیم‌رخ عرضی استاندارد: خط عبور، شانه، شیب عرضی و حریم راه' : 'Typical Highway Cross-Section: Travel Lanes, Shoulders & ROW'}
      </text>
    </svg>
  );
};
