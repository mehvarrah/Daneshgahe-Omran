/**
 * Canonical Validity Assumptions, Failure Boundaries & Curricular Bridges
 * for all 16 Mechanics of Materials Chapters (Faculty 1 · CE-100, Phase 5).
 *
 * Ensures every chapter explicitly states:
 *  - Physical hypotheses under which its governing equations hold
 *  - Exact limits where the simplified formula breaks down
 *  - Unified sign convention alignment with FAC01_SIGN_CONVENTIONS
 *  - Continuity bridge to subsequent chapters, Column Buckling, and Failure Criteria
 */

export interface MomChapterValiditySpec {
  chapterId: string;
  coreAssumptionsFa: string[];
  coreAssumptionsEn: string[];
  whenItBreaksFa: string;
  whenItBreaksEn: string;
  nextBridgeFa: string;
  nextBridgeEn: string;
}

export const FAC01_MOM_VALIDITY: Record<string, MomChapterValiditySpec> = {
  ch01: {
    chapterId: 'ch01',
    coreAssumptionsFa: [
      'خط اثر نیروی محوری $N$ دقیقاً از «مرکز سطح مقطع» عبور می‌کند تا توزیع تنش یکنواخت ($\\sigma = N/A$) برقرار باشد.',
      'اصل سن‌ونان (Saint-Venant): مقطع بررسی‌شده به اندازه کافی از محل اعمال بار متمرکز، پین یا تغییر ناگهانی هندسه فاصله دارد.',
      'در تنش برشی مستقیم ($\\tau_{\\text{avg}} = V/A_v$) فرض می‌شود نیروی برشی بدون لنگر خمشی اضافی روی سطح برش پخش شده است.',
    ],
    coreAssumptionsEn: [
      'Axial force $N$ acts through the cross-section centroid so uniform stress $\\sigma = N/A$ holds.',
      'Saint-Venant’s Principle: the evaluated section lies away from concentrated load points, pin holes, or abrupt fillets.',
      'Direct average shear ($\\tau_{\\text{avg}} = V/A_v$) assumes negligible secondary bending across the shear plane.',
    ],
    whenItBreaksFa:
      'اگر بار محوری با خروج از مرکزیت ($e \\neq 0$) وارد شود، لنگر خمشی $M = N e$ ایجاد می‌شود و باید از فصل ۱۵ (بارگذاری مرکب) استفاده کرد؛ در کنار سوراخ‌ها نیز ضریب تمرکز تنش $K_t$ حاکم است.',
    whenItBreaksEn:
      'Eccentric axial loading ($e \\neq 0$) induces bending ($M = Ne$, see Ch. 15 Combined Loadings), and abrupt notches/holes require stress concentration factors $K_t$.',
    nextBridgeFa: 'پس از شناخت تنش (شدت نیرو)، در فصل ۲ «کرنش» (تغییرشکل هندسی) و در فصل ۳ قانون هوک (پیوند تنش و کرنش) را بررسی می‌کنیم.',
    nextBridgeEn: 'With stress defined, Ch. 2 introduces geometric strain and Ch. 3 links them through Hooke’s law.',
  },
  ch02: {
    chapterId: 'ch02',
    coreAssumptionsFa: [
      'فرض کرنش‌های کوچک ($\\varepsilon \\ll 1$, $\\gamma \\ll 1$): تقریب‌های خطی $\\sin\\gamma \\approx \\gamma$ و $\\tan\\gamma \\approx \\gamma$ معتبرند.',
      'تغییرشکل در طول پایه $L_0$ به‌صورت یکنواخت فرض می‌شود مگر آنکه کرنش نقطه‌ای به شکل دیفرانسیلی $du/dx$ نوشته شود.',
    ],
    coreAssumptionsEn: [
      'Small-strain assumption ($\\varepsilon \\ll 1$, $\\gamma \\ll 1$): linear approximations $\\sin\\gamma \\approx \\gamma$ hold.',
      'Average strain $\\Delta L/L_0$ assumes uniform deformation; varying deformation requires differential strain $\\varepsilon = du/dx$.',
    ],
    whenItBreaksFa:
      'در کشش‌های بسیار بزرگ (مانند الاستومرها یا گلویی‌شدن شدید پس از تسلیم)، کرنش مهندسی دقیق نیست و باید از کرنش حقیقی (لگاریتمی) $\\varepsilon_t = \\ln(1 + \\varepsilon)$ استفاده شود.',
    whenItBreaksEn:
      'For large deformations (elastomers or post-yield necking), engineering strain loses accuracy and true logarithmic strain $\\varepsilon_t = \\ln(1+\\varepsilon)$ is required.',
    nextBridgeFa: 'فصل ۳ نشان می‌دهد چگونه مدول یانگ $E$ و نسبت پواسون $\\nu$ کرنش فصل ۲ را به تنش فصل ۱ متصل می‌کنند.',
    nextBridgeEn: 'Ch. 3 connects Ch. 2 strain to Ch. 1 stress through Young’s modulus $E$ and Poisson’s ratio $\\nu$.',
  },
  ch03: {
    chapterId: 'ch03',
    coreAssumptionsFa: [
      'قانون هوک ($\\sigma = E\\varepsilon$ و $\\tau = G\\gamma$) فقط در «ناحیه خطی کشسان» (زیر حد تناسب $\\sigma_p$) برقرار است.',
      'ماده همگن (Homogeneous) و همسانگرد (Isotropic) فرض می‌شود تا رابطه $G = E / [2(1+\\nu)]$ صادق باشد.',
    ],
    coreAssumptionsEn: [
      'Hooke’s law ($\\sigma = E\\varepsilon$, $\\tau = G\\gamma$) applies strictly within the linear elastic range below proportional limit $\\sigma_p$.',
      'Homogeneous, isotropic material behavior is assumed for $G = E / [2(1+\\nu)]$.',
    ],
    whenItBreaksFa:
      'پس از رسیدن به تنش تسلیم $\\sigma_y$ (رفتار پلاستیک)، یا در مصالح ناهمسانگرد مانند چوب و کامپوزیت‌های الیافی (FRP) و یا در دماهای بالا (خزش)، روابط خطی همسانگرد دیگر کافی نیستند.',
    whenItBreaksEn:
      'Beyond yield stress $\\sigma_y$ (plasticity), in anisotropic materials (timber, FRP composites), or under creep/high temperature, isotropic linear elasticity no longer holds.',
    nextBridgeFa: 'خواص آزمایشگاهی این فصل ($\\sigma_y, \\sigma_u, E, \\nu$) ورودی مستقیم طراحی ایمن در فصل ۴ و معیارهای شکست (فون‌میسز و ترسکا) هستند.',
    nextBridgeEn: 'Measured constants ($\\sigma_y, \\sigma_u, E, \\nu$) directly govern Ch. 4 safety design and yield/failure criteria.',
  },
  ch04: {
    chapterId: 'ch04',
    coreAssumptionsFa: [
      'در روش تنش مجاز (ASD)، تمام نامعینی‌های بار و مقاومت در یک ضریب اطمینان واحد $FS > 1$ خلاصه می‌شوند.',
      'مقاومت مرجع برای مصالح نرم (فولاد) معمولاً تنش تسلیم $\\sigma_y$ و برای مصالح ترد (بتن/چدن) تنش نهایی $\\sigma_u$ است.',
    ],
    coreAssumptionsEn: [
      'Allowable Stress Design (ASD) lumps load and resistance uncertainties into a single safety factor $FS > 1$.',
      'Failure strength is taken as $\\sigma_y$ for ductile metals and $\\sigma_u$ for brittle materials.',
    ],
    whenItBreaksFa:
      'در آیین‌نامه‌های مدرن سازه (LRFD / مبحث نهم و دهم)، به‌جای یک $FS$ واحد از ضرایب مجزای بار ($1.2D + 1.6L$) و ضریب کاهش مقاومت ($\\phi$) استفاده می‌شود؛ همچنین در بارگذاری چرخه‌ای «خستگی» و در ستون‌های لاغر «کمانش» ممکن است بسیار پیش از $\\sigma_y$ رخ دهد.',
    whenItBreaksEn:
      'Modern LRFD codes replace a single $FS$ with separate load and resistance factors; cyclic fatigue or slender column buckling can also trigger failure well below $\\sigma_y$.',
    nextBridgeFa: 'در فصل ۵ تا ۱۰ همین فلسفه ایمنی را روی اعضای محوری، پیچشی و خمشی پیاده می‌کنیم و در پایان با تئوری‌های شکست چندمحوره جمع‌بندی می‌شود.',
    nextBridgeEn: 'Chapters 5–10 apply this safety framework to axial, torsional, and flexural members before multiaxial failure criteria.',
  },
  ch05: {
    chapterId: 'ch05',
    coreAssumptionsFa: [
      'فرمول $\\delta = \\sum N_i L_i / (A_i E_i)$ برای قطعات منشوری با نیروی محوری ثابت، رفتار کشسان خطی و تغییرمکان کوچک معتبر است.',
      'در اعضای نامعین استاتیکی، معادله سازگاری تغییرمکان (Compatibility) باید دقیقاً متناظر با تکیه‌گاه‌های صلب یا گپ اولیه نوشته شود.',
    ],
    coreAssumptionsEn: [
      'Formula $\\delta = \\sum N_i L_i / (A_i E_i)$ assumes prismatic segments, linear elasticity, and uniform axial load per segment.',
      'Indeterminate axial bars require exact displacement compatibility consistent with support gaps and thermal strain $\\alpha\\Delta T L$.',
    ],
    whenItBreaksFa:
      'اگر عضو تحت فشار بیش از حد لاغر باشد، پیش از رسیدن به تغییرشکل یا تسلیم فشاری دچار «کمانش اویلر» می‌شود؛ در قطعات مخروطی با سطح متغیر نیز باید از انتگرال $\\int N(x)dx/[A(x)E]$ استفاده کرد.',
    whenItBreaksEn:
      'Slender compression bars may buckle (Euler buckling) before yielding; tapered bars require integration $\\int N(x)dx/[A(x)E]$.',
    nextBridgeFa: 'روش معادله سازگاری این فصل، پایه مستقیم تحلیل شفت‌های نامعین در فصل ۶ و تیرهای نامعین در فصل ۱۱ است.',
    nextBridgeEn: 'The compatibility method established here carries directly into indeterminate shafts (Ch. 6) and beams (Ch. 11).',
  },
  ch06: {
    chapterId: 'ch06',
    coreAssumptionsFa: [
      'مقطع شفت حتماً باید «دایره‌ای توپر یا حلقوی هم‌مرکز» باشد تا مقاطع عرضی پس از پیچش همچنان مسطح و بدون تاب‌خوردگی (Warping) بمانند.',
      'ماده خطی کشسان ($\\tau < \\tau_p$) و زاویه پیچش $\\phi$ کوچک است؛ $J$ ممان اینرسی قطبی از درس استاتیک ST-109 است.',
    ],
    coreAssumptionsEn: [
      'Cross-sections must be circular (solid or concentric hollow) so plane sections remain plane without warping.',
      'Linear elastic behavior ($\\tau < \\tau_p$) and small twist angles $\\phi$ are assumed, using polar inertia $J$ from ST-109.',
    ],
    whenItBreaksFa:
      'فرمول $\\tau = T\\rho / J$ برای مقاطع مستطیلی، Iشکل یا نبشی **کاملاً غلط** است! مقاطع غیرمدور دچار تاب‌خوردگی می‌شوند و نیازمند نظریه پیچش سن‌ونان یا فرمول برت ($\\tau = T / 2 A_m t$) برای لوله‌های جدارنازک بسته هستند.',
    whenItBreaksEn:
      'Never apply $\\tau = T\\rho/J$ to rectangular, I-beam, or angle sections! Non-circular bars warp and require St. Venant torsion or Bredt’s closed thin-walled tube formula.',
    nextBridgeFa: 'تنش برشی پیچشی فصل ۶ در فصل ۱۵ (بارگذاری مرکب) با تنش خمشی ترکیب شده و با دایره مور (فصل ۱۲) ارزیابی می‌شود.',
    nextBridgeEn: 'Torsional shear from Ch. 6 combines with bending in Ch. 15 and transforms via Mohr’s circle in Ch. 12.',
  },
  ch07: {
    chapterId: 'ch07',
    coreAssumptionsFa: [
      'روابط دیفرانسیلی $dV/dx = -w(x)$ و $dM/dx = V(x)$ بر پایه تعادل استاتیکی المان تیر (ST-103 و ST-104) و قرارداد علامت مثبت لبخندی ($M+$) بنا شده‌اند.',
      'این روابط فقط در بازه‌های پیوسته میان بارهای متمرکز و گشتاورهای موضعی معتبرند؛ در محل بار متمرکز، نمودار $V$ جهش ناپیوسته دارد.',
    ],
    coreAssumptionsEn: [
      'Differential relations $dV/dx = -w(x)$ and $dM/dx = V(x)$ derive strictly from static equilibrium (ST-103/104) under the sagging-positive ($M+$) convention.',
      'Valid across continuous spans between point loads; concentrated forces and couples cause jump discontinuities in $V$ and $M$.',
    ],
    whenItBreaksFa:
      'در تیرهای نامعین استاتیکی (فصل ۱۱)، معادلات استاتیک به‌تنهایی واکنش‌ها را نمی‌دهند، اما پس از یافتن واکنش‌ها، قواعد رسم نمودار $V$ و $M$ همچنان ۱۰۰٪ صادق‌اند.',
    whenItBreaksEn:
      'For indeterminate beams (Ch. 11), statics alone cannot find support reactions, though once reactions are known the graphical $V/M$ integration rules remain exact.',
    nextBridgeFa: 'مقادیر بحرانی $M_{\\max}$ و $V_{\\max}$ این فصل مستقیماً ورودی فرمول تنش خمشی (فصل ۸) و تنش برشی عرضی (فصل ۹) هستند.',
    nextBridgeEn: 'Critical $M_{\\max}$ and $V_{\\max}$ from Ch. 7 feed directly into Ch. 8 bending stress and Ch. 9 transverse shear.',
  },
  ch08: {
    chapterId: 'ch08',
    coreAssumptionsFa: [
      'فرضیه اویلر–برنولی: مقاطع عمود بر محور تیر پیش از خمش، پس از خمش نیز مسطح و عمود بر محور خمیده باقی می‌مانند ($\\varepsilon_x = -y/\\rho$).',
      'تیر مستقیم، منشوری، لاغر ($L/h > 10$)، از ماده همگن کشسان خطی و تحت خمش حول یکی از محورهای اصلی مقطع (ST-109) است.',
    ],
    coreAssumptionsEn: [
      'Euler–Bernoulli hypothesis: plane sections perpendicular to the beam axis remain plane and normal after bending ($\\varepsilon_x = -y/\\rho$).',
      'Applies to straight, slender ($L/h > 10$), linearly elastic beams bent about a principal centroidal axis (ST-109).',
    ],
    whenItBreaksFa:
      'در تیرهای عمیق ($L/h < 4$ مانند دیوار برشی کوتاه)، تیرهای قوسی با شعاع انحنای کوچک (فرمول وینکلر–باخ)، خمش پلاستیک پس از تسلیم (مفصل پلاستیک $M_p$) یا مقاطع نامتقارن بدون تحلیل محورهای اصلی، فرمول ساده $\\sigma = -My/I$ دقیق نیست.',
    whenItBreaksEn:
      'Breaks down in deep beams ($L/h < 4$), sharply curved beams (Winkler–Bach), plastic hinging ($M_p$), or unsymmetric sections not resolved along principal axes.',
    nextBridgeFa: 'تنش نرمال خمشی در کنار تنش برشی عرضی (فصل ۹) و کنترل خیز تیر (فصل ۱۰) سه رکن طراحی هر تیر سازه‌ای را کامل می‌کنند.',
    nextBridgeEn: 'Bending stress (Ch. 8), transverse shear (Ch. 9), and deflection (Ch. 10) form the complete triad of beam design.',
  },
  ch09: {
    chapterId: 'ch09',
    coreAssumptionsFa: [
      'فرمول جورافسکی ($\\tau = VQ/It$) فرض می‌کند تنش برشی در طول عرض برش‌خورده $t$ یکنواخت توزیع شده است.',
      'تار خنثی و گشتاور اول سطح $Q = \\sum \\tilde{y}_i A_i$ باید دقیقاً نسبت به مرکز سطح مقطع (ST-108) و فقط برای بخش «یک طرف خط برش» محاسبه شوند.',
    ],
    coreAssumptionsEn: [
      'Jourawski’s shear formula ($\\tau = VQ/It$) assumes shear stress is uniform across the cut width $t$.',
      'First moment $Q = \\sum \\tilde{y}_i A_i$ must be computed about the global neutral axis (ST-108) for the area on ONE side of the cut.',
    ],
    whenItBreaksFa:
      'در مقاطع بسیار عریض و تخت ($b \\gg h$) یا در محل اتصال ناگهانی بال به جان، توزیع برش در عرض $t$ غیریکنواخت است؛ همچنین اگر بار از «مرکز برش» (Shear Center) مقاطع باز نامتقارن (مثل ناودانی U) نگذرد، پیچش ناخواسته رخ می‌دهد.',
    whenItBreaksEn:
      'Accuracy degrades for very wide flat sections ($b \\gg h$) or re-entrant web-flange corners; loads missing the shear center of open unsymmetric sections (channels) also induce twisting.',
    nextBridgeFa: 'جریان برش $q = VQ/I$ مستقیماً برای تعیین فاصله میخ، پیچ و جوش در تیرهای مرکب چوبی و فولادی به کار می‌رود.',
    nextBridgeEn: 'Shear flow $q = VQ/I$ directly sizes nail, bolt, and weld spacing in built-up timber and steel girders.',
  },
  ch10: {
    chapterId: 'ch10',
    coreAssumptionsFa: [
      'تقریب شیب کوچک ($dv/dx \\ll 1$) تا انحنا به شکل خطی $1/\\rho \\approx d^2v/dx^2 = M(x)/EI$ ساده‌سازی شود.',
      'تغییرشکل ناشی از برش عرضی در برابر تغییرشکل خمشی ناچیز فرض می‌شود (تیر اویلر–برنولی، $L/h > 10$).',
    ],
    coreAssumptionsEn: [
      'Small-slope approximation ($dv/dx \\ll 1$) linearizes curvature to $d^2v/dx^2 = M(x)/EI$.',
      'Transverse shear deflection is neglected relative to flexural deflection (slender Euler–Bernoulli beams).',
    ],
    whenItBreaksFa:
      'در تیرهای کوتاه و عمیق ($L/h < 6$) سهم تغییرشکل برشی (نظریه تیر تیموشنکو) قابل توجه است؛ در خیزهای بسیار بزرگ (مانند میله‌های فوق‌انعطاف‌پذیر) نیز معادله غیرخطی الاستیکا لازم است.',
    whenItBreaksEn:
      'Short/deep beams require Timoshenko shear deflection; very large deflections require the nonlinear elastica equation.',
    nextBridgeFa: 'روابط خیز و شیب این فصل ابزار مستقیم حل تیرهای نامعین استاتیکی در فصل ۱۱ (روش جمع آثار) هستند.',
    nextBridgeEn: 'Deflection and slope formulas here directly enable solving statically indeterminate beams in Ch. 11.',
  },
  ch11: {
    chapterId: 'ch11',
    coreAssumptionsFa: [
      'اصل جمع آثار (Superposition) به شرط رفتار کاملاً کشسان خطی، تغییرمکان کوچک و عدم تغییر وضعیت تکیه‌گاه‌ها (عدم بلندشدگی) برقرار است.',
      'تعداد معادلات سازگاری تغییرمکان دقیقاً برابر درجه نامعینی استاتیکی تیر ($r - 3$) است.',
    ],
    coreAssumptionsEn: [
      'Superposition requires linear elastic material response, small deflections, and non-lifting supports.',
      'Number of compatibility equations equals the degree of static indeterminacy ($r - 3$).',
    ],
    whenItBreaksFa:
      'اگر در اثر زلزله یا بار شدید در تکیه‌گاه گیردار «مفصل پلاستیک» تشکیل شود یا تکیه‌گاه دچار نشست نامعلوم گردد، توزیع لنگر خطی تغییر می‌کند و باید تحلیل پلاستیک یا ماتریسی (دانشکده ۲) انجام داد.',
    whenItBreaksEn:
      'Plastic hinge formation or nonlinear support lift-off invalidates linear superposition, motivating Structural Analysis (Fac. 02) matrix and plastic methods.',
    nextBridgeFa: 'مفاهیم این فصل دروازه مستقیم ورود به روش شیب–افت، هاردی کراس و تحلیل ماتریسی سازه‌ها در دانشکده ۲ است.',
    nextBridgeEn: 'This chapter bridges directly into Slope-Deflection, Moment Distribution, and Matrix Stiffness in Faculty 2.',
  },
  ch12: {
    chapterId: 'ch12',
    coreAssumptionsFa: [
      'روابط تبدیل تنش صفحه‌ای صرفاً از «تعادل استاتیکی گوه» (ST-104) به‌دست می‌آیند و بنابراین مستقل از جنس ماده (حتی در ناحیه غیرخطی!) معتبرند.',
      'فرض تنش صفحه‌ای ($\\sigma_z = \\tau_{xz} = \\tau_{yz} = 0$) در سطوح آزاد اعضای سازه‌ای صادق است؛ اما برای برش حداکثر مطلق سه‌بعدی باید $\\sigma_3 = 0$ نیز لحاظ شود.',
    ],
    coreAssumptionsEn: [
      'Stress transformation equations stem purely from wedge equilibrium (ST-104) and hold regardless of material constitutive law (even plastically).',
      'Plane stress assumes $\\sigma_z = \\tau_{xz} = \\tau_{yz} = 0$, but absolute 3D max shear must still check $\\sigma_3 = 0$.',
    ],
    whenItBreaksFa:
      'اگر تنش‌های اصلی درون‌صفحه $\\sigma_1$ و $\\sigma_2$ هر دو هم‌علامت باشند، حداکثر تنش برشی مطلق (۳بعدی) بزرگ‌تر از شعاع دایره مور صفحه‌ای است و برابر $\\max(|\\sigma_1|, |\\sigma_2|)/2$ خواهد بود.',
    whenItBreaksEn:
      'When in-plane principal stresses $\\sigma_1, \\sigma_2$ share the same sign, absolute 3D maximum shear exceeds the in-plane Mohr radius and equals $\\max(|\\sigma_1|, |\\sigma_2|)/2$.',
    nextBridgeFa: 'تنش‌های اصلی $\\sigma_1, \\sigma_2$ خروجی مستقیم برای ارزیابی معیارهای شکست فون‌میسز، ترسکا و مور–کولمب هستند.',
    nextBridgeEn: 'Principal stresses $\\sigma_1, \\sigma_2$ feed straight into von Mises, Tresca, and Mohr–Coulomb failure theories.',
  },
  ch13: {
    chapterId: 'ch13',
    coreAssumptionsFa: [
      'روابط تبدیل کرنش و رزت‌ها صرفاً هندسی هستند (مستقل از قانون هوک) مشروط بر آنکه کرنش‌ها کوچک باشند ($\\varepsilon, \\gamma \\ll 1$).',
      'برای تبدیل کرنش‌های قرائت‌شده به تنش اصلی در سطح آزاد، قانون هوک تعمیم‌یافته دو‌محوره (ماده همسانگرد خطی) اعمال می‌شود.',
    ],
    coreAssumptionsEn: [
      'Strain transformation and rosette equations are purely geometric under small strains ($\\varepsilon, \\gamma \\ll 1$).',
      'Converting measured surface strains to stresses requires linear isotropic generalized Hooke’s law for plane stress.',
    ],
    whenItBreaksFa:
      'به یاد داشته باشید که حتی در تنش صفحه‌ای ($\\sigma_z = 0$)، کرنش عمود بر صفحه صفر نیست ($\\varepsilon_z = -\\frac{\\nu}{1-\\nu}(\\varepsilon_x + \\varepsilon_y)$) و باید در کنترل کرنش برشی سه‌بعدی مد نظر باشد.',
    whenItBreaksEn:
      'Even in plane stress ($\\sigma_z = 0$), out-of-plane Poisson strain $\\varepsilon_z \\neq 0$ and must be retained for 3D strain checks.',
    nextBridgeFa: 'قرائت کرنش‌سنج‌ها در آزمایشگاه سازه و پایش سلامت پل‌ها (SHM) با همین روابط به تنش‌های واقعی تبدیل می‌شود.',
    nextBridgeEn: 'Rosette equations power real-world structural lab instrumentation and bridge health monitoring.',
  },
  ch14: {
    chapterId: 'ch14',
    coreAssumptionsFa: [
      'شرط الزامی مخزن جدارنازک: نسبت شعاع داخلی به ضخامت دیواره حداقل $r / t \\ge 10$ باشد تا تنش در ضخامت دیواره یکنواخت فرض شود.',
      'فشار $p$ «فشار نسبی» (Gauge Pressure = اختلاف فشار داخل و بیرون) و دیواره دور از نازل‌ها، درزهای جوشی و تکیه‌گاه‌هاست.',
    ],
    coreAssumptionsEn: [
      'Thin-walled requirement: inner radius-to-thickness ratio must satisfy $r/t \\ge 10$ for uniform through-thickness stress.',
      '$p$ represents internal gauge pressure, evaluated away from nozzles, stiffener rings, and saddle supports.',
    ],
    whenItBreaksFa:
      'برای لوله‌ها و مخازن جدارضخیم ($r/t < 10$)، تنش شعاعی $\\sigma_r$ دیگر ناچیز نیست و باید از «معادلات لامه» (Lamé Thick-Walled Cylinder) استفاده کرد؛ تحت فشار خارجی نیز کمانش پوسته‌ای رخ می‌دهد.',
    whenItBreaksEn:
      'Thick-walled cylinders ($r/t < 10$) require Lamé’s equations (non-negligible radial stress $\\sigma_r$); external pressure can trigger shell buckling.',
    nextBridgeFa: 'مخازن تحت فشار اغلب با بار محوری یا پیچش ترکیب می‌شوند و مستقیماً به فصل ۱۵ (بارگذاری مرکب) متصل‌اند.',
    nextBridgeEn: 'Pressurized pipes frequently carry simultaneous bending or torsion—covered next in Ch. 15 Combined Loadings.',
  },
  ch15: {
    chapterId: 'ch15',
    coreAssumptionsFa: [
      'جمع آثار تنش‌های محوری، خمشی، پیچشی و برشی عرضی ($\\sigma = N/A - M_z y/I_z + M_y z/I_y$) فقط در محدوده خطی کشسان و تغییرمکان‌های کوچک معتبر است.',
      'ابتدا تمام برآیندهای داخلی ($N, V_y, V_z, T, M_y, M_z$) باید در مرکز سطح مقطع بحرانی با استاتیک (ST-103/104) دقیقاً محاسبه شوند.',
    ],
    coreAssumptionsEn: [
      'Superposition of axial, bending, torsional, and transverse shear stresses holds only in the linear elastic small-deflection regime.',
      'All six internal resultants ($N, V_y, V_z, T, M_y, M_z$) must first be resolved at the critical cross-section centroid via Statics.',
    ],
    whenItBreaksFa:
      'در ستون‌های بلند تحت فشار هم‌زمان با خمش (تیر–ستون)، تغییرمکان جانبی لنگر ثانویه $P\\text{–}\\Delta$ تولید می‌کند که جمع آثار ساده آن را نمی‌بیند و نیازمند تحلیل پایداری و کمانش است.',
    whenItBreaksEn:
      'Slender beam-columns experience secondary $P\\text{–}\\Delta$ amplification not captured by first-order superposition, requiring stability and buckling analysis.',
    nextBridgeFa: 'پس از جمع آثار تنش در نقطه بحرانی، با دایره مور (فصل ۱۲) و سپس مبحث «کمانش ستون‌ها» و «تئوری‌های شکست» ایمنی نهایی کنترل می‌شود.',
    nextBridgeEn: 'Critical point stresses pass into Mohr’s circle (Ch. 12), Column Buckling, and Yield/Failure Criteria for final safety verification.',
  },
  ch16: {
    chapterId: 'ch16',
    coreAssumptionsFa: [
      'درسنامه‌های رسمی و کامل ۱۶بخشی این مبحث در بخش استاتیک تحت کدهای ST-108 (مرکز سطح) و ST-109 (ممان اینرسی سطح) تدوین شده‌اند.',
      'قضیه محورهای موازی ($I = \\bar{I} + A d^2$) فقط زمانی معتبر است که $\\bar{I}$ حول محور «مرکز سطح خود همان زیرشکل» باشد.',
    ],
    coreAssumptionsEn: [
      'Full 16-section canonical lessons for section geometry live in Statics ST-108 (Centroids) and ST-109 (Moments of Inertia).',
      'The Parallel-Axis Theorem ($I = \\bar{I} + Ad^2$) is strictly valid only when shifting from a sub-area’s own centroidal axis.',
    ],
    whenItBreaksFa:
      'در مقاطع مرکب ساخته شده از دو ماده مختلف (مثلاً تیر بتنی–فولادی)، ابتدا باید عرض یک ماده با نسبت مدولی $n = E_2/E_1$ تبدیل شود و سپس مرکز سطح و ممان اینرسی مقطع تبدیل‌یافته محاسبه گردد.',
    whenItBreaksEn:
      'Bi-material composite sections (steel–concrete) must first be transformed by modular ratio $n = E_2/E_1$ before computing neutral-axis centroid and $I$.',
    nextBridgeFa: 'برای جمع‌بندی نهایی مقاومت مصالح، دو مبحث تکمیلی «کمانش ستون‌ها (اویلر و سکانت)» و «معیارهای شکست (فون‌میسز و ترسکا)» را در ادامه سایدبار دنبال کنید.',
    nextBridgeEn: 'Complete the Mechanics track with Column Buckling (Euler/Secant) and Failure Theories (von Mises/Tresca) in the Faculty sidebar.',
  },
};
