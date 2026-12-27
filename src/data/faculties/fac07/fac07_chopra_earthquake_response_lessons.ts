/**
 * Phase 4 — Part II (Second Half): Chapters 14–18 + Appendix 14
 * Source Reference: Anil K. Chopra, "Dynamics of Structures: Theory and Applications
 * to Earthquake Engineering", Fourth Edition (Prentice Hall, 2012), Part II (pp. 617–754).
 *
 * Canonical Owner: Faculty 7 (`fac07` / CE-700: Earthquake Engineering & Structural Dynamics)
 * Bidirectional Link Principle: Chapter 18 focuses on Dynamic FEM (consistent mass matrix,
 * nodal dynamic loads, eigenvalue convergence vs. Ch. 17) and links bidirectionally to
 * existing Faculty 2 static FEM (`fac02:f2_fem_basics`) without duplicating static FEM theory.
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { CHOPRA_COURSE_ARCHITECTURE } from './chopra_tracking_matrix';

const DISCLAIMER_FA =
  'سرفصل این درس منطبق بر ویرایش چهارم کتاب دینامیک سازه‌های پروفسور آنیل کی. چوپرا (۲۰۱۲) و نگارش تمام درس‌نامه‌ها، مثال‌های عددی و تمرین‌ها به‌صورت مستقل برای «دانشگاه عمران» انجام شده است. برای طراحی اجرایی، رعایت آخرین ویرایش آیین‌نامه‌های رسمی (استاندارد ۲۸۰۰، ASCE 7 و ...) الزامی است.';
const DISCLAIMER_EN =
  'Syllabus aligned with Anil K. Chopra, Dynamics of Structures (4th ed., 2012); all explanatory prose, derivations, and numerical examples are independently authored for Civil Engineering University.';

export const FAC07_CHOPRA_EARTHQUAKE_RESPONSE_LESSONS: Record<string, StandardUniversityLesson> = {
  // ============================================================================
  // CHAPTER 14 — Analysis of Nonclassically Damped Linear Systems + Appendix 14
  // Covers Sec. 14.1–14.12 + Appendix 14 (A14.1–A14.7), pp. 617–655
  // ============================================================================
  f7_ch14: {
    subtopicId: 'f7_ch14',
    facultyId: 'fac07',
    code: 'CE-724',
    titleFa: 'فصل ۱۴ چوپرا: تحلیل سیستم‌های خطی با میرایی غیرکلاسیک (فضای حالت، مودهای مختلط و ضمیمه ۱۴)',
    titleEn: 'Chopra Ch. 14: Nonclassically Damped Linear Systems, Complex Modes & Appendix 14',
    prerequisitesFa: [
      'تحلیل مودال کلاسیک و ماتریس میرایی ریلی/کاگی (فصول ۱۰، ۱۱، ۱۲ و ۱۳)',
      'مبانی اعداد مختلط، مزدوج مختلط و جبر ماتریسی',
    ],
    prerequisitesEn: [
      'Classical modal analysis and Rayleigh/Caughey damping (Ch. 10–13)',
      'Complex numbers, complex conjugates, and matrix algebra',
    ],
    learningObjectivesFa: [
      'بازفرمول‌بندی پاسخ سیستم‌های با میرایی کلاسیک (بخش A: بخش‌های 14.1 تا 14.4) به‌عنوان سکوی تعمیم به فضای حالت.',
      'تبدیل معادله مرتبه دوم $N$-بعدی به معادله فضای حالت مرتبه اول $2N \\times 2N$ ($\\mathbf{A}\\dot{\\mathbf{q}} + \\mathbf{B}\\mathbf{q} = \\mathbf{P}$) و استخراج مقادیر و بردارهای ویژه مختلط $\\lambda_n, \\boldsymbol{\\psi}_n$ (بخش 14.5).',
      'اثبات تعامد مودهای مختلط نسبت به $\\mathbf{A}$ و $\\mathbf{B}$ و تحلیل ارتعاش آزاد غیرایستا (موج رونده)، پاسخ ضربه واحد و تاریخچه زلزله با ضرایب مودال $D_n, V_n$ (بخش‌های 14.6 تا 14.9).',
      'شناخت سیستم‌های دارای مقادیر ویژه حقیقی (مودهای فوق‌میرا در میراگرهای ویسکوز سنگین)، تحلیل طیف پاسخ غیرکلاسیک (CCQC)، معیار صرف‌نظر از عناصر غیرقطری و اثبات‌های ضمیمه ۱۴ (بخش‌های 14.10 تا 14.12 و A14.1–A14.7).',
    ],
    learningObjectivesEn: [
      'Reformulate classically damped response (Part A: Sec. 14.1–14.4) for state-space generalization.',
      'Cast $N$-DOF second-order EOMs into $2N\\times 2N$ first-order state-space form $\\mathbf{A}\\dot{\\mathbf{q}} + \\mathbf{B}\\mathbf{q} = \\mathbf{P}$ to obtain complex eigenpairs $(\\lambda_n, \\boldsymbol{\\psi}_n)$ (Sec. 14.5).',
      'Use state-space orthogonality for non-stationary free vibration, unit impulse response, and earthquake RHA with modal coefficients $D_n, V_n$ (Sec. 14.6–14.9).',
      'Analyze real overdamped eigenvalues, nonclassical RSA (CCQC), off-diagonal damping coupling criteria, and Appendix 14 derivations (Sec. 14.10–14.12 & A14.1–A14.7).',
    ],
    introductionFa:
      'در سیستم‌های واقعی مانند ساختمان‌های دارای جداساز لرزه‌ای ($\\zeta_{\\text{iso}} \\approx 15\\%\\text{–}30\\%$ در کنار روسازه با $\\zeta \\approx 2\\%$), سازه‌های مجهز به میراگرهای ویسکوز متمرکز در چند طبقه، یا سیستم‌های اندرکنش خاک–سازه (SSI)، ماتریس میرایی $\\mathbf{c}$ دیگر شرط کاگی را برآورده نمی‌کند و ماتریس میرایی مودال $\\mathbf{C} = \\boldsymbol{\\Phi}^T \\mathbf{c} \\boldsymbol{\\Phi}$ غیرقطری می‌شود. فصل چهاردهم (صفحات ۶۱۷ تا ۶۵۵، همراه با ضمیمه ۱۴) روش دقیق «فضای حالت مختلط» (State-Space Complex Modal Analysis) را برای گسستن معادلات چنین سیستم‌هایی آموزش می‌دهد.',
    introductionEn:
      'Base-isolated buildings, structures with localized viscous dampers, and soil–structure interaction systems violate classical damping because $\\mathbf{C} = \\boldsymbol{\\Phi}^T \\mathbf{c} \\boldsymbol{\\Phi}$ is non-diagonal. Chapter 14 (pp. 617–655, including Appendix 14) develops exact $2N$-dimensional state-space complex modal analysis.',
    conceptualExplanationFa: [
      'بخش A (بخش‌های 14.1 تا 14.4 — بازفرمول‌بندی سیستم‌های با میرایی کلاسیک، ص 618–622): چوپرا ابتدا فرمول‌های ارتعاش آزاد، پاسخ ضربه واحد $h_n(t)$ و پاسخ زلزله سیستم‌های کلاسیک را به‌گونه‌ای بازنویسی می‌کند که هر مود هم یک مؤلفه متناسب با جابه‌جایی $D_n(t)$ و هم یک مؤلفه متناسب با سرعت $\\dot{D}_n(t)$ داشته باشد تا گذار به سیستم‌های غیرکلاسیک کاملاً شفاف شود.',
      'بخش 14.5 (معادله فضای حالت $2N\\times 2N$ و مقادیر ویژه مختلط — ص 622–623): چون مودهای واقعی $\\boldsymbol{\\phi}_n$ دیگر ماتریس $\\mathbf{c}$ را قطری نمی‌کنند، بردار حالت $2N$-بعدی $\\mathbf{q}(t) = [\\mathbf{u}(t);\\; \\dot{\\mathbf{u}}(t)]^T$ را تعریف کرده و با افزودن اتحاد $\\mathbf{m}\\dot{\\mathbf{u}} - \\mathbf{m}\\dot{\\mathbf{u}} = \\mathbf{0}$ به معادله حرکت، سامانه متقارن مرتبه اول $\\mathbf{A}\\dot{\\mathbf{q}} + \\mathbf{B}\\mathbf{q} = \\mathbf{P}(t)$ ساخته می‌شود. مسئله مقدار ویژه $(\\lambda_n \\mathbf{A} + \\mathbf{B})\\boldsymbol{\\psi}_n = \\mathbf{0}$ در حالت زیرمیرا $N$ جفت مقدار ویژه و بردار ویژه مزدوج مختلط $(\\lambda_n, \\bar{\\lambda}_n)$ و $(\\boldsymbol{\\psi}_n, \\bar{\\boldsymbol{\\psi}}_n)$ تولید می‌کند که هر کدام معادل یک فرکانس $\\omega_n = |\\lambda_n|$ و نسبت میرایی $\\zeta_n = -\\text{Re}(\\lambda_n)/|\\lambda_n|$ است.',
      'بخش 14.6 (تعامد مودهای مختلط در فضای حالت — ص 623–627): اگرچه مودهای مختلط نسبت به $\\mathbf{m}$ و $\\mathbf{k}$ به‌تنهایی متعامد نیستند، نسبت به ماتریس‌های متقارن فضای حالت $\\mathbf{A}$ و $\\mathbf{B}$ کاملاً متعامدند: $\\boldsymbol{\\psi}_r^T \\mathbf{A} \\boldsymbol{\\psi}_n = 0$ و $\\boldsymbol{\\psi}_r^T \\mathbf{B} \\boldsymbol{\\psi}_n = 0$ برای $\\lambda_r \\ne \\lambda_n$. این تعامد جادویی سامانه کوپل‌شده $2N\\times 2N$ را به $2N$ معادله دیفرانسیل مرتبه اول مستقل تبدیل می‌کند!',
      'بخش 14.7 (ارتعاش آزاد غیرکلاسیک و مودهای غیرایستا — ص 627–632): در میرایی کلاسیک، تمام طبقات در یک مود هم‌فاز هستند و هم‌زمان از صفر عبور می‌کنند (موج ایستا). اما در میرایی غیرکلاسیک، درایه‌های بردار ویژه $\\boldsymbol{\\varphi}_n$ مختلط‌اند و هر طبقه زاویه فاز متفاوتی دارد؛ بنابراین گره‌های سکون حرکت می‌کنند و ارتعاش آزاد به‌صورت «موج رونده» (Traveling Wave) با اختلاف فاز میان طبقات دیده می‌شود. جمع هر جفت مزدوج مختلط در نهایت پاسخ کاملاً حقیقی فیزیکی تولید می‌کند.',
      'بخش 14.8 و 14.9 (پاسخ ضربه واحد و تاریخچه پاسخ زلزله RHA — ص 632–638): با تبدیل جفت‌های مزدوج به فرم حقیقی، پاسخ هر کمیت مهندسی $r(t)$ در زلزله دقیقاً برابر جمع سهم $N$ مود به‌صورت $r(t) = \\sum_{n=1}^{N} [D_n\\, d_n(t) + V_n\\, \\dot{d}_n(t)]$ می‌شود! در اینجا $d_n(t)$ و $\\dot{d}_n(t)$ به ترتیب تغییرمکان و سرعت یک SDOF کلاسیک با پارامترهای $(\\omega_n, \\zeta_n)$ تحت $\\ddot{u}_g(t)$ هستند و $D_n, V_n$ ضرایب حقیقی استخراج‌شده از مودهای مختلط‌اند. وجود جمله سرعتی $V_n \\dot{d}_n(t)$ تفاوت بنیادین پاسخ غیرکلاسیک با کلاسیک است.',
      'بخش 14.10 (سیستم‌های دارای مقادیر ویژه حقیقی — ص 638–646): اگر میراگر ویسکوز بسیار سنگینی در یک طبقه یا تراز جداساز نصب شود، ممکن است یک یا چند جفت مقدار ویژه از حالت مزدوج مختلط به دو مقدار ویژه «حقیقی منفی» ($\\lambda_k < 0$) تبدیل شوند که متناظر با رفتار «فوق‌میرا» (Overdamped) بدون نوسان است؛ این بخش فرمول‌بندی دقیق شامل $2N_c$ مود مختلط به‌علاوه $N_r$ مود حقیقی را ارائه می‌دهد.',
      'بخش 14.11 و 14.12 (تحلیل طیف پاسخ غیرکلاسیک CCQC و جمع‌بندی — ص 646–648): برای برآورد بیشینه پاسخ مستقیم از طیف طرح بدون تحلیل تاریخچه زمانی، قاعده ترکیب «همبستگی مربعی کامل مختلط» (CCQC — سینها–ایگوسا) علاوه بر همبستگی جابه‌جایی–جابه‌جایی، ضرایب همبستگی جابه‌جایی–سرعت و سرعت–سرعت بین مودها را لحاظ می‌کند. در بخش 14.12 مشخص می‌شود که اگر فرکانس‌های طبیعی به اندازه کافی دور از هم باشند و میرایی غیرقطری کوچک باشد، صرف‌نظر از عناصر غیرقطری $\\mathbf{C}$ خطای ناچیزی دارد؛ اما در سازه‌های با مودهای نزدیک (نامتقارن پیچشی) یا میرایی موضعی شدید (میراگر/SSI)، تحلیل غیرکلاسیک ضروری است.',
      'ضمیمه ۱۴ (اثبات‌های کامل A14.1 تا A14.7 — ص 648–654): شامل هفت اثبات کلیدی: (A14.1) اثبات تعامد مودهای مختلط؛ (A14.2) گسستن معادلات در مختصات مختلط؛ (A14.3) استخراج فرم حقیقی ارتعاش آزاد؛ (A14.4) استخراج پاسخ ضربه واحد؛ (A14.5) اثبات فرمول پاسخ زلزله با ضرایب $D_n$ و $V_n$؛ (A14.6) حالت مقادیر ویژه حقیقی فوق‌میرا؛ و (A14.7) استخراج همبستگی‌های طیفی برای CCQC.',
    ],
    conceptualExplanationEn: [
      'Part A (Sec. 14.1–14.4, pp. 618–622): Reformulates classically damped free vibration, impulse, and earthquake responses into a form ready for state-space generalization.',
      'Sec. 14.5–14.6 (State-Space Eigenproblem & Orthogonality, pp. 622–627): Rewrites the $N$-DOF EOM into symmetric $2N\\times 2N$ form $\\mathbf{A}\\dot{\\mathbf{q}} + \\mathbf{B}\\mathbf{q} = \\mathbf{P}$, yielding complex conjugate eigenpairs $(\\lambda_n, \\boldsymbol{\\psi}_n)$ orthogonal with respect to $\\mathbf{A}$ and $\\mathbf{B}$.',
      'Sec. 14.7–14.9 (Free Vibration, Impulse & Earthquake RHA, pp. 627–638): Complex mode phase differences cause traveling-wave non-stationary free vibration; earthquake response combines modal SDOF displacement and velocity terms via $r(t) = \\sum [D_n d_n(t) + V_n \\dot{d}_n(t)]$.',
      'Sec. 14.10–14.12 & Appendix 14 (Overdamped Modes, CCQC & Derivations A14.1–A14.7, pp. 638–654): Handles real negative eigenvalues from heavy dampers, extends RSA to Complex CQC (CCQC), defines coupling error criteria, and provides complete proofs.',
    ],
    definitions: [
      {
        termFa: 'میرایی غیرکلاسیک (Nonclassical Damping)',
        termEn: 'Nonclassical Damping',
        defFa: 'حالتی که در آن ماتریس میرایی مودال $\\mathbf{C} = \\boldsymbol{\\Phi}^T \\mathbf{c} \\boldsymbol{\\Phi}$ عناصر غیرقطری غیرصفر دارد و مودهای واقعی نامیرا نمی‌توانند معادلات حرکت را از هم جدا کنند.',
        defEn: 'Damping for which $\\mathbf{C} = \\boldsymbol{\\Phi}^T \\mathbf{c} \\boldsymbol{\\Phi}$ is non-diagonal, coupling undamped natural modes.',
      },
      {
        termFa: 'فرمول‌بندی فضای حالت (State-Space Formulation)',
        termEn: 'State-Space Formulation',
        defFa: 'تبدیل $N$ معادله دیفرانسیل مرتبه دوم به $2N$ معادله مرتبه اول بر حسب بردار حالت $\\mathbf{q} = [\\mathbf{u};\\; \\dot{\\mathbf{u}}]^T$ برای حل دقیق سیستم‌های غیرکلاسیک.',
        defEn: 'Reduction of $N$ second-order equations into $2N$ first-order equations in state vector $\\mathbf{q} = [\\mathbf{u};\\; \\dot{\\mathbf{u}}]^T$.',
      },
      {
        termFa: 'مود مختلط و موج غیرایستا (Complex Mode)',
        termEn: 'Complex Mode & Non-Stationary Vibration',
        defFa: 'شکل مودی با درایه‌های مختلط که در آن طبقات مختلف سازه با اختلاف فاز ارتعاش می‌کنند و در یک لحظه مشترک به بیشینه یا صفر نمی‌رسند.',
        defEn: 'Mode shape with complex entries causing interstory phase lags so floors do not reach peak or zero simultaneously.',
      },
      {
        termFa: 'قاعده ترکیب CCQC (Complex CQC)',
        termEn: 'Complex Complete Quadratic Combination (CCQC)',
        defFa: 'تعمیم قاعده CQC به سیستم‌های غیرکلاسیک که همبستگی بین مؤلفه‌های جابه‌جایی و سرعت مودهای مختلط را در تحلیل طیف پاسخ لحاظ می‌کند.',
        defEn: 'Extension of CQC for nonclassically damped RSA accounting for displacement–velocity modal cross-correlations.',
      },
    ],
    formulas: [
      {
        nameFa: 'معادله فضای حالت متقارن $2N \\times 2N$ (فوس / چوپرا بخش 14.5)',
        nameEn: 'Symmetric $2N\\times 2N$ State-Space Equation (Sec. 14.5)',
        latex: '\\mathbf{A}\\dot{\\mathbf{q}} + \\mathbf{B}\\mathbf{q} = \\mathbf{P}(t),\\qquad \\mathbf{A} = \\begin{bmatrix} \\mathbf{c} & \\mathbf{m} \\\\ \\mathbf{m} & \\mathbf{0} \\end{bmatrix},\\quad \\mathbf{B} = \\begin{bmatrix} \\mathbf{k} & \\mathbf{0} \\\\ \\mathbf{0} & -\\mathbf{m} \\end{bmatrix},\\quad \\mathbf{q} = \\begin{Bmatrix} \\mathbf{u} \\\\ \\dot{\\mathbf{u}} \\end{Bmatrix}',
        symbolsFa: '$\\mathbf{A}, \\mathbf{B}$: ماتریس‌های متقارن $2N\\times 2N$ فضای حالت؛ $\\mathbf{q}(t)$: بردار حالت شامل جابه‌جایی و سرعت؛ $\\mathbf{P}(t) = [\\mathbf{p}(t);\\; \\mathbf{0}]^T$.',
        symbolsEn: '$\\mathbf{A}, \\mathbf{B}$: symmetric $2N\\times 2N$ state matrices; $\\mathbf{q}$: state vector; $\\mathbf{P} = [\\mathbf{p};\\; \\mathbf{0}]^T$.',
      },
      {
        nameFa: 'مسئله مقدار ویژه مختلط و استخراج $\\omega_n, \\zeta_n$',
        nameEn: 'Complex Eigenproblem & Equivalent $(\\omega_n, \\zeta_n)$',
        latex: '(\\lambda_n \\mathbf{A} + \\mathbf{B})\\boldsymbol{\\psi}_n = \\mathbf{0},\\qquad \\lambda_n = -\\zeta_n \\omega_n + i\\,\\omega_{Dn},\\qquad \\omega_n = |\\lambda_n|,\\quad \\zeta_n = -\\frac{\\operatorname{Re}(\\lambda_n)}{|\\lambda_n|}',
        symbolsFa: '$\\lambda_n$: مقدار ویژه مختلط؛ $\\boldsymbol{\\psi}_n = [\\boldsymbol{\\varphi}_n;\\; \\lambda_n\\boldsymbol{\\varphi}_n]^T$: بردار ویژه فضای حالت؛ $\\omega_{Dn} = \\omega_n\\sqrt{1-\\zeta_n^2}$.',
        symbolsEn: '$\\lambda_n$: complex eigenvalue; $\\boldsymbol{\\psi}_n$: state-space eigenvector; $\\omega_{Dn}$: damped modal frequency.',
      },
      {
        nameFa: 'تعامد مودهای مختلط (بخش 14.6 و ضمیمه A14.1)',
        nameEn: 'State-Space Modal Orthogonality (Sec. 14.6 & A14.1)',
        latex: '\\boldsymbol{\\psi}_r^T \\mathbf{A} \\boldsymbol{\\psi}_n = 0,\\qquad \\boldsymbol{\\psi}_r^T \\mathbf{B} \\boldsymbol{\\psi}_n = 0\\qquad (\\lambda_r \\ne \\lambda_n)',
        symbolsFa: 'توجه کنید که در ترانهاده $\\boldsymbol{\\psi}_r^T$ از ترانهاده معمولی (و نه ترانهاده مزدوج هرمیتی) استفاده می‌شود زیرا $\\mathbf{A}$ و $\\mathbf{B}$ حقیقی و متقارن‌اند.',
        symbolsEn: 'Uses standard transpose (not Hermitian conjugate transpose) because $\\mathbf{A}$ and $\\mathbf{B}$ are real symmetric.',
      },
      {
        nameFa: 'پاسخ تاریخچه زمانی زلزله غیرکلاسیک (بخش 14.9 و A14.5)',
        nameEn: 'Nonclassically Damped Earthquake RHA (Sec. 14.9 & A14.5)',
        latex: 'r(t) = \\sum_{n=1}^{N} \\left[ D_n\\, d_n(t) + V_n\\, \\dot{d}_n(t) \\right]',
        symbolsFa: '$d_n(t), \\dot{d}_n(t)$: تغییرمکان و سرعت نوسانگر SDOF معادل با $(\\omega_n, \\zeta_n)$ تحت $\\ddot{u}_g(t)$؛ $D_n, V_n$: ضرایب حقیقی به‌دست‌آمده از بخش حقیقی و موهومی $\\boldsymbol{\\varphi}_n$ و $\\lambda_n$.',
        symbolsEn: '$d_n(t), \\dot{d}_n(t)$: displacement & velocity of equivalent SDOF $(\\omega_n, \\zeta_n)$; $D_n, V_n$: real modal contribution coefficients.',
      },
    ],
    units: [
      { quantityFa: 'مقدار ویژه مختلط ($\\lambda_n$)', quantityEn: 'Complex Eigenvalue', siUnit: '1/s (rad/s)', noteFa: 'بخش حقیقی نرخ میرایی ($-\\zeta_n\\omega_n$) و بخش موهومی فرکانس میرا ($\\omega_{Dn}$) است', noteEn: 'Real part is decay rate $-\\zeta_n\\omega_n$; imaginary part is $\\omega_{Dn}$' },
      { quantityFa: 'میرایی مودال غیرقطری ($C_{nr}$)', quantityEn: 'Off-Diagonal Modal Damping', siUnit: 'kN·s/m', noteFa: 'در میرایی کلاسیک صفر است؛ در میراگر موضعی یا SSI غیرصفر و عامل کوپلینگ مودهاست', noteEn: 'Zero for classical damping; nonzero for localized dampers or SSI' },
    ],
    workedExample: {
      titleFa: 'تشخیص غیرکلاسیک‌بودن و محاسبه کوپلینگ مودال در قاب دوطبقه مجهز به میراگر ویسکوز در طبقه اول',
      titleEn: 'Modal Damping Coupling in the 2-Story Benchmark Frame with a First-Story Viscous Damper',
      givenFa: 'قاب دوطبقه معیار فصول ۹ تا ۱۳ ($m_1 = 100\\;\\text{t},\\; m_2 = 50\\;\\text{t},\\; k_1 = 20{,}000\\;\\text{kN/m},\\; k_2 = 10{,}000\\;\\text{kN/m}$) دارای فرکانس‌های $\\omega_1 = 10\\;\\text{rad/s}$ و $\\omega_2 = 20\\;\\text{rad/s}$، مودهای $\\boldsymbol{\\phi}_1 = [1,\\; 2]^T$ و $\\boldsymbol{\\phi}_2 = [1,\\; -1]^T$ و جرم‌های تعمیم‌یافته $M_1 = 300\\;\\text{t}$ و $M_2 = 150\\;\\text{t}$ است. اگر یک میراگر ویسکوز خطی به ضریب $c_{d1} = 600\\;\\text{kN}\\cdot\\text{s/m}$ صرفاً در طبقه اول نصب شود (میرایی ذاتی صفر)، ماتریس میرایی مودال $\\mathbf{C} = \\boldsymbol{\\Phi}^T \\mathbf{c} \\boldsymbol{\\Phi}$، نسبت‌های میرایی قطری و شدت کوپلینگ غیرکلاسیک را بررسی کنید.',
      givenEn: 'Our 2-story benchmark frame ($\\omega_1=10, \\omega_2=20\\;\\text{rad/s}$; $\\boldsymbol{\\phi}_1=[1,2]^T, \\boldsymbol{\\phi}_2=[1,-1]^T$; $M_1=300, M_2=150\\;\\text{t}$) has a viscous damper $c_{d1}=600\\;\\text{kN}\\cdot\\text{s/m}$ installed only in Story 1. Compute $\\mathbf{C} = \\boldsymbol{\\Phi}^T \\mathbf{c} \\boldsymbol{\\Phi}$, diagonal damping ratios, and coupling strength.',
      steps: [
        {
          fa: 'تشکیل ماتریس میرایی فیزیکی $\\mathbf{c}$ (فقط در DOF طبقه اول) و ضرب $\\mathbf{C} = \\boldsymbol{\\Phi}^T \\mathbf{c} \\boldsymbol{\\Phi}$:',
          en: 'Assemble physical damping matrix $\\mathbf{c}$ and transform to modal coordinates:',
          latex: '\\mathbf{c} = \\begin{bmatrix} 600 & 0 \\\\ 0 & 0 \\end{bmatrix},\\quad \\mathbf{C} = \\begin{bmatrix} 1 & 2 \\\\ 1 & -1 \\end{bmatrix}\\begin{bmatrix} 600 & 0 \\\\ 0 & 0 \\end{bmatrix}\\begin{bmatrix} 1 & 1 \\\\ 2 & -1 \\end{bmatrix} = \\begin{bmatrix} 600 & 600 \\\\ 600 & 600 \\end{bmatrix}\\;\\text{kN}\\cdot\\text{s/m}',
        },
        {
          fa: 'محاسبه نسبت‌های میرایی قطری $\\zeta_1, \\zeta_2$ در تقریب صرف‌نظر از عناصر غیرقطری:',
          en: 'Compute diagonal modal damping ratios if off-diagonal terms were neglected:',
          latex: '\\zeta_1 = \\frac{C_{11}}{2 M_1 \\omega_1} = \\frac{600}{2(300)(10)} = 0.10\\;(10\\%),\\qquad \\zeta_2 = \\frac{C_{22}}{2 M_2 \\omega_2} = \\frac{600}{2(150)(20)} = 0.10\\;(10\\%)',
        },
        {
          fa: 'ارزیابی شدت کوپلینگ غیرقطری نسبت به میرایی قطری و فاصله فرکانسی (معیار بخش 14.12):',
          en: 'Evaluate nonclassical coupling magnitude relative to diagonal damping and frequency spacing:',
          latex: '\\frac{C_{12}}{2\\sqrt{M_1 M_2 \\omega_1 \\omega_2}} = \\frac{600}{2\\sqrt{300\\times 150\\times 10\\times 20}} = \\frac{600}{6000} = 0.10,\\qquad \\frac{|C_{12}|}{\\sqrt{M_1 M_2}\\,|\\omega_2 - \\omega_1|} = \\frac{600}{2121.3} = 0.283',
        },
      ],
      answerFa: 'عناصر غیرقطری $C_{12} = C_{21} = 600\\;\\text{kN}\\cdot\\text{s/m}$ دقیقاً هم‌اندازه عناصر قطری‌اند! بنابراین سیستم قویاً غیرکلاسیک است و برای پاسخ دقیق (به‌ویژه در نیروهای میراگر و پاسخ مود دوم) باید از فضای حالت $4\\times 4$ فصل ۱۴ یا انتگرال‌گیری مستقیم فصل ۱۶ استفاده کرد.',
      answerEn: 'Off-diagonal coupling $C_{12}=600\\;\\text{kN}\\cdot\\text{s/m}$ equals the diagonal terms ($\\zeta_1=\\zeta_2=10\\%$); exact $4\\times 4$ state-space (Ch. 14) or direct integration (Ch. 16) is required.',
    },
    diagramType: 'seis_base_isolation',
    diagramCaptionFa: 'سیستم‌های با میرایی غیرکلاسیک (جداسازی پایه، میراگرهای موضعی و SSI) که در آن اختلاف میرایی زیرسازه‌ها موجب مودهای مختلط و اختلاف فاز طبقات می‌شود.',
    diagramCaptionEn: 'Nonclassically damped systems (base isolation, localized dampers, SSI) producing complex modes with interstory phase lag.',
    commonMistakesFa: [
      'استفاده از ترانهاده مزدوج ($\\boldsymbol{\\psi}_r^H$) به جای ترانهاده ساده ($\\boldsymbol{\\psi}_r^T$) در تعامد فضای حالت؛ به دلیل حقیقی و متقارن بودن $\\mathbf{A}$ و $\\mathbf{B}$، تعامد نسبت به ترانهاده معمولی برقرار است.',
      'صرف‌نظر کردن کورکورانه از عناصر غیرقطری ماتریس میرایی مودال $\\mathbf{C}$ در سازه‌های دارای جداساز پایه، میراگر ویسکوز سنگین یا ساختمان‌های با پلان نامتقارن دارای مودهای نزدیک.',
      'نادیده‌گرفتن جمله سرعتی $V_n \\dot{d}_n(t)$ در تحلیل پاسخ زلزله سیستم‌های غیرکلاسیک که می‌تواند در شتاب مطلق و نیروی میراگر خطای بزرگ ایجاد کند.',
    ],
    commonMistakesEn: [
      'Using Hermitian transpose instead of standard transpose $\\boldsymbol{\\psi}_r^T$ in state-space orthogonality.',
      'Blindly discarding off-diagonal $\\mathbf{C}$ terms in base-isolated, heavily damped, or closely spaced torsional systems.',
      'Omitting the velocity contribution $V_n \\dot{d}_n(t)$ when computing damper forces and floor accelerations.',
    ],
    practicalNotesFa: [
      'در طراحی ساختمان‌های مجهز به میراگر ویسکوز (ASCE 7 فصل ۱۸) یا جداسازی پایه (فصل ۱۷)، نرم‌افزارهای مهندسی از تحلیل «Fast Nonlinear Analysis (FNA)» یا انتگرال‌گیری مستقیم (فصل ۱۶) یا مودهای مختلط (فصل ۱۴) بهره می‌برند.',
    ],
    practicalNotesEn: [
      'For buildings with supplemental dampers or seismic isolation (ASCE 7 Ch. 17–18), engineers rely on complex modal analysis (Ch. 14) or direct integration/FNA (Ch. 16).',
    ],
    exercises: [
      {
        id: 'ch14_ex1',
        questionFa: 'یکی از مقادیر ویژه فضای حالت یک سازه مجهز به میراگر برابر $\\lambda_1 = -1.50 + 11.906\\,i\\;\\text{s}^{-1}$ به دست آمده است. فرکانس طبیعی معادل $\\omega_1$، نسبت میرایی مودال $\\zeta_1$ و دوره تناوب میرا $T_{D1}$ را محاسبه کنید.',
        questionEn: 'A state-space eigenvalue is $\\lambda_1 = -1.50 + 11.906\\,i\\;\\text{s}^{-1}$. Compute equivalent $\\omega_1$, $\\zeta_1$, and damped period $T_{D1}$.',
        solutionFa: 'داریم $\\omega_1 = |\\lambda_1| = \\sqrt{(-1.50)^2 + 11.906^2} = \\sqrt{2.25 + 141.75} = 12.00\\;\\text{rad/s}$؛ سپس $\\zeta_1 = -(-1.50)/12.00 = 0.125 = 12.5\\%$ و $T_{D1} = 2\\pi / 11.906 = 0.528\\;\\text{s}$.',
        solutionEn: '$\\omega_1 = \\sqrt{1.50^2 + 11.906^2} = 12.00\\;\\text{rad/s}$, $\\zeta_1 = 1.50/12.00 = 12.5\\%$, and $T_{D1} = 2\\pi/11.906 = 0.528\\;\\text{s}$.',
        solutionLatex: '\\omega_1 = 12.00\\;\\text{rad/s},\\quad \\zeta_1 = 12.5\\%,\\quad T_{D1} = 0.528\\;\\text{s}',
      },
    ],
    summaryFa:
      'فصل ۱۴ با تبدیل سامانه $N$-بعدی به فضای حالت $2N\\times 2N$، میرایی غیرکلاسیک را دقیقاً حل می‌کند: مقادیر و مودهای مختلط (موج رونده)، پاسخ زلزله $D_n d_n + V_n \\dot{d}_n$، مودهای فوق‌میرای حقیقی، CCQC و اثبات‌های ضمیمه ۱۴.',
    summaryEn:
      'Chapter 14 solves nonclassically damped systems exactly via $2N\\times 2N$ state space: complex eigenpairs, traveling-wave free vibration, $D_n d_n + V_n \\dot{d}_n$ earthquake response, real overdamped modes, CCQC, and Appendix 14 proofs.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 14 & Appendix 14, pp. 617–655. [منبع اصلی]',
    ],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: 'base_isolation_damping',
    academicExt: {
      lastReviewedDate: '2026-12-04',
      standardDisclaimerFa: DISCLAIMER_FA,
      standardDisclaimerEn: DISCLAIMER_EN,
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: 'part2_mdof',
        chapterNumber: 14,
        pages: '617–655',
        phaseStatus: 'full_content',
        targetContentPhase: 4,
      },
      tieredExercises: [
        {
          id: 'ch14_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'در یک سیستم با میرایی غیرکلاسیک که با میراگر ویسکوز سنگین کنترل شده است، بروز یک مقدار ویژه حقیقی منفی ($\\lambda_k < 0$) به چه معناست؟',
          questionEn: 'What does a negative real eigenvalue ($\\lambda_k < 0$) represent in a heavily damped state-space system?',
          optionsFa: [
            'ناپایداری دینامیکی و رشد نمایی پاسخ',
            'یک مود فوق‌میرا (Overdamped) که به‌صورت نمایی بدون نوسان میرا می‌شود',
            'خطای عددی در تشکیل ماتریس سختی',
          ],
          optionsEn: [
            'Dynamic instability with exponential growth',
            'An overdamped non-oscillatory mode decaying exponentially',
            'A numerical error in assembling the stiffness matrix',
          ],
          correctIndex: 1,
          solutionFa: 'مطابق بخش 14.10 چوپرا، وقتی میرایی یک مود از مقدار بحرانی فراتر رود، جفت مزدوج مختلط به دو مقدار ویژه حقیقی منفی تبدیل می‌شود که بیانگر میرایی نمایی بدون نوسان است.',
          solutionEn: 'Per Sec. 14.10, heavy damping exceeding critical splits a conjugate pair into two negative real eigenvalues representing pure exponential decay.',
        },
      ],
    },
  },

  // ============================================================================
  // CHAPTER 15 — Reduction of Degrees of Freedom
  // Covers Sec. 15.1–15.5, pp. 657–672
  // ============================================================================
  f7_ch15: {
    subtopicId: 'f7_ch15',
    facultyId: 'fac07',
    code: 'CE-725',
    titleFa: 'فصل ۱۵ چوپرا: کاهش درجات آزادی، روش ریلی–ریتز و بردارهای ریتز وابسته به بار (LDR)',
    titleEn: 'Chopra Ch. 15: Reduction of DOFs, Rayleigh–Ritz Method & Load-Dependent Ritz Vectors',
    prerequisitesFa: [
      'تراکم استاتیکی (فصل ۹)، روش ریلی (فصل ۸) و مسئله مقدار ویژه MDOF (فصل ۱۰)',
      'تصحیح استاتیکی و شتاب مودال (فصل ۱۲)',
    ],
    prerequisitesEn: [
      'Static condensation (Ch. 9), Rayleigh method (Ch. 8), and MDOF eigenproblem (Ch. 10)',
      'Static correction and mode acceleration (Ch. 12)',
    ],
    learningObjectivesFa: [
      'کاربرد قیود سینماتیکی $\\mathbf{u} = \\mathbf{T}\\mathbf{u}_r$ (دیافراگم صلب، ستون‌های محوری صلب) و تمرکز جرم در درجات آزادی منتخب (بخش‌های 15.1 و 15.2).',
      'تقلیل مسئله مقدار ویژه $N\\times N$ به یک مسئله کوچک $J\\times J$ با روش ریلی–ریتز ($\\tilde{\\mathbf{k}} = \\boldsymbol{\\Psi}^T \\mathbf{k} \\boldsymbol{\\Psi},\\; \\tilde{\\mathbf{m}} = \\boldsymbol{\\Psi}^T \\mathbf{m} \\boldsymbol{\\Psi}$) و درک خاصیت کران بالای فرکانس‌ها (بخش 15.3).',
      'اجرای الگوریتم بردارهای ریتز وابسته به بار (LDR — ویلسون، یوان و دیکنز) با متعامدسازی گرام–اشمیت وزندار نسبت به جرم (بخش 15.4).',
      'درک برتری عملی بردارهای LDR بر مودهای ویژه (Eigen Vectors) در تحلیل دینامیکی و چرایی توصیه آن‌ها در نرم‌افزارهای ETABS و SAP2000 (بخش 15.5).',
    ],
    learningObjectivesEn: [
      'Apply kinematic constraints $\\mathbf{u} = \\mathbf{T}\\mathbf{u}_r$ and mass lumping/condensation to shrink large structural models (Sec. 15.1–15.2).',
      'Reduce an $N\\times N$ eigenproblem to $J\\times J$ via the Rayleigh–Ritz method and understand its upper-bound theorem (Sec. 15.3).',
      'Generate Load-Dependent Ritz (LDR) vectors using mass-weighted Gram–Schmidt orthogonalization (Sec. 15.4).',
      'Explain why LDR vectors automatically include static correction and outperform eigenvectors in ETABS/SAP2000 (Sec. 15.5).',
    ],
    introductionFa:
      'مدل اجزای محدود یک برج ۵۰ طبقه یا سد بتنی ممکن است ده‌ها هزار درجه آزادی ($N > 50{,}000$) داشته باشد. حل تمام $N$ مود ویژه آن نه از نظر محاسباتی مقرون‌به‌صرفه است و نه از نظر فیزیکی لازم! فصل پانزدهم (صفحات ۶۵۷ تا ۶۷۲) چهار راهکار حرفه‌ای کاهش درجات آزادی — از قیود سینماتیکی و تراکم جرم تا روش ریلی–ریتز و الگوریتم درخشان «بردارهای ریتز وابسته به بار» (LDR) — را ارائه می‌دهد.',
    introductionEn:
      'Realistic finite-element models contain tens of thousands of DOFs, making full eigen-decomposition wasteful. Chapter 15 (pp. 657–672) presents kinematic constraints, mass lumping, the Rayleigh–Ritz method, and Load-Dependent Ritz (LDR) vectors.',
    conceptualExplanationFa: [
      'بخش 15.1 (قیود سینماتیکی — ص 658–659): اگر بر پایه رفتار فیزیکی سازه رابطه خطی $\\mathbf{u} = \\mathbf{T}\\mathbf{u}_r$ بین $N$ درجه آزادی کل و $N_r \\ll N$ درجه آزادی مستقل برقرار کنیم (مانند قید «دیافراگم صلب» در کف طبقات که صدها گره کف را به فقط ۳ درجه آزادی $(u_x, u_y, u_\\theta)$ کاهش می‌دهد، یا فرض صلبیت محوری ستون‌ها و تیرها)، ماتریس‌های تقلیل‌یافته برابر $\\mathbf{k}_r = \\mathbf{T}^T \\mathbf{k} \\mathbf{T}$ و $\\mathbf{m}_r = \\mathbf{T}^T \\mathbf{m} \\mathbf{T}$ می‌شوند.',
      'بخش 15.2 (تمرکز جرم در درجات آزادی منتخب — ص 659): مشابه تراکم استاتیکی فصل ۹، می‌توان جرم را تنها به درجات آزادی اصلی (مثلاً جابه‌جایی افقی طبقات) نسبت داد و تمام دوران‌ها و جابه‌جایی‌های عمودی کم‌اهمیت را متراکم کرد. محدودیت مهم: در ساختمان‌های بلند با تغییرشکل محوری ستون‌ها یا کف‌های طویل با نوسان عمودی، حذف جرم عمودی می‌تواند مودهای مهم را از بین ببرد.',
      'بخش 15.3 (روش ریلی–ریتز — ص 659–663): به جای استفاده از یک شکل فرضی (روش ریلی فصل ۸)، تغییرمکان را ترکیب خطی $J$ بردار پایه مستقل (بردارهای ریتز) در نظر می‌گیریم: $\\mathbf{u}(t) = \\boldsymbol{\\Psi}\\mathbf{z}(t)$ که $\\boldsymbol{\\Psi}$ ماتریس $N \\times J$ با $J \\ll N$ است. با جایگذاری در معادله حرکت و پیش‌ضرب در $\\boldsymbol{\\Psi}^T$، یک مسئله مقدار ویژه بسیار کوچک $J \\times J$ به شکل $\\tilde{\\mathbf{k}}\\boldsymbol{\\chi}_n = \\tilde{\\omega}_n^2 \\tilde{\\mathbf{m}}\\boldsymbol{\\chi}_n$ به دست می‌آید. طبق قضیه کران بالای ریلی–ریتز، فرکانس‌های تقریبی همواره از فرکانس‌های دقیق بزرگ‌تر یا مساوی‌اند ($\\tilde{\\omega}_n \\ge \\omega_n$) و با افزودن هر بردار ریتز جدید به‌طور یکنواخت به مقدار دقیق نزدیک‌تر می‌شوند.',
      'بخش 15.4 (انتخاب بردارهای ریتز و الگوریتم LDR — ص 663–668): دقت روش ریلی–ریتز به‌شدت به انتخاب بردارهای $\\boldsymbol{\\psi}_j$ وابسته است. الگوریتم بردارهای ریتز وابسته به بار (Load-Dependent Ritz Vectors — ویلسون، یوان و دیکنز) به‌جای حدس‌زدن دستی شکل‌ها، از خود الگوی فضایی بار $\\mathbf{s}$ (مثلاً $\\mathbf{s} = \\mathbf{m}\\boldsymbol{\\iota}$ برای زلزله) شروع می‌کند: بردار اول $\\boldsymbol{\\psi}_1$ پاسخ استاتیکی سازه به بار $\\mathbf{s}$ پس از نرمال‌سازی جرمی است ($\\mathbf{k}\\mathbf{u}_1 = \\mathbf{s}$). هر بردار بعدی از پاسخ استاتیکی به نیروی اینرسی بردار قبلی ($\\mathbf{k}\\bar{\\mathbf{u}}_j = \\mathbf{m}\\boldsymbol{\\psi}_{j-1}$) و متعامدسازی گرام–اشمیت نسبت به ماتریس جرم $\\mathbf{m}$ تولید می‌شود!',
      'بخش 15.5 (تحلیل دینامیکی با بردارهای ریتز و تصحیح استاتیکی خودکار — ص 668–671): چرا مهندسان حرفه‌ای در ETABS و SAP2000 تقریباً همیشه «Ritz Vectors» را به «Eigen Vectors» ترجیح می‌دهند؟ اول آنکه تمام مودهای محلی بی‌ربط به بار (مثل لرزش یک پله فرعی که توسط زلزله تحریک نمی‌شود) خودکار حذف می‌شوند. دوم و مهم‌تر: چون نخستین بردار ریتز دقیقاً پاسخ استاتیکی به الگوی بار $\\mathbf{s}$ است، فضای پوشیده‌شده توسط بردارهای LDR به‌طور خودکار «تصحیح استاتیکی» (فصل ۱۲) را در دل خود دارد! در نتیجه با تعداد بسیار کمتری بردار ریتز نسبت به مودهای ویژه، جرم مشارکتی بالای ۹۹٪ و نیروهای دقیق تکیه‌گاهی و اعضای موضعی حاصل می‌شود.',
    ],
    conceptualExplanationEn: [
      'Sec. 15.1–15.2 (Kinematic Constraints & Mass Lumping, pp. 658–659): Rigid-diaphragm or axial constraints $\\mathbf{u} = \\mathbf{T}\\mathbf{u}_r$ transform matrices via $\\mathbf{k}_r = \\mathbf{T}^T \\mathbf{k} \\mathbf{T}$ and $\\mathbf{m}_r = \\mathbf{T}^T \\mathbf{m} \\mathbf{T}$, complementing static condensation.',
      'Sec. 15.3 (Rayleigh–Ritz Method, pp. 659–663): Approximating $\\mathbf{u} = \\boldsymbol{\\Psi}\\mathbf{z}$ with $J \\ll N$ basis vectors shrinks the eigenproblem to $J\\times J$; all Ritz frequencies are upper bounds ($\\tilde{\\omega}_n \\ge \\omega_n$).',
      'Sec. 15.4–15.5 (Load-Dependent Ritz Vectors & Dynamic Analysis, pp. 663–671): Starting from static deflection under spatial load $\\mathbf{s}$ ($\\mathbf{k}\\mathbf{u}_1 = \\mathbf{s}$) and iterating $\\mathbf{k}\\bar{\\mathbf{u}}_j = \\mathbf{m}\\boldsymbol{\\psi}_{j-1}$ with $\\mathbf{m}$-orthogonalization automatically embeds static correction and skips unexcited local modes.',
    ],
    definitions: [
      {
        termFa: 'ماتریس تبدیل قید سینماتیکی ($\\mathbf{T}$)',
        termEn: 'Kinematic Constraint Transformation Matrix ($\\mathbf{T}$)',
        defFa: 'ماتریسی که $N$ درجه آزادی کل مدل را به $N_r$ درجه آزادی مستقل (مانند ۳ DOF دیافراگم صلب در هر طبقه) متصل می‌کند: $\\mathbf{u} = \\mathbf{T}\\mathbf{u}_r$.',
        defEn: 'Matrix relating full nodal DOFs $\\mathbf{u}$ to master independent DOFs $\\mathbf{u}_r$ via $\\mathbf{u} = \\mathbf{T}\\mathbf{u}_r$.',
      },
      {
        termFa: 'قضیه کران بالای ریلی–ریتز (Upper-Bound Theorem)',
        termEn: 'Rayleigh–Ritz Upper-Bound Property',
        defFa: 'قیدگذاری شکل تغییرمکان در زیرفضای $J$-بعدی $\\boldsymbol{\\Psi}$ سازه را به‌طور مصنوعی صلب‌تر می‌کند؛ لذا تمام فرکانس‌های تقریبی بزرگ‌تر یا مساوی فرکانس‌های دقیق‌اند ($\\tilde{\\omega}_n \\ge \\omega_n$).',
        defEn: 'Restricting displacements to subspace $\\boldsymbol{\\Psi}$ stiffens the model, guaranteeing $\\tilde{\\omega}_n \\ge \\omega_n$.',
      },
      {
        termFa: 'بردارهای ریتز وابسته به بار (LDR Vectors)',
        termEn: 'Load-Dependent Ritz (LDR) Vectors',
        defFa: 'مجموعه بردارهای پایه‌ای که مستقیماً از الگوی فضایی بار $\\mathbf{s}$ تولید شده و بدون نیاز به حل مودهای غیرمرتبط، تصحیح استاتیکی را خودکار در پاسخ دینامیکی وارد می‌کنند.',
        defEn: 'Basis vectors generated sequentially from spatial load vector $\\mathbf{s}$ via inverse iteration and mass orthogonalization.',
      },
    ],
    formulas: [
      {
        nameFa: 'مسئله مقدار ویژه تقلیل‌یافته ریلی–ریتز ($J \\times J$)',
        nameEn: 'Reduced $J\\times J$ Rayleigh–Ritz Eigenproblem (Sec. 15.3)',
        latex: '\\tilde{\\mathbf{k}} = \\boldsymbol{\\Psi}^T \\mathbf{k} \\boldsymbol{\\Psi},\\qquad \\tilde{\\mathbf{m}} = \\boldsymbol{\\Psi}^T \\mathbf{m} \\boldsymbol{\\Psi},\\qquad (\\tilde{\\mathbf{k}} - \\tilde{\\omega}_n^2 \\tilde{\\mathbf{m}})\\boldsymbol{\\chi}_n = \\mathbf{0},\\qquad \\tilde{\\boldsymbol{\\phi}}_n = \\boldsymbol{\\Psi}\\boldsymbol{\\chi}_n',
        symbolsFa: '$\\boldsymbol{\\Psi}$: ماتریس $N \\times J$ بردارهای ریتز؛ $\\tilde{\\omega}_n \\ge \\omega_n$: فرکانس تقریبی مود $n$؛ $\\tilde{\\boldsymbol{\\phi}}_n$: تقریب شکل مود $n$ در مختصات اصلی.',
        symbolsEn: '$\\boldsymbol{\\Psi}$: $N\\times J$ Ritz basis; $\\tilde{\\omega}_n \\ge \\omega_n$: Ritz frequency approximation; $\\tilde{\\boldsymbol{\\phi}}_n$: recovered mode shape.',
      },
      {
        nameFa: 'الگوریتم تولید بردارهای ریتز وابسته به بار (LDR — بخش 15.4)',
        nameEn: 'Load-Dependent Ritz (LDR) Vector Generation (Sec. 15.4)',
        latex: '\\mathbf{k}\\mathbf{u}_1 = \\mathbf{s},\\quad \\boldsymbol{\\psi}_1 = \\frac{\\mathbf{u}_1}{(\\mathbf{u}_1^T \\mathbf{m}\\mathbf{u}_1)^{1/2}};\\qquad \\mathbf{k}\\bar{\\mathbf{u}}_j = \\mathbf{m}\\boldsymbol{\\psi}_{j-1},\\quad \\mathbf{u}_j = \\bar{\\mathbf{u}}_j - \\sum_{i=1}^{j-1} (\\boldsymbol{\\psi}_i^T \\mathbf{m}\\bar{\\mathbf{u}}_j)\\boldsymbol{\\psi}_i',
        symbolsFa: '$\\mathbf{s}$: الگوی فضایی بار (در زلزله $\\mathbf{s} = \\mathbf{m}\\boldsymbol{\\iota}$)؛ در پایان هر گام $\\boldsymbol{\\psi}_j = \\mathbf{u}_j / (\\mathbf{u}_j^T \\mathbf{m}\\mathbf{u}_j)^{1/2}$ نرمال‌سازی جرمی می‌شود.',
        symbolsEn: '$\\mathbf{s}$: spatial load vector ($\\mathbf{m}\\boldsymbol{\\iota}$ for earthquake); each vector is mass-normalized after Gram–Schmidt orthogonalization.',
      },
    ],
    units: [
      { quantityFa: 'ابعاد تقلیل‌یافته ($J$)', quantityEn: 'Reduced Ritz Dimension $J$', siUnit: 'Dimensionless', noteFa: 'معمولاً $J \\ll N$ (مثلاً ۲۰ بردار ریتز برای مدلی با ۵۰٬۰۰۰ درجه آزادی)', noteEn: 'Typically $J \\ll N$ (e.g., 20 Ritz vectors for a 50,000-DOF model)' },
      { quantityFa: 'نسبت خطای کران بالا', quantityEn: 'Upper-Bound Frequency Error', siUnit: '%', noteFa: 'همواره $\\tilde{\\omega}_n \\ge \\omega_n$ و دقت مود اول بسیار بالاتر از مود $J$-ام است', noteEn: 'Always $\\tilde{\\omega}_n \\ge \\omega_n$; lowest modes converge fastest' },
    ],
    workedExample: {
      titleFa: 'تقلیل ساختمان برشی ۳ طبقه به ۲ درجه آزادی با روش ریلی–ریتز و مقایسه با فرکانس دقیق',
      titleEn: 'Rayleigh–Ritz Reduction of a 3-Story Shear Building to 2 DOFs vs. Exact Frequencies',
      givenFa: 'یک ساختمان برشی ۳ طبقه یکنواخت با $m_1 = m_2 = m_3 = 100\\;\\text{t}$ و $k_1 = k_2 = k_3 = 10{,}000\\;\\text{kN/m}$ ($k/m = 100\\;\\text{s}^{-2}$) دارای فرکانس‌های دقیق $\\omega_1 = 4.4504\\;\\text{rad/s}$ و $\\omega_2 = 12.4698\\;\\text{rad/s}$ است. با انتخاب دو بردار ریتز ساده $\\boldsymbol{\\psi}_1 = [1, 2, 3]^T$ و $\\boldsymbol{\\psi}_2 = [1, 1, -1]^T$، فرکانس‌های تقریبی $\\tilde{\\omega}_1$ و $\\tilde{\\omega}_2$ را حساب کرده و کران بالا بودن آن‌ها را بررسی کنید.',
      givenEn: 'A uniform 3-story shear building ($m=100\\;\\text{t}, k=10{,}000\\;\\text{kN/m}$, exact $\\omega_1=4.4504, \\omega_2=12.4698\\;\\text{rad/s}$) is reduced to 2 DOFs using $\\boldsymbol{\\psi}_1=[1,2,3]^T$ and $\\boldsymbol{\\psi}_2=[1,1,-1]^T$. Compute $\\tilde{\\omega}_1, \\tilde{\\omega}_2$.',
      steps: [
        {
          fa: 'تشکیل ماتریس‌های تقلیل‌یافته ۲×۲ جرم $\\tilde{\\mathbf{m}} = \\boldsymbol{\\Psi}^T \\mathbf{m} \\boldsymbol{\\Psi}$ و سختی $\\tilde{\\mathbf{k}} = \\boldsymbol{\\Psi}^T \\mathbf{k} \\boldsymbol{\\Psi}$:',
          en: 'Compute $2\\times 2$ reduced mass and stiffness matrices:',
          latex: '\\tilde{\\mathbf{m}} = m\\begin{bmatrix} 1^2+2^2+3^2 & 1+2-3 \\\\ 1+2-3 & 1^2+1^2+(-1)^2 \\end{bmatrix} = m\\begin{bmatrix} 14 & 0 \\\\ 0 & 3 \\end{bmatrix},\\qquad \\tilde{\\mathbf{k}} = k\\begin{bmatrix} 3 & -1 \\\\ -1 & 5 \\end{bmatrix}',
        },
        {
          fa: 'تشکیل معادله مشخصه $\\det(\\tilde{\\mathbf{k}} - \\tilde{\\omega}^2 \\tilde{\\mathbf{m}}) = 0$ با تعریف $\\mu = \\tilde{\\omega}^2 m / k = \\tilde{\\omega}^2 / 100$:',
          en: 'Form the reduced characteristic equation with $\\mu = \\tilde{\\omega}^2 / 100$:',
          latex: '(3 - 14\\mu)(5 - 3\\mu) - (-1)^2 = 42\\mu^2 - 79\\mu + 14 = 0 \\implies \\mu = \\frac{79 \\pm \\sqrt{3889}}{84} = \\frac{79 \\pm 62.362}{84}',
        },
        {
          fa: 'محاسبه دو فرکانس ریلی–ریتز و مقایسه با مقادیر دقیق:',
          en: 'Evaluate the two Ritz frequencies and compare with exact values:',
          latex: '\\mu_1 = 0.19807 \\implies \\tilde{\\omega}_1 = 10\\sqrt{0.19807} = 4.4505\\;\\text{rad/s}\\;(\\text{error }+0.003\\%);\\quad \\mu_2 = 1.6829 \\implies \\tilde{\\omega}_2 = 12.973\\;\\text{rad/s}\\;(\\text{error }+4.0\\%)',
        },
      ],
      answerFa: 'با تنها ۲ بردار ریتز، فرکانس اول با خطای حیرت‌انگیز $0.003\\%$ ($4.4505 > 4.4504$) و فرکانس دوم با خطای $4.0\\%$ ($12.973 > 12.470$) به دست آمد؛ هر دو دقیقاً کران بالای مقادیر دقیق‌اند.',
      answerEn: 'Two Ritz vectors capture $\\tilde{\\omega}_1=4.4505\\;\\text{rad/s}$ (+0.003% error) and $\\tilde{\\omega}_2=12.973\\;\\text{rad/s}$ (+4.0% error), both strictly upper bounds.',
    },
    diagramType: 'seis_mdof_modes',
    diagramCaptionFa: 'تقلیل مدل چندطبقه با بردارهای ریتز وابسته به بار (LDR) و مقایسه همگرایی سریع‌تر آن‌ها نسبت به بردارهای ویژه در بارگذاری لرزه‌ای.',
    diagramCaptionEn: 'DOF reduction via Load-Dependent Ritz (LDR) vectors showing faster convergence than eigenvectors for seismic loading.',
    commonMistakesFa: [
      'اعتماد به فرکانس آخر ($J$-ام) در روش ریلی–ریتز؛ در عمل برای دقت مناسب در $M$ مود اول معمولاً حدود $J \\approx 2M$ بردار ریتز تولید می‌شود.',
      'اعمال قید «دیافراگم صلب» در ساختمان‌های با پلان بسیار کشیده، بازشوهای بزرگ یا سقف‌های انعطاف‌پذیر چوبی/عرشه فولادی سبک، که خطای فیزیکی شدید ایجاد می‌کند.',
      'فراموش کردن متعامدسازی دوباره (Re-orthogonalization) در الگوریتم LDR برای مدل‌های بزرگ که باعث از دست رفتن استقلال خطی بردارهای بالاتر می‌شود.',
    ],
    commonMistakesEn: [
      'Trusting the highest Ritz frequency ($J$-th mode); keep $J \\approx 2M$ vectors for accurate first $M$ modes.',
      'Imposing rigid-diaphragm constraints on long, slender, or heavily perforated flexible slabs.',
      'Skipping Gram–Schmidt re-orthogonalization in large LDR runs, losing numerical linear independence.',
    ],
    practicalNotesFa: [
      'در ETABS هنگام تعریف Modal Case با گزینه «Ritz Vectors»، حتماً هر سه شتاب پایه (`Accel UX`, `Accel UY`, `Accel UZ` در صورت نیاز) و بارهای دینامیکی موضعی را به‌عنوان Starting Load Vectors اضافه کنید.',
    ],
    practicalNotesEn: [
      'In ETABS/SAP2000 Ritz modal cases, always include all active ground acceleration directions (`UX`, `UY`, and `UZ` if needed) as starting load vectors.',
    ],
    exercises: [
      {
        id: 'ch15_ex1',
        questionFa: 'برای همان ساختمان برشی ۳ طبقه یکنواخت ($m_i=m,\\; k_i=k$)، نخستین بردار ریتز وابسته به بار (LDR) تحت بار یکنواخت زلزله $\\mathbf{s} = m[1,1,1]^T$ را محاسبه و نسبت به $\\mathbf{m}$ نرمال کنید.',
        questionEn: 'Compute the first mass-normalized Load-Dependent Ritz (LDR) vector for the uniform 3-story shear building under $\\mathbf{s} = m[1,1,1]^T$.',
        solutionFa: 'از حل استاتیکی $\\mathbf{k}\\mathbf{u}_1 = m[1,1,1]^T$، برش طبقات ۳، ۲ و ۱ برابر $m, 2m, 3m$ است؛ پس $\\mathbf{u}_1 = (m/k)[3, 5, 6]^T$. از آنجا که $3^2+5^2+6^2 = 70$، بردار نرمال‌شده برابر $\\boldsymbol{\\psi}_1 = \\frac{1}{\\sqrt{70m}}[3, 5, 6]^T$ می‌شود (نسبت ریلی آن $\\tilde{\\omega}_1 = 4.472\\;\\text{rad/s}$ با فقط $0.49\\%$ خطاست!).',
        solutionEn: 'Static deflection gives $\\mathbf{u}_1 = (m/k)[3,5,6]^T$; mass-normalizing ($3^2+5^2+6^2=70$) yields $\\boldsymbol{\\psi}_1 = [3,5,6]^T/\\sqrt{70m}$ (giving $\\tilde{\\omega}_1=4.472\\;\\text{rad/s}$, 0.49% error!).',
        solutionLatex: '\\boldsymbol{\\psi}_1 = \\frac{1}{\\sqrt{70\\,m}}\\begin{Bmatrix} 3 \\\\ 5 \\\\ 6 \\end{Bmatrix} = \\frac{1}{\\sqrt{m}}\\begin{Bmatrix} 0.3586 \\\\ 0.5976 \\\\ 0.7171 \\end{Bmatrix}',
      },
    ],
    summaryFa:
      'فصل ۱۵ هزینه محاسباتی مدل‌های بزرگ را با قیود سینماتیکی، تراکم جرم، روش کران‌بالای ریلی–ریتز و الگوریتم بردارهای LDR (دارای تصحیح استاتیکی خودکار) به‌شدت کاهش می‌دهد.',
    summaryEn:
      'Chapter 15 cuts large-model cost through kinematic constraints, mass lumping, upper-bound Rayleigh–Ritz reduction, and Load-Dependent Ritz (LDR) vectors with built-in static correction.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 15, pp. 657–672. [منبع اصلی]',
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
        partId: 'part2_mdof',
        chapterNumber: 15,
        pages: '657–672',
        phaseStatus: 'full_content',
        targetContentPhase: 4,
      },
      tieredExercises: [
        {
          id: 'ch15_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'مزیت اصلی بردارهای ریتز وابسته به بار (LDR) نسبت به بردارهای ویژه طبیعی (Eigen Vectors) در تحلیل دینامیکی چیست؟',
          questionEn: 'What is the primary advantage of Load-Dependent Ritz (LDR) vectors over natural eigenvectors in dynamic analysis?',
          optionsFa: [
            'تولید فرکانس‌هایی که همیشه کوچک‌تر از فرکانس دقیق‌اند',
            'حذف خودکار مودهای غیرمرتبط با بار و گنجاندن خودکار تصحیح استاتیکی در پایه مودال',
            'عدم نیاز به تشکیل ماتریس سختی $\\mathbf{k}$ در نرم‌افزار',
          ],
          optionsEn: [
            'They always underestimate exact natural frequencies',
            'They skip unexcited modes and automatically embed static correction for the applied load pattern',
            'They eliminate the need to assemble the stiffness matrix $\\mathbf{k}$',
          ],
          correctIndex: 1,
          solutionFa: 'زیرا نخستین بردار LDR پاسخ استاتیکی به الگوی بار $\\mathbf{s}$ است و بقیه بردارها از پاسخ به نیروهای اینرسی ناشی از همان بار ساخته می‌شوند.',
          solutionEn: 'Because the first LDR vector is the exact static deflection under $\\mathbf{s}$, static correction is inherently spanned.',
        },
      ],
    },
  },

  // ============================================================================
  // CHAPTER 16 — Numerical Evaluation of Dynamic Response (MDOF)
  // Covers Sec. 16.1–16.3, pp. 673–696
  // ============================================================================
  f7_ch16: {
    subtopicId: 'f7_ch16',
    facultyId: 'fac07',
    code: 'CE-726',
    titleFa: 'فصل ۱۶ چوپرا: انتگرال‌گیری عددی گام‌زمانی در MDOF (تفاضل مرکزی، نیومارک–نیوتن رافسون و پوش‌آور)',
    titleEn: 'Chopra Ch. 16: Numerical Evaluation of MDOF Dynamic Response, Newmark–NR & Pushover',
    prerequisitesFa: [
      'روش‌های گام‌زمانی SDOF (تفاضل مرکزی، نیومارک و نیوتن–رافسون از فصل ۵)',
      'معادلات حرکت غیرخطی MDOF (فصل ۹) و تحلیل غیرخطی سازه (`f2_nonlinear_analysis`)',
    ],
    prerequisitesEn: [
      'SDOF time-stepping methods (Central Difference, Newmark, Newton–Raphson — Ch. 5)',
      'Nonlinear MDOF EOMs (Ch. 9) and nonlinear structural analysis (`f2_nonlinear_analysis`)',
    ],
    learningObjectivesFa: [
      'تبیین ضرورت روش‌های انتگرال‌گیری مستقیم گام‌زمانی در سیستم‌های MDOF غیرکلاسیک و غیرخطی و کنترل پایداری بر مبنای کوتاه‌ترین دوره تناوب $T_N$ (بخش 16.1).',
      'اجرای الگوریتم ماتریسی تفاضل مرکزی (صریح) و نیومارک (ضمنی: $\\hat{\\mathbf{k}}\\Delta\\mathbf{u} = \\Delta\\hat{\\mathbf{p}}$) برای سیستم‌های خطی با میرایی غیرکلاسیک (بخش 16.2).',
      'فرمول‌بندی یکپارچه ویرایش چهارم برای سیستم‌های MDOF غیرخطی: تفاضل مرکزی، نیومارک با تکرار ماتریسی نیوتن–رافسون (و نیوتن–رافسون اصلاح‌شده) و تحلیل استاتیکی غیرخطی پوش‌آور (بخش 16.3).',
    ],
    learningObjectivesEn: [
      'Explain why direct time-stepping is essential for nonlinear/nonclassical MDOF systems and how stability depends on the shortest period $T_N$ (Sec. 16.1).',
      'Implement matrix Central Difference and Newmark ($\\hat{\\mathbf{k}}\\Delta\\mathbf{u} = \\Delta\\hat{\\mathbf{p}}$) for linear nonclassically damped systems (Sec. 16.2).',
      'Apply the 4th-edition unified nonlinear MDOF algorithms: Central Difference, Newmark with matrix Newton–Raphson, and Nonlinear Static Pushover analysis (Sec. 16.3).',
    ],
    introductionFa:
      'وقتی سازه چنددرجه آزادی وارد ناحیه غیرالاستیک می‌شود (تشکیل مفاصل پلاستیک، کمانش مهاربند یا باز و بسته شدن درزها)، اصل برهم‌نهی و تحلیل مودال کلاسیک دیگر صادق نیست! در فصل شانزدهم (صفحات ۶۷۳ تا ۶۹۶)، روش‌های عددی فصل ۵ به فرم ماتریسی برای سیستم‌های MDOF خطی (غیرکلاسیک) و غیرخطی تعمیم داده می‌شوند و در ویرایش چهارم، الگوریتم تحلیل «پوش‌آور» (Nonlinear Static Pushover) نیز به‌عنوان حالت خاص بدون اینرسی ($\\mathbf{m}=\\mathbf{c}=\\mathbf{0}$) در همان چارچوب نیوتن–رافسون ارائه می‌گردد.',
    introductionEn:
      'Once an MDOF structure yields, modal superposition fails. Chapter 16 (pp. 673–696) extends Chapter 5 time-stepping algorithms into matrix form for nonclassically damped linear and nonlinear MDOF systems, unifying Newmark–Newton–Raphson dynamic history analysis with Nonlinear Static Pushover.',
    conceptualExplanationFa: [
      'بخش 16.1 (روش‌های گام‌زمانی در MDOF و چالش کوتاه‌ترین دوره تناوب $T_N$ — ص 673–675): در سیستم $N$-درجه آزادی، معادله پایداری روش‌های مشروط‌پایدار (مانند تفاضل مرکزی با $\\Delta t \\le T_N/\\pi$ و شتاب خطی نیومارک با $\\Delta t \\le 0.551\\,T_N$) توسط **کوتاه‌ترین دوره تناوب** $T_N$ (بالاترین فرکانس $\\omega_N$) کنترل می‌شود! چون در مدل‌های واقعی سازه $T_N$ ممکن است بسیار کوچک باشد (مثلاً $10^{-4}\\;\\text{s}$ ناشی از سختی محوری ستون‌ها)، استفاده از روش‌های صریح در مهندسی زلزله سازه‌های ساختمانی بسیار پرهزینه است و روش‌های **بدون شرط پایدار** (Unconditionally Stable) مانند نیومارک شتاب متوسط ($\\gamma=1/2, \\beta=1/4$) یا HHT-$\\alpha$ اولویت اصلی دارند.',
      'بخش 16.2 (سیستم‌های خطی با میرایی غیرکلاسیک — ص 675–681): در تفاضل مرکزی (صریح)، اگر $\\mathbf{m}$ و $\\mathbf{c}$ قطری باشند نیازی به حل دستگاه معادلات خطی نیست اما محدودیت $\\Delta t \\le T_N/\\pi$ سختگیرانه است. در روش نیومارک ماتریسی (ضمنی)، ماتریس سختی مؤثر ثابت $\\hat{\\mathbf{k}} = \\mathbf{k} + \\frac{\\gamma}{\\beta\\Delta t}\\mathbf{c} + \\frac{1}{\\beta\\Delta t^2}\\mathbf{m}$ تنها **یک بار** در شروع تحلیل تجزیه (مثلثی LU/Cholesky) می‌شود و در هر گام زمانی تنها یک حل سریع روبه‌جلو/عقب برای $\\hat{\\mathbf{k}}\\Delta\\mathbf{u}_i = \\Delta\\hat{\\mathbf{p}}_i$ انجام می‌گردد. این روش جایگزین عددی بسیار کارآمدی برای فضای حالت فصل ۱۴ است.',
      'بخش 16.3 (سیستم‌های MDOF غیرخطی: تفاضل مرکزی، نیومارک–نیوتن رافسون و پوش‌آور — ص 681–694): در رفتار غیرالاستیک، بردار نیروی بازگرداننده $\\mathbf{f}_S(\\mathbf{u})$ غیرخطی و وابسته به تاریخچه است. در هر گام زمانی $i \\to i+1$ از روش ضمنی نیومارک، بردار نیروی نامتعادل (Residual) برابر $\\hat{\\mathbf{R}}^{(j)} = \\Delta\\hat{\\mathbf{p}}_i - \\Delta\\hat{\\mathbf{f}}_S^{(j)}$ محاسبه شده و با استفاده از ماتریس سختی مماسی مؤثر $\\hat{\\mathbf{k}}_T^{(j)} = \\mathbf{k}_T^{(j)} + \\frac{\\gamma}{\\beta\\Delta t}\\mathbf{c} + \\frac{1}{\\beta\\Delta t^2}\\mathbf{m}$، اصلاح تکراری $\\delta\\mathbf{u}^{(j)} = (\\hat{\\mathbf{k}}_T^{(j)})^{-1}\\hat{\\mathbf{R}}^{(j)}$ تا همگرایی ($\\|\\hat{\\mathbf{R}}\\| \\le \\epsilon_R$ و انرژی کار نامتعادل) ادامه می‌یابد. در ویرایش چهارم چوپرا نشان داده شده که با قرار دادن $\\mathbf{m}=\\mathbf{0}$ و $\\mathbf{c}=\\mathbf{0}$ در همین الگوریتم، **تحلیل استاتیکی غیرخطی (Pushover Analysis)** با کنترل نیرو یا کنترل جابه‌جایی بام به‌دست می‌آید (پیش‌نیاز مستقیم فصل ۲۰ و ۲۳).',
    ],
    conceptualExplanationEn: [
      'Sec. 16.1 (MDOF Time-Stepping & Shortest-Period Stability, pp. 673–675): Conditionally stable methods are governed by the shortest period $T_N$ ($\\Delta t \\le T_N/\\pi$ for Central Difference), making unconditionally stable Newmark Average Acceleration ($\\gamma=1/2, \\beta=1/4$) the standard for seismic frame analysis.',
      'Sec. 16.2 (Linear Nonclassically Damped Systems, pp. 675–681): Matrix Newmark factorizes constant $\\hat{\\mathbf{k}}$ once and back-substitutes $\\hat{\\mathbf{k}}\\Delta\\mathbf{u}_i = \\Delta\\hat{\\mathbf{p}}_i$ each step, providing a practical numerical alternative to Chapter 14.',
      'Sec. 16.3 (Nonlinear MDOF Systems & Pushover, pp. 681–694): Combines incremental Newmark with matrix Newton–Raphson iterations using tangent stiffness $\\mathbf{k}_T$ to eliminate residual unbalanced forces; setting $\\mathbf{m}=\\mathbf{c}=\\mathbf{0}$ yields Nonlinear Static Pushover analysis.',
    ],
    definitions: [
      {
        termFa: 'ماتریس سختی مؤثر نیومارک ($\\hat{\\mathbf{k}}$)',
        termEn: 'Newmark Effective Stiffness Matrix ($\\hat{\\mathbf{k}}$)',
        defFa: 'ترکیب ماتریس‌های سختی، میرایی و جرم در گام $\\Delta t$ به شکل $\\hat{\\mathbf{k}} = \\mathbf{k} + a_1\\mathbf{c} + a_0\\mathbf{m}$ که حل ضمنی دینامیکی را به یک مسئله شبه‌استاتیکی تبدیل می‌کند.',
        defEn: 'Combined dynamic stiffness $\\hat{\\mathbf{k}} = \\mathbf{k} + \\frac{\\gamma}{\\beta\\Delta t}\\mathbf{c} + \\frac{1}{\\beta\\Delta t^2}\\mathbf{m}$ solved at each time step.',
      },
      {
        termFa: 'بردار نیروی نامتعادل / باقیمانده ($\\hat{\\mathbf{R}}$)',
        termEn: 'Unbalanced (Residual) Force Vector ($\\hat{\\mathbf{R}}$)',
        defFa: 'تفاوت میان نیروی دینامیکی اعمالی و نیروی واقعی مقاوم سازه در پایان هر تکرار غیرخطی؛ الگوریتم نیوتن–رافسون تا صفرشدن نسبی آن تکرار می‌شود.',
        defEn: 'Force disequilibrium between applied dynamic demand and internal nonlinear resisting forces eliminated via Newton–Raphson iterations.',
      },
      {
        termFa: 'نیوتن–رافسون اصلاح‌شده (Modified Newton–Raphson)',
        termEn: 'Modified Newton–Raphson Method',
        defFa: 'نسخه‌ای که در آن ماتریس سختی مماسی $\\mathbf{k}_T$ فقط در ابتدای هر گام (نه در هر تکرار) به‌روز و تجزیه می‌شود تا هزینه تجزیه ماتریس کاهش یابد، به بهای تکرارهای بیشتر.',
        defEn: 'Variant keeping $\\mathbf{k}_T$ fixed during iterations within a step to save matrix factorizations at the cost of linear rather than quadratic convergence.',
      },
    ],
    formulas: [
      {
        nameFa: 'ماتریس سختی مؤثر و افزایش بار مؤثر در نیومارک ماتریسی (بخش 16.2)',
        nameEn: 'Matrix Newmark Effective Stiffness & Incremental Load (Sec. 16.2)',
        latex: '\\hat{\\mathbf{k}} = \\mathbf{k} + \\frac{\\gamma}{\\beta\\Delta t}\\mathbf{c} + \\frac{1}{\\beta\\Delta t^2}\\mathbf{m},\\qquad \\Delta\\hat{\\mathbf{p}}_i = \\Delta\\mathbf{p}_i + \\left(\\frac{1}{\\beta\\Delta t}\\mathbf{m} + \\frac{\\gamma}{\\beta}\\mathbf{c}\\right)\\dot{\\mathbf{u}}_i + \\left[\\frac{1}{2\\beta}\\mathbf{m} + \\Delta t\\left(\\frac{\\gamma}{2\\beta} - 1\\right)\\mathbf{c}\\right]\\ddot{\\mathbf{u}}_i',
        symbolsFa: 'برای شتاب متوسط (پایدار بی‌قیدوشرط): $\\gamma = 1/2,\\; \\beta = 1/4 \\implies \\hat{\\mathbf{k}} = \\mathbf{k} + \\frac{2}{\\Delta t}\\mathbf{c} + \\frac{4}{\\Delta t^2}\\mathbf{m}$.',
        symbolsEn: 'For Average Acceleration (unconditionally stable): $\\gamma = 1/2, \\beta = 1/4$.',
      },
      {
        nameFa: 'حلقه تکرار نیوتن–رافسون ماتریسی در گام غیرخطی (بخش 16.3)',
        nameEn: 'Matrix Newton–Raphson Iteration for Nonlinear MDOF (Sec. 16.3)',
        latex: '\\hat{\\mathbf{k}}_T^{(j)} = \\mathbf{k}_T^{(j)} + \\frac{\\gamma}{\\beta\\Delta t}\\mathbf{c} + \\frac{1}{\\beta\\Delta t^2}\\mathbf{m},\\qquad \\hat{\\mathbf{k}}_T^{(j)}\\,\\delta\\mathbf{u}^{(j)} = \\hat{\\mathbf{R}}^{(j)},\\qquad \\mathbf{u}_{i+1}^{(j+1)} = \\mathbf{u}_{i+1}^{(j)} + \\delta\\mathbf{u}^{(j)}',
        symbolsFa: '$\\mathbf{k}_T^{(j)}$: ماتریس سختی مماسی سازه در تکرار $j$؛ $\\hat{\\mathbf{R}}^{(j)}$: بردار نیروی نامتعادل. با $\\mathbf{m}=\\mathbf{c}=\\mathbf{0}$ دقیقاً الگوریتم پوش‌آور استاتیکی حاصل می‌شود.',
        symbolsEn: '$\\mathbf{k}_T^{(j)}$: tangent stiffness matrix; $\\hat{\\mathbf{R}}^{(j)}$: residual force vector; setting $\\mathbf{m}=\\mathbf{c}=\\mathbf{0}$ yields Pushover.',
      },
      {
        nameFa: 'حد پایداری روش‌های صریح و شتاب خطی در MDOF',
        nameEn: 'MDOF Stability Limits Governed by Shortest Period $T_N$',
        latex: '\\Delta t_{\\text{cr, CD}} = \\frac{T_N}{\\pi} = \\frac{2}{\\omega_N},\\qquad \\Delta t_{\\text{cr, LA}} = 0.551\\,T_N',
        symbolsFa: '$T_N = 2\\pi / \\omega_N$: کوتاه‌ترین دوره تناوب طبیعی (بالاترین فرکانس) کل مدل MDOF.',
        symbolsEn: '$T_N = 2\\pi / \\omega_N$: shortest natural period (highest frequency) of the MDOF model.',
      },
    ],
    units: [
      { quantityFa: 'گام زمانی ($\\Delta t$)', quantityEn: 'Integration Time Step $\\Delta t$', siUnit: 's', noteFa: 'در NRHA معمولاً $\\Delta t \\le 0.005\\text{–}0.01\\;\\text{s}$ برای دقت شکل موج و ثبت دقیق لحظه تسلیم', noteEn: 'Typically $0.005\\text{–}0.01\\;\\text{s}$ in NRHA for waveform accuracy and yield-event capture' },
      { quantityFa: 'نرم نیروی نامتعادل ($\\|\\hat{\\mathbf{R}}\\|$)', quantityEn: 'Residual Force Norm', siUnit: 'kN', noteFa: 'معیار همگرایی تکرار نیوتن–رافسون (معمولاً $< 10^{-4}$ تا $10^{-6}$ بار مرجع)', noteEn: 'Newton–Raphson convergence tolerance (typically $10^{-4}$–$10^{-6}$ relative)' },
    ],
    workedExample: {
      titleFa: 'کنترل پایداری تفاضل مرکزی و اجرای نخستین گام نیومارک شتاب متوسط ماتریسی روی قاب ۲ طبقه',
      titleEn: 'Central Difference Stability Limit & First Matrix Newmark Step on the 2-Story Benchmark Frame',
      givenFa: 'برای قاب ۲ طبقه معیار ($m_1 = 100\\;\\text{t},\\; m_2 = 50\\;\\text{t},\\; k_1 = 20{,}000\\;\\text{kN/m},\\; k_2 = 10{,}000\\;\\text{kN/m},\\; \\mathbf{c}=\\mathbf{0}$) که فرکانس‌های آن $\\omega_1 = 10\\;\\text{rad/s}$ و $\\omega_2 = 20\\;\\text{rad/s}$ است: (الف) حد پایداری تفاضل مرکزی را بیابید؛ (ب) با روش نیومارک شتاب متوسط ($\\gamma=1/2, \\beta=1/4$) و گام $\\Delta t = 0.05\\;\\text{s}$، تغییرمکان گام اول را تحت بار پله‌ای ناگهانی $\\Delta\\mathbf{p} = [100,\\; 100]^T\\;\\text{kN}$ از حالت سکون محاسبه کنید.',
      givenEn: 'For the undamped 2-story benchmark frame ($\\omega_1=10, \\omega_2=20\\;\\text{rad/s}$): (a) find the Central Difference stability limit; (b) compute the first-step displacement using Newmark Average Acceleration ($\\Delta t = 0.05\\;\\text{s}$) from rest under step load $\\Delta\\mathbf{p}=[100,100]^T\\;\\text{kN}$.',
      steps: [
        {
          fa: 'الف) کوتاه‌ترین دوره تناوب برابر $T_2 = 2\\pi / 20 = 0.3142\\;\\text{s}$ است؛ لذا حد پایداری تفاضل مرکزی:',
          en: '(a) Shortest period $T_2 = 2\\pi/20 = 0.3142\\;\\text{s}$ gives Central Difference stability limit:',
          latex: '\\Delta t_{\\text{cr, CD}} = \\frac{T_2}{\\pi} = \\frac{2}{\\omega_2} = \\frac{2}{20} = 0.100\\;\\text{s}',
        },
        {
          fa: 'ب) تشکیل ماتریس سختی مؤثر نیومارک ($4/\\Delta t^2 = 4/0.0025 = 1600\\;\\text{s}^{-2}$):',
          en: '(b) Assemble Newmark effective stiffness matrix ($4/\\Delta t^2 = 1600\\;\\text{s}^{-2}$):',
          latex: '\\hat{\\mathbf{k}} = \\begin{bmatrix} 30{,}000 & -10{,}000 \\\\ -10{,}000 & 10{,}000 \\end{bmatrix} + 1600\\begin{bmatrix} 100 & 0 \\\\ 0 & 50 \\end{bmatrix} = \\begin{bmatrix} 190{,}000 & -10{,}000 \\\\ -10{,}000 & 90{,}000 \\end{bmatrix}\\;\\text{kN/m}',
        },
        {
          fa: 'از حالت سکون $\\Delta\\hat{\\mathbf{p}}_0 = \\Delta\\mathbf{p}_0 = [100,\\; 100]^T\\;\\text{kN}$ است. حل دستگاه $\\hat{\\mathbf{k}}\\Delta\\mathbf{u}_0 = \\Delta\\hat{\\mathbf{p}}_0$ ($\\det\\hat{\\mathbf{k}} = 1.70\\times 10^{10}$):',
          en: 'From rest $\\Delta\\hat{\\mathbf{p}}_0 = [100, 100]^T\\;\\text{kN}$; solving $\\hat{\\mathbf{k}}\\Delta\\mathbf{u}_0 = \\Delta\\hat{\\mathbf{p}}_0$ ($\\det\\hat{\\mathbf{k}} = 1.70\\times 10^{10}$):',
          latex: '\\Delta u_1 = \\frac{100(90{,}000 + 10{,}000)}{1.70\\times 10^{10}} = 0.588\\;\\text{mm},\\qquad \\Delta u_2 = \\frac{100(190{,}000 + 10{,}000)}{1.70\\times 10^{10}} = 1.176\\;\\text{mm}',
        },
      ],
      answerFa: 'حد پایداری تفاضل مرکزی $0.100\\;\\text{s}$ است و در گام نخست نیومارک شتاب متوسط ($t=0.05\\;\\text{s}$)، تغییرمکان طبقات برابر $u_1 = 0.588\\;\\text{mm}$ و $u_2 = 1.176\\;\\text{mm}$ به دست می‌آید (دقیقاً با معادله تعادل مؤثر سازگار است).',
      answerEn: 'Central Difference requires $\\Delta t \\le 0.100\\;\\text{s}$; Newmark Average Acceleration gives $u_1 = 0.588\\;\\text{mm}$ and $u_2 = 1.176\\;\\text{mm}$ at $t = 0.05\\;\\text{s}$.',
    },
    diagramType: 'seis_design_spectrum',
    diagramCaptionFa: 'مقایسه گام‌زمانی صریح (محدود به $T_N$) و نیومارک ضمنی همراه با تکرار نیوتن–رافسون برای تاریخچه پاسخ غیرخطی (NRHA) و پوش‌آور.',
    diagramCaptionEn: 'Explicit vs. implicit Newmark–Newton–Raphson integration for MDOF nonlinear dynamic history and pushover analysis.',
    commonMistakesFa: [
      'تنظیم $\\Delta t$ در روش تفاضل مرکزی بر پایه دوره تناوب اول $T_1$ به جای کوتاه‌ترین دوره تناوب $T_N$ که فوراً موجب انفجار عددی (Overflow) می‌شود.',
      'اجرای تحلیل غیرخطی نیومارک بدون تکرار تعادل نیوتن–رافسون (صرفاً با سختی مماسی ابتدای گام) که باعث انباشت خطای نیروی نامتعادل و انحراف مسیر پاسخ (Drift) می‌شود.',
      'استفاده از کنترل نیرو (Force Control) در تحلیل پوش‌آور پس از رسیدن سازه به مقاومت بیشینه (ناحیه نرم‌شوندگی منفی)؛ در این ناحیه باید از کنترل جابه‌جایی (Displacement Control) استفاده کرد.',
    ],
    commonMistakesEn: [
      'Selecting explicit $\\Delta t$ based on $T_1$ rather than $T_N$, triggering instant numerical blow-up.',
      'Running nonlinear Newmark without equilibrium iterations, causing accumulated residual force drift.',
      'Using force control past peak strength in pushover analysis instead of displacement control.',
    ],
    practicalNotesFa: [
      'در تحلیل NRHA در OpenSees یا Perform-3D، روش HHT-$\\alpha$ (هیلبر–هیوز–تیلور با $\\alpha \\in [-0.05, 0]$) نسخه پیشرفته نیومارک است که میرایی عددی کنترل‌شده‌ای صرفاً به مودهای بسیار فرکانس‌بالای غیرفیزیکی اعمال می‌کند و همگرایی را بهبود می‌بخشد.',
    ],
    practicalNotesEn: [
      'In OpenSees/Perform-3D NRHA runs, the HHT-$\\alpha$ integrator improves convergence by introducing controlled numerical damping exclusively into spurious high-frequency modes.',
    ],
    exercises: [
      {
        id: 'ch16_ex1',
        questionFa: 'یک مدل ۱۰ درجه آزادی دارای کوتاه‌ترین دوره تناوب $T_{10} = 0.0314\\;\\text{s}$ است. بیشینه گام زمانی پایدار برای روش تفاضل مرکزی و روش شتاب خطی نیومارک چقدر است؟',
        questionEn: 'A 10-DOF model has shortest period $T_{10} = 0.0314\\;\\text{s}$. Find the critical time step for Central Difference and Linear Acceleration Newmark.',
        solutionFa: 'برای تفاضل مرکزی $\\Delta t_{\\text{cr,CD}} = 0.0314/\\pi = 0.0100\\;\\text{s}$ و برای شتاب خطی نیومارک $\\Delta t_{\\text{cr,LA}} = 0.551(0.0314) = 0.0173\\;\\text{s}$ است (در حالی که شتاب متوسط برای هر $\\Delta t$ پایدار می‌ماند).',
        solutionEn: 'Central Difference: $\\Delta t_{\\text{cr}} = 0.0100\\;\\text{s}$; Linear Acceleration: $\\Delta t_{\\text{cr}} = 0.0173\\;\\text{s}$ (Average Acceleration is unconditionally stable).',
        solutionLatex: '\\Delta t_{\\text{cr,CD}} = 0.0100\\;\\text{s},\\qquad \\Delta t_{\\text{cr,LA}} = 0.0173\\;\\text{s}',
      },
    ],
    summaryFa:
      'فصل ۱۶ حل عددی دقیق MDOFهای غیرکلاسیک و غیرخطی را پوشش می‌دهد: پایداری وابسته به $T_N$، نیومارک ماتریسی ضمنی، تکرار نیوتن–رافسون برای NRHA و یکپارچگی آن با تحلیل پوش‌آور.',
    summaryEn:
      'Chapter 16 delivers matrix time-stepping for nonclassical and nonlinear MDOF systems: $T_N$-governed stability, implicit matrix Newmark, Newton–Raphson equilibrium iterations, and Pushover.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 16, pp. 673–696. [منبع اصلی]',
    ],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: 'mdof_modal',
    academicExt: {
      lastReviewedDate: '2026-12-04',
      standardDisclaimerFa: DISCLAIMER_FA,
      standardDisclaimerEn: DISCLAIMER_EN,
      interactiveSandboxType: 'dynamics_seismic_lab',
      interactiveSandboxDefaultTab: 'spectrum_newmark',
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: 'part2_mdof',
        chapterNumber: 16,
        pages: '673–696',
        phaseStatus: 'full_content',
        targetContentPhase: 4,
      },
      tieredExercises: [
        {
          id: 'ch16_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'چرا روش تفاضل مرکزی (صریح) معمولاً برای تحلیل تاریخچه زمانی لرزه‌ای ساختمان‌های چندطبقه قاب خمشی توصیه نمی‌شود؟',
          questionEn: 'Why is the explicit Central Difference method rarely preferred for seismic response history analysis of multistory building frames?',
          optionsFa: [
            'زیرا نمی‌تواند رفتار غیرخطی مصالح را مدل کند',
            'زیرا پایداری آن توسط کوتاه‌ترین دوره تناوب $T_N$ (مودهای محوری بسیار سفت) محدود شده و $\\Delta t$ فوق‌العاده کوچکی تحمیل می‌کند',
            'زیرا خطای دوره تناوب ندارد',
          ],
          optionsEn: [
            'It cannot model material nonlinearity',
            'Its stability is governed by the shortest period $T_N$, forcing an impractically tiny $\\Delta t$',
            'It requires exact modal decoupling first',
          ],
          correctIndex: 1,
          solutionFa: 'وجود اعضای محوری صلب در قاب‌ها $T_N$ را به کسر هزارم ثانیه می‌رساند و تفاضل مرکزی برای جلوگیری از ناپایداری به $\\Delta t \\le T_N/\\pi$ نیاز دارد.',
          solutionEn: 'Stiff axial modes produce tiny $T_N$, forcing explicit methods to take minuscule steps $\\Delta t \\le T_N/\\pi$.',
        },
      ],
    },
  },

  // ============================================================================
  // CHAPTER 17 — Systems with Distributed Mass and Elasticity
  // Covers Sec. 17.1–17.8, pp. 697–728
  // ============================================================================
  f7_ch17: {
    subtopicId: 'f7_ch17',
    facultyId: 'fac07',
    code: 'CE-727',
    titleFa: 'فصل ۱۷ چوپرا: سیستم‌های پیوسته با جرم و الاستیسیته توزیع‌شده (معادله PDE تیر و برج طره‌ای)',
    titleEn: 'Chopra Ch. 17: Systems with Distributed Mass and Elasticity (Continuous Beams & Towers)',
    prerequisitesFa: [
      'سیستم‌های SDOF تعمیم‌یافته (فصل ۸) و تحلیل مودال لرزه‌ای MDOF (فصول ۱۲ و ۱۳)',
      'تئوری خمش تیر اویلر–برنولی و حل مقدماتی معادلات دیفرانسیل با مشتقات جزئی',
    ],
    prerequisitesEn: [
      'Generalized SDOF systems (Ch. 8) and MDOF modal seismic analysis (Ch. 12–13)',
      'Euler–Bernoulli beam bending and introductory PDE separation of variables',
    ],
    learningObjectivesFa: [
      'استخراج معادله دیفرانسیل جزئی (PDE) حرکت تیر اویلر–برنولی تحت بار اعمالی $p(x,t)$ و تحریک تکیه‌گاهی زلزله $-m(x)\\ddot{u}_g(t)$ (بخش‌های 17.1 و 17.2).',
      'حل تحلیلی فرکانس‌ها و شکل مودهای طبیعی تیرهای یکنواخت دوسرمفصل، طره‌ای ($\\cos\\beta L\\cosh\\beta L = -1$) و دوسرگیردار (بخش 17.3).',
      'اثبات تعامد انتگرالی مودهای پیوسته و تحلیل مودال پاسخ اجباری با درک تفاوت سرعت همگرایی خیز در برابر لنگر و برش (بخش‌های 17.4 و 17.5).',
      'اجرای تحلیل تاریخچه پاسخ (RHA) و طیف پاسخ (RSA) زلزله برای برج‌ها و دودکش‌های طره‌ای پیوسته با جرم و ارتفاع مؤثر $M_n^*, h_n^*$ و درک محدودیت حل PDE که به روش اجزای محدود فصل ۱۸ می‌انجامد (بخش‌های 17.6 تا 17.8).',
    ],
    learningObjectivesEn: [
      'Derive the Euler–Bernoulli beam PDE under applied loads $p(x,t)$ and earthquake support motion $-m(x)\\ddot{u}_g(t)$ (Sec. 17.1–17.2).',
      'Solve exact natural frequencies and mode shapes for simply supported, cantilever ($\\cos\\beta L\\cosh\\beta L=-1$), and fixed–fixed beams (Sec. 17.3).',
      'Prove integral modal orthogonality and contrast modal convergence of deflection vs. bending moment and shear (Sec. 17.4–17.5).',
      'Perform distributed-mass earthquake RHA and RSA for cantilever towers/chimneys using $M_n^*, h_n^*$ and recognize PDE limits leading to Chapter 18 FEM (Sec. 17.6–17.8).',
    ],
    introductionFa:
      'دودکش‌های بلند صنعتی، برج‌های بتنی، تیرهای پل و لوله‌های طویل دارای جرم و سختی پیوسته در طول خود هستند و از نظر تئوری **بی‌نهایت درجه آزادی** دارند. فصل هفدهم (صفحات ۶۹۷ تا ۷۲۸) با گذار از معادلات ماتریسی به معادله دیفرانسیل جزئی (PDE) تیر پیوسته، نشان می‌دهد که تمام مفاهیم زیبای تحلیل مودال — تعامد، ضریب مشارکت، جرم مؤثر و تحلیل طیف پاسخ — به‌سادگی از جمع ماتریسی به انتگرال پیوسته تعمیم می‌یابند.',
    introductionEn:
      'Tall chimneys, communication towers, and bridge girders possess continuously distributed mass and stiffness—infinitely many DOFs. Chapter 17 (pp. 697–728) extends modal analysis from matrix sums to continuous integrals via the Euler–Bernoulli beam PDE.',
    conceptualExplanationFa: [
      'بخش 17.1 و 17.2 (معادله PDE حرکت تیر اویلر–برنولی تحت بار اعمالی و زلزله — ص 698–700): با نوشتن تعادل دینامیکی یک المان دیفرانسیلی $dx$ از تیر (صرف‌نظر از تغییرشکل برشی و اینرسی دورانی)، معادله مرتبه چهارم $m(x)\\frac{\\partial^2 u}{\\partial t^2} + \\frac{\\partial^2}{\\partial x^2}\\!\\left[EI(x)\\frac{\\partial^2 u}{\\partial x^2}\\right] = p(x,t)$ به دست می‌آید. تحت شتاب زمین $\\ddot{u}_g(t)$ در پای یک برج طره‌ای یا هر دو تکیه‌گاه تیر، بار مؤثر توزیع‌شده برابر $p_{\\text{eff}}(x,t) = -m(x)\\ddot{u}_g(t)$ است.',
      'بخش 17.3 (فرکانس‌ها و مودهای طبیعی تیرهای یکنواخت — ص 700–707): با جداسازی متغیرها $u(x,t) = \\phi(x)q(t)$ و تعریف $\\beta^4 = \\omega^2 m / (EI)$، جواب عمومی مکانی ترکیب $\\sin\\beta x, \\cos\\beta x, \\sinh\\beta x, \\cosh\\beta x$ است. اعمال چهار شرط مرزی به معادله فرکانس می‌انجامد: (۱) تیر دوسرمفصل: $\\sin(\\beta L) = 0 \\implies \\beta_n L = n\\pi$ و $\\omega_n = (n\\pi/L)^2\\sqrt{EI/m}$ و $\\phi_n(x) = \\sin(n\\pi x/L)$؛ (۲) تیر طره‌ای (دودکش/برج): $\\cos(\\beta L)\\cosh(\\beta L) = -1$ با ریشه‌های $\\beta_1 L = 1.8751,\\; \\beta_2 L = 4.6941,\\; \\beta_3 L = 7.8548$؛ (۳) تیر دوسرگیردار: $\\cos(\\beta L)\\cosh(\\beta L) = +1$ با $\\beta_1 L = 4.7300$.',
      'بخش 17.4 (تعامد انتگرالی مودها — ص 707–709): با دو بار انتگرال‌گیری جزءبه‌جزء و اعمال شرایط مرزی استاندارد (تکیه‌گاه مفصلی، گیردار یا آزاد)، تعامد جرم و سختی پیوسته ثابت می‌شود: $\\int_0^L m(x)\\phi_n(x)\\phi_r(x)\\,dx = 0$ و $\\int_0^L EI(x)\\phi_n\'\'(x)\\phi_r\'\'(x)\\,dx = 0$ برای $n \\ne r$.',
      'بخش 17.5 (تحلیل مودال پاسخ اجباری و همگرایی خیز در برابر لنگر/برش — ص 709–716): با بسط $u(x,t) = \\sum_{n=1}^{\\infty} \\phi_n(x)q_n(t)$، هر مود معادله SDOF مستقل $M_n\\ddot{q}_n + C_n\\dot{q}_n + K_n q_n = P_n(t)$ دارد. یک درس مهندسی حیاتی در این بخش آن است که مشتق‌گیری مکانی برای لنگر ($M = EI u\'\'$) و برش ($V = (EI u\'\')\'$) ضریب $\\beta_n^2$ و $\\beta_n^3$ وارد می‌کند؛ بنابراین در حالی که ۱ یا ۲ مود برای دقت عالی تغییرمکان کافی است، برای محاسبه دقیق لنگر و برش به مودهای بسیار بیشتری (یا روش نیروهای اینرسی معادل) نیاز داریم!',
      'بخش 17.6 و 17.7 (تاریخچه پاسخ RHA و طیف پاسخ RSA زلزله برای برج‌های پیوسته — ص 716–724): برای یک برج/دودکش طره‌ای یکنواخت، جرم مؤثر مودال سه مود اول برابر $61.3\\%$، $18.8\\%$ و $6.5\\%$ جرم کل (مجموع فقط $86.6\\%$) و ارتفاع مؤثر مودال آن‌ها $h_1^* = 0.726L,\\; h_2^* = 0.209L,\\; h_3^* = 0.127L$ است. پس در دودکش‌های طره‌ای، سهم مود دوم و سوم در برش پایه و به‌ویژه در برش و لنگر نیمه بالایی دودکش بسیار پررنگ‌تر از ساختمان‌های برشی است! ترکیب بیشینه‌های مودال به‌دلیل فاصله زیاد فرکانس‌ها ($\\omega_2/\\omega_1 = 6.27$) با دقت عالی توسط SRSS انجام می‌شود.',
      'بخش 17.8 (محدودیت حل تحلیلی PDE و ضرورت فصل ۱۸ — ص 724–725): حل دقیق تحلیلی فصل ۱۷ تنها برای تیرها و برج‌های یکنواخت ساده با $m, EI$ ثابت امکان‌پذیر است. برای دودکش مخروطی با مقطع متغیر، سد بتنی، یا قاب‌های سه‌بعدی واقعی، حل بسته PDE ممکن نیست و باید سازه را با «روش اجزای محدود» (فصل ۱۸) گسسته‌سازی کرد.',
    ],
    conceptualExplanationEn: [
      'Sec. 17.1–17.2 (Beam PDE for Applied & Seismic Loads, pp. 698–700): Differential equilibrium yields $m\\ddot{u} + (EI u\'\')\'\' = p(x,t)$, with effective seismic load $-m(x)\\ddot{u}_g(t)$.',
      'Sec. 17.3–17.4 (Exact Frequencies, Modes & Integral Orthogonality, pp. 700–709): Separation of variables gives $\\omega_n = (\\beta_n L)^2 \\sqrt{EI/(mL^4)}$ (simply supported $\\beta_n L = n\\pi$; cantilever $\\cos\\beta L\\cosh\\beta L = -1$) and integral orthogonality.',
      'Sec. 17.5–17.7 (Forced Response, Convergence & Distributed Earthquake RHA/RSA, pp. 709–724): Higher modes converge slowly for moments/shears; uniform cantilevers carry 61.3%, 18.8%, and 6.5% effective mass in the first three modes with well-separated frequencies suitable for SRSS.',
      'Sec. 17.8 (Limits of Analytical PDEs, pp. 724–725): Variable-section towers, frames, and 2D/3D continua motivate the Finite Element Method of Chapter 18.',
    ],
    definitions: [
      {
        termFa: 'سیستم با پارامترهای توزیع‌شده (Distributed-Parameter System)',
        termEn: 'Distributed-Parameter (Continuous) System',
        defFa: 'سازه‌ای که جرم و سختی آن به‌صورت پیوسته تابع مکان $x$ بوده و دارای بی‌نهایت درجه آزادی و بی‌نهایت مود طبیعی است.',
        defEn: 'Continuous structural system with mass $m(x)$ and rigidity $EI(x)$ having infinitely many natural modes.',
      },
      {
        termFa: 'معادله فرکانس طره‌ای ($\\cos\\beta L\\cosh\\beta L = -1$)',
        termEn: 'Cantilever Frequency Equation',
        defFa: 'معادله غیرجبری حاکم بر فرکانس‌های طبیعی تیر یا برج طره‌ای یکنواخت با سه ریشه اول $\\beta_1 L = 1.8751$، $\\beta_2 L = 4.6941$ و $\\beta_3 L = 7.8548$.',
        defEn: 'Transcendental eigenvalue equation for a uniform cantilever yielding $\\beta_n L = 1.8751, 4.6941, 7.8548, \\dots$.',
      },
      {
        termFa: 'جرم و ارتفاع مؤثر پیوسته ($M_n^*, h_n^*$)',
        termEn: 'Continuous Effective Modal Mass & Height',
        defFa: 'تعمیم انتگرالی $M_n^* = (\\int m\\phi_n\\,dx)^2 / \\int m\\phi_n^2\\,dx$ و $h_n^* = \\int x m\\phi_n\\,dx / \\int m\\phi_n\\,dx$ برای محاسبه برش پایه و لنگر واژگونی برج‌ها.',
        defEn: 'Integral forms of $M_n^*$ and $h_n^*$ giving modal base shear and overturning moment of towers and chimneys.',
      },
    ],
    formulas: [
      {
        nameFa: 'معادله PDE حرکت تیر اویلر–برنولی تحت بار یا زلزله (بخش‌های 17.1 و 17.2)',
        nameEn: 'Euler–Bernoulli Beam PDE (Sec. 17.1–17.2)',
        latex: 'm(x)\\frac{\\partial^2 u}{\\partial t^2} + \\frac{\\partial^2}{\\partial x^2}\\!\\left[EI(x)\\frac{\\partial^2 u}{\\partial x^2}\\right] = p(x,t)\\;\\;\\text{or}\\;\\;-m(x)\\ddot{u}_g(t)',
        symbolsFa: '$u(x,t)$: تغییرمکان عرضی؛ $m(x)$: جرم واحد طول ($\\text{kg/m}$ یا $\\text{t/m}$)؛ $EI(x)$: سختی خمشی.',
        symbolsEn: '$u(x,t)$: transverse displacement; $m(x)$: mass per unit length; $EI(x)$: flexural rigidity.',
      },
      {
        nameFa: 'فرکانس‌های طبیعی تیر یکنواخت (بخش 17.3)',
        nameEn: 'Natural Frequencies of Uniform Beams (Sec. 17.3)',
        latex: '\\omega_n = (\\beta_n L)^2 \\sqrt{\\frac{EI}{m L^4}},\\qquad \\text{SS: } \\beta_n L = n\\pi;\\qquad \\text{Cantilever: } \\beta_n L = 1.8751,\\; 4.6941,\\; 7.8548,\\dots',
        symbolsFa: 'برای طره‌ای: $(\\beta_1 L)^2 = 3.5160,\\; (\\beta_2 L)^2 = 22.0345,\\; (\\beta_3 L)^2 = 61.6972$؛ بنابراین $\\omega_2/\\omega_1 = 6.267$.',
        symbolsEn: 'For cantilevers: $(\\beta_n L)^2 = 3.5160, 22.0345, 61.6972$, giving $\\omega_2/\\omega_1 = 6.267$.',
      },
      {
        nameFa: 'ضریب مشارکت و جرم/ارتفاع مؤثر در سیستم پیوسته (بخش 17.6)',
        nameEn: 'Continuous Modal Participation, Effective Mass & Height (Sec. 17.6)',
        latex: 'M_n = \\int_0^L m(x)\\phi_n^2(x)\\,dx,\\qquad L_n = \\int_0^L m(x)\\phi_n(x)\\,dx,\\qquad M_n^* = \\frac{L_n^2}{M_n},\\qquad h_n^* = \\frac{\\int_0^L x\\,m(x)\\phi_n(x)\\,dx}{L_n}',
        symbolsFa: 'برش پایه مود $n$: $V_{bn} = M_n^* A_n$ و لنگر واژگونی پایه مود $n$: $M_{bn} = h_n^* V_{bn}$.',
        symbolsEn: 'Modal base shear $V_{bn} = M_n^* A_n$ and base overturning moment $M_{bn} = h_n^* V_{bn}$.',
      },
    ],
    units: [
      { quantityFa: 'جرم واحد طول ($m$)', quantityEn: 'Mass per Unit Length', siUnit: 't/m (or kg/m)', noteFa: 'در صورت استفاده از $EI$ بر حسب $\\text{kN}\\cdot\\text{m}^2$، جرم $m$ باید بر حسب $\\text{t/m}$ باشد تا $\\sqrt{EI/m}$ بر حسب $\\text{m}^2/\\text{s}$ شود', noteEn: 'Pair $EI$ in $\\text{kN}\\cdot\\text{m}^2$ with $m$ in $\\text{t/m}$ so $\\sqrt{EI/m}$ has units $\\text{m}^2/\\text{s}$' },
      { quantityFa: 'پارامتر بی‌بعد $\\beta_n L$', quantityEn: 'Dimensionless Eigenvalue $\\beta_n L$', siUnit: 'Dimensionless', noteFa: 'تنها به شرایط مرزی دو انتهای تیر وابسته است', noteEn: 'Depends solely on beam boundary conditions' },
    ],
    workedExample: {
      titleFa: 'تحلیل طیف پاسخ (RSA) یک دودکش بتنی طره‌ای ۴۰ متری با دو مود اول',
      titleEn: 'Response Spectrum Analysis (RSA) of a 40 m Concrete Cantilever Chimney (First 2 Modes)',
      givenFa: 'یک دودکش بتنی یکنواخت به ارتفاع $L = 40\\;\\text{m}$، سختی خمشی $EI = 2.56\\times 10^8\\;\\text{kN}\\cdot\\text{m}^2$ و جرم واحد طول $m = 4.0\\;\\text{t/m}$ ($M_{\\text{tot}} = 160\\;\\text{t}$) تحت طیف طرح با $A_1 = 0.80g = 7.848\\;\\text{m/s}^2$ و $A_2 = 0.40g = 3.924\\;\\text{m/s}^2$ قرار می‌گیرد. فرکانس‌ها، دوره‌های تناوب و برش و لنگر پایه SRSS را از دو مود اول بیابید.',
      givenEn: 'A uniform concrete chimney ($L=40\\;\\text{m}, EI=2.56\\times 10^8\\;\\text{kN}\\cdot\\text{m}^2, m=4.0\\;\\text{t/m}$) experiences spectral accelerations $A_1=0.80g, A_2=0.40g$. Find $T_1, T_2$ and 2-mode SRSS base shear and base overturning moment.',
      steps: [
        {
          fa: 'محاسبه عامل $\\frac{1}{L^2}\\sqrt{\\frac{EI}{m}}$ و فرکانس/دوره تناوب دو مود اول طره‌ای:',
          en: 'Evaluate $\\frac{1}{L^2}\\sqrt{EI/m}$ and the first two cantilever periods:',
          latex: '\\frac{1}{L^2}\\sqrt{\\frac{EI}{m}} = \\frac{\\sqrt{2.56\\times 10^8 / 4.0}}{40^2} = \\frac{8000}{1600} = 5.00\\;\\text{rad/s} \\implies \\omega_1 = 3.516(5) = 17.58\\;\\text{rad/s}\\;(T_1 = 0.357\\;\\text{s}),\\quad \\omega_2 = 22.035(5) = 110.17\\;\\text{rad/s}\\;(T_2 = 0.057\\;\\text{s})',
        },
        {
          fa: 'محاسبه برش پایه مود اول ($M_1^* = 0.613 M_{\\text{tot}} = 98.08\\;\\text{t}$) و مود دوم ($M_2^* = 0.188 M_{\\text{tot}} = 30.08\\;\\text{t}$) و ترکیب SRSS:',
          en: 'Compute modal base shears ($M_1^*=98.08\\;\\text{t}, M_2^*=30.08\\;\\text{t}$) and SRSS total:',
          latex: 'V_{b1} = 98.08(7.848) = 769.7\\;\\text{kN},\\quad V_{b2} = 30.08(3.924) = 118.0\\;\\text{kN} \\implies V_b = \\sqrt{769.7^2 + 118.0^2} = 778.7\\;\\text{kN}',
        },
        {
          fa: 'محاسبه لنگر واژگونی پایه با $h_1^* = 0.726L = 29.04\\;\\text{m}$ و $h_2^* = 0.209L = 8.36\\;\\text{m}$ و ترکیب SRSS:',
          en: 'Compute modal base overturning moments ($h_1^*=29.04\\;\\text{m}, h_2^*=8.36\\;\\text{m}$) and SRSS total:',
          latex: 'M_{b1} = 29.04(769.7) = 22{,}352\\;\\text{kN}\\cdot\\text{m},\\quad M_{b2} = 8.36(118.0) = 986.5\\;\\text{kN}\\cdot\\text{m} \\implies M_b = \\sqrt{22{,}352^2 + 986.5^2} = 22{,}374\\;\\text{kN}\\cdot\\text{m}',
        },
      ],
      answerFa: 'دوره‌های تناوب برابر $T_1 = 0.357\\;\\text{s}$ و $T_2 = 0.057\\;\\text{s}$، برش پایه طراحی $V_b = 778.7\\;\\text{kN}$ و لنگر پایه $M_b = 22{,}374\\;\\text{kN}\\cdot\\text{m}$ است. توجه کنید که سهم مود دوم در برش بسیار بیشتر از لنگر پایه است زیرا بازوی $h_2^* = 0.209L$ کوتاه است.',
      answerEn: 'Periods are $T_1=0.357\\;\\text{s}, T_2=0.057\\;\\text{s}$; SRSS demands are $V_b=778.7\\;\\text{kN}$ and $M_b=22{,}374\\;\\text{kN}\\cdot\\text{m}$.',
    },
    diagramType: 'seis_mdof_modes',
    diagramCaptionFa: 'سه شکل مود اول تیر طره‌ای پیوسته (دودکش/برج) و توزیع جرم مؤثر مودال ($61.3\\%, 18.8\\%, 6.5\\%$).',
    diagramCaptionEn: 'First three continuous cantilever modes with effective modal mass shares (61.3%, 18.8%, 6.5%).',
    commonMistakesFa: [
      'به‌کارگیری $E$ بر حسب $\\text{Pa}$ همراه با $m$ بر حسب $\\text{t/m}$ (عدم هم‌واحدی نیرو و جرم؛ خطای عامل $\\sqrt{1000} \\approx 31.6$ در فرکانس!).',
      'بسنده‌کردن به مود اول برای طراحی لنگر خمشی در ثلث بالایی دودکش‌های بلند بتنی؛ در ارتفاع $0.7L$ لنگر مود دوم می‌تواند از لنگر مود اول هم بزرگ‌تر شود!',
      'فراموش کردن اینکه تغییرشکل برشی و اینرسی دورانی (تیر تیموشنکو) در دیوارهای برشی کوتاه با نسبت ارتفاع به طول کم ($H/L_w < 3$) اهمیت می‌یابد و فرمول اویلر–برنولی فرکانس را بیش‌برآورد می‌کند.',
    ],
    commonMistakesEn: [
      'Mixing $EI$ in $\\text{N}\\cdot\\text{m}^2$ with $m$ in $\\text{t/m}$, introducing a $\\sqrt{1000}$ frequency error.',
      'Relying only on Mode 1 for upper-shaft bending moments in tall chimneys where Mode 2 dominates.',
      'Applying Euler–Bernoulli theory to squat shear walls ($H/L_w < 3$) where shear deformation is significant.',
    ],
    practicalNotesFa: [
      'در طراحی پل‌های عابر پیاده (تیر دوسرمفصل)، باید فرکانس طبیعی اول $f_1 = \\frac{\\pi}{2L^2}\\sqrt{\\frac{EI}{m}}$ را کنترل کرد تا از محدوده گام‌برداری انسان ($1.6\\text{–}2.4\\;\\text{Hz}$) دور باشد و تشدید آزاردهنده رخ ندهد.',
    ],
    practicalNotesEn: [
      'For pedestrian footbridges modeled as simply supported beams, verify $f_1 = \\frac{\\pi}{2L^2}\\sqrt{EI/m}$ stays clear of human walking pace ($1.6\\text{–}2.4\\;\\text{Hz}$).',
    ],
    exercises: [
      {
        id: 'ch17_ex1',
        questionFa: 'یک پل عابر پیاده دوسرمفصل به دهانه $L = 20\\;\\text{m}$، سختی $EI = 1.6\\times 10^6\\;\\text{kN}\\cdot\\text{m}^2$ و جرم $m = 1.0\\;\\text{t/m}$ دارد. فرکانس طبیعی اول $f_1$ (بر حسب $\\text{Hz}$) و فرکانس دوم $f_2$ را حساب کنید و خطر تشدید با گام‌برداری ($2\\;\\text{Hz}$) را بسنجید.',
        questionEn: 'Find $f_1$ (Hz) and $f_2$ for a $20\\;\\text{m}$ simply supported footbridge ($EI=1.6\\times 10^6\\;\\text{kN}\\cdot\\text{m}^2, m=1.0\\;\\text{t/m}$) and check walking resonance.',
        solutionFa: 'داریم $\\omega_1 = (\\pi/20)^2\\sqrt{1.6\\times 10^6/1.0} = (0.024674)(1264.91) = 31.21\\;\\text{rad/s} \\implies f_1 = 31.21/(2\\pi) = 4.97\\;\\text{Hz}$ و $f_2 = 4 f_1 = 19.87\\;\\text{Hz}$. چون $f_1 = 4.97\\;\\text{Hz} > 3\\;\\text{Hz}$، خطر تشدید با گام‌برداری وجود ندارد.',
        solutionEn: '$\\omega_1 = 31.21\\;\\text{rad/s} \\Rightarrow f_1 = 4.97\\;\\text{Hz}$ and $f_2 = 4 f_1 = 19.87\\;\\text{Hz}$, safely above $2\\;\\text{Hz}$ walking excitation.',
        solutionLatex: 'f_1 = 4.97\\;\\text{Hz},\\qquad f_2 = 4 f_1 = 19.87\\;\\text{Hz}',
      },
    ],
    summaryFa:
      'فصل ۱۷ معادله PDE تیر اویلر–برنولی، فرکانس‌های دقیق تیرهای دوسرمفصل/طره‌ای/دوسرگیردار، تعامد انتگرالی، همگرایی مودال نیروها و تحلیل RHA/RSA برج‌های پیوسته را ارائه و مسیر را به روش FEM فصل ۱۸ باز می‌کند.',
    summaryEn:
      'Chapter 17 covers the Euler–Bernoulli PDE, exact beam modes, integral orthogonality, internal force convergence, and distributed-mass tower RHA/RSA, motivating Chapter 18 FEM.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 17, pp. 697–728. [منبع اصلی]',
    ],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: 'mdof_modal',
    academicExt: {
      lastReviewedDate: '2026-12-04',
      standardDisclaimerFa: DISCLAIMER_FA,
      standardDisclaimerEn: DISCLAIMER_EN,
      interactiveSandboxType: 'fem_software_lab',
      interactiveSandboxDefaultTab: 'fem_beam_convergence',
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: 'part2_mdof',
        chapterNumber: 17,
        pages: '697–728',
        phaseStatus: 'full_content',
        targetContentPhase: 4,
      },
      tieredExercises: [
        {
          id: 'ch17_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'در یک تیر یکنواخت دوسرمفصل، نسبت فرکانس طبیعی مود دوم به مود اول ($\\omega_2 / \\omega_1$) دقیقاً چقدر است؟',
          questionEn: 'For a uniform simply supported beam, what is the exact ratio $\\omega_2 / \\omega_1$?',
          optionsFa: [
            '۲',
            '۴',
            '۶٫۲۷',
          ],
          optionsEn: [
            '2',
            '4',
            '6.27',
          ],
          correctIndex: 1,
          solutionFa: 'چون $\\omega_n = (n\\pi/L)^2\\sqrt{EI/m} \\propto n^2$ است، داریم $\\omega_2/\\omega_1 = 2^2/1^2 = 4$ (عدد $6.27$ مربوط به تیر طره‌ای است).',
          solutionEn: 'Since $\\omega_n \\propto n^2$ for a simply supported beam, $\\omega_2/\\omega_1 = 2^2 = 4$ (whereas $6.27$ is for a cantilever).',
        },
      ],
    },
  },

  // ============================================================================
  // CHAPTER 18 — Introduction to the Finite Element Method (Dynamic FEM)
  // Covers Sec. 18.1–18.11, pp. 729–754
  // Single-Ownership Rule: Static FEM lives in `fac02:f2_fem_basics`; Ch. 18 focuses on
  // Dynamic FEM (consistent mass matrix, dynamic nodal loads, eigenvalue convergence vs. Ch. 17)
  // and links bidirectionally to `fac02:f2_fem_basics`.
  // ============================================================================
  f7_ch18: {
    subtopicId: 'f7_ch18',
    facultyId: 'fac07',
    code: 'CE-728',
    titleFa: 'فصل ۱۸ چوپرا: روش اجزای محدود در دینامیک سازه (ماتریس جرم سازگار، همگرایی مودال و محیط‌های پیوسته)',
    titleEn: 'Chopra Ch. 18: Finite Element Method in Structural Dynamics (Consistent Mass & Continua)',
    prerequisitesFa: [
      'مبانی اجزای محدود استاتیکی و توابع شکل در دانشکده تحلیل سازه (`f2_fem_basics`)',
      'روش ریلی–ریتز (فصل ۱۵) و فرکانس‌های دقیق تیرهای پیوسته (فصل ۱۷)',
    ],
    prerequisitesEn: [
      'Static FEM basics and Hermite shape functions in Structural Analysis (`f2_fem_basics`)',
      'Rayleigh–Ritz method (Ch. 15) and exact continuous beam frequencies (Ch. 17)',
    ],
    learningObjectivesFa: [
      'تبیین بخش A (بخش‌های 18.1 تا 18.3): روش ریلی–ریتز با پایستگی انرژی و کار مجازی و درک معایب توابع شکل سراسری که انگیزه تولد FEM است.',
      'مرور هدفمند تقریب اجزای محدود، توابع شکل هرمیت و ماتریس سختی المان تیر با پیوند مستقیم به بخش FEM دانشکده دوم (بخش‌های 18.4 تا 18.7).',
      'استخراج ماتریس جرم سازگار $4\\times 4$ المان تیر ($\\mathbf{m}_e = \\int m\\mathbf{N}^T\\mathbf{N}\\,dx$) و مقایسه آن با ماتریس جرم متمرکز (Lumped) از نظر کران بالا و پایین فرکانس‌ها (بخش 18.8).',
      'تشکیل بردار بار دینامیکی گره‌ای سازگار، مقایسه همگرایی فرکانس‌های ۱، ۲، ۴ و ۸ المان با حل دقیق فصل ۱۷ و گسترش به تحلیل دینامیکی محیط‌های پیوسته ۲D/3D (بخش‌های 18.9 تا 18.11).',
    ],
    learningObjectivesEn: [
      'Formulate Part A (Sec. 18.1–18.3): Rayleigh–Ritz via energy/virtual work and identify why global trial functions fail for complex geometries.',
      'Connect finite-element discretization, Hermite shape functions, and element stiffness bidirectionally to Faculty 2 static FEM (Sec. 18.4–18.7).',
      'Derive the $4\\times 4$ consistent beam mass matrix $\\mathbf{m}_e = \\int m\\mathbf{N}^T\\mathbf{N}\\,dx$ and contrast it with lumped mass (Sec. 18.8).',
      'Compute consistent dynamic nodal forces, benchmark 1/2/4/8-element convergence against Chapter 17 exact modes, and extend to 2D/3D structural continua (Sec. 18.9–18.11).',
    ],
    introductionFa:
      'فصل هجدهم (صفحات ۷۲۹ تا ۷۵۴) بخش دوم کتاب چوپرا را با پیوند دادن سیستم‌های پیوسته (فصل ۱۷) به ابزار تحلیل عددی همه‌کاره مهندسی عمران یعنی **روش اجزای محدود (FEM)** به پایان می‌رساند. با توجه به اینکه مبانی استاتیکی FEM و توابع شکل به‌طور جامع در درس `f2_fem_basics` دانشکده تحلیل سازه پوشش داده شده است، این درس با پیوند دوطرفه به آن بخش، تمرکز تخصصی خود را بر **دینامیک اجزای محدود** می‌گذارد: ماتریس جرم سازگار، بار گره‌ای دینامیکی، همگرایی فرکانس‌ها در برابر حل دقیق فصل ۱۷ و دینامیک محیط‌های پیوسته (سدها، دیوارها و خاک).',
    introductionEn:
      'Chapter 18 (pp. 729–754) closes Part II by turning continuous dynamics (Ch. 17) into general Finite Element dynamic analysis. Linking bidirectionally to Faculty 2 static FEM (`f2_fem_basics`), this lesson focuses specifically on dynamic FEM: consistent mass matrices, consistent dynamic nodal loads, eigenvalue convergence against Chapter 17, and 2D/3D continua.',
    conceptualExplanationFa: [
      'بخش A (بخش‌های 18.1 تا 18.3 — روش ریلی–ریتز و معایب توابع سراسری، ص 729–735): در روش ریلی–ریتز کلاسیک، باید توابع شکل $\\psi_j(x)$ در کل طول سازه تعریف شوند و شرایط مرزی هندسی را ارضا کنند. هرگاه مقطع تیر ناگهان پله بخورد (تغییر ناپیوسته $EI$ و $m$)، تکیه‌گاه میانی اضافه شود، یا هندسه دوبعدی/سه‌بعدی باشد، یافتن توابع شکل سراسری مناسب عملاً ناممکن است. ایده انقلابی FEM آن است که سازه را به «المان‌های کوچک» تقسیم کرده و روی هر المان از چندجمله‌ای‌های ساده و استاندارد (تکه‌ای — Piecewise) استفاده کنیم.',
      'بخش‌های 18.4 تا 18.7 (تقریب اجزای محدود، توابع هرمیت و سختی المان تیر — ص 735–741): در المان تیر دوگرهی با ۴ درجه آزادی $(v_1, \\theta_1, v_2, \\theta_2)$، تغییرمکان عرضی $u(x,t) = \\sum_{i=1}^4 N_i(x)\\, u_i(t)$ توسط چهار چندجمله‌ای درجه سوم هرمیت $N_1(x)\\dots N_4(x)$ درون‌یابی می‌شود تا پیوستگی جابه‌جایی و شیب ($C^1$) در گره‌ها حفظ شود. انتگرال کار مجازی سختی به ماتریس سختی استاندارد $4\\times 4$ المان تیر $\\mathbf{k}_e = \\int_0^{L_e} EI\\, \\mathbf{N}\'\'^T \\mathbf{N}\'\'\\,dx$ می‌انجامد (برای استخراج کامل استاتیکی و آزمایشگاه توابع شکل به پیوند دوطرفه `f2_fem_basics` در پایین صفحه مراجعه کنید).',
      'بخش 18.8 (ماتریس جرم سازگار در برابر جرم متمرکز — ص 741–743): قلب دینامیک در FEM همین بخش است! با اعمال همان توابع شکل هرمیت به انرژی جنبشی یا کار مجازی نیروی اینرسی، «ماتریس جرم سازگار» (Consistent Mass Matrix) برابر $\\mathbf{m}_e = \\int_0^{L_e} m(x)\\,\\mathbf{N}^T\\mathbf{N}\\,dx$ حاصل می‌شود که برای تیر یکنواخت ضریب $\\frac{m L_e}{420}$ و درایه‌های غیرقطری دارد (کوپلینگ جابه‌جایی و دوران). از آنجا که ماتریس جرم سازگار دقیقاً حالت خاصی از روش ریلی–ریتز است، فرکانس‌های طبیعی حاصل همواره **کران بالا** ($\\omega_{\\text{FEM}} \\ge \\omega_{\\text{exact}}$) هستند. در مقابل، در «ماتریس جرم متمرکز» (Lumped Mass) نیمی از جرم در هر گره قرار می‌گیرد (قطری، سریع‌تر، بدون اینرسی دورانی) که معمولاً فرکانس‌ها را از پایین تقریب می‌زند و خطای بزرگ‌تری در مش‌های درشت دارد.',
      'بخش 18.9 (بردار نیروی گره‌ای سازگار و تحریک زلزله — ص 743–747): کار مجازی بار دینامیکی توزیع‌شده $p(x,t)$ روی المان، بردار بار گره‌ای معادل $\\mathbf{p}_e(t) = \\int_0^{L_e} \\mathbf{N}^T(x)\\, p(x,t)\\,dx$ را می‌دهد (برای بار یکنواخت $p_0(t)$، دقیقاً نیروهای گیرداری $[\\frac{L_e}{2}, \\frac{L_e^2}{12}, \\frac{L_e}{2}, -\\frac{L_e^2}{12}]^T p_0(t)$ شامل لنگرهای گره‌ای!). تحت شتاب زمین $\\ddot{u}_g(t)$، نیروی لرزه‌ای مؤثر کل با اسمبلی $\\mathbf{p}_{\\text{eff}}(t) = -\\mathbf{m}\\boldsymbol{\\iota}\\ddot{u}_g(t)$ ساخته می‌شود.',
      'بخش 18.10 (مقایسه همگرایی FEM با حل دقیق فصل ۱۷ — ص 747–748): برای تیر طره‌ای یکنواخت فصل ۱۷، حتی با **یک المان محدود** و ماتریس جرم سازگار، خطای فرکانس اول تنها **0.48٪** است! با ۲ المان خطای $\\omega_1$ به $0.03\\%$ و خطای $\\omega_2$ به $0.9\\%$ می‌رسد، و با ۴ المان هر سه فرکانس اول با دقت کمتر از $0.5\\%$ به حل دقیق همگرا می‌شوند. در مقابل، ماتریس جرم متمرکز تک‌المانی برای $\\omega_1$ حدود **30٪ خطا** دارد و برای رسیدن به دقت مشابه نیازمند مش بسیار ریزتری است.',
      'بخش 18.11 (تحلیل دینامیکی محیط‌های پیوسته دوبعدی و سه‌بعدی — ص 748–752): همین چهارچوب $\\mathbf{m}_e = \\int_V \\rho\\,\\mathbf{N}^T\\mathbf{N}\\,dV$ و $\\mathbf{k}_e = \\int_V \\mathbf{B}^T\\mathbf{D}\\mathbf{B}\\,dV$ بدون تغییر مفهومی به المان‌های صفحه‌ای (تنش/کرنش مسطح برای سدهای بتنی وزنی و دیوارهای برشی)، پوسته‌ای (مخازن و دودکش‌ها) و حجمی سه‌بعدی (سدهای قوسی و سیستم‌های خاک–سازه) تعمیم می‌یابد و پس از اسمبلی به همان معادله استاندارد $\\mathbf{m}\\ddot{\\mathbf{u}} + \\mathbf{c}\\dot{\\mathbf{u}} + \\mathbf{k}\\mathbf{u} = \\mathbf{p}(t)$ فصول ۹ تا ۱۶ می‌رسد!',
    ],
    conceptualExplanationEn: [
      'Part A (Sec. 18.1–18.3, pp. 729–735): Global Rayleigh–Ritz trial functions struggle with stepped sections and 2D/3D domains, motivating piecewise-polynomial Finite Element discretization.',
      'Sec. 18.4–18.7 (Beam Discretization & Stiffness, pp. 735–741): Cubic Hermite interpolation ensures $C^1$ continuity and yields the standard $4\\times 4$ beam stiffness matrix (bidirectionally linked to `f2_fem_basics`).',
      'Sec. 18.8–18.9 (Consistent Mass & Consistent Dynamic Loads, pp. 741–747): Integrating $\\mathbf{m}_e = \\int m\\mathbf{N}^T\\mathbf{N}\\,dx$ produces the coupled $\\frac{m L_e}{420}$ consistent mass matrix (guaranteeing Rayleigh–Ritz upper bounds) and fixed-end consistent nodal dynamic forces.',
      'Sec. 18.10–18.11 (Convergence vs. Ch. 17 & 2D/3D Continua, pp. 747–752): Even a single consistent-mass element predicts cantilever $\\omega_1$ within 0.48% (vs. 30% error for 1-element lumped mass), and the identical variational framework generalizes to 2D/3D dams, walls, and SSI continua.',
    ],
    definitions: [
      {
        termFa: 'ماتریس جرم سازگار (Consistent Mass Matrix)',
        termEn: 'Consistent Mass Matrix',
        defFa: 'ماتریس جرم المان $\\mathbf{m}_e = \\int m\\mathbf{N}^T\\mathbf{N}\\,dx$ که از همان توابع شکل درون‌یابی سختی استخراج شده، دارای درایه‌های غیرقطری است و کران بالای فرکانس‌های دقیق را تضمین می‌کند.',
        defEn: 'Element mass matrix derived from the same shape functions as $\\mathbf{k}_e$, yielding coupled entries and upper-bound natural frequencies.',
      },
      {
        termFa: 'ماتریس جرم متمرکز (Lumped Mass Matrix)',
        termEn: 'Lumped Mass Matrix',
        defFa: 'ماتریس جرم قطری ساده‌شده که در آن جرم المان میان گره‌های انتهایی تقسیم می‌شود؛ محاسبات را (به‌ویژه در تفاضل مرکزی) سریع می‌کند اما در مش‌های درشت دقت کمتری دارد.',
        defEn: 'Diagonalized mass matrix concentrating element mass at nodes—computationally fast but less accurate on coarse meshes.',
      },
      {
        termFa: 'بردار نیروی گره‌ای سازگار (Consistent Nodal Load Vector)',
        termEn: 'Consistent Nodal Force Vector',
        defFa: 'بارهای معادل گره‌ای $\\mathbf{p}_e(t) = \\int \\mathbf{N}^T p(x,t)\\,dx$ که کار مجازی آن‌ها با کار مجازی بار توزیع‌شده واقعی برابر است (شامل هم نیرو و هم لنگر گره‌ای).',
        defEn: 'Work-equivalent nodal forces and moments computed from $\\int \\mathbf{N}^T p(x,t)\\,dx$.',
      },
    ],
    formulas: [
      {
        nameFa: 'ماتریس جرم سازگار $4\\times 4$ المان تیر یکنواخت (بخش 18.8)',
        nameEn: 'Consistent $4\\times 4$ Beam Element Mass Matrix (Sec. 18.8)',
        latex: '\\mathbf{m}_e = \\int_0^{L_e} m\\,\\mathbf{N}^T\\mathbf{N}\\,dx = \\frac{m L_e}{420}\\begin{bmatrix} 156 & 22 L_e & 54 & -13 L_e \\\\ 22 L_e & 4 L_e^2 & 13 L_e & -3 L_e^2 \\\\ 54 & 13 L_e & 156 & -22 L_e \\\\ -13 L_e & -3 L_e^2 & -22 L_e & 4 L_e^2 \\end{bmatrix}',
        symbolsFa: 'ترتیب درجات آزادی المان: $[v_1,\\; \\theta_1,\\; v_2,\\; \\theta_2]^T$؛ $m$: جرم واحد طول؛ $L_e$: طول المان تیر.',
        symbolsEn: 'Element DOF order: $[v_1, \\theta_1, v_2, \\theta_2]^T$; $m$: mass per unit length; $L_e$: element length.',
      },
      {
        nameFa: 'بردار نیروی گره‌ای سازگار تحت بار دینامیکی یکنواخت $p_0(t)$ (بخش 18.9)',
        nameEn: 'Consistent Nodal Dynamic Load Vector for Uniform $p_0(t)$ (Sec. 18.9)',
        latex: '\\mathbf{p}_e(t) = \\int_0^{L_e} \\mathbf{N}^T(x)\\,p(x,t)\\,dx = p_0(t)\\begin{Bmatrix} L_e/2 \\\\ L_e^2/12 \\\\ L_e/2 \\\\ -L_e^2/12 \\end{Bmatrix}',
        symbolsFa: 'توجه کنید که علاوه بر نیروی برشی $p_0 L_e/2$، لنگرهای گره‌ای $\\pm p_0 L_e^2/12$ نیز وارد بردار بار دینامیکی می‌شوند.',
        symbolsEn: 'Includes both shear forces $p_0 L_e/2$ and consistent nodal moments $\\pm p_0 L_e^2/12$.',
      },
      {
        nameFa: 'فرمول‌بندی عمومی المان محیط پیوسته 2D/3D (بخش 18.11)',
        nameEn: 'General 2D/3D Continuum Element Matrices (Sec. 18.11)',
        latex: '\\mathbf{k}_e = \\int_{V_e} \\mathbf{B}^T \\mathbf{D} \\mathbf{B}\\,dV,\\qquad \\mathbf{m}_e = \\int_{V_e} \\rho\\,\\mathbf{N}^T \\mathbf{N}\\,dV,\\qquad \\mathbf{p}_e(t) = \\int_{V_e} \\mathbf{N}^T \\mathbf{b}(t)\\,dV + \\int_{S_e} \\mathbf{N}^T \\mathbf{t}(t)\\,dS',
        symbolsFa: '$\\rho$: چگالی جرمی؛ $\\mathbf{B}$: ماتریس کرنش–تغییرمکان؛ $\\mathbf{D}$: ماتریس مصالح الاستیک؛ $\\mathbf{b}, \\mathbf{t}$: نیروهای حجمی و سطحی.',
        symbolsEn: '$\\rho$: mass density; $\\mathbf{B}$: strain–displacement matrix; $\\mathbf{D}$: elasticity matrix; $\\mathbf{b}, \\mathbf{t}$: body and surface tractions.',
      },
    ],
    units: [
      { quantityFa: 'درایه انتقالی $\\mathbf{m}_e$ ($156 m L_e/420$)', quantityEn: 'Translational Mass Entry', siUnit: 't (or kg)', noteFa: 'درایه دورانی ($4 m L_e^3/420$) واحد $\\text{t}\\cdot\\text{m}^2$ دارد', noteEn: 'Rotational diagonal entry ($4 m L_e^3/420$) has units $\\text{t}\\cdot\\text{m}^2$' },
      { quantityFa: 'چگالی جرمی محیط پیوسته ($\\rho$)', quantityEn: 'Continuum Mass Density', siUnit: 't/m³ (or kg/m³)', noteFa: 'برای بتن معمولی $\\rho \\approx 2.4\\;\\text{t/m}^3$ و برای فولاد $\\rho \\approx 7.85\\;\\text{t/m}^3$', noteEn: 'Normal concrete $\\approx 2.4\\;\\text{t/m}^3$; structural steel $\\approx 7.85\\;\\text{t/m}^3$' },
    ],
    workedExample: {
      titleFa: 'تحلیل تک‌المانی FEM تیر طره‌ای با جرم سازگار در برابر جرم متمرکز و مقایسه با حل دقیق فصل ۱۷',
      titleEn: 'Single-Element Cantilever FEM: Consistent vs. Lumped Mass Benchmark Against Ch. 17 Exact Solution',
      givenFa: 'یک تیر طره‌ای یکنواخت به طول $L$، سختی $EI$ و جرم واحد طول $m$ را فقط با **یک المان محدود تیر** ($v_1 = \\theta_1 = 0$ در پایه گیردار و دو درجه آزادی آزاد $[v_2, \\theta_2]^T$ در نوک طره) مدل کنید. فرکانس طبیعی اول $\\omega_1$ را یک‌بار با ماتریس جرم سازگار و یک‌بار با ماتریس جرم متمرکز حساب کرده و با جواب دقیق فصل ۱۷ ($\\omega_{1,\\text{exact}} = \\frac{3.5160}{L^2}\\sqrt{\\frac{EI}{m}}$) مقایسه کنید.',
      givenEn: 'Model a uniform cantilever beam ($L, EI, m$) with a single beam finite element (2 free tip DOFs $v_2, \\theta_2$). Compare $\\omega_1$ using consistent mass vs. lumped mass against the Ch. 17 exact value $\\frac{3.5160}{L^2}\\sqrt{EI/m}$.',
      steps: [
        {
          fa: 'حذف ردیف و ستون‌های گیردار ($v_1=\\theta_1=0$) برای به‌دست‌آوردن زیرماتریس‌های ۲×۲ سختی و جرم سازگار نوک طره:',
          en: 'Apply fixed-base BCs ($v_1=\\theta_1=0$) to extract the $2\\times 2$ tip submatrices:',
          latex: '\\mathbf{k} = \\frac{EI}{L^3}\\begin{bmatrix} 12 & -6L \\\\ -6L & 4L^2 \\end{bmatrix},\\qquad \\mathbf{m}_{\\text{cons}} = \\frac{mL}{420}\\begin{bmatrix} 156 & -22L \\\\ -22L & 4L^2 \\end{bmatrix}',
        },
        {
          fa: 'حل $\\det(\\mathbf{k} - \\omega^2 \\mathbf{m}_{\\text{cons}}) = 0$ با تعریف $\\lambda = \\frac{\\omega^2 m L^4}{420\\,EI}$:',
          en: 'Solve $\\det(\\mathbf{k} - \\omega^2 \\mathbf{m}_{\\text{cons}}) = 0$ with $\\lambda = \\omega^2 m L^4 / (420 EI)$:',
          latex: '(12 - 156\\lambda)(4 - 4\\lambda) - (22\\lambda - 6)^2 = 0 \\implies 35\\lambda^2 - 102\\lambda + 3 = 0 \\implies \\lambda_1 = \\frac{102 - 99.920}{70} = 0.029714',
        },
        {
          fa: 'محاسبه $\\omega_{1,\\text{cons}}$ و مقایسه با مدل تک‌المانی جرم متمرکز ($m_{\\text{tip}} = mL/2,\\; k_{\\text{tip}} = 3EI/L^3$):',
          en: 'Evaluate $\\omega_{1,\\text{cons}}$ and contrast with 1-element lumped mass ($m_{\\text{tip}}=mL/2, k_{\\text{tip}}=3EI/L^3$):',
          latex: '\\omega_{1,\\text{cons}} = \\frac{\\sqrt{420(0.029714)}}{L^2}\\sqrt{\\frac{EI}{m}} = \\frac{3.5327}{L^2}\\sqrt{\\frac{EI}{m}}\\;(+0.48\\%);\\qquad \\omega_{1,\\text{lumped}} = \\sqrt{\\frac{3EI/L^3}{mL/2}} = \\frac{2.4495}{L^2}\\sqrt{\\frac{EI}{m}}\\;(-30.3\\%)',
        },
      ],
      answerFa: 'با یک المان محدود منفرد، ماتریس جرم سازگار فرکانس اول را با خطای ناچیز $+0.48\\%$ (کران بالا: $3.5327$ در برابر دقیق $3.5160$) پیش‌بینی می‌کند، در حالی که ماتریس جرم متمرکز روی همان مش درشت $-30.3\\%$ کم‌برآورد دارد!',
      answerEn: 'On a single element, consistent mass achieves $+0.48\\%$ upper-bound accuracy ($3.5327$ vs. $3.5160$), whereas lumped mass underestimates $\\omega_1$ by $-30.3\\%$.',
    },
    diagramType: 'seis_mdof_modes',
    diagramCaptionFa: 'همگرایی فرکانس‌های طبیعی المان محدود تیر طره‌ای با ماتریس جرم سازگار (کران بالا) و جرم متمرکز نسبت به حل دقیق فصل ۱۷.',
    diagramCaptionEn: 'Convergence of beam FEM natural frequencies (consistent upper bound vs. lumped mass) toward the Ch. 17 exact solution.',
    commonMistakesFa: [
      'استفاده از المان‌های بیش‌ازحد درشت (مثلاً فقط ۱ المان روی هر تیر یا دیوار) همراه با ماتریس جرم متمرکز که فرکانس‌ها و نیروهای مودهای بالاتر را به‌شدت تحریف می‌کند.',
      'فراموش کردن اینکه برای دقت در مود $n$-ام، هر نیم‌موج شکل مود باید حداقل با ۳ تا ۴ المان محدود مش‌بندی شود.',
      'آمیختن واحدهای چگالی ($\\text{kg/m}^3$ در برابر $\\text{t/m}^3$) با مدول الاستیسیته ($\\text{MPa}$ در برابر $\\text{kPa}$) در المان‌های محیط پیوسته 2D/3D.',
    ],
    commonMistakesEn: [
      'Using coarse 1-element-per-member meshes with lumped mass, severely distorting frequencies and higher modes.',
      'Failing to mesh at least 3–4 elements per half-wavelength of the highest mode of interest.',
      'Unit mismatches between density $\\rho$ and modulus $E$ in 2D/3D continuum FEM models.',
    ],
    practicalNotesFa: [
      'برای تمرین تعاملی توابع شکل هرمیت و مشاهده اثر تعداد المان‌ها بر همگرایی تیر، از آزمایشگاه `fem_software_lab` (پیوندشده در همین صفحه) و درس مکمل `f2_fem_basics` در دانشکده تحلیل سازه استفاده کنید.',
    ],
    practicalNotesEn: [
      'Explore Hermite shape functions and mesh convergence interactively in `fem_software_lab` and review static FEM foundations in `f2_fem_basics`.',
    ],
    exercises: [
      {
        id: 'ch18_ex1',
        questionFa: 'در یک تیر طره‌ای یکنواخت با دو المان محدود و ماتریس جرم سازگار، آیا فرکانس اول تقریبی بزرگ‌تر از مقدار تک‌المانی ($3.5327$) خواهد بود یا کوچک‌تر؟ توضیح دهید.',
        questionEn: 'When refining a consistent-mass cantilever beam from 1 element to 2 elements, will $\\omega_1$ increase or decrease? Explain.',
        solutionFa: 'کوچک‌تر شده و به مقدار دقیق $3.5160$ نزدیک‌تر می‌شود (به حدود $3.517$ با خطای $0.03\\%$)؛ زیرا ماتریس جرم سازگار یک فرمول‌بندی ریلی–ریتز است و با افزایش درجات آزادی (ریزش مش)، قید مصنوعی کاهش یافته و فرکانس‌ها به‌طور یکنواخت از بالا به جواب دقیق همگرا می‌شوند.',
        solutionEn: 'It decreases monotonically toward the exact $3.5160$ (to $\\approx 3.517$, 0.03% error), because consistent-mass FEM obeys the Rayleigh–Ritz upper-bound theorem.',
        solutionLatex: '\\omega_{1,\\text{exact}} = 3.5160 < \\omega_{1,\\text{2-elem}} \\approx 3.517 < \\omega_{1,\\text{1-elem}} = 3.5327',
      },
    ],
    summaryFa:
      'فصل ۱۸ بخش دوم کتاب چوپرا را با دینامیک اجزای محدود تکمیل می‌کند: ماتریس جرم سازگار $\\frac{mL_e}{420}[\\dots]$، بارهای گره‌ای سازگار، همگرایی سریع‌تر از جرم متمرکز و تعمیم به محیط‌های پیوسته 2D/3D با پیوند مستقیم به بخش FEM دانشکده دوم.',
    summaryEn:
      'Chapter 18 concludes Part II with dynamic FEM: consistent mass matrices, work-equivalent dynamic nodal loads, rapid eigenvalue convergence vs. Ch. 17, and 2D/3D continua linked to Faculty 2 FEM.',
    references: [
      'Chopra, A. K. (2012). Dynamics of Structures (4th ed.), Prentice Hall, Chapter 18, pp. 729–754. [منبع اصلی]',
    ],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: 'mdof_modal',
    academicExt: {
      lastReviewedDate: '2026-12-04',
      standardDisclaimerFa: DISCLAIMER_FA,
      standardDisclaimerEn: DISCLAIMER_EN,
      interactiveSandboxType: 'fem_software_lab',
      interactiveSandboxDefaultTab: 'fem_beam_convergence',
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: 'part2_mdof',
        chapterNumber: 18,
        pages: '729–754',
        phaseStatus: 'full_content',
        targetContentPhase: 4,
      },
      tieredExercises: [
        {
          id: 'ch18_tq1',
          category: 'quiz',
          categoryFa: 'آزمون کوتاه چهارگزینه‌ای',
          categoryEn: 'Multiple-Choice Quiz',
          questionFa: 'در تحلیل دینامیکی المان محدود تیر با ماتریس جرم سازگار (Consistent Mass)، فرکانس‌های طبیعی محاسبه‌شده چه رابطه‌ای با مقادیر دقیق سیستم پیوسته دارند؟',
          questionEn: 'How do natural frequencies computed with a consistent mass matrix compare to exact continuous frequencies?',
          optionsFa: [
            'همواره کوچک‌تر از مقادیر دقیق هستند',
            'همواره بزرگ‌تر یا مساوی مقادیر دقیق (کران بالا) هستند و با ریزشدن مش از بالا همگرا می‌شوند',
            'کاملاً تصادفی بالا یا پایین مقدار دقیق قرار می‌گیرند',
          ],
          optionsEn: [
            'Always lower than exact frequencies',
            'Always upper bounds ($\\ge$ exact) converging monotonically from above as the mesh is refined',
            'Randomly above or below exact values',
          ],
          correctIndex: 1,
          solutionFa: 'چون ماتریس جرم سازگار از همان توابع شکل هرمیتِ سختی و اصل انرژی پتانسیل/جنبشی ریلی–ریتز به دست می‌آید، تمام فرکانس‌های طبیعی آن کران بالای مقادیر دقیق هستند.',
          solutionEn: 'Consistent mass derives from the same Rayleigh–Ritz variational subspace as $\\mathbf{k}_e$, guaranteeing upper-bound frequencies.',
        },
      ],
    },
  },
};
