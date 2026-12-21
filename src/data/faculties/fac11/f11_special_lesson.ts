import type { StandardUniversityLesson } from '../../university_lessons_types';

/**
 * Faculty 11 (CE-990) · Phase 6 Complete Pedagogical Rewrite
 * Lesson: Thin Shells, Spherical Domes, Suspended Cables & Tension Membranes (CE-997)
 * Full Tool #28 (`shell_cable_spatial`) parity + integrated suspended-cable theory.
 */
export const F11_SPECIAL_LESSON: StandardUniversityLesson = {
  subtopicId: 'f11_special',
  facultyId: 'fac11',
  code: 'CE-997',
  titleFa: 'سازه‌های فضایی خاص: پوسته‌های جدارنازک، گنبدهای کروی، کابل‌های معلق و غشاهای کششی',
  titleEn: 'Special Spatial Structures: Thin Shells, Spherical Domes, Suspended Cables & Tension Membranes',
  prerequisitesFa: [
    'پایداری سازه‌ها و کمانش الاستیک/غیرخطی (دانشکده ۲)',
    'تحلیل سازه‌های سه‌بعدی، قوس‌ها و کابل‌ها (دانشکده ۲)',
  ],
  prerequisitesEn: [
    'Structural stability & elastic/nonlinear buckling (Fac. 2)',
    '3D spatial structures, arches & cables (Fac. 2)',
  ],
  learningObjectivesFa: [
    'مقایسهٔ ساختاری دو راهبرد پوشش یک دهانهٔ ثابت ($L$): گنبد کروی فشاری (تیر حلقهٔ کششی محیطی و خطر کمانش) در برابر سقف کابلی/غشایی کششی (حلقهٔ فشاری یا مهارهای کششی و نیاز به پیش‌تنیدگی ضدباد).',
    'محاسبهٔ نیروهای غشایی نصف‌النهاری ($N_\\phi$)، حلقوی ($N_\\theta$)، زاویهٔ تغییر علامت نسبت طلایی ($\\phi^* = 51.83^\\circ$)، کشش حلقهٔ محیطی ($T_{\\text{ring}}$) و طول میرایی خمش موضعی لبه ($l_b$).',
    'تفکیک فشار بحرانی کمانش عملی با ضریب تقلیل نقص هندسی ($q_{\\text{cr}} = 0.25E(t/R)^2$) از تئوری ایده‌آل زوئلی ($\\approx 1.18E(t/R)^2$) و تحلیل نقش ضخامت ($t^2$) و خزش بتن.',
    'تحلیل کامل کابل معلق سهموی ($H = wL^2/(8f)$، $T_{\\max}$، تنش و طول قوس)، اثبات دو برابر شدن دقیق $H$ هنگام نصف کردن افتادگی $f$، و تشخیص مرز اعتبار تقریب سهمی (بار روی تصویر افقی $dx$) در برابر منحنی زنجیره‌ای دقیق (بار روی طول قوس $ds$).',
  ],
  learningObjectivesEn: [
    'Compare two structural strategies spanning the exact same clear span ($L$): a compressive spherical dome (perimeter tension ring + buckling) vs. a tensile cable/membrane roof (compression ring/tie-backs + wind-uplift prestressing).',
    'Compute spherical dome meridional thrust ($N_\\phi$), hoop resultant ($N_\\theta$), the golden-ratio hoop transition angle ($\\phi^* = 51.83^\\circ$), base ring tension ($T_{\\text{ring}}$), and Geckeler edge-bending decay length ($l_b$).',
    'Distinguish imperfection-knockdown thin-shell buckling ($q_{\\text{cr}} = 0.25E(t/R)^2$) from classical ideal Zoelly theory ($\\approx 1.18E(t/R)^2$) and evaluate sensitivity to thickness ($t^2$) and concrete creep.',
    'Analyze parabolic suspended cables ($H = wL^2/(8f)$, $T_{\\max}$, axial stress, arc length), prove why halving sag $f$ exactly doubles $H$, and separate uniform horizontal-projection loading ($dx$, parabola) from uniform arc-length self-weight ($ds$, catenary).',
  ],
  introductionFa:
    '**سؤال آغازین:** می‌خواهید یک تالار بدون ستون با دهانهٔ ثابت **$L = 60\\;\\text{m}$** را با نسبت خیز/افتادگی یکسان **$h = f = 10\\;\\text{m}$** ($L/6$) بپوشانید. دو راهبرد رقیب پیش روی شماست: (الف) یک **گنبد بتنی جدارنازک کروی** به ضخامت تنها $120\\;\\text{mm}$ که در آن تمام بار ثقلی از راه فشار درون‌صفحه منتقل می‌شود؛ یا (ب) یک **سقف کابلی/غشایی معلق** که تمام بار را با کشش محوری خالص بدون هیچ خطر کمانشی تحمل می‌کند. کدام‌یک به **تیر حلقهٔ کششی** و کدام‌یک به **تیر حلقهٔ فشاری یا مهارهای زمین‌گیر (Tie-backs)** نیاز دارد؟ اگر معمار بخواهد سقف کابلی کم‌عمق‌تر شود و افتادگی $f$ را نصف کند، نیروی مهار افقی $H$ دقیقاً چند برابر می‌شود؟ در این درس، مکانیک مشترک و تضادهای کلیدی پوسته‌های فشاری و کابل‌های کششی را با هم‌ترازی دقیق با **ابزار ۲۸ (`shell_cable_spatial`)** بررسی می‌کنیم.',
  introductionEn:
    '**Opening Question:** You must roof a column-free **$L = 60\\;\\text{m}$** arena with identical profile depth **$h = f = 10\\;\\text{m}$** ($L/6$). Two competing structural philosophies exist: (A) a **$120\\;\\text{mm}$ thin spherical concrete dome** carrying gravity through biaxial in-plane compression, or (B) a **suspended tensile cable/membrane roof** carrying load in pure axial tension with zero member buckling. Which system requires a **perimeter tension ring** versus a **compression ring or tie-back anchorages**? And if the architect flattens the cable roof by halving sag $f$, by what exact factor does the horizontal anchorage pull $H$ multiply? This lesson unpacks both systems side by side with exact **Tool #28 (`shell_cable_spatial`)** parity.',
  conceptualExplanationFa: [
    '**۱. رفتار غشایی گنبد کروی، زاویهٔ طلایی ۵۱.۸۳° و خمش موضعی لبه ($l_b$):** در یک پوستهٔ کروی نازک ($R/t \\gg 20$) تحت بار ثقلی یکنواخت روی سطح $q$، بار عمود بر پوسته به‌جای خمش ناکارآمد دال، به دو نیروی درون‌صفحه تبدیل می‌شود:\n- **نیروی نصف‌النهاری ($N_\\phi = \\frac{-qR}{1+\\cos\\phi}$):** از تاج تا تکیه‌گاه همواره **فشاری** است و به سمت لبه افزایش می‌یابد.\n- **نیروی حلقوی ($N_\\theta = -qR(\\cos\\phi - \\frac{1}{1+\\cos\\phi})$):** تا زاویهٔ نسبت طلایی **$\\phi^* = \\arccos\\frac{\\sqrt{5}-1}{2} = 51.83^\\circ$** فشاری است و در گنبدهای عمیق‌تر ($\\phi > 51.83^\\circ$، مثلاً $\\phi = 65^\\circ$ با $N_\\theta = +35.3\\;\\text{kN/m}$) به **کشش محیطی** تغییر علامت می‌دهد و نیازمند میلگرد یا پس‌کشیدگی حلقوی در ناحیهٔ پایینی است.\n- **تیر حلقهٔ کششی و خمش موضعی لبه (Edge-Disturbance Bending):** رانش مایل لبهٔ گنبد یک مؤلفهٔ افقی رو به بیرون ایجاد می‌کند که باید با **تیر حلقهٔ کششی محیطی** ($T_{\\text{ring}} = |N_\\phi|R\\sin\\phi\\cos\\phi$) مهار شود. اما ناسازگاری تغییرشکل شعاعی میان پوستهٔ نازک و حلقهٔ صلب، یک **باند خمش موضعی لبه** به طول میرایی گکلر $l_b = \\sqrt{Rt / \\sqrt{3(1-\\nu^2)}} \\approx 0.76\\sqrt{Rt}$ (حدود $1.41\\;\\text{m}$ برای گنبد مبنا) پدید می‌آورد که در طراحی واقعی با ضخیم‌شدگی تدریجی لبه (Edge Haunch) و آرماتور خمشی دو لایه مهار می‌شود.',
    '**۲. کمانش حساس به نقص پوسته‌های نازک (Knockdown در برابر زوئلی):** یک تلهٔ کلاسیک در طراحی گنبدهای بتنی آن است که تنش فشاری غشایی بسیار ناچیز است (مثلاً در گنبد مبنا فقط $0.59\\;\\text{MPa}$!) و مهندس بی‌تجربه تصور می‌کند می‌توان ضخامت را تا $40\\;\\text{mm}$ کم کرد. در عمل، گنبدهای کروی نازک دچار **کمانش ناگهانی (Snap-Through Buckling)** فوق‌العاده حساس به نقص‌های هندسی قالب‌بندی، بارگذاری نامتقارن و خزش بلندمدت بتن می‌شوند:\n- فشار کمانش ایده‌آل الاستیک **زوئلی (Zoelly)** برای $\\nu = 0.2$ برابر $q_{\\text{cr,Zoelly}} = \\frac{2}{\\sqrt{3(1-\\nu^2)}}E(t/R)^2 \\approx 1.18\\,E(t/R)^2$ است ($606.1\\;\\text{kPa}$ برای مبنا).\n- به دلیل حساسیت شدید به نقص هندسی، مدل محافظه‌کارانهٔ ابزار ۲۸ از ضریب تقلیل تجربی **$0.25$** (حدود یک‌پنجم تئوری ایده‌آل!) استفاده می‌کند: $q_{\\text{cr}} = 0.25\\,E(t/R)^2$ ($128.6\\;\\text{kPa}$ و $FS = 28.6$ برای $t=120\\;\\text{mm}$). اگر ضخامت یک‌سوم شود ($t = 40\\;\\text{mm}$)، با وجود تنش فشاری پایین $1.76\\;\\text{MPa}$، ظرفیت کمانش به نسبت $(1/3)^2 = 1/9$ سقوط کرده و به $14.3\\;\\text{kPa}$ ($FS = 3.2 < 4.0$) می‌رسد!',
    '**۳. کابل‌های معلق، نصف کردن افتادگی ($f$)، پیش‌تنیدگی ضدباد و سهمی در برابر زنجیره‌ای:** برخلاف گنبد فشاری، یک کابل منعطف هیچ سختی خمشی ندارد و شکل هندسی خود را دقیقاً با خط فشار بار منطبق می‌کند (Form-Active). تحت بار گستردهٔ یکنواخت $w$ روی **تصویر افقی دهانه ($dx$)**، تعادل لنگر در وسط دهانه شکل **سهمی** و نیروی افقی ثابت را نتیجه می‌دهد:\n$$H = \\frac{wL^2}{8f},\\qquad V = \\frac{wL}{2},\\qquad T_{\\max} = H\\sqrt{1 + \\left(\\frac{4f}{L}\\right)^2}$$\n- **آزمایش کلیدی نصف کردن افتادگی ($f \\to f/2$):** از آنجا که $H$ نسبت عکس خطی با $f$ دارد، نصف کردن افتادگی از $7.5\\;\\text{m}$ به $3.75\\;\\text{m}$ در دهانهٔ $80\\;\\text{m}$ ($w = 18\\;\\text{kN/m}$) نیروی مهار افقی $H$ را **دقیقاً ۲ برابر** ($1920.0 \\to 3840.0\\;\\text{kN}$) می‌کند؛ در حالی که عکس‌العمل قائم $V = 720.0\\;\\text{kN}$ ثابت می‌ماند و بنابراین $T_{\\max}$ با رشد **$+90.5\\%$** از $2050.6$ به $3906.9\\;\\text{kN}$ (و تنش کابل به $1627.9\\;\\text{MPa}$!) جهش می‌کند.\n- **پیش‌تنیدگی و پایداری در برابر مکش باد (Wind Uplift):** کابل ساده و سبک زیر مکش رو به بالای باد شل شده و دچار نوسان شدید (Flutter) می‌شود. راهکار مهندسی در سقف‌های کابلی و غشایی، ایجاد **انحنای دوجهتهٔ متضاد (زین‌اسبی / Anti-clastic)** و اعمال **پیش‌تنیدگی** با شبکه‌ای از کابل‌های تثبیت‌کنندهٔ رو به پایین است تا در هر دو جهت بار ثقلی و مکش باد، همهٔ کابل‌ها همواره در کشش باقی بمانند.\n- **بار روی تصویر افقی ($dx$, سهمی) در برابر بار روی طول قوس ($ds$, زنجیره‌ای Catenary):** فرمول $H = wL^2/(8f)$ ابزار ۲۸ فرض می‌کند بار $w$ بر واحد **طول افقی** یکنواخت است (مانند عرشهٔ افقی پل معلق یا بام سبک). اگر بار غالب وزن خود کابل بر واحد **طول قوس $ds$** باشد، منحنی دقیق **زنجیره‌ای** ($y = a\\cosh(x/a)$، $H_{\\text{cat}} = wa$) است. در افتادگی کم ($f/L = 0.094$) اختلاف تنها **$+1.15\\%$** است ($1942.1$ در برابر $1920.0\\;\\text{kN}$)؛ اما در کابل‌های عمیق ($f/L = 0.30$) نیروی زنجیره‌ای بیش از **$+10.3\\%$** در $H$ و **$+16.7\\%$** در $T_{\\max}$ از سهمی بزرگ‌تر می‌شود!',
    '**۴. مقایسهٔ مهندسی در یک دهانهٔ ثابت یکسان ($L = 60\\;\\text{m},\\; h = f = 10\\;\\text{m},\\; q = 4.5\\;\\text{kPa}$):**\n- **گنبد کروی فشاری ($R = 50\\;\\text{m},\\; \\phi = 36.87^\\circ$):** فشار غشایی $N_\\phi = -125.0\\;\\text{kN/m}$، **تیر حلقهٔ کششی** $T_{\\text{ring}} = 3000.0\\;\\text{kN}$ برای جلوگیری از بازشدن پای گنبد، حالت حدی حاکم **کمانش حساس به نقص** ($FS = 9.0$) و خمش موضعی لبه ($l_b$)، و مقاومت ذاتی بالا برابر مکش باد.\n- **سقف کابلی کششی (نوار بارگیر $4\\;\\text{m}$، $w = 18\\;\\text{kN/m}$):** کشش محوری خالص $T_{\\max} = 973.5\\;\\text{kN}$ بدون هیچ کمانشی در بام، نیاز به **حلقهٔ فشاری محیطی یا مهارهای کششی زمین‌گیر (Tie-back Anchorages)** برای تحمل کشش افقی $H = 810.0\\;\\text{kN}$، و الزام قطعی به **پیش‌تنیدگی / هندسهٔ زین‌اسبی** برای مهار مکش باد.\n- **هم‌ترازی با ابزار ۲۸ (`shell_cable_spatial`):** ابزار ۲۸ هر دو مدل گنبد کروی (غشایی + حلقهٔ کششی + کمانش $0.25$) و کابل سهموی ($H, T_{\\max}, \\sigma, L_{\\text{arc}}$) را به‌صورت هم‌زمان با ۹ ورودی SI محاسبه می‌کند (محدود به بار متقارن محوری در گنبد، بدون خمش لبهٔ گکلر و بدون زنجیره‌ای عمیق/فلاتر باد).',
  ],
  conceptualExplanationEn: [
    '**1. Spherical Dome Membrane Action, the Golden-Ratio 51.83° Transition & Edge Bending ($l_b$):** A thin spherical shell ($R/t \\gg 20$) converts gravity pressure $q$ into two in-plane membrane resultants instead of wasteful slab bending:\n- **Meridional Thrust ($N_\\phi = \\frac{-qR}{1+\\cos\\phi}$):** Purely **compressive** from apex to springing line, increasing toward the base.\n- **Hoop Resultant ($N_\\theta = -qR(\\cos\\phi - \\frac{1}{1+\\cos\\phi})$):** Compressive down to the exact golden-ratio angle **$\\phi^* = \\arccos\\frac{\\sqrt{5}-1}{2} = 51.83^\\circ$**, then flips into **circumferential tension** in steeper domes (e.g., at $\\phi = 65^\\circ$, $N_\\theta = +35.3\\;\\text{kN/m}$), requiring hoop reinforcement or post-tensioning.\n- **Perimeter Tension Ring & Localized Edge-Disturbance Bending:** The outward horizontal thrust at the springing line is restrained by a **perimeter tension ring beam** ($T_{\\text{ring}} = |N_\\phi|R\\sin\\phi\\cos\\phi$). Radial strain incompatibility between the flexible shell and stiff ring induces a **localized edge-bending boundary layer** of Geckeler decay length $l_b = \\sqrt{Rt / \\sqrt{3(1-\\nu^2)}} \\approx 0.76\\sqrt{Rt}$ ($1.41\\;\\text{m}$ for the baseline dome), detailed in practice via a gradual edge haunch and double-layer bending steel.',
    '**2. Imperfection-Sensitive Thin-Shell Buckling (Knockdown vs. Classical Zoelly):** Because membrane compressive stress in a concrete dome is tiny (only $0.59\\;\\text{MPa}$ in the baseline!), designers are tempted to make the shell ultra-thin. However, thin domes govern by sudden **snap-through buckling** that is severely sensitive to formwork imperfections, asymmetric snow/wind, and concrete creep:\n- Classical ideal elastic **Zoelly** buckling ($\\nu = 0.2$) predicts $q_{\\text{cr,Zoelly}} = \\frac{2}{\\sqrt{3(1-\\nu^2)}}E(t/R)^2 \\approx 1.18\\,E(t/R)^2$ ($606.1\\;\\text{kPa}$ for the baseline) — dangerously unconservative!\n- Tool #28 applies an empirical knockdown coefficient of **$0.25$** (roughly one-fifth of ideal Zoelly): $q_{\\text{cr}} = 0.25\\,E(t/R)^2$ ($128.6\\;\\text{kPa}$, $FS = 28.6$ at $t=120\\;\\text{mm}$). Thinning $t$ by one-third to $40\\;\\text{mm}$ slashes buckling capacity by $(1/3)^2 = 1/9$ down to $14.3\\;\\text{kPa}$ ($FS = 3.2 < 4.0$) even though membrane stress is only $1.76\\;\\text{MPa}$!',
    '**3. Suspended Cables, Halving Sag ($f$), Wind-Uplift Prestressing & Parabolic vs. Catenary:** Unlike a compression dome, a flexible cable has zero bending stiffness and adopts the funicular shape of its load (form-active). Under uniform load $w$ per unit **horizontal projection ($dx$)**, midspan moment equilibrium yields a **parabola**:\n$$H = \\frac{wL^2}{8f},\\qquad V = \\frac{wL}{2},\\qquad T_{\\max} = H\\sqrt{1 + \\left(\\frac{4f}{L}\\right)^2}$$\n- **Key Sag-Halving Experiment ($f \\to f/2$):** Because $H \\propto 1/f$, halving sag from $7.5\\;\\text{m}$ to $3.75\\;\\text{m}$ on an $80\\;\\text{m}$ span ($w = 18\\;\\text{kN/m}$) **exactly doubles** horizontal pull $H$ ($1920.0 \\to 3840.0\\;\\text{kN}$), while vertical support reaction $V = 720.0\\;\\text{kN}$ stays unchanged — driving $T_{\\max}$ up **$+90.5\\%$** ($2050.6 \\to 3906.9\\;\\text{kN}$) and cable stress to $1627.9\\;\\text{MPa}$!\n- **Prestressing & Anti-Clastic Wind-Uplift Stability:** A lightweight gravity cable goes slack and flutters violently under upward wind suction. Practical cable roofs and tension membranes use **prestressing** combined with opposing **anti-clastic (saddle) curvature** or downward stabilizing cables so all cables stay taut under both gravity and wind uplift.\n- **Horizontal-Projection Load ($dx$, Parabola) vs. Arc-Length Load ($ds$, Catenary):** Tool #28 assumes $w$ is uniform per horizontal length ($dx$, accurate for level suspended decks). When self-weight uniform per **arc length ($ds$)** governs, the exact profile is a **catenary** ($H_{\\text{cat}} = wa$). At shallow sag ($f/L = 0.094$), the difference is only **$+1.15\\%$** ($1942.1$ vs. $1920.0\\;\\text{kN}$); at deep sag ($f/L = 0.30$), catenary forces exceed parabolic by **$+10.3\\%$** in $H$ and **$+16.7\\%$** in $T_{\\max}$!',
    '**4. Head-to-Head Comparison Over the Exact Same Clear Span ($L = 60\\;\\text{m},\\; h = f = 10\\;\\text{m},\\; q = 4.5\\;\\text{kPa}$):**\n- **Compressive Spherical Dome ($R = 50\\;\\text{m},\\; \\phi = 36.87^\\circ$):** Membrane thrust $N_\\phi = -125.0\\;\\text{kN/m}$, **perimeter tension ring** $T_{\\text{ring}} = 3000.0\\;\\text{kN}$ restraining outward thrust, governed by **imperfection buckling** ($FS = 9.0$) and localized edge bending ($l_b$), with high inherent weight/stiffness against wind uplift.\n- **Tensile Cable Roof ($4\\;\\text{m}$ strip, $w = 18\\;\\text{kN/m}$):** Pure axial tension $T_{\\max} = 973.5\\;\\text{kN}$ with zero roof buckling, requiring a **perimeter compression ring or ground tie-back anchorages** to resist inward pull $H = 810.0\\;\\text{kN}$, plus mandatory **prestressing / anti-clastic geometry** against wind uplift.\n- **Tool #28 Scope (`shell_cable_spatial`):** Tool #28 pairs axisymmetric spherical membrane/knockdown-buckling formulas with shallow parabolic cable statics (excluding edge-bending moments, deep catenary self-weight, creep reductions, and wind flutter).',
  ],
  definitions: [
    {
      termFa: 'عملکرد غشایی و زاویهٔ گذار حلقوی ($\\phi^* = 51.83^\\circ$)',
      termEn: 'Membrane Action & Hoop Transition Angle ($\\phi^* = 51.83^\\circ$)',
      defFa: 'تحمل بار عمود بر پوسته صرفاً با نیروهای درون‌صفحه ($N_\\phi, N_\\theta$)؛ در گنبد کروی زیر بار یکنواخت، $N_\\theta$ در $\\cos\\phi^* = (\\sqrt{5}-1)/2$ صفر شده و پس از آن کششی می‌شود.',
      defEn: 'Carrying surface load via pure in-plane resultants ($N_\\phi, N_\\theta$); under uniform weight, spherical hoop force $N_\\theta$ vanishes at $\\cos\\phi^* = (\\sqrt{5}-1)/2$ and becomes tensile below.',
    },
    {
      termFa: 'خمش موضعی لبه گکلر (Geckeler Edge-Disturbance Bending, $l_b$)',
      termEn: 'Geckeler Edge-Disturbance Bending Zone ($l_b$)',
      defFa: 'نوار باریک کنار حلقهٔ محیطی ($l_b \\approx 0.76\\sqrt{Rt}$) که در آن ناسازگاری تغییرشکل پوسته و تیر حلقهٔ صلب باعث ایجاد لنگر خمشی موضعی می‌شود.',
      defEn: 'Narrow boundary layer near a stiff ring beam ($l_b \\approx 0.76\\sqrt{Rt}$) where radial displacement incompatibility generates localized meridional bending moments.',
    },
    {
      termFa: 'ضریب تقلیل کمانش پوسته (Shell Buckling Knockdown)',
      termEn: 'Thin-Shell Buckling Knockdown Factor',
      defFa: 'کاهش شدید فشار کمانش عملی ($0.25E(t/R)^2$) نسبت به تئوری ایده‌آل زوئلی ($1.18E(t/R)^2$) به علت حساسیت فوق‌العادهٔ پوسته‌های کروی به نقص هندسی و خزش.',
      defEn: 'Severe reduction from ideal Zoelly buckling ($1.18E(t/R)^2$) to practical knockdown capacity ($0.25E(t/R)^2$) due to geometric imperfection sensitivity and creep.',
    },
    {
      termFa: 'سهمی (بار روی $dx$) در برابر زنجیره‌ای (بار روی $ds$) و پایداری ضدباد',
      termEn: 'Parabola ($dx$ Load) vs. Catenary ($ds$ Load) & Anti-Clastic Stability',
      defFa: 'بار یکنواخت روی تصویر افقی شکل سهمی ($H=wL^2/(8f)$) و وزن یکنواخت روی طول قوس شکل زنجیره‌ای ($H_{\\text{cat}}=wa$) می‌دهد؛ مهار مکش باد در سقف‌های کششی نیازمند پیش‌تنیدگی و انحنای زین‌اسبی (Anti-clastic) است.',
      defEn: 'Uniform horizontal load yields a parabola ($H=wL^2/(8f)$) while uniform arc-length weight yields a catenary ($H_{\\text{cat}}=wa$); resisting wind uplift requires prestressing and anti-clastic curvature.',
    },
  ],
  formulas: [
    {
      nameFa: 'نیروهای غشایی گنبد کروی، تیر حلقهٔ کششی و طول میرایی لبه ($l_b$)',
      nameEn: 'Spherical Dome Membrane Resultants, Tension Ring & Edge Decay Length',
      latex: 'N_\\phi = \\frac{-qR}{1+\\cos\\phi},\\quad N_\\theta = -qR\\left(\\cos\\phi - \\frac{1}{1+\\cos\\phi}\\right),\\quad T_{\\text{ring}} = |N_\\phi|R\\sin\\phi\\cos\\phi,\\quad l_b \\approx 0.76\\sqrt{Rt}',
      symbolsFa: '$R$: شعاع کره ($\\text{m}$)، $\\phi$: نیم‌زاویه از تاج، $q$: بار سطحی ($\\text{kPa}$)، $t$: ضخامت پوسته ($\\text{m}$).',
      symbolsEn: '$R$: sphere radius (m), $\\phi$: half-opening angle, $q$: surface load (kPa), $t$: shell thickness (m).',
    },
    {
      nameFa: 'فشار بحرانی کمانش عملی با ضریب تقلیل در برابر تئوری ایده‌آل زوئلی',
      nameEn: 'Knockdown Practical Buckling vs. Classical Zoelly Elastic Buckling',
      latex: 'q_{\\text{cr,knock}} = 0.25\\,E\\left(\\frac{t}{R}\\right)^2,\\qquad q_{\\text{cr,Zoelly}} = \\frac{2}{\\sqrt{3(1-\\nu^2)}}E\\left(\\frac{t}{R}\\right)^2 \\approx 1.18\\,E\\left(\\frac{t}{R}\\right)^2',
      symbolsFa: 'نسبت $q_{\\text{cr,knock}} / q_{\\text{cr,Zoelly}} \\approx 0.21$؛ طراحی ایمن معمولاً نیازمند $FS_{\\text{buck}} = q_{\\text{cr,knock}}/q \\ge 4.0$ است.',
      symbolsEn: 'Ratio $q_{\\text{cr,knock}} / q_{\\text{cr,Zoelly}} \\approx 0.21$; safe thin-shell screening targets $FS_{\\text{buck}} = q_{\\text{cr,knock}}/q \\ge 4.0$.',
    },
    {
      nameFa: 'کابل معلق سهمی (بار روی $dx$) و مقایسه با زنجیره‌ای دقیق (بار روی $ds$)',
      nameEn: 'Parabolic Suspended Cable ($dx$ Load) & Exact Catenary ($ds$ Load)',
      latex: 'H = \\frac{wL^2}{8f},\\quad T_{\\max} = H\\sqrt{1 + \\left(\\frac{4f}{L}\\right)^2},\\quad L_{\\text{arc}} \\approx L\\left[1 + \\frac{8}{3}\\left(\\frac{f}{L}\\right)^2\\right],\\quad f_{\\text{cat}} = a\\left(\\cosh\\frac{L}{2a} - 1\\right)',
      symbolsFa: '$L$: دهانه افقی ($\\text{m}$)، $f$: افتادگی میانه ($\\text{m}$)، $w$: بار خطی ($\\text{kN/m}$)، $a$: پارامتر زنجیره‌ای ($H_{\\text{cat}} = wa$).',
      symbolsEn: '$L$: horizontal span (m), $f$: midspan sag (m), $w$: line load (kN/m), $a$: catenary parameter ($H_{\\text{cat}} = wa$).',
    },
  ],
  units: [
    { quantityFa: 'نیروهای غشایی ($N_\\phi, N_\\theta$)', quantityEn: 'Membrane Force Resultants', siUnit: 'kN/m', noteFa: 'تقسیم $|N_\\phi|$ بر $t\\;(\\text{mm})$ مستقیماً تنش $\\sigma_\\phi$ به $\\text{MPa}$ می‌دهد', noteEn: 'Divide $|N_\\phi|$ (kN/m) by $t$ (mm) directly for MPa' },
    { quantityFa: 'کشش حلقه ($T_{\\text{ring}}$) و نیروهای کابل ($H, V, T_{\\max}$)', quantityEn: 'Ring Tension & Cable Forces', siUnit: 'kN', noteFa: 'هم‌تراز دقیق تا $<10^{-6}$ با خروجی ابزار ۲۸ (`shell_cable_spatial`)', noteEn: 'Matches Tool #28 (`shell_cable_spatial`) to $<10^{-6}$' },
    { quantityFa: 'فشار کمانش ($q_{\\text{cr}}$) و بار سطحی ($q$)', quantityEn: 'Buckling & Surface Pressure', siUnit: 'kPa', noteFa: 'تبدیل $E$ از $\\text{GPa}$ به $\\text{kPa}$ با ضرب در $10^6$', noteEn: 'Convert $E$ from GPa to kPa by multiplying by $10^6$' },
    { quantityFa: 'تنش کابل ($\\sigma_{\\text{cable}}$) و طول میرایی لبه ($l_b$)', quantityEn: 'Cable Stress & Edge Decay Length', siUnit: 'MPa, m', noteFa: 'مقایسه $\\sigma_{\\text{cable}}$ با مقاومت فولاد کابل ($\\approx 1670\\text{–}1860\\;\\text{MPa}$)', noteEn: 'Check $\\sigma_{\\text{cable}}$ against strand tensile grades ($1670\\text{–}1860\\;\\text{MPa}$)' },
  ],
  workedExample: {
    titleFa: 'تحلیل کامل گنبد بتنی ۲۸ متری و کابل معلق ۸۰ متری (هم‌تراز دقیق ابزار ۲۸) + آزمون نصف کردن افتادگی',
    titleEn: 'Complete 28 m Spherical Dome & 80 m Suspended Cable Audit (Exact Tool #28 Parity) + Half-Sag Check',
    givenFa:
      '**ورودی‌های SI پیش‌فرض ابزار ۲۸ (`shell_cable_spatial`):** (الف) گنبد کروی بتنی با $R = 28\\;\\text{m}$، $\\phi = 38^\\circ$، $t = 120\\;\\text{mm}$، $q = 4.5\\;\\text{kPa}$ و $E = 28\\;\\text{GPa}$. (ب) کابل معلق سهموی با دهانهٔ $L = 80\\;\\text{m}$، افتادگی $f = 7.5\\;\\text{m}$، بار یکنواخت $w = 18.0\\;\\text{kN/m}$ و سطح مقطع $A = 2400\\;\\text{mm}^2$. تمام نیروهای کلیدی، کمانش، خمش لبه و اثر نصف شدن $f$ به $3.75\\;\\text{m}$ را بدون گردکردن زودهنگام محاسبه کنید.',
    givenEn:
      '**Tool #28 Default SI Inputs (`shell_cable_spatial`):** (A) Spherical concrete dome with $R = 28\\;\\text{m},\\; \\phi = 38^\\circ,\\; t = 120\\;\\text{mm},\\; q = 4.5\\;\\text{kPa},\\; E = 28\\;\\text{GPa}$. (B) Parabolic cable with $L = 80\\;\\text{m},\\; f = 7.5\\;\\text{m},\\; w = 18.0\\;\\text{kN/m},\\; A = 2400\\;\\text{mm}^2$. Compute all forces, buckling, edge band, and the half-sag ($f = 3.75\\;\\text{m}$) response keeping full intermediate precision.',
    steps: [
      {
        fa: '۱. هندسه و نیروهای غشایی گنبد (حفظ دقت کامل در $N_\\phi$ پیش از ضرب در تیر حلقه):',
        en: '1. Dome geometry & membrane resultants (retaining full precision in $N_\\phi$ before computing $T_{\\text{ring}}$):',
        latex: 'D_{\\text{base}} = 2(28)\\sin 38^\\circ = 34.48\\;\\text{m},\\quad N_\\phi = \\frac{-4.5(28)}{1 + \\cos 38^\\circ} = -70.469\\;\\text{kN/m}\\;(-70.5),\\quad N_\\theta = -28.8\\;\\text{kN/m}',
      },
      {
        fa: '۲. تنش فشاری، نیروی تیر حلقهٔ کششی محیطی و طول میرایی خمش لبه گکلر ($l_b$):',
        en: '2. Compressive stress, perimeter ring-beam tension, and Geckeler edge-bending decay length ($l_b$):',
        latex: '\\sigma_\\phi = \\frac{70.469}{120} = 0.59\\;\\text{MPa},\\quad T_{\\text{ring}} = 70.469(28)\\sin 38^\\circ\\cos 38^\\circ = 957.3\\;\\text{kN},\\quad l_b \\approx 0.76\\sqrt{28\\times 0.12} = 1.41\\;\\text{m}',
      },
      {
        fa: '۳. کمانش عملی با ضریب تقلیل $0.25$ در برابر تئوری ایده‌آل زوئلی ($\\nu = 0.2$):',
        en: '3. Practical knockdown buckling ($0.25$) versus classical ideal Zoelly elastic buckling ($\\nu = 0.2$):',
        latex: 'q_{\\text{cr}} = 0.25(28\\times 10^6)\\left(\\frac{0.12}{28}\\right)^2 = 128.6\\;\\text{kPa}\\;\\left(q_{\\text{cr,Zoelly}} = 606.1\\;\\text{kPa}\\right) \\implies FS_{\\text{buck}} = \\frac{128.6}{4.5} = 28.6 \\ge 4.0\\;(\\checkmark)',
      },
      {
        fa: '۴. تحلیل کابل معلق مبنا ($f = 7.5\\;\\text{m},\\; f/L = 0.094$) و کنترل تقریب زنجیره‌ای:',
        en: '4. Baseline parabolic cable ($f = 7.5\\;\\text{m},\\; f/L = 0.094$) and catenary cross-check:',
        latex: 'H = \\frac{18.0(80)^2}{8(7.5)} = 1920.0\\;\\text{kN},\\quad V = 720.0\\;\\text{kN},\\quad T_{\\max} = 2050.6\\;\\text{kN},\\quad \\sigma = 854.4\\;\\text{MPa},\\quad L_{\\text{arc}} = 81.88\\;\\text{m}',
      },
      {
        fa: '۵. آزمون نصف کردن افتادگی کابل ($f: 7.5 \\to 3.75\\;\\text{m}$): دو برابر شدن دقیق $H$ و جهش $T_{\\max}$:',
        en: '5. Halving cable sag ($f: 7.5 \\to 3.75\\;\\text{m}$): exact $2\\times$ jump in $H$ and $+90.5\\%$ jump in $T_{\\max}$:',
        latex: 'H_{\\text{half}} = \\frac{18.0(80)^2}{8(3.75)} = 3840.0\\;\\text{kN}\\;(2.00\\times),\\qquad T_{\\max,\\text{half}} = \\sqrt{3840^2 + 720^2} = 3906.9\\;\\text{kN}\\;(+90.5\\%),\\qquad \\sigma = 1627.9\\;\\text{MPa}',
      },
    ],
    answerFa:
      'در گنبد مبنا $N_\\phi = -70.5\\;\\text{kN/m}$، $N_\\theta = -28.8\\;\\text{kN/m}$ (تماماً فشاری چون $38^\\circ < 51.83^\\circ$)، کشش حلقهٔ محیطی **$957.3\\;\\text{kN}$** و $FS_{\\text{buck}} = 28.6$ (امن) است. در کابل مبنا $H = 1920.0\\;\\text{kN}$، $T_{\\max} = 2050.6\\;\\text{kN}$، $\\sigma = 854.4\\;\\text{MPa}$ و $L_{\\text{arc}} = 81.88\\;\\text{m}$ (زنجیره‌ای دقیق تنها $+1.15\\%$ بیشتر: $1942.1\\;\\text{kN}$)؛ با نصف کردن $f$ به $3.75\\;\\text{m}$، نیروی افقی دقیقاً دو برابر ($3840.0\\;\\text{kN}$) و کشش تکیه‌گاه $3906.9\\;\\text{kN}$ می‌شود.',
    answerEn:
      'Baseline dome: $N_\\phi = -70.5\\;\\text{kN/m}$, $N_\\theta = -28.8\\;\\text{kN/m}$ (all-compression since $38^\\circ < 51.83^\\circ$), exact ring tension **$957.3\\;\\text{kN}$**, and $FS_{\\text{buck}} = 28.6$. Baseline cable: $H = 1920.0\\;\\text{kN}$, $T_{\\max} = 2050.6\\;\\text{kN}$, $\\sigma = 854.4\\;\\text{MPa}$, $L_{\\text{arc}} = 81.88\\;\\text{m}$ (exact catenary is only $+1.15\\%$ higher at $1942.1\\;\\text{kN}$). Halving sag to $3.75\\;\\text{m}$ exactly doubles $H$ to $3840.0\\;\\text{kN}$ and raises $T_{\\max}$ to $3906.9\\;\\text{kN}$.',
  },
  diagramType: 'spec_shell_cable',
  diagramCaptionFa:
    'مقایسهٔ مسیر بار در گنبد کروی فشاری (تیر حلقهٔ کششی و باند خمش لبه $l_b$) و کابل معلق کششی (مهارهای افقی $H$، منحنی سهمی و زنجیره‌ای).',
  diagramCaptionEn:
    'Load paths in a compressive spherical dome (perimeter tension ring + edge bending band $l_b$) alongside a tensile suspended cable (tie-backs $H$, parabola vs. catenary).',
  commonMistakesFa: [
    'فراموش کردن باند خمش موضعی لبه ($l_b \\approx 0.76\\sqrt{Rt}$) در محل اتصال پوستهٔ نازک به تیر حلقهٔ صلب و طراحی نکردن ضخیم‌شدگی تدریجی (Haunch) و آرماتور خمشی دو لایه در این ناحیه.',
    'اعتماد به تنش فشاری پایین ($\\sigma_\\phi < 2\\;\\text{MPa}$) یا تئوری ایده‌آل زوئلی بدون ضریب تقلیل نقص هندسی ($0.25$) و نازک کردن افراطی گنبد تا آستانهٔ کمانش ناگهانی.',
    'به‌کاربردن گنبد با نیم‌زاویهٔ بیش از $51.83^\\circ$ بدون آرماتور کششی حلقوی در یک‌سوم پایینی، یا نادیده گرفتن پیش‌تنیدگی و انحنای زین‌اسبی در سقف‌های کابلی زیر مکش باد.',
    'اشتباه گرفتن گردکردن زودهنگام ($70.5 \\times 28\\sin 38^\\circ\\cos 38^\\circ = 957.9$) با مقدار دقیق ابزار ۲۸ ($957.3\\;\\text{kN}$)، و تصور اینکه نصف کردن $f$ نیروی $T_{\\max}$ را نیز دقیقاً ۲ برابر می‌کند (در حالی که فقط $H$ دقیقاً ۲ برابر می‌شود).',
  ],
  commonMistakesEn: [
    'Ignoring the localized Geckeler edge-bending zone ($l_b \\approx 0.76\\sqrt{Rt}$) at stiff ring junctions and omitting gradual edge thickening and double-layer bending steel.',
    'Relying on low compressive stress ($\\sigma_\\phi < 2\\;\\text{MPa}$) or unreduced Zoelly buckling instead of the imperfection knockdown factor ($0.25$), risking sudden snap-through.',
    'Building domes steeper than $51.83^\\circ$ without lower-zone hoop tension steel, or designing light cable roofs without wind-uplift prestressing and anti-clastic curvature.',
    'Prematurely rounding $N_\\phi$ ($957.9$ vs. exact $957.3\\;\\text{kN}$), or assuming halving cable sag doubles $T_{\\max}$ exactly (only $H$ doubles exactly while $V$ stays constant).',
  ],
  practicalNotesFa: [
    'برای آزمایش کامل ۹ ورودی SI گنبد کروی و کابل معلق، از **ابزار ۲۸ (`special_structures_lab`، حالت `shell_cable_spatial`)** استفاده کنید و فرض‌های مرزی (بار متقارن، بدون خمش لبه و بار افقی سهمی) را همواره در یادداشت محاسباتی ذکر نمایید.',
    'در سقف‌های کابلی دایره‌ای (Bicycle-Wheel Roofs) مشابه استادیوم‌ها، کشش شعاعی کابل‌ها به یک **تیر حلقهٔ فشاری بتنی/فولادی** در پیرامون منتقل می‌شود تا نیاز به مهارهای کششی وسیع خارج از ساختمان حذف گردد.',
  ],
  practicalNotesEn: [
    'Use **Tool #28 (`special_structures_lab`, mode `shell_cable_spatial`)** for full 9-input SI checks, always documenting its scope bounds (axisymmetric dome membrane, no edge bending, shallow parabolic horizontal load).',
    'Circular stadium cable roofs (bicycle-wheel systems) transfer inward radial cable pull into a self-equilibrating **perimeter compression ring**, eliminating massive external ground tie-back anchorages.',
  ],
  exercises: [
    {
      id: 'f11_sp_ex1',
      questionFa:
        '**۱. مفهومی–رفتاری (مقایسه در دهانهٔ ثابت):** برای پوشش یک سالن $60\\;\\text{m}$ با خیز/افتادگی یکسان $10\\;\\text{m}$، چرا گنبد بتنی به **حلقهٔ کششی** و سقف کابلی به **حلقهٔ فشاری یا مهار زمین‌گیر** نیاز دارد؟ نقش خمش موضعی لبه ($l_b$) در گنبد و پیش‌تنیدگی/انحنای زین‌اسبی در سقف کابلی چیست؟',
      questionEn:
        '**1. Behavioral Comparison (Same Fixed Span):** Covering a $60\\;\\text{m}$ hall with matched $10\\;\\text{m}$ rise/sag, why does a spherical dome need a **tension ring** whereas a cable roof needs a **compression ring or tie-backs**? Contrast edge bending ($l_b$) in the dome with prestressing/anti-clastic curvature in the cable roof.',
      solutionFa:
        'در گنبد کروی، نیروی نصف‌النهاری فشاری است و در پای گنبد رانش افقی **رو به بیرون** ایجاد می‌کند که باید با یک **حلقهٔ کششی** مهار شود؛ ناسازگاری تغییرشکل پوسته و حلقه نیز خمش موضعی در طول $l_b \\approx 0.76\\sqrt{Rt}$ می‌سازد. در سقف کابلی، نیروی کابل کششی است و تکیه‌گاه‌ها را **رو به داخل** می‌کشد، پس به **حلقهٔ فشاری** یا مهارهای کششی زمین‌گیر نیاز است و چون کابل سبک زیر مکش باد شل می‌شود، به پیش‌تنیدگی و انحنای متضاد زین‌اسبی (Anti-clastic) برای جلوگیری از فلاتر نیاز دارد.',
      solutionEn:
        'A compression dome pushes **outward** at its base, requiring a **tension ring** (and edge haunch detailing across $l_b \\approx 0.76\\sqrt{Rt}$ for bending compatibility). A tensile cable pulls **inward**, requiring a **compression ring** or external tie-backs; because light cables go slack under wind suction, prestressing and opposing anti-clastic curvature are mandatory to prevent uplift flutter.',
    },
    {
      id: 'f11_sp_ex2',
      questionFa:
        '**۲. عددی (نصف کردن افتادگی کابل و گنبد عمیق ۶۵°):** (الف) در کابل مبنا ($L=80\\;\\text{m},\\; w=18\\;\\text{kN/m}$)، با تغییر $f$ از $7.5\\;\\text{m}$ به $3.75\\;\\text{m}$، مقادیر $H$، $V$ و $T_{\\max}$ را حساب کنید و توضیح دهید چرا $T_{\\max}$ دو برابر نمی‌شود. (ب) در گنبد مبنا ($R=28\\;\\text{m},\\; q=4.5\\;\\text{kPa}$) اگر $\\phi$ به $65^\\circ$ افزایش یابد، مقدار و علامت $N_\\theta$ چیست؟',
      questionEn:
        '**2. Numerical (Half-Sag Cable & 65° Deep Dome):** (a) For $L=80\\;\\text{m},\\; w=18\\;\\text{kN/m}$, compute $H$, $V$, and $T_{\\max}$ when $f$ drops from $7.5$ to $3.75\\;\\text{m}$ and explain why $T_{\\max}$ does not double. (b) For the dome ($R=28\\;\\text{m},\\; q=4.5\\;\\text{kPa}$) deepened to $\\phi = 65^\\circ$, find the value and sign of $N_\\theta$.',
      solutionFa:
        '(الف) $H = 18(80)^2/(8\\times 3.75) = 3840.0\\;\\text{kN}$ (دقیقاً $2.00\\times$) و $V = 18(80)/2 = 720.0\\;\\text{kN}$ (ثابت)، پس $T_{\\max} = \\sqrt{3840^2 + 720^2} = 3906.9\\;\\text{kN}$ که $+90.5\\%$ رشد دارد نه $+100\\%$. (ب) برای $\\phi = 65^\\circ$ ($\\cos 65^\\circ = 0.42262$): $N_\\theta = -4.5(28)(0.42262 - 1/1.42262) = +35.3\\;\\text{kN/m}$ (علامت مثبت = **کشش حلقوی**).',
      solutionEn:
        '(a) $H = 18(80)^2/(8\\times 3.75) = 3840.0\\;\\text{kN}$ (exact $2.00\\times$), while $V = 720.0\\;\\text{kN}$ stays unchanged, giving $T_{\\max} = \\sqrt{3840^2 + 720^2} = 3906.9\\;\\text{kN}$ ($+90.5\\%$, not $+100\\%$). (b) At $\\phi = 65^\\circ$ ($\\cos 65^\\circ = 0.42262$), $N_\\theta = -4.5(28)(0.42262 - 1/1.42262) = +35.3\\;\\text{kN/m}$ (positive = **hoop tension**).',
      solutionLatex: 'H = 3840.0\\;\\text{kN},\\quad T_{\\max} = 3906.9\\;\\text{kN};\\qquad N_\\theta(65^\\circ) = +35.3\\;\\text{kN/m}\\;(\\text{Tension})',
    },
    {
      id: 'f11_sp_ex3',
      questionFa:
        '**۳. نقد مدل و مرز اعتبار (زوئلی در برابر Knockdown و سهمی در برابر زنجیره‌ای):** (الف) اگر ضخامت گنبد مبنا به $t = 40\\;\\text{mm}$ کاهش یابد، فشار کمانش تئوری زوئلی ($67.3\\;\\text{kPa}$) و کمانش عملی ابزار ۲۸ ($14.3\\;\\text{kPa}$) چه قضاوت متضادی می‌دهند؟ (ب) در یک کابل بسیار عمیق با $f/L = 0.30$ ($L=80\\;\\text{m},\\; f=24\\;\\text{m},\\; w=18\\;\\text{kN/m}$ تحت وزن خود بر واحد طول قوس)، چرا فرمول سهمی ابزار ۲۸ ($H = 600\\;\\text{kN}$) دست‌کم $10\\%$ دست‌پایین است؟',
      questionEn:
        '**3. Model Critique (Zoelly vs. Knockdown & Parabola vs. Catenary):** (a) If the dome is thinned to $t = 40\\;\\text{mm}$, contrast ideal Zoelly ($67.3\\;\\text{kPa}$) against Tool #28 knockdown ($14.3\\;\\text{kPa}$). (b) For a deep cable ($f/L = 0.30$, $L=80\\;\\text{m},\\; f=24\\;\\text{m},\\; w=18\\;\\text{kN/m}$ per arc length), why does Tool #28’s parabolic $H = 600\\;\\text{kN}$ underpredict by $>10\\%$?',
      solutionFa:
        '(الف) تئوری ایده‌آل زوئلی ضریب اطمینان کاذب $67.3/4.5 = 15.0$ نشان می‌دهد، اما مدل واقعی با ضریب تقلیل $0.25$ به $FS = 14.3/4.5 = 3.17 < 4.0$ رسیده و هشدار خطر کمانش ناگهانی (به‌ویژه با خزش بتن) می‌دهد. (ب) در $f/L = 0.30$ طول قوس کابل ($96.8\\;\\text{m}$) بسیار بیشتر از دهانه افقی ($80\\;\\text{m}$) است؛ چون وزن واقعی روی کل طول قوس $ds$ توزیع شده، بار کل کابل بیشتر است و حل دقیق زنجیره‌ای $H_{\\text{cat}} = 661.6\\;\\text{kN}$ ($+10.3\\%$) و $T_{\\max,\\text{cat}} = 1093.6\\;\\text{kN}$ ($+16.7\\%$) می‌دهد.',
      solutionEn:
        '(a) Ideal Zoelly gives an unconservative $FS = 67.3/4.5 = 15.0$, whereas the practical $0.25$ knockdown drops to $FS = 14.3/4.5 = 3.17 < 4.0$, flagging snap-through buckling risk. (b) At $f/L = 0.30$, true cable arc length ($96.8\\;\\text{m}$) vastly exceeds the $80\\;\\text{m}$ horizontal projection; carrying self-weight along $ds$ increases total weight and pushes exact catenary tension to $H_{\\text{cat}} = 661.6\\;\\text{kN}$ ($+10.3\\%$) and $T_{\\max,\\text{cat}} = 1093.6\\;\\text{kN}$ ($+16.7\\%$).',
    },
  ],
  summaryFa:
    'پوسته‌های کروی فشاری و کابل‌های کششی دو روی یک سکهٔ کارایی فضایی‌اند: گنبد بار را در فشار غشایی حمل می‌کند اما به حلقهٔ کششی، کنترل کمانش حساس به نقص ($0.25$) و جزئیات خمش لبه ($l_b$) وابسته است؛ کابل بار را بدون کمانش در کشش خالص حمل می‌کند اما به حلقهٔ فشاری/مهارهای افقی ($H \\propto 1/f$)، پیش‌تنیدگی ضدباد و تمایز سهمی ($dx$) از زنجیره‌ای ($ds$) وابسته است.',
  summaryEn:
    'Compressive spherical shells and tensile cables are dual long-span solutions: domes leverage biaxial membrane compression but require a tension ring, imperfection-knockdown buckling control ($0.25$), and edge-bending detailing ($l_b$); cables leverage buckling-free pure tension but demand compression rings/tie-backs ($H \\propto 1/f$), wind-uplift prestressing, and parabola-vs.-catenary discipline.',
  references: [
    'Billington, D.P. (1982). Thin Shell Concrete Structures, 2nd Ed., McGraw-Hill.',
    'Zingoni, A. (2018). Shell Structures in Civil and Mechanical Engineering, 2nd Ed., ICE Publishing.',
    'Irvine, H.M. (1981). Cable Structures, MIT Press.',
    'ACI 318 / ACI 334.1R — Concrete Shell Structures Practice and Commentary.',
  ],
  recommendedCalcId: 'special_structures_lab',
  recommendedSpecialMode: 'shell_cable_spatial',
  academicExt: {
    lastReviewedDate: '2026-12-21',
    standardDisclaimerFa:
      'روابط غشایی گنبد کروی، ضریب تقلیل کمانش ۰.۲۵ و کابل سهموی این درس برای آموزش و برآورد اولیه در واحدهای SI هستند؛ طراحی نهایی پوسته‌ها و بام‌های کششی نیازمند تحلیل اجزای محدود غیرخطی (نقص هندسی، خمش لبه، خزش و فلاتر باد) طبق ACI 334 / Eurocode است.',
    standardDisclaimerEn:
      'Spherical membrane formulas, the 0.25 buckling knockdown, and parabolic cable equations are for educational SI screening; final shell and tension-roof design requires nonlinear FE analysis (imperfections, edge bending, creep, and wind flutter) per ACI 334 / Eurocode.',
    interactiveSandboxType: 'special_shell_cable_lab',
    interactiveWalkthroughs: [
      {
        id: 'f11_sp_wt1',
        level: 'intermediate',
        titleFa: 'آزمون هدایت‌شده: نصف کردن افتادگی کابل ($f$) و کشش حلقهٔ گنبد ($T_{\\text{ring}}$)',
        titleEn: 'Guided Check: Halving Cable Sag ($f$) & Dome Ring Tension ($T_{\\text{ring}}$)',
        contextFa:
          'مدل پیش‌فرض ابزار ۲۸ (`shell_cable_spatial`): کابل با $L = 80\\;\\text{m}$ و $w = 18.0\\;\\text{kN/m}$ (افتادگی مبنا $f = 7.5\\;\\text{m}$ با $H = 1920.0\\;\\text{kN}$) و گنبد با $R = 28\\;\\text{m},\\; \\phi = 38^\\circ,\\; q = 4.5\\;\\text{kPa}$.',
        contextEn:
          'Tool #28 default (`shell_cable_spatial`): cable $L = 80\\;\\text{m},\\; w = 18.0\\;\\text{kN/m}$ (baseline $f = 7.5\\;\\text{m} \\Rightarrow H = 1920.0\\;\\text{kN}$) and dome $R = 28\\;\\text{m},\\; \\phi = 38^\\circ,\\; q = 4.5\\;\\text{kPa}$.',
        steps: [
          {
            id: 'f11_sp_wt1_s1',
            promptFa: 'گام ۱: اگر افتادگی کابل $f$ را از $7.5\\;\\text{m}$ به نصف ($3.75\\;\\text{m}$) کاهش دهیم، مؤلفهٔ افقی کشش کابل ($H$) چند کیلونیوتن می‌شود؟',
            promptEn: 'Step 1: If cable sag $f$ is halved from $7.5\\;\\text{m}$ to $3.75\\;\\text{m}$, what is the new horizontal tension $H$ in kN?',
            inputType: 'number',
            expectedNumber: 3840,
            tolerance: 10,
            unit: 'kN',
            hintFa: 'رابطهٔ $H = wL^2/(8f)$ نشان می‌دهد $H$ با $f$ نسبت عکس خطی دارد.',
            hintEn: 'From $H = wL^2/(8f)$, horizontal tension scales inversely with sag $f$.',
            simplerExampleFa: 'اگر در کابلی $H = 500\\;\\text{kN}$ باشد و $f$ نصف شود، $H$ دقیقاً دو برابر یعنی $1000\\;\\text{kN}$ می‌شود.',
            simplerExampleEn: 'If a cable has $H = 500\\;\\text{kN}$ and sag is halved, $H$ doubles to $1000\\;\\text{kN}$.',
            deeperNoteFa: 'دقت کن که $T_{\\max}$ به $3906.9\\;\\text{kN}$ ($+90.5\\%$) می‌رسد، چون $V = 720\\;\\text{kN}$ تغییر نکرده است.',
            deeperNoteEn: 'Notice $T_{\\max}$ grows $+90.5\\%$ to $3906.9\\;\\text{kN}$ because vertical reaction $V = 720\\;\\text{kN}$ is unchanged.',
            remedialNoteFa: 'محاسبه کن: $H = 18.0 \\times 80^2 / (8 \\times 3.75) = 3840.0\\;\\text{kN}$.',
            remedialNoteEn: 'Compute $H = 18.0 \\times 80^2 / (8 \\times 3.75) = 3840.0\\;\\text{kN}$.',
            solutionFa: '$H = 3840.0\\;\\text{kN}$ (دقیقاً دو برابر حالت مبنا).',
            solutionEn: '$H = 3840.0\\;\\text{kN}$ (exact $2\\times$ baseline).',
            solutionLatex: 'H = \\frac{18.0 \\times 80^2}{8 \\times 3.75} = 3840.0\\;\\text{kN}',
            misconceptions: [
              {
                matchRange: [7500, 7800],
                feedbackFa: 'عدد $7680\\;\\text{kN}$ چهار برابر است! $H$ با $1/f$ متناسب است نه $1/f^2$؛ پس نصف کردن $f$ آن را دقیقاً ۲ برابر ($3840\\;\\text{kN}$) می‌کند.',
                feedbackEn: '$7680\\;\\text{kN}$ is $4\\times$! $H$ scales as $1/f$, not $1/f^2$, so halving $f$ yields exactly $2\\times = 3840\\;\\text{kN}$.',
              },
              {
                matchRange: [900, 1000],
                feedbackFa: 'عدد $960\\;\\text{kN}$ نصف شده است! صاف‌تر کردن کابل (کم کردن $f$) کشش افقی را دو برابر می‌کند نه نصف.',
                feedbackEn: '$960\\;\\text{kN}$ is half! Flattening a cable (reducing $f$) doubles horizontal tension rather than halving it.',
              },
            ],
          },
          {
            id: 'f11_sp_wt1_s2',
            promptFa: 'گام ۲: در گنبد مبنا ($N_\\phi = -70.469\\;\\text{kN/m},\\; R = 28\\;\\text{m},\\; \\phi = 38^\\circ$)، نیروی کششی تیر حلقهٔ محیطی ($T_{\\text{ring}}$) بدون گردکردن زودهنگام چند کیلونیوتن است؟',
            promptEn: 'Step 2: For the baseline dome ($N_\\phi = -70.469\\;\\text{kN/m},\\; R = 28\\;\\text{m},\\; \\phi = 38^\\circ$), what is the exact perimeter ring tension $T_{\\text{ring}}$ in kN?',
            inputType: 'number',
            expectedNumber: 957.3,
            tolerance: 1.0,
            unit: 'kN',
            hintFa: 'از $T_{\\text{ring}} = |N_\\phi| R \\sin\\phi \\cos\\phi$ با مقدار دقیق $N_\\phi = 70.4694$ استفاده کنید.',
            hintEn: 'Evaluate $T_{\\text{ring}} = |N_\\phi| R \\sin\\phi \\cos\\phi$ using unrounded $|N_\\phi| = 70.4694\\;\\text{kN/m}$.',
            simplerExampleFa: 'مؤلفهٔ افقی رانش در واحد طول محیط $|N_\\phi|\\cos\\phi$ ضرب در شعاع پایه $R\\sin\\phi$ نیروی حلقه را می‌دهد.',
            simplerExampleEn: 'Outward thrust per perimeter meter ($|N_\\phi|\\cos\\phi$) times base radius ($R\\sin\\phi$) gives ring tension.',
            deeperNoteFa: 'در متون قدیمی اگر $N_\\phi$ زود به $70.5$ گرد شود، $957.9\\;\\text{kN}$ به دست می‌آید که با ابزار ۲۸ ($957.3\\;\\text{kN}$) تفاوت دارد.',
            deeperNoteEn: 'Prematurely rounding $N_\\phi$ to $70.5$ gives $957.9\\;\\text{kN}$, disagreeing with exact Tool #28 output ($957.3\\;\\text{kN}$).',
            remedialNoteFa: '$70.4694 \\times 28 \\times 0.61566 \\times 0.78801 = 957.3\\;\\text{kN}$.',
            remedialNoteEn: '$70.4694 \\times 28 \\times 0.61566 \\times 0.78801 = 957.3\\;\\text{kN}$.',
            solutionFa: '$T_{\\text{ring}} = 957.3\\;\\text{kN}$.',
            solutionEn: '$T_{\\text{ring}} = 957.3\\;\\text{kN}$.',
            solutionLatex: 'T_{\\text{ring}} = 70.4694(28)\\sin 38^\\circ\\cos 38^\\circ = 957.3\\;\\text{kN}',
            misconceptions: [
              {
                matchRange: [1200, 1230],
                feedbackFa: 'فراموش کردی در $\\cos 38^\\circ$ (مؤلفه افقی رانش) ضرب کنی! عدد $\\sim 1215\\;\\text{kN}$ فقط $|N_\\phi|R\\sin\\phi$ است.',
                feedbackEn: 'You forgot to multiply by $\\cos 38^\\circ$ for the horizontal thrust component! $\\sim 1215\\;\\text{kN}$ is only $|N_\\phi|R\\sin\\phi$.',
              },
            ],
          },
        ],
      },
    ],
    tieredExercises: [
      {
        id: 'f11_sp_q1',
        category: 'quiz',
        categoryFa: 'مقایسهٔ گنبد و کابل در دهانهٔ ثابت',
        categoryEn: 'Same-Span Dome vs. Cable',
        questionFa: 'در مقایسهٔ یک گنبد کروی فشاری و یک سقف کابلی کششی روی یک دهانهٔ دایره‌ای یکسان، وضعیت نیروی تیر حلقهٔ پیرامونی به ترتیب چگونه است؟',
        questionEn: 'Comparing a compressive spherical dome and a tensile circular cable roof over the same clear span, what is the perimeter ring-beam force in each?',
        optionsFa: [
          'هر دو حلقه در کشش قرار دارند',
          'گنبد به تیر حلقهٔ کششی و سقف کابلی به تیر حلقهٔ فشاری (یا مهارهای کششی) نیاز دارد',
          'گنبد به تیر حلقهٔ فشاری و سقف کابلی به تیر حلقهٔ کششی نیاز دارد',
          'هیچ‌کدام رانش افقی در تکیه‌گاه ایجاد نمی‌کنند',
        ],
        optionsEn: [
          'Both perimeter rings are in tension',
          'The dome needs a tension ring while the cable roof needs a compression ring (or tie-backs)',
          'The dome needs a compression ring while the cable roof needs a tension ring',
          'Neither system exerts horizontal thrust at its boundary',
        ],
        correctIndex: 1,
        solutionFa:
          'گنبد فشاری لبه‌ها را به بیرون می‌راند (نیازمند تیر حلقهٔ کششی)، اما سقف کابلی لبه‌ها را به داخل می‌کشد (نیازمند تیر حلقهٔ فشاری یا مهارهای زمین‌گیر).',
        solutionEn:
          'A compression dome thrusts outward (requiring a tension ring), whereas a tensile cable roof pulls inward (requiring a compression ring or tie-backs).',
      },
      {
        id: 'f11_sp_q2',
        category: 'quiz',
        categoryFa: 'مرزهای اعتبار سهمی در برابر زنجیره‌ای',
        categoryEn: 'Parabolic vs. Catenary Scope',
        questionFa: 'رابطهٔ $H = wL^2/(8f)$ در ابزار ۲۸ تحت کدام فرض بارگذاری دقیق است و چه زمانی از منحنی زنجیره‌ای (Catenary) به طور محسوسی فاصله می‌گیرد؟',
        questionEn: 'Under what load assumption is $H = wL^2/(8f)$ in Tool #28 exact, and when does it diverge appreciably from a catenary?',
        optionsFa: [
          'بار یکنواخت بر واحد تصویر افقی ($dx$)؛ در کابل‌های عمیق ($f/L \\gtrsim 0.20$) تحت وزن خود روی طول قوس ($ds$) بیش از ۵ تا ۱۰٪ خطا می‌دهد',
          'بار یکنواخت بر واحد طول قوس ($ds$)؛ فقط در کابل‌های کم‌عمق خطا دارد',
          'فقط برای کابل‌های بدون تکیه‌گاه عمودی معتبر است',
          'سهمی و زنجیره‌ای برای هر نسبت $f/L$ کاملاً یکسان‌اند',
        ],
        optionsEn: [
          'Uniform load per horizontal projection ($dx$); diverges by $>5\\text{–}10\\%$ for deep self-weight cables ($f/L \\gtrsim 0.20$) loaded per arc length ($ds$)',
          'Uniform load per arc length ($ds$); only inaccurate for shallow cables',
          'Valid only when vertical reactions vanish',
          'Parabola and catenary are identical for every $f/L$ ratio',
        ],
        correctIndex: 0,
        solutionFa:
          'سهمی پاسخ دقیق بار یکنواخت روی تصویر افقی ($dx$) است؛ وقتی بار روی طول قوس ($ds$) است در $f/L$ کوچک تقریب عالی دارد ($+1.15\\%$ در مبنا)، اما در افتادگی‌های عمیق ($f/L = 0.30$) بیش از $10\\%$ دست‌پایین است.',
        solutionEn:
          'The parabola is exact for uniform horizontal-projection loads ($dx$); under uniform arc-length weight ($ds$) it stays within $\\sim 1\\%$ at shallow $f/L$, but underpredicts by $>10\\%$ at deep sag ($f/L = 0.30$).',
      },
    ],
    crossFacultyLinks: [
      {
        facultyId: 'fac02',
        lessonId: 'f2_stability_buckling',
        labelFa: 'پایداری سازه‌ها و کمانش (دانشکده ۲)',
        labelEn: 'Structural Stability & Buckling (Fac. 2)',
        relationFa: 'پایهٔ نظری کمانش الاستیک، حساسیت به نقص هندسی و ضریب تقلیل پوسته‌های نازک',
        relationEn: 'Theoretical basis of elastic buckling, imperfection sensitivity, and thin-shell knockdown factors',
        direction: 'prerequisite',
      },
      {
        facultyId: 'fac02',
        lessonId: 'f2_3d_structures',
        labelFa: 'سازه‌های فضایی سه‌بعدی (دانشکده ۲)',
        labelEn: '3D Spatial Structures (Fac. 2)',
        relationFa: 'تعادل سه‌بعدی قاب‌ها، قوس‌ها و شبکه‌های کابلی فضایی',
        relationEn: '3D spatial equilibrium of space frames, arches, and cable nets',
        direction: 'prerequisite',
      },
      {
        facultyId: 'fac11',
        lessonId: 'f11_industrial',
        labelFa: 'سازه‌های صنعتی، سیلوها و بام‌های دهانه‌بلند (CE-995)',
        labelEn: 'Industrial Structures, Silos & Long-Span Roofs (CE-995)',
        relationFa: 'مقایسهٔ بام‌های خرپایی و قابی صنعتی با پوشش‌های فضایی پوسته‌ای و کابلی',
        relationEn: 'Comparing industrial truss/portal roofs with thin-shell and tensile cable enclosures',
        direction: 'bidirectional',
      },
    ],
  },
};
