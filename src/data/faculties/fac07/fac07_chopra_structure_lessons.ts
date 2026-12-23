/**
 * Phase 2 Canonical Course Structure Nodes for Chopra 4th Edition inside fac07
 *
 * Registers all 26 canonical nodes (Chapters 1–23 + Book Appendices A, B, C)
 * inside Faculty 7 (`fac07` / CE-700) directly from `CHOPRA_CHAPTER_REGISTRY`
 * and `CHOPRA_TRACKING_MATRIX` so every route, sidebar item, cross-faculty link,
 * and shared virtual lab is live and verifiable without duplicating content.
 *
 * Deep full-length chapter lessons (derivations, multi-level solved examples,
 * flashcards, audio scripts, and exams) will progressively override these same
 * canonical keys in Phases 3, 4, 5, 6, 7, and 8 without changing any ID or route.
 */

import type {
  AcademicModuleMetadata,
  LessonDiagramType,
  StandardUniversityLesson,
} from '../../university_lessons_types';
import type { SeismicModeId } from '../../../contracts/calculator_modes';
import {
  CHOPRA_CHAPTER_REGISTRY,
  CHOPRA_COURSE_ARCHITECTURE,
  CHOPRA_TRACKING_MATRIX,
  type ChopraChapterRegistryItem,
} from './chopra_tracking_matrix';

function pickDiagramType(ch: ChopraChapterRegistryItem): LessonDiagramType {
  if (ch.chapterNumber === 1 || ch.chapterNumber === 2 || ch.chapterNumber === 3 || ch.chapterNumber === 4 || ch.chapterNumber === 8) {
    return 'seis_sdof_resonance';
  }
  if (ch.chapterNumber === 5 || ch.chapterNumber === 6 || ch.chapterNumber === 22) {
    return 'seis_design_spectrum';
  }
  if (ch.chapterNumber === 7 || ch.chapterNumber === 20 || ch.chapterNumber === 23) {
    return 'seis_ductility_pushover';
  }
  if (ch.chapterNumber === 9) {
    return 'seis_torsion_plan';
  }
  if (ch.chapterNumber === 21 || ch.chapterNumber === 14) {
    return 'seis_base_isolation';
  }
  return 'seis_mdof_modes';
}

function pickSeismicMode(ch: ChopraChapterRegistryItem): SeismicModeId {
  if (ch.chapterNumber === 1 || ch.chapterNumber === 2 || ch.chapterNumber === 3 || ch.chapterNumber === 4 || ch.chapterNumber === 8 || ch.chapterNumber === 'AppA') {
    return 'sdof_vibration';
  }
  if (ch.chapterNumber === 6 || ch.chapterNumber === 22) {
    return 'equiv_static';
  }
  if (ch.chapterNumber === 7 || ch.chapterNumber === 20 || ch.chapterNumber === 23) {
    return 'ductility_torsion';
  }
  if (ch.chapterNumber === 14 || ch.chapterNumber === 21) {
    return 'base_isolation_damping';
  }
  return 'mdof_modal';
}

function pickSharedSandbox(ch: ChopraChapterRegistryItem): {
  type?: AcademicModuleMetadata['interactiveSandboxType'];
  tab?: AcademicModuleMetadata['interactiveSandboxDefaultTab'];
} {
  if (ch.chapterNumber === 1 || ch.chapterNumber === 2 || ch.chapterNumber === 3 || ch.chapterNumber === 4 || ch.chapterNumber === 'AppA') {
    return { type: 'dynamics_seismic_lab', tab: 'sdof_freq_damping' };
  }
  if (ch.chapterNumber === 5 || ch.chapterNumber === 6 || ch.chapterNumber === 16) {
    return { type: 'dynamics_seismic_lab', tab: 'spectrum_newmark' };
  }
  if (ch.chapterNumber === 9 || ch.chapterNumber === 10 || ch.chapterNumber === 11 || ch.chapterNumber === 12 || ch.chapterNumber === 13 || ch.chapterNumber === 15 || ch.chapterNumber === 19) {
    return { type: 'dynamics_seismic_lab', tab: 'mdof_modal_rayleigh' };
  }
  if (ch.chapterNumber === 17 || ch.chapterNumber === 18) {
    return { type: 'fem_software_lab', tab: 'fem_beam_convergence' };
  }
  if (ch.chapterNumber === 7 || ch.chapterNumber === 20 || ch.chapterNumber === 23) {
    return { type: 'stability_nonlinear_lab', tab: 'nonlinear_pushover' };
  }
  return {};
}

