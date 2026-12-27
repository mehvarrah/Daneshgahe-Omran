import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Beaker,
  CheckCircle2,
  Droplets,
  FlaskConical,
  Layers,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  analyzeAdmixtureScmDosage,
  analyzeFreshSlumpWorkability,
  designConcreteMixACI211,
  type AdmixtureClassId,
  type AggShapeId,
  type ExposureClassId,
  type MaxAggSizeMm,
  type MixDesignACI211Input,
  type RiskLevelId,
  type ScmTypeId,
} from '../../lib/concrete/concrete_tech_labs';

export type ConcreteMixFreshTab = 'mix_design_aci211' | 'slump_workability' | 'admixture_scm';

interface ConcreteMixFreshLabProps {
  langMode: LangMode;
  defaultTab?: ConcreteMixFreshTab;
}

const DEFAULT_MIX_INPUT: MixDesignACI211Input = {
  fcSpecified_MPa: 30,
  knownStdDev_MPa: 0,
  exposureClass: 'moderate_wet',
  airEntrained: false,
  slump_mm: 100,
  dMax_mm: 19,
  pceWaterReductionPct: 10,
  scmType: 'none',
  scmReplacementPct: 0,
  sandFM: 2.8,
  dryRoddedUnitWeightCA: 1600,
  gCement: 3.15,
  gCA: 2.68,
  gFA: 2.65,
  gravelAbsPct: 1.2,
  gravelTotalMoistPct: 2.5,
  sandAbsPct: 1.8,
  sandTotalMoistPct: 5.2,
  trialBatchVolume_L: 30,
};

