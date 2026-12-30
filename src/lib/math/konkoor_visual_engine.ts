/**
 * Pure DOM-Free Mathematical Animation & 3D Projection Engine
 * for Iranian Civil Engineering Master's Entrance Exam (کنکور ارشد عمران · کد ۱۲۶۴)
 *
 * Powers the 16 interactive Manim-style visual proofs across:
 *   1. Vectors & 3D Analytic Geometry (بردارها و هندسهٔ فضایی)
 *   2. Calculus I (ریاضی عمومی ۱: حد، مشتق، اکسترمم، انتگرال و تیلور)
 *   3. Calculus II (ریاضی عمومی ۲: گرادیان، لاگرانژ، ژاکوبین، گرین و گاوس)
 *   4. ODE & Engineering Math (معادلات دیفرانسیل، مختلط، مانده‌ها، فوریه و PDE)
 */

export type KonkoorMathCategoryId =
  | 'vectors_3d'
  | 'calc1'
  | 'calc2'
  | 'ode_eng';

export type KonkoorVisualSceneId =
  | 'vec_dot_projection'
  | 'vec_cross_area'
  | 'vec_triple_box'
  | 'vec_plane_distance'
  | 'calc1_limit_tangent'
  | 'calc1_extrema_inflection'
  | 'calc1_riemann_ftc'
  | 'calc1_taylor_series'
  | 'calc2_gradient_directional'
  | 'calc2_lagrange_extrema'
  | 'calc2_jacobian_polar'
  | 'calc2_green_gauss'
  | 'ode_slope_field'
  | 'ode_damping_modes'
  | 'eng_complex_euler'
  | 'eng_fourier_pde';

export interface SceneParamSpec {
  key: 'p1' | 'p2';
  labelFa: string;
  labelEn: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  unit?: string;
}

export interface KonkoorVisualSceneSpec {
  id: KonkoorVisualSceneId;
  order: number;
  category: KonkoorMathCategoryId;
  badgeFa: string;
  badgeEn: string;
  titleFa: string;
  titleEn: string;
  formulaLatex: string;
  memoryHookFa: string;
  memoryHookEn: string;
  examTipFa: string;
  examTipEn: string;
  lessonId: string;
  lessonCode: string;
  examWeightFa: string;
  examWeightEn: string;
  params: SceneParamSpec[];
}

export interface KonkoorMathPillarMeta {
  id: KonkoorMathCategoryId;
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  subtitleEn: string;
  testShareFa: string;
  testShareEn: string;
  accentHex: string;
}

export const KONKOOR_MATH_PILLARS: KonkoorMathPillarMeta[] = [
  {
    id: 'vectors_3d',
    titleFa: 'بردارها و هندسهٔ سه‌بعدی',
    titleEn: 'Vectors & 3D Geometry',
    subtitleFa: 'ضرب داخلی، خارجی، حجم متوازی‌السطوح، هم‌صفحه‌بودن و فاصله تا صفحه',
    subtitleEn: 'Dot & cross products, parallelepiped volume, coplanarity & plane distance',
    testShareFa: 'پایهٔ تست‌های ریاضی ۲ و استاتیک',
    testShareEn: 'Core of Calculus II & Statics',
    accentHex: '#38BDF8',
  },
  {
    id: 'calc1',
    titleFa: 'ریاضی عمومی ۱',
    titleEn: 'Calculus I',
    subtitleFa: 'حد و هوپیتال، خط مماس، اکسترمم، جمع ریمان و بسط تیلور/مکلورن',
    subtitleEn: 'Limits, tangent slope, extrema, Riemann sums & Taylor/Maclaurin series',
    testShareFa: 'حدود ۶ تا ۸ تست کنکور ارشد',
    testShareEn: '6–8 exam questions',
    accentHex: '#34D399',
  },
  {
    id: 'calc2',
    titleFa: 'ریاضی عمومی ۲',
    titleEn: 'Calculus II',
    subtitleFa: 'گرادیان و مشتق جهتی، ضرایب لاگرانژ، ژاکوبین قطبی، گرین و گاوس',
    subtitleEn: 'Gradient, directional derivative, Lagrange, Jacobian, Green & Gauss',
    testShareFa: 'حدود ۷ تا ۹ تست کنکور ارشد',
    testShareEn: '7–9 exam questions',
    accentHex: '#F472B6',
  },
  {
    id: 'ode_eng',
    titleFa: 'معادلات دیفرانسیل و ریاضی مهندسی',
    titleEn: 'ODE & Engineering Math',
    subtitleFa: 'میدان شیب، رژیم‌های میرایی، فرمول اویلر، قضیهٔ مانده‌ها، فوریه و PDE',
    subtitleEn: 'Slope fields, damping regimes, Euler/Residues, Fourier & Heat/Wave PDE',
    testShareFa: 'حدود ۱۳ تا ۱۵ تست کنکور ارشد',
    testShareEn: '13–15 exam questions',
    accentHex: '#FBBF24',
  },
];

/** Exact fac12 course IDs belonging to the Civil Master's Entrance Exam syllabus */
export const KONKOOR_ARSHAD_MATH_IDS: readonly string[] = [
  'f12_a3',
  'f12_b1', 'f12_b2', 'f12_b3', 'f12_b4', 'f12_b5',
  'f12_c1', 'f12_c2', 'f12_c3', 'f12_c4', 'f12_c5',
  'f12_e1', 'f12_e2', 'f12_e3', 'f12_e4', 'f12_e5', 'f12_e6',
  'f12_f1', 'f12_f2', 'f12_f3', 'f12_f4', 'f12_f5', 'f12_f6',
] as const;

export const KONKOOR_ARSHAD_MATH_SET = new Set<string>(KONKOOR_ARSHAD_MATH_IDS);

