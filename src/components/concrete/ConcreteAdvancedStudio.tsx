import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  analyzeRcCapstoneProjects910,
  analyzeRcNonlinearPushoverLab,
  analyzeRcRetrofitAssessmentLab,
  analyzeRcSoftwareAuditLab,
  type CapstoneExposure,
  type KnowledgeLevel,
} from '../../lib/concrete/concrete_rc_advanced_engine';
import { FAC05_SOFTWARE_ECOSYSTEM } from '../../data/faculties/fac05/fac05_core_curriculum';

export type ConcreteAdvancedTabId =
  | 'rc_nonlinear_pushover'
  | 'rc_retrofit_frp_jacketing'
  | 'rc_software_audit'
  | 'rc_capstone_projects';

interface ConcreteAdvancedStudioProps {
  langMode: LangMode;
  defaultTab?: ConcreteAdvancedTabId;
}

export const ConcreteAdvancedStudio: React.FC<ConcreteAdvancedStudioProps> = ({
  langMode,
  defaultTab = 'rc_nonlinear_pushover',
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const t = (fa: string, en: string) => (langMode === 'en' ? en : fa);

  const [activeTab, setActiveTab] = useState<ConcreteAdvancedTabId>(defaultTab);

  // --- Tab 1: Nonlinear Pushover & ASCE 41 Target Displacement (RC-20) ---
  const [poHeight, setPoHeight] = useState(19.2); // 6 stories
  const [poStories, setPoStories] = useState(6);
  const [poWeight, setPoWeight] = useState(14500);
  const [poPeriod, setPoPeriod] = useState(0.85);
  const [poSa, setPoSa] = useState(0.62);
  const [poCs, setPoCs] = useState(0.11);
  const [poOmega, setPoOmega] = useState(2.8);
  const [poAxialRatio, setPoAxialRatio] = useState(0.24);
  const [poConfined, setPoConfined] = useState(true);

  const poRes = useMemo(
    () =>
      analyzeRcNonlinearPushoverLab({
        totalHeight_m: poHeight,
        numStories: poStories,
        seismicWeight_kN: poWeight,
        effectivePeriod_s: poPeriod,
        Sa_g: poSa,
        designBaseShearCoeff_Cs: poCs,
        overstrengthOmega0: poOmega,
        postYieldStiffnessRatio: 0.04,
        axialLoadRatio: poAxialRatio,
        transverseConfined: poConfined,
      }),
    [poHeight, poStories, poWeight, poPeriod, poSa, poCs, poOmega, poAxialRatio, poConfined]
  );

  // --- Tab 2: Existing Assessment, Corrosion & FRP vs RC Jacketing (RC-21 + Project 9) ---
  const [retB, setRetB] = useState(400);
  const [retH, setRetH] = useState(400);
  const [retRc, setRetRc] = useState(25);
  const [retCoreFc, setRetCoreFc] = useState(21);
  const [retLD, setRetLD] = useState(1.8);
  const [retKnowledge, setRetKnowledge] = useState<KnowledgeLevel>('usual_090');
  const [retCorrPct, setRetCorrPct] = useState(16);
  const [retPu, setRetPu] = useState(2050);
  const [retVu, setRetVu] = useState(290);
  const [retFrpPlies, setRetFrpPlies] = useState(3);
  const [retJacketThick, setRetJacketThick] = useState(100);

  const retRes = useMemo(
    () =>
      analyzeRcRetrofitAssessmentLab({
        b_mm: retB,
        h_mm: retH,
        cornerRadius_rc_mm: retRc,
        coreMeanFc_MPa: retCoreFc,
        coreLD_ratio: retLD,
        knowledgeLevel: retKnowledge,
        fy_MPa: 400,
        AstOriginal_mm2: 2454, // 8#20
        corrosionAreaLoss_pct: retCorrPct,
        PuDemand_kN: retPu,
        VuDemand_kN: retVu,
        existingTieSpacing_mm: 250,
        frpPlies_n: retFrpPlies,
        frpPlyThickness_tf_mm: 0.33,
        frpModulus_Ef_MPa: 230_000,
        frpUltStrain_efu: 0.015,
        jacketThickness_tj_mm: retJacketThick,
        jacketFc_MPa: 35,
        jacketAddedSteel_mm2: 2454,
      }),
    [retB, retH, retRc, retCoreFc, retLD, retKnowledge, retCorrPct, retPu, retVu, retFrpPlies, retJacketThick]
  );

  // --- Tab 3: Software Hand-vs-Model Equilibrium Audit (RC-20 / Section 13) ---
  const [audStories, setAudStories] = useState(6);
  const [audArea, setAudArea] = useState(320);
  const [audRzModel, setAudRzModel] = useState(18400);
  const [audIb, setAudIb] = useState(0.35);
  const [audIc, setAudIc] = useState(0.7);
  const [audTmodel, setAudTmodel] = useState(0.84);
  const [audVdyn, setAudVdyn] = useState(1950);
  const [audDeltaE, setAudDeltaE] = useState(9.2);

  const audRes = useMemo(
    () =>
      analyzeRcSoftwareAuditLab({
        numStories: audStories,
        typicalStoryHeight_m: 3.2,
        floorArea_m2: audArea,
        gravityLoad_kPa: 9.5,
        modelGravityReaction_kN: audRzModel,
        beamI_modifier: audIb,
        colI_modifier: audIc,
        modelPeriodT_s: audTmodel,
        Cs_code: 0.115,
        modelDynamicBaseShear_kN: audVdyn,
        elasticMaxStoryDrift_mm: audDeltaE,
        Cd_factor: 5.5,
        importanceIe: 1.0,
      }),
    [audStories, audArea, audRzModel, audIb, audIc, audTmodel, audVdyn, audDeltaE]
  );

  // --- Tab 4: Integrated Capstone Project 10 (Track A Mix -> Track B Frame & Footing) ---
  const [capExp, setCapExp] = useState<CapstoneExposure>('exterior_urban');
  const [capFc, setCapFc] = useState(30);
  const [capStories, setCapStories] = useState(5);
  const [capLx, setCapLx] = useState(5.2);
  const [capLy, setCapLy] = useState(6.2);
  const [capHslab, setCapHslab] = useState(200);
  const [capHb, setCapHb] = useState(550);
  const [capCol, setCapCol] = useState(550);
  const [capBftg, setCapBftg] = useState(3.2);
  const [capHftg, setCapHftg] = useState(680);
  const [capQall, setCapQall] = useState(220);

  const capRes = useMemo(
    () =>
      analyzeRcCapstoneProjects910({
        exposure: capExp,
        fc_MPa: capFc,
        fy_MPa: 400,
        numStories: capStories,
        spanLx_m: capLx,
        spanLy_m: capLy,
        slabThickness_mm: capHslab,
        qDead_kPa: 7.2,
        qLive_kPa: 2.5,
        beamWidth_mm: 350,
        beamDepth_mm: capHb,
        colSize_mm: capCol,
        footingSize_m: capBftg,
        footingThick_mm: capHftg,
        qAllSoil_kPa: capQall,
      }),
    [capExp, capFc, capStories, capLx, capLy, capHslab, capHb, capCol, capBftg, capHftg, capQall]
  );

  const tabs: { id: ConcreteAdvancedTabId; labelFa: string; labelEn: string; icon: React.ReactNode }[] = [
    {
      id: 'rc_nonlinear_pushover',
      labelFa: '۱. پوش‌آور غیرخطی و سطوح عملکرد (RC-20)',
      labelEn: '1. Nonlinear Pushover & ASCE 41 (RC-20)',
      icon: <Activity className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'rc_retrofit_frp_jacketing',
      labelFa: '۲. ارزیابی موجود، FRP و ژاکت بتنی (RC-21 · پروژه ۹)',
      labelEn: '2. Assessment, CFRP & RC Jacketing (RC-21 · Proj 9)',
      icon: <ShieldCheck className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'rc_software_audit',
      labelFa: '۳. ممیزی مدل نرم‌افزاری (ETABS/SAFE/OpenSees)',
      labelEn: '3. Hand-vs-Software Audit (ETABS/SAFE/OpenSees)',
      icon: <ClipboardCheck className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'rc_capstone_projects',
      labelFa: '۴. کارگاه پروژه جامع ۱۰ (طرح اختلاط ← قاب و پی)',
      labelEn: '4. Capstone Project 10 (Mix → Frame & Footing)',
      icon: <Layers className="w-4 h-4 shrink-0" />,
    },
  ];

  // SVG coordinate helper for Pushover Curve
  const poSvgData = useMemo(() => {
    const maxD = Math.max(
      poRes.curvePoints[poRes.curvePoints.length - 1]?.roofDisp_mm ?? 250,
      poRes.deltaTarget_mm * 1.15,
      100
    );
    const maxV = Math.max(...poRes.curvePoints.map((p) => p.baseShear_kN), 100) * 1.18;
    const xOf = (d: number) => 46 + (d / maxD) * 320;
    const yOf = (v: number) => 172 - (v / maxV) * 130;
    const poly = poRes.curvePoints.map((p) => `${xOf(p.roofDisp_mm).toFixed(1)},${yOf(p.baseShear_kN).toFixed(1)}`).join(' ');
    return {
      poly,
      xY: xOf(poRes.deltaY_mm),
      yY: yOf(poRes.Vy_kN),
      xIO: xOf(poRes.deltaIO_mm),
      yIO: yOf(poRes.curvePoints[2].baseShear_kN),
      xLS: xOf(poRes.deltaLS_mm),
      yLS: yOf(poRes.curvePoints[3].baseShear_kN),
      xCP: xOf(poRes.deltaCP_mm),
      yCP: yOf(poRes.curvePoints[4].baseShear_kN),
      xT: xOf(poRes.deltaTarget_mm),
      yT: yOf(poRes.targetBaseShear_kN),
      maxD,
      maxV,
    };
  }, [poRes]);

  const statusRow = (pass: boolean, labelFa: string, labelEn: string, valueText: string) => (
    <div className="flex items-center justify-between gap-3 py-2 border-b border-slate-200 dark:border-slate-800 last:border-b-0 text-xs">
      <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
        {pass ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
        ) : (
          <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
        )}
        <span>{t(labelFa, labelEn)}</span>
      </div>
      <div className="flex items-center gap-2 font-mono tabular-nums shrink-0">
        <span className="text-slate-900 dark:text-slate-100 font-semibold">{valueText}</span>
        <span className={pass ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-rose-700 dark:text-rose-400 font-semibold'}>
          {pass ? t('تأیید', 'PASS') : t('نقص', 'FAIL')}
        </span>
      </div>
    </div>
  );

  return (
    <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="space-y-1">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {t(
            'فاز ۱۰ · تحلیل غیرخطی · ارزیابی و مقاوم‌سازی · ممیزی نرم‌افزارها · پروژه‌های جامع ۹ و ۱۰',
            'Phase 10 · Nonlinear Analysis · Retrofit Assessment · Software Audit · Capstone Projects 9 & 10'
          )}
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {t(
            'استودیوی پیشرفته تحلیل غیرخطی، بهسازی لرزه‌ای و پروژه‌های جامع بتن‌آرمه',
            'Advanced Concrete Nonlinear, Seismic Retrofit, Software Audit & Capstone Studio'
          )}
        </h2>
      </div>

      {/* Functional Segmented Tab Bar */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-slate-100 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
 active
 ? 'bg-teal-700 text-white shadow-sm'
 : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
 }`}
 >
              {tab.icon}
              <span>{t(tab.labelFa, tab.labelEn)}</span>
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: NONLINEAR PUSHOVER ==================== */}
      {activeTab === 'rc_nonlinear_pushover' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Interactive Visual Stage */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t('منحنی ظرفیت پوش‌آور و تغییرمکان هدف (ASCE 41 / نشریه ۳۶۰)', 'Pushover Capacity Curve & Target Displacement (ASCE 41)')}
                </h3>
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  {poRes.performanceLevel === 'IO' || poRes.performanceLevel === 'LS' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  )}
                  <span
                    className={
                      poRes.performanceLevel === 'IO'
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : poRes.performanceLevel === 'LS'
                          ? 'text-sky-700 dark:text-sky-300'
                          : 'text-rose-700 dark:text-rose-300'
                    }
                  >
                    {t(
                      `سطح عملکرد: ${poRes.performanceLevel === 'IO' ? 'قابلیت استفاده بی‌وقفه (IO)' : poRes.performanceLevel === 'LS' ? 'ایمنی جانی (LS)' : poRes.performanceLevel === 'CP' ? 'آستانه فروریزش (CP)' : 'خطر فروریزش (> CP)'}`,
                      `Performance Level: ${poRes.performanceLevel.replace('_', ' ')}`
                    )}
                  </span>
                </div>
              </div>

              <svg viewBox="0 0 400 205" className="w-full h-auto" role="img" aria-label="Interactive Pushover Curve">
                <rect x="0" y="0" width="400" height="205" rx="10" className="fill-white dark:fill-slate-900" />
                <line x1="46" y1="172" x2="378" y2="172" stroke="#64748b" strokeWidth="1.2" />
                <line x1="46" y1="24" x2="46" y2="172" stroke="#64748b" strokeWidth="1.2" />
                {/* Horizontal gridlines */}
                {[0.25, 0.5, 0.75, 1.0].map((frac) => {
                  const yy = 172 - frac * 130;
                  return (
                    <line key={frac} x1="46" y1={yy} x2="376" y2={yy} stroke="#e2e8f0" className="dark:stroke-slate-800" strokeDasharray="3 3" />
                  );
                })}
                {/* Backbone polyline */}
                <polyline fill="none" stroke="#0d9488" strokeWidth="2.8" points={poSvgData.poly} />
                {/* Target displacement dashed vertical */}
                <line x1={poSvgData.xT} y1="28" x2={poSvgData.xT} y2="172" stroke="#2563eb" strokeWidth="1.6" strokeDasharray="4 3" />
                {/* Milestone markers */}
                <circle cx={poSvgData.xY} cy={poSvgData.yY} r="3.5" fill="#0f766e" />
                <circle cx={poSvgData.xIO} cy={poSvgData.yIO} r="4" fill="#10b981" />
                <circle cx={poSvgData.xLS} cy={poSvgData.yLS} r="4" fill="#007AFF" />
                <circle cx={poSvgData.xCP} cy={poSvgData.yCP} r="4" fill="#dc2626" />
                <circle cx={poSvgData.xT} cy={poSvgData.yT} r="5" fill="#2563eb" stroke="#fff" strokeWidth="1.5" />

                <text x={poSvgData.xIO} y={poSvgData.yIO - 9} textAnchor="middle" fill="#059669" className="text-[8px] font-bold">IO</text>
                <text x={poSvgData.xLS} y={poSvgData.yLS - 9} textAnchor="middle" fill="#0066D6" className="text-[8px] font-bold">LS</text>
                <text x={poSvgData.xCP} y={poSvgData.yCP - 9} textAnchor="middle" fill="#dc2626" className="text-[8px] font-bold">CP</text>
                <text x={Math.min(358, poSvgData.xT + 5)} y="38" fill="#1d4ed8" className="text-[8.5px] font-bold">
                  δt = {poRes.deltaTarget_mm.toFixed(0)} mm
                </text>
                <text x="212" y="192" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                  {uiLang === 'fa' ? 'تغییرمکان بام Δroof (mm)' : 'Roof Displacement Δroof (mm)'}
                </text>
                <text x="16" y="102" textAnchor="middle" transform="rotate(-90 16 102)" className="fill-slate-500 text-[8.5px]">
                  Vb (kN)
                </text>
              </svg>

              {/* Key Quantitative Outputs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
                <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500 dark:text-slate-400">{t('برش تسلیم Vy', 'Yield Shear Vy')}</div>
                  <div className="font-mono tabular-nums font-bold text-slate-900 dark:text-white mt-0.5">
                    {poRes.Vy_kN.toFixed(0)} kN
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500 dark:text-slate-400">{t('تغییرمکان هدف δt', 'Target δt')}</div>
                  <div className="font-mono tabular-nums font-bold text-sky-700 dark:text-sky-300 mt-0.5">
                    {poRes.deltaTarget_mm.toFixed(0)} mm ({poRes.targetDrift_pct.toFixed(2)}%)
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500 dark:text-slate-400">{t('تقاضای شکل‌پذیری μ', 'Ductility μ')}</div>
                  <div className="font-mono tabular-nums font-bold text-teal-700 dark:text-teal-300 mt-0.5">
                    {poRes.ductilityDemand_mu.toFixed(2)}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500 dark:text-slate-400">{t('شاخص P-Delta θ', 'P-Delta Index θ')}</div>
                  <div className={`font-mono tabular-nums font-bold mt-0.5 ${poRes.pDeltaAmplified ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                    {poRes.pDeltaTheta.toFixed(3)}
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-600 dark:text-slate-400 font-mono tabular-nums flex flex-wrap gap-x-4 gap-y-1">
                <span>C0={poRes.C0.toFixed(2)} · C1={poRes.C1.toFixed(2)} · C2={poRes.C2.toFixed(2)}</span>
                <span>δIO={poRes.deltaIO_mm.toFixed(0)} mm</span>
                <span>δLS={poRes.deltaLS_mm.toFixed(0)} mm</span>
                <span>δCP={poRes.deltaCP_mm.toFixed(0)} mm</span>
              </div>
            </div>

            {poRes.warningsFa.length > 0 && (
              <div className="rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20 p-3.5 space-y-1 text-xs text-amber-900 dark:text-amber-200">
                {(langMode === 'en' ? poRes.warningsEn : poRes.warningsFa).map((w, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Control Deck */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-3.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-slate-900 dark:text-white">
                {t('پارامترهای مدل غیرخطی قاب بتن‌آرمه', 'Nonlinear RC Frame Controls')}
              </span>
              <button
 type="button"
 onClick={() => setPoConfined((v) => !v)}
 className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition-colors ${
 poConfined
 ? 'bg-emerald-700 text-white'
 : 'bg-rose-700 text-white'
 }`}
 >
                {poConfined
                  ? t('خاموت لرزه‌ای ۱۳۵°: فعال', 'Seismic 135° Hoops: ON')
                  : t('خاموت غیرلرزه‌ای (ترد)', 'Non-Seismic Ties (Brittle)')}
              </button>
            </div>

            {[
              { label: t('تعداد طبقات (N)', 'Stories (N)'), val: poStories, min: 2, max: 16, step: 1, unit: '', set: (v: number) => { setPoStories(v); setPoHeight(Number((v * 3.2).toFixed(1))); } },
              { label: t('وزن لرزه‌ای W', 'Seismic Weight W'), val: poWeight, min: 3000, max: 40000, step: 500, unit: ' kN', set: setPoWeight },
              { label: t('پریود مؤثر ترک‌خورده Te', 'Cracked Period Te'), val: poPeriod, min: 0.3, max: 2.2, step: 0.05, unit: ' s', set: setPoPeriod },
              { label: t('شتاب طیفی Sa(Te)', 'Spectral Accel Sa(Te)'), val: poSa, min: 0.2, max: 1.4, step: 0.02, unit: ' g', set: setPoSa },
              { label: t('ضریب برش پایه طراحی Cs', 'Design Base Shear Cs'), val: poCs, min: 0.05, max: 0.24, step: 0.005, unit: '', set: setPoCs },
              { label: t('ضریب اضافه‌مقاومت Ω0', 'Overstrength Ω0'), val: poOmega, min: 1.5, max: 3.2, step: 0.1, unit: '', set: setPoOmega },
              { label: t('نسبت بار محوری ستون P/(Ag·f\'c)', 'Column Axial Ratio P/(Ag·f\'c)'), val: poAxialRatio, min: 0.08, max: 0.55, step: 0.02, unit: '', set: setPoAxialRatio },
            ].map((s, idx) => (
              <label key={idx} className="block space-y-1">
                <div className="flex justify-between text-slate-700 dark:text-slate-300">
                  <span>{s.label}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                    {s.val}
                    {s.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={s.val}
                  onChange={(e) => s.set(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 2: RETROFIT (CFRP vs RC JACKETING) ==================== */}
      {activeTab === 'rc_retrofit_frp_jacketing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t('مقایسه ستون موجود، دورپیچی CFRP (ACI 440.2R) و ژاکت بتن‌آرمه — پروژه ۹', 'Existing Column vs. CFRP Wrap (ACI 440.2R) & RC Jacketing — Project 9')}
              </h3>

              {/* Side-by-side Comparative Bar Chart SVG */}
              <svg viewBox="0 0 400 165" className="w-full h-auto" role="img" aria-label="Retrofit Axial & Shear Capacity Comparison">
                <rect x="0" y="0" width="400" height="165" rx="10" className="fill-white dark:fill-slate-900" />
                {(() => {
                  const maxP = Math.max(retPu, retRes.phiPnOriginal_kN, retRes.phiPnFrp_kN, retRes.phiPnJacket_kN, 500) * 1.15;
                  const wOf = (val: number) => Math.max(8, (val / maxP) * 230);
                  const demandX = 132 + wOf(retPu);
                  const rows = [
                    { label: uiLang === 'fa' ? 'ستون موجود' : 'Existing Col', val: retRes.phiPnOriginal_kN, fill: retRes.existingAxialDcr <= 1 ? '#10b981' : '#dc2626', y: 34 },
                    { label: `CFRP (${retFrpPlies} ply)`, val: retRes.phiPnFrp_kN, fill: retRes.frpPassesAxial ? '#0284c7' : '#007AFF', y: 74 },
                    { label: `RC Jacket (+${retJacketThick}mm)`, val: retRes.phiPnJacket_kN, fill: '#059669', y: 114 },
                  ];
                  return (
                    <>
                      <text x="16" y="20" className="fill-slate-700 dark:fill-slate-300 text-[9px] font-bold">
                        {uiLang === 'fa' ? 'مقایسه ظرفیت محوری φPn (kN) در برابر تقاضای Pu' : 'Axial Capacity φPn (kN) vs. Demand Pu'}
                      </text>
                      {rows.map((r) => (
                        <g key={r.label}>
                          <text x="16" y={r.y + 15} className="fill-slate-700 dark:fill-slate-300 text-[8.5px] font-semibold">
                            {r.label}
                          </text>
                          <rect x="132" y={r.y} width={wOf(r.val)} height="22" rx="4" fill={r.fill} opacity="0.86" />
                          <text x={138 + wOf(r.val)} y={r.y + 15} className="fill-slate-800 dark:fill-slate-100 text-[8.5px] font-mono font-bold">
                            {r.val.toFixed(0)} kN
                          </text>
                        </g>
                      ))}
                      <line x1={demandX} y1="28" x2={demandX} y2="146" stroke="#be123c" strokeWidth="1.8" strokeDasharray="4 2" />
                      <text x={Math.min(365, demandX)} y="158" textAnchor="middle" fill="#be123c" className="text-[8.5px] font-bold">
                        Pu = {retPu} kN
                      </text>
                    </>
                  );
                })()}
              </svg>

              {/* 3-Column Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="font-bold text-slate-900 dark:text-white">{t('وضعیت موجود (مغزه)', 'Existing (Core Data)')}</div>
                  <div className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    f&apos;c,in-place = {retRes.fcInPlace_MPa.toFixed(1)} MPa · κ={retRes.knowledgeFactorKappa.toFixed(2)}
                  </div>
                  <div className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    φPn={retRes.phiPnOriginal_kN.toFixed(0)} kN · φVn={retRes.phiVnOriginal_kN.toFixed(0)} kN
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="font-bold text-sky-800 dark:text-sky-300">{t('گزینه A: دورپیچی CFRP', 'Option A: CFRP Wrap')}</div>
                  <div className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    f&apos;cc = {retRes.fcc_MPa.toFixed(1)} MPa ({retRes.fccRatio.toFixed(2)}×) · εccu={(retRes.epsCcu_frp * 1000).toFixed(1)}‰
                  </div>
                  <div className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    φVn,FRP = {retRes.phiVnFrp_kN.toFixed(0)} kN (+Vf={retRes.Vf_frp_kN.toFixed(0)})
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="font-bold text-emerald-800 dark:text-emerald-300">{t('گزینه B: ژاکت بتن‌آرمه', 'Option B: RC Jacket')}</div>
                  <div className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    {retRes.bJacket_mm}×{retRes.hJacket_mm} mm · EI ×{retRes.stiffnessGainRatio.toFixed(2)}
                  </div>
                  <div className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    φPn={retRes.phiPnJacket_kN.toFixed(0)} kN · φVn={retRes.phiVnJacket_kN.toFixed(0)} kN
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-teal-200 dark:border-teal-900/50 bg-teal-50/50 dark:bg-teal-950/20 p-3 text-xs text-teal-950 dark:text-teal-200">
                <span className="font-bold">{t('توصیه مهندسی: ', 'Engineering Recommendation: ')}</span>
                {t(retRes.recommendedStrategyFa, retRes.recommendedStrategyEn)}
              </div>
            </div>

            {retRes.warningsFa.length > 0 && (
              <div className="rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20 p-3.5 space-y-1 text-xs text-amber-900 dark:text-amber-200">
                {(langMode === 'en' ? retRes.warningsEn : retRes.warningsFa).map((w, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-3 text-xs">
            <div className="font-bold text-slate-900 dark:text-white">
              {t('ورودی‌های ارزیابی، خوردگی و طرح بهسازی', 'Core, Pathology & Retrofit Inputs')}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'minimum_075', fa: 'دانش حداقل (κ=0.75)', en: 'Min (κ=0.75)' },
                  { id: 'usual_090', fa: 'دانش معمول (κ=0.90)', en: 'Usual (κ=0.90)' },
                  { id: 'comprehensive_100', fa: 'جامع (κ=1.00)', en: 'Full (κ=1.00)' },
                ] as const
              ).map((k) => (
                <button
 key={k.id}
 type="button"
 onClick={() => setRetKnowledge(k.id)}
 className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
 retKnowledge === k.id
 ? 'bg-teal-700 text-white'
 : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
 }`}
 >
                  {t(k.fa, k.en)}
                </button>
              ))}
            </div>

            {[
              { label: t('ابعاد ستون موجود (b=h)', 'Existing Column b=h'), val: retB, min: 300, max: 650, step: 50, unit: ' mm', set: (v: number) => { setRetB(v); setRetH(v); } },
              { label: t('مقاومت میانگین مغزه f_core', 'Mean Core Strength'), val: retCoreFc, min: 14, max: 40, step: 1, unit: ' MPa', set: setRetCoreFc },
              { label: t('نسبت ارتفاع به قطر مغزه L/D', 'Core L/D Ratio'), val: retLD, min: 1.0, max: 2.0, step: 0.1, unit: '', set: setRetLD },
              { label: t('افت سطح میلگرد از خوردگی', 'Rebar Corrosion Loss'), val: retCorrPct, min: 0, max: 35, step: 2, unit: '%', set: setRetCorrPct },
              { label: t('تقاضای محوری Pu', 'Axial Demand Pu'), val: retPu, min: 900, max: 4500, step: 100, unit: ' kN', set: setRetPu },
              { label: t('تقاضای برشی Vu', 'Shear Demand Vu'), val: retVu, min: 100, max: 700, step: 20, unit: ' kN', set: setRetVu },
              { label: t('تعداد لایه‌های CFRP (n)', 'CFRP Plies (n)'), val: retFrpPlies, min: 1, max: 6, step: 1, unit: ' ply', set: setRetFrpPlies },
              { label: t('شعاع پخ گوشه ستون rc', 'Corner Radius rc'), val: retRc, min: 12, max: 40, step: 2, unit: ' mm', set: setRetRc },
              { label: t('ضخامت ژاکت بتن‌آرمه tj', 'RC Jacket Thickness tj'), val: retJacketThick, min: 70, max: 160, step: 10, unit: ' mm', set: setRetJacketThick },
            ].map((s, idx) => (
              <label key={idx} className="block space-y-1">
                <div className="flex justify-between text-slate-700 dark:text-slate-300">
                  <span>{s.label}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                    {s.val}
                    {s.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={s.val}
                  onChange={(e) => s.set(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: SOFTWARE HAND-AUDIT & ECOSYSTEM ==================== */}
      {activeTab === 'rc_software_audit' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t('کارنامه ۵ کنترل مستقل دستی در برابر خروجی نرم‌افزار', '5-Point Independent Hand-vs-Software Model Audit')}
                </h3>
                <span className="font-mono tabular-nums text-xs font-bold text-teal-800 dark:text-teal-300">
                  {audRes.passedChecksCount} / {audRes.totalChecksCount} {t('مورد تأیید', 'Passed')}
                </span>
              </div>

              <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-1">
                {statusRow(
                  audRes.passesGravityAudit,
                  `۱. تعادل وزن ثقلی (دستی ${audRes.handSeismicWeight_kN.toFixed(0)} kN)`,
                  `1. Gravity Equilibrium (Hand ${audRes.handSeismicWeight_kN.toFixed(0)} kN)`,
                  `Δ = ${audRes.gravityError_pct.toFixed(1)}%`
                )}
                {statusRow(
                  audRes.passesStiffnessModifiers,
                  '۲. ضرایب ترک‌خوردگی ACI 318 (تیر 0.35 / ستون 0.70)',
                  '2. ACI 318 Cracked Modifiers (Beam 0.35 / Col 0.70)',
                  `${audIb.toFixed(2)} / ${audIc.toFixed(2)}`
                )}
                {statusRow(
                  audRes.passesPeriodSanity,
                  `۳. همخوانی پریود مودال با Ta تجربی (${audRes.Ta_empirical_s.toFixed(2)} s)`,
                  `3. Modal Period vs. Empirical Ta (${audRes.Ta_empirical_s.toFixed(2)} s)`,
                  `T = ${audTmodel.toFixed(2)} s`
                )}
                {statusRow(
                  audRes.passesBaseShearScale,
                  `۴. هم‌پایه‌سازی برش پایه دینامیکی (استاتیکی ${audRes.Vstatic_hand_kN.toFixed(0)} kN)`,
                  `4. Dynamic Base Shear Scaling (Static ${audRes.Vstatic_hand_kN.toFixed(0)} kN)`,
                  `${(audRes.dynamicToStaticRatio * 100).toFixed(0)}%`
                )}
                {statusRow(
                  audRes.passesDriftAudit,
                  `۵. دریفت غیرالاستیک طبقه (حد مجاز ${(audRes.allowableDriftRatio * 100).toFixed(1)}%)`,
                  `5. Inelastic Story Drift (Limit ${(audRes.allowableDriftRatio * 100).toFixed(1)}%)`,
                  `${(audRes.inelasticDriftRatio * 100).toFixed(2)}%`
                )}
              </div>

              {audRes.warningsFa.length > 0 && (
                <div className="rounded-lg border border-amber-200 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20 p-3 space-y-1 text-xs text-amber-900 dark:text-amber-200">
                  {(langMode === 'en' ? audRes.warningsEn : audRes.warningsFa).map((w, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-3 text-xs">
              <div className="font-bold text-slate-900 dark:text-white">
                {t('ورودی‌های گزارش‌شده از خروجی نرم‌افزار (ETABS / SAP2000)', 'Reported Model Outputs to Audit')}
              </div>
              {[
                { label: t('تعداد طبقات', 'Stories'), val: audStories, min: 3, max: 15, step: 1, unit: '', set: setAudStories },
                { label: t('زیربنای هر طبقه', 'Floor Area'), val: audArea, min: 150, max: 800, step: 20, unit: ' m²', set: setAudArea },
                { label: t('مجموع عکس‌العمل قائم مدل ΣRz', 'Model Gravity ΣRz'), val: audRzModel, min: 5000, max: 50000, step: 200, unit: ' kN', set: setAudRzModel },
                { label: t('ضریب ممان اینرسی تیر (I_beam)', 'Beam Modifier I_eff/Ig'), val: audIb, min: 0.25, max: 1.0, step: 0.05, unit: '', set: setAudIb },
                { label: t('ضریب ممان اینرسی ستون (I_col)', 'Column Modifier I_eff/Ig'), val: audIc, min: 0.5, max: 1.0, step: 0.05, unit: '', set: setAudIc },
                { label: t('پریود اصلی مدل T1', 'Model Period T1'), val: audTmodel, min: 0.2, max: 2.5, step: 0.04, unit: ' s', set: setAudTmodel },
                { label: t('برش پایه طیف دینامیکی V_dyn', 'Dynamic Base Shear V_dyn'), val: audVdyn, min: 500, max: 6000, step: 50, unit: ' kN', set: setAudVdyn },
                { label: t('دریفت الاستیک حداکثر δe', 'Max Elastic Drift δe'), val: audDeltaE, min: 2, max: 22, step: 0.4, unit: ' mm', set: setAudDeltaE },
              ].map((s, idx) => (
                <label key={idx} className="block space-y-1">
                  <div className="flex justify-between text-slate-700 dark:text-slate-300">
                    <span>{s.label}</span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                      {s.val}
                      {s.unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={s.val}
                    onChange={(e) => s.set(Number(e.target.value))}
                    className="w-full accent-teal-600 cursor-pointer"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Honest Software Ecosystem Matrix (Section 13) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead className="bg-slate-100 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3 font-bold">{t('نرم‌افزار / ابزار', 'Software / Tool')}</th>
                  <th className="p-3 font-bold">{t('کاربرد تخصصی', 'Engineering Role')}</th>
                  <th className="p-3 font-bold">{t('مجوز و هزینه (صادقانه)', 'License & Cost')}</th>
                  <th className="p-3 font-bold">{t('محدودیت کلیدی', 'Critical Limitation')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {FAC05_SOFTWARE_ECOSYSTEM.map((sw) => (
                  <tr key={sw.id} className="bg-white dark:bg-[#122333]">
                    <td className="p-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">{sw.name}</td>
                    <td className="p-3 text-slate-700 dark:text-slate-300">{t(sw.roleFa, sw.roleEn)}</td>
                    <td className="p-3 text-slate-600 dark:text-slate-400">{t(sw.licenseTypeFa, sw.licenseTypeEn)}</td>
                    <td className="p-3 text-slate-600 dark:text-slate-400">{t(sw.limitationFa, sw.limitationEn)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== TAB 4: CAPSTONE PROJECT 10 WORKBENCH ==================== */}
      {activeTab === 'rc_capstone_projects' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t('زنجیره یکپارچه پروژه ۱۰: از مشخصات مصالح (Track A) تا پی منفرد (Track B)', 'Project 10 Unified Chain: Track A Mix Spec → Track B Slab, Beam, Column & Footing')}
                </h3>
                <span className={`text-xs font-bold flex items-center gap-1.5 ${capRes.allStagesPass ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                  {capRes.allStagesPass ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  {capRes.allStagesPass ? t('همه ۵ مرحله تأیید شد', 'All 5 Stages Verified') : t('نیازمند بازنگری ابعاد/مصالح', 'Needs Revision')}
                </span>
              </div>

              <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-1">
                {statusRow(
                  capRes.passesExposureFc,
                  `مرحله ۱ (Track A) · طرح اختلاط: w/cm=${capRes.governingWcm.toFixed(2)}، f'cr=${capRes.fcrTarget_MPa.toFixed(1)} MPa، سیمان≈${capRes.estCementitious_kgm3} kg/m³`,
                  `Stage 1 (Track A) · Mix: w/cm=${capRes.governingWcm.toFixed(2)}, f'cr=${capRes.fcrTarget_MPa.toFixed(1)} MPa, Binder≈${capRes.estCementitious_kgm3} kg/m³`,
                  `Cover ${capRes.minCoverSuper_mm}/${capRes.minCoverSoil_mm} mm`
                )}
                {statusRow(
                  capRes.passesSlabThick,
                  `مرحله ۲ (Track B) · دال دوطرفه: qu=${capRes.quSlab_kPa.toFixed(1)} kPa، Mu=${capRes.MuSlab_kNm_per_m.toFixed(1)} kN·m/m`,
                  `Stage 2 (Track B) · Two-Way Slab: qu=${capRes.quSlab_kPa.toFixed(1)} kPa, Mu=${capRes.MuSlab_kNm_per_m.toFixed(1)} kN·m/m`,
                  `As=${capRes.AsSlab_mm2_per_m.toFixed(0)} mm²/m`
                )}
                {statusRow(
                  capRes.passesBeamFlexure,
                  `مرحله ۳ (Track B) · تیر قاب: Mu=${capRes.MuBeam_kNm.toFixed(0)} kN·m، Vu=${capRes.VuBeam_kN.toFixed(0)} kN، εt=${capRes.beamEpsT.toFixed(4)}`,
                  `Stage 3 (Track B) · Frame Beam: Mu=${capRes.MuBeam_kNm.toFixed(0)} kN·m, Vu=${capRes.VuBeam_kN.toFixed(0)} kN, εt=${capRes.beamEpsT.toFixed(4)}`,
                  `As=${capRes.AsBeamReq_mm2.toFixed(0)} mm²`
                )}
                {statusRow(
                  capRes.passesColumnAndScwb,
                  `مرحله ۴ (Track B) · ستون و SCWB: Pu=${capRes.PuCol_kN.toFixed(0)} kN، P/(Ag·f'c)=${capRes.colAxialRatio.toFixed(2)}`,
                  `Stage 4 (Track B) · Column & SCWB: Pu=${capRes.PuCol_kN.toFixed(0)} kN, P/(Ag·f'c)=${capRes.colAxialRatio.toFixed(2)}`,
                  `SCWB=${capRes.scwbRatioEst.toFixed(2)}`
                )}
                {statusRow(
                  capRes.passesFootingBearing && capRes.passesFootingPunching,
                  `مرحله ۵ (Track B) · پی منفرد: qmax=${capRes.qMaxSoil_kPa.toFixed(0)}/${capQall} kPa، پانچ DCR=${capRes.punchingDcr.toFixed(2)}`,
                  `Stage 5 (Track B) · Footing: qmax=${capRes.qMaxSoil_kPa.toFixed(0)}/${capQall} kPa, Punching DCR=${capRes.punchingDcr.toFixed(2)}`,
                  `${capBftg}×${capBftg} m`
                )}
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 text-xs text-slate-700 dark:text-slate-300">
                <span className="font-bold text-teal-800 dark:text-teal-300">{t('الزام مکمل سیمانی (SCM): ', 'SCM & Durability Spec: ')}</span>
                {t(capRes.scmGuidanceFa, capRes.scmGuidanceEn)}
              </div>
            </div>

            {capRes.warningsFa.length > 0 && (
              <div className="rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20 p-3.5 space-y-1 text-xs text-amber-900 dark:text-amber-200">
                {(langMode === 'en' ? capRes.warningsEn : capRes.warningsFa).map((w, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-3 text-xs">
            <div className="font-bold text-slate-900 dark:text-white">
              {t('تنظیمات یکپارچه مصالح و ابعاد ساختمان', 'Unified Material & Building Sizing')}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'interior_dry', fa: 'محیط داخلی خشک', en: 'Interior Dry' },
                  { id: 'exterior_urban', fa: 'شهری / بیرونی', en: 'Urban Exterior' },
                  { id: 'marine_chloride', fa: 'دریایی (کلریدی)', en: 'Marine Chloride' },
                ] as const
              ).map((ex) => (
                <button
 key={ex.id}
 type="button"
 onClick={() => setCapExp(ex.id)}
 className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
 capExp === ex.id
 ? 'bg-teal-700 text-white'
 : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
 }`}
 >
                  {t(ex.fa, ex.en)}
                </button>
              ))}
            </div>

            {[
              { label: t('مقاومت مشخصه مشترک f\'c', 'Shared Specified f\'c'), val: capFc, min: 24, max: 45, step: 1, unit: ' MPa', set: setCapFc },
              { label: t('تعداد طبقات', 'Stories'), val: capStories, min: 2, max: 9, step: 1, unit: '', set: setCapStories },
              { label: t('دهانه کوتاه Lx', 'Short Span Lx'), val: capLx, min: 4.0, max: 7.0, step: 0.2, unit: ' m', set: setCapLx },
              { label: t('دهانه بلند Ly', 'Long Span Ly'), val: capLy, min: 4.6, max: 8.0, step: 0.2, unit: ' m', set: setCapLy },
              { label: t('ضخامت دال h_slab', 'Slab Thickness'), val: capHslab, min: 140, max: 280, step: 10, unit: ' mm', set: setCapHslab },
              { label: t('عمق تیر hb', 'Beam Depth hb'), val: capHb, min: 400, max: 750, step: 25, unit: ' mm', set: setCapHb },
              { label: t('بعد ستون مربعی c', 'Square Column c'), val: capCol, min: 350, max: 750, step: 25, unit: ' mm', set: setCapCol },
              { label: t('عرض پی مربعی B', 'Square Footing B'), val: capBftg, min: 2.0, max: 4.8, step: 0.2, unit: ' m', set: setCapBftg },
              { label: t('ضخامت پی h_ftg', 'Footing Thickness'), val: capHftg, min: 400, max: 950, step: 20, unit: ' mm', set: setCapHftg },
              { label: t('تنش مجاز خاک q_all', 'Allowable Soil q_all'), val: capQall, min: 120, max: 350, step: 10, unit: ' kPa', set: setCapQall },
            ].map((s, idx) => (
              <label key={idx} className="block space-y-1">
                <div className="flex justify-between text-slate-700 dark:text-slate-300">
                  <span>{s.label}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                    {s.val}
                    {s.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={s.val}
                  onChange={(e) => s.set(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
              </label>
            ))}
          </div>
        </div>
      )}

      <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
        {t(
          'یادداشت علمی و آموزشی: نتایج این استودیو بر پایه مدل‌های آموزشی ACI 318-19، ASCE 41-17، ACI 440.2R، ACI 562 و مبحث نهم / نشریه ۳۶۰ محاسبه شده‌اند و جایگزین تحلیل سه‌بعدی کامل، آزمایش‌های کارگاهی و تأیید مهندس دارای صلاحیت نیستند.',
          'Educational Note: Outputs implement ACI 318-19, ASCE 41-17, ACI 440.2R, ACI 562 & INBR-9 / Pub. 360 educational models and do not replace full 3D analysis, field lab testing, or licensed engineer sign-off.'
        )}
      </p>
    </section>
  );
};
