import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Building2,
  CheckCircle2,
  Flame,
  Layers,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Wrench,
  XCircle,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  STEEL_GRADE_PRESETS,
  compareSteelGradesAxial,
  computeSteelStressStrain,
  computeSteelTempAndWeldability,
  type SteelGradeId,
} from '../../lib/steel/steel_materials_engine';

export type SteelMaterialsLabTabId =
  | 'stress_strain_grades'
  | 'temp_weldability'
  | 'frame_anatomy_lifecycle';

interface SteelMaterialsIntroLabProps {
  langMode: LangMode;
  defaultTab?: SteelMaterialsLabTabId;
}

interface FramePartInfo {
  id: 'column' | 'girder' | 'joist' | 'brace' | 'moment_conn' | 'purlin' | 'base_plate';
  code: string;
  nameFa: string;
  nameEn: string;
  forcesFa: string;
  forcesEn: string;
  limitStateFa: string;
  limitStateEn: string;
  loadPathFa: string;
  loadPathEn: string;
  drawingTagFa: string;
  drawingTagEn: string;
  siteMistakeFa: string;
  siteMistakeEn: string;
}

const FRAME_PARTS: FramePartInfo[] = [
  {
    id: 'purlin',
    code: 'PR-1',
    nameFa: 'لاپه سقف (Roof Purlin)',
    nameEn: 'Roof Purlin (Z / C / IPE)',
    forcesFa: 'خمش دوحوره (برف/باد روی سقف شیب‌دار) و برش',
    forcesEn: 'Biaxial bending (roof gravity + wind uplift) & shear',
    limitStateFa: 'خیز بیش‌ازحد، کمانش جانبی–پیچشی بال آزاد زیر مکش باد',
    limitStateEn: 'Excessive deflection & LTB of unbraced bottom flange under wind uplift',
    loadPathFa: 'پوشش سقف ← لاپه ← تیر اصلی قاب شیب‌دار',
    loadPathEn: 'Roof sheeting -> Purlin -> Primary rafter / portal girder',
    drawingTagFa: 'علامت تیپ PR-101 در پلان تیرریزی بام (همراه میل‌مهار Sag Rod)',
    drawingTagEn: 'Tag PR-101 on roof framing plan (with sag-rod spacing)',
    siteMistakeFa: 'حذف میل‌مهار (Sag Rod) در سقف شیب‌دار که موجب کمانش جانبی و پیچش لاپه می‌شود.',
    siteMistakeEn: 'Omitting sag rods on sloped roofs, causing lateral sag and twist.',
  },
  {
    id: 'joist',
    code: 'B2',
    nameFa: 'تیر فرعی کف (Secondary Joist / Filler Beam)',
    nameEn: 'Secondary Floor Beam / Joist',
    forcesFa: 'خمش یک‌محوره ساده و برش ثقلی کف',
    forcesEn: 'Simple-span gravity bending & end shear',
    loadPathFa: 'دال کف (عرشه فولادی/کامپوزیت) ← تیر فرعی ← تیر اصلی',
    loadPathEn: 'Composite deck slab -> Secondary beam -> Primary girder',
    limitStateFa: 'خیز بهره‌برداری (L/360) و تسلیم خمشی میان‌دهانه',
    limitStateEn: 'Serviceability live-load deflection (L/360) & midspan flexure',
    drawingTagFa: 'تیپ B2 (مثلاً IPE 240) با اتصال ساده برشی دو سر در نقشه تیرریزی',
    drawingTagEn: 'Mark B2 (e.g. IPE 240 / W12×22) with simple shear tabs at ends',
    siteMistakeFa: 'برش غیراصولی بال (Cope) در محل اتصال به تیر اصلی بدون کنترل برش بلوکی و تمرکز تنش.',
    siteMistakeEn: 'Rough torch-coping flanges at girder webs without block-shear or fillet-radius control.',
  },
  {
    id: 'girder',
    code: 'G1',
    nameFa: 'تیر اصلی قاب (Primary Girder)',
    nameEn: 'Primary Frame Girder',
    forcesFa: 'خمش شدید (ثقلی + لرزه‌ای)، برش تکیه‌گاهی و کمانش جانبی',
    forcesEn: 'Combined gravity + seismic bending, high end shear, and LTB demand',
    limitStateFa: 'تشکیل مفصل پلاستیک (Mp)، کمانش جانبی–پیچشی (LTB) و لهیدگی جان',
    limitStateEn: 'Plastic moment (Mp), lateral-torsional buckling (LTB), and web yielding',
    loadPathFa: 'تیرهای فرعی + دال ← تیر اصلی ← اتصال تیر به ستون ← ستون',
    loadPathEn: 'Secondary beams -> Primary girder -> Beam-column joint -> Column',
    drawingTagFa: 'تیپ G1 در پلان طبقات (ذکر تراز روی بال بالایی TOS و پروفیل)',
    drawingTagEn: 'Mark G1 on floor plan (specifies Top-of-Steel TOS elevation & profile)',
    siteMistakeFa: 'بازشوهای تأسیساتی خودسرانه در جان تیر نزدیک تکیه‌گاه که ظرفیت برشی را نابود می‌کند.',
    siteMistakeEn: 'Unauthorized MEP web openings near supports where shear demand peaks.',
  },
  {
    id: 'moment_conn',
    code: 'MC-1',
    nameFa: 'اتصال گیردار تیر به ستون (Moment Connection)',
    nameEn: 'Beam-to-Column Moment Connection',
    forcesFa: 'انتقال لنگر خمشی از طریق کوپل کشش/فشار بال‌ها و برش از طریق جان',
    forcesEn: 'Flexural flange force couple (T/C) + web shear + column panel-zone shear',
    limitStateFa: 'گسیختگی جوش نفوذی کامل (CJP)، کمانش موضعی ورق پیوستگی و برش چشمه اتصال',
    limitStateEn: 'CJP weld fracture, continuity plate deficiency, and panel-zone yielding',
    loadPathFa: 'بال و جان تیر ← ورق‌های اتصال/جوش CJP ← چشمه اتصال ستون',
    loadPathEn: 'Beam flanges & web -> Moment plates / CJP welds -> Column panel zone',
    drawingTagFa: 'دیتیل تیپ MC-1 در شیت جزئیات اتصالات و نقشه‌های کارگاهی (Shop Drawings)',
    drawingTagEn: 'Detail MC-1 on connection sheets & fabricator shop drawings',
    siteMistakeFa: 'حذف ورق‌های پیوستگی داخل جان ستون یا اجرای جوش نفوذی بدون پشت‌بند و تست UT.',
    siteMistakeEn: 'Omitting column continuity plates or skipping UT inspection on CJP flange welds.',
  },
  {
    id: 'brace',
    code: 'BR-1',
    nameFa: 'مهاربند قطری جانبی (Lateral Brace)',
    nameEn: 'Diagonal Lateral Brace (CBF)',
    forcesFa: 'نیروی محوری خالص کششی و فشاری (تغییر جهت‌دهنده در زلزله)',
    forcesEn: 'Reversing axial tension and compression under wind/seismic lateral drift',
    limitStateFa: 'کمانش کلی فشاری (KL/r)، تسلیم کششی مقطع ناخالص و گسیختگی ورق گره (Gusset)',
    limitStateEn: 'Global flexural buckling (KL/r), gross tension yielding, and gusset rupture',
    loadPathFa: 'دیافراگم سقف ← مهاربند قطری ← ورق گره ← ستون و پی',
    loadPathEn: 'Floor diaphragm -> Diagonal brace -> Gusset plate -> Column & foundation',
    drawingTagFa: 'تیپ BR-1 در نمای محورهای مهاربندی (Elevation) با نقطه هم‌رس محورها (Work Point)',
    drawingTagEn: 'Mark BR-1 on braced-frame elevation showing centerline work points',
    siteMistakeFa: 'عدم هم‌رسی محور مهاربند، تیر و ستون که لنگر برون‌محوری ناخواسته در اتصال ایجاد می‌کند.',
    siteMistakeEn: 'Misaligned work points creating large unintended eccentric moments in the joint.',
  },
  {
    id: 'column',
    code: 'C1',
    nameFa: 'ستون فولادی (Steel Column)',
    nameEn: 'Structural Steel Column',
    forcesFa: 'فشار محوری تجمعی طبقات + خمش دوحوره (تیرستون) و اثر مرتبه دوم P–Δ',
    forcesEn: 'Accumulated axial compression + biaxial bending + second-order P-Delta',
    limitStateFa: 'کمانش کلی (غیرالاستیک/الاستیک)، کمانش موضعی بال/جان و اندرکشن P–M',
    limitStateEn: 'Global flexural buckling, flange/web local buckling, and P-M interaction',
    loadPathFa: 'تمام تیرها و مهاربندهای طبقات بالا ← ستون ← صفحه‌ستون',
    loadPathEn: 'Upper girders & braces -> Column shaft -> Base plate',
    drawingTagFa: 'جدول تیپ‌بندی ستون‌ها (Column Schedule) با تراز وصله ستون (Splice)',
    drawingTagEn: 'Column Schedule showing section transitions & splice elevations',
    siteMistakeFa: 'اجرای وصله ستون در محل حداکثر لنگر نزدیک گره تیر به جای یک‌سوم میانی ارتفاع طبقه.',
    siteMistakeEn: 'Placing column splices near beam-column joints instead of the low-moment mid-height region.',
  },
  {
    id: 'base_plate',
    code: 'BP-1',
    nameFa: 'صفحه‌ستون و بولت‌های مهاری (Base Plate & Anchors)',
    nameEn: 'Column Base Plate & Anchor Rods',
    forcesFa: 'انتقال فشار محوری، برش پایه و لنگر/کشش بلندشدگی به بتن پی',
    forcesEn: 'Axial bearing onto concrete, base shear transfer, and uplift/moment tension in anchors',
    limitStateFa: 'خردشدگی اتکایی بتن زیر صفحه، خمش ورق صفحه‌ستون و کشش/بیرون‌کشیدگی انکربولت',
    limitStateEn: 'Concrete bearing crushing, base plate yielding, and anchor-rod tension/pullout',
    loadPathFa: 'پای ستون ← سخت‌کننده‌ها و ورق صفحه‌ستون ← گروت منبسط‌شونده ← بتن پی ← خاک',
    loadPathEn: 'Column base -> Stiffeners & base plate -> Non-shrink grout -> Concrete footing -> Soil',
    drawingTagFa: 'پلان آکس‌بندی و جایگذاری بولت (Anchor Bolt Setting Plan) قبل از بتن‌ریزی پی',
    drawingTagEn: 'Anchor Bolt Setting Plan issued prior to foundation concrete pour',
    siteMistakeFa: 'برش‌کاری با هواگاز برای گشاد کردن سوراخ صفحه‌ستون به‌جای کنترل دقیق شابلون بولت، یا حذف گروت زیر صفحه.',
    siteMistakeEn: 'Torch-slotting base plate holes after poor bolt layout, or omitting non-shrink grout beneath the plate.',
  },
];

