import { StrengthLabLauncher, chapterBenches } from '../strength-lab/StrengthLabLauncher';
import React, { Suspense, lazy, memo, useState, useEffect } from 'react';
import { RotateCcw, CheckCircle2, AlertTriangle } from 'lucide-react';
import { RichMathText, SvgSymText } from '../lesson/TextbookMath';
import { UniversityGlassButton } from '../university-glass';

const StressStrainLab = lazy(() =>
  import('../mechanics/StressStrainLab').then((m) => ({ default: m.StressStrainLab }))
);

import type { LangMode } from '../../contracts/app';
export type { LangMode };

interface ChapterSandboxProps {
  chapterId: string;
  langMode: LangMode;
}

interface SliderControlProps {
  labelFa: string;
  labelEn: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  langMode: LangMode;
  onChange: (v: number) => void;
}

function SliderControl({
  labelFa,
  labelEn,
  value,
  min,
  max,
  step,
  unit,
  langMode,
  onChange,
}: SliderControlProps) {
  const title =
    langMode === 'bi'
      ? `${labelFa} · ${labelEn}`
      : langMode === 'fa'
      ? labelFa
      : labelEn;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-slate-700 dark:text-slate-300 truncate">
          <RichMathText text={title} />
        </span>
        <span className="font-mono-tabular font-semibold text-teal-700 dark:text-teal-400 shrink-0" dir="ltr">
          {value} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-700 dark:accent-teal-400"
      />
    </div>
  );
}

interface MetricRowProps {
  labelFa: string;
  labelEn: string;
  value: string;
  langMode: LangMode;
  highlight?: boolean;
}

function MetricRow({ labelFa, labelEn, value, langMode, highlight }: MetricRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5 border-b border-slate-100 dark:border-slate-800/80 last:border-b-0 text-xs">
      <span className="text-slate-600 dark:text-slate-400 truncate">
        <RichMathText
          text={langMode === 'bi' ? `${labelFa} (${labelEn})` : langMode === 'fa' ? labelFa : labelEn}
        />
      </span>
      <span
        dir="ltr"
        className={`font-mono-tabular font-semibold shrink-0 ${
          highlight ? 'text-teal-700 dark:text-teal-400' : 'text-slate-900 dark:text-slate-100'
        }`}
      >
        {value}
      </span>
    </div>
  );
}