function pickRepresentativeFormula(ch: ChopraChapterRegistryItem): {
  nameFa: string;
  nameEn: string;
  latex: string;
  symbolsFa: string;
  symbolsEn: string;
} {
  const n = ch.chapterNumber;
  if (n === 1 || n === 2 || n === 3 || n === 4 || n === 8) {
    return {
      nameFa: 'معادله حاکم حرکت سیستم یک درجه آزادی (SDOF)',
      nameEn: 'Governing Equation of Motion for an SDOF System',
      latex: 'm\\ddot{u} + c\\dot{u} + k u = p(t),\\qquad \\omega_n = \\sqrt{\\frac{k}{m}},\\quad T_n = \\frac{2\\pi}{\\omega_n}',
      symbolsFa: '$m$: جرم سازه ($\\text{kg}$ یا $\\text{t}$)، $c$: ضریب میرایی ویسکوز ($\\text{N}\\cdot\\text{s/m}$)، $k$: سختی جانبی ($\\text{N/m}$)، $u(t)$: تغییرمکان نسبی.',
      symbolsEn: '$m$: generalized mass, $c$: viscous damping coefficient, $k$: lateral stiffness, $u(t)$: relative displacement.',
    };
  }
  if (n === 5 || n === 16) {
    return {
      nameFa: 'انتگرال‌گیری گام‌زمانی نیومارک (شتاب متوسط و خطی)',
      nameEn: 'Newmark Time-Stepping Update Equations',
      latex: '\\dot{u}_{i+1} = \\dot{u}_i + [(1-\\gamma)\\Delta t]\\ddot{u}_i + (\\gamma\\Delta t)\\ddot{u}_{i+1},\\quad \\hat{k} = k + \\frac{\\gamma}{\\beta\\Delta t}c + \\frac{1}{\\beta\\Delta t^2}m',
      symbolsFa: '$\\Delta t$: گام زمانی ($\\text{s}$)، $\\gamma = 1/2$، $\\beta = 1/4$ (شتاب متوسط پایدار بی‌قیدوشرط) یا $\\beta = 1/6$ (شتاب خطی).',
      symbolsEn: '$\\Delta t$: time step ($\\text{s}$), $\\gamma=1/2$, $\\beta=1/4$ (unconditionally stable average acceleration) or $1/6$ (linear acceleration).',
    };
  }
  if (n === 6 || n === 22) {
    return {
      nameFa: 'روابط طیف پاسخ سه‌گانه ($D$, $V$, $A$) و برش پایه الاستیک',
      nameEn: 'Tripartite Response Spectrum Relations & Elastic Base Shear',
      latex: 'V = \\omega_n D,\\qquad A = \\omega_n^2 D = \\left(\\frac{2\\pi}{T_n}\\right)^2 D,\\qquad V_{bo} = m\\,A = \\frac{A}{g}\\,W',
      symbolsFa: '$D$: تغییرمکان طیفی، $V$: شبه‌سرعت طیفی، $A$: شبه‌شتاب طیفی، $W$: وزن لرزه‌ای سازه.',
      symbolsEn: '$D$: deformation spectrum, $V$: pseudo-velocity, $A$: pseudo-acceleration, $W$: seismic weight.',
    };
  }
  if (n === 7 || n === 20 || n === 23) {
    return {
      nameFa: 'ضریب شکل‌پذیری ($\\mu$) و ضریب کاهش مقاومت تسلیم ($R_y$)',
      nameEn: 'Displacement Ductility Factor and Yield Strength Reduction Factor',
      latex: '\\mu = \\frac{u_m}{u_y},\\qquad R_y = \\frac{f_o}{f_y} = \\frac{u_o}{u_y},\\qquad \\frac{u_m}{u_o} = \\frac{\\mu}{R_y}',
      symbolsFa: '$u_m$: بیشینه تغییرمکان غیرالاستیک، $u_y$: تغییرمکان تسلیم، $f_o$: مقاومت لازم برای بقای الاستیک، $f_y$: مقاومت تسلیم.',
      symbolsEn: '$u_m$: peak inelastic displacement, $u_y$: yield deformation, $f_o$: elastic strength demand, $f_y$: yield strength.',
    };
  }
  if (n === 14) {
    return {
      nameFa: 'فرمول‌بندی فضای حالت برای سیستم‌های با میرایی غیرکلاسیک',
      nameEn: 'State-Space Formulation for Nonclassically Damped Systems',
      latex: '\\mathbf{A}\\dot{\\mathbf{q}} + \\mathbf{B}\\mathbf{q} = \\mathbf{P}(t),\\qquad \\mathbf{A}=\\begin{bmatrix}\\mathbf{c} & \\mathbf{m}\\\\ \\mathbf{m} & \\mathbf{0}\\end{bmatrix},\\quad \\mathbf{B}=\\begin{bmatrix}\\mathbf{k} & \\mathbf{0}\\\\ \\mathbf{0} & -\\mathbf{m}\\end{bmatrix}',
      symbolsFa: '$\\mathbf{q} = [\\mathbf{u}^T,\\; \\dot{\\mathbf{u}}^T]^T$: بردار حالت $2N\\times 1$، $\\mathbf{m}, \\mathbf{c}, \\mathbf{k}$: ماتریس‌های جرم، میرایی غیرکلاسیک و سختی.',
      symbolsEn: '$\\mathbf{q}=[\\mathbf{u}^T, \\dot{\\mathbf{u}}^T]^T$: $2N$-vector state, $\\mathbf{m}, \\mathbf{c}, \\mathbf{k}$: mass, nonclassical damping, and stiffness matrices.',
    };
  }
  if (n === 17 || n === 18) {
    return {
      nameFa: 'معادله ارتعاش تیر پیوسته و ماتریس جرم سازگار المان محدود',
      nameEn: 'Continuous Beam Vibration PDE & Consistent Finite Element Mass Matrix',
      latex: 'm(x)\\frac{\\partial^2 u}{\\partial t^2} + \\frac{\\partial^2}{\\partial x^2}\\!\\left(EI(x)\\frac{\\partial^2 u}{\\partial x^2}\\right) = p(x,t),\\qquad \\mathbf{m}_e = \\int_0^L m(x)\\,\\mathbf{N}^T\\mathbf{N}\\,dx',
      symbolsFa: '$m(x)$: جرم واحد طول، $EI(x)$: سختی خمشی، $\\mathbf{N}(x)$: بردار توابع شکل هرمیت المان.',
      symbolsEn: '$m(x)$: mass per unit length, $EI(x)$: flexural rigidity, $\\mathbf{N}(x)$: Hermite element shape functions.',
    };
  }
  if (n === 21) {
    return {
      nameFa: 'زمان تناوب مؤثر و میرایی ویسکوز معادل سیستم جداسازی پایه',
      nameEn: 'Base-Isolated Effective Period & Equivalent Viscous Damping',
      latex: 'T_b = 2\\pi\\sqrt{\\frac{M}{k_b}},\\qquad \\zeta_b = \\frac{E_D}{4\\pi E_{So}}',
      symbolsFa: '$M$: جرم کل روسازه و تراز جداساز، $k_b$: سختی افقی جداساز، $E_D$: انرژی مستهلک‌شده در هر چرخه.',
      symbolsEn: '$M$: total isolated mass, $k_b$: isolator lateral stiffness, $E_D$: energy dissipated per cycle.',
    };
  }
  if (n === 'AppA') {
    return {
      nameFa: 'تابع پاسخ فرکانسی مختلط ($H_u(\\omega)$) و تبدیل فوریه',
      nameEn: 'Complex Frequency-Response Function & Fourier Transform Pair',
      latex: 'H_u(\\omega) = \\frac{1}{k\\left[\\left(1 - (\\omega/\\omega_n)^2\\right) + i\\,2\\zeta(\\omega/\\omega_n)\\right]},\\qquad U(\\omega) = H_u(\\omega)\\,P(\\omega)',
      symbolsFa: '$\\omega$: بسامد دایره‌ای تحریک، $i = \\sqrt{-1}$، $P(\\omega)$ و $U(\\omega)$: تبدیل فوریه نیرو و پاسخ.',
      symbolsEn: '$\\omega$: forcing angular frequency, $i=\\sqrt{-1}$, $P(\\omega)$ and $U(\\omega)$: Fourier transforms of load and response.',
    };
  }
  return {
    nameFa: 'معادله حرکت ماتریسی MDOF و مسئله مقدار ویژه مودال',
    nameEn: 'MDOF Matrix Equation of Motion & Modal Eigenvalue Problem',
    latex: '\\mathbf{m}\\ddot{\\mathbf{u}} + \\mathbf{c}\\dot{\\mathbf{u}} + \\mathbf{k}\\mathbf{u} = \\mathbf{p}(t),\\qquad (\\mathbf{k} - \\omega_n^2\\mathbf{m})\\boldsymbol{\\phi}_n = \\mathbf{0}',
    symbolsFa: '$\\mathbf{m}, \\mathbf{c}, \\mathbf{k}$: ماتریس‌های $N\\times N$ جرم، میرایی و سختی، $\\omega_n$: بسامد طبیعی مود $n$، $\\boldsymbol{\\phi}_n$: بردار شکل مود.',
    symbolsEn: '$\\mathbf{m}, \\mathbf{c}, \\mathbf{k}$: $N\\times N$ mass, damping, and stiffness matrices; $\\omega_n, \\boldsymbol{\\phi}_n$: $n$-th modal frequency and shape.',
  };
}

