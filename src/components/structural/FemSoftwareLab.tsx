import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  evalShapeFunctions,
  runSoftwareVerificationBenchmark,
  solveBarFemConvergence,
  solveBeamFemConvergence,
  type BarFemPresetId,
  type BeamFemLoadMode,
  type BeamFemPresetId,
  type SoftwareBenchmarkId,
} from '../../lib/structural/fem_mesh_engine';

export type FemSoftwareTab =
  | 'fem_bar_shapes'
  | 'fem_beam_convergence'
  | 'software_workflow_audit';

interface FemSoftwareLabProps {
  langMode: 'fa' | 'en' | 'bi';
  defaultTab?: FemSoftwareTab;
}

function normalizeNumInput(raw: string): number {
  const map: Record<string, string> = {
    '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
    '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
    '٫': '.', '،': '.', '−': '-',
  };
  const norm = raw.replace(/[۰-۹٠-٩٫،−]/g, (c) => map[c] ?? c).trim();
  return Number(norm);
}

interface DiagnosticScenario {
  id: string;
  symptomFa: string;
  symptomEn: string;
  optionsFa: string[];
  optionsEn: string[];
  correctIdx: number;
  explanationFa: string;
  explanationEn: string;
}

const SOFTWARE_DIAGNOSTICS: DiagnosticScenario[] = [
  {
    id: 'diag_units',
    symptomFa: 'تیر فولادی دهانه ۶ متر زیر بار نرمال ۲۴ kN/m در خروجی نرم‌افزار به جای ~۱۲ mm خیز، ۱۲٬۰۰۰ mm (۱۲ متر!) تغییرمکان داده است.',
    symptomEn: 'A 6 m steel beam under 24 kN/m reports 12,000 mm (12 m!) deflection instead of ~12 mm.',
    optionsFa: [
      'ضریب پواسون مصالح ۰.۳ به جای ۰.۲ وارد شده است',
      'مدول الاستیسیته E به جای 200 GPa (=2e8 kN/m²) به اشتباه با عدد 200 در سیستم kN-m (=200 kN/m²) یا MPa وارد شده است (خطای ضریب ۱۰۰۰ تا ۱٬۰۰۰٬۰۰۰)',
      'تعداد نقاط انتگرال‌گیری گوس روی المان زیاد انتخاب شده است',
    ],
    optionsEn: [
      'Poisson ratio was entered as 0.3 instead of 0.2',
      'Elastic modulus E was entered in MPa/wrong units (e.g., 200 or 200,000 instead of 2e8 kN/m² in a kN-m model)',
      'Too many Gauss quadrature points were assigned to the beam',
    ],
    correctIdx: 1,
    explanationFa: 'تغییرمکان با نسبت 1/EI متناسب است؛ ورود عدد خام ۲۰۰ یا ۲۰۰٬۰۰۰ در مدل kN–m بدون تبدیل GPa به kN/m² یا MPa بلافاصله خیز را چند مرتبه بزرگ‌نمایی می‌کند، ولی واکنش‌های تکیه‌گاهی معین تغییر نمی‌کنند.',
    explanationEn: 'Deflections scale inversely with EI. Unit-mismatch on E (kN/m² vs MPa/GPa) scales displacements by 10³–10⁶ while determinate reactions remain misleadingly normal.',
  },
  {
    id: 'diag_singularity',
    symptomFa: 'حل‌گر خطای "Matrix is singular / Zero pivot at DOF u_x" می‌دهد و تحلیل قاب دوبعدی متوقف می‌شود.',
    symptomEn: 'The solver aborts with "Ill-conditioned / Zero pivot at translational DOF u_x".',
    optionsFa: [
      'تمامی تکیه‌گاه‌های پایه به صورت غلتک عمودی (roller_y) مدل شده و هیچ قید افقی (u_x = 0) برای جلوگیری از حرکت جسم صلب افقی تعریف نشده است',
      'فقط نوع فولاد از ST37 به ST52 تغییر یافته است',
      'میرایی رایلی برای تحلیل استاتیکی فعال نشده است',
    ],
    optionsEn: [
      'All base supports were modeled as vertical rollers (roller_y), leaving an unconstrained rigid-body horizontal translation mode (det[K]=0)',
      'Steel grade changed from S235 to S355',
      'Rayleigh damping was omitted in a linear static run',
    ],
    correctIdx: 0,
    explanationFa: 'اگر در جهت x هیچ تکیه‌گاهی قید نداشته باشد، سازه می‌تواند بدون کرنش به صورت صلب در راستای محور x بلغزد؛ بنابراین ماتریس سختی تکین ([K] singular) و دترمینان صفر می‌شود.',
    explanationEn: 'Without at least one horizontal restraint, a planar system undergoes zero-strain rigid-body translation along x, making [K] singular.',
  },
  {
    id: 'diag_mechanism',
    symptomFa: 'در یک تیر فرعی دو سر مفصل، کاربر عمداً در هر دو انتها رهاسازی پیچش و لنگر (M2 و M3) را روی گره‌های خرپایی اعمال کرده و نرم‌افزار هشدار "Local instability / Spinning member" می‌دهد.',
    symptomEn: 'A secondary beam has full moment/torsion end releases at both ends connected to truss nodes, triggering a "Spinning member / Mechanism" warning.',
    optionsFa: [
      'چون مش تیر خیلی ریز شده است (۲۰ المان)',
      'آزاد کردن هم‌زمان دوران محوری (torsion) در هر دو انتهای عضو باعث چرخش آزاد عضو حول محور طولی خودش (مکانیسم موضعی) می‌شود',
      'چون وزن خود تیر به ترکیب بار اضافه شده است',
    ],
    optionsEn: [
      'Because the beam was subdivided into 20 elements',
      'Releasing axial torsion Mx at BOTH ends simultaneously creates an unrestrained local rigid-body spin mechanism about the member axis',
      'Because self-weight was included in Dead load',
    ],
    correctIdx: 1,
    explanationFa: 'در مدل‌های سه‌بعدی (ETABS/SAP2000/Robot) برای تیر مفصلی فقط لنگرهای خمشی M2 و M3 در دو سر رها می‌شوند و پیچش (Torsion) یا حداقل یک سر آن باید مقید بماند.',
    explanationEn: 'In 3D frame solvers, pinned beams must release flexural moments (M2/M3) only while restraining torsion Mx at least at one end.',
  },
];

