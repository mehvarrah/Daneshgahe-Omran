/**
 * Phase 4 — Part II (First Half): Chapters 9–13
 * Source Reference: Anil K. Chopra, "Dynamics of Structures: Theory and Applications
 * to Earthquake Engineering", Fourth Edition (Prentice Hall, 2012), Part II (pp. 347–615).
 *
 * Canonical Owner: Faculty 7 (`fac07` / CE-700: Earthquake Engineering & Structural Dynamics)
 * Independently authored educational prose, derivations, examples, and assessments for «دانشگاه عمران».
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { CHOPRA_COURSE_ARCHITECTURE } from './chopra_tracking_matrix';

const DISCLAIMER_FA =
  'سرفصل این درس منطبق بر ویرایش چهارم کتاب دینامیک سازه‌های پروفسور آنیل کی. چوپرا (۲۰۱۲) و نگارش تمام درس‌نامه‌ها، مثال‌های عددی و تمرین‌ها به‌صورت مستقل برای «دانشگاه عمران» انجام شده است. برای طراحی اجرایی، رعایت آخرین ویرایش آیین‌نامه‌های رسمی (استاندارد ۲۸۰۰، ASCE 7 و ...) الزامی است.';
const DISCLAIMER_EN =
  'Syllabus aligned with Anil K. Chopra, Dynamics of Structures (4th ed., 2012); all explanatory prose, derivations, and numerical examples are independently authored for Civil Engineering University.';

export const FAC07_CHOPRA_PART2A_LESSONS: Record<string, StandardUniversityLesson> = {
  // ============================================================================
  // CHAPTER 9 — MDOF Equations of Motion, Problem Statement, and Solution Methods
  // Covers Sec. 9.1–9.11 (pp. 347–402)
  // ============================================================================
  f7_ch09: {
    subtopicId: 'f7_ch09',
    facultyId: 'fac07',
    code: 'CE-719',
    titleFa: 'فصل ۹ چوپرا: معادلات حرکت سیستم‌های چند درجه آزادی (MDOF)، تراکم استاتیکی و پلان نامتقارن',
    titleEn: 'Chopra Ch. 9: MDOF Equations of Motion, Static Condensation & Unsymmetric Plans',
    prerequisitesFa: [
      'معادله حرکت SDOF از فصل ۱ و تحلیل ماتریسی سازه‌ها از دانشکده تحلیل سازه (`f2_matrix`)',
      'ضرب ماتریس در بردار، ماتریس متقارن و معکوس ماتریس از جبر خطی پایه',
    ],
    prerequisitesEn: [
      'SDOF equation of motion (Ch. 1) and matrix structural analysis (`f2_matrix`)',
      'Matrix–vector multiplication, symmetric matrices, and matrix inversion',
    ],
    learningObjectivesFa: [
      'تشکیل معادلات حرکت ماتریسی $\\mathbf{m}\\ddot{\\mathbf{u}} + \\mathbf{c}\\dot{\\mathbf{u}} + \\mathbf{k}\\mathbf{u} = \\mathbf{p}(t)$ برای ساختمان برشی دوطبقه و سیستم‌های خطی عمومی (بخش‌های 9.1 و 9.2).',
      'اجرای «تراکم استاتیکی» برای حذف درجات آزادی بدون جرم (دوران گره‌ها) و تشکیل ماتریس سختی جانبی متراکم $\\hat{\\mathbf{k}}_{tt}$ (بخش 9.3).',
      'تعریف بردار نفوذ زلزله $\\boldsymbol{\\iota}$ برای سیستم‌های متقارن و تشکیل ماتریس‌های کوپل‌شده انتقالی–پیچشی در ساختمان‌های یک‌طبقه و چندطبقه با پلان نامتقارن (بخش‌های 9.4 تا 9.6).',
      'فرمول‌بندی تحریک چندتکیه‌گاهی در پل‌ها ($\\mathbf{u}^t = \\mathbf{u}^s + \\mathbf{u}$)، سیستم‌های MDOF غیرالاستیک، بازیابی نیروهای اعضا و نقشه راه حل معادلات MDOF (بخش‌های 9.7 تا 9.11).',
    ],
    learningObjectivesEn: [
      'Assemble matrix equations $\\mathbf{m}\\ddot{\\mathbf{u}} + \\mathbf{c}\\dot{\\mathbf{u}} + \\mathbf{k}\\mathbf{u} = \\mathbf{p}(t)$ for shear buildings and general linear systems (Sec. 9.1–9.2).',
      'Apply static condensation to eliminate massless rotational DOFs into $\\hat{\\mathbf{k}}_{tt}$ (Sec. 9.3).',
      'Formulate seismic influence vector $\\boldsymbol{\\iota}$ for symmetric plans and coupled lateral–torsional equations for unsymmetric-plan buildings (Sec. 9.4–9.6).',
      'Formulate multiple-support bridge excitation, nonlinear MDOF EOMs, element force recovery, and solution roadmaps (Sec. 9.7–9.11).',
    ],
    introductionFa:
      'وقتی ساختمانی چندطبقه دارد، یا پلان آن نامتقارن است و هم‌زمان می‌چرخد و جابه‌جا می‌شود، دیگر یک عدد $u(t)$ برای توصیف شکل سازه کافی نیست؛ بلکه به یک بردار تغییرمکان $\\mathbf{u}(t)$ و ماتریس‌های جرم $\\mathbf{m}$، میرایی $\\mathbf{c}$ و سختی $\\mathbf{k}$ نیاز داریم. فصل نهم کتاب چوپرا (صفحات ۳۴۷ تا ۴۰۲) دروازه بخش دوم است و نشان می‌دهد چگونه معادله حرکت هر سازه چنددرجه آزادی — از ساختمان برشی تا قاب‌های واقعی، ساختمان‌های پیچشی و پل‌های چنددهانه — با یک زبان ماتریسی یکپارچه نوشته می‌شود.',
    introductionEn:
      'Multistory frames, torsionally irregular buildings, and multispan bridges require a displacement vector $\\mathbf{u}(t)$ governed by mass, damping, and stiffness matrices. Chapter 9 (pp. 347–402) opens Part II with a unified matrix framework covering static condensation, unsymmetric-plan coupling, and multiple-support excitation.',
    conceptualExplanationFa: [
      'بخش 9.1 (ساختمان برشی دوطبقه — ص 347–352): با رسم نمودار جسم آزاد برای هر طبقه، نیروی فنری طبقه ۱ برابر $k_1 u_1 + k_2(u_1 - u_2)$ و نیروی فنری طبقه ۲ برابر $k_2(u_2 - u_1)$ است. نوشتن تعادل دینامیکی هر دو طبقه در قالب ماتریسی به معادله $\\mathbf{m}\\ddot{\\mathbf{u}} + \\mathbf{c}\\dot{\\mathbf{u}} + \\mathbf{k}\\mathbf{u} = \\mathbf{p}(t)$ می‌انجامد که در آن $\\mathbf{m}$ قطری و $\\mathbf{k}$ متقارن و سه‌قطری است.',
      'بخش 9.2 (رویکرد کلی برای سیستم‌های خطی — ص 352–369): عنصر $k_{ij}$ در ماتریس سختی برابر نیرو در درجه آزادی $i$ در اثر اعمال تغییرمکان واحد $u_j = 1$ (در حالی که سایر DOFها صفرند) است. عکس آن، ماتریس انعطاف‌پذیری $\\mathbf{f} = \\mathbf{k}^{-1}$ است که $f_{ij}$ تغییرمکان در $i$ ناشی از بار واحد در $j$ است. برای ماتریس جرم $\\mathbf{m}$ دو روش داریم: «جرم متمرکز» (Lumped — ماتریس قطری ساده) و «جرم سازگار» (Consistent — با عناصر غیرقطری از فصل ۱۸).',
      'بخش 9.3 (تراکم استاتیکی — ص 369–372): در قاب‌های خمشی واقعی، گره‌های اتصال تیر به ستون علاوه بر تغییرمکان جانبی $\\mathbf{u}_t$، دوران $\\mathbf{u}_0$ هم دارند که جرم دورانی قابل توجهی به آن‌ها نسبت داده نمی‌شود ($\\mathbf{m}_{00} = \\mathbf{0}$). با افراز ماتریس سختی و حل بلوک دوم ($\\mathbf{k}_{0t}\\mathbf{u}_t + \\mathbf{k}_{00}\\mathbf{u}_0 = \\mathbf{0} \\implies \\mathbf{u}_0 = -\\mathbf{k}_{00}^{-1}\\mathbf{k}_{0t}\\mathbf{u}_t$)، ماتریس سختی جانبی متراکم $\\hat{\\mathbf{k}}_{tt} = \\mathbf{k}_{tt} - \\mathbf{k}_{t0}\\mathbf{k}_{00}^{-1}\\mathbf{k}_{0t}$ به دست می‌آید که ابعاد مسئله دینامیکی را به‌شدت کاهش می‌دهد بدون آنکه انعطاف‌پذیری تیرها را حذف کند!',
      'بخش 9.4 (سیستم‌های صفحه‌ای و با پلان متقارن تحت حرکت زمین — ص 372–377): با تفکیک $\\mathbf{u}^t = \\mathbf{u} + \\boldsymbol{\\iota}u_g(t)$، بردار نفوذ $\\boldsymbol{\\iota}$ تغییرمکان شبه‌استاتیکی درجات آزادی در اثر جابه‌جایی واحد زمین در جهت زلزله است (برای ساختمان برشی متقارن، $\\boldsymbol{\\iota} = \\mathbf{1} = [1, 1, \\dots, 1]^T$). نیروی زلزله مؤثر برداری برابر $\\mathbf{p}_{\\text{eff}}(t) = -\\mathbf{m}\\boldsymbol{\\iota}\\ddot{u}_g(t)$ است.',
      'بخش 9.5 و 9.6 (ساختمان‌های یک‌طبقه و چندطبقه با پلان نامتقارن — ص 377–387): هرگاه مرکز جرم (CM) و مرکز سختی (CR) در یک طبقه منطبق نباشند (برون‌مرکزیت $e_x, e_y$)، هر طبقه دارای دیافراگم صلب ۳ درجه آزادی $(u_x, u_y, u_\\theta)$ دارد (در کل $3N$ درجه آزادی برای ساختمان $N$ طبقه). در ماتریس سختی $3\\times 3$ طبقه، درایه‌های غیرقطری مانند $k_{y\\theta} = \\sum x_i k_{yi}$ حرکت انتقالی و پیچشی را به هم کوپل می‌کنند؛ یعنی حتی زلزله خالص در جهت $y$ باعث پیچش شدید پلان و افزایش برش قاب‌های محیطی می‌شود!',
      'بخش 9.7 (تحریک چندتکیه‌گاهی — ص 387–392): در پل‌های چنددهانه طویل یا سدها، پایه‌های مختلف ممکن است شتاب‌های متفاوت یا با تأخیر زمانی $\\mathbf{u}_g(t)$ تجربه کنند. در این حالت تغییرمکان کل به مجموع «تغییرمکان شبه‌استاتیکی» $\\mathbf{u}^s = \\boldsymbol{\\iota}\\mathbf{u}_g(t)$ (که ناشی از جابه‌جایی نسبی پایه‌هاست و حتی بدون اینرسی در سازه نامعین تنش ایجاد می‌کند!) و «تغییرمکان دینامیکی» $\\mathbf{u}(t)$ تفکیک می‌شود و $\\boldsymbol{\\iota} = -\\mathbf{k}^{-1}\\mathbf{k}_g$ ماتریس نفوذ چندتکیه‌گاهی است.',
      'بخش 9.8 تا 9.11 (سیستم‌های غیرالاستیک، تعریف مسئله، نیروهای اعضا و مرور روش‌های حل — ص 392–394): در رفتار غیرخطی جمله $\\mathbf{k}\\mathbf{u}$ به بردار غیرخطی $\\mathbf{f}_S(\\mathbf{u})$ تبدیل می‌شود. پس از یافتن $\\mathbf{u}(t)$، نیروهای داخلی هر عضو از تغییرمکان گره‌های دو سر عضو محاسبه می‌شوند. راهبردهای حل MDOF در فصول ۱۰ تا ۱۶ شامل تحلیل مودال کلاسیک (فصول ۱۰–۱۳)، فضای حالت غیرکلاسیک (فصل ۱۴)، کاهش DOF ریتز (فصل ۱۵) و انتگرال‌گیری عددی گام‌زمانی (فصل ۱۶) هستند.',
    ],
    conceptualExplanationEn: [
      'Sec. 9.1–9.2 (Shear Building & General Linear Systems, pp. 347–369): Dynamic equilibrium of each mass assembles $\\mathbf{m}\\ddot{\\mathbf{u}} + \\mathbf{c}\\dot{\\mathbf{u}} + \\mathbf{k}\\mathbf{u} = \\mathbf{p}(t)$ using direct stiffness/flexibility coefficients and lumped or consistent masses.',
      'Sec. 9.3 (Static Condensation, pp. 369–372): Partitioning massless rotational DOFs $\\mathbf{u}_0$ eliminates them via $\\hat{\\mathbf{k}}_{tt} = \\mathbf{k}_{tt} - \\mathbf{k}_{t0}\\mathbf{k}_{00}^{-1}\\mathbf{k}_{0t}$ while preserving exact girder flexibility.',
      'Sec. 9.4–9.6 (Seismic Influence Vector & Unsymmetric Plans, pp. 372–387): Ground excitation produces $\\mathbf{p}_{\\text{eff}} = -\\mathbf{m}\\boldsymbol{\\iota}\\ddot{u}_g$; plan eccentricity between CM and CR couples $(u_x, u_y, u_\\theta)$ through off-diagonal terms in $3N\\times 3N$ stiffness matrices.',
      'Sec. 9.7–9.11 (Multiple Support Excitation, Inelastic MDOF & Solution Overview, pp. 387–394): Bridges with asynchronous support motions split response into quasi-static $\\mathbf{u}^s = \\boldsymbol{\\iota}\\mathbf{u}_g$ plus dynamic $\\mathbf{u}$, while nonlinear systems replace $\\mathbf{k}\\mathbf{u}$ with $\\mathbf{f}_S(\\mathbf{u})$.',
    ],
    definitions: [
      {
        termFa: 'تراکم استاتیکی (Static Condensation)',
        termEn: 'Static Condensation',
        defFa: 'حذف جبری درجات آزادی بدون جرم (مانند دوران گره‌ها) از ماتریس سختی کل بدون از دست‌دادن دقت رفتار خمشی تیرها.',
        defEn: 'Exact algebraic elimination of massless DOFs from the global stiffness matrix.',
      },
      {
        termFa: 'بردار نفوذ زلزله ($\\boldsymbol{\\iota}$)',
        termEn: 'Seismic Influence Vector ($\\boldsymbol{\\iota}$)',
        defFa: 'برداری که تغییرمکان درجات آزادی سازه را در اثر جابه‌جایی واحد تکیه‌گاه در جهت تحریک زلزله نشان می‌دهد.',
        defEn: 'Vector of structural displacements resulting from unit support displacement along the earthquake direction.',
      },
      {
        termFa: 'کوپلینگ انتقالی–پیچشی (Lateral–Torsional Coupling)',
        termEn: 'Lateral–Torsional Coupling',
        defFa: 'پیوند حرکت افقی و چرخشی دیافراگم در ساختمان‌های نامتقارن که به دلیل فاصله (برون‌مرکزیت $e$) بین مرکز جرم و مرکز سختی ایجاد می‌شود.',
        defEn: 'Coupling of floor translation and twist caused by eccentricity between center of mass and center of rigidity.',
      },
      {
        termFa: 'تغییرمکان شبه‌استاتیکی ($\\mathbf{u}^s$)',
        termEn: 'Quasi-Static Displacement ($\\mathbf{u}^s$)',
        defFa: 'بخشی از پاسخ پل‌های چندتکیه‌گاهی که مستقیماً ناشی از حرکت ناهم‌زمان تکیه‌گاه‌هاست و حتی در سرعت صفر باعث ایجاد لنگر و برش در عرشه نامعین می‌شود.',
        defEn: 'Static deformation induced by differential support displacements in multiple-support excitation.',
      },
    ],
    formulas: [
      {
        nameFa: 'معادله حرکت ماتریسی MDOF تحت بار خارجی و زلزله (بخش 9.1 و 9.4)',
        nameEn: 'MDOF Matrix Equations of Motion (Sec. 9.1 & 9.4)',
        latex: '\\mathbf{m}\\ddot{\\mathbf{u}} + \\mathbf{c}\\dot{\\mathbf{u}} + \\mathbf{k}\\mathbf{u} = \\mathbf{p}(t),\\qquad \\mathbf{p}_{\\text{eff}}(t) = -\\mathbf{m}\\boldsymbol{\\iota}\\ddot{u}_g(t)',
        symbolsFa: '$\\mathbf{m}, \\mathbf{c}, \\mathbf{k}$: ماتریس‌های $N\\times N$ جرم، میرایی و سختی؛ $\\boldsymbol{\\iota}$: بردار نفوذ زلزله.',
        symbolsEn: '$\\mathbf{m}, \\mathbf{c}, \\mathbf{k}$: $N\\times N$ system matrices; $\\boldsymbol{\\iota}$: influence vector.',
      },
      {
        nameFa: 'فرمول تراکم استاتیکی ماتریس سختی (بخش 9.3)',
        nameEn: 'Static Condensation Formula (Sec. 9.3)',
        latex: '\\hat{\\mathbf{k}}_{tt} = \\mathbf{k}_{tt} - \\mathbf{k}_{t0}\\,\\mathbf{k}_{00}^{-1}\\,\\mathbf{k}_{0t}',
        symbolsFa: 'اندیس $t$: درجات آزادی دارای جرم (انتقالی)، اندیس $0$: درجات آزادی بدون جرم (دورانی).',
        symbolsEn: 'Subscript $t$: active mass DOFs; subscript $0$: condensed massless DOFs.',
      },
      {
        nameFa: 'ماتریس سختی کوپل‌شده یک‌طبقه با پلان نامتقارن (بخش 9.5)',
        nameEn: 'Coupled $3\\times 3$ Stiffness Matrix of Unsymmetric One-Story Plan (Sec. 9.5)',
        latex: '\\mathbf{k} = \\begin{bmatrix} k_x & 0 & k_{x\\theta} \\\\ 0 & k_y & k_{y\\theta} \\\\ k_{x\\theta} & k_{y\\theta} & k_{\\theta\\theta} \\end{bmatrix},\\qquad k_{x\\theta} = -\\sum y_i k_{xi},\\quad k_{y\\theta} = \\sum x_i k_{yi}',
        symbolsFa: '$(x_i, y_i)$: مختصات هر قاب نسبت به مرکز جرم CM؛ $k_{\\theta\\theta} = \\sum(x_i^2 k_{yi} + y_i^2 k_{xi})$.',
        symbolsEn: '$(x_i, y_i)$: frame coordinates from CM; $k_{\\theta\\theta}$: torsional stiffness about CM.',
      },
      {
        nameFa: 'معادله تحریک چندتکیه‌گاهی (بخش 9.7)',
        nameEn: 'Multiple-Support Excitation Equation (Sec. 9.7)',
        latex: '\\mathbf{u}^t = \\mathbf{u}^s + \\mathbf{u},\\qquad \\mathbf{u}^s = \\boldsymbol{\\iota}\\mathbf{u}_g,\\qquad \\boldsymbol{\\iota} = -\\mathbf{k}^{-1}\\mathbf{k}_g',
        symbolsFa: '$\\mathbf{u}_g$: بردار جابه‌جایی تکیه‌گاه‌های مستقل، $\\mathbf{k}_g$: ماتریس سختی کوپلینگ بین درجات آزاد سازه و تکیه‌گاه‌ها.',
        symbolsEn: '$\\mathbf{u}_g$: vector of independent support displacements; $\\mathbf{k}_g$: support coupling stiffness matrix.',
      },
    ],
    units: [
      {
        quantityFa: 'ممان اینرسی جرمی دیافراگم ($I_O$)',
        quantityEn: 'Floor Rotational Mass Inertia ($I_O$)',
        siUnit: 't·m² (یا kg·m²)',
        noteFa: 'برای یک پلان مستطیلی یکنواخت با ابعاد $b\\times d$ و جرم $m$: $I_O = m(b^2+d^2)/12$.',
        noteEn: 'For a uniform rectangular slab ($b\\times d$) of mass $m$: $I_O = m(b^2+d^2)/12$.',
      },
    ],
    workedExample: {
      titleFa: 'تشکیل ماتریس‌های $\\mathbf{m}$، $\\mathbf{k}$ و $\\mathbf{p}_{\\text{eff}}$ برای ساختمان برشی دوطبقه مرجع چوپرا',
      titleEn: 'Matrix Assembly for Chopra’s Benchmark Two-Story Shear Building',
      givenFa:
        'ساختمان برشی دوطبقه‌ای دارای جرم طبقه اول $m_1 = 100\\;\\text{t}$ و بام $m_2 = 50\\;\\text{t}$، و سختی جانبی طبقه اول $k_1 = 20{,}000\\;\\text{kN/m}$ و طبقه دوم $k_2 = 10{,}000\\;\\text{kN/m}$ است. ماتریس‌های $\\mathbf{m}$، $\\mathbf{k}$، بردار نفوذ $\\boldsymbol{\\iota}$ و معادله حرکت تحت شتاب زمین $\\ddot{u}_g(t)$ را تشکیل دهید.',
      givenEn:
        'A 2-story shear building has $m_1=100\\;\\text{t}, m_2=50\\;\\text{t}$ and $k_1=20{,}000\\;\\text{kN/m}, k_2=10{,}000\\;\\text{kN/m}$. Assemble $\\mathbf{m}$, $\\mathbf{k}$, $\\boldsymbol{\\iota}$, and the seismic EOM.',
      steps: [
        {
          fa: 'گام ۱ — تشکیل ماتریس جرم قطری $\\mathbf{m}$ و ماتریس سختی متقارن $\\mathbf{k}$:',
          en: 'Step 1 — Diagonal mass matrix and symmetric tridiagonal stiffness matrix:',
          latex: '\\mathbf{m} = \\begin{bmatrix} 100 & 0 \\\\ 0 & 50 \\end{bmatrix}\\;\\text{t},\\qquad \\mathbf{k} = \\begin{bmatrix} k_1+k_2 & -k_2 \\\\ -k_2 & k_2 \\end{bmatrix} = \\begin{bmatrix} 30{,}000 & -10{,}000 \\\\ -10{,}000 & 10{,}000 \\end{bmatrix}\\;\\text{kN/m}',
        },
        {
          fa: 'گام ۲ — تعیین بردار نفوذ زلزله و بردار نیروی لرزه‌ای مؤثر $\\mathbf{p}_{\\text{eff}}(t)$:',
          en: 'Step 2 — Seismic influence vector and effective earthquake force vector:',
          latex: '\\boldsymbol{\\iota} = \\begin{bmatrix} 1 \\\\ 1 \\end{bmatrix},\\qquad \\mathbf{p}_{\\text{eff}}(t) = -\\mathbf{m}\\boldsymbol{\\iota}\\ddot{u}_g(t) = -\\begin{bmatrix} 100 \\\\ 50 \\end{bmatrix}\\ddot{u}_g(t)\\;\\text{kN}',
        },
      ],
      answerFa:
        'این مدل دوطبقه (با نسبت کلاسیک $m_1=2m, m_2=m$ و $k_1=2k, k_2=k$) به‌عنوان مدل مرجع در فصول ۱۰، ۱۱، ۱۲ و ۱۳ برای بررسی مودها، میرایی ریلی و تحلیل طیف پاسخ ادامه می‌یابد.',
      answerEn:
        'This benchmark 2-story model ($2m, m$ and $2k, k$) carries seamlessly through Chapters 10–13 for modal analysis, Rayleigh damping, and RSA.',
    },
    diagramType: 'seis_torsion_plan',
    diagramCaptionFa: 'مدل ماتریسی ساختمان چندطبقه و کوپلینگ انتقالی–پیچشی در پلان نامتقارن میان مرکز جرم (CM) و مرکز سختی (CR).',
    diagramCaptionEn: 'MDOF multistory stiffness coupling and unsymmetric-plan CM/CR torsional coupling.',
    commonMistakesFa: [
      'قراردادن عدد $1$ برای درجات آزادی دورانی ($\\theta$) در بردار نفوذ زلزله $\\boldsymbol{\\iota}$؛ حرکت انتقالی افقی زمین هیچ دوران شبه‌استاتیکی به دیافراگم وارد نمی‌کند، پس مؤلفه متناظر با $u_\\theta$ در $\\boldsymbol{\\iota}$ برابر صفر است!',
      'فراموش‌کردن تغییرمکان شبه‌استاتیکی $\\mathbf{u}^s$ در پل‌های نامعین تحت تحریک ناهم‌زمان پایه‌ها.',
    ],
    commonMistakesEn: [
      'Setting rotational entries of $\\boldsymbol{\\iota}$ to $1$ for purely translational ground motion (they are $0$).',
      'Omitting quasi-static internal forces from $\\mathbf{u}^s$ in multispan indeterminate bridges.',
    ],
    practicalNotesFa: [
      'در نرم‌افزارهایی مانند ETABS، تعریف «دیافراگم صلب» دقیقاً همان قید $3N$ درجه آزادی بخش 9.6 چوپرا را اعمال می‌کند.',
    ],
    practicalNotesEn: [
      'Assigning rigid floor diaphragms in ETABS directly implements Section 9.6’s $3N$-DOF formulation.',
    ],
    exercises: [
      {
        id: 'ch09_ex1',
        questionFa: 'در یک ساختمان یک‌طبقه با دو دیوار برشی در جهت $y$ به سختی‌های $k_{y1}=8000\\;\\text{kN/m}$ در $x_1=-6\\;\\text{m}$ و $k_{y2}=4000\\;\\text{kN/m}$ در $x_2=+6\\;\\text{m}$ نسبت به CM، مقادیر $k_y, k_{y\\theta}$ و فاصله مرکز سختی $e_x$ را بیابید.',
        questionEn: 'A 1-story plan has two $y$-walls: $k_{y1}=8000\\;\\text{kN/m}$ at $x_1=-6\\;\\text{m}$ and $k_{y2}=4000\\;\\text{kN/m}$ at $x_2=+6\\;\\text{m}$ from CM. Find $k_y, k_{y\\theta}$, and $e_x$.',
        solutionFa: '$k_y = 8000+4000 = 12{,}000\\;\\text{kN/m}$، $k_{y\\theta} = (-6)(8000) + (+6)(4000) = -24{,}000\\;\\text{kN}$ و مرکز سختی در $e_x = k_{y\\theta}/k_y = -2.0\\;\\text{m}$ (به سمت دیوار سخت‌تر) قرار دارد.',
        solutionEn: '$k_y=12{,}000\\;\\text{kN/m}$, $k_{y\\theta}=-24{,}000\\;\\text{kN}$, and $e_x = -2.0\\;\\text{m}$ toward the stiffer wall.',
        solutionLatex: 'e_x = \\frac{k_{y\\theta}}{k_y} = \\frac{-24{,}000}{12{,}000} = -2.0\\;\\text{m}',
      },
    ],
    summaryFa:
      'فصل ۹ معادلات حرکت ماتریسی MDOF را برای قاب‌های برشی، قاب‌های خمشی (با تراکم استاتیکی)، پلان‌های نامتقارن پیچشی و پل‌های چندتکیه‌گاهی بنا می‌نهد.',
    summaryEn:
      'Chapter 9 builds matrix MDOF equations of motion covering static condensation, unsymmetric-plan torsional coupling, and multiple-support bridge excitation.',
    references: ['Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 9, pp. 347–402. [منبع اصلی]'],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: 'mdof_modal',
    academicExt: {
      lastReviewedDate: '2026-12-04',
      standardDisclaimerFa: DISCLAIMER_FA,
      standardDisclaimerEn: DISCLAIMER_EN,
      interactiveSandboxType: 'dynamics_seismic_lab',
      interactiveSandboxDefaultTab: 'mdof_modal_rayleigh',
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: 'part2_mdof',
        chapterNumber: 9,
        pages: '347–402',
        phaseStatus: 'full_content',
        targetContentPhase: 4,
      },
      tieredExercises: [
        {
          id: 'ch09_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'در یک ساختمان ۵ طبقه با دیافراگم صلب و پلان نامتقارن (مختصات $u_x, u_y, u_\\theta$ در هر طبقه)، کل درجات آزادی دینامیکی چقدر است؟',
          questionEn: 'How many dynamic DOFs model a 5-story unsymmetric-plan building with rigid diaphragms?',
          optionsFa: ['۵ درجه آزادی', '۱۰ درجه آزادی', '۱۵ درجه آزادی'],
          optionsEn: ['5 DOFs', '10 DOFs', '15 DOFs'],
          correctIndex: 2,
          solutionFa: 'هر طبقه با دیافراگم صلب ۳ درجه آزادی $(u_x, u_y, u_\\theta)$ دارد؛ پس برای ۵ طبقه $3 \\times 5 = 15$ درجه آزادی داریم.',
          solutionEn: 'Each rigid floor diaphragm contributes 3 DOFs ($u_x, u_y, u_\\theta$), giving $3\\times 5 = 15$ DOFs.',
        },
      ],
    },
  },

  // ============================================================================
  // CHAPTER 10 — Free Vibration (MDOF)
  // Covers Sec. 10.1–10.15 (pp. 403–445)
  // ============================================================================
  f7_ch10: {
    subtopicId: 'f7_ch10',
    facultyId: 'fac07',
    code: 'CE-720',
    titleFa: 'فصل ۱۰ چوپرا: ارتعاش آزاد MDOF، شکل مودها، تعامد مودال و روش‌های عددی مقدار ویژه',
    titleEn: 'Chopra Ch. 10: MDOF Free Vibration, Natural Modes, Orthogonality & Eigenvalue Solvers',
    prerequisitesFa: ['معادلات حرکت ماتریسی فصل ۹', 'دترمینان و مسئله مقدار ویژه از جبر خطی', 'روش ریلی فصل ۸'],
    prerequisitesEn: ['MDOF matrices (Ch. 9)', 'Determinants & linear algebra eigenproblems', 'Rayleigh’s method (Ch. 8)'],
    learningObjectivesFa: [
      'تشکیل مسئله مقدار ویژه تعمیم‌یافته $(\\mathbf{k} - \\omega_n^2\\mathbf{m})\\boldsymbol{\\phi}_n = \\mathbf{0}$ و استخراج $N$ بسامد و شکل مود طبیعی (بخش‌های 10.1 تا 10.3).',
      'اثبات و تفسیر فیزیکی تعامد مودال نسبت به $\\mathbf{m}$ و $\\mathbf{k}$ (قضیه تقابل بتی)، نرمال‌سازی مودها و بسط مودال تغییرمکان (بخش‌های 10.4 تا 10.7).',
      'حل ارتعاش آزاد سیستم‌های MDOF نامیرا و دارای میرایی کلاسیک با شرایط اولیه $\\mathbf{u}(0), \\dot{\\mathbf{u}}(0)$ (بخش‌های 10.8 تا 10.10).',
      'شناخت روش‌های عددی حل مسئله مقدار ویژه در سازه‌های بزرگ: خارج‌قسمت ریلی، تکرار بردار معکوس و جاروب‌کردن مودها، تکرار با انتقال فرکانس (Shifts) و تبدیل به فرم استاندارد با تجزیه چولسکی (بخش‌های 10.11 تا 10.15).',
    ],
    learningObjectivesEn: [
      'Formulate $(\\mathbf{k}-\\omega_n^2\\mathbf{m})\\boldsymbol{\\phi}_n=\\mathbf{0}$ and compute $N$ natural frequencies and mode shapes (Sec. 10.1–10.3).',
      'Prove and physically interpret modal orthogonality, normalization schemes, and modal expansion (Sec. 10.4–10.7).',
      'Solve undamped and classically damped MDOF free vibration for arbitrary initial states (Sec. 10.8–10.10).',
      'Apply Rayleigh quotient, inverse vector iteration with sweeping/shifts, and Cholesky transformation to standard eigenform (Sec. 10.11–10.15).',
    ],
    introductionFa:
      'اگر یک ساختمان ۱۰ طبقه را در یک شکل خاص جابه‌جا و رها کنیم، همه ۱۰ طبقه دقیقاً با یک بسامد واحد و کاملاً هم‌فاز نوسان می‌کنند و هم‌زمان از خط تعادل می‌گذرند؛ به این الگوی خالص «مود طبیعی ارتعاش» می‌گویند. فصل دهم کتاب چوپرا (صفحات ۴۰۳ تا ۴۴۵) کلید طلایی ساده‌سازی سیستم‌های چنددرجه آزادی را به دست می‌دهد: خاصیت «تعامد مودال» که یک سیستم $N$ معادله درهم‌تنیده را به $N$ سیستم مستقل SDOF می‌شکند!',
    introductionEn:
      'Every $N$-DOF linear structure possesses $N$ pure harmonic patterns called natural vibration modes. Chapter 10 (pp. 403–445) unlocks modal orthogonality—the mathematical key that decouples $N$ tangled equations into $N$ independent SDOF oscillators—and details industrial eigenvalue solvers.',
    conceptualExplanationFa: [
      'بخش 10.1 تا 10.3 (ارتعاش آزاد نامیرا، مودها و ماتریس‌های مودال/طیفی — ص 404–409): با جایگذاری $\\mathbf{u}(t) = \\boldsymbol{\\phi}_n\\sin(\\omega_n t + \\theta_n)$ در $\\mathbf{m}\\ddot{\\mathbf{u}} + \\mathbf{k}\\mathbf{u} = \\mathbf{0}$، معادله مشخصه $\\det(\\mathbf{k} - \\omega^2\\mathbf{m}) = 0$ به دست می‌آید که $N$ ریشه حقیقی مثبت $\\omega_1^2 \\le \\omega_2^2 \\le \\dots \\le \\omega_N^2$ و $N$ بردار شکل مود $\\boldsymbol{\\phi}_n$ می‌دهد. قرار دادن همه مودها در ستون‌های ماتریس مودال $\\boldsymbol{\\Phi}$ و $\\omega_n^2$ در ماتریس قطری $\\boldsymbol{\\Omega}^2$ رابطه فشرده $\\mathbf{k}\\boldsymbol{\\Phi} = \\mathbf{m}\\boldsymbol{\\Phi}\\boldsymbol{\\Omega}^2$ را می‌سازد.',
      'بخش 10.4 تا 10.6 (تعامد مودها، تفسیر فیزیکی و نرمال‌سازی — ص 409–420): برای هر دو مود متمایز ($\\omega_n \\neq \\omega_r$)، تعامد نسبت به جرم و سختی برقرار است: $\\boldsymbol{\\phi}_n^T\\mathbf{m}\\boldsymbol{\\phi}_r = 0$ و $\\boldsymbol{\\phi}_n^T\\mathbf{k}\\boldsymbol{\\phi}_r = 0$. تفسیر فیزیکی (بخش 10.5، قضیه تقابل بتی): کار نیروهای اینرسی مود $n$ روی تغییرمکان‌های مود $r$ دقیقاً صفر است! چون بردار شکل مود تنها نسبت درایه‌ها را تعیین می‌کند، می‌توان آن را به روش‌های دلخواه نرمال کرد: مثلاً قراردادن بام برابر $1$، یا **نرمال‌سازی جرمی** ($\\boldsymbol{\\Phi}^T\\mathbf{m}\\boldsymbol{\\Phi} = \\mathbf{I}$) که در نرم‌افزارها استاندارد است.',
      'بخش 10.7 تا 10.10 (بسط مودال و حل ارتعاش آزاد نامیرا و با میرایی کلاسیک — ص 420–428): هر بردار تغییرمکان $\\mathbf{u}(t)$ به‌طور یکتا به صورت ترکیب خطی مودها نوشته می‌شود: $\\mathbf{u}(t) = \\sum_{n=1}^N \\boldsymbol{\\phi}_n q_n(t)$. به کمک تعامد، شرایط اولیه هر مختصات مودال $q_n(0) = \\frac{\\boldsymbol{\\phi}_n^T\\mathbf{m}\\mathbf{u}(0)}{M_n}$ جداگانه محاسبه می‌شود. در حضور میرایی کلاسیک (وقتی $\\mathbf{C} = \\boldsymbol{\\Phi}^T\\mathbf{c}\\boldsymbol{\\Phi}$ قطری باشد)، هر مود مستقل با نسبت میرایی $\\zeta_n$ و بسامد $\\omega_{Dn}$ مثل یک SDOF فصل ۲ نوسان آزاد می‌کند.',
      'بخش 10.11 تا 10.15 (روش‌های عددی حل مقدار ویژه — ص 428–441): برای سازه‌های بزرگ ($N > 100$) محاسبه دترمینان چندجمله‌ای کاملاً ناپایدار و غیرعملی است. چوپرا روش‌های عددی صنعتی را تبیین می‌کند: (۱) **خارج‌قسمت ریلی** $\\omega_1^2 \\le R(\\mathbf{x}) = \\frac{\\mathbf{x}^T\\mathbf{k}\\mathbf{x}}{\\mathbf{x}^T\\mathbf{m}\\mathbf{x}} \\le \\omega_N^2$؛ (۲) **تکرار بردار معکوس** که با حل متوالی $\\mathbf{k}\\bar{\\mathbf{x}}_{k+1} = \\mathbf{m}\\mathbf{x}_k$ به مود اول همگرا می‌شود و با ماتریس جاروب (Sweeping) مودهای بعدی را می‌یابد؛ (۳) **تکرار بردار با انتقال فرکانس (Shifts $\\mu$)** برای همگرایی فوق‌سریع به هر مود نزدیک $\\mu$؛ (۴) **تجزیه چولسکی** $\\mathbf{m} = \\mathbf{L}\\mathbf{L}^T$ برای تبدیل $\\mathbf{k}\\boldsymbol{\\phi} = \\omega^2\\mathbf{m}\\boldsymbol{\\phi}$ به مسئله استاندارد متقارن $\\tilde{\\mathbf{k}}\\mathbf{y} = \\omega^2\\mathbf{y}$ (ورودی الگوریتم‌های QR، ژاکوبی، زیرفضا و لانچوس).',
    ],
    conceptualExplanationEn: [
      'Sec. 10.1–10.3 (Eigenproblem & Modal/Spectral Matrices, pp. 404–409): Undamped free vibration reduces to $(\\mathbf{k}-\\omega_n^2\\mathbf{m})\\boldsymbol{\\phi}_n=\\mathbf{0}$, summarized by $\\mathbf{k}\\boldsymbol{\\Phi}=\\mathbf{m}\\boldsymbol{\\Phi}\\boldsymbol{\\Omega}^2$.',
      'Sec. 10.4–10.6 (Orthogonality & Normalization, pp. 409–420): Distinct modes satisfy $\\boldsymbol{\\phi}_n^T\\mathbf{m}\\boldsymbol{\\phi}_r=0$ and $\\boldsymbol{\\phi}_n^T\\mathbf{k}\\boldsymbol{\\phi}_r=0$ (Betti’s reciprocity interpretation) and can be roof- or mass-normalized.',
      'Sec. 10.7–10.10 (Modal Expansion & Free-Vibration Solution, pp. 420–428): Expanding $\\mathbf{u}=\\sum \\boldsymbol{\\phi}_n q_n$ solves both undamped and classically damped free vibration via independent SDOF equations.',
      'Sec. 10.11–10.15 (Numerical Eigenvalue Methods, pp. 428–441): Covers Rayleigh quotient bounds, inverse vector iteration with sweeping and frequency shifts, and Cholesky reduction to standard symmetric eigenform.',
    ],
    definitions: [
      {
        termFa: 'تعامد مودال (Modal Orthogonality)',
        termEn: 'Modal Orthogonality',
        defFa: 'صفر شدن ضرب داخلی وزندار دو مود متمایز نسبت به ماتریس‌های جرم و سختی ($\\boldsymbol{\\phi}_n^T\\mathbf{m}\\boldsymbol{\\phi}_r = 0$).',
        defEn: 'Vanishing mass- and stiffness-weighted inner products between distinct natural modes.',
      },
      {
        termFa: 'جرم و سختی تعمیم‌یافته مودال ($M_n, K_n$)',
        termEn: 'Generalized Modal Mass & Stiffness ($M_n, K_n$)',
        defFa: '$M_n = \\boldsymbol{\\phi}_n^T\\mathbf{m}\\boldsymbol{\\phi}_n$ و $K_n = \\boldsymbol{\\phi}_n^T\\mathbf{k}\\boldsymbol{\\phi}_n = \\omega_n^2 M_n$.',
        defEn: 'Diagonal entries of $\\boldsymbol{\\Phi}^T\\mathbf{m}\\boldsymbol{\\Phi}$ and $\\boldsymbol{\\Phi}^T\\mathbf{k}\\boldsymbol{\\Phi}$.',
      },
      {
        termFa: 'تکرار بردار معکوس با انتقال فرکانس (Shifted Inverse Iteration)',
        termEn: 'Shifted Inverse Vector Iteration',
        defFa: 'الگوریتم عددی فوق‌سریع برای استخراج مود نزدیک به مقدار انتخابی $\\mu$ از طریق تکرار روی $(\\mathbf{k} - \\mu\\mathbf{m})^{-1}\\mathbf{m}$.',
        defEn: 'Rapidly convergent eigensolver targeting the eigenvalue closest to shift $\\mu$.',
      },
    ],
    formulas: [
      {
        nameFa: 'مسئله مقدار ویژه تعمیم‌یافته و معادله مشخصه (بخش 10.1–10.3)',
        nameEn: 'Generalized Eigenvalue Problem (Sec. 10.1–10.3)',
        latex: '(\\mathbf{k} - \\omega_n^2\\mathbf{m})\\boldsymbol{\\phi}_n = \\mathbf{0},\\qquad \\det(\\mathbf{k} - \\omega^2\\mathbf{m}) = 0,\\qquad \\mathbf{k}\\boldsymbol{\\Phi} = \\mathbf{m}\\boldsymbol{\\Phi}\\boldsymbol{\\Omega}^2',
        symbolsFa: '$\\omega_1 \\le \\omega_2 \\le \\dots \\le \\omega_N$: بسامدهای طبیعی، $\\boldsymbol{\\phi}_n$: شکل مود $n$ام.',
        symbolsEn: '$\\omega_n$: natural frequencies; $\\boldsymbol{\\phi}_n$: natural mode shapes.',
      },
      {
        nameFa: 'روابط تعامد مودال و جرم/سختی مودال (بخش 10.4)',
        nameEn: 'Modal Orthogonality & Generalized Properties (Sec. 10.4)',
        latex: '\\boldsymbol{\\phi}_n^T\\mathbf{m}\\boldsymbol{\\phi}_r = 0,\\quad \\boldsymbol{\\phi}_n^T\\mathbf{k}\\boldsymbol{\\phi}_r = 0\\;(n\\neq r),\\qquad M_n = \\boldsymbol{\\phi}_n^T\\mathbf{m}\\boldsymbol{\\phi}_n,\\quad K_n = \\omega_n^2 M_n',
        symbolsFa: 'برای نرمال‌سازی جرمی داریم $\\boldsymbol{\\Phi}^T\\mathbf{m}\\boldsymbol{\\Phi} = \\mathbf{I}$ و $\\boldsymbol{\\Phi}^T\\mathbf{k}\\boldsymbol{\\Phi} = \\boldsymbol{\\Omega}^2$.',
        symbolsEn: 'Mass normalization sets $M_n = 1$ and $K_n = \\omega_n^2$.',
      },
      {
        nameFa: 'تبدیل به مسئله مقدار ویژه استاندارد با تجزیه چولسکی (بخش 10.15)',
        nameEn: 'Cholesky Reduction to Standard Eigenproblem (Sec. 10.15)',
        latex: '\\mathbf{m} = \\mathbf{L}\\mathbf{L}^T,\\qquad \\tilde{\\mathbf{k}}\\mathbf{y} = \\omega^2\\mathbf{y},\\qquad \\tilde{\\mathbf{k}} = \\mathbf{L}^{-1}\\mathbf{k}\\mathbf{L}^{-T},\\quad \\mathbf{y} = \\mathbf{L}^T\\boldsymbol{\\phi}',
        symbolsFa: '$\\mathbf{L}$: ماتریس مثلثی پایین تجزیه چولسکی ماتریس جرم متقارن مثبت معین $\\mathbf{m}$.',
        symbolsEn: '$\\mathbf{L}$: lower-triangular Cholesky factor of positive-definite $\\mathbf{m}$.',
      },
    ],
    units: [
      {
        quantityFa: 'بسامدهای مودال ($\\omega_n$) و دوره‌های تناوب ($T_n$)',
        quantityEn: 'Modal Frequencies ($\\omega_n$) & Periods ($T_n$)',
        siUnit: 'rad/s · s',
        noteFa: 'مود اول (بنیادی) بزرگ‌ترین زمان تناوب $T_1$ و کوچک‌ترین بسامد $\\omega_1$ را دارد.',
        noteEn: 'The fundamental mode has the longest period $T_1$ and lowest frequency $\\omega_1$.',
      },
    ],
    workedExample: {
      titleFa: 'استخراج دقیق بسامدها، شکل مودها و آزمون تعامد در ساختمان دوطبقه فصل ۹',
      titleEn: 'Exact Eigenvalues, Mode Shapes & Orthogonality Verification for the 2-Story Frame',
      givenFa:
        'برای ساختمان برشی دوطبقه فصل ۹ با $\\mathbf{m} = \\text{diag}(100, 50)\\;\\text{t}$ و $\\mathbf{k} = \\begin{bmatrix} 30{,}000 & -10{,}000 \\\\ -10{,}000 & 10{,}000 \\end{bmatrix}\\;\\text{kN/m}$، هر دو بسامد طبیعی، زمان تناوب، شکل مودها (بام=۱)، جرم‌های مودال و تعامد مودال را محاسبه کنید.',
      givenEn:
        'Compute $\\omega_1, \\omega_2, T_1, T_2, \\boldsymbol{\\phi}_1, \\boldsymbol{\\phi}_2, M_1, M_2$ and verify orthogonality for the Chapter 9 two-story building.',
      steps: [
        {
          fa: 'گام ۱ — تشکیل معادله مشخصه $\\det(\\mathbf{k} - \\omega^2\\mathbf{m}) = 0$ (با $k=10{,}000, m=50, k/m=200$):',
          en: 'Step 1 — Characteristic equation $\\det(\\mathbf{k}-\\omega^2\\mathbf{m})=0$:',
          latex: '(3k - 2m\\omega^2)(k - m\\omega^2) - k^2 = 0 \\implies (2m\\omega^2 - k)(m\\omega^2 - 2k) = 0',
        },
        {
          fa: 'گام ۲ — استخراج بسامدها و دوره‌های تناوب دقیق:',
          en: 'Step 2 — Exact natural frequencies and periods:',
          latex: '\\omega_1 = \\sqrt{0.5(200)} = 10.0\\;\\text{rad/s}\\;(T_1 = 0.628\\;\\text{s}),\\qquad \\omega_2 = \\sqrt{2(200)} = 20.0\\;\\text{rad/s}\\;(T_2 = 0.314\\;\\text{s})',
        },
        {
          fa: 'گام ۳ — یافتن شکل مودها با نرمال‌سازی بام برابر $1$ از سطر دوم ($-k\\phi_{1n} + (k - m\\omega_n^2)\\phi_{2n} = 0$):',
          en: 'Step 3 — Roof-normalized mode shapes:',
          latex: '\\boldsymbol{\\phi}_1 = \\begin{bmatrix} 0.5 \\\\ 1.0 \\end{bmatrix},\\qquad \\boldsymbol{\\phi}_2 = \\begin{bmatrix} -1.0 \\\\ 1.0 \\end{bmatrix}',
        },
        {
          fa: 'گام ۴ — محاسبه جرم‌های مودال و راستی‌آزمایی تعامد:',
          en: 'Step 4 — Modal masses and orthogonality check:',
          latex: 'M_1 = 100(0.25)+50(1) = 75\\;\\text{t},\\quad M_2 = 100(1)+50(1) = 150\\;\\text{t},\\quad \\boldsymbol{\\phi}_1^T\\mathbf{m}\\boldsymbol{\\phi}_2 = 0.5(100)(-1) + 1(50)(1) = 0\\;\\checkmark',
        },
      ],
      answerFa:
        'مود اول هم‌فاز ($[0.5, 1]^T$) با $T_1 = 0.628\\;\\text{s}$ و مود دوم مخالف‌فاز ($[-1, 1]^T$) با $T_2 = 0.314\\;\\text{s}$ دقیقاً نسبت به $\\mathbf{m}$ و $\\mathbf{k}$ متعامد هستند.',
      answerEn:
        'In-phase Mode 1 ($T_1=0.628\\;\\text{s}$) and out-of-phase Mode 2 ($T_2=0.314\\;\\text{s}$) satisfy exact orthogonality.',
    },
    diagramType: 'seis_mdof_modes',
    diagramCaptionFa: 'شکل مودهای طبیعی اول (هم‌فاز بدون گره میانی) و دوم (مخالف‌فاز با یک گره تغییر علامت) در ساختمان چندطبقه.',
    diagramCaptionEn: 'First (in-phase) and second (out-of-phase) natural vibration modes of a multistory building.',
    commonMistakesFa: [
      'تصور اینکه شکل مودها به تنهایی متعامدند ($\\boldsymbol{\\phi}_1^T\\boldsymbol{\\phi}_2 = 0$)؛ در حالت کلی تعامد «با وزن ماتریس جرم» ($\\boldsymbol{\\phi}_1^T\\mathbf{m}\\boldsymbol{\\phi}_2 = 0$) برقرار است و تنها وقتی همه جرم‌ها برابر باشند $\\boldsymbol{\\phi}_1^T\\boldsymbol{\\phi}_2 = 0$ می‌شود!',
      'مرتب‌نکردن مودها از کوچک‌ترین بسامد ($\\omega_1$) به بزرگ‌ترین بسامد ($\\omega_N$).',
    ],
    commonMistakesEn: [
      'Checking $\\boldsymbol{\\phi}_1^T\\boldsymbol{\\phi}_2=0$ instead of mass-weighted orthogonality $\\boldsymbol{\\phi}_1^T\\mathbf{m}\\boldsymbol{\\phi}_2=0$.',
      'Failing to order modes from lowest frequency ($\\omega_1$) to highest ($\\omega_N$).',
    ],
    practicalNotesFa: [
      'تعداد نقاط تغییر علامت (گره‌ها) در شکل مود $n$ام یک ساختمان برشی منظم دقیقاً برابر $n - 1$ است (مود ۱: ۰ گره، مود ۲: ۱ گره، مود ۳: ۲ گره).',
    ],
    practicalNotesEn: [
      'In a regular shear building, the $n$-th mode shape crosses zero exactly $n-1$ times above the base.',
    ],
    exercises: [
      {
        id: 'ch10_ex1',
        questionFa: 'در مثال حل‌شده بالا، اگر نرمال‌سازی جرمی ($\\hat{\\boldsymbol{\\phi}}_n^T\\mathbf{m}\\hat{\\boldsymbol{\\phi}}_n = 1$) بخواهیم، بردارهای $\\hat{\\boldsymbol{\\phi}}_1$ و $\\hat{\\boldsymbol{\\phi}}_2$ را بنویسید.',
        questionEn: 'Write the mass-normalized mode shapes $\\hat{\\boldsymbol{\\phi}}_1, \\hat{\\boldsymbol{\\phi}}_2$ for the benchmark 2-story building.',
        solutionFa: 'با تقسیم هر مود بر $\\sqrt{M_n}$ داریم $\\hat{\\boldsymbol{\\phi}}_1 = \\frac{1}{\\sqrt{75}}[0.5, 1.0]^T = [0.0577, 0.1155]^T$ و $\\hat{\\boldsymbol{\\phi}}_2 = \\frac{1}{\\sqrt{150}}[-1.0, 1.0]^T = [-0.0816, 0.0816]^T$.',
        solutionEn: '$\\hat{\\boldsymbol{\\phi}}_1 = [0.0577, 0.1155]^T$ and $\\hat{\\boldsymbol{\\phi}}_2 = [-0.0816, 0.0816]^T$.',
        solutionLatex: '\\hat{\\boldsymbol{\\phi}}_n = \\frac{\\boldsymbol{\\phi}_n}{\\sqrt{M_n}}',
      },
    ],
    summaryFa:
      'فصل ۱۰ پایه تحلیل مودال است: استخراج $(\\omega_n, \\boldsymbol{\\phi}_n)$، اثبات تعامد نسبت به $\\mathbf{m}$ و $\\mathbf{k}$، بسط مودال ارتعاش آزاد و الگوریتم‌های عددی حل مقدار ویژه.',
    summaryEn:
      'Chapter 10 develops MDOF natural frequencies, mode shapes, orthogonality, modal free vibration, and practical numerical eigensolvers.',
    references: ['Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 10, pp. 403–445. [منبع اصلی]'],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: 'mdof_modal',
    academicExt: {
      lastReviewedDate: '2026-12-04',
      standardDisclaimerFa: DISCLAIMER_FA,
      standardDisclaimerEn: DISCLAIMER_EN,
      interactiveSandboxType: 'dynamics_seismic_lab',
      interactiveSandboxDefaultTab: 'mdof_modal_rayleigh',
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: 'part2_mdof',
        chapterNumber: 10,
        pages: '403–445',
        phaseStatus: 'full_content',
        targetContentPhase: 4,
      },
      tieredExercises: [
        {
          id: 'ch10_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'در یک سیستم MDOF با جرم‌های نامساوی طبقات، شرط عمومی تعامد بین مود اول و دوم کدام است؟',
          questionEn: 'For an MDOF system with unequal story masses, what is the general orthogonality condition between Modes 1 and 2?',
          optionsFa: [
            '$\\boldsymbol{\\phi}_1^T\\boldsymbol{\\phi}_2 = 0$',
            '$\\boldsymbol{\\phi}_1^T\\mathbf{m}\\boldsymbol{\\phi}_2 = 0$',
            '$\\boldsymbol{\\phi}_1 + \\boldsymbol{\\phi}_2 = \\mathbf{0}$',
          ],
          optionsEn: [
            '$\\boldsymbol{\\phi}_1^T\\boldsymbol{\\phi}_2 = 0$',
            '$\\boldsymbol{\\phi}_1^T\\mathbf{m}\\boldsymbol{\\phi}_2 = 0$',
            '$\\boldsymbol{\\phi}_1 + \\boldsymbol{\\phi}_2 = \\mathbf{0}$',
          ],
          correctIndex: 1,
          solutionFa: 'مودهای طبیعی همیشه نسبت به ماتریس‌های جرم و سختی متعامدند ($\\boldsymbol{\\phi}_1^T\\mathbf{m}\\boldsymbol{\\phi}_2 = 0$ و $\\boldsymbol{\\phi}_1^T\\mathbf{k}\\boldsymbol{\\phi}_2 = 0$).',
          solutionEn: 'Natural modes are orthogonal with respect to $\\mathbf{m}$ and $\\mathbf{k}$.',
        },
      ],
    },
  },

  // ============================================================================
  // CHAPTER 11 — Damping in Structures
  // Covers Sec. 11.1–11.5 (pp. 447–466)
  // ============================================================================
  f7_ch11: {
    subtopicId: 'f7_ch11',
    facultyId: 'fac07',
    code: 'CE-721',
    titleFa: 'فصل ۱۱ چوپرا: میرایی در سازه‌ها (ساختمان میلیکان، ریلی، کاگی و میرایی غیرکلاسیک)',
    titleEn: 'Chopra Ch. 11: Damping in Structures (Millikan Library, Rayleigh, Caughey & Nonclassical)',
    prerequisitesFa: ['نسبت میرایی ویسکوز فصل ۲ و پهنای نیم‌توان فصل ۳', 'تعامد مودال فصل ۱۰'],
    prerequisitesEn: ['Viscous damping (Ch. 2–3)', 'Modal orthogonality (Ch. 10)'],
    learningObjectivesFa: [
      'تحلیل یافته‌های آزمایشگاهی واقعی روی ساختمان ۹طبقه کتابخانه میلیکان (افزایش میرایی و کاهش فرکانس با رشد دامنه زلزله) (بخش 11.1).',
      'انتخاب مهندسی نسبت‌های میرایی مودال توصیه‌شده بر اساس جنس سازه و سطح تنش (بخش 11.2).',
      'تشکیل ماتریس میرایی کلاسیک $\\mathbf{c}$ به سه روش: میرایی ریلی ($a_0\\mathbf{m}+a_1\\mathbf{k}$)، سری کاگی و برهم‌نهی ماتریس‌های میرایی مودال (بخش‌های 11.3 و 11.4).',
      'شناخت شرایط پیدایش ماتریس میرایی غیرکلاسیک (اندرکنش خاک–سازه، جداسازی پایه، میراگرهای تکمیلی) (بخش 11.5).',
    ],
    learningObjectivesEn: [
      'Interpret field measurements from the 9-story Millikan Library building across ambient, shaker, and earthquake amplitudes (Sec. 11.1).',
      'Select realistic modal damping ratios by structural material and stress level (Sec. 11.2).',
      'Construct classical damping matrices via Rayleigh, Caughey series, and modal-damping superposition (Sec. 11.3–11.4).',
      'Recognize nonclassical damping in soil–structure interaction, base isolation, and supplemental-damper systems (Sec. 11.5).',
    ],
    introductionFa:
      'برخلاف ماتریس‌های جرم $\\mathbf{m}$ و سختی $\\mathbf{k}$ که از ابعاد و مدول الاستیسیته قابل محاسبه‌اند، ماتریس میرایی $\\mathbf{c}$ را نمی‌توان از نقشه سازه استخراج کرد! فصل یازدهم کتاب چوپرا (صفحات ۴۴۷ تا ۴۶۶) توضیح می‌دهد چگونه نسبت‌های میرایی مودال $\\zeta_n$ از اندازه‌گیری‌های واقعی برآورد می‌شوند و چگونه هنگام نیاز (مثلاً در تحلیل تاریخچه زمانی غیرخطی یا غیرکلاسیک)، ماتریس $\\mathbf{c}$ بدون ایجاد خطای میرایی مصنوعی در مودهای بالا ساخته می‌شود.',
    introductionEn:
      'Unlike $\\mathbf{m}$ and $\\mathbf{k}$, structural damping cannot be calculated directly from blueprints. Chapter 11 (pp. 447–466) bridges experimental damping measurements (Millikan Library) to Rayleigh, Caughey, modal-superposition, and nonclassical damping matrices.',
    conceptualExplanationFa: [
      'بخش 11.1 (خواص ارتعاشی ساختمان کتابخانه میلیکان — ص 447–451): آزمایش‌های ارتعاش اجباری و ثبت چندین زلزله (مانند سن‌فرناندو ۱۹۷۱ و ویتیر ۱۹۸۷) در ساختمان ۹طبقه بتن‌آرمه کتابخانه میلیکان کالتک یک واقعیت کلیدی را نشان داد: با افزایش شدت تکانش (از ارتعاش محیطی تا زلزله شدید)، بسامد طبیعی سازه کاهش می‌یابد (به‌علت ترک‌خوردگی و نرم‌شدن اجزای غیرسازه‌ای) و نسبت میرایی افزایش می‌یابد (از حدود $1\\text{–}2\\%$ به بیش از $5\\text{–}7\\%$).',
      'بخش 11.2 (برآورد نسبت‌های میرایی مودال — ص 452–454): جدول توصیه‌شده نیومارک–هال در چوپرا مقادیر عملی $\\zeta$ را تفکیک می‌کند: در تنش‌های کاری (حدود نصف تنش تسلیم)، فولاد جوشی $2\\text{–}3\\%$، بتن‌آرمه با ترک‌خوردگی قابل توجه $3\\text{–}5\\%$ و فولاد پیچی $5\\text{–}7\\%$؛ در سطح نزدیک تسلیم، فولاد جوشی $5\\text{–}7\\%$ و بتن‌آرمه $7\\text{–}10\\%$. در طراحی آیین‌نامه‌ای استاندارد معمولاً $\\zeta = 5\\%$ مبنای طیف طرح است.',
      'بخش 11.3 و 11.4 (ماتریس میرایی کلاسیک: ریلی، کاگی و برهم‌نهی مودال — ص 454–464): در تحلیل مودال خطی (فصل ۱۲ و ۱۳) اصلاً نیازی به تشکیل ماتریس $\\mathbf{c}$ نیست و مستقیماً $\\zeta_n$ داده می‌شود! اما در تحلیل عددی مستقیم (فصل ۱۶) به $\\mathbf{c}$ نیاز داریم. ساده‌ترین فرم، **میرایی ریلی** $\\mathbf{c} = a_0\\mathbf{m} + a_1\\mathbf{k}$ است که نسبت میرایی مود $n$ را برابر $\\zeta_n = \\frac{a_0}{2\\omega_n} + \\frac{a_1\\omega_n}{2}$ می‌دهد؛ با انتخاب دو مود مرجع $(i, j)$، ضرایب $a_0, a_1$ دقیق تنظیم می‌شوند، اما مودهای بالاتر از $\\omega_j$ به‌طور خطی بیش‌میرا می‌شوند و مودهای بین $\\omega_i$ و $\\omega_j$ کمی کم‌میرا هستند! اگر بخواهیم بیش از دو مود را تنظیم کنیم از **سری کاگی** یا (بسیار پایدارتر و دقیق‌تر) از **برهم‌نهی ماتریس‌های میرایی مودال** $\\mathbf{c} = \\mathbf{m}\\left(\\sum_{n=1}^N \\frac{2\\zeta_n\\omega_n}{M_n}\\boldsymbol{\\phi}_n\\boldsymbol{\\phi}_n^T\\right)\\mathbf{m}$ استفاده می‌کنیم که برای همه $N$ مود مقدار دقیق $\\zeta_n$ را می‌دهد (هرچند ماتریس $\\mathbf{c}$ حاصل پُر است).',
      'بخش 11.5 (ماتریس میرایی غیرکلاسیک — ص 464–466): هرگاه سازه از دو زیرساخت با میرایی کاملاً متفاوت ساخته شود — مانند ساختمان بتنی ($\\zeta \\approx 5\\%$) روی خاک نرم با میرایی تشعشعی ($\\zeta \\approx 20\\%$) یا روی جداساز پایه ($\\zeta \\approx 15\\text{–}25\\%$) یا مجهز به میراگرهای ویسکوز موضعی — ماتریس $\\mathbf{C} = \\boldsymbol{\\Phi}^T\\mathbf{c}\\boldsymbol{\\Phi}$ دیگر قطری نیست (عناصر غیرقطری بزرگ دارد) و سیستم «غیرکلاسیک» است که تحلیل دقیق آن در فصل ۱۴ انجام می‌شود.',
    ],
    conceptualExplanationEn: [
      'Sec. 11.1–11.2 (Millikan Library & Damping Ratios, pp. 447–454): Full-scale measurements show frequency softening and damping growth with shaking amplitude; Newmark–Hall tables guide $\\zeta$ selection by material and stress level.',
      'Sec. 11.3–11.4 (Classical Damping Matrices, pp. 454–464): Rayleigh damping $\\mathbf{c}=a_0\\mathbf{m}+a_1\\mathbf{k}$ matches two target modes exactly (over-damping higher modes); Caughey series and modal-damping superposition match arbitrary $\\zeta_n$ across all modes.',
      'Sec. 11.5 (Nonclassical Damping, pp. 464–466): Combining subsystems with contrasting damping (SSI, base isolation, discrete dampers) yields coupled $\\boldsymbol{\\Phi}^T\\mathbf{c}\\boldsymbol{\\Phi}$, requiring Chapter 14 state-space methods.',
    ],
    definitions: [
      {
        termFa: 'میرایی ریلی (Rayleigh Damping)',
        termEn: 'Rayleigh Damping',
        defFa: 'ترکیب خطی ماتریس جرم و سختی ($\\mathbf{c} = a_0\\mathbf{m} + a_1\\mathbf{k}$) که دقیقاً توسط مودهای نامیرا قطری می‌شود.',
        defEn: 'Proportional damping $\\mathbf{c}=a_0\\mathbf{m}+a_1\\mathbf{k}$ diagonalized exactly by undamped modes.',
      },
      {
        termFa: 'میرایی غیرکلاسیک (Nonclassical Damping)',
        termEn: 'Nonclassical Damping',
        defFa: 'حالتی که در آن $\\boldsymbol{\\Phi}^T\\mathbf{c}\\boldsymbol{\\Phi}$ قطری نیست و معادلات مودال از طریق جمله میرایی به هم کوپل می‌مانند.',
        defEn: 'Damping whose modal matrix $\\boldsymbol{\\Phi}^T\\mathbf{c}\\boldsymbol{\\Phi}$ retains non-negligible off-diagonal coupling terms.',
      },
    ],
    formulas: [
      {
        nameFa: 'ماتریس میرایی ریلی و نسبت میرایی مود $n$ (بخش 11.4)',
        nameEn: 'Rayleigh Damping Matrix & Modal Damping Ratio (Sec. 11.4)',
        latex: '\\mathbf{c} = a_0\\mathbf{m} + a_1\\mathbf{k},\\qquad \\zeta_n = \\frac{a_0}{2\\omega_n} + \\frac{a_1\\omega_n}{2}',
        symbolsFa: 'اگر $\\zeta_i = \\zeta_j = \\zeta$ برای دو مود $i, j$ باشد: $a_0 = \\zeta\\frac{2\\omega_i\\omega_j}{\\omega_i+\\omega_j}$ و $a_1 = \\zeta\\frac{2}{\\omega_i+\\omega_j}$.',
        symbolsEn: 'For equal $\\zeta$ at $\\omega_i, \\omega_j$: $a_0=\\zeta\\frac{2\\omega_i\\omega_j}{\\omega_i+\\omega_j}$ and $a_1=\\zeta\\frac{2}{\\omega_i+\\omega_j}$.',
      },
      {
        nameFa: 'برهم‌نهی ماتریس‌های میرایی مودال (بخش 11.4)',
        nameEn: 'Superposition of Modal Damping Matrices (Sec. 11.4)',
        latex: '\\mathbf{c} = \\mathbf{m}\\left(\\sum_{n=1}^{N} \\frac{2\\zeta_n\\omega_n}{M_n}\\boldsymbol{\\phi}_n\\boldsymbol{\\phi}_n^T\\right)\\mathbf{m}',
        symbolsFa: 'میرایی دقیق و دلخواه $\\zeta_n$ را برای تک‌تک مودها بدون ناپایداری عددی سری کاگی تولید می‌کند.',
        symbolsEn: 'Constructs exact specified $\\zeta_n$ for every mode without Caughey’s ill-conditioning.',
      },
    ],
    units: [
      {
        quantityFa: 'ضرایب ریلی ($a_0$ و $a_1$)',
        quantityEn: 'Rayleigh Coefficients ($a_0, a_1$)',
        siUnit: 's⁻¹ · s',
        noteFa: '$a_0$ یکای معکوس ثانیه (متناسب با جرم) و $a_1$ یکای ثانیه (متناسب با سختی) دارد.',
        noteEn: '$a_0$ has units $\\text{s}^{-1}$ and $a_1$ has units $\\text{s}$.',
      },
    ],
    workedExample: {
      titleFa: 'محاسبه ضرایب میرایی ریلی و بررسی بیش‌میرایی مودهای بالاتر',
      titleEn: 'Rayleigh Damping Calibration & High-Mode Overdamping Audit',
      givenFa:
        'برای ساختمان دوطبقه فصل ۱۰ با $\\omega_1 = 10\\;\\text{rad/s}$ و $\\omega_2 = 20\\;\\text{rad/s}$، ضرایب $a_0$ و $a_1$ را برای $\\zeta_1 = \\zeta_2 = 5\\%$ بیابید، ماتریس $\\mathbf{c}$ را بنویسید، و بررسی کنید که اگر مود سومی با $\\omega_3 = 60\\;\\text{rad/s}$ وجود داشت، میرایی آن چقدر می‌شد.',
      givenEn:
        'Calibrate Rayleigh coefficients for $\\omega_1=10, \\omega_2=20\\;\\text{rad/s}$ at $\\zeta=5\\%$, assemble $\\mathbf{c}$, and check $\\zeta$ at $\\omega_3=60\\;\\text{rad/s}$.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه $a_0$ و $a_1$ برای $\\zeta = 0.05$:',
          en: 'Step 1 — Compute $a_0$ and $a_1$:',
          latex: 'a_0 = 0.05\\frac{2(10)(20)}{10+20} = 0.6667\\;\\text{s}^{-1},\\qquad a_1 = 0.05\\frac{2}{10+20} = 0.003333\\;\\text{s}',
        },
        {
          fa: 'گام ۲ — تشکیل ماتریس میرایی $\\mathbf{c} = 0.6667\\mathbf{m} + 0.003333\\mathbf{k}$:',
          en: 'Step 2 — Assemble $\\mathbf{c}$:',
          latex: '\\mathbf{c} = \\begin{bmatrix} 66.67 + 100.0 & -33.33 \\\\ -33.33 & 33.33 + 33.33 \\end{bmatrix} = \\begin{bmatrix} 166.7 & -33.3 \\\\ -33.3 & 66.7 \\end{bmatrix}\\;\\text{kN}\\cdot\\text{s/m}',
        },
        {
          fa: 'گام ۳ — بررسی بیش‌میرایی در $\\omega_3 = 60\\;\\text{rad/s}$ و کمینه میرایی در $\\omega = \\sqrt{200} = 14.14\\;\\text{rad/s}$:',
          en: 'Step 3 — Check high-mode overdamping and midpoint minimum:',
          latex: '\\zeta_3 = \\frac{0.6667}{120} + \\frac{0.003333(60)}{2} = 10.56\\%,\\qquad \\zeta_{\\min} = \\sqrt{a_0 a_1} = 4.71\\%',
        },
      ],
      answerFa:
        'با $a_0 = 0.667\\;\\text{s}^{-1}$ و $a_1 = 0.00333\\;\\text{s}$، میرایی در دو مود اول دقیقاً $5.0\\%$ است، بین آن‌ها به $4.71\\%$ می‌رسد و در $\\omega_3 = 60\\;\\text{rad/s}$ به $10.56\\%$ صعود می‌کند.',
      answerEn:
        'Rayleigh damping hits exact $5.0\\%$ at $\\omega_1, \\omega_2$, dips to $4.71\\%$ midway, and rises to $10.56\\%$ at $\\omega_3=60\\;\\text{rad/s}$.',
    },
    diagramType: 'seis_mdof_modes',
    diagramCaptionFa: 'منحنی میرایی ریلی $\\zeta(\\omega) = \\frac{a_0}{2\\omega} + \\frac{a_1\\omega}{2}$ و انتخاب دو بسامد مرجع $\\omega_i, \\omega_j$.',
    diagramCaptionEn: 'Rayleigh damping curve showing mass-proportional ($1/\\omega$) and stiffness-proportional ($\\omega$) branches.',
    commonMistakesFa: [
      'انتخاب $\\omega_i = \\omega_1$ و $\\omega_j = \\omega_2$ در یک ساختمان ۲۰ طبقه؛ این کار مودهای ۴ به بالا را به شدت بیش‌میرا کرده و برش طبقات بالا را غیرمحافظه‌کارانه کم می‌کند! باید $\\omega_j$ را روی مودی تنظیم کرد که مجموع جرم مؤثر به ۹۰٪ برسد.',
    ],
    commonMistakesEn: [
      'Anchoring Rayleigh damping at $\\omega_1$ and $\\omega_2$ in a tall building, severely overdamping modes 4+.',
    ],
    practicalNotesFa: [
      'در آزمایشگاه `DynamicsSeismicLab` (تب مودال و ریلی در پایین صفحه) می‌توانید دو بسامد مرجع ریلی را جابه‌جا کنید و اثر آن را روی میرایی تمام مودها ببینید.',
    ],
    practicalNotesEn: [
      'Use the integrated `DynamicsSeismicLab` below to tune Rayleigh anchor frequencies interactively.',
    ],
    exercises: [
      {
        id: 'ch11_ex1',
        questionFa: 'چرا در مدل‌سازی ساختمان مجهز به جداساز پایه ($\\zeta_b = 20\\%$) و روسازه بتنی ($\\zeta_s = 5\\%$)، ماتریس میرایی غیرکلاسیک می‌شود؟',
        questionEn: 'Why does a base-isolated building ($\\zeta_b=20\\%$, $\\zeta_s=5\\%$) exhibit nonclassical damping?',
        solutionFa: 'زیرا توزیع میرایی در ارتفاع با توزیع جرم یا سختی متناسب نیست (تمام اتلاف در لایه جداساز متمرکز شده است)؛ در نتیجه ماتریس $\\boldsymbol{\\Phi}^T\\mathbf{c}\\boldsymbol{\\Phi}$ عناصر غیرقطری بزرگی پیدا می‌کند.',
        solutionEn: 'Damping is concentrated at the isolation interface rather than proportional to $\\mathbf{m}$ or $\\mathbf{k}$, creating large off-diagonal terms in $\\boldsymbol{\\Phi}^T\\mathbf{c}\\boldsymbol{\\Phi}$.',
      },
    ],
    summaryFa:
      'فصل ۱۱ برآورد تجربی میرایی (میلیکان و جداول نیومارک–هال)، ساخت ماتریس میرایی کلاسیک (ریلی، کاگی، برهم‌نهی مودال) و منشأ میرایی غیرکلاسیک را روشن می‌سازد.',
    summaryEn:
      'Chapter 11 covers experimental damping ratios, Rayleigh/Caughey/modal-superposition classical damping matrices, and nonclassical damping origins.',
    references: ['Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 11, pp. 447–466. [منبع اصلی]'],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: 'mdof_modal',
    academicExt: {
      lastReviewedDate: '2026-12-04',
      standardDisclaimerFa: DISCLAIMER_FA,
      standardDisclaimerEn: DISCLAIMER_EN,
      interactiveSandboxType: 'dynamics_seismic_lab',
      interactiveSandboxDefaultTab: 'mdof_modal_rayleigh',
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: 'part2_mdof',
        chapterNumber: 11,
        pages: '447–466',
        phaseStatus: 'full_content',
        targetContentPhase: 4,
      },
      tieredExercises: [
        {
          id: 'ch11_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'در میرایی ریلی $\\mathbf{c} = a_0\\mathbf{m} + a_1\\mathbf{k}$، اگر $\\zeta_1 = \\zeta_3 = 5\\%$ تنظیم شود، نسبت میرایی مود میانی (مود ۲) و مودهای بالاتر (مود ۵) به ترتیب چگونه است؟',
          questionEn: 'If Rayleigh damping sets $\\zeta_1 = \\zeta_3 = 5\\%$, how do $\\zeta_2$ and $\\zeta_5$ compare to $5\\%$?',
          optionsFa: [
            '$\\zeta_2 < 5\\%$ و $\\zeta_5 > 5\\%$',
            '$\\zeta_2 > 5\\%$ و $\\zeta_5 < 5\\%$',
            'هر دو دقیقاً برابر $5\\%$',
          ],
          optionsEn: [
            '$\\zeta_2 < 5\\%$ and $\\zeta_5 > 5\\%$',
            '$\\zeta_2 > 5\\%$ and $\\zeta_5 < 5\\%$',
            'Both exactly $5\\%$',
          ],
          correctIndex: 0,
          solutionFa: 'منحنی ریلی بین دو نقطه مرجع اندکی پایین‌تر از $5\\%$ و پس از $\\omega_3$ به‌صورت صعودی بالای $5\\%$ قرار می‌گیرد.',
          solutionEn: 'The Rayleigh curve dips slightly below $5\\%$ between anchors and grows linearly above $\\omega_3$.',
        },
      ],
    },
  },

  // ============================================================================
  // CHAPTER 12 — Dynamic Analysis and Response of Linear Systems
  // Covers Sec. 12.1–12.14 (pp. 467–512)
  // ============================================================================
  f7_ch12: {
    subtopicId: 'f7_ch12',
    facultyId: 'fac07',
    code: 'CE-722',
    titleFa: 'فصل ۱۲ چوپرا: تحلیل دینامیکی مودال، میراگر جرمی (TMD)، تصحیح استاتیکی و شتاب مود',
    titleEn: 'Chopra Ch. 12: Modal Dynamic Analysis, Tuned Mass Dampers, Static Correction & Mode Acceleration',
    prerequisitesFa: ['پاسخ هارمونیک فصل ۳', 'بسط مودال و تعامد فصل ۱۰', 'میرایی کلاسیک فصل ۱۱'],
    prerequisitesEn: ['Harmonic response (Ch. 3)', 'Modal orthogonality (Ch. 10)', 'Classical damping (Ch. 11)'],
    learningObjectivesFa: [
      'تحلیل پاسخ هارمونیک سیستم ۲-DOF و طراحی «جاذب ارتعاش / میراگر جرمی تنظیم‌شده (TMD)» (بخش‌های 12.1 و 12.2).',
      'استخراج معادلات مودال نامتداخل نامیرا و با میرایی کلاسیک، بازگشت به تغییرمکان $\\mathbf{u}(t)$ و بازیابی نیروهای اعضا (بخش‌های 12.3 تا 12.7).',
      'بسط مودال بردار توزیع فضایی نیرو ($\\mathbf{s} = \\sum \\mathbf{s}_n$) و محاسبه ضرایب مشارکت مودال $\\bar{r}_n$ برای تعیین تعداد مودهای لازم (بخش‌های 12.8 تا 12.11).',
      'اجرای روش «تصحیح استاتیکی» و روش «برهم‌نهی شتاب مود» (شامل تعمیم ویرایش چهارم به بارهای دلخواه روی سکوهای دریایی) برای همگرایی سریع‌تر نیروهای داخلی (بخش‌های 12.12 تا 12.14).',
    ],
    learningObjectivesEn: [
      'Analyze 2-DOF harmonic vibration and design Tuned Mass Dampers (TMD) (Sec. 12.1–12.2).',
      'Derive uncoupled modal equations and recover displacements and element forces (Sec. 12.3–12.7).',
      'Expand spatial load vectors ($\\mathbf{s}=\\sum \\mathbf{s}_n$) and evaluate modal contribution factors $\\bar{r}_n$ (Sec. 12.8–12.11).',
      'Apply Static Correction and Mode Acceleration Superposition (including arbitrary ocean-wave loads) for fast internal-force convergence (Sec. 12.12–12.14).',
    ],
    introductionFa:
      'فصل دوازدهم کتاب چوپرا (صفحات ۴۶۷ تا ۵۱۲) نشان می‌دهد چرا «تحلیل مودال» شاهکار ریاضیات مهندسی است: یک سازه با صدها درجه آزادی با تغییر مختصات $\\mathbf{u} = \\boldsymbol{\\Phi}\\mathbf{q}$ به مجموعه‌ای از معادلات SDOF مستقل تبدیل می‌شود که تمام ابزارهای بخش اول (فصول ۲ تا ۵) مستقیماً روی هر یک اجرا می‌گردند. علاوه بر این، چوپرا مفاهیم بسیار ارزشمند TMD، ضرایب مشارکت مودال $\\bar{r}_n$ و روش شتاب مود را ارائه می‌کند.',
    introductionEn:
      'Chapter 12 (pp. 467–512) transforms coupled linear MDOF dynamics into independent SDOF modal equations, introducing Tuned Mass Dampers (TMD), modal contribution factors $\\bar{r}_n$, Static Correction, and Mode Acceleration Superposition.',
    conceptualExplanationFa: [
      'بخش 12.1 و 12.2 (سیستم ۲-DOF هارمونیک و جاذب ارتعاش TMD — ص 467–472): سیستم ۲-DOF دارای دو قله تشدید در $\\omega_1$ و $\\omega_2$ و یک نقطه صفر پاسخ (ضد-تشدید) است. اگر یک جرم کوچک ثانویه $m_2$ با فنر $k_2$ روی سازه اصلی نصب کنیم و فرکانس آن را دقیقاً روی فرکانس تحریک یا سازه اصلی تنظیم کنیم ($\\sqrt{k_2/m_2} = \\omega_1$)، جرم ثانویه (TMD — مانند پاندول ۶۶۰ تنی برج تایپه ۱۰۱) دقیقاً در فاز مخالف نوسان کرده و نیروی تکان‌دهنده را خنثی می‌کند تا دامنه سازه اصلی به صفر میل کند!',
      'بخش 12.3 تا 12.7 (معادلات مودال نامتداخل، تغییرمکان، نیروهای اعضا و جمع‌بندی — ص 472–482): با جایگذاری $\\mathbf{u} = \\boldsymbol{\\Phi}\\mathbf{q}$ و پیش‌ضرب در $\\boldsymbol{\\Phi}^T$، به لطف تعامد مودال $N$ معادله کاملاً مستقل حاصل می‌شود: $\\ddot{q}_n + 2\\zeta_n\\omega_n\\dot{q}_n + \\omega_n^2 q_n = P_n(t)/M_n$ که $P_n(t) = \\boldsymbol{\\phi}_n^T\\mathbf{p}(t)$ نیروی تعمیم‌یافته مود $n$ است. سپس $\\mathbf{u}(t) = \\sum \\boldsymbol{\\phi}_n q_n(t)$ و نیروهای اعضا یا از $\\mathbf{u}(t)$ یا از نیروهای استاتیکی معادل مودال $\\mathbf{f}_n(t) = \\mathbf{k}\\boldsymbol{\\phi}_n q_n(t) = \\omega_n^2\\mathbf{m}\\boldsymbol{\\phi}_n q_n(t)$ به دست می‌آیند.',
      'بخش 12.8 تا 12.11 (بسط مودال بردار نیرو $\\mathbf{s}$، ضرایب مشارکت $\\bar{r}_n$ و تعداد مود لازم — ص 482–496): برای بارهای تفکیک‌پذیر $\\mathbf{p}(t) = \\mathbf{s}\\,p(t)$، چوپرا بردار فضایی $\\mathbf{s}$ را به سهم‌های مودال $\\mathbf{s} = \\sum \\mathbf{s}_n = \\sum \\Gamma_n\\mathbf{m}\\boldsymbol{\\phi}_n$ (با $\\Gamma_n = \\boldsymbol{\\phi}_n^T\\mathbf{s}/M_n$) تجزیه می‌کند. آنگاه هر کمیت پاسخ $r(t)$ (مانند برش پایه یا خیز بام) برابر $r(t) = \\sum r_n^{\\text{st}} [\\omega_n^2 D_n(t)]$ می‌شود و «ضریب مشارکت مودال» $\\bar{r}_n = r_n^{\\text{st}}/r^{\\text{st}}$ (با خاصیت دقیق $\\sum \\bar{r}_n = 1$) سهم هر مود را مستقل از تاریخچه زمانی آشکار می‌سازد! نتیجه کلیدی بخش 12.11: برای محاسبه نیروهای داخلی (برش و لنگر) همیشه به مودهای بیشتری نسبت به تغییرمکان بام نیاز است.',
      'بخش 12.12 تا 12.14 (تصحیح استاتیکی و روش برهم‌نهی شتاب مود — ص 496–503): در سیستم‌هایی با صدها DOF، اگر تنها $J$ مود اول را نگه داریم، خطای برش مودهای بالا ($n > J$) در نیروها محسوس است. از آنجا که مودهای بسیار صلب ($\\omega_n \\gg \\omega_{\\text{load}}$) تقریباً شبه‌استاتیکی پاسخ می‌دهند، در «روش تصحیح استاتیکی» سهم استاتیکی مودهای حذف‌شده ($\\mathbf{u}^{\\text{st}} - \\sum_{n=1}^J \\mathbf{u}_n^{\\text{st}}$) به پاسخ مودال افزوده می‌شود. در فرم معادل و حتی توانمندتر «روش برهم‌نهی شتاب مود» (بخش 12.13 و تعمیم به بارهای غیرتفکیک‌پذیر مانند موج روی سکوهای دریایی در بخش 12.14 ویرایش ۴)، پاسخ به صورت $\\mathbf{u}(t) = \\mathbf{k}^{-1}\\mathbf{p}(t) - \\sum_{n=1}^J \\frac{\\boldsymbol{\\phi}_n}{\\omega_n^2 M_n}(M_n\\ddot{q}_n + C_n\\dot{q}_n)$ نوشته می‌شود که به علت ظاهر شدن عامل $1/\\omega_n^2$ با تعداد بسیار کمتری مود همگرا می‌گردد!',
    ],
    conceptualExplanationEn: [
      'Sec. 12.1–12.2 (2-DOF Harmonic & TMD, pp. 467–472): Tuning an auxiliary mass–spring ($\\omega_a = \\omega_1$) creates an anti-resonance notch that cancels primary structural vibration.',
      'Sec. 12.3–12.7 (Uncoupled Modal Equations, pp. 472–482): Classical damping decouples the $N$-DOF system into $N$ independent SDOF modal oscillators.',
      'Sec. 12.8–12.11 (Spatial Load Expansion & Contribution Factors $\\bar{r}_n$, pp. 482–496): Expanding $\\mathbf{s}=\\sum \\mathbf{s}_n$ isolates time-independent $\\bar{r}_n$ ($\\sum \\bar{r}_n=1$) and proves member forces demand more modes than roof drift.',
      'Sec. 12.12–12.14 (Static Correction & Mode Acceleration, pp. 496–503): Adding the quasi-static residual of truncated high modes—generalized to arbitrary non-separable loads in 4th Ed.—dramatically accelerates force convergence.',
    ],
    definitions: [
      {
        termFa: 'میراگر جرمی تنظیم‌شده (TMD)',
        termEn: 'Tuned Mass Damper (TMD)',
        defFa: 'جرم–فنر–میراگر ثانویه متصل به بام سازه بلند که فرکانس آن نزدیک فرکانس مود اول سازه تنظیم می‌شود تا انرژی ارتعاش باد یا تحریک هارمونیک را جذب کند.',
        defEn: 'Auxiliary mass–spring–damper tuned to the primary structural frequency to suppress resonant motion.',
      },
      {
        termFa: 'ضریب مشارکت مودال ($\\bar{r}_n$)',
        termEn: 'Modal Contribution Factor ($\\bar{r}_n$)',
        defFa: 'نسبت پاسخ استاتیکی مود $n$ به کل پاسخ استاتیکی ($r_n^{\\text{st}}/r^{\\text{st}}$)؛ مجموع آن روی همه مودها دقیقاً برابر $1$ است.',
        defEn: 'Ratio $r_n^{\\text{st}}/r^{\\text{st}}$ quantifying mode $n$’s static share of response quantity $r$ ($\\sum \\bar{r}_n=1$).',
      },
      {
        termFa: 'روش شتاب مود (Mode Acceleration Method)',
        termEn: 'Mode Acceleration Superposition',
        defFa: 'تکنیک بهبود همگرایی تحلیل مودال که پاسخ استاتیکی کامل $\\mathbf{k}^{-1}\\mathbf{p}(t)$ را دقیق حفظ کرده و فقط بخش دینامیکی (اینرسی و میرایی) را برحسب مودها بسط می‌دهد.',
        defEn: 'Superposition method retaining exact static response $\\mathbf{k}^{-1}\\mathbf{p}(t)$ while expanding only inertial/damping terms modally.',
      },
    ],
    formulas: [
      {
        nameFa: 'معادله مودال نامتداخل برای میرایی کلاسیک (بخش 12.4)',
        nameEn: 'Uncoupled Modal Equation (Sec. 12.4)',
        latex: '\\ddot{q}_n + 2\\zeta_n\\omega_n\\dot{q}_n + \\omega_n^2 q_n = \\frac{P_n(t)}{M_n},\\qquad P_n(t) = \\boldsymbol{\\phi}_n^T\\mathbf{p}(t)',
        symbolsFa: '$q_n(t)$: مختصات مودال، $P_n(t)$: نیروی تعمیم‌یافته مود $n$.',
        symbolsEn: '$q_n(t)$: modal coordinate; $P_n(t)$: generalized modal force.',
      },
      {
        nameFa: 'بسط فضایی بردار نیرو و ضریب مشارکت مودال (بخش 12.8–12.10)',
        nameEn: 'Spatial Force Expansion & Modal Contribution Factor (Sec. 12.8–12.10)',
        latex: '\\mathbf{s} = \\sum_{n=1}^{N} \\mathbf{s}_n = \\sum_{n=1}^{N} \\Gamma_n\\mathbf{m}\\boldsymbol{\\phi}_n,\\qquad \\Gamma_n = \\frac{\\boldsymbol{\\phi}_n^T\\mathbf{s}}{M_n},\\qquad \\sum_{n=1}^{N}\\bar{r}_n = 1',
        symbolsFa: '$\\mathbf{s}_n$: سهم فضایی مود $n$ از توزیع بار $\\mathbf{s}$.',
        symbolsEn: '$\\mathbf{s}_n$: $n$-th modal spatial load distribution.',
      },
      {
        nameFa: 'روش برهم‌نهی شتاب مود برای بار دلخواه (بخش 12.13–12.14)',
        nameEn: 'Mode Acceleration Superposition (Sec. 12.13–12.14)',
        latex: '\\mathbf{u}(t) = \\mathbf{k}^{-1}\\mathbf{p}(t) - \\sum_{n=1}^{J} \\frac{\\boldsymbol{\\phi}_n}{\\omega_n^2}\\left(\\ddot{q}_n(t) + 2\\zeta_n\\omega_n\\dot{q}_n(t)\\right)',
        symbolsFa: 'به دلیل عامل $1/\\omega_n^2$، سهم مودهای بالا بسیار سریع‌تر از روش جابه‌جایی مودال معمولی ناچیز می‌شود.',
        symbolsEn: 'The $1/\\omega_n^2$ factor accelerates convergence of member forces using far fewer modes $J$.',
      },
    ],
    units: [
      {
        quantityFa: 'مختصات مودال ($q_n$)',
        quantityEn: 'Modal Coordinate ($q_n$)',
        siUnit: 'm (وقتی $\\boldsymbol{\\phi}_n$ بی‌بعد باشد)',
        noteFa: 'اگر نرمال‌سازی جرمی ($M_n=1$) باشد، $q_n$ واحد $\\text{m}\\cdot\\sqrt{\\text{t}}$ دارد اما ضرب $\\boldsymbol{\\phi}_n q_n$ همیشه بر حسب متر است.',
        noteEn: 'Product $\\boldsymbol{\\phi}_n q_n$ always yields physical meters regardless of normalization.',
      },
    ],
    workedExample: {
      titleFa: 'طراحی جاذب ارتعاش (TMD) برای برج بلند و تجزیه فضایی بار روی ساختمان دوطبقه',
      titleEn: 'TMD Tuning for a Tall Tower & Modal Force Expansion on the 2-Story Frame',
      givenFa:
        '(الف) برجی با جرم مؤثر مود اول $m_1 = 1000\\;\\text{t}$ و بسامد $f_1 = 0.50\\;\\text{Hz}$ ($\\omega_1 = \\pi\\;\\text{rad/s}$) تحت بار باد هارمونیک تشدیدی قرار دارد. یک TMD با نسبت جرمی $2\\%$ ($m_2 = 20\\;\\text{t}$) طراحی کنید. (ب) در ساختمان دوطبقه فصل ۱۰، بردار نیروی بام $\\mathbf{s} = [0, 1]^T$ را به دو سهم مودال $\\mathbf{s}_1, \\mathbf{s}_2$ تجزیه و $\\bar{V}_{b1}, \\bar{V}_{b2}$ را بیابید.',
      givenEn:
        '(a) Design a 2% mass-ratio TMD ($m_2=20\\;\\text{t}$) for a tower ($m_1=1000\\;\\text{t}$, $f_1=0.50\\;\\text{Hz}$). (b) Expand roof load $\\mathbf{s}=[0,1]^T$ into $\\mathbf{s}_1, \\mathbf{s}_2$ for the Ch. 10 two-story building.',
      steps: [
        {
          fa: 'گام ۱ (طراحی TMD) — هم‌فرکانسی جاذب با سازه اصلی ($\\omega_a = \\omega_1 = \\pi\\;\\text{rad/s}$):',
          en: 'Step 1 (TMD Tuning) — Match absorber frequency $\\omega_a = \\omega_1$:',
          latex: 'k_2 = m_2\\omega_1^2 = 20\\,\\pi^2 = 197.4\\;\\text{kN/m} \\implies u_{1o}(\\omega=\\omega_1) = 0,\\quad u_{2o} = -\\frac{p_o}{k_2}',
        },
        {
          fa: 'گام ۲ (بسط فضایی $\\mathbf{s}=[0,1]^T$) — محاسبه $\\Gamma_1, \\Gamma_2$ با $M_1=75, M_2=150$:',
          en: 'Step 2 (Modal Force Expansion) — Compute $\\Gamma_1, \\Gamma_2$:',
          latex: '\\Gamma_1 = \\frac{\\boldsymbol{\\phi}_1^T\\mathbf{s}}{M_1} = \\frac{1}{75},\\quad \\Gamma_2 = \\frac{\\boldsymbol{\\phi}_2^T\\mathbf{s}}{M_2} = \\frac{1}{150}',
        },
        {
          fa: 'گام ۳ — تشکیل سهم‌های فضایی $\\mathbf{s}_1, \\mathbf{s}_2$ و کنترل جمع $\\bar{V}_{b1} + \\bar{V}_{b2} = 1$:',
          en: 'Step 3 — Modal spatial loads and base-shear contribution sum:',
          latex: '\\mathbf{s}_1 = \\begin{bmatrix} 2/3 \\\\ 2/3 \\end{bmatrix},\\quad \\mathbf{s}_2 = \\begin{bmatrix} -2/3 \\\\ 1/3 \\end{bmatrix} \\implies \\bar{V}_{b1} = \\frac{4}{3},\\quad \\bar{V}_{b2} = -\\frac{1}{3}\\;(\\text{جمع} = 1.00\\;\\checkmark)',
        },
      ],
      answerFa:
        'سختی TMD برابر $197.4\\;\\text{kN/m}$ پاسخ سازه اصلی در فرکانس تشدید را خنثی می‌کند. در ساختمان دوطبقه، $\\mathbf{s}_1 + \\mathbf{s}_2 = [0, 1]^T$ و مجموع ضرایب مشارکت مودال برش پایه دقیقاً برابر $1$ است.',
      answerEn:
        'TMD stiffness $k_2=197.4\\;\\text{kN/m}$ cancels primary resonance; modal load expansion reproduces exact $\\mathbf{s}$ and $\\sum \\bar{V}_{bn}=1$.',
    },
    diagramType: 'seis_mdof_modes',
    diagramCaptionFa: 'اثر ضد-تشدید میراگر جرمی تنظیم‌شده (TMD) و تجزیه فضایی بار به سهم‌های مودال $\\mathbf{s}_n$.',
    diagramCaptionEn: 'TMD anti-resonance notch and spatial load expansion into modal distributions $\\mathbf{s}_n$.',
    commonMistakesFa: [
      'به‌کاربردن تحلیل مودال کلاسیک روی سازه‌ای که وارد محدوده غیرخطی (تسلیم) شده یا میرایی غیرکلاسیک شدید دارد بدون توجه به محدودیت خطی‌بودن.',
      'قضاوت درباره کافی‌بودن تعداد مودها صرفاً بر اساس تغییرمکان بام، در حالی که برش طبقات و نیروهای تکیه‌گاهی به مودهای بالاتری نیاز دارند.',
    ],
    commonMistakesEn: [
      'Applying classical linear modal superposition after inelastic yielding.',
      'Selecting mode count solely from roof displacement while neglecting higher-mode member shear.',
    ],
    practicalNotesFa: [
      'در تحلیل بار امواج دریا روی سکوهای دریایی (پیوند به `fac11:f11_offshore`)، روش برهم‌نهی شتاب مود (بخش 12.14) خطای برش مودهای بالا را تقریباً به صفر می‌رساند.',
    ],
    practicalNotesEn: [
      'For offshore platforms under wave loads (`fac11:f11_offshore`), Mode Acceleration Superposition (Sec. 12.14) eliminates modal truncation error in leg forces.',
    ],
    exercises: [
      {
        id: 'ch12_ex1',
        questionFa: 'چرا در روش «شتاب مود» (بخش 12.13) برای رسیدن به دقت ۱٪ در برش پایه به مودهای بسیار کمتری نسبت به روش جابه‌جایی مودال نیاز است؟',
        questionEn: 'Why does the Mode Acceleration Method achieve 1% base-shear accuracy with far fewer modes than standard Mode Displacement?',
        solutionFa: 'زیرا پاسخ استاتیکی کامل $\\mathbf{k}^{-1}\\mathbf{p}(t)$ بدون هیچ‌گونه برش مودالی حفظ می‌شود و مودهای حذف‌شده که بسیار صلب‌اند ($\\omega_n$ بزرگ) با ضریب $1/\\omega_n^2$ در بخش دینامیکی سهم ناچیزی دارند.',
        solutionEn: 'The exact static response $\\mathbf{k}^{-1}\\mathbf{p}(t)$ is preserved completely, and truncated stiff modes decay rapidly as $1/\\omega_n^2$.',
      },
    ],
    summaryFa:
      'فصل ۱۲ کلید حل دینامیکی سیستم‌های خطی MDOF است: TMD، معادلات مودال نامتداخل، بسط فضایی بار $\\mathbf{s}_n$، ضرایب مشارکت $\\bar{r}_n$ و تسریع همگرایی با تصحیح استاتیکی و شتاب مود.',
    summaryEn:
      'Chapter 12 masters linear MDOF forced response: TMDs, uncoupled modal equations, spatial load expansion, contribution factors, Static Correction, and Mode Acceleration.',
    references: ['Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 12, pp. 467–512. [منبع اصلی]'],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: 'mdof_modal',
    academicExt: {
      lastReviewedDate: '2026-12-04',
      standardDisclaimerFa: DISCLAIMER_FA,
      standardDisclaimerEn: DISCLAIMER_EN,
      interactiveSandboxType: 'dynamics_seismic_lab',
      interactiveSandboxDefaultTab: 'mdof_modal_rayleigh',
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: 'part2_mdof',
        chapterNumber: 12,
        pages: '467–512',
        phaseStatus: 'full_content',
        targetContentPhase: 4,
      },
      tieredExercises: [
        {
          id: 'ch12_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'در یک جاذب ارتعاش (TMD) بدون میرایی، برای حذف کامل ارتعاش سازه اصلی در فرکانس تحریک $\\omega$، بسامد طبیعی جاذب $\\omega_a = \\sqrt{k_2/m_2}$ چگونه تنظیم می‌شود؟',
          questionEn: 'To cancel steady-state primary motion under harmonic load at frequency $\\omega$, an undamped TMD must be tuned to:',
          optionsFa: ['$\\omega_a = 2\\omega$', '$\\omega_a = \\omega$', '$\\omega_a = \\omega/2$'],
          optionsEn: ['$\\omega_a = 2\\omega$', '$\\omega_a = \\omega$', '$\\omega_a = \\omega/2$'],
          correctIndex: 1,
          solutionFa: 'تنظیم دقیق $\\omega_a = \\omega$ باعث صفر شدن صورت کسر پاسخ سازه اصلی در آن فرکانس می‌شود.',
          solutionEn: 'Tuning $\\omega_a = \\omega$ creates an exact zero in the primary mass transfer function.',
        },
      ],
    },
  },

  // ============================================================================
  // CHAPTER 13 — Earthquake Analysis of Linear Systems
  // Covers Sec. 13.1–13.11 (pp. 513–615)
  // ============================================================================
  f7_ch13: {
    subtopicId: 'f7_ch13',
    facultyId: 'fac07',
    code: 'CE-723',
    titleFa: 'فصل ۱۳ چوپرا: تحلیل زلزله‌ای MDOF (RHA، RSA، CQC، پوش هم‌زمان P–M و CQC3)',
    titleEn: 'Chopra Ch. 13: Earthquake Analysis of Linear MDOF Systems (RHA, RSA, CQC, Envelopes & CQC3)',
    prerequisitesFa: ['طیف پاسخ خطی فصل ۶', 'مدل‌سازی MDOF و پلان نامتقارن فصل ۹', 'تحلیل مودال فصل ۱۰ و ۱۲'],
    prerequisitesEn: ['Linear response spectra (Ch. 6)', 'MDOF & unsymmetric plans (Ch. 9)', 'Modal analysis (Ch. 10, 12)'],
    learningObjectivesFa: [
      'استخراج کامل تحلیل تاریخچه پاسخ مودال زلزله (RHA): ضریب مشارکت $\\Gamma_n$، جرم مؤثر مودال $M_n^*$ ($\\sum M_n^* = M$) و ارتفاع مؤثر $h_n^*$ (بخش‌های 13.1 و 13.2).',
      'تحلیل تاریخچه پاسخ ساختمان‌های با پلان نامتقارن، پیچش ساختمان‌های متقارن تحت حرکت چرخشی زمین، پل‌های چندتکیه‌گاهی و اثر فرضیات مدل‌سازی (بخش‌های 13.3 تا 13.6).',
      'اجرای تحلیل طیف پاسخ (RSA) و مقایسه قواعد ترکیب مودال ABSSUM، SRSS و CQC (درکیورقیان) در پلان‌های متقارن و نامتقارن (بخش‌های 13.7 تا 13.9).',
      'به‌کارگیری مباحث جدید ویرایش چهارم چوپرا: «پوش طیف‌پاسخ برای نیروهای هم‌زمان ($P\\text{–}M$)» و «پاسخ به حرکت چندمؤلفه‌ای زمین (قواعد ۳۰٪/۴۰٪ و CQC3)» (بخش‌های 13.10 و 13.11).',
    ],
    learningObjectivesEn: [
      'Derive modal RHA parameters: $\\Gamma_n$, effective modal mass $M_n^*$ ($\\sum M_n^*=M$), and effective height $h_n^*$ (Sec. 13.1–13.2).',
      'Analyze unsymmetric plans, rotational ground motion, multisupport bridges, and structural idealization impacts (Sec. 13.3–13.6).',
      'Perform Response Spectrum Analysis (RSA) comparing ABSSUM, SRSS, and CQC for symmetric and unsymmetric plans (Sec. 13.7–13.9).',
      'Apply 4th-Edition additions: simultaneous-response $P\\text{–}M$ spectral envelopes and multicomponent ground-motion rules (30%/40% & CQC3) (Sec. 13.10–13.11).',
    ],
    introductionFa:
      'فصل سیزدهم طولانی‌ترین و کاربردی‌ترین فصل بخش دوم کتاب چوپرا (صفحات ۵۱۳ تا ۶۱۵) و قلب تپنده طراحی لرزه‌ای مدرن در نرم‌افزارهای تحلیل سازه است. در این فصل یاد می‌گیریم چگونه پاسخ یک ساختمان چندطبقه یا پل را با دو روش بنیادین «تحلیل تاریخچه پاسخ مودال (RHA)» و «تحلیل طیف پاسخ (RSA)» محاسبه کنیم، چرا قاعده CQC در ساختمان‌های نامتقارن جایگزین SRSS می‌شود، و چگونه نیروهای هم‌زمان ستون‌ها ($P\\text{–}M$) و زلزله دومؤلفه‌ای (CQC3) به‌درستی ترکیب شوند.',
    introductionEn:
      'Chapter 13 (pp. 513–615) is the cornerstone of practical earthquake analysis: modal RHA, Response Spectrum Analysis (RSA), effective modal mass $M_n^*$, CQC modal correlation for unsymmetric plans, simultaneous $P\\text{–}M$ interaction envelopes, and multicomponent CQC3 rules.',
    conceptualExplanationFa: [
      'بخش 13.1 و 13.2 (تحلیل تاریخچه پاسخ مودال RHA و ساختمان‌های متقارن — ص 514–540): با جایگذاری $\\mathbf{p}_{\\text{eff}} = -\\mathbf{m}\\boldsymbol{\\iota}\\ddot{u}_g(t)$، معادله هر مود برابر $\\ddot{q}_n + 2\\zeta_n\\omega_n\\dot{q}_n + \\omega_n^2 q_n = -\\Gamma_n\\ddot{u}_g(t)$ است که $\\Gamma_n = L_n/M_n$ و $L_n = \\boldsymbol{\\phi}_n^T\\mathbf{m}\\boldsymbol{\\iota}$. پس $q_n(t) = \\Gamma_n D_n(t)$ که $D_n(t)$ پاسخ یک SDOF فصل ۶ با $(T_n, \\zeta_n)$ است! نیروهای استاتیکی معادل مود $n$ برابر $\\mathbf{f}_n(t) = \\mathbf{s}_n A_n(t)$ هستند؛ برش پایه مود $n$ برابر $V_{bn}(t) = M_n^* A_n(t)$ (با **جرم مؤثر مودال** $M_n^* = L_n^2/M_n$ که مجموع آن روی همه مودها دقیقاً برابر جرم کل سازه است: $\\sum M_n^* = M$) و لنگر واژگونی برابر $M_{bn}(t) = h_n^* V_{bn}(t)$ است. همین معیار $90\\%$ جرم مؤثر اساس آیین‌نامه‌ها برای انتخاب تعداد مودهاست!',
      'بخش 13.3 تا 13.6 (پلان نامتقارن، پیچش پلان متقارن، پل‌های چندتکیه‌گاهی و اثر مدل‌سازی — ص 540–562): در پلان نامتقارن (بخش 13.3)، هر مود هم مؤلفه انتقالی و هم پیچشی دارد و برش قاب‌های سمت نرم و سمت صلب کاملاً نامساوی است. بخش 13.4 نشان می‌دهد حتی یک ساختمان کاملاً متقارن نیز در اثر مؤلفه چرخشی موج‌های لرزه‌ای زمین دچار پیچش می‌شود (مبنای علمی «پیچش اتفاقی» آیین‌نامه‌ها). بخش 13.5 تحلیل RHA پل‌های چنددهانه را با جمع پاسخ شبه‌استاتیکی و مودال دینامیکی حل می‌کند و بخش 13.6 نشان می‌دهد فرض غیرواقعی تیر صلب (ساختمان برشی) می‌تواند پاسخ مودهای بالا را تغییر دهد.',
      'بخش 13.7 تا 13.9 (تحلیل طیف پاسخ RSA و قواعد ABSSUM، SRSS و CQC — ص 562–587): چون در RSA فقط بیشینه مطلق هر مود $r_{no}$ را از طیف پاسخ می‌دانیم و از هم‌زمانی و علامت آن‌ها بی‌خبریم، از قواعد ترکیب آماری استفاده می‌کنیم: (۱) **ABSSUM** ($\\sum |r_{no}|$): کران بالای بسیار محافظه‌کارانه؛ (۲) **SRSS** ($\\sqrt{\\sum r_{no}^2}$): عالی برای مودهای با فرکانس‌های کاملاً مجزا (ساختمان‌های متقارن منظم)؛ (۳) **CQC (ترکیب مربعی کامل — ویلسون، درکیورقیان و بایو)**: شامل ضریب همبستگی $\\rho_{in}$ که همبستگی مودهای نزدیک به هم ($0.8 < \\omega_i/\\omega_n < 1.25$) را لحاظ می‌کند و برای **ساختمان‌های با پلان نامتقارن (بخش 13.9) کاملاً ضروری است**! یک دام بسیار مهم امتحانی و مهندسی (بخش 13.8): هر کمیت هدف (مانند برش طبقه، دریفت یا لنگر ستون) باید «مستقیماً از مقادیر مودال همان کمیت» ترکیب SRSS/CQC شود — هرگز نیروهای استاتیکی طبقات $\\mathbf{f}_{no}$ را SRSS نکنید و سپس از آن‌ها برش یا لنگر بگیرید (تعادل در RSA برقرار نیست و علامت‌ها گم می‌شوند)!',
      'بخش 13.10 (پوش طیف‌پاسخ برای پاسخ‌های هم‌زمان $P\\text{–}M$ — مبحث جدید ویرایش ۴، ص 587–595): در طراحی ستون بتن‌آرمه یا فولادی، به ترکیب هم‌زمان نیروی محوری $P$ و لنگر $M$ نیاز داریم؛ اگر بیشینه $P$ و بیشینه $M$ از RSA را هم‌زمان فرض کنیم بیش از حد محافظه‌کارانه است (چون هم‌زمان رخ نمی‌دهند). روش منون–درکیورقیان در بخش 13.10 یک «بیضی پوش» دقیق از ماتریس کوواریانس مودال می‌سازد تا زوج‌های هم‌زمان واقعی $(P, M)$ مستقیماً کنترل شوند.',
      'بخش 13.11 (حرکت چندمؤلفه‌ای زمین و قاعده CQC3 — مبحث جدید ویرایش ۴، ص 595–601): زلزله واقعی دو مؤلفه افقی عمود بر هم و یک مؤلفه قائم دارد. علاوه بر قواعد تقریبی SRSS و ۳۰٪/۴۰٪ ($100\\% X + 30\\% Y$)، قاعده دقیق **CQC3** بیشینه پاسخ را روی تمام زوایای ممکن تابش زلزله بدون نیاز به اجرای ده‌ها چرخش محور محاسبه می‌کند!',
    ],
    conceptualExplanationEn: [
      'Sec. 13.1–13.2 (Modal RHA & Symmetric Buildings, pp. 514–540): Seismic modal equations give $q_n(t)=\\Gamma_n D_n(t)$, effective modal mass $M_n^* = L_n^2/M_n$ ($\\sum M_n^* = M$), and effective modal height $h_n^*$.',
      'Sec. 13.3–13.6 (Unsymmetric Plans, Accidental Torsion & Bridges, pp. 540–562): Covers coupled lateral–torsional RHA, rotational ground motion, multiple-support bridge RHA, and modeling sensitivity.',
      'Sec. 13.7–13.9 (RSA: ABSSUM, SRSS & CQC, pp. 562–587): Combines modal peaks via CQC correlation $\\rho_{in}$ (essential for closely spaced unsymmetric modes) and warns to combine each target response quantity directly rather than combining equivalent floor forces.',
      'Sec. 13.10–13.11 (4th-Edition Additions: $P\\text{–}M$ Envelopes & CQC3, pp. 587–601): Constructs simultaneous interaction ellipses and multicomponent critical-angle CQC3 combinations.',
    ],
    definitions: [
      {
        termFa: 'جرم مؤثر مودال ($M_n^*$) و ارتفاع مؤثر ($h_n^*$)',
        termEn: 'Effective Modal Mass ($M_n^*$) & Height ($h_n^*$)',
        defFa: '$M_n^* = L_n^2/M_n$ سهم جرم سازه در برش پایه مود $n$ است ($\\sum M_n^* = M$) و $h_n^* = L_n^\\theta / L_n$ بازوی لنگر واژگونی پایه مود $n$ است.',
        defEn: '$M_n^*=L_n^2/M_n$ measures mode $n$’s mass participation ($\\sum M_n^*=M$); $h_n^*$ is its overturning lever arm.',
      },
      {
        termFa: 'قاعده ترکیب مودال CQC',
        termEn: 'Complete Quadratic Combination (CQC)',
        defFa: 'قاعده دقیق ترکیب بیشینه‌های مودال با ضریب همبستگی $\\rho_{in}$ که کوپلینگ آماری مودهای با بسامد نزدیک (به‌ویژه در پلان‌های نامتقارن) را لحاظ می‌کند.',
        defEn: 'Modal combination rule accounting for statistical cross-correlation $\\rho_{in}$ between closely spaced modes.',
      },
      {
        termFa: 'قاعده CQC3',
        termEn: 'CQC3 Multicomponent Rule',
        defFa: 'تعمیم CQC برای ترکیب هم‌زمان دو مؤلفه افقی متعامد زلزله به ازای بحرانی‌ترین زاویه تابش زلزله.',
        defEn: 'Generalization of CQC finding the critical-angle peak response under orthogonal horizontal ground motions.',
      },
    ],
    formulas: [
      {
        nameFa: 'ضریب مشارکت، جرم مؤثر و ارتفاع مؤثر مودال (بخش 13.1–13.2)',
        nameEn: 'Modal Participation, Effective Mass & Effective Height (Sec. 13.1–13.2)',
        latex: 'L_n = \\boldsymbol{\\phi}_n^T\\mathbf{m}\\boldsymbol{\\iota},\\quad \\Gamma_n = \\frac{L_n}{M_n},\\quad M_n^* = \\frac{L_n^2}{M_n},\\quad \\sum_{n=1}^{N} M_n^* = M,\\quad h_n^* = \\frac{\\sum_{j} h_j m_j \\phi_{jn}}{L_n}',
        symbolsFa: 'بیشینه برش پایه مود $n$: $V_{bno} = M_n^* A_n$ و بیشینه لنگر واژگونی مود $n$: $M_{bno} = h_n^* V_{bno}$.',
        symbolsEn: 'Peak modal base shear $V_{bno}=M_n^* A_n$ and base overturning moment $M_{bno}=h_n^* V_{bno}$.',
      },
      {
        nameFa: 'قواعد ترکیب مودال SRSS و CQC (بخش 13.7)',
        nameEn: 'SRSS & CQC Modal Combination Rules (Sec. 13.7)',
        latex: 'r_{o,\\text{SRSS}} = \\sqrt{\\sum_{n=1}^{N} r_{no}^2},\\qquad r_{o,\\text{CQC}} = \\sqrt{\\sum_{i=1}^{N}\\sum_{n=1}^{N} \\rho_{in}\\,r_{io}\\,r_{no}}',
        symbolsFa: 'در CQC، علامت جبری $r_{io}$ و $r_{no}$ باید حتماً حفظ شود (مثلاً هنگام ترکیب برش یا تنش‌های هم‌علامت/مخالف‌علامت).',
        symbolsEn: 'Crucially, algebraic signs of $r_{io}$ and $r_{no}$ must be preserved inside CQC cross terms.',
      },
      {
        nameFa: 'ضریب همبستگی مودال درکیورقیان در CQC (برای $\\zeta_i = \\zeta_n = \\zeta$) (بخش 13.7)',
        nameEn: 'Der Kiureghian CQC Correlation Coefficient (Sec. 13.7)',
        latex: '\\rho_{in} = \\frac{8\\zeta^2(1+\\beta_{in})\\beta_{in}^{3/2}}{(1-\\beta_{in}^2)^2 + 4\\zeta^2\\beta_{in}(1+\\beta_{in})^2},\\qquad \\beta_{in} = \\frac{\\omega_i}{\\omega_n}',
        symbolsFa: 'وقتی $\\beta_{in} = 1$ باشد $\\rho_{in} = 1$ و وقتی مودها کاملاً دور باشند $\\rho_{in} \\to 0$ (تبدیل CQC به SRSS).',
        symbolsEn: '$\\rho_{in}=1$ for identical frequencies and approaches $0$ for well-separated modes (reducing CQC to SRSS).',
      },
    ],
    units: [
      {
        quantityFa: 'جرم مؤثر مودال ($M_n^*$) و درصد مشارکت جرمی',
        quantityEn: 'Effective Modal Mass ($M_n^*$) & Participation %',
        siUnit: 't · %',
        noteFa: 'ضابطه استاندارد آیین‌نامه‌ها: مجموع جرم مؤثر مودهای لحاظ‌شده باید حداقل $90\\%$ جرم کل سازه باشد.',
        noteEn: 'Building codes typically mandate $\\sum M_n^* \\ge 90\\%$ of total seismic mass.',
      },
    ],
    workedExample: {
      titleFa: 'تحلیل طیف پاسخ (RSA) کامل ساختمان دوطبقه فصل ۱۰ با مقایسه SRSS و CQC',
      titleEn: 'Complete RSA of the Benchmark 2-Story Frame (SRSS vs. CQC)',
      givenFa:
        'ساختمان دوطبقه فصل ۱۰ ($m_1=100, m_2=50\\;\\text{t}$؛ $h_1=4, h_2=8\\;\\text{m}$؛ $\\omega_1=10, \\omega_2=20\\;\\text{rad/s}$؛ $\\boldsymbol{\\phi}_1=[0.5, 1]^T, \\boldsymbol{\\phi}_2=[-1, 1]^T$؛ $M_1=75, M_2=150\\;\\text{t}$) تحت طیف طرح با $\\zeta=5\\%$، $A_1 = 0.60g = 5.886\\;\\text{m/s}^2$ و $A_2 = 0.90g = 8.829\\;\\text{m/s}^2$ قرار می‌گیرد. مقادیر $M_n^*, h_n^*, V_{bno}$ و برش پایه ترکیبی SRSS و CQC را بیابید.',
      givenEn:
        'Perform RSA on the Ch. 10 two-story building ($h_1=4, h_2=8\\;\\text{m}$) with $\\zeta=5\\%$, $A_1=0.60g$, $A_2=0.90g$, comparing SRSS and CQC base shear.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه $L_n$، $\\Gamma_n$ و جرم مؤثر $M_n^*$ (با کنترل مجموع $100\\%$):',
          en: 'Step 1 — Participation factors and effective modal masses:',
          latex: 'L_1 = 100\\;\\text{t},\\; \\Gamma_1 = 1.333,\\; M_1^* = \\frac{100^2}{75} = 133.33\\;\\text{t}\\;(88.9\\%);\\quad L_2 = -50\\;\\text{t},\\; \\Gamma_2 = -0.333,\\; M_2^* = 16.67\\;\\text{t}\\;(11.1\\%)',
        },
        {
          fa: 'گام ۲ — محاسبه ارتفاع مؤثر $h_n^*$ و بیشینه برش پایه هر مود:',
          en: 'Step 2 — Effective heights and modal peak base shears:',
          latex: 'h_1^* = \\frac{4(50)+8(50)}{100} = 6.0\\;\\text{m},\\; h_2^* = 0;\\qquad V_{b1o} = 133.33(5.886) = 784.8\\;\\text{kN},\\quad V_{b2o} = 16.67(8.829) = 147.2\\;\\text{kN}',
        },
        {
          fa: 'گام ۳ — ترکیب SRSS و مقایسه با CQC (در $\\beta_{12} = 10/20 = 0.50$، $\\rho_{12} = 0.0185$):',
          en: 'Step 3 — SRSS vs. CQC combination:',
          latex: 'V_{bo,\\text{SRSS}} = \\sqrt{784.8^2 + 147.2^2} = 798.5\\;\\text{kN},\\qquad V_{bo,\\text{CQC}} = \\sqrt{784.8^2 + 147.2^2 + 2(0.0185)(784.8)(147.2)} = 801.1\\;\\text{kN}',
        },
      ],
      answerFa:
        'جرم مؤثر مود اول $88.9\\%$ و مود دوم $11.1\\%$ (جمع دقیق $100\\%$) است. برش پایه ترکیبی CQC برابر $801.1\\;\\text{kN}$ و SRSS برابر $798.5\\;\\text{kN}$ است (اختلاف ناچیز به دلیل فاصله زیاد فرکانس‌ها، اما در پلان نامتقارن با $\\beta_{12}=0.95$، $\\rho_{12}=0.79$ شده و CQC حیاتی است).',
      answerEn:
        'Modal mass participation is $88.9\\% + 11.1\\% = 100\\%$; CQC base shear ($801.1\\;\\text{kN}$) closely matches SRSS ($798.5\\;\\text{kN}$) because modes are well separated.',
    },
    diagramType: 'seis_mdof_modes',
    diagramCaptionFa: 'تغییر ضریب همبستگی CQC ($\\rho_{in}$) بر حسب نسبت فرکانس $\\beta_{in} = \\omega_i/\\omega_n$ و میرایی $\\zeta$.',
    diagramCaptionEn: 'CQC modal correlation $\\rho_{in}$ versus frequency ratio $\\beta_{in}$ and damping $\\zeta$.',
    commonMistakesFa: [
      'ترکیب SRSS نیروهای استاتیکی طبقات ($f_{1o}, f_{2o}$) و سپس جمع آن‌ها برای برش پایه یا ضرب در ارتفاع برای لنگر! این کار یکی از خطرناک‌ترین اشتباهات RSA است؛ باید هر کمیت (برش، دریفت، لنگر) مستقیماً ترکیب مودال شود.',
      'حذف علامت منفی $r_{io}$ در فرمول CQC؛ در CQC جمله‌های متقاطع $2\\rho_{in}r_{io}r_{no}$ می‌توانند منفی باشند و خطای SRSS را اصلاح کنند.',
    ],
    commonMistakesEn: [
      'Combining modal floor forces first and then deriving shears/moments from those combined forces.',
      'Dropping algebraic signs of $r_{io}$ inside CQC cross terms.',
    ],
    practicalNotesFa: [
      'در نرم‌افزارهای تحلیل سازه (ETABS/SAP2000)، همیشه قاعده CQC را به‌عنوان پیش‌فرض ترکیب مودال انتخاب کنید زیرا برای مودهای دور خودکار به SRSS تبدیل می‌شود و برای مودهای نزدیک دقیق می‌ماند.',
    ],
    practicalNotesEn: [
      'Always default to CQC in commercial software—it smoothly reduces to SRSS for separated modes while remaining accurate for coupled torsional modes.',
    ],
    exercises: [
      {
        id: 'ch13_ex1',
        questionFa: 'در یک ساختمان با پلان نامتقارن ($\\zeta=5\\%$)، دو مود اول بسامدهای بسیار نزدیک $\\omega_1 = 9.5\\;\\text{rad/s}$ و $\\omega_2 = 10.0\\;\\text{rad/s}$ دارند ($\\beta_{12} = 0.95$). ضریب همبستگی $\\rho_{12}$ در CQC را محاسبه کنید.',
        questionEn: 'Compute the CQC correlation coefficient $\\rho_{12}$ for $\\beta_{12}=0.95$ and $\\zeta=0.05$.',
        solutionFa: 'با جایگذاری $\\beta=0.95$ و $\\zeta=0.05$ در فرمول درکیورقیان داریم: صورت $= 8(0.0025)(1.95)(0.95)^{1.5} = 0.03611$ و مخرج $= (1-0.9025)^2 + 4(0.0025)(0.95)(1.95)^2 = 0.00951 + 0.03612 = 0.04563$؛ پس $\\rho_{12} = 0.791$ (همبستگی بسیار قوی!).',
        solutionEn: 'Numerator $=0.03611$, denominator $=0.04563$, giving $\\rho_{12} = 0.791$ (strong modal correlation).',
        solutionLatex: '\\rho_{12} = \\frac{0.03611}{0.00951 + 0.03612} = 0.791',
      },
    ],
    summaryFa:
      'فصل ۱۳ تحلیل لرزه‌ای MDOF را کامل می‌کند: RHA مودال، جرم و ارتفاع مؤثر ($M_n^*, h_n^*$)، تحلیل طیف پاسخ (SRSS و CQC)، پوش هم‌زمان $P\\text{–}M$ و ترکیب چندمؤلفه‌ای CQC3.',
    summaryEn:
      'Chapter 13 completes linear MDOF earthquake analysis: RHA, effective modal mass/height, RSA with CQC, simultaneous $P\\text{–}M$ envelopes, and CQC3.',
    references: ['Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 13, pp. 513–615. [منبع اصلی]'],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: 'mdof_modal',
    academicExt: {
      lastReviewedDate: '2026-12-04',
      standardDisclaimerFa: DISCLAIMER_FA,
      standardDisclaimerEn: DISCLAIMER_EN,
      interactiveSandboxType: 'dynamics_seismic_lab',
      interactiveSandboxDefaultTab: 'mdof_modal_rayleigh',
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: 'part2_mdof',
        chapterNumber: 13,
        pages: '513–615',
        phaseStatus: 'full_content',
        targetContentPhase: 4,
      },
      tieredExercises: [
        {
          id: 'ch13_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'در تحلیل طیف پاسخ (RSA) یک ساختمان چندطبقه، کدام روش برای محاسبه بیشینه دریفت طبقه سوم صحیح است؟',
          questionEn: 'In RSA, how must the peak interstory drift of Story 3 be computed?',
          optionsFa: [
            'ابتدا جابه‌جایی طبقه ۳ و ۲ را جداگانه SRSS کرده و سپس از هم کم کنیم',
            'ابتدا دریفت طبقه ۳ را در هر مود ($\\Delta_{3n} = u_{3n} - u_{2n}$) حساب کرده و سپس مقادیر $\\Delta_{3n}$ را با CQC/SRSS ترکیب کنیم',
            'نیروهای طبقات را SRSS کرده و یک تحلیل استاتیکی انجام دهیم',
          ],
          optionsEn: [
            'Combine $u_3$ and $u_2$ separately by SRSS, then subtract',
            'Compute modal drift $\\Delta_{3n}=u_{3n}-u_{2n}$ in each mode, then combine $\\Delta_{3n}$ via CQC/SRSS',
            'Combine modal floor forces by SRSS and run static analysis',
          ],
          correctIndex: 1,
          solutionFa: 'قانون طلایی RSA (بخش 13.8): هر کمیت هدف باید ابتدا در تک‌تک مودها (با حفظ علامت) حساب شده و در پایان با CQC/SRSS ترکیب شود.',
          solutionEn: 'Always compute the target response quantity inside each mode first, then combine modal values via CQC/SRSS.',
        },
      ],
    },
  },
};
