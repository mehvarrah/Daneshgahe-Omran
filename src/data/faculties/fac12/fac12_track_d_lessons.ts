/**
 * Faculty 12 — Track D: Linear Algebra & Matrices (مسیر D: جبر خطی و ماتریس‌ها)
 * Covers all 12 Track D topics across 6 full standard university lessons:
 * - f12_d1 (MATH-D1): Vectors, Matrices, Matrix Operations & Linear Systems
 * - f12_d2 (MATH-D2): Gaussian Elimination, Gauss-Jordan, Determinants & Matrix Inverse
 * - f12_d3 (MATH-D3): Vector Spaces, Linear Independence, Basis, Rank & Null Space
 * - f12_d4 (MATH-D4): Eigenvalues, Eigenvectors, Diagonalization & Symmetric Matrices
 * - f12_d5 (MATH-D5): LU & QR Factorizations, SVD Concepts & Least Squares
 * - f12_d6 (MATH-D6): Stiffness, Mass & Damping Matrices in Structural Analysis, FEM, Modal & Networks
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC12_LAST_REVIEW_DATE } from './fac12_core_curriculum';

const STD_DISCLAIMER_FA =
  'اعداد به‌کاررفته در مثال‌ها و آزمایشگاه‌های جبر خطی این درس «داده آموزشی فرضی» برای آموزش مفاهیم ماتریسی عمران هستند و جایگزین تحلیل اجرایی پروژه نمی‌شوند.';
const STD_DISCLAIMER_EN =
  'Numerical examples and linear algebra lab presets are hypothetical educational data and do not replace official structural design calculations.';

export const FAC12_TRACK_D_LESSONS: Record<string, StandardUniversityLesson> = {
  // =========================================================================
  // MATH-D1: Vectors, Matrices, Matrix Operations & Linear Systems
  // =========================================================================
  f12_d1: {
    subtopicId: 'f12_d1',
    facultyId: 'fac12',
    code: 'MATH-D1',
    titleFa: 'بردار، ماتریس، جبر ماتریسی و دستگاه معادلات خطی',
    titleEn: 'Vectors, Matrices, Matrix Operations & Linear Systems',
    prerequisitesFa: ['بردارها و دستگاه مختصات (درس MATH-A3)'],
    prerequisitesEn: ['Vectors & Coordinate Systems (MATH-A3)'],
    learningObjectivesFa: [
      'درک ماتریس به دو صورت «جدول ضرایب» و «تبدیل خطی فضا» و تسلط بر جمع، ترانهاده ($A^T$) و ضرب ماتریسی ($AB \\ne BA$).',
      'بازنویسی دستگاه‌های چندمجهولی تعادل گره‌های خرپا، فنرهای سری و شبکه آب به فرم فشرده $\\mathbf{A}\\mathbf{x} = \\mathbf{b}$ و $\\mathbf{K}\\mathbf{u} = \\mathbf{F}$.',
      'تفسیر ضرب ماتریس در بردار به شکل «ترکیب خطی ستون‌ها» (دیدگاه کلیدی پروفسور استرانگ) و بررسی ابعادی ابعاد ماتریس‌ها.',
    ],
    learningObjectivesEn: [
      'Interpret matrices both as coefficient tables and linear transformations, mastering transposition ($A^T$) and non-commutative matrix multiplication.',
      'Formulate structural equilibrium ($\\mathbf{K}\\mathbf{u} = \\mathbf{F}$) and pipe/traffic network balances compactly as $\\mathbf{A}\\mathbf{x} = \\mathbf{b}$.',
      'Read matrix-vector products as linear combinations of columns (Strang’s column picture) and verify matrix dimension compatibility.',
    ],
    introductionFa:
      'وقتی یک قاب ۵ طبقه یا یک خرپای پل با ۲۰۰ عضو را در ETABS یا SAP2000 مدل می‌کنید، نرم‌افزار در پشت صحنه هیچ کار جادویی انجام نمی‌دهد: کل سازه را به یک دستگاه بزرگ معادلات خطی $\\mathbf{K}\\mathbf{u} = \\mathbf{F}$ تبدیل می‌کند! در اینجا $\\mathbf{K}$ ماتریس سختی، $\\mathbf{u}$ بردار تغییرمکان گره‌ها و $\\mathbf{F}$ بردار بارهای خارجی است. جبر خطی، زبان مشترک تحلیل ماتریسی سازه‌ها، روش اجزای محدود، سرشکن‌سازی نقشه‌برداری و تحلیل شبکه‌های آب و ترافیک است.',
    introductionEn:
      'Behind every modern structural solver (ETABS, SAP2000, OpenSees), an entire building or bridge is translated into a linear system $\\mathbf{K}\\mathbf{u} = \\mathbf{F}$, where $\\mathbf{K}$ is stiffness, $\\mathbf{u}$ nodal displacements, and $\\mathbf{F}$ external loads. Linear algebra is the native computational engine of civil engineering.',
    conceptualExplanationFa: [
      '۱. دیدگاه ستونی ضرب $\\mathbf{A}\\mathbf{x}$ (کلید طلایی جبر خطی): به‌جای اینکه فقط سطر در ستون ضرب کنید، ببینید که $\\mathbf{A}\\mathbf{x} = x_1\\mathbf{a}_1 + x_2\\mathbf{a}_2 + \\dots + x_n\\mathbf{a}_n$ است! در سازه، ستون $j$ ماتریس سختی $\\mathbf{K}$ دقیقاً نیروهای گرهی لازم برای ایجاد جابه‌جایی واحد در درجه آزادی $j$ (با ثابت نگه داشتن بقیه گره‌ها) است.',
      '۲. شرط ابعاد و عدم جابه‌جایی در ضرب ماتریسی: ضرب $\\mathbf{A}_{m\\times p}\\mathbf{B}_{p\\times n}$ تنها زمانی تعریف می‌شود که تعداد ستون‌های اولی ($p$) با تعداد سطرهای دومی ($p$) برابر باشد و خروجی ابعاد $m\\times n$ دارد. به‌طور کلی $\\mathbf{A}\\mathbf{B} \\ne \\mathbf{B}\\mathbf{A}$ (مثلاً دوران عضو پیش از کشش با کشش پیش از دوران متفاوت است).',
      '۳. ترانهاده ($\\mathbf{A}^T$) و ماتریس‌های متقارن ($\\mathbf{A}^T = \\mathbf{A}$): در مکانیک سازه‌های خطی الاستیک، طبق قضیه تقابل ماکسول-بتی، ماتریس سختی $\\mathbf{K}$ همیشه «متقارن» است ($K_{ij} = K_{ji}$). همچنین قانون معکوس ترتیب ترانهاده $(\\mathbf{A}\\mathbf{B})^T = \\mathbf{B}^T\\mathbf{A}^T$ در فرمول تبدیل سختی $\\mathbf{K}_G = \\mathbf{T}^T\\mathbf{K}_L\\mathbf{T}$ حیاتی است.',
      '۴. ماتریس‌های خاص در عمران: ماتریس همانی $\\mathbf{I}$ (تبدیل بدون تغییر)، ماتریس قطری (مانند ماتریس جرم متمرکز طبقات $\\mathbf{M} = \\text{diag}(m_1, m_2, \\dots)$) و ماتریس نواری تُنُک (Sparse Banded) که اکثر درایه‌های آن صفرند و باعث حل سریع مدل‌های بزرگ FEM می‌شوند.',
    ],
    conceptualExplanationEn: [
      '1. Strang’s column picture: $\\mathbf{A}\\mathbf{x}$ is a linear combination of the columns of $\\mathbf{A}$. In structural analysis, column $j$ of $\\mathbf{K}$ holds the nodal forces caused by a unit displacement at DOF $j$.',
      '2. Dimension compatibility: $\\mathbf{A}_{m\\times p}\\mathbf{B}_{p\\times n}$ produces an $m\\times n$ matrix, and in general $\\mathbf{A}\\mathbf{B} \\ne \\mathbf{B}\\mathbf{A}$.',
      '3. Transposes and symmetry: by Betti’s reciprocity theorem, linear elastic stiffness matrices are always symmetric ($\\mathbf{K}^T = \\mathbf{K}$), and $(\\mathbf{A}\\mathbf{B})^T = \\mathbf{B}^T\\mathbf{A}^T$.',
      '4. Special civil matrices: identity $\\mathbf{I}$, diagonal lumped mass $\\mathbf{M}$, and sparse banded stiffness matrices.',
    ],
    definitions: [
      {
        termFa: 'ماتریس $m \\times n$ (Matrix)',
        termEn: 'Matrix ($m \\times n$)',
        defFa: 'آرایه‌ای مستطیلی با $m$ سطر و $n$ ستون از اعداد حقیقی (یا مختلط) که درایه سطر $i$ و ستون $j$ آن با $a_{ij}$ نمایش داده می‌شود.',
        defEn: 'Rectangular array of $m$ rows and $n$ columns with entries $a_{ij}$.',
      },
      {
        termFa: 'ماتریس متقارن (Symmetric Matrix)',
        termEn: 'Symmetric Matrix',
        defFa: 'ماتریس مربعی که با ترانهاده‌اش برابر باشد ($\\mathbf{A}^T = \\mathbf{A}$ یا $a_{ij} = a_{ji}$)، مانند ماتریس سختی، جرم و تانسور تنش.',
        defEn: 'Square matrix satisfying $\\mathbf{A}^T = \\mathbf{A}$ (e.g., stiffness, mass, and stress tensors).',
      },
    ],
    formulas: [
      {
        nameFa: 'تعریف ضرب ماتریسی و قانون ترانهاده حاصل‌ضرب',
        nameEn: 'Matrix Multiplication & Transpose of a Product',
        latex: '(AB)_{ij} = \\sum_{k=1}^{p} a_{ik}\\,b_{kj}, \\qquad (AB)^T = B^T A^T',
        symbolsFa: '$A$ ماتریس $m\\times p$ و $B$ ماتریس $p\\times n$.',
        symbolsEn: '$A$ is $m\\times p$ and $B$ is $p\\times n$.',
      },
      {
        nameFa: 'دستگاه تعادل دو فنر سری (مدل پایه $\\mathbf{K}\\mathbf{u} = \\mathbf{F}$)',
        nameEn: 'Two-Spring Series Equilibrium System',
        latex: '\\begin{bmatrix} k_1 + k_2 & -k_2 \\\\ -k_2 & k_2 \\end{bmatrix}\\begin{bmatrix} u_1 \\\\ u_2 \\end{bmatrix} = \\begin{bmatrix} F_1 \\\\ F_2 \\end{bmatrix}',
        symbolsFa: '$k_1, k_2$ سختی فنرها ($\\text{kN/m}$)، $u_1, u_2$ تغییرمکان گره‌ها ($\\text{m}$)، $F_1, F_2$ نیروهای خارجی ($\\text{kN}$).',
        symbolsEn: '$k_1, k_2$ spring stiffnesses, $u_1, u_2$ nodal displacements, $F_1, F_2$ nodal forces.',
      },
    ],
    units: [
      {
        quantityFa: 'درایه ماتریس سختی انتقالی ($K_{ij}$)',
        quantityEn: 'Translational stiffness entry ($K_{ij}$)',
        siUnit: 'kN/m یا N/mm',
        noteFa: 'نیروی لازم برای ایجاد واحد جابه‌جایی؛ در سیستم‌های مرکب انتقالی-دورانی، واحد سطرها متفاوت است (نیرو و لنگر).',
        noteEn: 'Force per unit displacement; coupled translational-rotational systems carry mixed units.',
      },
    ],
    workedExample: {
      titleFa: 'تشکیل دستگاه تعادل ماتریسی $\\mathbf{K}\\mathbf{u}=\\mathbf{F}$ برای سامانه دو فنر سری (داده آموزشی فرضی)',
      titleEn: 'Forming $\\mathbf{K}\\mathbf{u}=\\mathbf{F}$ for a 2-Spring System (Hypothetical Data)',
      givenFa:
        'در سامانه دو فنر سری متصل به دیوار، سختی فنر اول $k_1 = 200\\,\\text{kN/m}$ و فنر دوم $k_2 = 100\\,\\text{kN/m}$ است. نیروهای افقی $F_1 = 10\\,\\text{kN}$ و $F_2 = 20\\,\\text{kN}$ به گره‌های ۱ و ۲ وارد می‌شوند (داده آموزشی فرضی). ماتریس سختی $\\mathbf{K}$ را بنویسید و درستی بردار تغییرمکان $\\mathbf{u} = [0.15,\\; 0.35]^T\\,\\text{m}$ را با ضرب ماتریسی تایید کنید.',
      givenEn:
        'Given $k_1=200\\,\\text{kN/m}$, $k_2=100\\,\\text{kN/m}$, $F_1=10\\,\\text{kN}$, $F_2=20\\,\\text{kN}$ (hypothetical), assemble $\\mathbf{K}$ and verify $\\mathbf{u}=[0.15, 0.35]^T\\,\\text{m}$.',
      steps: [
        {
          fa: 'گام ۱ — نوشتن معادلات تعادل دو گره: $k_1 u_1 - k_2(u_2 - u_1) = F_1$ و $k_2(u_2 - u_1) = F_2$:',
          en: 'Step 1 — Write nodal equilibrium equations:',
          latex: '\\mathbf{K} = \\begin{bmatrix} 200+100 & -100 \\\\ -100 & 100 \\end{bmatrix} = \\begin{bmatrix} 300 & -100 \\\\ -100 & 100 \\end{bmatrix}\\;\\text{kN/m}',
        },
        {
          fa: 'گام ۲ — ضرب ماتریس $\\mathbf{K}$ در بردار $\\mathbf{u}$:',
          en: 'Step 2 — Multiply $\\mathbf{K}\\mathbf{u}$:',
          latex: '\\mathbf{K}\\mathbf{u} = \\begin{bmatrix} 300(0.15) - 100(0.35) \\\\ -100(0.15) + 100(0.35) \\end{bmatrix} = \\begin{bmatrix} 45 - 35 \\\\ -15 + 35 \\end{bmatrix} = \\begin{bmatrix} 10 \\\\ 20 \\end{bmatrix}\\;\\text{kN} = \\mathbf{F}',
        },
      ],
      answerFa: 'ماتریس سختی متقارن است و $\\mathbf{K}\\mathbf{u} = [10, 20]^T\\,\\text{kN}$ دقیقاً با بردار بار خارجی منطبق است ✓.',
      answerEn: 'The symmetric stiffness matrix verifies $\\mathbf{K}\\mathbf{u} = [10, 20]^T\\,\\text{kN} = \\mathbf{F}$ ✓.',
    },
    diagramType: 'math_d_matrix_system',
    diagramCaptionFa:
      'شکل D1: مدل دو فنر سری $\\mathbf{K}\\mathbf{u}=\\mathbf{F}$ و نمایش هندسی نگاشت مربع واحد توسط ماتریس $2\\times 2$.',
    diagramCaptionEn:
      'Fig. D1: 2-spring equilibrium matrix $\\mathbf{K}\\mathbf{u}=\\mathbf{F}$ and 2×2 geometric area mapping.',
    commonMistakesFa: [
      'ضرب کردن درایه‌به‌درایه دو ماتریس به جای ضرب ماتریسی سطر در ستون!',
      'فرض کردن جابه‌جایی در ضرب ماتریسی ($AB = BA$)؛ در حالی که حتی ممکن است $BA$ اصلاً تعریف نشده باشد.',
      'نوشتن $(AB)^T = A^T B^T$ به جای ترتیب معکوس $B^T A^T$.',
    ],
    commonMistakesEn: [
      'Multiplying matrices element-by-element instead of row-by-column.',
      'Assuming $AB = BA$ in matrix products.',
      'Writing $(AB)^T = A^T B^T$ instead of reversing order to $B^T A^T$.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ در تحلیل ماتریسی سازه‌ها (`fac02`)، اجزای محدود، شبکه‌های توزیع آب (معادلات گرهی)، و ماتریس‌های تبدیل مختصات در نقشه‌برداری (`fac09`).',
    ],
    practicalNotesEn: [
      'Core entry point to Matrix Structural Analysis (`fac02`), FEM, water distribution networks, and surveying coordinate transforms.',
    ],
    exercises: [
      {
        id: 'f12_d1_ex1',
        questionFa: 'اگر ماتریس تبدیل مختصات $\\mathbf{T}$ دارای ابعاد $4\\times 6$ و ماتریس سختی محلی $\\mathbf{K}_L$ دارای ابعاد $4\\times 4$ باشد، ابعاد ماتریس سختی سراسری $\\mathbf{K}_G = \\mathbf{T}^T \\mathbf{K}_L \\mathbf{T}$ چقدر است؟',
        questionEn: 'If $\\mathbf{T}$ is $4\\times 6$ and $\\mathbf{K}_L$ is $4\\times 4$, what are the dimensions of $\\mathbf{K}_G = \\mathbf{T}^T \\mathbf{K}_L \\mathbf{T}$?',
        solutionFa: 'ابعاد $\\mathbf{T}^T$ برابر $6\\times 4$ است؛ پس $(6\\times 4)(4\\times 4)(4\\times 6) = 6\\times 6$.',
        solutionEn: '$\\mathbf{T}^T$ is $6\\times 4$, so $(6\\times 4)(4\\times 4)(4\\times 6) \\to 6\\times 6$.',
        solutionLatex: '(6\\times 4)(4\\times 4)(4\\times 6) \\implies 6\\times 6',
      },
    ],
    summaryFa:
      'ماتریس‌ها زبان فشرده دستگاه‌های چندمجهولی و تبدیل‌های هندسی فضا هستند. تسلط بر ضرب ماتریسی، دیدگاه ستونی و تقارن ماتریس سختی $\\mathbf{K}\\mathbf{u} = \\mathbf{F}$ زیربنای کل تحلیل‌های کامپیوتری عمران است.',
    summaryEn:
      'Matrices compactly express multi-DOF civil equilibrium systems and spatial transforms, forming the bedrock of modern structural computation.',
    references: [
      'Gilbert Strang, Introduction to Linear Algebra (6th Ed., 2023) — Chapters 1 & 2',
      'MIT OCW 18.06 / 18.06SC Linear Algebra — Unit 1 [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_linalg_lab',
      interactiveSandboxDefaultTab: 'matrix_transform_lab',
      physicalInterpretationFa:
        'هر ماتریس یک دستگاه خطی سازه‌ای یا هندسی است که ورودی (تغییرمکان یا بردار مکان) را می‌گیرد و خروجی (نیرو یا بردار تغییرشکل‌یافته) تحویل می‌دهد.',
      physicalInterpretationEn:
        'Every matrix acts as a linear operator mapping input displacements/coordinates into output forces or deformed coordinates.',
      tieredExercises: [
        {
          id: 'te_d1_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'ترانهاده حاصل‌ضرب دو ماتریس سازگار $(AB)^T$ همواره برابر کدام است؟',
          questionEn: 'For compatible matrices $A$ and $B$, $(AB)^T$ always equals:',
          optionsFa: ['$A^T B^T$', '$B^T A^T$', '$A B^T$', '$B A$'],
          optionsEn: ['$A^T B^T$', '$B^T A^T$', '$A B^T$', '$B A$'],
          correctIndex: 1,
          solutionFa: 'ترانهاده حاصل‌ضرب ترتیب ماتریس‌ها را معکوس می‌کند: $(AB)^T = B^T A^T$.',
          solutionEn: 'Transposing a product reverses the order: $(AB)^T = B^T A^T$.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_d1_mul',
          level: 'basic',
          titleFa: 'تمرین تعاملی: محاسبه نیروی گرهی از ضرب $\\mathbf{K}\\mathbf{u}$',
          titleEn: 'Interactive Walkthrough: Computing Nodal Force $\\mathbf{K}\\mathbf{u}$',
          contextFa: 'ماتریس سختی $\\mathbf{K} = \\begin{bmatrix} 2 & -1 \\\\ -1 & 1 \\end{bmatrix}$ و بردار جابه‌جایی $\\mathbf{u} = \\begin{bmatrix} 3 \\\\ 5 \\end{bmatrix}$ داده شده است.',
          contextEn: 'Given $\\mathbf{K}=[[2,-1],[-1,1]]$ and $\\mathbf{u}=[3, 5]^T$.',
          steps: [
            {
              id: 'iw_d1_s1',
              promptFa: 'مؤلفه اول نیروی گرهی $F_1 = 2(3) + (-1)(5)$ چقدر است؟',
              promptEn: 'Compute first nodal force $F_1 = 2(3) + (-1)(5)$:',
              inputType: 'number',
              unit: 'kN',
              expectedNumber: 1,
              tolerance: 0.01,
              hintFa: '$6 - 5 = 1$.',
              hintEn: '$6 - 5 = 1$.',
              simplerExampleFa: 'سطر اول ماتریس را در ستون بردار ضرب و جمع کنید.',
              simplerExampleEn: 'Dot row 1 of $\\mathbf{K}$ with vector $\\mathbf{u}$.',
              deeperNoteFa: 'مؤلفه دوم نیز $F_2 = -1(3) + 1(5) = 2\\,\\text{kN}$ می‌شود (دقیقاً سناریوی پیش‌فرض آزمایشگاه ۴!).',
              deeperNoteEn: 'Row 2 gives $F_2 = 2\\,\\text{kN}$, matching Lab 4’s default preset.',
              remedialNoteFa: '$2\\times 3 - 1\\times 5 = 1$.',
              remedialNoteEn: '$2\\times 3 - 5 = 1$.',
              misconceptions: [
                { matchValue: 11, feedbackFa: 'به علامت منفی درایه $k_{12} = -1$ دقت کنید!', feedbackEn: 'Watch the minus sign on $k_{12} = -1$!' },
              ],
              solutionFa: '$F_1 = 2(3) - 5 = 1\\,\\text{kN}$.',
              solutionEn: '$F_1 = 1\\,\\text{kN}$.',
              solutionLatex: 'F_1 = 2(3) + (-1)(5) = 1\\,\\text{kN}',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_strang_6e', 'bib_lay_6e', 'bib_mit_1806'],
      crossFacultyLinks: [
        {
          facultyId: 'fac02',
          lessonId: 'f2_matrix',
          labelFa: 'تحلیل ماتریسی سازه‌ها (fac02)',
          labelEn: 'Matrix Structural Analysis (fac02)',
          relationFa: 'تشکیل مستقیم دستگاه $\\mathbf{K}\\mathbf{u}=\\mathbf{F}$ برای خرپاها و قاب‌ها.',
          relationEn: 'Direct formulation of $\\mathbf{K}\\mathbf{u}=\\mathbf{F}$ for trusses and frames.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_d1_1',
          category: 'conceptual',
          frontFa: 'معنای فیزیکی ستون $j$ ماتریس سختی سازه $\\mathbf{K}$ چیست؟',
          frontEn: 'What is the physical meaning of column $j$ of stiffness matrix $\\mathbf{K}$?',
          backFa: 'نیروهای گرهی لازم در تمام درجات آزادی برای ایجاد تغییرمکان واحد $u_j = 1$ در حالی که سایر درجات آزادی صفر نگه داشته شده‌اند.',
          backEn: 'Nodal forces required to impose $u_j = 1$ while keeping all other DOFs fixed at zero.',
        },
      ],
      qualityRubric: { depth25: 23, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-D2: Gaussian Elimination, Gauss-Jordan, Determinants & Matrix Inverse
  // =========================================================================
  f12_d2: {
    subtopicId: 'f12_d2',
    facultyId: 'fac12',
    code: 'MATH-D2',
    titleFa: 'حذف گاوسی، گاوس-ژردن، دترمینان و وارون ماتریس',
    titleEn: 'Gaussian Elimination, Gauss-Jordan, Determinants & Matrix Inverse',
    prerequisitesFa: ['جبر ماتریسی و دستگاه معادلات خطی (درس MATH-D1)'],
    prerequisitesEn: ['Matrix Operations & Linear Systems (MATH-D1)'],
    learningObjectivesFa: [
      'اجرای سیستماتیک حذف گاوسی با محورگیری جزئی (Partial Pivoting) و جایگذاری پس‌رو برای حل دقیق $\\mathbf{A}\\mathbf{x}=\\mathbf{b}$.',
      'محاسبه وارون ماتریس با روش گاوس-ژردن ($[A\\mid I] \\to [I\\mid A^{-1}]$) و درک چرایی عدم محاسبه صریح $A^{-1}$ در مدل‌های بزرگ FEM.',
      'درک معنای هندسی-سازه‌ای دترمینان ($|\\det A|$ = ضریب تغییر مساحت/حجم، و $\\det K = 0$ = ناپایداری هندسی یا مکانیزم).',
    ],
    learningObjectivesEn: [
      'Execute Gaussian elimination with partial pivoting and back-substitution to solve $\\mathbf{A}\\mathbf{x}=\\mathbf{b}$.',
      'Compute inverses via Gauss-Jordan elimination and understand why large FEM solvers avoid explicit $A^{-1}$.',
      'Interpret determinants geometrically (area/volume scaling) and structurally ($\\det K = 0$ signifies a mechanism).',
    ],
    introductionFa:
      'چگونه یک دستگاه ۱۰۰۰ معادله و ۱۰۰۰ مجهول تغییرمکان سازه حل می‌شود؟ نه با قاعده کرامر (که میلیاردها سال طول می‌کشد!) و نه با محاسبه مستقیم وارون ماتریس، بلکه با الگوریتم هوشمندانه «حذف گاوسی». در این درس حذف گاوسی، محورگیری برای پایداری عددی، ماتریس‌های دوران متعامد ($Q^{-1} = Q^T$) و هشدار حیاتی $\\det(\\mathbf{K}) = 0$ در تشخیص ناپایداری سازه‌ها را می‌آموزید.',
    introductionEn:
      'How do engineering solvers handle 100,000-DOF structural models? Not via Cramer’s rule or explicit inverses, but via Gaussian elimination and factorization. Here you master elimination, pivoting, orthogonal rotation inverses ($Q^{-1}=Q^T$), and the structural singularity alarm $\\det(K)=0$.',
    conceptualExplanationFa: [
      '۱. حذف گاوسی در دو فاز: (الف) حذف پیش‌رو با سه عمل سطری مجاز برای تبدیل ماتریس به فرم مثلثی بالا $\\mathbf{U}$ (ایجاد صفر زیر درایه‌های محوری یا Pivot)؛ (ب) جایگذاری پس‌رو از آخرین معادله به بالا.',
      '۲. چرا «محورگیری جزئی» (Partial Pivoting) حیاتی است؟ اگر درایه محوری صفر یا بسیار کوچک باشد (مثلاً $10^{-12}$)، تقسیم بر آن باعث فاجعه خطای گردکردن می‌شود. جابه‌جا کردن سطر با بزرگ‌ترین قدرمطلق ستون، دقت عددی را نجات می‌دهد.',
      '۳. دترمینان ($\\det A$) — ضریب تغییر حجم و سنجش پایداری: در آزمایشگاه ۴ می‌بینید که مساحت متوازی‌الاضلاع تصویر مربع واحد دقیقاً برابر $|\\det A|$ است. اگر $\\det A = 0$ شود، فضای دوبعدی روی یک خط له می‌شود و بازگشت‌پذیر (وارون‌پذیر) نیست — در سازه یعنی مکانیزم ناپایدار!',
      '۴. نکته طلایی مهندسی: برای ماتریس دوران مختصات عضو $\\mathbf{Q}$ (متعامد)، هرگز نیازی به محاسبه وارون نیست؛ زیرا دقیقاً $\\mathbf{Q}^{-1} = \\mathbf{Q}^T$ است!',
    ],
    conceptualExplanationEn: [
      '1. Gaussian elimination transforms $[A\\mid b]$ to upper-triangular $[U\\mid c]$, followed by back-substitution.',
      '2. Partial pivoting swaps rows to place the largest magnitude pivot on the diagonal, preventing division-by-zero and round-off blowup.',
      '3. Geometrically $|\\det A|$ scales area/volume; $\\det A = 0$ collapses dimension and signals structural instability.',
      '4. Orthogonal coordinate rotation matrices satisfy $\\mathbf{Q}^{-1} = \\mathbf{Q}^T$, avoiding costly inversion.',
    ],
    definitions: [
      {
        termFa: 'عنصر محوری (Pivot)',
        termEn: 'Pivot Element',
        defFa: 'اولین درایه غیرصفر در هر سطر پس از حذف گاوسی؛ تعداد محورهای غیرصفر دقیقاً برابر رتبه ماتریس است.',
        defEn: 'First nonzero diagonal/leading entry used to eliminate entries below it; pivot count equals matrix rank.',
      },
      {
        termFa: 'ماتریس منفرد (Singular Matrix)',
        termEn: 'Singular Matrix',
        defFa: 'ماتریس مربعی با $\\det(A) = 0$ که وارون‌پذیر نیست و در تحلیل سازه نشانگر ناپایداری یا کمبود تکیه‌گاه است.',
        defEn: 'Square matrix with $\\det(A)=0$, lacking an inverse and indicating a structural mechanism.',
      },
    ],
    formulas: [
      {
        nameFa: 'دترمینان و وارون ماتریس $2\\times 2$ و خاصیت ماتریس متعامد',
        nameEn: '2×2 Determinant, Inverse & Orthogonal Rotation Property',
        latex: '\\det\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} = ad - bc, \\quad A^{-1} = \\dfrac{1}{ad-bc}\\begin{bmatrix} d & -b \\\\ -c & a \\end{bmatrix}, \\quad Q^{-1} = Q^T',
        symbolsFa: 'وارون تنها به شرط $ad - bc \\ne 0$ وجود دارد؛ $Q$ ماتریس دوران متعامد.',
        symbolsEn: 'Inverse exists iff $ad-bc \\ne 0$; $Q$ orthogonal rotation matrix.',
      },
      {
        nameFa: 'قانون معکوس حاصل‌ضرب و دترمینان مثلثی',
        nameEn: 'Product Inverse Rule & Triangular Determinant',
        latex: '(AB)^{-1} = B^{-1}A^{-1}, \\qquad \\det(U) = \\prod_{i=1}^{n} u_{ii}',
        symbolsFa: '$u_{ii}$ درایه‌های قطر اصلی (محورها) پس از حذف گاوسی بدون تعویض سطر.',
        symbolsEn: '$u_{ii}$ diagonal pivots of upper-triangular $U$.',
      },
    ],
    units: [
      {
        quantityFa: 'درایه ماتریس انعطاف‌پذیری ($\\mathbf{F} = \\mathbf{K}^{-1}$)',
        quantityEn: 'Flexibility matrix entry ($K^{-1}$)',
        siUnit: 'm/kN یا mm/N',
        noteFa: 'وارون ماتریس سختی همان ماتریس انعطاف‌پذیری (تغییرمکان به ازای بار واحد) است.',
        noteEn: 'The inverse of stiffness is the structural flexibility matrix (displacement per unit load).',
      },
    ],
    workedExample: {
      titleFa: 'حل دستگاه تغییرمکان سازه با حذف گاوسی و کنترل دترمینان (داده آموزشی فرضی)',
      titleEn: 'Solving a 3-DOF System via Gaussian Elimination (Hypothetical Data)',
      givenFa:
        'دستگاه تعادل سه گره یک سازه آموزشی به صورت $2u_1 - u_2 = 1$، $-u_1 + 2u_2 - u_3 = 0$ و $-u_2 + u_3 = 1$ داده شده است (داده آموزشی فرضی). با حذف گاوسی مقادیر $u_1, u_2, u_3$ و دترمینان ماتریس را بیابید.',
      givenEn:
        'Solve $2u_1 - u_2 = 1$, $-u_1 + 2u_2 - u_3 = 0$, $-u_2 + u_3 = 1$ via Gaussian elimination and compute $\\det(K)$.',
      steps: [
        {
          fa: 'گام ۱ — حذف $u_1$ از سطر ۲ با $R_2 \\leftarrow R_2 + \\tfrac{1}{2}R_1$:',
          en: 'Step 1 — Eliminate $u_1$ from row 2 ($R_2 \\leftarrow R_2 + 0.5 R_1$):',
          latex: '1.5\\,u_2 - u_3 = 0.5',
        },
        {
          fa: 'گام ۲ — حذف $u_2$ از سطر ۳ با $R_3 \\leftarrow R_3 + \\tfrac{2}{3}R_2$:',
          en: 'Step 2 — Eliminate $u_2$ from row 3 ($R_3 \\leftarrow R_3 + (2/3)R_2$):',
          latex: '\\dfrac{1}{3}\\,u_3 = \\dfrac{4}{3} \\implies u_3 = 4',
        },
        {
          fa: 'گام ۳ — جایگذاری پس‌رو و حاصل‌ضرب محورها برای دترمینان:',
          en: 'Step 3 — Back-substitute and multiply pivots for $\\det(K)$:',
          latex: 'u_2 = \\dfrac{0.5 + 4}{1.5} = 3, \\quad u_1 = \\dfrac{1 + 3}{2} = 2, \\quad \\det(K) = 2 \\times 1.5 \\times \\dfrac{1}{3} = 1',
        },
      ],
      answerFa: 'بردار تغییرمکان یکتا برابر $\\mathbf{u} = [2, 3, 4]^T$ و $\\det(\\mathbf{K}) = 1 > 0$ (پایدار ✓).',
      answerEn: 'Unique displacement vector $\\mathbf{u} = [2, 3, 4]^T$ with $\\det(\\mathbf{K}) = 1 > 0$.',
    },
    diagramType: 'math_d_matrix_system',
    diagramCaptionFa:
      'شکل D2: معنای هندسی دترمینان به عنوان مساحت تصویر مربع واحد و ناپایداری در $\\det(K)=0$.',
    diagramCaptionEn:
      'Fig. D2: Geometric determinant area factor and singularity at $\\det(K)=0$.',
    commonMistakesFa: [
      'فراموش کردن اعمال عمل سطری روی بردار سمت راست $\\mathbf{b}$ هنگام حذف گاوسی!',
      'فراموش کردن تغییر علامت دترمینان هنگام جابه‌جایی دو سطر ماتریس.',
      'محاسبه صریح $K^{-1}$ در مدل‌های بزرگ به جای حل مستقیم دستگاه با حذف گاوسی یا تجزیه LU.',
    ],
    commonMistakesEn: [
      'Applying row operations to $A$ while forgetting to update right-hand side $b$.',
      'Forgetting that each row swap flips the sign of $\\det(A)$.',
      'Explicitly inverting large sparse stiffness matrices instead of factoring them.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ در روش سختی مستقیم (`fac02`)، تحلیل قاب‌های دوبعدی و سه‌بعدی، و تشخیص خطای "Ill-conditioned / Zero Pivot" در SAP2000 و ETABS.',
    ],
    practicalNotesEn: [
      'Directly explains Direct Stiffness solvers (`fac02`) and "Zero Pivot / Instability" warnings in ETABS/SAP2000.',
    ],
    exercises: [
      {
        id: 'f12_d2_ex1',
        questionFa: 'وارون ماتریس دوران $\\mathbf{Q} = \\begin{bmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{bmatrix}$ را بیابید و نشان دهید $\\det(\\mathbf{Q}) = 1$ و $\\mathbf{Q}^{-1} = \\mathbf{Q}^T$.',
        questionEn: 'Find the inverse of rotation matrix $\\mathbf{Q}$ and verify $\\det(\\mathbf{Q})=1$ and $\\mathbf{Q}^{-1}=\\mathbf{Q}^T$.',
        solutionFa: '$\\det(\\mathbf{Q}) = \\cos^2\\theta + \\sin^2\\theta = 1$. طبق فرمول وارون ۲×۲ داریم $\\mathbf{Q}^{-1} = \\begin{bmatrix} \\cos\\theta & \\sin\\theta \\\\ -\\sin\\theta & \\cos\\theta \\end{bmatrix} = \\mathbf{Q}^T$.',
        solutionEn: '$\\det(\\mathbf{Q}) = \\cos^2\\theta + \\sin^2\\theta = 1$, and the 2×2 inverse formula yields exactly $\\mathbf{Q}^T$.',
        solutionLatex: '\\mathbf{Q}^{-1} = \\begin{bmatrix} \\cos\\theta & \\sin\\theta \\\\ -\\sin\\theta & \\cos\\theta \\end{bmatrix} = \\mathbf{Q}^T',
      },
    ],
    summaryFa:
      'حذف گاوسی موتور اصلی حل دستگاه‌های خطی است؛ دترمینان تغییر حجم و وارون‌پذیری را می‌سنجد؛ و صفر شدن محور (Zero Pivot) دقیقاً زنگ خطر ناپایداری سازه در نرم‌افزارهای تحلیل است.',
    summaryEn:
      'Gaussian elimination drives linear solvers, determinants measure volume scaling and invertibility, and zero pivots signal structural mechanisms.',
    references: [
      'Gilbert Strang, Introduction to Linear Algebra (6th Ed., 2023) — Chapters 2 & 5',
      'Lay, Lay & McDonald, Linear Algebra and Its Applications (6th Ed., 2021) — Chapters 1–3',
      'MIT OCW 18.06SC — Elimination & Determinants [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_linalg_lab',
      interactiveSandboxDefaultTab: 'matrix_transform_lab',
      physicalInterpretationFa:
        'در تحلیل سازه، برخورد با محور صفر (Zero Pivot) هنگام حذف گاوسی یعنی حداقل یک درجه آزادی بدون هیچ سختی مهارکننده باقی مانده و سازه می‌تواند آزادانه حرکت کند.',
      physicalInterpretationEn:
        'A zero pivot during elimination means at least one DOF lacks restraint and can move freely as a mechanism.',
      tieredExercises: [
        {
          id: 'te_d2_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'وارون یک ماتریس دوران متعامد $\\mathbf{Q}$ کدام است؟',
          questionEn: 'What is the inverse of an orthogonal rotation matrix $\\mathbf{Q}$?',
          optionsFa: ['$-\\mathbf{Q}$', '$\\mathbf{Q}^T$', '$2\\mathbf{Q}$', 'ماتریس دوران وارون ندارد'],
          optionsEn: ['$-\\mathbf{Q}$', '$\\mathbf{Q}^T$', '$2\\mathbf{Q}$', 'Non-invertible'],
          correctIndex: 1,
          solutionFa: 'برای هر ماتریس متعامد، $\\mathbf{Q}^T\\mathbf{Q} = \\mathbf{I}$ بنابراین $\\mathbf{Q}^{-1} = \\mathbf{Q}^T$.',
          solutionEn: 'Orthogonality means $\\mathbf{Q}^T\\mathbf{Q} = \\mathbf{I}$, so $\\mathbf{Q}^{-1} = \\mathbf{Q}^T$.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_d2_det',
          level: 'basic',
          titleFa: 'تمرین تعاملی: تشخیص پایداری با دترمینان',
          titleEn: 'Interactive Walkthrough: Determinant Stability Check',
          contextFa: 'ماتریس سختی $\\mathbf{K} = \\begin{bmatrix} 4 & -2 \\\\ -2 & 3 \\end{bmatrix}$ داده شده است.',
          contextEn: 'Given stiffness matrix $\\mathbf{K} = [[4, -2], [-2, 3]]$.',
          steps: [
            {
              id: 'iw_d2_s1',
              promptFa: 'مقدار دترمینان $\\det(\\mathbf{K}) = (4)(3) - (-2)(-2)$ چقدر است؟',
              promptEn: 'Compute $\\det(\\mathbf{K}) = (4)(3) - (-2)(-2)$:',
              inputType: 'number',
              unit: '',
              expectedNumber: 8,
              tolerance: 0.01,
              hintFa: '$12 - 4 = 8$.',
              hintEn: '$12 - 4 = 8$.',
              simplerExampleFa: 'ضرب قطر اصلی ($12$) منهای ضرب قطر فرعی ($4$).',
              simplerExampleEn: 'Main diagonal product ($12$) minus anti-diagonal product ($4$).',
              deeperNoteFa: 'چون $k_{11} = 4 > 0$ و $\\det(\\mathbf{K}) = 8 > 0$، ماتریس متقارن مثبت معین و سازه کاملاً پایدار است.',
              deeperNoteEn: 'Since $k_{11}>0$ and $\\det>0$, $\\mathbf{K}$ is symmetric positive definite (stable).',
              remedialNoteFa: '$4\\times 3 - (-2)\\times(-2) = 12 - 4 = 8$.',
              remedialNoteEn: '$12 - 4 = 8$.',
              misconceptions: [
                { matchValue: 16, feedbackFa: 'دقت کنید $(-2)\\times(-2) = +4$ است و باید از $12$ کم شود ($12 - 4 = 8$).', feedbackEn: 'Note $(-2)(-2)=+4$, which is subtracted: $12 - 4 = 8$.' },
              ],
              solutionFa: '$\\det(\\mathbf{K}) = 12 - 4 = 8$.',
              solutionEn: '$\\det(\\mathbf{K}) = 8$.',
              solutionLatex: '\\det(\\mathbf{K}) = (4)(3) - (-2)(-2) = 8',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_strang_6e', 'bib_lay_6e', 'bib_mit_1806sc'],
      crossFacultyLinks: [
        {
          facultyId: 'fac02',
          lessonId: 'f2_stiffness',
          labelFa: 'روش سختی مستقیم و ناپایداری سازه (fac02)',
          labelEn: 'Direct Stiffness & Stability (fac02)',
          relationFa: 'استفاده از حذف گاوسی و کنترل محور صفر برای تشخیص ناپایداری مدل سازه.',
          relationEn: 'Gaussian elimination and zero-pivot instability detection in direct stiffness.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_d2_1',
          category: 'conceptual',
          frontFa: 'پیام خطای Zero Pivot / Singular Stiffness در ETABS چه معنای ریاضی دارد؟',
          frontEn: 'What does a Zero Pivot / Singular Stiffness error mean mathematically?',
          backFa: '$\\det(\\mathbf{K}) = 0$ (رتبه ناقص)؛ یعنی سازه یا یکی از گره‌های آن فاقد قید کافی بوده و امکان حرکت جسم صلب یا مکانیزم دارد.',
          backEn: '$\\det(\\mathbf{K})=0$ (rank-deficient): insufficient restraint causing a rigid-body mode or mechanism.',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-D3: Vector Spaces, Linear Independence, Basis, Rank & Null Space
  // =========================================================================
  f12_d3: {
    subtopicId: 'f12_d3',
    facultyId: 'fac12',
    code: 'MATH-D3',
    titleFa: 'فضای برداری، استقلال خطی، پایه، رتبه ماتریس و فضای پوچ',
    titleEn: 'Vector Spaces, Linear Independence, Basis, Rank & Null Space',
    prerequisitesFa: ['حذف گاوسی و دترمینان (درس MATH-D2)'],
    prerequisitesEn: ['Gaussian Elimination & Determinants (MATH-D2)'],
    learningObjectivesFa: [
      'درک شهودی فضای برداری، زیرفضا، استقلال خطی، پوشش (Span) و پایه (Basis) به عنوان کمینه‌ترین مجموعه بردارهای مستقل.',
      'تعیین دقیق رتبه ماتریس ($r = \\text{rank}(A)$)، فضای ستونی $\\text{Col}(A)$ و فضای پوچ $\\text{Null}(A)$ و قضیه رتبه-پوچی ($r + \\dim\\text{Null}(A) = n$).',
      'تفسیر مهندسی فضای پوچ ماتریس سختی (حرکت‌های جسم صلب و مکانیزم‌ها) و فضای پوچ ماتریس تعادل (نیروهای خودمتعادل در سازه‌های نامعین استاتیکی).',
    ],
    learningObjectivesEn: [
      'Understand vector spaces, subspaces, linear independence, span, and basis intuitively.',
      'Compute matrix rank, column space $\\text{Col}(A)$, null space $\\text{Null}(A)$, and apply the Rank-Nullity Theorem ($r + \\text{nullity} = n$).',
      'Interpret $\\text{Null}(K)$ as rigid-body/mechanism modes and $\\text{Null}(A_{\\text{eq}})$ as self-equilibrating redundant forces in indeterminate structures.',
    ],
    introductionFa:
      'بسیاری از دانشجویان تصور می‌کنند «فضای برداری»، «رتبه» و «فضای پوچ» صرفاً مباحث انتزاعی ریاضی محض‌اند؛ اما در حقیقت یکی از عمیق‌ترین ابزارهای مهندسی سازه هستند! به یک خرپای معلق در فضا (بدون تکیه‌گاه) فکر کنید: اگر کل خرپا را $5\\,\\text{cm}$ به راست ببرید، هیچ عضوی کشیده یا فشرده نمی‌شود و نیروی داخلی صفر است ($\\mathbf{K}\\mathbf{u} = \\mathbf{0}$ با $\\mathbf{u} \\ne \\mathbf{0}$). این یعنی حرکات جسم صلب دقیقاً بردارهای «فضای پوچ» ماتریس سختی هستند! همچنین در یک سازه نامعین، درجه نامعینی استاتیکی دقیقاً بعد فضای پوچ ماتریس تعادل است.',
    introductionEn:
      'Far from abstract theory, rank and null space directly govern structural stability and indeterminacy: rigid-body motions and collapse mechanisms of an unrestrained frame are precisely the vectors in $\\text{Null}(\\mathbf{K})$, while static indeterminacy equals the nullity of the equilibrium matrix!',
    conceptualExplanationFa: [
      '۱. استقلال خطی یعنی «هیچ برداری اضافه و تکراری نیست»: مجموعه‌ای از بردارها مستقل خطی است اگر هیچ‌کدام را نتوان به صورت ترکیب خطی بقیه ساخت. در نقشه‌برداری یا سازه، اگر دو تکیه‌گاه یا دو معادله تعادل وابسته خطی باشند، اطلاعات جدیدی اضافه نمی‌کنند و سازه دچار ناپایداری پنهان می‌شود.',
      '۲. رتبه ماتریس ($r$) و قضیه رتبه-پوچی: پس از حذف گاوسی، تعداد محورهای غیرصفر برابر «رتبه» ($r$) است. اگر ماتریس $m\\times n$ باشد، تعداد متغیرهای آزاد برابر $n - r$ است که دقیقاً بعد فضای پوچ $\\text{Null}(A)$ نام دارد: $\\text{rank}(A) + \\dim\\text{Null}(A) = n$.',
      '۳. چهار زیرفضای بنیادی استرانگ در مکانیک سازه: فضای ستونی $\\text{Col}(K)$ مجموعه تمام بارهای قابل تحمل توسط سازه است؛ فضای پوچ $\\text{Null}(K)$ مجموعه تغییرمکان‌های بدون کرنش (مکانیزم‌ها و حرکات جسم صلب) است. شرط پایداری کامل سازه این است که پس از اعمال قیود تکیه‌گاهی، $\\text{Null}(K) = \\{\\mathbf{0}\\}$ (رتبه کامل) شود.',
      '۴. رابطه معینی/نامعینی استاتیکی با رتبه: اگر ماتریس تعادل $\\mathbf{B}_{m\\times n}$ تعداد $m$ معادله تعادل گرهی و $n$ نیروی مجهول اعضا را بهم وصل کند ($\\mathbf{B}\\mathbf{f} = \\mathbf{P}$)، آنگاه $s = n - r$ درجه نامعینی استاتیکی (تعداد نیروهای اضافی یا Redundants) و $k = m - r$ تعداد مکانیزم‌های ناپایدار است!',
    ],
    conceptualExplanationEn: [
      '1. Linear independence means zero redundancy: no column can be built from the others.',
      '2. Rank $r$ equals the number of pivots, and Rank-Nullity guarantees $r + \\dim\\text{Null}(A) = n$.',
      '3. For stiffness matrices, $\\text{Null}(K)$ contains strain-free rigid-body/mechanism modes; adding proper supports forces $\\text{Null}(K) = \\{\\mathbf{0}\\}$.',
      '4. For an equilibrium matrix $\\mathbf{B}_{m\\times n}$, static indeterminacy is $s = n - r$ and mechanism count is $k = m - r$.',
    ],
    definitions: [
      {
        termFa: 'رتبه ماتریس (Rank)',
        termEn: 'Matrix Rank',
        defFa: 'تعداد سطرها یا ستون‌های مستقل خطی (برابر تعداد محورهای غیرصفر پس از حذف گاوسی).',
        defEn: 'Number of linearly independent rows/columns (equals the pivot count).',
      },
      {
        termFa: 'فضای پوچ (Null Space)',
        termEn: 'Null Space ($\\text{Null}(A)$)',
        defFa: 'مجموعه تمام بردارهای $\\mathbf{x}$ که معادله همگن $\\mathbf{A}\\mathbf{x} = \\mathbf{0}$ را ارضا می‌کنند.',
        defEn: 'Set of all solutions $\\mathbf{x}$ satisfying the homogeneous system $\\mathbf{A}\\mathbf{x} = \\mathbf{0}$.',
      },
    ],
    formulas: [
      {
        nameFa: 'قضیه بنیادی رتبه و پوچی (Rank-Nullity Theorem)',
        nameEn: 'Rank-Nullity Theorem',
        latex: '\\operatorname{rank}(A) + \\dim\\bigl(\\operatorname{Null}(A)\\bigr) = n',
        symbolsFa: '$A$ ماتریس $m\\times n$، $n$ تعداد ستون‌ها (مجهول‌ها).',
        symbolsEn: '$A$ is $m\\times n$, $n$ number of columns (unknowns).',
      },
      {
        nameFa: 'قانون ماکسول تعمیم‌یافته در تحلیل سازه با رتبه ماتریس تعادل',
        nameEn: 'Generalized Maxwell Rule via Equilibrium Matrix Rank',
        latex: 's = n - r \\;(\\text{Redundants}), \\qquad k = m - r \\;(\\text{Mechanisms})',
        symbolsFa: '$m$ تعداد معادلات تعادل، $n$ تعداد مجهولات نیرو، $r = \\operatorname{rank}(B)$.',
        symbolsEn: '$m$ equilibrium equations, $n$ unknown member/reaction forces, $r = \\operatorname{rank}(B)$.',
      },
    ],
    units: [
      {
        quantityFa: 'رتبه و بعد زیرفضا ($r, \\dim$)',
        quantityEn: 'Rank & subspace dimension',
        siUnit: 'عدد صحیح نامنفی (بی‌بعد)',
        noteFa: 'تعداد درجات آزادی مستقل یا تعداد مدهای مکانیزم را می‌شمارد.',
        noteEn: 'Counts independent DOFs, redundants, or mechanism modes.',
      },
    ],
    workedExample: {
      titleFa: 'استخراج رتبه و بردار حرکت جسم صلب در فضای پوچ یک میله بدون تکیه‌گاه (داده آموزشی فرضی)',
      titleEn: 'Rank & Rigid-Body Null-Space Mode of an Unrestrained Bar (Hypothetical Data)',
      givenFa:
        'ماتریس سختی یک المان میله محوری آزاد (بدون تکیه‌گاه) با سختی $k$ برابر $\\mathbf{K} = k\\begin{bmatrix} 1 & -1 \\\\ -1 & 1 \\end{bmatrix}$ است. رتبه، پایه فضای پوچ $\\text{Null}(\\mathbf{K})$ و معنای فیزیکی آن را بیابید.',
      givenEn:
        'For an unrestrained axial bar $\\mathbf{K} = k[[1, -1], [-1, 1]]$, find $\\operatorname{rank}(\\mathbf{K})$, a basis for $\\operatorname{Null}(\\mathbf{K})$, and its physical meaning.',
      steps: [
        {
          fa: 'گام ۱ — حذف گاوسی ($R_2 \\leftarrow R_2 + R_1$):',
          en: 'Step 1 — Row reduction ($R_2 \\leftarrow R_2 + R_1$):',
          latex: '\\begin{bmatrix} 1 & -1 \\\\ -1 & 1 \\end{bmatrix} \\longrightarrow \\begin{bmatrix} 1 & -1 \\\\ 0 & 0 \\end{bmatrix} \\implies r = 1',
        },
        {
          fa: 'گام ۲ — حل $\\mathbf{K}\\mathbf{u} = \\mathbf{0}$ برای یافتن فضای پوچ:',
          en: 'Step 2 — Solve $\\mathbf{K}\\mathbf{u} = \\mathbf{0}$:',
          latex: 'u_1 - u_2 = 0 \\implies u_1 = u_2 = c \\implies \\mathbf{u} = c\\begin{bmatrix} 1 \\\\ 1 \\end{bmatrix}',
        },
      ],
      answerFa: 'رتبه $r = 1$ و بعد فضای پوچ $2 - 1 = 1$ با پایه $[1, 1]^T$ است: یعنی اگر هر دو سر میله به یک اندازه $c$ جابه‌جا شوند (انتقال صلب بدون تغییرطول)، هیچ نیروی داخلی ایجاد نمی‌شود!',
      answerEn: 'Rank is $1$ and $\\text{Null}(\\mathbf{K}) = \\text{span}\\{[1,1]^T\\}$: rigid-body translation produces zero strain and zero force.',
    },
    diagramType: 'math_d_rank_nullspace',
    diagramCaptionFa:
      'شکل D3: مقایسه سازه پایدار با رتبه کامل ($\\text{Null}(K)=\\{0\\}$) در برابر مکانیزم ناپایدار با فضای پوچ غیربدیهی.',
    diagramCaptionEn:
      'Fig. D3: Full-rank stable truss vs. rank-deficient mechanism with nontrivial Null(K).',
    commonMistakesFa: [
      'برداشتن ستون‌های ماتریس «کاهیده» $\\mathbf{U}$ به‌عنوان پایه فضای ستونی $\\text{Col}(A)$ (باید ستون‌های متناظر با محورها را از ماتریس اصلی $\\mathbf{A}$ بردارید!).',
      'تصور اینکه در یک سازه اگر $n = m$ باشد حتماً معین و پایدار است؛ اگر $r < m$ باشد، همزمان هم نامعین و هم دارای مکانیزم ناپایدار است!',
    ],
    commonMistakesEn: [
      'Taking columns of reduced $U$ instead of pivot columns of original $A$ as a basis for $\\text{Col}(A)$.',
      'Assuming $n=m$ guarantees stability without checking full rank $r=m$.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ در تشخیص معینی، نامعینی و پایداری هندسی سازه‌ها (`fac02`)، تحلیل مکانیزم‌های پلاستیک، و ریشه‌یابی خطاهای تکیه‌گاهی در مدل‌های اجزای محدود.',
    ],
    practicalNotesEn: [
      'Direct mathematical foundation of structural determinacy, stability, and mechanism analysis (`fac02`).',
    ],
    exercises: [
      {
        id: 'f12_d3_ex1',
        questionFa: 'اگر ماتریس تعادل یک خرپا دارای $m = 8$ معادله گرهی و $n = 10$ نیروی مجهول باشد و پس از حذف گاوسی $r = 8$ محور غیرصفر به دست آید، درجه نامعینی استاتیکی $s$ و تعداد مکانیزم‌ها $k$ چقدر است؟',
        questionEn: 'A truss equilibrium matrix has $m=8$ equations, $n=10$ unknowns, and rank $r=8$. Find static indeterminacy $s$ and mechanisms $k$.',
        solutionFa: '$s = n - r = 10 - 8 = 2$ (دو درجه نامعین استاتیکی) و $k = m - r = 8 - 8 = 0$ (بدون مکانیزم و کاملاً پایدار).',
        solutionEn: '$s = 10 - 8 = 2$ (statically indeterminate to degree 2) and $k = 8 - 8 = 0$ (stable).',
        solutionLatex: 's = 10 - 8 = 2, \\quad k = 8 - 8 = 0',
      },
    ],
    summaryFa:
      'رتبه ماتریس و فضای پوچ ابزار دقیق سنجش پایداری و نامعینی سازه‌ها هستند: صفر بودن فضای پوچ ماتریس سختی ضامن پایداری هندسی است و قضیه رتبه-پوچی تعداد متغیرهای آزاد را دقیقاً تعیین می‌کند.',
    summaryEn:
      'Rank and null space rigorously diagnose structural stability and static indeterminacy via the Rank-Nullity Theorem.',
    references: [
      'Gilbert Strang, Introduction to Linear Algebra (6th Ed., 2023) — Chapter 3 (Vector Spaces & Subspaces)',
      'MIT OCW 18.06 Linear Algebra — The Four Fundamental Subspaces [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_linalg_lab',
      interactiveSandboxDefaultTab: 'matrix_transform_lab',
      physicalInterpretationFa:
        'فضای پوچ ماتریس سختی یعنی «راه‌هایی که سازه می‌تواند بدون اینکه هیچ عضوی مقاومت کند، تغییر مکان دهد» — همان مکانیزم فروریزش یا حرکت صلب.',
      physicalInterpretationEn:
        '$\\text{Null}(\\mathbf{K})$ is the exact space of zero-energy motions—rigid-body translations/rotations or collapse mechanisms.',
      tieredExercises: [
        {
          id: 'te_d3_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'برای ماتریس $6\\times 10$ با رتبه $r = 6$، بعد فضای پوچ $\\dim\\text{Null}(A)$ چقدر است؟',
          questionEn: 'For a $6\\times 10$ matrix of rank $r = 6$, what is $\\dim\\text{Null}(A)$?',
          optionsFa: ['0', '4', '6', '10'],
          optionsEn: ['0', '4', '6', '10'],
          correctIndex: 1,
          solutionFa: 'طبق قضیه رتبه-پوچی: $\\dim\\text{Null}(A) = n - r = 10 - 6 = 4$.',
          solutionEn: 'By Rank-Nullity, $\\dim\\text{Null}(A) = 10 - 6 = 4$.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_d3_rank',
          level: 'basic',
          titleFa: 'تمرین تعاملی: قضیه رتبه-پوچی',
          titleEn: 'Interactive Walkthrough: Rank-Nullity Check',
          contextFa: 'یک ماتریس سختی مربعی $5\\times 5$ پس از اعمال قیود دارای رتبه $r = 3$ شده است.',
          contextEn: 'A $5\\times 5$ stiffness matrix has rank $r = 3$.',
          steps: [
            {
              id: 'iw_d3_s1',
              promptFa: 'این سازه چند مد حرکت صلب/مکانیزم مستقل ($\\dim\\text{Null}(K)$) دارد؟',
              promptEn: 'How many independent rigid-body/mechanism modes exist ($\\dim\\text{Null}(K)$)?',
              inputType: 'number',
              unit: '',
              expectedNumber: 2,
              tolerance: 0.01,
              hintFa: '$n - r = 5 - 3$.',
              hintEn: 'Compute $n - r = 5 - 3$.',
              simplerExampleFa: 'مجموع رتبه و بعد فضای پوچ همیشه برابر تعداد ستون‌ها ($5$) است.',
              simplerExampleEn: 'Rank plus nullity always equals column count ($5$).',
              deeperNoteFa: 'برای پایدار کردن کامل این مدل باید دست‌کم ۲ قید تکیه‌گاهی مستقل دیگر اضافه شود.',
              deeperNoteEn: 'At least 2 additional independent support restraints are needed to stabilize the model.',
              remedialNoteFa: '$5 - 3 = 2$.',
              remedialNoteEn: '$5 - 3 = 2$.',
              misconceptions: [
                { matchValue: 3, feedbackFa: 'عدد $3$ خود رتبه است؛ بعد فضای پوچ برابر $n - r = 5 - 3 = 2$ است.', feedbackEn: '$3$ is the rank; nullity is $n - r = 2$.' },
              ],
              solutionFa: '$\\dim\\text{Null}(K) = 5 - 3 = 2$.',
              solutionEn: '$2$.',
              solutionLatex: '\\dim\\operatorname{Null}(K) = 5 - 3 = 2',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_strang_6e', 'bib_lay_6e', 'bib_mit_1806'],
      crossFacultyLinks: [
        {
          facultyId: 'fac02',
          lessonId: 'f2_det_indet',
          labelFa: 'معینی، نامعینی و پایداری سازه‌ها (fac02)',
          labelEn: 'Determinacy & Structural Stability (fac02)',
          relationFa: 'رابطه مستقیم رتبه ماتریس تعادل و سختی با پایداری هندسی و درجه نامعینی.',
          relationEn: 'Direct link between matrix rank, stability, and structural indeterminacy.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_d3_1',
          category: 'formula',
          frontFa: 'قضیه رتبه و پوچی برای ماتریس $A_{m\\times n}$ چیست؟',
          frontEn: 'State the Rank-Nullity Theorem for $A_{m\\times n}$.',
          backFa: '$\\operatorname{rank}(A) + \\dim\\operatorname{Null}(A) = n$ (تعداد ستون‌ها).',
          backEn: '$\\operatorname{rank}(A) + \\dim\\operatorname{Null}(A) = n$.',
          latex: '\\operatorname{rank}(A) + \\dim\\operatorname{Null}(A) = n',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-D4: Eigenvalues, Eigenvectors, Diagonalization & Symmetric Matrices
  // =========================================================================
  f12_d4: {
    subtopicId: 'f12_d4',
    facultyId: 'fac12',
    code: 'MATH-D4',
    titleFa: 'مقادیر ویژه، بردارهای ویژه، قطری‌سازی و ماتریس‌های متقارن',
    titleEn: 'Eigenvalues, Eigenvectors, Diagonalization & Symmetric Matrices',
    prerequisitesFa: ['فضای برداری، رتبه و دترمینان (درس MATH-D3)'],
    prerequisitesEn: ['Vector Spaces, Rank & Determinants (MATH-D3)'],
    learningObjectivesFa: [
      'درک شهودی مقادیر ویژه ($\\lambda$) و بردارهای ویژه ($\\mathbf{v}$) به عنوان جهت‌هایی که تحت تبدیل ماتریسی نمی‌چرخند ($A\\mathbf{v} = \\lambda\\mathbf{v}$).',
      'حل معادله مشخصه $\\det(A - \\lambda I) = 0$ و مسئله مقدار ویژه تعمیم‌یافته دینامیک سازه $\\det(K - \\omega^2 M) = 0$ برای استخراج فرکانس طبیعی و شکل مود.',
      'کاربرد قضیه طیفی ماتریس‌های متقارن ($A = Q\\Lambda Q^T$) در تنش‌های اصلی، ممان‌های اینرسی اصلی و تعامد مودهای ارتعاش.',
    ],
    learningObjectivesEn: [
      'Visualize eigenvectors as invariant directions ($A\\mathbf{v} = \\lambda\\mathbf{v}$) scaled by eigenvalues $\\lambda$.',
      'Solve $\\det(A - \\lambda I) = 0$ and the structural generalized eigenproblem $\\det(K - \\omega^2 M) = 0$ for natural frequencies and mode shapes.',
      'Apply the Spectral Theorem for symmetric matrices ($A = Q\\Lambda Q^T$) to principal stresses, principal inertias, and modal orthogonality.',
    ],
    introductionFa:
      'اگر تنها یک مبحث جبر خطی را بتوان «جادوی مهندسی زلزله و مکانیک جامدات» نامید، بی‌تردید مقادیر و بردارهای ویژه است! هرگاه تانسور تنش متقارن را قطری می‌کنید، مقادیر ویژه دقیقاً **تنش‌های اصلی** ($\\sigma_1, \\sigma_2, \\sigma_3$) و بردارهای ویژه **جهت صفحات اصلی** هستند. هرگاه مسئله $(\\mathbf{K} - \\omega^2\\mathbf{M})\\boldsymbol{\\phi} = \\mathbf{0}$ را برای یک برج ۳۰ طبقه حل می‌کنید، مقادیر ویژه **مربع فرکانس‌های طبیعی** ($\\omega_n^2$) و بردارهای ویژه **شکل مودهای ارتعاش** ($\\boldsymbol{\\phi}_n$) هستند. در آزمایشگاه ۵ زیر می‌توانید این مودها را زنده ببینید!',
    introductionEn:
      'Eigenvalues and eigenvectors power earthquake engineering and solid mechanics: diagonalizing a symmetric stress tensor yields principal stresses and principal planes, while solving $(K - \\omega^2 M)\\phi = 0$ produces a building’s natural frequencies and vibration mode shapes. Explore both interactively in Lab 5 below.',
    conceptualExplanationFa: [
      '۱. معنای هندسی $A\\mathbf{v} = \\lambda\\mathbf{v}$: بیشتر بردارها هنگام ضرب در ماتریس $A$ جهتشان می‌چرخد؛ اما «بردارهای ویژه» جهت خود را دقیقاً حفظ می‌کنند و فقط به اندازه ضریب $\\lambda$ کشیده یا فشرده می‌شوند.',
      '۲. چگونه آن‌ها را می‌یابیم؟ رابطه $(A - \\lambda I)\\mathbf{v} = \\mathbf{0}$ تنها زمانی جواب غیرصفر $\\mathbf{v} \\ne \\mathbf{0}$ دارد که ماتریس $(A - \\lambda I)$ منفرد باشد؛ یعنی معادله مشخصه $\\det(A - \\lambda I) = 0$. دو کنترل سریع: مجموع مقادیر ویژه برابر اثر ماتریس ($\\sum\\lambda_i = \\operatorname{tr} A$) و حاصل‌ضرب آن‌ها برابر دترمینان ($\\prod\\lambda_i = \\det A$) است!',
      '۳. قضیه طیفی ماتریس‌های متقارن (Spectral Theorem — هدیه طبیعت به مهندسان عمران): هر ماتریس حقیقی متقارن ($A^T = A$ مانند تنش، اینرسی و سختی) دو ویژگی شگفت‌انگیز دارد: (الف) تمام مقادیر ویژه‌اش **حقیقی** هستند؛ (ب) بردارهای ویژه متناظر با مقادیر ویژه متمایز **دقیقاً بر هم عمودند** ($\\mathbf{v}_1\\cdot\\mathbf{v}_2 = 0$).',
      '۴. تعامد جرمی و سختی در مودهای ساختمان: برای مسئله تعمیم‌یافته $K\\phi_n = \\omega_n^2 M\\phi_n$ با $K, M$ متقارن، مودهای متمایز نسبت به ماتریس جرم و سختی متعامدند: $\\phi_i^T M \\phi_j = 0$ و $\\phi_i^T K \\phi_j = 0$ (برای $i \\ne j$). این دقیقاً راز تبدیل یک ساختمان ۱۰۰ طبقه به ۱۰۰ نوسانگر مستقل یک‌درجه‌آزادی است!',
    ],
    conceptualExplanationEn: [
      '1. Eigenvectors maintain their axis under $A$, scaling purely by $\\lambda$.',
      '2. Solve $\\det(A - \\lambda I) = 0$; quick audits: $\\sum\\lambda_i = \\operatorname{tr}(A)$ and $\\prod\\lambda_i = \\det(A)$.',
      '3. Spectral Theorem: real symmetric matrices always have real eigenvalues and mutually orthogonal eigenvectors ($A = Q\\Lambda Q^T$).',
      '4. Generalized modal eigenproblems yield $M$- and $K$-orthogonal modes ($\\phi_i^T M\\phi_j = 0$), decoupling MDOF seismic systems.',
    ],
    definitions: [
      {
        termFa: 'مقدار ویژه و بردار ویژه (Eigenvalue & Eigenvector)',
        termEn: 'Eigenvalue & Eigenvector',
        defFa: 'اسکالر $\\lambda$ و بردار غیرصفر $\\mathbf{v}$ که شرط $\\mathbf{A}\\mathbf{v} = \\lambda\\mathbf{v}$ را ارضا می‌کنند.',
        defEn: 'Scalar $\\lambda$ and nonzero vector $\\mathbf{v}$ satisfying $\\mathbf{A}\\mathbf{v} = \\lambda\\mathbf{v}$.',
      },
      {
        termFa: 'قطری‌سازی متعامد (Spectral Decomposition)',
        termEn: 'Orthogonal Diagonalization',
        defFa: 'برای ماتریس متقارن $A^T=A$، تجزیه $A = Q\\Lambda Q^T$ که در آن $Q$ ماتریس متعامد بردارهای ویژه و $\\Lambda$ ماتریس قطری مقادیر ویژه است.',
        defEn: 'Factorization $A = Q\\Lambda Q^T$ for symmetric $A$, with orthogonal $Q$ and diagonal eigenvalue matrix $\\Lambda$.',
      },
    ],
    formulas: [
      {
        nameFa: 'معادله مشخصه و کنترل اثر و دترمینان',
        nameEn: 'Characteristic Equation & Trace/Determinant Checks',
        latex: '\\det(A - \\lambda I) = 0, \\qquad \\sum_{i=1}^n \\lambda_i = \\operatorname{tr}(A), \\qquad \\prod_{i=1}^n \\lambda_i = \\det(A)',
        symbolsFa: '$\\operatorname{tr}(A) = \\sum a_{ii}$ اثر (جمع درایه‌های قطر اصلی) ماتریس.',
        symbolsEn: '$\\operatorname{tr}(A)$ trace (sum of main diagonal entries).',
      },
      {
        nameFa: 'مسئله مقدار ویژه تعمیم‌یافته تحلیل مودال سازه',
        nameEn: 'Structural Modal Generalized Eigenproblem',
        latex: '\\bigl(\\mathbf{K} - \\omega_n^2\\mathbf{M}\\bigr)\\boldsymbol{\\phi}_n = \\mathbf{0}, \\qquad \\boldsymbol{\\phi}_i^T\\mathbf{M}\\boldsymbol{\\phi}_j = 0 \\;(i \\ne j)',
        symbolsFa: '$\\omega_n$ فرکانس زاویه‌ای طبیعی مود $n$ ($\\text{rad/s}$)، $\\boldsymbol{\\phi}_n$ بردار شکل مود، $T_n = 2\\pi/\\omega_n$ زمان تناوب.',
        symbolsEn: '$\\omega_n$ natural circular frequency, $\\boldsymbol{\\phi}_n$ mode shape vector, $T_n = 2\\pi/\\omega_n$ period.',
      },
    ],
    units: [
      {
        quantityFa: 'مقدار ویژه تحلیل مودال ($\\lambda_n = \\omega_n^2$)',
        quantityEn: 'Modal eigenvalue ($\\omega_n^2$)',
        siUnit: 'rad²/s²',
        noteFa: 'جذر آن $\\omega_n$ ($\\text{rad/s}$) و دوره تناوب طبیعی $T_n = 2\\pi/\\omega_n$ ($\\text{s}$) است.',
        noteEn: 'Square root gives $\\omega_n$ (rad/s) and natural period $T_n = 2\\pi/\\omega_n$ (s).',
      },
    ],
    workedExample: {
      titleFa: 'استخراج تنش‌های اصلی و محورهای اصلی از تانسور تنش متقارن ۲×۲ (داده آموزشی فرضی)',
      titleEn: 'Principal Stresses & Orthogonal Principal Axes from 2×2 Stress Tensor (Hypothetical)',
      givenFa:
        'تانسور تنش صفحه‌ای در یک نقطه از تیر برابر $\\boldsymbol{\\sigma} = \\begin{bmatrix} 80 & 40 \\\\ 40 & 20 \\end{bmatrix}\\,\\text{MPa}$ است (داده آموزشی فرضی). تنش‌های اصلی $\\sigma_1, \\sigma_2$ و بردارهای ویژه متعامد را بیابید و تعامد آن‌ها را تایید کنید.',
      givenEn:
        'Given symmetric plane stress tensor $\\boldsymbol{\\sigma} = [[80, 40], [40, 20]]\\,\\text{MPa}$ (hypothetical), compute principal stresses and orthogonal principal directions.',
      steps: [
        {
          fa: 'گام ۱ — تشکیل معادله مشخصه $\\det(\\boldsymbol{\\sigma} - \\lambda\\mathbf{I}) = 0$:',
          en: 'Step 1 — Characteristic equation:',
          latex: '(80 - \\lambda)(20 - \\lambda) - 40^2 = \\lambda^2 - 100\\lambda + (1600 - 1600) = \\lambda(\\lambda - 100) = 0',
        },
        {
          fa: 'گام ۲ — ریشه‌ها (تنش‌های اصلی): $\\sigma_1 = 100\\,\\text{MPa}$ و $\\sigma_2 = 0\\,\\text{MPa}$ (کنترل: $\\sigma_1+\\sigma_2 = 100 = \\operatorname{tr}$ ✓):',
          en: 'Step 2 — Principal stresses $\\sigma_1 = 100\\,\\text{MPa}$, $\\sigma_2 = 0\\,\\text{MPa}$:',
          latex: '(\\boldsymbol{\\sigma} - 100\\mathbf{I})\\mathbf{v}_1 = \\begin{bmatrix} -20 & 40 \\\\ 40 & -80 \\end{bmatrix}\\mathbf{v}_1 = \\mathbf{0} \\implies \\mathbf{v}_1 = \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix}',
        },
        {
          fa: 'گام ۳ — بردار ویژه دوم برای $\\lambda_2 = 0$ و کنترل تعامد:',
          en: 'Step 3 — Second eigenvector for $\\lambda_2 = 0$ and orthogonality check:',
          latex: '\\mathbf{v}_2 = \\begin{bmatrix} -1 \\\\ 2 \\end{bmatrix}, \\qquad \\mathbf{v}_1 \\cdot \\mathbf{v}_2 = (2)(-1) + (1)(2) = 0 \\;(\\perp \\checkmark)',
        },
      ],
      answerFa: 'تنش‌های اصلی برابر $\\sigma_1 = 100\\,\\text{MPa}$ و $\\sigma_2 = 0\\,\\text{MPa}$ با بیشینه برش $\\tau_{\\max} = 50\\,\\text{MPa}$ و محورهای اصلی عمود بر هم (زاویه $\\theta_p = \\arctan(0.5) \\approx 26.57^\\circ$) هستند.',
      answerEn: 'Principal stresses $\\sigma_1 = 100\\,\\text{MPa}$, $\\sigma_2 = 0\\,\\text{MPa}$, $\\tau_{\\max} = 50\\,\\text{MPa}$, with strictly orthogonal eigenvectors.',
    },
    diagramType: 'math_d_eigen_modes',
    diagramCaptionFa:
      'شکل D4: مود اول و دوم ارتعاش ساختمان دوطبقه (مسئله مقدار ویژه تعمیم‌یافته) و محورهای متعامد تنش اصلی.',
    diagramCaptionEn:
      'Fig. D4: 2-story natural vibration modes (generalized eigenproblem) and orthogonal principal stress axes.',
    commonMistakesFa: [
      'گمان کردن اینکه بردار ویژه یکتاست؛ هر مضرب غیرصفر $c\\mathbf{v}$ نیز همان بردار ویژه است (در مهندسی زلزله معمولاً طوری نرمال‌سازی می‌شود که جابه‌جایی بام برابر $1$ یا $\\phi^T M\\phi = 1$ شود).',
      'فراموش کردن آزمون سریع $\\sum\\lambda_i = \\operatorname{tr}(A)$ و $\\prod\\lambda_i = \\det(A)$ پس از حل معادله مشخصه.',
    ],
    commonMistakesEn: [
      'Treating eigenvector scale as unique; any nonzero scalar multiple $c\\mathbf{v}$ represents the same mode shape.',
      'Skipping the instant trace and determinant sanity checks on computed eigenvalues.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ در مهندسی زلزله و دینامیک چوپرا (`fac07`) برای تحلیل مودال ساختمان‌ها، در مقاومت مصالح برای تنش‌های اصلی و کمانش ستون‌ها، و در مکانیک خاک برای تحلیل گسیختگی و دایره موهر سه‌بعدی.',
    ],
    practicalNotesEn: [
      'Core engine of Chopra MDOF Modal Analysis (`fac07`), principal stress/strain mechanics, and structural buckling.',
    ],
    exercises: [
      {
        id: 'f12_d4_ex1',
        questionFa: 'برای ساختمان دوطبقه یکنواخت با $m_1 = m_2 = m$ و $k_1 = k_2 = k$، معادله مشخصه $\\det(K - \\omega^2 M) = 0$ را حل کنید و دو فرکانس طبیعی را بر حسب $\\sqrt{k/m}$ بیابید.',
        questionEn: 'For a uniform 2-story shear building ($m_1=m_2=m$, $k_1=k_2=k$), solve $\\det(K-\\omega^2 M)=0$ for $\\omega_1, \\omega_2$.',
        solutionFa: 'با قرار دادن $\\beta = \\omega^2 m/k$ داریم $(2-\\beta)(1-\\beta) - 1 = \\beta^2 - 3\\beta + 1 = 0 \\implies \\beta = \\dfrac{3 \\mp \\sqrt{5}}{2} \\approx 0.382,\\; 2.618$. بنابراین $\\omega_1 \\approx 0.618\\sqrt{k/m}$ و $\\omega_2 \\approx 1.618\\sqrt{k/m}$.',
        solutionEn: 'Setting $\\beta = \\omega^2 m/k$ yields $\\beta^2 - 3\\beta + 1 = 0$, giving $\\omega_1 \\approx 0.618\\sqrt{k/m}$ and $\\omega_2 \\approx 1.618\\sqrt{k/m}$.',
        solutionLatex: '\\omega_1 = \\dfrac{\\sqrt{5}-1}{2}\\sqrt{\\dfrac{k}{m}} \\approx 0.618\\sqrt{\\dfrac{k}{m}}, \\quad \\omega_2 \\approx 1.618\\sqrt{\\dfrac{k}{m}}',
      },
    ],
    summaryFa:
      'مقادیر و بردارهای ویژه همراه با قضیه طیفی ماتریس‌های متقارن، راز تنش‌های اصلی و مودهای طبیعی ارتعاش سازه‌ها هستند. با آزمایشگاه ۵ در این صفحه می‌توانید اثر تغییر جرم و سختی طبقات را بر دوره‌های تناوب $T_1, T_2$ به‌طور زنده ببینید.',
    summaryEn:
      'Eigenvalues, eigenvectors, and the Spectral Theorem form the mathematical core of principal stresses and structural modal dynamics.',
    references: [
      'Gilbert Strang, Introduction to Linear Algebra (6th Ed., 2023) — Chapter 6 (Eigenvalues and Eigenvectors)',
      'MIT OCW 18.06SC — Eigenvalues & Symmetric Matrices [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_linalg_lab',
      interactiveSandboxDefaultTab: 'eigen_modal_lab',
      physicalInterpretationFa:
        'شکل مود طبیعی مثل «اثر انگشت ارتعاشی» یک ساختمان است: اگر سازه را دقیقاً به شکل یکی از بردارهای ویژه منحرف و رها کنید، تمام طبقات با یک فرکانس واحد و همزمان از وضعیت تعادل عبور می‌کنند.',
      physicalInterpretationEn:
        'A natural mode shape is a building’s vibrational fingerprint: displacing it into an eigenvector causes every floor to oscillate synchronously at one pure frequency.',
      tieredExercises: [
        {
          id: 'te_d4_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'مجموع مقادیر ویژه ماتریس $\\mathbf{A} = \\begin{bmatrix} 7 & 2 \\\\ 2 & 5 \\end{bmatrix}$ بدون حل معادله مشخصه چقدر است؟',
          questionEn: 'Without solving the characteristic polynomial, what is the sum of eigenvalues of $[[7,2],[2,5]]$?',
          optionsFa: ['31', '12', '4', '35'],
          optionsEn: ['31', '12', '4', '35'],
          correctIndex: 1,
          solutionFa: 'مجموع مقادیر ویژه همواره برابر اثر ماتریس (جمع درایه‌های قطر اصلی) است: $7 + 5 = 12$.',
          solutionEn: 'The sum of eigenvalues always equals the trace: $7 + 5 = 12$.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_d4_eig',
          level: 'intermediate',
          titleFa: 'تمرین تعاملی: کنترل اثر و دترمینان مقادیر ویژه',
          titleEn: 'Interactive Walkthrough: Trace & Determinant Eigenvalue Check',
          contextFa: 'ماتریس متقارن $\\mathbf{A} = \\begin{bmatrix} 5 & 2 \\\\ 2 & 2 \\end{bmatrix}$ دارای یک مقدار ویژه $\\lambda_1 = 6$ است.',
          contextEn: 'Symmetric matrix $A = [[5,2],[2,2]]$ has one eigenvalue $\\lambda_1 = 6$.',
          steps: [
            {
              id: 'iw_d4_s1',
              promptFa: 'مقدار ویژه دوم $\\lambda_2$ را با استفاده از اثر ماتریس ($\\lambda_1 + \\lambda_2 = \\operatorname{tr}(A)$) بیابید:',
              promptEn: 'Find $\\lambda_2$ using $\\lambda_1 + \\lambda_2 = \\operatorname{tr}(A)$:',
              inputType: 'number',
              unit: '',
              expectedNumber: 1,
              tolerance: 0.01,
              hintFa: '$\\operatorname{tr}(A) = 5 + 2 = 7$. پس $6 + \\lambda_2 = 7$.',
              hintEn: '$\\operatorname{tr}(A) = 5 + 2 = 7$, so $\\lambda_2 = 7 - 6$.',
              simplerExampleFa: 'کنترل دترمینان: $\\det(A) = 10 - 4 = 6 = 6 \\times 1$ ✓.',
              simplerExampleEn: 'Determinant check: $\\det(A) = 10 - 4 = 6 = 6 \\times 1$ ✓.',
              deeperNoteFa: 'چون هر دو مقدار ویژه مثبت هستند ($6 > 0, 1 > 0$)، ماتریس متقارن مثبت معین است.',
              deeperNoteEn: 'Since both eigenvalues are strictly positive, $A$ is symmetric positive definite.',
              remedialNoteFa: '$7 - 6 = 1$.',
              remedialNoteEn: '$7 - 6 = 1$.',
              misconceptions: [
                { matchValue: 4, feedbackFa: 'شما درایه غیرقطری $2$ را کم کردید؛ اثر ماتریس فقط جمع قطر اصلی ($5+2=7$) است.', feedbackEn: 'Trace sums main diagonal entries ($5+2=7$), not off-diagonals.' },
              ],
              solutionFa: '$\\lambda_2 = 7 - 6 = 1$.',
              solutionEn: '$1$.',
              solutionLatex: '\\lambda_2 = \\operatorname{tr}(A) - \\lambda_1 = 7 - 6 = 1',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_strang_6e', 'bib_lay_6e', 'bib_mit_1806sc'],
      crossFacultyLinks: [
        {
          facultyId: 'fac07',
          lessonId: 'f7_ch10',
          labelFa: 'فصل ۱۰ چوپرا: فرکانس طبیعی و شکل مود MDOF (fac07)',
          labelEn: 'Chopra Ch.10: MDOF Free Vibration & Modes (fac07)',
          relationFa: 'استخراج مستقیم فرکانس‌های طبیعی و تعامد مودها در دینامیک سازه‌ها.',
          relationEn: 'Direct natural frequency and modal orthogonality derivation.',
          direction: 'application',
        },
        {
          facultyId: 'fac07',
          lessonId: 'f7_mdof',
          labelFa: 'تحلیل سیستم‌های چند درجه آزادی (fac07)',
          labelEn: 'MDOF Systems Analysis (fac07)',
          relationFa: 'کاربرد مسئله مقدار ویژه تعمیم‌یافته در ساختمان‌های چندطبقه.',
          relationEn: 'Generalized eigenproblem applied to multistory buildings.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_d4_1',
          category: 'conceptual',
          frontFa: 'دو تضمین اصلی قضیه طیفی برای هر ماتریس حقیقی متقارن چیست؟',
          frontEn: 'What two guarantees does the Spectral Theorem give for real symmetric matrices?',
          backFa: '۱) تمام مقادیر ویژه حقیقی‌اند؛ ۲) بردارهای ویژه متناظر با مقادیر ویژه متمایز دقیقاً بر هم عمودند ($\\mathbf{v}_i\\cdot\\mathbf{v}_j = 0$).',
          backEn: '1) All eigenvalues are real; 2) Eigenvectors for distinct eigenvalues are mutually orthogonal.',
        },
      ],
      qualityRubric: { depth25: 25, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-D5: LU & QR Factorizations, SVD Concepts & Least Squares
  // =========================================================================
  f12_d5: {
    subtopicId: 'f12_d5',
    facultyId: 'fac12',
    code: 'MATH-D5',
    titleFa: 'تجزیه LU، تجزیه QR، مفاهیم SVD و روش کمترین مربعات',
    titleEn: 'LU & QR Factorizations, SVD Concepts & Least Squares',
    prerequisitesFa: ['مقادیر ویژه و ماتریس‌های متقارن (درس MATH-D4)'],
    prerequisitesEn: ['Eigenvalues & Symmetric Matrices (MATH-D4)'],
    learningObjectivesFa: [
      'درک تجزیه $A = LU$ (و نسخه متقارن Cholesky: $K = LL^T$) و دلیل سرعت فوق‌العاده آن در حل صدها ترکیب بار زلزله و باد در نرم‌افزارهای سازه.',
      'کاربرد معادلات نرمال کمترین مربعات ($A^T A \\hat{x} = A^T b$) و تجزیه متعامد $A = QR$ در سرشکن‌سازی نقشه‌برداری و برازش آزمایشگاهی.',
      'شناخت مفهومی تجزیه مقادیر تکین ($A = U\\Sigma V^T$ — SVD) برای تعریف دقیق عدد شرطی $\\kappa_2(A) = \\sigma_{\\max}/\\sigma_{\\min}$ و تشخیص بدشرطی ماتریس سختی.',
    ],
    learningObjectivesEn: [
      'Apply $A = LU$ and symmetric Cholesky ($K = LL^T$) factorizations to solve multiple structural load combinations rapidly.',
      'Solve overdetermined systems via Least Squares normal equations ($A^T A\\hat{x}=A^T b$) and stable $QR$ factorization for surveying adjustment and lab regression.',
      'Use Singular Value Decomposition ($A = U\\Sigma V^T$) to interpret condition number $\\kappa_2 = \\sigma_{\\max}/\\sigma_{\\min}$ and stiffness ill-conditioning.',
    ],
    introductionFa:
      'در یک پروژه واقعی ساختمان، ماتریس سختی $\\mathbf{K}$ یک بار ساخته می‌شود اما باید برای ۵۰ ترکیب بار مختلف ($\\mathbf{F}_1, \\dots, \\mathbf{F}_{50}$) حل شود! اگر هر بار حذف گاوسی را از اول اجرا کنیم وقت تلف می‌شود؛ با «تجزیه LU» (یا Cholesky برای $K$ متقارن مثبت معین)، ماتریس را فقط یک بار تجزیه می‌کنیم و سپس هر ترکیب بار در کسری از میلی‌ثانیه حل می‌شود. از سوی دیگر، در نقشه‌برداری و آزمایشگاه خاک، معمولاً تعداد اندازه‌گیری‌ها از مجهولات بیشتر است ($m > n$) و خطای جزئی دارند؛ «روش کمترین مربعات» و تجزیه $QR$ بهترین برآورد بی‌خطا را تولید می‌کنند.',
    introductionEn:
      'Real buildings are solved under dozens of load combinations sharing the exact same stiffness matrix $\\mathbf{K}$: factoring once via $LU$ or Cholesky ($LL^T$) solves every load case in milliseconds. Meanwhile, overdetermined surveying and laboratory datasets ($m > n$) rely on Least Squares and $QR$ factorization, while SVD quantifies numerical conditioning via $\\kappa_2 = \\sigma_{\\max}/\\sigma_{\\min}$.',
    conceptualExplanationFa: [
      '۱. تجزیه $A = LU$ و Cholesky ($K = LL^T$): ضرایب حذف گاوسی را در ماتریس مثلثی پایین $L$ ذخیره می‌کنیم تا $PA = LU$. برای حل $Ax = b$ کافی است دو دستگاه مثلثی فوق‌سریع حل کنیم: $Ly = Pb$ (جایگذاری پیش‌رو) و $Ux = y$ (جایگذاری پس‌رو). برای ماتریس سختی متقارن مثبت معین، تجزیه Cholesky ($K = LL^T$) هزینه محاسباتی و حافظه را دقیقاً **نصف** می‌کند!',
      '۲. روش کمترین مربعات (Least Squares): وقتی دستگاه $Ax = b$ بیش‌معین ($m > n$) است و جواب دقیق ندارد، به دنبال $\\hat{x}$ هستیم که مربع خطای باقیمانده $\\|Ax - b\\|^2$ را کمینه کند. از نظر هندسی، بردار خطا $e = b - A\\hat{x}$ باید بر تمام ستون‌های $A$ عمود باشد ($A^T(b - A\\hat{x}) = 0$) که دقیقاً به معادلات نرمال $A^T A\\hat{x} = A^T b$ می‌رسد!',
      '۳. تجزیه $A = QR$ (پایداری عددی برتر): تشکیل $A^T A$ عدد شرطی را به توان ۲ می‌رساند ($\\kappa(A^TA) = \\kappa(A)^2$)! به همین دلیل حلگرهای حرفه‌ای، $A$ را با گرام-اشمیت یا هاوس‌هولدر به ضرب ماتریس متعامد $Q$ ($Q^TQ=I$) و مثلثی بالا $R$ تجزیه می‌کنند و مستقیم $R\\hat{x} = Q^T b$ را حل می‌کنند.',
      '۴. تجزیه مقادیر تکین (SVD: $A = U\\Sigma V^T$): قوی‌ترین تجزیه کل جبر خطی که برای **هر ماتریس مستطیلی** $m\\times n$ وجود دارد! مقادیر قطری $\\sigma_1 \\ge \\sigma_2 \\ge \\dots \\ge 0$ مقادیر تکین هستند و نسبت $\\kappa_2(A) = \\sigma_{\\max}/\\sigma_{\\min}$ معیار استاندارد سنجش بدشرطی ماتریس سختی است.',
    ],
    conceptualExplanationEn: [
      '1. $PA=LU$ and symmetric Cholesky $K=LL^T$ reuse a single factorization across dozens of structural load combinations (Cholesky halves cost).',
      '2. Least Squares minimizes $\\|Ax-b\\|^2$ by projecting $b$ orthogonally onto $\\text{Col}(A)$, producing $A^T A\\hat{x}=A^T b$.',
      '3. $A = QR$ avoids squaring the condition number, solving $R\\hat{x} = Q^T b$ cleanly.',
      '4. SVD ($A = U\\Sigma V^T$) works for any $m\\times n$ matrix and defines the exact 2-norm condition number $\\kappa_2 = \\sigma_{\\max}/\\sigma_{\\min}$.',
    ],
    definitions: [
      {
        termFa: 'تجزیه چولسکی (Cholesky Factorization)',
        termEn: 'Cholesky Factorization ($K = LL^T$)',
        defFa: 'حالت ویژه و سریع تجزیه $LU$ برای ماتریس‌های متقارن مثبت معین (مانند ماتریس سختی سازه‌های پایدار) که هزینه محاسبه را نصف می‌کند.',
        defEn: 'Specialized $K = LL^T$ factorization for symmetric positive-definite matrices, cutting work in half.',
      },
      {
        termFa: 'عدد شرطی ماتریس (Condition Number $\\kappa_2$)',
        termEn: 'Matrix Condition Number ($\\kappa_2$)',
        defFa: 'نسبت بزرگ‌ترین به کوچک‌ترین مقدار تکین $\\kappa_2(A) = \\sigma_{\\max}/\\sigma_{\\min} \\ge 1$؛ هرچه بزرگ‌تر باشد، حساسیت جواب به خطای ورودی و گردکردن شدیدتر است.',
        defEn: 'Ratio $\\kappa_2(A) = \\sigma_{\\max}/\\sigma_{\\min} \\ge 1$ quantifying sensitivity of linear solutions to perturbations.',
      },
    ],
    formulas: [
      {
        nameFa: 'تجزیه LU، چولسکی و حل کمترین مربعات با معادلات نرمال و QR',
        nameEn: 'LU, Cholesky, Normal Equations & QR Least Squares',
        latex: 'A = LU, \\quad K = LL^T, \\quad A^T A\\hat{x} = A^T b, \\quad R\\hat{x} = Q^T b',
        symbolsFa: '$L$ مثلثی پایین، $U, R$ مثلثی بالا، $Q$ متعامد ($Q^T Q = I$).',
        symbolsEn: '$L$ lower triangular, $U, R$ upper triangular, $Q$ orthonormal.',
      },
      {
        nameFa: 'تجزیه مقادیر تکین (SVD) و عدد شرطی',
        nameEn: 'Singular Value Decomposition (SVD) & Condition Number',
        latex: 'A = U\\Sigma V^T, \\qquad \\kappa_2(A) = \\dfrac{\\sigma_{\\max}}{\\sigma_{\\min}}',
        symbolsFa: '$U, V$ ماتریس‌های متعامد، $\\Sigma = \\operatorname{diag}(\\sigma_1, \\dots, \\sigma_r)$ مقادیر تکین نامنفی.',
        symbolsEn: '$U, V$ orthogonal matrices, $\\sigma_i$ nonnegative singular values.',
      },
    ],
    units: [
      {
        quantityFa: 'عدد شرطی ($\\kappa_2(A)$)',
        quantityEn: 'Condition number',
        siUnit: 'بی‌بعد ($\\ge 1$)',
        noteFa: 'اگر $\\kappa_2(A) \\approx 10^k$ باشد، در حساب ممیز شناور حدود $k$ رقم از دقت جواب از دست می‌رود!',
        noteEn: 'Roughly $\\log_{10}(\\kappa_2)$ digits of numerical accuracy can be lost in floating-point solves.',
      },
    ],
    workedExample: {
      titleFa: 'برازش کمترین مربعات خط تنش-کرنش از داده‌های آزمایشگاهی (داده آموزشی فرضی)',
      titleEn: 'Least-Squares Stiffness Fit from Lab Measurements (Hypothetical Data)',
      givenFa:
        'در یک آزمایش کشش ساده روی نمونه مصالح (داده آموزشی فرضی)، سه قرائت $(u_i, F_i)$ برابر $(1, 2.1)$، $(2, 3.9)$ و $(3, 6.2)$ ثبت شده است. با فرض مدل خطی از مبدأ $F = k\\,u$، بهترین مقدار سختی $\\hat{k}$ را با معادله نرمال کمترین مربعات بیابید.',
      givenEn:
        'Given hypothetical measurements $(u_i, F_i) = (1, 2.1), (2, 3.9), (3, 6.2)$ for $F = k u$, find the least-squares estimate $\\hat{k}$.',
      steps: [
        {
          fa: 'گام ۱ — تشکیل بردار ستونی $A = [1, 2, 3]^T$ و بردار مشاهدات $b = [2.1, 3.9, 6.2]^T$:',
          en: 'Step 1 — Form column matrix $A = [1, 2, 3]^T$ and $b = [2.1, 3.9, 6.2]^T$:',
          latex: 'A^T A = 1^2 + 2^2 + 3^2 = 14, \\qquad A^T b = 1(2.1) + 2(3.9) + 3(6.2) = 28.5',
        },
        {
          fa: 'گام ۲ — حل معادله نرمال $A^T A\\,\\hat{k} = A^T b$:',
          en: 'Step 2 — Solve normal equation:',
          latex: '14\\,\\hat{k} = 28.5 \\implies \\hat{k} = \\dfrac{28.5}{14} \\approx 2.036\\,\\text{kN/mm}',
        },
      ],
      answerFa: 'بهترین سختی برآوردشده به روش کمترین مربعات $\\hat{k} \\approx 2.036\\,\\text{kN/mm}$ است و بردار خطای باقیمانده دقیقاً عمود بر ستون $A$ است ($A^T e = 0$ ✓).',
      answerEn: 'Least-squares stiffness estimate is $\\hat{k} \\approx 2.036\\,\\text{kN/mm}$, with residual orthogonal to $A$.',
    },
    diagramType: 'math_d_lu_least_squares',
    diagramCaptionFa:
      'شکل D5: تصویر عمودی کمترین مربعات روی فضای ستونی $\\text{Col}(A)$ و ساختار تجزیه مثلثی $A = LU$.',
    diagramCaptionEn:
      'Fig. D5: Orthogonal projection in least squares and triangular $A = LU$ block structure.',
    commonMistakesFa: [
      'استفاده از معادلات نرمال $A^T A$ برای ماتریس‌های بسیار بدشرط بدون مقیاس‌بندی یا بدون $QR$/SVD.',
      'تلاش برای اعمال تجزیه Cholesky ($LL^T$) روی ماتریس غیرمتقارن یا منفرد (چولسکی فقط برای متقارن مثبت معین معتبر است).',
    ],
    commonMistakesEn: [
      'Forming $A^T A$ on severely ill-conditioned problems instead of using $QR$ or SVD.',
      'Attempting Cholesky factorization on non-symmetric or indefinite matrices.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ در سرشکن‌سازی شبکه‌های پیمایش و GNSS نقشه‌برداری (`fac09`)، در حلگرهای سریع مدل‌های اجزای محدود (`fac02`)، و در رگرسیون آزمایشگاهی بتن و خاک (مسیر H).',
    ],
    practicalNotesEn: [
      'Powers Surveying/GNSS network adjustment (`fac09`), fast FEM multi-load solvers (`fac02`), and experimental regression (Track H).',
    ],
    exercises: [
      {
        id: 'f12_d5_ex1',
        questionFa: 'تجزیه $A = LU$ ماتریس $A = \\begin{bmatrix} 2 & 4 \\\\ 6 & 15 \\end{bmatrix}$ را طوری بیابید که درایه‌های قطر اصلی $L$ برابر $1$ باشد.',
        questionEn: 'Find the $A = LU$ factorization of $A = [[2, 4], [6, 15]]$ with unit diagonal in $L$.',
        solutionFa: 'ضریب حذف سطر ۲ برابر $l_{21} = 6/2 = 3$ است. پس $U = \\begin{bmatrix} 2 & 4 \\\\ 0 & 3 \\end{bmatrix}$ و $L = \\begin{bmatrix} 1 & 0 \\\\ 3 & 1 \\end{bmatrix}$. کنترل: $LU = A$ ✓.',
        solutionEn: 'Multiplier $l_{21} = 3$ gives $L=[[1,0],[3,1]]$ and $U=[[2,4],[0,3]]$.',
        solutionLatex: 'L = \\begin{bmatrix} 1 & 0 \\\\ 3 & 1 \\end{bmatrix}, \\quad U = \\begin{bmatrix} 2 & 4 \\\\ 0 & 3 \\end{bmatrix}',
      },
    ],
    summaryFa:
      'تجزیه‌های $LU$ و Cholesky موتور سرعت حلگرهای سازه‌ای، روش کمترین مربعات و $QR$ قلب سرشکن‌سازی نقشه‌برداری و برازش داده‌ها، و SVD کلید تشخیص بدشرطی ماتریس‌ها هستند.',
    summaryEn:
      '$LU$/Cholesky accelerate structural solvers, Least Squares/$QR$ drive surveying adjustment and data fitting, and SVD diagnoses conditioning.',
    references: [
      'Gilbert Strang, Introduction to Linear Algebra (6th Ed., 2023) — Chapters 4 & 7 (Least Squares & SVD)',
      'Golub & Van Loan, Matrix Computations (4th Ed., 2013) — Chapters 3–5',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_linalg_lab',
      interactiveSandboxDefaultTab: 'matrix_transform_lab',
      physicalInterpretationFa:
        'در کمترین مربعات، بردار مشاهدات $b$ بیرون از صفحه مدل ما ($\\text{Col}(A)$) قرار گرفته است؛ بهترین مدل دقیقاً «سایه عمودی» $b$ روی آن صفحه است که کوتاه‌ترین فاصله (کمترین خطا) را دارد.',
      physicalInterpretationEn:
        'Least squares drops an orthogonal shadow from observed data $b$ onto the model subspace $\\text{Col}(A)$, minimizing residual length.',
      tieredExercises: [
        {
          id: 'te_d5_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'چرا در نرم‌افزارهای سازه‌ای مانند SAP2000 از تجزیه Cholesky ($K=LL^T$) به جای $LU$ عمومی استفاده می‌شود؟',
          questionEn: 'Why do structural solvers prefer Cholesky ($K=LL^T$) over general $LU$ for stiffness matrices?',
          optionsFa: [
            'زیرا $K$ همیشه غیرمتقارن است',
            'زیرا $K$ متقارن مثبت معین است و چولسکی عملیات و حافظه را تقریباً نصف می‌کند',
            'زیرا چولسکی نیازی به شرایط مرزی ندارد',
            'زیرا $LU$ روی اعداد حقیقی کار نمی‌کند',
          ],
          optionsEn: [
            'Because $K$ is unsymmetric',
            'Because $K$ is symmetric positive definite, so Cholesky halves flops and memory',
            'Because Cholesky ignores supports',
            'Because $LU$ fails on real numbers',
          ],
          correctIndex: 1,
          solutionFa: 'تقارن و مثبت معین بودن ماتریس سختی پایدار اجازه می‌دهد فقط نیمه پایینی $L$ محاسبه و ذخیره شود (نصف عملیات و بدون نیاز به محورگیری).',
          solutionEn: 'SPD structure lets Cholesky compute only $L$, halving operations and storage without pivoting.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_d5_cond',
          level: 'basic',
          titleFa: 'تمرین تعاملی: محاسبه عدد شرطی از مقادیر تکین',
          titleEn: 'Interactive Walkthrough: Computing Condition Number from Singular Values',
          contextFa: 'مقادیر تکین یک ماتریس سختی برابر $\\sigma_{\\max} = 500$ و $\\sigma_{\\min} = 2$ محاسبه شده‌اند.',
          contextEn: 'A stiffness matrix has singular values $\\sigma_{\\max} = 500$ and $\\sigma_{\\min} = 2$.',
          steps: [
            {
              id: 'iw_d5_s1',
              promptFa: 'مقدار عدد شرطی $\\kappa_2 = \\sigma_{\\max}/\\sigma_{\\min}$ چقدر است؟',
              promptEn: 'What is condition number $\\kappa_2 = \\sigma_{\\max}/\\sigma_{\\min}$?',
              inputType: 'number',
              unit: '',
              expectedNumber: 250,
              tolerance: 0.1,
              hintFa: '$500 / 2 = 250$.',
              hintEn: 'Divide $500$ by $2$.',
              simplerExampleFa: 'ماتریس متعامد $\\sigma_{\\max}=\\sigma_{\\min}=1$ پس $\\kappa_2=1$ (بهترین حالت ممکن).',
              simplerExampleEn: 'Orthogonal matrices achieve the ideal $\\kappa_2 = 1$.',
              deeperNoteFa: 'در مدل‌های FEM، اگر اختلاف سختی عضو صلب و نرم باعث $\\kappa_2 > 10^8$ شود، خطر افت شدید دقت عددی وجود دارد.',
              deeperNoteEn: 'When extreme rigidity contrasts push $\\kappa_2 > 10^8$ in FEM, severe precision loss can occur.',
              remedialNoteFa: '$500 / 2 = 250$.',
              remedialNoteEn: '$500 / 2 = 250$.',
              misconceptions: [
                { matchValue: 1000, feedbackFa: 'عدد شرطی نسبت (تقسیم) است نه حاصل‌ضرب ($500/2=250$).', feedbackEn: 'Condition number is the ratio $\\sigma_{\\max}/\\sigma_{\\min}$, not product.' },
              ],
              solutionFa: '$\\kappa_2 = 500 / 2 = 250$.',
              solutionEn: '$250$.',
              solutionLatex: '\\kappa_2 = \\dfrac{500}{2} = 250',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_strang_6e', 'bib_golub_4e', 'bib_mit_1806'],
      crossFacultyLinks: [
        {
          facultyId: 'fac09',
          lessonId: 'f9_traversing',
          labelFa: 'سرشکن‌سازی پیمایش و مختصات (fac09)',
          labelEn: 'Traverse Adjustment (fac09)',
          relationFa: 'استفاده از روش کمترین مربعات برای توزیع بهینه خطای بست پیمایش و شبکه‌های نقشه‌برداری.',
          relationEn: 'Least squares adjustment of surveying traverses and control networks.',
          direction: 'application',
        },
        {
          facultyId: 'fac02',
          lessonId: 'f2_stiffness',
          labelFa: 'بدشرطی ماتریس سختی و حلگرها (fac02)',
          labelEn: 'Stiffness Conditioning & Solvers (fac02)',
          relationFa: 'تحلیل عدد شرطی $\\kappa_2(K)$ و انتخاب حلگر چولسکی/LU در سازه‌ها.',
          relationEn: 'Stiffness matrix conditioning and Cholesky/LU solver workflows.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_d5_1',
          category: 'formula',
          frontFa: 'معادلات نرمال روش کمترین مربعات برای دستگاه بیش‌معین $Ax \\approx b$ چیست؟',
          frontEn: 'Write the Least Squares normal equations for overdetermined $Ax \\approx b$.',
          backFa: '$A^T A\\hat{x} = A^T b$ (در محاسبات عددی حساس، از طریق تجزیه $A=QR$ به فرم $R\\hat{x}=Q^Tb$ حل می‌شود).',
          backEn: '$A^T A\\hat{x} = A^T b$ (or $R\\hat{x} = Q^T b$ via $QR$ for superior stability).',
          latex: 'A^T A\\hat{x} = A^T b',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-D6: Stiffness, Mass & Damping Matrices in Civil Engineering
  // =========================================================================
  f12_d6: {
    subtopicId: 'f12_d6',
    facultyId: 'fac12',
    code: 'MATH-D6',
    titleFa: 'ماتریس‌های سختی، جرم و میرایی و کاربرد در تحلیل سازه، FEM، مودال و شبکه‌ها',
    titleEn: 'Stiffness, Mass & Damping Matrices in Structural Analysis, FEM, Modal & Networks',
    prerequisitesFa: ['تجزیه‌های LU/QR/SVD و مقادیر ویژه (درس MATH-D5)'],
    prerequisitesEn: ['LU/QR/SVD Factorizations & Eigenvalues (MATH-D5)'],
    learningObjectivesFa: [
      'درک یکپارچه چگونگی مونتاژ ماتریس سختی سراسری $\\mathbf{K}$ از ماتریس‌های اعضا ($\\mathbf{K}_G = \\sum \\mathbf{T}_e^T \\mathbf{k}_e \\mathbf{T}_e$) و اعمال شرایط مرزی تکیه‌گاه‌ها.',
      'ساخت ماتریس جرم ($\\mathbf{M}$) و ماتریس میرایی رایلی ($\\mathbf{C} = a_0\\mathbf{M} + a_1\\mathbf{K}$) و استفاده از ماتریس مودال $\\boldsymbol{\\Phi}$ برای جداسازی کامل معادلات حرکت MDOF.',
      'مشاهده وحدت ساختار ماتریسی در چهار حوزه عمران: تحلیل سازه، روش اجزای محدود (FEM)، تحلیل مودال لرزه‌ای و ماتریس همبستگی شبکه‌های آب و ترافیک.',
    ],
    learningObjectivesEn: [
      'Assemble global stiffness matrices $\\mathbf{K}$ from local element matrices via coordinate transforms and boundary partitioning.',
      'Formulate lumped mass $\\mathbf{M}$ and Rayleigh damping $\\mathbf{C} = a_0\\mathbf{M} + a_1\\mathbf{K}$, decoupling MDOF equations via modal matrix $\\boldsymbol{\\Phi}$.',
      'Recognize the unified matrix architecture across structural analysis, FEM, seismic modal analysis, and hydraulic/traffic networks.',
    ],
    introductionFa:
      'این درس نقطه پیوند کل جبر خطی با عمل واقعی مهندسی عمران است! در اینجا می‌بینید که چرا تمام مفاهیم ۵ درس قبلی (ضرب ماتریسی، تقارن، رتبه، مقادیر ویژه، تعامد و چولسکی) در یک معادله باشکوه گرد هم می‌آیند: معادله حرکت سازه‌های چنددرجه‌آزادی $\\mathbf{M}\\ddot{\\mathbf{u}} + \\mathbf{C}\\dot{\\mathbf{u}} + \\mathbf{K}\\mathbf{u} = \\mathbf{p}(t)$. به‌علاوه می‌بینید که ماتریس همبستگی گراف‌ها ($\\mathbf{A}^T\\mathbf{C}\\mathbf{A}$) دقیقاً همان ساختار را در شبکه‌های لوله‌کشی آب و شبکه راه‌ها تولید می‌کند.',
    introductionEn:
      'This capstone Linear Algebra lesson unites everything from Track D into the master civil engineering equation $\\mathbf{M}\\ddot{\\mathbf{u}} + \\mathbf{C}\\dot{\\mathbf{u}} + \\mathbf{K}\\mathbf{u} = \\mathbf{p}(t)$—showing how stiffness assembly, Rayleigh damping, modal decoupling, FEM, and pipe/traffic network graphs share the exact same matrix blueprint.',
    conceptualExplanationFa: [
      '۱. معماری سه مرحله‌ای تحلیل ماتریسی و FEM: (الف) ساخت ماتریس سختی محلی هر المان $\\mathbf{k}_e$؛ (ب) دوران به دستگاه سراسری $\\mathbf{k}_{e,G} = \\mathbf{T}^T\\mathbf{k}_e\\mathbf{T}$ و مونتاژ (جمع کردن در درجات آزادی مشترک) برای تشکیل $\\mathbf{K}$؛ (پ) پارتیشن‌بندی درجات آزادی آزاد و مقید ($\\mathbf{u}_f, \\mathbf{u}_s$) و حل $\\mathbf{K}_{ff}\\mathbf{u}_f = \\mathbf{F}_f$.',
      '۲. ماتریس میرایی رایلی (Rayleigh Damping): بر خلاف $\\mathbf{K}$ و $\\mathbf{M}$، اندازه‌گیری تک‌تک درایه‌های میرایی سخت است؛ بنابراین میرایی متناسب با جرم و سختی تعریف می‌شود: $\\mathbf{C} = a_0\\mathbf{M} + a_1\\mathbf{K}$. مزیت ریاضی شگفت‌انگیز آن چیست؟ چون $\\boldsymbol{\\Phi}$ هم $\\mathbf{M}$ و هم $\\mathbf{K}$ را قطری می‌کند، خودبه‌خود $\\mathbf{C}$ را نیز قطری می‌کند!',
      '۳. جداسازی مودال (Modal Decoupling): با تغییر مختصات $\\mathbf{u}(t) = \\boldsymbol{\\Phi}\\mathbf{q}(t)$ و ضرب چپ در $\\boldsymbol{\\Phi}^T$، دستگاه درهم‌تنیده $N$ معادله دیفرانسیل به $N$ معادله **کاملاً مستقل** یک‌درجه‌آزادی تبدیل می‌شود: $M_n\\ddot{q}_n + C_n\\dot{q}_n + K_n q_n = P_n(t)$.',
      '۴. وحدت شبکه‌های مهندسی (سازه، آب، ترافیک): در یک شبکه لوله‌کشی آب یا گراف ترافیک، اگر $\\mathbf{A}$ ماتریس همبستگی گره-شاخه و $\\mathbf{G}$ ماتریس رسانایی شاخه‌ها باشد، ماتریس تعادل شبکه برابر $\\mathbf{A}^T\\mathbf{G}\\mathbf{A}$ (ماتریس لاپلاسین وزن‌دار متقارن!) است — هم‌شکل دقیق ماتریس سختی خرپا!',
    ],
    conceptualExplanationEn: [
      '1. Universal FEM/Matrix workflow: local element $\\mathbf{k}_e$ → rotate $\\mathbf{T}^T\\mathbf{k}_e\\mathbf{T}$ → assemble global $\\mathbf{K}$ → partition free DOFs $\\mathbf{K}_{ff}\\mathbf{u}_f=\\mathbf{F}_f$.',
      '2. Rayleigh damping $\\mathbf{C} = a_0\\mathbf{M} + a_1\\mathbf{K}$ automatically diagonalizes under the modal matrix $\\boldsymbol{\\Phi}$.',
      '3. Modal transformation $\\mathbf{u}=\\boldsymbol{\\Phi}\\mathbf{q}$ decouples coupled MDOF dynamics into $N$ independent SDOF equations.',
      '4. Pipe and traffic networks produce weighted graph Laplacians $\\mathbf{A}^T\\mathbf{G}\\mathbf{A}$—structurally identical to truss stiffness matrices.',
    ],
    definitions: [
      {
        termFa: 'میرایی رایلی (Rayleigh Damping)',
        termEn: 'Rayleigh Proportional Damping',
        defFa: 'مدل کلاسیک میرایی سازه‌ای $\\mathbf{C} = a_0\\mathbf{M} + a_1\\mathbf{K}$ که نسبت میرایی مود $n$ را برابر $\\zeta_n = \\dfrac{a_0}{2\\omega_n} + \\dfrac{a_1\\omega_n}{2}$ قرار می‌دهد.',
        defEn: 'Classical damping $\\mathbf{C}=a_0\\mathbf{M}+a_1\\mathbf{K}$ giving modal damping $\\zeta_n = a_0/(2\\omega_n) + a_1\\omega_n/2$.',
      },
      {
        termFa: 'ماتریس مودال ($\\boldsymbol{\\Phi}$)',
        termEn: 'Modal Matrix ($\\boldsymbol{\\Phi}$)',
        defFa: 'ماتریسی که ستون‌های آن بردارهای شکل مود طبیعی سازه هستند و تبدیل مختصات فیزیکی به مودال $\\mathbf{u} = \\boldsymbol{\\Phi}\\mathbf{q}$ را انجام می‌دهد.',
        defEn: 'Matrix whose columns are structural mode shapes $\\boldsymbol{\\phi}_n$, transforming modal coordinates $\\mathbf{q}$ to physical $\\mathbf{u}$.',
      },
    ],
    formulas: [
      {
        nameFa: 'معادله دینامیکی ماتریسی سازه و میرایی رایلی',
        nameEn: 'MDOF Matrix Equation of Motion & Rayleigh Damping',
        latex: '\\mathbf{M}\\ddot{\\mathbf{u}} + \\mathbf{C}\\dot{\\mathbf{u}} + \\mathbf{K}\\mathbf{u} = \\mathbf{p}(t), \\qquad \\mathbf{C} = a_0\\mathbf{M} + a_1\\mathbf{K}',
        symbolsFa: '$\\mathbf{M}$ ماتریس جرم، $\\mathbf{C}$ میرایی، $\\mathbf{K}$ سختی، $\\mathbf{p}(t)$ بردار نیروی زمانی.',
        symbolsEn: '$\\mathbf{M}$ mass, $\\mathbf{C}$ damping, $\\mathbf{K}$ stiffness, $\\mathbf{p}(t)$ dynamic load vector.',
      },
      {
        nameFa: 'جداسازی مودال با قطری‌سازی همزمان $\\mathbf{M}, \\mathbf{K}, \\mathbf{C}$',
        nameEn: 'Simultaneous Modal Diagonalization',
        latex: '\\boldsymbol{\\Phi}^T\\mathbf{M}\\boldsymbol{\\Phi} = \\operatorname{diag}(M_n), \\qquad \\boldsymbol{\\Phi}^T\\mathbf{K}\\boldsymbol{\\Phi} = \\operatorname{diag}(\\omega_n^2 M_n)',
        symbolsFa: '$M_n = \\boldsymbol{\\phi}_n^T\\mathbf{M}\\boldsymbol{\\phi}_n$ جرم تعمیم‌یافته مود $n$.',
        symbolsEn: '$M_n$ generalized modal mass of mode $n$.',
      },
    ],
    units: [
      {
        quantityFa: 'ضرایب میرایی رایلی ($a_0, a_1$)',
        quantityEn: 'Rayleigh damping coefficients',
        siUnit: 'a₀: 1/s · a₁: s',
        noteFa: 'تا هر دو جمله $a_0\\mathbf{M}$ و $a_1\\mathbf{K}$ واحد میرایی ($\\text{kN}\\cdot\\text{s/m}$) داشته باشند.',
        noteEn: 'Ensures both $a_0\\mathbf{M}$ and $a_1\\mathbf{K}$ carry consistent damping units ($\\text{kN}\\cdot\\text{s/m}$).',
      },
    ],
    workedExample: {
      titleFa: 'محاسبه جرم تعمیم‌یافته و ضرایب میرایی رایلی برای ساختمان دوطبقه (داده آموزشی فرضی)',
      titleEn: 'Generalized Modal Mass & Rayleigh Damping for a 2-Story Building (Hypothetical)',
      givenFa:
        'ساختمان دوطبقه با $\\mathbf{M} = \\operatorname{diag}(100, 100)\\,\\text{t}$ دارای فرکانس‌های $\\omega_1 = 12.36\\,\\text{rad/s}$ و $\\omega_2 = 32.36\\,\\text{rad/s}$ (داده آموزشی فرضی؛ منطبق بر آزمایشگاه ۵) و نسبت میرایی هدف $\\zeta_1 = \\zeta_2 = 0.05$ ($5\\%$) است. ضرایب رایلی $a_0, a_1$ را از دستگاه $2\\times 2$ بیابید.',
      givenEn:
        'For a 2-story building with $\\omega_1 = 12.36\\,\\text{rad/s}$, $\\omega_2 = 32.36\\,\\text{rad/s}$ and target $\\zeta_1 = \\zeta_2 = 0.05$, solve for Rayleigh coefficients $a_0, a_1$.',
      steps: [
        {
          fa: 'گام ۱ — استفاده از فرمول بسته میرایی یکسان $\\zeta$ در دو فرکانس $\\omega_1, \\omega_2$:',
          en: 'Step 1 — Closed-form Rayleigh solution for equal damping $\\zeta$ at $\\omega_1, \\omega_2$:',
          latex: 'a_0 = \\zeta\\,\\dfrac{2\\omega_1\\omega_2}{\\omega_1 + \\omega_2}, \\qquad a_1 = \\zeta\\,\\dfrac{2}{\\omega_1 + \\omega_2}',
        },
        {
          fa: 'گام ۲ — جایگذاری عددی ($\\omega_1 + \\omega_2 = 44.72$, $\\omega_1\\omega_2 = 400.0$):',
          en: 'Step 2 — Substitute $\\omega_1 + \\omega_2 = 44.72$, $\\omega_1\\omega_2 = 400.0$:',
          latex: 'a_0 = 0.05\\,\\dfrac{800}{44.72} \\approx 0.894\\,\\text{s}^{-1}, \\qquad a_1 = 0.05\\,\\dfrac{2}{44.72} \\approx 0.002236\\,\\text{s}',
        },
      ],
      answerFa: 'ماتریس میرایی $\\mathbf{C} = 0.894\\mathbf{M} + 0.002236\\mathbf{K}$ دقیقاً میرایی $5\\%$ را در هر دو مود تضمین می‌کند و به‌طور کامل توسط $\\boldsymbol{\\Phi}$ قطری می‌شود ✓.',
      answerEn: '$\\mathbf{C} = 0.894\\mathbf{M} + 0.002236\\mathbf{K}$ achieves exact $5\\%$ damping in both modes and decouples cleanly.',
    },
    diagramType: 'math_d_eigen_modes',
    diagramCaptionFa:
      'شکل D6: جداسازی مودال سازه چنددرجه‌آزادی با ماتریس مودال $\\boldsymbol{\\Phi}$ به نوسانگرهای مستقل.',
    diagramCaptionEn:
      'Fig. D6: Decoupling a multistory structure into independent SDOF oscillators via modal matrix $\\boldsymbol{\\Phi}$.',
    commonMistakesFa: [
      'وارد کردن نسبت میرایی به صورت $5$ به‌جای $0.05$ در فرمول‌های رایلی!',
      'مونتاژ ماتریس سختی اعضا بدون تبدیل اولیه آن‌ها از دستگاه محلی به دستگاه سراسری ($\\mathbf{T}^T\\mathbf{k}_e\\mathbf{T}$).',
    ],
    commonMistakesEn: [
      'Plugging percentage $5$ instead of decimal $0.05$ into Rayleigh damping formulas.',
      'Assembling local element stiffness matrices directly without rotating to global coordinates first.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ پیوند مستقیم با مبانی اجزای محدود (`fac02`)، فصل‌های ۹ تا ۱۲ دینامیک چوپرا (`fac07`) و شبکه‌های مهندسی آب و ترافیک. اکنون کل **مسیر D (جبر خطی و ماتریس‌ها)** کامل شده و آماده ورود به **معادلات دیفرانسیل (فاز ۵)** هستید.',
    ],
    practicalNotesEn: [
      'Direct bridge to FEM Fundamentals (`fac02`) and Chopra Chapters 9–12 (`fac07`), completing Track D Linear Algebra.',
    ],
    exercises: [
      {
        id: 'f12_d6_ex1',
        questionFa: 'برای ساختمان دوطبقه با $\\mathbf{M} = \\operatorname{diag}(100, 100)\\,\\text{t}$ و مود اول $\\boldsymbol{\\phi}_1 = [0.618, 1.000]^T$، جرم تعمیم‌یافته مود اول $M_1 = \\boldsymbol{\\phi}_1^T\\mathbf{M}\\boldsymbol{\\phi}_1$ را محاسبه کنید.',
        questionEn: 'Compute generalized modal mass $M_1 = \\boldsymbol{\\phi}_1^T\\mathbf{M}\\boldsymbol{\\phi}_1$ for $\\mathbf{M}=\\operatorname{diag}(100,100)\\,\\text{t}$ and $\\boldsymbol{\\phi}_1 = [0.618, 1]^T$.',
        solutionFa: '$M_1 = 100(0.618)^2 + 100(1)^2 = 38.19 + 100 = 138.19\\,\\text{t}$.',
        solutionEn: '$M_1 = 100(0.618^2) + 100(1^2) = 138.19\\,\\text{t}$.',
        solutionLatex: 'M_1 = 100(0.618)^2 + 100(1)^2 \\approx 138.2\\,\\text{t}',
      },
    ],
    summaryFa:
      'با تسلط بر ماتریس‌های سختی، جرم، میرایی رایلی، تبدیل مختصات و جداسازی مودال، تمام زیربنای جبر خطی موردنیاز تحلیل سازه، اجزای محدود، دینامیک زلزله و شبکه‌های مهندسی در اختیار شماست.',
    summaryEn:
      'Stiffness assembly, mass/Rayleigh damping matrices, and modal decoupling complete the Linear Algebra pillar for structural, FEM, seismic, and network engineering.',
    references: [
      'Gilbert Strang, Introduction to Linear Algebra (6th Ed., 2023) — Chapters 8 & 10 (Graphs, Networks & Engineering Applications)',
      'Golub & Van Loan, Matrix Computations (4th Ed., 2013)',
      'MIT OCW 18.06 — Positive Definite Matrices & Applications [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_linalg_lab',
      interactiveSandboxDefaultTab: 'eigen_modal_lab',
      physicalInterpretationFa:
        'ماتریس سختی انرژی کرنشی کشسان را ذخیره می‌کند ($\\frac{1}{2}\\mathbf{u}^T\\mathbf{K}\\mathbf{u}$)، ماتریس جرم انرژی جنبشی را ($\\frac{1}{2}\\dot{\\mathbf{u}}^T\\mathbf{M}\\dot{\\mathbf{u}}$) و ماتریس میرایی انرژی تلف‌شده در نوسان را توصیف می‌کند.',
      physicalInterpretationEn:
        'Stiffness encodes elastic strain energy ($\\frac{1}{2}u^TKu$), mass encodes kinetic energy ($\\frac{1}{2}\\dot{u}^TM\\dot{u}$), and damping encodes energy dissipation.',
      tieredExercises: [
        {
          id: 'te_d6_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'چرا ماتریس میرایی رایلی $\\mathbf{C} = a_0\\mathbf{M} + a_1\\mathbf{K}$ توسط ماتریس مودال $\\boldsymbol{\\Phi}$ قطری می‌شود؟',
          questionEn: 'Why does Rayleigh damping $\\mathbf{C} = a_0\\mathbf{M} + a_1\\mathbf{K}$ automatically diagonalize under $\\boldsymbol{\\Phi}$?',
          optionsFa: [
            'زیرا ترکیب خطی $\\mathbf{M}$ و $\\mathbf{K}$ است که هر دو توسط $\\boldsymbol{\\Phi}$ قطری می‌شوند',
            'زیرا $\\mathbf{C}$ همیشه ماتریس صفر است',
            'زیرا $\\boldsymbol{\\Phi}$ همیشه ماتریس همانی است',
            'زیرا میرایی در سازه‌ها همیشه خطی نیست',
          ],
          optionsEn: [
            'It is a linear combination of M and K, both already diagonalized by Φ',
            'C is always zero',
            'Φ is always identity',
            'Damping is always nonlinear',
          ],
          correctIndex: 0,
          solutionFa: '$\\boldsymbol{\\Phi}^T\\mathbf{C}\\boldsymbol{\\Phi} = a_0(\\boldsymbol{\\Phi}^T\\mathbf{M}\\boldsymbol{\\Phi}) + a_1(\\boldsymbol{\\Phi}^T\\mathbf{K}\\boldsymbol{\\Phi})$ که جمع دو ماتریس قطری و بنابراین دقیقاً قطری است!',
          solutionEn: 'Since $\\Phi^T M\\Phi$ and $\\Phi^T K\\Phi$ are diagonal, any linear combination of them is also diagonal.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_d6_energy',
          level: 'intermediate',
          titleFa: 'تمرین تعاملی: محاسبه انرژی کرنشی ماتریسی $\\frac{1}{2}\\mathbf{u}^T\\mathbf{K}\\mathbf{u}$',
          titleEn: 'Interactive Walkthrough: Matrix Strain Energy',
          contextFa: 'برای $\\mathbf{K} = \\begin{bmatrix} 200 & -100 \\\\ -100 & 100 \\end{bmatrix}\\,\\text{kN/m}$ و $\\mathbf{u} = [0.1, 0.2]^T\\,\\text{m}$ (داده آموزشی فرضی).',
          contextEn: 'Given $\\mathbf{K}=[[200,-100],[-100,100]]\\,\\text{kN/m}$ and $\\mathbf{u}=[0.1, 0.2]^T\\,\\text{m}$.',
          steps: [
            {
              id: 'iw_d6_s1',
              promptFa: 'انرژی کرنشی کشسان $U = \\frac{1}{2}\\mathbf{u}^T\\mathbf{K}\\mathbf{u}$ چقدر است؟ (بر حسب $\\text{kJ}$)',
              promptEn: 'Compute elastic strain energy $U = \\frac{1}{2}\\mathbf{u}^T\\mathbf{K}\\mathbf{u}$ in kJ:',
              inputType: 'number',
              unit: 'kJ',
              expectedNumber: 1,
              tolerance: 0.02,
              hintFa: 'ابتدا $\\mathbf{K}\\mathbf{u} = [20-20,\\; -10+20]^T = [0, 10]^T$؛ سپس $\\frac{1}{2}\\mathbf{u}^T(\\mathbf{K}\\mathbf{u}) = 0.5(0.1\\times 0 + 0.2\\times 10)$.',
              hintEn: 'Compute $\\mathbf{K}\\mathbf{u} = [0, 10]^T$, then $0.5(0.1\\cdot 0 + 0.2\\cdot 10)$.',
              simplerExampleFa: 'این دقیقاً برابر انرژی دو فنر $\\frac{1}{2}(100)(0.1)^2 + \\frac{1}{2}(100)(0.2-0.1)^2 = 0.5 + 0.5 = 1\\,\\text{kJ}$ است!',
              simplerExampleEn: 'Matches individual spring sum $0.5(100)(0.1)^2 + 0.5(100)(0.1)^2 = 1.0\\,\\text{kJ}$!',
              deeperNoteFa: 'مثبت بودن همیشگی $\\mathbf{u}^T\\mathbf{K}\\mathbf{u} > 0$ برای هر $\\mathbf{u} \\ne \\mathbf{0}$ دقیقاً تعریف ریاضی «ماتریس مثبت معین» است!',
              deeperNoteEn: 'Strictly positive strain energy for all nonzero $\\mathbf{u}$ is the exact definition of positive definiteness!',
              remedialNoteFa: '$0.5 \\times (0.2 \\times 10) = 1.0\\,\\text{kJ}$.',
              remedialNoteEn: '$0.5 \\times 2 = 1.0\\,\\text{kJ}$.',
              misconceptions: [
                { matchValue: 2, feedbackFa: 'ضریب $\\frac{1}{2}$ در فرمول انرژی کرنشی را فراموش کردید!', feedbackEn: 'Remember the $\\frac{1}{2}$ factor in strain energy!' },
              ],
              solutionFa: '$U = \\frac{1}{2}(0.2\\times 10) = 1.0\\,\\text{kJ}$.',
              solutionEn: '$1.0\\,\\text{kJ}$.',
              solutionLatex: 'U = \\dfrac{1}{2}\\mathbf{u}^T\\mathbf{K}\\mathbf{u} = 1.0\\,\\text{kJ}',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_strang_6e', 'bib_golub_4e', 'bib_mit_1806sc'],
      crossFacultyLinks: [
        {
          facultyId: 'fac02',
          lessonId: 'f2_fem_basics',
          labelFa: 'مبانی روش اجزای محدود (fac02)',
          labelEn: 'FEM Fundamentals (fac02)',
          relationFa: 'مونتاژ ماتریس سختی سراسری از ماتریس‌های المان‌ها.',
          relationEn: 'Global stiffness assembly from finite element matrices.',
          direction: 'application',
        },
        {
          facultyId: 'fac07',
          lessonId: 'f7_ch09',
          labelFa: 'فصل ۹ چوپرا: معادلات حرکت MDOF (fac07)',
          labelEn: 'Chopra Ch.9: MDOF Equations of Motion (fac07)',
          relationFa: 'ساخت ماتریس‌های جرم، سختی و میرایی ساختمان‌های چندطبقه.',
          relationEn: 'Formulating M, K, C matrices for multistory buildings.',
          direction: 'application',
        },
        {
          facultyId: 'fac07',
          lessonId: 'f7_ch12',
          labelFa: 'فصل ۱۲ چوپرا: تحلیل مودال سیستم‌های خطی (fac07)',
          labelEn: 'Chopra Ch.12: Modal Dynamic Analysis (fac07)',
          relationFa: 'جداسازی کامل معادلات حرکت با ماتریس مودال $\\boldsymbol{\\Phi}$.',
          relationEn: 'Decoupling dynamic equations via modal transformation $\\boldsymbol{\\Phi}$.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_d6_1',
          category: 'definition',
          frontFa: 'شرط ریاضی مثبت معین بودن ماتریس سختی $\\mathbf{K}$ چیست و چه معنای فیزیکی دارد؟',
          frontEn: 'What is the mathematical and physical meaning of positive definiteness of $\\mathbf{K}$?',
          backFa: 'برای هر جابه‌جایی غیرصفر $\\mathbf{u} \\ne \\mathbf{0}$ داشته باشیم $\\mathbf{u}^T\\mathbf{K}\\mathbf{u} > 0$؛ یعنی هر تغییرشکل واقعی انرژی کرنشی مثبت ذخیره می‌کند و سازه بدون مکانیزم ناپایدار است.',
          backEn: '$\\mathbf{u}^T\\mathbf{K}\\mathbf{u} > 0$ for all $\\mathbf{u}\\ne 0$: every deformation stores positive strain energy (stable structure).',
          latex: '\\mathbf{u}^T\\mathbf{K}\\mathbf{u} > 0 \\quad (\\forall \\mathbf{u} \\ne \\mathbf{0})',
        },
      ],
      qualityRubric: { depth25: 25, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },
};
