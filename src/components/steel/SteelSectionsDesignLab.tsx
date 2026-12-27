import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Gauge,
  RotateCcw,
  Scale,
  SlidersHorizontal,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  STEEL_LIMIT_STATE_FACTORS,
  STEEL_PROFILE_PRESETS,
  computeLrfdVsAsdDesign,
  computeSteelSectionProperties,
  type CompactnessClass,
  type ElementMemberMode,
  type SteelLimitStateKind,
  type SteelShapeFamily,
} from '../../lib/steel/steel_sections_design_engine';

export type SteelSectionsLabTabId =
  | 'section_geometry'
  | 'compactness_classifier'
  | 'lrfd_asd_philosophy';

interface SteelSectionsDesignLabProps {
  langMode: LangMode;
  defaultTab?: SteelSectionsLabTabId;
}

export const SteelSectionsDesignLab: React.FC<SteelSectionsDesignLabProps> = ({
  langMode,
  defaultTab = 'section_geometry',
}) => {
  const isFa = langMode !== 'en';
  const [activeTab, setActiveTab] = useState<SteelSectionsLabTabId>(defaultTab);

  // ---------------- TAB 1 & TAB 2 Shared Section State ----------------
  const [presetId, setPresetId] = useState<string>('IPE_300');
  const [family, setFamily] = useState<SteelShapeFamily>('I_SHAPE');
  const [dMm, setDMm] = useState<number>(300);
  const [bfMm, setBfMm] = useState<number>(150);
  const [tfMm, setTfMm] = useState<number>(10.7);
  const [twMm, setTwMm] = useState<number>(7.1);
  const [fyMpa, setFyMpa] = useState<number>(240);
  const [memberMode, setMemberMode] = useState<ElementMemberMode>('flexure');

  const applyProfilePreset = (id: string) => {
    setPresetId(id);
    const p = STEEL_PROFILE_PRESETS.find((x) => x.id === id);
    if (p) {
      setFamily(p.family);
      setDMm(p.d_mm);
      setBfMm(p.bf_mm);
      setTfMm(p.tf_mm);
      setTwMm(p.tw_mm);
    }
  };

  const resetSection = () => {
    applyProfilePreset('IPE_300');
    setFyMpa(240);
    setMemberMode('flexure');
  };

  const sec = useMemo(
    () =>
      computeSteelSectionProperties({
        family,
        d_mm: dMm,
        bf_mm: bfMm,
        tf_mm: tfMm,
        tw_mm: twMm,
        Fy_MPa: fyMpa,
        E_GPa: 200,
        memberMode,
      }),
    [family, dMm, bfMm, tfMm, twMm, fyMpa, memberMode]
  );

  // ---------------- TAB 3: LRFD vs ASD State ----------------
  const [deadD, setDeadD] = useState<number>(180);
  const [liveL, setLiveL] = useState<number>(140);
  const [windW, setWindW] = useState<number>(60);
  const [seismicE, setSeismicE] = useState<number>(0);
  const [nominalRn, setNominalRn] = useState<number>(560);
  const [limitState, setLimitState] = useState<SteelLimitStateKind>('yielding_flexure_comp');

  const resetLrfd = () => {
    setDeadD(180);
    setLiveL(140);
    setWindW(60);
    setSeismicE(0);
    setNominalRn(560);
    setLimitState('yielding_flexure_comp');
  };

  const lrfdRes = useMemo(
    () =>
      computeLrfdVsAsdDesign({
        dead_D: deadD,
        live_L: liveL,
        wind_W: windW,
        seismic_E: seismicE,
        nominalStrength_Rn: nominalRn,
        limitState,
      }),
    [deadD, liveL, windW, seismicE, nominalRn, limitState]
  );

  const classLabel = (c: CompactnessClass, mode: ElementMemberMode) => {
    if (mode === 'compression') {
      if (c === 'slender') return isFa ? 'لاغر (Slender — کاهش E7)' : 'Slender (AISC E7)';
      return isFa ? 'غیرلاغر (Non-Slender)' : 'Non-Slender';
    }
    if (c === 'compact') return isFa ? 'فشرده (Compact)' : 'Compact';
    if (c === 'noncompact') return isFa ? 'غیرفشرده (Noncompact)' : 'Noncompact';
    return isFa ? 'لاغر (Slender)' : 'Slender';
  };

  const classBadgeStyle = (c: CompactnessClass) => {
    if (c === 'compact') return 'bg-[#173B59] text-white';
    if (c === 'noncompact') return 'bg-[#007AFF] text-white';
    return 'bg-rose-700 text-white';
  };

  // ---------------- Scaled Cross-Section SVG Math ----------------
  const secSvgW = 460;
  const secSvgH = 235;
  const maxBoxW = 130;
  const maxBoxH = 160;
  const scale = sec.ok ? Math.min(maxBoxW / Math.max(sec.bf_mm, 1), maxBoxH / Math.max(sec.d_mm, 1)) : 1;
  const drawW = sec.ok ? Math.max(24, sec.bf_mm * scale) : 80;
  const drawH = sec.ok ? Math.max(36, sec.d_mm * scale) : 140;
  const drawTf = sec.ok ? Math.max(4, Math.min(drawH * 0.28, sec.tf_mm * scale)) : 8;
  const drawTw = sec.ok ? Math.max(3.5, Math.min(drawW * 0.35, sec.tw_mm * scale)) : 6;
  const cx = 112;
  const cy = 114;
  const x0 = cx - drawW / 2;
  const y0 = cy - drawH / 2;

  // ---------------- LRFD/ASD L/D Curve SVG Math ----------------
  const cSvgW = 500;
  const cSvgH = 215;
  const cPadL = 52;
  const cPadR = 22;
  const cPadT = 22;
  const cPadB = 38;
  const cPlotW = cSvgW - cPadL - cPadR;
  const cPlotH = cSvgH - cPadT - cPadB;
  const mapXC = (ld: number) => cPadL + (Math.min(5, Math.max(0, ld)) / 5) * cPlotW;
  const mapYC = (ratio: number) => {
    // range 0.80 to 1.15
    const clamped = Math.min(1.15, Math.max(0.8, ratio));
    return cPadT + cPlotH - ((clamped - 0.8) / 0.35) * cPlotH;
  };
  const ratioPath = lrfdRes.ldEconomyCurve
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapXC(pt.ldRatio).toFixed(1)} ${mapYC(pt.lrfdToAsdRatio).toFixed(1)}`)
    .join(' ');

  return (
    <section className="bg-white dark:bg-[#122333] border border-[#647783]/25 dark:border-[#243B4E] rounded-2xl overflow-hidden shadow-xs">
      {/* Header Bar */}
      <div className="bg-[#173B59] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#007AFF]">
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span>
              {isFa
                ? 'آزمایشگاه مجازی مقاطع فولادی، فشردگی و فلسفه طراحی (فاز ۴)'
                : 'Interactive Steel Cross-Section, Compactness & LRFD/ASD Virtual Lab (Phase 4)'}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold tracking-tight">
            {isFa
              ? 'کاوشگر خواص هندسی (A, I, S, Z, r)، رده‌بندی کمانش موضعی و مقایسه زنده LRFD / ASD'
              : 'Live Section Properties (A, I, S, Z, r), Compactness Classifier & LRFD vs. ASD Studio'}
          </h3>
        </div>
        <span className="text-[11px] font-semibold bg-white/10 border border-white/20 px-2.5 py-1 rounded-lg text-slate-100">
          {isFa ? 'مبنای یکپارچه AISC 360-22 / ASCE 7' : 'Consistent AISC 360-22 / ASCE 7'}
        </span>
      </div>

      {/* Tab Bar */}
      <div className="bg-[#F4F6F8] dark:bg-[#0B1722] border-b border-[#647783]/20 dark:border-[#243B4E] px-4 py-2.5 flex flex-wrap gap-2">
        {(
          [
            {
              id: 'section_geometry',
              fa: '۱. خواص هندسی مقطع و ضریب شکل Z/S',
              en: '1. Section Geometry & Z/S Plasticity',
              icon: <Box className="w-4 h-4 shrink-0" />,
            },
            {
              id: 'compactness_classifier',
              fa: '۲. طبقه‌بندی فشردگی بال و جان (B4.1)',
              en: '2. Compactness Classifier (Table B4.1)',
              icon: <Gauge className="w-4 h-4 shrink-0" />,
            },
            {
              id: 'lrfd_asd_philosophy',
              fa: '۳. مقایسه زنده LRFD در برابر ASD',
              en: '3. LRFD vs. ASD Comparator',
              icon: <Scale className="w-4 h-4 shrink-0" />,
            },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
 active
 ? 'bg-[#173B59] text-white shadow-xs'
 : 'bg-white dark:bg-[#122333] text-[#173B59] dark:text-slate-200 border border-[#647783]/25 hover:border-[#007AFF]/65'
 }`}
 >
              <span className={active ? 'text-[#007AFF]' : 'text-[#647783]'}>{tab.icon}</span>
              <span>{isFa ? tab.fa : tab.en}</span>
            </button>
          );
        })}
      </div>

      <div className="p-5 space-y-5">
        {/* ======================== TAB 1: Section Geometry ======================== */}
        {activeTab === 'section_geometry' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Controls */}
            <div className="lg:col-span-5 bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] rounded-xl p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#173B59] dark:text-slate-100">
                  {isFa ? 'انتخاب پروفیل استاندارد یا ابعاد دلخواه' : 'Standard Profile Catalog or Parametric Plate'}
                </span>
                <button
 type="button"
 onClick={resetSection}
 className="inline-flex items-center gap-1 text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer"
 >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isFa ? 'بازنشانی' : 'Reset'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="space-y-1 text-xs">
                  <span className="font-bold text-[#173B59] dark:text-slate-200 block">
                    {isFa ? 'پروفیل مرجع (جدول اشتال / AISC)' : 'Catalog Profile'}
                  </span>
                  <select
                    value={presetId}
                    onChange={(e) => applyProfilePreset(e.target.value)}
                    className="w-full rounded-lg border border-[#647783]/30 bg-white dark:bg-[#122333] px-2.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
                  >
                    {STEEL_PROFILE_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                    <option value="CUSTOM">{isFa ? 'مقطع ورق‌ساخته دلخواه' : 'Custom Parametric'}</option>
                  </select>
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-bold text-[#173B59] dark:text-slate-200 block">
                    {isFa ? 'نوع مقطع' : 'Shape Family'}
                  </span>
                  <div className="grid grid-cols-2 gap-1 bg-white dark:bg-[#122333] p-1 rounded-lg border border-[#647783]/30">
                    {(
                      [
                        { id: 'I_SHAPE', fa: 'بال‌پهن I/H', en: 'I / H Shape' },
                        { id: 'HSS_BOX', fa: 'قوطی Box', en: 'HSS Box' },
                      ] as const
                    ).map((f) => (
                      <button
 key={f.id}
 type="button"
 onClick={() => {
 setPresetId('CUSTOM');
 setFamily(f.id);
 }}
 className={`py-1 rounded-md text-[11px] font-bold cursor-pointer ${
 family === f.id
 ? 'bg-[#173B59] text-white'
 : 'text-[#647783] dark:text-slate-300'
 }`}
 >
                        {isFa ? f.fa : f.en}
                      </button>
                    ))}
                  </div>
                </label>
              </div>

              <div className="space-y-2.5 text-xs pt-1">
                {[
                  { label: isFa ? 'ارتفاع کل مقطع d' : 'Total Depth d', val: dMm, set: setDMm, min: 100, max: 900, step: 10, unit: 'mm' },
                  { label: isFa ? 'عرض بال bf' : 'Flange Width bf', val: bfMm, set: setBfMm, min: 80, max: 400, step: 5, unit: 'mm' },
                  { label: isFa ? 'ضخامت بال tf' : 'Flange Thickness tf', val: tfMm, set: setTfMm, min: 4, max: 32, step: 0.5, unit: 'mm' },
                  { label: isFa ? 'ضخامت جان tw' : 'Web Thickness tw', val: twMm, set: setTwMm, min: 4, max: 24, step: 0.5, unit: 'mm' },
                ].map((sl) => (
                  <div key={sl.label}>
                    <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
                      <span>{sl.label}</span>
                      <span dir="ltr" className="font-mono font-bold text-[#173B59] dark:text-[#64B5FF]">
                        {sl.val.toFixed(1)} {sl.unit}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={sl.min}
                      max={sl.max}
                      step={sl.step}
                      value={sl.val}
                      onChange={(e) => {
                        setPresetId('CUSTOM');
                        sl.set(Number(e.target.value));
                      }}
                      className="w-full accent-[#173B59] cursor-pointer"
                    />
                  </div>
                ))}

                <div>
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
                    <span>{isFa ? 'تنش تسلیم فولاد Fy' : 'Steel Yield Stress Fy'}</span>
                    <span dir="ltr" className="font-mono font-bold text-[#0066D6] dark:text-[#64B5FF]">
                      {fyMpa} MPa
                    </span>
                  </div>
                  <div className="flex gap-1.5 mt-1">
                    {[240, 250, 345, 355, 450].map((v) => (
                      <button
 key={v}
 type="button"
 onClick={() => setFyMpa(v)}
 className={`flex-1 py-1 rounded-md text-[11px] font-mono font-bold cursor-pointer ${
 fyMpa === v
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white'
 : 'bg-white dark:bg-[#122333] text-[#173B59] dark:text-slate-300 border border-[#647783]/25'
 }`}
 >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Scaled Cross-Section + Stress Blocks + KPIs */}
            <div className="lg:col-span-7 bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] rounded-xl p-4 space-y-3">
              {!sec.ok ? (
                <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-800 text-xs font-bold text-rose-800 dark:text-rose-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{isFa ? sec.errorFa : sec.errorEn}</span>
                </div>
              ) : (
                <>
                  <svg
                    viewBox={`0 0 ${secSvgW} ${secSvgH}`}
                    className="w-full h-auto"
                    role="img"
                    aria-label="Scaled Steel Cross Section and Elastic vs Plastic Stress Blocks"
                  >
                    <rect x="0" y="0" width={secSvgW} height={secSvgH} rx="10" className="fill-white dark:fill-[#122333]" />

                    {/* Principal axes x-x & y-y */}
                    <line x1="25" y1={cy} x2="200" y2={cy} stroke="#647783" strokeWidth="1" strokeDasharray="4 3" />
                    <line x1={cx} y1="18" x2={cx} y2="208" stroke="#647783" strokeWidth="1" strokeDasharray="4 3" />
                    <text x="204" y={cy + 3} className="fill-[#647783] text-[9px] font-bold">x</text>
                    <text x={cx + 5} y="24" className="fill-[#647783] text-[9px] font-bold">y</text>

                    {/* Drawn Section */}
                    {sec.family === 'I_SHAPE' ? (
                      <g>
                        {/* Top flange */}
                        <rect x={x0} y={y0} width={drawW} height={drawTf} fill="#173B59" />
                        {/* Bottom flange */}
                        <rect x={x0} y={y0 + drawH - drawTf} width={drawW} height={drawTf} fill="#173B59" />
                        {/* Web */}
                        <rect
                          x={cx - drawTw / 2}
                          y={y0 + drawTf}
                          width={drawTw}
                          height={drawH - 2 * drawTf}
                          fill="#173B59"
                        />
                      </g>
                    ) : (
                      <g>
                        <rect x={x0} y={y0} width={drawW} height={drawH} fill="#173B59" rx="2" />
                        <rect
                          x={x0 + drawTw}
                          y={y0 + drawTf}
                          width={Math.max(4, drawW - 2 * drawTw)}
                          height={Math.max(4, drawH - 2 * drawTf)}
                          className="fill-white dark:fill-[#122333]"
                        />
                      </g>
                    )}

                    {/* Dimension callouts */}
                    <text x={cx} y={y0 - 6} textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[9px] font-mono font-bold">
                      bf = {sec.bf_mm} mm
                    </text>
                    <text x={x0 - 8} y={cy + 3} textAnchor="end" className="fill-[#173B59] dark:fill-[#64B5FF] text-[9px] font-mono font-bold">
                      d={sec.d_mm}
                    </text>

                    {/* Elastic Stress Distribution (My = Fy * Sx) */}
                    <g>
                      <line x1="275" y1={y0} x2="275" y2={y0 + drawH} stroke="#647783" strokeWidth="1.3" />
                      <polygon
                        points={`275,${cy} 240,${y0} 275,${y0}`}
                        fill="#173B59"
                        fillOpacity="0.22"
                        stroke="#173B59"
                        strokeWidth="1.6"
                      />
                      <polygon
                        points={`275,${cy} 310,${y0 + drawH} 275,${y0 + drawH}`}
                        fill="#007AFF"
                        fillOpacity="0.25"
                        stroke="#007AFF"
                        strokeWidth="1.6"
                      />
                      <text x="275" y="24" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[9.5px] font-bold">
                        Elastic (My)
                      </text>
                      <text x="275" y="220" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9.5px] font-mono font-bold">
                        {sec.My_kNm.toFixed(0)} kN·m
                      </text>
                    </g>

                    {/* Plastic Stress Block (Mp = Fy * Zx) */}
                    <g>
                      <line x1="390" y1={y0} x2="390" y2={y0 + drawH} stroke="#647783" strokeWidth="1.3" />
                      <rect
                        x="355"
                        y={y0}
                        width="35"
                        height={drawH / 2}
                        fill="#173B59"
                        fillOpacity="0.28"
                        stroke="#173B59"
                        strokeWidth="1.6"
                      />
                      <rect
                        x="390"
                        y={cy}
                        width="35"
                        height={drawH / 2}
                        fill="#007AFF"
                        fillOpacity="0.35"
                        stroke="#007AFF"
                        strokeWidth="1.6"
                      />
                      <text x="390" y="24" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[9.5px] font-bold">
                        Plastic (Mp)
                      </text>
                      <text x="390" y="220" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[9.5px] font-mono font-bold">
                        {sec.Mp_kNm.toFixed(0)} kN·m ({sec.shapeFactorX.toFixed(2)}×)
                      </text>
                    </g>
                  </svg>

                  {/* Properties Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                    {[
                      { k: 'A', v: `${(sec.A_mm2 / 100).toFixed(1)} cm²`, sub: `${sec.weight_kgm.toFixed(1)} kg/m` },
                      { k: 'Ix / Iy', v: `${Math.round(sec.Ix_cm4)} / ${Math.round(sec.Iy_cm4)}`, sub: 'cm⁴' },
                      { k: 'Sx / Zx', v: `${Math.round(sec.Sx_cm3)} / ${Math.round(sec.Zx_cm3)}`, sub: 'cm³' },
                      { k: 'rx / ry', v: `${sec.rx_mm.toFixed(1)} / ${sec.ry_mm.toFixed(1)}`, sub: 'mm' },
                      { k: 'f = Zx/Sx', v: sec.shapeFactorX.toFixed(3), sub: isFa ? 'ضریب شکل خمشی' : 'Shape factor' },
                      { k: 'J', v: `${sec.J_cm4.toFixed(1)} cm⁴`, sub: isFa ? 'ثابت پیچشی' : 'Torsion const.' },
                      { k: 'Py = Fy·A', v: `${sec.Py_kN.toFixed(0)} kN`, sub: isFa ? 'تسلیم محوری' : 'Axial squash' },
                      { k: 'Mp / My', v: `+${((sec.shapeFactorX - 1) * 100).toFixed(1)}%`, sub: isFa ? 'ذخیره پلاستیک' : 'Plastic reserve' },
                    ].map((cell) => (
                      <div
                        key={cell.k}
                        className="bg-white dark:bg-[#122333] border border-[#647783]/20 rounded-lg px-2 py-2"
                      >
                        <div className="text-[10px] font-bold text-[#647783] dark:text-[#94A8B6]">{cell.k}</div>
                        <div dir="ltr" className="text-xs font-extrabold font-mono text-[#173B59] dark:text-[#64B5FF]">
                          {cell.v}
                        </div>
                        <div className="text-[9.5px] text-[#647783] dark:text-slate-400">{cell.sub}</div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ======================== TAB 2: Compactness Classifier ======================== */}
        {activeTab === 'compactness_classifier' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left Member Mode & Slenderness Controls */}
              <div className="lg:col-span-5 bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] rounded-xl p-4 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#173B59] dark:text-slate-100">
                    {isFa ? 'تنظیم نوع عضو و نسبت‌های عرض به ضخامت' : 'Member Mode & Width-to-Thickness Sliders'}
                  </span>
                </div>

                {/* Member Mode Switch */}
                <div className="grid grid-cols-2 gap-1.5 bg-white dark:bg-[#122333] p-1 rounded-xl border border-[#647783]/25">
                  <button
 type="button"
 onClick={() => setMemberMode('flexure')}
 className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
 memberMode === 'flexure' ? 'bg-[#173B59] text-white' : 'text-[#647783] dark:text-slate-300'
 }`}
 >
                    {isFa ? 'تیر خمشی (Table B4.1b)' : 'Flexural Beam (B4.1b)'}
                  </button>
                  <button
 type="button"
 onClick={() => setMemberMode('compression')}
 className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
 memberMode === 'compression' ? 'bg-[#173B59] text-white' : 'text-[#647783] dark:text-slate-300'
 }`}
 >
                    {isFa ? 'ستون فشاری (Table B4.1a)' : 'Compression Col (B4.1a)'}
                  </button>
                </div>

                {/* Quick Demonstrator Presets */}
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'IPE_300', label: 'IPE 300 (Compact)' },
                    { id: 'W310x97', label: 'W310×97 (Borderline)' },
                    { id: 'PG_800x260', label: isFa ? 'تیرورق جان لاغر' : 'Slender Web PG' },
                    { id: 'HSS_200x200x10', label: 'HSS 200×10' },
                  ].map((pr) => (
                    <button
 key={pr.id}
 type="button"
 onClick={() => applyProfilePreset(pr.id)}
 className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/25 text-[11px] font-bold text-[#173B59] dark:text-slate-200 hover:border-[#007AFF]/65 cursor-pointer"
 >
                      {pr.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-2.5 text-xs">
                  {[
                    { label: isFa ? 'ضخامت بال tf (کاهش ← لاغری بال)' : 'Flange tf (thinner -> local buckle)', val: tfMm, set: setTfMm, min: 4, max: 28, step: 0.5 },
                    { label: isFa ? 'عرض بال bf' : 'Flange Width bf', val: bfMm, set: setBfMm, min: 100, max: 380, step: 5 },
                    { label: isFa ? 'ضخامت جان tw (کاهش ← لاغری جان)' : 'Web tw (thinner -> web buckle)', val: twMm, set: setTwMm, min: 4, max: 20, step: 0.5 },
                    { label: isFa ? 'ارتفاع کل d' : 'Total Depth d', val: dMm, set: setDMm, min: 160, max: 950, step: 10 },
                  ].map((s) => (
                    <div key={s.label}>
                      <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
                        <span>{s.label}</span>
                        <span dir="ltr" className="font-mono font-bold text-[#173B59] dark:text-[#64B5FF]">
                          {s.val.toFixed(1)} mm
                        </span>
                      </div>
                      <input
                        type="range"
                        min={s.min}
                        max={s.max}
                        step={s.step}
                        value={s.val}
                        onChange={(e) => {
                          setPresetId('CUSTOM');
                          s.set(Number(e.target.value));
                        }}
                        className="w-full accent-[#173B59] cursor-pointer"
                      />
                    </div>
                  ))}
                  <div>
                    <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
                      <span>{isFa ? 'تنش تسلیم Fy (افزایش ← سخت‌گیرانه‌تر شدن حدود λp/λr)' : 'Yield Fy (higher -> tighter limits)'}</span>
                      <span dir="ltr" className="font-mono font-bold text-[#0066D6] dark:text-[#64B5FF]">
                        {fyMpa} MPa
                      </span>
                    </div>
                    <input
                      type="range"
                      min={235}
                      max={460}
                      step={5}
                      value={fyMpa}
                      onChange={(e) => setFyMpa(Number(e.target.value))}
                      className="w-full accent-[#007AFF] cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Right Live Position Gauges for Flange & Web */}
              <div className="lg:col-span-7 bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] rounded-xl p-4 flex flex-col justify-between gap-4">
                {sec.ok && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#647783]/20">
                      <span className="text-xs font-extrabold text-[#173B59] dark:text-slate-100">
                        {isFa ? 'نتیجه کلی رده‌بندی مقطع (AISC 360-22):' : 'Overall Section Verdict (AISC 360-22):'}
                      </span>
                      <span className={`px-3 py-1 rounded-lg text-xs font-extrabold ${classBadgeStyle(sec.overallClass)}`}>
                        {classLabel(sec.overallClass, memberMode)}
                      </span>
                    </div>

                    {/* Two Element Gauge Bars */}
                    {[
                      {
                        titleFa: family === 'I_SHAPE' ? '۱. بال فشاری بدون تکیه‌گاه لبه (Unstiffened Flange: bf / 2tf)' : '۱. بال قوطی با تکیه‌گاه دو لبه (Stiffened Wall: bi / tf)',
                        titleEn: family === 'I_SHAPE' ? '1. Unstiffened Compression Flange (bf / 2tf)' : '1. Stiffened Box Flange (bi / tf)',
                        chk: sec.flangeCheck,
                      },
                      {
                        titleFa: '۲. جان با تکیه‌گاه دو لبه (Stiffened Web: h / tw)',
                        titleEn: '2. Stiffened Web Element (h / tw)',
                        chk: sec.webCheck,
                      },
                    ].map((el) => {
                      const scaleMax = Math.max(el.chk.lambda_r * 1.35, el.chk.ratio * 1.1, 1);
                      const pctRatio = Math.min(98, (el.chk.ratio / scaleMax) * 100);
                      const pctLp = Math.min(95, (el.chk.lambda_p / scaleMax) * 100);
                      const pctLr = Math.min(95, (el.chk.lambda_r / scaleMax) * 100);
                      return (
                        <div
                          key={el.titleEn}
                          className="bg-white dark:bg-[#122333] border border-[#647783]/20 rounded-xl p-3.5 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-[#173B59] dark:text-slate-100">
                              {isFa ? el.titleFa : el.titleEn}
                            </span>
                            <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${classBadgeStyle(el.chk.classification)}`}>
                              {classLabel(el.chk.classification, memberMode)}
                            </span>
                          </div>

                          <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                            <div className="bg-[#F4F6F8] dark:bg-[#0B1722] rounded-lg py-1.5 px-2">
                              <div className="text-[#647783]">λ ({isFa ? 'فعلی' : 'actual'})</div>
                              <div dir="ltr" className="font-mono font-black text-sm text-[#173B59] dark:text-[#64B5FF]">
                                {el.chk.ratio.toFixed(1)}
                              </div>
                            </div>
                            <div className="bg-[#F4F6F8] dark:bg-[#0B1722] rounded-lg py-1.5 px-2">
                              <div className="text-[#647783]">{memberMode === 'flexure' ? 'λp (Compact)' : 'λr (Limit)'}</div>
                              <div dir="ltr" className="font-mono font-bold text-sm text-slate-700 dark:text-slate-200">
                                {el.chk.lambda_p.toFixed(1)}
                              </div>
                            </div>
                            <div className="bg-[#F4F6F8] dark:bg-[#0B1722] rounded-lg py-1.5 px-2">
                              <div className="text-[#647783]">λr (Slender)</div>
                              <div dir="ltr" className="font-mono font-bold text-sm text-slate-700 dark:text-slate-200">
                                {el.chk.lambda_r.toFixed(1)}
                              </div>
                            </div>
                          </div>

                          {/* Computed Position SVG Bar (zero inline styles) */}
                          <svg viewBox="0 0 400 34" className="w-full h-auto" role="img" aria-label="Slenderness Position Bar">
                            <rect x="0" y="10" width="400" height="10" rx="5" fill="#E2E8F0" className="dark:fill-slate-800" />
                            {/* Compact zone */}
                            <rect x="0" y="10" width={pctLp * 4} height="10" rx="5" fill="#173B59" fillOpacity="0.85" />
                            {/* Noncompact zone */}
                            {memberMode === 'flexure' && pctLr > pctLp && (
                              <rect x={pctLp * 4} y="10" width={(pctLr - pctLp) * 4} height="10" fill="#007AFF" fillOpacity="0.85" />
                            )}
                            {/* Slender zone */}
                            <rect x={pctLr * 4} y="10" width={Math.max(0, 400 - pctLr * 4)} height="10" rx="4" fill="#B91C1C" fillOpacity="0.7" />
                            {/* Threshold ticks */}
                            <line x1={pctLp * 4} y1="6" x2={pctLp * 4} y2="24" stroke="#173B59" strokeWidth="1.8" />
                            <line x1={pctLr * 4} y1="6" x2={pctLr * 4} y2="24" stroke="#B91C1C" strokeWidth="1.8" />
                            {/* Actual marker */}
                            <circle cx={pctRatio * 4} cy="15" r="6" fill="#FFFFFF" stroke="#0F273B" strokeWidth="2.5" />
                            <text x={pctLp * 4} y="32" textAnchor="middle" className="fill-[#173B59] dark:fill-sky-300 text-[8.5px] font-mono font-bold">
                              {memberMode === 'flexure' ? 'λp' : 'λr'}
                            </text>
                            {memberMode === 'flexure' && (
                              <text x={pctLr * 4} y="32" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[8.5px] font-mono font-bold">
                                λr
                              </text>
                            )}
                          </svg>
                        </div>
                      );
                    })}

                    <div className="bg-white dark:bg-[#122333] border border-[#173B59]/25 rounded-xl p-3 text-xs font-semibold text-[#173B59] dark:text-slate-200 leading-relaxed flex items-start gap-2">
                      {sec.overallClass === 'compact' ? (
                        <CheckCircle2 className="w-4 h-4 text-[#173B59] dark:text-[#007AFF] shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-[#007AFF] shrink-0 mt-0.5" />
                      )}
                      <span>{isFa ? sec.summaryFa : sec.summaryEn}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ======================== TAB 3: LRFD vs ASD Philosophy ======================== */}
        {activeTab === 'lrfd_asd_philosophy' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left Demand & Limit State Inputs */}
              <div className="lg:col-span-5 bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#173B59] dark:text-slate-100">
                    {isFa ? 'بارهای اسمی (بدون ضریب) و حالت حدی' : 'Unfactored Service Loads & Limit State'}
                  </span>
                  <button
 type="button"
 onClick={resetLrfd}
 className="inline-flex items-center gap-1 text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer"
 >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {isFa ? 'بازنشانی' : 'Reset'}
                  </button>
                </div>

                <label className="space-y-1 text-xs block">
                  <span className="font-bold text-[#173B59] dark:text-slate-200 block">
                    {isFa ? 'نوع حالت حدی (تعیین‌کننده φ و Ω)' : 'Governing Limit State (Sets φ and Ω)'}
                  </span>
                  <select
                    value={limitState}
                    onChange={(e) => setLimitState(e.target.value as SteelLimitStateKind)}
                    className="w-full rounded-lg border border-[#647783]/30 bg-white dark:bg-[#122333] px-2.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
                  >
                    {Object.values(STEEL_LIMIT_STATE_FACTORS).map((f) => (
                      <option key={f.id} value={f.id}>
                        {isFa ? f.nameFa : f.nameEn}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="space-y-2 text-xs">
                  {[
                    { label: isFa ? 'بار مرده D' : 'Dead Load D', val: deadD, set: setDeadD, max: 500 },
                    { label: isFa ? 'بار زنده L' : 'Live Load L', val: liveL, set: setLiveL, max: 600 },
                    { label: isFa ? 'بار باد W (سطح مقاومت)' : 'Wind Load W (Strength)', val: windW, set: setWindW, max: 400 },
                    { label: isFa ? 'بار زلزله E (سطح مقاومت)' : 'Seismic Load E (Strength)', val: seismicE, set: setSeismicE, max: 400 },
                    { label: isFa ? 'مقاومت اسمی عضو Rn' : 'Nominal Strength Rn', val: nominalRn, set: setNominalRn, min: 100, max: 1400 },
                  ].map((sl) => (
                    <div key={sl.label}>
                      <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
                        <span>{sl.label}</span>
                        <span dir="ltr" className="font-mono font-bold text-[#173B59] dark:text-[#64B5FF]">
                          {sl.val} kN
                        </span>
                      </div>
                      <input
                        type="range"
                        min={sl.min ?? 0}
                        max={sl.max}
                        step={10}
                        value={sl.val}
                        onChange={(e) => sl.set(Number(e.target.value))}
                        className="w-full accent-[#173B59] cursor-pointer"
                      />
                    </div>
                  ))}
                </div>

                <div className="bg-white dark:bg-[#122333] border border-[#647783]/20 rounded-lg p-2.5 text-[11px] text-[#647783] dark:text-slate-300">
                  {isFa ? lrfdRes.factors.noteFa : lrfdRes.factors.noteEn}
                </div>
              </div>

              {/* Right LRFD vs ASD Comparison + L/D Calibration Chart */}
              <div className="lg:col-span-7 bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] rounded-xl p-4 space-y-3.5">
                {!lrfdRes.ok ? (
                  <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-300 text-xs font-bold text-rose-800">
                    {isFa ? lrfdRes.errorFa : lrfdRes.errorEn}
                  </div>
                ) : (
                  <>
                    {/* Side-by-side LRFD vs ASD Scorecards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="bg-white dark:bg-[#122333] border-2 border-[#173B59] rounded-xl p-3 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[#173B59] dark:text-sky-300">
                            LRFD (φ = {lrfdRes.factors.phi.toFixed(2)})
                          </span>
                          <span
                            dir="ltr"
                            className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-extrabold ${
                              lrfdRes.dcrLRFD <= 1 ? 'bg-[#173B59] text-white' : 'bg-rose-700 text-white'
                            }`}
                          >
                            DCR = {lrfdRes.dcrLRFD.toFixed(2)}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#647783] dark:text-slate-400">
                          {isFa ? 'ترکیب حاکم:' : 'Governing:'} <strong dir="ltr">{lrfdRes.govLrfdFormula}</strong>
                        </div>
                        <div dir="ltr" className="text-xs font-mono font-bold text-slate-800 dark:text-slate-100">
                          Ru = {lrfdRes.govRu.toFixed(1)} ≤ φRn = {lrfdRes.designCapacity_phiRn.toFixed(1)} kN
                        </div>
                        <div className="text-[11px] text-[#173B59] dark:text-[#64B5FF] font-semibold">
                          {isFa ? 'مقاومت اسمی موردنیاز:' : 'Required Rn:'}{' '}
                          <span dir="ltr" className="font-mono font-bold">
                            {lrfdRes.rnReqLRFD.toFixed(1)} kN
                          </span>
                        </div>
                      </div>

                      <div className="bg-white dark:bg-[#122333] border-2 border-[#007AFF] rounded-xl p-3 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
                            ASD (Ω = {lrfdRes.factors.omega.toFixed(2)})
                          </span>
                          <span
                            dir="ltr"
                            className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-extrabold ${
                              lrfdRes.dcrASD <= 1 ? 'bg-[#007AFF] text-white' : 'bg-rose-700 text-white'
                            }`}
                          >
                            DCR = {lrfdRes.dcrASD.toFixed(2)}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#647783] dark:text-slate-400">
                          {isFa ? 'ترکیب حاکم:' : 'Governing:'} <strong dir="ltr">{lrfdRes.govAsdFormula}</strong>
                        </div>
                        <div dir="ltr" className="text-xs font-mono font-bold text-slate-800 dark:text-slate-100">
                          Ra = {lrfdRes.govRa.toFixed(1)} ≤ Rn/Ω = {lrfdRes.allowableCapacity_RnOmega.toFixed(1)} kN
                        </div>
                        <div className="text-[11px] text-[#0066D6] dark:text-[#64B5FF] font-semibold">
                          {isFa ? 'مقاومت اسمی موردنیاز:' : 'Required Rn:'}{' '}
                          <span dir="ltr" className="font-mono font-bold">
                            {lrfdRes.rnReqASD.toFixed(1)} kN
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Economy Crossover SVG Chart across L/D */}
                    <svg viewBox={`0 0 ${cSvgW} ${cSvgH}`} className="w-full h-auto" role="img" aria-label="LRFD to ASD Economy Ratio vs L/D">
                      <rect x="0" y="0" width={cSvgW} height={cSvgH} rx="10" className="fill-white dark:fill-[#122333]" />
                      {/* Reference horizontal line at ratio = 1.00 */}
                      <line
                        x1={cPadL}
                        y1={mapYC(1.0)}
                        x2={cSvgW - cPadR}
                        y2={mapYC(1.0)}
                        stroke="#007AFF"
                        strokeWidth="1.5"
                        strokeDasharray="5 3"
                      />
                      <text x={cPadL + 6} y={mapYC(1.0) - 5} className="fill-[#0066D6] dark:fill-[#64B5FF] text-[9px] font-bold">
                        Equal Economy (LRFD = ASD @ L/D ≈ 3)
                      </text>
                      {/* Axes */}
                      <line x1={cPadL} y1={cPadT} x2={cPadL} y2={cPadT + cPlotH} stroke="#647783" strokeWidth="1.5" />
                      <line x1={cPadL} y1={cPadT + cPlotH} x2={cSvgW - cPadR} y2={cPadT + cPlotH} stroke="#647783" strokeWidth="1.5" />

                      {[0.85, 0.95, 1.0, 1.05, 1.1].map((r) => (
                        <text key={r} x={cPadL - 6} y={mapYC(r) + 3} textAnchor="end" className="fill-[#647783] text-[9px] font-mono">
                          {r.toFixed(2)}
                        </text>
                      ))}
                      {[0, 1, 2, 3, 4, 5].map((ld) => (
                        <text key={ld} x={mapXC(ld)} y={cPadT + cPlotH + 14} textAnchor="middle" className="fill-[#647783] text-[9.5px] font-mono">
                          {ld}
                        </text>
                      ))}

                      {/* Computed curve */}
                      <path d={ratioPath} fill="none" stroke="#173B59" strokeWidth="2.8" className="dark:stroke-[#7BB4E0]" />

                      {/* Current L/D Marker (if D > 0) */}
                      {deadD > 0 && lrfdRes.ldRatioCurrent <= 5 && (
                        <g>
                          <line
                            x1={mapXC(lrfdRes.ldRatioCurrent)}
                            y1={cPadT}
                            x2={mapXC(lrfdRes.ldRatioCurrent)}
                            y2={cPadT + cPlotH}
                            stroke="#173B59"
                            strokeOpacity="0.35"
                            strokeDasharray="3 3"
                          />
                          <circle
                            cx={mapXC(lrfdRes.ldRatioCurrent)}
                            cy={mapYC(lrfdRes.rnReqLRFD / lrfdRes.rnReqASD)}
                            r="5"
                            fill="#007AFF"
                            stroke="#173B59"
                            strokeWidth="2"
                          />
                        </g>
                      )}

                      <text x={cPadL + cPlotW / 2} y={cSvgH - 6} textAnchor="middle" className="fill-[#173B59] dark:fill-slate-300 text-[9.5px] font-bold">
                        {isFa ? 'نسبت بار زنده به بار مرده (L/D) — زیر خط ۱.۰۰ روش LRFD اقتصادی‌تر است' : 'Live-to-Dead Ratio (L/D) — Below 1.00, LRFD is More Economical'}
                      </text>
                    </svg>

                    <div className="bg-white dark:bg-[#122333] border border-[#173B59]/25 rounded-xl p-3 text-xs font-semibold text-[#173B59] dark:text-slate-200 leading-relaxed">
                      {isFa ? lrfdRes.economyVerdictFa : lrfdRes.economyVerdictEn}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Scientific Disclaimer */}
        <p className="text-[11px] text-[#647783] dark:text-[#94A8B6] border-t border-[#647783]/15 pt-3">
          {isFa
            ? 'سلب‌مسئولیت علمی: خواص هندسی مقاطع ساخته‌شده بدون شعاع فیلت نورد محاسبه می‌شوند و حدود فشردگی و ترکیب بارها صرفاً بر مبنای یکپارچه آموزشی AISC 360-22 / ASCE 7-22 است (بدون اختلاط با یوروکد یا مبحث دهم).'
            : 'Educational Notice: Parametric section properties omit rolling fillet radii; compactness limits and load combinations strictly follow a single consistent AISC 360-22 / ASCE 7-22 educational basis.'}
        </p>
      </div>
    </section>
  );
};
