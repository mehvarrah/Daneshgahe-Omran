export interface ChapterFormula {
  labelFa: string;
  labelEn: string;
  eq: string;
  varsFa: string;
  varsEn: string;
}

export interface ChapterTopic {
  fa: string;
  en: string;
}

export interface SolvingStep {
  titleFa: string;
  titleEn: string;
  detailFa: string;
  detailEn: string;
}

export interface ChapterPitfall {
  mistakeFa: string;
  mistakeEn: string;
  fixFa: string;
  fixEn: string;
}

export interface ChapterRichMeta {
  id: string;
  code: string;
  subtitleFa: string;
  subtitleEn: string;
  overviewFa: string;
  overviewEn: string;
  conventionsFa: string;
  conventionsEn: string;
  applicationsFa: string;
  applicationsEn: string;
  references: string;
  topics: ChapterTopic[];
  solvingSteps: SolvingStep[];
  pitfalls: ChapterPitfall[];
  formulas: ChapterFormula[];
}

export const CHAPTERS_RICH: Record<string, ChapterRichMeta> = {
  ch01: {
    id: 'ch01',
    code: 'CH 01',
    subtitleFa: 'تنش نرمال، برش مستقیم، تنش اتکایی و تنش روی صفحات مایل',
    subtitleEn: 'Normal stress, direct shear, bearing stress, and inclined plane equilibrium',
    overviewFa:
      'تنش (Stress) شدت توزیع نیروی داخلی در واحد سطح مقطع برش‌خورده است و برخلاف نیرو، معیار مستقیم احتمال تسلیم یا شکست مصالح به شمار می‌رود. در تحلیل اتصالات مکانیکی (مانند اتصالات پینی چنگکی)، یک بار خارجی واحد هم‌زمان چهار مکانیزم تنش متمایز ایجاد می‌کند: تنش نرمال در سطح ناخالص، تنش نرمال متمرکز در سطح خالص (کنار سوراخ)، تنش برشی مستقیم در سطوح برش پین (یک‌طرفه یا دوطرفه)، و تنش اتکایی تماسی بر روی تصویر مستطیلی پین و ورق. همچنین با برش مایل با زاویه θ در عضو تک‌محوره، مشاهده می‌شود که حتی تحت کشش خالص نیز تنش برشی روی صفحات مایل پدید می‌آید.',
    overviewEn:
      'Stress quantifies the intensity of internal force per unit cross-sectional area and governs whether a structural material yields or fractures. In mechanical connections (such as pinned clevis joints), a single external load simultaneously induces four distinct stress modes: gross-section normal stress away from holes, net-section normal stress across the perforated ligament, direct shear stress across one (single shear) or two (double shear) cross-sections of the pin, and compressive bearing stress projected onto the cylindrical contact interface. Cutting an axially loaded bar at an inclined angle θ reveals that pure axial tension generates both normal and shear stresses on oblique planes.',
    conventionsFa:
      'قرارداد علامت و یکاها: تنش نرمال کششی مثبت (+) و فشاری منفی (−) است. در دستگاه SI، یکاهای استاندارد عبارتند از 1 Pa = 1 N/m² و 1 MPa = 10⁶ N/m² = 1 N/mm²؛ بنابراین اگر نیرو را بر حسب N و ابعاد را بر حسب mm بگذارید، تنش مستقیماً بر حسب MPa به دست می‌آید. فرمول σ = P/A تنها به شرط عبور خط اثر نیرو از مرکز سطح مقطع و دوری کافی از محل تمرکز تنش (اصل سنت‌ونان) دقیق است.',
    conventionsEn:
      'Sign Convention & Units: Tensile normal stress is positive (+) and compressive normal stress is negative (−). In SI units, 1 MPa = 1 N/mm² = 10⁶ Pa; entering forces in Newtons and areas in mm² yields MPa directly. Average normal stress σ = P/A assumes a uniform distribution away from concentrated loads (Saint-Venant’s principle) with resultant P passing through the cross-section centroid.',
    applicationsFa:
      'اتصالات پینی در جرثقیل‌ها و بیل‌های مکانیکی، اعضای خرپاهای پل و سوله‌های صنعتی، پانچ ورق‌های فلزی، و طراحی اتصالات چسبی یا جوشی مایل برای تنظیم نسبت تنش نرمال و برشی.',
    applicationsEn:
      'Bridge truss gusset plates, crane clevis pins, sheet-metal punching dies, bolted lap/butt splices, and scarf-jointed aerospace/timber members.',
    references: 'Beer & Johnston Ch. 1 · Hibbeler Ch. 1 · MIT OCW 2.001 · Philpot Ch. 1',
    topics: [
      { fa: 'تنش نرمال محوری در مقطع ناخالص و خالص', en: 'Axial Normal Stress (Gross & Net Section)' },
      { fa: 'برش مستقیم یک‌طرفه و دوطرفه (چنگکی)', en: 'Single & Double Direct Shear Stress' },
      { fa: 'تنش اتکایی (تماسی) در اتصالات پینی', en: 'Projected Bearing Stress in Pin Connections' },
      { fa: 'تعادل تنش روی سطوح مایل تحت بار محوری', en: 'Normal & Shear Stress on Inclined Planes' },
    ],
    solvingSteps: [
      {
        titleFa: 'ترسیم نمودار جسم آزاد (FBD) و برش مقطع',
        titleEn: 'Draw Free-Body Diagram & Isolate Cut Plane',
        detailFa: 'ابتدا عکس‌العمل‌های تکیه‌گاهی را با معادلات استاتیک (ΣF=0, ΣM=0) بیابید و سپس با یک برش فرضی، نیروی محوری داخلی N یا نیروی برشی V را روی سطح بحرانی آشکار کنید.',
        detailEn: 'Determine support reactions using static equilibrium, then pass an imaginary cut through the critical plane to expose internal axial force N or shear force V.',
      },
      {
        titleFa: 'شمارش دقیق سطوح باربر و هندسه مقطع',
        titleEn: 'Count Active Load-Carrying Planes & Areas',
        detailFa: 'برای پین بررسی کنید برش یگانه است (1 سطح دایره‌ای) یا مضاعف (2 سطح). برای ورق سوراخ‌دار عرض خالص (b−d) و برای اتکاء مساحت مستطیل تصویر‌شده (d·t) را در نظر بگیرید.',
        detailEn: 'Identify single vs. double shear (1 vs. 2 circular areas), net ligament width (b − n·d) for tension plates, and projected rectangle (d · t) for bearing contact.',
      },
      {
        titleFa: 'هم‌سان‌سازی یکاها و محاسبه شدت تنش',
        titleEn: 'Unify Units & Compute Stress Intensity',
        detailFa: 'نیروهای kN را در 1000 ضرب کنید تا به N تبدیل شوند و مساحت‌ها را بر حسب mm² محاسبه کنید تا خروجی مستقیماً MPa باشد.',
        detailEn: 'Convert loads from kN to N (×10³) and compute areas in mm² so σ = P/A and τ = V/A_v output directly in MPa.',
      },
      {
        titleFa: 'تحلیل سطوح مایل (در صورت وجود زاویه θ)',
        titleEn: 'Transform to Oblique Plane (if angled θ)',
        detailFa: 'زاویه θ را بین نرمال سطح مایل و محور عضو بسنجید؛ بیشینه تنش برشی محوری در θ = 45° به مقدار P/(2A) رخ می‌دهد.',
        detailEn: 'Measure θ from the bar axis to the inclined plane normal; maximum shear stress P/(2A) occurs on 45° planes.',
      },
    ],
    pitfalls: [
      {
        mistakeFa: 'فراموش کردن ضریب ۲ در اتصالات دوبرشی (چنگکی) و تقسیم کل نیرو بر یک مقطع پین.',
        mistakeEn: 'Forgetting the factor of 2 in double-shear clevis joints and dividing P by one pin area.',
        fixFa: 'همیشه مسیر انتقال بار بین زبانه میانی و دو گوشواره چنگک را دنبال کنید: هر دو طرف پین برش می‌خورند (V = P/2).',
        fixEn: 'Trace load transfer between the inner blade and two outer clevis forks: two parallel planes share V = P/2.',
      },
      {
        mistakeFa: 'استفاده از مساحت دایره یا نیم‌استوانه (πdt/2) برای تنش اتکایی پین.',
        mistakeEn: 'Using curved half-cylinder area (πdt/2) instead of projected area for bearing stress.',
        fixFa: 'تنش اتکایی اسمی همواره بر اساس مساحت تصویر مستطیلی عمود بر نیرو (A_b = d · t) تعریف می‌شود.',
        fixEn: 'Average bearing stress is standardized on the flat projected rectangle A_b = d · t.',
      },
      {
        mistakeFa: 'محاسبه تنش در ورق سوراخ‌دار بدون کسر قطر سوراخ‌ها در مقطع بحرانی.',
        mistakeEn: 'Using gross width b·t at the pin/bolt cross-section instead of net area.',
        fixFa: 'در مقطع عبورکننده از مرکز سوراخ، مساحت مؤثر برابر (b − d)·t است.',
        fixEn: 'Across a bolt/pin hole centerline, always use net area A_net = (b − d) · t.',
      },
    ],
    formulas: [
      {
        labelFa: 'تنش نرمال میانگین',
        labelEn: 'Average Normal Stress',
        eq: 'σ = P / A',
        varsFa: 'P: نیروی محوری داخلی · A: مساحت سطح مقطع عمود بر نیرو',
        varsEn: 'P: internal axial force · A: cross-sectional area',
      },
      {
        labelFa: 'تنش برشی مستقیم',
        labelEn: 'Direct Shear Stress',
        eq: 'τ_avg = V / A_v',
        varsFa: 'V: نیروی برشی · A_v: مساحت سطح برش‌خورده (یک یا دو صفحه)',
        varsEn: 'V: shear force · A_v: shear area (single or double shear)',
      },
      {
        labelFa: 'تنش اتکایی (تماسی) پین',
        labelEn: 'Bearing Stress on Pin/Plate',
        eq: 'σ_b = P / (d · t)',
        varsFa: 'd: قطر پین/پیچ · t: ضخامت ورق تحت فشار اتکایی',
        varsEn: 'd: pin/bolt diameter · t: plate thickness in contact',
      },
      {
        labelFa: 'تنش روی صفحه مایل با زاویه θ',
        labelEn: 'Inclined Plane Stress (θ)',
        eq: 'σ_θ = (P/A)cos²θ  ,  τ_θ = -(P/A)sinθ·cosθ',
        varsFa: 'θ: زاویه نرمال صفحه مایل نسبت به محور عضو',
        varsEn: 'θ: angle of plane normal relative to longitudinal axis',
      },
    ],
  },
  ch02: {
    id: 'ch02',
    code: 'CH 02',
    subtitleFa: 'مفاهیم کرنش نرمال، تغییرطول نسبی و کرنش برشی (اعوجاج زاویه‌ای)',
    subtitleEn: 'Normal elongation strain and angular shear distortion',
    overviewFa:
      'کرنش (Strain) معیاری هندسی و بی‌بُعد از تغییرشکل ماده است که مستقل از ابعاد کل سازه، میزان کشیدگی یا کج‌شدگی موضعی را نشان می‌دهد. کرنش نرمال میانگین (ε) تغییر طول واحد طول اولیه را می‌سنجد، در حالی که کرنش برشی (γ) تغییر زاویه قائم (π/2 رادیان) بین دو ضلع عمود بر هم یک المان ماده را بر حسب رادیان اندازه می‌گیرد. در مکانیزم‌ها و خرپاهایی که تغییرشکل‌ها بسیار کوچک‌اند (δ ≪ L)، با استفاده از تقریب تغییرشکل کوچک می‌توان تغییرطول محوری هر میله را مستقیماً به جابجایی گرهی در راستای همان میله تصویر کرد.',
    overviewEn:
      'Strain is a purely geometric, dimensionless measure of local deformation. Average normal strain (ε = δ/L) tracks fractional elongation or contraction, whereas engineering shear strain (γ) measures the change in angle (in radians) between two originally perpendicular line segments. In linkages and trusses undergoing small deformations (δ ≪ L), small-displacement kinematics allows pin displacements to be projected linearly along each member’s undeformed axis without solving nonlinear triangle equations.',
    conventionsFa:
      'قرارداد علامت و یکاها: افزایش طول (کشش) دارای کرنش نرمال مثبت (+ε) و کاهش طول (فشار) منفی (−ε) است. کرنش برشی γ زمانی مثبت است که زاویه π/2 اولیه بین محورهای +x و +y کوچک‌تر (تندتر) شود. از آنجا که کرنش‌ها در مهندسی سازه بسیار کوچک‌اند (معمولاً بین 10⁻⁵ تا 10⁻³)، اغلب با میکروکرنش (με = 10⁻⁶ m/m) یا میکرواستریـن گزارش می‌شوند.',
    conventionsEn:
      'Sign Convention & Units: Elongation yields positive normal strain (+ε); shortening yields negative (−ε). Positive shear strain (+γ) decreases the right angle between +x and +y axes. Because structural strains are tiny (~10⁻⁴), values are commonly expressed in microstrain (1 με = 10⁻⁶ mm/mm) or milliradians for γ.',
    applicationsFa:
      'کالیبراسیون سنسورهای کرنش‌سنج مقاومتی (Strain Gages)، تحلیل جابجایی گره‌های خرپا و مکانیزم‌های میله‌ای دقیق، و سنجش اعوجاج برشی در تکیه‌گاه‌های الاستومری پل‌ها.',
    applicationsEn:
      'Electrical resistance strain-gage calibration, precision linkage displacement analysis, truss joint deflection checks, and elastomeric bridge bearing pads.',
    references: 'Beer & Johnston Ch. 2 · Hibbeler Ch. 2 · MechanicsMap Ch. 2',
    topics: [
      { fa: 'کرنش نرمال در میله‌ها و خرپاها', en: 'Normal Strain in Axially Loaded Bars' },
      { fa: 'تقریب تغییرشکل‌های کوچک در مکانیزم‌ها', en: 'Small-Displacement Kinematics in Linkages' },
      { fa: 'کرنش برشی و تغییر زاویه قائم', en: 'Shear Strain & Angular Distortion' },
    ],
    solvingSteps: [
      {
        titleFa: 'ترسیم وضعیت اولیه و تغییرشکل‌یافته',
        titleEn: 'Sketch Undeformed vs. Deformed Geometry',
        detailFa: 'پیکربندی اولیه را با خط‌چین و وضعیت جدید را با جابجایی‌های کوچک (با اغراق بصری برای وضوح) رسم کنید تا زوایا و مثلث‌های قائم‌الزاویه مشخص شوند.',
        detailEn: 'Overlay the deformed configuration with exaggerated small displacements to identify right triangles and rotated link angles.',
      },
      {
        titleFa: 'تصویر جابجایی گره روی محور میله',
        titleEn: 'Project Pin Displacement onto Member Axis',
        detailFa: 'تحت فرض تغییرشکل کوچک، تغییرطول میله برابر تصویر بردار جابجایی انتها در راستای محور اولیه میله است: δ = Δx·cosθ + Δy·sinθ.',
        detailEn: 'For small displacements, bar elongation equals the component of end displacement along the original bar axis: δ = u·cosθ + v·sinθ.',
      },
      {
        titleFa: 'محاسبه کرنش نرمال یا برشی بر حسب رادیان',
        titleEn: 'Compute Strain or Angular Change (Radians)',
        detailFa: 'کرنش نرمال را از δ/L و کرنش برشی را با تبدیل تمام زوایا به رادیان (× π/180) از γ = π/2 − θ′ محاسبه کنید.',
        detailEn: 'Calculate ε = δ/L, and convert any degree measurements to radians before evaluating γ = π/2 − θ′.',
      },
    ],
    pitfalls: [
      {
        mistakeFa: 'گذاشتن تغییر زاویه بر حسب درجه به جای رادیان در فرمول کرنش برشی.',
        mistakeEn: 'Reporting shear strain γ in degrees instead of dimensionless radians.',
        fixFa: 'همواره زاویه اعوجاج رادیانی را محاسبه کنید (1 rad ≈ 57.296°)؛ فرمول τ = Gγ تنها با رادیان معتبر است.',
        fixEn: 'Always convert angular distortion to radians (1° = π/180 rad) because Hooke’s law τ = Gγ requires radians.',
      },
      {
        mistakeFa: 'نادیده گرفتن حرکت عمود بر محور میله در خرپاها هنگام تغییرشکل کوچک.',
        mistakeEn: 'Mistaking perpendicular swing displacement for axial elongation.',
        fixFa: 'دوران آزاد یک میله عمود بر راستای خودش در مرتبه اول تغییرطول ایجاد نمی‌کند؛ فقط مؤلفه هم‌راستای محور را بگیرید.',
        fixEn: 'Small rotation perpendicular to a bar produces negligible first-order elongation; project displacement strictly onto the bar’s axis.',
      },
    ],
    formulas: [
      {
        labelFa: 'کرنش نرمال میانگین',
        labelEn: 'Average Normal Strain',
        eq: 'ε = δ / L = (L_f - L_0) / L_0',
        varsFa: 'δ: تغییرطول (mm) · L: طول اولیه (mm) · بدون بُعد (με = ×10⁶)',
        varsEn: 'δ: elongation · L: initial length · dimensionless (με = ×10⁶)',
      },
      {
        labelFa: 'کرنش برشی',
        labelEn: 'Average Shear Strain',
        eq: 'γ = π/2 - θ′ ≈ Δx / h',
        varsFa: 'θ′: زاویه جدید بین دو ضلع عمود برهم (رادیان)',
        varsEn: 'θ′: deformed angle between perpendicular edges (radians)',
      },
    ],
  },
  ch03: {
    id: 'ch03',
    code: 'CH 03',
    subtitleFa: 'آزمایش کشش، نمودار تنش-کرنش، قانون هوک و ضریب پواسون',
    subtitleEn: 'Tension test, stress-strain curves, Hooke’s law, and Poisson’s ratio',
    overviewFa:
      'این فصل پیوند میان تنش‌های فصل ۱ و کرنش‌های فصل ۲ را از طریق خواص مکانیکی مصالح برقرار می‌کند. با انجام آزمایش کشش استاندارد، نمودار تنش-کرنش مهندسی به دست می‌آید که رفتار الاستیک خطی (شیب مدول یانگ E)، تنش تسلیم (σ_Y یا روش آفست 0.2%)، سخت‌شدگی کرنشی، تنش نهایی (σ_U) و گلویی‌شدن تا گسیختگی را آشکار می‌سازد. قانون هوک تک‌محوره (σ = Eε) رفتار الاستیک خطی را بیان می‌کند و اثر پواسون (ν) توضیح می‌دهد که چرا یک میله هنگام کشیده‌شدن، هم‌زمان در جهت عرضی منقبض می‌شود. برای مصالح همسانگرد، سه ثابت الاستیک E، G و ν مستقل نیستند و از رابطه G = E / [2(1 + ν)] به هم مربوط می‌شوند.',
    overviewEn:
      'Chapter 3 bridges stress (Ch. 1) and strain (Ch. 2) through constitutive material laws. Standard uniaxial tension testing reveals the stress-strain curve: the initial linear elastic slope (Young’s modulus E), yield strength (σ_Y or 0.2% offset), strain hardening up to ultimate tensile strength (σ_U), necking, and fracture. Hooke’s law (σ = Eε, τ = Gγ) governs the linear elastic regime, while Poisson’s ratio ν captures transverse contraction under axial tension. For isotropic linear-elastic materials, E, G, and ν are coupled by G = E / [2(1 + ν)].',
    conventionsFa:
      'محدوده اعتبار و یکاها: قانون هوک σ = Eε تنها تا حد تناسب (Proportional Limit) و برای تغییرشکل‌های کوچک معتبر است. مدول یانگ E و مدول برشی G معمولاً بر حسب GPa (1 GPa = 1000 MPa) بیان می‌شوند. ضریب پواسون ν برای فلزات حدود 0.25 تا 0.35 است و حد تئوریک آن برای مواد همسانگرد 0 < ν ≤ 0.5 (تراکم‌ناپذیر در 0.5) می‌باشد.',
    conventionsEn:
      'Validity Limits & Units: Hooke’s law applies strictly within the linear elastic region below the proportional limit. E and G are typically given in GPa (1 GPa = 1000 MPa). Isotropic Poisson’s ratio satisfies 0 ≤ ν ≤ 0.5 (most metals ~0.27–0.34; cork ~0; rubber ~0.5).',
    applicationsFa:
      'انتخاب مصالح مهندسی (فولاد، آلومینیوم، تیتانیوم، کامپوزیت‌ها) بر اساس سختی (E)، شکل‌پذیری و چقرمگی؛ محاسبه تغییر قطر شفت‌ها و لوله‌های تحت فشار داخلی.',
    applicationsEn:
      'Structural alloy selection (stiffness E vs. ductility), 0.2% offset yield verification in tensile testing, and predicting lateral dimensional tolerances in precision bearings.',
    references: 'Beer & Johnston Ch. 2 · Hibbeler Ch. 3 · MIT OCW 2.001 Lecture 3–4',
    topics: [
      { fa: 'مناطق الاستیک، تسلیم، سخت‌شدگی کرنشی و گلویی‌شدن', en: 'Elastic, Yielding, Strain-Hardening & Necking Regions' },
      { fa: 'مدول الاستیسیته (E)، مدول برشی (G) و روش آفست 0.2%', en: 'Young’s Modulus (E), Shear Modulus (G) & 0.2% Offset' },
      { fa: 'نسبت پواسون و تغییر ابعاد جانبی و حجمی', en: 'Poisson’s Ratio, Lateral Contraction & Dilatation' },
    ],
    solvingSteps: [
      {
        titleFa: 'تشخیص نوع رفتار ماده (نرم یا ترد) و ناحیه الاستیک',
        titleEn: 'Verify Linear-Elastic Regime & Material Class',
        detailFa: 'بررسی کنید آیا تنش محاسبه‌شده زیر تنش تسلیم (یا حد تناسب) است تا اعتبار قانون هوک تضمین شود.',
        detailEn: 'Confirm σ < σ_PL (or σ_Y) before applying Hooke’s law σ = E·ε.',
      },
      {
        titleFa: 'یافتن ثابت سوم از دو ثابت معلوم (E, G, ν)',
        titleEn: 'Link Isotropic Elastic Constants (E, G, ν)',
        detailFa: 'در صورت نبود یکی از ثابت‌های E، G یا ν، از رابطه همسانگردی G = E / [2(1 + ν)] استفاده کنید.',
        detailEn: 'Compute any missing isotropic constant using G = E / [2(1 + ν)].',
      },
      {
        titleFa: 'محاسبه کرنش محوری و تغییر ابعاد جانبی',
        titleEn: 'Compute Axial & Transverse Dimensional Changes',
        detailFa: 'پس از یافتن ε_long = σ/E، تغییرطول برابر ε_long·L و تغییر عرض/قطر برابر (−ν·ε_long)·d است.',
        detailEn: 'Evaluate ε_long = σ/E, then ΔL = ε_long·L and Δd = (−ν·ε_long)·d.',
      },
    ],
    pitfalls: [
      {
        mistakeFa: 'استفاده از قانون هوک σ = Eε برای تنش‌های فراتر از نقطه تسلیم در ناحیه پلاستیک.',
        mistakeEn: 'Applying Hooke’s law σ = Eε above the yield strength into the plastic plateau.',
        fixFa: 'قانون هوک فقط در ناحیه خطی اولیه برقرار است؛ پس از تسلیم، شیب تخلیه بار (unloading) همچنان موازی E است اما کرنش ماندگار می‌ماند.',
        fixEn: 'Above yield, unloading recovers elastic strain along slope E while leaving permanent plastic offset.',
      },
      {
        mistakeFa: 'اشتباه در علامت منفی ضریب پواسون (افزایش قطر هنگام کشش!).',
        mistakeEn: 'Dropping the minus sign in ε_lat = −ν·ε_long during tension.',
        fixFa: 'در مصالح مرسوم، کشش محوری (+) سبب کاهش عرض/ضخامت (−) و فشار محوری (−) سبب افزایش عرض (+) می‌شود.',
        fixEn: 'Positive axial tension always causes negative lateral strain (thinning).',
      },
    ],
    formulas: [
      {
        labelFa: 'قانون هوک تک‌محوره',
        labelEn: 'Uniaxial Hooke’s Law',
        eq: 'σ = E · ε  ,  τ = G · γ',
        varsFa: 'E: مدول یانگ (GPa) · G: مدول برشی (GPa)',
        varsEn: 'E: Young’s modulus · G: shear modulus of rigidity',
      },
      {
        labelFa: 'ضریب پواسون و رابطه E و G',
        labelEn: 'Poisson’s Ratio & Elastic Constants',
        eq: 'ν = -ε_lat / ε_long  ,  G = E / [2(1 + ν)]',
        varsFa: 'ε_lat: کرنش عرضی · ε_long: کرنش طولی',
        varsEn: 'ε_lat: lateral strain · ε_long: longitudinal strain',
      },
    ],
  },
  ch04: {
    id: 'ch04',
    code: 'CH 04',
    subtitleFa: 'ضریب اطمینان، تنش مجاز و طراحی ابعاد پیچ‌ها و اعضای سازه‌ای',
    subtitleEn: 'Factor of safety, allowable stress design, and structural sizing',
    overviewFa:
      'در طراحی مهندسی واقعی، عدم قطعیت در بارهای سرویس، ناهمسانی خواص مصالح، رواداری‌های ساخت و احتمال آسیب زیست‌محیطی ایجاب می‌کند سازه‌ها بسیار پایین‌تر از مرز گسیختگی کار کنند. ضریب اطمینان (FS = Strength_fail / Stress_actual > 1) این حاشیه ایمنی را تعریف می‌کند. در مصالح شکل‌پذیر (مانند فولاد ساختمانی و آلومینیوم)، معیار گسیختگی بر اساس تنش تسلیم (σ_Y) است زیرا تغییرشکل دائمی عملکرد سازه را مختل می‌کند؛ در حالی که برای مصالح ترد (مانند چدن و بتن) از مقاومت نهایی گسیختگی (σ_U) استفاده می‌شود. در مسائل تعیین بیشینه بار مجاز، همه حالت‌های شکست ممکن (کشش، برش، اتکا) بررسی و کوچک‌ترین بار مجاز به عنوان ظرفیت حاکم انتخاب می‌شود.',
    overviewEn:
      'Real-world design must account for load uncertainties, material scatter, corrosion, and manufacturing tolerances through a Factor of Safety (FS = Failure Capacity / Actual Load > 1). For ductile materials (steel, aluminum), failure is normally defined by the yield strength (σ_Y) to avoid permanent plastic distortion; for brittle materials (cast iron, concrete, glass), failure is governed by ultimate strength (σ_U). When sizing connections or determining maximum safe load, engineers evaluate every potential failure mode—net tension, pin shear, and bearing—and select the lowest capacity (for load) or largest dimension (for sizing).',
    conventionsFa:
      'قانون طلایی طراحی: در مسائل سایزینگ (تعیین قطر یا تعداد پیچ)، همواره ابعاد محاسبه‌شده را به سمت بالا گرد کنید (مثلاً 3.2 پیچ ← 4 پیچ، یا قطر 18.4mm ← 20mm استاندارد) تا FS واقعی کمتر از مقدار مجاز نشود. اما در مسائل یافتن بیشینه بار مجاز سیستم، باید کوچک‌ترین (حاکم‌ترین) P_allow را از میان تمام اجزا انتخاب کرد.',
    conventionsEn:
      'Design Rounding Rule: When sizing a cross-section or bolt count, always round UP (e.g., 3.2 bolts → 4 bolts) so actual stress stays below allowable. Conversely, when finding maximum allowable external load for an assembly, select the MINIMUM (governing) P_allow across all failure modes.',
    applicationsFa:
      'طراحی اتصال فلنجی پیچ‌شده، محاسبه تعداد پرچ‌ها در بال هواپیما، کنترل ایمنی کابل‌های بالابر و تعیین بیشینه بار مجاز خرپاهای پل.',
    applicationsEn:
      'Bolted flange connections, aircraft fuselage rivet arrays, elevator hoist cables, and maximum safe load rating of truss bridges.',
    references: 'Beer & Johnston Ch. 1 (Sec. 1.5–1.6) · Hibbeler Ch. 1.6 · AISC ASD',
    topics: [
      { fa: 'ضریب اطمینان بر مبنای تسلیم (شکل‌پذیر) و شکست نهایی (ترد)', en: 'Factor of Safety: Ductile (Yield) vs. Brittle (Ultimate)' },
      { fa: 'طراحی مساحت مقطع و تعداد پیچ‌ها یا پین‌ها', en: 'Allowable Stress Sizing & Bolt Group Design' },
      { fa: 'تعیین بیشینه ظرفیت باربری حاکم در سازه چندجزئی', en: 'Governing Maximum Load Capacity Analysis' },
    ],
    solvingSteps: [
      {
        titleFa: 'تشخیص معیار گسیختگی ماده (σ_Y یا σ_U و τ_allow)',
        titleEn: 'Select Failure Strength Criterion (σ_Y vs. σ_U)',
        detailFa: 'برای فلزات شکل‌پذیر σ_fail = σ_Y و برای مصالح ترد σ_fail = σ_U را انتخاب کرده و تنش مجاز σ_allow = σ_fail / FS را به دست آورید.',
        detailEn: 'Choose σ_Y for ductile alloys or σ_U for brittle materials, then compute σ_allow = σ_fail / FS (and τ_allow = τ_fail / FS).',
      },
      {
        titleFa: 'ارتباط نیروهای داخلی با بار خارجی کل (P)',
        titleEn: 'Relate Internal Member Forces to External Load P',
        detailFa: 'با استاتیک، نیروی داخلی هر عضو (مانند نیروی کششی میله یا برش در پین B) را بر حسب بار مجهول P بنویسید.',
        detailEn: 'Use static equilibrium to express each member or pin force as a ratio of the external load P.',
      },
      {
        titleFa: 'انتخاب شرط حاکم (بیشینه ابعاد یا کمینه بار)',
        titleEn: 'Apply Governing Design Constraint',
        detailFa: 'برای تعیین P_allow: برای هر عضو P_allow,i را حساب کرده و کوچک‌ترین مقدار را برگزینید. برای طراحی سطح مقطع: بزرگ‌ترین مساحت مورد نیاز را برگزینید.',
        detailEn: 'For load capacity, take min(P_allow,i) across all failure modes. For member sizing, take max(A_req) and round up.',
      },
    ],
    pitfalls: [
      {
        mistakeFa: 'انتخاب بزرگ‌ترین P_allow به عنوان ظرفیت کل سازه!',
        mistakeEn: 'Picking the largest member load capacity instead of the smallest governing load.',
        fixFa: 'سازه به اندازه ضعیف‌ترین حلقه خود مقاوم است؛ بیشترین باری که همه اجزا بدون شکست تحمل می‌کنند، کمینه مقادیر است.',
        fixEn: 'A structure is only as strong as its weakest link—always take the MINIMUM allowable external load.',
      },
      {
        mistakeFa: 'گرد کردن تعداد پیچ‌ها به پایین (مثلاً 4.15 پیچ ← 4 پیچ).',
        mistakeEn: 'Rounding calculated bolt counts or diameters downward.',
        fixFa: 'گرد کردن به پایین باعث می‌شود تنش واقعی از تنش مجاز بیشتر شده و ضریب اطمینان نقض شود.',
        fixEn: 'Always round fastener counts UP to the next integer (4.15 → 5 bolts) to satisfy FS.',
      },
    ],
    formulas: [
      {
        labelFa: 'ضریب اطمینان',
        labelEn: 'Factor of Safety',
        eq: 'FS = σ_fail / σ_actual = P_fail / P_allow',
        varsFa: 'σ_fail: تسلیم (شکل‌پذیر) یا نهایی (ترد) · σ_actual: تنش واقعی عضو',
        varsEn: 'σ_fail: yield (ductile) or ultimate (brittle) · σ_actual: working stress',
      },
      {
        labelFa: 'شرط طراحی بر اساس تنش مجاز',
        labelEn: 'Allowable Stress Sizing',
        eq: 'A_req ≥ P / σ_allow  ,  σ_allow = σ_fail / FS',
        varsFa: 'A_req: کمینه مساحت مقطع مورد نیاز',
        varsEn: 'A_req: minimum required cross-sectional area',
      },
    ],
  },
  ch05: {
    id: 'ch05',
    code: 'CH 05',
    subtitleFa: 'تغییرطول اعضای پله‌ای، سازه‌های نامعین محوری، خطای ساخت و تنش حرارتی',
    subtitleEn: 'Compound axial bars, statically indeterminate members, misfits, and thermal effects',
    overviewFa:
      'در بسیاری از سازه‌های مهندسی، تغییرطول کل یک میله پله‌ای یا متصل به چند عضو درونی به روش برش و جمع‌زدن تغییرطول تک‌تک بازه‌ها به دست می‌آید: δ = Σ(N_i·L_i)/(A_i·E_i). اما هنگامی که تعداد نیروهای مجهول تکیه‌گاهی از تعداد معادلات تعادل استاتیک بیشتر باشد، مسئله «نامعین استاتیکی» است. برای حل مسائل نامعین محوری، سه ستون بنیادی در کنار هم قرار می‌گیرند: ۱) تعادل نیروها، ۲) هندسه سازگاری تغییرشکل‌ها (Compatibility، مثلاً δ_total = 0 یا رابطه تشابه مثلث در تیرهای صلب)، و ۳) رابطه نیرو-تغییرشکل (δ = NL/AE + αΔTL). این روش همچنین خطاهای ساخت (Misfit) و تنش‌های شدید ناشی از تغییرات دما در اعضای مقید را به‌دقت مدل‌سازی می‌کند.',
    overviewEn:
      'For stepped bars or multi-segment axial members, total elongation equals the algebraic sum of segment deformations: δ = Σ(N_i·L_i)/(A_i·E_i). When unknown support reactions or member forces exceed the available equations of static equilibrium, the system is statically indeterminate. Solving indeterminate axial, composite, misfit, or thermal stress problems systematically combines three pillars: (1) Static Equilibrium, (2) Kinematic Compatibility of deformations (e.g., δ_total = 0 between fixed walls, equal strain in coaxial sleeves, or similar-triangle rotation of rigid bars), and (3) Force-Deformation Relations including thermal expansion δ_T = α·ΔT·L.',
    conventionsFa:
      'قرارداد علامت محوری: نیروی داخلی کششی N مثبت (+) است و باعث ازدیاد طول (+δ) می‌شود؛ نیروی فشاری منفی (−) است. افزایش دما (+ΔT) موجب انبساط (+δ_T) و کاهش دما (−ΔT) موجب انقباض می‌شود. یکای ضریب انبساط حرارتی α برابر 1/°C است (فولاد ≈ 12×10⁻⁶ /°C، آلومینیوم ≈ 23×10⁻⁶ /°C).',
    conventionsEn:
      'Sign Convention: Internal tension N > 0 produces elongation (+δ); compression N < 0 produces shortening (−δ). Heating (+ΔT) causes positive free thermal strain +α·ΔT. Typical α values: steel ~12×10⁻⁶ /°C, aluminum ~23×10⁻⁶ /°C.',
    applicationsFa:
      'ریل‌های راه‌آهن جوش‌داده‌شده در تغییرات دمای فصلی، ستون‌های بتن مسلح (فولاد و بتن هم‌محور)، پیچ و واشرهای استوانه‌ای پیش‌تنیده با آچار گشتاور، و سیستم‌های تعلیق تیر صلب با آویزهای چندجنسه.',
    applicationsEn:
      'Continuously welded railroad tracks, reinforced concrete columns under compression, preloaded bolted sleeve assemblies, and rigid-bar suspension hangers.',
    references: 'Beer & Johnston Ch. 2 (Sec. 2.5–2.9) · Hibbeler Ch. 4 · MIT OCW 2.001',
    topics: [
      { fa: 'تغییرطول اعضای پله‌ای و برش در هر بازه بارگذاری', en: 'Stepped Bars & Method of Sections' },
      { fa: 'حل مسائل نامعین استاتیکی (تعادل + سازگاری + نیرو-تغییرطول)', en: 'Statically Indeterminate 3-Pillar Method' },
      { fa: 'تیرهای صلب متصل به میله‌های تغییرشکل‌پذیر و خطای ساخت (Misfit)', en: 'Rigid-Bar Linkages & Fabrication Misfits' },
      { fa: 'تنش حرارتی در تکیه‌گاه‌های مقید و اعضای دو‌ماده‌ای', en: 'Constrained Thermal Expansion & Bimetallic Bars' },
    ],
    solvingSteps: [
      {
        titleFa: 'گام ۱: معادلات تعادل استاتیکی',
        titleEn: 'Step 1: Write Equilibrium Equations',
        detailFa: 'نمودار جسم آزاد کل سازه یا بخش‌های برش‌خورده را رسم کرده و معادلات ΣF = 0 و ΣM = 0 را بنویسید (معمولاً یک معادله کمتر از تعداد مجهولات دارید).',
        detailEn: 'Draw FBDs and write ΣF = 0 / ΣM = 0 to relate unknown internal forces and external loads.',
      },
      {
        titleFa: 'گام ۲: معادله سازگاری تغییرشکل‌ها (Compatibility)',
        titleEn: 'Step 2: Establish Geometric Compatibility',
        detailFa: 'رابطه هندسی بین δ اعضا را تعیین کنید: برای دیوارهای صلب دوطرفه δ_1 + δ_2 = Δ_gap؛ برای غلاف هم‌محور δ_core = δ_sleeve؛ برای تیر صلب δ_B/L_B = δ_C/L_C.',
        detailEn: 'Write the geometric constraint: δ_total = Δ_gap between walls, δ_core = δ_sleeve for coaxial assemblies, or similar triangles for rigid bars.',
      },
      {
        titleFa: 'گام ۳: جایگذاری رابطه نیرو-تغییرشکل و حرارت',
        titleEn: 'Step 3: Substitute Force-Deformation Laws',
        detailFa: 'در معادله سازگاری، هر δ_i را با (N_i·L_i)/(A_i·E_i) + α_i·ΔT·L_i جایگزین کنید تا مجهولات نیرویی به دست آیند.',
        detailEn: 'Replace each δ_i with N_i·L_i/(A_i·E_i) + α_i·ΔT·L_i and solve simultaneously with equilibrium.',
      },
    ],
    pitfalls: [
      {
        mistakeFa: 'محاسبه نیرو در بازه‌های میله پله‌ای بدون برش زدن و جمع‌زدن اشتباه بارهای خارجی.',
        mistakeEn: 'Using external point loads directly instead of section-cutting for internal N_i in stepped bars.',
        fixFa: 'در هر بازه بین دو نیرو یا تغییر سطح مقطع، یک برش بزنید و تعادل یک طرف برش را بنویسید تا نیروی داخلی N_i خالص به دست آید.',
        fixEn: 'Cut each uniform segment independently and sum forces on one side to find its exact internal force N_i.',
      },
      {
        mistakeFa: 'تصور اینکه گرم شدن هر میله‌ای حتماً تنش حرارتی σ = −EαΔT ایجاد می‌کند.',
        mistakeEn: 'Assuming heating always generates thermal stress −E·α·ΔT even when one end is free.',
        fixFa: 'اگر میله در حرکت محوری آزاد باشد (یا فاصله خالی بزرگ‌تر از δ_T باشد)، تنش حرارتی صفر است؛ تنش تنها به اندازه انبساط جلوگیری‌شده به وجود می‌آید.',
        fixEn: 'Free thermal expansion produces strain without stress; stress only arises in proportion to blocked expansion.',
      },
    ],
    formulas: [
      {
        labelFa: 'تغییرطول محوری و حرارتی',
        labelEn: 'Mechanical & Thermal Deformation',
        eq: 'δ = Σ[(N_i · L_i) / (A_i · E_i)] + α · ΔT · L',
        varsFa: 'α: ضریب انبساط حرارتی (1/°C) · ΔT: تغییر دما',
        varsEn: 'α: thermal expansion coefficient · ΔT: temperature change',
      },
      {
        labelFa: 'تنش حرارتی در حالت کاملاً مقید',
        labelEn: 'Fully Constrained Thermal Stress',
        eq: 'σ_T = -E · α · ΔT',
        varsFa: 'منفی به معنای فشار هنگام افزایش دما بین دو دیوار صلب',
        varsEn: 'Negative indicates compression when heated between rigid walls',
      },
    ],
  },
  ch06: {
    id: 'ch06',
    code: 'CH 06',
    subtitleFa: 'پیچش شفت‌های دایره‌ای، انتقال توان، قطار چرخ‌دنده‌ها و پیچش نامعین',
    subtitleEn: 'Circular shaft torsion, power transmission, gear trains, and indeterminate shafts',
    overviewFa:
      'فرمول پیچش الاستیک خطی (τ = Tρ/J و φ = TL/GJ) بر فرض تقارن محوری استوار است که در آن مقاطع دایره‌ای پس از پیچش همچنان مسطح و بدون اعوجاج (Warping) باقی می‌مانند. تنش برشی در مرکز شفت صفر است و خطی تا سطح بیرونی (ρ = c) رشد می‌کند؛ بنابراین لوله‌های جدارضخیم توخالی بسیار کارآمدتر از شفت‌های توپر هستند چون ماده نزدیک محور کمترین نقش را در تحمل گشتاور دارد. برای انتقال توان P در سرعت دورانی ω، گشتاور برابر T = P/ω است. در شفت‌های چندمرحله‌ای با چرخ‌دنده‌ها، باید نسبت گشتاور (T₂/T₁ = r₂/r₁) و رابطه حرکت کمانی (r₁φ₁ = r₂φ₂) را با دقت ردیابی کرد.',
    overviewEn:
      'Elastic torsion theory (τ = Tρ/J, φ = TL/GJ) relies on circular axisymmetry so plane cross-sections remain plane without out-of-plane warping. Shear stress vanishes at the shaft centerline and rises linearly to its peak at outer radius c—making hollow tubular shafts far more weight-efficient than solid rods. When transmitting power P at angular velocity ω, shaft torque equals T = P/ω. In multi-shaft gear trains, mating pitch teeth enforce equal tangential contact force (giving torque ratio T₂/T₁ = r₂/r₁) and equal pitch-circle arc motion (r₁θ₁ = r₂θ₂). Indeterminate composite or fixed-fixed shafts follow the same 3-pillar recipe as Ch. 5.',
    conventionsFa:
      'قانون دست راست و محدودیت دایره‌ای: اگر شست دست راست را در امتداد محور شفت به سمت بیرون برش بگیرید، گشتاور مثبت در جهت پیچش چهار انگشت است. فرمول‌های Tρ/J و TL/GJ منحصراً برای مقاطع دایره‌ای توپر یا حلقوی متقارن صحیح‌اند و هرگز نباید مستقیماً برای شفت‌های مربعی یا مستطیلی به کار روند (در مقاطع غیردایره‌ای اعوجاج رخ می‌دهد). خروجی زاویه پیچش φ = TL/(GJ) همیشه بر حسب رادیان است.',
    conventionsEn:
      'Right-Hand Rule & Circular Limitation: Point your right thumb outward from the cut face; positive internal torque curls with your fingers. Crucially, τ = Tρ/J and J = πc⁴/2 apply ONLY to solid or hollow circular shafts—never apply them to rectangular or non-circular bars (which warp). Angle φ = TL/(GJ) is always calculated in radians (multiply by 180/π for degrees).',
    applicationsFa:
      'محور محرک (Drive Shaft) خودروها و توربین‌ها، گیربکس‌های صنعتی و توربین‌های بادی، آچارهای گشتاور و میله‌های پیچشی سیستم تعلیق.',
    applicationsEn:
      'Automotive drive shafts, wind turbine gearboxes, helicopter rotor shafts, industrial power couplings, and torsion-bar suspensions.',
    references: 'Beer & Johnston Ch. 3 · Hibbeler Ch. 5 · Philpot Ch. 6',
    topics: [
      { fa: 'توزیع خطی تنش برشی در شفت‌های توپر و لوله‌ای', en: 'Elastic Torsion Formula in Solid & Hollow Shafts' },
      { fa: 'زاویه پیچش، یکای رادیان/درجه و قرارداد علامت دست راست', en: 'Angle of Twist & Right-Hand Sign Convention' },
      { fa: 'انتقال توان (وات / اسب بخار) و سینماتیک قطار چرخ‌دنده‌ها', en: 'Power Transmission & Gear Train Kinematics' },
      { fa: 'شفت‌های هم‌محور و دو‌سرگیردار نامعین استاتیکی', en: 'Composite Coaxial & Fixed-Fixed Indeterminate Shafts' },
    ],
    solvingSteps: [
      {
        titleFa: 'تعیین گشتاور داخلی در هر بازه و تبدیل توان',
        titleEn: 'Determine Internal Torque T_i & Convert Power',
        detailFa: 'اگر توان و دور rpm داده شده، ابتدا ω = 2π·(rpm)/60 را بر حسب rad/s حساب کرده و T = P/ω را بیابید؛ سپس با برش شفت نمودار گشتاور داخلی T(x) را بکشید.',
        detailEn: 'Convert power & rpm via ω = 2πN/60 and T = P/ω, then use section cuts to find internal torque T_i along each segment.',
      },
      {
        titleFa: 'محاسبه دقیق ممان اینرسی قطبی J',
        titleEn: 'Compute Polar Moment of Inertia J',
        detailFa: 'برای شفت توپر J = πd⁴/32 و برای لوله توخالی J = π(d_o⁴ − d_i⁴)/32 (مراقب توان چهارم باشید، نه تفاضل قطر به توان چهار!).',
        detailEn: 'Use J = πc⁴/2 = πd⁴/32 for solid shafts and J = π(c_o⁴ − c_i⁴)/2 for hollow tubes.',
      },
      {
        titleFa: 'محاسبه تنش برشی و زاویه پیچش کل',
        titleEn: 'Evaluate Peak Shear Stress & Cumulative Twist',
        detailFa: 'بیشینه تنش در سطح بیرونی (ρ = c_o) رخ می‌دهد. زاویه پیچش کل برابر Σ(T_i·L_i)/(G_i·J_i) است؛ در دنده‌ها چرخش انتقالی r₁/r₂ را فراموش نکنید.',
        detailEn: 'Compute τ_max = T·c_o/J and sum segment twists φ = Σ(T_i·L_i)/(G_i·J_i), accounting for gear ratios when crossing meshing gears.',
      },
    ],
    pitfalls: [
      {
        mistakeFa: 'استفاده از d_i به جای تفاضل توان چهارم: (d_o − d_i)⁴ به جای (d_o⁴ − d_i⁴).',
        mistakeEn: 'Writing (c_o − c_i)⁴ instead of (c_o⁴ − c_i⁴) in hollow shaft polar moment J.',
        fixFa: 'ممان اینرسی قطبی لوله برابر اختلاف دو دایره توپر هم‌مرکز است: J = π(c_o⁴ − c_i⁴)/2.',
        fixEn: 'Subtract the inner fourth power from the outer fourth power: J = π(c_o⁴ − c_i⁴)/2.',
      },
      {
        mistakeFa: 'گذاشتن rpm مستقیماً در فرمول توان یا فراموش کردن تبدیل رادیان به درجه.',
        mistakeEn: 'Plugging rpm directly into P = T·ω or reporting φ in radians when degrees are requested.',
        fixFa: 'همیشه rpm را به rad/s تبدیل کنید (ω = 2π·rpm/60) و زاویه φ را با 180/π به درجه ببرید.',
        fixEn: 'Always convert rpm → rad/s (×2π/60) and multiply φ_rad by 180/π to obtain degrees.',
      },
    ],
    formulas: [
      {
        labelFa: 'فرمول تنش پیچشی و زاویه پیچش',
        labelEn: 'Torsion Shear Stress & Angle of Twist',
        eq: 'τ = (T · ρ) / J  ,  φ = (T · L) / (G · J)',
        varsFa: 'J = π(c_o⁴ - c_i⁴)/2: ممان اینرسی قطبی · φ: بر حسب رادیان',
        varsEn: 'J: polar moment of inertia · φ: angle of twist in radians',
      },
      {
        labelFa: 'رابطه توان و گشتاور',
        labelEn: 'Shaft Power & Torque',
        eq: 'P = T · ω = 2π · f · T',
        varsFa: 'P: توان (W) · ω: سرعت زاویه‌ای (rad/s) · f: فرکانس (Hz)',
        varsEn: 'P: power (W) · ω: angular velocity (rad/s) · f: Hz',
      },
    ],
  },
  ch07: {
    id: 'ch07',
    code: 'CH 07',
    subtitleFa: 'شش قانون ترسیم نمودارهای نیروی برشی (V) و لنگر خمشی (M) در تیرها',
    subtitleEn: 'Six rules and step-by-step shear force and bending moment diagrams',
    overviewFa:
      'برای طراحی ایمن یک تیر در برابر شکست خمشی و برشی، باید مقادیر بیشینه V و M و محل دقیق آن‌ها در طول تیر را پیدا کنیم. نمودارهای V و M با روش برش یا سریع‌تر از طریق شش قانون گرافیکی (روابط دیفرانسیلی و انتگرالی) رسم می‌شوند: شیب نمودار V در هر نقطه برابر شدت بار گسترده است و مساحت زیر نمودار بار تغییر V را می‌دهد؛ به همین ترتیب، شیب نمودار M برابر مقدار V است و مساحت زیر نمودار V تغییر M را می‌سازد. به ازای هر بار متمرکز یک جهش در V و به ازای هر کوپل متمرکز یک جهش در M رخ می‌دهد. مهم‌ترین قانون طراحی این است که اکسترمم‌های موضعی لنگر خمشی جایی رخ می‌دهند که V = 0 (یا از صفر عبور کند).',
    overviewEn:
      'Safe beam design requires locating peak internal shear V and bending moment M along the span. Rather than solving section cuts at every point, the graphical integration method uses six exact rules: the slope of V(x) equals distributed load intensity w(x), and ΔV equals the area under the load diagram; likewise, the slope of M(x) equals shear V(x), and ΔM equals the area under the shear diagram. Concentrated forces create vertical jumps in V, while concentrated moments create vertical jumps in M. Local extrema of M always occur where V crosses zero or at jump discontinuities.',
    conventionsFa:
      'قرارداد علامت تیر ("لبخند خمش"): در برش سمت چپ، برش مثبت (+V) به سمت پایین (چرخاننده المان در جهت عقربه‌های ساعت) و لنگر مثبت (+M) باعث خمش تیر به شکل لبخند (U-شکل: فشار در فیبر بالا و کشش در فیبر پایین) می‌شود. در روابط دیفرانسیلی، اگر بار گسترده w(x) رو به پایین مثبت تعریف شود، dV/dx = −w(x) و dM/dx = V(x) برقرار است.',
    conventionsEn:
      'Beam Sign Convention ("Smiling Beam"): Positive shear (+V) tends to rotate the beam element clockwise (upward on the left face, downward on the right face). Positive bending moment (+M) bends the beam concave-up ("smiling"), compressing the top fibers and stretching the bottom fibers. With downward distributed load w > 0, dV/dx = −w(x) and dM/dx = V(x).',
    applicationsFa:
      'طراحی تیرهای اصلی پل‌ها، تیرهای فولادی و بتنی ساختمان‌ها، شاسی خودروها و بال هواپیماها برای شناسایی محل دقیق حداکثر لنگر و برش.',
    applicationsEn:
      'Bridge girders, building floor beams, vehicle chassis rails, and aircraft wing spars to pinpoint critical bending and shear sections.',
    references: 'Beer & Johnston Ch. 5 · Hibbeler Ch. 6 · Philpot Six Rules (Ch. 7)',
    topics: [
      { fa: 'قرارداد علامت استاندارد برش (+V) و لنگر خمشی (+M)', en: 'Standard Beam Sign Convention for V and M' },
      { fa: 'روابط دیفرانسیلی و انتگرالی بار، برش و لنگر', en: 'Differential & Area-Integration Relations (w, V, M)' },
      { fa: 'جهش‌های نمودار در محل بار متمرکز، کوپل و بارهای مثلثی', en: 'Jumps at Point Forces/Couples & Parabolic/Cubic Curves' },
    ],
    solvingSteps: [
      {
        titleFa: 'گام ۱: محاسبه عکس‌العمل‌های تکیه‌گاهی',
        titleEn: 'Step 1: Solve External Support Reactions',
        detailFa: 'بارهای گسترده را موقتاً با معادل متمرکزشان جایگزین کرده و از ΣM=0 و ΣF=0 عکس‌العمل‌های تکیه‌گاه را بیابید (برای رسم نمودار به بار گسترده واقعی برگردید!).',
        detailEn: 'Compute support reactions via equilibrium using equivalent point loads, then restore original distributed loads before plotting.',
      },
      {
        titleFa: 'گام ۲: رسم گام‌به‌گام نمودار نیروی برشی V از چپ به راست',
        titleEn: 'Step 2: Sweep Shear Diagram V(x) Left-to-Right',
        detailFa: 'در هر بار متمرکز عمودی به اندازه بار بپرید؛ زیر بار گسترده با جمع سطح زیر بار، ΔV را محاسبه کنید و درجه منحنی را یک درجه از بار بالاتر ببرید.',
        detailEn: 'Jump by concentrated forces, integrate areas under distributed loads for ΔV, and verify slope dV/dx = −w.',
      },
      {
        titleFa: 'گام ۳: یافتن نقاط V=0 و رسم نمودار لنگر M',
        titleEn: 'Step 3: Locate V = 0 & Integrate Moment Diagram M(x)',
        detailFa: 'ابتدا محل دقیق عبور V از صفر را با تشابه مثلث بیابید، مساحت هر قطعه زیر V را حساب کرده و روی M پیاده کنید؛ نمودار در انتهای آزاد باید به صفر برسد (مگر وجود کوپل).',
        detailEn: 'Find exact x where V = 0 via similar triangles, sum shear-diagram areas to plot ΔM, and verify closure to zero at free/pinned ends.',
      },
    ],
    pitfalls: [
      {
        mistakeFa: 'رسم نمودار لنگر بدون بازگرداندن بار گسترده معادل‌سازی‌شده به حالت واقعی.',
        mistakeEn: 'Leaving a distributed load replaced by its single resultant when drawing V and M.',
        fixFa: 'جایگزینی بار گسترده با برآیند فقط برای یافتن عکس‌العمل‌های تکیه‌گاه مجاز است، نه برای نمودارهای داخلی V و M.',
        fixEn: 'Equivalent resultant forces are ONLY valid for external reactions—never for internal V and M diagrams.',
      },
      {
        mistakeFa: 'رسم کوپل متمرکز به عنوان جهش در نمودار برش، یا اشتباه در جهت پرش کوپل در نمودار M.',
        mistakeEn: 'Jumping V(x) at a concentrated moment, or jumping M(x) in the wrong direction.',
        fixFa: 'کوپل متمرکز تاثیری بر V ندارد؛ در نمودار M، کوپل ساعت‌گرد (+ΔM به سمت بالا) و کوپل پادساعت‌گرد (−ΔM به سمت پایین) جهش می‌دهد.',
        fixEn: 'A concentrated couple leaves V unchanged; moving left-to-right, a clockwise external couple causes an UPWARD jump (+M₀) in M.',
      },
    ],
    formulas: [
      {
        labelFa: 'روابط دیفرانسیلی نمودارهای V و M',
        labelEn: 'Shear & Moment Differential Relations',
        eq: 'dV/dx = -w(x)  ,  dM/dx = V(x)',
        varsFa: 'ΔV = مساحت زیر نمودار بار · ΔM = مساحت زیر نمودار برش',
        varsEn: 'ΔV = −∫w(x)dx (area) · ΔM = ∫V(x)dx (area)',
      },
      {
        labelFa: 'جهش در نقاط بار متمرکز و کوپل',
        labelEn: 'Discontinuity Jumps',
        eq: 'ΔV = +F_upward  ,  ΔM = +M_CW',
        varsFa: 'در حرکت چپ به راست: کوپل ساعت‌گرد موجب پرش مثبت و پادساعت‌گرد موجب پرش منفی در M می‌شود',
        varsEn: 'Moving left to right: clockwise couple jumps M upward; CCW jumps downward',
      },
    ],
  },
  ch08: {
    id: 'ch08',
    code: 'CH 08',
    subtitleFa: 'تنش خمشی خالص، مرکز سطح، ممان اینرسی، تیرهای مرکب و بارگذاری خارج‌ازمرکز',
    subtitleEn: 'Flexural stress, centroids, moments of inertia, composite beams, and combined axial-bending',
    overviewFa:
      'در خمش خالص یک تیر الاستیک خطی، مقاطع عمود بر محور پس از خمش همچنان مسطح می‌مانند (فرضیه برنولی-اویلر) و تارهای یک سمت تار خنثی کوتاه (فشاری) و سمت دیگر کشیده (کششی) می‌شوند. شرط تعادل نیروی محوری (∫σ dA = 0) نشان می‌دهد تار خنثی (Neutral Axis) دقیقاً از مرکز سطح مقطع همگن می‌گذرد و توزیع تنش خطی است: σ = −My/I. برای مقاطع مرکب (T، I، U)، ابتدا مرکز سطح ȳ و سپس با قضیه محورهای موازی I = Σ(Ī + Ad²) ممان اینرسی را حساب می‌کنیم. در تیرهای مرکب دو‌ماده‌ای (مثل چوب و فولاد)، با ضریب تبدیل n = E₂/E₁ عرض ماده دوم را هم‌ارز کرده و پس از یافتن σ در مقطع معادل، برای ماده تبدیل‌یافته در n ضرب می‌کنیم. در بارگذاری خارج‌ازمرکز نیز تنش محوری P/A با تنش خمشی ±My/I جمع جبری می‌شود.',
    overviewEn:
      'Under pure elastic bending (Euler-Bernoulli beam theory), plane cross-sections remain plane and strains vary linearly with distance y from the Neutral Axis (N.A.). Zero net axial force requires the N.A. to pass through the centroid of a homogeneous section, giving the flexure formula σ = −My/I. For built-up sections (T, U, I), compute centroid ȳ and apply the parallel-axis theorem I = Σ(Ī + Ad²). For composite beams of two materials (E₁, E₂), scale material 2’s width perpendicular to bending by modular ratio n = E₂/E₁ to create an equivalent transformed section, then recover true stress via σ₂ = n·(−My/I_tr). When axial load acts eccentrically, superpose σ = N/A − My/I.',
    conventionsFa:
      'قرارداد علامت در فرمول خمش: اگر +M (خمش لبخند) اعمال شود و محور +y به سمت بالا باشد، فرمول σ = −My/I به درستی در بالا (y>0) فشار (−) و در پایین (y<0) کشش (+) تولید می‌کند. در ممان اینرسی I_x = bh³/12، همیشه بُعد موازی محور خمش (b) به توان ۱ و بُعد عمود بر محور خمش (h) به توان ۳ می‌رسد!',
    conventionsEn:
      'Flexure Sign & Axis Orientation: With +M ("smiling") and +y upward from the centroidal N.A., σ = −My/I yields compression (−) above the N.A. and tension (+) below. In I_x = bh³/12, b is always parallel to the neutral bending axis and h is perpendicular (cubed).',
    applicationsFa:
      'طراحی تیرآهن‌های IPE و ورق‌های بال‌پهن در پل‌ها، تیرهای چوبی مسلح با ورق فولادی (Flitch Beams)، سازه تیرهای بتن مسلح، و تحلیل گیره C-شکل یا پرس‌های خارج‌ازمرکز.',
    applicationsEn:
      'Steel wide-flange girders, flitch-plate composite timber/steel beams, reinforced concrete flexure, and eccentric C-clamps or crane hooks.',
    references: 'Beer & Johnston Ch. 4 · Hibbeler Ch. 6 · MIT OCW 2.001 Bending',
    topics: [
      { fa: 'مرکز سطح و قضیه محورهای موازی (I = Ī + Ad²)', en: 'Centroids & Parallel-Axis Theorem (I = Ī + Ad²)' },
      { fa: 'فرمول خمش الاستیک در مقاطع متقارن و نامتقارن', en: 'Elastic Flexure Formula in Symmetric & Asymmetric Sections' },
      { fa: 'روش مقطع معادل (Transformed Section) برای تیرهای مرکب', en: 'Transformed-Section Method for Two-Material Beams' },
      { fa: 'برهم‌نهی بار محوری و خمش در اعضای خارج‌ازمرکز', en: 'Combined Axial & Flexural Normal Stress' },
    ],
    solvingSteps: [
      {
        titleFa: 'گام ۱: تعیین مرکز سطح (تار خنثی) مقطع',
        titleEn: 'Step 1: Locate Centroidal Neutral Axis ȳ',
        detailFa: 'مقطع مرکب را به مستطیل‌های ساده (یا کل منهای سوراخ‌ها) بشکنید و ȳ = Σ(ỹ_i·A_i)/ΣA_i را از لبه مرجع پایین بیابید.',
        detailEn: 'Subdivide the cross-section into simple rectangles/holes and compute ȳ = Σ(ỹ_i·A_i)/ΣA_i from a baseline.',
      },
      {
        titleFa: 'گام ۲: محاسبه ممان اینرسی مرکب I حول تار خنثی',
        titleEn: 'Step 2: Compute Moment of Inertia I via Parallel-Axis Theorem',
        detailFa: 'برای هر جزء فاصله d_i = |ỹ_i − ȳ| را بیابید و مقدار (b_i·h_i³/12 + A_i·d_i²) را جمع بزنید.',
        detailEn: 'Sum (Ī_i + A_i·d_i²) for every sub-shape using d_i = |ỹ_i − ȳ|.',
      },
      {
        titleFa: 'گام ۳: یافتن بیشینه تنش کششی و فشاری (و ضرب در n در تیر مرکب)',
        titleEn: 'Step 3: Evaluate Peak Tension & Compression Fibers',
        detailFa: 'دورترین فاصله بالا (c_top) و پایین (c_bot) تا N.A را بگذارید؛ در مقاطع نامتقارن (مثل T) تنش کششی و فشاری ماکزیمم نابرابرند! در ماده تبدیل‌یافته مقدار را در n ضرب کنید.',
        detailEn: 'Evaluate σ = ±M·c/I at both extreme fibers (top and bottom differ in T-sections). For transformed material 2, multiply by n = E₂/E₁.',
      },
    ],
    pitfalls: [
      {
        mistakeFa: 'جابجا گذاشتن عرض و ارتفاع در bh³/12 یا جمع زدن مستقیم I_i بدون جمله انتقال A·d².',
        mistakeEn: 'Swapping b and h in bh³/12, or omitting the A·d² parallel-axis term.',
        fixFa: 'همیشه بُعد عمود بر محور خمش را به توان ۳ برسانید و برای هر قطعه‌ای که مرکزش روی N.A کل نیست حتماً A·d² را اضافه کنید.',
        fixEn: 'Always cube the dimension perpendicular to the neutral axis and include A·d² whenever a part’s centroid differs from ȳ.',
      },
      {
        mistakeFa: 'فراموش کردن ضرب در n = E₂/E₁ هنگام محاسبه تنش واقعی در ماده تبدیل‌یافته.',
        mistakeEn: 'Forgetting to multiply by modular ratio n when reporting stress in the transformed material.',
        fixFa: 'تنش مستقیم از مقطع معادل، تنش ماده مرجع (۱) است؛ برای ماده (۲) که عرضش n برابر شده، تنش واقعی برابر σ₂ = n·(−My/I_tr) است.',
        fixEn: 'Stress computed directly on the transformed section belongs to material 1; multiply by n for material 2.',
      },
    ],
    formulas: [
      {
        labelFa: 'فرمول خمش الاستیک',
        labelEn: 'Elastic Flexure Formula',
        eq: 'σ_x = -(M · y) / I  ,  σ_max = (M · c) / I',
        varsFa: 'y: فاصله از محور خنثی · I: ممان اینرسی حول محور مرکزسطحی',
        varsEn: 'y: distance from neutral axis · I: centroidal moment of inertia',
      },
      {
        labelFa: 'قضیه محورهای موازی و مقطع معادل',
        labelEn: 'Parallel-Axis & Transformed Section',
        eq: 'I = Σ(Ī_i + A_i · d_i²)  ,  σ₂ = n · (-M·y / I_tr)',
        varsFa: 'd_i: فاصله مرکز سطح جزء تا N.A · n = E₂/E₁: نسبت مدول‌ها',
        varsEn: 'd_i: centroid offset · n = E₂/E₁: modular ratio',
      },
    ],
  },
  ch09: {
    id: 'ch09',
    code: 'CH 09',
    subtitleFa: 'فرمول تنش برشی عرضی (VQ/It)، جریان برشی و فاصله میخ یا پیچ در مقاطع مرکب',
    subtitleEn: 'Transverse shear stress (VQ/It), shear flow, and fastener spacing in built-up beams',
    overviewFa:
      'هنگامی که لنگر خمشی در طول تیر تغییر می‌کند (V = dM/dx ≠ 0)، نیروهای خمشی غیرمساوی روی دو وجه یک المان از تیر ایجاد می‌شوند که برای تعادل افقی المان، وجود تنش برشی افقی (و بنابراین برشی قائم معادل) را الزامی می‌سازد. فرمول ژوراوسکی τ = VQ/(It) توزیع این تنش را در ارتفاع مقطع به دست می‌دهد. بر خلاف تنش خمشی که در لبه‌ها بیشینه و در تار خنثی صفر است، تنش برشی عرضی در لبه‌های آزاد بالا و پایین صفر بوده و معمولاً در تار خنثی به اوج خود می‌رسد (در مقطع مستطیلی τ_max = 1.5·V/A). کمیت Q = ȳ′·A′ گشتاور اول سطح قسمت جداشده از تراز برش تا لبه بیرونی است. برای تیرهای جعبه‌ای یا مرکب پیچ/میخ‌دار، جریان برشی q = VQ/I نیروی لغزش افقی در واحد طول را تعیین می‌کند تا گام اتصال‌دهنده‌ها s ≤ (n_rows · F_allow)/q طراحی شود.',
    overviewEn:
      'Whenever bending moment varies along a span (V = dM/dx ≠ 0), unbalanced longitudinal bending forces on adjacent cross-sections require horizontal shear stress along internal planes—and by complementary shear equilibrium, transverse vertical shear stress τ = VQ/(It). Unlike bending stress, transverse shear vanishes at the free top/bottom fibers (Q = 0) and peaks near the Neutral Axis (for a rectangle, τ_max = 1.5 V/A). Here Q = ȳ′·A′ is the first moment of area of the segment lying strictly between the cut level and the outer free edge. In built-up beams, shear flow q = VQ/I (force per unit length) sizes nail/bolt spacing via s_max = (n · F_fastener) / q.',
    conventionsFa:
      'تعریف دقیق Q و t و s: در محاسبه Q، هرگز کل مقطع را نگیرید؛ فقط ناحیه A′ بین خط برش تا یکی از لبه‌های آزاد (بالا یا پایین، هر دو مقدار Q یکسان می‌دهند) را حساب کنید و ȳ′ را از تار خنثی کل مقطع تا مرکز سطح A′ بسنجید. عرض t پهنای ماده در محل خط برش است. یکای جریان برشی q برابر N/m یا N/mm است و اگر در هر مقطع n عدد پیچ/میخ همزمان خط لغزش را بدوزند، ظرفیت کل برش اتصال برابر n·F_allow است.',
    conventionsEn:
      'Rules for Q, t, and Fastener Count n: Q must be computed ONLY for the area A′ between the horizontal cut line and the nearest free boundary (above or below the cut gives identical Q), with ȳ′ measured from the full section’s Neutral Axis. Width t is the material thickness along the cut. If n fasteners cross the shear plane at each spacing interval, use s_max = (n · F_allow) / q.',
    applicationsFa:
      'بررسی شکست برش افقی در جان تیرآهن‌ها و تیرهای چوبی، طراحی فواصل میخ یا چسب در تیرهای جعبه‌ای (Box Beams)، و کنترل جوش بین بال و جان تیرورق‌های پل.',
    applicationsEn:
      'Timber horizontal shear checks, wide-flange web shear sizing, box-beam nail/screw spacing, and fillet-weld sizing along plate-girder flange-web joints.',
    references: 'Beer & Johnston Ch. 6 · Hibbeler Ch. 7 · Philpot Q-Tile Game',
    topics: [
      { fa: 'اثبات تعادل برش افقی و فرمول τ = VQ/(It)', en: 'Horizontal Shear Equilibrium & τ = VQ/(It)' },
      { fa: 'محاسبه دقیق گشتاور اول سطح Q (روش Q-Tile)', en: 'First Moment of Area Q (Between Cut & Free Edge)' },
      { fa: 'پروفیل سهموی تنش برشی در مقاطع مستطیلی، T و I', en: 'Shear Profile in Rectangular, T & I Sections' },
      { fa: 'جریان برشی q = VQ/I و طراحی گام میخ، پیچ یا جوش', en: 'Shear Flow q = VQ/I & Fastener/Weld Spacing Design' },
    ],
    solvingSteps: [
      {
        titleFa: 'گام ۱: یافتن تار خنثی و ممان اینرسی کل مقطع (I)',
        titleEn: 'Step 1: Find Centroidal N.A. and Full-Section I',
        detailFa: 'ابتدا مرکز سطح کل و ممان اینرسی I کل مقطع را (مانند فصل ۸) محاسبه کنید.',
        detailEn: 'Compute the full cross-section centroid ȳ and centroidal moment of inertia I.',
      },
      {
        titleFa: 'گام ۲: جداسازی ناحیه A′ و محاسبه Q = Σ(A′_i · ȳ′_i)',
        titleEn: 'Step 2: Isolate Area A′ Beyond the Cut & Compute Q',
        detailFa: 'خط برشی را در تراز مورد نظر (یا سطح تماس بال و جان برای پیچ‌ها) بکشید؛ فقط مساحت بالای (یا پایین) آن خط را انتخاب کرده و فاصله مرکزش تا N.A کل را در مساحت ضرب کنید.',
        detailEn: 'For stress at a level, cut horizontally; for fasteners, cut along the nail/weld plane between flange and web. Compute Q = Σ(A′_i · ȳ′_i) relative to the N.A.',
      },
      {
        titleFa: 'گام ۳: تعیین عرض t یا گام اتصال s = (n·F)/q',
        titleEn: 'Step 3: Divide by t (for τ) or Compute Spacing s',
        detailFa: 'برای تنش برشی، عرض t در خط برش را بگذارید؛ در اتصال بال به جان دو عرض متفاوت وجود دارد (ضخامت جان بیشینه برش را می‌دهد). برای پیچ‌ها s_max = (n·F_allow)/q را بیابید.',
        detailEn: 'Divide by local thickness t for τ = VQ/(It), or compute q = VQ/I and spacing s_max = (n · F_fastener) / q.',
      },
    ],
    pitfalls: [
      {
        mistakeFa: 'اندازه‌گیری فاصله ȳ′ از لبه مقطع یا خط برش به جای تار خنثی کل مقطع!',
        mistakeEn: 'Measuring ȳ′ from the cut plane or outer edge instead of the Neutral Axis.',
        fixFa: 'تأکید قطعی: در Q = ȳ′·A′، مقدار ȳ′ همیشه فاصله عمودی از تار خنثی کل مقطع تا مرکز سطح ناحیه جداشده A′ است.',
        fixEn: 'ȳ′ is ALWAYS measured from the full cross-section Neutral Axis to the centroid of A′.',
      },
      {
        mistakeFa: 'اشتباه در شمارش تعداد صفحات برشی یا تعداد ردیف میخ‌ها n در یک مقطع (مثلاً دو لبه در تیر جعبه‌ای).',
        mistakeEn: 'Miscounting fastener rows n crossing the shear plane (e.g., 2 nails per row in a box beam).',
        fixFa: 'اگر بال بالایی به دو دیواره جان چپ و راست میخ شده باشد، باید برش هر درز (یا کل Q بال با n=2 پیچ) را سازگار در نظر بگیرید.',
        fixEn: 'Match Q cleanly to the cut plane(s): if Q captures the whole top flange and n=2 vertical nails pierce the two webs, capacity is 2·F_nail.',
      },
    ],
    formulas: [
      {
        labelFa: 'فرمول تنش برشی در تیرها و جریان برشی',
        labelEn: 'Transverse Shear Stress & Shear Flow',
        eq: 'τ = (V · Q) / (I · t)  ,  q = (V · Q) / I',
        varsFa: 'Q = ȳ′·A′: گشتاور اول سطح · t: ضخامت مقطع در تراز برش',
        varsEn: 'Q = ȳ′·A′: first moment of area · t: section width at cut',
      },
      {
        labelFa: 'فاصله مجاز پیچ یا میخ (با n اتصال‌دهنده در هر ردیف)',
        labelEn: 'Maximum Fastener Spacing',
        eq: 's_max = (n · F_fastener) / q',
        varsFa: 'n: تعداد پیچ/میخ عبوری از سطح برش در یک گام · q: N/mm یا N/m',
        varsEn: 'n: fasteners crossing the cut per row · F_fastener: allowable shear per nail',
      },
    ],
  },
  ch10: {
    id: 'ch10',
    code: 'CH 10',
    subtitleFa: 'معادله خط الاستیک تیر، انتگرال‌گیری دوگانه و روش برهم‌نهی (Superposition)',
    subtitleEn: 'Elastic curve differential equation, double integration, and superposition',
    overviewFa:
      'در طراحی بسیاری از تیرها، معیار حاکم نه تنش بلکه «خیز بیش از حد مجاز» (Deflection) است (مانند ترک‌خوردن گچ سقف یا عدم هم‌راستایی یاتاقان‌های شفت). تغییرشکل تیر از معادله دیفرانسیل مرتبه دوم خط الاستیک EIv″ = M(x) پیروی می‌کند که با دو بار انتگرال‌گیری متوالی و اعمال شرایط مرزی تکیه‌گاه‌ها (مفصل/غلتک: v=0؛ گیردار: v=0 و v′=0) و شرایط پیوستگی، شیب θ = dv/dx و خیز v(x) به دست می‌آیند. در عمل مهندسی، «روش برهم‌نهی» (Superposition) بسیار سریع‌تر است و اجازه می‌دهد با جمع جبری فرمول‌های استاندارد بارهای مجزا (مثل تیر طره‌ای یا دوسرمفصل)، خیز هر ترکیب دلخواه بارگذاری را محاسبه کنیم.',
    overviewEn:
      'Beam design is often governed by stiffness (serviceability deflection limits) rather than strength alone. Small-slope deflection v(x) satisfies the elastic curve differential equation EI(d²v/dx²) = M(x). Integrating twice gives slope θ(x) = dv/dx and deflection v(x), with constants determined from support boundary conditions (v = 0 at pins/rollers; v = 0 and θ = 0 at fixed walls) and slope/deflection continuity across load zones. For standard load combinations, the Principle of Superposition lets us algebraically sum deflections and slopes from tabulated single-load cases within the linear-elastic range.',
    conventionsFa:
      'قرارداد علامت و یکاها: خیز v به سمت بالا مثبت (+) و به سمت پایین منفی (−) فرض می‌شود که با لنگر مثبت (لبخند ← تقعر رو به بالا v″ > 0) سازگار است. بسیار مراقب یکای صلبیت خمشی EI باشید: اگر بار بر حسب N یا N/m، طول L بر حسب m، E بر حسب Pa (N/m²) و I بر حسب m⁴ جایگذاری شوند، v بر حسب متر (m) به دست می‌آید که با ضرب در 1000 به میلی‌متر (mm) تبدیل می‌شود.',
    conventionsEn:
      'Sign Convention & Units: Upward deflection +v matches positive bending moment +M (concave up, d²v/dx² > 0). Keep EI units strictly consistent: using N, m, E in N/m², and I in m⁴ produces deflection in meters (×1000 for mm). Remember that 1 mm⁴ = 10⁻¹² m⁴.',
    applicationsFa:
      'کنترل خیز مجاز سقف‌های ساختمانی (معمولاً L/360)، بررسی هم‌محوری شفت‌های دقیق یاتاقان‌دار، و طراحی فنرهای تخت و بال هواپیما.',
    applicationsEn:
      'Floor-beam serviceability checks (L/360 limits), rotating machinery shaft alignment at bearings, leaf springs, and aircraft wing bending stiffness.',
    references: 'Beer & Johnston Ch. 9 · Hibbeler Ch. 12 · MIT OCW 2.001 Beam Deflection',
    topics: [
      { fa: 'شرایط مرزی تکیه‌گاه‌ها و شرایط پیوستگی (بازی Boundary)', en: 'Support Boundary & Segment Continuity Conditions' },
      { fa: 'روش انتگرال‌گیری دوگانه از معادله انحنا EIv″ = M(x)', en: 'Double Integration of Moment-Curvature EIv″ = M(x)' },
      { fa: '۸ مهارت کلیدی روش برهم‌نهی و تیرهای دارای سرآویز (Overhang)', en: '8 Superposition Skills & Overhanging Beam Angles' },
    ],
    solvingSteps: [
      {
        titleFa: 'گام ۱: انتخاب روش (انتگرال‌گیری یا جدول برهم‌نهی)',
        titleEn: 'Step 1: Choose Double Integration vs. Superposition',
        detailFa: 'اگر بارگذاری ترکیبی از بارهای متمرکز/گسترده استاندارد است از برهم‌نهی استفاده کنید؛ برای بارهای نامتعارف معادله M(x) را بنویسید.',
        detailEn: 'Use tabulated superposition for standard load combinations, or write piecewise M(x) for direct integration.',
      },
      {
        titleFa: 'گام ۲: اعمال شرایط مرزی و پیوستگی (در روش انتگرال)',
        titleEn: 'Step 2: Enforce Boundary & Continuity Conditions',
        detailFa: 'در تکیه‌گاه مفصل/غلتک v=0، در تکیه‌گاه گیردار v=0 و v′=0، و در مرز بین دو بازه انتگرال v_left = v_right و v′_left = v′_right را قرار دهید.',
        detailEn: 'Set v = 0 at pins/rollers, v = v′ = 0 at fixed walls, and equate slopes and deflections at piecewise zone boundaries.',
      },
      {
        titleFa: 'گام ۳: انتقال دوران صلب در سرآویزها (Overhangs)',
        titleEn: 'Step 3: Project Rigid Rotation onto Cantilevered Overhangs',
        detailFa: 'در تیر با دهانه کنسول (سرآویز)، سرآویز هم مانند تیر طره‌ای خم می‌شود و هم با شیب تکیه‌گاه چرخیده (Δv = θ_B · L_overhang) جابجا می‌شود.',
        detailEn: 'For overhanging segments, add the rigid-body tilt Δv = θ_support · a to the overhang’s own cantilever bending deflection.',
      },
    ],
    pitfalls: [
      {
        mistakeFa: 'فراموش کردن تبدیل mm⁴ به m⁴ هنگام محاسبه EI (خطای 10¹² برابری!).',
        mistakeEn: 'Mixing mm⁴ for I with meters for L (causing a 10¹² magnitude error!).',
        fixFa: 'همواره I را به m⁴ تبدیل کنید (÷ 10¹²) یا واحد پایه کل فرمول را یکپارچه N و mm انتخاب کنید.',
        fixEn: 'Convert I from mm⁴ to m⁴ (multiply by 10⁻¹²) and E from GPa to N/m² (×10⁹) before plugging into PL³/EI.',
      },
      {
        mistakeFa: 'جمع زدن ماکزیمم خیز دو بار مختلف وقتی مکان ماکزیمم آن‌ها یکسان نیست.',
        mistakeEn: 'Adding tabulated δ_max values directly when their peak locations differ along the span.',
        fixFa: 'برهم‌نهی فقط برای جمع کردن خیزهای دو بارگذاری در یک مختصات x یکسان معتبر است!',
        fixEn: 'Only superpose deflections evaluated at the EXACT same coordinate x along the beam.',
      },
    ],
    formulas: [
      {
        labelFa: 'معادله دیفرانسیل خط الاستیک',
        labelEn: 'Elastic Curve Differential Equation',
        eq: 'EI · (d²v / dx²) = M(x)',
        varsFa: 'EI: صلبیت خمشی (N·m²) · v(x): خیز عمودی تیر',
        varsEn: 'EI: flexural rigidity · v(x): transverse beam deflection',
      },
      {
        labelFa: 'خیز ماکزیمم حالت‌های پایه (برهم‌نهی)',
        labelEn: 'Standard Beam Deflection Cases',
        eq: 'δ_ss(P) = PL³/(48EI)  ,  δ_cant(P) = PL³/(3EI)  ,  δ_cant(w) = wL⁴/(8EI)',
        varsFa: 'دوسرمفصل بار وسط · طره‌ای بار انتها · طره‌ای بار گسترده یکنواخت',
        varsEn: 'Simply supported mid-load · cantilever tip load · cantilever UDL',
      },
    ],
  },
  ch11: {
    id: 'ch11',
    code: 'CH 11',
    subtitleFa: 'تحلیل تیرهای نامعین استاتیکی با استفاده از شرایط سازگاری تغییرشکل',
    subtitleEn: 'Statically indeterminate beams solved via deflection compatibility',
    overviewFa:
      'تیرهای طره‌ای دارای تکیه‌گاه اضافی (Propped Cantilever)، تیرهای دو سر گیردار و تیرهای ممتد چنددهانه‌ای دارای عکس‌العمل‌های تکیه‌گاهی بیشتری نسبت به تعداد معادلات تعادل استاتیکی هستند. برای حل آن‌ها، از «روش نیروها (برهم‌نهی سازگار)» استفاده می‌کنیم: یکی یا چند تا از تکیه‌گاه‌های اضافی (Redundants) را موقتاً حذف کرده تا یک سازه پایه معین استاتیکی باقی بماند؛ سپس عکس‌العمل حذف‌شده را مانند یک نیروی مجهول اعمال می‌کنیم و شرط سازگاری هندسی را در محل تکیه‌گاه (خیز کل برابر صفر یا برابر نشست فنر −R/k) می‌نویسیم. پس از یافتن عکس‌العمل اضافی، همه عکس‌العمل‌های دیگر و نمودارهای V و M با استاتیک معمولی به دست می‌آیند.',
    overviewEn:
      'Propped cantilevers, fixed-fixed beams, and multi-span continuous beams possess more unknown reactions than static equilibrium equations. Using the Force Method (Superposition Compatibility), we release the redundant support(s) to obtain a statically determinate primary beam, treat each redundant reaction R as an applied unknown load, and enforce compatibility at the released coordinate (e.g., total deflection δ_load + δ_redundant = 0, or −R/k for an elastic spring support). Once redundant reactions are determined, all remaining reactions and V/M diagrams follow directly from statics.',
    conventionsFa:
      'سازگاری در تکیه‌گاه فنری و نشست: اگر تکیه‌گاه اضافی صلب باشد δ_total = 0 است؛ اگر یک فنر خطی با سختی k (واحد N/m) در زیر تکیه‌گاه باشد، با فشرده شدن فنر به اندازه R_B/k، شرط سازگاری به شکل δ_load(↓) − δ_reaction(↑) = R_B/k نوشته می‌شود (یا با علامت جبری: v_total = −R_B/k).',
    conventionsEn:
      'Rigid vs. Spring Support Compatibility: A rigid roller enforces δ_B = 0. An elastic spring of stiffness k under downward load settles by R_B/k, requiring δ_B,down − δ_B,up = +R_B/k (i.e., upward reaction deflection plus spring compression balances downward load deflection).',
    applicationsFa:
      'تحلیل پل‌های بتنی و فولادی ممتد چنددهانه‌ای، تیرهای سقف با ستون میانی، و شفت‌های چرخان با سه یاتاقان هم‌راستا.',
    applicationsEn:
      'Multi-span continuous highway bridges, floor beams over intermediate columns, and three-bearing rotating shafts.',
    references: 'Beer & Johnston Ch. 9.8 · Hibbeler Ch. 12.6–12.8 · Philpot Ch. 11',
    topics: [
      { fa: 'روش نیروها در تیر طره‌ای با غلتک انتهایی (Propped Cantilever)', en: 'Propped Cantilever Redundant Release Method' },
      { fa: 'تیرهای ممتد روی سه تکیه‌گاه و دو سر گیردار', en: 'Continuous Three-Support & Fixed-Fixed Beams' },
      { fa: 'سازگاری تیرهای متکی بر فنر الاستیک و تکیه‌گاه نشست‌دار', en: 'Beams on Elastic Springs & Support Settlements' },
    ],
    solvingSteps: [
      {
        titleFa: 'گام ۱: تعیین درجه نامعینی و انتخاب عکس‌العمل اضافی',
        titleEn: 'Step 1: Determine Degree of Indeterminacy & Pick Redundant',
        detailFa: 'معمولاً تکیه‌گاه غلتکی انتهایی یا میانی (R_B) را آزاد می‌کنیم تا تیر به یک تیر طره‌ای یا دوسرمفصل ساده تبدیل شود.',
        detailEn: 'Release one roller/pin (or moment) redundant so the primary structure reduces to a familiar determinate cantilever or simple beam.',
      },
      {
        titleFa: 'گام ۲: نوشتن معادله سازگاری برهم‌نهی',
        titleEn: 'Step 2: Write Superposition Compatibility Equation',
        detailFa: 'خیز محل B تحت بارهای خارجی (δ_P) و خیز محل B تحت اثر نیروی مجهول R_B را از جدول تیر پایه بنویسید و در شرط مرزی (۰ یا −R_B/k) قرار دهید.',
        detailEn: 'Compute deflection at B caused separately by external loads and by unknown R_B, then enforce δ_load + δ_R = 0 (or −R_B/k).',
      },
      {
        titleFa: 'گام ۳: یافتن سایر عکس‌العمل‌ها و رسم V و M',
        titleEn: 'Step 3: Solve Remaining Reactions & Plot V, M',
        detailFa: 'با معلوم شدن R_B، معادلات ΣF_y = 0 و ΣM_A = 0 را برای یافتن سایر عکس‌العمل‌ها حل کنید.',
        detailEn: 'Substitute the solved redundant back into equilibrium equations to obtain all remaining reactions and draw final V/M diagrams.',
      },
    ],
    pitfalls: [
      {
        mistakeFa: 'گذاشتن علامت اشتباه برای تغییرشکل فنر در معادله سازگاری.',
        mistakeEn: 'Reversing the sign of spring compression −R/k in the compatibility equation.',
        fixFa: 'اگر فنر زیر تیر است و تیر به سمت پایین خم می‌شود، فنر فشرده شده و نقطه B کمی پایین‌تر از صفر می‌نشیند (v_B = −R_B/k، نه +R_B/k).',
        fixEn: 'A compressed supporting spring lowers the beam slightly below datum: upward reaction deflection + spring compression = downward load deflection.',
      },
    ],
    formulas: [
      {
        labelFa: 'شرط سازگاری در تکیه‌گاه اضافی',
        labelEn: 'Compatibility Condition at Redundant Support',
        eq: 'δ_load + δ_reaction = 0  ,  δ_down - δ_up = R_B / k',
        varsFa: 'خیز کل برابر صفر در تکیه‌گاه صلب، یا برابر نشست فنر R_B / k در تکیه‌گاه فنری',
        varsEn: 'Superposed deflection from loads and redundant equals zero or −R/k',
      },
      {
        labelFa: 'پاسخ کلاسیک تیر طره‌ای غلتک‌دار با بار گسترده',
        labelEn: 'Uniformly Loaded Propped Cantilever',
        eq: 'R_B = (3/8)·w·L  ,  R_A = (5/8)·w·L  ,  M_A = w·L²/8',
        varsFa: 'غلتک انتهایی ۳۷.۵٪ و تکیه‌گاه گیردار ۶۲.۵٪ کل بار را تحمل می‌کند',
        varsEn: 'End roller carries 37.5% of total load; wall moment equals wL²/8',
      },
    ],
  },
  ch12: {
    id: 'ch12',
    code: 'CH 12',
    subtitleFa: 'معادلات تبدیل تنش صفحه‌ای، تنش‌های اصلی، دایره مور و بیشینه تنش برشی سه‌بعدی',
    subtitleEn: 'Plane stress transformation equations, principal stresses, Mohr’s circle, and 3D max shear',
    overviewFa:
      'در یک نقطه تحت تنش صفحه‌ای (σ_x, σ_y, τ_xy در صفحه x-y و σ_z = 0)، مقادیر عددی تنش نرمال و برشی با چرخاندن المان به اندازه زاویه θ تغییر می‌کنند، در حالی که وضعیت فیزیکی تنش در آن نقطه ثابت است. دایره مور (Mohr’s Circle) نمایش هندسی دقیقی از معادلات تبدیل تنش ارائه می‌دهد: هر صفحه واقعی با زاویه θ متناظر با نقطه‌ای به زاویه 2θ روی دایره است. نقاط تقاطع دایره با محور افقی، تنش‌های اصلی (σ₁, σ₂) را در صفحاتی با τ = 0 نشان می‌دهند و بالای/پایین دایره برابر بیشینه تنش برشی داخل صفحه (τ_max,in = R) روی صفحاتی به فاصله 45° از محورهای اصلی است. در تحلیل ایمنی واقعی سه‌بعدی، نباید فراموش کرد که تنش سوم σ₃ = 0 است؛ اگر σ₁ و σ₂ هم‌علامت باشند، بیشینه تنش برشی مطلق (3D) از صفحه خارج شده و برابر (σ_max − σ_min)/2 = max(|σ₁|/2, |σ₂|/2, R) می‌شود!',
    overviewEn:
      'At a point in plane stress (σ_x, σ_y, τ_xy with σ_z = 0), normal and shear stress components vary continuously with element orientation θ. Mohr’s circle provides an exact graphical representation where rotating the physical element by θ rotates the radius on Mohr’s circle by 2θ in the SAME sense. Horizontal-axis intercepts yield principal stresses σ₁ and σ₂ (where shear vanishes), while the top and bottom peaks yield maximum in-plane shear stress R = τ_max,in at 45° from principal planes. Crucially, for 3D failure analysis with σ₃ = 0, when σ₁ and σ₂ share the same sign, the absolute maximum shear stress occurs out-of-plane: τ_max,abs = (σ_max − σ_min)/2.',
    conventionsFa:
      'قرارداد علامت دایره مور و المان تنش: تنش نرمال کششی (+) و فشاری (−) است. اگر روی وجه راست (+x) فلش برش به سمت بالا (+y) باشد، τ_xy مثبت است. در رسم دایره مور (محور قائم +τ به سمت پایین طبق قرارداد بیر-جانستون و فیلپات): نقطه X دارای مختصات (σ_x, −τ_xy) یا در قرارداد τ رو به پایین (σ_x, +τ_xy روی وجه ساعت‌گرد) است که برای چرخش θ در همان جهت چرخش فیزیکی المان، نقطه X را (σ_x, −τ_xy) با محور +τ به سمت بالا می‌گیرند (یا +τ به سمت پایین با (σ_x, +τ_xy) وقتی τ_xy المان را پادساعت‌گرد بچرخاند). مهم‌ترین قانون: زاویه روی دایره 2θ و هم‌جهت با چرخش فیزیکی است.',
    conventionsEn:
      'Mohr’s Circle Sign Convention: Tension is +σ, compression is −σ, and +τ_xy points +y on the +x face (which rotates the +x face counter-clockwise). Plotting X = (σ_x, −τ_xy) and Y = (σ_y, +τ_xy) with +τ upward guarantees that a counter-clockwise element rotation θ corresponds directly to a counter-clockwise 2θ rotation on Mohr’s circle.',
    applicationsFa:
      'پیش‌بینی زاویه شکست برشی در مصالح نرم (45°) و شکست کششی مایل در مصالح ترد تحت پیچش (گچ/چدن)، و بررسی معیارهای تسلیم ترسکا و ون‌میسز.',
    applicationsEn:
      'Predicting 45° helical fracture of brittle shafts in torsion, Luders bands in ductile steel, and evaluating Tresca/von Mises yield criteria.',
    references: 'Beer & Johnston Ch. 7 · Hibbeler Ch. 9 · Philpot Mohr’s Circle Coach',
    topics: [
      { fa: 'قرارداد علامت المان تنش صفحه‌ای (بازی Sign Convention)', en: 'Plane Stress Element Sign Convention' },
      { fa: 'معادلات تبدیل تنش روی صفحه مایل با زاویه θ', en: 'Plane Stress Transformation Equations' },
      { fa: 'تنش‌های اصلی (σ₁, σ₂)، جهت‌های اصلی و بیشینه برش سه‌بعدی', en: 'Principal Stresses & Absolute 3D Max Shear (τ_max,abs)' },
      { fa: 'رسم گام‌به‌گام دایره مور تنش و المان‌های چرخیده', en: 'Mohr’s Circle Construction & Rotated Elements' },
    ],
    solvingSteps: [
      {
        titleFa: 'گام ۱: خواندن دقیق (σ_x, σ_y, τ_xy) با علامت صحیح',
        titleEn: 'Step 1: Read (σ_x, σ_y, τ_xy) with Signs',
        detailFa: 'کشش (+)، فشار (−)؛ برش روی وجه +x به سمت بالا (+τ_xy) و به سمت پایین (−τ_xy) است.',
        detailEn: 'Assign + for tension, − for compression, and check the shear arrow on the +x face (+y upward = +τ_xy).',
      },
      {
        titleFa: 'گام ۲: محاسبه مرکز C و شعاع R دایره مور',
        titleEn: 'Step 2: Compute Center C = σ_avg and Radius R',
        detailFa: 'C = (σ_x + σ_y)/2 و R = √[((σ_x − σ_y)/2)² + τ_xy²].',
        detailEn: 'Evaluate center C = (σ_x + σ_y)/2 and radius R = √[((σ_x − σ_y)/2)² + τ_xy²].',
      },
      {
        titleFa: 'گام ۳: استخراج σ₁, σ₂، زاویه 2θ_p و چک کردن سه‌بعدی (σ₃=0)',
        titleEn: 'Step 3: Extract Principal Stresses & Check 3D τ_max,abs',
        detailFa: 'σ₁ = C+R و σ₂ = C−R (با σ_avg در صفحه بیشینه برش داخل صفحه). اگر σ₁ و σ₂ هم‌علامت باشند، σ₃=0 بزرگ‌ترین دایره مور سه‌بعدی را می‌سازد و τ_max,abs = |σ₁|/2 یا |σ₂|/2 می‌شود.',
        detailEn: 'Compute σ₁,₂ = C ± R and θ_p from 2θ_p. Always check σ₃ = 0: if σ₁ and σ₂ have the same sign, τ_max,abs = max(|σ₁|, |σ₂|)/2 > R.',
      },
    ],
    pitfalls: [
      {
        mistakeFa: 'فراموش کردن تنش نرمال σ_avg روی صفحات بیشینه تنش برشی (تصور اینکه برش ماکزیمم بدون تنش نرمال است!).',
        mistakeEn: 'Forgetting that σ_avg acts simultaneously on the planes of maximum in-plane shear stress.',
        fixFa: 'روی صفحه تنش‌های اصلی τ = 0 است، اما روی صفحه بیشینه برش داخل صفحه (θ_s = θ_p ± 45°)، تنش نرمال برابر σ_avg = (σ_x + σ_y)/2 وجود دارد!',
        fixEn: 'Always draw σ_avg on the rotated maximum-shear element unless C = 0 (pure shear).',
      },
      {
        mistakeFa: 'نصف نکردن زاویه 2θ هنگام کشیدن المان واقعی یا چرخش در جهت معکوس.',
        mistakeEn: 'Rotating the physical stress element by 2θ instead of θ.',
        fixFa: 'زوایای روی دایره مور همواره دو برابر زوایای فیزیکی هستند (θ_phys = 2θ_Mohr / 2).',
        fixEn: 'Always divide angles measured on Mohr’s circle by 2 before sketching the physical element.',
      },
    ],
    formulas: [
      {
        labelFa: 'مرکز و شعاع دایره مور و تنش‌های اصلی',
        labelEn: 'Mohr’s Circle & Principal Stresses',
        eq: 'σ_avg = (σ_x + σ_y)/2  ,  R = √[((σ_x - σ_y)/2)² + τ_xy²]  ,  σ₁,₂ = σ_avg ± R',
        varsFa: 'tan(2θ_p) = 2τ_xy / (σ_x − σ_y) · τ_max,in = R',
        varsEn: 'tan(2θ_p) = 2τ_xy / (σ_x − σ_y) · τ_max,in = R',
      },
      {
        labelFa: 'بیشینه تنش برشی مطلق سه‌بعدی (σ₃ = 0)',
        labelEn: 'Absolute Maximum Shear Stress (3D)',
        eq: 'τ_max,abs = (σ_max - σ_min) / 2',
        varsFa: 'از مجموعه {σ₁, σ₂, 0} · اگر هم‌علامت باشند: τ_max,abs = max(|σ₁|, |σ₂|) / 2 > R',
        varsEn: 'From {σ₁, σ₂, 0} · If σ₁ & σ₂ share sign: τ_max,abs = max(|σ₁|, |σ₂|)/2 > R',
      },
    ],
  },
  ch13: {
    id: 'ch13',
    code: 'CH 13',
    subtitleFa: 'تبدیلات کرنش صفحه‌ای، دایره مور کرنش، گل‌سنگ کرنش‌سنج (Rosette) و قانون هوک تعمیم‌یافته',
    subtitleEn: 'Plane strain transformations, strain rosettes, and generalized Hooke’s law',
    overviewFa:
      'چون تنش را نمی‌توان مستقیماً روی بدنه یک سازه اندازه گرفت، مهندسان با نصب کرنش‌سنج‌های مقاومتی سه‌گانه (Strain Gage Rosettes با آرایش ۴۵° مستطیلی یا ۶۰° دلتا) کرنش‌های خطی ε_a, ε_b, ε_c را در سه زاویه اندازه‌گیری می‌کنند. با روابط تبدیل کرنش صفحه‌ای، مؤلفه کرنش برشی γ_xy محاسبه و سپس با دایره مور کرنش (که محور قائم آن γ/2 است!) کرنش‌های اصلی ε₁, ε₂ و بیشینه کرنش برشی داخل صفحه γ_max = 2R به دست می‌آید. در نهایت با قانون هوک تعمیم‌یافته برای تنش صفحه‌ای (σ_z = 0)، تنش‌های واقعی از روی کرنش‌ها استخراج می‌شوند—ضمن توجه به اینکه کرنش عمود بر سطح آزاد (ε_z) معمولاً به دلیل اثر پواسون صفر نیست!',
    overviewEn:
      'Because internal stresses cannot be measured directly, engineers bond 3-element electrical strain rosettes (0°–45°–90° rectangular or 0°–60°–120° delta) onto structural surfaces to record ε_a, ε_b, ε_c. Strain transformation formulas convert these three normal readings into (ε_x, ε_y, γ_xy). Mohr’s circle for strain plots (ε, −γ/2) using half the engineering shear strain γ/2 on the vertical axis, yielding principal strains ε₁, ε₂ and max in-plane shear γ_max = 2R. Generalized biaxial Hooke’s law then converts measured strains back into principal stresses (remembering that in plane stress σ_z = 0, out-of-plane strain ε_z is generally non-zero due to Poisson’s effect).',
    conventionsFa:
      'فرمول‌های استاندارد گل‌سنگ (Rosette): برای گل‌سنگ مستطیلی (0°, 45°, 90°): ε_x = ε_a، ε_y = ε_c و γ_xy = 2ε_b − (ε_a + ε_c). برای گل‌سنگ دلتا (0°, 60°, 120°): ε_x = ε_a، ε_y = (2ε_b + 2ε_c − ε_a)/3 و γ_xy = (2/√3)·(ε_b − ε_c). در محاسبه تنش برشی از γ_xy، تقسیم بر ۲ نکنید: τ_xy = G·γ_xy.',
    conventionsEn:
      'Standard Rosette Equations: Rectangular (0°/45°/90°): ε_x = ε_a, ε_y = ε_c, γ_xy = 2ε_b − (ε_a + ε_c). Delta (0°/60°/120°): ε_x = ε_a, ε_y = (2ε_b + 2ε_c − ε_a)/3, γ_xy = (2/√3)(ε_b − ε_c). Use full γ_xy in τ_xy = G·γ_xy.',
    applicationsFa:
      'آزمایش میدانی بدنه هواپیما و پره‌های توربین، سنجش ایمنی مخازن تحت فشار در حال کار، و تست جاده‌ای شاسی خودروها با دیتالاگرهای کرنش‌سنج.',
    applicationsEn:
      'Aircraft wing flight-load testing, operating pressure vessel strain monitoring, and automotive chassis durability testing.',
    references: 'Beer & Johnston Ch. 7.7–7.9 · Hibbeler Ch. 10 · MechanicsMap Strain Rosettes',
    topics: [
      { fa: 'معادلات تبدیل کرنش و دایره مور کرنش (محور γ/2)', en: 'Plane Strain Transformation & Mohr’s Circle (γ/2 axis)' },
      { fa: 'تحلیل گل‌سنگ‌های ۴۵° مستطیلی و ۶۰° مثلثی (Rosettes)', en: '45° Rectangular & 60° Delta Strain Gage Rosettes' },
      { fa: 'قانون هوک تعمیم‌یافته دو‌بعدی و استخراج تنش‌های اصلی', en: 'Generalized 2D Hooke’s Law & Principal Stress Recovery' },
    ],
    solvingSteps: [
      {
        titleFa: 'گام ۱: تبدیل قرائت‌های گل‌سنگ (ε_a, ε_b, ε_c) به (ε_x, ε_y, γ_xy)',
        titleEn: 'Step 1: Convert Rosette Readings to (ε_x, ε_y, γ_xy)',
        detailFa: 'بسته به آرایش 45° یا 60° گل‌سنگ، ابتدا محور x را هم‌راستای کرنش‌سنج اول (a) گرفته و γ_xy را با یکای με بیابید.',
        detailEn: 'Align x with gage a and compute ε_x, ε_y, and γ_xy (in με) using the 45° or 60° rosette equation.',
      },
      {
        titleFa: 'گام ۲: رسم دایره مور کرنش برای یافتن ε₁, ε₂ و γ_max',
        titleEn: 'Step 2: Apply Mohr’s Circle for Strain',
        detailFa: 'مرکز C = (ε_x + ε_y)/2 و شعاع R = √[((ε_x − ε_y)/2)² + (γ_xy/2)²] است؛ توجه کنید γ_max,in = 2R.',
        detailEn: 'Calculate C = (ε_x + ε_y)/2 and R using γ_xy/2, giving ε₁,₂ = C ± R and γ_max,in = 2R.',
      },
      {
        titleFa: 'گام ۳: تبدیل کرنش‌های اصلی به تنش‌های اصلی',
        titleEn: 'Step 3: Recover Stresses via Generalized Hooke’s Law',
        detailFa: 'برای حالت تنش صفحه‌ای، مقادیر ε₁ و ε₂ را (با تبدیل με به ×10⁻⁶) در σ₁ = [E/(1−ν²)](ε₁ + ν·ε₂) بگذارید.',
        detailEn: 'Convert με to m/m (×10⁻⁶) and substitute into σ₁ = [E/(1 − ν²)](ε₁ + ν·ε₂).',
      },
    ],
    pitfalls: [
      {
        mistakeFa: 'فراموش کردن تقسیم γ_xy بر ۲ در فرمول شعاع دایره مور کرنش.',
        mistakeEn: 'Forgetting to divide γ_xy by 2 in Mohr’s circle radius formula for strain.',
        fixFa: 'در فرمول دایره مور کرنش، جای τ_xy را همواره (γ_xy / 2) می‌گیرد؛ در نتیجه γ_max,in = 2R است نه R.',
        fixEn: 'Always substitute γ_xy / 2 in the strain radius formula, and remember γ_max,in = 2R.',
      },
      {
        mistakeFa: 'محاسبه σ_x = E·ε_x در حالت بارگذاری دومحوره بدون لحاظ کردن اثر پواسون ν·ε_y.',
        mistakeEn: 'Using uniaxial σ_x = E·ε_x instead of biaxial Hooke’s law when ε_y ≠ 0.',
        fixFa: 'در تنش صفحه‌ای دومحوره باید حتماً از σ_x = [E/(1−ν²)](ε_x + ν·ε_y) استفاده شود.',
        fixEn: 'In biaxial stress states, axial strain is coupled to transverse strain via σ_x = [E/(1 − ν²)](ε_x + ν·ε_y).',
      },
    ],
    formulas: [
      {
        labelFa: 'کرنش‌های اصلی و بیشینه کرنش برشی',
        labelEn: 'Principal Strains & Max In-Plane Shear',
        eq: 'ε₁,₂ = (ε_x + ε_y)/2 ± √[((ε_x - ε_y)/2)² + (γ_xy/2)²]  ,  γ_max,in = 2R',
        varsFa: 'محور عمودی دایره مور کرنش برابر γ_xy/2 است',
        varsEn: 'Vertical coordinate on Mohr’s strain circle is γ_xy/2',
      },
      {
        labelFa: 'گل‌سنگ ۴۵° و ۶۰° دلتا و هوک دومحوره',
        labelEn: '45° / 60° Rosettes & Biaxial Hooke’s Law',
        eq: 'γ_xy(45°) = 2ε_b - (ε_a + ε_c)  ,  σ_x = [E/(1 - ν²)](ε_x + ν·ε_y)',
        varsFa: 'در گل‌سنگ ۶۰°: ε_y = (2ε_b + 2ε_c − ε_a)/3 و γ_xy = (2/√3)(ε_b − ε_c)',
        varsEn: 'For 60° delta: ε_y = (2ε_b + 2ε_c − ε_a)/3, γ_xy = (2/√3)(ε_b − ε_c)',
      },
    ],
  },
  ch14: {
    id: 'ch14',
    code: 'CH 14',
    subtitleFa: 'تحلیل تنش در مخازن استوانه‌ای و کروی جدارنازک و تنش در درز جوش مارپیچی',
    subtitleEn: 'Spherical & cylindrical thin-walled pressure vessels and helical weld seams',
    overviewFa:
      'هنگامی که نسبت شعاع داخلی به ضخامت دیواره در یک مخزن تحت فشار برابر r/t ≥ 10 باشد، مخزن «جدارنازک» (Thin-Walled) محسوب می‌شود و می‌توان توزیع تنش غشایی در ضخامت را یکنواخت فرض کرد. با برش طولی و عرضی مخزن استوانه‌ای تحت فشار داخلی پیمانه‌ای p، نشان داده می‌شود که تنش حلقوی یا محیطی (σ_hoop = pr/t) دقیقاً دو برابر تنش طولی یا محوری (σ_axial = pr/2t) است—به همین دلیل ترک‌های ترکیدگی لوله‌ها معمولاً در راستای طولی شکل می‌گیرند. در مخزن کروی به دلیل تقارن کامل، تنش در تمام جهات مماسی برابر pr/(2t) است. نکته بسیار حیاتی برای امتحان و طراحی: چون σ₁ = pr/t و σ₂ = pr/(2t) هر دو کششی و هم‌علامت هستند و σ₃ ≈ 0 در سطح بیرونی، بیشینه تنش برشی داخل صفحه فقط pr/(4t) است، اما بیشینه تنش برشی مطلق (سه‌بعدی در ضخامت دیواره) برابر σ₁/2 = pr/(2t) خواهد بود!',
    overviewEn:
      'Pressure vessels with inner-radius-to-thickness ratio r/t ≥ 10 qualify as thin-walled, meaning membrane stresses remain uniform across wall thickness t. Equilibrium of cylindrical cuts proves that hoop (circumferential) stress σ₁ = pr/t is twice the longitudinal (axial) stress σ₂ = pr/(2t)—explaining why pressurized pipes split longitudinally. Spherical vessels carry uniform membrane stress σ = pr/(2t) in all tangent directions. A critical 3D stress distinction: because σ₁ and σ₂ are both tensile while outer surface σ₃ = 0, maximum IN-PLANE shear stress is only pr/(4t), whereas ABSOLUTE maximum shear stress (on 45° planes through the wall thickness) is twice as large: τ_max,abs = σ₁/2 = pr/(2t)!',
    conventionsFa:
      'شرایط اعتبار و فشار پیمانه‌ای: در روابط مخازن، p فشار داخلی پیمانه‌ای (Gage Pressure، اختلاف فشار داخل و محیط بیرون) و r شعاع داخلی است (اگر قطر D داده شده، σ_hoop = pD/(2t)). شرط r/t ≥ 10 (یا D/t ≥ 20) باید چک شود. روی یک درز جوش مارپیچی با زاویه α نسبت به محور، تنش‌های عمود بر درز و موازی درز مستقیماً از تبدیل تنش فصل ۱۲ بین σ_hoop و σ_axial حساب می‌شوند.',
    conventionsEn:
      'Gauge Pressure & Helical Welds: Always use gage internal pressure p (inner minus outer pressure) and inner radius r = D_i/2, checking r/t ≥ 10. For helical weld seams angled along the cylinder, compute normal stress σ_n and shear stress τ_nt across the weld using Ch. 12 stress transformation from (σ_hoop, σ_axial, τ=0).',
    applicationsFa:
      'مخازن ذخیره گاز LPG و کپسول‌های اکسیژن، بدنه تحت فشار کابین هواپیماها، راکتورهای شیمیایی، دیگ‌های بخار و خطوط لوله انتقال نفت و گاز.',
    applicationsEn:
      'Compressed gas cylinders, pressurized aircraft fuselages, boiler drums, petrochemical reactors, and subsea oil/gas pipelines.',
    references: 'Beer & Johnston Ch. 8.1 · Hibbeler Ch. 8.1 · MIT OCW 2.001 Pressure Vessels',
    topics: [
      { fa: 'تنش محیطی (حلقوی) و طولی در مخازن استوانه‌ای جدارنازک', en: 'Hoop (Circumferential) & Longitudinal Cylindrical Stress' },
      { fa: 'تنش یکنواخت غشایی در مخازن کروی و مقایسه با استوانه', en: 'Spherical Membrane Stress & Cylinder Comparison' },
      { fa: 'تفاوت کلیدی $\\tau_{\\max,\\text{in}} = pr/(4t)$ با $\\tau_{\\max,\\text{abs}} = pr/(2t)$', en: 'In-Plane Shear $pr/(4t)$ vs. Absolute 3D Shear $pr/(2t)$' },
      { fa: 'تنش عمودی و برشی روی درز جوش مارپیچی (Helical\u00A0Weld)', en: 'Normal & Shear Stress on Helical Weld Seams' },
    ],
    solvingSteps: [
      {
        titleFa: 'گام ۱: کنترل شرط جدارنازک (r / t ≥ 10)',
        titleEn: 'Step 1: Verify Thin-Wall Criterion (r / t ≥ 10)',
        detailFa: 'ابتدا نسبت شعاع داخلی به ضخامت (r/t) را بسنجید تا معتبر بودن فرض تنش یکنواخت تایید شود.',
        detailEn: 'Check r/t ≥ 10 (or D_i/t ≥ 20) to justify uniform membrane stress equations.',
      },
      {
        titleFa: 'گام ۲: محاسبه تنش‌های اصلی σ₁ و σ₂',
        titleEn: 'Step 2: Evaluate Principal Membrane Stresses',
        detailFa: 'در استوانه: σ₁ = pr/t (حلقوی) و σ₂ = pr/(2t) (طولی). در کره: σ₁ = σ₂ = pr/(2t).',
        detailEn: 'For cylinders: σ_hoop = pr/t, σ_axial = pr/(2t). For spheres: σ₁ = σ₂ = pr/(2t).',
      },
      {
        titleFa: 'گام ۳: تبدیل تنش درز جوش یا تعیین τ_max,abs و کرنش دیواره',
        titleEn: 'Step 3: Check Helical Seam, 3D Max Shear, or Wall Strains',
        detailFa: 'بیشینه برش مطلق در سطح بیرونی (σ₃ = 0) برابر σ₁/2 = pr/(2t) است. برای کرنش محیطی، قانون هوک دومحوره ε_h = (σ_h − ν·σ_a)/E = (pr/Et)(1 − ν/2) را به کار ببرید.',
        detailEn: 'Compute absolute max shear τ_max,abs = σ₁/2 = pr/(2t), or apply biaxial Hooke’s law ε_hoop = (pr/Et)(1 − ν/2) to match strain gages.',
      },
    ],
    pitfalls: [
      {
        mistakeFa: 'گزارش بیشینه برش داخل صفحه pr/(4t) به عنوان بیشینه تنش برشی کل مخزن استوانه‌ای!',
        mistakeEn: 'Reporting in-plane shear pr/(4t) as the overall maximum shear stress in a cylinder.',
        fixFa: 'در مخزن استوانه‌ای σ₁ = pr/t و σ₂ = pr/(2t) هر دو مثبت‌اند؛ با لحاظ σ₃ = 0، دایره مور سه‌بعدی بزرگ‌تر بین 0 و pr/t قرار دارد پس τ_max,abs = pr/(2t) است!',
        fixEn: 'Because outer surface σ₃ = 0 lies outside [pr/(2t), pr/t], the largest 3D Mohr circle gives τ_max,abs = pr/(2t) (or pr/(4t) for a sphere).',
      },
      {
        mistakeFa: 'استفاده از r = قطر (D) به جای شعاع داخلی، یا فراموش کردن اثر پواسون در کرنش محیطی.',
        mistakeEn: 'Plugging diameter D instead of radius r into pr/t, or omitting ν in hoop strain.',
        fixFa: 'همیشه r = D_i/2 قرار دهید و کرنش محیطی را از ε_hoop = (σ_hoop − ν·σ_axial)/E به دست آورید.',
        fixEn: 'Use r = D_i/2 and biaxial strain ε_hoop = (σ_hoop − ν·σ_axial)/E.',
      },
    ],
    formulas: [
      {
        labelFa: 'تنش در مخازن استوانه‌ای و کروی (r/t ≥ 10)',
        labelEn: 'Cylindrical & Spherical Vessel Stresses',
        eq: 'σ_hoop = (p · r) / t  ,  σ_axial = σ_sphere = (p · r) / (2t)',
        varsFa: 'p: فشار داخلی پیمانه‌ای · r: شعاع داخلی · t: ضخامت دیواره',
        varsEn: 'p: internal gage pressure · r: inner radius · t: wall thickness',
      },
      {
        labelFa: 'بیشینه تنش برشی مطلق (۳بعدی) و کرنش محیطی',
        labelEn: 'Absolute Max Shear & Hoop Strain',
        eq: 'τ_max,abs = (p · r) / (2t)  ,  ε_hoop = (p · r / (E · t)) · (1 - ν / 2)',
        varsFa: 'توجه: برش داخل صفحه استوانه pr/(4t) اما برش مطلق ۳بعدی pr/(2t) است',
        varsEn: 'Note: in-plane cylinder shear is pr/(4t), absolute 3D max shear is pr/(2t)',
      },
    ],
  },
  ch15: {
    id: 'ch15',
    code: 'CH 15',
    subtitleFa: 'برهم‌نهی تنش‌های محوری، خمشی دو‌محوره، پیچشی و برش عرضی در سازه‌های سه‌بعدی',
    subtitleEn: 'Superposition of axial, biaxial bending, torsion, and transverse shear in 3D members',
    overviewFa:
      'این فصل تمام ابزارهای کتاب را در یک روش‌شناسی چهارمرحله‌ای منسجم برای تحلیل سازه‌های واقعی سه‌بعدی ترکیب می‌کند: اعضای реальی به ندرت فقط تحت یک بار ساده قرار دارند و هم‌زمان نیروی محوری (N)، نیروی برشی عرضی (V_y, V_z)، لنگر خمشی دو‌محوره (M_y, M_z) و گشتاور پیچشی (T) را تحمل می‌کنند. بر اساس اصل برهم‌نهی الاستیک، تنش‌های نرمال هم‌جهت با محور عضو (P/A و ±My/I و ±Mz/I) با هم جمع جبری می‌شوند و تنش‌های برشی روی سطح مقطع (Tρ/J و VQ/It) نیز با در نظر گرفتن جهت برداری آن‌ها جمع می‌شوند. یک المان سطحی در نقطه بحرانی K تشکیل داده و سپس با دایره مور (فصل ۱۲) تنش‌های اصلی σ₁, σ₂ و τ_max را استخراج می‌کنیم.',
    overviewEn:
      'Chapter 15 unifies the entire mechanics curriculum into a disciplined 4-step workflow for real 3D structures carrying simultaneous axial force (N), biaxial transverse shear (V_y, V_z), biaxial bending moments (M_y, M_z), and torque (T). Assuming linear elasticity and small deformations, normal stress components along the longitudinal axis superpose algebraically (N/A ± M_y·z/I_y ± M_z·y/I_z), while shear stress vectors on the cross-section plane superpose vectorially (Tρ/J + VQ/It). After assembling the stress element at critical point K, Mohr’s circle extracts principal stresses σ₁, σ₂ and τ_max for design verification.',
    conventionsFa:
      'قانون نقاط بحرانی در تیرها و شفت‌ها: در شفت دایره‌ای تحت خمش، برش و پیچش، بیشینه تنش خمشی (Mc/I) در دورترین نقاط بالا و پایین رخ می‌دهد (جایی که VQ/It صفر است)، در حالی که VQ/It در تار خنثی بیشینه است (جایی که Mc/I صفر است) و پیچش Tr/J در تمام محیط ثابت است! بنابراین باید نقاط متعدد روی محیط (معمولاً بالا/پایین در مقابل محور خنثی) را بررسی کرد.',
    conventionsEn:
      'Critical Point Inspection Rule: On a beam/shaft cross-section, bending stress Mc/I peaks at the extreme top/bottom fibers (where transverse shear VQ/It = 0), while VQ/It peaks at the Neutral Axis (where Mc/I = 0) and torsion Tρ/J is uniform around the outer perimeter. Always inspect candidate critical points where stress combinations peak.',
    applicationsFa:
      'تحلیل شفت‌های گیربکس دارای چرخ‌دنده (ترکیب پیچش و خمش دومحوره)، بازوهای لوله‌ای تابلوهای راهنمایی بزرگراه تحت باد (Up Periscope)، تیرهای بال‌پهن تحت بار مایل، و پایه‌های بیلبورد.',
    applicationsEn:
      'Gear-loaded power transmission shafts, cantilevered highway sign structures under wind, crane booms, and spatial 3D pipe hangers ("Up Periscope").',
    references: 'Beer & Johnston Ch. 8.2–8.4 · Hibbeler Ch. 8.2 · MIT OCW 2.001 Combined Loading',
    topics: [
      { fa: 'تحلیل شفت‌های تحت بار محوری، پیچش و خمش همزمان', en: 'Combined Axial, Torsion & Bending in Shafts' },
      { fa: 'برهم‌نهی جهت‌دار تنش برشی پیچشی و عرضی (Tr/J ± VQ/It)', en: 'Vectorial Combination of Torsional & Transverse Shear' },
      { fa: 'خمش دو‌محوره و سازه‌های فضایی سه‌بعدی (Up Periscope)', en: 'Biaxial Bending & 3D Pipe/Frame Analysis' },
    ],
    solvingSteps: [
      {
        titleFa: 'گام ۱: برش در مقطع بحرانی و یافتن ۶ عکس‌العمل داخلی (N, V_y, V_z, T, M_y, M_z)',
        titleEn: 'Step 1: Cut at Critical Section & Find Internal Resultants',
        detailFa: 'در پای ستون یا تکیه‌گاه، FBD سه‌بعدی بکشید و هر دو نیروی برشی، نیروی محوری، گشتاور پیچشی و هر دو لنگر خمشی را محاسبه کنید.',
        detailEn: 'Pass a section cut at the critical location (often fixed base or gear hub) and resolve N, V_y, V_z, T, M_y, and M_z.',
      },
      {
        titleFa: 'گام ۲: انتخاب نقطه K و محاسبه تک‌تک مؤلفه‌های تنش با جهت فیزیکی',
        titleEn: 'Step 2: Evaluate & Sketch Stress Components at Point K',
        detailFa: 'برای هر بارگذاری در نقطه K نوع تنش (کششی/فشاری یا جهت پیکان برش) را با تحلیل فیزیکی (نه حدس علامت) مشخص کنید.',
        detailEn: 'Determine whether each bending/axial load causes tension or compression at K, and draw the physical arrow direction of Tr/J and VQ/It.',
      },
      {
        titleFa: 'گام ۳: جمع جبری/برداری در المان سطحی و دایره مور',
        titleEn: 'Step 3: Superpose Element & Solve Mohr’s Circle',
        detailFa: 'تنش‌های نرمال هم‌راستا و برشی‌های هم‌جهت (جمع اگر هم‌سو، تفریق اگر خلاف‌سو) را ترکیب کرده و روی المان صفحه‌ای با σ_y = 0 دایره مور را برای σ₁, σ₂, τ_max حل کنید.',
        detailEn: 'Add collinear normal stresses and add/subtract parallel shear arrows to form the plane-stress element, then apply Mohr’s circle.',
      },
    ],
    pitfalls: [
      {
        mistakeFa: 'جمع زدن جبری VQ/It با Tr/J بدون بررسی هم‌جهت یا خلاف‌جهت بودن پیکان برش در دو سمت مقطع!',
        mistakeEn: 'Blindly adding Tr/J + VQ/It without checking shear vector directions on opposite sides of the shaft.',
        fixFa: 'روی یک سمت شفت پیچش و برش عرضی هم‌جهت‌اند (جمع می‌شوند) و روی سمت مقابل خلاف‌جهت‌اند (کم می‌شوند)؛ همواره سمتی را انتخاب کنید که هم‌افزایی رخ می‌دهد.',
        fixEn: 'On one side of the neutral axis torsional and transverse shear point in the same direction (add), while on the opposite side they oppose (subtract).',
      },
      {
        mistakeFa: 'جمع زدن دو لنگر خمشی M_y و M_z با هم قبل از لحاظ کردن I_y و I_z در مقاطع نامتقارن.',
        mistakeEn: 'Taking √(M_y² + M_z²) for a non-circular section where I_y ≠ I_z.',
        fixFa: 'تبدیل M_total = √(M_y² + M_z²) فقط برای مقاطع دایره‌ای (I_y = I_z) مجاز است؛ در مقاطع مستطیلی و بال‌پهن حتماً با σ = ±M_z·y/I_z ± M_y·z/I_y جداگانه حساب کنید.',
        fixEn: 'Resultant moment √(M_y² + M_z²) only works when I_y = I_z (circles/squares); otherwise compute each axis separately.',
      },
    ],
    formulas: [
      {
        labelFa: 'اصل برهم‌نهی تنش‌های نرمال و برشی',
        labelEn: '3D Combined Stress Superposition',
        eq: 'σ_x = (N/A) ± (M_y·z)/I_y ± (M_z·y)/I_z  ,  τ_xy = (Tρ)/J ± (VQ)/(It)',
        varsFa: 'علامت هر جمله بر اساس کشش/فشار و جهت فیزیکی برش در نقطه K تعیین می‌شود',
        varsEn: 'Determine signs from physical tension/compression and shear arrow sense at point K',
      },
      {
        labelFa: 'تنش‌های اصلی از المان تنش تک‌محوره-برشی (σ_y = 0)',
        labelEn: 'Principal Stresses on Surface Element',
        eq: 'σ₁,₂ = (σ_x / 2) ± √[(σ_x / 2)² + τ_xy²]  ,  τ_max = √[(σ_x / 2)² + τ_xy²]',
        varsFa: 'نکته: در نقاط آزاد سطح بیرونی عضو معمولاً σ_y = 0 است',
        varsEn: 'On an unloaded free outer surface, transverse normal stress σ_y = 0',
      },
    ],
  },
  ch16: {
    id: 'ch16',
    code: 'CH 16',
    subtitleFa: 'ضمائم هندسه مقاطع: بازی‌های مرکز سطح، ممان اینرسی و دایره مور ممان اینرسی',
    subtitleEn: 'Geometric appendices: centroids, moments of inertia, and Mohr’s circle for inertia',
    overviewFa:
      'محاسبه دقیق مرکز سطح (Centroid) و ممان اینرسی سطح (Area Moment of Inertia) پیش‌نیاز تمام تحلیل‌های خمش (فصل ۸)، برش عرضی (فصل ۹)، خیز تیر (فصل ۱۰) و بارگذاری ترکیبی (فصل ۱۵) است. مرکز سطح مقطع مرکب با تقسیم شکل به قطعات استاندارد (مستطیل، مثلث، دایره و حفره‌ها با مساحت منفی) به دست می‌آید. ممان اینرسی I_x = ∫y² dA مقاومت هندسی مقطع را در برابر خمش حول محور x می‌سنجد و با قضیه محورهای موازی I = Σ(Ī + A·d²) به محور مرکزسطحی منتقل می‌شود. در مقاطع نامتقارن (مانند نبشی L-شکل یا ناودانی Z)، حاصل‌ضرب اینرسی I_xy = ∫xy dA غیرصفر است و با دایره مور ممان اینرسی، محورهای اصلی با ممان اینرسی ماکزیمم (I₁) و مینیمم (I₂) پیدا می‌شوند.',
    overviewEn:
      'Accurate section properties—centroids and area moments of inertia—underpin every bending, shear, deflection, and combined loading calculation. Composite centroids combine simple sub-shapes (rectangles, triangles, circles, treating holes as negative areas). Moment of inertia I_x = ∫y² dA quantifies flexural geometric stiffness about the x-axis via the parallel-axis theorem I = Σ(Ī + A·d²). For asymmetric profiles (such as L-angles or Z-channels), product of inertia I_xy = ∫xy dA is non-zero, so Mohr’s circle for moments of inertia identifies the principal bending axes (I₁, I₂) where I_xy′ = 0.',
    conventionsFa:
      'قوانین تقارن و حاصل‌ضرب اینرسی: هرگاه مقطع حداقل یک محور تقارن داشته باشد، حاصل‌ضرب اینرسی حول محورهای مرکزسطحی موازی و عمود بر آن محور تقارن دقیقاً صفر است (I_xy = 0)؛ اما توجه کنید که برای یک مستطیل تنها، در قضیه محورهای موازی I_xy = Ī_xy + A·x_d·y_d می‌تواند غیرصفر باشد حتی اگر Ī_xy = 0 باشد! علامت x_d و y_d در فرمول I_xy با دقت باید حفظ شود.',
    conventionsEn:
      'Symmetry & Product of Inertia Rules: If a section has at least one axis of symmetry, centroidal I_xy = 0 along that axis and its perpendicular axis. However, in the parallel-axis theorem I_xy = Σ(Ī_xy,i + A_i·d_xi·d_yi), keep exact signed offsets d_xi = (x̃_i − x̄) and d_yi = (ỹ_i − ȳ), because negative quadrants create negative A·d_x·d_y terms.',
    applicationsFa:
      'تولید جداول استاندارد پروفیل‌های فولادی (IPE، W، C، L)، تحلیل کمانش ستون‌ها حول محور ضعیف (I_min = I₂)، و بهینه‌سازی وزن تیرهای مرکب هوافضایی.',
    applicationsEn:
      'Generating structural steel tables (W, C, L shapes), determining minimum inertia I₂ for column buckling, and lightweight composite spar sizing.',
    references: 'Beer & Johnston Appendix A · Hibbeler Appendix A · Philpot Centroid & Inertia Games',
    topics: [
      { fa: 'مرکز سطح مقاطع مرکب و حفره‌ها (بازی Centroid)', en: 'Centroids of Composite Shapes & Cutouts' },
      { fa: 'قضیه محورهای موازی برای I_x و I_y (بازی Inertia)', en: 'Parallel-Axis Theorem for I_x and I_y' },
      { fa: 'حاصل‌ضرب اینرسی (I_xy) و دایره مور ممان اینرسی (I₁, I₂)', en: 'Product of Inertia & Mohr’s Circle for Principal Axes' },
    ],
    solvingSteps: [
      {
        titleFa: 'گام ۱: جدول‌سازی اجزای هندسی (A_i, x̃_i, ỹ_i)',
        titleEn: 'Step 1: Tabulate Sub-Shape Areas & Centroids',
        detailFa: 'مختصات مبدا را انتخاب کرده و در یک جدول منظم، مساحت و مختصات مرکز هر مستطیل/سوراخ را بنویسید.',
        detailEn: 'Pick a clear origin corner and tabulate A_i, x̃_i, and ỹ_i (with negative A_i for cutouts/holes).',
      },
      {
        titleFa: 'گام ۲: یافتن (x̄, ȳ) و محاسبه I_x, I_y, I_xy',
        titleEn: 'Step 2: Compute (x̄, ȳ) and Apply Parallel-Axis Theorem',
        detailFa: 'پس از محاسبه (x̄, ȳ)، فواصل انتقال d_x و d_y را برای هر جزء یافته و I_x, I_y و I_xy را جمع ببندید.',
        detailEn: 'Evaluate x̄, ȳ, then sum (Ī + A·d²) for I_x and I_y, plus signed (Ī_xy + A·d_x·d_y) for I_xy.',
      },
      {
        titleFa: 'گام ۳: یافتن محورهای اصلی (I₁, I₂, θ_p) با دایره مور',
        titleEn: 'Step 3: Solve Principal Axes via Mohr’s Circle of Inertia',
        detailFa: 'با جایگزینی (I_x, I_y, I_xy) مشابه (σ_x, σ_y, τ_xy)، مرکز و شعاع دایره مور اینرسی و زاویه محور قوی/ضعیف θ_p را به دست آورید.',
        detailEn: 'Treat (I_x, I_y, I_xy) identically to plane stress to extract I₁, I₂, and principal axis orientation θ_p.',
      },
    ],
    pitfalls: [
      {
        mistakeFa: 'چشم‌پوشی از علامت منفی d_x و d_y هنگام محاسبه حاصل‌ضرب اینرسی I_xy.',
        mistakeEn: 'Ignoring the algebraic signs of d_x and d_y when computing product of inertia I_xy.',
        fixFa: 'در I_x و I_y فواصل d به توان ۲ می‌رسند پس علامت بی‌اثر است؛ اما در A·d_x·d_y حتماً علامت (x̃_i − x̄) و (ỹ_i − ȳ) را نگه دارید.',
        fixEn: 'While d² erases signs in I_x and I_y, the product term A·(x̃_i − x̄)·(ỹ_i − ȳ) is sign-sensitive.',
      },
      {
        mistakeFa: 'استفاده از محور پایین شکل به عنوان محور اینرسی، بدون انتقال به مرکز سطح مقطع کل.',
        mistakeEn: 'Reporting I about the bottom baseline instead of shifting to the composite centroidal axis.',
        fixFa: 'تنش خمشی My/I همواره نیازمند ممان اینرسی حول محور مرکزسطحی کل (Centroidal N.A.) است.',
        fixEn: 'Flexural stress σ = −My/I always requires I computed about the composite CENTROIDAL axis.',
      },
    ],
    formulas: [
      {
        labelFa: 'مختصات مرکز سطح و ممان اینرسی مرکب',
        labelEn: 'Composite Centroid & Moments of Inertia',
        eq: 'ȳ = Σ(ỹ_i · A_i) / ΣA_i  ,  I_x = Σ(Ī_xi + A_i · d_yi²)',
        varsFa: 'd_yi = ỹ_i − ȳ · برای سوراخ‌ها A_i منفی وارد می‌شود',
        varsEn: 'd_yi = ỹ_i − ȳ · use negative A_i for holes/cutouts',
      },
      {
        labelFa: 'ممان‌های اینرسی اصلی و دایره مور اینرسی',
        labelEn: 'Principal Moments of Inertia',
        eq: 'I_1,2 = (I_x + I_y)/2 ± √[((I_x - I_y)/2)² + I_xy²]',
        varsFa: 'I_xy = Σ(Ī_xy,i + A_i·d_xi·d_yi) · tan(2θ_p) = -2I_xy / (I_x − I_y)',
        varsEn: 'I_xy: product of inertia · tan(2θ_p) = -2I_xy / (I_x − I_y)',
      },
    ],
  },
};
