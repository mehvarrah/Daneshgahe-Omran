import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Box,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  FileCode2,
  FolderGit2,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { UniversityTabBar } from '../ui/UniversityUiPrimitives';
import type { ConstructionModeId } from '../../lib/construction/construction_calculator';
import {
  computeFac10DashboardSnapshot,
  FAC10_PROGRESS_EVENT,
  toggleFac10WorkshopDone,
} from '../../lib/construction/fac10_progress';

export type ConstructionBimInfoTab =
  | 'bim_cde_iso19650'
  | 'bim_clash_4d'
  | 'bim_5d_audit_ws10'
  | 'bim_tools_matrix';

interface ConstructionBimInfoLabProps {
  langMode: LangMode;
  defaultTab?: ConstructionBimInfoTab;
  onOpenCalculatorMode?: (mode?: ConstructionModeId) => void;
  embeddedInWorkshop?: boolean;
}

type CdeGate = 'WIP' | 'Shared' | 'Published' | 'Archived';

interface CdeContainerItem {
  id: string;
  code: string;
  titleFa: string;
  titleEn: string;
  gate: CdeGate;
  suitability: string;
  rev: string;
  coordsAligned: boolean;
  noProxyErrors: boolean;
  bepNamed: boolean;
}

const INITIAL_CDE_CONTAINERS: CdeContainerItem[] = [
  {
    id: 'c1',
    code: 'PRJ1-Z01-STR-M3-L03.ifc',
    titleFa: 'مدل سازه بتنی طبقه ۳ (IFC 4)',
    titleEn: 'Floor 3 Concrete Structure Model (IFC 4)',
    gate: 'Shared',
    suitability: 'S2 · Suitable for Coordination',
    rev: 'P02.1',
    coordsAligned: true,
    noProxyErrors: true,
    bepNamed: true,
  },
  {
    id: 'c2',
    code: 'PRJ1-Z01-MEP-M3-L03.ifc',
    titleFa: 'مدل کانال‌کشی و لوله‌کشی تأسیسات طبقه ۳',
    titleEn: 'Floor 3 MEP Ducts & Gravity Piping',
    gate: 'WIP',
    suitability: 'S0 · Work In Progress',
    rev: 'P01.4',
    coordsAligned: true,
    noProxyErrors: false,
    bepNamed: true,
  },
  {
    id: 'c3',
    code: 'PRJ1-Z01-ARC-DR-L03.pdf',
    titleFa: 'نقشه اجرایی پارتیشن و بازشو طبقه ۳',
    titleEn: 'Floor 3 Partition & Opening Shop Print',
    gate: 'Published',
    suitability: 'A4 · Accepted for Construction',
    rev: 'C01',
    coordsAligned: true,
    noProxyErrors: true,
    bepNamed: true,
  },
];

const LOD_SPECS = [
  {
    lod: '100',
    phaseFa: 'مفهومی / امکان‌سنجی',
    phaseEn: 'Conceptual Massing',
    beamFa: 'توده حجمی کلی طبقه بدون ابعاد واقعی تیر',
    beamEn: 'Overall floor volume box; no explicit beam depth',
    mepFa: 'تخمین فضای موتورخانه و رایزر کلی',
    mepEn: 'Zone allowance for mechanical shafts & plant room',
    useFa: 'برآورد کلاس ۵ (`AACE`) و حجم توده',
    useEn: 'Class 5 schematic volume & solar envelope',
  },
  {
    lod: '200',
    phaseFa: 'طراحی مقدماتی',
    phaseEn: 'Schematic Design',
    beamFa: 'تیرهای تقریبی بتنی با مقطع تخمینی (`e.g. 40×50`)',
    beamEn: 'Generic concrete girders with approximate bounding box',
    mepFa: 'مسیر کلی کانال‌های اصلی بدون آویز و عایق',
    mepEn: 'Single-line / uninsulated main duct routing',
    useFa: 'طراحی مقدماتی و برآورد کلاس ۳–۴',
    useEn: 'Preliminary framing & Class 3–4 cost checks',
  },
  {
    lod: '300',
    phaseFa: 'اسناد مناقصه (Tender)',
    phaseEn: 'Detailed Design / Tender',
    beamFa: 'مختصات، تراز و مقطع دقیق تیر و ستون قابل اندازه‌گیری',
    beamEn: 'Exact section depth, top-of-steel/slab datum & span length',
    mepFa: 'سایز واقعی داکت و لوله شیب‌دار بدون تمام اتصالات کارگاهی',
    mepEn: 'True pipe/duct size & slope; hangers/sleeves mostly omitted',
    useFa: 'نقشه‌های مناقصه و برآورد `BoQ` (همراه آشتی اقلام موقت)',
    useEn: 'Tender drawings & `5D` BoQ (requires formwork/lap audit)',
  },
  {
    lod: '350',
    phaseFa: 'هماهنگی تداخل پیش از ساخت',
    phaseEn: 'Trade Coordination (BIM Gold)',
    beamFa: 'تیر کامل + محل بازشو/غلاف عبور تأسیسات و صفحات اتصال',
    beamEn: 'Exact girder + engineered MEP penetration sleeves & embeds',
    mepFa: 'لوله + ضخامت عایق + فلنج، شیرآلات، آویزها و حریم نگهداری',
    mepEn: 'Duct/pipe + insulation + hangers, valve clearance & maintenance envelopes',
    useFa: 'تشخیص تداخل سخت و نرم (`Hard/Soft Clash`) با `BCF`',
    useEn: 'Multi-trade Hard & Soft clash resolution before pours',
  },
  {
    lod: '400',
    phaseFa: 'نقشه کارگاهی و ساخت کارخانه',
    phaseEn: 'Shop Fabrication & Rebar',
    beamFa: 'تک‌تک آرماتورها، خاموت، وصله و صفحه‌ستون/جوش کارگاهی',
    beamEn: 'Full rebar cage (hooks/laps), splice couplers & CNC steel plates',
    mepFa: 'قطعات پیش‌ساخته اسپول لوله، ساپورت محاسبه‌شده و شماره قطعه',
    mepEn: 'Prefabricated spool breaks, strut hangers & fabrication tags',
    useFa: 'تولید کارخانه‌ای، خم‌وبرش `BBS` و نصب مستقیم کارگاه',
    useEn: 'CNC fabrication, exact `BBS` cutting & zero-waste field install',
  },
  {
    lod: '500',
    phaseFa: 'چون‌ساخت تاییدشده (O&M)',
    phaseEn: 'Field-Verified As-Built',
    beamFa: 'موقعیت میدانی اسکن‌شده پس از بتن‌ریزی + سند مقاومت بتن',
    beamEn: 'Field-surveyed post-pour alignment + 28-day test certificate link',
    mepFa: 'موقعیت واقعی تجهیز نصب‌شده + شماره سریال، گارانتی و برنامه سرویس',
    mepEn: 'As-built valve location + vendor serial, warranty & `COBie` O&M sheet',
    useFa: 'تحویل قطعی و نگهداری دارایی (`7D / NRM 3`)',
    useEn: 'Closeout commissioning (`CM-1301`) & 30-yr asset O&M',
  },
];

