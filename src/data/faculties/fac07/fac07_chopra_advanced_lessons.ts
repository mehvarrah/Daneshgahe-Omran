/**
 * Phase 5 — Part III: Chapters 19–23
 * Source Reference: Anil K. Chopra, "Dynamics of Structures: Theory and Applications
 * to Earthquake Engineering", Fourth Edition (Prentice Hall, 2012), Part III (pp. 757–881).
 *
 * Canonical Owner: Faculty 7 (`fac07` / CE-700: Earthquake Engineering & Structural Dynamics)
 * Independently authored educational prose, derivations, hand-verified numerical examples,
 * and assessments for «دانشگاه عمران».
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { CHOPRA_COURSE_ARCHITECTURE } from './chopra_tracking_matrix';

const DISCLAIMER_FA =
  'سرفصل این درس منطبق بر ویرایش چهارم کتاب دینامیک سازه‌های پروفسور آنیل کی. چوپرا (۲۰۱۲) و نگارش تمام درس‌نامه‌ها، مثال‌های عددی و تمرین‌ها به‌صورت مستقل برای «دانشگاه عمران» انجام شده است. برای طراحی و ارزیابی اجرایی، رعایت آخرین ویرایش آیین‌نامه‌های رسمی (استاندارد ۲۸۰۰، نشریه ۳۶۰، ASCE 7 و ASCE 41) الزامی است.';
const DISCLAIMER_EN =
  'Syllabus aligned with Anil K. Chopra, Dynamics of Structures (4th ed., 2012); all explanatory prose, derivations, and numerical examples are independently authored for Civil Engineering University.';

export const FAC07_CHOPRA_ADVANCED_LESSONS: Record<string, StandardUniversityLesson> = {
  // ============================================================================
  // CHAPTER 19 — Earthquake Response of Linearly Elastic Buildings
  // Covers Sec. 19.1–19.7, pp. 757–773
  // ============================================================================
  f7_ch19: {
    subtopicId: 'f7_ch19',
    facultyId: 'fac07',
    code: 'CE-729',
    titleFa: 'فصل ۱۹ چوپرا: پاسخ زلزله‌ای ساختمان‌های الاستیک خطی (اثر $T_1$، پارامتر $\\rho$ و مودهای بالاتر)',
    titleEn: 'Chopra Ch. 19: Earthquake Response of Linearly Elastic Buildings ($T_1$, $\\rho$ & Higher Modes)',
    prerequisitesFa: [
      'تحلیل طیف پاسخ و ضرایب مشارکت مودال ساختمان‌های MDOF (فصل ۱۳)',
      'ارتعاش آزاد و نسبت فرکانس‌های قاب برشی در برابر طره خمشی (فصول ۱۰ و ۱۷)',
    ],
    prerequisitesEn: [
      'MDOF Response Spectrum Analysis and modal contribution factors (Ch. 13)',
      'Natural frequency ratios of shear frames vs. flexural cantilevers (Ch. 10 & 17)',
    ],
    learningObjectivesFa: [
      'تعریف پارامتر بی‌بعد نسبت سختی تیر به ستون ($\\rho$) که طیف کامل رفتار ساختمان‌ها را از طره خمشی ($\\rho = 0$) تا ساختمان برشی ($\\rho = \\infty$) پوشش می‌دهد (بخش‌های 19.1 و 19.2).',
      'تحلیل رفتار ضرایب مشارکت مودال $\\bar{r}_n$ برای تغییرمکان بام، برش پایه، برش طبقات بالا و لنگر واژگونی (بخش 19.3).',
      'تبیین اثر افزایش دوره تناوب اصلی $T_1$ و کاهش $\\rho$ بر جهش سهم مودهای بالاتر و بروز «اثر شلاقی» در طبقات بالایی (بخش‌های 19.4 تا 19.6).',
      'تعیین معیار مهندسی انتخاب تعداد مودهای لازم در تحلیل لرزه‌ای ساختمان‌های بلند و دیواربرشی (بخش 19.7).',
    ],
    learningObjectivesEn: [
      'Define the beam-to-column stiffness ratio $\\rho$ spanning from flexural cantilever walls ($\\rho=0$) to shear buildings ($\\rho=\\infty$) (Sec. 19.1–19.2).',
      'Interpret modal contribution factors $\\bar{r}_n$ across roof displacement, base shear, upper-story shears, and overturning moments (Sec. 19.3).',
      'Quantify how increasing $T_1$ and decreasing $\\rho$ amplify higher-mode responses and upper-story whiplash (Sec. 19.4–19.6).',
      'Establish practical engineering criteria for how many modes to include in multistory RSA (Sec. 19.7).',
    ],
    introductionFa:
      'بخش سوم کتاب چوپرا تمام نظریه‌های فصول ۱ تا ۱۸ را وارد دنیای واقعی طراحی و ارزیابی ساختمان‌های چندطبقه می‌کند. در فصل نوزدهم (صفحات ۷۵۷ تا ۷۷۳)، چوپرا با تعریف یک خانواده معیار از قاب‌های ۵ طبقه که تنها با دو پارامتر مهندسی — دوره تناوب اصلی $T_1$ و نسبت سختی تیر به ستون $\\rho$ — کنترل می‌شوند، نشان می‌دهد دقیقاً چه زمانی یک ساختمان شبیه SDOF مود اول رفتار می‌کند و چه زمانی مودهای بالاتر برش و دریفت طبقات بالا را زیرورو می‌کنند!',
    introductionEn:
      'Part III translates structural dynamics theory into multistory building engineering. Chapter 19 (pp. 757–773) studies a benchmark family of 5-story frames governed by fundamental period $T_1$ and beam-to-column stiffness ratio $\\rho$, revealing exactly when higher modes dominate building response.',
    conceptualExplanationFa: [
      'بخش‌های 19.1 و 19.2 (خانواده قاب‌های ۵ طبقه، طیف طرح و پارامتر $\\rho$ — ص 757–762): هر ساختمان چندطبقه منظم را می‌توان میان دو حد فیزیکی جای داد: (۱) **ساختمان برشی ایده‌آل** ($\\rho = \\infty$، تیرهای بی‌نهایت صلب با نسبت فرکانس $\\omega_2/\\omega_1 \\approx 2.9$ تا $3.0$)؛ (۲) **قاب خمشی معمولی** ($\\rho \\approx 0.125$ تا $1.0$)؛ و (۳) **دیوار برشی / طره خمشی خالص** ($\\rho = 0$، بدون تیر کوپل‌کننده، با نسبت فرکانس $\\omega_2/\\omega_1 \\approx 6.27$). کاهش $\\rho$ هم فاصله فرکانس مود دوم از مود اول را زیاد می‌کند و هم شکل مود اول را از منحنی برشی (تحدب رو به بالا) به منحنی خمشی طره‌ای (تقعر رو به بالا) تغییر می‌دهد.',
      'بخش 19.3 (ضرایب مشارکت مودال $\\bar{r}_n$ — ص 762–765): مطابق فصل ۱۳، مجموع ضرایب مشارکت $\\sum \\bar{r}_n = 1$ است و هر کمیت پاسخ سهم متفاوتی از مودهای بالاتر می‌گیرد. برای تغییرمکان بام $u_r$ و لنگر واژگونی پایه $M_b$، مود اول غالب‌ترین سهم را دارد ($\\bar{r}_1$ بزرگ و $\\bar{r}_2$ کوچک). اما برای برش پایه $V_b$ و به‌ویژه **برش و دریفت طبقه آخر (بام)**، ضرایب $\\bar{r}_2$ و $\\bar{r}_3$ بسیار بزرگ‌ترند (در قاب $\\rho = 0$، جرم مؤثر مود اول تنها حدود $61\\%$ و مود دوم نزدیک $19\\%$ است!).',
      'بخش‌های 19.4 و 19.5 (اثر $T_1$ و $\\rho$ بر پاسخ مودهای بالاتر — ص 765–769): دو عامل به‌صورت هم‌افزا مودهای بالاتر را تشدید می‌کنند: نخست **بلندشدن $T_1$**؛ زیرا هرچه $T_1$ بزرگ‌تر شود، مود اول به شاخه نزولی طیف ($A_1 \\propto 1/T_1$) می‌افتد در حالی که $T_2$ و $T_3$ دقیقاً روی **فلات شتاب بیشینه طیف** قرار می‌گیرند و نسبت $A_2/A_1$ می‌تواند به ۳ تا ۵ برابر برسد! دوم **کاهش $\\rho$** (ساختمان‌های دیواربرشی یا قاب‌های با تیرهای نرم) که هم جرم مؤثر مود دوم را سه برابر می‌کند و هم $T_2$ را سریع‌تر روی فلات طیف می‌برد.',
      'بخش 19.6 (تغییرات ارتفاعی پاسخ و «اثر شلاقی» — ص 769–771): اگرچه سهم مود اول در طبقات پایین زیاد است، در ثلث بالایی ساختمان (به‌ویژه طبقه آخر) مود دوم و سوم برش و دریفت نسبی را به‌شدت افزایش می‌دهند. این تمرکز نیروی برشی در طبقات بالای ساختمان‌های بلند و دیواربرشی، ریشه فیزیکی «نیروی شلاقی» ($F_t$) در آیین‌نامه‌هاست (فصل ۲۲). در مقابل، لنگر واژگونی در پایه نسبت به مودهای بالاتر کم‌حساس‌تر است، ولی در ارتفاع میانی دیوارهای برشی، لنگر مود دوم می‌تواند باعث تغییر علامت و ایجاد نیاز به آرماتور خمشی غیرمنتظره در ارتفاع شود.',
      'بخش 19.7 (چند مود در تحلیل لحاظ کنیم؟ — ص 771–773): قانون معروف آیین‌نامه‌ای «حداقل ۹۰٪ جرم مؤثر مودال» تضمین‌کننده دقت **برش پایه** است، اما چوپرا نشان می‌دهد برای ساختمان‌های بلند یا دیواربرشی ($\\rho$ کوچک و $T_1$ بزرگ)، ممکن است با ۹۰٪ جرم مؤثر همچنان در برش و دریفت طبقات بالایی خطا وجود داشته باشد. بنابراین علاوه بر کنترل $\\sum M_n^* \\ge 90\\%$ (و ترجیحاً $95\\%$), باید تعداد مودها را تا جایی افزایش داد که برش و دریفت **طبقه آخر** نیز همگرا شود.',
    ],
    conceptualExplanationEn: [
      'Sec. 19.1–19.2 (Generic 5-Story Frames & Stiffness Ratio $\\rho$, pp. 757–762): Parameter $\\rho$ bridges ideal shear frames ($\\rho=\\infty, \\omega_2/\\omega_1\\approx 3$) and flexural cantilever walls ($\\rho=0, \\omega_2/\\omega_1\\approx 6.27$).',
      'Sec. 19.3–19.5 (Modal Contribution Factors & Influence of $T_1, \\rho$, pp. 762–769): Long $T_1$ lowers $A_1$ while pushing $T_2, T_3$ onto the spectral acceleration plateau; lower $\\rho$ simultaneously raises higher-mode participation.',
      'Sec. 19.6–19.7 (Heightwise Variation & Mode Truncation, pp. 769–773): Higher modes strongly amplify upper-story shears and drifts (whiplash), meaning 90% base-shear mass alone may not guarantee converged top-story forces.',
    ],
    definitions: [
      {
        termFa: 'نسبت سختی تیر به ستون ($\\rho$)',
        termEn: 'Beam-to-Column Stiffness Ratio ($\\rho$)',
        defFa: 'پارامتر بی‌بعد $\\rho = \\frac{\\sum (EI_b/L_b)}{\\sum (EI_c/L_c)}$ در تراز میانی قاب که نوع رفتار جانبی سازه را از طره خمشی ($\\rho=0$) تا ساختمان برشی ($\\rho=\\infty$) تعیین می‌کند.',
        defEn: 'Dimensionless ratio of beam flexural stiffness to column flexural stiffness controlling shear vs. flexural frame behavior.',
      },
      {
        termFa: 'اثر شلاقی (Whiplash Effect)',
        termEn: 'Higher-Mode Whiplash Effect',
        defFa: 'تشدید نامتناسب برش و دریفت در طبقات بالایی ساختمان‌های بلند یا دیواربرشی در اثر مشارکت قوی مودهای دوم و سوم.',
        defEn: 'Disproportionate amplification of upper-story shears and drifts driven by second and third vibration modes.',
      },
      {
        termFa: 'حساسیت کمیت پاسخ به مودهای بالاتر',
        termEn: 'Response-Quantity Sensitivity to Higher Modes',
        defFa: 'ترتیب افزایش حساسیت به مودهای بالاتر در ساختمان‌ها: تغییرمکان بام $u_r$ (کمترین) $<$ لنگر پایه $M_b$ $<$ برش پایه $V_b$ $<$ برش و دریفت طبقات بالایی (بیشترین).',
        defEn: 'Hierarchy of higher-mode sensitivity: roof displacement $<$ base overturning moment $<$ base shear $<$ upper-story shears/drifts.',
      },
    ],
    formulas: [
      {
        nameFa: 'نسبت سختی تیر به ستون ($\\rho$) در تراز میانی قاب (بخش 19.1)',
        nameEn: 'Beam-to-Column Stiffness Ratio $\\rho$ (Sec. 19.1)',
        latex: '\\rho = \\frac{\\sum_{\\text{beams}} (EI_b / L_b)}{\\sum_{\\text{cols}} (EI_c / L_c)},\\qquad \\rho = 0\\;(\\text{flexural wall})\\;\\longleftrightarrow\\;\\rho = \\infty\\;(\\text{shear frame})',
        symbolsFa: '$EI_b/L_b$: سختی خمشی تیرهای تراز میانی؛ $EI_c/L_c$: سختی خمشی ستون‌های طبقه مجاور.',
        symbolsEn: '$EI_b/L_b$: mid-height beam stiffnesses; $EI_c/L_c$: adjacent column stiffnesses.',
      },
      {
        nameFa: 'سهم مود $n$-ام در هر کمیت پاسخ $r$ (بخش 19.3)',
        nameEn: 'Modal Contribution to Any Response Quantity $r$ (Sec. 19.3)',
        latex: 'r_{no} = r^{\\text{st}}\\,\\bar{r}_n\\,\\frac{A_n(T_n, \\zeta_n)}{g},\\qquad \\sum_{n=1}^{N} \\bar{r}_n = 1,\\qquad r_o \\approx \\sqrt{\\sum_{n=1}^{J} r_{no}^2}',
        symbolsFa: '$r^{\\text{st}}$: پاسخ استاتیکی تحت بار جانبی معادل $1g$؛ $\\bar{r}_n$: ضریب مشارکت مودال کمیت $r$؛ نسبت $A_2/A_1$ کلید جهش مود دوم در سازه‌های بلند است.',
        symbolsEn: '$r^{\\text{st}}$: static response under $1g$ lateral load; $\\bar{r}_n$: modal contribution factor; ratio $A_2/A_1$ drives higher-mode amplification.',
      },
    ],
    units: [
      { quantityFa: 'نسبت سختی $\\rho$', quantityEn: 'Stiffness Ratio $\\rho$', siUnit: 'Dimensionless', noteFa: 'در قاب‌های خمشی واقعی معمولاً $\\rho \\in [0.1, 2.0]$؛ در دیوار برشی خالص $\\rho = 0$', noteEn: 'Typical moment frames have $\\rho \\in [0.1, 2.0]$; cantilever walls have $\\rho = 0$' },
      { quantityFa: 'نسبت شتاب طیفی $A_2 / A_1$', quantityEn: 'Spectral Acceleration Ratio $A_2/A_1$', siUnit: 'Dimensionless', noteFa: 'در ساختمان‌های بلند با $T_1 > 1.5\\;\\text{s}$ می‌تواند به ۳ تا ۵ برسد', noteEn: 'Can reach 3–5 for tall buildings with $T_1 > 1.5\\;\\text{s}$' },
    ],
    workedExample: {
      titleFa: 'مقایسه سهم مود دوم در برش پایه ساختمان برشی ($\\rho=\\infty$) در برابر دیوار خمشی ($\\rho=0$) با $T_1 = 2.0\\;\\text{s}$',
      titleEn: 'Mode-2 Base Shear Impact: Shear Frame ($\\rho=\\infty$) vs. Flexural Wall ($\\rho=0$) at $T_1 = 2.0\\;\\text{s}$',
      givenFa: 'دو ساختمان ۵ طبقه با وزن لرزه‌ای برابر $W = 5000\\;\\text{kN}$ و دوره تناوب اصلی یکسان $T_1 = 2.0\\;\\text{s}$ تحت طیف طرحی قرار دارند که در $T \\le 0.50\\;\\text{s}$ روی فلات $A = 1.20g$ و در $T > 0.50\\;\\text{s}$ برابر $A = 0.60g / T$ است. سهم مود دوم در برش پایه SRSS را برای دو حالت مقایسه کنید: (الف) قاب برشی ($\\rho = \\infty$: $T_2 = T_1/2.92,\\; M_1^*/M = 0.880,\\; M_2^*/M = 0.087$)؛ (ب) سیستم دیوار خمشی ($\\rho = 0$: $T_2 = T_1/6.27,\\; M_1^*/M = 0.613,\\; M_2^*/M = 0.188$).',
      givenEn: 'Two 5-story buildings ($W=5000\\;\\text{kN}, T_1=2.0\\;\\text{s}$) experience a spectrum with plateau $A=1.20g$ ($T\\le 0.50\\;\\text{s}$) and $A=0.60g/T$ ($T>0.50\\;\\text{s}$). Compare Mode-2 impact on base shear for (a) shear frame ($\\rho=\\infty$) and (b) flexural wall ($\\rho=0$).',
      steps: [
        {
          fa: 'شتاب طیفی مود اول برای هر دو سازه در $T_1 = 2.0\\;\\text{s}$ یکسان است: $A_1 = 0.60g / 2.0 = 0.30g$. اکنون حالت (الف) قاب برشی ($\\rho = \\infty$) را حساب می‌کنیم ($T_2 = 0.685\\;\\text{s} \\implies A_2 = 0.60g/0.685 = 0.876g$):',
          en: 'Common $A_1 = 0.30g$. For Case (a) shear frame ($T_2 = 0.685\\;\\text{s} \\Rightarrow A_2 = 0.876g$):',
          latex: 'V_{b1} = 0.880(5000)(0.30) = 1320\\;\\text{kN},\\quad V_{b2} = 0.087(5000)(0.876) = 381.1\\;\\text{kN} \\implies V_b = \\sqrt{1320^2 + 381.1^2} = 1374\\;\\text{kN}\\;(+4.1\\%)',
        },
        {
          fa: 'حالت (ب) سیستم دیوار خمشی ($\\rho = 0$): دوره تناوب مود دوم به $T_2 = 2.0/6.27 = 0.319\\;\\text{s}$ (روی فلات $A_2 = 1.20g$) می‌افتد:',
          en: 'Case (b) flexural wall ($\\rho=0$): $T_2 = 0.319\\;\\text{s}$ lands directly on the plateau $A_2 = 1.20g$:',
          latex: 'V_{b1} = 0.613(5000)(0.30) = 919.5\\;\\text{kN},\\quad V_{b2} = 0.188(5000)(1.20) = 1128.0\\;\\text{kN} \\implies V_b = \\sqrt{919.5^2 + 1128.0^2} = 1455\\;\\text{kN}\\;(+58.3\\%)',
        },
      ],
      answerFa: 'در قاب برشی، مود دوم برش پایه را تنها $+4.1\\%$ افزایش داد؛ اما در ساختمان دیواربرشی با همان $T_1 = 2.0\\;\\text{s}$، برش پایه مود دوم حتی از مود اول بزرگ‌تر شد ($1128 > 919.5\\;\\text{kN}$) و برش کل را $+58.3\\%$ نسبت به مود اول جهش داد!',
      answerEn: 'Mode 2 raises base shear by only $+4.1\\%$ in the shear frame, but exceeds Mode 1 in the flexural wall ($1128 > 919.5\\;\\text{kN}$), boosting total base shear by $+58.3\\%$.',
    },
    diagramType: 'seis_mdof_modes',
    diagramCaptionFa: 'مقایسه توزیع ارتفاعی برش و دریفت در ساختمان برشی ($\\rho=\\infty$) در برابر دیوار خمشی ($\\rho=0$) و نقش پررنگ مودهای بالاتر در طبقات بالایی.',
    diagramCaptionEn: 'Heightwise story shear and drift profiles comparing shear frames ($\\rho=\\infty$) against flexural walls ($\\rho=0$).',
    commonMistakesFa: [
      'قضاوت درباره اهمیت مودهای بالاتر صرفاً از روی تغییرمکان بام؛ تغییرمکان بام تقریباً همیشه تک‌مودی است حتی زمانی که برش طبقات بالا ۵۰٪ تحت تأثیر مود دوم باشد!',
      'کافی دانستن دقیقاً ۹۰٪ جرم مؤثر مودال برای دیوارهای برشی بلند؛ در طراحی برش دیوارهای بلند (طراحی بر مبنای ظرفیت) اثر تقویت دینامیکی برش ناشی از مودهای بالاتر بسیار حیاتی است.',
    ],
    commonMistakesEn: [
      'Judging higher-mode importance from roof displacement alone, which stays first-mode dominated even when upper-story shears are heavily higher-mode driven.',
      'Assuming exactly 90% base-shear mass guarantees converged upper-story shears in tall structural walls.',
    ],
    practicalNotesFa: [
      'در طراحی دیوارهای برشی بتنی بلند، آیین‌نامه‌های مدرن ضریب بزرگنمایی دینامیکی برش ($\\omega_v$) اعمال می‌کنند تا اثر مودهای بالاتر (که در فصل ۱۹ اثبات شد) منجر به شکست ترد برشی در پای دیوار نشود.',
    ],
    practicalNotesEn: [
      'Modern seismic codes apply a dynamic shear amplification factor ($\\omega_v$) to tall RC shear walls specifically to protect against the higher-mode shear surge demonstrated in Chapter 19.',
    ],
    exercises: [
      {
        id: 'ch19_ex1',
        questionFa: 'در یک ساختمان ۵ طبقه، وزن طبقه پنجم $w_5 = 1000\\;\\text{kN}$ و ضرایب مشارکت مودال برش طبقه پنجم برابر $\\bar{V}_{51} = 0.60$، $\\bar{V}_{52} = 0.32$ و $\\bar{V}_{53} = 0.08$ است. اگر $A_1 = 0.30g$ و $A_2 = A_3 = 1.20g$ باشد، برش طبقه پنجم SRSS را محاسبه و با مقدار تک‌مودی مقایسه کنید.',
        questionEn: 'For top-story weight $w_5=1000\\;\\text{kN}$ with $\\bar{V}_{51}=0.60, \\bar{V}_{52}=0.32, \\bar{V}_{53}=0.08$ and $A_1=0.30g, A_2=A_3=1.20g$, compute SRSS 5th-story shear vs. Mode 1.',
        solutionFa: 'داریم $V_{51} = 0.60(1000)(0.30) = 180\\;\\text{kN}$، $V_{52} = 0.32(1000)(1.20) = 384\\;\\text{kN}$ و $V_{53} = 0.08(1000)(1.20) = 96\\;\\text{kN}$. ترکیب SRSS برابر $\\sqrt{180^2 + 384^2 + 96^2} = 434.8\\;\\text{kN}$ است که $2.42$ برابر برآورد مود اول ($180\\;\\text{kN}$) است!',
        solutionEn: '$V_{51}=180$, $V_{52}=384$, $V_{53}=96\\;\\text{kN}$, yielding SRSS $V_5 = 434.8\\;\\text{kN}$ ($2.42\\times$ Mode 1 alone!).',
        solutionLatex: 'V_5 = \\sqrt{180^2 + 384^2 + 96^2} = 434.8\\;\\text{kN} = 2.42\\,V_{51}',
      },
    ],
    summaryFa:
      'فصل ۱۹ با پارامترهای $T_1$ و $\\rho$ نشان می‌دهد که افزایش دوره تناوب و رفتار خمشی (دیواربرشی) چگونه سهم مودهای بالاتر را در برش پایه و طبقات بالایی (اثر شلاقی) به‌شدت افزایش می‌دهد.',
    summaryEn:
      'Chapter 19 uses $T_1$ and $\\rho$ to reveal how longer periods and flexural wall action dramatically amplify higher-mode base shear and upper-story whiplash.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 19, pp. 757–773. [منبع اصلی]',
    ],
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
        partId: 'part3_buildings',
        chapterNumber: 19,
        pages: '757–773',
        phaseStatus: 'full_content',
        targetContentPhase: 5,
      },
      tieredExercises: [
        {
          id: 'ch19_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'در یک ساختمان بلند الاستیک، کدام کمیت پاسخ **بیشترین** حساسیت را به مودهای بالاتر ارتعاش دارد؟',
          questionEn: 'Which response quantity in a tall elastic building is MOST sensitive to higher modes?',
          optionsFa: [
            'تغییرمکان بام ($u_r$)',
            'لنگر واژگونی در تراز پایه ($M_b$)',
            'برش و دریفت نسبی در طبقات بالایی (به‌ویژه طبقه آخر)',
          ],
          optionsEn: [
            'Roof displacement ($u_r$)',
            'Base overturning moment ($M_b$)',
            'Upper-story shears and interstory drifts',
          ],
          correctIndex: 2,
          solutionFa: 'مطابق بخش 19.3 تا 19.6، تغییرمکان بام کمترین و برش/دریفت طبقات بالایی بیشترین حساسیت را به مودهای دوم و سوم دارند.',
          solutionEn: 'Per Sec. 19.3–19.6, roof displacement is least sensitive while upper-story shears and drifts are most sensitive to higher modes.',
        },
      ],
    },
  },

  // ============================================================================
  // CHAPTER 20 — Earthquake Analysis and Response of Inelastic Buildings
  // Covers Sec. 20.1–20.9, pp. 775–808
  // ============================================================================
  f7_ch20: {
    subtopicId: 'f7_ch20',
    facultyId: 'fac07',
    code: 'CE-730',
    titleFa: 'فصل ۲۰ چوپرا: تحلیل و پاسخ زلزله‌ای ساختمان‌های غیرالاستیک (NRHA، UMRHA و پوش‌آور مودال MPA)',
    titleEn: 'Chopra Ch. 20: Earthquake Analysis & Response of Inelastic Buildings (NRHA & MPA)',
    prerequisitesFa: [
      'پاسخ سیستم‌های SDOF غیرالاستیک و طیف $R_y\\text{–}\\mu\\text{–}T_n$ (فصل ۷)',
      'انتگرال‌گیری عددی نیومارک–نیوتن رافسون و پوش‌آور (فصل ۱۶) و پاسخ الاستیک ساختمان‌ها (فصل ۱۹)',
    ],
    prerequisitesEn: [
      'Inelastic SDOF response and $R_y\\text{–}\\mu\\text{–}T_n$ spectra (Ch. 7)',
      'Matrix Newmark–NR & pushover (Ch. 16) and elastic building dynamics (Ch. 19)',
    ],
    learningObjectivesFa: [
      'شناخت عوامل حساس در تحلیل تاریخچه پاسخ غیرخطی (NRHA): مدل‌سازی میرایی ریلی (سختی اولیه در برابر مماسی)، اثر $P\\text{–}\\Delta$، مفاصل پلاستیک و افت چرخه‌ای (بخش‌های 20.1 و 20.2).',
      'تحلیل تمرکز تقاضای دریفت در طبقات پایین (مکانیزم طبقه نرم) و مقایسه تقاضای مقاومت و دریفت MDF با سیستم معادل SDF (بخش‌های 20.3 و 20.4).',
      'درک مبنای نظری تحلیل تاریخچه پاسخ مودال نامتداخل (UMRHA) به‌عنوان پل میان تحلیل مودال خطی و دنیای غیرالاستیک (بخش‌های 20.5 و 20.6).',
      'اجرای گام‌به‌گام «تحلیل پوش‌آور مودال» (MPA چوپرا–گوئل)، تبدیل منحنی پوش‌آور به سیستم SDF دوخطی، ترکیب SRSS/CQC و نسخه «MPA ساده‌شده» (بخش‌های 20.7 تا 20.9).',
    ],
    learningObjectivesEn: [
      'Identify critical modeling sensitivities in NRHA: Rayleigh damping (initial vs. tangent stiffness), $P\\text{–}\\Delta$, plastic hinges, and cyclic degradation (Sec. 20.1–20.2).',
      'Analyze lower-story drift concentration and compare MDF vs. SDF strength and drift demands (Sec. 20.3–20.4).',
      'Understand Uncoupled Modal Response History Analysis (UMRHA) extending modal coordinates into the inelastic regime (Sec. 20.5–20.6).',
      'Execute Chopra–Goel Modal Pushover Analysis (MPA) and Simplified MPA step by step and evaluate accuracy on tall buildings (Sec. 20.7–20.9).',
    ],
    introductionFa:
      'ساختمان‌های طراحی‌شده بر مبنای آیین‌نامه‌ها در زلزله شدید طرح وارد ناحیه غیرالاستیک می‌شوند و از طریق تشکیل مفاصل پلاستیک انرژی زلزله را مستهلک می‌کنند. فصل بیستم (صفحات ۷۷۵ تا ۸۰۸) در دو بخش کلیدی، ابتدا واقعیت‌های تحلیل تاریخچه زمانی غیرخطی (NRHA) و تمرکز دریفت طبقات را می‌شکافد و سپس یکی از مشهورترین دستاوردهای پژوهشی پروفسور چوپرا و راکش گوئل یعنی **تحلیل پوش‌آور مودال (MPA)** را برای وارد کردن اثر مودهای بالاتر در پوش‌آور آموزش می‌دهد.',
    introductionEn:
      'Code-designed buildings undergo inelastic yielding during severe earthquakes. Chapter 20 (pp. 775–808) first examines Nonlinear Response History Analysis (NRHA) sensitivities and story-drift concentration, then develops Chopra and Goel\'s Modal Pushover Analysis (MPA) to capture higher-mode inelastic demands.',
    conceptualExplanationFa: [
      'بخش A (بخش‌های 20.1 و 20.2 — NRHA و عوامل مؤثر بر تقاضای لرزه‌ای، ص 776–781): معادله حرکت غیرخطی $\\mathbf{m}\\ddot{\\mathbf{u}} + \\mathbf{c}\\dot{\\mathbf{u}} + \\mathbf{f}_S(\\mathbf{u}) = -\\mathbf{m}\\boldsymbol{\\iota}\\ddot{u}_g(t)$ با نیومارک–نیوتن رافسون فصل ۱۶ حل می‌شود. چوپرا بر چهار عامل حساس تأکید می‌کند: (۱) **مدل میرایی ویسکوز**: استفاده از ماتریس میرایی ریلی بر پایه سختی *اولیه* ($\\mathbf{c} = a_0\\mathbf{m} + a_1\\mathbf{k}_0$) پس از تسلیم اعضا می‌تواند نیروی میرایی مصنوعی بیش‌ازحد تولید کند و استفاده از سختی *مماسی* یا میرایی مودال اصلاح‌شده دقیق‌تر است؛ (۲) **اثر $P\\text{–}\\Delta$**: بارهای ثقلی روی دریفت‌های بزرگ سختی پس‌ازتسلیم را منفی کرده و خطر فروریزش ناپایدار (Collapse) ایجاد می‌کنند؛ (۳) مدل مفصل پلاستیک (متمرکز در برابر فایبر گسترده)؛ و (۴) افت مقاومت و سختی چرخه‌ای (Cyclic Deterioration).',
      'بخش‌های 20.3 و 20.4 (تقاضای دریفت طبقات و مقایسه MDF با SDF — ص 781–788): برخلاف سیستم SDOF که یک شکل‌پذیری واحد $\\mu$ دارد، در ساختمان‌های چندطبقه تسلیم شدن به‌طور یکنواخت در ارتفاع توزیع نمی‌شود! در ساختمان‌های طراحی‌شده با آیین‌نامه، تسلیم ابتدا در طبقات پایین متمرکز می‌شود و نسبت بیشینه دریفت طبقه به دریفت متوسط کل ساختمان ($\\theta_{\\max} / (u_r/H)$) با افزایش شکل‌پذیری به‌شدت بزرگ می‌شود. همچنین برای دستیابی به یک شکل‌پذیری هدف مشخص در بحرانی‌ترین طبقه، مقاومت تسلیم موردنیاز ساختمان MDF معمولاً بیشتر از پیش‌بینی سیستم SDF معادل است (ضریب تعدیل مقاومت MDF به SDF).',
      'بخش B (بخش‌های 20.5 و 20.6 — انگیزه روش‌های تقریبی و UMRHA، ص 788–797): تحلیل NRHA دقیق اما زمان‌بر، پیچیده و حساس به انتخاب رکوردهاست. در تحلیل پوش‌آور معمولی (تک‌مودی)، اثر مودهای بالاتر نادیده گرفته می‌شود. چوپرا و گوئل با مشاهده اینکه حتی در ناحیه غیرالاستیک نیز کوپلینگ میان مختصات مودال ضعیف می‌ماند، روش **UMRHA** (تحلیل تاریخچه پاسخ مودال نامتداخل) را ابداع کردند: برای هر مود $n$، پاسخ به بار لرزه‌ای مؤثر مودال $\\mathbf{p}_{\\text{eff},n}(t) = -\\mathbf{s}_n \\ddot{u}_g(t)$ با یک سیستم SDF غیرالاستیک معادل ($\\ddot{D}_n + 2\\zeta_n\\omega_n\\dot{D}_n + \\frac{F_{sn}(D_n)}{L_n} = -\\ddot{u}_g(t)$) حل شده و تاریخچه‌های مودال جمع می‌شوند.',
      'بخش‌های 20.7 و 20.8 (تحلیل پوش‌آور مودال MPA و ارزیابی دقت آن — ص 797–806): اگر به جای جمع تاریخچه‌های زمانی UMRHA، برای هر مود $n$ یک **تحلیل پوش‌آور استاتیکی غیرخطی** با الگوی بار اینرسی $\\mathbf{s}_n^* = \\mathbf{m}\\boldsymbol{\\phi}_n$ انجام دهیم، منحنی برش پایه–جابه‌جایی بام ($V_{bn}\\text{–}u_{rn}$) را دوخطی کرده و به مختصات SDF ($F_{sn}/L_n = V_{bn}/M_n^*$ در برابر $D_n = u_{rn}/(\\Gamma_n\\phi_{rn})$) تبدیل کنیم، بیشینه $D_n$ را از طیف غیرالاستیک (یا RHA تک‌درجه) می‌یابیم، سپس تمام دریفت‌ها و چرخش مفاصل هر مود را در تغییرمکان هدف $u_{rn} = \\Gamma_n\\phi_{rn}D_n$ خوانده و در پایان با قاعده SRSS (یا CQC) ترکیب می‌کنیم! آزمایش روی ساختمان‌های ۹ و ۲۰ طبقه SAC نشان می‌دهد MPA خطای فاحش پوش‌آور تک‌مودی را در طبقات بالایی برطرف می‌کند.',
      'بخش 20.9 (MPA ساده‌شده — ص 806–808): از آنجا که در بیشتر ساختمان‌ها تسلیم اصلی در مود اول رخ می‌دهد و مودهای دوم و سوم عمدتاً الاستیک یا کم‌تسلیم باقی می‌مانند، در **Simplified MPA** تنها مود اول غیرخطی تحلیل می‌شود و مودهای بالاتر به‌صورت کاملاً الاستیک (RSA خطی فصل ۱۳) محاسبه و با SRSS ترکیب می‌شوند؛ این نسخه بدون نیاز به پوش‌آورهای مودهای بالاتر، دقت عالی برای طراحی عملی فراهم می‌آورد.',
    ],
    conceptualExplanationEn: [
      'Part A (Sec. 20.1–20.4, pp. 776–788): Explains NRHA sensitivity to damping formulation (tangent vs. initial stiffness) and $P\\text{–}\\Delta$ collapse, showing how inelastic yielding concentrates drifts in lower stories and raises MDF strength demands above SDF predictions.',
      'Part B (Sec. 20.5–20.6, pp. 788–797): Introduces Uncoupled Modal Response History Analysis (UMRHA), approximating inelastic modal responses via independent nonlinear modal SDF systems.',
      'Sec. 20.7–20.9 (Modal Pushover Analysis & Simplified MPA, pp. 797–808): Converts each modal pushover curve ($V_{bn}\\text{–}u_{rn}$) to a bilinear SDF ($F_{sn}/L_n\\text{–}D_n$), extracts modal demands at $u_{rn} = \\Gamma_n\\phi_{rn}D_n$, and combines them via SRSS/CQC; Simplified MPA treats higher modes as elastic.',
    ],
    definitions: [
      {
        termFa: 'تحلیل تاریخچه پاسخ غیرخطی (NRHA)',
        termEn: 'Nonlinear Response History Analysis (NRHA)',
        defFa: 'دقیق‌ترین روش تحلیل لرزه‌ای ساختمان‌ها که معادله حرکت غیرخطی MDOF را گام‌به‌گام تحت رکوردهای واقعی زلزله با لحاظ مفاصل پلاستیک و $P\\text{–}\\Delta$ حل می‌کند.',
        defEn: 'Direct step-by-step nonlinear time-history integration of MDOF buildings incorporating plastic hinges and $P\\text{–}\\Delta$ effects.',
      },
      {
        termFa: 'تحلیل پوش‌آور مودال (MPA)',
        termEn: 'Modal Pushover Analysis (MPA)',
        defFa: 'روش ابداعی چوپرا و گوئل که تحلیل پوش‌آور را جداگانه برای چند مود اول با الگوی بار $\\mathbf{s}_n^* = \\mathbf{m}\\boldsymbol{\\phi}_n$ اجرا کرده و تقاضای مودها را با SRSS/CQC ترکیب می‌کند.',
        defEn: 'Chopra–Goel procedure combining separate modal pushover demands under $\\mathbf{s}_n^*=\\mathbf{m}\\boldsymbol{\\phi}_n$ via SRSS/CQC.',
      },
      {
        termFa: 'MPA ساده‌شده (Simplified MPA)',
        termEn: 'Simplified Modal Pushover Analysis',
        defFa: 'نسخه کاربردی MPA که مود اول را غیرالاستیک و مودهای بالاتر را الاستیک خطی در نظر می‌گیرد و دقت بالایی با هزینه کمتر می‌دهد.',
        defEn: 'Practical MPA variant treating Mode 1 inelastically and higher modes elastically.',
      },
    ],
    formulas: [
      {
        nameFa: 'تبدیل منحنی پوش‌آور مود $n$-ام به سیستم SDF معادل در MPA (بخش 20.7)',
        nameEn: 'MPA Pushover-to-SDF Transformation Relations (Sec. 20.7)',
        latex: '\\frac{F_{sn}}{L_n} = \\frac{V_{bn}}{M_n^*},\\qquad D_n = \\frac{u_{rn}}{\\Gamma_n \\phi_{rn}},\\qquad T_n = 2\\pi\\sqrt{\\frac{D_{ny}}{F_{sny}/L_n}}',
        symbolsFa: '$V_{bn}, u_{rn}$: برش پایه و تغییرمکان بام در پوش‌آور مود $n$؛ $M_n^*, \\Gamma_n, \\phi_{rn}$: جرم مؤثر، ضریب مشارکت و مؤلفه بام شکل مود الاستیک $n$.',
        symbolsEn: '$V_{bn}, u_{rn}$: modal pushover base shear and roof displacement; $M_n^*, \\Gamma_n, \\phi_{rn}$: elastic modal properties.',
      },
      {
        nameFa: 'معادله حرکت غیرخطی SDF مودال و ترکیب نهایی MPA (بخش‌های 20.6 تا 20.8)',
        nameEn: 'Inelastic Modal SDF Equation & Final MPA Combination (Sec. 20.6–20.8)',
        latex: '\\ddot{D}_n + 2\\zeta_n\\omega_n\\dot{D}_n + \\frac{F_{sn}(D_n)}{L_n} = -\\ddot{u}_g(t),\\qquad u_{rn,\\max} = \\Gamma_n \\phi_{rn} D_{n,\\max},\\qquad r \\approx r_{\\text{grav}} + \\sqrt{\\sum_{n=1}^{J} r_n^2}',
        symbolsFa: 'توجه: بارهای ثقلی ($r_{\\text{grav}}$) ابتدا اعمال می‌شوند؛ سپس تقاضاهای لرزه‌ای خالص هر مود ($r_n$) در تغییرمکان هدف $u_{rn,\\max}$ محاسبه و با SRSS/CQC ترکیب می‌شوند.',
        symbolsEn: 'Gravity demands ($r_{\\text{grav}}$) are applied first; seismic-only modal demands ($r_n$) at target $u_{rn,\\max}$ are combined by SRSS/CQC.',
      },
    ],
    units: [
      { quantityFa: 'شتاب تسلیم مودال ($A_{ny} = F_{sny}/L_n$)', quantityEn: 'Modal Yield Pseudo-Acceleration', siUnit: 'g (or m/s²)', noteFa: 'برابر $V_{bny} / M_n^*$ است و مستقیماً روی نمودار ADRS قرار می‌گیرد', noteEn: 'Equals $V_{bny}/M_n^*$, plotting directly on ADRS axes' },
      { quantityFa: 'نسبت دریفت طبقه ($\\theta_j = \\Delta_j / h_j$)', quantityEn: 'Interstory Drift Ratio', siUnit: 'rad (%)', noteFa: 'معیار اصلی عملکرد لرزه‌ای (مثلاً $1\\%$ IO، $2\\%$ LS، $4\\%$ CP)', noteEn: 'Primary performance metric (e.g., 1% IO, 2% LS, 4% CP)' },
    ],
    workedExample: {
      titleFa: 'اجرای گام‌به‌گام MPA ساده‌شده برای یک قاب خمشی ۹ طبقه فولادی',
      titleEn: 'Step-by-Step Simplified MPA for a 9-Story Steel Moment Frame',
      givenFa: 'یک قاب ۹ طبقه با وزن $W = 45{,}000\\;\\text{kN}$ دارای مشخصات مود اول $\\phi_{r1} = 1.0$، $\\Gamma_1 = 1.35$ و $M_1^* g = 36{,}000\\;\\text{kN}$ ($80\\%$ جرم کل) است. منحنی پوش‌آور دوخطی مود اول دارای نقطه تسلیم $V_{b1y} = 4500\\;\\text{kN}$ و $u_{r1y} = 0.270\\;\\text{m}$ است. اگر شتاب طیفی الاستیک مود اول $A_1 = 0.375g$ باشد و تحلیل الاستیک مود دوم تغییرمکان بام $u_{r2} = 0.120\\;\\text{m}$ و دریفت طبقه نهم $\\Delta_{9,2} = 0.045\\;\\text{m}$ (در برابر دریفت طبقه نهم مود اول $\\Delta_{9,1} = 0.036\\;\\text{m}$) بدهد، تغییرمکان هدف بام و دریفت نهایی طبقه نهم را به روش MPA ساده‌شده بیابید.',
      givenEn: 'A 9-story frame ($W=45{,}000\\;\\text{kN}, \\phi_{r1}=1.0, \\Gamma_1=1.35, M_1^*g=36{,}000\\;\\text{kN}$) has bilinear Mode-1 pushover yield $V_{b1y}=4500\\;\\text{kN}, u_{r1y}=0.270\\;\\text{m}$, elastic $A_1=0.375g$, and elastic Mode-2 values $u_{r2}=0.120\\;\\text{m}, \\Delta_{9,2}=0.045\\;\\text{m}$ (with $\\Delta_{9,1}=0.036\\;\\text{m}$). Find MPA roof displacement and 9th-story drift.',
      steps: [
        {
          fa: 'تبدیل نقطه تسلیم پوش‌آور مود اول به مختصات SDF معادل ($D_{1y}, A_{1y}$) و محاسبه $T_1$:',
          en: 'Convert Mode-1 pushover yield point to SDF coordinates ($D_{1y}, A_{1y}$) and verify $T_1$:',
          latex: 'D_{1y} = \\frac{0.270}{1.35(1.0)} = 0.200\\;\\text{m},\\quad A_{1y} = \\frac{4500}{36{,}000}\\,g = 0.125g = 1.226\\;\\text{m/s}^2,\\quad T_1 = 2\\pi\\sqrt{\\frac{0.200}{1.226}} = 2.537\\;\\text{s}',
        },
        {
          fa: 'محاسبه ضریب کاهش مقاومت $R_{y1}$ و بیشینه تغییرمکان غیرالاستیک SDF (قانون تغییرمکان برابر برای $T_1 = 2.54\\;\\text{s}$):',
          en: 'Compute strength reduction factor $R_{y1}$ and peak inelastic SDF displacement ($T_1=2.54\\;\\text{s}$ equal-displacement rule):',
          latex: 'R_{y1} = \\frac{A_1}{A_{1y}} = \\frac{0.375g}{0.125g} = 3.00 \\implies \\mu_1 \\approx 3.00 \\implies D_1 = 3.00(0.200) = 0.600\\;\\text{m} \\implies u_{r1} = 1.35(1.0)(0.600) = 0.810\\;\\text{m}',
        },
        {
          fa: 'ترکیب SRSS تغییرمکان بام و دریفت طبقه نهم بین مود ۱ (غیرخطی) و مود ۲ (الاستیک):',
          en: 'SRSS combination of Mode 1 (inelastic) and Mode 2 (elastic) for roof displacement and 9th-story drift:',
          latex: 'u_r = \\sqrt{0.810^2 + 0.120^2} = 0.819\\;\\text{m}\\;(+1.1\\%),\\qquad \\Delta_9 = \\sqrt{0.036^2 + 0.045^2} = 0.0576\\;\\text{m}\\;(+60\\%\\text{ over Mode 1})',
        },
      ],
      answerFa: 'تغییرمکان بام MPA برابر $0.819\\;\\text{m}$ است که تنها $1.1\\%$ با پوش‌آور تک‌مودی فرق دارد؛ اما دریفت طبقه نهم از $36\\;\\text{mm}$ به $57.6\\;\\text{mm}$ ($+60\\%$) افزایش یافت! این همان خطایی است که پوش‌آور معمولی در ساختمان‌های بلند نادیده می‌گیرد.',
      answerEn: 'MPA roof displacement is $0.819\\;\\text{m}$ (+1.1%), whereas 9th-story drift jumps from $36\\;\\text{mm}$ to $57.6\\;\\text{mm}$ (+60% over single-mode pushover).',
    },
    diagramType: 'seis_ductility_pushover',
    diagramCaptionFa: 'تبدیل منحنی پوش‌آور مودال ($V_{bn}\\text{–}u_{rn}$) به سیستم SDF دوخطی معادل ($F_{sn}/L_n\\text{–}D_n$) و ترکیب تقاضاهای مودال در MPA.',
    diagramCaptionEn: 'Conversion of modal pushover curves ($V_{bn}\\text{–}u_{rn}$) into bilinear SDF capacity curves ($F_{sn}/L_n\\text{–}D_n$) for MPA.',
    commonMistakesFa: [
      'ترکیب کردن تغییرمکان‌های بام و سپس اجرای یک پوش‌آور واحد تا آن تغییرمکان؛ در MPA باید دریفت، برش و چرخش مفاصل هر مود را در $u_{rn}$ همان مود خواند و سپس آن‌ها را SRSS/CQC کرد!',
      'استفاده از MPA در سازه‌های دچار افت مقاومت بسیار شدید (فروریزش ناپایدار تحت $P\\text{–}\\Delta$) یا پلان‌های بسیار نامتقارن با تسلیم شدید بدون کنترل با NRHA.',
      'تأثیر اشتباه میرایی ریلی مبتنی بر سختی اولیه در NRHA که پس از تسلیم سازه، نیروهای میرایی مصنوعی بالا تولید و دریفت را غیرمحافظه‌کارانه کم‌برآورد می‌کند.',
    ],
    commonMistakesEn: [
      'Combining modal roof displacements first and running a single pushover; MPA requires combining each modal response quantity separately.',
      'Relying on MPA near $P\\text{–}\\Delta$ collapse or severe asymmetric yielding without NRHA verification.',
      'Using initial-stiffness Rayleigh damping in NRHA, which creates spurious damping forces after yielding.',
    ],
    practicalNotesFa: [
      'در آزمایشگاه تعاملی `stability_nonlinear_lab` (پیوندشده در همین صفحه) می‌توانید منحنی پوش‌آور و اثر ناپایداری $P\\text{–}\\Delta$ بر شیب پس‌ازتسلیم قاب را به‌صورت زنده بررسی کنید.',
    ],
    practicalNotesEn: [
      'Use the linked `stability_nonlinear_lab` to interactively test pushover curves and $P\\text{–}\\Delta$ post-yield negative stiffness.',
    ],
    exercises: [
      {
        id: 'ch20_ex1',
        questionFa: 'در یک ساختمان با $\\Gamma_1 = 1.30$، $\\phi_{r1} = 1.0$ و $M_1^* g = 20{,}000\\;\\text{kN}$، نقطه تسلیم پوش‌آور مود اول برابر $V_{b1y} = 3000\\;\\text{kN}$ و $u_{r1y} = 0.130\\;\\text{m}$ است. مختصات سیستم SDF معادل ($D_{1y}, A_{1y}$) و دوره تناوب $T_1$ را محاسبه کنید.',
        questionEn: 'Given $\\Gamma_1=1.30, \\phi_{r1}=1.0, M_1^*g=20{,}000\\;\\text{kN}, V_{b1y}=3000\\;\\text{kN}, u_{r1y}=0.130\\;\\text{m}$, find $D_{1y}, A_{1y}$, and $T_1$.',
        solutionFa: 'داریم $D_{1y} = 0.130/1.30 = 0.100\\;\\text{m}$، $A_{1y} = (3000/20{,}000)g = 0.150g = 1.4715\\;\\text{m/s}^2$ و $T_1 = 2\\pi\\sqrt{0.100 / 1.4715} = 1.638\\;\\text{s}$.',
        solutionEn: '$D_{1y} = 0.100\\;\\text{m}$, $A_{1y} = 0.150g = 1.4715\\;\\text{m/s}^2$, and $T_1 = 2\\pi\\sqrt{0.100/1.4715} = 1.638\\;\\text{s}$.',
        solutionLatex: 'D_{1y} = 0.100\\;\\text{m},\\qquad A_{1y} = 0.150\\,g,\\qquad T_1 = 1.638\\;\\text{s}',
      },
    ],
    summaryFa:
      'فصل ۲۰ تحلیل غیرخطی ساختمان‌ها را پوشش می‌دهد: حساسیت NRHA به میرایی و $P\\text{–}\\Delta$، تمرکز دریفت طبقات پایین، چارچوب UMRHA و الگوریتم MPA و MPA ساده‌شده برای لحاظ مودهای بالاتر در پوش‌آور.',
    summaryEn:
      'Chapter 20 covers inelastic building analysis: NRHA sensitivities (damping, $P\\text{–}\\Delta$), lower-story drift concentration, UMRHA, and Chopra–Goel MPA / Simplified MPA.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 20, pp. 775–808. [منبع اصلی]',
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
        partId: 'part3_buildings',
        chapterNumber: 20,
        pages: '775–808',
        phaseStatus: 'full_content',
        targetContentPhase: 5,
      },
      tieredExercises: [
        {
          id: 'ch20_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'در نسخه «MPA ساده‌شده» (بخش 20.9 چوپرا)، رفتار مودهای دوم و سوم چگونه مدل‌سازی می‌شود؟',
          questionEn: 'In Simplified Modal Pushover Analysis (Sec. 20.9), how are higher modes (Mode 2, Mode 3) treated?',
          optionsFa: [
            'به‌طور کامل حذف می‌شوند',
            'به‌صورت خطی الاستیک (تحلیل طیف پاسخ) محاسبه و با پاسخ غیرخطی مود اول ترکیب می‌شوند',
            'با تغییرمکان هدف برابر با تغییرمکان بام مود اول تحلیل می‌شوند',
          ],
          optionsEn: [
            'Completely omitted',
            'Computed as linearly elastic modes and combined with inelastic Mode 1 via SRSS/CQC',
            'Pushed to the same target roof displacement as Mode 1',
          ],
          correctIndex: 1,
          solutionFa: 'چون در ساختمان‌های متداول بیشتر تسلیم در مود اول رخ می‌دهد، در Simplified MPA مود اول غیرخطی و مودهای بالاتر به‌صورت الاستیک خطی تحلیل می‌شوند.',
          solutionEn: 'Simplified MPA computes Mode 1 inelastically and higher modes elastically, dramatically cutting modeling effort while preserving upper-story accuracy.',
        },
      ],
    },
  },

  // ============================================================================
  // CHAPTER 21 — Earthquake Dynamics of Base-Isolated Buildings
  // Covers Sec. 21.1–21.5, pp. 809–833
  // ============================================================================
  f7_ch21: {
    subtopicId: 'f7_ch21',
    facultyId: 'fac07',
    code: 'CE-731',
    titleFa: 'فصل ۲۱ چوپرا: دینامیک زلزله‌ای ساختمان‌های جداسازی‌شده از پایه (LRB، FPS، مدل ۲-DOF و اثربخشی)',
    titleEn: 'Chopra Ch. 21: Earthquake Dynamics of Base-Isolated Buildings (LRB, FPS & 2-DOF Theory)',
    prerequisitesFa: [
      'ارتعاش آزاد و تحلیل مودال ۲-DOF (فصول ۱۰ و ۱۳)',
      'میرایی غیرکلاسیک در فضای حالت (فصل ۱۴) و مبانی جداسازها (`f7_isolators`)',
    ],
    prerequisitesEn: [
      '2-DOF free vibration and modal earthquake analysis (Ch. 10 & 13)',
      'Nonclassical damping (Ch. 14) and isolator mechanics (`f7_isolators`)',
    ],
    learningObjectivesFa: [
      'تبیین مکانیزم و منحنی نیرو–تغییرمکان جداسازهای الاستومری (HDRB)، هسته سربی (LRB) و پاندول اصطکاکی (FPS با $T_b = 2\\pi\\sqrt{R_{\\text{eff}}/g}$) (بخش 21.1).',
      'استخراج فرکانس‌ها، شکل مودها و جرم مؤثر مدل ۲-DOF ساختمان یک‌طبقه جداسازی‌شده و اثبات حرکت شبه‌جسم‌صلب مود اول ($M_1^* \\approx 99\\%$) و عدم تحریک مود دوم ($L_2 \\approx 0$) (بخش 21.2).',
      'ارزیابی شرایط اثربخشی و محدودیت‌های جداسازی پایه (پاسخ به پرسش: چه زمانی جداسازی پایه مؤثر نیست؟) (بخش 21.3).',
      'تحلیل ساختمان‌های چندطبقه جداسازی‌شده (میرایی غیرکلاسیک، کاهش شدید دریفت و شتاب طبقات) و کاربردهای مهندسی در بیمارستان‌ها و بناهای تاریخی (بخش‌های 21.4 و 21.5).',
    ],
    learningObjectivesEn: [
      'Characterize elastomeric, Lead–Rubber (LRB), and Friction Pendulum (FPS: $T_b=2\\pi\\sqrt{R_{\\text{eff}}/g}$) isolation bearings (Sec. 21.1).',
      'Derive the 2-DOF base-isolated frequencies, rigid-body first mode ($M_1^*\\approx 99\\%$), and seismic orthogonality of Mode 2 ($L_2\\approx 0$) (Sec. 21.2).',
      'Determine when base isolation is highly effective vs. ineffective or hazardous (Sec. 21.3).',
      'Analyze base-isolated multistory buildings, nonclassical damping contrast, and real-world hospital/heritage applications (Sec. 21.4–21.5).',
    ],
    introductionFa:
      'به‌جای جنگیدن با نیروی زلزله از طریق مقاوم‌سازی سنگین یا پذیرش خسارت پلاستیک، «جداسازی پایه» (Seismic Base Isolation) با قرار دادن یک لایه انعطاف‌پذیر افقی و پرمیرایی میان پی و روسازه، دوره تناوب ساختمان را به بازه $2\\text{–}3.5\\;\\text{s}$ منتقل می‌کند و بخش اعظم انرژی لرزه‌ای را پیش از ورود به سازه بازتاب یا مستهلک می‌سازد. فصل بیست‌ویکم (صفحات ۸۰۹ تا ۸۳۳) دینامیک دقیق و شگفت‌انگیز ساختمان‌های جداسازی‌شده را با مدل ۲-DOF و چندطبقه می‌شکافد.',
    introductionEn:
      'Rather than resisting earthquake forces through heavy strengthening or plastic damage, base isolation introduces a flexible, high-damping interface that lengthens the fundamental period to $2\\text{–}3.5\\;\\text{s}$, deflecting seismic energy away from the superstructure. Chapter 21 (pp. 809–833) develops the exact 2-DOF and multistory dynamics of base-isolated buildings.',
    conceptualExplanationFa: [
      'بخش 21.1 (سیستم‌های جداسازی پایه — ص 809–812): سه خانواده اصلی جداسازها عبارت‌اند از: (۱) **جداساز الاستومری لایه‌لایه** (ورق‌های لاستیک و فولاد متناوب برای سختی قائم بسیار زیاد جهت تحمل وزن و سختی افقی بسیار کم؛ نوع پرمیرایی HDRB با $\\zeta \\approx 10\\text{–}15\\%$); (۲) **جداساز الاستومری با هسته سربی (LRB)**: هسته سربی در باد و زلزله خفیف سختی اولیه بالا ($k_u$) می‌دهد و در زلزله شدید با تسلیم برشی ($Q_d$) چرخه هیسترزیس چاقی با میرایی مؤثر $\\zeta_{\\text{eff}} \\approx 15\\text{–}30\\%$ ایجاد می‌کند؛ و (۳) **پاندول اصطکاکی (FPS)**: لغزنده مفصلی روی بشقاب کروی به شعاع انحنای $R_{\\text{eff}}$ که نیروی بازگرداننده گرانشی آن $F = (W/R_{\\text{eff}})u_b + \\mu_f W\\,\\text{sgn}(\\dot{u}_b)$ است؛ مزیت شگفت‌انگیز FPS آن است که دوره تناوب آن $T_b = 2\\pi\\sqrt{R_{\\text{eff}}/g}$ **مستقل از جرم روسازه** است و پیچش ناشی از عدم تقارن جرم را خودکار حذف می‌کند!',
      'بخش 21.2 (دینامیک ساختمان یک‌طبقه جداسازی‌شده — مدل ۲-DOF، ص 812–818): برای روسازه‌ای با جرم $m$ و بسامد پایه‌ثابت $\\omega_s$ روی دال تراز جداساز با جرم $m_b$ و جداسازهایی با بسامد اسمی $\\omega_b = \\sqrt{k_b/(m+m_b)}$، با تعریف نسبت جرم $\\gamma = m/(m+m_b)$ و پارامتر جدایی فرکانسی $\\epsilon = (\\omega_b/\\omega_s)^2 = (T_s/T_b)^2 \\ll 1$، دو کشف بنیادین حاصل می‌شود: اول آنکه مود اول به شکل $\\boldsymbol{\\phi}_1 \\approx [1,\\; 1+\\epsilon]^T$ است، یعنی تمام تغییرمکان در جداساز متمرکز شده و روسازه تقریباً **به‌صورت جسم صلب** حرکت می‌کند ($99\\%$ جرم مؤثر در مود اول!). دوم و شگفت‌انگیزتر: مود دوم با فرکانس بسیار بالاتر $\\omega_2 \\approx \\omega_s/\\sqrt{1-\\gamma}$ تقریباً بر بردار تحریک زلزله عمود است ($L_2 \\approx 0$)! یعنی جداسازی پایه نه با جذب انرژی بلکه با **بازتاب (Deflection) و تعامد مودال** انرژی فرکانس‌بالای زلزله را از ورود به روسازه مسدود می‌کند!',
      'بخش 21.3 (شرایط اثربخشی و محدودیت‌های جداسازی پایه — ص 818–822): جداسازی پایه نوشداروی هر ساختمانی نیست! بیشترین اثربخشی آن برای **ساختمان‌های کوتاه تا میان‌مرتبه صلب** ($T_s < 0.8\\text{–}1.0\\;\\text{s}$) واقع روی **سنگ یا خاک سفت** است که انتقال از $T_s$ به $T_b \\approx 2.5\\;\\text{s}$ شتاب طیفی را ۴ تا ۶ برابر کاهش می‌دهد. اما در چهار حالت جداسازی پایه نامؤثر یا نامناسب است: (۱) ساختمان‌های بلند و انعطاف‌پذیر ($T_s > 1.5\\text{–}2.0\\;\\text{s}$) که از قبل دوره تناوب بلند دارند و خطر کشش/بلندشدگی (Uplift) در پای جداسازها ایجاد می‌شود؛ (۲) خاک‌های بسیار نرم آبرفتی (مانند رس مکزیکوسیتی با دوره تناوب غالب خاک $\\sim 2\\;\\text{s}$) که انتقال به $T_b \\approx 2\\;\\text{s}$ دقیقاً باعث **تشدید** می‌شود!؛ (۳) پالس‌های سرعتی عظیم حوزه نزدیک گسل که جابه‌جایی‌های بسیار بزرگ ($> 60\\text{–}100\\;\\text{cm}$) در درز جداسازی تحمیل می‌کنند؛ و (۴) نبود فضای کافی برای درز انقطاع محیطی (Moat) و تأسیسات انعطاف‌پذیر.',
      'بخش‌های 21.4 و 21.5 (ساختمان‌های چندطبقه جداسازی‌شده و کاربردهای واقعی — ص 822–833): در ساختمان $N$ طبقه جداسازی‌شده (با $N+1$ درجه آزادی)، تضاد میرایی تراز جداساز ($\\zeta_b \\approx 15\\text{–}25\\%$) با روسازه ($\\zeta_s \\approx 2\\%$) سیستم را **غیرکلاسیک** (فصل ۱۴) می‌کند. چوپرا نشان می‌دهد افزایش بی‌رویه میرایی جداساز (مثلاً بالای ۳۰٪) به‌دلیل کوپلینگ غیرکلاسیک می‌تواند شتاب‌های فرکانس‌بالای طبقات (مضر برای تجهیزات بیمارستانی و سرورها) را دوباره بالا ببرد! با طراحی متعادل، هم دریفت بین‌طبقه‌ای و هم شتاب طبقات تا ۵ برابر کاهش می‌یابند و سازه حتی در زلزله MCE کاملاً الاستیک و بی‌وقفه (Immediate Occupancy) باقی می‌ماند (بیمارستان‌ها، مراکز بحران و بناهای تاریخی مانند ساختمان شهرداری سان‌فرانسیسکو).',
    ],
    conceptualExplanationEn: [
      'Sec. 21.1 (Isolation Systems, pp. 809–812): Compares high-damping rubber (HDRB), Lead–Rubber Bearings (LRB), and Friction Pendulum Systems (FPS), highlighting FPS mass-independent period $T_b = 2\\pi\\sqrt{R_{\\text{eff}}/g}$.',
      'Sec. 21.2 (Base-Isolated 2-DOF Model, pp. 812–818): Proves via $\\epsilon = (\\omega_b/\\omega_s)^2 \\ll 1$ that Mode 1 acts as an almost rigid body ($M_1^* \\approx 99\\%$) while Mode 2 becomes nearly orthogonal to earthquake ground motion ($L_2 \\approx 0$).',
      'Sec. 21.3 (Effectiveness & Limitations, pp. 818–822): Ideal for stiff short-period structures on rock/stiff soil; ineffective or hazardous for tall buildings (uplift), very soft deep clay sites (resonance), or unaccommodated near-fault pulse displacements.',
      'Sec. 21.4–21.5 (Multistory Isolated Buildings & Applications, pp. 822–833): Explains nonclassical damping contrast ($\\zeta_b$ vs. $\\zeta_s$), warns against excessive isolator damping amplifying floor accelerations, and reviews landmark hospitals and heritage retrofits.',
    ],
    definitions: [
      {
        termFa: 'پارامتر جدایی فرکانسی ($\\epsilon = (\\omega_b/\\omega_s)^2$)',
        termEn: 'Frequency Separation Ratio ($\\epsilon$)',
        defFa: 'نسبت مربع فرکانس جداساز به فرکانس پایه‌ثابت روسازه ($\\epsilon = (T_s/T_b)^2$). هرچه $\\epsilon \\ll 1$ کوچک‌تر باشد، روسازه صلب‌تر و جداسازی مؤثرتر است.',
        defEn: 'Ratio $(\\omega_b/\\omega_s)^2 = (T_s/T_b)^2 \\ll 1$ measuring decoupling efficiency between isolator and superstructure.',
      },
      {
        termFa: 'جداساز پاندول اصطکاکی (FPS)',
        termEn: 'Friction Pendulum System (FPS)',
        defFa: 'جداساز لغزشی با سطح مقعر کروی که دوره تناوب آن $T_b = 2\\pi\\sqrt{R_{\\text{eff}}/g}$ مستقل از جرم روسازه است و مرکز سختی خودکار بر مرکز جرم منطبق می‌شود.',
        defEn: 'Spherical sliding isolator whose restoring period $T_b = 2\\pi\\sqrt{R_{\\text{eff}}/g}$ is independent of supported mass, automatically eliminating mass-eccentricity torsion.',
      },
      {
        termFa: 'سختی مؤثر و میرایی ویسکوز معادل ($k_{\\text{eff}}, \\zeta_{\\text{eff}}$)',
        termEn: 'Effective Secant Stiffness & Equivalent Damping',
        defFa: 'خطی‌سازی معادل حلقه دوخطی LRB/FPS در تغییرمکان طراحی $D$: $k_{\\text{eff}} = k_d + Q_d/D$ و $\\zeta_{\\text{eff}} = E_D / (2\\pi k_{\\text{eff}} D^2)$.',
        defEn: 'Secant linearization of bilinear isolator hysteresis at design displacement $D$.',
      },
    ],
    formulas: [
      {
        nameFa: 'فرکانس‌ها و شکل مود مدل ۲-DOF جداسازی پایه (بخش 21.2)',
        nameEn: '2-DOF Base-Isolated Frequencies & Mode Shapes (Sec. 21.2)',
        latex: '\\gamma = \\frac{m}{m + m_b},\\quad \\epsilon = \\left(\\frac{\\omega_b}{\\omega_s}\\right)^2 \\ll 1;\\qquad \\omega_1 \\approx \\omega_b\\sqrt{1 - \\gamma\\epsilon},\\quad \\omega_2 \\approx \\frac{\\omega_s}{\\sqrt{1-\\gamma}},\\quad \\boldsymbol{\\phi}_1 \\approx \\begin{Bmatrix} 1 \\\\ 1 + \\epsilon \\end{Bmatrix}',
        symbolsFa: 'جرم مؤثر مود اول $M_1^* \\approx (m+m_b)(1 - \\gamma\\epsilon^2) \\approx 99\\%$ و تغییرشکل نسبی روسازه تنها $\\epsilon$ برابر جابه‌جایی جداساز است.',
        symbolsEn: 'Mode-1 effective mass $M_1^* \\approx M(1-\\gamma\\epsilon^2) \\approx 99\\%$; superstructure drift is only $\\epsilon$ times isolator displacement.',
      },
      {
        nameFa: 'دوره تناوب FPS و خطی‌سازی معادل جداساز دوخطی LRB (بخش 21.1)',
        nameEn: 'FPS Period & Bilinear LRB Effective Properties (Sec. 21.1)',
        latex: 'T_{\\text{FPS}} = 2\\pi\\sqrt{\\frac{R_{\\text{eff}}}{g}};\\qquad k_{\\text{eff}} = k_d + \\frac{Q_d}{D},\\qquad \\zeta_{\\text{eff}} = \\frac{4\\,Q_d\\,(D - D_y)}{2\\pi\\,k_{\\text{eff}}\\,D^2}',
        symbolsFa: '$R_{\\text{eff}}$: شعاع انحنای بشقاب FPS؛ $Q_d$: مقاومت برشی مشخصه (عرض از مبدأ حلقه)؛ $k_d$: سختی پس‌ازتسلیم؛ $D$: تغییرمکان طراحی جداساز.',
        symbolsEn: '$R_{\\text{eff}}$: FPS dish radius; $Q_d$: characteristic strength; $k_d$: post-yield stiffness; $D$: design displacement.',
      },
    ],
    units: [
      { quantityFa: 'جابه‌جایی طراحی جداساز ($D$)', quantityEn: 'Isolator Design Displacement', siUnit: 'm (cm)', noteFa: 'معمولاً در محدوده $20\\text{–}50\\;\\text{cm}$؛ درز انقطاع محیطی (Moat) باید بزرگ‌تر از $D_{\\text{MCE}}$ باشد', noteEn: 'Typically $20\\text{–}50\\;\\text{cm}$; perimeter moat clearance must exceed $D_{\\text{MCE}}$' },
      { quantityFa: 'شعاع انحنای FPS ($R_{\\text{eff}}$)', quantityEn: 'FPS Pendulum Radius', siUnit: 'm', noteFa: 'معمولاً بین $1.5\\;\\text{m}$ ($T \\approx 2.46\\;\\text{s}$) تا $4.0\\;\\text{m}$ ($T \\approx 4.01\\;\\text{s}$)', noteEn: 'Typically $1.5\\text{–}4.0\\;\\text{m}$ yielding $T \\approx 2.5\\text{–}4.0\\;\\text{s}$' },
    ],
    workedExample: {
      titleFa: 'تحلیل ۲-DOF ساختمان یک‌طبقه جداسازی‌شده و محاسبه کاهش برش پایه',
      titleEn: '2-DOF Analysis of a Base-Isolated Building and Seismic Base-Shear Reduction',
      givenFa: 'یک ساختمان صلب یک‌طبقه با جرم روسازه $m = 400\\;\\text{t}$ و دوره تناوب پایه‌ثابت $T_s = 0.40\\;\\text{s}$ ($\\omega_s = 15.708\\;\\text{rad/s}$) روی دال تراز جداساز با جرم $m_b = 100\\;\\text{t}$ و جداسازهایی با دوره تناوب اسمی $T_b = 2.00\\;\\text{s}$ ($\\omega_b = 3.1416\\;\\text{rad/s},\\; \\zeta_b = 15\\%$) قرار می‌گیرد. (الف) پارامترهای $\\gamma, \\epsilon$، دوره‌های تناوب $T_1, T_2$ و سهم جرم مؤثر مود اول را بیابید؛ (ب) اگر $A(T_s=0.40\\;\\text{s}, 2\\%) = 1.20g$ و $A(T_1=2.03\\;\\text{s}, 15\\%) = 0.22g$ باشد، درصد کاهش برش پایه و جابه‌جایی جداساز $D_b$ را حساب کنید.',
      givenEn: 'A stiff building ($m=400\\;\\text{t}, T_s=0.40\\;\\text{s}$) rests on a base mat ($m_b=100\\;\\text{t}$) and isolators ($T_b=2.00\\;\\text{s}, \\zeta_b=15\\%$). (a) Find $\\gamma, \\epsilon, T_1, T_2$, and $M_1^*/M$; (b) compare fixed-base ($A_s=1.20g$) vs. isolated ($A_1=0.22g$) base shear and find isolator displacement $D_b$.',
      steps: [
        {
          fa: 'الف) محاسبه نسبت جرم $\\gamma$ و جدایی فرکانسی $\\epsilon$ ($M = m+m_b = 500\\;\\text{t}$):',
          en: '(a) Compute mass ratio $\\gamma$ and frequency separation $\\epsilon$ ($M=500\\;\\text{t}$):',
          latex: '\\gamma = \\frac{400}{500} = 0.80,\\qquad \\epsilon = \\left(\\frac{T_s}{T_b}\\right)^2 = \\left(\\frac{0.40}{2.00}\\right)^2 = 0.040',
        },
        {
          fa: 'محاسبه فرکانس‌ها، دوره‌های تناوب و جرم مؤثر مود اول:',
          en: 'Compute modal frequencies, periods, and Mode-1 effective mass:',
          latex: '\\omega_1 \\approx 3.1416\\sqrt{1 - 0.80(0.04)} = 3.091\\;\\text{rad/s}\\;(T_1 = 2.033\\;\\text{s}),\\quad \\omega_2 \\approx \\frac{15.708}{\\sqrt{0.20}} = 35.12\\;\\text{rad/s}\\;(T_2 = 0.179\\;\\text{s}),\\quad \\frac{M_1^*}{M} = 1 - 0.80(0.04)^2 = 99.87\\%',
        },
        {
          fa: 'ب) مقایسه برش پایه پایه‌ثابت در برابر جداسازی‌شده و محاسبه تغییرمکان جداساز $D_b$:',
          en: '(b) Compare fixed-base vs. isolated base shear and isolator displacement $D_b$:',
          latex: 'V_{b,\\text{fixed}} = 400(1.20)(9.81) = 4709\\;\\text{kN},\\quad V_{b,\\text{iso}} = 499.4(0.22)(9.81) = 1078\\;\\text{kN}\\;(-77.1\\%),\\quad D_b = \\frac{0.22(9.81)}{3.091^2} = 0.226\\;\\text{m}',
        },
      ],
      answerFa: 'جداسازی پایه **۹۹٫۸۷٪** جرم را در مود شبه‌جسم‌صلب اول قرار داد (تغییرشکل روسازه فقط ۴٪ جابه‌جایی جداساز)، برش پایه را **۷۷٫۱٪ کاهش** داد (از $4709$ به $1078\\;\\text{kN}$) و جابه‌جایی طراحی جداساز برابر $22.6\\;\\text{cm}$ شد.',
      answerEn: 'Isolation concentrates 99.87% of mass in the nearly rigid Mode 1, slashing base shear by 77.1% (4709 to 1078 kN) with $D_b = 22.6\\;\\text{cm}$.',
    },
    diagramType: 'seis_base_isolation',
    diagramCaptionFa: 'مدل ۲-DOF جداسازی پایه: تمرکز تغییرمکان در تراز جداسازها، حرکت شبه‌جسم‌صلب روسازه و انتقال دوره تناوب روی طیف طرح.',
    diagramCaptionEn: '2-DOF base-isolated dynamics showing concentrated isolator displacement, nearly rigid superstructure, and spectral period shift.',
    commonMistakesFa: [
      'توصیه جداسازی پایه روی خاک‌های بسیار نرم آبرفتی با دوره تناوب غالب بلند بدون بررسی طیف ویژه ساختگاه، که می‌تواند به جای کاهش، باعث تشدید فاجعه‌بار شود.',
      'افزودن میرایی بیش‌ازحد ($\\zeta_b > 30\\%$) به تراز جداساز بدون توجه به اینکه کوپلینگ غیرکلاسیک باعث افزایش شتاب طبقات و آسیب به تجهیزات حساس می‌شود.',
      'فراموش کردن طراحی اتصالات انعطاف‌پذیر برای لوله‌های آب/گاز/فاضلاب، آسانسور و پله‌های ورودی در عبور از درز جداسازی (Moat).',
    ],
    commonMistakesEn: [
      'Installing base isolation on very soft deep clay sites without site-specific spectra, risking long-period resonance.',
      'Over-damping the isolation layer ($\\zeta_b > 30\\%$), which re-amplifies high-frequency floor accelerations via nonclassical coupling.',
      'Failing to detail flexible utility joints, elevator pits, and moat covers across the isolation gap.',
    ],
    practicalNotesFa: [
      'در ابزار ۲۳ (`seismic_lab`) مد «جداسازی پایه و میراگر» می‌توانید تکرار همگرایی $k_{\\text{eff}}, \\zeta_{\\text{eff}}$ برای جداساز LRB را به‌صورت عددی آزمایش کنید.',
    ],
    practicalNotesEn: [
      'Use Tool #23 (`seismic_lab`) base-isolation mode to iterate secant $k_{\\text{eff}}$ and $\\zeta_{\\text{eff}}$ for LRB systems.',
    ],
    exercises: [
      {
        id: 'ch21_ex1',
        questionFa: 'شعاع انحنای بشقاب یک جداساز پاندول اصطکاکی (FPS) برابر $R_{\\text{eff}} = 2.48\\;\\text{m}$ است. دوره تناوب طبیعی $T_{\\text{FPS}}$ آن چقدر است و اگر وزن ساختمان ۲۰٪ تغییر کند چه تغییری در $T_{\\text{FPS}}$ رخ می‌دهد؟',
        questionEn: 'Find $T_{\\text{FPS}}$ for a Friction Pendulum bearing with $R_{\\text{eff}} = 2.48\\;\\text{m}$. How does $T_{\\text{FPS}}$ change if building weight changes by 20%?',
        solutionFa: 'داریم $T_{\\text{FPS}} = 2\\pi\\sqrt{2.48 / 9.81} = 3.16\\;\\text{s}$. از آنجا که جرم در فرمول پاندول ظاهر نمی‌شود (سختی $W/R_{\\text{eff}}$ متناسب با جرم است)، با تغییر ۲۰٪ وزن ساختمان، دوره تناوب دقیقاً ثابت ($3.16\\;\\text{s}$) می‌ماند!',
        solutionEn: '$T_{\\text{FPS}} = 2\\pi\\sqrt{2.48/9.81} = 3.16\\;\\text{s}$; it remains completely unchanged under a 20% weight shift because pendulum stiffness scales linearly with weight.',
        solutionLatex: 'T_{\\text{FPS}} = 2\\pi\\sqrt{\\frac{2.48}{9.81}} = 3.16\\;\\text{s}\\;(\\text{independent of } W)',
      },
    ],
    summaryFa:
      'فصل ۲۱ دینامیک جداسازی پایه (LRB/FPS) را اثبات می‌کند: انتقال دوره تناوب، تمرکز تغییرمکان در تراز جداساز، تعامد مود دوم به زلزله ($L_2\\approx 0$)، شرایط اثربخشی و ملاحظات غیرکلاسیک ساختمان‌های چندطبقه.',
    summaryEn:
      'Chapter 21 establishes base-isolation dynamics (LRB/FPS): period lengthening, rigid-body Mode 1, Mode-2 seismic orthogonality, site/height applicability limits, and nonclassical multistory behavior.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 21, pp. 809–833. [منبع اصلی]',
    ],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: 'base_isolation_damping',
    academicExt: {
      lastReviewedDate: '2026-12-04',
      standardDisclaimerFa: DISCLAIMER_FA,
      standardDisclaimerEn: DISCLAIMER_EN,
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: 'part3_buildings',
        chapterNumber: 21,
        pages: '809–833',
        phaseStatus: 'full_content',
        targetContentPhase: 5,
      },
      tieredExercises: [
        {
          id: 'ch21_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'مکانیزم اصلی کاهش نیروی زلزله در جداسازی پایه (مطابق تحلیل ۲-DOF بخش 21.2 چوپرا) چیست؟',
          questionEn: 'What is the primary dynamic mechanism reducing seismic forces in base isolation (Sec. 21.2)?',
          optionsFa: [
            'افزایش سختی روسازه تا تشدید رخ ندهد',
            'انتقال دوره تناوب اول به ناحیه شتاب پایین طیف و تعامد مود دوم با تحریک زلزله (بازتاب انرژی)',
            'حذف کامل جرم ساختمان از معادله حرکت',
          ],
          optionsEn: [
            'Stiffening the superstructure to prevent resonance',
            'Shifting Mode 1 to a low-acceleration spectral range while making Mode 2 nearly orthogonal to ground shaking',
            'Eliminating structural mass from the EOM',
          ],
          correctIndex: 1,
          solutionFa: 'جداسازی پایه با افزایش دوره تناوب $T_1$ و عمودسازی مود دوم نسبت به تحریک زلزله ($L_2 \\approx 0$) انرژی لرزه‌ای را پیش از ورود به روسازه بازتاب می‌دهد و میرایی نقش کنترل جابه‌جایی جداساز را دارد.',
          solutionEn: 'Isolation shifts $T_1$ into the low-acceleration range and renders Mode 2 nearly orthogonal to ground motion, deflecting rather than merely absorbing energy.',
        },
      ],
    },
  },

  // ============================================================================
  // CHAPTER 22 — Structural Dynamics in Building Codes
  // Covers Sec. 22.1–22.9, pp. 835–861
  // ============================================================================
  f7_ch22: {
    subtopicId: 'f7_ch22',
    facultyId: 'fac07',
    code: 'CE-732',
    titleFa: 'فصل ۲۲ چوپرا: دینامیک سازه در آیین‌نامه‌های ساختمانی (IBC، NBCC، مکزیک، EC8 و ارزیابی ELF)',
    titleEn: 'Chopra Ch. 22: Structural Dynamics in Building Codes (IBC, NBCC, MFDC, EC8 & ELF Evaluation)',
    prerequisitesFa: [
      'طیف طرح الاستیک و غیرالاستیک (فصول ۶ و ۷) و پاسخ الاستیک ساختمان‌ها (فصل ۱۹)',
      'تحلیل استاتیکی معادل در دانشکده زلزله (`f7_equiv_static`)',
    ],
    prerequisitesEn: [
      'Elastic/inelastic design spectra (Ch. 6–7) and elastic building response (Ch. 19)',
      'Equivalent Lateral Force procedure (`f7_equiv_static`)',
    ],
    learningObjectivesFa: [
      'مقایسه ساختار نیروی لرزه‌ای استاتیکی معادل (ELF) در چهار آیین‌نامه شاخص کتاب چوپرا: IBC 2009 (ASCE 7)، NBCC 2010 (کانادا)، MFDC 2004 (مکزیک) و Eurocode 8 (بخش A: بخش‌های 22.1 تا 22.4).',
      'کشف ریشه دقیق دینامیک سازه‌ای فرمول‌های آیین‌نامه‌ای: پیوند $V_b = C_s W$ با مود اول ($M_1^* A_1$)، ضریب رفتار $R$، توزیع ارتفاعی $F_x \\propto w_x h_x^k$ (یا نیروی شلاقی $F_t$) و ضریب کاهش لنگر واژگونی $J$ (بخش 22.5).',
      'ارزیابی انتقادی دقت آیین‌نامه‌ها در برابر تحلیل دینامیکی دقیق برای برش پایه، توزیع ارتفاعی برش طبقات و لنگر واژگونی (بخش B: بخش‌های 22.6 تا 22.9).',
    ],
    learningObjectivesEn: [
      'Compare Equivalent Lateral Force (ELF) provisions across IBC 2009, NBCC 2010, MFDC 2004, and Eurocode 8 (Part A: Sec. 22.1–22.4).',
      'Derive the structural-dynamics basis behind code base shear, $R/q$ factors, vertical force exponents $k$ (and whiplash $F_t$), and overturning reduction $J$ (Sec. 22.5).',
      'Critically evaluate code ELF accuracy against dynamic analysis for base shear, story shears, and overturning moments (Part B: Sec. 22.6–22.9).',
    ],
    introductionFa:
      'فرمول‌های آیین‌نامه زلزله (مانند استاندارد ۲۸۰۰ ایران یا ASCE 7) عددهایی تجربی و تصادفی نیستند؛ بلکه خلاصه‌ای هوشمندانه از تمام نظریه دینامیک سازه فصول ۶، ۷، ۱۳ و ۱۹ هستند! فصل بیست‌ودوم (صفحات ۸۳۵ تا ۸۶۱) در دو بخش، ابتدا ضوابط چهار آیین‌نامه بین‌المللی (IBC، کانادا، مکزیک و اروپا) را مقایسه می‌کند و سپس با عینک دینامیک سازه ثابت می‌کند هر جمله آیین‌نامه از کجا آمده و در کجاها (به‌ویژه سازه‌های بلند و دیواربرشی) دچار خطا می‌شود.',
    introductionEn:
      'Building-code seismic equations are distilled directly from structural dynamics theory. Chapter 22 (pp. 835–861) compares four major international codes (IBC 2009, NBCC 2010, MFDC 2004, Eurocode 8), uncovers the exact dynamic rationale of each term, and critically audits ELF errors against dynamic analysis.',
    conceptualExplanationFa: [
      'بخش A (بخش‌های 22.1 تا 22.4 — ضوابط چهار آیین‌نامه معتبر، ص 836–846): هر چهار آیین‌نامه (IBC/ASCE 7، NBCC 2010، مکزیک MFDC 2004 و یوروکد ۸) بر یک معماری مشترک استوارند: (۱) تعریف طیف شتاب طرح بر پایه خطر ساختگاه و تیپ خاک؛ (۲) برآورد زمان تناوب تجربی $T_a = C_t H^x$ همراه با سقف مجاز برای $T$ محاسباتی (تا طراح نتواند با مدل‌سازی بیش‌ازحد نرم، نیروی زلزله را به‌طور غیرواقعی کم کند!)؛ (۳) کاهش نیروی الاستیک با ضریب رفتار ($R$ در IBC و استاندارد ۲۸۰۰، $R_d R_o$ در کانادا، $q$ در یوروکد ۸)؛ و (۴) توزیع ارتفاعی برش پایه میان طبقات با توان $k(T)$ (در IBC و استاندارد ۲۸۰۰) یا نیروی متمرکز بام $F_t$ (در NBCC و ویرایش‌های پیشین ۲۸۰۰).',
      'بخش 22.5 (ریشه دینامیک سازه‌ای فرمول‌های آیین‌نامه — ص 846–852): چوپرا پیوند دقیق میان ELF و دینامیک سازه را افشا می‌کند: در تحلیل دینامیکی، برش پایه مود اول برابر $V_{b1} = M_1^* A_1$ است؛ اما آیین‌نامه به جای $M_1^*$ از **کل وزن $W$** استفاده می‌کند! چرا؟ این تفاوت ($W - M_1^*$) به‌طور ضمنی سهم مودهای بالاتر را جبران می‌کند (البته در EC8 برای ساختمان‌های کوتاه منظم ضریب $\\lambda = 0.85$ لحاظ شده است). همچنین ضریب رفتار $R$ صرفاً شکل‌پذیری ($R_\\mu$) نیست بلکه حاصل‌ضرب کاهش شکل‌پذیری در اضافه‌مقاومت سازه ($R = R_\\mu \\cdot \\Omega_0$) است. در توزیع ارتفاعی نیروها نیز، برای سازه‌های کوتاه ($T \\le 0.5\\;\\text{s}$) که شکل مود اول تقریباً خطی است، $F_x \\propto w_x h_x^1$ (مثلثی) دقیق است؛ اما با افزایش $T$، توان $k$ تا ۲ بالا می‌رود (یا نیروی شلاقی $F_t$ به بام اضافه می‌شود) تا سهم مودهای بالاتر در طبقات بالا شبیه‌سازی گردد.',
      'بخش B (بخش‌های 22.6 تا 22.9 — ارزیابی انتقادی آیین‌نامه‌ها در برابر تحلیل دینامیکی دقیق، ص 852–861): با مقایسه نتایج ELF چهار آیین‌نامه با تحلیل دینامیکی خانواده قاب‌های فصل ۱۹، سه نتیجه کلیدی به دست می‌آید: (۱) در **برش پایه**، اگر طیف آیین‌نامه در ناحیه دوره‌های بلند کندتر از $1/T$ افت نکند، استفاده از کل وزن $W$ برای قاب‌های برشی محافظه‌کارانه است، اما در دیوارهای برشی بلند ($\\rho = 0$) که مود دوم بسیار قوی است، ELF می‌تواند برش پایه را کمتر از تحلیل دینامیکی برآورد کند؛ (۲) در **توزیع ارتفاعی برش طبقات**، برای سازه‌های خمشی بلند، حتی $k=2$ یا $F_t$ گاهی برش طبقه آخر را دقیق پوشش نمی‌دهد و تحلیل دینامیکی RSA (فصل ۱۳) ضروری است؛ (۳) در **لنگر واژگونی پایه**، چون نیروهای بیشینه طبقات در مودهای مختلف هم‌زمان رخ نمی‌دهند، حاصل‌ضرب $\\sum F_x h_x$ لنگر واژگونی را بیش‌ازحد واقعی برآورد می‌کند؛ به همین دلیل برخی آیین‌نامه‌ها (مانند NBCC) ضریب کاهش لنگر واژگونی $J < 1$ برای $T > 0.5\\;\\text{s}$ مجاز می‌دانند (البته در IBC مدرن به دلیل ملاحظات ایمنی واژگونی و ستون‌های پیرامونی، $J=1$ حفظ شده است).',
    ],
    conceptualExplanationEn: [
      'Part A (Sec. 22.1–22.4, pp. 836–846): Compares base shear, empirical period caps $T_a$, force reduction factors ($R$, $R_d R_o$, $q$), and vertical distributions across IBC 2009, NBCC 2010, MFDC 2004, and Eurocode 8.',
      'Sec. 22.5 (Structural-Dynamics Rationale, pp. 846–852): Connects code $V_b = C_s W$ to $V_{b1}=M_1^*A_1$, decomposes $R = R_\\mu \\Omega_0$, and explains vertical exponent $k(T)$ and whiplash force $F_t$ from fundamental mode shape plus higher-mode effects.',
      'Part B (Sec. 22.6–22.9, pp. 852–861): Benchmarks code ELF against dynamic analysis, showing where ELF is conservative vs. where tall flexural buildings underestimate upper-story shears and why overturning moments may be reduced by $J \\le 1$.',
    ],
    definitions: [
      {
        termFa: 'ضریب رفتار ($R = R_\\mu \\cdot \\Omega_0$)',
        termEn: 'Response Modification Factor ($R$)',
        defFa: 'ضریبی که برش پایه الاستیک را به سطح طراحی کاهش می‌دهد و ترکیبی از ظرفیت شکل‌پذیری غیرالاستیک ($R_\\mu$) و اضافه‌مقاومت ذاتی سازه ($\\Omega_0$) است.',
        defEn: 'Factor reducing elastic seismic demand to design strength by accounting for ductility ($R_\\mu$) and overstrength ($\\Omega_0$).',
      },
      {
        termFa: 'توزیع ارتفاعی توانی ($F_x \\propto w_x h_x^k$)',
        termEn: 'Code Vertical Force Distribution ($k$-Exponent)',
        defFa: 'روش IBC/ASCE 7 (و استاندارد ۲۸۰۰ ویرایش چهارم) برای توزیع برش پایه که با افزایش $T$ توان $k$ را از $1$ تا $2$ بالا می‌برد تا اثر مودهای بالاتر در طبقات بالا لحاظ شود.',
        defEn: 'Heightwise lateral force profile raising exponent $k$ from 1 ($T\\le 0.5\\;\\text{s}$) to 2 ($T\\ge 2.5\\;\\text{s}$) to capture higher-mode whiplash.',
      },
      {
        termFa: 'ضریب کاهش لنگر واژگونی ($J$)',
        termEn: 'Overturning Moment Reduction Factor ($J$)',
        defFa: 'ضریبی ($J \\le 1$) که در برخی آیین‌نامه‌ها (مانند NBCC) برای جبران هم‌زمان نبودن بیشینه نیروهای مودال هنگام محاسبه لنگر واژگونی از نیروهای استاتیکی معادل به کار می‌رود.',
        defEn: 'Factor ($J \\le 1$) recognizing that peak modal story forces do not occur simultaneously, reducing static overturning moments.',
      },
    ],
    formulas: [
      {
        nameFa: 'برش پایه طرح و توزیع ارتفاعی نیروها در IBC / ASCE 7 (بخش 22.1 و 22.5)',
        nameEn: 'IBC / ASCE 7 Design Base Shear & Vertical Distribution (Sec. 22.1 & 22.5)',
        latex: 'V_b = \\frac{S_a(T)}{R / I_e}\\,W,\\qquad F_j = V_b\\,\\frac{w_j h_j^k}{\\sum_{i=1}^{N} w_i h_i^k},\\qquad k = \\begin{cases} 1 & T \\le 0.5\\;\\text{s} \\\\ 1 + \\frac{T - 0.5}{2.0} & 0.5 < T < 2.5\\;\\text{s} \\\\ 2 & T \\ge 2.5\\;\\text{s} \\end{cases}',
        symbolsFa: '$W$: وزن لرزه‌ای مؤثر کل؛ $I_e$: ضریب اهمیت؛ $w_j, h_j$: وزن و ارتفاع طبقه $j$ از تراز پایه.',
        symbolsEn: '$W$: effective seismic weight; $I_e$: importance factor; $w_j, h_j$: floor weight and height above base.',
      },
      {
        nameFa: 'نیروی شلاقی بام $F_t$ در NBCC 2010 (بخش 22.2)',
        nameEn: 'NBCC 2010 Concentrated Top Whiplash Force $F_t$ (Sec. 22.2)',
        latex: 'F_t = \\begin{cases} 0 & T_a \\le 0.7\\;\\text{s} \\\\ \\min(0.07\\,T_a\\,V_b,\\; 0.25\\,V_b) & T_a > 0.7\\;\\text{s} \\end{cases},\\qquad F_j = (V_b - F_t)\\,\\frac{w_j h_j}{\\sum w_i h_i}\\;\\;(+\\,F_t\\text{ at roof})',
        symbolsFa: 'مقایسه عددی نشان می‌دهد $F_t$ در NBCC و توان $k(T)$ در IBC هر دو هدف دینامیکی یکسانی (جبران اثر شلاقی مودهای بالاتر) را دنبال می‌کنند.',
        symbolsEn: 'NBCC $F_t$ and IBC exponent $k(T)$ both approximate higher-mode whiplash at upper stories.',
      },
    ],
    units: [
      { quantityFa: 'ضریب برش پایه ($C_s = V_b / W$)', quantityEn: 'Seismic Response Coefficient $C_s$', siUnit: 'Dimensionless', noteFa: 'کسری از وزن لرزه‌ای کل ساختمان (معمولاً بین $0.05$ تا $0.25$)', noteEn: 'Fraction of total seismic weight (typically $0.05\\text{–}0.25$)' },
      { quantityFa: 'توان توزیع ارتفاعی ($k$)', quantityEn: 'Height Distribution Exponent $k$', siUnit: 'Dimensionless', noteFa: 'از $1.0$ (توزیع مثلثی) تا $2.0$ (توزیع سهموی)', noteEn: 'Varies linearly from $1.0$ (triangular) to $2.0$ (parabolic)' },
    ],
    workedExample: {
      titleFa: 'محاسبه توزیع ارتفاعی نیروها (IBC با $k=1.5$) و لنگر واژگونی ساختمان ۵ طبقه با $T_1 = 1.50\\;\\text{s}$',
      titleEn: 'ELF Heightwise Force Distribution ($k=1.5$) & Overturning Moment for a 5-Story Building ($T_1=1.50\\;\\text{s}$)',
      givenFa: 'یک ساختمان ۵ طبقه منظم با وزن هر طبقه $w_j = 2000\\;\\text{kN}$ ($W = 10{,}000\\;\\text{kN}$)، ارتفاع هر طبقه $3.5\\;\\text{m}$ ($h_j = 3.5, 7.0, 10.5, 14.0, 17.5\\;\\text{m}$) و دوره تناوب $T_1 = 1.50\\;\\text{s}$ تحت شتاب طیفی $S_a = 0.50g$ با $R = 5.0$ و $I_e = 1.0$ طراحی می‌شود. برش پایه $V_b$، نیروهای طبقات $F_1\\dots F_5$، لنگر واژگونی پایه $M_b$ و مقایسه نیروی بام با توزیع خطی ($k=1$) را محاسبه کنید.',
      givenEn: 'A regular 5-story building ($w_j=2000\\;\\text{kN}, h=3.5\\;\\text{m}, T_1=1.50\\;\\text{s}$) is designed for $S_a=0.50g, R=5.0, I_e=1.0$. Compute $V_b$, floor forces $F_1\\dots F_5$, base overturning moment $M_b$, and compare $F_5$ against linear distribution ($k=1$).',
      steps: [
        {
          fa: 'محاسبه برش پایه طرح $V_b$ و توان توزیع ارتفاعی $k$ برای $T_1 = 1.50\\;\\text{s}$:',
          en: 'Compute design base shear $V_b$ and vertical exponent $k$ at $T_1 = 1.50\\;\\text{s}$:',
          latex: 'V_b = \\frac{0.50}{5.0/1.0}(10{,}000) = 1000\\;\\text{kN},\\qquad k = 1 + \\frac{1.50 - 0.5}{2.0} = 1.50',
        },
        {
          fa: 'به دلیل یکسان بودن $w_j$ و فاصله ارتفاعی، نسبت $w_j h_j^{1.5}$ متناسب با $j^{1.5}$ است ($\\sum_{j=1}^5 j^{1.5} = 1 + 2.828 + 5.196 + 8.000 + 11.180 = 28.204$):',
          en: 'Because $w_j$ and story heights are uniform, $F_j = V_b\\, j^{1.5} / 28.204$:',
          latex: 'F_1 = 35.5,\\quad F_2 = 100.3,\\quad F_3 = 184.2,\\quad F_4 = 283.6,\\quad F_5 = 396.4\\;\\text{kN}\\qquad (\\sum F_j = 1000.0\\;\\text{kN})',
        },
        {
          fa: 'محاسبه لنگر واژگونی پایه $M_b = \\sum F_j h_j$ و مقایسه $F_5$ با توزیع مثلثی ($k=1 \\Rightarrow F_{5,\\text{lin}} = 1000\\times 5/15 = 333.3\\;\\text{kN}$):',
          en: 'Evaluate base overturning moment $M_b$ and compare $F_5$ against triangular $k=1$ ($333.3\\;\\text{kN}$):',
          latex: 'M_b = 35.5(3.5) + 100.3(7.0) + 184.2(10.5) + 283.6(14.0) + 396.4(17.5) = 13{,}668\\;\\text{kN}\\cdot\\text{m}\\;\\left(h_{\\text{eff}} = 0.781 H\\right)',
        },
      ],
      answerFa: 'توان $k=1.50$ نیروی طبقه بام را از $333.3$ به $396.4\\;\\text{kN}$ ($+18.9\\%$) افزایش داد تا اثر مودهای بالاتر جبران شود، و مرکز اثر برآیند نیروی لرزه‌ای به ارتفاع $0.781H$ بالا رفت ($M_b = 13{,}668\\;\\text{kN}\\cdot\\text{m}$).',
      answerEn: 'Exponent $k=1.50$ raises roof force by $+18.9\\%$ ($396.4$ vs. $333.3\\;\\text{kN}$) to account for higher modes, shifting the resultant height to $0.781H$ ($M_b = 13{,}668\\;\\text{kN}\\cdot\\text{m}$).',
    },
    diagramType: 'seis_design_spectrum',
    diagramCaptionFa: 'مقایسه توزیع ارتفاعی نیروی زلزله در روش استاتیکی معادل (مثلثی $k=1$، سهموی $k=2$ و نیروی شلاقی $F_t$) در برابر پوش تحلیل دینامیکی.',
    diagramCaptionEn: 'Comparison of ELF heightwise force profiles ($k=1$, $k=2$, and whiplash $F_t$) against dynamic analysis envelopes.',
    commonMistakesFa: [
      'فرض اینکه برش پایه آیین‌نامه ($V_b = C_s W$) همان نیروی واقعی زلزله است؛ نیروی واقعی الاستیک $R$ برابر بزرگ‌تر است و ساختمان با تکیه بر شکل‌پذیری و اضافه‌مقاومت زنده می‌ماند.',
      'به‌کارگیری روش استاتیکی معادل (ELF) برای ساختمان‌های بسیار بلند یا نامنظم بدون اجرای تحلیل دینامیکی طیف پاسخ (RSA) که در آیین‌نامه‌ها اجباری است.',
    ],
    commonMistakesEn: [
      'Mistaking code design base shear ($V_b$) for true elastic seismic force rather than strength reduced by $R = R_\\mu \\Omega_0$.',
      'Applying ELF to tall or irregular buildings where dynamic RSA is mandatory.',
    ],
    practicalNotesFa: [
      'می‌توانید محاسبه کامل استاتیکی معادل و توزیع ارتفاعی برش طبقات را مستقیماً در ابزار ۲۳ (`seismic_lab`) مد `equiv_static` و درس `f7_equiv_static` تمرین کنید.',
    ],
    practicalNotesEn: [
      'Test ELF base shear and heightwise force distribution interactively in Tool #23 (`seismic_lab`, mode `equiv_static`).',
    ],
    exercises: [
      {
        id: 'ch22_ex1',
        questionFa: 'برای همان ساختمان ۵ طبقه ($V_b = 1000\\;\\text{kN},\\; T_a = 1.50\\;\\text{s}$)، نیروی بام $F_5$ را طبق ضابطه NBCC 2010 (نیروی شلاقی $F_t = 0.07 T_a V_b$ + توزیع خطی باقیمانده) حساب کرده و با مقدار $396.4\\;\\text{kN}$ روش IBC مقایسه کنید.',
        questionEn: 'Compute roof force $F_5$ for the same 5-story building ($V_b=1000\\;\\text{kN}, T_a=1.50\\;\\text{s}$) using NBCC 2010 ($F_t=0.07 T_a V_b$ + linear remainder) and compare with IBC ($396.4\\;\\text{kN}$).',
        solutionFa: 'داریم $F_t = 0.07(1.50)(1000) = 105\\;\\text{kN}$ و باقیمانده $895\\;\\text{kN}$ به‌صورت خطی توزیع می‌شود: $F_5 = 105 + 895(5/15) = 105 + 298.3 = 403.3\\;\\text{kN}$ که تنها $1.7\\%$ با مقدار IBC ($396.4\\;\\text{kN}$) تفاوت دارد!',
        solutionEn: '$F_t = 105\\;\\text{kN}$, leaving $895\\;\\text{kN}$ distributed linearly: $F_5 = 105 + 895(5/15) = 403.3\\;\\text{kN}$ (within 1.7% of IBC\'s $396.4\\;\\text{kN}$!).',
        solutionLatex: 'F_t = 105\\;\\text{kN},\\qquad F_5 = 105 + 895\\left(\\frac{5}{15}\\right) = 403.3\\;\\text{kN}',
      },
    ],
    summaryFa:
      'فصل ۲۲ پیوند شفاف میان نظریه دینامیک سازه و چهار آیین‌نامه بزرگ دنیا را نشان می‌دهد: منطق برش پایه، $R = R_\\mu \\Omega_0$، توزیع ارتفاعی $k(T)$ و $F_t$، ضریب واژگونی $J$ و مرزهای کاربرد ELF.',
    summaryEn:
      'Chapter 22 connects structural dynamics directly to IBC, NBCC, MFDC, and Eurocode 8—explaining $V_b$, $R$, vertical $k(T)/F_t$, overturning factor $J$, and ELF limitations.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 22, pp. 835–861. [منبع اصلی]',
    ],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: 'equiv_static',
    academicExt: {
      lastReviewedDate: '2026-12-04',
      standardDisclaimerFa: DISCLAIMER_FA,
      standardDisclaimerEn: DISCLAIMER_EN,
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: 'part3_buildings',
        chapterNumber: 22,
        pages: '835–861',
        phaseStatus: 'full_content',
        targetContentPhase: 5,
      },
      tieredExercises: [
        {
          id: 'ch22_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'دلیل اصلی افزایش توان $k$ از $1$ به $2$ در فرمول توزیع ارتفاعی نیروی زلزله ($F_x \\propto w_x h_x^k$) با افزایش دوره تناوب $T$ چیست؟',
          questionEn: 'Why does the IBC vertical force exponent $k$ increase from $1$ to $2$ as fundamental period $T$ increases?',
          optionsFa: [
            'کاهش وزن طبقات پایین در ساختمان‌های بلند',
            'جبران افزایش سهم مودهای بالاتر و اثر شلاقی در طبقات بالایی ساختمان‌های با دوره تناوب بلند',
            'کاهش لنگر واژگونی در تراز پی',
          ],
          optionsEn: [
            'Lower story weights in tall buildings',
            'Accounting for increased higher-mode participation and upper-story whiplash in longer-period buildings',
            'Reducing foundation overturning moment',
          ],
          correctIndex: 1,
          solutionFa: 'مطابق فصل ۱۹ و ۲۲، در سازه‌های با $T > 0.5\\;\\text{s}$ سهم مودهای دوم و سوم در طبقات بالا رشد می‌کند و افزایش $k$ (یا افزودن $F_t$) نیروهای بالاسری را متناسب با آن بالا می‌برد.',
          solutionEn: 'Longer-period buildings experience stronger higher-mode whiplash at upper floors, which higher $k$ (or $F_t$) approximates.',
        },
      ],
    },
  },

  // ============================================================================
  // CHAPTER 23 — Structural Dynamics in Building Evaluation Guidelines
  // Covers Sec. 23.1–23.5, pp. 863–881
  // ============================================================================
  f7_ch23: {
    subtopicId: 'f7_ch23',
    facultyId: 'fac07',
    code: 'CE-733',
    titleFa: 'فصل ۲۳ چوپرا: دینامیک سازه در دستورالعمل‌های ارزیابی ساختمان (ATC-40، FEMA 356، ASCE 41 و NSP)',
    titleEn: 'Chopra Ch. 23: Building Evaluation Guidelines (ATC-40 CSM, FEMA 356 / ASCE 41 DCM & NSP)',
    prerequisitesFa: [
      'طیف غیرالاستیک $R_y\\text{–}\\mu\\text{–}T_n$ (فصل ۷) و تحلیل پوش‌آور مودال MPA (فصل ۲۰)',
      'مبانی بهسازی لرزه‌ای و عملکردمحور در دانشکده زلزله (`f7_retrofit`)',
    ],
    prerequisitesEn: [
      'Inelastic $R_y\\text{–}\\mu\\text{–}T_n$ spectra (Ch. 7) and Modal Pushover Analysis (Ch. 20)',
      'Seismic retrofit & performance-based evaluation (`f7_retrofit`)',
    ],
    learningObjectivesFa: [
      'درک جایگاه روش دینامیکی غیرخطی (NDP) در دستورالعمل‌های ارزیابی و نحوه برآورد تغییرمکان بام از سیستم SDF معادل ($u_r = \\Gamma_1 \\phi_{r1} D$) (بخش‌های 23.1 و 23.2).',
      'تبیین و مقایسه انتقادی دو روش شاخص تعیین تغییرمکان هدف: **روش طیف ظرفیت (CSM در ATC-40)** در نمودار ADRS و **روش ضرایب تغییرمکان (DCM در FEMA 356 / ASCE 41-06)** (بخش 23.3).',
      'شناخت خطای خطی‌سازی معادل ATC-40 و راهکار اصلاحی چوپرا–گوئل با طیف تقاضای غیرالاستیک $R_y\\text{–}\\mu\\text{–}T_n$ (بخش 23.3).',
      'ارزیابی روش‌های استاتیکی غیرخطی (NSP) و الگوهای بار جانبی در برابر NRHA و MPA و جمع‌بندی نهایی کتاب چوپرا (بخش‌های 23.4 و 23.5).',
    ],
    learningObjectivesEn: [
      'Frame the Nonlinear Dynamic Procedure (NDP) and first-mode SDF roof displacement estimate $u_r = \\Gamma_1\\phi_{r1}D$ (Sec. 23.1–23.2).',
      'Compare the ATC-40 Capacity Spectrum Method (ADRS) and the FEMA 356 / ASCE 41-06 Displacement Coefficient Method ($\\delta_t = C_0 C_1 C_2 S_a \\frac{T_e^2}{4\\pi^2}g$) (Sec. 23.3).',
      'Explain Chopra–Goel\'s critique of ATC-40 equivalent linearization and its exact inelastic demand-spectrum remedy (Sec. 23.3).',
      'Evaluate Nonlinear Static Procedures (NSP) and load patterns against NRHA and MPA (Sec. 23.4–23.5).',
    ],
    introductionFa:
      'در ارزیابی و بهسازی لرزه‌ای ساختمان‌های موجود (مطابق دستورالعمل‌های ATC-40، FEMA 356، ASCE 41 و نشریه ۳۶۰ ایران)، هدف دیگر تنها محاسبه نیروی برش نیست؛ بلکه باید **تغییرمکان هدف بام** ($\\delta_t$) و چرخش مفاصل پلاستیک را با سطوح عملکردی (IO، LS، CP) مقایسه کرد. فصل بیست‌وسوم (صفحات ۸۶۳ تا ۸۸۱) به‌عنوان فصل پایانی متن اصلی کتاب چوپرا، بنیان دینامیکی این دستورالعمل‌ها را با نگاهی علمی و نقادانه بررسی می‌کند.',
    introductionEn:
      'Performance-based seismic evaluation of existing buildings (ATC-40, FEMA 356, ASCE 41) shifts focus from forces to target roof displacements ($\\delta_t$) and plastic-hinge rotations. Chapter 23 (pp. 863–881), closing the main text of Chopra 4th Edition, critically examines the structural-dynamics foundations of these guidelines.',
    conceptualExplanationFa: [
      'بخش‌های 23.1 و 23.2 (روش دینامیکی غیرخطی NDP و برآورد تغییرمکان بام از SDF — ص 864–868): دستورالعمل‌های ارزیابی چهار روش تحلیلی تعریف می‌کنند (LSP، LDP، NSP و NDP). روش **NDP** (همان NRHA فصل ۲۰) دقیق‌ترین مرجع است؛ اما در عمل مهندسی، **روش استاتیکی غیرخطی (NSP / Pushover)** بسیار پرکاربرد است. هسته اصلی NSP آن است که تغییرمکان بام ساختمان $u_r$ را از پاسخ یک سیستم SDF غیرالاستیک معادل مود اول به دست آوریم: $u_r = \\Gamma_1 \\phi_{r1} D$.',
      'بخش 23.3 (برآورد تغییرمکان هدف — مقایسه ATC-40 و FEMA 356 / ASCE 41-06، ص 868–874): دو مکتب اصلی برای یافتن $D$ و $\\delta_t$ وجود دارد: (۱) **روش طیف ظرفیت (CSM — ATC-40)**: منحنی پوش‌آور را به منحنی ظرفیت ($A = V_b/M_1^*$ بر حسب $D = u_r/(\\Gamma_1\\phi_{r1})$) در فضای **ADRS** تبدیل کرده و با تقاطع آن با طیف تقاضای الاستیک دارای «میرایی ویسکوز معادل» ($\\zeta_{\\text{eq}} = \\zeta_0 + \\kappa\\frac{2}{\\pi}\\frac{(1-\\alpha)(\\mu-1)}{\\mu(1+\\alpha\\mu-\\alpha)}$) نقطه عملکرد را می‌یابد. **نقد مشهور چوپرا و گوئل**: تساوی چرخه هیسترزیس با میرایی ویسکوز معادل در ATC-40 می‌تواند تغییرمکان غیرالاستیک را تا ۴۰ تا ۵۰ درصد خطا (گاهی کم‌برآورد غیرمحافظه‌کارانه!) پیش‌بینی کند و گاهی حتی همگرا نمی‌شود؛ راهکار صحیح، جایگزینی طیف پرمیرایی الاستیک با **طیف تقاضای غیرالاستیک مستقیم $R_y\\text{–}\\mu\\text{–}T_n$** (فصل ۷) روی همان نمودار ADRS است (که اساس بهبودهای FEMA 440 نیز شد). (۲) **روش ضرایب تغییرمکان (DCM — FEMA 356 و ASCE 41-06)**: مستقیم و بدون تکرار، تغییرمکان هدف را با $\\delta_t = C_0 C_1 C_2 S_a \\frac{T_e^2}{4\\pi^2} g$ محاسبه می‌کند که هر ضریب آن دقیقاً یک مفهوم دینامیک سازه‌ای است: $C_0 = \\Gamma_1\\phi_{r1}$ (تبدیل SDF به بام)، $C_1 = u_m/u_o$ (نسبت تغییرمکان غیرالاستیک به الاستیک از فصل ۷؛ در $T_e > 1\\;\\text{s}$ برابر $1.0$ و در دوره‌های کوتاه $>1$)، و $C_2$ (اثر افت سختی و باریک‌شدگی حلقه هیسترزیس). در ویرایش ASCE 41-06 ضریب $C_3$ (اثر $P\\text{–}\\Delta$) حذف و با کنترل حداقل مقاومت جایگزین شد.',
      'بخش‌های 23.4 و 23.5 (ارزیابی NSP، الگوهای بار جانبی و جمع‌بندی نهایی — ص 874–881): در دستورالعمل‌های FEMA 356 / ASCE 41 استفاده از حداقل دو الگوی بار جانبی (مثلاً الگوی مود اول و الگوی یکنواخت) برای پوش‌آور توصیه شده بود؛ اما مطالعات چوپرا–گوئل ثابت کرد که حتی با ترکیب چند الگوی بار، **هیچ الگوی بار تک‌برداری** نمی‌تواند اثر تغییر علامت و تشدید مودهای بالاتر را در ساختمان‌های بلند بازتولید کند! نتیجه نهایی و طلایی کتاب چوپرا: برای ساختمان‌های منظم کوتاه و میان‌مرتبه که مود اول غالب است، NSP (با DCM یا CSM اصلاح‌شده) ابزار بسیار ارزشمندی است؛ اما برای ساختمان‌های بلند یا نامتقارن پیچشی که مودهای بالاتر نقش تعیین‌کننده دارند، باید از **MPA (فصل ۲۰)** یا **NRHA/NDP** استفاده کرد.',
    ],
    conceptualExplanationEn: [
      'Sec. 23.1–23.2 (NDP & SDF Roof-Displacement Estimate, pp. 864–868): Introduces performance-based evaluation procedures and links building roof displacement to equivalent first-mode SDF deformation via $u_r = \\Gamma_1\\phi_{r1}D$.',
      'Sec. 23.3 (ATC-40 CSM vs. FEMA 356 / ASCE 41 DCM, pp. 868–874): Contrasts ADRS equivalent linearization (and Chopra–Goel\'s proof of up to 40–50% error unless inelastic $R_y\\text{–}\\mu\\text{–}T_n$ spectra replace overdamped elastic spectra) with the direct coefficient formula $\\delta_t = C_0 C_1 C_2 S_a \\frac{T_e^2}{4\\pi^2}g$.',
      'Sec. 23.4–23.5 (NSP Load Patterns & Concluding Remarks, pp. 874–881): Demonstrates that single-vector pushover load patterns cannot replicate higher-mode upper-story demands in tall buildings, underscoring when MPA or NRHA is mandatory.',
    ],
    definitions: [
      {
        termFa: 'نمودار ADRS (طیف شتاب–تغییرمکان)',
        termEn: 'ADRS Format (Acceleration–Displacement Response Spectrum)',
        defFa: 'نمایش طیف پاسخ و منحنی ظرفیت سازه در محور عمودی شبه‌شتاب ($A$) بر حسب محور افقی تغییرمکان طیفی ($D$) که در آن هر خط شعاعی از مبدأ بیانگر یک دوره تناوب ثابت $T = 2\\pi\\sqrt{D/A}$ است.',
        defEn: 'Spectral plot of pseudo-acceleration $A$ vs. displacement $D$ where radial lines from the origin represent constant periods $T$.',
      },
      {
        termFa: 'روش ضرایب تغییرمکان (DCM — ASCE 41)',
        termEn: 'Displacement Coefficient Method (DCM)',
        defFa: 'برآورد مستقیم تغییرمکان هدف بام از حاصل‌ضرب تغییرمکان طیفی الاستیک در ضرایب فیزیکی $C_0$ (تبدیل SDF به MDOF)، $C_1$ (غیرالاستیک به الاستیک) و $C_2$ (افت چرخه‌ای).',
        defEn: 'Direct target-displacement estimate multiplying elastic spectral displacement by $C_0, C_1, C_2$.',
      },
      {
        termFa: 'روش طیف ظرفیت اصلاح‌شده (Improved CSM)',
        termEn: 'Improved Capacity Spectrum Method',
        defFa: 'اصلاح چوپرا–گوئل بر ATC-40 که به جای طیف الاستیک با میرایی معادل، مستقیماً طیف تقاضای غیرالاستیک $R_y\\text{–}\\mu\\text{–}T_n$ را با منحنی ظرفیت در ADRS تقاطع می‌دهد.',
        defEn: 'Chopra–Goel improvement intersecting the capacity diagram with true inelastic $R_y\\text{–}\\mu\\text{–}T_n$ demand spectra instead of overdamped elastic spectra.',
      },
    ],
    formulas: [
      {
        nameFa: 'تغییرمکان هدف بام در روش ضرایب (ASCE 41-06 / بخش 23.3)',
        nameEn: 'ASCE 41-06 Displacement Coefficient Method Target Displacement (Sec. 23.3)',
        latex: '\\delta_t = C_0\\,C_1\\,C_2\\,S_a(T_e)\\,\\frac{T_e^2}{4\\pi^2}\\,g,\\qquad C_1 = 1 + \\frac{R - 1}{a\\,T_e^2}\\;\\;(0.2\\;\\text{s} < T_e \\le 1.0\\;\\text{s}),\\qquad C_1 = 1.0\\;\\;(T_e > 1.0\\;\\text{s})',
        symbolsFa: '$T_e$: دوره تناوب مؤثر اولیه؛ $C_0 \\approx \\Gamma_1\\phi_{r1}$؛ $R = \\frac{S_a}{V_y/W}C_m$؛ $a$: ضریب تیپ خاک (مثلاً $a = 130$ برای تیپ A/B، $90$ برای C و $60$ برای D/E).',
        symbolsEn: '$T_e$: effective fundamental period; $C_0 \\approx \\Gamma_1\\phi_{r1}$; $R$: strength ratio; $a$: site-class coefficient (130, 90, 60).',
      },
      {
        nameFa: 'نگاشت منحنی پوش‌آور به نمودار ظرفیت ADRS (بخش 23.2 و 23.3)',
        nameEn: 'Pushover-to-ADRS Capacity Curve Mapping (Sec. 23.2–23.3)',
        latex: 'A = \\frac{V_b}{M_1^*},\\qquad D = \\frac{u_r}{\\Gamma_1 \\phi_{r1}},\\qquad S_a = \\omega^2 S_d = \\left(\\frac{2\\pi}{T}\\right)^2 D',
        symbolsFa: 'تقاطع منحنی ظرفیت $(D, A)$ با طیف تقاضای غیرالاستیک در همان محورهای ADRS، نقطه عملکرد (Performance Point) را مشخص می‌کند.',
        symbolsEn: 'Intersecting capacity $(D, A)$ with the inelastic ADRS demand spectrum yields the performance point.',
      },
    ],
    units: [
      { quantityFa: 'تغییرمکان هدف بام ($\\delta_t$)', quantityEn: 'Target Roof Displacement $\\delta_t$', siUnit: 'm (mm)', noteFa: 'در تحلیل پوش‌آور، سازه تا $\\delta_t$ (و معمولاً $1.5\\delta_t$) تحت بار جانبی هل داده می‌شود', noteEn: 'Pushover analysis evaluates member demands at roof displacement $\\delta_t$' },
      { quantityFa: 'ضرایب $C_0, C_1, C_2$', quantityEn: 'Modification Coefficients $C_0, C_1, C_2$', siUnit: 'Dimensionless', noteFa: 'برای ساختمان‌های منظم چندطبقه $C_0 \\approx 1.2\\text{–}1.5$ و در دوره‌های بلند $C_1 = C_2 = 1.0$', noteEn: 'Typically $C_0 \\approx 1.2\\text{–}1.5$; for long periods $C_1 = C_2 = 1.0$' },
    ],
    workedExample: {
      titleFa: 'محاسبه تغییرمکان هدف بام $\\delta_t$ یک ساختمان ۴ طبقه موجود با روش ضرایب ASCE 41',
      titleEn: 'Target Roof Displacement $\\delta_t$ for an Existing 4-Story Building via ASCE 41 DCM',
      givenFa: 'یک ساختمان بتنی موجود ۴ طبقه روی خاک تیپ C ($a = 90$) دارای دوره تناوب مؤثر $T_e = 0.50\\;\\text{s}$، ضریب تبدیل مود اول $C_0 = \\Gamma_1\\phi_{r1} = 1.25$، نسبت مقاومت $R = 2.50$، شتاب طیفی الاستیک $S_a(T_e) = 0.80g$ و ضریب افت چرخه‌ای $C_2 = 1.05$ است. تغییرمکان طیفی الاستیک $S_d$، ضریب $C_1$ و تغییرمکان هدف بام $\\delta_t$ را محاسبه کنید.',
      givenEn: 'An existing 4-story concrete building on Site Class C ($a=90$) has $T_e=0.50\\;\\text{s}, C_0=1.25, R=2.50, S_a=0.80g, C_2=1.05$. Compute elastic $S_d$, $C_1$, and target roof displacement $\\delta_t$.',
      steps: [
        {
          fa: 'محاسبه تغییرمکان طیفی الاستیک $S_d = S_a \\frac{T_e^2}{4\\pi^2} g$:',
          en: 'Compute elastic SDF spectral displacement $S_d$:',
          latex: 'S_d = 0.80(9.81)\\frac{0.50^2}{4\\pi^2} = 7.848\\times\\frac{0.25}{39.478} = 0.04970\\;\\text{m} = 49.7\\;\\text{mm}',
        },
        {
          fa: 'محاسبه ضریب بزرگنمایی غیرالاستیک $C_1$ در ناحیه دوره‌های کوتاه ($T_e = 0.50\\;\\text{s} < 1.0\\;\\text{s},\\; a = 90$):',
          en: 'Evaluate short-period inelastic amplification coefficient $C_1$ ($a=90$):',
          latex: 'C_1 = 1 + \\frac{R - 1}{a\\,T_e^2} = 1 + \\frac{2.50 - 1}{90(0.50)^2} = 1 + \\frac{1.50}{22.5} = 1.067',
        },
        {
          fa: 'محاسبه تغییرمکان هدف بام $\\delta_t = C_0 C_1 C_2 S_d$:',
          en: 'Compute target roof displacement $\\delta_t$:',
          latex: '\\delta_t = (1.25)(1.067)(1.05)(49.7\\;\\text{mm}) = 69.6\\;\\text{mm} \\approx 7.0\\;\\text{cm}',
        },
      ],
      answerFa: 'تغییرمکان طیفی الاستیک $49.7\\;\\text{mm}$، ضریب $C_1 = 1.067$ (افزایش ۶٫۷٪ ناشی از تسلیم در دوره تناوب کوتاه) و تغییرمکان هدف بام برای ارزیابی چرخش مفاصل پلاستیک برابر $\\delta_t = 69.6\\;\\text{mm}$ است.',
      answerEn: 'Elastic $S_d = 49.7\\;\\text{mm}$, $C_1 = 1.067$, yielding target roof displacement $\\delta_t = 69.6\\;\\text{mm}$ for plastic-hinge evaluation.',
    },
    diagramType: 'seis_ductility_pushover',
    diagramCaptionFa: 'نمودار ADRS (طیف ظرفیت در برابر طیف تقاضای غیرالاستیک) و نقطه عملکرد متناظر با تغییرمکان هدف $\\delta_t$ در ارزیابی ساختمان‌های موجود.',
    diagramCaptionEn: 'ADRS capacity–demand intersection and target displacement $\\delta_t$ in seismic building evaluation.',
    commonMistakesFa: [
      'به‌کارگیری روش خطی‌سازی معادل ATC-40 قدیمی بدون اصلاح FEMA 440 یا طیف غیرالاستیک $R_y\\text{–}\\mu\\text{–}T_n$، که می‌تواند تغییرمکان هدف را به‌طور خطرناکی دست‌کم بگیرد.',
      'فراموش کردن اینکه تغییرمکان هدف $\\delta_t$ در NSP تنها پاسخ مود اول را کنترل می‌کند و در ساختمان‌های بلند، دریفت و برش طبقات بالا ممکن است بسیار فراتر از پوش‌آور تک‌مودی باشد.',
    ],
    commonMistakesEn: [
      'Applying legacy ATC-40 equivalent linearization without FEMA 440 or inelastic $R_y\\text{–}\\mu\\text{–}T_n$ demand spectra, risking unconservative displacement estimates.',
      'Assuming single-mode NSP target displacement captures higher-mode upper-story demands in tall buildings.',
    ],
    practicalNotesFa: [
      'مفاهیم این فصل دقیقاً پشتوانه علمی نشریه ۳۶۰ ایران (دستورالعمل بهسازی لرزه‌ای ساختمان‌های موجود) و استاندارد ASCE 41 هستند؛ برای تکمیل مسیر، درس `f7_retrofit` را در پیوندهای همین صفحه ببینید.',
    ],
    practicalNotesEn: [
      'This chapter provides the exact dynamic foundation of ASCE 41 and performance-based retrofit guidelines; explore the linked `f7_retrofit` lesson for retrofit details.',
    ],
    exercises: [
      {
        id: 'ch23_ex1',
        questionFa: 'برای یک قاب ۱۰ طبقه با دوره تناوب مؤثر $T_e = 1.50\\;\\text{s}$، $S_a(T_e) = 0.40g$، $C_0 = 1.35$ و $C_2 = 1.0$، مقدار ضریب $C_1$ و تغییرمکان هدف بام $\\delta_t$ را طبق ASCE 41 محاسبه کنید و دلیل فیزیکی مقدار $C_1$ را بیان کنید.',
        questionEn: 'For a 10-story frame with $T_e=1.50\\;\\text{s}, S_a=0.40g, C_0=1.35, C_2=1.0$, compute $C_1$ and $\\delta_t$ per ASCE 41 and explain the physical basis of $C_1$.',
        solutionFa: 'از آنجا که $T_e = 1.50\\;\\text{s} > 1.0\\;\\text{s}$ در ناحیه قانون تغییرمکان برابر نیومارک–هال (فصل ۷) قرار دارد، $C_1 = 1.0$ است. سپس $S_d = 0.40(9.81)(1.50^2)/(4\\pi^2) = 0.2236\\;\\text{m}$ و $\\delta_t = 1.35(1.0)(1.0)(223.6) = 301.9\\;\\text{mm} \\approx 30.2\\;\\text{cm}$.',
        solutionEn: 'Because $T_e = 1.50\\;\\text{s} > 1.0\\;\\text{s}$ lies in the equal-displacement regime (Ch. 7), $C_1 = 1.0$; $S_d = 223.6\\;\\text{mm}$ giving $\\delta_t = 301.9\\;\\text{mm}$.',
        solutionLatex: 'C_1 = 1.0,\\qquad S_d = 223.6\\;\\text{mm},\\qquad \\delta_t = 301.9\\;\\text{mm}',
      },
    ],
    summaryFa:
      'فصل ۲۳ متن اصلی کتاب چوپرا را با پیوند دینامیک سازه به دستورالعمل‌های ارزیابی عملکردمحور (ATC-40 CSM، ASCE 41 DCM، نقد خطی‌سازی معادل و حدود کاربرد NSP در برابر MPA/NRHA) به پایان می‌رساند.',
    summaryEn:
      'Chapter 23 concludes Chopra\'s main text by grounding ATC-40 CSM, ASCE 41 DCM, and NSP load patterns in structural dynamics, clarifying when MPA or NRHA is required.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 23, pp. 863–881. [منبع اصلی]',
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
        partId: 'part3_buildings',
        chapterNumber: 23,
        pages: '863–881',
        phaseStatus: 'full_content',
        targetContentPhase: 5,
      },
      tieredExercises: [
        {
          id: 'ch23_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'در فرمول تغییرمکان هدف روش ضرایب ($\\delta_t = C_0 C_1 C_2 S_a \\frac{T_e^2}{4\\pi^2}g$)، ضریب $C_0$ دقیقاً بیانگر کدام کمیت دینامیک سازه‌ای است؟',
          questionEn: 'In the Displacement Coefficient Method ($\\delta_t = C_0 C_1 C_2 S_a \\frac{T_e^2}{4\\pi^2}g$), what exact structural-dynamics quantity does $C_0$ represent?',
          optionsFa: [
            'نسبت تغییرمکان غیرالاستیک به الاستیک سیستم SDOF',
            'تبدیل تغییرمکان طیفی سیستم SDF معادل به تغییرمکان بام ساختمان MDOF ($\\Gamma_1 \\phi_{r1}$)',
            'اثر افت سختی چرخه‌ای و باریک‌شدگی حلقه هیسترزیس',
          ],
          optionsEn: [
            'Inelastic-to-elastic SDOF displacement ratio',
            'Transformation from equivalent SDF spectral displacement to MDOF roof displacement ($\\Gamma_1 \\phi_{r1}$)',
            'Cyclic stiffness degradation and pinching effect',
          ],
          correctIndex: 1,
          solutionFa: 'ضریب $C_0 = \\Gamma_1 \\phi_{r1}$ تغییرمکان طیفی سیستم SDF مود اول را به تغییرمکان بام تبدیل می‌کند (در حالی که $C_1$ نسبت غیرالاستیک به الاستیک و $C_2$ اثر افت چرخه‌ای است).',
          solutionEn: '$C_0 = \\Gamma_1 \\phi_{r1}$ maps equivalent SDF displacement to roof displacement ($C_1$ is inelastic/elastic ratio; $C_2$ is cyclic degradation).',
        },
      ],
    },
  },
};
