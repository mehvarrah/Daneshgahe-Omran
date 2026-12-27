import React from 'react';
import type { LessonDiagramType } from '../../data/university_lessons_types';

interface SteelDiagramProps {
  type: LessonDiagramType;
  params?: Record<string, number | string>;
  lang?: 'fa' | 'en';
}

export const SteelDiagram: React.FC<SteelDiagramProps> = ({
  type,
  params = {},
  lang = 'fa',
}) => {
  const num = (k: string, fb: number) => {
    const v = Number(params[k]);
    return Number.isFinite(v) ? v : fb;
  };

  if (type === 'steel_stress_curve') {
    const Fy = num('Fy_MPa', 240);
    const Fu = num('Fu_MPa', 370);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Structural Steel Stress Strain Curve">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        {/* Axes */}
        <line x1="55" y1="180" x2="385" y2="180" stroke="#647783" strokeWidth="1.8" />
        <line x1="55" y1="180" x2="55" y2="25" stroke="#647783" strokeWidth="1.8" />
        {/* Curve */}
        <path
          d="M 55 180 L 92 92 L 145 92 Q 210 52 275 48 Q 335 48 365 78"
          fill="none"
          stroke="#173B59"
          strokeWidth="3"
        />
        <line x1="55" y1="92" x2="145" y2="92" stroke="#007AFF" strokeWidth="1.4" strokeDasharray="4 3" />
        <line x1="55" y1="48" x2="275" y2="48" stroke="#B91C1C" strokeWidth="1.3" strokeDasharray="4 3" />
        <circle cx="92" cy="92" r="4.5" fill="#007AFF" />
        <circle cx="275" cy="48" r="4.5" fill="#B91C1C" />
        <circle cx="365" cy="78" r="4" fill="#647783" />
        <text x="48" y="95" textAnchor="end" className="fill-[#173B59] dark:fill-[#64B5FF] text-[9px] font-bold">Fy={Fy}</text>
        <text x="48" y="51" textAnchor="end" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">Fu={Fu}</text>
        <text x="118" y="84" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9px]">Yield Plateau</text>
        <text x="215" y="42" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9px]">Strain Hardening</text>
        <text x="345" y="96" textAnchor="middle" className="fill-[#007AFF] text-[9px] font-semibold">Necking</text>
        <text x="220" y="204" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa' ? 'منحنی تنش–کرنش فولاد ساختمانی (E = 200 GPa و شکل‌پذیری بالا)' : 'Structural Steel Stress–Strain Curve (Elastic, Yield Plateau, Hardening)'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_frame_anatomy_loadpath') {
    return (
      <svg viewBox="0 0 460 245" className="w-full h-auto" role="img" aria-label="Steel Frame Anatomy and Gravity/Lateral Load Path">
        <rect x="0" y="0" width="460" height="245" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        {/* Gravity Load Arrows */}
        {[90, 145, 200, 255, 310].map((x) => (
          <g key={`gl-${x}`}>
            <line x1={x} y1="18" x2={x} y2="38" stroke="#007AFF" strokeWidth="2.2" />
            <polygon points={`${x},43 ${x - 4},35 ${x + 4},35`} fill="#007AFF" />
          </g>
        ))}
        {/* Lateral Wind/Seismic Force Arrow */}
        <line x1="16" y1="54" x2="54" y2="54" stroke="#B91C1C" strokeWidth="2.6" />
        <polygon points="60,54 50,49 50,59" fill="#B91C1C" />
        <text x="36" y="45" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">V (Wind/EQ)</text>

        {/* Roof deck / slab */}
        <rect x="65" y="46" width="270" height="9" rx="2" fill="#647783" fillOpacity="0.45" stroke="#173B59" strokeWidth="1.2" />
        {/* Floor slab */}
        <rect x="65" y="114" width="270" height="9" rx="2" fill="#647783" fillOpacity="0.45" stroke="#173B59" strokeWidth="1.2" />

        {/* Columns */}
        {[75, 200, 325].map((x) => (
          <rect key={`sc-${x}`} x={x - 5} y="55" width="10" height="135" fill="#173B59" />
        ))}
        {/* Primary Girders */}
        <rect x="80" y="55" width="240" height="7" fill="#173B59" />
        <rect x="80" y="123" width="240" height="8" fill="#173B59" />
        {/* Braces in right bay */}
        <line x1="205" y1="190" x2="262" y2="131" stroke="#007AFF" strokeWidth="3.2" />
        <line x1="320" y1="190" x2="262" y2="131" stroke="#007AFF" strokeWidth="3.2" />
        <line x1="205" y1="123" x2="262" y2="62" stroke="#007AFF" strokeWidth="3.2" />
        <line x1="320" y1="123" x2="262" y2="62" stroke="#007AFF" strokeWidth="3.2" />
        {/* Moment connection highlights in left bay */}
        <circle cx="80" cy="127" r="7" fill="#007AFF" fillOpacity="0.35" stroke="#007AFF" strokeWidth="2" />
        <circle cx="195" cy="127" r="7" fill="#007AFF" fillOpacity="0.35" stroke="#007AFF" strokeWidth="2" />

        {/* Base plates & concrete footings */}
        {[75, 200, 325].map((x) => (
          <g key={`bp-${x}`}>
            <rect x={x - 14} y="190" width="28" height="6" fill="#007AFF" stroke="#173B59" strokeWidth="1.2" />
            <rect x={x - 24} y="196" width="48" height="14" rx="2" fill="#647783" fillOpacity="0.35" stroke="#647783" strokeWidth="1.4" />
          </g>
        ))}

        {/* Right Load-Path Callout Box */}
        <rect x="348" y="40" width="102" height="168" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.35" />
        <text x="399" y="58" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[9px] font-bold">Load Path</text>
        {[
          { y: 78, txt: '1. Deck / Purlin' },
          { y: 102, txt: '2. Joist -> Girder' },
          { y: 126, txt: '3. Joint / Brace' },
          { y: 150, txt: '4. Column (C1)' },
          { y: 174, txt: '5. Base Plate' },
          { y: 196, txt: '6. Footing -> Soil' },
        ].map((item) => (
          <text key={item.y} x="399" y={item.y} textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-semibold">
            {item.txt}
          </text>
        ))}

        <text x="137" y="146" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[8.5px] font-bold">Moment Bay (G1)</text>
        <text x="262" y="182" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8.5px] font-bold">Braced Bay (CBF)</text>
        <text x="230" y="232" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa'
            ? 'کالبدشکافی اسکلت فولادی و مسیر انتقال بارهای ثقلی و جانبی از عرشه تا صفحه‌ستون و پی'
            : 'Steel Frame Anatomy & Gravity/Lateral Load Path from Deck to Base Plate & Footing'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_temp_charpy_curve') {
    return (
      <svg viewBox="0 0 460 230" className="w-full h-auto" role="img" aria-label="Steel Fire Reduction and Charpy V-Notch DBTT Curve">
        <rect x="0" y="0" width="460" height="230" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />

        {/* Left Panel: Elevated Temperature EN 1993-1-2 */}
        <rect x="14" y="16" width="210" height="178" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.25" />
        <text x="119" y="33" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[9.5px] font-bold">Fire Softening (EN 1993-1-2)</text>
        <line x1="42" y1="165" x2="208" y2="165" stroke="#647783" strokeWidth="1.3" />
        <line x1="42" y1="165" x2="42" y2="48" stroke="#647783" strokeWidth="1.3" />
        {/* ky curve */}
        <path d="M 42 54 L 106 54 L 124 78 L 144 113 L 166 140 L 204 160" fill="none" stroke="#173B59" strokeWidth="2.6" />
        {/* kE curve */}
        <path d="M 42 54 L 58 54 L 106 88 L 124 98 L 144 131 L 204 160" fill="none" stroke="#007AFF" strokeWidth="2.2" strokeDasharray="4 2" />
        {/* 550°C vertical line */}
        <line x1="134" y1="48" x2="134" y2="165" stroke="#B91C1C" strokeWidth="1.2" strokeDasharray="3 3" />
        <text x="134" y="178" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[8.5px] font-bold">550°C</text>
        <text x="72" y="48" textAnchor="middle" className="fill-[#173B59] dark:fill-sky-300 text-[8.5px] font-bold">ky,θ</text>
        <text x="88" y="106" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8.5px] font-bold">kE,θ</text>
        <text x="37" y="58" textAnchor="end" className="fill-[#647783] text-[8px] font-mono">1.0</text>
        <text x="37" y="112" textAnchor="end" className="fill-[#647783] text-[8px] font-mono">0.5</text>

        {/* Right Panel: Charpy V-Notch DBTT */}
        <rect x="236" y="16" width="210" height="178" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.25" />
        <text x="341" y="33" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[9.5px] font-bold">Charpy V-Notch (DBTT)</text>
        <line x1="264" y1="165" x2="430" y2="165" stroke="#647783" strokeWidth="1.3" />
        <line x1="264" y1="165" x2="264" y2="48" stroke="#647783" strokeWidth="1.3" />
        {/* S-shaped transition curve */}
        <path d="M 268 156 C 305 155, 325 148, 344 108 C 362 68, 382 58, 426 56" fill="none" stroke="#173B59" strokeWidth="2.8" />
        <rect x="324" y="48" width="40" height="117" fill="#007AFF" fillOpacity="0.16" />
        <text x="295" y="145" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[8.5px] font-bold">Brittle</text>
        <text x="344" y="178" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8.5px] font-bold">DBTT Zone</text>
        <text x="398" y="72" textAnchor="middle" className="fill-[#173B59] dark:fill-sky-300 text-[8.5px] font-bold">Ductile Shelf</text>

        <text x="230" y="216" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa'
            ? 'چپ: افت مقاومت و سختی فولاد در حریق (۵۵۰°C بحرانی) · راست: گذار شکست نرم به ترد در آزمون شارپی (DBTT)'
            : 'Left: Fire Strength/Stiffness Drop (550°C Critical) · Right: Charpy V-Notch Ductile-to-Brittle Transition'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_section_plastic_compactness') {
    return (
      <svg viewBox="0 0 460 230" className="w-full h-auto" role="img" aria-label="Steel I-Section Dimensions, Plastic Stress Block and Local Buckling Limits">
        <rect x="0" y="0" width="460" height="230" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        {/* Left: Dimensioned I-Section */}
        <rect x="14" y="16" width="136" height="176" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.25" />
        <text x="82" y="33" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[9.5px] font-bold">I / H Section</text>
        <rect x="44" y="48" width="76" height="12" fill="#173B59" />
        <rect x="44" y="156" width="76" height="12" fill="#173B59" />
        <rect x="77" y="60" width="10" height="96" fill="#173B59" />
        <line x1="28" y1="108" x2="136" y2="108" stroke="#007AFF" strokeWidth="1.2" strokeDasharray="3 2" />
        <text x="82" y="44" textAnchor="middle" className="fill-[#647783] text-[8.5px] font-mono font-bold">bf</text>
        <text x="36" y="111" textAnchor="end" className="fill-[#647783] text-[8.5px] font-mono font-bold">d</text>
        <text x="124" y="57" className="fill-[#0066D6] text-[8px] font-mono font-bold">tf</text>
        <text x="91" y="96" className="fill-[#173B59] dark:fill-sky-300 text-[8px] font-mono font-bold">tw</text>
        <text x="82" y="183" textAnchor="middle" className="fill-[#647783] text-[8px] font-mono">λf=bf/2tf · λw=h/tw</text>

        {/* Middle: Elastic vs Plastic Stress */}
        <rect x="160" y="16" width="142" height="176" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.25" />
        <text x="231" y="33" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[9.5px] font-bold">My (S) → Mp (Z)</text>
        {/* Elastic triangle */}
        <line x1="196" y1="52" x2="196" y2="162" stroke="#647783" strokeWidth="1.2" />
        <polygon points="196,107 174,52 196,52" fill="#173B59" fillOpacity="0.28" stroke="#173B59" strokeWidth="1.4" />
        <polygon points="196,107 218,162 196,162" fill="#007AFF" fillOpacity="0.32" stroke="#007AFF" strokeWidth="1.4" />
        <text x="196" y="178" textAnchor="middle" className="fill-[#647783] text-[8.5px] font-bold">Elastic</text>
        {/* Plastic rectangle */}
        <line x1="266" y1="52" x2="266" y2="162" stroke="#647783" strokeWidth="1.2" />
        <rect x="244" y="52" width="22" height="55" fill="#173B59" fillOpacity="0.3" stroke="#173B59" strokeWidth="1.4" />
        <rect x="266" y="107" width="22" height="55" fill="#007AFF" fillOpacity="0.35" stroke="#007AFF" strokeWidth="1.4" />
        <text x="266" y="178" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8.5px] font-bold">Plastic</text>

        {/* Right: Compactness Zones */}
        <rect x="312" y="16" width="134" height="176" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.25" />
        <text x="379" y="33" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[9.5px] font-bold">AISC Table B4.1b</text>
        <line x1="326" y1="158" x2="436" y2="158" stroke="#647783" strokeWidth="1.3" />
        <line x1="326" y1="158" x2="326" y2="48" stroke="#647783" strokeWidth="1.3" />
        <path d="M 326 62 L 364 62 L 402 104 Q 420 128 434 140" fill="none" stroke="#173B59" strokeWidth="2.6" />
        <line x1="364" y1="48" x2="364" y2="158" stroke="#007AFF" strokeWidth="1.3" strokeDasharray="3 2" />
        <line x1="402" y1="48" x2="402" y2="158" stroke="#B91C1C" strokeWidth="1.3" strokeDasharray="3 2" />
        <text x="345" y="56" textAnchor="middle" className="fill-[#173B59] dark:fill-sky-300 text-[8px] font-bold">Mp</text>
        <text x="364" y="172" textAnchor="middle" className="fill-[#0066D6] text-[8.5px] font-mono font-bold">λp</text>
        <text x="402" y="172" textAnchor="middle" className="fill-rose-700 text-[8.5px] font-mono font-bold">λr</text>

        <text x="230" y="216" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa'
            ? 'هندسه مقطع، تبدیل توزیع تنش الاستیک (My) به پلاستیک (Mp) و مرزهای فشردگی (λp و λr)'
            : 'Cross-Section Geometry, Elastic-to-Plastic Stress Block (My -> Mp) & Compactness Limits (λp, λr)'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_lrfd_asd_reliability') {
    return (
      <svg viewBox="0 0 460 230" className="w-full h-auto" role="img" aria-label="Probabilistic Load vs Resistance Reliability Beta and LRFD vs ASD">
        <rect x="0" y="0" width="460" height="230" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        {/* Left: Load Q vs Resistance R PDFs */}
        <rect x="14" y="16" width="212" height="176" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.25" />
        <text x="120" y="33" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[9.5px] font-bold">Reliability Index β (Q vs R)</text>
        <line x1="26" y1="164" x2="214" y2="164" stroke="#647783" strokeWidth="1.3" />
        {/* Load Q bell */}
        <path d="M 32 164 C 54 164, 62 66, 82 66 C 102 66, 110 164, 134 164" fill="#007AFF" fillOpacity="0.22" stroke="#007AFF" strokeWidth="2.2" />
        {/* Resistance R bell */}
        <path d="M 106 164 C 130 164, 140 58, 162 58 C 184 58, 192 164, 210 164" fill="#173B59" fillOpacity="0.2" stroke="#173B59" strokeWidth="2.4" />
        {/* Overlap tail highlight */}
        <path d="M 108 164 Q 120 138 132 164 Z" fill="#B91C1C" fillOpacity="0.55" />
        <text x="82" y="56" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8.5px] font-bold">Load Q</text>
        <text x="162" y="50" textAnchor="middle" className="fill-[#173B59] dark:fill-sky-300 text-[8.5px] font-bold">Resistance R</text>
        <text x="120" y="180" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[8px] font-bold">Pf (R &lt; Q) · Target β ≈ 3.0</text>

        {/* Right: LRFD vs ASD */}
        <rect x="236" y="16" width="210" height="176" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.25" />
        <text x="341" y="33" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[9.5px] font-bold">LRFD vs ASD Formats</text>
        <rect x="252" y="50" width="178" height="52" rx="6" fill="#173B59" fillOpacity="0.1" stroke="#173B59" strokeWidth="1.3" />
        <text x="341" y="69" textAnchor="middle" className="fill-[#173B59] dark:fill-sky-300 text-[9.5px] font-extrabold">LRFD: Σ γi Qi ≤ φ Rn</text>
        <text x="341" y="88" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-mono">1.2D + 1.6L ≤ 0.90 Rn</text>

        <rect x="252" y="114" width="178" height="52" rx="6" fill="#007AFF" fillOpacity="0.14" stroke="#007AFF" strokeWidth="1.3" />
        <text x="341" y="133" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[9.5px] font-extrabold">ASD: Σ Qi ≤ Rn / Ω</text>
        <text x="341" y="152" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-mono">D + L ≤ Rn / 1.67 (Ω = 1.5/φ)</text>

        <text x="230" y="216" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa'
            ? 'چپ: توزیع آماری بار (Q) و مقاومت (R) و شاخص اطمینان β · راست: ساختار ایمنی LRFD در برابر ASD'
            : 'Left: Probabilistic Load (Q) vs Resistance (R) & Reliability Index β · Right: LRFD vs ASD Formats'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_tension_block') {
    const nBolts = num('n_bolts_sec', 2);
    const dBolt = num('d_bolt_mm', 20);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Bolted Steel Tension Member & Block Shear">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        {/* Tension plate */}
        <rect x="55" y="55" width="290" height="100" rx="4" fill="#CBD5E1" stroke="#173B59" strokeWidth="2" />
        {/* Block shear U-zone highlight */}
        <rect x="225" y="75" width="120" height="60" fill="#007AFF" fillOpacity="0.22" stroke="#007AFF" strokeWidth="2" strokeDasharray="5 3" />
        {/* Bolts */}
        {[245, 295].map((cx) =>
          [85, 125].map((cy) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="7" fill="#173B59" stroke="#0F273B" strokeWidth="1.5" />
          ))
        )}
        {/* Tension pull arrows */}
        <line x1="15" y1="105" x2="52" y2="105" stroke="#007AFF" strokeWidth="3" />
        <polygon points="12,105 22,99 22,111" fill="#007AFF" />
        <line x1="348" y1="105" x2="395" y2="105" stroke="#007AFF" strokeWidth="3" />
        <polygon points="402,105 390,99 390,111" fill="#007AFF" />
        <text x="32" y="92" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[10px] font-bold">Tu</text>
        <text x="145" y="108" textAnchor="middle" className="fill-[#173B59] text-[10px] font-semibold">Gross Ag | {nBolts}×M{dBolt} Holes</text>
        <text x="285" y="46" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[9px] font-bold">Block Shear Planes (Anv + Ant)</text>
        <text x="210" y="198" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa' ? 'صفحات گسیختگی مقطع خالص و برش بلوکی در عضو کششی' : 'Net Section Rupture & Block Shear Planes in Bolted Tension Plate'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_column_buckling') {
    const KL = num('KL_m', 4.2);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="AISC Column Buckling Curve">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        <line x1="55" y1="175" x2="380" y2="175" stroke="#647783" strokeWidth="1.6" />
        <line x1="55" y1="175" x2="55" y2="28" stroke="#647783" strokeWidth="1.6" />
        {/* Euler curve (dashed) */}
        <path d="M 135 32 Q 190 115 370 162" fill="none" stroke="#94A8B6" strokeWidth="1.8" strokeDasharray="5 4" />
        {/* AISC Fcr curve */}
        <path d="M 55 46 Q 145 55 210 108 T 370 164" fill="none" stroke="#173B59" strokeWidth="3" />
        {/* Transition marker 4.71*sqrt(E/Fy) */}
        <line x1="210" y1="35" x2="210" y2="175" stroke="#007AFF" strokeWidth="1.6" strokeDasharray="4 3" />
        <circle cx="210" cy="108" r="4.5" fill="#007AFF" />
        <text x="210" y="30" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[9px] font-bold">4.71√(E/Fy)</text>
        <text x="125" y="75" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9px] font-bold">Inelastic 0.658^(Fy/Fe)</text>
        <text x="305" y="130" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9px] font-bold">Elastic 0.877 Fe</text>
        <text x="215" y="200" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa' ? `منحنی کمانش غیرالاستیک و الاستیک ستون (KL = ${KL.toFixed(1)} m)` : `AISC Column Buckling Curve Fcr vs. KL/r (KL = ${KL.toFixed(1)} m)`}
        </text>
      </svg>
    );
  }

  if (type === 'steel_beam_ltb') {
    const Lb = num('Lb_m', 4.0);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Lateral-Torsional Buckling Curve">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        <line x1="55" y1="175" x2="380" y2="175" stroke="#647783" strokeWidth="1.6" />
        <line x1="55" y1="175" x2="55" y2="28" stroke="#647783" strokeWidth="1.6" />
        {/* Zone 1, 2, 3 */}
        <path d="M 55 48 L 135 48 L 255 112 Q 315 142 370 158" fill="none" stroke="#173B59" strokeWidth="3" />
        <line x1="135" y1="35" x2="135" y2="175" stroke="#007AFF" strokeWidth="1.5" strokeDasharray="4 3" />
        <line x1="255" y1="35" x2="255" y2="175" stroke="#647783" strokeWidth="1.4" strokeDasharray="4 3" />
        <text x="95" y="40" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9px] font-bold">Zone 1: Mp</text>
        <text x="195" y="72" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[9px] font-bold">Zone 2: Inelastic</text>
        <text x="315" y="122" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9px] font-bold">Zone 3: Elastic</text>
        <text x="135" y="189" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[9px] font-bold">Lp</text>
        <text x="255" y="189" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9px] font-bold">Lr</text>
        <text x="215" y="208" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa' ? `مقاومت خمش در برابر طول مهارنشده جانبی Lb = ${Lb.toFixed(1)} m` : `Beam Flexural Resistance vs. Unbraced Length (Lb = ${Lb.toFixed(1)} m)`}
        </text>
      </svg>
    );
  }

  if (type === 'steel_plate_girder') {
    const hw = num('hw_mm', 1100);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Plate Girder Web Stiffeners and Composite Column">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        {/* Elevation of Plate Girder */}
        <rect x="25" y="45" width="225" height="12" fill="#173B59" />
        <rect x="25" y="155" width="225" height="12" fill="#173B59" />
        <rect x="25" y="57" width="225" height="98" fill="#CBD5E1" fillOpacity="0.6" stroke="#647783" strokeWidth="1.5" />
        {/* Vertical Stiffeners */}
        {[30, 100, 170, 240].map((x) => (
          <rect key={x} x={x} y="57" width="6" height="98" fill="#173B59" />
        ))}
        {/* Tension field diagonal */}
        <line x1="106" y1="57" x2="170" y2="155" stroke="#007AFF" strokeWidth="3.2" strokeDasharray="6 3" />
        <text x="138" y="34" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[10px] font-bold">Plate Girder (hw = {hw.toFixed(0)} mm)</text>
        {/* Composite column section on right */}
        <rect x="290" y="50" width="100" height="110" rx="6" fill="#647783" fillOpacity="0.25" stroke="#647783" strokeWidth="2" />
        {/* Embedded W-shape */}
        <path d="M 315 70 H 365 V 80 H 345 V 130 H 365 V 140 H 315 V 130 H 335 V 80 H 315 Z" fill="#173B59" />
        <text x="340" y="34" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[10px] font-bold">Composite Col</text>
        <text x="210" y="200" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa' ? 'تیرورق با سخت‌کننده عرضی (میدان کششی) و مقطع ستون مرکب' : 'Stiffened Plate Girder Tension-Field Web & Encased Composite Column'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_bolted_conn') {
    const n = num('N_bolts_tot', 4);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="High Strength Bolted Splice Connection">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        {/* Main plate 1 & 2 */}
        <rect x="35" y="75" width="170" height="58" fill="#CBD5E1" stroke="#647783" strokeWidth="1.8" />
        <rect x="215" y="75" width="170" height="58" fill="#CBD5E1" stroke="#647783" strokeWidth="1.8" />
        {/* Splice plates top & bottom */}
        <rect x="115" y="55" width="190" height="20" fill="#647783" stroke="#173B59" strokeWidth="1.5" />
        <rect x="115" y="133" width="190" height="20" fill="#647783" stroke="#173B59" strokeWidth="1.5" />
        {/* Bolts passing through */}
        {[145, 185, 235, 275].map((x) => (
          <g key={x}>
            <rect x={x - 5} y="48" width="10" height="112" fill="#007AFF" rx="2" />
            <rect x={x - 9} y="44" width="18" height="8" fill="#173B59" rx="1" />
            <rect x={x - 9} y="156" width="18" height="8" fill="#173B59" rx="1" />
          </g>
        ))}
        <text x="210" y="30" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[10px] font-bold">
          Double-Shear Splice · {n} High-Strength Bolts
        </text>
        <text x="210" y="198" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa' ? 'برش دوصفحه‌ای پیچ‌های پرمقاومت و توزیع تنش اتکایی/لهیدگی' : 'High-Strength Bolted Double-Shear Splice & Plate Bearing Zone'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_welded_conn') {
    const w = num('w_weld_mm', 8);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Fillet Weld Leg and Effective Throat">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        {/* Base plate */}
        <rect x="55" y="140" width="310" height="32" fill="#647783" fillOpacity="0.45" stroke="#173B59" strokeWidth="1.8" />
        {/* Vertical stem plate */}
        <rect x="175" y="35" width="40" height="105" fill="#CBD5E1" stroke="#173B59" strokeWidth="1.8" />
        {/* Left & right 45-degree fillet welds */}
        <polygon points="175,140 175,85 120,140" fill="#007AFF" fillOpacity="0.9" stroke="#0066D6" strokeWidth="1.8" />
        <polygon points="215,140 215,85 270,140" fill="#007AFF" fillOpacity="0.9" stroke="#0066D6" strokeWidth="1.8" />
        {/* Effective throat line */}
        <line x1="215" y1="140" x2="242.5" y2="112.5" stroke="#173B59" strokeWidth="2.4" strokeDasharray="3 2" />
        <text x="275" y="102" textAnchor="start" className="fill-[#173B59] dark:fill-[#64B5FF] text-[10px] font-bold">te = 0.707 w = {(0.707 * w).toFixed(1)} mm</text>
        <text x="115" y="128" textAnchor="end" className="fill-[#647783] dark:fill-slate-300 text-[10px] font-bold">w = {w} mm</text>
        <text x="210" y="200" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa' ? 'هندسه ساق جوش (w) و صفحه گسيختگی گلوی مؤثر ۴۵ درجه (t_e)' : '45° Fillet Weld Leg Size w & Effective Shear Throat te = 0.707 w'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_beam_column_pm') {
    return (
      <svg viewBox="0 0 460 245" className="w-full h-auto" role="img" aria-label="AISC H1-1 Beam-Column P-M Interaction and Second-Order P-delta vs P-Delta">
        <rect x="0" y="0" width="460" height="245" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        {/* Left Panel: Bilinear AISC H1-1a / H1-1b Interaction Envelope */}
        <text x="128" y="24" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[10px] font-bold">
          AISC H1-1a / H1-1b Interaction
        </text>
        {/* Axes: Origin at (44, 192), X to 212 (length 168), Y to 42 (length 150) */}
        <line x1="44" y1="192" x2="218" y2="192" stroke="#647783" strokeWidth="1.6" />
        <line x1="44" y1="192" x2="44" y2="38" stroke="#647783" strokeWidth="1.6" />
        {/* Safe Envelope Polygon: (0,0)->(0,1.0)->(0.9,0.2)->(1.0,0) */}
        {/* x(m) = 44 + m*155, y(p) = 192 - p*142 */}
        <polygon
          points="44,192 44,50 183.5,163.6 199,192"
          fill="#173B59"
          fillOpacity="0.14"
          stroke="#173B59"
          strokeWidth="2.4"
        />
        {/* Transition dashed line p = 0.20 */}
        <line x1="44" y1="163.6" x2="183.5" y2="163.6" stroke="#007AFF" strokeWidth="1.4" strokeDasharray="4 3" />
        <circle cx="183.5" cy="163.6" r="4" fill="#007AFF" />
        {/* Sample operating point (m=0.55, p=0.40 -> H1-1a = 0.889) */}
        <circle cx="129" cy="135" r="4.5" fill="#007AFF" stroke="#173B59" strokeWidth="1.5" />
        <text x="129" y="126" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[8.5px] font-bold">
          (0.55, 0.40) OK
        </text>
        <text x="38" y="53" textAnchor="end" className="fill-[#173B59] dark:fill-slate-200 text-[8.5px] font-bold">1.0</text>
        <text x="38" y="166" textAnchor="end" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8.5px] font-bold">0.2</text>
        <text x="199" y="206" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[8.5px] font-bold">1.0</text>
        <text x="128" y="207" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[8.5px] font-semibold">
          Mrx/Mcx + Mry/Mcy
        </text>
        <text x="18" y="118" textAnchor="middle" transform="rotate(-90 18 118)" className="fill-[#647783] dark:fill-[#94A8B6] text-[8.5px] font-semibold">
          Pr / Pc
        </text>
        <text x="115" y="96" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[8.5px] font-bold">H1-1a (Pr/Pc ≥ 0.2)</text>
        <text x="148" y="182" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8px] font-bold">H1-1b</text>

        {/* Divider */}
        <line x1="238" y1="22" x2="238" y2="212" stroke="#647783" strokeOpacity="0.3" strokeDasharray="3 3" />

        {/* Right Panel: P-delta (B1) vs P-Delta (B2) */}
        <text x="348" y="24" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[10px] font-bold">
          P–δ (B1) vs. P–Δ (B2)
        </text>
        {/* P-delta braced column */}
        <line x1="286" y1="54" x2="286" y2="184" stroke="#647783" strokeWidth="1.2" strokeDasharray="3 3" />
        <path d="M 286 54 Q 308 119 286 184" fill="none" stroke="#173B59" strokeWidth="3" />
        <line x1="286" y1="119" x2="297" y2="119" stroke="#007AFF" strokeWidth="1.8" />
        <text x="307" y="122" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8.5px] font-bold">δ</text>
        <line x1="286" y1="34" x2="286" y2="50" stroke="#B91C1C" strokeWidth="2.2" />
        <polygon points="286,54 282,47 290,47" fill="#B91C1C" />
        <text x="286" y="198" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[8.5px] font-bold">B1 (P–δ)</text>

        {/* P-Delta sway frame column */}
        <line x1="382" y1="54" x2="382" y2="184" stroke="#647783" strokeWidth="1.2" strokeDasharray="3 3" />
        <path d="M 412 54 C 412 104 382 134 382 184" fill="none" stroke="#173B59" strokeWidth="3" />
        <line x1="382" y1="54" x2="412" y2="54" stroke="#007AFF" strokeWidth="1.8" />
        <text x="397" y="48" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8.5px] font-bold">Δ</text>
        <line x1="412" y1="34" x2="412" y2="50" stroke="#B91C1C" strokeWidth="2.2" />
        <polygon points="412,54 408,47 416,47" fill="#B91C1C" />
        <text x="396" y="198" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[8.5px] font-bold">B2 (P–Δ)</text>

        <text x="230" y="232" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa'
            ? 'پوش اندرکنش دوجمله‌ای AISC H1-1a/b و تفکیک اثرات مرتبه دوم موضعی (B1) و جانبی طبقه (B2)'
            : 'Bilinear AISC H1-1a/b Interaction Envelope & Second-Order P–δ (B1) vs. Story Sway P–Δ (B2)'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_moment_panel_zone') {
    return (
      <svg viewBox="0 0 460 240" className="w-full h-auto" role="img" aria-label="Beam to Column Moment Connection Panel Zone and M-Theta Classification">
        <rect x="0" y="0" width="460" height="240" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />

        {/* Left panel: Beam-to-column moment connection elevation */}
        <text x="128" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[10px] font-bold">
          {lang === 'fa' ? 'مسیر نیرو و چشمه اتصال (Panel Zone)' : 'Moment Joint Force Path & Panel Zone'}
        </text>

        {/* Column flanges & web */}
        <rect x="52" y="34" width="12" height="168" fill="#173B59" />
        <rect x="124" y="34" width="12" height="168" fill="#173B59" />
        <rect x="64" y="34" width="60" height="168" fill="#647783" fillOpacity="0.22" />

        {/* Panel zone highlight & doubler plate cross-hatch */}
        <rect x="64" y="84" width="60" height="72" fill="#007AFF" fillOpacity="0.22" stroke="#007AFF" strokeWidth="1.5" strokeDasharray="4 2" />
        {/* Diagonal shear compression/tension struts inside panel zone */}
        <line x1="68" y1="88" x2="120" y2="152" stroke="#173B59" strokeWidth="1.8" strokeDasharray="3 2" />
        <line x1="120" y1="88" x2="68" y2="152" stroke="#007AFF" strokeWidth="1.8" />
        <text x="94" y="123" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[9px] font-bold">Vpz</text>

        {/* Continuity plates aligned with beam flanges */}
        <rect x="64" y="82" width="60" height="8" fill="#007AFF" stroke="#173B59" strokeWidth="0.9" />
        <rect x="64" y="150" width="60" height="8" fill="#007AFF" stroke="#173B59" strokeWidth="0.9" />

        {/* Beam framing from right */}
        <rect x="136" y="82" width="102" height="10" fill="#173B59" />
        <rect x="136" y="148" width="102" height="10" fill="#173B59" />
        <rect x="136" y="92" width="102" height="56" fill="#647783" fillOpacity="0.30" />

        {/* Shear tab & 3 bolts */}
        <rect x="136" y="100" width="28" height="40" fill="#647783" fillOpacity="0.65" stroke="#173B59" strokeWidth="1" />
        <circle cx="152" cy="109" r="3" fill="#FFFFFF" stroke="#173B59" strokeWidth="1.2" />
        <circle cx="152" cy="120" r="3" fill="#FFFFFF" stroke="#173B59" strokeWidth="1.2" />
        <circle cx="152" cy="131" r="3" fill="#FFFFFF" stroke="#173B59" strokeWidth="1.2" />

        {/* CJP flange welds */}
        <polygon points="136,82 144,82 136,92" fill="#007AFF" />
        <polygon points="136,158 144,158 136,148" fill="#007AFF" />

        {/* Force couple arrows T (top) and C (bottom) */}
        <line x1="168" y1="73" x2="218" y2="73" stroke="#173B59" strokeWidth="2.2" />
        <polygon points="222,73 214,69 214,77" fill="#173B59" />
        <text x="195" y="67" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[8.5px] font-bold">T = M/(d−tf)</text>

        <line x1="218" y1="168" x2="168" y2="168" stroke="#007AFF" strokeWidth="2.2" />
        <polygon points="164,168 172,164 172,172" fill="#007AFF" />
        <text x="195" y="180" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8.5px] font-bold">C = M/(d−tf)</text>

        {/* Shear arrow Vr */}
        <line x1="226" y1="106" x2="226" y2="134" stroke="#647783" strokeWidth="2" />
        <polygon points="226,138 222,130 230,130" fill="#647783" />
        <text x="234" y="123" className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-bold">Vr</text>

        {/* Callouts */}
        <text x="94" y="76" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8px] font-bold">
          {lang === 'fa' ? 'ورق پیوستگی' : 'Continuity Pl.'}
        </text>
        <text x="94" y="170" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[8px]">
          {lang === 'fa' ? 'ورق مضاعف (در نیاز)' : 'Doubler Pl.'}
        </text>

        {/* Divider */}
        <line x1="258" y1="28" x2="258" y2="206" stroke="#647783" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 3" />

        {/* Right panel: M-Theta Moment-Rotation Classification */}
        <text x="358" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[10px] font-bold">
          {lang === 'fa' ? 'طبقه‌بندی لنگر–دوران (M–θ)' : 'Moment–Rotation (M–θ)'}
        </text>
        <line x1="282" y1="186" x2="438" y2="186" stroke="#647783" strokeWidth="1.5" />
        <line x1="282" y1="186" x2="282" y2="42" stroke="#647783" strokeWidth="1.5" />
        <text x="434" y="198" textAnchor="end" className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-bold">θ (rad)</text>
        <text x="288" y="48" className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-bold">M / Mp</text>

        {/* FR curve (Fully Restrained) */}
        <path d="M 282 186 L 298 68 Q 304 58 345 58 L 418 58" fill="none" stroke="#173B59" strokeWidth="2.6" />
        <text x="366" y="52" className="fill-[#173B59] dark:fill-[#93C0E0] text-[8.5px] font-bold">FR (گیردار)</text>

        {/* PR curve (Partially Restrained) */}
        <path d="M 282 186 Q 315 112 365 104 L 424 100" fill="none" stroke="#007AFF" strokeWidth="2.4" />
        <text x="372" y="95" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8.5px] font-bold">PR (نیمه‌صلب)</text>

        {/* Simple Shear curve */}
        <path d="M 282 186 Q 325 162 424 156" fill="none" stroke="#647783" strokeWidth="2" strokeDasharray="4 3" />
        <text x="370" y="150" className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-bold">Simple (مفصلی)</text>

        <text x="230" y="226" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa'
            ? 'انتقال لنگر با زوج نیروی بال (T/C)، برش جان (Vr)، تقویت چشمه اتصال (AISC J10) و منحنی M–θ'
            : 'Flange Force Couple (T/C), Web Shear (Vr), Panel Zone Reinforcement (AISC J10) & M–θ Response'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_seismic_hysteresis_bracing') {
    return (
      <svg viewBox="0 0 500 260" className="w-full h-auto" role="img" aria-label="Seismic Steel Systems and Cyclic Hysteresis Comparison">
        <rect x="0" y="0" width="500" height="260" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />

        {/* Top Row: 3 Lateral Systems (SMF, SCBF Chevron, EBF Shear Link) */}
        {/* 1. SMF with RBS hinges */}
        <g transform="translate(16, 16)">
          <rect x="0" y="0" width="144" height="106" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.3" />
          <text x="72" y="16" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9px] font-bold">SMF (RBS Fuse)</text>
          <line x1="28" y1="90" x2="28" y2="30" stroke="#173B59" strokeWidth="3.5" />
          <line x1="116" y1="90" x2="116" y2="30" stroke="#173B59" strokeWidth="3.5" />
          <line x1="28" y1="34" x2="116" y2="34" stroke="#173B59" strokeWidth="3.5" />
          {/* RBS Plastic Hinges */}
          <circle cx="44" cy="34" r="5" fill="#007AFF" fillOpacity="0.4" stroke="#007AFF" strokeWidth="1.8" />
          <circle cx="100" cy="34" r="5" fill="#007AFF" fillOpacity="0.4" stroke="#007AFF" strokeWidth="1.8" />
          <text x="72" y="54" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[7.5px] font-bold">Protected Zone</text>
          <text x="72" y="99" textAnchor="middle" className="fill-[#647783] dark:fill-slate-400 text-[7.5px]">R=8 · Cd=5.5 · SCWB ≥ 1.0</text>
        </g>

        {/* 2. SCBF Chevron */}
        <g transform="translate(178, 16)">
          <rect x="0" y="0" width="144" height="106" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.3" />
          <text x="72" y="16" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9px] font-bold">SCBF (Chevron)</text>
          <line x1="28" y1="90" x2="28" y2="30" stroke="#173B59" strokeWidth="3.5" />
          <line x1="116" y1="90" x2="116" y2="30" stroke="#173B59" strokeWidth="3.5" />
          <line x1="28" y1="34" x2="116" y2="34" stroke="#173B59" strokeWidth="3.5" />
          {/* Tension brace (straight) */}
          <line x1="28" y1="90" x2="72" y2="34" stroke="#173B59" strokeWidth="2.8" />
          {/* Buckled compression brace (curved) */}
          <path d="M 116 90 Q 104 58 72 34" fill="none" stroke="#B91C1C" strokeWidth="2.6" strokeDasharray="4 2" />
          {/* Unbalanced downward force arrow */}
          <line x1="72" y1="36" x2="72" y2="56" stroke="#007AFF" strokeWidth="2.4" />
          <polygon points="72,62 68,54 76,54" fill="#007AFF" />
          <text x="72" y="74" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[7.5px] font-bold">Punb</text>
          <text x="72" y="99" textAnchor="middle" className="fill-[#647783] dark:fill-slate-400 text-[7.5px]">R=6 · 0.3Pn Buckling</text>
        </g>

        {/* 3. EBF Shear Link */}
        <g transform="translate(340, 16)">
          <rect x="0" y="0" width="144" height="106" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.3" />
          <text x="72" y="16" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9px] font-bold">EBF (Shear Link e)</text>
          <line x1="26" y1="90" x2="26" y2="30" stroke="#173B59" strokeWidth="3.5" />
          <line x1="118" y1="90" x2="118" y2="30" stroke="#173B59" strokeWidth="3.5" />
          <line x1="26" y1="34" x2="118" y2="34" stroke="#173B59" strokeWidth="3.5" />
          <line x1="26" y1="90" x2="58" y2="34" stroke="#647783" strokeWidth="2.8" />
          <line x1="118" y1="90" x2="86" y2="34" stroke="#647783" strokeWidth="2.8" />
          {/* Highlighted Shear Link */}
          <line x1="58" y1="34" x2="86" y2="34" stroke="#007AFF" strokeWidth="6" />
          {/* Web stiffeners */}
          <line x1="65" y1="30" x2="65" y2="38" stroke="#173B59" strokeWidth="1.2" />
          <line x1="72" y1="30" x2="72" y2="38" stroke="#173B59" strokeWidth="1.2" />
          <line x1="79" y1="30" x2="79" y2="38" stroke="#173B59" strokeWidth="1.2" />
          <text x="72" y="54" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[7.5px] font-bold">e ≤ 1.6 Mp/Vp</text>
          <text x="72" y="99" textAnchor="middle" className="fill-[#647783] dark:fill-slate-400 text-[7.5px]">R=8 · γp = 0.08 rad</text>
        </g>

        {/* Bottom Row: Cyclic Hysteresis Loop Comparison */}
        <g transform="translate(16, 134)">
          <rect x="0" y="0" width="226" height="96" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.3" />
          <text x="113" y="15" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[8.5px] font-bold">
            {lang === 'fa' ? 'حلقه هیسترزیس کامل (SMF / EBF / BRB)' : 'Fat Symmetric Hysteresis (SMF / EBF / BRB)'}
          </text>
          <line x1="24" y1="54" x2="202" y2="54" stroke="#647783" strokeWidth="1" strokeDasharray="3 2" />
          <line x1="113" y1="22" x2="113" y2="86" stroke="#647783" strokeWidth="1" strokeDasharray="3 2" />
          <path
            d="M 176 28 L 154 78 L 50 80 L 72 30 Z"
            fill="#007AFF"
            fillOpacity="0.22"
            stroke="#173B59"
            strokeWidth="2.4"
          />
          <text x="113" y="92" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[7.5px] font-bold">High Energy Dissipation (ED)</text>
        </g>

        <g transform="translate(258, 134)">
          <rect x="0" y="0" width="226" height="96" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.3" />
          <text x="113" y="15" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[8.5px] font-bold">
            {lang === 'fa' ? 'حلقه فشرده با کمانش (SCBF معمولی)' : 'Pinched Buckling Loop (SCBF Brace)'}
          </text>
          <line x1="24" y1="54" x2="202" y2="54" stroke="#647783" strokeWidth="1" strokeDasharray="3 2" />
          <line x1="113" y1="22" x2="113" y2="86" stroke="#647783" strokeWidth="1" strokeDasharray="3 2" />
          <path
            d="M 178 28 L 156 54 L 142 74 L 54 68 L 96 52 L 148 44 L 178 28 Z"
            fill="#B91C1C"
            fillOpacity="0.16"
            stroke="#B91C1C"
            strokeWidth="2.2"
          />
          <text x="113" y="92" textAnchor="middle" className="fill-[#647783] dark:fill-slate-400 text-[7.5px] font-semibold">Pinching &amp; Compression Drop (0.3 Pn)</text>
        </g>

        <text x="250" y="248" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9.5px]">
          {lang === 'fa'
            ? 'مقایسه فیوزهای شکل‌پذیر لرزه‌ای (SMF / SCBF / EBF / BRB) و رفتار حلقه‌های هیسترزیس تحت بارگذاری چرخه‌ای (AISC 341)'
            : 'Seismic Ductile Fuse Systems (SMF / SCBF / EBF / BRB) & Cyclic Hysteresis Loops (ANSI/AISC 341)'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_industrial_shed_girder') {
    return (
      <svg viewBox="0 0 500 250" className="w-full h-auto" role="img" aria-label="Industrial Steel Portal Frame Shed and Stiffened Plate Girder">
        <rect x="0" y="0" width="500" height="250" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />

        {/* Left Panel: Tapered Industrial Portal Frame Shed with Crane */}
        <g transform="translate(14, 14)">
          <rect x="0" y="0" width="232" height="206" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.3" />
          <text x="116" y="18" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9.5px] font-bold">
            {lang === 'fa' ? 'سوله صنعتی با قاب شیبدار و جرثقیل' : 'Tapered Portal-Frame Shed & Crane'}
          </text>

          {/* Ground slab */}
          <line x1="20" y1="184" x2="212" y2="184" stroke="#647783" strokeWidth="2.4" />
          {/* Tapered left column (narrow at pinned base, deep at knee) */}
          <polygon points="36,184 44,184 52,78 36,78" fill="#173B59" />
          {/* Tapered right column */}
          <polygon points="188,184 196,184 196,78 180,78" fill="#173B59" />
          {/* Left pitched rafter with knee haunch */}
          <polygon points="36,78 116,42 116,52 52,88" fill="#173B59" />
          {/* Right pitched rafter with knee haunch */}
          <polygon points="196,78 116,42 116,52 180,88" fill="#173B59" />

          {/* Purlins on roof slope */}
          {[56, 76, 96, 136, 156, 176].map((px) => {
            const dy = Math.abs(116 - px) * 0.45;
            return <rect key={px} x={px - 2.5} y={38 + dy} width="5" height="5" fill="#007AFF" />;
          })}

          {/* Crane corbels + yellow/gold overhead crane bridge */}
          <polygon points="50,118 64,118 50,132" fill="#647783" />
          <polygon points="182,118 168,118 182,132" fill="#647783" />
          <rect x="54" y="108" width="124" height="10" rx="2" fill="#007AFF" stroke="#173B59" strokeWidth="1" />
          {/* Crane trolley & hook */}
          <rect x="102" y="101" width="24" height="7" rx="1.5" fill="#173B59" />
          <line x1="114" y1="118" x2="114" y2="146" stroke="#647783" strokeWidth="1.6" />
          <path d="M 110 146 Q 114 156 118 148" fill="none" stroke="#173B59" strokeWidth="2" />

          {/* Wind uplift arrows */}
          <line x1="68" y1="54" x2="60" y2="38" stroke="#B91C1C" strokeWidth="1.6" />
          <polygon points="58,34 65,40 58,43" fill="#B91C1C" />
          <text x="64" y="32" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[7.5px] font-bold">Uplift</text>

          <text x="116" y="170" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[8px] font-semibold">
            Knee Haunch · Purlins · Crane Corbel
          </text>
          <text x="116" y="198" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[7.5px] font-bold">
            Span 18–60 m · Tapered Web
          </text>
        </g>

        {/* Right Panel: Stiffened Plate Girder & Tension Field Action */}
        <g transform="translate(254, 14)">
          <rect x="0" y="0" width="232" height="206" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.3" />
          <text x="116" y="18" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9.5px] font-bold">
            {lang === 'fa' ? 'تیرورق سخت‌کننده‌دار و میدان کششی (TFA)' : 'Plate Girder & Tension Field Action'}
          </text>

          {/* Girder web */}
          <rect x="22" y="54" width="188" height="86" fill="#647783" fillOpacity="0.16" stroke="#173B59" strokeWidth="1.2" />
          {/* Top & Bottom heavy flanges */}
          <rect x="18" y="46" width="196" height="9" fill="#173B59" />
          <rect x="18" y="139" width="196" height="9" fill="#173B59" />

          {/* Bearing Stiffeners at ends */}
          <rect x="24" y="55" width="6" height="84" fill="#173B59" />
          <rect x="202" y="55" width="6" height="84" fill="#173B59" />
          {/* Intermediate Transverse Stiffeners */}
          <rect x="82" y="55" width="4.5" height="84" fill="#173B59" />
          <rect x="144" y="55" width="4.5" height="84" fill="#173B59" />

          {/* Diagonal Tension Field Bands in interior panel */}
          <polygon points="86,58 102,58 144,124 144,137 128,137 86,71" fill="#007AFF" fillOpacity="0.32" />
          <line x1="88" y1="62" x2="142" y2="132" stroke="#007AFF" strokeWidth="2.2" strokeDasharray="4 2" />
          <line x1="98" y1="58" x2="144" y2="118" stroke="#007AFF" strokeWidth="1.6" strokeDasharray="4 2" />

          {/* Dimension a */}
          <line x1="84" y1="36" x2="146" y2="36" stroke="#647783" strokeWidth="1.2" />
          <text x="115" y="33" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[8px] font-bold">a (Stiffener Spacing)</text>

          {/* Supports */}
          <polygon points="27,148 18,164 36,164" fill="#647783" />
          <polygon points="205,148 196,164 214,164" fill="#647783" />

          <text x="116" y="177" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8px] font-bold">
            TFA Diagonal Band (Interior Panels Only)
          </text>
          <text x="116" y="198" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[7.5px]">
            kv = 5 + 5/(a/hw)² · Rpg (AISC F5/G2)
          </text>
        </g>

        <text x="250" y="238" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9.5px]">
          {lang === 'fa'
            ? 'کالبدشکافی سوله صنعتی با قاب متغیرالمقطع و جرثقیل سقفی در کنار عملکرد میدان کششی (TFA) در تیرورق سخت‌کننده‌دار'
            : 'Industrial Tapered Portal-Frame Shed with Overhead Crane & Stiffened Plate Girder Tension Field Action'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_fabrication_durability') {
    return (
      <svg viewBox="0 0 500 250" className="w-full h-auto" role="img" aria-label="Steel Frame Erection Stability and Corrosion Fire Fatigue Durability">
        <rect x="0" y="0" width="500" height="250" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />

        {/* Left Panel: Staged Erection & Temporary Guy Bracing + Plumb Tolerance */}
        <g transform="translate(14, 14)">
          <rect x="0" y="0" width="232" height="206" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.3" />
          <text x="116" y="18" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9.5px] font-bold">
            {lang === 'fa' ? 'توالی نصب، مهاربند موقت و شاقولی H/500' : 'Erection Sequence, Guy Bracing & H/500 Plumb'}
          </text>

          {/* Footing & Base Plates */}
          <rect x="22" y="176" width="188" height="10" fill="#647783" fillOpacity="0.28" />
          <rect x="38" y="170" width="22" height="6" fill="#173B59" />
          <rect x="118" y="170" width="22" height="6" fill="#173B59" />
          <rect x="180" y="170" width="22" height="6" fill="#173B59" />

          {/* Braced Bay Columns & Tie Beams */}
          <rect x="46" y="54" width="6" height="116" fill="#173B59" />
          <rect x="126" y="54" width="6" height="116" fill="#173B59" />
          <rect x="188" y="88" width="6" height="82" fill="#647783" />
          <rect x="52" y="56" width="74" height="6" fill="#173B59" />
          <rect x="52" y="112" width="74" height="6" fill="#173B59" />
          <rect x="132" y="112" width="56" height="6" fill="#647783" />

          {/* Temporary Wire-Rope Guy Bracing (Gold Dashed) */}
          <line x1="52" y1="62" x2="126" y2="170" stroke="#007AFF" strokeWidth="2.2" strokeDasharray="4 2" />
          <line x1="126" y1="62" x2="52" y2="170" stroke="#007AFF" strokeWidth="2.2" strokeDasharray="4 2" />

          {/* Plumbness Envelope ±H/500 on right column */}
          <line x1="191" y1="44" x2="191" y2="170" stroke="#059669" strokeWidth="1.2" strokeDasharray="3 2" />
          <line x1="184" y1="48" x2="198" y2="48" stroke="#059669" strokeWidth="1.4" />
          <text x="191" y="42" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[7.5px] font-bold">±H/500</text>

          {/* Crane hook hoisting beam */}
          <line x1="160" y1="26" x2="160" y2="56" stroke="#647783" strokeWidth="1.6" />
          <line x1="160" y1="56" x2="144" y2="74" stroke="#647783" strokeWidth="1.2" />
          <line x1="160" y1="56" x2="176" y2="74" stroke="#647783" strokeWidth="1.2" />
          <rect x="138" y="74" width="44" height="6" fill="#007AFF" stroke="#173B59" strokeWidth="0.8" />

          <text x="116" y="199" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[7.5px] font-bold">
            1. Anchor → 2. Braced Bay → 3. Guy Cable → 4. Plumb → 5. Weld/NDT
          </text>
        </g>

        {/* Right Panel: Corrosion Section Loss + S-N & Fire Retention */}
        <g transform="translate(254, 14)">
          <rect x="0" y="0" width="232" height="206" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.3" />
          <text x="116" y="18" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9.5px] font-bold">
            {lang === 'fa' ? 'افت ضخامت خوردگی، خستگی S–N و حریق' : 'Corrosion Section Loss, Fatigue & Fire Decay'}
          </text>

          {/* Corroded I-Section Comparison (Left half) */}
          <g transform="translate(18, 44)">
            {/* Original healthy profile outline */}
            <path d="M 0 0 H 64 V 14 H 38 V 96 H 64 V 110 H 0 V 96 H 26 V 14 H 0 Z" fill="#007AFF" fillOpacity="0.32" stroke="#0066D6" strokeWidth="1.2" strokeDasharray="3 2" />
            {/* Remaining corroded steel core */}
            <path d="M 4 4 H 60 V 10 H 35 V 100 H 60 V 106 H 4 V 100 H 29 V 10 H 4 Z" fill="#173B59" />
            <text x="32" y="125" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[7.5px] font-bold">Δt = 2·r·t (ISO 9223)</text>
            <text x="32" y="137" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[7px]">Zx↓ · bf/2tf↑</text>
          </g>

          {/* Fire ky(theta) + Fatigue S-N Mini Curves (Right half) */}
          <g transform="translate(104, 42)">
            <line x1="10" y1="92" x2="114" y2="92" stroke="#647783" strokeWidth="1.3" />
            <line x1="10" y1="10" x2="10" y2="92" stroke="#647783" strokeWidth="1.3" />
            {/* Fire retention ky curve */}
            <polyline points="10,18 52,18 68,36 82,62 96,79 110,87" fill="none" stroke="#B91C1C" strokeWidth="2.2" />
            {/* Threshold line */}
            <line x1="10" y1="54" x2="112" y2="54" stroke="#007AFF" strokeWidth="1.3" strokeDasharray="3 2" />
            <circle cx="78" cy="54" r="3.5" fill="#007AFF" />
            <text x="64" y="14" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[7.5px] font-bold">ky,θ (Fire) &amp; S–N</text>
            <text x="80" y="48" textAnchor="start" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[7px] font-bold">Tcr ≈ 550°C</text>
            <text x="62" y="106" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[7px]">Temp (°C) / Cycles (N)</text>
            <text x="62" y="128" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[7.5px] font-bold">AWS D1.1: VT·PT·MT·UT·RT</text>
          </g>

          <text x="116" y="199" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[7.5px]">
            AISC 303 · ISO 9223 · AISC App. 3 · EN 1993-1-2
          </text>
        </g>

        <text x="250" y="238" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9.5px]">
          {lang === 'fa'
            ? 'چرخه‌ی اجرا و دوام سازه فولادی: توالی نصب ایمن و شاقولی در کنار کنترل خوردگی، خستگی، حریق و بازرسی NDT'
            : 'Steel Execution & Durability Lifecycle: Staged Erection Stability Alongside Corrosion, Fatigue, Fire & NDT QA/QC'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_advanced_nonlinear_fem') {
    return (
      <svg viewBox="0 0 500 250" className="w-full h-auto" role="img" aria-label="Steel Advanced Nonlinear Stability GMNIA and Connection FEM Mesh Convergence">
        <rect x="0" y="0" width="500" height="250" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />

        {/* Left Panel: LA vs LBA vs GNA vs GMNIA Load-Drift Stability Curves */}
        <g transform="translate(14, 14)">
          <rect x="0" y="0" width="232" height="206" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.3" />
          <text x="116" y="18" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9.5px] font-bold">
            {lang === 'fa' ? 'مقایسه LA، کمانش اویلر (LBA)، مرتبه دوم و GMNIA' : 'LA vs. Eigenvalue (LBA) vs. GNA vs. GMNIA'}
          </text>

          {/* Axes */}
          <line x1="30" y1="168" x2="212" y2="168" stroke="#647783" strokeWidth="1.5" />
          <line x1="30" y1="34" x2="30" y2="168" stroke="#647783" strokeWidth="1.5" />
          <text x="206" y="180" textAnchor="end" className="fill-[#647783] dark:fill-slate-300 text-[7.5px]">Drift Δ</text>
          <text x="24" y="42" textAnchor="end" className="fill-[#647783] dark:fill-slate-300 text-[7.5px]">λ</text>

          {/* LBA Eigenvalue Horizontal Cutoff */}
          <line x1="30" y1="48" x2="206" y2="48" stroke="#647783" strokeWidth="1.4" strokeDasharray="4 3" />
          <text x="204" y="44" textAnchor="end" className="fill-[#647783] dark:fill-slate-300 text-[7px] font-bold">LBA λcr (Upper Bound)</text>

          {/* 1st-Order Linear (LA) */}
          <line x1="30" y1="168" x2="112" y2="38" stroke="#647783" strokeWidth="1.4" strokeDasharray="2 2" />
          <text x="114" y="42" className="fill-[#647783] dark:fill-slate-300 text-[7px]">LA</text>

          {/* 2nd-Order Elastic (GNA) asymptotic to LBA */}
          <path d="M 30 168 Q 92 92 140 62 T 206 52" fill="none" stroke="#173B59" strokeWidth="2.1" />
          <text x="172" y="64" className="fill-[#173B59] dark:fill-[#93C0E0] text-[7.5px] font-bold">GNA (P–Δ)</text>

          {/* Full GMNIA (Imperfection + Plastic Hinges + P-Delta Softening) */}
          <path d="M 30 168 Q 76 112 114 92 Q 144 82 198 118" fill="none" stroke="#007AFF" strokeWidth="2.6" />
          <circle cx="122" cy="89" r="3.8" fill="#007AFF" stroke="#173B59" strokeWidth="1" />
          <text x="122" y="81" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[7.5px] font-bold">GMNIA Peak</text>
          <text x="188" y="131" textAnchor="end" className="fill-rose-700 dark:fill-rose-400 text-[7px] font-bold">P–Δ Softening</text>

          <text x="116" y="198" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[7.5px]">
            AISC 360 Ch. C: 0.80·τb·EI + 0.002·Yi + Δ0
          </text>
        </g>

        {/* Right Panel: Connection FEM Mesh Convergence & Singularity */}
        <g transform="translate(254, 14)">
          <rect x="0" y="0" width="232" height="206" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.3" />
          <text x="116" y="18" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9.5px] font-bold">
            {lang === 'fa' ? 'همگرایی مش FEM و تکینگی تنش اتصال' : 'Connection FEM Convergence & Singularity'}
          </text>

          {/* Left mini: Mesh grid on beam-column weld corner */}
          <g transform="translate(16, 40)">
            <rect x="0" y="0" width="20" height="114" fill="#173B59" />
            <rect x="20" y="34" width="60" height="44" fill="#647783" fillOpacity="0.18" stroke="#173B59" strokeWidth="1.2" />
            {/* Refined mesh lines near weld toe */}
            <line x1="28" y1="34" x2="28" y2="78" stroke="#173B59" strokeWidth="0.7" />
            <line x1="38" y1="34" x2="38" y2="78" stroke="#173B59" strokeWidth="0.7" />
            <line x1="52" y1="34" x2="52" y2="78" stroke="#173B59" strokeWidth="0.7" />
            <line x1="20" y1="44" x2="80" y2="44" stroke="#173B59" strokeWidth="0.7" />
            <line x1="20" y1="56" x2="80" y2="56" stroke="#173B59" strokeWidth="0.7" />
            <line x1="20" y1="68" x2="80" y2="68" stroke="#173B59" strokeWidth="0.7" />
            {/* Hot-spot singularity zone */}
            <circle cx="22" cy="36" r="5" fill="#B91C1C" fillOpacity="0.45" stroke="#B91C1C" strokeWidth="1.2" />
            <text x="42" y="128" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[7px] font-bold">h-Refinement</text>
          </g>

          {/* Right mini: Converging Plastic Strain vs Diverging Elastic Peak */}
          <g transform="translate(110, 40)">
            <line x1="12" y1="98" x2="108" y2="98" stroke="#647783" strokeWidth="1.3" />
            <line x1="12" y1="12" x2="12" y2="98" stroke="#647783" strokeWidth="1.3" />
            {/* Diverging sharp-corner elastic stress */}
            <path d="M 20 82 Q 62 72 86 44 T 104 16" fill="none" stroke="#B91C1C" strokeWidth="2" strokeDasharray="3 2" />
            <text x="104" y="14" textAnchor="end" className="fill-rose-700 dark:fill-rose-400 text-[7px] font-bold">σel → ∞ (r=0)</text>
            {/* Converging CBFEM plastic strain <= 5% */}
            <path d="M 20 76 Q 55 58 104 54" fill="none" stroke="#059669" strokeWidth="2.2" />
            <line x1="12" y1="46" x2="106" y2="46" stroke="#007AFF" strokeWidth="1.2" strokeDasharray="3 2" />
            <text x="104" y="42" textAnchor="end" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[7px] font-bold">εpl ≤ 5% (EC3)</text>
            <text x="60" y="112" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[7px]">Fine Mesh (1/h →)</text>
          </g>

          <text x="116" y="198" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[7.5px]">
            Contact · Bolts · Welds · CBFEM 5% Plastic Strain
          </text>
        </g>

        <text x="250" y="238" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9.5px]">
          {lang === 'fa'
            ? 'تحلیل پیشرفته سازه‌های فولادی: تفاوت کمانش ویژه‌مقداری با GMNIA واقعی در کنار کنترل همگرایی مش و تکینگی تنش FEM'
            : 'Advanced Steel Analysis: Eigenvalue Buckling vs. True GMNIA Alongside Connection FEM Convergence & Stress Singularity Audit'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_software_workflow') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Steel Digital Workflow and Hand Audit Diagram">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />

        {/* Left Panel: 5-Stage Integrated Digital Steel Pipeline */}
        <rect x="12" y="14" width="194" height="176" rx="8" className="fill-white dark:fill-[#122333]" stroke="#CBD5E1" strokeWidth="1" />
        <text x="109" y="30" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9.5px] font-bold">
          {lang === 'fa' ? 'گردش کار یکپارچه نرم‌افزاری فولاد' : 'Integrated Steel Digital Pipeline'}
        </text>

        {/* Stage 1 */}
        <rect x="26" y="39" width="166" height="22" rx="5" fill="#173B59" />
        <text x="109" y="53" textAnchor="middle" className="fill-white text-[8.5px] font-semibold">
          1. Pre-Model Specs (SI, Lb, K, Combos)
        </text>
        <line x1="109" y1="61" x2="109" y2="69" stroke="#647783" strokeWidth="1.5" />

        {/* Stage 2 */}
        <rect x="26" y="69" width="166" height="22" rx="5" fill="#234F73" />
        <text x="109" y="83" textAnchor="middle" className="fill-white text-[8.5px] font-semibold">
          2. Global Frame (ETABS / SAP / STAAD)
        </text>
        <line x1="109" y1="91" x2="109" y2="99" stroke="#647783" strokeWidth="1.5" />

        {/* Stage 3 */}
        <rect x="26" y="99" width="166" height="22" rx="5" fill="#32638A" />
        <text x="109" y="113" textAnchor="middle" className="fill-white text-[8.5px] font-semibold">
          3. Connection CBFEM (IDEA StatiCa)
        </text>
        <line x1="109" y1="121" x2="109" y2="129" stroke="#647783" strokeWidth="1.5" />

        {/* Stage 4 */}
        <rect x="26" y="129" width="166" height="22" rx="5" fill="#647783" />
        <text x="109" y="143" textAnchor="middle" className="fill-white text-[8.5px] font-semibold">
          4. BIM LOD 400 &amp; CNC (Tekla / IFC4)
        </text>
        <line x1="109" y1="151" x2="109" y2="159" stroke="#007AFF" strokeWidth="1.8" />

        {/* Stage 5 */}
        <rect x="26" y="159" width="166" height="22" rx="5" fill="#007AFF" />
        <text x="109" y="173" textAnchor="middle" className="fill-[#173B59] text-[8.5px] font-bold">
          5. Independent Hand Audit (&le; 5% Gate)
        </text>

        {/* Right Panel: Hand Check vs Buggy Model DCR Audit */}
        <rect x="214" y="14" width="194" height="176" rx="8" className="fill-white dark:fill-[#122333]" stroke="#CBD5E1" strokeWidth="1" />
        <text x="311" y="30" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9.5px] font-bold">
          {lang === 'fa' ? 'ممیزی خطای مدل (قبولی کاذب)' : 'Model Bug Audit (False Pass Trap)'}
        </text>

        {/* Axes */}
        <line x1="234" y1="156" x2="394" y2="156" stroke="#647783" strokeWidth="1.3" />
        <line x1="234" y1="156" x2="234" y2="44" stroke="#647783" strokeWidth="1.3" />
        {/* DCR=1.00 horizontal limit line */}
        <line x1="234" y1="84" x2="394" y2="84" stroke="#007AFF" strokeWidth="1.6" strokeDasharray="4 3" />
        <text x="392" y="79" textAnchor="end" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8px] font-bold">
          DCR = 1.00 Limit
        </text>

        {/* Hand Bar (FAIL = 1.18) */}
        <rect x="252" y="62" width="38" height="94" rx="3" fill="#B91C1C" />
        <text x="271" y="57" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[8.5px] font-bold">
          1.18
        </text>
        <text x="271" y="168" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-300 text-[8px] font-semibold">
          Hand
        </text>

        {/* Buggy Software Bar (False PASS = 0.84) */}
        <rect x="304" y="96" width="38" height="60" rx="3" fill="#007AFF" />
        <text x="323" y="92" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[8.5px] font-bold">
          0.84?
        </text>
        <text x="323" y="168" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[8px] font-semibold">
          Lb=0 Bug
        </text>

        {/* Fixed Software Bar (PASS Match = 1.18) */}
        <rect x="354" y="63" width="32" height="93" rx="3" fill="#173B59" />
        <text x="370" y="58" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[8.5px] font-bold">
          1.18
        </text>
        <text x="370" y="168" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-300 text-[8px] font-semibold">
          Fixed
        </text>

        {/* Footer Caption */}
        <text x="210" y="206" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9.5px]">
          {lang === 'fa'
            ? 'چپ: زنجیره دیجیتال از مدل تحلیلی تا BIM و ممیزی دستی · راست: کشف خطای قبولی کاذب نرم‌افزار در مقایسه با حل دستی'
            : 'Left: Digital pipeline from analysis to BIM & hand audit · Right: Catching a false-pass Lb=0 modeling bug'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_capstone_synthesis') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="14 Steel Capstone Projects Synthesis and Multi-Limit-State DCR Envelope">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />

        {/* Left Panel: 14-Project Capstone Pyramid */}
        <rect x="12" y="14" width="192" height="176" rx="8" className="fill-white dark:fill-[#122333]" stroke="#CBD5E1" strokeWidth="1" />
        <text x="108" y="30" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9.5px] font-bold">
          {lang === 'fa' ? 'هرم ۱۴ پروژه جامع فولاد (ST-19)' : '14-Project Capstone Hierarchy'}
        </text>
        {[
          { y: 40, w: 168, fill: '#173B59', txt: 'P01–P04: Members (T, C, B, P-M)', tCls: 'fill-white' },
          { y: 69, w: 156, fill: '#2B5476', txt: 'P05–P07: Bolts, Welds, Moment Joint', tCls: 'fill-white' },
          { y: 98, w: 144, fill: '#647783', txt: 'P08–P09: SCBF & SMF Seismic', tCls: 'fill-white' },
          { y: 127, w: 132, fill: '#173B59', txt: 'P10–P11: Shed/Crane & Multi-Story', tCls: 'fill-white' },
          { y: 156, w: 150, fill: '#007AFF', txt: 'P12–P14: Shop QA · Triple ≤5% · Report', tCls: 'fill-[#173B59]' },
        ].map((tier, idx) => (
          <g key={idx}>
            <rect x={108 - tier.w / 2} y={tier.y} width={tier.w} height="22" rx="4" fill={tier.fill} />
            <text x="108" y={tier.y + 14} textAnchor="middle" className={`${tier.tCls} text-[7.8px] font-bold`}>
              {tier.txt}
            </text>
          </g>
        ))}

        {/* Right Panel: Multi-Limit-State DCR & Triple Verification Gate */}
        <rect x="214" y="14" width="194" height="176" rx="8" className="fill-white dark:fill-[#122333]" stroke="#CBD5E1" strokeWidth="1" />
        <text x="311" y="30" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9.5px] font-bold">
          {lang === 'fa' ? 'پوش DCR و دروازه ۵٪ سه‌گانه' : 'DCR Envelope & ≤ 5% Gate'}
        </text>
        {/* Limit line DCR=1.0 */}
        <line x1="358" y1="42" x2="358" y2="146" stroke="#B91C1C" strokeWidth="1.5" strokeDasharray="3 2" />
        <text x="358" y="156" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[8px] font-mono font-bold">
          1.00
        </text>
        {[
          { y: 46, lbl: 'Strength', dcr: 0.86, fill: '#173B59' },
          { y: 69, lbl: 'Stability B2', dcr: 0.78, fill: '#173B59' },
          { y: 92, lbl: 'Drift Δ/h', dcr: 0.74, fill: '#647783' },
          { y: 115, lbl: 'Joint PZ', dcr: 0.91, fill: '#007AFF' },
        ].map((bar) => (
          <g key={bar.lbl}>
            <text x="275" y={bar.y + 11} textAnchor="end" className="fill-[#173B59] dark:fill-slate-300 text-[8px] font-bold">
              {bar.lbl}
            </text>
            <rect x="280" y={bar.y + 2} width="96" height="11" rx="3" className="fill-slate-200 dark:fill-slate-800" />
            <rect x="280" y={bar.y + 2} width={bar.dcr * 78} height="11" rx="3" fill={bar.fill} />
            <text x="382" y={bar.y + 11} className="fill-[#173B59] dark:fill-[#64B5FF] text-[8px] font-mono font-bold">
              {bar.dcr.toFixed(2)}
            </text>
          </g>
        ))}

        {/* Bottom Triple Verification Badge Box */}
        <rect x="226" y="162" width="170" height="20" rx="4" fill="#173B59" fillOpacity="0.1" stroke="#173B59" strokeWidth="1" />
        <text x="311" y="175" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[8px] font-bold">
          Hand ≈ Script ≈ FEM (Δ = 2.4% ≤ 5%)
        </text>

        <text x="210" y="206" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9.5px]">
          {lang === 'fa'
            ? 'چپ: یکپارچه‌سازی ۱۴ پروژه از تک‌عضو تا ساختمان و دفترچه محاسبات · راست: کنترل هم‌زمان حالات حدی و راستی‌آزمایی ۵٪'
            : 'Left: 14-project hierarchy from members to building & calc report · Right: Multi-limit-state DCR & 5% audit gate'}
        </text>
      </svg>
    );
  }

  // steel_frame_bracing
  return (
    <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Steel Braced vs Moment Frame Systems">
      <rect x="0" y="0" width="420" height="220" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
      {/* Left: CBF X/Chevron Braced Frame */}
      <line x1="45" y1="165" x2="45" y2="45" stroke="#173B59" strokeWidth="4" />
      <line x1="175" y1="165" x2="175" y2="45" stroke="#173B59" strokeWidth="4" />
      <line x1="45" y1="45" x2="175" y2="45" stroke="#173B59" strokeWidth="4" />
      <line x1="45" y1="105" x2="175" y2="105" stroke="#173B59" strokeWidth="3" />
      <line x1="45" y1="165" x2="110" y2="105" stroke="#647783" strokeWidth="3" />
      <line x1="175" y1="165" x2="110" y2="105" stroke="#647783" strokeWidth="3" />
      <line x1="45" y1="105" x2="110" y2="45" stroke="#647783" strokeWidth="3" />
      <line x1="175" y1="105" x2="110" y2="45" stroke="#647783" strokeWidth="3" />
      <text x="110" y="28" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[10px] font-bold">CBF Braced Frame</text>

      {/* Right: EBF Eccentric Shear Link */}
      <line x1="235" y1="165" x2="235" y2="45" stroke="#173B59" strokeWidth="4" />
      <line x1="365" y1="165" x2="365" y2="45" stroke="#173B59" strokeWidth="4" />
      <line x1="235" y1="45" x2="365" y2="45" stroke="#173B59" strokeWidth="4" />
      <line x1="235" y1="165" x2="282" y2="45" stroke="#647783" strokeWidth="3" />
      <line x1="365" y1="165" x2="318" y2="45" stroke="#647783" strokeWidth="3" />
      {/* Active ductile link */}
      <line x1="282" y1="45" x2="318" y2="45" stroke="#007AFF" strokeWidth="6" />
      <text x="300" y="28" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[10px] font-bold">EBF Ductile Link (e)</text>
      <text x="210" y="200" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
        {lang === 'fa' ? 'سیستم مهاربندی هم‌محور (CBF) در برابر مهاربند برون‌محور شکل‌پذیر (EBF)' : 'Concentrically Braced (CBF) vs. Eccentrically Braced Shear Link (EBF)'}
      </text>
    </svg>
  );
};
