import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileCheck2,
  Layers,
  RotateCcw,
  Scale,
  ShieldAlert,
  Sliders,
  XCircle,
} from 'lucide-react';
import {
  CAPSTONE_STEEL_GRADES,
  CAPSTONE_TRIAL_PROFILES,
  DEFAULT_TRIPLE_VERIFY_ROWS,
  STEEL_CAPSTONE_PROJECTS_14,
  computeTripleVerificationAudit,
  evaluateCapstoneDesignTrial,
  evaluateIntegratedBuildingCapstone,
  generateCapstoneReportSummary,
  type CapstoneCategory,
  type CapstoneDesignMethod,
  type IntegratedTypology,
  type SteelGradeId,
  type TripleVerificationRowInput,
} from '../../lib/steel/steel_capstone_projects_engine';

export type SteelCapstoneTabId =
  | 'fourteen_capstones'
  | 'integrated_frame_shed'
  | 'triple_verification'
  | 'capstone_report_rubric';

interface SteelCapstoneProjectsLabProps {
  lang?: 'fa' | 'en';
  defaultTab?: SteelCapstoneTabId;
}

const CATEGORY_LABELS: Record<'all' | CapstoneCategory, { fa: string; en: string }> = {
  all: { fa: 'همه ۱۴ پروژه', en: 'All 14 Projects' },
  member: { fa: 'اعضا (۱–۴)', en: 'Members (1–4)' },
  connection: { fa: 'اتصالات (۵–۷)', en: 'Connections (5–7)' },
  lateral_system: { fa: 'سیستم جانبی (۸–۹)', en: 'Lateral (8–9)' },
  building_shed: { fa: 'سوله و ساختمان (۱۰–۱۱)', en: 'Shed & Building (10–11)' },
  qa_verification: { fa: 'کنترل کیفیت و گزارش (۱۲–۱۴)', en: 'QA & Report (12–14)' },
};