export const KONKOOR_VISUAL_SCENES: KonkoorVisualSceneSpec[] = [
  // ===================== 1. VECTORS & 3D GEOMETRY =====================
  {
    id: 'vec_dot_projection',
    order: 1,
    category: 'vectors_3d',
    badgeFa: '۰۱ · ضرب داخلی و تصویر',
    badgeEn: '01 · Dot Product & Projection',
    titleFa: 'ضرب داخلی و سایهٔ عمودی بردار',
    titleEn: 'Dot Product & Orthogonal Projection',
    formulaLatex: '\\vec{a}\\cdot\\vec{b} = |\\vec{a}||\\vec{b}|\\cos\\theta,\\quad \\operatorname{proj}_{\\vec{a}}\\vec{b} = \\frac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}|}',
    memoryHookFa: 'ضرب داخلی یعنی «طول a ضربدر سایهٔ b روی a»؛ در زاویهٔ ۹۰° سایه صفر و در زاویهٔ باز منفی می‌شود.',
    memoryHookEn: 'Dot product = |a| × signed shadow of b onto a; zero at 90° and negative when obtuse.',
    examTipFa: 'نکتهٔ کنکور: برای تست تعامد دو بردار یا یافتن زاویهٔ دو خط/صفحه، فوراً شرط a·b = 0 را چک کن.',
    examTipEn: 'Exam tip: Check a·b = 0 immediately for perpendicularity or line/plane angle problems.',
    lessonId: 'f12_a3',
    lessonCode: 'A3',
    examWeightFa: 'پرتکرار در هندسهٔ تحلیلی و ریاضی ۲',
    examWeightEn: 'High-frequency in 3D geometry & Calc II',
    params: [
      { key: 'p1', labelFa: 'زاویهٔ θ', labelEn: 'Angle θ', min: 0, max: 180, step: 1, defaultValue: 38, unit: '°' },
      { key: 'p2', labelFa: 'اندازهٔ بردار |b|', labelEn: 'Magnitude |b|', min: 1.5, max: 4.5, step: 0.1, defaultValue: 3.0 },
    ],
  },
  {
    id: 'vec_cross_area',
    order: 2,
    category: 'vectors_3d',
    badgeFa: '۰۲ · ضرب خارجی سه‌بعدی',
    badgeEn: '02 · 3D Cross Product',
    titleFa: 'ضرب خارجی، مساحت متوازی‌الاضلاع و قانون دست راست',
    titleEn: 'Cross Product = Area & Right-Hand Normal',
    formulaLatex: '|\\vec{a}\\times\\vec{b}| = |\\vec{a}||\\vec{b}|\\sin\\theta,\\quad \\Delta_{\\triangle} = \\tfrac{1}{2}|\\vec{a}\\times\\vec{b}|',
    memoryHookFa: 'طول بردار a×b دقیقاً مساحت متوازی‌الاضلاع است و جهت آن بر هر دو بردار عمود می‌ایستد (مثلث نصف آن است).',
    memoryHookEn: 'Its length equals the parallelogram area and its arrow stands at 90° to both vectors.',
    examTipFa: 'نکتهٔ کنکور: بردار عمود بر صفحهٔ شامل سه نقطهٔ A,B,C همان AB×AC است و برای مساحت مثلث یادت نرود ÷۲ کنی!',
    examTipEn: 'Exam tip: Normal to plane(A,B,C) is AB×AC; divide by 2 for triangle area!',
    lessonId: 'f12_a3',
    lessonCode: 'A3',
    examWeightFa: 'کلیدی در معادلهٔ صفحه و انتگرال سطح',
    examWeightEn: 'Essential for planes & surface integrals',
    params: [
      { key: 'p1', labelFa: 'زاویهٔ θ بین بردارها', labelEn: 'Angle θ', min: 5, max: 175, step: 1, defaultValue: 68, unit: '°' },
      { key: 'p2', labelFa: 'زاویهٔ چرخش دید ۳بعدی', labelEn: '3D Orbit Yaw', min: -55, max: 55, step: 1, defaultValue: 18, unit: '°' },
    ],
  },
  {
    id: 'vec_triple_box',
    order: 3,
    category: 'vectors_3d',
    badgeFa: '۰۳ · ضرب مختلط و حجم',
    badgeEn: '03 · Scalar Triple & Coplanarity',
    titleFa: 'حجم متوازی‌السطوح، چهاروجهی و شرط هم‌صفحه‌بودن',
    titleEn: 'Parallelepiped Volume & Coplanar Collapse',
    formulaLatex: 'V = |[\\vec{a}\\;\\vec{b}\\;\\vec{c}]| = |\\vec{a}\\cdot(\\vec{b}\\times\\vec{c})| = 0 \\iff \\text{هم‌صفحه}',
    memoryHookFa: 'حجم جعبه = مساحت کف (|a×b|) ضربدر ارتفاع h؛ لحظه‌ای که h صفر شود جعبه تخت شده و سه بردار هم‌صفحه می‌شوند.',
    memoryHookEn: 'Box volume = base area × height h; when h reaches 0, the box flattens and all vectors are coplanar.',
    examTipFa: 'نکتهٔ کنکور: برای ۴ نقطهٔ هم‌صفحه دترمینان سه‌بردار AB, AC, AD را صفر بگذار؛ حجم چهاروجهی = ۱/۶ دترمینان است.',
    examTipEn: 'Exam tip: Four points are coplanar iff det[AB, AC, AD] = 0; tetrahedron volume is 1/6 of the box.',
    lessonId: 'f12_c1',
    lessonCode: 'C1',
    examWeightFa: 'تست کلاسیک و سریع ریاضی عمومی ۲',
    examWeightEn: 'Classic quick-solve Calc II question',
    params: [
      { key: 'p1', labelFa: 'ارتفاع بردار c (h)', labelEn: 'Height h', min: 0, max: 2.6, step: 0.05, defaultValue: 1.9 },
      { key: 'p2', labelFa: 'زاویهٔ دید ۳بعدی', labelEn: '3D Orbit', min: -45, max: 45, step: 1, defaultValue: 14, unit: '°' },
    ],
  },
  {
    id: 'vec_plane_distance',
    order: 4,
    category: 'vectors_3d',
    badgeFa: '۰۴ · صفحه و فاصله در فضا',
    badgeEn: '04 · Plane & Point Distance',
    titleFa: 'معادلهٔ صفحه، بردار نرمال و فاصلهٔ عمودی نقطه تا صفحه',
    titleEn: 'Plane Equation & Perpendicular Distance',
    formulaLatex: 'D = \\frac{|ax_1 + by_1 + cz_1 - d|}{\\sqrt{a^2 + b^2 + c^2}}',
    memoryHookFa: 'ضرایب x,y,z در معادلهٔ صفحه همان بردار عمود n=(a,b,c) هستند؛ فاصلهٔ نقطه دقیقاً طول خط عمود هم‌راستا با n است.',
    memoryHookEn: 'Coefficients (a,b,c) form the normal vector n; distance D is the perpendicular drop along unit normal n̂.',
    examTipFa: 'نکتهٔ کنکور: برای زاویهٔ خط و صفحه حواست باشد sin φ = |b·n|/(|b||n|) است نه cos φ! (تلهٔ همیشگی طراحان)',
    examTipEn: 'Exam tip: Angle between line & plane uses sin φ = |b·n|/(|b||n|), NOT cos φ!',
    lessonId: 'f12_c1',
    lessonCode: 'C1',
    examWeightFa: 'پرتکرار در تست‌های صفحه و خط متنافر',
    examWeightEn: 'Frequent in 3D plane & skew-line problems',
    params: [
      { key: 'p1', labelFa: 'فاصلهٔ نقطه P از صفحه (D)', labelEn: 'Distance D', min: 0.2, max: 3.8, step: 0.1, defaultValue: 2.4 },
      { key: 'p2', labelFa: 'چرخش محور فضا', labelEn: '3D Orbit', min: -40, max: 40, step: 1, defaultValue: 12, unit: '°' },
    ],
  },

  // ===================== 2. CALCULUS I (ریاضی عمومی ۱) =====================
  {
    id: 'calc1_limit_tangent',
    order: 5,
    category: 'calc1',
    badgeFa: '۰۵ · حد و مشتق',
    badgeEn: '05 · Limits & Tangent Slope',
    titleFa: 'همگرایی خط قاطع به خط مماس و تعریف مشتق',
    titleEn: 'Secant-to-Tangent Convergence & Derivative',
    formulaLatex: "f'(x_0) = \\lim_{\\Delta x\\to 0}\\frac{f(x_0+\\Delta x)-f(x_0)}{\\Delta x}",
    memoryHookFa: 'با کوچک‌شدن Δx، نقطهٔ Q روی منحنی به P می‌لغزد و شیب قاطع روی شیب دقیق مماس قفل می‌شود (در تیر: V = dM/dx).',
    memoryHookEn: 'As Δx shrinks to zero, Q slides into P and the secant locks onto the exact tangent slope.',
    examTipFa: 'نکتهٔ کنکور: در حدهای ابهام 0/0 قبل از هوپیتال، ببین آیا عبارت دقیقاً تعریف مشتق در x₀ است (حل در ۵ ثانیه!).',
    examTipEn: 'Exam tip: Before using L’Hôpital on 0/0 limits, spot if it is directly a derivative definition at x₀.',
    lessonId: 'f12_b2',
    lessonCode: 'B2',
    examWeightFa: '۲ تا ۳ تست مستقیم حد و مشتق',
    examWeightEn: '2–3 direct limit & derivative questions',
    params: [
      { key: 'p1', labelFa: 'گام Δx (نزدیک به ۰)', labelEn: 'Step Δx', min: 0.04, max: 2.4, step: 0.04, defaultValue: 1.4 },
      { key: 'p2', labelFa: 'نقطهٔ تماس x₀', labelEn: 'Point x₀', min: -1.6, max: 1.6, step: 0.1, defaultValue: -0.4 },
    ],
  },
  {
    id: 'calc1_extrema_inflection',
    order: 6,
    category: 'calc1',
    badgeFa: '۰۶ · اکسترمم و عطف',
    badgeEn: '06 · Extrema & Inflection',
    titleFa: 'آینهٔ هم‌زمان تابع f(x)، مشتق اول و نقطهٔ عطف',
    titleEn: 'Synchronized f(x), f′(x) & Inflection Cursor',
    formulaLatex: "f'(x)=0 \\Rightarrow \\text{بحرانی},\\quad f''(x)=0 \\text{ با تغییر علامت} \\Rightarrow \\text{عطف}",
    memoryHookFa: 'هرجا منحنی مشتق اول محور x را قطع کند، روی تابع اصلی دقیقاً قله یا دره داریم؛ قلهٔ مشتق اول = نقطهٔ عطف!',
    memoryHookEn: 'Zero crossings of f′ pinpoint peaks/valleys of f; an extremum of f′ is an inflection point of f.',
    examTipFa: 'نکتهٔ کنکور: در تست‌های «تعداد نقاط بحرانی»، نقاط مشتق‌ناپذیر داخل دامنه (گوشه‌دار / مماس قائم) را از قلم نینداز!',
    examTipEn: 'Exam tip: Critical points include points where f′ does not exist (cusps/corners), not only f′=0!',
    lessonId: 'f12_b3',
    lessonCode: 'B3',
    examWeightFa: '۱ تا ۲ تست کاربرد مشتق و رسم نمودار',
    examWeightEn: '1–2 derivative applications questions',
    params: [
      { key: 'p1', labelFa: 'مکان نشانگر x', labelEn: 'Cursor x', min: -2.2, max: 2.2, step: 0.05, defaultValue: -1.0 },
      { key: 'p2', labelFa: 'ضریب قوس a', labelEn: 'Curve scale a', min: 0.6, max: 1.5, step: 0.05, defaultValue: 1.0 },
    ],
  },
  {
    id: 'calc1_riemann_ftc',
    order: 7,
    category: 'calc1',
    badgeFa: '۰۷ · انتگرال و ریمان',
    badgeEn: '07 · Riemann Sum & FTC',
    titleFa: 'جمع ریمان، انتگرال معین و قضیهٔ بنیادی حسابان',
    titleEn: 'Riemann Rectangles Converging to Exact Area',
    formulaLatex: '\\int_a^b f(x)\\,dx = \\lim_{n\\to\\infty}\\sum_{i=1}^{n} f(x_i^*)\\Delta x',
    memoryHookFa: 'هرچه تعداد مستطیل‌ها (n) بیشتر شود، پلکان‌های خطا آب می‌شوند و مجموع مساحت دقیقاً روی انتگرال قفل می‌شود.',
    memoryHookEn: 'Increasing n melts away staircase error until the sum locks onto the exact integral area.',
    examTipFa: 'نکتهٔ کنکور: در تست مشتق انتگرال (لایب‌نیتس): d/dx ∫_{u(x)}^{v(x)} f(t)dt = f(v)·v′ − f(u)·u′ — مشتق کران یادت نرود!',
    examTipEn: 'Exam tip: Leibniz rule: d/dx ∫_{u(x)}^{v(x)} f(t)dt = f(v)v′ − f(u)u′.',
    lessonId: 'f12_b5',
    lessonCode: 'B5',
    examWeightFa: '۲ تا ۳ تست انتگرال، مساحت و حجم دوران',
    examWeightEn: '2–3 integral, area & volume questions',
    params: [
      { key: 'p1', labelFa: 'تعداد مستطیل‌ها (n)', labelEn: 'Partitions n', min: 2, max: 36, step: 1, defaultValue: 8 },
      { key: 'p2', labelFa: 'کران بالایی b', labelEn: 'Upper limit b', min: 1.0, max: 3.1, step: 0.05, defaultValue: 2.6 },
    ],
  },
  {
    id: 'calc1_taylor_series',
    order: 8,
    category: 'calc1',
    badgeFa: '۰۸ · بسط تیلور و مکلورن',
    badgeEn: '08 · Taylor & Maclaurin Series',
    titleFa: 'هم‌ارزی‌های تیلور و مکلورن (اسلحهٔ طلایی حد کنکور)',
    titleEn: 'Taylor Polynomials Hugging sin(x)',
    formulaLatex: '\\sin x = x - \\frac{x^3}{3!} + \\frac{x^5}{5!} - \\frac{x^7}{7!} + \\cdots',
    memoryHookFa: 'هر جملهٔ جدید تیلور، چندجمله‌ای را از مبدأ به دو طرف به منحنی واقعی می‌چسباند؛ برای همین نزدیک صفر هم‌ارز دقیق است.',
    memoryHookEn: 'Each extra Taylor term hugs sin(x) further outward from x = 0, explaining exact small-x asymptotics.',
    examTipFa: 'نکتهٔ کنکور: برای حدهای کسری مثل (sin x − x)/x³ اصلاً هوپیتال نگیر! با sin x ≈ x − x³/6 جواب −1/6 در ۲ ثانیه درمی‌آید.',
    examTipEn: 'Exam tip: Replace sin x ≈ x − x³/6 in 0/0 limits to solve (sin x − x)/x³ = −1/6 in 2 seconds.',
    lessonId: 'f12_b1',
    lessonCode: 'B1',
    examWeightFa: 'سریع‌ترین تکنیک تست‌های حد و سری کنکور',
    examWeightEn: 'Fastest shortcut for limits & series',
    params: [
      { key: 'p1', labelFa: 'تعداد جمله‌های تیلور (K)', labelEn: 'Terms K', min: 1, max: 6, step: 1, defaultValue: 3 },
      { key: 'p2', labelFa: 'نقطهٔ بررسی خطا x', labelEn: 'Probe x', min: 0.2, max: 3.2, step: 0.1, defaultValue: 1.8 },
    ],
  },

  // ===================== 3. CALCULUS II (ریاضی عمومی ۲) =====================
  {
    id: 'calc2_gradient_directional',
    order: 9,
    category: 'calc2',
    badgeFa: '۰۹ · گرادیان و مشتق جهتی',
    badgeEn: '09 · Gradient & Directional Deriv.',
    titleFa: 'عمودبودن گرادیان بر خطوط تراز و بیشترین نرخ افزایش',
    titleEn: 'Gradient Orthogonality & Directional Slope',
    formulaLatex: 'D_{\\hat{u}}f = \\nabla f \\cdot \\hat{u} = |\\nabla f|\\cos\\phi',
    memoryHookFa: 'گرادیان ∇f همیشه عمود بر خط تراز است؛ حرکت هم‌جهت با ∇f بیشترین صعود، و حرکت روی خط تراز (φ=۹۰°) نرخ صفر دارد.',
    memoryHookEn: '∇f always points normal to level contours; moving along ∇f maximizes climb, while 90° along the contour gives zero change.',
    examTipFa: 'نکتهٔ کنکور: پیش از ضرب داخلی در تست مشتق جهتی، حتماً بردار جهت v را به طولش تقسیم کن تا یکه (û) شود!',
    examTipEn: 'Exam tip: Always normalize direction vector v into unit vector û = v/|v| before computing ∇f·û!',
    lessonId: 'f12_c2',
    lessonCode: 'C2',
    examWeightFa: 'تقریباً هر سال ۱ تست قطعی در ارشد عمران',
    examWeightEn: 'Nearly 1 guaranteed exam question every year',
    params: [
      { key: 'p1', labelFa: 'زاویهٔ بردار جهت φ', labelEn: 'Direction angle φ', min: 0, max: 360, step: 2, defaultValue: 32, unit: '°' },
      { key: 'p2', labelFa: 'شعاع تراز r', labelEn: 'Contour radius r', min: 0.7, max: 2.0, step: 0.1, defaultValue: 1.3 },
    ],
  },
  {
    id: 'calc2_lagrange_extrema',
    order: 10,
    category: 'calc2',
    badgeFa: '۱۰ · ضرایب لاگرانژ',
    badgeEn: '10 · Lagrange Multipliers',
    titleFa: 'بهینه‌سازی مقید: لحظهٔ هم‌راستایی ∇f و ∇g در نقطهٔ مماس',
    titleEn: 'Constrained Optimization: ∇f = λ∇g Tangency',
    formulaLatex: '\\nabla f(x,y) = \\lambda \\nabla g(x,y),\\quad g(x,y) = c',
    memoryHookFa: 'تا وقتی خط تراز تابع هدف منحنی قید را قطع می‌کند می‌توانیم بهتر شویم؛ در نقطهٔ بهینه، دو منحنی دقیقاً مماس و گرادیان‌ها هم‌خط می‌شوند.',
    memoryHookEn: 'At the constrained optimum, the level curve kisses the constraint tangentially so ∇f and ∇g align collinearly.',
    examTipFa: 'نکتهٔ کنکور: برای بیشینهٔ ax+by روی دایرهٔ x²+y²=R² بدون حل دستگاه، با نامساوی کوشی-شوارتز جواب فوری R√(a²+b²) است!',
    examTipEn: 'Exam tip: Max of ax+by on x²+y²=R² is instantly R√(a²+b²) by Cauchy–Schwarz!',
    lessonId: 'f12_c3',
    lessonCode: 'C3',
    examWeightFa: '۱ تست پرتکرار اکسترمم مقید',
    examWeightEn: 'High-yield constrained extrema question',
    params: [
      { key: 'p1', labelFa: 'مکان نقطه روی قید (α)', labelEn: 'Constraint angle α', min: 0, max: 360, step: 2, defaultValue: 36, unit: '°' },
      { key: 'p2', labelFa: 'شیب تابع هدف (θ₀)', labelEn: 'Objective angle θ₀', min: 15, max: 75, step: 1, defaultValue: 36, unit: '°' },
    ],
  },
  {
    id: 'calc2_jacobian_polar',
    order: 11,
    category: 'calc2',
    badgeFa: '۱۱ · ژاکوبین و انتگرال دوگانه',
    badgeEn: '11 · Jacobian & Polar Mapping',
    titleFa: 'چرا در مختصات قطبی عامل r ظاهر می‌شود؟ (نگاشت ژاکوبین)',
    titleEn: 'Why dx dy = r dr dθ? Live Jacobian Morph',
    formulaLatex: '\\iint_R f(x,y)\\,dx\\,dy = \\iint_D f(r\\cos\\theta,r\\sin\\theta)\\,\\underbrace{r}_{|\\det J|}\\,dr\\,d\\theta',
    memoryHookFa: 'یک مستطیل کوچک dr×dθ هرچه از مبدأ دورتر شود (r بزرگ‌تر)، کمان r·dθ کشیده‌تر می‌شود؛ پس مساحت واقعی دقیقاً r برابر می‌شود.',
    memoryHookEn: 'A tiny dr×dθ rectangle stretches circumferentially by r as it moves outward, multiplying area by |det J| = r.',
    examTipFa: 'نکتهٔ کنکور: در تغییر متغیر u=x+y, v=x−y، دترمینان ژاکوبین ∂(x,y)/∂(u,v) برابر ۱ تقسیم بر ∂(u,v)/∂(x,y) است!',
    examTipEn: 'Exam tip: Compute ∂(u,v)/∂(x,y) directly and invert it to get |∂(x,y)/∂(u,v)| quickly.',
    lessonId: 'f12_c4',
    lessonCode: 'C4',
    examWeightFa: '۲ تست انتگرال دوگانه و تغییر ترتیب/متغیر',
    examWeightEn: '2 double-integral & change-of-variables questions',
    params: [
      { key: 'p1', labelFa: 'پیشرفت نگاشت (t)', labelEn: 'Morph progress t', min: 0, max: 1, step: 0.02, defaultValue: 0.85 },
      { key: 'p2', labelFa: 'شعاع بیرونی R', labelEn: 'Outer radius R', min: 1.2, max: 3.0, step: 0.1, defaultValue: 2.2 },
    ],
  },
  {
    id: 'calc2_green_gauss',
    order: 12,
    category: 'calc2',
    badgeFa: '۱۲ · گرین، استوکس و گاوس',
    badgeEn: '12 · Green, Stokes & Gauss',
    titleFa: 'قضیهٔ گرین و دیورژانس گاوس: تبدیل انتگرال خط به سطح',
    titleEn: 'Green’s Theorem: Interior Micro-Curl = Boundary Loop',
    formulaLatex: '\\oint_C (P\\,dx + Q\\,dy) = \\iint_D \\left(\\frac{\\partial Q}{\\partial x} - \\frac{\\partial P}{\\partial y}\\right)dA',
    memoryHookFa: 'چرخش سلول‌های مجاور در مرزهای مشترک یکدیگر را خنثی می‌کنند و فقط گردش روی مرز بیرونی C باقی می‌ماند!',
    memoryHookEn: 'Adjacent interior micro-loops cancel along shared edges, leaving only the net circulation around outer boundary C.',
    examTipFa: 'نکتهٔ کنکور: اگر Q_x − P_y = 0 (میدان پایستار) و ناحیه همبند ساده باشد، انتگرال روی هر مسیر بسته دقیقاً صفر است!',
    examTipEn: 'Exam tip: If Q_x − P_y = 0 on a simply connected domain, every closed-loop line integral is zero.',
    lessonId: 'f12_c5',
    lessonCode: 'C5',
    examWeightFa: '۲ تست پرتکرار انتگرال خط، سطح، گرین و گاوس',
    examWeightEn: '2 high-yield vector-calculus questions',
    params: [
      { key: 'p1', labelFa: 'شدت چرخش میدان (ω)', labelEn: 'Vorticity ω', min: -2.0, max: 2.0, step: 0.1, defaultValue: 1.2 },
      { key: 'p2', labelFa: 'تعداد سلول‌های شبکه', labelEn: 'Grid cells N', min: 2, max: 4, step: 1, defaultValue: 3 },
    ],
  },

  // ===================== 4. ODE & ENGINEERING MATH =====================
  {
    id: 'ode_slope_field',
    order: 13,
    category: 'ode_eng',
    badgeFa: '۱۳ · میدان شیب ODE',
    badgeEn: '13 · 1st-Order ODE Slope Field',
    titleFa: 'میدان شیب معادلهٔ دیفرانسیل مرتبهٔ اول و منحنی جواب',
    titleEn: 'Slope Field & Exponential Equilibrium Trajectory',
    formulaLatex: "\\frac{dy}{dx} + k\\,y = q \\implies y(x) = \\frac{q}{k} + \\left(y_0 - \\frac{q}{k}\\right)e^{-kx}",
    memoryHookFa: 'هر پیکان کوچک در صفحه، شیب دقیق dy/dx را نشان می‌دهد؛ منحنی جواب مثل قایقی است که دقیقاً هم‌جهت با پیکان‌ها سر می‌خورد.',
    memoryHookEn: 'Each arrow paints the exact local slope dy/dx; the solution curve rides the arrows smoothly to equilibrium.',
    examTipFa: 'نکتهٔ کنکور: در معادلهٔ خطی y′+P(x)y=Q(x) عامل انتگرال‌ساز μ(x)=e^{∫Pdx} است و برای برنولی تغییر متغیر u=y^{1−n} معجزه می‌کند.',
    examTipEn: 'Exam tip: Integrating factor is μ = exp(∫P dx); Bernoulli collapses to linear via u = y^{1−n}.',
    lessonId: 'f12_e1',
    lessonCode: 'E1',
    examWeightFa: '۲ تا ۳ تست ODE مرتبهٔ اول',
    examWeightEn: '2–3 first-order ODE questions',
    params: [
      { key: 'p1', labelFa: 'شرایط اولیه y₀', labelEn: 'Initial y₀', min: -1.5, max: 4.5, step: 0.1, defaultValue: 3.8 },
      { key: 'p2', labelFa: 'نرخ میرایی k', labelEn: 'Decay rate k', min: 0.3, max: 1.8, step: 0.1, defaultValue: 0.8 },
    ],
  },
  {
    id: 'ode_damping_modes',
    order: 14,
    category: 'ode_eng',
    badgeFa: '۱۴ · ODE مرتبهٔ دوم و ریشه‌ها',
    badgeEn: '14 · 2nd-Order ODE & s-Plane',
    titleFa: 'ریشه‌های معادلهٔ مشخصه در صفحهٔ s و سه رژیم میرایی',
    titleEn: 'Characteristic Roots in s-Plane vs. Time Response',
    formulaLatex: "r^2 + 2\\zeta\\omega_n r + \\omega_n^2 = 0,\\quad r = -\\zeta\\omega_n \\pm \\omega_n\\sqrt{\\zeta^2-1}",
    memoryHookFa: 'تا وقتی ζ<1 دو ریشه مزدوج مختلط هستند و جواب نوسانی-میرا است؛ در ζ=1 ریشهٔ مضاعف (بحرانی) و در ζ>1 دو ریشهٔ حقیقی بدون نوسان داریم.',
    memoryHookEn: 'For ζ<1 complex roots oscillate inside an exponential envelope; at ζ=1 roots merge (critical); for ζ>1 two real roots decay monotonically.',
    examTipFa: 'نکتهٔ کنکور: در معادلهٔ کوشی-اویلر x²y″+axy′+by=0 معادلهٔ مشخصه r(r−1)+ar+b=0 است نه r²+ar+b=0! (مهم‌ترین تلهٔ کنکور)',
    examTipEn: 'Exam tip: Cauchy–Euler x²y″+axy′+by=0 has indicial equation r(r−1)+ar+b=0, NOT r²+ar+b=0!',
    lessonId: 'f12_e2',
    lessonCode: 'E2',
    examWeightFa: '۳ تا ۴ تست ODE مرتبهٔ دوم، لاپلاس و دینامیک',
    examWeightEn: '3–4 second-order ODE & Laplace questions',
    params: [
      { key: 'p1', labelFa: 'نسبت میرایی ζ', labelEn: 'Damping ratio ζ', min: 0.05, max: 1.8, step: 0.05, defaultValue: 0.25 },
      { key: 'p2', labelFa: 'فرکانس طبیعی ωₙ', labelEn: 'Natural freq ωₙ', min: 1.0, max: 3.5, step: 0.1, defaultValue: 2.2 },
    ],
  },
  {
    id: 'eng_complex_euler',
    order: 15,
    category: 'ode_eng',
    badgeFa: '۱۵ · مختلط و قضیهٔ مانده‌ها',
    badgeEn: '15 · Complex Euler & Residues',
    titleFa: 'چرخش اویلر در صفحهٔ مختلط و قضیهٔ مانده‌های کوشی',
    titleEn: 'Euler Phasor & Cauchy Residue Contour Trap',
    formulaLatex: 'e^{i\\theta}=\\cos\\theta+i\\sin\\theta,\\qquad \\oint_C f(z)\\,dz = 2\\pi i\\sum_{z_k \\in C}\\operatorname{Res}(f, z_k)',
    memoryHookFa: 'تا وقتی قطب z₀ بیرون مسیر بسته است، انتگرال دقیقاً صفر است؛ لحظه‌ای که دایرهٔ انتگرال‌گیری قطب را دربر بگیرد جواب به 2πi·Res می‌پرد!',
    memoryHookEn: 'While a pole sits outside contour C, the integral is 0; the instant C encloses the pole, the value jumps to 2πi·Res.',
    examTipFa: 'نکتهٔ کنکور: برای قطب سادهٔ f(z)=P(z)/Q(z) سریع‌ترین فرمول مانده Res = P(z₀)/Q′(z₀) است؛ فقط قطب‌های داخل مسیر C را بشمار!',
    examTipEn: 'Exam tip: For simple pole of P(z)/Q(z), Res = P(z₀)/Q′(z₀) — count ONLY poles strictly inside C!',
    lessonId: 'f12_f1',
    lessonCode: 'F1',
    examWeightFa: '۳ تا ۴ تست ریاضی مهندسی (مختلط و مانده)',
    examWeightEn: '3–4 Complex & Residue exam questions',
    params: [
      { key: 'p1', labelFa: 'شعاع مسیر بسته |z| = R', labelEn: 'Contour radius R', min: 0.4, max: 2.6, step: 0.05, defaultValue: 1.7 },
      { key: 'p2', labelFa: 'زاویهٔ فازور θ', labelEn: 'Phasor angle θ', min: 0, max: 360, step: 3, defaultValue: 48, unit: '°' },
    ],
  },
  {
    id: 'eng_fourier_pde',
    order: 16,
    category: 'ode_eng',
    badgeFa: '۱۶ · سری فوریه و PDE',
    badgeEn: '16 · Fourier Harmonics & PDE',
    titleFa: 'ساخت موج مربعی با هارمونیک‌های فوریه و میرایی گرمای PDE',
    titleEn: 'Fourier Harmonic Synthesis & Heat PDE Decay',
    formulaLatex: 'f(x) = \\frac{4}{\\pi}\\sum_{k=1}^{N}\\frac{\\sin((2k-1)x)}{2k-1},\\qquad u(x,t)=\\sum b_n e^{-n^2\\alpha t}\\sin(nx)',
    memoryHookFa: 'هر موج متناوب از جمع سینوسی‌های فرد ساخته می‌شود؛ در معادلهٔ گرما فرکانس‌های بالا با e^{-n²αt} خیلی سریع‌تر محو می‌شوند و موج نرم می‌شود.',
    memoryHookEn: 'Odd sine harmonics stack into a square wave; in the Heat PDE, higher modes decay exponentially faster as exp(−n²αt).',
    examTipFa: 'نکتهٔ کنکور: در نقطهٔ ناپیوستگی x₀، سری فوریه طبق قضیهٔ دیریکله دقیقاً به میانگین حد چپ و راست ½[f(x₀⁺)+f(x₀⁻)] همگرا می‌شود!',
    examTipEn: 'Exam tip: By Dirichlet’s theorem, at any jump discontinuity Fourier series converges to ½[f(x₀⁺) + f(x₀⁻)].',
    lessonId: 'f12_f2',
    lessonCode: 'F2',
    examWeightFa: '۳ تا ۵ تست فوریه و PDE (گرما/موج/لاپلاس)',
    examWeightEn: '3–5 Fourier & PDE exam questions',
    params: [
      { key: 'p1', labelFa: 'تعداد هارمونیک‌ها (N)', labelEn: 'Harmonics N', min: 1, max: 13, step: 1, defaultValue: 5 },
      { key: 'p2', labelFa: 'زمان انتشار گرما (αt)', labelEn: 'Heat decay αt', min: 0, max: 0.6, step: 0.02, defaultValue: 0 },
    ],
  },
];

