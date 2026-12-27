import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  Layers,
  RotateCcw,
  ShieldAlert,
  Wrench,
  XCircle,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  computeGlobalModelChecks,
  computeHandVsSoftwareAudit,
  evaluateWorkflowQaScore,
  recommendSteelSoftwareStack,
  STEEL_SOFTWARE_CATALOG,
  STEEL_WORKFLOW_QA_GATES,
  type AuditMemberKind,
  type SoftwareBugScenarioId,
  type SteelProjectArchetype,
} from '../../lib/steel/steel_software_workflow_engine';

export type SteelSoftwareWorkflowTabId =
  | 'hand_vs_software'
  | 'global_model_audit'
  | 'software_ecosystem'
  | 'qa_checklist_report';

interface SteelSoftwareWorkflowLabProps {
  langMode: LangMode;
  defaultTab?: SteelSoftwareWorkflowTabId;
}

const BUG_OPTIONS: {
  id: SoftwareBugScenarioId;
  labelFa: string;
  labelEn: string;
}[] = [
  { id: 'NONE', labelFa: 'مدل سالم و ممیزی‌شده (بدون خطا)', labelEn: 'Clean Audited Model (No Bug)' },
  { id: 'LB_SET_TO_ZERO', labelFa: 'خطای ۱: فرض مهار جانبی پیوسته (Lb ≈ 0)', labelEn: 'Bug 1: False Continuous Bracing (Lb ≈ 0)' },
  { id: 'LB_FULL_SPAN', labelFa: 'خطای ۲: قفل‌شدن طول مهارنشده روی کل دهانه (Lb = L)', labelEn: 'Bug 2: Unbraced Length Defaulted to Full Span (Lb = L)' },
  { id: 'K_PINNED_ON_SWAY', labelFa: 'خطای ۳: ضریب K=1.0 روی ستون قاب نامهار بدون تحلیل مستقیم', labelEn: 'Bug 3: Default K=1.0 on Sway Column without Direct Analysis' },
  { id: 'CB_OVERESTIMATED', labelFa: 'خطای ۴: قفل‌کردن ضریب گرادیان لنگر Cb=2.27 روی تیر ساده', labelEn: 'Bug 4: Inflated Cb=2.27 Override on Simple Gravity Beam' },
  { id: 'WRONG_END_RELEASE', labelFa: 'خطای ۵: آزادسازی/گیرداری اشتباه انتهایی (M33 End Release)', labelEn: 'Bug 5: Wrong End Moment Release (M33 Pin/Fixed Mismatch)' },
  { id: 'UNIT_SLIP_LOAD', labelFa: 'خطای ۶: بار بدون ضریب LRFD یا لغزش واحد ورودی', labelEn: 'Bug 6: Unfactored Service Load or Unit Conversion Slip' },
];