interface LifecycleStage {
  id: string;
  correctOrder: number;
  titleFa: string;
  titleEn: string;
  detailFa: string;
  detailEn: string;
}

const LIFECYCLE_STAGES: LifecycleStage[] = [
  {
    id: 'arch_system',
    correctOrder: 1,
    titleFa: '۱. تعریف نیاز معماری، بارگذاری و انتخاب سیستم باربر',
    titleEn: '1. Architectural Program, Loading & Lateral System Selection',
    detailFa: 'تعیین دهانه‌ها، کاربری، بارهای مرده/زنده/باد/زلزله و انتخاب قاب خمشی یا مهاربندی.',
    detailEn: 'Define spans, occupancy loads (D, L, W, E), and framing system.',
  },
  {
    id: 'analysis_design',
    correctOrder: 2,
    titleFa: '۲. تحلیل سازه و طراحی مقاطع و اتصالات (نقشه‌های سازه‌ای)',
    titleEn: '2. Structural Analysis & Member/Connection Design (Contract Drawings)',
    detailFa: 'مدل‌سازی، کنترل دریفت و پایداری، انتخاب پروفیل‌ها و صدور نقشه‌های محاسباتی و مشخصات فنی.',
    detailEn: 'Run analysis, verify drift/stability, size members, and issue structural contract drawings.',
  },
  {
    id: 'shop_drawings',
    correctOrder: 3,
    titleFa: '۳. تهیه و تأیید نقشه‌های کارگاهی (Shop & Erection Drawings)',
    titleEn: '3. Fabricator Shop & Erection Drawings + Engineer Approval',
    detailFa: 'ترسیم ابعاد میلی‌متری هر ورق، سوراخ پیچ، علامت جوش و کد قطعه‌بندی (Piece Mark) پیش از برش.',
    detailEn: 'Detail exact plate dimensions, hole gauges, weld symbols, and piece marks before cutting.',
  },
  {
    id: 'procurement_mill',
    correctOrder: 4,
    titleFa: '۴. تأمین مصالح و کنترل گواهی کارخانه (Mill Test Certificate)',
    titleEn: '4. Steel Procurement & Mill Test Certificate (MTC) Verification',
    detailFa: 'تطبیق رده فولاد (Fy, Fu)، ترکیب شیمیایی (CEV) و سلامت ورق‌ها پیش از ورود به خط ساخت.',
    detailEn: 'Verify steel grade (Fy, Fu), chemical composition (CEV), and plate soundness before fabrication.',
  },
  {
    id: 'fabrication_ndt',
    correctOrder: 5,
    titleFa: '۵. ساخت کارخانه‌ای، جوشکاری، کنترل کیفیت (QA/NDT) و پوشش ضدزنگ',
    titleEn: '5. Shop Fabrication, Welding, NDT Inspection & Protective Coating',
    detailFa: 'برش CNC، سوراخ‌کاری، جوشکاری مطابق WPS، آزمون‌های VT/PT/MT/UT و سندبلاست/آستر.',
    detailEn: 'CNC cutting, drilling, WPS welding, VT/MT/UT nondestructive testing, and shop primer.',
  },
  {
    id: 'erection_bolting',
    correctOrder: 6,
    titleFa: '۶. حمل، نصب در کارگاه، شاقول‌کاری و بستن پیچ‌های پرمقاومت',
    titleEn: '6. Transport, Site Erection, Plumbing & Bolt Tensioning',
    detailFa: 'تنظیم صفحه‌ستون، نصب ستون‌ها و تیرها با مهار موقت، کنترل شاقول و پیش‌تنیدگی پیچ‌ها.',
    detailEn: 'Set base plates, erect columns/beams with temporary bracing, plumb frame, and tension bolts.',
  },
  {
    id: 'final_fire_handover',
    correctOrder: 7,
    titleFa: '۷. بازرسی نهایی اتصالات کارگاهی، پوشش ضدحریق و تحویل اسکلت',
    titleEn: '7. Final Site Inspection, Fireproofing Application & Structural Handover',
    detailFa: 'بازرسی نهایی جوش/پیچ کارگاهی، تکمیل گروت‌ریزی، اجرای پوشش مقاوم حریق و صدور تأییدیه.',
    detailEn: 'Final site QA sign-off, base-plate grouting, structural fireproofing, and handover.',
  },
];

const INITIAL_SHUFFLED_IDS = [
  'shop_drawings',
  'arch_system',
  'fabrication_ndt',
  'analysis_design',
  'final_fire_handover',
  'procurement_mill',
  'erection_bolting',
];

