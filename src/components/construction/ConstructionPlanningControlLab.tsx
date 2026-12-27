import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Calculator,
  CheckCircle2,
  Clock,
  Download,
  GitBranch,
  Layers,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  computeFac10DashboardSnapshot,
  toggleFac10WorkshopDone,
} from '../../lib/construction/fac10_progress';
import type { ConstructionModeId } from '../../lib/construction/construction_calculator';
import {
  solveNonPreemptiveLeveling,
  solvePdmCpmNetwork,
} from '../../lib/construction/fac10_engineering_solvers';

export type ConstructionPlanningTab =
  | 'plan_cpm_pert'
  | 'plan_baseline_level'
  | 'plan_workshop6_evm'
  | 'plan_audit_traps';

interface ConstructionPlanningControlLabProps {
  langMode: LangMode;
  defaultTab?: ConstructionPlanningTab;
  onOpenCalculatorMode?: (mode?: ConstructionModeId) => void;
  embeddedInWorkshop?: boolean;
}

interface Workshop6Activity {
  id: string;
  wbs: string;
  nameFa: string;
  nameEn: string;
  phaseWeeks: [number, number];
  isCritical: boolean;
  bac: number;
  plannedPctAtW10: number;
  actualPct: number;
  actualCost: number;
  crashDaysMax: number;
  crashSlopePerDay: number;
}

const DEFAULT_WS6_ACTIVITIES: Workshop6Activity[] = [
  { id: 'A01', wbs: '1.1', nameFa: 'تجهیز و جانمایی کارگاه (مبنا)', nameEn: 'Site Mobilization & Layout', phaseWeeks: [1, 2], isCritical: true, bac: 450, plannedPctAtW10: 100, actualPct: 100, actualCost: 480, crashDaysMax: 0, crashSlopePerDay: 0 },
  { id: 'A02', wbs: '1.2', nameFa: 'نقشه‌برداری، پیاده‌سازی آکس و ایمنی محیطی', nameEn: 'Survey Stakeout & Perimeter HSE', phaseWeeks: [2, 3], isCritical: false, bac: 220, plannedPctAtW10: 100, actualPct: 100, actualCost: 230, crashDaysMax: 0, crashSlopePerDay: 0 },
  { id: 'A03', wbs: '2.1', nameFa: 'گودبرداری و پایدارسازی جداره', nameEn: 'Bulk Excavation & Shoring', phaseWeeks: [3, 5], isCritical: true, bac: 950, plannedPctAtW10: 100, actualPct: 100, actualCost: 1080, crashDaysMax: 0, crashSlopePerDay: 0 },
  { id: 'A04', wbs: '2.2', nameFa: 'بتن مگر، آرماتور و بتن فونداسیون', nameEn: 'Blinding, Footing Rebar & Pour', phaseWeeks: [5, 7], isCritical: true, bac: 1180, plannedPctAtW10: 100, actualPct: 100, actualCost: 1320, crashDaysMax: 0, crashSlopePerDay: 0 },
  { id: 'A05', wbs: '3.1', nameFa: 'ساخت و نصب اسکلت اصلی (طبقات ۱ و ۲)', nameEn: 'Primary Structure (Levels 1–2)', phaseWeeks: [7, 10], isCritical: true, bac: 1500, plannedPctAtW10: 100, actualPct: 75, actualCost: 1290, crashDaysMax: 3, crashSlopePerDay: 55 },
  { id: 'A06', wbs: '3.2', nameFa: 'ساخت و نصب اسکلت طبقات فوقانی (۳ و ۴)', nameEn: 'Upper Structure (Levels 3–4)', phaseWeeks: [9, 13], isCritical: true, bac: 1450, plannedPctAtW10: 45, actualPct: 15, actualCost: 270, crashDaysMax: 4, crashSlopePerDay: 65 },
  { id: 'A07', wbs: '3.3', nameFa: 'اجرای سقف‌ها و عرشه کامپوزیت', nameEn: 'Composite Decking & Slab Pours', phaseWeeks: [10, 14], isCritical: false, bac: 850, plannedPctAtW10: 25, actualPct: 10, actualCost: 105, crashDaysMax: 2, crashSlopePerDay: 85 },
  { id: 'A08', wbs: '4.1', nameFa: 'دیوارچینی داخلی و نماسازی اولیه', nameEn: 'Masonry Partitions & Facade Prep', phaseWeeks: [11, 15], isCritical: false, bac: 720, plannedPctAtW10: 10, actualPct: 0, actualCost: 0, crashDaysMax: 2, crashSlopePerDay: 90 },
  { id: 'A09', wbs: '4.2', nameFa: 'رایزرها و لوله‌کشی تأسیسات مکانیکی', nameEn: 'Mechanical Piping & Risers', phaseWeeks: [12, 16], isCritical: true, bac: 920, plannedPctAtW10: 0, actualPct: 0, actualCost: 0, crashDaysMax: 3, crashSlopePerDay: 75 },
  { id: 'A10', wbs: '4.3', nameFa: 'سینی کابل، سیم‌کشی و تابلوهای برق', nameEn: 'Electrical Trays, Cabling & Panels', phaseWeeks: [13, 17], isCritical: false, bac: 680, plannedPctAtW10: 0, actualPct: 0, actualCost: 0, crashDaysMax: 2, crashSlopePerDay: 110 },
  { id: 'A11', wbs: '4.4', nameFa: 'عایق‌کاری رطوبتی و بام', nameEn: 'Waterproofing & Roof Buildup', phaseWeeks: [14, 17], isCritical: false, bac: 340, plannedPctAtW10: 0, actualPct: 0, actualCost: 0, crashDaysMax: 1, crashSlopePerDay: 70 },
  { id: 'A12', wbs: '4.5', nameFa: 'نازک‌کاری، کف‌سازی و در و پنجره', nameEn: 'Finishes, Flooring & Glazing', phaseWeeks: [15, 19], isCritical: true, bac: 1050, plannedPctAtW10: 0, actualPct: 0, actualCost: 0, crashDaysMax: 4, crashSlopePerDay: 100 },
  { id: 'A13', wbs: '5.1', nameFa: 'آزمایش و راه‌اندازی تجهیزات (Commissioning)', nameEn: 'MEP Testing & Commissioning', phaseWeeks: [18, 20], isCritical: true, bac: 410, plannedPctAtW10: 0, actualPct: 0, actualCost: 0, crashDaysMax: 2, crashSlopePerDay: 130 },
  { id: 'A14', wbs: '5.2', nameFa: 'برچیدن کارگاه، چون‌ساخت و تحویل موقت', nameEn: 'Demobilization, As-Built & Handover', phaseWeeks: [19, 20], isCritical: true, bac: 280, plannedPctAtW10: 0, actualPct: 0, actualCost: 0, crashDaysMax: 1, crashSlopePerDay: 150 },
];