function buildChopraStructureLesson(ch: ChopraChapterRegistryItem): StandardUniversityLesson {
  const rows = CHOPRA_TRACKING_MATRIX.filter((r) => r.targetLessonId === ch.lessonId);
  const formula = pickRepresentativeFormula(ch);
  const sandbox = pickSharedSandbox(ch);
  const prereqSet = Array.from(new Set(rows.flatMap((r) => r.prerequisites))).filter(Boolean);
  const phaseLabelFa =
    ch.targetPhase === 3
      ? 'فاز ۳ (بخش اول کتاب)'
      : ch.targetPhase === 4
      ? 'فاز ۴ (بخش دوم کتاب)'
      : ch.targetPhase === 5
      ? 'فاز ۵ (بخش سوم کتاب)'
      : 'فاز ۶ (ضمائم کتاب)';

  const subsectionSummaryFa = rows.map(
    (r) => `بخش ${r.subsectionNumber} (ص ${r.bookPages}): ${r.subsectionTitleFa} — [${r.subsectionTitleEn}]`
  );
  const subsectionSummaryEn = rows.map(
    (r) => `Sec. ${r.subsectionNumber} (pp. ${r.bookPages}): ${r.subsectionTitleEn}`
  );

  return {
    subtopicId: ch.lessonId,
    facultyId: 'fac07',
    code: ch.code,
    titleFa: ch.titleFa,
    titleEn: ch.titleEn,
    prerequisitesFa:
      prereqSet.length > 0
        ? prereqSet
        : ['استاتیک، مقاومت مصالح و ریاضیات مهندسی پایه (مرور در ابتدای فصل)'],
    prerequisitesEn: ['Statics, mechanics of materials, and introductory engineering math'],
    learningObjectivesFa: [
      `پوشش نظام‌مند تمام ${rows.length} زیربخش رسمی این فصل/ضمیمه مطابق فهرست واقعی کتاب چوپرا ویرایش چهارم (ص ${ch.pages}).`,
      'ایجاد پیوند مستقیم بین نظریه دینامیک سازه در دانشکده زلزله و ابزارهای تحلیلی مشترک دانشکده تحلیل سازه بدون تکرار محتوا.',
      ch.chapterAppendix
        ? `پوشش کامل ضمیمه متصل به این فصل: ${ch.chapterAppendix}.`
        : 'آماده‌سازی مسیر یادگیری از مفهوم شهودی تا تحلیل عددی و کاربرد مهندسی زلزله.',
    ],
    learningObjectivesEn: [
      `Structured coverage of all ${rows.length} verified subsections from Chopra 4th Edition (pp. ${ch.pages}).`,
      'Direct bidirectional integration with shared analysis labs and related civil engineering faculties without content duplication.',
      ch.chapterAppendix
        ? `Complete integration of attached chapter appendix: ${ch.chapterAppendix}.`
        : 'Progressive transition from intuitive physical concepts to rigorous earthquake engineering analysis.',
    ],
    introductionFa: `این گره آموزشی بخشی از درس اصلی «${CHOPRA_COURSE_ARCHITECTURE.courseTitleFa}» در ${CHOPRA_COURSE_ARCHITECTURE.departmentFa} (دانشکده هفتم: مهندسی زلزله و دینامیک سازه) است و دقیقاً مطابق فهرست رسمی کتاب چوپرا (ویرایش چهارم، صفحات ${ch.pages}) در ساختار دانشگاه ادغام شده است. ساختار سرفصل، زیربخش‌ها، پیش‌نیازها، پیوندهای بین‌دانشکده‌ای و اتصال به آزمایشگاه‌های مشترک در فاز ۲ فعال شده و درس‌نامه جامع، مثال‌های چندسطحی، فلش‌کارت، اسکریپت صوتی و آزمون این فصل در ${phaseLabelFa} و فازهای ۷–۸ تکمیل می‌شود.`,
    introductionEn: `Canonical course node within "${CHOPRA_COURSE_ARCHITECTURE.courseTitleEn}" inside Faculty 7 (Earthquake Engineering & Structural Dynamics), mapped directly to Chopra 4th Edition (pp. ${ch.pages}). Navigation, subsection syllabus, bidirectional faculty links, and shared interactive labs are integrated in Phase 2; full textbook prose, derivations, flashcards, audio scripts, and exams are scheduled for Phase ${ch.targetPhase} and Phases 7–8.`,
    conceptualExplanationFa: [
      `فهرست کامل زیربخش‌های ثبت‌شده در ماتریس ردیابی مرکزی برای این درس (${rows.length} زیربخش):`,
      ...subsectionSummaryFa,
    ],
    conceptualExplanationEn: [
      `Verified subsections registered in the central tracking matrix (${rows.length} items):`,
      ...subsectionSummaryEn,
    ],
    definitions: rows.slice(0, 4).map((r) => ({
      termFa: `بخش ${r.subsectionNumber}: ${r.subsectionTitleFa}`,
      termEn: `Sec. ${r.subsectionNumber}: ${r.subsectionTitleEn}`,
      defFa: `بازه صفحات کتاب: ${r.bookPages} · وضعیت فعلی در پروژه: ${r.existingContentFa}. برنامه تکمیل: ${r.neededContentFa}.`,
      defEn: `Book pages: ${r.bookPages} · Canonical owner: Faculty 7 (fac07).`,
    })),
    formulas: [formula],
    units: [
      {
        quantityFa: 'جرم ($m$)',
        quantityEn: 'Mass ($m$)',
        siUnit: 'kg / t (Mg)',
        noteFa: 'در یکای سازه‌ای $1\\;\\text{t} = 10^3\\;\\text{kg}$ با سختی $\\text{kN/m}$ سازگار است ($k/m \\to \\text{s}^{-2}$).',
        noteEn: 'Metric tonnes ($1\\;\\text{Mg}$) pair directly with stiffness in $\\text{kN/m}$ so $k/m$ has exact units $\\text{s}^{-2}$.',
      },
      {
        quantityFa: 'بسامد دایره‌ای ($\\omega_n$) و زمان تناوب ($T_n$)',
        quantityEn: 'Circular Frequency & Period',
        siUnit: 'rad/s · s',
        noteFa: '$T_n = 2\\pi / \\omega_n = 1/f_n$',
        noteEn: '$T_n = 2\\pi / \\omega_n = 1/f_n$',
      },
    ],
    workedExample: {
      titleFa: `چارچوب مسئله مرجع و مسیر آزمایشگاهی (${ch.code})`,
      titleEn: `Reference Problem & Virtual Lab Workflow (${ch.code})`,
      givenFa: `برای بررسی عددی و شهودی مباحث این فصل پیش از تکمیل درس‌نامه تفصیلی در ${phaseLabelFa}، می‌توانید مستقیماً از آزمایشگاه تعاملی متصل و درس‌های هم‌پیوند زیر استفاده کنید.`,
      givenEn: `Use the connected shared interactive laboratory below and bidirectional faculty links to explore the physical parameters of this chapter.`,
      steps: [
        {
          fa: `شناسایی زیربخش‌های هدف در ماتریس ردیابی (صفحات ${ch.pages} کتاب چوپرا ویرایش ۴).`,
          en: `Review target subsections in the tracking matrix (Chopra 4e pp. ${ch.pages}).`,
          latex: formula.latex,
        },
        {
          fa: 'کنترل سازگاری واحدها در سیستم SI و اجرای آزمایش پارامتریک در آزمایشگاه مجازی متصل.',
          en: 'Verify SI unit consistency and run parametric checks in the linked interactive laboratory.',
        },
      ],
      answerFa: `ساختار این فصل با شناسه یکتای ${ch.lessonId} در دانشکده زلزله فعال و به سیستم پیشرفت دانشجو متصل است.`,
      answerEn: `Canonical node ${ch.lessonId} is active inside fac07 and connected to student progress tracking.`,
    },
    diagramType: pickDiagramType(ch),
    diagramCaptionFa: `نمودار ساختاری مرجع برای ${ch.titleFa} (نمودارها و انیمیشن‌های اختصاصی این فصل در فاز ۷ تکمیل می‌شوند).`,
    diagramCaptionEn: `Reference structural diagram for ${ch.titleEn} (chapter-specific interactive animations expand in Phase 7).`,
    commonMistakesFa: [
      'کپی‌کردن محتوای یکسان در دانشکده تحلیل سازه و دانشکده زلزله؛ در «دانشگاه عمران» هر مبحث تنها یک مالک اصلی دارد و از طریق پیوندهای دوطرفه زیر متصل است.',
      'اشتباه در تطبیق واحد جرم (کیلوگرم در برابر تن) و وزن (نیوتن در برابر کیلونیوتن) هنگام محاسبه $\\omega_n = \\sqrt{k/m}$.',
    ],
    commonMistakesEn: [
      'Duplicating theory across faculties instead of following the canonical ownership links.',
      'Mixing weight $W$ with mass $m = W/g$ or tonnes with $\\text{N/m}$ stiffness units.',
    ],
    practicalNotesFa: [
      `مالک اصلی محتوای این فصل: دانشکده هفتم (مهندسی زلزله و دینامیک سازه · ${ch.code}).`,
      `زمان‌بندی تکمیل محتوای عمیق این فصل: ${phaseLabelFa} · امکانات چندرسانه‌ای: فاز ۷ · فلش‌کارت، صوت و بانک سؤال: فاز ۸.`,
    ],
    practicalNotesEn: [
      `Single canonical owner: Faculty 7 (${ch.code}).`,
      `Full prose & derivations scheduled for Phase ${ch.targetPhase}; interactive media in Phase 7; study pack in Phase 8.`,
    ],
    exercises: [
      {
        id: `${ch.lessonId}_struct_q1`,
        questionFa: `در مسیر یادگیری این فصل (${ch.code})، کدام زیربخش‌ها و پیش‌نیازها باید پیش از ورود به حل مسائل عددی مرور شوند؟`,
        questionEn: `Which prerequisite concepts and subsections anchor ${ch.code} prior to numerical problem solving?`,
        solutionFa: `پیش‌نیازها: ${prereqSet.length > 0 ? prereqSet.join('، ') : 'استاتیک و مقاومت مصالح پایه'}. این فصل شامل ${rows.length} زیربخش در صفحات ${ch.pages} کتاب چوپرا (ویرایش ۴) است و با پیوندهای متقابل به سایر دانشکده‌ها متصل می‌باشد.`,
        solutionEn: `Review the listed prerequisites and navigate all ${rows.length} subsections covering Chopra 4e pp. ${ch.pages}.`,
      },
    ],
    summaryFa: `فصل/ضمیمه ${ch.code} به‌صورت رسمی در ساختار درس جامع «${CHOPRA_COURSE_ARCHITECTURE.courseTitleFa}» درون دانشکده زلزله ادغام شده و تمام پیوندهای متقابل آن با دانشکده تحلیل سازه و سایر دانشکده‌ها فعال است.`,
    summaryEn: `${ch.code} is canonically integrated inside Faculty 7's Structural Dynamics course with active bidirectional cross-faculty links.`,
    references: [
      `Chopra, A. K. (2012). Dynamics of Structures: Theory and Applications to Earthquake Engineering (4th ed.), Prentice Hall, pp. ${ch.pages}.`,
    ],
    recommendedCalcId: 'seismic_lab',
    recommendedSeismicMode: pickSeismicMode(ch),
    academicExt: {
      lastReviewedDate: '2026-12-04',
      standardDisclaimerFa:
        'ساختار درسی مطابق فهرست رسمی چوپرا ویرایش چهارم؛ تمامی توضیحات، مثال‌ها و نمودارها به‌صورت مستقل برای «دانشگاه عمران» تولید می‌شوند و جایگزین ضوابط رسمی آیین‌نامه‌های جاری طراحی نیستند.',
      standardDisclaimerEn:
        'Curriculum structure aligned with Chopra 4th Edition; independent educational material for Civil Engineering University — not a substitute for official design codes.',
      interactiveSandboxType: sandbox.type,
      interactiveSandboxDefaultTab: sandbox.tab,
      chopraMeta: {
        courseId: CHOPRA_COURSE_ARCHITECTURE.courseId,
        partId: ch.partId,
        chapterNumber: ch.chapterNumber,
        pages: ch.pages,
        chapterAppendix: ch.chapterAppendix,
        phaseStatus: 'structure_ready',
        targetContentPhase: ch.targetPhase,
      },
    },
  };
}

export const FAC07_CHOPRA_STRUCTURE_LESSONS: Record<string, StandardUniversityLesson> =
  Object.fromEntries(
    CHOPRA_CHAPTER_REGISTRY.map((ch) => [ch.lessonId, buildChopraStructureLesson(ch)])
  );
