import type { AcademicModuleMetadata, LessonVisualFigure } from '../../university_lessons_types';

export interface Fac02IndeterminateBeamUpgrade {
  visualFigures: LessonVisualFigure[];
  academicExt: AcademicModuleMetadata;
}

export const FAC02_INDETERMINATE_BEAM_UPGRADES: Record<
  'f2_force_method' | 'f2_disp_method' | 'f2_slope_deflection' | 'f2_moment_dist',
  Fac02IndeterminateBeamUpgrade
> = {
  f2_force_method: {
    visualFigures: [
      {
        src: '/images/mechanics/mech_beam_bending_rig.webp',
        titleFa: 'آزمایشگاه خمش تیر نامعین و مقایسه آزادسازی تکیه‌گاه اضافی',
        titleEn: 'Laboratory Flexural Rig Comparing Primary vs. Redundant Restraints',
        captionFa:
          'در یک تیر یک‌سرگیردار–یک‌سرغلتکی ($D_s = 1$)، تکیه‌گاه غلتکی B جلوی تغییرمکان $\\Delta_{10}$ ناشی از بار، نشست یا گرادیان حرارتی را می‌گیرد و واکنش $R_B$ را تولید می‌کند.',
        captionEn:
          'In a propped cantilever ($D_s = 1$), roller B restrains primary deflection $\\Delta_{10}$ caused by loads, settlements, or thermal gradients, mobilizing redundant reaction $R_B$.',
        kind: 'lab_setup',
      },
    ],
    academicExt: {
      lastReviewedDate: '2026-11-29',
      standardDisclaimerFa:
        'این درسنامه آموزشی بر پایه تحلیل خطی–کشسان سازه‌های نامعین (مباحث ۳۱ تا ۴۲ نقشه راه) است؛ در پروژه‌های واقعی، ترکیب بارها، ترک‌خوردگی مقاطع بتنی و ضوابط طراحی باید بر اساس آیین‌نامه‌های معتبر (ASCE/ACI/AISC/مبحث ۶، ۹، ۱۰) کنترل شوند.',
      standardDisclaimerEn:
        'Educational linear-elastic analysis module (Curriculum Topics 31–42); real structures require code load combinations, cracked-section checks, and licensed design review.',
      interactiveSandboxType: 'indeterminate_classical',
      interactiveSandboxDefaultTab: 'force_method',
      beforeYouStartPrereqs: [
        {
          id: 'pre_fm_release',
          conceptFa: 'تشخیص درجه نامعینی $D_s$ و آزادسازی ایمن قید اضافی بدون مکانیسم',
          conceptEn: 'Safe Redundant Selection Without Creating a Mechanism',
          quickCheckFa: 'اگر در یک تیر یک‌سرگیردار (A) و یک‌سرغلتک (B)، لنگر تکیه‌گاه A را حذف و تبدیل به مفصل کنیم، آیا سازه پایه پایدار است؟',
          quickCheckEn: 'In a propped cantilever (fixed A, roller B), if fixed-end moment $M_A$ is released into a pin at A, is the primary structure stable?',
          remedialTitleFa: 'مرور سریع: دو سازه پایه مجاز در تیر $D_s=1$',
          remedialTitleEn: 'Quick Refresher: Valid Primary Determinate Releases',
          remedialBodyFa:
            'بله! حذف $M_A$ یک «تیر ساده A–B» می‌سازد و حذف $R_B$ یک «طره A–B» می‌سازد؛ هر دو معین و پایدارند. اما حذف هر دو قید افقی یا ایجاد دو مفصل هم‌خط سازه را ناپایدار می‌کند.',
          remedialBodyEn:
            'Yes! Releasing $M_A$ leaves a stable simple beam AB, while releasing $R_B$ leaves a stable cantilever AB.',
          remedialLatex: 'D_s = r - 3 = 4 - 3 = 1 \\implies \\text{Simple Beam or Cantilever}',
        },
        {
          id: 'pre_fm_sign',
          conceptFa: 'تطابق علامت جابه‌جایی $\\Delta_{10}$، انعطاف‌پذیری $f_{11}$ و تقارن ماکسول–بتی ($f_{ij}=f_{ji}$)',
          conceptEn: 'Consistent Sign Convention & Maxwell–Betti Flexibility Symmetry',
          quickCheckFa: 'چرا در ماتریس انعطاف‌پذیری سازه‌های خطی–کشسان همواره $f_{12} = f_{21}$ برقرار است؟',
          quickCheckEn: 'Why does $f_{12} = f_{21}$ always hold in a linear-elastic flexibility matrix $[F]$?',
          remedialTitleFa: 'مرور سریع: قضیه تقارن ماکسول–بتی و انتگرال کار مجازی',
          remedialTitleEn: 'Quick Refresher: Maxwell–Betti Reciprocity',
          remedialBodyFa:
            'زیرا $f_{12} = \\int \\frac{m_1(x)\\,m_2(x)}{EI}\\,dx = \\int \\frac{m_2(x)\\,m_1(x)}{EI}\\,dx = f_{21}$! همچنین $\\Delta_{10}$ و $f_{11}$ هر دو در جهت مثبت فرض‌شده برای مجهول $X_1$ مثبت شمارش می‌شوند.',
          remedialBodyEn:
            'Because the virtual-work integrand $m_1(x)m_2(x)/EI$ is commutative, guaranteeing symmetric $[F]$ matrices.',
          remedialLatex: 'f_{12} = \\int \\frac{m_1 m_2}{EI}\\,dx = f_{21} > 0\\;(\\text{diagonal } f_{ii} > 0)',
        },
      ],
      formulaDetails: [
        {
          formulaIndex: 0,
          derivationFa:
            'در سازه پایه معین و خطی، برهم‌نهی جابه‌جایی ناشی از بار خارجی $\\Delta_{0}$، تغییرات حرارتی $\\Delta_{0T}$، خطای ساخت $\\Delta_{0e}$ و سهم نیروهای اضافی $[F]\\{X\\}$ باید با جابه‌جایی تکیه‌گاهی واقعی $\\Delta_s$ برابر شود: $\\mathbf{F}\\mathbf{X} + \\mathbf{\\Delta}_0 + \\mathbf{\\Delta}_{0T} + \\mathbf{\\Delta}_{0e} = \\mathbf{\\Delta}_s$.',
          derivationEn:
            'Linear superposition in the released primary structure enforces total displacement compatibility $[F]\\{X\\} + \\{\\Delta_0\\} + \\{\\Delta_{0T}\\} + \\{\\Delta_{0e}\\} = \\{\\Delta_s\\}$ at each redundant coordinate.',
          assumptionsFa: [
            'رفتار خطی–کشسان مصالح (قانون هوک) و اصل برهم‌نهی معتبر است',
            'سازه پایه پس از آزادسازی $D_s$ مجهول کاملاً پایدار هندسی باقی می‌ماند',
          ],
          assumptionsEn: [
            'Linear-elastic material and small-displacement superposition hold',
            'Primary structure remains geometrically stable after releasing $D_s$ redundants',
          ],
          limitationsFa: [
            'برای درجه نامعینی بالا ($D_s > 3$) محاسبه دستی $[F]^{-1}$ طولانی می‌شود و روش تغییرمکان یا ماتریس سختی ترجیح دارد',
          ],
          limitationsEn: [
            'Manual $[F]^{-1}$ inversion becomes cumbersome when $D_s > 3$, favoring displacement/stiffness methods',
          ],
          standardBasis: 'Method of Consistent Deformation & Generalized Compatibility',
        },
        {
          formulaIndex: 1,
          derivationFa:
            'با قضیه کار مجازی، ضریب انعطاف‌پذیری و جابه‌جایی گرمای غیریکنواخت یا خطای طولی عضو خرپا عبارت‌اند از: $f_{ij}=\\int \\frac{m_i m_j}{EI}\\,dx + \\sum \\frac{n_i n_j L}{EA}$، $\\Delta_{iT} = \\int m_i\\frac{\\alpha(T_{\\text{bot}}-T_{\\text{top}})}{h}\\,dx + \\sum n_i(\\alpha\\Delta T_{\\text{avg}}L)$ و برای خطای ساخت طول $\\pm e$: $\\Delta_{ie} = \\sum n_i e$.',
          derivationEn:
            'Unit-load virtual work gives flexibility $f_{ij}$, thermal-gradient curvature distortion $\\alpha(T_{\\text{bot}}-T_{\\text{top}})/h$, uniform axial thermal elongation $\\alpha\\Delta T_{\\text{avg}}L$, and fabrication mismatch $\\sum n_i e$.',
          assumptionsFa: [
            'مقطع تیر منشوری با ارتفاع کل $h$ و توزیع خطی دما در ارتفاع مقطع',
            'صرف‌نظر از تغییرشکل برشی در مقایسه با خمش ($L/h \\ge 6$)',
          ],
          assumptionsEn: [
            'Linear thermal gradient across uniform depth $h$',
            'Slender flexural members ($L/h \\ge 6$) with negligible shear deformation',
          ],
          limitationsFa: [
            'در سازه‌های معین ($D_s = 0$) تغییرات دما و خطای ساخت تغییرشکل ایجاد می‌کنند اما هیچ تنش و واکنش اضافی نمی‌سازند ($X=0$)',
          ],
          limitationsEn: [
            'Determinate systems ($D_s=0$) deform freely under temperature/fabrication error without locked-in forces',
          ],
          standardBasis: 'Virtual Work Flexibility, Thermal & Fabrication Formulations',
        },
      ],
      physicalInterpretationFa:
        'تفاوت بنیادین سازه نامعین با سازه معین در «تنش‌های خودتعادل (Self-Equilibrating Stresses)» است: اگر در یک تیر معین تکیه‌گاهی نشست کند یا بخش پایینی تیر $40^\\circ\\text{C}$ گرم‌تر شود، تیر آزادانه کج می‌شود و هیچ لنگر اضافه‌ای نمی‌گیرد. اما در سازه نامعین، قیدهای اضافی مانع از کرنش آزاد حرارتی یا نشست بدون مقاومت می‌شوند؛ بنابراین هرچه سختی خمشی $EI$ بیشتر و دهانه کوتاه‌تر باشد ($f_{11} \\propto L^3/EI$)، نیروی القایی ناشی از نشست یا دما به‌مراتب شدیدتر خواهد بود!',
      physicalInterpretationEn:
        'Unlike determinate structures that move as rigid/unrestrained bodies under settlements or thermal gradients, indeterminate restraints lock in self-equilibrating forces proportional to flexural stiffness ($EI/L^3$).',
      methodComparisonFa:
        'روش نیرو بر پایه «تعادل در سازه پایه + سازگاری تغییرشکل‌ها $[F]\\{X\\}=-\\{\\Delta_0\\}$» بنا شده و برای تیرهای $D_s=1$ تا $2$ یا خرپاهای دارای ۱–۲ عضو اضافی ($n_i$ خطای ساخت) بسیار سریع و شهودی است. در مقابل، روش تغییرمکان بر پایه «سازگاری اولیه گره‌ها + تعادل گرهی $[K]\\{d\\}=\\{F\\}$» بوده، انتخاب دلخواه ندارد و برای قاب‌های چندطبقه ($D_s \\gg D_k$) بسیار کارآمدتر است.',
      methodComparisonEn:
        'The Force Method enforces compatibility on $D_s$ arbitrary primary releases and excels at low-$D_s$ beams or redundant truss fabrication checks, whereas the Displacement Method establishes unique equilibrium equations on $D_k$ nodal DOFs for systematic software execution.',
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'مثال ۱ (مقدماتی): تیر یک‌سرگیردار–یک‌سرغلتکی ($D_s=1$) تحت بار گسترده',
          levelEn: 'Example 1 (Basic): Propped Cantilever ($D_s=1$) Under Uniform Load',
          standardBasisFa: 'مبحث ۳۲ — سازه پایه طره و سازگاری نقطه B',
          standardBasisEn: 'Topic 32 — Cantilever Primary & Zero-Deflection Compatibility',
          titleFa: 'استخراج دقیق واکنش $R_B = \\frac{3}{8}wL$ و لنگر گیرداری $M_A$',
          titleEn: 'Deriving $R_B = \\frac{3}{8}wL$ and Fixed-End Moment $M_A$',
          givenFa: 'تیر AB به طول $L = 6.0\\;\\text{m}$ ($EI$ ثابت) در A گیردار و در B روی غلتک است و بار گسترده رو به پایین $w = 12.0\\;\\text{kN/m}$ حمل می‌کند.',
          givenEn: 'Beam AB ($L = 6.0\\;\\text{m}$, constant $EI$) is fixed at A, roller-supported at B, carrying downward UDL $w = 12.0\\;\\text{kN/m}$.',
          assumptionsFa: ['واکنش $X_1 = R_B$ رو به بالا مثبت است', 'تکیه‌گاه B بدون نشست ($\\Delta_{1s} = 0$)'],
          assumptionsEn: ['Redundant $X_1 = R_B$ positive upward', 'Zero support settlement at B'],
          steps: [
            {
              fa: 'گام ۱: تغییرمکان بار واقعی و ضریب انعطاف‌پذیری در طره معین AB',
              en: 'Step 1: Primary tip deflection and unit-load flexibility at B',
              latex: '\\Delta_{10} = -\\frac{wL^4}{8EI}, \\qquad f_{11} = +\\frac{L^3}{3EI}',
            },
            {
              fa: 'گام ۲: حل معادله سازگاری و جایگذاری عددها',
              en: 'Step 2: Solve compatibility condition',
              latex: '\\Delta_{10} + f_{11}R_B = 0 \\implies R_B = \\frac{3}{8}wL = \\frac{3}{8}(12)(6) = +27.0\\;\\text{kN}',
            },
            {
              fa: 'گام ۳: کنترل تعادل قائم و لنگر در ریشه A',
              en: 'Step 3: Equilibrium check for $R_A$ and $M_A$',
              latex: 'R_A = 12(6) - 27 = 45.0\\;\\text{kN},\\quad M_A^{\\text{CCW}} = \\frac{12(6)^2}{2} - 27(6) = +54.0\\;\\text{kN}\\cdot\\text{m}\\;(\\text{Hogging})',
            },
          ],
          answerFa: 'پاسخ نهایی: $R_B = 27.0\\;\\text{kN}$، $R_A = 45.0\\;\\text{kN}$ و لنگر منفی تکیه‌گاه A برابر $54.0\\;\\text{kN}\\cdot\\text{m}$ است (تراز کل: $27+45=72\\;\\text{kN}$).',
          answerEn: 'Answer: $R_B=27.0\\;\\text{kN}$, $R_A=45.0\\;\\text{kN}$, and hogging fixed-end moment $|M_A|=54.0\\;\\text{kN}\\cdot\\text{m}$.',
        },
        {
          level: 'intermediate',
          levelFa: 'مثال ۲ (متوسط — مباحث ۳۹ و ۴۰): ترکیب هم‌زمان بار، نشست تکیه‌گاه و گرادیان دما',
          levelEn: 'Example 2 (Intermediate — Topics 39 & 40): Combined UDL, Settlement & Thermal Gradient',
          standardBasisFa: 'مباحث ۳۹ و ۴۰ — تحلیل هم‌زمان اثر محیطی و جابه‌جایی تکیه‌گاه',
          standardBasisEn: 'Topics 39–40 — Combined Settlement & Thermal Compatibility',
          titleFa: 'تحلیل تیر یک‌سرگیردار با نشست $\\delta_B=15\\;\\text{mm}$ و اختلاف دمای $\\Delta T = +40^\\circ\\text{C}$',
          titleEn: 'Propped Cantilever Under $\\delta_B = 15\\;\\text{mm}$ Settlement & $\\Delta T = +40^\\circ\\text{C}$ Gradient',
          givenFa: 'در همان تیر مثال ۱ ($L=6\\;\\text{m}, w=12\\;\\text{kN/m}$) فرض کنید $EI = 30000\\;\\text{kN}\\cdot\\text{m}^2$، ارتفاع مقطع $h = 0.40\\;\\text{m}$ و ضریب انبساط حرارتی $\\alpha = 1.2\\times 10^{-5}/^\\circ\\text{C}$ باشد. تکیه‌گاه B به اندازه $\\delta_B = 15\\;\\text{mm}$ به پایین نشست کرده و کف تیر $40^\\circ\\text{C}$ گرم‌تر از بالای تیر است ($\\Delta T = T_{\\text{bot}}-T_{\\text{top}} = +40^\\circ\\text{C}$).',
          givenEn: 'Using Beam 1 ($L=6\\;\\text{m}, w=12\\;\\text{kN/m}$), set $EI=30000\\;\\text{kN}\\cdot\\text{m}^2$, depth $h=0.40\\;\\text{m}$, $\\alpha=1.2\\times 10^{-5}/^\\circ\\text{C}$, downward roller settlement $\\delta_B = 15\\;\\text{mm}$, and thermal gradient $\\Delta T = T_{\\text{bot}}-T_{\\text{top}} = +40^\\circ\\text{C}$.',
          assumptionsFa: ['توزیع خطی دما در ارتفاع مقطع $h$', 'تغییرمکان و نیروی رو به بالا مثبت است'],
          assumptionsEn: ['Linear cross-sectional temperature gradient', 'Upward displacement and reaction positive'],
          steps: [
            {
              fa: 'گام ۱: محاسبه ضریب انعطاف‌پذیری $f_{11}$ و خیز بار واقعی $\\Delta_{10,\\text{load}}$',
              en: 'Step 1: Compute flexibility $f_{11}$ and load tip deflection',
              latex: 'f_{11}=\\frac{6^3}{3(30000)} = 0.0024\\;\\text{m/kN} = 2.40\\;\\text{mm/kN}, \\qquad \\Delta_{10,\\text{load}} = -\\frac{12(6)^4}{8(30000)} = -64.80\\;\\text{mm}',
            },
            {
              fa: 'گام ۲: خیز حرارتی طره آزاد (گرمای بیشتر کف تیر $\\Rightarrow$ انحنای لبخندی رو به بالا!)',
              en: 'Step 2: Free thermal deflection (hotter bottom curls cantilever tip UPWARD)',
              latex: '\\Delta_{10,\\text{therm}} = \\int_0^L (L-x)\\frac{\\alpha\\Delta T}{h}\\,dx = +\\frac{\\alpha\\Delta T\\,L^2}{2h} = +\\frac{1.2\\times 10^{-5}(40)(36)}{2(0.40)} = +21.60\\;\\text{mm}',
            },
            {
              fa: 'گام ۳: حل معادله سازگاری کل برای $\\Delta_{1s} = -15.0\\;\\text{mm}$',
              en: 'Step 3: Solve total compatibility for prescribed settlement $\\Delta_{1s} = -15.0\\;\\text{mm}$',
              latex: '(-64.80 + 21.60) + 2.40\\,R_B = -15.0 \\implies 2.40\\,R_B = 28.20 \\implies R_B = +11.75\\;\\text{kN}',
            },
            {
              fa: 'گام ۴: تفکیک سهم‌ها و کنترل لنگر تکیه‌گاه گیردار $M_A$',
              en: 'Step 4: Decompose contributions and verify support moment $M_A$',
              latex: 'R_B = \\underbrace{27.0}_{\\text{Load}} \\;\\underbrace{-9.00}_{\\text{Thermal}} \\;\\underbrace{-6.25}_{\\text{Settlement}} = 11.75\\;\\text{kN}, \\qquad M_A^{\\text{CCW}} = 216 - 11.75(6) = +145.5\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
          answerFa: 'پاسخ نهایی: نشست و گرم‌شدن کف تیر، واکنش $R_B$ را از $27.0$ به $11.75\\;\\text{kN}$ کاهش دادند و در عوض لنگر منفی روی تکیه‌گاه A از $54.0$ به $145.5\\;\\text{kN}\\cdot\\text{m}$ افزایش یافت! این اعداد را دقیقاً با دکمه‌های «آزمایشگاه تیر نامعین» در بالای صفحه بررسی کنید.',
          answerEn: 'Answer: Combined settlement and thermal curl drop $R_B$ from $27.0$ to $11.75\\;\\text{kN}$ while nearly tripling hogging moment $|M_A|$ from $54.0$ to $145.5\\;\\text{kN}\\cdot\\text{m}$—check this directly in the interactive lab above!',
        },
        {
          level: 'advanced',
          levelFa: 'مثال ۳ (پیشرفته — مباحث ۳۳ و ۴۱): حل ماتریسی $2\\times 2$ تیر پیوسته سه دهانه ($D_s = 2$)',
          levelEn: 'Example 3 (Advanced — Topics 33 & 41): Matrix $2\\times 2$ Force Method on 3-Span Beam ($D_s=2$)',
          standardBasisFa: 'مبحث ۳۳ — نامعینی درجه ۲ و ماتریس ماکسول–بتی $[F]_{2\\times 2}$',
          standardBasisEn: 'Topic 33 — $D_s=2$ Compatibility & Symmetric Flexibility Matrix',
          titleFa: 'تحلیل تیر پیوسته سه دهانه $A\\text{-}B\\text{-}C\\text{-}D$ با آزادسازی $R_B$ و $R_C$',
          titleEn: 'Solving 3-Equal-Span Continuous Beam ($L=15\\;\\text{m}$) via 2 Redundants $R_B, R_C$',
          givenFa: 'تیر پیوسته $A\\text{-}B\\text{-}C\\text{-}D$ با سه دهانه برابر $s = 5.0\\;\\text{m}$ (طول کل $L = 3s = 15.0\\;\\text{m}$، سختی ثابت $EI$) روی تکیه‌گاه مفصلی A و غلتک‌های B, C, D بدون نشست قرار دارد و بار گسترده یکنواخت $w = 12.0\\;\\text{kN/m}$ حمل می‌کند.',
          givenEn: 'Continuous beam $A\\text{-}B\\text{-}C\\text{-}D$ has three equal spans $s=5.0\\;\\text{m}$ ($L=15.0\\;\\text{m}$, constant $EI$) on supports A, B, C, D carrying uniform load $w=12.0\\;\\text{kN/m}$.',
          assumptionsFa: ['با برداشتن تکیه‌گاه‌های میانی B و C، سازه پایه یک تیر ساده $15\\;\\text{m}$ است', 'مجهولات اضافی $X_1=R_B$ و $X_2=R_C$ رو به بالا مثبت‌اند'],
          assumptionsEn: ['Removing interior supports B & C leaves a $15\\;\\text{m}$ simple primary span AD', '$X_1=R_B$ and $X_2=R_C$ are positive upward'],
          steps: [
            {
              fa: 'گام ۱: ماتریس انعطاف‌پذیری $2\\times 2$ در نقاط یک‌سوم دهانه ($x_B=s, x_C=2s$)',
              en: 'Step 1: Flexibility coefficients at third-points ($x_B=s, x_C=2s$)',
              latex: 'f_{11}=f_{22}=\\frac{s^2(2s)^2}{3(3s)EI}=\\frac{4s^3}{9EI}, \\qquad f_{12}=f_{21}=\\frac{s\\cdot s\\,(9s^2-s^2-s^2)}{6(3s)EI}=\\frac{7s^3}{18EI}',
            },
            {
              fa: 'گام ۲: جابه‌جایی‌های تیر ساده ۱۵ متری تحت بار گسترده $w$',
              en: 'Step 2: Primary simple-beam deflections under UDL $w$ at $x=s$ and $x=2s$',
              latex: '\\Delta_{10}=\\Delta_{20}=-\\frac{w s(27s^3 - 6s^3 + s^3)}{24EI} = -\\frac{11 w s^4}{12EI}',
            },
            {
              fa: 'گام ۳: حل دستگاه $[F]\\{X\\}=-\\{\\Delta_0\\}$ (تقارن $X_1=X_2$)',
              en: 'Step 3: Solve $2\\times 2$ linear compatibility system',
              latex: '\\left(\\frac{4}{9}+\\frac{7}{18}\\right)\\frac{s^3}{EI}X_1 = \\frac{11 w s^4}{12EI} \\implies \\frac{5}{6}X_1 = \\frac{11}{12}ws \\implies R_B = R_C = 1.10\\,ws = 66.0\\;\\text{kN}',
            },
            {
              fa: 'گام ۴: واکنش‌های کناری و لنگر تکیه‌گاه میانی $M_B$',
              en: 'Step 4: Outer reactions and interior hogging moment check',
              latex: 'R_A = R_D = \\frac{180 - 2(66)}{2} = 24.0\\;\\text{kN}\\;(0.40\\,ws), \\qquad M_B = 24(5) - \\frac{12(5)^2}{2} = -30.0\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
          answerFa: 'پاسخ نهایی: $R_A=R_D=24.0\\;\\text{kN}$ و $R_B=R_C=66.0\\;\\text{kN}$ (نسبت کلاسیک $0.4, 1.1, 1.1, 0.4$ برای بار گسترده روی ۳ دهانه برابر) و لنگر تکیه‌گاه‌های میانی $-30.0\\;\\text{kN}\\cdot\\text{m}$ است. تب $D_s=2$ در آزمایشگاه بالای صفحه همین ماتریس $2\\times 2$ را زنده رسم می‌کند.',
          answerEn: 'Answer: $R_A=R_D=24.0\\;\\text{kN}$, $R_B=R_C=66.0\\;\\text{kN}$ (classic $0.4, 1.1, 1.1, 0.4\\,ws$), and $M_B=M_C=-30.0\\;\\text{kN}\\cdot\\text{m}$—explore it live in the $D_s=2$ tab above.',
        },
      ],
      caseStudies: [
        {
          id: 'cs_fm_thermal_bridge',
          titleFa: 'بازشدن درز انبساط و تنش حرارتی در عرشه پل‌های چنددهانه پیوسته',
          titleEn: 'Thermal Gradient Moments & Pier Settlement in Continuous Bridge Decks',
          contextFa: 'عرشه‌های بتنی با روکش آسفالت تیره در تابستان یا یخ‌زدگی زمستانی',
          contextEn: 'Concrete Box-Girder Bridges Exposed to Solar Diurnal Gradients',
          isHypothetical: false,
          standardBasis: 'مفهوم مهندسی آثار ثانویه دما و نشست در سازه‌های نامعین',
          problemFa:
            'وقتی تابش خورشید سطح بالایی عرشه بتنی یک پل پیوسته سه دهانه را $25^\\circ\\text{C}$ گرم‌تر از دال زیرین کند ($T_{\\text{top}} > T_{\\text{bot}}$)، قوس‌دارشدن تیر روی پایه‌های میانی مهار می‌شود و واکنش تکیه‌گاه‌های میانی همراه با ترک‌های خمشی تار پایین روی پایه تغییر می‌کند.',
          problemEn:
            'Solar heating warming the top deck $25^\\circ\\text{C}$ above the soffit tries to hog upward; continuous interior piers restrain free curvature, altering pier reactions and inducing secondary moments.',
          solutionSummaryFa:
            'مهندس سازه با روش نیرو یا شیب–افت لنگرهای ثانویه حرارتی را محاسبه کرده و یا آرماتور اضافی در نواحی مهارشده قرار می‌دهد و یا در پروژه‌های خیلی حساس نشست‌پذیر از مفاصل گربر یا نئوپرن‌های لغزشی کنترل‌شده استفاده می‌کند.',
          solutionSummaryEn:
            'Analysts quantify locked-in thermal and settlement moments via flexibility/compatibility and either detail reinforcement for secondary moments or relieve constraints using sliding bearings/articulated hinges.',
          lessonsLearnedFa: [
            'هرگز تغییر دما و نشست پی را در سازه‌های نامعین بدون بررسی نسبت سختی $EI/L^3$ نادیده نگیرید.',
          ],
          lessonsLearnedEn: [
            'Never neglect thermal gradients or differential settlements in stiff continuous spans without evaluating $EI/L^3$ sensitivity.',
          ],
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_fm_propped',
          level: 'basic',
          titleFa: 'تمرین تعاملی ۱: حل تیر یک‌سرگیردار–یک‌سرغلتکی با روش نیرو',
          titleEn: 'Guided Practice 1: Propped Cantilever Compatibility Solve',
          contextFa:
            'تیر AB به طول $L = 8.0\\;\\text{m}$ در A گیردار و در B روی غلتک است و بار گسترده یکنواخت رو به پایین $w = 10.0\\;\\text{kN/m}$ حمل می‌کند (نشست صفر و $EI$ ثابت).',
          contextEn:
            'Beam AB ($L = 8.0\\;\\text{m}$, constant $EI$) is fixed at A, roller-supported at B, carrying downward UDL $w = 10.0\\;\\text{kN/m}$ with zero settlement.',
          steps: [
            {
              id: 'iw_fm_p1_s1',
              promptFa: 'گام ۱: واکنش غلتک $R_B$ (رو به بالا، بر حسب $\\text{kN}$) را با معادله سازگاری پیدا کنید.',
              promptEn: 'Step 1: Solve upward roller reaction $R_B$ in $\\text{kN}$ via compatibility.',
              inputType: 'number',
              unit: 'kN',
              expectedNumber: 30,
              tolerance: 0.4,
              hintFa: 'در طره معین داریم $\\Delta_{10} = -wL^4/(8EI)$ و $f_{11} = L^3/(3EI)$؛ پس $R_B = \\frac{3}{8}wL$.',
              hintEn: 'Equating $wL^4/(8EI) = R_B L^3/(3EI)$ yields $R_B = \\frac{3}{8}wL$.',
              simplerExampleFa: 'برای $w=10, L=8$، کل بار $80\\;\\text{kN}$ است و سهم غلتک سه-هشتم آن می‌شود.',
              simplerExampleEn: 'Total load is $80\\;\\text{kN}$; roller takes $\\frac{3}{8}(80)$.',
              deeperNoteFa: 'سهم تکیه‌گاه گیردار A نیز برابر پنج-هشتم کل بار یعنی $50.0\\;\\text{kN}$ خواهد بود.',
              deeperNoteEn: 'Fixed end A carries the remaining $\\frac{5}{8}(80)=50.0\\;\\text{kN}$.',
              remedialNoteFa: '$R_B = \\frac{3}{8}(10)(8)$.',
              remedialNoteEn: '$R_B = 0.375\\,wL$.',
              misconceptions: [
                {
                  matchValue: 40,
                  feedbackFa: 'شما کل بار $80$ را بین دو تکیه‌گاه مساوی تقسیم کرده‌اید (مثل تیر ساده)! تکیه‌گاه گیردار A سخت‌تر است و سهم بیشتری ($50\\;\\text{kN}$) می‌برد.',
                  feedbackEn: 'You split $80$ equally like a simple beam! Fixed support A attracts $50\\;\\text{kN}$, leaving $30\\;\\text{kN}$ at roller B.',
                },
                {
                  matchValue: 50,
                  feedbackFa: 'مقدار $50$ واکنش قائم تکیه‌گاه گیردار $R_A$ است؛ سهم غلتک $R_B$ برابر $\\frac{3}{8}wL$ است.',
                  feedbackEn: '$50\\;\\text{kN}$ is $R_A$, not $R_B$.',
                },
              ],
              solutionFa: '$R_B = \\frac{3}{8}(10)(8) = 30.0\\;\\text{kN}$.',
              solutionEn: '$R_B = 0.375(10)(8) = 30.0\\;\\text{kN}$.',
              solutionLatex: 'R_B = \\frac{3}{8}wL = 30.0\\;\\text{kN}',
            },
            {
              id: 'iw_fm_p1_s2',
              promptFa: 'گام ۲: اندازه لنگر خمشی تکیه‌گاه گیردار A ($|M_A|$ بر حسب $\\text{kN}\\cdot\\text{m}$) چقدر است؟',
              promptEn: 'Step 2: Find magnitude of fixed-end moment $|M_A|$ in $\\text{kN}\\cdot\\text{m}$.',
              inputType: 'number',
              unit: 'kN·m',
              expectedNumber: 80,
              tolerance: 0.8,
              hintFa: 'لنگر حول A در سازه واقعی: $\\frac{wL^2}{2} - R_B L = \\frac{10(64)}{2} - 30(8) = 320 - 240$.',
              hintEn: '$|M_A| = \\frac{wL^2}{2} - R_B L = 320 - 30(8)$.',
              simplerExampleFa: 'فرمول استاندارد تیر یک‌سرگیردار–یک‌سرغلتکی: $wL^2/8$.',
              simplerExampleEn: 'Standard formula is $wL^2/8 = 10(64)/8$.',
              deeperNoteFa: 'دقت کنید در طره خالص لنگر ریشه برابر $wL^2/2 = 320$ بود؛ افزودن غلتک انتهایی لنگر ریشه را دقیقاً ۴ برابر کاهش داد ($80\\;\\text{kN}\\cdot\\text{m}$)!',
              deeperNoteEn: 'Adding the end roller reduces fixed-end moment by a factor of 4 (from $wL^2/2 = 320$ down to $wL^2/8 = 80$).',
              remedialNoteFa: '$|M_A| = 320 - 240$.',
              remedialNoteEn: '$|M_A| = 320 - 240$.',
              misconceptions: [
                {
                  matchValue: 320,
                  feedbackFa: 'مقدار $320$ لنگر سازه پایه (طره بدون غلتک) است؛ اثر بالابرنده واکنش $R_B(8)=240$ را کم نکرده‌اید.',
                  feedbackEn: '$320$ is the released cantilever moment before adding back $R_B \\cdot L = 240$.',
                },
              ],
              solutionFa: '$|M_A| = 320 - 30(8) = 80.0\\;\\text{kN}\\cdot\\text{m}$ (کشش تار بالایی).',
              solutionEn: '$|M_A| = 320 - 240 = 80.0\\;\\text{kN}\\cdot\\text{m}$.',
              solutionLatex: '|M_A| = \\frac{wL^2}{8} = 80.0\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
        },
        {
          id: 'iw_fm_settlement_fabric',
          level: 'intermediate',
          titleFa: 'تمرین تعاملی ۲: اثر نشست تکیه‌گاه و خطای ساخت در سازه نامعین',
          titleEn: 'Guided Practice 2: Support Settlement Reaction Shift',
          contextFa:
            'یک تیر یک‌سرگیردار–یک‌سرغلتکی به طول $L = 6.0\\;\\text{m}$ و سختی $EI = 30000\\;\\text{kN}\\cdot\\text{m}^2$ ($f_{11} = 2.40\\;\\text{mm/kN}$) بدون بار خارجی است، اما غلتک B به اندازه $\\delta_B = 12.0\\;\\text{mm}$ به پایین نشست می‌کند.',
          contextEn:
            'An unloaded $6.0\\;\\text{m}$ propped cantilever ($EI=30000\\;\\text{kN}\\cdot\\text{m}^2$, $f_{11}=2.40\\;\\text{mm/kN}$) experiences $\\delta_B = 12.0\\;\\text{mm}$ downward settlement at roller B.',
          steps: [
            {
              id: 'iw_fm_p2_s1',
              promptFa: 'گام ۱: واکنش تکیه‌گاه B ($R_B$ رو به بالا مثبت، بر حسب $\\text{kN}$) بر اثر نشست چند است؟',
              promptEn: 'Step 1: Compute $R_B$ (upward positive, in $\\text{kN}$) induced purely by the $12\\;\\text{mm}$ downward settlement.',
              inputType: 'number',
              unit: 'kN',
              expectedNumber: -5,
              tolerance: 0.2,
              hintFa: 'چون $\\Delta_{10}=0$ و $\\Delta_{1s} = -12.0\\;\\text{mm}$ است، داریم $2.40\\,R_B = -12.0$.',
              hintEn: 'With $\\Delta_{10}=0$ and $\\Delta_{1s}=-12.0\\;\\text{mm}$, solve $f_{11} R_B = \\Delta_{1s}$.',
              simplerExampleFa: 'برای کشیدن طره به اندازه $12\\;\\text{mm}$ به پایین، غلتک باید رو به پایین بکشد: $-12/2.4$.',
              simplerExampleEn: 'Roller pulls downward by $-12 / 2.4\\;\\text{kN}$.',
              deeperNoteFa: 'علامت منفی یعنی اگر تکیه‌گاه B فقط تکیه‌گاه فشاری یک‌طرفه بود، از تیر جدا می‌شد! اگر متصل بماند، کشش $5.0\\;\\text{kN}$ به پایین اعمال کرده و لنگر $30.0\\;\\text{kN}\\cdot\\text{m}$ در A القا می‌کند.',
              deeperNoteEn: 'A negative reaction means roller B pulls downward (uplift/tie-down), inducing $30.0\\;\\text{kN}\\cdot\\text{m}$ moment at A.',
              remedialNoteFa: '$R_B = -12.0 / 2.40$.',
              remedialNoteEn: '$R_B = -12.0 / 2.40$.',
              misconceptions: [
                {
                  matchValue: 5,
                  feedbackFa: 'مقدار عددی ۵ درست است اما به علامت توجه کنید! نشست رو به پایین باعث کشیدن تیر به پایین می‌شود پس $R_B = -5.0\\;\\text{kN}$ منفی است.',
                  feedbackEn: 'Magnitude $5$ is right, but downward settlement pulls downward: $R_B = -5.0\\;\\text{kN}$.',
                },
              ],
              solutionFa: '$R_B = \\frac{-12.0}{2.40} = -5.0\\;\\text{kN}$ (رو به پایین).',
              solutionEn: '$R_B = -12.0 / 2.40 = -5.0\\;\\text{kN}$ (downward).',
              solutionLatex: 'R_B = \\frac{\\Delta_{1s}}{f_{11}} = \\frac{-12.0}{2.40} = -5.0\\;\\text{kN}',
            },
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'tex_fm_q1',
          category: 'quiz',
          categoryFa: 'آزمون مفهومی (مبحث ۴۰)',
          categoryEn: 'Concept Quiz (Topic 40)',
          questionFa: 'اگر یک میله اضافی در یک خرپای نامعین ($D_s = 1$) به‌جای طول دقیق $5.000\\;\\text{m}$ به طول $5.004\\;\\text{m}$ ساخته شود ($e = +4\\;\\text{mm}$) و به اجبار مونتاژ گردد، چه اثری بر خرپا دارد؟',
          questionEn: 'If a redundant bar in a $D_s=1$ truss is fabricated $4\\;\\text{mm}$ too long ($e=+4\\;\\text{mm}$) and forced into place, what occurs?',
          optionsFa: [
            'تنش اولیه خودتعادل (فشار در میله بلندتر و کشش/فشار متناظر در سایر اعضا) حتی بدون هیچ بار خارجی ایجاد می‌شود',
            'چون تغییرطول کم است و بار خارجی نداریم، نیروی همه اعضا صفر می‌ماند',
            'خرپا به مکانیسم تبدیل می‌شود',
          ],
          optionsEn: [
            'Locked-in self-equilibrating forces develop (compression in the oversized bar, balanced by other members) even with zero external load',
            'All member forces remain zero when unloaded',
            'The truss becomes an unstable mechanism',
          ],
          correctIndex: 0,
          solutionFa: 'در سازه‌های نامعین، جابه‌جایی خطای ساخت $e$ در سمت راست معادله سازگاری ($f_{11}X_1 + e = 0 \\Rightarrow X_1 = -e/f_{11}$) قرار می‌گیرد و نیروی فشاری قفل‌شده تولید می‌کند.',
          solutionEn: 'Compatibility enforces $f_{11}X_1 + e = 0$, giving $X_1 = -e/f_{11}$ (compression in the oversized bar) balanced throughout the truss.',
        },
      ],
      glossaryAdditions: [
        { termFa: 'ماتریس انعطاف‌پذیری', termEn: 'Flexibility Matrix', symbol: '[F]', noteFa: 'ماتریس متقارن جابه‌جایی‌های واحد در محل آزادسازی مجهولات اضافی.', noteEn: 'Symmetric unit-displacement matrix at redundant coordinates.' },
        { termFa: 'خطای ساخت / پیش‌کشیدگی', termEn: 'Fabrication Mismatch / Lack of Fit', symbol: 'Δ_0e = Σ n·e', noteFa: 'تغییرطول اولیه میله کوتاه‌تر یا بلندتر پیش از مونتاژ در سازه نامعین.', noteEn: 'Initial member length discrepancy generating self-stresses upon assembly.' },
        { termFa: 'گرادیان حرارتی مقطع', termEn: 'Cross-Sectional Thermal Gradient', symbol: 'α·ΔT / h', noteFa: 'انحنای آزاد تیر بر اثر اختلاف دمای تار بالا و پایین.', noteEn: 'Free thermal curvature from top-to-bottom temperature difference.' },
      ],
      bibliographyIds: ['bib_hibbeler_sa', 'bib_ghali_unified', 'bib_kassimali_sa', 'bib_nptel_sa'],
      qualityRubric: {
        depth25: 24,
        fromZero20: 19,
        examples15: 15,
        practical15: 14,
        refs10: 9,
        practice10: 10,
        ux5: 5,
      },
    },
  },

  f2_disp_method: {
    visualFigures: [
      {
        src: '/images/mechanics/mech_combined_bridge_sections.webp',
        titleFa: 'اثر نسبت سختی تیر به ستون (Ib/Ic) در قاب‌های نامعین',
        titleEn: 'Girder-to-Column Stiffness Ratio (Ib/Ic) in Indeterminate Frames',
        captionFa:
          'در روش تغییرمکان (سختی)، توزیع لنگر و سختی جانبی قاب مستقیماً به نسبت سختی دورانی شاه‌تیر $EI_b/L$ به ستون‌ها $EI_c/h$ وابسته است.',
        captionEn:
          'In the Displacement/Stiffness Method, lateral drift and moment distribution depend directly on girder-to-column flexural stiffness ratio $I_b/I_c$.',
        kind: 'field_photo',
      },
    ],
    academicExt: {
      lastReviewedDate: '2026-11-29',
      standardDisclaimerFa:
        'مفاهیم روش تغییرمکان و مونتاژ سختی در محدوده تغییرشکل‌های کوچک و مصالح خطی ارائه شده‌اند؛ در قاب‌های واقعی مهارنشده، اثرات $P\\text{-}\\Delta$ و ترک‌خوردگی مقاطع نیز باید بررسی شوند.',
      standardDisclaimerEn:
        'Displacement/stiffness fundamentals apply to linear-elastic small deflections; unbraced frames also require $P\\text{-}\\Delta$ and cracked-section checks.',
      interactiveSandboxType: 'indeterminate_classical',
      interactiveSandboxDefaultTab: 'slope_deflection_sway',
      beforeYouStartPrereqs: [
        {
          id: 'pre_dm_dk',
          conceptFa: 'شمارش درجات آزادی سینماتیکی $D_k$ (با و بدون تغییرطول محوری)',
          conceptEn: 'Kinematic Indeterminacy $D_k$ With & Without Axial Rigidity',
          quickCheckFa: 'در یک قاب دوپایه‌گیردار تک‌دهانه با فرض صلبیت محوری اعضا ($EA \\to \\infty$)، چند درجه آزادی مستقل ($D_k$) وجود دارد؟',
          quickCheckEn: 'How many independent DOFs ($D_k$) remain in a fixed-base single-bay portal frame when members are axially inextensible?',
          remedialTitleFa: 'مرور سریع: ۳ درجه آزادی قاب تک‌دهانه ($\\theta_B, \\theta_C, \\Delta$)',
          remedialTitleEn: 'Quick Refresher: 3-DOF Inextensible Portal Frame',
          remedialBodyFa:
            'تکیه‌گاه‌های گیردار A و D هیچ چرخش یا انتقالی ندارند. با صلبیت محوری ستون‌ها، جابه‌جایی قائم B و C صفر است و جابه‌جایی افقی B و C با هم برابر است ($\\Delta_x$). پس دقیقاً ۳ درجه آزادی ($\\theta_B, \\theta_C, \\Delta$) داریم!',
          remedialBodyEn:
            'Fixed bases block 6 DOFs; axial inextensibility links $u_{xB}=u_{xC}=\\Delta$ and $u_{yB}=u_{yC}=0$, leaving $\\theta_B, \\theta_C, \\Delta$ ($D_k=3$).',
          remedialLatex: 'D_k^{\\text{inext}} = 2\\;(\\text{rotations }\\theta_B,\\theta_C) + 1\\;(\\text{sway }\\Delta) = 3',
        },
      ],
      formulaDetails: [
        {
          formulaIndex: 0,
          derivationFa:
            'طبق اصل تغییرشکل‌یافته قفل‌شده (Kinematic Restraint)، لنگر/نیروی واقعی گره جمع دو حالت است: نیروهای گیرداری با گره‌های قفل‌شده $\\mathbf{F}_{\\text{FEM}}$ به‌اضافه نیروهای ناشی از آزادسازی تغییرمکان‌های گرهی $\\mathbf{K}\\mathbf{d}$. تعادل گرهی حکم می‌کند مجموع نیروها در راستای هر DOF آزاد با بار خارجی $\\mathbf{F}_{\\text{ext}}$ برابر شود.',
          derivationEn:
            'Total nodal actions equal restrained fixed-end actions plus stiffness response $\\mathbf{K}\\mathbf{d}$; enforcing nodal equilibrium gives $\\mathbf{K}\\mathbf{d} = \\mathbf{F}_{\\text{ext}} - \\mathbf{F}_{\\text{FEM}}$.',
          assumptionsFa: [
            'اعضا منشوری با $EI$ ثابت در طول هر المان و گره‌های صلب (زاویه بین اعضا ثابت می‌ماند)',
          ],
          assumptionsEn: [
            'Prismatic members with rigid moment-resisting joints',
          ],
          limitationsFa: [
            'در اعضای با مقطع متغیر (Haunched Beams) ضرایب سختی $4, 2$ تغییر می‌کنند',
          ],
          limitationsEn: [
            'Non-prismatic haunched members modify classical $(4, 2)$ stiffness coefficients',
          ],
          standardBasis: 'Global Equilibrium in the Displacement Method',
        },
        {
          formulaIndex: 1,
          derivationFa:
            'از انتگرال‌گیری خط کشسان یک تیر دوسرگیردار تحت دوران واحد $\\theta_i = 1, \\theta_j = 0$ یا از روش بار واحد نتیجه می‌شود لنگر نزدیک $\\frac{4EI}{L}$ و لنگر دور $\\frac{2EI}{L}$ (نصف و هم‌جهت) و نیروی برشی متناظر در هر دو سر $\\frac{6EI}{L^2}$ است.',
          derivationEn:
            'Imposing $\\theta_i=1, \\theta_j=0$ on a beam element produces near moment $4EI/L$, far carry-over moment $2EI/L$, and end shears $\\pm 6EI/L^2$.',
          assumptionsFa: ['تیر خطی اویلر–برنولی'],
          assumptionsEn: ['Euler–Bernoulli flexure'],
          limitationsFa: ['تغییرشکل برشی در تیرهای عمیق اعمال نشده است'],
          limitationsEn: ['Shear flexibility neglected'],
          standardBasis: 'Euler–Bernoulli Element Stiffness Coefficients',
        },
      ],
      physicalInterpretationFa:
        'در روش تغییرمکان (سختی)، قانون طلایی توزیع نیرو بسیار ساده است: «بخش سخت‌تر، بار و لنگر بیشتری جذب می‌کند!» در یک قاب تک‌دهانه تحت بار جانبی $F_h$، وقتی نسبت $I_b/I_c$ از ۰.۲۵ به ۴.۰ افزایش می‌یابد، شاه‌تیر سر ستون‌ها را تقریباً قفل می‌کند (رفتار «قاب برشی»)، تغییرمکان جانبی قاب تا ۴ برابر کاهش می‌یابد و نقطه عطف ستون دقیقاً به وسط ارتفاع ستون منتقل می‌شود.',
      physicalInterpretationEn:
        'Stiffer load paths attract larger moments: increasing $I_b/I_c$ from $0.25$ to $4.0$ locks top column rotations, cuts lateral sway by up to $4\\times$, and pulls column inflection points toward mid-height.',
      methodComparisonFa:
        'وقتی $D_s = 1$ و $D_k = 4$ باشد (مثل تیر طره روی ۳ تکیه‌گاه در یک خرپا)، روش نیرو کوتاه‌تر است؛ اما وقتی یک قاب ساختمانی ۳ طبقه دارای $D_s = 27$ ولی تنها $D_k = 12$ درجه آزادی باشد، روش تغییرمکان (شیب–افت یا ماتریس سختی مستقیم) مجهولات را بیش از نصف کرده و به‌طور یکتا بدون انتخاب دلخواه سازه پایه اجرا می‌شود.',
      methodComparisonEn:
        'Compare unknowns: when $D_s < D_k$ in simple beams/trusses Force Method wins hand work; in multi-story frames $D_k \\ll D_s$, making the Displacement Method dramatically more compact and fully algorithmic.',
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'مثال ۱ (مقدماتی): تیر پیوسته دو دهانه تحت کوپل گرهی $M_0$',
          levelEn: 'Example 1 (Basic): 2-Span Fixed Beam Under Joint Couple $M_0$',
          standardBasisFa: 'مبحث ۳۴ — مونتاژ تک درجه آزادی دورانی $\\theta_B$',
          standardBasisEn: 'Topic 34 — Single-DOF Rotational Stiffness Assembly',
          titleFa: 'حل سختی دورانی $K_{BB}$ و تقسیم کوپل ۳۰ بین دو دهانه مساوی',
          titleEn: 'Computing $K_{BB}$ and Moment Split on Equal Fixed Spans',
          givenFa: 'تیر پیوسته $A\\text{-}B\\text{-}C$ در A و C گیردار است ($L_1=L_2=4\\;\\text{m}, EI=20000\\;\\text{kN}\\cdot\\text{m}^2$). کوپل پادساعتگرد $M_0 = +30\\;\\text{kN}\\cdot\\text{m}$ در گره B وارد می‌شود.',
          givenEn: 'Beam $A\\text{-}B\\text{-}C$ fixed at A & C ($L_1=L_2=4\\;\\text{m}, EI=20000\\;\\text{kN}\\cdot\\text{m}^2$) receives CCW couple $M_0=+30\\;\\text{kN}\\cdot\\text{m}$ at B.',
          assumptionsFa: ['بار میانی روی دهانه‌ها صفر است ($FEM=0$)'],
          assumptionsEn: ['No intermediate span loads ($FEM=0$)'],
          steps: [
            {
              fa: 'گام ۱: سختی دورانی گره B',
              en: 'Step 1: Assemble $K_{BB}$',
              latex: 'K_{BB} = \\frac{4EI}{4} + \\frac{4EI}{4} = 40000\\;\\text{kN}\\cdot\\text{m/rad} \\implies \\theta_B = \\frac{30}{40000} = +0.75\\;\\text{mrad}',
            },
            {
              fa: 'گام ۲: بازیابی لنگرهای انتهایی و کنترل تعادل',
              en: 'Step 2: Member moments & equilibrium check',
              latex: 'M_{BA}=M_{BC}=+15.0\\;\\text{kN}\\cdot\\text{m},\\quad M_{AB}=M_{CB}=+7.50\\;\\text{kN}\\cdot\\text{m}\\;(M_{BA}+M_{BC}=+30=M_0)',
            },
          ],
          answerFa: 'پاسخ نهایی: $\\theta_B = +0.75\\;\\text{mrad}$ و کل کوپل به‌صورت مساوی ($15.0\\;\\text{kN}\\cdot\\text{m}$) بین دو دهانه تقسیم می‌شود.',
          answerEn: 'Answer: $\\theta_B=+0.75\\;\\text{mrad}$ and both spans resist $15.0\\;\\text{kN}\\cdot\\text{m}$ at joint B.',
        },
        {
          level: 'intermediate',
          levelFa: 'مثال ۲ (متوسط): سختی‌های نامساوی و شرط انتهای مفصلی در روش تغییرمکان',
          levelEn: 'Example 2 (Intermediate): Unequal Inertias ($2I$ vs. $I$) & Pinned Far End',
          standardBasisFa: 'مباحث ۳۴ و ۳۷ — اصلاح سختی انتهای مفصلی ($3EI/L$)',
          standardBasisEn: 'Topics 34 & 37 — Modified Pinned Far-End Stiffness',
          titleFa: 'تیر پیوسته $A\\text{-}B\\text{-}C$ با $I_{AB}=2I$، تکیه‌گاه مفصلی C و بار گسترده دهانه AB',
          titleEn: '2-Span Beam ($I_1=2I, I_2=I$, Fixed A, Pinned C) Under Span-1 UDL',
          givenFa: 'تیر پیوسته دو دهانه $L_1=L_2=4.0\\;\\text{m}$ در A گیردار، در B غلتک میانی و در C مفصل انتهایی دارد. $I_{AB}=2I$ و $I_{BC}=I$؛ بار گسترده $w_1 = 12.0\\;\\text{kN/m}$ فقط روی دهانه AB است.',
          givenEn: 'Continuous beam $A\\text{-}B\\text{-}C$ ($L_1=L_2=4.0\\;\\text{m}$) is fixed at A, roller at B, pinned at C, with $I_1=2I, I_2=I$, carrying $w_1=12.0\\;\\text{kN/m}$ on AB only.',
          assumptionsFa: ['دوران $\\theta_C$ با شرط $M_{CB}=0$ از دستگاه حذف شده و سختی BC برابر $3EI/L_2$ است'],
          assumptionsEn: ['Condense $\\theta_C$ via $M_{CB}=0$, reducing BC stiffness to $3EI/L_2$'],
          steps: [
            {
              fa: 'گام ۱: لنگر گیرداری و سختی گره B',
              en: 'Step 1: Fixed-end moment & stiffness sum at B',
              latex: 'FEM_{AB}=-FEM_{BA}=+\\frac{12(4)^2}{12}=+16.0\\;\\text{kN}\\cdot\\text{m}, \\qquad K_{BB}=\\frac{4E(2I)}{4}+\\frac{3EI}{4}=2.75\\,EI',
            },
            {
              fa: 'گام ۲: حل تعادل گره B ($M_{BA}+M_{BC}=0$)',
              en: 'Step 2: Solve joint B equilibrium',
              latex: '2.75\\,EI\\,\\theta_B - 16.0 = 0 \\implies EI\\,\\theta_B = +5.818\\;\\text{kN}\\cdot\\text{m}^2',
            },
            {
              fa: 'گام ۳: استخراج لنگرهای انتهایی و کنترل نهایی',
              en: 'Step 3: Recover member moments & verify balance',
              latex: 'M_{BA} = 2(5.818)-16 = -4.364,\\quad M_{BC} = 0.75(5.818) = +4.364,\\quad M_{AB} = 16 + 5.818 = +21.82\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
          answerFa: 'پاسخ نهایی: لنگر روی تکیه‌گاه میانی B برابر $4.36\\;\\text{kN}\\cdot\\text{m}$ و لنگر ریشه A برابر $+21.82\\;\\text{kN}\\cdot\\text{m}$ است ($M_{BA}+M_{BC}=0$ کنترل شد).',
          answerEn: 'Answer: $M_{BA}=-4.36\\;\\text{kN}\\cdot\\text{m}$, $M_{BC}=+4.36\\;\\text{kN}\\cdot\\text{m}$, $M_{AB}=+21.82\\;\\text{kN}\\cdot\\text{m}$.',
        },
        {
          level: 'advanced',
          levelFa: 'مثال ۳ (پیشرفته — مبحث ۳۸): ماتریس سختی $3\\times 3$ قاب نامعین و اثر نسبت $I_b/I_c$',
          levelEn: 'Example 3 (Advanced — Topic 38): $3\\times 3$ Frame Stiffness & $I_b/I_c$ Drift Sensitivity',
          standardBasisFa: 'مبحث ۳۸ و آزمایشگاه مجازی ۷ — اثر سختی نسبی اعضا در قاب دوبعدی',
          standardBasisEn: 'Topic 38 & Virtual Lab 7 — Frame Lateral Stiffness & Member Rigidity Ratio',
          titleFa: 'تحلیل قاب دوپایه‌گیردار $ABCD$ ($I_b/I_c = 1.5$) تحت بار جانبی $F_h = 36\\;\\text{kN}$',
          titleEn: 'Fixed-Base Portal Frame $ABCD$ ($I_b/I_c=1.5$) Under Lateral Force $F_h=36\\;\\text{kN}$',
          givenFa: 'قاب متقارن دوپایه‌گیردار $ABCD$ دارای دهانه $L=6.0\\;\\text{m}$، ارتفاع $h=4.0\\;\\text{m}$، سختی ستون $EI_c = 25000\\;\\text{kN}\\cdot\\text{m}^2$ و نسبت سختی تیر به ستون $I_b/I_c = 1.5$ است. بار جانبی $F_h = 36.0\\;\\text{kN}$ در تراز سقف B به سمت راست وارد می‌شود.',
          givenEn: 'Fixed-base portal frame $ABCD$ ($L=6.0\\;\\text{m}, h=4.0\\;\\text{m}, EI_c=25000\\;\\text{kN}\\cdot\\text{m}^2, I_b/I_c=1.5$) carries lateral load $F_h=36.0\\;\\text{kN}$ rightward at B.',
          assumptionsFa: ['اعضا از نظر محوری صلب ($D_k=3$: $\\theta_B, \\theta_C, \\Delta$)', 'بار ثقلی تیر در این مثال صفر است ($w=0$)'],
          assumptionsEn: ['Axially rigid members ($D_k=3$: $\\theta_B,\\theta_C,\\Delta$)', 'Zero girder gravity load ($w=0$)'],
          steps: [
            {
              fa: 'گام ۱: ضرایب سختی ستون و شاه‌تیر و تقارن پادساز ($\\theta_B=\\theta_C=\\theta$)',
              en: 'Step 1: Member coefficients and lateral antisymmetry ($\\theta_B=\\theta_C=\\theta$)',
              latex: 'k_c = \\frac{2EI_c}{h}=12500,\\quad k_b = \\frac{2(1.5EI_c)}{L}=12500\\;\\text{kN}\\cdot\\text{m/rad}',
            },
            {
              fa: 'گام ۲: تشکیل دستگاه تعادل گرهی و تعادل برش طبقات ($2\\times 2$ کاهش‌یافته)',
              en: 'Step 2: Joint moment and story-shear equilibrium equations',
              latex: '5\\,k_c\\,\\theta + \\frac{3\\,k_c}{4}\\Delta = 0 \\implies \\theta = -0.15\\Delta, \\qquad \\frac{6\\,k_c}{4}\\theta + \\frac{12\\,k_c}{16}\\Delta = 36',
            },
            {
              fa: 'گام ۳: حل دقیق جابه‌جایی جانبی $\\Delta$، دوران‌ها و لنگرها',
              en: 'Step 3: Solve exact sway $\\Delta$, rotations, and member moments',
              latex: '0.525(12500)\\Delta = 36 \\implies \\Delta = +5.49\\;\\text{mm},\\quad \\theta_B=\\theta_C=-0.823\\;\\text{mrad},\\quad M_{AB}=+41.14,\\; M_{BA}=+30.86\\;\\text{kN}\\cdot\\text{m}',
            },
            {
              fa: 'گام ۴: مقایسه فیزیکی با حدود حدی $I_b/I_c \\to \\infty$ و $I_b/I_c \\to 0$',
              en: 'Step 4: Physical check against rigid-girder and flexible-girder bounds',
              latex: '\\Delta_{\\text{stiff}} = \\frac{F_h h^3}{24EI_c} = 3.84\\;\\text{mm} \\;\\le\\; 5.49\\;\\text{mm} \\;\\le\\; \\Delta_{\\text{flex}} = \\frac{F_h h^3}{6EI_c} = 15.36\\;\\text{mm}',
            },
          ],
          answerFa: 'پاسخ نهایی: تغییرمکان جانبی سقف $\\Delta = +5.49\\;\\text{mm}$ و کنترل برش کل ستون‌ها $\\frac{2(41.14+30.86)}{4} = 36.0\\;\\text{kN} = F_h$ کاملاً برقرار است. در تب «قاب نامعین» بالای صفحه اسلایدر $I_b/I_c$ را حرکت دهید!',
          answerEn: 'Answer: Roof sway $\\Delta = +5.49\\;\\text{mm}$ with column shear check $\\frac{2(41.14+30.86)}{4}=36.0\\;\\text{kN}$ exact. Vary $I_b/I_c$ live in the lab above!',
        },
      ],
      caseStudies: [
        {
          id: 'cs_dm_soft_story',
          titleFa: 'نسبت سختی تیر به ستون و پدیده لنگر متمرکز در قاب‌های خمشی',
          titleEn: 'Beam-to-Column Stiffness Ratio & Drift Control in Moment Frames',
          contextFa: 'طراحی مفهومی قاب‌های خمشی باربر جانبی',
          contextEn: 'Lateral Drift Control in Planar Moment-Resisting Frames',
          isHypothetical: false,
          standardBasis: 'رفتار سختی جانبی قاب‌ها در تحلیل سازه',
          problemFa:
            'تغییرمکان جانبی یک قاب خمشی به هر دو سختی ستون و سختی شاه‌تیر وابسته است؛ اگر شاه‌تیرها خیلی لاغر ($I_b/I_c < 0.3$) باشند، ستون‌ها تقریباً مثل طره آزاد خم می‌شوند و دریفت جانبی به‌شدت جهش می‌کند.',
          problemEn:
            'Moment-frame lateral stiffness depends jointly on columns and girders; slender girders ($I_b/I_c < 0.3$) relax top column restraint toward cantilever action, multiplying story drift.',
          solutionSummaryFa:
            'مدل‌سازی ماتریسی نشان می‌دهد افزایش معقول $I_b/I_c$ به بازه $1.0$ تا $2.5$ سختی جانبی قاب را دو تا سه برابر بهبود می‌بخشد، هرچند نسبت‌های بسیار بزرگتر دیگر بازده کاهشی دارند و فلسفه «ستون قوی–تیر ضعیف» در طراحی لرزه‌ای نیز باید هم‌زمان رعایت شود.',
          solutionSummaryEn:
            'Increasing $I_b/I_c$ into the $1.0$–$2.5$ range cuts lateral drift dramatically with diminishing returns beyond $3.0$, while seismic design simultaneously caps girder overstrength via strong-column/weak-beam checks.',
          lessonsLearnedFa: [
            'هرگز سختی جانبی یک طبقه را صرفاً با مجموع $12EI_c/h^3$ حساب نکنید مگر آنکه تیرهای سقف واقعاً صلب ($I_b/I_c \\gg 1$) باشند.',
          ],
          lessonsLearnedEn: [
            'Do not use the rigid-girder shear-building stiffness $12EI_c/h^3$ when girders are flexible relative to columns.',
          ],
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_dm_stiff_split',
          level: 'basic',
          titleFa: 'تمرین تعاملی ۱: تقسیم لنگر در گره با سختی‌های نامساوی',
          titleEn: 'Guided Practice 1: Joint Stiffness Moment Sharing',
          contextFa:
            'در گره میانی B یک تیر پیوسته $A\\text{-}B\\text{-}C$ ($L_1=L_2=5.0\\;\\text{m}$، هر دو سر A و C گیردار)، سختی مقطع دهانه چپ $I_{AB} = 3I$ و دهانه راست $I_{BC} = I$ است. کوپل پادساعتگرد $M_0 = +80.0\\;\\text{kN}\\cdot\\text{m}$ به گره B وارد می‌شود.',
          contextEn:
            'At interior joint B of fixed-fixed beam $A\\text{-}B\\text{-}C$ ($L_1=L_2=5.0\\;\\text{m}$), $I_{AB}=3I$ and $I_{BC}=I$. A CCW couple $M_0=+80.0\\;\\text{kN}\\cdot\\text{m}$ acts at B.',
          steps: [
            {
              id: 'iw_dm_s1',
              promptFa: 'گام ۱: چه درصدی از کوپل $80\\;\\text{kN}\\cdot\\text{m}$ توسط دهانه چپ ($M_{BA}$) تحمل می‌شود؟ (مقدار $M_{BA}$ بر حسب $\\text{kN}\\cdot\\text{m}$)',
              promptEn: 'Step 1: Compute moment $M_{BA}$ in $\\text{kN}\\cdot\\text{m}$ resisted by left span AB.',
              inputType: 'number',
              unit: 'kN·m',
              expectedNumber: 60,
              tolerance: 0.5,
              hintFa: 'چون طول دهانه‌ها برابر و هر دو انتهای دور گیردارند، نسبت سختی‌ها ۳ به ۱ است؛ سهم دهانه چپ $= \\frac{3}{3+1} = 75\\%$.',
              hintEn: 'Equal spans and fixed far ends give stiffness ratio $3:1$, so AB carries $\\frac{3}{4}$ of $80$.',
              simplerExampleFa: 'سه-چهارم کوپل ۸۰ برابر ۶۰ و یک-چهارم آن برای BC برابر ۲۰ است.',
              simplerExampleEn: '$\\frac{3}{4}(80) = 60\\;\\text{kN}\\cdot\\text{m}$.',
              deeperNoteFa: 'و طبق انتقال $COF = 0.5$، نیمی از $60$ یعنی $M_{AB}=+30.0\\;\\text{kN}\\cdot\\text{m}$ به تکیه‌گاه گیردار A منتقل می‌شود.',
              deeperNoteEn: 'Half carries over to fixed support A: $M_{AB} = +30.0\\;\\text{kN}\\cdot\\text{m}$.',
              remedialNoteFa: '$M_{BA} = \\frac{k_{BA}}{k_{BA}+k_{BC}} M_0 = \\frac{3}{4}(80)$.',
              remedialNoteEn: '$M_{BA} = \\frac{3}{4}(80)$.',
              misconceptions: [
                {
                  matchValue: 40,
                  feedbackFa: 'کوپل را ۵۰–۵۰ تقسیم کرده‌اید! چون سختی دهانه چپ $3I$ است، سه برابر دهانه راست لنگر جذب می‌کند.',
                  feedbackEn: 'Equal $40$-$40$ splitting ignores the $3I$ vs. $I$ stiffness contrast.',
                },
                {
                  matchValue: 20,
                  feedbackFa: 'مقدار $20$ سهم دهانه ضعیف‌تر راست ($M_{BC}$) است، نه دهانه قوی‌تر چپ ($M_{BA}$).',
                  feedbackEn: '$20$ is $M_{BC}$ on the softer span.',
                },
              ],
              solutionFa: '$M_{BA} = \\frac{3}{4}(80) = +60.0\\;\\text{kN}\\cdot\\text{m}$ و $M_{BC}=+20.0\\;\\text{kN}\\cdot\\text{m}$.',
              solutionEn: '$M_{BA}=+60.0\\;\\text{kN}\\cdot\\text{m}$ and $M_{BC}=+20.0\\;\\text{kN}\\cdot\\text{m}$.',
              solutionLatex: 'M_{BA}=\\frac{3}{4}(80)=+60.0\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'tex_dm_q1',
          category: 'quiz',
          categoryFa: 'آزمون مفهومی (مبحث ۳۴ و ۳۸)',
          categoryEn: 'Concept Quiz (Topics 34 & 38)',
          questionFa: 'در یک قاب دوپایه‌گیردار متقارن تحت بار افقی $F_h$، اگر ممان اینرسی تیر سقف ($I_b$) را $10\\times$ افزایش دهیم ($I_c$ ثابت)، کدام تغییر حتماً رخ می‌دهد؟',
          questionEn: 'In a symmetric fixed-base portal frame under lateral load $F_h$, multiplying girder inertia $I_b$ by $10\\times$ (keeping $I_c$ fixed) causes what?',
          optionsFa: [
            'کاهش چشمگیر تغییرمکان جانبی سقف $\\Delta$ و نزدیک‌شدن لنگر بالا و پایین هر ستون ($M_{BA} \\to M_{AB}$)',
            'افزایش تغییرمکان جانبی قاب به ۱۰ برابر',
            'تغییر نکردن لنگرهای ستون زیرا بار به گره وارد می‌شود',
          ],
          optionsEn: [
            'Substantial decrease in lateral sway $\\Delta$ as column end moments approach equal values ($M_{BA} \\to M_{AB}$)',
            'Tenfold increase in roof sway',
            'Zero change in column moments',
          ],
          correctIndex: 0,
          solutionFa: 'با سفت‌تر شدن شاه‌تیر، دوران گره‌های B و C به صفر میل می‌کند؛ ستون‌ها به‌سمت حالت دو سر کاملاً گیردار با جابه‌جایی جانبی ($\\Delta = F_h h^3 / 24EI_c$) می‌روند.',
          solutionEn: 'Stiffening the girder suppresses $\\theta_B, \\theta_C \\to 0$, pushing columns toward doubly fixed sway behavior with $M_{AB} \\approx M_{BA}$.',
        },
      ],
      glossaryAdditions: [
        { termFa: 'درجه نامعینی سینماتیکی', termEn: 'Kinematic Indeterminacy', symbol: 'D_k', noteFa: 'تعداد جابه‌جایی‌ها و دوران‌های مستقل گرهی مجهول در روش سختی.', noteEn: 'Number of independent unknown nodal displacements/rotations.' },
        { termFa: 'نسبت سختی تیر به ستون', termEn: 'Beam-to-Column Stiffness Ratio', symbol: 'I_b / I_c', noteFa: 'پارامتر کنترل‌کننده دوران گره قاب و جابه‌جایی جانبی.', noteEn: 'Key ratio governing joint restraint and lateral drift.' },
      ],
      bibliographyIds: ['bib_mcguire_msa', 'bib_kassimali_sa', 'bib_ghali_unified'],
      qualityRubric: {
        depth25: 23,
        fromZero20: 19,
        examples15: 15,
        practical15: 14,
        refs10: 9,
        practice10: 9,
        ux5: 5,
      },
    },
  },

  f2_slope_deflection: {
    visualFigures: [
      {
        src: '/images/mechanics/mech_combined_bridge_sections.webp',
        titleFa: 'تغییر خط وتر عضو (ψ = Δ/L) در قاب با جابه‌جایی جانبی و نشست پی',
        titleEn: 'Chord Rotation (ψ = Δ/L) in Sway Frames & Settling Supports',
        captionFa:
          'در روش شیب–افت، چه نشست قائم پایه D ($\\psi_{BC} = -\\delta_D/L$) و چه حرکت جانبی سقف به راست ($\\psi_{\\text{col}} = -\\Delta/h$) مستقیماً از طریق ترم $-3\\psi_{ij}$ وارد معادلات تعادل لنگرها می‌شوند.',
        captionEn:
          'In Slope-Deflection, both pier settlement ($\\psi_{BC}=-\\delta_D/L$) and lateral frame sway ($\\psi_{\\text{col}}=-\\Delta/h$) enter moment equilibrium identically via $-3\\psi_{ij}$.',
        kind: 'cross_section',
      },
    ],
    academicExt: {
      lastReviewedDate: '2026-11-29',
      standardDisclaimerFa:
        'تحلیل شیب–افت فرض می‌کند اعضا خطی–کشسان، منشوری و از نظر محوری صلب‌اند و تغییرشکل برشی ناچیز است.',
      standardDisclaimerEn:
        'Classical Slope-Deflection assumes prismatic linear-elastic members, negligible axial shortening, and small rotations.',
      interactiveSandboxType: 'indeterminate_classical',
      interactiveSandboxDefaultTab: 'slope_deflection_sway',
      beforeYouStartPrereqs: [
        {
          id: 'pre_sd_sign',
          conceptFa: 'تعیین علامت پادساعتگرد (+) برای دوران گره $\\theta$، چرخش وتر $\\psi$ و $FEM$',
          conceptEn: 'Consistent CCW (+) Sign Convention for $\\theta$, $\\psi$, and $FEM$',
          quickCheckFa: 'اگر در یک تیر افقی A–B، تکیه‌گاه راست B به اندازه $\\Delta$ پایین برود، وتر AB ساعتگرد می‌چرخد یا پادساعتگرد؟ علامت $\\psi_{AB}$ چیست؟',
          quickCheckEn: 'On horizontal span AB, if right support B settles downward by $\\Delta$, is chord rotation $\\psi_{AB}$ positive (CCW) or negative (CW)?',
          remedialTitleFa: 'مرور سریع: قاعده دست چپ/ساعت برای چرخش وتر $\\psi_{ij}$',
          remedialTitleEn: 'Quick Refresher: Chord Rotation Sign Rule',
          remedialBodyFa:
            'خط AB را به‌صورت یک عقربه ساعت فرض کنید: وقتی سر راست B پایین می‌افتد، عقربه مثل حرکت ساعت (CW) پایین می‌آید؛ بنابراین $\\psi_{AB} = -\\Delta/L < 0$ است! اما برای دهانه بعدی BC وقتی B پایین می‌افتد، انتهای چپ پایین آمده و وتر BC پادساعتگرد (CCW) می‌چرخد ($\\psi_{BC} = +\\Delta/L > 0$).',
          remedialBodyEn:
            'Picture chord AB as a clock hand: if B drops, AB tilts clockwise ($\\psi_{AB} = -\\Delta/L < 0$), whereas the adjacent span BC tilts counter-clockwise ($\\psi_{BC} = +\\Delta/L > 0$).',
          remedialLatex: '\\text{Downward } \\delta_B \\implies \\psi_{AB}=-\\frac{\\delta_B}{L_1},\\quad \\psi_{BC}=+\\frac{\\delta_B}{L_2}',
        },
      ],
      formulaDetails: [
        {
          formulaIndex: 0,
          derivationFa:
            'معادله شیب–افت جمع برهم‌نهی چهار پاسخ پایه یک عضو دوسرگیردار است: دوران نزدیک ($4EI\\theta_i/L$)، دوران دور ($2EI\\theta_j/L$)، چرخش جسم صلب وتر بدون تغییر زاویه گره‌ها ($-6EI\\psi_{ij}/L$) و لنگر گیرداری بارهای دهانه (شامل بار ثقلی یا حرارتی $FEM_{ij}^T = +\\frac{EI\\alpha\\Delta T}{h}$ هنگام گرمای بیشتر تار پایین).',
          derivationEn:
            'Summing fixed-end states for near rotation ($4EI\\theta_i/L$), far rotation ($2EI\\theta_j/L$), rigid chord tilt ($-6EI\\psi_{ij}/L$), and span/thermal $FEM_{ij}$ yields the general Slope-Deflection equation.',
          assumptionsFa: ['قرارداد پادساعتگرد (CCW) برای تمامی لنگرهای انتهایی و زاویه‌ها'],
          assumptionsEn: ['Counter-clockwise positive convention for all member-end moments and rotations'],
          limitationsFa: ['در قاب‌های نامتقارن یا با بار جانبی حتماً یک معادله برش طبقه برای مجهول اضافی $\\Delta$ لازم است'],
          limitationsEn: ['Frames with lateral loads or asymmetry require an additional shear equilibrium equation for sway $\\Delta$'],
          standardBasis: 'Maney (1915) Classical Slope-Deflection Formulation',
        },
        {
          formulaIndex: 1,
          derivationFa:
            'از معادله انتهای دور مفصلی $M_{ji} = \\frac{2EI}{L}(2\\theta_j + \\theta_i - 3\\psi_{ij}) + FEM_{ji} = 0$ مقدار $\\theta_j$ را حل و در $M_{ij}$ جایگزین می‌کنیم که نتیجه آن معادله اصلاح‌شده $\\frac{3EI}{L}(\\theta_i-\\psi_{ij}) + (FEM_{ij}-\\frac{1}{2}FEM_{ji})$ است.',
          derivationEn:
            'Setting $M_{ji}=0$ at a pinned/roller exterior end eliminates $\\theta_j$, producing stiffness $3EI/L$ and modified fixed-end moment $FEM_{ij} - \\frac{1}{2}FEM_{ji}$.',
          assumptionsFa: ['تکیه‌گاه انتهای $j$ مفصل یا غلتک بدون کوپل خارجی است'],
          assumptionsEn: ['Exterior support $j$ is pin/roller with zero applied couple'],
          limitationsFa: ['در گره‌های میانی بین دو دهانه مجاز نیست چون $\\theta_j$ بین دو عضو مشترک است'],
          limitationsEn: ['Applies only to exterior pin/roller ends, never interior continuous joints'],
          standardBasis: 'Static Condensation of Pinned Exterior Ends',
        },
      ],
      physicalInterpretationFa:
        'شیب و افت نشان می‌دهد چرا نشست‌های تکیه‌گاهی در دهانه‌های کوتاه و تیرهای صلب بسیار خطرناک‌اند: سهم لنگر ناشی از نشست با $\\frac{6EI\\Delta}{L^2}$ متناسب است (عکـس مجذور طول دهانه!). اگر دهانه نصف شود، همان نشست کوچک $15\\;\\text{mm}$ چهار برابر لنگر ترک‌خوردگی بیشتر تولید می‌کند.',
      physicalInterpretationEn:
        'Settlement-induced moments scale as $6EI\\Delta/L^2$: halving a span quadruples locked-in bending moment for the exact same $15\\;\\text{mm}$ foundation settlement.',
      methodComparisonFa:
        'در مقایسه با هاردی کراس، روش شیب–افت برای قاب‌های با تغییرمکان جانبی (Sway) و نشست پی تمیزتر و مستقیم‌تر است زیرا همه مجهولات ($\\theta_B, \\theta_C, \\Delta$) هم‌زمان در یک دستگاه خطی حل می‌شوند، بی‌آنکه نیاز به دو مرحله حل‌کردن نیروی نگهدارنده $R$ و اصلاح تکرارشونده داشته باشد.',
      methodComparisonEn:
        'For sway frames and support settlements, Slope-Deflection solves $\\theta_i$ and $\\Delta$ simultaneously in one linear system without Hardy Cross’s two-stage holding-force ($R$) iteration.',
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'مثال ۱ (مقدماتی): تیر پیوسته دو دهانه بدون نشست و جابه‌جایی جانبی',
          levelEn: 'Example 1 (Basic): Non-Sway 2-Span Continuous Beam',
          standardBasisFa: 'مبحث ۳۷ — تحلیل تیر پیوسته با تک مجهول $\\theta_B$',
          standardBasisEn: 'Topic 37 — Single-Unknown Continuous Beam Solve',
          titleFa: 'تیر پیوسته $A\\text{-}B\\text{-}C$ ($L_1=6\\;\\text{m}, L_2=5\\;\\text{m}$)',
          titleEn: '2-Span Beam $A\\text{-}B\\text{-}C$ ($L_1=6\\;\\text{m}, L_2=5\\;\\text{m}$)',
          givenFa: 'تیر دوسرگیردار $A\\text{-}B\\text{-}C$ دارای $L_1=6\\;\\text{m}$ ($w_1=18\\;\\text{kN/m}$)، $L_2=5\\;\\text{m}$ (بار وسط دهانه $P_2=40\\;\\text{kN}$)، $EI=40000\\;\\text{kN}\\cdot\\text{m}^2$ و نشست صفر.',
          givenEn: 'Fixed-fixed beam $A\\text{-}B\\text{-}C$ ($L_1=6\\;\\text{m}, w_1=18\\;\\text{kN/m}$; $L_2=5\\;\\text{m}, P_2=40\\;\\text{kN}$; $EI=40000\\;\\text{kN}\\cdot\\text{m}^2$).',
          assumptionsFa: ['قرارداد CCW مثبت', '$\\theta_A=\\theta_C=0$'],
          assumptionsEn: ['CCW positive', '$\\theta_A=\\theta_C=0$'],
          steps: [
            {
              fa: 'گام ۱: $FEM$ها و معادله تعادل گره B ($M_{BA}+M_{BC}=0$)',
              en: 'Step 1: FEMs & joint B equilibrium',
              latex: 'FEM_{BA}=-54.0,\\; FEM_{BC}=+25.0 \\implies 58666.7\\,\\theta_B = 29.0 \\implies \\theta_B = +0.4943\\;\\text{mrad}',
            },
            {
              fa: 'گام ۲: لنگرهای انتهایی نهایی',
              en: 'Step 2: Final member end moments',
              latex: 'M_{AB}=+60.59,\\; M_{BA}=-40.82,\\; M_{BC}=+40.82,\\; M_{CB}=-17.09\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
          answerFa: 'پاسخ نهایی: $\\theta_B = +0.4943\\;\\text{mrad}$ و لنگر منفی روی تکیه‌گاه میانی $40.82\\;\\text{kN}\\cdot\\text{m}$ است (تطبیق کامل با ابزار ۱۸).',
          answerEn: 'Answer: $\\theta_B = +0.4943\\;\\text{mrad}$, interior moment $40.82\\;\\text{kN}\\cdot\\text{m}$ (matches Calculator 18).',
        },
        {
          level: 'intermediate',
          levelFa: 'مثال ۲ (متوسط — مباحث ۳۹ و ۴۰): اثر نشست تکیه‌گاه B و فرم حرارتی شیب–افت',
          levelEn: 'Example 2 (Intermediate — Topics 39–40): Settlement $\\delta_B=15\\;\\text{mm}$ & Thermal FEM',
          standardBasisFa: 'مبحث ۳۹ — چرخش وتر $\\psi_{AB}, \\psi_{BC}$ در تیر پیوسته',
          standardBasisEn: 'Topic 39 — Support Settlement Chord Rotations $\\psi_{AB}, \\psi_{BC}$',
          titleFa: 'تحلیل لنگرهای القایی ناشی از نشست $\\delta_B = 15\\;\\text{mm}$ در تیر پیوسته',
          titleEn: 'Settlement-Induced Moments for $\\delta_B = 15\\;\\text{mm}$ in Beam $A\\text{-}B\\text{-}C$',
          givenFa: 'در همان تیر پیوسته مثال ۱ ($L_1=6\\;\\text{m}, L_2=5\\;\\text{m}, EI=40000\\;\\text{kN}\\cdot\\text{m}^2$) بدون بار ثقلی، تکیه‌گاه میانی B به اندازه $\\delta_B = 15\\;\\text{mm} = 0.015\\;\\text{m}$ به پایین نشست می‌کند.',
          givenEn: 'Same continuous beam ($L_1=6\\;\\text{m}, L_2=5\\;\\text{m}, EI=40000\\;\\text{kN}\\cdot\\text{m}^2$) with zero gravity load experiences $\\delta_B = 15\\;\\text{mm}$ downward settlement at B.',
          assumptionsFa: ['وتر AB ساعتگرد می‌چرخد ($\\psi_{AB}<0$) و وتر BC پادساعتگرد می‌چرخد ($\\psi_{BC}>0$)'],
          assumptionsEn: ['Chord AB rotates CW ($\\psi_{AB}<0$); chord BC rotates CCW ($\\psi_{BC}>0$)'],
          steps: [
            {
              fa: 'گام ۱: محاسبه دقیق زوایای چرخش وتر $\\psi_{AB}$ و $\\psi_{BC}$',
              en: 'Step 1: Compute exact chord rotations $\\psi_{AB}$ and $\\psi_{BC}$',
              latex: '\\psi_{AB} = -\\frac{0.015}{6} = -2.50\\;\\text{mrad}, \\qquad \\psi_{BC} = +\\frac{0.015}{5} = +3.00\\;\\text{mrad}',
            },
            {
              fa: 'گام ۲: نوشتن $M_{BA}, M_{BC}$ و حل تعادل $M_{BA}+M_{BC}=0$',
              en: 'Step 2: Write $M_{BA}, M_{BC}$ and solve $M_{BA}+M_{BC}=0$',
              latex: '(26666.7\\,\\theta_B + 100.0) + (32000\\,\\theta_B - 144.0) = 0 \\implies 58666.7\\,\\theta_B = +44.0 \\implies \\theta_B = +0.750\\;\\text{mrad}',
            },
            {
              fa: 'گام ۳: لنگرهای نهایی القاشده در تکیه‌گاه‌ها (+ گرادیان دما برای کنترل مقایسه)',
              en: 'Step 3: Exact settlement moments (+ thermal FEM note)',
              latex: 'M_{AB}=+110.0,\\; M_{BA}=+120.0,\\; M_{BC}=-120.0,\\; M_{CB}=-132.0\\;\\text{kN}\\cdot\\text{m}\\;\\Big(FEM_{ij}^{T}=\\pm\\frac{EI\\alpha\\Delta T}{h}\\Big)',
            },
          ],
          answerFa: 'پاسخ نهایی: تنها $15\\;\\text{mm}$ نشست در B لنگرهای عظیم $110$ تا $132\\;\\text{kN}\\cdot\\text{m}$ در تکیه‌گاه‌ها ایجاد کرد (تراز گره B: $+120-120=0$). همچنین برای گرادیان دمای $T_{\\text{bot}}-T_{\\text{top}} = \\Delta T$ کافی است $FEM_{ij}^T = +\\frac{EI\\alpha\\Delta T}{h}$ و $FEM_{ji}^T = -\\frac{EI\\alpha\\Delta T}{h}$ را به فرمول شیب–افت اضافه کنید.',
          answerEn: 'Answer: $15\\;\\text{mm}$ settlement creates $+110, +120, -120, -132\\;\\text{kN}\\cdot\\text{m}$ end moments; thermal gradients simply add $FEM_{ij}^T = +EI\\alpha\\Delta T/h, FEM_{ji}^T=-EI\\alpha\\Delta T/h$.',
        },
        {
          level: 'advanced',
          levelFa: 'مثال ۳ (پیشرفته — مبحث ۳۵ و ۳۸): تحلیل کامل قاب نامعین با تغییرمکان جانبی (Sway)',
          levelEn: 'Example 3 (Advanced — Topics 35 & 38): Complete 3-DOF Sway Portal Frame',
          standardBasisFa: 'مباحث ۳۵ و ۳۸ — معادلات شیب–افت با بار ثقلی و بار جانبی هم‌زمان',
          standardBasisEn: 'Topics 35 & 38 — Coupled Gravity + Lateral Sway Slope-Deflection',
          titleFa: 'حل قاب دوپایه‌گیردار $ABCD$ تحت بار جانبی $F_h=36\\;\\text{kN}$ و بار گسترده تیر $w=18\\;\\text{kN/m}$',
          titleEn: 'Fixed Portal Frame $ABCD$ Under Lateral $F_h=36\\;\\text{kN}$ + Girder UDL $w=18\\;\\text{kN/m}$',
          givenFa: 'قاب تک‌دهانه $ABCD$ دارای $L=6.0\\;\\text{m}$، $h=4.0\\;\\text{m}$، $EI_c = 25000\\;\\text{kN}\\cdot\\text{m}^2$ و $I_b/I_c = 1.5$ ($k_c=k_b=12500$) تحت نیروی جانبی $F_h=36.0\\;\\text{kN}$ به سمت راست در B و بار گسترده رو به پایین $w=18.0\\;\\text{kN/m}$ روی شاه‌تیر BC قرار دارد.',
          givenEn: 'Portal frame $ABCD$ ($L=6\\;\\text{m}, h=4\\;\\text{m}, EI_c=25000\\;\\text{kN}\\cdot\\text{m}^2, I_b/I_c=1.5$) carries lateral force $F_h=36\\;\\text{kN}$ at B and girder UDL $w=18\\;\\text{kN/m}$.',
          assumptionsFa: ['جابه‌جایی جانبی $\\Delta$ به راست مثبت ⇒ $\\psi_{AB}=\\psi_{CD}=-\\Delta/h$', 'سه مجهول: $\\theta_B, \\theta_C, \\Delta$'],
          assumptionsEn: ['Rightward sway $\\Delta > 0 \\implies \\psi_{AB}=\\psi_{CD}=-\\Delta/h$', 'Three unknowns: $\\theta_B, \\theta_C, \\Delta$'],
          steps: [
            {
              fa: 'گام ۱: محاسبه لنگرهای گیرداری شاه‌تیر و نوشتن ۳ معادله تعادل ($M_B=0, M_C=0, \\sum F_x=0$)',
              en: 'Step 1: Girder FEMs and 3 equilibrium equations (joints B, C + story shear)',
              latex: 'FEM_{BC}=-FEM_{CB}=+\\frac{18(6)^2}{12}=+54.0, \\qquad \\frac{M_{AB}+M_{BA}+M_{CD}+M_{DC}}{h} = F_h = 36.0',
            },
            {
              fa: 'گام ۲: تشکیل دستگاه خطی $3\\times 3$ بر حسب $\\theta_B, \\theta_C, \\Delta$',
              en: 'Step 2: Assemble coupled $3\\times 3$ linear system',
              latex: '\\begin{cases} 50000\\,\\theta_B + 12500\\,\\theta_C + 9375\\,\\Delta = -54 \\\\ 12500\\,\\theta_B + 50000\\,\\theta_C + 9375\\,\\Delta = +54 \\\\ 9375\\,\\theta_B + 9375\\,\\theta_C + 9375\\,\\Delta = 36 \\end{cases}',
            },
            {
              fa: 'گام ۳: حل دستگاه و بازیابی تمام لنگرهای انتهایی قاب',
              en: 'Step 3: Solve unknowns and recover all 6 end moments',
              latex: '\\theta_B=-2.263,\\; \\theta_C=+0.617\\;\\text{mrad},\\; \\Delta=+5.486\\;\\text{mm} \\implies M_{AB}=+23.14,\\; M_{BA}=-5.14,\\; M_{CB}=-66.86,\\; M_{DC}=+59.14\\;\\text{kN}\\cdot\\text{m}',
            },
            {
              fa: 'گام ۴: کنترل کامل برش پایه ستون‌ها ($R_{Ax}+R_{Dx}+F_h=0$)',
              en: 'Step 4: Global horizontal shear check across both columns',
              latex: 'V_{\\text{cols}} = \\frac{23.14 - 5.14 + 66.86 + 59.14}{4.0} = \\frac{144.0}{4.0} = 36.0\\;\\text{kN} = F_h',
            },
          ],
          answerFa: 'پاسخ نهایی: تغییرمکان جانبی سقف $+5.49\\;\\text{mm}$ است و در گره سمت چپ B لنگر بار جانبی و بار ثقلی بخشی از یکدیگر را خنثی کرده‌اند ($|M_{BA}|=5.14\\;\\text{kN}\\cdot\\text{m}$)، در حالی که در گوشه سمت راست C با هم جمع شده و لنگر بحرانی $66.86\\;\\text{kN}\\cdot\\text{m}$ ایجاد کرده‌اند! در تب «قاب نامعین (Sway)» بالای صفحه دقیقاً همین اعداد را با مقادیر زنده ببینید.',
          answerEn: 'Answer: Roof sway $\\Delta=+5.49\\;\\text{mm}$; gravity and lateral moments partially cancel at knee B ($5.14\\;\\text{kN}\\cdot\\text{m}$) while reinforcing at knee C ($66.86\\;\\text{kN}\\cdot\\text{m}$)—explore live in the interactive lab above!',
        },
      ],
      caseStudies: [
        {
          id: 'cs_sd_combined_corner',
          titleFa: 'برهم‌نهی بحرانی بار باد/زلزله و بار ثقلی در گوشه بادپناه قاب خمشی',
          titleEn: 'Leeward Knee Moment Concentration Under Combined Gravity + Lateral Sway',
          contextFa: 'قاب‌های خمشی سوله‌ها و ساختمان‌های تک‌دهانه',
          contextEn: 'Industrial Portal & Low-Rise Moment Frames',
          isHypothetical: false,
          standardBasis: 'رفتار سازه‌ای ترکیب بار جانبی و ثقلی',
          problemFa:
            'در یک قاب تک‌دهانه، لنگر بار ثقلی تیر در گره راست ساعتگرد و لنگر بار جانبی باد از چپ به راست نیز در گره راست هم‌جهت است، بنابراین گوشه راست (Leeward Knee) همواره بیشترین لنگر خمشی و نیاز اتصال صلب را تجربه می‌کند.',
          problemEn:
            'When rightward lateral sway combines with girder UDL, the leeward knee joint (C) accumulates additive end moments while windward knee (B) partially cancels, governing haunch and beam-column joint detailing.',
          solutionSummaryFa:
            'تحلیل شیب–افت یا ماتریسی با نشان دادن توزیع نامتقارن لنگر بین دو ستون چپ و راست، نیاز به بررسی هر دو جهت بار جانبی ($\\pm F_h$) در طراحی واقعی را اثبات می‌کند.',
          solutionSummaryEn:
            'Reversible $\\pm F_h$ lateral checks ensure both knees are sized for the additive leeward combination.',
          lessonsLearnedFa: [
            'همواره جهت برعکس بار جانبی ($-F_h$) را نیز کنترل کنید تا گوشه چپ نیز برای حالت معکوس طراحی شود.',
          ],
          lessonsLearnedEn: [
            'Always evaluate reversed lateral loading ($-F_h$) so both beam-column joints withstand critical demands.',
          ],
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_sd_sway',
          level: 'intermediate',
          titleFa: 'تمرین تعاملی ۱: برش ستون و زوایای چرخش در قاب با نشست یا جابه‌جایی جانبی',
          titleEn: 'Guided Practice 1: Chord Rotation & Shear Check in Sway/Settling Systems',
          contextFa:
            'در یک تیر پیوسته A–B–C، دهانه AB به طول $L_1 = 6.0\\;\\text{m}$ و دهانه BC به طول $L_2 = 4.0\\;\\text{m}$ است. تکیه‌گاه B به اندازه $\\delta_B = 12.0\\;\\text{mm}$ به پایین نشست می‌کند.',
          contextEn:
            'Continuous beam A–B–C has $L_1 = 6.0\\;\\text{m}$ and $L_2 = 4.0\\;\\text{m}$. Interior support B settles downward by $\\delta_B = 12.0\\;\\text{mm}$.',
          steps: [
            {
              id: 'iw_sd_s1',
              promptFa: 'گام ۱: زاویه چرخش وتر دهانه اول ($\\psi_{AB}$ بر حسب $\\text{mrad}$ با علامت صحیح CCW+) چند است؟',
              promptEn: 'Step 1: Compute chord rotation $\\psi_{AB}$ in $\\text{mrad}$ (with CCW+ sign).',
              inputType: 'number',
              unit: 'mrad',
              expectedNumber: -2,
              tolerance: 0.1,
              hintFa: 'انتهای راست B نسبت به A پایین رفته پس وتر AB ساعتگرد (منفی) می‌چرخد: $-12\\;\\text{mm} / 6\\;\\text{m}$.',
              hintEn: 'B drops relative to A so AB rotates CW (negative): $-0.012 / 6$.',
              simplerExampleFa: '$-0.012 / 6 = -0.002\\;\\text{rad} = -2.0\\;\\text{mrad}$.',
              simplerExampleEn: '$-12\\;\\text{mm}/6\\;\\text{m} = -2.0\\;\\text{mrad}$.',
              deeperNoteFa: 'در دهانه مجاور BC چون سر چپ B پایین رفته، $\\psi_{BC} = +12/4 = +3.0\\;\\text{mrad}$ (مثبت) است.',
              deeperNoteEn: 'Adjacent span BC has $\\psi_{BC} = +12/4 = +3.0\\;\\text{mrad}$ (positive CCW).',
              remedialNoteFa: '$\\psi_{AB} = -\\delta_B / L_1$.',
              remedialNoteEn: '$\\psi_{AB} = -\\delta_B / L_1$.',
              misconceptions: [
                {
                  matchValue: 2,
                  feedbackFa: 'مقدار ۲ درست است اما علامت ساعتگرد منفی فراموش شده! پایین رفتن تکیه‌گاه سمت راست وتر AB را ساعتگرد ($-2.0\\;\\text{mrad}$) می‌چرخاند.',
                  feedbackEn: 'Magnitude $2.0$ is right, but remember CW chord tilt is negative ($-2.0\\;\\text{mrad}$).',
                },
              ],
              solutionFa: '$\\psi_{AB} = -\\frac{0.012}{6.0} = -2.0\\;\\text{mrad}$.',
              solutionEn: '$\\psi_{AB} = -0.012/6.0 = -2.0\\;\\text{mrad}$.',
              solutionLatex: '\\psi_{AB} = -2.00\\;\\text{mrad},\\quad \\psi_{BC} = +3.00\\;\\text{mrad}',
            },
            {
              id: 'iw_sd_s2',
              promptFa: 'گام ۲: در قاب دوپایه‌گیردار با ارتفاع $h = 4.0\\;\\text{m}$، اگر لنگرهای ستون چپ $M_{AB}=+23.0$ و $M_{BA}=-5.0\\;\\text{kN}\\cdot\\text{m}$ (CCW+) باشند، نیروی برشی افقی منتقل‌شده به تکیه‌گاه A ($|R_{Ax}|$ بر حسب $\\text{kN}$) چند است؟',
              promptEn: 'Step 2: For a $4.0\\;\\text{m}$ tall fixed column with $M_{AB}=+23.0$ and $M_{BA}=-5.0\\;\\text{kN}\\cdot\\text{m}$ (CCW+), compute base shear $|R_{Ax}|$ in $\\text{kN}$.',
              inputType: 'number',
              unit: 'kN',
              expectedNumber: 4.5,
              tolerance: 0.2,
              hintFa: 'تعادل لنگر حول سر ستون B می‌دهد: $R_{Ax}\\cdot h + M_{AB} + M_{BA} = 0 \\implies |R_{Ax}| = |M_{AB}+M_{BA}|/h$.',
              hintEn: 'Moment equilibrium of column AB about B: $|R_{Ax}| = |M_{AB}+M_{BA}|/h = |23-5|/4$.',
              simplerExampleFa: 'جمع جبری لنگر دو سر ستون برابر $23 - 5 = 18$ و تقسیم بر ارتفاع $4$ برابر $4.5\\;\\text{kN}$ است.',
              simplerExampleEn: '$(23 - 5)/4 = 4.5\\;\\text{kN}$.',
              deeperNoteFa: 'چون $M_{AB}+M_{BA} = +18\\;\\text{kN}\\cdot\\text{m}$ پادساعتگرد است، واکنش افقی $R_{Ax} = -4.5\\;\\text{kN}$ به سمت چپ برای مقاومت در برابر بار باد به سمت راست عمل می‌کند!',
              deeperNoteEn: 'Positive CCW end-moment sum requires leftward base reaction $R_{Ax}=-4.5\\;\\text{kN}$ resisting rightward lateral load.',
              remedialNoteFa: '$|R_{Ax}| = (23 + (-5))/4$.',
              remedialNoteEn: '$|R_{Ax}| = (23 - 5)/4$.',
              misconceptions: [
                {
                  matchValue: 7,
                  feedbackFa: 'به‌جای جمع جبری لنگرها، قدرمطلق آن‌ها را جمع کرده‌اید ($23+5=28 \\Rightarrow 7$)! همیشه از جمع جبری با علامت CCW+ استفاده کنید.',
                  feedbackEn: 'Sum algebraically with CCW+ signs ($23 + (-5) = 18$), not $|23|+|-5|$.',
                },
              ],
              solutionFa: '$|R_{Ax}| = \\frac{23.0 + (-5.0)}{4.0} = 4.50\\;\\text{kN}$.',
              solutionEn: '$|R_{Ax}| = (23.0 - 5.0)/4.0 = 4.50\\;\\text{kN}$.',
              solutionLatex: 'R_{Ax} = -\\frac{M_{AB}+M_{BA}}{h} = -\\frac{23 - 5}{4} = -4.50\\;\\text{kN}',
            },
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'tex_sd_q1',
          category: 'quiz',
          categoryFa: 'آزمون مفهومی (مبحث ۴۰ و ۳۵)',
          categoryEn: 'Concept Quiz (Topics 35 & 40)',
          questionFa: 'در یک تیر دوسرگیردار، اگر کف تیر $\\Delta T$ درجه گرم‌تر از سطح بالای تیر باشد، لنگرهای گیرداری حرارتی ($FEM_{AB}^T$ و $FEM_{BA}^T$ با قرارداد CCW+) کدام‌اند؟',
          questionEn: 'In a fixed-fixed beam where the bottom fiber is $\\Delta T$ warmer than the top, what are the thermal Fixed-End Moments (CCW+)?',
          optionsFa: [
            '$FEM_{AB}^T = +\\frac{EI\\alpha\\Delta T}{h}$ و $FEM_{BA}^T = -\\frac{EI\\alpha\\Delta T}{h}$ (نگهداشتن خیز لبخندی با لنگر منفی/اخطاری ثابت)',
            '$FEM_{AB}^T = FEM_{BA}^T = 0$ چون دو سر تیر مانع انبساط محوری نمی‌شوند',
            '$FEM_{AB}^T = -\\frac{EI\\alpha\\Delta T}{h}$ و $FEM_{BA}^T = +\\frac{EI\\alpha\\Delta T}{h}$',
          ],
          optionsEn: [
            '$FEM_{AB}^T = +\\frac{EI\\alpha\\Delta T}{h}$ and $FEM_{BA}^T = -\\frac{EI\\alpha\\Delta T}{h}$',
            'Zero at both ends',
            '$FEM_{AB}^T = -\\frac{EI\\alpha\\Delta T}{h}$ and $FEM_{BA}^T = +\\frac{EI\\alpha\\Delta T}{h}$',
          ],
          correctIndex: 0,
          solutionFa: 'گرم‌تر بودن تار پایینی تمایل به انحنای لبخندی دارد؛ پس تکیه‌گاه‌های گیردار با اعمال لنگر اخطاری ثابت (چپ CCW مثبت و راست CW منفی) دوران دو سر را صفر نگه می‌دارند.',
          solutionEn: 'Warmer bottom fiber tries to curl concave-up; fixed clamps impose constant hogging moment ($+$CCW at left, $-$CW at right) to hold slopes zero.',
        },
      ],
      glossaryAdditions: [
        { termFa: 'زاویه چرخش وتر', termEn: 'Chord Rotation Angle', symbol: 'ψ = Δ / L', noteFa: 'دوران خط واصل دو گره ناشی از نشست یا جابه‌جایی جانبی (CCW مثبت).', noteEn: 'Rigid rotation of member chord due to relative displacement.' },
        { termFa: 'معادله برش طبقه', termEn: 'Story Shear Equation', symbol: 'ΣV_col + F_h = 0', noteFa: 'معادله تعادل اضافی برای تعیین تغییرمکان جانبی مجهول $\\Delta$ در قاب‌ها.', noteEn: 'Extra equilibrium equation solving unknown lateral sway $\\Delta$.' },
      ],
      bibliographyIds: ['bib_hibbeler_sa', 'bib_kassimali_sa', 'bib_mit_ocw'],
      qualityRubric: {
        depth25: 24,
        fromZero20: 19,
        examples15: 15,
        practical15: 14,
        refs10: 9,
        practice10: 10,
        ux5: 5,
      },
    },
  },

  f2_moment_dist: {
    visualFigures: [
      {
        src: '/images/mechanics/mech_axial_clevis_test.webp',
        titleFa: 'بازتوزیع لنگر بر حسب سختی اعضا و کنترل چرخه‌ای هاردی کراس',
        titleEn: 'Stiffness-Proportional Moment Distribution & Convergence Verification',
        captionFa:
          'جدول تکراری هاردی کراس بدون حل دستگاه ماتریسی، در چند چرخه بالانس و انتقال ($COF = +0.5$) دقیقاً به لنگرهای روش شیب–افت همگرا می‌شود.',
        captionEn:
          'Without matrix inversion, Hardy Cross iterative balancing and $50\\%$ carry-over converge directly to the exact Slope-Deflection benchmark.',
        kind: 'lab_setup',
      },
    ],
    academicExt: {
      lastReviewedDate: '2026-11-29',
      standardDisclaimerFa:
        'روش هاردی کراس برای تحلیل دستی خطی–کشسان تیرهای پیوسته و قاب‌های کم‌درجه بسیار کارآمد است؛ برای سازه‌های سه‌بعدی، نامنظم و غیرخطی باید از تحلیل ماتریسی و کنترل‌های نرم‌افزاری استفاده کرد.',
      standardDisclaimerEn:
        'Hardy Cross distribution is an educational/hand-check linear method; complex 3D or nonlinear systems require full matrix stiffness analysis.',
      interactiveSandboxType: 'indeterminate_classical',
      interactiveSandboxDefaultTab: 'hardy_cross_table',
      beforeYouStartPrereqs: [
        {
          id: 'pre_hc_df',
          conceptFa: 'ضریب توزیع $DF$، کاهش $3/4$ انتهای مفصلی و علامت $+0.5$ برای $COF$',
          conceptEn: 'Distribution Factors, $3/4$ Pin Reduction & $+0.5$ Carry-Over Sign',
          quickCheckFa: 'اگر در یک چرخه بالانس، به عضو BC لنگر توزیع‌شده $\\text{Dist}_{BC} = +12.0\\;\\text{kN}\\cdot\\text{m}$ بدهیم، چه لنگری به انتهای دور C (گیر‌دار) منتقل می‌شود؟',
          quickCheckEn: 'If balancing distributes $+12.0\\;\\text{kN}\\cdot\\text{m}$ to member BC, what carry-over moment arrives at fixed far end C?',
          remedialTitleFa: 'مرور سریع: علامت ضریب انتقال همواره $+0.5$ است!',
          remedialTitleEn: 'Quick Refresher: Carry-Over Factor Is Always $+0.5$ (Same Sign)',
          remedialBodyFa:
            'انتقال به انتهای دور گیردار برابر $+\\frac{1}{2}\\text{Dist}_{BC} = +6.0\\;\\text{kN}\\cdot\\text{m}$ است (هم‌علامت با لنگر توزیع‌شده، نه قرینه آن!). اگر C یک مفصل انتهایی آزاد باشد و از اول سختی $\\frac{3}{4}I/L$ گرفته باشیم، انتقال به C صفر است.',
          remedialBodyEn:
            'Carry-over retains the same CCW+ sign: $+0.5(+12.0)=+6.0\\;\\text{kN}\\cdot\\text{m}$ at a fixed far end, and $0$ at a reduced exterior pin ($\\frac{3}{4}I/L$).',
          remedialLatex: 'CO_{C\\leftarrow B} = +\\frac{1}{2}\\,\\text{Dist}_{BC} = +6.0\\;\\text{kN}\\cdot\\text{m}',
        },
      ],
      formulaDetails: [
        {
          formulaIndex: 0,
          derivationFa:
            'سختی دورانی سر نزدیک برای انتهای دور گیردار $\\frac{4EI}{L}$، برای انتهای دور مفصلی $\\frac{3EI}{L}$ ($\\alpha=\\frac{3}{4}$)، برای خمش متقارن ($\\theta_j=-\\theta_i$) برابر $\\frac{2EI}{L}$ ($\\alpha=\\frac{1}{2}$) و برای خمش پادمتقارن ($\\theta_j=+\\theta_i$) برابر $\\frac{6EI}{L}$ ($\\alpha=\\frac{3}{2}$) است. چون عامل $4E$ در صورت و مخرج $DF = k_{ij}/\\sum k$ ساده می‌شود، تنها نسبت‌های $I/L$ کافی است.',
          derivationEn:
            'Relative stiffness uses $I/L$ multiplied by boundary factor $\\alpha$: $1$ (fixed far), $3/4$ (pinned far), $1/2$ (symmetric bending), or $3/2$ (antisymmetric bending), since $4E$ cancels in $DF = k_{ij}/\\sum k_{im}$.',
          assumptionsFa: ['مدول الاستیسیته $E$ در کل سازه یکسان است (در غیر این صورت از $EI/L$ استفاده شود)'],
          assumptionsEn: ['Constant elastic modulus $E$ across members (otherwise weight by $EI/L$)'],
          limitationsFa: ['در قاب‌های با تغییرمکان جانبی آزاد ($Sway \\neq 0$)، یک جدول ساده بدون قید جانبی کافی نیست و روش دو مرحله‌ای نیرو-نگهدارنده $R$ لازم است'],
          limitationsEn: ['Unrestrained sway frames require a two-stage holding-force ($R$) correction'],
          standardBasis: 'Cross (1930/1932) Relative Rotational Stiffness Factors',
        },
        {
          formulaIndex: 1,
          derivationFa:
            'از رابطه شیب–افت $\\frac{4EI}{L}\\theta_i$ در مقابل $\\frac{2EI}{L}\\theta_i$، نسبت لنگر القاشده در انتهای دور قفل‌شده به لنگر اعمالی در سر آزاد‌شده دقیقاً $\\frac{2EI/L}{4EI/L} = +0.5$ به‌دست می‌آید (تأثیر فیزیکی انحنای S-شکل تیر).',
          derivationEn:
            'From $M_j/M_i = (2EI\\theta_i/L)/(4EI\\theta_i/L) = +0.5$, half of every near-end distributed moment carries over with identical sign to a restrained far end.',
          assumptionsFa: ['انتهای دور در مرحله بالانس موقتاً در برابر دوران قفل (Clamped) نگه داشته شده است'],
          assumptionsEn: ['Far end remains locked against rotation during the release cycle'],
          limitationsFa: ['پس از هر انتقال به گره مجاور، گره دوباره نامتعادل می‌شود تا با چرخه‌های متوالی لنگر باقیمانده به زیر $0.1\\%$ میل کند'],
          limitationsEn: ['Subsequent carry-overs re-unbalance neighbors iteratively until residuals converge below $0.1\\%$'],
          standardBasis: 'Hardy Cross Relaxation & Carry-Over Principle',
        },
      ],
      physicalInterpretationFa:
        'روش هاردی کراس دقیقاً مثل «بازکردن متناوب پیچ‌های قفل گره‌ها» در طبیعت عمل می‌کند: ابتدا تصور می‌کنیم تمام گره‌ها با آچار صلب قفل‌اند؛ وقتی آچار گره B را باز می‌کنیم، گره کمی می‌چرخد تا تعادل لنگر خودش برقرار شود و بخشی از لنگر را به همسایه‌هایش می‌فرستد. تکرار این کار شبیه رهاکردن تدریجی تنش در یک سازه واقعی تا رسیدن به حالت آرامش حداقل انرژی است!',
      physicalInterpretationEn:
        'Hardy Cross behaves like physically unlocking joints one by one: initially clamped joints release unbalance to neighbors proportionally to $DF$, radiating $50\\%$ carry-over ripples that decay exponentially toward equilibrium.',
      methodComparisonFa:
        'در مبحث ۴۲ نقشه راه: روی یک تیر پیوسته سه دهانه مشترک، (۱) روش نیرو ۲ مجهول واکنش $R_B, R_C$ با انتگرال تیر ۱۵ متری می‌سازد؛ (۲) روش شیب–افت دستگاه $2\\times 2$ دقیق برای $\\theta_B, \\theta_C$ حل می‌کند؛ و (۳) هاردی کراس در ۴ چرخه به دقت زیر $0.2\\%$ همان جواب شیب–افت می‌رسد! تب سوم آزمایشگاه بالای صفحه دقیقاً اختلاف لحظه‌ای هر چرخه با حل دقیق شیب–افت را نشان می‌دهد.',
      methodComparisonEn:
        'Topic 42 Benchmark on a 3-span beam: Force Method solves a $2\\times 2$ reaction compatibility matrix, Slope-Deflection solves a $2\\times 2$ rotation equilibrium matrix, and Hardy Cross converges to the exact Slope-Deflection vector within $0.2\\%$ in 4 cycles—verified live in the table above.',
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'مثال ۱ (مقدماتی): تیر پیوسته با یک گره آزاد (همگرایی دقیق در ۱ چرخه!)',
          levelEn: 'Example 1 (Basic): Single Free Joint Beam (Exact in 1 Cycle!)',
          standardBasisFa: 'مبحث ۳۶ — محاسبه $DF$ و یک چرخه بالانس کامل',
          standardBasisEn: 'Topic 36 — Single-Joint DF & Exact 1-Cycle Convergence',
          titleFa: 'تیر پیوسته ۲ دهانه با ممان اینرسی نامساوی ($I_1=1.5I, I_2=I$)',
          titleEn: 'Non-Uniform 2-Span Beam ($I_1=1.5I, I_2=I$) via 1-Cycle Distribution',
          givenFa: 'تیر پیوسته $A\\text{-}B\\text{-}C$ در A و C گیردار است: دهانه AB ($L_1=6\\;\\text{m}, I_1=1.5, w_1=20\\;\\text{kN/m}$) و دهانه BC ($L_2=5\\;\\text{m}, I_2=1.0, P_2=48\\;\\text{kN}$ وسط دهانه).',
          givenEn: 'Fixed-fixed beam $A\\text{-}B\\text{-}C$: span AB ($L_1=6\\;\\text{m}, I_1=1.5, w_1=20\\;\\text{kN/m}$) and span BC ($L_2=5\\;\\text{m}, I_2=1.0, P_2=48\\;\\text{kN}$ midspan).',
          assumptionsFa: ['چون A و C گیردارند، $DF_A=DF_C=0$ و هیچ انتقالی برنمی‌گردد'],
          assumptionsEn: ['Fixed ends $A,C$ absorb carry-over without rebound ($DF=0$)'],
          steps: [
            {
              fa: 'گام ۱: سختی نسبی و ضرایب توزیع در گره B',
              en: 'Step 1: Relative stiffnesses and distribution factors at B',
              latex: 'k_{BA}=\\frac{1.5}{6}=0.25,\\; k_{BC}=\\frac{1}{5}=0.20 \\implies DF_{BA}=0.5556,\\; DF_{BC}=0.4444',
            },
            {
              fa: 'گام ۲: لنگرهای گیرداری و یک چرخه بالانس + انتقال',
              en: 'Step 2: FEMs, single balance step & carry-over',
              latex: '\\Delta M_B=-60+30=-30 \\implies \\text{Dist}_{BA}=+16.67,\\; \\text{Dist}_{BC}=+13.33,\\; CO_{AB}=+8.33,\\; CO_{CB}=+6.67',
            },
            {
              fa: 'گام ۳: جمع نهایی ستون‌های جدول',
              en: 'Step 3: Final summed moments',
              latex: 'M_{AB}=+68.33,\\; M_{BA}=-43.33,\\; M_{BC}=+43.33,\\; M_{CB}=-23.33\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
          answerFa: 'پاسخ نهایی: چون تنها گره B قابلیت چرخش داشت، با یک چرخه جواب دقیق $M_{BA}=-43.33, M_{BC}=+43.33\\;\\text{kN}\\cdot\\text{m}$ به‌دست آمد.',
          answerEn: 'Answer: Only joint B rotates, so 1 cycle gives exact $M_{BA}=-43.33, M_{BC}=+43.33\\;\\text{kN}\\cdot\\text{m}$.',
        },
        {
          level: 'intermediate',
          levelFa: 'مثال ۲ (متوسط — مباحث ۳۶، ۳۷ و ۴۲): تیر پیوسته ۳ دهانه با انتهای مفصلی و مقایسه با شیب–افت',
          levelEn: 'Example 2 (Intermediate — Topics 36, 37, 42): 3-Span Beam with Pinned D & Slope-Deflection Audit',
          standardBasisFa: 'مبحث ۳۷ و ۴۲ + آزمایشگاه ۹ — مقایسه هاردی کراس با حل دقیق شیب–افت',
          standardBasisEn: 'Topics 37 & 42 + Lab 9 — Hardy Cross vs. Exact Slope-Deflection',
          titleFa: 'حل تیر پیوسته $A\\text{-}B\\text{-}C\\text{-}D$ (گیردار در A، مفصلی در D) با ضریب $\\frac{3}{4}$',
          titleEn: '3-Span Beam $A\\text{-}B\\text{-}C\\text{-}D$ (Fixed A, Pinned D) Using $\\frac{3}{4}$ Factor',
          givenFa: 'تیر پیوسته سه دهانه $L_1=L_2=L_3=6.0\\;\\text{m}$ ($I$ یکسان) در A گیردار، در B و C غلتک و در D مفصلی است. بارگذاری: $w_1=18\\;\\text{kN/m}$ روی AB، بار وسط دهانه $P_2=48\\;\\text{kN}$ روی BC و $w_3=12\\;\\text{kN/m}$ روی CD.',
          givenEn: '3-span continuous beam ($L_1=L_2=L_3=6.0\\;\\text{m}$, uniform $I$, fixed A, pinned D) carries $w_1=18\\;\\text{kN/m}$ on AB, midspan $P_2=48\\;\\text{kN}$ on BC, and $w_3=12\\;\\text{kN/m}$ on CD.',
          assumptionsFa: ['برای دهانه CD با انتهای مفصلی D از سختی اصلاح‌شده $0.75(I/L)$ و $FEM_{CD}=+w_3 L_3^2/8$ استفاده می‌شود'],
          assumptionsEn: ['Apply $0.75(I/L)$ reduced stiffness and modified $FEM_{CD}=+w_3L_3^2/8$ for pinned end D'],
          steps: [
            {
              fa: 'گام ۱: ضرایب توزیع و لنگرهای گیرداری اولیه ($FEM_{CD}$ اصلاح‌شده)',
              en: 'Step 1: Distribution factors & initial FEMs (modified $FEM_{CD}$)',
              latex: 'DF_{BA}=DF_{BC}=0.500,\\quad DF_{CB}=\\frac{1/6}{1/6+0.75/6}=0.5714,\\; DF_{CD}=0.4286;\\quad FEM_{AB}=+54,\\; FEM_{BA}=-54,\\; FEM_{BC}=+36,\\; FEM_{CB}=-36,\\; FEM_{CD}=+54',
            },
            {
              fa: 'گام ۲: چرخه ۱ بالانس در B و C و انتقال ۵۰٪ بین هم',
              en: 'Step 2: Cycle 1 joint balance & $50\\%$ carry-over',
              latex: '\\text{Dist}_{BA}=\\text{Dist}_{BC}=+9.00,\\; \\text{Dist}_{CB}=-10.29,\\; \\text{Dist}_{CD}=-7.71 \\implies CO_{AB}=+4.50,\\; CO_{BC\\to CB}=+4.50,\\; CO_{CB\\to BC}=-5.14',
            },
            {
              fa: 'گام ۳: نتیجه همگراشده پس از ۵–۶ چرخه و مقایسه با روش شیب–افت ($\\theta_B, \\theta_C$)',
              en: 'Step 3: Converged Hardy Cross vs. exact $2\\times 2$ Slope-Deflection',
              latex: 'M_{AB}=+60.23,\\; M_{BA}=-41.54,\\; M_{BC}=+41.54,\\; M_{CB}=-43.62,\\; M_{CD}=+43.62,\\; M_{DC}=0.00\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
          answerFa: 'پاسخ نهایی: خطای جدول هاردی کراس پس از ۶ چرخه نسبت به پاسخ دقیق شیب–افت زیر $0.05\\;\\text{kN}\\cdot\\text{m}$ است! جدول کامل چرخه‌به‌چرخه را در تب «توزیع لنگر هاردی کراس» بالای صفحه مشاهده و تمرین کنید.',
          answerEn: 'Answer: After 6 cycles, Hardy Cross matches exact Slope-Deflection within $<0.05\\;\\text{kN}\\cdot\\text{m}$! Inspect every cycle live in the interactive lab above.',
        },
        {
          level: 'advanced',
          levelFa: 'مثال ۳ (پیشرفته — مباحث ۳۸ و ۴۲): قاب با جابه‌جایی جانبی (Sidesway $R$-Correction)',
          levelEn: 'Example 3 (Advanced — Topics 38 & 42): Sway Frame via Holding-Force ($R$) Correction',
          standardBasisFa: 'مبحث ۳۸ و ۴۲ — مقایسه کامل سه روش نیرو، شیب–افت و هاردی کراس روی قاب مشترک',
          standardBasisEn: 'Topics 38 & 42 — Cross-Method Benchmark on Fixed Portal Frame',
          titleFa: 'تحلیل قاب $ABCD$ ($I_b/I_c=1.5, F_h=36\\;\\text{kN}$) با هاردی کراس دو مرحله‌ای',
          titleEn: '2-Stage Sway Moment Distribution on Portal Frame $ABCD$ ($I_b/I_c=1.5, F_h=36\\;\\text{kN}$)',
          givenFa: 'همان قاب دوپایه‌گیردار $ABCD$ ($L=6\\;\\text{m}, h=4\\;\\text{m}, k_c=k_b=12500, I_b/I_c=1.5$) تحت بار جانبی $F_h=36.0\\;\\text{kN}$ را با روش دو مرحله‌ای هاردی کراس حل و با روش شیب–افت مقایسه کنید.',
          givenEn: 'Re-solve fixed-base portal frame $ABCD$ ($L=6\\;\\text{m}, h=4\\;\\text{m}, I_b/I_c=1.5, F_h=36\\;\\text{kN}$) via 2-stage Hardy Cross sway correction.',
          assumptionsFa: ['مرحله ۱: جلوگیری از حرکت جانبی با نیروی نگهدارنده $R$', 'مرحله ۲: اعمال جابه‌جایی جانبی دلخواه $\\Delta\'$ با گره‌های قفل ($FEM\'=+100$) و ضرب در ضریب $c$'],
          assumptionsEn: ['Stage 1 locks roof sway ($R$)', 'Stage 2 applies arbitrary $\\Delta\'$ ($FEM\'=+100$ on columns) and scales by $c=F_h/Q\'$'],
          steps: [
            {
              fa: 'گام ۱: مرحله بدون تغییرمکان جانبی ($w=0 \\Rightarrow M^{(0)}=0, R = 36.0\\;\\text{kN}$)',
              en: 'Step 1: Non-sway stage ($w=0 \\Rightarrow M^{(0)}=0, R=36.0\\;\\text{kN}$)',
              latex: 'M_{AB}^{(0)}=M_{BA}^{(0)}=M_{CD}^{(0)}=M_{DC}^{(0)}=0, \\qquad R = F_h = 36.0\\;\\text{kN}',
            },
            {
              fa: 'گام ۲: مرحله جابه‌جایی دلخواه $\\Delta\'$ با تقارن پادمتقارن شاه‌تیر ($\\alpha_{\\text{anti}}=\\frac{3}{2}$)',
              en: 'Step 2: Arbitrary sway stage exploiting girder antisymmetry ($\\alpha=3/2$)',
              latex: 'k_b^{\\text{eff}}=\\frac{3}{2}k_c \\implies DF_{BA}=\\frac{1}{1+1.5}=0.40,\\; DF_{BC}=0.60 \\implies M_{BA}\'=100-40=+60.0,\\; M_{AB}\'=100-20=+80.0',
            },
            {
              fa: 'گام ۳: محاسبه برش جانبی مرحله دوم $Q\'$ و مقیاس‌دهی نهایی ($c = F_h / Q\'$)',
              en: 'Step 3: Column shear $Q\'$ and scaling factor $c = F_h/Q\'$',
              latex: 'Q\' = \\frac{2(80 + 60)}{4.0} = 70.0\\;\\text{kN} \\implies c = \\frac{36.0}{70.0} = 0.514286 \\implies M_{AB}=c(80)=+41.14,\\; M_{BA}=c(60)=+30.86\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
          answerFa: 'پاسخ نهایی: نتایج هاردی کراس دوزمانه دقیقاً تا دو رقم اعشار ($+41.14$ و $+30.86\\;\\text{kN}\\cdot\\text{m}$) با روش شیب–افت در درس SA-203 یکسان است! با استفاده از ضریب تقارن پادمتقارن $3/2$، کل قاب نامعین تنها در یک سطر حل شد.',
          answerEn: 'Answer: Two-stage Hardy Cross reproduces the exact Slope-Deflection values ($+41.14, +30.86\\;\\text{kN}\\cdot\\text{m}$) to the hundredth!',
        },
      ],
      caseStudies: [
        {
          id: 'cs_hc_quick_audit',
          titleFa: 'راستی‌آزمایی سریع مدل ETABS/SAP2000 با جدول ۲-چرخه‌ای هاردی کراس',
          titleEn: 'Auditing Continuous Girder Software Output via a 2-Cycle Hardy Cross Check',
          contextFa: 'کنترل کیفیت دفتر فنی و ممیزی مدل‌های تیرهای پیوسته پل و ساختمان',
          contextEn: 'Peer Review & Independent Equilibrium Check of Continuous Floor Girders',
          isHypothetical: false,
          standardBasis: 'روش کنترل مستقل نتایج نرم‌افزار (موضوع ۴۲ و ۷۰)',
          problemFa:
            'خطای رایج در مدل‌سازی تیر پیوسته (مثل رهاشدن تصادفی مفصل در یک دهانه یا تعریف اشتباه ممان اینرسی $I$) لنگر منفی تکیه‌گاه میانی را به‌طور غیرعادی تغییر می‌دهد.',
          problemEn:
            'Accidental end releases or swapped section inertias in software models silently distort interior continuous-beam hogging moments.',
          solutionSummaryFa:
            'یک مهندس مجرب در کمتر از ۵ دقیقه یک چرخه هاردی کراس برای تیر پیوسته اصلی می‌نویسد؛ هم‌خوانی زیر ۵٪ با خروجی نرم‌افزار بلافاصله سلامت گره‌ها و ممان اینرسی‌ها را تایید می‌کند.',
          solutionSummaryEn:
            'A 5-minute hand Hardy Cross check within $5\\%$ of software output validates support conditions, stiffness ratios, and FEM conventions immediately.',
          lessonsLearnedFa: [
            'هرگز به لنگر تکیه‌گاه میانی نرم‌افزار اعتماد نکنید مگر اینکه حداقل یک چرخه بالانس دستی یا نسبت $wL^2/10$ آن را تایید کند.',
          ],
          lessonsLearnedEn: [
            'Cross-check continuous girder negative moments against a quick 1–2 cycle distribution before detailing reinforcement.',
          ],
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_hc_cycle1',
          level: 'basic',
          titleFa: 'تمرین تعاملی ۱: تکمیل ضریب توزیع و چرخه اول هاردی کراس',
          titleEn: 'Guided Practice 1: Distribution Factor & Cycle-1 Balance',
          contextFa:
            'در یک تیر پیوسته $A\\text{-}B\\text{-}C$ ($L_1=L_2=6.0\\;\\text{m}$، $I$ ثابت)، تکیه‌گاه A گیردار و تکیه‌گاه C مفصلی است. بار گسترده $w_1 = 20\\;\\text{kN/m}$ روی AB و دهانه BC بدون بار است ($FEM_{BC}=0$).',
          contextEn:
            'Continuous beam $A\\text{-}B\\text{-}C$ ($L_1=L_2=6.0\\;\\text{m}$, constant $I$) is fixed at A and pinned at C. Span AB carries $w_1=20\\;\\text{kN/m}$; span BC is unloaded.',
          steps: [
            {
              id: 'iw_hc_s1',
              promptFa: 'گام ۱: ضریب توزیع $DF_{BC}$ (با اعمال قانون $\\frac{3}{4}$ برای انتهای مفصلی C) چقدر است؟',
              promptEn: 'Step 1: Compute distribution factor $DF_{BC}$ using the $\\frac{3}{4}$ rule for pinned C.',
              inputType: 'number',
              expectedNumber: 0.4286,
              tolerance: 0.015,
              hintFa: 'سختی نسبی $k_{BA} = 1/6$ و $k_{BC} = 0.75(1/6) = 0.125$ است. نسبت $3/(4+3) = 3/7$ را حساب کنید.',
              hintEn: '$k_{BA} \\propto 1$ and $k_{BC} \\propto 0.75$, so $DF_{BC} = 0.75 / 1.75 = 3/7$.',
              simplerExampleFa: '$0.75 / (1 + 0.75) = 3/7 \\approx 0.4286$.',
              simplerExampleEn: '$3/7 \\approx 0.4286$.',
              deeperNoteFa: 'بنابراین $DF_{BA} = 4/7 \\approx 0.5714$ و مجموع دو $DF$ دقیقاً برابر $1.000$ است.',
              deeperNoteEn: 'Complement $DF_{BA}=4/7 \\approx 0.5714$ guarantees $DF_{BA}+DF_{BC}=1.0$.',
              remedialNoteFa: '$DF_{BC} = \\frac{0.75}{1 + 0.75}$.',
              remedialNoteEn: '$DF_{BC} = 3/7$.',
              misconceptions: [
                {
                  matchValue: 0.5,
                  feedbackFa: 'فراموش کرده‌اید که انتهای C مفصلی است! برای انتهای مفصلی باید سختی BC را در $\\frac{3}{4}$ ضرب کنید تا $DF_{BC}=3/7 \\approx 0.429$ شود.',
                  feedbackEn: 'Remember C is pinned! Multiply $k_{BC}$ by $3/4$, giving $3/7 \\approx 0.429$ rather than $0.50$.',
                },
              ],
              solutionFa: '$DF_{BC} = \\frac{3}{7} \\approx 0.4286$.',
              solutionEn: '$DF_{BC} = 3/7 \\approx 0.4286$.',
              solutionLatex: 'DF_{BC} = \\frac{0.75}{1 + 0.75} = 0.4286',
            },
            {
              id: 'iw_hc_s2',
              promptFa: 'گام ۲: با $FEM_{BA} = -60.0\\;\\text{kN}\\cdot\\text{m}$ و $FEM_{BC}=0$، مقدار لنگر نهایی تکیه‌گاه گیردار $M_{AB}$ (با انتقال $+0.5$ از $\\text{Dist}_{BA}$) چند $\\text{kN}\\cdot\\text{m}$ می‌شود؟',
              promptEn: 'Step 2: Given $FEM_{AB}=+60.0, FEM_{BA}=-60.0\\;\\text{kN}\\cdot\\text{m}$ and $DF_{BA}=0.5714$, compute final $M_{AB}$ in $\\text{kN}\\cdot\\text{m}$.',
              inputType: 'number',
              unit: 'kN·m',
              expectedNumber: 77.14,
              tolerance: 0.5,
              hintFa: 'لنگر نامتعادل در B برابر $-60$ است پس $\\text{Dist}_{BA} = -0.5714(-60) = +34.29$. نیمی از آن به A منتقل و با $+60$ جمع می‌شود.',
              hintEn: '$\\text{Dist}_{BA} = +0.5714(60) = +34.29$, so $CO_{AB}=+17.14$ adds to $+60.0$.',
              simplerExampleFa: '$60 + 0.5(34.286) = 77.14\\;\\text{kN}\\cdot\\text{m}$.',
              simplerExampleEn: '$60 + 17.14 = 77.14\\;\\text{kN}\\cdot\\text{m}$.',
              deeperNoteFa: 'و لنگر میانی برابر $M_{BC} = 0.4286(60) = +25.71\\;\\text{kN}\\cdot\\text{m}$ می‌شود (درست در ۱ چرخه تمام شد!).',
              deeperNoteEn: 'And $M_{BC}=+25.71, M_{BA}=-25.71\\;\\text{kN}\\cdot\\text{m}$ converges in a single cycle!',
              remedialNoteFa: '$M_{AB} = 60 + 0.5(0.5714 \\times 60)$.',
              remedialNoteEn: '$M_{AB} = 60 + 0.5\\,\\text{Dist}_{BA}$.',
              misconceptions: [
                {
                  matchValue: 42.86,
                  feedbackFa: 'مقدار $17.14$ را از $60$ کم کرده‌اید (علامت منفی $COF=-0.5$)! در هاردی کراس ضریب انتقال همواره هم‌علامت ($+0.5$) است.',
                  feedbackEn: 'You used $COF = -0.5$ instead of $+0.5$! Carry-over adds $+17.14$ to $+60.0$.',
                },
              ],
              solutionFa: '$M_{AB} = 60.0 + 0.5(34.29) = +77.14\\;\\text{kN}\\cdot\\text{m}$.',
              solutionEn: '$M_{AB} = +77.14\\;\\text{kN}\\cdot\\text{m}$.',
              solutionLatex: 'M_{AB} = 60 + 0.5(+34.29) = +77.14\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'tex_hc_q1',
          category: 'quiz',
          categoryFa: 'آزمون مقایسه روش‌ها (مبحث ۴۲)',
          categoryEn: 'Method Comparison Quiz (Topic 42)',
          questionFa: 'روی یک سازه قاب سه‌طبقه یک‌دهانه ($D_s = 9$ و $D_k = 9$)، کدام گزاره در مقایسه روش‌های کلاسیک دقیق است؟',
          questionEn: 'For a 3-story single-bay moment frame ($D_s=9, D_k=9$), which statement accurately compares classical methods?',
          optionsFa: [
            'هر سه روش (نیرو، شیب–افت، هاردی کراس با اصلاح جانبی) در محدوده خطی پاسخ ریاضی کاملاً یکسان می‌دهند، ولی روش تغییرمکان/ماتریسی برای پیاده‌سازی برنامه‌نویسی یکتاتر است',
            'روش هاردی کراس جواب تقریبی با تئوری متفاوت از شیب–افت می‌دهد',
            'روش نیرو فقط برای خرپاها کاربرد دارد و در قاب‌ها برقرار نیست',
          ],
          optionsEn: [
            'All three methods yield the identical linear-elastic solution, while the Displacement/Matrix formulation is unique and directly programmable',
            'Hardy Cross relies on a different elasticity theory than Slope-Deflection',
            'Force Method works only on trusses and not on frames',
          ],
          correctIndex: 0,
          solutionFa: 'روش نیرو، شیب–افت و هاردی کراس هر سه بر تعادل، سازگاری و قانون هوک خطی استوارند و باید به یک لنگر و برش واحد همگرا شوند.',
          solutionEn: 'All three rest on the same linear elasticity principles and converge to identical exact reactions and moments.',
        },
      ],
      glossaryAdditions: [
        { termFa: 'ضریب توزیع لنگر', termEn: 'Distribution Factor', symbol: 'DF = k / Σk', noteFa: 'سهم هر عضو از بالانس لنگر نامتعادل در یک گره.', noteEn: 'Fraction of unbalanced joint moment absorbed by a connected member.' },
        { termFa: 'ضریب انتقال', termEn: 'Carry-Over Factor', symbol: 'COF = +0.5', noteFa: 'نصف لنگر توزیع‌شده که هم‌علامت به سر دور قفل‌شده می‌رسد.', noteEn: '50% same-sign moment transfer to fixed far end.' },
        { termFa: 'اصلاح تغییرمکان جانبی', termEn: 'Sidesway Correction', symbol: 'M = M₀ + c·M′', noteFa: 'برهم‌نهی لنگر قفل‌جانبی با لنگر متناسب با برش جانبی در هاردی کراس.', noteEn: 'Two-stage sway superposition correcting unrestrained lateral shear.' },
      ],
      bibliographyIds: ['bib_hibbeler_sa', 'bib_kassimali_sa', 'bib_ghali_unified', 'bib_mit_ocw'],
      qualityRubric: {
        depth25: 24,
        fromZero20: 19,
        examples15: 15,
        practical15: 14,
        refs10: 9,
        practice10: 10,
        ux5: 5,
      },
    },
  },
};