interface AuditRowDef {
  id: string;
  itemFa: string;
  itemEn: string;
  unit: string;
  rawBimQty: number;
  correctionQty: number;
  unitRate: number;
  trapTypeFa: string;
  trapTypeEn: string;
  ruleFa: string;
  ruleEn: string;
  defaultFixActive: boolean;
}

const WS10_AUDIT_ROWS: AuditRowDef[] = [
  {
    id: 'q1',
    itemFa: 'بتن ستون و دال طبقه ۳ (C30)',
    itemEn: 'Floor 3 Columns & Slabs Concrete (C30)',
    unit: 'm³',
    rawBimQty: 112.0,
    correctionQty: 0,
    unitRate: 10,
    trapTypeFa: 'تطبیق صحیح (`Join Order` سالم)',
    trapTypeEn: 'Clean join hierarchy (Verified)',
    ruleFa: 'ستون تا زیر دال و دال یکپارچه مدل شده است.',
    ruleEn: 'Columns terminate at slab soffit; no overlap.',
    defaultFixActive: true,
  },
  {
    id: 'q2',
    itemFa: 'بتن تیرهای آویزدار (`B1`–`B12`)',
    itemEn: 'Hanging Concrete Beams (`B1`–`B12`)',
    unit: 'm³',
    rawBimQty: 56.0,
    correctionQty: -14.5,
    unitRate: 10,
    trapTypeFa: 'همپوشانی گره (`Unjoined Overlap`)',
    trapTypeEn: 'Unjoined beam-column-slab overlap',
    ruleFa: 'کسر `14.5 m³` تلاقی تیر داخل ستون و دال طبق فهرست‌بها.',
    ruleEn: 'Deduct `-14.5 m³` double-counted inside column/slab joints.',
    defaultFixActive: true,
  },
  {
    id: 'q3',
    itemFa: 'قالب‌بندی بتن تیر، ستون و زیر دال',
    itemEn: 'Concrete Formwork (Sides & Slab Soffit)',
    unit: 'm²',
    rawBimQty: 0,
    correctionQty: 780.0,
    unitRate: 1,
    trapTypeFa: 'قلم موقت نامدل‌شده در `LOD 300`',
    trapTypeEn: 'Unmodeled temporary formwork (`LOD 300`)',
    ruleFa: 'مدل `LOD 300` سطح قالب را نساخته؛ افزودن `+780 m²` از سطوح خیس.',
    ruleEn: 'Add `+780 m²` contact shuttering computed from net beam/column faces.',
    defaultFixActive: true,
  },
  {
    id: 'q4',
    itemFa: 'آرماتوربندی سازه (`AIII`)',
    itemEn: 'Deformed Structural Rebar (`BBS`)',
    unit: 'ton',
    rawBimQty: 17.2,
    correctionQty: 2.06,
    unitRate: 12,
    trapTypeFa: 'حذف طول وصله (`Lap`) و قلاب',
    trapTypeEn: 'Omitted `+12%` lap splices & hooks',
    ruleFa: 'افزودن `+12%` معادل `2.06 ton` برای قلاب، وصله و خرک.',
    ruleEn: 'Add `+2.06 ton` for lap splices, anchorage hooks & chairs.',
    defaultFixActive: true,
  },
  {
    id: 'q5',
    itemFa: 'دیوارچینی داخلی بلوک (`15 cm`)',
    itemEn: 'Internal Masonry Partitions (`15 cm`)',
    unit: 'm²',
    rawBimQty: 310.0,
    correctionQty: 18.0,
    unitRate: 2,
    trapTypeFa: 'تفاوت قاعده کسر بازشوهای کوچک',
    trapTypeEn: 'Preamble small-opening exemption mismatch',
    ruleFa: 'مدل پنجره‌های کوچک زیر آستانه را کسر کرده؛ بازگرداندن `+18.0 m²`.',
    ruleEn: 'Restore `+18.0 m²` small vent openings below deduction cap.',
    defaultFixActive: true,
  },
  {
    id: 'q6',
    itemFa: 'المان‌های کناف/فلشینگ (`IfcProxy`)',
    itemEn: 'Flashing & Lintels (`IfcBuildingElementProxy`)',
    unit: 'm',
    rawBimQty: 0,
    correctionQty: 64.0,
    unitRate: 1.5,
    trapTypeFa: 'فقدان دسته‌بندی `IFC` (`Proxy Drop`)',
    trapTypeEn: 'Unclassified `IfcProxy` dropped by schedule',
    ruleFa: 'بازنگاشت `64 m` نعل‌درگاه که به‌عنوان `Proxy` از متره جا مانده بود.',
    ruleEn: 'Re-map `64 m` unscheduled steel lintels exported as `IfcProxy`.',
    defaultFixActive: true,
  },
];

const IFC_SCHEMA_NODES = [
  {
    id: 'ifc_project',
    entity: 'IfcProject / IfcSite / IfcBuilding',
    wbs: 'WBS 00 · Master Facility',
    priceChapterFa: 'کلیات و پیوست تجهیز کارگاه ابنیه ۱۴۰۴ (فصل ۰۱ تخریب است)',
    priceChapterEn: 'Site Mobilization Appendix & Shared Survey Coordinates',
    lodFa: 'نقطه مبنای مشترک (`Survey Point`) و کد پروژه `ISO 19650`',
    lodEn: 'Locks Project Base & Shared Survey Coordinates across all trades',
    pyHint: 'site = model.by_type("IfcSite")[0]; ref_lat = site.RefLatitude',
  },
  {
    id: 'ifc_beam',
    entity: 'IfcBeam / IfcColumn / IfcSlab',
    wbs: 'WBS 02.3 · Superstructure Frame',
    priceChapterFa: 'فصول ۰۵/۰۶ (قالب‌بندی) و ۰۸ (بتن درجا) ابنیه ۱۴۰۴ (فصل ۰۷ آرماتور است)',
    priceChapterEn: '1404 Building Ch. 05/06 (Formwork) & Ch. 08 (In-Situ Concrete)',
    lodFa: 'کلاس `C30` در `Pset_BeamCommon`؛ نیازمند بررسی `Join` گره‌ها پیش از `5D`',
    lodEn: 'Carries `LoadBearing=True`; audit beam-slab join priority before `5D`',
    pyHint: 'beams = [b for b in model.by_type("IfcBeam") if get_pset(b,"Pset_BeamCommon")]',
  },
  {
    id: 'ifc_duct',
    entity: 'IfcDuctSegment / IfcPipeSegment',
    wbs: 'WBS 04.1 · MEP Distribution',
    priceChapterFa: 'فهارس مکانیک ۱۴۰۴ (`1403/743593`)',
    priceChapterEn: '1404 Mechanical Price List (`1403/743593`)',
    lodFa: 'مدل `LOD 350` شامل عایق، شیب لوله ثقلی و حریم دسترسی شیرآلات',
    lodEn: 'Requires `LOD 350` insulation shell & valve clearance zones for clashes',
    pyHint: 'pipes = model.by_type("IfcPipeSegment") # check Slope property for gravity',
  },
  {
    id: 'ifc_proxy',
    entity: 'IfcBuildingElementProxy (Warning!)',
    wbs: 'UNMAPPED · Schedule Leak Risk',
    priceChapterFa: 'خطر جاافتادگی کامل در متره `5D` و شبیه‌سازی `4D`',
    priceChapterEn: 'High Risk of Silent Omission from `5D` QTO & `4D` Rules',
    lodFa: 'باید در `BEP` و تنظیمات `IFC Export` به کلاس واقعی (`IfcWall/IfcCovering`) نگاشت شود',
    lodEn: 'Must re-classify to native IFC class before moving container to `Shared` gate',
    pyHint: 'proxies = model.by_type("IfcBuildingElementProxy") # fail gate if len > 0',
  },
];

