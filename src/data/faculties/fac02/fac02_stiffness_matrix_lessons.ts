/**
 * Phase 7 Academic Lessons for Faculty 2 (Structural Analysis — CE-200)
 * Group F (Topics 53–68): Matrix Structural Analysis & Direct Stiffness Method (DSM)
 *
 * Covers Topics 53–68 across two complementary 22-block university lessons:
 * - f2_matrix (SA-301A): DSM Fundamentals, Element [k'], Local/Global DOFs, Transform [T],
 *   Scatter-Add [K] Assembly, 2D Truss DSM & 3D Extensions (Topics 53–57, 61, 64)
 * - f2_stiffness (SA-301B): Boundary Conditions, Partitioning [K_ff], Equivalent Nodal Loads,
 *   Reaction/Force Recovery, 2D Frame & Planar Grid Torsion, Elastic Springs (+ks),
 *   Equilibrium/Symmetry/Energy Checks, Cholesky LDL^T & Ill-Conditioning (Topics 58–60, 62–63, 65–68)
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC02_LAST_SCIENTIFIC_REVIEW } from './fac02_core_curriculum';

export const FAC02_STIFFNESS_MATRIX_LESSONS: Record<string, StandardUniversityLesson> = {
  f2_matrix: {
    subtopicId: 'f2_matrix',
    facultyId: 'fac02',
    code: 'SA-301A',
    titleFa: 'تحلیل ماتریسی سازه‌ها و روش سختی مستقیم (ماتریس عضو، تبدیل مختصات و مونتاژ [K])',
    titleEn: 'Matrix Structural Analysis & Direct Stiffness Method ([k′], Coordinate Transform [T] & Assembly [K])',
    prerequisitesFa: [
      'مرور جبرانی ۴ (P4): ضرب ماتریس‌ها، ترانهاده $[T]^T$ و حل دستگاه معادلات خطی (SA-102)',
      'مثلثات پایه: کسینوس و سینوس زاویه عضو مایل ($c = \\cos\\theta,\\; s = \\sin\\theta$)',
      'روش تغییرمکان کلاسیک و مفاهیم پایه خرپا و قاب (SA-203 و SA-211)',
    ],
    prerequisitesEn: [
      'Remedial Math 4 (P4): Matrix multiplication, transpose $[T]^T$, and linear systems (SA-102)',
      'Planar trigonometry: direction cosines ($c = \\cos\\theta,\\; s = \\sin\\theta$)',
      'Displacement method concepts and planar truss/frame idealization (SA-203 & SA-211)',
    ],
    learningObjectivesFa: [
      'تشریح ساختار الگوریتمی روش سختی مستقیم (DSM) در تبدیل هر سازه دلخواه به دستگاه تعادل گرهی $[K]\\{d\\}=\\{F\\}$ (مبحث ۵۳)',
      'تشکیل صریح ماتریس سختی محلی $[k\']$ برای عضو خرپای دوبعدی ($4\\times 4$) و قاب دوبعدی ($6\\times 6$) و درک معنای فیزیکی ستون‌های آن (مباحث ۵۴، ۶۱)',
      'تفکیک دقیق دستگاه مختصات محلی $(x\', y\')$ از کلی $(X, Y)$ و استخراج ماتریس تبدیل متعامد $[T]$ برای رابطه $[k] = [T]^T[k\'][T]$ (مباحث ۵۵، ۵۶)',
      'اجرای سیستماتیک الگوریتم مونتاژ جمع‌پذیر (Scatter-Add) ماتریس‌های اعضا درون ماتریس سختی کل $[K]$ و کنترل تقارن و تعادل سطرها (مبحث ۵۷)',
      'بسط قوانین تبدیل مختصات به خرپای فضایی ($6\\times 6$ با کسینوس‌های هادی $l,m,n$) و قاب فضایی ($12\\times 12$) (مبحث ۶۴)',
    ],
    learningObjectivesEn: [
      'Formulate the Direct Stiffness Method (DSM) workflow reducing arbitrary trusses and frames to nodal equilibrium $[K]\\{d\\}=\\{F\\}$ (Topic 53)',
      'Construct local element stiffness matrices $[k\']$ for 2D trusses ($4\\times 4$) and frames ($6\\times 6$) and interpret each column physically (Topics 54, 61)',
      'Distinguish local $(x\',y\')$ vs. global $(X,Y)$ DOFs and derive orthogonal rotation transformation $[k]=[T]^T[k\'][T]$ (Topics 55, 56)',
      'Execute systematic Scatter-Add assembly into global $[K]$ using DOF connectivity maps while auditing symmetry and rigid-body row sums (Topic 57)',
      'Extend direction-cosine transformations to 3D space trusses ($6\\times 6$) and frames ($12\\times 12$) (Topic 64)',
    ],
    introductionFa:
      'اگر روش نیرو نیازمند انتخاب هوشمندانه مجهولات اضافی و روش هاردی کراس وابسته به جدول دستی است، تحلیل ماتریسی و به‌ویژه روش سختی مستقیم (Direct Stiffness Method) زبان جهانی تمام نرم‌افزارهای مهندسی سازه (مانند SAP2000، ETABS، OpenSees و حل‌گر `solveFrame2D` همین سامانه) محسوب می‌شود. در این روش، تک‌تک اعضای سازه ابتدا در مختصات محلی خود به یک «ماتریس سختی المان» تبدیل می‌شوند، سپس با یک چرخش هندسی استاندارد به دستگاه مختصات کل چرخانده شده و مانند قطعات پازل در ماتریس سختی کل $[K]$ جمع می‌شوند.',
    introductionEn:
      'While classical force and moment-distribution methods require problem-specific hand decisions, Matrix Structural Analysis—specifically the Direct Stiffness Method (DSM)—forms the universal algorithmic backbone of modern software (SAP2000, ETABS, OpenSees, and this platform’s own `solveFrame2D`). Every member is formulated independently in local axes, rotated into global axes via $[T]^T[k\'][T]$, and assembled mechanically via Scatter-Add into global $[K]$.',
    conceptualExplanationFa: [
      '۱) فلسفه روش سختی مستقیم (مبحث ۵۳): در تحلیل ماتریسی به جای آنکه معادلات کل ساختمان را یک‌جا بنویسیم، قانون هوک را برای «یک عضو منفرد» در مختصات خودش می‌نویسیم ($\\{q\'\\} = [k\']\\{d\'\\}$). هر ستون $j$ از ماتریس سختی دقیقاً برابر نیروها و لنگرهای گرهی است که اگر فقط جابه‌جایی واحد $d_j = 1$ رخ دهد و بقیه گره‌ها صفر نگه داشته شوند، در دو سر عضو پدید می‌آیند.',
      '۲) درجات آزادی محلی در برابر کلی (مباحث ۵۴، ۵۵): روی محور عضو از گره ابتدا به انتها محور $x\'$ و عمود بر آن محور $y\'$ تعریف می‌شود. یک عضو خرپای دوبعدی فقط نیروی محوری منتقل می‌کند و دو انتهای مفصلی دارد؛ پس در مختصات محلی $4\\times 4$ (چهار درجه آزادی $u_1\', v_1\', u_2\', v_2\'$) بوده و فقط دو سطر $u_1\', u_2\'$ سختی $\\pm EA/L$ دارند. عضو قاب دوبعدی $6\\times 6$ بوده و علاوه بر تغییرطول محوری ($EA/L$)، سختی خمشی اویلر–برنولی ($12EI/L^3, 6EI/L^2, 4EI/L, 2EI/L$) را نیز در بر می‌گیرد.',
      '۳) تبدیل مختصات و چرخش هم‌نهشت $[k] = [T]^T[k\'][T]$ (مبحث ۵۶): از آنجا که اعضای یک خرپا یا سقف شیروانی در زوایای متفاوت $\\theta$ قرار دارند، پیش از جمع کردن آن‌ها در گره مشترک باید همگی به محورهای کلی $(X, Y)$ تصویر شوند. بردار تغییرمکان کلی با ماتریس کسینوس‌های هادی $[T]$ به مختصات محلی تبدیل می‌شود ($\\{d\'\\}=[T]\\{d\\}$)، و از هم‌ارزی کار مجازی داخلی داریم $[k] = [T]^T[k\'][T]$؛ نکته مهم آن است که چون $[T]$ متعامد است ($[T]^{-1}=[T]^T$) و $[k\']$ متقارن است، ماتریس $[k]$ در مختصات کلی نیز کاملاً متقارن ($k_{ij}=k_{ji}$) باقی می‌ماند.',
      '۴) الگوریتم مونتاژ جمع‌پذیر Scatter-Add (مبحث ۵۷): برای هر عضو، یک بردار نگاشت درجات آزادی (DOF Map) شماره درجات آزادی دو سر عضو در کل سازه را نگه می‌دارد (مثلاً برای عضو ۲ متصل به گره B و C: $[3, 4, 5, 6]$). درایه $(a,b)$ از $[k]^{(e)}$ دقیقاً به درایه $(map[a], map[b])$ در $[K]$ کل اضافه می‌شود. در گره مشترک، سختی اعضای همگرا مستقیم با هم جمع می‌شوند — دقیقاً همان تعادل نیرو $\\sum F_X = 0, \\sum F_Y = 0$ در گره!',
      '۵) خرپا و قاب فضایی سه‌بعدی (مبحث ۶۴): همین الگوریتم در فضای سه‌بعدی بدون هیچ تغییر بنیادی با سه کسینوس هادی $l = \\Delta X/L,\\; m = \\Delta Y/L,\\; n = \\Delta Z/L$ برای خرپای $6\\times 6$ و با ۶ درجه آزادی به ازای هر گره ($12\\times 12$ برای قاب فضایی؛ شرح کامل‌تر در درس `SA-207`) تکرار می‌شود.',
    ],
    conceptualExplanationEn: [
      '1) Direct Stiffness Philosophy (Topic 53): Rather than formulating equilibrium globally by ad-hoc inspection, DSM defines exact force-displacement stiffness $\\{q\'\\} = [k\']\\{d\'\\}$ for one isolated member. Column $j$ of any stiffness matrix represents the end forces required to hold unit displacement $d_j=1$ with all other DOFs fixed.',
      '2) Local vs. Global Coordinates & Element Stiffness (Topics 54–55, 61): Local $x\'$ runs along the member from start to end node. A 2D truss bar carries purely axial forces ($4\\times 4$ local matrix with $\\pm EA/L$ on axial DOFs $u_1\', u_2\'$), whereas a 2D frame element couples axial ($EA/L$) with Euler–Bernoulli flexure ($12EI/L^3, 6EI/L^2, 4EI/L, 2EI/L$) in a $6\\times 6$ matrix.',
      '3) Congruent Orthogonal Transformation (Topic 56): Members oriented at arbitrary angle $\\theta$ are mapped into global $(X, Y)$ coordinates via $\\{d\'\\} = [T]\\{d\\}$. Virtual work equivalence ($\\{d\\}^T\\{q\\} = \\{d\'\\}^T\\{q\'\\}$) yields $[k] = [T]^T[k\'][T]$, which automatically preserves symmetry ($[k]=[k]^T$) and rigid-body zero-force invariants.',
      '4) Scatter-Add Global Assembly (Topic 57): Each element’s connectivity vector `dofMap` routes entry $(a,b)$ of $[k]^{(e)}$ into `[K][map[a]][map[b]]`. At any shared joint, converging member stiffnesses simply add—physically enforcing nodal force equilibrium.',
      '5) 3D Truss & Space Frame Extension (Topic 64): Extending DSM to 3D replaces planar $(c, s)$ with 3D direction cosines $(l, m, n) = (\\Delta X, \\Delta Y, \\Delta Z)/L$, yielding a $6\\times 6$ space truss bar or $12\\times 12$ space frame element (cross-referenced to `f2_3d_structures` / `SA-207`).',
    ],
    definitions: [
      {
        termFa: 'ماتریس سختی محلی عضو ($[k\']$)',
        termEn: 'Local Element Stiffness Matrix ($[k\']$)',
        defFa: 'ماتریس متقارن و نیمه‌معین مثبت که تغییرمکان‌های انتهایی عضو در راستای محور خود عضو را به نیروهای انتهایی محلی متصل می‌کند ($\\{q\'\\} = [k\']\\{d\'\\}$).',
        defEn: 'Symmetric positive semi-definite matrix mapping local member-axis end DOFs $\\{d\'\\}$ to local end forces $\\{q\'\\}$.',
      },
      {
        termFa: 'ماتریس تبدیل مختصات ($[T]$)',
        termEn: 'Coordinate Transformation Matrix ($[T]$)',
        defFa: 'ماتریس متعامد حاوی کسینوس و سینوس زاویه عضو ($c=\\Delta X/L,\\; s=\\Delta Y/L$) که بردار جابه‌جایی کلی را به محور محلی می‌چرخاند ($[T]^{-1}=[T]^T$).',
        defEn: 'Orthogonal rotation matrix ($c=\\Delta X/L, s=\\Delta Y/L$) mapping global joint DOFs to local element DOFs.',
      },
      {
        termFa: 'الگوریتم جمع‌پذیر مونتاژ (Scatter-Add Assembly)',
        termEn: 'Scatter-Add Global Assembly',
        defFa: 'افزودن درایه‌های ماتریس سختی کلی هر عضو $[k]^{(e)}$ به خانه‌های متناظر در ماتریس سختی کل سازه $[K]$ بر اساس آرایه شماره درجات آزادی گره‌ها.',
        defEn: 'Adding each element’s global stiffness $[k]^{(e)}$ directly into global $[K]$ via its joint DOF connectivity array.',
      },
      {
        termFa: 'جمع سطرهای انتقالی صلب (Rigid-Body Row Sum)',
        termEn: 'Rigid-Body Translation Invariant',
        defFa: 'در هر ماتریس سختی کلی $[k]$، جمع درایه‌های انتقالی یکسان گره ابتدا و انتها در یک راستا باید صفر شود زیرا جابه‌جایی صلب بدون کرنش هیچ نیرویی ایجاد نمی‌کند.',
        defEn: 'Sum of matching translational columns ($k_{1,1}+k_{1,3}=0$) vanishes because rigid-body translation induces zero member strain.',
      },
    ],
    formulas: [
      {
        nameFa: 'ماتریس سختی کلی خرپای دوبعدی ($4\\times 4$)',
        nameEn: '2D Truss Global Stiffness Matrix ($4\\times 4$)',
        latex: '\\mathbf{k}_{\\text{truss}} = [T]^T [k\'] [T] = \\frac{EA}{L}\\begin{bmatrix} c^2 & cs & -c^2 & -cs \\\\ cs & s^2 & -cs & -s^2 \\\\ -c^2 & -cs & c^2 & cs \\\\ -cs & -s^2 & cs & s^2 \\end{bmatrix}',
        symbolsFa: '$c = \\cos\\theta = (X_j - X_i)/L$، $s = \\sin\\theta = (Y_j - Y_i)/L$، $EA$: سختی محوری، $L$: طول عضو.',
        symbolsEn: '$c = \\cos\\theta$, $s = \\sin\\theta$, $EA$: axial rigidity, $L$: member length.',
      },
      {
        nameFa: 'ماتریس سختی محلی عضو قاب دوبعدی ($6\\times 6$) و تبدیل $[T]$',
        nameEn: '2D Frame Local Matrix ($6\\times 6$) & Rotation Transformation',
        latex: '\\mathbf{k}\'_{\\text{frame}} = \\begin{bmatrix} \\frac{EA}{L} & 0 & 0 & -\\frac{EA}{L} & 0 & 0 \\\\ 0 & \\frac{12EI}{L^3} & \\frac{6EI}{L^2} & 0 & -\\frac{12EI}{L^3} & \\frac{6EI}{L^2} \\\\ 0 & \\frac{6EI}{L^2} & \\frac{4EI}{L} & 0 & -\\frac{6EI}{L^2} & \\frac{2EI}{L} \\\\ -\\frac{EA}{L} & 0 & 0 & \\frac{EA}{L} & 0 & 0 \\\\ 0 & -\\frac{12EI}{L^3} & -\\frac{6EI}{L^2} & 0 & \\frac{12EI}{L^3} & -\\frac{6EI}{L^2} \\\\ 0 & \\frac{6EI}{L^2} & \\frac{2EI}{L} & 0 & -\\frac{6EI}{L^2} & \\frac{4EI}{L} \\end{bmatrix},\\quad \\mathbf{k} = \\mathbf{T}^T \\mathbf{k}\' \\mathbf{T}',
        symbolsFa: 'بردار درجات آزادی محلی: $\\{u_1\', v_1\', \\theta_1, u_2\', v_2\', \\theta_2\\}^T$. توجه شود که دوران $\\theta_z$ حول محور عمود بر صفحه تحت چرخش صفحه‌ای تغییر نمی‌کند ($T_{33}=T_{66}=1$).',
        symbolsEn: 'Local DOF order $\\{u_1\',v_1\',\\theta_1,u_2\',v_2\',\\theta_2\\}^T$; in-plane rotation leaves $\\theta_z$ invariant ($T_{33}=T_{66}=1$).',
      },
      {
        nameFa: 'مونتاژ جمع‌پذیر کل سازه (Direct Stiffness Scatter-Add)',
        nameEn: 'Direct Stiffness Global Assembly',
        latex: '[K] = \\sum_{e=1}^{N_e} \\mathbf{L}_e^T \\, \\mathbf{k}^{(e)} \\, \\mathbf{L}_e \\qquad \\Longleftrightarrow \\qquad K_{I,J} \\mathrel{+}= k_{a,b}^{(e)}\\;\\big(I=\\text{map}_e[a],\\; J=\\text{map}_e[b]\\big)',
        symbolsFa: '$N_e$: تعداد کل اعضا؛ $\\text{map}_e$: نگاشت شماره درجات آزادی محلی $(a,b)$ عضو $e$ به درجات آزادی کلی $(I,J)$.',
        symbolsEn: '$N_e$: number of members; $\\text{map}_e$: connectivity vector mapping local DOF $(a,b)$ to global DOF $(I,J)$.',
      },
    ],
    units: [
      { quantityFa: 'سختی محوری ($EA/L$) و انتقالی ($12EI/L^3$)', quantityEn: 'Translational Stiffness Terms', siUnit: 'kN/m', noteFa: 'در صورت ورود $E$ به GPa ($10^6\\;\\text{kN/m}^2$) و $A$ به $\\text{cm}^2$ ($10^{-4}\\;\\text{m}^2$) سازگار شود', noteEn: 'Convert E (GPa → 10⁶ kN/m²) & A (cm² → 10⁻⁴ m²)' },
      { quantityFa: 'سختی کوپل‌شده ($6EI/L^2$)', quantityEn: 'Coupled Shear–Rotation Stiffness', siUnit: 'kN / rad', noteFa: 'نیرو به ازای یک رادیان دوران یا لنگر به ازای متر تغییرمکان', noteEn: 'kN per rad (or kN·m per m)' },
      { quantityFa: 'سختی دورانی ($4EI/L,\\; 2EI/L$)', quantityEn: 'Rotational Stiffness', siUnit: 'kN·m / rad', noteFa: 'با $I$ بر حسب $\\text{cm}^4$ در $10^{-8}$ ضرب شود', noteEn: 'Convert I (cm⁴ → 10⁻⁸ m⁴)' },
      { quantityFa: 'تغییرمکان کلی ($u_X, u_Y$) و دوران ($\\theta$)', quantityEn: 'Global Displacements & Rotations', siUnit: 'm (×1000 → mm), rad', noteFa: 'خروجی حل دستگاه $[K_{ff}]$ به متر و رادیان است', noteEn: 'Linear solve yields meters and radians' },
    ],
    workedExample: {
      titleFa: 'استخراج ماتریس سختی کلی یک عضو خرپای مایل ۳–۴–۵ و کنترل خواص بنیادی آن',
      titleEn: 'Global Stiffness Matrix of a 3-4-5 Inclined Truss Member & Invariant Audit',
      givenFa: 'یک عضو خرپای فولادی از گره $(0,0)$ تا گره $(4\\;\\text{m}, 3\\;\\text{m})$ امتداد دارد ($L = 5\\;\\text{m}$، $\\theta = 36.87^\\circ$). مساحت مقطع $A = 20\\;\\text{cm}^2$ و مدول الاستیسیته $E = 200\\;\\text{GPa}$ مفروض است.',
      givenEn: 'A steel truss bar spans from node $1(0,0)$ to node $2(4\\;\\text{m}, 3\\;\\text{m})$ ($L=5\\;\\text{m}$, $\\theta = 36.87^\\circ$) with $A = 20\\;\\text{cm}^2$ and $E = 200\\;\\text{GPa}$.',
      steps: [
        {
          fa: 'گام ۱: محاسبه کسینوس‌های هادی و سختی محوری $k = EA/L$ در واحد سازگار $\\text{kN}, \\text{m}$',
          en: 'Step 1: Compute direction cosines and axial stiffness $EA/L$ in consistent $\\text{kN}, \\text{m}$ units',
          latex: 'c = \\frac{4}{5} = 0.8,\\; s = \\frac{3}{5} = 0.6, \\qquad \\frac{EA}{L} = \\frac{(2\\times 10^8\\;\\text{kN/m}^2)(20\\times 10^{-4}\\;\\text{m}^2)}{5\\;\\text{m}} = 80000\\;\\text{kN/m}',
        },
        {
          fa: 'گام ۲: محاسبه ضرایب $c^2, cs, s^2$ و تشکیل ماتریس سختی کلی $4\\times 4$:',
          en: 'Step 2: Evaluate $c^2, cs, s^2$ and assemble the $4\\times 4$ global element matrix:',
          latex: '\\mathbf{k} = 80000\\begin{bmatrix} 0.64 & 0.48 & -0.64 & -0.48 \\\\ 0.48 & 0.36 & -0.48 & -0.36 \\\\ -0.64 & -0.48 & 0.64 & 0.48 \\\\ -0.48 & -0.36 & 0.48 & 0.36 \\end{bmatrix} = \\begin{bmatrix} 51200 & 38400 & -51200 & -38400 \\\\ 38400 & 28800 & -38400 & -28800 \\\\ -51200 & -38400 & 51200 & 38400 \\\\ -38400 & -28800 & 38400 & 28800 \\end{bmatrix}\\;\\frac{\\text{kN}}{\\text{m}}',
        },
        {
          fa: 'گام ۳: کنترل تقارن و تعادل حرکت صلب:',
          en: 'Step 3: Audit symmetry ($k=k^T$) and rigid-body row-sum:',
          latex: 'k_{12}=k_{21}=38400,\\qquad \\sum_{\\text{row }1} = 51200 + (-51200) = 0,\\qquad \\det(\\mathbf{k}) = 0\\;(\\text{unrestrained})',
        },
      ],
      answerFa: 'پاسخ نهایی: درایه سختی افقی $k_{XX} = 51200\\;\\text{kN/m}$، درایه کوپل‌شده $k_{XY} = 38400\\;\\text{kN/m}$ و درایه قائم $k_{YY} = 28800\\;\\text{kN/m}$ است. جمع سطرها صفر بوده و تا پیش از افزودن تکیه‌گاه، ماتریس تکین است (آزمایش مستقیم در آزمایشگاه مجازی تب ۱).',
      answerEn: 'Answer: $k_{XX}=51200$, $k_{XY}=38400$, and $k_{YY}=28800\\;\\text{kN/m}$. Matrix is symmetric, satisfies rigid-body row equilibrium, and remains singular prior to boundary restraints.',
    },
    diagramType: 'struct_matrix_assembly',
    diagramCaptionFa: 'تبدیل مختصات عضو مایل $(x\',y\') \\to (X,Y)$ و نگاشت هم‌پوشانی دو عضو در گره مشترک ماتریس کل $[K]$.',
    diagramCaptionEn: 'Local-to-global element rotation $[k]=[T]^T[k\'][T]$ and scatter-add overlap at shared joints in global $[K]$.',
    visualFigures: [
      {
        src: '/images/mechanics/mech_axial_clevis_test.webp',
        titleFa: 'اتصال مفصلی انتهای عضو خرپا و انتقال نیروی محوری خالص در راستای محور عضو',
        titleEn: 'Pinned Clevis Truss Joint Demonstrating Pure Axial Load Path Along Member Axis',
        captionFa:
          'در یک عضو خرپای متصل با پین مفصلی، لنگر خمشی در انتها صفر است و تمام سختی عضو تنها در راستای محور محلی $x\'$ برابر $EA/L$ متمرکز می‌شود.',
        captionEn:
          'A pin-connected truss bar transmits zero end moment, concentrating all local stiffness strictly along axial local DOF $x\'$ with coefficient $EA/L$.',
        kind: 'lab_setup',
      },
      {
        src: '/images/mechanics/mech_combined_bridge_sections.webp',
        titleFa: 'اعضای مرکب و جهت‌گیری متفاوت اعضا در پل‌ها و خرپاهای سازه‌ای',
        titleEn: 'Multi-Oriented Structural Bridge Members Requiring Global Coordinate Transformation',
        captionFa:
          'چون وترهای افقی، قائم‌ها و اعضای قطری پل هر یک زاویه $\\theta$ متفاوتی دارند، ماتریس $[T]^T[k\'][T]$ تمامی سختی‌ها را به یک دستگاه $(X,Y)$ واحد ترجمه می‌کند.',
        captionEn:
          'Horizontal chords, verticals, and inclined diagonals meet at varying angles $\\theta$; congruent transformation $[T]^T[k\'][T]$ rotates all bars into one unified global coordinate frame.',
        kind: 'field_photo',
      },
    ],
    commonMistakesFa: [
      'نوشتن ماتریس تبدیل معکوس هنگام به‌روزرسانی $[k] = [T][k\'][T]^T$ به‌جای $[T]^T[k\'][T]$؛ با قرارداد $\\{d\'\\}=[T]\\{d\\}$ حتماً $[k] = [T]^T[k\'][T]$ صحیح است (برای $\\theta \\neq 0, 90^\\circ$ اشتباه در ترانهاده علامت $cs$ را معکوس می‌کند!).',
      'معکوس گرفتن جهت عضو ($j \\to i$ به‌جای $i \\to j$): گرچه $c^2$ و $s^2$ تغییر نمی‌کنند، اما علامت عضو در بازیابی نیروی داخلی $\\{q\'\\} = [k\'][T]\\{d\\}$ باید با زاویه رفت تعریف‌شده هم‌خوان باشد.',
      'آلودگی واحدها در ماتریس $6\\times 6$ قاب: برای $E$ بر حسب $\\text{GPa}$ و $I$ بر حسب $\\text{cm}^4$، باید $EI\\;(\\text{kN}\\cdot\\text{m}^2) = E_{\\text{GPa}}\\times 10^6 \\times I_{\\text{cm}^4}\\times 10^{-8} = E_{\\text{GPa}} \\cdot I_{\\text{cm}^4} \\times 10^{-2}$ محاسبه شود.',
      'فراموش کردن جمع‌کردن (Scatter-Add) به جای جایگزینی (Overwrite) در خانه‌های مشترک گره میانی؛ خانه‌های مشترک باید مقدار قبلی را حفظ کرده و سختی عضو جدید را به آن اضافه کنند.',
    ],
    commonMistakesEn: [
      'Applying $[T][k\'][T]^T$ instead of $[T]^T[k\'][T]$ when $\\{d\'\\}=[T]\\{d\\}$—this reverses off-diagonal $cs$ signs for inclined bars!',
      'Mixing $c = \\cos\\theta$ orientation between member end numbering ($i\\to j$) and local end force recovery.',
      'Unit mismatch in frame $6\\times 6$ elements between $EA/L$ ($\\text{kN/m}$) and $12EI/L^3$ when $I$ is given in $\\text{cm}^4$ instead of $\\text{m}^4$.',
      'Overwriting instead of adding (`+=`) overlapping joint entries during global $[K]$ Scatter-Add assembly.',
    ],
    practicalNotesFa: [
      'ماتریس سختی تک‌تک اعضا پیش از اعمال تکیه‌گاه‌ها همیشه تکین ($\\det = 0$) است زیرا سازه آزاد در فضا می‌تواند بدون تغییرشکل حرکت صلب کند؛ این خطا نیست بلکه تایید تعادل درونی عضو است.',
      'در یک گره خرپا که فقط اعضای هم‌خط بدون سختی عمود به هم می‌رسند، سختی عرضی گره صفر بوده و در مونتاژ کل باعث تکینگی می‌شود مگر آنکه عضوی با زاویه غیرهم‌خط یا فنر به آن وصل باشد.',
    ],
    practicalNotesEn: [
      'An unrestrained element stiffness matrix is always singular ($\\det[k]=0$) because rigid-body translations/rotations store zero strain energy—this row-sum zero check confirms coding correctness.',
      'Converging strictly collinear truss bars at an unsupported joint leaves zero perpendicular stiffness unless stabilized by another angle or support.',
    ],
    exercises: [
      {
        id: 'ex_mat_1',
        questionFa: 'اگر در مثال ۳–۴–۵ ($L=5\\;\\text{m},\\; EA=400000\\;\\text{kN}$) زاویه عضو از $+36.87^\\circ$ به $-36.87^\\circ$ تغییر کند، کدام درایه‌های ماتریس سختی کلی $[k]$ تغییر علامت می‌دهند؟',
        questionEn: 'If member angle changes from $+36.87^\\circ$ to $-36.87^\\circ$ ($c=+0.8, s=-0.6$), which entries of global $[k]$ change sign?',
        solutionFa: 'مقادیر $c^2=0.64$ و $s^2=0.36$ مثبت می‌مانند؛ اما حاصل‌ضرب $cs = (0.8)(-0.6) = -0.48$ منفی می‌شود؛ پس درایه‌های کوپل‌شده $X\\text{-}Y$ ($\\pm 38400$) تغییر علامت می‌دهند.',
        solutionEn: 'Diagonal terms ($c^2, s^2$) remain positive, while off-diagonal $X\\text{-}Y$ coupling terms ($cs = -0.48$) flip sign to $\\mp 38400\\;\\text{kN/m}$.',
        solutionLatex: 'c^2=0.64,\\; s^2=0.36\\;(\\text{unchanged}),\\qquad cs = (0.8)(-0.6) = -0.48 \\implies k_{12} = -38400\\;\\text{kN/m}',
      },
      {
        id: 'ex_mat_2',
        questionFa: 'در یک عضو قاب دوبعدی به طول $L = 4\\;\\text{m}$ و سختی $EI = 12000\\;\\text{kN}\\cdot\\text{m}^2$، سه درایه خمشی پایه ماتریس سختی محلی ($12EI/L^3$, $6EI/L^2$, $4EI/L$) را با واحد صحیح محاسبه کنید.',
        questionEn: 'For a $4\\;\\text{m}$ 2D frame element with $EI = 12000\\;\\text{kN}\\cdot\\text{m}^2$, compute $12EI/L^3$, $6EI/L^2$, and $4EI/L$.',
        solutionFa: '$12(12000)/64 = 2250\\;\\text{kN/m}$، $6(12000)/16 = 4500\\;\\text{kN}$ و $4(12000)/4 = 12000\\;\\text{kN}\\cdot\\text{m}/\\text{rad}$.',
        solutionEn: '$12EI/L^3 = 2250\\;\\text{kN/m}$, $6EI/L^2 = 4500\\;\\text{kN}$, and $4EI/L = 12000\\;\\text{kN}\\cdot\\text{m/rad}$.',
        solutionLatex: 'k_{22}=\\frac{12(12000)}{64}=2250,\\quad k_{23}=\\frac{6(12000)}{16}=4500,\\quad k_{33}=\\frac{4(12000)}{4}=12000',
      },
    ],
    summaryFa:
      'روش سختی مستقیم تحلیل هر سازه‌ای را به سه گام منظم و ماشینی می‌شکند: تشکیل ماتریس سختی محلی $[k\']$، چرخش به دستگاه کلی با $[k] = [T]^T[k\'][T]$ و جمع‌پذیری در ماتریس کل $[K]$ با نگاشت درجات آزادی گره‌ها.',
    summaryEn:
      'Direct Stiffness Analysis standardizes structural modeling into three systematic steps: local element formulation $[k\']$, orthogonal rotation $[k]=[T]^T[k\'][T]$, and connectivity-mapped Scatter-Add assembly into global $[K]$.',
    references: [
      'Kassimali, A. Matrix Analysis of Structures — Coordinate Transformations & Planar Truss/Frame Stiffness Matrices.',
      'McGuire, W., Gallagher, R. H., & Ziemian, R. D. (2000). Matrix Structural Analysis (2nd Ed.), Chapters 3–4.',
      'Przemieniecki, J. S. Theory of Matrix Structural Analysis — Element Stiffness & Transformation Matrices.',
    ],
    recommendedCalcId: 'frame_2d',
    academicExt: {
      lastReviewedDate: FAC02_LAST_SCIENTIFIC_REVIEW,
      standardDisclaimerFa:
        'این درسنامه تحلیل خطی الاستیک ماتریسی در مختصات کوچک (تئوری مرتبه اول، مباحث ۵۳–۵۷، ۶۱ و ۶۴ نقشه راه) را آموزش می‌دهد و جایگزین کنترل‌های طراحی و ناپایداری غیرخطی آیین‌نامه‌ها نیست.',
      standardDisclaimerEn:
        'Educational linear-elastic matrix structural analysis module (Topics 53–57, 61, 64). Nonlinear geometry ($P\\text{-}\\Delta$) and member capacity checks must follow design codes.',
      interactiveSandboxType: 'matrix_stiffness_lab',
      interactiveSandboxDefaultTab: 'element_transform',
      beforeYouStartPrereqs: [
        {
          id: 'pre_mat_transpose',
          conceptFa: 'تفاوت ترانهاده $[T]^T$ در تبدیل نیروها و تغییرمکان‌ها',
          conceptEn: 'Why Global Stiffness Uses $[T]^T[k\'][T]$ Instead of $[T][k\'][T]^T$',
          quickCheckFa: 'اگر $\\{d\'\\} = [T]\\{d\\}$ باشد، آیا برای تبدیل $[k\']$ به مختصات کلی باید از چپ در $[T]^T$ ضرب کنیم یا $[T]$؟',
          quickCheckEn: 'Given $\\{d\'\\} = [T]\\{d\\}$, does work invariance produce $[T]^T[k\'][T]$ or $[T][k\'][T]^T$?',
          remedialTitleFa: 'مرور سریع: هم‌ارزی کار مجازی داخلی',
          remedialTitleEn: 'Quick Refresher: Work Equivalence Derivation',
          remedialBodyFa:
            'چون کار داخلی در هر دو دستگاه برابر است ($\\{d\\}^T\\{q\\} = \\{d\'\\}^T\\{q\'\\}$)، با جایگذاری $\\{d\'\\}^T = \\{d\\}^T[T]^T$ داریم $\\{d\\}^T\\{q\\} = \\{d\\}^T([T]^T[k\'][T])\\{d\\}$؛ پس $[k] = [T]^T[k\'][T]$ دقیقاً درست است.',
          remedialBodyEn:
            'Equating scalar virtual work $\\{d\\}^T\\{q\\} = \\{d\'\\}^T\\{q\'\\} = (\\{d\\}^T[T]^T)([k\'][T]\\{d\\})$ directly forces $[k] = [T]^T[k\'][T]$.',
          remedialLatex: '\\mathbf{k} = \\mathbf{T}^T \\mathbf{k}\' \\mathbf{T},\\qquad \\mathbf{T}^{-1} = \\mathbf{T}^T',
        },
        {
          id: 'pre_mat_units',
          conceptFa: 'یکسان‌سازی واحدهای $E$ (GPa)، $A$ ($\\text{cm}^2$) و $I$ ($\\text{cm}^4$) در ماتریس $[k]$',
          conceptEn: 'Consistent Units for E (GPa), A (cm²), and I (cm⁴)',
          quickCheckFa: 'برای $E = 200\\;\\text{GPa}$ و $A = 20\\;\\text{cm}^2$، سختی محوری $EA$ بر حسب $\\text{kN}$ کدام است: $4000$ یا $400000\\;\\text{kN}$؟',
          quickCheckEn: 'For $E = 200\\;\\text{GPa}$ and $A = 20\\;\\text{cm}^2$, does $EA$ equal $4000\\;\\text{kN}$ or $400000\\;\\text{kN}$?',
          remedialTitleFa: 'مرور سریع: تبدیل به کیلونیوتن و متر',
          remedialTitleEn: 'Quick Refresher: Convert GPa and cm² to kN and m',
          remedialBodyFa:
            'هر $1\\;\\text{GPa} = 10^6\\;\\text{kN/m}^2$ و هر $1\\;\\text{cm}^2 = 10^{-4}\\;\\text{m}^2$ است؛ بنابراین $EA = (200\\times 10^6)(20\\times 10^{-4}) = 200\\times 20\\times 10^2 = 400000\\;\\text{kN}$.',
          remedialBodyEn:
            'Since $1\\;\\text{GPa}=10^6\\;\\text{kN/m}^2$ and $1\\;\\text{cm}^2=10^{-4}\\;\\text{m}^2$, $EA = 200\\times 20\\times 100 = 400000\\;\\text{kN}$.',
          remedialLatex: 'EA = E_{\\text{GPa}} \\cdot A_{\\text{cm}^2} \\times 10^2\\;(\\text{kN}),\\qquad EI = E_{\\text{GPa}} \\cdot I_{\\text{cm}^4} \\times 10^{-2}\\;(\\text{kN}\\cdot\\text{m}^2)',
        },
      ],
      formulaDetails: [
        {
          formulaIndex: 0,
          derivationFa:
            'در یک میله دوگرهی بدون بار میانی، کرنش ثابت $\\varepsilon = (u_2\'-u_1\')/L$ و نیروی محوری $N = EA\\varepsilon$ است. با اعمال $[T]$ که فقط بر تغییرمکان‌های $(u_X, u_Y)$ اثر می‌گذارد ($u\' = c\\,u_X + s\\,u_Y$)، ضرب سه ماتریس $[T]^T[k\'][T]$ فرمول بسته $4\\times 4$ بر حسب $c^2, cs, s^2$ را می‌دهد.',
          derivationEn:
            'Uniform axial strain $\\varepsilon=(u_2\'-u_1\')/L$ gives $4\\times 4$ local $[k\']$. Multiplying $[T]^T[k\'][T]$ with $u\'=c\\,u_X + s\\,u_Y$ collapses cleanly into the closed-form $c^2, cs, s^2$ block matrix.',
          assumptionsFa: [
            'عضو منشوری مستقیم با مفصل‌های ایده‌آل بدون اصطکاک در دو انتها',
            'بارگذاری فقط در گره‌ها و رفتار خطی–کشسان بدون کمانش موضعی',
          ],
          assumptionsEn: [
            'Prismatic straight bar with frictionless pins and purely nodal forces',
            'Linear-elastic response without local member buckling',
          ],
          limitationsFa: [
            'ماتریس $4\\times 4$ خرپا هیچ سختی خمشی ندارد؛ اتصال عضو خرپا به گرهی با بار خارج‌ازگره مجاز نیست',
          ],
          limitationsEn: [
            'Carries zero flexural stiffness; mid-span loads require frame elements or nodal resolution',
          ],
          standardBasis: 'Direct Stiffness Method — 2D Truss Element (Topics 54–56, 61)',
        },
        {
          formulaIndex: 1,
          derivationFa:
            'توابع درون‌یاب خطی برای تغییرشکل محوری $u\'(x)$ و چندجمله‌ای درجه سه هرمیت برای خیز جانبی $v\'(x)$ همراه با قانون هوک و انرژی کرنشی $U = \\frac{1}{2}\\int (EA u\'_x{}^2 + EI v\'_{xx}{}^2)dx$ مستقیماً ضرایب دقیق $EA/L$ و $12EI/L^3, 6EI/L^2, 4EI/L, 2EI/L$ را تولید می‌کنند (هم‌ارز دقیق با روش شیب و افت!).',
          derivationEn:
            'Linear axial and cubic Hermite bending interpolations evaluated in strain energy $U=\\frac{1}{2}\\int(EA u\'_x{}^2 + EI v\'_{xx}{}^2)dx$ produce exact $6\\times 6$ Euler–Bernoulli coefficients—identical to Slope-Deflection.',
          assumptionsFa: [
            'تیر اویلر–برنولی (صرف‌نظر از تغییرشکل برشی $GA_s$)؛ تغییرمکان‌های کوچک',
          ],
          assumptionsEn: [
            'Euler–Bernoulli beam theory (negligible transverse shear distortion); small rotations',
          ],
          limitationsFa: [
            'برای تیرهای بسیار عمیق ($L/h < 5$) باید اثر برش تیموشنکو اضافه شود',
          ],
          limitationsEn: [
            'Deep beams ($L/h<5$) require Timoshenko shear-deformable formulations',
          ],
          standardBasis: '2D Frame Stiffness Formulation & Slope-Deflection Equivalence (Topics 54, 62)',
        },
        {
          formulaIndex: 2,
          derivationFa:
            'اصل کمینه انرژی پتانسیل کل ($\\Pi = \\sum U^{(e)} - \\{d\\}^T\\{F\\}$) نشان می‌دهد انرژی کل برابر جمع اسکالر انرژی همه اعضا است؛ لذا مشتق دوم آن یعنی ماتریس سختی کل $[K]$ نیز دقیقاً برابر جمع ماتریس‌های عضوهای گسترش‌یافته در درجات آزادی متناظر است.',
          derivationEn:
            'Total strain energy sums scalar element energies ($U=\\sum \\frac{1}{2}\\{d_e\\}^T[k^{(e)}]\\{d_e\\}$), proving mathematically that global $[K]$ is the connectivity-mapped sum of member stiffness matrices.',
          assumptionsFa: [
            'سازگاری تغییرمکان در گره‌ها (پیوستگی جابه‌جایی‌های مشترک در اتصال صلب یا مفصلی)',
          ],
          assumptionsEn: [
            'Nodal displacement compatibility across shared joints',
          ],
          limitationsFa: [
            'در تغییرمکان‌های بزرگ هندسی ($P\\text{-}\\Delta$) ماتریس سختی هندسی $[K_g]$ نیز به $[K]$ افزوده می‌شود',
          ],
          limitationsEn: [
            'Second-order geometry adds $[K_g]$ proportional to member axial loads (Phase 9)',
          ],
          standardBasis: 'Direct Stiffness Global Scatter-Add Theorem (Topic 57)',
        },
      ],
      physicalInterpretationFa:
        'هر سطر ماتریس سختی کل $[K]$ یک معادله تعادل گرهی ($\\sum F_X=0, \\sum F_Y=0, \\sum M_Z=0$) است. در یک گره که دو عضو مایل به آن وصل می‌شوند، ضرایب $k_{XX}$ با هم جمع می‌شوند زیرا هر دو عضو هنگام حرکت گره به سمت راست مقاومت موازی نشان می‌دهند — مثل دو فنر موازی!',
      physicalInterpretationEn:
        'Each row of $[K]$ is literally one joint equilibrium equation ($\\sum F_X=0, \\sum F_Y=0, \\sum M=0$). Where two bars meet, stiffness entries add because both bars act like parallel springs resisting motion at that shared joint.',
      methodComparisonFa:
        'برخلاف روش گره‌ها در استاتیک (که فقط در خرپاهای معین $D_s=0$ کار می‌کند و برای هر نامعینی شکست می‌خورد)، مونتاژ ماتریس $[K]$ بین خرپای معین ($D_s=0$) و خرپای با ۱۰ درجه نامعینی هیچ فرقی نمی‌گذارد و دقیقاً با همان ۵ خط کد حل می‌شود.',
      methodComparisonEn:
        'Whereas Method of Joints fails as soon as $D_s > 0$, DSM Scatter-Add solves determinate and highly indeterminate ($D_s = 10+$) trusses and frames uniformly with the exact same algorithm.',
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'مثال سطح ۱ (مقدماتی): چرخش ماتریس سختی یک میله از $0^\\circ$ به $90^\\circ$',
          levelEn: 'Level 1 (Basic): Inspecting Element Stiffness at $0^\\circ$ vs. $90^\\circ$',
          standardBasisFa: 'مباحث ۵۴ تا ۵۶ — تبدیل متعامد عضو قائم و افقی',
          standardBasisEn: 'Topics 54–56 — Cardinal Orthogonal Rotations',
          titleFa: 'بررسی انتقال سختی $EA/L$ از محور $u_X$ به $u_Y$ با چرخش $90^\\circ$',
          titleEn: 'Transfer of $EA/L$ from $u_X$ to $u_Y$ Under $90^\\circ$ Rotation',
          givenFa: 'عضو خرپا با $EA/L = 100000\\;\\text{kN/m}$ در زاویه $\\theta = 90^\\circ$ (عمودی به سمت بالا).',
          givenEn: 'Truss bar with $EA/L = 100000\\;\\text{kN/m}$ oriented vertically at $\\theta = 90^\\circ$.',
          assumptionsFa: ['عضو دوگرهی بدون تغییرمکان بزرگ'],
          assumptionsEn: ['Linear 2-node axial element'],
          steps: [
            {
              fa: 'گام ۱: محاسبه کسینوس و سینوس زاویه قائم:',
              en: 'Step 1: Direction cosines for $\\theta = 90^\\circ$:',
              latex: 'c = \\cos 90^\\circ = 0,\\qquad s = \\sin 90^\\circ = 1',
            },
            {
              fa: 'گام ۲: تشکیل $[k]$ و مشاهده صفرشدن تمام درایه‌های $u_X$:',
              en: 'Step 2: Substitute into $[k]$ and observe $u_X$ columns vanish:',
              latex: '\\mathbf{k} = 100000\\begin{bmatrix} 0 & 0 & 0 & 0 \\\\ 0 & 1 & 0 & -1 \\\\ 0 & 0 & 0 & 0 \\\\ 0 & -1 & 0 & 1 \\end{bmatrix}\\;\\text{kN/m}',
            },
          ],
          answerFa: 'عضو عمودی تنها در راستای قائم $(u_{1Y}, u_{2Y})$ سختی دارد و هیچ مقاومتی در برابر حرکت افقی کوچک از خود نشان نمی‌دهد.',
          answerEn: 'A vertical truss bar carries stiffness exclusively along vertical $(u_{1Y}, u_{2Y})$ DOFs with zero lateral resistance.',
        },
        {
          level: 'intermediate',
          levelFa: 'مثال سطح ۲ (متوسط): مونتاژ کامل و حل خرپای ۲ عضوی $6\\times 6$ (مطابق آزمایشگاه تب ۲)',
          levelEn: 'Level 2 (Intermediate): Full $6\\times 6$ Assembly & Solution of 2-Bar Truss',
          standardBasisFa: 'مباحث ۵۷ تا ۶۱ — مونتاژ و تفکیک گره آزاد',
          standardBasisEn: 'Topics 57–61 — Global Assembly, Partitioning & Exact Verification',
          titleFa: 'مونتاژ ماتریس $[K]_{6\\times 6}$ و حل تغییرمکان گره C در خرپای A–B–C',
          titleEn: 'Assemble Global $[K]_{6\\times 6}$ and Solve Joint C Displacements for Truss A–B–C',
          givenFa: 'گره $A(0,0)$ و گره $B(0,3)$ مفصلی‌اند؛ گره آزاد $C(4,0)$ تحت بار $P_x = +40\\;\\text{kN}$ و $P_y = -60\\;\\text{kN}$ قرار دارد. $E=200\\;\\text{GPa}$ و $A_1=A_2=20\\;\\text{cm}^2$ ($EA=400000\\;\\text{kN}$).',
          givenEn: 'Pins at $A(0,0)$ and $B(0,3\\;\\text{m})$; free joint $C(4\\;\\text{m},0)$ carries $P_x=+40\\;\\text{kN}, P_y=-60\\;\\text{kN}$ ($EA=400000\\;\\text{kN}$).',
          assumptionsFa: ['مفصل‌های ایده‌آل؛ بدون فنر تکیه‌گاهی ($k_s=0$)'],
          assumptionsEn: ['Frictionless pins; no support spring ($k_s=0$)'],
          steps: [
            {
              fa: 'گام ۱: عضو ۱ ($A\\to C$، افقی $L_1=4\\;\\text{m}, \\theta_1=0^\\circ$) با نگاشت $[1,2,5,6]$ و عضو ۲ ($B\\to C$، مایل $L_2=5\\;\\text{m}, \\theta_2=-36.87^\\circ$) با نگاشت $[3,4,5,6]$:',
              en: 'Step 1: Member 1 ($A\\to C, L_1=4, \\theta_1=0^\\circ$, map $[1,2,5,6]$) and Member 2 ($B\\to C, L_2=5, \\theta_2=-36.87^\\circ$, map $[3,4,5,6]$):',
              latex: 'k^{(1)}_{CC} = \\begin{bmatrix} 100000 & 0 \\\\ 0 & 0 \\end{bmatrix}, \\qquad k^{(2)}_{CC} = \\begin{bmatrix} 51200 & -38400 \\\\ -38400 & 28800 \\end{bmatrix}',
            },
            {
              fa: 'گام ۲: مونتاژ Scatter-Add در درجات آزاد گره آزاد $C$ ($[K_{ff}] = k^{(1)}_{CC} + k^{(2)}_{CC}$):',
              en: 'Step 2: Scatter-Add at free node $C$ ($[K_{ff}] = k^{(1)}_{CC} + k^{(2)}_{CC}$):',
              latex: '\\begin{bmatrix} 151200 & -38400 \\\\ -38400 & 28800 \\end{bmatrix}\\begin{bmatrix} u_{Cx} \\\\ u_{Cy} \\end{bmatrix} = \\begin{bmatrix} 40 \\\\ -60 \\end{bmatrix}',
            },
            {
              fa: 'گام ۳: حل دستگاه $2\\times 2$ و بازیابی نیروی محوری اعضا:',
              en: 'Step 3: Solve $2\\times 2$ system and recover axial member forces:',
              latex: 'u_{Cx} = -0.400\\;\\text{mm},\\quad u_{Cy} = -2.617\\;\\text{mm}, \\qquad N_1 = -40.0\\;\\text{kN}\\;(C),\\; N_2 = +100.0\\;\\text{kN}\\;(T)',
            },
          ],
          answerFa: 'تغییرمکان افقی $-0.400\\;\\text{mm}$ و قائم $-2.617\\;\\text{mm}$ بوده و دقیقاً با `solveFrame2D` (اختلاف صفر) و روش گره‌ها برابر است.',
          answerEn: '$u_{Cx}=-0.400\\;\\text{mm}, u_{Cy}=-2.617\\;\\text{mm}$ ($N_1=-40\\;\\text{kN}, N_2=+100\\;\\text{kN}$), matching `solveFrame2D` identically.',
        },
        {
          level: 'advanced',
          levelFa: 'مثال سطح ۳ (پیشرفته): ماتریس سختی عضو خرپای فضایی سه بعدی ($6\\times 6$، مبحث ۶۴)',
          levelEn: 'Level 3 (Advanced): 3D Space Truss Element Matrix ($6\\times 6$, Topic 64)',
          standardBasisFa: 'مبحث ۶۴ — بسط کسینوس‌های هادی به فضای سه‌بعدی',
          standardBasisEn: 'Topic 64 — Extension to 3D Direction Cosines $(l,m,n)$',
          titleFa: 'محاسبه درایه‌های بلوک ماتریس سختی یک مهاربند فضایی بین $(0,0,0)$ و $(3,4,12)$',
          titleEn: 'Compute Global Stiffness Sub-Block for 3D Space Brace from $(0,0,0)$ to $(3,4,12)$',
          givenFa: 'یک عضو خرپای سه‌بعدی از مبدأ به گره $(3, 4, 12)\\;\\text{m}$ با سختی محوری $EA = 260000\\;\\text{kN}$ متصل است.',
          givenEn: 'A 3D truss brace connects $(0,0,0)$ to $(3,4,12)\\;\\text{m}$ with $EA = 260000\\;\\text{kN}$.',
          assumptionsFa: ['عضو مفصلی فضایی با ۳ درجه آزادی انتقالی در هر گره ($6\\times 6$)'],
          assumptionsEn: ['Space truss bar with 3 translations per node ($6\\times 6$ system)'],
          steps: [
            {
              fa: 'گام ۱: محاسبه طول فضایی $L$ و کسینوس‌های هادی $(l, m, n)$:',
              en: 'Step 1: Space length $L$ and direction cosines $(l, m, n)$:',
              latex: 'L = \\sqrt{3^2+4^2+12^2} = 13.0\\;\\text{m},\\quad l=\\frac{3}{13},\\; m=\\frac{4}{13},\\; n=\\frac{12}{13},\\quad \\frac{EA}{L} = 20000\\;\\text{kN/m}',
            },
            {
              fa: 'گام ۲: تشکیل زیربلوک $3\\times 3$ سختی فضایی $[k_{11}] = \\frac{EA}{L}[\\mathbf{u}\\mathbf{u}^T]$:',
              en: 'Step 2: Form $3\\times 3$ stiffness sub-block $[k_{11}] = \\frac{EA}{L}\\mathbf{n}\\mathbf{n}^T$:',
              latex: '\\mathbf{k}_{11} = \\frac{20000}{169}\\begin{bmatrix} 9 & 12 & 36 \\\\ 12 & 16 & 48 \\\\ 36 & 48 & 144 \\end{bmatrix} = \\begin{bmatrix} 1065.1 & 1420.1 & 4260.4 \\\\ 1420.1 & 1893.5 & 5680.5 \\\\ 4260.4 & 5680.5 & 17041.4 \\end{bmatrix}\\;\\frac{\\text{kN}}{\\text{m}}',
            },
          ],
          answerFa: 'بلوک‌های سه‌تایی ماتریس $6\\times 6$ فضایی برابر $[k_{11}, -k_{11}; -k_{11}, k_{11}]$ بوده و برای مطالعه قاب فضایی $12\\times 12$ به درس `SA-207` متصل است.',
          answerEn: 'Global $6\\times 6$ truss stiffness is $[\\mathbf{k}_{11}, -\\mathbf{k}_{11}; -\\mathbf{k}_{11}, \\mathbf{k}_{11}]$, scaling cleanly to $12\\times 12$ space frames in `SA-207`.',
        },
      ],
      caseStudies: [
        {
          id: 'cs_matrix_truss_connectivity',
          titleFa: 'مطالعه موردی: خطای شماره‌گذاری درجات آزادی گره‌ها در مدل ماتریسی خرپای پل',
          titleEn: 'Case Study: Diagnosing Connectivity Mapping Bugs in Matrix Truss Solvers',
          contextFa: 'یک برنامه‌نویس تازه‌کار تحلیل ماتریسی هنگام مونتاژ خرپای پل سه‌گرهی، آرایه نگاشت عضو مایل را به جای گره بالا، به اشتباه به گره دیگر ارجاع می‌دهد.',
          contextEn: 'While coding a matrix truss solver, an engineer accidentally maps an inclined diagonal bar to the wrong joint DOF indices.',
          isHypothetical: true,
          standardBasis: 'روش سختی مستقیم (مباحث ۵۷ و ۶۶) — ممیزی تقارن و تعادل صلب',
          problemFa: 'خروجی عددی با حل دستی تفاوت چشمگیر دارد اما برنامه خطای زمان اجرا نمی‌دهد؛ چگونه با خواص ریاضی ماتریس $[K]$ خطا را قبل از حل دستگاه کشف کنیم؟',
          problemEn: 'The program runs without crashing yet yields nonsensical deflections; how do matrix invariants expose assembly bugs prior to solving?',
          solutionSummaryFa: 'پیش از فراخوانی حل‌گر معادلات خطی، سه کنترل خودکار اجرا می‌شود: (۱) اگر مجموع سطرهای انتقالی در جهت X یا Y در $[K]$ پیش از اعمال تکیه‌گاه صفر نباشد، مونتاژ غلط است؛ (۲) اگر $[K] \\neq [K]^T$ باشد نگاشت متقارن نبوده است؛ (۳) مقایسه دترمینان/رتبه با وجود تک‌گره‌بودن بارگذاری خطای اتصال را فوراً آشکار می‌کند.',
          solutionSummaryEn: 'Pre-solve audits catch assembly defects immediately: (1) unconstrained $[K]$ translational row-sums must vanish; (2) $|K - K^T| = 0$ verifies symmetric mapping; (3) singular `[K_ff]` pivots expose disconnected joints.',
          lessonsLearnedFa: [
            'هرگز خروجی حل‌گر ماتریسی را بدون بررسی تقارن $[K]=[K]^T$ و صفر بودن مجموع سطرهای حرکت صلب نپذیرید.',
            'بخش عمده باگ‌های کدنویسی اجزای محدود نه در انتگرال‌گیری، بلکه در غلط بودن آرایه `dofMap` عضوهاست.',
          ],
          lessonsLearnedEn: [
            'Always assert global symmetry and rigid-body row-sum invariants before solving $[K_{ff}]$.',
            'Most custom FEA coding bugs trace to off-by-one `dofMap` indices rather than element stiffness formulas.',
          ],
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'wt_mat_transform_345',
          level: 'basic',
          titleFa: 'حل تعاملی ۱: درایه سختی کلی عضو مایل $45^\\circ$',
          titleEn: 'Interactive Tutor 1: Global Stiffness Coefficient of a $45^\\circ$ Truss Bar',
          contextFa: 'یک عضو خرپا با $EA/L = 100000\\;\\text{kN/m}$ تحت زاویه $\\theta = 45^\\circ$ قرار دارد ($c = s = \\frac{\\sqrt{2}}{2} \\approx 0.7071$).',
          contextEn: 'A truss bar with $EA/L = 100000\\;\\text{kN/m}$ is inclined at $\\theta = 45^\\circ$ ($c=s=1/\\sqrt{2}$).',
          steps: [
            {
              id: 'wt_m1_s1',
              promptFa: 'گام ۱: مقدار درایه قطری $k_{11} = (EA/L)\\cos^2(45^\\circ)$ بر حسب $\\text{kN/m}$ چند است؟',
              promptEn: 'Step 1: Compute diagonal global stiffness entry $k_{11} = (EA/L)\\cos^2(45^\\circ)$ in $\\text{kN/m}$:',
              inputType: 'number',
              unit: 'kN/m',
              expectedNumber: 50000,
              tolerance: 500,
              hintFa: '$\\cos^2(45^\\circ) = (1/\\sqrt{2})^2 = 0.5$.',
              hintEn: 'Recall $\\cos^2(45^\\circ) = 0.5$.',
              simplerExampleFa: 'برای $\\theta=0^\\circ$ داریم $c^2=1$ (سختی افقی ۱۰۰٪)، ولی در $45^\\circ$ سختی بین $X$ و $Y$ نصف–نصف تقسیم می‌شود!',
              simplerExampleEn: 'At $45^\\circ$, axial stiffness splits $50\\%\\text{–}50\\%$ between $X$ and $Y$.',
              deeperNoteFa: 'مجموع $k_{XX}+k_{YY} = (EA/L)(c^2+s^2) = EA/L = 100000$ همواره مستقل از زاویه $\\theta$ ثابت می‌ماند (اثر ماتریس یا Trace ثابت است!).',
              deeperNoteEn: 'Notice $k_{XX}+k_{YY} = (EA/L)(c^2+s^2) = EA/L$ is rotationally invariant!',
              remedialNoteFa: '$100000 \\times 0.5 = 50000\\;\\text{kN/m}$.',
              remedialNoteEn: '$100000 \\times 0.5 = 50000\\;\\text{kN/m}$.',
              misconceptions: [
                {
                  matchValue: 70710,
                  feedbackFa: 'شما در $\\cos 45^\\circ = 0.7071$ ضرب کردید نه در $\\cos^2(45^\\circ) = 0.5$! فرمول $[T]^T[k\'][T]$ توان دوم دارد.',
                  feedbackEn: 'You multiplied by $\\cos 45^\\circ$ rather than $\\cos^2(45^\\circ)=0.5$!',
                },
              ],
              solutionFa: '$k_{11} = 100000 \\times (0.5) = 50000\\;\\text{kN/m}$.',
              solutionEn: '$k_{11} = 100000 \\times 0.5 = 50000\\;\\text{kN/m}$.',
              solutionLatex: 'k_{11} = \\frac{EA}{L}\\cos^2(45^\\circ) = 100000(0.5) = 50000\\;\\text{kN/m}',
            },
          ],
        },
        {
          id: 'wt_mat_scatter_assembly',
          level: 'intermediate',
          titleFa: 'حل تعاملی ۲: جمع‌پذیری سختی گره مشترک در مونتاژ $[K]$',
          titleEn: 'Interactive Tutor 2: Global Scatter-Add at a Shared Joint',
          contextFa: 'در یک گره آزاد، یک میله افقی با $k_{XX}^{(1)} = 100000\\;\\text{kN/m}$ و یک میله مایل با $k_{XX}^{(2)} = 51200\\;\\text{kN/m}$ به هم می‌رسند.',
          contextEn: 'At a free joint, a horizontal bar contributes $k_{XX}^{(1)}=100000\\;\\text{kN/m}$ and an inclined bar contributes $k_{XX}^{(2)}=51200\\;\\text{kN/m}$.',
          steps: [
            {
              id: 'wt_m2_s1',
              promptFa: 'گام ۱: درایه متناظر $K_{XX}$ در ماتریس سختی کل $[K]$ چند $\\text{kN/m}$ است؟',
              promptEn: 'Step 1: What is the assembled global entry $K_{XX}$ at the shared joint ($\\text{kN/m}$)?',
              inputType: 'number',
              unit: 'kN/m',
              expectedNumber: 151200,
              tolerance: 500,
              hintFa: 'اعضای متصل به یک گره مشترک در جهت حرکت گره به‌صورت موازی با هم جمع می‌شوند.',
              hintEn: 'Members sharing a DOF add directly in Scatter-Add assembly.',
              simplerExampleFa: 'دو فنر موازی با سختی ۱۰۰ و ۵۰ سختی معادل ۱۵۰ دارند.',
              simplerExampleEn: 'Parallel springs $100 + 50 = 150$.',
              deeperNoteFa: 'دقیقاً همین عدد $151200$ را در تب ۲ آزمایشگاه مجازی برای مدل خرپای پیش‌فرض مشاهده می‌کنید.',
              deeperNoteEn: 'Verify $K_{55}=151200$ directly in Virtual Lab Tab 2!',
              remedialNoteFa: '$100000 + 51200 = 151200\\;\\text{kN/m}$.',
              remedialNoteEn: '$100000 + 51200 = 151200\\;\\text{kN/m}$.',
              misconceptions: [],
              solutionFa: '$K_{XX} = 100000 + 51200 = 151200\\;\\text{kN/m}$.',
              solutionEn: '$K_{XX} = 100000 + 51200 = 151200\\;\\text{kN/m}$.',
              solutionLatex: 'K_{XX} = k_{XX}^{(1)} + k_{XX}^{(2)} = 151200\\;\\text{kN/m}',
            },
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'tex_mat_concept',
          category: 'conceptual',
          categoryFa: 'مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا اثر ماتریس سختی کلی یک عضو خرپا ($k_{11}+k_{22}$) مستقل از زاویه چرخش $\\theta$ همیشه برابر $EA/L$ باقی می‌ماند؟',
          questionEn: 'Why does the trace $k_{11} + k_{22}$ of a 2D truss bar node block remain invariant at $EA/L$ regardless of angle $\\theta$?',
          solutionFa: 'چون تبدیل $[k] = [T]^T[k\'][T]$ یک تبدیل تشابه متعامد است ($[T]^T = [T]^{-1}$)، مقادیر ویژه و اثر (Trace) ماتریس تحت دوران تغییر نمی‌کنند؛ به‌عبارت مثلثاتی $(EA/L)(c^2+s^2) = EA/L$.',
          solutionEn: 'Because $[T]$ is orthogonal ($[T]^T=[T]^{-1}$), eigenvalues and matrix trace are rotation-invariant: $(EA/L)(\\cos^2\\theta + \\sin^2\\theta) = EA/L$.',
        },
        {
          id: 'tex_mat_numerical',
          category: 'numerical',
          categoryFa: 'محاسباتی',
          categoryEn: 'Numerical',
          questionFa: 'یک میله افقی به طول $L=4\\;\\text{m}$ و سختی $EA = 200000\\;\\text{kN}$ با جابه‌جایی‌های انتهایی $u_{1X} = 0,\\; u_{2X} = +2.0\\;\\text{mm}$ تحت کشش است. نیروی محوری عضو را از فرمول ماتریسی محاسبه کنید.',
          questionEn: 'A $4\\;\\text{m}$ horizontal bar ($EA=200000\\;\\text{kN}$) undergoes end displacements $u_{1X}=0, u_{2X}=+2.0\\;\\text{mm}$. Compute axial tension $N$.',
          solutionFa: 'سختی $EA/L = 50000\\;\\text{kN/m}$ و $u_{2X} = 0.002\\;\\text{m}$ است؛ پس $N = (EA/L)(u_{2X}-u_{1X}) = 50000(0.002) = +100.0\\;\\text{kN}$ کشش.',
          solutionEn: '$EA/L = 50000\\;\\text{kN/m}$ times $\\Delta = 0.002\\;\\text{m}$ yields $N = +100.0\\;\\text{kN}$ (Tension).',
          solutionLatex: 'N = \\frac{200000}{4}(0.002 - 0) = +100.0\\;\\text{kN}',
        },
        {
          id: 'tex_mat_combined',
          category: 'combined',
          categoryFa: 'ترکیبی (۳ بعدی)',
          categoryEn: 'Combined (3D Truss)',
          questionFa: 'در یک گره خرپای فضایی ($3\\times 3$) یک عضو در راستای محور $Z$ عمودی است ($l=0, m=0, n=1$) و سختی محوری $EA/L = 50000\\;\\text{kN/m}$ دارد. زیربلوک سختی $3\\times 3$ این عضو در آن گره را بنویسید.',
          questionEn: 'Write the $3\\times 3$ nodal stiffness block for a purely vertical 3D truss bar ($l=0, m=0, n=1$) with $EA/L=50000\\;\\text{kN/m}$.',
          solutionFa: 'تنها درایه $k_{zz} = n^2(EA/L) = 50000\\;\\text{kN/m}$ غیرصفر بوده و باقی ۸ درایه صفر هستند.',
          solutionEn: 'Only $k_{zz} = 50000\\;\\text{kN/m}$ is non-zero; all $X, Y$ entries vanish.',
          solutionLatex: '\\mathbf{k}_{11} = \\begin{bmatrix} 0 & 0 & 0 \\\\ 0 & 0 & 0 \\\\ 0 & 0 & 50000 \\end{bmatrix}\\;\\text{kN/m}',
        },
        {
          id: 'tex_mat_quiz',
          category: 'quiz',
          categoryFa: 'آزمون ۴ گزینه‌ای',
          categoryEn: 'Multiple Choice',
          questionFa: 'در تبدیل ماتریس سختی عضو قاب دوبعدی $6\\times 6$ از مختصات محلی به کلی ($\\mathbf{k} = \\mathbf{T}^T\\mathbf{k\'}\\mathbf{T}$)، درایه‌های مربوط به دوران گره‌ها ($T_{33}$ و $T_{66}$) در ماتریس $[T]$ چه مقداری دارند؟',
          questionEn: 'In the $6\\times 6$ 2D frame rotation matrix $[T]$, what value do the rotational diagonal entries $T_{33}$ and $T_{66}$ take?',
          optionsFa: [
            'همواره برابر $1$ هستند زیرا دوران حول محور عمود بر صفحه ($Z$) تحت چرخش در صفحه ثابت می‌ماند',
            'برابر $\\cos\\theta$ هستند',
            'برابر $\\sin\\theta$ هستند',
          ],
          optionsEn: [
            'Always $1$, because in-plane rotation $\\theta_z$ about the out-of-plane Z axis is invariant under 2D coordinate rotation',
            'Equal to $\\cos\\theta$',
            'Equal to $\\sin\\theta$',
          ],
          correctIndex: 0,
          solutionFa: 'در صفحه $X\\text{-}Y$ چرخش محورهای محلی حول محور $Z$ رخ می‌دهد؛ پس زاویه دوران حول محور $Z$ ($\\theta_z\' = \\theta_z$) بدون تغییر می‌ماند ($T_{33}=T_{66}=1$).',
          solutionEn: 'Because rotation occurs about the Z axis, $\\theta_z\' = \\theta_z$, yielding $T_{33}=T_{66}=1$.',
          solutionLatex: '\\theta\'_i = \\theta_i \\implies T_{33} = T_{66} = 1',
        },
      ],
      glossaryAdditions: [
        { termFa: 'روش سختی مستقیم (DSM)', termEn: 'Direct Stiffness Method', symbol: '[K]{d}={F}', noteFa: 'الگوریتم مدرن مونتاژ ماتریسی مبتنی بر درجات آزادی گره‌ها', noteEn: 'Modern nodal-DOF matrix formulation' },
        { termFa: 'ماتریس سختی محلی', termEn: 'Local Stiffness Matrix', symbol: "[k']", noteFa: 'ماتریس سختی المان در دستگاه مختصات محور خود عضو', noteEn: 'Element stiffness along member axes' },
        { termFa: 'ماتریس تبدیل متعامد', termEn: 'Transformation Matrix', symbol: '[T]', noteFa: 'ماتریس چرخش از مختصات کلی به مختصات محلی ($T^T=T^{-1}$)', noteEn: 'Orthogonal global-to-local rotation matrix' },
        { termFa: 'مونتاژ جمع‌پذیر', termEn: 'Scatter-Add Assembly', symbol: 'K[I,J] += k[a,b]', noteFa: 'جمع زدن سهم اعضای مشترک در خانه‌های هم‌شماره ماتریس کل', noteEn: 'Connectivity-mapped stiffness accumulation' },
        { termFa: 'کسینوس‌های هادی', termEn: 'Direction Cosines', symbol: '(c,s) / (l,m,n)', noteFa: 'نسبت تصویر طول عضو بر محورهای مختصات کلی', noteEn: 'Unit direction vector along member axis' },
        { termFa: 'درجات آزادی گره (DOFs)', termEn: 'Nodal Degrees of Freedom', symbol: 'uX, uY, θZ', noteFa: 'مولفه‌های جابه‌جایی و دوران مستقل در هر گره سازه', noteEn: 'Independent nodal displacement/rotation components' },
      ],
      bibliographyIds: ['bib_kassimali_sa', 'bib_mcguire_msa', 'bib_przemieniecki_matrix', 'bib_ghali_unified', 'bib_hibbeler_sa', 'bib_mit_ocw'],
      qualityRubric: {
        depth25: 25,
        fromZero20: 19,
        examples15: 15,
        practical15: 15,
        refs10: 10,
        practice10: 10,
        ux5: 5,
      },
    },
  },

  f2_stiffness: {
    subtopicId: 'f2_stiffness',
    facultyId: 'fac02',
    code: 'SA-301B',
    titleFa: 'روش سختی مستقیم: اعمال شرایط مرزی، فنرها، قاب و شبکه، و بدشرطی عددی [K]',
    titleEn: 'Direct Stiffness Solution: Partitioning, Springs, Frames & Grids, Recovery & Conditioning',
    prerequisitesFa: [
      'ماتریس سختی المان، تبدیل مختصات $[T]$ و مونتاژ جمع‌پذیر $[K]$ (SA-301A)',
      'مفهوم لنگرهای گیرداری معادل ($FEM$) در تیرها و قاب‌ها (SA-203)',
      'تحلیل سازه‌های تیر/قاب و سختی پیچشی سن‌ونان $GJ/L$ (دانشکده ۱)',
    ],
    prerequisitesEn: [
      'Element stiffness, coordinate rotation $[T]$, and Scatter-Add assembly $[K]$ (SA-301A)',
      'Fixed-End Forces/Moments ($FEM$) for member span loads (SA-203)',
      'Beam bending & Saint-Venant torsional rigidity $GJ/L$ (Faculty 1)',
    ],
    learningObjectivesFa: [
      'جداسازی ماتریسی درجات آزادی آزاد از مقید ($[K_{ff}], [K_{fr}], [K_{rf}], [K_{rr}]$) و اعمال نشست‌های تکیه‌گاهی مشخص (مبحث ۵۸)',
      'تشکیل بردار بار گرهی معادل $\\{F_{\\text{ext}}\\} - \\{F_{\\text{FEM}}\\}$ برای بارهای داخل دهانه، حل $\\{d_f\\}$ و بازیابی کامل واکنش‌ها $\\{R\\}$ و نیروهای داخلی اعضا $\\{q\'\\}$ (مباحث ۵۹، ۶۰، ۶۲)',
      'مدل‌سازی تیرها و شبکه‌های مسطح (Planar Grids) شامل کوپل پیچش $GJ/L$ و خمش خارج از صفحه (مبحث ۶۳)',
      'افزودن دقیق سختی فنرهای تکیه‌گاهی و الاستیک به قطر اصلی ماتریس ($K_{ii} \\leftarrow K_{ii} + k_s$) (مبحث ۶۵)',
      'اجرای ممیزی سه‌گانه ($K=K^T$, $\\sum F=0$, $U=W_e$)، درک تجزیه چولسکی $LDL^T$/ذخیره‌سازی نواری و تشخیص بدشرطی عددی $\\kappa([K])$ (مباحث ۶۶–۶۸)',
    ],
    learningObjectivesEn: [
      'Partition global $[K]$ into free/restrained blocks ($[K_{ff}], [K_{rf}]$) and enforce support boundary conditions (Topic 58)',
      'Form equivalent nodal loads $\\{F_{\\text{ext}}\\} - \\{F_{\\text{FEM}}\\}$, solve $\\{d_f\\}$, and recover support reactions $\\{R\\}$ and local end forces $\\{q\'\\}$ (Topics 59, 60, 62)',
      'Extend stiffness matrices to continuous beams and planar grids coupling bending ($EI$) with Saint-Venant torsion ($GJ/L$) (Topic 63)',
      'Incorporate translational/rotational elastic springs cleanly along diagonal DOFs ($K_{ii} \\mathrel{+}= k_s$) (Topic 65)',
      'Audit symmetry, equilibrium & energy balance ($U=W_e$), explain banded Cholesky $LDL^T$ solvers, and diagnose ill-conditioned stiffness ratios $\\kappa([K])$ (Topics 66–68)',
    ],
    introductionFa:
      'مونتاژ ماتریس سختی کل $[K]$ بدون اعمال تکیه‌گاه‌ها هنوز یک ماتریس تکین ($\\det[K]=0$) است؛ در این بخش دوم از تحلیل ماتریسی، گام پایانی حل یک سازه واقعی را تکمیل می‌کنیم: جداسازی درجات آزادی آزاد و مقید، وارد کردن اثر بارهای روی دهانه تیر و قاب با بردار بار معادل گرهی، افزودن فنرهای خاک یا نشیمن الاستیک، بازیابی کامل نمودارهای برش و لنگر اعضا، و سرانجام کشف دام‌های عددی مانند جابه‌جایی‌های کاذب ناشی از اختلاف شدید سختی ($\\kappa([K])$ بالا) یا مکانیسم‌های نزدیک به خط راست.',
    introductionEn:
      'Assembling global $[K]$ leaves a singular matrix until boundary conditions are applied. This second matrix-analysis unit completes the entire solution pipeline: partitioning free vs. restrained DOFs, transforming distributed member loads into equivalent nodal forces, adding elastic spring supports ($+k_s$), recovering reactions and local internal forces, auditing equilibrium/energy invariants, and preventing numerical ill-conditioning and near-mechanism failures.',
    conceptualExplanationFa: [
      '۱) تفکیک بلوکی و اعمال شرایط مرزی (مبحث ۵۸): با شماره‌گذاری یا مرتب‌سازی درجات آزادی به دو دسته «آزاد» ($f$) و «تکیه‌گاهی/مقید» ($r$)، دستگاه کلی به دو بخش زیر تقسیم می‌شود: $[K_{ff}]\\{d_f\\} + [K_{fr}]\\{d_r\\} = \\{F_f\\}$ و $[K_{rf}]\\{d_f\\} + [K_{rr}]\\{d_r\\} = \\{F_r\\} + \\{R_r\\}$. هنگامی که تکیه‌گاه‌ها ثابت‌اند ($\\{d_r\\}=\\mathbf{0}$)، فقط دستگاه کوچک‌تر و معین مثبت $[K_{ff}]\\{d_f\\} = \\{F_f\\}$ را حل می‌کنیم (و در نرم‌افزارها برای گره‌های با نشست $\\Delta_s \\neq 0$، جمله $-[K_{fr}]\\{d_r\\}$ به سمت راست منتقل می‌شود).',
      '۲) بارهای دهانه، بار معادل گرهی و بازیابی نیروها (مباحث ۵۹، ۶۰، ۶۲): در یک قاب دوبعدی وقتی بار گسترده $w$ وسط تیر عمل می‌کند، ابتدا دو سر عضو قفل فرض شده و نیروهای گیرداری محلی $\\{f\'_{\\text{FEM}}\\}$ به دست می‌آید ($wL/2, \\pm wL^2/12$). نیروی معادل گرهی با علامت منفی روی گره عمل می‌کند ($\\{F\\} = \\{F_{\\text{ext}}\\} - \\{F_{\\text{FEM}}\\}$). پس از حل $\\{d_f\\}$، نیروهای داخلی واقعی در دستگاه محلی هر عضو از جمع دو اثر حاصل می‌شود: $\\{q\'\\} = [k\'][T]\\{d_e\\} + \\{f\'_{\\text{FEM}}\\}$ و واکنش‌های تکیه‌گاهی برابر $\\{R_r\\} = [K_{rf}]\\{d_f\\} + \\{F_{\\text{FEM},r}\\} - \\{F_{\\text{ext},r}\\}$ هستند.',
      '۳) تیرهای پیوسته و شبکه‌های مسطح Planar Grids (مبحث ۶۳): اگر تیرها در صفحه افقی $X\\text{-}Z$ متقاطع باشند (مثلاً شبکه پل با بار ثقلی $Y$)، هر گره دارای ۳ درجه آزادی خارج از صفحه است: جابه‌جایی قائم $w$، دوران خمشی $\\theta_x$ و دوران پیچشی $\\theta_z$؛ در این حالت ماتریس محلی $6\\times 6$ بوده و علاوه بر $12EI/L^3, 6EI/L^2, 4EI/L$ شامل درایه‌های پیچشی $\\pm GJ/L$ روی دو انتها است.',
      '۴) فنرهای الاستیک و تکیه‌گاه ارتجاعی (مبحث ۶۵): یک فنر خطی تکیه‌گاهی با سختی $k_s$ در جهت یک درجه آزادی آزاد $i$ هیچ عضوی را تغییر نمی‌دهد و فقط انرژی پتانسیل $\\frac{1}{2}k_s d_i^2$ اضافه می‌کند؛ بنابراین در روش سختی کافی است مقدار $+k_s$ را مستقیماً روی درایه قطری $K_{ii}$ جمع کنید (دقیقاً مشابه رفتار `support: "spring"` در `solveFrame2D`)!',
      '۵) حل‌گرهای سیستم بزرگ، چولسکی و بدشرطی عددی (مباحث ۶۶–۶۸): به دلیل تقارن و مثبت معین بودن $[K_{ff}]$، نرم‌افزارهای مهندسی به جای وارون‌سازی کامل $[K]^{-1}$ از تجزیه چولسکی ($[K] = [L][D][L]^T$) و ذخیره‌سازی نواری/پروفایلی (Banded/Skyline) استفاده می‌کنند که حافظه را از $O(N^2)$ به $O(N\\cdot b)$ می‌رساند. با این حال، اگر اعضای بسیار صلب ($k=10^{10}$) در کنار اعضای بسیار نرم ($k=10^2$) قرار گیرند، عدد شرطی $\\kappa([K]) = \\lambda_{\\max}/\\lambda_{\\min} \\sim 10^8$ شده و در محاسبات IEEE-754 ممیز شناور حدود ۸ رقم اعشار از ۱۶ رقم دقت از دست می‌رود!',
    ],
    conceptualExplanationEn: [
      '1) Block Partitioning & Boundary Conditions (Topic 58): Reordering free ($f$) and restrained ($r$) DOFs partitions equilibrium into $[K_{ff}]\\{d_f\\}+[K_{fr}]\\{d_r\\}=\\{F_f\\}$ and $[K_{rf}]\\{d_f\\}+[K_{rr}]\\{d_r\\}=\\{F_r\\}+\\{R_r\\}$. Fixed supports ($\\{d_r\\}=0$) reduce solving purely to symmetric positive-definite $[K_{ff}]$; nonzero settlements shift $-[K_{fr}]\\{d_r\\}$ cleanly to the RHS.',
      '2) Equivalent Nodal Loads & Internal Force Recovery (Topics 59–60, 62): Distributed loads inside a frame span generate Fixed-End Forces $\\{f\'_{\\text{FEM}}\\}$, entering global equilibrium with negative sign ($\\{F_{\\text{ext}}\\} - \\{F_{\\text{FEM}}\\}$). Back-substitution yields exact local member end forces $\\{q\'\\} = [k\'][T]\\{d_e\\} + \\{f\'_{\\text{FEM}}\\}$ and support reactions $\\{R_r\\}$.',
      '3) Continuous Beams & Planar Grids (Topic 63): A planar horizontal grid loaded perpendicular to its plane carries $3$ DOFs per joint (out-of-plane translation $v_y$, flexural rotation, and torsional twist), coupling $EI$ bending matrices cleanly with Saint-Venant torsion $\\pm GJ/L$.',
      '4) Elastic Springs & Compliant Supports (Topic 65): An elastic spring support $k_s$ acting along DOF $i$ contributes strain energy $\\frac{1}{2}k_s d_i^2$, simply adding $+k_s$ directly onto diagonal entry $K_{ii}$—matching `solveFrame2D` identically.',
      '5) Banded Cholesky $LDL^T$, Audits & Ill-Conditioning (Topics 66–68): Because $[K_{ff}]$ is sparse, symmetric, and positive definite, production solvers avoid $[K]^{-1}$ and apply banded/skyline Cholesky $LDL^T$ factorization. Always check symmetry, equilibrium residuals, and $U=W_e$, while keeping stiffness ratios reasonable so $\\kappa([K])=\\lambda_{\\max}/\\lambda_{\\min}$ does not wipe out IEEE-754 significant digits or warn of near-collinear mechanisms.',
    ],
    definitions: [
      {
        termFa: 'ماتریس سختی کاهش‌یافته ($[K_{ff}]$)',
        termEn: 'Partitioned Free-DOF Matrix ($[K_{ff}]$)',
        defFa: 'زیرماتریس سطرها و ستون‌های درجات آزادی آزاد پس از حذف تکیه‌گاه‌های ثابت؛ برای سازه پایدار همواره معین مثبت و معکوس‌پذیر است.',
        defEn: 'Free-DOF submatrix obtained after striking out restrained support rows/columns; strictly symmetric positive definite for stable frames.',
      },
      {
        termFa: 'سهم فنر الاستیک ($K_{ii} \\mathrel{+}= k_s$)',
        termEn: 'Elastic Spring Diagonal Entry ($+k_s$)',
        defFa: 'افزوده شدن مستقیم سختی انتقالی یا چرخشی فنر به درایه قطری درجه آزادی متناظر در ماتریس سختی کل پیش از حل دستگاه.',
        defEn: 'Direct diagonal stiffness contribution $+k_s$ added to DOF $i$ representing soil springs or compliant bearings.',
      },
      {
        termFa: 'تجزیه چولسکی $LDL^T$ و پهنای باند',
        termEn: 'Cholesky $LDL^T$ & Banded Storage',
        defFa: 'تجزیه مثلثی سریع ماتریس متقارن معین مثبت $[K_{ff}]$ بدون نیاز به ریشه‌گیری دوم که ساختار صفرهای بیرون از باند را حفظ کرده و سرعت حل سازه‌های بزرگ را چند برابر می‌کند.',
        defEn: 'Symmetric positive-definite triangular factorization avoiding square roots while preserving banded/skyline sparsity.',
      },
      {
        termFa: 'عدد شرطی ماتریس ($\\kappa([K]) = \\lambda_{\\max}/\\lambda_{\\min}$)',
        termEn: 'Matrix Condition Number ($\\kappa([K])$)',
        defFa: 'نسبت بزرگ‌ترین به کوچک‌ترین مقدار ویژه سختی سازه؛ لگاریتم بر پایه ۱۰ آن تقریباً تعداد ارقام اعشار از دست‌رفته در حساب ممیز شناور ۶۴ بیتی (۱۶ رقم) را نشان می‌دهد.',
        defEn: 'Ratio $\\lambda_{\\max}/\\lambda_{\\min}$; $\\log_{10}(\\kappa)$ estimates decimal precision digits lost during double-precision solving.',
      },
    ],
    formulas: [
      {
        nameFa: 'تفکیک بلوکی دستگاه تعادل، بردار بار معادل و بازیابی نیروهای عضو',
        nameEn: 'Block Partitioning, Equivalent Nodal Loads & Member Recovery',
        latex: '\\begin{bmatrix} K_{ff} & K_{fr} \\\\ K_{rf} & K_{rr} \\end{bmatrix}\\begin{bmatrix} d_f \\\\ d_r \\end{bmatrix} = \\begin{bmatrix} F_f \\\\ F_r + R_r \\end{bmatrix}, \\qquad \\{q\'\\} = [k\'][T]\\{d_e\\} + \\{f\'_{\\text{FEM}}\\}' ,
        symbolsFa: '$d_f$: تغییرمکان‌های آزاد، $d_r$: جابه‌جایی تکیه‌گاهی (معمولاً صفر یا نشست معلوم)، $R_r$: واکنش تکیه‌گاه‌ها، $f\'_{\\text{FEM}}$: بردار نیروهای گیرداری محلی.',
        symbolsEn: '$d_f$: free DOFs, $d_r$: prescribed support DOFs, $R_r$: reactions, $f\'_{\\text{FEM}}$: local fixed-end force vector.',
      },
      {
        nameFa: 'شبکه مسطح (مبحث ۶۳): سختی پیچشی عضو $GJ/L$ و اثر فنر (مبحث ۶۵)',
        nameEn: 'Planar Grid Torsion ($GJ/L$) & Spring Support Addition ($+k_s$)',
        latex: '\\mathbf{k}\'_{\\text{torsion}} = \\frac{GJ}{L}\\begin{bmatrix} +1 & -1 \\\\ -1 & +1 \\end{bmatrix}, \\qquad K_{ii}^{\\text{final}} = \\sum k^{(e)}_{ii} + k_{\\text{spring},i}',
        symbolsFa: '$G$: مدول برشی، $J$: ثابت پیچشی سن‌ونان مقطع، $k_{\\text{spring},i}$: سختی فنر تکیه‌گاهی هم‌راستا با درجه آزادی $i$.',
        symbolsEn: '$G$: shear modulus, $J$: Saint-Venant torsion constant, $k_{\\text{spring},i}$: elastic support stiffness on DOF $i$.',
      },
      {
        nameFa: 'ممیزی تعادل و انرژی و تقریب افت دقت عددی ($\\kappa$)',
        nameEn: 'Energy Balance Audit & Conditioning Precision Loss',
        latex: 'U = \\frac{1}{2}\\mathbf{d}_f^T \\mathbf{K}_{ff}\\mathbf{d}_f = \\frac{1}{2}\\mathbf{d}_f^T \\mathbf{F}_f = W_e, \\qquad \\text{Digits Lost} \\approx \\log_{10}\\kappa(\\mathbf{K}_{ff}) = \\log_{10}\\left(\\frac{\\lambda_{\\max}}{\\lambda_{\\min}}\\right)',
        symbolsFa: 'در محاسبات IEEE-754 double با حدود $16$ رقم معنی‌دار، اگر $\\kappa > 10^8$ شود بیش از نیمی از دقت اعشاری سیستم از دست می‌رود.',
        symbolsEn: 'In 64-bit IEEE-754 arithmetic (~16 digits), $\\kappa([K]) > 10^8$ leaves fewer than 8 reliable digits.',
      },
    ],
    units: [
      { quantityFa: 'سختی فنر انتقالی ($k_s$)', quantityEn: 'Translational Spring $k_s$', siUnit: 'kN/m', noteFa: 'مستقیم با واحد $EA/L$ روی قطر اصلی جمع می‌شود', noteEn: 'Adds directly to translational diagonal $K_{ii}$' },
      { quantityFa: 'سختی پیچشی ($GJ/L$)', quantityEn: 'Torsional Stiffness $GJ/L$', siUnit: 'kN·m / rad', noteFa: 'برای مقطع بسته/مدور بسیار بزرگ‌تر از مقطع باز I-شکل است', noteEn: 'Closed tubes exhibit far higher $J$ than open I-sections' },
      { quantityFa: 'انرژی کرنشی سازه ($U = W_e$)', quantityEn: 'System Strain Energy', siUnit: 'kN·m = kJ', noteFa: 'باید در محدوده $10^{-10}$ با کار خارجی برابر باشد', noteEn: 'Must match external work to machine epsilon' },
      { quantityFa: 'عدد شرطی ($\\kappa$)', quantityEn: 'Condition Number $\\kappa$', siUnit: 'dimensionless', noteFa: 'مقدار ایده آل $\\kappa < 10^4$ و ناحیه خطر $\\kappa > 10^8$', noteEn: 'Healthy $\\kappa < 10^4$; caution/danger $\\kappa > 10^8$' },
    ],
    workedExample: {
      titleFa: 'تحلیل تاثیر تکیه‌گاه فنری ($+k_s$) در خرپای ماتریسی ۲ عضوی و کنترل دقیق واکنش فنر',
      titleEn: 'Matrix Solution of a Spring-Supported 2-Bar Truss ($+k_s$) & Reaction Verification',
      givenFa: 'در همان خرپای ۲ عضوی درس قبل ($K_{ff} = \\begin{bmatrix} 151200 & -38400 \\\\ -38400 & 28800 \\end{bmatrix}\\;\\text{kN/m}$ و بار $P_x=40\\;\\text{kN}, P_y=-60\\;\\text{kN}$ در گره C)، یک تکیه‌گاه فنری قائم به سختی $k_s = 40000\\;\\text{kN/m}$ زیر گره $C$ قرار می‌گیرد.',
      givenEn: 'To the same 2-bar truss ($K_{ff}$ above, $P_x=+40\\;\\text{kN}, P_y=-60\\;\\text{kN}$ at joint $C$), attach a vertical elastic support spring $k_s = 40000\\;\\text{kN/m}$ on DOF $u_{Cy}$.',
      steps: [
        {
          fa: 'گام ۱: افزودن سختی فنر به درایه قطری $K_{66}$ (متناظر با $u_{Cy}$):',
          en: 'Step 1: Add spring stiffness $+k_s$ directly onto diagonal entry $K_{66}$ ($u_{Cy}$):',
          latex: 'K_{66}^{\\text{new}} = 28800 + 40000 = 68800\\;\\text{kN/m} \\implies [K_{ff}^{\\text{new}}] = \\begin{bmatrix} 151200 & -38400 \\\\ -38400 & 68800 \\end{bmatrix}',
        },
        {
          fa: 'گام ۲: حل دستگاه خطی $2\\times 2$ برای تغییرمکان‌های جدید گره $C$:',
          en: 'Step 2: Solve the updated $2\\times 2$ partitioned system:',
          latex: '\\det = 151200(68800) - (-38400)^2 = 8.928\\times 10^9 \\implies u_{Cx} = +0.0502\\;\\text{mm},\\quad u_{Cy} = -0.8441\\;\\text{mm}',
        },
        {
          fa: 'گام ۳: محاسبه نیروی واکنش فنر و درصد بار جذب‌شده توسط فنر:',
          en: 'Step 3: Recover elastic spring reaction and load share:',
          latex: 'R_{\\text{spring},y} = -k_s \\, u_{Cy} = -40000(-0.0008441) = +33.76\\;\\text{kN}\\;(\\uparrow),\\quad \\frac{33.76}{60.0} = 56.3\\%',
        },
      ],
      answerFa: 'پاسخ نهایی: افزودن فنر قائم خیز عمودی گره را از $2.617\\;\\text{mm}$ به $0.844\\;\\text{mm}$ کاهش داده و فنر ۵۶.۳٪ بار عمودی را به زمین منتقل می‌کند. این مقادیر با دقت ماشینی ($<10^{-10}\\;\\text{mm}$) با خروجی `solveFrame2D` یکی است.',
      answerEn: 'Answer: The elastic spring reduces vertical deflection from $2.617\\;\\text{mm}$ to $0.844\\;\\text{mm}$ and carries $33.76\\;\\text{kN}$ ($56.3\\%$ of $P_y$), matching `solveFrame2D` to $<10^{-10}\\;\\text{mm}$.',
    },
    diagramType: 'struct_stiffness_conditioning',
    diagramCaptionFa: 'تفکیک بلوکی $[K_{ff}]$, جمع فنر روی قطر اصلی ($+k_s$) و افت دقت اعشاری بر حسب نسبت سختی $\\kappa([K])$.',
    diagramCaptionEn: 'Block partitioning $[K_{ff}]$, diagonal spring contribution ($+k_s$), and precision-loss growth with stiffness contrast $\\kappa([K])$.',
    visualFigures: [
      {
        src: '/images/mechanics/mech_beam_bending_rig.webp',
        titleFa: 'آزمایشگاه تیر چنددهانه و کنترل هم‌زمان تغییرمکان گره‌ها با بردار بار معادل',
        titleEn: 'Multi-Span Beam Bending Setup Illustrating Coupled Nodal DOFs and Equivalent Loads',
        captionFa:
          'در تیر پیوسته و قاب دوبعدی، بارهای روی دهانه از طریق بردار $\\{F_{\\text{FEM}}\\}$ به گره‌ها منتقل شده و سپس از $[K_{ff}]$ تغییرمکان و دوران همه گره‌ها هم‌زمان حل می‌شود.',
        captionEn:
          'Span loads map onto nodal DOFs via $\\{F_{\\text{FEM}}\\}$ before $[K_{ff}]$ solves joint translations and rotations simultaneously.',
        kind: 'lab_setup',
      },
      {
        src: '/images/mechanics/mech_torsion_drive_shaft.webp',
        titleFa: 'پیچش سن‌ونان عضو سازه‌ای و مدل‌سازی سختی پیچشی GJ/L در شبکه‌های مسطح',
        titleEn: 'Structural Torsion Demonstrating Saint-Venant GJ/L Rigidity in Planar Grid Matrices',
        captionFa:
          'در تحلیل شبکه‌های مسطح (Planar Grids)، خمش عمود بر صفحه هر تیر به سختی پیچشی $GJ/L$ تیر عمود بر آن کوپل می‌شود تا بار بین عرشه‌ها توزیع گردد.',
        captionEn:
          'In planar grillage grids, flexural rotation of one girder induces torsional twist ($GJ/L$) in perpendicular intersecting beams.',
        kind: 'lab_setup',
      },
    ],
    commonMistakesFa: [
      'عدم لحاظ کردن $\\{f\'_{\\text{FEM}}\\}$ در گام بازیابی نیروهای عضو ($\\{q\'\\} = [k\'][T]\\{d_e\\} + \\{f\'_{\\text{FEM}}\\}$): در این صورت نمودار لنگر و برش دهانه بارگذاری‌شده به شکل یک خط صاف نادرست به دست می‌آید!',
      'استفاده از فنرها یا لینک‌های صلب مصنوعی با سختی بسیار بالا ($k = 10^{12}$) برای مدل‌سازی تکیه‌گاه صلب؛ این کار عدد شرطی $\\kappa([K])$ را منفجر کرده و ارقام اعشار حل را نابود می‌کند.',
      'نادیده گرفتن هشدار «شبه‌مکانیسم» وقتی دو عضو خرپا با زاویه بسیار کوچک (مثلاً $0.5^\\circ$) به یک گره مفصلی می‌رسند که باعث تغییرمکان عرضی غیرواقعی و واگرایی عددی می‌شود.',
      'فراموش کردن حذف اثر گره مقید پیش از حل؛ $[K]$ کل پیش از حذف قیود معکوس‌پذیر نیست و معکوس‌گیری از آن خطای تکینگی می‌دهد.',
    ],
    commonMistakesEn: [
      'Omitting $\\{f\'_{\\text{FEM}}\\}$ during element end-force recovery ($\\{q\'\\} = [k\'][T]\\{d_e\\} + \\{f\'_{\\text{FEM}}\\}$), which corrupts fixed-end moments on loaded spans.',
      'Inserting artificial penalty stiffnesses ($k=10^{12}$) to mimic rigid links, exploding $\\kappa([K])$ and wiping out double-precision digits.',
      'Allowing nearly collinear 2-bar truss joints ($\\theta < 2^\\circ$), creating ill-conditioned lateral pivots and enormous fictitious deflections.',
      'Attempting to factorize full global $[K]$ prior to applying boundary conditions ($\\det[K]=0$).',
    ],
    practicalNotesFa: [
      'بهترین روش برای کنترل سریع مدل در نرم‌افزارهای مهندسی (ETABS/SAP2000)، بررسی مجموع واکنش‌های تکیه‌گاهی در جهت بارها ($\\sum R_Y = \\sum P_Y$) و جستجوی هشدارهای مقادیر کمینه پیوت چولسکی (Zero/Negative Pivot Warning) در گزارش تحلیل است.',
      'برای کاهش پهنای باند ماتریس در سازه‌های بزرگ، گره‌ها را در امتداد ضلع کوتاه‌تر پلان (جهتی که کمترین تعداد گره را دارد) به ترتیب شماره‌گذاری کنید.',
    ],
    practicalNotesEn: [
      'Always inspect solver logs for Cholesky zero/negative pivot warnings and verify global reaction equilibrium ($\\sum R = \\sum F_{\\text{applied}}$) to machine precision.',
      'Number nodes sequentially across the shorter plan dimension to minimize $[K]$ matrix bandwidth and $LDL^T$ memory/runtime.',
    ],
    exercises: [
      {
        id: 'ex_stiff_1',
        questionFa: 'در یک تیر پیوسته دو دهانه (مثال تب ۲ آزمایشگاه) دهانه اول تحت بار گسترده $w = 12\\;\\text{kN/m}$ به طول $L_1 = 4\\;\\text{m}$ است. بردار بارهای گیرداری معادل $\\{F_{\\text{FEM}}\\}$ در انتهای گره $2$ (نیروی قائم رو به پایین و لنگر گره $2$) چیست و با چه علامتی به سمت راست معادله $[K_{ff}]\\{d_f\\} = \\{F_{\\text{ext}}\\} - \\{F_{\\text{FEM}}\\}$ می‌رود؟',
        questionEn: 'For span 1 ($L_1=4\\;\\text{m}$) carrying downward UDL $w=12\\;\\text{kN/m}$, determine fixed-end actions at node 2 and their signs on the RHS of $[K_{ff}]\\{d_f\\}=\\{F_{\\text{ext}}\\} - \\{F_{\\text{FEM}}\\}$.',
        solutionFa: 'واکنش گیرداری عمودی رو به بالا $+wL/2 = +24\\;\\text{kN}$ و لنگر گیرداری در انتهای راست (ساعتگرد) $-wL^2/12 = -16\\;\\text{kN}\\cdot\\text{m}$ است؛ بنابراین در سمت راست معادله تعادل گرهی ($-F_{\\text{FEM}}$) نیروی قائم معادل $-24\\;\\text{kN}$ (رو به پایین) و لنگر گرهی معادل $+16\\;\\text{kN}\\cdot\\text{m}$ (پادساعتگرد) اعمال می‌شود.',
        solutionEn: 'Fixed-end upward shear $+24\\;\\text{kN}$ and CW moment $-16\\;\\text{kN}\\cdot\\text{m}$ reverse sign on the RHS ($-F_{\\text{FEM}}$) to downward $-24\\;\\text{kN}$ and CCW $+16\\;\\text{kN}\\cdot\\text{m}$.',
        solutionLatex: 'F_{\\text{eq},2y} = -\\frac{wL}{2} = -24\\;\\text{kN}, \\qquad M_{\\text{eq},2} = +\\frac{wL^2}{12} = +16\\;\\text{kN}\\cdot\\text{m}',
      },
      {
        id: 'ex_stiff_2',
        questionFa: 'اگر در تجزیه چولسکی $LDL^T$ یک سیستم، سختی یک عضو صلب $10^9$ برابر سختی فنر نرم باشد ($\\kappa \\approx 2\\times 10^9$)، تقریباً چند رقم اعشار از دقت محاسبات ممیز شناور ۶۴ بیتی (۱۶ رقم) تلف می‌شود؟',
        questionEn: 'If a model produces condition number $\\kappa([K]) \\approx 2\\times 10^9$, approximately how many decimal digits of 64-bit IEEE-754 precision (out of 16) are lost?',
        solutionFa: 'طبق تخمین $\\log_{10}(2\\times 10^9) \\approx 9.3$ رقم اعشار تلف می‌شود و تنها حدود ۶ تا ۷ رقم معنی‌دار باقی می‌ماند که در سیستم‌های بزرگ‌تر به مرز خطای عددی نزدیک می‌شود.',
        solutionEn: 'Approximately $\\log_{10}(2\\times 10^9) \\approx 9.3$ significant digits are lost, leaving $<7$ digits.',
        solutionLatex: '\\text{Digits Lost} \\approx \\log_{10}(2\\times 10^9) \\approx 9.3\\;\\text{digits}',
      },
    ],
    summaryFa:
      'تفکیک بلوکی $[K_{ff}]$، تبدیل بار دهانه به گره، افزودن مستقیم فنرها ($+k_s$)، بازیابی $\\{R\\}$ و $\\{q\'\\}$، و کنترل عدد شرطی $\\kappa([K])$ و پیوت‌های چولسکی $LDL^T$ چرخه کامل تحلیل ماتریسی سازه‌ها را با تضمین صحت عددی تکمیل می‌کنند.',
    summaryEn:
      'Block partitioning $[K_{ff}]$, equivalent nodal loading, diagonal springs ($+k_s$), force/reaction recovery, banded Cholesky $LDL^T$, and conditioning diagnostics ($\\kappa([K])$) complete the rigorous Direct Stiffness workflow.',
    references: [
      'Kassimali, A. Matrix Analysis of Structures — Support Restraints, Elastic Springs, Planar Grids & Cholesky Solvers.',
      'McGuire, W., Gallagher, R. H., & Ziemian, R. D. (2000). Matrix Structural Analysis — Solution Algorithms & Numerical Conditioning.',
      'Ghali, A., Neville, A. M., & Brown, T. G. Structural Analysis: A Unified Classical and Matrix Approach.',
    ],
    recommendedCalcId: 'frame_2d',
    academicExt: {
      lastReviewedDate: FAC02_LAST_SCIENTIFIC_REVIEW,
      standardDisclaimerFa:
        'مباحث ۵۸–۶۰، ۶۲–۶۳ و ۶۵–۶۸ نقشه راه در چارچوب تحلیل خطی الاستیک ماتریسی ارائه شده‌اند. کنترل پایداری غیرخطی، طراحی آیین‌نامه‌ای اعضا و اعتبارسنجی مدل‌های واقعی بر عهده مهندس محاسب است.',
      standardDisclaimerEn:
        'Educational linear-elastic Direct Stiffness module (Topics 58–60, 62–63, 65–68). Real structural models require independent code and stability checks.',
      interactiveSandboxType: 'matrix_stiffness_lab',
      interactiveSandboxDefaultTab: 'global_assembly_solve',
      beforeYouStartPrereqs: [
        {
          id: 'pre_stiff_fem_sign',
          conceptFa: 'تفاوت جهت نیروهای گیرداری در گره قفل‌شده ($F_{\\text{FEM}}$) با بار معادل در سمت راست معادله ($-F_{\\text{FEM}}$)',
          conceptEn: 'Why Equivalent Nodal Loads Enter $[K_{ff}]\\{d_f\\} = \\{F_{\\text{ext}}\\} - \\{F_{\\text{FEM}}\\}$ with a Minus Sign',
          quickCheckFa: 'اگر در تیر دوسرگیردار تحت بار گسترده رو به پایین، واکنش گیرداری رو به بالا $+wL/2$ است، بار معادل وارد بر گره آزاد پس از برداشتن قید به چه جهتی است؟',
          quickCheckEn: 'If fixed-end reaction under downward UDL is $+wL/2$ upward, what direction does the equivalent nodal load push the released joint?',
          remedialTitleFa: 'مرور سریع: اصل برهم‌نهی آزادسازی قید',
          remedialTitleEn: 'Quick Refresher: Releasing Fixed-End Clamps',
          remedialBodyFa:
            'قید مصنوعی با نیروی $+F_{\\text{FEM}}$ مانع حرکت تیر به پایین می‌شد؛ هنگام حذف قید مصنوعی، برای حفظ تعادل باید دقیقاً بار برابر و مخالف $-F_{\\text{FEM}}$ به گره آزاد وارد کنیم تا همان تغییرمکان واقعی رخ دهد.',
          remedialBodyEn:
            'Removing the artificial restraint clamp applies an equal and opposite force $-F_{\\text{FEM}}$ onto the released node.',
          remedialLatex: '\\mathbf{K}_{ff}\\mathbf{d}_f = \\mathbf{F}_{\\text{ext}} - \\mathbf{F}_{\\text{FEM}}',
        },
        {
          id: 'pre_stiff_kappa',
          conceptFa: 'معنای فیزیکی عدد شرطی $\\kappa([K])$ و حساسیت خطای گرد کردن',
          conceptEn: 'Physical Meaning of Condition Number $\\kappa([K])$ & Floating-Point Loss',
          quickCheckFa: 'اگر سختی یک تیر بسیار صلب و یک ستون ضعیف $10^{10}$ برابر هم باشند، چرا پاسخ تغییرمکان می‌تواند غلط شود؟',
          quickCheckEn: 'Why can combining $10^{10}\\;\\text{kN/m}$ links with $1\\;\\text{kN/m}$ springs corrupt double-precision output?',
          remedialTitleFa: 'مرور سریع: سرریز ارقام کوچک در جمع با اعداد بزرگ',
          remedialTitleEn: 'Quick Refresher: Mantissa Truncation in IEEE-754',
          remedialBodyFa:
            'عدد شناور ۶۴ بیتی تنها حدود ۱۵ تا ۱۶ رقم معنی‌دار نگه می‌دارد؛ وقتی $10^{10}$ با $1$ جمع می‌شود (در $k_{\\text{stiff}}+k_{\\text{soft}}$)، درایه‌های کوچک هنگام حذف گوسی ۱۰ رقم انتهایی خود را از دست می‌دهند.',
          remedialBodyEn:
            'Double-precision numbers carry ~16 decimal digits; adding $10^{10}+10^0$ shifts 10 mantissa digits of the flexible member into truncation noise during pivoting.',
          remedialLatex: '\\text{Digits Remaining} \\approx 16 - \\log_{10}\\kappa([K])',
        },
      ],
      formulaDetails: [
        {
          formulaIndex: 0,
          derivationFa:
            'با نوشتن معادلات تعادل به صورت ماتریس بلوکی و قرار دادن تغییرمکان‌های تکیه‌گاهی صلب $\\{d_r\\}=\\mathbf{0}$، سطرهای آزاد جدا شده و پس از یافتن $\\{d_f\\} = [K_{ff}]^{-1}(\\{F_f\\} - [K_{fr}]\\{d_r\\})$، سطرهای پایینی بلافاصله واکنش‌های تکیه‌گاهی و رابطه عضو نیز نیروهای انتهایی محلی را می‌دهد.',
          derivationEn:
            'Partitioning DOFs isolates the positive-definite $[K_{ff}]$ system; solving $\\{d_f\\}$ then allows direct back-substitution into $[K_{rf}]\\{d_f\\}$ for reactions and $[k\'][T]\\{d_e\\} + \\{f\'_{\\text{FEM}}\\}$ for member end actions.',
          assumptionsFa: [
            'تکیه‌گاه‌های صلب دارای $\\{d_r\\}=0$ (یا مقدار نشست معلوم $\\Delta_s$) هستند',
          ],
          assumptionsEn: [
            'Supports impose known zero or prescribed settlement DOFs $\\{d_r\\}$',
          ],
          limitationsFa: [
            'واکنش‌های به‌دست‌آمده تنها در صورت نبود مکانیسم ($\\det[K_{ff}] \\neq 0$) یکتا هستند',
          ],
          limitationsEn: [
            'Requires non-singular $[K_{ff}]$ (geometrically stable restraint set)',
          ],
          standardBasis: 'Block Partitioning & Force Recovery (Topics 58–60, 62)',
        },
        {
          formulaIndex: 1,
          derivationFa:
            'در یک میله پیچشی یکنواخت تحت گشتاور انتهایی $T_x$ داریم $\\phi = T_x L / (GJ)$؛ بنابراین $T_x = (GJ/L)(\\phi_j - \\phi_i)$ که در گره شبکه مسطح با خمش عمود بر صفحه ترکیب می‌شود. همچنین انرژی فنر $U_s = \\frac{1}{2}k_s d_i^2$ با مشتق دوم نسبت به $d_i$ دقیقاً $+k_s$ به درایه قطری $K_{ii}$ می‌افزاید.',
          derivationEn:
            'Saint-Venant torsion $T = (GJ/L)(\\phi_j-\\phi_i)$ directly couples torsional DOFs into $6\\times 6$ planar grid matrices, while spring strain energy $\\frac{1}{2}k_s d_i^2$ differentiates twice to $+k_s$ along diagonal $K_{ii}$.',
          assumptionsFa: [
            'پیچش آزاد سن‌ونان (صرف‌نظر از پیچش تابیدگی نامنظم مقاطع باز نازک با $E\\Gamma$)',
          ],
          assumptionsEn: [
            'Uniform Saint-Venant torsion (warping stiffness $EC_w$ neglected)',
          ],
          limitationsFa: [
            'در تیرهای I-شکل بلند تحت پیچش مقید، پیچش تابیدگی می‌تواند حائز اهمیت باشد',
          ],
          limitationsEn: [
            'Restrained warping in thin-walled open I-girders requires a 7th warping DOF',
          ],
          standardBasis: 'Planar Grids & Elastic Spring Supports (Topics 63, 65)',
        },
        {
          formulaIndex: 2,
          derivationFa:
            'از آنجا که در سیستم بدون اتلاف تمام کار بارهای گرهی معادل برابر انرژی کرنشی است ($\\frac{1}{2}\\{d\\}^T[K]\\{d\\} = \\frac{1}{2}\\{d\\}^T\\{F\\}$)، تساوی $U = W_e$ یک کنترل اسکالر دقیق بر صحت حل خطی است. هم‌زمان عدد شرطی از نسبت بزرگ‌ترین به کوچک‌ترین مقدار ویژه سختی به دست می‌آید.',
          derivationEn:
            'Equating elastic strain energy $\\frac{1}{2}\\mathbf{d}_f^T\\mathbf{K}_{ff}\\mathbf{d}_f$ to external nodal work verifies exact solver convergence, while $\\lambda_{\\max}/\\lambda_{\\min}$ bounds rounding amplification.',
          assumptionsFa: [
            'دستگاه خطی، متقارن و معین مثبت با حساب ممیز شناور دوگانه IEEE-754',
          ],
          assumptionsEn: [
            'Symmetric positive-definite linear system solved in 64-bit IEEE-754 arithmetic',
          ],
          limitationsFa: [
            'عدد شرطی بالا تضمین نمی‌کند پاسخ حتماً غلط است، اما حساسیت به خطای گرد کردن و خطای داده ورودی را نمایی می‌کند',
          ],
          limitationsEn: [
            'High $\\kappa$ amplifies input and rounding perturbations geometrically',
          ],
          standardBasis: 'Solver Audits, Cholesky LDL^T & Conditioning (Topics 66–68)',
        },
      ],
      physicalInterpretationFa:
        'وقتی سختی دو بخش از سازه $10^8$ برابر اختلاف دارد (مثلاً تیر بتنی صلب روی فنر نرم یا اتصال شل)، کوچک‌ترین مقدار ویژه $\\lambda_{\\min}$ متعلق به مود تغییرشکل بخش نرم (یا مکانیسم آزادسازی) و بزرگ‌ترین مقدار ویژه $\\lambda_{\\max}$ متعلق به مد فشردگی بخش صلب است؛ حل دستگاه مجبور است هر دو مقیاس را هم‌زمان در یک کلمه ۶۴ بیتی جای دهد و دقیقاً همین تضاد مقیاس عامل افت دقت است.',
      physicalInterpretationEn:
        'A huge stiffness contrast places stiff axial compression ($\\lambda_{\\max}$) and soft bending/spring modes ($\\lambda_{\\min}$) inside the same matrix. Solving simultaneously forces 64-bit mantissas to stretch across orders of magnitude, eroding digits on the flexible mode.',
      methodComparisonFa:
        'در مقایسه با روش کلاسیک توزیع لنگر (که در سازه‌های بزرگ واگرا یا بسیار کند می‌شود) و روش نیرو (که انتخاب مجهولات اضافی را می‌طلبد)، روش سختی مستقیم با تجزیه چولسکی $LDL^T$ بدون هیچ حدس اولیه و بدون خطای تکرار در یک گام مستقیم برای هزاران درجه آزادی همگرا می‌شود.',
      methodComparisonEn:
        'Unlike iterative Hardy Cross (slow on sway/large buildings) or Force Method (ambiguous primary cuts), DSM with banded Cholesky $LDL^T$ solves thousands of DOFs directly in one deterministic factorization pass.',
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'مثال سطح ۱ (مقدماتی): افزودن تکیه‌گاه فنری $+k_s$ در ماتریس $2\\times 2$',
          levelEn: 'Level 1 (Basic): Elastic Spring Support $+k_s$ on a $2\\times 2$ Beam/Bar Node',
          standardBasisFa: 'مبحث ۶۵ — تکیه‌گاه الاستیک',
          standardBasisEn: 'Topic 65 — Elastic Support Contribution',
          titleFa: 'تاثیر فنر تکیه‌گاهی $k_s = 4000\\;\\text{kN/m}$ بر تغییرمکان سر طره با $3EI/L^3 = 12000\\;\\text{kN/m}$',
          titleEn: 'Deflection Reduction on a Cantilever Tip ($k_{\\text{beam}}=12000$) Aided by Spring $k_s=4000$',
          givenFa: 'سر آزاد یک تیر طره با سختی انتقالی معادل $k_b = 3EI/L^3 = 12000\\;\\text{kN/m}$ روی یک فنر نشیمن با سختی $k_s = 4000\\;\\text{kN/m}$ نشسته و بار $P = 80\\;\\text{kN}$ به آن وارد می‌شود.',
          givenEn: 'A cantilever tip ($3EI/L^3 = 12000\\;\\text{kN/m}$) rests on spring $k_s = 4000\\;\\text{kN/m}$ under $P = 80\\;\\text{kN}$.',
          assumptionsFa: ['تیر کشسان خطی؛ بدون بلندشدگی از فنر'],
          assumptionsEn: ['Linear elastic; bilateral spring contact'],
          steps: [
            {
              fa: 'گام ۱: جمع سختی تیر و فنر روی قطر اصلی درجه آزادی قائم:',
              en: 'Step 1: Add cantilever and spring stiffness along diagonal:',
              latex: 'K_{\\text{total}} = k_b + k_s = 12000 + 4000 = 16000\\;\\text{kN/m}',
            },
            {
              fa: 'گام ۲: محاسبه خیز و سهم نیروی فنر:',
              en: 'Step 2: Solve tip deflection and spring force:',
              latex: '\\Delta = \\frac{80}{16000} = 5.00\\;\\text{mm},\\qquad R_{\\text{spring}} = k_s\\Delta = 4000(0.005) = 20.0\\;\\text{kN}',
            },
          ],
          answerFa: 'خیز $5.00\\;\\text{mm}$ و فنر دقیقاً یک‌چهارم بار ($20\\;\\text{kN}$) را تحمل می‌کند.',
          answerEn: 'Deflection is $5.00\\;\\text{mm}$, with the spring absorbing $20.0\\;\\text{kN}$ ($25\\%$).',
        },
        {
          level: 'intermediate',
          levelFa: 'مثال سطح ۲ (متوسط): تیر پیوسته دو دهانه $9\\times 9$ با بار گسترده دهانه ۱ و فنر میانی (مطابق تب ۲)',
          levelEn: 'Level 2 (Intermediate): Continuous 2-Span Beam ($9\\times 9$) with UDL + Spring Check',
          standardBasisFa: 'مباحث ۵۸–۶۰، ۶۲ و ۶۵ — کنترل همخوانی با `solveFrame2D`',
          standardBasisEn: 'Topics 58–60, 62, 65 — Exact Parity Check vs. `solveFrame2D`',
          titleFa: 'حل دستگاه $[K_{ff}]_{4\\times 4}$ و بازیابی لنگر گیرداری تکیه‌گاه چپ تیر دو دهانه',
          titleEn: 'Solve $[K_{ff}]_{4\\times 4}$ and Recover Left Fixed-End Moment for 2-Span Beam',
          givenFa: 'تیر ۲ دهانه `1(Fixed)–2(Free/Spring)–3(Pin)` با $L_1=4\\;\\text{m}, L_2=3\\;\\text{m}$، $EI_1=EI_2=12000\\;\\text{kN}\\cdot\\text{m}^2$، بار گسترده $w=12\\;\\text{kN/m}$ روی دهانه ۱ و بار متمرکز $P_{2y}=-20\\;\\text{kN}$ و فنر $k_s = 0$.',
          givenEn: 'Beam `1(Fixed)–2(Free)–3(Pin)` with $L_1=4\\;\\text{m}, L_2=3\\;\\text{m}$, $EI=12000\\;\\text{kN}\\cdot\\text{m}^2$, $w=12\\;\\text{kN/m}$ on span 1, and $P_{2y}=-20\\;\\text{kN}$.',
          assumptionsFa: ['فقط ۴ درجه آزادی آزاد: $u_{2x}, u_{2y}, \\theta_2, \\theta_3$'],
          assumptionsEn: ['4 free DOFs ($u_{2x}, u_{2y}, \\theta_2, \\theta_3$)'],
          steps: [
            {
              fa: 'گام ۱: تشکیل بردار بار معادل روی گره ۲ با کسر $F_{\\text{FEM}}$ دهانه ۱ ($24\\;\\text{kN}$ و $-16\\;\\text{kN}\\cdot\\text{m}$):',
              en: 'Step 1: Assemble RHS $\\{F_{\\text{ext}}\\} - \\{F_{\\text{FEM}}\\}$ at Node 2:',
              latex: 'F_{2y,\\text{rhs}} = -20 - 24 = -44.0\\;\\text{kN}, \\qquad M_{2,\\text{rhs}} = 0 - (-16.0) = +16.0\\;\\text{kN}\\cdot\\text{m}',
            },
            {
              fa: 'گام ۲: حل $[K_{ff}]\\{d_f\\}=\\{F_f\\}$ و بازیابی نیروهای عضو $\\{q\'\\} = [k\']\\{d_e\\} + \\{f\'_{\\text{FEM}}\\}$:',
              en: 'Step 2: Solve $[K_{ff}]$ and back-substitute local forces via $\\{q\'\\} = [k\']\\{d_e\\} + \\{f\'_{\\text{FEM}}\\}$:',
              latex: 'u_{2y} = -12.39\\;\\text{mm},\\quad \\theta_2 = -2.26\\;\\text{mrad} \\implies M_{1\\text{fixed}} = +55.66\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
          answerFa: 'با آزمایشگاه تب ۲ (تغییر به Preset تیر ۹×۹ با $w=12, P_y=-20, k_s=0$) مقادیر خیز، واکنش و تراز انرژی با دقت $10^{-10}$ با `solveFrame2D` چک می‌شوند.',
          answerEn: 'Verify directly in Virtual Lab Tab 2 (`2-Span Beam + UDL`): displacement, reactions, and $U=W_e$ match `solveFrame2D` to $<10^{-10}$.',
        },
        {
          level: 'advanced',
          levelFa: 'مثال سطح ۳ (پیشرفته): تجزیه چولسکی $LDL^T$ و تحلیل کمی بدشرطی ($k_{\\text{stiff}}/k_{\\text{soft}} = 10^6$)',
          levelEn: 'Level 3 (Advanced): Cholesky $LDL^T$ Pivots & Conditioning for $k_{\\text{stiff}}/k_{\\text{soft}} = 10^6$',
          standardBasisFa: 'مباحث ۶۷ و ۶۸ — پایداری عددی حل‌گرها',
          standardBasisEn: 'Topics 67–68 — Numerical Pivots & Conditioning Degradation',
          titleFa: 'محاسبه دقیق محورهای تجزیه $LDL^T$ و عدد شرطی برای دو فنر سری با نسبت سختی $10^6$',
          titleEn: 'Compute Exact $LDL^T$ Pivots and $\\kappa([K])$ for Two Series Springs with Contrast $10^6$',
          givenFa: 'دو فنر سری: فنر نرم $k_{\\text{soft}} = 100\\;\\text{kN/m}$ به تکیه‌گاه ثابت و فنر صلب $k_{\\text{stiff}} = 10^8\\;\\text{kN/m}$ بین گره ۱ و گره ۲ ($2\\times 2$ آزاد).',
          givenEn: 'Two series springs: $k_{\\text{soft}}=100\\;\\text{kN/m}$ (fixed to grd) and $k_{\\text{stiff}}=10^8\\;\\text{kN/m}$ joining DOF 1 to DOF 2.',
          assumptionsFa: ['محاسبه تحلیلی پیوت‌ها و مقایسه با تب ۳ آزمایشگاه مجازی'],
          assumptionsEn: ['Exact symbolic $LDL^T$ pivots matching Virtual Lab Tab 3'],
          steps: [
            {
              fa: 'گام ۱: تشکیل ماتریس سختی $2\\times 2$ و استخراج پیوت‌های چولسکی $D_1, L_{21}, D_2$:',
              en: 'Step 1: Form $2\\times 2$ stiffness matrix and evaluate $LDL^T$ pivots $D_1, L_{21}, D_2$:',
              latex: '\\mathbf{K} = \\begin{bmatrix} 100000100 & -10^8 \\\\ -10^8 & 10^8 \\end{bmatrix},\\quad D_1 = 100000100,\\quad D_2 = 10^8 - \\frac{10^{16}}{100000100} = 99.9999\\;\\text{kN/m}',
            },
            {
              fa: 'گام ۲: تخمین عدد شرطی و ارقام از دست‌رفته در IEEE-754:',
              en: 'Step 2: Compute spectral condition number $\\kappa$ and precision digits lost:',
              latex: '\\lambda_{\\max} \\approx 2\\times 10^8,\\quad \\lambda_{\\min} \\approx 50 \\implies \\kappa([K]) \\approx 4\\times 10^6 \\implies \\text{Digits Lost} \\approx 6.6',
            },
          ],
          answerFa: 'اگر این نسبت به $10^{12}$ برسد، تفریق در محاسبه $D_2$ بخش صلب ۱۲ رقم را خورده و فقط ۳–۴ رقم اعشار ناپایدار می‌ماند (قابل مشاهده زنده در تب ۳ آزمایشگاه).',
          answerEn: 'At contrast $10^{12}$, subtraction inside pivot $D_2$ destroys 12 of 16 IEEE-754 digits, triggering severe loss (live in Lab Tab 3).',
        },
      ],
      caseStudies: [
        {
          id: 'cs_penalty_ill_conditioning',
          titleFa: 'مطالعه موردی: فروپاشی دقت عددی در پی گسترده با فنرهای جعلی $k = 10^{12}$',
          titleEn: 'Case Study: Numerical Instability Caused by Artificial Rigid-Link Penalty Stiffness',
          contextFa: 'برای شبیه‌سازی یک اتصال صلب در مدل قاب دوبعدی، کاربر یک عضو بسیار کوتاه با $A$ و $I$ مصنوعی $10^{12}$ برابر بقیه تیرها وارد نرم‌افزار می‌کند.',
          contextEn: 'To simulate a rigid offset, an engineer enters a dummy beam element $10^{12}\\times$ stiffer than adjacent columns.',
          isHypothetical: true,
          standardBasis: 'مبحث ۶۸ — عدد شرطی ماتریس سختی و پیوت‌های چولسکی $LDL^T$',
          problemFa: 'نرم‌افزار هشدار «Lost 13 digits of accuracy» صادر کرده و تغییرشکل طبقه همکف غیرمتقارن و غلط گزارش می‌شود.',
          problemEn: 'The solver throws a 13-digit precision-loss warning and outputs asymmetric drifts on a symmetric bay.',
          solutionSummaryFa: 'به جای روش جریمه (Penalty Stiffness) با عدد نجومی $10^{12}$، باید از قید سینماتیکی صریح (Rigid Diaphragm / Master–Slave Constraint) یا حداکثر نسبت سختی $10^4$ تا $10^5$ استفاده کرد که $\\kappa([K])$ را در محدوده ایمن نگه می‌دارد و تمام ۱۴ رقم معنی‌دار را حفظ می‌کند.',
          solutionSummaryEn: 'Replace penalty elements ($10^{12}$) with kinematic constraint equations (master–slave rigid links) or cap stiffness multipliers at $\\le 10^4\\text{–}10^5$ so $\\kappa([K])$ stays safe.',
          lessonsLearnedFa: [
            'پیغام هشدار دقت پیوت‌های $LDL^T$ را هرگز نادیده نگیرید — یعنی اعداد حاصل احتمالاً نویز گرد کردن هستند!',
            'قید صلب واقعی را با رابطه سینماتیکی گره مقید کنید نه با فنر بسیار صلب مصنوعی.',
          ],
          lessonsLearnedEn: [
            'Never ignore $LDL^T$ pivot precision-loss warnings; output displacements may reflect pure roundoff noise.',
            'Model rigid offsets with kinematic constraints rather than extreme stiffness ratios.',
          ],
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'wt_stiff_partition_fem',
          level: 'intermediate',
          titleFa: 'حل تعاملی ۱: بردار بار معادل تیر گیردار با بار متمرکز وسط دهانه',
          titleEn: 'Interactive Tutor 1: Equivalent Nodal Moment & Shear for Midspan Point Load',
          contextFa: 'یک تیر با طول $L = 6\\;\\text{m}$ در وسط دهانه بار متمرکز رو به پایین $P = 40\\;\\text{kN}$ را حمل می‌کند ($FEM = \\pm PL/8$).',
          contextEn: 'A $6\\;\\text{m}$ beam member carries downward midspan point load $P = 40\\;\\text{kN}$ ($FEM = \\pm PL/8$).',
          steps: [
            {
              id: 'wt_st1_s1',
              promptFa: 'گام ۱: اندازه لنگر گیرداری $|FEM|$ در هر دو سر تیر چند $\\text{kN}\\cdot\\text{m}$ است؟',
              promptEn: 'Step 1: What is the Fixed-End Moment magnitude $|FEM| = PL/8$ in $\\text{kN}\\cdot\\text{m}$?',
              inputType: 'number',
              unit: 'kN·m',
              expectedNumber: 30,
              tolerance: 0.5,
              hintFa: '$40 \\times 6 / 8$.',
              hintEn: 'Evaluate $PL/8 = 40 \\times 6 / 8$.',
              simplerExampleFa: 'برای $P=16$ و $L=4$ داریم $16(4)/8 = 8\\;\\text{kN}\\cdot\\text{m}$.',
              simplerExampleEn: 'For $P=16, L=4$, $PL/8 = 8\\;\\text{kN}\\cdot\\text{m}$.',
              deeperNoteFa: 'در گره سمت چپ $FEM = +30\\;\\text{kN}\\cdot\\text{m}$ (پادساعتگرد) است که با علامت منفی وارد بردار بار گرهی می‌شود.',
              deeperNoteEn: 'Left node fixed-end moment is $+30$ (CCW), entering RHS $-F_{\\text{FEM}}$ as $-30\\;\\text{kN}\\cdot\\text{m}$.',
              remedialNoteFa: '$40 \\times 6 / 8 = 30\\;\\text{kN}\\cdot\\text{m}$.',
              remedialNoteEn: '$40 \\times 6 / 8 = 30\\;\\text{kN}\\cdot\\text{m}$.',
              misconceptions: [
                {
                  matchValue: 60,
                  feedbackFa: 'عبارت $PL/4 = 60$ حداکثر لنگر در تیر دو سر «ساده» است، اما برای حالت «گیردار کامل» مخرج ۸ است ($PL/8 = 30$).',
                  feedbackEn: '$PL/4=60$ is for a simply supported beam; fixed-end moment uses $PL/8=30$.',
                },
              ],
              solutionFa: '$|FEM| = \\frac{40 \\times 6}{8} = 30.0\\;\\text{kN}\\cdot\\text{m}$.',
              solutionEn: '$|FEM| = 40(6)/8 = 30.0\\;\\text{kN}\\cdot\\text{m}$.',
              solutionLatex: '|FEM| = \\frac{PL}{8} = \\frac{40\\times 6}{8} = 30.0\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
        },
        {
          id: 'wt_stiff_spring_conditioning',
          level: 'advanced',
          titleFa: 'حل تعاملی ۲: اثر افزودن فنر و عدد شرطی $\\kappa([K])$',
          titleEn: 'Interactive Tutor 2: Spring Diagonal Entry & Condition Number Impact',
          contextFa: 'یک تیر با سختی خمشی گره $k_{yy} = 20000\\;\\text{kN/m}$ روی یک فنر قائم $k_s = 5000\\;\\text{kN/m}$ تکیه دارد و نیروی رو به پایین $100\\;\\text{kN}$ به آن وارد می‌شود.',
          contextEn: 'A node with structural stiffness $k_{yy}=20000\\;\\text{kN/m}$ rests on vertical spring $k_s=5000\\;\\text{kN/m}$ under $100\\;\\text{kN}$ downward.',
          steps: [
            {
              id: 'wt_st2_s1',
              promptFa: 'گام ۱: واکنش عمودی تکیه‌گاه فنری ($k_s \\cdot \\Delta$) چند $\\text{kN}$ می‌شود؟',
              promptEn: 'Step 1: Compute elastic spring reaction $R_s = k_s \\cdot \\Delta$ in $\\text{kN}$:',
              inputType: 'number',
              unit: 'kN',
              expectedNumber: 20,
              tolerance: 0.5,
              hintFa: 'ابتدا $\\Delta = 100 / (20000 + 5000) = 0.004\\;\\text{m}$ را بیابید و سپس در $k_s=5000$ ضرب کنید.',
              hintEn: 'Compute $\\Delta = 100 / (20000 + 5000)$, then multiply by $k_s=5000$.',
              simplerExampleFa: 'فنر موازی دقیقاً به نسبت سختی‌اش بار می‌برد: $5000 / 25000 = 20\\%$ از $100\\;\\text{kN}$.',
              simplerExampleEn: 'Parallel stiffness sharing takes $5000/25000 = 20\\%$ of $100\\;\\text{kN}$.',
              deeperNoteFa: 'در ماتریس سختی کل فقط $K_{yy} \\mathrel{+}= 5000$ اضافه شده است.',
              deeperNoteEn: 'Simply adding $+k_s$ to diagonal $K_{yy}$ yields exact stiffness load sharing.',
              remedialNoteFa: '$R_s = 5000 \\times (100/25000) = 20.0\\;\\text{kN}$.',
              remedialNoteEn: '$R_s = 5000 \\times 0.004 = 20.0\\;\\text{kN}$.',
              misconceptions: [],
              solutionFa: '$\\Delta = 0.004\\;\\text{m} = 4\\;\\text{mm}$ و $R_s = 5000(0.004) = 20.0\\;\\text{kN}$.',
              solutionEn: '$\\Delta = 4.0\\;\\text{mm}$ and $R_s = 20.0\\;\\text{kN}$.',
              solutionLatex: '\\Delta = \\frac{100}{25000} = 4\\;\\text{mm} \\implies R_s = 5000(0.004) = 20.0\\;\\text{kN}',
            },
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'tex_stiff_concept',
          category: 'conceptual',
          categoryFa: 'مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا در تحلیل ماتریسی سازه‌های بزرگ با هزاران درجه آزادی هرگز نباید با دستور معکوس‌گیری صریح ماتریس ($K^{-1}\\cdot F$) دستگاه معادلات را حل کنیم و به‌جای آن از تجزیه چولسکی نواری $LDL^T$ استفاده می‌کنیم؟',
          questionEn: 'Why do structural solvers apply banded/sparse Cholesky $LDL^T$ factorization instead of explicitly computing $[K]^{-1}$ for large multi-story structures?',
          solutionFa: 'زیرا ماتریس $[K]$ یک سازه بزرگ تُنُک (Sparse) و نواری است (بیش از ۹۵٪ درایه‌هایش صفر است)، اما وارون آن $[K]^{-1}$ یک ماتریس کاملاً پُر و متراکم است؛ محاسبه معکوس صریح هم حافظه را به $O(N^2)$ می‌رساند، هم سرعت را به‌شدت کاهش می‌دهد و هم خطای گرد کردن را افزایش می‌دهد. چولسکی $LDL^T$ نواری تنها بخش غیرصفر داخل باند را ذخیره و حل می‌کند.',
          solutionEn: 'Although global $[K]$ is sparse/banded, its explicit inverse $[K]^{-1}$ is completely dense ($O(N^2)$ memory), far slower to compute, and numerically less accurate than banded $LDL^T$ factorization.',
        },
        {
          id: 'tex_stiff_numerical',
          category: 'numerical',
          categoryFa: 'محاسباتی (شبکه مسطح پیچشی)',
          categoryEn: 'Numerical (Planar Grid GJ/L)',
          questionFa: 'در یک شبکه مسطح (Planar Grid)، تیر قوطی‌شکل با مدول برشی $G = 80\\;\\text{GPa}$، ممان پیچشی $J = 5000\\;\\text{cm}^4$ و طول $L = 4\\;\\text{m}$ دارای چرخش پیچشی نسبی $\\Delta\\phi = 2.0\\;\\text{mrad}$ در یک انتها نسبت به انتهای دیگر است. گشتاور پیچشی داخلی عضو چقدر است؟',
          questionEn: 'A planar grid box girder ($G=80\\;\\text{GPa}$, $J=5000\\;\\text{cm}^4$, $L=4\\;\\text{m}$) experiences relative twist $\\Delta\\phi = 2.0\\;\\text{mrad}$. Find internal torque $T$.',
          solutionFa: 'ابتدا $GJ = (80\\times 10^6)(5000\\times 10^{-8}) = 4000\\;\\text{kN}\\cdot\\text{m}^2$ و سختی پیچشی $GJ/L = 1000\\;\\text{kN}\\cdot\\text{m/rad}$؛ بنابراین $T = 1000(0.002) = 2.00\\;\\text{kN}\\cdot\\text{m}$.',
          solutionEn: '$GJ = 4000\\;\\text{kN}\\cdot\\text{m}^2$ gives $GJ/L = 1000\\;\\text{kN}\\cdot\\text{m/rad}$, so $T = 1000(0.002) = 2.00\\;\\text{kN}\\cdot\\text{m}$.',
          solutionLatex: 'T = \\frac{GJ}{L}\\Delta\\phi = \\frac{4000}{4}(0.002) = 2.00\\;\\text{kN}\\cdot\\text{m}',
        },
        {
          id: 'tex_stiff_combined',
          category: 'combined',
          categoryFa: 'ترکیبی (کنترل تعادل و انرژی)',
          categoryEn: 'Combined (Equilibrium & Energy Audit)',
          questionFa: 'در حل ماتریسی یک خرپای ۲ عضوی تحت بار قائم $P = -80\\;\\text{kN}$ و افقی $P_x = 0$ در گره آزاد $C$، تغییرمکان‌های به دست آمده $u_{Cx} = +0.50\\;\\text{mm}$ و $u_{Cy} = -3.00\\;\\text{mm}$ هستند. کل انرژی کرنشی کشسان $U$ ذخیره‌شده در کل سازه بر حسب $\\text{kJ}$ را به‌طور مستقیم حساب کنید.',
          questionEn: 'In a 2-bar truss subjected solely to vertical nodal load $P_y = -80\\;\\text{kN}$ ($P_x=0$) at joint $C$, solved displacements are $u_{Cx}=+0.50\\;\\text{mm}, u_{Cy}=-3.00\\;\\text{mm}$. Compute total stored strain energy $U$ in $\\text{kJ}$.',
          solutionFa: 'طبق تساوی $U = W_e = \\frac{1}{2}\\mathbf{P}^T\\mathbf{d} = \\frac{1}{2}[0(0.0005) + (-80)(-0.003)] = 0.120\\;\\text{kJ}$.',
          solutionEn: 'By work–energy balance, $U = W_e = \\frac{1}{2}(-80)(-0.003) = 0.120\\;\\text{kJ}$.',
          solutionLatex: 'U = W_e = \\frac{1}{2}P_y u_{Cy} = 0.5(-80)(-0.003) = 0.120\\;\\text{kJ}',
        },
        {
          id: 'tex_stiff_quiz',
          category: 'quiz',
          categoryFa: 'آزمون ۴ گزینه‌ای',
          categoryEn: 'Multiple Choice',
          questionFa: 'در خروجی یک نرم‌افزار ماتریسی سازه، کدام وضعیت نشانه قطعی خطای مدل‌سازی یا ناپایداری هندسی (مکانیسم) سازه است؟',
          questionEn: 'Which solver diagnostic definitively signals geometric instability (a mechanism) or missing support restraints?',
          optionsFa: [
            'صفر یا منفی شدن پیوت تجزیه چولسکی $D_i \\le 0$ روی قطر ماتریس $[K_{ff}]$',
            'بزرگ‌تر بودن سختی محوری عضو $EA/L$ از سختی خمشی $12EI/L^3$',
            'متقارن بودن ماتریس سختی کل $[K] = [K]^T$',
          ],
          optionsEn: [
            'Zero or negative pivot $D_i \\le 0$ in Cholesky $LDL^T$ factorization of $[K_{ff}]$',
            'Axial stiffness $EA/L$ exceeding flexural stiffness $12EI/L^3$',
            'Exact symmetry $[K]=[K]^T$ of the assembled stiffness matrix',
          ],
          correctIndex: 0,
          solutionFa: 'هر سازه پایدار خطی–کشسان دارای ماتریس کاهش‌یافته $[K_{ff}]$ معین مثبت با تمام پیوت‌های مثبت اکید ($D_i > 0$) است؛ صفر یا منفی شدن پیوت یعنی قید تکیه‌گاهی یا اتصال کافی نیست و سازه مکانیسم است.',
          solutionEn: 'Stable linear systems are strictly positive definite ($D_i > 0$ for all pivots); $D_i \\le 0$ proves rank deficiency / mechanism.',
          solutionLatex: '[K_{ff}]\\succ 0 \\iff D_i > 0\\;\\forall i \\;(\\text{Stability})',
        },
      ],
      glossaryAdditions: [
        { termFa: 'تفکیک بلوکی ماتریس', termEn: 'Static Block Partitioning', symbol: '[K_ff], [K_rf]', noteFa: 'جداسازی درجات آزادی آزاد از تکیه‌گاه‌های مقید', noteEn: 'Splitting free vs. restrained DOFs' },
        { termFa: 'بردار بار معادل گرهی', termEn: 'Equivalent Nodal Load Vector', symbol: '{F_ext} - {F_FEM}', noteFa: 'انتقال بارهای وسط دهانه به گره‌های دو سر عضو با علامت معکوس', noteEn: 'Nodal force reduction of member span loads' },
        { termFa: 'تکیه‌گاه الاستیک (فنر)', termEn: 'Elastic Spring Support', symbol: '+k_s', noteFa: 'افزوده شدن سختی فنر به درایه قطری درجه آزادی متناظر', noteEn: 'Spring stiffness added to diagonal K_ii' },
        { termFa: 'شبکه مسطح پیچشی', termEn: 'Planar Grillage Grid', symbol: 'GJ/L', noteFa: 'سیستم متقاطع دو بعدی با خمش عمود بر صفحه و پیچش سن‌ونان', noteEn: 'Intersecting out-of-plane bending + torsion grid' },
        { termFa: 'تجزیه چولسکی $LDL^T$', termEn: 'Cholesky LDL^T Solver', symbol: '[L][D][L]ᵀ', noteFa: 'تجزیه سریع متقارن برای ماتریس‌های معین مثبت بزرگ و نواری', noteEn: 'Symmetric banded positive-definite factorization' },
        { termFa: 'عدد شرطی ماتریس', termEn: 'Condition Number', symbol: 'κ([K])', noteFa: 'معیار حساسیت خطای گرد کردن و اختلاف شدید سختی اعضا', noteEn: 'Sensitivity indicator $\\lambda_{\\max}/\\lambda_{\\min}$' },
      ],
      bibliographyIds: ['bib_kassimali_sa', 'bib_mcguire_msa', 'bib_przemieniecki_matrix', 'bib_ghali_unified', 'bib_nptel_sa'],
      qualityRubric: {
        depth25: 25,
        fromZero20: 19,
        examples15: 15,
        practical15: 15,
        refs10: 10,
        practice10: 10,
        ux5: 5,
      },
    },
  },
};
