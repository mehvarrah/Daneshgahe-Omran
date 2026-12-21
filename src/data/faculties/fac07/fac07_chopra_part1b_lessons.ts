/**
 * Phase 3 — Part I (Second Half): Chapters 5–8 + Chapter Appendices 6 & 8
 * Source Reference: Anil K. Chopra, "Dynamics of Structures: Theory and Applications
 * to Earthquake Engineering", Fourth Edition (Prentice Hall, 2012), Part I (pp. 165–344).
 *
 * Canonical Owner: Faculty 7 (`fac07` / CE-700: Earthquake Engineering & Structural Dynamics)
 * Independently authored educational content for «دانشکده عمران» with zero verbatim textbook copying.
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { CHOPRA_COURSE_ARCHITECTURE } from './chopra_tracking_matrix';

const DISCLAIMER_FA =
  'سرفصل این درس منطبق بر ویرایش چهارم کتاب دینامیک سازه‌های پروفسور آنیل کی. چوپرا (۲۰۱۲) و نگارش تمام درس‌نامه‌ها، مثال‌های عددی و تمرین‌ها به‌صورت مستقل برای «دانشکده عمران» انجام شده است. برای طراحی اجرایی، انطباق با آخرین ویرایش آیین‌نامه‌های رسمی (استاندارد ۲۸۰۰، ASCE 7 و ...) الزامی است.';
const DISCLAIMER_EN =
  'Syllabus aligned with Anil K. Chopra, Dynamics of Structures (4th ed., 2012); all explanatory prose, numerical examples, and exercises are independently authored for Civil Engineering University. Always verify real projects against governing building codes.';

export const FAC07_CHOPRA_PART1B_LESSONS: Record<string, StandardUniversityLesson> = {
  // ============================================================================
  // CHAPTER 5 — Numerical Evaluation of Dynamic Response
  // Covers Sec. 5.1–5.7 (pp. 165–196)
  // ============================================================================
  f7_ch05: {
    subtopicId: 'f7_ch05',
    facultyId: 'fac07',
    code: 'CE-715',
    titleFa: 'فصل ۵ چوپرا: ارزیابی عددی پاسخ دینامیکی (تفاضل مرکزی، نیومارک و غیرخطی)',
    titleEn: 'Chopra Ch. 5: Numerical Evaluation of Dynamic Response (Central Difference, Newmark & Nonlinear)',
    prerequisitesFa: [
      'معادله حرکت SDOF خطی و غیرخطی از فصل ۱ ($m\\ddot{u}+c\\dot{u}+f_S(u)=p(t)$)',
      'دورهٔ طبیعی $T_n$ و نسبت میرایی $\\zeta$ از فصل ۲',
      'آشنایی مقدماتی با تقریب مشتق به کمک تفاضل متناهی و حل تکراری معادلات (نیوتن–رافسون)',
    ],
    prerequisitesEn: [
      'Linear and nonlinear SDOF equations of motion (Ch. 1)',
      'Natural period $T_n$ and damping ratio $\\zeta$ (Ch. 2)',
      'Basic finite-difference derivatives and Newton–Raphson iteration',
    ],
    learningObjectivesFa: [
      'درک چارچوب روش‌های گام‌زمانی، تفاوت روش‌های صریح و ضمنی و معیارهای پایداری و همگرایی (بخش 5.1).',
      'اجرای روش درون‌یابی خطی تحریک (دقیق برای بارهای چندضلعه‌ای خطی) با ضرایب بازگشتی $A, B, C, D$ (بخش 5.2).',
      'پیاده‌سازی گام‌به‌گام روش تفاضل مرکزی (صریح) و روش‌های خانواده نیومارک (شتاب متوسط ثابت و شتاب خطی) برای سیستم‌های خطی (بخش‌های 5.3 و 5.4).',
      'تحلیل پایداری عددی، خطای کشیدگی دوره تناوب ($\\Delta T/T_n$) و انتخاب گام زمانی $\\Delta t \\le T_n/10$ (بخش 5.5).',
      'تعمیم روش‌های تفاضل مرکزی (بدون تکرار) و نیومارک (با تکرار نیوتن–رافسون و اصلاح‌شده) به سیستم‌های غیرالاستیک (بخش‌های 5.6 و 5.7).',
    ],
    learningObjectivesEn: [
      'Explain time-stepping integration, explicit vs. implicit schemes, stability, and convergence (Sec. 5.1).',
      'Apply piecewise-linear excitation interpolation via exact recurrence coefficients $A,B,C,D$ (Sec. 5.2).',
      'Execute Central Difference and Newmark (constant average & linear acceleration) algorithms for linear systems (Sec. 5.3–5.4).',
      'Quantify stability limits, period elongation, and practical $\\Delta t \\le T_n/10$ sizing (Sec. 5.5).',
      'Extend Central Difference and Newmark with Newton–Raphson equilibrium iteration to nonlinear systems (Sec. 5.6–5.7).',
    ],
    introductionFa:
      'شتاب‌نگاشت واقعی زلزله (مانند السنترو، بم یا سرپل ذهاب) هیچ فرمول سینوسی یا پالسی بسته‌ای ندارد؛ بلکه جدولی از هزاران عدد شتاب در گام‌های $0.005$ یا $0.01$ ثانیه است. علاوه بر این، سازه‌های واقعی در زلزله شدید غیرخطی می‌شوند و انتگرال دوهامل دیگر معتبر نیست. فصل پنجم کتاب چوپرا (صفحات ۱۶۵ تا ۱۹۶) موتور محاسباتی تمام نرم‌افزارهای مهندسی سازه (SAP2000، ETABS، OpenSees) را با جزئیات کامل آموزش می‌دهد: چگونه پاسخ سازه را گام‌به‌گام در زمان با دقت بالا و بدون واگرایی عددی محاسبه کنیم.',
    introductionEn:
      'Recorded earthquake accelerograms are discrete numerical tables, and real structures respond nonlinearly under strong shaking where Duhamel’s integral fails. Chapter 5 (pp. 165–196) presents the time-stepping engines powering modern seismic software: piecewise-linear recurrence, Central Difference, Newmark’s family, stability/accuracy theory, and Newton–Raphson nonlinear iteration.',
    conceptualExplanationFa: [
      'بخش 5.1 (روش‌های گام‌زمانی — ص 165–167): به جای یافتن تابع پیوسته $u(t)$، محور زمان را به نقاط گسسته $t_i = i\\Delta t$ می‌شکنیم و با داشتن $(u_i, \\dot{u}_i, \\ddot{u}_i)$ در لحظه $t_i$، پاسخ در $t_{i+1} = t_i + \\Delta t$ را می‌یابیم. اگر محاسبه $u_{i+1}$ فقط از تعادل در زمان $t_i$ انجام شود، روش «صریح» (Explicit) است (سریع ولی مشروط به $\\Delta t$ کوچک)؛ و اگر تعادل در زمان $t_{i+1}$ برقرار شود، روش «ضمنی» (Implicit) است (مستلزم حل معادله جبری ولی بسیار پایدارتر).',
      'بخش 5.2 (روش درون‌یابی خطی تحریک — ص 167–171): برای سیستم «خطی» تحت بار گسسته (مثلاً شتاب‌نگاشت رقومی که بین نقاط خطی فرض می‌شود)، حل دقیق تحلیلی در هر بازه $[t_i, t_{i+1}]$ به دو رابطه بازگشتی بسیار سریع منجر می‌شود: $u_{i+1} = A u_i + B \\dot{u}_i + C p_i + D p_{i+1}$ و $\\dot{u}_{i+1} = A^\\prime u_i + B^\\prime \\dot{u}_i + C^\\prime p_i + D^\\prime p_{i+1}$. این روش برای سیستم‌های خطی بدون هیچ خطای پایداری و بهترین روش برای تولید طیف پاسخ خطی فصل ۶ است، اما برای سیستم‌های غیرخطی کاربرد ندارد.',
      'بخش 5.3 (روش تفاضل مرکزی — ص 171–174): با جایگزینی تقریب‌های تفاضل مرکزی $\\dot{u}_i = (u_{i+1} - u_{i-1})/(2\\Delta t)$ و $\\ddot{u}_i = (u_{i+1} - 2u_i + u_{i-1})/\\Delta t^2$ در معادله تعادل زمان $t_i$، مقدار $u_{i+1}$ به‌صورت مستقیم از $\\hat{k} u_{i+1} = \\hat{p}_i$ به دست می‌آید که $\\hat{k} = m/\\Delta t^2 + c/(2\\Delta t)$. برای شروع در $i=0$، مقدار مجازی $u_{-1} = u_0 - \\Delta t\\dot{u}_0 + \\frac{\\Delta t^2}{2}\\ddot{u}_0$ محاسبه می‌شود. این روش صریح بوده و «مشروط به پایداری» است: اگر $\\Delta t / T_n \\ge 1/\\pi \\approx 0.318$ باشد، پاسخ عددی منفجر (واگرا) می‌شود!',
      'بخش 5.4 (روش نیومارک — ص 174–180): ناتان نیومارک (۱۹۵۹) خانواده دوپارامتری $(\\gamma, \\beta)$ را معرفی کرد که دو حالت ویژه آن ستون فقرات مهندسی زلزله هستند: (۱) **روش شتاب متوسط ثابت** ($\\gamma = 1/2, \\beta = 1/4$) که شتاب را در طول گام ثابت و برابر میانگین $\\frac{1}{2}(\\ddot{u}_i + \\ddot{u}_{i+1})$ فرض می‌کند و **بی‌قیدوشرط پایدار** است؛ (۲) **روش شتاب خطی** ($\\gamma = 1/2, \\beta = 1/6$) که شتاب را خطی فرض می‌کند، دقت بالاتری دارد ولی مشروط به $\\Delta t / T_n \\le 0.551$ است. در فرم افزایشی، تنها در هر گام $\\Delta u_i = \\Delta \\hat{p}_i / \\hat{k}$ حل می‌شود.',
      'بخش ۵٫۵ (پایداری و خطای محاسباتی، ص ۱۸۰ تا ۱۸۳) · در ارتعاش آزاد خطی بدون میرایی، هر دو روش نیومارک با $\\gamma=1/2$ در محدودهٔ پایدار میرایی عددی ندارند، اما زمان رسیدن قله‌ها را جابه‌جا می‌کنند. در روش شتاب متوسط اگر $x=\\pi\\Delta t/T_n$ باشد، نسبت دورهٔ عددی به دورهٔ واقعی $\\bar T/T_n=x/\\arctan(x)$ است. با ۱۰ گام در هر دوره خطا حدود ۳٫۲۱ درصد است. با ۲۰ گام به ۰٫۸۲ درصد می‌رسد. برای کنترل دقت، گام را نصف کنید و کمیت مورد نظر را دوباره بسنجید.',
      'بخش 5.6 و 5.7 (سیستم‌های غیرخطی: تفاضل مرکزی و نیومارک با نیوتن–رافسون — ص 183–192): در روش تفاضل مرکزی، غیرخطی شدن $f_S(u_i)$ هیچ تکرار اضافه‌ای نمی‌خواهد زیرا $f_S(u_i)$ در لحظه معلوم $t_i$ ارزیابی می‌شود (به همین دلیل در تحلیل‌های انفجار و برخورد سریع محبوب است). اما در روش ضمنی نیومارک، سختی مماسی $k_T$ در طول گام عوض می‌شود؛ پس برای جلوگیری از انباشت خطای تعادل، در هر گام زمانی باید حلقه تکرار **نیوتن–رافسون** (یا نیوتن–رافسون اصلاح‌شده با نگهداشتن $k_T$ ابتدای گام) اجرا شود تا نیروی نامتعادل $\\Delta R$ به زیر تلرانس مجاز برسد.',
    ],
    conceptualExplanationEn: [
      'Sec. 5.1–5.2 (Time-Stepping & Piecewise-Linear Interpolation, pp. 165–171): Discretizing $t_i=i\\Delta t$ separates explicit (equilibrium at $t_i$) from implicit (equilibrium at $t_{i+1}$) schemes. Exact piecewise-linear recurrence is optimal for linear seismic spectra.',
      'Sec. 5.3–5.4 (Central Difference & Newmark’s Method, pp. 171–180): Explicit Central Difference requires $\\Delta t/T_n < 1/\\pi$; Newmark’s average acceleration ($\\gamma=1/2, \\beta=1/4$) is unconditionally stable while linear acceleration ($\\beta=1/6$) is accurate up to $\\Delta t/T_n \\le 0.551$.',
      'Sec. 5.5 (Stability and computational error, pp. 180–183). For undamped linear free vibration, average acceleration gives $\\bar T/T_n=x/\\arctan(x)$ with $x=\\pi\\Delta t/T_n$. The period error falls from 3.21% to 0.82% when refining from ten to twenty steps per period. Check convergence of the response quantity of interest.',
      'Sec. 5.6–5.7 (Nonlinear Central Difference & Newmark Newton–Raphson, pp. 183–192): Explicit Central Difference evaluates $f_S(u_i)$ directly without iteration, whereas implicit Newmark iterates via Newton–Raphson until residual unbalance $\\Delta R \\to 0$.',
    ],
    definitions: [
      {
        termFa: 'روش صریح (Explicit) در برابر ضمنی (Implicit)',
        termEn: 'Explicit vs. Implicit Integration',
        defFa: 'روش صریح از تعادل در زمان معلوم $t_i$ برای پیش‌بینی $u_{i+1}$ بهره می‌برد (پایداری مشروط)؛ روش ضمنی تعادل را در $t_{i+1}$ تحمیل می‌کند (پایداری گسترده یا بی‌قیدوشرط).',
        defEn: 'Explicit schemes use equilibrium at $t_i$ (conditionally stable); implicit schemes enforce equilibrium at $t_{i+1}$.',
      },
      {
        termFa: 'پایداری بی‌قیدوشرط (Unconditional Stability)',
        termEn: 'Unconditional Stability',
        defFa: 'در روش شتاب متوسط نیومارک برای نوسانگر خطی، بزرگ کردن گام زمانی به‌تنهایی باعث رشد نامحدود پاسخ آزاد نمی‌شود. خطای فاز را باید جداگانه سنجید.',
        defEn: 'Newmark average acceleration keeps the free response of a linear oscillator bounded for any step size. Phase accuracy needs a separate check.',
      },
      {
        termFa: 'کشیدگی دوره تناوب (Period Elongation)',
        termEn: 'Period Elongation',
        defFa: 'خطای فازی روش‌های عددی که باعث می‌شود زمان تناوب شبیه‌سازی‌شده بزرگ‌تر از $T_n$ واقعی شود.',
        defEn: 'Numerical phase error causing the computed oscillation period to exceed the true $T_n$.',
      },
      {
        termFa: 'تکرار نیوتن–رافسون و نیروی نامتعادل ($\\Delta R$)',
        termEn: 'Newton–Raphson Iteration & Residual Force ($\\Delta R$)',
        defFa: 'حلقه تصحیح در هر گام روش نیومارک غیرخطی که اختلاف نیروی داخلی واقعی و نیروی مؤثر را تا صفرشدن خطا اصلاح می‌کند.',
        defEn: 'Equilibrium-correction loop driving the residual between effective force and true nonlinear restoring force to zero.',
      },
    ],
    formulas: [
      {
        nameFa: 'روش تفاضل مرکزی و شرط پایداری آن (بخش 5.3)',
        nameEn: 'Central Difference Step & Stability Limit (Sec. 5.3)',
        latex: '\\hat{k} = \\frac{m}{\\Delta t^2} + \\frac{c}{2\\Delta t},\\qquad \\hat{p}_i = p_i - \\left(k - \\frac{2m}{\\Delta t^2}\\right)u_i - \\left(\\frac{m}{\\Delta t^2} - \\frac{c}{2\\Delta t}\\right)u_{i-1},\\qquad \\frac{\\Delta t}{T_n} < \\frac{1}{\\pi} \\approx 0.318',
        symbolsFa: '$u_{i+1} = \\hat{p}_i / \\hat{k}$ و مقدار شروع $u_{-1} = u_0 - \\Delta t\\dot{u}_0 + \\frac{\\Delta t^2}{2}\\ddot{u}_0$.',
        symbolsEn: '$u_{i+1}=\\hat{p}_i/\\hat{k}$ with startup $u_{-1} = u_0 - \\Delta t\\dot{u}_0 + (\\Delta t^2/2)\\ddot{u}_0$.',
      },
      {
        nameFa: 'روابط به‌روزرسانی نیومارک (بخش 5.4)',
        nameEn: 'Newmark Velocity & Displacement Equations (Sec. 5.4)',
        latex: '\\dot{u}_{i+1} = \\dot{u}_i + [(1-\\gamma)\\Delta t]\\ddot{u}_i + (\\gamma\\Delta t)\\ddot{u}_{i+1},\\qquad u_{i+1} = u_i + \\Delta t\\dot{u}_i + [(0.5-\\beta)\\Delta t^2]\\ddot{u}_i + (\\beta\\Delta t^2)\\ddot{u}_{i+1}',
        symbolsFa: 'شتاب متوسط ثابت: $\\gamma=1/2, \\beta=1/4$ (پایدار بی‌قیدوشرط)؛ شتاب خطی: $\\gamma=1/2, \\beta=1/6$ ($\\Delta t/T_n \\le 0.551$).',
        symbolsEn: 'Average accel: $\\gamma=1/2, \\beta=1/4$ (unconditionally stable); Linear accel: $\\gamma=1/2, \\beta=1/6$ ($\\Delta t/T_n \\le 0.551$).',
      },
      {
        nameFa: 'سختی مؤثر و حل گام‌به‌گام نیومارک خطی (بخش 5.4)',
        nameEn: 'Newmark Effective Stiffness & Linear Step (Sec. 5.4)',
        latex: '\\hat{k} = k + \\frac{\\gamma}{\\beta\\Delta t}c + \\frac{1}{\\beta\\Delta t^2}m,\\qquad \\Delta \\hat{p}_i = \\Delta p_i + \\left(\\frac{1}{\\beta\\Delta t}m + \\frac{\\gamma}{\\beta}c\\right)\\dot{u}_i + \\left(\\frac{1}{2\\beta}m + \\Delta t\\left(\\frac{\\gamma}{2\\beta}-1\\right)c\\right)\\ddot{u}_i',
        symbolsFa: 'در فرم افزایشی، $\\Delta u_i = \\Delta\\hat{p}_i / \\hat{k}$ و سپس $\\Delta\\dot{u}_i$ و $\\Delta\\ddot{u}_i$ به‌روزرسانی می‌شوند.',
        symbolsEn: 'Incremental displacement $\\Delta u_i = \\Delta\\hat{p}_i/\\hat{k}$ updates velocity and acceleration cleanly.',
      },
      {
        nameFa: 'گام تصحیح نیوتن–رافسون در نیومارک غیرخطی (بخش 5.7)',
        nameEn: 'Newton–Raphson Correction in Nonlinear Newmark (Sec. 5.7)',
        latex: '\\hat{k}_T^{(j)} = k_T^{(j)} + \\frac{\\gamma}{\\beta\\Delta t}c + \\frac{1}{\\beta\\Delta t^2}m,\\qquad \\delta u^{(j)} = \\frac{\\Delta R^{(j)}}{\\hat{k}_T^{(j)}}',
        symbolsFa: '$k_T^{(j)}$: سختی مماسی در تکرار $j$، $\\Delta R^{(j)}$: نیروی نامتعادل باقی‌مانده.',
        symbolsEn: '$k_T^{(j)}$: tangent stiffness at iteration $j$; $\\Delta R^{(j)}$: residual unbalance force.',
      },
    ],
    units: [
      {
        quantityFa: 'گام زمانی ($\\Delta t$) و نسبت بی‌بعد ($\\Delta t / T_n$)',
        quantityEn: 'Time Step ($\\Delta t$) & Ratio ($\\Delta t/T_n$)',
        siUnit: 's · بی‌بعد',
        noteFa: 'برای شروع، گام کوچک‌تر از بین یک‌دهم دوره و فاصلهٔ ثبت نمونه‌ها را انتخاب کنید. نتیجه را با نصف کردن گام کنترل کنید.',
        noteEn: 'Start with $\\Delta t=\\min(T_n/10,\\Delta t_{\\text{record}})$ and check convergence by halving the step.',
      },
    ],
    workedExample: {
      titleFa: 'اجرای دقیق یک گام روش نیومارک (شتاب متوسط) و کنترل تعادل دینامیکی',
      titleEn: 'Hand Execution of One Newmark Average-Acceleration Step & Equilibrium Check',
      givenFa:
        'سیستم SDOF با $m = 10\\;\\text{t}$، $k = 1000\\;\\text{kN/m}$ ($T_n = 0.6283\\;\\text{s}$) و $\\zeta = 0.05$ ($c = 10\\;\\text{kN}\\cdot\\text{s/m}$) از سکون ($u_0=0, \\dot{u}_0=0$) تحت باری با $p_0=0$ و $p_1 = 50\\;\\text{kN}$ در $t_1 = \\Delta t = 0.10\\;\\text{s}$ قرار می‌گیرد. با روش نیومارک شتاب متوسط ($\\gamma=1/2, \\beta=1/4$) مقادیر $u_1, \\dot{u}_1, \\ddot{u}_1$ را بیابید و تعادل را کنترل کنید.',
      givenEn:
        'An SDOF system ($m=10\\;\\text{t}$, $k=1000\\;\\text{kN/m}$, $c=10\\;\\text{kN}\\cdot\\text{s/m}$) starts from rest under $p_0=0, p_1=50\\;\\text{kN}$ with $\\Delta t=0.10\\;\\text{s}$. Compute $u_1, \\dot{u}_1, \\ddot{u}_1$ via Newmark average acceleration and check equilibrium.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه شتاب اولیه $\\ddot{u}_0$ و ثابت‌های نیومارک ($\\gamma=0.5, \\beta=0.25, \\Delta t=0.10$):',
          en: 'Step 1 — Initial acceleration and Newmark integration constants:',
          latex: '\\ddot u_0=0,\\quad a_1=\\frac{4m}{\\Delta t^2}+\\frac{2c}{\\Delta t},\\quad a_1=4000+200,\\quad \\hat k=k+a_1,\\quad \\hat k=5200\\;\\text{kN/m}',
        },
        {
          fa: 'گام ۲ — محاسبه تغییرمکان $u_1$ (با توجه به صفر بودن شرایط اولیه، $\\hat{p}_1 = p_1 = 50\\;\\text{kN}$):',
          en: 'Step 2 — Solve for displacement $u_1$:',
          latex: 'u_1=\\frac{50}{5200}\\;\\text{m},\\quad u_1\\approx9.615\\;\\text{mm}',
        },
        {
          fa: 'گام ۳ — به‌روزرسانی سرعت $\\dot{u}_1$ و شتاب $\\ddot{u}_1$:',
          en: 'Step 3 — Update velocity $\\dot{u}_1$ and acceleration $\\ddot{u}_1$:',
          latex: '\\dot u_1=\\frac{2u_1}{\\Delta t},\\quad \\dot u_1\\approx0.1923\\;\\text{m/s},\\quad \\ddot u_1=\\frac{4u_1}{\\Delta t^2},\\quad \\ddot u_1\\approx3.846\\;\\text{m/s}^2',
        },
        {
          fa: 'گام ۴ — کنترل دقیق تعادل دینامیکی در $t_1 = 0.10\\;\\text{s}$:',
          en: 'Step 4 — Verify exact dynamic equilibrium at $t_1$:',
          latex: 'F_I=m\\ddot u_1=4000u_1,\\quad F_D=c\\dot u_1=200u_1,\\quad F_S=ku_1=1000u_1,\\quad F_I+F_D+F_S=5200u_1,\\quad 5200u_1=50\\;\\text{kN}=p_1',
        },
      ],
      answerFa:
        'در $t_1 = 0.10\\;\\text{s}$ مقادیر $u_1 = 9.615\\;\\text{mm}$، $\\dot{u}_1 = 0.1923\\;\\text{m/s}$ و $\\ddot{u}_1 = 3.846\\;\\text{m/s}^2$ با خطای تعادل صفر به دست آمدند.',
      answerEn:
        'At $t_1=0.10\\;\\text{s}$: $u_1=9.615\\;\\text{mm}$, $\\dot{u}_1=0.1923\\;\\text{m/s}$, $\\ddot{u}_1=3.846\\;\\text{m/s}^2$ with exact equilibrium.',
    },
    diagramType: 'seis_design_spectrum',
    diagramCaptionFa: 'با دو برابر شدن تعداد گام‌ها، خطای دوره در این مثال تقریباً به یک‌چهارم می‌رسد. علامت مثبت نشان‌دهندهٔ بلندتر شدن دوره و علامت منفی نشان‌دهندهٔ کوتاه‌تر شدن آن است.',
    diagramCaptionEn: 'Doubling the step count from 10 to 20 or 20 to 40 roughly quarters the period error. Positive values mean elongation and negative values mean shortening.',
    commonMistakesFa: [
      'تصور اینکه چون روش شتاب متوسط نیومارک «بی‌قیدوشرط پایدار» است، می‌توان $\\Delta t = T_n/2$ گرفت؛ پاسخ منفجر نمی‌شود اما خطای کشیدگی دوره تناوب و تغییر قله‌ها فاجعه‌بار خواهد بود!',
      'فراموش‌کردن تکرار نیوتن–رافسون در تحلیل غیرخطی نیومارک (استفاده از سختی مماسی بدون اصلاح نیروی نامتعادل) که باعث انباشت خطای تعادل و انحراف تغییرمکان پسماند می‌شود.',
      'نادیده‌گرفتن شرط $\\Delta t < T_n/\\pi$ در روش تفاضل مرکزی.',
    ],
    commonMistakesEn: [
      'Confusing unconditional stability with unconditional accuracy (large $\\Delta t$ still corrupts period and peak values).',
      'Skipping Newton–Raphson iterations in nonlinear Newmark, causing unbalance drift.',
      'Violating $\\Delta t < T_n/\\pi$ in explicit Central Difference.',
    ],
    practicalNotesFa: [
      'در بخش درس، شتاب متوسط را انتخاب کنید و تعداد گام‌ها را از ۱۰ به ۲۰ برسانید. زمان قلهٔ سوم و خطای دوره را مقایسه کنید.',
      'در سیستم‌های چنددرجه آزادی (فصل ۱۶)، به دلیل وجود مودهای بالای بسیار صلب (دوره تناوب بسیار کوچک)، پایداری بی‌قیدوشرط نیومارک شتاب متوسط مزیت تعیین‌کننده‌ای نسبت به تفاضل مرکزی دارد.',
    ],
    practicalNotesEn: [
      'In the reading pane, select average acceleration and increase the step count from 10 to 20. Compare the third peak time and the period error.',
      'For MDOF structures with stiff high-frequency modes (Ch. 16), Newmark’s unconditional stability avoids tiny explicit time steps.',
    ],
    exercises: [
      {
        id: 'ch05_ex1',
        questionFa: 'برای یک سیستم SDOF با $T_n = 0.40\\;\\text{s}$، بیشینه گام زمانی مجاز برای پایداری در روش تفاضل مرکزی، روش شتاب خطی نیومارک و گام پیشنهادی برای دقت مهندسی چقدر است؟',
        questionEn: 'For $T_n=0.40\\;\\text{s}$, determine stability limits for Central Difference and Newmark linear acceleration, plus the accuracy-recommended $\\Delta t$.',
        solutionFa: 'تفاضل مرکزی: $\\Delta t < 0.40/\\pi = 0.127\\;\\text{s}$. شتاب خطی نیومارک: $\\Delta t \\le 0.551(0.40) = 0.220\\;\\text{s}$. توصیه دقت مهندسی: $\\Delta t \\le T_n/10 = 0.040\\;\\text{s}$ (عملاً $0.01$ یا $0.02\\;\\text{s}$).',
        solutionEn: 'Central Difference: $<0.127\\;\\text{s}$; Linear accel: $\\le 0.220\\;\\text{s}$; Accuracy target: $\\le 0.040\\;\\text{s}$.',
        solutionLatex: '\\Delta t_{\\text{CD}} < 0.127\\;\\text{s},\\quad \\Delta t_{\\text{LA}} \\le 0.220\\;\\text{s},\\quad \\Delta t_{\\text{acc}} \\le 0.040\\;\\text{s}',
      },
    ],
    summaryFa:
      'فصل ۵ روش‌های عددی حل معادلات حرکت را کامل می‌کند: درون‌یابی خطی برای تحلیل خطی سریع، تفاضل مرکزی صریح ($\\Delta t/T_n < 1/\\pi$) و خانواده ضمنی نیومارک ($\\beta=1/4$ پایدار بی‌قیدوشرط، $\\beta=1/6$ دقیق‌تر با $\\Delta t/T_n \\le 0.551$) همراه با تکرار نیوتن–رافسون برای سیستم‌های غیرخطی.',
    summaryEn:
      'Chapter 5 completes numerical time integration: piecewise-linear recurrence, explicit Central Difference, implicit Newmark average/linear acceleration, stability/period-elongation bounds, and nonlinear Newton–Raphson iteration.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 5, pp. 165–196. [منبع اصلی]',
    ],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: 'sdof_vibration',
    academicExt: {
      lastReviewedDate: '2026-12-04',
      standardDisclaimerFa: DISCLAIMER_FA,
      standardDisclaimerEn: DISCLAIMER_EN,
      interactiveSandboxType: 'dynamics_seismic_lab',
      interactiveSandboxDefaultTab: 'spectrum_newmark',
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: 'part1_sdof',
        chapterNumber: 5,
        pages: '165–196',
        phaseStatus: 'full_content',
        targetContentPhase: 3,
      },
      methodComparisonFa:
        'مقایسه ۳ روش کلیدی: (۱) درون‌یابی خطی: دقیق و سریع برای خطی، غیرقابل استفاده در غیرخطی؛ (۲) تفاضل مرکزی: بدون تکرار در غیرخطی ولی محدود به $\\Delta t < T_n/\\pi$؛ (۳) نیومارک شتاب متوسط: پایدار بی‌قیدوشرط و استاندارد طلایی مهندسی زلزله (نیازمند نیوتن–رافسون در غیرخطی).',
      methodComparisonEn:
        'Piecewise-linear (exact linear only) vs. Central Difference (iteration-free nonlinear, conditionally stable) vs. Newmark average acceleration (unconditionally stable gold standard with Newton–Raphson for nonlinear systems).',
      tieredExercises: [
        {
          id: 'ch05_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'کدام جفت پارامتر نیومارک پایداری بی‌قیدوشرط برای سیستم‌های خطی و صفر بودن میرایی عددی مصنوعی را هم‌زمان تضمین می‌کند؟',
          questionEn: 'Which Newmark parameter pair guarantees unconditional linear stability with zero artificial numerical damping?',
          optionsFa: [
            '$\\gamma = 1/2,\\; \\beta = 1/6$',
            '$\\gamma = 1/2,\\; \\beta = 1/4$',
            '$\\gamma = 0,\\; \\beta = 0$',
            '$\\gamma = 1/4,\\; \\beta = 1/2$',
          ],
          optionsEn: [
            '$\\gamma=1/2, \\beta=1/6$',
            '$\\gamma=1/2, \\beta=1/4$',
            '$\\gamma=0, \\beta=0$',
            '$\\gamma=1/4, \\beta=1/2$',
          ],
          correctIndex: 1,
          solutionFa: 'جفت $\\gamma = 1/2, \\beta = 1/4$ روش شتاب متوسط ثابت است که بدون میرایی عددی مصنوعی و به‌صورت بی‌قیدوشرط پایدار است.',
          solutionEn: '$\\gamma=1/2, \\beta=1/4$ (constant average acceleration) is unconditionally stable with zero numerical damping.',
        },
      ],
    },
  },

  // ============================================================================
  // CHAPTER 6 — Earthquake Response of Linear Systems
  // Covers Sec. 6.1–6.12 + Appendix 6 (pp. 197–256)
  // ============================================================================
  f7_ch06: {
    subtopicId: 'f7_ch06',
    facultyId: 'fac07',
    code: 'CE-716',
    titleFa: 'فصل ۶ چوپرا: پاسخ زلزله‌ای سیستم‌های خطی و طیف پاسخ/طرح (به‌همراه ضمیمه ۶)',
    titleEn: 'Chopra Ch. 6: Earthquake Response of Linear Systems & Design Spectra (+ Appendix 6)',
    prerequisitesFa: [
      'معادله حرکت زلزله‌ای ($\\ddot{u}+2\\zeta\\omega_n\\dot{u}+\\omega_n^2 u = -\\ddot{u}_g(t)$) از فصل ۱ و ۲',
      'کاغذ نمودار لگاریتمی چهارطرفه از ضمیمه ۳ و روش‌های عددی از فصل ۵',
    ],
    prerequisitesEn: [
      'Seismic SDOF EOM from Chapters 1–2',
      'Four-way logarithmic paper (Appendix 3) and numerical integration (Ch. 5)',
    ],
    learningObjectivesFa: [
      'شناخت مشخصات شتاب‌نگاشت زلزله (PGA, PGV, PGD)، رکورد مرجع السنترو ۱۹۴۰ و استقلال پاسخ $u(t)$ از مقادیر مجزای $m$ و $k$ به ازای $T_n$ و $\\zeta$ ثابت (بخش‌های 6.1 تا 6.4 و ضمیمه ۶).',
      'درک مفهوم طیف پاسخ، استخراج روابط سه‌گانه $D, V, A$ ($V = \\omega_n D, A = \\omega_n^2 D$) و محاسبه برش پایه و لنگر واژگونی از طیف (بخش‌های 6.5 تا 6.7).',
      'تحلیل سه ناحیه اصلی طیف پاسخ (حساس به شتاب، سرعت و تغییرمکان)، اثر میرایی در هر ناحیه و ساخت کامل طیف طرح الاستیک نیومارک–هال (بخش‌های 6.8 و 6.9).',
      'تشخیص دقیق تفاوت «طیف پاسخ» و «طیف طرح» و نیز تفاوت «شبه‌سرعت/شبه‌شتاب ($V, A$)» با «سرعت نسبی/شتاب کل واقعی ($\\dot{u}_o, \\ddot{u}_o^t$)» (بخش‌های 6.10 تا 6.12).',
    ],
    learningObjectivesEn: [
      'Characterize ground motions (PGA, PGV, PGD, El Centro 1940) and show that response depends only on $T_n$ and $\\zeta$ (Sec. 6.1–6.4 & Appendix 6).',
      'Formulate response spectra, tripartite $D\\text{–}V\\text{–}A$ relations, and peak base shear/moment extraction (Sec. 6.5–6.7).',
      'Interpret acceleration-, velocity-, and displacement-sensitive spectral regions and build Newmark–Hall elastic design spectra (Sec. 6.8–6.9).',
      'Distinguish response vs. design spectra and pseudo-quantities ($V, A$) vs. true velocity/total acceleration (Sec. 6.10–6.12).',
    ],
    introductionFa:
      '«طیف پاسخ زلزله» (Response Spectrum) بی‌تردید مهم‌ترین مفهوم مهندسی زلزله در قرن گذشته است که توسط بیو، هاوزنر و نیومارک شکل گرفت و در فصل ششم کتاب چوپرا (صفحات ۱۹۷ تا ۲۵۶) به شفاف‌ترین شکل ممکن ارائه شده است. به جای آنکه برای طراحی هر سازه، تاریخچه زمانی پیچیده‌ای را حل کنیم، طیف پاسخ بیشینه تغییرمکان و بیشینه نیروی تمام سازه‌های ممکن را در یک نمودار خلاصه می‌کند و از آن «طیف طرح الاستیک» آیین‌نامه‌ها ساخته می‌شود.',
    introductionEn:
      'The earthquake response spectrum is the single most influential concept in earthquake engineering. Chapter 6 (pp. 197–256) translates ground accelerograms into $D\\text{–}V\\text{–}A$ tripartite spectra, uncovers the acceleration-, velocity-, and displacement-sensitive bands, constructs Newmark–Hall elastic design spectra, and clarifies pseudo vs. true spectral quantities.',
    conceptualExplanationFa: [
      'بخش 6.1 تا 6.4 (تحریک زلزله، معادله حرکت و تاریخچه پاسخ — ص 197–207): با تقسیم معادله حرکت بر $m$ به $\\ddot{u} + 2\\zeta\\omega_n\\dot{u} + \\omega_n^2 u = -\\ddot{u}_g(t)$ می‌رسیم. این نتیجه حیاتی است: دو سازه کاملاً متفاوت (مثلاً یک مخزن آب و یک قاب فولادی) که زمان تناوب $T_n$ و میرایی $\\zeta$ یکسان دارند، تحت یک زلزله دقیقاً «تاریخچه تغییرمکان $u(t)$ یکسان» تجربه می‌کنند! اما نیروی استاتیکی معادل $f_S(t) = ku(t) = m\\omega_n^2 u(t) = m A(t)$ متناسب با جرم هر سازه است. همچنین با افزایش $T_n$ (نرم‌تر شدن سازه)، تغییرمکان بیشینه معمولاً افزایش و شتاب/نیروی پایه کاهش می‌یابد.',
      'بخش 6.5 و 6.6 (مفهوم طیف پاسخ و طیف‌های $D, V, A$ — ص 207–217): اگر برای یک شتاب‌نگاشت مشخص و یک $\\zeta$ ثابت، پاسخ تاریخچه زمانی مجموعه‌ای از نوسان‌گرها با دوره‌های $T_n$ مختلف را حل کنیم و بیشینه تغییرمکان $D \\equiv u_o(T_n, \\zeta)$ هر یک را رسم کنیم، «طیف پاسخ تغییرمکان» به دست می‌آید. سپس «شبه‌سرعت طیفی» $V = \\omega_n D = (2\\pi/T_n)D$ و «شبه‌شتاب طیفی» $A = \\omega_n^2 D = (2\\pi/T_n)^2 D$ تعریف می‌شوند. به دلیل این دو رابطه دقیق، هر سه طیف $D, V, A$ را می‌توان هم‌زمان روی یک کاغذ لگاریتمی چهارطرفه (ضمیمه ۳) نمایش داد!',
      'بخش 6.7 (استخراج بیشینه پاسخ سازه از طیف — ص 217–222): برای هر سازه SDOF با $T_n, \\zeta, W$، کافی است $A$ یا $D$ را از طیف بخوانیم؛ آنگاه بیشینه تغییرمکان $u_o = D = A/\\omega_n^2$، بیشینه برش پایه $V_{bo} = f_{So} = m A = (A/g) W$ و برای سازه یک‌طبقه با ارتفاع $h$، بیشینه لنگر واژگونی پایه $M_{bo} = h V_{bo}$ مستقیماً به دست می‌آید.',
      'بخش 6.8 (ویژگی‌های طیف پاسخ و سه ناحیه طیفی — ص 222–230): در مقیاس چهارطرفه، طیف پاسخ سه ناحیه فیزیکی کاملاً متمایز دارد: (۱) سازه‌های بسیار صلب ($T_n \\to 0$): جرم با زمین حرکت می‌کند پس $D \\to 0$ و $A \\to \\ddot{u}_{go}$ (PGA)؛ (۲) **ناحیه حساس به شتاب** ($T_b$ تا $T_c$): شتاب طیفی $A$ تقریباً ثابت و چند برابر PGA است؛ (۳) **ناحیه حساس به سرعت** ($T_c$ تا $T_d$): شبه‌سرعت $V$ تقریباً ثابت و $A \\propto 1/T_n$ است؛ (۴) **ناحیه حساس به تغییرمکان** ($T_d$ تا $T_f$): تغییرمکان $D$ نزدیک به بیشینه جابه‌جایی زمین $u_{go}$ (PGD) است. نکته مهم: میرایی در سه ناحیه میانی بیشترین اثر را دارد و در دو انتهای بسیار صلب ($T_n \\to 0$) و بسیار نرم ($T_n \\to \\infty$) تقریباً بی‌اثر است! همچنین رکوردهای نزدیک گسل با پالس سرعت بزرگ، ناحیه حساس به شتاب را به سمت دوره‌های بلندتر گسترش می‌دهند.',
      'بخش 6.9 (طیف طرح الاستیک نیومارک–هال — ص 230–239): طیف پاسخ یک زلزله منفرد بسیار دندانه‌دار است و برای طراحی سازه آینده (که نمی‌دانیم دقیقاً کدام زلزله رخ می‌دهد) مناسب نیست. نیومارک و هال بر مبنای تحلیل آماری مجموعه رکوردها، «طیف طرح هموار» (میانه ۵۰٪ و میانه + یک انحراف معیار ۸۴.۱٪) را با ضرب ضرایب بزرگنمایی $\\alpha_A, \\alpha_V, \\alpha_D$ (تابع $\\zeta$) در مقادیر اوج زمین $(\\ddot{u}_{go}, \\dot{u}_{go}, u_{go})$ تعریف کردند که از خطوط مستقیم روی کاغذ چهارطرفه تشکیل می‌شود.',
      'بخش 6.10 و 6.11 (مقایسه و تمایز طیف پاسخ با طیف طرح — ص 239–242): طیف پاسخ خاصیت یک «رکورد زلزله گذشته» است (دندانه‌دار)؛ در حالی که طیف طرح یک «مشخصات طراحی آینده» (هموار و مبتنی بر خطر لرزه‌ای سایت) است. در طیف پاسخ، اندکی تغییر $T_n$ می‌تواند پاسخ را به‌شدت تغییر دهد، اما طیف طرح تغییرات آرام و ایمنی دارد.',
      'بخش 6.12 (طیف سرعت و شتاب واقعی در برابر شبه‌سرعت و شبه‌شتاب — ص 242–245): یک دام امتحانی بسیار معروف: آیا $V = \\omega_n D$ دقیقاً برابر بیشینه سرعت نسبی $\\dot{u}_o$ است؟ خیر! در دوره‌های بسیار کوتاه ($T_n \\to 0$)، $\\dot{u}_o \\to 0$ و در دوره‌های بسیار بلند ($T_n \\to \\infty$)، $\\dot{u}_o \\to \\dot{u}_{go}$ در حالی که $V \\to 0$! همچنین شتاب کل واقعی برابر $\\ddot{u}^t(t) = -\\omega_n^2 u - 2\\zeta\\omega_n\\dot{u}$ است؛ برای $\\zeta=0$ دقیقاً $\\ddot{u}_o^t = A$ است، ولی در میرایی‌های زیاد (مثلاً $\\zeta = 20\\%$) به علت وجود نیروی میراگر، $\\ddot{u}_o^t$ در دوره‌های بلند به‌طور محسوسی از $A$ بزرگ‌تر می‌شود. با این حال برای محاسبه نیروی فنری ستون‌ها $f_{So} = m A$ همواره «دقیق» است!',
      'ضمیمه ۶ (رکورد زلزله السنترو ۱۹۴۰ — ص 246–251): رکورد مؤلفه N–S زلزله Imperial Valley (۱۸ مه ۱۹۴۰، ایستگاه El Centro) با بیشینه شتاب زمین حدود $\\ddot{u}_{go} \\approx 0.319g$ (در نسخه رقومی استاندارد ویرایش چهارم چوپرا)، بیشینه سرعت $\\dot{u}_{go} \\approx 36.1\\;\\text{cm/s}$ و بیشینه جابه‌جایی $u_{go} \\approx 21.3\\;\\text{cm}$ به‌عنوان رکورد مرجع آموزشی در سرتاسر کتاب چوپرا برای مقایسه طیف‌های خطی و غیرخطی به کار رفته است.',
    ],
    conceptualExplanationEn: [
      'Sec. 6.1–6.4 (Seismic Excitation & Time History, pp. 197–207): Dividing the EOM by $m$ proves $u(t)$ depends solely on $(T_n, \\zeta)$, while equivalent static force scales with mass ($f_S = m A$).',
      'Sec. 6.5–6.7 (Response Spectra & $D\\text{–}V\\text{–}A$ Extraction, pp. 207–222): Defining $V=\\omega_n D$ and $A=\\omega_n^2 D$ plots all three spectra simultaneously on four-way log paper and delivers peak base shear $V_{bo}=(A/g)W$.',
      'Sec. 6.8–6.9 (Spectral Regions & Newmark–Hall Elastic Design Spectrum, pp. 222–239): Spectra split into acceleration-, velocity-, and displacement-sensitive regions; smooth Newmark–Hall design spectra scale PGA, PGV, and PGD by damping-dependent factors $\\alpha_A, \\alpha_V, \\alpha_D$.',
      'Sec. 6.10–6.12 & Appendix 6 (Response vs. Design Spectra, True vs. Pseudo, El Centro 1940, pp. 239–251): Distinguishes jagged single-record spectra from smooth design spectra, clarifies why $V\\neq \\dot{u}_o$ and $A\\neq \\ddot{u}_o^t$ at high damping/long periods while $f_{So}=mA$ remains exact, and documents the 1940 El Centro benchmark record.',
    ],
    definitions: [
      {
        termFa: 'طیف تغییرمکان، شبه‌سرعت و شبه‌شتاب ($D, V, A$)',
        termEn: 'Deformation, Pseudo-Velocity & Pseudo-Acceleration Spectra ($D, V, A$)',
        defFa: '$D = u_o$ بیشینه جابه‌جایی نسبی، $V = \\omega_n D$ شبه‌سرعت و $A = \\omega_n^2 D$ شبه‌شتاب (تولیدکننده دقیق نیروی فنری $f_{So} = mA$).',
        defEn: '$D=u_o$, $V=\\omega_n D$, and $A=\\omega_n^2 D$ (giving exact elastic base shear $V_{bo}=mA$).',
      },
      {
        termFa: 'طیف طرح الاستیک نیومارک–هال',
        termEn: 'Newmark–Hall Elastic Design Spectrum',
        defFa: 'طیف هموار ساخته‌شده از ضرب ضرایب بزرگنمایی آماری $(\\alpha_A, \\alpha_V, \\alpha_D)$ در PGA, PGV, PGD برای طراحی لرزه‌ای.',
        defEn: 'Smooth piecewise-linear four-way log design spectrum built from $(\\alpha_A, \\alpha_V, \\alpha_D)$ times ground peaks.',
      },
      {
        termFa: 'دوره‌های گوشه ($T_c, T_d$)',
        termEn: 'Corner Periods ($T_c, T_d$)',
        defFa: '$T_c = 2\\pi V/A$ مرز بین ناحیه حساس به شتاب و ناحیه حساس به سرعت، و $T_d = 2\\pi D/V$ مرز بین ناحیه حساس به سرعت و تغییرمکان است.',
        defEn: '$T_c=2\\pi V/A$ separates acceleration- and velocity-sensitive bands; $T_d=2\\pi D/V$ separates velocity and displacement bands.',
      },
    ],
    formulas: [
      {
        nameFa: 'روابط دقیق سه‌گانه طیف پاسخ ($D, V, A$) (بخش 6.6)',
        nameEn: 'Exact Tripartite Spectral Relations (Sec. 6.6)',
        latex: 'V = \\omega_n D = \\frac{2\\pi}{T_n}D,\\qquad A = \\omega_n V = \\omega_n^2 D = \\left(\\frac{2\\pi}{T_n}\\right)^2 D',
        symbolsFa: '$D$ بر حسب $\\text{m}$، $V$ بر حسب $\\text{m/s}$، $A$ بر حسب $\\text{m/s}^2$ (یا مضربی از $g$).',
        symbolsEn: '$D$ in $\\text{m}$, $V$ in $\\text{m/s}$, $A$ in $\\text{m/s}^2$ or $g$.',
      },
      {
        nameFa: 'برش پایه و لنگر واژگونی از طیف پاسخ (بخش 6.7)',
        nameEn: 'Peak Base Shear & Overturning Moment (Sec. 6.7)',
        latex: 'V_{bo} = f_{So} = k\\,D = m\\,A = \\frac{A}{g}\\,W,\\qquad M_{bo} = h\\,V_{bo}',
        symbolsFa: '$W = mg$: وزن لرزه‌ای، $A/g$: ضریب برش پایه الاستیک، $h$: ارتفاع تراز جرم از پایه.',
        symbolsEn: '$W=mg$: seismic weight; $A/g$: elastic seismic coefficient; $h$: mass elevation.',
      },
      {
        nameFa: 'ضرایب بزرگنمایی طیف طرح نیومارک–هال میانه (۵۰٪) (بخش 6.9)',
        nameEn: 'Newmark–Hall Median (50%) Amplification Factors (Sec. 6.9)',
        latex: '\\alpha_A = 3.21 - 0.68\\ln(100\\zeta),\\qquad \\alpha_V = 2.31 - 0.41\\ln(100\\zeta),\\qquad \\alpha_D = 1.82 - 0.27\\ln(100\\zeta)',
        symbolsFa: 'معتبر برای $0 < \\zeta \\le 0.20$ (برای $\\zeta=5\\%$ مقادیر گرد شده: $\\alpha_A=2.12, \\alpha_V=1.65, \\alpha_D=1.39$).',
        symbolsEn: 'Valid for $0 < \\zeta \\le 0.20$ (at $\\zeta=5\\%$: $\\alpha_A=2.12, \\alpha_V=1.65, \\alpha_D=1.39$).',
      },
      {
        nameFa: 'شتاب کل واقعی در برابر شبه‌شتاب (بخش 6.12)',
        nameEn: 'True Total Acceleration vs. Pseudo-Acceleration (Sec. 6.12)',
        latex: '\\ddot{u}^t(t) = -\\omega_n^2 u(t) - 2\\zeta\\omega_n\\dot{u}(t) \\implies \\ddot{u}_o^t \\approx A\\;(\\text{for small } \\zeta,\\; \\text{exact at } \\zeta=0)',
        symbolsFa: 'برای $\\zeta = 0$ نیروی میرایی صفر است و $\\ddot{u}_o^t = A$ دقیق است؛ در $\\zeta$ بالا (مانند جداسازهای با میرایی ۲۰٪) $\\ddot{u}_o^t > A$.',
        symbolsEn: 'Exact equality holds at $\\zeta=0$; at high damping, damping force increases $\\ddot{u}_o^t$ above $A$.',
      },
    ],
    units: [
      {
        quantityFa: 'شبه‌شتاب طیفی ($A$)',
        quantityEn: 'Pseudo-Acceleration ($A$)',
        siUnit: 'm/s² یا g',
        noteFa: 'برای تبدیل $A$ بر حسب $g$ به تغییرمکان $D$ بر حسب متر، حتماً $A$ را در $9.81$ ضرب کرده و بر $\\omega_n^2$ تقسیم کنید.',
        noteEn: 'Multiply $A$ (in $g$) by $9.81\\;\\text{m/s}^2$ before computing $D = A/\\omega_n^2$.',
      },
    ],
    workedExample: {
      titleFa: 'ساخت طیف طرح نیومارک–هال (۵٪) و محاسبه برش پایه و لنگر واژگونی برج آب',
      titleEn: 'Newmark–Hall Elastic Design Spectrum & Water Tower Base Shear',
      givenFa:
        'برج مخزن آبی به وزن $W = 1471.5\\;\\text{kN}$ ($m = 150\\;\\text{t}$)، ارتفاع $h = 12.0\\;\\text{m}$، زمان تناوب $T_n = 0.80\\;\\text{s}$ و $\\zeta = 5\\%$ در ساختگاهی با $\\ddot{u}_{go} = 0.40g$، $\\dot{u}_{go} = 0.48\\;\\text{m/s}$ و $u_{go} = 0.36\\;\\text{m}$ طراحی می‌شود. با طیف میانه نیومارک–هال ($\\alpha_A=2.12, \\alpha_V=1.65, \\alpha_D=1.39$) مقادیر $T_c, T_d, D, A, V_{bo}, M_{bo}$ را بیابید.',
      givenEn:
        'Elevated tank ($W=1471.5\\;\\text{kN}$, $h=12\\;\\text{m}$, $T_n=0.80\\;\\text{s}$, $\\zeta=5\\%$) on a site with PGA=$0.40g$, PGV=$0.48\\;\\text{m/s}$, PGD=$0.36\\;\\text{m}$. Using median Newmark–Hall factors, compute $T_c, T_d, D, A, V_{bo}$, and $M_{bo}$.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه سطوح ثابت شتاب، سرعت و تغییرمکان و دوره‌های گوشه $T_c, T_d$:',
          en: 'Step 1 — Constant spectral plateaus and corner periods $T_c, T_d$:',
          latex: 'A_{\\text{const}} = 2.12(0.40g) = 8.319\\;\\text{m/s}^2,\\quad V_{\\text{const}} = 1.65(0.48) = 0.792\\;\\text{m/s},\\quad D_{\\text{const}} = 1.39(0.36) = 0.5004\\;\\text{m}',
        },
        {
          fa: 'گام ۲ — تعیین ناحیه طیفی سازه ($T_n = 0.80\\;\\text{s}$):',
          en: 'Step 2 — Locate $T_n=0.80\\;\\text{s}$ relative to corner periods:',
          latex: 'T_c = \\frac{2\\pi(0.792)}{8.319} = 0.598\\;\\text{s},\\quad T_d = \\frac{2\\pi(0.5004)}{0.792} = 3.97\\;\\text{s} \\implies T_c < T_n < T_d\\;(\\text{ناحیه حساس به سرعت})',
        },
        {
          fa: 'گام ۳ — استخراج $D$ و $A$ از $V = 0.792\\;\\text{m/s}$ با $\\omega_n = 2\\pi/0.80 = 7.854\\;\\text{rad/s}$:',
          en: 'Step 3 — Recover $D$ and $A$ from $V=0.792\\;\\text{m/s}$:',
          latex: 'D = \\frac{0.792}{7.854} = 0.1008\\;\\text{m} = 100.8\\;\\text{mm},\\qquad A = 7.854(0.792) = 6.220\\;\\text{m/s}^2 = 0.634g',
        },
        {
          fa: 'گام ۴ — محاسبه برش پایه الاستیک $V_{bo}$ و لنگر واژگونی $M_{bo}$:',
          en: 'Step 4 — Elastic base shear and overturning moment:',
          latex: 'V_{bo} = 0.634083 \\times 1471.5 \\approx 933.1\\;\\text{kN},\\qquad M_{bo} = 933.053 \\times 12.0 \\approx 11{,}197\\;\\text{kN}\\cdot\\text{m}',
        },
      ],
      answerFa:
        'برج در ناحیه حساس به سرعت قرار دارد ($T_c=0.60\\;\\text{s} < 0.80 < 3.97\\;\\text{s}$): بیشینه جابه‌جایی بام $100.8\\;\\text{mm}$، برش پایه الاستیک $933.1\\;\\text{kN}$ و لنگر واژگونی پایه $11{,}197\\;\\text{kN}\\cdot\\text{m}$ است.',
      answerEn:
        'Velocity-sensitive band: $D=100.8\\;\\text{mm}$, $A=0.634g$, $V_{bo}=933.1\\;\\text{kN}$, $M_{bo}=11{,}197\\;\\text{kN}\\cdot\\text{m}$.',
    },
    diagramType: 'seis_design_spectrum',
    diagramCaptionFa: 'طیف پاسخ سه‌گانه ($D\\text{–}V\\text{–}A$) و سه ناحیه حساس به شتاب، سرعت و تغییرمکان در برابر طیف طرح هموار نیومارک–هال.',
    diagramCaptionEn: 'Tripartite $D\\text{–}V\\text{–}A$ response spectrum regions versus smooth Newmark–Hall elastic design spectrum.',
    commonMistakesFa: [
      'فراموش‌کردن ضرب در $g=9.81\\;\\text{m/s}^2$ هنگام محاسبه تغییرمکان طیفی $D = A/\\omega_n^2$ از شتاب بی‌بعد $A/g$.',
      'یکی دانستن شبه‌سرعت $V$ با بیشینه سرعت نسبی واقعی $\\dot{u}_o$ در سازه‌های بسیار بلندمرتبه ($T_n$ خیلی بزرگ).',
      'انتظار کاهش چشمگیر برش پایه از طریق افزودن میرایی در سازه‌های فوق‌صلب ($T_n \\to 0$)؛ در سازه کاملاً صلب، $A = \\text{PGA}$ مستقل از میرایی است!',
    ],
    commonMistakesEn: [
      'Forgetting to multiply dimensionless $A/g$ by $9.81\\;\\text{m/s}^2$ when solving $D=A/\\omega_n^2$.',
      'Equating pseudo-velocity $V$ with true relative velocity $\\dot{u}_o$ at very long periods.',
      'Assuming damping reduces base shear for rigid structures ($T_n \\to 0$ always approaches PGA).',
    ],
    practicalNotesFa: [
      'طیف طرح استاندارد ۲۸۰۰ ایران و ASCE 7 نسخه ساده‌شده‌ای از همین طیف نیومارک–هال با فلات شتاب ثابت ($S_{DS}$) و شاخه نزولی $1/T$ ($S_{D1}/T$) هستند.',
      'در طراحی تجهیزات نصب‌شده روی بام (اجزای غیرسازه‌ای) که میرایی سازه بالاست، شتاب کل واقعی $\\ddot{u}_o^t$ می‌تواند از شبه‌شتاب $A$ بیشتر باشد.',
    ],
    practicalNotesEn: [
      'Modern code spectra (ASCE 7, Iranian Standard 2800) are streamlined adaptations of the Newmark–Hall acceleration and velocity plateaus.',
      'For heavily damped base-isolated buildings, peak floor acceleration $\\ddot{u}_o^t$ may exceed pseudo-acceleration $A$.',
    ],
    exercises: [
      {
        id: 'ch06_ex1',
        questionFa: 'ساختمانی با $T_n = 0.50\\;\\text{s}$ دارای شبه‌شتاب طیفی $A = 0.75g$ است. تغییرمکان طیفی $D$ (میلی‌متر) و شبه‌سرعت $V$ (متر بر ثانیه) را بیابید.',
        questionEn: 'For $T_n=0.50\\;\\text{s}$ and $A=0.75g$, compute spectral displacement $D$ (mm) and pseudo-velocity $V$ (m/s).',
        solutionFa: '$\\omega_n = 2\\pi/0.50 = 12.566\\;\\text{rad/s}$ و $A = 0.75\\times 9.81 = 7.358\\;\\text{m/s}^2$. پس $V = A/\\omega_n = 0.5855\\;\\text{m/s}$ و $D = A/\\omega_n^2 = 0.0466\\;\\text{m} = 46.6\\;\\text{mm}$.',
        solutionEn: '$\\omega_n=12.566\\;\\text{rad/s}$, $A=7.358\\;\\text{m/s}^2$, $V=0.5855\\;\\text{m/s}$, $D=46.6\\;\\text{mm}$.',
        solutionLatex: 'V = \\frac{7.3575}{4\\pi} = 0.5855\\;\\text{m/s},\\qquad D = \\frac{7.3575}{(4\\pi)^2} = 46.6\\;\\text{mm}',
      },
    ],
    summaryFa:
      'فصل ۶ قلب مهندسی زلزله خطی است: روابط سه‌گانه $V=\\omega_n D, A=\\omega_n^2 D$، برش پایه دقیق $V_{bo}=(A/g)W$، سه ناحیه طیفی شتاب/سرعت/تغییرمکان، طیف طرح هموار نیومارک–هال و تمایز دقیق کمیت‌های شبه‌طیفی و واقعی.',
    summaryEn:
      'Chapter 6 anchors linear earthquake engineering via tripartite $D\\text{–}V\\text{–}A$ spectra, exact base shear $V_{bo}=(A/g)W$, three spectral regions, Newmark–Hall design spectra, and pseudo vs. true quantities.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 6 & Appendix 6, pp. 197–256. [منبع اصلی]',
      'Newmark, N. M., & Hall, W. J. (1982). Earthquake Spectra and Design, EERI Monograph. [منبع کلاسیک تکمیلی]',
    ],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: 'equiv_static',
    academicExt: {
      lastReviewedDate: '2026-12-04',
      standardDisclaimerFa: DISCLAIMER_FA,
      standardDisclaimerEn: DISCLAIMER_EN,
      interactiveSandboxType: 'dynamics_seismic_lab',
      interactiveSandboxDefaultTab: 'spectrum_newmark',
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: 'part1_sdof',
        chapterNumber: 6,
        pages: '197–256',
        chapterAppendix: 'Appendix 6: El Centro, 1940 Ground Motion (pp. 246–251)',
        phaseStatus: 'full_content',
        targetContentPhase: 3,
      },
      tieredExercises: [
        {
          id: 'ch06_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'در یک سیستم SDOF بسیار صلب ($T_n \\to 0$) تحت هر شتاب‌نگاشت زلزله، مقادیر $D$ و $A$ به ترتیب به کدام مقادیر میل می‌کنند؟',
          questionEn: 'For an infinitely rigid SDOF system ($T_n \\to 0$), what limits do $D$ and $A$ approach?',
          optionsFa: [
            '$D \\to u_{go}$ و $A \\to 0$',
            '$D \\to 0$ و $A \\to \\ddot{u}_{go}$ (PGA)',
            '$D \\to 0$ و $A \\to 0$',
          ],
          optionsEn: [
            '$D \\to u_{go}$ and $A \\to 0$',
            '$D \\to 0$ and $A \\to \\text{PGA}$',
            '$D \\to 0$ and $A \\to 0$',
          ],
          correctIndex: 1,
          solutionFa: 'سازه کاملاً صلب بدون تغییرشکل نسبی ($D \\to 0$) همراه با زمین حرکت می‌کند؛ پس شتاب کل آن دقیقاً برابر شتاب زمین ($A \\to \\ddot{u}_{go}$) است.',
          solutionEn: 'A rigid structure moves rigidly with the ground ($D\\to 0$), experiencing peak acceleration equal to PGA.',
        },
      ],
    },
  },

  // ============================================================================
  // CHAPTER 7 — Earthquake Response of Inelastic Systems
  // Covers Sec. 7.1–7.13 (pp. 257–305)
  // ============================================================================
  f7_ch07: {
    subtopicId: 'f7_ch07',
    facultyId: 'fac07',
    code: 'CE-717',
    titleFa: 'فصل ۷ چوپرا: پاسخ زلزله‌ای سیستم‌های غیرخطی (شکل‌پذیری، $R_y$، انرژی و طیف غیرالاستیک)',
    titleEn: 'Chopra Ch. 7: Earthquake Response of Inelastic Systems (Ductility, $R_y$, Energy & Inelastic Spectra)',
    prerequisitesFa: [
      'طیف پاسخ و طیف طرح الاستیک نیومارک–هال از فصل ۶',
      'تحلیل گام‌زمانی غیرخطی نیومارک از فصل ۵ (بخش 5.7)',
      'رفتار چرخه‌ای فولاد و بتن از مقاومت مصالح',
    ],
    prerequisitesEn: [
      'Elastic response and Newmark–Hall design spectra (Ch. 6)',
      'Nonlinear Newmark time-stepping (Ch. 5)',
      'Basic steel/concrete yielding and hysteresis',
    ],
    learningObjectivesFa: [
      'مدل‌سازی رابطه نیرو–تغییرمکان غیرخطی با مدل الاستوپلاستیک ایده‌آل (EPP) و تعریف دقیق $\\bar{f}_y$، ضریب کاهش مقاومت تسلیم $R_y$ و ضریب شکل‌پذیری $\\mu$ (بخش‌های 7.1 و 7.2).',
      'نوشتن معادله حرکت بی‌بعد غیرخطی بر حسب $\\mu(t)$ و درک اثرات تسلیم (تغییرمکان ماندگار، کاهش نیرو و نسبت $u_m/u_o$ در دوره‌های کوتاه و بلند) (بخش‌های 7.3 و 7.4).',
      'ساخت و خوانش طیف پاسخ غیرالاستیک با شکل‌پذیری ثابت ($D_y, A_y$) و تبیین قوانین تساوی تغییرمکان و تساوی انرژی نیومارک–هال (بخش‌های 7.5 تا 7.8).',
      'تحلیل موازنه انرژی غیرخطی ($E_I = E_K + E_S + E_D + E_Y$) و عملکرد ادوات اتلاف انرژی تکمیلی (میراگرهای ویسکوز، ویسکوالاستیک و هیسترتیک) (بخش‌های 7.9 و 7.10).',
      'ساخت طیف طرح غیرالاستیک ($R_y\\text{–}\\mu\\text{–}T_n$) و اجرای هر سه کاربرد عملی: طراحی برای $\\mu$ مجاز، طراحی تغییرمکان‌محور و ارزیابی تقاضای شکل‌پذیری سازه موجود (بخش‌های 7.11 تا 7.13).',
    ],
    learningObjectivesEn: [
      'Idealize inelastic behavior via the elastoplastic (EPP) model and define $\\bar{f}_y$, yield-strength reduction $R_y$, and ductility $\\mu$ (Sec. 7.1–7.2).',
      'Formulate dimensionless inelastic motion in $\\mu(t)$ and interpret yielding effects across short vs. long periods (Sec. 7.3–7.4).',
      'Construct constant-ductility spectra ($D_y, A_y$) and explain equal-displacement / equal-energy regimes (Sec. 7.5–7.8).',
      'Evaluate inelastic energy balance and supplemental energy dissipation devices (Sec. 7.9–7.10).',
      'Build inelastic design spectra ($R_y\\text{–}\\mu\\text{–}T_n$) and solve strength-based, displacement-based, and assessment problems (Sec. 7.11–7.13).',
    ],
    introductionFa:
      'اگر ساختمانی را آن‌قدر قوی بسازیم که در زلزله شدید کاملاً الاستیک بماند، هزینه سازه نجومی و غیرقابل‌اجرا می‌شود. فلسفه مهندسی زلزله مدرن اجازه می‌دهد سازه به‌طور کنترل‌شده وارد محدوده «غیرالاستیک» (تسلیم شکل‌پذیر) شود تا انرژی زلزله را با حلقه‌های هیسترزیس مستهلک کند و بدون فروریزش جان ساکنان را حفظ نماید. فصل هفتم کتاب چوپرا (صفحات ۲۵۷ تا ۳۰۵) تئوری دقیق این رفتار را از مدل EPP تا طیف طرح غیرالاستیک و میراگرهای تکمیلی می‌سازد.',
    introductionEn:
      'Designing ordinary buildings to stay fully elastic under severe earthquakes is economically prohibitive. Modern seismic engineering relies on controlled ductile yielding to dissipate earthquake energy without collapse. Chapter 7 (pp. 257–305) develops elastoplastic dynamics, constant-ductility spectra, energy balance, supplemental dampers, and inelastic design spectra.',
    conceptualExplanationFa: [
      'بخش 7.1 و 7.2 (مدل EPP، $R_y$ و $\\mu$ — ص 258–266): چرخه واقعی سازه‌های فولادی و بتنی با مدل دوخطی الاستوپلاستیک ایده‌آل (EPP) با سختی اولیه $k$ و مقاومت تسلیم $f_y$ (و تغییرمکان تسلیم $u_y = f_y/k$) مدل می‌شود. اگر مقاومت لازم برای بقای الاستیک $f_o = mA$ باشد، دو پارامتر بنیادی تعریف می‌شوند: «ضریب کاهش مقاومت تسلیم» $R_y = f_o/f_y = u_o/u_y$ (و عکس آن مقاومت نرمال‌شده $\\bar{f}_y = 1/R_y$) و «ضریب شکل‌پذیری» $\\mu = u_m/u_y$ که $u_m$ بیشینه تغییرمکان غیرالاستیک است. هشدار حیاتی: $R_y$ در چوپرا تنها سهم شکل‌پذیری است، در حالی که ضریب رفتار آیین‌نامه‌ای $R = R_\\mu \\cdot \\Omega_0$ شامل اضافه‌مقاومت $\\Omega_0$ نیز هست!',
      'بخش 7.3 و 7.4 (معادله حرکت بی‌بعد و اثرات تسلیم — ص 266–274): با تعریف $\\mu(t) = u(t)/u_y$، معادله حرکت غیرخطی نشان می‌دهد که تقاضای شکل‌پذیری $\\mu$ تنها تابع $T_n$، $\\zeta$ و $R_y$ است. اثرات تسلیم به ناحیه طیفی وابسته است: (۱) نیرو هرگز از $f_y$ بیشتر نمی‌شود و پس از زلزله «تغییرمکان ماندگار» (Permanent Drift) بر جا می‌ماند؛ (۲) در سازه‌های میان‌دوره و بلنددوره، $u_m \\approx u_o$؛ اما در سازه‌های کوتاه‌دوره ($T_n < T_c$)، تغییرمکان غیرالاستیک $u_m$ به‌طور خطرناکی بسیار بزرگ‌تر از $u_o$ می‌شود ($u_m/u_o = \\mu/R_y > 1$)!',
      'بخش 7.5 تا 7.8 (طیف پاسخ با شکل‌پذیری ثابت و اثر میرایی — ص 274–281): با تکرار تحلیل غیرخطی (تنظیم $f_y$ تا رسیدن به $\\mu$ هدف)، «طیف پاسخ غیرالاستیک با شکل‌پذیری ثابت» شامل تغییرمکان تسلیم $D_y = u_y$ و شتاب تسلیم $A_y = f_y/m = \\omega_n^2 D_y$ ساخته می‌شود (پس $u_m = \\mu D_y$). این طیف نشان می‌دهد که با افزایش $\\mu$ (به‌ویژه $\\mu = 4$ یا $6$)، انرژی مستهلک‌شده هیسترتیک آن‌قدر بزرگ می‌شود که حساسیت پاسخ به میرایی ویسکوز $\\zeta$ به‌شدت کاهش می‌یابد (بخش 7.8).',
      'بخش 7.9 و 7.10 (موازنه انرژی و ادوات اتلاف انرژی تکمیلی — ص 281–289): با انتگرال‌گیری از معادله حرکت روی تغییرمکان $du$، کل انرژی ورودی زلزله به چهار بخش تقسیم می‌شود: $E_I = E_K + E_S + E_D + E_Y$ (جنبشی + کرنشی بازگشت‌پذیر + میرایی ویسکوز + اتلاف هیسترتیک تسلیم). برای کاهش آسیب سازه ($E_Y$)، ادوات اتلاف انرژی تکمیلی (بخش 7.10) افزوده می‌شوند: میراگرهای ویسکوز مایع (نیروی متناسب با سرعت، بدون افزایش سختی و خارج از فاز با نیروی فنر)، ویسکوالاستیک (افزایش هم‌زمان سختی و میرایی) و هیسترتیک/اصطکاکی (اتلاف انرژی مستقل از سرعت ولی افزایش سختی و نیروی ستون‌ها).',
      'بخش 7.11 تا 7.13 (طیف طرح غیرالاستیک و کاربردهای طراحی/ارزیابی — ص 289–303): چوپرا رابطه کلاسیک نیومارک–هال بین $R_y$، $\\mu$ و $T_n$ را تدوین می‌کند: (۱) سازه فوق‌صلب ($T_n < T_a$): $R_y = 1$ (هیچ کاهشی مجاز نیست، وگرنه $\\mu \\to \\infty$)؛ (۲) ناحیه حساس به شتاب ($T_b \\le T_n \\le T_{c^\\prime}$): قانون **تساوی انرژی** $R_y = \\sqrt{2\\mu - 1}$؛ (۳) نواحی حساس به سرعت و تغییرمکان ($T_n \\ge T_c$): قانون **تساوی تغییرمکان** $R_y = \\mu$. (همچنین روابط هموار کرافینکلر–ناسار و میراندا–برترو معرفی می‌شوند). این طیف سه مسئله اصلی مهندسی را حل می‌کند: یافتن $f_y$ لازم برای $\\mu$ مجاز، تعیین سختی/مقاومت برای تغییرمکان مجاز $u_m$، و ارزیابی $\\mu$ تحمیل‌شده به یک سازه موجود با $f_y$ معلوم.',
    ],
    conceptualExplanationEn: [
      'Sec. 7.1–7.2 (EPP Model, $R_y$, and $\\mu$, pp. 258–266): Elastoplastic idealization defines yield-strength reduction $R_y = f_o/f_y$ (pure ductility contribution, distinct from code $R = R_\\mu\\Omega_0$) and ductility factor $\\mu = u_m/u_y$.',
      'Sec. 7.3–7.8 (Yielding Effects, Constant-Ductility Spectra & Damping, pp. 266–281): Yielding caps force at $f_y$, creates permanent drift, amplifies $u_m > u_o$ at short periods, and reduces sensitivity to viscous damping $\\zeta$ at high $\\mu$.',
      'Sec. 7.9–7.10 (Energy Balance & Supplemental Dampers, pp. 281–289): Input energy splits into $E_I = E_K + E_S + E_D + E_Y$; fluid viscous, viscoelastic, and metallic/friction dampers absorb seismic energy to protect the main frame.',
      'Sec. 7.11–7.13 (Inelastic Design Spectrum & Applications, pp. 289–303): Newmark–Hall connects $R_y$ and $\\mu$ across $R_y=1$ (rigid), $R_y=\\sqrt{2\\mu-1}$ (equal energy), and $R_y=\\mu$ (equal displacement) for design and evaluation.',
    ],
    definitions: [
      {
        termFa: 'ضریب شکل‌پذیری تغییرمکان ($\\mu$)',
        termEn: 'Displacement Ductility Factor ($\\mu$)',
        defFa: 'نسبت بیشینه تغییرمکان کل غیرالاستیک به تغییرمکان تسلیم: $\\mu = u_m / u_y$.',
        defEn: 'Ratio of peak inelastic deformation to yield deformation: $\\mu = u_m/u_y$.',
      },
      {
        termFa: 'ضریب کاهش مقاومت تسلیم ($R_y$)',
        termEn: 'Yield-Strength Reduction Factor ($R_y$)',
        defFa: 'نسبت نیروی الاستیک به مقاومت تسلیم سازه: $R_y = f_o / f_y = A / A_y$ (فقط ناشی از شکل‌پذیری، بدون ضریب اضافه‌مقاومت $\\Omega_0$).',
        defEn: 'Ratio of elastic strength demand to actual yield strength: $R_y = f_o/f_y$.',
      },
      {
        termFa: 'قانون تساوی تغییرمکان و تساوی انرژی',
        termEn: 'Equal-Displacement & Equal-Energy Rules',
        defFa: 'در دوره‌های متوسط و بلند ($T_n \\ge T_c$) بیشینه تغییرمکان غیرالاستیک برابر الاستیک است ($u_m \\approx u_o \\implies R_y=\\mu$)؛ در ناحیه حساس به شتاب، برابری سطح زیر منحنی نیرو–تغییرمکان $R_y = \\sqrt{2\\mu-1}$ می‌دهد.',
        defEn: 'For $T_n \\ge T_c$, $u_m \\approx u_o$ ($R_y=\\mu$); in the acceleration-sensitive band, equal strain energy gives $R_y=\\sqrt{2\\mu-1}$.',
      },
    ],
    formulas: [
      {
        nameFa: 'تعریف شکل‌پذیری، ضریب کاهش $R_y$ و نسبت تغییرمکان $u_m/u_o$ (بخش 7.2)',
        nameEn: 'Ductility, Strength Reduction & Inelastic Displacement Ratio (Sec. 7.2)',
        latex: '\\mu = \\frac{u_m}{u_y},\\qquad R_y = \\frac{f_o}{f_y} = \\frac{u_o}{u_y} = \\frac{1}{\\bar{f}_y},\\qquad \\frac{u_m}{u_o} = \\frac{\\mu}{R_y}',
        symbolsFa: 'توجه کنید هرگاه $R_y < \\mu$ باشد (دوره‌های کوتاه)، آنگاه $u_m > u_o$ خواهد بود.',
        symbolsEn: 'Whenever $R_y < \\mu$ (short periods), inelastic displacement $u_m$ exceeds elastic $u_o$.',
      },
      {
        nameFa: 'رابطه $R_y\\text{–}\\mu\\text{–}T_n$ طیف طرح نیومارک–هال (بخش 7.11)',
        nameEn: 'Newmark–Hall $R_y\\text{–}\\mu\\text{–}T_n$ Relation (Sec. 7.11)',
        latex: 'R_y = \\begin{cases} 1, & T_n < T_a \\\\ \\sqrt{2\\mu - 1}, & T_b \\le T_n \\le T_{c^\\prime} \\\\ \\mu, & T_n \\ge T_c \\end{cases}',
        symbolsFa: 'در بازه‌های گذار ($T_a$ تا $T_b$ و $T_{c^\\prime}$ تا $T_c$) درون‌یابی خطی روی نمودار لگاریتمی انجام می‌شود.',
        symbolsEn: 'Transition branches ($T_a$–$T_b$ and $T_{c^\\prime}$–$T_c$) interpolate smoothly on the log spectrum.',
      },
      {
        nameFa: 'معادله موازنه انرژی سیستم غیرخطی (بخش 7.9)',
        nameEn: 'Inelastic Energy Balance Equation (Sec. 7.9)',
        latex: 'E_I(t) = E_K(t) + E_S(t) + E_D(t) + E_Y(t),\\qquad E_I = -\\int_0^t m\\ddot{u}_g\\,\\dot{u}\\,dt',
        symbolsFa: '$E_I$: انرژی ورودی زلزله، $E_K$: جنبشی، $E_S$: کرنشی الاستیک، $E_D$: میرایی ویسکوز، $E_Y$: اتلاف هیسترتیک تسلیم.',
        symbolsEn: '$E_I$: seismic input energy; $E_K, E_S, E_D, E_Y$: kinetic, recoverable strain, viscous, and yielding energies.',
      },
    ],
    units: [
      {
        quantityFa: 'ضریب شکل‌پذیری ($\\mu$) و ضریب کاهش ($R_y$)',
        quantityEn: 'Ductility ($\\mu$) & Reduction Factor ($R_y$)',
        siUnit: 'بی‌بعد ($\\ge 1$)',
        noteFa: 'مقدار $\\mu = 1$ و $R_y = 1$ بیانگر رفتار کاملاً الاستیک است.',
        noteEn: '$\\mu = 1$ and $R_y = 1$ correspond to purely linear elastic behavior.',
      },
    ],
    workedExample: {
      titleFa: 'طراحی غیرالاستیک سازه SDOF در دو ناحیه کوتاه‌دوره ($0.40\\;\\text{s}$) و بلنددوره ($1.00\\;\\text{s}$)',
      titleEn: 'Inelastic Design Comparison in Acceleration- vs. Velocity-Sensitive Regions',
      givenFa:
        'قاب یک‌طبقه‌ای با وزن $W = 1962\\;\\text{kN}$ ($m = 200\\;\\text{t}$) برای شکل‌پذیری مجاز $\\mu = 4.0$ تحت طیف نیومارک–هال با $T_c = 0.60\\;\\text{s}$ طراحی می‌شود. مقاومت تسلیم لازم $f_y$ و بیشینه تغییرمکان $u_m$ را برای دو حالت بیابید: (الف) سازه صلب‌تر با $T_n = 0.40\\;\\text{s}$ و $A = 0.80g$؛ (ب) سازه نرم‌تر با $T_n = 1.00\\;\\text{s}$ و $A = 0.50g$.',
      givenEn:
        'Design an SDOF frame ($W=1962\\;\\text{kN}$, $m=200\\;\\text{t}$) for $\\mu=4.0$ ($T_c=0.60\\;\\text{s}$) in (a) short-period ($T_n=0.40\\;\\text{s}$, $A=0.80g$) and (b) velocity-sensitive ($T_n=1.00\\;\\text{s}$, $A=0.50g$) regimes.',
      steps: [
        {
          fa: 'گام ۱ (حالت الف: $T_n = 0.40\\;\\text{s} < T_c$، قانون تساوی انرژی) — تقاضای الاستیک و ضریب $R_y$:',
          en: 'Step 1 (Case a: $T_n=0.40\\;\\text{s}$, Equal-Energy Rule):',
          latex: 'f_o = 200(7.848) = 1569.6\\;\\text{kN},\\quad u_o = \\frac{7.848}{(2\\pi/0.40)^2} = 31.81\\;\\text{mm},\\quad R_y = \\sqrt{2(4)-1} = 2.646',
        },
        {
          fa: 'گام ۲ (حالت الف) — مقاومت تسلیم لازم $f_y$ و تغییرمکان کل غیرالاستیک $u_m$:',
          en: 'Step 2 (Case a) — Yield strength and peak inelastic displacement:',
          latex: 'f_y = \\frac{1569.6}{2.646} = 593.2\\;\\text{kN},\\qquad u_m = \\frac{\\mu}{R_y}u_o = \\frac{4.0}{2.646}(31.81) = 48.09\\;\\text{mm}\\;(+51\\%\\text{ بیش از } u_o!)',
        },
        {
          fa: 'گام ۳ (حالت ب: $T_n = 1.00\\;\\text{s} > T_c$، قانون تساوی تغییرمکان) — $R_y = \\mu = 4.0$:',
          en: 'Step 3 (Case b: $T_n=1.00\\;\\text{s}$, Equal-Displacement Rule):',
          latex: 'f_o = 200(4.905) = 981.0\\;\\text{kN},\\quad f_y = \\frac{981.0}{4.0} = 245.3\\;\\text{kN},\\quad u_m = u_o = \\frac{4.905}{(2\\pi)^2} = 124.2\\;\\text{mm}',
        },
      ],
      answerFa:
        'در دوره کوتاه $0.40\\;\\text{s}$، کاهش مقاومت تنها با $R_y = 2.65$ ممکن است و تغییرمکان غیرالاستیک ($48.1\\;\\text{mm}$) بیش از ۵۰٪ بزرگ‌تر از تغییرمکان الاستیک است؛ اما در دوره $1.00\\;\\text{s}$، مقاومت ۴ برابر کاهش می‌یابد ($245.3\\;\\text{kN}$) بدون آنکه تغییرمکان از $u_o = 124.2\\;\\text{mm}$ بیشتر شود.',
      answerEn:
        'At $T_n=0.40\\;\\text{s}$: $f_y=593.2\\;\\text{kN}$ and $u_m=48.1\\;\\text{mm}$ ($1.51\\,u_o$). At $T_n=1.00\\;\\text{s}$: $f_y=245.3\\;\\text{kN}$ and $u_m=u_o=124.2\\;\\text{mm}$.',
    },
    diagramType: 'seis_ductility_pushover',
    diagramCaptionFa: 'منحنی دوخطی الاستوپلاستیک (EPP)، نسبت تغییرمکان غیرالاستیک $u_m/u_o$ و طیف طرح با شکل‌پذیری ثابت.',
    diagramCaptionEn: 'Elastoplastic (EPP) hysteresis, inelastic displacement ratio $u_m/u_o$, and constant-ductility design spectrum.',
    commonMistakesFa: [
      'به‌کاربردن قانون تساوی تغییرمکان ($u_m = u_o$) در سازه‌های کوتاه‌دوره ($T_n < T_c$)؛ این کار تغییرمکان و تقاضای شکل‌پذیری واقعی را به‌شدت دست‌کم می‌گیرد.',
      'یکی پنداشتن $R_y$ در چوپرا با ضریب رفتار $R$ آیین‌نامه ۲۸۰۰ یا ASCE 7 (در آیین‌نامه $R$ شامل اضافه‌مقاومت $\\Omega_0$ نیز هست).',
      'نادیده‌گرفتن افزایش نیروی ستون‌ها هنگام نصب میراگرهای هیسترتیک/اصطکاکی (هم‌فاز با تغییرمکان)، برخلاف میراگرهای ویسکوز مایع (هم‌فاز با سرعت و ۹۰ درجه خارج از فاز با نیروی فنر).',
    ],
    commonMistakesEn: [
      'Applying equal-displacement ($u_m=u_o$) to short-period structures ($T_n < T_c$).',
      'Equating Chopra’s $R_y$ directly to code $R$ (which includes overstrength $\\Omega_0$).',
      'Ignoring column force increases caused by displacement-dependent dampers compared to out-of-phase viscous dampers.',
    ],
    practicalNotesFa: [
      'در سازه‌های کوتاه‌دوره، اگر مقاومت تسلیم را خیلی پایین بگیرید ($R_y$ زیاد)، تقاضای شکل‌پذیری $\\mu = (R_y^2+1)/2$ به‌صورت «درجه دوم» منفجر می‌شود!',
      'میراگرهای ویسکوز مایع چون در لحظه بیشینه تغییرمکان ($\\dot{u}=0$) نیروی صفر دارند، دریفت را کاهش می‌دهند بدون آنکه نیروی محوری و برشی بیشینه ستون‌ها را در لحظه اوج افزایش دهند.',
    ],
    practicalNotesEn: [
      'In short-period systems, excessive strength reduction causes ductility demand $\\mu=(R_y^2+1)/2$ to explode quadratically.',
      'Pure fluid viscous dampers exert zero force at peak displacement ($\\dot{u}=0$), cutting drift without adding in-phase force to columns.',
    ],
    exercises: [
      {
        id: 'ch07_ex1',
        questionFa: 'ساختمانی در ناحیه حساس به شتاب ($R_y = \\sqrt{2\\mu-1}$) با ضریب کاهش $R_y = 3.0$ طراحی شده است. تقاضای شکل‌پذیری $\\mu$ و نسبت $u_m/u_o$ چقدر خواهد بود؟',
        questionEn: 'A short-period building ($R_y=\\sqrt{2\\mu-1}$) is designed with $R_y=3.0$. Find ductility demand $\\mu$ and displacement ratio $u_m/u_o$.',
        solutionFa: 'از $3.0 = \\sqrt{2\\mu-1}$ داریم $2\\mu-1 = 9 \\implies \\mu = 5.0$. بنابراین $u_m/u_o = 5.0/3.0 = 1.67$ (۶۷٪ بزرگ‌تر از تغییرمکان الاستیک!).',
        solutionEn: '$\\mu = (3^2+1)/2 = 5.0$, so $u_m/u_o = 5/3 = 1.67$.',
        solutionLatex: '\\mu = \\frac{R_y^2 + 1}{2} = \\frac{9+1}{2} = 5.0,\\qquad \\frac{u_m}{u_o} = \\frac{5.0}{3.0} = 1.67',
      },
    ],
    summaryFa:
      'فصل ۷ گذار از تحلیل خطی به مهندسی زلزله غیرخطی است: مدل EPP، تمایز $R_y$ و $\\mu$، قوانین تساوی انرژی ($R_y=\\sqrt{2\\mu-1}$) و تساوی تغییرمکان ($R_y=\\mu$)، موازنه انرژی، میراگرهای تکمیلی و کاربرد طیف طرح غیرالاستیک.',
    summaryEn:
      'Chapter 7 bridges linear theory to ductile seismic design: EPP idealization, $R_y\\text{–}\\mu\\text{–}T_n$ spectra, equal-energy vs. equal-displacement rules, inelastic energy balance, and supplemental dampers.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 7, pp. 257–305. [منبع اصلی]',
    ],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: 'ductility_torsion',
    academicExt: {
      lastReviewedDate: '2026-12-04',
      standardDisclaimerFa: DISCLAIMER_FA,
      standardDisclaimerEn: DISCLAIMER_EN,
      interactiveSandboxType: 'stability_nonlinear_lab',
      interactiveSandboxDefaultTab: 'nonlinear_pushover',
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: 'part1_sdof',
        chapterNumber: 7,
        pages: '257–305',
        phaseStatus: 'full_content',
        targetContentPhase: 3,
      },
      tieredExercises: [
        {
          id: 'ch07_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'کدام نوع میراگر تکمیلی نیروی خود را با اختلاف فاز $90^\\circ$ نسبت به تغییرمکان تولید می‌کند و بیشینه برش ستون‌ها را در لحظه بیشینه دریفت افزایش نمی‌دهد؟',
          questionEn: 'Which supplemental damper produces force $90^\\circ$ out of phase with displacement, avoiding force addition at peak drift?',
          optionsFa: [
            'میراگر اصطکاکی (Friction)',
            'میراگر تسلیم فلزی (Metallic Hysteretic)',
            'میراگر ویسکوز مایع خطی (Fluid Viscous)',
          ],
          optionsEn: [
            'Friction damper',
            'Metallic yielding damper',
            'Linear fluid viscous damper',
          ],
          correctIndex: 2,
          solutionFa: 'در میراگر ویسکوز مایع $f_D = c\\dot{u}$ است؛ در نقطه اوج تغییرمکان، سرعت $\\dot{u}=0$ بوده و نیروی میراگر صفر است.',
          solutionEn: 'Fluid viscous force $c\\dot{u}$ vanishes at peak displacement where velocity is zero.',
        },
      ],
    },
  },

  // ============================================================================
  // CHAPTER 8 — Generalized Single-Degree-of-Freedom Systems
  // Covers Sec. 8.1–8.6 + Appendix 8 (pp. 307–344)
  // ============================================================================
  f7_ch08: {
    subtopicId: 'f7_ch08',
    facultyId: 'fac07',
    code: 'CE-718',
    titleFa: 'فصل ۸ چوپرا: سیستم‌های تعمیم‌یافته یک درجه آزادی و روش ریلی (به‌همراه ضمیمه ۸)',
    titleEn: 'Chopra Ch. 8: Generalized SDOF Systems & Rayleigh’s Method (+ Appendix 8)',
    prerequisitesFa: [
      'معادله حرکت SDOF (فصل ۱)، ارتعاش آزاد (فصل ۲) و طیف پاسخ (فصل ۶)',
      'اصل کار مجازی از تحلیل سازه (`fac02`) و انتگرال‌گیری ساده روی طول تیر',
      'ممان اینرسی جرمی جسم صلب ($I_O$) از دینامیک پایه',
    ],
    prerequisitesEn: [
      'SDOF EOM (Ch. 1), free vibration (Ch. 2), and response spectra (Ch. 6)',
      'Principle of virtual work (`fac02`) and basic beam integration',
      'Rigid-body mass moment of inertia $I_O$',
    ],
    learningObjectivesFa: [
      'ایده‌آل‌سازی سازه‌های پیوسته و مجموعه‌های چندجزئی به یک سیستم SDOF تعمیم‌یافته با فرض تابع شکل $\\psi(x)$ و مختصات تعمیم‌یافته $z(t)$ (بخش 8.1).',
      'استخراج معادله حرکت مجموعه اجسام صلب متصل به فنر و میراگر با اصل کار مجازی و نیروهای اینرسی انتقالی و دورانی (بخش 8.2 و ضمیمه ۸).',
      'محاسبه جرم تعمیم‌یافته $\\tilde{m}$، سختی تعمیم‌یافته $\\tilde{k}$، ضریب تحریک $\\tilde{L}$، ضریب مشارکت $\\tilde{\\Gamma}$ و برش پایه زلزله در سازه‌های جرم-توزیع‌شده (برج، دودکش) و ساختمان‌های برشی چندطبقه (بخش‌های 8.3 و 8.4).',
      'محاسبه سریع بسامد طبیعی اول با «روش انرژی ریلی»، درک خاصیت کران بالا ($\\omega_{\\text{Rayleigh}} \\ge \\omega_{1,\\text{exact}}$) و انتخاب بهینه تابع شکل از خیز استاتیکی وزن خود سازه (بخش‌های 8.5 و 8.6).',
    ],
    learningObjectivesEn: [
      'Idealize continuous and multi-component structures as generalized SDOF systems via shape function $\\psi(x)$ (Sec. 8.1).',
      'Derive generalized equations for rigid-body assemblages using virtual work and rotational inertia (Sec. 8.2 & Appendix 8).',
      'Compute generalized mass $\\tilde{m}$, stiffness $\\tilde{k}$, earthquake factor $\\tilde{L}$, and seismic base shear for distributed-mass towers and multistory shear buildings (Sec. 8.3–8.4).',
      'Apply Rayleigh’s energy method, interpret its upper-bound property, and choose static-deflection shape functions for $<1\\%$ period accuracy (Sec. 8.5–8.6).',
    ],
    introductionFa:
      'بسیاری از سازه‌های واقعی مانند یک دودکش بتنی بلند، یک برج مخابراتی، یک پل پیوسته یا یک ساختمان ۵ طبقه دارای جرم توزیع‌شده یا چند درجه آزادی هستند؛ اما پیش از ورود به تحلیل ماتریسی سنگین بخش دوم (فصل ۹ تا ۱۸)، اگر شکل تغییرمکان سازه را با یک تابع شکل مناسب $\\psi(x)$ مقید کنیم، کل سازه به یک معادله SDOF واحد و فوق‌العاده دقیق تبدیل می‌شود! فصل هشتم کتاب چوپرا (صفحات ۳۰۷ تا ۳۴۴) این ابزار قدرتمند مهندسی و «روش ریلی» را آموزش می‌دهد.',
    introductionEn:
      'Chimneys, towers, bridges, and multistory buildings possess distributed mass or multiple stories, yet constraining their deformation to a single shape function $\\psi(x)$ reduces them to an accurate generalized SDOF system. Chapter 8 (pp. 307–344) bridges Part I to Part II through virtual work, generalized properties ($\\tilde{m}, \\tilde{k}, \\tilde{L}$), and Rayleigh’s energy method.',
    conceptualExplanationFa: [
      'بخش 8.1 (مفهوم SDOF تعمیم‌یافته — ص 307–309): اگر تغییرمکان تمام نقاط سازه را به شکل $u(x,t) = \\psi(x)\\,z(t)$ فرض کنیم — که $\\psi(x)$ تابع شکل هندسی معلوم (سازگار با تکیه‌گاه‌ها) و $z(t)$ تنها مجهول زمانی است — با اعمال اصل کار مجازی، معادله حرکت دقیقاً به شکل آشنای SDOF در می‌آید: $\\tilde{m}\\ddot{z} + \\tilde{c}\\dot{z} + \\tilde{k}z = \\tilde{p}(t)$ (و برای زلزله سمت راست برابر $-\\tilde{L}\\ddot{u}_g(t)$ است).',
      'بخش 8.2 و ضمیمه ۸ (مجموعه اجسام صلب و نیروهای اینرسی دورانی — ص 309–311 و 338–339): برای تیرهای صلب مفصلی یا سازه‌هایی که اجزای صلب آن‌ها هم حرکت انتقالی و هم دوران $\\theta(t)$ دارند، مطابق ضمیمه ۸ نیروی اینرسی جسم صلب شامل نیروی انتقالی $m\\ddot{u}_G$ در مرکز جرم و گشتاور اینرسی دورانی $I_O\\ddot{\\theta}$ است. با نوشتن کار مجازی $\\delta W_I + \\delta W_D + \\delta W_S = \\delta W_E$ در برابر تغییرمکان مجازی $\\delta z$، مقادیر $\\tilde{m}, \\tilde{c}, \\tilde{k}, \\tilde{p}$ به‌سادگی بدون نیاز به یافتن عکس‌العمل مفاصل داخلی به دست می‌آیند!',
      'بخش 8.3 (سیستم‌های با جرم و الاستیسیته توزیع‌شده — ص 311–323): برای یک برج یا تیر خمشی با جرم واحد طول $m(x)$ و سختی خمشی $EI(x)$، اصل کار مجازی انتگرال‌های کلاسیک $\\tilde{m} = \\int_0^L m(x)[\\psi(x)]^2 dx$، $\\tilde{k} = \\int_0^L EI(x)[\\psi^{\\prime\\prime}(x)]^2 dx$ و $\\tilde{L} = \\int_0^L m(x)\\psi(x)dx$ را تولید می‌کند. نکته حیاتی در تحریک زلزله: معادله $\\ddot{z} + 2\\zeta\\omega_n\\dot{z} + \\omega_n^2 z = -\\tilde{\\Gamma}\\ddot{u}_g(t)$ دارای «ضریب مشارکت» $\\tilde{\\Gamma} = \\tilde{L}/\\tilde{m}$ است؛ پس بیشینه جابه‌جایی بام برابر $z_o = \\tilde{\\Gamma} D$ و بیشینه برش پایه برابر $V_{bo} = (\\tilde{L}^2/\\tilde{m}) A = M^* A$ است که $M^*$ «جرم مؤثر» نام دارد (همیشه کمتر از جرم کل سازه!).',
      'بخش 8.4 (ساختمان برشی جرم‌متمرکز به‌عنوان SDOF تعمیم‌یافته — ص 323–330): در یک ساختمان $N$ طبقه با جرم طبقات $m_j$ و سختی طبقات $k_j$، با انتخاب یک بردار شکل فرضی $\\{\\psi_j\\}$ (مثلاً مثلثی خطی)، انتگرال‌ها به جمع‌های ساده تبدیل می‌شوند: $\\tilde{m} = \\sum m_j \\psi_j^2$، $\\tilde{k} = \\sum k_j (\\psi_j - \\psi_{j-1})^2$ و $\\tilde{L} = \\sum m_j \\psi_j$. این دقیقاً پایه فیزیکی فرمول توزیع مثلثی برش پایه در آیین‌نامه‌های لرزه‌ای (استاندارد ۲۸۰۰ و ASCE 7) است!',
      'بخش 8.5 (روش انرژی ریلی — ص 330–334): در ارتعاش آزاد هارمونیک نامیرا با شکل فرضی $\\psi(x)$، با برابر قرار دادن بیشینه انرژی جنبشی ($E_{K,\\max} = \\frac{1}{2}\\omega^2\\tilde{m}z_o^2$) و بیشینه انرژی کرنشی ($E_{S,\\max} = \\frac{1}{2}\\tilde{k}z_o^2$)، «خارج‌قسمت ریلی» به دست می‌آید: $\\omega^2 = \\tilde{k}/\\tilde{m}$. خاصیت بنیادی: چون تحمیل شکل فرضی $\\psi(x)$ معادل افزودن قیود داخلی به سازه و سفت‌تر کردن آن است، بسامد به‌دست‌آمده از روش ریلی **همواره کران بالا** است ($\\omega_{\\text{Rayleigh}} \\ge \\omega_{1,\\text{exact}}$) و تنها وقتی $\\psi(x)$ دقیقاً شکل مود اول واقعی باشد، تساوی برقرار می‌شود.',
      'بخش 8.6 (انتخاب تابع شکل مناسب — ص 334–338): تابع شکل باید شرایط مرزی هندسی (تغییرمکان و شیب تکیه‌گاه) را ارضا کند. بهترین و پرکاربردترین انتخاب مهندسی که دقتی بهتر از $0.5\\%$ می‌دهد، استفاده از **خیز استاتیکی سازه تحت وزن خودش** (که به‌صورت افقی در جهت ارتعاش اعمال شده باشد) است: در این حالت $E_{S,\\max} = \\frac{1}{2}\\int m(x)g\\,u_{\\text{st}}(x)\\,dx$ و فرمول سریع ریلی بدون نیاز به مشتق دوم به دست می‌آید: $\\omega_1^2 = g\\frac{\\sum m_j u_j}{\\sum m_j u_j^2}$ (همان فرمول معروف آیین‌نامه‌ها برای برآورد زمان تناوب اصلی!).',
    ],
    conceptualExplanationEn: [
      'Sec. 8.1–8.2 & Appendix 8 (Generalized SDOF & Rigid-Body Assemblages, pp. 307–311, 338–339): Constraining motion to $u(x,t)=\\psi(x)z(t)$ and applying virtual work with translational ($m\\ddot{u}_G$) and rotational ($I_O\\ddot{\\theta}$) inertia yields an exact SDOF equation in $z(t)$.',
      'Sec. 8.3–8.4 (Distributed-Mass Towers & Multistory Shear Buildings, pp. 311–330): Virtual work defines $\\tilde{m}, \\tilde{k}, \\tilde{L}$, participation factor $\\tilde{\\Gamma}=\\tilde{L}/\\tilde{m}$, and effective seismic mass $M^*=\\tilde{L}^2/\\tilde{m}$ for both continuous beams and discrete stories.',
      'Sec. 8.5–8.6 (Rayleigh’s Method & Shape Selection, pp. 330–338): Equating peak kinetic and strain energy yields Rayleigh’s upper-bound frequency $\\omega^2 = \\tilde{k}/\\tilde{m} \\ge \\omega_{1,\\text{exact}}^2$; using lateral static deflection under self-weight achieves $<0.5\\%$ error via $\\omega_1^2 = g(\\sum m_j u_j)/(\\sum m_j u_j^2)$.',
    ],
    definitions: [
      {
        termFa: 'جرم، سختی و ضریب تحریک تعمیم‌یافته ($\\tilde{m}, \\tilde{k}, \\tilde{L}$)',
        termEn: 'Generalized Mass, Stiffness & Excitation Factor ($\\tilde{m}, \\tilde{k}, \\tilde{L}$)',
        defFa: 'ضرایب معادل معادله حرکت SDOF که از انتگرال‌گیری (یا جمع) با وزن تابع شکل $\\psi(x)$ حاصل می‌شوند.',
        defEn: 'Equivalent SDOF properties weighted by assumed shape function $\\psi(x)$.',
      },
      {
        termFa: 'ضریب مشارکت ($\\tilde{\\Gamma}$) و جرم مؤثر ($M^*$)',
        termEn: 'Participation Factor ($\\tilde{\\Gamma}$) & Effective Mass ($M^*$)',
        defFa: '$\\tilde{\\Gamma} = \\tilde{L}/\\tilde{m}$ (رابطه جابه‌جایی بام با طیف $D$: $z_o = \\tilde{\\Gamma}D$) و $M^* = \\tilde{L}^2/\\tilde{m}$ (سهمی از جرم کل که در برش پایه $V_{bo} = M^*A$ مشارکت می‌کند).',
        defEn: '$\\tilde{\\Gamma}=\\tilde{L}/\\tilde{m}$ scales spectral displacement ($z_o=\\tilde{\\Gamma}D$), and $M^*=\\tilde{L}^2/\\tilde{m}$ gives base shear $V_{bo}=M^*A$.',
      },
      {
        termFa: 'خارج‌قسمت ریلی (Rayleigh’s Quotient)',
        termEn: 'Rayleigh’s Quotient',
        defFa: 'نسبت $\\omega^2 = \\tilde{k}/\\tilde{m}$ حاصل از برابری بیشینه انرژی کرنشی و جنبشی؛ همواره کران بالای بسامد طبیعی اول واقعی است.',
        defEn: 'Energy-based ratio $\\omega^2 = \\tilde{k}/\\tilde{m}$, always an upper bound to the true fundamental frequency.',
      },
    ],
    formulas: [
      {
        nameFa: 'خواص تعمیم‌یافته سازه خمشی پیوسته (بخش 8.3)',
        nameEn: 'Generalized Properties of a Continuous Flexural System (Sec. 8.3)',
        latex: '\\tilde{m} = \\int_0^L m(x)\\,[\\psi(x)]^2\\,dx,\\qquad \\tilde{k} = \\int_0^L EI(x)\\,[\\psi^{\\prime\\prime}(x)]^2\\,dx,\\qquad \\tilde{L} = \\int_0^L m(x)\\,\\psi(x)\\,dx',
        symbolsFa: '$\\psi(x)$: تابع شکل بدون‌بعد (معمولاً نرمال‌شده به $\\psi(L)=1$)، $\\psi^{\\prime\\prime}(x)$: انحنای تابع شکل.',
        symbolsEn: '$\\psi(x)$: assumed shape function (often normalized to $\\psi(L)=1$).',
      },
      {
        nameFa: 'خواص تعمیم‌یافته ساختمان برشی چندطبقه (بخش 8.4)',
        nameEn: 'Generalized Properties of a Multistory Shear Building (Sec. 8.4)',
        latex: '\\tilde{m} = \\sum_{j=1}^N m_j\\psi_j^2,\\qquad \\tilde{k} = \\sum_{j=1}^N k_j(\\psi_j - \\psi_{j-1})^2,\\qquad \\tilde{L} = \\sum_{j=1}^N m_j\\psi_j\\quad (\\psi_0=0)',
        symbolsFa: '$m_j$: جرم طبقه $j$، $k_j$: سختی جانبی طبقه $j$، $\\psi_j$: مؤلفه تابع شکل در طبقه $j$.',
        symbolsEn: '$m_j$: $j$-th story mass; $k_j$: story stiffness; $\\psi_j$: assumed story shape ordinate.',
      },
      {
        nameFa: 'جابه‌جایی بام و برش پایه زلزله در SDOF تعمیم‌یافته (بخش 8.3 و 8.4)',
        nameEn: 'Peak Roof Displacement & Seismic Base Shear (Sec. 8.3–8.4)',
        latex: '\\tilde{\\Gamma} = \\frac{\\tilde{L}}{\\tilde{m}},\\qquad z_o = \\tilde{\\Gamma}\\,D,\\qquad M^* = \\frac{\\tilde{L}^2}{\\tilde{m}},\\qquad V_{bo} = M^*\\,A',
        symbolsFa: '$D, A$: مقادیر طیف پاسخ فصل ۶ در دوره $T_1 = 2\\pi\\sqrt{\\tilde{m}/\\tilde{k}}$.',
        symbolsEn: '$D, A$: Ch. 6 spectral ordinates evaluated at $T_1 = 2\\pi\\sqrt{\\tilde{m}/\\tilde{k}}$.',
      },
      {
        nameFa: 'فرمول سریع ریلی با خیز استاتیکی وزن خود سازه (بخش 8.6)',
        nameEn: 'Static-Deflection Rayleigh Formula (Sec. 8.6)',
        latex: '\\omega_1^2 = \\frac{g\\sum_{j=1}^N W_j\\,u_j}{\\sum_{j=1}^N W_j\\,u_j^2} \\implies T_1 = 2\\pi\\sqrt{\\frac{\\sum W_j u_j^2}{g\\sum W_j u_j}}',
        symbolsFa: '$u_j$: تغییرمکان جانبی استاتیکی طبقه $j$ در اثر اعمال افقی وزن‌های $W_j$ (یا هر بار متناسب $f_j = \\alpha W_j$).',
        symbolsEn: '$u_j$: static lateral deflection under horizontal forces equal to story weights $W_j$.',
      },
    ],
    units: [
      {
        quantityFa: 'جرم تعمیم‌یافته ($\\tilde{m}$) و جرم مؤثر ($M^*$)',
        quantityEn: 'Generalized ($\\tilde{m}$) & Effective Mass ($M^*$)',
        siUnit: 't (یا kg) وقتی $\\psi$ بی‌بعد باشد',
        noteFa: 'وقتی $\\psi$ بی‌بعد باشد، $\\tilde{m}, \\tilde{L}, M^*$ همگی واحد جرم و $\\tilde{\\Gamma}$ بی‌بعد است (اما اگر $z = \\theta$ زاویه باشد، $\\tilde{m}$ واحد $t\\cdot m^2$ می‌گیرد).',
        noteEn: 'For dimensionless $\\psi$, $\\tilde{m}, \\tilde{L}, M^*$ share mass units; for angular $z=\\theta$, $\\tilde{m}$ has rotational inertia units.',
      },
    ],
    workedExample: {
      titleFa: 'تحلیل SDOF تعمیم‌یافته و روش ریلی برای یک دودکش بتنی طره‌ای ۳۰ متری',
      titleEn: 'Generalized SDOF & Rayleigh Analysis of a 30 m Cantilever Concrete Chimney',
      givenFa:
        'یک دودکش طره‌ای یکنواخت به ارتفاع $L = 30\\;\\text{m}$، جرم واحد طول $\\bar{m} = 4.0\\;\\text{t/m}$ (جرم کل $M = 120\\;\\text{t}$) و سختی خمشی $EI = 1.80\\times 10^7\\;\\text{kN}\\cdot\\text{m}^2$ داریم. با فرض تابع شکل $\\psi(x) = 1 - \\cos\\!\\left(\\frac{\\pi x}{2L}\\right)$، مقادیر $\\tilde{m}, \\tilde{k}, \\tilde{L}, \\tilde{\\Gamma}, M^*$ و بسامد ریلی $\\omega_1$ را بیابید و با مقدار دقیق مقایسه کنید.',
      givenEn:
        'A uniform cantilever chimney ($L=30\\;\\text{m}$, $\\bar{m}=4.0\\;\\text{t/m}$, $EI=1.80\\times 10^7\\;\\text{kN}\\cdot\\text{m}^2$) is modeled with $\\psi(x)=1-\\cos(\\pi x/2L)$. Compute $\\tilde{m}, \\tilde{k}, \\tilde{L}, \\tilde{\\Gamma}, M^*, \\omega_1$ and compare with the exact frequency.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه جرم تعمیم‌یافته $\\tilde{m}$ و ضریب تحریک $\\tilde{L}$:',
          en: 'Step 1 — Generalized mass $\\tilde{m}$ and earthquake factor $\\tilde{L}$:',
          latex: '\\tilde{m} = \\bar{m}L\\!\\left(\\frac{3}{2} - \\frac{4}{\\pi}\\right) = 120(0.2268) = 27.21\\;\\text{t},\\qquad \\tilde{L} = \\bar{m}L\\!\\left(1 - \\frac{2}{\\pi}\\right) = 120(0.3634) = 43.61\\;\\text{t}',
        },
        {
          fa: 'گام ۲ — محاسبه سختی تعمیم‌یافته $\\tilde{k}$ (با $\\psi^{\\prime\\prime} = (\\pi/2L)^2\\cos(\\pi x/2L)$):',
          en: 'Step 2 — Generalized flexural stiffness $\\tilde{k}$:',
          latex: '\\tilde{k} = \\frac{\\pi^4 EI}{32 L^3} = \\frac{97.409(1.80\\times 10^7)}{32(27{,}000)} = 2029.4\\;\\text{kN/m}',
        },
        {
          fa: 'گام ۳ — محاسبه ضریب مشارکت $\\tilde{\\Gamma}$، جرم مؤثر $M^*$ و بسامد ریلی $\\omega_1$:',
          en: 'Step 3 — Participation factor, effective mass, and Rayleigh frequency:',
          latex: '\\tilde{\\Gamma} = \\frac{43.61}{27.21} = 1.603,\\quad M^* = \\frac{43.61^2}{27.21} = 69.89\\;\\text{t}\\;(58.2\\%\\,M),\\quad \\omega_1 = \\sqrt{\\frac{2029.4}{27.21}} = 8.636\\;\\text{rad/s}',
        },
        {
          fa: 'گام ۴ — مقایسه با حل دقیق تیر طره‌ای ($\\omega_{1,\\text{exact}} = \\frac{3.516}{L^2}\\sqrt{EI/\\bar{m}}$):',
          en: 'Step 4 — Compare with exact Euler–Bernoulli frequency:',
          latex: '\\omega_{1,\\text{exact}} = \\frac{3.516}{30^2}\\sqrt{\\frac{1.80\\times 10^7}{4.0}} = 8.287\\;\\text{rad/s} \\implies \\text{خطای ریلی} = +4.2\\%\\;(\\text{کران بالا } \\checkmark)',
        },
      ],
      answerFa:
        'بسامد ریلی $8.636\\;\\text{rad/s}$ ($T_1 = 0.728\\;\\text{s}$) است که تنها $4.2\\%$ بالاتر از مقدار دقیق ($8.287\\;\\text{rad/s}$) است. در تحلیل لرزه‌ای، تغییرمکان رأس دودکش $1.60\\,D$ و برش پایه متناظر با $58.2\\%$ جرم کل ($69.9\\;\\text{t}$) است.',
      answerEn:
        'Rayleigh frequency $\\omega_1=8.636\\;\\text{rad/s}$ (+4.2% upper bound over exact $8.287\\;\\text{rad/s}$); tip drift $=1.60\\,D$, effective mass $=58.2\\%$ of total mass.',
    },
    diagramType: 'seis_sdof_resonance',
    diagramCaptionFa: 'تبدیل برج جرم‌توزیع‌شده و ساختمان چندطبقه به SDOF تعمیم‌یافته با تابع شکل $\\psi(x)$ و کران بالای ریلی.',
    diagramCaptionEn: 'Generalized SDOF reduction of distributed-mass chimneys and multistory frames via shape function $\\psi(x)$.',
    commonMistakesFa: [
      'ضرب‌نکردن طیف تغییرمکان $D$ در ضریب مشارکت $\\tilde{\\Gamma} = \\tilde{L}/\\tilde{m}$ برای یافتن جابه‌جایی بام؛ در دودکش و ساختمان چندطبقه، تغییرمکان بام معمولاً $1.2$ تا $1.6$ برابر $D$ است!',
      'استفاده از کل جرم $M$ به جای جرم مؤثر $M^* = \\tilde{L}^2/\\tilde{m}$ در محاسبه برش پایه مود اول.',
      'انتخاب تابع شکلی که شرایط مرزی هندسی تکیه‌گاه (مثلاً صفر بودن شیب در پای گیردار $\\psi^\\prime(0)=0$) را نقض کند؛ این کار کران بالای ریلی را بی‌اعتبار می‌کند.',
    ],
    commonMistakesEn: [
      'Omitting $\\tilde{\\Gamma} = \\tilde{L}/\\tilde{m}$ when computing roof drift ($z_o = \\tilde{\\Gamma}D$).',
      'Using total mass $M$ rather than effective mass $M^* = \\tilde{L}^2/\\tilde{m}$ for first-mode base shear.',
      'Choosing a trial shape $\\psi(x)$ that violates geometric support boundary conditions.',
    ],
    practicalNotesFa: [
      'فرمول ریلی مبتنی بر تغییرمکان استاتیکی $T_1 = 2\\pi\\sqrt{\\sum W_j u_j^2 / (g\\sum W_j u_j)}$ دقیقاً همان فرمولی است که مهندسان سازه برای راستی‌آزمایی زمان تناوب خروجی ETABS و SAP2000 استفاده می‌کنند.',
      'فصل ۸ دروازه مستقیم به بخش دوم (فصل ۹ تا ۱۸) است: هرگاه مودهای بالاتر (مود ۲، ۳، ...) در ساختمان‌های بلند یا نامنظم مهم شوند، دیگر یک تابع شکل کافی نیست و باید تحلیل MDOF کامل را اجرا کرد.',
    ],
    practicalNotesEn: [
      'The static-deflection Rayleigh formula is the standard hand-check engineers use to audit ETABS/SAP2000 fundamental periods.',
      'Chapter 8 leads directly into Part II (Ch. 9–18) whenever higher modes contribute significantly.',
    ],
    exercises: [
      {
        id: 'ch08_ex1',
        questionFa: 'یک ساختمان برشی ۲ طبقه با $m_1 = m_2 = 100\\;\\text{t}$ و $k_1 = k_2 = 20{,}000\\;\\text{kN/m}$ داریم. با فرض تابع شکل خطی $\\psi = [0.5,\\; 1.0]^T$، مقادیر $\\tilde{m}, \\tilde{k}, \\tilde{L}, M^*$ و بسامد ریلی $\\omega_1$ را بیابید.',
        questionEn: 'For a 2-story shear building ($m_1=m_2=100\\;\\text{t}$, $k_1=k_2=20{,}000\\;\\text{kN/m}$) with $\\psi=[0.5, 1.0]^T$, compute $\\tilde{m}, \\tilde{k}, \\tilde{L}, M^*$, and $\\omega_1$.',
        solutionFa: '$\\tilde{m} = 100(0.25 + 1.0) = 125\\;\\text{t}$، $\\tilde{k} = 20{,}000(0.5^2 + (1-0.5)^2) = 10{,}000\\;\\text{kN/m}$، $\\tilde{L} = 100(0.5+1.0) = 150\\;\\text{t}$، $M^* = 150^2/125 = 180\\;\\text{t}$ (۹۰٪ جرم کل) و $\\omega_1 = \\sqrt{10{,}000/125} = 8.944\\;\\text{rad/s}$ (مقدار دقیق $\\omega_1 = 0.618\\sqrt{k/m} = 8.740\\;\\text{rad/s}$، تنها $2.3\\%$ خطا!).',
        solutionEn: '$\\tilde{m}=125\\;\\text{t}$, $\\tilde{k}=10{,}000\\;\\text{kN/m}$, $\\tilde{L}=150\\;\\text{t}$, $M^*=180\\;\\text{t}$ (90% mass), $\\omega_1=8.944\\;\\text{rad/s}$ (+2.3% over exact $8.740$).',
        solutionLatex: '\\omega_1 = \\sqrt{\\frac{10{,}000}{125}} = 8.944\\;\\text{rad/s},\\qquad M^* = \\frac{150^2}{125} = 180\\;\\text{t}',
      },
    ],
    summaryFa:
      'فصل ۸ با ترکیب تابع شکل فرضی $\\psi(x)$، اصل کار مجازی و روش انرژی ریلی، سازه‌های پیوسته و چندطبقه را به SDOF تعمیم‌یافته می‌کاهد و ابزار سریع و دقیق تعیین زمان تناوب اصلی و برش پایه مود اول را فراهم می‌کند.',
    summaryEn:
      'Chapter 8 reduces continuous and multistory structures to generalized SDOF systems via virtual work and Rayleigh’s upper-bound energy quotient, completing Part I of Chopra.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 8 & Appendix 8, pp. 307–344. [منبع اصلی]',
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
        partId: 'part1_sdof',
        chapterNumber: 8,
        pages: '307–344',
        chapterAppendix: 'Appendix 8: Inertia Forces for Rigid Bodies (pp. 338–339)',
        phaseStatus: 'full_content',
        targetContentPhase: 3,
      },
      tieredExercises: [
        {
          id: 'ch08_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'چرا بسامد طبیعی به‌دست‌آمده از روش انرژی ریلی همواره بزرگ‌تر یا مساوی بسامد طبیعی دقیق اول است ($\\omega_{\\text{Rayleigh}} \\ge \\omega_{1,\\text{exact}}$)؟',
          questionEn: 'Why is Rayleigh’s frequency estimate always greater than or equal to the exact fundamental frequency?',
          optionsFa: [
            'زیرا میرایی در روش ریلی نادیده گرفته می‌شود',
            'زیرا تحمیل یک تابع شکل فرضی $\\psi(x)$ معادل افزودن قیود داخلی و سفت‌تر کردن سازه است',
            'زیرا جرم تعمیم‌یافته همواره صفر می‌شود',
          ],
          optionsEn: [
            'Because damping is omitted',
            'Because prescribing $\\psi(x)$ adds internal kinematic constraints that stiffen the structure',
            'Because generalized mass vanishes',
          ],
          correctIndex: 1,
          solutionFa: 'محدودکردن شکل تغییرمکان به یک تابع فرضی مانند اضافه کردن قیدهای نامرئی به سازه است؛ افزایش قید سختی را بیشتر و در نتیجه بسامد را بزرگ‌تر یا مساوی مقدار دقیق می‌کند.',
          solutionEn: 'Imposing a kinematic constraint raises effective stiffness, yielding an upper bound on $\\omega_1$.',
        },
      ],
    },
  },
};
