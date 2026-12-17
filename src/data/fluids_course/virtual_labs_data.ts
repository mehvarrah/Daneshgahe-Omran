/**
 * Phase 6: Structured Virtual Laboratory Protocols & Synthetic Educational Datasets (LAB-01..LAB-15)
 * Strictly aligned with Civil Engineering Fluid Mechanics (CE-801) SI Curriculum.
 *
 * SCIENTIFIC INTEGRITY NOTICE:
 * Every numerical table below is explicitly marked as synthetic educational sample data
 * («داده آموزشی فرضی») for pedagogical demonstration of calculation workflows and error analysis.
 * Real physical experiments must follow official laboratory safety manuals under instructor supervision.
 */

export interface VirtualLabDataRow {
  run: number;
  xValue: number;
  yMeasuredSynthetic: number;
  yTheoretical: number;
  noteFa?: string;
}

export interface FluidVirtualLabDataset {
  labId: string;
  isSyntheticEducationalData: true;
  syntheticLabelFa: string;
  syntheticLabelEn: string;
  theoryLatex: string;
  theorySummaryFa: string;
  theorySummaryEn: string;
  apparatusFa: string[];
  apparatusEn: string[];
  procedureStepsFa: string[];
  procedureStepsEn: string[];
  xAxisLabelFa: string;
  xAxisLabelEn: string;
  xUnit: string;
  yAxisLabelFa: string;
  yAxisLabelEn: string;
  yUnit: string;
  rows: VirtualLabDataRow[];
  sampleConclusionFa: string;
  sampleConclusionEn: string;
}

export const LAB_SAFETY_NOTICE = {
  fa: 'فعالیت واقعی آزمایشگاهی باید صرفاً مطابق دستورالعمل رسمی آزمایشگاه هیدرولیک دانشگاه و زیر نظر مسئول آزمایشگاه انجام شود. تمام اعداد جدول زیر «داده آموزشی فرضی» صرفاً برای تمرین تحلیل داده، رسم نمودار و مقایسه نظریه با مشاهده هستند.',
  en: 'Physical experiments must strictly follow official university hydraulics lab safety protocols under instructor supervision. All tabulated figures below are synthetic educational sample datasets for practicing data reduction and theory-vs-experiment comparison.',
} as const;

