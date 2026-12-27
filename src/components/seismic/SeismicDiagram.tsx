import React from 'react';
import type { LessonDiagramType } from '../../data/university_lessons_types';
import { SvgSymText } from '../lesson/TextbookMath';

interface SeismicDiagramProps {
  type: LessonDiagramType;
  params?: Record<string, number | string>;
  lang?: 'fa' | 'en';
}

export const SeismicDiagram: React.FC<SeismicDiagramProps> = ({
  type,
  params = {},
  lang = 'fa',
}) => {
  const num = (k: string, fb: number) => {
    const v = Number(params[k]);
    return Number.isFinite(v) ? v : fb;
  };

  if (type === 'seis_fault_waves') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Earthquake Fault Rupture and Seismic Waves">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Ground surface & layers */}
        <rect x="20" y="75" width="380" height="22" fill="#e2e8f0" className="dark:fill-slate-800" />
        <rect x="20" y="97" width="380" height="88" fill="#cbd5e1" fillOpacity="0.45" className="dark:fill-slate-900" />
        {/* Fault line */}
        <line x1="85" y1="185" x2="185" y2="75" stroke="#dc2626" strokeWidth="3" strokeDasharray="6 3" />
        {/* Hypocenter & Epicenter */}
        <circle cx="112" cy="155" r="7" fill="#dc2626" />
        <circle cx="112" cy="75" r="5" fill="#007AFF" />
        <line x1="112" y1="155" x2="112" y2="75" stroke="#007AFF" strokeWidth="1.5" strokeDasharray="3 3" />
        {/* Wavefronts */}
        {[35, 62, 92, 125].map((r, i) => (
          <path
            key={r}
            d={`M ${112 + r * 0.45} ${155 - r * 0.85} A ${r} ${r} 0 0 1 ${Math.min(390, 112 + r)} 155`}
            fill="none"
            stroke={i % 2 === 0 ? '#0284c7' : '#0d9488'}
            strokeWidth="1.8"
          />
        ))}
        {/* Building at surface */}
        <rect x="305" y="34" width="36" height="41" fill="#475569" rx="2" />
        <line x1="295" y1="75" x2="352" y2="75" stroke="#0f172a" strokeWidth="2.5" />
        <text x="112" y="64" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[9px] font-bold">Epicenter</text>
        <text x="165" y="162" textAnchor="start" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">Hypocenter (Focus)</text>
        <text x="252" y="116" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold">P & S Body Waves</text>
        <text x="210" y="205" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'گسل، کانون زلزله، مرکز سطحی و انتشار امواج لرزه‌ای به پی سازه' : 'Fault Plane, Hypocenter, Epicenter & Wave Propagation'}
        </text>
      </svg>
    );
  }

  if (type === 'seis_sdof_resonance') {
    const zeta = num('zeta_pct', 5);
    const omega = num('omega_exc_rads', 11);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="SDOF Oscillator and Dynamic Amplification Curve">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Left: SDOF Mass-Spring-Damper */}
        <rect x="32" y="42" width="76" height="32" rx="4" fill="#0d9488" />
        <text x="70" y="62" textAnchor="middle" className="fill-white text-[11px] font-bold">m</text>
        {/* Spring & Damper */}
        <path d="M 48 74 L 40 90 L 56 102 L 40 114 L 56 126 L 48 140" fill="none" stroke="#475569" strokeWidth="2" />
        <line x1="92" y1="74" x2="92" y2="108" stroke="#0284c7" strokeWidth="2" />
        <rect x="82" y="102" width="20" height="16" fill="none" stroke="#0284c7" strokeWidth="1.8" />
        <line x1="92" y1="118" x2="92" y2="140" stroke="#0284c7" strokeWidth="2" />
        <line x1="25" y1="140" x2="115" y2="140" stroke="#334155" strokeWidth="3" />
        <text x="36" y="114" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 text-[9px] font-bold">k</text>
        <text x="108" y="114" textAnchor="start" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold">c</text>

        {/* Right: DAF Resonance Curve */}
        <line x1="165" y1="168" x2="390" y2="168" stroke="#64748b" strokeWidth="1.6" />
        <line x1="165" y1="168" x2="165" y2="28" stroke="#64748b" strokeWidth="1.6" />
        <line x1="265" y1="30" x2="265" y2="168" stroke="#dc2626" strokeWidth="1.3" strokeDasharray="4 3" />
        <path d="M 165 135 Q 235 125 256 42 Q 265 25 274 44 Q 296 130 385 158" fill="none" stroke="#e11d48" strokeWidth="2.8" />
        <path d="M 165 135 Q 235 128 265 88 Q 295 134 385 158" fill="none" stroke="#0284c7" strokeWidth="2" strokeDasharray="5 3" />
        <text x="265" y="182" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">β = ω/ωn = 1.0</text>
        <text x="335" y="65" textAnchor="middle" className="fill-rose-600 text-[9px] font-bold">ζ = {zeta}% | ω = {omega}</text>
        <text x="210" y="205" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'مدل جرم–فنر–میراگر SDOF و منحنی تشدید بزرگنمایی دینامیکی DAF' : 'SDOF Mass-Spring-Damper Oscillator & Resonance Amplification Curve'}
        </text>
      </svg>
    );
  }

  if (type === 'seis_mdof_modes') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="2-DOF Modal Shapes">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Mode 1 */}
        <line x1="80" y1="175" x2="155" y2="175" stroke="#475569" strokeWidth="2.5" />
        <line x1="115" y1="175" x2="115" y2="45" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
        <path d="M 115 175 Q 130 120 155 45" fill="none" stroke="#0d9488" strokeWidth="3" />
        <circle cx="135" cy="110" r="5" fill="#0d9488" />
        <circle cx="155" cy="45" r="5" fill="#0d9488" />
        <text x="120" y="28" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-bold">Mode 1 (T₁)</text>

        {/* Mode 2 */}
        <line x1="255" y1="175" x2="345" y2="175" stroke="#475569" strokeWidth="2.5" />
        <line x1="300" y1="175" x2="300" y2="45" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
        <path d="M 300 175 Q 338 128 325 110 Q 305 85 268 45" fill="none" stroke="#e11d48" strokeWidth="3" />
        <circle cx="325" cy="110" r="5" fill="#e11d48" />
        <circle cx="268" cy="45" r="5" fill="#e11d48" />
        <text x="300" y="28" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[10px] font-bold">Mode 2 (T₂)</text>
        <text x="210" y="203" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'شکل مودهای طبیعی اول (هم‌فاز) و دوم (مخالف‌فاز) سازه چنددرجه آزادی' : 'Orthogonal Fundamental Mode 1 & Higher Whipping Mode 2 Shapes'}
        </text>
      </svg>
    );
  }

  if (type === 'seis_design_spectrum') {
    const Ts = num('Ts_s', 0.6);
    const Bmax = num('B_max', 2.5);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Elastic vs Design Response Spectrum">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <line x1="55" y1="175" x2="385" y2="175" stroke="#64748b" strokeWidth="1.6" />
        <line x1="55" y1="175" x2="55" y2="25" stroke="#64748b" strokeWidth="1.6" />
        {/* Elastic spectrum B */}
        <path d="M 55 128 L 95 45 L 185 45 Q 255 92 370 142" fill="none" stroke="#e11d48" strokeWidth="2.8" />
        {/* Reduced design spectrum C = A*B*I/R */}
        <path d="M 55 156 L 95 118 L 185 118 Q 255 138 370 158" fill="none" stroke="#0d9488" strokeWidth="2.5" strokeDasharray="6 3" />
        <line x1="95" y1="45" x2="95" y2="175" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="185" y1="45" x2="185" y2="175" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
        <text x="95" y="189" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px]">T₀</text>
        <text x="185" y="189" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px]">Ts={Ts}s</text>
        <text x="140" y="38" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">Elastic Bmax={Bmax}</text>
        <text x="270" y="112" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">Design Reduced (÷ R)</text>
        <text x="215" y="207" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'طیف بازتاب الاستیک استاندارد و طیف طرح کاهش‌یافته با ضریب رفتار R' : 'Elastic Amplification Spectrum B(T) vs. R-Reduced Design Spectrum'}
        </text>
      </svg>
    );
  }

  if (type === 'seis_ductility_pushover') {
    const Vy = num('Vy_kN', 2800);
    const Ve = num('Ve_el_kN', 9200);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Ductility Pushover and Force Reduction R">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <line x1="55" y1="175" x2="380" y2="175" stroke="#64748b" strokeWidth="1.6" />
        <line x1="55" y1="175" x2="55" y2="25" stroke="#64748b" strokeWidth="1.6" />
        {/* Elastic projection line */}
        <line x1="55" y1="175" x2="295" y2="35" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 4" />
        {/* Bilinear elastoplastic pushover curve */}
        <path d="M 55 175 L 125 112 L 325 106" fill="none" stroke="#0d9488" strokeWidth="3.2" />
        {/* Vertical lines delta_y and delta_u */}
        <line x1="125" y1="112" x2="125" y2="175" stroke="#0284c7" strokeWidth="1.3" strokeDasharray="3 3" />
        <line x1="325" y1="106" x2="325" y2="175" stroke="#dc2626" strokeWidth="1.3" strokeDasharray="3 3" />
        {/* R arrow */}
        <line x1="355" y1="35" x2="355" y2="108" stroke="#e11d48" strokeWidth="2" />
        <text x="362" y="74" textAnchor="start" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">R = Ve/Vd</text>
        <text x="275" y="34" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 text-[9px]">Ve = {Ve} kN</text>
        <text x="108" y="106" textAnchor="end" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">Vy = {Vy}</text>
        <text x="125" y="189" textAnchor="middle" className="fill-sky-700 text-[9px]">δy</text>
        <text x="325" y="189" textAnchor="middle" className="fill-rose-700 text-[9px]">δu (μ = δu/δy)</text>
        <text x="215" y="207" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'منحنی پوش‌اور الاستوپلاستیک، شکل‌پذیری μ و کاهش نیروی زلزله R' : 'Inelastic Pushover Envelope: Ductility μ = δu/δy & Reduction Factor R'}
        </text>
      </svg>
    );
  }

  if (type === 'seis_torsion_plan') {
    const B = num('B_plan_m', 24);
    const e = num('e_inherent_m', 1.8);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Plan Eccentricity and Seismic Torsion">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Floor slab plan */}
        <rect x="90" y="45" width="240" height="120" rx="4" fill="#cbd5e1" fillOpacity="0.45" stroke="#334155" strokeWidth="2" />
        {/* CM and CR */}
        <circle cx="190" cy="105" r="6" fill="#0284c7" />
        <circle cx="242" cy="105" r="6" fill="#dc2626" />
        <line x1="190" y1="105" x2="242" y2="105" stroke="#007AFF" strokeWidth="2.5" />
        {/* Story shear arrow */}
        <line x1="190" y1="22" x2="190" y2="42" stroke="#0d9488" strokeWidth="3" />
        <polygon points="190,45 184,35 196,35" fill="#0d9488" />
        {/* Rotation arc around CR */}
        <path d="M 272 80 A 35 35 0 0 1 272 130" fill="none" stroke="#dc2626" strokeWidth="2.2" />
        <text x="190" y="18" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold"><SvgSymText text="V_story at CM" /></text>
        <text x="190" y="124" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold">CM</text>
        <text x="242" y="124" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">CR</text>
        <text x="216" y="96" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[9px] font-bold">e={e}m</text>
        <text x="210" y="205" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? `خروج از مرکزیت بین مرکز جرم (CM) و مرکز سختی (CR) در پلان B = ${B} m` : `Center of Mass (CM) vs. Center of Rigidity (CR) Torsion (B = ${B} m)`}
        </text>
      </svg>
    );
  }

  if (type === 'seis_base_isolation') {
    const Qy = num('Qy_kN', 420);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Base Isolation Bilinear Hysteresis">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Left: Isolated building */}
        <rect x="35" y="40" width="90" height="100" fill="#334155" rx="3" />
        {/* LRB bearings */}
        <rect x="42" y="142" width="22" height="14" fill="#007AFF" stroke="#1e293b" strokeWidth="1.5" />
        <rect x="96" y="142" width="22" height="14" fill="#007AFF" stroke="#1e293b" strokeWidth="1.5" />
        <line x1="25" y1="158" x2="135" y2="158" stroke="#0f172a" strokeWidth="3" />
        <text x="80" y="94" textAnchor="middle" className="fill-white text-[10px] font-bold">Rigid Superstructure</text>
        <text x="80" y="176" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[9px] font-bold">LRB Isolators</text>

        {/* Right: Bilinear Hysteresis Loop */}
        <line x1="175" y1="105" x2="385" y2="105" stroke="#94a3b8" strokeWidth="1.2" />
        <line x1="280" y1="30" x2="280" y2="178" stroke="#94a3b8" strokeWidth="1.2" />
        <polygon points="195,148 215,92 365,62 345,118" fill="#0d9488" fillOpacity="0.18" stroke="#0d9488" strokeWidth="2.5" />
        <circle cx="280" cy="78" r="4" fill="#dc2626" />
        <text x="292" y="75" textAnchor="start" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">Qy={Qy} kN</text>
        <text x="280" y="140" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">Area = ED / cycle</text>
        <text x="210" y="205" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'جداسازی پایه لرزه‌ای و حلقه هیسترزیس دوخطی اتلاف انرژی (LRB)' : 'Seismic Base Isolation & Bilinear Hysteretic Energy Dissipation Loop'}
        </text>
      </svg>
    );
  }

  // seis_capacity_design
  return (
    <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Capacity Design Strong-Column Weak-Beam Mechanism">
      <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
      {/* 2-bay frame */}
      <line x1="75" y1="168" x2="75" y2="42" stroke="#1e293b" strokeWidth="5" />
      <line x1="210" y1="168" x2="210" y2="42" stroke="#1e293b" strokeWidth="5" />
      <line x1="345" y1="168" x2="345" y2="42" stroke="#1e293b" strokeWidth="5" />
      <line x1="75" y1="42" x2="345" y2="42" stroke="#0284c7" strokeWidth="3.5" />
      <line x1="75" y1="105" x2="345" y2="105" stroke="#0284c7" strokeWidth="3.5" />
      {/* Plastic hinges in beam ends & column bases */}
      {[90, 195, 225, 330].map((hx) => (
        <React.Fragment key={hx}>
          <circle cx={hx} cy="42" r="5.5" fill="#dc2626" />
          <circle cx={hx} cy="105" r="5.5" fill="#dc2626" />
        </React.Fragment>
      ))}
      {[75, 210, 345].map((cx) => (
        <circle key={cx} cx={cx} cy="162" r="5.5" fill="#007AFF" />
      ))}
      <text x="210" y="25" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[10px] font-bold">
        Beam Plastic Hinges (SCWB: ΣMc ≥ 1.2 ΣMb)
      </text>
      <text x="210" y="202" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
        {lang === 'fa' ? 'مکانیسم طراحی بر مبنای ظرفیت: ستون قوی–تیر ضعیف و مفاصل پلاستیک تیرها' : 'Strong-Column Weak-Beam Sway Mechanism & Ductile Beam Plastic Hinges'}
      </text>
    </svg>
  );
};