export const ConstructionBimInfoLab: React.FC<ConstructionBimInfoLabProps> = ({
  langMode,
  defaultTab = 'bim_cde_iso19650',
  onOpenCalculatorMode,
  embeddedInWorkshop = false,
}) => {
  const [activeTab, setActiveTab] = useState<ConstructionBimInfoTab>(defaultTab);
  const [ws10Done, setWs10Done] = useState<boolean>(() =>
    computeFac10DashboardSnapshot().completedWorkshopIds.includes('ws_10_bim')
  );

  useEffect(() => {
    const sync = () => {
      setWs10Done(
        computeFac10DashboardSnapshot().completedWorkshopIds.includes('ws_10_bim')
      );
    };
    if (typeof window !== 'undefined') {
      window.addEventListener(FAC10_PROGRESS_EVENT, sync);
      return () => window.removeEventListener(FAC10_PROGRESS_EVENT, sync);
    }
    return undefined;
  }, []);

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  // ---------------- TAB 1: ISO 19650 CDE, MacLeamy & LOD ----------------
  const [cdeList, setCdeList] = useState<CdeContainerItem[]>(INITIAL_CDE_CONTAINERS);
  const [selectedCdeId, setSelectedCdeId] = useState<string>('c2');
  const [selectedLod, setSelectedLod] = useState<string>('350');
  const [macleamyPhasePct, setMacleamyPhasePct] = useState<number>(38);

  const selectedCde = cdeList.find((c) => c.id === selectedCdeId) || cdeList[0];
  const selectedLodSpec = LOD_SPECS.find((l) => l.lod === selectedLod) || LOD_SPECS[3];

  const canPublish =
    selectedCde.coordsAligned && selectedCde.noProxyErrors && selectedCde.bepNamed;

  const updateCdeFlag = (
    id: string,
    field: 'coordsAligned' | 'noProxyErrors' | 'bepNamed'
  ) => {
    setCdeList((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: !c[field] } : c))
    );
  };

  const transitionCdeGate = (id: string, nextGate: CdeGate) => {
    setCdeList((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        if (nextGate === 'Published' && !(c.coordsAligned && c.noProxyErrors && c.bepNamed)) {
          return c;
        }
        const suit =
          nextGate === 'WIP'
            ? 'S0 · Work In Progress'
            : nextGate === 'Shared'
            ? 'S2 · Suitable for Coordination'
            : nextGate === 'Published'
            ? 'A4 · Accepted for Construction'
            : 'Archive · Immutable Audit History';
        return {
          ...c,
          gate: nextGate,
          suitability: suit,
          rev: nextGate === 'Published' ? 'C01' : c.rev,
        };
      })
    );
  };

  const macleamyStats = useMemo(() => {
    const p = macleamyPhasePct / 100;
    const costOfChange = Math.round(8 + 92 * Math.pow(p, 2.2));
    const bimInfluence = Math.round(95 * Math.pow(1 - p, 1.35));
    const traditionalEffort = Math.round(18 + 75 * Math.exp(-Math.pow((p - 0.65) / 0.16, 2)));
    const bimEffort = Math.round(15 + 78 * Math.exp(-Math.pow((p - 0.35) / 0.15, 2)));
    return { costOfChange, bimInfluence, traditionalEffort, bimEffort };
  }, [macleamyPhasePct]);

  // ---------------- TAB 2: Clash Detection & 4D Timeline ----------------
  const [week4D, setWeek4D] = useState<number>(11);
  const [isPlaying4D, setIsPlaying4D] = useState<boolean>(false);
  const [fixHardClash, setFixHardClash] = useState<boolean>(false);
  const [fixSoftClash, setFixSoftClash] = useState<boolean>(false);
  const [fix4DCraneClash, setFix4DCraneClash] = useState<boolean>(false);
  const [bimBudgetUnits, setBimBudgetUnits] = useState<number>(45);

  useEffect(() => {
    if (!isPlaying4D) return;
    const timer = window.setInterval(() => {
      setWeek4D((w) => (w >= 16 ? 1 : w + 1));
    }, 850);
    return () => window.clearInterval(timer);
  }, [isPlaying4D]);

  const clashStats = useMemo(() => {
    const c1Cost = 34; // Duct vs Beam penetration
    const c2Cost = 18; // Valve clearance collision
    const c3Cost = 42; // 4D Crane vs Roof Truss
    const avoided =
      (fixHardClash ? c1Cost : 0) +
      (fixSoftClash ? c2Cost : 0) +
      (fix4DCraneClash ? c3Cost : 0);
    const remainingExposure =
      (!fixHardClash ? c1Cost : 0) +
      (!fixSoftClash ? c2Cost : 0) +
      (!fix4DCraneClash ? c3Cost : 0);
    const netSavings = avoided - bimBudgetUnits;
    const roi = bimBudgetUnits > 0 ? (netSavings / bimBudgetUnits) * 100 : 0;
    const resolvedCount =
      (fixHardClash ? 1 : 0) + (fixSoftClash ? 1 : 0) + (fix4DCraneClash ? 1 : 0);
    return {
      avoided,
      remainingExposure,
      netSavings,
      roi,
      resolvedCount,
    };
  }, [fixHardClash, fixSoftClash, fix4DCraneClash, bimBudgetUnits]);

  // ---------------- TAB 3: Workshop 10 5D QTO Audit ----------------
  const [auditFixes, setAuditFixes] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(WS10_AUDIT_ROWS.map((r) => [r.id, r.defaultFixActive]))
  );

  const toggleAuditFix = (id: string) => {
    setAuditFixes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const ws10Summary = useMemo(() => {
    let rawTotalCost = 0;
    let auditedTotalCost = 0;
    let trueReferenceCost = 0;

    const computedRows = WS10_AUDIT_ROWS.map((r) => {
      const active = !!auditFixes[r.id];
      const appliedCorrection = active ? r.correctionQty : 0;
      const currentQty = Number((r.rawBimQty + appliedCorrection).toFixed(2));
      const trueAuditedQty = Number((r.rawBimQty + r.correctionQty).toFixed(2));

      const rawCost = r.rawBimQty * r.unitRate;
      const currentCost = currentQty * r.unitRate;
      const trueCost = trueAuditedQty * r.unitRate;

      rawTotalCost += rawCost;
      auditedTotalCost += currentCost;
      trueReferenceCost += trueCost;

      const rawErrPct =
        trueAuditedQty > 0
          ? (Math.abs(r.rawBimQty - trueAuditedQty) / trueAuditedQty) * 100
          : 0;
      return {
        ...r,
        active,
        currentQty,
        trueAuditedQty,
        rawCost,
        currentCost,
        trueCost,
        rawErrPct,
      };
    });

    const netGapVsTrue = auditedTotalCost - trueReferenceCost;
    const rawVariancePct =
      trueReferenceCost > 0
        ? (Math.abs(rawTotalCost - trueReferenceCost) / trueReferenceCost) * 100
        : 0;

    return {
      computedRows,
      rawTotalCost,
      auditedTotalCost,
      trueReferenceCost,
      netGapVsTrue,
      rawVariancePct,
    };
  }, [auditFixes]);

  const exportWs10Csv = () => {
    const header = [
      'Item',
      'Unit',
      'Raw_BIM_Qty',
      'Audit_Fix_Applied',
      'Reconciled_Qty',
      'True_Audited_Qty',
      'Unit_Rate_Training',
      'Reconciled_Cost',
      'Trap_Note',
    ].join(',');
    const lines = ws10Summary.computedRows.map((r) =>
      [
        `"${r.itemEn}"`,
        r.unit,
        r.rawBimQty.toFixed(2),
        r.active ? 'YES' : 'NO',
        r.currentQty.toFixed(2),
        r.trueAuditedQty.toFixed(2),
        r.unitRate.toFixed(2),
        r.currentCost.toFixed(2),
        `"${r.trapTypeEn}"`,
      ].join(',')
    );
    lines.push(
      `TOTAL,,-, -, -, -, -,${ws10Summary.auditedTotalCost.toFixed(2)},"True Ref: ${ws10Summary.trueReferenceCost.toFixed(2)}"`
    );
    const blob = new Blob(['\ufeff' + header + '\n' + lines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fac10_ws10_bim_5d_reconciliation.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // ---------------- TAB 4: IFC Schema & Tools Matrix ----------------
  const [selectedIfcId, setSelectedIfcId] = useState<string>('ifc_beam');
  const selectedIfcNode =
    IFC_SCHEMA_NODES.find((n) => n.id === selectedIfcId) || IFC_SCHEMA_NODES[0];

  const tabs: { id: ConstructionBimInfoTab; labelFa: string; labelEn: string }[] = [
    {
      id: 'bim_cde_iso19650',
      labelFa: '۱. ISO 19650 CDE، مک‌لیمی و LOD',
      labelEn: '1. ISO 19650 CDE & LOD',
    },
    {
      id: 'bim_clash_4d',
      labelFa: '۲. تداخل‌سنجی و شبیه‌ساز ۴بعدی',
      labelEn: '2. Clash & 4D Sequence',
    },
    {
      id: 'bim_5d_audit_ws10',
      labelFa: '۳. کارگاه ۱۰: آشتی متره ۵بعدی',
      labelEn: '3. WS 10: 5D QTO Audit',
    },
    {
      id: 'bim_tools_matrix',
      labelFa: '۴. درخت IFC و ابزار آزاد/پولی',
      labelEn: '4. IFC Schema & Tools',
    },
  ];

  return (
    <div
      dir={langMode === 'en' ? 'ltr' : 'rtl'}
      className="uni-panel text-[#1A242D] dark:text-[#E6EDF3] p-4 sm:p-6 space-y-6"
    >
      {/* Header + Unified Segmented Navigation */}
      <div className="space-y-4 border-b uni-divider pb-5">
        <div className="space-y-1.5">
          <div className="uni-kicker flex flex-wrap items-center gap-x-2">
            <span className="uni-kicker-code" dir="ltr">ISO 19650 · 4D/5D</span>
            <span aria-hidden="true" className="opacity-50">·</span>
            <span className="font-semibold text-[#173B59] dark:text-[#64B5FF]">
              {embeddedInWorkshop
                ? t('میز کار کارگاه ۱۰ · BIM 4D/5D و آشتی مقادیر', 'Workshop 10 Workbench · 4D/5D BIM & QTO Audit')
                : t('آزمایشگاه BIM و مدیریت اطلاعات', 'BIM & Information Management Lab')}
            </span>
            <span aria-hidden="true" className="opacity-50">·</span>
            <span>{t('داده‌های آموزشی و فرضی کارگاه ۱۰', 'Hypothetical Workshop 10 Dataset')}</span>
          </div>
          <h4 className="uni-h2">
            {t(
              'محیط داده مشترک ISO 19650، تداخل‌سنجی 4D و آشتی مقادیر 5D',
              'ISO 19650 CDE Gatekeeper, 4D Clash Coordination & 5D QTO Auditor'
            )}
          </h4>
        </div>

        <UniversityTabBar
          tabs={tabs.map((tb) => ({
            id: tb.id,
            label: t(tb.labelFa, tb.labelEn),
          }))}
          activeId={activeTab}
          onChange={setActiveTab}
          ariaLabel={t('بخش‌های آزمایشگاه BIM', 'BIM lab sections')}
          isRtl={langMode !== 'en'}
          idPrefix="fac10-bim-tab"
        />
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: ISO 19650 CDE + MacLeamy Curve + LOD 100–500 Inspector        */}
      {/* ==================================================================== */}
      {activeTab === 'bim_cde_iso19650' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left: CDE Gates Controller */}
            <div className="lg:col-span-7 uni-inset p-4 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-[#173B59] dark:text-white">
                  <FolderGit2 className="w-4 h-4 text-[#007AFF]" />
                  <span>{t('دروازه‌های کانتینر ISO 19650 CDE', 'ISO 19650 CDE Container Lifecycle')}</span>
                </div>
                <span className="text-xs text-[#647783] dark:text-[#94A8B6] font-mono-tabular">
                  {cdeList.filter((c) => c.gate === 'Published').length} / {cdeList.length}{' '}
                  {t('منتشرشده', 'Published')}
                </span>
              </div>

              <div className="space-y-2">
                {cdeList.map((item) => {
                  const isSel = item.id === selectedCde.id;
                  return (
                    <button
 key={item.id}
 type="button"
 onClick={() => setSelectedCdeId(item.id)}
 className={`w-full text-start p-3 rounded-lg border transition-colors cursor-pointer ${
 isSel
 ? 'border-indigo-500 bg-white dark:bg-slate-900'
 : 'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 hover:border-slate-300'
 }`}
 >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                          {item.code}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                          {item.gate === 'Published' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          ) : item.gate === 'Shared' ? (
                            <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          ) : item.gate === 'WIP' ? (
                            <Wrench className="w-3.5 h-3.5 text-slate-500" />
                          ) : (
                            <Box className="w-3.5 h-3.5 text-slate-500" />
                          )}
                          <span>{item.gate}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{item.rev}</span>
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                        {t(item.titleFa, item.titleEn)} — <span className="text-slate-500">{item.suitability}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Quality Gate Checklists & Transition Buttons */}
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t('کنترل‌های اجباری پیش از ارتقا به وضعیت Published (A4)', 'Mandatory Gate Checks Prior to Published (A4)')}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    {
                      key: 'coordsAligned' as const,
                      val: selectedCde.coordsAligned,
                      fa: 'هم‌ترازی مختصات مشترک',
                      en: 'Shared Coords Aligned',
                    },
                    {
                      key: 'noProxyErrors' as const,
                      val: selectedCde.noProxyErrors,
                      fa: 'صفر بودن المان IfcProxy',
                      en: 'Zero IfcProxy Leaks',
                    },
                    {
                      key: 'bepNamed' as const,
                      val: selectedCde.bepNamed,
                      fa: 'نام‌گذاری منطبق با BEP',
                      en: 'BEP Naming Compliant',
                    },
                  ].map((chk) => (
                    <button
 key={chk.key}
 type="button"
 onClick={() => updateCdeFlag(selectedCde.id, chk.key)}
 className={`flex items-center gap-2 px-2.5 py-2 rounded-md border text-xs text-start cursor-pointer transition-colors ${
 chk.val
 ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
 : 'border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300'
 }`}
 >
                      {chk.val ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                      )}
                      <span>{t(chk.fa, chk.en)}</span>
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap gap-1.5">
                    {(['WIP', 'Shared', 'Published', 'Archived'] as CdeGate[]).map((g) => {
                      const locked = g === 'Published' && !canPublish;
                      const current = selectedCde.gate === g;
                      return (
                        <button
 key={g}
 type="button"
 disabled={locked}
 onClick={() => transitionCdeGate(selectedCde.id, g)}
 className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
 current
 ? 'bg-indigo-600 text-white'
 : locked
 ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
 : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer'
 }`}
 >
                          {g}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-xs font-medium">
                    {selectedCde.gate === 'Published' ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {t('مجاز برای ساخت کارگاهی', 'Build Authorized')}
                      </span>
                    ) : !canPublish ? (
                      <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-400">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        {t('قفل: ابتدا ۳ چک‌لیست بالا را پاس کنید', 'Blocked: Pass all 3 gate checks first')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                        <Clock className="w-3.5 h-3.5" />
                        {t('تنها هماهنگی؛ غیرمجاز برای بتن‌ریزی', 'Coordination Only; No Field Build')}
                      </span>
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: MacLeamy Curve SVG + Phase Slider */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 flex flex-col justify-between space-y-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm font-bold">
                  <span>{t('منحنی مک‌لیمی (MacLeamy Curve)', 'MacLeamy Effort-Shift Curve')}</span>
                  <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400 tabular-nums">
                    Phase: {macleamyPhasePct}%
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t(
                    'جابه‌جایی تلاش تیم به چپ (LOD 350) پیش از اوج‌گیری هزینه تغییرات در کارگاه',
                    'Shifting coordination effort earlier (`LOD 350`) before field change costs spike'
                  )}
                </p>
              </div>

              <div dir="ltr" className="w-full">
                <svg viewBox="0 0 360 190" className="w-full h-44 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                  {/* Grid */}
                  <line x1="34" y1="20" x2="34" y2="160" stroke="#94a3b8" strokeWidth="1" />
                  <line x1="34" y1="160" x2="340" y2="160" stroke="#94a3b8" strokeWidth="1" />
                  <line x1="34" y1="90" x2="340" y2="90" stroke="#e2e8f0" strokeDasharray="3 3" strokeWidth="1" />

                  {/* Ability to Impact Cost (falling) */}
                  <path
                    d="M 38 30 Q 150 40, 332 148"
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="2.2"
                  />
                  {/* Cost of Design Changes (rising) */}
                  <path
                    d="M 38 148 Q 210 142, 332 28"
                    fill="none"
                    stroke="#dc2626"
                    strokeWidth="2.2"
                  />
                  {/* Traditional CAD Effort (late peak) */}
                  <path
                    d="M 38 148 C 140 145, 200 45, 240 42 C 275 40, 305 130, 332 148"
                    fill="none"
                    stroke="#64748b"
                    strokeDasharray="4 3"
                    strokeWidth="2"
                  />
                  {/* BIM Effort (early peak) */}
                  <path
                    d="M 38 145 C 85 115, 115 38, 145 38 C 185 38, 235 132, 332 150"
                    fill="none"
                    stroke="#4f46e5"
                    strokeWidth="2.5"
                  />

                  {/* Scrubber Marker */}
                  {(() => {
                    const xPos = 38 + (macleamyPhasePct / 100) * 294;
                    return (
                      <g>
                        <line x1={xPos} y1="18" x2={xPos} y2="160" stroke="#0f172a" strokeWidth="1.2" strokeDasharray="2 2" />
                        <circle cx={xPos} cy={160 - macleamyStats.costOfChange * 1.25} r="4" fill="#dc2626" />
                        <circle cx={xPos} cy={160 - macleamyStats.bimEffort * 1.25} r="4" fill="#4f46e5" />
                      </g>
                    );
                  })()}

                  <text x="42" y="175" fontSize="9" fill="#64748b">Concept</text>
                  <text x="122" y="175" fontSize="9" fill="#4f46e5" fontWeight="700">LOD 350</text>
                  <text x="215" y="175" fontSize="9" fill="#64748b">Tender/CD</text>
                  <text x="292" y="175" fontSize="9" fill="#dc2626">Site Build</text>
                </svg>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  {t('فاز پروژه (اسلایدر زمان)', 'Project Lifecycle Stage')}:{' '}
                  <span className="font-mono font-bold tabular-nums">{macleamyPhasePct}%</span>
                </label>
                <input
                  type="range"
                  min={5}
                  max={95}
                  value={macleamyPhasePct}
                  onChange={(e) => setMacleamyPhasePct(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
                <div className="grid grid-cols-3 gap-2 text-center pt-1">
                  <div className="p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500">{t('قدرت اثرگذاری', 'Cost Influence')}</div>
                    <div className="text-sm font-bold text-sky-700 dark:text-sky-400 tabular-nums">
                      {macleamyStats.bimInfluence}%
                    </div>
                  </div>
                  <div className="p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500">{t('هزینه تغییر', 'Change Cost')}</div>
                    <div className="text-sm font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                      {macleamyStats.costOfChange}x
                    </div>
                  </div>
                  <div className="p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500">{t('تلاش BIM', 'BIM Effort')}</div>
                    <div className="text-sm font-bold text-indigo-700 dark:text-indigo-400 tabular-nums">
                      {macleamyStats.bimEffort}%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* LOD 100-500 Comparison Strip */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>{t('مقایسه‌گر سطوح توسعه مدل (BIMForum LOD 100–500)', 'Interactive LOD 100–500 Precision Matrix')}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {LOD_SPECS.map((sp) => (
                  <button
 key={sp.lod}
 type="button"
 onClick={() => setSelectedLod(sp.lod)}
 className={`px-3 py-1 rounded-md text-xs font-mono font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
 selectedLod === sp.lod
 ? 'bg-indigo-600 text-white'
 : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
 }`}
 >
                    LOD {sp.lod}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">
                  {t('فاز و کارکرد اصلی', 'Target Phase & Usage')} · LOD {selectedLodSpec.lod}
                </div>
                <div className="text-sm font-bold">{t(selectedLodSpec.phaseFa, selectedLodSpec.phaseEn)}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{t(selectedLodSpec.useFa, selectedLodSpec.useEn)}</p>
              </div>
              <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="text-xs font-semibold text-slate-500">{t('وضعیت تیر بتنی', 'Concrete Beam Detail')}</div>
                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                  {t(selectedLodSpec.beamFa, selectedLodSpec.beamEn)}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="text-xs font-semibold text-slate-500">{t('وضعیت داکت و لوله تأسیسات', 'MEP Duct/Pipe Detail')}</div>
                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                  {t(selectedLodSpec.mepFa, selectedLodSpec.mepEn)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: Multi-Trade Clash & 4D Timeline Simulator                      */}
      {/* ==================================================================== */}
      {activeTab === 'bim_clash_4d' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Interactive SVG 4D Section & Clash Viewport */}
            <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>{t('شبیه‌ساز پیشرفت ۴بعدی و نقاط تداخل', '4D Build Timeline & Clash Section')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
 type="button"
 onClick={() => setIsPlaying4D((p) => !p)}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-indigo-600 text-white text-xs font-medium cursor-pointer hover:bg-indigo-700 whitespace-nowrap shrink-0"
 >
                    {isPlaying4D ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlaying4D ? t('توقف', 'Pause') : t('پخش ۴بعدی', 'Play 4D')}</span>
                  </button>
                  <button
 type="button"
 onClick={() => {
 setIsPlaying4D(false);
 setWeek4D(1);
 }}
 className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
 >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t('ریست', 'Reset')}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span>{t('هفته اجرایی (WBS ↔ CPM)', 'Construction Schedule Week')}:</span>
                  <span className="font-mono font-bold text-indigo-700 dark:text-indigo-400 tabular-nums">
                    Week {week4D} / 16 —{' '}
                    {week4D <= 4
                      ? t('فونداسیون و ستون‌ها', 'Foundations & Columns')
                      : week4D <= 8
                      ? t('تیرهای بتنی و دال سقف', 'Concrete Girders & Slab')
                      : week4D <= 12
                      ? t('نصب کانال تهویه و لوله‌کشی', 'MEP Ducts & Valves')
                      : t('جرثقیل برجی و خرپای بام', 'Crane Lift & Roof Truss')}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={16}
                  value={week4D}
                  onChange={(e) => setWeek4D(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div dir="ltr" className="w-full">
                <svg viewBox="0 0 460 225" className="w-full h-56 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                  {/* Ground Slab */}
                  <rect x="25" y="190" width="410" height="14" fill="#cbd5e1" stroke="#64748b" />
                  {/* Columns (Weeks 2+) */}
                  {week4D >= 2 && (
                    <g>
                      <rect x="45" y="65" width="22" height="125" fill="#94a3b8" stroke="#475569" />
                      <rect x="375" y="65" width="22" height="125" fill="#94a3b8" stroke="#475569" />
                    </g>
                  )}
                  {/* Concrete Transfer Girder & Slab (Weeks 5+) */}
                  {week4D >= 5 && (
                    <g>
                      <rect x="45" y="55" width="352" height="22" fill="#64748b" stroke="#334155" />
                      {/* Girder Hanging Web */}
                      <rect x="135" y="77" width="170" height="26" fill="#64748b" stroke="#334155" />
                      {fixHardClash && (
                        <rect
                          x="195"
                          y="79"
                          width="54"
                          height="20"
                          rx="3"
                          fill="#f8fafc"
                          stroke="#059669"
                          strokeWidth="1.5"
                        />
                      )}
                      <text x="220" y="70" fontSize="9" fill="#ffffff" textAnchor="middle">
                        Concrete Girder (Fixed Structure)
                      </text>
                    </g>
                  )}

                  {/* Shoring Props (Weeks 5-8 only) */}
                  {week4D >= 5 && week4D <= 8 && (
                    <g stroke="#007AFF" strokeWidth="2" strokeDasharray="3 2">
                      <line x1="160" y1="104" x2="160" y2="190" />
                      <line x1="280" y1="104" x2="280" y2="190" />
                      <text x="220" y="148" fontSize="9" fill="#0066D6" textAnchor="middle">
                        Temp Shoring Props (W5–W8)
                      </text>
                    </g>
                  )}

                  {/* MEP Supply Duct (Weeks 9+) */}
                  {week4D >= 9 && (
                    <g>
                      {!fixHardClash ? (
                        <g>
                          <rect x="85" y="82" width="245" height="18" fill="#0ea5e9" fillOpacity="0.65" stroke="#0369a1" />
                          <circle cx="152" cy="91" r="14" fill="none" stroke="#dc2626" strokeWidth="2.5" />
                          <text x="152" y="116" fontSize="9" fill="#dc2626" fontWeight="700" textAnchor="middle">
                            HARD CLASH (CL-01)
                          </text>
                        </g>
                      ) : (
                        <g>
                          <rect x="85" y="109" width="245" height="14" fill="#10b981" fillOpacity="0.7" stroke="#047857" />
                          <text x="208" y="119" fontSize="8.5" fill="#064e3b" fontWeight="700" textAnchor="middle">
                            Duct Rerouted Clean (CL-01 Resolved)
                          </text>
                        </g>
                      )}
                    </g>
                  )}

                  {/* Door & Chilled Valve Soft Clearance (Weeks 10+) */}
                  {week4D >= 10 && (
                    <g>
                      <rect x="315" y="135" width="38" height="55" fill="#e2e8f0" stroke="#475569" />
                      <rect
                        x={fixSoftClash ? 286 : 318}
                        y="148"
                        width="14"
                        height="14"
                        fill={fixSoftClash ? '#10b981' : '#007AFF'}
                        stroke={fixSoftClash ? '#047857' : '#0066D6'}
                      />
                      <text
                        x={fixSoftClash ? 265 : 334}
                        y="178"
                        fontSize="8"
                        fill={fixSoftClash ? '#047857' : '#0066D6'}
                        fontWeight="700"
                        textAnchor="middle"
                      >
                        {fixSoftClash ? 'Valve Cleared' : 'SOFT CLASH'}
                      </text>
                    </g>
                  )}

                  {/* Tower Crane Jib & Roof Truss (Weeks 13+) */}
                  {week4D >= 13 && (
                    <g>
                      <line x1="20" y1="22" x2="290" y2="22" stroke="#0284c7" strokeWidth="3" />
                      <line x1="20" y1="22" x2="20" y2="190" stroke="#0284c7" strokeWidth="2.5" />
                      <polygon
                        points="190,48 270,28 350,48"
                        fill={fix4DCraneClash ? '#bbf7d0' : '#fecaca'}
                        stroke={fix4DCraneClash ? '#047857' : '#dc2626'}
                        strokeWidth="1.5"
                      />
                      <text
                        x="270"
                        y="44"
                        fontSize="8.5"
                        fill={fix4DCraneClash ? '#065f46' : '#991b1b'}
                        fontWeight="700"
                        textAnchor="middle"
                      >
                        {fix4DCraneClash ? '4D Sequenced Safe' : '4D CRANE CLASH'}
                      </text>
                    </g>
                  )}
                </svg>
              </div>
            </div>

            {/* Right: Clash Matrix Resolution & BIM ROI Control */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="text-sm font-bold">
                  {t('ماتریس تصمیم‌گیری و حل تداخل‌ها (BCF Log)', 'Interactive BCF Clash Resolution Matrix')}
                </div>

                {[
                  {
                    id: 'c1',
                    active: fixHardClash,
                    toggle: () => setFixHardClash((v) => !v),
                    code: 'CL-01 · Hard Clash',
                    titleFa: 'برخورد کانال تهویه با جان تیر بتنی (خسارت تخریب: 34 واحد)',
                    titleEn: 'HVAC duct piercing concrete girder (Field rework: 34 units)',
                    fixFa: 'تبدیل به داکت کم‌ارتفاع و رد از زیر تیر',
                    fixEn: 'Reroute flat-wide duct below soffit',
                  },
                  {
                    id: 'c2',
                    active: fixSoftClash,
                    toggle: () => setFixSoftClash((v) => !v),
                    code: 'CL-02 · Soft Clearance',
                    titleFa: 'قرارگیری شیر فلکه در حریم بازشدن درب (خسارت: 18 واحد)',
                    titleEn: 'Valve blocking 600mm door maintenance arc (Cost: 18 units)',
                    fixFa: 'جابه‌جایی شیر به منطقه سرویس مجاز',
                    fixEn: 'Shift valve assembly to service zone',
                  },
                  {
                    id: 'c3',
                    active: fix4DCraneClash,
                    toggle: () => setFix4DCraneClash((v) => !v),
                    code: 'CL-03 · 4D Spatial',
                    titleFa: 'برخورد بازوی تاورکرین با خرپای بام در هفته ۱۳ (خسارت: 42 واحد)',
                    titleEn: 'Crane jib swing hitting roof truss on Week 13 (Cost: 42 units)',
                    fixFa: 'توالی جدید نصب خرپا قبل از جمع‌آوری کرین',
                    fixEn: 'Resequence truss hoisting before crane tie-back',
                  },
                ].map((cl) => (
                  <div
                    key={cl.id}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-bold text-slate-700 dark:text-slate-200">{cl.code}</span>
                      <span className="inline-flex items-center gap-1 font-semibold">
                        {cl.active ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {t('بسته‌شده', 'Resolved')}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-400">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {t('باز / بحرانی', 'Open Clash')}
                          </span>
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{t(cl.titleFa, cl.titleEn)}</p>
                    <button
 type="button"
 onClick={cl.toggle}
 className={`w-full py-1.5 px-3 rounded-md text-xs font-medium cursor-pointer transition-colors ${
 cl.active
 ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
 : 'bg-indigo-600 text-white hover:bg-indigo-700'
 }`}
 >
                      {cl.active
                        ? t('لغو اصلاح و مشاهده برخورد', 'Revert to Unresolved Clash')
                        : t(`اعمال راه‌حل: ${cl.fixFa}`, `Apply Fix: ${cl.fixEn}`)}
                    </button>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span>{t('بودجه هماهنگی BIM:', 'BIM Coordination Budget:')}</span>
                  <span className="font-mono font-bold tabular-nums">{bimBudgetUnits} units</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={80}
                  step={5}
                  value={bimBudgetUnits}
                  onChange={(e) => setBimBudgetUnits(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
                <div className="grid grid-cols-3 gap-2 text-center pt-1">
                  <div className="p-2 rounded bg-slate-50 dark:bg-slate-950/60">
                    <div className="text-[11px] text-slate-500">{t('خسارت اجتناب‌شده', 'Avoided Rework')}</div>
                    <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {clashStats.avoided}
                    </div>
                  </div>
                  <div className="p-2 rounded bg-slate-50 dark:bg-slate-950/60">
                    <div className="text-[11px] text-slate-500">{t('سود خالص', 'Net Benefit')}</div>
                    <div
                      className={`text-sm font-bold tabular-nums ${
                        clashStats.netSavings >= 0
                          ? 'text-indigo-700 dark:text-indigo-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {clashStats.netSavings >= 0 ? '+' : ''}
                      {clashStats.netSavings}
                    </div>
                  </div>
                  <div className="p-2 rounded bg-slate-50 dark:bg-slate-950/60">
                    <div className="text-[11px] text-slate-500">{t('نرخ ROI', 'BIM ROI %')}</div>
                    <div className="text-sm font-bold tabular-nums">{clashStats.roi.toFixed(0)}%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: Workshop 10 — 5D BIM vs. Manual Price-List QTO Audit          */}
      {/* ==================================================================== */}
      {activeTab === 'bim_5d_audit_ws10' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold">
                <ClipboardCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>
                  {t(
                    'کارگاه ۱۰ (`ws_10_bim`): کاربرگ آشتی مقادیر 5D BIM در برابر متره دستی',
                    'Workshop 10 (`ws_10_bim`): Interactive 5D BIM vs. Manual BoQ Reconciliation'
                  )}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t(
                  'تیک هر ردیف را تغییر دهید تا ببینید اتکای کور به خروجی خام مدل چه میزان خطای مالی و خطای متره ایجاد می‌کند.',
                  'Toggle each audit rule on/off to see how blind 5D extraction distorts concrete overlaps, formwork, and rebar tonnage.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
 type="button"
 onClick={() => {
 const next = toggleFac10WorkshopDone('ws_10_bim');
 setWs10Done(next.includes('ws_10_bim'));
 }}
 className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap ${
 ws10Done
 ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
 : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
 }`}
 >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{ws10Done ? t('کارگاه ۱۰ ثبت شد', 'WS-10 Marked Done') : t('ثبت تکمیل کارگاه ۱۰', 'Mark WS-10 Done')}</span>
              </button>
              {onOpenCalculatorMode && (
                <button
 type="button"
 onClick={() => onOpenCalculatorMode('takeoff_concrete')}
 className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-indigo-300 dark:border-indigo-700 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 cursor-pointer whitespace-nowrap"
 >
                  <Calculator className="w-3.5 h-3.5" />
                  <span>{t('آزمایشگاه متره ساخت', 'Take-Off Lab')}</span>
                </button>
              )}
              <button
 type="button"
 onClick={exportWs10Csv}
 className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 dark:bg-indigo-600 text-white text-xs font-medium hover:bg-slate-800 dark:hover:bg-indigo-700 cursor-pointer whitespace-nowrap shrink-0"
 >
                <Download className="w-3.5 h-3.5" />
                <span>{t('دانلود کارگاه ۱۰ (CSV)', 'Download WS-10 Audit CSV')}</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs text-start border-collapse">
              <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200">
                <tr>
                  <th className="p-3 text-start">{t('قلم کارگاه', 'BoQ Work Item')}</th>
                  <th className="p-3 text-center">{t('واحد', 'Unit')}</th>
                  <th className="p-3 text-end">{t('خروجی خام مدل', 'Raw 5D Export')}</th>
                  <th className="p-3 text-center">{t('اعمال ممیزی', 'Audit Fix')}</th>
                  <th className="p-3 text-end">{t('مقدار آشتی‌شده', 'Audited Qty')}</th>
                  <th className="p-3 text-end">{t('مبلغ (واحد فرضی)', 'Cost (Training)')}</th>
                  <th className="p-3 text-start">{t('توضیح فنی مغایرت', 'QS Audit Finding')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
                {ws10Summary.computedRows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-3 font-medium">
                      <div>{t(row.itemFa, row.itemEn)}</div>
                      <div className="text-[11px] text-slate-500">{t(row.trapTypeFa, row.trapTypeEn)}</div>
                    </td>
                    <td className="p-3 text-center font-mono">{row.unit}</td>
                    <td className="p-3 text-end font-mono tabular-nums">{row.rawBimQty.toFixed(1)}</td>
                    <td className="p-3 text-center">
                      {row.correctionQty === 0 ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {t('سالم', 'Clean')}
                        </span>
                      ) : (
                        <button
 type="button"
 onClick={() => toggleAuditFix(row.id)}
 className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer whitespace-nowrap ${
 row.active
 ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
 : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
 }`}
 >
                          {row.active
                            ? t('اصلاح اعمال‌شده', 'Reconciled')
                            : t('خام (نیازمند اصلاح)', 'Raw (Fix Off)')}
                        </button>
                      )}
                    </td>
                    <td className="p-3 text-end font-mono font-bold tabular-nums">
                      {row.currentQty.toFixed(2)}
                    </td>
                    <td className="p-3 text-end font-mono tabular-nums">
                      {row.currentCost.toFixed(1)}
                    </td>
                    <td className="p-3 text-slate-600 dark:text-slate-300 max-w-xs">
                      {t(row.ruleFa, row.ruleEn)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
              <div className="text-xs text-slate-500">{t('جمع خام مدل 5D', 'Raw BIM Export Total')}</div>
              <div className="text-lg font-bold font-mono tabular-nums">
                {ws10Summary.rawTotalCost.toFixed(1)} units
              </div>
            </div>
            <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
              <div className="text-xs text-slate-500">{t('جمع فعلی جدول', 'Current Audited Total')}</div>
              <div className="text-lg font-bold font-mono text-indigo-700 dark:text-indigo-400 tabular-nums">
                {ws10Summary.auditedTotalCost.toFixed(1)} units
              </div>
            </div>
            <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
              <div className="text-xs text-slate-500">{t('مبنای صحیح آشتی‌شده', 'True Reconciled Target')}</div>
              <div className="text-lg font-bold font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
                {ws10Summary.trueReferenceCost.toFixed(1)} units
              </div>
            </div>
            <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
              <div className="text-xs text-slate-500">{t('خطای خام اولیه', 'Un-Audited Error Rate')}</div>
              <div className="flex items-center gap-1.5 text-lg font-bold font-mono text-rose-700 dark:text-rose-400 tabular-nums">
                <AlertTriangle className="w-4 h-4" />
                <span>{ws10Summary.rawVariancePct.toFixed(1)}%</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: OpenBIM IFC Tree & Free vs. Commercial Software Stack          */}
      {/* ==================================================================== */}
      {activeTab === 'bim_tools_matrix' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold pb-1">
                <FileCode2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>{t('ساختار درختی OpenBIM (IFC 4 / 4.3)', 'OpenBIM IFC Entity Selector')}</span>
              </div>
              {IFC_SCHEMA_NODES.map((node) => (
                <button
 key={node.id}
 type="button"
 onClick={() => setSelectedIfcId(node.id)}
 className={`w-full text-start p-3 rounded-lg border transition-colors cursor-pointer ${
 selectedIfcId === node.id
 ? 'border-indigo-500 bg-white dark:bg-slate-900'
 : 'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 hover:border-slate-300'
 }`}
 >
                  <div className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-300">
                    {node.entity}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{node.wbs}</div>
                </button>
              ))}
            </div>

            <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-bold text-indigo-700 dark:text-indigo-400">
                    {selectedIfcNode.entity}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>{selectedIfcNode.wbs}</span>
                </div>
                <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="text-xs font-semibold text-slate-500">
                    {t('اتصال به فهرست‌بها / WBS', 'Price List & Schedule Alignment')}
                  </div>
                  <div className="text-sm font-bold">
                    {t(selectedIfcNode.priceChapterFa, selectedIfcNode.priceChapterEn)}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {t(selectedIfcNode.lodFa, selectedIfcNode.lodEn)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-900 text-slate-100 space-y-1" dir="ltr">
                  <div className="text-[11px] text-slate-400">
                    IfcOpenShell (Python Free Audit Pattern)
                  </div>
                  <code className="block font-mono text-xs text-emerald-300 break-all">
                    {selectedIfcNode.pyHint}
                  </code>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2">
                <div className="text-xs font-bold">
                  {t('اکوسیستم ابزارهای تجاری در برابر جایگزین‌های آزاد و رایگان', 'Paid vs. Free / OpenBIM Software Stack')}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-950/60">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      {t('پولی / تجاری (یا لایسنس دانشجویی)', 'Commercial / Student License')}
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 mt-1">
                      Autodesk Revit + Navisworks Manage + ACC (Docs/CDE) + Solibri Model Checker
                    </p>
                  </div>
                  <div className="p-2.5 rounded bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900">
                    <div className="font-semibold text-emerald-800 dark:text-emerald-300">
                      {t('رایگان و متن‌باز (OpenBIM FOSS)', 'Free & Open-Source Alternatives')}
                    </div>
                    <p className="text-emerald-900/80 dark:text-emerald-200/80 mt-1">
                      Bonsai (BlenderBIM) · IfcOpenShell (Python) · BIMcollab Zoom Free · FreeCAD · Speckle Community
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer Link to Calculator #26 */}
      {onOpenCalculatorMode && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {t(
              'برای متره دقیق بتن و آرماتور اسکلت جهت راستی‌آزمایی کارگاه ۱۰ به آزمایشگاه محاسباتی ساخت بروید.',
              'Launch the Construction Concrete & Rebar calculator to double-check manual Workshop 10 take-offs.'
            )}
          </span>
          <button
 type="button"
 onClick={() => onOpenCalculatorMode('takeoff_concrete')}
 className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-900/50 cursor-pointer whitespace-nowrap shrink-0"
 >
            <Calculator className="w-3.5 h-3.5" />
            <span>{t('بازکردن آزمایشگاه متره بتن و میلگرد', 'Open Take-Off Lab')}</span>
          </button>
        </div>
      )}
    </div>
  );
};