export const FLUID_VIRTUAL_LAB_DATASETS: Record<string, FluidVirtualLabDataset> = {
  lab_01_density_viscosity: {
    labId: 'lab_01_density_viscosity',
    isSyntheticEducationalData: true,
    syntheticLabelFa: 'داده آموزشی فرضی — ویسکومتر گلوله سقوطی (گلیسیرین در ۲۰°C)',
    syntheticLabelEn: 'Synthetic Sample Data — Falling-Sphere Viscometer (Glycerin at 20°C)',
    theoryLatex: '\\mu = \\frac{g\\,(\\rho_s - \\rho_f)\\,d^2}{18\\,V_t},\\qquad Re_p = \\frac{\\rho_f V_t d}{\\mu} < 0.5',
    theorySummaryFa: 'در رژیم خزشی استوکس (Re_p < 0.5)، سرعت حدی سقوط کره فولادی متناسب با مجذور قطر آن است و از شیب خط V_t بر حسب d² می‌توان لزجت دینامیکی μ را استخراج کرد.',
    theorySummaryEn: 'In Stokes creeping flow (Re_p < 0.5), terminal fall velocity scales with d², allowing dynamic viscosity μ extraction from V_t vs. d².',
    apparatusFa: ['استوانه مدرج شیشه‌ای بلند', 'گوی‌های فولادی کالیبره‌شده (۲ تا ۶ mm)', 'ترازوی دیجیتال و میکرومتر', 'کرنومتر دیجیتال و دماسنج'],
    apparatusEn: ['Tall graduated glass cylinder', 'Calibrated steel spheres (2–6 mm)', 'Digital balance & micrometer', 'Digital stopwatch & thermometer'],
    procedureStepsFa: [
      'چگالی سیال را با هیدرومتر یا پیکنومتر و دمای سیال را ثبت کنید.',
      'قطر و جرم هر گوی را ۳ بار اندازه گرفته و میانگین بگیرید.',
      'گوی را آرام در مرکز سطح آزاد رها کرده و زمان عبور بین دو خط نشانه‌گذاری (پس از رسیدن به سرعت حدی) را ثبت کنید.',
    ],
    procedureStepsEn: [
      'Measure fluid density (hydrometer/pycnometer) and record temperature.',
      'Measure sphere diameter and mass three times for mean accuracy.',
      'Release sphere gently at centerline and time travel between terminal-velocity marks.',
    ],
    xAxisLabelFa: 'قطر کره d',
    xAxisLabelEn: 'Sphere Diameter d',
    xUnit: 'mm',
    yAxisLabelFa: 'سرعت حدی V_t',
    yAxisLabelEn: 'Terminal Velocity V_t',
    yUnit: 'mm/s',
    rows: [
      { run: 1, xValue: 2.0, yMeasuredSynthetic: 13.8, yTheoretical: 14.3, noteFa: 'Re_p = 0.03 (معتبر)' },
      { run: 2, xValue: 3.0, yMeasuredSynthetic: 31.4, yTheoretical: 32.1, noteFa: 'Re_p = 0.11' },
      { run: 3, xValue: 4.0, yMeasuredSynthetic: 55.6, yTheoretical: 57.1, noteFa: 'Re_p = 0.25' },
      { run: 4, xValue: 5.0, yMeasuredSynthetic: 86.2, yTheoretical: 89.2, noteFa: 'اثر دیواره استوانه' },
      { run: 5, xValue: 6.0, yMeasuredSynthetic: 122.5, yTheoretical: 128.5, noteFa: 'نیاز به تصحیح لادنبرگ' },
    ],
    sampleConclusionFa: 'سرعت تجربی فرضی حدود ۲ تا ۵ درصد کمتر از پیش‌بینی استوکس است که ناشی از اثر ترمزی دیواره استوانه (تصحیح Ladenburg) در قطرهای بزرگ‌تر است.',
    sampleConclusionEn: 'Synthetic measured fall velocities sit 2–5% below ideal Stokes theory due to cylinder wall retardation (Ladenburg correction) at larger sphere diameters.',
  },

  lab_02_hydrostatic_force: {
    labId: 'lab_02_hydrostatic_force',
    isSyntheticEducationalData: true,
    syntheticLabelFa: 'داده آموزشی فرضی — دستگاه فشار هیدرواستاتیکی ربع‌استوانه (b = 75 mm, d = 100 mm)',
    syntheticLabelEn: 'Synthetic Sample Data — Hydrostatic Quadrant Apparatus (b = 75 mm, d = 100 mm)',
    theoryLatex: 'F_R = \\gamma h_c A,\\qquad M_{\\text{hydro}} = F_R\\,y_p = m g L_{\\text{arm}}',
    theorySummaryFa: 'در تراز افقی بازوی دستگاه، گشتاور وزنه‌های تعادل (mgL) با گشتاور نیروی هیدرواستاتیکی روی وجه تخت انتهایی ربع‌استوانه برابر می‌شود.',
    theorySummaryEn: 'At horizontal balance beam equilibrium, counterweight moment mgL equals the hydrostatic moment on the submerged flat end-face.',
    apparatusFa: ['دستگاه فشار هیدرواستاتیکی (ربع‌استوانه اکریلیک)', 'بازوی تعادل با تراز حبابی و کفه وزنه', 'مجموعه وزنه‌های کالیبره‌شده (۵۰ تا ۵۰۰ g)', 'شیر تخلیه دقیق و خط‌کش عمق'],
    apparatusEn: ['Acrylic quadrant hydrostatic bench', 'Counterbalanced pivot arm with spirit level', 'Calibrated mass set (50–500 g)', 'Drain valve & depth scale'],
    procedureStepsFa: [
      'مخزن خالی را با وزنه تعادل کاملاً افقی (تراز حبابی در مرکز) صفر کنید.',
      'وزنه مشخص روی کفه بگذارید و آب را آرام پر کنید تا بازو مجدداً افقی شود.',
      'عمق آب y را از مقیاس ثبت کرده و برای ۵ پله استغراق جزئی و کامل تکرار کنید.',
    ],
    procedureStepsEn: [
      'Zero the empty quadrant arm using the counterbalance until the spirit level is centered.',
      'Place a calibrated mass on the pan and slowly add water until balance is restored.',
      'Record water depth y across 5 partial and full submergence increments.',
    ],
    xAxisLabelFa: 'عمق استغراق y',
    xAxisLabelEn: 'Submergence Depth y',
    xUnit: 'mm',
    yAxisLabelFa: 'نیروی هیدرواستاتیکی F_R',
    yAxisLabelEn: 'Hydrostatic Force F_R',
    yUnit: 'N',
    rows: [
      { run: 1, xValue: 60, yMeasuredSynthetic: 1.36, yTheoretical: 1.32, noteFa: 'استغراق جزئی' },
      { run: 2, xValue: 80, yMeasuredSynthetic: 2.39, yTheoretical: 2.35, noteFa: 'استغراق جزئی' },
      { run: 3, xValue: 100, yMeasuredSynthetic: 3.74, yTheoretical: 3.67, noteFa: 'لبه بالایی مماس' },
      { run: 4, xValue: 130, yMeasuredSynthetic: 5.95, yTheoretical: 5.87, noteFa: 'استغراق کامل' },
      { run: 5, xValue: 160, yMeasuredSynthetic: 8.19, yTheoretical: 8.08, noteFa: 'استغراق کامل' },
    ],
    sampleConclusionFa: 'رشد سهموی نیرو در استغراق جزئی (متناسب با y²) و رشد خطی آن پس از استغراق کامل (y > 100 mm) با خطای کمتر از ۳٪ تأیید شد.',
    sampleConclusionEn: 'Quadratic force growth in partial submergence (∝ y²) transitions cleanly to linear growth in full submergence within <3% synthetic error.',
  },

  lab_03_center_of_pressure: {
    labId: 'lab_03_center_of_pressure',
    isSyntheticEducationalData: true,
    syntheticLabelFa: 'داده آموزشی فرضی — تعیین عمق مرکز فشار در وجه قائم مستطیلی (H = 100 mm)',
    syntheticLabelEn: 'Synthetic Sample Data — Center of Pressure on Vertical Plate (H = 100 mm)',
    theoryLatex: 'y_p = y_c + \\frac{I_{xc}}{y_c A} = y_c + \\frac{H^2}{12\\,y_c}',
    theorySummaryFa: 'با افزایش عمق استغراق، ترم خروج از مرکز e = H²/(12 y_c) کوچک می‌شود و مرکز فشار به مرکز سطح نزدیک می‌گردد اما هرگز با آن منطبق نمی‌شود.',
    theorySummaryEn: 'As submergence increases, eccentricity e = H²/(12 y_c) shrinks monotonically, so y_p approaches y_c asymptotically from below.',
    apparatusFa: ['دستگاه ربع‌استوانه هیدرواستاتیک', 'مقیاس میلی‌متری عمق آب', 'مجموعه وزنه و بازوی ۲۷۵ mm'],
    apparatusEn: ['Hydrostatic quadrant apparatus', 'Millimeter water-level scale', 'Calibrated weights & 275 mm moment arm'],
    procedureStepsFa: [
      'برای هر عمق استغراق کامل، جرم تعادل m را قرائت کنید.',
      'از تعادل گشتاور، بازوی تجربی مرکز فشار نسبت به سطح آزاد (y_p,exp) را محاسبه کنید.',
      'خروج از مرکز e = y_p - y_c را در برابر عمق استغراق رسم و با رابطه نظری مقایسه کنید.',
    ],
    procedureStepsEn: [
      'Record balancing mass m across five full-submergence depths.',
      'Back-calculate experimental center of pressure y_p,exp from pivot moment equilibrium.',
      'Compare eccentricity e = y_p - y_c against H²/(12 y_c).',
    ],
    xAxisLabelFa: 'عمق مرکز سطح y_c',
    xAxisLabelEn: 'Centroid Depth y_c',
    xUnit: 'mm',
    yAxisLabelFa: 'خروج از مرکز e = y_p - y_c',
    yAxisLabelEn: 'Eccentricity e = y_p - y_c',
    yUnit: 'mm',
    rows: [
      { run: 1, xValue: 50, yMeasuredSynthetic: 17.1, yTheoretical: 16.67, noteFa: 'لبه مماس (y_p = 2H/3)' },
      { run: 2, xValue: 75, yMeasuredSynthetic: 11.4, yTheoretical: 11.11 },
      { run: 3, xValue: 100, yMeasuredSynthetic: 8.6, yTheoretical: 8.33 },
      { run: 4, xValue: 125, yMeasuredSynthetic: 6.9, yTheoretical: 6.67 },
      { run: 5, xValue: 150, yMeasuredSynthetic: 5.8, yTheoretical: 5.56 },
    ],
    sampleConclusionFa: 'در تمام نقاط e > 0 است (مرکز فشار پایین‌تر از مرکز سطح) و با سه‌برابرشدن عمق y_c، خروج از مرکز دقیقاً به یک‌سوم کاهش یافت.',
    sampleConclusionEn: 'Eccentricity remains strictly positive across all depths and drops by 3x when centroid depth triples, confirming inverse scaling.',
  },

  lab_04_buoyancy: {
    labId: 'lab_04_buoyancy',
    isSyntheticEducationalData: true,
    syntheticLabelFa: 'داده آموزشی فرضی — آزمایش پایداری متاسنتریک پانتون مستطیلی (W = 18.5 N, m_j = 0.30 kg)',
    syntheticLabelEn: 'Synthetic Sample Data — Pontoon Metacentric Height Stability (W = 18.5 N, m_j = 0.30 kg)',
    theoryLatex: 'GM = \\frac{m_j\\,x}{M_{\\text{total}}\\tan\\theta} = BM - BG,\\qquad BM = \\frac{I}{\\forall_s}',
    theorySummaryFa: 'جابجایی عرضی وزنه کوچک m_j به اندازه x گشتاور واژگونی ایجاد می‌کند که توسط گشتاور بازگرداننده W·GM·sinθ خنثی می‌شود.',
    theorySummaryEn: 'Shifting a jockey mass m_j transversely by x induces a heeling moment balanced by the restoring moment W·GM·sinθ.',
    apparatusFa: ['پانتون شناور مستطیلی با دکل مدرج', 'وزنه لغزنده عرضی و وزنه تغییر KG', 'شاقول زاویه‌سنج (درجه)', 'مخزن آب آرام'],
    apparatusEn: ['Rectangular floating pontoon with graduated mast', 'Transverse jockey weight & vertical ballast', 'Plumb-line clinometer (deg)', 'Still-water tank'],
    procedureStepsFa: [
      'جرم کل پانتون و موقعیت مرکز ثقل KG را ثبت کرده و آن را در مخزن شناور کنید.',
      'وزنه عرضی را در ۵ موقعیت x از ۲۰ تا ۱۰۰ میلی‌متر جابجا کرده و زاویه انحراف θ را بخوانید.',
      'از شیب نمودار x در برابر tan(θ)، ارتفاع متاسنتریک تجربی GM را به دست آورید.',
    ],
    procedureStepsEn: [
      'Record total pontoon weight and KG, then float the pontoon gently in the tank.',
      'Shift the jockey mass transversely from 20 to 100 mm and read heel angle θ.',
      'Extract experimental GM from the slope of tan(θ) vs. transverse offset x.',
    ],
    xAxisLabelFa: 'جابجایی عرضی وزنه x',
    xAxisLabelEn: 'Jockey Mass Offset x',
    xUnit: 'mm',
    yAxisLabelFa: 'زاویه انحراف θ',
    yAxisLabelEn: 'Heel Angle θ',
    yUnit: 'deg',
    rows: [
      { run: 1, xValue: 20, yMeasuredSynthetic: 2.1, yTheoretical: 2.02 },
      { run: 2, xValue: 40, yMeasuredSynthetic: 4.2, yTheoretical: 4.04 },
      { run: 3, xValue: 60, yMeasuredSynthetic: 6.3, yTheoretical: 6.05 },
      { run: 4, xValue: 80, yMeasuredSynthetic: 8.5, yTheoretical: 8.05 },
      { run: 5, xValue: 100, yMeasuredSynthetic: 10.7, yTheoretical: 10.03, noteFa: 'نزدیک مرز زاویه کوچک' },
    ],
    sampleConclusionFa: 'رابطه خطی tan(θ) بر حسب x مقدار GM ≈ 86 mm را تأیید کرد و در زوایای بیش از ۱۰ درجه انحراف مختصر ناشی از تقریب زاویه کوچک دیده می‌شود.',
    sampleConclusionEn: 'Linear tan(θ)–x behavior confirms GM ≈ 86 mm, with mild non-linearity emerging near 10° where small-angle theory begins to deviate.',
  },

  lab_05_bernoulli: {
    labId: 'lab_05_bernoulli',
    isSyntheticEducationalData: true,
    syntheticLabelFa: 'داده آموزشی فرضی — راستی‌آزمایی معادله برنولی در لوله همگرا–واگرا (Q = 0.28 L/s)',
    syntheticLabelEn: 'Synthetic Sample Data — Bernoulli Theorem in Converging–Diverging Duct (Q = 0.28 L/s)',
    theoryLatex: '\\frac{p}{\\gamma} + \\frac{V^2}{2g} + z = H_{\\text{total}} = \\text{const} - h_L',
    theorySummaryFa: 'در مقطع همگرا هد فشاری به هد سرعتی تبدیل می‌شود و EGL تقریباً افقی است، اما در بخش واگرا به دلیل جدایش جریان، افت هد کل h_L مشهود می‌شود.',
    theorySummaryEn: 'Pressure head converts cleanly into velocity head in the contraction, while mild boundary-layer separation in the diffuser lowers total head (EGL).',
    apparatusFa: ['میز هیدرولیک با پمپ و تانک حجمی', 'لوله همگرا–واگرا با ۶ شاخه پیزومتر', 'لوله پیتوت متحرک در محور', 'کرنومتر دیجیتال'],
    apparatusEn: ['Hydraulic bench with volumetric tank', 'Converging–diverging test duct with 6 piezometers', 'Traversing centerline Pitot probe', 'Digital stopwatch'],
    procedureStepsFa: [
      'دبی پایدار را تنظیم کرده و هواگیری کامل لوله‌های پیزومتر را انجام دهید.',
      'تراز پیزومتری (HGL) و تراز لوله پیتوت (EGL) را در ۶ ایستگاه طولی ثبت کنید.',
      'دبی را با روش حجمی–زمانی اندازه‌گیری و با هد سرعتی تئوری مقایسه کنید.',
    ],
    procedureStepsEn: [
      'Set steady discharge and bleed all air bubbles from piezometer tubes.',
      'Record static head (HGL) and Pitot total head (EGL) at 6 longitudinal taps.',
      'Measure Q volumetrically and compare theoretical vs. observed HGL.',
    ],
    xAxisLabelFa: 'فاصله طولی از ورودی x',
    xAxisLabelEn: 'Axial Distance x',
    xUnit: 'mm',
    yAxisLabelFa: 'هد فشاری پیزومتری h_p',
    yAxisLabelEn: 'Piezometric Head h_p',
    yUnit: 'mm',
    rows: [
      { run: 1, xValue: 0, yMeasuredSynthetic: 290, yTheoretical: 290, noteFa: 'ورودی D=25 mm' },
      { run: 2, xValue: 35, yMeasuredSynthetic: 266, yTheoretical: 270, noteFa: 'بخش همگرا' },
      { run: 3, xValue: 65, yMeasuredSynthetic: 118, yTheoretical: 126, noteFa: 'گلوگاه D=10 mm' },
      { run: 4, xValue: 105, yMeasuredSynthetic: 204, yTheoretical: 228, noteFa: 'شروع واگرا (افت جدایش)' },
      { run: 5, xValue: 165, yMeasuredSynthetic: 248, yTheoretical: 290, noteFa: 'خروجی (افت دائمی ۴۲ mm)' },
    ],
    sampleConclusionFa: 'در بخش همگرا تطابق با برنولی ایده‌آل بسیار بالاست، اما در واگرا ۴۲ میلی‌متر افت دائمی هد ناشی از جدایش جریان ثبت شد که ضرورت استفاده از معادله انرژی واقعی را نشان می‌دهد.',
    sampleConclusionEn: 'Ideal Bernoulli predicts contraction pressure accurately, whereas 42 mm permanent head loss appears across the diffuser due to flow separation.',
  },

  lab_06_venturi_orifice: {
    labId: 'lab_06_venturi_orifice',
    isSyntheticEducationalData: true,
    syntheticLabelFa: 'داده آموزشی فرضی — کالیبراسیون ونتوری‌متر (D₁=26 mm, D₂=16 mm)',
    syntheticLabelEn: 'Synthetic Sample Data — Venturi Meter Calibration (D₁=26 mm, D₂=16 mm)',
    theoryLatex: 'Q = C_d\\,A_2\\sqrt{\\frac{2g\\,\\Delta h}{1 - (D_2/D_1)^4}}',
    theorySummaryFa: 'دبی واقعی متناسب با ریشه دوم اختلاف هد پیزومتری √Δh است و ضریب تخلیه C_d اثر اصطکاک و یکنواخت‌نبودن پروفیل سرعت را جبران می‌کند.',
    theorySummaryEn: 'Actual discharge scales linearly with √Δh; the discharge coefficient C_d accounts for friction and non-uniform velocity profiles.',
    apparatusFa: ['ونتوری‌متر شفاف و صفحه اوریفیس', 'مانومتر تفاضلی یا تابلوی پیزومتر', 'میز هیدرولیک با مخزن حجمی و کرنومتر'],
    apparatusEn: ['Transparent Venturi & orifice plates', 'Differential manometer / piezometer board', 'Volumetric hydraulic bench & stopwatch'],
    procedureStepsFa: [
      'در ۵ دبی متفاوت، اختلاف ارتفاع پیزومتر ورودی و گلوگاه (Δh) را قرائت کنید.',
      'دبی واقعی را با اندازه‌گیری زمان پرشدن حجم مشخص (مثلاً ۱۰ لیتر) به دست آورید.',
      'نمودار Q بر حسب √Δh را رسم کرده و ضریب تخلیه متوسط C_d را محاسبه کنید.',
    ],
    procedureStepsEn: [
      'Measure differential head Δh across 5 steady flow settings.',
      'Record volumetric discharge Q using timed collection.',
      'Plot Q vs. √Δh and compute mean discharge coefficient C_d.',
    ],
    xAxisLabelFa: 'ریشه اختلاف هد √Δh',
    xAxisLabelEn: 'Root Head Differential √Δh',
    xUnit: 'm⁰·⁵',
    yAxisLabelFa: 'دبی حجمی Q',
    yAxisLabelEn: 'Discharge Q',
    yUnit: 'L/s',
    rows: [
      { run: 1, xValue: 0.25, yMeasuredSynthetic: 0.227, yTheoretical: 0.236, noteFa: 'C_d = 0.962' },
      { run: 2, xValue: 0.35, yMeasuredSynthetic: 0.321, yTheoretical: 0.331, noteFa: 'C_d = 0.970' },
      { run: 3, xValue: 0.45, yMeasuredSynthetic: 0.414, yTheoretical: 0.426, noteFa: 'C_d = 0.972' },
      { run: 4, xValue: 0.55, yMeasuredSynthetic: 0.508, yTheoretical: 0.520, noteFa: 'C_d = 0.977' },
      { run: 5, xValue: 0.65, yMeasuredSynthetic: 0.601, yTheoretical: 0.615, noteFa: 'C_d = 0.977' },
    ],
    sampleConclusionFa: 'میانگین ضریب تخلیه ونتوری C_d ≈ 0.972 به دست آمد که نشانگر افت بسیار کم آن در مقایسه با اوریفیس‌متر (C_d ≈ 0.62) است.',
    sampleConclusionEn: 'Mean Venturi discharge coefficient C_d ≈ 0.972 confirms minimal irreversible loss compared with sharp-edged orifice meters (~0.62).',
  },

  lab_07_reynolds: {
    labId: 'lab_07_reynolds',
    isSyntheticEducationalData: true,
    syntheticLabelFa: 'داده آموزشی فرضی — آزمایش کلاسیک رینولدز (لوله شیشه‌ای D = 12 mm، آب ۲۰°C)',
    syntheticLabelEn: 'Synthetic Sample Data — Osborne Reynolds Visualization (D = 12 mm, Water 20°C)',
    theoryLatex: 'Re = \\frac{\\rho V D}{\\mu} = \\frac{4 Q}{\\pi D \\nu}',
    theorySummaryFa: 'رگه رنگی در Re < 2300 مستقیم و آرام، در ۲۳۰۰ تا ۴۰۰۰ مواج/متناوب و در Re > 4000 کاملاً در مقطع پراکنده (آشفته) می‌شود.',
    theorySummaryEn: 'The dye streak remains razor-straight for Re < 2300, oscillates intermittently in 2300–4000, and disperses rapidly across the tube above Re > 4000.',
    apparatusFa: ['دستگاه رینولدز با مخزن هد ثابت و لوله شیشه‌ای', 'مخزن رنگ و سوزن تزریق هم‌محور', 'استوانه مدرج، کرنومتر و دماسنج'],
    apparatusEn: ['Constant-head Reynolds apparatus with glass observation tube', 'Dye reservoir & axial injector needle', 'Graduated cylinder, stopwatch & thermometer'],
    procedureStepsFa: [
      'پس از تثبیت کامل آب مخزن و حذف ارتعاش، شیر خروجی را بسیار اندک باز کرده و رگه رنگ تزریق کنید.',
      'در ۵ دبی افزایشی، الگوی رگه رنگ را ثبت و دبی حجمی را با استوانه مدرج اندازه بگیرید.',
      'عدد رینولدز هر مرحله را با لحاظ دمای واقعی آب محاسبه و با مرزهای بحرانی مقایسه کنید.',
    ],
    procedureStepsEn: [
      'Allow tank water to settle completely, crack outlet valve slightly, and inject axial dye filament.',
      'Increase flow in 5 steps, classify dye behavior, and measure volumetric Q.',
      'Compute Re using temperature-corrected ν and compare against 2300 / 4000 thresholds.',
    ],
    xAxisLabelFa: 'دبی حجمی Q',
    xAxisLabelEn: 'Discharge Q',
    xUnit: 'mL/s',
    yAxisLabelFa: 'عدد رینولدز Re',
    yAxisLabelEn: 'Reynolds Number Re',
    yUnit: '-',
    rows: [
      { run: 1, xValue: 10.5, yMeasuredSynthetic: 1105, yTheoretical: 1110, noteFa: 'آرام (خط صاف)' },
      { run: 2, xValue: 19.0, yMeasuredSynthetic: 2010, yTheoretical: 2008, noteFa: 'آرام نزدیک آستانه' },
      { run: 3, xValue: 26.5, yMeasuredSynthetic: 2820, yTheoretical: 2800, noteFa: 'انتقالی (موج‌دار)' },
      { run: 4, xValue: 39.5, yMeasuredSynthetic: 4195, yTheoretical: 4175, noteFa: 'شروع آشفتگی کامل' },
      { run: 5, xValue: 58.0, yMeasuredSynthetic: 6150, yTheoretical: 6130, noteFa: 'آشفته کاملاً مختلط' },
    ],
    sampleConclusionFa: 'گذار به ناپایداری در بازه Re ≈ 2400–2800 و اختلاط کامل آشفته بالای Re ≈ 4200 مشاهده شد؛ ارتعاشات محیطی آستانه گذار را کاهش می‌دهند.',
    sampleConclusionEn: 'Onset of oscillation occurred near Re ≈ 2800 with full turbulent mixing above 4200; ambient vibrations lower the transition threshold.',
  },

  lab_08_pipe_friction: {
    labId: 'lab_08_pipe_friction',
    isSyntheticEducationalData: true,
    syntheticLabelFa: 'داده آموزشی فرضی — افت اصطکاکی در لوله مسی مستقیم (D = 18 mm, L = 1.0 m)',
    syntheticLabelEn: 'Synthetic Sample Data — Major Friction Head Loss (Copper D = 18 mm, L = 1.0 m)',
    theoryLatex: 'h_f = f\\,\\frac{L}{D}\\,\\frac{V^2}{2g},\\qquad \\frac{1}{\\sqrt{f}} = -2\\log_{10}\\!\\left(\\frac{\\varepsilon/D}{3.7}+\\frac{2.51}{Re\\sqrt{f}}\\right)',
    theorySummaryFa: 'ضریب اصطکاک تجربی دارسی از افت هد اندازه‌گیری‌شده محاسبه شده و با پیش‌بینی معادله کولبروک–وایت (نمودار مودی) راستی‌آزمایی می‌شود.',
    theorySummaryEn: 'Experimental Darcy friction factor f = h_f·(D/L)/(V²/2g) is compared directly against Colebrook–White Moody theory.',
    apparatusFa: ['دستگاه افت اصطکاک لوله با پیزومتر تفاضلی (آب/جیوه)', 'لوله مستقیم با طول تثبیت ورودی', 'تانک حجمی و دماسنج'],
    apparatusEn: ['Pipe friction rig with differential water/Hg manometer', 'Straight test pipe with entrance calming length', 'Volumetric tank & thermometer'],
    procedureStepsFa: [
      'طول دقیق بین دو انشعاب فشار L و قطر داخلی D را ثبت کنید.',
      'در ۵ سرعت مختلف (از آرام/انتقالی تا آشفته)، افت هد h_f و دبی Q را قرائت کنید.',
      'ضریب اصطکاک تجربی f_exp را محاسبه و با مقدار نظری کولبروک مقایسه کنید.',
    ],
    procedureStepsEn: [
      'Verify tap spacing L and internal diameter D.',
      'Record differential head loss h_f and flow rate Q across 5 velocity steps.',
      'Calculate experimental f and compare against Colebrook–White theory.',
    ],
    xAxisLabelFa: 'سرعت متوسط V',
    xAxisLabelEn: 'Mean Velocity V',
    xUnit: 'm/s',
    yAxisLabelFa: 'افت هد اصطکاکی h_f',
    yAxisLabelEn: 'Friction Head Loss h_f',
    yUnit: 'mm',
    rows: [
      { run: 1, xValue: 0.60, yMeasuredSynthetic: 33.8, yTheoretical: 32.5, noteFa: 'Re = 10,760 (f≈0.031)' },
      { run: 2, xValue: 1.00, yMeasuredSynthetic: 80.5, yTheoretical: 77.9, noteFa: 'Re = 17,930 (f≈0.027)' },
      { run: 3, xValue: 1.40, yMeasuredSynthetic: 146.0, yTheoretical: 141.5, noteFa: 'Re = 25,100 (f≈0.025)' },
      { run: 4, xValue: 1.80, yMeasuredSynthetic: 229.0, yTheoretical: 223.2, noteFa: 'Re = 32,270 (f≈0.024)' },
      { run: 5, xValue: 2.20, yMeasuredSynthetic: 331.5, yTheoretical: 322.0, noteFa: 'Re = 39,450 (f≈0.023)' },
    ],
    sampleConclusionFa: 'افت هد تقریباً با توان ۱.۸۲ سرعت رشد کرد و ضریب اصطکاک تجربی حدود ۳٪ بالاتر از لوله کاملاً صاف (ناشی از زبری جزئی دیواره) قرار گرفت.',
    sampleConclusionEn: 'Head loss scaled roughly with V^1.82 and experimental f exceeded smooth-pipe theory by ~3% due to mild wall roughness.',
  },

  lab_09_minor_losses: {
    labId: 'lab_09_minor_losses',
    isSyntheticEducationalData: true,
    syntheticLabelFa: 'داده آموزشی فرضی — افت موضعی زانویی ۹۰° تند (D = 25 mm، مقدار مرجع K_L ≈ 0.90)',
    syntheticLabelEn: 'Synthetic Sample Data — 90° Sharp Elbow Minor Loss (D = 25 mm, Ref K_L ≈ 0.90)',
    theoryLatex: 'h_m = K_L\\,\\frac{V^2}{2g}',
    theorySummaryFa: 'افت انرژی موضعی در اتصالات متناسب با هد سرعتی است و شیب خط مستقیم h_m در برابر V²/(2g) مستقیماً ضریب افت موضعی K_L را به دست می‌دهد.',
    theorySummaryEn: 'Minor fitting loss scales linearly with velocity head V²/(2g); the slope of h_m vs. V²/(2g) equals K_L.',
    apparatusFa: ['شبکه آزمون اتصالات (زانو ۹۰°، انبساط، شیر دروازه‌ای)', 'مانومتر تفاضلی', 'میز هیدرولیک حجمی'],
    apparatusEn: ['Pipe fittings test bench (90° elbow, expansion, gate valve)', 'Differential manometer', 'Volumetric hydraulic bench'],
    procedureStepsFa: [
      'پس از هواگیری انشعاب‌های بالادست و پایین‌دست زانویی، دبی را در ۵ پله تنظیم کنید.',
      'اختلاف هد کل را ثبت و افت اصطکاکی طول لوله بین دو پیزومتر را کسر کنید تا h_m خالص بماند.',
      'نمودار h_m بر حسب V²/(2g) را رسم و شیب خط (K_L) را استخراج کنید.',
    ],
    procedureStepsEn: [
      'Bleed pressure taps across the elbow and run 5 steady flow rates.',
      'Subtract straight-pipe friction between taps to isolate net fitting loss h_m.',
      'Plot h_m vs. V²/(2g) and extract K_L from the linear slope.',
    ],
    xAxisLabelFa: 'هد سرعتی V²/(2g)',
    xAxisLabelEn: 'Velocity Head V²/(2g)',
    xUnit: 'mm',
    yAxisLabelFa: 'افت موضعی h_m',
    yAxisLabelEn: 'Minor Head Loss h_m',
    yUnit: 'mm',
    rows: [
      { run: 1, xValue: 40, yMeasuredSynthetic: 38, yTheoretical: 36 },
      { run: 2, xValue: 85, yMeasuredSynthetic: 79, yTheoretical: 76.5 },
      { run: 3, xValue: 140, yMeasuredSynthetic: 131, yTheoretical: 126 },
      { run: 4, xValue: 205, yMeasuredSynthetic: 189, yTheoretical: 184.5 },
      { run: 5, xValue: 280, yMeasuredSynthetic: 260, yTheoretical: 252 },
    ],
    sampleConclusionFa: 'ضریب افت موضعی تجربی K_L ≈ 0.93 با خطیّت بالا (R² > 0.99) به دست آمد که با جدول مراجع (0.90) همخوانی نزدیک دارد.',
    sampleConclusionEn: 'Experimental K_L ≈ 0.93 displays strong linearity (R² > 0.99) and agrees closely with textbook tabular value 0.90.',
  },

  lab_10_pump_curve: {
    labId: 'lab_10_pump_curve',
    isSyntheticEducationalData: true,
    syntheticLabelFa: 'داده آموزشی فرضی — منحنی مشخصه پمپ گریز از مرکز آزمایشگاهی (N = 2900 rpm)',
    syntheticLabelEn: 'Synthetic Sample Data — Laboratory Centrifugal Pump Curve (N = 2900 rpm)',
    theoryLatex: 'H_p = \\frac{p_d - p_s}{\\gamma} + \\frac{V_d^2 - V_s^2}{2g} + (z_d - z_s),\\qquad \\eta = \\frac{\\gamma Q H_p}{P_{\\text{shaft}}}',
    theorySummaryFa: 'با افزایش دبی، هد تولیدی پمپ گریز از مرکز کاهش می‌یابد و منحنی بازده η در نقطه بهترین بازده (BEP) به بیشینه می‌رسد.',
    theorySummaryEn: 'Centrifugal pump head drops as discharge rises, while efficiency η peaks at the Best Efficiency Point (BEP).',
    apparatusFa: ['پمپ گریز از مرکز با الکتروموتور و گشتاورسنج/وات‌متر', 'گیج فشار دهش و خلأسنج مکش', 'شیر تنظیم دبی و دبی‌سنج'],
    apparatusEn: ['Centrifugal pump with wattmeter/dynamometer', 'Discharge pressure & suction vacuum gauges', 'Throttle valve & flow meter'],
    procedureStepsFa: [
      'پمپ را با شیر بسته (Shutoff Head) روشن کرده و فشار دهش/مکش و توان ورودی را ثبت کنید.',
      'شیر خروجی را در ۵ مرحله باز کنید و برای هر دبی، H_p و بازده η را محاسبه کنید.',
      'منحنی‌های H_p(Q) و η(Q) را رسم کرده و دبی نقطه بهترین بازده (BEP) را مشخص کنید.',
    ],
    procedureStepsEn: [
      'Start pump near shutoff valve position and record suction/discharge pressures and input power.',
      'Open throttle valve in 5 increments and compute H_p and η at each discharge.',
      'Plot H_p(Q) and η(Q) and identify the Best Efficiency Point (BEP).',
    ],
    xAxisLabelFa: 'دبی پمپ Q',
    xAxisLabelEn: 'Pump Discharge Q',
    xUnit: 'L/s',
    yAxisLabelFa: 'هد کل پمپ H_p',
    yAxisLabelEn: 'Total Pump Head H_p',
    yUnit: 'm',
    rows: [
      { run: 1, xValue: 0.0, yMeasuredSynthetic: 21.8, yTheoretical: 22.0, noteFa: 'Shutoff (η=0%)' },
      { run: 2, xValue: 1.0, yMeasuredSynthetic: 21.1, yTheoretical: 21.4, noteFa: 'η = 44%' },
      { run: 3, xValue: 2.0, yMeasuredSynthetic: 19.4, yTheoretical: 19.6, noteFa: 'η = 68%' },
      { run: 4, xValue: 3.0, yMeasuredSynthetic: 16.3, yTheoretical: 16.6, noteFa: 'BEP (η ≈ 75%)' },
      { run: 5, xValue: 4.0, yMeasuredSynthetic: 11.9, yTheoretical: 12.4, noteFa: 'η = 64% (افت شدید)' },
    ],
    sampleConclusionFa: 'نقطه بهترین بازده (BEP) در Q ≈ 3.0 L/s و H_p ≈ 16.3 m با بازده ۷۵٪ حاصل شد؛ کارکرد طولانی در دبی صفر موجب داغ‌شدن سیال در محفظه پمپ می‌شود.',
    sampleConclusionEn: 'Best Efficiency Point occurs near Q ≈ 3.0 L/s and H_p ≈ 16.3 m (η ≈ 75%); prolonged zero-flow operation risks casing overheating.',
  },

  lab_11_uniform_channel: {
    labId: 'lab_11_uniform_channel',
    isSyntheticEducationalData: true,
    syntheticLabelFa: 'داده آموزشی فرضی — جریان یکنواخت در فلوم مستطیلی شیب‌دار (b = 0.30 m, S₀ = 0.0020)',
    syntheticLabelEn: 'Synthetic Sample Data — Uniform Flow in Tilting Flume (b = 0.30 m, S₀ = 0.0020)',
    theoryLatex: 'Q = \\frac{1}{n}\\,A\\,R_h^{2/3}\\,S_0^{1/2}\\quad (\\text{SI},\\;k=1.0)',
    theorySummaryFa: 'در جریان یکنواخت (S_f = S_w = S_0)، نسبت دبی Q به عامل هندسی A·R_h^(2/3)·S₀^(1/2) معکوس ضریب زبری مانینگ (1/n) را می‌دهد.',
    theorySummaryEn: 'In uniform flow (S_f = S_w = S_0), plotting Q against A·R_h^(2/3)·S₀^(1/2) yields slope 1/n in SI units.',
    apparatusFa: ['فلوم شیب‌دار شیشه‌ای با جک تنظیم شیب', 'عمق‌سنج سوزنی (Point Gauge)', 'دبی‌سنج خط تغذیه و دریچه انتهایی'],
    apparatusEn: ['Tilting glass-walled laboratory flume', 'Vernier point gauge', 'Inflow meter & adjustable tailgate'],
    procedureStepsFa: [
      'شیب بستر S₀ = 0.002 را تنظیم و دبی ثابت برقرار کنید.',
      'با تنظیم دریچه انتهایی، عمق آب در طول میانی فلوم را یکنواخت (y_n ثابت) نمایید.',
      'در ۵ دبی مختلف، y_n را خوانده و ضریب مانینگ n را با معادله SI محاسبه کنید.',
    ],
    procedureStepsEn: [
      'Set bed slope S₀ = 0.002 and establish steady inflow Q.',
      'Adjust tailgate until mid-flume depth is constant (uniform normal depth y_n).',
      'Measure y_n over 5 discharges and back-calculate SI Manning n.',
    ],
    xAxisLabelFa: 'عمق نرمال y_n',
    xAxisLabelEn: 'Normal Depth y_n',
    xUnit: 'mm',
    yAxisLabelFa: 'دبی کانال Q',
    yAxisLabelEn: 'Channel Discharge Q',
    yUnit: 'L/s',
    rows: [
      { run: 1, xValue: 40, yMeasuredSynthetic: 4.1, yTheoretical: 4.25, noteFa: 'n ≈ 0.0114' },
      { run: 2, xValue: 60, yMeasuredSynthetic: 7.5, yTheoretical: 7.72, noteFa: 'n ≈ 0.0113' },
      { run: 3, xValue: 80, yMeasuredSynthetic: 11.4, yTheoretical: 11.65, noteFa: 'n ≈ 0.0112' },
      { run: 4, xValue: 100, yMeasuredSynthetic: 15.6, yTheoretical: 15.92, noteFa: 'n ≈ 0.0112' },
      { run: 5, xValue: 120, yMeasuredSynthetic: 20.1, yTheoretical: 20.46, noteFa: 'n ≈ 0.0112' },
    ],
    sampleConclusionFa: 'ضریب زبری مانینگ کف و جداره اکریلیک فلوم برابر n ≈ 0.0112 به دست آمد که مطابق بازه استاندارد شیشه/اکریلیک (0.010–0.012) است.',
    sampleConclusionEn: 'Calibrated Manning n ≈ 0.0112 aligns cleanly with smooth glass/acrylic laboratory flume reference ranges (0.010–0.012).',
  },

  lab_12_specific_energy: {
    labId: 'lab_12_specific_energy',
    isSyntheticEducationalData: true,
    syntheticLabelFa: 'داده آموزشی فرضی — عبور جریان زیربحرانی از پله کف (q = 0.080 m²/s, y_c = 86.7 mm)',
    syntheticLabelEn: 'Synthetic Sample Data — Subcritical Flow Over Bed Step (q = 0.080 m²/s, y_c = 86.7 mm)',
    theoryLatex: 'E_1 = y_1 + \\frac{q^2}{2g y_1^2} = y_2 + \\frac{q^2}{2g y_2^2} + \\Delta z,\\qquad \\Delta z_{\\max} = E_1 - E_{\\min}',
    theorySummaryFa: 'در جریان زیربحرانی، بالاآمدن کف به اندازه Δz سبب افت سطح آب روی پله می‌شود و در صورت عبور Δz از Δz_max انسداد (Choking) رخ داده و تراز بالادست بالا می‌رود.',
    theorySummaryEn: 'In subcritical flow, a bed rise Δz causes surface drawdown; exceeding Δz_max triggers choking and upstream backwater rise.',
    apparatusFa: ['فلوم آزمایشگاهی افقی', 'پله کف هموار با ارتفاع قابل تنظیم Δz', 'عمق‌سنج سوزنی بالادست و روی پله'],
    apparatusEn: ['Horizontal laboratory flume', 'Smooth raised bed hump inserts', 'Upstream & crest point gauges'],
    procedureStepsFa: [
      'دبی واحد عرض q = 0.080 m²/s و عمق بالادست زیربحرانی y_1 ≈ 160 mm برقرار کنید.',
      'پله‌های کف با ارتفاع Δz از ۰ تا ۴۰ mm قرار داده و عمق روی پله y_2 را اندازه بگیرید.',
      'لحظه عبور از Δz_max و بالارفتن اجباری y_1 (پدیده Choking) را ثبت کنید.',
    ],
    procedureStepsEn: [
      'Set q = 0.080 m²/s and subcritical upstream depth y_1 ≈ 160 mm.',
      'Test smooth bed steps Δz from 0 to 40 mm and measure depth y_2 over the hump.',
      'Observe the choking limit Δz_max where upstream depth y_1 is forced to rise.',
    ],
    xAxisLabelFa: 'ارتفاع پله کف Δz',
    xAxisLabelEn: 'Bed Step Height Δz',
    xUnit: 'mm',
    yAxisLabelFa: 'عمق روی پله y_2',
    yAxisLabelEn: 'Depth on Step y_2',
    yUnit: 'mm',
    rows: [
      { run: 1, xValue: 0, yMeasuredSynthetic: 160, yTheoretical: 160.0, noteFa: 'Fr = 0.40' },
      { run: 2, xValue: 10, yMeasuredSynthetic: 147, yTheoretical: 148.2, noteFa: 'افت سطح آب' },
      { run: 3, xValue: 20, yMeasuredSynthetic: 133, yTheoretical: 135.4, noteFa: 'افت سطح آب' },
      { run: 4, xValue: 30, yMeasuredSynthetic: 117, yTheoretical: 120.5, noteFa: 'نزدیک بحرانی' },
      { run: 5, xValue: 40, yMeasuredSynthetic: 93, yTheoretical: 98.1, noteFa: 'آستانه Choking (Δz_max ≈ 43 mm)' },
    ],
    sampleConclusionFa: 'در تمام مراحل زیربحرانی، سطح آب روی پله پایین آمد (y_2 < y_1) و اختلاف اندک (۲ تا ۵ mm) ناشی از تلفات اصطکاکی موضعی لبه پله است.',
    sampleConclusionEn: 'Subcritical surface drawdown was confirmed across all non-choked steps, with 2–5 mm deviation caused by minor local step losses.',
  },

  lab_13_hydraulic_jump: {
    labId: 'lab_13_hydraulic_jump',
    isSyntheticEducationalData: true,
    syntheticLabelFa: 'داده آموزشی فرضی — پرش هیدرولیکی و راستی‌آزمایی معادله بلانژه (فلوم مستطیلی)',
    syntheticLabelEn: 'Synthetic Sample Data — Hydraulic Jump & Belanger Equation Verification',
    theoryLatex: '\\frac{y_2}{y_1} = \\frac{1}{2}\\left(\\sqrt{1 + 8Fr_1^2} - 1\\right),\\qquad \\Delta E = \\frac{(y_2 - y_1)^3}{4 y_1 y_2}',
    theorySummaryFa: 'پرش هیدرولیکی گذار سریع از جریان فوق‌بحرانی به زیربحرانی با حفظ مومنتوم ویژه و اتلاف انرژی شدید است که نسبت اعماق آن تابع مستقیم Fr₁ می‌باشد.',
    theorySummaryEn: 'A hydraulic jump transitions rapidly from supercritical to subcritical flow via momentum conservation, dissipating substantial energy.',
    apparatusFa: ['فلوم مستطیلی با دریچه کشویی بالادست', 'دریچه کنترل پایاب برای تثبیت مکان پرش', 'دو عمق‌سنج سوزنی و خط‌کش طول پرش'],
    apparatusEn: ['Rectangular flume with upstream sluice gate', 'Downstream tailgate to position jump', 'Dual point gauges & scale ruler'],
    procedureStepsFa: [
      'با بازشدگی کم دریچه کشویی، جریان فوق‌بحرانی (Fr₁ > 1.5) ایجاد کنید.',
      'با تنظیم دریچه انتهایی، پرش را در بخش مشاهده شیشه‌ای پایدار کرده و y₁ و y₂ را قرائت کنید.',
      'آزمایش را برای ۵ عدد فرود بالادست (۲ تا ۷) تکرار و نسبت y₂/y₁ را با منحنی بلانژه مقایسه کنید.',
    ],
    procedureStepsEn: [
      'Create supercritical flow beneath the sluice gate (Fr₁ > 1.5).',
      'Stabilize jump location via tailgate and measure conjugate depths y₁ and y₂.',
      'Repeat across 5 Froude numbers (2–7) and compare y₂/y₁ against Belanger theory.',
    ],
    xAxisLabelFa: 'عدد فرود بالادست Fr₁',
    xAxisLabelEn: 'Upstream Froude Fr₁',
    xUnit: '-',
    yAxisLabelFa: 'نسبت عمق مزدوج y₂/y₁',
    yAxisLabelEn: 'Sequent Depth Ratio y₂/y₁',
    yUnit: '-',
    rows: [
      { run: 1, xValue: 2.2, yMeasuredSynthetic: 2.55, yTheoretical: 2.65, noteFa: 'پرش ضعیف (ΔE/E₁ ≈ 12%)' },
      { run: 2, xValue: 3.4, yMeasuredSynthetic: 4.18, yTheoretical: 4.33, noteFa: 'پرش نوسانی' },
      { run: 3, xValue: 4.8, yMeasuredSynthetic: 6.12, yTheoretical: 6.31, noteFa: 'پرش پایدار (مطلوب حوضچه)' },
      { run: 4, xValue: 6.0, yMeasuredSynthetic: 7.76, yTheoretical: 8.00, noteFa: 'پرش پایدار (ΔE/E₁ ≈ 56%)' },
      { run: 5, xValue: 7.2, yMeasuredSynthetic: 9.35, yTheoretical: 9.69, noteFa: 'پرش پایدار/قوی' },
    ],
    sampleConclusionFa: 'نسبت y₂/y₁ تجربی حدود ۳ تا ۴٪ کمتر از معادله ایده‌آل بلانژه است زیرا اصطکاک بستر در طول پرش بخشی از نیروی مومنتوم را مستهلک می‌کند.',
    sampleConclusionEn: 'Observed y₂/y₁ values run 3–4% below frictionless Belanger predictions because bed shear along the jump roller resists momentum flux.',
  },

  lab_14_weir_discharge: {
    labId: 'lab_14_weir_discharge',
    isSyntheticEducationalData: true,
    syntheticLabelFa: 'داده آموزشی فرضی — کالیبراسیون سرریز لبه تیز مثلثی ۹۰ درجه (V-Notch, C_d ≈ 0.59)',
    syntheticLabelEn: 'Synthetic Sample Data — 90° V-Notch Sharp-Crested Weir Calibration (C_d ≈ 0.59)',
    theoryLatex: 'Q = \\frac{8}{15}\\,C_d\\,\\sqrt{2g}\\,\\tan\\!\\left(\\frac{\\theta}{2}\\right) H^{5/2}',
    theorySummaryFa: 'سرریز مثلثی ۹۰ درجه به دلیل حساسیت بالا در دبی‌های کوچک و توان ۵/۲ هد، دقیق‌ترین ابزار ساده اندازه‌گیری دبی در کانال‌های باز آزمایشگاهی است.',
    theorySummaryEn: 'A 90° V-notch weir offers superior resolution at low discharges due to its H^(5/2) head-discharge sensitivity.',
    apparatusFa: ['صفحه سرریز مثلثی ۹۰° لبه تیز (برنجی یا استیل)', 'عمق‌سنج سوزنی در فاصله ۴H بالادست', 'مخزن حجمی و کرنومتر'],
    apparatusEn: ['90° sharp-crested V-notch weir plate', 'Point gauge located ≥ 4H upstream', 'Volumetric tank & stopwatch'],
    procedureStepsFa: [
      'صفر عمق‌سنج سوزنی را دقیقاً هم‌تراز رأس مثلث سرریز کالیبره کنید.',
      'در ۵ دبی متفاوت و پس از پایداری سطح آب، هد H را در بالادست (دور از افت ریزش) بخوانید.',
      'دبی حجمی Q را اندازه گرفته و شیب خط log(Q) بر حسب log(H) را بررسی کنید (تئوری = 2.5).',
    ],
    procedureStepsEn: [
      'Zero the point gauge carefully at the V-notch vertex elevation.',
      'Measure upstream head H (≥ 4H upstream of crest) at 5 steady discharges.',
      'Compute volumetric Q and verify log(Q)–log(H) slope ≈ 2.5 and C_d.',
    ],
    xAxisLabelFa: 'ارتفاع آب روی تاج H',
    xAxisLabelEn: 'Head Over Crest H',
    xUnit: 'mm',
    yAxisLabelFa: 'دبی عبوری Q',
    yAxisLabelEn: 'Discharge Q',
    yUnit: 'L/s',
    rows: [
      { run: 1, xValue: 40, yMeasuredSynthetic: 0.46, yTheoretical: 0.445, noteFa: 'اثر کشش سطحی در H کم' },
      { run: 2, xValue: 60, yMeasuredSynthetic: 1.24, yTheoretical: 1.228 },
      { run: 3, xValue: 80, yMeasuredSynthetic: 2.55, yTheoretical: 2.521 },
      { run: 4, xValue: 100, yMeasuredSynthetic: 4.44, yTheoretical: 4.405 },
      { run: 5, xValue: 120, yMeasuredSynthetic: 6.99, yTheoretical: 6.952 },
    ],
    sampleConclusionFa: 'توان تجربی هد برابر ۲.۴۸ (بسیار نزدیک به ۲.۵) و میانگین C_d ≈ 0.594 حاصل شد؛ در هدهای زیر ۴۰ میلی‌متر اثر کشش سطحی باعث اندکی خطای مثبت می‌شود.',
    sampleConclusionEn: 'Fitted head exponent 2.48 (theory 2.50) and mean C_d ≈ 0.594; below H = 40 mm surface tension introduces mild positive bias.',
  },

  lab_15_similitude_model: {
    labId: 'lab_15_similitude_model',
    isSyntheticEducationalData: true,
    syntheticLabelFa: 'داده آموزشی فرضی — مدل هیدرولیکی سرریز سد با مقیاس هندسی ۱:۵۰ (تشابه فرود)',
    syntheticLabelEn: 'Synthetic Sample Data — 1:50 Spillway Hydraulic Model (Froude Similitude)',
    theoryLatex: 'L_r = \\frac{L_p}{L_m} = 50,\\qquad V_r = L_r^{1/2},\\qquad Q_r = L_r^{5/2} = 17677.7',
    theorySummaryFa: 'در جریان‌های سطح آزاد که نیروی ثقل غالب است، تساوی عدد فرود مدل و نمونه (Fr_m = Fr_p) نسبت دبی Q_p/Q_m = L_r^(5/2) را نتیجه می‌دهد.',
    theorySummaryEn: 'In gravity-dominated free-surface flows, Froude equality (Fr_m = Fr_p) scales prototype discharge as Q_p = Q_m · L_r^(5/2).',
    apparatusFa: ['مدل اکریلیک سرریز با مقیاس ۱:۵۰ در فلوم', 'دبی‌سنج دقیق ورودی و عمق‌سنج سوزنی', 'دوربین یا گیج فشار تاج'],
    apparatusEn: ['1:50 acrylic spillway model mounted in flume', 'Precision inflow meter & point gauge', 'Crest pressure taps'],
    procedureStepsFa: [
      'در ۵ دبی مدل (۵ تا ۲۵ L/s)، هد روی تاج مدل H_m را ثبت کنید.',
      'با قوانین تشابه فرود، هد نمونه (H_p = 50 H_m) و دبی نمونه (Q_p = 17677.7 Q_m) را محاسبه کنید.',
      'در هدهای خیلی کوچک، عدد وبر (We) را برای ارزیابی اثر مقیاس کشش سطحی کنترل کنید.',
    ],
    procedureStepsEn: [
      'Measure model crest head H_m across 5 model discharges (5–25 L/s).',
      'Scale up to prototype H_p = 50·H_m and Q_p = 17677.7·Q_m via Froude similarity.',
      'Verify minimum head H_m > 30 mm to avoid Weber-number surface-tension scale effects.',
    ],
    xAxisLabelFa: 'هد روی تاج مدل H_m',
    xAxisLabelEn: 'Model Crest Head H_m',
    xUnit: 'mm',
    yAxisLabelFa: 'دبی پیش‌بینی نمونه Q_p',
    yAxisLabelEn: 'Scaled Prototype Q_p',
    yUnit: 'm³/s',
    rows: [
      { run: 1, xValue: 30, yMeasuredSynthetic: 118, yTheoretical: 122, noteFa: 'نزدیک حد اثر مقیاس We' },
      { run: 2, xValue: 50, yMeasuredSynthetic: 262, yTheoretical: 266 },
      { run: 3, xValue: 70, yMeasuredSynthetic: 438, yTheoretical: 443 },
      { run: 4, xValue: 90, yMeasuredSynthetic: 642, yTheoretical: 647 },
      { run: 5, xValue: 110, yMeasuredSynthetic: 874, yTheoretical: 878 },
    ],
    sampleConclusionFa: 'در هدهای مدل بالای ۵۰ میلی‌متر، پیش‌بینی دبی نمونه واقعی با خطای کمتر از ۱.۵٪ روی منحنی طراحی منطبق است و اثر مقیاس کشش سطحی ناچیز می‌شود.',
    sampleConclusionEn: 'For model heads above 50 mm, Froude-scaled prototype discharges match design theory within <1.5% as surface-tension scale effects vanish.',
  },
};
