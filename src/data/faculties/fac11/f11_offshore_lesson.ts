import type { StandardUniversityLesson } from '../../university_lessons_types';

/**
 * Faculty 11 (CE-990) · Phase 5 Complete Pedagogical Rewrite
 * Lesson: Offshore & Marine Structures — Airy Wave Kinematics, Morison Phase Shift & Validity Bounds (CE-996)
 */
export const F11_OFFSHORE_LESSON: StandardUniversityLesson = {
  subtopicId: 'f11_offshore',
  facultyId: 'fac11',
  code: 'CE-996',
  titleFa: 'سازه‌های دریایی و فراساحل: سینماتیک موج خطی اری، معادلهٔ موریسون، اختلاف فاز ۹۰ درجه و مرزهای اعتبار',
  titleEn: 'Offshore & Marine Structures: Airy Wave Kinematics, Morison Equation, 90° Phase Shift & Validity Bounds',
  prerequisitesFa: [
    'مکانیک سیالات، جریان پتانسیل و نیروی پسار (دانشکده ۸)',
    'دینامیک سازه‌ها و نوسانات هارمونیک (دانشکده ۷)',
  ],
  prerequisitesEn: [
    'Fluid mechanics, potential flow & hydrodynamic drag (Fac. 8)',
    'Structural dynamics & harmonic loading (Fac. 7)',
  ],
  learningObjectivesFa: [
    'حل رابطهٔ پراکندگی موج خطی اری ($\\omega^2 = gk\\tanh(kd)$) برای تفکیک رژیم‌های آب عمیق، عمق میانی و کم‌عمق و استخراج سرعت مداری ($u$) و شتاب افقی ($\\dot{u}$) در عمق آب.',
    'محاسبهٔ مؤلفه‌های پسار ($f_D \\propto u|u|$) و لختی ($f_I \\propto \\dot{u}$) معادلهٔ موریسون روی یک شمع دریایی لاغر و اثبات اینکه چرا جمع مستقیم بیشینه‌ها ($F_{D,\\max} + F_{I,\\max}$) به دلیل اختلاف فاز ۹۰ درجه نادرست است.',
    'بیشینه‌سازی دقیق نیروی کل هم‌فاز موریسون ($F(\\theta) = F_{D,\\max}\\cos^2\\theta + F_{I,\\max}\\sin\\theta$) و ردیابی جابه‌جایی زاویهٔ فاز قله ($\\theta^*$) هنگام افزایش ارتفاع موج (وابستگی درجه‌دوم پسار به $H^2$ در برابر خطی لختی به $H$).',
    'تشخیص دو مرز اعتبار کلیدی مدل ابزار ۲۸: مرز نظریهٔ خطی اری ($H < 0.78\\,d$ و شیب موج ملایم) و مرز عضو لاغر موریسون ($D/L < 0.20$ در برابر رژیم پراش موج در کیسون‌های بزرگ).',
  ],
  learningObjectivesEn: [
    'Solve the Airy linear wave dispersion relation ($\\omega^2 = gk\\tanh(kd)$) to classify deep, intermediate, and shallow depth regimes and evaluate horizontal orbital velocity $u(z,t)$ and acceleration $\\dot{u}(z,t)$.',
    'Compute Morison drag ($f_D \\propto u|u|$) and inertia ($f_I \\propto \\dot{u}$) components on a slender offshore monopile and prove why direct addition of peak amplitudes ($F_{D,\\max} + F_{I,\\max}$) fails due to the $90^\\circ$ phase shift.',
    'Maximize the true phased Morison force ($F(\\theta) = F_{D,\\max}\\cos^2\\theta + F_{I,\\max}\\sin\\theta$) and explain how doubling wave height quadruples drag ($4\\times$) while doubling inertia ($2\\times$), shifting the peak phase $\\theta^*$.',
    'Audit the two strict validity boundaries of Tool #28 (`offshore_coastal`): linear non-breaking Airy waves ($H < 0.78\\,d$, small steepness) and slender-member Morison loading ($D/L < 0.20$ vs. diffraction for large caissons).',
  ],
  introductionFa:
    '**سؤال آغازین:** روی یک شمع فولادی توربین بادی فراساحلی به قطر $D = 1.4\\;\\text{m}$ در عمق آب $d = 18.0\\;\\text{m}$، موجی به ارتفاع $H = 4.5\\;\\text{m}$ و دورهٔ تناوب $T = 9.0\\;\\text{s}$ عبور می‌کند. انتگرال عمقی نیروی پسار بیشینه $F_{D,\\max} = 27.8\\;\\text{kN}$ و نیروی لختی بیشینه $F_{I,\\max} = 56.0\\;\\text{kN}$ به دست می‌آید. آیا مهندس باید شمع را برای مجموع مستقیم $27.8 + 56.0 = 83.8\\;\\text{kN}$ طراحی کند؟ **خیر!** نیروی پسار زیر **تاج موج** ($\\theta = 0^\\circ$) بیشینه است — دقیقاً لحظه‌ای که شتاب افقی و نیروی لختی **صفر** هستند — و نیروی لختی در **گذر صفر سطح آب** ($\\theta = 90^\\circ$) بیشینه است که در آن لحظه پسار صفر است! بنابراین بیشینهٔ واقعی هم‌فاز در این موج دقیقاً **$56.0\\;\\text{kN}$** است و جمع ساده نزدیک به $+49.6\\%$ برآورد اضافی دارد. در این درس، مسیر پیوسته از حرکت مداری ذرات آب تا نیروی موریسون، فاز قله و مرزهای اعتبار مدل را می‌آموزیم.',
  introductionEn:
    '**Opening Question:** A design wave ($H = 4.5\\;\\text{m},\\; T = 9.0\\;\\text{s}$) passes a $D = 1.4\\;\\text{m}$ offshore wind monopile in $d = 18.0\\;\\text{m}$ water depth. Depth-integrated peak drag is $F_{D,\\max} = 27.8\\;\\text{kN}$ and peak inertia is $F_{I,\\max} = 56.0\\;\\text{kN}$. Should you size the monopile for the direct sum $27.8 + 56.0 = 83.8\\;\\text{kN}$? **No!** Drag peaks directly beneath the **wave crest** ($\\theta = 0^\\circ$), precisely when horizontal acceleration and inertia are **zero**; inertia peaks at the **zero-crossing** ($\\theta = 90^\\circ$), when horizontal velocity and drag vanish! The true phased peak total force is **$56.0\\;\\text{kN}$** — naive addition overestimates it by **$+49.6\\%$**. Here we trace the full physical chain from orbital particle kinematics to phased Morison forces and exact validity boundaries.',
  conceptualExplanationFa: [
    '**۱. از حرکت مداری ذرات آب تا سرعت و شتاب افقی (موج خطی اری):** با عبور موج منظم سطحی، ذرات آب جلو نمی‌روند بلکه در مدارهای بسته (دایره‌ای در آب عمیق $d/L \\ge 0.5$ و بیضوی در عمق میانی $0.05 < d/L < 0.5$) نوسان می‌کنند و دامنهٔ حرکت آن‌ها با عمق به‌صورت هیپربولیک ($\\cosh[k(z+d)]/\\sinh(kd)$) کاهش می‌یابد. نخست باید عدد موج $k = 2\\pi/L$ از رابطهٔ غیرخطی پراکندگی $\\omega^2 = gk\\tanh(kd)$ حل شود (برای موج مبنا $L = 101.75\\;\\text{m}$ که ۲۴٪ کوتاه‌تر از تقریب آب عمیق $L_0 = 126.47\\;\\text{m}$ است!). سپس در فاز $\\theta = kx - \\omega t$:\n- زیر **تاج موج ($\\theta = 0^\\circ$):** تراز سطح بیشینه ($+H/2$)، سرعت افقی بیشینه ($u = +u_{\\max}\\cos\\theta$) و شتاب افقی صفر است.\n- در **گذر صفر پیش‌رو ($\\theta = 90^\\circ$):** تراز سطح صفر، سرعت افقی صفر و شتاب افقی بیشینه ($\\dot{u} = +a_{\\max}\\sin\\theta$) است.',
    '**۲. معادلهٔ موریسون و اختلاف فاز ۹۰ درجه میان پسار و لختی:** در یک استوانهٔ عمودی لاغر ($D/L < 0.20$)، نیروی هیدرودینامیکی در واحد طول از دو سازوکار فیزیکی متمایز تشکیل می‌شود:\n- **نیروی پسار ($f_D = \\frac{1}{2}\\rho C_D D\\,u|u|$):** ناشی از جدایش جریان و تشکیل گردابه در پشت شمع؛ متناسب با $D$ و **مجذور ارتفاع موج ($H^2$)** و هم‌فاز با سرعت ($\\cos\\theta|\\cos\\theta|$).\n- **نیروی لختی ($f_I = \\rho C_M \\frac{\\pi D^2}{4}\\dot{u}$):** ناشی از شتاب‌دادن جرم آب جابه‌جاشده و جرم افزوده (Added Mass) پیرامون شمع؛ متناسب با $D^2$ و **خطی با ارتفاع موج ($H$)** و هم‌فاز با شتاب ($\\sin\\theta$).\nچون $\\cos\\theta$ و $\\sin\\theta$ دقیقاً **$90^\\circ$ اختلاف فاز** دارند، نیروی کل انتگرال‌گیری‌شده روی عمق برابر $F(\\theta) = F_{D,\\max}\\cos\\theta|\\cos\\theta| + F_{I,\\max}\\sin\\theta$ است و هرگز برابر جمع جبری $F_{D,\\max} + F_{I,\\max}$ نمی‌شود!',
    '**۳. چه زمانی فاز قله $\\theta^*$ از ۹۰ درجه حرکت می‌کند؟** با مشتق‌گیری از $F(\\theta) = F_{D,\\max}\\cos^2\\theta + F_{I,\\max}\\sin\\theta$ در ربع اول ($\\theta \\in [0, \\pi/2]$) داریم: $\\frac{dF}{d\\theta} = \\cos\\theta(F_{I,\\max} - 2F_{D,\\max}\\sin\\theta) = 0$.\n- هرگاه **$F_{I,\\max} \\ge 2F_{D,\\max}$** (مانند موج مبنا با $56.0 \\ge 2\\times 27.8 = 55.6\\;\\text{kN}$): بیشینه دقیقاً در $\\theta^* = 90^\\circ$ رخ می‌دهد و $F_{\\text{total},\\max} = F_{I,\\max} = 56.0\\;\\text{kN}$.\n- هرگاه ارتفاع موج بزرگ‌تر شود (مثلاً طوفان $H = 9.0\\;\\text{m}$): پسار ۴ برابر ($111.3\\;\\text{kN}$) و لختی ۲ برابر ($112.1\\;\\text{kN}$) می‌شود؛ اکنون $F_{I,\\max} < 2F_{D,\\max}$ است و قله به فاز میانی $\\sin\\theta^* = F_{I,\\max}/(2F_{D,\\max}) \\implies \\theta^* = 30.2^\\circ$ با $F_{\\text{total},\\max} = 139.5\\;\\text{kN}$ منتقل می‌شود — که باز هم بسیار کمتر از جمع سادهٔ $223.4\\;\\text{kN}$ است! عدد بی‌بعد **کولگان–کارپنتر ($KC = u_{\\max}T/D$)** میزان غلبهٔ پسار در برابر لختی را نشان می‌دهد ($KC < 5$: لختی‌محور؛ $5 \\le KC \\le 25$: ترکیبی؛ $KC > 25$: پسارمحور).',
    '**۴. دو مرز اعتبار غیرقابل چشم‌پوشی در ابزار ۲۸ (`offshore_coastal`):**\n1. **مرز نظریهٔ موج خطی اری (Linear Airy Bound):** موج باید غیرشکسته ($H < 0.78\\,d$) و دارای شیب ملایم ($H/L$ کوچک) باشد. در امواج تند عمق کم، پروفیل موج غیرتقارن می‌شود (تاج تیز و درهٔ پهن؛ نظریه‌های استوکس مرتبه پنجم یا تابع جریان) و در $H \\ge 0.78\\,d$ ضربهٔ موج شکسته (Breaking Slam) بسیار بزرگ‌تر از مدل خطی است.\n2. **مرز عضو لاغر موریسون (Slender Member Bound — $D/L < 0.20$):** معادلهٔ موریسون فرض می‌کند حضور استوانه میدان موج را دچار پراش (Diffraction) نمی‌کند. برای پایه‌های شمعی و سکوهای ژاکت ($D \\approx 1\\text{–}4\\;\\text{m}$) نسبت $D/L \\ll 0.20$ برقرار است؛ اما برای **کیسون‌های بتنی وزنی بزرگ** (مثلاً $D = 16\\;\\text{m}$ و $L = 70\\;\\text{m} \\implies D/L = 0.23 > 0.20$) میدان موج پراکنده شده و باید از **نظریهٔ پراش مک‌کمی–فوکس (MacCamy–Fuchs)** یا حل عددی المان مرزی استفاده کرد.',
  ],
  conceptualExplanationEn: [
    '**1. From Orbital Particle Motion to Velocity & Acceleration (Airy Linear Wave Theory):** As a regular gravity wave propagates, water particles orbit in closed paths (circles in deep water $d/L \\ge 0.5$, flattened ellipses in intermediate depth $0.05 < d/L < 0.5$) whose amplitude decays hyperbolically with depth via $\\cosh[k(z+d)]/\\sinh(kd)$. First, solve the nonlinear dispersion relation $\\omega^2 = gk\\tanh(kd)$ for wave number $k = 2\\pi/L$ (for our baseline, $L = 101.75\\;\\text{m}$, $24\\%$ shorter than the deep-water estimate $L_0 = 126.47\\;\\text{m}$!). Writing phase as $\\theta = kx - \\omega t$:\n- **Under the Crest ($\\theta = 0^\\circ$):** Surface elevation peaks ($+H/2$), horizontal velocity peaks ($u = +u_{\\max}\\cos\\theta$), and horizontal acceleration is zero.\n- **At Leading Zero-Crossing ($\\theta = 90^\\circ$):** Surface elevation and velocity are zero, while horizontal acceleration peaks ($\\dot{u} = +a_{\\max}\\sin\\theta$).',
    '**2. Morison Equation & the 90° Drag–Inertia Phase Shift:** On a slender vertical pile ($D/L < 0.20$), hydrodynamic force per unit length splits into two physically distinct mechanisms:\n- **Quadratic Drag ($f_D = \\frac{1}{2}\\rho C_D D\\,u|u|$):** Wake separation and vortex shedding; scales with $D$ and **$H^2$**, in phase with velocity ($\\cos\\theta|\\cos\\theta|$).\n- **Linear Inertia ($f_I = \\rho C_M \\frac{\\pi D^2}{4}\\dot{u}$):** Accelerating the displaced water mass plus hydrodynamic added mass; scales with $D^2$ and **$H$**, in phase with acceleration ($\\sin\\theta$).\nBecause $\\cos\\theta$ and $\\sin\\theta$ are strictly **$90^\\circ$ out of phase**, the depth-integrated wave force $F(\\theta) = F_{D,\\max}\\cos\\theta|\\cos\\theta| + F_{I,\\max}\\sin\\theta$ NEVER reaches the naive sum $F_{D,\\max} + F_{I,\\max}$!',
    '**3. When Does the Peak Phase $\\theta^*$ Shift Away from $90^\\circ$?** Differentiating $F(\\theta) = F_{D,\\max}\\cos^2\\theta + F_{I,\\max}\\sin\\theta$ on $[0, \\pi/2]$ gives $\\frac{dF}{d\\theta} = \\cos\\theta(F_{I,\\max} - 2F_{D,\\max}\\sin\\theta) = 0$.\n- When **$F_{I,\\max} \\ge 2F_{D,\\max}$** (baseline: $56.0 \\ge 2\\times 27.8 = 55.6\\;\\text{kN}$): the peak stays strictly at $\\theta^* = 90^\\circ$ with $F_{\\text{total},\\max} = F_{I,\\max} = 56.0\\;\\text{kN}$.\n- When wave height doubles in a storm ($H = 9.0\\;\\text{m}$): drag quadruples ($111.3\\;\\text{kN}$) while inertia doubles ($112.1\\;\\text{kN}$); now $F_{I,\\max} < 2F_{D,\\max}$, so the true peak shifts to $\\sin\\theta^* = F_{I,\\max}/(2F_{D,\\max}) \\implies \\theta^* = 30.2^\\circ$ with $F_{\\text{total},\\max} = 139.5\\;\\text{kN}$ — still far below the naive $223.4\\;\\text{kN}$! The **Keulegan–Carpenter number ($KC = u_{\\max}T/D$)** tracks drag vs. inertia dominance ($KC < 5$: inertia; $5 \\le KC \\le 25$: mixed; $KC > 25$: drag).',
    '**4. Two Non-Negotiable Validity Boundaries of Tool #28 (`offshore_coastal`):**\n1. **Linear Airy Wave Boundary:** Valid for non-breaking ($H < 0.78\\,d$), low-steepness waves. Steep shallow waves develop sharp crests and flat troughs (Stokes 5th-order or Stream Function theory), and breaking waves ($H \\ge 0.78\\,d$) add violent slamming loads outside linear theory.\n2. **Slender Member Morison Boundary ($D/L < 0.20$):** Morison assumes the pile is too slender to scatter the incident wave field. While valid for monopiles and jacket legs ($D/L \\ll 0.20$), large gravity-base caissons ($D/L \\ge 0.20$) diffract waves and require **MacCamy–Fuchs diffraction theory** or boundary-element hydrodynamics.',
  ],
  definitions: [
    {
      termFa: 'رابطهٔ پراکندگی موج خطی اری (Airy Dispersion Relation)',
      termEn: 'Airy Linear Wave Dispersion Relation',
      defFa: 'معادلهٔ ضمنی $\\omega^2 = gk\\tanh(kd)$ که دورهٔ تناوب موج ($T$) و عمق آب ($d$) را به طول موج ($L = 2\\pi/k$) و سرعت فاز ($c = L/T$) پیوند می‌دهد.',
      defEn: 'Implicit equation $\\omega^2 = gk\\tanh(kd)$ linking wave period $T$ and water depth $d$ to local wavelength $L = 2\\pi/k$ and phase speed $c = L/T$.',
    },
    {
      termFa: 'معادلهٔ موریسون (Morison Equation)',
      termEn: 'Morison Hydrodynamic Force Equation',
      defFa: 'مدل نیمه‌تجربی نیروی موج روی عضو استوانه‌ای لاغر ($D/L < 0.20$) شامل جمع برداری پسار درجه‌دوم سرعت و لختی خطی شتاب با اختلاف فاز ۹۰ درجه.',
      defEn: 'Semi-empirical wave-force model for slender cylinders ($D/L < 0.20$) combining quadratic velocity drag and linear acceleration inertia $90^\\circ$ out of phase.',
    },
    {
      termFa: 'عدد کولگان–کارپنتر ($KC = u_{\\max}T/D$)',
      termEn: 'Keulegan–Carpenter Number ($KC$)',
      defFa: 'نسبت بی‌بعد دامنهٔ جابه‌جایی مداری آب به قطر شمع؛ شاخص تشخیص رژیم لختی‌محور ($KC < 5$)، ترکیبی ($5\\text{–}25$) و پسارمحور ($KC > 25$).',
      defEn: 'Dimensionless ratio of orbital water excursion to pile diameter classifying inertia-dominated ($KC < 5$), mixed ($5\\text{–}25$), and drag-dominated ($KC > 25$) regimes.',
    },
    {
      termFa: 'مرز پراش موج ($D/L \\ge 0.20$)',
      termEn: 'Wave Diffraction Boundary ($D/L \\ge 0.20$)',
      defFa: 'آستانهٔ هندسی که در آن قطر سازه نسبت به طول موج آن‌قدر بزرگ است که موج پراکنده شده و معادلهٔ موریسون دیگر معتبر نیست.',
      defEn: 'Geometric threshold above which structural diameter scatters the wave field, invalidating slender-member Morison theory in favor of wave diffraction.',
    },
  ],
  formulas: [
    {
      nameFa: 'رابطهٔ پراکندگی اری و سینماتیک بیشینه در تراز سطح آب ($z = 0$)',
      nameEn: 'Airy Dispersion & Maximum Surface Orbital Kinematics ($z = 0$)',
      latex: '\\omega^2 = gk\\tanh(kd),\\qquad u_{\\max} = \\frac{\\pi H}{T}\\coth(kd),\\qquad a_{\\max} = \\frac{2\\pi^2 H}{T^2}\\coth(kd)',
      symbolsFa: '$\\omega = 2\\pi/T$: بسامد زاویه‌ای، $k = 2\\pi/L$: عدد موج، $d$: عمق آب، $H$: ارتفاع موج، $g = 9.81\\;\\text{m/s}^2$.',
      symbolsEn: '$\\omega = 2\\pi/T$: angular frequency, $k = 2\\pi/L$: wave number, $d$: water depth, $H$: wave height, $g = 9.81\\;\\text{m/s}^2$.',
    },
    {
      nameFa: 'شدت نیروی موریسون و قلهٔ هم‌فاز کل در ارتفاع مستغرق شمع ($z \\in [-d, 0]$)',
      nameEn: 'Morison Force Intensity & Exact Depth-Integrated Phased Peak',
      latex: 'f(z,\\theta) = \\frac{1}{2}\\rho C_D D\\,u|u| + \\rho C_M \\frac{\\pi D^2}{4}\\dot{u},\\qquad F_{\\text{tot},\\max} = \\max_{\\theta\\in[0,\\pi/2]}\\left(F_{D,\\max}\\cos^2\\theta + F_{I,\\max}\\sin\\theta\\right)',
      symbolsFa: '$\\theta = kx - \\omega t$: زاویهٔ فاز موج؛ اگر $F_{I,\\max} \\ge 2F_{D,\\max}$ آنگاه $\\theta^* = 90^\\circ$ و $F_{\\text{tot},\\max} = F_{I,\\max}$؛ در غیر این صورت $\\sin\\theta^* = F_{I,\\max}/(2F_{D,\\max})$.',
      symbolsEn: '$\\theta = kx - \\omega t$: wave phase; if $F_{I,\\max} \\ge 2F_{D,\\max}$ then $\\theta^* = 90^\\circ$ and $F_{\\text{tot},\\max} = F_{I,\\max}$; otherwise $\\sin\\theta^* = F_{I,\\max}/(2F_{D,\\max})$.',
    },
    {
      nameFa: 'مرزهای اعتبار مدل (عضو لاغر و عدم شکست موج)',
      nameEn: 'Dual Model Validity Checks (Slenderness & Non-Breaking)',
      latex: '\\frac{D}{L} < 0.20\\;\\text{(Morison slender)},\\qquad H < H_b \\approx 0.78\\,d\\;\\text{(Non-breaking)},\\qquad KC = \\frac{u_{\\max}T}{D}',
      symbolsFa: 'نقض $D/L < 0.20$ ورود به رژیم پراش (کیسون بزرگ) و نقض $H < 0.78\\,d$ ورود به شکست موج عمق کم است.',
      symbolsEn: 'Violating $D/L < 0.20$ enters wave diffraction (large caisson); violating $H < 0.78\\,d$ triggers shallow-water wave breaking.',
    },
  ],
  units: [
    { quantityFa: 'طول موج ($L$) و عمق ($d$)', quantityEn: 'Wavelength ($L$) & Water Depth ($d$)', siUnit: 'm', noteFa: 'تعیین رژیم عمق از نسبت $d/L$ و لاغری از $D/L$', noteEn: 'Depth regime via $d/L$; Morison slenderness via $D/L$' },
    { quantityFa: 'سرعت ($u$) و شتاب ($\\dot{u}$) مداری', quantityEn: 'Orbital Velocity & Acceleration', siUnit: 'm/s, m/s²', noteFa: 'اختلاف فاز $90^\\circ$ بین تاج موج و گذر صفر', noteEn: '$90^\\circ$ phase offset between crest and zero-crossing' },
    { quantityFa: 'شدت نیروی موریسون ($f_D, f_I$)', quantityEn: 'Morison Force Intensity', siUnit: 'kN/m', noteFa: 'بیشینه در تراز سطح آب ($z=0$) با افت هیپربولیک به سمت بستر', noteEn: 'Peaks at SWL ($z=0$) with hyperbolic decay to seabed' },
    { quantityFa: 'نیروی کل شمع ($F_{\\text{tot},\\max}$)', quantityEn: 'Total Phased Pile Wave Force', siUnit: 'kN', noteFa: 'همیشه دقیقاً برابر با خروجی ابزار ۲۸ (`offshore_coastal`)', noteEn: 'Matches Tool #28 (`offshore_coastal`) exactly' },
  ],
  workedExample: {
    titleFa: 'تحلیل کامل نیروی موج روی شمع تک‌پایه ۱.۴ متری (هم‌تراز با ابزار ۲۸) و آزمون دو برابر شدن موج',
    titleEn: 'Complete Wave-Force Audit of a 1.4 m Offshore Monopile (Tool #28 Parity) & Storm Doubling Check',
    givenFa:
      '**مدل و ورودی‌های SI (هم‌تراز با پیش‌فرض ابزار ۲۸):** یک شمع تک‌پایه استوانه‌ای به قطر $D = 1.4\\;\\text{m}$ در آب دریا ($\\rho = 1025\\;\\text{kg/m}^3$) به عمق $d = 18.0\\;\\text{m}$ تحت موج منظم $H = 4.5\\;\\text{m}$ و دورهٔ تناوب $T = 9.0\\;\\text{s}$ قرار دارد. ضرایب هیدرودینامیکی $C_D = 1.05$ و $C_M = 2.0$ است ($g = 9.81\\;\\text{m/s}^2$). طول موج خطی، سینماتیک سطح آب، شدت‌های بیشینهٔ پسار/لختی، نیروی کل هم‌فاز موریسون، خطای جمع ساده، عدد $KC$ و مرزهای اعتبار را محاسبه کنید.',
    givenEn:
      '**SI Model Inputs (matching Tool #28 defaults):** A cylindrical offshore monopile ($D = 1.4\\;\\text{m}$) stands in seawater ($\\rho = 1025\\;\\text{kg/m}^3$, depth $d = 18.0\\;\\text{m}$) under a regular wave ($H = 4.5\\;\\text{m},\\; T = 9.0\\;\\text{s}$) with $C_D = 1.05$, $C_M = 2.0$, and $g = 9.81\\;\\text{m/s}^2$. Compute linear wavelength, surface kinematics, peak drag/inertia intensities, true depth-integrated phased force, naive-sum error, $KC$, and both validity checks.',
    steps: [
      {
        fa: '۱. حل عددی پراکندگی اری (نیوتن–رافسون روی $\\omega^2 = gk\\tanh(kd)$) و کنترل رژیم عمق و مرزهای اعتبار:',
        en: '1. Newton–Raphson Airy dispersion solution and depth/validity checks:',
        latex: '\\omega = \\frac{2\\pi}{9.0} = 0.6981\\;\\text{rad/s} \\implies k = 0.06175\\;\\text{rad/m},\\quad kd = 1.1115,\\quad L = \\frac{2\\pi}{k} = 101.75\\;\\text{m}\\;\\left(d/L = 0.177\\text{ Intermediate}\\right)',
      },
      {
        fa: '۲. کنترل دو مرز اعتبار مدل (موریسون لاغر و عدم شکست موج):',
        en: '2. Dual model validity audit (slender Morison & non-breaking Airy):',
        latex: '\\frac{D}{L} = \\frac{1.4}{101.75} = 0.0138 < 0.20\\;(\\checkmark\\text{ Morison}),\\qquad H = 4.5\\;\\text{m} < 0.78d = 14.04\\;\\text{m}\\;(\\checkmark\\text{ Non-breaking})',
      },
      {
        fa: '۳. سرعت و شتاب مداری افقی در تراز آب ($\\coth(1.1115) = 1.2432$) و عدد کولگان–کارپنتر ($KC$):',
        en: '3. Surface orbital horizontal velocity/acceleration ($\\coth(1.1115) = 1.2432$) and Keulegan–Carpenter number:',
        latex: 'u_{\\max} = \\frac{\\pi(4.5)}{9.0}(1.2432) = 1.95\\;\\text{m/s},\\quad a_{\\max} = \\frac{2\\pi^2(4.5)}{9.0^2}(1.2432) = 1.36\\;\\text{m/s}^2,\\quad KC = \\frac{1.95\\times 9.0}{1.4} = 12.6\\;\\text{(Mixed)}',
      },
      {
        fa: '۴. شدت بیشینهٔ پسار و لختی در تراز آب ($z = 0$؛ مساحت مقطع شمع $A = \\pi(1.4)^2/4 = 1.539\\;\\text{m}^2$):',
        en: '4. Peak drag and inertia intensities at SWL ($z = 0$, pile area $A = 1.539\\;\\text{m}^2$):',
        latex: 'f_{D,\\max} = \\frac{0.5(1025)(1.05)(1.4)(1.952)^2}{1000} = 2.87\\;\\text{kN/m},\\qquad f_{I,\\max} = \\frac{(1025)(2.0)(1.539)(1.363)}{1000} = 4.30\\;\\text{kN/m}',
      },
      {
        fa: '۵. انتگرال عمقی روی $z \\in [-18, 0]$ و بیشینه‌سازی هم‌فاز (مقایسه با جمع سادهٔ اشتباه):',
        en: '5. Depth integration over $z \\in [-18, 0]$ and exact phased maximization vs. erroneous direct sum:',
        latex: 'F_{D,\\max} = 27.8\\;\\text{kN}\\;(\\theta=0^\\circ),\\quad F_{I,\\max} = 56.0\\;\\text{kN}\\;(\\theta=90^\\circ);\\quad \\text{since } 56.0 \\ge 2(27.8)=55.5 \\implies \\theta^* = 90^\\circ,\\; F_{\\text{tot},\\max} = 56.0\\;\\text{kN}\\;\\ll\\; 83.8\\;\\text{kN}',
      },
    ],
    answerFa:
      '$L = 101.75\\;\\text{m}$، $u_{\\max} = 1.95\\;\\text{m/s}$، $f_{D,\\max} = 2.87\\;\\text{kN/m}$، $f_{I,\\max} = 4.30\\;\\text{kN/m}$، $KC = 12.6$ و **بیشینهٔ واقعی نیروی کل هم‌فاز موریسون برابر $56.0\\;\\text{kN}$** (در $\\theta^* = 90^\\circ$) است — در حالی که جمع سادهٔ $83.9\\;\\text{kN}$ خطای **$+49.6\\%$** دارد. در طوفان شدید ($H = 9.0\\;\\text{m}$)، پسار $4\\times$ ($111.3\\;\\text{kN}$) و لختی $2\\times$ ($112.1\\;\\text{kN}$) شده و قله به $\\theta^* = 30.2^\\circ$ با $F_{\\text{tot},\\max} = 139.5\\;\\text{kN}$ جابه‌جا می‌شود.',
    answerEn:
      '$L = 101.75\\;\\text{m}$, $u_{\\max} = 1.95\\;\\text{m/s}$, $f_{D,\\max} = 2.87\\;\\text{kN/m}$, $f_{I,\\max} = 4.30\\;\\text{kN/m}$, $KC = 12.6$, and **true phased peak force $F_{\\text{tot},\\max} = 56.0\\;\\text{kN}$** (at $\\theta^* = 90^\\circ$), whereas naive addition ($83.9\\;\\text{kN}$) overestimates by **$+49.6\\%$**. Under a doubled storm wave ($H = 9.0\\;\\text{m}$), drag quadruples ($111.3\\;\\text{kN}$), inertia doubles ($112.1\\;\\text{kN}$), and the peak shifts to $\\theta^* = 30.2^\\circ$ with $F_{\\text{tot},\\max} = 139.5\\;\\text{kN}$.',
  },
  diagramType: 'spec_offshore_wave',
  diagramCaptionFa: 'پروفیل موج خطی اری، حرکت مداری ذرات آب و توزیع عمقی نیروهای پسار و لختی موریسون روی شمع دریایی لاغر.',
  diagramCaptionEn: 'Airy linear wave profile, orbital particle decay, and depth-distributed Morison drag and inertia forces on a slender monopile.',
  commonMistakesFa: [
    'جمع مستقیم بیشینهٔ نیروی پسار و لختی ($F_{D,\\max} + F_{I,\\max} \\approx 83.9\\;\\text{kN}$) بدون لحاظ اختلاف فاز $90^\\circ$ میان تاج موج و گذر صفر.',
    'استفاده از فرمول آب عمیق $L_0 = gT^2/(2\\pi) = 126.47\\;\\text{m}$ در عمق میانی $d = 18\\;\\text{m}$ (خطای $+24.3\\%$ در طول موج و خطای مستقیم در $k$ و انتگرال عمقی).',
    'اعمال معادلهٔ موریسون روی کیسون‌ها یا پایه‌های بتنی بسیار عریض ($D/L \\ge 0.20$) که در آن‌ها پراش موج حاکم است.',
    'نادیده‌گرفتن اثرات خستگی چرخه‌ای امواج متوسط (میلیون‌ها چرخه در عمر ۲۰–۳۰ سالهٔ سکو)، خوردگی دریایی و آبشستگی بستر (Scour) پای شمع.',
  ],
  commonMistakesEn: [
    'Adding peak drag and peak inertia directly ($F_{D,\\max} + F_{I,\\max} \\approx 83.9\\;\\text{kN}$) without accounting for their $90^\\circ$ phase shift.',
    'Applying the deep-water formula $L_0 = gT^2/(2\\pi) = 126.47\\;\\text{m}$ at intermediate depth $d = 18\\;\\text{m}$ ($+24.3\\%$ wavelength error).',
    'Using slender-member Morison theory for large gravity caissons ($D/L \\ge 0.20$) where wave diffraction governs.',
    'Focusing solely on one extreme storm wave while neglecting high-cycle wave fatigue, marine corrosion, and seabed scour around the monopile toe.',
  ],
  practicalNotesFa: [
    'در آزمایشگاه تعاملی بالا (تب ۱)، بین پیش‌تنظیم «مبنا ($H=4.5\\;\\text{m}$)» و «طوفان شدید ($H=9.0\\;\\text{m}$)» جابه‌جا شوید تا جابه‌جایی نقطهٔ قله از $\\theta^* = 90^\\circ$ به $\\theta^* = 30.2^\\circ$ را روی نمودار فازی مشاهده کنید.',
    'پیش‌تنظیم «کیسون بزرگ ($D=16\\;\\text{m}$)» و «عمق کم ($d=7\\;\\text{m}$)» دقیقاً نشان می‌دهند چه زمانی هر یک از دو مرز اعتبار ($D/L < 0.20$ و $H < 0.78\\,d$) نقض می‌شوند.',
    'تمام اعداد این درس با ابزار رسمی ۲۸ (`special_structures_lab` · حالت `offshore_coastal`) هم‌ترازی کامل دارند؛ برای تحلیل‌های ساحلی مانند فرسایش خط ساحل، کم‌عمق‌شدگی و موج‌شکن‌ها به درس مستقل مهندسی سواحل (`CE-999`) مراجعه کنید.',
  ],
  practicalNotesEn: [
    'In Tab 1 above, switch between **Baseline ($H=4.5\\;\\text{m}$)** and **Severe Storm ($H=9.0\\;\\text{m}$)** to watch the peak phase angle migrate from $\\theta^* = 90^\\circ$ to $\\theta^* = 30.2^\\circ$.',
    'Test the **Large Caisson ($D=16\\;\\text{m}$)** and **Shallow Breaking ($d=7\\;\\text{m}$)** presets to trigger the diffraction ($D/L \\ge 0.20$) and breaking ($H \\ge 0.78\\,d$) validity flags live.',
    'Every baseline number matches Tool #28 (`special_structures_lab` · `offshore_coastal`) exactly; for shoreline erosion, shoaling, and breakwaters, continue to the standalone Coastal Engineering lesson (`CE-999`).',
  ],
  exercises: [
    {
      id: 'f11_ex_off1',
      questionFa: '۱. (مسئلهٔ عددی — طوفان دو برابر و جابه‌جایی فاز قله) در شمع مبنای این درس ($d=18\\;\\text{m},\\; T=9\\;\\text{s},\\; D=1.4\\;\\text{m}$)، اگر ارتفاع موج در یک طوفان شدید از $4.5\\;\\text{m}$ به $9.0\\;\\text{m}$ (دقیقاً دو برابر) افزایش یابد، مقادیر جدید $F_{D,\\max}$، $F_{I,\\max}$، زاویهٔ فاز قله $\\theta^*$ و بیشینهٔ نیروی کل هم‌فاز $F_{\\text{tot},\\max}$ را محاسبه و با جمع ساده مقایسه کنید.',
      questionEn: '1. (Numerical — Storm Wave Doubling & Peak Phase Shift) For the baseline monopile ($d=18\\;\\text{m},\\; T=9\\;\\text{s},\\; D=1.4\\;\\text{m}$), if wave height doubles from $4.5\\;\\text{m}$ to $9.0\\;\\text{m}$, calculate the new $F_{D,\\max}$, $F_{I,\\max}$, peak phase angle $\\theta^*$, and true phased peak $F_{\\text{tot},\\max}$, and compare against naive peak addition.',
      solutionFa:
        'در موج خطی اری، طول موج $L = 101.75\\;\\text{m}$ مستقل از $H$ است. چون $F_D \\propto H^2$ و $F_I \\propto H$ است، داریم: $F_{D,\\max} = 4 \\times 27.82 = 111.3\\;\\text{kN}$ و $F_{I,\\max} = 2 \\times 56.04 = 112.1\\;\\text{kN}$. اکنون $F_{I,\\max} < 2F_{D,\\max}$ است، بنابراین $\\sin\\theta^* = 112.1 / (2\\times 111.3) = 0.5036 \\implies \\theta^* = 30.2^\\circ$ و بیشینهٔ واقعی برابر $F_{\\text{tot},\\max} = 111.3 + 112.1^2/(4\\times 111.3) = 139.5\\;\\text{kN}$ می‌شود (در برابر جمع سادهٔ اشتباه $223.4\\;\\text{kN}$ با $+60.1\\%$ خطای بیش‌برآورد).',
      solutionEn:
        'In linear Airy theory, $L = 101.75\\;\\text{m}$ is independent of $H$. Since $F_D \\propto H^2$ and $F_I \\propto H$: $F_{D,\\max} = 4(27.82) = 111.3\\;\\text{kN}$ and $F_{I,\\max} = 2(56.04) = 112.1\\;\\text{kN}$. Now $F_{I,\\max} < 2F_{D,\\max}$, so $\\sin\\theta^* = 112.1 / 222.6 = 0.5036 \\implies \\theta^* = 30.2^\\circ$ and $F_{\\text{tot},\\max} = 111.3 + 112.1^2/(4\\times 111.3) = 139.5\\;\\text{kN}$ (vs. erroneous direct sum $223.4\\;\\text{kN}$, a $+60.1\\%$ overestimate).',
      solutionLatex: '\\sin\\theta^* = \\frac{112.1}{2(111.3)} = 0.5036 \\implies \\theta^* = 30.2^\\circ,\\qquad F_{\\text{tot},\\max} = 139.5\\;\\text{kN}',
    },
    {
      id: 'f11_ex_off2',
      questionFa: '۲. (مسئلهٔ رفتاری — چرا پسار و لختی هم‌زمان بیشینه نمی‌شوند؟) با ترسیم یا توصیف موقعیت سطح آب در یک دورهٔ موج، توضیح دهید چرا شمع بیشترین نیروی پسار را زیر تاج موج ($\\theta=0^\\circ$) تجربه می‌کند اما بیشترین نیروی لختی را زمانی حس می‌کند که تراز آب دقیقاً در سطح آرام ($\\theta=90^\\circ$) است.',
      questionEn: '2. (Behavioral — Why Drag and Inertia Never Peak Together) Explain physically why an offshore monopile experiences maximum drag beneath the wave crest ($\\theta=0^\\circ$) yet experiences maximum inertia when the free surface is right at still water level ($\\theta=90^\\circ$).',
      solutionFa:
        'زیر تاج موج، ذرات آب در بالاترین نقطهٔ مدار خود به جلو با بیشترین سرعت افقی ($u = +u_{\\max}$) حرکت می‌کنند اما نرخ تغییر سرعت افقی آن‌ها صفر است ($du/dt = 0$)؛ بنابراین پسار بیشینه و لختی صفر است. یک‌چهارم دوره پیش از رسیدن تاج (گذر صفر سطح آب)، سرعت افقی ذرات لحظه‌ای صفر است اما شیب سطح آب و گرادیان فشار افقی بیشینه است، پس شتاب ذرات ($du/dt = +a_{\\max}$) و نیروی لختی به قله می‌رسند در حالی که پسار صفر است.',
      solutionEn:
        'Under the crest, orbiting water particles travel forward at peak horizontal velocity ($u = +u_{\\max}$) with zero instantaneous horizontal acceleration ($du/dt = 0$), maximizing drag while inertia vanishes. One quarter-period earlier at the zero-crossing, horizontal velocity is zero but surface slope and horizontal pressure gradient peak, maximizing acceleration ($a_{\\max}$) and inertia while drag is zero.',
    },
    {
      id: 'f11_ex_off3',
      questionFa: '۳. (نقد مدل — کیسون بتنی $D=16\\;\\text{m}$ در برابر شمع $D=1.4\\;\\text{m}$) مهندسی قصد دارد نیروی موج با دورهٔ $T = 7.0\\;\\text{s}$ را در عمق $d = 18.0\\;\\text{m}$ ($L \\approx 70.1\\;\\text{m}$) روی یک کیسون بتنی سکوی وزنی به قطر $D = 16.0\\;\\text{m}$ با ابزار ۲۸ (`offshore_coastal`) محاسبه کند. چرا خروجی موریسون برای این کیسون معتبر نیست و جایگزین علمی آن چیست؟',
      questionEn: '3. (Model Critique — $16\\;\\text{m}$ Gravity Caisson vs. $1.4\\;\\text{m}$ Monopile) An engineer inputs a $D = 16.0\\;\\text{m}$ gravity-base concrete caisson under a $T = 7.0\\;\\text{s}$ wave in $d = 18.0\\;\\text{m}$ water ($L \\approx 70.1\\;\\text{m}$) into Tool #28 (`offshore_coastal`). Why is Morison output invalid here, and what theory replaces it?',
      solutionFa:
        'در اینجا نسبت $D/L = 16.0 / 70.1 = 0.228 > 0.20$ است؛ یعنی قطر سازه بیش از یک‌پنجم طول موج است. در این رژیم، سازه دیگر «عضو لاغر» نیست بلکه میدان موج را بازتاب و پراکنده می‌کند (Wave Diffraction) و فاز و فشار پیرامون استوانه به‌طور قابل‌ملاحظه‌ای تغییر می‌کند. برای چنین سازه‌های حجیمی باید از نظریهٔ پراش مک‌کمی–فوکس (MacCamy–Fuchs) یا حل‌گرهای عددی پتانسیل (مانند WAMIT / AQWA) استفاده کرد.',
      solutionEn:
        'Here $D/L = 16.0 / 70.1 = 0.228 > 0.20$: the structure exceeds one-fifth of the wavelength and is no longer hydrodynamically slender. It scatters and reflects the incident wave field (wave diffraction), altering pressure distribution and effective inertia. Large caissons require MacCamy–Fuchs analytical diffraction theory or 3D boundary-element panel codes (e.g., WAMIT/AQWA).',
    },
  ],
  summaryFa:
    'تحلیل سازه‌های دریایی بر حل رابطهٔ پراکندگی موج اری، تفکیک فاز $90^\\circ$ میان پسار ($H^2$ در تاج) و لختی ($H$ در گذر صفر)، یافتن قلهٔ هم‌فاز واقعی به جای جمع ساده و پایش دقیق دو مرز اعتبار ($D/L < 0.20$ و $H < 0.78\\,d$) استوار است.',
  summaryEn:
    'Offshore wave-force engineering rests on solving Airy dispersion, respecting the $90^\\circ$ phase shift between quadratic drag (crest) and linear inertia (zero-crossing), computing the true phased peak instead of a naive sum, and enforcing both validity bounds ($D/L < 0.20$ and $H < 0.78\\,d$).',
  references: [
    'DNV-RP-C205 (2021). Environmental Conditions and Environmental Loads. DNV.',
    'API RP 2A-WSD (2014). Planning, Designing, and Constructing Fixed Offshore Platforms — Working Stress Design.',
    'Sarpkaya, T. & Isaacson, M. (1981). Mechanics of Wave Forces on Offshore Structures. Van Nostrand Reinhold.',
  ],
  recommendedCalcId: 'special_structures_lab',
  recommendedSpecialMode: 'offshore_coastal',
  academicExt: {
    lastReviewedDate: '2026-12-20',
    standardDisclaimerFa:
      'محاسبات این درس و ابزار ۲۸ بر پایهٔ موج منظم خطی اری و معادلهٔ موریسون استوانهٔ لاغر در راستای آموزش مهندسی فراساحل است؛ طراحی اجرایی سکوها نیازمند طیف موج نامنظم (JONSWAP)، موج غیرخطی (Stokes 5th / Stream Function)، جریان دریایی همزمان، پاسخ دینامیکی–خستگی و کنترل آبشستگی است.',
    standardDisclaimerEn:
      'Calculations here and in Tool #28 apply regular linear Airy wave kinematics and slender-member Morison loading for engineering education; certified offshore design requires irregular wave spectra (JONSWAP), nonlinear wave theories, combined currents, dynamic fatigue, and scour protection.',
    interactiveSandboxType: 'special_offshore_morison_lab',
    beforeYouStartPrereqs: [
      {
        id: 'f11_off_pre1',
        conceptFa: 'تفاوت سرعت و شتاب در حرکت نوسانی ساده',
        conceptEn: 'Phase Difference Between Velocity & Acceleration in Harmonic Motion',
        quickCheckFa: 'اگر سرعت افقی $u(t) = u_{\\max}\\cos(\\theta)$ باشد، در لحظه‌ای که $u$ به بیشینه می‌رسد، شتاب $du/dt$ چه مقداری دارد؟',
        quickCheckEn: 'If horizontal velocity is $u(t) = u_{\\max}\\cos(\\theta)$, what is acceleration $du/dt$ at the exact instant $u$ peaks?',
        remedialTitleFa: 'مرور سریع اختلاف فاز ۹۰ درجه',
        remedialTitleEn: 'Quick 90° Phase-Shift Refresher',
        remedialBodyFa:
          'مشتق $\\cos(\\theta)$ متناسب با $\\sin(\\theta)$ است؛ بنابراین هرگاه سرعت در تاج موج بیشینه است ($\\cos 0^\\circ = 1$)، شتاب دقیقاً صفر است ($\\sin 0^\\circ = 0$). همین حقیقت فیزیکی اساس اختلاف فاز پسار و لختی در موریسون است.',
        remedialBodyEn:
          'The derivative of $\\cos(\\theta)$ scales with $\\sin(\\theta)$: whenever velocity peaks at the crest ($\\cos 0^\\circ = 1$), acceleration vanishes ($\\sin 0^\\circ = 0$). This exact $90^\\circ$ offset separates Morison drag and inertia.',
      },
      {
        id: 'f11_off_pre2',
        conceptFa: 'نیروی پسار هیدرودینامیکی ($F_D = \\frac{1}{2}\\rho C_D A u^2$)',
        conceptEn: 'Hydrodynamic Drag Force ($F_D = \\frac{1}{2}\\rho C_D A u^2$)',
        quickCheckFa: 'اگر سرعت جریان روی یک استوانه دو برابر شود، نیروی پسار چند برابر می‌شود؟',
        quickCheckEn: 'If flow velocity past a cylinder doubles, by what factor does drag force multiply?',
        remedialTitleFa: 'وابستگی درجه‌دوم پسار به سرعت و ارتفاع موج',
        remedialTitleEn: 'Quadratic Scaling of Drag with Velocity & Wave Height',
        remedialBodyFa:
          'چون پسار متناسب با $u^2$ است، دو برابر شدن سرعت (یا دو برابر شدن ارتفاع موج $H$) نیروی پسار را **$4$ برابر** می‌کند؛ در حالی که نیروی لختی متناسب با شتاب ($\\dot{u} \\propto H$) فقط **$2$ برابر** می‌شود.',
        remedialBodyEn:
          'Because drag scales with $u^2$, doubling velocity (or wave height $H$) multiplies drag by **$4\\times$**, whereas linear inertia ($\\dot{u} \\propto H$) only doubles (**$2\\times$**).',
      },
    ],
    interactiveWalkthroughs: [
      {
        id: 'f11_off_wt1',
        titleFa: 'گام‌به‌گام: کنترل قلهٔ هم‌فاز موریسون در موج مبنا و طوفان',
        titleEn: 'Guided Audit: Phased Morison Peak in Baseline vs. Storm Waves',
        level: 'intermediate',
        contextFa: 'شمع تک‌پایه به قطر $D = 1.4\\;\\text{m}$ در عمق $d = 18.0\\;\\text{m}$ تحت موج $T = 9.0\\;\\text{s}$ ($L = 101.75\\;\\text{m}$):',
        contextEn: 'Offshore monopile ($D = 1.4\\;\\text{m}$) in water depth $d = 18.0\\;\\text{m}$ under wave period $T = 9.0\\;\\text{s}$ ($L = 101.75\\;\\text{m}$):',
        steps: [
          {
            id: 'f11_off_wt1_s1',
            promptFa: 'در موج مبنا ($F_{D,\\max} = 27.8\\;\\text{kN}$ و $F_{I,\\max} = 56.0\\;\\text{kN}$)، بیشینهٔ واقعی هم‌فاز $F_{\\text{tot},\\max}$ چند کیلونیوتن است؟',
            promptEn: 'For the baseline wave ($F_{D,\\max} = 27.8\\;\\text{kN},\\; F_{I,\\max} = 56.0\\;\\text{kN}$), what is the true phased peak force $F_{\\text{tot},\\max}$ in kN?',
            inputType: 'number',
            expectedNumber: 56.0,
            tolerance: 1.0,
            unit: 'kN',
            hintFa: 'بررسی کن آیا $F_{I,\\max} \\ge 2F_{D,\\max}$ برقرار است؟ اگر بله، بیشینه دقیقاً در $\\theta^* = 90^\\circ$ برابر $F_{I,\\max}$ است.',
            hintEn: 'Check whether $F_{I,\\max} \\ge 2F_{D,\\max}$ holds. If so, the peak occurs at $\\theta^* = 90^\\circ$ with $F_{\\text{tot},\\max} = F_{I,\\max}$.',
            simplerExampleFa: 'اگر $F_{D,\\max}=10\\;\\text{kN}$ و $F_{I,\\max}=30\\;\\text{kN}$ باشد ($30 \\ge 20$)، بیشینهٔ هم‌فاز دقیقاً $30\\;\\text{kN}$ است.',
            simplerExampleEn: 'If $F_{D,\\max}=10\\;\\text{kN}$ and $F_{I,\\max}=30\\;\\text{kN}$ ($30 \\ge 20$), the true phased peak is $30\\;\\text{kN}$.',
            deeperNoteFa: 'دقت کن که در این حالت نیروی پسار $27.8\\;\\text{kN}$ هیچ افزایشی روی قلهٔ کل نمی‌گذارد چون در $\\theta=90^\\circ$ برابر صفر است!',
            deeperNoteEn: 'Notice that drag ($27.8\\;\\text{kN}$) adds zero to the peak total force here because drag vanishes at $\\theta = 90^\\circ$!',
            remedialNoteFa: 'چون $56.0 \\ge 2\\times 27.8 = 55.6$، قله دقیقاً برابر $56.0\\;\\text{kN}$ است.',
            remedialNoteEn: 'Since $56.0 \\ge 2\\times 27.8 = 55.6$, the true peak is exactly $56.0\\;\\text{kN}$.',
            solutionFa: '$F_{\\text{tot},\\max} = 56.0\\;\\text{kN}$ در $\\theta^* = 90^\\circ$.',
            solutionEn: '$F_{\\text{tot},\\max} = 56.0\\;\\text{kN}$ at $\\theta^* = 90^\\circ$.',
            solutionLatex: 'F_{I,\\max} = 56.0 \\ge 2 F_{D,\\max} = 55.5 \\implies F_{\\text{tot},\\max} = 56.0\\;\\text{kN}',
            misconceptions: [
              {
                matchRange: [81, 86],
                feedbackFa: 'عدد $83.8\\;\\text{kN}$ حاصل جمع مستقیم $F_D + F_I$ بدون توجه به اختلاف فاز $90^\\circ$ است! پسار در تاج موج و لختی در گذر صفر بیشینه می‌شوند، پس قلهٔ واقعی $56.0\\;\\text{kN}$ است.',
                feedbackEn: '$83.8\\;\\text{kN}$ is the erroneous direct sum $F_D + F_I$ ignoring the $90^\\circ$ phase shift! Drag peaks at crest and inertia at zero-crossing, giving a true peak of $56.0\\;\\text{kN}$.',
              },
            ],
          },
          {
            id: 'f11_off_wt1_s2',
            promptFa: 'در طوفان شدید ($H = 9.0\\;\\text{m}$ یعنی $2\\times$ مبنا)، پسار به $111.3\\;\\text{kN}$ و لختی به $112.1\\;\\text{kN}$ می‌رسد. بیشینهٔ واقعی هم‌فاز $F_{\\text{tot},\\max} = F_D + F_I^2/(4F_D)$ چند kN است؟',
            promptEn: 'In the doubled storm wave ($H = 9.0\\;\\text{m}$), $F_{D,\\max} = 111.3\\;\\text{kN}$ and $F_{I,\\max} = 112.1\\;\\text{kN}$. Compute the true phased peak $F_{\\text{tot},\\max} = F_D + F_I^2/(4F_D)$ in kN.',
            inputType: 'number',
            expectedNumber: 139.5,
            tolerance: 2.0,
            unit: 'kN',
            hintFa: 'محاسبه کن: $111.3 + 112.1^2 / (4 \\times 111.3)$.',
            hintEn: 'Evaluate $111.3 + 112.1^2 / (4 \\times 111.3)$.',
            simplerExampleFa: 'برای $F_D = F_I = 100\\;\\text{kN}$ داریم: $F_{\\max} = 100 + 100^2/400 = 125\\;\\text{kN}$ در $\\theta^*=30^\\circ$ (نه $200\\;\\text{kN}$).',
            simplerExampleEn: 'For $F_D = F_I = 100\\;\\text{kN}$, $F_{\\max} = 100 + 100^2/400 = 125\\;\\text{kN}$ at $\\theta^*=30^\\circ$ (not $200\\;\\text{kN}$).',
            deeperNoteFa: 'زاویهٔ قله به $\\theta^* = \\arcsin(112.1/222.6) = 30.2^\\circ$ بین تاج و گذر صفر منتقل شده است.',
            deeperNoteEn: 'The peak phase has shifted to $\\theta^* = \\arcsin(112.1/222.6) = 30.2^\\circ$ between crest and zero-crossing.',
            remedialNoteFa: '$111.3 + 12566.4 / 445.2 = 111.3 + 28.2 = 139.5\\;\\text{kN}$.',
            remedialNoteEn: '$111.3 + 12566.4 / 445.2 = 111.3 + 28.2 = 139.5\\;\\text{kN}$.',
            solutionFa: '$F_{\\text{tot},\\max} = 139.5\\;\\text{kN}$ در $\\theta^* = 30.2^\\circ$.',
            solutionEn: '$F_{\\text{tot},\\max} = 139.5\\;\\text{kN}$ at $\\theta^* = 30.2^\\circ$.',
            solutionLatex: 'F_{\\text{tot},\\max} = 111.3 + \\frac{112.1^2}{4(111.3)} = 139.5\\;\\text{kN}',
            misconceptions: [
              {
                matchRange: [218, 228],
                feedbackFa: 'عدد $223.4\\;\\text{kN}$ دوباره جمع مستقیم بدون اختلاف فاز است! از فرمول هم‌فاز $F_D + F_I^2/(4F_D)$ استفاده کن تا به $139.5\\;\\text{kN}$ برسی.',
                feedbackEn: '$223.4\\;\\text{kN}$ is again the naive direct sum! Apply the exact phased formula $F_D + F_I^2/(4F_D) = 139.5\\;\\text{kN}$.',
              },
            ],
          },
        ],
      },
    ],
    tieredExercises: [
      {
        id: 'f11_off_q1',
        category: 'quiz',
        categoryFa: 'مفهومی — اختلاف فاز موریسون',
        categoryEn: 'Conceptual — Morison Phase Shift',
        questionFa: 'در یک موج منظم خطی اری روی شمع عمودی لاغر، نیروی پسار و نیروی لختی به ترتیب در کدام فازهای موج به بیشینهٔ خود می‌رسند؟',
        questionEn: 'Under a linear Airy wave on a slender vertical monopile, at which wave phases do Morison drag and inertia individually peak?',
        optionsFa: [
          'هر دو هم‌زمان دقیقاً زیر تاج موج ($\\theta = 0^\\circ$)',
          'پسار زیر تاج موج ($\\theta = 0^\\circ$) و لختی در گذر صفر سطح آب ($\\theta = 90^\\circ$)',
          'لختی زیر تاج موج ($\\theta = 0^\\circ$) و پسار در درهٔ موج ($\\theta = 180^\\circ$)',
          'هر دو هم‌زمان در گذر صفر سطح آب ($\\theta = 90^\\circ$)',
        ],
        optionsEn: [
          'Both simultaneously right beneath the wave crest ($\\theta = 0^\\circ$)',
          'Drag at the wave crest ($\\theta = 0^\\circ$) and inertia at the zero-crossing ($\\theta = 90^\\circ$)',
          'Inertia at the wave crest ($\\theta = 0^\\circ$) and drag at the wave trough ($\\theta = 180^\\circ$)',
          'Both simultaneously at the zero-crossing ($\\theta = 90^\\circ$)',
        ],
        correctIndex: 1,
        solutionFa:
          'سرعت افقی مداری زیر تاج موج ($\\theta = 0^\\circ$) بیشینه است و پسار را بیشینه می‌کند، در حالی که شتاب افقی با $90^\\circ$ اختلاف فاز در گذر صفر ($\\theta = 90^\\circ$) بیشینه شده و نیروی لختی را به اوج می‌رساند.',
        solutionEn:
          'Horizontal orbital velocity peaks under the crest ($\\theta = 0^\\circ$), maximizing drag, while horizontal acceleration peaks $90^\\circ$ away at the zero-crossing ($\\theta = 90^\\circ$), maximizing inertia.',
      },
      {
        id: 'f11_off_q2',
        category: 'quiz',
        categoryFa: 'مرزهای اعتبار مدل',
        categoryEn: 'Model Validity Bounds',
        questionFa: 'کدام شرط هندسی نشان می‌دهد معادلهٔ موریسون (عضو لاغر) دیگر معتبر نیست و باید از نظریهٔ پراش موج (Diffraction) استفاده شود؟',
        questionEn: 'Which geometric threshold signals that slender-member Morison theory breaks down and wave diffraction theory must be used?',
        optionsFa: [
          '$D/L \\ge 0.20$ (قطر سازه بزرگ‌تر از یک‌پنجم طول موج)',
          '$d/L \\ge 0.50$ (رژیم آب عمیق)',
          '$KC > 10$ (رژیم ترکیبی)',
          '$C_M = 2.0$ (ضریب لختی تئوری استوانه)',
        ],
        optionsEn: [
          '$D/L \\ge 0.20$ (structural diameter exceeds one-fifth of wavelength)',
          '$d/L \\ge 0.50$ (deep-water depth regime)',
          '$KC > 10$ (mixed drag–inertia regime)',
          '$C_M = 2.0$ (theoretical cylinder inertia coefficient)',
        ],
        correctIndex: 0,
        solutionFa:
          'وقتی نسبت قطر سازه به طول موج به $D/L \\ge 0.20$ می‌رسد (مانند کیسون‌های بتنی بزرگ)، حضور سازه میدان موج را پراکنده می‌کند و نظریهٔ پراش مک‌کمی–فوکس جایگزین معادلهٔ موریسون می‌شود.',
        solutionEn:
          'Once $D/L \\ge 0.20$ (typical of large concrete gravity caissons), the structure scatters the incident wave field and MacCamy–Fuchs diffraction theory replaces Morison.',
      },
    ],
    crossFacultyLinks: [
      {
        facultyId: 'fac08',
        lessonId: 'f8_fluids',
        labelFa: 'مکانیک سیالات و نیروی پسار (دانشکده ۸)',
        labelEn: 'Fluid Mechanics & Hydrodynamic Drag (Fac. 8)',
        relationFa: 'پایهٔ معادلات پتانسیل موج، جدایش جریان و ضریب پسار استوانه ($C_D$)',
        relationEn: 'Potential flow waves, boundary-layer separation, and cylinder drag coefficient $C_D$',
        direction: 'prerequisite',
      },
      {
        facultyId: 'fac07',
        lessonId: 'f7_dynamics',
        labelFa: 'دینامیک سازه‌ها و پاسخ هارمونیک (دانشکده ۷)',
        labelEn: 'Structural Dynamics & Harmonic Response (Fac. 7)',
        relationFa: 'ارزیابی تشدید و خستگی چرخه‌ای تک‌پایه زیر بسامد امواج دریایی',
        relationEn: 'Resonance and cyclic fatigue of offshore monopiles under wave frequencies',
        direction: 'bidirectional',
      },
      {
        facultyId: 'fac11',
        lessonId: 'f11_coastal',
        labelFa: 'مهندسی سواحل: فرسایش، کم‌عمق‌شدگی و موج‌شکن‌ها (CE-999)',
        labelEn: 'Coastal Engineering: Erosion, Shoaling & Breakwaters (CE-999)',
        relationFa: 'گذار از شمع فراساحلی در آب میانی به شکست موج ساحلی، انتقال رسوب و حفاظت خط ساحل',
        relationEn: 'Transition from offshore monopiles to nearshore shoaling, littoral drift, and shoreline defense',
        direction: 'application',
      },
    ],
  },
};
