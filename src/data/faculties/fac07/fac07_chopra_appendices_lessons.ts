/**
 * Phase 6 — Book Appendices A, B, C & Master Subject Index
 * Source Reference: Anil K. Chopra, "Dynamics of Structures: Theory and Applications
 * to Earthquake Engineering", Fourth Edition (Prentice Hall, 2012), Appendices A–C & Index (pp. 883–944).
 *
 * Canonical Owner: Faculty 7 (`fac07` / CE-700: Earthquake Engineering & Structural Dynamics)
 * Also cross-references all 5 embedded Chapter Appendices (App. 1 in f7_ch01, App. 3 in f7_ch03,
 * App. 6 in f7_ch06, App. 8 in f7_ch08, and App. 14 in f7_ch14).
 * Independently authored educational content for «دانشکده عمران».
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { CHOPRA_COURSE_ARCHITECTURE } from './chopra_tracking_matrix';

const DISCLAIMER_FA =
  'سرفصل این درس منطبق بر ویرایش چهارم کتاب دینامیک سازه‌های پروفسور آنیل کی. چوپرا (۲۰۱۲) و نگارش تمام درس‌نامه‌ها، مثال‌های عددی، راهنمای خودآزمایی و نمایه به‌صورت مستقل برای «دانشکده عمران» انجام شده است.';
const DISCLAIMER_EN =
  'Syllabus aligned with Anil K. Chopra, Dynamics of Structures (4th ed., 2012); all explanatory prose, self-assessment benchmarks, notation tables, and subject index entries are independently authored for Civil Engineering University.';

export const FAC07_CHOPRA_APPENDICES_LESSONS: Record<string, StandardUniversityLesson> = {
  // ============================================================================
  // APPENDIX A — Frequency-Domain Method of Response Analysis
  // Covers Sec. A.1–A.8, pp. 883–904
  // ============================================================================
  f7_app_a: {
    subtopicId: 'f7_app_a',
    facultyId: 'fac07',
    code: 'SD-A',
    titleFa: 'ضمیمه A چوپرا: تحلیل پاسخ در حوزه فرکانس (FRF، تبدیل فوریه، DFT/FFT و Zero-Padding)',
    titleEn: 'Chopra Appendix A: Frequency-Domain Method of Response Analysis (FRF, Fourier & FFT)',
    prerequisitesFa: [
      'پاسخ هارمونیک و تحریک تناوبی با سری فوریه (فصل ۳) و انتگرال دوهامل (فصل ۴)',
      'اعداد مختلط ($e^{i\\omega t} = \\cos\\omega t + i\\sin\\omega t$) و تحلیل مودال MDOF (فصل ۱۲)',
    ],
    prerequisitesEn: [
      'Harmonic/periodic response (Ch. 3) and Duhamel integral (Ch. 4)',
      'Complex exponentials ($e^{i\\omega t}$) and MDOF modal analysis (Ch. 12)',
    ],
    learningObjectivesFa: [
      'استخراج تابع پاسخ فرکانسی مختلط $H_u(\\omega)$ برای میرایی ویسکوز و میرایی هیسترزیس خطی مستقل از فرکانس (بخش A.1).',
      'حل پاسخ به تحریک تناوبی با سری فوریه مختلط و تحریک دلخواه با انتگرال فوریه، و اثبات هم‌ارزی ضرب فرکانسی با کانولوشن دوهامل (بخش‌های A.2 تا A.4).',
      'اجرای تبدیل فوریه گسسته (DFT) و تبدیل فوریه سریع (FFT)، درک فرکانس نایکوئیست ($f_{\\text{Nyq}} = \\frac{1}{2\\Delta t}$) و شناسایی خطای تناوبی‌سازی (Wrap-around) در DFT کلاسیک (بخش‌های A.5 و A.6).',
      'اعمال روش DFT بهبودیافته با افزودن نوار صفر (Zero-Padding) برای حذف خطای تناوبی و تعمیم حوزه فرکانس به سیستم‌های MDOF و اندرکنش خاک–سازه (بخش‌های A.7 و A.8).',
    ],
    learningObjectivesEn: [
      'Derive the complex Frequency-Response Function $H_u(\\omega)$ for viscous and rate-independent linear hysteretic damping (Sec. A.1).',
      'Compute periodic and arbitrary responses via Complex Fourier Series/Integrals and prove equivalence to Duhamel convolution (Sec. A.2–A.4).',
      'Apply DFT/FFT, determine Nyquist frequency $f_{\\text{Nyq}} = 1/(2\\Delta t)$, and diagnose classical DFT periodic wrap-around errors (Sec. A.5–A.6).',
      'Eliminate wrap-around errors via Improved DFT (Zero-Padding) and extend frequency-domain analysis to MDOF and SSI systems (Sec. A.7–A.8).',
    ],
    introductionFa:
      'تا اینجا معادله حرکت را در «حوزه زمان» حل کردیم؛ اما در سیستم‌های خطی می‌توانیم کل بارگذاری زلزله را با تبدیل فوریه به مجموعی از امواج هارمونیک با فرکانس‌های گوناگون بشکنیم، هر فرکانس را در یک عدد مختلط به نام **تابع پاسخ فرکانسی** $H_u(\\omega)$ ضرب کنیم و با تبدیل فوریه معکوس به پاسخ زمانی برسیم! ضمیمه A کتاب چوپرا (صفحات ۸۸۳ تا ۹۰۴) قدرت این روش را به‌ویژه در **اندرکنش خاک–سازه (SSI)**، میرایی مستقل از فرکانس و الگوریتم فوق‌سریع **FFT** آموزش می‌دهد.',
    introductionEn:
      'For linear systems, Fourier transforms decompose arbitrary ground motions into harmonic components, turning differential equations and Duhamel convolutions into simple algebraic multiplication by the Complex Frequency-Response Function $H_u(\\omega)$. Appendix A (pp. 883–904) develops FRFs, DFT/FFT, Zero-Padding, and MDOF/SSI extensions.',
    conceptualExplanationFa: [
      'بخش A.1 (تابع پاسخ فرکانسی مختلط $H_u(\\omega)$ — ص 883–886): با اعمال نیروی هارمونیک مختلط $p(t) = e^{i\\omega t}$ به SDOF خطی و جایگذاری پاسخ ماندگار $u(t) = H_u(\\omega)\\,e^{i\\omega t}$ در $m\\ddot{u} + c\\dot{u} + ku = e^{i\\omega t}$، تابع پاسخ فرکانسی تغییرمکان برابر $H_u(\\omega) = \\frac{1}{(k - \\omega^2 m) + i\\omega c}$ به دست می‌آید که اندازه آن $|H_u(\\omega)| = R_d / k$ و زاویه آن منفی زاویه فاز ($-\\phi$) است. مزیت بی‌نظیر حوزه فرکانس آن است که می‌توان «میرایی هیسترزیس خطی مستقل از نرخ» ($\\eta$) را به‌سادگی با جایگزینی $k(1 + i\\,\\eta\\,\\text{sgn}(\\omega))$ مدل کرد — کاری که در حوزه زمان معادله دیفرانسیل ساده ندارد!',
      'بخش A.2 و A.3 (سری فوریه مختلط و انتگرال فوریه — ص 886–890): هر بار تناوبی با دوره $T_p$ به سری فوریه مختلط $p(t) = \\sum_{j=-\\infty}^{\\infty} P_j e^{i\\omega_j t}$ و هر بار گذرای دلخواه (مانند زلزله) به انتگرال فوریه پیوسته $P(\\omega) = \\int_{-\\infty}^{\\infty} p(t) e^{-i\\omega t}\\,dt$ تبدیل می‌شود. آنگاه طیف فوریه پاسخ صرفاً حاصل‌ضرب جبری $U(\\omega) = H_u(\\omega)\\,P(\\omega)$ است و تغییرمکان زمانی با انتگرال معکوس $u(t) = \\frac{1}{2\\pi}\\int_{-\\infty}^{\\infty} U(\\omega) e^{i\\omega t}\\,d\\omega$ بازیابی می‌گردد.',
      'بخش A.4 (رابطه با پاسخ ضربه واحد و دوهامل — ص 890–892): تبدیل فوریه تابع ضربه دیراک $\\delta(t)$ برابر $1$ است؛ بنابراین تبدیل فوریه پاسخ ضربه واحد $h(t)$ دقیقاً همان تابع پاسخ فرکانسی است: $H_u(\\omega) = \\int_{-\\infty}^{\\infty} h(t) e^{-i\\omega t}\\,dt$. به این ترتیب «کانولوشن دوهامل در حوزه زمان» کاملاً هم‌ارز «ضرب ساده در حوزه فرکانس» است!',
      'بخش A.5 و A.6 (DFT، الگوریتم FFT و خطای تناوبی‌سازی DFT کلاسیک — ص 892–898): برای شتاب‌نگاشت گسسته با $N$ نمونه و گام $\\Delta t$ ($T_p = N\\Delta t$)، فرکانس نایکوئیست بیشینه فرکانس قابل ثبت برابر $f_{\\text{Nyq}} = \\frac{1}{2\\Delta t}$ و گام فرکانسی برابر $\\Delta f = \\frac{1}{T_p}$ است. الگوریتم FFT (کولی–توکی برای $N = 2^m$) هزینه محاسبه را از $O(N^2)$ به $O(N\\log_2 N)$ کاهش می‌دهد. **دام خطرناک DFT کلاسیک**: تبدیل گسسته به‌طور ضمنی فرض می‌کند زلزله هر $T_p$ ثانیه بی‌نهایت بار تکرار می‌شود! در نتیجه اگر سازه در پایان رکورد ($t = t_d$) هنوز در حال نوسان باشد، دم ارتعاش آزاد آن از انتها دور زده و به ابتدای رکورد ($t = 0$) نشت می‌کند (**Wrap-around / Periodic Error**) و شرایط اولیه $u(0) = \\dot{u}(0) = 0$ را خراب می‌کند!',
      'بخش A.7 (روش DFT بهبودیافته — Zero-Padding و تصحیح شرایط اولیه، ص 898–901): برای حذف خطای دورزدن تناوبی دو راهکار دقیق داریم: (۱) **افزودن نوار صفر (Zero-Padding)** در انتهای شتاب‌نگاشت به طول $T_{\\text{quiet}}$ به‌طوری که پوش ارتعاش آزاد $e^{-\\zeta\\omega_n T_{\\text{quiet}}}$ به زیر ۱٪ برسد ($T_{\\text{quiet}} \\ge \\frac{\\ln 100}{\\zeta\\omega_n} \\approx \\frac{0.733\\,T_n}{\\zeta}$)، سپس گردکردن تعداد کل نمونه‌ها به توان بعدی ۲ برای FFT؛ (۲) در سازه‌های با میرایی بسیار کم (که نوار صفر خیلی طولانی می‌شود)، می‌توان پاسخ ارتعاش آزاد متناظر با $u(0), \\dot{u}(0)$ غیرصفر را به‌صورت تحلیلی از جواب DFT کلاسیک کم کرد تا شرایط اولیه دقیقاً صفر شوند.',
      'بخش A.8 (تعمیم به سیستم‌های MDOF و اندرکنش خاک–سازه — ص 901–904): در سیستم‌های MDOF کلاسیک، هر مختصات مودال $q_n(t)$ جداگانه با $H_{qn}(\\omega)$ حل می‌شود. اما قدرت واقعی حوزه فرکانس در سیستم‌های دارای امپدانس وابسته به فرکانس (مانند **اندرکنش خاک–سازه SSI** و **اندرکنش سد–مخزن آب**) است که ماتریس سختی و میرایی خاک/آب خودشان تابع $\\omega$ هستند: در هر فرکانس $\\omega_j$ دستگاه خطی مختلط $[\\mathbf{k}(\\omega_j) - \\omega_j^2\\mathbf{m} + i\\omega_j\\mathbf{c}(\\omega_j)]\\mathbf{U}(\\omega_j) = \\mathbf{P}(\\omega_j)$ حل شده و با IFFT پاسخ زمانی دقیق به دست می‌آید!',
    ],
    conceptualExplanationEn: [
      'Sec. A.1 (Complex FRF, pp. 883–886): Defines $H_u(\\omega) = [k - \\omega^2 m + i\\omega c]^{-1}$ for viscous damping and effortlessly incorporates rate-independent linear hysteretic damping via $k(1 + i\\eta\\,\\text{sgn}(\\omega))$.',
      'Sec. A.2–A.4 (Fourier Series, Integral & Duhamel Equivalence, pp. 886–892): Proves $U(\\omega) = H_u(\\omega)P(\\omega)$ and $H_u(\\omega) = \\mathcal{F}\\{h(t)\\}$, mapping time-domain Duhamel convolution to algebraic frequency multiplication.',
      'Sec. A.5–A.7 (DFT/FFT, Wrap-Around Error & Zero-Padding, pp. 892–901): Explains Nyquist frequency $f_{\\text{Nyq}} = 1/(2\\Delta t)$, Cooley–Tukey $O(N\\log_2 N)$ FFT, periodic wrap-around distortion, and exact remediation via Zero-Padding ($T_{\\text{quiet}} \\ge 4.605/(\\zeta\\omega_n)$) or initial-condition subtraction.',
      'Sec. A.8 (MDOF & Frequency-Dependent SSI Extension, pp. 901–904): Solves $[\\mathbf{k}(\\omega) - \\omega^2\\mathbf{m} + i\\omega\\mathbf{c}(\\omega)]\\mathbf{U}(\\omega) = \\mathbf{P}(\\omega)$ directly for SSI and dam–reservoir interaction.',
    ],
    definitions: [
      {
        termFa: 'تابع پاسخ فرکانسی مختلط ($H_u(\\omega)$)',
        termEn: 'Complex Frequency-Response Function (FRF)',
        defFa: 'نسبت مختلط پاسخ ماندگار به تحریک هارمونیک واحد $e^{i\\omega t}$ که هم دامنه بزرگنمایی ($|H_u|$) و هم اختلاف فاز ($\\arg H_u$) را در تمام فرکانس‌ها در خود دارد.',
        defEn: 'Complex ratio of steady-state response to unit harmonic excitation $e^{i\\omega t}$, encoding both amplitude and phase across frequency.',
      },
      {
        termFa: 'فرکانس نایکوئیست ($f_{\\text{Nyq}}$)',
        termEn: 'Nyquist Frequency ($f_{\\text{Nyq}}$)',
        defFa: 'بیشینه فرکانس قابل بازنمایی بدون هم‌پوشانی (Aliasing) در سیگنال گسسته‌شده با گام $\\Delta t$: $f_{\\text{Nyq}} = \\frac{1}{2\\Delta t}$.',
        defEn: 'Highest unaliased frequency representable at sampling step $\\Delta t$: $f_{\\text{Nyq}} = 1/(2\\Delta t)$.',
      },
      {
        termFa: 'نوار صفر (Zero-Padding)',
        termEn: 'Zero-Padding (Quiet Band)',
        defFa: 'افزودن دنباله‌ای از صفرها به انتهای رکورد بارگذاری در FFT به‌مدت $T_{\\text{quiet}}$ تا ارتعاش آزاد پیش از تکرار تناوبی DFT میرا شده و خطای Wrap-around حذف شود.',
        defEn: 'Appending trailing zeros of length $T_{\\text{quiet}}$ so free vibration decays before DFT periodicity wraps into $t=0$.',
      },
    ],
    formulas: [
      {
        nameFa: 'تابع پاسخ فرکانسی مختلط $H_u(\\omega)$ (میرایی ویسکوز و هیسترزیس خطی — بخش A.1)',
        nameEn: 'Complex FRF for Viscous & Linear Hysteretic Damping (Sec. A.1)',
        latex: 'H_u(\\omega) = \\frac{1}{k\\left[\\left(1 - \\beta^2\\right) + i\\,2\\zeta\\beta\\right]},\\qquad \\beta = \\frac{\\omega}{\\omega_n};\\qquad H_{u,\\text{hyst}}(\\omega) = \\frac{1}{k\\left[\\left(1 - \\beta^2\\right) + i\\,\\eta\\,\\operatorname{sgn}(\\omega)\\right]}',
        symbolsFa: '$\\beta = \\omega/\\omega_n$: نسبت فرکانس؛ $\\zeta$: نسبت میرایی ویسکوز؛ $\\eta = 2\\zeta$: ضریب اتلاف هیسترزیس مستقل از فرکانس.',
        symbolsEn: '$\\beta = \\omega/\\omega_n$: frequency ratio; $\\zeta$: viscous damping ratio; $\\eta$: rate-independent hysteretic loss factor.',
      },
      {
        nameFa: 'زوج تبدیل فوریه، پاسخ فرکانسی و شرط Zero-Padding (بخش‌های A.3 تا A.7)',
        nameEn: 'Fourier Transform Pair, Frequency Multiplication & Zero-Padding (Sec. A.3–A.7)',
        latex: 'P(\\omega) = \\int_{-\\infty}^{\\infty} p(t)e^{-i\\omega t}\\,dt,\\quad U(\\omega) = H_u(\\omega)P(\\omega),\\quad u(t) = \\frac{1}{2\\pi}\\int_{-\\infty}^{\\infty} U(\\omega)e^{i\\omega t}\\,d\\omega;\\qquad T_{\\text{quiet}} \\ge \\frac{\\ln(1/\\varepsilon)}{\\zeta\\omega_n}',
        symbolsFa: 'برای خطای دورزدن کمتر از $\\varepsilon = 1\\%$: $\\ln(100) = 4.605 \\implies T_{\\text{quiet}} \\ge \\frac{4.605}{\\zeta\\omega_n} \\approx \\frac{0.733\\,T_n}{\\zeta}$.',
        symbolsEn: 'For $<1\\%$ wrap-around error ($\\varepsilon=0.01$): $T_{\\text{quiet}} \\ge 4.605/(\\zeta\\omega_n) \\approx 0.733\\,T_n/\\zeta$.',
      },
    ],
    units: [
      { quantityFa: 'اندازه تابع پاسخ فرکانسی ($|H_u|$)', quantityEn: 'FRF Magnitude $|H_u(\\omega)|$', siUnit: 'm/kN (or m/N)', noteFa: 'در فرکانس صفر برابر انعطاف‌پذیری استاتیکی $1/k$ و در تشدید برابر $1/(2\\zeta k)$ است', noteEn: 'Equals static flexibility $1/k$ at $\\omega=0$ and $1/(2\\zeta k)$ at resonance' },
      { quantityFa: 'تفکیک‌پذیری فرکانسی ($\\Delta f$)', quantityEn: 'FFT Frequency Resolution $\\Delta f$', siUnit: 'Hz', noteFa: 'برابر $1 / T_p = 1 / (N\\Delta t)$؛ افزایش نوار صفر تفکیک فرکانسی را دقیق‌تر می‌کند', noteEn: 'Equals $1/(N\\Delta t)$; zero-padding refines spectral spacing $\\Delta f$' },
    ],
    workedExample: {
      titleFa: 'محاسبه $H_u(\\omega)$ مختلط و طراحی طول نوار صفر (Zero-Padding) برای تحلیل FFT یک سازه SDOF',
      titleEn: 'Complex FRF Evaluation & FFT Zero-Padding Design for an SDOF Frame',
      givenFa: 'یک قاب یک‌طبقه با $m = 100\\;\\text{t}$، $k = 10{,}000\\;\\text{kN/m}$ ($\\omega_n = 10\\;\\text{rad/s},\\; T_n = 0.628\\;\\text{s}$) و $\\zeta = 5\\%$ تحت تحلیل حوزه فرکانس قرار می‌گیرد. (الف) اندازه $|H_u|$ و زاویه فاز $\\phi$ را در فرکانس تحریک $\\omega = 8.0\\;\\text{rad/s}$ حساب کنید؛ (ب) برای شتاب‌نگاشت ۲۰ ثانیه‌ای با گام $\\Delta t = 0.02\\;\\text{s}$، فرکانس نایکوئیست، حداقل طول نوار صفر برای خطای دورزدن کمتر از ۱٪ و کمترین تعداد نقاط توان ۲ برای FFT را تعیین کنید.',
      givenEn: 'An SDOF frame ($m=100\\;\\text{t}, k=10{,}000\\;\\text{kN/m}, \\omega_n=10\\;\\text{rad/s}, \\zeta=5\\%$) is analyzed in the frequency domain. (a) Compute $|H_u|$ and phase lag $\\phi$ at $\\omega=8.0\\;\\text{rad/s}$; (b) for a $20\\;\\text{s}$ record at $\\Delta t=0.02\\;\\text{s}$, determine $f_{\\text{Nyq}}$, minimum $T_{\\text{quiet}}$ ($<1\\%$ wrap-around), and smallest radix-2 FFT size $N$.',
      steps: [
        {
          fa: 'الف) با $\\beta = 8.0/10.0 = 0.80$، داریم $1 - \\beta^2 = 0.36$ و $2\\zeta\\beta = 2(0.05)(0.80) = 0.08$:',
          en: '(a) With $\\beta=0.80$, $1-\\beta^2=0.36$ and $2\\zeta\\beta=0.08$:',
          latex: '|H_u(8)| = \\frac{1}{10{,}000\\sqrt{0.36^2 + 0.08^2}} = \\frac{1}{3687.8} = 0.2712\\;\\text{mm/kN},\\qquad \\phi = \\arctan\\!\\left(\\frac{0.08}{0.36}\\right) = 12.53^\\circ',
        },
        {
          fa: 'ب) فرکانس نایکوئیست و طول نوار صفر لازم برای افت پوش ارتعاش آزاد به $0.01$ ($\\ln 100 = 4.605$):',
          en: '(b) Nyquist frequency and minimum quiet band for $1\\%$ wrap-around decay:',
          latex: 'f_{\\text{Nyq}} = \\frac{1}{2(0.02)} = 25.0\\;\\text{Hz},\\qquad T_{\\text{quiet}} \\ge \\frac{4.605}{(0.05)(10)} = 9.21\\;\\text{s}',
        },
        {
          fa: 'طول کل موردنیاز $20 + 9.21 = 29.21\\;\\text{s}$ معادل $1461$ نمونه است؛ توان بعدی ۲ برای FFT برابر $N = 2048$ می‌شود:',
          en: 'Total duration $\\ge 29.21\\;\\text{s}$ ($1461$ points) rounds up to radix-2 $N = 2048$:',
          latex: 'N = 2^{11} = 2048,\\qquad T_p = 2048(0.02) = 40.96\\;\\text{s},\\qquad \\Delta f = \\frac{1}{40.96} = 0.0244\\;\\text{Hz}',
        },
      ],
      answerFa: 'در $\\omega = 8\\;\\text{rad/s}$ داریم $H_u = 0.2712\\,e^{-i\\,12.53^\\circ}\\;\\text{mm/kN}$ (بزرگنمایی $2.71$). برای FFT بدون خطای دورزدن باید رکورد ۲۰ ثانیه‌ای را تا $N = 2048$ نقطه ($T_p = 40.96\\;\\text{s}$, $f_{\\text{Nyq}} = 25\\;\\text{Hz}$) با صفر پر کرد.',
      answerEn: '$H_u(8) = 0.2712\\,e^{-i\\,12.53^\\circ}\\;\\text{mm/kN}$; zero-pad the $20\\;\\text{s}$ record to $N=2048$ ($T_p=40.96\\;\\text{s}, f_{\\text{Nyq}}=25\\;\\text{Hz}, \\Delta f=0.0244\\;\\text{Hz}$).',
    },
    diagramType: 'seis_sdof_resonance',
    diagramCaptionFa: 'تابع پاسخ فرکانسی مختلط $|H_u(\\omega)|$ و زاویه فاز $\\phi(\\omega)$ و نقش نوار صفر (Zero-Padding) در جلوگیری از تداخل تناوبی FFT.',
    diagramCaptionEn: 'Complex FRF magnitude/phase and trailing Zero-Padding preventing FFT wrap-around distortion.',
    commonMistakesFa: [
      'به‌کارگیری روش حوزه فرکانس (FFT) برای سازه‌های غیرخطی؛ اصل برهم‌نهی فوریه صرفاً برای سیستم‌های **خطی** معتبر است (در غیرخطی فقط روش‌های گام‌زمانی فصول ۵ و ۱۶ مجازند!).',
      'اجرای FFT مستقیم روی شتاب‌نگاشت بدون Zero-Padding برای سازه‌های کم‌میرایی ($\\zeta = 1\\%\\text{–}2\\%$) که باعث نشت ارتعاش آزاد انتهای رکورد به ابتدای آن می‌شود.',
      'اعمال شتاب‌نگاشت با فرکانس‌های بالاتر از $f_{\\text{Nyq}}$ بدون فیلتر پایین‌گذر، که خطای هم‌پوشانی فرکانسی (Aliasing) ایجاد می‌کند.',
    ],
    commonMistakesEn: [
      'Attempting frequency-domain FFT on nonlinear yielding structures where superposition is invalid.',
      'Running unpadded DFT on lightly damped structures, corrupting $t=0$ via periodic wrap-around.',
      'Sampling above $f_{\\text{Nyq}}$ without anti-aliasing low-pass filtering.',
    ],
    practicalNotesFa: [
      'در نرم‌افزارهای تخصصی اندرکنش خاک–سازه (مانند SASSI و FLUSH) و تحلیل سدهای بتنی–مخزن (EAGD چوپرا)، تحلیل حوزه فرکانس با FFT روش استاندارد صنعت است زیرا سختی و میرایی تشعشعی خاک و تراکم‌پذیری آب ذاتاً وابسته به فرکانس‌اند.',
    ],
    practicalNotesEn: [
      'Industry SSI and dam–reservoir codes (SASSI, EAGD) rely on Appendix A frequency-domain FFT because soil radiation damping and water compressibility are inherently frequency-dependent.',
    ],
    exercises: [
      {
        id: 'appa_ex1',
        questionFa: 'برای همان قاب SDOF ($k = 10{,}000\\;\\text{kN/m},\\; \\zeta = 5\\%$)، مقدار مختلط $H_u(\\omega_n)$ را دقیقاً در حالت تشدید ($\\beta = 1$) محاسبه کنید.',
        questionEn: 'Evaluate complex $H_u(\\omega_n)$ at exact resonance ($\\beta=1$) for $k=10{,}000\\;\\text{kN/m}, \\zeta=5\\%$.',
        solutionFa: 'در $\\beta = 1$ بخش حقیقی مخرج صفر می‌شود: $H_u(\\omega_n) = \\frac{1}{k(i\\,2\\zeta)} = \\frac{-i}{2(0.05)(10{,}000)} = -0.0010\\,i\\;\\text{m/kN} = 1.00\\,e^{-i\\,90^\\circ}\\;\\text{mm/kN}$ (دقیقاً $90^\\circ$ تأخیر فاز و بزرگنمایی $10$).',
        solutionEn: '$H_u(\\omega_n) = -i/(2\\zeta k) = -1.00\\,i\\;\\text{mm/kN} = 1.00\\,e^{-i\\,90^\\circ}\\;\\text{mm/kN}$ (exact $90^\\circ$ phase lag, DAF $= 10$).',
        solutionLatex: 'H_u(\\omega_n) = \\frac{-i}{2\\zeta k} = -1.00\\,i\\;\\text{mm/kN} = 1.00\\,e^{-i\\,90^\\circ}\\;\\text{mm/kN}',
      },
    ],
    summaryFa:
      'ضمیمه A تحلیل خطی در حوزه فرکانس را کامل می‌کند: تابع پاسخ فرکانسی مختلط $H_u(\\omega)$، میرایی هیسترزیس خطی، هم‌ارزی با دوهامل، الگوریتم FFT، حذف خطای Wrap-around با Zero-Padding و کاربرد در MDOF و SSI.',
    summaryEn:
      'Appendix A completes linear frequency-domain analysis: complex FRFs, linear hysteretic damping, Duhamel equivalence, radix-2 FFT, Zero-Padding remediation, and MDOF/SSI extensions.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Appendix A (A.1–A.8), pp. 883–904. [منبع اصلی]',
    ],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: 'sdof_vibration',
    academicExt: {
      lastReviewedDate: '2026-12-04',
      standardDisclaimerFa: DISCLAIMER_FA,
      standardDisclaimerEn: DISCLAIMER_EN,
      interactiveSandboxType: 'dynamics_seismic_lab',
      interactiveSandboxDefaultTab: 'sdof_freq_damping',
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: 'appendices',
        chapterNumber: 'AppA',
        pages: '883–904',
        phaseStatus: 'full_content',
        targetContentPhase: 6,
      },
      tieredExercises: [
        {
          id: 'appa_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'هدف اصلی افزودن «نوار صفر» (Zero-Padding) به انتهای شتاب‌نگاشت در تحلیل FFT پاسخ سازه چیست؟',
          questionEn: 'What is the main purpose of appending Zero-Padding to a ground motion record in FFT response analysis?',
          optionsFa: [
            'تبدیل سیستم غیرخطی به خطی',
            'میراشدن ارتعاش آزاد در انتهای رکورد جهت جلوگیری از نشت تناوبی (Wrap-around) به لحظه $t = 0$',
            'افزایش فرکانس نایکوئیست بدون تغییر $\\Delta t$',
          ],
          optionsEn: [
            'Converting a nonlinear system into a linear one',
            'Allowing free vibration to decay so DFT periodicity does not wrap around into $t=0$',
            'Increasing Nyquist frequency without changing $\\Delta t$',
          ],
          correctIndex: 1,
          solutionFa: 'Zero-Padding فرصت کافی ($T_{\\text{quiet}}$) برای میراشدن ارتعاش آزاد فراهم می‌کند تا شرایط اولیه $t=0$ در DFT خراب نشود (فرکانس نایکوئیست فقط به $\\Delta t$ وابسته است).',
          solutionEn: 'Zero-Padding lets trailing free vibration decay before DFT periodicity wraps into $t=0$; Nyquist frequency depends only on $\\Delta t$.',
        },
      ],
    },
  },

  // ============================================================================
  // APPENDIX B — Comprehensive Notation & Units Guide
  // Covers Sec. B.1–B.5, pp. 905–916 + Cross-Map of Chapter Appendices 1, 3, 6, 8, 14
  // ============================================================================
  f7_app_b: {
    subtopicId: 'f7_app_b',
    facultyId: 'fac07',
    code: 'SD-B',
    titleFa: 'ضمیمه B چوپرا: راهنمای جامع نمادگذاری، تفکیک نمادهای مشابه و سامانه واحدهای SI',
    titleEn: 'Chopra Appendix B: Comprehensive Notation Guide, Symbol Disambiguation & SI Units',
    prerequisitesFa: [
      'قابل استفاده هم‌زمان به‌عنوان مرجع سریع در کنار تمام ۲۳ فصل و ضمیمه A کتاب',
    ],
    prerequisitesEn: [
      'Quick-reference companion usable alongside all 23 chapters and Appendix A',
    ],
    learningObjectivesFa: [
      'تسلط بر تمام اختصارات استاندارد کتاب چوپرا (SDOF/MDOF، RHA، RSA، NRHA، MPA، CQC، CCQC، LDR، ADRS، CSM، DCM، FFT) (بخش B.1).',
      'تشخیص دقیق علائم و نشانه‌های بالا/پایین نمادها (نقطه مشتق زمانی، خط تیره/مزدوج، تیلدا ریتز، کلاه نیومارک/تراکم، ستاره مؤثر مودال) (بخش‌های B.2 و B.3).',
      'رفع ابهام میان نمادهای هم‌شکل اما متفاوت در بخش‌های اول، دوم، سوم و ضمیمه A (مانند $\\omega$ در برابر $\\omega_n, \\omega_D$ یا $A$ طیفی در برابر $\\mathbf{A}$ فضای حالت) (بخش‌های B.4 و B.5).',
      'دسترسی سریع به نقشه کامل ۵ ضمیمه درون‌فصلی کتاب (ضمائم ۱، ۳، ۶، ۸ و ۱۴) و یکاهای هم‌سازگار SI.',
    ],
    learningObjectivesEn: [
      'Master standard abbreviations across Chopra 4th Edition (Sec. B.1).',
      'Decode accents, overmarks, subscripts, and superscripts unambiguously (Sec. B.2–B.3).',
      'Disambiguate look-alike symbols across Parts I–III and Appendix A (Sec. B.4–B.5).',
      'Navigate all 5 embedded chapter appendices (App. 1, 3, 6, 8, 14) and consistent SI structural units.',
    ],
    introductionFa:
      'یکی از دلایل سردرگمی دانشجویان در مطالعه دینامیک سازه، شباهت ظاهری نمادهای پرکاربرد در فصل‌های مختلف است — برای نمونه $\\omega$، $\\omega_n$ و $\\omega_D$، یا $M_n$ در برابر $M_n^*$، یا $R_d$ در برابر $R_y$ و $R$ آیین‌نامه‌ای! ضمیمه B (صفحات ۹۰۵ تا ۹۱۶) فرهنگ‌نامه یکپارچه نمادها، علائم، پیشوندها و واحدهای تمام ۲۳ فصل و ضمیمه A را در یک مرجع شفاف گرد آورده است.',
    introductionEn:
      'Consistent notation is essential across 23 chapters of structural dynamics. Appendix B (pp. 905–916) organizes all abbreviations, accents, subscripts, symbol disambiguations, and SI unit pairings in one rapid reference.',
    conceptualExplanationFa: [
      'بخش B.1 (اختصارات کلیدی کتاب — ص 905): **SDOF / SDF** (یک درجه آزادی)، **MDOF / MDF** (چند درجه آزادی)، **RHA** (تحلیل تاریخچه پاسخ خطی)، **RSA** (تحلیل طیف پاسخ)، **NRHA** (تاریخچه پاسخ غیرخطی)، **UMRHA** (تاریخچه پاسخ مودال نامتداخل)، **MPA** (تحلیل پوش‌آور مودال)، **SRSS / CQC / CQC3 / CCQC** (قواعد ترکیب مودال و چندمؤلفه‌ای/مختلط)، **LDR** (بردارهای ریتز وابسته به بار)، **FEM** (روش اجزای محدود)، **FRF / DFT / FFT** (حوزه فرکانس)، **ELF** (نیروی جانبی معادل)، **ADRS / CSM / DCM / NSP / NDP** (ارزیابی عملکردمحور)، **LRB / FPS / TMD / SSI** (کنترل لرزه‌ای و اندرکنش خاک–سازه).',
      'بخش B.2 و B.3 (علائم، زیرنویس‌ها و بالانویس‌ها — ص 905–906): یک نقطه روی نماد ($\\dot{u}$) مشتق اول زمانی (سرعت) و دو نقطه ($\\ddot{u}$) مشتق دوم زمانی (شتاب) است؛ خط زیرین/پررنگ حروف کوچک ($\\mathbf{u}, \\mathbf{p}, \\boldsymbol{\\phi}_n$) بردار و حروف پررنگ ماتریس ($\\mathbf{m}, \\mathbf{c}, \\mathbf{k}$) هستند؛ **ستاره** ($M_n^*, h_n^*, m^*, k^*$) بیانگر کمیت مؤثر مودال یا تعمیم‌یافته؛ **کلاه** ($\\hat{\\mathbf{k}}$) در فصل ۹ سختی متراکم و در فصول ۵ و ۱۶ سختی مؤثر نیومارک؛ **تیلدا** ($\\tilde{\\mathbf{k}}, \\tilde{\\omega}_n$) ماتریس/فرکانس تقلیل‌یافته ریلی–ریتز؛ و **خط بالا** ($\\bar{r}_n$) ضریب مشارکت مودال (یا در فصل ۱۴ مزدوج مختلط $\\bar{\\lambda}_n$) است.',
      'بخش B.4 (تفکیک نمادهای پرتکرار بخش‌های I، II و III — ص 906–915): (۱) **فرکانس‌ها**: $\\omega$ بسامد بار خارجی، $\\omega_n = \\sqrt{k/m}$ بسامد طبیعی نامیرا، $\\omega_D = \\omega_n\\sqrt{1-\\zeta^2}$ بسامد طبیعی میرا، $f_n = \\omega_n/(2\\pi)$ فرکانس بر حسب $\\text{Hz}$؛ (۲) **جرم‌های مودال**: $M_n = \\boldsymbol{\\phi}_n^T\\mathbf{m}\\boldsymbol{\\phi}_n$ جرم تعمیم‌یافته (وابسته به نحوه نرمال‌سازی $\\boldsymbol{\\phi}_n$!)، اما $M_n^* = L_n^2/M_n$ **جرم مؤثر مودال** (مستقل از نرمال‌سازی و جمع آن برابر کل جرم سازه $\\sum M_n^* = M_{\\text{tot}}$)؛ (۳) **ضرایب کاهش/بزرگنمایی $R$**: $R_d, R_v, R_a$ ضرایب پاسخ هارمونیک فصل ۳، $R_y = f_o/f_y$ ضریب کاهش مقاومت تسلیم فصل ۷، و $R = R_\\mu \\Omega_0$ ضریب رفتار آیین‌نامه‌ای فصل ۲۲؛ (۴) **شتاب و تغییرمکان طیفی**: $D = u_o$ تغییرمکان طیفی، $V = \\omega_n D$ شبه‌سرعت، $A = \\omega_n^2 D$ شبه‌شتاب.',
      'بخش B.5 (نمادهای ضمیمه A و نقشه ۵ ضمیمه درون‌فصلی کتاب — ص 915–916): در حوزه فرکانس $H_u(\\omega)$ تابع پاسخ فرکانسی، $P(\\omega)$ و $U(\\omega)$ تبدیل فوریه نیرو و تغییرمکان، و $\\eta$ ضریب میرایی هیسترزیس خطی است. همچنین ۵ ضمیمه درون‌فصلی کتاب در جایگاه اصلی خود یکپارچه شده‌اند: **ضمیمه ۱** (ضرایب سختی المان خمشی $\\to$ `f7_ch01`)، **ضمیمه ۳** (تغییرمکان بیشینه در میرایی بالا $\\to$ `f7_ch03`)، **ضمیمه ۶** (ساخت طیف طرح سه‌بخشی $\\to$ `f7_ch06`)، **ضمیمه ۸** (اثبات کران بالای روش ریلی $\\to$ `f7_ch08`)، و **ضمیمه ۱۴** (اثبات‌های فضای حالت A14.1–A14.7 $\\to$ `f7_ch14`).',
    ],
    conceptualExplanationEn: [
      'Sec. B.1 (Abbreviations, p. 905): Standardized acronyms spanning SDOF/MDOF, RHA/RSA/NRHA/MPA, SRSS/CQC/CQC3/CCQC, LDR/FEM, FRF/DFT/FFT, ELF/ADRS/CSM/DCM, and LRB/FPS/TMD/SSI.',
      'Sec. B.2–B.3 (Accents & Indices, pp. 905–906): Time dots ($\\dot{u}, \\ddot{u}$), Ritz tildes ($\\tilde{\\mathbf{k}}$), Newmark/condensed hats ($\\hat{\\mathbf{k}}$), effective stars ($M_n^*, h_n^*$), and modal bars ($\\bar{r}_n$).',
      'Sec. B.4–B.5 (Symbol Disambiguation & Embedded Appendices Map, pp. 906–916): Separates look-alike symbols ($\\omega$ vs. $\\omega_n$ vs. $\\omega_D$; $M_n$ vs. $M_n^*$; $R_d$ vs. $R_y$ vs. $R$) and indexes all 5 chapter appendices (App. 1, 3, 6, 8, 14).',
    ],
    definitions: [
      {
        termFa: 'جرم تعمیم‌یافته ($M_n$) در برابر جرم مؤثر ($M_n^*$)',
        termEn: 'Generalized Mass ($M_n$) vs. Effective Modal Mass ($M_n^*$)',
        defFa: '$M_n = \\boldsymbol{\\phi}_n^T\\mathbf{m}\\boldsymbol{\\phi}_n$ با مقیاس‌کردن شکل مود تغییر می‌کند، اما $M_n^* = L_n^2 / M_n$ کمیتی فیزیکی و مستقل از نرمال‌سازی است که درصد جرم درگیر در برش پایه مود $n$ را نشان می‌دهد.',
        defEn: '$M_n$ depends on mode-shape scaling; $M_n^* = L_n^2/M_n$ is scale-invariant and quantifies physical mass participating in modal base shear.',
      },
      {
        termFa: 'شبه‌شتاب ($A = \\omega_n^2 D$) در برابر شتاب کل واقعی ($\\ddot{u}_o^t$)',
        termEn: 'Pseudo-Acceleration ($A$) vs. True Total Acceleration ($\\ddot{u}_o^t$)',
        defFa: 'برای میرایی‌های متداول سازه‌ای ($\\zeta \\le 10\\%$)، شبه‌شتاب $A = \\omega_n^2 D$ به‌دقت برابر بیشینه شتاب کل است و مستقیماً نیروی برش پایه $V_b = m A$ را می‌دهد.',
        defEn: 'For typical structural damping ($\\zeta \\le 10\\%$), $A = \\omega_n^2 D$ closely matches peak total acceleration and directly gives elastic base shear $mA$.',
      },
      {
        termFa: 'دستگاه یکاهای سازه‌ای هم‌سازگار SI (`kN–m–t–s`)',
        termEn: 'Consistent Structural SI Units (`kN–m–t–s`)',
        defFa: 'به دلیل $1\\;\\text{kN} = 1\\;\\text{t}\\cdot\\text{m/s}^2$ (جرم بر حسب تن متریک $1\\;\\text{t} = 1000\\;\\text{kg}$)، تمام روابط دینامیک بدون هیچ ضریب تبدیلی برقرارند.',
        defEn: 'Since $1\\;\\text{kN} = 1\\;\\text{t}\\cdot\\text{m/s}^2$, pairing `kN`, `m`, `t (Mg)`, and `s` requires zero conversion factors.',
      },
    ],
    formulas: [
      {
        nameFa: 'مثلث یکاهای هم‌سازگار دینامیک سازه در SI',
        nameEn: 'Self-Consistent Structural Dynamics Unit Identities in SI',
        latex: '1\\;\\text{kN} = 1\\;\\text{t}\\cdot\\frac{\\text{m}}{\\text{s}^2} \\implies \\left[\\frac{k}{m}\\right] = \\frac{\\text{kN/m}}{\\text{t}} = \\text{s}^{-2},\\qquad \\left[\\frac{c}{2\\sqrt{km}}\\right] = \\frac{\\text{kN}\\cdot\\text{s/m}}{\\sqrt{(\\text{kN/m})(\\text{t})}} = 1',
        symbolsFa: 'قانون طلایی یکاها: اگر نیرو $\\text{kN}$ و طول $\\text{m}$ است، جرم حتماً باید $\\text{t}$ ($W/9.81$) و $EI$ حتماً $\\text{kN}\\cdot\\text{m}^2$ باشد.',
        symbolsEn: 'Golden unit rule: pair forces in `kN` and lengths in `m` strictly with masses in `t` ($W/9.81$) and $EI$ in `kN·m²`.',
      },
      {
        nameFa: 'جدول تفکیک سه نوع بسامد و ضرایب پاسخ $R$',
        nameEn: 'Frequency & $R$-Factor Disambiguation Summary',
        latex: '\\omega_D = \\omega_n\\sqrt{1 - \\zeta^2} < \\omega_n = \\frac{2\\pi}{T_n},\\qquad \\beta = \\frac{\\omega}{\\omega_n};\\qquad R_d(\\beta,\\zeta)\\;(\\text{Ch. 3}) \\ne R_y = \\frac{f_o}{f_y}\\;(\\text{Ch. 7}) \\ne R = R_\\mu\\Omega_0\\;(\\text{Ch. 22})',
        symbolsFa: 'هیچ‌گاه نسبت بسامد $\\beta = \\omega/\\omega_n$ فصل ۳ را با نسبت بسامد مودال $\\beta_{in} = \\omega_i/\\omega_n$ در CQC فصل ۱۳ یا پارامتر تیر $\\beta L$ فصل ۱۷ اشتباه نگیرید.',
        symbolsEn: 'Distinguish forcing ratio $\\beta=\\omega/\\omega_n$ (Ch. 3), modal ratio $\\beta_{in}=\\omega_i/\\omega_n$ (Ch. 13), and beam eigenvalue $\\beta L$ (Ch. 17).',
      },
    ],
    units: [
      { quantityFa: 'جرم ($m$) از وزن ($W$ بر حسب $\\text{kN}$)', quantityEn: 'Mass from Weight $W$ (kN)', siUnit: 't (Mg)', noteFa: '$m = W / 9.81$ (مثلاً وزن $981\\;\\text{kN}$ دقیقاً معادل $100\\;\\text{t}$ جرم است)', noteEn: '$m = W / 9.81$ (e.g., $981\\;\\text{kN}$ weight equals $100\\;\\text{t}$ mass)' },
      { quantityFa: 'سختی ($k$) و میرایی ($c$)', quantityEn: 'Stiffness $k$ & Damping $c$', siUnit: 'kN/m · kN·s/m', noteFa: 'در صورت استفاده از $\\text{N}$ و $\\text{m}$، جرم باید $\\text{kg}$ باشد', noteEn: 'If using `N` and `m`, mass must be in `kg`' },
    ],
    workedExample: {
      titleFa: 'آزمون هم‌سازگاری یکاها و اثبات ناوردایی $M_n^*$ در برابر تغییر نرمال‌سازی شکل مود',
      titleEn: 'SI Unit Consistency Check & Scale-Invariance of $M_n^*$ vs. $M_n$',
      givenFa: 'یک ساختمان دوطبقه دارای وزن طبقات $W_1 = 981\\;\\text{kN}$ و $W_2 = 490.5\\;\\text{kN}$ و شکل مود اول $\\boldsymbol{\\phi}_1 = [1,\\; 2]^T$ است. (الف) جرم طبقات را در دستگاه هم‌سازگار SI (`t`) بنویسید؛ (ب) نشان دهید اگر شکل مود را به $\\tilde{\\boldsymbol{\\phi}}_1 = [0.5,\\; 1.0]^T$ (نرمال‌شده به بام) تغییر دهیم، $M_1$ چهار برابر کوچک می‌شود اما جرم مؤثر $M_1^*$ و ضریب مشارکت بام $\\Gamma_1\\phi_{21}$ دقیقاً ثابت می‌مانند!',
      givenEn: 'A 2-story building has floor weights $W_1=981\\;\\text{kN}, W_2=490.5\\;\\text{kN}$ and $\\boldsymbol{\\phi}_1=[1,2]^T$. (a) Convert weights to consistent masses (`t`); (b) verify that rescaling to $\\tilde{\\boldsymbol{\\phi}}_1=[0.5, 1.0]^T$ changes $M_1$ by $1/4$ while leaving $M_1^*$ and $\\Gamma_1\\phi_{21}$ invariant.',
      steps: [
        {
          fa: 'الف) تبدیل وزن‌ها به جرم هم‌سازگار با `kN` و `m`:',
          en: '(a) Convert weights to consistent masses in metric tonnes:',
          latex: 'm_1 = \\frac{981}{9.81} = 100\\;\\text{t},\\qquad m_2 = \\frac{490.5}{9.81} = 50\\;\\text{t}',
        },
        {
          fa: 'ب) با $\\boldsymbol{\\phi}_1 = [1, 2]^T$: $M_1 = 100(1)^2 + 50(2)^2 = 300\\;\\text{t}$، $L_1 = 100(1) + 50(2) = 200\\;\\text{t}$:',
          en: '(b) With $\\boldsymbol{\\phi}_1=[1,2]^T$: $M_1=300\\;\\text{t}, L_1=200\\;\\text{t}$:',
          latex: 'M_1^* = \\frac{200^2}{300} = 133.33\\;\\text{t}\\;(88.9\\%),\\qquad \\Gamma_1\\phi_{21} = \\frac{200}{300}(2) = 1.333',
        },
        {
          fa: 'اکنون با $\\tilde{\\boldsymbol{\\phi}}_1 = [0.5, 1.0]^T$: $\\tilde{M}_1 = 100(0.25)+50(1) = 75\\;\\text{t}$، $\\tilde{L}_1 = 100(0.5)+50(1) = 100\\;\\text{t}$:',
          en: 'With rescaled $\\tilde{\\boldsymbol{\\phi}}_1=[0.5,1.0]^T$: $\\tilde{M}_1=75\\;\\text{t}, \\tilde{L}_1=100\\;\\text{t}$:',
          latex: '\\tilde{M}_1^* = \\frac{100^2}{75} = 133.33\\;\\text{t}\\;(\\text{invariant!}),\\qquad \\tilde{\\Gamma}_1\\tilde{\\phi}_{21} = \\frac{100}{75}(1.0) = 1.333\\;(\\text{invariant!})',
        },
      ],
      answerFa: 'با نصف‌کردن شکل مود، $M_1$ یک‌چهارم شد ($300 \\to 75\\;\\text{t}$) اما کمیت‌های فیزیکی واقعی $M_1^* = 133.33\\;\\text{t}$ و $\\Gamma_1\\phi_{21} = 1.333$ مطلقاً تغییر نکردند.',
      answerEn: 'Halving $\\boldsymbol{\\phi}_1$ quarters $M_1$ ($300 \\to 75\\;\\text{t}$) while physical quantities $M_1^*=133.33\\;\\text{t}$ and $\\Gamma_1\\phi_{21}=1.333$ remain strictly invariant.',
    },
    diagramType: 'seis_mdof_modes',
    diagramCaptionFa: 'راهنمای یکپارچه نمادها، نرمال‌سازی مودها و دستگاه یکاهای هم‌سازگار SI (`kN–m–t–s`) در کل کتاب چوپرا.',
    diagramCaptionEn: 'Unified notation, mode-normalization invariance, and consistent SI unit system across Chopra 4th Edition.',
    commonMistakesFa: [
      'فراموش کردن تقسیم وزن $W$ ($\\text{kN}$) بر $g = 9.81\\;\\text{m/s}^2$ هنگام جایگذاری جرم $m$ در $\\omega_n = \\sqrt{k/m}$ (خطای عامل $\\sqrt{9.81} = 3.13$ در فرکانس!).',
      'گزارش مقدار $\\Gamma_1$ به‌تنهایی بدون ذکر نحوه نرمال‌سازی شکل مود؛ تنها حاصل‌ضرب $\\Gamma_1\\phi_{j1}$ و $M_1^*$ مستقل از نرمال‌سازی هستند.',
    ],
    commonMistakesEn: [
      'Plugging floor weight $W$ (`kN`) directly as mass $m$ without dividing by $g=9.81\\;\\text{m/s}^2$.',
      'Reporting $\\Gamma_1$ without stating how $\\boldsymbol{\\phi}_1$ was normalized; only $\\Gamma_1\\phi_{j1}$ and $M_1^*$ are normalization-invariant.',
    ],
    practicalNotesFa: [
      'همواره قبل از اجرای هر محاسبه دستی یا کدنویسی، واحدهای ورودی را به چهارگانه هم‌سازگار `kN`، `m`، `t (Mg)` و `s` تبدیل کنید تا هیچ ضریب پنهانی باقی نماند.',
    ],
    practicalNotesEn: [
      'Convert all inputs to `kN`, `m`, `t (Mg)`, and `s` before hand calculations or scripting to eliminate hidden unit conversion bugs.',
    ],
    exercises: [
      {
        id: 'appb_ex1',
        questionFa: 'اگر مدول الاستیسیته بتن $E = 25\\;\\text{GPa}$ و ممان اینرسی مقطع ستون $I = 0.004\\;\\text{m}^4$ باشد، مقدار $EI$ را در دستگاه هم‌سازگار (`kN–m–t–s`) چقدر باید وارد کرد؟',
        questionEn: 'Express $EI$ in consistent structural SI units (`kN·m²`) for $E = 25\\;\\text{GPa}$ and $I = 0.004\\;\\text{m}^4$.',
        solutionFa: 'از آنجا که $1\\;\\text{GPa} = 10^6\\;\\text{kN/m}^2$ است، داریم $E = 25\\times 10^6\\;\\text{kN/m}^2$ و بنابراین $EI = (25\\times 10^6)(0.004) = 100{,}000\\;\\text{kN}\\cdot\\text{m}^2$.',
        solutionEn: 'Since $1\\;\\text{GPa} = 10^6\\;\\text{kN/m}^2$, $EI = (25\\times 10^6)(0.004) = 100{,}000\\;\\text{kN}\\cdot\\text{m}^2$.',
        solutionLatex: 'EI = (25\\times 10^6\\;\\text{kN/m}^2)(0.004\\;\\text{m}^4) = 1.0\\times 10^5\\;\\text{kN}\\cdot\\text{m}^2',
      },
    ],
    summaryFa:
      'ضمیمه B کلید رمزگشایی سریع تمام نمادها، علائم، اختصارات و واحدهای هم‌سازگار SI (`kN–m–t–s`) در ۲۳ فصل، ۵ ضمیمه درون‌فصلی و ضمیمه A کتاب چوپراست.',
    summaryEn:
      'Appendix B serves as the master key for abbreviations, overmarks, look-alike symbol disambiguation, consistent SI units, and the 5 chapter appendices.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Appendix B (B.1–B.5), pp. 905–916. [منبع اصلی]',
    ],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: 'sdof_vibration',
    academicExt: {
      lastReviewedDate: '2026-12-04',
      standardDisclaimerFa: DISCLAIMER_FA,
      standardDisclaimerEn: DISCLAIMER_EN,
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: 'appendices',
        chapterNumber: 'AppB',
        pages: '905–916',
        phaseStatus: 'full_content',
        targetContentPhase: 6,
      },
      tieredExercises: [
        {
          id: 'appb_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'اگر در معادله $m\\ddot{u} + ku = p(t)$، سختی $k$ بر حسب $\\text{kN/m}$ و جابه‌جایی $u$ بر حسب $\\text{m}$ وارد شود، جرم $m$ با کدام یکا دقیقاً بدون ضریب تبدیل هم‌سازگار است؟',
          questionEn: 'When stiffness $k$ is in `kN/m` and displacement $u$ is in `m`, which mass unit makes $\\omega_n = \\sqrt{k/m}$ dimensionally exact in `rad/s`?',
          optionsFa: [
            'کیلوگرم (`kg`)',
            'تن متریک (`t = 1000 kg = Mg`)',
            'کیلونیوتن (`kN`)',
          ],
          optionsEn: [
            'Kilogram (`kg`)',
            'Metric tonne (`t = 1000 kg = Mg`)',
            'Kilonewton (`kN`)',
          ],
          correctIndex: 1,
          solutionFa: 'چون $1\\;\\text{kN} = 1000\\;\\text{kg}\\cdot\\text{m/s}^2 = 1\\;\\text{t}\\cdot\\text{m/s}^2$ است، یکای هم‌سازگار جرم دقیقاً تن متریک (`t`) است.',
          solutionEn: 'Because $1\\;\\text{kN} = 1\\;\\text{t}\\cdot\\text{m/s}^2$, metric tonnes (`t`) pair cleanly with `kN/m`.',
        },
      ],
    },
  },

  // ============================================================================
  // APPENDIX C & SUBJECT INDEX — Independent Self-Assessment Guide (Ch. 1–18) & Master Index
  // Aligned with Chopra 4e pp. 917–944 (100% independently authored, copyright-safe)
  // ============================================================================
  f7_app_c: {
    subtopicId: 'f7_app_c',
    facultyId: 'fac07',
    code: 'SD-C',
    titleFa: 'ضمیمه C و نمایه موضوعی: راهنمای خودآزمایی مستقل فصل‌های ۱ تا ۱۸ و فهرست کلیدواژه‌های کل کتاب',
    titleEn: 'Chopra Appendix C & Subject Index: Self-Assessment Verification Guide (Ch. 1–18) & Master Index',
    prerequisitesFa: [
      'مطالعه فصل‌های متناظر از بخش اول (فصول ۱ تا ۸) و بخش دوم (فصول ۹ تا ۱۸)',
    ],
    prerequisitesEn: [
      'Completion of corresponding chapters in Part I (Ch. 1–8) and Part II (Ch. 9–18)',
    ],
    learningObjectivesFa: [
      'استفاده از «چک‌لیست‌های خودراستی‌آزمایی عددی و فیزیکی» برای تمرین‌های فصل‌های ۱ تا ۱۸ (تست‌های حدی، توازن جرم مؤثر، کران بالا/پایین و پایستگی انرژی).',
      'بازبینی سریع ارتباط تمام ۵ ضمیمه درون‌فصلی و ۳ ضمیمه پایانی کتاب در یک نمای یکپارچه.',
      'یافتن فوری مکان دقیق هر مفهوم کلیدی دینامیک سازه از طریق «نمایه موضوعی دوزبانه» متصل به تمام ۲۶ درس کتاب چوپرا در دانشکده هفتم.',
    ],
    learningObjectivesEn: [
      'Apply chapter-by-chapter analytical sanity checks and limiting-case verifications across Chapters 1–18.',
      'Audit solution validity via modal mass sums, Rayleigh upper bounds, and dimensional invariance.',
      'Locate every core structural dynamics concept rapidly via the bilingual Subject Index mapped to all 26 lessons.',
    ],
    introductionFa:
      'در نسخه چاپی کتاب چوپرا، ضمیمه C (صفحات ۹۱۷ تا ۹۳۱) پاسخ کوتاه مسائل منتخب فصل‌های ۱ تا ۱۸ و بخش پایانی (صفحات ۹۳۲ تا ۹۴۴) نمایه الفبایی موضوعات است. با احترام کامل به حقوق نشر، این درس به جای کپی‌کردن کلید مسائل کتاب، یک **راهنمای مستقل خودآزمایی و کنترل کیفیت محاسبات** برای فصل‌های ۱ تا ۱۸ به همراه **نمایه موضوعی جامع دوزبانه** کل ۲۳ فصل و ضمائم ارائه می‌دهد تا دانشجو یاد بگیرد صحت هر پاسخ عددی خود را به شیوه مهندسی اثبات کند.',
    introductionEn:
      'Rather than reproducing copyrighted answer keys, this independently authored companion provides chapter-by-chapter verification benchmarks and limiting-case sanity tests for Chapters 1–18 alongside a complete bilingual Subject Index across all 26 canonical lessons.',
    conceptualExplanationFa: [
      'بخش اول خودآزمایی (C.1 تا C.8 — کنترل‌های طلایی فصل‌های ۱ تا ۸، SDOF): **فصل ۱**: کنترل هم‌واحدی $k/m \\to \\text{s}^{-2}$ و بررسی حدود سختی قاب بین $12EI/L^3$ (تیر صلب) و $3EI/L^3$ (تیر بسیار نرم)؛ **فصل ۲**: بررسی $T_D > T_n$ (برای $\\zeta = 5\\%$ اختلاف تنها $0.125\\%$) و نسبت دامنه $e^{-2\\pi\\zeta}$ در هر چرخه؛ **فصل ۳**: در $\\beta \\to 0$ داریم $R_d \\to 1$، در $\\beta = 1$ داریم $R_d = 1/(2\\zeta)$ و $\\phi = 90^\\circ$، در جداسازی لرزش شرط اجباری $\\beta > \\sqrt{2}$؛ **فصل ۴**: برای پالس بسیار کوتاه ($t_d/T_n < 0.25$) پاسخ فقط به سطح ایمپالس $I$ وابسته است، و برای بار پله‌ای نامیرا $R_d = 2.0$؛ **فصل ۵**: شرط پایداری $\\Delta t \\le T_n/\\pi$ در تفاضل مرکزی و همگرایی جواب با نصف‌کردن $\\Delta t$؛ **فصل ۶**: در $T_n \\to 0$ داریم $A \\to \\ddot{u}_{go}$ ($PGA$) و در $T_n \\to \\infty$ داریم $D \\to u_{go}$ ($PGD$)؛ **فصل ۷**: در $T_n$ بلند $u_m \\approx u_o$ ($R_y \\approx \\mu$) و در $T_n$ کوتاه $u_m > u_o$؛ **فصل ۸**: فرکانس ریلی همواره کران بالای فرکانس دقیق است ($\\omega_{\\text{Rayleigh}} \\ge \\omega_1$).',
      'بخش دوم خودآزمایی (C.9 تا C.18 — کنترل‌های طلایی فصل‌های ۹ تا ۱۸، MDOF و پیوسته): **فصل ۹**: تقارن ماتریس‌های $\\mathbf{k}, \\mathbf{m}$ و صفر شدن جمع سطرهای ماتریس سختی آزاد؛ **فصل ۱۰**: کنترل دقیق تعامد $\\boldsymbol{\\phi}_1^T\\mathbf{m}\\boldsymbol{\\phi}_2 = 0$ و $\\boldsymbol{\\phi}_1^T\\mathbf{k}\\boldsymbol{\\phi}_2 = 0$ (کوچک‌ترین خطای عددی در بردار ویژه فوراً اینجا افشا می‌شود!)؛ **فصل ۱۱**: کنترل انطباق دقیق $\\zeta_n = \\frac{a_0}{2\\omega_n} + \\frac{a_1\\omega_n}{2}$ در دو فرکانس لنگر ریلی؛ **فصل ۱۲**: جمع ضرایب مشارکت $\\sum \\bar{r}_n = 1$؛ **فصل ۱۳**: دو قانون بقای طلایی که هر تحلیل لرزه‌ای را راستی‌آزمایی می‌کنند: (۱) $\\sum_{n=1}^{N} M_n^* = M_{\\text{tot}}$ و (۲) $\\sum_{n=1}^{N} M_n^* h_n^* = \\sum_{j=1}^{N} m_j h_j$، و در CQC همیشه $0 < \\rho_{in} \\le 1$ و $\\rho_{nn} = 1$؛ **فصل ۱۴**: در فضای حالت $\\omega_n = |\\lambda_n|$ و $\\operatorname{Re}(\\lambda_n) < 0$؛ **فصل ۱۵**: $\\tilde{\\omega}_n \\ge \\omega_n$؛ **فصل ۱۶**: بررسی $\\Delta t \\le T_N/\\pi$ و صفرشدن نیروی نامتعادل $\\|\\hat{\\mathbf{R}}\\| \\to 0$؛ **فصل ۱۷**: تیر دوسرمفصل $\\omega_n \\propto n^2$ و تیر طره‌ای $\\omega_2/\\omega_1 = 6.267$؛ **فصل ۱۸**: جرم سازگار از بالا و جرم متمرکز معمولاً از پایین به حل دقیق فصل ۱۷ همگرا می‌شوند.',
      'نمایه موضوعی جامع دوزبانه (Master Subject Index — اتصال مستقیم به ۲۶ درس دانشکده هفتم): **A–C**: `ADRS` (`f7_ch23`)، `Aliasing / Zero-Padding` (`f7_app_a`)، `Base Isolation (LRB/FPS)` (`f7_ch21`)، `Caughey Damping` (`f7_ch11`)، `Central Difference` (`f7_ch05`, `f7_ch16`)، `Complex Modes / CCQC` (`f7_ch14`)، `Consistent Mass Matrix` (`f7_ch18`)، `CQC & CQC3` (`f7_ch13`)، `CSM (ATC-40)` (`f7_ch23`). **D–L**: `Damping / Logarithmic Decrement` (`f7_ch02`)، `DCM (ASCE 41)` (`f7_ch23`)، `Design Spectrum (Newmark–Hall)` (`f7_ch06`)، `DFT / FFT / FRF` (`f7_app_a`)، `Duhamel Integral` (`f7_ch04`)، `Effective Modal Mass & Height` (`f7_ch13`, `f7_ch17`)، `ELF Building Codes` (`f7_ch22`)، `Euler–Bernoulli Beam PDE` (`f7_ch17`)، `Finite Element Dynamics` (`f7_ch18`)، `Generalized SDOF` (`f7_ch08`)، `Harmonic Excitation & Transmissibility` (`f7_ch03`)، `Inelastic Spectra (Ry-mu-Tn)` (`f7_ch07`)، `Load-Dependent Ritz (LDR)` (`f7_ch15`). **M–Z**: `Mode Acceleration` (`f7_ch12`)، `Modal Pushover Analysis (MPA)` (`f7_ch20`)، `Multiple-Support Excitation` (`f7_ch09`, `f7_ch13`)، `Newmark–Newton–Raphson` (`f7_ch05`, `f7_ch16`)، `Nonclassical Damping` (`f7_ch14`)، `Notation & SI Units` (`f7_app_b`)، `P-M Simultaneous Envelopes` (`f7_ch13`)، `Rayleigh Damping` (`f7_ch11`)، `Rayleigh–Ritz` (`f7_ch08`, `f7_ch15`, `f7_ch18`)، `Static Condensation` (`f7_ch09`)، `Tuned Mass Damper (TMD)` (`f7_ch12`)، `Unsymmetric-Plan Torsion` (`f7_ch09`, `f7_ch13`)، `Whiplash Effect` (`f7_ch19`, `f7_ch22`).',
    ],
    conceptualExplanationEn: [
      'Part I Sanity Benchmarks (C.1–C.8): Limiting cases for SDOF stiffness bounds, $T_D$ vs. $T_n$, resonance $R_d = 1/(2\\zeta)$, short-pulse impulse invariance, Central Difference $\\Delta t \\le T_n/\\pi$, spectral limits ($A\\to PGA, D\\to PGD$), equal-displacement rule, and Rayleigh upper bound.',
      'Part II Sanity Benchmarks (C.9–C.18): Exact modal orthogonality verification, Rayleigh anchor-frequency check, $\\sum \\bar{r}_n = 1$, exact conservation identities $\\sum M_n^* = M_{\\text{tot}}$ and $\\sum M_n^* h_n^* = \\sum m_j h_j$, state-space stability $\\operatorname{Re}(\\lambda_n) < 0$, Ritz/consistent-mass upper bounds, and continuous beam ratios.',
      'Master Subject Index (A–Z): Maps every key structural dynamics topic across all 23 chapters, 5 chapter appendices (App. 1, 3, 6, 8, 14), and Book Appendices A–C directly to its canonical `fac07` lesson.',
    ],
    definitions: [
      {
        termFa: 'قانون بقای جرم مؤثر مودال ($\\sum M_n^* = M_{\\text{tot}}$)',
        termEn: 'Effective Modal Mass Conservation Check',
        defFa: 'جمع جرم مؤثر تمام $N$ مود باید دقیقاً برابر کل جرم انتقالی سازه باشد؛ بهترین آزمون سریع برای کشف خطای محاسبه مودها.',
        defEn: 'Sum of effective modal masses across all $N$ modes must equal total translational mass—the gold-standard audit for eigensolutions.',
      },
      {
        termFa: 'قانون بقای گشتاور اول جرم ($\\sum M_n^* h_n^* = \\sum m_j h_j$)',
        termEn: 'First Mass-Moment Conservation Check',
        defFa: 'جمع حاصل‌ضرب جرم مؤثر در ارتفاع مؤثر تمام مودها باید دقیقاً برابر لنگر استاتیکی جرم کل نسبت به پایه باشد.',
        defEn: 'Sum of $M_n^* h_n^*$ over all modes equals the static first moment of building mass $\\sum m_j h_j$.',
      },
      {
        termFa: 'آزمون حدود طیفی ($T_n \\to 0$ و $T_n \\to \\infty$)',
        termEn: 'Spectral Limiting-Case Audit',
        defFa: 'در هر تحلیل طیفی صحیح، برای سازه بی‌نهایت صلب $A \\to PGA$ (و $D \\to 0$) و برای سازه بی‌نهایت نرم $D \\to PGD$ (و $A \\to 0$) است.',
        defEn: 'Valid spectra always satisfy $A\\to PGA$ as $T_n\\to 0$ and $D\\to PGD$ as $T_n\\to \\infty$.',
      },
    ],
    formulas: [
      {
        nameFa: 'چهار اتحاد طلایی راستی‌آزمایی تحلیل مودال و لرزه‌ای MDOF',
        nameEn: 'Four Golden Verification Identities for MDOF Modal & Seismic Analysis',
        latex: '\\boldsymbol{\\phi}_r^T \\mathbf{m} \\boldsymbol{\\phi}_n = 0\\;(r\\ne n),\\qquad \\sum_{n=1}^{N} \\bar{r}_n = 1,\\qquad \\sum_{n=1}^{N} M_n^* = \\sum_{j=1}^{N} m_j,\\qquad \\sum_{n=1}^{N} M_n^* h_n^* = \\sum_{j=1}^{N} m_j h_j',
        symbolsFa: 'اگر هر یک از این چهار اتحاد در خروجی دستی یا نرم‌افزاری شما برقرار نباشد، حتماً در ماتریس جرم، سختی یا بردارهای ویژه خطایی رخ داده است.',
        symbolsEn: 'Violation of any of these four identities immediately flags an error in $\\mathbf{m}$, $\\mathbf{k}$, or the computed eigenpairs.',
      },
    ],
    units: [
      { quantityFa: 'جمع درصد جرم مؤثر ($\\sum M_n^* / M_{\\text{tot}}$)', quantityEn: 'Cumulative Modal Mass Participation', siUnit: '%', noteFa: 'در مدل کامل $100\\%$؛ برای تحلیل RSA آیین‌نامه‌ای حداقل $90\\%$ (و ترجیحاً $95\\%$)', noteEn: 'Exactly $100\\%$ over all modes; $\\ge 90\\%$ minimum in code RSA' },
    ],
    workedExample: {
      titleFa: 'آزمون راستی‌آزمایی جامع (خودآزمایی پایان بخش II) روی قاب دوطبقه معیار با چهار اتحاد طلایی',
      titleEn: 'Capstone Self-Verification Audit on the 2-Story Benchmark Frame Using All Four Identities',
      givenFa: 'در قاب دوطبقه معیار ($m_1 = 100\\;\\text{t}$ در ارتفاع $h_1 = 4\\;\\text{m}$ و $m_2 = 50\\;\\text{t}$ در ارتفاع $h_2 = 8\\;\\text{m}$)، نتایج حل مودال به‌صورت $\\boldsymbol{\\phi}_1 = [1,\\; 2]^T$ و $\\boldsymbol{\\phi}_2 = [1,\\; -1]^T$ به دست آمده است. صحت حل خود را با هر سه آزمون تعامد، بقای جرم مؤثر و بقای گشتاور اول جرم راستی‌آزمایی کنید.',
      givenEn: 'Audit the modal solution $\\boldsymbol{\\phi}_1=[1,2]^T, \\boldsymbol{\\phi}_2=[1,-1]^T$ of the 2-story benchmark frame ($m_1=100\\;\\text{t}$ at $h_1=4\\;\\text{m}$; $m_2=50\\;\\text{t}$ at $h_2=8\\;\\text{m}$) using orthogonality, mass conservation, and first-moment conservation.',
      steps: [
        {
          fa: 'آزمون ۱ (تعامد جرمی): بررسی صفر شدن $\\boldsymbol{\\phi}_1^T \\mathbf{m} \\boldsymbol{\\phi}_2$:',
          en: 'Check 1 (Mass Orthogonality): verify $\\boldsymbol{\\phi}_1^T\\mathbf{m}\\boldsymbol{\\phi}_2 = 0$:',
          latex: '\\boldsymbol{\\phi}_1^T \\mathbf{m} \\boldsymbol{\\phi}_2 = (1)(100)(1) + (2)(50)(-1) = 100 - 100 = 0\\;\\checkmark',
        },
        {
          fa: 'آزمون ۲ (بقای جرم مؤثر): $M_1 = 300, L_1 = 200 \\implies M_1^* = 133.33\\;\\text{t}$ و $M_2 = 150, L_2 = 50 \\implies M_2^* = 16.67\\;\\text{t}$:',
          en: 'Check 2 (Effective Modal Mass Sum): $M_1^* = 133.33\\;\\text{t},\\; M_2^* = 16.67\\;\\text{t}$:',
          latex: 'M_1^* + M_2^* = 133.33 + 16.67 = 150.00\\;\\text{t} = m_1 + m_2\\;\\checkmark',
        },
        {
          fa: 'آزمون ۳ (بقای گشتاور اول جرم): $h_1^* = \\frac{100(1)(4) + 50(2)(8)}{200} = 6.00\\;\\text{m}$ و $h_2^* = \\frac{100(1)(4) + 50(-1)(8)}{50} = 0.00\\;\\text{m}$:',
          en: 'Check 3 (First Mass-Moment Sum): $h_1^* = 6.00\\;\\text{m},\\; h_2^* = 0.00\\;\\text{m}$:',
          latex: 'M_1^* h_1^* + M_2^* h_2^* = (133.33)(6.00) + (16.67)(0) = 800.0\\;\\text{t}\\cdot\\text{m} = 100(4) + 50(8)\\;\\checkmark',
        },
      ],
      answerFa: 'هر سه اتحاد طلایی با دقت ۱۰۰٪ برقرارند (و حتی نکته فیزیکی جالبی کشف شد: در این قاب ویژه $h_2^* = 0$ است، یعنی مود دوم مطلقاً هیچ لنگر واژگونی در پایه تولید نمی‌کند!).',
      answerEn: 'All three conservation checks pass identically—revealing that $h_2^* = 0$ so Mode 2 contributes zero base overturning moment!',
    },
    diagramType: 'seis_mdof_modes',
    diagramCaptionFa: 'چارچوب خودراستی‌آزمایی مهندسی (تعامد، بقای جرم مؤثر، گشتاور اول و حدود طیفی) برای کنترل کیفیت محاسبات فصول ۱ تا ۲۳.',
    diagramCaptionEn: 'Engineering self-verification framework (orthogonality, modal mass sums, and limiting checks) across Chapters 1–23.',
    commonMistakesFa: [
      'پذیرش خروجی نرم‌افزار یا محاسبه دستی بدون اجرای آزمون‌های ساده حدی ($\\beta \\to 0$، $T_n \\to 0$، $\\sum M_n^* = M_{\\text{tot}}$).',
      'اکتفا به حفظ کردن فرمول نهایی بدون بررسی علامت‌ها و ابعاد فیزیکی در مراحل میانی.',
    ],
    commonMistakesEn: [
      'Accepting software or hand-calculated numbers without running limiting-case and conservation audits.',
      'Skipping dimensional and sign checks during intermediate derivations.',
    ],
    practicalNotesFa: [
      'در فاز ۸ (بسته مطالعه و آزمون)، بانک سؤالات جامع، فلش‌کارت‌ها و آزمون‌های میان‌ترم/پایان‌ترم هم‌تراز با هر ۲۳ فصل و ضمائم در همین مسیر فعال خواهند شد.',
    ],
    practicalNotesEn: [
      'In Phase 8, full flashcards, audio scripts, and midterm/final exams aligned with all 23 chapters and appendices will expand this assessment pathway.',
    ],
    exercises: [
      {
        id: 'appc_ex1',
        questionFa: 'دانشجویی برای یک ساختمان ۳ طبقه با جرم طبقات برابر ($m_1 = m_2 = m_3 = 100\\;\\text{t}$) مقادیر جرم مؤثر مودال را $M_1^* = 240\\;\\text{t}$، $M_2^* = 42\\;\\text{t}$ و $M_3^* = 30\\;\\text{t}$ محاسبه کرده است. بدون دیدن بقیه محاسبات، آیا جواب او می‌تواند درست باشد؟',
        questionEn: 'A student reports $M_1^*=240\\;\\text{t}, M_2^*=42\\;\\text{t}, M_3^*=30\\;\\text{t}$ for a 3-story building with $m_1=m_2=m_3=100\\;\\text{t}$. Can this be correct?',
        solutionFa: 'خیر! زیرا مجموع جرم مؤثر محاسبه‌شده برابر $240 + 42 + 30 = 312\\;\\text{t}$ است که از کل جرم سازه ($300\\;\\text{t}$) بزرگ‌تر است و قانون بقای $\\sum M_n^* = M_{\\text{tot}}$ را نقض می‌کند؛ پس در محاسبه بردارهای ویژه یا $M_n, L_n$ قطعاً خطایی وجود دارد.',
        solutionEn: 'No! The sum $240 + 42 + 30 = 312\\;\\text{t}$ exceeds total mass $300\\;\\text{t}$, violating $\\sum M_n^* = M_{\\text{tot}}$.',
        solutionLatex: '\\sum M_n^* = 312\\;\\text{t} \\ne M_{\\text{tot}} = 300\\;\\text{t}\\;\\implies\\;\\text{Error detected!}',
      },
    ],
    summaryFa:
      'ضمیمه C و نمایه موضوعی، چک‌لیست‌های خودآزمایی مستقل فصل‌های ۱ تا ۱۸ (اتحادهای بقای مودال و آزمون‌های حدی) و نقشه جست‌وجوی الفبایی تمام ۲۶ درس کتاب چوپرا را در اختیار مهندس قرار می‌دهد.',
    summaryEn:
      'Appendix C and the Master Subject Index provide independent verification benchmarks for Chapters 1–18 and a bilingual index linking all 26 canonical lessons.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Appendix C & Index, pp. 917–944. [مرجع ساختار سرفصل — نگارش مستقل]',
    ],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: 'mdof_modal',
    academicExt: {
      lastReviewedDate: '2026-12-04',
      standardDisclaimerFa: DISCLAIMER_FA,
      standardDisclaimerEn: DISCLAIMER_EN,
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: 'appendices',
        chapterNumber: 'AppC',
        pages: '917–944',
        phaseStatus: 'full_content',
        targetContentPhase: 6,
      },
      tieredExercises: [
        {
          id: 'appc_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'کدام اتحاد زیر برای بررسی صحت تمام $N$ مود طبیعی یک ساختمان $N$-طبقه (در جهت $x$) همواره دقیقاً برقرار است؟',
          questionEn: 'Which identity must ALWAYS hold across all $N$ modes of an $N$-story shear building?',
          optionsFa: [
            '$\\sum_{n=1}^{N} M_n = M_{\\text{tot}}$',
            '$\\sum_{n=1}^{N} M_n^* = M_{\\text{tot}}$ و $\\sum_{n=1}^{N} M_n^* h_n^* = \\sum_{j=1}^{N} m_j h_j$',
            '$\\sum_{n=1}^{N} \\Gamma_n = 1$',
          ],
          optionsEn: [
            '$\\sum_{n=1}^{N} M_n = M_{\\text{tot}}$',
            '$\\sum_{n=1}^{N} M_n^* = M_{\\text{tot}}$ and $\\sum_{n=1}^{N} M_n^* h_n^* = \\sum_{j=1}^{N} m_j h_j$',
            '$\\sum_{n=1}^{N} \\Gamma_n = 1$',
          ],
          correctIndex: 1,
          solutionFa: 'جرم تعمیم‌یافته $M_n$ و ضریب $\\Gamma_n$ به نحوه نرمال‌سازی شکل مود وابسته‌اند، اما جرم مؤثر $M_n^*$ و گشتاور $M_n^* h_n^*$ ناوردای فیزیکی بوده و جمع آن‌ها دقیقاً برابر جرم کل و گشتاور اول جرم است.',
          solutionEn: '$M_n$ and $\\Gamma_n$ depend on mode scaling, whereas $\\sum M_n^* = M_{\\text{tot}}$ and $\\sum M_n^* h_n^* = \\sum m_j h_j$ are exact physical conservation laws.',
        },
      ],
    },
  },
};
