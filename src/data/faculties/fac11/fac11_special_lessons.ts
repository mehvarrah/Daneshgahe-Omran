import type { StandardUniversityLesson } from '../../university_lessons_types';
import { F11_BRIDGES_LESSON } from './f11_bridges_lesson';
import { F11_BRIDGE_DESIGN_LESSON } from './f11_bridge_design_lesson';
import { F11_TUNNELS_LESSON } from './f11_tunnels_lesson';
import { F11_UNDERGROUND_LESSON } from './f11_underground_lesson';
import { F11_TALL_LESSON } from './f11_tall_lesson';
import { F11_INDUSTRIAL_LESSON } from './f11_industrial_lesson';

export const FAC11_SPECIAL_LESSONS: Record<string, StandardUniversityLesson> = {
  f11_bridges: F11_BRIDGES_LESSON,

  f11_bridge_design: F11_BRIDGE_DESIGN_LESSON,

  f11_tunnels: F11_TUNNELS_LESSON,

  f11_underground: F11_UNDERGROUND_LESSON,

  f11_tall: F11_TALL_LESSON,

  f11_industrial: F11_INDUSTRIAL_LESSON,

  f11_offshore: {
    subtopicId: 'f11_offshore',
    facultyId: 'fac11',
    code: 'CE-996',
    titleFa: 'سازه‌های دریایی و مهندسی سواحل: نظریه موج خطی اری، معادله موریسون و شمع‌های فراساحلی',
    titleEn: 'Offshore & Coastal Engineering: Airy Linear Wave Dispersion & Morison Hydrodynamic Pile Forces',
    prerequisitesFa: ['هیدرولیک و مکانیک سیالات (دانشکده ۸)', 'دینامیک سازه (دانشکده ۷)'],
    prerequisitesEn: ['Fluid mechanics (Fac. 8)', 'Structural dynamics (Fac. 7)'],
    learningObjectivesFa: [
      'حل معادله پراکندگی موج خطی ($\\omega^2 = gk\\tanh(kd)$) برای تعیین طول موج $L$، سرعت انتشار و تفکیک آب عمیق/میانی/کم‌عمق.',
      'محاسبه پروفیل سرعت و شتاب مداری ذرات آب از کف دریا تا سطح آزاد بر پایه نظریه اری (Airy).',
      'ترکیب نیروی پسار (Drag) و لختی (Inertia) با **معادله موریسون** و یافتن بیشینه نیروی هم‌فاز روی تک‌شمع (Monopile) اسکله یا سکوی نفتی.',
    ],
    learningObjectivesEn: [
      'Solve Airy linear wave dispersion $\\omega^2 = gk\\tanh(kd)$ across deep, intermediate, and shallow waters.',
      'Evaluate horizontal orbital water-particle velocity and acceleration profiles with depth.',
      'Compute Morison hydrodynamic drag and inertia forces on slender offshore monopiles and jacket legs.',
    ],
    introductionFa:
      'در طراحی سکوهای ثابت نفتی (Jacket)، توربین‌های بادی فراساحلی (Monopile)، موج‌شکن‌ها و اسکله‌های بندری، نیروی غالب برخلاف خشکی نه زلزله، بلکه ضربه‌های بی‌وقفه امواج توفانی و جریان‌های جزرومدی اقیانوس است.',
    introductionEn:
      'Offshore jackets, coastal piers, and marine wind monopiles resist relentless hydrodynamic storm-wave drag and inertial forces governed by ocean wave mechanics.',
    conceptualExplanationFa: [
      'برخلاف تصور رایج، ذرات آب در موج پیش‌رونده جلو نمی‌روند بلکه روی مدارهای بسته دایره‌ای (در آب عمیق $d/L \\ge 0.5$) یا بیضی (در آب کم‌عمق) می‌چرخند. رابطه غیرخطی **پراکندگی اری** طول موج $L$ را به پریود موج $T$ و عمق بستر $d$ پیوند می‌دهد.',
      'معادله مشهور **موریسون** نیروی افقی وارد به واحد طول یک عضو استوانه‌ای لاغر ($D/L < 0.2$) را جمع دو ترم می‌داند: **نیروی پسار ($f_D \\propto u|u|$)** ناشی از اصطکاک و جدایش جریان، و **نیروی لختی ($f_I \\propto \\dot{u}$)** ناشی از شتاب‌گیری آب پیرامون شمع.',
      'نکته ظریف آن است که $u$ و $\\dot{u}$ ۹۰ درجه اختلاف فاز دارند: بیشینه سرعت و پسار دقیقاً زیر **تاج موج ($\\theta=0^\\circ$)** و بیشینه شتاب و لختی هنگام عبور از **تراز میانگین ($\\theta=90^\\circ$)** رخ می‌دهد؛ لذا بیشینه برش کل شمع در زاویه فاز میانی به دست می‌آید.',
    ],
    conceptualExplanationEn: [
      'Airy wave dispersion solves wavelength $L$ from period $T$ and seabed depth $d$, separating deep-water circular orbits from shallow-water ellipses.',
      'Morison equation sums nonlinear velocity-squared drag ($f_D$) and acceleration-proportional inertia ($f_I$) per unit pile length.',
      'Because crest velocity and zero-crossing acceleration are $90^\\circ$ out of phase, peak total pile force occurs at an intermediate phase angle $\\theta$.',
    ],
    definitions: [
      { termFa: 'رابطه پراکندگی اری ($Dispersion$)', termEn: 'Airy Wave Dispersion', defFa: 'معادله ضمنی ارتباط فرکانس موج، عدد موج ($k=2\\pi/L$) و عمق آب: $\\omega^2 = gk\\tanh(kd)$.', defEn: 'Implicit relation tying wave angular frequency $\\omega$, wavenumber $k$, and water depth $d$.' },
      { termFa: 'عدد کولگان–کارپنتر ($KC$)', termEn: 'Keulegan–Carpenter Number', defFa: 'کمیت بی‌بعد $KC = u_{\\max}T/D$ که نشان می‌دهد نیروی پسار حاکم است ($KC > 15$) یا نیروی لختی ($KC < 5$).', defEn: 'Dimensionless ratio gauging drag dominance ($KC>15$) vs. inertia dominance ($KC<5$).' },
    ],
    formulas: [
      { nameFa: 'رابطه پراکندگی موج خطی و بیشینه سرعت سطح آب', nameEn: 'Wave Dispersion & Surface Orbital Velocity', latex: '\\left(\\frac{2\\pi}{T}\\right)^2 = g\\,k\\tanh(k\\,d),\\qquad u_{\\max}(z=0) = \\frac{\\pi H}{T}\\coth(k\\,d)', symbolsFa: '$H$: ارتفاع موج از قعر تا تاج، $T$: پریود موج ($\\text{s}$)، $d$: عمق آب ($\\text{m}$).', symbolsEn: '$H$: wave height, $T$: period, $d$: water depth, $k = 2\\pi/L$.' },
      { nameFa: 'معادله موریسون برای نیروی موج روی واحد طول شمع استوانه‌ای', nameEn: 'Morison Hydrodynamic Force Equation', latex: 'f(z,t) = \\frac{1}{2}\\rho\\,C_D\\,D\\,u|u| + \\rho\\,C_M\\left(\\frac{\\pi D^2}{4}\\right)\\frac{\\partial u}{\\partial t}', symbolsFa: '$C_D \\approx 0.7\\text{–}1.2$: ضریب پسار، $C_M \\approx 1.6\\text{–}2.0$: ضریب لختی (جرم افزوده)، $\\rho \\approx 1025\\;\\text{kg/m}^3$.', symbolsEn: '$C_D$: drag coefficient, $C_M$: inertia coefficient, $D$: pile outer diameter.' },
    ],
    units: [
      { quantityFa: 'شدت نیروی موج ($f_D, f_I$)', quantityEn: 'Line Force Intensity', siUnit: 'kN/m', noteFa: 'برای یافتن برش پایه شمع در عمق از $-d$ تا تاج انتگرال گرفته می‌شود', noteEn: 'Integrated over submerged height for base shear' },
      { quantityFa: 'حد شکست موج ($H_b$)', quantityEn: 'Depth Breaking Limit', siUnit: 'm', noteFa: 'در مهندسی سواحل امواج با $H > 0.78d$ قبل از رسیدن می‌شکنند', noteEn: 'Shoaling waves break roughly around $H \\approx 0.78d$' },
    ],
    workedExample: {
      titleFa: 'تحلیل طول موج خطی و کل نیروی موریسون روی تک‌شمع فراساحلی ۱.۴ متری',
      titleEn: 'Wave Dispersion & Total Morison Pile Force on a 1.4 m Offshore Monopile',
      givenFa: 'یک تک‌شمع با قطر $D=1.4\\;\\text{m}$ در آب به عمق $d=18\\;\\text{m}$ ($\\rho=1025\\;\\text{kg/m}^3$) تحت موج توفانی با ارتفاع $H=4.5\\;\\text{m}$ و پریود $T=9.0\\;\\text{s}$ قرار دارد ($C_D=1.05, C_M=2.0$). طول موج $L$، سرعت سطح و کل نیروی افقی شمع را بیابید.',
      givenEn: 'Find wavelength $L$, surface $u_{\\max}$, and peak depth-integrated Morison force on a $D=1.4\\;\\text{m}$ pile in $d=18\\;\\text{m}$ water for $H=4.5\\;\\text{m}, T=9.0\\;\\text{s}, C_D=1.05, C_M=2.0$.',
      steps: [
        { fa: 'حل معادله پراکندگی اری ($\\omega = 2\\pi/9 = 0.698\\;\\text{rad/s}$):', en: 'Solve dispersion iteratively:', latex: 'L = 104.3\\;\\text{m}\\;\\left(\\frac{d}{L}=0.173\\;\\text{Intermediate}\\right),\\qquad u_{\\max} = \\frac{\\pi(4.5)}{9}\\coth(1.084) = 1.98\\;\\text{m/s}' },
        { fa: 'شدت سطحی و انتگرال عمقی بیشینه نیروی کل موریسون:', en: 'Peak surface intensity and total integrated pile force:', latex: 'f_{D,\\max} = 2.93\\;\\text{kN/m},\\quad f_{I,\\max} = 4.38\\;\\text{kN/m} \\implies F_{\\text{total},\\max} = 60.4\\;\\text{kN}' },
      ],
      answerFa: 'طول موج برابر $104.3\\;\\text{m}$ (عمق میانی)، سرعت مداری سطح $1.98\\;\\text{m/s}$ و کل نیروی موج موریسون روی شمع برابر $60.4\\;\\text{kN}$ است.',
      answerEn: 'Wavelength is $104.3\\;\\text{m}$ (intermediate depth), surface speed $1.98\\;\\text{m/s}$, and peak total Morison force is $60.4\\;\\text{kN}$.',
    },
    diagramType: 'spec_offshore_wave',
    diagramCaptionFa: 'پروفیل موج خطی، عمق آب و توزیع نیروی موریسون از تراز سطح آزاد تا بستر دریا.',
    diagramCaptionEn: 'Sinusoidal surface profile and depth-decaying Morison wave force on an offshore pile.',
    commonMistakesFa: ['استفاده از فرمول آب عمیق ($L_0 = 1.56T^2$) در آب‌های ساحلی میانی و کم‌عمق که طول موج و نیروهای بستر را با خطای شدید تخمین می‌زند.', 'جمع جبری مستقیم $F_{D,\\max} + F_{I,\\max}$ بدون در نظر گرفتن اختلاف فاز ۹۰ درجه‌ای بین سرعت و شتاب.'],
    commonMistakesEn: ['Applying deep-water wavelength $1.56 T^2$ blindly inside intermediate coastal depths.', 'Directly adding peak drag and peak inertia forces without accounting for their $90^\\circ$ phase shift.'],
    practicalNotesFa: ['مد چهارم ابزار ۲۷ (`offshore_coastal`) معادله پراکندگی اری و انتگرال دقیق عمقی موریسون را به‌طور خودکار بهینه می‌کند.'],
    practicalNotesEn: ['Run iterative Airy dispersion and phased Morison pile integration inside Tool #27 Mode 4 (`offshore_coastal`).'],
    exercises: [
      {
        id: 'f11_ex_off1',
        questionFa: 'اگر در همان عمق ۱۸ متری، ارتفاع موج توفانی دو برابر شود ($H=9.0\\;\\text{m}$)، نیروی پسار چند برابر و نیروی لختی چند برابر می‌شود؟',
        questionEn: 'If wave height doubles ($2H$) at constant period and depth, by what factors do drag and inertia forces scale?',
        solutionFa: 'سرعت مداری خطی است و ۲ برابر می‌شود؛ لذا پسار ($\\propto u^2$) چهار برابر ($4\\times$) و لختی ($\\propto a$) دو برابر ($2\\times$) افزایش می‌یابد.',
        solutionEn: 'Orbital velocity doubles, scaling quadratic drag by $4\\times$ while linear inertia scales by $2\\times$.',
        solutionLatex: 'f_D \\propto H^2 \\;(4\\times),\\qquad f_I \\propto H \\;(2\\times)',
      },
    ],
    summaryFa: 'محاسبه دقیق طول موج بر پایه رابطه پراکندگی اری و ترکیب فازی موریسون پایه ایمنی سازه‌های فراساحلی و بندری است.',
    summaryEn: 'Accurate Airy wave dispersion and phased Morison force integration safeguard offshore and coastal marine structures.',
    references: ['API RP 2A-WSD Planning, Designing & Constructing Fixed Offshore Platforms; Dean, R.G. Water Wave Mechanics; USACE Shore Protection Manual.'],
    recommendedCalcId: 'special_structures_lab',
    recommendedSpecialMode: 'offshore_coastal',
  },

  f11_special: {
    subtopicId: 'f11_special',
    facultyId: 'fac11',
    code: 'CE-997',
    titleFa: 'سازه‌های خاص: پوسته‌های جدارنازک کروی، گنبدها، رینگ کششی و سازه‌های کابلی/غشایی',
    titleEn: 'Special Structures: Thin Shell Membranes, Spherical Domes, Ring Beams & Cable/Tensile Roofs',
    prerequisitesFa: ['مخازن جدارنازک (فصل ۱۴)', 'لمینت‌ها و مصالح پیشرفته'],
    prerequisitesEn: ['Thin-walled shells (Ch. 14)', 'Composite laminae (Adv.)'],
    learningObjectivesFa: [
      'درک برتری راندمان «رفتار غشایی خالص» در پوسته‌های دوحالتی (گنبد کروی و هذلولوی–سهموی Hypar) نسبت به خمش دال مسطح.',
      'محاسبه نیروهای نصف‌النهاری ($N_\\phi$)، حلقوی ($N_\\theta$)، کشش رینگ پیرامونی و تغییر علامت تنش حلقوی در زاویه بحرانی $51.82^\\circ$.',
      'کنترل پدیده حساس کمانش غیرخطی پوسته‌های نازک ($q_{\\text{cr}}$ با ضریب تقلیل نقص هندسی) در کنار تحلیل کابل سهموی.',
    ],
    learningObjectivesEn: [
      'Explain why doubly curved thin shells achieve extreme span-to-thickness efficiency via pure membrane forces.',
      'Compute dome meridional thrust $N_\\phi$, hoop force $N_\\theta$, transition angle $51.82^\\circ$, and base ring-beam tension.',
      'Assess imperfection-sensitive thin-shell buckling pressure $q_{\\text{cr}}$ alongside parabolic cable sag geometry.',
    ],
    introductionFa:
      'چگونه یک گنبد بتنی به ضخامت تنها ۸ تا ۱۲ سانتی‌متر (نسبت ضخامت به دهانه کمتر از پوسته تخم‌مرغ!) می‌تواند دهانه ۶۰ متری یک ورزشگاه یا سالن همایش را بدون حتی یک ستون میانی بپوشاند؟ راز آن در انتقال بار از طریق تنش‌های محوری درون‌صفحه (Membrane Action) نه خمش است.',
    introductionEn:
      'Doubly curved thin concrete domes and tensile cable-membrane roofs span vast arenas with paper-thin thickness ratios by converting gravity into in-plane membrane action.',
    conceptualExplanationFa: [
      'در یک **پوسته کروی جدارنازک** تحت بار ثقلی یکنواخت $q$ روی سطح، نیروی نصف‌النهاری $N_\\phi$ از تاج تا تکیه‌گاه همواره **فشاری** است؛ اما نیروی حلقوی $N_\\theta$ تا زاویه $\\phi = 51.82^\\circ$ فشاری بوده و در زوایای تندتر ($\\phi > 51.82^\\circ$) به **کشش محیطی** تبدیل می‌شود!',
      'در لبه پایینی گنبد، رانش مایل $N_\\phi$ باید توسط یک **تیر رینگ کششی محیطی** ($T_{\\text{ring}}$) مهار شود تا لبه‌های گنبد به بیرون باز نشوند.',
      'نکته حیاتی در طراحی پوسته‌های جدارنازک بتنی یا آلومینیومی آن است که تنش فشاری غشایی معمولاً بسیار پایین است ($1\\text{–}4\\;\\text{MPa}$)، اما **کمانش ناگهانی پوسته** به دلیل نقص‌های هندسی ساخت و خزش بتن، طراحی را کنترل می‌کند.',
    ],
    conceptualExplanationEn: [
      'Under uniform dead weight, spherical dome meridional thrust $N_\\phi$ remains purely compressive while hoop force $N_\\theta$ switches from compression to tension beyond $\\phi = 51.82^\\circ$.',
      'A peripheral ring beam absorbs the outward horizontal thrust component $N_\\phi\\cos\\phi$ across the dome base.',
      'Thin shells fail by imperfection-sensitive snap-through buckling rather than pure crushing, requiring strict empirical knockdown safety factors.',
    ],
    definitions: [
      { termFa: 'عملکرد غشایی ($Membrane\\;Action$)', termEn: 'Shell Membrane Action', defFa: 'تحمل بارهای عمود بر سطح پوسته صرفاً با نیروهای کششی/فشاری مماس بر سطح و بدون ایجاد لنگر خمشی قابل ملاحظه.', defEn: 'Carrying surface loads through pure in-plane axial and shear stress resultants without bending.' },
      { termFa: 'ضریب تقلیل نقص هندسی ($Knockdown$)', termEn: 'Buckling Knockdown Factor', defFa: 'ضریبی تجربی ($\\sim 0.15\\text{–}0.30$) برای کاهش فشار کمانش تئوری خطی اویلر پوسته‌ها ناشی از ناصافی قالب و خزش بتن.', defEn: 'Empirical reduction multiplier accounting for real-world imperfection sensitivity in shell buckling.' },
    ],
    formulas: [
      { nameFa: 'نیروهای غشایی گنبد کروی تحت وزن یکنواخت $q$', nameEn: 'Spherical Dome Membrane Forces', latex: 'N_\\phi = \\frac{-q\\,R}{1+\\cos\\phi},\\qquad N_\\theta = -q\\,R\\left(\\cos\\phi - \\frac{1}{1+\\cos\\phi}\\right),\\qquad T_{\\text{ring}} = |N_\\phi|R\\sin\\phi\\cos\\phi', symbolsFa: '$R$: شعاع انحنای گنبد ($\\text{m}$)، $\\phi$: زاویه از راس تاج تا لبه.', symbolsEn: '$R$: sphere radius (m); $\\phi$: half-opening angle from apex.' },
      { nameFa: 'فشار بحرانی کمانش پوسته‌های کروی جدارنازک', nameEn: 'Knockdown Thin-Shell Buckling Capacity', latex: 'q_{\\text{cr}} \\approx 0.25\\,E\\left(\\frac{t}{R}\\right)^2', symbolsFa: '$t$: ضخامت پوسته، $E$: مدول الاستیسیته کوتاه/بلندمدت پوسته.', symbolsEn: '$t$: shell thickness, $E$: effective shell modulus.' },
    ],
    units: [
      { quantityFa: 'نیروی غشایی ($N_\\phi, N_\\theta$)', quantityEn: 'Membrane Force Resultant', siUnit: 'kN/m', noteFa: 'تقسیم بر ضخامت بر حسب $\\text{mm}$ مستقیماً تنش به $\\text{MPa}$ می‌دهد', noteEn: 'Divide $\\text{kN/m}$ by thickness in mm directly for MPa' },
      { quantityFa: 'رینگ کششی پای گنبد ($T_{\\text{ring}}$)', quantityEn: 'Ring Tension', siUnit: 'kN', noteFa: 'در گنبدهای بتنی اغلب پس‌کشیده می‌شود تا ترک نخورد', noteEn: 'Often post-tensioned to keep concrete uncracked' },
    ],
    workedExample: {
      titleFa: 'تحلیل غشایی، نیروی رینگ محیطی و کمانش گنبد بتنی ۲۸ متری',
      titleEn: 'Membrane Forces, Ring Tension & Buckling of a 28 m Spherical Concrete Dome',
      givenFa: 'یک گنبد کروی بتنی با شعاع $R=28\\;\\text{m}$، نیم‌زاویه بازشدگی $\\phi=38^\\circ$، ضخامت $t=120\\;\\text{mm}$ و مدول $E=28\\;\\text{GPa}$ تحت بار سطحی کل $q=4.5\\;\\text{kPa}$ است. مقادیر $N_\\phi$، $T_{\\text{ring}}$ و ضریب اطمینان کمانش را محاسبه کنید.',
      givenEn: 'Given spherical dome $R=28\\;\\text{m}, \\phi=38^\\circ, t=120\\;\\text{mm}, E=28\\;\\text{GPa}, q=4.5\\;\\text{kPa}$, compute $N_\\phi$, $T_{\\text{ring}}$, and $FS_{\\text{buckling}}$.',
      steps: [
        { fa: 'نیروهای غشایی نصف‌النهاری و کشش رینگ پای گنبد:', en: 'Compute edge meridional thrust and base ring tension:', latex: 'N_\\phi = \\frac{-4.5(28)}{1+\\cos 38^\\circ} = -70.5\\;\\text{kN/m},\\qquad T_{\\text{ring}} = 70.5(28)\\sin 38^\\circ\\cos 38^\\circ = 957.9\\;\\text{kN}' },
        { fa: 'برآورد فشار بحرانی کمانش پوسته با ضریب نقص ۰.۲۵:', en: 'Evaluate knockdown shell buckling capacity:', latex: 'q_{\\text{cr}} = 0.25(28\\times 10^6)\\left(\\frac{0.12}{28}\\right)^2 = 128.6\\;\\text{kPa} \\implies FS_{\\text{buckling}} = \\frac{128.6}{4.5} = 28.6' },
      ],
      answerFa: 'فشار لبه گنبد تنها $70.5\\;\\text{kN/m}$ ($0.59\\;\\text{MPa}$)، کشش رینگ محیطی $957.9\\;\\text{kN}$ و ضریب اطمینان کمانش پوسته برابر $28.6$ است.',
      answerEn: 'Edge compression is just $0.59\\;\\text{MPa}$, base ring tension is $957.9\\;\\text{kN}$, and shell buckling safety factor is $28.6$.',
    },
    diagramType: 'spec_shell_cable',
    diagramCaptionFa: 'انتقال نیروهای غشایی گنبد کروی به رینگ کششی پیرامونی و مدل کابل سهموی معلق.',
    diagramCaptionEn: 'Spherical dome membrane thrust ring alongside parabolic suspended cable span.',
    commonMistakesFa: ['فراموش کردن خمش موضعی لبه (Edge Disturbance Bending) در محل اتصال پوسته بسیار نازک به رینگ صلب که نیازمند ضخیم‌شدگی تدریجی لبه پوسته است.', 'رها کردن گنبد با زاویه بیشتر از ۵۱.۸ درجه بدون میلگرد حلقوی کششی در یک‌سوم پایینی.'],
    commonMistakesEn: ['Neglecting edge-disturbance bending moments at stiff ring-beam junctions without gradual shell thickening.', 'Omitting circumferential tension steel below $\\phi = 51.82^\\circ$ in tall spherical domes.'],
    practicalNotesFa: ['برای تحلیل همزمان گنبدهای کروی و کابل‌های معلق می‌توانید از مد پنجم ابزار ۲۷ (`shell_cable_spatial`) و همچنین مبحث پیشرفته لمینت‌های کامپوزیت استفاده کنید.'],
    practicalNotesEn: ['Explore dome buckling and ring tension in Tool #27 Mode 5 (`shell_cable_spatial`) alongside the Advanced Composites lab.'],
    exercises: [
      {
        id: 'f11_ex_sp1',
        questionFa: 'در یک گنبد کروی دقیقاً در چه زاویه‌ای ($\\phi$) از راس گنبد، نیروی حلقوی $N_\\theta$ صفر می‌شود؟',
        questionEn: 'At what opening angle $\\phi$ measured from the apex does spherical dome hoop force $N_\\theta$ equal zero?',
        solutionFa: 'با صفر گذاشتن $\\cos\\phi - 1/(1+\\cos\\phi) = 0$ معادله $\\cos^2\\phi + \\cos\\phi - 1 = 0$ به دست می‌آید که ریشه مثبت آن $\\cos\\phi = (\\sqrt{5}-1)/2 = 0.618$ و $\\phi = 51.83^\\circ$ است.',
        solutionEn: 'Solving $\\cos^2\\phi + \\cos\\phi - 1 = 0$ gives the golden ratio $\\cos\\phi = 0.618$, or $\\phi = 51.83^\\circ$.',
        solutionLatex: '\\cos\\phi = \\frac{\\sqrt{5}-1}{2} \\approx 0.6180 \\implies \\phi \\approx 51.83^\\circ',
      },
    ],
    summaryFa: 'پوسته‌های دوحالتی و سازه‌های کششی–کابلی با جایگزینی خمش توسط نیروهای خالص درون‌صفحه و کششی، بیشترین دهانه را با کمترین مصالح پوشش می‌دهند.',
    summaryEn: 'Doubly curved shells and tensile cables replace inefficient bending with pure axial/membrane action for ultra-efficient long spans.',
    references: ['Billington, D.P. Thin Shell Concrete Structures; Zingoni, A. Shell Structures in Civil Engineering; Leonhardt, F. Bridges & Cable Roofs.'],
    recommendedCalcId: 'special_structures_lab',
    recommendedSpecialMode: 'shell_cable_spatial',
  },
};
