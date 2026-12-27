import type { AdvancedTopicRichGuide } from '../../contracts/advanced_topics';

export const ADVANCED_TOPICS_EXTRA_GUIDES: Record<string, AdvancedTopicRichGuide> = {
  curved_beams: {
    parameters: [
      {
        symbol: '\\bar{r}',
        nameFa: 'شعاع انحنای مرکز سطح مقطع',
        nameEn: 'Centroidal Radius of Curvature',
        unit: 'mm',
        meaningFa: 'فاصله مرکز انحنای تیر منحنی تا مرکز سطح (Centroid) مقطع عرضی.',
        meaningEn: 'Distance from the center of curvature to the geometric centroid of the cross-section.',
      },
      {
        symbol: 'R',
        nameFa: 'شعاع محور خنثی (Neutral Axis Radius)',
        nameEn: 'Neutral Axis Radius',
        unit: 'mm',
        meaningFa: 'به دلیل کوتاه‌تر بودن الیاف داخلی، محور خنثی به سمت مرکز انحنا جابه‌جا می‌شود: $R = A / \\int (dA/r) < \\bar{r}$.',
        meaningEn: 'Because inner fibers are shorter, the neutral axis shifts inward toward the center of curvature: $R = A / \\int (dA/r) < \\bar{r}$.',
      },
      {
        symbol: 'e = \\bar{r} - R',
        nameFa: 'خروج از مرکزیت محور خنثی',
        nameEn: 'Neutral-Axis Shift Eccentricity',
        unit: 'mm',
        meaningFa: 'فاصله بین مرکز سطح و محور خنثی؛ هرچه نسبت $r_i/h$ کوچک‌تر (انحنا تندتر) باشد، $e$ بزرگ‌تر و تمرکز تنش داخلی شدیدتر می‌شود.',
        meaningEn: 'Offset between centroid and neutral axis; smaller $r_i/h$ (tighter curvature) increases $e$ and amplifies inner-fiber stress.',
      },
      {
        symbol: '\\sigma_\\theta(r)',
        nameFa: 'تنش خمشی هذلولوی وینکلر–باخ',
        nameEn: 'Winkler–Bach Hyperbolic Bending Stress',
        unit: 'MPa',
        meaningFa: 'توزیع غیرخطی (هذلولوی) تنش نرمال روی مقطع تیر منحنی که در الیاف داخلی بسیار بزرگ‌تر از فرمول تیر مستقیم ($My/I$) است.',
        meaningEn: 'Nonlinear hyperbolic normal stress distribution across the depth, dramatically exceeding straight-beam $My/I$ at the inner radius.',
      },
    ],
    lessonSections: [
      {
        titleFa: '۱. چرا فرمول تیر مستقیم ($My/I$) در قلاب جرثقیل و قوس‌ها خطای خطرناک دارد؟',
        titleEn: '1. Why Straight-Beam Theory ($My/I$) Fails on Hooks and Tight Arches',
        bodyFa:
          'در تیر مستقیم، طول اولیه تمام الیاف طولی برابر است و بنابراین کرنش و تنش خطی توزیع می‌شوند. اما در یک تیر منحنی، الیاف نزدیک به مرکز انحنا ($r = r_i$) طول قوس اولیه کوتاه‌تری ($r_i\\,d\\theta$) نسبت به الیاف بیرونی ($r_o\\,d\\theta$) دارند. در نتیجه یک چرخش یکسان $d\\phi$ کرنش بسیار بزرگ‌تری در الیاف داخلی ایجاد می‌کند و توزیع تنش به جای خط مستقیم، یک منحنی هذلولوی ($\\propto (R-r)/r$) می‌شود.',
        bodyEn:
          'In a straight beam, all fibers share identical initial length, producing linear strain. In a curved beam, inner fibers have shorter arc length ($r_i\\,d\\theta$) than outer fibers ($r_o\\,d\\theta$). Consequently, plane-section rotation creates much higher strain on the inner radius, yielding a hyperbolic stress profile ($\\propto (R-r)/r$) and pulling the neutral axis inward.',
        formula: 'R = \\dfrac{A}{\\int_A \\frac{dA}{r}} \\;,\\qquad \\sigma_\\theta(r) = \\dfrac{M\\,(R - r)}{A\\,e\\,r} \\quad (e = \\bar{r} - R)',
      },
      {
        titleFa: '۲. شعاع محور خنثی برای مقاطع پرکاربرد (مستطیل، دایره و ذوزنقه)',
        titleEn: '2. Closed-Form Neutral Axis Radius $R$ for Standard Cross-Sections',
        bodyFa:
          'برای مقطع مستطیلی به عرض $b$ و ارتفاع $h = r_o - r_i$، انتگرال $\\int dA/r$ برابر $b\\ln(r_o/r_i)$ شده و داریم $R = h / \\ln(r_o/r_i)$. برای مقاطع مرکب (مثل قلاب ذوزنقه‌ای یا مقطع T)، باید مقدار $\\int dA/r$ را برای هر زیرمقطع جداگانه محاسبه و با دقت بالا (حداقل ۵ رقم معنادار) جمع کرد، زیرا تفاضل $e = \\bar{r} - R$ بسیار حساس به خطای گردکردن است.',
        bodyEn:
          'For a rectangular cross-section of depth $h = r_o - r_i$, $R = h / \\ln(r_o/r_i)$. For built-up or trapezoidal crane-hook sections, sum $\\int dA/r$ across sub-areas with high numerical precision (at least 5–6 significant digits) because $e = \\bar{r} - R$ suffers severe catastrophic cancellation if rounded early.',
        formula: 'R_{\\text{rect}} = \\dfrac{r_o - r_i}{\\ln(r_o / r_i)} \\;,\\qquad R_{\\text{circ}} = \\dfrac{1}{2}\\left(\\bar{r} + \\sqrt{\\bar{r}^2 - c^2}\\right)',
      },
      {
        titleFa: '۳. معیار مهندسی انتخاب بین تیر مستقیم و تیر منحنی',
        titleEn: '3. Practical Criterion: When Must Curved-Beam Theory Be Used?',
        bodyFa:
          'وقتی نسبت شعاع انحنا به ارتفاع مقطع $\\bar{r}/h > 10$ باشد، خطای فرمول تیر مستقیم کمتر از ۴٪ است و می‌توان از $\\sigma = My/I$ استفاده کرد. اما وقتی $\\bar{r}/h < 5$ (مانند قلاب جرثقیل، گیره C، زنجیر و قوس‌های عمیق بتنی/فولادی)، استفاده از فرمول تیر مستقیم تنش الیاف داخلی را ۲۰ تا ۸۰ درصد کمتر از واقعیت تخمین می‌زند.',
        bodyEn:
          'When $\\bar{r}/h > 10$, straight-beam theory stays within ~4%. Whenever $\\bar{r}/h < 5$ (crane hooks, C-clamps, chain links, deep arch ribs), neglecting curvature underpredicts critical inner-fiber stress by 20%–80%.',
      },
    ],
    solvingStepsFa: [
      'مقطع را به اجزای ساده تقسیم کرده و مساحت کل $A$ و شعاع مرکز سطح $\\bar{r}$ را از مرکز انحنا بیابید.',
      'انتگرال $\\int dA/r$ را با دقت حداقل ۵ رقم معنادار حساب کرده و شعاع محور خنثی $R = A / \\int(dA/r)$ را تعیین کنید.',
      'خروج از مرکزیت $e = \\bar{r} - R$ و فاصله الیاف داخلی و بیرونی ($c_i = R - r_i$ و $c_o = r_o - R$) را محاسبه کنید.',
      'تنش خمشی هذلولوی $\\sigma_i = M c_i / (A e r_i)$ و $\\sigma_o = -M c_o / (A e r_o)$ را حساب کرده و در صورت وجود نیروی محوری $N$، مقدار $N/A$ را به آن اضافه کنید.',
    ],
    solvingStepsEn: [
      'Compute total area $A$ and centroidal radius $\\bar{r}$ measured from the center of curvature.',
      'Evaluate $\\int dA/r$ to at least 5 significant figures and compute $R = A / \\int(dA/r)$.',
      'Compute eccentricity $e = \\bar{r} - R$ and extreme fiber distances $c_i = R - r_i$, $c_o = r_o - R$.',
      'Compute hyperbolic stresses $\\sigma_i = M c_i/(A e r_i)$ and $\\sigma_o = -M c_o/(A e r_o)$, then superpose axial stress $N/A$ if present.',
    ],
    workedExample: {
      titleFa: 'مثال حل‌شده: قلاب منحنی با مقطع مستطیلی ($r_i = 60\\text{ mm}, r_o = 140\\text{ mm}$)',
      titleEn: 'Worked Example: Curved Hook Segment ($r_i = 60\\text{ mm}, r_o = 140\\text{ mm}$)',
      problemFa:
        'تیر منحنی مستطیلی به عرض $b = 40\\text{ mm}$، ارتفاع $h = 80\\text{ mm}$، شعاع داخلی $r_i = 60\\text{ mm}$ و شعاع بیرونی $r_o = 140\\text{ mm}$ تحت لنگر بازکننده $M = 8\\text{ kN}\\cdot\\text{m}$ قرار دارد. تنش الیاف داخلی و بیرونی را بیابید و با فرمول تیر مستقیم مقایسه کنید.',
      problemEn:
        'A rectangular curved beam ($b = 40\\text{ mm}$, $h = 80\\text{ mm}$, $r_i = 60\\text{ mm}$, $r_o = 140\\text{ mm}$) carries an opening moment $M = 8\\text{ kN}\\cdot\\text{m}$. Find inner and outer fiber stresses and compare against straight-beam theory.',
      steps: [
        {
          labelFa: '۱. مساحت، شعاع مرکز سطح و شعاع محور خنثی $R$',
          labelEn: '1. Area, centroidal radius & neutral-axis radius $R$',
          latex: 'A = 40\\times 80 = 3200\\text{ mm}^2 \\;,\\quad \\bar{r} = 100\\text{ mm} \\;,\\quad R = \\dfrac{80}{\\ln(140/60)} = 94.418\\text{ mm}',
        },
        {
          labelFa: '۲. خروج از مرکزیت $e$ و فاصله الیاف بحرانی',
          labelEn: '2. Eccentricity $e$ and extreme fiber distances',
          latex: 'e = 100 - 94.418 = 5.582\\text{ mm} \\;,\\quad c_i = 34.418\\text{ mm} \\;,\\quad c_o = 45.582\\text{ mm}',
        },
        {
          labelFa: '۳. تنش هذلولوی وینکلر–باخ در برابر تیر مستقیم',
          labelEn: '3. Winkler–Bach stresses vs. straight-beam formula',
          latex: '\\sigma_i = \\dfrac{(8\\times 10^6)(34.418)}{3200(5.582)(60)} = +256.9\\text{ MPa} \\;,\\quad \\sigma_o = -145.8\\text{ MPa} \\;,\\quad \\sigma_{\\text{straight}} = \\pm 187.5\\text{ MPa}',
        },
      ],
      conclusionFa:
        'تنش کششی الیاف داخلی ($+256.9\\text{ MPa}$) دقیقاً ۳۷٪ بیشتر از پیش‌بینی تیر مستقیم ($187.5\\text{ MPa}$) است؛ نادیده‌گرفتن انحنا منجر به طراحی غیرایمن می‌شود.',
      conclusionEn:
        'True inner tensile stress ($+256.9\\text{ MPa}$) is 37% higher than straight-beam theory ($187.5\\text{ MPa}$), demonstrating why curvature cannot be ignored when $\\bar{r}/h = 1.25$.',
    },
    pitfallsFa: [
      'گردکردن زودهنگام $R$ تا ۲ رقم اعشار که باعث خطای شدید ۲۰ تا ۵۰ درصدی در محاسبه تفاضل کوچک $e = \\bar{r} - R$ می‌شود!',
      'فراموش کردن جمع‌کردن تنش محوری مستقیم $N/A$ در قلاب جرثقیل و گیره C (در مقطع بحرانی هم نیروی کششی $P$ و هم لنگر $M = P\\bar{r}$ وجود دارد).',
    ],
    pitfallsEn: [
      'Rounding $R$ prematurely to 2 decimals, causing huge relative errors in the small difference $e = \\bar{r} - R$.',
      'Forgetting direct axial stress $N/A$ in hooks and C-clamps where both axial tension $P$ and bending moment $M = P\\bar{r}$ act simultaneously.',
    ],
    applicationsFa: [
      'طراحی قلاب‌های جرثقیل سقفی، حلقه‌های زنجیر و گیره‌های صنعتی C-Clamp',
      'تحلیل قوس‌های عمیق فولادی و بتنی، زانویی لوله‌های پرفشار و قاب‌های طاقی',
    ],
    applicationsEn: [
      'Overhead crane hooks, heavy lifting shackles, chain links, and industrial C-clamps',
      'Deep steel/concrete arch ribs, pipe elbows, and portal haunches',
    ],
  },

  thick_walled_cylinders: {
    parameters: [
      {
        symbol: 'p_i, p_o',
        nameFa: 'فشار داخلی و فشار خارجی سیال یا اتصال پرسی',
        nameEn: 'Internal & External Pressures',
        unit: 'MPa',
        meaningFa: 'فشارهای شعاعی اعمال‌شده بر سطح داخلی ($r = r_i$) و سطح خارجی ($r = r_o$) استوانه.',
        meaningEn: 'Uniform radial pressures acting on the inner bore ($r = r_i$) and outer boundary ($r = r_o$).',
      },
      {
        symbol: '\\sigma_r(r)',
        nameFa: 'تنش شعاعی لامه',
        nameEn: 'Lamé Radial Stress',
        unit: 'MPa',
        meaningFa: 'تنش نرمال در راستای شعاعی که تحت فشار داخلی همواره فشاری است (از $-p_i$ در جداره داخلی تا $0$ در جداره خارجی).',
        meaningEn: 'Normal stress along the radius; under internal pressure alone it varies from $-p_i$ at the bore to $0$ at the outer wall.',
      },
      {
        symbol: '\\sigma_\\theta(r)',
        nameFa: 'تنش محیطی (حلقوی) لامه',
        nameEn: 'Lamé Circumferential (Hoop) Stress',
        unit: 'MPa',
        meaningFa: 'بیشترین تنش کششی در استوانه تحت فشار داخلی که برخلاف مخازن جدارنازک، در ضخامت دیوار یکنواخت نیست و در جداره داخلی به بیشینه می‌رسد.',
        meaningEn: 'Peak tensile stress under internal pressure; unlike thin-walled theory, it varies nonlinearly through thickness and peaks at the inner bore.',
      },
      {
        symbol: '\\delta_r',
        nameFa: 'تداخل شعاعی در اتصال پرسی (Shrink Fit)',
        nameEn: 'Radial Shrink-Fit Interference',
        unit: 'mm',
        meaningFa: 'اختلاف شعاع شفت و توپی قبل از مونتاژ حرارتی که فشار تماسی $p_c$ ایجاد کرده و تنش پسماند فشاری مفید در جداره داخلی تولید می‌کند.',
        meaningEn: 'Initial radial overlap between hub and shaft/liner generating interface pressure $p_c$ and beneficial compressive prestress.',
      },
    ],
    lessonSections: [
      {
        titleFa: '۱. معادلات لامه در نظریه الاستیسیته متقارن محوری',
        titleEn: '1. Lamé Equations from Axisymmetric Elasticity',
        bodyFa:
          'هنگامی که نسبت شعاع داخلی به ضخامت دیوار $r_i/t < 10$ باشد، فرض تنش محیطی یکنواخت (مخزن جدارنازک) دیگر معتبر نیست و تنش شعاعی $\\sigma_r$ نیز قابل صرف‌نظر کردن نیست. حل هم‌زمان معادله تعادل شعاعی ($\\frac{d\\sigma_r}{dr} + \\frac{\\sigma_r - \\sigma_\\theta}{r} = 0$) و سازگاری کرنش‌ها منجر به معادلات مشهور لامه می‌شود که در آن $\\sigma_r + \\sigma_\\theta = \\text{const}$ (کرنش محوری یکنواخت در کل مقطع).',
        bodyEn:
          'When $r_i/t < 10$, wall thickness is significant: radial stress $\\sigma_r$ is non-negligible and hoop stress $\\sigma_\\theta$ varies sharply with radius $r$. Solving axisymmetric equilibrium ($d\\sigma_r/dr + (\\sigma_r - \\sigma_\\theta)/r = 0$) with compatibility gives Lamé\'s exact solution, where $\\sigma_r + \\sigma_\\theta = \\text{constant}$ across the wall.',
        formula: '\\sigma_r(r) = \\dfrac{p_i r_i^2 - p_o r_o^2}{r_o^2 - r_i^2} - \\dfrac{(p_i - p_o) r_i^2 r_o^2}{(r_o^2 - r_i^2)\\,r^2} \\;,\\qquad \\sigma_\\theta(r) = \\dfrac{p_i r_i^2 - p_o r_o^2}{r_o^2 - r_i^2} + \\dfrac{(p_i - p_o) r_i^2 r_o^2}{(r_o^2 - r_i^2)\\,r^2}',
      },
      {
        titleFa: '۲. بحرانی‌ترین نقطه (جداره داخلی $r = r_i$) و معیار تسلیم',
        titleEn: '2. Critical Inner Bore ($r = r_i$) & Yield Onset',
        bodyFa:
          'در حالت فشار داخلی خالص ($p_o = 0$)، در جداره داخلی هم تنش محیطی به بیشینه کششی خود ($+p_i\\frac{r_o^2+r_i^2}{r_o^2-r_i^2}$) می‌رسد و هم تنش شعاعی به بیشینه فشاری ($-p_i$). چون این دو تنش هم‌علامت نیستند، تنش برشی ماکزیمم ترسکا $\\tau_{\\max} = (\\sigma_\\theta - \\sigma_r)/2 = p_i \\frac{r_o^2}{r_o^2 - r_i^2}$ بسیار بزرگ بوده و تسلیم همواره از سطح داخلی شروع می‌شود.',
        bodyEn:
          'For internal pressure alone ($p_o = 0$), the inner bore simultaneously experiences maximum tensile hoop stress and maximum compressive radial stress ($-p_i$). Because these have opposite signs, Tresca shear $\\tau_{\\max} = p_i r_o^2 / (r_o^2 - r_i^2)$ peaks sharply at $r = r_i$, where yielding always initiates.',
        formula: '\\sigma_{\\theta,\\max} = p_i\\,\\dfrac{r_o^2 + r_i^2}{r_o^2 - r_i^2} \\;,\\qquad \\tau_{\\max}(r_i) = p_i\\,\\dfrac{r_o^2}{r_o^2 - r_i^2}',
      },
      {
        titleFa: '۳. کاربرد مهندسی: اتصالات پرسی (Shrink Fit) و تونل‌های تحت فشار خاک',
        titleEn: '3. Shrink Fits, Compound Cylinders & Underground Tunnel Liners',
        bodyFa:
          'در مهندسی عمران و مکانیک، معادلات لامه هم برای تحلیل پوشش بتنی تونل‌ها و چاه‌های عمیق تحت فشار خارجی آب/خاک ($p_o > 0, p_i = 0$) و هم برای طراحی استوانه‌های مرکب پرسی (Compound Cylinders) به کار می‌رود. در استوانه مرکب، فشار تماسی بیرونی باعث ایجاد پیش‌تنش فشاری در لایه داخلی شده و ظرفیت تحمل فشار داخلی را به شکل چشمگیری افزایش می‌دهد.',
        bodyEn:
          'Lamé theory governs both concrete tunnel/shaft liners under external hydrostatic soil pressure ($p_o > 0$) and compound shrink-fit cylinders where an outer jacket induces compressive hoop prestress on the inner core, dramatically raising burst capacity.',
      },
    ],
    solvingStepsFa: [
      'نسبت $r_i / t$ را بررسی کنید؛ اگر کمتر از ۱۰ بود حتماً از معادلات لامه استفاده کنید.',
      'ثابت‌های $A = (p_i r_i^2 - p_o r_o^2)/(r_o^2 - r_i^2)$ و $B = (p_i - p_o) r_i^2 r_o^2 / (r_o^2 - r_i^2)$ را محاسبه کنید.',
      'مقادیر $\\sigma_r = A - B/r^2$ و $\\sigma_\\theta = A + B/r^2$ را در $r = r_i$ و $r = r_o$ به دست آورید.',
      'در صورت بسته بودن دو سر مخزن، تنش محوری $\\sigma_z = (p_i r_i^2 - p_o r_o^2)/(r_o^2 - r_i^2)$ را لحاظ کرده و ایمنی را با معیار فون‌میسز یا ترسکا در $r = r_i$ چک کنید.',
    ],
    solvingStepsEn: [
      'Check $r_i/t$; whenever $r_i/t < 10$, apply Lamé thick-walled theory rather than $pr/t$.',
      'Evaluate Lamé constants $A = (p_i r_i^2 - p_o r_o^2)/(r_o^2 - r_i^2)$ and $B = (p_i - p_o) r_i^2 r_o^2/(r_o^2 - r_i^2)$.',
      'Compute $\\sigma_r = A - B/r^2$ and $\\sigma_\\theta = A + B/r^2$ at both inner ($r_i$) and outer ($r_o$) radii.',
      'Include axial stress $\\sigma_z$ if end caps exist, and verify yield safety at $r = r_i$ via von Mises or Tresca.',
    ],
    workedExample: {
      titleFa: 'مثال حل‌شده: جک هیدرولیک جدارضخیم تحت فشار داخلی $80\\text{ MPa}$',
      titleEn: 'Worked Example: Thick-Walled Hydraulic Cylinder Under $80\\text{ MPa}$ Internal Pressure',
      problemFa:
        'استوانه فولادی جدارضخیم با شعاع داخلی $r_i = 100\\text{ mm}$ و شعاع بیرونی $r_o = 150\\text{ mm}$ تحت فشار داخلی $p_i = 80\\text{ MPa}$ ($p_o = 0$) قرار دارد. تنش‌های محیطی، شعاعی و برش ماکزیمم در جداره داخلی و بیرونی را بیابید.',
      problemEn:
        'A thick-walled steel cylinder with $r_i = 100\\text{ mm}$ and $r_o = 150\\text{ mm}$ carries internal pressure $p_i = 80\\text{ MPa}$ ($p_o = 0$). Determine inner and outer hoop/radial stresses and peak shear stress.',
      steps: [
        {
          labelFa: '۱. بررسی نسبت ضخامت و محاسبه تنش‌های جداره داخلی ($r = 100\\text{ mm}$)',
          labelEn: '1. Inner-wall stresses ($r = r_i = 100\\text{ mm}$, $r_i/t = 2 < 10$)',
          latex: '\\sigma_\\theta(r_i) = 80\\,\\dfrac{150^2 + 100^2}{150^2 - 100^2} = 80(2.60) = +208.0\\text{ MPa} \\;,\\quad \\sigma_r(r_i) = -80.0\\text{ MPa}',
        },
        {
          labelFa: '۲. تنش‌های جداره بیرونی ($r = 150\\text{ mm}$)',
          labelEn: '2. Outer-wall stresses ($r = r_o = 150\\text{ mm}$)',
          latex: '\\sigma_\\theta(r_o) = 80\\,\\dfrac{2(100^2)}{150^2 - 100^2} = +128.0\\text{ MPa} \\;,\\quad \\sigma_r(r_o) = 0',
        },
        {
          labelFa: '۳. بیشینه تنش برشی ترسکا و مقایسه با فرض جدارنازک',
          labelEn: '3. Peak Tresca shear vs. thin-walled estimate',
          latex: '\\tau_{\\max}(r_i) = \\dfrac{208.0 - (-80.0)}{2} = 144.0\\text{ MPa} \\;,\\quad \\sigma_{\\text{thin}} = \\dfrac{p_i r_i}{t} = 160.0\\text{ MPa}',
        },
      ],
      conclusionFa:
        'تنش محیطی واقعی در جداره داخلی ($208\\text{ MPa}$) ۳۰٪ بیشتر از تخمین جدارنازک ($160\\text{ MPa}$) است و همراه با تنش شعاعی فشاری $-80\\text{ MPa}$ تنش معادل ترسکای $288\\text{ MPa}$ تولید می‌کند.',
      conclusionEn:
        'True inner hoop stress ($208\\text{ MPa}$) exceeds the thin-walled formula ($160\\text{ MPa}$) by 30%, and combining with $\\sigma_r = -80\\text{ MPa}$ produces a Tresca equivalent stress of $288\\text{ MPa}$.',
    },
    pitfallsFa: [
      'نادیده گرفتن تنش شعاعی فشاری $\\sigma_r(r_i) = -p_i$ در محاسبه معیار تسلیم فون‌میسز یا ترسکا در جداره داخلی!',
      'به کار بردن فرمول مخزن جدارنازک $pr/t$ برای لوله‌های پرفشار و جک‌های هیدرولیک که نسبت $r_i/t$ آن‌ها کوچک است.',
    ],
    pitfallsEn: [
      'Omitting compressive radial stress $\\sigma_r(r_i) = -p_i$ when checking Tresca/von Mises yielding at the inner bore.',
      'Applying thin-walled $pr/t$ to high-pressure hydraulic cylinders or tunnel linings with $r_i/t < 10$.',
    ],
    applicationsFa: [
      'جک‌های هیدرولیک سنگین، لوله‌های پرفشار پتروشیمی و راکتورها',
      'پوشش بتنی تونل‌ها و شفت‌های عمیق تحت فشار آب زیرزمینی و خاک، و اتصالات پرسی چرخ‌دنده به شفت',
    ],
    applicationsEn: [
      'High-pressure hydraulic actuators, autoclave vessels, and petrochemical piping',
      'Deep tunnel/shaft concrete liners under external earth pressure and thermal shrink-fit hubs',
    ],
  },

  elastic_foundation: {
    parameters: [
      {
        symbol: 'k',
        nameFa: 'سختی بستر الاستیک (ضریب واکنش بستر × عرض)',
        nameEn: 'Foundation Modulus per Unit Length ($k = k_s b$)',
        unit: 'MN/m²',
        meaningFa: 'واکنش پیوسته خاک به ازای واحد طول و واحد نشست ($p(x) = k\\,w(x)$)؛ از حاصل‌ضرب مدول واکنش بستر $k_s$ ($\text{kN/m}^3$) در عرض پی $b$ به دست می‌آید.',
        meaningEn: 'Continuous spring reaction force per unit length per unit settlement ($p(x) = k\\,w(x)$), equal to subgrade modulus $k_s$ times footing width $b$.',
      },
      {
        symbol: '\\beta',
        nameFa: 'پارامتر مشخصه تیر روی بستر الاستیک',
        nameEn: 'Characteristic Foundation Parameter',
        unit: 'm⁻¹',
        meaningFa: 'نسبت سختی خاک به سختی خمشی پی: $\\beta = \\sqrt[4]{k / (4EI)}$. معکوس آن ($1/\\beta$) طول مشخصه پخش بار در خاک است.',
        meaningEn: 'Relative soil-to-beam stiffness parameter $\\beta = (k / 4EI)^{1/4}$; its reciprocal $1/\\beta$ defines the characteristic load-spread length.',
      },
      {
        symbol: 'w(x), M(x)',
        nameFa: 'نشست پی و لنگر خمشی میراشونده',
        nameEn: 'Damped Deflection & Bending Moment',
        unit: 'mm, kN·m',
        meaningFa: 'پاسخ نوسانی میراشونده ($e^{-\\beta x}(\\cos\\beta x \\pm \\sin\\beta x)$) که با دور شدن از بار متمرکز به سرعت میرا می‌شود.',
        meaningEn: 'Exponentially decaying sinusoidal waves $e^{-\\beta x}(\\cos\\beta x \\pm \\sin\\beta x)$ that die out within a few characteristic lengths.',
      },
    ],
    lessonSections: [
      {
        titleFa: '۱. مدل بستر فنری وینکلر و معادله دیفرانسیل مرتبه چهارم',
        titleEn: '1. Winkler Spring Bed Model & 4th-Order Differential Equation',
        bodyFa:
          'در مدل کلاسیک وینکلر، خاک زیر پی نواری، ریل راه‌آهن یا لوله مدفون به‌صورت بی‌نهایت فنر مستقل مدل می‌شود که در هر نقطه فشار عکس‌العمل خاک متناسب با نشست همان نقطه است ($p(x) = k\\,w(x)$). جایگذاری این واکنش در معادله تیر اویلر–برنولی به معادله دیفرانسیل $EI\\,w^{(4)}(x) + k\\,w(x) = q(x)$ می‌رسد که ریشه‌های مشخصه مختلط $\\pm\\beta(1 \\pm i)$ تولید می‌کند.',
        bodyEn:
          'In the Winkler foundation model, soil beneath a strip footing, rail track, or buried pipeline behaves as independent vertical springs exerting $p(x) = k\\,w(x)$. Substituting into Euler–Bernoulli beam equilibrium gives $EI\\,w^{(4)} + k\\,w = q(x)$, whose complex roots $\\pm\\beta(1 \\pm i)$ produce spatially damped waves.',
        formula: 'EI\\,\\dfrac{d^4 w}{dx^4} + k\\,w(x) = q(x) \\;,\\qquad \\beta = \\left(\\dfrac{k}{4EI}\\right)^{1/4}',
      },
      {
        titleFa: '۲. حل بسته تیر نامحدود تحت بار متمرکز ستون $P$',
        titleEn: '2. Infinite Beam Solution Under Concentrated Column Load $P$',
        bodyFa:
          'برای یک تیر بلند ($\\beta L > \\pi$) تحت بار متمرکز $P$ در $x=0$، بیشترین نشست دقیقاً زیر ستون برابر $w_{\\max} = P\\beta/(2k)$ و بیشترین لنگر مثبت برابر $M_{\\max} = P/(4\\beta)$ است. نکته بسیار مهم مهندسی: در فاصله $x_0 = \\pi/(4\\beta)$ لنگر خمشی صفر شده و پس از آن به لنگر منفی تبدیل می‌شود (ایجاد ناحیه کشش در بالای پی نواری)!',
        bodyEn:
          'For a long beam ($\\beta L > \\pi$) under point load $P$ at $x = 0$, peak settlement is $w_{\\max} = P\\beta/(2k)$ and peak positive moment is $M_{\\max} = P/(4\\beta)$. Crucially, bending moment reverses sign past $x_0 = \\pi/(4\\beta)$, creating negative moment (top tension) in strip footings.',
        formula: 'w(x) = \\dfrac{P\\beta}{2k}\\,e^{-\\beta|x|}(\\cos\\beta|x| + \\sin\\beta|x|) \\;,\\qquad M(x) = \\dfrac{P}{4\\beta}\\,e^{-\\beta|x|}(\\cos\\beta|x| - \\sin\\beta|x|)',
      },
      {
        titleFa: '۳. طبقه‌بندی پی صلب در برابر پی انعطاف‌پذیر ($\\beta L$)',
        titleEn: '3. Rigid vs. Flexible Footing Classification ($\\beta L$)',
        bodyFa:
          'پارامتر بی‌بعد $\\beta L$ معیار آیین‌نامه‌ای تفکیک پی صلب از انعطاف‌پذیر است: اگر $\\beta L < \\pi/4$ باشد، پی کاملاً صلب است و توزیع تنش خاک را می‌توان خطی فرض کرد؛ اما اگر $\\beta L > \\pi$ باشد، پی انعطاف‌پذیر (بلند) است و اثرات بارهای دورتر از $3\\pi/(4\\beta)$ تقریباً ناچیز می‌شوند.',
        bodyEn:
          'The dimensionless stiffness index $\\beta L$ governs soil-structure interaction: if $\\beta L < \\pi/4$, the footing acts rigid (linear bearing pressure); if $\\beta L > \\pi$, it behaves as a flexible long beam where distant loads decay exponentially.',
      },
    ],
    solvingStepsFa: [
      'سختی خمشی $EI$ پی و سختی بستر $k = k_s \\cdot b$ را با واحدهای سازگار (مثلاً $\\text{MN}$ و $\\text{m}$) حساب کنید.',
      'پارامتر مشخصه $\\beta = [k/(4EI)]^{1/4}$ و طول مشخصه $L_c = 1/\\beta$ را به دست آورید.',
      'نشست بیشینه $w_{\\max} = P\\beta/(2k)$، فشار تماس بیشینه $p_{\\max} = k\\,w_{\\max}$ و لنگر بیشینه $M_{\\max} = P/(4\\beta)$ را محاسبه کنید.',
      'در حضور چند ستون، از اصل برهم‌نهی (Superposition) پاسخ هر ستون در مختصات $x - x_i$ استفاده کنید.',
    ],
    solvingStepsEn: [
      'Compute beam flexural rigidity $EI$ and foundation modulus $k = k_s b$ in consistent SI units.',
      'Compute characteristic parameter $\\beta = (k / 4EI)^{1/4}$ and verify whether $\\beta L > \\pi$.',
      'Evaluate peak settlement $w_{\\max} = P\\beta/(2k)$, contact reaction $p_{\\max} = k w_{\\max}$, and moment $M_{\\max} = P/(4\\beta)$.',
      'For multiple columns along a strip footing, superpose responses shifted to each column coordinate $x_i$.',
    ],
    workedExample: {
      titleFa: 'مثال حل‌شده: پی نواری بتنی روی خاک متوسط تحت بار ستون $400\\text{ kN}$',
      titleEn: 'Worked Example: Continuous Concrete Strip Footing Under $400\\text{ kN}$ Column Load',
      problemFa:
        'یک پی نواری بتنی بلند با سختی خمشی $EI = 500\\text{ MN}\\cdot\\text{m}^2$ روی بستر خاکی با سختی $k = 40\\text{ MN/m}^2$ قرار دارد و بار متمرکز $P = 400\\text{ kN}$ بر آن وارد می‌شود. پارامتر $\\beta$، نشست بیشینه، لنگر خمشی بیشینه و محل تغییر علامت لنگر را بیابید.',
      problemEn:
        'A long concrete strip footing ($EI = 500\\text{ MN}\\cdot\\text{m}^2$) rests on soil with foundation modulus $k = 40\\text{ MN/m}^2$ and carries $P = 400\\text{ kN}$. Find $\\beta$, peak settlement, peak moment, and zero-moment distance.',
      steps: [
        {
          labelFa: '۱. محاسبه پارامتر مشخصه $\\beta$',
          labelEn: '1. Characteristic foundation parameter $\\beta$',
          latex: '\\beta = \\left(\\dfrac{40}{4\\times 500}\\right)^{1/4} = (0.02)^{1/4} = 0.3761\\text{ m}^{-1}',
        },
        {
          labelFa: '۲. نشست بیشینه و واکنش خطی خاک زیر ستون',
          labelEn: '2. Maximum settlement & soil reaction directly under column',
          latex: 'w_{\\max} = \\dfrac{0.40\\times 0.3761}{2\\times 40} = 1.88\\text{ mm} \\;,\\qquad p_{\\max} = k\\,w_{\\max} = 75.2\\text{ kN/m}',
        },
        {
          labelFa: '۳. بیشینه لنگر خمشی و فاصله نقطه عطف لنگر',
          labelEn: '3. Maximum bending moment & first zero-moment distance',
          latex: 'M_{\\max} = \\dfrac{400}{4(0.3761)} = 265.9\\text{ kN}\\cdot\\text{m} \\;,\\qquad x_0 = \\dfrac{\\pi}{4\\beta} = 2.09\\text{ m}',
        },
      ],
      conclusionFa:
        'فشار خاک در فاصله $2.09\\text{ m}$ از ستون باعث تغییر علامت لنگر می‌شود؛ بنابراین پی نواری علاوه بر آرماتور تحتانی زیر ستون، در فواصل دورتر نیازمند آرماتور فوقانی برای تحمل لنگر منفی است.',
      conclusionEn:
        'Moment reverses sign at $x_0 = 2.09\\text{ m}$, requiring top longitudinal reinforcement in addition to bottom steel beneath the column.',
    },
    pitfallsFa: [
      'اشتباه گرفتن مدول واکنش بستر $k_s$ ($\text{kN/m}^3$) با سختی واحد طول تیر $k = k_s \\cdot b$ ($\text{kN/m}^2$) — باید حتماً در عرض پی $b$ ضرب شود!',
      'فراموش کردن اینکه خاک توان تحمل کشش ندارد (در نواحی با $w(x) < 0$ در پی‌های سبک باید اثر بلندشدگی یا وزن خود پی کنترل شود).',
    ],
    pitfallsEn: [
      'Confusing subgrade modulus $k_s$ ($\\text{kN/m}^3$) with beam foundation modulus $k = k_s b$ ($\\text{kN/m}^2$).',
      'Ignoring soil no-tension uplift in regions where the theoretical Winkler wave predicts negative $w(x)$ without sufficient dead weight.',
    ],
    applicationsFa: [
      'طراحی پی‌های نواری (Strip Footings)، پی‌های گسترده (Mat Foundations) و تحلیل اندرکنش خاک و سازه',
      'طراحی ریل‌های راه‌آهن روی بالاست و لوله‌های آب و گاز مدفون در خاک',
    ],
    applicationsEn: [
      'Continuous strip footings, mat foundations, and soil–structure interaction (SSI)',
      'Railway rails on ballast beds and buried steel/HDPE pipelines',
    ],
  },

  ltb_plate_buckling: {
    parameters: [
      {
        symbol: 'M_{\\text{cr}}',
        nameFa: 'لنگر بحرانی کمانش جانبی–پیچشی تیر',
        nameEn: 'Elastic Lateral-Torsional Buckling Moment (LTB)',
        unit: 'kN·m',
        meaningFa: 'لنگری که در آن بال فشاری تیر I-شکل به سمت بیرون خم شده و هم‌زمان کل مقطع حول محور طولی می‌پیچد.',
        meaningEn: 'Critical strong-axis moment at which the compressed flange buckles sideways while the entire cross-section twists.',
      },
      {
        symbol: 'J, C_w',
        nameFa: 'ثابت پیچش سن‌ونان و ثابت تابیدگی (Warping)',
        nameEn: 'St. Venant Torsion & Warping Constants',
        unit: '\\text{mm}^4, \\text{mm}^6',
        meaningFa: 'دو منبع مقاومت پیچشی تیر: $GJ$ مقاومت پیچش خالص و $EC_w$ مقاومت در برابر تابیدگی خارج از صفحه بال‌ها (در مقاطع I بسیار مهم است).',
        meaningEn: 'Dual torsional resistances: St. Venant uniform torsion $GJ$ and flange bending/warping restraint $EC_w$.',
      },
      {
        symbol: 'C_b',
        nameFa: 'ضریب اصلاح گرادیان لنگر',
        nameEn: 'Moment-Gradient Factor',
        unit: 'بدون بعد',
        meaningFa: 'برای لنگر یکنواخت $C_b = 1.0$ (بحرانی‌ترین حالت)؛ برای لنگر متغیر خطی یا سهموی، $C_b > 1.0$ بوده و ظرفیت کمانش را افزایش می‌دهد.',
        meaningEn: 'Equals $1.0$ for uniform bending (worst case) and increases ($C_b > 1.0$) when moment varies along the unbraced span $L_b$.',
      },
      {
        symbol: 'k_c',
        nameFa: 'ضریب کمانش موضعی ورق (تیموشنکو)',
        nameEn: 'Timoshenko Plate Buckling Coefficient',
        unit: 'بدون بعد',
        meaningFa: 'تابعی از شرایط مرزی لبه‌های ورق و نسبت ابعاد $a/b$؛ برای ورق چهارلبه مفصلی تحت فشار یکنواخت، کمینه آن $k_c = 4.0$ است.',
        meaningEn: 'Depends on plate edge supports and aspect ratio $a/b$; reaches a minimum of $k_c = 4.0$ for simply supported plates in uniform compression.',
      },
    ],
    lessonSections: [
      {
        titleFa: '۱. مکانیسم فیزیکی کمانش جانبی–پیچشی (LTB) در تیرهای I-شکل',
        titleEn: '1. Mechanics of Lateral-Torsional Buckling (LTB) in I-Beams',
        bodyFa:
          'وقتی یک تیر لاغر حول محور قوی ($x$) خم می‌شود، بال بالایی تحت فشار قرار گرفته و مانند یک ستون لاغر می‌خواهد حول محور ضعیف ($y$) به بیرون کمانش کند. اما بال کششی پایین پایدار است و مانع حرکت ساده آن می‌شود؛ نتیجه این تضاد، «حرکت جانبی + چرخش پیچشی هم‌زمان» مقطع است. کاهش طول مهارنشده بال فشاری ($L_b$) مؤثرترین راه جلوگیری از LTB است.',
        bodyEn:
          'Under strong-axis bending, the compression flange behaves like an axially compressed column wanting to buckle sideways, while the tension flange resists movement. This coupling triggers simultaneous lateral sway $u(x)$ and twist $\\phi(x)$ once $M$ hits Timoshenko\'s $M_{\\text{cr}}$.',
        formula: 'M_{\\text{cr}} = C_b\\,\\dfrac{\\pi}{L_b}\\sqrt{E I_y G J + \\left(\\dfrac{\\pi E}{L_b}\\right)^2 I_y C_w}',
      },
      {
        titleFa: '۲. کمانش موضعی ورق‌ها (Plate Buckling) و منحنی گارلند تیموشنکو',
        titleEn: '2. Local Plate Buckling & Timoshenko Garland Curves',
        bodyFa:
          'در تیرورق‌ها، مقاطع جعبه‌ای و بال/جان تیرآهن‌های جدارنازک، پیش از کمانش کلی عضو ممکن است ورق بال یا جان به شکل موج‌های سینوسی ($m$ نیم‌موج در طول $a$) دچار چروکیدگی موضعی شود. برای ورق چهارلبه مفصلی، ضریب کمانش برابر $k_c = (m b/a + a/(m b))^2$ است که با افزایش طول ورق، تعداد نیم‌موج‌ها $m$ افزایش یافته و کمینه $k_c$ روی عدد $4.0$ تثبیت می‌شود.',
        bodyEn:
          'Thin flanges and webs buckle locally into $m$ longitudinal half-waves before overall yielding. For a simply supported rectangular plate under uniform compression, $k_c = (mb/a + a/(mb))^2$, forming Timoshenko\'s scalloped garland curves whose lower envelope equals $k_c = 4.0$ (versus $k_c = 0.425$ for a free-edge flange outstand!).',
        formula: '\\sigma_{\\text{cr,plate}} = k_c\\,\\dfrac{\\pi^2 E}{12(1-\\nu^2)(b/t)^2} \\;,\\qquad k_c = \\left(\\dfrac{m b}{a} + \\dfrac{a}{m b}\\right)^2',
      },
      {
        titleFa: '۳. ارتباط مستقیم با آیین‌نامه AISC و مبحث دهم مقررات ملی',
        titleEn: '3. Direct Bridge to AISC 360 & National Steel Design Codes',
        bodyFa:
          'کل فصل F آیین‌نامه AISC و مبحث ۱۰ بر پایه همین دو معادله تیموشنکو بنا شده است: حدود لاغری موضعی $\\lambda_p, \\lambda_r$ از $\\sigma_{\\text{cr,plate}}$ استخراج می‌شوند و حدود طول مهارنشده $L_p, L_r$ مرز بین ظرفیت پلاستیک کامل $M_p$، LTB غیرالاستیک و LTB الاستیک $M_{\\text{cr}}$ را تعیین می‌کنند.',
        bodyEn:
          'AISC Chapter F steel beam design rests directly on these two Timoshenko equations: local width-thickness limits ($\\lambda_p, \\lambda_r$) derive from plate buckling $k_c$, while unbraced length limits ($L_p, L_r$) separate full plastic moment $M_p$, inelastic LTB, and elastic $M_{\\text{cr}}$.',
      },
    ],
    solvingStepsFa: [
      'طول مهارنشده جانبی بال فشاری $L_b$ و ضریب گرادیان لنگر $C_b$ را تعیین کنید.',
      'مشخصات محور ضعیف $I_y$، ثابت پیچش $J$ و ثابت تابیدگی $C_w$ مقطع را استخراج کنید.',
      'لنگر بحرانی الاستیک $M_{\\text{cr}}$ را محاسبه کرده و با لنگر پلاستیک $M_p = Z_x F_y$ مقایسه کنید.',
      'به‌طور هم‌زمان لاغری موضعی بال ($b_f/2t_f$ با $k_c \\approx 0.425$) و جان ($h/t_w$ با $k_c = 4$ تا $23.9$) را کنترل کنید.',
    ],
    solvingStepsEn: [
      'Identify the unbraced compression-flange length $L_b$ and moment-gradient factor $C_b$.',
      'Obtain weak-axis inertia $I_y$, St. Venant torsion constant $J$, and warping constant $C_w$.',
      'Compute elastic $M_{\\text{cr}}$ and check against plastic moment capacity $M_p = Z_x F_y$.',
      'Simultaneously verify local flange ($k_c \\approx 0.425$) and web ($k_c = 4.0$–$23.9$) plate buckling.',
    ],
    workedExample: {
      titleFa: 'مثال حل‌شده: لنگر کمانش جانبی–پیچشی تیر I-شکل ($L_b = 5\\text{ m}$) و کمانش ورق جان',
      titleEn: 'Worked Example: Elastic LTB Moment ($L_b = 5\\text{ m}$) & Web Plate Buckling',
      problemFa:
        'تیر فولادی با $E=200\\text{ GPa}, G=77\\text{ GPa}$ و مشخصات $I_y=6.0\\times 10^{-6}\\text{ m}^4$، $J=2.2\\times 10^{-7}\\text{ m}^4$ و $C_w=1.4\\times 10^{-7}\\text{ m}^6$ در طول مهارنشده $L_b = 5.0\\text{ m}$ تحت لنگر یکنواخت ($C_b=1$) است. $M_{\\text{cr}}$ و تنش کمانش ورق مفصلی با $b/t = 60$ را بیابید.',
      problemEn:
        'A steel I-beam ($E=200\\text{ GPa}, G=77\\text{ GPa}$, $I_y=6.0\\times 10^{-6}\\text{ m}^4$, $J=2.2\\times 10^{-7}\\text{ m}^4$, $C_w=1.4\\times 10^{-7}\\text{ m}^6$) has unbraced length $L_b = 5.0\\text{ m}$ under uniform moment ($C_b=1$). Find $M_{\\text{cr}}$ and plate buckling stress for a simply supported web with $b/t=60$.',
      steps: [
        {
          labelFa: '۱. سهم پیچش سن‌ونان ($EI_y GJ$) و سهم تابیدگی ($(\\pi E/L_b)^2 I_y C_w$)',
          labelEn: '1. St. Venant torsion and warping resistance terms',
          latex: 'E I_y G J = 2.033\\times 10^{10}\\text{ N}^2\\cdot\\text{m}^4 \\;,\\qquad \\left(\\dfrac{\\pi E}{L_b}\\right)^2 I_y C_w = 1.327\\times 10^{10}\\text{ N}^2\\cdot\\text{m}^4',
        },
        {
          labelFa: '۲. لنگر بحرانی کمانش جانبی–پیچشی $M_{\\text{cr}}$',
          labelEn: '2. Critical LTB moment $M_{\\text{cr}}$',
          latex: 'M_{\\text{cr}} = \\dfrac{\\pi}{5.0}\\sqrt{(2.033 + 1.327)\\times 10^{10}} = 115.2\\text{ kN}\\cdot\\text{m}',
        },
        {
          labelFa: '۳. تنش بحرانی کمانش موضعی ورق چهارلبه مفصلی ($k_c = 4.0, \\nu = 0.3$)',
          labelEn: '3. Simply supported plate local buckling stress ($k_c = 4.0$)',
          latex: '\\sigma_{\\text{cr,plate}} = \\dfrac{4.0\\,\\pi^2 (200\\,000)}{12(1 - 0.3^2)(60)^2} = 200.8\\text{ MPa}',
        },
      ],
      conclusionFa:
        'در این تیر، سهم مقاومت تابیدگی ($C_w$) نزدیک به ۴۰٪ کل مقاومت LTB را تأمین می‌کند؛ همچنین با نصب تنها یک مهار جانبی میانی ($L_b = 2.5\\text{ m}$)، ظرفیت $M_{\\text{cr}}$ بیش از ۲.۷ برابر می‌شود.',
      conclusionEn:
        'Warping rigidity contributes nearly 40% of total LTB resistance; adding a single midspan lateral brace ($L_b = 2.5\\text{ m}$) boosts $M_{\\text{cr}}$ by over 2.7×.',
    },
    pitfallsFa: [
      'مهار کردن بال کششی به جای بال فشاری! تنها مهار جانبی بال فشاری (یا مهار پیچشی) طول $L_b$ را کاهش می‌دهد.',
      'جایگذاری $I_x$ (محور قوی) به جای $I_y$ (محور ضعیف) در رابطه $M_{\\text{cr}}$ تیموشنکو.',
    ],
    pitfallsEn: [
      'Bracing only the tension flange: LTB requires lateral restraint on the compression flange (or torsional bracing).',
      'Substituting strong-axis $I_x$ instead of weak-axis $I_y$ into Timoshenko\'s $M_{\\text{cr}}$ equation.',
    ],
    applicationsFa: [
      'طراحی شاه‌تیرهای پل‌های فولادی، تیرورق‌های بلند سالن‌های صنعتی و سوله‌ها',
      'طراحی سخت‌کننده‌های جان تیرورق و پوسته‌های جعبه‌ای عرشه پل و بدنه هواپیما',
    ],
    applicationsEn: [
      'Steel highway bridge girders, long-span industrial crane girders, and portal rafters',
      'Plate-girder web stiffeners, box-girder decks, and aerospace fuselage skins',
    ],
  },

  inelastic_buckling_shanley: {
    parameters: [
      {
        symbol: 'E_t',
        nameFa: 'مدول مماسی (Tangent Modulus)',
        nameEn: 'Tangent Modulus ($d\\sigma/d\\varepsilon$)',
        unit: 'GPa',
        meaningFa: 'شیب لحظه‌ای منحنی تنش–کرنش پس از عبور از حد تناسب ($\\sigma > \\sigma_{\\text{PL}}$) که به سرعت کوچک‌تر از $E$ می‌شود.',
        meaningEn: 'Instantaneous slope of the stress-strain curve above the proportional limit ($\\sigma > \\sigma_{\\text{PL}}$), dropping well below $E$.',
      },
      {
        symbol: 'P_t',
        nameFa: 'بار کمانش مدول مماسی انگسر (حد پایین دوشاخه‌شدن)',
        nameEn: 'Engesser Tangent-Modulus Load',
        unit: 'kN',
        meaningFa: 'کوچک‌ترین باری که در آن ستون غیرالاستیک می‌تواند بدون بازگشت کرنش شروع به خم‌شدن جانبی کند ($P_t = \\pi^2 E_t I / (KL)^2$).',
        meaningEn: 'Lowest bifurcation load at which an inelastic column can begin bending simultaneously with rising load ($P_t = \\pi^2 E_t I / (KL)^2$).',
      },
      {
        symbol: 'E_r, P_r',
        nameFa: 'مدول کاهش‌یافته و بار کمانش کانسیدر–فون‌کارمان',
        nameEn: 'Reduced (Double) Modulus & Load',
        unit: 'GPa, kN',
        meaningFa: 'حد بالای تئوریک بار کمانش با فرض باربرداری الاستیک ($E$) در سمت محدب و بارگذاری غیرالاستیک ($E_t$) در سمت مقعر.',
        meaningEn: 'Theoretical upper bound assuming elastic unloading ($E$) on the convex face and inelastic loading ($E_t$) on the concave face.',
      },
      {
        symbol: '\\sigma_r',
        nameFa: 'تنش‌های پسماند نورد و جوشکاری',
        nameEn: 'Residual Stresses (Rolling/Welding)',
        unit: 'MPa',
        meaningFa: 'در مقاطع فولادی نوردشده، تنش پسماند فشاری تا $0.3 F_y$ در نوک بال‌ها باعث تسلیم زودهنگام و افت $E_t$ پیش از $F_y$ می‌شود.',
        meaningEn: 'Compressive residual stresses up to $0.3 F_y$ at rolled flange tips trigger early partial yielding and reduce effective $EI$ well below $F_y$.',
      },
    ],
    lessonSections: [
      {
        titleFa: '۱. پارادوکس تاریخی انگسر–کانسیدر و حل درخشان شنلی (۱۹۴۷)',
        titleEn: '1. The Engesser–Considère Paradox & Shanley\'s 1947 Resolution',
        bodyFa:
          'فریدریش انگسر در ۱۸۸۹ پیشنهاد کرد که در ناحیه غیرالاستیک به‌جای $E$ از مدول مماسی $E_t$ استفاده شود ($P_t$). منتقدان (کانسیدر و فون‌کارمان) اعتراض کردند که هنگام خم‌شدن ستون در بار ثابت، سمت محدب باربرداری الاستیک با شیب $E$ دارد و بنابراین بار بحرانی باید بزرگ‌تر ($P_r$) باشد. آزمایش‌های واقعی اما نزدیک به $P_t$ شکست می‌خوردند! در سال ۱۹۴۷، شنلی با یک مدل دوفنری ثابت کرد که ستون می‌تواند هم‌زمان با افزایش بار در $P = P_t$ شروع به خم‌شدن کند (بدون هیچ باربرداری اولیه) و سپس مسیر تعادل آن بالا رفته و به مجانب $P_r$ نزدیک می‌شود.',
        bodyEn:
          'Engesser (1889) replaced $E$ with tangent modulus $E_t$, yielding $P_t$. Considère and von Kármán objected that bending at constant load causes elastic unloading ($E$) on the convex side, predicting a higher Reduced-Modulus load $P_r$. Yet real tests matched $P_t$. In 1947, F.R. Shanley proved that bending begins simultaneously with increasing load right at $P_t$ (no initial strain reversal), rising along a stable post-bifurcation branch bounded above by $P_r$.',
        formula: 'P_t = \\dfrac{\\pi^2 E_t I}{(K L)^2} \\le P_{\\text{Shanley}} < P_r = \\dfrac{\\pi^2 E_r I}{(K L)^2} \\;,\\qquad E_{r,\\text{rect}} = \\dfrac{4 E E_t}{(\\sqrt{E} + \\sqrt{E_t})^2}',
      },
      {
        titleFa: '۲. نقش تنش‌های پسماند و منحنی ستون‌های AISC / مبحث ۱۰',
        titleEn: '2. Residual Stresses & Code Column Curves (AISC / Eurocode)',
        bodyFa:
          'حتی در فولاد ساختمانی با نمودار تنش–کرنش دوشاخه ایده‌آل (الاستوپلاستیک)، سردشدن غیریکنواخت پس از نورد گرم باعث می‌شود نوک بال‌ها تحت تنش پسماند فشاری ($\approx 0.3 F_y$) بمانند. به همین دلیل هنگام بارگذاری در $0.7 F_y$ نوک بال‌ها تسلیم شده و هسته الاستیک مقطع کوچک می‌شود. منحنی غیرالاستیک AISC ($F_{\\text{cr}} = 0.658^{F_y/F_e} F_y$) دقیقاً اثر ترکیبی تنش پسماند و نقص هندسی $L/1000$ را مدل می‌کند.',
        bodyEn:
          'Even for elastic-perfectly plastic steel, uneven cooling after hot rolling locks compressive residual stress (~$0.3 F_y$) into flange tips, causing progressive partial yielding starting near $0.7 F_y$. Modern codes (AISC $F_{\\text{cr}} = 0.658^{F_y/F_e} F_y$ and Johnson\'s parabola) synthesize tangent-modulus stiffness loss with initial out-of-straightness.',
        formula: 'F_{\\text{cr,AISC}} = \\left(0.658^{F_y / F_e}\\right) F_y \\quad (F_e \\ge 0.44 F_y) \\;,\\qquad \\sigma_{\\text{Johnson}} = \\sigma_Y\\left[1 - \\dfrac{\\sigma_Y (KL/r)^2}{4\\pi^2 E}\\right]',
      },
      {
        titleFa: '۳. مقایسه کمانش خالص خمشی، پیچشی و خمشی–پیچشی',
        titleEn: '3. Flexural vs. Torsional & Flexural-Torsional Column Buckling',
        bodyFa:
          'در مقاطع دوتقارن بسته یا I-شکل سنگین، کمانش خمشی اویلر/شنلی حاکم است. اما در مقاطع باز تک‌تقارن یا نامتقارن با دیواره‌های نازک (مانند ناودانی، نبشی و مقاطع صلیبی)، کمانش ممکن است به‌صورت «پیچشی» یا «خمشی–پیچشی» در باری بسیار کمتر از بار اویلر رخ دهد.',
        bodyEn:
          'Doubly symmetric compact sections fail by flexural buckling, whereas thin-walled singly symmetric or cruciform open sections (angles, channels, tees) can fail at lower loads via pure torsional or coupled flexural-torsional buckling.',
      },
    ],
    solvingStepsFa: [
      'ضریب لاغری مؤثر $\\lambda = KL/r_{\\min}$ و تنش الاستیک اویلر $F_e = \\pi^2 E / \\lambda^2$ را حساب کنید.',
      'تنش $F_e$ را با آستانه غیرالاستیک (مثلاً $F_e > 0.44 F_y$ یا $\\lambda < C_c$) مقایسه کنید.',
      'در ناحیه غیرالاستیک، برای تحلیل تئوریک از $E_t$ (حد پایین انگسر–شنلی) و برای طراحی آیین‌نامه‌ای از منحنی پارابولیک جانسون یا $0.658^{F_y/F_e} F_y$ استفاده کنید.',
      'تأیید کنید که بار طراحی همواره زیر $P_t$ (یا $P_{\\text{code}}/\\Omega$) باقی می‌ماند.',
    ],
    solvingStepsEn: [
      'Compute slenderness $\\lambda = KL/r_{\\min}$ and elastic Euler stress $F_e = \\pi^2 E / \\lambda^2$.',
      'Check if the column falls in the inelastic regime ($\\lambda < C_c$ or $F_e > 0.44 F_y$).',
      'Evaluate Engesser tangent-modulus stress $\\sigma_t$ (lower bound) alongside AISC/Johnson inelastic curves.',
      'Confirm design axial load stays safely below inelastic capacity divided by safety factor.',
    ],
    workedExample: {
      titleFa: 'مثال حل‌شده: مقایسه بار انگسر ($P_t$)، کانسیدر ($P_r$) و جانسون برای ستون میانی ($KL/r = 65$)',
      titleEn: 'Worked Example: Engesser ($P_t$), Reduced-Modulus ($P_r$) & Johnson Comparison ($KL/r = 65$)',
      problemFa:
        'یک ستون مستطیلی میانی با لاغری $KL/r = 65$، $E = 200\\text{ GPa}$ و $\\sigma_Y = 300\\text{ MPa}$ در سطح تنش غیرالاستیک دارای مدول مماسی $E_t = 95\\text{ GPa}$ است. تنش اویلر، تنش انگسر، تنش مدول کاهش‌یافته و تنش پارابولیک جانسون را محاسبه و مقایسه کنید.',
      problemEn:
        'An intermediate rectangular column ($KL/r = 65$, $E = 200\\text{ GPa}$, $\\sigma_Y = 300\\text{ MPa}$) has tangent modulus $E_t = 95\\text{ GPa}$. Compare Euler, Engesser tangent-modulus, reduced-modulus, and Johnson stresses.',
      steps: [
        {
          labelFa: '۱. تنش اویلر الاستیک (نامعتبر در ناحیه غیرالاستیک)',
          labelEn: '1. Elastic Euler stress (invalid since $\\sigma_E > \\sigma_Y$)',
          latex: '\\sigma_E = \\dfrac{\\pi^2(200\\,000)}{65^2} = 467.2\\text{ MPa} > \\sigma_Y = 300\\text{ MPa}',
        },
        {
          labelFa: '۲. تنش مدول مماسی انگسر (حد پایین شنلی) و مدول کاهش‌یافته',
          labelEn: '2. Engesser tangent-modulus (lower bound) & Reduced-modulus (upper bound)',
          latex: '\\sigma_t = \\dfrac{\\pi^2(95\\,000)}{65^2} = 221.9\\text{ MPa} \\;,\\quad E_r = \\dfrac{4(200)(95)}{(\\sqrt{200}+\\sqrt{95})^2} = 133.2\\text{ GPa} \\Rightarrow \\sigma_r = 311.1\\text{ MPa}',
        },
        {
          labelFa: '۳. مقایسه با منحنی غیرالاستیک جانسون ($C_c = 114.7$)',
          labelEn: '3. Comparison with Johnson inelastic parabola ($C_c = 114.7$)',
          latex: '\\sigma_{\\text{Johnson}} = 300\\left[1 - \\dfrac{1}{2}\\left(\\dfrac{65}{114.7}\\right)^2\\right] = 251.9\\text{ MPa} \\quad (\\sigma_t < \\sigma_{\\text{Johnson}} < \\sigma_r)',
        },
      ],
      conclusionFa:
        'تئوری اویلر تنش غیرواقعی $467\\text{ MPa}$ می‌داد (خطای نزدیک به ۲ برابری!)، در حالی که بار بحرانی واقعی ستون میان حد پایین انگسر–شنلی ($221.9\\text{ MPa}$) و منحنی جانسون ($251.9\\text{ MPa}$) قرار می‌گیرد.',
      conclusionEn:
        'Elastic Euler grossly overpredicts ($467\\text{ MPa}$), whereas real inelastic buckling falls strictly between the Engesser–Shanley lower bound ($221.9\\text{ MPa}$) and the Johnson/AISC curve ($251.9\\text{ MPa}$).',
    },
    pitfallsFa: [
      'استفاده از فرمول اویلر برای ستون‌های میانی ($KL/r < C_c$) که می‌تواند ظرفیت ستون را تا ۲ برابر بیش از واقعیت تخمین بزند.',
      'تصور اینکه بار مدول کاهش‌یافته $P_r$ قابل دستیابی در عمل است — در حضور کوچک‌ترین نقص اولیه، بیشینه بار ستون همیشه بسیار نزدیک به $P_t$ است.',
    ],
    pitfallsEn: [
      'Using Euler\'s formula when $KL/r < C_c$, overestimating intermediate column capacity by up to 2×.',
      'Assuming the reduced-modulus load $P_r$ is attainable in practice; even tiny imperfections cap peak strength near $P_t$.',
    ],
    applicationsFa: [
      'طراحی ستون‌های فولادی ساختمانی در آیین‌نامه‌های AISC 360، Eurocode 3 و مبحث دهم',
      'تحلیل ستون‌های آلومینیومی و آلیاژهای بدون نقطه تسلیم تیز در هوافضا و سازه‌های فضاکار',
    ],
    applicationsEn: [
      'Steel building column design curves in AISC 360, Eurocode 3, and national standards',
      'Aerospace aluminum and titanium struts lacking a sharp yield plateau',
    ],
  },

  noncircular_torsion_contact: {
    parameters: [
      {
        symbol: 'q = \\tau t',
        nameFa: 'شار برشی پیچشی برِدت–باتو (مقطع بسته)',
        nameEn: 'Bredt–Batho Torsional Shear Flow (Closed Cell)',
        unit: 'N/mm',
        meaningFa: 'در یک لوله جدارنازک بسته با مساحت محصور خط میانی $A_m$، شار برشی در سراسر محیط ثابت است: $q = T / (2 A_m)$.',
        meaningEn: 'In a closed thin-walled tube enclosing midline area $A_m$, shear flow is uniform around the perimeter: $q = T / (2 A_m)$.',
      },
      {
        symbol: 'J_{\\text{closed}} / J_{\\text{open}}',
        nameFa: 'نسبت سختی پیچشی مقطع بسته به مقطع باز',
        nameEn: 'Closed vs. Open Torsional Stiffness Ratio',
        unit: 'بدون بعد',
        meaningFa: 'ایجاد حتی یک شکاف باریک طولی در لوله، مسیر بسته شار برشی را قطع کرده و سختی پیچشی $J$ را به مرتبه $(R/t)^2$ (صدها برابر!) سقوط می‌دهد.',
        meaningEn: 'Cutting a tiny longitudinal slit breaks the closed shear-flow loop, collapsing torsional stiffness $J$ by order $(R/t)^2$ (often 100×–500×).',
      },
      {
        symbol: 'p_{\\max}, b',
        nameFa: 'فشار تماسی بیشینه هرتز و نیم‌عرض سطح تماس',
        nameEn: 'Peak Hertzian Contact Pressure & Contact Half-Width',
        unit: 'MPa, mm',
        meaningFa: 'در تماس دو جسم منحنی (چرخ روی ریل، نئوپرن/غلتک تکیه‌گاه پل)، سطح تماس بسیار کوچک بوده و فشار سهموی تا $p_{\\max}$ تولید می‌کند.',
        meaningEn: 'Curved bodies in contact (wheel-on-rail, bridge roller bearings) create tiny elliptical/strip footprints with peak pressure $p_{\\max}$.',
      },
      {
        symbol: '\\tau_{\\max} \\approx 0.30\\,p_{\\max}',
        nameFa: 'تنش برشی زیرسطحی هرتز (در عمق $z \\approx 0.78\\,b$)',
        nameEn: 'Subsurface Maximum Shear Stress (at Depth $z \\approx 0.78\\,b$)',
        unit: 'MPa',
        meaningFa: 'تنش برشی بیشینه نه در سطح تماس بلکه زیر سطح در عمق $0.78\\,b$ رخ می‌دهد و عامل اصلی پوسته‌شدن خستگی (Pitting/Spalling) است.',
        meaningEn: 'Maximum shear occurs beneath the surface at $z \\approx 0.78\\,b$ rather than at the surface, driving subsurface rolling-contact fatigue spalling.',
      },
    ],
    lessonSections: [
      {
        titleFa: '۱. پیچش مقاطع غیرمدور، تابیدگی و فرمول برِدت–باتو برای مقاطع جدارنازک',
        titleEn: '1. Noncircular Torsion, Warping & Bredt–Batho Thin-Walled Tubes',
        bodyFa:
          'در مقاطع غیرمدور (مربع، مستطیل، ناودانی، تیرآهن)، صفحات مقطع هنگام پیچش دیگر تخت باقی نمی‌مانند و دچار تابیدگی خارج از صفحه (Warping) می‌شوند؛ بیشینه تنش برشی در وسط ضلع بلند (و نه در گوشه‌ها — در گوشه‌های تیز $\\tau = 0$ است!) رخ می‌دهد. برای مقاطع جدارنازک بسته، شار برشی حلقه بسته می‌سازد ($J_{\\text{closed}} = 4 A_m^2 / \\oint ds/t$)، در حالی که برای مقاطع باز (ناودانی، I-شکل، لوله شکاف‌دار) تنها داریم $J_{\\text{open}} = \\frac{1}{3}\\sum s_i t_i^3$.',
        bodyEn:
          'Noncircular shafts warp out of plane under torque; peak shear stress occurs at the midpoint of the longest flat side (while sharp corners carry zero shear!). Closed thin-walled sections form an efficient closed shear-flow loop ($J = 4 A_m^2 / \\oint ds/t$), whereas open thin-walled profiles rely only on $J = \\frac{1}{3}\\sum s_i t_i^3$.',
        formula: '\\tau_{\\text{closed}} = \\dfrac{T}{2 A_m t} \\;,\\quad J_{\\text{closed}} = \\dfrac{4 A_m^2}{\\oint \\frac{ds}{t}} \\qquad\\text{vs.}\\qquad J_{\\text{open}} = \\dfrac{1}{3}\\sum s_i t_i^3',
      },
      {
        titleFa: '۲. نظریه تنش تماسی هرتز (Hertz Contact Mechanics)',
        titleEn: '2. Hertzian Contact Stress Theory (Cylinders & Spheres)',
        bodyFa:
          'وقتی یک غلتک تکیه‌گاه پل یا چرخ قطار به شعاع $R$ با نیروی خطی $F/L$ روی صفحه تخت فولادی قرار می‌گیرد، تماس نقطه‌ای/خطی ایده‌آل بر اثر تغییرشکل الاستیک به نواری به عرض $2b$ تبدیل می‌شود. به دلیل فشار همه‌جانبه در سطح ($z=0$)، بیشینه تنش برشی $\\tau_{\\max} \\approx 0.30\\,p_{\\max}$ نه در سطح بلکه در عمق $z \\approx 0.78\\,b$ زیر سطح رخ می‌دهد.',
        bodyEn:
          'When a bridge roller bearing or train wheel of radius $R$ presses against a flat rail with line load $F/L$, elastic flattening forms a contact strip of width $2b$. Because hydrostatic compression suppresses shear right at the surface, peak shear $\\tau_{\\max} \\approx 0.30\\,p_{\\max}$ arises beneath the surface at depth $z \\approx 0.78\\,b$.',
        formula: 'b = \\sqrt{\\dfrac{4 (F/L) R}{\\pi E^*}} \\;,\\qquad p_{\\max} = \\dfrac{2(F/L)}{\\pi b} \\;,\\qquad \\dfrac{1}{E^*} = \\dfrac{1-\\nu_1^2}{E_1} + \\dfrac{1-\\nu_2^2}{E_2}',
      },
      {
        titleFa: '۳. کاربرد مستقیم در پل‌های عرشه جعبه‌ای و تکیه‌گاه‌های غلتکی',
        titleEn: '3. Box-Girder Bridges & Roller Bearing Engineering',
        bodyFa:
          'دلیل اصلی انتخاب عرشه جعبه‌ای بسته (Box Girder) در پل‌های قوسی و پیچ‌دار، سختی پیچشی عظیم $J_{\\text{closed}}$ آن در برابر بارهای نامتقارن ترافیکی است. همچنین در طراحی تکیه‌گاه‌های غلتکی و مفصلی پل‌های فولادی و ریل راه‌آهن، کنترل تنش برشی زیرسطحی هرتز از خردشدگی و پوسته‌شدن خستگی سطح تماس جلوگیری می‌کند.',
        bodyEn:
          'Curved highway bridges overwhelmingly adopt closed box girders because of their massive Bredt–Batho torsional rigidity. Likewise, Hertzian subsurface shear limits govern the diameter and hardness of steel bridge rollers, pins, and rail heads.',
      },
    ],
    solvingStepsFa: [
      'در پیچش جدارنازک، ابتدا تشخیص دهید مقطع «بسته» است یا «باز» (حتی یک شکاف ۱ میلی‌متری مقطع را باز می‌کند!).',
      'برای مقطع بسته، مساحت محصور خط میانی $A_m$ را حساب کرده و از $q = T/(2A_m)$ و $J = 4A_m^2 / \\oint(ds/t)$ استفاده کنید.',
      'در مسائل تماس هرتز، ابتدا مدول معادل $E^*$ و نیم‌عرض تماس $b$ را محاسبه کنید.',
      'فشار بیشینه $p_{\\max}$ و تنش برشی زیرسطحی $\\tau_{\\max} = 0.30\\,p_{\\max}$ در عمق $0.78\\,b$ را با مقاومت برشی ماده بسنجید.',
    ],
    solvingStepsEn: [
      'Classify the thin-walled cross-section as closed or open (even a 1 mm slit turns a tube open!).',
      'For closed cells, compute midline enclosed area $A_m$, shear flow $q = T/(2A_m)$, and $J = 4A_m^2 / \\oint(ds/t)$.',
      'For Hertzian contact, evaluate effective modulus $E^*$ and contact half-width $b$.',
      'Compute peak pressure $p_{\\max}$ and verify subsurface shear $\\tau_{\\max} = 0.30\\,p_{\\max}$ at $z = 0.78\\,b$.',
    ],
    workedExample: {
      titleFa: 'مثال حل‌شده: مقایسه لوله بسته و شکاف‌دار ($R=50, t=4\\text{ mm}$) + تماس هرتز غلتک پل',
      titleEn: 'Worked Example: Closed vs. Slit Tube ($R=50, t=4\\text{ mm}$) & Bridge Roller Hertz Contact',
      problemFa:
        'الف) لوله فولادی با شعاع میانی $R=50\\text{ mm}$ و ضخامت $t=4\\text{ mm}$ تحت پیچش $T=2.0\\text{ kN}\\cdot\\text{m}$ است؛ تنش و سختی پیچشی آن را در دو حالت بسته و دارای شکاف طولی مقایسه کنید. ب) غلتک فولادی پل ($R=100\\text{ mm}$, $E=200\\text{ GPa}, \\nu=0.3$) تحت بار خطی $F/L = 200\\text{ N/mm}$ روی صفحه فولادی قرار دارد؛ $p_{\\max}$ و $\\tau_{\\max}$ را بیابید.',
      problemEn:
        '(a) Compare shear stress and torsional stiffness $J$ of a steel tube ($R=50\\text{ mm}, t=4\\text{ mm}$) under $T=2.0\\text{ kN}\\cdot\\text{m}$ when closed vs. longitudinally slit. (b) Find $p_{\\max}$ and subsurface $\\tau_{\\max}$ for a steel bridge roller ($R=100\\text{ mm}$, $F/L=200\\text{ N/mm}$) on a flat steel plate.',
      steps: [
        {
          labelFa: '۱. لوله بسته (برِدت–باتو) در برابر لوله شکاف‌دار باز',
          labelEn: '1. Closed tube (Bredt–Batho) vs. open slit tube',
          latex: 'J_{\\text{closed}} = 2\\pi R^3 t = 3.142\\times 10^6\\text{ mm}^4 \\;(\\tau = 31.8\\text{ MPa}) \\quad\\text{vs.}\\quad J_{\\text{open}} = \\dfrac{2\\pi R t^3}{3} = 6702\\text{ mm}^4 \\;(\\tau = 1193.7\\text{ MPa})',
        },
        {
          labelFa: '۲. مدول معادل و نیم‌عرض تماس هرتز برای غلتک روی صفحه',
          labelEn: '2. Effective modulus $E^*$ & Hertzian contact half-width $b$',
          latex: 'E^* = \\dfrac{E}{2(1-\\nu^2)} = 109.89\\text{ GPa} \\;,\\qquad b = \\sqrt{\\dfrac{4(200)(100)}{\\pi(109\\,890)}} = 0.481\\text{ mm}',
        },
        {
          labelFa: '۳. فشار بیشینه تماس و بیشینه تنش برشی زیرسطحی',
          labelEn: '3. Peak contact pressure & subsurface maximum shear stress',
          latex: 'p_{\\max} = \\dfrac{2(200)}{\\pi(0.4814)} = 264.5\\text{ MPa} \\;,\\qquad \\tau_{\\max} \\approx 0.30\\,p_{\\max} = 79.4\\text{ MPa}\\;(\\text{at } z = 0.375\\text{ mm})',
        },
      ],
      conclusionFa:
        'یک شکاف ساده در لوله، سختی پیچشی را ۴۶۹ برابر کاهش و تنش برشی را ۳۷.۵ برابر افزایش می‌دهد! در غلتک پل نیز تنش بحرانی برش در عمق $0.375\\text{ mm}$ زیر سطح فولاد شکل می‌گیرد.',
      conclusionEn:
        'A tiny slit slashes torsional stiffness by 469× and spikes shear stress by 37.5×! Meanwhile, peak roller shear occurs $0.375\\text{ mm}$ below the steel contact surface.',
    },
    pitfallsFa: [
      'استفاده از فرمول دایره‌ای $\\tau = Tr/J$ برای مقاطع مستطیلی یا باز (این فرمول فقط برای دایره و حلقه دایره‌ای بسته معتبر است و برای مربع بیشینه تنش را در گوشه پیش‌بینی می‌کند که کاملاً غلط است!).',
      'فراموش کردن محاسبه تنش برشی زیرسطحی در عمق $0.78\\,b$ و بسنده کردن به چک سطح تماس در ریل‌ها و بلبرینگ‌ها.',
    ],
    pitfallsEn: [
      'Applying circular $\\tau = Tr/J$ to rectangular or open sections (wrongly predicting peak shear at corners where true shear is zero!).',
      'Checking only surface pressure while overlooking subsurface shear failure at depth $z \\approx 0.78\\,b$.',
    ],
    applicationsFa: [
      'عرشه‌های جعبه‌ای بسته پل‌های قوسی و شفت‌های انتقال قدرت غیرمدور',
      'تکیه‌گاه‌های غلتکی پل‌های فولادی، تماس چرخ قطار با ریل، چرخ‌دنده‌ها و بلبرینگ‌ها',
    ],
    applicationsEn: [
      'Closed box-girder curved bridges and noncircular power-transmission shafts',
      'Steel bridge roller bearings, railway wheel–rail contacts, gears, and rolling bearings',
    ],
  },
};