export const SteelSoftwareWorkflowLab: React.FC<SteelSoftwareWorkflowLabProps> = ({
  langMode,
  defaultTab = 'hand_vs_software',
}) => {
  const isFa = langMode !== 'en';
  const [activeTab, setActiveTab] = useState<SteelSoftwareWorkflowTabId>(defaultTab);

  // Tab 1: Virtual Lab #23 — Hand vs. Software Output Audit
  const [memberKind, setMemberKind] = useState<AuditMemberKind>('beam_ltb');
  const [spanOrHeightM, setSpanOrHeightM] = useState<number>(8.0);
  const [trueUnbracedLbM, setTrueUnbracedLbM] = useState<number>(4.0);
  const [trueEffectiveK, setTrueEffectiveK] = useState<number>(1.8);
  const [trueCb, setTrueCb] = useState<number>(1.14);
  const [factoredLoad, setFactoredLoad] = useState<number>(28);
  const [injectedBug, setInjectedBug] = useState<SoftwareBugScenarioId>('LB_SET_TO_ZERO');

  // Tab 2: Global Equilibrium, Base Shear, Modal Mass & Solver Conditioning
  const [floorAreaM2, setFloorAreaM2] = useState<number>(400);
  const [numStories, setNumStories] = useState<number>(6);
  const [unitDeadKnM2, setUnitDeadKnM2] = useState<number>(5.5);
  const [unitLiveKnM2, setUnitLiveKnM2] = useState<number>(2.0);
  const [selfWeightPerFloorKn, setSelfWeightPerFloorKn] = useState<number>(280);
  const [softwareSumRzKn, setSoftwareSumRzKn] = useState<number>(19680);
  const [seismicCoeffCs, setSeismicCoeffCs] = useState<number>(0.12);
  const [softwareRsaBaseShearKn, setSoftwareRsaBaseShearKn] = useState<number>(1380);
  const [modalMassSumXPct, setModalMassSumXPct] = useState<number>(93.5);
  const [modalMassSumYPct, setModalMassSumYPct] = useState<number>(84.0);
  const [solverLostDigits, setSolverLostDigits] = useState<number>(3.4);

  // Tab 3: Software Ecosystem & Project Stack Matcher
  const [archetype, setArchetype] = useState<SteelProjectArchetype>('multi_story_building');

  // Tab 4: 10-Gate QA Workflow Checklist
  const [checkedGateIds, setCheckedGateIds] = useState<string[]>([
    'qa_units',
    'qa_self_weight',
    'qa_releases_cb',
    'qa_load_combos',
    'qa_report_signoff',
  ]);

  const auditRes = useMemo(
    () =>
      computeHandVsSoftwareAudit({
        memberKind,
        spanOrHeightM,
        trueUnbracedLbM,
        trueEffectiveK,
        trueCb,
        factoredLoad,
        injectedBug,
      }),
    [memberKind, spanOrHeightM, trueUnbracedLbM, trueEffectiveK, trueCb, factoredLoad, injectedBug]
  );

  const globalRes = useMemo(
    () =>
      computeGlobalModelChecks({
        floorAreaM2,
        numStories,
        unitDeadKnM2,
        unitLiveKnM2,
        selfWeightPerFloorKn,
        softwareSumRzKn,
        seismicCoeffCs,
        softwareRsaBaseShearKn,
        modalMassSumXPct,
        modalMassSumYPct,
        solverLostDigits,
      }),
    [
      floorAreaM2,
      numStories,
      unitDeadKnM2,
      unitLiveKnM2,
      selfWeightPerFloorKn,
      softwareSumRzKn,
      seismicCoeffCs,
      softwareRsaBaseShearKn,
      modalMassSumXPct,
      modalMassSumYPct,
      solverLostDigits,
    ]
  );

  const stackRec = useMemo(() => recommendSteelSoftwareStack(archetype), [archetype]);
  const qaEval = useMemo(() => evaluateWorkflowQaScore(checkedGateIds), [checkedGateIds]);

  const applyAuditPreset = (preset: 'unsafe_lb' | 'unsafe_sway_k' | 'girder_pin_bug' | 'clean_match') => {
    if (preset === 'unsafe_lb') {
      setMemberKind('beam_ltb');
      setSpanOrHeightM(8.0);
      setTrueUnbracedLbM(4.0);
      setTrueCb(1.14);
      setFactoredLoad(28);
      setInjectedBug('LB_SET_TO_ZERO');
    } else if (preset === 'unsafe_sway_k') {
      setMemberKind('column_buckling');
      setSpanOrHeightM(4.5);
      setTrueEffectiveK(1.85);
      setFactoredLoad(1350);
      setInjectedBug('K_PINNED_ON_SWAY');
    } else if (preset === 'girder_pin_bug') {
      setMemberKind('moment_girder');
      setSpanOrHeightM(9.0);
      setTrueUnbracedLbM(3.0);
      setTrueCb(1.14);
      setFactoredLoad(46);
      setInjectedBug('WRONG_END_RELEASE');
    } else {
      setMemberKind('beam_ltb');
      setSpanOrHeightM(7.5);
      setTrueUnbracedLbM(2.5);
      setTrueCb(1.14);
      setFactoredLoad(26);
      setInjectedBug('NONE');
    }
  };

  const applyGlobalPreset = (preset: 'healthy' | 'missing_sw_modal' | 'singular_matrix') => {
    setFloorAreaM2(400);
    setNumStories(6);
    setUnitDeadKnM2(5.5);
    setUnitLiveKnM2(2.0);
    setSelfWeightPerFloorKn(280);
    setSeismicCoeffCs(0.12);
    if (preset === 'healthy') {
      // handTotalGravityKn = 6*(400*7.5 + 280) = 19680; handSeismic = 6*(400*5.5+280)=14880; ELF=1785.6; 85%=1517.8
      setSoftwareSumRzKn(19620);
      setSoftwareRsaBaseShearKn(1620);
      setModalMassSumXPct(95.2);
      setModalMassSumYPct(94.1);
      setSolverLostDigits(2.6);
    } else if (preset === 'missing_sw_modal') {
      setSoftwareSumRzKn(18000); // Missing self weight (1680 kN)
      setSoftwareRsaBaseShearKn(1290); // Below 85% ELF
      setModalMassSumXPct(88.5);
      setModalMassSumYPct(82.0);
      setSolverLostDigits(4.1);
    } else {
      setSoftwareSumRzKn(19680);
      setSoftwareRsaBaseShearKn(1580);
      setModalMassSumXPct(92.0);
      setModalMassSumYPct(91.5);
      setSolverLostDigits(11.6);
    }
  };

  const resetActiveTab = () => {
    if (activeTab === 'hand_vs_software') {
      applyAuditPreset('unsafe_lb');
    } else if (activeTab === 'global_model_audit') {
      applyGlobalPreset('missing_sw_modal');
    } else if (activeTab === 'software_ecosystem') {
      setArchetype('multi_story_building');
    } else {
      setCheckedGateIds(['qa_units', 'qa_self_weight', 'qa_releases_cb', 'qa_load_combos', 'qa_report_signoff']);
    }
  };

  const toggleGate = (id: string) => {
    setCheckedGateIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const selectAllGates = () => {
    setCheckedGateIds(STEEL_WORKFLOW_QA_GATES.map((g) => g.id));
  };

  // SVG bar scaling for Tab 1 (Hand vs Software DCR)
  const maxDcrScale = Math.max(1.5, auditRes.handDcr * 1.15, auditRes.softwareDcr * 1.15);
  const dcrToWidth = (dcr: number) => Math.min(260, Math.max(8, (dcr / maxDcrScale) * 260));
  const limitX = 110 + (1.0 / maxDcrScale) * 260;

  return (
    <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="text-xs font-medium text-[#647783] dark:text-slate-400">
            {isFa
              ? 'آزمایشگاه مجازی ۲۳ · ممیزی مدل نرم‌افزاری، تعادل کلی و گردش کار BIM فولاد'
              : 'Virtual Lab #23 · Hand-vs-Software Audit, Global Sanity Checks & Steel BIM Workflow'}
          </div>
          <h2 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#007AFF] shrink-0" />
            <span>
              {isFa
                ? 'استودیوی ممیزی نرم‌افزارهای سازه‌های فولادی و کنترل مستقل دستی'
                : 'Steel Software Verification & Independent Hand-Audit Studio'}
            </span>
          </h2>
        </div>
        <button
 type="button"
 onClick={resetActiveTab}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-[#173B59] dark:text-slate-200 hover:bg-[#F4F6F8] dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
 >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{isFa ? 'بازنشانی تب فعلی' : 'Reset Active Tab'}</span>
        </button>
      </div>

      {/* Interactive Segmented Tab Bar */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        {(
          [
            {
              id: 'hand_vs_software',
              fa: '۱. ممیزی حل دستی در برابر نرم‌افزار (آزمایشگاه ۲۳)',
              en: '1. Hand vs. Software Audit (Lab #23)',
            },
            {
              id: 'global_model_audit',
              fa: '۲. تعادل کلی، مشارکت جرمی و هشدار حلگر',
              en: '2. Global Equilibrium & Solver Log',
            },
            {
              id: 'software_ecosystem',
              fa: '۳. نقشه ابزارها (ETABS/SAP/Tekla/IDEA/OpenSees)',
              en: '3. Software Ecosystem & Stack Matcher',
            },
            {
              id: 'qa_checklist_report',
              fa: '۴. چک‌لیست ۱۰گانه QA و گزارش محاسبات',
              en: '4. 10-Gate QA Checklist & Report',
            },
          ] as { id: SteelSoftwareWorkflowTabId; fa: string; en: string }[]
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
 active
 ? 'bg-[#173B59] text-white shadow-sm'
 : 'text-[#173B59] dark:text-slate-300 hover:bg-white dark:hover:bg-[#122333]'
 }`}
 >
              {isFa ? tab.fa : tab.en}
            </button>
          );
        })}
      </div>

      {/* =================================================================== */}
      {/* TAB 1: HAND CALCULATION VS. SOFTWARE OUTPUT AUDIT (LAB #23)         */}
      {/* =================================================================== */}
      {activeTab === 'hand_vs_software' && (
        <div className="space-y-4">
          {/* Quick Scenario Presets */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-[#647783] dark:text-slate-400">
              {isFa ? 'سناریوهای خطای واقعی:' : 'Real-World Bug Presets:'}
            </span>
            <button
 type="button"
 onClick={() => applyAuditPreset('unsafe_lb')}
 className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-200 hover:border-[#007AFF]/65 font-medium whitespace-nowrap cursor-pointer"
 >
              {isFa ? 'تیر IPE 360 با خطای Lb=0 (قبولی کاذب!)' : 'IPE 360 False Lb=0 (False Pass!)'}
            </button>
            <button
 type="button"
 onClick={() => applyAuditPreset('unsafe_sway_k')}
 className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-200 hover:border-[#007AFF]/65 font-medium whitespace-nowrap cursor-pointer"
 >
              {isFa ? 'ستون قاب خمشی با خطای K=1.0' : 'Sway Column Default K=1.0 Bug'}
            </button>
            <button
 type="button"
 onClick={() => applyAuditPreset('girder_pin_bug')}
 className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-200 hover:border-[#007AFF]/65 font-medium whitespace-nowrap cursor-pointer"
 >
              {isFa ? 'تیر قاب W310 با آزادسازی اشتباه M33' : 'Moment Girder Accidental Pin Release'}
            </button>
            <button
 type="button"
 onClick={() => applyAuditPreset('clean_match')}
 className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-200 hover:border-[#007AFF]/65 font-medium whitespace-nowrap cursor-pointer"
 >
              {isFa ? 'مدل سالم تأییدشده (< 1%)' : 'Clean Verified Model (< 1%)'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left / Stage: Visual Comparison SVG + Two-Column Audit Table */}
            <div className="lg:col-span-7 space-y-4">
              {/* Dual-Coded Verdict Banner */}
              <div
                className={`rounded-xl border p-3.5 flex items-start gap-3 ${
                  auditRes.auditVerdict === 'VERIFIED_MATCH'
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-200'
                    : auditRes.auditVerdict === 'UNSAFE_MODEL_ERROR'
                      ? 'border-rose-300 dark:border-rose-800 bg-rose-50/80 dark:bg-rose-950/30 text-rose-950 dark:text-rose-200'
                      : 'border-amber-300 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200'
                }`}
              >
                {auditRes.auditVerdict === 'VERIFIED_MATCH' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : auditRes.auditVerdict === 'UNSAFE_MODEL_ERROR' ? (
                  <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1 text-xs">
                  <div className="font-bold">
                    {auditRes.auditVerdict === 'VERIFIED_MATCH'
                      ? isFa
                        ? `تأیید ممیزی (VERIFIED MATCH) · اختلاف DCR: ${auditRes.absErrorDcrPct.toFixed(2)}% ≤ 5%`
                        : `VERIFIED MATCH · DCR Discrepancy: ${auditRes.absErrorDcrPct.toFixed(2)}% ≤ 5%`
                      : auditRes.auditVerdict === 'UNSAFE_MODEL_ERROR'
                        ? isFa
                          ? `خطای خطرناک مدل (UNSAFE MODEL ERROR) · اختلاف DCR: ${auditRes.pctErrorDcr.toFixed(1)}%${auditRes.isFalsePass ? ' — قبولی کاذب نرم‌افزار!' : ''}`
                          : `UNSAFE MODEL ERROR · DCR Discrepancy: ${auditRes.pctErrorDcr.toFixed(1)}%${auditRes.isFalsePass ? ' — FALSE SOFTWARE PASS!' : ''}`
                        : isFa
                          ? `عدم تطابق محافظه‌کارانه (CONSERVATIVE MISMATCH) · اختلاف DCR: +${auditRes.absErrorDcrPct.toFixed(1)}%`
                          : `CONSERVATIVE MISMATCH · DCR Discrepancy: +${auditRes.absErrorDcrPct.toFixed(1)}%`}
                  </div>
                  <p className="leading-relaxed opacity-90">
                    {isFa ? auditRes.rootCauseFa : auditRes.rootCauseEn}
                  </p>
                  <p className="font-semibold pt-0.5">
                    {isFa ? 'اقدام اصلاحی: ' : 'Remediation: '}
                    <span className="font-normal">{isFa ? auditRes.fixActionFa : auditRes.fixActionEn}</span>
                  </p>
                </div>
              </div>

              {/* Interactive SVG DCR Comparison Plot */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-3">
                <svg
                  viewBox="0 0 420 175"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Hand vs Software DCR Comparison Chart"
                >
                  <rect x="0" y="0" width="420" height="175" rx="8" className="fill-white dark:fill-[#122333]" />
                  <text x="16" y="22" className="fill-[#173B59] dark:fill-slate-100 text-[11px] font-bold">
                    {isFa
                      ? `مقایسه نسبت تقاضا به ظرفیت (DCR) — ${auditRes.sectionLabel}`
                      : `Demand-to-Capacity Ratio (DCR) Audit — ${auditRes.sectionLabel}`}
                  </text>

                  {/* DCR = 1.00 Code Limit Vertical Line */}
                  <line
                    x1={limitX}
                    y1="36"
                    x2={limitX}
                    y2="142"
                    stroke="#007AFF"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                  <text
                    x={limitX}
                    y="156"
                    textAnchor="middle"
                    className="fill-[#0066D6] dark:fill-[#64B5FF] text-[9.5px] font-bold"
                  >
                    DCR = 1.00 ({isFa ? 'مرز ایمنی' : 'Code Limit'})
                  </text>

                  {/* Bar 1: Independent Hand Check */}
                  <text x="16" y="64" className="fill-[#173B59] dark:fill-slate-200 text-[10px] font-bold">
                    {isFa ? 'حل دستی مستقل' : 'Hand Check'}
                  </text>
                  <rect
                    x="110"
                    y="48"
                    width={dcrToWidth(auditRes.handDcr)}
                    height="24"
                    rx="4"
                    fill={auditRes.handPasses ? '#173B59' : '#B91C1C'}
                  />
                  <text
                    x={Math.min(395, 116 + dcrToWidth(auditRes.handDcr))}
                    y="64"
                    className="fill-[#173B59] dark:fill-slate-100 text-[10.5px] font-bold"
                  >
                    {auditRes.handDcr.toFixed(3)} ({auditRes.handPasses ? 'OK' : 'FAIL'})
                  </text>

                  {/* Bar 2: Software Reported */}
                  <text x="16" y="114" className="fill-[#647783] dark:fill-slate-300 text-[10px] font-bold">
                    {isFa ? 'خروجی نرم‌افزار' : 'Software Output'}
                  </text>
                  <rect
                    x="110"
                    y="98"
                    width={dcrToWidth(auditRes.softwareDcr)}
                    height="24"
                    rx="4"
                    fill={
                      auditRes.auditVerdict === 'VERIFIED_MATCH'
                        ? '#0F766E'
                        : auditRes.auditVerdict === 'UNSAFE_MODEL_ERROR'
                          ? '#007AFF'
                          : '#647783'
                    }
                  />
                  <text
                    x={Math.min(395, 116 + dcrToWidth(auditRes.softwareDcr))}
                    y="114"
                    className="fill-[#173B59] dark:fill-slate-100 text-[10.5px] font-bold"
                  >
                    {auditRes.softwareDcr.toFixed(3)} ({auditRes.softwarePasses ? 'OK' : 'FAIL'})
                  </text>

                  {/* Discrepancy Callout */}
                  <text x="16" y="162" className="fill-[#647783] dark:fill-slate-400 text-[9.5px]">
                    {isFa
                      ? `آستانه هشدار ممیزی: اختلاف بیش از ۵٪`
                      : `Audit alert threshold: |ΔDCR| > 5.0%`}
                  </text>
                </svg>
              </div>

              {/* Two-Column Audit Comparison Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F4F6F8] dark:bg-[#0B1722] border-b border-slate-200 dark:border-slate-800 text-[#647783] dark:text-slate-400">
                      <th className="text-start py-2.5 px-3">{isFa ? 'شاخص ممیزی' : 'Audit Metric'}</th>
                      <th className="text-start py-2.5 px-3">{isFa ? 'حل دستی مستقل' : 'Hand Check'}</th>
                      <th className="text-start py-2.5 px-3">{isFa ? 'خروجی نرم‌افزار' : 'Software'}</th>
                      <th className="text-start py-2.5 px-3">{isFa ? 'اختلاف (%)' : 'Diff (%)'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    <tr>
                      <td className="py-2 px-3 font-semibold text-[#173B59] dark:text-slate-200">
                        {isFa ? `تقاضای ضریب‌دار (${auditRes.demandUnit})` : `Factored Demand (${auditRes.demandUnit})`}
                      </td>
                      <td dir="ltr" className="py-2 px-3 font-mono tabular-nums text-slate-800 dark:text-slate-200">
                        {auditRes.handDemand.toFixed(1)}
                      </td>
                      <td dir="ltr" className="py-2 px-3 font-mono tabular-nums text-slate-800 dark:text-slate-200">
                        {auditRes.softwareDemand.toFixed(1)}
                      </td>
                      <td dir="ltr" className="py-2 px-3 font-mono tabular-nums font-bold text-[#173B59] dark:text-slate-200">
                        {auditRes.pctErrorDemand >= 0 ? '+' : ''}
                        {auditRes.pctErrorDemand.toFixed(1)}%
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-semibold text-[#173B59] dark:text-slate-200">
                        {isFa ? `ظرفیت طراحی LRFD (${auditRes.demandUnit})` : `LRFD Capacity (${auditRes.demandUnit})`}
                      </td>
                      <td dir="ltr" className="py-2 px-3 font-mono tabular-nums text-slate-800 dark:text-slate-200">
                        {auditRes.handCapacity.toFixed(1)}
                      </td>
                      <td dir="ltr" className="py-2 px-3 font-mono tabular-nums text-slate-800 dark:text-slate-200">
                        {auditRes.softwareCapacity.toFixed(1)}
                      </td>
                      <td dir="ltr" className="py-2 px-3 font-mono tabular-nums font-bold text-[#173B59] dark:text-slate-200">
                        {auditRes.pctErrorCapacity >= 0 ? '+' : ''}
                        {auditRes.pctErrorCapacity.toFixed(1)}%
                      </td>
                    </tr>
                    <tr className="bg-[#F4F6F8]/60 dark:bg-[#0B1722]/60">
                      <td className="py-2 px-3 font-bold text-[#173B59] dark:text-white">
                        {isFa ? 'نسبت تقاضا به ظرفیت (DCR)' : 'Demand / Capacity (DCR)'}
                      </td>
                      <td dir="ltr" className="py-2 px-3 font-mono tabular-nums font-bold text-[#173B59] dark:text-white">
                        {auditRes.handDcr.toFixed(3)}
                      </td>
                      <td dir="ltr" className="py-2 px-3 font-mono tabular-nums font-bold text-[#173B59] dark:text-white">
                        {auditRes.softwareDcr.toFixed(3)}
                      </td>
                      <td
                        dir="ltr"
                        className={`py-2 px-3 font-mono tabular-nums font-bold ${
                          auditRes.absErrorDcrPct <= 5
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {auditRes.pctErrorDcr >= 0 ? '+' : ''}
                        {auditRes.pctErrorDcr.toFixed(1)}%
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-semibold text-[#647783] dark:text-slate-400">
                        {isFa ? 'فرض حاکم' : 'Governing Parameter'}
                      </td>
                      <td className="py-2 px-3 text-[11px] text-slate-700 dark:text-slate-300">
                        {isFa ? auditRes.governingParameterHandFa : auditRes.governingParameterHandEn}
                      </td>
                      <td colSpan={2} className="py-2 px-3 text-[11px] text-slate-700 dark:text-slate-300">
                        {isFa ? auditRes.governingParameterSoftFa : auditRes.governingParameterSoftEn}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right / Control Deck */}
            <div className="lg:col-span-5 space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#173B59] dark:text-slate-200">
                  {isFa ? 'عضو معیار (Benchmark Member)' : 'Benchmark Member'}
                </label>
                <div className="grid grid-cols-1 gap-1.5">
                  {(
                    [
                      { id: 'beam_ltb', fa: 'تیر ساده IPE 360 (کنترل خمش و LTB)', en: 'Simple Beam IPE 360 (Flexure & LTB)' },
                      { id: 'column_buckling', fa: 'ستون قاب HEB 260 (کمانش فشاری)', en: 'Frame Column HEB 260 (Axial Buckling)' },
                      { id: 'moment_girder', fa: 'تیر قاب خمشی W310×97 (گیردار دو سر)', en: 'Moment Girder W310×97 (Fixed Ends)' },
                    ] as { id: AuditMemberKind; fa: string; en: string }[]
                  ).map((opt) => (
                    <button
 key={opt.id}
 type="button"
 onClick={() => {
 setMemberKind(opt.id);
 if (opt.id === 'beam_ltb') {
 setSpanOrHeightM(8.0);
 setTrueUnbracedLbM(4.0);
 setFactoredLoad(28);
 } else if (opt.id === 'column_buckling') {
 setSpanOrHeightM(4.5);
 setTrueEffectiveK(1.85);
 setFactoredLoad(1350);
 } else {
 setSpanOrHeightM(9.0);
 setTrueUnbracedLbM(3.0);
 setFactoredLoad(46);
 }
 }}
 className={`text-start px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
 memberKind === opt.id
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-white dark:bg-[#122333] text-[#173B59] dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#007AFF]/65'
 }`}
 >
                      {isFa ? opt.fa : opt.en}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#173B59] dark:text-slate-200">
                  {isFa ? 'خطای مدل‌سازی تزریق‌شده در نرم‌افزار' : 'Injected Software Modeling Bug'}
                </label>
                <select
                  value={injectedBug}
                  onChange={(e) => setInjectedBug(e.target.value as SoftwareBugScenarioId)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] text-xs font-medium text-slate-800 dark:text-slate-100"
                >
                  {BUG_OPTIONS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {isFa ? b.labelFa : b.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              {/* Parameter Sliders */}
              <div className="space-y-3 pt-1">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {memberKind === 'column_buckling'
                        ? isFa ? 'ارتفاع طبقه H' : 'Story Height H'
                        : isFa ? 'دهانه تیر L' : 'Beam Span L'}
                    </span>
                    <span dir="ltr" className="font-mono tabular-nums font-bold text-[#173B59] dark:text-white">
                      {spanOrHeightM.toFixed(1)} m
                    </span>
                  </div>
                  <input
                    type="range"
                    min={memberKind === 'column_buckling' ? 3.0 : 4.0}
                    max={memberKind === 'column_buckling' ? 7.5 : 12.0}
                    step={0.5}
                    value={spanOrHeightM}
                    onChange={(e) => setSpanOrHeightM(Number(e.target.value))}
                    className="w-full accent-[#173B59]"
                  />
                </div>

                {memberKind !== 'column_buckling' ? (
                  <>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {isFa ? 'طول مهارنشده واقعی Lb' : 'True Unbraced Length Lb'}
                        </span>
                        <span dir="ltr" className="font-mono tabular-nums font-bold text-[#173B59] dark:text-white">
                          {Math.min(trueUnbracedLbM, spanOrHeightM).toFixed(1)} m
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1.0}
                        max={spanOrHeightM}
                        step={0.5}
                        value={Math.min(trueUnbracedLbM, spanOrHeightM)}
                        onChange={(e) => setTrueUnbracedLbM(Number(e.target.value))}
                        className="w-full accent-[#173B59]"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {isFa ? 'ضریب گرادیان لنگر واقعی Cb' : 'True Moment Gradient Cb'}
                        </span>
                        <span dir="ltr" className="font-mono tabular-nums font-bold text-[#173B59] dark:text-white">
                          {trueCb.toFixed(2)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1.0}
                        max={1.67}
                        step={0.02}
                        value={trueCb}
                        onChange={(e) => setTrueCb(Number(e.target.value))}
                        className="w-full accent-[#173B59]"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {isFa ? 'بار گسترده ضریب‌دار wu' : 'Factored UDL wu'}
                        </span>
                        <span dir="ltr" className="font-mono tabular-nums font-bold text-[#173B59] dark:text-white">
                          {factoredLoad.toFixed(0)} kN/m
                        </span>
                      </div>
                      <input
                        type="range"
                        min={12}
                        max={75}
                        step={2}
                        value={factoredLoad}
                        onChange={(e) => setFactoredLoad(Number(e.target.value))}
                        className="w-full accent-[#173B59]"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {isFa ? 'ضریب طول مؤثر واقعی K (قاب نامهار)' : 'True Sway Effective Length K'}
                        </span>
                        <span dir="ltr" className="font-mono tabular-nums font-bold text-[#173B59] dark:text-white">
                          {trueEffectiveK.toFixed(2)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1.0}
                        max={2.4}
                        step={0.05}
                        value={trueEffectiveK}
                        onChange={(e) => setTrueEffectiveK(Number(e.target.value))}
                        className="w-full accent-[#173B59]"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {isFa ? 'بار فشاری ضریب‌دار ستون Pu' : 'Factored Column Load Pu'}
                        </span>
                        <span dir="ltr" className="font-mono tabular-nums font-bold text-[#173B59] dark:text-white">
                          {factoredLoad.toFixed(0)} kN
                        </span>
                      </div>
                      <input
                        type="range"
                        min={500}
                        max={2200}
                        step={50}
                        value={factoredLoad}
                        onChange={(e) => setFactoredLoad(Number(e.target.value))}
                        className="w-full accent-[#173B59]"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: GLOBAL EQUILIBRIUM, MODAL MASS & SOLVER LOG AUDITOR          */}
      {/* =================================================================== */}
      {activeTab === 'global_model_audit' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-[#647783] dark:text-slate-400">
              {isFa ? 'پرونده‌های نمونه:' : 'Model Presets:'}
            </span>
            <button
 type="button"
 onClick={() => applyGlobalPreset('healthy')}
 className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-200 font-medium whitespace-nowrap cursor-pointer"
 >
              {isFa ? 'ساختمان ۶ طبقه سالم (تأیید ۴ دروازه)' : 'Healthy 6-Story Building (All Pass)'}
            </button>
            <button
 type="button"
 onClick={() => applyGlobalPreset('missing_sw_modal')}
 className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-200 font-medium whitespace-nowrap cursor-pointer"
 >
              {isFa ? 'وزن خودی صفر + کمبود مشارکت مدال' : 'Missing Self-Weight + Low Modal Mass'}
            </button>
            <button
 type="button"
 onClick={() => applyGlobalPreset('singular_matrix')}
 className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-200 font-medium whitespace-nowrap cursor-pointer"
 >
              {isFa ? 'ماتریس تکین (۱۱.۶ رقم از دست‌رفته)' : 'Singular Stiffness Matrix (11.6 Lost Digits)'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Results & 4-Gate Scorecard */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Gate 1: Gravity Sum Rz */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-3.5 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#173B59] dark:text-slate-200">
                      {isFa ? '۱. تعادل قائم ΣRz' : '1. Gravity ΣRz Check'}
                    </span>
                    <span
                      className={`font-bold ${
                        globalRes.gravityStatus === 'PASS'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : globalRes.gravityStatus === 'WARN'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {globalRes.gravityStatus}
                    </span>
                  </div>
                  <div dir="ltr" className="font-mono tabular-nums text-sm font-bold text-[#173B59] dark:text-white">
                    {softwareSumRzKn.toFixed(0)} / {globalRes.handTotalGravityKn.toFixed(0)} kN (
                    {globalRes.gravityErrorPct >= 0 ? '+' : ''}
                    {globalRes.gravityErrorPct.toFixed(1)}%)
                  </div>
                </div>

                {/* Gate 2: Dynamic Base Shear Scaling */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-3.5 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#173B59] dark:text-slate-200">
                      {isFa ? '۲. هم‌پایه‌سازی برش پایه طیفی' : '2. RSA Base Shear Scaling'}
                    </span>
                    <span
                      className={`font-bold ${
                        globalRes.rsaScalingStatus === 'PASS'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {globalRes.rsaScalingStatus === 'PASS' ? 'PASS' : 'SCALE'}
                    </span>
                  </div>
                  <div dir="ltr" className="font-mono tabular-nums text-sm font-bold text-[#173B59] dark:text-white">
                    {globalRes.rsaToElfPct.toFixed(1)}% ELF · SF = {globalRes.requiredRsaScaleFactor.toFixed(3)}
                  </div>
                </div>

                {/* Gate 3: Modal Mass */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-3.5 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#173B59] dark:text-slate-200">
                      {isFa ? '۳. مشارکت جرمی مدال (≥ 90%)' : '3. Modal Mass (≥ 90%)'}
                    </span>
                    <span
                      className={`font-bold ${
                        globalRes.modalMassPass
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {globalRes.modalMassPass ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                  <div dir="ltr" className="font-mono tabular-nums text-sm font-bold text-[#173B59] dark:text-white">
                    X: {modalMassSumXPct.toFixed(1)}% · Y: {modalMassSumYPct.toFixed(1)}%
                  </div>
                </div>

                {/* Gate 4: Solver Lost Digits */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-3.5 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#173B59] dark:text-slate-200">
                      {isFa ? '۴. سلامت ماتریس سختی' : '4. Stiffness Conditioning'}
                    </span>
                    <span
                      className={`font-bold ${
                        globalRes.solverConditionStatus === 'HEALTHY'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : globalRes.solverConditionStatus === 'WARNING'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {globalRes.solverConditionStatus}
                    </span>
                  </div>
                  <div dir="ltr" className="font-mono tabular-nums text-sm font-bold text-[#173B59] dark:text-white">
                    {solverLostDigits.toFixed(1)} {isFa ? 'رقم از دست‌رفته' : 'lost digits'}
                  </div>
                </div>
              </div>

              {/* Diagnostics List */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] p-4 space-y-2">
                <div className="text-xs font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                  {globalRes.overallModelPass ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span>
                    {globalRes.overallModelPass
                      ? isFa ? 'گزارش سلامت مدل: تمام ۴ کنترل کلی تأیید شدند' : 'Model Health Report: All 4 Global Checks Passed'
                      : isFa ? 'گزارش سلامت مدل: خطاهای کلی نیازمند اصلاح پیش از طراحی اعضا' : 'Model Health Report: Global Errors Require Fix Before Member Design'}
                  </span>
                </div>
                <ul className="list-disc ps-5 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {(isFa ? globalRes.diagnosticsFa : globalRes.diagnosticsEn).map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Sliders */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {isFa ? 'واکنش قائم گزارش‌شده نرم‌افزار ΣRz' : 'Software Reported ΣRz'}
                  </span>
                  <span dir="ltr" className="font-mono tabular-nums font-bold text-[#173B59] dark:text-white">
                    {softwareSumRzKn.toFixed(0)} kN
                  </span>
                </div>
                <input
                  type="range"
                  min={15000}
                  max={23000}
                  step={120}
                  value={softwareSumRzKn}
                  onChange={(e) => setSoftwareSumRzKn(Number(e.target.value))}
                  className="w-full accent-[#173B59]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {isFa ? 'برش پایه طیفی نرم‌افزار V_RSA' : 'Software RSA Base Shear'}
                  </span>
                  <span dir="ltr" className="font-mono tabular-nums font-bold text-[#173B59] dark:text-white">
                    {softwareRsaBaseShearKn.toFixed(0)} kN
                  </span>
                </div>
                <input
                  type="range"
                  min={900}
                  max={2100}
                  step={30}
                  value={softwareRsaBaseShearKn}
                  onChange={(e) => setSoftwareRsaBaseShearKn(Number(e.target.value))}
                  className="w-full accent-[#173B59]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {isFa ? 'مشارکت جرمی مدال امتداد X' : 'Modal Mass Participation X'}
                  </span>
                  <span dir="ltr" className="font-mono tabular-nums font-bold text-[#173B59] dark:text-white">
                    {modalMassSumXPct.toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={65}
                  max={100}
                  step={0.5}
                  value={modalMassSumXPct}
                  onChange={(e) => setModalMassSumXPct(Number(e.target.value))}
                  className="w-full accent-[#173B59]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {isFa ? 'مشارکت جرمی مدال امتداد Y' : 'Modal Mass Participation Y'}
                  </span>
                  <span dir="ltr" className="font-mono tabular-nums font-bold text-[#173B59] dark:text-white">
                    {modalMassSumYPct.toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={65}
                  max={100}
                  step={0.5}
                  value={modalMassSumYPct}
                  onChange={(e) => setModalMassSumYPct(Number(e.target.value))}
                  className="w-full accent-[#173B59]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {isFa ? 'ارقام از دست‌رفته در لاگ حلگر (Lost Digits)' : 'Solver Log Lost Digits of Accuracy'}
                  </span>
                  <span dir="ltr" className="font-mono tabular-nums font-bold text-[#173B59] dark:text-white">
                    {solverLostDigits.toFixed(1)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={14.0}
                  step={0.1}
                  value={solverLostDigits}
                  onChange={(e) => setSolverLostDigits(Number(e.target.value))}
                  className="w-full accent-[#173B59]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: SOFTWARE ECOSYSTEM & PROJECT STACK MATCHER                   */}
      {/* =================================================================== */}
      {activeTab === 'software_ecosystem' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'multi_story_building', fa: 'ساختمان چندطبقه فولادی', en: 'Multi-Story Building' },
                { id: 'industrial_shed_crane', fa: 'سوله و جرثقیل سقفی', en: 'Industrial Shed & Crane' },
                { id: 'complex_steel_connection', fa: 'اتصال پیچیده CBFEM', en: 'Complex Joint (CBFEM)' },
                { id: 'nonlinear_seismic_research', fa: 'پژوهش غیرخطی لرزه‌ای', en: 'Nonlinear Seismic R&D' },
                { id: 'shop_fabrication_bim', fa: 'شاپ‌دراوینگ و BIM ساخت', en: 'Shop Detailing & BIM' },
              ] as { id: SteelProjectArchetype; fa: string; en: string }[]
            ).map((opt) => (
              <button
 key={opt.id}
 type="button"
 onClick={() => setArchetype(opt.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
 archetype === opt.id
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-200 border-slate-200 dark:border-slate-700'
 }`}
 >
                {isFa ? opt.fa : opt.en}
              </button>
            ))}
          </div>

          {/* Recommended Stack Box */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#007AFF]" />
                <span>
                  {isFa ? 'زنجیره ابزار پیشنهادی: ' : 'Recommended Stack: '}
                  {stackRec.primaryAnalysisTool} + {stackRec.secondaryOrDetailingTool}
                </span>
              </div>
              <span dir="ltr" className="font-mono text-[11px] text-[#647783] dark:text-slate-400">
                {stackRec.interchangeFormat}
              </span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {isFa ? stackRec.workflowSummaryFa : stackRec.workflowSummaryEn}
            </p>
            <div className="pt-1">
              <div className="text-[11px] font-bold text-[#173B59] dark:text-slate-200 mb-1">
                {isFa ? 'کنترل‌های دستی اجباری برای این پروژه:' : 'Mandatory Independent Hand Checks:'}
              </div>
              <ul className="list-disc ps-5 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                {(isFa ? stackRec.mandatoryHandChecksFa : stackRec.mandatoryHandChecksEn).map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* 8-Tool Comparative Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#F4F6F8] dark:bg-[#0B1722] border-b border-slate-200 dark:border-slate-800 text-[#647783] dark:text-slate-400">
                  <th className="text-start py-2.5 px-3">{isFa ? 'نرم‌افزار' : 'Software'}</th>
                  <th className="text-start py-2.5 px-3">{isFa ? 'نقش تخصصی' : 'Primary Role'}</th>
                  <th className="text-start py-2.5 px-3">{isFa ? 'خطای رایج مدل‌سازی' : 'Common Pitfall'}</th>
                  <th className="text-start py-2.5 px-3">{isFa ? 'شفافیت نسخه و مرز کاربرد' : 'Version & Scope Boundary'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {STEEL_SOFTWARE_CATALOG.map((sw) => {
                  const isHighlighted =
                    sw.id === stackRec.primaryAnalysisTool || sw.id === stackRec.secondaryOrDetailingTool;
                  return (
                    <tr
                      key={sw.id}
                      className={
                        isHighlighted
                          ? 'bg-amber-50/50 dark:bg-amber-950/15'
                          : 'bg-white dark:bg-[#122333]'
                      }
                    >
                      <td className="py-2.5 px-3 font-bold text-[#173B59] dark:text-white whitespace-nowrap">
                        <div>{sw.name}</div>
                        <div className="text-[10px] font-normal text-[#647783] dark:text-slate-400">{sw.vendor}</div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                        <div>{isFa ? sw.primaryRoleFa : sw.primaryRoleEn}</div>
                        <div dir="ltr" className="text-[10px] font-mono text-[#647783] dark:text-slate-400 mt-0.5">
                          {sw.exchangeFormats}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-rose-800 dark:text-rose-300">
                        {isFa ? sw.commonPitfallFa : sw.commonPitfallEn}
                      </td>
                      <td className="py-2.5 px-3 text-[11px] text-slate-600 dark:text-slate-400">
                        {isFa ? sw.versionBoundaryFa : sw.versionBoundaryEn}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: 10-GATE PRE-MODELING QA CHECKLIST & REPORT READINESS         */}
      {/* =================================================================== */}
      {activeTab === 'qa_checklist_report' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-4">
            <div className="flex items-center gap-3">
              {qaEval.readinessStatus === 'READY_FOR_PEER_REVIEW' ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              ) : qaEval.readinessStatus === 'NEEDS_REMEDIATION' ? (
                <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />
              ) : (
                <ShieldAlert className="w-6 h-6 text-rose-600 shrink-0" />
              )}
              <div>
                <div className="text-xs font-bold text-[#173B59] dark:text-white">
                  {qaEval.readinessStatus === 'READY_FOR_PEER_REVIEW'
                    ? isFa ? 'آماده ارسال برای بازبینی همتا (Peer Review Ready)' : 'READY FOR PEER REVIEW'
                    : qaEval.readinessStatus === 'NEEDS_REMEDIATION'
                      ? isFa ? 'دروازه‌های بحرانی ایمن‌اند · تکمیل موارد مستندسازی توصیه می‌شود' : 'Safety Gates Clear · Complete Documentation Items'
                      : isFa
                        ? `مسدودشده توسط ${qaEval.missingBlockingIds.length} دروازه ایمنی بحرانی!`
                        : `BLOCKED by ${qaEval.missingBlockingIds.length} Safety-Critical Gate(s)!`}
                </div>
                <div className="text-xs text-[#647783] dark:text-slate-400 font-mono tabular-nums">
                  {qaEval.passedCount} / {qaEval.totalCount} ({qaEval.scorePct}%)
                </div>
              </div>
            </div>
            <button
 type="button"
 onClick={selectAllGates}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#173B59] text-white text-xs font-semibold hover:bg-[#1F4E75] whitespace-nowrap cursor-pointer"
 >
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>{isFa ? 'تأیید تمام ۱۰ دروازه' : 'Check All 10 Gates'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {STEEL_WORKFLOW_QA_GATES.map((gate, idx) => {
              const checked = checkedGateIds.includes(gate.id);
              return (
                <button
 key={gate.id}
 type="button"
 onClick={() => toggleGate(gate.id)}
 className={`text-start rounded-xl border p-3 flex items-start gap-2.5 transition-colors cursor-pointer ${
 checked
 ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20'
 : gate.blocking
 ? 'border-rose-200 dark:border-rose-900/60 bg-white dark:bg-[#122333]'
 : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333]'
 }`}
 >
                  <span
                    className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 text-[10px] font-bold ${
                      checked
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-slate-400 dark:border-slate-600 text-transparent'
                    }`}
                  >
                    ✓
                  </span>
                  <div className="space-y-0.5 text-xs">
                    <div className="font-semibold text-[#173B59] dark:text-slate-100">
                      {idx + 1}. {isFa ? gate.labelFa : gate.labelEn}
                    </div>
                    <div className="text-[11px] text-[#647783] dark:text-slate-400">
                      {gate.blocking
                        ? isFa ? 'دروازه ایمنی الزامی (Blocking)' : 'Safety-Critical Blocking Gate'
                        : isFa ? 'دروازه کیفیت و مستندسازی' : 'Quality & Documentation Gate'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2.5">
            <Wrench className="w-4 h-4 text-[#007AFF] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {isFa
                ? 'مرز مسئولیت مهندسی: نرم‌افزار ابزار تسریع محاسبه ماتریسی است نه مرجع تأیید ایمنی. هر دفترچه محاسبات حرفه‌ای باید شامل نسخه نرم‌افزار، آیین‌نامه فعال، کنترل تعادل کلی، حل دستی مستقل اعضای بحرانی و امضای مهندس دارای صلاحیت باشد.'
                : 'Engineering Boundary: Structural software accelerates matrix algebra—it never assumes professional liability. Every verifiable report must state software build, active code edition, global equilibrium checks, independent hand spot-checks, and licensed engineer sign-off.'}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