const SOFTWARE_COMPARISON_ROWS = [
  {
    name: 'ETABS',
    domainFa: 'ساختمان‌های چندطبقه بتنی و فولادی، دیوار برشی و دیافراگم صلب',
    domainEn: 'Multi-story buildings, shear walls, rigid/semi-rigid diaphragms & seismic drift',
    elementsFa: 'المان قاب خطی، پوسته دیوار/دال، مدل طبقه–به–طبقه، تحلیل طیفی و تاریخچه زمانی',
    elementsEn: 'Beam-column frames, shell walls/slabs, story-based mass/diaphragm & response spectrum',
    auditNoteFa: 'کنترل دستی برش پایه، وزن لرزه‌ای، دیافراگم و نامعینی ستون‌های مجاور',
    auditNoteEn: 'Audit base shear V, seismic weight W, diaphragm connectivity & story drift ratio',
    licenseFa: 'تجاری (CSI) — نسخه آموزشی/ارزیابی محدود؛ خروجی‌ها نیاز به تایید مهندس محاسب دارند',
    licenseEn: 'Commercial (CSI); evaluation/academic limits apply; output requires licensed engineer audit',
  },
  {
    name: 'SAP2000',
    domainFa: 'سازه‌های عمومی سه‌بعدی: پل، خرپای فضایی، سوله، مخزن، کابل و میراگر',
    domainEn: 'General 3D structures: bridges, space trusses, cable/shell roofs, tanks & dampers',
    elementsFa: 'خرپا، قاب غیرمنشوری، پوسته، سالید، لینک غیرخطی، خطوط تأثیر متحرک',
    elementsEn: 'Truss, nonprismatic frame, shell, solid, nonlinear link & moving-load influence lines',
    auditNoteFa: 'مناسب برای هم‌سنجی مستقیم گره-به-گره با کد ماتریسی و حلگر Frame2D',
    auditNoteEn: 'Ideal for direct node-by-node cross-verification against matrix solver benchmarks',
    licenseFa: 'تجاری (CSI) — سطوح Basic / Plus / Advanced؛ ماژول‌های غیرخطی بسته به سطح مجوز',
    licenseEn: 'Commercial (CSI) tiered Basic/Plus/Advanced capabilities depending on license level',
  },
  {
    name: 'STAAD.Pro',
    domainFa: 'سازه‌های صنعتی، پایپ‌رک، پالایشگاه و اسکلت‌های فولادی سنگین',
    domainEn: 'Industrial plant structures, pipe racks, refineries & heavy steel frames',
    elementsFa: 'المان‌های میله‌ای/قابی و صفحه/پوسته همراه ویرایشگر متنی فایل ورودی STD',
    elementsEn: 'Frame/plate finite elements with transparent text-based .STD input command decks',
    auditNoteFa: 'بررسی دقیق محورهای محلی Beta Angle و تبدیل واحد kN–m در فایل ورودی متنی',
    auditNoteEn: 'Verify member Beta Angle local axes and unit switches carefully in .STD scripts',
    licenseFa: 'تجاری (Bentley) — دارای بسته‌های طراحی آیین‌نامه‌ای متعدد با اعتبارسنجی نسخه',
    licenseEn: 'Commercial (Bentley) with multi-region code packs requiring version-specific checks',
  },
  {
    name: 'Autodesk Robot',
    domainFa: 'ساختمان و سازه‌های عمومی با جریان کار مستقیم BIM و Revit',
    domainEn: 'Buildings & general structures with bidirectional Revit/BIM workflows',
    elementsFa: 'مش‌بندی خودکار پوسته/دال، خرپا، قاب و تولید خودکار ترکیب‌های آیین‌نامه‌ای',
    elementsEn: 'Automated shell/slab meshing, frames, trusses & European/global load combinations',
    auditNoteFa: 'پس از انتقال از Revit حتماً هم‌مرز بودن گره‌های مش دال و دیوار کنترل شود',
    auditNoteEn: 'After Revit import, audit mesh node compatibility along wall-slab intersections',
    licenseFa: 'تجاری (Autodesk AEC) — دارای نسخه دانشجویی برای آموزش دانشگاهی',
    licenseEn: 'Commercial (Autodesk AEC) with educational student licensing for coursework',
  },
  {
    name: 'OpenSees / OpenSeesPy',
    domainFa: 'پژوهش لرزه‌ای، تحلیل غیرخطی الیافی (Fiber)، مهندسی مبتنی بر عملکرد و شبیه‌سازی مونت‌کارلو',
    domainEn: 'Seismic research, fiber-section nonlinear PBEE, fragility & Python automation',
    elementsFa: 'المان‌های forceBeamColumn/dispBeamColumn، مصالح هیسترزیس پیشرفته، حلگر نیومارک و آرک‌لنگث',
    elementsEn: 'Force/disp fiber beam-columns, hysteretic uniaxial materials, Newmark & Arc-Length solvers',
    auditNoteFa: 'فاقد واحد اجباری داخلی! کاربر مسئول ۱۰۰٪ سازگاری واحدها (مثلاً N–mm یا kN–m) است',
    auditNoteEn: 'Strictly unit-agnostic! Engineer bears 100% responsibility for consistent N-mm or kN-m input',
    licenseFa: 'متن‌باز دانشگاهی (UC Berkeley / NHERI SimCenter) — مناسب کدنویسی علمی و پژوهش',
    licenseEn: 'Open-source academic framework (UC Berkeley/SimCenter); scripting/QA required',
  },
  {
    name: 'ABAQUS & ANSYS',
    domainFa: 'اجزای محدود پیوسته (Continuum): اتصالات پیچ‌و‌جوشی، ترک، تماس، کمانش موضعی ورق',
    domainEn: 'Continuum mechanics FEM: bolted/welded connections, contact, local plate buckling & fracture',
    elementsFa: 'المان‌های حجمی سهبعدی C3D8R، پوسته S4R، تماس اصطکاکی غیرخطی، تحلیل کمانش Riks',
    elementsEn: '3D hexahedral solids C3D8R, shells S4R, frictional contact, Riks post-buckling & Explicit',
    auditNoteFa: 'حساس به قفل‌شدگی برشی (Hourglass/Shear locking) و مطالعه اجباری همگرایی مش $h$-refinement',
    auditNoteEn: 'Mandatory mesh-convergence ($h$-refinement) and hourglass/shear-locking verification',
    licenseFa: 'تجاری مهندسی پیشرفته — نسخه دانشجویی با محدودیت تعداد گره‌ها (Node limit)',
    licenseEn: 'Commercial multiphysics; student editions enforce strict node-count limits',
  },
];

