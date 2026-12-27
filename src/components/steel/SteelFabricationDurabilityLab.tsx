import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Flame,
  HardHat,
  RotateCcw,
  ShieldAlert,
  Wrench,
  Activity,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  AWS_NDT_METHODS,
  CANONICAL_ERECTION_STAGES,
  FATIGUE_CATEGORIES,
  ISO_CORROSIVITY_RATES,
  computeCorrosionDecay,
  computeFatigueAssessment,
  computeSteelFireAssessment,
  evaluateErectionSequence,
  interpolateEc3SteelFire,
  type ErectionStageId,
  type FatigueDetailCategory,
  type FireProtectionType,
  type IsoCorrosivityClass,
} from '../../lib/steel/steel_fabrication_durability_engine';

export type SteelFabDurTab = 'erection_stability' | 'corrosion_decay' | 'fatigue_sn' | 'fire_ndt';

interface SteelFabricationDurabilityLabProps {
  langMode: LangMode;
  defaultTab?: SteelFabDurTab;
}

const SAFE_SEQUENCE: ErectionStageId[] = [
  'ANCHOR_BASE_CHECK',
  'ERECT_BRACED_BAY_COLS',
  'INSTALL_TEMP_BRACING_BEAMS',
  'PLUMB_AND_LEVEL',
  'FINAL_BOLT_WELD_NDT',
  'REMOVE_TEMP_BRACING',
];

const UNSAFE_COLLAPSE_SEQUENCE: ErectionStageId[] = [
  'ANCHOR_BASE_CHECK',
  'ERECT_BRACED_BAY_COLS',
  'INSTALL_TEMP_BRACING_BEAMS',
  'REMOVE_TEMP_BRACING',
  'FINAL_BOLT_WELD_NDT',
  'PLUMB_AND_LEVEL',
];