export const ChapterSandbox: React.FC<ChapterSandboxProps> = memo(({ chapterId, langMode }) => {
  // General parameters reused cleanly with chapter-appropriate defaults
  const [p1, setP1] = useState<number>(60);
  const [p2, setP2] = useState<number>(500);
  const [p3, setP3] = useState<number>(30);

  // Reset sensible defaults per chapter
  const resetDefaults = () => {
    switch (chapterId) {
      case 'ch01':
        setP1(80); setP2(400); setP3(30); break; // P(kN), A(mm²), θ(deg)
      case 'ch02':
        setP1(1.8); setP2(1200); setP3(0.4); break; // δ(mm), L(mm), γ(mrad)
      case 'ch03':
        setP1(200); setP2(160); setP3(0.3); break; // E(GPa), σ(MPa), ν
      case 'ch04':
        setP1(90); setP2(250); setP3(600); break; // P(kN), σ_Y(MPa), A(mm²)
      case 'ch05':
        setP1(60); setP2(2.5); setP3(45); break; // P(kN), L(m), ΔT(°C)
      case 'ch06':
        setP1(850); setP2(25); setP3(1.5); break; // T(N·m), r(mm), L(m)
      case 'ch07':
        setP1(40); setP2(6); setP3(0.4); break; // P(kN), L(m), a/L
      case 'ch08':
        setP1(24); setP2(120); setP3(240); break; // M(kN·m), b(mm), h(mm)
      case 'ch09':
        setP1(60); setP2(100); setP3(200); break; // V(kN), b(mm), h(mm)
      case 'ch10':
        setP1(30); setP2(4); setP3(12); break; // P(kN), L(m), EI(MN·m²)
      case 'ch11':
        setP1(12); setP2(4); setP3(1); break; // w(kN/m), L(m), mode
      case 'ch12':
        setP1(80); setP2(-20); setP3(40); break; // σx, σy, τxy (MPa)
      case 'ch13':
        setP1(420); setP2(-140); setP3(300); break; // εx, εy, γxy (με)
      case 'ch14':
        setP1(2.4); setP2(400); setP3(12); break; // p(MPa), r(mm), t(mm)
      case 'ch15':
        setP1(50); setP2(1.8); setP3(900); break; // P(kN), M(kN·m), T(N·m) on d=60mm
      case 'ch16':
        setP1(140); setP2(20); setP3(160); break; // bf(mm), tf(mm), hw(mm)
      default:
        setP1(50); setP2(400); setP3(25);
    }
  };

  useEffect(() => {
    resetDefaults();
  }, [chapterId]);

  const titleText =
    langMode === 'bi'
      ? 'آزمایشگاه تعاملی فرمول‌های این فصل · Interactive Chapter Sandbox'
      : langMode === 'fa'
      ? 'آزمایشگاه تعاملی فرمول‌های این فصل'
      : 'Interactive Chapter Formula Sandbox';

  const resetText =
    langMode === 'bi' ? 'بازنشانی · Reset' : langMode === 'fa' ? 'بازنشانی' : 'Reset';

  // Compute live engineering values and SVG diagram per chapter
  const renderSimulation = () => {
    switch (chapterId) {
      case 'ch01': {
        const P = p1; // kN
        const A = p2; // mm²
        const theta = p3; // deg
        const rad = (theta * Math.PI) / 180;
        const sigma0 = (P * 1000) / A; // MPa
        const sigmaTheta = sigma0 * Math.cos(rad) ** 2;
        const tauTheta = -sigma0 * Math.sin(rad) * Math.cos(rad);
        return {
          svg: (
            <svg viewBox="0 0 340 190" className="w-full h-44 select-none">
              <defs>
                <marker id="arrTeal" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                  <path d="M0,0 L6,3 L0,6 Z" className="fill-teal-600 dark:fill-teal-400" />
                </marker>
                <marker id="arrAmber" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                  <path d="M0,0 L6,3 L0,6 Z" className="fill-amber-600 dark:fill-amber-400" />
                </marker>
              </defs>
              {/* Axial bar */}
              <rect x="60" y="65" width="220" height="60" rx="4" className="fill-teal-50 dark:fill-teal-950/60 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
              {/* Inclined cut plane */}
              <line
                x1={170 - 30 * Math.tan(rad)}
                y1="65"
                x2={170 + 30 * Math.tan(rad)}
                y2="125"
                className="stroke-amber-600 dark:stroke-amber-400"
                strokeWidth="2.5"
                strokeDasharray="4 2"
              />
              {/* Force arrows */}
              <line x1="55" y1="95" x2="18" y2="95" className="stroke-teal-600 dark:stroke-teal-400" strokeWidth="2.5" markerEnd="url(#arrTeal)" />
              <line x1="285" y1="95" x2="322" y2="95" className="stroke-teal-600 dark:stroke-teal-400" strokeWidth="2.5" markerEnd="url(#arrTeal)" />
              <text x="20" y="83" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-mono">P={P} kN</text>
              <text x="275" y="83" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-mono">P={P} kN</text>
              <text x="148" y="48" className="fill-amber-700 dark:fill-amber-400 text-[11px] font-mono">θ = {theta}°</text>
              <text x="108" y="155" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">
                <SvgSymText text={`σ_θ = ${sigmaTheta.toFixed(1)} MPa · |τ_θ| = ${Math.abs(tauTheta).toFixed(1)} MPa`} />
              </text>
            </svg>
          ),
          controls: (
            <>
              <SliderControl labelFa="نیروی محوری P" labelEn="Axial Load P" value={p1} min={10} max={200} step={5} unit="kN" langMode={langMode} onChange={setP1} />
              <SliderControl labelFa="مساحت مقطع A" labelEn="Area A" value={p2} min={100} max={1200} step={25} unit="mm²" langMode={langMode} onChange={setP2} />
              <SliderControl labelFa="زاویه صفحه مایل θ" labelEn="Plane Angle θ" value={p3} min={0} max={75} step={5} unit="°" langMode={langMode} onChange={setP3} />
            </>
          ),
          metrics: (
            <>
              <MetricRow labelFa="تنش محوری پایه (P/A)" labelEn="Axial Stress σ₀" value={`${sigma0.toFixed(2)} MPa`} langMode={langMode} highlight />
              <MetricRow labelFa="تنش نرمال صفحه مایل" labelEn="Normal Stress σ_θ" value={`${sigmaTheta.toFixed(2)} MPa`} langMode={langMode} />
              <MetricRow labelFa="تنش برشی صفحه مایل" labelEn="Shear Stress |τ_θ|" value={`${Math.abs(tauTheta).toFixed(2)} MPa`} langMode={langMode} />
            </>
          ),
        };
      }
      case 'ch02': {
        const delta = p1; // mm
        const L = p2; // mm
        const strainMicro = (delta / L) * 1e6;
        const stretchPx = Math.min(48, (delta / 5) * 48);
        return {
          svg: (
            <svg viewBox="0 0 340 190" className="w-full h-44 select-none">
              <rect x="40" y="55" width="180" height="28" rx="3" className="fill-slate-200 dark:fill-slate-800 stroke-slate-400 dark:stroke-slate-600" strokeDasharray="3 3" strokeWidth="1.5" />
              <text x="115" y="45" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono">L₀ = {L} mm</text>
              <rect x="40" y="102" width={180 + stretchPx} height="28" rx="3" className="fill-teal-50 dark:fill-teal-950/70 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
              <rect x="220" y="102" width={stretchPx} height="28" className="fill-amber-400/35 stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.5" />
              <text x="215" y="148" className="fill-amber-700 dark:fill-amber-400 text-[11px] font-mono">δ = +{delta.toFixed(2)} mm</text>
              <text x="95" y="172" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-mono">ε = {strainMicro.toFixed(0)} με</text>
            </svg>
          ),
          controls: (
            <>
              <SliderControl labelFa="تغییرطول δ" labelEn="Elongation δ" value={p1} min={0.2} max={5.0} step={0.1} unit="mm" langMode={langMode} onChange={setP1} />
              <SliderControl labelFa="طول اولیه L" labelEn="Initial Length L" value={p2} min={200} max={3000} step={50} unit="mm" langMode={langMode} onChange={setP2} />
            </>
          ),
          metrics: (
            <>
              <MetricRow labelFa="کرنش نرمال (بر حسب میکروکرنش)" labelEn="Normal Strain ε" value={`${strainMicro.toFixed(1)} με`} langMode={langMode} highlight />
              <MetricRow labelFa="کرنش درصدی" labelEn="Percent Elongation" value={`${((delta / L) * 100).toFixed(4)} %`} langMode={langMode} />
            </>
          ),
        };
      }
      case 'ch03': {
        const E = p1; // GPa
        const sigma = p2; // MPa
        const nu = p3;
        const epsLong = (sigma / (E * 1000)) * 1e6; // με
        const epsLat = -nu * epsLong;
        const G = E / (2 * (1 + nu));
        const epsAt300 = (300 / (E * 1000)) * 1e6; // με at top σ=300 MPa (max 6000 με when E=50 GPa)
        const lineEndX = 40 + (epsAt300 / 6000) * 240;
        const barX = 40 + (epsLong / 6000) * 240;
        const curveY = 145 - (sigma / 300) * 110;
        return {
          svg: (
            <svg viewBox="0 0 340 190" className="w-full h-44 select-none">
              <line x1="40" y1="145" x2="292" y2="145" className="stroke-slate-400" strokeWidth="1.5" />
              <line x1="40" y1="145" x2="40" y2="25" className="stroke-slate-400" strokeWidth="1.5" />
              <line x1="40" y1="145" x2={lineEndX.toFixed(1)} y2="35" className="stroke-teal-600 dark:stroke-teal-400" strokeWidth="2.5" />
              <line x1="40" y1={curveY.toFixed(1)} x2={barX.toFixed(1)} y2={curveY.toFixed(1)} strokeDasharray="3 2" className="stroke-amber-500/60" strokeWidth="1" />
              <line x1={barX.toFixed(1)} y1={curveY.toFixed(1)} x2={barX.toFixed(1)} y2="145" strokeDasharray="3 2" className="stroke-amber-500/60" strokeWidth="1" />
              <circle cx={barX.toFixed(1)} cy={curveY.toFixed(1)} r="5" className="fill-amber-500 stroke-white" strokeWidth="1.5" />
              <text x="255" y="162" className="fill-slate-500 text-[11px] font-mono">ε (με)</text>
              <text x="12" y="32" className="fill-slate-500 text-[11px] font-mono">σ</text>
              <text x="68" y="177" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-mono">
                E={E} GPa · G={G.toFixed(1)} GPa · ν={nu.toFixed(2)}
              </text>
            </svg>
          ),
          controls: (
            <>
              <SliderControl labelFa="مدول یانگ E" labelEn="Young’s Modulus E" value={p1} min={50} max={250} step={5} unit="GPa" langMode={langMode} onChange={setP1} />
              <SliderControl labelFa="تنش محوری σ" labelEn="Normal Stress σ" value={p2} min={20} max={300} step={10} unit="MPa" langMode={langMode} onChange={setP2} />
              <SliderControl labelFa="ضریب پواسون ν" labelEn="Poisson’s Ratio ν" value={p3} min={0.15} max={0.45} step={0.01} unit="" langMode={langMode} onChange={setP3} />
            </>
          ),
          metrics: (
            <>
              <MetricRow labelFa="کرنش طولی ε_long" labelEn="Longitudinal Strain" value={`${epsLong.toFixed(0)} με`} langMode={langMode} highlight />
              <MetricRow labelFa="کرنش عرضی ε_lat" labelEn="Lateral Strain" value={`${epsLat.toFixed(0)} με`} langMode={langMode} />
              <MetricRow labelFa="مدول برشی G" labelEn="Shear Modulus G" value={`${G.toFixed(2)} GPa`} langMode={langMode} />
            </>
          ),
        };
      }
      case 'ch04': {
        const P = p1; // kN
        const sigmaY = p2; // MPa
        const A = p3; // mm²
        const sigmaActual = (P * 1000) / A;
        const fs = sigmaY / sigmaActual;
        const isSafe = fs >= 1.5;
        const utilPct = Math.min(100, (sigmaActual / sigmaY) * 100);
        return {
          svg: (
            <svg viewBox="0 0 340 190" className="w-full h-44 select-none">
              <rect x="35" y="65" width="270" height="28" rx="6" className="fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" />
              <rect
                x="35"
                y="65"
                width={(270 * utilPct) / 100}
                height="28"
                rx="6"
                className={isSafe ? 'fill-emerald-600/80' : 'fill-rose-600/85'}
              />
              <line x1={35 + (270 * 66.7) / 100} y1="54" x2={35 + (270 * 66.7) / 100} y2="104" className="stroke-amber-500" strokeWidth="2" strokeDasharray="3 2" />
              <text x="175" y="47" className="fill-amber-600 dark:fill-amber-400 text-[10px] font-mono">FS = 1.5 Limit</text>
              <text x="35" y="128" className="fill-slate-700 dark:fill-slate-200 text-[12px] font-mono">
                <SvgSymText text={`σ_actual = ${sigmaActual.toFixed(1)} MPa / σ_Y = ${sigmaY} MPa`} />
              </text>
              <text x="35" y="152" className="fill-slate-600 dark:fill-slate-300 text-[12px] font-mono">
                Factor of Safety (FS) = {fs.toFixed(2)}
              </text>
            </svg>
          ),
          controls: (
            <>
              <SliderControl labelFa="بار اعمال‌شده P" labelEn="Applied Load P" value={p1} min={20} max={200} step={5} unit="kN" langMode={langMode} onChange={setP1} />
              <SliderControl labelFa="تنش تسلیم σ_Y" labelEn="Yield Strength σ_Y" value={p2} min={150} max={450} step={10} unit="MPa" langMode={langMode} onChange={setP2} />
              <SliderControl labelFa="مساحت مقطع A" labelEn="Section Area A" value={p3} min={200} max={1500} step={25} unit="mm²" langMode={langMode} onChange={setP3} />
            </>
          ),
          metrics: (
            <>
              <MetricRow labelFa="تنش واقعی" labelEn="Actual Stress σ" value={`${sigmaActual.toFixed(1)} MPa`} langMode={langMode} />
              <MetricRow labelFa="ضریب اطمینان واقعی" labelEn="Factor of Safety" value={`${fs.toFixed(2)}`} langMode={langMode} highlight />
              <div className="pt-2 flex items-center gap-2 text-xs font-semibold">
                {isSafe ? (
                  <span className="text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    {langMode === 'en' ? 'SAFE DESIGN (FS ≥ 1.5)' : 'طراحی ایمن (FS ≥ 1.5)'}
                  </span>
                ) : (
                  <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    {langMode === 'en' ? 'LOW SAFETY MARGIN (FS < 1.5)' : 'هشدار کاهش ضریب اطمینان'}
                  </span>
                )}
              </div>
            </>
          ),
        };
      }
      case 'ch05': {
        const P = p1; // kN
        const L = p2; // m
        const dT = p3; // °C
        const AE = 400 * 200e3; // 400mm² * 200GPa -> N
        const deltaMech = ((P * 1000) * (L * 1000)) / AE; // mm
        const alpha = 12e-6;
        const deltaTherm = alpha * dT * (L * 1000); // mm
        const deltaTotal = deltaMech + deltaTherm;
        return {
          svg: (
            <svg viewBox="0 0 340 190" className="w-full h-44 select-none">
              <rect x="20" y="55" width="10" height="75" className="fill-slate-500" />
              <rect x="30" y="72" width="180" height="40" className="fill-teal-50 dark:fill-teal-950/70 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
              <rect x="210" y="72" width={Math.max(4, Math.min(35, deltaMech * 8))} height="40" className="fill-sky-500/40 stroke-sky-600" strokeWidth="1.5" />
              <rect x={210 + Math.max(4, Math.min(35, deltaMech * 8))} y="72" width={Math.max(4, Math.min(35, deltaTherm * 8))} height="40" className="fill-amber-500/45 stroke-amber-600" strokeWidth="1.5" />
              <text x="65" y="142" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-mono">
                <SvgSymText text={`δ_mech = ${deltaMech.toFixed(2)} mm + δ_T = ${deltaTherm.toFixed(2)} mm`} />
              </text>
              <text x="95" y="166" className="fill-teal-700 dark:fill-teal-400 text-[12px] font-mono font-bold">
                <SvgSymText text={`δ_total = ${deltaTotal.toFixed(2)} mm`} />
              </text>
            </svg>
          ),
          controls: (
            <>
              <SliderControl labelFa="نیروی محوری P" labelEn="Axial Force P" value={p1} min={0} max={150} step={5} unit="kN" langMode={langMode} onChange={setP1} />
              <SliderControl labelFa="طول عضو L" labelEn="Member Length L" value={p2} min={0.5} max={6.0} step={0.25} unit="m" langMode={langMode} onChange={setP2} />
              <SliderControl labelFa="افزایش دما ΔT" labelEn="Temp Change ΔT" value={p3} min={0} max={100} step={5} unit="°C" langMode={langMode} onChange={setP3} />
            </>
          ),
          metrics: (
            <>
              <MetricRow labelFa="تغییرطول مکانیکی (PL/AE)" labelEn="Mechanical δ_mech" value={`${deltaMech.toFixed(3)} mm`} langMode={langMode} />
              <MetricRow labelFa="تغییرطول حرارتی (αΔTL)" labelEn="Thermal δ_therm" value={`${deltaTherm.toFixed(3)} mm`} langMode={langMode} />
              <MetricRow labelFa="تغییرطول کل" labelEn="Total Elongation δ" value={`${deltaTotal.toFixed(3)} mm`} langMode={langMode} highlight />
            </>
          ),
        };
      }
      case 'ch06': {
        const T = p1; // N·m
        const r = p2; // mm
        const L = p3; // m
        const J = (Math.PI * Math.pow(r, 4)) / 2; // mm^4
        const tauMax = (T * 1000 * r) / J; // MPa
        const G = 75000; // MPa
        const phiDeg = (((T * 1000 * (L * 1000)) / (G * J)) * 180) / Math.PI;
        return {
          svg: (
            <svg viewBox="0 0 340 190" className="w-full h-44 select-none">
              <circle cx="115" cy="95" r="56" className="fill-teal-50 dark:fill-teal-950/60 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.5" />
              <line x1="115" y1="95" x2="171" y2="95" className="stroke-slate-400" strokeWidth="1" />
              <line x1="115" y1="95" x2="115" y2="39" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
              <polygon points="115,95 171,95 171,52" className="fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.5" />
              <text x="195" y="75" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-mono">
                <SvgSymText text={`τ_max = ${tauMax.toFixed(1)} MPa`} />
              </text>
              <text x="195" y="100" className="fill-teal-700 dark:fill-teal-400 text-[11px] font-mono">φ = {phiDeg.toFixed(2)}°</text>
              <text x="195" y="125" className="fill-slate-500 text-[10px] font-mono">r = {r} mm · L = {L} m</text>
            </svg>
          ),
          controls: (
            <>
              <SliderControl labelFa="گشتاور پیچشی T" labelEn="Torque T" value={p1} min={100} max={2500} step={50} unit="N·m" langMode={langMode} onChange={setP1} />
              <SliderControl labelFa="شعاع شفت r" labelEn="Shaft Radius r" value={p2} min={12} max={50} step={1} unit="mm" langMode={langMode} onChange={setP2} />
              <SliderControl labelFa="طول شفت L" labelEn="Shaft Length L" value={p3} min={0.5} max={4.0} step={0.1} unit="m" langMode={langMode} onChange={setP3} />
            </>
          ),
          metrics: (
            <>
              <MetricRow labelFa="بیشینه تنش برشی (Tr/J)" labelEn="Max Shear Stress τ_max" value={`${tauMax.toFixed(2)} MPa`} langMode={langMode} highlight />
              <MetricRow labelFa="زاویه پیچش (درجه)" labelEn="Angle of Twist φ" value={`${phiDeg.toFixed(2)}°`} langMode={langMode} />
            </>
          ),
        };
      }
      case 'ch07': {
        const P = p1; // kN
        const L = p2; // m
        const ratio = p3; // a/L
        const a = ratio * L;
        const b = L - a;
        const Ra = (P * b) / L;
        const Rb = (P * a) / L;
        const Mmax = Ra * a;
        const xLoad = 40 + ratio * 260;
        const vPeakPx = Math.max(10, Math.min(22, (Math.max(Ra, Rb) / Math.max(1, P)) * 24));
        const vLeftH = (Ra / Math.max(1, Math.max(Ra, Rb))) * vPeakPx;
        const vRightH = (Rb / Math.max(1, Math.max(Ra, Rb))) * vPeakPx;
        const mH = 14 + Math.min(34, (Mmax / 300) * 34);
        return {
          svg: (
            <svg viewBox="0 0 340 190" className="w-full h-44 select-none">
              <line x1="40" y1="42" x2="300" y2="42" className="stroke-slate-700 dark:stroke-slate-200" strokeWidth="4" />
              <polygon points="40,44 33,55 47,55" className="fill-teal-700 dark:fill-teal-400" />
              <circle cx="300" cy="49" r="5" className="fill-teal-700 dark:fill-teal-400" />
              <line x1={xLoad} y1="14" x2={xLoad} y2="38" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.5" />
              <polygon points={`${xLoad},41 ${xLoad - 4.5},32 ${xLoad + 4.5},32`} className="fill-amber-600 dark:fill-amber-400" />
              <text x={Math.min(275, xLoad + 8)} y="24" className="fill-amber-700 dark:fill-amber-400 text-[10.5px] font-mono">P={P}kN</text>
              {/* Shear Force Diagram (V) */}
              <line x1="40" y1="90" x2="300" y2="90" className="stroke-slate-400" strokeWidth="1" />
              <polygon points={`40,90 40,${90 - vLeftH} ${xLoad},${90 - vLeftH} ${xLoad},90`} className="fill-sky-500/20 stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.5" />
              <polygon points={`${xLoad},90 ${xLoad},${90 + vRightH} 300,${90 + vRightH} 300,90`} className="fill-rose-500/20 stroke-rose-500" strokeWidth="1.5" />
              <text x="16" y="93" className="fill-sky-700 dark:fill-sky-400 text-[10px] font-mono font-bold">V</text>
              {/* Bending Moment Diagram (M) */}
              <line x1="40" y1="162" x2="300" y2="162" className="stroke-slate-400" strokeWidth="1" />
              <polygon points={`40,162 ${xLoad},${162 - mH} 300,162`} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
              <text x="16" y="156" className="fill-teal-700 dark:fill-teal-400 text-[10px] font-mono font-bold">M</text>
              <text x="170" y="180" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10.5px] font-mono">
                <SvgSymText text={`M_max = ${Mmax.toFixed(1)} kN·m · R_A = ${Ra.toFixed(1)} · R_B = ${Rb.toFixed(1)} kN`} />
              </text>
            </svg>
          ),
          controls: (
            <>
              <SliderControl labelFa="بار متمرکز P" labelEn="Point Load P" value={p1} min={10} max={100} step={5} unit="kN" langMode={langMode} onChange={setP1} />
              <SliderControl labelFa="دهانه تیر L" labelEn="Beam Span L" value={p2} min={2} max={12} step={0.5} unit="m" langMode={langMode} onChange={setP2} />
              <SliderControl labelFa="نسبت موقعیت بار (a/L)" labelEn="Load Position (a/L)" value={p3} min={0.1} max={0.9} step={0.05} unit="" langMode={langMode} onChange={setP3} />
            </>
          ),
          metrics: (
            <>
              <MetricRow labelFa="عکس‌العمل تکیه‌گاه چپ R_A" labelEn="Reaction R_A" value={`${Ra.toFixed(2)} kN`} langMode={langMode} />
              <MetricRow labelFa="عکس‌العمل تکیه‌گاه راست R_B" labelEn="Reaction R_B" value={`${Rb.toFixed(2)} kN`} langMode={langMode} />
              <MetricRow labelFa="بیشینه لنگر خمشی M_max" labelEn="Max Moment M_max" value={`${Mmax.toFixed(2)} kN·m`} langMode={langMode} highlight />
            </>
          ),
        };
      }
      case 'ch08': {
        const M = p1; // kN·m
        const b = p2; // mm
        const h = p3; // mm
        const I = (b * Math.pow(h, 3)) / 12; // mm^4
        const c = h / 2;
        const sigmaMax = (M * 1e6 * c) / I; // MPa
        return {
          svg: (
            <svg viewBox="0 0 340 190" className="w-full h-44 select-none">
              <rect x="45" y="40" width="56" height="110" className="fill-slate-100 dark:fill-slate-800 stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
              <line x1="35" y1="95" x2="290" y2="95" className="stroke-slate-400" strokeWidth="1" strokeDasharray="4 3" />
              <polygon points="150,40 240,40 195,95 150,95" className="fill-rose-500/25 stroke-rose-600" strokeWidth="1.5" />
              <polygon points="150,95 195,95 240,150 150,150" className="fill-teal-500/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.5" />
              <line x1="195" y1="35" x2="195" y2="155" className="stroke-slate-400" strokeWidth="1.5" />
              <text x="248" y="46" className="fill-rose-600 dark:fill-rose-400 text-[11px] font-mono">-{sigmaMax.toFixed(1)} MPa (C)</text>
              <text x="248" y="152" className="fill-teal-700 dark:fill-teal-400 text-[11px] font-mono">+{sigmaMax.toFixed(1)} MPa (T)</text>
            </svg>
          ),
          controls: (
            <>
              <SliderControl labelFa="لنگر خمشی M" labelEn="Bending Moment M" value={p1} min={5} max={80} step={1} unit="kN·m" langMode={langMode} onChange={setP1} />
              <SliderControl labelFa="عرض مقطع b" labelEn="Width b" value={p2} min={60} max={250} step={10} unit="mm" langMode={langMode} onChange={setP2} />
              <SliderControl labelFa="ارتفاع مقطع h" labelEn="Depth h" value={p3} min={100} max={400} step={10} unit="mm" langMode={langMode} onChange={setP3} />
            </>
          ),
          metrics: (
            <>
              <MetricRow labelFa="ممان اینرسی I" labelEn="Moment of Inertia I" value={`${(I / 1e6).toFixed(2)}×10⁶ mm⁴`} langMode={langMode} />
              <MetricRow labelFa="بیشینه تنش خمشی (Mc/I)" labelEn="Max Bending Stress" value={`${sigmaMax.toFixed(2)} MPa`} langMode={langMode} highlight />
            </>
          ),
        };
      }
      case 'ch09': {
        const V = p1; // kN
        const b = p2; // mm
        const h = p3; // mm
        const tauMax = (1.5 * V * 1000) / (b * h); // MPa
        return {
          svg: (
            <svg viewBox="0 0 340 190" className="w-full h-44 select-none">
              <rect x="45" y="40" width="56" height="110" className="fill-slate-100 dark:fill-slate-800 stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
              <path d="M 155 40 Q 260 95 155 150 Z" className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
              <line x1="40" y1="95" x2="260" y2="95" className="stroke-slate-400" strokeDasharray="3 3" strokeWidth="1" />
              <text x="215" y="90" className="fill-amber-700 dark:fill-amber-400 text-[11px] font-mono">
                <SvgSymText text={`τ_max = ${tauMax.toFixed(2)} MPa`} />
              </text>
              <text x="155" y="172" className="fill-slate-500 text-[10px] font-mono">Parabolic distribution (3V / 2bh)</text>
            </svg>
          ),
          controls: (
            <>
              <SliderControl labelFa="نیروی برشی V" labelEn="Shear Force V" value={p1} min={10} max={200} step={5} unit="kN" langMode={langMode} onChange={setP1} />
              <SliderControl labelFa="عرض مقطع b" labelEn="Width b" value={p2} min={50} max={250} step={10} unit="mm" langMode={langMode} onChange={setP2} />
              <SliderControl labelFa="ارتفاع مقطع h" labelEn="Depth h" value={p3} min={100} max={400} step={10} unit="mm" langMode={langMode} onChange={setP3} />
            </>
          ),
          metrics: (
            <>
              <MetricRow labelFa="تنش برشی میانگین (V/A)" labelEn="Avg Shear (V/A)" value={`${((V * 1000) / (b * h)).toFixed(2)} MPa`} langMode={langMode} />
              <MetricRow labelFa="بیشینه تنش برشی در تار خنثی" labelEn="Max Shear τ_max" value={`${tauMax.toFixed(2)} MPa`} langMode={langMode} highlight />
            </>
          ),
        };
      }
      case 'ch10':
      case 'ch11': {
        const load = p1;
        const L = p2;
        const isCh11 = chapterId === 'ch11';
        const EI = isCh11 ? 10 : p3; // MN·m²
        const deflSS = ((load * 1e3 * Math.pow(L, 3)) / (48 * EI * 1e6)) * 1000; // mm
        const Ra11 = isCh11 ? (5 / 8) * load * L : load / 2;
        const Rb11 = isCh11 ? (3 / 8) * load * L : load / 2;
        const Ma11 = isCh11 ? (load * L * L) / 8 : 0;
        const sag = Math.min(45, isCh11 ? 26 : (deflSS / 20) * 35);
        return {
          svg: (
            <svg viewBox="0 0 340 190" className="w-full h-44 select-none">
              <line x1="40" y1="65" x2="300" y2="65" className="stroke-slate-400" strokeDasharray="4 3" strokeWidth="1.5" />
              <path
                d={isCh11 ? `M 40 65 C 120 65, 220 ${65 + sag}, 300 65` : `M 40 65 Q 170 ${65 + sag * 2}, 300 65`}
                fill="none"
                className="stroke-teal-700 dark:stroke-teal-400"
                strokeWidth="3"
              />
              {isCh11 && <rect x="32" y="45" width="8" height="40" className="fill-slate-600" />}
              <circle cx="300" cy="72" r="5" className="fill-teal-700 dark:fill-teal-400" />
              <text x="65" y="152" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-mono">
                <SvgSymText
                  text={
                    isCh11
                      ? `R_B = ${Rb11.toFixed(1)} kN · M_A = ${Ma11.toFixed(1)} kN·m`
                      : `δ_max = ${deflSS.toFixed(2)} mm (PL³/48EI)`
                  }
                />
              </text>
            </svg>
          ),
          controls: isCh11 ? (
            <>
              <SliderControl labelFa="بار گسترده w" labelEn="Distributed Load w" value={p1} min={4} max={40} step={2} unit="kN/m" langMode={langMode} onChange={setP1} />
              <SliderControl labelFa="طول دهانه L" labelEn="Span Length L" value={p2} min={2} max={10} step={0.5} unit="m" langMode={langMode} onChange={setP2} />
            </>
          ) : (
            <>
              <SliderControl labelFa="بار متمرکز وسط دهانه P" labelEn="Center Load P" value={p1} min={5} max={100} step={5} unit="kN" langMode={langMode} onChange={setP1} />
              <SliderControl labelFa="طول دهانه L" labelEn="Span L" value={p2} min={2} max={10} step={0.5} unit="m" langMode={langMode} onChange={setP2} />
              <SliderControl labelFa="صلبیت خمشی EI" labelEn="Flexural Rigidity EI" value={p3} min={2} max={30} step={1} unit="MN·m²" langMode={langMode} onChange={setP3} />
            </>
          ),
          metrics: isCh11 ? (
            <>
              <MetricRow labelFa="عکس‌العمل تکیه‌گاه گیردار R_A" labelEn="Fixed Support R_A" value={`${Ra11.toFixed(2)} kN`} langMode={langMode} />
              <MetricRow labelFa="عکس‌العمل غلتک انتهایی R_B" labelEn="Roller Reaction R_B" value={`${Rb11.toFixed(2)} kN`} langMode={langMode} highlight />
              <MetricRow labelFa="لنگر گیرداری M_A" labelEn="Fixed Moment M_A" value={`${Ma11.toFixed(2)} kN·m`} langMode={langMode} />
            </>
          ) : (
            <>
              <MetricRow labelFa="بیشینه خیز وسط دهانه (PL³/48EI)" labelEn="Max Midspan Deflection" value={`${deflSS.toFixed(2)} mm`} langMode={langMode} highlight />
              <MetricRow labelFa="نسبت دهانه به خیز (L/δ)" labelEn="Span / Deflection" value={`L / ${Math.round((L * 1000) / Math.max(0.01, deflSS))}`} langMode={langMode} />
            </>
          ),
        };
      }
      case 'ch12':
      case 'ch13': {
        const isStrain = chapterId === 'ch13';
        const sx = p1;
        const sy = p2;
        const txy = isStrain ? p3 / 2 : p3; // for strain, γ/2
        const c = (sx + sy) / 2;
        const R = Math.sqrt(((sx - sy) / 2) ** 2 + txy ** 2);
        const s1 = c + R;
        const s2 = c - R;
        const unit = isStrain ? 'με' : 'MPa';
        const maxExtent = Math.max(Math.abs(s1), Math.abs(s2), R, isStrain ? 250 : 40);
        const scale = Math.min(62 / maxExtent, isStrain ? 0.14 : 0.7);
        const cx = 170 + c * scale;
        const radiusPx = Math.max(4, R * scale);
        return {
          svg: (
            <svg viewBox="0 0 340 190" className="w-full h-44 select-none">
              <line x1="30" y1="95" x2="310" y2="95" className="stroke-slate-400" strokeWidth="1" />
              <line x1="170" y1="15" x2="170" y2="175" className="stroke-slate-400" strokeWidth="1" />
              <circle cx={cx} cy="95" r={radiusPx} className="fill-teal-500/10 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.5" />
              <circle cx={cx + radiusPx} cy="95" r="4" className="fill-amber-600 dark:fill-amber-400" />
              <circle cx={cx - radiusPx} cy="95" r="4" className="fill-amber-600 dark:fill-amber-400" />
              <circle cx={cx} cy="95" r="3" className="fill-slate-700 dark:fill-slate-200" />
              <text x="18" y="25" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
                C = {c.toFixed(1)} · R = {R.toFixed(1)} {unit}
              </text>
              <text x="18" y="178" className="fill-teal-700 dark:fill-teal-400 text-[11px] font-mono">
                {isStrain ? `ε₁=${s1.toFixed(0)}, ε₂=${s2.toFixed(0)} με` : `σ₁=${s1.toFixed(1)}, σ₂=${s2.toFixed(1)} MPa`}
              </text>
            </svg>
          ),
          controls: isStrain ? (
            <>
              <SliderControl labelFa="کرنش ε_x" labelEn="Strain ε_x" value={p1} min={-500} max={800} step={20} unit="με" langMode={langMode} onChange={setP1} />
              <SliderControl labelFa="کرنش ε_y" labelEn="Strain ε_y" value={p2} min={-500} max={800} step={20} unit="με" langMode={langMode} onChange={setP2} />
              <SliderControl labelFa="کرنش برشی γ_xy" labelEn="Shear Strain γ_xy" value={p3} min={-600} max={600} step={20} unit="με" langMode={langMode} onChange={setP3} />
            </>
          ) : (
            <>
              <SliderControl labelFa="تنش نرمال σ_x" labelEn="Normal Stress σ_x" value={p1} min={-100} max={120} step={5} unit="MPa" langMode={langMode} onChange={setP1} />
              <SliderControl labelFa="تنش نرمال σ_y" labelEn="Normal Stress σ_y" value={p2} min={-100} max={120} step={5} unit="MPa" langMode={langMode} onChange={setP2} />
              <SliderControl labelFa="تنش برشی τ_xy" labelEn="Shear Stress τ_xy" value={p3} min={-80} max={80} step={5} unit="MPa" langMode={langMode} onChange={setP3} />
            </>
          ),
          metrics: (
            <>
              <MetricRow labelFa={isStrain ? 'کرنش اصلی اول (ε₁)' : 'تنش اصلی ماکزیمم (σ₁)'} labelEn={isStrain ? 'Principal Strain ε₁' : 'Principal σ₁'} value={`${s1.toFixed(1)} ${unit}`} langMode={langMode} highlight />
              <MetricRow labelFa={isStrain ? 'کرنش اصلی دوم (ε₂)' : 'تنش اصلی مینیمم (σ₂)'} labelEn={isStrain ? 'Principal Strain ε₂' : 'Principal σ₂'} value={`${s2.toFixed(1)} ${unit}`} langMode={langMode} />
              <MetricRow labelFa={isStrain ? 'بیشینه کرنش برشی (γ_max)' : 'بیشینه برش داخل صفحه (τ_max)'} labelEn={isStrain ? 'Max Shear Strain γ_max' : 'Max In-Plane Shear'} value={`${(isStrain ? R * 2 : R).toFixed(1)} ${unit}`} langMode={langMode} />
            </>
          ),
        };
      }
      case 'ch14': {
        const p = p1; // MPa
        const r = p2; // mm
        const t = p3; // mm
        const hoop = (p * r) / t;
        const axial = (p * r) / (2 * t);
        const ratioRT = r / t;
        const isThin = ratioRT >= 10;
        return {
          svg: (
            <svg viewBox="0 0 340 190" className="w-full h-44 select-none">
              <ellipse cx="95" cy="95" rx="22" ry="48" className="fill-teal-50 dark:fill-teal-950/60 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
              <path d="M 95 47 L 245 47 A 22 48 0 0 1 245 143 L 95 143" className="fill-teal-50/40 dark:fill-teal-950/30 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
              <rect x="155" y="80" width="32" height="30" className="fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.5" />
              <text x="125" y="34" className="fill-amber-700 dark:fill-amber-400 text-[11px] font-mono">
                <SvgSymText text={`σ_hoop = ${hoop.toFixed(1)} MPa`} />
              </text>
              <text x="125" y="168" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-mono">
                <SvgSymText text={`σ_axial = ${axial.toFixed(1)} MPa`} />
              </text>
            </svg>
          ),
          controls: (
            <>
              <SliderControl labelFa="فشار داخلی p" labelEn="Internal Pressure p" value={p1} min={0.5} max={8.0} step={0.1} unit="MPa" langMode={langMode} onChange={setP1} />
              <SliderControl labelFa="شعاع داخلی r" labelEn="Inner Radius r" value={p2} min={150} max={800} step={25} unit="mm" langMode={langMode} onChange={setP2} />
              <SliderControl labelFa="ضخامت دیواره t" labelEn="Wall Thickness t" value={p3} min={4} max={40} step={1} unit="mm" langMode={langMode} onChange={setP3} />
            </>
          ),
          metrics: (
            <>
              <MetricRow labelFa="تنش حلقوی/محیطی (pr/t)" labelEn="Hoop Stress σ₁" value={`${hoop.toFixed(1)} MPa`} langMode={langMode} highlight />
              <MetricRow labelFa="تنش محوری یا کروی (pr/2t)" labelEn="Axial / Sphere σ₂" value={`${axial.toFixed(1)} MPa`} langMode={langMode} />
              <MetricRow labelFa="نسبت شعاع به ضخامت (r/t)" labelEn="r/t Ratio (≥10)" value={`${ratioRT.toFixed(1)} (${isThin ? 'Thin' : 'Thick'})`} langMode={langMode} />
            </>
          ),
        };
      }
      case 'ch15': {
        const P = p1; // kN
        const M = p2; // kN·m
        const T = p3; // N·m
        const r = 30; // mm (d=60mm shaft)
        const A = Math.PI * r * r;
        const I = (Math.PI * Math.pow(r, 4)) / 4;
        const J = I * 2;
        const sigma = (P * 1000) / A + (M * 1e6 * r) / I;
        const tau = (T * 1000 * r) / J;
        const R = Math.sqrt((sigma / 2) ** 2 + tau ** 2);
        const s1 = sigma / 2 + R;
        const s2 = sigma / 2 - R;
        return {
          svg: (
            <svg viewBox="0 0 340 190" className="w-full h-44 select-none">
              <rect x="65" y="70" width="210" height="50" rx="6" className="fill-teal-50 dark:fill-teal-950/60 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
              <rect x="155" y="82" width="26" height="26" className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.5" />
              <text x="55" y="45" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">
                <SvgSymText text={`σ_x = ${sigma.toFixed(1)} MPa · τ_xy = ${tau.toFixed(1)} MPa (d=60 mm)`} />
              </text>
              <text x="55" y="155" className="fill-teal-700 dark:fill-teal-400 text-[11px] font-mono">
                <SvgSymText text={`σ₁ = ${s1.toFixed(1)} MPa · σ₂ = ${s2.toFixed(1)} MPa · τ_max = ${R.toFixed(1)} MPa`} />
              </text>
            </svg>
          ),
          controls: (
            <>
              <SliderControl labelFa="نیروی محوری P" labelEn="Axial Force P" value={p1} min={0} max={150} step={5} unit="kN" langMode={langMode} onChange={setP1} />
              <SliderControl labelFa="لنگر خمشی M" labelEn="Bending Moment M" value={p2} min={0} max={5.0} step={0.2} unit="kN·m" langMode={langMode} onChange={setP2} />
              <SliderControl labelFa="گشتاور پیچشی T" labelEn="Torque T" value={p3} min={0} max={3000} step={50} unit="N·m" langMode={langMode} onChange={setP3} />
            </>
          ),
          metrics: (
            <>
              <MetricRow labelFa="تنش نرمال مرکب σ_x" labelEn="Combined Normal σ_x" value={`${sigma.toFixed(2)} MPa`} langMode={langMode} />
              <MetricRow labelFa="تنش اصلی ماکزیمم σ₁" labelEn="Principal Stress σ₁" value={`${s1.toFixed(2)} MPa`} langMode={langMode} highlight />
              <MetricRow labelFa="بیشینه تنش برشی τ_max" labelEn="Max Shear τ_max" value={`${R.toFixed(2)} MPa`} langMode={langMode} />
            </>
          ),
        };
      }
      case 'ch16':
      default: {
        const bf = p1;
        const tf = p2;
        const hw = p3;
        const tw = 20;
        const A1 = bf * tf;
        const A2 = tw * hw;
        const y1 = hw + tf / 2;
        const y2 = hw / 2;
        const totalA = A1 + A2;
        const ybar = (A1 * y1 + A2 * y2) / totalA;
        const I1 = (bf * tf ** 3) / 12 + A1 * (y1 - ybar) ** 2;
        const I2 = (tw * hw ** 3) / 12 + A2 * (y2 - ybar) ** 2;
        const Ix = I1 + I2;
        return {
          svg: (
            <svg viewBox="0 0 340 190" className="w-full h-44 select-none">
              <rect x={115 - bf * 0.35} y="30" width={bf * 0.7} height={tf * 0.7} className="fill-teal-50 dark:fill-teal-950/70 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
              <rect x={115 - tw * 0.35} y={30 + tf * 0.7} width={tw * 0.7} height={hw * 0.55} className="fill-teal-50 dark:fill-teal-950/70 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
              <line x1="40" y1={30 + tf * 0.7 + hw * 0.55 - ybar * 0.55} x2="210" y2={30 + tf * 0.7 + hw * 0.55 - ybar * 0.55} className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" strokeDasharray="4 2" />
              <text x="215" y="72" className="fill-amber-700 dark:fill-amber-400 text-[11px] font-mono">ȳ = {ybar.toFixed(1)} mm</text>
              <text x="215" y="96" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-mono">
                <SvgSymText text={`I_x = ${(Ix / 1e6).toFixed(2)}×10⁶`} />
              </text>
              <text x="215" y="120" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"><SvgSymText text={`t_w = ${tw} mm (fixed)`} /></text>
            </svg>
          ),
          controls: (
            <>
              <SliderControl labelFa="عرض بال b_f" labelEn="Flange Width b_f" value={p1} min={60} max={220} step={10} unit="mm" langMode={langMode} onChange={setP1} />
              <SliderControl labelFa="ضخامت بال t_f" labelEn="Flange Thickness t_f" value={p2} min={10} max={40} step={2} unit="mm" langMode={langMode} onChange={setP2} />
              <SliderControl labelFa="ارتفاع جان h_w" labelEn="Web Height h_w" value={p3} min={80} max={220} step={10} unit="mm" langMode={langMode} onChange={setP3} />
            </>
          ),
          metrics: (
            <>
              <MetricRow labelFa="مساحت کل مقطع" labelEn="Total Area A" value={`${totalA.toFixed(0)} mm²`} langMode={langMode} />
              <MetricRow labelFa="ارتفاع مرکز سطح (ȳ)" labelEn="Centroid ȳ from Bottom" value={`${ybar.toFixed(2)} mm`} langMode={langMode} highlight />
              <MetricRow labelFa="ممان اینرسی حول محور خنثی" labelEn="Centroidal I_x" value={`${(Ix / 1e6).toFixed(2)}×10⁶ mm⁴`} langMode={langMode} />
            </>
          ),
        };
      }
    }
  };

  const sim = renderSimulation();

  return (
    <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{titleText}</h3>
        <UniversityGlassButton
 size="sm"
 material="clear"
 tint={0.35}
 onClick={resetDefaults}
 >
          <RotateCcw className="w-3.5 h-3.5 text-[#173B59] dark:text-[#64B5FF]" />
          <span>{resetText}</span>
        </UniversityGlassButton>
      </div>

      {chapterBenches[chapterId] && (
        <StrengthLabLauncher lang={langMode} initial={chapterBenches[chapterId]} />
      )}

      {/* Two-Zone Sandbox Layout: Visual Stage + Parameter Control Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg p-3 flex items-center justify-center">
          {sim.svg}
        </div>
        <div className="lg:col-span-5 space-y-4">
          <div className="space-y-3">{sim.controls}</div>
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">{sim.metrics}</div>
        </div>
      </div>

      {chapterId === 'ch03' && (
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
          <Suspense fallback={<div className="h-40 rounded-xl bg-slate-100/70 dark:bg-slate-800/40 animate-pulse" />}>
            <StressStrainLab langMode={langMode} />
          </Suspense>
        </div>
      )}
    </div>
  );
});
ChapterSandbox.displayName = 'ChapterSandbox';