/** Map from MathLessonDiagram `type` to the most fitting interactive Konkoor visual scene */
export const DIAGRAM_TYPE_TO_KONKOOR_SCENE: Readonly<Record<string, KonkoorVisualSceneId>> = {
  math_a_trig_vectors: 'vec_dot_projection',
  math_b_limit_deriv: 'calc1_limit_tangent',
  math_b_extrema_beam: 'calc1_extrema_inflection',
  math_b_integral_dam: 'calc1_riemann_ftc',
  math_c_polar_surface: 'vec_plane_distance',
  math_c_gradient_seepage: 'calc2_gradient_directional',
  math_c_multiple_flux: 'calc2_jacobian_polar',
  math_d_matrix_system: 'vec_triple_box',
  math_d_eigen_modes: 'vec_cross_area',
  math_e_slope_field: 'ode_slope_field',
  math_e_damping_regimes: 'ode_damping_modes',
  math_e_bvp_laplace: 'ode_damping_modes',
  math_f_complex_phasor: 'eng_complex_euler',
  math_f_fourier_spectrum: 'eng_fourier_pde',
  math_f_pde_civil: 'eng_fourier_pde',
};

/** Direct mapping from fac12 lesson ID to primary interactive Konkoor visual scene */
export const LESSON_ID_TO_KONKOOR_SCENE: Readonly<Record<string, KonkoorVisualSceneId>> = {
  f12_a3: 'vec_dot_projection',
  f12_b1: 'calc1_taylor_series',
  f12_b2: 'calc1_limit_tangent',
  f12_b3: 'calc1_extrema_inflection',
  f12_b4: 'calc1_riemann_ftc',
  f12_b5: 'calc1_riemann_ftc',
  f12_c1: 'vec_plane_distance',
  f12_c2: 'calc2_gradient_directional',
  f12_c3: 'calc2_lagrange_extrema',
  f12_c4: 'calc2_jacobian_polar',
  f12_c5: 'calc2_green_gauss',
  f12_e1: 'ode_slope_field',
  f12_e2: 'ode_damping_modes',
  f12_e3: 'ode_damping_modes',
  f12_e4: 'ode_slope_field',
  f12_e5: 'ode_damping_modes',
  f12_e6: 'ode_damping_modes',
  f12_f1: 'eng_complex_euler',
  f12_f2: 'eng_fourier_pde',
  f12_f3: 'eng_fourier_pde',
  f12_f4: 'eng_fourier_pde',
  f12_f5: 'eng_fourier_pde',
  f12_f6: 'eng_fourier_pde',
};