const SOFTWARE_STACK = [
  {
    name: 'Primavera P6 Professional / EPPM',
    tierFa: 'تجاری پیشرفته (استاندارد پروژه‌های کلان)',
    tierEn: 'Enterprise Commercial Standard',
    licenseFa: 'لایسنس تجاری Oracle (آزمایشی/آموزشی دانشگاهی محدود)',
    licenseEn: 'Commercial Oracle license (limited academic access)',
    bestForFa: 'پروژه‌های بیش از ۵۰۰ فعالیت، چندپیمانکاری، تقویم‌های متعدد و تحلیل تاخیر AACE 29R-03',
    bestForEn: 'Multi-contractor schedules (>500 tasks), multiple calendars, AACE 29R-03 delay baselines',
    freeAlt: 'ProjectLibre (FOSS)',
  },
  {
    name: 'Microsoft Project (Standard / Plan 3)',
    tierFa: 'تجاری رایج کارگاهی و پیمانکاری',
    tierEn: 'Mid-Market Commercial Standard',
    licenseFa: 'اشتراک تجاری Microsoft 365 یا لایسنس دسکتاپ پولی',
    licenseEn: 'Paid Microsoft subscription or standalone desktop license',
    bestForFa: 'پروژه‌های متوسط ابنیه، تسطیح سریع منابع و خروجی گانت/S-Curve مستقیم به اکسل',
    bestForEn: 'Mid-sized building schedules, straightforward resource leveling & Excel integration',
    freeAlt: 'ProjectLibre / GanttProject (FOSS)',
  },
  {
    name: 'ProjectLibre (Desktop Open-Source)',
    tierFa: 'جایگزین رایگان و متن‌باز (FOSS)',
    tierEn: 'Free & Open-Source Alternative',
    licenseFa: 'کاملاً رایگان تحت مجوز CPAL روی ویندوز، مک و لینوکس (بازکننده فایل `.mpp`)',
    licenseEn: '100% Free open-source across Windows/macOS/Linux (opens `.mpp` files)',
    bestForFa: 'تمرین کامل CPM، WBS، تسطیح منابع و مبنا بدون نیاز به لایسنس پولی',
    bestForEn: 'Full hands-on WBS, CPM logic, leveling & baseline training at zero license cost',
    freeAlt: 'خود نرم‌افزار رایگان است',
  },
  {
    name: 'Excel / LibreOffice Calc + Power BI Desktop',
    tierFa: 'محاسبات S-Curve و داشبورد مدیریتی',
    tierEn: 'S-Curve & Executive Reporting Stack',
    licenseFa: 'Excel تجاری است؛ **LibreOffice Calc** کاملاً آزاد و **Power BI Desktop** روی ویندوز رایگان است',
    licenseEn: 'Excel paid; **LibreOffice Calc** 100% FOSS and **Power BI Desktop** free on Windows',
    bestForFa: 'وزن‌دهی بسته‌های کاری، جدول EVM ماهانه، داشبورد `CPI/SPI` و تحلیل حساسیت',
    bestForEn: 'Weighted S-curve roll-ups, monthly EVM scorecards & visual KPI dashboards',
    freeAlt: 'LibreOffice Calc + Power BI Desktop Free',
  },
];

