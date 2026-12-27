import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Factory,
  Layers,
  RotateCcw,
  Truck,
  Wind,
  XCircle,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  computeCfsWinterEffectiveWidth,
  computeIndustrialShedPurlin,
  computeOverheadCraneGirder,
  computePlateGirderDesign,
  SPECIAL_STEEL_TYPOLOGIES,
  type CraneServiceClass,
  type IndustrialDesignMethod,
  type SpecialSteelTypologyId,
} from '../../lib/steel/steel_industrial_structures_engine';

export type SteelIndustrialTabId =
  | 'plate_girder_tfa'
  | 'shed_snow_wind_purlin'
  | 'crane_runway_girder'
  | 'special_cfs_bridge';

interface SteelIndustrialStructuresLabProps {
  langMode: LangMode;
  defaultTab?: SteelIndustrialTabId;
}

const fmt = (v: number, digits = 2): string =>
  Number.isFinite(v) ? v.toFixed(digits) : '—';

export const SteelIndustrialStructuresLab: React.FC<SteelIndustrialStructuresLabProps> = ({
  langMode,
  defaultTab = 'plate_girder_tfa',
}) => {
  const isFa = langMode !== 'en';
  const t = (fa: string, en: string) => (isFa ? fa : en);

  const [activeTab, setActiveTab] = useState<SteelIndustrialTabId>(defaultTab);

  /* ── Tab 1: Plate Girder Shear (G2/G3 + TFA) & Slender-Web Flexure (F5) ── */
  const [pgMethod, setPgMethod] = useState<IndustrialDesignMethod>('LRFD');
  const [pgHwMm, setPgHwMm] = useState<number>(1400);
  const [pgTwMm, setPgTwMm] = useState<number>(10);
  const [pgBfMm, setPgBfMm] = useState<number>(400);
  const [pgTfMm, setPgTfMm] = useState<number>(25);
  const [pgSpacingAMm, setPgSpacingAMm] = useState<number>(1680); // a/hw = 1.2
  const [pgFyMpa, setPgFyMpa] = useState<number>(345);
  const [pgUseTfa, setPgUseTfa] = useState<boolean>(true);
  const [pgIsEndPanel, setPgIsEndPanel] = useState<boolean>(false);
  const [pgShearKn, setPgShearKn] = useState<number>(1650);
  const [pgMomentKnm, setPgMomentKnm] = useState<number>(3800);

  const pgRes = useMemo(
    () =>
      computePlateGirderDesign({
        designMethod: pgMethod,
        hwMm: pgHwMm,
        twMm: pgTwMm,
        bfMm: pgBfMm,
        tfMm: pgTfMm,
        stiffenerSpacingAMm: pgSpacingAMm,
        FyMpa: pgFyMpa,
        useTensionFieldAction: pgUseTfa,
        isEndPanel: pgIsEndPanel,
        appliedShearKn: pgShearKn,
        appliedMomentKnm: pgMomentKnm,
      }),
    [pgMethod, pgHwMm, pgTwMm, pgBfMm, pgTfMm, pgSpacingAMm, pgFyMpa, pgUseTfa, pgIsEndPanel, pgShearKn, pgMomentKnm]
  );

  /* ── Tab 2: Industrial Shed Snow/Wind Uplift & Biaxial Purlin with Sag Rods ── */
  const [shedMethod, setShedMethod] = useState<IndustrialDesignMethod>('LRFD');
  const [baySpacingM, setBaySpacingM] = useState<number>(6.0);
  const [purlinSpacingM, setPurlinSpacingM] = useState<number>(1.5);
  const [roofSlopeDeg, setRoofSlopeDeg] = useState<number>(14);
  const [groundSnowPg, setGroundSnowPg] = useState<number>(1.5);
  const [windSpeedMs, setWindSpeedMs] = useState<number>(38);
  const [numSagRods, setNumSagRods] = useState<0 | 1 | 2>(1);

  const purlinRes = useMemo(
    () =>
      computeIndustrialShedPurlin({
        designMethod: shedMethod,
        frameBaySpacingM: baySpacingM,
        purlinSpacingM,
        roofSlopeDeg,
        deadLoadKnM2: 0.25,
        groundSnowPgKnM2: groundSnowPg,
        windSpeedMs,
        windSuctionCp: 0.90,
        numSagRods,
        purlinSxCm3: 109, // IPE 160 / heavy Z200
        purlinSyCm3: 16.7,
        purlinFyMpa: 240,
      }),
    [shedMethod, baySpacingM, purlinSpacingM, roofSlopeDeg, groundSnowPg, windSpeedMs, numSagRods]
  );

  /* ── Tab 3: Overhead Bridge Crane Runway Girder (AISC DG7 / ASCE 7) ── */
  const [craneMethod, setCraneMethod] = useState<IndustrialDesignMethod>('LRFD');
  const [craneCapTon, setCraneCapTon] = useState<number>(20);
  const [trolleyTon, setTrolleyTon] = useState<number>(3.5);
  const [bridgeTon, setBridgeTon] = useState<number>(9.0);
  const [wheelBaseM, setWheelBaseM] = useState<number>(3.0);
  const [runwaySpanM, setRunwaySpanM] = useState<number>(6.0);
  const [craneClass, setCraneClass] = useState<CraneServiceClass>('MODERATE_C');
  const [girderIxCm4, setGirderIxCm4] = useState<number>(62000);
  const [girderSxCm3, setGirderSxCm3] = useState<number>(2400);

  const craneRes = useMemo(
    () =>
      computeOverheadCraneGirder({
        designMethod: craneMethod,
        craneCapacityTon: craneCapTon,
        trolleyHoistTon: trolleyTon,
        bridgeSelfWeightTon: bridgeTon,
        wheelBaseM,
        runwaySpanM,
        girderIxCm4,
        girderSxCm3,
        girderFyMpa: 345,
        serviceClass: craneClass,
      }),
    [craneMethod, craneCapTon, trolleyTon, bridgeTon, wheelBaseM, runwaySpanM, girderIxCm4, girderSxCm3, craneClass]
  );

  /* ── Tab 4: Cold-Formed Steel (AISI S100 Winter Effective Width) & Special Typologies ── */
  const [cfsWidthMm, setCfsWidthMm] = useState<number>(160);
  const [cfsThickMm, setCfsThickMm] = useState<number>(1.5);
  const [cfsFyMpa, setCfsFyMpa] = useState<number>(345);
  const [cfsKPlate, setCfsKPlate] = useState<number>(4.0);
  const [selectedTypology, setSelectedTypology] = useState<SpecialSteelTypologyId>('INDUSTRIAL_SHED');

  const cfsRes = useMemo(
    () =>
      computeCfsWinterEffectiveWidth({
        flatWidthBMm: cfsWidthMm,
        thicknessTMm: cfsThickMm,
        FyMpa: cfsFyMpa,
        plateBucklingCoeffK: cfsKPlate,
      }),
    [cfsWidthMm, cfsThickMm, cfsFyMpa, cfsKPlate]
  );

  const activeTypologyMeta =
    SPECIAL_STEEL_TYPOLOGIES.find((item) => item.id === selectedTypology) ?? SPECIAL_STEEL_TYPOLOGIES[0];

  const resetActiveTab = () => {
    if (activeTab === 'plate_girder_tfa') {
      setPgMethod('LRFD');
      setPgHwMm(1400);
      setPgTwMm(10);
      setPgBfMm(400);
      setPgTfMm(25);
      setPgSpacingAMm(1680);
      setPgFyMpa(345);
      setPgUseTfa(true);
      setPgIsEndPanel(false);
      setPgShearKn(1650);
      setPgMomentKnm(3800);
    } else if (activeTab === 'shed_snow_wind_purlin') {
      setShedMethod('LRFD');
      setBaySpacingM(6.0);
      setPurlinSpacingM(1.5);
      setRoofSlopeDeg(14);
      setGroundSnowPg(1.5);
      setWindSpeedMs(38);
      setNumSagRods(1);
    } else if (activeTab === 'crane_runway_girder') {
      setCraneMethod('LRFD');
      setCraneCapTon(20);
      setTrolleyTon(3.5);
      setBridgeTon(9.0);
      setWheelBaseM(3.0);
      setRunwaySpanM(6.0);
      setCraneClass('MODERATE_C');
      setGirderIxCm4(62000);
      setGirderSxCm3(2400);
    } else {
      setCfsWidthMm(160);
      setCfsThickMm(1.5);
      setCfsFyMpa(345);
      setCfsKPlate(4.0);
      setSelectedTypology('INDUSTRIAL_SHED');
    }
  };

  const tabs: { id: SteelIndustrialTabId; icon: React.ReactNode; fa: string; en: string }[] = [
    {
      id: 'plate_girder_tfa',
      icon: <Layers className="w-4 h-4 shrink-0" />,
      fa: 'تیرورق و میدان کششی (TFA)',
      en: 'Plate Girder & TFA',
    },
    {
      id: 'shed_snow_wind_purlin',
      icon: <Wind className="w-4 h-4 shrink-0" />,
      fa: 'سوله، باد/برف و لاپه با میل‌مهار',
      en: 'Shed Loads & Purlin',
    },
    {
      id: 'crane_runway_girder',
      icon: <Truck className="w-4 h-4 shrink-0" />,
      fa: 'تیر حمال جرثقیل سقفی',
      en: 'Overhead Crane Girder',
    },
    {
      id: 'special_cfs_bridge',
      icon: <Compass className="w-4 h-4 shrink-0" />,
      fa: 'سردنوردشده (CFS) و سازه‌های خاص',
      en: 'CFS & Special Structures',
    },
  ];

  // Visual stiffener count for Tab 1 SVG (1..5 interior panels)
  const panelCount = pgRes.isStiffened && pgRes.panelAspectRatioAHw
    ? Math.max(1, Math.min(5, Math.round(3.6 / Math.max(0.5, pgRes.panelAspectRatioAHw))))
    : 1;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] overflow-hidden shadow-xs">
      {/* Header Chrome — Navy #173B59 + Gold #007AFF */}
      <div className="bg-[#173B59] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-xs text-[#64B5FF] font-semibold">
            <Factory className="w-4 h-4 shrink-0" />
            <span>
              {t(
                'آزمایشگاه مجازی تیرورق، سوله صنعتی، جرثقیل سقفی و سازه‌های خاص فولادی',
                'Interactive Plate Girder, Industrial Shed, Crane & Special Steel Lab'
              )}
            </span>
          </div>
          <p className="text-xs text-slate-200/90">
            {t(
              'فصل ST-14 · مبنای محاسبات: AISC 360-22 (فصول F5 و G2/G3)، AISC Design Guide 7، ASCE 7 و AISI S100',
              'Module ST-14 · AISC 360-22 (Ch. F5 & G2/G3), AISC Design Guide 7, ASCE 7 & AISI S100'
            )}
          </p>
        </div>
        <button
 type="button"
 onClick={resetActiveTab}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
 >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t('بازنشانی', 'Reset')}</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 px-4 py-3 bg-[#F4F6F8] dark:bg-[#0B1722] border-b border-slate-200 dark:border-slate-800">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
 active
 ? 'bg-[#173B59] text-white shadow-xs'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-[#007AFF]/65'
 }`}
 >
              <span className={active ? 'text-[#007AFF]' : 'text-[#647783]'}>{tab.icon}</span>
              <span>{t(tab.fa, tab.en)}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="p-5 sm:p-6">
        {/* ======================== TAB 1: PLATE GIRDER & TENSION FIELD ACTION ======================== */}
        {activeTab === 'plate_girder_tfa' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: t('تیرورق پل (1400×10)', 'Bridge Girder (1400×10)'), hw: 1400, tw: 10, bf: 400, tf: 25, a: 1680, v: 1650, m: 3800 },
                  { label: t('تیرورق سوله (1100×8)', 'Shed Girder (1100×8)'), hw: 1100, tw: 8, bf: 300, tf: 18, a: 1350, v: 920, m: 1850 },
                  { label: t('جان بدون سخت‌کننده', 'Unstiffened Web'), hw: 1100, tw: 10, bf: 360, tf: 22, a: 0, v: 950, m: 2100 },
                ].map((pr) => (
                  <button
 key={pr.label}
 type="button"
 onClick={() => {
 setPgHwMm(pr.hw);
 setPgTwMm(pr.tw);
 setPgBfMm(pr.bf);
 setPgTfMm(pr.tf);
 setPgSpacingAMm(pr.a);
 setPgShearKn(pr.v);
 setPgMomentKnm(pr.m);
 }}
 className="px-3 py-1.5 rounded-lg bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200 dark:border-slate-700 hover:border-[#007AFF]/65 text-xs font-bold text-[#173B59] dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
 >
                    {pr.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5 text-xs">
                <button
 type="button"
 onClick={() => setPgMethod(pgMethod === 'LRFD' ? 'ASD' : 'LRFD')}
 className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1722] font-bold text-[#173B59] dark:text-[#64B5FF] whitespace-nowrap shrink-0 cursor-pointer"
 >
                  {pgMethod}
                </button>
                <button
 type="button"
 onClick={() => setPgUseTfa((p) => !p)}
 className={`px-3 py-1.5 rounded-lg border font-bold whitespace-nowrap shrink-0 cursor-pointer ${
 pgUseTfa ? 'bg-[#173B59] border-[#64B5FF] text-white' : 'bg-white dark:bg-[#0B1722] border-slate-300 dark:border-slate-700 text-slate-600'
 }`}
 >
                  {pgUseTfa ? t('میدان کششی TFA فعال', 'TFA Enabled') : t('بدون TFA (فقط G2.1)', 'No TFA (G2.1 Only)')}
                </button>
                <button
 type="button"
 onClick={() => setPgIsEndPanel((p) => !p)}
 className={`px-3 py-1.5 rounded-lg border font-bold whitespace-nowrap shrink-0 cursor-pointer ${
 pgIsEndPanel ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-400 text-rose-800 dark:text-rose-200' : 'bg-white dark:bg-[#0B1722] border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
 }`}
 >
                  {pgIsEndPanel ? t('پانل انتهایی (بدون TFA)', 'End Panel (No TFA)') : t('پانل میانی', 'Interior Panel')}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Sliders */}
              <div className="lg:col-span-5 space-y-3 bg-[#F4F6F8] dark:bg-[#0B1722] p-4 rounded-xl border border-slate-200/80 dark:border-slate-800">
                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{t('ارتفاع آزاد جان hw (mm)', 'Clear Web Depth hw (mm)')}</span>
                    <span className="font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">{pgHwMm} mm</span>
                  </div>
                  <input type="range" min={700} max={2400} step={50} value={pgHwMm} onChange={(e) => setPgHwMm(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{t('ضخامت ورق جان tw (mm)', 'Web Thickness tw (mm)')}</span>
                    <span className="font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">{pgTwMm} mm (hw/tw={fmt(pgRes.webSlendernessHwTw, 0)})</span>
                  </div>
                  <input type="range" min={6} max={20} step={1} value={pgTwMm} onChange={(e) => setPgTwMm(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{t('فاصله سخت‌کننده عرضی a (mm)', 'Stiffener Spacing a (mm)')}</span>
                    <span className="font-bold text-[#007AFF] tabular-nums">
                      {pgSpacingAMm === 0 ? t('بدون سخت‌کننده', 'Unstiffened') : `${pgSpacingAMm} mm (a/hw=${fmt(pgRes.panelAspectRatioAHw ?? 0, 2)})`}
                    </span>
                  </div>
                  <input type="range" min={0} max={4200} step={120} value={pgSpacingAMm} onChange={(e) => setPgSpacingAMm(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span>bf (mm)</span>
                      <span className="font-bold tabular-nums">{pgBfMm}</span>
                    </div>
                    <input type="range" min={220} max={600} step={20} value={pgBfMm} onChange={(e) => setPgBfMm(Number(e.target.value))} className="w-full accent-[#173B59]" />
                  </label>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span>tf (mm)</span>
                      <span className="font-bold tabular-nums">{pgTfMm}</span>
                    </div>
                    <input type="range" min={14} max={45} step={1} value={pgTfMm} onChange={(e) => setPgTfMm(Number(e.target.value))} className="w-full accent-[#173B59]" />
                  </label>
                </div>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{t('برش تقاضا Vr (kN)', 'Shear Demand Vr (kN)')}</span>
                    <span className="font-bold tabular-nums">{pgShearKn} kN</span>
                  </div>
                  <input type="range" min={300} max={3600} step={50} value={pgShearKn} onChange={(e) => setPgShearKn(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{t('لنگر خمشی تقاضا Mr (kN·m)', 'Moment Demand Mr (kN·m)')}</span>
                    <span className="font-bold tabular-nums">{pgMomentKnm} kN·m</span>
                  </div>
                  <input type="range" min={600} max={9000} step={100} value={pgMomentKnm} onChange={(e) => setPgMomentKnm(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>
              </div>

              {/* Live SVG Plate Girder Elevation & Output Cards */}
              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-3">
                  <svg viewBox="0 0 440 170" className="w-full h-auto" role="img" aria-label="Interactive Stiffened Plate Girder Elevation">
                    <text x="220" y="16" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9.5px] font-bold">
                      kv = {fmt(pgRes.kv, 2)} · Cv1 = {fmt(pgRes.Cv1, 3)} · Rpg = {fmt(pgRes.Rpg, 3)} {pgRes.tfaActive ? `· TFA +${fmt(pgRes.tfaBonusPct, 1)}%` : ''}
                    </text>

                    {/* Web rectangle */}
                    <rect x="30" y="40" width="380" height="92" fill="#647783" fillOpacity="0.16" stroke="#173B59" strokeWidth="1.2" />
                    {/* Top and bottom flanges */}
                    <rect x="24" y="30" width="392" height="10" fill="#173B59" />
                    <rect x="24" y="132" width="392" height="10" fill="#173B59" />
                    {/* End bearing stiffeners */}
                    <rect x="32" y="40" width="6" height="92" fill="#173B59" />
                    <rect x="402" y="40" width="6" height="92" fill="#173B59" />

                    {/* Dynamic intermediate stiffeners & TFA diagonal strips */}
                    {Array.from({ length: panelCount }).map((_, idx) => {
                      const panelW = 364 / panelCount;
                      const xStart = 38 + idx * panelW;
                      const xEnd = xStart + panelW;
                      const showTfaHere = pgRes.tfaActive && (!pgIsEndPanel || (idx > 0 && idx < panelCount - 1));
                      return (
                        <g key={`p-${idx}`}>
                          {showTfaHere && (
                            <>
                              <polygon
                                points={`${xStart + 4},44 ${xStart + 22},44 ${xEnd - 4},114 ${xEnd - 4},128 ${xEnd - 22},128 ${xStart + 4},58`}
                                fill="#007AFF"
                                fillOpacity="0.30"
                              />
                              <line x1={xStart + 8} y1="46" x2={xEnd - 8} y2="126" stroke="#007AFF" strokeWidth="2" strokeDasharray="4 2" />
                            </>
                          )}
                          {idx > 0 && <rect x={xStart - 2.5} y="40" width="5" height="92" fill="#173B59" />}
                        </g>
                      );
                    })}

                    <text x="220" y="159" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-semibold">
                      {pgRes.tfaEligibilityNoteFa}
                    </text>
                  </svg>
                </div>

                {/* Status Banner */}
                <div
                  className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-xs ${
                    pgRes.overallPass
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                      : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                  }`}
                >
                  {pgRes.overallPass ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                  ) : (
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  )}
                  <div>
                    <div className="font-bold">
                      {pgRes.overallPass
                        ? t(`طراحی تیرورق تأیید شد (${pgMethod}) · DCR برش = ${fmt(pgRes.shearDcr, 2)} · DCR خمش = ${fmt(pgRes.momentDcr, 2)}`, `Plate Girder PASS (${pgMethod}) · Shear DCR = ${fmt(pgRes.shearDcr, 2)} · Moment DCR = ${fmt(pgRes.momentDcr, 2)}`)
                        : t(`طراحی تیرورق مردود است! DCR برش = ${fmt(pgRes.shearDcr, 2)} · DCR خمش = ${fmt(pgRes.momentDcr, 2)}`, `Plate Girder FAIL · Shear DCR = ${fmt(pgRes.shearDcr, 2)} · Moment DCR = ${fmt(pgRes.momentDcr, 2)}`)}
                    </div>
                    <p className="text-[11px] opacity-90 mt-0.5">
                      {t('برش اسمی بدون میدان کششی:', 'Nominal Shear w/o TFA:')} {fmt(pgRes.VnNoTfaKn, 0)} kN ·{' '}
                      {t('با میدان کششی (TFA):', 'With TFA:')} {fmt(pgRes.VnTfaKn, 0)} kN ·{' '}
                      {t('تقریب زوج بال‌ها:', 'Flange Couple Est.:')} {fmt(pgRes.flangeCoupleMomentEstKnm, 0)} kN·m
                    </p>
                  </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('ظرفیت برش طراحی', 'Design Shear Cap')}</div>
                    <div className="font-bold text-[#173B59] dark:text-white text-sm tabular-nums mt-0.5">{fmt(pgRes.designShearCapKn, 0)} kN</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('ظرفیت خمشی (با Rpg)', 'Design Moment (Rpg)')}</div>
                    <div className="font-bold text-[#173B59] dark:text-white text-sm tabular-nums mt-0.5">{fmt(pgRes.designMomentCapKnm, 0)} kN·m</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('افزایش ظرفیت TFA', 'TFA Capacity Gain')}</div>
                    <div className="font-bold text-[#007AFF] text-sm tabular-nums mt-0.5">+{fmt(pgRes.tfaBonusPct, 1)}%</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('رژیم کمانش جان', 'Web Shear Regime')}</div>
                    <div className="font-bold text-[#173B59] dark:text-[#64B5FF] text-xs mt-1">{pgRes.shearRegime}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================== TAB 2: SHED SNOW/WIND & BIAXIAL PURLIN ======================== */}
        {activeTab === 'shed_snow_wind_purlin' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {([0, 1, 2] as (0 | 1 | 2)[]).map((n) => (
                  <button
 key={n}
 type="button"
 onClick={() => setNumSagRods(n)}
 className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
 numSagRods === n
 ? 'bg-[#173B59] text-white'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
                    {n === 0 ? t('بدون میل‌مهار (۰)', 'No Sag Rods (0)') : n === 1 ? t('۱ ردیف میل‌مهار (وسط)', '1 Sag Rod (Midspan)') : t('۲ ردیف میل‌مهار (یک‌سوم)', '2 Sag Rods (Third-Pts)')}
                  </button>
                ))}
              </div>
              <button
 type="button"
 onClick={() => setShedMethod(shedMethod === 'LRFD' ? 'ASD' : 'LRFD')}
 className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1722] text-xs font-bold text-[#173B59] dark:text-[#64B5FF] whitespace-nowrap shrink-0 cursor-pointer"
 >
                {shedMethod}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-5 space-y-3 bg-[#F4F6F8] dark:bg-[#0B1722] p-4 rounded-xl border border-slate-200/80 dark:border-slate-800">
                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{t('فاصله قاب‌های سوله B (m)', 'Frame Bay Spacing B (m)')}</span>
                    <span className="font-bold tabular-nums">{fmt(baySpacingM, 1)} m</span>
                  </div>
                  <input type="range" min={4.5} max={8.0} step={0.5} value={baySpacingM} onChange={(e) => setBaySpacingM(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{t('شیب سقف سوله θ (درجه)', 'Roof Slope θ (deg)')}</span>
                    <span className="font-bold text-[#007AFF] tabular-nums">{roofSlopeDeg}°</span>
                  </div>
                  <input type="range" min={5} max={28} step={1} value={roofSlopeDeg} onChange={(e) => setRoofSlopeDeg(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{t('بار برف مبنا روی زمین pg (kN/m²)', 'Ground Snow Load pg (kN/m²)')}</span>
                    <span className="font-bold tabular-nums">{fmt(groundSnowPg, 2)} kN/m²</span>
                  </div>
                  <input type="range" min={0.5} max={3.5} step={0.25} value={groundSnowPg} onChange={(e) => setGroundSnowPg(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{t('سرعت مبنای باد V (m/s)', 'Basic Wind Speed V (m/s)')}</span>
                    <span className="font-bold tabular-nums">{windSpeedMs} m/s</span>
                  </div>
                  <input type="range" min={25} max={55} step={1} value={windSpeedMs} onChange={(e) => setWindSpeedMs(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{t('فاصله لاپه‌ها sp (m)', 'Purlin Spacing sp (m)')}</span>
                    <span className="font-bold tabular-nums">{fmt(purlinSpacingM, 2)} m</span>
                  </div>
                  <input type="range" min={1.0} max={2.2} step={0.1} value={purlinSpacingM} onChange={(e) => setPurlinSpacingM(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-3">
                  <svg viewBox="0 0 420 155" className="w-full h-auto" role="img" aria-label="Sloped Roof Purlin Biaxial Bending and Wind Uplift">
                    {/* Left: Sloped Purlin Section Decomposition */}
                    <g transform="translate(85, 86) rotate(-14)">
                      {/* Roof deck */}
                      <line x1="-65" y1="-22" x2="65" y2="-22" stroke="#647783" strokeWidth="3" />
                      {/* Purlin I/Z shape */}
                      <rect x="-14" y="-18" width="28" height="4" fill="#173B59" />
                      <rect x="-2" y="-14" width="4" height="32" fill="#173B59" />
                      <rect x="-14" y="18" width="28" height="4" fill="#173B59" />
                      {/* wy arrow (strong axis) */}
                      <line x1="0" y1="-48" x2="0" y2="-24" stroke="#173B59" strokeWidth="2.4" />
                      <polygon points="0,-20 -4,-28 4,-28" fill="#173B59" />
                      {/* wx arrow (weak axis parallel to slope) */}
                      <line x1="22" y1="0" x2="52" y2="0" stroke="#007AFF" strokeWidth="2.4" />
                      <polygon points="58,0 49,-4 49,4" fill="#007AFF" />
                    </g>
                    <text x="90" y="20" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9px] font-bold">
                      θ={roofSlopeDeg}° · wy={fmt(purlinRes.strongAxisLoadWyKnPerM, 2)} · wx={fmt(purlinRes.weakAxisLoadWxKnPerM, 2)} kN/m
                    </text>

                    {/* Divider */}
                    <line x1="196" y1="16" x2="196" y2="140" stroke="#647783" strokeOpacity="0.3" strokeDasharray="3 3" />

                    {/* Right: Weak-axis span Ly with Sag Rods */}
                    <text x="308" y="20" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9px] font-bold">
                      {t(`کاهش لنگر محور ضعیف My با میل‌مهار: -${fmt(purlinRes.weakMomentReductionPct, 0)}%`, `Sag-Rod My Reduction: -${fmt(purlinRes.weakMomentReductionPct, 0)}%`)}
                    </text>
                    <line x1="222" y1="78" x2="394" y2="78" stroke="#173B59" strokeWidth="4" />
                    <polygon points="222,78 216,88 228,88" fill="#647783" />
                    <polygon points="394,78 388,88 400,88" fill="#647783" />
                    {Array.from({ length: numSagRods }).map((_, i) => {
                      const sx = 222 + ((i + 1) / (numSagRods + 1)) * 172;
                      return (
                        <g key={`sag-${i}`}>
                          <line x1={sx} y1="42" x2={sx} y2="78" stroke="#007AFF" strokeWidth="2.5" />
                          <circle cx={sx} cy="78" r="4.5" fill="#007AFF" stroke="#173B59" strokeWidth="1.2" />
                        </g>
                      );
                    })}
                    <text x="308" y="108" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-semibold">
                      Ly = {fmt(purlinRes.weakAxisSpanLyM, 2)} m · My = {fmt(purlinRes.momentMyKnm, 2)} kN·m (vs {fmt(purlinRes.momentMyNoSagKnm, 2)})
                    </text>
                    <text x="308" y="132" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[8.5px] font-bold">
                      {purlinRes.hasWindUpliftReversal
                        ? `Wind Uplift Reversal! Net = ${fmt(purlinRes.netUpliftComboKnM2, 2)} kN/m²`
                        : `No Net Uplift Reversal (${fmt(purlinRes.netUpliftComboKnM2, 2)} kN/m²)`}
                    </text>
                  </svg>
                </div>

                {/* Status Banners */}
                <div
                  className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-xs ${
                    purlinRes.pass
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                      : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                  }`}
                >
                  {purlinRes.pass ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />}
                  <div className="space-y-0.5">
                    <div className="font-bold">
                      {purlinRes.pass
                        ? t(`اندرکنش خمش دو محوره لاپه تأیید شد: ${fmt(purlinRes.biaxialInteractionIndex, 2)} ≤ 1.00`, `Biaxial Purlin PASS: ${fmt(purlinRes.biaxialInteractionIndex, 2)} ≤ 1.00`)
                        : t(`لاپه در خمش دو محوره مردود شد (${fmt(purlinRes.biaxialInteractionIndex, 2)} > 1.00) — میل‌مهار اضافه کنید!`, `Biaxial Purlin FAIL (${fmt(purlinRes.biaxialInteractionIndex, 2)} > 1.00) — Add Sag Rods!`)}
                    </div>
                    {purlinRes.hasWindUpliftReversal && (
                      <p className="text-[11px] flex items-center gap-1 text-amber-800 dark:text-amber-300 font-semibold">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {t(
                            'هشدار مکش باد (Wind Uplift Reversal): بال زیرین لاپه تحت فشار قرار می‌گیرد و نیاز به مهار جانبی (Fly Brace) دارد!',
                            'Wind Uplift Reversal Warning: Bottom purlin flange goes into compression—verify fly bracing!'
                          )}
                        </span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('بار برف سقف ps', 'Roof Snow ps')}</div>
                    <div className="font-bold text-[#173B59] dark:text-white text-sm tabular-nums mt-0.5">{fmt(purlinRes.roofSnowPsKnM2, 2)} kN/m²</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('مکش باد سقف w_up', 'Wind Suction')}</div>
                    <div className="font-bold text-rose-700 dark:text-rose-400 text-sm tabular-nums mt-0.5">{fmt(purlinRes.windUpliftSuctionKnM2, 2)} kN/m²</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('لنگر محور قوی Mx', 'Strong-Axis Mx')}</div>
                    <div className="font-bold text-[#173B59] dark:text-white text-sm tabular-nums mt-0.5">{fmt(purlinRes.momentMxKnm, 2)} kN·m</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('لنگر محور ضعیف My', 'Weak-Axis My')}</div>
                    <div className="font-bold text-[#007AFF] text-sm tabular-nums mt-0.5">{fmt(purlinRes.momentMyKnm, 2)} kN·m</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================== TAB 3: OVERHEAD CRANE RUNWAY GIRDER ======================== */}
        {activeTab === 'crane_runway_girder' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(['LIGHT_A_B', 'MODERATE_C', 'HEAVY_D'] as CraneServiceClass[]).map((cls) => (
                  <button
 key={cls}
 type="button"
 onClick={() => setCraneClass(cls)}
 className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
 craneClass === cls
 ? 'bg-[#173B59] text-white'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
                    {cls === 'LIGHT_A_B' ? 'Class A/B (L/600)' : cls === 'MODERATE_C' ? 'Class C (L/600)' : 'Class D Heavy (L/800)'}
                  </button>
                ))}
              </div>
              <button
 type="button"
 onClick={() => setCraneMethod(craneMethod === 'LRFD' ? 'ASD' : 'LRFD')}
 className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1722] text-xs font-bold text-[#173B59] dark:text-[#64B5FF] whitespace-nowrap shrink-0 cursor-pointer"
 >
                {craneMethod}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-5 space-y-3 bg-[#F4F6F8] dark:bg-[#0B1722] p-4 rounded-xl border border-slate-200/80 dark:border-slate-800">
                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{t('ظرفیت باربرداری جرثقیل Q (تن)', 'Crane Rated Capacity Q (ton)')}</span>
                    <span className="font-bold text-[#007AFF] tabular-nums">{craneCapTon} ton</span>
                  </div>
                  <input type="range" min={5} max={50} step={5} value={craneCapTon} onChange={(e) => setCraneCapTon(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{t('دهانه تیر حمال جرثقیل Lc (m)', 'Runway Girder Span Lc (m)')}</span>
                    <span className="font-bold tabular-nums">{fmt(runwaySpanM, 1)} m</span>
                  </div>
                  <input type="range" min={5.0} max={12.0} step={0.5} value={runwaySpanM} onChange={(e) => setRunwaySpanM(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{t('فاصله دو چرخ جرثقیل sw (m)', 'End-Truck Wheel Base sw (m)')}</span>
                    <span className="font-bold tabular-nums">{fmt(wheelBaseM, 1)} m</span>
                  </div>
                  <input type="range" min={1.8} max={5.0} step={0.2} value={wheelBaseM} onChange={(e) => setWheelBaseM(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{t('ممان اینرسی تیر حمال Ix (cm⁴)', 'Girder Ix (cm⁴)')}</span>
                    <span className="font-bold tabular-nums">{girderIxCm4.toLocaleString()} cm⁴</span>
                  </div>
                  <input type="range" min={20000} max={160000} step={4000} value={girderIxCm4} onChange={(e) => {
                    const ix = Number(e.target.value);
                    setGirderIxCm4(ix);
                    setGirderSxCm3(Math.round(ix / 25.5));
                  }} className="w-full accent-[#173B59]" />
                </label>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-3">
                  <svg viewBox="0 0 430 155" className="w-full h-auto" role="img" aria-label="Overhead Bridge Crane Moving Wheel Loads on Runway Girder">
                    <text x="215" y="16" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9.5px] font-bold">
                      P_vert(+25%) = {fmt(craneRes.verticalWheelWithImpactKn, 1)} kN · H_lat(20%) = {fmt(craneRes.lateralSideThrustPerWheelKn, 1)} kN · F_long(10%) = {fmt(craneRes.longitudinalBrakingKn, 1)} kN
                    </text>

                    {/* Runway Beam */}
                    <rect x="40" y="92" width="350" height="16" rx="2" fill="#173B59" />
                    {/* Rail */}
                    <rect x="40" y="87" width="350" height="5" fill="#647783" />
                    {/* Supports */}
                    <polygon points="48,108 38,124 58,124" fill="#647783" />
                    <polygon points="382,108 372,124 392,124" fill="#647783" />

                    {/* End truck & 2 moving wheels straddling center */}
                    {(() => {
                      const swPx = Math.min(240, (wheelBaseM / runwaySpanM) * 334);
                      const x1 = 215 - swPx / 2;
                      const x2 = 215 + swPx / 2;
                      return (
                        <g>
                          <rect x={x1 - 14} y="54" width={swPx + 28} height="16" rx="3" fill="#007AFF" stroke="#173B59" strokeWidth="1.2" />
                          <circle cx={x1} cy="79" r="8" fill="#173B59" stroke="#007AFF" strokeWidth="2" />
                          <circle cx={x2} cy="79" r="8" fill="#173B59" stroke="#007AFF" strokeWidth="2" />
                          {/* Vertical Impact Arrows */}
                          <line x1={x1} y1="26" x2={x1} y2="49" stroke="#B91C1C" strokeWidth="2.4" />
                          <polygon points={`${x1},54 ${x1 - 4},46 ${x1 + 4},46`} fill="#B91C1C" />
                          <line x1={x2} y1="26" x2={x2} y2="49" stroke="#B91C1C" strokeWidth="2.4" />
                          <polygon points={`${x2},54 ${x2 - 4},46 ${x2 + 4},46`} fill="#B91C1C" />
                          {/* Longitudinal braking arrow */}
                          <line x1={x2 + 18} y1="62" x2={x2 + 44} y2="62" stroke="#173B59" strokeWidth="2" />
                          <polygon points={`${x2 + 48},62 ${x2 + 40},58 ${x2 + 40},66`} fill="#173B59" />
                        </g>
                      );
                    })()}

                    <text x="215" y="142" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-semibold">
                      Barré Moving-Load Max Moment = {fmt(craneRes.maxServiceMomentKnm, 1)} kN·m · δ_static = {fmt(craneRes.staticDeflectionMm, 2)} mm (Limit L/{craneRes.deflectionRatioDenom} = {fmt(craneRes.deflectionLimitMm, 2)} mm)
                    </text>
                  </svg>
                </div>

                <div
                  className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-xs ${
                    craneRes.overallPass
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                      : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                  }`}
                >
                  {craneRes.overallPass ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />}
                  <div>
                    <div className="font-bold">
                      {craneRes.overallPass
                        ? t(`تیر حمال جرثقیل تأیید شد (${craneMethod}) — خمش و خیز مجاز`, `Crane Runway Girder PASS (${craneMethod})`)
                        : t(`تیر حمال جرثقیل مردود است! (DCR خمش = ${fmt(craneRes.momentDcr, 2)} · خیز ${craneRes.deflectionPass ? 'تأیید' : 'مردود'})`, `Crane Girder FAIL (Moment DCR=${fmt(craneRes.momentDcr, 2)}, Deflection ${craneRes.deflectionPass ? 'OK' : 'EXCEEDED'})`)}
                    </div>
                    <p className="text-[11px] opacity-90 mt-0.5">
                      {t('نکته AISC DG7: کنترل خیز تیر جرثقیل با بار چرخ استاتیکی بدون ضربه (در برابر L/600 یا L/800) انجام می‌شود، اما مقاومت با ضربه ۲۵٪ کنترل می‌گردد.', 'AISC DG7 Note: Deflection uses unfactored static wheel loads without impact against L/600 or L/800; strength includes +25% vertical impact.')}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('بار چرخ با ضربه', 'Wheel +25% Imp.')}</div>
                    <div className="font-bold text-[#173B59] dark:text-white text-sm tabular-nums mt-0.5">{fmt(craneRes.verticalWheelWithImpactKn, 1)} kN</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('نیروی جانبی چرخ', 'Side Thrust (20%)')}</div>
                    <div className="font-bold text-[#007AFF] text-sm tabular-nums mt-0.5">{fmt(craneRes.lateralSideThrustPerWheelKn, 1)} kN</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('DCR خمشی', 'Flexural DCR')}</div>
                    <div className="font-bold text-[#173B59] dark:text-white text-sm tabular-nums mt-0.5">{fmt(craneRes.momentDcr, 2)}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('خیز استاتیکی δ', 'Static Defl. δ')}</div>
                    <div className="font-bold text-[#173B59] dark:text-white text-sm tabular-nums mt-0.5">{fmt(craneRes.staticDeflectionMm, 2)} / {fmt(craneRes.deflectionLimitMm, 1)} mm</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================== TAB 4: CFS WINTER EFFECTIVE WIDTH & SPECIAL STRUCTURES ======================== */}
        {activeTab === 'special_cfs_bridge' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Panel A: AISI S100 Cold-Formed Steel Winter Effective Width */}
            <div className="space-y-4 p-4 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#173B59] dark:text-[#64B5FF]">
                  {t('الف) عرض مؤثر ورق سردنوردشده (AISI S100 — وینتر)', 'A) Cold-Formed Steel Effective Width (AISI S100)')}
                </h3>
                <button
 type="button"
 onClick={() => setCfsKPlate(cfsKPlate === 4.0 ? 0.43 : 4.0)}
 className="px-2.5 py-1 rounded-md bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-[#173B59] dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
 >
                  {cfsKPlate === 4.0 ? t('عضو سخت‌شده (k = 4.0)', 'Stiffened (k = 4.0)') : t('لبه آزاد (k = 0.43)', 'Unstiffened (k = 0.43)')}
                </button>
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span>{t('عرض صاف ورق b (mm)', 'Flat Width b (mm)')}</span>
                  <span className="font-bold tabular-nums">{cfsWidthMm} mm (b/t = {fmt(cfsRes.slendernessBT, 1)})</span>
                </div>
                <input type="range" min={30} max={250} step={5} value={cfsWidthMm} onChange={(e) => setCfsWidthMm(Number(e.target.value))} className="w-full accent-[#173B59]" />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span>{t('ضخامت ورق سردنوردشده t (mm)', 'Sheet Thickness t (mm)')}</span>
                  <span className="font-bold tabular-nums">{fmt(cfsThickMm, 2)} mm</span>
                </div>
                <input type="range" min={0.8} max={3.0} step={0.1} value={cfsThickMm} onChange={(e) => setCfsThickMm(Number(e.target.value))} className="w-full accent-[#007AFF]" />
              </label>

              {/* Visual Plate Strip Effective Width SVG */}
              <svg viewBox="0 0 320 82" className="w-full h-auto" role="img" aria-label="Cold-Formed Steel Winter Effective Width Strip">
                <rect x="20" y="24" width="280" height="24" rx="3" fill="#B91C1C" fillOpacity="0.16" stroke="#B91C1C" strokeDasharray="3 2" />
                {(() => {
                  const effHalfW = (cfsRes.rhoReductionFactor * 280) / 2;
                  return (
                    <>
                      <rect x="20" y="24" width={effHalfW} height="24" rx="2" fill="#173B59" />
                      <rect x={300 - effHalfW} y="24" width={effHalfW} height="24" rx="2" fill="#173B59" />
                    </>
                  );
                })()}
                <text x="160" y="16" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[9px] font-bold">
                  λc = {fmt(cfsRes.lambdaC, 2)} · ρ = {fmt(cfsRes.rhoReductionFactor, 3)} · beff = {fmt(cfsRes.effectiveWidthBeffMm, 1)} / {cfsWidthMm} mm
                </text>
                <text x="160" y="68" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-semibold">
                  {cfsRes.isFullyEffective
                    ? t('مقطع کاملاً مؤثر (λc ≤ 0.673) — بدون افت کمانش موضعی', 'Fully Effective (λc ≤ 0.673) — No Local Buckling Loss')
                    : t(`هسته میانی کمانش‌یافته: ${fmt(cfsRes.ineffectiveCoreWidthMm, 1)} mm · بازدهی ظرفیت: ${fmt(cfsRes.capacityRetentionPct, 1)}%`, `Buckled Core: ${fmt(cfsRes.ineffectiveCoreWidthMm, 1)} mm · Retention: ${fmt(cfsRes.capacityRetentionPct, 1)}%`)}
                </text>
              </svg>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] text-[#647783]">{t('تنش کمانش موضعی Fcr', 'Local Buckling Fcr')}</div>
                  <div className="font-bold text-[#173B59] dark:text-white tabular-nums">{fmt(cfsRes.elasticLocalBucklingFcrMpa, 1)} MPa</div>
                </div>
                <div className="p-2.5 rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] text-[#647783]">{t('ظرفیت مؤثر / ناخالص', 'Effective / Gross Cap')}</div>
                  <div className="font-bold text-[#007AFF] tabular-nums">{fmt(cfsRes.effectiveCapacityKn, 1)} / {fmt(cfsRes.grossCapacityKn, 1)} kN</div>
                </div>
              </div>
            </div>

            {/* Panel B: 6-Typology Special Steel Structures Explorer */}
            <div className="space-y-3.5 p-4 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
              <h3 className="text-sm font-bold text-[#173B59] dark:text-[#64B5FF]">
                {t('ب) اطلس مقایسه‌ای سازه‌های صنعتی و خاص فولادی (موضوعات ۱۵۵ تا ۱۶۵)', 'B) Special & Industrial Steel Structures Atlas')}
              </h3>

              <div className="flex flex-wrap gap-1.5">
                {SPECIAL_STEEL_TYPOLOGIES.map((item) => (
                  <button
 key={item.id}
 type="button"
 onClick={() => setSelectedTypology(item.id)}
 className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
 selectedTypology === item.id
 ? 'bg-[#173B59] text-white'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-[#007AFF]/65'
 }`}
 >
                    {item.id === 'INDUSTRIAL_SHED'
                      ? t('سوله صنعتی', 'Industrial Shed')
                      : item.id === 'STEEL_BRIDGE'
                        ? t('پل فولادی', 'Steel Bridge')
                        : item.id === 'SPACE_FRAME'
                          ? t('سازه فضاکار', 'Space Frame')
                          : item.id === 'LATTICE_TOWER'
                            ? t('دکل و برج', 'Lattice Tower')
                            : item.id === 'TUBULAR_SHELL'
                              ? t('لوله‌ای و پوسته', 'Tubular / Shell')
                              : t('سردنوردشده CFS', 'Cold-Formed CFS')}
                  </button>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 space-y-2.5 text-xs">
                <div className="font-bold text-[#173B59] dark:text-[#64B5FF] text-sm">
                  {isFa ? activeTypologyMeta.titleFa : activeTypologyMeta.titleEn}
                </div>
                <div className="text-[11px] text-[#647783] dark:text-slate-400 font-semibold">
                  {t('بازه دهانه / ابعاد متعارف:', 'Typical Span / Scale:')} {activeTypologyMeta.typicalSpanRangeFa}
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  <strong className="text-[#173B59] dark:text-[#93C0E0]">{t('مکانیسم باربری:', 'Load Mechanism:')}</strong>{' '}
                  {activeTypologyMeta.primaryLoadMechanismFa}
                </p>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  <strong className="text-[#0066D6] dark:text-[#64B5FF]">{t('کنترل‌های بحرانی طراحی:', 'Governing Checks:')}</strong>{' '}
                  {activeTypologyMeta.keyGoverningChecksFa}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
