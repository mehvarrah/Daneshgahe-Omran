import React, { useMemo, useState } from 'react';
import {
  Building2,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Download,
  HardHat,
  Layers,
  ShieldCheck,
  Truck,
  Wrench,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  computeFac10DashboardSnapshot,
  toggleFac10WorkshopDone,
} from '../../lib/construction/fac10_progress';
import type { ConstructionModeId } from '../../lib/construction/construction_calculator';
import {
  solveConcretePourPhysics,
  solveFleetBalance,
} from '../../lib/construction/fac10_engineering_solvers';

export type ConstructionSiteTab =
  | 'site_layout_fleet'
  | 'site_methods_pub55'
  | 'site_workshop9_lean'
  | 'site_commissioning_handover';

interface ConstructionSiteExecutionLabProps {
  langMode: LangMode;
  defaultTab?: ConstructionSiteTab;
  onOpenCalculatorMode?: (mode?: ConstructionModeId) => void;
  embeddedInWorkshop?: boolean;
}

type SiteZoneId = 'crane' | 'rebar' | 'excavation' | 'gate' | 'office';

interface SiteZoneInfo {
  id: SiteZoneId;
  titleFa: string;
  titleEn: string;
  ruleFa: string;
  ruleEn: string;
  trapFa: string;
  trapEn: string;
}

const SITE_ZONES: SiteZoneInfo[] = [
  {
    id: 'crane',
    titleFa: 'تاورکرین مرکزی و دایره باربری',
    titleEn: 'Tower Crane Mast & Jib Envelope',
    ruleFa: 'پوشش کامل هسته سازه و حیاط آرماتور؛ کنترل ظرفیت نوک بازو (`Tip Load`) و پرهیز از عبور بار از روی پیاده‌رو عمومی.',
    ruleEn: 'Covers structural footprint and rebar laydown; verify tip-load capacity and prohibit swinging suspended loads over public sidewalks.',
    trapFa: 'نصب پایه جرثقیل نزدیک لبه گودبرداری ناپایدار بدون شمع‌بندی مجزا.',
    trapEn: 'Placing mast footings too close to unshored excavation crests.',
  },
  {
    id: 'rebar',
    titleFa: 'حیاط خم‌کاری و انبار آرماتور',
    titleEn: 'Rebar Cut/Bend Yard & Steel Laydown',
    ruleFa: 'باید ۱۰۰٪ درون شعاع ایمن تاورکرین و روی پالت‌های چوبی بدون تماس با گل و رطوبت قرار گیرد تا از حمل مضاعف (`Double Handling`) جلوگیری شود.',
    ruleEn: 'Locate fully inside crane radius on raised dunnage timbers above mud to eliminate double handling and bar corrosion.',
    trapFa: 'دپو کردن میلگرد بیرون از شعاع قلاب جرثقیل یا روی مسیر تردد کمپرسی.',
    trapEn: 'Stacking steel beyond crane reach or obstructing truck turning paths.',
  },
  {
    id: 'excavation',
    titleFa: 'زون گودبرداری، رمپ و پایدارسازی',
    titleEn: 'Excavation Pit, Haul Ramp & Shoring',
    ruleFa: 'حفظ حریم ۱.۵ تا ۲ متری بارگذاری در بالای تاج گود، زهکشی آب سطحی پیش از بارش و نصب گاردریل ایمنی مبحث ۱۲.',
    ruleEn: 'Enforce crest surcharge setbacks (`1.5–2.0 m`), surface drainage cutoffs, and perimeter guardrails per National Code 12.',
    trapFa: 'چیدن پالت آجر یا پارک میکسر سنگین دقیقاً لب پرتگاه گود!',
    trapEn: 'Parking concrete mixers or stacking bricks directly on top of the shored bank.',
  },
  {
    id: 'gate',
    titleFa: 'دروازه ورود مصالح و جاده کارگاهی',
    titleEn: 'Haul Gate, Wheel-Wash & Traffic Loop',
    ruleFa: 'جریان یک‌طرفه ورودی–خروجی برای پرهیز از دنده‌عقب پرخطر تراک‌میکسرها همراه حوضچه شست‌وشوی چرخ پیش از خروج به خیابان شهری.',
    ruleEn: 'One-way drive-through truck loop minimizing blind reversing, equipped with mud-control wheel wash at city street exits.',
    trapFa: 'تلاقی مسیر رفت‌وآمد کارگران با خط حرکت کمپرسی‌های سنگین.',
    trapEn: 'Crossing heavy dump-truck corridors directly across pedestrian worker walkways.',
  },
  {
    id: 'office',
    titleFa: 'دفتر کارگاه، کمک‌های اولیه و انبار سرپوشیده',
    titleEn: 'Site Office, First-Aid & Enclosed Store',
    ruleFa: 'استقرار در دید ورودی جهت کنترل ورود/خروج و دور از سر و صدای مستقیم خط برش و زون سقوط اشیا.',
    ruleEn: 'Positioned near gate for access control outside crane drop zones and heavy fabrication noise.',
    trapFa: 'قرار دادن کانکس‌ها در زیر مسیر سقوط احتمالی قلاب تاورکرین.',
    trapEn: 'Siting office containers directly beneath active crane hoist corridors.',
  },
];

type Pub55Trade = 'earth' | 'concrete' | 'steel';

interface HoldPointItem {
  id: string;
  trade: Pub55Trade;
  gateType: 'Hold' | 'Witness';
  titleFa: string;
  titleEn: string;
  clauseNoteFa: string;
  clauseNoteEn: string;
}

const PUB55_HOLD_POINTS: HoldPointItem[] = [
  {
    id: 'hp_earth_1',
    trade: 'earth',
    gateType: 'Hold',
    titleFa: 'تایید تراز کف گود و آزمایش بستر پی پیش از بتن مگر',
    titleEn: 'Foundation Subgrade Elevation & Bearing Verification Before Blinding',
    clauseNoteFa: 'نشریه ۵۵ ویرایش ۳ (جلد عملیات خاکی) — جلوگیری از ریختن بتن مگر روی خاک دست‌خورده یا آب‌گرفته.',
    clauseNoteEn: 'Pub. 55 Rev. 3 Earthwork Volume — blocks blinding concrete over disturbed or flooded subgrade.',
  },
  {
    id: 'hp_earth_2',
    trade: 'earth',
    gateType: 'Hold',
    titleFa: 'کنترل ضخامت لایه (`<= 25 cm`) و تراکم نسبی (`RC`) در هر لایه خاک‌ریزی',
    titleEn: 'Compacted Lift Thickness (`<= 25 cm`) & Relative Density Test Per Lift',
    clauseNoteFa: 'پیش از ریختن لایه بعدی باید نتیجه پروکتور/مخروط ماسه همان لایه تایید شود تا نشست پنهان رخ ندهد.',
    clauseNoteEn: 'Requires passing field density testing before placing subsequent lifts.',
  },
  {
    id: 'hp_conc_1',
    trade: 'concrete',
    gateType: 'Hold',
    titleFa: 'نقطه توقف پیش از بتن‌ریزی (`Pre-Pour`): اسپیسر پوشش، طول وصله و جک‌ها',
    titleEn: 'Pre-Pour Hold Point: Cover Spacers, Lap Splices & Shoring Tightness',
    clauseNoteFa: 'ممنوعیت استفاده از تکه آجر/سنگ به عنوان اسپیسر و کنترل تمیزی کف قالب پیش از صدور مجوز بتن‌ریزی.',
    clauseNoteEn: 'Prohibits brick scraps as spacers; confirms clean forms and braced props prior to pour clearance.',
  },
  {
    id: 'hp_conc_2',
    trade: 'concrete',
    gateType: 'Witness',
    titleFa: 'آزمایش اسلامپ، دما و نمونه‌گیری مکعبی/استوانه‌ای کارگاه حین تخلیه',
    titleEn: 'Fresh Concrete Slump, Temperature & Companion Cylinder Casting',
    clauseNoteFa: 'ثبت شماره پلاک تراک‌میکسر و ساعت رسیدن به کارگاه جهت جلوگیری از بتن مانده یا آب‌افزوده‌شده غیرمجاز.',
    clauseNoteEn: 'Logs mixer ticket batch times to block expired loads or unauthorized field water additions.',
  },
  {
    id: 'hp_steel_1',
    trade: 'steel',
    gateType: 'Hold',
    titleFa: 'تایید صلاحیت جوشکار، تست غیرمخرب (`VT / UT`) و گشتاور پیچ اصطکاکی',
    titleEn: 'Welder Qualification, NDT (`VT / UT`) & Calibrated Slip-Critical Bolt Torque',
    clauseNoteFa: 'ممنوعیت زدن رنگ ضدزنگ و پوشش ضدحریق پیش از تایید بازرسی جوش و آچارکشی اتصالات.',
    clauseNoteEn: 'Prohibits applying primer/fireproofing before weld NDT and bolt tension logs clear.',
  },
  {
    id: 'hp_steel_2',
    trade: 'steel',
    gateType: 'Witness',
    titleFa: 'کنترل شاقولی ستون‌ها و هم‌ترازی تراز کف‌ستون پیش از گروت‌ریزی',
    titleEn: 'Column Plumbness & Base-Plate Leveling Ahead of Non-Shrink Grout',
    clauseNoteFa: 'گروت منبسط‌شونده بدون جمع‌شدگی زیر بیس‌پلیت پس از کنترل مهره‌های تراز اجرا شود.',
    clauseNoteEn: 'Applies non-shrink structural grout beneath base plates once plumb tolerances clear.',
  },
];

