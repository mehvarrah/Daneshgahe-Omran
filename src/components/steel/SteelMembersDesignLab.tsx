import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Columns3,
  GitMerge,
  RotateCcw,
  SlidersHorizontal,
  TrendingDown,
} from 'lucide-react';
import {
  STEEL_BEAM_PRESETS,
  STEEL_COLUMN_PRESETS,
  computeBeamColumnInteraction,
  computeBeamFlexureLtbShear,
  computeCbFromQuarterPoints,
  computeCompressionColumnDesign,
  computeTensionMemberDesign,
  type SteelDesignFormat,
} from '../../lib/steel/steel_members_design_engine';

export type SteelMembersTabId =
  | 'tension_net_block'
  | 'column_buckling_modes'
  | 'beam_ltb_shear'
  | 'beam_column_pm';

interface SteelMembersDesignLabProps {
  lang: 'fa' | 'en';
  defaultTab?: SteelMembersTabId;
}

export const SteelMembersDesignLab: React.FC<SteelMembersDesignLabProps> = ({
  lang,
  defaultTab = 'tension_net_block',
}) => {
  const isFa = lang === 'fa';
  const [activeTab, setActiveTab] = useState<SteelMembersTabId>(defaultTab);
  const [format, setFormat] = useState<SteelDesignFormat>('LRFD');

  // --- Tab 1: Tension Member (Net, Stagger, Shear Lag, Block Shear) ---
  const [tenFy, setTenFy] = useState(240);
  const [tenFu, setTenFu] = useState(370);
  const [tenWidth, setTenWidth] = useState(240);
  const [tenThick, setTenThick] = useState(12);
  const [tenBoltD, setTenBoltD] = useState(20);
  const [tenHoleAllow, setTenHoleAllow] = useState(2);
  const [tenNStr, setTenNStr] = useState(2);
  const [tenNStag, setTenNStag] = useState(3);
  const [tenNDiag, setTenNDiag] = useState(2);
  const [tenPitchS, setTenPitchS] = useState(50);
  const [tenGaugeG, setTenGaugeG] = useState(75);
  const [tenU, setTenU] = useState(0.85);
  const [tenAgv, setTenAgv] = useState(2200);
  const [tenAnv, setTenAnv] = useState(1672);
  const [tenAnt, setTenAnt] = useState(736);
  const [tenUbs, setTenUbs] = useState<1.0 | 0.5>(1.0);
  const [tenLenM, setTenLenM] = useState(4.5);
  const [tenRmin, setTenRmin] = useState(24);
  const [tenDemand, setTenDemand] = useState(420);

  // --- Tab 2: Column Buckling Modes (Flexural x/y, Torsional, Flexural-Torsional) ---
  const [colPresetId, setColPresetId] = useState('heb240');
  const [colFy, setColFy] = useState(240);
  const [colLx, setColLx] = useState(4.5);
  const [colKx, setColKx] = useState(1.0);
  const [colLy, setColLy] = useState(4.5);
  const [colKy, setColKy] = useState(1.0);
  const [colLz, setColLz] = useState(4.5);
  const [colKz, setColKz] = useState(1.0);
  const [colDemand, setColDemand] = useState(1450);

  // --- Tab 3: Beam Flexure, 3-Zone LTB, Web Shear & Deflection ---
  const [beamPresetId, setBeamPresetId] = useState('ipe400');
  const [beamFy, setBeamFy] = useState(240);
  const [beamLb, setBeamLb] = useState(4.0);
  const [beamCbMode, setBeamCbMode] = useState<'uniform' | 'udl' | 'midpoint' | 'reverse'>('uniform');
  const [beamMu, setBeamMu] = useState(225);
  const [beamVu, setBeamVu] = useState(160);
  const [beamSpan, setBeamSpan] = useState(8.0);
  const [beamLiveUdl, setBeamLiveUdl] = useState(14);

  // --- Tab 4: Beam-Column P-Mx-My Interaction & B1/B2 ---
  const [bcAxialMode, setBcAxialMode] = useState<'compression' | 'tension'>('compression');
  const [bcPr, setBcPr] = useState(720);
  const [bcPc, setBcPc] = useState(1800);
  const [bcMnt, setBcMnt] = useState(65);
  const [bcMlt, setBcMlt] = useState(95);
  const [bcMry, setBcMry] = useState(28);
  const [bcMcx, setBcMcx] = useState(320);
  const [bcMcy, setBcMcy] = useState(135);
  const [bcCm, setBcCm] = useState(0.85);
  const [bcPe1, setBcPe1] = useState(6500);
  const [bcPstory, setBcPstory] = useState(4800);
  const [bcPeStory, setBcPeStory] = useState(38000);

  const resetActiveTab = () => {
    if (activeTab === 'tension_net_block') {
      setTenFy(240); setTenFu(370); setTenWidth(240); setTenThick(12);
      setTenBoltD(20); setTenHoleAllow(2); setTenNStr(2); setTenNStag(3);
      setTenNDiag(2); setTenPitchS(50); setTenGaugeG(75); setTenU(0.85);
      setTenAgv(2200); setTenAnv(1672); setTenAnt(736); setTenUbs(1.0);
      setTenLenM(4.5); setTenRmin(24); setTenDemand(format === 'LRFD' ? 420 : 280);
    } else if (activeTab === 'column_buckling_modes') {
      setColPresetId('heb240'); setColFy(240);
      setColLx(4.5); setColKx(1.0); setColLy(4.5); setColKy(1.0); setColLz(4.5); setColKz(1.0);
      setColDemand(format === 'LRFD' ? 1450 : 950);
    } else if (activeTab === 'beam_ltb_shear') {
      setBeamPresetId('ipe400'); setBeamFy(240); setBeamLb(4.0);
      setBeamCbMode('uniform'); setBeamMu(format === 'LRFD' ? 225 : 150);
      setBeamVu(format === 'LRFD' ? 160 : 105); setBeamSpan(8.0); setBeamLiveUdl(14);
    } else {
      setBcAxialMode('compression'); setBcPr(720); setBcPc(1800);
      setBcMnt(65); setBcMlt(95); setBcMry(28); setBcMcx(320); setBcMcy(135);
      setBcCm(0.85); setBcPe1(6500); setBcPstory(4800); setBcPeStory(38000);
    }
  };

  // --- Computed Results ---
  const tensionRes = useMemo(
    () =>
      computeTensionMemberDesign({
        format,
        Fy_MPa: tenFy,
        Fu_MPa: tenFu,
        Ag_mm2: tenWidth * tenThick,
        t_mm: tenThick,
        dBolt_mm: tenBoltD,
        holeAllowance_mm: tenHoleAllow,
        nHolesStraight: tenNStr,
        nHolesStagger: tenNStag,
        nDiagSegments: tenNDiag,
        staggerPitch_s_mm: tenPitchS,
        gauge_g_mm: tenGaugeG,
        U_lag: tenU,
        Agv_mm2: tenAgv,
        Anv_mm2: Math.min(tenAnv, tenAgv),
        Ant_mm2: tenAnt,
        Ubs: tenUbs,
        memberLength_m: tenLenM,
        rMin_mm: tenRmin,
        demand_kN: tenDemand,
      }),
    [
      format, tenFy, tenFu, tenWidth, tenThick, tenBoltD, tenHoleAllow,
      tenNStr, tenNStag, tenNDiag, tenPitchS, tenGaugeG, tenU,
      tenAgv, tenAnv, tenAnt, tenUbs, tenLenM, tenRmin, tenDemand,
    ]
  );

  const columnRes = useMemo(
    () =>
      computeCompressionColumnDesign({
        format,
        presetId: colPresetId,
        Fy_MPa: colFy,
        Lx_m: colLx,
        Kx: colKx,
        Ly_m: colLy,
        Ky: colKy,
        Lz_m: colLz,
        Kz: colKz,
        demand_kN: colDemand,
      }),
    [format, colPresetId, colFy, colLx, colKx, colLy, colKy, colLz, colKz, colDemand]
  );

  const activeCb = useMemo(() => {
    if (beamCbMode === 'uniform') return 1.0;
    if (beamCbMode === 'udl') return computeCbFromQuarterPoints(1.0, 0.75, 1.0, 0.75); // ~1.136
    if (beamCbMode === 'midpoint') return computeCbFromQuarterPoints(1.0, 0.5, 1.0, 0.5); // ~1.316
    return computeCbFromQuarterPoints(1.0, 0.5, 0.0, 0.5); // reverse curvature ~2.27
  }, [beamCbMode]);

  const beamRes = useMemo(
    () =>
      computeBeamFlexureLtbShear({
        format,
        presetId: beamPresetId,
        Fy_MPa: beamFy,
        Lb_m: beamLb,
        Cb: activeCb,
        momentDemand_kNm: beamMu,
        shearDemand_kN: beamVu,
        span_m: beamSpan,
        serviceLiveUDL_kNm: beamLiveUdl,
      }),
    [format, beamPresetId, beamFy, beamLb, activeCb, beamMu, beamVu, beamSpan, beamLiveUdl]
  );

  const bcRes = useMemo(
    () =>
      computeBeamColumnInteraction({
        format,
        axialMode: bcAxialMode,
        Pr_kN: bcPr,
        Pc_kN: bcPc,
        Mnt_x_kNm: bcMnt,
        Mlt_x_kNm: bcMlt,
        Mry_kNm: bcMry,
        Mcx_kNm: bcMcx,
        Mcy_kNm: bcMcy,
        Cm: bcCm,
        Pe1_kN: bcPe1,
        Pstory_kN: bcPstory,
        PeStory_kN: bcPeStory,
      }),
    [
      format, bcAxialMode, bcPr, bcPc, bcMnt, bcMlt, bcMry,
      bcMcx, bcMcy, bcCm, bcPe1, bcPstory, bcPeStory,
    ]
  );

  // --- SVG Geometry Helpers ---
  // Tab 2: Column Buckling Fcr vs KL/r
  const colSvgW = 460;
  const colSvgH = 240;
  const mapColX = (s: number) => 52 + (Math.min(220, Math.max(0, s)) / 220) * 384;
  const mapColY = (f: number) => 198 - (Math.min(colFy * 1.15, Math.max(0, f)) / (colFy * 1.15)) * 162;

  const colFcrPath = columnRes.ok
    ? columnRes.curve
        .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${mapColX(pt.slenderness).toFixed(1)} ${mapColY(pt.Fcr_MPa).toFixed(1)}`)
        .join(' ')
    : '';
  const colEulerPath = columnRes.ok
    ? columnRes.curve
        .filter((pt) => pt.Fe_MPa <= colFy * 1.15)
        .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${mapColX(pt.slenderness).toFixed(1)} ${mapColY(pt.Fe_MPa).toFixed(1)}`)
        .join(' ')
    : '';

  // Tab 3: Beam LTB Mn vs Lb
  const beamSvgW = 460;
  const beamSvgH = 240;
  const maxBeamLb = beamRes.ok && beamRes.ltbCurve.length > 0 ? beamRes.ltbCurve[beamRes.ltbCurve.length - 1].Lb_m : 10;
  const maxBeamMn = beamRes.ok ? beamRes.Mp_kNm * 1.12 : 400;
  const mapBeamX = (lb: number) => 54 + (Math.min(maxBeamLb, Math.max(0, lb)) / maxBeamLb) * 382;
  const mapBeamY = (m: number) => 198 - (Math.min(maxBeamMn, Math.max(0, m)) / maxBeamMn) * 162;

  const beamCb1Path = beamRes.ok
    ? beamRes.ltbCurve
        .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${mapBeamX(pt.Lb_m).toFixed(1)} ${mapBeamY(pt.Mn_Cb1_kNm).toFixed(1)}`)
        .join(' ')
    : '';
  const beamCbActPath = beamRes.ok
    ? beamRes.ltbCurve
        .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${mapBeamX(pt.Lb_m).toFixed(1)} ${mapBeamY(pt.Mn_CbActive_kNm).toFixed(1)}`)
        .join(' ')
    : '';

  // Tab 4: P-M Interaction SVG
  const pmSvgW = 440;
  const pmSvgH = 250;
  const mapPmX = (m: number) => 58 + (Math.min(1.25, Math.max(0, m)) / 1.25) * 340;
  const mapPmY = (p: number) => 206 - (Math.min(1.2, Math.max(0, p)) / 1.2) * 170;

  const tabs: { id: SteelMembersTabId; fa: string; en: string; icon: React.ReactNode }[] = [
    {
      id: 'tension_net_block',
      fa: '۱. عضو کششی و برش بلوکی',
      en: '1. Tension & Block Shear',
      icon: <ArrowUpDown className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'column_buckling_modes',
      fa: '۲. ستون و مدهای کمانش',
      en: '2. Column Buckling Modes',
      icon: <Columns3 className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'beam_ltb_shear',
      fa: '۳. تیر، LTB و برش جان',
      en: '3. Beam LTB & Web Shear',
      icon: <TrendingDown className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'beam_column_pm',
      fa: '۴. تیرستون و اندرکنش P–M',
      en: '4. Beam-Column P–M',
      icon: <GitMerge className="w-4 h-4 shrink-0" />,
    },
  ];

  const colModeLabel = (mode: string) => {
    if (mode === 'flexural_x') return isFa ? 'کمانش خمشی محور قوی (x–x)' : 'Strong-Axis Flexural (x–x)';
    if (mode === 'flexural_y') return isFa ? 'کمانش خمشی محور ضعیف (y–y)' : 'Weak-Axis Flexural (y–y)';
    if (mode === 'torsional') return isFa ? 'کمانش پیچشی خالص (E4-2)' : 'Pure Torsional Buckling (E4-2)';
    return isFa ? 'کمانش خمشی–پیچشی (E4-3)' : 'Flexural-Torsional Buckling (E4-3)';
  };

  return (
    <section className="bg-white dark:bg-[#122333] border border-[#647783]/25 dark:border-[#243B4E] rounded-2xl overflow-hidden shadow-xs">
      {/* Header Bar */}
      <div className="bg-[#173B59] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#007AFF]">
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span>
              {isFa
                ? 'آزمایشگاه مجازی طراحی اعضای فولادی · آزمایشگاه‌های ۵ تا ۱۱ (فاز ۵)'
                : 'Interactive Steel Member Design Virtual Lab · Labs 5–11 (Phase 5)'}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold tracking-tight">
            {isFa
              ? 'شبیه‌ساز زنده عضو کششی، کمانش ستون، LTB تیر و اندرکنش تیرستون (AISC 360-22)'
              : 'Live Tension, Column Buckling, Beam LTB/Shear & Beam-Column P–M Studio (AISC 360-22)'}
          </h3>
        </div>

        {/* Consistent LRFD / ASD Format Toggle + Reset */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-white/10 rounded-lg border border-white/15">
            {(['LRFD', 'ASD'] as const).map((fmt) => (
              <button
 key={fmt}
 type="button"
 onClick={() => setFormat(fmt)}
 className={`px-3 py-1 text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
 format === fmt
 ? 'bg-[#173B59] text-white'
 : 'text-slate-200 hover:text-white'
 }`}
 >
                {fmt}
              </button>
            ))}
          </div>
          <button
 type="button"
 onClick={resetActiveTab}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-100 bg-white/10 hover:bg-white/20 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
 title={isFa ? 'بازنشانی پارامترها' : 'Reset parameters'}
 >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>{isFa ? 'بازنشانی' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* Tab Navigation Bar */}
      <div className="bg-[#F4F6F8] dark:bg-[#0B1722] border-b border-[#647783]/20 dark:border-[#243B4E] px-4 py-2.5 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
 active
 ? 'bg-[#173B59] text-white shadow-xs'
 : 'bg-white dark:bg-[#162A3C] text-[#173B59] dark:text-slate-200 border border-[#647783]/25 dark:border-[#243B4E] hover:border-[#007AFF]/65'
 }`}
 >
              {tab.icon}
              <span>{isFa ? tab.fa : tab.en}</span>
            </button>
          );
        })}
      </div>

      {/* Content Area */}
      <div className="p-5 space-y-5">
        {/* ================================================================ */}
        {/* TAB 1: TENSION MEMBER, STAGGERED NET AREA & BLOCK SHEAR          */}
        {/* ================================================================ */}
        {activeTab === 'tension_net_block' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Control Deck */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#647783]/20 dark:border-[#243B4E]">
                <span className="text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
                  {isFa ? 'پارامترهای ورق و اتصال پیچی' : 'Plate & Bolted End Connection'}
                </span>
                <div className="flex items-center gap-1.5 text-xs text-[#647783] dark:text-[#94A8B6]">
                  <button
 type="button"
 onClick={() => { setTenFy(240); setTenFu(370); }}
 className={`px-2 py-0.5 rounded font-mono font-bold cursor-pointer ${tenFy === 240 ? 'bg-[#173B59] text-white' : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-200'}`}
 >
                    ST37
                  </button>
                  <button
 type="button"
 onClick={() => { setTenFy(345); setTenFu(450); }}
 className={`px-2 py-0.5 rounded font-mono font-bold cursor-pointer ${tenFy === 345 ? 'bg-[#173B59] text-white' : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-200'}`}
 >
                    A992
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'عرض ورق b' : 'Plate width b'}</span>
                    <span className="font-mono tabular-nums">{tenWidth} mm</span>
                  </div>
                  <input type="range" min={120} max={360} step={10} value={tenWidth} onChange={(e) => setTenWidth(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'ضخامت t' : 'Thickness t'}</span>
                    <span className="font-mono tabular-nums">{tenThick} mm</span>
                  </div>
                  <input type="range" min={6} max={24} step={1} value={tenThick} onChange={(e) => setTenThick(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'گام زیگزاگ s' : 'Stagger pitch s'}</span>
                    <span className="font-mono tabular-nums">{tenPitchS} mm</span>
                  </div>
                  <input type="range" min={20} max={120} step={5} value={tenPitchS} onChange={(e) => setTenPitchS(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'فاصله عرضی g' : 'Gauge g'}</span>
                    <span className="font-mono tabular-nums">{tenGaugeG} mm</span>
                  </div>
                  <input type="range" min={40} max={120} step={5} value={tenGaugeG} onChange={(e) => setTenGaugeG(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'تأخیر برش U' : 'Shear lag U'}</span>
                    <span className="font-mono tabular-nums">{tenU.toFixed(2)}</span>
                  </div>
                  <input type="range" min={0.6} max={1.0} step={0.05} value={tenU} onChange={(e) => setTenU(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? `بار کششی (${format === 'LRFD' ? 'Tu' : 'Ta'})` : `Tension (${format === 'LRFD' ? 'Tu' : 'Ta'})`}</span>
                    <span className="font-mono tabular-nums">{tenDemand} kN</span>
                  </div>
                  <input type="range" min={100} max={900} step={10} value={tenDemand} onChange={(e) => setTenDemand(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#647783]/20 dark:border-[#243B4E] text-xs">
                <label className="space-y-1">
                  <span className="text-[#647783] dark:text-[#94A8B6] block">Agv (mm²)</span>
                  <input type="number" value={tenAgv} min={200} max={6000} step={50} onChange={(e) => setTenAgv(Number(e.target.value))} className="w-full px-2 py-1.5 rounded-md border border-[#647783]/30 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-100 font-mono tabular-nums" />
                </label>
                <label className="space-y-1">
                  <span className="text-[#647783] dark:text-[#94A8B6] block">Anv (mm²)</span>
                  <input type="number" value={tenAnv} min={100} max={tenAgv} step={50} onChange={(e) => setTenAnv(Number(e.target.value))} className="w-full px-2 py-1.5 rounded-md border border-[#647783]/30 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-100 font-mono tabular-nums" />
                </label>
                <label className="space-y-1">
                  <span className="text-[#647783] dark:text-[#94A8B6] block">Ant (mm²)</span>
                  <input type="number" value={tenAnt} min={100} max={4000} step={50} onChange={(e) => setTenAnt(Number(e.target.value))} className="w-full px-2 py-1.5 rounded-md border border-[#647783]/30 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-100 font-mono tabular-nums" />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
                <span>{isFa ? `سوراخ مستقیم: ${tenNStr} · زیگزاگ: ${tenNStag} (${tenNDiag} قطر)` : `Straight: ${tenNStr} holes · Stagger: ${tenNStag} (${tenNDiag} diag)`}</span>
                <div className="flex items-center gap-1">
                  <button
 type="button"
 onClick={() => setTenUbs(1.0)}
 className={`px-2 py-0.5 rounded font-mono font-bold cursor-pointer ${tenUbs === 1.0 ? 'bg-[#173B59] text-white' : 'bg-[#F4F6F8] dark:bg-[#0B1722]'}`}
 >
                    Ubs=1.0
                  </button>
                  <button
 type="button"
 onClick={() => setTenUbs(0.5)}
 className={`px-2 py-0.5 rounded font-mono font-bold cursor-pointer ${tenUbs === 0.5 ? 'bg-[#173B59] text-white' : 'bg-[#F4F6F8] dark:bg-[#0B1722]'}`}
 >
                    Ubs=0.5
                  </button>
                </div>
              </div>
            </div>

            {/* Visual Stage & Outputs */}
            <div className="lg:col-span-7 space-y-4">
              {!tensionRes.ok ? (
                <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{isFa ? tensionRes.errorFa : tensionRes.errorEn}</span>
                </div>
              ) : (
                <>
                  {/* Interactive Staggered Bolt & Block-Shear SVG */}
                  <svg viewBox="0 0 460 205" className="w-full h-auto rounded-xl border border-[#647783]/20 dark:border-[#243B4E]" role="img" aria-label="Bolted Plate Net Area and Block Shear Failure Paths">
                    <rect x="0" y="0" width="460" height="205" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
                    {/* Steel Plate */}
                    <rect x="70" y="34" width="320" height="126" rx="4" fill="#CBD5E1" fillOpacity="0.65" stroke="#173B59" strokeWidth="2" />
                    {/* Tension Force Arrows */}
                    <line x1="18" y1="97" x2="62" y2="97" stroke="#173B59" strokeWidth="3" />
                    <polygon points="12,97 24,91 24,103" fill="#173B59" />
                    <line x1="398" y1="97" x2="442" y2="97" stroke="#173B59" strokeWidth="3" />
                    <polygon points="448,97 436,91 436,103" fill="#173B59" />
                    <text x="38" y="84" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[9px] font-mono font-bold">
                      {format === 'LRFD' ? 'Tu' : 'Ta'}={tenDemand}
                    </text>

                    {/* Highlighted Block Shear Tearout Zone on Right End */}
                    <rect
                      x="255"
                      y="64"
                      width="135"
                      height="66"
                      fill="#007AFF"
                      fillOpacity={tensionRes.governingState === 'block_shear' ? 0.38 : 0.16}
                      stroke="#007AFF"
                      strokeWidth={tensionRes.governingState === 'block_shear' ? 2.6 : 1.5}
                      strokeDasharray="5 3"
                    />

                    {/* Straight & Staggered Failure Chains */}
                    <line
                      x1="150"
                      y1="34"
                      x2="150"
                      y2="160"
                      stroke={tensionRes.governingPath === 'straight' ? '#B91C1C' : '#647783'}
                      strokeWidth={tensionRes.governingPath === 'straight' ? 2.5 : 1.3}
                      strokeDasharray="4 3"
                    />
                    <polyline
                      points="150,34 150,64 195,97 150,130 150,160"
                      fill="none"
                      stroke={tensionRes.governingPath === 'staggered' ? '#B91C1C' : '#173B59'}
                      strokeWidth={tensionRes.governingPath === 'staggered' ? 2.6 : 1.5}
                      strokeDasharray="3 2"
                    />

                    {/* Bolt Holes (Staggered Pattern + End Block Bolts) */}
                    {[
                      { cx: 150, cy: 64 },
                      { cx: 150, cy: 130 },
                      { cx: 195, cy: 97 },
                      { cx: 255, cy: 64 },
                      { cx: 255, cy: 130 },
                      { cx: 325, cy: 64 },
                      { cx: 325, cy: 130 },
                    ].map((b, i) => (
                      <circle key={i} cx={b.cx} cy={b.cy} r="7.5" className="fill-[#F4F6F8] dark:fill-[#0B1722]" stroke="#173B59" strokeWidth="2.2" />
                    ))}

                    {/* Dimensions & Path Callouts */}
                    <text x="173" y="25" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[9px] font-mono font-bold">
                      s={tenPitchS} mm · g={tenGaugeG} mm
                    </text>
                    <text x="322" y="100" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[9px] font-bold">
                      Block Shear (Anv / Ant)
                    </text>
                    <text x="230" y="186" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9.5px] font-semibold">
                      {isFa
                        ? `مسیر خالص بحرانی: ${tensionRes.governingPath === 'staggered' ? 'زیگزاگ (s²/4g)' : 'مستقیم'} · An = ${tensionRes.An_mm2.toFixed(0)} mm² · Ae = ${tensionRes.Ae_mm2.toFixed(0)} mm²`
                        : `Governing Net Path: ${tensionRes.governingPath === 'staggered' ? 'Staggered (s²/4g)' : 'Straight'} · An = ${tensionRes.An_mm2.toFixed(0)} mm² · Ae = ${tensionRes.Ae_mm2.toFixed(0)} mm²`}
                    </text>
                  </svg>

                  {/* 3 Limit-State Capacity Comparison & Governing DCR */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      {
                        key: 'gross_yielding',
                        title: isFa ? 'تسلیم ناخالص' : 'Gross Yielding',
                        val: tensionRes.activeYield_kN,
                        sub: format === 'LRFD' ? 'φ=0.90' : 'Ω=1.67',
                      },
                      {
                        key: 'net_rupture',
                        title: isFa ? 'گسیختگی خالص' : 'Net Rupture',
                        val: tensionRes.activeRupture_kN,
                        sub: format === 'LRFD' ? 'φ=0.75' : 'Ω=2.00',
                      },
                      {
                        key: 'block_shear',
                        title: isFa ? 'برش بلوکی' : 'Block Shear',
                        val: tensionRes.activeBlock_kN,
                        sub: format === 'LRFD' ? 'φ=0.75' : 'Ω=2.00',
                      },
                    ].map((card) => {
                      const isGov = tensionRes.governingState === card.key;
                      return (
                        <div
                          key={card.key}
                          className={`p-3 rounded-xl border ${
                            isGov
                              ? 'border-[#007AFF] bg-[#007AFF]/10 dark:bg-[#3291FF]/15'
                              : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722]'
                          }`}
                        >
                          <div className="text-[11px] font-semibold text-[#647783] dark:text-[#94A8B6]">
                            {card.title} · <span className="font-mono">{card.sub}</span>
                          </div>
                          <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-slate-100 mt-0.5">
                            {card.val.toFixed(1)} kN
                          </div>
                          {isGov && (
                            <div className="text-[11px] font-bold text-[#0066D6] dark:text-[#64B5FF] mt-0.5">
                              {isFa ? '▲ حالت حدی حاکم' : '▲ Governing Limit'}
                            </div>
                          )}
                        </div>
                      );
                    })}

                    <div
                      className={`p-3 rounded-xl border ${
                        tensionRes.isAdequate
                          ? 'border-[#173B59]/30 bg-[#173B59]/5 dark:bg-[#173B59]/30'
                          : 'border-rose-400 bg-rose-50 dark:bg-rose-950/30'
                      }`}
                    >
                      <div className="text-[11px] font-semibold text-[#647783] dark:text-[#94A8B6]">
                        {isFa ? `کنترل (${format})` : `Check (${format})`}
                      </div>
                      <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-slate-100 mt-0.5">
                        DCR = {tensionRes.dcr.toFixed(2)}
                      </div>
                      <div className={`inline-flex items-center gap-1 text-[11px] font-bold mt-0.5 ${tensionRes.isAdequate ? 'text-[#173B59] dark:text-[#93C0E0]' : 'text-rose-700 dark:text-rose-300'}`}>
                        {tensionRes.isAdequate ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                        <span>{tensionRes.isAdequate ? (isFa ? 'ایمن (≤ 1.00)' : 'Adequate') : (isFa ? 'ناکافی (> 1.00)' : 'Overstressed')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Clean Unboxed Technical Metadata Row */}
                  <div className="text-xs text-[#647783] dark:text-[#94A8B6] flex flex-wrap gap-x-3 gap-y-1 pt-1 border-t border-[#647783]/15 dark:border-[#243B4E]">
                    <span className="font-mono tabular-nums">Ag = {tenWidth * tenThick} mm²</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">An,str = {tensionRes.AnStraight_mm2.toFixed(0)} mm²</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">An,stag = {tensionRes.AnStagger_mm2.toFixed(0)} mm²</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">L/r = {tensionRes.slendernessRatio.toFixed(0)} ({tensionRes.slendernessOk ? '≤ 300 OK' : '> 300'})</span>
                  </div>

                  {tensionRes.warningsFa.length > 0 && (
                    <div className="space-y-1.5 text-xs text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/30 border border-amber-300/70 dark:border-amber-800/60 rounded-xl p-3">
                      {(isFa ? tensionRes.warningsFa : tensionRes.warningsEn).map((w, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 2: COLUMN BUCKLING & FLEXURAL / TORSIONAL / FTB MODES        */}
        {/* ================================================================ */}
        {activeTab === 'column_buckling_modes' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Control Deck */}
            <div className="lg:col-span-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#173B59] dark:text-[#64B5FF] block">
                  {isFa ? 'انتخاب مقطع ستون (مقایسه مدهای خمشی، پیچشی و خمشی–پیچشی)' : 'Column Section Preset (Flexural vs. Torsional / FTB)'}
                </label>
                <div className="grid grid-cols-1 gap-1.5">
                  {STEEL_COLUMN_PRESETS.map((p) => (
                    <button
 key={p.id}
 type="button"
 onClick={() => setColPresetId(p.id)}
 className={`text-start px-3 py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
 colPresetId === p.id
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-200 border-[#647783]/20 dark:border-[#243B4E] hover:border-[#007AFF]/65'
 }`}
 >
                      {isFa ? p.labelFa : p.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-[#647783]/20 dark:border-[#243B4E]">
                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'طول محور قوی Lx' : 'Length Lx'}</span>
                    <span className="font-mono tabular-nums">{colLx.toFixed(1)} m</span>
                  </div>
                  <input type="range" min={2.0} max={10.0} step={0.5} value={colLx} onChange={(e) => setColLx(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'ضریب Kx' : 'Factor Kx'}</span>
                    <span className="font-mono tabular-nums">{colKx.toFixed(2)}</span>
                  </div>
                  <input type="range" min={0.5} max={2.0} step={0.1} value={colKx} onChange={(e) => setColKx(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'طول محور ضعیف Ly' : 'Length Ly'}</span>
                    <span className="font-mono tabular-nums">{colLy.toFixed(1)} m</span>
                  </div>
                  <input type="range" min={1.5} max={10.0} step={0.5} value={colLy} onChange={(e) => setColLy(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'طول پیچشی Lz' : 'Torsional Lz'}</span>
                    <span className="font-mono tabular-nums">{colLz.toFixed(1)} m</span>
                  </div>
                  <input type="range" min={1.5} max={10.0} step={0.5} value={colLz} onChange={(e) => setColLz(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'تنش تسلیم Fy' : 'Yield Fy'}</span>
                    <span className="font-mono tabular-nums">{colFy} MPa</span>
                  </div>
                  <input type="range" min={235} max={460} step={5} value={colFy} onChange={(e) => setColFy(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? `بار فشاری (${format === 'LRFD' ? 'Pu' : 'Pa'})` : `Load (${format === 'LRFD' ? 'Pu' : 'Pa'})`}</span>
                    <span className="font-mono tabular-nums">{colDemand} kN</span>
                  </div>
                  <input type="range" min={100} max={3200} step={25} value={colDemand} onChange={(e) => setColDemand(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                </label>
              </div>
            </div>

            {/* Visual Stage & Outputs */}
            <div className="lg:col-span-7 space-y-4">
              {columnRes.ok && (
                <>
                  {/* Computed Fcr vs KL/r SVG */}
                  <svg viewBox={`0 0 ${colSvgW} ${colSvgH}`} className="w-full h-auto rounded-xl border border-[#647783]/20 dark:border-[#243B4E]" role="img" aria-label="Computed AISC Column Buckling Curve Fcr vs KL/r">
                    <rect x="0" y="0" width={colSvgW} height={colSvgH} className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
                    {/* Grid & Axes */}
                    <line x1="52" y1="198" x2="440" y2="198" stroke="#647783" strokeWidth="1.6" />
                    <line x1="52" y1="198" x2="52" y2="28" stroke="#647783" strokeWidth="1.6" />
                    {/* Transition 4.71*sqrt(E/Fy) line */}
                    <line
                      x1={mapColX(columnRes.slendernessLimit)}
                      y1="34"
                      x2={mapColX(columnRes.slendernessLimit)}
                      y2="198"
                      stroke="#007AFF"
                      strokeWidth="1.4"
                      strokeDasharray="4 3"
                    />
                    <text
                      x={mapColX(columnRes.slendernessLimit)}
                      y="26"
                      textAnchor="middle"
                      className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8.5px] font-mono font-bold"
                    >
                      4.71√(E/Fy) = {columnRes.slendernessLimit.toFixed(0)}
                    </text>

                    {/* Ideal Euler Curve */}
                    <path d={colEulerPath} fill="none" stroke="#647783" strokeWidth="1.6" strokeDasharray="4 3" />
                    {/* AISC Design Fcr Curve */}
                    <path d={colFcrPath} fill="none" stroke="#173B59" strokeWidth="3" />

                    {/* Operating Point */}
                    <circle
                      cx={mapColX(columnRes.slendernessGov)}
                      cy={mapColY(columnRes.Fcr_MPa)}
                      r="5.5"
                      fill="#007AFF"
                      stroke="#173B59"
                      strokeWidth="2"
                    />
                    <text
                      x={Math.min(395, Math.max(92, mapColX(columnRes.slendernessGov)))}
                      y={Math.max(46, mapColY(columnRes.Fcr_MPa) - 11)}
                      textAnchor="middle"
                      className="fill-[#173B59] dark:fill-[#64B5FF] text-[9px] font-mono font-bold"
                    >
                      (KL/r={columnRes.slendernessGov.toFixed(1)}, Fcr={columnRes.Fcr_MPa.toFixed(0)} MPa)
                    </text>

                    {/* Axis ticks */}
                    {[0, 50, 100, 150, 200].map((s) => (
                      <text key={s} x={mapColX(s)} y="212" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[8.5px] font-mono">
                        {s}
                      </text>
                    ))}
                    <text x="46" y={mapColY(colFy) + 3} textAnchor="end" className="fill-[#173B59] dark:fill-slate-200 text-[8.5px] font-mono font-bold">
                      {colFy}
                    </text>
                    <text x="246" y="230" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9.5px] font-semibold">
                      {isFa ? 'نسبت لاغری معادل KL/r — منحنی طراحی AISC E3 در برابر اویلر خط‌چین' : 'Equivalent Slenderness KL/r — AISC E3 Fcr Curve vs. Dashed Euler Hyperbola'}
                    </text>
                  </svg>

                  {/* 3-Mode Elastic Buckling Stress Comparison */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    {[
                      {
                        mode: 'flexural_x',
                        label: isFa ? 'خمشی محور قوی Fex' : 'Strong Flexural Fex',
                        val: columnRes.Fex_MPa,
                        sub: `KLx/rx = ${columnRes.klrX.toFixed(1)}`,
                      },
                      {
                        mode: 'flexural_y',
                        label: isFa ? 'خمشی محور ضعیف Fey' : 'Weak Flexural Fey',
                        val: columnRes.Fey_MPa,
                        sub: `KLy/ry = ${columnRes.klrY.toFixed(1)}`,
                      },
                      {
                        mode: columnRes.FeFT_MPa !== null ? 'flexural_torsional' : 'torsional',
                        label:
                          columnRes.FeFT_MPa !== null
                            ? isFa ? 'خمشی–پیچشی Fe,FT' : 'Flexural-Torsional Fe,FT'
                            : isFa ? 'پیچشی خالص Fez' : 'Pure Torsional Fez',
                        val: columnRes.FeFT_MPa ?? columnRes.Fez_MPa,
                        sub: `Fez = ${columnRes.Fez_MPa > 5000 ? '>5000' : columnRes.Fez_MPa.toFixed(0)} MPa`,
                      },
                    ].map((m) => {
                      const gov = columnRes.governingMode === m.mode;
                      return (
                        <div
                          key={m.mode}
                          className={`p-3 rounded-xl border ${
                            gov
                              ? 'border-[#007AFF] bg-[#007AFF]/10 dark:bg-[#3291FF]/15'
                              : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722]'
                          }`}
                        >
                          <div className="text-[11px] font-semibold text-[#647783] dark:text-[#94A8B6]">{m.label}</div>
                          <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-slate-100 mt-0.5">
                            {m.val > 5000 ? '>5000' : m.val.toFixed(1)} MPa
                          </div>
                          <div className="text-[11px] font-mono text-[#647783] dark:text-[#94A8B6] mt-0.5">
                            {m.sub} {gov ? (isFa ? '· حاکم' : '· Governing') : ''}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Summary Metrics */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E]">
                      <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">{isFa ? 'مد حاکم و رژیم' : 'Governing Mode'}</div>
                      <div className="font-bold text-[#173B59] dark:text-slate-100 mt-0.5">{colModeLabel(columnRes.governingMode)}</div>
                      <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                        {columnRes.regime === 'inelastic' ? (isFa ? 'کمانش غیرالاستیک' : 'Inelastic') : (isFa ? 'کمانش الاستیک' : 'Elastic')}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E]">
                      <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">{isFa ? 'تنش بحرانی Fcr' : 'Critical Stress Fcr'}</div>
                      <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-slate-100 mt-0.5">{columnRes.Fcr_MPa.toFixed(1)} MPa</div>
                      <div className="text-[11px] font-mono text-[#647783] dark:text-[#94A8B6]">Pn = {columnRes.Pn_kN.toFixed(0)} kN</div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E]">
                      <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">{format === 'LRFD' ? 'φc·Pn (0.90)' : 'Pn/Ωc (1.67)'}</div>
                      <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-slate-100 mt-0.5">{columnRes.activeCapacity_kN.toFixed(0)} kN</div>
                      <div className="text-[11px] font-mono text-[#647783] dark:text-[#94A8B6]">
                        {format === 'LRFD' ? `ASD: ${columnRes.asdPn_kN.toFixed(0)} kN` : `LRFD: ${columnRes.lrfdPn_kN.toFixed(0)} kN`}
                      </div>
                    </div>
                    <div className={`p-3 rounded-xl border ${columnRes.isAdequate ? 'border-[#173B59]/30 bg-[#173B59]/5 dark:bg-[#173B59]/30' : 'border-rose-400 bg-rose-50 dark:bg-rose-950/30'}`}>
                      <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">{isFa ? 'نسبت تقاضا به ظرفیت' : 'Utilization DCR'}</div>
                      <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-slate-100 mt-0.5">{columnRes.dcr.toFixed(2)}</div>
                      <div className={`inline-flex items-center gap-1 text-[11px] font-bold ${columnRes.isAdequate ? 'text-[#173B59] dark:text-[#93C0E0]' : 'text-rose-700 dark:text-rose-300'}`}>
                        {columnRes.isAdequate ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                        <span>{columnRes.isAdequate ? (isFa ? 'ایمن' : 'OK') : (isFa ? 'ناکافی' : 'NG')}</span>
                      </div>
                    </div>
                  </div>

                  {columnRes.warningsFa.length > 0 && (
                    <div className="space-y-1.5 text-xs text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/30 border border-amber-300/70 dark:border-amber-800/60 rounded-xl p-3">
                      {(isFa ? columnRes.warningsFa : columnRes.warningsEn).map((w, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 3: BEAM FLEXURE, 3-ZONE LTB, Cb, WEB SHEAR & DEFLECTION      */}
        {/* ================================================================ */}
        {activeTab === 'beam_ltb_shear' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#173B59] dark:text-[#64B5FF] block">
                  {isFa ? 'پروفیل تیر فولادی' : 'Steel Beam Section'}
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {STEEL_BEAM_PRESETS.map((b) => (
                    <button
 key={b.id}
 type="button"
 onClick={() => setBeamPresetId(b.id)}
 className={`px-3 py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
 beamPresetId === b.id
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-200 border-[#647783]/20 dark:border-[#243B4E] hover:border-[#007AFF]/65'
 }`}
 >
                      {b.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#173B59] dark:text-[#64B5FF] block">
                  {isFa ? `الگوی لنگر و ضریب گرادیان (Cb = ${activeCb.toFixed(2)})` : `Moment Gradient Pattern (Cb = ${activeCb.toFixed(2)})`}
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'uniform', fa: 'لنگر یکنواخت (Cb=1.00)', en: 'Uniform (Cb=1.00)' },
                      { id: 'udl', fa: 'بار گسترده ساده (1.14)', en: 'Simple UDL (1.14)' },
                      { id: 'midpoint', fa: 'بار متمرکز وسط (1.32)', en: 'Midpoint Load (1.32)' },
                      { id: 'reverse', fa: 'انحنای معکوس (2.27)', en: 'Reverse Curv. (2.27)' },
                    ] as const
                  ).map((m) => (
                    <button
 key={m.id}
 type="button"
 onClick={() => setBeamCbMode(m.id)}
 className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
 beamCbMode === m.id
 ? 'bg-[#173B59] text-white border-[#64B5FF]'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-200 border-[#647783]/20 dark:border-[#243B4E]'
 }`}
 >
                      {isFa ? m.fa : m.en}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-[#647783]/20 dark:border-[#243B4E]">
                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'طول مهارنشده Lb' : 'Unbraced Lb'}</span>
                    <span className="font-mono tabular-nums">{beamLb.toFixed(1)} m</span>
                  </div>
                  <input type="range" min={0.5} max={10.0} step={0.25} value={beamLb} onChange={(e) => setBeamLb(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'تنش تسلیم Fy' : 'Yield Fy'}</span>
                    <span className="font-mono tabular-nums">{beamFy} MPa</span>
                  </div>
                  <input type="range" min={235} max={355} step={5} value={beamFy} onChange={(e) => setBeamFy(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? `لنگر تقاضا (${format === 'LRFD' ? 'Mu' : 'Ma'})` : `Moment (${format === 'LRFD' ? 'Mu' : 'Ma'})`}</span>
                    <span className="font-mono tabular-nums">{beamMu} kN·m</span>
                  </div>
                  <input type="range" min={30} max={550} step={5} value={beamMu} onChange={(e) => setBeamMu(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? `برش تقاضا (${format === 'LRFD' ? 'Vu' : 'Va'})` : `Shear (${format === 'LRFD' ? 'Vu' : 'Va'})`}</span>
                    <span className="font-mono tabular-nums">{beamVu} kN</span>
                  </div>
                  <input type="range" min={20} max={600} step={10} value={beamVu} onChange={(e) => setBeamVu(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'دهانه تیر L (خیز)' : 'Beam Span L'}</span>
                    <span className="font-mono tabular-nums">{beamSpan.toFixed(1)} m</span>
                  </div>
                  <input type="range" min={3.0} max={12.0} step={0.5} value={beamSpan} onChange={(e) => setBeamSpan(Number(e.target.value))} className="w-full accent-[#647783]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'بار زنده سرویس wL' : 'Service Live wL'}</span>
                    <span className="font-mono tabular-nums">{beamLiveUdl} kN/m</span>
                  </div>
                  <input type="range" min={2} max={35} step={1} value={beamLiveUdl} onChange={(e) => setBeamLiveUdl(Number(e.target.value))} className="w-full accent-[#647783]" />
                </label>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {beamRes.ok && (
                <>
                  {/* Computed Mn vs Lb 3-Zone LTB Curve */}
                  <svg viewBox={`0 0 ${beamSvgW} ${beamSvgH}`} className="w-full h-auto rounded-xl border border-[#647783]/20 dark:border-[#243B4E]" role="img" aria-label="Computed Steel Beam Mn vs Unbraced Length Lb LTB Curve">
                    <rect x="0" y="0" width={beamSvgW} height={beamSvgH} className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
                    <line x1="54" y1="198" x2="440" y2="198" stroke="#647783" strokeWidth="1.6" />
                    <line x1="54" y1="198" x2="54" y2="28" stroke="#647783" strokeWidth="1.6" />

                    {/* Lp & Lr vertical zone markers */}
                    <line x1={mapBeamX(beamRes.Lp_m)} y1="34" x2={mapBeamX(beamRes.Lp_m)} y2="198" stroke="#647783" strokeWidth="1.2" strokeDasharray="4 3" />
                    <line x1={mapBeamX(beamRes.Lr_m)} y1="34" x2={mapBeamX(beamRes.Lr_m)} y2="198" stroke="#647783" strokeWidth="1.2" strokeDasharray="4 3" />
                    <text x={mapBeamX(beamRes.Lp_m)} y="26" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[8.5px] font-mono font-bold">
                      Lp={beamRes.Lp_m.toFixed(2)}m
                    </text>
                    <text x={mapBeamX(beamRes.Lr_m)} y="26" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[8.5px] font-mono font-bold">
                      Lr={beamRes.Lr_m.toFixed(2)}m
                    </text>

                    {/* Baseline Cb=1.0 Curve */}
                    <path d={beamCb1Path} fill="none" stroke="#647783" strokeWidth="1.8" strokeDasharray="4 3" />
                    {/* Active Cb Curve */}
                    <path d={beamCbActPath} fill="none" stroke="#173B59" strokeWidth="3" />

                    {/* Active Lb Point */}
                    <circle cx={mapBeamX(beamLb)} cy={mapBeamY(beamRes.Mn_kNm)} r="5.5" fill="#007AFF" stroke="#173B59" strokeWidth="2" />
                    <text
                      x={Math.min(392, Math.max(96, mapBeamX(beamLb)))}
                      y={Math.max(46, mapBeamY(beamRes.Mn_kNm) - 11)}
                      textAnchor="middle"
                      className="fill-[#173B59] dark:fill-[#64B5FF] text-[9px] font-mono font-bold"
                    >
                      Lb={beamLb.toFixed(1)}m · Mn={beamRes.Mn_kNm.toFixed(0)} kN·m
                    </text>

                    <text x="48" y={mapBeamY(beamRes.Mp_kNm) + 3} textAnchor="end" className="fill-[#173B59] dark:fill-slate-200 text-[8.5px] font-mono font-bold">
                      Mp
                    </text>
                    <text x="48" y={mapBeamY(beamRes.Mr_kNm) + 3} textAnchor="end" className="fill-[#647783] dark:fill-[#94A8B6] text-[8.5px] font-mono">
                      Mr
                    </text>
                    <text x="247" y="226" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9.5px] font-semibold">
                      {isFa
                        ? 'طول مهارنشده Lb (متر) — خط پر: ظرفیت با Cb فعال · خط‌چین: پایه Cb = 1.0'
                        : 'Unbraced Length Lb (m) — Solid: Active Cb Curve · Dashed: Cb = 1.0 Baseline'}
                    </text>
                  </svg>

                  {/* 3 Independent Checks: Flexure/LTB, Web Shear, Live Deflection */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className={`p-3 rounded-xl border ${beamRes.momentDcr <= 1.0 ? 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722]' : 'border-rose-400 bg-rose-50 dark:bg-rose-950/30'}`}>
                      <div className="text-[11px] font-semibold text-[#647783] dark:text-[#94A8B6]">
                        {isFa ? `خمش / LTB (${format})` : `Flexure / LTB (${format})`}
                      </div>
                      <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-slate-100 mt-0.5">
                        {beamRes.activeMomentCap_kNm.toFixed(1)} kN·m
                      </div>
                      <div className="text-[11px] font-mono text-[#647783] dark:text-[#94A8B6] mt-0.5">
                        DCR = {beamRes.momentDcr.toFixed(2)} ·{' '}
                        {beamRes.ltbZone === 'plastic'
                          ? isFa ? 'ناحیه ۱ (پلاستیک)' : 'Zone 1 (Plastic)'
                          : beamRes.ltbZone === 'inelastic_ltb'
                          ? isFa ? 'ناحیه ۲ (غیرالاستیک)' : 'Zone 2 (Inelastic)'
                          : isFa ? 'ناحیه ۳ (الاستیک)' : 'Zone 3 (Elastic)'}
                      </div>
                    </div>

                    <div className={`p-3 rounded-xl border ${beamRes.shearDcr <= 1.0 ? 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722]' : 'border-rose-400 bg-rose-50 dark:bg-rose-950/30'}`}>
                      <div className="text-[11px] font-semibold text-[#647783] dark:text-[#94A8B6]">
                        {isFa ? `برش جان (h/tw = ${beamRes.hOverTw.toFixed(1)})` : `Web Shear (h/tw = ${beamRes.hOverTw.toFixed(1)})`}
                      </div>
                      <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-slate-100 mt-0.5">
                        {beamRes.activeShearCap_kN.toFixed(0)} kN
                      </div>
                      <div className="text-[11px] font-mono text-[#647783] dark:text-[#94A8B6] mt-0.5">
                        DCR = {beamRes.shearDcr.toFixed(2)} · Cv1 = {beamRes.Cv1.toFixed(2)}
                      </div>
                    </div>

                    <div className={`p-3 rounded-xl border ${beamRes.deflectionOk ? 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722]' : 'border-rose-400 bg-rose-50 dark:bg-rose-950/30'}`}>
                      <div className="text-[11px] font-semibold text-[#647783] dark:text-[#94A8B6]">
                        {isFa ? 'خیز بار زنده (L/360)' : 'Live Deflection (L/360)'}
                      </div>
                      <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-slate-100 mt-0.5">
                        {beamRes.deflectionLive_mm.toFixed(1)} mm
                      </div>
                      <div className={`inline-flex items-center gap-1 text-[11px] font-bold mt-0.5 ${beamRes.deflectionOk ? 'text-[#173B59] dark:text-[#93C0E0]' : 'text-rose-700 dark:text-rose-300'}`}>
                        {beamRes.deflectionOk ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                        <span className="font-mono">≤ {beamRes.deflectionLimit_mm.toFixed(1)} mm</span>
                      </div>
                    </div>
                  </div>

                  {beamRes.warningsFa.length > 0 && (
                    <div className="space-y-1.5 text-xs text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/30 border border-amber-300/70 dark:border-amber-800/60 rounded-xl p-3">
                      {(isFa ? beamRes.warningsFa : beamRes.warningsEn).map((w, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 4: BEAM-COLUMN P-Mx-My INTERACTION & SECOND-ORDER B1 / B2    */}
        {/* ================================================================ */}
        {activeTab === 'beam_column_pm' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#647783]/20 dark:border-[#243B4E]">
                <span className="text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
                  {isFa ? 'نوع نیروی محوری و تقاضاها' : 'Axial Regime & Member Demands'}
                </span>
                <div className="flex items-center gap-1 p-0.5 bg-[#F4F6F8] dark:bg-[#0B1722] rounded-lg border border-[#647783]/20 dark:border-[#243B4E]">
                  <button
 type="button"
 onClick={() => setBcAxialMode('compression')}
 className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${bcAxialMode === 'compression' ? 'bg-[#173B59] text-white' : 'text-[#647783] dark:text-slate-300'}`}
 >
                    {isFa ? 'فشار + خمش' : 'Comp + Bend'}
                  </button>
                  <button
 type="button"
 onClick={() => setBcAxialMode('tension')}
 className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${bcAxialMode === 'tension' ? 'bg-[#173B59] text-white' : 'text-[#647783] dark:text-slate-300'}`}
 >
                    {isFa ? 'کشش + خمش' : 'Tens + Bend'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'نیروی محوری Pr' : 'Axial Pr'}</span>
                    <span className="font-mono tabular-nums">{bcPr} kN</span>
                  </div>
                  <input type="range" min={0} max={2000} step={20} value={bcPr} onChange={(e) => setBcPr(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'ظرفیت محوری Pc' : 'Capacity Pc'}</span>
                    <span className="font-mono tabular-nums">{bcPc} kN</span>
                  </div>
                  <input type="range" min={600} max={3200} step={50} value={bcPc} onChange={(e) => setBcPc(Number(e.target.value))} className="w-full accent-[#647783]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'لنگر مهارشده Mnt,x' : 'No-Sway Mnt,x'}</span>
                    <span className="font-mono tabular-nums">{bcMnt} kN·m</span>
                  </div>
                  <input type="range" min={0} max={260} step={5} value={bcMnt} onChange={(e) => setBcMnt(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'لنگر جانبی Mlt,x' : 'Sway Mlt,x'}</span>
                    <span className="font-mono tabular-nums">{bcMlt} kN·m</span>
                  </div>
                  <input type="range" min={0} max={260} step={5} value={bcMlt} onChange={(e) => setBcMlt(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'لنگر محور ضعیف Mry' : 'Weak-Axis Mry'}</span>
                    <span className="font-mono tabular-nums">{bcMry} kN·m</span>
                  </div>
                  <input type="range" min={0} max={140} step={2} value={bcMry} onChange={(e) => setBcMry(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                    <span>{isFa ? 'ضریب گرادیان Cm' : 'Factor Cm'}</span>
                    <span className="font-mono tabular-nums">{bcCm.toFixed(2)}</span>
                  </div>
                  <input type="range" min={0.4} max={1.0} step={0.05} value={bcCm} onChange={(e) => setBcCm(Number(e.target.value))} className="w-full accent-[#647783]" />
                </label>
              </div>

              {bcAxialMode === 'compression' && (
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#647783]/20 dark:border-[#243B4E] text-xs">
                  <label className="space-y-1">
                    <span className="text-[#647783] dark:text-[#94A8B6] block">Pe1 (kN)</span>
                    <input type="number" value={bcPe1} min={1200} max={25000} step={250} onChange={(e) => setBcPe1(Number(e.target.value))} className="w-full px-2 py-1.5 rounded-md border border-[#647783]/30 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-100 font-mono tabular-nums" />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#647783] dark:text-[#94A8B6] block">Pstory (kN)</span>
                    <input type="number" value={bcPstory} min={0} max={30000} step={250} onChange={(e) => setBcPstory(Number(e.target.value))} className="w-full px-2 py-1.5 rounded-md border border-[#647783]/30 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-100 font-mono tabular-nums" />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#647783] dark:text-[#94A8B6] block">Pe,story (kN)</span>
                    <input type="number" value={bcPeStory} min={5000} max={120000} step={1000} onChange={(e) => setBcPeStory(Number(e.target.value))} className="w-full px-2 py-1.5 rounded-md border border-[#647783]/30 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-100 font-mono tabular-nums" />
                  </label>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 space-y-4">
              {!bcRes.ok ? (
                <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{isFa ? bcRes.errorFa : bcRes.errorEn}</span>
                </div>
              ) : (
                <>
                  {/* Live Bilinear AISC H1-1a/b Interaction SVG */}
                  <svg viewBox={`0 0 ${pmSvgW} ${pmSvgH}`} className="w-full h-auto rounded-xl border border-[#647783]/20 dark:border-[#243B4E]" role="img" aria-label="Live AISC H1-1a/b Bilinear Interaction Envelope">
                    <rect x="0" y="0" width={pmSvgW} height={pmSvgH} className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
                    <line x1="58" y1="206" x2="412" y2="206" stroke="#647783" strokeWidth="1.6" />
                    <line x1="58" y1="206" x2="58" y2="26" stroke="#647783" strokeWidth="1.6" />

                    {/* Safe Polygon: (0,0) -> (0,1) -> (0.9,0.2) -> (1.0,0) */}
                    <polygon
                      points={`${mapPmX(0)},${mapPmY(0)} ${mapPmX(0)},${mapPmY(1)} ${mapPmX(0.9)},${mapPmY(0.2)} ${mapPmX(1)},${mapPmY(0)}`}
                      fill="#173B59"
                      fillOpacity="0.14"
                      stroke="#173B59"
                      strokeWidth="2.6"
                    />
                    {/* Threshold Pr/Pc = 0.20 */}
                    <line x1={mapPmX(0)} y1={mapPmY(0.2)} x2={mapPmX(0.9)} y2={mapPmY(0.2)} stroke="#007AFF" strokeWidth="1.4" strokeDasharray="4 3" />

                    {/* Operating Point */}
                    <circle
                      cx={mapPmX(bcRes.totalMomentRatio)}
                      cy={mapPmY(bcRes.axialRatio)}
                      r="6"
                      fill={bcRes.isAdequate ? '#007AFF' : '#DC2626'}
                      stroke="#173B59"
                      strokeWidth="2"
                    />
                    <text
                      x={Math.min(365, Math.max(108, mapPmX(bcRes.totalMomentRatio)))}
                      y={Math.max(42, mapPmY(bcRes.axialRatio) - 11)}
                      textAnchor="middle"
                      className="fill-[#173B59] dark:fill-[#64B5FF] text-[9px] font-mono font-bold"
                    >
                      ({bcRes.totalMomentRatio.toFixed(2)}, {bcRes.axialRatio.toFixed(2)}) · {bcRes.governingEquation}
                    </text>

                    {/* Axis labels */}
                    <text x="50" y={mapPmY(1.0) + 3} textAnchor="end" className="fill-[#173B59] dark:fill-slate-200 text-[8.5px] font-mono font-bold">1.0</text>
                    <text x="50" y={mapPmY(0.2) + 3} textAnchor="end" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8.5px] font-mono font-bold">0.2</text>
                    <text x={mapPmX(1.0)} y="220" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[8.5px] font-mono font-bold">1.0</text>
                    <text x="235" y="238" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9.5px] font-semibold">
                      Mrx / Mcx + Mry / Mcy
                    </text>
                    <text x="18" y="118" textAnchor="middle" transform="rotate(-90 18 118)" className="fill-[#647783] dark:fill-[#94A8B6] text-[9.5px] font-semibold">
                      Pr / Pc
                    </text>
                  </svg>

                  {/* B1 / B2 & Interaction Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E]">
                      <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">{isFa ? 'بزرگ‌نمایی B1 / B2' : 'Multipliers B1 / B2'}</div>
                      <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-slate-100 mt-0.5">
                        {bcRes.B1.toFixed(2)} / {bcRes.B2.toFixed(2)}
                      </div>
                      <div className="text-[11px] font-mono text-[#647783] dark:text-[#94A8B6]">α = {bcRes.alpha.toFixed(1)} ({format})</div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E]">
                      <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">{isFa ? 'لنگر مرتبه دوم Mrx' : '2nd-Order Mrx'}</div>
                      <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-slate-100 mt-0.5">
                        {bcRes.Mrx_kNm.toFixed(1)} kN·m
                      </div>
                      <div className="text-[11px] font-mono text-[#647783] dark:text-[#94A8B6]">Mx/Mcx = {bcRes.mxRatio.toFixed(2)}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E]">
                      <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">{isFa ? 'شاخه حاکم AISC' : 'Governing AISC Eq.'}</div>
                      <div className="text-base font-extrabold font-mono text-[#173B59] dark:text-[#64B5FF] mt-0.5">{bcRes.governingEquation}</div>
                      <div className="text-[11px] font-mono text-[#647783] dark:text-[#94A8B6]">Pr/Pc = {bcRes.axialRatio.toFixed(2)}</div>
                    </div>
                    <div className={`p-3 rounded-xl border ${bcRes.isAdequate ? 'border-[#173B59]/30 bg-[#173B59]/5 dark:bg-[#173B59]/30' : 'border-rose-400 bg-rose-50 dark:bg-rose-950/30'}`}>
                      <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">{isFa ? 'شاخص اندرکنش کل' : 'Interaction Index'}</div>
                      <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-slate-100 mt-0.5">
                        {bcRes.interactionIndex.toFixed(3)}
                      </div>
                      <div className={`inline-flex items-center gap-1 text-[11px] font-bold ${bcRes.isAdequate ? 'text-[#173B59] dark:text-[#93C0E0]' : 'text-rose-700 dark:text-rose-300'}`}>
                        {bcRes.isAdequate ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                        <span>{bcRes.isAdequate ? (isFa ? 'ایمن (≤ 1.00)' : 'Adequate') : (isFa ? 'نامناسب' : 'Overstressed')}</span>
                      </div>
                    </div>
                  </div>

                  {bcRes.warningsFa.length > 0 && (
                    <div className="space-y-1.5 text-xs text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/30 border border-amber-300/70 dark:border-amber-800/60 rounded-xl p-3">
                      {(isFa ? bcRes.warningsFa : bcRes.warningsEn).map((w, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* Honest Educational Scope Footnote */}
        <div className="pt-3 border-t border-[#647783]/20 dark:border-[#243B4E] text-[11px] text-[#647783] dark:text-[#94A8B6] leading-relaxed">
          {isFa
            ? 'مبنای محاسباتی آموزشی: تمام کنترل‌های فوق به‌صورت یکپارچه بر اساس ANSI/AISC 360-22 (فصول D، E، F، G، H، J4 و پیوست ۸) در دستگاه SI انجام می‌شوند و بدون اختلاط ضرایب LRFD و ASD تفکیک شده‌اند. این شبیه‌ساز جایگزین طراحی و بازبینی مهندس دارای صلاحیت در پروژه‌های واقعی نیست.'
            : 'Educational Computational Basis: All checks follow ANSI/AISC 360-22 (Chapters D, E, F, G, H, J4 & Appendix 8) in consistent SI units without mixing LRFD and ASD factors. Not a substitute for licensed structural engineering verification.'}
        </div>
      </div>
    </section>
  );
};