export const ConcreteMixFreshLab: React.FC<ConcreteMixFreshLabProps> = ({
  langMode,
  defaultTab = 'mix_design_aci211',
}) => {
  const showFa = langMode !== 'en';
  const showEn = langMode !== 'fa';
  const [activeTab, setActiveTab] = useState<ConcreteMixFreshTab>(defaultTab);

  // ---------------- Tab 1: Lab 4 (ACI 211.1 Mix Design) ----------------
  const [mixInput, setMixInput] = useState<MixDesignACI211Input>(DEFAULT_MIX_INPUT);

  const mixResult = useMemo(() => designConcreteMixACI211(mixInput), [mixInput]);

  const applyMixPreset = (preset: 'normal_c25' | 'marine_c35' | 'freeze_thaw' | 'hpc_c45') => {
    if (preset === 'normal_c25') {
      setMixInput({
        ...DEFAULT_MIX_INPUT,
        fcSpecified_MPa: 25,
        knownStdDev_MPa: 0,
        exposureClass: 'indoor_mild',
        airEntrained: false,
        slump_mm: 90,
        dMax_mm: 19,
        pceWaterReductionPct: 0,
        scmType: 'none',
        scmReplacementPct: 0,
        gravelTotalMoistPct: 2.0,
        sandTotalMoistPct: 4.8,
      });
    } else if (preset === 'marine_c35') {
      setMixInput({
        ...DEFAULT_MIX_INPUT,
        fcSpecified_MPa: 35,
        knownStdDev_MPa: 3.2,
        exposureClass: 'marine_chloride',
        airEntrained: false,
        slump_mm: 140,
        dMax_mm: 19,
        pceWaterReductionPct: 16,
        scmType: 'ggbfs_slag',
        scmReplacementPct: 30,
        gravelTotalMoistPct: 2.4,
        sandTotalMoistPct: 5.5,
      });
    } else if (preset === 'freeze_thaw') {
      setMixInput({
        ...DEFAULT_MIX_INPUT,
        fcSpecified_MPa: 32,
        knownStdDev_MPa: 3.5,
        exposureClass: 'freeze_thaw',
        airEntrained: true,
        slump_mm: 75,
        dMax_mm: 25,
        pceWaterReductionPct: 8,
        scmType: 'fly_ash_f',
        scmReplacementPct: 20,
        gravelTotalMoistPct: 1.8,
        sandTotalMoistPct: 4.5,
      });
    } else {
      setMixInput({
        ...DEFAULT_MIX_INPUT,
        fcSpecified_MPa: 45,
        knownStdDev_MPa: 3.0,
        exposureClass: 'moderate_wet',
        airEntrained: false,
        slump_mm: 150,
        dMax_mm: 12.5,
        pceWaterReductionPct: 20,
        scmType: 'silica_fume',
        scmReplacementPct: 8,
        sandFM: 2.9,
        gravelTotalMoistPct: 1.6,
        sandTotalMoistPct: 4.0,
      });
    }
  };

  // ---------------- Tab 2: Lab 3 (ASTM C143 Slump & Fresh Concrete) ----------------
  const [slumpWcm, setSlumpWcm] = useState(0.46);
  const [slumpWater, setSlumpWater] = useState(185);
  const [slumpPce, setSlumpPce] = useState(0.4);
  const [slumpDmax, setSlumpDmax] = useState<MaxAggSizeMm>(19);
  const [slumpShape, setSlumpShape] = useState<AggShapeId>('subangular');
  const [slumpSandRatio, setSlumpSandRatio] = useState(39);
  const [slumpAir, setSlumpAir] = useState(2.0);
  const [slumpTemp, setSlumpTemp] = useState(22);

  const slumpResult = useMemo(
    () =>
      analyzeFreshSlumpWorkability({
        wcm: slumpWcm,
        water_kgm3: slumpWater,
        pceDosagePct: slumpPce,
        dMax_mm: slumpDmax,
        aggShape: slumpShape,
        sandRatioPct: slumpSandRatio,
        airPct: slumpAir,
        ambientTemp_C: slumpTemp,
      }),
    [slumpWcm, slumpWater, slumpPce, slumpDmax, slumpShape, slumpSandRatio, slumpAir, slumpTemp]
  );

  const applySlumpPreset = (preset: 'beam' | 'pavement' | 'pumped_pce' | 'overwatered') => {
    if (preset === 'beam') {
      setSlumpWcm(0.46);
      setSlumpWater(185);
      setSlumpPce(0.35);
      setSlumpDmax(19);
      setSlumpShape('subangular');
      setSlumpSandRatio(39);
      setSlumpAir(2.0);
      setSlumpTemp(22);
    } else if (preset === 'pavement') {
      setSlumpWcm(0.42);
      setSlumpWater(165);
      setSlumpPce(0.0);
      setSlumpDmax(25);
      setSlumpShape('crushed');
      setSlumpSandRatio(36);
      setSlumpAir(5.5);
      setSlumpTemp(20);
    } else if (preset === 'pumped_pce') {
      setSlumpWcm(0.40);
      setSlumpWater(172);
      setSlumpPce(1.1);
      setSlumpDmax(19);
      setSlumpShape('subangular');
      setSlumpSandRatio(41);
      setSlumpAir(2.0);
      setSlumpTemp(26);
    } else {
      setSlumpWcm(0.64);
      setSlumpWater(222);
      setSlumpPce(0.5);
      setSlumpDmax(19);
      setSlumpShape('rounded');
      setSlumpSandRatio(31);
      setSlumpAir(1.5);
      setSlumpTemp(35);
    }
  };

  // ---------------- Tab 3: CT-06 Admixture & SCM Dosage Explorer ----------------
  const [admBinder, setAdmBinder] = useState(400);
  const [admScmType, setAdmScmType] = useState<ScmTypeId>('ggbfs_slag');
  const [admScmPct, setAdmScmPct] = useState(25);
  const [admClass, setAdmClass] = useState<AdmixtureClassId>('type_f_pce');
  const [admDosage, setAdmDosage] = useState(1.0);
  const [admSg, setAdmSg] = useState(1.08);
  const [admSolids, setAdmSolids] = useState(35);

  const admResult = useMemo(
    () =>
      analyzeAdmixtureScmDosage({
        totalBinder_kgm3: admBinder,
        scmType: admScmType,
        scmReplacementPct: admScmPct,
        admixtureClass: admClass,
        dosagePctByBinder: admDosage,
        admixtureSg: admSg,
        admixtureSolidsPct: admSolids,
      }),
    [admBinder, admScmType, admScmPct, admClass, admDosage, admSg, admSolids]
  );

  const applyAdmPreset = (preset: 'pce_slag' | 'sf_hpc' | 'aea_fa' | 'retarder_hot') => {
    if (preset === 'pce_slag') {
      setAdmBinder(400);
      setAdmScmType('ggbfs_slag');
      setAdmScmPct(25);
      setAdmClass('type_f_pce');
      setAdmDosage(1.0);
      setAdmSg(1.08);
      setAdmSolids(35);
    } else if (preset === 'sf_hpc') {
      setAdmBinder(460);
      setAdmScmType('silica_fume');
      setAdmScmPct(8);
      setAdmClass('type_f_pce');
      setAdmDosage(1.4);
      setAdmSg(1.09);
      setAdmSolids(36);
    } else if (preset === 'aea_fa') {
      setAdmBinder(360);
      setAdmScmType('fly_ash_f');
      setAdmScmPct(20);
      setAdmClass('c260_aea');
      setAdmDosage(0.15);
      setAdmSg(1.02);
      setAdmSolids(15);
    } else {
      setAdmBinder(380);
      setAdmScmType('none');
      setAdmScmPct(0);
      setAdmClass('type_b_retarder');
      setAdmDosage(0.45);
      setAdmSg(1.15);
      setAdmSolids(38);
    }
  };

  const riskBadgeText = (risk: RiskLevelId) => {
    if (risk === 'low') return showFa && showEn ? 'کم / Low' : showFa ? 'کم' : 'Low';
    if (risk === 'moderate') return showFa && showEn ? 'متوسط / Moderate' : showFa ? 'متوسط' : 'Moderate';
    return showFa && showEn ? 'بالا / High' : showFa ? 'بالا' : 'High';
  };

  const riskColorClass = (risk: RiskLevelId) =>
    risk === 'low'
      ? 'text-teal-700 dark:text-teal-300'
      : risk === 'moderate'
      ? 'text-amber-700 dark:text-amber-300'
      : 'text-rose-700 dark:text-rose-400';

  const tabs: { id: ConcreteMixFreshTab; fa: string; en: string; icon: React.ReactNode }[] = [
    {
      id: 'mix_design_aci211',
      fa: 'آزمایشگاه ۴: طرح اختلاط ACI 211.1',
      en: 'Lab 4: ACI 211.1 Mix Design',
      icon: <Layers className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'slump_workability',
      fa: 'آزمایشگاه ۳: اسلامپ و بتن تازه',
      en: 'Lab 3: Slump & Fresh Concrete',
      icon: <Droplets className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'admixture_scm',
      fa: 'کاوشگر افزودنی‌ها و مکمل‌های سیمانی',
      en: 'Admixture & SCM Dosage',
      icon: <FlaskConical className="w-4 h-4 shrink-0" />,
    },
  ];

  // Dynamic Abrams cone geometry for Tab 2 SVG (mold height 120px = 300mm -> 0.4 px/mm)
  const slumpPx = slumpResult.ok ? Math.min(100, Math.max(4, slumpResult.estimatedSlump_mm * 0.4)) : 36;
  const coneTopY = 36 + slumpPx;
  const coneSpread = slumpResult.ok ? Math.min(46, Math.round(slumpResult.estimatedSlump_mm * 0.19)) : 18;

  return (
    <section
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2A] overflow-hidden"
      aria-label={showFa ? 'آزمایشگاه مجازی طرح اختلاط و بتن تازه' : 'Virtual Mix Design & Fresh Concrete Lab'}
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Beaker className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0" />
            <div>
              {showFa && (
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                  آزمایشگاه تعاملی طرح اختلاط، بتن تازه و افزودنی‌ها (فاز ۴)
                </h3>
              )}
              {showEn && (
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Interactive Concrete Mix Design, Fresh Workability &amp; Admixture Laboratory (SI)
                </p>
              )}
            </div>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            ACI 211.1 · ASTM C143 · ASTM C494
          </div>
        </div>

        {/* Tab Strip */}
        <div className="mt-3 flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
 active
 ? 'bg-teal-700 text-white border-teal-700 dark:bg-teal-600 dark:border-teal-600'
 : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-teal-500'
 }`}
 >
                {tab.icon}
                <span>{showFa ? tab.fa : tab.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: LAB 4 — ACI 211.1 COMPLETE MIX DESIGN                          */}
      {/* ===================================================================== */}
      {activeTab === 'mix_design_aci211' && (
        <div className="p-5 space-y-5">
          {/* Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {showFa ? 'سناریوهای آماده:' : 'Presets:'}
            </span>
            {(
              [
                { id: 'normal_c25', fa: 'قاب متعارف C25', en: 'Normal C25 Frame' },
                { id: 'marine_c35', fa: 'دریایی کلریدی C35 + سرباره', en: 'Marine C35 + Slag' },
                { id: 'freeze_thaw', fa: 'یخ‌بندان هوادار + خاکستر بادی', en: 'Freeze-Thaw AE + Fly Ash' },
                { id: 'hpc_c45', fa: 'پرمقاومت C45 + میکروسیلیس', en: 'HPC C45 + Silica Fume' },
              ] as const
            ).map((p) => (
              <button
 key={p.id}
 type="button"
 onClick={() => applyMixPreset(p.id)}
 className="px-2.5 py-1.5 rounded-md text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:border-teal-600 transition-colors whitespace-nowrap shrink-0"
 >
                {showFa ? p.fa : p.en}
              </button>
            ))}
          </div>

          {/* Two-Zone Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Controls Column */}
            <div className="lg:col-span-5 space-y-4 rounded-lg border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/40 dark:bg-slate-900/30">
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {showFa ? 'مقاومت مشخصه f\'c (MPa)' : 'Specified f\'c (MPa)'}
                  </span>
                  <input
                    type="number"
                    min={15}
                    max={65}
                    step={1}
                    value={mixInput.fcSpecified_MPa}
                    onChange={(e) => setMixInput({ ...mixInput, fcSpecified_MPa: Number(e.target.value) })}
                    className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                  />
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {showFa ? 'انحراف معیار s (۰=نامعلوم)' : 'Plant Std Dev s (0=N/A)'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    step={0.1}
                    value={mixInput.knownStdDev_MPa ?? 0}
                    onChange={(e) => setMixInput({ ...mixInput, knownStdDev_MPa: Number(e.target.value) })}
                    className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                  />
                </label>

                <label className="block text-xs col-span-2">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {showFa ? 'شرایط محیطی (دوام و حداکثر w/cm)' : 'Exposure Class (Durability max w/cm)'}
                  </span>
                  <select
                    value={mixInput.exposureClass}
                    onChange={(e) => {
                      const nextExp = e.target.value as ExposureClassId;
                      setMixInput({
                        ...mixInput,
                        exposureClass: nextExp,
                        airEntrained: nextExp === 'freeze_thaw' ? true : mixInput.airEntrained,
                      });
                    }}
                    className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                  >
                    <option value="indoor_mild">{showFa ? 'داخلی ملایم (w/cm ≤ 0.65)' : 'Indoor Mild (w/cm ≤ 0.65)'}</option>
                    <option value="moderate_wet">{showFa ? 'مرطوب متوسط (w/cm ≤ 0.50)' : 'Moderate Wet (w/cm ≤ 0.50)'}</option>
                    <option value="freeze_thaw">{showFa ? 'یخ‌بندان و ذوب شدید (w/cm ≤ 0.45)' : 'Freeze-Thaw (w/cm ≤ 0.45)'}</option>
                    <option value="marine_chloride">{showFa ? 'دریایی / کلرید شدید (w/cm ≤ 0.40)' : 'Marine / Chloride (w/cm ≤ 0.40)'}</option>
                    <option value="severe_sulfate">{showFa ? 'سولفات شدید (w/cm ≤ 0.45)' : 'Severe Sulfate (w/cm ≤ 0.45)'}</option>
                  </select>
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {showFa ? 'اسلامپ هدف (mm)' : 'Target Slump (mm)'}
                  </span>
                  <input
                    type="number"
                    min={25}
                    max={220}
                    step={5}
                    value={mixInput.slump_mm}
                    onChange={(e) => setMixInput({ ...mixInput, slump_mm: Number(e.target.value) })}
                    className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                  />
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {showFa ? 'حداکثر اندازه شن d_max' : 'Max Agg Size d_max'}
                  </span>
                  <select
                    value={mixInput.dMax_mm}
                    onChange={(e) => setMixInput({ ...mixInput, dMax_mm: Number(e.target.value) as MaxAggSizeMm })}
                    className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                  >
                    <option value={12.5}>12.5 mm</option>
                    <option value={19}>19 mm</option>
                    <option value={25}>25 mm</option>
                    <option value={37.5}>37.5 mm</option>
                  </select>
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {showFa ? 'کاهش آب PCE (٪)' : 'PCE Water Red. (%)'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    step={1}
                    value={mixInput.pceWaterReductionPct}
                    onChange={(e) => setMixInput({ ...mixInput, pceWaterReductionPct: Number(e.target.value) })}
                    className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                  />
                </label>

                <label className="flex items-center gap-2 text-xs pt-5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mixInput.airEntrained}
                    onChange={(e) => setMixInput({ ...mixInput, airEntrained: e.target.checked })}
                    className="rounded border-slate-300 text-teal-700"
                  />
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {showFa ? 'حباب‌هوادار (AE)' : 'Air-Entrained (AE)'}
                  </span>
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {showFa ? 'مکمل سیمانی (SCM)' : 'SCM Type'}
                  </span>
                  <select
                    value={mixInput.scmType}
                    onChange={(e) => {
                      const nextScm = e.target.value as ScmTypeId;
                      setMixInput({
                        ...mixInput,
                        scmType: nextScm,
                        scmReplacementPct:
                          nextScm === 'none'
                            ? 0
                            : nextScm === 'silica_fume'
                            ? 8
                            : nextScm === 'fly_ash_f'
                            ? 20
                            : 30,
                      });
                    }}
                    className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                  >
                    <option value="none">{showFa ? 'بدون SCM' : 'None (OPC only)'}</option>
                    <option value="ggbfs_slag">{showFa ? 'سرباره GGBFS (SG=2.90)' : 'GGBFS Slag (SG=2.90)'}</option>
                    <option value="fly_ash_f">{showFa ? 'خاکستر بادی F (SG=2.35)' : 'Fly Ash F (SG=2.35)'}</option>
                    <option value="silica_fume">{showFa ? 'میکروسیلیس (SG=2.20)' : 'Silica Fume (SG=2.20)'}</option>
                  </select>
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {showFa ? 'جایگزینی SCM (٪)' : 'SCM Replacement (%)'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    step={1}
                    disabled={mixInput.scmType === 'none'}
                    value={mixInput.scmType === 'none' ? 0 : mixInput.scmReplacementPct}
                    onChange={(e) => setMixInput({ ...mixInput, scmReplacementPct: Number(e.target.value) })}
                    className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums disabled:opacity-50"
                  />
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {showFa ? 'مدول نرمی ماسه (FM)' : 'Sand FM'}
                  </span>
                  <input
                    type="number"
                    min={2.2}
                    max={3.2}
                    step={0.1}
                    value={mixInput.sandFM}
                    onChange={(e) => setMixInput({ ...mixInput, sandFM: Number(e.target.value) })}
                    className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                  />
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {showFa ? 'جرم حجمی خشک شن (kg/m³)' : 'Dry-Rodded CA (kg/m³)'}
                  </span>
                  <input
                    type="number"
                    min={1350}
                    max={1850}
                    step={10}
                    value={mixInput.dryRoddedUnitWeightCA}
                    onChange={(e) => setMixInput({ ...mixInput, dryRoddedUnitWeightCA: Number(e.target.value) })}
                    className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                  />
                </label>
              </div>

              {/* Field Moisture Correction Sub-panel */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">
                  {showFa ? 'تصحیح رطوبت کارگاهی (SSD → Field) و بچ آزمایشی' : 'Field Moisture Correction & Trial Batch'}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <label className="block text-[11px]">
                    <span className="text-slate-600 dark:text-slate-400">{showFa ? 'جذب شن ٪' : 'CA Abs %'}</span>
                    <input
                      type="number"
                      min={0}
                      max={6}
                      step={0.1}
                      value={mixInput.gravelAbsPct}
                      onChange={(e) => setMixInput({ ...mixInput, gravelAbsPct: Number(e.target.value) })}
                      className="mt-0.5 w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs tabular-nums"
                    />
                  </label>
                  <label className="block text-[11px]">
                    <span className="text-slate-600 dark:text-slate-400">{showFa ? 'رطوبت کل شن ٪' : 'CA Moist %'}</span>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      step={0.1}
                      value={mixInput.gravelTotalMoistPct}
                      onChange={(e) => setMixInput({ ...mixInput, gravelTotalMoistPct: Number(e.target.value) })}
                      className="mt-0.5 w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs tabular-nums"
                    />
                  </label>
                  <label className="block text-[11px]">
                    <span className="text-slate-600 dark:text-slate-400">{showFa ? 'جذب ماسه ٪' : 'FA Abs %'}</span>
                    <input
                      type="number"
                      min={0}
                      max={6}
                      step={0.1}
                      value={mixInput.sandAbsPct}
                      onChange={(e) => setMixInput({ ...mixInput, sandAbsPct: Number(e.target.value) })}
                      className="mt-0.5 w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs tabular-nums"
                    />
                  </label>
                  <label className="block text-[11px]">
                    <span className="text-slate-600 dark:text-slate-400">{showFa ? 'رطوبت کل ماسه ٪' : 'FA Moist %'}</span>
                    <input
                      type="number"
                      min={0}
                      max={14}
                      step={0.1}
                      value={mixInput.sandTotalMoistPct}
                      onChange={(e) => setMixInput({ ...mixInput, sandTotalMoistPct: Number(e.target.value) })}
                      className="mt-0.5 w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs tabular-nums"
                    />
                  </label>
                  <label className="block text-[11px] col-span-2 sm:col-span-1">
                    <span className="text-slate-600 dark:text-slate-400">{showFa ? 'حجم بچ (L)' : 'Trial (L)'}</span>
                    <input
                      type="number"
                      min={5}
                      max={200}
                      step={5}
                      value={mixInput.trialBatchVolume_L}
                      onChange={(e) => setMixInput({ ...mixInput, trialBatchVolume_L: Number(e.target.value) })}
                      className="mt-0.5 w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs tabular-nums"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Output Column */}
            <div className="lg:col-span-7 space-y-4">
              {!mixResult.ok ? (
                <div className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-4 text-xs text-rose-800 dark:text-rose-200">
                  {showFa ? mixResult.errorFa : mixResult.errorEn}
                </div>
              ) : (
                <>
                  {/* KPI Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/50 dark:bg-slate-900/40">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {showFa ? 'مقاومت هدف f\'cr' : 'Target f\'cr'}
                      </div>
                      <div className="mt-1 text-base font-bold text-slate-900 dark:text-white tabular-nums">
                        {mixResult.fcr_MPa.toFixed(1)} MPa
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/50 dark:bg-slate-900/40">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {showFa ? 'نسبت حاکم w/cm' : 'Governing w/cm'}
                      </div>
                      <div className="mt-1 text-base font-bold text-teal-700 dark:text-teal-300 tabular-nums">
                        {mixResult.governingWcm.toFixed(3)}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {mixResult.governingCriterion === 'durability'
                          ? showFa
                            ? 'حاکم: دوام'
                            : 'Durability governs'
                          : showFa
                          ? 'حاکم: مقاومت'
                          : 'Strength governs'}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/50 dark:bg-slate-900/40">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {showFa ? 'کل مواد سیمانی' : 'Total Binder'}
                      </div>
                      <div className="mt-1 text-base font-bold text-slate-900 dark:text-white tabular-nums">
                        {mixResult.totalBinder_kgm3.toFixed(0)} kg/m³
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/50 dark:bg-slate-900/40">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {showFa ? 'چگالی بتن تازه' : 'Fresh Density'}
                      </div>
                      <div className="mt-1 text-base font-bold text-slate-900 dark:text-white tabular-nums">
                        {mixResult.freshDensityField_kgm3.toFixed(0)} kg/m³
                      </div>
                    </div>
                  </div>

                  {/* Absolute Volume Stacked Bar SVG */}
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {showFa ? 'توزیع حجم مطلق در ۱.۰۰۰ مترمکعب بتن' : 'Absolute Volume Budget per 1.000 m³'}
                      </span>
                      <span className="font-mono text-[11px] text-teal-700 dark:text-teal-300 tabular-nums">
                        ΣV = {mixResult.volumeSum_m3.toFixed(3)} m³ · Paste {mixResult.pasteVolumePct.toFixed(1)}% · Sand/Agg {mixResult.sandToTotalAggPct.toFixed(1)}%
                      </span>
                    </div>
                    <svg viewBox="0 0 500 36" className="w-full h-9" role="img" aria-label="Absolute Volume Stacked Bar">
                      {(() => {
                        const segs = [
                          { key: 'cement', v: mixResult.vCement_m3, color: '#334155', label: 'OPC' },
                          { key: 'scm', v: mixResult.vScm_m3, color: '#6366f1', label: 'SCM' },
                          { key: 'water', v: mixResult.vWater_m3, color: '#0284c7', label: 'H₂O' },
                          { key: 'air', v: mixResult.vAir_m3, color: '#94a3b8', label: 'Air' },
                          { key: 'ca', v: mixResult.vCoarse_m3, color: '#007AFF', label: 'CA' },
                          { key: 'fa', v: mixResult.vFine_m3, color: '#0f766e', label: 'FA' },
                        ];
                        let x = 0;
                        return segs.map((s) => {
                          const w = Math.max(0, s.v * 500);
                          const curX = x;
                          x += w;
                          return (
                            <g key={s.key}>
                              <rect x={curX} y={4} width={w} height={28} fill={s.color} />
                              {w > 34 && (
                                <text
                                  x={curX + w / 2}
                                  y={22}
                                  textAnchor="middle"
                                  className="fill-white text-[10px] font-bold"
                                >
                                  {s.label} {(s.v * 100).toFixed(0)}%
                                </text>
                              )}
                            </g>
                          );
                        });
                      })()}
                    </svg>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                      <span>OPC: {mixResult.vCement_m3.toFixed(3)} m³</span>
                      {mixResult.vScm_m3 > 0 && <span>SCM: {mixResult.vScm_m3.toFixed(3)} m³</span>}
                      <span>H₂O: {mixResult.vWater_m3.toFixed(3)} m³</span>
                      <span>Air: {mixResult.vAir_m3.toFixed(3)} m³</span>
                      <span>CA: {mixResult.vCoarse_m3.toFixed(3)} m³</span>
                      <span>FA: {mixResult.vFine_m3.toFixed(3)} m³</span>
                    </div>
                  </div>

                  {/* Batch Proportions Table */}
                  <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-xs text-right">
                      <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200">
                        <tr>
                          <th className="px-3 py-2 font-bold">{showFa ? 'جزء مخلوط' : 'Constituent'}</th>
                          <th className="px-3 py-2 font-bold tabular-nums">{showFa ? 'طرح SSD (kg/m³)' : 'SSD (kg/m³)'}</th>
                          <th className="px-3 py-2 font-bold tabular-nums">{showFa ? 'وزن کارگاهی (kg/m³)' : 'Field (kg/m³)'}</th>
                          <th className="px-3 py-2 font-bold tabular-nums">
                            {showFa ? `بچ ${mixResult.trialBatchVolume_L}L (kg)` : `Trial ${mixResult.trialBatchVolume_L}L (kg)`}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800 tabular-nums">
                        <tr>
                          <td className="px-3 py-2 font-medium">{showFa ? 'سیمان پرتلند (OPC)' : 'Portland Cement'}</td>
                          <td className="px-3 py-2">{mixResult.cement_kgm3.toFixed(1)}</td>
                          <td className="px-3 py-2">{mixResult.cement_kgm3.toFixed(1)}</td>
                          <td className="px-3 py-2 font-semibold">{mixResult.trialCement_kg.toFixed(2)}</td>
                        </tr>
                        {mixResult.scm_kgm3 > 0 && (
                          <tr>
                            <td className="px-3 py-2 font-medium">{showFa ? 'مکمل سیمانی (SCM)' : 'SCM'}</td>
                            <td className="px-3 py-2">{mixResult.scm_kgm3.toFixed(1)}</td>
                            <td className="px-3 py-2">{mixResult.scm_kgm3.toFixed(1)}</td>
                            <td className="px-3 py-2 font-semibold">{mixResult.trialScm_kg.toFixed(2)}</td>
                          </tr>
                        )}
                        <tr>
                          <td className="px-3 py-2 font-medium">{showFa ? 'آب اختلاط میکسر' : 'Mixing Water'}</td>
                          <td className="px-3 py-2">{mixResult.effectiveWater_kgm3.toFixed(1)}</td>
                          <td className="px-3 py-2 font-bold text-sky-700 dark:text-sky-300">
                            {mixResult.adjustedMixerWater_kgm3.toFixed(1)}
                          </td>
                          <td className="px-3 py-2 font-semibold text-sky-700 dark:text-sky-300">
                            {mixResult.trialWaterField_kg.toFixed(2)}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-3 py-2 font-medium">{showFa ? 'شن (سنگ‌دانه درشت)' : 'Coarse Aggregate'}</td>
                          <td className="px-3 py-2">{mixResult.coarseSSD_kgm3.toFixed(1)}</td>
                          <td className="px-3 py-2">{mixResult.coarseField_kgm3.toFixed(1)}</td>
                          <td className="px-3 py-2 font-semibold">{mixResult.trialCoarseField_kg.toFixed(2)}</td>
                        </tr>
                        <tr>
                          <td className="px-3 py-2 font-medium">{showFa ? 'ماسه (سنگ‌دانه ریز)' : 'Fine Aggregate'}</td>
                          <td className="px-3 py-2">{mixResult.fineSSD_kgm3.toFixed(1)}</td>
                          <td className="px-3 py-2">{mixResult.fineField_kgm3.toFixed(1)}</td>
                          <td className="px-3 py-2 font-semibold">{mixResult.trialFineField_kg.toFixed(2)}</td>
                        </tr>
                        <tr className="bg-slate-50 dark:bg-slate-900/50 font-bold">
                          <td className="px-3 py-2">{showFa ? 'مجموع جرم (چگالی تازه)' : 'Total Mass (Fresh Density)'}</td>
                          <td className="px-3 py-2">{mixResult.freshDensitySSD_kgm3.toFixed(1)}</td>
                          <td className="px-3 py-2">{mixResult.freshDensityField_kgm3.toFixed(1)}</td>
                          <td className="px-3 py-2">
                            {(
                              mixResult.trialCement_kg +
                              mixResult.trialScm_kg +
                              mixResult.trialWaterField_kg +
                              mixResult.trialCoarseField_kg +
                              mixResult.trialFineField_kg
                            ).toFixed(2)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Warnings & Mandatory Trial Batch Note */}
                  {mixResult.warningsFa.length > 0 && (
                    <div className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3 space-y-1 text-xs text-amber-900 dark:text-amber-200">
                      {(showFa ? mixResult.warningsFa : mixResult.warningsEn).map((w, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="rounded-lg border border-teal-200 dark:border-teal-800 bg-teal-50/50 dark:bg-teal-950/25 p-3 text-xs text-teal-900 dark:text-teal-200 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-teal-700 dark:text-teal-400" />
                    <span>{showFa ? mixResult.trialBatchNoteFa : mixResult.trialBatchNoteEn}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: LAB 3 — FRESH CONCRETE WORKABILITY & SLUMP (ASTM C143)         */}
      {/* ===================================================================== */}
      {activeTab === 'slump_workability' && (
        <div className="p-5 space-y-5">
          {/* Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {showFa ? 'سناریوهای آزمایش اسلامپ:' : 'Slump Scenarios:'}
            </span>
            {(
              [
                { id: 'beam', fa: 'تیر متعارف (۹۰mm)', en: 'Normal Beam (90 mm)' },
                { id: 'pavement', fa: 'روسازی سفت (۴۰mm)', en: 'Stiff Pavement (40 mm)' },
                { id: 'pumped_pce', fa: 'بتن پمپی با PCE', en: 'Pumped PCE High-Flow' },
                { id: 'overwatered', fa: 'پرآب و ریسک جداشدگی', en: 'Over-Watered Collapse Risk' },
              ] as const
            ).map((p) => (
              <button
 key={p.id}
 type="button"
 onClick={() => applySlumpPreset(p.id)}
 className="px-2.5 py-1.5 rounded-md text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:border-teal-600 transition-colors whitespace-nowrap shrink-0"
 >
                {showFa ? p.fa : p.en}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Inputs */}
            <div className="lg:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/40 dark:bg-slate-900/30 grid grid-cols-2 gap-3">
              <label className="block text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">w/cm</span>
                <input
                  type="number"
                  min={0.28}
                  max={0.75}
                  step={0.02}
                  value={slumpWcm}
                  onChange={(e) => setSlumpWcm(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                />
              </label>

              <label className="block text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {showFa ? 'آب آزاد (kg/m³)' : 'Free Water (kg/m³)'}
                </span>
                <input
                  type="number"
                  min={135}
                  max={240}
                  step={5}
                  value={slumpWater}
                  onChange={(e) => setSlumpWater(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                />
              </label>

              <label className="block text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {showFa ? 'فوق‌روان‌کننده PCE (٪)' : 'PCE Dosage (%)'}
                </span>
                <input
                  type="number"
                  min={0}
                  max={2.2}
                  step={0.1}
                  value={slumpPce}
                  onChange={(e) => setSlumpPce(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                />
              </label>

              <label className="block text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">d_max (mm)</span>
                <select
                  value={slumpDmax}
                  onChange={(e) => setSlumpDmax(Number(e.target.value) as MaxAggSizeMm)}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                >
                  <option value={12.5}>12.5 mm</option>
                  <option value={19}>19 mm</option>
                  <option value={25}>25 mm</option>
                  <option value={37.5}>37.5 mm</option>
                </select>
              </label>

              <label className="block text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {showFa ? 'شکل سنگ‌دانه' : 'Aggregate Shape'}
                </span>
                <select
                  value={slumpShape}
                  onChange={(e) => setSlumpShape(e.target.value as AggShapeId)}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                >
                  <option value="rounded">{showFa ? 'گردگوشه (رودخانه‌ای)' : 'Rounded (River)'}</option>
                  <option value="subangular">{showFa ? 'نیمه‌گوشه‌دار' : 'Subangular'}</option>
                  <option value="crushed">{showFa ? 'شکسته گوشه‌دار' : 'Crushed Angular'}</option>
                </select>
              </label>

              <label className="block text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {showFa ? 'نسبت ماسه S/A (٪)' : 'Sand Ratio S/A (%)'}
                </span>
                <input
                  type="number"
                  min={25}
                  max={55}
                  step={1}
                  value={slumpSandRatio}
                  onChange={(e) => setSlumpSandRatio(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                />
              </label>

              <label className="block text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {showFa ? 'هوای کل (٪)' : 'Air Content (%)'}
                </span>
                <input
                  type="number"
                  min={1}
                  max={8}
                  step={0.5}
                  value={slumpAir}
                  onChange={(e) => setSlumpAir(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                />
              </label>

              <label className="block text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {showFa ? 'دمای بتن/محیط (°C)' : 'Ambient Temp (°C)'}
                </span>
                <input
                  type="number"
                  min={5}
                  max={45}
                  step={1}
                  value={slumpTemp}
                  onChange={(e) => setSlumpTemp(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                />
              </label>
            </div>

            {/* Live Abrams Cone Visualizer + Diagnostics */}
            <div className="lg:col-span-7 space-y-4">
              {!slumpResult.ok ? (
                <div className="rounded-lg border border-rose-300 bg-rose-50 p-4 text-xs text-rose-800">
                  {showFa ? slumpResult.errorFa : slumpResult.errorEn}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center rounded-lg border border-slate-200 dark:border-slate-800 p-4">
                    {/* Interactive SVG Abrams Cone */}
                    <div className="sm:col-span-6">
                      <svg viewBox="0 0 280 185" className="w-full h-auto" role="img" aria-label="Interactive ASTM C143 Abrams Cone">
                        <rect x="0" y="0" width="280" height="185" rx="8" className="fill-slate-50 dark:fill-slate-900/70" />
                        {/* Reference 300mm mold */}
                        <polygon
                          points="42,156 58,36 98,36 114,156"
                          fill="none"
                          stroke="#64748b"
                          strokeWidth="1.6"
                          strokeDasharray="4 3"
                        />
                        <text x="78" y="25" textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[9px] font-semibold">
                          300 mm Mold
                        </text>

                        {/* Inverted reference mold beside live concrete */}
                        <line x1="125" y1="36" x2="232" y2="36" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 3" />

                        {/* Live slumped mass */}
                        {slumpResult.slumpProfile === 'shear' ? (
                          <>
                            <polygon points={`152,156 164,${coneTopY} 190,${coneTopY + 6} 186,156`} fill="#007AFF" fillOpacity="0.86" />
                            <polygon points={`186,156 196,${coneTopY + 26} ${228 + coneSpread * 0.3},138 ${224 + coneSpread * 0.3},156`} fill="#007AFF" fillOpacity="0.88" />
                          </>
                        ) : (
                          <path
                            d={`M ${148 - coneSpread * 0.55} 156 Q ${158 - coneSpread * 0.25} ${coneTopY} 188 ${coneTopY} Q ${218 + coneSpread * 0.25} ${coneTopY} ${228 + coneSpread * 0.55} 156 Z`}
                            fill={slumpResult.slumpProfile === 'collapse' ? '#dc2626' : '#0f766e'}
                            fillOpacity="0.82"
                          />
                        )}

                        {/* Slump drop arrow */}
                        <line x1="188" y1="36" x2="188" y2={coneTopY} stroke="#dc2626" strokeWidth="2.2" />
                        <text x="196" y={36 + slumpPx / 2 + 3} className="fill-rose-700 dark:fill-rose-400 text-[10px] font-bold">
                          {slumpResult.estimatedSlump_mm} mm
                        </text>

                        {/* Base plate */}
                        <line x1="18" y1="156" x2="262" y2="156" stroke="#334155" strokeWidth="2.5" />
                        <text x="140" y="174" textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[9px] font-semibold">
                          Class {slumpResult.slumpClass} · {slumpResult.slumpProfile.toUpperCase()} · 30m → {slumpResult.slumpAfter30min_mm} mm
                        </text>
                      </svg>
                    </div>

                    {/* KPI Metrics */}
                    <div className="sm:col-span-6 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                        <span className="text-slate-600 dark:text-slate-400">{showFa ? 'اسلامپ تخمینی / رده' : 'Est. Slump / Class'}</span>
                        <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                          {slumpResult.estimatedSlump_mm} mm ({slumpResult.slumpClass})
                        </span>
                      </div>
                      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                        <span className="text-slate-600 dark:text-slate-400">{showFa ? 'ریسک جداشدگی' : 'Segregation Risk'}</span>
                        <span className={`font-bold ${riskColorClass(slumpResult.segregationRisk)}`}>
                          {riskBadgeText(slumpResult.segregationRisk)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                        <span className="text-slate-600 dark:text-slate-400">{showFa ? 'ریسک آب‌انداختگی' : 'Bleeding Risk'}</span>
                        <span className={`font-bold ${riskColorClass(slumpResult.bleedingRisk)}`}>
                          {riskBadgeText(slumpResult.bleedingRisk)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                        <span className="text-slate-600 dark:text-slate-400">{showFa ? 'افت اسلامپ ۳۰ دقیقه‌ای' : '30-min Slump Loss'}</span>
                        <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                          −{slumpResult.slumpLoss30min_mm} mm → {slumpResult.slumpAfter30min_mm} mm
                        </span>
                      </div>
                      <div className="pt-1">
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {showFa ? 'پمپ‌پذیری:' : 'Pumpability:'}
                        </div>
                        <div className="text-slate-800 dark:text-slate-200 font-medium">
                          {showFa ? slumpResult.pumpabilityFa : slumpResult.pumpabilityEn}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {showFa ? 'اعضای پیشنهادی:' : 'Typical Members:'}
                        </div>
                        <div className="text-slate-800 dark:text-slate-200">
                          {showFa ? slumpResult.recommendedElementsFa : slumpResult.recommendedElementsEn}
                        </div>
                      </div>
                    </div>
                  </div>

                  {slumpResult.warningsFa.length > 0 && (
                    <div className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3 space-y-1 text-xs text-amber-900 dark:text-amber-200">
                      {(showFa ? slumpResult.warningsFa : slumpResult.warningsEn).map((w, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Scientific Honesty Principle */}
                  <div className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-3 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-teal-700 dark:text-teal-400" />
                    <span>{showFa ? slumpResult.scientificHonestyNoteFa : slumpResult.scientificHonestyNoteEn}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: CT-06 ADMIXTURE & SCM DOSAGE EXPLORER                          */}
      {/* ===================================================================== */}
      {activeTab === 'admixture_scm' && (
        <div className="p-5 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {showFa ? 'سناریوهای افزودنی و SCM:' : 'Admixture & SCM Presets:'}
            </span>
            {(
              [
                { id: 'pce_slag', fa: 'PCE + ۲۵٪ سرباره', en: 'PCE + 25% Slag' },
                { id: 'sf_hpc', fa: 'میکروسیلیس ۸٪ + PCE', en: '8% Silica Fume + PCE' },
                { id: 'aea_fa', fa: 'حباب‌هواساز + ۲۰٪ خاکستر بادی', en: 'AEA + 20% Fly Ash' },
                { id: 'retarder_hot', fa: 'دیرگیر هوای گرم', en: 'Hot-Weather Retarder' },
              ] as const
            ).map((p) => (
              <button
 key={p.id}
 type="button"
 onClick={() => applyAdmPreset(p.id)}
 className="px-2.5 py-1.5 rounded-md text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:border-teal-600 transition-colors whitespace-nowrap shrink-0"
 >
                {showFa ? p.fa : p.en}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/40 dark:bg-slate-900/30 grid grid-cols-2 gap-3">
              <label className="block text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {showFa ? 'عیار کل چسباننده (kg/m³)' : 'Total Binder (kg/m³)'}
                </span>
                <input
                  type="number"
                  min={220}
                  max={600}
                  step={10}
                  value={admBinder}
                  onChange={(e) => setAdmBinder(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                />
              </label>

              <label className="block text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {showFa ? 'نوع مکمل SCM' : 'SCM Type'}
                </span>
                <select
                  value={admScmType}
                  onChange={(e) => setAdmScmType(e.target.value as ScmTypeId)}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                >
                  <option value="none">{showFa ? 'بدون SCM' : 'None'}</option>
                  <option value="ggbfs_slag">{showFa ? 'سرباره GGBFS' : 'GGBFS Slag'}</option>
                  <option value="fly_ash_f">{showFa ? 'خاکستر بادی کلاس F' : 'Fly Ash Class F'}</option>
                  <option value="silica_fume">{showFa ? 'میکروسیلیس (دوده سیلیسی)' : 'Silica Fume'}</option>
                </select>
              </label>

              <label className="block text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {showFa ? 'درصد جایگزینی SCM (٪)' : 'SCM Replacement (%)'}
                </span>
                <input
                  type="number"
                  min={0}
                  max={55}
                  step={1}
                  disabled={admScmType === 'none'}
                  value={admScmType === 'none' ? 0 : admScmPct}
                  onChange={(e) => setAdmScmPct(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums disabled:opacity-50"
                />
              </label>

              <label className="block text-xs col-span-2">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {showFa ? 'نوع افزودنی شیمیایی (ASTM C494 / C260)' : 'Chemical Admixture Class'}
                </span>
                <select
                  value={admClass}
                  onChange={(e) => setAdmClass(e.target.value as AdmixtureClassId)}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                >
                  <option value="type_a_wr">{showFa ? 'روان‌کننده (Type A)' : 'Water-Reducer (Type A)'}</option>
                  <option value="type_f_pce">{showFa ? 'فوق‌روان‌کننده PCE (Type F/G)' : 'Superplasticizer PCE (Type F/G)'}</option>
                  <option value="type_b_retarder">{showFa ? 'دیرگیر (Type B)' : 'Retarder (Type B)'}</option>
                  <option value="type_c_accel_noncl">{showFa ? 'زودگیر غیرکلریدی (Type C)' : 'Non-Chloride Accelerator (Type C)'}</option>
                  <option value="type_c_accel_cl">{showFa ? 'زودگیر کلریدی CaCl₂ (ممنوع در RC!)' : 'Chloride Accelerator CaCl₂ (Banned in RC!)'}</option>
                  <option value="c260_aea">{showFa ? 'حباب‌هواساز (ASTM C260)' : 'Air-Entraining Agent (ASTM C260)'}</option>
                </select>
              </label>

              <label className="block text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {showFa ? 'دوز وزنی (٪ چسباننده)' : 'Dosage (% binder)'}
                </span>
                <input
                  type="number"
                  min={0}
                  max={4}
                  step={0.05}
                  value={admDosage}
                  onChange={(e) => setAdmDosage(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                />
              </label>

              <label className="block text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {showFa ? 'چگالی افزودنی (SG)' : 'Admixture SG'}
                </span>
                <input
                  type="number"
                  min={1.0}
                  max={1.3}
                  step={0.01}
                  value={admSg}
                  onChange={(e) => setAdmSg(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                />
              </label>

              <label className="block text-xs col-span-2">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {showFa ? 'درصد مواد جامد افزودنی مایع (٪)' : 'Liquid Admixture Solids (%)'}
                </span>
                <input
                  type="number"
                  min={10}
                  max={55}
                  step={1}
                  value={admSolids}
                  onChange={(e) => setAdmSolids(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs tabular-nums"
                />
              </label>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {!admResult.ok ? (
                <div className="rounded-lg border border-rose-300 bg-rose-50 p-4 text-xs text-rose-800">
                  {showFa ? admResult.errorFa : admResult.errorEn}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/50 dark:bg-slate-900/40">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{showFa ? 'سیمان / SCM' : 'OPC / SCM'}</div>
                      <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                        {admResult.cement_kgm3.toFixed(0)} / {admResult.scm_kgm3.toFixed(0)} kg
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/50 dark:bg-slate-900/40">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{showFa ? 'حجم افزودنی' : 'Admixture Vol.'}</div>
                      <div className="mt-1 text-sm font-bold text-teal-700 dark:text-teal-300 tabular-nums">
                        {admResult.admixtureVolume_Lm3.toFixed(2)} L/m³
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/50 dark:bg-slate-900/40">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{showFa ? 'آب همراه افزودنی' : 'Liquid H₂O Added'}</div>
                      <div className="mt-1 text-sm font-bold text-sky-700 dark:text-sky-300 tabular-nums">
                        {admResult.waterInAdmixture_Lm3.toFixed(2)} L/m³
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/50 dark:bg-slate-900/40">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{showFa ? 'کاهش CO₂ تخمینی' : 'Est. CO₂ Saved'}</div>
                      <div className="mt-1 text-sm font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                        ~{admResult.estimatedCo2Saved_kgm3.toFixed(0)} kg/m³
                      </div>
                    </div>
                  </div>

                  {/* Binder Split Bar */}
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {showFa ? 'سهم سیمان پرتلند در برابر مکمل سیمانی (SCM)' : 'Portland Cement vs. SCM Mass Split'}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {admResult.admixtureMass_kgm3.toFixed(2)} kg/m³ ({admResult.solidsMass_kgm3.toFixed(2)} kg solids)
                      </span>
                    </div>
                    <div className="h-6 w-full rounded overflow-hidden flex bg-slate-200 dark:bg-slate-800 text-[10px] font-bold text-white">
                      <div
                        style={{ width: `${(admResult.cement_kgm3 / Math.max(1, admBinder)) * 100}%` }}
                        className="bg-slate-700 flex items-center justify-center tabular-nums"
                      >
                        OPC {((admResult.cement_kgm3 / Math.max(1, admBinder)) * 100).toFixed(0)}%
                      </div>
                      {admResult.scm_kgm3 > 0 && (
                        <div
                          style={{ width: `${(admResult.scm_kgm3 / Math.max(1, admBinder)) * 100}%` }}
                          className="bg-teal-600 flex items-center justify-center tabular-nums"
                        >
                          SCM {((admResult.scm_kgm3 / Math.max(1, admBinder)) * 100).toFixed(0)}%
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 pt-1">
                      {showFa ? admResult.mechanismFa : admResult.mechanismEn}
                    </p>
                  </div>

                  {admResult.warningsFa.length > 0 && (
                    <div className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3 space-y-1.5 text-xs text-amber-900 dark:text-amber-200">
                      {(showFa ? admResult.warningsFa : admResult.warningsEn).map((w, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Explicit Assumptions, Limitations & Safety Footer */}
      <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 text-[11px] text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
          <Scale className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
          {showFa ? 'فرضیات و ایمنی آزمایشگاه:' : 'Assumptions & Lab Safety:'}
        </span>
        <span>
          {showFa
            ? 'مدل آموزشی مبتنی بر ACI 211.1 / ASTM C143 · بچ آزمایشی کارگاهی الزامی است · سیمان تر قلیایی (pH≈13) بوده و دستکش مقاوم به قلیا و عینک ایمنی ضروری است.'
            : 'Educational model based on ACI 211.1 / ASTM C143 · Laboratory trial batch is mandatory · Fresh concrete is caustic (pH≈13); alkali-resistant gloves & eye protection required.'}
        </span>
      </div>
    </section>
  );
};