type RootCauseCode = 'RFI' | 'Material' | 'Crew' | 'Prereq' | 'Equip' | 'Weather' | 'None';

interface Workshop9Task {
  id: string;
  tradeFa: string;
  tradeEn: string;
  taskFa: string;
  taskEn: string;
  completed: boolean;
  reason: RootCauseCode;
}

const DEFAULT_WS9_TASKS: Workshop9Task[] = [
  { id: 'W01', tradeFa: 'آرماتوربند', tradeEn: 'Rebar', taskFa: 'شبکه آرماتور سقف طبقه ۲', taskEn: 'Level 2 Slab Rebar Placement', completed: true, reason: 'None' },
  { id: 'W02', tradeFa: 'تأسیسات مکانیکی', tradeEn: 'MEP Plumb', taskFa: 'تست فشار لوله‌کشی سرویس‌های طبقه ۱', taskEn: 'Level 1 Hydro-Pressure Test', completed: true, reason: 'None' },
  { id: 'W03', tradeFa: 'برق کارگاهی', tradeEn: 'Electrical', taskFa: 'لوله‌گذاری داکت و سینی کابل راهرو ۱', taskEn: 'Corridor 1 Cable Tray Rough-In', completed: false, reason: 'RFI' },
  { id: 'W04', tradeFa: 'تیغه‌چین', tradeEn: 'Masonry', taskFa: 'دیوارچینی پارتیشن زون غربی همکف', taskEn: 'Ground Floor West Partitions', completed: true, reason: 'None' },
  { id: 'W05', tradeFa: 'عایق رطوبتی', tradeEn: 'Waterproof', taskFa: 'پرایمر و لایه اول عایق بام شرقی', taskEn: 'East Roof Waterproofing Coat 1', completed: false, reason: 'Weather' },
  { id: 'W06', tradeFa: 'تأسیسات هواساز', tradeEn: 'HVAC', taskFa: 'نصب کانال گالوانیزه لابی اصلی', taskEn: 'Main Lobby Galvanized Ducting', completed: false, reason: 'Material' },
  { id: 'W07', tradeFa: 'پیمانکار اسکلت', tradeEn: 'Steel Crew', taskFa: 'جوشکاری تکمیلی مهاربند سقف ۳', taskEn: 'Level 3 Bracing Weld Completion', completed: true, reason: 'None' },
  { id: 'W08', tradeFa: 'سفت‌کاری نما', tradeEn: 'Facade', taskFa: 'نصب براکت و شاسی سنگ خشک جبهه جنوبی', taskEn: 'South Elevation Facade Subframe', completed: false, reason: 'Prereq' },
];

type NcrDisposition = 'Rework' | 'Repair' | 'Concession' | 'Reject';

interface NcrItem {
  id: string;
  elementFa: string;
  elementEn: string;
  defectFa: string;
  defectEn: string;
  disposition: NcrDisposition;
  closed: boolean;
}

const DEFAULT_WS9_NCRS: NcrItem[] = [
  {
    id: 'NCR-014',
    elementFa: 'ستون C4 طبقه ۱',
    elementEn: 'Column C4 · Level 1',
    defectFa: 'کرموشدگی موضعی به عمق `45 mm` تا رسیدن به آرماتور عرضی',
    defectEn: 'Localized honeycombing `45 mm` deep exposing ties',
    disposition: 'Repair',
    closed: false,
  },
  {
    id: 'NCR-015',
    elementFa: 'دیوار حائل محور ۲',
    elementEn: 'Retaining Wall Axis 2',
    defectFa: 'عدم نصب اسپیسر استاندارد و پوشش `12 mm` در گوشه پایینی',
    defectEn: 'Missing bar chairs leaving `12 mm` concrete cover at toe',
    disposition: 'Rework',
    closed: true,
  },
  {
    id: 'NCR-016',
    elementFa: 'اتصال تیر B12',
    elementEn: 'Beam Splice B12',
    defectFa: 'خروج جزئی محل سوراخ ورق (`2 mm`) از رواداری نقشه',
    defectEn: 'Minor plate hole alignment offset (`2 mm`) inside allowable design margin',
    disposition: 'Concession',
    closed: true,
  },
];

const SITE_CLOSEOUT_SOFTWARE = [
  {
    name: 'Primavera P6 / MS Project + Navisworks / Revit',
    roleFa: 'تجاری پیشرفته مدیریت زمان‌بندی و هماهنگی 4D',
    roleEn: 'Commercial Enterprise Scheduling & 4D Coordination',
    licenseFa: 'لایسنس پولی (آزمایشی/دانشجویی محدود از سازنده رسمی)',
    licenseEn: 'Commercial licenses (limited student editions via Autodesk / Microsoft)',
    freeAlt: 'ProjectLibre + Bonsai IFC / BlenderBIM',
  },
  {
    name: 'ProjectLibre + Bonsai IFC + QGIS + LibreCAD',
    roleFa: 'جایگزین رایگان و متن‌باز (FOSS) کارگاه و تجهیز',
    roleEn: '100% Free Open-Source Field & Logistics Stack',
    licenseFa: 'رایگان و آزاد روی ویندوز، مک و لینوکس بدون محدودیت اشتراک',
    licenseEn: 'Zero-cost FOSS across Windows, macOS & Linux',
    freeAlt: 'خود بسته رایگان و قابل دانلود مستقیم است',
  },
  {
    name: 'Excel / LibreOffice Calc + Power BI Desktop Free',
    roleFa: 'جدول `PPC`، فرم‌های `NCR`، گزارش روزانه و چرخه عمر `NRM 3`',
    roleEn: 'Lean PPC Boards, NCR Logs, Daily Site Logs & NRM 3 Lifecycle',
    licenseFa: '`LibreOffice Calc` کاملاً آزاد و `Power BI Desktop` دسکتاپ رایگان است',
    licenseEn: '`LibreOffice Calc` 100% FOSS; `Power BI Desktop` free on Windows',
    freeAlt: 'LibreOffice Calc + Power BI Desktop Free',
  },
];