export const SteelCapstoneProjectsLab: React.FC<SteelCapstoneProjectsLabProps> = ({
  lang = 'fa',
  defaultTab = 'fourteen_capstones',
}) => {
  const isFa = lang === 'fa';
  const [activeTab, setActiveTab] = useState<SteelCapstoneTabId>(defaultTab);

  // Tab 1 State: 14-Project Selector & Multi-Limit-State Trial Designer
  const [categoryFilter, setCategoryFilter] = useState<'all' | CapstoneCategory>('all');
  const [projectId, setProjectId] = useState<string>('cap11_multistory_building');
  const [profileId, setProfileId] = useState<string>('HEB320');
  const [gradeId, setGradeId] = useState<SteelGradeId>('A992_S355');
  const [method, setMethod] = useState<CapstoneDesignMethod>('LRFD');
  const [lengthM, setLengthM] = useState<number>(3.6);
  const [demandScale, setDemandScale] = useState<number>(1.0);
  const [unbracedRatio, setUnbracedRatio] = useState<number>(0.5);

  // Tab 2 State: Integrated Building / Industrial Shed Capstone
  const [typology, setTypology] = useState<IntegratedTypology>('multistory_dual');
  const [storiesOrSpans, setStoriesOrSpans] = useState<number>(5);
  const [bayWidthM, setBayWidthM] = useState<number>(6.0);
  const [storyHeightM, setStoryHeightM] = useState<number>(3.6);
  const [gravityLoadKpa, setGravityLoadKpa] = useState<number>(7.5);
  const [lateralCoeffCs, setLateralCoeffCs] = useState<number>(0.12);
  const [sizingTier, setSizingTier] = useState<'light' | 'balanced' | 'heavy'>('balanced');

  // Tab 3 State: Triple Cross-Verification Comparator
  const [verifyRows, setVerifyRows] = useState<TripleVerificationRowInput[]>(
    DEFAULT_TRIPLE_VERIFY_ROWS
  );

  // Tab 4 State: Structured Report & 100-Point Rubric
  const [includeShopQA, setIncludeShopQA] = useState<boolean>(true);
  const [includeFireSpec, setIncludeFireSpec] = useState<boolean>(true);
  const [includeDisclaimer, setIncludeDisclaimer] = useState<boolean>(true);
  const [copiedReport, setCopiedReport] = useState<boolean>(false);

  const selectProject = (id: string) => {
    const spec = STEEL_CAPSTONE_PROJECTS_14.find((p) => p.id === id);
    if (!spec) return;
    setProjectId(spec.id);
    setProfileId(spec.recommendedProfileId);
    setGradeId(spec.defaultGrade);
    setLengthM(spec.defaultLengthM);
    setDemandScale(1.0);
    setUnbracedRatio(0.5);
  };

  const resetTab1 = () => {
    setCategoryFilter('all');
    setMethod('LRFD');
    selectProject('cap11_multistory_building');
  };

  const switchTypology = (next: IntegratedTypology) => {
    setTypology(next);
    if (next === 'multistory_dual') {
      setStoriesOrSpans(5);
      setBayWidthM(6.0);
      setStoryHeightM(3.6);
      setGravityLoadKpa(7.5);
      setLateralCoeffCs(0.12);
      setSizingTier('balanced');
    } else {
      setStoriesOrSpans(24);
      setBayWidthM(7.0);
      setStoryHeightM(7.5);
      setGravityLoadKpa(2.6);
      setLateralCoeffCs(0.11);
      setSizingTier('balanced');
    }
  };

  const applyTriplePreset = (mode: 'aligned' | 'warning' | 'fault') => {
    if (mode === 'aligned') {
      setVerifyRows(DEFAULT_TRIPLE_VERIFY_ROWS);
      return;
    }
    if (mode === 'warning') {
      setVerifyRows(
        DEFAULT_TRIPLE_VERIFY_ROWS.map((r) =>
          r.id === 'tv_beam_moment'
            ? { ...r, softwareValue: Number((r.handValue * 0.928).toFixed(2)) }
            : r.id === 'tv_drift'
            ? { ...r, softwareValue: Number((r.handValue * 1.078).toFixed(2)) }
            : r
        )
      );
      return;
    }
    setVerifyRows(
      DEFAULT_TRIPLE_VERIFY_ROWS.map((r) =>
        r.id === 'tv_base_shear'
          ? { ...r, softwareValue: Number((r.handValue * 1.18).toFixed(1)) }
          : r.id === 'tv_drift'
          ? { ...r, softwareValue: Number((r.handValue * 1.24).toFixed(2)) }
          : r
      )
    );
  };

  const updateVerifyCell = (
    id: string,
    field: 'handValue' | 'scriptValue' | 'softwareValue',
    raw: string
  ) => {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    setVerifyRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: parsed } : row))
    );
  };

  const filteredProjects = useMemo(
    () =>
      categoryFilter === 'all'
        ? STEEL_CAPSTONE_PROJECTS_14
        : STEEL_CAPSTONE_PROJECTS_14.filter((p) => p.category === categoryFilter),
    [categoryFilter]
  );

  const trial = useMemo(
    () =>
      evaluateCapstoneDesignTrial({
        projectId,
        profileId,
        gradeId,
        method,
        lengthM,
        demandScale,
        unbracedRatio,
      }),
    [projectId, profileId, gradeId, method, lengthM, demandScale, unbracedRatio]
  );

  const integrated = useMemo(
    () =>
      evaluateIntegratedBuildingCapstone({
        typology,
        storiesOrSpans,
        bayWidthM,
        storyHeightM,
        gravityLoadKpa,
        lateralCoeffCs,
        sizingTier,
        method,
      }),
    [typology, storiesOrSpans, bayWidthM, storyHeightM, gravityLoadKpa, lateralCoeffCs, sizingTier, method]
  );

  const tripleAudit = useMemo(() => computeTripleVerificationAudit(verifyRows), [verifyRows]);

  const report = useMemo(
    () =>
      generateCapstoneReportSummary({
        trial,
        tripleAudit,
        includeShopDrawingChecklist: includeShopQA,
        includeFireCorrosionSpec: includeFireSpec,
        includeDisclaimer,
      }),
    [trial, tripleAudit, includeShopQA, includeFireSpec, includeDisclaimer]
  );

  const handleCopySummary = () => {
    const text = isFa ? report.markdownSummaryFa : report.markdownSummaryEn;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 1800);
  };

  const tabs: { id: SteelCapstoneTabId; labelFa: string; labelEn: string; icon: React.ReactNode }[] = [
    {
      id: 'fourteen_capstones',
      labelFa: '۱۴ پروژه جامع و طراح مقطع',
      labelEn: '14 Capstones & Section Designer',
      icon: <Layers className="w-4 h-4" />,
    },
    {
      id: 'integrated_frame_shed',
      labelFa: 'ساختمان چندطبقه و سوله صنعتی',
      labelEn: 'Multi-Story Building & Shed',
      icon: <Building2 className="w-4 h-4" />,
    },
    {
      id: 'triple_verification',
      labelFa: 'راستی‌آزمایی سه‌گانه (≤ ۵٪)',
      labelEn: 'Triple Cross-Verification (≤ 5%)',
      icon: <Scale className="w-4 h-4" />,
    },
    {
      id: 'capstone_report_rubric',
      labelFa: 'دفترچه محاسبات و داوری ۱۰۰ امتیازی',
      labelEn: 'Calc Report & 100-Pt Rubric',
      icon: <FileCheck2 className="w-4 h-4" />,
    },
  ];

  const renderStatusLabel = (status: 'PASS' | 'MARGINAL' | 'FAIL') => {
    if (status === 'PASS') {
      return (
        <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300 font-bold text-xs">
          <CheckCircle2 className="w-4 h-4" />
          <span>{isFa ? 'ایمن و تأییدشده (PASS)' : 'SAFE / PASS'}</span>
        </span>
      );
    }
    if (status === 'MARGINAL') {
      return (
        <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-300 font-bold text-xs">
          <AlertTriangle className="w-4 h-4" />
          <span>{isFa ? 'مرزی (MARGINAL)' : 'MARGINAL'}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-300 font-bold text-xs">
        <XCircle className="w-4 h-4" />
        <span>{isFa ? 'عدم کفایت (FAIL)' : 'OVERSTRESSED / FAIL'}</span>
      </span>
    );
  };

  return (
    <div
      dir={isFa ? 'rtl' : 'ltr'}
      className="rounded-2xl border border-[#647783]/30 bg-[#F4F6F8] dark:bg-[#0B1722] text-slate-900 dark:text-slate-100 overflow-hidden"
    >
      {/* Header Bar */}
      <div className="bg-[#173B59] text-white px-5 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-[#64B5FF] font-bold">
            {isFa ? 'ماژول ST-19 · فاز ۱۲ (نهایی دانشکده فولاد)' : 'Module ST-19 · Phase 12 (Steel Faculty Capstone)'}
          </div>
          <h3 className="text-base sm:text-lg font-extrabold mt-0.5">
            {isFa
              ? 'استودیوی ۱۴ پروژه جامع طراحی سازه‌های فولادی و راستی‌آزمایی سه‌گانه'
              : '14 Steel Capstone Engineering Projects & Triple Cross-Verification Studio'}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg bg-[#0E263B] p-1 border border-white/15">
            {(['LRFD', 'ASD'] as CapstoneDesignMethod[]).map((m) => (
              <button
 key={m}
 type="button"
 onClick={() => setMethod(m)}
 className={`px-3 py-1 rounded-md text-xs font-bold transition-colors ${
 method === m
 ? 'bg-[#173B59] text-white'
 : 'text-slate-200 hover:text-white'
 }`}
 >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="bg-white dark:bg-[#122333] border-b border-[#647783]/25 px-3 py-2 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors border ${
 isActive
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-200 border-[#647783]/25 hover:border-[#007AFF]/65'
 }`}
 >
              {tab.icon}
              <span>{isFa ? tab.labelFa : tab.labelEn}</span>
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: 14 CAPSTONES & SECTION DESIGNER ================= */}
      {activeTab === 'fourteen_capstones' && (
        <div className="p-4 sm:p-5 space-y-5">
          {/* Category filter row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(CATEGORY_LABELS) as ('all' | CapstoneCategory)[]).map((cat) => (
                <button
 key={cat}
 type="button"
 onClick={() => setCategoryFilter(cat)}
 className={`px-2.5 py-1.5 rounded-md text-[11px] font-bold border transition-colors ${
 categoryFilter === cat
 ? 'bg-[#173B59] text-white border-[#64B5FF]'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-[#647783]/25 hover:border-[#007AFF]/65'
 }`}
 >
                  {isFa ? CATEGORY_LABELS[cat].fa : CATEGORY_LABELS[cat].en}
                </button>
              ))}
            </div>
            <button
 type="button"
 onClick={resetTab1}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold bg-white dark:bg-[#122333] border border-[#647783]/30 text-[#173B59] dark:text-slate-200 hover:border-[#007AFF]/65"
 >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isFa ? 'بازنشانی' : 'Reset'}</span>
            </button>
          </div>

          {/* 14-Project Compact Selector Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
            {filteredProjects.map((p) => {
              const selected = p.id === projectId;
              return (
                <button
 key={p.id}
 type="button"
 onClick={() => selectProject(p.id)}
 className={`text-start p-2.5 rounded-xl border transition-colors ${
 selected
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-white dark:bg-[#122333] text-slate-800 dark:text-slate-200 border-[#647783]/25 hover:border-[#007AFF]/65'
 }`}
 >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono tabular-nums opacity-85">
                    <span>#{String(p.number).padStart(2, '0')} · T{p.topicNumber}</span>
                    <span>{p.recommendedProfileId}</span>
                  </div>
                  <div className="text-xs font-bold mt-1 leading-snug line-clamp-2">
                    {isFa ? p.titleFa : p.titleEn}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Two-Zone Active Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Control Zone (4 cols) */}
            <div className="lg:col-span-4 bg-white dark:bg-[#122333] rounded-xl border border-[#647783]/25 p-4 space-y-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#173B59] dark:text-[#64B5FF]">
                <Sliders className="w-4 h-4" />
                <span>{isFa ? 'پارامترهای آزمودن مقطع (Section Trial)' : 'Section Trial Controls'}</span>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isFa ? 'پروفیل کاندیدا' : 'Candidate Steel Profile'}
                </label>
                <select
                  value={profileId}
                  onChange={(e) => setProfileId(e.target.value)}
                  className="w-full rounded-lg border border-[#647783]/35 bg-[#F4F6F8] dark:bg-[#0B1722] px-3 py-2 text-xs font-bold tabular-nums"
                >
                  {CAPSTONE_TRIAL_PROFILES.map((pr) => (
                    <option key={pr.id} value={pr.id}>
                      {pr.name} — {pr.massKgPerM} kg/m (d={pr.dMm} mm)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isFa ? 'رده فولاد ساختمانی' : 'Structural Steel Grade'}
                </label>
                <select
                  value={gradeId}
                  onChange={(e) => setGradeId(e.target.value as SteelGradeId)}
                  className="w-full rounded-lg border border-[#647783]/35 bg-[#F4F6F8] dark:bg-[#0B1722] px-3 py-2 text-xs font-bold"
                >
                  {Object.values(CAPSTONE_STEEL_GRADES).map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span>{isFa ? 'طول عضو / دهانه L' : 'Member Span / Height L'}</span>
                  <span dir="ltr" className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">
                    {lengthM.toFixed(2)} m
                  </span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={14}
                  step={0.1}
                  value={lengthM}
                  onChange={(e) => setLengthM(Number(e.target.value))}
                  className="w-full accent-[#173B59]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span>{isFa ? 'ضریب تشدید بار تقاضا' : 'Demand Scale Multiplier'}</span>
                  <span dir="ltr" className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">
                    {demandScale.toFixed(2)}×
                  </span>
                </div>
                <input
                  type="range"
                  min={0.6}
                  max={1.6}
                  step={0.05}
                  value={demandScale}
                  onChange={(e) => setDemandScale(Number(e.target.value))}
                  className="w-full accent-[#007AFF]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span>{isFa ? 'نسبت طول مهارنشده جانبی Lb / L' : 'Unbraced Ratio Lb / L'}</span>
                  <span dir="ltr" className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">
                    {unbracedRatio.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={1.0}
                  step={0.05}
                  value={unbracedRatio}
                  onChange={(e) => setUnbracedRatio(Number(e.target.value))}
                  className="w-full accent-[#173B59]"
                />
              </div>

              <div className="pt-3 border-t border-[#647783]/20 text-xs space-y-1.5">
                <div className="font-bold text-[#173B59] dark:text-[#64B5FF]">
                  {isFa ? 'مبنای آیین‌نامه‌ای پروژه:' : 'Code Basis:'}
                </div>
                <div dir="ltr" className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                  {trial.project.codeBasis}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isFa ? trial.project.baseDemandLabelFa : trial.project.baseDemandLabelEn}
                </div>
              </div>
            </div>

            {/* Visual & Numerical Output Zone (8 cols) */}
            <div className="lg:col-span-8 space-y-4">
              {/* Project Brief + KPI Strip */}
              <div className="bg-white dark:bg-[#122333] rounded-xl border border-[#647783]/25 p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-extrabold text-[#173B59] dark:text-white">
                      {isFa ? trial.project.titleFa : trial.project.titleEn}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {isFa ? trial.project.summaryFa : trial.project.summaryEn}
                    </p>
                  </div>
                  <div className="shrink-0">{renderStatusLabel(trial.overallStatus)}</div>
                </div>

                {/* 4 KPI Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                  <div className="rounded-lg bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 p-2.5">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">
                      {isFa ? 'بیشینه DCR بحرانی' : 'Governing Max DCR'}
                    </div>
                    <div dir="ltr" className="text-lg font-extrabold font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF] mt-0.5">
                      {trial.maxDcr.toFixed(3)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 p-2.5">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">
                      {isFa ? 'وزن واحد پروفیل' : 'Unit Profile Mass'}
                    </div>
                    <div dir="ltr" className="text-lg font-extrabold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                      {trial.unitMassKgPerM} kg/m
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 p-2.5">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">
                      {isFa ? 'برآورد تناژ فولاد' : 'Est. Steel Tonnage'}
                    </div>
                    <div dir="ltr" className="text-lg font-extrabold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                      {trial.estimatedSteelTonnes} t
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 p-2.5">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">
                      {isFa ? 'انطباق سه‌گانه' : 'Triple Parity'}
                    </div>
                    <div dir="ltr" className="text-lg font-extrabold font-mono tabular-nums text-emerald-700 dark:text-emerald-300 mt-0.5">
                      ±{trial.tripleVerify.maxDiscrepancyPct}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Live SVG Multi-Limit-State DCR Envelope */}
              <div className="bg-white dark:bg-[#122333] rounded-xl border border-[#647783]/25 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-extrabold text-[#173B59] dark:text-[#64B5FF]">
                  <span>
                    {isFa
                      ? 'نمودار زنده نسبت تقاضا به ظرفیت حالات حدی (DCR ≤ 1.00)'
                      : 'Live Multi-Limit-State Demand-to-Capacity Envelope (DCR ≤ 1.00)'}
                  </span>
                  <span dir="ltr" className="font-mono text-[11px] text-[#647783] dark:text-slate-300">
                    {trial.profile.name} · {method}
                  </span>
                </div>

                <svg
                  viewBox="0 0 560 185"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Multi-Limit-State DCR Envelope Chart"
                >
                  <rect x="0" y="0" width="560" height="185" rx="10" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
                  {/* Grid & 1.0 Limit Line (x = 170 to 500 => width 330 for DCR 0..1.35) */}
                  {[0, 0.5, 0.85, 1.0, 1.25].map((tick) => {
                    const tx = 170 + (tick / 1.35) * 330;
                    return (
                      <g key={`tick-${tick}`}>
                        <line
                          x1={tx}
                          y1={18}
                          x2={tx}
                          y2={156}
                          stroke={tick === 1.0 ? '#B91C1C' : '#647783'}
                          strokeOpacity={tick === 1.0 ? 0.9 : 0.25}
                          strokeWidth={tick === 1.0 ? 1.8 : 1}
                          strokeDasharray={tick === 1.0 ? '4 3' : undefined}
                        />
                        <text
                          x={tx}
                          y={172}
                          textAnchor="middle"
                          className={`text-[9px] font-mono ${
                            tick === 1.0
                              ? 'fill-rose-700 dark:fill-rose-400 font-bold'
                              : 'fill-[#647783] dark:fill-slate-400'
                          }`}
                        >
                          {tick.toFixed(2)}
                        </text>
                      </g>
                    );
                  })}

                  {/* Bars for each limit state */}
                  {trial.checks.map((chk, idx) => {
                    const y = 24 + idx * 33;
                    const normRatio = Math.min(1.35, chk.dcr / chk.limit);
                    const barW = Math.max(4, (normRatio / 1.35) * 330);
                    const barFill = !chk.passed
                      ? '#B91C1C'
                      : normRatio > 0.9
                      ? '#007AFF'
                      : '#173B59';
                    return (
                      <g key={chk.id}>
                        <text
                          x="162"
                          y={y + 14}
                          textAnchor="end"
                          className="fill-slate-800 dark:fill-slate-200 text-[9.5px] font-bold"
                        >
                          {chk.codeClause}
                        </text>
                        <rect
                          x="170"
                          y={y + 3}
                          width="330"
                          height="16"
                          rx="4"
                          className="fill-slate-200/80 dark:fill-slate-800"
                        />
                        <rect x="170" y={y + 3} width={barW} height="16" rx="4" fill={barFill} />
                        <text
                          x="508"
                          y={y + 15}
                          textAnchor="start"
                          className={`text-[10px] font-mono font-bold ${
                            !chk.passed
                              ? 'fill-rose-700 dark:fill-rose-400'
                              : 'fill-[#173B59] dark:fill-[#64B5FF]'
                          }`}
                        >
                          {(chk.dcr / chk.limit).toFixed(2)}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Detailed Limit-State Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#647783]/25 text-slate-500 dark:text-slate-400">
                        <th className="py-2 pe-2 text-start">{isFa ? 'حالت حدی' : 'Limit State'}</th>
                        <th className="py-2 px-2 text-start">{isFa ? 'بند آیین‌نامه' : 'Clause'}</th>
                        <th className="py-2 px-2 text-start">{isFa ? 'تقاضا' : 'Demand'}</th>
                        <th className="py-2 px-2 text-start">{isFa ? 'ظرفیت' : 'Capacity'}</th>
                        <th className="py-2 px-2 text-start">DCR</th>
                        <th className="py-2 ps-2 text-start">{isFa ? 'وضعیت' : 'Status'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {trial.checks.map((c) => (
                        <tr key={c.id} className="border-b border-[#647783]/15">
                          <td className="py-2 pe-2 font-semibold text-slate-800 dark:text-slate-200">
                            {isFa ? c.nameFa : c.nameEn}
                          </td>
                          <td dir="ltr" className="py-2 px-2 font-mono text-[11px] text-[#647783] dark:text-slate-300">
                            {c.codeClause}
                          </td>
                          <td dir="ltr" className="py-2 px-2 font-mono tabular-nums">
                            {c.demandDisplay}
                          </td>
                          <td dir="ltr" className="py-2 px-2 font-mono tabular-nums">
                            {c.capacityDisplay}
                          </td>
                          <td dir="ltr" className="py-2 px-2 font-mono tabular-nums font-bold">
                            {(c.dcr / c.limit).toFixed(3)}
                          </td>
                          <td className="py-2 ps-2">
                            {c.passed ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-bold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>PASS</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300 font-bold">
                                <XCircle className="w-3.5 h-3.5" />
                                <span>FAIL</span>
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Optimization Guidance */}
                <div className="rounded-lg bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/25 p-3 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  <strong className="text-[#173B59] dark:text-[#64B5FF]">
                    {isFa ? 'تحلیل بهینه‌سازی مهندسی: ' : 'Engineering Optimization Guidance: '}
                  </strong>
                  {isFa ? trial.optimizationHintFa : trial.optimizationHintEn}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: INTEGRATED BUILDING & SHED CAPSTONE ================= */}
      {activeTab === 'integrated_frame_shed' && (
        <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Controls */}
          <div className="lg:col-span-4 bg-white dark:bg-[#122333] rounded-xl border border-[#647783]/25 p-4 space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button
 type="button"
 onClick={() => switchTypology('multistory_dual')}
 className={`px-3 py-2 rounded-lg text-xs font-bold border transition-colors ${
 typology === 'multistory_dual'
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 border-[#647783]/25'
 }`}
 >
                {isFa ? 'ساختمان چندطبقه (پروژه ۱۱)' : 'Multi-Story Building (P11)'}
              </button>
              <button
 type="button"
 onClick={() => switchTypology('industrial_shed_crane')}
 className={`px-3 py-2 rounded-lg text-xs font-bold border transition-colors ${
 typology === 'industrial_shed_crane'
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 border-[#647783]/25'
 }`}
 >
                {isFa ? 'سوله + جرثقیل (پروژه ۱۰)' : 'Portal Shed + Crane (P10)'}
              </button>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span>
                  {typology === 'multistory_dual'
                    ? isFa
                      ? 'تعداد طبقات'
                      : 'Number of Stories'
                    : isFa
                    ? 'دهانه آزاد سوله (m)'
                    : 'Clear Portal Span (m)'}
                </span>
                <span dir="ltr" className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">
                  {storiesOrSpans} {typology === 'multistory_dual' ? (isFa ? 'طبقه' : 'st') : 'm'}
                </span>
              </div>
              <input
                type="range"
                min={typology === 'multistory_dual' ? 2 : 16}
                max={typology === 'multistory_dual' ? 10 : 36}
                step={typology === 'multistory_dual' ? 1 : 2}
                value={storiesOrSpans}
                onChange={(e) => setStoriesOrSpans(Number(e.target.value))}
                className="w-full accent-[#173B59]"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span>{isFa ? 'عرض دهانه / فاصله قاب‌ها' : 'Bay Width / Frame Spacing'}</span>
                <span dir="ltr" className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">
                  {bayWidthM.toFixed(1)} m
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={9}
                step={0.5}
                value={bayWidthM}
                onChange={(e) => setBayWidthM(Number(e.target.value))}
                className="w-full accent-[#173B59]"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span>{isFa ? 'ارتفاع طبقه / ستون کناری' : 'Story / Eave Height'}</span>
                <span dir="ltr" className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">
                  {storyHeightM.toFixed(1)} m
                </span>
              </div>
              <input
                type="range"
                min={typology === 'multistory_dual' ? 3.2 : 5.5}
                max={typology === 'multistory_dual' ? 5.0 : 11.0}
                step={0.2}
                value={storyHeightM}
                onChange={(e) => setStoryHeightM(Number(e.target.value))}
                className="w-full accent-[#173B59]"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span>{isFa ? 'بار ثقلی / برف کل (kN/m²)' : 'Total Gravity / Snow Load'}</span>
                <span dir="ltr" className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">
                  {gravityLoadKpa.toFixed(1)} kPa
                </span>
              </div>
              <input
                type="range"
                min={1.8}
                max={12.0}
                step={0.2}
                value={gravityLoadKpa}
                onChange={(e) => setGravityLoadKpa(Number(e.target.value))}
                className="w-full accent-[#007AFF]"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span>{isFa ? 'ضریب زلزله / باد جانبی Cs' : 'Lateral Seismic/Wind Coeff Cs'}</span>
                <span dir="ltr" className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">
                  {lateralCoeffCs.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.24}
                step={0.01}
                value={lateralCoeffCs}
                onChange={(e) => setLateralCoeffCs(Number(e.target.value))}
                className="w-full accent-[#007AFF]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold">{isFa ? 'سطح مقاطع انتخابی (Sizing Tier)' : 'Member Sizing Tier'}</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(['light', 'balanced', 'heavy'] as const).map((tier) => (
                  <button
 key={tier}
 type="button"
 onClick={() => setSizingTier(tier)}
 className={`py-1.5 rounded-md text-xs font-bold border ${
 sizingTier === tier
 ? 'bg-[#173B59] text-white border-[#64B5FF]'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 border-[#647783]/25'
 }`}
 >
                    {tier === 'light'
                      ? isFa
                        ? 'سبک'
                        : 'Light'
                      : tier === 'balanced'
                      ? isFa
                        ? 'متعادل'
                        : 'Balanced'
                      : isFa
                      ? 'سنگین'
                      : 'Heavy'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Integrated Telemetry & Elevation SVG */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white dark:bg-[#122333] rounded-xl border border-[#647783]/25 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-extrabold text-[#173B59] dark:text-white">
                  {typology === 'multistory_dual'
                    ? isFa
                      ? `ممیزی هم‌زمان ساختمان ${storiesOrSpans} طبقه با تحلیل مستقیم (DAM 0.80τb·EI)`
                      : `Integrated ${storiesOrSpans}-Story Direct Analysis Audit (0.80τb·EI)`
                    : isFa
                    ? `ممیزی سوله صنعتی دهانه ${storiesOrSpans} متر با تیر حمال جرثقیل سقفی`
                    : `Integrated ${storiesOrSpans} m Industrial Portal Shed & Crane Audit`}
                </div>
                {renderStatusLabel(integrated.overallPass ? 'PASS' : 'FAIL')}
              </div>

              {/* 5 Top KPIs */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  {
                    fa: 'برش پایه Vb',
                    en: 'Base Shear Vb',
                    val: `${integrated.baseShearKn} kN`,
                  },
                  {
                    fa: 'تشدید مرتبه دوم B2',
                    en: '2nd-Order B2',
                    val: `${integrated.b2Factor.toFixed(2)} (τb=${integrated.tauB})`,
                  },
                  {
                    fa: 'دریفت Δ/h',
                    en: 'Drift Δ/h',
                    val: `${(integrated.driftRatio * 100).toFixed(2)}% / ${(integrated.allowableDrift * 100).toFixed(2)}%`,
                  },
                  {
                    fa: 'شاخص مصرف فولاد',
                    en: 'Steel Intensity',
                    val: `${integrated.steelIntensityKgPerM2} kg/m²`,
                  },
                  {
                    fa: 'تناژ کل اسکلت',
                    en: 'Total Tonnage',
                    val: `${integrated.totalSteelTonnes} t`,
                  },
                ].map((k, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 p-2.5"
                  >
                    <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      {isFa ? k.fa : k.en}
                    </div>
                    <div dir="ltr" className="text-xs font-extrabold font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF] mt-1">
                      {k.val}
                    </div>
                  </div>
                ))}
              </div>

              {/* Live SVG Subsystem Comparison */}
              <svg
                viewBox="0 0 560 190"
                className="w-full h-auto"
                role="img"
                aria-label="Integrated Building and Shed Subsystem DCR Visualizer"
              >
                <rect x="0" y="0" width="560" height="190" rx="10" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />

                {/* Left Schematic Frame / Shed */}
                <rect x="14" y="14" width="188" height="162" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.25" />
                {typology === 'multistory_dual' ? (
                  <g>
                    {/* 3-bay multi-story frame */}
                    {[38, 84, 130, 176].map((x) => (
                      <line key={`col-${x}`} x1={x} y1="36" x2={x} y2="156" stroke="#173B59" strokeWidth="3" />
                    ))}
                    {[36, 66, 96, 126, 156].map((y) => (
                      <line key={`bm-${y}`} x1="38" y1={y} x2="176" y2={y} stroke="#173B59" strokeWidth="2.2" />
                    ))}
                    {/* Chevron braces in center bay */}
                    {[66, 96, 126, 156].map((y) => (
                      <g key={`br-${y}`}>
                        <line x1="84" y1={y} x2="107" y2={y - 30} stroke="#007AFF" strokeWidth="2.2" />
                        <line x1="130" y1={y} x2="107" y2={y - 30} stroke="#007AFF" strokeWidth="2.2" />
                      </g>
                    ))}
                    <text x="107" y="170" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[9px] font-bold">
                      Dual MRF + SCBF ({storiesOrSpans}F)
                    </text>
                  </g>
                ) : (
                  <g>
                    {/* Industrial portal shed with crane corbel */}
                    <line x1="36" y1="74" x2="36" y2="156" stroke="#173B59" strokeWidth="4" />
                    <line x1="178" y1="74" x2="178" y2="156" stroke="#173B59" strokeWidth="4" />
                    <path d="M 36 74 L 107 42 L 178 74" fill="none" stroke="#173B59" strokeWidth="3.5" />
                    {/* Crane runway girder & bridge */}
                    <line x1="36" y1="104" x2="178" y2="104" stroke="#007AFF" strokeWidth="3.2" />
                    <rect x="92" y="96" width="30" height="8" rx="2" fill="#B91C1C" />
                    <text x="107" y="170" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[9px] font-bold">
                      Portal Shed ({storiesOrSpans} m + Crane)
                    </text>
                  </g>
                )}

                {/* Right 5-Subsystem DCR Bars */}
                <rect x="214" y="14" width="332" height="162" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.25" />
                {[
                  { lbl: typology === 'multistory_dual' ? 'Beams (Flex/Defl)' : 'Tapered Rafter', val: integrated.beamDcr },
                  { lbl: 'Columns (P-M DAM)', val: integrated.columnDcr },
                  { lbl: typology === 'multistory_dual' ? 'Lateral Braces' : 'Crane Girder', val: integrated.lateralSystemDcr },
                  { lbl: 'Base Plates', val: integrated.basePlateDcr },
                  { lbl: 'Story / Eave Drift', val: integrated.driftRatio / integrated.allowableDrift },
                ].map((item, idx) => {
                  const y = 30 + idx * 28;
                  const ratio = Math.min(1.3, item.val);
                  const w = Math.max(4, (ratio / 1.3) * 165);
                  const fill = item.val > 1.0 ? '#B91C1C' : item.val > 0.9 ? '#007AFF' : '#173B59';
                  return (
                    <g key={item.lbl}>
                      <text x="330" y={y + 11} textAnchor="end" className="fill-slate-700 dark:fill-slate-200 text-[9px] font-bold">
                        {item.lbl}
                      </text>
                      <rect x="338" y={y + 1} width="165" height="13" rx="3" className="fill-slate-200 dark:fill-slate-800" />
                      <rect x="338" y={y + 1} width={w} height="13" rx="3" fill={fill} />
                      <text x="510" y={y + 11} className="fill-[#173B59] dark:fill-[#64B5FF] text-[9.5px] font-mono font-bold">
                        {item.val.toFixed(2)}
                      </text>
                    </g>
                  );
                })}
                {/* 1.0 dashed line */}
                <line
                  x1={338 + (1 / 1.3) * 165}
                  y1="24"
                  x2={338 + (1 / 1.3) * 165}
                  y2="166"
                  stroke="#B91C1C"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
              </svg>

              <div className="rounded-lg bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/25 p-3 text-xs text-slate-700 dark:text-slate-200">
                <strong className="text-[#173B59] dark:text-[#64B5FF]">
                  {isFa ? 'زیرسیستم حاکم بر طراحی: ' : 'Governing Subsystem: '}
                </strong>
                <span>{isFa ? integrated.governingSystemFa : integrated.governingSystemEn}</span>
                <span className="mx-2 text-[#647783]">|</span>
                <span className="font-mono tabular-nums">
                  {isFa ? `بار فرضی 0.002W = ${integrated.notionalLoadKn} kN` : `Notional Load 0.002W = ${integrated.notionalLoadKn} kN`}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: TRIPLE CROSS-VERIFICATION ================= */}
      {activeTab === 'triple_verification' && (
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-[#122333] p-3.5 rounded-xl border border-[#647783]/25">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold text-[#173B59] dark:text-[#64B5FF]">
                {isFa ? 'سناریوهای آماده ممیزی:' : 'Audit Presets:'}
              </span>
              <button
 type="button"
 onClick={() => applyTriplePreset('aligned')}
 className="px-3 py-1.5 rounded-md text-xs font-bold bg-[#173B59] text-white"
 >
                {isFa ? 'مدل سالم (≤ ۵٪)' : 'Aligned Benchmark (≤ 5%)'}
              </button>
              <button
 type="button"
 onClick={() => applyTriplePreset('warning')}
 className="px-3 py-1.5 rounded-md text-xs font-bold bg-[#173B59] text-white"
 >
                {isFa ? 'اختلاف ناحیه صلب (۷٪)' : 'Rigid-Offset Drift (7%)'}
              </button>
              <button
 type="button"
 onClick={() => applyTriplePreset('fault')}
 className="px-3 py-1.5 rounded-md text-xs font-bold bg-rose-700 text-white"
 >
                {isFa ? 'خطای مدل‌سازی (> ۱۲٪)' : 'Modeling Error (> 12%)'}
              </button>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold">
              <span>{isFa ? 'بیشینه انحراف:' : 'Max Variance:'}</span>
              <span dir="ltr" className="font-mono tabular-nums text-sm font-extrabold text-[#173B59] dark:text-[#64B5FF]">
                {tripleAudit.overallMaxDiscrepancyPct}%
              </span>
              {renderStatusLabel(
                tripleAudit.overallVerdict === 'VERIFIED'
                  ? 'PASS'
                  : tripleAudit.overallVerdict === 'REVIEW_REQUIRED'
                  ? 'MARGINAL'
                  : 'FAIL'
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-[#122333] rounded-xl border border-[#647783]/25 p-4 overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#647783]/25 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pe-2 text-start">{isFa ? 'کمیت مهندسی' : 'Engineering Quantity'}</th>
                  <th className="py-2 px-2 text-start">{isFa ? 'حل دستی (Hand)' : 'Hand Calc'}</th>
                  <th className="py-2 px-2 text-start">{isFa ? 'موتور تحلیلی (Script)' : 'TS Engine'}</th>
                  <th className="py-2 px-2 text-start">{isFa ? 'نرم‌افزار FEM' : 'FEM Software'}</th>
                  <th className="py-2 px-2 text-start">{isFa ? 'بیشینه خطا %' : 'Max Diff %'}</th>
                  <th className="py-2 ps-2 text-start">{isFa ? 'داوری' : 'Gate'}</th>
                </tr>
              </thead>
              <tbody>
                {tripleAudit.rows.map((r) => (
                  <tr key={r.id} className="border-b border-[#647783]/15">
                    <td className="py-2 pe-2 font-semibold text-slate-800 dark:text-slate-200">
                      {isFa ? r.metricFa : r.metricEn}{' '}
                      <span dir="ltr" className="text-[10px] font-mono text-[#647783]">
                        ({r.unit})
                      </span>
                    </td>
                    {(['handValue', 'scriptValue', 'softwareValue'] as const).map((field) => (
                      <td key={field} className="py-1.5 px-2">
                        <input
                          type="number"
                          step="any"
                          dir="ltr"
                          value={r[field]}
                          onChange={(e) => updateVerifyCell(r.id, field, e.target.value)}
                          className="w-24 rounded-md border border-[#647783]/30 bg-[#F4F6F8] dark:bg-[#0B1722] px-2 py-1 font-mono tabular-nums text-xs font-bold"
                        />
                      </td>
                    ))}
                    <td dir="ltr" className="py-2 px-2 font-mono tabular-nums font-bold">
                      {r.maxDiscrepancyPct.toFixed(2)}%
                    </td>
                    <td className="py-2 ps-2">
                      {r.status === 'PASS' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>≤ 5%</span>
                        </span>
                      ) : r.status === 'WARNING' ? (
                        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-bold">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>5–10%</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300 font-bold">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>&gt; 10%</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-4 rounded-lg bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/25 p-3 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              <strong className="text-[#173B59] dark:text-[#64B5FF]">
                {isFa ? 'تحلیل ممیزی سه‌گانه: ' : 'Triple-Audit Verdict: '}
              </strong>
              {isFa ? tripleAudit.diagnosticFa : tripleAudit.diagnosticEn}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: STRUCTURED REPORT & 100-PT RUBRIC ================= */}
      {activeTab === 'capstone_report_rubric' && (
        <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 100-Point Rubric */}
          <div className="lg:col-span-6 bg-white dark:bg-[#122333] rounded-xl border border-[#647783]/25 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#173B59] dark:text-[#64B5FF]">
                <ClipboardCheck className="w-4 h-4" />
                <span>{isFa ? 'ماتریس داوری ۱۰۰ امتیازی پروژه جامع' : '100-Point Capstone Quality Rubric'}</span>
              </div>
              <div dir="ltr" className="text-lg font-extrabold font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">
                {report.totalScore} / 100
              </div>
            </div>

            <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
              {isFa ? report.gradeBandFa : report.gradeBandEn}
            </div>

            {/* QA Inclusion Checkboxes */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <label className="flex items-center gap-2 p-2 rounded-lg bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeShopQA}
                  onChange={(e) => setIncludeShopQA(e.target.checked)}
                  className="accent-[#173B59]"
                />
                <span>{isFa ? 'چک‌لیست نقشه کارگاهی' : 'Shop QA Checklist'}</span>
              </label>
              <label className="flex items-center gap-2 p-2 rounded-lg bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeFireSpec}
                  onChange={(e) => setIncludeFireSpec(e.target.checked)}
                  className="accent-[#173B59]"
                />
                <span>{isFa ? 'مشخصات حریق و رنگ' : 'Fire & Coating Spec'}</span>
              </label>
              <label className="flex items-center gap-2 p-2 rounded-lg bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeDisclaimer}
                  onChange={(e) => setIncludeDisclaimer(e.target.checked)}
                  className="accent-[#173B59]"
                />
                <span>{isFa ? 'بیانیه مرز آموزشی' : 'Edu. Disclaimer'}</span>
              </label>
            </div>

            {/* Rubric Rows */}
            <div className="space-y-2.5">
              {report.criteria.map((cr) => (
                <div
                  key={cr.id}
                  className="rounded-lg bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 p-2.5 space-y-1"
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{isFa ? cr.labelFa : cr.labelEn}</span>
                    <span dir="ltr" className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">
                      {cr.earnedPoints} / {cr.maxPoints}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300">
                    {isFa ? cr.noteFa : cr.noteEn}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Calculation Binder Preview */}
          <div className="lg:col-span-6 bg-white dark:bg-[#122333] rounded-xl border border-[#647783]/25 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-extrabold text-[#173B59] dark:text-white">
                  {isFa ? 'پیش‌نمایش دفترچه محاسبات ساختارمند' : 'Structured Calculation Report Preview'}
                </div>
                <div dir="ltr" className="text-[11px] font-mono text-[#647783] dark:text-slate-300">
                  {report.reportCode}
                </div>
              </div>
              <button
 type="button"
 onClick={handleCopySummary}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#173B59] text-white hover:bg-[#1F4E75]"
 >
                <Copy className="w-3.5 h-3.5" />
                <span>
                  {copiedReport
                    ? isFa
                      ? 'کپی شد!'
                      : 'Copied!'
                    : isFa
                    ? 'کپی خلاصه دفترچه'
                    : 'Copy Report'}
                </span>
              </button>
            </div>

            <pre className="whitespace-pre-wrap rounded-lg bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/25 p-3.5 text-xs leading-relaxed font-sans text-slate-800 dark:text-slate-200">
              {isFa ? report.markdownSummaryFa : report.markdownSummaryEn}
            </pre>

            {/* Mandatory Educational Disclaimer */}
            <div className="rounded-lg bg-amber-50/80 dark:bg-amber-950/30 border border-[#007AFF]/60 p-3 flex items-start gap-2.5 text-xs text-amber-950 dark:text-amber-200">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#0066D6]" />
              <p className="leading-relaxed">
                {isFa ? report.disclaimerFa : report.disclaimerEn}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