export const SteelFabricationDurabilityLab: React.FC<SteelFabricationDurabilityLabProps> = ({
  langMode,
  defaultTab = 'erection_stability',
}) => {
  const isFa = langMode !== 'en';
  const [activeTab, setActiveTab] = useState<SteelFabDurTab>(defaultTab);

  // Tab 1: Erection Sequence & Plumbness (Lab #21)
  const [orderedStages, setOrderedStages] = useState<ErectionStageId[]>(UNSAFE_COLLAPSE_SEQUENCE);
  const [bldgHeightM, setBldgHeightM] = useState(18);
  const [isExteriorCol, setIsExteriorCol] = useState(true);
  const [measuredPlumbMm, setMeasuredPlumbMm] = useState(22);

  // Tab 2: Corrosion Section-Loss Decay (Lab #22)
  const [bfMm, setBfMm] = useState(180);
  const [tfMm, setTfMm] = useState(13.5);
  const [hwMm, setHwMm] = useState(373);
  const [twMm, setTwMm] = useState(8.6);
  const [corrosivity, setCorrosivity] = useState<IsoCorrosivityClass>('C5_MARINE');
  const [coatingLifeYr, setCoatingLifeYr] = useState(10);
  const [serviceYears, setServiceYears] = useState(30);
  const [bothFaces, setBothFaces] = useState(true);

  // Tab 3: Fatigue S-N Assessment (AISC Appendix 3)
  const [fatCat, setFatCat] = useState<FatigueDetailCategory>('C');
  const [stressRangeMpa, setStressRangeMpa] = useState(85);
  const [designCyclesMillion, setDesignCyclesMillion] = useState(2.0);

  // Tab 4: Fire Temperature Degradation (EN 1993-1-2) & AWS D1.1 NDT
  const [steelTempC, setSteelTempC] = useState(550);
  const [loadRatioMu0, setLoadRatioMu0] = useState(0.55);
  const [sectionFactor, setSectionFactor] = useState(160);
  const [protection, setProtection] = useState<FireProtectionType>('INTUMESCENT_PAINT');
  const [selectedNdt, setSelectedNdt] = useState<'VT' | 'PT' | 'MT' | 'UT' | 'RT'>('UT');

  // Computations
  const erectionRes = useMemo(
    () =>
      evaluateErectionSequence({
        orderedIds: orderedStages,
        buildingHeightM: bldgHeightM,
        isExteriorColumn: isExteriorCol,
        measuredOutOfPlumbMm: measuredPlumbMm,
      }),
    [orderedStages, bldgHeightM, isExteriorCol, measuredPlumbMm]
  );

  const corrosionRes = useMemo(
    () =>
      computeCorrosionDecay({
        bfMm,
        tfMm,
        hwMm,
        twMm,
        FyMpa: 240,
        corrosivityClass: corrosivity,
        coatingLifeYears: coatingLifeYr,
        serviceYears,
        exposedBothFaces: bothFaces,
      }),
    [bfMm, tfMm, hwMm, twMm, corrosivity, coatingLifeYr, serviceYears, bothFaces]
  );

  const fatigueRes = useMemo(
    () =>
      computeFatigueAssessment({
        category: fatCat,
        stressRangeMpa,
        designCyclesN: designCyclesMillion * 1e6,
      }),
    [fatCat, stressRangeMpa, designCyclesMillion]
  );

  const fireRes = useMemo(
    () =>
      computeSteelFireAssessment({
        steelTempC,
        loadUtilizationMu0: loadRatioMu0,
        sectionFactorHpAM1: sectionFactor,
        protectionType: protection,
      }),
    [steelTempC, loadRatioMu0, sectionFactor, protection]
  );

  const moveStage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= orderedStages.length) return;
    const next = [...orderedStages];
    const tmp = next[index];
    next[index] = next[target];
    next[target] = tmp;
    setOrderedStages(next);
  };

  const resetActiveTab = () => {
    if (activeTab === 'erection_stability') {
      setOrderedStages(SAFE_SEQUENCE);
      setBldgHeightM(18);
      setIsExteriorCol(true);
      setMeasuredPlumbMm(22);
    } else if (activeTab === 'corrosion_decay') {
      setBfMm(180);
      setTfMm(13.5);
      setHwMm(373);
      setTwMm(8.6);
      setCorrosivity('C5_MARINE');
      setCoatingLifeYr(10);
      setServiceYears(30);
      setBothFaces(true);
    } else if (activeTab === 'fatigue_sn') {
      setFatCat('C');
      setStressRangeMpa(85);
      setDesignCyclesMillion(2.0);
    } else {
      setSteelTempC(550);
      setLoadRatioMu0(0.55);
      setSectionFactor(160);
      setProtection('INTUMESCENT_PAINT');
      setSelectedNdt('UT');
    }
  };

  const tabs: Array<{ id: SteelFabDurTab; labelFa: string; labelEn: string; Icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'erection_stability', labelFa: 'توالی نصب و شاقولی (Lab 21)', labelEn: 'Erection & Plumb (Lab 21)', Icon: HardHat },
    { id: 'corrosion_decay', labelFa: 'خوردگی و افت مقطع (Lab 22)', labelEn: 'Corrosion Decay (Lab 22)', Icon: ShieldAlert },
    { id: 'fatigue_sn', labelFa: 'خستگی چرخه‌ای S–N', labelEn: 'Fatigue S–N (App. 3)', Icon: Activity },
    { id: 'fire_ndt', labelFa: 'حفاظت حریق و بازرسی NDT', labelEn: 'Fire & AWS NDT Matrix', Icon: Flame },
  ];

  // Fire retention curve polyline points for Tab 4 SVG
  const fireCurveData = useMemo(() => {
    const temps = [20, 100, 200, 300, 400, 500, 600, 700, 800, 900];
    const mapX = (t: number) => 42 + ((t - 20) / 880) * 320;
    const mapY = (k: number) => 176 - k * 144;
    const kyPts = temps.map((t) => `${mapX(t).toFixed(1)},${mapY(interpolateEc3SteelFire(t).kyTheta).toFixed(1)}`).join(' ');
    const kEPts = temps.map((t) => `${mapX(t).toFixed(1)},${mapY(interpolateEc3SteelFire(t).kETheta).toFixed(1)}`).join(' ');
    return { kyPts, kEPts, mapX, mapY };
  }, []);

  // Fatigue S-N log-log curve helper for Tab 3 SVG
  const fatigueSvgHelper = useMemo(() => {
    // Log10(N) from 4.5 (31.6k) to 8.0 (100M) -> X: 46..362
    // Log10(S) from 1.0 (10 MPa) to 2.6 (400 MPa) -> Y: 176..26
    const mapX = (n: number) => 46 + ((Math.log10(Math.max(3e4, Math.min(1e8, n))) - 4.5) / 3.5) * 316;
    const mapY = (s: number) => 176 - ((Math.log10(Math.max(10, Math.min(400, s))) - 1.0) / 1.6) * 150;
    const buildCurve = (catId: FatigueDetailCategory) => {
      const spec = FATIGUE_CATEGORIES[catId];
      const nKne = spec.CfMpa3 / Math.pow(spec.FthMpa, 3);
      const pts: string[] = [];
      const ns = [5e4, 1e5, 3e5, 1e6, 2e6, 5e6, 1e7, 3e7, 1e8];
      ns.forEach((n) => {
        const s = n >= nKne ? spec.FthMpa : Math.pow(spec.CfMpa3 / n, 1 / 3);
        if (s <= 390) pts.push(`${mapX(n).toFixed(1)},${mapY(s).toFixed(1)}`);
      });
      return pts.join(' ');
    };
    return { mapX, mapY, buildCurve };
  }, []);

  const activeNdtSpec = AWS_NDT_METHODS.find((m) => m.code === selectedNdt) ?? AWS_NDT_METHODS[0];

  return (
    <section
      className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5"
      aria-label={isFa ? 'آزمایشگاه مجازی ساخت، نصب، خوردگی، خستگی و حریق سازه‌های فولادی' : 'Steel Fabrication, Erection, Corrosion, Fatigue & Fire Virtual Lab'}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-[#647783] dark:text-slate-400">
            <Wrench className="w-3.5 h-3.5 text-[#007AFF]" />
            <span>{isFa ? 'آزمایشگاه مجازی فاز ۹ · AISC 303 / ISO 9223 / AISC App. 3 / EN 1993-1-2 / AWS D1.1' : 'Phase 9 Virtual Lab · AISC 303 / ISO 9223 / AISC App. 3 / EN 1993-1-2 / AWS D1.1'}</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-white">
            {isFa
              ? 'آزمایشگاه ساخت، نصب ایمن، خوردگی مقطع، خستگی چرخه‌ای و حفاظت حریق فولاد'
              : 'Steel Fabrication, Staged Erection, Corrosion Decay, Fatigue S–N & Fire/NDT Lab'}
          </h3>
        </div>
        <button
 type="button"
 onClick={resetActiveTab}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F6F8] dark:bg-[#0B1722] text-xs font-semibold text-[#173B59] dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
 >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{isFa ? 'بازنشانی' : 'Reset'}</span>
        </button>
      </div>

      {/* 4-Tab Bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F4F6F8] dark:bg-[#0B1722] rounded-xl border border-slate-200 dark:border-slate-800">
        {tabs.map(({ id, labelFa, labelEn, Icon }) => {
          const active = activeTab === id;
          return (
            <button
 key={id}
 type="button"
 onClick={() => setActiveTab(id)}
 className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
 active
 ? 'bg-[#173B59] text-white shadow-sm'
 : 'text-[#647783] dark:text-slate-300 hover:text-[#173B59] dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-800/70'
 }`}
 >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{isFa ? labelFa : labelEn}</span>
            </button>
          );
        })}
      </div>

      {/* ===================== TAB 1: ERECTION SEQUENCE & PLUMBNESS (LAB #21) ===================== */}
      {activeTab === 'erection_stability' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Interactive Stage Sequencer + Plumbness Controls */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#173B59] dark:text-slate-200">
                {isFa ? 'چیدمان ۶ مرحله نصب اسکلت فولادی (بالا/پایین ببرید):' : 'Arrange 6 Steel Erection Stages (Move Up/Down):'}
              </span>
              <div className="flex items-center gap-1.5">
                <button
 type="button"
 onClick={() => setOrderedStages(UNSAFE_COLLAPSE_SEQUENCE)}
 className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 whitespace-nowrap"
 >
                  {isFa ? 'سناریوی خطای بحرانی' : 'Unsafe Scenario'}
                </button>
                <button
 type="button"
 onClick={() => setOrderedStages(SAFE_SEQUENCE)}
 className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 whitespace-nowrap"
 >
                  {isFa ? 'توالی ایمن استاندارد' : 'Safe AISC Sequence'}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {orderedStages.map((stageId, idx) => {
                const meta = CANONICAL_ERECTION_STAGES.find((s) => s.id === stageId)!;
                const isRightPlace = meta.idealOrder === idx + 1;
                return (
                  <div
                    key={stageId}
                    className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border text-xs ${
                      isRightPlace
                        ? 'bg-[#F4F6F8] dark:bg-[#0B1722] border-emerald-300/70 dark:border-emerald-800/60'
                        : 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800/70'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="font-mono font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums shrink-0">
                        {idx + 1}.
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 dark:text-white leading-snug">
                          {isFa ? meta.titleFa : meta.titleEn}
                        </div>
                        <div className="text-[11px] text-[#647783] dark:text-slate-400 mt-0.5">
                          {isFa ? meta.keyCheckFa : `Canonical step #${meta.idealOrder}`}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
 type="button"
 onClick={() => moveStage(idx, -1)}
 disabled={idx === 0}
 aria-label="Move stage up"
 className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-[#173B59] dark:text-slate-200 disabled:opacity-35 hover:bg-slate-100"
 >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
 type="button"
 onClick={() => moveStage(idx, 1)}
 disabled={idx === orderedStages.length - 1}
 aria-label="Move stage down"
 className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-[#173B59] dark:text-slate-200 disabled:opacity-35 hover:bg-slate-100"
 >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* AISC 303 Plumbness Check */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-4 space-y-3">
              <div className="text-xs font-bold text-[#173B59] dark:text-white">
                {isFa ? 'کنترل رواداری شاقولی نصب ستون (AISC 303 Sec. 7.13)' : 'Column Erection Plumb Tolerance (AISC 303 Sec. 7.13)'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[#647783] dark:text-slate-300">{isFa ? 'ارتفاع کل ستون H' : 'Column Height H'}</span>
                    <span className="font-mono font-bold text-[#173B59] dark:text-white tabular-nums">{bldgHeightM} m</span>
                  </div>
                  <input type="range" min={6} max={60} step={2} value={bldgHeightM} onChange={(e) => setBldgHeightM(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[#647783] dark:text-slate-300">{isFa ? 'کجی اندازه‌گیری‌شده e' : 'Measured Out-of-Plumb e'}</span>
                    <span className="font-mono font-bold text-[#173B59] dark:text-white tabular-nums">{measuredPlumbMm} mm</span>
                  </div>
                  <input type="range" min={2} max={65} step={1} value={measuredPlumbMm} onChange={(e) => setMeasuredPlumbMm(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                </label>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                <div className="flex items-center gap-2">
                  <button
 type="button"
 onClick={() => setIsExteriorCol(true)}
 className={`px-2.5 py-1 rounded-md font-semibold text-[11px] ${isExteriorCol ? 'bg-[#173B59] text-white' : 'bg-white dark:bg-[#122333] text-[#647783] border border-slate-200 dark:border-slate-700'}`}
 >
                    {isFa ? 'ستون پیرامونی (سقف 25mm)' : 'Exterior Col (25mm cap)'}
                  </button>
                  <button
 type="button"
 onClick={() => setIsExteriorCol(false)}
 className={`px-2.5 py-1 rounded-md font-semibold text-[11px] ${!isExteriorCol ? 'bg-[#173B59] text-white' : 'bg-white dark:bg-[#122333] text-[#647783] border border-slate-200 dark:border-slate-700'}`}
 >
                    {isFa ? 'ستون داخلی (سقف 50mm)' : 'Interior Col (50mm cap)'}
                  </button>
                </div>
                <div className="font-mono font-bold tabular-nums text-[#173B59] dark:text-[#64B5FF]">
                  {isFa ? 'حد مجاز:' : 'Limit:'} {erectionRes.governingPlumbLimitMm.toFixed(1)} mm ·{' '}
                  <span className={erectionRes.plumbPass ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}>
                    {erectionRes.plumbPass ? (isFa ? 'قبول (PASS)' : 'PASS') : (isFa ? 'مردود (FAIL)' : 'FAIL')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Live Frame Stability Visual & Diagnostic Banner */}
          <div className="lg:col-span-6 space-y-4">
            <div
              className={`rounded-xl border p-4 flex items-start gap-3 ${
                erectionRes.isSafeSequence
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : 'bg-rose-50/80 dark:bg-rose-950/25 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
              }`}
            >
              {erectionRes.isSafeSequence ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700 dark:text-emerald-400" />
              ) : (
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-rose-700 dark:text-rose-400" />
              )}
              <div className="space-y-1 text-xs">
                <div className="font-bold text-sm tabular-nums">
                  {erectionRes.isSafeSequence
                    ? isFa
                      ? `ایمن و تأییدشده (PASS) — امتیاز توالی: ${erectionRes.sequenceScorePct}% (۶ از ۶)`
                      : `SAFE ERECTION SEQUENCE (PASS) — Score: ${erectionRes.sequenceScorePct}% (6/6)`
                    : isFa
                      ? `ناایمن / خطای توالی (FAIL) — امتیاز: ${erectionRes.sequenceScorePct}% (${erectionRes.hazards.length} هشدار بحرانی)`
                      : `UNSAFE SEQUENCE DETECTED (FAIL) — Score: ${erectionRes.sequenceScorePct}% (${erectionRes.hazards.length} hazard(s))`}
                </div>
                {erectionRes.hazards.length === 0 ? (
                  <p className="leading-relaxed">
                    {isFa
                      ? 'پایداری سه‌بعدی موقت در تمام مراحل حفظ شده است؛ شاقولی پیش از جوش/سفت‌کاری نهایی و حذف کابل موقت پس از تکمیل مهاربند دائم انجام می‌شود.'
                      : '3D temporary stability is preserved through every stage; plumbing precedes final bolting/welding and guy cables stay until permanent bracing is active.'}
                  </p>
                ) : (
                  <ul className="list-disc ps-4 space-y-1">
                    {erectionRes.hazards.map((h) => (
                      <li key={h.code}>{isFa ? h.messageFa : h.messageEn}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Live Erection Stability SVG */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-3">
              <svg viewBox="0 0 380 205" className="w-full h-auto" role="img" aria-label="Steel Erection Temporary Stability Diagram">
                <rect x="0" y="0" width="380" height="205" rx="8" className="fill-white dark:fill-[#122333]" />
                {/* Footing slab */}
                <rect x="24" y="168" width="332" height="14" fill="#647783" fillOpacity="0.25" />
                {/* Frame sway tilt if unsafe */}
                {(() => {
                  const tilt = erectionRes.isSafeSequence ? 0 : 18;
                  const colColor = erectionRes.isSafeSequence ? '#173B59' : '#B91C1C';
                  const braceColor = erectionRes.isSafeSequence ? '#007AFF' : '#DC2626';
                  return (
                    <g>
                      {/* Columns */}
                      <line x1="76" y1="168" x2={76 + tilt} y2="42" stroke={colColor} strokeWidth="6" />
                      <line x1="186" y1="168" x2={186 + tilt} y2="42" stroke={colColor} strokeWidth="6" />
                      <line x1="296" y1="168" x2={296 + tilt} y2="42" stroke={colColor} strokeWidth="6" />
                      {/* Beams */}
                      <line x1={76 + tilt * 0.5} y1="105" x2={296 + tilt * 0.5} y2="105" stroke={colColor} strokeWidth="5" />
                      <line x1={76 + tilt} y1="42" x2={296 + tilt} y2="42" stroke={colColor} strokeWidth="5" />
                      {/* Guy Bracing */}
                      {erectionRes.isSafeSequence ? (
                        <>
                          <line x1="76" y1="168" x2="186" y2="42" stroke={braceColor} strokeWidth="2.5" strokeDasharray="5 3" />
                          <line x1="186" y1="168" x2="76" y2="42" stroke={braceColor} strokeWidth="2.5" strokeDasharray="5 3" />
                        </>
                      ) : (
                        <>
                          {/* Red collapse sway arrow */}
                          <line x1="28" y1="54" x2="66" y2="54" stroke="#DC2626" strokeWidth="2.4" />
                          <polygon points="72,54 62,49 62,59" fill="#DC2626" />
                          <text x="190" y="26" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[10px] font-bold">
                            {isFa ? 'ناپایداری جانبی و مکانیزم فروریزش!' : 'UNBRACED SIDESWAY COLLAPSE RISK!'}
                          </text>
                        </>
                      )}
                    </g>
                  );
                })()}
                <text x="190" y="196" textAnchor="middle" className="fill-[#647783] dark:text-slate-300 text-[9.5px] font-semibold">
                  {isFa
                    ? `شاقولی مجاز AISC 303: min(${erectionRes.plumbLimitH500Mm.toFixed(1)}, ${erectionRes.plumbMaxCapMm}) = ${erectionRes.governingPlumbLimitMm.toFixed(1)} mm`
                    : `AISC 303 Plumb Limit: min(${erectionRes.plumbLimitH500Mm.toFixed(1)}, ${erectionRes.plumbMaxCapMm}) = ${erectionRes.governingPlumbLimitMm.toFixed(1)} mm`}
                </text>
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* ===================== TAB 2: CORROSION SECTION LOSS (LAB #22) ===================== */}
      {activeTab === 'corrosion_decay' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Controls */}
          <div className="lg:col-span-5 space-y-3.5 text-xs">
            <div className="space-y-1.5">
              <span className="font-bold text-[#173B59] dark:text-slate-200">
                {isFa ? 'رده خورندگی محیطی (ISO 9223):' : 'ISO 9223 Atmospheric Corrosivity:'}
              </span>
              <div className="grid grid-cols-1 gap-1.5">
                {(Object.keys(ISO_CORROSIVITY_RATES) as IsoCorrosivityClass[]).map((cls) => {
                  const spec = ISO_CORROSIVITY_RATES[cls];
                  const active = corrosivity === cls;
                  return (
                    <button
 key={cls}
 type="button"
 onClick={() => setCorrosivity(cls)}
 className={`text-start px-3 py-2 rounded-lg border transition-colors flex items-center justify-between gap-2 ${
 active
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#007AFF]/65'
 }`}
 >
                      <span className="font-semibold truncate">{isFa ? spec.labelFa : spec.labelEn}</span>
                      <span className="font-mono text-[11px] tabular-nums shrink-0">{spec.rateMmPerYr} mm/yr</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-3.5 space-y-3">
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>{isFa ? 'عمر بهره‌برداری سازه (سال)' : 'Total Service Age (yr)'}</span>
                  <span className="font-mono font-bold tabular-nums text-[#173B59] dark:text-white">{serviceYears} yr</span>
                </div>
                <input type="range" min={0} max={60} step={2} value={serviceYears} onChange={(e) => setServiceYears(Number(e.target.value))} className="w-full accent-[#173B59]" />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>{isFa ? 'عمر مفید پوشش رنگ/گالوانیزه (سال)' : 'Protective Coating Life (yr)'}</span>
                  <span className="font-mono font-bold tabular-nums text-[#007AFF]">{coatingLifeYr} yr</span>
                </div>
                <input type="range" min={0} max={25} step={1} value={coatingLifeYr} onChange={(e) => setCoatingLifeYr(Number(e.target.value))} className="w-full accent-[#007AFF]" />
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span>tf (mm)</span>
                    <span className="font-mono font-bold tabular-nums">{tfMm}</span>
                  </div>
                  <input type="range" min={8} max={24} step={0.5} value={tfMm} onChange={(e) => setTfMm(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span>tw (mm)</span>
                    <span className="font-mono font-bold tabular-nums">{twMm}</span>
                  </div>
                  <input type="range" min={5} max={16} step={0.2} value={twMm} onChange={(e) => setTwMm(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>
              </div>

              <label className="flex items-center gap-2 pt-1 cursor-pointer">
                <input type="checkbox" checked={bothFaces} onChange={(e) => setBothFaces(e.target.checked)} className="accent-[#173B59]" />
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {isFa ? 'خوردگی از هر دو وجه ورق (2× نرخ خوردگی)' : 'Corrosion on both exposed faces (2× rate)'}
                </span>
              </label>
            </div>
          </div>

          {/* Results + Cross-Section & Decay Curve SVG */}
          <div className="lg:col-span-7 space-y-4">
            {/* Dual-coded status banner */}
            <div
              className={`rounded-xl border p-3.5 flex items-start gap-3 text-xs ${
                corrosionRes.isPerforated || corrosionRes.mpLossPct > 25
                  ? 'bg-rose-50 dark:bg-rose-950/25 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                  : corrosionRes.compactnessDowngraded || corrosionRes.mpLossPct > 10
                    ? 'bg-amber-50 dark:bg-amber-950/25 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                    : 'bg-emerald-50 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              }`}
            >
              {corrosionRes.isPerforated || corrosionRes.mpLossPct > 25 ? (
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-rose-700 dark:text-rose-400" />
              ) : (
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700 dark:text-emerald-400" />
              )}
              <div className="space-y-1">
                <div className="font-bold text-sm tabular-nums">
                  {corrosionRes.isPerforated
                    ? isFa
                      ? 'سوراخ‌شدن بحرانی جان/بال (FAIL — نیاز فوری به تعویض یا مقاوم‌سازی)'
                      : 'CRITICAL SECTION PERFORATION (FAIL — Immediate Retrofit Needed)'
                    : isFa
                      ? `افت ضخامت کل هر ورق: ${corrosionRes.thicknessLossTotalMm.toFixed(2)} mm · افت ظرفیت خمشی Mp: ${corrosionRes.mpLossPct.toFixed(1)}%`
                      : `Total Plate Loss: ${corrosionRes.thicknessLossTotalMm.toFixed(2)} mm · Flexural Mp Loss: ${corrosionRes.mpLossPct.toFixed(1)}%`}
                </div>
                <div className="text-[11px] tabular-nums">
                  {isFa
                    ? `لاغری بال bf/(2tf): از ${corrosionRes.initialFlangeSlenderness.toFixed(1)} (${corrosionRes.initialCompactness}) به ${corrosionRes.corrodedFlangeSlenderness.toFixed(1)} (${corrosionRes.corrodedCompactness})`
                    : `Flange slenderness bf/(2tf): ${corrosionRes.initialFlangeSlenderness.toFixed(1)} (${corrosionRes.initialCompactness}) → ${corrosionRes.corrodedFlangeSlenderness.toFixed(1)} (${corrosionRes.corrodedCompactness})`}
                </div>
              </div>
            </div>

            {/* KPI Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-3">
                <div className="text-[#647783] dark:text-slate-400">{isFa ? 'ضخامت بال باقی‌مانده' : 'Remaining tf'}</div>
                <div className="text-base font-bold font-mono text-[#173B59] dark:text-white tabular-nums mt-0.5">
                  {corrosionRes.tfRemMm.toFixed(2)} mm
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-3">
                <div className="text-[#647783] dark:text-slate-400">{isFa ? 'ضخامت جان باقی‌مانده' : 'Remaining tw'}</div>
                <div className="text-base font-bold font-mono text-[#173B59] dark:text-white tabular-nums mt-0.5">
                  {corrosionRes.twRemMm.toFixed(2)} mm
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-3">
                <div className="text-[#647783] dark:text-slate-400">{isFa ? 'ممان اینرسی Ix' : 'Remaining Ix'}</div>
                <div className="text-base font-bold font-mono text-[#173B59] dark:text-white tabular-nums mt-0.5">
                  {corrosionRes.remainingIxCm4.toFixed(0)} cm⁴
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-3">
                <div className="text-[#647783] dark:text-slate-400">{isFa ? 'لنگر پلاستیک Mp' : 'Remaining Mp'}</div>
                <div className="text-base font-bold font-mono text-[#0066D6] dark:text-[#64B5FF] tabular-nums mt-0.5">
                  {corrosionRes.remainingMpKnm.toFixed(1)} kN·m
                </div>
              </div>
            </div>

            {/* Dual SVG: Section Loss + Decay Curve */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-3">
              <svg viewBox="0 0 420 190" className="w-full h-auto" role="img" aria-label="Corrosion Section Loss and Flexural Capacity Decay Curve">
                <rect x="0" y="0" width="420" height="190" rx="8" className="fill-white dark:fill-[#122333]" />
                {/* Left: I-Section original vs corroded */}
                <g transform="translate(24, 24)">
                  <text x="48" y="0" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9px] font-bold">
                    {isFa ? 'مقطع سالم و خورده‌شده' : 'Original vs Corroded'}
                  </text>
                  {(() => {
                    const fScale = Math.max(0.08, corrosionRes.tfRemMm / tfMm);
                    const wScale = Math.max(0.08, corrosionRes.twRemMm / twMm);
                    const fH = 18 * fScale;
                    const wW = 14 * wScale;
                    return (
                      <g transform="translate(8, 14)">
                        {/* Original outline */}
                        <path d="M 0 0 H 80 V 18 H 47 V 112 H 80 V 130 H 0 V 112 H 33 V 18 H 0 Z" fill="#007AFF" fillOpacity="0.35" stroke="#0066D6" strokeDasharray="3 2" />
                        {/* Remaining core */}
                        {!corrosionRes.isPerforated && (
                          <>
                            <rect x="0" y={(18 - fH) / 2} width="80" height={fH} fill="#173B59" />
                            <rect x="0" y={112 + (18 - fH) / 2} width="80" height={fH} fill="#173B59" />
                            <rect x={40 - wW / 2} y="16" width={wW} height="98" fill="#173B59" />
                          </>
                        )}
                      </g>
                    );
                  })()}
                </g>

                {/* Right: Mp & Area retention over time */}
                <g transform="translate(152, 18)">
                  <line x1="26" y1="138" x2="246" y2="138" stroke="#647783" strokeWidth="1.2" />
                  <line x1="26" y1="16" x2="26" y2="138" stroke="#647783" strokeWidth="1.2" />
                  <text x="136" y="10" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9px] font-bold">
                    {isFa ? 'منحنی افت ظرفیت خمشی Mp (%) در طول زمان' : 'Flexural Capacity Retention Mp (%) vs. Years'}
                  </text>
                  {/* Coating protection zone shading */}
                  {(() => {
                    const maxYr = corrosionRes.timeline[corrosionRes.timeline.length - 1]?.year || 60;
                    const mapX = (yr: number) => 26 + (yr / maxYr) * 218;
                    const mapY = (pct: number) => 138 - (pct / 100) * 116;
                    const mpPts = corrosionRes.timeline.map((p) => `${mapX(p.year).toFixed(1)},${mapY(p.mpRetentionPct).toFixed(1)}`).join(' ');
                    const areaPts = corrosionRes.timeline.map((p) => `${mapX(p.year).toFixed(1)},${mapY(p.areaRetentionPct).toFixed(1)}`).join(' ');
                    const curX = mapX(serviceYears);
                    const curY = mapY(100 - corrosionRes.mpLossPct);
                    return (
                      <>
                        <rect x="26" y="22" width={Math.max(0, mapX(coatingLifeYr) - 26)} height="116" fill="#059669" fillOpacity="0.1" />
                        <polyline points={areaPts} fill="none" stroke="#647783" strokeWidth="1.6" strokeDasharray="4 2" />
                        <polyline points={mpPts} fill="none" stroke="#173B59" strokeWidth="2.4" />
                        <circle cx={curX} cy={curY} r="4.5" fill="#007AFF" stroke="#173B59" strokeWidth="1.5" />
                        <text x="22" y="25" textAnchor="end" className="fill-[#647783] text-[7.5px]">100%</text>
                        <text x="22" y="82" textAnchor="end" className="fill-[#647783] text-[7.5px]">50%</text>
                        <text x="22" y="140" textAnchor="end" className="fill-[#647783] text-[7.5px]">0%</text>
                        <text x="136" y="155" textAnchor="middle" className="fill-[#647783] text-[8px]">
                          {isFa ? `سن سازه (۰ تا ${maxYr} سال) · ناحیه سبز = محافظت پوشش` : `Service Age (0–${maxYr} yr) · Green = Coating Life`}
                        </text>
                      </>
                    );
                  })()}
                </g>
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* ===================== TAB 3: FATIGUE S-N (AISC APPENDIX 3) ===================== */}
      {activeTab === 'fatigue_sn' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-3.5 text-xs">
            <div className="space-y-1.5">
              <span className="font-bold text-[#173B59] dark:text-slate-200">
                {isFa ? 'رده جزئیات خستگی (AISC Table A-3.1):' : 'Fatigue Detail Category (AISC Table A-3.1):'}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(Object.keys(FATIGUE_CATEGORIES) as FatigueDetailCategory[]).map((cat) => {
                  const spec = FATIGUE_CATEGORIES[cat];
                  const active = fatCat === cat;
                  return (
                    <button
 key={cat}
 type="button"
 onClick={() => setFatCat(cat)}
 className={`px-2.5 py-2 rounded-lg border font-bold text-center transition-colors ${
 active
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-200 border-slate-200 dark:border-slate-700'
 }`}
 >
                      Cat. {spec.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-[#647783] dark:text-slate-300 bg-[#F4F6F8] dark:bg-[#0B1722] rounded-lg p-2.5 border border-slate-200 dark:border-slate-800">
                {isFa ? fatigueRes.categorySpec.descriptionFa : fatigueRes.categorySpec.descriptionEn}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-3.5 space-y-3">
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>{isFa ? 'دامنه تنش چرخه‌ای Δσ' : 'Applied Stress Range Δσ'}</span>
                  <span className="font-mono font-bold tabular-nums text-[#173B59] dark:text-white">{stressRangeMpa} MPa</span>
                </div>
                <input type="range" min={15} max={220} step={5} value={stressRangeMpa} onChange={(e) => setStressRangeMpa(Number(e.target.value))} className="w-full accent-[#173B59]" />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>{isFa ? 'تعداد چرخه طراحی N (میلیون)' : 'Design Cycles N (Millions)'}</span>
                  <span className="font-mono font-bold tabular-nums text-[#007AFF]">{designCyclesMillion.toFixed(1)}M</span>
                </div>
                <input type="range" min={0.2} max={20} step={0.2} value={designCyclesMillion} onChange={(e) => setDesignCyclesMillion(Number(e.target.value))} className="w-full accent-[#007AFF]" />
              </label>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div
              className={`rounded-xl border p-3.5 flex items-start gap-3 text-xs ${
                fatigueRes.pass
                  ? 'bg-emerald-50 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/25 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
              }`}
            >
              {fatigueRes.pass ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700 dark:text-emerald-400" />
              ) : (
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-rose-700 dark:text-rose-400" />
              )}
              <div className="space-y-1">
                <div className="font-bold text-sm tabular-nums">
                  {fatigueRes.pass
                    ? isFa
                      ? `ایمن در برابر خستگی (PASS) — DCR = ${fatigueRes.fatigueDcr.toFixed(2)} ${fatigueRes.isInfiniteLife ? '· عمر بی‌نهایت (Δσ ≤ F_TH)' : ''}`
                      : `FATIGUE ADEQUATE (PASS) — DCR = ${fatigueRes.fatigueDcr.toFixed(2)} ${fatigueRes.isInfiniteLife ? '· Infinite Life' : ''}`
                    : isFa
                      ? `خطر ترک خستگی (FAIL) — DCR = ${fatigueRes.fatigueDcr.toFixed(2)} (Δσ > F_SR)`
                      : `FATIGUE CRACKING RISK (FAIL) — DCR = ${fatigueRes.fatigueDcr.toFixed(2)}`}
                </div>
                <div className="text-[11px] tabular-nums">
                  {isFa
                    ? `دامنه تنش مجاز FSR = ${fatigueRes.allowableStressRangeFsrMpa.toFixed(1)} MPa · آستانه عمر بی‌نهایت F_TH = ${fatigueRes.categorySpec.FthMpa} MPa · چرخه مجاز: ${fatigueRes.allowableCyclesN === null ? '∞ (بی‌نهایت)' : (fatigueRes.allowableCyclesN / 1e6).toFixed(2) + ' میلیون'}`
                    : `Allowable FSR = ${fatigueRes.allowableStressRangeFsrMpa.toFixed(1)} MPa · Threshold F_TH = ${fatigueRes.categorySpec.FthMpa} MPa · Allowable N: ${fatigueRes.allowableCyclesN === null ? '∞' : (fatigueRes.allowableCyclesN / 1e6).toFixed(2) + 'M'}`}
                </div>
              </div>
            </div>

            {/* Log-Log S-N Curve SVG */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-3">
              <svg viewBox="0 0 400 205" className="w-full h-auto" role="img" aria-label="AISC Appendix 3 Log-Log Fatigue S-N Curves">
                <rect x="0" y="0" width="400" height="205" rx="8" className="fill-white dark:fill-[#122333]" />
                <line x1="46" y1="176" x2="368" y2="176" stroke="#647783" strokeWidth="1.3" />
                <line x1="46" y1="22" x2="46" y2="176" stroke="#647783" strokeWidth="1.3" />
                {(Object.keys(FATIGUE_CATEGORIES) as FatigueDetailCategory[]).map((c) => {
                  const isSel = c === fatCat;
                  return (
                    <polyline
                      key={c}
                      points={fatigueSvgHelper.buildCurve(c)}
                      fill="none"
                      stroke={isSel ? '#173B59' : '#647783'}
                      strokeOpacity={isSel ? 1 : 0.35}
                      strokeWidth={isSel ? 2.8 : 1.2}
                    />
                  );
                })}
                {/* Operating Point */}
                <circle
                  cx={fatigueSvgHelper.mapX(designCyclesMillion * 1e6)}
                  cy={fatigueSvgHelper.mapY(stressRangeMpa)}
                  r="5"
                  fill={fatigueRes.pass ? '#059669' : '#DC2626'}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                <text x="208" y="15" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9.5px] font-bold">
                  {isFa ? `منحنی لگاریتمی S–N (AISC Appendix 3) — رده فعال: ${fatigueRes.categorySpec.label}` : `Log–Log Fatigue S–N Curves — Active Category: ${fatigueRes.categorySpec.label}`}
                </text>
                <text x="42" y="34" textAnchor="end" className="fill-[#647783] text-[7.5px]">300</text>
                <text x="42" y="82" textAnchor="end" className="fill-[#647783] text-[7.5px]">100</text>
                <text x="42" y="138" textAnchor="end" className="fill-[#647783] text-[7.5px]">30</text>
                <text x="42" y="176" textAnchor="end" className="fill-[#647783] text-[7.5px]">10</text>
                <text x="208" y="195" textAnchor="middle" className="fill-[#647783] text-[8.5px]">
                  {isFa ? 'تعداد چرخه N (مقیاس لگاریتمی از 5×10⁴ تا 10⁸)' : 'Number of Cycles N (Log Scale: 5×10⁴ to 10⁸)'}
                </text>
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* ===================== TAB 4: FIRE PROTECTION & AWS D1.1 NDT MATRIX ===================== */}
      {activeTab === 'fire_ndt' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Fire Controls */}
          <div className="lg:col-span-5 space-y-3.5 text-xs">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-3.5 space-y-3">
              <div className="font-bold text-[#173B59] dark:text-white">
                {isFa ? 'افت مقاومت فولاد در حریق (EN 1993-1-2)' : 'Steel Fire Strength Retention (EN 1993-1-2)'}
              </div>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>{isFa ? 'دمای فولاد θ_a' : 'Steel Temperature θ_a'}</span>
                  <span className="font-mono font-bold tabular-nums text-rose-700 dark:text-rose-400">{steelTempC} °C</span>
                </div>
                <input type="range" min={20} max={900} step={10} value={steelTempC} onChange={(e) => setSteelTempC(Number(e.target.value))} className="w-full accent-[#173B59]" />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>{isFa ? 'نسبت بهره‌برداری بار در حریق μ₀' : 'Fire Load Ratio μ₀'}</span>
                  <span className="font-mono font-bold tabular-nums text-[#173B59] dark:text-white">{loadRatioMu0.toFixed(2)}</span>
                </div>
                <input type="range" min={0.2} max={0.85} step={0.05} value={loadRatioMu0} onChange={(e) => setLoadRatioMu0(Number(e.target.value))} className="w-full accent-[#007AFF]" />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span>{isFa ? 'ضریب مقطع Hp/A' : 'Section Factor Hp/A'}</span>
                  <span className="font-mono font-bold tabular-nums">{sectionFactor} m⁻¹</span>
                </div>
                <input type="range" min={80} max={280} step={10} value={sectionFactor} onChange={(e) => setSectionFactor(Number(e.target.value))} className="w-full accent-[#173B59]" />
              </label>

              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {(
                  [
                    ['UNPROTECTED', 'بدون پوشش', 'Unprotected'],
                    ['INTUMESCENT_PAINT', 'رنگ منبسط‌شونده', 'Intumescent'],
                    ['SFRM_SPRAY', 'پاشش معدنی SFRM', 'Mineral SFRM'],
                    ['GYPSUM_BOARD', 'برد ضدحریق', 'Fire Board'],
                  ] as const
                ).map(([id, fa, en]) => (
                  <button
 key={id}
 type="button"
 onClick={() => setProtection(id)}
 className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold ${
 protection === id
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-white dark:bg-[#122333] text-[#647783] dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                    {isFa ? fa : en}
                  </button>
                ))}
              </div>
            </div>

            {/* AWS D1.1 NDT Interactive Selector */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-3.5 space-y-2.5">
              <div className="font-bold text-[#173B59] dark:text-white">
                {isFa ? 'انتخابگر روش بازرسی غیرمخرب جوش (AWS D1.1 NDT):' : 'AWS D1.1 Non-Destructive Testing (NDT) Selector:'}
              </div>
              <div className="flex items-center gap-1.5">
                {AWS_NDT_METHODS.map((m) => (
                  <button
 key={m.code}
 type="button"
 onClick={() => setSelectedNdt(m.code)}
 className={`flex-1 py-1.5 rounded-lg font-mono font-bold text-xs border ${
 selectedNdt === m.code
 ? 'bg-[#173B59] text-white border-[#007AFF]'
 : 'bg-white dark:bg-[#122333] text-[#173B59] dark:text-slate-200 border-slate-200 dark:border-slate-700'
 }`}
 >
                    {m.code}
                  </button>
                ))}
              </div>
              <div className="space-y-1 text-[11px] leading-relaxed">
                <div className="font-bold text-[#173B59] dark:text-[#64B5FF]">
                  {isFa ? activeNdtSpec.nameFa : activeNdtSpec.nameEn}
                </div>
                <p className="text-slate-700 dark:text-slate-300">
                  <strong>{isFa ? 'عمق کشف:' : 'Depth:'}</strong> {activeNdtSpec.depthCapabilityFa}
                </p>
                <p className="text-slate-700 dark:text-slate-300">
                  <strong>{isFa ? 'کاربرد بهینه:' : 'Best for:'}</strong> {activeNdtSpec.bestWeldTypesFa}
                </p>
                <p className="text-[#647783] dark:text-slate-400">
                  <strong>{isFa ? 'محدودیت:' : 'Limit:'}</strong> {activeNdtSpec.limitationsFa}
                </p>
              </div>
            </div>
          </div>

          {/* Fire Results + Retention Curve SVG */}
          <div className="lg:col-span-7 space-y-4">
            <div
              className={`rounded-xl border p-3.5 flex items-start gap-3 text-xs ${
                fireRes.isSafeAtCurrentTemp
                  ? 'bg-emerald-50 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/25 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
              }`}
            >
              {fireRes.isSafeAtCurrentTemp ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700 dark:text-emerald-400" />
              ) : (
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-rose-700 dark:text-rose-400" />
              )}
              <div className="space-y-1 tabular-nums">
                <div className="font-bold text-sm">
                  {fireRes.isSafeAtCurrentTemp
                    ? isFa
                      ? `مقاوم در دمای ${steelTempC}°C (PASS) — دمای بحرانی فروریزش Tcr = ${fireRes.criticalTempC.toFixed(0)}°C`
                      : `STABLE AT ${steelTempC}°C (PASS) — Critical Collapse Temp Tcr = ${fireRes.criticalTempC.toFixed(0)}°C`
                    : isFa
                      ? `فروریزش حرارتی در ${steelTempC}°C (FAIL) — از Tcr = ${fireRes.criticalTempC.toFixed(0)}°C عبور کرده است!`
                      : `THERMAL COLLAPSE AT ${steelTempC}°C (FAIL) — Exceeded Tcr = ${fireRes.criticalTempC.toFixed(0)}°C!`}
                </div>
                <div className="text-[11px]">
                  {isFa
                    ? `ضریب ابقای تسلیم ky,θ = ${fireRes.kyTheta.toFixed(2)} · ضریب ابقای مدول الاستیسیته kE,θ = ${fireRes.kETheta.toFixed(2)} · تخمین زمان مقاومت حریق: ~${fireRes.estimatedFireRatingMin.toFixed(0)} دقیقه`
                    : `Yield retention ky,θ = ${fireRes.kyTheta.toFixed(2)} · Stiffness kE,θ = ${fireRes.kETheta.toFixed(2)} · Est. Fire Resistance: ~${fireRes.estimatedFireRatingMin.toFixed(0)} min`}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-3">
              <svg viewBox="0 0 390 205" className="w-full h-auto" role="img" aria-label="Eurocode 3 Elevated Temperature Retention Factors for Structural Steel">
                <rect x="0" y="0" width="390" height="205" rx="8" className="fill-white dark:fill-[#122333]" />
                <line x1="42" y1="176" x2="366" y2="176" stroke="#647783" strokeWidth="1.3" />
                <line x1="42" y1="24" x2="42" y2="176" stroke="#647783" strokeWidth="1.3" />

                {/* Utilization horizontal threshold line */}
                <line
                  x1="42"
                  y1={fireCurveData.mapY(loadRatioMu0)}
                  x2="364"
                  y2={fireCurveData.mapY(loadRatioMu0)}
                  stroke="#007AFF"
                  strokeWidth="1.6"
                  strokeDasharray="4 3"
                />
                <text x="360" y={fireCurveData.mapY(loadRatioMu0) - 4} textAnchor="end" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8px] font-bold">
                  μ₀ = {loadRatioMu0.toFixed(2)}
                </text>

                {/* kE curve (slate dashed) and ky curve (navy solid) */}
                <polyline points={fireCurveData.kEPts} fill="none" stroke="#647783" strokeWidth="2" strokeDasharray="5 3" />
                <polyline points={fireCurveData.kyPts} fill="none" stroke="#173B59" strokeWidth="2.8" />

                {/* Current temperature point */}
                <circle
                  cx={fireCurveData.mapX(steelTempC)}
                  cy={fireCurveData.mapY(fireRes.kyTheta)}
                  r="5"
                  fill={fireRes.isSafeAtCurrentTemp ? '#059669' : '#DC2626'}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />

                <text x="204" y="15" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9.5px] font-bold">
                  {isFa ? 'منحنی افت تسلیم (ky,θ) و سختی (kE,θ) فولاد در حریق — EN 1993-1-2' : 'Steel Yield (ky,θ) & Stiffness (kE,θ) Fire Degradation — EN 1993-1-2'}
                </text>
                <text x="36" y="36" textAnchor="end" className="fill-[#647783] text-[7.5px]">1.0</text>
                <text x="36" y="108" textAnchor="end" className="fill-[#647783] text-[7.5px]">0.5</text>
                <text x="36" y="176" textAnchor="end" className="fill-[#647783] text-[7.5px]">0.0</text>
                <text x="204" y="195" textAnchor="middle" className="fill-[#647783] text-[8.5px]">
                  {isFa ? 'دمای فولاد θ_a (°C) · خط پر: ky,θ · خط‌چین: kE,θ' : 'Steel Temperature θ_a (°C) · Solid: ky,θ · Dashed: kE,θ'}
                </text>
              </svg>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
