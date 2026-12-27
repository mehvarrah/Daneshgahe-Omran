import React, { useId } from 'react';
import type { LangMode } from '../views/ChapterSandbox';
import { SvgSymText } from '../lesson/TextbookMath';

interface MechanicsChapterDiagramProps {
  chapterId: string;
  langMode: LangMode;
}

export const MechanicsChapterDiagram: React.FC<MechanicsChapterDiagramProps> = ({
  chapterId,
  langMode,
}) => {
  const uid = useId().replace(/:/g, '');
  const isFa = langMode !== 'en';
  const arrTeal = `mc-teal-${uid}`;
  const arrAmber = `mc-amber-${uid}`;
  const arrRose = `mc-rose-${uid}`;
  const arrBlue = `mc-blue-${uid}`;

  const renderSvgDefs = () => (
    <defs>
      <marker id={arrTeal} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
        <path d="M0,0 L6,3 L0,6 Z" className="fill-teal-600 dark:fill-teal-400" />
      </marker>
      <marker id={arrAmber} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
        <path d="M0,0 L6,3 L0,6 Z" className="fill-amber-600 dark:fill-amber-400" />
      </marker>
      <marker id={arrRose} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
        <path d="M0,0 L6,3 L0,6 Z" className="fill-rose-600 dark:fill-rose-400" />
      </marker>
      <marker id={arrBlue} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
        <path d="M0,0 L6,3 L0,6 Z" className="fill-sky-600 dark:fill-sky-400" />
      </marker>
    </defs>
  );

  switch (chapterId) {
    case 'ch01':
      return (
        <svg viewBox="0 0 560 270" className="w-full h-auto select-none">
          {renderSvgDefs()}
          {/* Left: Double-Shear Clevis Joint & 4 Stress Modes */}
          <rect x="14" y="14" width="260" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="144" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? '۴ حالت بحرانی در اتصال پینی دوبرشی' : '4 Critical Stress Modes in Clevis Joint'}
          </text>
          {/* Upper & lower clevis forks */}
          <rect x="44" y="66" width="110" height="18" rx="2" className="fill-slate-300 dark:fill-slate-700 stroke-slate-500" strokeWidth="1.2" />
          <rect x="44" y="128" width="110" height="18" rx="2" className="fill-slate-300 dark:fill-slate-700 stroke-slate-500" strokeWidth="1.2" />
          {/* Middle blade */}
          <rect x="108" y="88" width="122" height="36" rx="2" className="fill-teal-100 dark:fill-teal-950/70 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.5" />
          {/* Pin passing vertically */}
          <rect x="122" y="56" width="18" height="100" rx="3" className="fill-amber-300/80 dark:fill-amber-700/70 stroke-amber-700 dark:stroke-amber-400" strokeWidth="1.5" />
          {/* 2 shear planes highlighted */}
          <line x1="115" y1="86" x2="148" y2="86" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2.4" strokeDasharray="4 2" />
          <line x1="115" y1="126" x2="148" y2="126" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2.4" strokeDasharray="4 2" />
          {/* Force arrows */}
          <line x1="44" y1="106" x2="20" y2="106" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.4" markerEnd={`url(#${arrTeal})`} />
          <line x1="230" y1="106" x2="262" y2="106" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.4" markerEnd={`url(#${arrTeal})`} />
          <text x="26" y="96" className="fill-teal-700 dark:fill-teal-300 text-[10.5px] font-mono font-bold">P</text>
          <text x="252" y="96" className="fill-teal-700 dark:fill-teal-300 text-[10.5px] font-mono font-bold">P</text>

          {/* Callouts */}
          <text x="144" y="176" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[10px] font-mono">
            <SvgSymText text="1. Net Plate: σ_net = P / [(b−d)t]" />
          </text>
          <text x="144" y="195" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono">
            <SvgSymText text="2. Double Shear: τ = P / (2 A_pin)" />
          </text>
          <text x="144" y="214" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono">
            <SvgSymText text="3. Bearing: σ_b = P / (d·t)" />
          </text>
          <text x="144" y="233" textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[10px] font-mono">
            <SvgSymText text="4. Gross Body: σ_g = P / (b·t)" />
          </text>

          {/* Right: Oblique Plane Stress Curve vs Angle θ */}
          <rect x="286" y="14" width="260" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="416" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'تغییر تنش روی صفحه مایل با زاویه θ' : 'Oblique Stress Variation vs. θ'}
          </text>
          {/* Axes */}
          <line x1="320" y1="186" x2="526" y2="186" className="stroke-slate-500" strokeWidth="1.5" />
          <line x1="320" y1="54" x2="320" y2="186" className="stroke-slate-500" strokeWidth="1.5" />
          {/* 45 deg dashed */}
          <line x1="420" y1="58" x2="420" y2="186" className="stroke-amber-500" strokeWidth="1.4" strokeDasharray="4 3" />
          <text x="420" y="202" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[10px] font-mono font-bold">θ = 45°</text>
          <text x="320" y="202" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">0°</text>
          <text x="518" y="202" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">90°</text>
          {/* σ_θ = σ0 cos²θ */}
          <path d="M 320 66 Q 370 68 420 126 T 520 186" fill="none" className="stroke-teal-600 dark:stroke-teal-400" strokeWidth="2.5" />
          {/* |τ_θ| = 0.5 σ0 sin(2θ) */}
          <path d="M 320 186 Q 370 126 420 126 Q 470 126 520 186" fill="none" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2.5" />
          <circle cx="420" cy="126" r="4" className="fill-amber-500 stroke-white dark:stroke-slate-900" strokeWidth="1.5" />
          <text x="355" y="64" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-mono font-bold">
            <SvgSymText text="σ_θ = σ₀cos²θ" />
          </text>
          <text x="466" y="114" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">
            <SvgSymText text="τ_max = σ₀/2" />
          </text>
          <text x="416" y="226" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
            <SvgSymText text="At 45°: σ_θ = |τ_θ| = P / (2A)" />
          </text>
          <text x="416" y="242" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
            {isFa ? 'بیشینه برش کششی در زاویه ۴۵ درجه رخ می‌دهد' : 'Maximum shear occurs on 45° slip planes'}
          </text>
        </svg>
      );

    case 'ch02':
      return (
        <svg viewBox="0 0 560 270" className="w-full h-auto select-none">
          {renderSvgDefs()}
          {/* Left: Normal Strain & Small-Displacement Projection */}
          <rect x="14" y="14" width="260" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="144" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'کرنش نرمال و تقریب جابجایی کوچک' : 'Normal Strain & Small-Angle Projection'}
          </text>
          <line x1="36" y1="62" x2="36" y2="148" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="3" />
          {/* Original length */}
          <rect x="36" y="88" width="150" height="34" className="fill-slate-200/80 dark:fill-slate-800 stroke-slate-500" strokeWidth="1.4" strokeDasharray="4 2" />
          {/* Stretched extension */}
          <rect x="186" y="90" width="44" height="30" className="fill-teal-200/70 dark:fill-teal-900/60 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.6" />
          <line x1="230" y1="105" x2="258" y2="105" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" markerEnd={`url(#${arrTeal})`} />
          <text x="110" y="78" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10.5px] font-mono">
            <SvgSymText text="L₀" />
          </text>
          <text x="208" y="78" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10.5px] font-mono font-bold">δ</text>
          <line x1="36" y1="138" x2="186" y2="138" className="stroke-slate-400" strokeWidth="1.2" />
          <line x1="186" y1="138" x2="230" y2="138" className="stroke-teal-600" strokeWidth="1.8" />
          <text x="144" y="170" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[11px] font-mono font-bold">
            <SvgSymText text="ε = δ / L₀ = (L_f − L₀) / L₀" />
          </text>
          <text x="144" y="196" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
            <SvgSymText text="Axial projection: δ ≈ Δx·cosθ + Δy·sinθ" />
          </text>
          <text x="144" y="218" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
            <SvgSymText text="1 με = 10⁻⁶ m/m = 10⁻⁶ mm/mm" />
          </text>

          {/* Right: Shear Strain Angular Distortion */}
          <rect x="286" y="14" width="260" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="416" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'اعوجاج زاویه‌ای و کرنش برشی (رادیان)' : 'Angular Distortion & Shear Strain γ'}
          </text>
          {/* Original dashed square */}
          <rect x="350" y="72" width="110" height="92" fill="none" className="stroke-slate-400" strokeWidth="1.4" strokeDasharray="4 3" />
          {/* Sheared parallelogram */}
          <polygon points="350,164 460,164 494,76 384,76" className="fill-amber-100/60 dark:fill-amber-950/40 stroke-amber-700 dark:stroke-amber-400" strokeWidth="2" />
          {/* Δx arrow at top */}
          <line x1="350" y1="62" x2="384" y2="62" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2" markerEnd={`url(#${arrRose})`} />
          <text x="367" y="55" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">Δx</text>
          {/* Angle markers */}
          <text x="365" y="132" className="fill-amber-700 dark:fill-amber-300 text-[10.5px] font-mono font-bold">γ</text>
          <text x="392" y="152" className="fill-slate-700 dark:fill-slate-200 text-[10.5px] font-mono">θ′</text>
          <text x="416" y="192" textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 text-[11px] font-mono font-bold">
            <SvgSymText text="γ = π/2 − θ′ (radians)" />
          </text>
          <text x="416" y="214" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
            <SvgSymText text="Small angle: γ ≈ Δx / h" />
          </text>
          <text x="416" y="234" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
            {isFa ? 'کاهش زاویه ۹۰° بین +x و +y = کرنش برشی مثبت' : 'Acute angle decrease (< 90°) = positive +γ'}
          </text>
        </svg>
      );

    case 'ch03':
      return (
        <svg viewBox="0 0 560 270" className="w-full h-auto select-none">
          {renderSvgDefs()}
          {/* Left: Full Stress-Strain Curve (Ductile vs Brittle vs 0.2% Offset) */}
          <rect x="14" y="14" width="338" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="183" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'نمودار کامل تنش–کرنش (فولاد نرم در برابر آلومینیوم و چدن ترد)' : 'Stress–Strain Curves: Ductile Steel vs. 0.2% Offset vs. Brittle'}
          </text>
          {/* Axes */}
          <line x1="48" y1="214" x2="332" y2="214" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.6" markerEnd={`url(#${arrTeal})`} />
          <line x1="48" y1="214" x2="48" y2="50" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.6" markerEnd={`url(#${arrTeal})`} />
          <text x="336" y="218" className="fill-slate-600 dark:fill-slate-300 text-[10.5px] font-mono">ε</text>
          <text x="42" y="45" className="fill-slate-600 dark:fill-slate-300 text-[10.5px] font-mono">σ</text>

          {/* Ductile mild steel curve */}
          <path d="M 48 214 L 78 124 L 84 128 L 116 128 Q 178 62 238 66 Q 274 70 302 108" fill="none" className="stroke-teal-600 dark:stroke-teal-400" strokeWidth="2.6" />
          {/* Fracture X */}
          <circle cx="302" cy="108" r="3.5" className="fill-rose-600" />
          {/* 0.2% offset line + aluminum curve */}
          <path d="M 48 214 L 72 142 Q 112 104 205 102" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2" strokeDasharray="5 2" />
          <line x1="62" y1="214" x2="88" y2="136" className="stroke-sky-500" strokeWidth="1.2" strokeDasharray="3 2" />
          {/* Brittle cast iron */}
          <path d="M 48 214 Q 62 146 82 96" fill="none" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.2" />
          <circle cx="82" cy="96" r="3.2" className="fill-amber-600" />

          {/* Annotations */}
          <circle cx="78" cy="124" r="3" className="fill-teal-700" />
          <circle cx="238" cy="66" r="3.5" className="fill-emerald-600" />
          <text x="86" y="142" className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-mono font-bold">
            <SvgSymText text="σ_Y (Yield)" />
          </text>
          <text x="235" y="57" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[9.5px] font-mono font-bold">
            <SvgSymText text="σ_U (UTS)" />
          </text>
          <text x="306" y="96" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[9.5px] font-mono">
            {isFa ? 'گسیختگی' : 'Fracture'}
          </text>
          <text x="88" y="88" className="fill-amber-700 dark:fill-amber-400 text-[9px] font-mono">
            {isFa ? 'مصالح ترد' : 'Brittle'}
          </text>
          <text x="195" y="96" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-mono">0.2% Offset</text>
          <text x="58" y="182" className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-mono font-bold">E = σ/ε</text>
          <text x="190" y="236" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
            {isFa ? 'منطقه الاستیک (شیب E) ← پلاستیسیته ← سخت‌شدگی ← گلویی‌شدن' : 'Elastic slope E → Yield plateau → Hardening → Necking'}
          </text>

          {/* Right: Poisson Lateral Contraction & Elastic Constants */}
          <rect x="362" y="14" width="184" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="454" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'انقباض عرضی پواسون (ν)' : 'Poisson Contraction (ν)'}
          </text>
          {/* Original dashed box */}
          <rect x="394" y="64" width="100" height="58" fill="none" className="stroke-slate-400" strokeWidth="1.4" strokeDasharray="4 2" />
          {/* Stretched thinner box */}
          <rect x="384" y="73" width="136" height="40" className="fill-teal-100/70 dark:fill-teal-950/60 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
          <line x1="520" y1="93" x2="540" y2="93" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" markerEnd={`url(#${arrTeal})`} />
          <line x1="454" y1="52" x2="454" y2="71" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="1.6" markerEnd={`url(#${arrRose})`} />
          <line x1="454" y1="134" x2="454" y2="115" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="1.6" markerEnd={`url(#${arrRose})`} />
          <text x="454" y="156" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">
            <SvgSymText text="ν = −ε_lat / ε_long" />
          </text>
          <text x="454" y="180" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[10px] font-mono font-bold">
            <SvgSymText text="G = E / [2(1 + ν)]" />
          </text>
          <text x="454" y="204" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono">
            <SvgSymText text="0 < ν ≤ 0.5 (Metals ~0.3)" />
          </text>
          <text x="454" y="226" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
            {isFa ? 'افزایش طول = کاهش عرض هم‌زمان' : 'Axial stretch causes lateral thinning'}
          </text>
        </svg>
      );

    case 'ch04':
      return (
        <svg viewBox="0 0 560 270" className="w-full h-auto select-none">
          {renderSvgDefs()}
          {/* Left: Factor of Safety Margin Bar */}
          <rect x="14" y="14" width="246" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="137" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'ضریب اطمینان (FS) و حاشیه تنش مجاز' : 'Factor of Safety Margin'}
          </text>
          {/* Scale bar */}
          <rect x="64" y="58" width="36" height="148" rx="4" className="fill-slate-200 dark:fill-slate-800 stroke-slate-400" />
          {/* Failure zone */}
          <rect x="64" y="58" width="36" height="58" rx="4" className="fill-rose-500/75" />
          {/* Allowable safe zone */}
          <rect x="64" y="116" width="36" height="90" rx="4" className="fill-emerald-600/80" />
          <line x1="56" y1="58" x2="112" y2="58" className="stroke-rose-600" strokeWidth="2" />
          <line x1="56" y1="116" x2="112" y2="116" className="stroke-emerald-700" strokeWidth="2" />
          <text x="118" y="64" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">
            <SvgSymText text="σ_fail (σ_Y or σ_U)" />
          </text>
          <text x="118" y="120" className="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-mono font-bold">
            <SvgSymText text="σ_allow = σ_fail / FS" />
          </text>
          <text x="118" y="156" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
            <SvgSymText text="Design: σ_actual ≤ σ_allow" />
          </text>
          <text x="118" y="182" className="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono">
            <SvgSymText text="A_req ≥ P / σ_allow" />
          </text>
          <text x="137" y="232" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
            {isFa ? 'همواره ضریب اطمینان FS ≥ 1.0 و معمولاً 1.5 تا 3.0' : 'Typical structural FS = 1.67 to 3.0'}
          </text>

          {/* Right: Stress Concentration Profile Around Circular Hole */}
          <rect x="272" y="14" width="274" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="409" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'تمرکز تنش کنار سوراخ (σ_max = K_t · σ_nom)' : 'Stress Concentration at Circular Hole'}
          </text>
          {/* Perforated plate */}
          <rect x="306" y="72" width="160" height="90" rx="3" className="fill-slate-200/70 dark:fill-slate-800 stroke-slate-500" strokeWidth="1.5" />
          <circle cx="386" cy="117" r="18" className="fill-white dark:fill-[#0B1722] stroke-rose-600 dark:stroke-rose-400" strokeWidth="1.8" />
          {/* Stress spike profile next to hole */}
          <path d="M 386 72 L 424 72 L 424 98 L 444 98 L 424 98 M 386 162 L 424 162 L 424 136 L 444 136" fill="none" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.4" />
          <path d="M 412 72 Q 414 96 446 98" fill="none" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2.4" />
          <path d="M 412 162 Q 414 138 446 136" fill="none" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2.4" />
          {/* Load arrows */}
          <line x1="286" y1="117" x2="305" y2="117" className="stroke-teal-700" strokeWidth="2" markerEnd={`url(#${arrTeal})`} />
          <line x1="468" y1="117" x2="492" y2="117" className="stroke-teal-700" strokeWidth="2" markerEnd={`url(#${arrTeal})`} />
          <text x="454" y="102" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">
            <SvgSymText text="σ_max ≈ 3 σ_nom" />
          </text>
          <text x="409" y="196" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[10.5px] font-mono font-bold">
            <SvgSymText text="σ_max = K_t · (P / A_net)" />
          </text>
          <text x="409" y="218" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px]">
            {isFa ? 'فلزات نرم با تسلیم موضعی اوج تنش را تعدیل می‌کنند؛ مصالح ترد حساس‌اند' : 'Ductile metals redistribute locally; brittle/fatigue parts fail at K_t'}
          </text>
        </svg>
      );

    case 'ch05':
      return (
        <svg viewBox="0 0 560 270" className="w-full h-auto select-none">
          {renderSvgDefs()}
          {/* Top: Stepped Compound Bar */}
          <rect x="14" y="14" width="532" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="280" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'میله پله‌ای محوری + نمودار نیروی داخلی N(x) + سازگاری تغییرطول' : 'Stepped Axial Bar, N(x) Diagram & Thermal Compatibility'}
          </text>
          {/* Wall */}
          <line x1="46" y1="48" x2="46" y2="120" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="4" />
          {/* Seg 1 (thick) */}
          <rect x="46" y="64" width="140" height="38" className="fill-teal-100/80 dark:fill-teal-950/60 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.6" />
          {/* Seg 2 (thin) */}
          <rect x="186" y="72" width="130" height="22" className="fill-sky-100/80 dark:fill-sky-950/60 stroke-sky-700 dark:stroke-sky-400" strokeWidth="1.6" />
          <line x1="186" y1="83" x2="152" y2="83" className="stroke-rose-600" strokeWidth="2.2" markerEnd={`url(#${arrRose})`} />
          <line x1="316" y1="83" x2="352" y2="83" className="stroke-amber-600" strokeWidth="2.2" markerEnd={`url(#${arrAmber})`} />
          <text x="116" y="58" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-mono">
            <SvgSymText text="Seg 1: L₁, A₁, E₁" />
          </text>
          <text x="251" y="66" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9.5px] font-mono">
            <SvgSymText text="Seg 2: L₂, A₂, E₂" />
          </text>
          <text x="168" y="114" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">
            <SvgSymText text="P_B" />
          </text>
          <text x="358" y="87" className="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono font-bold">
            <SvgSymText text="P_C" />
          </text>

          {/* N(x) step diagram below */}
          <line x1="46" y1="168" x2="330" y2="168" className="stroke-slate-400" strokeWidth="1.3" />
          <rect x="46" y="168" width="140" height="32" className="fill-rose-500/20 stroke-rose-600" strokeWidth="1.8" />
          <rect x="186" y="142" width="130" height="26" className="fill-teal-500/25 stroke-teal-600" strokeWidth="1.8" />
          <text x="116" y="188" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">
            <SvgSymText text="N₁ = P_C − P_B" />
          </text>
          <text x="251" y="158" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-mono font-bold">
            <SvgSymText text="N₂ = +P_C" />
          </text>

          {/* Right box: Superposition & Thermal Rules */}
          <rect x="376" y="54" width="154" height="178" rx="8" className="fill-white dark:fill-[#122333] stroke-slate-200 dark:stroke-slate-700" />
          <text x="453" y="76" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10.5px] font-bold">
            {isFa ? 'جمع آثار و سازگاری' : 'Compatibility Rules'}
          </text>
          <text x="453" y="102" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-mono font-bold">
            <SvgSymText text="δ = Σ (N_i L_i) / (E_i A_i)" />
          </text>
          <text x="453" y="130" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono font-bold">
            <SvgSymText text="δ_T = α · ΔT · L" />
          </text>
          <text x="453" y="158" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">
            <SvgSymText text="Fixed-Fixed: δ_P + δ_T = 0" />
          </text>
          <text x="453" y="188" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono">
            <SvgSymText text="σ_T = −E α ΔT" />
          </text>
          <text x="453" y="214" textAnchor="middle" className="fill-slate-500 text-[9px]">
            {isFa ? 'تنش حرارتی فقط در مهاربندی' : 'Thermal stress only if restrained'}
          </text>
        </svg>
      );

    case 'ch06':
      return (
        <svg viewBox="0 0 560 270" className="w-full h-auto select-none">
          {renderSvgDefs()}
          {/* Left: Solid vs Hollow Linear Torsion Shear Profile */}
          <rect x="14" y="14" width="272" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="150" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'توزیع خطی تنش برشی پیچشی (توپر و لوله)' : 'Linear Torsional Shear Profile: Solid vs. Pipe'}
          </text>
          {/* Solid cross section */}
          <circle cx="88" cy="116" r="46" className="fill-teal-100/70 dark:fill-teal-950/60 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <line x1="88" y1="116" x2="134" y2="116" className="stroke-slate-500" strokeWidth="1.2" />
          {/* Linear shear stress arrows radially */}
          <line x1="88" y1="100" x2="96" y2="100" className="stroke-rose-600" strokeWidth="1.5" markerEnd={`url(#${arrRose})`} />
          <line x1="88" y1="84" x2="108" y2="84" className="stroke-rose-600" strokeWidth="1.8" markerEnd={`url(#${arrRose})`} />
          <line x1="88" y1="70" x2="122" y2="70" className="stroke-rose-600" strokeWidth="2.2" markerEnd={`url(#${arrRose})`} />
          <text x="128" y="68" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">
            <SvgSymText text="τ_max" />
          </text>
          {/* Hollow pipe */}
          <circle cx="214" cy="116" r="46" className="fill-amber-100/80 dark:fill-amber-950/50 stroke-amber-700 dark:stroke-amber-400" strokeWidth="2" />
          <circle cx="214" cy="116" r="26" className="fill-white dark:fill-[#0B1722] stroke-amber-700 dark:stroke-amber-400" strokeWidth="1.6" />
          <text x="214" y="120" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-mono">
            <SvgSymText text="r_i → c" />
          </text>
          <text x="150" y="190" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[10.5px] font-mono font-bold">
            <SvgSymText text="τ(ρ) = T·ρ / J   ,   φ = TL / (GJ)" />
          </text>
          <text x="150" y="212" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono">
            <SvgSymText text="J_solid = πc⁴/2  |  J_pipe = π(c⁴ − r_i⁴)/2" />
          </text>
          <text x="150" y="236" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
            {isFa ? 'مغز شفت تنش ناچیزی دارد؛ لوله توخالی بهینه‌تر است' : 'Core carries little shear; hollow pipe maximizes J/weight'}
          </text>

          {/* Right: Gear Train & Power Transmission */}
          <rect x="298" y="14" width="248" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="422" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'انتقال توان (P=Tω) و نسبت دنده‌ها' : 'Power & Gear-Train Compatibility'}
          </text>
          <circle cx="378" cy="108" r="28" className="fill-sky-100/70 dark:fill-sky-950/60 stroke-sky-700 dark:stroke-sky-400" strokeWidth="2" strokeDasharray="5 2" />
          <circle cx="448" cy="108" r="42" className="fill-teal-100/70 dark:fill-teal-950/60 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" strokeDasharray="5 2" />
          <circle cx="406" cy="108" r="4" className="fill-rose-600" />
          <text x="378" y="112" textAnchor="middle" className="fill-sky-800 dark:fill-sky-300 text-[10px] font-mono font-bold">
            <SvgSymText text="r_A, φ_A" />
          </text>
          <text x="448" y="112" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[10px] font-mono font-bold">
            <SvgSymText text="r_B, φ_B" />
          </text>
          <text x="422" y="176" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">
            <SvgSymText text="r_A·φ_A = r_B·φ_B  |  T_B/T_A = r_B/r_A" />
          </text>
          <text x="422" y="200" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[10.5px] font-mono font-bold">
            <SvgSymText text="P = T·ω = 2πfT" />
          </text>
          <text x="422" y="228" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
            {isFa ? 'در نقطه تماس دو دنده طول کمان و نیروی مماسی برابرند' : 'Meshed pitch circles match tangential force and arc'}
          </text>
        </svg>
      );

    case 'ch07':
      return (
        <svg viewBox="0 0 560 270" className="w-full h-auto select-none">
          {renderSvgDefs()}
          <rect x="14" y="14" width="532" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="280" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'زنجیره انتگرال‌گیری گرافیکی: بار w(x) ← برش V(x) ← لنگر خمشی M(x)' : 'Graphical Integration Cascade: Load w(x) → Shear V(x) → Moment M(x)'}
          </text>
          {/* Tier 1: Beam Load w(x) + P */}
          <line x1="64" y1="74" x2="334" y2="74" className="stroke-slate-700 dark:stroke-slate-200" strokeWidth="3" />
          <polygon points="64,74 58,84 70,84" className="fill-slate-600" />
          <polygon points="334,74 328,84 340,84" className="fill-slate-600" />
          {/* UDL */}
          <rect x="64" y="54" width="150" height="18" className="fill-sky-500/20 stroke-sky-600" strokeWidth="1.2" />
          <line x1="254" y1="44" x2="254" y2="71" className="stroke-rose-600" strokeWidth="2.4" markerEnd={`url(#${arrRose})`} />
          <text x="139" y="67" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9.5px] font-mono">w (kN/m)</text>
          <text x="266" y="54" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">P</text>

          {/* Tier 2: Shear Diagram V(x) */}
          <line x1="64" y1="128" x2="340" y2="128" className="stroke-slate-400" strokeWidth="1.2" />
          <path d="M 64 128 L 64 98 L 214 124 L 254 124 L 254 156 L 334 156 L 334 128 Z" className="fill-teal-500/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <circle cx="254" cy="128" r="3.5" className="fill-amber-500" />
          <text x="36" y="131" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-mono font-bold">V(x)</text>

          {/* Tier 3: Moment Diagram M(x) */}
          <line x1="64" y1="216" x2="340" y2="216" className="stroke-slate-400" strokeWidth="1.2" />
          <path d="M 64 216 Q 150 166 214 166 L 254 164 L 334 216 Z" className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
          <circle cx="254" cy="164" r="4" className="fill-rose-600" />
          <text x="36" y="200" className="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono font-bold">M(x)</text>
          <text x="254" y="156" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-mono font-bold">
            <SvgSymText text="M_max (V=0)" />
          </text>

          {/* Right Rules Box */}
          <rect x="360" y="50" width="170" height="190" rx="8" className="fill-white dark:fill-[#122333] stroke-slate-200 dark:stroke-slate-700" />
          <text x="445" y="72" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10.5px] font-bold">
            {isFa ? 'قوانین طلایی V-M' : 'Differential Rules'}
          </text>
          <text x="445" y="98" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-mono font-bold">
            <SvgSymText text="dV/dx = −w(x)" />
          </text>
          <text x="445" y="122" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-mono font-bold">
            <SvgSymText text="ΔV = −∫ w dx" />
          </text>
          <text x="445" y="152" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono font-bold">
            <SvgSymText text="dM/dx = V(x)" />
          </text>
          <text x="445" y="176" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono font-bold">
            <SvgSymText text="ΔM = ∫ V dx (Area)" />
          </text>
          <text x="445" y="204" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-mono font-bold">
            <SvgSymText text="V = 0 ⇒ M is Max/Min" />
          </text>
          <text x="445" y="226" textAnchor="middle" className="fill-slate-500 text-[9px]">
            {isFa ? 'سهمی M در بار یکنواخت w' : 'Linear V → Parabolic M'}
          </text>
        </svg>
      );

    case 'ch08':
      return (
        <svg viewBox="0 0 560 270" className="w-full h-auto select-none">
          {renderSvgDefs()}
          <rect x="14" y="14" width="532" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="280" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'سینماتیک خمش خالص: فرضیه برنولی، تار خنثی و توزیع خطی تنش خمشی' : 'Pure Bending: Neutral Axis, Linear Strain & Flexural Stress Block'}
          </text>
          {/* Left: Curved beam segment */}
          <path d="M 38 78 Q 105 96 172 78 L 172 152 Q 105 170 38 152 Z" className="fill-slate-200/70 dark:fill-slate-800 stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.6" />
          <path d="M 38 115 Q 105 133 172 115" fill="none" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.8" strokeDasharray="4 2" />
          <text x="105" y="108" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[9.5px] font-mono font-bold">NA (σ=0)</text>
          <text x="105" y="68" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-mono">Compression (−)</text>
          <text x="105" y="176" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-mono">Tension (+)</text>

          {/* Center: W-Beam Cross-Section */}
          <path d="M 220 72 L 296 72 L 296 86 L 265 86 L 265 150 L 296 150 L 296 164 L 220 164 L 220 150 L 251 150 L 251 86 L 220 86 Z" className="fill-teal-100/80 dark:fill-teal-950/70 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
          <line x1="206" y1="118" x2="310" y2="118" className="stroke-amber-600" strokeWidth="1.5" strokeDasharray="4 2" />
          <text x="258" y="186" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono">
            {isFa ? 'بال‌ها بیشترین تنش را می‌برند' : 'Flanges carry peak σ'}
          </text>

          {/* Right: Linear Stress Block σ = -My/I */}
          <line x1="395" y1="68" x2="395" y2="168" className="stroke-slate-500" strokeWidth="1.5" />
          <line x1="335" y1="118" x2="455" y2="118" className="stroke-amber-600" strokeWidth="1.2" strokeDasharray="3 2" />
          {/* Top compression triangle */}
          <polygon points="395,118 395,72 345,72" className="fill-rose-500/30 stroke-rose-600" strokeWidth="1.8" />
          {/* Bottom tension triangle */}
          <polygon points="395,118 395,164 445,164" className="fill-teal-500/30 stroke-teal-600" strokeWidth="1.8" />
          <text x="342" y="64" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">
            <SvgSymText text="σ_max = −Mc/I" />
          </text>
          <text x="448" y="178" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-mono font-bold">
            <SvgSymText text="+Mc/I" />
          </text>

          {/* Equations footer */}
          <text x="280" y="218" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[11px] font-mono font-bold">
            <SvgSymText text="σ = −M·y / I    |    σ_max = M / S   (S = I / c)    |    κ = 1/ρ = M / (EI)" />
          </text>
          <text x="280" y="240" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
            {isFa ? 'صفحات تخت پس از خمش تخت می‌مانند؛ تنش از تار خنثی به صورت خطی تا دورترین تار رشد می‌کند' : 'Plane sections remain plane; bending stress varies linearly from 0 at NA to ±Mc/I at outer fibers'}
          </text>
        </svg>
      );

    case 'ch09':
      return (
        <svg viewBox="0 0 560 270" className="w-full h-auto select-none">
          {renderSvgDefs()}
          {/* Left: Parabolic Shear in Rectangle vs I-Beam */}
          <rect x="14" y="14" width="318" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="173" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'توزیع سهموی برش عرضی (مستطیل در برابر جان تیرآهن I)' : 'Parabolic Shear τ = VQ/(Ib): Rect vs. I-Beam Web'}
          </text>
          {/* Rect + parabola */}
          <rect x="34" y="64" width="44" height="106" className="fill-slate-200/70 dark:fill-slate-800 stroke-slate-500" strokeWidth="1.5" />
          <line x1="28" y1="117" x2="156" y2="117" className="stroke-amber-600" strokeWidth="1.2" strokeDasharray="3 2" />
          <line x1="94" y1="64" x2="94" y2="170" className="stroke-slate-500" strokeWidth="1.4" />
          <path d="M 94 64 Q 160 117 94 170" fill="none" className="stroke-teal-600 dark:stroke-teal-400" strokeWidth="2.5" />
          <text x="126" y="106" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-mono font-bold">
            <SvgSymText text="τ_max = 1.5 V/A" />
          </text>
          <text x="86" y="192" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono">Rect (τ=0 at top/bot)</text>

          {/* I-beam + jump at flange-web */}
          <path d="M 192 64 L 244 64 L 244 76 L 224 76 L 224 158 L 244 158 L 244 170 L 192 170 L 192 158 L 212 158 L 212 76 L 192 76 Z" className="fill-sky-100/80 dark:fill-sky-950/60 stroke-sky-700 dark:stroke-sky-400" strokeWidth="1.5" />
          <line x1="258" y1="64" x2="258" y2="170" className="stroke-slate-500" strokeWidth="1.4" />
          <path d="M 258 64 L 266 76 L 304 76 Q 320 117 304 158 L 266 158 L 258 170" fill="none" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2.4" />
          <text x="260" y="192" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-mono font-bold">
            <SvgSymText text="Web carries >90% V!" />
          </text>
          <text x="173" y="232" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[10.5px] font-mono font-bold">
            <SvgSymText text="τ = V·Q / (I·t)    |    Q = A′·ȳ′" />
          </text>

          {/* Right: Built-up Box Beam Fastener Shear Flow */}
          <rect x="344" y="14" width="202" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="445" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'جریان برش و گام میخ q=VQ/I' : 'Shear Flow & Nail Spacing s'}
          </text>
          {/* Top plank + side webs */}
          <rect x="385" y="68" width="120" height="18" className="fill-amber-200/70 dark:fill-amber-900/60 stroke-amber-700" strokeWidth="1.6" />
          <rect x="392" y="86" width="16" height="70" className="fill-slate-200 dark:fill-slate-800 stroke-slate-500" strokeWidth="1.4" />
          <rect x="482" y="86" width="16" height="70" className="fill-slate-200 dark:fill-slate-800 stroke-slate-500" strokeWidth="1.4" />
          <rect x="385" y="156" width="120" height="18" className="fill-amber-200/70 dark:fill-amber-900/60 stroke-amber-700" strokeWidth="1.6" />
          {/* Nail pins */}
          <line x1="400" y1="60" x2="400" y2="96" className="stroke-rose-600" strokeWidth="2.5" />
          <line x1="490" y1="60" x2="490" y2="96" className="stroke-rose-600" strokeWidth="2.5" />
          <text x="445" y="196" textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 text-[10.5px] font-mono font-bold">
            <SvgSymText text="q = V·Q / I  (N/mm)" />
          </text>
          <text x="445" y="218" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">
            <SvgSymText text="n·F_nail = q · s" />
          </text>
          <text x="445" y="238" textAnchor="middle" className="fill-slate-500 text-[9px]">
            {isFa ? 'تعداد ردیف میخ n=2 برای هر دو طرف' : 'Split q across n=2 nail rows'}
          </text>
        </svg>
      );

    case 'ch10':
      return (
        <svg viewBox="0 0 560 270" className="w-full h-auto select-none">
          {renderSvgDefs()}
          <rect x="14" y="14" width="532" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="280" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'منحنی الاستیک تیر، انتگرال‌گیری مضاعف و مقایسه تیر طره با دوسر ساده' : 'Elastic Deflection Curve (EI v″ = M) & Boundary Conditions'}
          </text>
          {/* Left: Cantilever Deflection */}
          <rect x="28" y="48" width="242" height="148" rx="8" className="fill-white dark:fill-[#122333] stroke-slate-200 dark:stroke-slate-700" />
          <text x="149" y="66" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10.5px] font-bold">
            {isFa ? 'تیر طره با بار نوک P' : 'Cantilever Beam (End Load P)'}
          </text>
          <line x1="50" y1="80" x2="50" y2="146" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="4" />
          <line x1="50" y1="98" x2="230" y2="98" className="stroke-slate-400" strokeWidth="1.5" strokeDasharray="4 3" />
          <path d="M 50 98 Q 145 98 230 142" fill="none" className="stroke-teal-600 dark:stroke-teal-400" strokeWidth="2.8" />
          <line x1="230" y1="74" x2="230" y2="95" className="stroke-rose-600" strokeWidth="2" markerEnd={`url(#${arrRose})`} />
          <text x="236" y="84" className="fill-rose-600 text-[10px] font-mono font-bold">P</text>
          <line x1="230" y1="98" x2="230" y2="142" className="stroke-amber-600" strokeWidth="1.5" />
          <text x="235" y="128" className="fill-amber-700 dark:fill-amber-300 text-[9.5px] font-mono font-bold">
            <SvgSymText text="δ_max" />
          </text>
          <text x="149" y="164" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono">
            <SvgSymText text="BC: v(0)=0, θ(0)=0" />
          </text>
          <text x="149" y="182" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-mono font-bold">
            <SvgSymText text="δ_max = PL³/(3EI)  |  θ = PL²/(2EI)" />
          </text>

          {/* Right: Simply Supported Deflection */}
          <rect x="290" y="48" width="242" height="148" rx="8" className="fill-white dark:fill-[#122333] stroke-slate-200 dark:stroke-slate-700" />
          <text x="411" y="66" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[10.5px] font-bold">
            {isFa ? 'تیر دوسر ساده با بار میانی P' : 'Simply Supported (Midspan Load P)'}
          </text>
          <line x1="312" y1="98" x2="510" y2="98" className="stroke-slate-400" strokeWidth="1.5" strokeDasharray="4 3" />
          <polygon points="312,98 306,108 318,108" className="fill-slate-600" />
          <polygon points="510,98 504,108 516,108" className="fill-slate-600" />
          <path d="M 312 98 Q 411 146 510 98" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.8" />
          <line x1="411" y1="74" x2="411" y2="95" className="stroke-rose-600" strokeWidth="2" markerEnd={`url(#${arrRose})`} />
          <text x="418" y="84" className="fill-rose-600 text-[10px] font-mono font-bold">P</text>
          <text x="411" y="164" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono">
            <SvgSymText text="BC: v(0)=0, v(L)=0" />
          </text>
          <text x="411" y="182" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-mono font-bold">
            <SvgSymText text="δ_max = PL³/(48EI)  |  θ_A = PL²/(16EI)" />
          </text>

          {/* Bottom Integration Cascade */}
          <text x="280" y="222" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[11px] font-mono font-bold">
            <SvgSymText text="EI · d²v/dx² = M(x)   →   EI · θ(x) = ∫M dx + C₁   →   EI · v(x) = ∫∫M dx² + C₁x + C₂" />
          </text>
          <text x="280" y="242" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
            {isFa ? 'سختی تیر طره ۱۶ برابر کمتر از تیر دوسر ساده است (PL³/3EI در برابر PL³/48EI)!' : 'Midspan deflection of a simple beam is 16× smaller than a cantilever of equal span and load'}
          </text>
        </svg>
      );

    case 'ch11':
      return (
        <svg viewBox="0 0 560 270" className="w-full h-auto select-none">
          {renderSvgDefs()}
          <rect x="14" y="14" width="532" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="280" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'روش برهم‌نهی در تیرهای نامعین استاتیکی (تیر یکسر گیردار – یکسر غلتکی)' : 'Superposition Compatibility for Statically Indeterminate Propped Cantilever'}
          </text>
          {/* Actual Indeterminate Beam */}
          <rect x="26" y="54" width="152" height="114" rx="8" className="fill-white dark:fill-[#122333] stroke-teal-500/70" />
          <text x="102" y="72" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-bold">
            {isFa ? 'سازه واقعی نامعین' : 'Actual Indeterminate'}
          </text>
          <line x1="42" y1="88" x2="42" y2="128" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="3.5" />
          <line x1="42" y1="108" x2="158" y2="108" className="stroke-slate-700 dark:stroke-slate-200" strokeWidth="2.8" />
          <rect x="42" y="94" width="116" height="12" className="fill-sky-500/25 stroke-sky-600" strokeWidth="1" />
          <circle cx="158" cy="115" r="5" className="fill-amber-500" />
          <text x="102" y="146" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono">
            <SvgSymText text="4 Reactions − 3 Eq = 1°" />
          </text>

          <text x="192" y="114" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[16px] font-bold">=</text>

          {/* Primary Released Cantilever under w */}
          <rect x="206" y="54" width="152" height="114" rx="8" className="fill-white dark:fill-[#122333] stroke-slate-200 dark:stroke-slate-700" />
          <text x="282" y="72" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-bold">
            {isFa ? '۱. تیر معین زیر بار w' : '1. Primary Load (w)'}
          </text>
          <line x1="222" y1="88" x2="222" y2="128" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="3.5" />
          <line x1="222" y1="108" x2="338" y2="108" className="stroke-slate-400" strokeWidth="1.2" strokeDasharray="3 2" />
          <path d="M 222 108 Q 285 108 338 134" fill="none" className="stroke-sky-600" strokeWidth="2.4" />
          <text x="282" y="152" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9.5px] font-mono font-bold">
            <SvgSymText text="Δ_Bw = −wL⁴/(8EI)" />
          </text>

          <text x="372" y="114" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[16px] font-bold">+</text>

          {/* Redundant Force R_B */}
          <rect x="386" y="54" width="152" height="114" rx="8" className="fill-white dark:fill-[#122333] stroke-slate-200 dark:stroke-slate-700" />
          <text x="462" y="72" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-bold">
            {isFa ? '۲. عکس‌العمل اضافی R_B' : '2. Redundant Force'}
          </text>
          <line x1="402" y1="88" x2="402" y2="128" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="3.5" />
          <line x1="402" y1="108" x2="518" y2="108" className="stroke-slate-400" strokeWidth="1.2" strokeDasharray="3 2" />
          <path d="M 402 108 Q 465 108 518 82" fill="none" className="stroke-rose-600" strokeWidth="2.4" />
          <line x1="518" y1="128" x2="518" y2="112" className="stroke-rose-600" strokeWidth="2" markerEnd={`url(#${arrRose})`} />
          <text x="462" y="152" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-mono font-bold">
            <SvgSymText text="Δ_BR = +R_B L³/(3EI)" />
          </text>

          {/* Compatibility Equation Bottom */}
          <text x="280" y="204" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[11px] font-mono font-bold">
            <SvgSymText text="Compatibility: Δ_Bw + Δ_BR = 0   ⇒   −wL⁴/(8EI) + R_B L³/(3EI) = 0   ⇒   R_B = 3wL / 8" />
          </text>
          <text x="280" y="232" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
            {isFa ? 'پس از یافتن عکس‌العمل اضافی R_B، تیر به مسئله معین فصل ۷ تبدیل می‌شود' : 'Once R_B = (3/8)wL is solved from zero-deflection compatibility, standard statics yields all remaining reactions'}
          </text>
        </svg>
      );

    case 'ch12':
      return (
        <svg viewBox="0 0 560 270" className="w-full h-auto select-none">
          {renderSvgDefs()}
          {/* Left: Stress Element */}
          <rect x="14" y="14" width="218" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="123" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'المان تنش دوبعدی' : '2D Plane Stress Element'}
          </text>
          <rect x="78" y="82" width="88" height="88" className="fill-teal-100/70 dark:fill-teal-950/60 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <line x1="166" y1="126" x2="202" y2="126" className="stroke-teal-700" strokeWidth="2" markerEnd={`url(#${arrTeal})`} />
          <line x1="78" y1="126" x2="42" y2="126" className="stroke-teal-700" strokeWidth="2" markerEnd={`url(#${arrTeal})`} />
          <line x1="122" y1="82" x2="122" y2="50" className="stroke-sky-600" strokeWidth="2" markerEnd={`url(#${arrBlue})`} />
          <line x1="122" y1="170" x2="122" y2="202" className="stroke-sky-600" strokeWidth="2" markerEnd={`url(#${arrBlue})`} />
          {/* Shear arrows */}
          <line x1="173" y1="158" x2="173" y2="94" className="stroke-rose-600" strokeWidth="2" markerEnd={`url(#${arrRose})`} />
          <line x1="90" y1="75" x2="154" y2="75" className="stroke-rose-600" strokeWidth="2" markerEnd={`url(#${arrRose})`} />
          <text x="200" y="114" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-mono font-bold">
            <SvgSymText text="σ_x" />
          </text>
          <text x="138" y="60" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-mono font-bold">
            <SvgSymText text="σ_y" />
          </text>
          <text x="188" y="96" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">
            <SvgSymText text="τ_xy" />
          </text>
          <text x="123" y="232" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono">
            <SvgSymText text="Point X(σ_x, −τ_xy)  |  Y(σ_y, +τ_xy)" />
          </text>

          {/* Right: Mohr's Circle */}
          <rect x="244" y="14" width="302" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="395" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'دایره مور تنش: تنش‌های اصلی σ₁,₂ و بیشینه برش R' : 'Mohr’s Circle: Center C, Radius R, Principal Stresses'}
          </text>
          {/* Axes: σ horizontal, τ downward positive */}
          <line x1="264" y1="126" x2="528" y2="126" className="stroke-slate-500" strokeWidth="1.4" markerEnd={`url(#${arrTeal})`} />
          <line x1="316" y1="48" x2="316" y2="206" className="stroke-slate-500" strokeWidth="1.4" />
          <text x="530" y="130" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">σ</text>
          <text x="304" y="206" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">+τ</text>
          {/* Circle */}
          <circle cx="406" cy="126" r="64" className="fill-teal-500/10 stroke-teal-600 dark:stroke-teal-400" strokeWidth="2.5" />
          {/* Diameter X-Y */}
          <line x1="360" y1="170" x2="452" y2="82" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2" />
          <circle cx="406" cy="126" r="3.5" className="fill-amber-500" />
          <circle cx="452" cy="82" r="4" className="fill-rose-600" />
          <circle cx="360" cy="170" r="4" className="fill-sky-600" />
          <circle cx="470" cy="126" r="4" className="fill-emerald-600" />
          <circle cx="342" cy="126" r="4" className="fill-emerald-600" />
          <circle cx="406" cy="62" r="3.5" className="fill-amber-600" />
          <text x="412" y="140" className="fill-amber-700 dark:fill-amber-300 text-[9.5px] font-mono font-bold">C(σ_avg,0)</text>
          <text x="476" y="118" className="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-mono font-bold">σ₁</text>
          <text x="330" y="118" className="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-mono font-bold">σ₂</text>
          <text x="406" y="55" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[9.5px] font-mono font-bold">τ_max = R</text>
          <text x="458" y="78" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-mono">X</text>
          <text x="395" y="232" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[10px] font-mono font-bold">
            <SvgSymText text="2θ_p in Mohr = θ_p × 2   |   R = √[((σ_x−σ_y)/2)² + τ_xy²]" />
          </text>
        </svg>
      );

    case 'ch13':
      return (
        <svg viewBox="0 0 560 270" className="w-full h-auto select-none">
          {renderSvgDefs()}
          {/* Left: 45-deg Rectangular & 60-deg Delta Strain Rosettes */}
          <rect x="14" y="14" width="256" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="142" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'رزت کرنش‌سنج ۳بازویی (۴۵° و ۶۰°)' : '3-Arm Strain Gage Rosettes (45° & 60°)'}
          </text>
          {/* 45 deg rosette */}
          <circle cx="88" cy="118" r="4" className="fill-slate-700 dark:fill-slate-200" />
          <line x1="88" y1="118" x2="152" y2="118" className="stroke-teal-600 dark:stroke-teal-400" strokeWidth="3" />
          <line x1="88" y1="118" x2="134" y2="72" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3" />
          <line x1="88" y1="118" x2="88" y2="54" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="3" />
          <text x="156" y="122" className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-mono font-bold">
            <SvgSymText text="ε_a(0°)" />
          </text>
          <text x="136" y="68" className="fill-amber-700 dark:fill-amber-300 text-[9.5px] font-mono font-bold">
            <SvgSymText text="ε_b(45°)" />
          </text>
          <text x="72" y="50" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-mono font-bold">
            <SvgSymText text="ε_c(90°)" />
          </text>

          {/* 60 deg delta rosette */}
          <circle cx="195" cy="118" r="4" className="fill-slate-700 dark:fill-slate-200" />
          <line x1="195" y1="118" x2="250" y2="118" className="stroke-teal-600 dark:stroke-teal-400" strokeWidth="2.5" />
          <line x1="195" y1="118" x2="222" y2="71" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.5" />
          <line x1="195" y1="118" x2="168" y2="71" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2.5" />
          <text x="206" y="148" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono">0° / 60° / 120°</text>

          <text x="142" y="182" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[10px] font-mono font-bold">
            <SvgSymText text="45° Rosette: ε_x = ε_a, ε_y = ε_c" />
          </text>
          <text x="142" y="202" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono font-bold">
            <SvgSymText text="γ_xy = 2ε_b − (ε_a + ε_c)" />
          </text>
          <text x="142" y="228" textAnchor="middle" className="fill-slate-500 text-[9px]">
            {isFa ? 'کرنش برشی مستقیماً قابل اندازه‌گیری نیست؛ از بازوی b می‌آید' : 'Gages measure normal strain only; 3rd arm unlocks γ_xy'}
          </text>

          {/* Right: Strain Mohr's Circle + Hooke 2D Conversion */}
          <rect x="282" y="14" width="264" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="414" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'دایره مور کرنش و تبدیل به تنش (قانون هوک دوبعدی)' : 'Strain Mohr’s Circle (ε vs γ/2) & 2D Hooke'}
          </text>
          <line x1="304" y1="118" x2="524" y2="118" className="stroke-slate-500" strokeWidth="1.4" />
          <line x1="354" y1="54" x2="354" y2="176" className="stroke-slate-500" strokeWidth="1.4" />
          <circle cx="424" cy="118" r="52" className="fill-sky-500/10 stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.4" />
          <text x="518" y="132" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">ε</text>
          <text x="336" y="62" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">γ/2</text>
          <text x="480" y="110" className="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-mono font-bold">ε₁</text>
          <text x="364" y="110" className="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-mono font-bold">ε₂</text>
          <text x="424" y="60" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[9.5px] font-mono font-bold">γ_max/2 = R</text>
          <text x="414" y="198" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">
            <SvgSymText text="σ₁ = E/(1−ν²) · (ε₁ + ν ε₂)" />
          </text>
          <text x="414" y="220" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px]">
            {isFa ? 'محور عمودی دایره مور کرنش همیشه γ/2 است (نه γ)!' : 'Vertical axis is γ/2 (half engineering shear strain)'}
          </text>
        </svg>
      );

    case 'ch14':
      return (
        <svg viewBox="0 0 560 270" className="w-full h-auto select-none">
          {renderSvgDefs()}
          {/* Left: Cylindrical vs Spherical Pressure Vessel */}
          <rect x="14" y="14" width="290" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="159" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'مخزن استوانه‌ای در برابر کروی جدارنازک (r/t ≥ 10)' : 'Thin-Walled Cylinder vs. Sphere (r/t ≥ 10)'}
          </text>
          {/* Cylinder side view */}
          <rect x="34" y="66" width="136" height="68" rx="20" className="fill-sky-100/70 dark:fill-sky-950/60 stroke-sky-700 dark:stroke-sky-400" strokeWidth="2" />
          {/* Stress element on cylinder */}
          <rect x="90" y="88" width="24" height="24" className="fill-amber-200/80 dark:fill-amber-900/60 stroke-amber-700" strokeWidth="1.5" />
          <line x1="102" y1="88" x2="102" y2="72" className="stroke-rose-600" strokeWidth="2" markerEnd={`url(#${arrRose})`} />
          <line x1="114" y1="100" x2="132" y2="100" className="stroke-teal-700" strokeWidth="2" markerEnd={`url(#${arrTeal})`} />
          <text x="102" y="62" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-mono font-bold">
            <SvgSymText text="σ₁ = pr/t (Hoop)" />
          </text>
          <text x="138" y="103" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-mono font-bold">
            <SvgSymText text="σ₂=pr/2t" />
          </text>

          {/* Sphere */}
          <circle cx="244" cy="100" r="36" className="fill-teal-100/70 dark:fill-teal-950/60 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <ellipse cx="244" cy="100" rx="36" ry="12" fill="none" className="stroke-teal-600/60" strokeWidth="1.2" strokeDasharray="3 2" />
          <text x="244" y="152" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[9.5px] font-mono font-bold">
            <SvgSymText text="σ = pr/(2t) all dir" />
          </text>

          <text x="159" y="192" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[10.5px] font-mono font-bold">
            <SvgSymText text="Cylinder Hoop = 2 × Longitudinal" />
          </text>
          <text x="159" y="216" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px]">
            {isFa ? 'جوش طولی باید ۲ برابر قوی‌تر از جوش حلقوی باشد!' : 'Longitudinal seam carries 2× the hoop force of girth weld'}
          </text>

          {/* Right: Out-of-Plane 3D Mohr's Circle Proof */}
          <rect x="316" y="14" width="230" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="431" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'برش مطلق سه‌بعدی در دیواره مخزن' : '3D Mohr Circle & Max Shear'}
          </text>
          <line x1="336" y1="126" x2="530" y2="126" className="stroke-slate-500" strokeWidth="1.4" />
          <line x1="356" y1="54" x2="356" y2="196" className="stroke-slate-500" strokeWidth="1.4" />
          {/* Outer circle from σ3=0 to σ1=pr/t */}
          <circle cx="432" cy="126" r="76" className="fill-rose-500/10 stroke-rose-600 dark:stroke-rose-400" strokeWidth="2.4" />
          {/* Inner circle from σ2=pr/2t to σ1=pr/t */}
          <circle cx="470" cy="126" r="38" className="fill-teal-500/15 stroke-teal-600 dark:stroke-teal-400" strokeWidth="1.8" strokeDasharray="4 2" />
          <text x="352" y="142" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono">σ₃=0</text>
          <text x="432" y="142" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-mono">σ₂</text>
          <text x="512" y="142" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-mono">σ₁</text>
          <text x="432" y="46" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">
            <SvgSymText text="τ_max,abs = σ₁/2 = pr/(2t)" />
          </text>
          <text x="431" y="218" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px]">
            {isFa ? 'برش مطلق ۲ برابر برش درون‌صفحه است!' : '3D max shear (45° through wall) = 2× in-plane shear!'}
          </text>
        </svg>
      );

    case 'ch15':
      return (
        <svg viewBox="0 0 560 270" className="w-full h-auto select-none">
          {renderSvgDefs()}
          <rect x="14" y="14" width="532" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="280" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'سوپرپوزیشن تنش‌های مرکب (N, V, M, T) در نقاط بحرانی H و K' : 'Combined Loading Stress Superposition Map at Points H & K'}
          </text>
          {/* Left: L-shaped bent bracket/pipe */}
          <line x1="40" y1="62" x2="40" y2="174" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="4" />
          <rect x="40" y="102" width="126" height="28" rx="3" className="fill-teal-100/70 dark:fill-teal-950/60 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
          <rect x="148" y="102" width="26" height="66" rx="3" className="fill-teal-100/70 dark:fill-teal-950/60 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
          <line x1="174" y1="158" x2="210" y2="158" className="stroke-rose-600" strokeWidth="2.2" markerEnd={`url(#${arrRose})`} />
          <text x="215" y="162" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">P</text>
          {/* Cut section A-A */}
          <line x1="78" y1="88" x2="78" y2="146" className="stroke-amber-600" strokeWidth="2" strokeDasharray="4 2" />
          <text x="78" y="82" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[9.5px] font-mono font-bold">Cut A–A</text>
          <text x="122" y="198" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono">
            <SvgSymText text="N=P, V=P_y, M=P·d, T=P·e" />
          </text>

          {/* Right: Circular Cross-Section with H (top) and K (NA side) */}
          <circle cx="316" cy="116" r="46" className="fill-white dark:fill-[#122333] stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <line x1="262" y1="116" x2="370" y2="116" className="stroke-amber-500" strokeWidth="1.3" strokeDasharray="3 2" />
          <circle cx="316" cy="70" r="5" className="fill-rose-600" />
          <circle cx="362" cy="116" r="5" className="fill-sky-600" />
          <text x="316" y="59" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[10.5px] font-mono font-bold">H (Top)</text>
          <text x="380" y="120" className="fill-sky-700 dark:fill-sky-300 text-[10.5px] font-mono font-bold">K (NA)</text>

          {/* Point H vs Point K breakdown */}
          <rect x="412" y="52" width="122" height="82" rx="7" className="fill-rose-50/70 dark:fill-rose-950/30 stroke-rose-300 dark:stroke-rose-800" />
          <text x="473" y="70" textAnchor="middle" className="fill-rose-800 dark:fill-rose-300 text-[10px] font-bold">Point H (Outer)</text>
          <text x="473" y="90" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-mono">
            <SvgSymText text="σ = N/A + Mc/I" />
          </text>
          <text x="473" y="108" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-mono">
            <SvgSymText text="τ = Tc/J  (V→0)" />
          </text>
          <text x="473" y="124" textAnchor="middle" className="fill-rose-600 text-[8.5px]">Q = 0 at top fiber</text>

          <rect x="412" y="144" width="122" height="82" rx="7" className="fill-sky-50/70 dark:fill-sky-950/30 stroke-sky-300 dark:stroke-sky-800" />
          <text x="473" y="162" textAnchor="middle" className="fill-sky-800 dark:fill-sky-300 text-[10px] font-bold">Point K (at NA)</text>
          <text x="473" y="182" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-mono">
            <SvgSymText text="σ = N/A  (M→0)" />
          </text>
          <text x="473" y="200" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-mono">
            <SvgSymText text="τ = Tc/J ± VQ/(It)" />
          </text>
          <text x="473" y="216" textAnchor="middle" className="fill-sky-600 text-[8.5px]">Check τ direction!</text>

          <text x="280" y="242" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
            {isFa ? 'پس از جمع تنش‌های σ و τ در هر نقطه، دایره مور فصل ۱۲ تنش‌های اصلی را می‌دهد' : 'After summing σ and τ at H or K, apply Ch. 12 Mohr’s Circle for σ₁, σ₂, τ_max'}
          </text>
        </svg>
      );

    case 'ch16':
    default:
      return (
        <svg viewBox="0 0 560 270" className="w-full h-auto select-none">
          {renderSvgDefs()}
          {/* Left: Composite T-Section & Parallel Axis Theorem */}
          <rect x="14" y="14" width="268" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="148" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'مرکز سطح (ȳ) و قضیه محورهای موازی (I)' : 'Composite Centroid & Parallel-Axis Theorem'}
          </text>
          {/* Flange */}
          <rect x="78" y="56" width="140" height="26" className="fill-teal-100/80 dark:fill-teal-950/60 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
          {/* Web */}
          <rect x="132" y="82" width="32" height="92" className="fill-sky-100/80 dark:fill-sky-950/60 stroke-sky-700 dark:stroke-sky-400" strokeWidth="1.8" />
          {/* Centroid NA */}
          <line x1="48" y1="100" x2="248" y2="100" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2" strokeDasharray="5 3" />
          <text x="54" y="94" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">NA (ȳ)</text>
          <circle cx="148" cy="69" r="3" className="fill-teal-700" />
          <circle cx="148" cy="128" r="3" className="fill-sky-700" />
          <line x1="168" y1="100" x2="168" y2="128" className="stroke-amber-600" strokeWidth="1.8" />
          <text x="174" y="118" className="fill-amber-700 dark:fill-amber-300 text-[9.5px] font-mono font-bold">
            <SvgSymText text="d₂ = |ȳ−y₂|" />
          </text>
          <text x="148" y="200" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[10px] font-mono font-bold">
            <SvgSymText text="ȳ = Σ(A_i y_i) / ΣA_i" />
          </text>
          <text x="148" y="220" textAnchor="middle" className="fill-sky-800 dark:fill-sky-300 text-[10px] font-mono font-bold">
            <SvgSymText text="I_x = Σ(I_ci + A_i d_i²)" />
          </text>

          {/* Right: Standard Shape Inertias */}
          <rect x="294" y="14" width="252" height="242" rx="10" className="fill-slate-50/80 dark:fill-[#0B1722] stroke-slate-200 dark:stroke-slate-800" />
          <text x="420" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
            {isFa ? 'جدول بصری ممان اینرسی مقاطع پایه' : 'Standard Cross-Section Inertia Profiles'}
          </text>
          {/* Rect */}
          <rect x="316" y="56" width="44" height="32" className="fill-slate-200 dark:fill-slate-800 stroke-slate-600" strokeWidth="1.4" />
          <text x="372" y="76" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-mono font-bold">
            <SvgSymText text="I = bh³/12" />
          </text>
          {/* Triangle */}
          <polygon points="316,138 360,138 338,100" className="fill-amber-100 dark:fill-amber-950/60 stroke-amber-700" strokeWidth="1.4" />
          <text x="372" y="122" className="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono font-bold">
            <SvgSymText text="I = bh³/36  (ȳ=h/3)" />
          </text>
          {/* Circle */}
          <circle cx="338" cy="176" r="20" className="fill-sky-100 dark:fill-sky-950/60 stroke-sky-700" strokeWidth="1.4" />
          <text x="372" y="174" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-mono font-bold">
            <SvgSymText text="I = πr⁴/4 = πd⁴/64" />
          </text>
          <text x="372" y="190" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-mono font-bold">
            <SvgSymText text="J = πr⁴/2 = 2I" />
          </text>
          <text x="420" y="226" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
            {isFa ? 'پایه تمام فرمول‌های خمش، برش، پیچش و کمانش' : 'Foundation of flexure, shear, torsion & buckling'}
          </text>
        </svg>
      );
  }
};