export function getKonkoorSceneById(id: KonkoorVisualSceneId): KonkoorVisualSceneSpec {
  return KONKOOR_VISUAL_SCENES.find((s) => s.id === id) ?? KONKOOR_VISUAL_SCENES[0];
}

const RTL_MATH_RUN_RE =
  /(?:\|?[A-Za-z∇∂∫∑∏θφζωλΔαεπ∞±×·÷≤≥≠≈∈⊂ℝℂ½][A-Za-z0-9∇∂∫∑∏θφζωλΔαεπ∞±×·÷≤≥≠≈∈⊂ℝℂ½²³¹⁰⁻⁺₀₁₂₃₄₅₆₇₈₉_^{}()[\]'′″.,+\-−*/=<>|:°\s]*[A-Za-z0-9θφζωλΔαεπ∞²³¹⁰⁻⁺₀₁₂₃₄₅₆₇₈₉′″°)\]|])|(?:[∇∂∫∑∏θφζωλΔαεπ∞])/g;

/**
 * Wraps inline mathematical/Latin expressions inside Persian RTL strings with
 * Unicode Left-to-Right Isolate (U+2066 ... U+2069) so inequalities like `ζ < 1`
 * and operators like `∇f` never flip visually in RTL layout.
 */
export function isolateRtlMath(text: string): string {
  if (!text) return text;
  return text.replace(RTL_MATH_RUN_RE, (match) => {
    let end = match.length;
    while (end > 0 && /[\s.,:]/.test(match[end - 1])) {
      end -= 1;
    }
    while (end > 0 && (match[end - 1] === ')' || match[end - 1] === ']')) {
      const openCh = match[end - 1] === ')' ? '(' : '[';
      const closeCh = match[end - 1];
      let balance = 0;
      for (let i = 0; i < end; i++) {
        if (match[i] === openCh) balance += 1;
        else if (match[i] === closeCh) balance -= 1;
      }
      if (balance < 0) {
        end -= 1;
      } else {
        break;
      }
    }
    const core = match.slice(0, end);
    const trailing = match.slice(end);
    return core ? `\u2066${core}\u2069${trailing}` : match;
  });
}

// ============================================================================
// Pure 3D Vector & Projection Math
// ============================================================================

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export function vec3Dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function vec3Cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

export function vec3Norm(v: Vec3): number {
  return Math.hypot(v.x, v.y, v.z);
}

export function vec3ScalarTriple(a: Vec3, b: Vec3, c: Vec3): number {
  return vec3Dot(a, vec3Cross(b, c));
}

export function pointToPlaneDistance(
  plane: { a: number; b: number; c: number; d: number },
  point: Vec3
): number {
  const denom = Math.hypot(plane.a, plane.b, plane.c);
  if (denom === 0) return 0;
  return Math.abs(plane.a * point.x + plane.b * point.y + plane.c * point.z - plane.d) / denom;
}

/**
 * Clean isometric / oblique 3D-to-2D projection with optional horizontal yaw orbit (deg).
 * World convention: x = forward-right, y = right-back, z = vertical UP.
 */
export function project3D(
  v: Vec3,
  originX: number,
  originY: number,
  scale: number,
  yawDeg = 18,
  pitchDeg = 24
): Point2D {
  const yaw = (yawDeg * Math.PI) / 180;
  const pitch = (pitchDeg * Math.PI) / 180;
  // Rotate around Z axis by yaw
  const rx = v.x * Math.cos(yaw) - v.y * Math.sin(yaw);
  const ry = v.x * Math.sin(yaw) + v.y * Math.cos(yaw);
  const rz = v.z;
  // Project onto screen: right = rx * 0.92 + ry * 0.38, up = rz * cos(pitch) - ry * sin(pitch)
  const sx = originX + (rx * 0.88 - ry * 0.56) * scale;
  const sy = originY - (rz * Math.cos(pitch) - (rx * 0.24 + ry * 0.44) * Math.sin(pitch) * 1.45) * scale;
  return { x: sx, y: sy };
}

// ============================================================================
// Pure Scene State Evaluators (Deterministic & Unit-Tested)
// ============================================================================

export function computeDotProjectionState(thetaDeg: number, magB: number) {
  const magA = 4.0;
  const rad = (thetaDeg * Math.PI) / 180;
  const cosT = Math.cos(rad);
  const sinT = Math.sin(rad);
  const dot = magA * magB * cosT;
  const projScalar = magB * cosT;
  const bx = magB * cosT;
  const by = magB * sinT;
  const isPerpendicular = Math.abs(thetaDeg - 90) <= 1.5;
  return {
    magA,
    magB,
    thetaDeg,
    bx,
    by,
    dot,
    projScalar,
    isPerpendicular,
    signState: isPerpendicular ? 'zero' : dot > 0 ? 'positive' : 'negative',
  } as const;
}

export function computeCrossAreaState(thetaDeg: number) {
  const magA = 3.0;
  const magB = 2.2;
  const rad = (thetaDeg * Math.PI) / 180;
  const a: Vec3 = { x: magA, y: 0, z: 0 };
  const b: Vec3 = { x: magB * Math.cos(rad), y: magB * Math.sin(rad), z: 0 };
  const cross = vec3Cross(a, b);
  const area = vec3Norm(cross);
  const dot = vec3Dot(a, b);
  const lagrangeLhs = area * area + dot * dot;
  const lagrangeRhs = (magA * magB) ** 2;
  return {
    a,
    b,
    cross,
    area,
    triangleArea: area / 2,
    dot,
    lagrangeLhs,
    lagrangeRhs,
  };
}

export function computeTripleVolumeState(heightH: number) {
  const a: Vec3 = { x: 2.5, y: 0.2, z: 0 };
  const b: Vec3 = { x: 0.5, y: 2.2, z: 0 };
  const c: Vec3 = { x: 0.6, y: 0.7, z: heightH };
  const baseCross = vec3Cross(a, b);
  const baseArea = vec3Norm(baseCross);
  const signedTriple = vec3ScalarTriple(c, a, b);
  const volume = Math.abs(signedTriple);
  const tetraVolume = volume / 6;
  const isCoplanar = volume < 0.08;
  return { a, b, c, baseArea, volume, tetraVolume, heightH, isCoplanar };
}

export function computePlaneDistanceState(distD: number) {
  // Plane: x + y + z = 3  =>  n = (1, 1, 1), |n| = sqrt(3)
  const plane = { a: 1, b: 1, c: 1, d: 3 };
  const invSqrt3 = 1 / Math.sqrt(3);
  const foot: Vec3 = { x: 1, y: 1, z: 1 };
  const point: Vec3 = {
    x: foot.x + distD * invSqrt3,
    y: foot.y + distD * invSqrt3,
    z: foot.z + distD * invSqrt3,
  };
  const exactD = pointToPlaneDistance(plane, point);
  return { plane, foot, point, exactD };
}

export function computeSecantTangentState(x0: number, dx: number) {
  // f(x) = 0.55 x^2 + 0.3 x + 0.5  (smooth parabola, like beam moment)
  const f = (x: number) => 0.55 * x * x + 0.3 * x + 0.5;
  const df = (x: number) => 1.1 * x + 0.3;
  const safeDx = Math.max(0.01, dx);
  const y0 = f(x0);
  const x1 = x0 + safeDx;
  const y1 = f(x1);
  const secantSlope = (y1 - y0) / safeDx;
  const tangentSlope = df(x0);
  const error = Math.abs(secantSlope - tangentSlope);
  return { f, df, x0, y0, x1, y1, dx: safeDx, secantSlope, tangentSlope, error };
}

export function computeExtremaDualState(x: number, scaleA: number) {
  // f(x) = a * (x^3 / 3 - x) => f'(x) = a*(x^2 - 1), f''(x) = 2*a*x
  const f = (v: number) => scaleA * ((v * v * v) / 3 - v);
  const df = (v: number) => scaleA * (v * v - 1);
  const ddf = (v: number) => 2 * scaleA * v;
  const y = f(x);
  const slope = df(x);
  const concavity = ddf(x);
  let regime: 'max' | 'min' | 'inflection' | 'increasing' | 'decreasing';
  if (Math.abs(x + 1) < 0.09) regime = 'max';
  else if (Math.abs(x - 1) < 0.09) regime = 'min';
  else if (Math.abs(x) < 0.09) regime = 'inflection';
  else regime = slope >= 0 ? 'increasing' : 'decreasing';
  return { f, df, ddf, x, y, slope, concavity, regime };
}

export function computeRiemannFtcState(n: number, upperB: number) {
  // f(x) = 0.25 x^2 + 0.4 sin(1.3 x) + 0.8 on [0, upperB]
  const f = (x: number) => 0.25 * x * x + 0.4 * Math.sin(1.3 * x) + 0.8;
  const F = (x: number) => (0.25 / 3) * x * x * x - (0.4 / 1.3) * Math.cos(1.3 * x) + 0.8 * x;
  const a = 0;
  const b = Math.max(0.5, upperB);
  const count = Math.max(1, Math.round(n));
  const dx = (b - a) / count;
  const rects: Array<{ x: number; width: number; height: number; mid: number }> = [];
  let approx = 0;
  for (let i = 0; i < count; i++) {
    const xLeft = a + i * dx;
    const mid = xLeft + dx / 2;
    const h = f(mid);
    rects.push({ x: xLeft, width: dx, height: h, mid });
    approx += h * dx;
  }
  const exact = F(b) - F(a);
  const relErrorPct = exact > 0 ? (Math.abs(approx - exact) / exact) * 100 : 0;
  return { f, a, b, count, dx, rects, approx, exact, relErrorPct };
}

export function computeTaylorSeriesState(termsK: number, probeX: number) {
  const kCount = Math.max(1, Math.min(7, Math.round(termsK)));
  const evalTaylorSin = (x: number) => {
    let sum = 0;
    let fact = 1;
    for (let k = 0; k < kCount; k++) {
      const power = 2 * k + 1;
      if (k > 0) fact *= (power - 1) * power;
      const sign = k % 2 === 0 ? 1 : -1;
      sum += (sign * Math.pow(x, power)) / fact;
    }
    return sum;
  };
  const exactVal = Math.sin(probeX);
  const approxVal = evalTaylorSin(probeX);
  const absError = Math.abs(exactVal - approxVal);
  const highestDegree = 2 * kCount - 1;
  return { kCount, highestDegree, probeX, exactVal, approxVal, absError, evalTaylorSin };
}

export function computeGradientDirectionalState(phiDeg: number, radius: number) {
  // f(x, y) = 4 - 0.5*(x^2 + 1.4*y^2)  =>  grad f = (-x, -1.4*y)
  // Pick point P at polar angle 35° on contour radius r
  const pAngle = (35 * Math.PI) / 180;
  const px = radius * Math.cos(pAngle);
  const py = radius * Math.sin(pAngle);
  const gx = -px;
  const gy = -1.4 * py;
  const gradNorm = Math.hypot(gx, gy);
  const gradAngle = Math.atan2(gy, gx);
  const uAngle = gradAngle + (phiDeg * Math.PI) / 180;
  const ux = Math.cos(uAngle);
  const uy = Math.sin(uAngle);
  const dirDeriv = gx * ux + gy * uy;
  const isTangent = Math.abs(Math.cos((phiDeg * Math.PI) / 180)) < 0.08;
  return { px, py, gx, gy, gradNorm, gradAngle, ux, uy, dirDeriv, phiDeg, isTangent };
}

export function computeLagrangeState(alphaDeg: number, targetDeg: number) {
  // Maximize f(x,y) = cos(t0)*x + sin(t0)*y subject to g(x,y) = x^2 + y^2 = R^2 (R = 2)
  const R = 2.0;
  const alpha = (alphaDeg * Math.PI) / 180;
  const t0 = (targetDeg * Math.PI) / 180;
  const x = R * Math.cos(alpha);
  const y = R * Math.sin(alpha);
  const gradFx = Math.cos(t0);
  const gradFy = Math.sin(t0);
  const gradGx = 2 * x;
  const gradGy = 2 * y;
  const fVal = gradFx * x + gradFy * y;
  const maxVal = R; // since |(cos t0, sin t0)| = 1
  // Angle between gradF and gradG
  const cross2D = gradFx * gradGy - gradFy * gradGx;
  const dot2D = gradFx * gradGx + gradFy * gradGy;
  const collinearError = Math.abs(cross2D) / (Math.hypot(gradGx, gradGy) || 1);
  const isOptimal = collinearError < 0.08 && dot2D > 0;
  const isMinimum = collinearError < 0.08 && dot2D < 0;
  return { R, x, y, gradFx, gradFy, gradGx, gradGy, fVal, maxVal, collinearError, isOptimal, isMinimum };
}

export function computeJacobianPolarState(morphT: number, outerR: number) {
  const t = Math.max(0, Math.min(1, morphT));
  const r0 = 0.6;
  const r1 = Math.max(1.0, outerR);
  const theta0 = 0.25;
  const theta1 = 1.25;
  const rMid = (r0 + r1) / 2;
  const dr = r1 - r0;
  const dTheta = theta1 - theta0;
  const rectArea = dr * dTheta;
  const polarArea = 0.5 * (r1 * r1 - r0 * r0) * dTheta; // exact = rMid * dr * dTheta
  const jacobianAtMid = rMid;
  return { t, r0, r1, theta0, theta1, rMid, dr, dTheta, rectArea, polarArea, jacobianAtMid };
}

export function computeGreenGaussState(omega: number, gridN: number) {
  // Vector field F = (-0.5*omega*y, 0.5*omega*x) => curl = Q_x - P_y = omega (constant)
  // Domain: square [-1.5, 1.5]^2 => Area = 9
  const area = 9.0;
  const curl = omega;
  const circulation = curl * area;
  const cells = Math.max(2, Math.min(4, Math.round(gridN)));
  return { omega, curl, area, circulation, cells };
}

export function computeOdeSlopeState(y0: number, k: number) {
  // dy/dx = -k*y + q, with q = 1.6*k so equilibrium y_inf = 1.6
  const yInf = 1.6;
  const safeK = Math.max(0.15, k);
  const evalY = (x: number) => yInf + (y0 - yInf) * Math.exp(-safeK * x);
  const evalSlope = (y: number) => -safeK * (y - yInf);
  const yAtEnd = evalY(4.5);
  return { y0, k: safeK, yInf, evalY, evalSlope, yAtEnd };
}

export function computeOdeDampingState(zeta: number, omegaN: number) {
  // u'' + 2*zeta*wn*u' + wn^2*u = 0, u(0) = 1, u'(0) = 0
  const z = Math.max(0.02, zeta);
  const wn = Math.max(0.5, omegaN);
  const disc = z * z - 1;
  let regime: 'underdamped' | 'critical' | 'overdamped';
  let roots: Array<{ re: number; im: number }>;
  let evalU: (t: number) => number;

  if (Math.abs(z - 1) < 0.04) {
    regime = 'critical';
    roots = [{ re: -wn, im: 0 }, { re: -wn, im: 0 }];
    evalU = (t: number) => (1 + wn * t) * Math.exp(-wn * t);
  } else if (z < 1) {
    regime = 'underdamped';
    const wd = wn * Math.sqrt(1 - z * z);
    roots = [
      { re: -z * wn, im: wd },
      { re: -z * wn, im: -wd },
    ];
    evalU = (t: number) =>
      Math.exp(-z * wn * t) * (Math.cos(wd * t) + (z / Math.sqrt(1 - z * z)) * Math.sin(wd * t));
  } else {
    regime = 'overdamped';
    const sq = Math.sqrt(z * z - 1);
    const r1 = wn * (-z + sq);
    const r2 = wn * (-z - sq);
    roots = [
      { re: r1, im: 0 },
      { re: r2, im: 0 },
    ];
    const c1 = -r2 / (r1 - r2);
    const c2 = r1 / (r1 - r2);
    evalU = (t: number) => c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t);
  }
  const envelope = (t: number) => Math.exp(-z * wn * t);
  return { zeta: z, omegaN: wn, disc, regime, roots, evalU, envelope };
}

export function computeComplexEulerState(contourR: number, thetaDeg: number) {
  // f(z) = 1 / ((z - 1.1)(z - 2.1))
  // Pole 1 at z1 = 1.1 => Res = 1 / (1.1 - 2.1) = -1.0
  // Pole 2 at z2 = 2.1 => Res = 1 / (2.1 - 1.1) = +1.0
  const rad = (thetaDeg * Math.PI) / 180;
  const re = Math.cos(rad);
  const im = Math.sin(rad);
  const pole1Inside = contourR > 1.1;
  const pole2Inside = contourR > 2.1;
  const sumRes = (pole1Inside ? -1 : 0) + (pole2Inside ? 1 : 0);
  // Integral = 2 * pi * i * sumRes => purely imaginary coefficient 2*pi*sumRes
  const imagCoeff = 2 * Math.PI * sumRes;
  return {
    contourR,
    thetaDeg,
    re,
    im,
    modulus: Math.hypot(re, im),
    pole1: { x: 1.1, y: 0, res: -1, inside: pole1Inside },
    pole2: { x: 2.1, y: 0, res: 1, inside: pole2Inside },
    sumRes,
    imagCoeff,
  };
}

export function computeFourierPdeState(harmonicsN: number, heatTime: number) {
  const N = Math.max(1, Math.min(15, Math.round(harmonicsN)));
  const alphaT = Math.max(0, heatTime);
  const harmonics: Array<{ k: number; freq: number; amp: number; decayedAmp: number }> = [];
  for (let k = 1; k <= N; k++) {
    const freq = 2 * k - 1;
    const amp = 4 / (Math.PI * freq);
    const decayedAmp = amp * Math.exp(-freq * freq * alphaT);
    harmonics.push({ k, freq, amp, decayedAmp });
  }
  const evalWave = (x: number) => {
    let s = 0;
    for (const h of harmonics) {
      s += h.decayedAmp * Math.sin(h.freq * x);
    }
    return s;
  };
  // Evaluate Gibbs overshoot near x = pi / (2*N)
  const gibbsPeak = evalWave(Math.PI / (2 * N));
  return { N, alphaT, harmonics, evalWave, gibbsPeak };
}