export const ConstructionSiteExecutionLab: React.FC<ConstructionSiteExecutionLabProps> = ({
  langMode,
  defaultTab = 'site_layout_fleet',
  onOpenCalculatorMode,
  embeddedInWorkshop = false,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = uiLang === 'fa';
  const t = (fa: string, en: string) => (uiLang === 'fa' ? fa : en);

  const [activeTab, setActiveTab] = useState<ConstructionSiteTab>(defaultTab);
  const [wsDone, setWsDone] = useState<boolean>(() =>
    computeFac10DashboardSnapshot().completedWorkshopIds.includes('ws_09_site')
  );

  // Tab 1: Site layout & fleet matching state
  const [selectedZone, setSelectedZone] = useState<SiteZoneId>('crane');
  const [bucketCb, setBucketCb] = useState<number>(1.5);
  const [fillFactor, setFillFactor] = useState<number>(0.9);
  const [cycleSec, setCycleSec] = useState<number>(24);
  const [effMin, setEffMin] = useState<number>(50);
  const [swellPct, setSwellPct] = useState<number>(25);
  const [truckVolLcm, setTruckVolLcm] = useState<number>(16.2);
  const [haulRoundMin, setHaulRoundMin] = useState<number>(16.8);
  const [dispatchedTrucks, setDispatchedTrucks] = useState<number>(5);
  const [excHourlyCost, setExcHourlyCost] = useState<number>(180);
  const [truckHourlyCost, setTruckHourlyCost] = useState<number>(45);

  const fleetModel = useMemo(() => {
    const res = solveFleetBalance({
      bucketHeapedM3: bucketCb,
      fillFactor,
      cycleSec,
      effMinPerHr: effMin,
      swellFactor: swellPct / 100,
      truckVolLcm,
      haulRoundMin,
      dispatchedTrucks,
      excHourlyRate: excHourlyCost,
      truckHourlyRate: truckHourlyCost,
    });
    const qLcm = res.qLoaderBcmHr * (1 + swellPct / 100);
    const utilizationRatio = res.qLoaderBcmHr > 0 ? res.fleetOutputBcmHr / res.qLoaderBcmHr : 0;
    const totalHourlyCost = excHourlyCost + dispatchedTrucks * truckHourlyCost;
    const bottleneck: 'truck' | 'loader' | 'matched' =
      res.governingResource === 'balanced'
        ? 'matched'
        : res.governingResource === 'haulers'
        ? 'truck'
        : 'loader';

    const nFloor = Math.max(1, Math.floor(res.nStar));
    const nCeil = Math.max(1, Math.ceil(res.nStar));
    const qFloor = Math.min(res.qLoaderBcmHr, nFloor * res.singleTruckBcmHr);
    const costFloor = (excHourlyCost + nFloor * truckHourlyCost) / Math.max(0.1, qFloor);
    const qCeil = Math.min(res.qLoaderBcmHr, nCeil * res.singleTruckBcmHr);
    const costCeil = (excHourlyCost + nCeil * truckHourlyCost) / Math.max(0.1, qCeil);

    return {
      qLcm,
      qBcm: res.qLoaderBcmHr,
      passesPerTruck: res.passesPerTruck,
      actualTruckPayloadLcm: res.actualTruckPayloadLcm,
      loadMin: res.loadMin,
      nStar: res.nStar,
      utilizationRatio,
      fleetOutputBcm: res.fleetOutputBcmHr,
      totalHourlyCost,
      unitCostPerBcm: res.unitCostPerBcm,
      bottleneck,
      nFloor,
      nCeil,
      qFloor,
      costFloor,
      qCeil,
      costCeil,
    };
  }, [bucketCb, fillFactor, cycleSec, effMin, swellPct, truckVolLcm, haulRoundMin, dispatchedTrucks, excHourlyCost, truckHourlyCost]);

  // Tab 2: Pub. 55 Rev. 3 methods & stripping readiness + ACI 347R formwork lateral pressure
  const [activeTrade, setActiveTrade] = useState<Pub55Trade>('concrete');
  const [checkedHps, setCheckedHps] = useState<Record<string, boolean>>({
    hp_earth_1: true,
    hp_conc_1: true,
    hp_steel_1: false,
  });
  const [stripMember, setStripMember] = useState<'sides' | 'slab' | 'cantilever'>('slab');
  const [fieldStrengthPct, setFieldStrengthPct] = useState<number>(72);
  const [ambientTempC, setAmbientTempC] = useState<number>(18);
  const [pumpRateM3Hr, setPumpRateM3Hr] = useState<number>(24);
  const [slabThickCm, setSlabThickCm] = useState<number>(25);

  const strippingEval = useMemo(() => {
    const reqPct = stripMember === 'sides' ? 20 : stripMember === 'slab' ? 75 : 85;
    const coldWarning = ambientTempC < 10;
    const ready = fieldStrengthPct >= reqPct;
    const windowHr = ambientTempC >= 28 ? 0.75 : 1.0; // training safe set threshold
    const maxSafeFrontArea = (pumpRateM3Hr * windowHr) / Math.max(0.1, slabThickCm / 100);
    // Estimate vertical wall pour height (3.2 m typical story) & rise rate from pump flow over 12 m² wall cross-section
    const riseRateMPerHr = Math.min(4.5, Math.max(0.4, pumpRateM3Hr / 12));
    const pourPhysics = solveConcretePourPhysics({
      pourHeightM: 3.2,
      riseRateMPerHr,
      concreteTempC: ambientTempC,
    });
    return {
      reqPct,
      coldWarning,
      ready,
      windowHr,
      maxSafeFrontArea,
      riseRateMPerHr,
      aci347PressureKpa: pourPhysics.aci347MaxPressureKpa,
      hydrostaticKpa: pourPhysics.hydrostaticKpa,
      weatherAlert: pourPhysics.weatherAlert,
    };
  }, [stripMember, fieldStrengthPct, ambientTempC, pumpRateM3Hr, slabThickCm]);

  // Tab 3: Workshop 9 Lean PPC & NCR tracker
  const [ws9Tasks, setWs9Tasks] = useState<Workshop9Task[]>(DEFAULT_WS9_TASKS);
  const [ws9Ncrs, setWs9Ncrs] = useState<NcrItem[]>(DEFAULT_WS9_NCRS);

  const ws9Metrics = useMemo(() => {
    const total = ws9Tasks.length;
    const done = ws9Tasks.filter((item) => item.completed).length;
    const ppc = total > 0 ? (done / total) * 100 : 0;
    const counts: Record<Exclude<RootCauseCode, 'None'>, number> = {
      RFI: 0,
      Material: 0,
      Crew: 0,
      Prereq: 0,
      Equip: 0,
      Weather: 0,
    };
    for (const item of ws9Tasks) {
      if (!item.completed && item.reason !== 'None') {
        counts[item.reason] += 1;
      }
    }
    const pareto = (Object.entries(counts) as [Exclude<RootCauseCode, 'None'>, number][]).sort(
      (a, b) => b[1] - a[1]
    );
    const openNcrs = ws9Ncrs.filter((n) => !n.closed).length;
    return { total, done, ppc, pareto, openNcrs };
  }, [ws9Tasks, ws9Ncrs]);

  const toggleWs9Task = (id: string) => {
    setWs9Tasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const nextDone = !task.completed;
        return {
          ...task,
          completed: nextDone,
          reason: nextDone ? 'None' : task.reason === 'None' ? 'RFI' : task.reason,
        };
      })
    );
  };

  const updateWs9Reason = (id: string, reason: RootCauseCode) => {
    setWs9Tasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, reason } : task))
    );
  };

  const toggleNcrClosed = (id: string) => {
    setWs9Ncrs((prev) =>
      prev.map((n) => (n.id === id ? { ...n, closed: !n.closed } : n))
    );
  };

  const handleExportWs9Csv = () => {
    const header = [
      'ID',
      'Trade',
      'Weekly_Assignment',
      'Completed',
      'Root_Cause_Constraint',
      'Note',
    ];
    const rows = ws9Tasks.map((r) => [
      r.id,
      uiLang === 'fa' ? r.tradeFa : r.tradeEn,
      `"${(uiLang === 'fa' ? r.taskFa : r.taskEn).replace(/"/g, '""')}"`,
      r.completed ? 'YES' : 'NO',
      r.completed ? 'None' : r.reason,
      'Workshop9_Hypothetical_Training',
    ]);
    rows.push([
      'SUMMARY',
      'Lean_PPC',
      `${ws9Metrics.done}/${ws9Metrics.total}`,
      `${ws9Metrics.ppc.toFixed(1)}%`,
      `Open_NCRs=${ws9Metrics.openNcrs}`,
      'Educational_Only',
    ]);
    const csv = '\uFEFF' + [header.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workshop9_site_ppc_ncr_training.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Tab 4: Commissioning, Handover & NRM 3
  const [cxStage, setCxStage] = useState<number>(3);
  const [designAirLps, setDesignAirLps] = useState<number>(4500);
  const [measuredAirLps, setMeasuredAirLps] = useState<number>(4280);
  const [finalAcctM, setFinalAcctM] = useState<number>(10000);
  const [snagsDone, setSnagsDone] = useState<boolean>(true);
  const [dlpExpired, setDlpExpired] = useState<boolean>(false);
  const [optACapex, setOptACapex] = useState<number>(1000);
  const [optARenewal, setOptARenewal] = useState<number>(450);
  const [optAAnnual, setOptAAnnual] = useState<number>(120);
  const [optBCapex, setOptBCapex] = useState<number>(1250);
  const [optBAnnual, setOptBAnnual] = useState<number>(80);

  const tabDevPct = useMemo(
    () => ((measuredAirLps - designAirLps) / Math.max(1, designAirLps)) * 100,
    [measuredAirLps, designAirLps]
  );

  const nrm3Model = useMemo(() => {
    const horizon = 30;
    const totalA = optACapex + optARenewal + horizon * optAAnnual;
    const totalB = optBCapex + horizon * optBAnnual;
    const retentionTotal = finalAcctM * 0.1;
    const stage1Unlock = snagsDone ? retentionTotal * 0.5 : 0;
    const stage2Unlock = snagsDone && dlpExpired ? retentionTotal * 0.5 : 0;
    return { totalA, totalB, retentionTotal, stage1Unlock, stage2Unlock };
  }, [optACapex, optARenewal, optAAnnual, optBCapex, optBAnnual, finalAcctM, snagsDone, dlpExpired]);

  const handleToggleWs9Done = () => {
    const next = toggleFac10WorkshopDone('ws_09_site');
    setWsDone(next.includes('ws_09_site'));
  };

  const activeZoneObj = SITE_ZONES.find((z) => z.id === selectedZone) || SITE_ZONES[0];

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
              {t('آزمایشگاه مهندسی کارگاه، اجرا و تحویل (محورهای I و M)', 'Site Execution, Lean & Commissioning Lab (Tracks I & M)')}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">CM-901 · CM-902 · CM-903 · CM-1301 · CM-1302</span>
            <span aria-hidden="true">·</span>
            <span>{t('داده آموزشی فرضی · کارگاه ۹', 'Hypothetical Training · Workshop 9')}</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-[#173B59] dark:text-white">
            {t(
              'جانمایی تجهیز و بالانس ناوگان، نشریه ۵۵ ویرایش ۳، ساخت ناب PPC (کارگاه ۹) و تحویل NRM 3',
              'Site Logistics & Fleet Balance, Pub. 55 Rev. 3, Lean PPC / NCR (WS 9) & NRM 3 Handover'
            )}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!embeddedInWorkshop && (
            <button
 type="button"
 onClick={handleToggleWs9Done}
 className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
 wsDone
 ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
 : 'border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-white'
 }`}
 >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{wsDone ? t('کارگاه ۹ تکمیل شد', 'WS 9 Completed') : t('ثبت تکمیل کارگاه ۹', 'Mark WS 9 Done')}</span>
            </button>
          )}
          {onOpenCalculatorMode && (
            <button
 type="button"
 onClick={() => onOpenCalculatorMode('equipment_prod')}
 className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#173B59] dark:bg-[#1F4E75] text-white dark:text-white text-xs font-bold cursor-pointer transition-colors whitespace-nowrap"
 >
              <Calculator className="w-3.5 h-3.5 shrink-0" />
              <span>{t('آزمایشگاه ناوگان ماشین‌آلات', 'Fleet Productivity Lab')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Tab Bar */}
      <div
        role="tablist"
        aria-label={t('بخش‌های آزمایشگاه مهندسی کارگاه', 'Site Execution Lab Tabs')}
        className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/15 dark:border-[#243B4E]"
      >
        {(
          [
            { id: 'site_layout_fleet', fa: '۱. جانمایی کارگاه و بالانس ناوگان', en: '1. Site Layout & Fleet', icon: Truck },
            { id: 'site_methods_pub55', fa: '۲. نشریه ۵۵ ویرایش ۳ و نقاط توقف', en: '2. Pub. 55 Rev. 3 Methods', icon: HardHat },
            { id: 'site_workshop9_lean', fa: '۳. کارگاه ۹: ساخت ناب PPC و NCR', en: '3. Workshop 9: PPC & NCR', icon: Wrench },
            { id: 'site_commissioning_handover', fa: '۴. راه‌اندازی، تحویل ۴۳۱۱ و NRM 3', en: '4. Cx, Clause 39/41 & NRM 3', icon: Building2 },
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
      {/* TAB 1: SITE LOGISTICS LAYOUT & EXCAVATOR–HAUL FLEET MATCHING      */}
      {/* ================================================================= */}
      {activeTab === 'site_layout_fleet' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Interactive Site Logistics Map */}
            <div className="xl:col-span-6 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#007AFF]" />
                  <span>{t('نقشه تعاملی جانمایی کارگاه (برای بازبینی هر زون کلیک کنید)', 'Interactive Site Mobilization Plan (Click Any Zone)')}</span>
                </div>
              </div>

              <div className="overflow-x-auto" dir="ltr">
                <svg viewBox="0 0 560 280" className="w-full min-w-[440px] h-auto select-none" role="img" aria-label="Interactive Site Logistics Map">
                  {/* Perimeter Fence */}
                  <rect x="14" y="14" width="532" height="252" rx="10" fill="#F8FAFC" stroke="#64748B" strokeDasharray="6 4" strokeWidth="1.6" />
                  <text x="280" y="29" textAnchor="middle" fontSize="10" fill="#475569" fontWeight="bold">SITE PERIMETER &amp; CODE 12 HOARDING</text>

                  {/* Tower Crane Envelope */}
                  <circle
                    cx="250"
                    cy="145"
                    r="110"
                    fill={selectedZone === 'crane' ? 'rgba(217, 119, 6, 0.14)' : 'rgba(14, 165, 233, 0.06)'}
                    stroke="#007AFF"
                    strokeDasharray="5 4"
                    strokeWidth={selectedZone === 'crane' ? 2.2 : 1.2}
                    onClick={() => setSelectedZone('crane')}
                    style={{ cursor: 'pointer' }}
                  />
                  {/* Excavation Pit */}
                  <rect
                    x="170"
                    y="75"
                    width="170"
                    height="120"
                    rx="6"
                    fill={selectedZone === 'excavation' ? '#7CC4FF' : '#E2E8F0'}
                    stroke="#0F172A"
                    strokeWidth={selectedZone === 'excavation' ? 2.4 : 1.4}
                    onClick={() => setSelectedZone('excavation')}
                    style={{ cursor: 'pointer' }}
                  />
                  <text x="255" y="130" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0F172A" pointerEvents="none">
                    EXCAVATION &amp; CORE
                  </text>
                  <text x="255" y="145" textAnchor="middle" fontSize="9.5" fill="#475569" pointerEvents="none">
                    (1.5m Crest Setback)
                  </text>

                  {/* Crane Mast Marker */}
                  <g onClick={() => setSelectedZone('crane')} style={{ cursor: 'pointer' }}>
                    <circle cx="250" cy="175" r="11" fill="#007AFF" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="250" y="179" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#FFFFFF">TC</text>
                  </g>

                  {/* Rebar Cut & Bend Inside Reach */}
                  <rect
                    x="365"
                    y="62"
                    width="140"
                    height="62"
                    rx="6"
                    fill={selectedZone === 'rebar' ? '#DBEAFE' : '#EFF6FF'}
                    stroke="#0284C7"
                    strokeWidth={selectedZone === 'rebar' ? 2.4 : 1.4}
                    onClick={() => setSelectedZone('rebar')}
                    style={{ cursor: 'pointer' }}
                  />
                  <text x="435" y="88" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#0369A1" pointerEvents="none">
                    REBAR YARD (INSIDE JIB)
                  </text>
                  <text x="435" y="104" textAnchor="middle" fontSize="9" fill="#475569" pointerEvents="none">
                    Zero Double-Handling
                  </text>

                  {/* Gate & Drive-Through Haul Road */}
                  <path
                    d="M 28 242 L 490 242 L 490 155"
                    fill="none"
                    stroke={selectedZone === 'gate' ? '#059669' : '#94A3B8'}
                    strokeWidth={selectedZone === 'gate' ? 14 : 11}
                    strokeLinecap="round"
                    opacity="0.35"
                    onClick={() => setSelectedZone('gate')}
                    style={{ cursor: 'pointer' }}
                  />
                  <rect
                    x="26"
                    y="222"
                    width="135"
                    height="36"
                    rx="6"
                    fill={selectedZone === 'gate' ? '#D1FAE5' : '#ECFDF5'}
                    stroke="#059669"
                    strokeWidth={selectedZone === 'gate' ? 2.4 : 1.3}
                    onClick={() => setSelectedZone('gate')}
                    style={{ cursor: 'pointer' }}
                  />
                  <text x="93" y="244" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#065F46" pointerEvents="none">
                    HAUL GATE &amp; WHEEL WASH
                  </text>

                  {/* Office & Clinic Outside Drop Zone */}
                  <rect
                    x="30"
                    y="52"
                    width="115"
                    height="68"
                    rx="6"
                    fill={selectedZone === 'office' ? '#F2F8FF' : '#F1F5F9'}
                    stroke="#475569"
                    strokeWidth={selectedZone === 'office' ? 2.4 : 1.3}
                    onClick={() => setSelectedZone('office')}
                    style={{ cursor: 'pointer' }}
                  />
                  <text x="87" y="82" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1E293B" pointerEvents="none">
                    SITE OFFICE &amp; HSE
                  </text>
                  <text x="87" y="98" textAnchor="middle" fontSize="9" fill="#64748B" pointerEvents="none">
                    Safe Perimeter
                  </text>
                </svg>
              </div>

              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3.5 space-y-1.5 text-xs">
                <div className="font-bold text-[#173B59] dark:text-[#64B5FF]">
                  {uiLang === 'fa' ? activeZoneObj.titleFa : activeZoneObj.titleEn}
                </div>
                <p className="text-[#4A6170] dark:text-[#D5DFE6] leading-relaxed">
                  <strong>{t('قاعده مهندسی:', 'Engineering Rule:')}</strong>{' '}
                  {uiLang === 'fa' ? activeZoneObj.ruleFa : activeZoneObj.ruleEn}
                </p>
                <p className="text-rose-700 dark:text-rose-300 leading-relaxed">
                  <strong>{t('تله متداول:', 'Field Trap:')}</strong>{' '}
                  {uiLang === 'fa' ? activeZoneObj.trapFa : activeZoneObj.trapEn}
                </p>
              </div>
            </div>

            {/* Fleet Matching Optimizer */}
            <div className="xl:col-span-6 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-4">
              <div className="text-sm font-bold text-[#173B59] dark:text-white">
                {t('شبیه‌ساز بالانس ناوگان بیل مکانیکی و کمپرسی (LCM / BCM و Cost/BCM)', 'Excavator–Haul Truck Fleet Matcher (Hypothetical Unit Rates)')}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="flex justify-between font-semibold text-[#4A6170] dark:text-[#B9C8D3]">
                    <span>{t('حجم باکت Cb', 'Bucket Cb')}</span>
                    <span className="font-mono-tabular">{bucketCb.toFixed(1)} m³</span>
                  </span>
                  <input type="range" min={0.6} max={3.0} step={0.1} value={bucketCb} onChange={(e) => setBucketCb(Number(e.target.value))} className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between font-semibold text-[#4A6170] dark:text-[#B9C8D3]">
                    <span>{t('ضریب پرشدگی Ff', 'Fill Factor')}</span>
                    <span className="font-mono-tabular">{fillFactor.toFixed(2)}</span>
                  </span>
                  <input type="range" min={0.65} max={1.1} step={0.05} value={fillFactor} onChange={(e) => setFillFactor(Number(e.target.value))} className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between font-semibold text-[#4A6170] dark:text-[#B9C8D3]">
                    <span>{t('سیکل بیل tc', 'Cycle tc')}</span>
                    <span className="font-mono-tabular">{cycleSec} s</span>
                  </span>
                  <input type="range" min={14} max={40} step={1} value={cycleSec} onChange={(e) => setCycleSec(Number(e.target.value))} className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between font-semibold text-[#4A6170] dark:text-[#B9C8D3]">
                    <span>{t('راندمان کارگاه E', 'Efficiency')}</span>
                    <span className="font-mono-tabular">{effMin} m/h</span>
                  </span>
                  <input type="range" min={35} max={58} step={1} value={effMin} onChange={(e) => setEffMin(Number(e.target.value))} className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between font-semibold text-[#4A6170] dark:text-[#B9C8D3]">
                    <span>{t('تورم خاک s', 'Swell %')}</span>
                    <span className="font-mono-tabular">{swellPct}%</span>
                  </span>
                  <input type="range" min={10} max={45} step={1} value={swellPct} onChange={(e) => setSwellPct(Number(e.target.value))} className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between font-semibold text-[#4A6170] dark:text-[#B9C8D3]">
                    <span>{t('ظرفیت کامیون', 'Truck Cap')}</span>
                    <span className="font-mono-tabular">{truckVolLcm.toFixed(1)} m³</span>
                  </span>
                  <input type="range" min={8} max={26} step={0.6} value={truckVolLcm} onChange={(e) => setTruckVolLcm(Number(e.target.value))} className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between font-semibold text-[#4A6170] dark:text-[#B9C8D3]">
                    <span>{t('حمل رفت‌وبرگشت', 'Haul Cycle')}</span>
                    <span className="font-mono-tabular">{haulRoundMin.toFixed(1)} m</span>
                  </span>
                  <input type="range" min={6} max={35} step={0.6} value={haulRoundMin} onChange={(e) => setHaulRoundMin(Number(e.target.value))} className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                    <span>{t('تعداد کامیون فعال', 'Trucks Active')}</span>
                    <span className="font-mono-tabular font-bold">{dispatchedTrucks}</span>
                  </span>
                  <input type="range" min={1} max={12} step={1} value={dispatchedTrucks} onChange={(e) => setDispatchedTrucks(Number(e.target.value))} className="w-full accent-[#007AFF]" />
                </label>

                <label className="space-y-1">
                  <span className="text-[#647783] dark:text-[#94A8B6]">{t('کرایه بیل / کامیون', 'Exc / Truck Rate')}</span>
                  <div className="flex gap-1.5">
                    <input type="number" min={50} max={900} value={excHourlyCost} onChange={(e) => setExcHourlyCost(Math.max(10, Number(e.target.value)))} className="w-1/2 px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white" />
                    <input type="number" min={10} max={400} value={truckHourlyCost} onChange={(e) => setTruckHourlyCost(Math.max(5, Number(e.target.value)))} className="w-1/2 px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white" />
                  </div>
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-[#647783]/15 dark:border-[#243B4E] text-xs">
                <div className="rounded-lg bg-[#F4F6F8] dark:bg-[#122333] p-2.5">
                  <div className="text-[#647783] dark:text-[#94A8B6]">{t('تولید بیل (BCM)', 'Loader Cap')}</div>
                  <div className="text-sm font-bold font-mono-tabular text-[#173B59] dark:text-white">
                    {fleetModel.qBcm.toFixed(1)} BCM/h
                  </div>
                </div>
                <div className="rounded-lg bg-[#F4F6F8] dark:bg-[#122333] p-2.5">
                  <div className="text-[#647783] dark:text-[#94A8B6]">{t('نقطه بالانس N*', 'Balanced N*')}</div>
                  <div className="text-sm font-bold font-mono-tabular text-[#0066D6] dark:text-[#64B5FF]">
                    {fleetModel.nStar.toFixed(2)} {t('دستگاه', 'trucks')}
                  </div>
                </div>
                <div className="rounded-lg bg-[#F4F6F8] dark:bg-[#122333] p-2.5">
                  <div className="text-[#647783] dark:text-[#94A8B6]">{t('تولید واقعی ناوگان', 'Fleet Output')}</div>
                  <div className="text-sm font-bold font-mono-tabular text-sky-700 dark:text-sky-400">
                    {fleetModel.fleetOutputBcm.toFixed(1)} BCM/h
                  </div>
                </div>
                <div className="rounded-lg bg-[#F4F6F8] dark:bg-[#122333] p-2.5">
                  <div className="text-[#647783] dark:text-[#94A8B6]">{t('هزینه هر BCM', 'Unit Cost/BCM')}</div>
                  <div className="text-sm font-bold font-mono-tabular text-emerald-700 dark:text-emerald-400">
                    {fleetModel.unitCostPerBcm.toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#122333] p-3 text-xs space-y-1">
                <div className="font-bold text-[#173B59] dark:text-white">
                  {fleetModel.bottleneck === 'matched'
                    ? t('وضعیت: تعادل کامل ناوگان (بدون انتظار چشمگیر)', 'Regime: Matched Loader-Hauler Flow')
                    : fleetModel.bottleneck === 'truck'
                    ? t('وضعیت: گلوگاه حمل (Truck-Limited) — بیل منتظر کامیون است', 'Regime: Truck-Limited (Excavator Waiting)')
                    : t('وضعیت: گلوگاه بارگیری (Loader-Limited) — کامیون‌ها در صف‌اند', 'Regime: Loader-Limited (Trucks Queuing)')}
                </div>
                <div className="text-[#4A6170] dark:text-[#B9C8D3] font-mono-tabular">
                  {t(
                    `مقایسه عدد صحیح: ${fleetModel.nFloor} کامیون = ${fleetModel.qFloor.toFixed(1)} BCM/h (هزینه واحد ${fleetModel.costFloor.toFixed(2)}) در برابر ${fleetModel.nCeil} کامیون = ${fleetModel.qCeil.toFixed(1)} BCM/h (هزینه واحد ${fleetModel.costCeil.toFixed(2)})`,
                    `Integer Comparison: ${fleetModel.nFloor} trucks = ${fleetModel.qFloor.toFixed(1)} BCM/h (${fleetModel.costFloor.toFixed(2)}/BCM) vs. ${fleetModel.nCeil} trucks = ${fleetModel.qCeil.toFixed(1)} BCM/h (${fleetModel.costCeil.toFixed(2)}/BCM)`
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: PUBLICATION 55 REV. 3 HOLD POINTS & FORMWORK STRIPPING     */}
      {/* ================================================================= */}
      {activeTab === 'site_methods_pub55' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-[#007AFF]/35 bg-[#F2F8FF] dark:bg-[#182633] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="font-bold text-[#173B59] dark:text-white">
                {t(
                  'ملاک رسمی مشخصات فنی ایران: نشریه ۵۵ تجدیدنظر سوم (بخشنامه ۱۴۰۳/۵۶۹۴۵۰ — ۱۰ جلد، ابلاغ ۱۴۰۳/۱۱/۰۳، اجرا از ۱۴۰۴/۰۴/۰۱)',
                  'Active Iranian Standard: Publication 55 Revision 3 (Circular 1403/569450 · 10 Volumes · Effective 1404/04/01)'
                )}
              </div>
              <p className="text-[#4A6170] dark:text-[#D5DFE6]">
                {t(
                  'هشدار نسخه‌بندی: ویرایش دوم سال ۱۳۸۳ (شماره ۱۰۱/۶۶۲۴۱) برای قراردادهای جدید منسوخ و جایگزین شده است؛ تنها برای پیمان‌های قدیمِ منعقده ذیل آن نسخه ملاک است.',
                  'Versioning Alert: The legacy 1383 edition (`101/66241`) is superseded for new post-1404 contracts; remain locked to the exact edition bound in each Contract Agreement.'
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Hold Points List */}
            <div className="xl:col-span-7 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#173B59] dark:text-white">
                  {t('نقاط توقف و بازرسی اجرا (Hold vs. Witness)', 'Execution Hold & Witness Points')}
                </span>
                <div className="flex gap-1.5">
                  {(
                    [
                      { id: 'earth', fa: 'خاکی', en: 'Earthworks' },
                      { id: 'concrete', fa: 'بتن و قالب', en: 'Concrete' },
                      { id: 'steel', fa: 'اسکلت فلزی', en: 'Steel' },
                    ] as const
                  ).map((tr) => (
                    <button
 key={tr.id}
 type="button"
 onClick={() => setActiveTrade(tr.id)}
 className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
 activeTrade === tr.id
 ? 'bg-[#173B59] dark:bg-[#1F4E75] text-white dark:text-white'
 : 'bg-white dark:bg-[#122333] text-[#4A6170] dark:text-[#94A8B6] border border-[#647783]/25'
 }`}
 >
                      {uiLang === 'fa' ? tr.fa : tr.en}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                {PUB55_HOLD_POINTS.filter((item) => item.trade === activeTrade).map((hp) => {
                  const checked = Boolean(checkedHps[hp.id]);
                  return (
                    <label
                      key={hp.id}
                      className={`block rounded-xl border p-3.5 cursor-pointer transition-colors ${
                        checked
                          ? 'border-emerald-500/40 bg-emerald-500/5'
                          : 'border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setCheckedHps((prev) => ({ ...prev, [hp.id]: !prev[hp.id] }))
                          }
                          className="mt-1 accent-emerald-600"
                        />
                        <div className="space-y-1 text-xs flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-[#173B59] dark:text-white text-sm">
                              {uiLang === 'fa' ? hp.titleFa : hp.titleEn}
                            </span>
                            <span className={`font-mono-tabular font-bold ${hp.gateType === 'Hold' ? 'text-rose-700 dark:text-rose-300' : 'text-amber-700 dark:text-amber-300'}`}>
                              {hp.gateType === 'Hold'
                                ? t('HOLD POINT (توقف اجباری)', 'HOLD POINT')
                                : t('WITNESS POINT (اطلاع قبلی)', 'WITNESS POINT')}
                            </span>
                          </div>
                          <p className="text-[#4A6170] dark:text-[#B9C8D3]">
                            {uiLang === 'fa' ? hp.clauseNoteFa : hp.clauseNoteEn}
                          </p>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Stripping & Cold-Joint Pour Calculator */}
            <div className="xl:col-span-5 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-4">
              <div className="text-sm font-bold text-[#173B59] dark:text-white">
                {t('شبیه‌ساز آمادگی قالب‌برداری و جلوگیری از درز سرد بتن', 'Formwork Stripping & Cold-Joint Strip Analyzer')}
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'sides', fa: 'قالب جانبی ستون/دیوار', en: 'Vertical Sides' },
                      { id: 'slab', fa: 'زیر دال/تیر سازه‌ای', en: 'Slab/Beam Soffit' },
                      { id: 'cantilever', fa: 'طره و دهانه بلند', en: 'Cantilever' },
                    ] as const
                  ).map((m) => (
                    <button
 key={m.id}
 type="button"
 onClick={() => setStripMember(m.id)}
 className={`px-2.5 py-1.5 rounded-lg border font-semibold cursor-pointer ${
 stripMember === m.id
 ? 'border-[#173B59] dark:border-[#64B5FF] bg-[#173B59]/10 text-[#173B59] dark:text-[#64B5FF]'
 : 'border-[#647783]/25 text-[#4A6170] dark:text-[#94A8B6]'
 }`}
 >
                      {uiLang === 'fa' ? m.fa : m.en}
                    </button>
                  ))}
                </div>

                <label className="block space-y-1">
                  <span className="flex justify-between font-semibold text-[#4A6170] dark:text-[#B9C8D3]">
                    <span>{t('مقاومت نمونه هم‌شرایط کارگاه (% از طرح)', 'Field-Cured Cylinder Strength (% f′c)')}</span>
                    <span className="font-mono-tabular font-bold">{fieldStrengthPct}%</span>
                  </span>
                  <input type="range" min={10} max={105} value={fieldStrengthPct} onChange={(e) => setFieldStrengthPct(Number(e.target.value))} className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
                </label>

                <label className="block space-y-1">
                  <span className="flex justify-between font-semibold text-[#4A6170] dark:text-[#B9C8D3]">
                    <span>{t('دمای محیط کارگاه (°C)', 'Ambient Temperature (°C)')}</span>
                    <span className="font-mono-tabular font-bold">{ambientTempC}°C</span>
                  </span>
                  <input type="range" min={2} max={42} value={ambientTempC} onChange={(e) => setAmbientTempC(Number(e.target.value))} className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="space-y-1">
                    <span className="text-[#647783] dark:text-[#94A8B6]">{t('دبی پمپ بتن (m³/hr)', 'Pump Flow (m³/hr)')}</span>
                    <input type="number" min={5} max={80} value={pumpRateM3Hr} onChange={(e) => setPumpRateM3Hr(Math.max(5, Number(e.target.value)))} className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white" />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#647783] dark:text-[#94A8B6]">{t('ضخامت دال (cm)', 'Slab Depth (cm)')}</span>
                    <input type="number" min={10} max={120} value={slabThickCm} onChange={(e) => setSlabThickCm(Math.max(10, Number(e.target.value)))} className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white" />
                  </label>
                </div>

                <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333] p-3 space-y-1.5">
                  <div className={`font-bold ${strippingEval.ready ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-300'}`}>
                    {strippingEval.ready
                      ? t(`مجاز به قالب‌برداری (هدف آموزشی ≥ ${strippingEval.reqPct}%)`, `Safe for Stripping (Training Target ≥ ${strippingEval.reqPct}%)`)
                      : t(`غیرمجاز: حفظ جک‌های اطمینان تا رسیدن به ${strippingEval.reqPct}%`, `HOLD Stripping: Retain Shores Until ≥ ${strippingEval.reqPct}%`)}
                  </div>
                  {strippingEval.coldWarning && (
                    <div className="text-amber-700 dark:text-amber-300 font-semibold">
                      {t('هشدار هوای سرد (<10°C): کندی هیدراتاسیون؛ معیار روزشمار تقویمی نامعتبر است!', 'Cold Weather (<10°C): Fixed-day calendar rules invalid; require cured cylinder break!')}
                    </div>
                  )}
                  {strippingEval.weatherAlert === 'hot_evap' && (
                    <div className="text-rose-700 dark:text-rose-300 font-semibold">
                      {t('هشدار هوای گرم ACI 305 (≥32°C): خطر افت اسلامپ، گیرش سریع و ترک جمع‌شدگی پلاستیک — خنک‌سازی مصالح و مه‌پاشی فوری!', 'Hot Weather ACI 305 (≥32°C): Rapid slump loss & plastic shrinkage risk — chill mix & fog-cure immediately!')}
                    </div>
                  )}
                  <div className="text-[#4A6170] dark:text-[#B9C8D3] font-mono-tabular">
                    {t(
                      `بیشینه سطح جبهه پیشروی برای پرهیز از درز سرد: ${strippingEval.maxSafeFrontArea.toFixed(1)} m²`,
                      `Max active wet pour front before initial set: ${strippingEval.maxSafeFrontArea.toFixed(1)} m²`
                    )}
                  </div>
                  <div className="text-[#173B59] dark:text-[#64B5FF] font-mono-tabular pt-1 border-t border-[#647783]/15 dark:border-[#243B4E]">
                    {t(
                      `فشار جانبی قالب دیوار (ACI 347R · H=3.2m، R=${strippingEval.riseRateMPerHr.toFixed(1)} m/hr): ${strippingEval.aci347PressureKpa.toFixed(1)} kPa (سقف هیدرواستاتیک ${strippingEval.hydrostaticKpa.toFixed(1)} kPa)`,
                      `ACI 347R Wall Formwork Pressure (H=3.2m, R=${strippingEval.riseRateMPerHr.toFixed(1)} m/hr): ${strippingEval.aci347PressureKpa.toFixed(1)} kPa (Hydrostatic cap ${strippingEval.hydrostaticKpa.toFixed(1)} kPa)`
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: WORKSHOP 9 — LEAN LAST PLANNER PPC, DAILY LOGS & NCR       */}
      {/* ================================================================= */}
      {activeTab === 'site_workshop9_lean' && (
        <div className="space-y-6">
          {/* Toolbar */}
          <div className="rounded-xl border border-[#007AFF]/35 bg-[#F2F8FF] dark:bg-[#182633] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="font-bold text-[#173B59] dark:text-white">
                {t('کارگاه ۹ (ws_09_site) · تابلوی تعهد هفتگی ساخت ناب (Lean PPC) و مدیریت عدم انطباق (NCR) — داده فرضی', 'Workshop 9 (`ws_09_site`) · Weekly Lean PPC Board & NCR Closure Log (Hypothetical)')}
              </div>
              <p className="text-[#4A6170] dark:text-[#D5DFE6]">
                {t(
                  'تکمیل فعالیت‌ها را تغییر دهید و علت شکست هر کار معوق را انتخاب کنید تا شاخص PPC و نمودار پارتو موانع زنده به‌روز شوند.',
                  'Toggle task completion and tag root-cause constraints to update live Weekly `PPC %` and Pareto constraint diagnostics.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
 type="button"
 onClick={handleExportWs9Csv}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#173B59] dark:bg-[#1F4E75] text-white dark:text-white font-bold cursor-pointer whitespace-nowrap"
 >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>{t('خروجی CSV کارگاه ۹', 'Export WS 9 CSV')}</span>
              </button>
            </div>
          </div>

          {/* Live Metrics Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-3">
              <div className="text-[#647783] dark:text-[#94A8B6]">{t('شاخص هفتگی ساخت ناب (PPC)', 'Weekly Lean PPC')}</div>
              <div className={`text-lg font-bold font-mono-tabular ${ws9Metrics.ppc >= 80 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300'}`}>
                {ws9Metrics.ppc.toFixed(1)}% ({ws9Metrics.done}/{ws9Metrics.total})
              </div>
            </div>
            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-3">
              <div className="text-[#647783] dark:text-[#94A8B6]">{t('آستانه هدف ساخت ناب', 'Lean Reliability Target')}</div>
              <div className="text-lg font-bold font-mono-tabular text-[#173B59] dark:text-white">≥ 80.0%</div>
            </div>
            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-3">
              <div className="text-[#647783] dark:text-[#94A8B6]">{t('بیشترین علت شکست کار', 'Top Miss Constraint')}</div>
              <div className="text-lg font-bold font-mono-tabular text-rose-700 dark:text-rose-300">
                {ws9Metrics.pareto[0] && ws9Metrics.pareto[0][1] > 0 ? `${ws9Metrics.pareto[0][0]} (${ws9Metrics.pareto[0][1]})` : t('بدون شکست', 'Zero')}
              </div>
            </div>
            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-3">
              <div className="text-[#647783] dark:text-[#94A8B6]">{t('فرم‌های NCR باز کارگاه', 'Open NCR Defects')}</div>
              <div className={`text-lg font-bold font-mono-tabular ${ws9Metrics.openNcrs === 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300'}`}>
                {ws9Metrics.openNcrs} / {ws9Ncrs.length}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Editable Weekly Plan Table */}
            <div className="xl:col-span-7 overflow-x-auto rounded-xl border border-[#647783]/20 dark:border-[#243B4E]">
              <table className="w-full text-xs">
                <thead className="bg-[#F4F6F8] dark:bg-[#0B1722] text-[#4A6170] dark:text-[#94A8B6]">
                  <tr>
                    <th className="py-2.5 px-3 text-start">{t('کد / اکیپ', 'ID / Trade')}</th>
                    <th className="py-2.5 px-3 text-start">{t('تعهد هفتگی', 'Weekly Commitment')}</th>
                    <th className="py-2.5 px-2 text-center">{t('تحقق ۱۰۰٪', '100% Done')}</th>
                    <th className="py-2.5 px-3 text-start">{t('علت ریشه‌ای شکست', 'Miss Reason')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#647783]/15 dark:divide-[#243B4E]">
                  {ws9Tasks.map((row) => (
                    <tr key={row.id} className={row.completed ? 'bg-emerald-500/5' : ''}>
                      <td className="py-2 px-3 font-semibold text-[#173B59] dark:text-white whitespace-nowrap">
                        {row.id} · {uiLang === 'fa' ? row.tradeFa : row.tradeEn}
                      </td>
                      <td className="py-2 px-3 text-[#4A6170] dark:text-[#D5DFE6]">
                        {uiLang === 'fa' ? row.taskFa : row.taskEn}
                      </td>
                      <td className="py-2 px-2 text-center">
                        <button
 type="button"
 onClick={() => toggleWs9Task(row.id)}
 className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
 row.completed
 ? 'bg-emerald-600 text-white'
 : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
 }`}
 >
                          {row.completed ? t('تکمیل', 'Done') : t('معوق', 'Missed')}
                        </button>
                      </td>
                      <td className="py-2 px-3">
                        <select
                          disabled={row.completed}
                          value={row.reason}
                          onChange={(e) => updateWs9Reason(row.id, e.target.value as RootCauseCode)}
                          className="px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-xs text-[#173B59] dark:text-white disabled:opacity-45"
                        >
                          <option value="None">—</option>
                          <option value="RFI">{t('نقشه / RFI', 'Drawing / RFI')}</option>
                          <option value="Material">{t('تأمین مصالح', 'Material Supply')}</option>
                          <option value="Prereq">{t('کار پیش‌نیاز', 'Prerequisite Hold')}</option>
                          <option value="Crew">{t('کمبود اکیپ', 'Subcontractor Crew')}</option>
                          <option value="Equip">{t('خرابی تجهیز', 'Equipment')}</option>
                          <option value="Weather">{t('شرایط جوی', 'Weather')}</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pareto Bar SVG + NCR Tracker */}
            <div className="xl:col-span-5 space-y-4">
              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-2">
                <div className="text-xs font-bold text-[#173B59] dark:text-white">
                  {t('نمودار پارتو علل عدم تحقق هفتگی (Root-Cause Pareto)', 'Weekly Miss Root-Cause Pareto')}
                </div>
                <div className="overflow-x-auto" dir="ltr">
                  <svg viewBox="0 0 360 140" className="w-full h-auto" role="img" aria-label="PPC Pareto Chart">
                    {ws9Metrics.pareto.map(([cat, count], idx) => {
                      const y = 14 + idx * 20;
                      const barW = count * 55;
                      return (
                        <g key={cat}>
                          <text x="5" y={y + 11} fontSize="10" fill="#475569" fontWeight="bold">
                            {cat}
                          </text>
                          <rect x="68" y={y + 2} width={Math.max(4, barW)} height="12" rx="3" fill={count > 0 ? '#007AFF' : '#E2E8F0'} />
                          <text x={74 + Math.max(4, barW)} y={y + 11} fontSize="10" fill="#0F172A" fontWeight="bold">
                            {count}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-2.5">
                <div className="text-xs font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
                  <ClipboardCheck className="w-4 h-4 text-[#007AFF]" />
                  <span>{t('ثبت و بستن گزارش عدم انطباق کارگاه (NCR Disposition)', 'Field NCR Register & Closure')}</span>
                </div>
                {ws9Ncrs.map((ncr) => (
                  <div key={ncr.id} className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#122333] p-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="space-y-0.5 min-w-0">
                      <div className="font-bold text-[#173B59] dark:text-white font-mono-tabular">
                        {ncr.id} · {ncr.disposition}
                      </div>
                      <div className="text-[#4A6170] dark:text-[#D5DFE6] truncate">
                        {uiLang === 'fa' ? `${ncr.elementFa} — ${ncr.defectFa}` : `${ncr.elementEn} — ${ncr.defectEn}`}
                      </div>
                    </div>
                    <button
 type="button"
 onClick={() => toggleNcrClosed(ncr.id)}
 className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer shrink-0 ${
 ncr.closed
 ? 'bg-emerald-600 text-white'
 : 'bg-[#173B59] hover:bg-[#1F4E75]/20 text-amber-800 dark:text-amber-300 border border-amber-500/40'
 }`}
 >
                      {ncr.closed ? t('بسته‌شده ✓', 'Closed ✓') : t('باز (تایید بستن)', 'Open · Close')}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 4: COMMISSIONING, PUB. 4311 HANDOVER, NRM 3 & SOFTWARE        */}
      {/* ================================================================= */}
      {activeTab === 'site_commissioning_handover' && (
        <div className="space-y-6">
          {/* 5-Gate Commissioning Flow + TAB Check */}
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] p-4 space-y-4">
            <div className="text-sm font-bold text-[#173B59] dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#007AFF]" />
              <span>{t('زنجیره ۵ دروازه راه‌اندازی مهندسی (Commissioning) و کنترل بالانس هوا/آب (TAB)', '5-Gate Engineering Commissioning & TAB Flow Tolerance Check')}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
              {[
                { step: 1, fa: '۱. کنترل استاتیک', en: '1. Static Check' },
                { step: 2, fa: '۲. پیش‌راه‌اندازی (Flush/Megger)', en: '2. Pre-Cx' },
                { step: 3, fa: '۳. تست سرد بی‌بار', en: '3. Cold Run' },
                { step: 4, fa: '۴. تست گرم و یکپارچه (IST)', en: '4. Hot FPT / IST' },
                { step: 5, fa: '۵. آموزش، چون‌ساخت و O&M', en: '5. As-Built & O&M' },
              ].map((g) => (
                <button
 key={g.step}
 type="button"
 onClick={() => setCxStage(g.step)}
 className={`p-2.5 rounded-lg border text-start font-semibold cursor-pointer transition-colors ${
 cxStage >= g.step
 ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
 : 'border-[#647783]/20 bg-white dark:bg-[#122333] text-[#647783] dark:text-[#94A8B6]'
 }`}
 >
                  {uiLang === 'fa' ? g.fa : g.en}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-2 border-t border-[#647783]/15 dark:border-[#243B4E]">
              <label className="space-y-1">
                <span className="text-[#647783] dark:text-[#94A8B6]">{t('دبی طراحی نقشه (L/s)', 'Design TAB Flow (L/s)')}</span>
                <input type="number" min={100} max={20000} value={designAirLps} onChange={(e) => setDesignAirLps(Math.max(100, Number(e.target.value)))} className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white" />
              </label>
              <label className="space-y-1">
                <span className="text-[#647783] dark:text-[#94A8B6]">{t('دبی اندازه‌گیری‌شده (L/s)', 'Measured Flow (L/s)')}</span>
                <input type="number" min={100} max={20000} value={measuredAirLps} onChange={(e) => setMeasuredAirLps(Math.max(100, Number(e.target.value)))} className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white" />
              </label>
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/20 p-2.5 flex flex-col justify-center">
                <span className="text-[#647783] dark:text-[#94A8B6]">{t('انحراف بالانس (±10% آموزشی)', 'TAB Deviation')}</span>
                <span className={`text-sm font-bold font-mono-tabular ${Math.abs(tabDevPct) <= 10 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-300'}`}>
                  {tabDevPct >= 0 ? `+${tabDevPct.toFixed(1)}%` : `${tabDevPct.toFixed(1)}%`} · {Math.abs(tabDevPct) <= 10 ? t('قابل قبول', 'PASS') : t('خارج از رواداری', 'RE-BALANCE')}
                </span>
              </div>
            </div>
          </div>

          {/* Pub. 4311 Clause 39/41 Retention + NRM 3 Comparison */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-6 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-3 text-xs">
              <div className="text-sm font-bold text-[#173B59] dark:text-white">
                {t('شبیه‌ساز تحویل موقت (ماده ۳۹) و قطعی (ماده ۴۱) + آزادسازی سپرده ۱۰٪', 'Pub. 4311 Clauses 39 & 41 Retention Release Simulator (Hypothetical)')}
              </div>

              <label className="block space-y-1">
                <span className="text-[#647783] dark:text-[#94A8B6]">{t('مبلغ صورت‌وضعیت قطعی (میلیون واحد نمونه)', 'Approved Final Account (Sample M-units)')}</span>
                <input type="number" min={500} max={200000} step={500} value={finalAcctM} onChange={(e) => setFinalAcctM(Math.max(100, Number(e.target.value)))} className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white" />
              </label>

              <div className="flex flex-wrap gap-2">
                <button
 type="button"
 onClick={() => setSnagsDone((v) => !v)}
 className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
 snagsDone
 ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
 : 'border-amber-500/40 bg-[#173B59] hover:bg-[#1F4E75]/10 text-amber-700 dark:text-amber-300'
 }`}
 >
                  {snagsDone ? t('۱. تحویل موقت + رفع نقائص + قطعی تکمیل ✓', '1. Cl.39 + Snags + Final Acct ✓') : t('۱. لیست نقائص موقت باز است', '1. Provisional Snags Open')}
                </button>
                <button
 type="button"
 onClick={() => setDlpExpired((v) => !v)}
 className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
 dlpExpired
 ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
 : 'border-[#647783]/25 bg-[#F4F6F8] dark:bg-[#122333] text-[#4A6170] dark:text-[#B9C8D3]'
 }`}
 >
                  {dlpExpired ? t('۲. پایان دوره تضمین + ماده ۴۱ ✓', '2. DLP Cleared + Cl.41 Final ✓') : t('۲. در حین دوره تضمین (DLP)', '2. Inside Defect Liability Period')}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#647783]/15 dark:border-[#243B4E] text-center">
                <div className="rounded-lg bg-[#F4F6F8] dark:bg-[#122333] p-2.5">
                  <div className="text-[#647783] dark:text-[#94A8B6]">{t('کل سپرده ۱۰٪', 'Total 10%')}</div>
                  <div className="font-bold font-mono-tabular text-[#173B59] dark:text-white">{nrm3Model.retentionTotal.toLocaleString()} M</div>
                </div>
                <div className="rounded-lg bg-[#F4F6F8] dark:bg-[#122333] p-2.5">
                  <div className="text-[#647783] dark:text-[#94A8B6]">{t('آزادسازی مرحله ۱ (۵٪)', 'Stage 1 (5%)')}</div>
                  <div className="font-bold font-mono-tabular text-sky-700 dark:text-sky-400">{nrm3Model.stage1Unlock.toLocaleString()} M</div>
                </div>
                <div className="rounded-lg bg-[#F4F6F8] dark:bg-[#122333] p-2.5">
                  <div className="text-[#647783] dark:text-[#94A8B6]">{t('آزادسازی مرحله ۲ (۵٪)', 'Stage 2 (5%)')}</div>
                  <div className="font-bold font-mono-tabular text-emerald-700 dark:text-emerald-400">{nrm3Model.stage2Unlock.toLocaleString()} M</div>
                </div>
              </div>
            </div>

            {/* RICS NRM 3 30-Year Asset Lifecycle Trade-off */}
            <div className="xl:col-span-6 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-3 text-xs">
              <div className="text-sm font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#007AFF]" />
                <span>{t('تحلیل ۳۰ ساله دارایی بر پایه RICS NRM 3 (ساخت در برابر جایگزینی و O&M)', '30-Year Whole-Life Asset Trade-Off (RICS NRM 3 · Nominal Screen)')}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 rounded-lg bg-[#F4F6F8] dark:bg-[#122333] p-2.5">
                  <div className="font-bold text-rose-700 dark:text-rose-300">{t('گزینه A: سرمایه اولیه ارزان‌تر', 'Option A: Lower Initial CAPEX')}</div>
                  <label className="flex justify-between items-center gap-2">
                    <span>CAPEX (C):</span>
                    <input type="number" value={optACapex} onChange={(e) => setOptACapex(Math.max(0, Number(e.target.value)))} className="w-20 px-1.5 py-1 rounded border border-[#647783]/25 bg-white dark:bg-[#0B1722] font-mono-tabular" />
                  </label>
                  <label className="flex justify-between items-center gap-2">
                    <span>Renewal Y15 (R):</span>
                    <input type="number" value={optARenewal} onChange={(e) => setOptARenewal(Math.max(0, Number(e.target.value)))} className="w-20 px-1.5 py-1 rounded border border-[#647783]/25 bg-white dark:bg-[#0B1722] font-mono-tabular" />
                  </label>
                  <label className="flex justify-between items-center gap-2">
                    <span>M+O /yr:</span>
                    <input type="number" value={optAAnnual} onChange={(e) => setOptAAnnual(Math.max(0, Number(e.target.value)))} className="w-20 px-1.5 py-1 rounded border border-[#647783]/25 bg-white dark:bg-[#0B1722] font-mono-tabular" />
                  </label>
                  <div className="pt-1 font-bold font-mono-tabular text-sm text-[#173B59] dark:text-white">
                    30y Total = {nrm3Model.totalA.toLocaleString()} M
                  </div>
                </div>

                <div className="space-y-1.5 rounded-lg bg-[#F4F6F8] dark:bg-[#122333] p-2.5">
                  <div className="font-bold text-emerald-700 dark:text-emerald-400">{t('گزینه B: مصالح/تجهیز پربازده', 'Option B: High-Efficiency Asset')}</div>
                  <label className="flex justify-between items-center gap-2">
                    <span>CAPEX (C):</span>
                    <input type="number" value={optBCapex} onChange={(e) => setOptBCapex(Math.max(0, Number(e.target.value)))} className="w-20 px-1.5 py-1 rounded border border-[#647783]/25 bg-white dark:bg-[#0B1722] font-mono-tabular" />
                  </label>
                  <div className="flex justify-between items-center text-[#647783] dark:text-[#94A8B6]">
                    <span>Renewal Y15 (R):</span>
                    <span className="font-mono-tabular">0</span>
                  </div>
                  <label className="flex justify-between items-center gap-2">
                    <span>M+O /yr:</span>
                    <input type="number" value={optBAnnual} onChange={(e) => setOptBAnnual(Math.max(0, Number(e.target.value)))} className="w-20 px-1.5 py-1 rounded border border-[#647783]/25 bg-white dark:bg-[#0B1722] font-mono-tabular" />
                  </label>
                  <div className="pt-1 font-bold font-mono-tabular text-sm text-emerald-700 dark:text-emerald-400">
                    30y Total = {nrm3Model.totalB.toLocaleString()} M
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Paid + Zero-Cost Site & BIM Software Stack */}
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-3">
            <div className="text-sm font-bold text-[#173B59] dark:text-white">
              {t('جعبه ابزار نرم‌افزاری مدیریت کارگاه و تحویل (لایسنس رسمی و جایگزین رایگان)', 'Field Operations & Closeout Software Stack (Paid vs. Zero-Cost Open-Source)')}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {SITE_CLOSEOUT_SOFTWARE.map((sw) => (
                <div key={sw.name} className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3.5 space-y-1.5">
                  <div className="font-bold text-[#173B59] dark:text-white">{sw.name}</div>
                  <div className="text-[#0066D6] dark:text-[#64B5FF] font-semibold">
                    {uiLang === 'fa' ? sw.roleFa : sw.roleEn}
                  </div>
                  <p className="text-[#4A6170] dark:text-[#B9C8D3]">
                    {uiLang === 'fa' ? sw.licenseFa : sw.licenseEn}
                  </p>
                  <div className="pt-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                    {t('جایگزین رایگان:', 'Free Path:')} {sw.freeAlt}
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
