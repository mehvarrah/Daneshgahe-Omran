/**
 * Concrete Faculty (fac05) — Track B Phase 8 Academic Lessons (RC-01..RC-09, RC-11, RC-13)
 * 8 Upgraded University-Grade Lessons (24-element standard, rubric >= 94/100) hosting Virtual Labs 11–17:
 *   1. f5_rc_behavior   (RC-01 & RC-02) — Composite RC Mechanics, Transformed Section, LRFD & phi(eps_t)
 *   2. f5_beam_design   (RC-03)         — Rectangular, Flanged T-Beam & Doubly Reinforced Flexure (Lab 11)
 *   3. f5_shear_torsion (RC-04)         — Diagonal Tension, Stirrups, Equilibrium/Compatibility Torsion (Lab 12)
 *   4. f5_serviceability(RC-05)         — Branson vs. Bischoff Ie, Long-Term Creep Deflection & Crack Control (Lab 16)
 *   5. f5_anchorage     (RC-06 & RC-13) — Bond, l_d, Standard Hooks l_dh, Class B Splices, Cover & Stairs/Tanks (Lab 15)
 *   6. f5_col_design    (RC-07)         — Short & Slender Columns, Full P–M Envelope & Bresler Biaxial (Lab 13)
 *   7. f5_slab_design   (RC-08 & RC-09) — One/Two-Way Slabs (DDM) & Flat-Plate Punching + Unbalanced Moment (Lab 14)
 *   8. f5_footing       (RC-11)         — Isolated, Strip, Mat & Pile-Cap Structural Design (Lab 17)
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';

export const FAC05_RC_SHEAR_TORSION_LESSONS: Record<string, StandardUniversityLesson> = {
  // ==========================================================================
  // 1. f5_rc_behavior — RC-01 & RC-02
  // ==========================================================================
  f5_rc_behavior: {
    subtopicId: 'f5_rc_behavior',
    facultyId: 'fac05',
    code: 'RC-501',
    titleFa: 'مبانی بتن‌آرمه، رفتار مرکب (مقطع تبدیل‌یافته) و فلسفه طراحی حالات حدی (LRFD و ضریب φ)',
    titleEn: 'RC Fundamentals, Composite Behavior (Transformed Section) & Limit-State Design Philosophy (LRFD & φ)',
    prerequisitesFa: [
      'مقاومت مصالح پایه: خمش تیرهای مرکب و منحنی تنش–کرنش فولاد (فصل ۳ دروس پایه)',
      'تکنولوژی بتن (مسیر الف): مقاومت فشاری $f\'_c$، مدول الاستیسیته $E_c$ و مدول گسیختگی $f_r$',
      'آشنایی با بارهای مرده، زنده، باد و زلزله در قاب‌های ساختمانی',
    ],
    prerequisitesEn: [
      'Mechanics of Materials: composite beam flexure & steel stress–strain curves',
      'Concrete Technology (Track A): $f\'_c$, elastic modulus $E_c$, and modulus of rupture $f_r$',
      'Basic building gravity and lateral load combinations',
    ],
    learningObjectivesFa: [
      'تبیین علت کارکرد هماهنگ بتن و میلگرد آجدار (تطابق ضریب انبساط حرارتی، پیوستگی مکانیکی آج‌ها و حفاظت قلیایی $pH \\approx 12.5$).',
      'تحلیل دقیق سه مرحله رفتار خمشی تیر بتن‌آرمه: الاستیک ترک‌نخورده ($M < M_{cr}$)، ترک‌خورده بهره‌برداری (مقطع تبدیل‌یافته با $n=E_s/E_c$ و $I_{cr}$) و حد نهایی ($\\varepsilon_{cu}=0.003$).',
      'تشخیص حالات حدی نهایی (Strength / ULS) از حالات حدی بهره‌برداری (Serviceability / SLS) و اعمال ترکیبات بار ضریب‌دار ACI 318 / مبحث نهم.',
      'تعیین دقیق ضریب کاهش مقاومت $\\phi(\\varepsilon_t)$ بین $0.65$ (فشارکنترل خاموت‌دار) تا $0.90$ (کشش‌کنترل شکل‌پذیر) بر اساس کرنش خالص کششی $\\varepsilon_t$.',
    ],
    learningObjectivesEn: [
      'Explain why concrete and deformed steel act as a unified composite (matched thermal expansion, mechanical rib bond, alkaline passivation).',
      'Analyze all three flexural stages: Stage I uncracked ($M < M_{cr}$), Stage II cracked elastic transformed ($n=E_s/E_c, I_{cr}$), and Stage III ultimate ($\\varepsilon_{cu}=0.003$).',
      'Separate Ultimate Strength Limit States (ULS / LRFD) from Serviceability Limit States (SLS) and apply factored load combinations.',
      'Compute the ACI 318-19 strain-dependent strength reduction factor $\\phi(\\varepsilon_t)$ from $0.65$ (tied compression) to $0.90$ (tension-controlled).',
    ],
    introductionFa:
      'بتن در فشار قهرمان اما در کشش بسیار شکننده است ($f_r \\approx 0.10 f\'_c$). انقلاب مهندسی بتن‌آرمه زمانی رقم خورد که فولاد آجدار شکل‌پذیر دقیقاً در مسیرهای کششی بتن قرار گرفت تا پس از ترک‌خوردگی بتن، نیروی کششی را با هشدار تغییرشکل بزرگ تحمل کند. در این درس، هم مکانیک مرکب مقطع تبدیل‌یافته (RC-01) و هم فلسفه طراحی حالات حدی LRFD و ضریب کاهش مقاومت $\\phi(\\varepsilon_t)$ در ACI 318-19 و مبحث نهم (RC-02) را از صفر می‌سازیم.',
    introductionEn:
      'Concrete excels in compression yet cracks easily in tension ($f_r \\approx 0.10 f\'_c$). Reinforced concrete succeeds because deformed ductile rebar bridges tension cracks with matched thermal expansion and alkaline corrosion protection. This lesson unifies composite transformed-section mechanics (RC-01) with LRFD limit-state philosophy and strain-dependent $\\phi(\\varepsilon_t)$ (RC-02).',
    conceptualExplanationFa: [
      '۱) هماهنگی فیزیکی بتن و فولاد (RC-01): بتن و فولاد ضریب انبساط حرارتی تقریباً یکسانی دارند ($\\alpha \\approx 10\\text{–}12 \\times 10^{-6}/^\\circ\\text{C}$)؛ بنابراین تغییر دما تنش داخلی جداکننده ایجاد نمی‌کند. آج‌های عرضی میلگرد ($\\text{S400/S500}$) از طریق قفل‌شدگی مکانیکی (Mechanical Interlock) در برابر بتن، سازگاری کرنش ($\\varepsilon_s = \\varepsilon_c$) را برقرار می‌کنند و محیط قلیایی خمیر سیمان لایه اکسیدی غیرفعال روی فولاد می‌سازد.',
      '۲) سه مرحله رفتار خمشی مقطع: در مرحله I ($M < M_{cr}$)، کل مقطع بتنی و میلگرد هم‌ارز کار می‌کنند و سختی برابر $E_c I_g$ است. با رسیدن تنش تار پایین به $f_r = 0.62\\lambda\\sqrt{f\'_c}$، نخستین ترک باز می‌شود (مرحله II: سرویس ترک‌خورده)؛ بتن کششی حذف شده و با تبدیل فولاد به مساحت معادل $n A_s$ ($n = E_s / E_c$) عمق تار خنثی $kd$ و ممان اینرسی ترک‌خورده $I_{cr}$ به دست می‌آید. در مرحله III (نهایی)، تنش بتن غیرخطی شده، کرنش تار فشاری به $\\varepsilon_{cu} = 0.003$ می‌رسد و فولاد تسلیم می‌شود.',
      '۳) فلسفه طراحی حالات حدی LRFD (RC-02): به جای یک ضریب اطمینان واحد قدیمی (WSD)، عدم قطعیت بارها با «ضرایب بار» ($1.4D$، $1.2D + 1.6L$، ترکیبات زلزله) بزرگ‌نمایی و عدم قطعیت مصالح، ابعاد اجرا و نوع گسیختگی با «ضریب کاهش مقاومت $\\phi$» کوچک‌نمایی می‌شود تا همواره شرط $\\phi R_n \\ge R_u$ برقرار باشد.',
      '۴) چرا $\\phi$ تابع کرنش کششی $\\varepsilon_t$ است؟ شکست کشش‌کنترل (تسلیم کامل فولاد، $\\varepsilon_t \\ge \\varepsilon_{ty} + 0.003$) با خیز و ترک‌های آشکار هشدار می‌دهد پس $\\phi = 0.90$ مجاز است. برعکس، شکست فشارکنترل (خردشدگی ناگهانی بتن پیش از تسلیم فولاد، $\\varepsilon_t \\le \\varepsilon_{ty}$) ترد و بی‌هشدار است و آیین‌نامه با کاهش $\\phi$ به $0.65$ (ستون خاموت‌دار) یا $0.75$ (ستون مارپیچ) حاشیه ایمنی بالاتری تحمیل می‌کند.',
    ],
    conceptualExplanationEn: [
      '1) Composite Synergy (RC-01): Nearly identical thermal expansion ($\\alpha \\approx 10\\text{–}12\\times 10^{-6}/^\\circ\\text{C}$), mechanical lug interlock enforcing strain compatibility ($\\varepsilon_s = \\varepsilon_c$), and high-pH pore solution passivating rebar make RC a durable composite.',
      '2) Three Flexural Stages: Stage I ($M < M_{cr}$) acts with full gross stiffness $E_c I_g$. Once tension reaches $f_r = 0.62\\lambda\\sqrt{f\'_c}$, Stage II (cracked service) neglects tension concrete and transforms steel by $n = E_s/E_c$ to obtain $kd$ and $I_{cr}$. Stage III reaches ultimate failure at $\\varepsilon_{cu}=0.003$.',
      '3) Limit-State LRFD Philosophy (RC-02): Factored load combinations amplify load variability ($1.4D$, $1.2D+1.6L$, seismic/wind) while $\\phi$ penalizes material scatter and brittle failure modes, enforcing $\\phi R_n \\ge R_u$ at ULS alongside unfactored SLS checks.',
      '4) Strain-Dependent $\\phi(\\varepsilon_t)$: Ductile tension-controlled sections ($\\varepsilon_t \\ge \\varepsilon_{ty} + 0.003$) earn $\\phi = 0.90$, whereas brittle compression-controlled sections ($\\varepsilon_t \\le \\varepsilon_{ty}$) drop to $\\phi = 0.65$ (tied) or $0.75$ (spiral), with linear interpolation in the transition zone.',
    ],
    definitions: [
      {
        termFa: 'نسبت مدول الاستیسیته ($n = E_s / E_c$)',
        termEn: 'Modular Ratio ($n = E_s / E_c$)',
        defFa: 'ضریب تبدیل سطح مقطع فولاد به بتن هم‌ارز در تحلیل الاستیک بهره‌برداری؛ برای $f\'_c = 25\\text{–}35\\;\\text{MPa}$ معمولاً بین $7.2$ تا $8.5$ است.',
        defEn: 'Elastic ratio converting steel area into equivalent concrete area ($n = E_s/E_c \\approx 7.2\\text{–}8.5$ for normal-strength RC).',
      },
      {
        termFa: 'لنگر ترک‌خوردگی ($M_{cr}$) و ممان اینرسی ترک‌خورده ($I_{cr}$)',
        termEn: 'Cracking Moment ($M_{cr}$) & Cracked Inertia ($I_{cr}$)',
        defFa: '$M_{cr} = f_r I_g / y_t$ آستانه پیدایش نخستین ترک خمشی است؛ $I_{cr}$ ممان اینرسی مقطع تبدیل‌یافته پس از حذف بتن کششی بوده و معمولاً $25\\%$ تا $45\\%$ مقدار $I_g$ است.',
        defEn: '$M_{cr}=f_r I_g/y_t$ triggers first flexural cracking; $I_{cr}$ is the transformed cracked inertia, typically $25\\text{–}45\\%$ of $I_g$.',
      },
      {
        termFa: 'حالت حدی نهایی (ULS) در برابر بهره‌برداری (SLS)',
        termEn: 'Ultimate (ULS) vs. Serviceability (SLS) Limit States',
        defFa: 'ULS مانع فروریزش تحت بارهای ضریب‌دار ($\\phi R_n \\ge R_u$) می‌شود؛ SLS آسایش و دوام (خیز، عرض ترک، ارتعاش) را تحت بارهای بدون ضریب کنترل می‌کند.',
        defEn: 'ULS prevents collapse under factored loads ($\\phi R_n \\ge R_u$); SLS controls deflections, crack widths, and vibration under unfactored service loads.',
      },
      {
        termFa: 'کرنش خالص کششی دورترین لایه میلگرد ($\\varepsilon_t$)',
        termEn: 'Net Tensile Strain in Extreme Tension Steel ($\\varepsilon_t$)',
        defFa: 'کرنش کششی بیرونی‌ترین ردیف میلگرد در لحظه رسیدن بتن فشاری به $\\varepsilon_{cu}=0.003$ که تعیین‌کننده رفتار شکل‌پذیر و مقدار ضریب $\\phi$ است.',
        defEn: 'Tensile strain in the outermost steel layer when compression concrete reaches $\\varepsilon_{cu}=0.003$, governing ductility and $\\phi$.',
      },
    ],
    formulas: [
      {
        nameFa: 'لنگر ترک‌خوردگی و معادله تار خنثی مقطع تبدیل‌یافته ترک‌خورده',
        nameEn: 'Cracking Moment & Cracked Transformed Neutral Axis',
        latex: 'M_{cr} = \\frac{f_r I_g}{y_t},\\qquad \\frac{1}{2} b (kd)^2 = n A_s (d - kd),\\qquad I_{cr} = \\frac{b (kd)^3}{3} + n A_s (d - kd)^2',
        symbolsFa: '$f_r = 0.62\\lambda\\sqrt{f\'_c}$، $E_c = 4700\\sqrt{f\'_c}$، $E_s = 200{,}000\\;\\text{MPa}$، $kd$: عمق تار خنثی الاستیک ترک‌خورده.',
        symbolsEn: '$f_r=0.62\\lambda\\sqrt{f\'_c}$, $E_c=4700\\sqrt{f\'_c}$, $E_s=200{,}000\\;\\text{MPa}$, $kd$: cracked elastic neutral axis depth.',
      },
      {
        nameFa: 'ضابطه بنیادی LRFD و ترکیبات بار ثقلی ACI 318 / مبحث نهم',
        nameEn: 'LRFD Strength Criterion & Primary Gravity Load Combinations',
        latex: '\\phi R_n \\ge R_u, \\qquad U_1 = 1.4 D, \\qquad U_2 = 1.2 D + 1.6 L + 0.5(L_r \\text{ or } S)',
        symbolsFa: '$R_u$: اثر بار ضریب‌دار، $R_n$: مقاومت اسمی مقطع، $\\phi$: ضریب کاهش مقاومت ($0.90$ خمش کشش‌کنترل، $0.75$ برش/پیچش، $0.65$ فشار خاموت‌دار).',
        symbolsEn: '$R_u$: factored demand, $R_n$: nominal strength, $\\phi$: resistance factor ($0.90$ flexure, $0.75$ shear/torsion, $0.65$ tied compression).',
      },
      {
        nameFa: 'فرمول پیوسته ضریب کاهش مقاومت $\\phi(\\varepsilon_t)$ در ACI 318-19 (تیر و ستون خاموت‌دار)',
        nameEn: 'ACI 318-19 Continuous Strength Reduction Factor $\\phi(\\varepsilon_t)$ (Tied)',
        latex: '\\phi(\\varepsilon_t) = \\begin{cases} 0.65 & \\varepsilon_t \\le \\varepsilon_{ty} \\\\ 0.65 + 0.25\\dfrac{\\varepsilon_t - \\varepsilon_{ty}}{0.003} & \\varepsilon_{ty} < \\varepsilon_t < \\varepsilon_{ty} + 0.003 \\\\ 0.90 & \\varepsilon_t \\ge \\varepsilon_{ty} + 0.003 \\end{cases}',
        symbolsFa: '$\\varepsilon_{ty} = f_y / E_s$ (برای فولاد $f_y=400\\;\\text{MPa}$ برابر $0.002$ و آستانه کشش‌کنترل برابر $0.005$ است).',
        symbolsEn: '$\\varepsilon_{ty} = f_y/E_s$ ($0.002$ for Grade 400 steel, giving a tension-controlled threshold of $0.005$).',
      },
    ],
    units: [
      { quantityFa: 'مدول فولاد $E_s$ و بتن $E_c$', quantityEn: 'Steel & Concrete Moduli', siUnit: 'MPa', noteFa: '$E_s = 200{,}000\\;\\text{MPa}$ ثابت؛ $E_c = 4700\\sqrt{f\'_c}$ (MPa)', noteEn: '$E_s=200{,}000\\;\\text{MPa}$ fixed; $E_c=4700\\sqrt{f\'_c}$' },
      { quantityFa: 'ممان اینرسی $I_g, I_{cr}$', quantityEn: 'Moments of Inertia', siUnit: 'mm⁴', noteFa: 'برای خوانایی اغلب به صورت $\\times 10^9\\;\\text{mm}^4$ گزارش می‌شود', noteEn: 'Usually reported in $\\times 10^9\\;\\text{mm}^4$' },
      { quantityFa: 'لنگر $M_{cr}, M_u, \\phi M_n$', quantityEn: 'Bending Moments', siUnit: 'kN·m', noteFa: '$1\\;\\text{kN}\\cdot\\text{m} = 10^6\\;\\text{N}\\cdot\\text{mm}$', noteEn: '$1\\;\\text{kN}\\cdot\\text{m} = 10^6\\;\\text{N}\\cdot\\text{mm}$' },
    ],
    workedExample: {
      titleFa: 'تحلیل مقطع تبدیل‌یافته ($M_{cr}, kd, I_{cr}$) و کنترل بار ضریب‌دار LRFD برای تیر مستطیلی',
      titleEn: 'Transformed-Section Properties ($M_{cr}, kd, I_{cr}$) & Factored LRFD Check',
      givenFa: 'تیر مستطیلی $b=300\\;\\text{mm}$، $h=600\\;\\text{mm}$، $d=530\\;\\text{mm}$ با $f\'_c=30\\;\\text{MPa}$، $f_y=400\\;\\text{MPa}$ و $A_s = 1570\\;\\text{mm}^2$ ($5\\varnothing 20$) تحت لنگر مرده $M_D=90\\;\\text{kN}\\cdot\\text{m}$ و زنده $M_L=65\\;\\text{kN}\\cdot\\text{m}$ است. $M_{cr}$، $I_{cr}$ و $M_u$ را بیابید.',
      givenEn: 'Beam $b=300\\;\\text{mm}, h=600\\;\\text{mm}, d=530\\;\\text{mm}$, $f\'_c=30\\;\\text{MPa}$, $f_y=400\\;\\text{MPa}$, $A_s=1570\\;\\text{mm}^2$ carries $M_D=90\\;\\text{kN}\\cdot\\text{m}$ and $M_L=65\\;\\text{kN}\\cdot\\text{m}$. Compute $M_{cr}$, $I_{cr}$, and $M_u$.',
      steps: [
        { fa: 'محاسبه $E_c$، $n$، $f_r$ و لنگر ترک‌خوردگی $M_{cr}$:', en: 'Compute $E_c$, $n$, $f_r$, and $M_{cr}$:', latex: 'E_c = 4700\\sqrt{30} = 25{,}743\\;\\text{MPa},\\quad n = \\frac{200{,}000}{25{,}743}=7.77,\\quad f_r = 0.62\\sqrt{30}=3.40\\;\\text{MPa}' },
        { fa: 'ممان اینرسی ناخالص $I_g$ و $M_{cr}$:', en: 'Gross inertia $I_g$ and cracking moment $M_{cr}$:', latex: 'I_g = \\frac{300(600)^3}{12} = 5.40\\times 10^9\\;\\text{mm}^4,\\qquad M_{cr} = \\frac{3.40(5.40\\times 10^9)}{300\\times 10^6} = 61.1\\;\\text{kN}\\cdot\\text{m}' },
        { fa: 'عمق تار خنثی ترک‌خورده $kd$ و $I_{cr}$ (چون $M_D+M_L=155 > M_{cr}$ مقطع ترک‌خورده است):', en: 'Cracked neutral axis $kd$ and $I_{cr}$:', latex: '150(kd)^2 + 12{,}199(kd) - 6.465\\times 10^6 = 0 \\implies kd = 170.8\\;\\text{mm},\\quad I_{cr} = 2.07\\times 10^9\\;\\text{mm}^4\\;(0.38\\,I_g)' },
        { fa: 'لنگر ضریب‌دار نهایی LRFD:', en: 'Factored ultimate LRFD demand:', latex: 'M_u = \\max\\left(1.4(90),\\; 1.2(90) + 1.6(65)\\right) = \\max(126,\\; 212) = 212\\;\\text{kN}\\cdot\\text{m}' },
      ],
      answerFa: 'مقطع در بار سرویس ترک می‌خورد ($I_{cr} = 2.07\\times 10^9\\;\\text{mm}^4$ معادل ۳۸٪ $I_g$) و لنگر طراحی نهایی $M_u = 212\\;\\text{kN}\\cdot\\text{m}$ است.',
      answerEn: 'The beam cracks under service load ($I_{cr} = 2.07\\times 10^9\\;\\text{mm}^4 = 0.38 I_g$) and must resist factored $M_u = 212\\;\\text{kN}\\cdot\\text{m}$.',
    },
    diagramType: 'conc_rc_cracking_phi',
    diagramCaptionFa: 'منحنی لنگر–انحنا در سه مرحله رفتار بتن‌آرمه ($M_{cr}, M_y, M_n$) و نمودار ضریب کاهش مقاومت $\\phi(\\varepsilon_t)$ مطابق ACI 318-19.',
    diagramCaptionEn: 'Moment–curvature response across Stages I–III and ACI 318-19 strain-dependent $\\phi(\\varepsilon_t)$ diagram.',
    commonMistakesFa: [
      'استفاده از $I_g$ ناخالص در تحلیل خیز تیرهای ترک‌خورده به جای $I_e$ مبتنی بر $I_{cr}$ (خطای دست‌کم‌گرفتن خیز تا ۲.۵ برابر).',
      'اعمال ضرایب بار نهایی ($1.2D+1.6L$) در کنترل خیز، عرض ترک و تنش مجاز خاک پی به جای بارهای بهره‌برداری ($D+L$).',
      'فرض ثابت $\\phi = 0.90$ بدون محاسبه واقعی $\\varepsilon_t$ در مقاطع با آرماتور زیاد یا ستون‌ها.',
    ],
    commonMistakesEn: [
      'Using uncracked $I_g$ for deflection checks after $M_a > M_{cr}$ instead of $I_e$ based on $I_{cr}$.',
      'Applying factored ULS loads ($1.2D+1.6L$) to serviceability deflection or allowable soil bearing checks.',
      'Assuming $\\phi = 0.90$ blindly without verifying $\\varepsilon_t \\ge \\varepsilon_{ty} + 0.003$.',
    ],
    practicalNotesFa: [
      'تفاوت آموزشی مهم ACI 318 با مبحث نهم ایران: ACI 318 از ضریب کاهش مقاومت یکپارچه $\\phi$ روی ظرفیت عضو ($\\phi M_n$) استفاده می‌کند، در حالی که مبحث نهم (همسو با یوروکد ۲ و CSA) از ضرایب جزئی مصالح $\\phi_c = 0.65$ برای بتن و $\\phi_s = 0.85$ برای فولاد بهره می‌برد — اما فلسفه ایمنی و شکل‌پذیری هر دو کاملاً هم‌جهت است.',
      'در آزمایشگاه ۱۱ (بخش پایین همین صفحه)، می‌توانید $M_{cr}$، $n$، $kd$، $I_{cr}$ و $\\phi(\\varepsilon_t)$ را به‌صورت زنده برای مقاطع مستطیلی، T و دوبل‌آرماتوره بررسی کنید.',
    ],
    practicalNotesEn: [
      'Educational code note: ACI 318 applies member-level $\\phi$ to nominal capacity ($\\phi M_n$), whereas Iran INBR-9 / Eurocode 2 apply partial material factors ($\\phi_c, \\phi_s$) directly to $f\'_c$ and $f_y$; both enforce identical ductile limit-state principles.',
      'Use Virtual Lab 11 embedded below to inspect $M_{cr}$, $n$, $kd$, $I_{cr}$, and $\\phi(\\varepsilon_t)$ live.',
    ],
    exercises: [
      {
        id: 'rc01_ex1',
        questionFa: 'برای تیری با $f_y = 400\\;\\text{MPa}$ ($\\varepsilon_{ty} = 0.002$) اگر کرنش کششی فولاد در لحظه نهایی $\\varepsilon_t = 0.0035$ باشد، مقدار ضریب کاهش مقاومت $\\phi$ در ACI 318-19 چقدر است؟',
        questionEn: 'For Grade 400 rebar ($\\varepsilon_{ty}=0.002$) with $\\varepsilon_t = 0.0035$ at ultimate, find ACI 318-19 $\\phi$.',
        solutionFa: 'چون $\\varepsilon_t = 0.0035$ دقیقاً در میانه ناحیه گذر ($0.002$ تا $0.005$) قرار دارد: $\\phi = 0.65 + 0.25(0.0035-0.002)/0.003 = 0.775$.',
        solutionEn: 'Midway in the transition zone ($0.002$ to $0.005$): $\\phi = 0.65 + 0.25(0.0015/0.003) = 0.775$.',
        solutionLatex: '\\phi = 0.65 + 0.25\\left(\\frac{0.0035 - 0.002}{0.003}\\right) = 0.775',
      },
      {
        id: 'rc02_ex2',
        questionFa: 'در تیری با $M_D = 120\\;\\text{kN}\\cdot\\text{m}$ و $M_L = 15\\;\\text{kN}\\cdot\\text{m}$ کدام ترکیب بار ثقلی حاکم است؟',
        questionEn: 'For $M_D=120\\;\\text{kN}\\cdot\\text{m}$ and $M_L=15\\;\\text{kN}\\cdot\\text{m}$, which gravity combination governs?',
        solutionFa: 'ترکیب اول $1.4(120)=168\\;\\text{kN}\\cdot\\text{m}$ و ترکیب دوم $1.2(120)+1.6(15)=168\\;\\text{kN}\\cdot\\text{m}$ دقیقاً برابرند؛ اگر $L/D < 1/8$ باشد، ترکیب $1.4D$ حاکم می‌شود.',
        solutionEn: '$1.4D = 168$ equals $1.2D+1.6L = 168\\;\\text{kN}\\cdot\\text{m}$; whenever $L/D < 0.125$, $1.4D$ governs.',
        solutionLatex: '1.4(120) = 168\\;\\text{kN}\\cdot\\text{m} = 1.2(120) + 1.6(15)',
      },
    ],
    summaryFa:
      'پیوستگی مکانیکی بتن و فولاد، گذار مقطع از $I_g$ به $I_{cr}$ پس از $M_{cr}$ و اعمال دقیق فلسفه LRFD با ضریب شکل‌پذیری $\\phi(\\varepsilon_t)$ شالوده تمام طراحی اعضای بتن‌آرمه در فصل‌های آینده است.',
    summaryEn:
      'Composite steel–concrete bond, post-cracking stiffness shift from $I_g$ to $I_{cr}$, and LRFD safety with strain-dependent $\\phi(\\varepsilon_t)$ anchor every subsequent RC design module.',
    references: [
      'Wight, J. K. — Reinforced Concrete: Mechanics and Design (Pearson)',
      'Darwin, D., Dolan, C. W., & Nilson, A. H. — Design of Concrete Structures (McGraw-Hill)',
      'ACI 318-19 — Building Code Requirements for Structural Concrete (Ch. 5, 21, 22)',
      'مبحث نهم مقررات ملی ساختمان ایران — طرح و اجرای ساختمان‌های بتن‌آرمه',
    ],
    recommendedCalcId: 'concrete_lab',
    recommendedConcreteMode: 'rc_beam_flexure',
    academicExt: {
      lastReviewedDate: '2026-12-03',
      standardDisclaimerFa:
        'روابط و ضرایب بار و مقاومت ($\\phi$) بر مبنای آموزشی ACI 318-19 همراه با تطبیق مفهومی با مبحث نهم ایران ارائه شده‌اند؛ در پروژه‌های اجرایی آخرین ویرایش آیین‌نامه ملاک قانونی است.',
      standardDisclaimerEn:
        'Load combinations and $\\phi(\\varepsilon_t)$ follow ACI 318-19 with educational alignment to INBR-9; licensed project engineers must verify governing local codes.',
      interactiveSandboxType: 'concrete_rc_members_lab',
      interactiveSandboxDefaultTab: 'rc_flexure_lab11',
      bibliographyIds: ['bib_wight_macgregor', 'bib_darwin_nilson', 'bib_nawy_rc', 'bib_aci_portal', 'bib_ocw_nptel', 'bib_iran_inbr9'],
      physicalInterpretationFa:
        'ترک‌خوردگی خمشی در تیر بتن‌آرمه تحت بار بهره‌برداری نشانه خرابی نیست؛ بلکه دقیقاً مکانیزم طبیعی انتقال تنش کششی از بتن ترد به فولاد شکل‌پذیر است. هنر مهندس این است که عرض این ترک‌ها را ریز و توزیع‌شده نگه دارد و ظرفیت نهایی را کشش‌کنترل طراحی کند.',
      physicalInterpretationEn:
        'Flexural cracking under service loads is not failure—it is the intended mechanism transferring tension to ductile rebar while keeping cracks fine and well-distributed.',
      methodComparisonFa:
        'مقایسه WSD (تنش مجاز قدیم) در برابر LRFD (حالات حدی): روش قدیمی ضریب اطمینان یکسانی برای بار مرده دقیق و بار زنده نامطمئن می‌گذاشت و رفتار غیرخطی لحظه شکست را نمی‌دید؛ LRFD هر بار و هر حالت شکست را جداگانه وزن‌دهی می‌کند.',
      methodComparisonEn:
        'WSD vs. LRFD: Allowable-stress design ignored nonlinear ultimate strength and applied one safety factor to predictable dead load and volatile live load; LRFD calibrates separate load and resistance factors for consistent reliability.',
      tieredExercises: [
        {
          id: 'rc01_q1',
          category: 'quiz',
          categoryFa: 'آزمون مفهومی RC-02',
          categoryEn: 'RC-02 Conceptual Quiz',
          questionFa: 'چرا در ACI 318-19 ضریب کاهش مقاومت $\\phi$ برای ستون‌های خاموت‌دار فشارکنترل ($0.65$) به مراتب کمتر از تیر کشش‌کنترل ($0.90$) است؟',
          questionEn: 'Why is $\\phi = 0.65$ for tied compression-controlled columns much lower than $\\phi = 0.90$ for tension-controlled beams?',
          optionsFa: [
            'زیرا قیمت بتن ستون از تیر کمتر است',
            'زیرا شکست فشاری بتن بدون تسلیم فولاد ناگهانی و ترد است و خرابی یک ستون می‌تواند فروریزش کل طبقات بالا را رقم بزند',
            'زیرا ستون‌ها هیچ بار مرده‌ای تحمل نمی‌کنند',
            'زیرا مدول الاستیسیته فولاد در ستون نصف می‌شود',
          ],
          optionsEn: [
            'Because column concrete costs less than beam concrete',
            'Because compression crushing without steel yielding is sudden/brittle and column failure threatens progressive collapse of upper stories',
            'Because columns carry no dead load',
            'Because steel elastic modulus halves in compression',
          ],
          correctIndex: 1,
          solutionFa: 'شدت پیامد خرابی ستون + ماهیت ترد خردشدگی بتن در فشار (بدون هشدار تغییرشکل بزرگ) مستلزم حاشیه ایمنی بالاتر ($\\phi=0.65$) است.',
          solutionEn: 'Brittle crushing without large deformation warning plus high consequence of column collapse demands the stricter $\\phi = 0.65$ factor.',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 10, ux5: 5 },
    },
  },

  // ==========================================================================
  // 2. f5_beam_design — RC-03 (Lab 11)
  // ==========================================================================
  f5_beam_design: {
    subtopicId: 'f5_beam_design',
    facultyId: 'fac05',
    code: 'RC-502',
    titleFa: 'تحلیل و طراحی خمشی تیرهای بتن‌آرمه: مقطع مستطیلی، تیر T و تیر دوبل‌آرماتوره',
    titleEn: 'RC Beam Flexural Analysis & Design: Rectangular, Flanged T-Beam & Doubly Reinforced Sections',
    prerequisitesFa: [
      'رفتار مرکب بتن‌آرمه، مقطع تبدیل‌یافته و فلسفه LRFD ($\\phi(\\varepsilon_t)$) در درس RC-501',
      'تعادل نیرو و لنگر در مقاطع خمشی',
    ],
    prerequisitesEn: [
      'Composite RC behavior and LRFD $\\phi(\\varepsilon_t)$ (RC-501)',
      'Section force and moment equilibrium',
    ],
    learningObjectivesFa: [
      'استفاده از بلوک تنش مستطیلی معادل ویتنی ($0.85 f\'_c$ با عمق $a = \\beta_1 c$) در تحلیل و طراحی تیرهای مستطیلی تک‌آرماتوره.',
      'تحلیل دقیق تیرهای بال‌دار (T-Beam / L-Beam) با تعیین عرض مؤثر بال $b_f$ و تفکیک دو حالت محور خنثی در بال ($a \\le h_f$) در برابر محور خنثی در جان ($a > h_f$).',
      'تحلیل و طراحی تیرهای دوبل‌آرماتوره (دارای آرماتور فشاری $A\'_s$) با کنترل دقیق تسلیم یا عدم تسلیم آرماتور فشاری ($\\varepsilon\'_s \\ge \\varepsilon_y$).',
      'اعمال هم‌زمان شرایط $\\rho_{\\min}$، حداکثر آرماتور شکل‌پذیر ($\\varepsilon_t \\ge \\varepsilon_{ty}+0.003$) و چیدمان بهینه میلگردها در عرض تیر.',
    ],
    learningObjectivesEn: [
      'Apply Whitney equivalent rectangular stress block ($0.85 f\'_c$ over $a = \\beta_1 c$) for rectangular beam analysis and design.',
      'Analyze flanged T-beams by distinguishing neutral axis inside flange ($a \\le h_f$) vs. true T-beam action in the web ($a > h_f$).',
      'Analyze and design doubly reinforced beams with exact compression-steel strain compatibility ($\\varepsilon\'_s$ vs. $\\varepsilon_y$).',
      'Enforce $\\rho_{\\min}$, ductile tension-controlled strain ($\\varepsilon_t \\ge \\varepsilon_{ty}+0.003$), and constructible bar layouts.',
    ],
    introductionFa:
      'تیرهای بتن‌آرمه تقریباً همیشه به‌صورت یکپارچه با دال سقف بتن‌ریزی می‌شوند؛ بنابراین تحت لنگر مثبت میانه دهانه مانند «تیر T» عمل می‌کنند و در نواحی با محدودیت ارتفاع معماری یا برای کنترل خیز بلندمدت و شکل‌پذیری لرزه‌ای به‌صورت «دوبل‌آرماتوره» طراحی می‌شوند. در این درس هر سه خانواده مقاطع خمشی را با دقت سازگاری کرنش و در آزمایشگاه ۱۱ حل می‌کنیم.',
    introductionEn:
      'Monolithically cast floor beams act as flanged T-beams in positive midspan bending and frequently require compression steel (doubly reinforced sections) when depth is architecturally capped or ductility/creep control is vital. This lesson covers all three beam families rigorously alongside Virtual Lab 11.',
    conceptualExplanationFa: [
      '۱) بلوک مستطیلی ویتنی در مقطع مستطیلی: در لحظه نهایی ($\\varepsilon_{cu} = 0.003$)، توزیع سهموی تنش فشاری بتن با یک بلوک مستطیلی با تنش ثابت $0.85 f\'_c$ و ارتفاع $a = \\beta_1 c$ جایگزین می‌شود ($\\beta_1 = 0.85$ تا $f\'_c=28\\;\\text{MPa}$ و کاهشی $0.05$ به ازای هر $7\\;\\text{MPa}$ تا کف $0.65$). تعادل $C_c = T_s$ بلافاصله عمق $a$ و ظرفیت $M_n = A_s f_y (d - a/2)$ را می‌دهد.',
      '۲) تحلیل تیر T (لنگر مثبت در میانه دهانه): وقتی دال در فشار است، عرض مؤثر بال $b_f$ (محدود به $b_w + 16 h_f$، فاصله مرکزبه‌مرکز و $L/4$) در فشار مشارکت می‌کند. ابتدا فرض می‌کنیم $a \\le h_f$ (تیر مستطیلی پهن به عرض $b_f$). اگر $a > h_f$ شد، تیر T واقعی است: نیروی دو بال کناری $C_{cf} = 0.85 f\'_c (b_f - b_w) h_f$ با بازوی $(d - h_f/2)$ و نیروی جان $C_{cw} = 0.85 f\'_c b_w a$ با بازوی $(d - a/2)$ جداگانه جمع می‌شوند. توجه کنید در تکیه‌گاه (لنگر منفی)، بال در کشش است و مقطع دوباره مستطیلی به عرض $b_w$ است!',
      '۳) تیرهای دوبل‌آرماتوره ($A_s$ و $A\'_s$): وقتی لنگر $M_u$ بیش از ظرفیت کشش‌کنترل مقطع مستطیلی باشد، افزودن صرف میلگرد کششی عمق $c$ را بزرگ و تیر را ترد می‌کند؛ اما افزودن زوج آرماتور فشاری $A\'_s$ و کششی معادل آن، ظرفیت لنگر را بدون کاهش شکل‌پذیری بالا می‌برد و هم‌زمان خیز بلندمدت ($\\lambda_\\Delta$) را به‌شدت کاهش می‌دهد. نکته کلیدی: باید کرنش آرماتور فشاری $\\varepsilon\'_s = 0.003(c - d\')/c$ کنترل شود؛ اگر $\\varepsilon\'_s < \\varepsilon_y$ باشد، تنش واقعی $f\'_s = E_s \\varepsilon\'_s < f_y$ جایگزین می‌شود.',
    ],
    conceptualExplanationEn: [
      '1) Rectangular Whitney Block: At $\\varepsilon_{cu}=0.003$, the nonlinear concrete compression profile is replaced by an equivalent $0.85 f\'_c$ rectangle of depth $a=\\beta_1 c$, giving $M_n = A_s f_y (d - a/2)$ when steel yields.',
      '2) Flanged T-Beams: In positive bending, slab overhang of effective width $b_f$ assists compression. If $a \\le h_f$, it analyzes as a wide $b_f$ rectangle; if $a > h_f$, flange overhangs ($C_{cf}$) and web ($C_{cw}$) resist separate couples. Over supports (negative moment), the flange is in tension so only web width $b_w$ acts in compression.',
      '3) Doubly Reinforced Beams: Adding compression bars $A\'_s$ boosts capacity without pushing the beam into brittle over-reinforcement, and cuts long-term creep deflection. Always verify $\\varepsilon\'_s = 0.003(c-d\')/c$—if compression bars do not yield, solve exact quadratic/bisection equilibrium with $f\'_s = E_s \\varepsilon\'_s$.',
    ],
    definitions: [
      {
        termFa: 'عرض مؤثر بال تیر T ($b_f$)',
        termEn: 'Effective Flange Width ($b_f$)',
        defFa: 'بخش همکار دال در فشار خمشی تیر T داخلی: حداقل مقدار بین $L/4$، $b_w + 16 h_f$ و فاصله مرکز تا مرکز تیرهای مجاور (ACI 318-19 §6.3.2).',
        defEn: 'Participating slab compression width for an interior T-beam: $\\min(L/4,\\; b_w + 16 h_f,\\; s_{\\text{clear}} + b_w)$.',
      },
      {
        termFa: 'آرماتور فشاری ($A\'_s$) و عمق پوشش فشاری ($d\'$)',
        termEn: 'Compression Steel ($A\'_s$) & Depth ($d\'$)',
        defFa: 'آرماتور طولی قرارگرفته در فاصله $d\'$ از دورترین تار فشاری برای افزایش ظرفیت خمشی شکل‌پذیر و کاهش خزش.',
        defEn: 'Longitudinal steel located at distance $d\'$ from the extreme compression face to raise ductile capacity and curb creep.',
      },
    ],
    formulas: [
      {
        nameFa: 'ظرفیت اسمی تیر مستطیلی تک‌آرماتوره (حالت پایه)',
        nameEn: 'Singly Reinforced Rectangular Beam Nominal Strength (base case)',
        latex: 'a = \\frac{A_s f_y}{0.85 f\'_c b},\\qquad M_n = A_s f_y\\left(d - \\frac{a}{2}\\right),\\qquad \\varepsilon_t = 0.003\\left(\\frac{d-c}{c}\\right),\\; c = a/\\beta_1',
        symbolsFa: '$b$: عرض مقطع، $d$: عمق مؤثر، $\\beta_1$: ضریب بلوک ویتنی ($0.85$ تا $f\'_c = 28\\;\\text{MPa}$). شرط استفاده: فولاد کششی تسلیم شده باشد و $\\varepsilon_t$ برای $\\phi$ کنترل شود.',
        symbolsEn: '$b$: section width, $d$: effective depth, $\\beta_1$: Whitney block factor. Requires yielded tension steel and an $\\varepsilon_t$ check for $\\phi$.',
      },
      {
        nameFa: 'ظرفیت اسمی تیر T واقعی (وقتی محور خنثی در جان باشد: $a > h_f$)',
        nameEn: 'True T-Beam Nominal Strength ($a > h_f$)',
        latex: 'C_{cf} = 0.85 f\'_c (b_f - b_w) h_f, \\qquad a = \\frac{A_s f_y - C_{cf}}{0.85 f\'_c b_w}, \\qquad M_n = C_{cf}\\left(d - \\frac{h_f}{2}\\right) + 0.85 f\'_c b_w a\\left(d - \\frac{a}{2}\\right)',
        symbolsFa: '$b_f$: عرض مؤثر بال، $h_f$: ضخامت دال بال، $b_w$: عرض جان تیر.',
        symbolsEn: '$b_f$: effective flange width, $h_f$: flange thickness, $b_w$: web width.',
      },
      {
        nameFa: 'تعادل و ظرفیت تیر دوبل‌آرماتوره با سازگاری کرنش دقیق',
        nameEn: 'Doubly Reinforced Beam Equilibrium & Capacity',
        latex: '0.85 f\'_c b_w (\\beta_1 c) + A\'_s\\left(f\'_s - 0.85 f\'_c\\right) = A_s f_y, \\qquad f\'_s = \\min\\left(f_y,\\; 600\\frac{c - d\'}{c}\\right)',
        symbolsFa: 'کسر $0.85 f\'_c$ از $f\'_s$ جرم بتن جابه‌جاشده توسط میلگرد فشاری درون بلوک ویتنی را تصحیح می‌کند.',
        symbolsEn: 'Subtracting $0.85 f\'_c$ from $f\'_s$ accounts for concrete displaced by compression bars inside the Whitney block.',
      },
      {
        nameFa: 'آرماتور حداقل خمشی و شرط کشش‌کنترل (ACI 318-19)',
        nameEn: 'Minimum Flexural Steel & Tension-Controlled Ductility Limit',
        latex: 'A_{s,\\min} = \\max\\left(\\frac{0.25\\sqrt{f\'_c}}{f_y},\\; \\frac{1.4}{f_y}\\right) b_w d, \\qquad \\varepsilon_t = 0.003\\left(\\frac{d - c}{c}\\right) \\ge \\varepsilon_{ty} + 0.003',
        symbolsFa: 'در تیرهای T با بال در کشش (تکیه‌گاه)، ACI 318 حداقل آرماتور را با عرض مؤثر بیشتری کنترل می‌کند تا ترک ناگهانی رخ ندهد.',
        symbolsEn: 'Ensures post-cracking reserve ($\\phi M_n > M_{cr}$) and ductile warning prior to crushing.',
      },
    ],
    units: [
      { quantityFa: 'مساحت میلگرد $A_s, A\'_s$', quantityEn: 'Steel Areas $A_s, A\'_s$', siUnit: 'mm²', noteFa: 'مثلاً $4\\varnothing 22 = 1521\\;\\text{mm}^2$، $6\\varnothing 25 = 2945\\;\\text{mm}^2$', noteEn: 'e.g. $4\\varnothing 22 = 1521\\;\\text{mm}^2$' },
      { quantityFa: 'ظرفیت خمشی $\\phi M_n$', quantityEn: 'Design Moment $\\phi M_n$', siUnit: 'kN·m', noteFa: 'حاصل $\\text{N}\\cdot\\text{mm}$ تقسیم بر $10^6$', noteEn: 'Divide $\\text{N}\\cdot\\text{mm}$ by $10^6$' },
    ],
    workedExample: {
      titleFa: 'تحلیل ظرفیت خمشی یک تیر دوبل‌آرماتوره با کنترل دقیق تسلیم آرماتور فشاری',
      titleEn: 'Exact Flexural Capacity of a Doubly Reinforced Beam (Compression Steel Yield Check)',
      givenFa: 'تیر مستطیلی $b_w = 300\\;\\text{mm}$، $h = 600\\;\\text{mm}$، $d = 530\\;\\text{mm}$، $d\' = 60\\;\\text{mm}$، $f\'_c = 30\\;\\text{MPa}$ ($\\beta_1 = 0.836$)، $f_y = 400\\;\\text{MPa}$، $A_s = 2945\\;\\text{mm}^2$ ($6\\varnothing 25$) و $A\'_s = 942\\;\\text{mm}^2$ ($3\\varnothing 20$). ظرفیت $\\phi M_n$ را تعیین کنید.',
      givenEn: 'Doubly reinforced beam $b_w=300\\;\\text{mm}$, $d=530\\;\\text{mm}$, $d\'=60\\;\\text{mm}$, $f\'_c=30\\;\\text{MPa}$, $f_y=400\\;\\text{MPa}$, $A_s=2945\\;\\text{mm}^2$, $A\'_s=942\\;\\text{mm}^2$. Find $\\phi M_n$.',
      steps: [
        { fa: 'آزمون فرض تسلیم آرماتور فشاری ($f\'_s = 400\\;\\text{MPa}$ با کسر بتن جابه‌جاشده $0.85\\times 30 = 25.5\\;\\text{MPa}$):', en: 'Trial equilibrium assuming compression steel yields:', latex: 'C\'_s = 942(400 - 25.5) = 352.8\\;\\text{kN}, \\quad T_s = 2945(400) = 1178.0\\;\\text{kN} \\implies a = \\frac{1178.0 - 352.8}{0.85(30)(300)} \\times 10^3 = 107.9\\;\\text{mm}' },
        { fa: 'محاسبه عمق تار خنثی $c$ و کنترل واقعی کرنش آرماتور فشاری $\\varepsilon\'_s$:', en: 'Compute $c$ and check actual compression steel strain $\\varepsilon\'_s$:', latex: 'c = \\frac{107.9}{0.836} = 129.1\\;\\text{mm} \\implies \\varepsilon\'_s = 0.003\\left(\\frac{129.1 - 60}{129.1}\\right) = 0.00161 < \\varepsilon_y = 0.0020\\;(\\text{Did NOT yield!})' },
        { fa: 'حل دقیق سازگاری کرنش ($f\'_s = 600(c-60)/c$، قابل بررسی زنده در آزمایشگاه ۱۱):', en: 'Exact strain-compatibility solution (verified live in Lab 11):', latex: 'c = 138.0\\;\\text{mm},\\quad a = 0.836(138.0) = 115.4\\;\\text{mm},\\quad f\'_s = 600\\frac{138.0-60}{138.0} = 339.2\\;\\text{MPa},\\quad \\varepsilon_t = 0.003\\left(\\frac{530-138.0}{138.0}\\right)=0.00852 > 0.005 \\implies \\phi=0.90' },
        { fa: 'محاسبه ظرفیت اسمی و طراحی:', en: 'Compute nominal and factored design capacity:', latex: 'C_c = 0.85(30)(300)(115.4)\\times 10^{-3} = 882.5\\;\\text{kN},\\quad C\'_s = 942(339.2-25.5)\\times 10^{-3} = 295.5\\;\\text{kN},\\quad C_c + C\'_s = 1178.0 = T_s\\;\\checkmark,\\quad M_n = 882.5(0.530 - 0.0577) + 295.5(0.530 - 0.060) = 555.7\\;\\text{kN}\\cdot\\text{m} \\implies \\phi M_n = 500.1\\;\\text{kN}\\cdot\\text{m}' },
      ],
      answerFa: 'اگر تسلیم $A\'_s$ کنترل نمی‌شد، ظرفیت بیش‌برآورد می‌شد؛ با حل دقیق سازگاری کرنش، $\\phi M_n = 500.1\\;\\text{kN}\\cdot\\text{m}$ و رفتار کاملاً کشش‌کنترل ($\\phi = 0.90$) است.',
      answerEn: 'Exact strain compatibility reveals $f\'_s = 339.2\\;\\text{MPa} < f_y$, yielding $\\phi M_n = 500.1\\;\\text{kN}\\cdot\\text{m}$ with ductile $\\varepsilon_t = 0.00852$ ($\\phi = 0.90$).',
    },
    diagramType: 'conc_beam_flexure',
    diagramCaptionFa: 'تعادل بلوک مستطیلی ویتنی ($0.85 f\'_c$ روی ارتفاع $a$) و سازگاری کرنش خطی در تیرهای مستطیلی، T و دوبل‌آرماتوره.',
    diagramCaptionEn: 'Whitney rectangular stress block and linear strain compatibility for rectangular, T, and doubly reinforced beams.',
    commonMistakesFa: [
      'طراحی لنگر منفی تکیه‌گاه تیر T با عرض بال $b_f$! در لنگر منفی، بال در کشش است و ترک می‌خورد؛ پس فقط عرض جان $b_w$ در فشار عمل می‌کند.',
      'فرض همیشگی تسلیم آرماتور فشاری ($f\'_s = f_y$) در تیرهای دوبل‌آرماتوره بدون کنترل شرط $\\varepsilon\'_s = 0.003(c-d\')/c \\ge \\varepsilon_y$.',
      'فراموش کردن بستن آرماتورهای فشاری با خاموت‌های محصورکننده برای جلوگیری از کمانش موضعی میلگرد فشاری به سمت بیرون.',
    ],
    commonMistakesEn: [
      'Using flange width $b_f$ for negative support moment—flange concrete is in tension and cracked, leaving only web width $b_w$ in compression.',
      'Assuming $f\'_s = f_y$ in doubly reinforced beams without verifying $\\varepsilon\'_s \\ge \\varepsilon_y$.',
      'Omitting closed ties around compression reinforcement, allowing outward local bar buckling.',
    ],
    practicalNotesFa: [
      'در آزمایشگاه ۱۱ (زیر همین درس) هر سه حالت مستطیلی، تیر T و دوبل‌آرماتوره را با حلگر دقیق سازگاری کرنش (بدون تقریب تسلیم $A\'_s$) تست کنید.',
      'اگر آرماتور کششی در دو ردیف قرار گرفت، $d$ را تا مرکز سطح کل میلگردها (نه ردیف پایین) محاسبه کنید و کرنش $\\varepsilon_t$ را در دورترین ردیف ($d_t$) چک کنید.',
    ],
    practicalNotesEn: [
      'Use Lab 11 below to compare rectangular, T-beam, and doubly reinforced beams with exact bisection strain compatibility.',
      'When tension bars form two layers, use centroid depth $d$ for $M_n$ and outermost layer depth $d_t$ for $\\varepsilon_t$.',
    ],
    exercises: [
      {
        id: 'rc03_ex0_rect',
        questionFa: 'تیر مستطیلی تک‌آرماتوره با $b = 300\\;\\text{mm}$، $d = 500\\;\\text{mm}$، $f\'_c = 28\\;\\text{MPa}$ ($\\beta_1 = 0.85$)، $f_y = 400\\;\\text{MPa}$ و $A_s = 1521\\;\\text{mm}^2$ ($4\\varnothing 22$) داده شده است. $a$، $\\varepsilon_t$ و $\\phi M_n$ را حساب کنید.',
        questionEn: 'Singly reinforced rectangle: $b=300\\;\\text{mm}$, $d=500\\;\\text{mm}$, $f\'_c=28\\;\\text{MPa}$ ($\\beta_1=0.85$), $f_y=400\\;\\text{MPa}$, $A_s=1521\\;\\text{mm}^2$. Find $a$, $\\varepsilon_t$, and $\\phi M_n$.',
        solutionFa: '$a = A_s f_y/(0.85 f\'_c b) = 1521(400)/(0.85\\times28\\times300) = 85.2\\;\\text{mm}$ و $c = a/0.85 = 100.2\\;\\text{mm}$. کرنش فولاد $\\varepsilon_t = 0.003(500-100.2)/100.2 = 0.0120 > 0.005$ پس مقطع کشش‌کنترل و $\\phi = 0.90$ است. $M_n = 1521(400)(500 - 42.6)\\times10^{-6} = 278.3\\;\\text{kN}\\cdot\\text{m}$ و $\\phi M_n = 250.5\\;\\text{kN}\\cdot\\text{m}$.',
        solutionEn: '$a=85.2\\;\\text{mm}$, $c=100.2\\;\\text{mm}$, $\\varepsilon_t=0.0120>0.005$ so $\\phi=0.90$; $M_n=278.3$ and $\\phi M_n=250.5\\;\\text{kN}\\cdot\\text{m}$.',
        solutionLatex: 'a = 85.2\\;\\text{mm},\\quad \\varepsilon_t = 0.0120,\\quad \\phi M_n = 250.5\\;\\text{kN}\\cdot\\text{m}',
      },
      {
        id: 'rc03_ex1',
        questionFa: 'تیر T با $b_f = 1200\\;\\text{mm}$، $h_f = 120\\;\\text{mm}$، $b_w = 300\\;\\text{mm}$، $f\'_c = 28\\;\\text{MPa}$ و $A_s f_y = 1400\\;\\text{kN}$ دارد. آیا عمق بلوک ویتنی درون بال می‌افتد یا وارد جان می‌شود؟',
        questionEn: 'A T-beam has $b_f=1200\\;\\text{mm}, h_f=120\\;\\text{mm}, b_w=300\\;\\text{mm}, f\'_c=28\\;\\text{MPa}$, and $A_s f_y = 1400\\;\\text{kN}$. Is $a \\le h_f$ or $a > h_f$?',
        solutionFa: 'ظرفیت فشاری کل بال برابر $0.85(28)(1200)(120)\\times 10^{-3} = 3427\\;\\text{kN} > 1400\\;\\text{kN}$ است؛ پس $a = 1400\\times 10^3 / (0.85\\times 28\\times 1200) = 49.0\\;\\text{mm} < 120\\;\\text{mm}$ و محور خنثی کاملاً درون بال می‌ماند.',
        solutionEn: 'Full flange force is $3427\\;\\text{kN} > 1400\\;\\text{kN}$, so $a = 49.0\\;\\text{mm} < h_f = 120\\;\\text{mm}$ (rectangular behavior in flange).',
        solutionLatex: 'a = \\frac{1400\\times 10^3}{0.85(28)(1200)} = 49.0\\;\\text{mm} \\le h_f = 120\\;\\text{mm}',
      },
    ],
    summaryFa:
      'تحلیل یکپارچه مقاطع مستطیلی، تیر T و دوبل‌آرماتوره با سازگاری کرنش و بلوک ویتنی، ایمنی ظرفیت ($\\phi M_n \\ge M_u$) و شکل‌پذیری کشش‌کنترل ($\\phi = 0.90$) را در تیرهای ساختمانی تضمین می‌کند.',
    summaryEn:
      'Unified Whitney equilibrium and exact strain compatibility govern ductile flexural design across rectangular, T-beam, and doubly reinforced beams.',
    references: [
      'Wight, J. K. — Reinforced Concrete: Mechanics and Design (Ch. 4 & 5)',
      'McCormac, J. C., & Brown, R. H. — Design of Reinforced Concrete (Wiley)',
      'ACI 318-19 Chapter 9 & 22.2; مبحث نهم مقررات ملی ساختمان ایران',
    ],
    recommendedCalcId: 'concrete_lab',
    recommendedConcreteMode: 'rc_beam_flexure',
    academicExt: {
      lastReviewedDate: '2026-12-03',
      standardDisclaimerFa:
        'حلگر آزمایشگاه ۱۱ از سازگاری کرنش دقیق (روش دو‌نیم‌سازی روی عمق تار خنثی $c$) مطابق ACI 318-19 بهره می‌برد و صرفاً کاربرد آموزشی دارد.',
      standardDisclaimerEn:
        'Virtual Lab 11 uses exact bisection strain compatibility per ACI 318-19 for educational modeling only.',
      interactiveSandboxType: 'concrete_rc_members_lab',
      interactiveSandboxDefaultTab: 'rc_flexure_lab11',
      bibliographyIds: ['bib_wight_macgregor', 'bib_mccormac_brown', 'bib_darwin_nilson', 'bib_aci_portal', 'bib_ocw_nptel', 'bib_iran_inbr9'],
      physicalInterpretationFa:
        'در تیر T تحت لنگر مثبت، بال عریض دال آن‌قدر نیروی فشاری عظیمی ذخیره دارد که عمق $a$ بسیار کم و بازوی داخلی $(d - a/2)$ بزرگ می‌شود؛ در نتیجه تیر T در میانه دهانه فوق‌العاده شکل‌پذیر است.',
      physicalInterpretationEn:
        'In positive T-beam bending, the wide slab flange supplies huge compression capacity at a shallow depth $a$, maximizing both internal lever arm and rotational ductility.',
      tieredExercises: [
        {
          id: 'rc03_q1',
          category: 'quiz',
          categoryFa: 'آزمون تیر T و دوبل‌آرماتوره',
          categoryEn: 'T-Beam & Doubly Reinforced Quiz',
          questionFa: 'در تکیه‌گاه داخلی یک تیر T پیوسته (ناحیه لنگر منفی)، کدام عرض مقطع در تحمل تنش فشاری بتن نقش دارد؟',
          questionEn: 'At an interior support of a continuous T-beam (negative bending), which concrete width resists compression?',
          optionsFa: [
            'عرض مؤثر بال $b_f$',
            'فقط عرض جان تیر $b_w$ (زیرا بال در ناحیه کششی قرار دارد و ترک خورده است)',
            'میانگین $(b_f + b_w)/2$',
            'ضخامت دال $h_f$',
          ],
          optionsEn: [
            'Effective flange width $b_f$',
            'Web width $b_w$ only (since the top flange is in tension and cracked)',
            'Average $(b_f + b_w)/2$',
            'Flange thickness $h_f$',
          ],
          correctIndex: 1,
          solutionFa: 'در لنگر منفی، تار بالایی (بال) در کشش و تار پایینی (جان) در فشار است؛ لذا مقطع مانند یک تیر مستطیلی به عرض $b_w$ تحلیل می‌شود.',
          solutionEn: 'Under negative bending the top flange is in tension while the bottom web carries compression, so only $b_w$ resists compression.',
        },
      ],
      qualityRubric: { depth25: 25, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 10, ux5: 5 },
    },
  },

  // ==========================================================================
  // 3. f5_shear_torsion — RC-04 (Lab 12)
  // ==========================================================================
  f5_shear_torsion: {
    subtopicId: 'f5_shear_torsion',
    facultyId: 'fac05',
    code: 'RC-503',
    titleFa: 'طراحی برش، خاموت‌گذاری، پیچش تعادلی/سازگاری و اندرکنش برش–پیچش (مدل خرپای فضایی)',
    titleEn: 'RC Shear, Stirrups, Equilibrium/Compatibility Torsion & Combined Space-Truss Design',
    prerequisitesFa: [
      'تنش برشی و پیچشی در مقاومت مصالح (فصول ۶ و ۹)',
      'طراحی خمشی تیرهای بتن‌آرمه (RC-502)',
    ],
    prerequisitesEn: [
      'Transverse shear & torsion stresses (Mechanics of Materials)',
      'RC beam flexural design (RC-502)',
    ],
    learningObjectivesFa: [
      'درک مکانیزم شکست ترد کشش قطری، اجزای سهم برشی بتن ($V_c$) و مدل خرپای ریتر–مورچ برای طراحی گام خاموت $s$.',
      'کنترل سقف خردشدگی دستک فشاری جان ($V_{s,\\max} = 0.66\\sqrt{f\'_c} b_w d$) و شرط نصف‌شدن حداکثر فاصله خاموت در برش بالا.',
      'تمیز دادن پیچش تعادلی (کاهش‌ناپذیر) از پیچش سازگاری (کاهش‌پذیر به $\\phi T_{cr}$ پس از ترک‌خوردگی) و محاسبه آستانه $T_{th}$.',
      'انجام کنترل اندرکنش برش–پیچش، ترکیب خاموت بسته $(A_v + 2A_t)/s$ و تعیین آرماتور طولی پیچشی $A_\\ell$.',
    ],
    learningObjectivesEn: [
      'Explain diagonal tension cracking, concrete shear components ($V_c$), and the Ritter–Mörsch truss model for stirrup spacing.',
      'Check web crushing limits ($V_{s,\\max} = 0.66\\sqrt{f\'_c} b_w d$) and reduced spacing caps under high shear.',
      'Differentiate equilibrium vs. compatibility torsion and compute threshold ($T_{th}$) and cracking ($T_{cr}$) torques.',
      'Check combined shear–torsion web crushing, size closed stirrups $(A_v + 2A_t)/s$, and compute longitudinal torsion steel $A_\\ell$.',
    ],
    introductionFa:
      'برخلاف خمش که با تسلیم فولاد و خیز زیاد هشدار می‌دهد، گسیختگی برشی و پیچشی در بتن‌آرمه به‌صورت انفجاری و ترد با باز شدن ناگهانی ترک قطری ۴۵ درجه رخ می‌دهد. مهندس طراح با ترکیب آرماتور عرضی بسته (خاموت‌های با قلاب ۱۳۵ درجه)، آرماتور طولی پیچشی و محدود کردن تنش فشاری جان مانع این شکست ناگهانی می‌شود.',
    introductionEn:
      'Unlike ductile flexural yielding, shear and torsion failures develop suddenly along 45° diagonal cracks. Engineers prevent brittle collapse by limiting diagonal web compression, detailing closed 135°-hooked stirrups, and adding perimeter longitudinal torsion bars.',
    conceptualExplanationFa: [
      '۱) مکانیزم مقاومت برشی بتن ($V_c$): پیش از شکست، برش در تیر از چهار مسیر منتقل می‌شود: بتن فشرده ترک‌نخورده بالای ترک، قفل‌شدگی سنگدانه‌ها (Aggregate Interlock) در امتداد ترک ناهموار، اثر ریشه‌دوانی (Dowel Action) میلگردهای طولی و اثر قوس در تیرهای عمیق. ACI 318 سهم پایه را $V_c = 0.17\\lambda\\sqrt{f\'_c} b_w d$ تعریف می‌کند (در برش بحرانی فاصله $d$ از بر تکیه‌گاه).',
      '۲) مدل خرپای ریتر–مورچ و سقف خردشدگی جان: پس از ترک قطری، خاموت‌ها نقش عضو کششی قائم و بتن بین ترک‌ها نقش دستک فشاری مایل ۴۵ درجه را ایفا می‌کنند ($V_s = A_v f_{yt} d / s$). حتی با خاموت بسیار فشرده، اگر تنش دستک فشاری بتن از $V_{s,\\max} = 0.66\\sqrt{f\'_c} b_w d$ بگذرد، جان تیر خرد می‌شود و چاره‌ای جز بزرگ کردن ابعاد مقطع نیست.',
      '۳) پیچش تعادلی در برابر پیچش سازگاری: در تیر کناری حامل بالکن طره‌ای یک‌طرفه، پیچش برای ایستایی استاتیکی ضروری است (پیچش تعادلی — کاهش‌ناپذیر). اما در تیر کناری متصل به دال دوطرفه پیوسته، پس از ترک‌خوردگی پیچشی، سختی پیچشی تیر به شدت افت کرده و لنگر به دهانه دال بازتوزیع می‌شود (پیچش سازگاری — مجاز به کاهش تا $\\phi T_{cr}$). اگر $T_u \\le \\phi T_{th}$ باشد، می‌توان از پیچش صرف‌نظر کرد.',
      '۴) مدل لوله جدارنازک فضایی (ACI 318 §22.7): هسته مرکزی بتن زیر پیچش سهم کمی دارد و تنش برشی پیچشی در پوسته پیرامونی درون محور خاموت بسته ($A_{oh}, p_h, A_o = 0.85 A_{oh}$) گردش می‌کند. خاموت پیچشی باید بسته با قلاب ۱۳۵ درجه باشد ($A_t/s$ در هر شاخه بیرونی) و به صورت $(A_v + 2A_t)/s$ با خاموت برشی جمع شود؛ علاوه بر آن، مؤلفه افقی دستک‌های مایل نیازمند آرماتور طولی اضافی $A_\\ell$ در چهار وجه تیر است.',
    ],
    conceptualExplanationEn: [
      '1) Concrete Shear Mechanisms ($V_c$): Uncracked compression zone, rough-crack aggregate interlock, and longitudinal bar dowel action supply $V_c = 0.17\\lambda\\sqrt{f\'_c} b_w d$ at the critical section distance $d$ from the support face.',
      '2) Truss Model & Web Crushing Cap: Stirrups act as vertical ties bridging 45° concrete compression struts ($V_s = A_v f_{yt} d/s$). Capping $V_s \\le 0.66\\sqrt{f\'_c} b_w d$ prevents explosive diagonal web crushing.',
      '3) Equilibrium vs. Compatibility Torsion: Statically determinate cantilever spandrels carry irreducible equilibrium torsion; indeterminate edge beams redistribute compatibility torsion upon cracking and may be designed for $\\phi T_{cr}$ provided adjoining members absorb the redistributed moment.',
      '4) Thin-Walled Space Truss: Torsional shear flow circulates around the closed-stirrup centerline ($A_{oh}, p_h, A_o=0.85A_{oh}$), requiring combined closed stirrups $(A_v + 2A_t)/s$ with 135° hooks plus distributed longitudinal steel $A_\\ell$.',
    ],
    definitions: [
      {
        termFa: 'آستانه پیچش ($T_{th}$) و پیچش ترک‌خوردگی ($T_{cr}$)',
        termEn: 'Threshold ($T_{th}$) & Cracking ($T_{cr}$) Torsion',
        defFa: '$T_{th} = 0.083\\lambda\\sqrt{f\'_c}(A_{cp}^2/p_{cp})$ حدی است که زیر $\\phi T_{th}$ اثر پیچش ناچیز است؛ $T_{cr} = 4 T_{th}$ لنگر ترک‌خوردگی پیچشی است.',
        defEn: 'Below $\\phi T_{th}$, torsion may be neglected; $T_{cr}=4T_{th}$ is the cracking torque limiting compatibility torsion.',
      },
      {
        termFa: 'مساحت محصور خاموت بسته ($A_{oh}$) و محیط آن ($p_h$)',
        termEn: 'Enclosed Stirrup Area ($A_{oh}$) & Perimeter ($p_h$)',
        defFa: 'مساحت و محیط مستطیل گذرنده از محور مرکزی بیرونی‌ترین خاموت بسته؛ مساحت مؤثر لوله جدارنازک $A_o = 0.85 A_{oh}$ است.',
        defEn: 'Area and perimeter inside the centerline of the outermost closed stirrup; effective flow area $A_o = 0.85 A_{oh}$.',
      },
    ],
    formulas: [
      {
        nameFa: 'طراحی برش و آستانه پیچش (ACI 318-19 §22.5 & §22.7)',
        nameEn: 'Shear Capacity & Torsion Threshold',
        latex: 'V_c = 0.17\\lambda\\sqrt{f\'_c}\\,b_w d,\\quad V_s = \\frac{V_u}{\\phi} - V_c \\le 0.66\\sqrt{f\'_c}\\,b_w d,\\quad T_{th} = 0.083\\lambda\\sqrt{f\'_c}\\left(\\frac{A_{cp}^2}{p_{cp}}\\right)',
        symbolsFa: '$\\phi = 0.75$ برای برش و پیچش؛ $A_{cp} = b_w h$ و $p_{cp} = 2(b_w + h)$.',
        symbolsEn: '$\\phi = 0.75$ for shear/torsion; $A_{cp}=b_w h$, $p_{cp}=2(b_w+h)$.',
      },
      {
        nameFa: 'کنترل خردشدگی مقطع تحت اندرکنش برش–پیچش (مقطع توپر)',
        nameEn: 'Combined Shear–Torsion Web Crushing Check',
        latex: '\\sqrt{\\left(\\frac{V_u}{b_w d}\\right)^2 + \\left(\\frac{T_u\\,p_h}{1.7\\,A_{oh}^2}\\right)^2} \\le \\phi\\left(\\frac{V_c}{b_w d} + 0.66\\sqrt{f\'_c}\\right)',
        symbolsFa: 'اگر سمت چپ از سمت راست بزرگ‌تر باشد، افزایش خاموت بی‌فایده است و باید $b_w$ یا $h$ بزرگ‌تر شود.',
        symbolsEn: 'If LHS exceeds RHS, adding stirrups cannot prevent web crushing—enlarge $b_w$ or $h$.',
      },
      {
        nameFa: 'خاموت ترکیبی برش–پیچش و آرماتور طولی پیچشی ($\\theta = 45^\\circ$)',
        nameEn: 'Combined Stirrups & Longitudinal Torsion Steel',
        latex: '\\frac{A_t}{s} = \\frac{T_u}{2\\phi A_o f_{yt}},\\qquad \\frac{A_v + 2A_t}{s} = \\frac{V_s}{f_{yt} d} + 2\\frac{A_t}{s},\\qquad A_\\ell = \\frac{A_t}{s}\\,p_h\\left(\\frac{f_{yt}}{f_{y\\ell}}\\right)',
        symbolsFa: 'آرماتور طولی $A_\\ell$ باید در پیرامون مقطع با فاصله حداکثر $300\\;\\text{mm}$ و حداقل یک میلگرد در هر گوشه خاموت توزیع شود.',
        symbolsEn: 'Distribute $A_\\ell$ around the perimeter at $\\le 300\\;\\text{mm}$ spacing with at least one bar in each stirrup corner.',
      },
    ],
    units: [
      { quantityFa: 'آستانه و لنگر پیچشی $T_{th}, T_u$', quantityEn: 'Torques $T_{th}, T_u$', siUnit: 'kN·m', noteFa: 'در فرمول اندرکنش به $\\text{N}\\cdot\\text{mm}$ ($\\times 10^6$) تبدیل می‌شود', noteEn: 'Multiply by $10^6$ for $\\text{N}\\cdot\\text{mm}$' },
      { quantityFa: 'نسبت خاموت $(A_v+2A_t)/s$', quantityEn: 'Transverse Steel Ratio', siUnit: 'mm²/mm', noteFa: 'گام خاموت برابر $A_v / ((A_v+2A_t)/s)$ بوده و $\\le \\min(p_h/8, 300)$ در پیچش است', noteEn: 'In torsion, max stirrup spacing is capped at $\\min(p_h/8, 300\\;\\text{mm})$' },
    ],
    workedExample: {
      titleFa: 'طراحی کامل تیر تحت برش و پیچش تعادلی ترکیبی (آزمایشگاه ۱۲)',
      titleEn: 'Combined Shear & Equilibrium Torsion Design of a Spandrel Beam (Lab 12)',
      givenFa: 'تیر کناری $b_w = 350\\;\\text{mm}$، $h = 600\\;\\text{mm}$، $d = 535\\;\\text{mm}$ ($c_{oh} = 45\\;\\text{mm}$)، $f\'_c = 30\\;\\text{MPa}$، $f_{yt} = f_{y\\ell} = 400\\;\\text{MPa}$ تحت $V_u = 240\\;\\text{kN}$ و پیچش تعادلی $T_u = 38\\;\\text{kN}\\cdot\\text{m}$ است. مقطع و خاموت $\\varnothing 10$ را طراحی کنید.',
      givenEn: 'Spandrel beam $b_w=350\\;\\text{mm}, h=600\\;\\text{mm}, d=535\\;\\text{mm}$ ($c_{oh}=45\\;\\text{mm}$), $f\'_c=30\\;\\text{MPa}, f_y=400\\;\\text{MPa}$ carries $V_u=240\\;\\text{kN}$ and equilibrium $T_u=38\\;\\text{kN}\\cdot\\text{m}$. Design closed $\\varnothing 10$ stirrups and $A_\\ell$.',
      steps: [
        { fa: 'آستانه پیچش ($A_{cp} = 210{,}000\\;\\text{mm}^2$, $p_{cp} = 1900\\;\\text{mm}$):', en: 'Check torsion threshold:', latex: '\\phi T_{th} = 0.75(0.083\\sqrt{30})\\frac{210000^2}{1900}\\times 10^{-6} = 7.91\\;\\text{kN}\\cdot\\text{m} < 38\\;\\text{kN}\\cdot\\text{m}\\;(\\text{Torsion Required})' },
        { fa: 'هندسه لوله جدارنازک ($x_1 = 260, y_1 = 510\\;\\text{mm}$) و کنترل خردشدگی جان:', en: 'Space-truss geometry & web-crushing interaction:', latex: 'A_{oh} = 132{,}600\\;\\text{mm}^2,\\; p_h = 1540\\;\\text{mm},\\; A_o = 112{,}710\\;\\text{mm}^2 \\implies \\text{LHS} = 2.34\\;\\text{MPa} \\le \\text{RHS} = 3.41\\;\\text{MPa}\\;(\\text{OK})' },
        { fa: 'خاموت ترکیبی $(A_v + 2A_t)/s$ و گام طراحی خاموت دو‌شاخه $\\varnothing 10$ ($157.1\\;\\text{mm}^2$):', en: 'Combined stirrup ratio and design spacing for 2-leg $\\varnothing 10$:', latex: '\\frac{A_v}{s} = 0.680,\\; \\frac{A_t}{s} = 0.562 \\implies \\frac{A_v+2A_t}{s} = 1.804\\;\\text{mm}^2/\\text{mm} \\implies s = \\frac{157.1}{1.804} = 87\\;\\text{mm} \\to \\varnothing 10\\;@\\;85\\;\\text{mm}' },
        { fa: 'آرماتور طولی پیچشی $A_\\ell$ (توزیع در محیط مقطع):', en: 'Longitudinal torsion steel $A_\\ell$:', latex: 'A_\\ell = 0.562(1540)(1.0) = 865\\;\\text{mm}^2 \\;(\\ge A_{\\ell,\\min}=343\\;\\text{mm}^2)' },
      ],
      answerFa: 'مقطع در اندرکنش برش–پیچش ایمن است؛ خاموت بسته $\\varnothing 10$ با قلاب ۱۳۵ درجه به فاصله $85\\;\\text{mm}$ و $865\\;\\text{mm}^2$ آرماتور طولی اضافی پیرامونی (مثلاً ۲ ردیف میانی + افزودن به بالا و پایین) تأمین می‌شود.',
      answerEn: 'Section passes web crushing; provide closed 135°-hook $\\varnothing 10$ @ $85\\;\\text{mm}$ plus $865\\;\\text{mm}^2$ perimeter longitudinal steel.',
    },
    diagramType: 'conc_shear_truss',
    diagramCaptionFa: 'مکانیزم ترک قطری ۴۵ درجه، مدل خرپای ریتر–مورچ و لوله جدارنازک فضایی در اندرکنش برش و پیچش.',
    diagramCaptionEn: '45° diagonal tension cracking, Ritter–Mörsch truss, and thin-walled space truss under combined shear and torsion.',
    commonMistakesFa: [
      'کاهش دادن «پیچش تعادلی» (مانند بالکن یک‌طرفه) به $\\phi T_{cr}$! کاهش فقط برای «پیچش سازگاری» مجاز است؛ کاهش پیچش تعادلی باعث واژگونی سازه می‌شود.',
      'قرار دادن خاموت U-شکل باز در تیر دارای پیچش؛ پیچش در هر چهار وجه تنش برشی ایجاد می‌کند و فقط خاموت بسته با قلاب ۱۳۵ درجه کارآمد است.',
      'فراموش کردن سقف فاصله خاموت پیچشی $s_{\\max} = \\min(p_h/8,\\; 300\\;\\text{mm})$.',
    ],
    commonMistakesEn: [
      'Reducing equilibrium torsion (e.g., cantilever canopy) to $\\phi T_{cr}$—only compatibility torsion may redistribute.',
      'Using open U-stirrups for torsion; all four faces require closed 135°-hooked hoops.',
      'Forgetting the stricter torsional spacing cap $s_{\\max} = \\min(p_h/8,\\; 300\\;\\text{mm})$.',
    ],
    practicalNotesFa: [
      'در آزمایشگاه ۱۲ (پایین صفحه) می‌توانید بین پیچش تعادلی و سازگاری جابه‌جا شوید و اثر آن را روی خردشدگی جان، گام خاموت و $A_\\ell$ فوراً ببینید.',
    ],
    practicalNotesEn: [
      'Toggle equilibrium vs. compatibility torsion in Lab 12 below to see instant changes in web-crushing stress, stirrup spacing, and $A_\\ell$.',
    ],
    exercises: [
      {
        id: 'rc04_ex1',
        questionFa: 'چرا در مدل پیچش ACI 318، آرماتور طولی $A_\\ell$ علاوه بر خاموت بسته موردنیاز است؟',
        questionEn: 'Why does ACI 318 torsion design require longitudinal steel $A_\\ell$ in addition to closed stirrups?',
        solutionFa: 'زیرا ترک پیچشی به‌صورت مارپیچ ۴۵ درجه دور تیر می‌چرخد و دستک‌های فشاری مایل بتن علاوه بر مؤلفه عرضی (که خاموت مهار می‌کند)، یک مؤلفه کششی محوری در امتداد محور تیر ایجاد می‌کنند که باید توسط میلگردهای طولی پیرامونی $A_\\ell$ متعادل شود.',
        solutionEn: 'Diagonal 45° helical compression struts generate both transverse tension (resisted by closed stirrups) and axial elongation tension (resisted by perimeter longitudinal bars $A_\\ell$).',
      },
    ],
    summaryFa:
      'جلوگیری از شکست ترد برش و پیچش مستلزم کنترل خردشدگی جان، تفکیک پیچش تعادلی از سازگاری، اجرای خاموت بسته با قلاب ۱۳۵ درجه و تأمین آرماتور طولی پیرامونی $A_\\ell$ است.',
    summaryEn:
      'Preventing brittle shear–torsion failure relies on web-crushing checks, distinguishing equilibrium vs. compatibility torsion, closed 135° stirrups, and perimeter $A_\\ell$.',
    references: [
      'Wight, J. K. — Reinforced Concrete: Mechanics and Design (Ch. 6 & 7)',
      'ACI 318-19 Chapter 22.5 (One-Way Shear) & 22.7 (Torsion)',
      'مبحث نهم مقررات ملی ساختمان ایران — طراحی برشی و پیچشی',
    ],
    recommendedCalcId: 'concrete_lab',
    recommendedConcreteMode: 'rc_beam_shear',
    academicExt: {
      lastReviewedDate: '2026-12-03',
      standardDisclaimerFa:
        'تحلیل برش و پیچش در آزمایشگاه ۱۲ بر اساس ACI 318-19 با زاویه ترک $\\theta=45^\\circ$ (محافظه‌کارانه آموزشی) انجام می‌شود و جایگزین کنترل‌های کامل لرزه‌ای مبحث نهم نیست.',
      standardDisclaimerEn:
        'Lab 12 uses ACI 318-19 shear–torsion provisions with $\\theta=45^\\circ$ for educational use only.',
      interactiveSandboxType: 'concrete_rc_members_lab',
      interactiveSandboxDefaultTab: 'rc_shear_torsion_lab12',
      bibliographyIds: ['bib_wight_macgregor', 'bib_darwin_nilson', 'bib_nawy_rc', 'bib_aci_portal', 'bib_iran_inbr9'],
      physicalInterpretationFa:
        'در یک تیر تحت پیچش خالص، هسته مرکزی بتن عملاً بدون تنش می‌ماند؛ به همین دلیل مدل لوله جدارنازک فضایی حتی برای مقاطع توپر نیز رفتار واقعی پیچش پس از ترک‌خوردگی را با دقت بالایی شبیه‌سازی می‌کند.',
      physicalInterpretationEn:
        'After torsional cracking, the central core contributes little; shear flow concentrates in a thin outer concrete shell bridged by closed hoops and corner bars.',
      tieredExercises: [
        {
          id: 'rc04_q1',
          category: 'quiz',
          categoryFa: 'آزمون پیچش RC-04',
          categoryEn: 'RC-04 Torsion Quiz',
          questionFa: 'اگر در تیر کناری حامل یک بالکن طره‌ای بدون ستون بیرونی، $T_u > \\phi T_{cr}$ باشد، آیا می‌توان لنگر پیچشی طراحی را به $\\phi T_{cr}$ کاهش داد؟',
          questionEn: 'For a spandrel beam supporting a cantilevered balcony with $T_u > \\phi T_{cr}$, can design torsion be reduced to $\\phi T_{cr}$?',
          optionsFa: [
            'بله، در همه تیرها مجاز است',
            'خیر! این پیچش «تعادلی» است و کاهش آن باعث واژگونی بالکن می‌شود',
            'بله، به شرط حذف خاموت برشی',
            'فقط اگر $f\'_c > 40\\;\\text{MPa}$ باشد',
          ],
          optionsEn: [
            'Yes, reduction applies to all beams',
            'No! This is equilibrium torsion; reducing it causes balcony collapse',
            'Yes, if shear stirrups are omitted',
            'Only when $f\'_c > 40\\;\\text{MPa}$',
          ],
          correctIndex: 1,
          solutionFa: 'بالکن طره‌ای مسیر بار جایگزینی ندارد؛ پس پیچش آن تعادلی است و تیر باید تمام $T_u$ را تحمل کند.',
          solutionEn: 'A cantilever has no alternate load path; equilibrium torsion cannot be redistributed and must be designed for full $T_u$.',
        },
      ],
      qualityRubric: { depth25: 25, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 10, ux5: 5 },
    },
  },

  // ==========================================================================
  // 4. f5_serviceability — RC-05 (Lab 16, Promoted to Standalone Lesson!)
  // ==========================================================================
  f5_serviceability: {
    subtopicId: 'f5_serviceability',
    facultyId: 'fac05',
    code: 'RC-504',
    titleFa: 'کنترل بهره‌برداری در بتن‌آرمه: خیز آنی (برانسون در برابر بیشاف ACI 318-19)، خیز بلندمدت و عرض ترک',
    titleEn: 'RC Serviceability: Immediate Deflection (Branson vs. Bischoff Ie), Long-Term Creep & Crack Control',
    prerequisitesFa: [
      'مقطع تبدیل‌یافته، $M_{cr}$ و $I_{cr}$ (درس RC-501)',
      'خزش و جمع‌شدگی بتن سخت‌شده (مسیر الف: درس `f5_hardened_mech`)',
    ],
    prerequisitesEn: [
      'Transformed section, $M_{cr}$, and $I_{cr}$ (RC-501)',
      'Concrete creep and drying shrinkage (Track A: `f5_hardened_mech`)',
    ],
    learningObjectivesFa: [
      'محاسبه دقیق ممان اینرسی مؤثر $I_e$ با هر دو رابطه کلاسیک برانسون (ACI 318-14) و بیشاف (ACI 318-19) و درک دلیل جایگزینی آن در دال‌های کم‌آرماتور.',
      'محاسبه خیز آنی بار مرده ($\\Delta_D$)، بار زنده ($\\Delta_L$) و خیز بلندمدت ناشی از خزش و جمع‌شدگی با ضریب $\\lambda_\\Delta = \\xi / (1 + 50\\rho\')$.',
      'ارزیابی حدود مجاز خیز بهره‌برداری ($L/360$، $L/240$، $L/480$) برای محافظت از تیغه‌های معماری شکننده.',
      'کنترل عرض ترک خمشی با محدود کردن فاصله میلگردهای کششی ($s_{\\max}$) مطابق ACI 318-19 §24.3.2.',
    ],
    learningObjectivesEn: [
      'Compute effective moment of inertia $I_e$ using both Branson (ACI 318-14) and Bischoff (ACI 318-19) equations.',
      'Calculate immediate dead/live deflections ($\\Delta_D, \\Delta_L$) and time-dependent creep/shrinkage deflection via $\\lambda_\\Delta = \\xi/(1+50\\rho\')$.',
      'Check serviceability limits ($L/360$, $L/240$, $L/480$) protecting brittle nonstructural partitions.',
      'Control flexural crack widths indirectly via maximum tension bar spacing $s_{\\max}$ (ACI 318-19 §24.3.2).',
    ],
    introductionFa:
      'بسیاری از شکایت‌های بهره‌برداران در ساختمان‌های بتنی نه به خاطر کمبود مقاومت نهایی، بلکه به دلیل شکم‌دادن سقف‌ها، ترک‌خوردن دیوارهای تیغه‌ای و بازشدن ترک‌های کششی رخ می‌دهد. پس از ترک‌خوردگی، سختی خمشی تیر به‌طور ناگهانی افت می‌کند و طی ۵ سال، خزش و جمع‌شدگی بتن خیز اولیه را تا ۲ تا ۳ برابر بزرگ‌تر می‌سازد.',
    introductionEn:
      'Most real-world building complaints stem not from strength deficiency but from sagging floors, cracked partitions, and wide tension cracks. Post-cracking stiffness drops sharply, and multi-year creep/shrinkage can double or triple initial elastic deflections.',
    conceptualExplanationFa: [
      '۱) سختی مؤثر بین $I_g$ و $I_{cr}$ (برانسون در برابر بیشاف): در طول یک تیر واقعی، بخش‌هایی از دهانه ترک‌نخورده ($I_g$) و بخش‌هایی ترک‌خورده ($I_{cr}$) هستند و بتن سالم بین ترک‌ها نیز با اثر «سخت‌شدگی کششی (Tension Stiffening)» بخشی از کشش را می‌گیرد. برای دهه‌ها رابطه تجربی برانسون $(M_{cr}/M_a)^3 I_g + [1-(M_{cr}/M_a)^3] I_{cr}$ به‌کار می‌رفت؛ اما تحقیقات نشان داد در دال‌ها و تیرهای کم‌آرماتور ($I_g/I_{cr} > 3$) رابطه برانسون سختی را بیش‌برآورد و خیز را دست‌کم می‌گیرد. بنابراین ACI 318-19 رابطه بیشاف (Bischoff) را جایگزین کرد که با آستانه $\\frac{2}{3}M_{cr}$ افت سختی را دقیق‌تر و ایمن‌تر پیش‌بینی می‌کند.',
      '۲) خیز بلندمدت و معجزه آرماتور فشاری ($\\lambda_\\Delta$): بتن تحت تنش فشاری ماندگار ($D$ + بخش ماندگار $L$) به‌تدریج خزش می‌کند، در حالی که جمع‌شدگی یک‌طرفه تار کششی ترک‌خورده نیز انحنا را می‌افزاید. اگر آرماتور فشاری ($\\rho\' = A\'_s/(bd)$) وجود داشته باشد، بخشی از تنش فشاری بتن را در طول زمان به خود جذب کرده و خزش را مهار می‌کند: $\\lambda_\\Delta = \\xi / (1 + 50\\rho\')$ که در آن $\\xi = 2.0$ برای ۵ سال و بیشتر است.',
      '۳) کدام خیز با کدام حد مجاز مقایسه می‌شود؟ خیز آنی بار زنده ($\\Delta_L$) با $L/360$ کنترل می‌شود. اما برای دیوارهای تیغه‌ای که پس از بازکردن قالب ساخته می‌شوند، «خیز افزایشی پس از نصب تیغه» یعنی $\\Delta_{\\text{inc}} = \\Delta_{\\text{LT}} + \\Delta_L$ ملاک است که برای تیغه‌های شکننده به $L/480$ و برای اعضای غیرحساس به $L/240$ محدود می‌شود.',
      '۴) کنترل عرض ترک با توزیع میلگرد: به جای محاسبه مستقیم عرض ترک بسیار پراکنده، ACI 318-19 حداکثر فاصله مرکزبه‌مرکز میلگردهای نزدیک‌ترین لایه کششی به سطح را محدود می‌کند ($s_{\\max}$). استفاده از میلگردهای ریزتر با تعداد بیشتر (مثلاً $5\\varnothing 16$ به جای $2\\varnothing 25$) ترک‌ها را بسیار ریز و متعدد نگه می‌دارد.',
    ],
    conceptualExplanationEn: [
      '1) Branson vs. Bischoff (ACI 318-19) Effective Inertia: Between cracks, intact tension concrete stiffens the member. Classic Branson $I_e$ overestimates stiffness in lightly reinforced slabs ($I_g/I_{cr} > 3$), so ACI 318-19 adopted Bischoff’s rational equation starting at $\\frac{2}{3} M_{cr}$.',
      '2) Creep Deflection & Compression Steel: Sustained dead plus partial live load triggers creep and shrinkage curvature scaled by $\\lambda_\\Delta = \\xi / (1 + 50\\rho\')$ ($\\xi = 2.0$ at $\\ge 5$ years). Compression bars $\\rho\'$ dramatically restrain long-term sag.',
      '3) Deflection Limits: Immediate live deflection $\\Delta_L \\le L/360$, while post-construction incremental deflection ($\\Delta_{\\text{LT}} + \\Delta_L$) must satisfy $L/480$ (brittle partitions) or $L/240$ (non-sensitive floors).',
      '4) Crack Control via Bar Spacing: Distributing smaller bars at closer spacing ($s \\le s_{\\max}$) keeps surface cracks fine and aesthetically/durability acceptable.',
    ],
    definitions: [
      {
        termFa: 'ممان اینرسی مؤثر بیشاف ($I_{e,\\text{Bischoff}}$ — ACI 318-19)',
        termEn: 'Bischoff Effective Moment of Inertia (ACI 318-19)',
        defFa: 'فرمول مدرن ممان اینرسی مؤثر که برای دال‌ها و تیرهای کم‌آرماتور نیز بدون بیش‌برآورد سختی دقیق عمل می‌کند.',
        defEn: 'Modern ACI 318-19 $I_e$ formulation accurate across both beams and lightly reinforced slabs.',
      },
      {
        termFa: 'خیز افزایشی ($\\Delta_{\\text{inc}} = \\Delta_{\\text{LT}} + \\Delta_L$)',
        termEn: 'Incremental Post-Construction Deflection',
        defFa: 'بخشی از خیز که پس از اجرای نازک‌کاری و تیغه‌چینی رخ می‌دهد و عامل اصلی ترک‌خوردگی دیوارهای غیرسازه‌ای است.',
        defEn: 'Portion of total deflection occurring after nonstructural partitions are installed, checked against $L/480$ or $L/240$.',
      },
    ],
    formulas: [
      {
        nameFa: 'مقایسه $I_e$ برانسون (قدیم) و بیشاف (ACI 318-19 §24.2.3.5)',
        nameEn: 'Branson vs. Bischoff (ACI 318-19) Effective Inertia $I_e$',
        latex: 'I_{e,\\text{Bischoff}} = \\frac{I_{cr}}{1 - \\left(\\dfrac{\\frac{2}{3} M_{cr}}{M_a}\\right)^2\\left(1 - \\dfrac{I_{cr}}{I_g}\\right)} \\le I_g, \\qquad I_{e,\\text{Branson}} = \\left(\\frac{M_{cr}}{M_a}\\right)^3 I_g + \\left[1 - \\left(\\frac{M_{cr}}{M_a}\\right)^3\\right] I_{cr}',
        symbolsFa: 'در فرمول بیشاف، برای $M_a \\le \\frac{2}{3}M_{cr}$ مقدار $I_e = I_g$ است (لحاظ اثر تنش‌های جمع‌شدگی مهارشده که لنگر ترک واقعی را پایین می‌آورند).',
        symbolsEn: 'Bischoff triggers cracking at $\\frac{2}{3} M_{cr}$ to account for restrained shrinkage tensile stresses.',
      },
      {
        nameFa: 'ضریب خیز بلندمدت و سقف فاصله میلگرد کنترل ترک (ACI 318-19)',
        nameEn: 'Long-Term Multiplier & Crack-Control Bar Spacing',
        latex: '\\lambda_\\Delta = \\frac{\\xi}{1 + 50\\rho\'},\\qquad s_{\\max} = \\min\\left(380\\left(\\frac{280}{f_s}\\right) - 2.5 c_c,\\; 300\\left(\\frac{280}{f_s}\\right)\\right)',
        symbolsFa: '$\\xi = 2.0$ ($\\ge 5\\;\\text{yr}$)، $1.4$ ($12\\;\\text{mo}$)، $1.2$ ($6\\;\\text{mo}$)، $1.0$ ($3\\;\\text{mo}$)؛ $f_s \\approx \\frac{2}{3} f_y$؛ $c_c$: پوشش خالص بتن.',
        symbolsEn: '$\\xi=2.0$ ($\\ge 5\\;\\text{yr}$); $f_s \\approx \\frac{2}{3} f_y$; $c_c$: clear cover to extreme tension steel.',
      },
    ],
    units: [
      { quantityFa: 'خیز $\\Delta_D, \\Delta_L, \\Delta_{\\text{inc}}$', quantityEn: 'Deflections', siUnit: 'mm', noteFa: 'در تیر ساده بار گسترده: $\\Delta = \\frac{5 M L^2}{48 E_c I_e}$', noteEn: 'Simply supported UDL: $\\Delta = 5 M L^2 / (48 E_c I_e)$' },
      { quantityFa: 'فاصله مجاز میلگرد $s_{\\max}$', quantityEn: 'Max Bar Spacing $s_{\\max}$', siUnit: 'mm', noteFa: 'برای $f_y=400\\;\\text{MPa}$ ($f_s=267$) و $c_c=40\\;\\text{mm}$ برابر $299\\;\\text{mm}$', noteEn: 'Approx. $299\\;\\text{mm}$ for Grade 400 with $40\\;\\text{mm}$ cover' },
    ],
    workedExample: {
      titleFa: 'محاسبه خیز آنی (بیشاف)، خیز ۵ساله و کنترل ترک یک تیر دهانه ۶.۵ متری (آزمایشگاه ۱۶)',
      titleEn: 'Bischoff Immediate Deflection, 5-Year Creep & Crack Control for a 6.5 m Beam (Lab 16)',
      givenFa: 'تیر دوسرساده با دهانه $L=6.5\\;\\text{m}$، $b=300\\;\\text{mm}$، $h=550\\;\\text{mm}$، $d=490\\;\\text{mm}$، $A_s = 1570\\;\\text{mm}^2$، $A\'_s = 628\\;\\text{mm}^2$، $f\'_c=30\\;\\text{MPa}$، $f_y=400\\;\\text{MPa}$، $M_D = 85\\;\\text{kN}\\cdot\\text{m}$، $M_L = 50\\;\\text{kN}\\cdot\\text{m}$ (۲۵٪ بار زنده ماندگار)، $c_c = 40\\;\\text{mm}$. خیزها و $s_{\\max}$ را کنترل کنید.',
      givenEn: 'Simply supported $L=6.5\\;\\text{m}$ beam ($300\\times 550\\;\\text{mm}$, $d=490\\;\\text{mm}$, $A_s=1570$, $A\'_s=628\\;\\text{mm}^2$, $f\'_c=30\\;\\text{MPa}$) under $M_D=85, M_L=50\\;\\text{kN}\\cdot\\text{m}$ (25% live sustained). Check deflections and $s_{\\max}$.',
      steps: [
        { fa: 'خواص مقطع و مقایسه $I_e$ برانسون با بیشاف در $M_a = 135\\;\\text{kN}\\cdot\\text{m}$:', en: 'Section properties and Branson vs. Bischoff $I_e$ at $M_a=135\\;\\text{kN}\\cdot\\text{m}$:', latex: 'I_g = 4.16\\times 10^9,\\; I_{cr} = 1.75\\times 10^9\\;\\text{mm}^4,\\; M_{cr} = 51.4\\;\\text{kN}\\cdot\\text{m} \\implies I_{e,\\text{Bischoff}} = 1.85\\times 10^9 < I_{e,\\text{Branson}} = 1.88\\times 10^9\\;\\text{mm}^4' },
        { fa: 'خیز آنی مرده و زنده (با $I_e$ بیشاف):', en: 'Immediate dead and live deflections:', latex: '\\Delta_D = 7.2\\;\\text{mm},\\qquad \\Delta_L = 12.5 - 7.2 = 5.3\\;\\text{mm} \\le \\frac{L}{360} = 18.1\\;\\text{mm}\\;(\\text{OK})' },
        { fa: 'ضریب بلندمدت ۵ساله ($\\rho\' = 628/(300\\times 490) = 0.00427$) و خیز افزایشی:', en: '5-year creep multiplier and incremental deflection:', latex: '\\lambda_\\Delta = \\frac{2.0}{1 + 50(0.00427)} = 1.65 \\implies \\Delta_{\\text{LT}} = 1.65(7.2 + 0.25\\times 5.3) = 14.1\\;\\text{mm},\\quad \\Delta_{\\text{inc}} = 19.4\\;\\text{mm} \\le \\frac{L}{240} = 27.1\\;\\text{mm}' },
        { fa: 'کنترل فاصله میلگرد برای عرض ترک ($f_s = 266.7\\;\\text{MPa}$):', en: 'Crack-control bar spacing limit:', latex: 's_{\\max} = \\min\\left(380\\frac{280}{266.7} - 2.5(40),\\; 300\\frac{280}{266.7}\\right) = 299\\;\\text{mm}' },
      ],
      answerFa: 'خیز زنده ($5.3 \\le 18.1\\;\\text{mm}$) و خیز افزایشی عادی ($19.4 \\le 27.1\\;\\text{mm}$) مجازند، اما برای تیغه شکننده ($L/480 = 13.5\\;\\text{mm}$) خیز افزایشی بیش‌ازحد است و باید ارتفاع $h$ یا $A\'_s$ افزایش یابد.',
      answerEn: 'Live deflection ($5.3 \\le 18.1\\;\\text{mm}$) and $L/240$ ($19.4 \\le 27.1\\;\\text{mm}$) pass, but brittle partition limit $L/480=13.5\\;\\text{mm}$ requires deeper $h$ or more $A\'_s$.',
    },
    diagramType: 'conc_serviceability_deflection',
    diagramCaptionFa: 'مقایسه افت سختی مؤثر برانسون و بیشاف (ACI 318-19) پس از ترک‌خوردگی و اثر آرماتور فشاری $\\rho\'$ بر مهار خیز ۵ساله.',
    diagramCaptionEn: 'Branson vs. Bischoff (ACI 318-19) post-cracking stiffness curve and compression steel restraint of 5-year creep deflection.',
    commonMistakesFa: [
      'استفاده از بارهای ضریب‌دار ($1.2D+1.6L$) در محاسبه خیز به جای بارهای بهره‌برداری بدون ضریب ($D, L$).',
      'تخمین خیز بلندمدت فقط بر پایه خیز آنی کل ($D+L$) به جای بار ماندگار ($D + \\alpha L$) یا فراموش کردن تأثیر مثبت $A\'_s$.',
    ],
    commonMistakesEn: [
      'Using factored ULS moments ($1.2D+1.6L$) instead of unfactored service moments for deflection calculations.',
      'Applying $\\lambda_\\Delta$ to full live load instead of the sustained load portion, or neglecting compression steel $\\rho\'$.',
    ],
    practicalNotesFa: [
      'در آزمایشگاه ۱۶ (زیر همین درس) ببینید چگونه با دو برابر کردن $A\'_s$ یا تغییر شرایط تکیه‌گاهی از دوسرساده به پیوسته، خیز ۵ساله به نصف کاهش می‌یابد!',
    ],
    practicalNotesEn: [
      'Experiment in Lab 16 below to observe how adding compression bars $A\'_s$ or end continuity slashes 5-year creep deflection.',
    ],
    exercises: [
      {
        id: 'rc05_ex1',
        questionFa: 'چرا در فرمول بیشاف (ACI 318-19)، افت سختی از $\\frac{2}{3} M_{cr}$ آغاز می‌شود نه از $M_{cr}$ کامل؟',
        questionEn: 'Why does the ACI 318-19 Bischoff $I_e$ equation trigger stiffness reduction at $\\frac{2}{3} M_{cr}$ instead of $1.0 M_{cr}$?',
        solutionFa: 'جمع‌شدگی مهارشده بتن توسط میلگردها و تکیه‌گاه‌ها پیش از بارگذاری نیز تنش کششی پسماند ایجاد می‌کند که لنگر ترک‌خوردگی واقعی تیر در کارگاه را به حدود دو‌سوم $M_{cr}$ تئوری کاهش می‌دهد.',
        solutionEn: 'Restrained shrinkage induces pre-existing tensile stresses in concrete, reducing the true field cracking moment to roughly $\\frac{2}{3} M_{cr}$.',
      },
    ],
    summaryFa:
      'کنترل بهره‌برداری شامل محاسبه $I_e$ (بیشاف ACI 318-19)، اعمال ضریب خزش ۵ساله $\\lambda_\\Delta$ و محدود کردن فاصله میلگردها $s_{\\max}$ از شکم‌دادگی سقف‌ها و ترک‌خوردگی تیغه‌های ساختمانی پیشگیری می‌کند.',
    summaryEn:
      'Bischoff $I_e$, 5-year creep amplification $\\lambda_\\Delta$, and bar-spacing crack control keep RC floors stiff, durable, and damage-free in service.',
    references: [
      'Wight, J. K. — Reinforced Concrete: Mechanics and Design (Ch. 9: Serviceability)',
      'ACI 318-19 Chapter 24 (Serviceability Requirements); Bischoff, P. H. (ACI Structural Journal)',
      'مبحث نهم مقررات ملی ساختمان ایران — ضوابط بهره‌برداری (تغییرشکل و ترک‌خوردگی)',
    ],
    recommendedCalcId: 'concrete_lab',
    recommendedConcreteMode: 'rc_anchorage_service',
    academicExt: {
      lastReviewedDate: '2026-12-03',
      standardDisclaimerFa:
        'تحلیل خیز در آزمایشگاه ۱۶ هر دو مدل برانسون و بیشاف (ACI 318-19) را نمایش می‌دهد؛ برای دال‌های دوطرفه و تیرهای با ترک‌خوردگی گسترده تحلیل المان محدود غیرخطی توصیه می‌شود.',
      standardDisclaimerEn:
        'Lab 16 displays both Branson and Bischoff (ACI 318-19) $I_e$ models for educational comparison; complex two-way slabs warrant cracked FEM verification.',
      interactiveSandboxType: 'concrete_rc_members_lab',
      interactiveSandboxDefaultTab: 'rc_serviceability_lab16',
      bibliographyIds: ['bib_nawy_rc', 'bib_darwin_nilson', 'bib_wight_macgregor', 'bib_aci_portal', 'bib_fib_portal', 'bib_iran_inbr9'],
      physicalInterpretationFa:
        'وقتی ارتفاع تیر را فقط ۱۵٪ بیشتر می‌کنید، ممان اینرسی $I_g \\propto h^3$ حدود ۵۲٪ جهش می‌کند! بنابراین کارآمدترین راه درمان خیز زیاد، افزایش ضخامت مقطع و سپس افزودن آرماتور فشاری است.',
      physicalInterpretationEn:
        'Because $I_g$ scales with $h^3$, a 15% depth increase boosts stiffness by ~52%, making section depth far more effective than adding tension rebar for deflection control.',
      tieredExercises: [
        {
          id: 'rc05_q1',
          category: 'quiz',
          categoryFa: 'آزمون بهره‌برداری RC-05',
          categoryEn: 'RC-05 Serviceability Quiz',
          questionFa: 'کدام اقدام بیشترین اثر را در کاهش ضریب خیز بلندمدت $\\lambda_\\Delta = \\xi / (1 + 50\\rho\')$ دارد؟',
          questionEn: 'Which measure directly reduces the long-term creep multiplier $\\lambda_\\Delta = \\xi / (1 + 50\\rho\')$?',
          optionsFa: [
            'کاهش پوشش بتنی میلگرد کششی',
            'افزودن آرماتور فشاری ($\\rho\' = A\'_s / bd$) در ناحیه فشاری مقطع',
            'استفاده از میلگرد با قطر بزرگ‌تر و فاصله بیشتر',
            'حذف خاموت‌های میانه دهانه',
          ],
          optionsEn: [
            'Reducing clear cover over tension bars',
            'Adding compression reinforcement ($\\rho\' = A\'_s / bd$) in the compression zone',
            'Using fewer, larger-diameter tension bars',
            'Removing midspan stirrups',
          ],
          correctIndex: 1,
          solutionFa: 'میلگرد فشاری $\\rho\'$ در مخرج کسر $(1 + 50\\rho\')$ ظاهر می‌شود و با جذب تنش فشاری از بتن خزش‌کننده، خیز بلندمدت را مهار می‌کند.',
          solutionEn: 'Compression steel $\\rho\'$ appears in the denominator $(1 + 50\\rho\')$, shedding compressive stress off creeping concrete over time.',
        },
      ],
      qualityRubric: { depth25: 25, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 10, ux5: 5 },
    },
  },

  // ==========================================================================
  // 5. f5_anchorage — RC-06 & RC-13 (Lab 15)
  // ==========================================================================
  f5_anchorage: {
    subtopicId: 'f5_anchorage',
    facultyId: 'fac05',
    code: 'RC-505',
    titleFa: 'طول مهاری، قلاب استاندارد، قطع و وصله میلگرد و جزئیات اجرایی (پوشش، فاصله آزاد، پله و مخزن)',
    titleEn: 'Development Length, Standard Hooks, Cutoff/Splices & RC Detailing (Cover, Spacing, Stairs & Tanks)',
    prerequisitesFa: [
      'رفتار پیوستگی بتن و میلگرد آجدار (درس RC-501)',
      'طراحی خمشی تیرها و دال‌ها (درس RC-502)',
    ],
    prerequisitesEn: [
      'Steel–concrete bond mechanics (RC-501)',
      'RC beam and slab flexural design (RC-502)',
    ],
    learningObjectivesFa: [
      'محاسبه طول مهاری کششی مستقیم ($\\ell_d$)، طول مهاری فشاری ($\\ell_{dc}$) و طول مهاری قلاب استاندارد ۹۰°/۱۸۰° ($\\ell_{dh}$) بر اساس ACI 318-19.',
      'تعیین طول وصله پوششی کششی رده A ($1.0\\ell_d$) و رده B ($1.3\\ell_d$)، نقاط قطع میلگرد (Cutoff) و تشخیص الزام کوپلر مکانیکی ($d_b \\ge 36\\;\\text{mm}$).',
      'کنترل ضوابط اجرایی RC-13 شامل حداقل فاصله آزاد میلگردها ($\\max(d_b, 25\\;\\text{mm}, \\frac{4}{3}d_{\\text{agg}})$) و پوشش بتنی بر حسب شرایط محیطی.',
      'آشنایی با اصول آرماتورگذاری پله‌های بتنی (جزئیات گره کششی بازشونده در پاگرد) و مخازن آب بتنی (ACI 350 و کنترل آب‌بندی).',
    ],
    learningObjectivesEn: [
      'Compute straight tension ($\\ell_d$), compression ($\\ell_{dc}$), and standard 90°/180° hook ($\\ell_{dh}$) development lengths per ACI 318-19.',
      'Specify Class A/B tension lap splices, bar cutoff extensions, and mechanical coupler triggers ($d_b \\ge 36\\;\\text{mm}$).',
      'Audit RC-13 constructability: minimum clear bar spacing vs. $d_{\\text{agg}}$ and exposure-driven concrete cover.',
      'Apply specialized detailing rules for RC stairs (avoiding straightening thrust at re-entrant corners) and liquid-retaining tanks (ACI 350).',
    ],
    introductionFa:
      'بیش از نیمی از خرابی‌های موضعی سازه‌های بتنی در زلزله و بهره‌برداری ناشی از ضعف «جزئیات اجرایی» است: طول مهاری کوتاه، وصله در ناحیه لنگر حداکثر، تراکم میلگردی که مانع عبور سنگدانه می‌شود، یا چرخش غلط میلگرد در گره پاگرد پله. این درس بخش‌های حیاتی RC-06 (مهاری و وصله) و RC-13 (جزئیات اجرایی، ACI 315 و مخازن ACI 350) را با آزمایشگاه ۱۵ ترکیب می‌کند.',
    introductionEn:
      'Over half of local RC failures originate in detailing errors—short anchorage, poorly placed lap splices, bar congestion blocking coarse aggregate, or detailing re-entrant stair corners incorrectly. This lesson unites RC-06 (bond, hooks, splices) and RC-13 (ACI 315/350 constructible detailing) with Virtual Lab 15.',
    conceptualExplanationFa: [
      '۱) فیزیک گسیختگی پیوستگی (Pullout در برابر Splitting): هنگام کشیدن میلگرد، آج‌ها نیروی گوه مایل به بتن اطراف وارد می‌کنند. اگر پوشش بتنی یا فاصله بین میلگردها کم باشد، بتن در امتداد صفحه میلگردها شکافته می‌شود (Splitting Failure) پیش از آنکه میلگرد به $f_y$ برسد! به همین دلیل عامل محصورشدگی $(c_b + K_{tr})/d_b \\le 2.5$ در مخرج $\\ell_d$ قرار دارد. همچنین میلگرد فوقانی (بالای $>300\\;\\text{mm}$ بتن تازه) به علت آب‌انداختگی زیر آن، ضریب جریمه $\\psi_t = 1.3$ می‌گیرد.',
      '۲) قلاب استاندارد ($\\ell_{dh}$) و قطع میلگرد: وقتی عرض ستون خارجی کمتر از $\\ell_d$ مستقیم تیر است، انتهای میلگرد با قلاب ۹۰ درجه استاندارد (با امتداد آزاد $12 d_b$) در هسته محصور ستون مهار می‌شود تا طول مهاری از $\\ell_d$ به $\\ell_{dh}$ کاهش یابد. در نقاط قطع میلگرد (Cutoff)، به علت شیب ترک‌های برشی، میلگرد باید حداقل به اندازه $\\max(d, 12 d_b)$ فراتر از نقطه قطع تئوری امتداد یابد.',
      '۳) وصله پوششی رده B و کوپلر مکانیکی: در اکثر شرایط اجرایی (وقتی بیش از ۵۰٪ میلگردها در یک مقطع وصله شوند یا آرماتور موجود کمتر از ۲ برابر لازم باشد)، وصله کششی «رده B» با طول $1.3\\ell_d$ الزامی است. برای میلگردهای ضخیم ($d_b \\ge 36\\;\\text{mm}$)، وصله پوششی ممنوع و کوپلر مکانیکی یا جوش فورجینگ الزامی است.',
      '۴) جزئیات اجرایی RC-13 (فاصله آزاد، پوشش، پله و مخزن): فاصله آزاد بین میلگردها باید حداقل $\\max(d_b,\\; 25\\;\\text{mm},\\; \\frac{4}{3}d_{\\text{agg}})$ باشد تا بتن بدون کرموشدگی عبور کند. در «گره بازشونده پله» (تلاقی رمپ با پاگرد)، میلگردهای کششی تحتانی هرگز نباید یکسره خم شوند (چون نیروی برآیند آن‌ها پوشش بتنی گوشه داخلی را می‌تراشد و جدا می‌کند!) بلکه باید از هم عبور کرده و در ناحیه فشاری مهار شوند. در «مخازن آب (ACI 350)»، ضریب دوام محیطی $S_d$ و محدودیت سخت‌گیرانه‌تر تنش سرویس فولاد و پوشش $50\\;\\text{mm}$ برای آب‌بندی اعمال می‌شود.',
    ],
    conceptualExplanationEn: [
      '1) Splitting vs. Pullout Bond Failure: Deformed lugs exert radial wedging pressure; tight cover or close bar spacing triggers longitudinal concrete splitting before steel yields. Top bars cast over $>300\\;\\text{mm}$ fresh concrete suffer bleed-water voids requiring $\\psi_t = 1.3$.',
      '2) Standard Hooks ($\\ell_{dh}$) & Bar Cutoffs: When exterior column width is too narrow for straight $\\ell_d$, a 90° hook ($12 d_b$ tail extension) reduces anchorage length to $\\ell_{dh}$. Cut-off bars must extend at least $\\max(d, 12 d_b)$ beyond theoretical zero-need points to account for diagonal shear cracking.',
      '3) Class B Splices & Mechanical Couplers: Most tension splices require Class B ($1.3\\ell_d$); bars $\\ge 36\\;\\text{mm}$ forbid lap splices and require mechanical couplers.',
      '4) RC-13 Detailing (Spacing, Stairs & ACI 350 Tanks): Clear spacing $\\ge \\max(d_b, 25\\;\\text{mm}, \\frac{4}{3}d_{\\text{agg}})$ prevents honeycombing. At re-entrant stair landing corners, continuous bent tension bars create outward thrust that spalls cover—bars must cross into compression zones! Liquid tanks (ACI 350) enforce environmental durability factors, tighter crack spacing, and waterstops.',
    ],
    definitions: [
      {
        termFa: 'طول مهاری قلاب استاندارد ۹۰° ($\\ell_{dh}$)',
        termEn: 'Standard 90° Hook Development Length ($\\ell_{dh}$)',
        defFa: 'فاصله از مقطع بحرانی تا پشت خم بیرونی قلاب، با حداقل $\\max(8 d_b,\\; 150\\;\\text{mm})$ و امتداد مستقیم انتهای قلاب برابر $12 d_b$.',
        defEn: 'Distance from critical section to outside end of hook, $\\ge \\max(8d_b, 150\\;\\text{mm})$ with $12d_b$ straight tail.',
      },
      {
        termFa: 'جزئیات گوشه بازشونده (Opening Corner Detailing — پله و دیوار مخزن)',
        termEn: 'Opening / Re-Entrant Corner Detailing',
        defFa: 'قطع و عبور میلگردهای کششی به داخل ناحیه فشاری در گوشه‌های بازشونده برای جلوگیری از برون‌زدگی (Spalling) پوشش بتنی.',
        defEn: 'Crossing tension bars into the compression zone at re-entrant corners to prevent outward thrust from spalling the inner cover.',
      },
    ],
    formulas: [
      {
        nameFa: 'طول مهاری کششی مستقیم و قلاب استاندارد (ACI 318-19 §25.4)',
        nameEn: 'Straight Tension ($\\ell_d$) & Standard Hook ($\\ell_{dh}$) Lengths',
        latex: '\\ell_d = \\frac{f_y\\,\\psi_t\\,\\psi_e\\,\\psi_s}{1.1\\,\\lambda\\sqrt{f\'_c}\\left(\\dfrac{c_b+K_{tr}}{d_b}\\right)} d_b \\ge 300\\;\\text{mm}, \\qquad \\ell_{dh} = \\frac{0.24 f_y \\psi_e}{\\lambda\\sqrt{f\'_c}} d_b \\ge \\max(8d_b,\\; 150\\;\\text{mm})',
        symbolsFa: 'سقف $(c_b+K_{tr})/d_b \\le 2.5$؛ $\\psi_t \\psi_e \\le 1.7$؛ وصله کششی رده B برابر $1.3\\ell_d$.',
        symbolsEn: 'Confinement capped at $2.5$; $\\psi_t\\psi_e \\le 1.7$; Class B lap $= 1.3\\ell_d$.',
      },
      {
        nameFa: 'حداقل فاصله آزاد میلگردها برای بتن‌ریزی سالم (RC-13)',
        nameEn: 'Minimum Clear Bar Spacing (ACI 318-19 §25.2.1)',
        latex: 's_{\\text{clear},\\min} = \\max\\left(d_b,\\; 25\\;\\text{mm},\\; \\frac{4}{3} d_{\\text{agg}}\\right)',
        symbolsFa: '$d_{\\text{agg}}$: حداکثر اندازه اسمی سنگدانه درشت (مثلاً $19\\;\\text{mm} \\implies \\frac{4}{3}d_{\\text{agg}} = 25.3\\;\\text{mm}$).',
        symbolsEn: '$d_{\\text{agg}}$: nominal maximum coarse aggregate size.',
      },
    ],
    units: [
      { quantityFa: 'طول مهاری $\\ell_d, \\ell_{dh}, \\ell_{dc}$', quantityEn: 'Development Lengths', siUnit: 'mm', noteFa: 'حداقل مطلق: $\\ell_d \\ge 300\\;\\text{mm}$، $\\ell_{dc} \\ge 200\\;\\text{mm}$، $\\ell_{dh} \\ge 150\\;\\text{mm}$', noteEn: 'Floors: $\\ell_d \\ge 300$, $\\ell_{dc} \\ge 200$, $\\ell_{dh} \\ge 150\\;\\text{mm}$' },
      { quantityFa: 'پوشش خالص بتنی $c_c$', quantityEn: 'Clear Concrete Cover', siUnit: 'mm', noteFa: 'تیر/ستون داخلی: $40\\;\\text{mm}$؛ بیرونی: $50\\;\\text{mm}$؛ در تماس خاک: $75\\;\\text{mm}$', noteEn: 'Interior beam/col: $40$; exterior: $50$; earth-cast: $75\\;\\text{mm}$' },
    ],
    workedExample: {
      titleFa: 'طراحی طول مهاری، قلاب ۹۰°، وصله رده B و کنترل تراکم ۴ میلگرد ۲۰ در تیر ۳۰۰ میلی‌متری (آزمایشگاه ۱۵)',
      titleEn: 'Development Length, 90° Hook, Class B Lap & Bar Spacing Audit (Lab 15)',
      givenFa: 'تیر داخلی $b_w = 300\\;\\text{mm}$ با پوشش $40\\;\\text{mm}$، خاموت $\\varnothing 10$، $d_{\\text{agg}} = 19\\;\\text{mm}$، $f\'_c = 30\\;\\text{MPa}$ و $f_y = 400\\;\\text{MPa}$ دارای ۴ میلگرد فوقانی $\\varnothing 20$ ($\\psi_t=1.3$، عامل محصورشدگی $2.0$) است. $\\ell_d$، وصله رده B، قلاب $\\ell_{dh}$ و فاصله آزاد را کنترل کنید.',
      givenEn: 'Interior $300\\;\\text{mm}$ beam ($40\\;\\text{mm}$ cover, $\\varnothing 10$ stirrup, $d_{\\text{agg}}=19\\;\\text{mm}$, $f\'_c=30, f_y=400\\;\\text{MPa}$) has 4 top $\\varnothing 20$ bars ($\\psi_t=1.3$, confinement $2.0$). Check $\\ell_d$, Class B lap, $\\ell_{dh}$, and clear spacing.',
      steps: [
        { fa: 'طول مهاری کششی مستقیم میلگرد فوقانی و وصله رده B:', en: 'Top-bar tension development length and Class B lap:', latex: '\\ell_d = \\frac{400(1.3)(1)(1)}{1.1\\sqrt{30}(2.0)}(20) = 863\\;\\text{mm}\\;(43.2\\,d_b),\\qquad \\ell_{\\text{lap},B} = 1.3(863) = 1122\\;\\text{mm}' },
        { fa: 'طول مهاری قلاب ۹۰ درجه در تکیه‌گاه کناری (با امتداد آزاد $12 d_b = 240\\;\\text{mm}$):', en: 'Standard 90° hook development length:', latex: '\\ell_{dh} = \\frac{0.24(400)(1.0)}{\\sqrt{30}}(20) = 351\\;\\text{mm} \\ge \\max(160, 150)\\;\\text{mm}' },
        { fa: 'کنترل فاصله آزاد در یک ردیف برای ۴ میلگرد $\\varnothing 20$:', en: 'Clear spacing check for 4 bars in one layer:', latex: 's_{\\text{clear}} = \\frac{300 - 2(40) - 2(10) - 4(20)}{3} = 40.0\\;\\text{mm} \\ge s_{\\min} = \\max(20, 25, 25.3) = 25.3\\;\\text{mm}\\;(\\text{OK})' },
      ],
      answerFa: 'طول مهاری فوقانی $865\\;\\text{mm}$، وصله رده B برابر $1125\\;\\text{mm}$، قلاب استاندارد $355\\;\\text{mm}$ (بسیار مناسب برای ستون $450\\;\\text{mm}$) و فاصله آزاد $40\\;\\text{mm}$ کاملاً قابل اجراست.',
      answerEn: 'Use $\\ell_d = 865\\;\\text{mm}$, Class B lap $1125\\;\\text{mm}$, 90° hook $\\ell_{dh}=355\\;\\text{mm}$; clear spacing $40\\;\\text{mm} \\ge 25.3\\;\\text{mm}$ passes cleanly.',
    },
    diagramType: 'conc_anchorage_lap',
    diagramCaptionFa: 'مکانیزم انتقال تنش پیوستگی در طول مهاری $\\ell_d$، قلاب ۹۰ درجه استاندارد و وصله پوششی رده B ($1.3\\ell_d$).',
    diagramCaptionEn: 'Bond force transfer along straight development $\\ell_d$, standard 90° hooks, and Class B lap splices ($1.3\\ell_d$).',
    commonMistakesFa: [
      'خم کردن یکسره میلگرد تحتانی رمپ پله به داخل پاگرد در گوشه داخلی بازشونده که باعث ترکیدن و کنده شدن پوشش بتنی زیر پاگرد می‌شود.',
      'قرار دادن وصله پوششی میلگردهای کششی دقیقاً در محل لنگر حداکثر (میانه دهانه پایین یا تکیه‌گاه بالا) یا وصله پوششی میلگردهای $\\varnothing 36$.',
    ],
    commonMistakesEn: [
      'Bending bottom stair flight bars continuously around a re-entrant landing corner—outward resultant thrust spalls the cover!',
      'Placing tension lap splices at maximum-moment zones or lap-splicing bars $\\ge 36\\;\\text{mm}$.',
    ],
    practicalNotesFa: [
      'در آزمایشگاه ۱۵ (پایین صفحه) می‌توانید تعداد میلگرد در عرض تیر، قطر سنگدانه و شرایط محیطی را تغییر دهید تا هشدار تراکم میلگرد و کمبود پوشش را زنده ببینید.',
    ],
    practicalNotesEn: [
      'Test bar count, beam width, and exposure conditions in Lab 15 below to catch bar congestion and cover violations before drawings go to site.',
    ],
    exercises: [
      {
        id: 'rc06_ex1',
        questionFa: 'چرا در تیرهای عمیق، میلگردهای فوقانی به طول مهاری ۳۰٪ بیشتر ($\\psi_t = 1.3$) نسبت به میلگردهای تحتانی نیاز دارند؟',
        questionEn: 'Why do top horizontal bars require 30% longer development length ($\\psi_t = 1.3$) than bottom bars?',
        solutionFa: 'هنگام تراکم و نشست پلاستیک بتن تازه، آب‌انداختگی و حباب‌های هوا زیر سطح پایینی میلگردهای فوقانی (که بیش از $300\\;\\text{mm}$ بتن تازه زیرشان است) حبس می‌شوند و پیوستگی موضعی بتن به آج میلگرد را تضعیف می‌کنند.',
        solutionEn: 'Fresh concrete settlement and bleed water collect beneath top bars cast over $>300\\;\\text{mm}$ of concrete, leaving porous pockets that weaken lug bond.',
      },
    ],
    summaryFa:
      'مهاری مطمئن ($\\ell_d, \\ell_{dh}$)، وصله درست ($1.3\\ell_d$ یا کوپلر)، فاصله آزاد کافی برای عبور سنگدانه و جزئیات صحیح گوشه‌های پله و مخازن، تضمینی برای کارکرد واقعی سازه روی کارگاه هستند.',
    summaryEn:
      'Verified anchorage ($\\ell_d, \\ell_{dh}$), disciplined splicing, aggregate-friendly bar spacing, and proper stair/tank detailing ensure real-world structural reliability.',
    references: [
      'ACI 318-19 Chapter 20 & 25 (Cover, Spacing, Development & Splices)',
      'ACI 315 / ACI MNL-66 — ACI Detailing Manual; ACI 350 — Environmental Engineering Concrete Structures',
      'Wight, J. K. — Reinforced Concrete: Mechanics and Design (Ch. 8)',
    ],
    recommendedCalcId: 'concrete_lab',
    recommendedConcreteMode: 'rc_anchorage_service',
    academicExt: {
      lastReviewedDate: '2026-12-03',
      standardDisclaimerFa:
        'ضوابط مهاری و جزئیات در آزمایشگاه ۱۵ بر پایه ACI 318-19 ارائه شده‌اند؛ در قاب‌های خمشی ویژه لرزه‌ای، قلاب‌ها باید درون هسته محصور ستون و با ضوابط اضافی فصل ۱۸ مهار شوند.',
      standardDisclaimerEn:
        'Lab 15 applies non-seismic ACI 318-19 Chapter 25 anchorage rules; special seismic moment frames require additional Chapter 18 confinement checks.',
      interactiveSandboxType: 'concrete_rc_members_lab',
      interactiveSandboxDefaultTab: 'rc_anchorage_lab15',
      bibliographyIds: ['bib_wight_macgregor', 'bib_mccormac_brown', 'bib_aci_portal', 'bib_iran_inbr9', 'bib_iran_mporg'],
      physicalInterpretationFa:
        'طول مهاری در واقع «طول ترمز» نیروی کششی میلگرد است؛ اگر طول ترمز کمتر از $\\ell_d$ باشد، میلگرد قبل از تسلیم از بتن بیرون کشیده می‌شود و ظرفیت خمشی محاسبه‌شده در دفتر محاسبات هرگز محقق نخواهد شد.',
      physicalInterpretationEn:
        'Development length is the braking distance of rebar force—if shorter than $\\ell_d$, the bar slips out before yielding and calculated flexural capacity never materializes.',
      tieredExercises: [
        {
          id: 'rc13_q1',
          category: 'quiz',
          categoryFa: 'آزمون جزئیات اجرایی RC-13',
          categoryEn: 'RC-13 Detailing Quiz',
          questionFa: 'در یک تیر با حداکثر اندازه سنگدانه درشت $d_{\\text{agg}} = 25\\;\\text{mm}$ و میلگردهای $\\varnothing 20$، حداقل فاصله آزاد مجاز میان دو میلگرد هم‌ردیف چقدر است؟',
          questionEn: 'For a beam with $d_{\\text{agg}} = 25\\;\\text{mm}$ and $\\varnothing 20$ bars, what is the ACI minimum clear horizontal spacing?',
          optionsFa: ['20 mm', '25 mm', '33.3 mm (۴/۳ حداکثر اندازه سنگدانه)', '50 mm'],
          optionsEn: ['20 mm', '25 mm', '33.3 mm (4/3 max aggregate size)', '50 mm'],
          correctIndex: 2,
          solutionFa: 'حداقل فاصله آزاد برابر $\\max(d_b = 20,\\; 25,\\; \\frac{4}{3}\\times 25 = 33.3) = 33.3\\;\\text{mm}$ است تا سنگدانه‌ها گیر نکنند و کرموشدگی ایجاد نشود.',
          solutionEn: '$\\max(20, 25, \\frac{4}{3}(25)) = 33.3\\;\\text{mm}$ governs so coarse aggregate passes freely.',
        },
      ],
      qualityRubric: { depth25: 25, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 10, ux5: 5 },
    },
  },

  // ==========================================================================
  // 6. f5_col_design — RC-07 (Lab 13)
  // ==========================================================================
  f5_col_design: {
    subtopicId: 'f5_col_design',
    facultyId: 'fac05',
    code: 'RC-506',
    titleFa: 'طراحی ستون‌های کوتاه و لاغر بتن‌آرمه، نمودار کامل اندرکنش P–M و خمش دومحوره (برسلر)',
    titleEn: 'Short & Slender RC Columns, Full 2D P–M Interaction Envelope & Bresler Biaxial Bending',
    prerequisitesFa: [
      'بلوک ویتنی و ضریب کاهش مقاومت $\\phi(\\varepsilon_t)$ (درس‌های RC-501 و RC-502)',
      'کمانش اویلر و اثرات مرتبه دوم $P\\text{–}\\Delta$',
    ],
    prerequisitesEn: [
      'Whitney stress block and $\\phi(\\varepsilon_t)$ (RC-501 & RC-502)',
      'Euler buckling and second-order $P\\text{–}\\Delta$ mechanics',
    ],
    learningObjectivesFa: [
      'ساخت کامل پوش دو‌بعدی اندرکنش $P\\text{–}M$ (اسمی و طراحی) از فشار خالص $P_0$ و سقف آیین‌نامه‌ای ($0.80\\phi P_0$ یا $0.85\\phi P_0$) تا نقطه بالانس $(P_b, M_b)$، خمش خالص $M_0$ و کشش خالص $P_{nt}$.',
      'کنترل نسبت آرماتور طولی ($1\\% \\le \\rho_g \\le 8\\%$ و مرز عملی ۴٪ در ناحیه وصله) و نقش حیاتی خاموت بسته یا مارپیچ در جلوگیری از کمانش میلگرد طولی.',
      'تشخیص ستون کوتاه از ستون لاغر ($k\\ell_u/r$) و محاسبه ضریب بزرگ‌نمایی لنگر مرتبه دوم $\\delta_{ns} = C_m / (1 - P_u/(0.75 P_c))$.',
      'ارزیابی خمش دومحوره هم‌زمان ($P_u, M_{ux}, M_{uy}$) در ستون‌های گوشه‌ای با روش کانتور بار برسلر (Bresler Load Contour).',
    ],
    learningObjectivesEn: [
      'Generate full nominal and factored 2D $P\\text{–}M$ interaction envelopes from $P_0$ and axial caps ($0.80/0.85\\phi P_0$) through balanced failure $(P_b, M_b)$ to pure tension $P_{nt}$.',
      'Enforce $1\\% \\le \\rho_g \\le 8\\%$ (practical $4\\%$ lap limit) and transverse tie/spiral confinement.',
      'Evaluate slenderness ($k\\ell_u/r$) and non-sway moment magnification $\\delta_{ns}$ using cracked effective stiffness $(EI)_{\\text{eff}}$.',
      'Check biaxial bending ($P_u, M_{ux}, M_{uy}$) in corner columns via the Bresler Load Contour interaction equation.',
    ],
    introductionFa:
      'ستون‌ها بحرانی‌ترین اعضای باربر قائم سازه‌اند؛ زیرا خرابی یک ستون می‌تواند فروریزش پیش‌رونده کل طبقات فوقانی را رقم بزند. در این درس، به جای یک نقطه منفرد، کل نمودار اندرکنش $P\\text{–}M$ را می‌سازیم، بزرگ‌نمایی لنگر ناشی از لاغری ($\\delta_{ns}$) را اعمال می‌کنیم و خمش دومحوره برسلر را در آزمایشگاه زنده ۱۳ با رسم SVG پوش اندرکنش بررسی می‌کنیم.',
    introductionEn:
      'Columns are the most critical gravity-bearing members; their failure triggers progressive collapse. Rather than checking isolated points, this lesson builds the complete 2D $P\\text{–}M$ envelope, applies second-order slenderness magnification ($\\delta_{ns}$), and verifies biaxial Bresler interaction interactively in Virtual Lab 13.',
    conceptualExplanationFa: [
      '۱) آناتومی پوش اندرکنش $P\\text{–}M$: با ثابت نگه داشتن کرنش فشاری $\\varepsilon_{cu}=0.003$ و تغییر عمق تار خنثی $c$ از $\\infty$ به صفر، تمام حالت‌های شکست ممکن جاروب می‌شوند. بالای نقطه بالانس ($P_n > P_b$) رفتار «فشارکنترل» است ($\\phi = 0.65$ خاموت‌دار، $0.75$ مارپیچ) و در واقع افزایش بار محوری تا $P_b$ به دلیل بستن ترک کششی، ظرفیت خمشی را بالا می‌برد! زیر نقطه بالانس ($P_n < P_b$) رفتار به سمت «کشش‌کنترل» ($\\phi \\to 0.90$) می‌رود و یک «بینی (Nose)» مشخص در منحنی طراحی پدید می‌آید.',
      '۲) سقف بار محوری ($0.80\\phi P_0$ در برابر $0.85\\phi P_0$): هیچ ستون واقعی خروج از مرکزیت دقیقاً صفر ندارد؛ لذا ACI 318 نوک پوش طراحی را در $0.80\\phi P_0$ (خاموت‌دار) و $0.85\\phi P_0$ (مارپیچ محصورشده) صاف می‌بُرد.',
      '۳) اثر لاغری و بزرگ‌نمایی لنگر ($P\\text{–}\\delta$ و $P\\text{–}\\Delta$): در ستون‌های لاغر ($k\\ell_u / r > 22$ در قاب مهارنشده یا $34 - 12(M_1/M_2)$ در قاب مهارشده)، تغییرمکان جانبی ستون زیر بار محوری $P_u$ لنگر اضافی ثانویه ایجاد می‌کند. با استفاده از سختی ترک‌خورده مؤثر $(EI)_{\\text{eff}} = 0.4 E_c I_g / (1 + \\beta_{dns})$، بار بحرانی اویلر $P_c$ و ضریب بزرگ‌نمایی $\\delta_{ns} = C_m / (1 - P_u/(0.75 P_c)) \\ge 1.0$ محاسبه و در لنگر مرتبه اول ضرب می‌شود.',
      '۴) خمش دومحوره (ستون‌های گوشه‌ای) و رابطه برسلر: در پلان سه‌بعدی، پوش $P\\text{–}M_x\\text{–}M_y$ یک سطح پیازی‌شکل است. مقطع افقی این سطح در تراز $P_u$ با معادله کانتور بار برسلر $(M_{cx}/\\phi M_{nx})^\\alpha + (M_{cy}/\\phi M_{ny})^\\alpha \\le 1.0$ (معمولاً $\\alpha \\approx 1.15\\text{–}1.5$) کنترل می‌شود.',
    ],
    conceptualExplanationEn: [
      '1) Anatomy of the $P\\text{–}M$ Envelope: Sweeping neutral axis depth $c$ at $\\varepsilon_{cu}=0.003$ traces compression-controlled states above $(P_b, M_b)$—where moderate axial load actually increases flexural capacity by suppressing tension cracking—and transition/tension-controlled states below, creating the characteristic factored "nose" as $\\phi$ rises from $0.65$ to $0.90$.',
      '2) Axial Load Caps: Accidental eccentricity caps maximum design axial load at $0.80\\phi P_0$ (tied) or $0.85\\phi P_0$ (spiral).',
      '3) Slenderness & Moment Magnification: When $k\\ell_u/r$ exceeds ACI thresholds, lateral deflection generates second-order moments amplified by $\\delta_{ns} = C_m / (1 - P_u/(0.75 P_c))$ using cracked sustained-load stiffness $(EI)_{\\text{eff}}$.',
      '4) Biaxial Bending (Bresler Load Contour): Corner columns simultaneously bend about both axes; slicing the 3D interaction surface at $P_u$ yields $(M_{cx}/\\phi M_{nx})^\\alpha + (M_{cy}/\\phi M_{ny})^\\alpha \\le 1.0$.',
    ],
    definitions: [
      {
        termFa: 'ضریب بزرگ‌نمایی لنگر ($\\delta_{ns}$)',
        termEn: 'Non-Sway Moment Magnifier ($\\delta_{ns}$)',
        defFa: 'ضریب $\\ge 1.0$ که لنگر مرتبه اول ستون لاغر را به علت اثر $P\\text{–}\\delta$ در طول عضو افزایش می‌دهد.',
        defEn: 'Factor $\\ge 1.0$ amplifying first-order column moments due to member curvature ($P\\text{–}\\delta$).',
      },
      {
        termFa: 'رابطه کانتور بار برسلر (Bresler Load Contour)',
        termEn: 'Bresler Load Contour Method',
        defFa: 'معیار اندرکنش خمش دومحوره در تراز بار محوری ثابت $P_u$ بر مبنای ظرفیت‌های تک‌محوره $\\phi M_{nx}$ و $\\phi M_{ny}$.',
        defEn: 'Biaxial bending interaction check at constant $P_u$ relating demands to uniaxial capacities $\\phi M_{nx}$ and $\\phi M_{ny}$.',
      },
    ],
    formulas: [
      {
        nameFa: 'ظرفیت فشاری خالص، سقف ستون خاموت‌دار/مارپیچ و عمق بالانس',
        nameEn: 'Pure Squash Load, Axial Caps & Balanced Depth',
        latex: 'P_0 = 0.85 f\'_c (A_g - A_{st}) + f_y A_{st},\\quad \\phi P_{n,\\max} = \\begin{cases} 0.80(0.65) P_0 & \\text{Tied} \\\\ 0.85(0.75) P_0 & \\text{Spiral} \\end{cases},\\quad c_b = \\frac{600}{600+f_y} d',
        symbolsFa: 'نسبت آرماتور طولی $1\\% \\le \\rho_g = A_{st}/A_g \\le 8\\%$ (در عمل و نواحی وصله $\\le 4\\%$).',
        symbolsEn: 'Longitudinal steel ratio $1\\% \\le \\rho_g \\le 8\\%$ (practical limit $\\le 4\\%$ at splices).',
      },
      {
        nameFa: 'بزرگ‌نمایی لاغری (ACI 318-19 §6.6.4.5) و اندرکنش دومحوره برسلر',
        nameEn: 'Slenderness Magnifier & Bresler Biaxial Interaction',
        latex: 'P_c = \\frac{\\pi^2 (EI)_{\\text{eff}}}{(k\\ell_u)^2},\\quad \\delta_{ns} = \\frac{C_m}{1 - \\dfrac{P_u}{0.75 P_c}} \\ge 1.0,\\qquad \\left(\\frac{M_{cx}}{\\phi M_{nx}}\\right)^\\alpha + \\left(\\frac{M_{cy}}{\\phi M_{ny}}\\right)^\\alpha \\le 1.0',
        symbolsFa: '$(EI)_{\\text{eff}} = 0.4 E_c I_g / (1 + \\beta_{dns})$، شعاع ژیراسیون مستطیلی $r = 0.30 h$، توان محافظه‌کارانه $\\alpha \\approx 1.15$.',
        symbolsEn: '$(EI)_{\\text{eff}} = 0.4 E_c I_g / (1 + \\beta_{dns})$, $r = 0.30 h$, conservative $\\alpha \\approx 1.15$.',
      },
    ],
    units: [
      { quantityFa: 'نیروی محوری $P_0, P_u, P_c$', quantityEn: 'Axial Forces', siUnit: 'kN', noteFa: 'مثبت: فشار؛ منفی: کشش خالص $P_{nt} = -A_{st} f_y$', noteEn: 'Positive: compression; negative: tension' },
      { quantityFa: 'نسبت لاغری $k\\ell_u / r$', quantityEn: 'Slenderness Ratio', siUnit: '—', noteFa: 'برای مقطع مستطیلی $r = 0.30 h$ (دایره‌ای $0.25 D$)', noteEn: '$r = 0.30 h$ rectangular ($0.25 D$ circular)' },
    ],
    workedExample: {
      titleFa: 'تحلیل کامل پوش $P\\text{–}M$، لاغری و خمش دومحوره برسلر یک ستون $450\\times 500\\;\\text{mm}$ (آزمایشگاه ۱۳)',
      titleEn: 'Full $P\\text{–}M$ Envelope, Slenderness & Bresler Biaxial Check (Lab 13)',
      givenFa: 'ستون خاموت‌دار $450\\times 500\\;\\text{mm}$ ($d\'=60\\;\\text{mm}$، $8\\varnothing 25$ یعنی $A_{st} = 4021\\;\\text{mm}^2$، $f\'_c=35\\;\\text{MPa}$، $f_y=400\\;\\text{MPa}$) با ارتفاع آزاد $\\ell_u = 3.6\\;\\text{m}$ و $k = 0.85$ تحت $P_u = 1850\\;\\text{kN}$، $M_{ux} = 210\\;\\text{kN}\\cdot\\text{m}$ و $M_{uy} = 85\\;\\text{kN}\\cdot\\text{m}$ است. ایمنی ستون را بررسی کنید.',
      givenEn: 'Tied column $450\\times 500\\;\\text{mm}$ ($d\'=60\\;\\text{mm}$, $A_{st}=4021\\;\\text{mm}^2$, $f\'_c=35\\;\\text{MPa}, f_y=400\\;\\text{MPa}$, $\\ell_u=3.6\\;\\text{m}, k=0.85$) carries $P_u=1850\\;\\text{kN}, M_{ux}=210, M_{uy}=85\\;\\text{kN}\\cdot\\text{m}$. Verify safety.',
      steps: [
        { fa: 'نسبت آرماتور و سقف بار محوری:', en: 'Steel ratio and tied axial cap:', latex: '\\rho_g = \\frac{4021}{225{,}000} = 1.79\\% \\in [1\\%, 8\\%],\\quad P_0 = 8183\\;\\text{kN} \\implies \\phi P_{n,\\max} = 0.80(0.65)(8183) = 4255\\;\\text{kN} > 1850\\;\\text{kN}' },
        { fa: 'کنترل لاغری ($r = 0.30 \\times 500 = 150\\;\\text{mm}$):', en: 'Slenderness check:', latex: '\\frac{k\\ell_u}{r} = \\frac{0.85(3600)}{150} = 20.4 \\le 22 \\implies \\text{Short Column } (\\delta_{ns} = 1.00)' },
        { fa: 'قرائت ظرفیت‌های تک‌محوره در تراز $P_u = 1850\\;\\text{kN}$ از پوش زنده آزمایشگاه ۱۳ و کنترل برسلر ($\\alpha=1.15$):', en: 'Read uniaxial capacities at $P_u=1850\\;\\text{kN}$ from Lab 13 envelope and check Bresler:', latex: '\\phi M_{nx} \\approx 370\\;\\text{kN}\\cdot\\text{m},\\; \\phi M_{ny} \\approx 326\\;\\text{kN}\\cdot\\text{m} \\implies \\left(\\frac{210}{370}\\right)^{1.15} + \\left(\\frac{85}{326}\\right)^{1.15} = 0.52 + 0.21 = 0.73 \\le 1.00\\;(\\text{SAFE})' },
      ],
      answerFa: 'ستون کوتاه است، نسبت آرماتور بهینه ($1.79\\%$) دارد و نسبت اندرکنش دومحوره برسلر برابر $0.73 \\le 1.00$ (کاملاً درون پوش ایمن $P\\text{–}M$) است.',
      answerEn: 'The column is short ($k\\ell_u/r = 20.4$), has optimal steel ($1.79\\%$), and passes Bresler biaxial interaction at $0.73 \\le 1.00$.',
    },
    diagramType: 'conc_column_pm',
    diagramCaptionFa: 'پوش اندرکنش اسمی و طراحی $P\\text{–}M$ شامل خط برش $0.80\\phi P_0$، نقطه بالانس و گذار $\\phi$ از $0.65$ به $0.90$.',
    diagramCaptionEn: 'Nominal and factored $P\\text{–}M$ interaction envelope illustrating the $0.80\\phi P_0$ cap, balanced point, and $\\phi$ transition.',
    commonMistakesFa: [
      'چک کردن هر جهت خمش ($M_{ux}$ و $M_{uy}$) به صورت جداگانه در ستون‌های گوشه‌ای بدون اعمال اندرکنش دومحوره برسلر!',
      'فراموش کردن کاهش سختی $I_g$ به $(EI)_{\\text{eff}} = 0.4 E_c I_g / (1+\\beta_{dns})$ در محاسبه بار کمانشی اویلر $P_c$ ستون‌های لاغر.',
    ],
    commonMistakesEn: [
      'Checking $M_{ux}$ and $M_{uy}$ independently on corner columns without biaxial Bresler interaction.',
      'Using uncracked $E_c I_g$ instead of sustained-load cracked $(EI)_{\\text{eff}}$ when computing Euler buckling load $P_c$.',
    ],
    practicalNotesFa: [
      'در آزمایشگاه ۱۳ (زیر همین درس)، نمودار زنده SVG پوش $P\\text{–}M$ را ببینید؛ ارتفاع $\\ell_u$ را به $6\\;\\text{m}$ ببرید تا اثر بزرگ‌نمایی لاغری $\\delta_{ns}$ و جابه‌جایی نقطه بارگذاری به بیرون پوش را به چشم ببینید!',
    ],
    practicalNotesEn: [
      'In Lab 13 below, raise unsupported height $\\ell_u$ to $6\\;\\text{m}$ and watch $\\delta_{ns}$ push the live demand dot horizontally toward the $P\\text{–}M$ boundary.',
    ],
    exercises: [
      {
        id: 'rc07_ex1',
        questionFa: 'چرا یک ستون تحت ترکیب $(P_u = 200\\;\\text{kN}, M_u = 280\\;\\text{kN}\\cdot\\text{m})$ ممکن است رد شود، در حالی که همان ستون تحت بار محوری بیشتر $(P_u = 1400\\;\\text{kN}, M_u = 280\\;\\text{kN}\\cdot\\text{m})$ قبول شود؟',
        questionEn: 'Why can a column fail under $(P_u=200\\;\\text{kN}, M_u=280\\;\\text{kN}\\cdot\\text{m})$ yet pass under HIGHER axial load $(P_u=1400\\;\\text{kN}, M_u=280\\;\\text{kN}\\cdot\\text{m})$?',
        solutionFa: 'زیرا زیر نقطه بالانس ($P_b$) شکست ناشی از کشش است و افزایش بار محوری فشاری مانند پیش‌تنیدگی عمل کرده و ترک کششی را می‌بندد و ظرفیت خمشی را تا تراز نقطه بالانس افزایش می‌دهد؛ به همین دلیل ترکیب «حداقل بار محوری + حداکثر لنگر زلزله» (مثل $0.9D \\pm 1.0E$) اغلب بحرانی‌ترین ترکیب ستون‌هاست!',
        solutionEn: 'Below the balanced load $P_b$, moderate axial compression pre-compresses tension cracks and boosts moment capacity; therefore minimum axial + maximum seismic moment ($0.9D \\pm E$) often governs column design.',
      },
    ],
    summaryFa:
      'رسم کامل پوش $P\\text{–}M$، کنترل سقف $0.80\\phi P_0$، بزرگ‌نمایی لاغری $\\delta_{ns}$ و اندرکنش دومحوره برسلر، ایمنی ستون‌های کوتاه و لاغر را در برابر تمام ترکیبات بار تضمین می‌کند.',
    summaryEn:
      'Full $P\\text{–}M$ envelopes, axial caps, slenderness magnification $\\delta_{ns}$, and Bresler biaxial interaction safeguard short and slender RC columns.',
    references: [
      'Wight, J. K. — Reinforced Concrete: Mechanics and Design (Ch. 11 & 12: Short & Slender Columns)',
      'ACI 318-19 Chapter 6.6 (Slenderness) & Chapter 10 (Columns)',
      'مبحث نهم مقررات ملی ساختمان ایران — طراحی اعضای تحت اثر توأم نیروی محوری و لنگر خمشی',
    ],
    recommendedCalcId: 'concrete_lab',
    recommendedConcreteMode: 'rc_column_pm',
    academicExt: {
      lastReviewedDate: '2026-12-03',
      standardDisclaimerFa:
        'پوش $P\\text{–}M$ آزمایشگاه ۱۳ از آرایش متقارن سه‌لایه میلگرد پیرامونی و مدل غیرجانبی $\\delta_{ns}$ مطابق ACI 318-19 استفاده می‌کند؛ برای قاب‌های مهارنشده (Sway) باید بزرگ‌نمایی $\\delta_s$ یا تحلیل مستقیم مرتبه دوم انجام شود.',
      standardDisclaimerEn:
        'Lab 13 models a symmetric 3-layer perimeter rebar layout and non-sway $\\delta_{ns}$ per ACI 318-19; sway frames require $\\delta_s$ or direct second-order analysis.',
      interactiveSandboxType: 'concrete_rc_members_lab',
      interactiveSandboxDefaultTab: 'rc_column_pm_lab13',
      bibliographyIds: ['bib_wight_macgregor', 'bib_darwin_nilson', 'bib_mccormac_brown', 'bib_aci_portal', 'bib_ocw_nptel', 'bib_iran_inbr9'],
      physicalInterpretationFa:
        'منحنی $P\\text{–}M$ نشان می‌دهد بتن‌آرمه یک ماده «نامتقارن در کشش و فشار» است: به همین دلیل بیشینه ظرفیت خمشی ستون نه در بار محوری صفر، بلکه در حوالی بار بالانس $P_b$ (فشار متوسط) رخ می‌دهد.',
      physicalInterpretationEn:
        'Because concrete is asymmetric in tension vs. compression, peak flexural strength occurs not at $P=0$ but near moderate compression ($P_b$).',
      tieredExercises: [
        {
          id: 'rc07_q1',
          category: 'quiz',
          categoryFa: 'آزمون ستون‌های لاغر RC-07',
          categoryEn: 'RC-07 Column Quiz',
          questionFa: 'کدام ترکیب بار اغلب برای ستون‌هایی که زیر نقطه بالانس ($P_u < P_b$) کار می‌کنند بحرانی‌تر است؟',
          questionEn: 'Which load combination is often most critical for columns operating below the balanced axial load $P_b$?',
          optionsFa: [
            'حداکثر بار محوری بدون لنگر ($1.4D$)',
            'حداقل بار محوری همراه با حداکثر لنگر جانبی ($0.9D \\pm 1.0E$)',
            'بار مرده بدون ضریب ($1.0D$)',
            'حذف بار زنده در بام',
          ],
          optionsEn: [
            'Maximum axial load with zero moment ($1.4D$)',
            'Minimum axial load paired with maximum lateral moment ($0.9D \\pm 1.0E$)',
            'Unfactored dead load ($1.0D$)',
            'Omitting roof live load',
          ],
          correctIndex: 1,
          solutionFa: 'زیر نقطه بالانس، کاهش بار محوری ظرفیت خمشی مقطع را کمتر می‌کند؛ لذا ترکیب $0.9D \\pm 1.0E$ به لبه پوش $P\\text{–}M$ نزدیک‌تر می‌شود.',
          solutionEn: 'Below $P_b$, lowering axial compression shrinks moment capacity, making $0.9D \\pm 1.0E$ critical.',
        },
      ],
      qualityRubric: { depth25: 25, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 10, ux5: 5 },
    },
  },

  // ==========================================================================
  // 7. f5_slab_design — RC-08 & RC-09 (Lab 14)
  // ==========================================================================
  f5_slab_design: {
    subtopicId: 'f5_slab_design',
    facultyId: 'fac05',
    code: 'RC-507',
    titleFa: 'دال‌های یک‌طرفه و دوطرفه (روش طراحی مستقیم DDM)، دال تخت و برش پانچ دوطرفه با انتقال لنگر نامتعادل',
    titleEn: 'One/Two-Way Slabs (Direct Design Method), Flat Plates & Two-Way Punching Shear with Unbalanced Moment',
    prerequisitesFa: [
      'طراحی خمشی تیر مستطیلی (نوار واحد ۱ متری $b=1000\\;\\text{mm}$)',
      'مفاهیم برش در بتن‌آرمه (درس RC-503)',
    ],
    prerequisitesEn: [
      'Rectangular beam flexure (unit strip $b=1000\\;\\text{mm}$)',
      'RC shear mechanics (RC-503)',
    ],
    learningObjectivesFa: [
      'تفکیک دال یک‌طرفه ($L_2/L_1 \\ge 2$) از دوطرفه ($L_2/L_1 < 2$) و کنترل حداقل ضخامت برای پیشگیری از خیز بلندمدت.',
      'توزیع لنگر کل استاتیکی $M_0 = q_u L_2 \\ell_n^2 / 8$ در روش طراحی مستقیم (DDM) میان لنگرهای منفی/مثبت و نوار ستونی/میانی.',
      'تحلیل برش پانچ دوطرفه در دال‌های تخت (Flat Plate) برای ستون‌های میانی (۴ وجه)، کناری (۳ وجه) و گوشه‌ای (۲ وجه) همراه با ضریب اثر مقیاس ACI 318-19 ($\\lambda_s$).',
      'محاسبه تنش برشی ناشی از انتقال لنگر نامتعادل ستون–دال ($\\gamma_v M_{ub} c_{AB} / J_c$) و راهکارهای تقویت پانچ (کتیبه Drop Panel و گل‌میخ برشی Shear Studs).',
    ],
    learningObjectivesEn: [
      'Classify one-way vs. two-way slabs and check ACI minimum thickness limits bypassing explicit deflection checks.',
      'Apportion total static moment $M_0 = q_u L_2 \\ell_n^2 / 8$ in DDM between negative/positive regions and column/middle strips.',
      'Compute two-way punching shear around interior, edge, and corner flat-plate columns including ACI 318-19 size-effect $\\lambda_s$.',
      'Evaluate eccentric punching stress from unbalanced moment transfer ($\\gamma_v M_{ub} c_{AB}/J_c$) and specify drop panels or headed shear studs.',
    ],
    introductionFa:
      'دال‌های تخت (Flat Plate) به دلیل حذف تیرهای آویزان، ارتفاع طبقه کمتر و قالب‌بندی سریع در ساختمان‌های اداری و پارکینگ‌ها بسیار محبوب‌اند؛ اما نقطه پاشنه آشیل آن‌ها «برش پانچ دوطرفه» پیرامون ستون است که اگر کنترل نشود، می‌تواند باعث فروپاشی ناگهانی کل سقف روی طبقات پایین (Pancake Collapse) شود. این درس هر دو ماژول RC-08 (دال یک‌طرفه/دوطرفه) و RC-09 (دال تخت و پانچ) را همراه با آزمایشگاه ۱۴ پوشش می‌دهد.',
    introductionEn:
      'Flat plates reduce story height and accelerate formwork by eliminating beams, yet they are vulnerable to brittle two-way punching shear that can trigger catastrophic pancake collapse. This lesson combines RC-08 (one/two-way DDM slabs) and RC-09 (flat-plate punching with unbalanced moment transfer) alongside Lab 14.',
    conceptualExplanationFa: [
      '۱) دال یک‌طرفه در برابر دوطرفه و روش طراحی مستقیم (DDM — RC-08): در دال‌های تکیه‌داده بر تیر، اگر نسبت دهانه بلند به کوتاه $\\ge 2.0$ باشد بار عمدتاً در جهت کوتاه منتقل می‌شود (طراحی تیر به عرض ۱ متر + آرماتور افت $0.0018 b h$ عمود بر آن). در دال‌های دوطرفه و دال‌های تخت، لنگر کل استاتیکی هر چشمه $M_0 = q_u L_2 \\ell_n^2 / 8$ در چشمه داخلی به $65\\%$ منفی و $35\\%$ مثبت تقسیم می‌شود و سپس بخش اعظم لنگر منفی ($75\\%$) در «نوار ستونی» (نصف دهانه کوتاه) متمرکز می‌گردد.',
      '۲) برش پانچ دوطرفه در محیط بحرانی $d/2$ (RC-09): اطراف ستون، یک مخروط برشی با زاویه حدود ۴۵ درجه تشکیل می‌شود که معادل محیط بحرانی $b_0$ در فاصله $d/2$ از بر ستون است ($4$ وجه در ستون میانی با $\\alpha_s=40$، $3$ وجه در ستون کناری با $\\alpha_s=30$ و $2$ وجه در ستون گوشه‌ای با $\\alpha_s=20$). در ACI 318-19 برای دال‌های ضخیم‌تر ($d > 250\\;\\text{mm}$)، ضریب اثر مقیاس $\\lambda_s = \\sqrt{2/(1+0.004d)} \\le 1.0$ به علت افت قفل‌شدگی سنگدانه بر ظرفیت $v_c$ اعمال می‌شود.',
      '۳) انتقال لنگر نامتعادل ستون–دال ($\\gamma_v M_{ub}$): در ستون‌های کناری یا تحت بار جانبی/نامتقارن، یک لنگر نامتعادل $M_{ub}$ باید بین دال و ستون مبادله شود. سهم $\\gamma_f$ از طریق خمش آرماتورهای متمرکز روی ستون و سهم $\\gamma_v = 1 - \\gamma_f$ از طریق «تنش برشی غیرمتقارن» روی محیط $b_0$ منتقل شده و مستقیماً با تنش مستقیم $V_u / (b_0 d)$ جمع می‌شود!',
      '۴) راهکارهای مهندسی در صورت شکست پانچ: اگر $v_{u,\\max} > \\phi v_c$ شد، چهار راهکار داریم: (الف) افزایش ضخامت دال $h$، (ب) افزودن کتیبه (Drop Panel) روی ستون برای افزایش موضعی $d$، (ج) افزایش ابعاد ستون یا مقاومت بتن، یا (د) نصب ریل‌های گل‌میخ برشی (Headed Shear Stud Rails) که علاوه بر بالا بردن ظرفیت، شکل‌پذیری اتصال را به شدت بهبود می‌بخشند.',
    ],
    conceptualExplanationEn: [
      '1) One/Two-Way Classification & DDM (RC-08): Beam-supported panels with $L_2/L_1 \\ge 2$ act one-way (1 m strip flexure + $0.0018bh$ shrinkage steel). Two-way panels distribute static moment $M_0 = q_u L_2 \\ell_n^2 / 8$ into 65% negative / 35% positive in interior spans, concentrating 75% of negative moment in the stiffer column strip.',
      '2) Punching Shear at $d/2$ & Size Effect $\\lambda_s$ (RC-09): Punching occurs along perimeter $b_0$ at $d/2$ from column faces ($\\alpha_s = 40, 30, 20$ for interior, edge, corner). ACI 318-19 applies size-effect factor $\\lambda_s = \\sqrt{2/(1+0.004d)} \\le 1.0$ on slabs without shear reinforcement.',
      '3) Unbalanced Moment Transfer ($\\gamma_v M_{ub}$): Part of unbalanced slab–column moment ($\\gamma_v = 1 - 1/(1+\\frac{2}{3}\\sqrt{b_1/b_2})$) transfers by eccentric shear around $b_0$, adding $\\gamma_v M_{ub} c_{AB}/J_c$ directly to $V_u/(b_0 d)$.',
      '4) Punching Mitigation: If $v_{u,\\max} > \\phi v_c$, increase slab thickness, add a drop panel/column capital, enlarge the column, or install headed shear-stud rails.',
    ],
    definitions: [
      {
        termFa: 'سهم انتقال لنگر با برش خروج‌ازمرکز ($\\gamma_v$)',
        termEn: 'Eccentric Shear Moment Transfer Fraction ($\\gamma_v$)',
        defFa: 'کسری از لنگر نامتعادل ستون–دال (حدود $0.40$ برای ستون مربعی) که به‌صورت تنش برشی پانچ اضافی روی محیط بحرانی $b_0$ عمل می‌کند.',
        defEn: 'Fraction of unbalanced moment (~0.40 for square columns) transferred via eccentric punching shear on perimeter $b_0$.',
      },
      {
        termFa: 'ضریب اثر مقیاس برش ACI 318-19 ($\\lambda_s$)',
        termEn: 'ACI 318-19 Size-Effect Factor ($\\lambda_s$)',
        defFa: 'ضریب کاهشی $\\sqrt{2/(1+0.004d)} \\le 1.0$ که افت مقاومت برشی اسمی دال‌ها و پی‌های ضخیم بدون آرماتور برشی را مدل می‌کند.',
        defEn: 'Reduction factor $\\sqrt{2/(1+0.004d)} \\le 1.0$ capturing reduced nominal shear stress in thicker unreinforced slabs.',
      },
    ],
    formulas: [
      {
        nameFa: 'لنگر کل استاتیکی DDM و مقاومت برش پانچ سه-ضابطه‌ای ACI 318-19',
        nameEn: 'DDM Total Static Moment & ACI 318-19 Three-Equation Punching Stress',
        latex: 'M_0 = \\frac{q_u L_2 \\ell_n^2}{8}, \\qquad v_c = \\min\\left(0.33,\\; 0.17\\left(1+\\frac{2}{\\beta}\\right),\\; 0.083\\left(\\frac{\\alpha_s d}{b_0}+2\\right)\\right)\\lambda_s\\lambda\\sqrt{f\'_c}',
        symbolsFa: '$\\beta = c_{\\max}/c_{\\min}$، $\\alpha_s = 40$ (میانی)، $30$ (کناری)، $20$ (گوشه‌ای)، $\\phi = 0.75$.',
        symbolsEn: '$\\beta=c_{\\max}/c_{\\min}$, $\\alpha_s=40/30/20$ (interior/edge/corner), $\\phi=0.75$.',
      },
      {
        nameFa: 'تنش برش پانچ ترکیبی با لنگر نامتعادل ستون–دال',
        nameEn: 'Combined Direct + Eccentric Moment Punching Shear Stress',
        latex: 'v_{u,\\max} = \\frac{V_u}{b_0 d} + \\frac{\\gamma_v M_{ub} c_{AB}}{J_c} \\le \\phi v_c, \\qquad \\gamma_v = 1 - \\frac{1}{1 + \\frac{2}{3}\\sqrt{b_1/b_2}}',
        symbolsFa: '$J_c$: ویژگی هندسی معادل ممان اینرسی قطبی محیط بحرانی $b_0$؛ $c_{AB}$: فاصله تا بحرانی‌ترین لبه.',
        symbolsEn: '$J_c$: polar-like property of critical shear section; $c_{AB}$: distance to critical perimeter edge.',
      },
    ],
    units: [
      { quantityFa: 'تنش پانچ $v_{u,\\max}, \\phi v_c$', quantityEn: 'Punching Shear Stress', siUnit: 'MPa', noteFa: 'در $f\'_c=32\\;\\text{MPa}$ و $\\lambda_s=1$ مقدار $\\phi v_c \\approx 1.40\\;\\text{MPa}$ است', noteEn: 'For $f\'_c=32\\;\\text{MPa}$, $\\phi v_c \\approx 1.40\\;\\text{MPa}$' },
      { quantityFa: 'بار سطحی ضریب‌دار $q_u$', quantityEn: 'Factored Floor Load $q_u$', siUnit: 'kN/m²', noteFa: 'معادل $\\text{kPa}$ (شامل وزن خود دال + کف‌سازی + تیغه + بار زنده)', noteEn: 'Equivalent to $\\text{kPa}$' },
    ],
    workedExample: {
      titleFa: 'تحلیل DDM و کنترل برش پانچ همراه با لنگر نامتعادل در دال تخت $6.5\\times 6.0\\;\\text{m}$ (آزمایشگاه ۱۴)',
      titleEn: 'Flat-Plate DDM Moments & Eccentric Punching Shear Check (Lab 14)',
      givenFa: 'دال تخت با چشمه‌های $L_1=6.5\\;\\text{m}$، $L_2=6.0\\;\\text{m}$، $h=230\\;\\text{mm}$ ($d=195\\;\\text{mm}$)، $f\'_c=32\\;\\text{MPa}$، $q_u=14.5\\;\\text{kN/m}^2$ روی ستون میانی $450\\times 450\\;\\text{mm}$ تحت $V_u=560\\;\\text{kN}$ و لنگر نامتعادل $M_{ub}=65\\;\\text{kN}\\cdot\\text{m}$ است. $M_0$ و ایمنی پانچ را بیابید.',
      givenEn: 'Flat plate ($6.5\\times 6.0\\;\\text{m}$, $h=230\\;\\text{mm}, d=195\\;\\text{mm}, f\'_c=32\\;\\text{MPa}, q_u=14.5\\;\\text{kPa}$) on interior $450\\times 450\\;\\text{mm}$ column with $V_u=560\\;\\text{kN}, M_{ub}=65\\;\\text{kN}\\cdot\\text{m}$. Check DDM $M_0$ and punching.',
      steps: [
        { fa: 'حداقل ضخامت دال تخت و لنگر کل استاتیکی DDM ($\\ell_n = 6.5 - 0.45 = 6.05\\;\\text{m}$):', en: 'Minimum thickness and DDM static moment:', latex: 'h_{\\min} = \\frac{6050}{30} = 202\\;\\text{mm} \\le 230\\;\\text{mm},\\qquad M_0 = \\frac{14.5(6.0)(6.05)^2}{8} = 398.1\\;\\text{kN}\\cdot\\text{m}' },
        { fa: 'محیط بحرانی پانچ ($b_1=b_2=450+195=645\\;\\text{mm}$) و ضریب $\\gamma_v$:', en: 'Critical perimeter $b_0$ and $\\gamma_v$:', latex: 'b_0 = 4(645) = 2580\\;\\text{mm},\\quad \\gamma_v = 1 - \\frac{1}{1+\\frac{2}{3}(1)} = 0.400,\\quad J_c = 3.55\\times 10^{10}\\;\\text{mm}^4' },
        { fa: 'تنش پانچ ترکیبی در برابر ظرفیت $\\phi v_c$ ($\\lambda_s = 1.00$ چون $d \\le 250\\;\\text{mm}$):', en: 'Combined punching stress vs. $\\phi v_c$:', latex: 'v_{u,\\max} = \\frac{560\\times 10^3}{2580(195)} + \\frac{0.40(65\\times 10^6)(322.5)}{3.55\\times 10^{10}} = 1.113 + 0.236 = 1.35\\;\\text{MPa} \\le \\phi v_c = 1.40\\;\\text{MPa}\\;(\\text{DCR}=0.96)' },
      ],
      answerFa: 'ضخامت $230\\;\\text{mm}$ و پانچ ($\\text{DCR} = 0.96 \\le 1.0$) هر دو لب‌مرز ایمن هستند؛ اما توجه کنید که انتقال لنگر نامتعادل ۲۱٪ به تنش پانچ افزود! در ستون کناری همین دال حتماً گل‌میخ برشی یا کتیبه لازم می‌شود.',
      answerEn: 'Thickness ($230\\;\\text{mm}$) and interior punching ($\\text{DCR}=0.96$) barely pass—unbalanced moment alone adds 21% shear stress! Edge columns will require drop panels or shear studs.',
    },
    diagramType: 'conc_slab_two_way',
    diagramCaptionFa: 'توزیع دوطرفه بار در دال‌های دوطرفه و سطح شکست مخروطی برش پانچ در فاصله $d/2$ پیرامون ستون دال تخت.',
    diagramCaptionEn: 'Two-way load dispersion and conical punching shear surface at $d/2$ around flat-plate columns.',
    commonMistakesFa: [
      'نادیده گرفتن تنش برشی ناشی از لنگر نامتعادل ($\\gamma_v M_{ub}$) در ستون‌های کناری و گوشه‌ای دال تخت!',
      'ایجاد بازشو (داکت تأسیسات) درست چسبیده به بر ستون در دال تخت که محیط بحرانی $b_0$ را می‌بُرد و ظرفیت پانچ را ناگهان سقوط می‌دهد.',
      'حذف میلگردهای یکپارچگی (Integrity Steel) عبوری از درون قفس آرماتور ستون در پایین دال (حیاتی برای جلوگیری از ریزش پیش‌رونده پس از پانچ موضعی).',
    ],
    commonMistakesEn: [
      'Neglecting unbalanced moment stress ($\\gamma_v M_{ub}$) at edge and corner flat-plate columns.',
      'Cutting MEP shaft openings immediately adjacent to columns, slicing away critical perimeter $b_0$.',
      'Omitting continuous bottom integrity bars passing through the column cage to arrest progressive collapse.',
    ],
    practicalNotesFa: [
      'در آزمایشگاه ۱۴ (پایین صفحه) موقعیت ستون را از «میانی» به «کناری» یا «گوشه‌ای» تغییر دهید تا سقوط شدید $b_0$ و جهش DCR پانچ را بلافاصله مشاهده کنید!',
    ],
    practicalNotesEn: [
      'Switch column position from Interior to Edge or Corner in Lab 14 below to see $b_0$ drop and punching DCR spike immediately.',
    ],
    exercises: [
      {
        id: 'rc09_ex1',
        questionFa: 'چرا در ACI 318 الزامی است حداقل دو میلگرد تحتانی در هر جهت دال تخت به صورت پیوسته از درون هسته ستون عبور کنند؟',
        questionEn: 'Why does ACI 318 mandate at least two continuous bottom bars in each direction passing through the column core of a flat plate?',
        solutionFa: 'به این میلگردها «آرماتور یکپارچگی سازه‌ای (Structural Integrity Steel)» گفته می‌شود؛ در صورت وقوع شکست پانچ موضعی، این میلگردها مانند کابل آویز عمل کرده و دال را از سقوط کامل روی طبقه زیرین (Pancake Collapse) نگه می‌دارند.',
        solutionEn: 'Known as structural integrity reinforcement, these bars act as post-punching catenary hangers preventing the slab from dropping onto the floor below.',
      },
    ],
    summaryFa:
      'طراحی مطمئن دال‌ها ترکیبی از ضخامت کافی برای خیز، توزیع منطقی لنگر در نوارهای ستونی/میانی (DDM)، کنترل دقیق پانچ دوطرفه با لنگر نامتعادل و تأمین آرماتور یکپارچگی روی ستون است.',
    summaryEn:
      'Safe slab design unites deflection-controlling thickness, DDM strip moment distribution, eccentric punching shear checks, and continuous column-zone integrity bars.',
    references: [
      'Wight, J. K. — Reinforced Concrete: Mechanics and Design (Ch. 13: Two-Way Slabs)',
      'ACI 318-19 Chapter 7, 8 & 22.6 (Two-Way Shear & Punching)',
      'مبحث نهم مقررات ملی ساختمان ایران — طراحی دال‌های یک‌طرفه و دوطرفه',
    ],
    recommendedCalcId: 'concrete_lab',
    recommendedConcreteMode: 'rc_beam_flexure',
    academicExt: {
      lastReviewedDate: '2026-12-03',
      standardDisclaimerFa:
        'آزمایشگاه ۱۴ ضوابط DDM چشمه داخلی و پانچ بدون آرماتور برشی ACI 318-19 (با ضریب $\\lambda_s$) را مدل می‌کند؛ در پروژه‌های واقعی اثر بازشوها و ریل‌های گل‌میخ برشی باید در مدل اجزای محدود (SAFE) نیز کنترل شود.',
      standardDisclaimerEn:
        'Lab 14 models interior-panel DDM and unreinforced ACI 318-19 punching with $\\lambda_s$; openings and shear-stud rails should be verified via slab FEM (e.g., SAFE).',
      interactiveSandboxType: 'concrete_rc_members_lab',
      interactiveSandboxDefaultTab: 'rc_slab_punching_lab14',
      bibliographyIds: ['bib_wight_macgregor', 'bib_darwin_nilson', 'bib_nawy_rc', 'bib_aci_portal', 'bib_iran_inbr9'],
      physicalInterpretationFa:
        'اگر دال تخت را مانند یک ورق مقوا و ستون را مانند نوک یک مداد تصور کنید، فشار دادن مداد به مقوا آن را سوراخ (پانچ) می‌کند؛ گذاشتن کتیبه یا سرستون دقیقاً مانند پهن کردن سر مداد برای افزایش محیط برشی $b_0$ و ضخامت $d$ است.',
      physicalInterpretationEn:
        'Imagine pushing a pencil through cardboard: punching shear is that exact local perforation, and adding a drop panel or capital widens the contact perimeter $b_0$ and depth $d$.',
      tieredExercises: [
        {
          id: 'rc09_q1',
          category: 'quiz',
          categoryFa: 'آزمون برش پانچ RC-09',
          categoryEn: 'RC-09 Punching Shear Quiz',
          questionFa: 'در یک دال تخت، بحرانی‌ترین مقطع کنترل برش پانچ دوطرفه در چه فاصله‌ای از بر ستون قرار دارد؟',
          questionEn: 'At what distance from the column face is the critical two-way punching shear perimeter located?',
          optionsFa: ['در بر ستون ($0$)', 'در فاصله $d/2$ از بر ستون', 'در فاصله $d$ از بر ستون', 'در فاصله $2d$ از بر ستون'],
          optionsEn: ['At the column face ($0$)', 'At distance $d/2$ from the column face', 'At distance $d$ from the column face', 'At distance $2d$ from the column face'],
          correctIndex: 1,
          solutionFa: 'مقطع بحرانی برش پانچ دوطرفه در فاصله $d/2$ از بر ستون (محیط بسته $b_0$) و مقطع برش تیر یک‌طرفه در فاصله $d$ از بر ستون تعریف می‌شود.',
          solutionEn: 'Two-way punching shear is checked at $d/2$ from the column face, whereas one-way beam shear is checked at $d$.',
        },
      ],
      qualityRubric: { depth25: 25, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 10, ux5: 5 },
    },
  },

  // ==========================================================================
  // 8. f5_footing — RC-11 (Lab 17)
  // ==========================================================================
  f5_footing: {
    subtopicId: 'f5_footing',
    facultyId: 'fac05',
    code: 'RC-508',
    titleFa: 'طراحی سازه‌ای پی‌های بتن‌آرمه (منفرد، نواری، گسترده و سرشمع) — پل ژئوتکنیک و سازه',
    titleEn: 'RC Foundation Structural Design (Isolated, Strip, Mat & Pile Caps) — Geotech–Structural Bridge',
    prerequisitesFa: [
      'ظرفیت باربری خاک و نشست پی (دانشکده ژئوتکنیک `fac03`)',
      'خمش، برش یک‌طرفه و برش پانچ دوطرفه (درس‌های RC-502، RC-503 و RC-507)',
    ],
    prerequisitesEn: [
      'Soil bearing capacity & settlement (Geotechnical Faculty `fac03`)',
      'Flexure, one-way shear & two-way punching shear (RC-502, RC-503, RC-507)',
    ],
    learningObjectivesFa: [
      'تفکیک دقیق مرحله ژئوتکنیکی (تعیین ابعاد پلان $B\\times L$ با بارهای بهره‌برداری $P_D+P_L$ و کنترل هسته یک‌سوم میانی $e \\le L/6$) از مرحله سازه‌ای (ضخامت و آرماتور با فشار خالص ضریب‌دار $q_u$).',
      'تعیین ضخامت پی بدون خاموت با دو کنترل حاکم: برش یک‌طرفه در فاصله $d$ و برش پانچ دوطرفه در محیط $d/2$ پیرامون ستون.',
      'محاسبه آرماتور خمشی دوجهته در بر ستون (با حداقل $0.0018 b h$)، کنترل تنش اتکایی پای ستون به پی و حداقل ریشه‌ستون (Dowels $\\ge 0.005 A_g$).',
      'شناخت منطق انتخاب و رفتار پی‌های نواری، گسترده (Mat — تیر روی بستر الاستیک وینکلر) و سرشمع (Pile Cap — مدل دستک و مهار STM).',
    ],
    learningObjectivesEn: [
      'Strictly separate geotechnical sizing (unfactored service loads vs. $q_{\\text{all}}$ and kern $e \\le L/6$) from structural design (factored net $q_u$).',
      'Determine unreinforced footing thickness governed by one-way shear at $d$ and two-way punching shear at $d/2$.',
      'Design biaxial bottom flexural steel ($\\ge 0.0018 b h$), verify column-to-footing bearing transfer, and size minimum dowels ($0.005 A_g$).',
      'Understand selection and design models for strip footings, mat foundations (Winkler subgrade), and pile caps (Strut-and-Tie Model).',
    ],
    introductionFa:
      'پی سازه‌ای، حلقه اتصال میان دانشکده ژئوتکنیک (تنش مجاز خاک چند صد کیلوپاسکال) و دانشکده سازه بتنی (تنش فشاری ستون ۳۰ تا ۵۰ مگاپاسکال) است. یک اشتباه کلاسیک دانشجویان، قاطی کردن بارهای بهره‌برداری و ضریب‌دار در طراحی پی است! در این درس، گردش کار کامل طراحی پی منفرد و آشنایی با پی‌های نواری، گسترده و سرشمع را در کنار آزمایشگاه ۱۷ آموزش می‌دهیم.',
    introductionEn:
      'Foundations bridge high-stress concrete columns ($30\\text{–}50\\;\\text{MPa}$) to low-capacity soil ($100\\text{–}300\\;\\text{kPa}$). Separating unfactored geotechnical bearing sizing from factored RC shear/flexure design is the golden rule of foundation engineering, practiced live in Virtual Lab 17.',
    conceptualExplanationFa: [
      '۱) قانون طلایی تفکیک ژئوتکنیک از سازه: در گام ۱ (ابعاد پلان $B\\times L$)، از بارهای **بدون ضریب** ($P_s = P_D + P_L$ و $M_s$) استفاده می‌شود تا $q_{\\max} = (P_s/BL)(1 + 6e/L) \\le q_{\\text{all}}$ و خروج از مرکزیت درون هسته یک‌سوم میانی ($e \\le L/6$) بماند. در گام ۲ (ضخامت $h$ و میلگردها)، از فشار خالص رو به بالای **ضریب‌دار** ($q_u = P_u / (BL)$) استفاده می‌شود (وزن خود پی که مستقیماً روی خاک می‌نشیند خمش و برش داخلی ایجاد نمی‌کند).',
      '۲) تعیین ضخامت پی (پانچ و برش یک‌طرفه): در پی‌ها به طور معمول خاموت برشی نمی‌گذارند؛ بنابراین ضخامت $h$ باید چنان انتخاب شود که بتن به‌تنهایی هم برش پانچ دوطرفه در فاصله $d/2$ ($\\phi V_{cp}$) و هم برش تیر یک‌طرفه در فاصله $d$ از بر ستون ($\\phi V_{c1}$) را تحمل کند. یادتان باشد در ACI 318-19 ضریب اثر مقیاس $\\lambda_s$ برای پی‌های ضخیم ($d > 250\\;\\text{mm}$) بر پانچ اعمال می‌شود!',
      '۳) خمش طره‌ای، انتقال بار ستون–پی و پوشش ۷۵ میلی‌متری: هر بال پی مانند یک تیر طره‌ای وارونه تحت فشار روبه‌بالای $q_u$ خم می‌شود که حداکثر لنگر آن در بر ستون رخ می‌دهد و آرماتور کششی در **زیر پی** قرار می‌گیرد (پوشش خالص زیر آرماتور روی بتن مگر حداقل $75\\;\\text{mm}$). در محل نشستن ستون روی پی، مقاومت اتکایی بتن پی به لطف محصورشدگی اطراف تا $\\sqrt{A_2/A_1} \\le 2.0$ تقویت می‌شود و حداقل $0.005 A_{g,\\text{col}}$ آرماتور ریشه‌ستون (Dowels) برای اتصال الزامی است.',
      '۴) پی‌های نواری، گسترده (Mat) و سرشمع (Pile Cap): وقتی سطح کل پی‌های منفرد از ۵۰٪ زیربنا عبور کند یا خاک ناهمگن باشد، پی نواری یا گسترده (رادیه — مدل‌شده با فنرهای بستر وینکلر $k_s$) اقتصادی‌تر و ایمن‌تر است. در پی‌های عمیق، سرشمع (Pile Cap) معمولاً یک عضو کوتاه و عمیق (D-Region) است که انتقال نیرو از ستون به سر شمع‌ها با «مدل دستک و مهار (Strut-and-Tie, ACI 318 Ch. 23)» بسیار دقیق‌تر از خمش معمولی مدل می‌شود.',
    ],
    conceptualExplanationEn: [
      '1) Golden Rule — Geotech vs. Structural Loads: Step 1 uses **unfactored** service loads ($P_D+P_L, M_s$) to size footprint $B\\times L$ against $q_{\\text{all}}$ and keep $e \\le L/6$. Step 2 uses **factored net** upward pressure $q_u = P_u/(BL)$ to design thickness and steel.',
      '2) Footing Depth via Shear & Punching: Isolated footings omit stirrups, so effective depth $d$ is sized for concrete to carry both two-way punching at $d/2$ (including ACI 318-19 $\\lambda_s$) and one-way beam shear at $d$.',
      '3) Cantilever Flexure, Bearing Transfer & 75 mm Cover: Upward $q_u$ bends the pad upward, putting main steel on the bottom with $75\\;\\text{mm}$ minimum earth-cast cover. Footing bearing benefits from $\\sqrt{A_2/A_1} \\le 2.0$ confinement, backed by minimum dowels $0.005 A_{g,\\text{col}}$.',
      '4) Strip, Mat & Pile-Cap Systems: When isolated pads exceed ~50% of building footprint, switch to strip or Winkler-spring mat foundations. Deep rigid pile caps act as D-regions best designed via ACI 318 Chapter 23 Strut-and-Tie Models (STM).',
    ],
    definitions: [
      {
        termFa: 'هسته یک‌سوم میانی پی ($e \\le L/6$)',
        termEn: 'Middle-Third Kern ($e \\le L/6$)',
        defFa: 'شرط ماندن کل سطح زیر پی در فشار ($q_{\\min} \\ge 0$) بدون جداشدگی از خاک زیر بار بهره‌برداری.',
        defEn: 'Condition ensuring full footing contact in compression ($q_{\\min} \\ge 0$) without soil uplift.',
      },
      {
        termFa: 'آرماتور ریشه‌ستون (Interface Dowels)',
        termEn: 'Column–Footing Interface Dowels',
        defFa: 'آرماتورهای انتظار با حداقل مساحت $0.005 A_{g,\\text{col}}$ و حداقل ۴ میلگرد که نیروی فشاری مازاد یا کشش زلزله را از ستون به پی منتقل می‌کنند.',
        defEn: 'Minimum $0.005 A_{g,\\text{col}}$ (at least 4 bars) transferring bearing overload and uplift between column and footing.',
      },
    ],
    formulas: [
      {
        nameFa: 'تنش سرویس خاک و کنترل پانچ و برش یک‌طرفه پی منفرد',
        nameEn: 'Service Soil Bearing, Punching Shear & One-Way Beam Shear',
        latex: 'q_{\\max} = \\frac{P_s}{B L}\\left(1 + \\frac{6 e}{L}\\right) \\le q_{\\text{all}}, \\qquad V_{u1} = q_u B\\left(\\frac{L-c_1}{2} - d\\right) \\le 0.75(0.17\\sqrt{f\'_c} B d)',
        symbolsFa: '$P_s = P_D + P_L$ (سرویس بدون ضریب)، $q_u = P_u / (BL)$ (ضریب‌دار خالص)، $d = h - 75 - d_b$.',
        symbolsEn: '$P_s$: unfactored service load, $q_u$: factored net pressure, $d \\approx h - 95\\;\\text{mm}$.',
      },
      {
        nameFa: 'مقاومت اتکایی ستون روی پی (ACI 318-19 §22.8) و حداقل ریشه‌ستون',
        nameEn: 'Column–Footing Bearing Transfer & Minimum Dowel Area',
        latex: '\\phi P_{nb,\\text{ftg}} = 0.65\\left(0.85 f\'_c A_1\\right)\\min\\left(2.0,\\; \\sqrt{\\frac{A_2}{A_1}}\\right), \\qquad A_{s,\\text{dowel}} \\ge 0.005\\,A_{g,\\text{col}}',
        symbolsFa: '$A_1 = c_1 c_2$: سطح مقطع ستون، $A_2$: مساحت قاعده هرم گسترش ۲:۱ در کف پی.',
        symbolsEn: '$A_1$: column footprint, $A_2$: lower base of 2H:1V frustum inside footing.',
      },
    ],
    units: [
      { quantityFa: 'ظرفیت باربری مجاز $q_{\\text{all}}$ و فشار خالص $q_u$', quantityEn: 'Soil Bearing & Net Factored Pressure', siUnit: 'kPa', noteFa: '$1\\;\\text{kgf/cm}^2 \\approx 98.1\\;\\text{kPa} \\approx 0.1\\;\\text{MPa}$', noteEn: '$100\\;\\text{kPa} = 100\\;\\text{kN/m}^2$' },
      { quantityFa: 'پوشش بتنی زیر پی $c_c$', quantityEn: 'Earth-Cast Cover', siUnit: 'mm', noteFa: 'حداقل آیین‌نامه در تماس با خاک یا بتن مگر: $75\\;\\text{mm}$', noteEn: 'ACI minimum cast against earth: $75\\;\\text{mm}$' },
    ],
    workedExample: {
      titleFa: 'طراحی کامل پی منفرد $2.6\\times 2.8\\;\\text{m}$ با بار محوری و لنگر واژگونی (آزمایشگاه ۱۷)',
      titleEn: 'Complete Isolated RC Footing Design with Overturning Moment (Lab 17)',
      givenFa: 'ستون $450\\times 450\\;\\text{mm}$ ($f\'_{c,\\text{col}}=35\\;\\text{MPa}$) با $P_D=900\\;\\text{kN}$، $P_L=450\\;\\text{kN}$ و $M_s=110\\;\\text{kN}\\cdot\\text{m}$ روی خاکی با $q_{\\text{all}} = 240\\;\\text{kPa}$ قرار دارد. پی به ابعاد $B=2.6\\;\\text{m}$، $L=2.8\\;\\text{m}$، $h=600\\;\\text{mm}$ ($f\'_c=28\\;\\text{MPa}, f_y=400\\;\\text{MPa}$, پوشش $75\\;\\text{mm}$) را کنترل کنید.',
      givenEn: 'A $450\\times 450\\;\\text{mm}$ column carries $P_D=900, P_L=450\\;\\text{kN}, M_s=110\\;\\text{kN}\\cdot\\text{m}$ on soil $q_{\\text{all}}=240\\;\\text{kPa}$. Check footing $2.6\\times 2.8\\;\\text{m}$, $h=600\\;\\text{mm}$, $f\'_c=28\\;\\text{MPa}$.',
      steps: [
        { fa: 'گام ۱ (ژئوتکنیک با بار سرویس $P_s = 1350\\;\\text{kN}$):', en: 'Step 1 — Geotechnical bearing check ($P_s = 1350\\;\\text{kN}$):', latex: 'e = \\frac{110}{1350} = 0.081\\;\\text{m} \\le \\frac{2.8}{6} = 0.467\\;\\text{m},\\qquad q_{\\max} = \\frac{1350}{7.28}\\left(1 + \\frac{6(0.081)}{2.8}\\right) = 217.8\\;\\text{kPa} \\le 240\\;\\text{kPa}\\;(\\text{OK})' },
        { fa: 'گام ۲ (پانچ دوطرفه با $P_u = 1.2(900)+1.6(450)=1800\\;\\text{kN}$ و $d = 600-75-20 = 505\\;\\text{mm}$):', en: 'Step 2 — Two-way punching shear at $d/2$ (with ACI 318-19 $\\lambda_s = 0.814$):', latex: 'b_0 = 4(450+505)=3820\\;\\text{mm},\\quad V_{up} = 1800 - 247.3(0.955)^2 = 1574\\;\\text{kN} \\le \\phi V_{cp} = 2059\\;\\text{kN}\\;(\\text{DCR}=0.76)' },
        { fa: 'گام ۳ (برش یک‌طرفه در فاصله $d$ و آرماتور خمشی طولی + ریشه‌ستون):', en: 'Step 3 — One-way shear, flexural steel & dowels:', latex: 'V_{u1} = 456\\;\\text{kN} \\le \\phi V_{c1} = 886\\;\\text{kN},\\quad A_{s,L} = \\max(2690,\\; 2808) = 2808\\;\\text{mm}^2,\\quad A_{s,\\text{dowel}} \\ge 0.005(450^2)=1013\\;\\text{mm}^2' },
      ],
      answerFa: 'باربری خاک ($218 \\le 240\\;\\text{kPa}$)، پانچ ($\\text{DCR}=0.76$) و برش یک‌طرفه ($\\text{DCR}=0.51$) همگی ایمن‌اند؛ حداقل آرماتور افت ($2808\\;\\text{mm}^2$, مثلاً $12\\varnothing 18$) و حداقل ۴ ریشه‌ستون ($\\ge 1013\\;\\text{mm}^2$) تأمین می‌شود.',
      answerEn: 'Bearing ($218 \\le 240\\;\\text{kPa}$), punching ($\\text{DCR}=0.76$), and one-way shear ($\\text{DCR}=0.51$) all pass; shrinkage steel ($2808\\;\\text{mm}^2$) and dowels ($\\ge 1013\\;\\text{mm}^2$) govern detailing.',
    },
    diagramType: 'conc_footing_shear',
    diagramCaptionFa: 'مقاطع بحرانی برش یک‌طرفه ($d$)، پانچ دوطرفه ($d/2$) و خمش طره‌ای در بر ستون پی منفرد بتن‌آرمه.',
    diagramCaptionEn: 'Critical one-way ($d$), punching ($d/2$), and cantilever flexure sections in an isolated RC footing.',
    commonMistakesFa: [
      'تقسیم کردن بار ضریب‌دار $P_u$ بر ظرفیت مجاز خاک $q_{\\text{all}}$! این کار پی را حدود ۴۰٪ بی‌دلیل بزرگ می‌کند؛ $q_{\\text{all}}$ همیشه با بار بدون ضریب $P_s$ مقایسه می‌شود.',
      'قرار دادن پوشش بتنی ۴۰ میلی‌متری به جای ۷۵ میلی‌متری در زیر آرماتورهای پی در تماس با خاک و رطوبت زیرزمینی.',
      'فراموش کردن اعمال ضریب اثر مقیاس $\\lambda_s$ در ACI 318-19 برای پی‌های ضخیم ($d > 250\\;\\text{mm}$).',
    ],
    commonMistakesEn: [
      'Dividing factored $P_u$ by allowable soil capacity $q_{\\text{all}}$ instead of service $P_s$.',
      'Using $40\\;\\text{mm}$ beam cover instead of $75\\;\\text{mm}$ earth-cast footing cover.',
      'Omitting the ACI 318-19 size-effect factor $\\lambda_s$ on thick footings ($d > 250\\;\\text{mm}$).',
    ],
    practicalNotesFa: [
      'در آزمایشگاه ۱۷ (زیر همین درس) ببینید چطور کاهش ضخامت $h$ از $600$ به $400\\;\\text{mm}$ یا افزایش لنگر $M_s$ بلافاصله پانچ یا هسته یک‌سوم میانی را قرمز می‌کند.',
    ],
    practicalNotesEn: [
      'In Lab 17 below, drop thickness $h$ from $600$ to $400\\;\\text{mm}$ or raise $M_s$ to watch punching shear or middle-third uplift trigger instantly.',
    ],
    exercises: [
      {
        id: 'rc11_ex1',
        questionFa: 'چرا در پی‌های منفرد، وزن خود پی ($W_{\\text{ftg}}$) در کنترل تنش خاک ($q_{\\max} \\le q_{\\text{all,gross}}$) لحاظ می‌شود اما در محاسبه لنگر و برش سازه‌ای پی ($q_u$) وارد نمی‌شود؟',
        questionEn: 'Why is footing self-weight included in gross soil bearing checks yet omitted from structural net pressure $q_u$ for flexure and shear?',
        solutionFa: 'وزن خود پی به صورت یکنواخت مستقیماً توسط عکس‌العمل خاک درست در زیر همان نقطه خنثی می‌شود؛ بنابراین هیچ برش یا لنگر طره‌ای در بدنه پی تولید نمی‌کند، اما فشار وارد بر خاک زیرین را افزایش می‌دهد.',
        solutionEn: 'Self-weight is locally balanced point-by-point by upward soil reaction directly beneath it, creating zero internal shear or bending while still loading the underlying soil.',
      },
    ],
    summaryFa:
      'طراحی مطمئن پی بتن‌آرمه از دو مرحله جداگانه پیروی می‌کند: کنترل ژئوتکنیکی با بار سرویس و طراحی سازه‌ای (پانچ $d/2$، برش $d$، خمش، ریشه‌ستون و پوشش $75\\;\\text{mm}$) با فشار خالص ضریب‌دار $q_u$.',
    summaryEn:
      'Sound RC foundation design separates unfactored geotechnical bearing sizing from factored structural punching, one-way shear, cantilever flexure, dowels, and $75\\;\\text{mm}$ cover.',
    references: [
      'Wight, J. K. — Reinforced Concrete: Mechanics and Design (Ch. 15: Footings)',
      'ACI 318-19 Chapter 13 (Foundations) & Chapter 23 (Strut-and-Tie for Pile Caps)',
      'Das, B. M. — Principles of Foundation Engineering; مبحث هفتم و نهم مقررات ملی ساختمان ایران',
    ],
    recommendedCalcId: 'concrete_lab',
    recommendedConcreteMode: 'rc_beam_shear',
    academicExt: {
      lastReviewedDate: '2026-12-03',
      standardDisclaimerFa:
        'آزمایشگاه ۱۷ پی منفرد مستطیلی را بر اساس ACI 318-19 مدل می‌کند؛ در پی‌های گسترده و سرشمع‌ها برهم‌کنش خاک–سازه، نشست تفاضلی و مدل دستک و مهار (STM) باید جداگانه تحلیل شوند.',
      standardDisclaimerEn:
        'Lab 17 models isolated rectangular footings per ACI 318-19; mat foundations and pile caps require soil–structure interaction and STM verification.',
      interactiveSandboxType: 'concrete_rc_members_lab',
      interactiveSandboxDefaultTab: 'rc_footing_lab17',
      bibliographyIds: ['bib_wight_macgregor', 'bib_mccormac_brown', 'bib_darwin_nilson', 'bib_aci_portal', 'bib_iran_inbr9'],
      physicalInterpretationFa:
        'پی مانند یک کفش برفی برای ستون است: همان‌طور که کفش برفی وزن فرد را روی سطح گسترده پخش می‌کند تا در برف فرو نرود، پی نیروی متمرکز ستون را پخش می‌کند و ضخامت پی باید آن‌قدر قوی باشد که پاشنه ستون از وسط کفش سوراخ (پانچ) نشود!',
      physicalInterpretationEn:
        'A footing acts like a snowshoe under a column—spreading concentrated force over soft soil while staying thick enough that the column cannot punch through the middle.',
      tieredExercises: [
        {
          id: 'rc11_q1',
          category: 'quiz',
          categoryFa: 'آزمون پی‌های بتن‌آرمه RC-11',
          categoryEn: 'RC-11 Foundation Quiz',
          questionFa: 'برای تعیین مساحت پلان پی منفرد ($B \\times L$) با استفاده از ظرفیت باربری مجاز خاک ($q_{\\text{all}}$) از کدام بار ستون استفاده می‌شود؟',
          questionEn: 'Which column load is used with allowable soil bearing capacity $q_{\\text{all}}$ to size footing area $B \\times L$?',
          optionsFa: [
            'بار ضریب‌دار نهایی ($1.2D + 1.6L$)',
            'بار بهره‌برداری بدون ضریب ($D + L$)',
            'دو برابر بار مرده ($2.0D$)',
            'فقط بار زنده ($L$)',
          ],
          optionsEn: [
            'Factored ultimate load ($1.2D + 1.6L$)',
            'Unfactored service load ($D + L$)',
            'Twice dead load ($2.0D$)',
            'Live load only ($L$)',
          ],
          correctIndex: 1,
          solutionFa: 'چون $q_{\\text{all}}$ قبلاً دارای ضریب اطمینان ژئوتکنیکی (معمولاً $FS \\approx 3$) است، باید با بار بهره‌برداری بدون ضریب ($D+L$) مقایسه شود.',
          solutionEn: 'Allowable bearing stress $q_{\\text{all}}$ already incorporates geotechnical factor of safety and must be paired with unfactored service loads ($D+L$).',
        },
      ],
      qualityRubric: { depth25: 25, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 10, ux5: 5 },
    },
  },
};