export const FemSoftwareLab: React.FC<FemSoftwareLabProps> = ({
  langMode,
  defaultTab = 'fem_bar_shapes',
}) => {
  const isFa = langMode !== 'en';
  const [activeTab, setActiveTab] = useState<FemSoftwareTab>(defaultTab);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  // Tab 1: Lab #21A (1D Bar FEM + Linear vs Hermite Shape Functions)
  const [barPreset, setBarPreset] = useState<BarFemPresetId>('uniform_udl_axial');
  const [barNumElem, setBarNumElem] = useState<number>(4);
  const [barLength, setBarLength] = useState<number>(6);
  const [barE, setBarE] = useState<number>(200);
  const [barArea, setBarArea] = useState<number>(40);
  const [barLoad, setBarLoad] = useState<number>(20);
  const [shapeXi, setShapeXi] = useState<number>(0.35);
  const [studentStressGuess, setStudentStressGuess] = useState<string>('');

  // Tab 2: Lab #21B (Beam FEM Mesh Convergence + Consistent vs Lumped + Frame2D Parity)
  const [beamPreset, setBeamPreset] = useState<BeamFemPresetId>('cantilever_udl');
  const [beamLoadMode, setBeamLoadMode] = useState<BeamFemLoadMode>('consistent_hermite');
  const [beamNumElem, setBeamNumElem] = useState<number>(4);
  const [beamLength, setBeamLength] = useState<number>(6);
  const [beamE, setBeamE] = useState<number>(200);
  const [beamI, setBeamI] = useState<number>(8360);
  const [beamW0, setBeamW0] = useState<number>(12);

  // Tab 3: Group N Software Benchmarks & Diagnostics
  const [benchId, setBenchId] = useState<SoftwareBenchmarkId>('cont_beam_2span');
  const [diagChoices, setDiagChoices] = useState<Record<string, number>>({});
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({
    c1: true,
    c2: true,
    c3: false,
    c4: false,
  });

  const barRes = useMemo(
    () =>
      solveBarFemConvergence({
        preset: barPreset,
        numElements: barNumElem,
        length_m: barLength,
        E_GPa: barE,
        area0_cm2: barArea,
        loadIntensity_kN_or_kNm: barLoad,
      }),
    [barPreset, barNumElem, barLength, barE, barArea, barLoad]
  );

  const shapeVal = useMemo(() => evalShapeFunctions(shapeXi), [shapeXi]);

  const beamRes = useMemo(
    () =>
      solveBeamFemConvergence({
        preset: beamPreset,
        loadMode: beamLoadMode,
        numElements: beamNumElem,
        length_m: beamLength,
        E_GPa: beamE,
        I_cm4: beamI,
        w0_kNm: beamW0,
      }),
    [beamPreset, beamLoadMode, beamNumElem, beamLength, beamE, beamI, beamW0]
  );

  const benchRes = useMemo(() => runSoftwareVerificationBenchmark(benchId), [benchId]);

  const resetAll = () => {
    setBarPreset('uniform_udl_axial');
    setBarNumElem(4);
    setBarLength(6);
    setBarE(200);
    setBarArea(40);
    setBarLoad(20);
    setShapeXi(0.35);
    setStudentStressGuess('');

    setBeamPreset('cantilever_udl');
    setBeamLoadMode('consistent_hermite');
    setBeamNumElem(4);
    setBeamLength(6);
    setBeamE(200);
    setBeamI(8360);
    setBeamW0(12);

    setBenchId('cont_beam_2span');
    setDiagChoices({});
  };

  // Student check on root FEM element stress
  const parsedGuess = normalizeNumInput(studentStressGuess);
  const hasGuess = studentStressGuess.trim().length > 0 && Number.isFinite(parsedGuess);
  const guessErrorPct = hasGuess
    ? (Math.abs(parsedGuess - barRes.rootStressFem_MPa) / Math.max(0.01, barRes.rootStressFem_MPa)) * 100
    : 0;
  const guessCorrect = hasGuess && guessErrorPct <= 2.5;

  // SVG builders for Tab 1
  const barStressSvg = useMemo(() => {
    const W = 460;
    const H = 200;
    const padL = 48;
    const padR = 16;
    const padT = 18;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxS = Math.max(
      1,
      ...barRes.profileSamples.map((p) => Math.max(p.stressExact_MPa, p.stressFem_MPa))
    ) * 1.12;
    const xMap = (x: number) => padL + (x / barLength) * plotW;
    const yMap = (s: number) => padT + plotH - (s / maxS) * plotH;

    const exactPath = barRes.profileSamples
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xMap(p.x_m).toFixed(1)} ${yMap(p.stressExact_MPa).toFixed(1)}`)
      .join(' ');

    const h = barLength / barRes.numElements;
    const femPts: string[] = [];
    barRes.elementStresses_MPa.forEach((sig, e) => {
      const x1 = xMap(e * h);
      const x2 = xMap((e + 1) * h);
      const y = yMap(sig);
      femPts.push(`${e === 0 ? 'M' : 'L'} ${x1.toFixed(1)} ${y.toFixed(1)} L ${x2.toFixed(1)} ${y.toFixed(1)}`);
    });

    return { W, H, padL, padR, padT, padB, maxS, exactPath, femPath: femPts.join(' '), xMap, yMap };
  }, [barRes, barLength]);

  const shapePlotSvg = useMemo(() => {
    const W = 460;
    const H = 180;
    const padL = 42;
    const padR = 16;
    const padT = 18;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const xMap = (xi: number) => padL + xi * plotW;
    const yMap = (val: number) => padT + plotH - ((val + 0.25) / 1.35) * plotH;

    const pts = Array.from({ length: 41 }, (_, i) => evalShapeFunctions(i / 40));
    const pathOf = (fn: (p: ReturnType<typeof evalShapeFunctions>) => number) =>
      pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xMap(p.xi).toFixed(1)} ${yMap(fn(p)).toFixed(1)}`).join(' ');

    return {
      W, H, padL, padR, padT, padB, xMap, yMap,
      barN1: pathOf((p) => p.barN1),
      barN2: pathOf((p) => p.barN2),
      h1: pathOf((p) => p.hermiteN1),
      h3: pathOf((p) => p.hermiteN3),
      h2: pathOf((p) => p.hermiteN2_divL),
      h4: pathOf((p) => p.hermiteN4_divL),
    };
  }, []);

  // SVG builders for Tab 2 (Beam Deflection & Moment + h-Refinement Convergence)
  const beamProfileSvg = useMemo(() => {
    const W = 460;
    const H = 195;
    const padL = 52;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const xMap = (x: number) => padL + (x / beamLength) * plotW;

    const minV = Math.min(-0.1, ...beamRes.profileSamples.map((p) => Math.min(p.deflectionExact_mm, p.deflectionFem_mm)));
    const maxV = Math.max(0.05, ...beamRes.profileSamples.map((p) => Math.max(p.deflectionExact_mm, p.deflectionFem_mm)));
    const spanV = Math.max(0.1, maxV - minV) * 1.12;
    const yV = (v: number) => padT + ((maxV - v) / spanV) * plotH;

    const exDispPath = beamRes.profileSamples
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xMap(p.x_m).toFixed(1)} ${yV(p.deflectionExact_mm).toFixed(1)}`)
      .join(' ');
    const femDispPath = beamRes.profileSamples
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xMap(p.x_m).toFixed(1)} ${yV(p.deflectionFem_mm).toFixed(1)}`)
      .join(' ');

    return { W, H, padL, padR, padT, padB, y0: yV(0), minV, maxV, exDispPath, femDispPath, xMap };
  }, [beamRes, beamLength]);

  const beamConvSvg = useMemo(() => {
    const W = 460;
    const H = 195;
    const padL = 52;
    const padR = 18;
    const padT = 18;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxErr = Math.max(
      5,
      ...beamRes.convergenceSweep.map((c) => Math.max(c.deflectionErrorPct, c.momentErrorPct))
    ) * 1.1;
    const xMap = (n: number) => padL + ((n - 1) / 19) * plotW;
    const yMap = (e: number) => padT + plotH - (Math.min(maxErr, e) / maxErr) * plotH;

    const dispPath = beamRes.convergenceSweep
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${xMap(c.nElem).toFixed(1)} ${yMap(c.deflectionErrorPct).toFixed(1)}`)
      .join(' ');
    const momPath = beamRes.convergenceSweep
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${xMap(c.nElem).toFixed(1)} ${yMap(c.momentErrorPct).toFixed(1)}`)
      .join(' ');

    return { W, H, padL, padR, padT, padB, maxErr, dispPath, momPath, xMap, yMap };
  }, [beamRes]);

  return (
    <section
      className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5"
      dir={isFa ? 'rtl' : 'ltr'}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            {isFa
              ? 'آزمایشگاه ۲۱: گسسته‌سازی FEM، همگرایی مش و ممیزی نرم‌افزارها'
              : 'Virtual Lab #21: FEM Discretization, Mesh Convergence & Software Audit'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isFa
              ? 'توابع شکل هرمیت/خطی، پرش تنش بین المان‌ها، همگرایی h-refinement و تطبیق زنده با حل‌گر Frame2D'
              : 'Linear & Hermite shape functions, inter-element stress jumps, h-refinement curves & live Frame2D parity'}
          </p>
        </div>
        <button
 type="button"
 onClick={resetAll}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
 >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{isFa ? 'بازنشانی' : 'Reset'}</span>
        </button>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {(
          [
            {
              id: 'fem_bar_shapes' as const,
              fa: '۲۱الف. المان میله، توابع شکل و انرژی کرنشی',
              en: '21A. 1D Bar FEM, Shape Functions & Energy',
            },
            {
              id: 'fem_beam_convergence' as const,
              fa: '۲۱ب. تیر هرمیت، بار سازگار/متمرکز و همگرایی مش',
              en: '21B. Hermite Beam Mesh Convergence & Frame2D',
            },
            {
              id: 'software_workflow_audit' as const,
              fa: 'بخش ن. ممیزی نرم‌افزارها، خطایابی و مقایسه',
              en: 'Group N. Software Benchmark Audit & Diagnostics',
            },
          ]
        ).map((tab) => (
          <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border text-start transition-colors cursor-pointer ${
 activeTab === tab.id
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-slate-50 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-teal-500'
 }`}
 >
            {isFa ? tab.fa : tab.en}
          </button>
        ))}
      </div>

      {/* ================= TAB 1: BAR FEM & SHAPE FUNCTIONS ================= */}
      {activeTab === 'fem_bar_shapes' && (
        <div className="space-y-5">
          {/* Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3.5">
              <div className="flex flex-wrap gap-2">
                <button
 type="button"
 onClick={() => { setBarPreset('uniform_udl_axial'); setBarLoad(20); }}
 className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
 barPreset === 'uniform_udl_axial'
 ? 'bg-sky-700 text-white border-sky-700'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
 }`}
 >
                  {isFa ? 'میله منشوری با بار گسترده q₀' : 'Uniform Bar + Distributed q₀'}
                </button>
                <button
 type="button"
 onClick={() => { setBarPreset('tapered_tip_load'); setBarLoad(300); }}
 className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
 barPreset === 'tapered_tip_load'
 ? 'bg-sky-700 text-white border-sky-700'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
 }`}
 >
                  {isFa ? 'میله غیرمنشوری A(x) با بار نوک P' : 'Tapered Bar A(x) + Tip Load P'}
                </button>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  <span>{isFa ? 'تعداد المان‌های مش (N)' : 'Number of Elements (N)'}</span>
                  <span className="tabular-nums text-teal-700 dark:text-teal-300">{barNumElem}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={20}
                  step={1}
                  value={barNumElem}
                  onChange={(e) => setBarNumElem(Number(e.target.value))}
                  className="w-full accent-teal-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs">
                  <span className="text-slate-600 dark:text-slate-400 font-semibold">
                    {isFa ? 'طول L (m)' : 'Length L (m)'}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={16}
                    step={0.5}
                    value={barLength}
                    onChange={(e) => {
                      const v = normalizeNumInput(e.target.value);
                      if (Number.isFinite(v) && v >= 1 && v <= 16) setBarLength(v);
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] px-2.5 py-1.5 text-xs tabular-nums"
                  />
                </label>
                <label className="block text-xs">
                  <span className="text-slate-600 dark:text-slate-400 font-semibold">
                    {isFa ? 'مدول E (GPa)' : 'Modulus E (GPa)'}
                  </span>
                  <input
                    type="number"
                    min={10}
                    max={400}
                    step={10}
                    value={barE}
                    onChange={(e) => {
                      const v = normalizeNumInput(e.target.value);
                      if (Number.isFinite(v) && v >= 10 && v <= 400) setBarE(v);
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] px-2.5 py-1.5 text-xs tabular-nums"
                  />
                </label>
                <label className="block text-xs">
                  <span className="text-slate-600 dark:text-slate-400 font-semibold">
                    {isFa ? 'سطح مقطع پایه A₀ (cm²)' : 'Base Area A₀ (cm²)'}
                  </span>
                  <input
                    type="number"
                    min={10}
                    max={300}
                    step={5}
                    value={barArea}
                    onChange={(e) => {
                      const v = normalizeNumInput(e.target.value);
                      if (Number.isFinite(v) && v >= 10 && v <= 300) setBarArea(v);
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] px-2.5 py-1.5 text-xs tabular-nums"
                  />
                </label>
                <label className="block text-xs">
                  <span className="text-slate-600 dark:text-slate-400 font-semibold">
                    {barPreset === 'uniform_udl_axial'
                      ? isFa ? 'بار گسترده q₀ (kN/m)' : 'Body Load q₀ (kN/m)'
                      : isFa ? 'بار نوک P (kN)' : 'Tip Force P (kN)'}
                  </span>
                  <input
                    type="number"
                    min={5}
                    max={500}
                    step={5}
                    value={barLoad}
                    onChange={(e) => {
                      const v = normalizeNumInput(e.target.value);
                      if (Number.isFinite(v) && v >= 5 && v <= 500) setBarLoad(v);
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] px-2.5 py-1.5 text-xs tabular-nums"
                  />
                </label>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  <span>{isFa ? 'مختصه بدون‌بعد تابع شکل ξ = x/h' : 'Local Coordinate ξ = x/h'}</span>
                  <span className="tabular-nums text-sky-700 dark:text-sky-300">{shapeXi.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={shapeXi}
                  onChange={(e) => setShapeXi(Number(e.target.value))}
                  className="w-full accent-sky-700"
                />
                <div className="grid grid-cols-3 gap-1.5 mt-2 text-[11px] tabular-nums bg-white dark:bg-[#122333] p-2 rounded-lg border border-slate-200 dark:border-slate-800">
                  <span>N₁(lin)={(shapeVal.barN1).toFixed(3)}</span>
                  <span>N₂(lin)={(shapeVal.barN2).toFixed(3)}</span>
                  <span>N₁+N₂=1.000</span>
                  <span>H₁={(shapeVal.hermiteN1).toFixed(3)}</span>
                  <span>H₂/L={(shapeVal.hermiteN2_divL).toFixed(3)}</span>
                  <span>H₃={(shapeVal.hermiteN3).toFixed(3)}</span>
                </div>
              </div>
            </div>

            {/* KPI + Charts */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isFa ? 'تغییرمکان انتهای آزاد (FEM / دقیق)' : 'Tip Disp. (FEM / Exact)'}
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                    {barRes.tipDispFem_mm.toFixed(3)} / {barRes.tipDispExact_mm.toFixed(3)} mm
                  </div>
                  <div className="text-[11px] text-teal-700 dark:text-teal-300 tabular-nums">
                    {isFa ? `خطا: ${barRes.tipDispErrorPct.toFixed(2)}٪` : `Err: ${barRes.tipDispErrorPct.toFixed(2)}%`}
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isFa ? 'تنش المان ۱ (پله‌ای) / دقیق پایه' : 'Elem-1 Stress / Exact Root'}
                  </div>
                  <div className="text-sm font-bold text-rose-700 dark:text-rose-300 tabular-nums mt-0.5">
                    {barRes.rootStressFem_MPa.toFixed(2)} / {barRes.rootStressExact_MPa.toFixed(2)} MPa
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isFa ? 'انرژی کرنشی U (FEM ≤ دقیق)' : 'Strain Energy U (FEM ≤ Exact)'}
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                    {barRes.strainEnergyFem_J.toFixed(2)} / {barRes.strainEnergyExact_J.toFixed(2)} J
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isFa ? 'خطای انرژی (قضیه کران پایین)' : 'Energy Error (Stiffer Bound)'}
                  </div>
                  <div className="text-sm font-bold text-sky-700 dark:text-sky-300 tabular-nums mt-0.5">
                    {barRes.energyErrorPct.toFixed(2)}%
                  </div>
                </div>
              </div>

              {/* SVG 1: Stress Staircase vs Exact */}
              <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                <div className="flex flex-wrap items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                  <span>{isFa ? 'پرش تنش بین المان‌های خطی (پله‌ای قرمز) در برابر پاسخ دقیق (آبی)' : 'Inter-Element Constant Stress Jumps (Red) vs Exact Axial Stress (Blue)'}</span>
                  <span className="text-[11px] text-slate-500">MPa</span>
                </div>
                <svg viewBox={`0 0 ${barStressSvg.W} ${barStressSvg.H}`} className="w-full h-auto bg-white dark:bg-[#122333] rounded-lg border border-slate-200 dark:border-slate-800">
                  <line x1={barStressSvg.padL} y1={barStressSvg.H - barStressSvg.padB} x2={barStressSvg.W - barStressSvg.padR} y2={barStressSvg.H - barStressSvg.padB} stroke="#94a3b8" strokeWidth="1" />
                  <line x1={barStressSvg.padL} y1={barStressSvg.padT} x2={barStressSvg.padL} y2={barStressSvg.H - barStressSvg.padB} stroke="#94a3b8" strokeWidth="1" />
                  <path d={barStressSvg.exactPath} fill="none" stroke="#0284c7" strokeWidth="2.2" />
                  <path d={barStressSvg.femPath} fill="none" stroke="#e11d48" strokeWidth="2.2" />
                  <text x={barStressSvg.padL + 6} y={barStressSvg.padT + 12} fontSize="10" fontWeight="700" fill="#0284c7">Exact σ(x)</text>
                  <text x={barStressSvg.padL + 84} y={barStressSvg.padT + 12} fontSize="10" fontWeight="700" fill="#e11d48">FEM Piecewise σ</text>
                  <text x={6} y={barStressSvg.padT + 10} fontSize="9.5" fill="#64748b">{barStressSvg.maxS.toFixed(1)}</text>
                  <text x={18} y={barStressSvg.H - barStressSvg.padB} fontSize="9.5" fill="#64748b">0</text>
                  <text x={barStressSvg.W - 55} y={barStressSvg.H - 10} fontSize="9.5" fill="#64748b">x = {barLength} m</text>
                </svg>
              </div>

              {/* SVG 2: Shape Functions */}
              <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                <div className="flex flex-wrap items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                  <span>{isFa ? 'توابع شکل خطی میله (نقطه‌چین) و مکعبی هرمیت تیر (پیوسته)' : 'Linear Bar Shape Functions (Dashed) vs Cubic Hermite Beam Functions (Solid)'}</span>
                  <span className="text-[11px] tabular-nums text-sky-700 dark:text-sky-300">ξ = {shapeXi.toFixed(2)}</span>
                </div>
                <svg viewBox={`0 0 ${shapePlotSvg.W} ${shapePlotSvg.H}`} className="w-full h-auto bg-white dark:bg-[#122333] rounded-lg border border-slate-200 dark:border-slate-800">
                  <line x1={shapePlotSvg.padL} y1={shapePlotSvg.yMap(0)} x2={shapePlotSvg.W - shapePlotSvg.padR} y2={shapePlotSvg.yMap(0)} stroke="#cbd5e1" strokeWidth="1" />
                  <line x1={shapePlotSvg.padL} y1={shapePlotSvg.padT} x2={shapePlotSvg.padL} y2={shapePlotSvg.H - shapePlotSvg.padB} stroke="#94a3b8" strokeWidth="1" />
                  <line x1={shapePlotSvg.xMap(shapeXi)} y1={shapePlotSvg.padT} x2={shapePlotSvg.xMap(shapeXi)} y2={shapePlotSvg.H - shapePlotSvg.padB} stroke="#0f766e" strokeWidth="1.2" strokeDasharray="3 2" />
                  <path d={shapePlotSvg.barN1} fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 3" />
                  <path d={shapePlotSvg.barN2} fill="none" stroke="#64748b" strokeWidth="1.6" strokeDasharray="4 3" />
                  <path d={shapePlotSvg.h1} fill="none" stroke="#0f766e" strokeWidth="2.2" />
                  <path d={shapePlotSvg.h3} fill="none" stroke="#0284c7" strokeWidth="2.2" />
                  <path d={shapePlotSvg.h2} fill="none" stroke="#007AFF" strokeWidth="1.8" />
                  <circle cx={shapePlotSvg.xMap(shapeXi)} cy={shapePlotSvg.yMap(shapeVal.hermiteN1)} r="3.5" fill="#0f766e" />
                  <circle cx={shapePlotSvg.xMap(shapeXi)} cy={shapePlotSvg.yMap(shapeVal.hermiteN3)} r="3.5" fill="#0284c7" />
                  <text x={shapePlotSvg.padL + 6} y={shapePlotSvg.padT + 11} fontSize="9.5" fontWeight="700" fill="#0f766e">H₁(ξ)</text>
                  <text x={shapePlotSvg.padL + 46} y={shapePlotSvg.padT + 11} fontSize="9.5" fontWeight="700" fill="#0284c7">H₃(ξ)</text>
                  <text x={shapePlotSvg.padL + 86} y={shapePlotSvg.padT + 11} fontSize="9.5" fontWeight="700" fill="#007AFF">H₂/L</text>
                  <text x={shapePlotSvg.padL + 126} y={shapePlotSvg.padT + 11} fontSize="9.5" fill="#64748b">Linear N₁,N₂ (- -)</text>
                </svg>
              </div>
            </div>
          </div>

          {/* Student Check + Convergence Table */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                <HelpCircle className="w-4 h-4 text-teal-700 dark:text-teal-300" />
                <span>
                  {isFa
                    ? 'خودآزمایی مهندس: تنش المان ۱ (MPa) در این مش N-المانی چند است؟'
                    : 'Self-Check: Enter Element-1 Axial Stress (MPa) for this N-element mesh:'}
                </span>
              </div>
              <input
                type="text"
                value={studentStressGuess}
                onChange={(e) => setStudentStressGuess(e.target.value)}
                placeholder={isFa ? 'مثال: 26.25 (یا با ارقام فارسی)' : 'e.g. 26.25'}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] px-3 py-2 text-xs tabular-nums"
              />
              {hasGuess && (
                <div className={`text-xs font-semibold flex items-center gap-1.5 ${guessCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                  {guessCorrect ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                  <span>
                    {guessCorrect
                      ? isFa
                        ? `صحیح! مقدار FEM در المان پایه برابر ${barRes.rootStressFem_MPa.toFixed(2)} MPa است (تنش میانه المان ۱).`
                        : `Correct! Element-1 constant FEM stress is ${barRes.rootStressFem_MPa.toFixed(2)} MPa.`
                      : isFa
                        ? `مقدار المان پایه برابر ${barRes.rootStressFem_MPa.toFixed(2)} MPa است (در وسط المان اول محاسبه می‌شود، نه x=0).`
                        : `Target Element-1 stress is ${barRes.rootStressFem_MPa.toFixed(2)} MPa (evaluated at element midpoint).`}
                  </span>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 overflow-x-auto bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
              <table className="w-full text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400">
                    <th className="py-1.5 px-2 text-start">N</th>
                    <th className="py-1.5 px-2 text-start">DOF</th>
                    <th className="py-1.5 px-2 text-start">{isFa ? 'خیز نوک (mm)' : 'Tip u (mm)'}</th>
                    <th className="py-1.5 px-2 text-start">{isFa ? 'خطای خیز٪' : 'Disp Err%'}</th>
                    <th className="py-1.5 px-2 text-start">{isFa ? 'انرژی U (J)' : 'Energy U (J)'}</th>
                    <th className="py-1.5 px-2 text-start">{isFa ? 'خطای انرژی٪' : 'Energy Err%'}</th>
                  </tr>
                </thead>
                <tbody>
                  {barRes.convergenceSweep.slice(0, 7).map((row) => (
                    <tr
                      key={row.nElem}
                      className={`border-b border-slate-200/70 dark:border-slate-800 ${
                        row.nElem === barRes.numElements ? 'bg-teal-50 dark:bg-teal-900/20 font-bold' : ''
                      }`}
                    >
                      <td className="py-1 px-2">{row.nElem}</td>
                      <td className="py-1 px-2">{row.dofCount}</td>
                      <td className="py-1 px-2">{row.tipDispFem_mm.toFixed(3)}</td>
                      <td className="py-1 px-2">{row.tipErrorPct.toFixed(3)}%</td>
                      <td className="py-1 px-2">{row.strainEnergyFem_J.toFixed(2)}</td>
                      <td className="py-1 px-2 text-sky-700 dark:text-sky-300">{row.energyErrorPct.toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: BEAM HERMITE CONVERGENCE & FRAME2D PARITY ================= */}
      {activeTab === 'fem_beam_convergence' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3.5">
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'cantilever_udl' as const, fa: 'طره یکنواخت', en: 'Cant. UDL' },
                    { id: 'cantilever_triangular' as const, fa: 'طره مثلثی', en: 'Cant. Tri.' },
                    { id: 'propped_udl' as const, fa: 'گیردار–غلتک', en: 'Propped UDL' },
                  ]
                ).map((p) => (
                  <button
 key={p.id}
 type="button"
 onClick={() => setBeamPreset(p.id)}
 className={`py-2 px-2 rounded-lg text-[11px] font-semibold border cursor-pointer ${
 beamPreset === p.id
 ? 'bg-sky-700 text-white border-sky-700'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
 }`}
 >
                    {isFa ? p.fa : p.en}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
 type="button"
 onClick={() => setBeamLoadMode('consistent_hermite')}
 className={`py-2 px-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
 beamLoadMode === 'consistent_hermite'
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
 }`}
 >
                  {isFa ? 'بار گره‌ای سازگار (هرمیت)' : 'Consistent Hermite Loads'}
                </button>
                <button
 type="button"
 onClick={() => setBeamLoadMode('lumped_nodal')}
 className={`py-2 px-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
 beamLoadMode === 'lumped_nodal'
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
 }`}
 >
                  {isFa ? 'بار متمرکز گره‌ای (Lumped)' : 'Lumped Nodal Forces'}
                </button>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  <span>{isFa ? 'تعداد المان‌های تیر (N)' : 'Beam Mesh Elements (N)'}</span>
                  <span className="tabular-nums text-teal-700 dark:text-teal-300">{beamNumElem}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={20}
                  step={1}
                  value={beamNumElem}
                  onChange={(e) => setBeamNumElem(Number(e.target.value))}
                  className="w-full accent-teal-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs">
                  <span className="text-slate-600 dark:text-slate-400 font-semibold">{isFa ? 'طول دهانه L (m)' : 'Span L (m)'}</span>
                  <input
                    type="number"
                    min={1}
                    max={16}
                    step={0.5}
                    value={beamLength}
                    onChange={(e) => {
                      const v = normalizeNumInput(e.target.value);
                      if (Number.isFinite(v) && v >= 1 && v <= 16) setBeamLength(v);
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] px-2.5 py-1.5 text-xs tabular-nums"
                  />
                </label>
                <label className="block text-xs">
                  <span className="text-slate-600 dark:text-slate-400 font-semibold">{isFa ? 'بار گسترده w₀ (kN/m)' : 'Load w₀ (kN/m)'}</span>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    step={1}
                    value={beamW0}
                    onChange={(e) => {
                      const v = normalizeNumInput(e.target.value);
                      if (Number.isFinite(v) && v >= 1 && v <= 120) setBeamW0(v);
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] px-2.5 py-1.5 text-xs tabular-nums"
                  />
                </label>
                <label className="block text-xs">
                  <span className="text-slate-600 dark:text-slate-400 font-semibold">{isFa ? 'مدول E (GPa)' : 'Modulus E (GPa)'}</span>
                  <input
                    type="number"
                    min={10}
                    max={400}
                    step={10}
                    value={beamE}
                    onChange={(e) => {
                      const v = normalizeNumInput(e.target.value);
                      if (Number.isFinite(v) && v >= 10 && v <= 400) setBeamE(v);
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] px-2.5 py-1.5 text-xs tabular-nums"
                  />
                </label>
                <label className="block text-xs">
                  <span className="text-slate-600 dark:text-slate-400 font-semibold">{isFa ? 'اینرسی I (cm⁴)' : 'Inertia I (cm⁴)'}</span>
                  <input
                    type="number"
                    min={500}
                    max={200000}
                    step={500}
                    value={beamI}
                    onChange={(e) => {
                      const v = normalizeNumInput(e.target.value);
                      if (Number.isFinite(v) && v >= 500 && v <= 200000) setBeamI(v);
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] px-2.5 py-1.5 text-xs tabular-nums"
                  />
                </label>
              </div>

              <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-lg p-3 text-xs space-y-1">
                <div className="font-bold text-teal-800 dark:text-teal-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isFa ? 'تطبیق زنده با حل‌گر Frame2D (آزمایشگاه ۲۱):' : 'Live Parity Check vs. solveFrame2D Engine:'}</span>
                </div>
                <div className="tabular-nums text-slate-700 dark:text-slate-300">
                  {isFa
                    ? `خیز کلیدی: FEM = ${beamRes.femTipOrMidDisp_mm.toFixed(3)} mm | Frame2D = ${beamRes.frame2dParityDisp_mm.toFixed(3)} mm`
                    : `Key Deflection: FEM = ${beamRes.femTipOrMidDisp_mm.toFixed(3)} mm | Frame2D = ${beamRes.frame2dParityDisp_mm.toFixed(3)} mm`}
                </div>
                <div className="tabular-nums text-slate-700 dark:text-slate-300">
                  {isFa
                    ? `لنگر انحنای خام EIv'' = ${beamRes.femMaxMoment_kNm.toFixed(2)} kN·m | بازیابی تعادلی Frame2D = ${beamRes.frame2dParityMoment_kNm.toFixed(2)} kN·m`
                    : `Raw EIv'' Moment = ${beamRes.femMaxMoment_kNm.toFixed(2)} kN·m | Frame2D End-Force = ${beamRes.frame2dParityMoment_kNm.toFixed(2)} kN·m`}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isFa ? 'خیز کلیدی FEM / دقیق' : 'Key Disp. FEM / Exact'}
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                    {beamRes.femTipOrMidDisp_mm.toFixed(2)} / {beamRes.exactTipOrMidDisp_mm.toFixed(2)} mm
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isFa ? 'خطای خیز مش فعلی' : 'Current Disp. Error'}
                  </div>
                  <div className="text-sm font-bold text-teal-700 dark:text-teal-300 tabular-nums mt-0.5">
                    {beamRes.dispErrorPct.toFixed(3)}%
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isFa ? 'لنگر پایه (انحنای EIv″ / دقیق)' : 'Root M (Curv. / Exact)'}
                  </div>
                  <div className="text-sm font-bold text-rose-700 dark:text-rose-300 tabular-nums mt-0.5">
                    {beamRes.femMaxMoment_kNm.toFixed(2)} / {beamRes.exactMaxMoment_kNm.toFixed(2)} kN·m
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isFa ? 'خطای لنگر بدون اصلاح FEM' : 'Raw Curvature M Err%'}
                  </div>
                  <div className="text-sm font-bold text-sky-700 dark:text-sky-300 tabular-nums mt-0.5">
                    {beamRes.momentErrorPct.toFixed(2)}%
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                  {isFa ? 'منحنی خیز FEM هرمیت (قرمز) در برابر خط کشسان تحلیلی دقیق (آبی)' : 'Hermite FEM Elastic Curve (Red) vs Exact Analytical Deflection (Blue)'}
                </div>
                <svg viewBox={`0 0 ${beamProfileSvg.W} ${beamProfileSvg.H}`} className="w-full h-auto bg-white dark:bg-[#122333] rounded-lg border border-slate-200 dark:border-slate-800">
                  <line x1={beamProfileSvg.padL} y1={beamProfileSvg.y0} x2={beamProfileSvg.W - beamProfileSvg.padR} y2={beamProfileSvg.y0} stroke="#94a3b8" strokeDasharray="3 2" strokeWidth="1" />
                  <path d={beamProfileSvg.exDispPath} fill="none" stroke="#0284c7" strokeWidth="2.4" />
                  <path d={beamProfileSvg.femDispPath} fill="none" stroke="#e11d48" strokeWidth="2" strokeDasharray="5 3" />
                  <text x={beamProfileSvg.padL + 6} y={beamProfileSvg.padT + 12} fontSize="10" fontWeight="700" fill="#0284c7">Exact v(x)</text>
                  <text x={beamProfileSvg.padL + 78} y={beamProfileSvg.padT + 12} fontSize="10" fontWeight="700" fill="#e11d48">FEM v_h(x)</text>
                  <text x={8} y={beamProfileSvg.H - beamProfileSvg.padB} fontSize="9.5" fill="#64748b">{beamProfileSvg.minV.toFixed(1)} mm</text>
                </svg>
              </div>

              <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                  {isFa ? 'نمودار همگرایی h-refinement: کاهش خطای درصدی با افزایش N از ۱ به ۲۰' : 'h-Refinement Convergence: Relative Error (%) vs Mesh Count N = 1..20'}
                </div>
                <svg viewBox={`0 0 ${beamConvSvg.W} ${beamConvSvg.H}`} className="w-full h-auto bg-white dark:bg-[#122333] rounded-lg border border-slate-200 dark:border-slate-800">
                  <line x1={beamConvSvg.padL} y1={beamConvSvg.H - beamConvSvg.padB} x2={beamConvSvg.W - beamConvSvg.padR} y2={beamConvSvg.H - beamConvSvg.padB} stroke="#94a3b8" strokeWidth="1" />
                  <line x1={beamConvSvg.padL} y1={beamConvSvg.padT} x2={beamConvSvg.padL} y2={beamConvSvg.H - beamConvSvg.padB} stroke="#94a3b8" strokeWidth="1" />
                  <line x1={beamConvSvg.xMap(beamRes.numElements)} y1={beamConvSvg.padT} x2={beamConvSvg.xMap(beamRes.numElements)} y2={beamConvSvg.H - beamConvSvg.padB} stroke="#0f766e" strokeDasharray="3 2" strokeWidth="1.2" />
                  <path d={beamConvSvg.dispPath} fill="none" stroke="#0284c7" strokeWidth="2.2" />
                  <path d={beamConvSvg.momPath} fill="none" stroke="#007AFF" strokeWidth="2.2" />
                  <text x={beamConvSvg.padL + 6} y={beamConvSvg.padT + 12} fontSize="10" fontWeight="700" fill="#0284c7">Disp Err%</text>
                  <text x={beamConvSvg.padL + 84} y={beamConvSvg.padT + 12} fontSize="10" fontWeight="700" fill="#007AFF">Curvature M Err%</text>
                  <text x={8} y={beamConvSvg.padT + 10} fontSize="9.5" fill="#64748b">{beamConvSvg.maxErr.toFixed(1)}%</text>
                  <text x={beamConvSvg.padL} y={beamConvSvg.H - 10} fontSize="9.5" fill="#64748b">N=1</text>
                  <text x={beamConvSvg.W - 44} y={beamConvSvg.H - 10} fontSize="9.5" fill="#64748b">N=20</text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: SOFTWARE WORKFLOW AUDIT & DIAGNOSTICS ================= */}
      {activeTab === 'software_workflow_audit' && (
        <div className="space-y-5">
          {/* Live Benchmark Cross-Audit */}
          <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                {isFa ? 'ممیزی زنده مدل معیار: حل دستی مهندسی در برابر حل‌گر ماتریسی Frame2D' : 'Live Benchmark Cross-Audit: Hand Bound vs Matrix Frame2D Solver'}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'cont_beam_2span' as const, fa: 'تیر پیوسته ۲ دهانه', en: '2-Span Beam' },
                    { id: 'truss_5bar' as const, fa: 'خرپای مثلثی', en: 'Triangular Truss' },
                    { id: 'portal_2story_lateral' as const, fa: 'قاب خمشی جانبی', en: 'Portal Frame' },
                  ]
                ).map((b) => (
                  <button
 key={b.id}
 type="button"
 onClick={() => setBenchId(b.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
 benchId === b.id
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
 }`}
 >
                    {isFa ? b.fa : b.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                <div className="text-[11px] text-slate-500">{isFa ? benchRes.handTargetLabelFa : benchRes.handTargetLabelEn}</div>
                <div className="text-sm font-bold text-sky-700 dark:text-sky-300 tabular-nums mt-0.5">
                  {benchRes.handTargetValue.toFixed(2)} {benchRes.unit}
                </div>
              </div>
              <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                <div className="text-[11px] text-slate-500">{isFa ? 'خروجی حل‌گر ماتریسی' : 'Matrix FEM Output'}</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                  {benchRes.femSolverValue.toFixed(2)} {benchRes.unit}
                </div>
              </div>
              <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                <div className="text-[11px] text-slate-500">{isFa ? 'اختلاف درصدی' : 'Diff %'}</div>
                <div className="text-sm font-bold text-teal-700 dark:text-teal-300 tabular-nums mt-0.5">
                  {benchRes.diffPct.toFixed(3)}%
                </div>
              </div>
              <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                <div className="text-[11px] text-slate-500">{isFa ? 'باقیمانده تعادل کلی' : 'Max Eq. Residual'}</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                  {benchRes.equilibriumMaxResidual.toExponential(1)}
                </div>
              </div>
              <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-lg p-3 flex flex-col justify-center">
                <div className="text-[11px] text-slate-500">{isFa ? 'وضعیت ممیزی' : 'Audit Status'}</div>
                <div className={`text-xs font-bold flex items-center gap-1 mt-0.5 ${benchRes.passedAudit ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {benchRes.passedAudit
                      ? isFa ? 'تأیید ممیزی' : 'Audit Passed'
                      : isFa ? 'نیاز به بازبینی' : 'Review Needed'}
                  </span>
                </div>
              </div>
            </div>

            {/* Pre-software Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {(
                [
                  { id: 'c1', fa: '۱. همخوانی سیستم واحدها پیش از ورود داده (kN, m, kN/m² = kPa)', en: '1. Consistent SI Units before input (kN, m, kN/m²)' },
                  { id: 'c2', fa: '۲. تعریف دقیق تکیه‌گاه‌ها و جلوگیری از حرکت جسم صلب (det[K] ≠ 0)', en: '2. Explicit supports preventing rigid-body zero pivots' },
                  { id: 'c3', fa: '۳. تخمین دستی کران بار و واکنش (ΣF_y, wL²/8) پیش از اجرا', en: '3. Hand-bound estimate (ΣFy, wL²/8) before running solver' },
                  { id: 'c4', fa: '۴. بازبینی شکل تغییرشکل‌یافته، تعادل گره‌ای و قید نسخه نرم‌افزار', en: '4. Deflected-shape sanity check & software version logging' },
                ]
              ).map((item) => (
                <label
                  key={item.id}
                  className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(checkedSteps[item.id])}
                    onChange={(e) => setCheckedSteps((prev) => ({ ...prev, [item.id]: e.target.checked }))}
                    className="accent-teal-700"
                  />
                  <span>{isFa ? item.fa : item.en}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Interactive Warning / Error Diagnostics */}
          <div className="space-y-3">
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              {isFa ? 'تمرین تشخیص خطا و هشدارهای متداول نرم‌افزارهای تحلیل سازه (مبحث ۱۵۷):' : 'Interactive Solver Warning & Error Triage (Topic 157):'}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {SOFTWARE_DIAGNOSTICS.map((sc) => {
                const picked = diagChoices[sc.id];
                const isRight = picked === sc.correctIdx;
                return (
                  <div
                    key={sc.id}
                    className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 flex flex-col justify-between space-y-2.5"
                  >
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-relaxed">
                      {isFa ? sc.symptomFa : sc.symptomEn}
                    </p>
                    <div className="space-y-1.5">
                      {(isFa ? sc.optionsFa : sc.optionsEn).map((opt, idx) => (
                        <button
 key={idx}
 type="button"
 onClick={() => setDiagChoices((prev) => ({ ...prev, [sc.id]: idx }))}
 className={`w-full text-start text-[11px] px-2.5 py-2 rounded-lg border transition-colors cursor-pointer ${
 picked === idx
 ? idx === sc.correctIdx
 ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-600 text-emerald-800 dark:text-emerald-300 font-semibold'
 : 'bg-rose-50 dark:bg-rose-950/30 border-rose-500 text-rose-800 dark:text-rose-300 font-semibold'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-500'
 }`}
 >
                          {opt}
                        </button>
                      ))}
                    </div>
                    {picked !== undefined && (
                      <p className={`text-[11px] leading-relaxed ${isRight ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}`}>
                        {isFa ? sc.explanationFa : sc.explanationEn}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Software Comparison Matrix (Topics 150-155 & 160) */}
          <div className="overflow-x-auto bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
              {isFa
                ? 'مقایسه تطبیقی نرم‌افزارهای تحلیل سازه، نقاط تمرکز و حدود نسخه/مجوز (مباحث ۱۵۰–۱۶۰):'
                : 'Comparative Matrix of Structural Software Platforms & License Boundaries (Topics 150–160):'}
            </div>
            <table className="w-full text-[11px] leading-relaxed">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400">
                  <th className="py-2 px-2 text-start">{isFa ? 'نرم‌افزار' : 'Software'}</th>
                  <th className="py-2 px-2 text-start">{isFa ? 'حوزه کاربرد اصلی' : 'Primary Domain'}</th>
                  <th className="py-2 px-2 text-start">{isFa ? 'توانمندی المان/حل‌گر' : 'Element / Solver Focus'}</th>
                  <th className="py-2 px-2 text-start">{isFa ? 'نکته ممیزی مهندسی' : 'Engineering QA Check'}</th>
                  <th className="py-2 px-2 text-start">{isFa ? 'مجوز و محدودیت' : 'License / Scope Note'}</th>
                </tr>
              </thead>
              <tbody>
                {SOFTWARE_COMPARISON_ROWS.map((r) => (
                  <tr key={r.name} className="border-b border-slate-200/70 dark:border-slate-800 align-top">
                    <td className="py-2 px-2 font-bold text-teal-800 dark:text-teal-300 whitespace-nowrap">{r.name}</td>
                    <td className="py-2 px-2">{isFa ? r.domainFa : r.domainEn}</td>
                    <td className="py-2 px-2">{isFa ? r.elementsFa : r.elementsEn}</td>
                    <td className="py-2 px-2">{isFa ? r.auditNoteFa : r.auditNoteEn}</td>
                    <td className="py-2 px-2 text-slate-600 dark:text-slate-400">{isFa ? r.licenseFa : r.licenseEn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