function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p =
    d *
    t *
    (0.3193815 +
      t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

export const ConstructionPlanningControlLab: React.FC<
  ConstructionPlanningControlLabProps
> = ({
  langMode,
  defaultTab = 'plan_cpm_pert',
  onOpenCalculatorMode,
  embeddedInWorkshop = false,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [activeTab, setActiveTab] =
    useState<ConstructionPlanningTab>(defaultTab);
  const [wsDone, setWsDone] = useState<boolean>(() =>
    computeFac10DashboardSnapshot().completedWorkshopIds.includes(
      'ws_06_control'
    )
  );

  // Tab 1: Interactive 6-node PDM + PERT states
  const [durA, setDurA] = useState<number>(4);
  const [durB, setDurB] = useState<number>(7);
  const [durC, setDurC] = useState<number>(8);
  const [durD, setDurD] = useState<number>(6);
  const [durE, setDurE] = useState<number>(5);
  const [durF, setDurF] = useState<number>(4);
  const [useSsLag, setUseSsLag] = useState<boolean>(true);
  const [pertTo, setPertTo] = useState<number>(16);
  const [pertTm, setPertTm] = useState<number>(21);
  const [pertTp, setPertTp] = useState<number>(32);
  const [pertTarget, setPertTarget] = useState<number>(24);

  // Tab 2: Resource Leveling Crew Cap state
  const [crewCap, setCrewCap] = useState<number>(6);

  // Tab 3: Workshop 6 14-Activity EVM + Crashing state
  const [activities, setActivities] = useState<Workshop6Activity[]>(
    DEFAULT_WS6_ACTIVITIES
  );
  const [crashDaysSelected, setCrashDaysSelected] = useState<
    Record<string, number>
  >({ A05: 2, A06: 2 });

  // Tab 4: Audit Trap interactive state
  const [selectedTrapAnswer, setSelectedTrapAnswer] = useState<
    Record<string, number>
  >({});

  // PDM 6-Node Forward/Backward Computation (exact SS+4 Free Float & true critical-edge test)
  const cpmResult = useMemo(() => {
    const labels: Record<string, { nameFa: string; nameEn: string }> = {
      A: { nameFa: 'بسیج و خاک‌برداری', nameEn: 'Mobilize & Excavate' },
      B: { nameFa: 'فونداسیون و کرسی‌چینی', nameEn: 'Footings & Plinth' },
      C: { nameFa: 'تأسیسات زیرزمینی', nameEn: 'Underground MEP' },
      D: { nameFa: 'اسکلت و دیوارچینی', nameEn: 'Frame & Masonry' },
      E: { nameFa: 'سفت‌کاری و لوله', nameEn: 'Rough-In Trades' },
      F: { nameFa: 'نازک‌کاری و تحویل', nameEn: 'Finishes & Handover' },
    };

    if (useSsLag) {
      const solved = solvePdmCpmNetwork({
        durA,
        durB,
        durC,
        durD,
        durE,
        durF,
        ssLagBD: 4,
      });
      return {
        totalDur: solved.projectDuration,
        nodes: solved.nodes.map((n) => ({ ...n, ...labels[n.id] })),
        edges: solved.edges,
      };
    }

    // Pure FS mode (when SS+4 toggle is off)
    const esA = 0;
    const efA = durA;
    const esB = efA;
    const efB = esB + durB;
    const esC = efA;
    const efC = esC + durC;
    const esD = efB;
    const efD = esD + durD;
    const esE = Math.max(efB, efC);
    const efE = esE + durE;
    const esF = Math.max(efD, efE);
    const efF = esF + durF;
    const totalDur = efF;

    const lfF = totalDur;
    const lsF = lfF - durF;
    const lfE = lsF;
    const lsE = lfE - durE;
    const lfD = lsF;
    const lsD = lfD - durD;
    const lfC = lsE;
    const lsC = lfC - durC;
    const lfB = Math.min(lsD, lsE);
    const lsB = lfB - durB;
    const lfA = Math.min(lsB, lsC);
    const lsA = lfA - durA;

    const nodes = [
      { id: 'A' as const, ...labels.A, dur: durA, es: esA, ef: efA, ls: lsA, lf: lfA, tf: lsA - esA, ff: Math.max(0, Math.min(esB, esC) - efA), critical: lsA - esA === 0 },
      { id: 'B' as const, ...labels.B, dur: durB, es: esB, ef: efB, ls: lsB, lf: lfB, tf: lsB - esB, ff: Math.max(0, Math.min(esD, esE) - efB), critical: lsB - esB === 0 },
      { id: 'C' as const, ...labels.C, dur: durC, es: esC, ef: efC, ls: lsC, lf: lfC, tf: lsC - esC, ff: Math.max(0, esE - efC), critical: lsC - esC === 0 },
      { id: 'D' as const, ...labels.D, dur: durD, es: esD, ef: efD, ls: lsD, lf: lfD, tf: lsD - esD, ff: Math.max(0, esF - efD), critical: lsD - esD === 0 },
      { id: 'E' as const, ...labels.E, dur: durE, es: esE, ef: efE, ls: lsE, lf: lfE, tf: lsE - esE, ff: Math.max(0, esF - efE), critical: lsE - esE === 0 },
      { id: 'F' as const, ...labels.F, dur: durF, es: esF, ef: efF, ls: lsF, lf: lfF, tf: lsF - esF, ff: 0, critical: lsF - esF === 0 },
    ];
    const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
    const edges = (
      [
        ['A', 'B'],
        ['A', 'C'],
        ['B', 'D'],
        ['B', 'E'],
        ['C', 'E'],
        ['D', 'F'],
        ['E', 'F'],
      ] as const
    ).map(([from, to]) => {
      const u = byId[from];
      const v = byId[to];
      return {
        from,
        to,
        type: 'FS' as const,
        lag: 0,
        critical: u.critical && v.critical && u.ef === v.es,
      };
    });

    return { totalDur, nodes, edges };
  }, [durA, durB, durC, durD, durE, durF, useSsLag]);

  const pertStats = useMemo(() => {
    const safeTo = Math.max(1, pertTo);
    const safeTm = Math.max(safeTo, pertTm);
    const safeTp = Math.max(safeTm, pertTp);
    const te = (safeTo + 4 * safeTm + safeTp) / 6;
    const sigma = Math.max(0.1, (safeTp - safeTo) / 6);
    const z = (pertTarget - te) / sigma;
    const prob = normalCdf(z) * 100;
    const orderWarning = pertTo > pertTm || pertTm > pertTp;
    return { te, sigma, variance: sigma * sigma, z, prob, orderWarning };
  }, [pertTo, pertTm, pertTp, pertTarget]);

  // Tab 2: 10-day Non-Preemptive Contiguous Crew Histogram (fixes Day 3=7 & contiguous B/C)
  const levelingModel = useMemo(() => {
    const days = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const res = solveNonPreemptiveLeveling(crewCap);
    const unleveled = days.map((_, i) => res.unleveled[i] ?? 0);
    const leveled = days.map((_, i) => res.leveled[i] ?? 0);

    const peakBefore = Math.max(...unleveled);
    const peakAfter = Math.max(...leveled);
    const ssBefore = unleveled.reduce((acc, v) => acc + v * v, 0);
    const ssAfter = leveled.reduce((acc, v) => acc + v * v, 0);
    const capViolations = leveled.filter((v) => v > crewCap).length;

    return {
      days,
      unleveled,
      leveled,
      peakBefore,
      peakAfter,
      ssBefore,
      ssAfter,
      capViolations,
      taskBStartDay: res.taskBStartDay,
      taskCStartDay: res.taskCStartDay,
    };
  }, [crewCap]);

  // Tab 3: Workshop 6 14-Activity EVM Aggregation + S-Curve Points
  const ws6Metrics = useMemo(() => {
    let bac = 0;
    let pv = 0;
    let ev = 0;
    let ac = 0;
    for (const act of activities) {
      bac += act.bac;
      pv += (act.bac * act.plannedPctAtW10) / 100;
      ev += (act.bac * act.actualPct) / 100;
      ac += act.actualCost;
    }
    const cv = ev - ac;
    const sv = ev - pv;
    const cpi = ac > 0 ? ev / ac : 1;
    const spi = pv > 0 ? ev / pv : 1;
    const eacTyp = cpi > 0 ? bac / cpi : bac;
    const eacComp = cpi * spi > 0 ? ac + (bac - ev) / (cpi * spi) : bac;
    const eacAtyp = ac + (bac - ev);
    const etc = Math.max(0, eacTyp - ac);
    const vac = bac - eacTyp;
    const bacExhausted = bac - ac <= 0;
    const tcpiValue = !bacExhausted
      ? (bac - ev) / (bac - ac)
      : eacTyp - ac > 0
      ? (bac - ev) / (eacTyp - ac)
      : null;
    const tcpiBac = tcpiValue ?? 0;

    // 5 milestone curve weeks: W0, W5, W10 (Data Date), W15, W20
    const pvCurve = [0, Math.round(bac * 0.21), Math.round(pv), Math.round(bac * 0.85), Math.round(bac)];
    const evCurve = [0, Math.round(ev * 0.42), Math.round(ev)];
    const acCurve = [0, Math.round(ac * 0.44), Math.round(ac)];

    // Crashing Recovery summary (critical tasks with crashDaysMax > 0)
    const crashableCrit = activities.filter((a) => a.isCritical && a.crashDaysMax > 0);
    let recoveredDays = 0;
    let extraCrashCost = 0;
    for (const a of crashableCrit) {
      const d = Math.min(a.crashDaysMax, Math.max(0, crashDaysSelected[a.id] ?? 0));
      recoveredDays += d;
      extraCrashCost += d * a.crashSlopePerDay;
    }

    return {
      bac,
      pv,
      ev,
      ac,
      cv,
      sv,
      cpi,
      spi,
      eacTyp,
      eacComp,
      eacAtyp,
      etc,
      vac,
      tcpiBac,
      tcpiValue,
      bacExhausted,
      pvCurve,
      evCurve,
      acCurve,
      crashableCrit,
      recoveredDays,
      extraCrashCost,
    };
  }, [activities, crashDaysSelected]);

  const handleUpdateActivity = (
    id: string,
    field: 'actualPct' | 'actualCost',
    val: number
  ) => {
    setActivities((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              [field]:
                field === 'actualPct'
                  ? Math.max(0, Math.min(100, val))
                  : Math.max(0, val),
            }
          : a
      )
    );
  };

  const applyWs6Preset = (preset: 'base' | 'healthy' | 'crisis') => {
    if (preset === 'base') {
      setActivities(DEFAULT_WS6_ACTIVITIES);
      return;
    }
    if (preset === 'healthy') {
      setActivities(
        DEFAULT_WS6_ACTIVITIES.map((a) => ({
          ...a,
          actualPct: a.plannedPctAtW10,
          actualCost: Math.round((a.bac * a.plannedPctAtW10) / 100 * 0.98),
        }))
      );
      return;
    }
    setActivities(
      DEFAULT_WS6_ACTIVITIES.map((a) => ({
        ...a,
        actualPct: Math.max(0, Math.round(a.plannedPctAtW10 * 0.65)),
        actualCost: Math.round((a.bac * a.plannedPctAtW10) / 100 * 1.18),
      }))
    );
  };

  const handleExportWs6Csv = () => {
    const header = [
      'HYPOTHETICAL TRAINING DATASET — Workshop 6 Project Control & EVM (FAC10 CM-803)',
      'ID,WBS,Activity,Critical,BAC_MIRR,PlannedPct_W10,PV_MIRR,ActualPct,EV_MIRR,AC_MIRR,CPI,SPI',
    ];
    const rows = activities.map((a) => {
      const pvA = (a.bac * a.plannedPctAtW10) / 100;
      const evA = (a.bac * a.actualPct) / 100;
      const cpiA = a.actualCost > 0 ? (evA / a.actualCost).toFixed(2) : '-';
      const spiA = pvA > 0 ? (evA / pvA).toFixed(2) : '-';
      const safeName = `"${a.nameEn.replace(/"/g, '""')}"`;
      return `${a.id},${a.wbs},${safeName},${a.isCritical ? 'YES' : 'NO'},${a.bac},${a.plannedPctAtW10},${pvA.toFixed(0)},${a.actualPct},${evA.toFixed(0)},${a.actualCost},${cpiA},${spiA}`;
    });
    rows.push(
      `TOTAL,,BAC=${ws6Metrics.bac},,${ws6Metrics.bac},,${ws6Metrics.pv.toFixed(0)},,${ws6Metrics.ev.toFixed(0)},${ws6Metrics.ac.toFixed(0)},${ws6Metrics.cpi.toFixed(3)},${ws6Metrics.spi.toFixed(3)}`
    );
    const csv = '\uFEFF' + [...header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workshop6_planning_evm_training.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleToggleWs6Done = () => {
    const next = toggleFac10WorkshopDone('ws_06_control');
    setWsDone(next.includes('ws_06_control'));
  };

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className="rounded-2xl border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#0F1F2E] p-5 sm:p-6 space-y-6 shadow-xs"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#647783]/15 dark:border-[#243B4E]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
            <span className="font-semibold text-[#0066D6] dark:text-[#64B5FF]">
              {t('آزمایشگاه برنامه‌ریزی و کنترل پروژه (محور H)', 'Planning & Project Control Lab (Track H)')}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">CM-801 · CM-802 · CM-803</span>
            <span aria-hidden="true">·</span>
            <span>{t('داده آموزشی فرضی · کارگاه ۶', 'Hypothetical Training · Workshop 6')}</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-[#173B59] dark:text-white">
            {t(
              'شبکه PDM/CPM، تسطیح منابع، منحنی S ارزش کسب‌شده (EVM) و برنامه جبرانی کارگاه ۶',
              'PDM/CPM Network, Resource Leveling, Earned Value S-Curves & Recovery Crashing (WS 6)'
            )}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!embeddedInWorkshop && (
            <button
 type="button"
 onClick={handleToggleWs6Done}
 className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
 wsDone
 ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
 : 'border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-white'
 }`}
 >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{wsDone ? t('کارگاه ۶ تکمیل شد', 'WS 6 Completed') : t('ثبت تکمیل کارگاه ۶', 'Mark WS 6 Done')}</span>
            </button>
          )}
          {onOpenCalculatorMode && (
            <button
 type="button"
 onClick={() => onOpenCalculatorMode(activeTab === 'plan_cpm_pert' ? 'cpm_pert' : 'earned_value')}
 className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#173B59] dark:bg-[#1F4E75] text-white dark:text-white text-xs font-bold cursor-pointer transition-colors whitespace-nowrap"
 >
              <Calculator className="w-3.5 h-3.5 shrink-0" />
              <span>{t('آزمایشگاه محاسباتی ساخت', 'Construction Lab')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Tab Bar */}
      <div
        role="tablist"
        aria-label={t('بخش‌های آزمایشگاه کنترل پروژه', 'Planning & Control Lab Tabs')}
        className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/15 dark:border-[#243B4E]"
      >
        {(
          [
            { id: 'plan_cpm_pert', fa: '۱. شبکه PDM/CPM و ریسک PERT', en: '1. PDM/CPM & PERT Risk', icon: GitBranch },
            { id: 'plan_baseline_level', fa: '۲. مبنا، تسطیح منابع و پیشرفت وزنی', en: '2. Baseline & Leveling', icon: BarChart3 },
            { id: 'plan_workshop6_evm', fa: '۳. کارگاه ۶: EVM، منحنی S و جبرانی', en: '3. Workshop 6: EVM & Crashing', icon: TrendingUp },
            { id: 'plan_audit_traps', fa: '۴. خطاهای ممیزی و نرم‌افزارها', en: '4. Audit Traps & Software', icon: ShieldAlert },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
 key={tab.id}
 type="button"
 role="tab"
 aria-selected={active}
 onClick={() => setActiveTab(tab.id)}
 className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
 active
 ? 'bg-white dark:bg-[#1F4E75] text-[#173B59] dark:text-white shadow-xs'
 : 'text-[#4A6170] dark:text-[#94A8B6] hover:text-[#173B59] dark:hover:text-white'
 }`}
 >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{uiLang === 'fa' ? tab.fa : tab.en}</span>
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* TAB 1: PDM / CPM NETWORK WITH LAGS & PERT PROBABILITY             */}
      {/* ================================================================= */}
      {activeTab === 'plan_cpm_pert' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Interactive SVG PDM Diagram */}
            <div className="xl:col-span-7 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-bold text-[#173B59] dark:text-white">
                  {t('نمودار زنده شبکه پیش‌نیازی گره‌ای (PDM / AON)', 'Live Precedence Network Diagram (PDM / AON)')}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#647783] dark:text-[#94A8B6]">
                  <span className="font-mono-tabular font-bold text-[#0066D6] dark:text-[#64B5FF]">
                    {t('مدت کل:', 'Project Dur:')} {cpmResult.totalDur} d
                  </span>
                  <button
 type="button"
 onClick={() => setUseSsLag((v) => !v)}
 className={`px-2.5 py-1 rounded-md border text-xs font-semibold cursor-pointer ${
 useSsLag
 ? 'border-[#007AFF] bg-[#007AFF]/12 text-[#0066D6] dark:text-[#64B5FF]'
 : 'border-[#647783]/30 text-[#4A6170] dark:text-[#94A8B6]'
 }`}
 >
                    {useSsLag
                      ? t('رابطه B→D: هم‌پوشان (SS + 4d)', 'B→D Link: SS + 4d Active')
                      : t('رابطه B→D: پشت‌سرهم (FS = 0)', 'B→D Link: Pure FS = 0')}
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto" dir="ltr">
                <svg
                  viewBox="0 0 740 240"
                  className="w-full min-w-[540px] h-auto select-none"
                  role="img"
                  aria-label="Interactive PDM Network Diagram"
                >
                  <defs>
                    <marker id="arrowCrit" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                      <path d="M0,1 L7,4 L0,7 Z" fill="#007AFF" />
                    </marker>
                    <marker id="arrowNorm" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                      <path d="M0,1 L7,4 L0,7 Z" fill="#64748B" />
                    </marker>
                  </defs>
                  {/* Edges (using exact driving-relationship criticality, not just endpoint TF===0) */}
                  {[
                    { x1: 120, y1: 120, x2: 185, y2: 55, crit: cpmResult.edges[0].critical, lbl: 'FS' },
                    { x1: 120, y1: 120, x2: 185, y2: 185, crit: cpmResult.edges[1].critical, lbl: 'FS' },
                    { x1: 295, y1: 55, x2: 375, y2: 55, crit: cpmResult.edges[2].critical, lbl: useSsLag ? 'SS+4' : 'FS' },
                    { x1: 295, y1: 72, x2: 375, y2: 170, crit: cpmResult.edges[3].critical, lbl: 'FS' },
                    { x1: 295, y1: 185, x2: 375, y2: 185, crit: cpmResult.edges[4].critical, lbl: 'FS' },
                    { x1: 485, y1: 55, x2: 565, y2: 105, crit: cpmResult.edges[5].critical, lbl: 'FS' },
                    { x1: 485, y1: 185, x2: 565, y2: 135, crit: cpmResult.edges[6].critical, lbl: 'FS' },
                  ].map((edge, idx) => (
                    <g key={idx}>
                      <line
                        x1={edge.x1}
                        y1={edge.y1}
                        x2={edge.x2}
                        y2={edge.y2}
                        stroke={edge.crit ? '#007AFF' : '#64748B'}
                        strokeWidth={edge.crit ? 2.4 : 1.5}
                        strokeDasharray={edge.lbl.startsWith('SS') ? '4 3' : undefined}
                        markerEnd={edge.crit ? 'url(#arrowCrit)' : 'url(#arrowNorm)'}
                      />
                      <text
                        x={(edge.x1 + edge.x2) / 2}
                        y={(edge.y1 + edge.y2) / 2 - 6}
                        textAnchor="middle"
                        fontSize="10"
                        fill={edge.crit ? '#0066D6' : '#64748B'}
                        fontWeight="bold"
                      >
                        {edge.lbl}
                      </text>
                    </g>
                  ))}

                  {/* Nodes */}
                  {[
                    { node: cpmResult.nodes[0], x: 10, y: 85 },
                    { node: cpmResult.nodes[1], x: 190, y: 20 },
                    { node: cpmResult.nodes[2], x: 190, y: 150 },
                    { node: cpmResult.nodes[3], x: 380, y: 20 },
                    { node: cpmResult.nodes[4], x: 380, y: 150 },
                    { node: cpmResult.nodes[5], x: 570, y: 85 },
                  ].map(({ node, x, y }) => (
                    <g key={node.id} transform={`translate(${x},${y})`}>
                      <rect
                        width="110"
                        height="70"
                        rx="8"
                        fill={node.critical ? '#F2F8FF' : '#FFFFFF'}
                        stroke={node.critical ? '#007AFF' : '#64748B'}
                        strokeWidth={node.critical ? 2.2 : 1.3}
                      />
                      <line x1="0" y1="22" x2="110" y2="22" stroke="#CBD5E1" />
                      <line x1="0" y1="48" x2="110" y2="48" stroke="#CBD5E1" />
                      <text x="12" y="15" fontSize="10" fill="#1E293B" fontFamily="monospace">
                        ES:{node.es}
                      </text>
                      <text x="55" y="15" textAnchor="middle" fontSize="10" fill="#0F172A" fontWeight="bold">
                        {node.dur}d
                      </text>
                      <text x="98" y="15" textAnchor="end" fontSize="10" fill="#1E293B" fontFamily="monospace">
                        EF:{node.ef}
                      </text>
                      <text x="55" y="39" textAnchor="middle" fontSize="12" fontWeight="bold" fill={node.critical ? '#0066D6' : '#173B59'}>
                        {node.id} {node.critical ? '★' : ''}
                      </text>
                      <text x="12" y="63" fontSize="10" fill="#475569" fontFamily="monospace">
                        LS:{node.ls}
                      </text>
                      <text x="55" y="63" textAnchor="middle" fontSize="10" fontWeight="bold" fill={node.critical ? '#DC2626' : '#059669'}>
                        TF:{node.tf}
                      </text>
                      <text x="98" y="63" textAnchor="end" fontSize="10" fill="#475569" fontFamily="monospace">
                        LF:{node.lf}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
              <p className="text-xs text-[#4A6170] dark:text-[#94A8B6]">
                {t(
                  'گره‌های ستاره‌دار (★) دارای شناوری کل صفر (`TF = 0`) بوده و مسیر بحرانی شبکه را می‌سازند.',
                  'Starred nodes (`★`) carry zero Total Float (`TF = 0`) and define the governing Critical Path.'
                )}
              </p>
            </div>

            {/* Duration Controls + PERT Risk Simulator */}
            <div className="xl:col-span-5 space-y-4">
              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-3">
                <div className="text-sm font-bold text-[#173B59] dark:text-white">
                  {t('تنظیم مدت فعالیت‌ها (روز کاری)', 'Adjust Activity Durations (d)')}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'A', val: durA, set: setDurA },
                    { id: 'B', val: durB, set: setDurB },
                    { id: 'C', val: durC, set: setDurC },
                    { id: 'D', val: durD, set: setDurD },
                    { id: 'E', val: durE, set: setDurE },
                    { id: 'F', val: durF, set: setDurF },
                  ].map((item) => (
                    <label key={item.id} className="space-y-1 text-xs">
                      <span className="font-semibold text-[#4A6170] dark:text-[#B9C8D3] flex justify-between">
                        <span>{t('فعالیت', 'Task')} {item.id}</span>
                        <span className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">{item.val}d</span>
                      </span>
                      <input
                        type="range"
                        min={1}
                        max={15}
                        value={item.val}
                        onChange={(e) => item.set(Number(e.target.value))}
                        className="w-full accent-[#173B59] dark:accent-[#007AFF]"
                      />
                    </label>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-3">
                <div className="text-sm font-bold text-[#173B59] dark:text-white">
                  {t('احتمال‌پذیری PERT (توزیع بتا و آماره Z)', 'PERT Three-Point Confidence Analyzer')}
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <label className="space-y-1">
                    <span className="text-[#647783] dark:text-[#94A8B6]">t_o ({t('خوش‌بینانه', 'Optimistic')})</span>
                    <input type="number" min={1} max={100} value={pertTo} onChange={(e) => setPertTo(Math.max(1, Number(e.target.value)))} className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white" />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#647783] dark:text-[#94A8B6]">t_m ({t('محتمل', 'Most Likely')})</span>
                    <input type="number" min={1} max={100} value={pertTm} onChange={(e) => setPertTm(Math.max(1, Number(e.target.value)))} className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white" />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#647783] dark:text-[#94A8B6]">t_p ({t('بدبینانه', 'Pessimistic')})</span>
                    <input type="number" min={1} max={150} value={pertTp} onChange={(e) => setPertTp(Math.max(pertTo + 1, Number(e.target.value)))} className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white" />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#647783] dark:text-[#94A8B6]">T_target ({t('تاریخ هدف', 'Target Days')})</span>
                    <input type="number" min={1} max={150} value={pertTarget} onChange={(e) => setPertTarget(Math.max(1, Number(e.target.value)))} className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white" />
                  </label>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#647783]/15 dark:border-[#243B4E] text-center">
                  <div>
                    <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">t_e / σ</div>
                    <div className="text-sm font-bold font-mono-tabular text-[#173B59] dark:text-white">
                      {pertStats.te.toFixed(1)}d / {pertStats.sigma.toFixed(2)}d
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">Z-Score</div>
                    <div className="text-sm font-bold font-mono-tabular text-[#0066D6] dark:text-[#64B5FF]">
                      {pertStats.z >= 0 ? `+${pertStats.z.toFixed(2)}` : pertStats.z.toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">P(T ≤ {pertTarget}d)</div>
                    <div className={`text-sm font-bold font-mono-tabular ${pertStats.prob >= 80 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300'}`}>
                      {pertStats.prob.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tabular Pass Breakdown */}
          <div className="overflow-x-auto rounded-xl border border-[#647783]/20 dark:border-[#243B4E]">
            <table className="w-full text-xs sm:text-sm">
              <thead className="bg-[#F4F6F8] dark:bg-[#0B1722] text-[#4A6170] dark:text-[#94A8B6]">
                <tr>
                  <th className="py-2.5 px-3 text-start">{t('فعالیت', 'Task')}</th>
                  <th className="py-2.5 px-2 text-center font-mono-tabular">D</th>
                  <th className="py-2.5 px-2 text-center font-mono-tabular">ES</th>
                  <th className="py-2.5 px-2 text-center font-mono-tabular">EF</th>
                  <th className="py-2.5 px-2 text-center font-mono-tabular">LS</th>
                  <th className="py-2.5 px-2 text-center font-mono-tabular">LF</th>
                  <th className="py-2.5 px-2 text-center font-mono-tabular">TF</th>
                  <th className="py-2.5 px-2 text-center font-mono-tabular">FF</th>
                  <th className="py-2.5 px-3 text-start">{t('وضعیت مسیر', 'Path Status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#647783]/15 dark:divide-[#243B4E]">
                {cpmResult.nodes.map((n) => (
                  <tr key={n.id} className={n.critical ? 'bg-amber-500/5' : ''}>
                    <td className="py-2 px-3 font-semibold text-[#173B59] dark:text-white">
                      {n.id} · {uiLang === 'fa' ? n.nameFa : n.nameEn}
                    </td>
                    <td className="py-2 px-2 text-center font-mono-tabular">{n.dur}d</td>
                    <td className="py-2 px-2 text-center font-mono-tabular">{n.es}</td>
                    <td className="py-2 px-2 text-center font-mono-tabular">{n.ef}</td>
                    <td className="py-2 px-2 text-center font-mono-tabular">{n.ls}</td>
                    <td className="py-2 px-2 text-center font-mono-tabular">{n.lf}</td>
                    <td className="py-2 px-2 text-center font-mono-tabular font-bold">{n.tf}d</td>
                    <td className="py-2 px-2 text-center font-mono-tabular">{n.ff}d</td>
                    <td className="py-2 px-3 text-xs font-semibold">
                      {n.critical ? (
                        <span className="text-amber-700 dark:text-amber-300">
                          {t('مسیر بحرانی (بدون فرجه)', 'Critical Path')}
                        </span>
                      ) : (
                        <span className="text-emerald-700 dark:text-emerald-400">
                          {t(`دارای ${n.tf} روز شناوری`, `${n.tf}d Float`)}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: RESOURCE LEVELING HISTOGRAM & WEIGHTED BASELINE PROGRESS   */}
      {/* ================================================================= */}
      {activeTab === 'plan_baseline_level' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm sm:text-base font-bold text-[#173B59] dark:text-white">
                  {t('هیستوگرام تسطیح نیروی کار با مصرف شناوری (Smoothing vs. Cap)', 'Crew Resource Leveling Histogram (Float Smoothing)')}
                </h4>
                <p className="text-xs text-[#4A6170] dark:text-[#94A8B6]">
                  {t(
                    'فعالیت بحرانی A (روزهای ۱–۶، ۴ نفر) ثابت است؛ فعالیت‌های غیربحرانی B (۳ روز، ۳ نفر) و C (۲ روز، ۲ نفر) با جابه‌جایی درون شناوری تسطیح می‌شوند.',
                    'Critical Task A (Days 1–6, 4 workers) stays fixed while float-bearing B (3d @ 3w) and C (2d @ 2w) slide to respect site capacity.'
                  )}
                </p>
              </div>
              <label className="flex items-center gap-3 text-xs font-semibold text-[#173B59] dark:text-white shrink-0">
                <span>{t('سقف نیروی کارگاه:', 'Site Crew Cap:')}</span>
                <input
                  type="range"
                  min={4}
                  max={10}
                  value={crewCap}
                  onChange={(e) => setCrewCap(Number(e.target.value))}
                  className="accent-[#173B59] dark:accent-[#007AFF]"
                />
                <span className="font-mono-tabular px-2 py-1 rounded bg-white dark:bg-[#122333] border border-[#647783]/25">
                  {crewCap} {t('نفر/روز', 'w/d')}
                </span>
              </label>
            </div>

            {/* SVG Bar Comparison Histogram */}
            <div className="overflow-x-auto" dir="ltr">
              <svg viewBox="0 0 680 210" className="w-full min-w-[480px] h-auto" role="img" aria-label="Resource Leveling Histogram">
                {/* Crew Cap Threshold Line */}
                <line
                  x1="40"
                  y1={170 - crewCap * 14}
                  x2="650"
                  y2={170 - crewCap * 14}
                  stroke="#DC2626"
                  strokeWidth="1.8"
                  strokeDasharray="6 4"
                />
                <text x="645" y={165 - crewCap * 14} textAnchor="end" fontSize="11" fontWeight="bold" fill="#DC2626">
                  Crew Cap = {crewCap}
                </text>

                {levelingModel.days.map((d, idx) => {
                  const xBase = 55 + idx * 58;
                  const hUn = levelingModel.unleveled[idx] * 14;
                  const hLev = levelingModel.leveled[idx] * 14;
                  const overCap = levelingModel.leveled[idx] > crewCap;
                  return (
                    <g key={d}>
                      <rect
                        x={xBase}
                        y={170 - hUn}
                        width="18"
                        height={hUn}
                        rx="3"
                        fill="#94A8B6"
                        opacity="0.5"
                      />
                      <rect
                        x={xBase + 20}
                        y={170 - hLev}
                        width="18"
                        height={hLev}
                        rx="3"
                        fill={overCap ? '#DC2626' : '#0284C7'}
                      />
                      {levelingModel.unleveled[idx] > 0 && (
                        <text x={xBase + 9} y={166 - hUn} textAnchor="middle" fontSize="10" fill="#64748B">
                          {levelingModel.unleveled[idx]}
                        </text>
                      )}
                      {levelingModel.leveled[idx] > 0 && (
                        <text x={xBase + 29} y={166 - hLev} textAnchor="middle" fontSize="10" fontWeight="bold" fill={overCap ? '#DC2626' : '#0369A1'}>
                          {levelingModel.leveled[idx]}
                        </text>
                      )}
                      <text x={xBase + 19} y="188" textAnchor="middle" fontSize="11" fill="#475569">
                        D{d}
                      </text>
                    </g>
                  );
                })}
                <line x1="40" y1="170" x2="650" y2="170" stroke="#94A3B8" strokeWidth="1.2" />
              </svg>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/20 p-3">
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('اوج اولیه (خاکستری)', 'Peak Before')}</div>
                <div className="text-base font-bold font-mono-tabular text-[#173B59] dark:text-white">{levelingModel.peakBefore} {t('نفر', 'w/d')}</div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/20 p-3">
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('اوج تسطیح‌شده (آبی)', 'Peak Leveled')}</div>
                <div className="text-base font-bold font-mono-tabular text-sky-700 dark:text-sky-400">{levelingModel.peakAfter} {t('نفر', 'w/d')}</div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/20 p-3">
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('شاخص نوسان ∑R²', 'Dispersion ∑R²')}</div>
                <div className="text-base font-bold font-mono-tabular text-[#173B59] dark:text-white">
                  {levelingModel.ssBefore} → {levelingModel.ssAfter}
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/20 p-3">
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('انطباق با سقف کارگاه', 'Cap Compliance')}</div>
                <div className={`text-base font-bold ${levelingModel.capViolations === 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                  {levelingModel.capViolations === 0
                    ? t('منطبق بدون تاخیر', 'Compliant (0 Slip)')
                    : t(`${levelingModel.capViolations} روز مازاد سقف`, `${levelingModel.capViolations}d Over Cap`)}
                </div>
              </div>
            </div>
          </div>

          {/* 3-Layer Site Progress Reporting Guide */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs sm:text-sm">
            {[
              {
                titleFa: '۱) گزارش روزانه کارگاه (Site Daily Log)',
                titleEn: '1) Site Daily Log',
                bodyFa: 'ثبت حضور اکیپ‌ها، ساعات کارکرد یا خرابی ماشین‌آلات، مصالح ورودی، وضعیت جوی و موانع (مدرک حیاتی دعاوی آینده).',
                bodyEn: 'Logs crew headcount, machine hours/downtime, deliveries, weather, and constraints (critical contemporaneous record).',
              },
              {
                titleFa: '۲) گزارش هفتگی و نگاه به جلو (4W Lookahead)',
                titleEn: '2) Weekly Report & 4-Week Lookahead',
                bodyFa: 'پایش درصد تحقق برنامه‌های هفتگی (`PPC`) و پاک‌سازی نقشه/مصالح ۲۸ روز آینده پیش از بیکار شدن اکیپ.',
                bodyEn: 'Tracks weekly plan reliability (`PPC`) and clears drawing/material obstacles 28 days ahead.',
              },
              {
                titleFa: '۳) گزارش ماهانه مدیریتی (S-Curve & EVM)',
                titleEn: '3) Monthly Executive S-Curve Pack',
                bodyFa: 'مقایسه خط مبنای قفل‌شده (`PV`) با ارزش ساخته‌شده (`EV`) و هزینه (`AC`) به همراه شاخص `CPI/SPI` و ریسک‌ها.',
                bodyEn: 'Reconciles frozen Baseline `PV` against `EV` & `AC`, updating `EAC` forecasts and recovery actions.',
              },
            ].map((card) => (
              <div key={card.titleEn} className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-1.5">
                <div className="font-bold text-[#173B59] dark:text-white">
                  {uiLang === 'fa' ? card.titleFa : card.titleEn}
                </div>
                <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                  {uiLang === 'fa' ? card.bodyFa : card.bodyEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: WORKSHOP 6 — 14-ACTIVITY EVM, S-CURVE & CRASHING RECOVERY  */}
      {/* ================================================================= */}
      {activeTab === 'plan_workshop6_evm' && (
        <div className="space-y-6">
          {/* Scenario Toolbar & Hypothetical Warning */}
          <div className="rounded-xl border border-[#007AFF]/35 bg-[#F2F8FF] dark:bg-[#182633] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="space-y-1 text-xs">
              <div className="font-bold text-[#173B59] dark:text-white">
                {t('کارگاه ۶ (ws_06_control) · پروژه آموزشی ۱۴ فعالیتی کنترل پروژه (داده فرضی)', 'Workshop 6 · 14-Activity Educational EVM & Recovery Simulation (Hypothetical)')}
              </div>
              <p className="text-[#4A6170] dark:text-[#D5DFE6]">
                {t(
                  'مبالغ به میلیون واحد نمونه و تاریخ گزارش هفته ۱۰ (`Week 10 of 20`) است. می‌توانید درصد پیشرفت واقعی و هزینه `AC` هر فعالیت را تغییر داده و اثر آن را روی منحنی S و `EAC` ببینید.',
                  'Values in sample M-units at Data Date Week 10 of 20. Edit Actual % and AC below to test live S-curve shifts and recovery crashing.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button type="button" onClick={() => applyWs6Preset('base')} className="px-2.5 py-1.5 rounded-lg border border-[#647783]/30 bg-white dark:bg-[#0B1722] text-xs font-semibold text-[#173B59] dark:text-white cursor-pointer">
                {t('حالت پایه (تاخیر)', 'Base Delay')}
              </button>
              <button type="button" onClick={() => applyWs6Preset('healthy')} className="px-2.5 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-xs font-semibold text-emerald-700 dark:text-emerald-300 cursor-pointer">
                {t('حالت سالم', 'On-Track')}
              </button>
              <button type="button" onClick={() => applyWs6Preset('crisis')} className="px-2.5 py-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 text-xs font-semibold text-rose-700 dark:text-rose-300 cursor-pointer">
                {t('بحرانی', 'Crisis')}
              </button>
              <button type="button" onClick={handleExportWs6Csv} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#173B59] dark:bg-[#1F4E75] text-white dark:text-white text-xs font-bold cursor-pointer">
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>{t('خروجی CSV', 'Export CSV')}</span>
              </button>
            </div>
          </div>

          {/* Live EVM KPI Strip */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'BAC / PV (W10)', val: `${ws6Metrics.bac.toLocaleString()} / ${ws6Metrics.pv.toFixed(0)}`, color: 'text-[#173B59] dark:text-white' },
              { label: 'EV / AC (W10)', val: `${ws6Metrics.ev.toFixed(0)} / ${ws6Metrics.ac.toFixed(0)}`, color: 'text-[#173B59] dark:text-white' },
              { label: 'CPI (EV / AC)', val: ws6Metrics.cpi.toFixed(3), color: ws6Metrics.cpi >= 1 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400' },
              { label: 'SPI (EV / PV)', val: ws6Metrics.spi.toFixed(3), color: ws6Metrics.spi >= 1 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300' },
              { label: 'EAC (BAC / CPI)', val: `${ws6Metrics.eacTyp.toFixed(0)} M`, color: 'text-[#0066D6] dark:text-[#64B5FF]' },
              {
                label: ws6Metrics.bacExhausted ? 'TCPI_EAC / VAC' : 'TCPI_BAC / VAC',
                val: `${ws6Metrics.tcpiValue !== null ? ws6Metrics.tcpiValue.toFixed(2) : 'N/A'} / ${ws6Metrics.vac.toFixed(0)}`,
                color: ws6Metrics.vac >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400',
              },
            ].map((k) => (
              <div key={k.label} className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-[#647783] dark:text-[#94A8B6] font-mono-tabular">{k.label}</div>
                <div className={`text-sm sm:text-base font-bold font-mono-tabular mt-0.5 ${k.color}`}>{k.val}</div>
              </div>
            ))}
          </div>

          {/* Live SVG S-Curve + Crashing Optimizer */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-7 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-sm font-bold text-[#173B59] dark:text-white">
                  {t('منحنی S زنده (PV مبنا، EV کسب‌شده، AC واقعی و EAC)', 'Live S-Curve (Baseline PV, Earned EV, Actual AC & EAC Projection)')}
                </span>
                <div className="flex items-center gap-3 font-mono-tabular">
                  <span className="text-sky-700 dark:text-sky-400">― PV</span>
                  <span className="text-emerald-700 dark:text-emerald-400">― EV</span>
                  <span className="text-rose-700 dark:text-rose-400">― AC</span>
                  <span className="text-amber-700 dark:text-amber-300">-- EAC</span>
                </div>
              </div>

              <div className="overflow-x-auto" dir="ltr">
                <svg viewBox="0 0 600 230" className="w-full min-w-[440px] h-auto" role="img" aria-label="Workshop 6 S-Curve">
                  {(() => {
                    const maxY = Math.max(ws6Metrics.bac * 1.15, ws6Metrics.eacTyp * 1.05, 12000);
                    const mapX = (weekIdx: number) => 55 + weekIdx * 125; // 0, 5, 10, 15, 20
                    const mapY = (val: number) => 190 - (val / maxY) * 165;
                    const pvPts = ws6Metrics.pvCurve.map((v, i) => `${mapX(i)},${mapY(v)}`).join(' ');
                    const evPts = ws6Metrics.evCurve.map((v, i) => `${mapX(i)},${mapY(v)}`).join(' ');
                    const acPts = ws6Metrics.acCurve.map((v, i) => `${mapX(i)},${mapY(v)}`).join(' ');
                    const eacLine = `${mapX(2)},${mapY(ws6Metrics.ac)} ${mapX(4)},${mapY(ws6Metrics.eacTyp)}`;
                    return (
                      <>
                        {/* Gridlines */}
                        {[0.25, 0.5, 0.75, 1].map((frac) => (
                          <line key={frac} x1="55" y1={mapY(maxY * frac)} x2="555" y2={mapY(maxY * frac)} stroke="#CBD5E1" strokeDasharray="3 3" strokeWidth="0.7" />
                        ))}
                        <line x1="55" y1="20" x2="55" y2="190" stroke="#94A3B8" strokeWidth="1.2" />
                        <line x1="55" y1="190" x2="565" y2="190" stroke="#94A3B8" strokeWidth="1.2" />
                        {/* Data Date vertical marker at W10 (idx=2) */}
                        <line x1={mapX(2)} y1="22" x2={mapX(2)} y2="190" stroke="#007AFF" strokeWidth="1.2" strokeDasharray="4 4" />
                        <text x={mapX(2)} y="15" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0066D6">
                          Data Date (W10)
                        </text>

                        <polyline fill="none" stroke="#0284C7" strokeWidth="2.5" points={pvPts} />
                        <polyline fill="none" stroke="#059669" strokeWidth="2.5" points={evPts} />
                        <polyline fill="none" stroke="#DC2626" strokeWidth="2.5" points={acPts} />
                        <polyline fill="none" stroke="#007AFF" strokeWidth="2.2" strokeDasharray="6 4" points={eacLine} />

                        <circle cx={mapX(2)} cy={mapY(ws6Metrics.pv)} r="4" fill="#0284C7" />
                        <circle cx={mapX(2)} cy={mapY(ws6Metrics.ev)} r="4" fill="#059669" />
                        <circle cx={mapX(2)} cy={mapY(ws6Metrics.ac)} r="4" fill="#DC2626" />
                        <circle cx={mapX(4)} cy={mapY(ws6Metrics.eacTyp)} r="4" fill="#007AFF" />

                        {['W0', 'W5', 'W10', 'W15', 'W20'].map((w, i) => (
                          <text key={w} x={mapX(i)} y="208" textAnchor="middle" fontSize="11" fill="#64748B">
                            {w}
                          </text>
                        ))}
                        <text x="558" y={mapY(ws6Metrics.bac) + 3} fontSize="10" fill="#0284C7" fontFamily="monospace">
                          BAC:{ws6Metrics.bac}
                        </text>
                        <text x="558" y={mapY(ws6Metrics.eacTyp) - 4} fontSize="10" fill="#0066D6" fontFamily="monospace">
                          EAC:{ws6Metrics.eacTyp.toFixed(0)}
                        </text>
                      </>
                    );
                  })()}
                </svg>
              </div>

              <div className="text-xs text-[#4A6170] dark:text-[#94A8B6] leading-relaxed">
                {t(
                  `مقایسه فرمول‌های پیش‌بینی نهایی: EAC روند هزینه (${ws6Metrics.eacTyp.toFixed(0)}) · EAC ترکیبی با فشار زمان (${ws6Metrics.eacComp.toFixed(0)}) · EAC انحراف مقطعی (${ws6Metrics.eacAtyp.toFixed(0)}). همچنین مطابق AACE RP 29R-03، قضاوت تأخیر تحویل بر تحلیل مسیر بحرانی متکی است نه SPI کل.`,
                  `Forecast comparison: Typical EAC = ${ws6Metrics.eacTyp.toFixed(0)} · Composite CPI×SPI = ${ws6Metrics.eacComp.toFixed(0)} · One-Off = ${ws6Metrics.eacAtyp.toFixed(0)}. Per AACE RP 29R-03, handover delay proof relies on critical-path forensics beyond raw SPI.`
                )}
              </div>
            </div>

            {/* Recovery Crashing Cost Slope Selector */}
            <div className="xl:col-span-5 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-bold text-[#173B59] dark:text-white">
                  {t('طراحی برنامه جبرانی (اولویت کمترین Cost Slope)', 'Recovery Schedule Crashing Optimizer')}
                </div>
                <span className="font-mono-tabular text-xs font-bold text-[#0066D6] dark:text-[#64B5FF]">
                  +{ws6Metrics.recoveredDays}d / +{ws6Metrics.extraCrashCost} M
                </span>
              </div>
              <div className="space-y-2.5 max-h-60 overflow-y-auto pe-1">
                {ws6Metrics.crashableCrit
                  .slice()
                  .sort((a, b) => a.crashSlopePerDay - b.crashSlopePerDay)
                  .map((act) => {
                    const chosen = crashDaysSelected[act.id] ?? 0;
                    return (
                      <div key={act.id} className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] p-2.5 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#173B59] dark:text-white">
                            {act.id} · {uiLang === 'fa' ? act.nameFa : act.nameEn}
                          </span>
                          <span className="font-mono-tabular text-[#0066D6] dark:text-[#64B5FF]">
                            {act.crashSlopePerDay} M/d
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <input
                            type="range"
                            min={0}
                            max={act.crashDaysMax}
                            value={chosen}
                            onChange={(e) =>
                              setCrashDaysSelected((prev) => ({
                                ...prev,
                                [act.id]: Number(e.target.value),
                              }))
                            }
                            className="flex-1 accent-[#173B59] dark:accent-[#007AFF]"
                          />
                          <span className="font-mono-tabular w-16 text-end">
                            {chosen}/{act.crashDaysMax}d
                          </span>
                        </div>
                      </div>
                    );
                  })}
              </div>
              {embeddedInWorkshop && (
                <button
 type="button"
 onClick={handleToggleWs6Done}
 className={`w-full py-2 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
 wsDone
 ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
 : 'border-[#173B59] bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 }`}
 >
                  {wsDone ? t('کارگاه ۶ تکمیل و ثبت شد', 'Workshop 6 Completed') : t('ثبت اتمام تمرین کارگاه ۶', 'Complete Workshop 6')}
                </button>
              )}
            </div>
          </div>

          {/* 14-Activity Editable Table */}
          <div className="overflow-x-auto rounded-xl border border-[#647783]/20 dark:border-[#243B4E]">
            <table className="w-full text-xs">
              <thead className="bg-[#F4F6F8] dark:bg-[#0B1722] text-[#4A6170] dark:text-[#94A8B6]">
                <tr>
                  <th className="py-2 px-2.5 text-start">WBS / ID</th>
                  <th className="py-2 px-2.5 text-start">{t('فعالیت کارگاه ۶', 'Workshop 6 Activity')}</th>
                  <th className="py-2 px-2 text-center font-mono-tabular">BAC</th>
                  <th className="py-2 px-2 text-center font-mono-tabular">Plan%</th>
                  <th className="py-2 px-2 text-center font-mono-tabular">PV</th>
                  <th className="py-2 px-2 text-center font-mono-tabular">{t('پیشرفت واقعی٪', 'Actual %')}</th>
                  <th className="py-2 px-2 text-center font-mono-tabular">EV</th>
                  <th className="py-2 px-2 text-center font-mono-tabular">{t('هزینه واقعی AC', 'Actual Cost')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#647783]/15 dark:divide-[#243B4E]">
                {activities.map((a) => {
                  const pvA = (a.bac * a.plannedPctAtW10) / 100;
                  const evA = (a.bac * a.actualPct) / 100;
                  return (
                    <tr key={a.id} className={a.isCritical ? 'bg-amber-500/5' : ''}>
                      <td className="py-1.5 px-2.5 font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
                        {a.wbs} · {a.id} {a.isCritical ? '★' : ''}
                      </td>
                      <td className="py-1.5 px-2.5 font-semibold text-[#173B59] dark:text-white">
                        {uiLang === 'fa' ? a.nameFa : a.nameEn}
                      </td>
                      <td className="py-1.5 px-2 text-center font-mono-tabular">{a.bac}</td>
                      <td className="py-1.5 px-2 text-center font-mono-tabular">{a.plannedPctAtW10}%</td>
                      <td className="py-1.5 px-2 text-center font-mono-tabular">{pvA.toFixed(0)}</td>
                      <td className="py-1.5 px-2 text-center">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={a.actualPct}
                          onChange={(e) => handleUpdateActivity(a.id, 'actualPct', Number(e.target.value))}
                          className="w-16 px-1.5 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-center font-mono-tabular text-[#173B59] dark:text-white"
                        />
                      </td>
                      <td className="py-1.5 px-2 text-center font-mono-tabular text-emerald-700 dark:text-emerald-400 font-semibold">{evA.toFixed(0)}</td>
                      <td className="py-1.5 px-2 text-center">
                        <input
                          type="number"
                          min={0}
                          max={5000}
                          step={10}
                          value={a.actualCost}
                          onChange={(e) => handleUpdateActivity(a.id, 'actualCost', Number(e.target.value))}
                          className="w-20 px-1.5 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-center font-mono-tabular text-[#173B59] dark:text-white"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 4: PLANNING AUDIT TRAPS & OFFICIAL PAID/FREE SOFTWARE STACK   */}
      {/* ================================================================= */}
      {activeTab === 'plan_audit_traps' && (
        <div className="space-y-6">
          {/* Interactive Trap Diagnostics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                id: 'trap_ac_pv',
                titleFa: 'تله ۱: «پول خرج‌شده کمتر از برنامه است پس صرفه‌جویی داریم!»',
                titleEn: 'Trap 1: "Spending AC < PV means we are saving money!"',
                optsFa: [
                  'درست: اختلاف PV - AC سود پروژه است',
                  'غلط: مقایسه AC با PV بی‌معنی است؛ باید CPI = EV / AC بررسی شود چون ممکن است کار عقب مانده باشد',
                ],
                optsEn: [
                  'True: PV - AC directly measures budget savings',
                  'False: AC vs PV ignores progress; check CPI = EV / AC against physical work earned',
                ],
                correct: 1,
              },
              {
                id: 'trap_late_spi',
                titleFa: 'تله ۲: صعود ناگهانی SPI به 0.98 در ۹۵٪ پیشرفت پروژه',
                titleEn: 'Trap 2: SPI climbing back toward 0.98 at 95% completion',
                optsFa: [
                  'حتماً تأخیر ۴ ماهه پروژه خودبه‌خود جبران شده است',
                  'غلط: SPI در اواخر پروژه به دلیل همگرایی EV به BAC به سمت ۱ میل می‌کند؛ از Earned Schedule و CPM استفاده کنید',
                ],
                optsEn: [
                  'Proves past schedule delay has vanished',
                  'False: Aggregate SPI converges toward 1.0 near finish; inspect Earned Schedule & Critical Float',
                ],
                correct: 1,
              },
            ].map((trap) => {
              const picked = selectedTrapAnswer[trap.id];
              return (
                <div key={trap.id} className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-2.5 text-xs sm:text-sm">
                  <div className="font-bold text-[#173B59] dark:text-white">
                    {uiLang === 'fa' ? trap.titleFa : trap.titleEn}
                  </div>
                  <div className="space-y-1.5">
                    {(uiLang === 'fa' ? trap.optsFa : trap.optsEn).map((opt, idx) => (
                      <button
 key={idx}
 type="button"
 onClick={() => setSelectedTrapAnswer((p) => ({ ...p, [trap.id]: idx }))}
 className={`w-full text-start p-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${
 picked === idx
 ? idx === trap.correct
 ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold'
 : 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300 font-semibold'
 : 'border-[#647783]/20 dark:border-[#243B4E] text-[#4A6170] dark:text-[#B9C8D3]'
 }`}
 >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Official Software Licensing & Free Alternatives */}
          <div className="space-y-3">
            <h4 className="text-sm sm:text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#007AFF]" />
              <span>{t('مقایسه رسمی نرم‌افزارهای برنامه‌ریزی و جایگزین‌های رایگان/آزاد', 'Official Software Stack, Licensing & Free Open Alternatives')}</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
              {SOFTWARE_STACK.map((sw) => (
                <div key={sw.name} className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#173B59] dark:text-white">{sw.name}</span>
                    <span className="text-[#0066D6] dark:text-[#64B5FF] font-semibold">
                      {uiLang === 'fa' ? sw.tierFa : sw.tierEn}
                    </span>
                  </div>
                  <p className="text-[#4A6170] dark:text-[#B9C8D3]">
                    {t('لایسنس:', 'License:')} {uiLang === 'fa' ? sw.licenseFa : sw.licenseEn}
                  </p>
                  <p className="text-[#4A6170] dark:text-[#B9C8D3]">
                    {t('کاربرد:', 'Best Use:')} {uiLang === 'fa' ? sw.bestForFa : sw.bestForEn}
                  </p>
                  <div className="text-[#059669] dark:text-emerald-400 font-semibold pt-1">
                    {t('مسیر رایگان / آزاد:', 'Zero-Cost Path:')} {sw.freeAlt}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