export const SteelMaterialsIntroLab: React.FC<SteelMaterialsIntroLabProps> = ({
  langMode,
  defaultTab = 'stress_strain_grades',
}) => {
  const isFa = langMode !== 'en';
  const [activeTab, setActiveTab] = useState<SteelMaterialsLabTabId>(defaultTab);

  // ---------------- TAB 1: Stress-Strain & Grade Comparison ----------------
  const [primaryGrade, setPrimaryGrade] = useState<SteelGradeId>('ST37_S235');
  const [compareGrade, setCompareGrade] = useState<Exclude<SteelGradeId, 'CUSTOM'>>('ASTM_A992');
  const [fyInput, setFyInput] = useState<number>(240);
  const [fuInput, setFuInput] = useState<number>(370);
  const [eInput, setEInput] = useState<number>(200);
  const [epsFInput, setEpsFInput] = useState<number>(26); // percent
  const [zoomElastic, setZoomElastic] = useState<boolean>(false);

  // Axial member comparison inputs
  const [areaMm2, setAreaMm2] = useState<number>(2500);
  const [lengthM, setLengthM] = useState<number>(4.0);
  const [pServiceKn, setPServiceKn] = useState<number>(350);
  const [pFactoredKn, setPFactoredKn] = useState<number>(520);

  const handleSelectPrimaryGrade = (id: SteelGradeId) => {
    setPrimaryGrade(id);
    if (id !== 'CUSTOM') {
      const p = STEEL_GRADE_PRESETS.find((g) => g.id === id);
      if (p) {
        setFyInput(p.Fy_MPa);
        setFuInput(p.Fu_MPa);
        setEInput(p.E_GPa);
        setEpsFInput(Math.round(p.eps_f * 100));
      }
    }
  };

  const handleResetTab1 = () => {
    handleSelectPrimaryGrade('ST37_S235');
    setCompareGrade('ASTM_A992');
    setZoomElastic(false);
    setAreaMm2(2500);
    setLengthM(4.0);
    setPServiceKn(350);
    setPFactoredKn(520);
  };

  const primaryCurve = useMemo(() => {
    const preset = primaryGrade !== 'CUSTOM' ? STEEL_GRADE_PRESETS.find((g) => g.id === primaryGrade) : undefined;
    return computeSteelStressStrain({
      Fy_MPa: fyInput,
      Fu_MPa: fuInput,
      E_GPa: eInput,
      eps_sh: preset?.eps_sh ?? 0.014,
      eps_u: Math.min(0.18, Math.max(0.08, (epsFInput / 100) * 0.64)),
      eps_f: epsFInput / 100,
    });
  }, [primaryGrade, fyInput, fuInput, eInput, epsFInput]);

  const comparePreset = useMemo(
    () => STEEL_GRADE_PRESETS.find((g) => g.id === compareGrade) ?? STEEL_GRADE_PRESETS[3],
    [compareGrade]
  );

  const compareCurve = useMemo(
    () =>
      computeSteelStressStrain({
        Fy_MPa: comparePreset.Fy_MPa,
        Fu_MPa: comparePreset.Fu_MPa,
        E_GPa: comparePreset.E_GPa,
        eps_sh: comparePreset.eps_sh,
        eps_u: comparePreset.eps_u,
        eps_f: comparePreset.eps_f,
      }),
    [comparePreset]
  );

  const axialComparison = useMemo(
    () =>
      compareSteelGradesAxial(
        ['ST37_S235', 'ASTM_A36', 'ASTM_A992', 'ST52_S355'],
        areaMm2,
        lengthM,
        pServiceKn,
        pFactoredKn
      ),
    [areaMm2, lengthM, pServiceKn, pFactoredKn]
  );

  // ---------------- TAB 2: Elevated Temperature & IIW Weldability ----------------
  const [tempC, setTempC] = useState<number>(550);
  const [fy20, setFy20] = useState<number>(240);
  const [cPct, setCPct] = useState<number>(0.18);
  const [mnPct, setMnPct] = useState<number>(1.25);
  const [crMoVPct, setCrMoVPct] = useState<number>(0.08);
  const [niCuPct, setNiCuPct] = useState<number>(0.12);

  const tempWeldResult = useMemo(
    () =>
      computeSteelTempAndWeldability({
        temp_C: tempC,
        Fy20_MPa: fy20,
        E20_GPa: 200,
        C_pct: cPct,
        Mn_pct: mnPct,
        CrMoV_pct: crMoVPct,
        NiCu_pct: niCuPct,
      }),
    [tempC, fy20, cPct, mnPct, crMoVPct, niCuPct]
  );

  const applyChemPreset = (c: number, mn: number, crmov: number, nicu: number) => {
    setCPct(c);
    setMnPct(mn);
    setCrMoVPct(crmov);
    setNiCuPct(nicu);
  };

  // ---------------- TAB 3: Frame Anatomy & Lifecycle Sequencer ----------------
  const [selectedPartId, setSelectedPartId] = useState<FramePartInfo['id']>('girder');
  const selectedPart = FRAME_PARTS.find((p) => p.id === selectedPartId) ?? FRAME_PARTS[2];

  const [stageOrder, setStageOrder] = useState<string[]>(INITIAL_SHUFFLED_IDS);
  const [sequenceChecked, setSequenceChecked] = useState<boolean>(false);

  const moveStage = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= stageOrder.length) return;
    const next = [...stageOrder];
    const tmp = next[index];
    next[index] = next[target];
    next[target] = tmp;
    setStageOrder(next);
    setSequenceChecked(false);
  };

  const shuffleStages = () => {
    setStageOrder([...INITIAL_SHUFFLED_IDS]);
    setSequenceChecked(false);
  };

  const solveStages = () => {
    setStageOrder(LIFECYCLE_STAGES.map((s) => s.id));
    setSequenceChecked(true);
  };

  const stageMatches = stageOrder.map((id, idx) => {
    const st = LIFECYCLE_STAGES.find((s) => s.id === id);
    return st ? st.correctOrder === idx + 1 : false;
  });
  const stageCorrectCount = stageMatches.filter(Boolean).length;

  // ---------------- SVG Geometry Helpers (Tab 1) ----------------
  const svgW = 540;
  const svgH = 265;
  const padL = 56;
  const padR = 24;
  const padT = 22;
  const padB = 42;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const maxStrainPlot = zoomElastic ? 0.02 : 0.28;
  const maxStressPlot = Math.max(
    600,
    Math.ceil(Math.max(primaryCurve.Fu_MPa, compareCurve.Fu_MPa, 450) / 100) * 100
  );

  const mapX1 = (strain: number) => padL + (Math.min(strain, maxStrainPlot) / maxStrainPlot) * plotW;
  const mapY1 = (stress: number) => padT + plotH - (Math.min(stress, maxStressPlot) / maxStressPlot) * plotH;

  const buildCurvePath = (pts: { strain: number; stress_MPa: number }[]) => {
    if (!pts.length) return '';
    const filtered: { strain: number; stress_MPa: number }[] = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p.strain <= maxStrainPlot) {
        filtered.push(p);
      } else {
        if (i > 0 && pts[i - 1].strain < maxStrainPlot) {
          const prev = pts[i - 1];
          const frac = (maxStrainPlot - prev.strain) / (p.strain - prev.strain);
          filtered.push({
            strain: maxStrainPlot,
            stress_MPa: prev.stress_MPa + frac * (p.stress_MPa - prev.stress_MPa),
          });
        }
        break;
      }
    }
    return filtered
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX1(p.strain).toFixed(1)} ${mapY1(p.stress_MPa).toFixed(1)}`)
      .join(' ');
  };

  // ---------------- SVG Geometry Helpers (Tab 2) ----------------
  const tSvgW = 520;
  const tSvgH = 235;
  const tPadL = 52;
  const tPadR = 24;
  const tPadT = 22;
  const tPadB = 40;
  const tPlotW = tSvgW - tPadL - tPadR;
  const tPlotH = tSvgH - tPadT - tPadB;

  const mapXT = (temp: number) => tPadL + ((temp - 20) / 980) * tPlotW;
  const mapYT = (k: number) => tPadT + tPlotH - k * tPlotH;

  const kyPath = tempWeldResult.tempCurve
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapXT(pt.tempC).toFixed(1)} ${mapYT(pt.ky).toFixed(1)}`)
    .join(' ');
  const kEPath = tempWeldResult.tempCurve
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapXT(pt.tempC).toFixed(1)} ${mapYT(pt.kE).toFixed(1)}`)
    .join(' ');

  return (
    <section className="bg-white dark:bg-[#122333] border border-[#647783]/25 dark:border-[#243B4E] rounded-2xl overflow-hidden shadow-xs">
      {/* Header Bar */}
      <div className="bg-[#173B59] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#007AFF]">
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span>
              {isFa
                ? 'آزمایشگاه مجازی تعاملی مبانی و رفتار مصالح فولاد (فاز ۳)'
                : 'Interactive Steel Fundamentals & Material Behavior Virtual Lab (Phase 3)'}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold tracking-tight">
            {isFa
              ? 'شبیه‌ساز زنده منحنی تنش–کرنش، حریق/جوش‌پذیری و کالبدشکافی اسکلت فولادی'
              : 'Live Stress–Strain, Fire/Weldability & Steel Skeleton Explorer'}
          </h3>
        </div>
        <span className="text-[11px] font-semibold bg-white/10 border border-white/20 px-2.5 py-1 rounded-lg text-slate-100">
          {isFa ? 'موتور تحلیلی SI · آموزشی' : 'Pure SI Engine · Educational'}
        </span>
      </div>

      {/* Tab Navigation */}
      <div className="bg-[#F4F6F8] dark:bg-[#0B1722] border-b border-[#647783]/20 dark:border-[#243B4E] px-4 py-2.5 flex flex-wrap gap-2">
        {(
          [
            {
              id: 'stress_strain_grades',
              fa: '۱. تنش–کرنش و مقایسه رده‌ها',
              en: '1. Stress–Strain & Grade Compare',
              icon: <Activity className="w-4 h-4 shrink-0" />,
            },
            {
              id: 'temp_weldability',
              fa: '۲. رفتار در حریق و جوش‌پذیری (CEV)',
              en: '2. Fire Softening & Weldability',
              icon: <Flame className="w-4 h-4 shrink-0" />,
            },
            {
              id: 'frame_anatomy_lifecycle',
              fa: '۳. کالبدشکافی اسکلت و چرخه مهندسی',
              en: '3. Frame Anatomy & Lifecycle',
              icon: <Building2 className="w-4 h-4 shrink-0" />,
            },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
 active
 ? 'bg-[#173B59] text-white shadow-xs'
 : 'bg-white dark:bg-[#122333] text-[#173B59] dark:text-slate-200 border border-[#647783]/25 hover:border-[#007AFF]/65'
 }`}
 >
              <span className={active ? 'text-[#007AFF]' : 'text-[#647783]'}>{tab.icon}</span>
              <span>{isFa ? tab.fa : tab.en}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="p-5 space-y-5">
        {/* ======================== TAB 1 ======================== */}
        {activeTab === 'stress_strain_grades' && (
          <div className="space-y-5">
            {/* Controls Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left Controls */}
              <div className="lg:col-span-5 bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] rounded-xl p-4 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#173B59] dark:text-slate-100">
                    {isFa ? 'پارامترهای فولاد اصلی و مقایسه' : 'Primary & Reference Grade Controls'}
                  </span>
                  <button
 type="button"
 onClick={handleResetTab1}
 className="inline-flex items-center gap-1 text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer"
 >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {isFa ? 'بازنشانی' : 'Reset'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label className="space-y-1 text-xs">
                    <span className="font-bold text-[#173B59] dark:text-slate-200 block">
                      {isFa ? 'رده اصلی (آبی نفتی)' : 'Primary Grade (Navy)'}
                    </span>
                    <select
                      value={primaryGrade}
                      onChange={(e) => handleSelectPrimaryGrade(e.target.value as SteelGradeId)}
                      className="w-full rounded-lg border border-[#647783]/30 bg-white dark:bg-[#122333] px-2.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
                    >
                      {STEEL_GRADE_PRESETS.map((g) => (
                        <option key={g.id} value={g.id}>
                          {isFa ? g.nameFa : g.nameEn}
                        </option>
                      ))}
                      <option value="CUSTOM">{isFa ? 'دلخواه (Custom)' : 'Custom Parameters'}</option>
                    </select>
                  </label>

                  <label className="space-y-1 text-xs">
                    <span className="font-bold text-[#0066D6] dark:text-[#64B5FF] block">
                      {isFa ? 'رده مقایسه (طلایی)' : 'Compare Grade (Gold)'}
                    </span>
                    <select
                      value={compareGrade}
                      onChange={(e) => setCompareGrade(e.target.value as Exclude<SteelGradeId, 'CUSTOM'>)}
                      className="w-full rounded-lg border border-[#647783]/30 bg-white dark:bg-[#122333] px-2.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
                    >
                      {STEEL_GRADE_PRESETS.map((g) => (
                        <option key={g.id} value={g.id}>
                          {isFa ? g.nameFa : g.nameEn}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Sliders */}
                <div className="space-y-2.5 pt-1">
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                      <span>{isFa ? 'تنش تسلیم Fy' : 'Yield Stress Fy'}</span>
                      <span dir="ltr" className="font-mono font-bold text-[#173B59] dark:text-[#64B5FF]">
                        {fyInput} MPa
                      </span>
                    </div>
                    <input
                      type="range"
                      min={180}
                      max={690}
                      step={5}
                      value={fyInput}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setPrimaryGrade('CUSTOM');
                        setFyInput(v);
                        if (fuInput < v + 30) setFuInput(v + 60);
                      }}
                      className="w-full accent-[#173B59] cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                      <span>{isFa ? 'تنش نهایی Fu' : 'Ultimate Stress Fu'}</span>
                      <span dir="ltr" className="font-mono font-bold text-[#173B59] dark:text-[#64B5FF]">
                        {fuInput} MPa
                      </span>
                    </div>
                    <input
                      type="range"
                      min={240}
                      max={850}
                      step={5}
                      value={fuInput}
                      onChange={(e) => {
                        setPrimaryGrade('CUSTOM');
                        setFuInput(Number(e.target.value));
                      }}
                      className="w-full accent-[#173B59] cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                        <span>{isFa ? 'مدول E' : 'Modulus E'}</span>
                        <span dir="ltr" className="font-mono font-bold">
                          {eInput} GPa
                        </span>
                      </div>
                      <input
                        type="range"
                        min={180}
                        max={220}
                        step={1}
                        value={eInput}
                        onChange={(e) => {
                          setPrimaryGrade('CUSTOM');
                          setEInput(Number(e.target.value));
                        }}
                        className="w-full accent-[#007AFF] cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                        <span>{isFa ? 'ازدیاد طول εf' : 'Elongation εf'}</span>
                        <span dir="ltr" className="font-mono font-bold">
                          {epsFInput}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={12}
                        max={28}
                        step={1}
                        value={epsFInput}
                        onChange={(e) => {
                          setPrimaryGrade('CUSTOM');
                          setEpsFInput(Number(e.target.value));
                        }}
                        className="w-full accent-[#007AFF] cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* Zoom Toggle */}
                <div className="flex items-center justify-between pt-2 border-t border-[#647783]/20">
                  <span className="text-xs font-bold text-[#647783] dark:text-[#94A8B6]">
                    {isFa ? 'مقیاس محور کرنش:' : 'Strain Axis Scale:'}
                  </span>
                  <div className="inline-flex rounded-lg border border-[#647783]/30 overflow-hidden bg-white dark:bg-[#122333]">
                    <button
 type="button"
 onClick={() => setZoomElastic(false)}
 className={`px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
 !zoomElastic ? 'bg-[#173B59] text-white' : 'text-[#647783] dark:text-slate-300'
 }`}
 >
                      {isFa ? 'کامل (0–28%)' : 'Full (0–28%)'}
                    </button>
                    <button
 type="button"
 onClick={() => setZoomElastic(true)}
 className={`px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
 zoomElastic ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white' : 'text-[#647783] dark:text-slate-300'
 }`}
 >
                      {isFa ? 'زوم الاستیک (0–2%)' : 'Elastic Zoom (0–2%)'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Computed SVG Plot */}
              <div className="lg:col-span-7 bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] rounded-xl p-3.5 flex flex-col justify-between gap-2">
                {!primaryCurve.ok ? (
                  <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-800 text-xs font-bold text-rose-800 dark:text-rose-200 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{isFa ? primaryCurve.errorFa : primaryCurve.errorEn}</span>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] px-1">
                      <span className="font-extrabold text-[#173B59] dark:text-slate-100">
                        {isFa
                          ? 'نمودار محاسبه‌شده تنش–کرنش مهندسی (σ–ε)'
                          : 'Computed Engineering Stress–Strain Diagram (σ–ε)'}
                      </span>
                      <div className="flex items-center gap-3 font-bold">
                        <span className="inline-flex items-center gap-1.5 text-[#173B59] dark:text-sky-300">
                          <span className="w-3 h-0.5 bg-[#173B59] dark:bg-sky-400 inline-block" />
                          {isFa ? 'اصلی' : 'Primary'} (Fy={primaryCurve.Fy_MPa})
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[#0066D6] dark:text-[#64B5FF]">
                          <span className="w-3 h-0.5 bg-[#007AFF] inline-block" />
                          {comparePreset.id.replace('_', ' ')} (Fy={compareCurve.Fy_MPa})
                        </span>
                      </div>
                    </div>

                    <svg
                      viewBox={`0 0 ${svgW} ${svgH}`}
                      className="w-full h-auto"
                      role="img"
                      aria-label="Computed Steel Stress-Strain Comparison"
                    >
                      <rect
                        x="0"
                        y="0"
                        width={svgW}
                        height={svgH}
                        rx="10"
                        className="fill-white dark:fill-[#122333]"
                      />
                      {/* Horizontal gridlines */}
                      {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                        const stressVal = Math.round(maxStressPlot * frac);
                        const y = mapY1(stressVal);
                        return (
                          <g key={`gy-${frac}`}>
                            <line
                              x1={padL}
                              y1={y}
                              x2={svgW - padR}
                              y2={y}
                              stroke="#647783"
                              strokeOpacity="0.2"
                              strokeDasharray={frac === 0 ? undefined : '3 3'}
                            />
                            <text
                              x={padL - 8}
                              y={y + 3.5}
                              textAnchor="end"
                              className="fill-[#647783] dark:fill-[#94A8B6] text-[10px] font-mono"
                            >
                              {stressVal}
                            </text>
                          </g>
                        );
                      })}

                      {/* Vertical gridlines */}
                      {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                        const strainVal = maxStrainPlot * frac;
                        const x = mapX1(strainVal);
                        return (
                          <g key={`gx-${frac}`}>
                            <line
                              x1={x}
                              y1={padT}
                              x2={x}
                              y2={padT + plotH}
                              stroke="#647783"
                              strokeOpacity="0.18"
                              strokeDasharray={frac === 0 ? undefined : '3 3'}
                            />
                            <text
                              x={x}
                              y={padT + plotH + 15}
                              textAnchor="middle"
                              className="fill-[#647783] dark:fill-[#94A8B6] text-[10px] font-mono"
                            >
                              {(strainVal * 100).toFixed(zoomElastic ? 1 : 0)}%
                            </text>
                          </g>
                        );
                      })}

                      {/* Axes */}
                      <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#647783" strokeWidth="1.6" />
                      <line
                        x1={padL}
                        y1={padT + plotH}
                        x2={svgW - padR}
                        y2={padT + plotH}
                        stroke="#647783"
                        strokeWidth="1.6"
                      />

                      {/* Compare curve (Gold) */}
                      <path
                        d={buildCurvePath(compareCurve.points)}
                        fill="none"
                        stroke="#007AFF"
                        strokeWidth="2.4"
                        strokeDasharray="6 3"
                      />

                      {/* Primary curve (Navy) */}
                      <path
                        d={buildCurvePath(primaryCurve.points)}
                        fill="none"
                        stroke="#173B59"
                        strokeWidth="3"
                        className="dark:stroke-[#7BB4E0]"
                      />

                      {/* Yield point marker (primary) */}
                      {primaryCurve.eps_y <= maxStrainPlot && (
                        <g>
                          <line
                            x1={padL}
                            y1={mapY1(primaryCurve.Fy_MPa)}
                            x2={mapX1(primaryCurve.eps_y)}
                            y2={mapY1(primaryCurve.Fy_MPa)}
                            stroke="#007AFF"
                            strokeWidth="1.2"
                            strokeDasharray="3 3"
                          />
                          <circle
                            cx={mapX1(primaryCurve.eps_y)}
                            cy={mapY1(primaryCurve.Fy_MPa)}
                            r="4.5"
                            fill="#007AFF"
                            stroke="#173B59"
                            strokeWidth="1.4"
                          />
                        </g>
                      )}

                      {/* Peak Fu marker (primary) */}
                      {primaryCurve.eps_u <= maxStrainPlot && (
                        <circle
                          cx={mapX1(primaryCurve.eps_u)}
                          cy={mapY1(primaryCurve.Fu_MPa)}
                          r="4.5"
                          fill="#173B59"
                          stroke="#FFFFFF"
                          strokeWidth="1.4"
                        />
                      )}

                      {/* Axis titles */}
                      <text
                        x={padL + plotW / 2}
                        y={svgH - 7}
                        textAnchor="middle"
                        className="fill-[#173B59] dark:fill-slate-300 text-[10px] font-bold"
                      >
                        {isFa ? 'کرنش مهندسی ε (%)' : 'Engineering Strain ε (%)'}
                      </text>
                      <text
                        x={14}
                        y={padT + plotH / 2}
                        textAnchor="middle"
                        transform={`rotate(-90 14 ${padT + plotH / 2})`}
                        className="fill-[#173B59] dark:fill-slate-300 text-[10px] font-bold"
                      >
                        σ (MPa)
                      </text>
                    </svg>

                    {/* Computed KPI Strip */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-center">
                      {[
                        {
                          label: 'εy',
                          val: `${(primaryCurve.eps_y * 100).toFixed(3)}%`,
                          sub: isFa ? 'کرنش تسلیم' : 'Yield strain',
                        },
                        {
                          label: 'G',
                          val: `${primaryCurve.G_GPa.toFixed(1)} GPa`,
                          sub: isFa ? 'مدول برشی' : 'Shear mod.',
                        },
                        {
                          label: 'Fu / Fy',
                          val: primaryCurve.Fu_to_Fy.toFixed(2),
                          sub: isFa ? 'سخت‌شوندگی' : 'Hardening',
                        },
                        {
                          label: 'ur',
                          val: `${primaryCurve.resilience_MJm3.toFixed(3)}`,
                          sub: 'MJ/m³',
                        },
                        {
                          label: 'UT',
                          val: `${primaryCurve.toughness_MJm3.toFixed(1)}`,
                          sub: isFa ? 'چقرمگی MJ/m³' : 'Toughness',
                        },
                        {
                          label: 'εf / εy',
                          val: `${Math.round(primaryCurve.ductilityIndex)}×`,
                          sub: isFa ? 'شاخص شکل‌پذیری' : 'Ductility',
                        },
                      ].map((kpi) => (
                        <div
                          key={kpi.label}
                          className="bg-white dark:bg-[#122333] border border-[#647783]/20 rounded-lg px-2 py-1.5"
                        >
                          <div className="text-[10px] font-bold text-[#647783] dark:text-[#94A8B6]">{kpi.label}</div>
                          <div dir="ltr" className="text-xs font-extrabold font-mono text-[#173B59] dark:text-[#64B5FF]">
                            {kpi.val}
                          </div>
                          <div className="text-[9.5px] text-[#647783] dark:text-slate-400 truncate">{kpi.sub}</div>
                        </div>
                      ))}
                    </div>

                    {/* Seismic Ductility Verdict */}
                    <div
                      className={`px-3 py-2 rounded-lg border text-xs font-semibold flex items-start gap-2 ${
                        primaryCurve.meetsSeismicDuctility
                          ? 'bg-[#173B59]/5 dark:bg-[#173B59]/25 border-[#173B59]/25 text-[#173B59] dark:text-slate-100'
                          : 'bg-amber-50 dark:bg-amber-950/30 border-[#007AFF] text-amber-950 dark:text-amber-200'
                      }`}
                    >
                      {primaryCurve.meetsSeismicDuctility ? (
                        <CheckCircle2 className="w-4 h-4 text-[#173B59] dark:text-[#007AFF] shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-[#007AFF] shrink-0 mt-0.5" />
                      )}
                      <span>{isFa ? primaryCurve.seismicNoteFa : primaryCurve.seismicNoteEn}</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Axial Grade Comparator — Proving Stiffness Invariance vs Strength Scaling */}
            <div className="bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-extrabold text-[#173B59] dark:text-slate-100">
                    {isFa
                      ? 'آزمایش مقایسه رده‌های فولاد روی عضو کششی یکسان (ثابت ماندن E و تغییرشکل الاستیک)'
                      : 'Multi-Grade Tension Member Comparator (Constant E Stiffness vs. Scaled Fy Capacity)'}
                  </h4>
                  <p className="text-xs text-[#647783] dark:text-[#94A8B6]">
                    {isFa
                      ? 'با تغییر بار بهره‌برداری و بار ضریب‌دار ببینید چرا ارتقای ST37 به A992 یا ST52 ظرفیت LRFD را بالا می‌برد ولی تغییرطول الاستیک δ تغییر نمی‌کند.'
                      : 'Adjust service and factored loads to see why upgrading from ST37 to A992/ST52 raises LRFD capacity while elastic elongation δ remains identical.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="font-bold text-slate-700 dark:text-slate-200 flex justify-between">
                    <span>Ag (mm²)</span>
                    <span dir="ltr" className="font-mono text-[#173B59] dark:text-[#64B5FF]">{areaMm2}</span>
                  </span>
                  <input
                    type="range"
                    min={800}
                    max={6000}
                    step={100}
                    value={areaMm2}
                    onChange={(e) => setAreaMm2(Number(e.target.value))}
                    className="w-full accent-[#173B59] cursor-pointer"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold text-slate-700 dark:text-slate-200 flex justify-between">
                    <span>L (m)</span>
                    <span dir="ltr" className="font-mono text-[#173B59] dark:text-[#64B5FF]">{lengthM.toFixed(1)}</span>
                  </span>
                  <input
                    type="range"
                    min={1.5}
                    max={10.0}
                    step={0.5}
                    value={lengthM}
                    onChange={(e) => setLengthM(Number(e.target.value))}
                    className="w-full accent-[#173B59] cursor-pointer"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold text-slate-700 dark:text-slate-200 flex justify-between">
                    <span>{isFa ? 'بار بهره‌برداری' : 'Service P'} (kN)</span>
                    <span dir="ltr" className="font-mono text-[#173B59] dark:text-[#64B5FF]">{pServiceKn}</span>
                  </span>
                  <input
                    type="range"
                    min={50}
                    max={900}
                    step={25}
                    value={pServiceKn}
                    onChange={(e) => setPServiceKn(Number(e.target.value))}
                    className="w-full accent-[#007AFF] cursor-pointer"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold text-slate-700 dark:text-slate-200 flex justify-between">
                    <span>{isFa ? 'بار ضریب‌دار Pu' : 'Factored Pu'} (kN)</span>
                    <span dir="ltr" className="font-mono text-[#173B59] dark:text-[#64B5FF]">{pFactoredKn}</span>
                  </span>
                  <input
                    type="range"
                    min={100}
                    max={1400}
                    step={25}
                    value={pFactoredKn}
                    onChange={(e) => setPFactoredKn(Number(e.target.value))}
                    className="w-full accent-[#007AFF] cursor-pointer"
                  />
                </label>
              </div>

              {axialComparison.ok && (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse bg-white dark:bg-[#122333] rounded-xl overflow-hidden border border-[#647783]/20">
                    <thead>
                      <tr className="bg-[#173B59] text-white text-[11px]">
                        <th className="py-2 px-3 text-start">{isFa ? 'رده فولاد' : 'Steel Grade'}</th>
                        <th className="py-2 px-2 text-center">Fy / Fu (MPa)</th>
                        <th className="py-2 px-2 text-center">{isFa ? 'تغییرطول δ (mm)' : 'Elongation δ (mm)'}</th>
                        <th className="py-2 px-2 text-center">{isFa ? 'ظرفیت φPn (kN)' : 'LRFD φPn (kN)'}</th>
                        <th className="py-2 px-2 text-center">{isFa ? 'نسبت تقاضا/ظرفیت' : 'DCR (Pu/φPn)'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#647783]/15">
                      {axialComparison.rows.map((row) => {
                        const ok = row.dcrLRFD <= 1.0;
                        return (
                          <tr key={row.preset.id} className="hover:bg-[#F4F6F8]/70 dark:hover:bg-[#173B59]/20">
                            <td className="py-2 px-3 font-bold text-[#173B59] dark:text-slate-100">
                              {row.preset.id.replace('_', ' ')}
                              <span className="block text-[10px] font-normal text-[#647783] dark:text-slate-400">
                                {row.preset.codeFamily}
                              </span>
                            </td>
                            <td dir="ltr" className="py-2 px-2 text-center font-mono">
                              {row.preset.Fy_MPa} / {row.preset.Fu_MPa}
                            </td>
                            <td dir="ltr" className="py-2 px-2 text-center font-mono font-bold text-[#173B59] dark:text-[#64B5FF]">
                              {row.elasticElongation_mm.toFixed(2)} mm
                            </td>
                            <td dir="ltr" className="py-2 px-2 text-center font-mono font-semibold">
                              {row.lrfdGrossCapacity_kN.toFixed(0)} kN
                            </td>
                            <td className="py-2 px-2 text-center">
                              <span
                                dir="ltr"
                                className={`inline-block px-2 py-0.5 rounded-md font-mono font-bold text-[11px] ${
                                  ok
                                    ? 'bg-[#173B59]/10 text-[#173B59] dark:bg-[#173B59]/40 dark:text-sky-200'
                                    : 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
                                }`}
                              >
                                {row.dcrLRFD.toFixed(2)} {ok ? 'OK' : 'NG'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================== TAB 2 ======================== */}
        {activeTab === 'temp_weldability' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Elevated Temp Controls & Chart */}
              <div className="lg:col-span-7 bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#173B59] dark:text-slate-100">
                    {isFa
                      ? 'منحنی افت مقاومت و سختی فولاد در حریق (مبنای آموزشی EN 1993-1-2)'
                      : 'Elevated-Temperature Strength & Stiffness Retention (EN 1993-1-2 Educational)'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { t: 20, label: '20°C' },
                      { t: 350, label: '350°C' },
                      { t: 550, label: '550°C' },
                      { t: 700, label: '700°C' },
                    ].map((p) => (
                      <button
 key={p.t}
 type="button"
 onClick={() => setTempC(p.t)}
 className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold cursor-pointer ${
 tempC === p.t
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white'
 : 'bg-white dark:bg-[#122333] text-[#173B59] dark:text-slate-300 border border-[#647783]/25'
 }`}
 >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="space-y-1">
                    <span className="font-bold text-slate-700 dark:text-slate-200 flex justify-between">
                      <span>{isFa ? 'دمای فولاد θ' : 'Steel Temperature θ'}</span>
                      <span dir="ltr" className="font-mono font-extrabold text-[#173B59] dark:text-[#64B5FF]">
                        {tempC} °C
                      </span>
                    </span>
                    <input
                      type="range"
                      min={20}
                      max={900}
                      step={10}
                      value={tempC}
                      onChange={(e) => setTempC(Number(e.target.value))}
                      className="w-full accent-[#007AFF] cursor-pointer"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-slate-700 dark:text-slate-200 block">
                      {isFa ? 'تنش تسلیم محیط Fy,20' : 'Ambient Yield Fy,20'}
                    </span>
                    <select
                      value={fy20}
                      onChange={(e) => setFy20(Number(e.target.value))}
                      className="w-full rounded-lg border border-[#647783]/30 bg-white dark:bg-[#122333] px-2.5 py-1.5 text-xs font-mono font-bold text-slate-800 dark:text-slate-100"
                    >
                      <option value={240}>240 MPa (ST37)</option>
                      <option value={250}>250 MPa (A36)</option>
                      <option value={345}>345 MPa (A992)</option>
                      <option value={355}>355 MPa (ST52)</option>
                      <option value={450}>450 MPa (A572 Gr.65)</option>
                    </select>
                  </label>
                </div>

                <svg
                  viewBox={`0 0 ${tSvgW} ${tSvgH}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label="Steel Elevated Temperature Reduction Factors"
                >
                  <rect x="0" y="0" width={tSvgW} height={tSvgH} rx="10" className="fill-white dark:fill-[#122333]" />
                  {[0, 0.25, 0.5, 0.75, 1].map((k) => (
                    <g key={`tk-${k}`}>
                      <line
                        x1={tPadL}
                        y1={mapYT(k)}
                        x2={tSvgW - tPadR}
                        y2={mapYT(k)}
                        stroke="#647783"
                        strokeOpacity="0.2"
                        strokeDasharray={k === 0 ? undefined : '3 3'}
                      />
                      <text
                        x={tPadL - 7}
                        y={mapYT(k) + 3.5}
                        textAnchor="end"
                        className="fill-[#647783] dark:fill-[#94A8B6] text-[10px] font-mono"
                      >
                        {Math.round(k * 100)}%
                      </text>
                    </g>
                  ))}
                  {[100, 300, 500, 700, 900].map((t) => (
                    <g key={`tt-${t}`}>
                      <line
                        x1={mapXT(t)}
                        y1={tPadT}
                        x2={mapXT(t)}
                        y2={tPadT + tPlotH}
                        stroke="#647783"
                        strokeOpacity="0.16"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={mapXT(t)}
                        y={tPadT + tPlotH + 14}
                        textAnchor="middle"
                        className="fill-[#647783] dark:fill-[#94A8B6] text-[10px] font-mono"
                      >
                        {t}°
                      </text>
                    </g>
                  ))}

                  {/* 550°C critical fire reference */}
                  <line
                    x1={mapXT(550)}
                    y1={tPadT}
                    x2={mapXT(550)}
                    y2={tPadT + tPlotH}
                    stroke="#B91C1C"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                  <text x={mapXT(550) + 4} y={tPadT + 11} className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">
                    550°C
                  </text>

                  {/* Curves */}
                  <path d={kEPath} fill="none" stroke="#007AFF" strokeWidth="2.5" strokeDasharray="5 3" />
                  <path d={kyPath} fill="none" stroke="#173B59" strokeWidth="3" className="dark:stroke-[#7BB4E0]" />

                  {/* Active cursor */}
                  <line
                    x1={mapXT(tempC)}
                    y1={tPadT}
                    x2={mapXT(tempC)}
                    y2={tPadT + tPlotH}
                    stroke="#173B59"
                    strokeOpacity="0.45"
                    strokeWidth="1.4"
                  />
                  <circle cx={mapXT(tempC)} cy={mapYT(tempWeldResult.ky)} r="4.5" fill="#173B59" stroke="#FFFFFF" strokeWidth="1.5" />
                  <circle cx={mapXT(tempC)} cy={mapYT(tempWeldResult.kE)} r="4.5" fill="#007AFF" stroke="#173B59" strokeWidth="1.5" />

                  <text
                    x={tPadL + tPlotW / 2}
                    y={tSvgH - 6}
                    textAnchor="middle"
                    className="fill-[#173B59] dark:fill-slate-300 text-[10px] font-bold"
                  >
                    {isFa ? 'دمای فولاد θ (°C) — آبی: ky,θ (تسلیم) · طلایی: kE,θ (سختی)' : 'Steel Temp θ (°C) — Navy: ky,θ (Yield) · Gold: kE,θ (Modulus)'}
                  </text>
                </svg>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  <div className="bg-white dark:bg-[#122333] border border-[#647783]/20 rounded-lg p-2">
                    <div className="text-[10px] text-[#647783]">ky,θ</div>
                    <div dir="ltr" className="text-sm font-extrabold font-mono text-[#173B59] dark:text-sky-300">
                      {(tempWeldResult.ky * 100).toFixed(0)}%
                    </div>
                  </div>
                  <div className="bg-white dark:bg-[#122333] border border-[#647783]/20 rounded-lg p-2">
                    <div className="text-[10px] text-[#647783]">Fy,θ</div>
                    <div dir="ltr" className="text-sm font-extrabold font-mono text-[#173B59] dark:text-sky-300">
                      {tempWeldResult.Fy_temp_MPa.toFixed(0)} MPa
                    </div>
                  </div>
                  <div className="bg-white dark:bg-[#122333] border border-[#647783]/20 rounded-lg p-2">
                    <div className="text-[10px] text-[#647783]">kE,θ</div>
                    <div dir="ltr" className="text-sm font-extrabold font-mono text-[#0066D6] dark:text-[#64B5FF]">
                      {(tempWeldResult.kE * 100).toFixed(0)}%
                    </div>
                  </div>
                  <div className="bg-white dark:bg-[#122333] border border-[#647783]/20 rounded-lg p-2">
                    <div className="text-[10px] text-[#647783]">Eθ</div>
                    <div dir="ltr" className="text-sm font-extrabold font-mono text-[#0066D6] dark:text-[#64B5FF]">
                      {tempWeldResult.E_temp_GPa.toFixed(0)} GPa
                    </div>
                  </div>
                </div>

                <div className="text-xs font-semibold text-[#173B59] dark:text-slate-200 bg-white dark:bg-[#122333] border border-[#647783]/20 rounded-lg p-2.5">
                  {isFa ? tempWeldResult.fireStatusFa : tempWeldResult.fireStatusEn}
                </div>
              </div>

              {/* Right: IIW CEV Weldability Panel */}
              <div className="lg:col-span-5 bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] rounded-xl p-4 flex flex-col justify-between gap-3">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#173B59] dark:text-slate-100 flex items-center gap-1.5">
                      <Wrench className="w-4 h-4 text-[#007AFF]" />
                      {isFa ? 'کربن معادل و جوش‌پذیری (IIW CEV)' : 'Carbon Equivalent & Weldability (IIW)'}
                    </span>
                  </div>

                  {/* Quick Chemical Presets */}
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: 'ST37', c: 0.17, mn: 0.85, cmv: 0.04, nc: 0.08 },
                      { label: 'A992', c: 0.18, mn: 1.25, cmv: 0.08, nc: 0.12 },
                      { label: 'ST52', c: 0.19, mn: 1.4, cmv: 0.1, nc: 0.15 },
                      { label: isFa ? 'ورق پرکربن' : 'High-C', c: 0.28, mn: 1.45, cmv: 0.2, nc: 0.2 },
                    ].map((pr) => (
                      <button
 key={pr.label}
 type="button"
 onClick={() => applyChemPreset(pr.c, pr.mn, pr.cmv, pr.nc)}
 className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/25 text-[11px] font-bold text-[#173B59] dark:text-slate-200 hover:border-[#007AFF]/65 cursor-pointer"
 >
                        {pr.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2.5 text-xs">
                    {[
                      { label: 'C (%)', val: cPct, set: setCPct, min: 0.05, max: 0.45, step: 0.01 },
                      { label: 'Mn (%)', val: mnPct, set: setMnPct, min: 0.2, max: 1.8, step: 0.05 },
                      { label: 'Cr + Mo + V (%)', val: crMoVPct, set: setCrMoVPct, min: 0, max: 0.6, step: 0.02 },
                      { label: 'Ni + Cu (%)', val: niCuPct, set: setNiCuPct, min: 0, max: 0.8, step: 0.02 },
                    ].map((el) => (
                      <div key={el.label}>
                        <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200">
                          <span dir="ltr">{el.label}</span>
                          <span dir="ltr" className="font-mono font-bold text-[#173B59] dark:text-[#64B5FF]">
                            {el.val.toFixed(2)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={el.min}
                          max={el.max}
                          step={el.step}
                          value={el.val}
                          onChange={(e) => el.set(Number(e.target.value))}
                          className="w-full accent-[#173B59] cursor-pointer"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* CEV Readout Card */}
                <div className="bg-white dark:bg-[#122333] border border-[#647783]/25 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#647783] dark:text-[#94A8B6]">
                      CEV = C + Mn/6 + (Cr+Mo+V)/5 + (Ni+Cu)/15
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span dir="ltr" className="text-2xl font-black font-mono text-[#173B59] dark:text-[#64B5FF]">
                      {tempWeldResult.cev.toFixed(3)}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${
                        tempWeldResult.weldabilityClass === 'excellent'
                          ? 'bg-[#173B59] text-white'
                          : tempWeldResult.weldabilityClass === 'moderate_preheat'
                          ? 'bg-[#007AFF] text-white'
                          : 'bg-rose-700 text-white'
                      }`}
                    >
                      {tempWeldResult.weldabilityClass === 'excellent'
                        ? isFa
                          ? 'جوش‌پذیری عالی'
                          : 'Excellent'
                        : tempWeldResult.weldabilityClass === 'moderate_preheat'
                        ? isFa
                          ? 'نیاز به پیش‌گرمایش کنترل‌شده'
                          : 'Moderate / Preheat'
                        : isFa
                        ? 'خطر ترک هیدروژنی بالا'
                        : 'High Crack Risk'}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {isFa ? tempWeldResult.weldabilityFa : tempWeldResult.weldabilityEn}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================== TAB 3 ======================== */}
        {activeTab === 'frame_anatomy_lifecycle' && (
          <div className="space-y-6">
            {/* Part A: Interactive Clickable Steel Frame Anatomy */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7 bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#173B59] dark:text-slate-100 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-[#007AFF]" />
                    {isFa
                      ? 'روی هر عضو اسکلت فولادی کلیک کنید تا نقش باربری و خطای رایج آن نمایش داده شود'
                      : 'Click any steel skeleton component to inspect load path, limit states & site pitfalls'}
                  </span>
                </div>

                {/* Clickable SVG Frame */}
                <svg viewBox="0 0 520 260" className="w-full h-auto" role="img" aria-label="Interactive Steel Frame Anatomy">
                  <rect x="0" y="0" width="520" height="260" rx="10" className="fill-white dark:fill-[#122333]" />
                  {/* Ground line */}
                  <line x1="25" y1="226" x2="495" y2="226" stroke="#647783" strokeWidth="2" strokeDasharray="6 4" />
                  {/* Concrete Footings */}
                  {[85, 255, 425].map((cx) => (
                    <rect
                      key={`ft-${cx}`}
                      x={cx - 32}
                      y="226"
                      width="64"
                      height="20"
                      rx="3"
                      fill="#647783"
                      fillOpacity="0.3"
                      stroke="#647783"
                      strokeWidth="1.4"
                    />
                  ))}

                  {/* Columns (clickable) */}
                  {[85, 255, 425].map((cx) => (
                    <g
                      key={`col-${cx}`}
                      onClick={() => setSelectedPartId('column')}
                      className="cursor-pointer"
                    >
                      <rect
                        x={cx - 7}
                        y="56"
                        width="14"
                        height="160"
                        rx="2"
                        fill={selectedPartId === 'column' ? '#007AFF' : '#173B59'}
                      />
                    </g>
                  ))}

                  {/* Base Plates (clickable) */}
                  {[85, 255, 425].map((cx) => (
                    <g
                      key={`bp-${cx}`}
                      onClick={() => setSelectedPartId('base_plate')}
                      className="cursor-pointer"
                    >
                      <rect
                        x={cx - 22}
                        y="214"
                        width="44"
                        height="11"
                        rx="2"
                        fill={selectedPartId === 'base_plate' ? '#007AFF' : '#647783'}
                        stroke="#173B59"
                        strokeWidth="1.5"
                      />
                    </g>
                  ))}

                  {/* Primary Girders (clickable) */}
                  <g onClick={() => setSelectedPartId('girder')} className="cursor-pointer">
                    <rect
                      x="92"
                      y="132"
                      width="156"
                      height="11"
                      fill={selectedPartId === 'girder' ? '#007AFF' : '#173B59'}
                    />
                    <rect
                      x="262"
                      y="132"
                      width="156"
                      height="11"
                      fill={selectedPartId === 'girder' ? '#007AFF' : '#173B59'}
                    />
                    <rect
                      x="92"
                      y="58"
                      width="326"
                      height="10"
                      fill={selectedPartId === 'girder' ? '#007AFF' : '#173B59'}
                    />
                  </g>

                  {/* Secondary Floor Joists (clickable) */}
                  <g onClick={() => setSelectedPartId('joist')} className="cursor-pointer">
                    {[126, 170, 214].map((x) => (
                      <rect
                        key={`js-${x}`}
                        x={x - 5}
                        y="124"
                        width="10"
                        height="8"
                        rx="1.5"
                        fill={selectedPartId === 'joist' ? '#007AFF' : '#647783'}
                        stroke="#173B59"
                        strokeWidth="1"
                      />
                    ))}
                  </g>

                  {/* Roof Purlins (clickable) */}
                  <g onClick={() => setSelectedPartId('purlin')} className="cursor-pointer">
                    {[120, 185, 255, 325, 390].map((x) => (
                      <rect
                        key={`pr-${x}`}
                        x={x - 9}
                        y="44"
                        width="18"
                        height="12"
                        rx="2"
                        fill={selectedPartId === 'purlin' ? '#007AFF' : '#647783'}
                        stroke="#173B59"
                        strokeWidth="1.2"
                      />
                    ))}
                  </g>

                  {/* Concentric Diagonal Braces in right bay (clickable) */}
                  <g onClick={() => setSelectedPartId('brace')} className="cursor-pointer">
                    <line
                      x1="262"
                      y1="214"
                      x2="340"
                      y2="143"
                      stroke={selectedPartId === 'brace' ? '#007AFF' : '#647783'}
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                    <line
                      x1="418"
                      y1="214"
                      x2="340"
                      y2="143"
                      stroke={selectedPartId === 'brace' ? '#007AFF' : '#647783'}
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                    <line
                      x1="262"
                      y1="132"
                      x2="340"
                      y2="68"
                      stroke={selectedPartId === 'brace' ? '#007AFF' : '#647783'}
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                    <line
                      x1="418"
                      y1="132"
                      x2="340"
                      y2="68"
                      stroke={selectedPartId === 'brace' ? '#007AFF' : '#647783'}
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Moment Connection Node highlight in left bay (clickable) */}
                  <g onClick={() => setSelectedPartId('moment_conn')} className="cursor-pointer">
                    <circle
                      cx="92"
                      cy="137"
                      r="14"
                      fill={selectedPartId === 'moment_conn' ? '#007AFF' : '#173B59'}
                      fillOpacity={selectedPartId === 'moment_conn' ? '0.9' : '0.22'}
                      stroke={selectedPartId === 'moment_conn' ? '#173B59' : '#007AFF'}
                      strokeWidth="2.4"
                    />
                    <circle
                      cx="248"
                      cy="137"
                      r="14"
                      fill={selectedPartId === 'moment_conn' ? '#007AFF' : '#173B59'}
                      fillOpacity={selectedPartId === 'moment_conn' ? '0.9' : '0.22'}
                      stroke={selectedPartId === 'moment_conn' ? '#173B59' : '#007AFF'}
                      strokeWidth="2.4"
                    />
                  </g>

                  {/* Short Labels */}
                  <text x="255" y="34" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[10px] font-bold">
                    PR-1 (Purlins)
                  </text>
                  <text x="170" y="116" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[9.5px] font-bold">
                    B2 (Joists)
                  </text>
                  <text x="170" y="158" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[9.5px] font-bold">
                    G1 (Girder) · MC-1
                  </text>
                  <text x="340" y="198" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[9.5px] font-bold">
                    BR-1 (CBF Brace)
                  </text>
                  <text x="52" y="182" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[9.5px] font-bold">
                    C1
                  </text>
                  <text x="85" y="242" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[9px] font-bold">
                    BP-1
                  </text>
                </svg>

                {/* Part Selector Buttons */}
                <div className="flex flex-wrap gap-1.5">
                  {FRAME_PARTS.map((part) => {
                    const active = part.id === selectedPartId;
                    return (
                      <button
 key={part.id}
 type="button"
 onClick={() => setSelectedPartId(part.id)}
 className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
 active
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white'
 : 'bg-white dark:bg-[#122333] text-[#173B59] dark:text-slate-200 border border-[#647783]/25 hover:border-[#007AFF]/65'
 }`}
 >
                        <span dir="ltr" className="font-mono me-1 opacity-80">
                          {part.code}
                        </span>
                        {isFa ? part.nameFa.split('(')[0].trim() : part.nameEn.split('(')[0].trim()}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Inspection Card */}
              <div className="lg:col-span-5 bg-white dark:bg-[#122333] border border-[#173B59]/25 dark:border-[#243B4E] rounded-xl p-4 flex flex-col justify-between gap-3">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#647783]/20">
                    <h4 className="text-sm font-extrabold text-[#173B59] dark:text-slate-100">
                      {isFa ? selectedPart.nameFa : selectedPart.nameEn}
                    </h4>
                    <span dir="ltr" className="px-2 py-0.5 rounded-md bg-[#173B59] text-[#007AFF] text-[11px] font-mono font-bold">
                      {selectedPart.code}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="bg-[#F4F6F8] dark:bg-[#0B1722] rounded-lg p-2.5">
                      <div className="font-bold text-[#647783] dark:text-[#94A8B6] mb-0.5">
                        {isFa ? 'نیروی داخلی غالب:' : 'Dominant Internal Force:'}
                      </div>
                      <div className="font-semibold text-slate-800 dark:text-slate-100">
                        {isFa ? selectedPart.forcesFa : selectedPart.forcesEn}
                      </div>
                    </div>

                    <div className="bg-[#F4F6F8] dark:bg-[#0B1722] rounded-lg p-2.5">
                      <div className="font-bold text-[#647783] dark:text-[#94A8B6] mb-0.5">
                        {isFa ? 'مسیر انتقال بار:' : 'Load Path Role:'}
                      </div>
                      <div className="font-semibold text-[#173B59] dark:text-[#64B5FF]">
                        {isFa ? selectedPart.loadPathFa : selectedPart.loadPathEn}
                      </div>
                    </div>

                    <div className="bg-[#F4F6F8] dark:bg-[#0B1722] rounded-lg p-2.5">
                      <div className="font-bold text-[#647783] dark:text-[#94A8B6] mb-0.5">
                        {isFa ? 'حالت‌های حدی حاکم:' : 'Governing Limit States:'}
                      </div>
                      <div className="text-slate-800 dark:text-slate-200">
                        {isFa ? selectedPart.limitStateFa : selectedPart.limitStateEn}
                      </div>
                    </div>

                    <div className="bg-[#F4F6F8] dark:bg-[#0B1722] rounded-lg p-2.5">
                      <div className="font-bold text-[#647783] dark:text-[#94A8B6] mb-0.5">
                        {isFa ? 'ارجاع در نقشه‌های سازه‌ای و کارگاهی:' : 'Drawing Reference:'}
                      </div>
                      <div className="text-slate-800 dark:text-slate-200">
                        {isFa ? selectedPart.drawingTagFa : selectedPart.drawingTagEn}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-amber-50 dark:bg-amber-950/30 border border-[#007AFF]/60 rounded-lg p-2.5 text-xs">
                  <div className="font-extrabold text-[#0066D6] dark:text-[#64B5FF] flex items-center gap-1.5 mb-0.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    {isFa ? 'خطای اجرایی رایج در کارگاه:' : 'Common Site Mistake:'}
                  </div>
                  <p className="text-amber-950 dark:text-amber-100 leading-relaxed">
                    {isFa ? selectedPart.siteMistakeFa : selectedPart.siteMistakeEn}
                  </p>
                </div>
              </div>
            </div>

            {/* Part B: Interactive 7-Stage Engineering Lifecycle Sequencer */}
            <div className="bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-extrabold text-[#173B59] dark:text-slate-100">
                    {isFa
                      ? 'تمرین تعاملی: مرتب‌سازی ۷ مرحله واقعی طراحی تا ساخت، نصب و بازرسی سازه فولادی'
                      : 'Interactive Sequencer: Order the 7 Real Stages from Design to Fabrication, Erection & QA'}
                  </h4>
                  <p className="text-xs text-[#647783] dark:text-[#94A8B6]">
                    {isFa
                      ? 'با دکمه‌های بالا/پایین مراحل را به ترتیب صحیح مهندسی بچینید و سپس دکمه «بررسی ترتیب» را بزنید.'
                      : 'Use the up/down arrows to arrange the 7 steel project stages in proper sequence, then check your order.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
 type="button"
 onClick={() => setSequenceChecked(true)}
 className="px-3.5 py-1.5 rounded-lg bg-[#173B59] hover:bg-[#1F4E75] text-white text-xs font-extrabold cursor-pointer"
 >
                    {isFa ? 'بررسی ترتیب' : 'Check Order'}
                  </button>
                  <button
 type="button"
 onClick={solveStages}
 className="px-3 py-1.5 rounded-lg bg-[#173B59] text-white text-xs font-bold cursor-pointer"
 >
                    {isFa ? 'نمایش ترتیب صحیح' : 'Show Solution'}
                  </button>
                  <button
 type="button"
 onClick={shuffleStages}
 className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/30 text-xs font-bold text-[#173B59] dark:text-slate-200 cursor-pointer"
 >
                    <Shuffle className="w-3.5 h-3.5" />
                    {isFa ? 'بهم‌ریختن مجدد' : 'Shuffle'}
                  </button>
                </div>
              </div>

              {sequenceChecked && (
                <div
                  className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-2 border ${
                    stageCorrectCount === LIFECYCLE_STAGES.length
                      ? 'bg-[#173B59] text-white border-[#173B59]'
                      : 'bg-amber-50 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200 border-[#007AFF]'
                  }`}
                >
                  {stageCorrectCount === LIFECYCLE_STAGES.length ? (
                    <CheckCircle2 className="w-4 h-4 text-[#007AFF] shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-[#007AFF] shrink-0" />
                  )}
                  <span>
                    {isFa
                      ? `امتیاز ترتیب‌چینی شما: ${stageCorrectCount} از ${LIFECYCLE_STAGES.length} مرحله در جایگاه صحیح قرار دارد.`
                      : `Your sequence score: ${stageCorrectCount} / ${LIFECYCLE_STAGES.length} stages in exact position.`}
                  </span>
                </div>
              )}

              <div className="space-y-2">
                {stageOrder.map((id, idx) => {
                  const stage = LIFECYCLE_STAGES.find((s) => s.id === id);
                  if (!stage) return null;
                  const isRight = stageMatches[idx];
                  const cleanTitleFa = stage.titleFa.replace(/^[۰-۹0-9]+\.\s*/, '');
                  const cleanTitleEn = stage.titleEn.replace(/^[0-9]+\.\s*/, '');
                  return (
                    <div
                      key={stage.id}
                      className={`flex items-center justify-between gap-3 bg-white dark:bg-[#122333] border rounded-xl px-3.5 py-2.5 ${
                        sequenceChecked
                          ? isRight
                            ? 'border-[#173B59]/50 dark:border-sky-500/50'
                            : 'border-rose-400 dark:border-rose-600'
                          : 'border-[#647783]/20 dark:border-[#243B4E]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="w-6 h-6 rounded-lg bg-[#173B59] text-[#007AFF] text-xs font-mono font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-[#173B59] dark:text-slate-100">
                            {isFa ? cleanTitleFa : cleanTitleEn}
                          </div>
                          <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                            {isFa ? stage.detailFa : stage.detailEn}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {sequenceChecked &&
                          (isRight ? (
                            <CheckCircle2 className="w-4 h-4 text-[#173B59] dark:text-sky-400" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                          ))}
                        <button
 type="button"
 onClick={() => moveStage(idx, -1)}
 disabled={idx === 0}
 aria-label="Move up"
 className="p-1.5 rounded-lg border border-[#647783]/25 hover:border-[#007AFF]/65 disabled:opacity-35 cursor-pointer"
 >
                          <ArrowUp className="w-3.5 h-3.5 text-[#173B59] dark:text-slate-200" />
                        </button>
                        <button
 type="button"
 onClick={() => moveStage(idx, 1)}
 disabled={idx === stageOrder.length - 1}
 aria-label="Move down"
 className="p-1.5 rounded-lg border border-[#647783]/25 hover:border-[#007AFF]/65 disabled:opacity-35 cursor-pointer"
 >
                          <ArrowDown className="w-3.5 h-3.5 text-[#173B59] dark:text-slate-200" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Scientific Disclaimer Footer */}
        <p className="text-[11px] text-[#647783] dark:text-[#94A8B6] border-t border-[#647783]/15 pt-3">
          {isFa
            ? 'سلب‌مسئولیت علمی: این آزمایشگاه برای آموزش مفاهیم مکانیکی فولاد ساختمانی (شرایط تک‌محوره شبه‌استاتیک، مبنای آموزشی EN 1993-1-2 برای حریق و فرمول IIW برای CEV) طراحی شده و جایگزین گواهی مصالح کارخانه (MTC)، دستورالعمل جوشکاری (WPS) یا محاسبات مهندس طراح نیست.'
            : 'Educational Notice: This virtual lab illustrates uniaxial steel stress-strain mechanics, EN 1993-1-2 fire softening curves, and IIW CEV weldability for instruction only; it does not replace certified Mill Test Reports, qualified WPS procedures, or licensed engineering design.'}
        </p>
      </div>
    </section>
  );
};
