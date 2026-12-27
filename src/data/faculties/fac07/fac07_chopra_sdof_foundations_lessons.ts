/**
 * Phase 3 — Part I (First Half): Chapters 1–4 + Chapter Appendices 1 & 3
 * Source Reference: Anil K. Chopra, "Dynamics of Structures: Theory and Applications
 * to Earthquake Engineering", Fourth Edition (Prentice Hall, 2012), Part I (pp. 3–163).
 *
 * Canonical Owner: Faculty 7 (`fac07` / CE-700: Earthquake Engineering & Structural Dynamics)
 * All prose, explanations, examples, exercises, and walkthroughs are independently authored
 * in Persian and English for «دانشگاه عمران» with zero verbatim textbook reproduction.
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { CHOPRA_COURSE_ARCHITECTURE } from './chopra_tracking_matrix';

const DISCLAIMER_FA =
  'سرفصل این درس منطبق بر ویرایش چهارم کتاب دینامیک سازه‌های پروفسور آنیل کی. چوپرا (۲۰۱۲) و نگارش تمام درس‌نامه‌ها، مثال‌های عددی و تمرین‌ها به‌صورت مستقل برای «دانشگاه عمران» انجام شده است. برای طراحی اجرایی، انطباق با آخرین ویرایش آیین‌نامه‌های رسمی (استاندارد ۲۸۰۰، ASCE 7 و ...) الزامی است.';
const DISCLAIMER_EN =
  'Syllabus aligned with Anil K. Chopra, Dynamics of Structures (4th ed., 2012); all explanatory prose, numerical examples, and exercises are independently authored for Civil Engineering University. Always verify real projects against governing building codes.';

export const FAC07_CHOPRA_SDOF_FOUNDATIONS_LESSONS: Record<string, StandardUniversityLesson> = {
  // ============================================================================
  // CHAPTER 1 — Equations of Motion, Problem Statement, and Solution Methods
  // Covers Sec. 1.1–1.11 + Appendix 1 (pp. 3–38)
  // ============================================================================
  f7_ch01: {
    subtopicId: 'f7_ch01',
    facultyId: 'fac07',
    code: 'CE-711',
    titleFa: 'فصل ۱ چوپرا: معادله حرکت، تعریف مسئله، نیروی زلزله مؤثر و روش‌های حل (به‌همراه ضمیمه ۱)',
    titleEn: 'Chopra Ch. 1: Equations of Motion, Seismic Excitation & Solution Methods (+ Appendix 1)',
    prerequisitesFa: [
      'قانون دوم نیوتن ($F = ma$) و رسم نمودار جسم آزاد (FBD) از استاتیک و دینامیک پایه',
      'قانون هوک برای فنر خطی ($f_S = ku$) و روابط خمش تیر اویلر–برنولی ($EI$) از مقاومت مصالح',
      'مشتق اول و دوم تغییرمکان نسبت به زمان: سرعت ($\\dot{u}$) و شتاب ($\\ddot{u}$)',
    ],
    prerequisitesEn: [
      'Newton’s second law ($F = ma$) and free-body diagrams (FBD) from statics',
      'Linear spring stiffness ($f_S = ku$) and Euler–Bernoulli beam bending ($EI$)',
      'Time derivatives of displacement: velocity ($\\dot{u}$) and acceleration ($\\ddot{u}$)',
    ],
    learningObjectivesFa: [
      'درک چرایی تحلیل دینامیکی و تولد نیروی اینرسی: چرا نیروی پلهٔ ناگهانی در سازهٔ بی‌میرا دقیقاً ۲ برابر تغییرمکان استاتیکی ایجاد می‌کند (بخش 1.1 و مثال 1.8).',
      'تبدیل سازه‌های واقعی کتاب (مخزن آب هوایی مثال‌های ۲.۶ و ۲.۷، ساختمان صنعتی مثال ۱.۲ در دو جهت قاب خمشی و مهاربند کششی، و پل جعبه‌ای مثال ۱.۳) به مدل یک‌درجه‌آزاد SDOF با جرم، سختی و میرایی معادل (بخش‌های 1.1 تا 1.6).',
      'تشخیص دقیق رفتار نیرو–تغییرشکل خطی ($f_S = ku$) در برابر رفتار غیرخطی الاستوپلاستیک، باربرداری موازی شیب اولیه، تغییرمکان ماندگار $u_p$ و انرژی حلقه پسماند هیسترزیس (بخش 1.3).',
      'استخراج معادله حرکت تحت بار خارجی $p(t)$ و رکورد واقعی زلزلهٔ El Centro 1940 NS با اصل تعادل دینامیکی دالامبر ($f_I + f_D + f_S = p_{\\text{eff}}$)، بازیابی نیروهای داخلی اعضا با نیروی استاتیکی معادل $f_S = ku_o$ و مرز اصل برهم‌نهی (بخش‌های 1.5 تا 1.11 و ضمیمه ۱).',
    ],
    learningObjectivesEn: [
      'Explain why dynamic loading mobilizes inertia forces and why a sudden step load doubles static deflection in an undamped system (Sec. 1.1 & Ex. 1.8).',
      'Idealize canonical Chopra 4e structures (Elevated Water Tank Ex. 2.6–2.7, Industrial Building N–S Frame & E–W Braced Ex. 1.2, Box-Girder Bridge Ex. 1.3) into SDOF models (Sec. 1.1–1.6).',
      'Contrast linear elastic stiffness ($f_S = ku$) with elastoplastic yielding, parallel unloading, permanent set $u_p$, and hysteretic energy dissipation (Sec. 1.3).',
      'Derive equations of motion under external force and El Centro 1940 NS shaking via d’Alembert equilibrium, recover element forces via $f_S = ku_o$, and apply Appendix 1 stiffness coefficients (Sec. 1.5–1.11 & App. 1).',
    ],
    introductionFa:
      'در استاتیک فرض می‌کنیم نیروها به‌قدری آرام اعمال می‌شوند که جرم سازه شتاب نمی‌گیرد و تنها سختی اعضا در برابر بار می‌ایستد. اما هنگامی که بار در کسری از ثانیه تغییر کند — چه در اثر اعمال ناگهانی یک نیروی پله (مثال ۱.۸)، چه بر اثر شتاب‌نگاشت واقعی زلزلهٔ El Centro 1940 NS — جرم سازه به حرکت و شتاب می‌افتد و دو نیروی تازه وارد میدان می‌شوند: نیروی اینرسی ($f_I = m\\ddot{u}^t$) و نیروی میرایی ($f_D = c\\dot{u}$). در این فصل بازنویسی‌شده، درسنامهٔ دانشگاهی چوپرا (صفحات ۳ تا ۳۸ و ضمیمه‌های ۱ و ۶) به‌صورت زنده با آزمایشگاه عددی نیومارک ($\\beta=1/4, \\gamma=1/2$) یکپارچه شده است تا هر فرمول را هم‌زمان روی سازه‌های واقعی کتاب ببینید و لمس کنید.',
    introductionEn:
      'Static analysis neglects inertia by assuming loads vary slowly. Under sudden step loads (Ex. 1.8) or real earthquakes like El Centro 1940 NS, structural mass accelerates and mobilizes both inertia ($f_I = m\\ddot{u}^t$) and damping ($f_D = c\\dot{u}$). This rewritten Chapter 1 unifies Chopra’s 4th Edition textbook theory (pp. 3–38, Appendices 1 & 6) directly with our live Newmark ($\\beta=1/4, \\gamma=1/2$) Liquid Glass simulator.',
    conceptualExplanationFa: [
      'گام ۱ — چرا تحلیل دینامیکی و تولد نیروی اینرسی (بخش 1.1 و مثال 1.8): اگر نیروی ثابت $p_0$ به‌جای اعمال تدریجی استاتیکی، ناگهانی در $t=0$ به سازه بی‌میرا ($\\zeta=0$) وارد شود، پاسخ حول تغییرمکان استاتیکی $u_{\\text{st}} = p_0/k$ نوسان می‌کند: $u(t) = (p_0/k)(1 - \\cos\\omega_n t)$. در لحظه $t = T_n/2$ تغییرمکان دقیقاً به $2u_{\\text{st}}$ (دو برابر استاتیک!) می‌رسد. در آزمایشگاه بالا روی کارت E01 کلیک کنید تا این ضریب بزرگ‌نمایی ۲ برابری را زنده مشاهده کنید.',
      'گام ۲ — سازه‌های ساده و ایده‌آل‌سازی SDOF (بخش‌های 1.1 و 1.2): بسیاری از سازه‌های مهندسی دارای یک جرم غالب در یک تراز هستند؛ مانند برج مخزن آب بتنی نزدیک فرودگاه والدیویا شیلی (مثال‌های ۲.۶ و ۲.۷: وزن خالی $20.03\\;\\text{kips}$ با $T_n=0.50\\;\\text{s}$ و وزن پر $100.03\\;\\text{kips}$ با $T_n=1.12\\;\\text{s}$) یا ساختمان صنعتی یک‌طبقه مثال ۱.۲ که در جهت شمالی–جنوبی یک قاب خمشی ($k_{\\text{NS}} = 38.58\\;\\text{k/in}$) و در جهت شرقی–غربی یک قاب با مهاربند ضربدری کششی ($k_{\\text{EW}} = 119.6\\;\\text{k/in}$) است. وقتی موقعیت کل جرم با یک مختصات افقی مستقل $u(t)$ مشخص شود، سیستم یک‌درجه‌آزاد (SDOF) است.',
      'گام ۳ — رابطه نیرو–تغییرشکل، سختی الاستیک و حلقه پسماند (بخش 1.3): در محدوده خطی، نیروی بازگرداننده فنری متناسب با تغییرشکل است: $f_S = ku$. اما در زلزله‌های شدید، مصالح فولادی و بتنی وارد محدوده غیرخطی الاستوپلاستیک می‌شوند؛ پس از تسلیم در $(u_y, f_y)$، باربرداری همواره موازی شیب اولیه $k$ انجام می‌گیرد، تغییرمکان ماندگار $u_p$ در نیروی صفر بر جا می‌ماند و مساحت محصور در حلقه هیسترزیس برابر انرژی پلاستیک اتلاف‌شده $E_D$ است (در ویجت تعاملی پسماند بالا آزمایش کنید).',
      'گام ۴ — میرایی ویسکوز معادل (بخش 1.4): هیچ سازه واقعی تا ابد نوسان نمی‌کند؛ اصطکاک اتصالات، ریزترک‌های بتن و اجزای غیرسازه‌ای انرژی ارتعاش را تلف می‌کنند. کل این مکانیزم‌ها با یک میراگر ویسکوز خطی $f_D = c\\dot{u}$ مدل می‌شود. نیروی میرایی در عبور از مبدأ (بیشینه سرعت) حداکثر و در قله‌های تغییرمکان ($\\dot{u}=0$) دقیقاً صفر است. برخلاف $m$ و $k$، ضریب میرایی $c$ (یا نسبت میرایی $\\zeta = c/(2\\sqrt{km})$) را نمی‌توان از نقشه هندسی حساب کرد و باید از آزمایش ارتعاش آزاد (مانند مثال ۲.۶ با $\\zeta = 2.76\\%$) استخراج نمود.',
      'گام ۵ — قانون دوم نیوتن، اصل دالامبر و ترکیب فنرها (بخش‌های 1.5 و 1.6): از نمودار جسم آزاد جرم بام، قانون دوم نیوتن می‌دهد $p(t) - f_S - f_D = m\\ddot{u}$. با دیدگاه اصل دالامبر و افزودن نیروی اینرسی موهومی $f_I = m\\ddot{u}$ در خلاف جهت شتاب، در هر میلی‌ثانیه تعادل دقیق استاتیکی $f_I + f_D + f_S = p(t)$ برقرار است (در آزمایشگاه خطای این تعادل کمتر از $10^{-11}$ کنترل می‌شود). در بخش 1.6، اعضایی که تغییرمکان برابر دارند موازی ($k_{\\text{eq}} = \\sum k_i$) و اعضایی که نیروی واحد از آن‌ها می‌گذرد سری ($1/k_{\\text{eq}} = \\sum 1/k_i$) ترکیب می‌شوند.',
      'گام ۶ — تحریک زلزله و مفهوم طلایی نیروی زلزله مؤثر (بخش 1.7): هنگام زلزله هیچ نیروی خارجی به بام وارد نمی‌شود؛ بلکه زمین به اندازه $u_g(t)$ حرکت می‌کند. جابه‌جایی کل بام برابر $u^t(t) = u_g(t) + u(t)$ است که تنها جابه‌جایی نسبی $u(t)$ موجب خمش ستون‌ها و تولید $f_S = ku$ و $f_D = c\\dot{u}$ می‌شود، در حالی که نیروی اینرسی تابع شتاب کل است ($f_I = m\\ddot{u}^t = m\\ddot{u} + m\\ddot{u}_g$). بنابراین معادله حرکت می‌شود: $m\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t) = p_{\\text{eff}}(t)$. سازه روی زمین لرزان دقیقاً هم‌ارز همان سازه روی پایه ثابت تحت نیروی افقی $-m\\ddot{u}_g(t)$ است — به همین دلیل هرچه جرم سازه بیشتر باشد (مثل مخزن آب پر در برابر خالی)، نیروی زلزله مؤثر نیز بزرگ‌تر می‌شود.',
      'گام ۷ — بازیابی نیروهای داخلی اعضا و اصل برهم‌نهی (بخش‌های 1.8 و 1.9): پس از حل $u(t)$، در لحظه بحرانی پیک $t^*$ با بیشینه جابه‌جایی نسبی $u_o = \\max|u(t)|$، نیروی استاتیکی معادل $f_{S,\\max} = k u_o$ را به‌صورت استاتیکی به قاب اعمال می‌کنیم تا برش پایه و لنگر دو سر ستون‌ها به‌دست آیند (نیروی میرایی در محاسبه تنش اعضا وارد نمی‌شود). در سیستم‌های خطی، طبق اصل برهم‌نهی می‌توان نیروهای بار ثقلی استاتیکی را با نیروهای دینامیکی زلزله جمع جبری زد؛ اما در تحلیل غیرخطی اصل برهم‌نهی باطل است و بارهای ثقلی باید از $t=0$ در مدل حضور داشته باشند.',
      'گام ۸ — چهار خانواده روش‌های حل، نقشه راه بخش اول و ضمیمه ۱ (بخش‌های 1.10، 1.11 و ضمیمه ۱): معادله حرکت به ۴ روش حل می‌شود: (۱) حل کلاسیک ODE، (۲) انتگرال دوهامل، (۳) حوزه فرکانس (تبدیل فوریه)، و (۴) انتگرال‌گیری عددی گام‌به‌گام مانند روش شتاب متوسط ثابت نیومارک ($\\beta=1/4, \\gamma=1/2$) که موتور آزمایشگاه زنده ماست و برای شتاب‌نگاشت‌های واقعی (El Centro 1940 NS، جدول A6.1 پیوست ۶) و رفتار غیرخطی ضروری است. در ضمیمه ۱ نیز از معادله خمش اویلر–برنولی ضرایب سختی ستون دو سر گیردار ($12EI/h^3$)، ستون پای‌مفصل ($3EI/h^3$) و قاب یک‌دهانه با تیر انعطاف‌پذیر $k = \\frac{24EI_c}{h^3}\\frac{12\\rho+1}{12\\rho+4}$ استخراج می‌شود که در مثال ۱.۱ ($\\rho = 1/4$) مقدار دقیق $\\frac{96}{7}\\frac{EI_c}{h^3}$ را به دست می‌دهد.',
    ],
    conceptualExplanationEn: [
      'Step 1 — Why Dynamics & Inertia Forces (Sec. 1.1, Ex. 1.8): Applying a constant force $p_0$ suddenly to an undamped system produces $u(t) = (p_0/k)(1-\\cos\\omega_n t)$, doubling the static deflection at $t = T_n/2$. Click Episode E01 above to observe this 2× dynamic amplification live.',
      'Step 2 — Simple Structures & SDOF Idealization (Sec. 1.1–1.2): Elevated water tanks (Ex. 2.6 empty $T_n=0.50\\;\\text{s}$, Ex. 2.7 full $T_n=1.12\\;\\text{s}$) and one-story industrial buildings (Ex. 1.2 N–S moment frame vs. E–W tension-only braced frame) deform predominantly along a single lateral coordinate $u(t)$.',
      'Step 3 — Linear Stiffness & Elastoplastic Hysteresis (Sec. 1.3): Elastic systems obey $f_S = ku$, whereas severe earthquakes cause yielding beyond $(u_y, f_y)$, parallel unloading along slope $k$, permanent set $u_p$, and plastic energy dissipation $E_D$ (test interactively in the Hysteresis widget above).',
      'Step 4 — Equivalent Viscous Damping (Sec. 1.4): Real energy losses are condensed into $f_D = c\\dot{u}$, peaking at equilibrium crossing and vanishing at reversals; $\\zeta = c/(2\\sqrt{km})$ must be measured experimentally (Ex. 2.6: $\\zeta = 2.76\\%$).',
      'Step 5 — Newton’s Law, d’Alembert Equilibrium & Spring Combinations (Sec. 1.5–1.6): Adding inertia force $f_I = m\\ddot{u}$ yields instantaneous dynamic equilibrium $f_I + f_D + f_S = p(t)$ (verified below $10^{-11}$ in our lab). Parallel elements sum stiffness ($\\sum k_i$); series elements sum flexibility ($\\sum 1/k_i$).',
      'Step 6 — Earthquake Excitation & Effective Force (Sec. 1.7): Decomposing total displacement $u^t = u_g + u$ keeps $f_S$ and $f_D$ functions of relative drift $u$ while transferring base acceleration to the right-hand side as $p_{\\text{eff}}(t) = -m\\ddot{u}_g(t)$.',
      'Step 7 — Equivalent Static Force & Superposition Limits (Sec. 1.8–1.9): Applying $f_{S,\\max} = ku_o$ statically recovers peak column shear and moments. Superposing static gravity onto dynamic response holds strictly for linear elastic systems.',
      'Step 8 — Four Solution Families & Appendix 1 Flexural Stiffness (Sec. 1.10–1.11, App. 1): Classical ODEs, Duhamel’s integral, Fourier frequency domain, and numerical Newmark time-stepping anchor Part I. Appendix 1 derives $12EI/h^3$, $3EI/h^3$, and flexible-girder portal stiffness $k = \\frac{24EI_c}{h^3}\\frac{12\\rho+1}{12\\rho+4}$.',
    ],
    definitions: [
      {
        termFa: 'درجه آزادی (DOF) و مدل SDOF',
        termEn: 'Degree of Freedom (DOF) & SDOF Model',
        defFa: 'حداقل تعداد مختصات مستقل لازم برای تعیین دقیق موقعیت تمام جرم‌های سازه در هر لحظه $t$. در مخزن آب هوایی یا قاب یک‌طبقه با تیر صلب، جابه‌جایی افقی $u(t)$ تنها درجه آزادی غالب است.',
        defEn: 'Minimum independent displacement coordinates specifying all mass positions at time $t$; horizontal drift $u(t)$ defines a single-story SDOF model.',
      },
      {
        termFa: 'نیروی اینرسی دالامبر ($f_I$)',
        termEn: "d'Alembert Inertia Force ($f_I$)",
        defFa: 'نیروی موهومی $f_I = m\\ddot{u}^t$ در خلاف جهت شتاب کل جرم که قانون دوم نیوتن را در هر میلی‌ثانیه به تعادل استاتیکی لحظه‌ای $f_I + f_D + f_S = p(t)$ تبدیل می‌کند.',
        defEn: 'Fictitious force $f_I = m\\ddot{u}^t$ opposing total acceleration, recasting dynamic motion as instantaneous equilibrium $f_I + f_D + f_S = p(t)$.',
      },
      {
        termFa: 'نیروی زلزله مؤثر ($p_{\\text{eff}}$)',
        termEn: 'Effective Earthquake Force ($p_{\\text{eff}}$)',
        defFa: 'نیروی افقی معادل $-m\\ddot{u}_g(t)$ که اگر به جرم سازه روی تکیه‌گاه ثابت وارد شود، دقیقاً همان تغییرشکل نسبی $u(t)$ ناشی از زلزله را می‌سازد و مستقیماً با جرم سازه متناسب است.',
        defEn: 'Equivalent lateral force $-m\\ddot{u}_g(t)$ on a fixed-base structure reproducing exact seismic relative deformation $u(t)$, proportional to mass $m$.',
      },
      {
        termFa: 'جابه‌جایی نسبی ($u$) در برابر جابه‌جایی کل ($u^t$)',
        termEn: 'Relative ($u$) vs. Total Displacement ($u^t$)',
        defFa: 'اتحاد سینماتیکی $u^t(t) = u(t) + u_g(t)$ برقرار است؛ تنها تغییرشکل نسبی $u$ موجب خمش ستون‌ها، برش پایه و نیروی فنر می‌شود در حالی که شتاب کل $\\ddot{u}^t$ نیروی اینرسی را تولید می‌کند.',
        defEn: 'Kinematics obey $u^t = u + u_g$; only relative deformation $u$ induces member bending and shear, while total acceleration $\\ddot{u}^t$ governs inertia.',
      },
      {
        termFa: 'نیروی استاتیکی معادل ($f_S = ku$)',
        termEn: 'Equivalent Static Force ($f_S = ku$)',
        defFa: 'نیرویی که اعمال استاتیکی آن در لحظه پیک $t^*$ تمام نیروهای داخلی اعضا (برش و لنگر ستون‌ها) را تولید می‌کند. نیروی میرایی $f_D$ در این گام طراحی تنش لحاظ نمی‌شود.',
        defEn: 'Force $f_S = ku_o$ whose static application at peak instant $t^*$ yields exact column shears and moments without including damping force.',
      },
      {
        termFa: 'حلقه پسماند هیسترزیس و تغییرشکل ماندگار ($u_p$)',
        termEn: 'Hysteresis Loop & Permanent Set ($u_p$)',
        defFa: 'در رفتار غیرخطی الاستوپلاستیک، پس از عبور از حد تسلیم $(u_y, f_y)$ و باربرداری موازی شیب $k$، تغییرشکل دائمی $u_p$ باقی می‌ماند و سطح حلقه برابر انرژی پلاستیک اتلاف‌شده $E_D$ است.',
        defEn: 'In elastoplastic yielding beyond $(u_y, f_y)$, parallel unloading leaves permanent set $u_p$ and encloses dissipated plastic energy $E_D$.',
      },
    ],
    formulas: [
      {
        nameFa: 'معادله حرکت SDOF تحت نیروی خارجی (بخش 1.5)',
        nameEn: 'SDOF Equation of Motion — External Force (Sec. 1.5)',
        latex: 'm\\ddot{u} + c\\dot{u} + k\\,u = p(t) \\iff f_I + f_D + f_S = p(t)',
        symbolsFa: '$m$: جرم متمرکز، $c$: ضریب میرایی ویسکوز، $k$: سختی جانبی، $u(t)$: تغییرمکان، $p(t)$: نیروی دینامیکی خارجی.',
        symbolsEn: '$m$: lumped mass, $c$: viscous damping coefficient, $k$: lateral stiffness, $u(t)$: displacement, $p(t)$: external force.',
      },
      {
        nameFa: 'معادله حرکت SDOF تحت تحریک زلزله و نیروی مؤثر (بخش 1.7)',
        nameEn: 'SDOF Earthquake Equation & Effective Force (Sec. 1.7)',
        latex: 'm\\ddot{u} + c\\dot{u} + k\\,u = -m\\ddot{u}_g(t) = p_{\\text{eff}}(t), \\qquad u^t(t) = u(t) + u_g(t)',
        symbolsFa: '$u(t)$: جابه‌جایی نسبی، $u_g(t)$: جابه‌جایی زمین، $\\ddot{u}_g(t)$: شتاب‌نگاشت زلزله (مانند El Centro 1940 NS)، $p_{\\text{eff}}(t)$: نیروی زلزله مؤثر.',
        symbolsEn: '$u(t)$: relative drift, $u_g(t)$: ground displacement, $\\ddot{u}_g(t)$: ground acceleration (e.g., El Centro 1940 NS), $p_{\\text{eff}}$: effective force.',
      },
      {
        nameFa: 'پاسخ نیروی پله ناگهانی بی‌میرا و ضریب ۲ برابری (بخش 1.1 و مثال 1.8)',
        nameEn: 'Undamped Sudden Step-Force Response (Sec. 1.1 & Ex. 1.8)',
        latex: 'u(t) = \\frac{p_0}{k}\\,(1 - \\cos\\omega_n t) \\implies u_o = 2\\,\\frac{p_0}{k} \\;\\text{at}\\; t = \\frac{T_n}{2}',
        symbolsFa: '$p_0$: دامنه بار پله ناگهانی، $u_{\\text{st}} = p_0/k$: خیز استاتیکی، $\\omega_n = \\sqrt{k/m}$: بسامد طبیعی دایره‌ای.',
        symbolsEn: '$p_0$: sudden step load amplitude, $u_{\\text{st}} = p_0/k$: static deflection, $\\omega_n = \\sqrt{k/m}$: circular natural frequency.',
      },
      {
        nameFa: 'سختی معادل فنرهای موازی و سری (بخش 1.6)',
        nameEn: 'Parallel & Series Equivalent Stiffness (Sec. 1.6)',
        latex: 'k_{\\text{parallel}} = \\sum_{i=1}^{n} k_i, \\qquad \\frac{1}{k_{\\text{series}}} = \\sum_{i=1}^{n} \\frac{1}{k_i}',
        symbolsFa: 'در ترکیب موازی تغییرمکان اعضا برابر است (ستون‌های یک طبقه)؛ در ترکیب سری نیروی عبوری برابر است (خمش + برش دیوار یا پی + ستون).',
        symbolsEn: 'Parallel elements share equal displacement (story columns); series elements share equal force (flexure + shear or soil + column).',
      },
      {
        nameFa: 'ضرایب سختی جانبی ستون خمشی (ضمیمه ۱)',
        nameEn: 'Flexural Column Stiffness Coefficients (Appendix 1)',
        latex: 'k_{\\text{fixed-fixed}} = \\frac{12EI}{h^3}, \\qquad k_{\\text{pinned-fixed}} = \\frac{3EI}{h^3}',
        symbolsFa: '$E$: مدول الاستیسیته، $I$: ممان اینرسی مقطع حول محور خمش، $h$: ارتفاع آزاد ستون.',
        symbolsEn: '$E$: elastic modulus, $I$: second moment of area, $h$: clear column height.',
      },
      {
        nameFa: 'سختی جانبی قاب یک‌دهانه با تیر انعطاف‌پذیر (مثال 1.1 و ضمیمه ۱)',
        nameEn: 'One-Bay Portal Frame Stiffness with Flexible Girder (Ex. 1.1 & App. 1)',
        latex: 'k = \\frac{24EI_c}{h^3}\\,\\frac{12\\rho + 1}{12\\rho + 4}, \\qquad \\rho = \\frac{I_b / L}{2\\,I_c / h}',
        symbolsFa: '$\\rho$: نسبت سختی تیر به مجموع دو ستون؛ برای مثال ۱.۱ ($L=2h, I_b=I_c \\Rightarrow \\rho=1/4$) سختی دقیقاً برابر $\\frac{96}{7}\\frac{EI_c}{h^3}$ است.',
        symbolsEn: '$\\rho$: beam-to-column stiffness ratio; for Chopra Ex. 1.1 ($L=2h, I_b=I_c \\Rightarrow \\rho=1/4$), $k = \\frac{96}{7}\\frac{EI_c}{h^3}$.',
      },
    ],
    units: [
      {
        quantityFa: 'جرم ($m$) در برابر وزن ($w$) — سیستم SI و US',
        quantityEn: 'Mass ($m$) vs. Weight ($w$) — SI & US Customary',
        siUnit: 't (Mg) یا k·s²/in',
        noteFa: 'در SI داریم $m = W/g$ با $g = 9.81\\;\\text{m/s}^2$ ($1\\;\\text{t} = 1\\;\\text{Mg}$ سازگار با $\\text{kN}$ و $\\text{m}$). در مثال‌های US کتاب چوپرا $g = 386\\;\\text{in/s}^2$ بوده و یکای جرم $\\text{kip}\\cdot\\text{s}^2/\\text{in}$ است (در آزمایشگاه می‌توانید بین US و SI جابه‌جا شوید).',
        noteEn: 'In SI, $m=W/g$ ($g=9.81\\;\\text{m/s}^2$) pairs tonnes with $\\text{kN}$ and $\\text{m}$. Chopra’s US examples use $g=386\\;\\text{in/s}^2$ and $\\text{kip}\\cdot\\text{s}^2/\\text{in}$ (toggle US/SI live in the lab above).',
      },
      {
        quantityFa: 'سختی جانبی ($k$)',
        quantityEn: 'Lateral Stiffness ($k$)',
        siUnit: 'kN/m (یا k/in در US)',
        noteFa: 'ضریب تبدیل مستقیم بین واحدهای آزمایشگاه: $1\\;\\text{kip/in} \\approx 1.7513\\;\\text{kN/cm} = 175.13\\;\\text{kN/m}$.',
        noteEn: 'Direct conversion used in our lab: $1\\;\\text{kip/in} \\approx 1.7513\\;\\text{kN/cm} = 175.13\\;\\text{kN/m}$.',
      },
      {
        quantityFa: 'ضریب میرایی ویسکوز ($c$) و نسبت میرایی ($\\zeta$)',
        quantityEn: 'Viscous Damping ($c$) & Damping Ratio ($\\zeta$)',
        siUnit: 'kN·s/m و بی‌بعد (%)',
        noteFa: 'نسبت میرایی $\\zeta = c / (2\\sqrt{km})$ کمیتی بی‌بعد و مستقل از سیستم یکاهاست (مثلاً ۲.۷۶٪ برای مخزن خالی و ۱.۲۳٪ برای مخزن پر).',
        noteEn: 'Damping ratio $\\zeta = c/(2\\sqrt{km})$ is dimensionless and unit-invariant (e.g., 2.76% empty tank vs. 1.23% full tank).',
      },
    ],
    workedExample: {
      titleFa: 'مدل‌سازی SDOF قاب یک‌طبقه با تیر صلب و انعطاف‌پذیر (الهام از مثال ۱.۱ چوپرا)',
      titleEn: 'SDOF Idealization & Stiffness of a One-Story Frame (Chopra Ex. 1.1)',
      givenFa:
        'یک قاب خمشی یک‌طبقه فولادی به ارتفاع $h = 4.0\\;\\text{m}$ و دهانه $L = 8.0\\;\\text{m}$ ($L = 2h$) دارای دو ستون پای‌گیردار یکسان با $I_c = 4.0\\times 10^{-5}\\;\\text{m}^4$ و $E = 200\\;\\text{GPa} = 2.0\\times 10^8\\;\\text{kN/m}^2$ است. وزن کل سقف $W = 490.5\\;\\text{kN}$ است. (الف) جرم معادل $m$ و سختی جانبی قاب با فرض تیر صلب را بیابید. (ب) اگر $I_b = I_c$ (شرایط دقیق مثال ۱.۱ چوپرا، $\\rho = 1/4$) باشد، سختی واقعی قاب و درصد کاهش سختی را محاسبه کنید.',
      givenEn:
        'A fixed-base one-story steel frame ($h=4.0\\;\\text{m}$, $L=8.0\\;\\text{m} = 2h$) has two columns with $I_c=4.0\\times 10^{-5}\\;\\text{m}^4$, $E=200\\;\\text{GPa}$, and roof weight $W=490.5\\;\\text{kN}$. Compute (a) lumped mass $m$ and rigid-beam stiffness, and (b) exact portal stiffness and softening percentage when $I_b=I_c$ (Chopra Ex. 1.1, $\\rho=1/4$).',
      steps: [
        {
          fa: 'گام ۱ — تبدیل وزن سقف به جرم سازگار با $\\text{kN}$ و $\\text{m}$:',
          en: 'Step 1 — Convert seismic weight to consistent mass in metric tonnes:',
          latex: 'm = \\frac{W}{g} = \\frac{490.5\\;\\text{kN}}{9.81\\;\\text{m/s}^2} = 50.0\\;\\text{t} = 50{,}000\\;\\text{kg}',
        },
        {
          fa: 'گام ۲ — محاسبه سختی هر ستون دو سر گیردار (ضمیمه ۱) و جمع موازی دو ستون (تیر صلب):',
          en: 'Step 2 — Single fixed–fixed column stiffness (Appendix 1) and parallel sum (rigid girder):',
          latex: 'k_c = \\frac{12EI_c}{h^3} = \\frac{12(2.0\\times 10^8)(4.0\\times 10^{-5})}{4.0^3} = 1500\\;\\text{kN/m} \\implies k_{\\text{rigid}} = 2k_c = 3000\\;\\text{kN/m}',
        },
        {
          fa: 'گام ۳ — نسبت سختی تیر به ستون $\\rho$ در شرایط مثال ۱.۱ چوپرا ($I_b = I_c$، $L = 2h$):',
          en: 'Step 3 — Beam-to-column stiffness ratio $\\rho$ matching Chopra Ex. 1.1 ($I_b=I_c$, $L=2h$):',
          latex: '\\rho = \\frac{I_b / L}{2\\,I_c / h} = \\frac{I_c / (2h)}{2\\,I_c / h} = \\frac{1}{4} = 0.25',
        },
        {
          fa: 'گام ۴ — سختی واقعی قاب ($\\frac{96}{7}\\frac{EI_c}{h^3}$) و درصد کاهش نسبت به فرض تیر صلب:',
          en: 'Step 4 — Actual portal stiffness ($\\frac{96}{7}\\frac{EI_c}{h^3}$) and softening percentage:',
          latex: 'k_{\\text{flex}} = 3000 \\times \\frac{12(0.25) + 1}{12(0.25) + 4} = 3000 \\times \\frac{4}{7} = 1714.3\\;\\text{kN/m} \\quad (-42.9\\%)',
        },
      ],
      answerFa:
        'جرم مدل SDOF برابر $m = 50.0\\;\\text{t}$ است. سختی جانبی با تیر صلب $3000\\;\\text{kN/m}$ و با تیر انعطاف‌پذیر ($\\rho = 1/4$، دقیقاً معادل $\\frac{96}{7}\\frac{EI_c}{h^3}$ در مثال ۱.۱ چوپرا) برابر $1714.3\\;\\text{kN/m}$ است — یعنی دوران گره‌های بام سختی قاب را $42.9\\%$ کاهش می‌دهد.',
      answerEn:
        'Equivalent mass $m = 50.0\\;\\text{t}$; rigid-beam stiffness $3000\\;\\text{kN/m}$; exact flexible-girder stiffness ($\\rho=1/4$, $\\frac{96}{7}\\frac{EI_c}{h^3}$) is $1714.3\\;\\text{kN/m}$ ($42.9\\%$ softer).',
    },
    diagramType: 'seis_sdof_resonance',
    diagramCaptionFa: 'مدل ایده‌آل SDOF جرم–فنر–میراگر معادل قاب یک‌طبقه تحت نیروی خارجی یا حرکت تکیه‌گاه زلزله.',
    diagramCaptionEn: 'Idealized SDOF mass–spring–damper equivalent of a one-story frame under external or seismic excitation.',
    commonMistakesFa: [
      'جایگذاری مستقیم وزن $W$ به جای جرم $m = W/g$ در معادله حرکت؛ این خطا زمان تناوب را به ضریب $\\sqrt{g}$ غلط می‌کند.',
      'استفاده از $12EI/h^3$ برای ستون پای‌مفصل ($3EI/h^3$) یا نادیده‌گرفتن دوران گره تیر انعطاف‌پذیر ($\\rho < 1$).',
      'استفاده از جابه‌جایی کل $u^t$ به‌جای جابه‌جایی نسبی $u$ برای محاسبه برش و لنگر ستون‌ها؛ حرکت صلب زمین $u_g$ هیچ تنشی در ستون ایجاد نمی‌کند.',
      'به‌کارگیری اصل برهم‌نهی (جمع پاسخ استاتیکی و دینامیکی) پس از تسلیم و ورود سازه به ناحیه غیرخطی هیسترزیس.',
    ],
    commonMistakesEn: [
      'Using weight $W$ directly instead of mass $m = W/g$.',
      'Applying $12EI/h^3$ blindly to pinned bases ($3EI/h^3$) or flexible-girder frames ($\\rho < 1$).',
      'Computing column shear from total displacement $u^t$ instead of relative deformation $u$.',
      'Applying linear superposition once inelastic yielding and hysteresis occur.',
    ],
    practicalNotesFa: [
      'در ساختمان صنعتی مثال ۱.۲ چوپرا، وجود مهاربند ضربدری کششی در جهت E–W سختی را بیش از ۳ برابر جهت قاب خمشی N–S می‌کند ($119.6$ در برابر $38.58\\;\\text{k/in}$) و زمان تناوب را از $0.219\\;\\text{s}$ به $0.124\\;\\text{s}$ کاهش می‌دهد — در آزمایشگاه بالا هر دو جهت را مقایسه کنید.',
      'پر کردن مخزن آب هوایی (مثال ۲.۷ در برابر ۲.۶) جرم را ۵ برابر می‌کند ($100.03$ در برابر $20.03\\;\\text{kips}$)؛ زمان تناوب از $0.50\\;\\text{s}$ به $1.12\\;\\text{s}$ افزایش و نسبت میرایی مؤثر از $2.76\\%$ به $1.23\\%$ کاهش می‌یابد، که رفتار لرزه‌ای زیر رکورد El Centro را کاملاً دگرگون می‌کند.',
    ],
    practicalNotesEn: [
      'In Chopra Ex. 1.2, tension-only cross bracing in the E–W direction triples stiffness over the N–S moment frame ($119.6$ vs. $38.58\\;\\text{k/in}$), shortening $T_n$ from $0.219\\;\\text{s}$ to $0.124\\;\\text{s}$—compare both presets live above.',
      'Filling the elevated water tank (Ex. 2.7 vs. 2.6) quintuples mass ($100.03$ vs. $20.03\\;\\text{kips}$), lengthening $T_n$ from $0.50\\;\\text{s}$ to $1.12\\;\\text{s}$ and lowering $\\zeta$ from $2.76\\%$ to $1.23\\%$.',
    ],
    exercises: [
      {
        id: 'ch01_ex1',
        questionFa: 'در قاب مثال حل‌شده بالا (با تیر صلب)، اگر یکی از دو ستون دارای پای گیردار و ستون دیگر دارای پای مفصلی باشد، سختی جانبی کل قاب چند $\\text{kN/m}$ خواهد بود؟',
        questionEn: 'In the rigid-beam frame above, if one column is fixed-base and the other is pinned-base, what is the total lateral stiffness?',
        solutionFa: 'سختی ستون پای‌گیردار برابر $12EI_c/h^3 = 1500\\;\\text{kN/m}$ و سختی ستون پای‌مفصل برابر $3EI_c/h^3 = 375\\;\\text{kN/m}$ است. چون هر دو ستون تغییرمکان بام یکسانی دارند (موازی)، سختی کل برابر $1500 + 375 = 1875\\;\\text{kN/m}$ می‌شود.',
        solutionEn: 'The fixed column provides $1500\\;\\text{kN/m}$ and the pinned column $375\\;\\text{kN/m}$; in parallel, $k = 1875\\;\\text{kN/m}$.',
        solutionLatex: 'k = \\frac{12EI_c}{h^3} + \\frac{3EI_c}{h^3} = 1500 + 375 = 1875\\;\\text{kN/m}',
      },
      {
        id: 'ch01_ex2',
        questionFa: 'مخزن آب خالی مثال ۲.۶ ($w = 20.03\\;\\text{kips}$، $k = 8.20\\;\\text{k/in}$) تحت رکورد El Centro 1940 NS با شتاب بیشینه زمین $\\text{PGA} = 0.319g$ قرار می‌گیرد. بیشینه نیروی زلزله مؤثر $p_{\\text{eff},\\max}$ چقدر است؟',
        questionEn: 'The empty water tank of Chopra Ex. 2.6 ($w=20.03\\;\\text{kips}$) is excited by El Centro 1940 NS ($\\text{PGA}=0.319g$). Compute peak effective earthquake force $p_{\\text{eff},\\max}$.',
        solutionFa: 'چون $m = w/g$ و بیشینه شتاب زمین $0.319g$ است، داریم $p_{\\text{eff},\\max} = m\\,\\ddot{u}_{go} = (w/g)(0.319g) = 0.319\\,w = 0.319 \\times 20.03 \\approx 6.39\\;\\text{kips}$ (دقیقاً مطابق کارت QC آزمایشگاه زنده بالا!).',
        solutionEn: 'Since $m = w/g$, $p_{\\text{eff},\\max} = m\\,(0.319g) = 0.319\\,w = 0.319 \\times 20.03 \\approx 6.39\\;\\text{kips}$ (matching the live QC card above).',
        solutionLatex: 'p_{\\text{eff},\\max} = m\\,\\ddot{u}_{go} = 0.319\\,w = 0.319 \\times 20.03 = 6.39\\;\\text{kips}',
      },
      {
        id: 'ch01_ex3',
        questionFa: 'دو فنر با سختی‌های $k_1 = 3000\\;\\text{kN/m}$ و $k_2 = 6000\\;\\text{kN/m}$ یک‌بار به‌صورت موازی و بار دیگر به‌صورت سری ترکیب می‌شوند. سختی معادل در هر دو حالت چقدر است؟',
        questionEn: 'Compute the equivalent stiffness of springs $k_1=3000\\;\\text{kN/m}$ and $k_2=6000\\;\\text{kN/m}$ in parallel and in series.',
        solutionFa: 'در ترکیب موازی $k_{\\text{eq}} = 3000 + 6000 = 9000\\;\\text{kN/m}$ و در ترکیب سری $k_{\\text{eq}} = (3000\\times 6000)/(3000+6000) = 2000\\;\\text{kN/m}$ است (همواره کوچک‌تر از کوچک‌ترین فنر سری).',
        solutionEn: 'Parallel: $9000\\;\\text{kN/m}$; Series: $(3000\\times 6000)/9000 = 2000\\;\\text{kN/m}$ (always softer than the softest spring).',
        solutionLatex: 'k_{\\text{series}} = \\frac{k_1 k_2}{k_1 + k_2} = \\frac{3000 \\times 6000}{9000} = 2000\\;\\text{kN/m}',
      },
    ],
    summaryFa:
      'فصل ۱ چوپرا بنیان کل دینامیک سازه را می‌گذارد: تبدیل سازه‌های واقعی به مدل SDOF ($m, c, k$)، تعادل دینامیکی دالامبر $f_I + f_D + f_S = p(t)$، نیروی مؤثر زلزله $p_{\\text{eff}} = -m\\ddot{u}_g(t)$، بازیابی نیروهای اعضا از $f_S = ku_o$، رفتار الاستوپلاستیک هیسترزیس و ضرایب سختی خمشی ضمیمه ۱.',
    summaryEn:
      'Chapter 1 lays the foundation of structural dynamics: SDOF idealization ($m, c, k$), d’Alembert dynamic equilibrium, effective seismic force $p_{\\text{eff}} = -m\\ddot{u}_g(t)$, equivalent static member force recovery $f_S = ku_o$, elastoplastic hysteresis, and Appendix 1 flexural stiffness.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures: Theory and Applications to Earthquake Engineering (4th ed.), Prentice Hall, Chapter 1, Appendix 1 & Appendix 6 (Table A6.1 El Centro 1940 NS), pp. 3–38. [منبع اصلی]',
      'Clough, R. W., & Penzien, J. (2003). Dynamics of Structures (3rd ed.), Computers & Structures, Inc. [منبع تکمیلی دانشگاهی]',
    ],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: 'sdof_vibration',
    academicExt: {
      lastReviewedDate: '2026-12-12',
      standardDisclaimerFa: DISCLAIMER_FA,
      standardDisclaimerEn: DISCLAIMER_EN,
      interactiveSandboxType: 'dynamics_seismic_lab',
      interactiveSandboxDefaultTab: 'sdof_freq_damping',
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: 'part1_sdof',
        chapterNumber: 1,
        pages: '3–38',
        chapterAppendix: 'Appendix 1 (Flexural Stiffness) & Appendix 6 Table A6.1 (El Centro 1940 NS)',
        phaseStatus: 'full_content',
        targetContentPhase: 3,
      },
      beginnerOrientation: {
        whatAndWhyFa:
          'وقتی زمین زیر پای یک برج آب یا ساختمان صنعتی تکان می‌خورد، چرا سقف نسبت به پی عقب می‌ماند و ستون‌ها خم می‌شوند؟ فصل ۱ همین شهود را به معادله دقیق جرم–فنر–میراگر تبدیل کرده و در آزمایشگاه زنده بالا با رکورد واقعی El Centro 1940 NS حل می‌کند.',
        whatAndWhyEn:
          'Why does a roof lag behind a shaking foundation and bend the columns? Chapter 1 turns that intuition into the governing SDOF equation solved live above under real El Centro 1940 NS shaking.',
        whatEngineerDoesFa:
          'مهندس سازه یک سازه واقعی سه‌بعدی را به جرم متمرکز، سختی جانبی و میرایی معادل تبدیل می‌کند، تاریخچه جابه‌جایی نسبی $u(t)$ را می‌یابد و در لحظه پیک $t^*$ برش و لنگر اعضا را از $f_S = ku_o$ طراحی می‌کند.',
        whatEngineerDoesEn:
          'Structural engineers condense real structures into lumped mass, lateral stiffness, and damping, solve $u(t)$, and design members from peak equivalent static force $f_S = ku_o$.',
        humanProblemSolvedFa:
          'جلوگیری از فروریزش ساختمان‌ها، پل‌ها و مخازن آب در برابر بارهای ضربه‌ای و زلزله از طریق محاسبه دقیق نیروهای اینرسی و انرژی اتلاف‌شده در حلقه‌های هیسترزیس.',
        humanProblemSolvedEn:
          'Preventing collapse of buildings, bridges, and tanks under shock and earthquake loads by quantifying inertia forces and hysteretic energy dissipation.',
        realProjectAppsFa: [
          'تحلیل لرزه‌ای برج‌های مخزن آب هوایی در حالت خالی و پر (مثال‌های ۲.۶ و ۲.۷)',
          'مقایسه سیستم قاب خمشی در برابر قاب مهاربندی‌شده کششی در سوله‌های صنعتی (مثال ۱.۲)',
          'برآورد نیروی زلزله مؤثر، برش پایه و شکل‌پذیری پسماند در طراحی اولیه لرزه‌ای',
        ],
        realProjectAppsEn: [
          'Seismic evaluation of empty vs. full elevated water tanks (Ex. 2.6 & 2.7)',
          'Comparing N–S moment frames vs. E–W tension-only braced frames in industrial halls (Ex. 1.2)',
          'Estimating effective seismic base shear and inelastic ductility in conceptual design',
        ],
        everydayExamplesFa: [
          'ایستادن در اتوبوس هنگام حرکت ناگهانی: پاهای شما با کف اتوبوس ($u_g$) حرکت می‌کنند، اما بالاتنه به‌دلیل اینرسی عقب می‌ماند — عیناً همان نیروی مؤثر $-m\\ddot{u}_g$ در زلزله!',
          'خم کردن یک گیره کاغذ فلزی بیش از حد الاستیک: وقتی رها می‌کنید به جای اول برنمی‌گردد و تغییرشکل ماندگار ($u_p$) می‌گیرد — عیناً همان حلقه پسماند بخش 1.3!',
        ],
        everydayExamplesEn: [
          'Standing on a bus as it accelerates: your feet move with the floor ($u_g$) while your torso lags due to inertia ($-m\\ddot{u}_g$).',
          'Bending a paperclip past yield: releasing it leaves permanent deformation ($u_p$) — the exact elastoplastic hysteresis of Sec. 1.3.',
        ],
        foundationalTerms: [
          {
            termFa: 'تعادل دینامیکی (دالامبر)',
            termEn: "Dynamic Equilibrium (d'Alembert)",
            defFa: 'تبدیل قانون $F = ma$ به شکل $f_I + f_D + f_S = p(t)$ تا در هر لحظه تعادل بردارهای نیرو روی نمودار جسم آزاد برقرار باشد.',
            defEn: 'Rewriting $F = ma$ as $f_I + f_D + f_S = p(t)$ for instantaneous force equilibrium at every time step.',
          },
          {
            termFa: 'تیر صلب در برابر تیر انعطاف‌پذیر ($\\rho$)',
            termEn: 'Rigid vs. Flexible Girder ($\\rho$)',
            defFa: 'اگر تیر سقف صلب باشد ($\\rho \\to \\infty$) سختی قاب پای‌گیردار $24EI_c/h^3$ است؛ با نرم شدن تیر ($\\rho < 1$) گره‌ها می‌چرخند و سختی تا $6EI_c/h^3$ افت می‌کند.',
            defEn: 'Rigid roof girders give $24EI_c/h^3$, whereas flexible girders rotate joints and drop stiffness toward $6EI_c/h^3$.',
          },
        ],
        mathPhysicsPrereqsFa: [
          'سرعت $\\dot{u} = du/dt$ و شتاب $\\ddot{u} = d^2u/dt^2$',
          'قانون هوک $f_S = ku$ و قانون دوم نیوتن $\\sum F = ma$',
          'خیز تیر اویلر–برنولی و ضرایب سختی خمشی ضمیمه ۱',
        ],
        mathPhysicsPrereqsEn: [
          'Time derivatives: velocity $\\dot{u}$ and acceleration $\\ddot{u}$',
          'Hooke’s law $f_S = ku$ and Newton’s second law',
          'Euler–Bernoulli beam deflection and Appendix 1 stiffness coefficients',
        ],
        civilBranchesConnectionFa:
          'سختی المان خمشی و ترکیب فنرها مستقیماً با دانشکده تحلیل سازه (`fac02`) پیوند دارد و در فصول ۲ تا ۸ همین دانشکده (`fac07`) به ارتعاش آزاد، هارمونیک، نیومارک و طیف پاسخ گسترش می‌یابد.',
        civilBranchesConnectionEn:
          'Flexural stiffness connects directly to Structural Analysis (`fac02`) and expands into Chapters 2–8 inside `fac07`.',
        toolsAndSoftwareFa: [
          'آزمایشگاه یکپارچه لیکویید گلس فصل ۱ چوپرا (در بالای همین صفحه با حل عددی نیومارک و رکورد El Centro)',
          'ماشین‌حساب تخصصی لرزه‌ای شماره ۲۳ (`seismic_lab`)',
        ],
        toolsAndSoftwareEn: [
          'Integrated Liquid Glass Chopra Ch. 1 Simulator (above, powered by Newmark integration & El Centro 1940 NS)',
          'Seismic Engineering Calculator #23 (`seismic_lab`)',
        ],
        lessonRoadmapFa: [
          '۱. آزمایش زنده در شبیه‌ساز لیکویید گلس (مخزن آب خالی/پر و ساختمان صنعتی N–S / E–W)',
          '۲. ده گام مفهومی فصل ۱ از تولد نیروی اینرسی تا نیروی زلزله مؤثر (بخش 1.1–1.11)',
          '۳. آزمایش حلقه پسماند الاستوپلاستیک و تغییرمکان ماندگار $u_p$ (بخش 1.3)',
          '۴. مثال‌های حل‌شده طبقه‌بندی‌شده و مربی تعاملی ضمیمه ۱',
        ],
        lessonRoadmapEn: [
          '1. Interactive experimentation in the Liquid Glass SDOF lab above',
          '2. Ten core Ch. 1 episodes from inertia forces to effective earthquake loading (§1.1–1.11)',
          '3. Elastoplastic hysteresis & permanent set exploration (§1.3)',
          '4. Tiered worked examples and Appendix 1 interactive tutor',
        ],
        readinessQuestions: [
          {
            id: 'ch01_rq1',
            qFa: 'در تحریک زلزله ($u_g(t)$)، نیروی فنری ستون‌ها ($f_S$) به کدام جابه‌جایی بستگی دارد؟',
            qEn: 'During ground shaking $u_g(t)$, column restoring force $f_S$ depends on which displacement?',
            optionsFa: [
              'جابه‌جایی کل بام نسبت به مرجع ساکن ($u^t$)',
              'جابه‌جایی نسبی بام نسبت به پی ($u = u^t - u_g$)',
              'فقط جابه‌جایی زمین ($u_g$)',
            ],
            optionsEn: [
              'Total roof displacement $u^t$',
              'Relative displacement $u = u^t - u_g$',
              'Ground displacement $u_g$ alone',
            ],
            correctIndex: 1,
            explanationFa: 'تغییرشکل و خمش ستون‌ها تنها ناشی از اختلاف حرکت سر ستون نسبت به پای ستون، یعنی جابه‌جایی نسبی $u = u^t - u_g$ است.',
            explanationEn: 'Column bending stems purely from relative deformation $u = u^t - u_g$ between roof and base.',
          },
          {
            id: 'ch01_rq2',
            qFa: 'اگر پای یک ستون دو سر گیردار را به مفصل تبدیل کنیم (با حفظ تیر صلب در بالا)، سختی جانبی آن چه تغییری می‌کند؟',
            qEn: 'Changing a fixed-base column to pinned-base (with rigid roof beam) alters lateral stiffness by what factor?',
            optionsFa: ['نصف می‌شود ($1/2$)', 'یک‌چهارم می‌شود ($1/4$)', 'تغییری نمی‌کند'],
            optionsEn: ['Halves ($1/2$)', 'Drops to one-quarter ($1/4$)', 'Unchanged'],
            correctIndex: 1,
            explanationFa: 'سختی از $12EI/h^3$ به $3EI/h^3$ کاهش می‌یابد که دقیقاً یک‌چهارم مقدار اولیه است.',
            explanationEn: 'Stiffness drops from $12EI/h^3$ to $3EI/h^3$ — exactly one-quarter.',
          },
        ],
      },
      beforeYouStartPrereqs: [
        {
          id: 'ch01_pre1',
          conceptFa: 'تبدیل صحیح وزن به جرم در سیستم SI و US',
          conceptEn: 'Consistent Weight-to-Mass Conversion (SI & US)',
          quickCheckFa: 'اگر وزن یک سقف $981\\;\\text{kN}$ باشد، جرم آن چند تن ($\\text{t}$) است؟',
          quickCheckEn: 'If a roof weighs $981\\;\\text{kN}$, what is its mass in metric tonnes?',
          remedialTitleFa: 'مرور سریع یکاهای سازه‌ای ($\\text{kN}, \\text{t}, \\text{m}, \\text{s}$)',
          remedialTitleEn: 'Quick Review of Consistent Structural Units',
          remedialBodyFa: 'با تقسیم وزن بر $g = 9.81\\;\\text{m/s}^2$، مقدار $981/9.81 = 100\\;\\text{t}$ به دست می‌آید. چون $1\\;\\text{t} = 10^3\\;\\text{kg}$ و $1\\;\\text{kN} = 10^3\\;\\text{N}$ است، واحدها کاملاً سازگار می‌مانند.',
          remedialBodyEn: 'Dividing $981\\;\\text{kN}$ by $9.81\\;\\text{m/s}^2$ gives $100\\;\\text{t}$, fully consistent with stiffness in $\\text{kN/m}$.',
          remedialLatex: 'm = \\frac{W}{g} = \\frac{981\\;\\text{kN}}{9.81\\;\\text{m/s}^2} = 100\\;\\text{t}',
        },
      ],
      physicalInterpretationFa:
        'معادله $m\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t)$ یک ترازوی فیزیکی در هر میلی‌ثانیه است: نیروی لرزه‌ای مؤثر بین سه مسیر تقسیم می‌شود — شتاب‌دادن نسبی جرم ($m\\ddot{u}$)، اتلاف انرژی در میراگر ($c\\dot{u}$) و ذخیره کرنشی در ستون‌ها ($ku$). در آزمایشگاه زنده بالا خطای این تعادل کمتر از $10^{-11}$ تأیید می‌شود.',
      physicalInterpretationEn:
        'At every millisecond, effective seismic loading splits among relative inertia ($m\\ddot{u}$), viscous dissipation ($c\\dot{u}$), and elastic restoring force ($ku$), verified to $<10^{-11}$ residual in the live simulator above.',
      methodComparisonFa:
        'حل کلاسیک ODE برای بارهای هارمونیک و پله ساده (مثال ۱.۸) دید تحلیلی عالی می‌دهد؛ انتگرال دوهامل برای بارهای دلخواه خطی دقیق است؛ اما برای شتاب‌نگاشت‌های واقعی (El Centro 1940 NS) و رفتار غیرخطی هیسترزیس تنها روش‌های گام‌زمانی عددی نیومارک ($\\beta=1/4, \\gamma=1/2$) کارآمدند.',
      methodComparisonEn:
        'Classical ODEs excel for step/harmonic loads and Duhamel’s integral covers general linear excitation, whereas Newmark numerical time-stepping ($\\beta=1/4, \\gamma=1/2$) is indispensable for real earthquake records and inelastic hysteresis.',
      formulaDetails: [
        {
          formulaIndex: 1,
          derivationFa:
            'با تعریف جابه‌جایی کل $u^t(t) = u_g(t) + u(t)$ و دوبار مشتق‌گیری زمانی داریم $\\ddot{u}^t = \\ddot{u}_g + \\ddot{u}$. قانون دوم نیوتن برای جرم بام می‌دهد: $m\\ddot{u}^t + c\\dot{u} + ku = 0$. با جایگذاری $\\ddot{u}^t$ و انتقال جمله معلوم $m\\ddot{u}_g$ به سمت راست، معادله $m\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t)$ حاصل می‌شود.',
          derivationEn:
            'Substituting $\\ddot{u}^t = \\ddot{u} + \\ddot{u}_g$ into $m\\ddot{u}^t + c\\dot{u} + ku = 0$ and moving $m\\ddot{u}_g$ to the right yields the seismic EOM.',
          assumptionsFa: [
            'حرکت تکیه‌گاه در تمام پایه‌های سازه هم‌زمان و یکسان است (تحریک هم‌فاز).',
            'تغییرشکل‌ها کوچک بوده و اثر $P\\text{-}\\Delta$ در فرم پایه لحاظ نشده است.',
          ],
          assumptionsEn: [
            'Uniform synchronous ground motion at all supports.',
            'Small-displacement linear geometry (neglecting $P\\text{-}\\Delta$).',
          ],
          limitationsFa: [
            'در پل‌های بسیار طویل با حرکت ناهم‌زمان تکیه‌گاه‌ها، باید از فرمول‌بندی چندتکیه‌گاهی فصل ۹ (بخش 9.7) استفاده کرد.',
          ],
          limitationsEn: [
            'Long bridges with asynchronous support motions require Chapter 9 (Sec. 9.7) multiple-support excitation.',
          ],
          standardBasis: 'Chopra 4th Ed., Sec. 1.7 (pp. 23–26)',
        },
        {
          formulaIndex: 4,
          derivationFa:
            'در تیر اویلر–برنولی به طول $h$ با تغییرمکان جانبی $u(h)=1$ و شرط مرزی $u(0)=u^\\prime(0)=u^\\prime(h)=0$، حل معادله $EI u^{\\prime\\prime\\prime\\prime}=0$ منحنی درجه سوم $u(x) = 3(x/h)^2 - 2(x/h)^3$ می‌دهد (دقیقاً همان شکل تغییریافته قاب خمشی در آزمایشگاه بالا!). نیروی برشی متناظر برابر $V = -EI u^{\\prime\\prime\\prime} = 12EI/h^3$ است.',
          derivationEn:
            'Integrating $EI u^{\\prime\\prime\\prime\\prime}=0$ with $u(0)=u^\\prime(0)=u^\\prime(h)=0, u(h)=1$ yields $u(x)=3(x/h)^2-2(x/h)^3$ (rendered directly in our moment-frame simulator) and end shear $V=12EI/h^3$.',
          assumptionsFa: ['تغییرشکل برشی و محوری ستون در برابر تغییرشکل خمشی ناچیز است.'],
          assumptionsEn: ['Shear and axial deformations are negligible relative to flexure.'],
          limitationsFa: ['برای دیوارهای برشی کوتاه ($h/L_w < 2$) باید سهم تغییرشکل برشی $GA_v/h$ به‌صورت سری اضافه شود.'],
          limitationsEn: ['Squat shear walls require adding shear deformation in series with flexure.'],
          standardBasis: 'Chopra 4th Ed., Appendix 1 (pp. 33–34)',
        },
      ],
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'مثال پایه',
          levelEn: 'Basic',
          standardBasisFa: 'چوپرا، بخش 1.5 و ضمیمه ۱',
          standardBasisEn: 'Chopra Sec. 1.5 & Appendix 1',
          titleFa: 'تشکیل معادله حرکت قاب یک‌طبقه با تیر صلب',
          titleEn: 'Equation of Motion for a Rigid-Girder Frame',
          givenFa: 'سقف با جرم $m = 30\\;\\text{t}$ روی دو ستون پای‌گیردار با $k_c = 1200\\;\\text{kN/m}$ هر کدام و میراگر معادل $c = 45\\;\\text{kN}\\cdot\\text{s/m}$ قرار دارد.',
          givenEn: 'Roof mass $m=30\\;\\text{t}$ on two fixed-base columns ($k_c=1200\\;\\text{kN/m}$ each) with $c=45\\;\\text{kN}\\cdot\\text{s/m}$.',
          assumptionsFa: ['تیر سقف صلب و جرم ستون‌ها ناچیز است.'],
          assumptionsEn: ['Rigid girder and massless columns.'],
          steps: [
            { fa: 'سختی کل موازی دو ستون:', en: 'Total parallel stiffness:', latex: 'k = 2 \\times 1200 = 2400\\;\\text{kN/m}' },
            { fa: 'نوشتن معادله حرکت تحت نیروی دلخواه $p(t)$:', en: 'Write EOM:', latex: '30\\ddot{u} + 45\\dot{u} + 2400u = p(t)\\quad (\\text{kN})' },
          ],
          answerFa: 'معادله حاکم برابر $30\\ddot{u} + 45\\dot{u} + 2400u = p(t)$ است.',
          answerEn: 'Governing equation: $30\\ddot{u} + 45\\dot{u} + 2400u = p(t)$.',
        },
        {
          level: 'intermediate',
          levelFa: 'مثال متوسط',
          levelEn: 'Intermediate',
          standardBasisFa: 'چوپرا، بخش 1.7 و 1.8',
          standardBasisEn: 'Chopra Sec. 1.7–1.8',
          titleFa: 'محاسبه برش پایه و لنگر دو سر ستون از بیشینه تغییرمکان نسبی',
          titleEn: 'Column Shear and End Moment from Peak Relative Displacement',
          givenFa: 'برج مخزن آب با $m = 80\\;\\text{t}$ روی ۴ ستون پای‌گیردار یکسان ($h=6.0\\;\\text{m}$، سختی کل $k = 4500\\;\\text{kN/m}$) در یک زلزله به بیشینه جابه‌جایی نسبی $u_o = 45\\;\\text{mm}$ می‌رسد.',
          givenEn: 'Water tower ($m=80\\;\\text{t}$) on 4 identical fixed–fixed columns ($h=6\\;\\text{m}$, total $k=4500\\;\\text{kN/m}$) reaches $u_o=45\\;\\text{mm}$.',
          assumptionsFa: ['رفتار خطی الاستیک و توزیع مساوی برش بین ۴ ستون.'],
          assumptionsEn: ['Linear elastic response with equal shear sharing across 4 columns.'],
          steps: [
            { fa: 'محاسبه بیشینه نیروی استاتیکی معادل (برش پایه کل):', en: 'Peak equivalent static force (base shear):', latex: 'V_{bo} = f_{So} = k\\,u_o = 4500 \\times 0.045 = 202.5\\;\\text{kN}' },
            { fa: 'برش و لنگر انتهایی هر ستون دو سر گیردار:', en: 'Shear and end moment per fixed–fixed column:', latex: 'V_c = \\frac{202.5}{4} = 50.625\\;\\text{kN},\\qquad M_c = \\frac{V_c h}{2} = \\frac{50.625 \\times 6.0}{2} = 151.88\\;\\text{kN}\\cdot\\text{m}' },
          ],
          answerFa: 'برش پایه کل $202.5\\;\\text{kN}$، برش هر ستون $50.63\\;\\text{kN}$ و بیشینه لنگر خمشی هر ستون $151.88\\;\\text{kN}\\cdot\\text{m}$ است.',
          answerEn: 'Base shear $202.5\\;\\text{kN}$, column shear $50.63\\;\\text{kN}$, column end moment $151.88\\;\\text{kN}\\cdot\\text{m}$.',
        },
        {
          level: 'advanced',
          levelFa: 'مثال پیشرفته',
          levelEn: 'Advanced',
          standardBasisFa: 'چوپرا، بخش 1.6 و ضمیمه ۱',
          standardBasisEn: 'Chopra Sec. 1.6 & Appendix 1',
          titleFa: 'ترکیب سری سختی خمشی و برشی در یک دیوار کوتاه بتنی',
          titleEn: 'Series Combination of Flexural and Shear Stiffness in a Squat Wall',
          givenFa: 'یک دیوار طره‌ای بتنی با سختی خمشی $k_f = 3EI/h^3 = 60{,}000\\;\\text{kN/m}$ و سختی برشی $k_v = GA_v/h = 120{,}000\\;\\text{kN/m}$ بررسی می‌شود.',
          givenEn: 'A cantilever RC wall has flexural stiffness $k_f=60{,}000\\;\\text{kN/m}$ and shear stiffness $k_v=120{,}000\\;\\text{kN/m}$.',
          assumptionsFa: ['تغییرمکان کل رأس دیوار برابر مجموع تغییرمکان خمشی و برشی است ($u = u_f + u_v$).'],
          assumptionsEn: ['Total tip deflection equals flexural plus shear deflection ($u=u_f+u_v$).'],
          steps: [
            { fa: 'از آنجا که یک نیروی واحد هر دو تغییرشکل را می‌سازد، سختی‌ها «سری» هستند:', en: 'Since both deformations share the same lateral load, stiffnesses act in series:', latex: '\\frac{1}{k_{\\text{eq}}} = \\frac{1}{k_f} + \\frac{1}{k_v} = \\frac{1}{60{,}000} + \\frac{1}{120{,}000} = \\frac{3}{120{,}000}' },
            { fa: 'نتیجه سختی معادل کل:', en: 'Equivalent lateral stiffness:', latex: 'k_{\\text{eq}} = 40{,}000\\;\\text{kN/m}' },
          ],
          answerFa: 'صرف‌نظر کردن از تغییرشکل برشی در این دیوار کوتاه، سختی را ۵۰٪ بیش از واقعیت ($60{,}000$ به جای $40{,}000\\;\\text{kN/m}$) برآورد می‌کند.',
          answerEn: 'Neglecting shear deformation would overestimate stiffness by 50% ($60{,}000$ vs. $40{,}000\\;\\text{kN/m}$).',
        },
      ],
      tieredExercises: [
        {
          id: 'ch01_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'در یک قاب خمشی یک‌دهانه پای‌گیردار، اگر سختی خمشی تیر به صفر میل کند ($\\rho \\to 0$)، سختی جانبی قاب به چه مقداری نزدیک می‌شود؟',
          questionEn: 'For a fixed-base one-bay portal frame, as beam flexural stiffness approaches zero ($\\rho \\to 0$), total lateral stiffness approaches:',
          optionsFa: ['$24EI_c/h^3$', '$12EI_c/h^3$', '$6EI_c/h^3$', '$3EI_c/h^3$'],
          optionsEn: ['$24EI_c/h^3$', '$12EI_c/h^3$', '$6EI_c/h^3$', '$3EI_c/h^3$'],
          correctIndex: 2,
          solutionFa: 'با $\\rho=0$ در رابطه $k = \\frac{24EI_c}{h^3}\\frac{12\\rho+1}{12\\rho+4}$، مقدار برابر $6EI_c/h^3$ می‌شود؛ یعنی دو ستون طره‌ای مستقل (هر کدام $3EI_c/h^3$) به‌صورت موازی!',
          solutionEn: 'Setting $\\rho=0$ yields $6EI_c/h^3$ — physically equivalent to two independent cantilever columns ($3EI_c/h^3$ each) acting in parallel.',
          solutionLatex: '\\lim_{\\rho \\to 0} \\frac{24EI_c}{h^3}\\frac{12\\rho+1}{12\\rho+4} = \\frac{6EI_c}{h^3} = 2\\left(\\frac{3EI_c}{h^3}\\right)',
        },
        {
          id: 'ch01_tq2',
          category: 'conceptual',
          categoryFa: 'مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا در ارتعاش قائم یک جرم آویزان از فنر خطی، نیروی وزن $mg$ در معادله حرکت ظاهر نمی‌شود؟',
          questionEn: 'Why does gravity weight $mg$ disappear from the vertical vibration equation of a linear spring–mass system?',
          solutionFa: 'اگر مبدا جابه‌جایی $u$ را در موقعیت تعادل استاتیکی (پس از کشیدگی استاتیکی $\\Delta_{\\text{st}} = mg/k$) قرار دهیم، نیروی فنر برابر $k(\\Delta_{\\text{st}} + u) = mg + ku$ شده و جمله ثابت $mg$ دقیقاً با وزن رو به پایین خنثی می‌شود.',
          solutionEn: 'Measuring $u$ from static equilibrium ($\\Delta_{\\text{st}}=mg/k$) cancels the static spring preload $k\\Delta_{\\text{st}}$ against gravity $mg$.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'ch01_wt1',
          level: 'basic',
          titleFa: 'مربی تعاملی: تبدیل قاب یک‌طبقه به مدل SDOF',
          titleEn: 'Interactive Tutor: Frame-to-SDOF Modeling',
          contextFa: 'قابی با سقف به وزن $W = 392.4\\;\\text{kN}$ روی دو ستون پای‌گیردار یکسان با سختی هر ستون $k_c = 1800\\;\\text{kN/m}$ و تیر صلب داریم.',
          contextEn: 'A rigid-girder frame has roof weight $W=392.4\\;\\text{kN}$ on two fixed-base columns ($k_c=1800\\;\\text{kN/m}$ each).',
          steps: [
            {
              id: 'ch01_wt1_s1',
              promptFa: 'گام ۱: جرم معادل $m$ را بر حسب تن ($\\text{t}$) حساب کنید ($g = 9.81\\;\\text{m/s}^2$).',
              promptEn: 'Step 1: Compute equivalent mass $m$ in metric tonnes ($g=9.81\\;\\text{m/s}^2$).',
              inputType: 'number',
              unit: 't',
              expectedNumber: 40,
              tolerance: 0.5,
              hintFa: 'وزن را بر شتاب ثقل $9.81$ تقسیم کنید.',
              hintEn: 'Divide weight $W$ by $9.81\\;\\text{m/s}^2$.',
              simplerExampleFa: 'اگر وزن $98.1\\;\\text{kN}$ باشد، جرم $98.1/9.81 = 10\\;\\text{t}$ است.',
              simplerExampleEn: 'A weight of $98.1\\;\\text{kN}$ has mass $10\\;\\text{t}$.',
              deeperNoteFa: 'سازگاری $\\text{t}$ با $\\text{kN/m}$ از بروز خطای $10^3$ جلوگیری می‌کند.',
              deeperNoteEn: 'Using tonnes with $\\text{kN/m}$ prevents $10^3$ scaling slips.',
              remedialNoteFa: 'فراموش نکنید وزن نیرو است نه جرم: $m = W/g$.',
              remedialNoteEn: 'Remember weight is a force: $m=W/g$.',
              misconceptions: [
                {
                  matchRange: [380, 410],
                  feedbackFa: 'شما خود وزن ($392.4\\;\\text{kN}$) را وارد کردید! باید آن را بر $9.81$ تقسیم کنید تا جرم به دست آید.',
                  feedbackEn: 'You entered weight instead of mass—divide by $9.81\\;\\text{m/s}^2$.',
                },
              ],
              solutionFa: '$m = 392.4 / 9.81 = 40.0\\;\\text{t}$.',
              solutionEn: '$m = 392.4 / 9.81 = 40.0\\;\\text{t}$.',
              solutionLatex: 'm = \\frac{392.4}{9.81} = 40.0\\;\\text{t}',
            },
            {
              id: 'ch01_wt1_s2',
              promptFa: 'گام ۲: سختی جانبی کل قاب $k$ (بر حسب $\\text{kN/m}$) چقدر است؟',
              promptEn: 'Step 2: What is the total lateral stiffness $k$ (in $\\text{kN/m}$)?',
              inputType: 'number',
              unit: 'kN/m',
              expectedNumber: 3600,
              tolerance: 5,
              hintFa: 'دو ستون تحت تیر صلب تغییرمکان برابر دارند (موازی).',
              hintEn: 'Both columns share the same roof displacement (parallel).',
              simplerExampleFa: 'دو فنر $1000$ موازی سختی $2000$ می‌دهند.',
              simplerExampleEn: 'Two $1000\\;\\text{kN/m}$ springs in parallel give $2000\\;\\text{kN/m}$.',
              deeperNoteFa: 'در ترکیب موازی، سختی‌ها جمع و نیرو بین اعضا متناسب با سختی تقسیم می‌شود.',
              deeperNoteEn: 'In parallel, stiffnesses sum directly.',
              remedialNoteFa: 'برای فنرهای موازی از $k = k_1 + k_2$ استفاده کنید.',
              remedialNoteEn: 'Use $k = k_1 + k_2$ for parallel columns.',
              misconceptions: [
                {
                  matchRange: [880, 920],
                  feedbackFa: 'فرمول سری را به‌کار بردید! ستون‌های یک طبقه تغییرمکان برابر دارند و «موازی» هستند.',
                  feedbackEn: 'You applied the series rule—columns in one story act in parallel.',
                },
              ],
              solutionFa: '$k = 1800 + 1800 = 3600\\;\\text{kN/m}$.',
              solutionEn: '$k = 1800 + 1800 = 3600\\;\\text{kN/m}$.',
              solutionLatex: 'k = 2 \\times 1800 = 3600\\;\\text{kN/m}',
            },
          ],
        },
      ],
    },
  },

  // ============================================================================
  // CHAPTER 2 — Free Vibration
  // Covers Sec. 2.1–2.4 (pp. 39–64)
  // ============================================================================
  f7_ch02: {
    subtopicId: 'f7_ch02',
    facultyId: 'fac07',
    code: 'CE-712',
    titleFa: 'فصل ۲ چوپرا: ارتعاش آزاد (نامیرا، میرا، انرژی و اصطکاک کولمب)',
    titleEn: 'Chopra Ch. 2: Free Vibration (Undamped, Viscously Damped, Energy & Coulomb Friction)',
    prerequisitesFa: [
      'معادله حرکت SDOF از فصل ۱ ($m\\ddot{u} + c\\dot{u} + ku = 0$)',
      'حل معادله دیفرانسیل خطی همگن مرتبه دوم با ضرایب ثابت و تابع نمایی/مثلثاتی',
      'مفاهیم انرژی جنبشی ($\\frac{1}{2}m\\dot{u}^2$)، انرژی کرنشی ($\\frac{1}{2}ku^2$) و اصطکاک خشک ($F = \\mu N$)',
    ],
    prerequisitesEn: [
      'Homogeneous SDOF equation of motion from Ch. 1',
      'Second-order constant-coefficient linear ODEs',
      'Kinetic energy, elastic strain energy, and dry Coulomb friction',
    ],
    learningObjectivesFa: [
      'تحلیل ارتعاش آزاد نامیرا و درک عمیق اثر جرم $m$ و سختی $k$ بر بسامد طبیعی $\\omega_n$ و زمان تناوب $T_n$ (بخش 2.1).',
      'تفکیک سه رژیم میرایی ویسکوز (زیربحرانی، بحرانی، فوق‌بحرانی)، محاسبه $\\omega_D$ و تعیین آزمایشگاهی $\\zeta$ با روش کاهش لگاریتمی $\\delta$ (بخش 2.2).',
      'تبیین تبادل انرژی جنبشی و کرنشی در ارتعاش آزاد و نرخ اتلاف انرژی توسط میراگر (بخش 2.3).',
      'حل تحلیلی ارتعاش آزاد با اصطکاک خشک کولمب، درک کاهش خطی دامنه ($4u_F$ در هر چرخه) و تعیین لحظه و مکان توقف کامل سازه (بخش 2.4).',
    ],
    learningObjectivesEn: [
      'Solve undamped free vibration and relate mass/stiffness to natural frequency $\\omega_n$ and period $T_n$ (Sec. 2.1).',
      'Distinguish underdamped, critically damped, and overdamped regimes and extract $\\zeta$ experimentally via logarithmic decrement (Sec. 2.2).',
      'Track kinetic, elastic strain, and dissipated energy balances during free oscillation (Sec. 2.3).',
      'Analyze Coulomb-friction free vibration, linear amplitude decay ($4u_F$/cycle), and exact stopping position (Sec. 2.4).',
    ],
    introductionFa:
      'اگر سازه‌ای را از وضعیت تعادلش کنار بکشیم یا ضربه‌ای اولیه به آن بزنیم و سپس رهایش کنیم (بدون هیچ نیروی خارجی ادامه‌دار)، سازه به «ارتعاش آزاد» می‌افتد. فصل دوم کتاب چوپرا (صفحات ۳۹ تا ۶۴) نشان می‌دهد که هر سازه یک «شناسنامه ارتعاشی» ذاتی دارد: زمان تناوب طبیعی $T_n$ و نسبت میرایی $\\zeta$. همچنین دو مکانیزم بنیادین استهلاک انرژی — میرایی ویسکوز (زوال نمایی) و اصطکاک خشک کولمب (زوال خطی با توقف کامل) — به‌طور کامل تحلیل می‌شوند.',
    introductionEn:
      'When a structure is displaced or given an initial velocity and released with no further external load, it undergoes free vibration. Chapter 2 (pp. 39–64) uncovers the intrinsic dynamic fingerprint of every SDOF system — natural period $T_n$ and damping ratio $\\zeta$ — and contrasts viscous damping (exponential decay) with Coulomb dry friction (linear decay and dead stop).',
    conceptualExplanationFa: [
      'بخش 2.1 (ارتعاش آزاد نامیرا — ص 39–48): با حذف $c$ و $p(t)$ معادله حرکت به $m\\ddot{u} + ku = 0$ ساده می‌شود. پاسخ حرکت هارمونیک ساده $u(t) = u(0)\\cos\\omega_n t + \\frac{\\dot{u}(0)}{\\omega_n}\\sin\\omega_n t$ است که دامنه آن $u_o = \\sqrt{u(0)^2 + (\\dot{u}(0)/\\omega_n)^2}$ در طول زمان ثابت می‌ماند. بسامد دایره‌ای طبیعی $\\omega_n = \\sqrt{k/m}$ (رادیان بر ثانیه)، بسامد چرخه‌ای $f_n = \\omega_n/(2\\pi)$ (هرتز) و زمان تناوب طبیعی $T_n = 2\\pi\\sqrt{m/k}$ (ثانیه) تنها به خواص ذاتی سازه ($k$ و $m$) بستگی دارند و مستقل از دامنه شرایط اولیه هستند. افزایش سختی سازه را تندتر ($T_n$ کوچک‌تر) و افزایش جرم سازه را کندتر ($T_n$ بزرگ‌تر) می‌کند.',
      'بخش 2.2 (ارتعاش آزاد با میرایی ویسکوز — ص 48–56): با تقسیم معادله $m\\ddot{u} + c\\dot{u} + ku = 0$ بر $m$ و تعریف میرایی بحرانی $c_{\\text{cr}} = 2m\\omega_n = 2\\sqrt{km}$ و نسبت میرایی بی‌بعد $\\zeta = c/c_{\\text{cr}}$، معادله به شکل استاندارد $\\ddot{u} + 2\\zeta\\omega_n\\dot{u} + \\omega_n^2 u = 0$ در می‌آید. سه رژیم پدید می‌آید: (۱) زیربحرانی ($\\zeta < 1$، همه سازه‌های عمرانی معمولی با $\\zeta \\approx 0.02\\text{–}0.10$): نوسان با بسامد میرا $\\omega_D = \\omega_n\\sqrt{1-\\zeta^2}$ در حالی که پوش دامنه به صورت نمایی $e^{-\\zeta\\omega_n t}$ افت می‌کند؛ (۲) بحرانی ($\\zeta = 1$): سریع‌ترین بازگشت به تعادل بدون نوسان؛ (۳) فوق‌بحرانی ($\\zeta > 1$): بازگشت کند بدون نوسان. برای سازه‌های ساختمانی ($\\zeta < 0.20$)، تفاوت $T_D$ و $T_n$ کمتر از ۲٪ است و در عمل $T_D \\approx T_n$. یکی از مهم‌ترین کاربردهای بخش 2.2 تعیین $\\zeta$ از آزمون کشش و رهاسازی (Pull-back test) به کمک «کاهش لگاریتمی» $\\delta = \\frac{1}{j}\\ln(u_i / u_{i+j}) = \\frac{2\\pi\\zeta}{\\sqrt{1-\\zeta^2}} \\approx 2\\pi\\zeta$ است.',
      'بخش 2.3 (انرژی در ارتعاش آزاد — ص 56–57): در حالت نامیرا، مجموع انرژی جنبشی $E_K = \\frac{1}{2}m\\dot{u}^2$ و انرژی کرنشی $E_S = \\frac{1}{2}ku^2$ در تمام لحظات ثابت و برابر کل انرژی اولیه است؛ در نقطه اوج ($\\dot{u}=0$) همه انرژی کرنشی و در عبور از مرکز ($u=0$) همه انرژی جنبشی است. در حضور میرایی ویسکوز، مشتق زمانی انرژی مکانیکی کل برابر $\\frac{d}{dt}(E_K + E_S) = -c\\dot{u}^2 \\le 0$ است؛ یعنی انرژی به‌طور پیوسته به گرما تبدیل و از سیستم خارج می‌شود.',
      'بخش 2.4 (ارتعاش آزاد با میرایی اصطکاک کولمب — ص 57–61): در سازه‌هایی با اتصالات لغزشی، میراگرهای اصطکاکی یا جداسازهای آونگی اصطکاکی (FPS)، نیروی اصطکاک خشک دارای مقدار ثابت $F = \\mu_f N$ است که همواره در خلاف جهت سرعت عمل می‌کند: $m\\ddot{u} + ku = \\mp F$. در هر نیم‌چرخه، معادله خطی است ولی مرکز تعادل آن به اندازه $u_F = F/k$ جابه‌جا می‌شود. نتیجه شگفت‌انگیز و متمایز از میرایی ویسکوز: (۱) زمان تناوب حرکت دقیقاً برابر $T_n$ (بدون هیچ تغییری!) می‌ماند؛ (۲) دامنه در هر نیم‌چرخه به اندازه ثابت $2u_F$ و در هر چرخه کامل به اندازه خطی $4u_F$ کم می‌شود (نه نمایی!)؛ (۳) به محض آنکه دامنه در نقطه بازگشت به کمتر از $u_F$ برسد، نیروی فنر ($|ku| < F$) دیگر توان غلبه بر اصطکاک ایستا را ندارد و سازه در یک تغییرمکان ماندگار غیرصفر به‌طور کامل متوقف می‌شود.',
    ],
    conceptualExplanationEn: [
      'Sec. 2.1 (Undamped Free Vibration, pp. 39–48): $m\\ddot{u}+ku=0$ yields simple harmonic motion at natural frequency $\\omega_n=\\sqrt{k/m}$ and period $T_n=2\\pi/\\omega_n$, independent of initial amplitude.',
      'Sec. 2.2 (Viscously Damped Free Vibration, pp. 48–56): Introducing $c_{\\text{cr}}=2m\\omega_n$ and $\\zeta=c/c_{\\text{cr}}$ separates underdamped ($\\zeta<1$), critically damped ($\\zeta=1$), and overdamped ($\\zeta>1$) regimes. Underdamped structures oscillate at $\\omega_D=\\omega_n\\sqrt{1-\\zeta^2}$ with exponential envelope $e^{-\\zeta\\omega_n t}$; logarithmic decrement $\\delta = \\frac{1}{j}\\ln(u_i/u_{i+j}) \\approx 2\\pi\\zeta$ measures damping directly from decay tests.',
      'Sec. 2.3 (Energy in Free Vibration, pp. 56–57): Kinetic and strain energies continuously interchange while viscous damping drains mechanical energy at rate $-c\\dot{u}^2$.',
      'Sec. 2.4 (Coulomb-Damped Free Vibration, pp. 57–61): Constant dry friction $F = \\mu_f N$ preserves exact natural period $T_n$, reduces amplitude linearly by $4u_F = 4F/k$ per cycle, and halts motion permanently once peak $|u| \\le u_F$.',
    ],
    definitions: [
      {
        termFa: 'بسامد دایره‌ای طبیعی ($\\omega_n$) و زمان تناوب ($T_n$)',
        termEn: 'Natural Circular Frequency ($\\omega_n$) & Period ($T_n$)',
        defFa: '$\\omega_n = \\sqrt{k/m}$ بر حسب $\\text{rad/s}$ و $T_n = 2\\pi/\\omega_n$ مدت زمان یک چرخه کامل رفت‌وبرگشت نامیرا بر حسب ثانیه است.',
        defEn: '$\\omega_n=\\sqrt{k/m}$ in $\\text{rad/s}$ and $T_n=2\\pi/\\omega_n$ is the duration of one complete undamped cycle in seconds.',
      },
      {
        termFa: 'میرایی بحرانی ($c_{\\text{cr}}$) و نسبت میرایی ($\\zeta$)',
        termEn: 'Critical Damping ($c_{\\text{cr}}$) & Damping Ratio ($\\zeta$)',
        defFa: 'کوچک‌ترین مقدار $c$ که مانع نوسان می‌شود ($c_{\\text{cr}}=2m\\omega_n$)؛ نسبت بی‌بعد $\\zeta=c/c_{\\text{cr}}$ معیار استاندارد میزان میرایی سازه‌هاست.',
        defEn: 'Smallest damping preventing oscillation ($c_{\\text{cr}}=2m\\omega_n$); dimensionless $\\zeta=c/c_{\\text{cr}}$ measures relative damping.',
      },
      {
        termFa: 'بسامد طبیعی میرا ($\\omega_D$)',
        termEn: 'Damped Natural Frequency ($\\omega_D$)',
        defFa: 'بسامد نوسان واقعی در سیستم زیربحرانی برابر $\\omega_D = \\omega_n\\sqrt{1-\\zeta^2}$ که برای $\\zeta \\le 0.15$ عملاً با $\\omega_n$ برابر است.',
        defEn: 'Actual oscillation frequency $\\omega_D=\\omega_n\\sqrt{1-\\zeta^2}$ for underdamped systems.',
      },
      {
        termFa: 'کاهش لگاریتمی ($\\delta$)',
        termEn: 'Logarithmic Decrement ($\\delta$)',
        defFa: 'لگاریتم طبیعی نسبت دو قله متوالی (یا تقسیم بر $j$ پس از $j$ چرخه) در ارتعاش آزاد میرا: $\\delta = \\frac{1}{j}\\ln(u_i/u_{i+j})$.',
        defEn: 'Natural logarithm of the ratio of peaks separated by $j$ cycles, divided by $j$.',
      },
      {
        termFa: 'تغییرمکان اصطکاک کولمب ($u_F$)',
        termEn: 'Coulomb Friction Offset ($u_F$)',
        defFa: 'نسبت نیروی اصطکاک خشک به سختی فنر ($u_F = F/k$) که هر نیم‌چرخه $2u_F$ و هر چرخه $4u_F$ از دامنه می‌کاهد و مرز منطقه توقف ($|u|\\le u_F$) را تعیین می‌کند.',
        defEn: 'Ratio $u_F=F/k$; amplitude drops by $4u_F$ per cycle and motion stops permanently within $|u|\\le u_F$.',
      },
    ],
    formulas: [
      {
        nameFa: 'بسامد طبیعی، بسامد چرخه‌ای و زمان تناوب (بخش 2.1)',
        nameEn: 'Natural Frequency & Period (Sec. 2.1)',
        latex: '\\omega_n = \\sqrt{\\frac{k}{m}},\\qquad f_n = \\frac{\\omega_n}{2\\pi},\\qquad T_n = \\frac{2\\pi}{\\omega_n} = 2\\pi\\sqrt{\\frac{m}{k}}',
        symbolsFa: '$\\omega_n$: رادیان بر ثانیه، $f_n$: هرتز ($\\text{Hz}$)، $T_n$: ثانیه ($\\text{s}$).',
        symbolsEn: '$\\omega_n$: $\\text{rad/s}$, $f_n$: $\\text{Hz}$, $T_n$: $\\text{s}$.',
      },
      {
        nameFa: 'پاسخ ارتعاش آزاد نامیرا (بخش 2.1)',
        nameEn: 'Undamped Free Vibration Response (Sec. 2.1)',
        latex: 'u(t) = u(0)\\cos(\\omega_n t) + \\frac{\\dot{u}(0)}{\\omega_n}\\sin(\\omega_n t) = u_o\\cos(\\omega_n t - \\phi)',
        symbolsFa: '$u(0), \\dot{u}(0)$: تغییرمکان و سرعت اولیه، $u_o = \\sqrt{u(0)^2 + (\\dot{u}(0)/\\omega_n)^2}$: دامنه.',
        symbolsEn: '$u(0), \\dot{u}(0)$: initial conditions; $u_o$: oscillation amplitude.',
      },
      {
        nameFa: 'میرایی بحرانی، نسبت میرایی و پاسخ زیربحرانی (بخش 2.2)',
        nameEn: 'Critical Damping & Underdamped Response (Sec. 2.2)',
        latex: 'c_{\\text{cr}} = 2m\\omega_n,\\quad \\zeta = \\frac{c}{c_{\\text{cr}}},\\quad \\omega_D = \\omega_n\\sqrt{1-\\zeta^2},\\quad u(t) = e^{-\\zeta\\omega_n t}\\left[u(0)\\cos\\omega_D t + \\frac{\\dot{u}(0)+\\zeta\\omega_n u(0)}{\\omega_D}\\sin\\omega_D t\\right]',
        symbolsFa: '$\\zeta < 1$: شرط زیربحرانی، $e^{-\\zeta\\omega_n t}$: پوش زوال نمایی دامنه.',
        symbolsEn: '$\\zeta<1$: underdamped regime; $e^{-\\zeta\\omega_n t}$: exponential decay envelope.',
      },
      {
        nameFa: 'کاهش لگاریتمی و تعیین آزمایشگاهی $\\zeta$ (بخش 2.2)',
        nameEn: 'Logarithmic Decrement (Sec. 2.2)',
        latex: '\\delta = \\frac{1}{j}\\ln\\!\\left(\\frac{u_i}{u_{i+j}}\\right) = \\frac{2\\pi\\zeta}{\\sqrt{1-\\zeta^2}} \\implies \\zeta = \\frac{\\delta}{\\sqrt{4\\pi^2 + \\delta^2}} \\approx \\frac{\\delta}{2\\pi}',
        symbolsFa: '$u_i, u_{i+j}$: دامنه‌های قله به فاصله $j$ چرخه کامل از هم.',
        symbolsEn: '$u_i, u_{i+j}$: peak amplitudes separated by $j$ full cycles.',
      },
      {
        nameFa: 'موازنه انرژی در ارتعاش آزاد (بخش 2.3)',
        nameEn: 'Energy Balance in Free Vibration (Sec. 2.3)',
        latex: 'E_K(t) + E_S(t) = \\frac{1}{2}m\\dot{u}^2 + \\frac{1}{2}ku^2,\\qquad \\frac{d}{dt}(E_K + E_S) = -c\\dot{u}^2',
        symbolsFa: '$E_K$: انرژی جنبشی، $E_S$: انرژی کرنشی، $-c\\dot{u}^2$: نرخ اتلاف انرژی توسط میرایی ویسکوز.',
        symbolsEn: '$E_K$: kinetic energy, $E_S$: elastic strain energy, $-c\\dot{u}^2$: viscous dissipation power.',
      },
      {
        nameFa: 'افت خطی دامنه در اصطکاک کولمب (بخش 2.4)',
        nameEn: 'Linear Amplitude Decay under Coulomb Friction (Sec. 2.4)',
        latex: 'u_F = \\frac{F}{k} = \\frac{\\mu_f N}{k},\\qquad u_{i+1} = u_i - 4u_F,\\qquad T_{\\text{Coulomb}} = T_n',
        symbolsFa: '$F = \\mu_f N$: نیروی اصطکاک خشک، $4u_F$: افت ثابت دامنه در هر چرخه کامل.',
        symbolsEn: '$F=\\mu_f N$: dry friction force; $4u_F$: constant amplitude loss per complete cycle.',
      },
    ],
    units: [
      {
        quantityFa: 'بسامد دایره‌ای ($\\omega_n$) و چرخه‌ای ($f_n$)',
        quantityEn: 'Angular ($\\omega_n$) & Cyclic ($f_n$) Frequency',
        siUnit: 'rad/s · Hz (1/s)',
        noteFa: 'به‌خاطر بسپارید $\\omega_n = 2\\pi f_n$؛ اشتباه بین هرتز و رادیان بر ثانیه از رایج‌ترین خطاهای عددی است.',
        noteEn: 'Remember $\\omega_n = 2\\pi f_n$; confusing $\\text{Hz}$ with $\\text{rad/s}$ causes a $2\\pi$ error.',
      },
      {
        quantityFa: 'نسبت میرایی ($\\zeta$) و کاهش لگاریتمی ($\\delta$)',
        quantityEn: 'Damping Ratio ($\\zeta$) & Log Decrement ($\\delta$)',
        siUnit: 'بی‌بعد (اغلب بر حسب ٪)',
        noteFa: 'در فرمول‌ها همواره عدد اعشاری (مثلاً $0.05$ برای $5\\%$) جایگذاری شود.',
        noteEn: 'Always insert decimal values (e.g. $0.05$ for $5\\%$) into equations.',
      },
    ],
    workedExample: {
      titleFa: 'تعیین نسبت میرایی از آزمون رهاسازی (کاهش لگاریتمی) در یک قاب واقعی',
      titleEn: 'Extracting Damping Ratio from a Pull-Back Free Vibration Test',
      givenFa:
        'در آزمون کشش و رهاسازی روی یک سازه یک‌طبقه با جرم $m = 50\\;\\text{t}$، قله اول $u_1 = 24.0\\;\\text{mm}$ و قله ششم ($j = 5$ چرخه بعد) برابر $u_6 = 6.0\\;\\text{mm}$ ثبت می‌شود. زمان سپری‌شده برای این ۵ چرخه برابر $3.00\\;\\text{s}$ است. مقادیر $T_D$، $\\delta$، $\\zeta$، $T_n$، سختی $k$ و ضریب میرایی $c$ را بیابید.',
      givenEn:
        'A pull-back test on an SDOF frame ($m=50\\;\\text{t}$) records $u_1=24.0\\;\\text{mm}$ and $u_6=6.0\\;\\text{mm}$ ($j=5$ cycles) over $3.00\\;\\text{s}$. Find $T_D, \\delta, \\zeta, T_n, k$, and $c$.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه زمان تناوب میرا $T_D$ و کاهش لگاریتمی $\\delta$:',
          en: 'Step 1 — Damped period $T_D$ and logarithmic decrement $\\delta$:',
          latex: 'T_D = \\frac{3.00}{5} = 0.600\\;\\text{s},\\qquad \\delta = \\frac{1}{5}\\ln\\!\\left(\\frac{24.0}{6.0}\\right) = \\frac{\\ln 4}{5} = 0.2773',
        },
        {
          fa: 'گام ۲ — استخراج نسبت میرایی $\\zeta$ (دقیق و تقریبی):',
          en: 'Step 2 — Exact and approximate damping ratio $\\zeta$:',
          latex: '\\zeta = \\frac{0.2773}{\\sqrt{4\\pi^2 + 0.2773^2}} = \\frac{0.2773}{6.2893} = 0.0441 = 4.41\\% \\quad\\left(\\frac{\\delta}{2\\pi} = 4.41\\%\\right)',
        },
        {
          fa: 'گام ۳ — محاسبه زمان تناوب نامیرا $T_n$ و بسامد طبیعی $\\omega_n$:',
          en: 'Step 3 — Undamped period $T_n$ and natural frequency $\\omega_n$:',
          latex: 'T_n = T_D\\sqrt{1-\\zeta^2} = 0.600\\sqrt{1-0.0441^2} = 0.5994\\;\\text{s},\\qquad \\omega_n = \\frac{2\\pi}{0.5994} = 10.482\\;\\text{rad/s}',
        },
        {
          fa: 'گام ۴ — محاسبه سختی جانبی $k$ و ضریب میرایی $c$:',
          en: 'Step 4 — Lateral stiffness $k$ and viscous damping coefficient $c$:',
          latex: 'k = m\\omega_n^2 = 50(10.482)^2 = 5494\\;\\text{kN/m},\\qquad c = 2\\zeta m\\omega_n = 2(0.0441)(50)(10.482) = 46.23\\;\\text{kN}\\cdot\\text{s/m}',
        },
      ],
      answerFa:
        'نسبت میرایی سازه $4.41\\%$، زمان تناوب طبیعی $0.5994\\;\\text{s}$، سختی جانبی $5494\\;\\text{kN/m}$ و ضریب میرایی $46.23\\;\\text{kN}\\cdot\\text{s/m}$ است. توجه کنید که تفاوت $T_D$ و $T_n$ کمتر از $0.1\\%$ بود.',
      answerEn:
        '$\\zeta = 4.41\\%$, $T_n = 0.5994\\;\\text{s}$, $k = 5494\\;\\text{kN/m}$, and $c = 46.23\\;\\text{kN}\\cdot\\text{s/m}$.',
    },
    diagramType: 'seis_sdof_resonance',
    diagramCaptionFa: 'مقایسه پاسخ ارتعاش آزاد نامیرا، میرا با پوش نمایی $e^{-\\zeta\\omega_n t}$ و میرایی اصطکاکی با پوش خطی.',
    diagramCaptionEn: 'Comparison of undamped, exponentially decaying viscous, and linearly decaying Coulomb free vibration.',
    commonMistakesFa: [
      'فراموش‌کردن تقسیم بر تعداد چرخه‌ها ($j$) در فرمول کاهش لگاریتمی؛ همچنین اشتباه گرفتن $j = 6$ به جای $j = 5$ بین قله $u_1$ و قله $u_6$!',
      'تصور اینکه میرایی اصطکاک کولمب نیز زمان تناوب حرکت را افزایش می‌دهد؛ در حالی که در اصطکاک کولمب زمان تناوب دقیقاً برابر $T_n$ می‌ماند.',
      'قراردادن درصد (مثلاً $5$ به جای $0.05$) در فرمول $\\omega_D = \\omega_n\\sqrt{1-\\zeta^2}$ یا $e^{-\\zeta\\omega_n t}$.',
    ],
    commonMistakesEn: [
      'Counting $j=6$ cycles between peak $u_1$ and peak $u_6$ instead of $j=5$.',
      'Assuming Coulomb friction lengthens the natural period (it keeps $T = T_n$ exact).',
      'Plugging percentage $5$ rather than decimal $0.05$ for $\\zeta$.',
    ],
    practicalNotesFa: [
      'قانون سرانگشتی چوپرا برای نصف‌شدن دامنه در میرایی ویسکوز: تعداد چرخه‌های لازم برای نصف‌شدن دامنه حدود $j_{50\\%} \\approx 0.11 / \\zeta$ است (مثلاً برای $\\zeta=2\\%$ حدود ۵.۵ چرخه و برای $\\zeta=5\\%$ حدود ۲.۲ چرخه).',
      'اگر در نمودار آزمون آزمایشگاهی، خط وصل‌کننده قله‌ها «منحنی نمایی» بود میرایی ویسکوز غالب است و اگر «خط راست» بود و سازه با تغییرمکان پسماند ایستاد، اصطکاک خشک غالب است.',
    ],
    practicalNotesEn: [
      'Quick rule of thumb: amplitude halves in roughly $j_{50\\%} \\approx 0.11/\\zeta$ cycles ($\\approx 2.2$ cycles at $\\zeta=5\\%$).',
      'An exponential peak envelope signals viscous damping, while a straight-line envelope ending in a nonzero permanent offset signals Coulomb friction.',
    ],
    exercises: [
      {
        id: 'ch02_ex1',
        questionFa: 'در یک سیستم SDOF با $\\zeta = 0.05$، پس از چند چرخه کامل، دامنه ارتعاش آزاد به $20\\%$ مقدار اولیه می‌رسد؟',
        questionEn: 'For an SDOF system with $\\zeta=0.05$, after how many cycles does free-vibration amplitude decay to $20\\%$ of its initial peak?',
        solutionFa: 'از رابطه $u_{1+j}/u_1 = e^{-2\\pi\\zeta j} = 0.20$ داریم $j = \\frac{\\ln(5)}{2\\pi(0.05)} = \\frac{1.6094}{0.31416} = 5.12$ چرخه.',
        solutionEn: 'Solving $e^{-2\\pi(0.05)j} = 0.20$ gives $j = \\ln(5)/(0.31416) = 5.12$ cycles.',
        solutionLatex: 'j = \\frac{\\ln(1/0.20)}{2\\pi \\times 0.05} = 5.12\\;\\text{cycles}',
      },
      {
        id: 'ch02_ex2',
        questionFa: 'سیستم نامیرایی با $m=40\\;\\text{t}$ و $k=6400\\;\\text{kN/m}$ از تغییرمکان اولیه $u(0)=20\\;\\text{mm}$ و سرعت اولیه صفر رها می‌شود. $\\omega_n$، $T_n$، بیشینه سرعت و بیشینه شتاب را بیابید.',
        questionEn: 'An undamped system ($m=40\\;\\text{t}$, $k=6400\\;\\text{kN/m}$) is released from $u(0)=20\\;\\text{mm}$, $\\dot{u}(0)=0$. Find $\\omega_n, T_n, \\dot{u}_{\\max}, \\ddot{u}_{\\max}$.',
        solutionFa: '$\\omega_n = \\sqrt{6400/40} = 12.649\\;\\text{rad/s}$، $T_n = 0.4967\\;\\text{s}$، بیشینه سرعت $\\omega_n u_o = 0.253\\;\\text{m/s}$ و بیشینه شتاب $\\omega_n^2 u_o = 3.20\\;\\text{m/s}^2$.',
        solutionEn: '$\\omega_n=12.649\\;\\text{rad/s}$, $T_n=0.4967\\;\\text{s}$, $\\dot{u}_{\\max}=0.253\\;\\text{m/s}$, $\\ddot{u}_{\\max}=3.20\\;\\text{m/s}^2$.',
        solutionLatex: '\\omega_n = \\sqrt{160} = 12.65\\;\\text{rad/s},\\quad \\ddot{u}_{\\max} = 160 \\times 0.02 = 3.20\\;\\text{m/s}^2',
      },
    ],
    summaryFa:
      'فصل ۲ ویژگی‌های ذاتی سازه ($\\omega_n, T_n, \\zeta$) را از ارتعاش آزاد استخراج می‌کند: میرایی ویسکوز زیربحرانی با پوش نمایی و کاهش لگاریتمی $\\delta \\approx 2\\pi\\zeta$ و میرایی اصطکاک کولمب با افت خطی $4F/k$ در هر چرخه و توقف در تغییرمکان ماندگار $|u|\\le F/k$ شناخته می‌شوند.',
    summaryEn:
      'Chapter 2 defines intrinsic free-vibration properties ($\\omega_n, T_n, \\zeta$), logarithmic decrement testing, energy dissipation balances, and Coulomb dry-friction linear decay and dead stop.',
    references: [
      'Chopra, A. K. (2012 / 2017). Dynamics of Structures (4th & 5th eds.), Pearson, Chapter 2, pp. 39–64. [منبع اصلی]',
      'Inman, D. J. (2014). Engineering Vibration (4th ed.), Pearson, Chapter 1. [منبع تکمیلی]',
      'Rao, S. S. (2017). Mechanical Vibrations (6th ed.), Pearson, Chapter 2. [منبع تکمیلی]',
      'Thomson, W. T., & Dahleh, M. D. (1998). Theory of Vibration with Applications (5th ed.), Prentice Hall, Chapter 2.',
      'UC Berkeley CE 225 & MIT OCW 1.050 / 1.571 Structural Dynamics Lecture Notes.',
    ],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: 'sdof_vibration',
    academicExt: {
      lastReviewedDate: '2026-12-13',
      standardDisclaimerFa: DISCLAIMER_FA,
      standardDisclaimerEn: DISCLAIMER_EN,
      interactiveSandboxType: 'dynamics_seismic_lab',
      interactiveSandboxDefaultTab: 'sdof_freq_damping',
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: 'part1_sdof',
        chapterNumber: 2,
        pages: '39–64',
        phaseStatus: 'full_content',
        targetContentPhase: 3,
      },
      beginnerOrientation: {
        whatAndWhyFa:
          'هر ساختمان مثل یک سیم گیتار «آهنگ» یا زمان تناوب مخصوص به خودش را دارد؛ اگر آن را رها کنید با همان ریتم طبیعی می‌لرزد و به کمک میرایی آرام می‌گیرد. فصل ۲ نشان می‌دهد چطور این زمان تناوب و میرایی را دقیق حساب و اندازه‌گیری کنیم.',
        whatAndWhyEn:
          'Like a guitar string, every building has its own natural rhythm ($T_n$) and decay rate ($\\zeta$). Chapter 2 teaches how to compute and measure both.',
        whatEngineerDoesFa:
          'تعیین زمان تناوب سازه برای ورود به طیف زلزله و تحلیل داده‌های آزمایش ارتعاش آزاد برای برآورد میرایی واقعی سازه.',
        whatEngineerDoesEn:
          'Determining fundamental period for seismic spectrum lookup and interpreting free-decay field measurements.',
        humanProblemSolvedFa:
          'شناخت فرکانس طبیعی سازه پیش از زلزله یا نصب ماشین‌آلات تا از هم‌فرکانسی خطرناک (تشدید) جلوگیری شود.',
        humanProblemSolvedEn:
          'Knowing a structure’s natural frequency in advance to prevent catastrophic resonance.',
        realProjectAppsFa: [
          'آزمون کشش و رهاسازی (Pull-back test) روی دودکش‌ها، پل‌های عابر پیاده و قاب‌های آزمایشگاهی',
          'تحلیل توقف سازه‌های دارای تکیه‌گاه اصطکاکی پس از زلزله',
        ],
        realProjectAppsEn: [
          'Pull-back free-decay testing of footbridges, towers, and lab frames',
          'Residual displacement assessment in friction-damped systems',
        ],
        everydayExamplesFa: [
          'تاب بازی در پارک (بسامد طبیعی وابسته به طول طناب، زوال آرام دامنه بر اثر مقاومت هوا و اصطکاک).',
          'کمک‌فنر خودرو که نزدیک به میرایی بحرانی طراحی می‌شود تا پس از دست‌انداز، خودرو بالا و پایین نپرد.',
        ],
        everydayExamplesEn: [
          'A playground swing oscillating at its natural period and gradually dying down.',
          'Automotive shock absorbers tuned near critical damping to eliminate bouncing.',
        ],
        foundationalTerms: [
          {
            termFa: 'زیربحرانی ($\\zeta < 1$)',
            termEn: 'Underdamped ($\\zeta < 1$)',
            defFa: 'رژیمی که سازه با دامنه کاهنده حول نقطه تعادل نوسان می‌کند؛ تقریباً ۱۰۰٪ ساختمان‌ها و پل‌ها در این رژیم‌اند.',
            defEn: 'Oscillatory decay regime governing virtually all civil engineering structures.',
          },
        ],
        mathPhysicsPrereqsFa: ['توابع $\\sin, \\cos, e^{-at}$ و لگاریتم طبیعی $\\ln$'],
        mathPhysicsPrereqsEn: ['Trigonometric functions, exponentials, and natural logarithms'],
        civilBranchesConnectionFa: 'زمان تناوب طبیعی $T_n$ ورودی اصلی تمام فصل‌های بعدی چوپرا و آیین‌نامه‌های لرزه‌ای (استاندارد ۲۸۰۰ و ASCE 7) است.',
        civilBranchesConnectionEn: 'Natural period $T_n$ serves as the primary input to response spectra and seismic design codes.',
        toolsAndSoftwareFa: ['آزمایشگاه `DynamicsSeismicLab` (تب ارتعاش SDOF و میرایی)'],
        toolsAndSoftwareEn: ['`DynamicsSeismicLab` (SDOF frequency & damping tab)'],
        lessonRoadmapFa: ['۱. ارتعاش آزاد نامیرا (2.1)', '۲. سه رژیم میرایی ویسکوز و کاهش لگاریتمی (2.2)', '۳. موازنه انرژی (2.3)', '۴. اصطکاک خشک کولمب و توقف کامل (2.4)'],
        lessonRoadmapEn: ['1. Undamped free vibration (2.1)', '2. Viscous damping & log decrement (2.2)', '3. Energy balance (2.3)', '4. Coulomb friction (2.4)'],
        readinessQuestions: [
          {
            id: 'ch02_rq1',
            qFa: 'اگر جرم سقف یک ساختمان ۴ برابر شود (با سختی ثابت)، زمان تناوب طبیعی $T_n$ چند برابر می‌شود؟',
            qEn: 'Quadrupling roof mass at constant stiffness multiplies natural period $T_n$ by:',
            optionsFa: ['۴ برابر', '۲ برابر', 'نصف می‌شود'],
            optionsEn: ['4×', '2×', '0.5×'],
            correctIndex: 1,
            explanationFa: 'چون $T_n = 2\\pi\\sqrt{m/k}$ متناسب با جذر جرم است، ۴ برابر شدن جرم باعث $\\sqrt{4} = 2$ برابر شدن زمان تناوب می‌شود.',
            explanationEn: 'Since $T_n \\propto \\sqrt{m}$, quadrupling mass doubles $T_n$.',
          },
        ],
      },
      physicalInterpretationFa:
        'ارتعاش آزاد نبرد مداوم میان اینرسی (که می‌خواهد حرکت را ادامه دهد) و فنر (که می‌خواهد سازه را به تعادل برگرداند) است؛ میراگر ویسکوز مثل داوری است که در هر عبور پرسرعت بخشی از انرژی را می‌بلعد و اصطکاک کولمب مثل ترمزی ثابت است که در نهایت سازه را قفل می‌کند.',
      physicalInterpretationEn:
        'Free vibration is a perpetual energy exchange between inertia and stiffness, steadily drained by viscous damping or abruptly locked by dry friction.',
      methodComparisonFa:
        'میرایی ویسکوز: افت نمایی، توقف تئوری در $t\\to\\infty$، تغییر اندک $T_D = T_n/\\sqrt{1-\\zeta^2}$. اصطکاک کولمب: افت خطی $4u_F$/چرخه، توقف کامل در زمان متناهی با تغییرمکان پسماند $|u|\\le u_F$، زمان تناوب دقیقاً برابر $T_n$.',
      methodComparisonEn:
        'Viscous damping decays exponentially with $T_D > T_n$; Coulomb friction decays linearly by $4u_F$/cycle, keeps exact period $T_n$, and stops permanently within $|u|\\le u_F$.',
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'مثال پایه',
          levelEn: 'Basic',
          standardBasisFa: 'چوپرا، بخش 2.1',
          standardBasisEn: 'Chopra Sec. 2.1',
          titleFa: 'بسامد و زمان تناوب قاب نامیرا',
          titleEn: 'Undamped Period & Frequency',
          givenFa: 'قاب با $m=40\\;\\text{t}$ و $k=6400\\;\\text{kN/m}$ از $u(0)=20\\;\\text{mm}$ و $\\dot{u}(0)=0$ رها می‌شود.',
          givenEn: 'Frame with $m=40\\;\\text{t}, k=6400\\;\\text{kN/m}$, released from $u(0)=20\\;\\text{mm}$.',
          assumptionsFa: ['میرایی صفر است.'],
          assumptionsEn: ['Zero damping.'],
          steps: [
            { fa: 'محاسبه $\\omega_n$ و $T_n$:', en: 'Compute $\\omega_n$ and $T_n$:', latex: '\\omega_n = \\sqrt{\\frac{6400}{40}} = 12.65\\;\\text{rad/s},\\quad T_n = \\frac{2\\pi}{12.65} = 0.497\\;\\text{s}' },
          ],
          answerFa: '$T_n = 0.497\\;\\text{s}$ و $f_n = 2.01\\;\\text{Hz}$.',
          answerEn: '$T_n = 0.497\\;\\text{s}$ and $f_n = 2.01\\;\\text{Hz}$.',
        },
        {
          level: 'intermediate',
          levelFa: 'مثال متوسط',
          levelEn: 'Intermediate',
          standardBasisFa: 'چوپرا، بخش 2.2',
          standardBasisEn: 'Chopra Sec. 2.2',
          titleFa: 'آزمون کاهش لگاریتمی برای تعیین نسبت میرایی',
          titleEn: 'Logarithmic Decrement Test',
          givenFa: 'در ارتعاش آزاد، قله اول $18\\;\\text{mm}$ و قله یازدهم ($j=10$ چرخه بعد) برابر $6\\;\\text{mm}$ است.',
          givenEn: 'Peak $u_1=18\\;\\text{mm}$ decays to $u_{11}=6\\;\\text{mm}$ after $j=10$ cycles.',
          assumptionsFa: ['میرایی ویسکوز زیربحرانی.'],
          assumptionsEn: ['Underdamped viscous model.'],
          steps: [
            { fa: 'محاسبه $\\delta$ و $\\zeta$:', en: 'Compute $\\delta$ and $\\zeta$:', latex: '\\delta = \\frac{1}{10}\\ln\\!\\left(\\frac{18}{6}\\right) = 0.10986 \\implies \\zeta \\approx \\frac{0.10986}{2\\pi} = 0.0175 = 1.75\\%' },
          ],
          answerFa: 'نسبت میرایی برابر $1.75\\%$ (معمولی برای سازه‌های فولادی جوشی بدون تیغه‌های زیاد).',
          answerEn: 'Damping ratio $\\zeta = 1.75\\%$.',
        },
        {
          level: 'advanced',
          levelFa: 'مثال پیشرفته',
          levelEn: 'Advanced',
          standardBasisFa: 'چوپرا، بخش 2.4',
          standardBasisEn: 'Chopra Sec. 2.4',
          titleFa: 'تحلیل کامل ارتعاش آزاد و نقطه توقف در اصطکاک کولمب',
          titleEn: 'Coulomb Friction Decay & Exact Stopping Position',
          givenFa: 'بلوکی با جرم $m=25\\;\\text{t}$، سختی $k=2500\\;\\text{kN/m}$ و ضریب اصطکاک $\\mu_f = 0.05$ از $u(0) = 65\\;\\text{mm}$ رها می‌شود ($g=9.81\\;\\text{m/s}^2$). تعداد نیم‌چرخه‌ها تا توقف و تغییرمکان نهایی را بیابید.',
          givenEn: 'Block ($m=25\\;\\text{t}, k=2500\\;\\text{kN/m}, \\mu_f=0.05$) released from $u(0)=65\\;\\text{mm}$. Find stopping time and permanent offset.',
          assumptionsFa: ['اصطکاک ایستا و جنبشی برابر $\\mu_f N$ است.'],
          assumptionsEn: ['Static and kinetic friction equal $\\mu_f N$.'],
          steps: [
            { fa: 'محاسبه نیروی اصطکاک $F$ و جابه‌جایی اصطکاکی $u_F$:', en: 'Friction force $F$ and offset $u_F$:', latex: 'F = 0.05(25)(9.81) = 12.263\\;\\text{kN},\\quad u_F = \\frac{F}{k} = \\frac{12.263}{2500} = 4.905\\;\\text{mm}' },
            { fa: 'افت دامنه در هر چرخه کامل برابر $4u_F = 19.62\\;\\text{mm}$ و هر نیم‌چرخه $2u_F = 9.81\\;\\text{mm}$ است:', en: 'Amplitude drops by $19.62\\;\\text{mm}$/cycle ($9.81\\;\\text{mm}$/half-cycle):', latex: 'u(0)=65 \\xrightarrow{1T} 45.38 \\xrightarrow{2T} 25.76 \\xrightarrow{3T} 6.14 \\xrightarrow{3.5T} -3.67\\;\\text{mm}' },
            { fa: 'کنترل شرط توقف در $t = 3.5\\,T_n$ (با $T_n = 2\\pi/10 = 0.6283\\;\\text{s}$):', en: 'Check dead-stop condition at $3.5\\,T_n$:', latex: '|u_{\\text{final}}| = 3.67\\;\\text{mm} < u_F = 4.905\\;\\text{mm} \\implies \\text{توقف کامل در } t = 2.20\\;\\text{s}' },
          ],
          answerFa: 'سازه پس از $3.5$ چرخه ($2.20\\;\\text{s}$) در تغییرمکان ماندگار $-3.67\\;\\text{mm}$ متوقف می‌شود؛ زیرا نیروی فنر ($9.18\\;\\text{kN}$) کمتر از اصطکاک ($12.26\\;\\text{kN}$) است.',
          answerEn: 'Motion stops permanently after $3.5$ cycles ($2.20\\;\\text{s}$) at $u_{\\text{final}} = -3.67\\;\\text{mm}$.',
        },
      ],
      tieredExercises: [
        {
          id: 'ch02_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'در ارتعاش آزاد یک سیستم دارای اصطکاک خشک کولمب (بدون میرایی ویسکوز)، کدام گزاره کاملاً صحیح است؟',
          questionEn: 'In Coulomb-damped free vibration (zero viscous damping), which statement is strictly true?',
          optionsFa: [
            'زمان تناوب حرکت با افزایش اصطکاک بزرگ‌تر می‌شود',
            'زمان تناوب حرکت دقیقاً برابر $T_n$ است و دامنه به‌صورت خطی کاهش می‌یابد',
            'سازه سرانجام دقیقاً در نقطه $u = 0$ می‌ایستد',
          ],
          optionsEn: [
            'Period lengthens as friction increases',
            'Period stays exactly $T_n$ and amplitude decays linearly',
            'The mass always stops at exact $u=0$',
          ],
          correctIndex: 1,
          solutionFa: 'در اصطکاک کولمب، هر نیم‌چرخه نوسان هارمونیک با بسامد دقیق $\\omega_n$ حول $\\pm u_F$ است؛ پس $T = T_n$ ثابت می‌ماند، دامنه هر چرخه $4u_F$ کم می‌شود و سازه معمولاً در نقطه‌ای غیرصفر درون $[-u_F, +u_F]$ می‌ایستد.',
          solutionEn: 'Each half-cycle oscillates at exact $\\omega_n$ around $\\pm u_F$, keeping $T=T_n$ while reducing amplitude linearly by $4u_F$/cycle.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'ch02_wt1',
          level: 'intermediate',
          titleFa: 'مربی تعاملی: محاسبه میرایی از آزمون رهاسازی',
          titleEn: 'Interactive Tutor: Logarithmic Decrement',
          contextFa: 'در آزمون ارتعاش آزاد یک قاب، قله اول $u_1 = 20\\;\\text{mm}$ و قله پنجم ($4$ چرخه بعد) برابر $u_5 = 7.36\\;\\text{mm}$ است (توجه: $\\ln(20/7.36) \\approx 1.00$).',
          contextEn: 'In a free-decay test, $u_1=20\\;\\text{mm}$ and $u_5=7.36\\;\\text{mm}$ ($\\ln(20/7.36) \\approx 1.00$).',
          steps: [
            {
              id: 'ch02_wt1_s1',
              promptFa: 'گام ۱: مقدار کاهش لگاریتمی $\\delta$ را حساب کنید.',
              promptEn: 'Step 1: Compute the logarithmic decrement $\\delta$.',
              inputType: 'number',
              expectedNumber: 0.25,
              tolerance: 0.015,
              hintFa: 'تعداد چرخه‌ها بین قله اول و پنجم برابر $j = 5 - 1 = 4$ است.',
              hintEn: 'There are $j = 5 - 1 = 4$ cycles between $u_1$ and $u_5$.',
              simplerExampleFa: 'اگر در ۲ چرخه $\\ln(u_1/u_3) = 0.4$ باشد، $\\delta = 0.4/2 = 0.20$.',
              simplerExampleEn: 'If $\\ln(u_1/u_3)=0.4$ over 2 cycles, $\\delta=0.20$.',
              deeperNoteFa: 'انتخاب $j$ بزرگ‌تر خطای خوانش قله‌ها را سرشکن می‌کند.',
              deeperNoteEn: 'Spanning multiple cycles averages out peak-reading noise.',
              remedialNoteFa: 'از رابطه $\\delta = \\frac{1}{j}\\ln(u_1/u_{1+j})$ استفاده کنید.',
              remedialNoteEn: 'Use $\\delta = (1/j)\\ln(u_1/u_{1+j})$.',
              misconceptions: [
                {
                  matchRange: [0.19, 0.21],
                  feedbackFa: 'شما بر ۵ تقسیم کردید! فاصله بین قله ۱ تا ۵ برابر ۴ چرخه کامل است ($5-1=4$).',
                  feedbackEn: 'You divided by 5! From peak 1 to peak 5 is $4$ full cycles.',
                },
              ],
              solutionFa: '$\\delta = \\frac{1}{4}\\ln(20/7.36) = 1.00/4 = 0.25$.',
              solutionEn: '$\\delta = (1/4)\\ln(20/7.36) = 0.25$.',
              solutionLatex: '\\delta = \\frac{1}{4}\\ln\\!\\left(\\frac{20}{7.36}\\right) = 0.25',
            },
            {
              id: 'ch02_wt1_s2',
              promptFa: 'گام ۲: نسبت میرایی $\\zeta$ را بر حسب درصد (مثلاً $4.0$) وارد کنید.',
              promptEn: 'Step 2: Enter the damping ratio $\\zeta$ in percent.',
              inputType: 'number',
              unit: '%',
              expectedNumber: 3.98,
              tolerance: 0.2,
              hintFa: '$\\zeta \\approx \\delta / (2\\pi)$ و سپس ضرب در ۱۰۰ برای درصد.',
              hintEn: 'Compute $\\delta/(2\\pi)$ and multiply by 100.',
              simplerExampleFa: 'برای $\\delta = 0.314$ داریم $\\zeta = 0.05 = 5\\%$.',
              simplerExampleEn: '$\\delta=0.314$ corresponds to $\\zeta=5\\%$.',
              deeperNoteFa: 'فرمول دقیق $\\delta/\\sqrt{4\\pi^2+\\delta^2}$ برای $\\delta=0.25$ مقدار $3.976\\%$ می‌دهد.',
              deeperNoteEn: 'Exact $\\delta/\\sqrt{4\\pi^2+\\delta^2}$ gives $3.976\\%$.',
              remedialNoteFa: 'مقدار $2\\pi \\approx 6.283$ است.',
              remedialNoteEn: 'Recall $2\\pi \\approx 6.283$.',
              misconceptions: [],
              solutionFa: '$\\zeta \\approx 0.25 / 6.283 = 0.0398 = 3.98\\%$.',
              solutionEn: '$\\zeta \\approx 0.25 / 6.283 = 3.98\\%$.',
              solutionLatex: '\\zeta \\approx \\frac{0.25}{2\\pi} = 3.98\\%',
            },
          ],
        },
      ],
    },
  },

  // ============================================================================
  // CHAPTER 3 — Response to Harmonic and Periodic Excitations
  // Covers Sec. 3.1–3.13 + Appendix 3 (pp. 65–123)
  // ============================================================================
  f7_ch03: {
    subtopicId: 'f7_ch03',
    facultyId: 'fac07',
    code: 'CE-713',
    titleFa: 'فصل ۳ چوپرا: پاسخ به تحریک هارمونیک و تناوبی (به‌همراه ضمیمه ۳)',
    titleEn: 'Chopra Ch. 3: Response to Harmonic and Periodic Excitations (+ Appendix 3)',
    prerequisitesFa: [
      'ارتعاش آزاد نامیرا و میرا از فصل ۲ ($\\omega_n, \\zeta, \\omega_D$)',
      'حل خصوصی معادلات دیفرانسیل با سمت راست سینوسی/کسینوسی',
      'آشنایی مقدماتی با جمع امواج سینوسی (سری فوریه) و نمودارهای لگاریتمی',
    ],
    prerequisitesEn: [
      'Undamped and damped free vibration from Chapter 2',
      'Particular solutions of linear ODEs for sinusoidal forcing',
      'Basic Fourier series and logarithmic plotting',
    ],
    learningObjectivesFa: [
      'تحلیل پاسخ گذرا و ماندگار، پدیده ضربان (Beats) و تشدید در سیستم‌های نامیرا و میرا، و استخراج ضرایب $R_d, R_v, R_a$ و زاویه فاز $\\phi$ (بخش‌های 3.1 و 3.2).',
      'مدل‌سازی ژنراتورهای ارتعاش دوار و تعیین آزمایشگاهی $\\omega_n$ و $\\zeta$ با روش پهنای باند نیم‌توان (بخش‌های 3.3 و 3.4).',
      'طراحی جداسازی ارتعاش ماشین‌آلات و تجهیزات حساس با ضریب انتقال‌پذیری $TR$ و شناخت فیزیک دستگاه‌های شتاب‌نگار و لرزه‌نگار (بخش‌های 3.5 تا 3.7).',
      'محاسبه انرژی مستهلک‌شده در حلقه هیسترزیس، استخراج میرایی ویسکوز معادل $\\zeta_{\\text{eq}}$، تحلیل میرایی مستقل از نرخ ($\\eta$) و کولمب، حل بارهای تناوبی با سری فوریه و خوانش کاغذ لگاریتمی چهارطرفه (بخش‌های 3.8 تا 3.13 و ضمیمه ۳).',
    ],
    learningObjectivesEn: [
      'Analyze transient/steady-state harmonic response, beats, resonance, phase lag $\\phi$, and amplification factors $R_d, R_v, R_a$ (Sec. 3.1–3.2).',
      'Model eccentric-mass shakers and extract damping via the half-power bandwidth method (Sec. 3.3–3.4).',
      'Design vibration isolation using transmissibility $TR$ and understand accelerometer vs. seismometer dynamics (Sec. 3.5–3.7).',
      'Evaluate cyclic hysteresis energy, equivalent viscous damping $\\zeta_{\\text{eq}}$, rate-independent and Coulomb harmonic response, Fourier series periodic loading, and four-way log paper (Sec. 3.8–3.13 & Appendix 3).',
    ],
    introductionFa:
      'وقتی یک ماشین دوار، توربین، باد گردابه‌ای یا آزمون لرزاننده نیرویی سینوسی $p(t) = p_o\\sin\\omega t$ به سازه وارد می‌کند، پاسخ سازه به شدت به نسبت بسامد تحریک به بسامد طبیعی ($\\omega/\\omega_n$) وابسته است. فصل سوم کتاب چوپرا (صفحات ۶۵ تا ۱۲۳) نه‌تنها تئوری کامل تشدید، جداسازی ارتعاش، دستگاه‌های شتاب‌نگار و میرایی معادل را می‌سازد، بلکه با معرفی نمودار لگاریتمی چهارطرفه (ضمیمه ۳) پل مستقیم به طیف پاسخ زلزله در فصل ۶ می‌زند.',
    introductionEn:
      'Rotating machinery, wind vortex shedding, and forced-vibration shakers apply sinusoidal loads $p(t)=p_o\\sin\\omega t$ whose structural amplification depends dramatically on the frequency ratio $\\omega/\\omega_n$. Chapter 3 (pp. 65–123) develops resonance, vibration isolation, seismic sensors, equivalent viscous damping, Fourier periodic analysis, and four-way logarithmic plots (Appendix 3).',
    conceptualExplanationFa: [
      'بخش 3.1 (ارتعاش هارمونیک سیستم نامیرا — ص 66–72): پاسخ کل مجموع «پاسخ گذرا» (با بسامد $\\omega_n$) و «پاسخ ماندگار» (با بسامد تحریک $\\omega$) است. اگر $\\omega$ بسیار نزدیک $\\omega_n$ باشد، پدیده «ضربان» (Beats) رخ می‌دهد و دامنه به‌تناوب کم و زیاد می‌شود. در تشدید دقیق ($\\omega = \\omega_n$)، دامنه نامیرا به‌صورت خطی با زمان رشد کرده و در تئوری به بی‌نهایت می‌رود: $u(t) = -\\frac{(u_{\\text{st}})_o}{2}(\\omega_n t\\cos\\omega_n t - \\sin\\omega_n t)$.',
      'بخش 3.2 (ارتعاش هارمونیک با میرایی ویسکوز — ص 72–85): در حضور میرایی، بخش گذرا با عامل $e^{-\\zeta\\omega_n t}$ محو می‌شود و پاسخ ماندگار $u(t) = u_o\\sin(\\omega t - \\phi)$ باقی می‌ماند. ضریب بزرگنمایی تغییرمکان برابر $R_d = [(1-\\beta^2)^2 + (2\\zeta\\beta)^2]^{-1/2}$ است که $\\beta = \\omega/\\omega_n$. سه ضریب پاسخ به سادگی مرتبط‌اند: $R_v = \\beta R_d$ (سرعت) و $R_a = \\beta^2 R_d$ (شتاب). نکته کلیدی: در تشدید ($\\beta = 1$)، $R_d = 1/(2\\zeta)$ و اختلاف فاز دقیقاً $90^\\circ$ است؛ برای $\\beta \\ll 1$ پاسخ هم‌فاز با نیرو و کنترل‌شده توسط سختی ($k$)، برای $\\beta \\approx 1$ کنترل‌شده توسط میرایی ($c$) و برای $\\beta \\gg 1$ در فاز مخالف ($180^\\circ$) و کنترل‌شده توسط جرم ($m$) است.',
      'بخش 3.3 و 3.4 (ژنراتور ارتعاش و آزمون پهنای نیم‌توان — ص 85–90): در لرزاننده‌های با جرم نامتوازن دوار، دامنه نیرو متناسب با $\\omega^2$ است ($p_o = m_e e\\omega^2$)؛ بنابراین دامنه پاسخ با ضریب $R_a = \\beta^2 R_d$ تغییر می‌کند. در آزمون هارمونیک روی سازه واقعی، با ثبت منحنی فرکانسی و یافتن دو بسامد $\\omega_a$ و $\\omega_b$ در ارتفاع $1/\\sqrt{2} = 0.707$ قله (نقاط نیم‌توان)، نسبت میرایی به‌سادگی از $\\zeta \\approx (f_b - f_a)/(2f_n)$ به دست می‌آید.',
      'بخش 3.5 و 3.6 (انتقال نیرو و جداسازی ارتعاش — ص 90–95): چه در جداسازی یک ماشین پرلرزش از کف سالن (انتقال نیرو $f_{To}/p_o$) و چه در جداسازی یک دستگاه آزمایشگاهی حساس از لرزش زمین ($u_o^t/u_{go}$)، ضریب انتقال‌پذیری دقیقاً یک فرمول دارد: $TR = \\sqrt{1+(2\\zeta\\beta)^2} / \\sqrt{(1-\\beta^2)^2+(2\\zeta\\beta)^2}$. شرط طلایی جداسازی ($TR < 1$) آن است که $\\beta = \\omega/\\omega_n > \\sqrt{2} \\approx 1.414$ (تکیه‌گاه نرم). یک نکته ضدشهودی بسیار مهم: در ناحیه جداسازی ($\\beta > \\sqrt{2}$)، افزایش میرایی $TR$ را «بدتر» (بزرگ‌تر) می‌کند؛ پس میرایی باید تنها به اندازه‌ای باشد که عبور از تشدید هنگام روشن/خاموش شدن دستگاه ایمن بماند.',
      'بخش 3.7 (دستگاه‌های ارتعاش‌سنج — ص 95–99): شتاب‌نگار زلزله و لرزه‌نگار هر دو در اصل یک سیستم SDOF کوچک درون جعبه هستند که جابه‌جایی نسبی جرم داخلی را ثبت می‌کنند. اگر بسامد طبیعی حسگر بسیار بزرگ‌تر از بسامد زمین باشد ($\\beta \\ll 1$) و میرایی بهینه $\\zeta \\approx 0.70$ انتخاب شود، $u_o \\approx \\ddot{u}_{go}/\\omega_n^2$ شده و دستگاه «شتاب‌نگار» (Accelerometer) دقیق می‌سازد. برعکس، اگر بسامد حسگر بسیار کوچک باشد ($\\beta \\gg 1$)، $u_o \\approx u_{go}$ شده و دستگاه «جابه‌جایی‌سنج» (Seismometer) می‌گردد.',
      'بخش 3.8 و 3.9 (انرژی مستهلک‌شده و میرایی ویسکوز معادل — ص 99–105): در هر چرخه هارمونیک، نمودار نیروی کل ($f_S + f_D$) بر حسب $u$ یک بیضی است که مساحت آن انرژی مستهلک‌شده در یک چرخه برابر $E_D = \\pi c \\omega u_o^2$ است. برای سازه‌های واقعی با حلقه‌های هیسترزیس غیرخطی که در آزمایشگاه مساحت حلقه $E_D$ و انرژی کرنشی بیشینه $E_{So} = \\frac{1}{2}k u_o^2$ اندازه‌گیری می‌شوند، «میرایی ویسکوز معادل» از برابری انرژی در تشدید برابر $\\zeta_{\\text{eq}} = \\frac{E_D}{4\\pi E_{So}}$ تعریف می‌شود — یکی از پرکاربردترین روابط کل مهندسی زلزله (به‌ویژه در طراحی جداسازهای پایه).',
      'بخش 3.10 و 3.11 (میرایی مستقل از نرخ و اصطکاک کولمب تحت بار هارمونیک — ص 105–113): در بسیاری از مصالح جامد، انرژی مستهلک‌شده در هر چرخه مستقل از بسامد $\\omega$ است ($E_D = \\pi \\eta k u_o^2$) که ضریب اتلاف $\\eta$ (میرایی هیسترتیک/سازه‌ای) را تعریف می‌کند و در تشدید با $\\zeta = \\eta/2$ هم‌ارز است. در اصطکاک کولمب تحت بار هارمونیک، از طریق میرایی معادل می‌توان پاسخ ماندگار را تقریب زد؛ اما اگر نیروی تحریک از حد بحرانی $p_o > (4/\\pi)F$ بیشتر شود، اصطکاک خشک دیگر قادر به مهار تشدید نیست و دامنه نامحدود رشد می‌کند!',
      'بخش 3.12 و 3.13 (سری فوریه و پاسخ به نیروی تناوبی دلخواه — ص 114–118): هر نیروی تناوبی با دوره $T_p$ را می‌توان به صورت جمع یک جمله ثابت $a_0$ و بی‌نهایت موج سینوسی و کسینوسی با بسامدهای $\\omega_j = j(2\\pi/T_p)$ بسط داد (سری فوریه). در سیستم خطی، با اصل برهم‌نهی پاسخ ماندگار هر هارمونیک جداگانه محاسبه و جمع می‌شود؛ بنابراین حتی اگر بسامد اصلی بار با $\\omega_n$ برابر نباشد، هم‌فرکانسی هارمونیک دوم یا سوم با $\\omega_n$ می‌تواند تشدید خطرناک ایجاد کند.',
      'ضمیمه ۳ (کاغذ نمودار لگاریتمی چهارطرفه — ص 118–119): چون $R_v = \\beta R_d$ و $R_a = \\beta^2 R_d$، با گرفتن لگاریتم داریم $\\log R_v = \\log R_d + \\log\\beta$ و $\\log R_v = \\log R_a - \\log\\beta$. بنابراین روی یک نمودار لگاریتمی با محور افقی $\\beta$ و محور عمودی $R_v$، خطوط با شیب $-45^\\circ$ مقادیر ثابت $R_d$ و خطوط با شیب $+45^\\circ$ مقادیر ثابت $R_a$ را نمایش می‌دهند. همین هندسه چهارطرفه اساس نمایش سه‌گانه $D\\text{–}V\\text{–}A$ طیف پاسخ زلزله در فصل ۶ است.',
    ],
    conceptualExplanationEn: [
      'Sec. 3.1–3.2 (Undamped & Damped Harmonic Response, pp. 66–85): Total motion combines decaying transient and persistent steady-state components. Amplification factors satisfy $R_v=\\beta R_d$ and $R_a=\\beta^2 R_d$ with resonant peak $R_d(1)=1/(2\\zeta)$ and $90^\\circ$ phase lag.',
      'Sec. 3.3–3.4 (Shakers & Half-Power Bandwidth, pp. 85–90): Rotating eccentric masses excite force proportional to $\\omega^2$; half-power frequencies at $1/\\sqrt{2}$ peak yield $\\zeta \\approx (f_b-f_a)/(2f_n)$.',
      'Sec. 3.5–3.7 (Vibration Isolation & Measuring Instruments, pp. 90–99): Transmissibility $TR < 1$ requires $\\beta > \\sqrt{2}$, where higher damping actually worsens isolation. High-$\\omega_n$ sensors with $\\zeta\\approx 0.7$ act as accelerometers; low-$\\omega_n$ sensors act as displacement seismometers.',
      'Sec. 3.8–3.11 (Hysteresis Energy, $\\zeta_{\\text{eq}}$, Rate-Independent & Coulomb Damping, pp. 99–113): Equating cycle energy yields $\\zeta_{\\text{eq}} = E_D/(4\\pi E_{So})$. Rate-independent damping matches $\\zeta=\\eta/2$ at resonance, whereas Coulomb friction fails to bound resonance if $p_o > (4/\\pi)F$.',
      'Sec. 3.12–3.13 & Appendix 3 (Fourier Series & Four-Way Log Paper, pp. 114–119): Periodic forces decompose into harmonic series superposed linearly; four-way log paper plots $R_d, R_v, R_a$ simultaneously via $\\pm 45^\\circ$ axes.',
    ],
    definitions: [
      {
        termFa: 'نسبت بسامد ($\\beta = \\omega/\\omega_n$)',
        termEn: 'Frequency Ratio ($\\beta = \\omega/\\omega_n$)',
        defFa: 'نسبت بسامد نیروی هارمونیک به بسامد طبیعی سازه؛ مقدار $\\beta = 1$ نقطه تشدید است.',
        defEn: 'Ratio of forcing frequency to natural frequency; $\\beta=1$ defines resonance.',
      },
      {
        termFa: 'ضرایب پاسخ تغییرمکان، سرعت و شتاب ($R_d, R_v, R_a$)',
        termEn: 'Response Amplification Factors ($R_d, R_v, R_a$)',
        defFa: 'نسبت‌های بی‌بعد دامنه دینامیکی به پاسخ استاتیکی متناظر با روابط $R_v = \\beta R_d$ و $R_a = \\beta^2 R_d$.',
        defEn: 'Dimensionless dynamic-to-static ratios linked by $R_v = \\beta R_d$ and $R_a = \\beta^2 R_d$.',
      },
      {
        termFa: 'پهنای باند نیم‌توان (Half-Power Bandwidth)',
        termEn: 'Half-Power Bandwidth',
        defFa: 'فاصله فرکانسی میان دو نقطه اطراف تشدید که دامنه پاسخ در آن‌ها برابر $1/\\sqrt{2}$ مقدار قله است؛ برای استخراج آزمایشگاهی $\\zeta$ به کار می‌رود.',
        defEn: 'Frequency span between the two $1/\\sqrt{2}$-peak points used to measure $\\zeta$.',
      },
      {
        termFa: 'ضریب انتقال‌پذیری ($TR$)',
        termEn: 'Transmissibility ($TR$)',
        defFa: 'نسبت نیروی منتقل‌شده به تکیه‌گاه به دامنه نیروی ماشین (یا نسبت شتاب کل تجهیز به شتاب زمین).',
        defEn: 'Ratio of transmitted support force to applied machine force (or total equipment motion to base motion).',
      },
      {
        termFa: 'میرایی ویسکوز معادل ($\\zeta_{\\text{eq}}$)',
        termEn: 'Equivalent Viscous Damping ($\\zeta_{\\text{eq}}$)',
        defFa: 'نسبت میرایی ویسکوزی که در هر چرخه دقیقاً برابر با انرژی مستهلک‌شده $E_D$ در آزمایش چرخه‌ای سازه انرژی تلف کند: $\\zeta_{\\text{eq}} = E_D/(4\\pi E_{So})$.',
        defEn: 'Viscous damping ratio matching cyclic hysteresis energy dissipation: $\\zeta_{\\text{eq}} = E_D/(4\\pi E_{So})$.',
      },
    ],
    formulas: [
      {
        nameFa: 'ضریب بزرگنمایی دینامیکی و زاویه فاز (بخش 3.2)',
        nameEn: 'Deformation Response Factor & Phase Angle (Sec. 3.2)',
        latex: 'R_d = \\frac{u_o}{(u_{\\text{st}})_o} = \\frac{1}{\\sqrt{(1-\\beta^2)^2 + (2\\zeta\\beta)^2}},\\qquad \\phi = \\tan^{-1}\\!\\left(\\frac{2\\zeta\\beta}{1-\\beta^2}\\right),\\qquad \\beta = \\frac{\\omega}{\\omega_n}',
        symbolsFa: '$(u_{\\text{st}})_o = p_o/k$: تغییرمکان استاتیکی، $\\phi \\in [0^\\circ, 180^\\circ]$: تأخیر فاز پاسخ نسبت به نیرو.',
        symbolsEn: '$(u_{\\text{st}})_o = p_o/k$: static deflection; $\\phi\\in[0^\\circ,180^\\circ]$: phase lag.',
      },
      {
        nameFa: 'ارتباط سه‌گانه $R_d, R_v, R_a$ و قله تشدید (بخش 3.2 و ضمیمه ۳)',
        nameEn: 'Tripartite Relations & Resonant Peak (Sec. 3.2 & App. 3)',
        latex: 'R_v = \\beta R_d,\\qquad R_a = \\beta^2 R_d,\\qquad R_d(\\beta=1) = \\frac{1}{2\\zeta}',
        symbolsFa: 'بیشینه دقیق $R_d$ در $\\beta = \\sqrt{1-2\\zeta^2}$ و بیشینه $R_a$ در $\\beta = 1/\\sqrt{1-2\\zeta^2}$ رخ می‌دهد.',
        symbolsEn: 'Exact $R_d$ peak occurs at $\\sqrt{1-2\\zeta^2}$ and $R_a$ peak at $1/\\sqrt{1-2\\zeta^2}$.',
      },
      {
        nameFa: 'روش پهنای باند نیم‌توان (بخش 3.4)',
        nameEn: 'Half-Power Bandwidth Damping Formula (Sec. 3.4)',
        latex: '\\zeta \\approx \\frac{f_b - f_a}{2\\,f_n} = \\frac{\\omega_b - \\omega_a}{2\\,\\omega_n}',
        symbolsFa: '$f_a, f_b$: دو بسامد در ارتفاع $u_o/\\sqrt{2}$ در دو سوی بسامد تشدید $f_n$.',
        symbolsEn: '$f_a, f_b$: half-power frequencies bracketing resonant frequency $f_n$.',
      },
      {
        nameFa: 'ضریب انتقال‌پذیری و جداسازی ارتعاش (بخش 3.5 و 3.6)',
        nameEn: 'Force & Motion Transmissibility (Sec. 3.5–3.6)',
        latex: 'TR = \\frac{f_{To}}{p_o} = \\frac{u_o^t}{u_{go}} = \\sqrt{\\frac{1 + (2\\zeta\\beta)^2}{(1-\\beta^2)^2 + (2\\zeta\\beta)^2}}',
        symbolsFa: 'برای کاهش انتقال نیرو ($TR < 1$) لازم است $\\beta = \\omega/\\omega_n > \\sqrt{2}$.',
        symbolsEn: 'Isolation ($TR<1$) requires $\\beta = \\omega/\\omega_n > \\sqrt{2}$.',
      },
      {
        nameFa: 'انرژی مستهلک‌شده در چرخه و میرایی ویسکوز معادل (بخش 3.8 و 3.9)',
        nameEn: 'Cyclic Dissipated Energy & Equivalent Viscous Damping (Sec. 3.8–3.9)',
        latex: 'E_D = \\pi c\\,\\omega\\,u_o^2,\\qquad E_{So} = \\frac{1}{2}k\\,u_o^2,\\qquad \\zeta_{\\text{eq}} = \\frac{1}{4\\pi}\\frac{E_D}{E_{So}}',
        symbolsFa: '$E_D$: مساحت حلقه هیسترزیس در یک چرخه کامل، $E_{So}$: انرژی کرنشی بیشینه در دامنه $u_o$.',
        symbolsEn: '$E_D$: area enclosed by one hysteresis loop; $E_{So}$: peak strain energy at amplitude $u_o$.',
      },
      {
        nameFa: 'سری فوریه نیروی تناوبی با دوره $T_p$ (بخش 3.12)',
        nameEn: 'Fourier Series Representation of Periodic Force (Sec. 3.12)',
        latex: 'p(t) = a_0 + \\sum_{j=1}^{\\infty}\\left(a_j\\cos\\omega_j t + b_j\\sin\\omega_j t\\right),\\qquad \\omega_j = j\\frac{2\\pi}{T_p}',
        symbolsFa: '$a_0 = \\frac{1}{T_p}\\int_0^{T_p} p(t)dt$، ضرایب $a_j, b_j$ سهم هر هارمونیک $j$ را مشخص می‌کنند.',
        symbolsEn: '$a_0$: mean force; $a_j, b_j$: $j$-th harmonic amplitudes.',
      },
    ],
    units: [
      {
        quantityFa: 'انرژی مستهلک‌شده ($E_D$) و انرژی کرنشی ($E_{So}$)',
        quantityEn: 'Cyclic Dissipated ($E_D$) & Strain Energy ($E_{So}$)',
        siUnit: 'J (N·m) یا kN·m',
        noteFa: 'در فرمول $\\zeta_{\\text{eq}} = E_D/(4\\pi E_{So})$ کافی است هر دو انرژی هم‌واحد باشند.',
        noteEn: 'Any matching energy unit cancels in the dimensionless ratio $E_D/(4\\pi E_{So})$.',
      },
      {
        quantityFa: 'زاویه فاز ($\\phi$)',
        quantityEn: 'Phase Angle ($\\phi$)',
        siUnit: 'deg یا rad',
        noteFa: 'وقتی $\\beta > 1$ باشد، مخرج $(1-\\beta^2)$ منفی است و $\\phi$ در ربع دوم ($90^\\circ < \\phi \\le 180^\\circ$) قرار می‌گیرد.',
        noteEn: 'For $\\beta > 1$, $(1-\\beta^2) < 0$ places $\\phi$ in the second quadrant ($90^\\circ$ to $180^\\circ$).',
      },
    ],
    workedExample: {
      titleFa: 'تحلیل پاسخ هارمونیک، جداسازی ارتعاش کمپرسور و مقایسه اثر میرایی',
      titleEn: 'Compressor Vibration Isolation Design & Damping Sensitivity',
      givenFa:
        'یک کمپرسور صنعتی به جرم $m = 4.0\\;\\text{t}$ با سرعت کاری $f = 20\\;\\text{Hz}$ ($\\omega = 40\\pi = 125.66\\;\\text{rad/s}$) کار می‌کند. می‌خواهیم با پایه‌های جداساز نئوپرنی ($\\zeta = 0.05$) ضریب انتقال نیرو به کف سالن کمتر از $TR \\le 0.15$ شود. (الف) سختی کل جداساز را برای $\\beta = 3.0$ طراحی کنید. (ب) نشان دهید اگر میرایی جداساز به اشتباه به $\\zeta = 0.40$ افزایش یابد، چه اتفاقی برای $TR$ می‌افتد.',
      givenEn:
        'A $4.0\\;\\text{t}$ compressor operates at $f=20\\;\\text{Hz}$ ($\\omega=125.66\\;\\text{rad/s}$). Design neoprene isolators ($\\zeta=0.05$) at $\\beta=3.0$ to satisfy $TR\\le 0.15$, and evaluate the penalty if $\\zeta$ increases to $0.40$.',
      steps: [
        {
          fa: 'گام ۱ — تعیین بسامد طبیعی هدف و سختی کل پایه‌های جداساز در $\\beta = 3.0$:',
          en: 'Step 1 — Target natural frequency and total isolator stiffness at $\\beta=3.0$:',
          latex: '\\omega_n = \\frac{\\omega}{\\beta} = \\frac{125.66}{3.0} = 41.89\\;\\text{rad/s}\\;(f_n = 6.67\\;\\text{Hz}),\\qquad k = m\\omega_n^2 = 4.0(41.89)^2 = 7019\\;\\text{kN/m}',
        },
        {
          fa: 'گام ۲ — محاسبه ضریب انتقال‌پذیری $TR$ برای $\\zeta = 0.05$ ($2\\zeta\\beta = 0.30$):',
          en: 'Step 2 — Transmissibility $TR$ at $\\zeta = 0.05$ ($2\\zeta\\beta=0.30$):',
          latex: 'TR = \\sqrt{\\frac{1 + 0.30^2}{(1-3^2)^2 + 0.30^2}} = \\sqrt{\\frac{1.09}{64.09}} = 0.1304 \\le 0.15\\;\\checkmark',
        },
        {
          fa: 'گام ۳ — بررسی اثر افزایش میرایی به $\\zeta = 0.40$ ($2\\zeta\\beta = 2.40$) در همان $\\beta = 3.0$:',
          en: 'Step 3 — Effect of increasing damping to $\\zeta=0.40$ ($2\\zeta\\beta=2.40$):',
          latex: 'TR_{\\zeta=0.40} = \\sqrt{\\frac{1 + 2.40^2}{64 + 2.40^2}} = \\sqrt{\\frac{6.76}{69.76}} = 0.3113\\;(\\text{بدتر شدن } 2.4\\text{ برابری!})',
        },
      ],
      answerFa:
        'سختی کل جداساز $k = 7019\\;\\text{kN/m}$ با $\\zeta = 0.05$ تنها $13.0\\%$ نیروی ماشین را به کف منتقل می‌کند (۸۷٪ جداسازی). افزایش بی‌رویه میرایی به $40\\%$ انتقال نیرو را به $31.1\\%$ افزایش می‌دهد و عملکرد جداسازی را تخریب می‌کند.',
      answerEn:
        'Total isolator stiffness $k=7019\\;\\text{kN/m}$ with $\\zeta=5\\%$ achieves $TR=0.130$ (87% isolation), whereas $\\zeta=40\\%$ degrades $TR$ to $0.311$.',
    },
    diagramType: 'seis_sdof_resonance',
    diagramCaptionFa: 'منحنی‌های پاسخ فرکانسی $R_d(\\beta)$، زاویه فاز $\\phi(\\beta)$ و ضریب انتقال‌پذیری $TR(\\beta)$ برای مقادیر مختلف $\\zeta$.',
    diagramCaptionEn: 'Frequency-response curves $R_d(\\beta)$, phase angle $\\phi(\\beta)$, and transmissibility $TR(\\beta)$.',
    commonMistakesFa: [
      'افزودن میرایی زیاد در ناحیه جداسازی ارتعاش ($\\beta > \\sqrt{2}$) به خیال بهبود عملکرد، در حالی که میرایی در این ناحیه نیروی انتقالی را افزایش می‌دهد.',
      'تفسیر منفی‌شدن $\\tan\\phi$ در $\\beta > 1$ به‌عنوان زاویه منفی؛ در حالی که زاویه فاز بین $90^\\circ$ و $180^\\circ$ است ($\\phi = 180^\\circ - |\\arctan|$).',
      'نادیده‌گرفتن هارمونیک‌های بالاتر در بارهای تناوبی غیرسینوسی (بخش 3.13) که ممکن است با $\\omega_n$ تشدید شوند.',
    ],
    commonMistakesEn: [
      'Over-damping vibration isolators in the $\\beta > \\sqrt{2}$ isolation band, which raises $TR$.',
      'Misreading negative $\\tan\\phi$ for $\\beta>1$ as a negative angle instead of a second-quadrant angle ($90^\\circ\\text{–}180^\\circ$).',
      'Ignoring higher Fourier harmonics of non-sinusoidal periodic loads.',
    ],
    practicalNotesFa: [
      'شتاب‌نگارهای لرزه‌ای با بسامد طبیعی بالا ($f_n \\ge 25\\text{–}50\\;\\text{Hz}$) و میرایی نزدیک به $\\zeta \\approx 0.70$ ساخته می‌شوند تا در گستره بسامدی زلزله ($0.1\\text{–}15\\;\\text{Hz}$) خطای دامنه کمتر از ۲٪ و تأخیر زمانی تقریباً خطی داشته باشند.',
      'رابطه $\\zeta_{\\text{eq}} = E_D/(4\\pi E_{So})$ پایه آزمون‌های کنترل کیفیت جداسازهای هسته سربی (LRB) و میراگرهای هیسترتیک در آزمایشگاه سازه است.',
    ],
    practicalNotesEn: [
      'Strong-motion accelerometers select high $f_n$ and $\\zeta \\approx 0.70$ to maintain flat gain and linear phase across earthquake frequencies.',
      '$\\zeta_{\\text{eq}} = E_D/(4\\pi E_{So})$ is the core lab metric for qualifying LRB isolators and hysteretic dampers.',
    ],
    exercises: [
      {
        id: 'ch03_ex1',
        questionFa: 'در یک سیستم با $m=20\\;\\text{t}$، $k=8000\\;\\text{kN/m}$ و $\\zeta=0.05$ تحت بار $p(t)=40\\sin(16t)\\;\\text{kN}$، دامنه ماندگار $u_o$ و زاویه فاز $\\phi$ را بیابید.',
        questionEn: 'For $m=20\\;\\text{t}$, $k=8000\\;\\text{kN/m}$, $\\zeta=0.05$, and $p(t)=40\\sin(16t)\\;\\text{kN}$, find steady-state $u_o$ and $\\phi$.',
        solutionFa: '$\\omega_n = \\sqrt{8000/20} = 20\\;\\text{rad/s}$ پس $\\beta = 16/20 = 0.80$. تغییرمکان استاتیکی $(u_{\\text{st}})_o = 40/8000 = 5.0\\;\\text{mm}$. ضریب $R_d = [(1-0.64)^2 + (0.08)^2]^{-1/2} = 1/\\sqrt{0.136} = 2.712$، پس $u_o = 13.56\\;\\text{mm}$ و $\\phi = \\tan^{-1}(0.08/0.36) = 12.53^\\circ$.',
        solutionEn: '$\\omega_n=20\\;\\text{rad/s}$, $\\beta=0.80$, $(u_{\\text{st}})_o=5\\;\\text{mm}$, $R_d=2.712$, $u_o=13.56\\;\\text{mm}$, $\\phi=12.53^\\circ$.',
        solutionLatex: 'R_d = \\frac{1}{\\sqrt{0.36^2 + 0.08^2}} = 2.712,\\quad u_o = 13.56\\;\\text{mm},\\quad \\phi = 12.53^\\circ',
      },
      {
        id: 'ch03_ex2',
        questionFa: 'در آزمایش چرخه‌ای یک قاب در دامنه $u_o = 30\\;\\text{mm}$، نیروی بیشینه $f_{So} = 180\\;\\text{kN}$ و مساحت حلقه هیسترزیس $E_D = 4.24\\;\\text{kN}\\cdot\\text{m}$ اندازه‌گیری شده است. میرایی ویسکوز معادل $\\zeta_{\\text{eq}}$ چقدر است؟',
        questionEn: 'A cyclic test at $u_o=30\\;\\text{mm}$ measures $f_{So}=180\\;\\text{kN}$ and hysteresis area $E_D=4.24\\;\\text{kN}\\cdot\\text{m}$. Find $\\zeta_{\\text{eq}}$.',
        solutionFa: 'انرژی کرنشی بیشینه $E_{So} = \\frac{1}{2}(180)(0.030) = 2.70\\;\\text{kN}\\cdot\\text{m}$ است. بنابراین $\\zeta_{\\text{eq}} = \\frac{4.24}{4\\pi(2.70)} = 0.125 = 12.5\\%$.',
        solutionEn: '$E_{So}=0.5(180)(0.030)=2.70\\;\\text{kN}\\cdot\\text{m}$, giving $\\zeta_{\\text{eq}}=4.24/(4\\pi\\times 2.70)=12.5\\%$.',
        solutionLatex: '\\zeta_{\\text{eq}} = \\frac{4.24}{4\\pi(2.70)} = 0.125 = 12.5\\%',
      },
    ],
    summaryFa:
      'فصل ۳ چوپرا پاسخ هارمونیک و تناوبی را با ضرایب $R_d, R_v, R_a$، پهنای نیم‌توان، جداسازی ارتعاش ($\\beta > \\sqrt{2}$)، فیزیک شتاب‌نگار ($\\zeta \\approx 0.70$)، میرایی معادل $\\zeta_{\\text{eq}} = E_D/(4\\pi E_{So})$، سری فوریه و نمودار لگاریتمی چهارطرفه پوشش می‌دهد.',
    summaryEn:
      'Chapter 3 covers harmonic/periodic response ($R_d, R_v, R_a$), half-power bandwidth, vibration isolation ($\\beta>\\sqrt{2}$), seismic instruments, equivalent viscous damping, Fourier series, and four-way log plots.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 3 & Appendix 3, pp. 65–123. [منبع اصلی]',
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
        chapterNumber: 3,
        pages: '65–123',
        chapterAppendix: 'Appendix 3: Four-Way Logarithmic Graph Paper (pp. 118–119)',
        phaseStatus: 'full_content',
        targetContentPhase: 3,
      },
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'مثال پایه',
          levelEn: 'Basic',
          standardBasisFa: 'چوپرا، بخش 3.2',
          standardBasisEn: 'Chopra Sec. 3.2',
          titleFa: 'بزرگنمایی در تشدید با $\\zeta = 5\\%$ و $2\\%$',
          titleEn: 'Resonant Amplification at 5% vs. 2% Damping',
          givenFa: 'یک قاب تحت بار هارمونیک با تغییرمکان استاتیکی $(u_{\\text{st}})_o = 4\\;\\text{mm}$ در حالت تشدید ($\\beta=1$) قرار می‌گیرد.',
          givenEn: 'A frame with $(u_{\\text{st}})_o = 4\\;\\text{mm}$ is excited at exact resonance ($\\beta=1$).',
          assumptionsFa: ['پاسخ ماندگار هارمونیک.'],
          assumptionsEn: ['Steady-state harmonic motion.'],
          steps: [
            { fa: 'برای $\\zeta = 5\\%$: $R_d = 1/(2\\times 0.05) = 10 \\implies u_o = 40\\;\\text{mm}$.', en: 'At $5\\%$: $R_d=10 \\implies u_o=40\\;\\text{mm}$.', latex: 'u_{o,5\\%} = 10 \\times 4 = 40\\;\\text{mm}' },
            { fa: 'برای $\\zeta = 2\\%$: $R_d = 1/(2\\times 0.02) = 25 \\implies u_o = 100\\;\\text{mm}$.', en: 'At $2\\%$: $R_d=25 \\implies u_o=100\\;\\text{mm}$.', latex: 'u_{o,2\\%} = 25 \\times 4 = 100\\;\\text{mm}' },
          ],
          answerFa: 'کاهش میرایی از ۵٪ به ۲٪ دامنه تشدید را ۲.۵ برابر می‌کند ($40$ به $100\\;\\text{mm}$).',
          answerEn: 'Lowering damping from 5% to 2% raises resonant amplitude 2.5-fold.',
        },
        {
          level: 'intermediate',
          levelFa: 'مثال متوسط',
          levelEn: 'Intermediate',
          standardBasisFa: 'چوپرا، بخش 3.4',
          standardBasisEn: 'Chopra Sec. 3.4',
          titleFa: 'تعیین میرایی از پهنای باند نیم‌توان',
          titleEn: 'Damping from Half-Power Bandwidth',
          givenFa: 'بسامد تشدید $f_n = 2.50\\;\\text{Hz}$ و دو نقطه نیم‌توان $f_a = 2.40\\;\\text{Hz}$ و $f_b = 2.60\\;\\text{Hz}$ ثبت شده‌اند.',
          givenEn: 'Measured $f_n=2.50\\;\\text{Hz}$, $f_a=2.40\\;\\text{Hz}$, $f_b=2.60\\;\\text{Hz}$.',
          assumptionsFa: ['میرایی کم ($\\zeta < 0.15$).'],
          assumptionsEn: ['Light damping ($\\zeta < 0.15$).'],
          steps: [
            { fa: 'اعمال فرمول پهنای نیم‌توان:', en: 'Apply half-power formula:', latex: '\\zeta = \\frac{f_b - f_a}{2f_n} = \\frac{2.60 - 2.40}{2(2.50)} = 0.040 = 4.0\\%' },
          ],
          answerFa: 'نسبت میرایی سازه برابر $4.0\\%$ است.',
          answerEn: 'Damping ratio $\\zeta = 4.0\\%$.',
        },
        {
          level: 'advanced',
          levelFa: 'مثال پیشرفته',
          levelEn: 'Advanced',
          standardBasisFa: 'چوپرا، بخش 3.11 و 3.13',
          standardBasisEn: 'Chopra Sec. 3.11 & 3.13',
          titleFa: 'آستانه واگرایی تشدید در سیستم دارای اصطکاک کولمب',
          titleEn: 'Unbounded Resonance Threshold under Coulomb Friction',
          givenFa: 'سیستمی با نیروی اصطکاک خشک $F = 20\\;\\text{kN}$ تحت نیروی هارمونیک تشدیدی ($\\omega = \\omega_n$) با دامنه $p_o$ است. بیشینه $p_o$ مجاز برای باقی‌ماندن دامنه محدود چقدر است؟',
          givenEn: 'A system with dry friction $F=20\\;\\text{kN}$ faces resonant harmonic load $p_o\\sin\\omega_n t$. What is the maximum $p_o$ for bounded response?',
          assumptionsFa: ['عدم وجود میرایی ویسکوز ($c=0$).'],
          assumptionsEn: ['Zero viscous damping.'],
          steps: [
            { fa: 'برابری کار نیروی هارمونیک در هر چرخه ($\\pi p_o u_o$) با انرژی مستهلک‌شده کولمب ($4 F u_o$):', en: 'Equate input work $\\pi p_o u_o$ to friction loss $4 F u_o$:', latex: 'p_{o,\\text{cr}} = \\frac{4}{\\pi}F = 1.2732 \\times 20 = 25.46\\;\\text{kN}' },
          ],
          answerFa: 'اگر $p_o > 25.46\\;\\text{kN}$ باشد، کار ورودی در هر چرخه بیش از اتلاف اصطکاک است و دامنه بدون کران رشد می‌کند.',
          answerEn: 'For $p_o > 25.46\\;\\text{kN}$, energy input exceeds friction loss every cycle and amplitude grows without bound.',
        },
      ],
      tieredExercises: [
        {
          id: 'ch03_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'برای آنکه یک شتاب‌نگار لرزه‌ای بتواند شتاب زمین را با کمترین اعوجاج در بازه بسامدی زلزله ثبت کند، نسبت میرایی بهینه آن چقدر انتخاب می‌شود؟',
          questionEn: 'What optimal damping ratio is selected for strong-motion accelerometers to keep gain flat across earthquake frequencies?',
          optionsFa: ['$\\zeta \\approx 0.02$', '$\\zeta \\approx 0.05$', '$\\zeta \\approx 0.70$', '$\\zeta \\approx 2.0$'],
          optionsEn: ['$\\zeta \\approx 0.02$', '$\\zeta \\approx 0.05$', '$\\zeta \\approx 0.70$', '$\\zeta \\approx 2.0$'],
          correctIndex: 2,
          solutionFa: 'مطابق بخش 3.7 چوپرا، مقدار $\\zeta \\approx 0.70$ (حدود $1/\\sqrt{2}$) منحنی $R_d(\\beta)$ را تا حدود $\\beta = 0.6$ تقریباً کاملاً مسطح و نزدیک به $1.0$ نگه می‌دارد.',
          solutionEn: 'Around $\\zeta \\approx 0.70$, $R_d(\\beta)$ stays nearly flat at $1.0$ up to $\\beta \\approx 0.6$.',
        },
      ],
    },
  },

  // ============================================================================
  // CHAPTER 4 — Response to Arbitrary, Step, and Pulse Excitations
  // Covers Sec. 4.1–4.12 (pp. 125–163)
  // ============================================================================
  f7_ch04: {
    subtopicId: 'f7_ch04',
    facultyId: 'fac07',
    code: 'CE-714',
    titleFa: 'فصل ۴ چوپرا: پاسخ به تحریک دلخواه، پله‌ای و پالسی (دوهامل و طیف شوک)',
    titleEn: 'Chopra Ch. 4: Response to Arbitrary, Step, and Pulse Excitations (Duhamel & Shock Spectra)',
    prerequisitesFa: [
      'ارتعاش آزاد از فصل ۲ و حل کلاسیک معادلات دیفرانسیل از فصل ۳',
      'آشنایی مقدماتی با انتگرال‌گیری معین و مفهوم مساحت زیر نمودار نیرو–زمان (ضربه $\\mathcal{I} = \\int p\\,dt$)',
    ],
    prerequisitesEn: [
      'Free vibration (Ch. 2) and classical ODE solutions (Ch. 3)',
      'Definite integration and force–time impulse $\\mathcal{I} = \\int p\\,dt$',
    ],
    learningObjectivesFa: [
      'استخراج تابع پاسخ ضربه واحد $h(t)$ و ساخت انتگرال کانولوشن دوهامل برای هر بار دلخواه خطی (بخش‌های 4.1 و 4.2).',
      'تحلیل پاسخ به نیروی پله‌ای ($R_d = 2$ در حالت نامیرا)، نیروی شیب‌دار و نیروی پله‌ای با زمان صعود محدود $t_r$ (بخش‌های 4.3 تا 4.5).',
      'حل دومرحله‌ای (فاز اجباری + فاز ارتعاش آزاد) و رسم طیف شوک برای پالس‌های مستطیلی، نیم‌سینوسی و مثلثی متقارن (بخش‌های 4.6 تا 4.9).',
      'تبیین تقریب ضربه خالص برای پالس‌های کوتاه ($t_d/T_n < 1/4$)، چرایی اثر ناچیز میرایی در بارهای پالسی کوتاه و تعمیم نتایج به پالس‌های حرکت زمین (بخش‌های 4.10 تا 4.12).',
    ],
    learningObjectivesEn: [
      'Derive unit-impulse response $h(t)$ and Duhamel’s convolution integral for arbitrary linear loading (Sec. 4.1–4.2).',
      'Analyze step force ($R_d=2$ undamped), ramp force, and finite-rise-time step excitations (Sec. 4.3–4.5).',
      'Solve forced and free-vibration phases and build shock spectra for rectangular, half-sine, and symmetrical triangular pulses (Sec. 4.6–4.9).',
      'Apply the pure-impulse approximation for short pulses ($t_d/T_n < 1/4$), explain minor damping effects on shock peaks, and extend results to ground-motion pulses (Sec. 4.10–4.12).',
    ],
    introductionFa:
      'انفجار، برخورد موج، سقوط بار، یا پالس پرانرژی یک زلزله نزدیک‌گسل نه سینوسی هستند و نه برای همیشه ادامه می‌یابند؛ بلکه بارهایی کوتاه‌مدت یا دلخواه‌اند. فصل چهارم کتاب چوپرا (صفحات ۱۲۵ تا ۱۶۳) ابتدا نشان می‌دهد چگونه هر بار دلخواهی را با جمع بی‌نهایت ضربه ریز (انتگرال دوهامل) حل کنیم، و سپس پاسخ دقیق سازه به بارهای پله‌ای و پالس‌های مستطیلی، نیم‌سینوسی و مثلثی را در قالب «طیف شوک» تحلیل می‌کند.',
    introductionEn:
      'Blasts, impacts, wave slams, and near-fault velocity pulses are short, non-periodic excitations. Chapter 4 (pp. 125–163) introduces Duhamel’s integral by superposing infinitesimal impulses and constructs analytical shock spectra for step, ramp, rectangular, half-sine, and triangular pulses.',
    conceptualExplanationFa: [
      'بخش 4.1 (پاسخ به ضربه واحد — ص 126–127): اگر ضربه بسیار کوتاهی با مساحت $\\mathcal{I} = \\int p\\,dt$ به جرم ساکن وارد شود، تغییرمکان اولیه عملاً صفر اما سرعت اولیه بلافاصله برابر $\\dot{u}(0^+) = \\mathcal{I}/m$ می‌شود. پس حرکت بعدی صرفاً یک ارتعاش آزاد با شرایط اولیه $(0, \\mathcal{I}/m)$ است! برای ضربه واحد ($\\mathcal{I}=1$)، پاسخ برابر $h(t) = \\frac{1}{m\\omega_D}e^{-\\zeta\\omega_n t}\\sin\\omega_D t$ (و در حالت نامیرا $\\frac{1}{m\\omega_n}\\sin\\omega_n t$) است.',
      'بخش 4.2 (پاسخ به نیروی دلخواه و انتگرال دوهامل — ص 127–129): هر نیروی دلخواه $p(\\tau)$ را می‌توان به نوارهای عمودی بی‌نهایت باریک با ضربه $p(\\tau)\\,d\\tau$ تقسیم کرد. در سیستم «خطی»، پاسخ در زمان $t$ برابر مجموع (انتگرال) اثر تمام ضربه‌های گذشته از $\\tau=0$ تا $\\tau=t$ است: $u(t) = \\int_0^t p(\\tau)h(t-\\tau)\\,d\\tau$. این انتگرال فقط برای سیستم‌های خطی معتبر است.',
      'بخش 4.3 و 4.4 (نیروی پله‌ای و شیب‌دار — ص 129–132): اگر بار $p_o$ ناگهانی ($t_r=0$) اعمال شود و ثابت بماند (نیروی پله‌ای)، سیستم نامیرا حول تغییرمکان استاتیکی $(u_{\\text{st}})_o = p_o/k$ نوسان کرده و در $t = T_n/2$ به «دقیقاً دو برابر» تغییرمکان استاتیکی می‌رسد ($R_d = 2.0$)! در نیروی شیب‌دار $p(t)=p_o(t/t_r)$، تغییرمکان با نوسانی کوچک پیرامون خط استاتیکی رشد می‌کند.',
      'بخش 4.5 (نیروی پله‌ای با زمان صعود محدود $t_r$ — ص 132–135): وقتی بار طی زمان $t_r$ به صورت خطی از صفر به $p_o$ می‌رسد و سپس ثابت می‌ماند، پاسخ شدیداً به نسبت $t_r/T_n$ وابسته است: برای $t_r/T_n < 0.25$ بار تقریباً مثل پله ناگهانی ($R_d \\approx 2$) عمل می‌کند؛ اما وقتی $t_r/T_n > 3$ باشد ($R_d \\approx 1.0$) بار شبه‌استاتیکی است. یک شگفتی ریاضی: هرگاه $t_r/T_n = 1, 2, 3, \\dots$ باشد، نوسان پس از $t_r$ کاملاً حذف شده و $R_d = 1.0$ دقیق است!',
      'بخش 4.6 تا 4.9 (روش حل پالسی و پالس‌های مستطیلی، نیم‌سینوسی و مثلثی — ص 135–151): هر تحریک پالسی با مدت $t_d$ دو فاز دارد: فاز ۱ (ارتعاش اجباری در $0 \\le t \\le t_d$) و فاز ۲ (ارتعاش آزاد در $t > t_d$ با شرایط اولیه $u(t_d)$ و $\\dot{u}(t_d)$). بیشینه مطلق پاسخ می‌تواند بسته به نسبت $t_d/T_n$ در فاز اول یا در فاز ارتعاش آزاد رخ دهد. نمودار $R_d = u_o/(u_{\\text{st}})_o$ بر حسب $t_d/T_n$ «طیف شوک» نام دارد: برای پالس مستطیلی، از $t_d/T_n \\ge 0.5$ به بعد $R_d = 2.0$؛ برای پالس نیم‌سینوسی، قله بحرانی نزدیک $t_d/T_n \\approx 0.81$ با $R_d \\approx 1.77$ (و در $t_d/T_n = 0.5$ دقیقاً $R_d = \\pi/2 \\approx 1.571$)؛ و برای پالس مثلثی متقارن قله نزدیک $t_d/T_n \\approx 1.0$ با $R_d \\approx 1.52$ است.',
      'بخش 4.10 (اثر شکل پالس و تقریب ضربه خالص برای پالس‌های کوتاه — ص 151–154): اگر مدت پالس خیلی کوتاه باشد ($t_d/T_n < 1/4$)، بیشینه پاسخ در فاز ارتعاش آزاد رخ می‌دهد و تقریباً «مستقل از شکل پالس» بوده و فقط به مساحت کل پالس (ضربه $\\mathcal{I} = \\int_0^{t_d} p(t)\\,dt$) وابسته است: $u_o \\approx \\mathcal{I}/(m\\omega_n)$. برعکس، برای پالس‌های بلند ($t_d/T_n > 1/2$)، نرخ صعود و شکل پالس تعیین‌کننده است (پالس مستطیلی با جبهه قائم بیشترین $R_d = 2$ را دارد).',
      'بخش 4.11 و 4.12 (اثر میرایی و پالس‌های حرکت زمین — ص 154–158): چون در بار پالسی، سازه در اولین قله (پیش از سپری‌شدن حتی یک چرخه کامل) به بیشینه تغییرمکان می‌رسد، میرایی ویسکوز معمولی ($\\zeta = 2\\text{–}10\\%$) فرصت زیادی برای اتلاف انرژی ندارد و کاهش قله معمولاً ناچیز است (برخلاف تشدید هارمونیک فصل ۳!). همچنین با جایگزینی $p_o$ با $-m\\ddot{u}_{go}$ تمام طیف‌های شوک مستقیماً برای پالس‌های شتاب زمین (پیش‌درآمد تحلیل زلزله نزدیک‌گسل در فصل ۶) قابل استفاده‌اند.',
    ],
    conceptualExplanationEn: [
      'Sec. 4.1–4.2 (Unit Impulse & Duhamel Integral, pp. 126–129): An impulse $\\mathcal{I}$ imparts initial velocity $\\mathcal{I}/m$, yielding unit-impulse response $h(t)$ and linear convolution $u(t)=\\int_0^t p(\\tau)h(t-\\tau)d\\tau$.',
      'Sec. 4.3–4.5 (Step, Ramp & Finite Rise Time, pp. 129–135): Sudden step loads double static deflection ($R_d=2$ undamped); increasing rise time $t_r/T_n$ lowers dynamic amplification toward $1.0$, hitting exact $1.0$ at integer $t_r/T_n$.',
      'Sec. 4.6–4.9 (Pulse Solutions & Shock Spectra, pp. 135–151): Rectangular, half-sine, and symmetrical triangular pulses split into forced ($t\\le t_d$) and free ($t>t_d$) phases whose peak $R_d(t_d/T_n)$ forms the shock spectrum.',
      'Sec. 4.10–4.12 (Short-Pulse Impulse Limit, Damping & Ground Pulses, pp. 151–158): When $t_d/T_n < 1/4$, peak response depends solely on total impulse $\\mathcal{I}$ ($u_o\\approx \\mathcal{I}/(m\\omega_n)$); viscous damping barely reduces first-peak shock response, and replacing $p_o$ by $-m\\ddot{u}_{go}$ transfers results directly to ground-motion pulses.',
    ],
    definitions: [
      {
        termFa: 'تابع پاسخ ضربه واحد ($h(t)$)',
        termEn: 'Unit-Impulse Response Function ($h(t)$)',
        defFa: 'تغییرمکان سیستم ساکن در زمان $t$ در اثر اعمال یک ضربه لحظه‌ای با مساحت واحد در لحظه $t=0$.',
        defEn: 'Displacement at time $t$ caused by a unit impulse applied at $t=0$ from rest.',
      },
      {
        termFa: 'انتگرال دوهامل (Duhamel’s Integral)',
        termEn: 'Duhamel’s Convolution Integral',
        defFa: 'فرمول انتگرالی محاسبه پاسخ سیستم SDOF خطی به هر بار دلخواه از طریق برهم‌نهی پاسخ ضربه‌های بی‌نهایت کوچک.',
        defEn: 'Linear superposition integral evaluating response to arbitrary forcing from infinitesimal impulses.',
      },
      {
        termFa: 'طیف شوک (Shock / Pulse Response Spectrum)',
        termEn: 'Shock Spectrum',
        defFa: 'نمودار بیشینه ضریب تغییرمکان $R_d = u_o/(u_{\\text{st}})_o$ بر حسب نسبت مدت پالس به زمان تناوب سازه ($t_d/T_n$).',
        defEn: 'Plot of peak dynamic factor $R_d$ versus pulse-duration-to-period ratio $t_d/T_n$.',
      },
      {
        termFa: 'تقریب ضربه خالص (Pure Impulse Regime)',
        termEn: 'Pure Impulse Approximation',
        defFa: 'در پالس‌های کوتاه ($t_d/T_n < 1/4$)، بیشینه تغییرمکان مستقل از شکل پالس بوده و برابر $u_o \\approx \\mathcal{I}/(m\\omega_n)$ است.',
        defEn: 'For $t_d/T_n < 1/4$, peak deflection depends only on impulse area $\\mathcal{I}$: $u_o \\approx \\mathcal{I}/(m\\omega_n)$.',
      },
    ],
    formulas: [
      {
        nameFa: 'انتگرال دوهامل برای سیستم میرا و نامیرا (بخش 4.2)',
        nameEn: 'Duhamel’s Integral (Sec. 4.2)',
        latex: 'u(t) = \\frac{1}{m\\omega_D}\\int_0^t p(\\tau)\\,e^{-\\zeta\\omega_n(t-\\tau)}\\sin\\!\\left[\\omega_D(t-\\tau)\\right]\\,d\\tau',
        symbolsFa: 'برای سیستم نامیرا ($\\zeta=0$)، جمله نمایی حذف و $\\omega_D = \\omega_n$ می‌شود.',
        symbolsEn: 'For undamped systems ($\\zeta=0$), drop the exponential and set $\\omega_D=\\omega_n$.',
      },
      {
        nameFa: 'پاسخ نامیرا به نیروی پله‌ای ناگهانی (بخش 4.3)',
        nameEn: 'Undamped Response to Step Force (Sec. 4.3)',
        latex: 'u(t) = (u_{\\text{st}})_o\\left(1 - \\cos\\omega_n t\\right),\\qquad R_d = 2.0\\;(\\text{at } t = T_n/2)',
        symbolsFa: '$(u_{\\text{st}})_o = p_o/k$؛ در حضور میرایی $R_d = 1 + \\exp(-\\pi\\zeta/\\sqrt{1-\\zeta^2})$.',
        symbolsEn: 'With damping, peak factor drops slightly to $1 + \\exp(-\\pi\\zeta/\\sqrt{1-\\zeta^2})$.',
      },
      {
        nameFa: 'طیف شوک پالس مستطیلی نامیرا (بخش 4.7)',
        nameEn: 'Rectangular Pulse Shock Spectrum (Sec. 4.7)',
        latex: 'R_d = \\begin{cases} 2\\sin\\!\\left(\\pi\\dfrac{t_d}{T_n}\\right), & \\dfrac{t_d}{T_n} \\le \\dfrac{1}{2} \\\\[6pt] 2.0, & \\dfrac{t_d}{T_n} \\ge \\dfrac{1}{2} \\end{cases}',
        symbolsFa: '$t_d$: مدت پالس مستطیلی، $T_n$: زمان تناوب طبیعی سازه.',
        symbolsEn: '$t_d$: rectangular pulse duration, $T_n$: natural period.',
      },
      {
        nameFa: 'بیشینه پاسخ پالس نیم‌سینوسی در حالت $t_d/T_n = 1/2$ (بخش 4.8)',
        nameEn: 'Half-Sine Pulse Resonant Match ($t_d/T_n = 1/2$, Sec. 4.8)',
        latex: 'R_d\\!\\left(\\frac{t_d}{T_n} = \\frac{1}{2}\\right) = \\frac{\\pi}{2} \\approx 1.571',
        symbolsFa: 'بیشینه مطلق طیف شوک پالس نیم‌سینوسی حدود $1.77$ در $t_d/T_n \\approx 0.81$ رخ می‌دهد.',
        symbolsEn: 'Absolute maximum of the half-sine shock spectrum is $\\approx 1.77$ near $t_d/T_n \\approx 0.81$.',
      },
      {
        nameFa: 'تقریب ضربه خالص برای پالس‌های کوتاه (بخش 4.10)',
        nameEn: 'Short-Pulse Pure Impulse Formula (Sec. 4.10)',
        latex: 'u_o \\approx \\frac{\\mathcal{I}}{m\\omega_n},\\qquad \\mathcal{I} = \\int_0^{t_d} p(t)\\,dt\\qquad \\left(\\frac{t_d}{T_n} < \\frac{1}{4}\\right)',
        symbolsFa: '$\\mathcal{I}$: مساحت کل زیر منحنی پالس نیرو–زمان ($\\text{N}\\cdot\\text{s}$ یا $\\text{kN}\\cdot\\text{s}$).',
        symbolsEn: '$\\mathcal{I}$: total impulse area under $p(t)$ ($\\text{kN}\\cdot\\text{s}$).',
      },
    ],
    units: [
      {
        quantityFa: 'ضربه ($\\mathcal{I}$)',
        quantityEn: 'Impulse ($\\mathcal{I}$)',
        siUnit: 'N·s یا kN·s',
        noteFa: 'تقسیم $\\mathcal{I}$ ($\\text{kN}\\cdot\\text{s}$) بر $m\\omega_n$ ($\\text{t}\\cdot\\text{rad/s}$) مستقیماً متر ($\\text{m}$) می‌دهد.',
        noteEn: 'Dividing $\\mathcal{I}$ ($\\text{kN}\\cdot\\text{s}$) by $m\\omega_n$ ($\\text{t}\\cdot\\text{rad/s}$) directly yields meters.',
      },
    ],
    workedExample: {
      titleFa: 'تحلیل دیوار مقاوم در برابر انفجار با تقریب ضربه خالص و مقایسه با پالس نیم‌سینوسی',
      titleEn: 'Blast Wall Analysis via Pure-Impulse Regime & Half-Sine Shock Check',
      givenFa:
        'یک دیوار مقاوم در برابر انفجار با $m = 50\\;\\text{t}$ و $T_n = 0.60\\;\\text{s}$ تحت پالس مثلثی متقارن با اوج $p_o = 500\\;\\text{kN}$ و مدت $t_d = 0.08\\;\\text{s}$ قرار می‌گیرد. (الف) با کنترل نسبت $t_d/T_n$ بیشینه تغییرمکان و برش پایه را بیابید. (ب) نشان دهید پالس مستطیلی با همین ضربه چه پاسخی می‌دهد.',
      givenEn:
        'A blast wall ($m=50\\;\\text{t}$, $T_n=0.60\\;\\text{s}$) experiences a symmetrical triangular pulse ($p_o=500\\;\\text{kN}$, $t_d=0.08\\;\\text{s}$). Find peak deflection and base shear and compare with an equal-impulse rectangular pulse.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه $\\omega_n$، سختی $k$ و نسبت $t_d/T_n$:',
          en: 'Step 1 — Natural frequency, stiffness, and duration ratio:',
          latex: '\\omega_n = \\frac{2\\pi}{0.60} = 10.472\\;\\text{rad/s},\\quad k = m\\omega_n^2 = 5483\\;\\text{kN/m},\\quad \\frac{t_d}{T_n} = \\frac{0.08}{0.60} = 0.133 < 0.25',
        },
        {
          fa: 'گام ۲ — محاسبه مساحت پالس (ضربه کل $\\mathcal{I}$) و بیشینه تغییرمکان در رژیم ضربه خالص:',
          en: 'Step 2 — Total impulse and pure-impulse peak deflection:',
          latex: '\\mathcal{I} = \\frac{1}{2}p_o t_d = \\frac{1}{2}(500)(0.08) = 20.0\\;\\text{kN}\\cdot\\text{s} \\implies u_o \\approx \\frac{20.0}{50 \\times 10.472} = 0.0382\\;\\text{m} = 38.2\\;\\text{mm}',
        },
        {
          fa: 'گام ۳ — محاسبه برش پایه و مقایسه با پالس مستطیلی هم‌ضربه ($p_{o,\\text{rect}} = 250\\;\\text{kN}$، $t_d = 0.08\\;\\text{s}$):',
          en: 'Step 3 — Base shear and comparison with equal-impulse rectangular pulse:',
          latex: 'V_{bo} = k\\,u_o = 5483(0.0382) = 209.5\\;\\text{kN},\\qquad u_{o,\\text{rect}} = \\frac{250}{5483}\\cdot 2\\sin(0.1333\\pi) = 37.1\\;\\text{mm}',
        },
      ],
      answerFa:
        'بیشینه تغییرمکان حدود $38.2\\;\\text{mm}$ و برش پایه $209.5\\;\\text{kN}$ است. پاسخ پالس مستطیلی هم‌ضربه ($37.1\\;\\text{mm}$) کمتر از ۳٪ اختلاف دارد که مستقل‌بودن پاسخ پالس کوتاه از شکل پالس را تأیید می‌کند.',
      answerEn:
        'Peak displacement is $38.2\\;\\text{mm}$ ($V_{bo}=209.5\\;\\text{kN}$); the equal-impulse rectangular pulse gives $37.1\\;\\text{mm}$ (<3% difference).',
    },
    diagramType: 'seis_sdof_resonance',
    diagramCaptionFa: 'طیف شوک پالس‌های مستطیلی، نیم‌سینوسی و مثلثی متقارن و همگرایی هر سه در ناحیه $t_d/T_n < 1/4$.',
    diagramCaptionEn: 'Shock spectra of rectangular, half-sine, and triangular pulses converging in the short-pulse impulse regime.',
    commonMistakesFa: [
      'استفاده از انتگرال دوهامل برای سیستم‌های غیرخطی؛ انتگرال دوهامل بر اصل برهم‌نهی بنا شده و در رفتار غیرالاستیک نامعتبر است.',
      'فرض اینکه بیشینه پاسخ پالسی همیشه در زمان اعمال بار ($t \\le t_d$) اتفاق می‌افتد؛ برای پالس‌های کوتاه، بیشینه در فاز ارتعاش آزاد ($t > t_d$) رخ می‌دهد.',
      'بزرگ‌نمایی بیش از حد نقش میرایی در بارهای ضربه‌ای و انفجاری کوتاه؛ میرایی در پالس‌های کوتاه کاهش چشمگیری در قله اول ایجاد نمی‌کند.',
    ],
    commonMistakesEn: [
      'Applying Duhamel’s integral to inelastic systems (violates superposition).',
      'Checking only $t \\le t_d$ and missing the true maximum occurring during free vibration ($t > t_d$).',
      'Expecting viscous damping to drastically cut short-pulse shock peaks.',
    ],
    practicalNotesFa: [
      'در مهندسی انفجار و برخورد (Impact)، اگر سازه نسبتاً نرم باشد ($T_n > 4t_d$)، کنترل کل مساحت موج فشار (ضربه $\\mathcal{I}$) بسیار مهم‌تر از فشار پیک لحظه‌ای است.',
      'برای کاهش اثر بارهای ناگهانی (مانند بستن سریع شیر خط لوله یا رهاشدن کابل)، افزایش زمان صعود بار $t_r$ به بیش از $T_n$ می‌تواند ضریب دینامیکی را از $2.0$ به حدود $1.0$ کاهش دهد.',
    ],
    practicalNotesEn: [
      'For blast/impact on flexible structures ($T_n > 4t_d$), total impulse area governs design far more than peak overpressure.',
      'Slowing load application so $t_r > T_n$ slashes step amplification from $2.0$ down toward $1.0$.',
    ],
    exercises: [
      {
        id: 'ch04_ex1',
        questionFa: 'برج مخزن آبی با $T_n = 0.80\\;\\text{s}$ و $k = 2000\\;\\text{kN/m}$ تحت پالس نیم‌سینوسی با اوج $p_o = 120\\;\\text{kN}$ و مدت $t_d = 0.40\\;\\text{s}$ قرار می‌گیرد. بیشینه تغییرمکان و برش پایه را بیابید.',
        questionEn: 'A water tower ($T_n=0.80\\;\\text{s}$, $k=2000\\;\\text{kN/m}$) faces a half-sine pulse ($p_o=120\\;\\text{kN}$, $t_d=0.40\\;\\text{s}$). Find peak deflection and shear.',
        solutionFa: 'نسبت $t_d/T_n = 0.40/0.80 = 0.50$ است. طبق بخش 4.8، در این نسبت $R_d = \\pi/2 = 1.571$. تغییرمکان استاتیکی $120/2000 = 60\\;\\text{mm}$، پس $u_o = 1.571 \\times 60 = 94.25\\;\\text{mm}$ و $V_{bo} = 188.5\\;\\text{kN}$.',
        solutionEn: 'At $t_d/T_n=0.50$, $R_d=\\pi/2=1.571$, giving $u_o=94.25\\;\\text{mm}$ and $V_{bo}=188.5\\;\\text{kN}$.',
        solutionLatex: 'u_o = \\frac{\\pi}{2}\\frac{120}{2000} = 0.09425\\;\\text{m},\\qquad V_{bo} = 188.5\\;\\text{kN}',
      },
    ],
    summaryFa:
      'فصل ۴ پاسخ خطی به تحریک دلخواه را با انتگرال دوهامل و پاسخ به بارهای پله‌ای و پالسی را با طیف شوک تبیین می‌کند: بار پله‌ای ناگهانی $R_d=2$ می‌دهد، پالس‌های کوتاه ($t_d/T_n < 1/4$) تنها به ضربه $\\mathcal{I}$ وابسته‌اند و اثر میرایی بر قله اول شوک بسیار اندک است.',
    summaryEn:
      'Chapter 4 establishes Duhamel’s integral for arbitrary linear forcing and shock spectra for step/pulse loads, highlighting the $R_d=2$ step limit, the $t_d/T_n < 1/4$ pure-impulse regime, and minor damping sensitivity.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 4, pp. 125–163. [منبع اصلی]',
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
        chapterNumber: 4,
        pages: '125–163',
        phaseStatus: 'full_content',
        targetContentPhase: 3,
      },
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'مثال پایه',
          levelEn: 'Basic',
          standardBasisFa: 'چوپرا، بخش 4.3 و 4.5',
          standardBasisEn: 'Chopra Sec. 4.3 & 4.5',
          titleFa: 'اثر زمان صعود $t_r$ روی بار پله‌ای',
          titleEn: 'Effect of Rise Time $t_r$ on Step Loading',
          givenFa: 'پایه پلی با $k = 5000\\;\\text{kN/m}$ و $T_n = 0.50\\;\\text{s}$ تحت بار $p_o = 200\\;\\text{kN}$ یک‌بار ناگهانی ($t_r=0$) و بار دیگر با $t_r = 0.50\\;\\text{s}$ قرار می‌گیرد.',
          givenEn: 'Pier ($k=5000\\;\\text{kN/m}$, $T_n=0.50\\;\\text{s}$) loaded to $p_o=200\\;\\text{kN}$ at $t_r=0$ vs. $t_r=0.50\\;\\text{s}$.',
          assumptionsFa: ['نامیرا و خطی.'],
          assumptionsEn: ['Undamped linear system.'],
          steps: [
            { fa: 'حالت ناگهانی ($t_r=0$): $R_d = 2.0 \\implies u_o = 2(200/5000) = 80\\;\\text{mm}$.', en: 'Sudden step: $u_o = 80\\;\\text{mm}$.', latex: 'u_{o,t_r=0} = 2 \\times 40 = 80\\;\\text{mm}' },
            { fa: 'حالت $t_r/T_n = 1.0$: نوسان پس از $t_r$ خنثی و $R_d = 1.0 \\implies u_o = 40\\;\\text{mm}$.', en: 'At $t_r/T_n=1.0$, $R_d=1.0 \\implies u_o=40\\;\\text{mm}$.', latex: 'u_{o,t_r=T_n} = 1.0 \\times 40 = 40\\;\\text{mm}' },
          ],
          answerFa: 'افزایش زمان اعمال بار از صفر به $T_n$ تغییرمکان بیشینه را دقیقاً نصف کرد.',
          answerEn: 'Ramping the load over one period cuts peak displacement in half.',
        },
      ],
      tieredExercises: [
        {
          id: 'ch04_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'در یک پالس کوتاه با $t_d/T_n = 0.12$، کدام ویژگی پالس بیشترین نقش را در تعیین بیشینه تغییرمکان سازه دارد؟',
          questionEn: 'For a short pulse with $t_d/T_n = 0.12$, what feature governs peak structural displacement?',
          optionsFa: [
            'تنها نیروی اوج $p_o$ مستقل از مدت پالس',
            'مساحت کل زیر نمودار نیرو–زمان (ضربه $\\mathcal{I}$)',
            'نسبت میرایی ویسکوز سازه $\\zeta$',
          ],
          optionsEn: [
            'Peak force $p_o$ alone',
            'Total area under $p(t)$ (impulse $\\mathcal{I}$)',
            'Viscous damping ratio $\\zeta$',
          ],
          correctIndex: 1,
          solutionFa: 'برای $t_d/T_n < 1/4$ سیستم در رژیم ضربه خالص قرار دارد و $u_o \\approx \\mathcal{I}/(m\\omega_n)$ تنها تابع مساحت کل پالس است.',
          solutionEn: 'In the pure-impulse regime ($t_d/T_n<0.25$), $u_o \\approx \\mathcal{I}/(m\\omega_n)$ depends almost exclusively on total impulse.',
        },
      ],
    },
  },
};
