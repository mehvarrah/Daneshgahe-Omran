/**
 * Central Integration Architecture & 17-Column Tracking Matrix
 * Source Textbook: Anil K. Chopra, "Dynamics of Structures: Theory and Applications
 * to Earthquake Engineering", Fourth Edition (Prentice Hall, 2012; ISBN-13: 978-0-13-285803-8).
 *
 * Architectural Principle:
 * - Single canonical home inside existing Faculty 7 (`fac07` / CE-700: Earthquake Engineering & Structural Dynamics).
 * - Department: Structural Dynamics («گروه دینامیک سازه»).
 * - Main Course: «دینامیک سازه‌ها و کاربرد آن در مهندسی زلزله»
 *   (Structural Dynamics and Applications to Earthquake Engineering).
 * - Zero duplication across faculties: other faculties (`fac02`, `fac03`, `fac05`, `fac06`, `fac11`)
 *   connect via bidirectional cross-faculty links, never by copying lessons.
 * - 100% backward compatibility with existing `f7_*` and `f2_*` IDs and `localStorage` keys.
 */

export type ChopraPartId = 'part1_sdof' | 'part2_mdof' | 'part3_buildings' | 'appendices';

export type CompletionStageStatus =
  | 'not_started'
  | 'existing_partial'
  | 'in_progress'
  | 'completed';

export type ReviewStatus = 'pending' | 'in_review' | 'verified';

export interface CrossFacultyRef {
  facultyId: 'fac01' | 'fac02' | 'fac03' | 'fac05' | 'fac06' | 'fac07' | 'fac11';
  lessonId: string;
  relationFa: string;
  direction: 'prerequisite' | 'bidirectional' | 'application';
}

/**
 * 17-Column Central Tracking Matrix Row (Prompt Section 5)
 */
export interface ChopraTrackingEntry {
  /** 1. شناسه یکتای مبحث */
  topicId: string;
  /** 2. بخش و فصل کتاب */
  partId: ChopraPartId;
  partTitleFa: string;
  chapterNumber: number | 'AppA' | 'AppB' | 'AppC' | 'Index';
  chapterTitleFa: string;
  chapterTitleEn: string;
  /** 3. شماره و عنوان زیربخش */
  subsectionNumber: string;
  subsectionTitleEn: string;
  subsectionTitleFa: string;
  /** 4. صفحه یا بازه صفحات کتاب (چوپرا ویرایش ۴) */
  bookPages: string;
  /** 5. دانشکده مالک محتوا (مالکیت یکتا) */
  ownerFacultyId: 'fac07';
  /** 6. درس و مسیر آموزشی مقصد */
  targetLessonId: string;
  targetRoute: string;
  /** 7. درس‌ها یا دانشکده‌های مرتبط */
  relatedLinks: CrossFacultyRef[];
  /** 8. پیش‌نیازها */
  prerequisites: string[];
  /** 9. محتوای موجود در پروژه */
  existingContentFa: string;
  /** 10. محتوای موردنیاز برای تکمیل */
  neededContentFa: string;
  /** 11. ابزار، شبیه‌ساز یا آزمایشگاه مرتبط */
  linkedToolsAndLabs: string[];
  /** 12. وضعیت تولید درس‌نامه */
  lessonStatus: CompletionStageStatus;
  /** 13. وضعیت مثال و تمرین */
  examplesExercisesStatus: CompletionStageStatus;
  /** 14. وضعیت نمودار و انیمیشن */
  diagramsAnimationsStatus: CompletionStageStatus;
  /** 15. وضعیت فلش‌کارت و فایل صوتی */
  flashcardsAudioStatus: CompletionStageStatus;
  /** 16. وضعیت آزمون */
  assessmentStatus: CompletionStageStatus;
  /** 17. وضعیت بازبینی علمی */
  scientificReviewStatus: ReviewStatus;
}

export interface ChopraChapterRegistryItem {
  lessonId: string;
  code: string;
  partId: ChopraPartId;
  chapterNumber: number | 'AppA' | 'AppB' | 'AppC';
  titleFa: string;
  titleEn: string;
  pages: string;
  chapterAppendix?: string;
  legacyFac07BridgeIds: string[];
  crossFacultyLinks: CrossFacultyRef[];
  recommendedLabIds: string[];
  targetPhase: 3 | 4 | 5 | 6;
}

export interface ExistingFac07Reconciliation {
  existingLessonId: string;
  code: string;
  existingAliases: string[];
  roleAfterIntegration: 'kept_applied_track' | 'upgraded_bridge_to_chopra';
  canonicalChopraTargets: string[];
  rationaleFa: string;
}

export interface BidirectionalFacultyLinkSpec {
  id: string;
  sourceFacultyId: 'fac07';
  sourceLessonIds: string[];
  targetFacultyId: 'fac01' | 'fac02' | 'fac03' | 'fac05' | 'fac06' | 'fac11';
  targetLessonId: string;
  targetLabId?: string;
  topicTitleFa: string;
  scientificRationaleFa: string;
  ownershipRuleFa: string;
}

// ============================================================================
// 1. COURSE IDENTITY & NAVIGATION ARCHITECTURE (INSIDE EXISTING fac07)
// ============================================================================

export const CHOPRA_COURSE_ARCHITECTURE = {
  universityNameFa: 'دانشکده عمران',
  ownerFacultyId: 'fac07' as const,
  ownerFacultyCode: 'CE-700',
  ownerFacultyTitleFa: 'مهندسی زلزله و دینامیک سازه',
  departmentFa: 'گروه آموزشی دینامیک سازه',
  departmentEn: 'Structural Dynamics Department',
  courseId: 'chopra_4e_structural_dynamics',
  courseTitleFa: 'دینامیک سازه‌ها و کاربرد آن در مهندسی زلزله',
  courseTitleEn: 'Structural Dynamics and Applications to Earthquake Engineering',
  primarySource: {
    author: 'Anil K. Chopra',
    title: 'Dynamics of Structures: Theory and Applications to Earthquake Engineering',
    edition: 'Fourth Edition',
    publisher: 'Prentice Hall / Pearson Education',
    year: 2012,
    isbn10: '0-13-285803-7',
    isbn13: '978-0-13-285803-8',
  },
  creator: {
    nameFa: 'مرتضی عبدی',
    email: 'morteza.abdi@gmail.com',
  },
  storageCompatibility: {
    completedLessonsKey: 'daneshkade_completed_lessons_v1',
    bookmarksKey: 'daneshkade_study_bookmarks_v1',
    notesKey: 'daneshkade_study_notes_v1',
    lastLessonKey: 'daneshkade_last_lesson_v1',
    flashcardProgressKey: 'daneshkade_chopra_flashcards_v1',
    noteFa: 'تمام کلیدهای موجود localStorage و شناسه‌های قبلی f7_* بدون تغییر حفظ می‌شوند.',
  },
  navigationRoutes: {
    facultyPortal: 'faculty:fac07',
    courseHubAnchor: 'faculty:fac07#chopra-course',
    lessonPattern: 'faculty:fac07/lesson/{lessonId}',
    sharedLabs: ['seismic_lab', 'dynamics_seismic_lab', 'fem_software_lab', 'stability_nonlinear_lab'],
  },
  parts: [
    {
      id: 'part1_sdof' as ChopraPartId,
      code: 'Part I',
      titleFa: 'بخش اول — سیستم‌های یک درجه آزادی (فصل‌های ۱ تا ۸)',
      titleEn: 'Part I — Single-Degree-of-Freedom Systems (Chapters 1–8)',
      pages: '1–344',
      chapterIds: ['f7_ch01', 'f7_ch02', 'f7_ch03', 'f7_ch04', 'f7_ch05', 'f7_ch06', 'f7_ch07', 'f7_ch08'],
    },
    {
      id: 'part2_mdof' as ChopraPartId,
      code: 'Part II',
      titleFa: 'بخش دوم — سیستم‌های چند درجه آزادی (فصل‌های ۹ تا ۱۸)',
      titleEn: 'Part II — Multi-Degree-of-Freedom Systems (Chapters 9–18)',
      pages: '345–754',
      chapterIds: [
        'f7_ch09', 'f7_ch10', 'f7_ch11', 'f7_ch12', 'f7_ch13',
        'f7_ch14', 'f7_ch15', 'f7_ch16', 'f7_ch17', 'f7_ch18',
      ],
    },
    {
      id: 'part3_buildings' as ChopraPartId,
      code: 'Part III',
      titleFa: 'بخش سوم — پاسخ زلزله، طراحی و ارزیابی ساختمان‌های چندطبقه (فصل‌های ۱۹ تا ۲۳)',
      titleEn: 'Part III — Earthquake Response, Design, and Evaluation of Multistory Buildings (Chapters 19–23)',
      pages: '755–881',
      chapterIds: ['f7_ch19', 'f7_ch20', 'f7_ch21', 'f7_ch22', 'f7_ch23'],
    },
    {
      id: 'appendices' as ChopraPartId,
      code: 'Appendices',
      titleFa: 'ضمائم کتاب (A حوزه فرکانس، B نمادگذاری، C پاسخ مسائل منتخب و نمایه)',
      titleEn: 'Book Appendices (A Frequency Domain, B Notation, C Answers & Index)',
      pages: '883–944',
      chapterIds: ['f7_app_a', 'f7_app_b', 'f7_app_c'],
    },
  ],
} as const;

// ============================================================================
// 2. CANONICAL 26-NODE COURSE REGISTRY (23 CHAPTERS + 3 BOOK APPENDICES)
// ============================================================================

export const CHOPRA_CHAPTER_REGISTRY: ChopraChapterRegistryItem[] = [
  {
    lessonId: 'f7_ch01',
    code: 'SD-101',
    partId: 'part1_sdof',
    chapterNumber: 1,
    titleFa: 'فصل ۱: معادلات حرکت، تعریف مسئله و روش‌های حل (به‌همراه ضمیمه ۱)',
    titleEn: 'Ch. 1: Equations of Motion, Problem Statement, and Solution Methods (+ Appendix 1)',
    pages: '3–38',
    chapterAppendix: 'Appendix 1: Stiffness Coefficients for a Flexural Element (pp. 33–34)',
    legacyFac07BridgeIds: ['f7_dynamics', 'f7_sdof'],
    crossFacultyLinks: [
      { facultyId: 'fac01', lessonId: 'f1_equilibrium', relationFa: 'پیش‌نیاز تعادل و نمودار جسم آزاد', direction: 'prerequisite' },
      { facultyId: 'fac02', lessonId: 'f2_structural_dynamics', relationFa: 'پیوند متقابل مدل‌سازی SDOF در تحلیل سازه', direction: 'bidirectional' },
      { facultyId: 'fac02', lessonId: 'f2_stiffness', relationFa: 'پیوند ضمیمه ۱ با ضرایب سختی المان خمشی', direction: 'bidirectional' },
    ],
    recommendedLabIds: ['seismic_lab:sdof_vibration', 'dynamics_seismic_lab:sdof_freq_damping'],
    targetPhase: 3,
  },
  {
    lessonId: 'f7_ch02',
    code: 'SD-102',
    partId: 'part1_sdof',
    chapterNumber: 2,
    titleFa: 'فصل ۲: ارتعاش آزاد سیستم‌های یک درجه آزادی (نامیرا، ویسکوز و کولمب)',
    titleEn: 'Ch. 2: Free Vibration (Undamped, Viscous, Energy & Coulomb Damping)',
    pages: '39–64',
    legacyFac07BridgeIds: ['f7_dynamics', 'f7_vibration'],
    crossFacultyLinks: [
      { facultyId: 'fac01', lessonId: 'f1_friction', relationFa: 'پیش‌نیاز اصطکاک خشک برای میرایی کولمب', direction: 'prerequisite' },
      { facultyId: 'fac02', lessonId: 'f2_structural_dynamics', relationFa: 'پیوند متقابل ارتعاش آزاد و فرکانس طبیعی', direction: 'bidirectional' },
    ],
    recommendedLabIds: ['dynamics_seismic_lab:sdof_freq_damping', 'seismic_lab:sdof_vibration'],
    targetPhase: 3,
  },
  {
    lessonId: 'f7_ch03',
    code: 'SD-103',
    partId: 'part1_sdof',
    chapterNumber: 3,
    titleFa: 'فصل ۳: پاسخ به تحریک هارمونیک و تناوبی (به‌همراه ضمیمه ۳)',
    titleEn: 'Ch. 3: Response to Harmonic and Periodic Excitations (+ Appendix 3)',
    pages: '65–123',
    chapterAppendix: 'Appendix 3: Four-Way Logarithmic Graph Paper (pp. 118–119)',
    legacyFac07BridgeIds: ['f7_dynamics'],
    crossFacultyLinks: [
      { facultyId: 'fac02', lessonId: 'f2_structural_dynamics', relationFa: 'پیوند تشدید، DAF و جداسازی ارتعاش', direction: 'bidirectional' },
    ],
    recommendedLabIds: ['dynamics_seismic_lab:sdof_freq_damping', 'seismic_lab:sdof_vibration'],
    targetPhase: 3,
  },
  {
    lessonId: 'f7_ch04',
    code: 'SD-104',
    partId: 'part1_sdof',
    chapterNumber: 4,
    titleFa: 'فصل ۴: پاسخ به تحریک دلخواه، پله‌ای و پالسی (انتگرال دوهامل و طیف شوک)',
    titleEn: 'Ch. 4: Response to Arbitrary, Step, and Pulse Excitations',
    pages: '125–163',
    legacyFac07BridgeIds: ['f7_dynamics'],
    crossFacultyLinks: [
      { facultyId: 'fac02', lessonId: 'f2_structural_dynamics', relationFa: 'پیوند انتگرال دوهامل و پاسخ ضربه واحد', direction: 'bidirectional' },
    ],
    recommendedLabIds: ['dynamics_seismic_lab:sdof_freq_damping', 'dynamics_seismic_lab:spectrum_newmark'],
    targetPhase: 3,
  },
  {
    lessonId: 'f7_ch05',
    code: 'SD-105',
    partId: 'part1_sdof',
    chapterNumber: 5,
    titleFa: 'فصل ۵: ارزیابی عددی پاسخ دینامیکی SDOF (تفاضل مرکزی، نیومارک و غیرخطی)',
    titleEn: 'Ch. 5: Numerical Evaluation of Dynamic Response (SDOF Linear & Nonlinear)',
    pages: '165–196',
    legacyFac07BridgeIds: ['f7_modal_spec', 'f7_time_history'],
    crossFacultyLinks: [
      { facultyId: 'fac02', lessonId: 'f2_seismic_analysis', relationFa: 'پیوند روش نیومارک و تحلیل تاریخچه زمانی', direction: 'bidirectional' },
      { facultyId: 'fac02', lessonId: 'f2_software_workflows', relationFa: 'پیوند تنظیم گام زمانی در نرم‌افزارهای تحلیل', direction: 'bidirectional' },
    ],
    recommendedLabIds: ['dynamics_seismic_lab:spectrum_newmark'],
    targetPhase: 3,
  },
  {
    lessonId: 'f7_ch06',
    code: 'SD-106',
    partId: 'part1_sdof',
    chapterNumber: 6,
    titleFa: 'فصل ۶: پاسخ زلزله‌ای سیستم‌های خطی و طیف پاسخ/طرح (به‌همراه ضمیمه ۶ السنترو)',
    titleEn: 'Ch. 6: Earthquake Response of Linear Systems (+ Appendix 6 El Centro 1940)',
    pages: '197–256',
    chapterAppendix: 'Appendix 6: El Centro, 1940 Ground Motion (pp. 246–251)',
    legacyFac07BridgeIds: ['f7_spectrum'],
    crossFacultyLinks: [
      { facultyId: 'fac07', lessonId: 'f7_seismology', relationFa: 'پیش‌نیاز زلزله‌شناسی و امواج لرزه‌ای', direction: 'prerequisite' },
      { facultyId: 'fac02', lessonId: 'f2_seismic_analysis', relationFa: 'پیوند متقابل طیف پاسخ و طیف طرح الاستیک', direction: 'bidirectional' },
      { facultyId: 'fac03', lessonId: 'f3_seismic_liquefaction', relationFa: 'پیوند اثر ساختگاه و حرکت خاک بر طیف پاسخ', direction: 'bidirectional' },
    ],
    recommendedLabIds: ['dynamics_seismic_lab:spectrum_newmark', 'seismic_lab:equiv_static'],
    targetPhase: 3,
  },
  {
    lessonId: 'f7_ch07',
    code: 'SD-107',
    partId: 'part1_sdof',
    chapterNumber: 7,
    titleFa: 'فصل ۷: پاسخ زلزله‌ای سیستم‌های غیرخطی، شکل‌پذیری و طیف طرح غیرالاستیک',
    titleEn: 'Ch. 7: Earthquake Response of Inelastic Systems',
    pages: '257–305',
    legacyFac07BridgeIds: ['f7_ductility', 'f7_nonlinear'],
    crossFacultyLinks: [
      { facultyId: 'fac02', lessonId: 'f2_nonlinear_analysis', relationFa: 'پیوند رفتار هیسترزیس و تحلیل غیرخطی', direction: 'bidirectional' },
      { facultyId: 'fac05', lessonId: 'f5_seismic_smf', relationFa: 'کاربرد شکل‌پذیری و استهلاک انرژی در قاب بتنی', direction: 'application' },
      { facultyId: 'fac06', lessonId: 'f6_frames', relationFa: 'کاربرد رفتار چرخه‌ای و میراگر در قاب فولادی', direction: 'application' },
    ],
    recommendedLabIds: ['seismic_lab:ductility_torsion', 'stability_nonlinear_lab:nonlinear_pushover'],
    targetPhase: 3,
  },
  {
    lessonId: 'f7_ch08',
    code: 'SD-108',
    partId: 'part1_sdof',
    chapterNumber: 8,
    titleFa: 'فصل ۸: سیستم‌های تعمیم‌یافته یک درجه آزادی و روش ریلی (به‌همراه ضمیمه ۸)',
    titleEn: 'Ch. 8: Generalized Single-Degree-of-Freedom Systems (+ Appendix 8)',
    pages: '307–344',
    chapterAppendix: 'Appendix 8: Inertia Forces for Rigid Bodies (pp. 338–339)',
    legacyFac07BridgeIds: ['f7_dynamics'],
    crossFacultyLinks: [
      { facultyId: 'fac02', lessonId: 'f2_energy_methods', relationFa: 'پیش‌نیاز کار مجازی و انرژی کرنشی در روش ریلی', direction: 'prerequisite' },
      { facultyId: 'fac11', lessonId: 'f11_tall', relationFa: 'کاربرد برآورد دوره تناوب دودکش‌ها، برج‌ها و دکل‌ها', direction: 'application' },
    ],
    recommendedLabIds: ['seismic_lab:sdof_vibration'],
    targetPhase: 3,
  },
  {
    lessonId: 'f7_ch09',
    code: 'SD-209',
    partId: 'part2_mdof',
    chapterNumber: 9,
    titleFa: 'فصل ۹: معادلات حرکت MDOF، تراکم استاتیکی، پلان نامتقارن و تحریک چندتکیه‌گاهی',
    titleEn: 'Ch. 9: MDOF Equations of Motion, Problem Statement, and Solution Methods',
    pages: '347–402',
    legacyFac07BridgeIds: ['f7_mdof', 'f7_irregularity', 'f7_torsion'],
    crossFacultyLinks: [
      { facultyId: 'fac02', lessonId: 'f2_matrix', relationFa: 'پیوند تشکیل ماتریس سختی و تراکم استاتیکی', direction: 'bidirectional' },
      { facultyId: 'fac02', lessonId: 'f2_3d_structures', relationFa: 'پیوند درجات آزادی سه‌بعدی و پیچش دیافراگم صلب', direction: 'bidirectional' },
      { facultyId: 'fac11', lessonId: 'f11_bridges', relationFa: 'کاربرد بخش 9.7 در تحریک چندتکیه‌گاهی پل‌های طویل', direction: 'application' },
    ],
    recommendedLabIds: ['dynamics_seismic_lab:mdof_modal_rayleigh', 'seismic_lab:ductility_torsion'],
    targetPhase: 4,
  },
  {
    lessonId: 'f7_ch10',
    code: 'SD-210',
    partId: 'part2_mdof',
    chapterNumber: 10,
    titleFa: 'فصل ۱۰: ارتعاش آزاد سیستم‌های چند درجه آزادی و محاسبه مقادیر ویژه',
    titleEn: 'Ch. 10: Free Vibration of MDOF Systems & Eigenvalue Computation',
    pages: '403–445',
    legacyFac07BridgeIds: ['f7_mdof'],
    crossFacultyLinks: [
      { facultyId: 'fac02', lessonId: 'f2_structural_dynamics', relationFa: 'پیوند متقابل فرکانس‌های طبیعی، تعامد و شکل مودها', direction: 'bidirectional' },
    ],
    recommendedLabIds: ['dynamics_seismic_lab:mdof_modal_rayleigh', 'seismic_lab:mdof_modal'],
    targetPhase: 4,
  },
  {
    lessonId: 'f7_ch11',
    code: 'SD-211',
    partId: 'part2_mdof',
    chapterNumber: 11,
    titleFa: 'فصل ۱۱: میرایی در سازه‌ها (داده‌های آزمایشگاهی، میرایی کلاسیک ریلی/کاگی و غیرکلاسیک)',
    titleEn: 'Ch. 11: Damping in Structures',
    pages: '447–466',
    legacyFac07BridgeIds: ['f7_mdof'],
    crossFacultyLinks: [
      { facultyId: 'fac02', lessonId: 'f2_structural_dynamics', relationFa: 'تکمیل و هم‌ترازی میرایی ریلی موجود در تحلیل سازه', direction: 'bidirectional' },
      { facultyId: 'fac06', lessonId: 'f6_frames', relationFa: 'نسبت‌های میرایی سازه‌های فولادی جوش/پیچی', direction: 'application' },
    ],
    recommendedLabIds: ['dynamics_seismic_lab:mdof_modal_rayleigh'],
    targetPhase: 4,
  },
  {
    lessonId: 'f7_ch12',
    code: 'SD-212',
    partId: 'part2_mdof',
    chapterNumber: 12,
    titleFa: 'فصل ۱۲: تحلیل دینامیکی و پاسخ سیستم‌های خطی (TMD، تحلیل مودال، مشارکت و شتاب مود)',
    titleEn: 'Ch. 12: Dynamic Analysis and Response of Linear Systems',
    pages: '467–512',
    legacyFac07BridgeIds: ['f7_mdof'],
    crossFacultyLinks: [
      { facultyId: 'fac02', lessonId: 'f2_structural_dynamics', relationFa: 'پیوند تحلیل مودال و تصحیح استاتیکی', direction: 'bidirectional' },
      { facultyId: 'fac11', lessonId: 'f11_offshore', relationFa: 'کاربرد روش شتاب مود 12.14 در سکوهای دریایی', direction: 'application' },
      { facultyId: 'fac11', lessonId: 'f11_tall', relationFa: 'کاربرد میراگر جرمی تنظیم‌شده TMD در برج‌ها', direction: 'application' },
    ],
    recommendedLabIds: ['dynamics_seismic_lab:mdof_modal_rayleigh'],
    targetPhase: 4,
  },
  {
    lessonId: 'f7_ch13',
    code: 'SD-213',
    partId: 'part2_mdof',
    chapterNumber: 13,
    titleFa: 'فصل ۱۳: تحلیل زلزله‌ای سیستم‌های خطی (تاریخچه پاسخ، طیف پاسخ، SRSS/CQC و چندمؤلفه‌ای)',
    titleEn: 'Ch. 13: Earthquake Analysis of Linear Systems',
    pages: '513–615',
    legacyFac07BridgeIds: ['f7_modal_spec', 'f7_time_history', 'f7_irregularity'],
    crossFacultyLinks: [
      { facultyId: 'fac02', lessonId: 'f2_seismic_analysis', relationFa: 'پیوند متقابل تحلیل طیفی مودال، SRSS/CQC و پیچش', direction: 'bidirectional' },
      { facultyId: 'fac11', lessonId: 'f11_bridges', relationFa: 'تحلیل زلزله پل‌های چندتکیه‌گاهی (13.5)', direction: 'application' },
    ],
    recommendedLabIds: ['dynamics_seismic_lab:mdof_modal_rayleigh', 'seismic_lab:mdof_modal'],
    targetPhase: 4,
  },
  {
    lessonId: 'f7_ch14',
    code: 'SD-214',
    partId: 'part2_mdof',
    chapterNumber: 14,
    titleFa: 'فصل ۱۴: تحلیل سیستم‌های خطی با میرایی غیرکلاسیک (به‌همراه ضمیمه ۱۴)',
    titleEn: 'Ch. 14: Analysis of Nonclassically Damped Linear Systems (+ Appendix 14)',
    pages: '617–655',
    chapterAppendix: 'Appendix 14: Derivations A14.1–A14.7 (pp. 648–654)',
    legacyFac07BridgeIds: ['f7_isolators', 'f7_dampers'],
    crossFacultyLinks: [
      { facultyId: 'fac03', lessonId: 'f3_seismic_liquefaction', relationFa: 'پیوند میرایی غیرکلاسیک در اندرکنش خاک و سازه (SSI)', direction: 'bidirectional' },
      { facultyId: 'fac06', lessonId: 'f6_frames', relationFa: 'سازه‌های مجهز به میراگرهای تکمیلی ویسکوز', direction: 'application' },
    ],
    recommendedLabIds: ['seismic_lab:base_isolation_damping'],
    targetPhase: 4,
  },
  {
    lessonId: 'f7_ch15',
    code: 'SD-215',
    partId: 'part2_mdof',
    chapterNumber: 15,
    titleFa: 'فصل ۱۵: کاهش درجات آزادی (قیود سینماتیکی، ریلی–ریتز و بردارهای ریتز)',
    titleEn: 'Ch. 15: Reduction of Degrees of Freedom',
    pages: '657–672',
    legacyFac07BridgeIds: ['f7_mdof'],
    crossFacultyLinks: [
      { facultyId: 'fac02', lessonId: 'f2_matrix', relationFa: 'پیوند کاهش ابعاد ماتریسی و قیود دیافراگم', direction: 'bidirectional' },
      { facultyId: 'fac02', lessonId: 'f2_software_workflows', relationFa: 'انتخاب Ritz در برابر Eigen در ETABS/SAP2000', direction: 'bidirectional' },
    ],
    recommendedLabIds: ['dynamics_seismic_lab:mdof_modal_rayleigh'],
    targetPhase: 4,
  },
  {
    lessonId: 'f7_ch16',
    code: 'SD-216',
    partId: 'part2_mdof',
    chapterNumber: 16,
    titleFa: 'فصل ۱۶: ارزیابی عددی پاسخ دینامیکی MDOF (میرایی غیرکلاسیک و سیستم‌های غیرخطی)',
    titleEn: 'Ch. 16: Numerical Evaluation of Dynamic Response (MDOF)',
    pages: '673–696',
    legacyFac07BridgeIds: ['f7_modal_spec', 'f7_time_history'],
    crossFacultyLinks: [
      { facultyId: 'fac02', lessonId: 'f2_nonlinear_analysis', relationFa: 'پیوند نیوتن–رافسون، پوش‌آور و تاریخچه زمانی غیرخطی', direction: 'bidirectional' },
      { facultyId: 'fac02', lessonId: 'f2_software_workflows', relationFa: 'ممیزی همگرایی عددی در OpenSees و نرم‌افزارها', direction: 'bidirectional' },
    ],
    recommendedLabIds: ['dynamics_seismic_lab:spectrum_newmark', 'stability_nonlinear_lab:nonlinear_pushover'],
    targetPhase: 4,
  },
  {
    lessonId: 'f7_ch17',
    code: 'SD-217',
    partId: 'part2_mdof',
    chapterNumber: 17,
    titleFa: 'فصل ۱۷: سیستم‌های با جرم و الاستیسیته توزیع‌شده (تیرها و ستون‌های پیوسته)',
    titleEn: 'Ch. 17: Systems with Distributed Mass and Elasticity',
    pages: '697–728',
    legacyFac07BridgeIds: [],
    crossFacultyLinks: [
      { facultyId: 'fac02', lessonId: 'f2_fem_basics', relationFa: 'پیوند با بخش موجود FEM و گسسته‌سازی محیط پیوسته', direction: 'bidirectional' },
      { facultyId: 'fac11', lessonId: 'f11_tall', relationFa: 'کاربرد مدل طره‌ای پیوسته برای دودکش‌ها و برج‌ها', direction: 'application' },
    ],
    recommendedLabIds: ['fem_software_lab:fem_beam_convergence'],
    targetPhase: 4,
  },
  {
    lessonId: 'f7_ch18',
    code: 'SD-218',
    partId: 'part2_mdof',
    chapterNumber: 18,
    titleFa: 'فصل ۱۸: مقدمه روش اجزای محدود در دینامیک سازه (ماتریس جرم سازگار و همگرایی)',
    titleEn: 'Ch. 18: Introduction to the Finite Element Method in Structural Dynamics',
    pages: '729–754',
    legacyFac07BridgeIds: [],
    crossFacultyLinks: [
      { facultyId: 'fac02', lessonId: 'f2_fem_basics', relationFa: 'پیوند دوطرفه به مالک مبانی استاتیکی FEM در تحلیل سازه', direction: 'bidirectional' },
      { facultyId: 'fac02', lessonId: 'f2_software_workflows', relationFa: 'مقایسه جرم سازگار و متمرکز در نرم‌افزارهای FEM', direction: 'bidirectional' },
    ],
    recommendedLabIds: ['fem_software_lab:fem_bar_shapes', 'fem_software_lab:fem_beam_convergence'],
    targetPhase: 4,
  },
  {
    lessonId: 'f7_ch19',
    code: 'SD-319',
    partId: 'part3_buildings',
    chapterNumber: 19,
    titleFa: 'فصل ۱۹: پاسخ زلزله‌ای ساختمان‌های الاستیک خطی (اثر T₁، نسبت ρ و مودهای بالاتر)',
    titleEn: 'Ch. 19: Earthquake Response of Linearly Elastic Buildings',
    pages: '757–773',
    legacyFac07BridgeIds: ['f7_modal_spec'],
    crossFacultyLinks: [
      { facultyId: 'fac02', lessonId: 'f2_seismic_analysis', relationFa: 'پیوند رفتار قاب‌های برشی در برابر قاب‌های خمشی', direction: 'bidirectional' },
      { facultyId: 'fac11', lessonId: 'f11_tall', relationFa: 'تأثیر مودهای بالاتر در برش و لنگر ساختمان‌های بلند', direction: 'application' },
    ],
    recommendedLabIds: ['dynamics_seismic_lab:mdof_modal_rayleigh'],
    targetPhase: 5,
  },
  {
    lessonId: 'f7_ch20',
    code: 'SD-320',
    partId: 'part3_buildings',
    chapterNumber: 20,
    titleFa: 'فصل ۲۰: تحلیل و پاسخ زلزله‌ای ساختمان‌های غیرالاستیک (NRHA، UMRHA و پوش‌آور مودال MPA)',
    titleEn: 'Ch. 20: Earthquake Analysis and Response of Inelastic Buildings',
    pages: '775–808',
    legacyFac07BridgeIds: ['f7_ductility', 'f7_nonlinear'],
    crossFacultyLinks: [
      { facultyId: 'fac02', lessonId: 'f2_nonlinear_analysis', relationFa: 'پیوند تحلیل پوش‌آور و مفاصل پلاستیک', direction: 'bidirectional' },
      { facultyId: 'fac05', lessonId: 'f5_nonlinear_fem_software', relationFa: 'تحلیل غیرخطی و پوش‌آور سازه‌های بتن‌آرمه', direction: 'application' },
      { facultyId: 'fac06', lessonId: 'f6_stability', relationFa: 'اثر P-Delta و کمانش غیرالاستیک در قاب‌های فولادی', direction: 'application' },
    ],
    recommendedLabIds: ['stability_nonlinear_lab:nonlinear_pushover', 'seismic_lab:ductility_torsion'],
    targetPhase: 5,
  },
  {
    lessonId: 'f7_ch21',
    code: 'SD-321',
    partId: 'part3_buildings',
    chapterNumber: 21,
    titleFa: 'فصل ۲۱: دینامیک زلزله‌ای ساختمان‌های جداسازی‌شده از پایه',
    titleEn: 'Ch. 21: Earthquake Dynamics of Base-Isolated Buildings',
    pages: '809–833',
    legacyFac07BridgeIds: ['f7_isolators', 'f7_dampers'],
    crossFacultyLinks: [
      { facultyId: 'fac06', lessonId: 'f6_frames', relationFa: 'اتصال سیستم جداساز به روسازه فولادی', direction: 'application' },
      { facultyId: 'fac11', lessonId: 'f11_bridge_design', relationFa: 'کاربرد جداسازی لرزه‌ای در پل‌ها و سازه‌های خاص', direction: 'application' },
    ],
    recommendedLabIds: ['seismic_lab:base_isolation_damping'],
    targetPhase: 5,
  },
  {
    lessonId: 'f7_ch22',
    code: 'SD-322',
    partId: 'part3_buildings',
    chapterNumber: 22,
    titleFa: 'فصل ۲۲: دینامیک سازه در آیین‌نامه‌های ساختمانی (IBC، NBCC، مکزیک و یوروکد ۸)',
    titleEn: 'Ch. 22: Structural Dynamics in Building Codes',
    pages: '835–861',
    legacyFac07BridgeIds: ['f7_equiv_static'],
    crossFacultyLinks: [
      { facultyId: 'fac07', lessonId: 'f7_seismic_design', relationFa: 'پیوند مستقیم با طراحی لرزه‌ای بر مبنای ظرفیت', direction: 'bidirectional' },
      { facultyId: 'fac05', lessonId: 'f5_seismic_smf', relationFa: 'تفسیر ضرایب رفتار و برش پایه در سازه‌های بتنی', direction: 'application' },
      { facultyId: 'fac06', lessonId: 'f6_frames', relationFa: 'تفسیر آیین‌نامه‌ای قاب‌های لرزه‌ای فولادی', direction: 'application' },
    ],
    recommendedLabIds: ['seismic_lab:equiv_static'],
    targetPhase: 5,
  },
  {
    lessonId: 'f7_ch23',
    code: 'SD-323',
    partId: 'part3_buildings',
    chapterNumber: 23,
    titleFa: 'فصل ۲۳: دینامیک سازه در دستورالعمل‌های ارزیابی ساختمان (ATC-40، FEMA 356 و ASCE 41-06)',
    titleEn: 'Ch. 23: Structural Dynamics in Building Evaluation Guidelines',
    pages: '863–881',
    legacyFac07BridgeIds: ['f7_retrofit', 'f7_vulnerability'],
    crossFacultyLinks: [
      { facultyId: 'fac07', lessonId: 'f7_retrofit', relationFa: 'پیوند مستقیم با بهسازی و آسیب‌پذیری لرزه‌ای', direction: 'bidirectional' },
      { facultyId: 'fac05', lessonId: 'f5_assessment_retrofit_capstone', relationFa: 'ارزیابی عملکردی و بهسازی سازه‌های بتنی موجود', direction: 'application' },
    ],
    recommendedLabIds: ['seismic_lab:ductility_torsion', 'stability_nonlinear_lab:nonlinear_pushover'],
    targetPhase: 5,
  },
  {
    lessonId: 'f7_app_a',
    code: 'SD-A',
    partId: 'appendices',
    chapterNumber: 'AppA',
    titleFa: 'ضمیمه A: روش تحلیل پاسخ در حوزه فرکانس (FRF، تبدیل فوریه و DFT/FFT)',
    titleEn: 'Appendix A: Frequency-Domain Method of Response Analysis',
    pages: '883–904',
    legacyFac07BridgeIds: [],
    crossFacultyLinks: [
      { facultyId: 'fac02', lessonId: 'f2_structural_dynamics', relationFa: 'تحلیل فرکانسی تکمیلی برای تحریک‌های تناوبی و دلخواه', direction: 'bidirectional' },
    ],
    recommendedLabIds: ['dynamics_seismic_lab:sdof_freq_damping'],
    targetPhase: 6,
  },
  {
    lessonId: 'f7_app_b',
    code: 'SD-B',
    partId: 'appendices',
    chapterNumber: 'AppB',
    titleFa: 'ضمیمه B: راهنمای جامع نمادگذاری و واحدها در کل کتاب چوپرا',
    titleEn: 'Appendix B: Comprehensive Notation Guide',
    pages: '905–916',
    legacyFac07BridgeIds: [],
    crossFacultyLinks: [],
    recommendedLabIds: [],
    targetPhase: 6,
  },
  {
    lessonId: 'f7_app_c',
    code: 'SD-C',
    partId: 'appendices',
    chapterNumber: 'AppC',
    titleFa: 'ضمیمه C و نمایه: راهنمای پاسخ مسائل منتخب (فصل‌های ۱ تا ۱۸) و واژه‌نامه موضوعی',
    titleEn: 'Appendix C & Index: Answers to Selected Problems & Subject Index',
    pages: '917–944',
    legacyFac07BridgeIds: [],
    crossFacultyLinks: [],
    recommendedLabIds: [],
    targetPhase: 6,
  },
];

// ============================================================================
// 3. RECONCILIATION OF ALL 11 EXISTING fac07 LESSONS (ZERO PROGRESS LOSS)
// ============================================================================

export const FAC07_EXISTING_LESSON_RECONCILIATION: ExistingFac07Reconciliation[] = [
  {
    existingLessonId: 'f7_seismology',
    code: 'CE-701',
    existingAliases: ['f7_faults', 'f7_waves'],
    roleAfterIntegration: 'kept_applied_track',
    canonicalChopraTargets: ['f7_ch06'],
    rationaleFa: 'مبحث زلزله‌شناسی مهندسی و گسل‌ها پیش‌نیاز مستقیم فصل ۶ چوپرا است و در مسیر مهندسی زلزله کاربردی fac07 حفظ می‌شود.',
  },
  {
    existingLessonId: 'f7_dynamics',
    code: 'CE-702',
    existingAliases: ['f7_vibration', 'f7_sdof'],
    roleAfterIntegration: 'upgraded_bridge_to_chopra',
    canonicalChopraTargets: ['f7_ch01', 'f7_ch02', 'f7_ch03', 'f7_ch04', 'f7_ch08'],
    rationaleFa: 'شناسه قبلی برای حفظ پیشرفت دانشجو باقی می‌ماند و به‌عنوان مرور فشرده و پل مستقیم به فصل‌های ۱ تا ۴ و ۸ چوپرا عمل می‌کند.',
  },
  {
    existingLessonId: 'f7_mdof',
    code: 'CE-703',
    existingAliases: [],
    roleAfterIntegration: 'upgraded_bridge_to_chopra',
    canonicalChopraTargets: ['f7_ch09', 'f7_ch10', 'f7_ch11', 'f7_ch12', 'f7_ch15'],
    rationaleFa: 'حفظ شناسه قبلی و ارجاع مستقیم به فصل‌های مرجع MDOF (فصل‌های ۹ تا ۱۲ و ۱۵ چوپرا) بدون تکرار درس‌نامه.',
  },
  {
    existingLessonId: 'f7_spectrum',
    code: 'CE-704',
    existingAliases: [],
    roleAfterIntegration: 'upgraded_bridge_to_chopra',
    canonicalChopraTargets: ['f7_ch06', 'f7_ch07'],
    rationaleFa: 'حفظ شناسه قبلی و هم‌ترازی مستقیم با فصل ۶ (طیف الاستیک) و فصل ۷ (طیف غیرالاستیک) چوپرا.',
  },
  {
    existingLessonId: 'f7_equiv_static',
    code: 'CE-705',
    existingAliases: [],
    roleAfterIntegration: 'upgraded_bridge_to_chopra',
    canonicalChopraTargets: ['f7_ch22'],
    rationaleFa: 'حفظ شناسه قبلی و هم‌ترازی مستقیم با فصل ۲۲ (دینامیک سازه در آیین‌نامه‌های ساختمانی).',
  },
  {
    existingLessonId: 'f7_modal_spec',
    code: 'CE-706',
    existingAliases: ['f7_time_history'],
    roleAfterIntegration: 'upgraded_bridge_to_chopra',
    canonicalChopraTargets: ['f7_ch05', 'f7_ch13', 'f7_ch16', 'f7_ch19'],
    rationaleFa: 'حفظ شناسه‌های قبلی و اتصال مستقیم به فصل ۱۳ (تحلیل طیفی و تاریخچه پاسخ خطی)، فصل ۵ و ۱۶ (عددی) و فصل ۱۹.',
  },
  {
    existingLessonId: 'f7_ductility',
    code: 'CE-707',
    existingAliases: ['f7_nonlinear'],
    roleAfterIntegration: 'upgraded_bridge_to_chopra',
    canonicalChopraTargets: ['f7_ch07', 'f7_ch20'],
    rationaleFa: 'حفظ شناسه‌های قبلی و هم‌ترازی با فصل ۷ (غیرخطی SDOF) و فصل ۲۰ (ساختمان‌های غیرالاستیک و MPA).',
  },
  {
    existingLessonId: 'f7_irregularity',
    code: 'CE-708',
    existingAliases: ['f7_torsion'],
    roleAfterIntegration: 'upgraded_bridge_to_chopra',
    canonicalChopraTargets: ['f7_ch09', 'f7_ch13'],
    rationaleFa: 'حفظ شناسه‌های قبلی و اتصال به بخش‌های 9.5–9.6 و 13.3–13.4 و 13.9 چوپرا (پلان نامتقارن و پیچش).',
  },
  {
    existingLessonId: 'f7_isolators',
    code: 'CE-709',
    existingAliases: ['f7_dampers'],
    roleAfterIntegration: 'upgraded_bridge_to_chopra',
    canonicalChopraTargets: ['f7_ch07', 'f7_ch12', 'f7_ch14', 'f7_ch21'],
    rationaleFa: 'حفظ شناسه‌های قبلی و اتصال به فصل ۲۱ (جداسازی پایه)، فصل ۱۴ (میرایی غیرکلاسیک)، بخش 7.10 (میراگرها) و 12.2 (TMD).',
  },
  {
    existingLessonId: 'f7_retrofit',
    code: 'CE-710',
    existingAliases: ['f7_vulnerability'],
    roleAfterIntegration: 'kept_applied_track',
    canonicalChopraTargets: ['f7_ch23'],
    rationaleFa: 'به‌عنوان درس کاربردی بهسازی لرزه‌ای در fac07 حفظ و به فصل ۲۳ چوپرا (دستورالعمل‌های ATC-40/FEMA 356/ASCE 41) لینک می‌شود.',
  },
  {
    existingLessonId: 'f7_seismic_design',
    code: 'CE-711',
    existingAliases: [],
    roleAfterIntegration: 'kept_applied_track',
    canonicalChopraTargets: ['f7_ch07', 'f7_ch20', 'f7_ch22'],
    rationaleFa: 'درس سنتز طراحی بر مبنای ظرفیت در fac07 حفظ و به فصل‌های ۷، ۲۰ و ۲۲ چوپرا و دانشکده‌های بتن/فولاد لینک می‌شود.',
  },
];

// ============================================================================
// 4. BIDIRECTIONAL CROSS-FACULTY LINKS REGISTRY (SINGLE OWNERSHIP RULE)
// ============================================================================

export const CHOPRA_CROSS_FACULTY_LINKS: BidirectionalFacultyLinkSpec[] = [
  {
    id: 'link_fac07_fac02_sdof_mdof',
    sourceFacultyId: 'fac07',
    sourceLessonIds: ['f7_ch01', 'f7_ch02', 'f7_ch03', 'f7_ch04', 'f7_ch10', 'f7_ch11', 'f7_ch12'],
    targetFacultyId: 'fac02',
    targetLessonId: 'f2_structural_dynamics',
    targetLabId: 'dynamics_seismic_lab',
    topicTitleFa: 'معادلات حرکت، ارتعاش آزاد، میرایی و تحلیل مودال',
    scientificRationaleFa: 'مبانی مدل‌سازی جرم، سختی، میرایی و تحلیل مودال پیوند تنگاتنگ با تحلیل سازه دارد و آزمایشگاه DynamicsSeismicLab به‌طور مشترک بین دو دانشکده استفاده می‌شود.',
    ownershipRuleFa: 'مالک محتوای کامل و ۲۳ فصلی: fac07؛ نقش fac02: دیدگاه تحلیل سازه و پیوند دوطرفه بدون کپی درس‌نامه.',
  },
  {
    id: 'link_fac07_fac02_seismic_newmark',
    sourceFacultyId: 'fac07',
    sourceLessonIds: ['f7_ch05', 'f7_ch06', 'f7_ch13', 'f7_ch16', 'f7_ch19', 'f7_ch22'],
    targetFacultyId: 'fac02',
    targetLessonId: 'f2_seismic_analysis',
    targetLabId: 'dynamics_seismic_lab',
    topicTitleFa: 'انتگرال‌گیری عددی نیومارک، طیف پاسخ و تحلیل طیفی مودال (SRSS/CQC)',
    scientificRationaleFa: 'مرز میان تحلیل دینامیکی سازه و برآورد تقاضاهای لرزه‌ای در مدل‌های تحلیلی.',
    ownershipRuleFa: 'مالک اصلی نظریه کامل چوپرا: fac07؛ پیوند رفت‌وبرگشت با f2_seismic_analysis در fac02.',
  },
  {
    id: 'link_fac07_fac02_matrix_dof',
    sourceFacultyId: 'fac07',
    sourceLessonIds: ['f7_ch01', 'f7_ch09', 'f7_ch15'],
    targetFacultyId: 'fac02',
    targetLessonId: 'f2_matrix',
    targetLabId: 'matrix_stiffness_lab',
    topicTitleFa: 'ماتریس سختی، تراکم استاتیکی و کاهش درجات آزادی',
    scientificRationaleFa: 'تشکیل ماتریس سختی کل، ضرایب خمشی ضمیمه ۱ و تراکم استاتیکی بخش 9.3 بر تحلیل ماتریسی سازه مبتنی است.',
    ownershipRuleFa: 'مالک روش سختی ماتریسی استاتیکی: fac02؛ مالک کاربرد دینامیکی و کاهش DOF: fac07.',
  },
  {
    id: 'link_fac07_fac02_fem_distributed',
    sourceFacultyId: 'fac07',
    sourceLessonIds: ['f7_ch17', 'f7_ch18'],
    targetFacultyId: 'fac02',
    targetLessonId: 'f2_fem_basics',
    targetLabId: 'fem_software_lab',
    topicTitleFa: 'سیستم‌های توزیع‌شده و مبانی روش اجزای محدود (FEM) در دینامیک',
    scientificRationaleFa: 'بخش موجود FEM دانشگاه در fac02 (f2_fem_basics و FemSoftwareLab) قرار دارد؛ فصل ۱۷ و ۱۸ چوپرا ماتریس جرم سازگار و تحلیل دینامیکی پیوسته را به آن پیوند می‌دهند.',
    ownershipRuleFa: 'مالک مبانی عمومی/استاتیکی FEM: fac02؛ مالک دینامیک پیوسته و جرم سازگار چوپرا: fac07.',
  },
  {
    id: 'link_fac07_fac02_nonlinear_pushover',
    sourceFacultyId: 'fac07',
    sourceLessonIds: ['f7_ch07', 'f7_ch16', 'f7_ch20', 'f7_ch23'],
    targetFacultyId: 'fac02',
    targetLessonId: 'f2_nonlinear_analysis',
    targetLabId: 'stability_nonlinear_lab',
    topicTitleFa: 'تحلیل غیرخطی، اثر P-Delta، پوش‌آور و پوش‌آور مودال (MPA)',
    scientificRationaleFa: 'هم‌پیوندی مدل‌سازی غیرخطی در تحلیل سازه با تقاضای لرزه‌ای غیرالاستیک در دینامیک سازه.',
    ownershipRuleFa: 'مالک مبانی عمومی تحلیل غیرخطی: fac02؛ مالک دینامیک غیرخطی زلزله و MPA چوپرا: fac07.',
  },
  {
    id: 'link_fac07_fac03_ssi_site',
    sourceFacultyId: 'fac07',
    sourceLessonIds: ['f7_ch06', 'f7_ch14'],
    targetFacultyId: 'fac03',
    targetLessonId: 'f3_seismic_liquefaction',
    topicTitleFa: 'پاسخ لرزه‌ای ساختگاه و میرایی غیرکلاسیک در اندرکنش خاک و سازه (SSI)',
    scientificRationaleFa: 'اثر نوع خاک بر طیف پاسخ فصل ۶ و بروز میرایی غیرکلاسیک در سیستم خاک–سازه در فصل ۱۴.',
    ownershipRuleFa: 'مالک ژئوتکنیک لرزه‌ای: fac03؛ مالک مدل دینامیکی سازه و میرایی غیرکلاسیک: fac07.',
  },
  {
    id: 'link_fac07_fac05_rc_seismic',
    sourceFacultyId: 'fac07',
    sourceLessonIds: ['f7_ch07', 'f7_ch20', 'f7_ch22', 'f7_ch23'],
    targetFacultyId: 'fac05',
    targetLessonId: 'f5_seismic_smf',
    topicTitleFa: 'رفتار غیرخطی، شکل‌پذیری و ارزیابی لرزه‌ای سازه‌های بتن‌آرمه',
    scientificRationaleFa: 'اتصال مدل‌های کاهش سختی هیسترزیس و تقاضای دریفت به طراحی و بهسازی قاب‌ها و دیوارهای بتنی.',
    ownershipRuleFa: 'مالک طراحی اعضای بتن‌آرمه: fac05؛ مالک نظریه دینامیک غیرخطی و ارزیابی عملکردی: fac07.',
  },
  {
    id: 'link_fac07_fac06_steel_seismic',
    sourceFacultyId: 'fac07',
    sourceLessonIds: ['f7_ch07', 'f7_ch11', 'f7_ch20', 'f7_ch21', 'f7_ch22'],
    targetFacultyId: 'fac06',
    targetLessonId: 'f6_frames',
    topicTitleFa: 'رفتار هیسترزیس، میراگرها و طراحی لرزه‌ای قاب‌های فولادی',
    scientificRationaleFa: 'ارتباط میرایی سازه‌ای، میراگرهای تکمیلی و رفتار چرخه‌ای با سیستم‌های باربر جانبی فولادی.',
    ownershipRuleFa: 'مالک طراحی قاب‌ها و اتصالات فولادی: fac06؛ مالک تحلیل دینامیکی و پاسخ لرزه‌ای: fac07.',
  },
  {
    id: 'link_fac07_fac11_special_structures',
    sourceFacultyId: 'fac07',
    sourceLessonIds: ['f7_ch08', 'f7_ch09', 'f7_ch12', 'f7_ch13', 'f7_ch17', 'f7_ch19', 'f7_ch21'],
    targetFacultyId: 'fac11',
    targetLessonId: 'f11_bridges',
    topicTitleFa: 'دینامیک پل‌ها (تحریک چندتکیه‌گاهی)، ساختمان‌های بلند و سکوهای دریایی',
    scientificRationaleFa: 'کاربرد مستقیم بخش‌های 9.7، 12.14، 13.5، فصل ۱۷، ۱۹ و ۲۱ چوپرا در سازه‌های خاص.',
    ownershipRuleFa: 'مالک طراحی مهندسی سازه‌های خاص: fac11؛ مالک نظریه دینامیک سازه: fac07.',
  },
];

// ============================================================================
// 5. FULL 17-COLUMN TRACKING MATRIX (ALL 23 CHAPTERS + ALL SUBSECTIONS + APPENDICES)
// ============================================================================

interface CompactRowInput {
  id: string;
  part: ChopraPartId;
  ch: number | 'AppA' | 'AppB' | 'AppC' | 'Index';
  chFa: string;
  chEn: string;
  sub: string;
  subEn: string;
  subFa: string;
  pages: string;
  lessonId: string;
  links?: CrossFacultyRef[];
  prereqs: string[];
  existing: string;
  needed: string;
  labs: string[];
  stLesson?: CompletionStageStatus;
  stEx?: CompletionStageStatus;
  stDiag?: CompletionStageStatus;
}

const PART_LABELS: Record<ChopraPartId, string> = {
  part1_sdof: 'بخش اول — سیستم‌های یک درجه آزادی',
  part2_mdof: 'بخش دوم — سیستم‌های چند درجه آزادی',
  part3_buildings: 'بخش سوم — پاسخ زلزله، طراحی و ارزیابی ساختمان‌های چندطبقه',
  appendices: 'ضمائم و بخش پایانی کتاب',
};

function row(r: CompactRowInput): ChopraTrackingEntry {
  const completedPhaseLabel =
    r.part === 'part1_sdof'
      ? 'فاز ۳'
      : r.part === 'part2_mdof'
      ? 'فاز ۴'
      : r.part === 'part3_buildings'
      ? 'فاز ۵'
      : r.part === 'appendices'
      ? 'فاز ۶'
      : null;
  const isContentComplete = completedPhaseLabel !== null;
  return {
    topicId: r.id,
    partId: r.part,
    partTitleFa: PART_LABELS[r.part],
    chapterNumber: r.ch,
    chapterTitleFa: r.chFa,
    chapterTitleEn: r.chEn,
    subsectionNumber: r.sub,
    subsectionTitleEn: r.subEn,
    subsectionTitleFa: r.subFa,
    bookPages: r.pages,
    ownerFacultyId: 'fac07',
    targetLessonId: r.lessonId,
    targetRoute: `faculty:fac07/lesson/${r.lessonId}`,
    relatedLinks: r.links ?? [],
    prerequisites: r.prereqs,
    existingContentFa: isContentComplete
      ? `تکمیل‌شده در ${completedPhaseLabel} + استودیوی 3D/2D فاز ۷ + بسته یادگیری، فلش‌کارت و بانک آزمون فاز ۸ (${r.lessonId}) · ${r.existing}`
      : r.existing,
    neededContentFa: isContentComplete
      ? 'تکمیل‌شده و ممیزی علمی–فنی تأییدشده (فازهای ۰ تا ۹)'
      : r.needed,
    linkedToolsAndLabs: isContentComplete
      ? Array.from(
          new Set([
            ...r.labs,
            'chopra_multimedia_studio:3d_2d_charts',
            'chopra_study_pack:notes_flashcards_exam',
          ]),
        )
      : r.labs,
    lessonStatus: isContentComplete ? 'completed' : r.stLesson ?? 'not_started',
    examplesExercisesStatus: isContentComplete ? 'completed' : r.stEx ?? 'not_started',
    diagramsAnimationsStatus: isContentComplete ? 'completed' : r.stDiag ?? 'not_started',
    flashcardsAudioStatus: isContentComplete ? 'completed' : 'not_started',
    assessmentStatus: isContentComplete ? 'completed' : 'not_started',
    scientificReviewStatus: isContentComplete ? 'verified' : 'pending',
  };
}

const L_F2_DYN: CrossFacultyRef = { facultyId: 'fac02', lessonId: 'f2_structural_dynamics', relationFa: 'پیوند دینامیک در تحلیل سازه', direction: 'bidirectional' };
const L_F2_SEIS: CrossFacultyRef = { facultyId: 'fac02', lessonId: 'f2_seismic_analysis', relationFa: 'پیوند تحلیل لرزه‌ای در تحلیل سازه', direction: 'bidirectional' };
const L_F2_MAT: CrossFacultyRef = { facultyId: 'fac02', lessonId: 'f2_matrix', relationFa: 'پیوند تحلیل ماتریسی', direction: 'bidirectional' };
const L_F2_FEM: CrossFacultyRef = { facultyId: 'fac02', lessonId: 'f2_fem_basics', relationFa: 'پیوند بخش موجود FEM در تحلیل سازه', direction: 'bidirectional' };
const L_F2_NL: CrossFacultyRef = { facultyId: 'fac02', lessonId: 'f2_nonlinear_analysis', relationFa: 'پیوند تحلیل غیرخطی', direction: 'bidirectional' };
const L_F3_SSI: CrossFacultyRef = { facultyId: 'fac03', lessonId: 'f3_seismic_liquefaction', relationFa: 'پیوند خاک و اندرکنش SSI', direction: 'bidirectional' };
const L_F5_RC: CrossFacultyRef = { facultyId: 'fac05', lessonId: 'f5_seismic_smf', relationFa: 'کاربرد در سازه‌های بتنی', direction: 'application' };
const L_F6_ST: CrossFacultyRef = { facultyId: 'fac06', lessonId: 'f6_frames', relationFa: 'کاربرد در سازه‌های فولادی', direction: 'application' };
const L_F11_BR: CrossFacultyRef = { facultyId: 'fac11', lessonId: 'f11_bridges', relationFa: 'کاربرد در پل‌ها', direction: 'application' };
const L_F11_TL: CrossFacultyRef = { facultyId: 'fac11', lessonId: 'f11_tall', relationFa: 'کاربرد در ساختمان‌های بلند', direction: 'application' };

export const CHOPRA_TRACKING_MATRIX: ChopraTrackingEntry[] = [
  // ===================== PART I: CHAPTER 1 (pp. 3–38) =====================
  row({ id: 'ch01_s01', part: 'part1_sdof', ch: 1, chFa: 'معادلات حرکت، تعریف مسئله و روش‌های حل', chEn: 'Equations of Motion, Problem Statement, and Solution Methods', sub: '1.1', subEn: 'Simple Structures', subFa: 'سازه‌های ساده و مدل‌سازی اولیه', pages: '3–7', lessonId: 'f7_ch01', links: [L_F2_DYN], prereqs: ['استاتیک و مقاومت مصالح'], existing: 'مرور بسیار کوتاه در f7_dynamics', needed: 'درس‌نامه از صفر، مثال قاب یک‌طبقه و برج آب، نمودار، فلش‌کارت و صوت', labs: ['seismic_lab:sdof_vibration'], stLesson: 'existing_partial' }),
  row({ id: 'ch01_s02', part: 'part1_sdof', ch: 1, chFa: 'معادلات حرکت، تعریف مسئله و روش‌های حل', chEn: 'Equations of Motion, Problem Statement, and Solution Methods', sub: '1.2', subEn: 'Single-Degree-of-Freedom System', subFa: 'تعریف سیستم یک درجه آزادی (SDOF)', pages: '7–8', lessonId: 'f7_ch01', links: [L_F2_DYN], prereqs: ['1.1'], existing: 'اشاره پایه در f7_dynamics و f2_structural_dynamics', needed: 'تبیین مفهومی جرم متمرکز، سختی جانبی و میرایی، مثال روزمره', labs: ['dynamics_seismic_lab:sdof_freq_damping'], stLesson: 'existing_partial' }),
  row({ id: 'ch01_s03', part: 'part1_sdof', ch: 1, chFa: 'معادلات حرکت، تعریف مسئله و روش‌های حل', chEn: 'Equations of Motion, Problem Statement, and Solution Methods', sub: '1.3', subEn: 'Force–Displacement Relation', subFa: 'رابطه نیرو–تغییرمکان (خطی و غیرخطی)', pages: '8–12', lessonId: 'f7_ch01', links: [L_F2_DYN, L_F2_NL], prereqs: ['مقاومت مصالح، خمش تیر'], existing: 'فاقد پوشش اختصاصی', needed: 'استخراج سختی جانبی قاب، تفاوت رفتار الاستیک خطی و غیرالاستیک، مثال عددی', labs: ['seismic_lab:sdof_vibration'] }),
  row({ id: 'ch01_s04', part: 'part1_sdof', ch: 1, chFa: 'معادلات حرکت، تعریف مسئله و روش‌های حل', chEn: 'Equations of Motion, Problem Statement, and Solution Methods', sub: '1.4', subEn: 'Damping Force', subFa: 'نیروی میرایی و مفهوم میرایی ویسکوز معادل', pages: '12–14', lessonId: 'f7_ch01', links: [L_F2_DYN], prereqs: ['1.2'], existing: 'اشاره مقدماتی در f7_dynamics', needed: 'تفسیر فیزیکی استهلاک انرژی و مدل میراگر ویسکوز', labs: ['dynamics_seismic_lab:sdof_freq_damping'], stLesson: 'existing_partial' }),
  row({ id: 'ch01_s05', part: 'part1_sdof', ch: 1, chFa: 'معادلات حرکت، تعریف مسئله و روش‌های حل', chEn: 'Equations of Motion, Problem Statement, and Solution Methods', sub: '1.5', subEn: 'Equation of Motion: External Force', subFa: 'معادله حرکت تحت نیروی خارجی (نیوتن و دالامبر)', pages: '14–19', lessonId: 'f7_ch01', links: [L_F2_DYN], prereqs: ['قانون دوم نیوتن، FBD'], existing: 'معادله پایه در f7_dynamics و f2_structural_dynamics', needed: 'استخراج کامل از FBD، اثر گرانش و محورهای عمودی/افقی، مثال عددی', labs: ['dynamics_seismic_lab:sdof_freq_damping'], stLesson: 'existing_partial' }),
  row({ id: 'ch01_s06', part: 'part1_sdof', ch: 1, chFa: 'معادلات حرکت، تعریف مسئله و روش‌های حل', chEn: 'Equations of Motion, Problem Statement, and Solution Methods', sub: '1.6', subEn: 'Mass–Spring–Damper System', subFa: 'مدل سیستم جرم–فنر–میراگر و سختی معادل سری/موازی', pages: '19–23', lessonId: 'f7_ch01', links: [L_F2_DYN], prereqs: ['1.5'], existing: 'دیاگرام پایه در SeismicDiagram', needed: 'مثال‌های ترکیب فنرهای سری و موازی، انیمیشن تعاملی', labs: ['dynamics_seismic_lab:sdof_freq_damping'], stDiag: 'existing_partial' }),
  row({ id: 'ch01_s07', part: 'part1_sdof', ch: 1, chFa: 'معادلات حرکت، تعریف مسئله و روش‌های حل', chEn: 'Equations of Motion, Problem Statement, and Solution Methods', sub: '1.7', subEn: 'Equation of Motion: Earthquake Excitation', subFa: 'معادله حرکت تحت تحریک زلزله و نیروی لرزه‌ای مؤثر', pages: '23–26', lessonId: 'f7_ch01', links: [L_F2_SEIS], prereqs: ['1.5'], existing: 'فرمول پایه در f7_dynamics', needed: 'تمایز جابه‌جایی نسبی و کل، مفهوم نیروی زلزله مؤثر p_eff(t) = -m ü_g', labs: ['dynamics_seismic_lab:spectrum_newmark'], stLesson: 'existing_partial' }),
  row({ id: 'ch01_s08', part: 'part1_sdof', ch: 1, chFa: 'معادلات حرکت، تعریف مسئله و روش‌های حل', chEn: 'Equations of Motion, Problem Statement, and Solution Methods', sub: '1.8', subEn: 'Problem Statement and Element Forces', subFa: 'تعریف مسئله دینامیکی و محاسبه نیروهای داخلی اعضا', pages: '26–28', lessonId: 'f7_ch01', links: [L_F2_DYN], prereqs: ['1.7'], existing: 'فاقد پوشش', needed: 'توضیح نیروی استاتیکی معادل f_S = ku و تعیین برش و لنگر ستون‌ها', labs: ['seismic_lab:sdof_vibration'] }),
  row({ id: 'ch01_s09', part: 'part1_sdof', ch: 1, chFa: 'معادلات حرکت، تعریف مسئله و روش‌های حل', chEn: 'Equations of Motion, Problem Statement, and Solution Methods', sub: '1.9', subEn: 'Combining Static and Dynamic Responses', subFa: 'ترکیب پاسخ‌های استاتیکی و دینامیکی (اصل برهم‌نهی)', pages: '28', lessonId: 'f7_ch01', links: [L_F2_DYN], prereqs: ['1.8'], existing: 'فاقد پوشش', needed: 'محدودیت برهم‌نهی در رفتار خطی و هشدار در رفتار غیرخطی', labs: [] }),
  row({ id: 'ch01_s10', part: 'part1_sdof', ch: 1, chFa: 'معادلات حرکت، تعریف مسئله و روش‌های حل', chEn: 'Equations of Motion, Problem Statement, and Solution Methods', sub: '1.10', subEn: 'Methods of Solution of the Differential Equation', subFa: 'روش‌های حل معادله دیفرانسیل حرکت (کلاسیک، دوهامل، فرکانس، عددی)', pages: '28–32', lessonId: 'f7_ch01', links: [L_F2_DYN], prereqs: ['معادلات دیفرانسیل مقدماتی'], existing: 'فاقد پوشش', needed: 'مرور بسیار ساده ۴ راهبرد حل برای دانشجوی تازه‌وارد', labs: [] }),
  row({ id: 'ch01_s11', part: 'part1_sdof', ch: 1, chFa: 'معادلات حرکت، تعریف مسئله و روش‌های حل', chEn: 'Equations of Motion, Problem Statement, and Solution Methods', sub: '1.11', subEn: 'Study of SDF Systems: Organization', subFa: 'نقشه راه مطالعه سیستم‌های SDOF', pages: '33', lessonId: 'f7_ch01', links: [], prereqs: ['1.10'], existing: 'فاقد پوشش', needed: 'نقشه دید کلی فصل‌های ۱ تا ۸', labs: [] }),
  row({ id: 'ch01_app1', part: 'part1_sdof', ch: 1, chFa: 'معادلات حرکت، تعریف مسئله و روش‌های حل', chEn: 'Equations of Motion, Problem Statement, and Solution Methods', sub: 'Appendix 1', subEn: 'Stiffness Coefficients for a Flexural Element', subFa: 'ضمیمه ۱: ضرایب سختی المان خمشی (دو سر گیردار و مفصل–گیردار)', pages: '33–34', lessonId: 'f7_ch01', links: [L_F2_MAT], prereqs: ['خیز تیر و شیب–افت'], existing: 'مبحث عمومی در f2_stiffness', needed: 'استخراج ضرایب 12EI/L³ و 3EI/L³ و اتصال به سختی جانبی قاب‌ها', labs: ['matrix_stiffness_lab:element_transform'] }),

  // ===================== PART I: CHAPTER 2 (pp. 39–64) =====================
  row({ id: 'ch02_s01', part: 'part1_sdof', ch: 2, chFa: 'ارتعاش آزاد', chEn: 'Free Vibration', sub: '2.1', subEn: 'Undamped Free Vibration', subFa: 'ارتعاش آزاد نامیرا (ω_n، T_n، f_n و اثر جرم و سختی)', pages: '39–48', lessonId: 'f7_ch02', links: [L_F2_DYN], prereqs: ['فصل ۱'], existing: 'فرمول پایه در f7_dynamics و شبیه‌ساز در DynamicsSeismicLab', needed: 'درس‌نامه کامل، مثال‌های چندسطحی، نمودار فاز و تغییر جرم/سختی', labs: ['dynamics_seismic_lab:sdof_freq_damping', 'seismic_lab:sdof_vibration'], stLesson: 'existing_partial', stDiag: 'existing_partial' }),
  row({ id: 'ch02_s02', part: 'part1_sdof', ch: 2, chFa: 'ارتعاش آزاد', chEn: 'Free Vibration', sub: '2.2', subEn: 'Viscously Damped Free Vibration', subFa: 'ارتعاش آزاد با میرایی ویسکوز (زیربحرانی، بحرانی، فوق‌بحرانی و کاهش لگاریتمی)', pages: '48–56', lessonId: 'f7_ch02', links: [L_F2_DYN], prereqs: ['2.1'], existing: 'شبیه‌سازی ۳ رژیم میرایی و δ در DynamicsSeismicLab', needed: 'اثبات کامل، مثال آزمایشگاه تعیین ζ از کاهش لگاریتمی، نکات امتحانی', labs: ['dynamics_seismic_lab:sdof_freq_damping'], stLesson: 'existing_partial', stDiag: 'existing_partial' }),
  row({ id: 'ch02_s03', part: 'part1_sdof', ch: 2, chFa: 'ارتعاش آزاد', chEn: 'Free Vibration', sub: '2.3', subEn: 'Energy in Free Vibration', subFa: 'انرژی جنبشی، کرنشی و اتلاف انرژی در ارتعاش آزاد', pages: '56–57', lessonId: 'f7_ch02', links: [L_F2_DYN], prereqs: ['2.1', '2.2'], existing: 'فاقد پوشش', needed: 'معادله موازنه انرژی و نمودار تبدیل انرژی جنبشی و پتانسیل', labs: ['dynamics_seismic_lab:sdof_freq_damping'] }),
  row({ id: 'ch02_s04', part: 'part1_sdof', ch: 2, chFa: 'ارتعاش آزاد', chEn: 'Free Vibration', sub: '2.4', subEn: 'Coulomb-Damped Free Vibration', subFa: 'ارتعاش آزاد با میرایی اصطکاک کولمب (کاهش خطی دامنه و توقف)', pages: '57–61', lessonId: 'f7_ch02', links: [L_F2_DYN], prereqs: ['2.1', 'اصطکاک خشک'], existing: 'فاقد پوشش', needed: 'حل تکه-تکه، تفاوت زوال خطی کولمب با نمایی ویسکوز، مثال و شبیه‌ساز', labs: ['chopra_advanced_studio:coulomb_pulse'] }),

  // ===================== PART I: CHAPTER 3 (pp. 65–123) =====================
  row({ id: 'ch03_s01', part: 'part1_sdof', ch: 3, chFa: 'پاسخ به تحریک هارمونیک و تناوبی', chEn: 'Response to Harmonic and Periodic Excitations', sub: '3.1', subEn: 'Harmonic Vibration of Undamped Systems', subFa: 'ارتعاش هارمونیک سیستم نامیرا، ضربان (Beats) و تشدید', pages: '66–72', lessonId: 'f7_ch03', links: [L_F2_DYN], prereqs: ['فصل ۲'], existing: 'اشاره پایه به تشدید در f7_dynamics', needed: 'پاسخ گذرا و ماندگار، پدیده ضربان، رشد خطی در تشدید', labs: ['dynamics_seismic_lab:sdof_freq_damping'], stLesson: 'existing_partial' }),
  row({ id: 'ch03_s02', part: 'part1_sdof', ch: 3, chFa: 'پاسخ به تحریک هارمونیک و تناوبی', chEn: 'Response to Harmonic and Periodic Excitations', sub: '3.2', subEn: 'Harmonic Vibration with Viscous Damping', subFa: 'ارتعاش هارمونیک با میرایی ویسکوز (R_d، R_v، R_a، فاز و تشدید)', pages: '72–85', lessonId: 'f7_ch03', links: [L_F2_DYN], prereqs: ['3.1'], existing: 'منحنی DAF در DynamicsSeismicLab و seismic_lab', needed: 'استخراج دقیق R_d, R_v, R_a، زاویه فاز، پاسخ گذرا+ماندگار و بسامد اوج', labs: ['dynamics_seismic_lab:sdof_freq_damping'], stLesson: 'existing_partial', stDiag: 'existing_partial' }),
  row({ id: 'ch03_s03', part: 'part1_sdof', ch: 3, chFa: 'پاسخ به تحریک هارمونیک و تناوبی', chEn: 'Response to Harmonic and Periodic Excitations', sub: '3.3', subEn: 'Response to Vibration Generator', subFa: 'پاسخ به ژنراتور ارتعاش با جرم نامتوازن دوار', pages: '85–87', lessonId: 'f7_ch03', links: [L_F2_DYN], prereqs: ['3.2'], existing: 'فاقد پوشش', needed: 'نیروی متناسب با ω² و منحنی پاسخ ژنراتور ارتعاش', labs: ['dynamics_seismic_lab:sdof_freq_damping'] }),
  row({ id: 'ch03_s04', part: 'part1_sdof', ch: 3, chFa: 'پاسخ به تحریک هارمونیک و تناوبی', chEn: 'Response to Harmonic and Periodic Excitations', sub: '3.4', subEn: 'Natural Frequency and Damping from Harmonic Tests', subFa: 'تعیین فرکانس طبیعی و میرایی از آزمون هارمونیک (روش پهنای نیم‌توان)', pages: '87–90', lessonId: 'f7_ch03', links: [L_F2_DYN], prereqs: ['3.2', '3.3'], existing: 'فاقد پوشش', needed: 'رابطه پهنای باند نیم‌توان و مثال آزمایش ارتعاش اجباری', labs: ['dynamics_seismic_lab:sdof_freq_damping'] }),
  row({ id: 'ch03_s05', part: 'part1_sdof', ch: 3, chFa: 'پاسخ به تحریک هارمونیک و تناوبی', chEn: 'Response to Harmonic and Periodic Excitations', sub: '3.5', subEn: 'Force Transmission and Vibration Isolation', subFa: 'انتقال نیرو به تکیه‌گاه و جداسازی ارتعاش ماشین‌آلات (TR)', pages: '90–91', lessonId: 'f7_ch03', links: [L_F2_DYN], prereqs: ['3.2'], existing: 'فاقد پوشش', needed: 'ضریب انتقال‌پذیری TR، شرط ω/ω_n > √2 و اثر دوگانه میرایی', labs: ['chopra_advanced_studio:harmonic_isolation'] }),
  row({ id: 'ch03_s06', part: 'part1_sdof', ch: 3, chFa: 'پاسخ به تحریک هارمونیک و تناوبی', chEn: 'Response to Harmonic and Periodic Excitations', sub: '3.6', subEn: 'Response to Ground Motion and Vibration Isolation', subFa: 'پاسخ به حرکت هارمونیک زمین و جداسازی تجهیزات حساس', pages: '91–95', lessonId: 'f7_ch03', links: [L_F2_DYN], prereqs: ['3.5'], existing: 'فاقد پوشش', needed: 'جابه‌جایی نسبی در برابر کل و طراحی پایه جداساز دستگاه دقیق', labs: ['chopra_advanced_studio:harmonic_isolation'] }),
  row({ id: 'ch03_s07', part: 'part1_sdof', ch: 3, chFa: 'پاسخ به تحریک هارمونیک و تناوبی', chEn: 'Response to Harmonic and Periodic Excitations', sub: '3.7', subEn: 'Vibration-Measuring Instruments', subFa: 'دستگاه‌های ارتعاش‌سنج (لرزه‌نگار جابه‌جایی و شتاب‌نگار)', pages: '95–99', lessonId: 'f7_ch03', links: [], prereqs: ['3.6'], existing: 'فاقد پوشش', needed: 'شرط فرکانس طبیعی و میرایی بهینه ζ≈0.7 در شتاب‌نگار و لرزه‌سنج', labs: ['chopra_advanced_studio:harmonic_isolation'] }),
  row({ id: 'ch03_s08', part: 'part1_sdof', ch: 3, chFa: 'پاسخ به تحریک هارمونیک و تناوبی', chEn: 'Response to Harmonic and Periodic Excitations', sub: '3.8', subEn: 'Energy Dissipated in Viscous Damping', subFa: 'انرژی مستهلک‌شده در چرخه هارمونیک و حلقه هیسترزیس ویسکوز', pages: '99–103', lessonId: 'f7_ch03', links: [L_F2_DYN], prereqs: ['3.2'], existing: 'فاقد پوشش', needed: 'اثبات E_D = π c ω u_o² و رسم بیضی نیرو–جابه‌جایی', labs: ['chopra_advanced_studio:harmonic_isolation'] }),
  row({ id: 'ch03_s09', part: 'part1_sdof', ch: 3, chFa: 'پاسخ به تحریک هارمونیک و تناوبی', chEn: 'Response to Harmonic and Periodic Excitations', sub: '3.9', subEn: 'Equivalent Viscous Damping', subFa: 'میرایی ویسکوز معادل (ζ_eq = E_D / 4π E_So)', pages: '103–105', lessonId: 'f7_ch03', links: [L_F2_DYN], prereqs: ['3.8'], existing: 'کاربرد محدود در seismic_lab جداساز', needed: 'تعمیم فرمول میرایی معادل از آزمایش چرخه‌ای و کاربرد در سازه‌ها', labs: ['seismic_lab:base_isolation_damping'] }),
  row({ id: 'ch03_s10', part: 'part1_sdof', ch: 3, chFa: 'پاسخ به تحریک هارمونیک و تناوبی', chEn: 'Response to Harmonic and Periodic Excitations', sub: '3.10', subEn: 'Harmonic Vibration with Rate-Independent Damping', subFa: 'ارتعاش هارمونیک با میرایی مستقل از نرخ (میرایی سازه‌ای/هیسترتیک η)', pages: '105–109', lessonId: 'f7_ch03', links: [L_F2_DYN], prereqs: ['3.8', '3.9'], existing: 'فاقد پوشش', needed: 'ضریب اتلاف η و مقایسه پاسخ با میرایی ویسکوز', labs: [] }),
  row({ id: 'ch03_s11', part: 'part1_sdof', ch: 3, chFa: 'پاسخ به تحریک هارمونیک و تناوبی', chEn: 'Response to Harmonic and Periodic Excitations', sub: '3.11', subEn: 'Harmonic Vibration with Coulomb Friction', subFa: 'ارتعاش هارمونیک با اصطکاک کولمب و تحلیل تقریبی', pages: '109–113', lessonId: 'f7_ch03', links: [L_F2_DYN], prereqs: ['2.4', '3.9'], existing: 'فاقد پوشش', needed: 'پاسخ ماندگار تقریبی و آستانه نامحدودشدن تشدید در کولمب', labs: [] }),
  row({ id: 'ch03_s12', part: 'part1_sdof', ch: 3, chFa: 'پاسخ به تحریک هارمونیک و تناوبی', chEn: 'Response to Harmonic and Periodic Excitations', sub: '3.12', subEn: 'Fourier Series Representation', subFa: 'نمایش تحریک تناوبی با سری فوریه', pages: '114', lessonId: 'f7_ch03', links: [], prereqs: ['مثلثات و انتگرال'], existing: 'فاقد پوشش', needed: 'فرمول ضرایب a_0, a_j, b_j با بیان ساده', labs: [] }),
  row({ id: 'ch03_s13', part: 'part1_sdof', ch: 3, chFa: 'پاسخ به تحریک هارمونیک و تناوبی', chEn: 'Response to Harmonic and Periodic Excitations', sub: '3.13', subEn: 'Response to Periodic Force', subFa: 'پاسخ ماندگار به نیروی تناوبی دلخواه (برهم‌نهی هارمونیک‌ها)', pages: '114–118', lessonId: 'f7_ch03', links: [], prereqs: ['3.2', '3.12'], existing: 'فاقد پوشش', needed: 'مثال نیروی متناوب دندانه‌اره‌ای/مربعی و اثر هارمونیک تشدیدی', labs: [] }),
  row({ id: 'ch03_app3', part: 'part1_sdof', ch: 3, chFa: 'پاسخ به تحریک هارمونیک و تناوبی', chEn: 'Response to Harmonic and Periodic Excitations', sub: 'Appendix 3', subEn: 'Four-Way Logarithmic Graph Paper', subFa: 'ضمیمه ۳: ساختار و خوانش کاغذ نمودار لگاریتمی چهارطرفه', pages: '118–119', lessonId: 'f7_ch03', links: [], prereqs: ['3.2'], existing: 'فاقد پوشش', needed: 'راهنمای خوانش هم‌زمان R_d, R_v, R_a و اتصال به طیف سه‌گانه فصل ۶', labs: ['chopra_advanced_studio:tripartite_spectrum'] }),

  // ===================== PART I: CHAPTER 4 (pp. 125–163) =====================
  row({ id: 'ch04_s01', part: 'part1_sdof', ch: 4, chFa: 'پاسخ به تحریک دلخواه، پله‌ای و پالسی', chEn: 'Response to Arbitrary, Step, and Pulse Excitations', sub: '4.1', subEn: 'Response to Unit Impulse', subFa: 'پاسخ به ضربه واحد h(t)', pages: '126–127', lessonId: 'f7_ch04', links: [L_F2_DYN], prereqs: ['فصل ۲'], existing: 'محاسبه پاسخ ضربه در DynamicsSeismicLab', needed: 'مفهوم ضربه I = ∫p dt و ارتباط با سرعت اولیه u̇(0+) = I/m', labs: ['dynamics_seismic_lab:sdof_freq_damping'], stDiag: 'existing_partial' }),
  row({ id: 'ch04_s02', part: 'part1_sdof', ch: 4, chFa: 'پاسخ به تحریک دلخواه، پله‌ای و پالسی', chEn: 'Response to Arbitrary, Step, and Pulse Excitations', sub: '4.2', subEn: 'Response to Arbitrary Force', subFa: 'پاسخ به نیروی دلخواه و انتگرال کانولوشن دوهامل', pages: '127–129', lessonId: 'f7_ch04', links: [L_F2_DYN], prereqs: ['4.1'], existing: 'اشاره کوتاه در f2_structural_dynamics', needed: 'تفسیر گرافیکی جمع ضربه‌ها و استخراج انتگرال دوهامل نامیرا و میرا', labs: ['dynamics_seismic_lab:sdof_freq_damping'] }),
  row({ id: 'ch04_s03', part: 'part1_sdof', ch: 4, chFa: 'پاسخ به تحریک دلخواه، پله‌ای و پالسی', chEn: 'Response to Arbitrary, Step, and Pulse Excitations', sub: '4.3', subEn: 'Step Force', subFa: 'پاسخ به نیروی پله‌ای (ضریب بزرگنمایی ۲ در حالت نامیرا)', pages: '129–131', lessonId: 'f7_ch04', links: [L_F2_DYN], prereqs: ['4.2'], existing: 'پیش‌تنظیم step_load در DynamicsSeismicLab', needed: 'حل تحلیلی کامل و تفسیر فیزیکی دو برابر شدن تغییرمکان استاتیکی', labs: ['dynamics_seismic_lab:spectrum_newmark'] }),
  row({ id: 'ch04_s04', part: 'part1_sdof', ch: 4, chFa: 'پاسخ به تحریک دلخواه، پله‌ای و پالسی', chEn: 'Response to Arbitrary, Step, and Pulse Excitations', sub: '4.4', subEn: 'Ramp or Linearly Increasing Force', subFa: 'پاسخ به نیروی شیب‌دار (افزایش خطی)', pages: '131–132', lessonId: 'f7_ch04', links: [], prereqs: ['4.2'], existing: 'فاقد پوشش', needed: 'حل تحلیلی، نمودار و کاربرد در بارگذاری تدریجی', labs: [] }),
  row({ id: 'ch04_s05', part: 'part1_sdof', ch: 4, chFa: 'پاسخ به تحریک دلخواه، پله‌ای و پالسی', chEn: 'Response to Arbitrary, Step, and Pulse Excitations', sub: '4.5', subEn: 'Step Force with Finite Rise Time', subFa: 'پاسخ به نیروی پله‌ای با زمان صعود محدود t_r و طیف پاسخ آن', pages: '132–135', lessonId: 'f7_ch04', links: [], prereqs: ['4.3', '4.4'], existing: 'فاقد پوشش', needed: 'اثر نسبت t_r/T_n و گذار از بار ضربه‌ای به شبه‌استاتیکی', labs: ['chopra_advanced_studio:coulomb_pulse'] }),
  row({ id: 'ch04_s06', part: 'part1_sdof', ch: 4, chFa: 'پاسخ به تحریک دلخواه، پله‌ای و پالسی', chEn: 'Response to Arbitrary, Step, and Pulse Excitations', sub: '4.6', subEn: 'Solution Methods', subFa: 'روش‌های حل تحریک پالسی (فاز اجباری + فاز ارتعاش آزاد)', pages: '135–137', lessonId: 'f7_ch04', links: [], prereqs: ['4.2'], existing: 'فاقد پوشش', needed: 'مقایسه روش کلاسیک، دوهامل و برهم‌نهی پله‌ها', labs: [] }),
  row({ id: 'ch04_s07', part: 'part1_sdof', ch: 4, chFa: 'پاسخ به تحریک دلخواه، پله‌ای و پالسی', chEn: 'Response to Arbitrary, Step, and Pulse Excitations', sub: '4.7', subEn: 'Rectangular Pulse Force', subFa: 'پاسخ به پالس مستطیلی و طیف شوک آن', pages: '137–143', lessonId: 'f7_ch04', links: [], prereqs: ['4.6'], existing: 'فاقد پوشش', needed: 'تحلیل فاز ۱ و ۲، بیشینه در t≤t_d و t>t_d، رسم طیف شوک', labs: ['chopra_advanced_studio:coulomb_pulse'] }),
  row({ id: 'ch04_s08', part: 'part1_sdof', ch: 4, chFa: 'پاسخ به تحریک دلخواه، پله‌ای و پالسی', chEn: 'Response to Arbitrary, Step, and Pulse Excitations', sub: '4.8', subEn: 'Half-Cycle Sine Pulse Force', subFa: 'پاسخ به پالس نیم‌سینوسی و طیف شوک آن', pages: '143–148', lessonId: 'f7_ch04', links: [], prereqs: ['4.6'], existing: 'پیش‌تنظیم half_sine_pulse در DynamicsSeismicLab', needed: 'استخراج تحلیلی، حالت بحرانی t_d/T_n = 0.5 و طیف شوک', labs: ['dynamics_seismic_lab:spectrum_newmark', 'chopra_advanced_studio:coulomb_pulse'] }),
  row({ id: 'ch04_s09', part: 'part1_sdof', ch: 4, chFa: 'پاسخ به تحریک دلخواه، پله‌ای و پالسی', chEn: 'Response to Arbitrary, Step, and Pulse Excitations', sub: '4.9', subEn: 'Symmetrical Triangular Pulse Force', subFa: 'پاسخ به پالس مثلثی متقارن و طیف شوک آن', pages: '148–151', lessonId: 'f7_ch04', links: [], prereqs: ['4.6'], existing: 'فاقد پوشش', needed: 'حل تحلیلی سه ناحیه‌ای و طیف پاسخ پالس مثلثی', labs: ['chopra_advanced_studio:coulomb_pulse'] }),
  row({ id: 'ch04_s10', part: 'part1_sdof', ch: 4, chFa: 'پاسخ به تحریک دلخواه، پله‌ای و پالسی', chEn: 'Response to Arbitrary, Step, and Pulse Excitations', sub: '4.10', subEn: 'Effects of Pulse Shape and Approximate Analysis for Short Pulses', subFa: 'اثر شکل پالس و تحلیل تقریبی ضربه خالص برای پالس‌های کوتاه (t_d/T_n < 1/4)', pages: '151–154', lessonId: 'f7_ch04', links: [], prereqs: ['4.7', '4.8', '4.9'], existing: 'فاقد پوشش', needed: 'مقایسه ۳ طیف شوک و اثبات وابستگی فقط به مساحت پالس در t_d کوتاه', labs: ['chopra_advanced_studio:coulomb_pulse'] }),
  row({ id: 'ch04_s11', part: 'part1_sdof', ch: 4, chFa: 'پاسخ به تحریک دلخواه، پله‌ای و پالسی', chEn: 'Response to Arbitrary, Step, and Pulse Excitations', sub: '4.11', subEn: 'Effects of Viscous Damping', subFa: 'اثر ناچیز میرایی ویسکوز بر بیشینه پاسخ پالسی', pages: '154–155', lessonId: 'f7_ch04', links: [], prereqs: ['4.7', '2.2'], existing: 'فاقد پوشش', needed: 'توضیح دلیل کم‌اثر بودن میرایی در بارهای انفجاری/ضربه‌ای کوتاه', labs: [] }),
  row({ id: 'ch04_s12', part: 'part1_sdof', ch: 4, chFa: 'پاسخ به تحریک دلخواه، پله‌ای و پالسی', chEn: 'Response to Arbitrary, Step, and Pulse Excitations', sub: '4.12', subEn: 'Response to Ground Motion', subFa: 'پاسخ به پالس‌های حرکت زمین (پیش‌درآمد پالس سرعت نزدیک گسل)', pages: '155–158', lessonId: 'f7_ch04', links: [L_F2_SEIS], prereqs: ['4.8', '1.7'], existing: 'فاقد پوشش', needed: 'تبدیل نتایج پالس نیرو به شتاب زمین و اتصال به فصل ۶', labs: [] }),

  // ===================== PART I: CHAPTER 5 (pp. 165–196) =====================
  row({ id: 'ch05_s01', part: 'part1_sdof', ch: 5, chFa: 'ارزیابی عددی پاسخ دینامیکی', chEn: 'Numerical Evaluation of Dynamic Response', sub: '5.1', subEn: 'Time-Stepping Methods', subFa: 'مفاهیم روش‌های گام‌زمانی، یکنواختی، پایداری و دقت', pages: '165–167', lessonId: 'f7_ch05', links: [L_F2_SEIS], prereqs: ['فصل ۱ و ۴'], existing: 'مرور کوتاه در f2_seismic_analysis', needed: 'درس‌نامه شفاف درباره گسسته‌سازی زمان و مقایسه روش‌های صریح و ضمنی', labs: ['dynamics_seismic_lab:spectrum_newmark'] }),
  row({ id: 'ch05_s02', part: 'part1_sdof', ch: 5, chFa: 'ارزیابی عددی پاسخ دینامیکی', chEn: 'Numerical Evaluation of Dynamic Response', sub: '5.2', subEn: 'Methods Based on Interpolation of Excitation', subFa: 'روش درون‌یابی خطی تحریک (دقیق برای سیستم خطی piecewise-linear)', pages: '167–171', lessonId: 'f7_ch05', links: [L_F2_SEIS], prereqs: ['5.1', 'فصل ۴'], existing: 'فاقد پوشش', needed: 'ضرایب بازگشتی A, B, C, D و A′, B′, C′, D′ با مثال عددی جدولی', labs: ['chopra_advanced_studio:numerical_methods'] }),
  row({ id: 'ch05_s03', part: 'part1_sdof', ch: 5, chFa: 'ارزیابی عددی پاسخ دینامیکی', chEn: 'Numerical Evaluation of Dynamic Response', sub: '5.3', subEn: 'Central Difference Method', subFa: 'روش تفاضل مرکزی (صریح) و شرط پایداری Δt/T_n < 1/π', pages: '171–174', lessonId: 'f7_ch05', links: [L_F2_SEIS], prereqs: ['5.1'], existing: 'فاقد پوشش', needed: 'الگوریتم گام‌به‌گام، مقداردهی u_-1، مثال جدولی و نمایش واگرایی', labs: ['chopra_advanced_studio:numerical_methods'] }),
  row({ id: 'ch05_s04', part: 'part1_sdof', ch: 5, chFa: 'ارزیابی عددی پاسخ دینامیکی', chEn: 'Numerical Evaluation of Dynamic Response', sub: '5.4', subEn: 'Newmark’s Method', subFa: 'روش نیومارک (شتاب متوسط ثابت و شتاب خطی؛ فرم افزایشی)', pages: '174–180', lessonId: 'f7_ch05', links: [L_F2_SEIS], prereqs: ['5.1'], existing: 'پیاده‌سازی کامل در dynamics_seismic_engine.ts', needed: 'استخراج کامل الگوریتم کتاب چوپرا (جدول 5.4.2)، مثال دستی و مقایسه با کد', labs: ['dynamics_seismic_lab:spectrum_newmark'], stLesson: 'existing_partial', stDiag: 'existing_partial' }),
  row({ id: 'ch05_s05', part: 'part1_sdof', ch: 5, chFa: 'ارزیابی عددی پاسخ دینامیکی', chEn: 'Numerical Evaluation of Dynamic Response', sub: '5.5', subEn: 'Stability and Computational Error', subFa: 'پایداری عددی، کشیدگی دوره تناوب و افت دامنه مصنوعی', pages: '180–183', lessonId: 'f7_ch05', links: [L_F2_SEIS], prereqs: ['5.3', '5.4'], existing: 'بررسی خطای Δt در DynamicsSeismicLab', needed: 'جدول مقایسه آستانه‌های پایداری (1/π، 0.551، ∞) و توصیه Δt ≤ T_n/10', labs: ['dynamics_seismic_lab:spectrum_newmark'], stDiag: 'existing_partial' }),
  row({ id: 'ch05_s06', part: 'part1_sdof', ch: 5, chFa: 'ارزیابی عددی پاسخ دینامیکی', chEn: 'Numerical Evaluation of Dynamic Response', sub: '5.6', subEn: 'Nonlinear Systems: Central Difference Method', subFa: 'روش تفاضل مرکزی برای سیستم‌های غیرخطی', pages: '183', lessonId: 'f7_ch05', links: [L_F2_NL], prereqs: ['5.3'], existing: 'فاقد پوشش', needed: 'الگوریتم بدون تکرار با محاسبه نیروی بازگرداننده غیرخطی f_S(u_i)', labs: ['chopra_advanced_studio:numerical_methods'] }),
  row({ id: 'ch05_s07', part: 'part1_sdof', ch: 5, chFa: 'ارزیابی عددی پاسخ دینامیکی', chEn: 'Numerical Evaluation of Dynamic Response', sub: '5.7', subEn: 'Nonlinear Systems: Newmark’s Method', subFa: 'روش نیومارک برای سیستم‌های غیرخطی (تکرار نیوتن–رافسون و اصلاح‌شده)', pages: '183–192', lessonId: 'f7_ch05', links: [L_F2_NL], prereqs: ['5.4'], existing: 'فاقد پوشش', needed: 'الگوریتم نیوتن–رافسون، نیروی نامتعادل ΔR و مثال حل‌شده غیرالاستیک', labs: ['chopra_advanced_studio:numerical_methods'] }),

  // ===================== PART I: CHAPTER 6 (pp. 197–256) =====================
  row({ id: 'ch06_s01', part: 'part1_sdof', ch: 6, chFa: 'پاسخ زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Response of Linear Systems', sub: '6.1', subEn: 'Earthquake Excitation', subFa: 'تحریک زلزله، شتاب‌نگاشت، سرعت و جابه‌جایی زمین (السنترو و زلزله‌های شاخص)', pages: '197–203', lessonId: 'f7_ch06', links: [L_F2_SEIS, L_F3_SSI], prereqs: ['f7_seismology', '1.7'], existing: 'مقدمه زلزله‌شناسی در f7_seismology', needed: 'تحلیل PGA/PGV/PGD و ویژگی‌های زمانی–فرکانسی رکوردها', labs: ['dynamics_seismic_lab:spectrum_newmark'] }),
  row({ id: 'ch06_s02', part: 'part1_sdof', ch: 6, chFa: 'پاسخ زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Response of Linear Systems', sub: '6.2', subEn: 'Equation of Motion', subFa: 'معادله حرکت سیستم خطی تحت شتاب زمین (وابستگی تنها به T_n و ζ)', pages: '203–204', lessonId: 'f7_ch06', links: [L_F2_SEIS], prereqs: ['1.7'], existing: 'موجود در f7_spectrum', needed: 'نشان‌دادن استقلال پاسخ u(t) از مقادیر جداگانه m و k به ازای T_n ثابت', labs: ['dynamics_seismic_lab:spectrum_newmark'], stLesson: 'existing_partial' }),
  row({ id: 'ch06_s03', part: 'part1_sdof', ch: 6, chFa: 'پاسخ زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Response of Linear Systems', sub: '6.3', subEn: 'Response Quantities', subFa: 'کمیت‌های کلیدی پاسخ (تغییرمکان، نیروی استاتیکی معادل، برش و لنگر پایه)', pages: '204–205', lessonId: 'f7_ch06', links: [L_F2_SEIS], prereqs: ['6.2'], existing: 'مرور پایه در f7_spectrum', needed: 'ارتباط f_S(t) = m A(t) و تبدیل تغییرمکان به نیروهای طراحی', labs: ['seismic_lab:equiv_static'] }),
  row({ id: 'ch06_s04', part: 'part1_sdof', ch: 6, chFa: 'پاسخ زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Response of Linear Systems', sub: '6.4', subEn: 'Response History', subFa: 'تاریخچه پاسخ و اثر دوره تناوب T_n و میرایی ζ', pages: '205–207', lessonId: 'f7_ch06', links: [L_F2_SEIS], prereqs: ['6.2', 'فصل ۵'], existing: 'نمودار تاریخچه زمانی در DynamicsSeismicLab', needed: 'مقایسه پاسخ سازه صلب، میان‌دوره و نرم در زلزله واقعی', labs: ['dynamics_seismic_lab:spectrum_newmark'], stDiag: 'existing_partial' }),
  row({ id: 'ch06_s05', part: 'part1_sdof', ch: 6, chFa: 'پاسخ زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Response of Linear Systems', sub: '6.5', subEn: 'Response Spectrum Concept', subFa: 'مفهوم طیف پاسخ (خلاصه‌سازی بیشینه پاسخ خانواده نوسان‌گرها)', pages: '207–208', lessonId: 'f7_ch06', links: [L_F2_SEIS], prereqs: ['6.4'], existing: 'مرور مقدماتی در f7_spectrum و تولید عددی در DynamicsSeismicLab', needed: 'انیمیشن ساخت گام‌به‌گام طیف پاسخ از چند سازه با T_n مختلف', labs: ['dynamics_seismic_lab:spectrum_newmark'], stLesson: 'existing_partial', stDiag: 'existing_partial' }),
  row({ id: 'ch06_s06', part: 'part1_sdof', ch: 6, chFa: 'پاسخ زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Response of Linear Systems', sub: '6.6', subEn: 'Deformation, Pseudo-velocity, and Pseudo-acceleration Response Spectra', subFa: 'طیف‌های D، V و A و نمودار ترکیبی سه‌گانه (D–V–A Tripartite)', pages: '208–217', lessonId: 'f7_ch06', links: [L_F2_SEIS], prereqs: ['6.5', 'ضمیمه ۳'], existing: 'طیف‌های جداگانه Sd/Sv/Sa در DynamicsSeismicLab', needed: 'روابط V = ω_n D و A = ω_n² D و رسم تعاملی نمودار لگاریتمی چهارطرفه', labs: ['chopra_advanced_studio:tripartite_spectrum'], stLesson: 'existing_partial' }),
  row({ id: 'ch06_s07', part: 'part1_sdof', ch: 6, chFa: 'پاسخ زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Response of Linear Systems', sub: '6.7', subEn: 'Peak Structural Response from the Response Spectrum', subFa: 'تعیین بیشینه تغییرمکان، برش پایه و لنگر واژگونی از طیف پاسخ', pages: '217–222', lessonId: 'f7_ch06', links: [L_F2_SEIS], prereqs: ['6.6'], existing: 'فرمول پایه در f7_spectrum', needed: 'مثال‌های عددی چندسطحی (قاب یک‌طبقه، برج آب، مخزن)', labs: ['seismic_lab:equiv_static'] }),
  row({ id: 'ch06_s08', part: 'part1_sdof', ch: 6, chFa: 'پاسخ زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Response of Linear Systems', sub: '6.8', subEn: 'Response Spectrum Characteristics', subFa: 'ویژگی‌های طیف پاسخ (نواحی حساس به شتاب، سرعت و تغییرمکان؛ حرکت نزدیک گسل)', pages: '222–230', lessonId: 'f7_ch06', links: [L_F2_SEIS, L_F3_SSI], prereqs: ['6.6'], existing: 'فاقد پوشش', needed: 'تحلیل نواحی T_a..T_f، اثر میرایی در هر ناحیه و مقایسه نزدیک‌گسل/دورگسل', labs: ['chopra_advanced_studio:tripartite_spectrum'] }),
  row({ id: 'ch06_s09', part: 'part1_sdof', ch: 6, chFa: 'پاسخ زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Response of Linear Systems', sub: '6.9', subEn: 'Elastic Design Spectrum', subFa: 'طیف طرح الاستیک نیومارک–هال (میانه و صدک ۸۴.۱٪)', pages: '230–239', lessonId: 'f7_ch06', links: [L_F2_SEIS, L_F3_SSI], prereqs: ['6.8'], existing: 'طیف ساده آیین‌نامه‌ای در seismic_lab', needed: 'ساخت کامل طیف طرح نیومارک–هال بر پایه α_A, α_V, α_D و مثال طراحی', labs: ['chopra_advanced_studio:tripartite_spectrum'] }),
  row({ id: 'ch06_s10', part: 'part1_sdof', ch: 6, chFa: 'پاسخ زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Response of Linear Systems', sub: '6.10', subEn: 'Comparison of Design and Response Spectra', subFa: 'مقایسه طیف طرح و طیف پاسخ رکوردهای منفرد', pages: '239–241', lessonId: 'f7_ch06', links: [], prereqs: ['6.9'], existing: 'فاقد پوشش', needed: 'تحلیل نوسان‌های تند طیف پاسخ در برابر همواری طیف طرح', labs: [] }),
  row({ id: 'ch06_s11', part: 'part1_sdof', ch: 6, chFa: 'پاسخ زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Response of Linear Systems', sub: '6.11', subEn: 'Distinction between Design and Response Spectra', subFa: 'تمایز مفهومی و مهندسی میان طیف طرح و طیف پاسخ', pages: '241–242', lessonId: 'f7_ch06', links: [], prereqs: ['6.10'], existing: 'فاقد پوشش', needed: 'نکات امتحانی و دام‌های مفهومی پرتکرار', labs: [] }),
  row({ id: 'ch06_s12', part: 'part1_sdof', ch: 6, chFa: 'پاسخ زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Response of Linear Systems', sub: '6.12', subEn: 'Velocity and Acceleration Response Spectra', subFa: 'تفاوت طیف سرعت/شتاب واقعی با شبه‌سرعت/شبه‌شتاب (V vs u̇_o و A vs ü_o^t)', pages: '242–245', lessonId: 'f7_ch06', links: [], prereqs: ['6.6'], existing: 'فاقد پوشش', needed: 'اثبات اختلاف در دوره‌های خیلی کوتاه و خیلی بلند و اثر میرایی بالا', labs: [] }),
  row({ id: 'ch06_app6', part: 'part1_sdof', ch: 6, chFa: 'پاسخ زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Response of Linear Systems', sub: 'Appendix 6', subEn: 'El Centro, 1940 Ground Motion', subFa: 'ضمیمه ۶: معرفی و مشخصات رکورد السنترو ۱۹۴۰ (Imperial Valley) و نمودار چهارطرفه', pages: '246–251', lessonId: 'f7_ch06', links: [], prereqs: ['6.1', '6.6'], existing: 'فاقد پوشش', needed: 'مشخصات مهندسی رکورد مرجع و شبیه‌ساز مقایسه طیف آن', labs: ['chopra_advanced_studio:tripartite_spectrum'] }),

  // ===================== PART I: CHAPTER 7 (pp. 257–305) =====================
  row({ id: 'ch07_s01', part: 'part1_sdof', ch: 7, chFa: 'پاسخ زلزله‌ای سیستم‌های غیرخطی', chEn: 'Earthquake Response of Inelastic Systems', sub: '7.1', subEn: 'Force–Deformation Relations', subFa: 'روابط نیرو–تغییرمکان واقعی و مدل الاستوپلاستیک ایده‌آل (EPP)', pages: '258–265', lessonId: 'f7_ch07', links: [L_F2_NL, L_F5_RC, L_F6_ST], prereqs: ['1.3', 'فصل ۶'], existing: 'مفهوم پایه در f7_ductility', needed: 'منحنی‌های هیسترزیس فولاد/بتن، سخت‌شوندگی و مدل دوخطی EPP', labs: ['seismic_lab:ductility_torsion'], stLesson: 'existing_partial' }),
  row({ id: 'ch07_s02', part: 'part1_sdof', ch: 7, chFa: 'پاسخ زلزله‌ای سیستم‌های غیرخطی', chEn: 'Earthquake Response of Inelastic Systems', sub: '7.2', subEn: 'Normalized Yield Strength, Yield Strength Reduction Factor, and Ductility Factor', subFa: 'مقاومت تسلیم نرمال‌شده f̄_y، ضریب کاهش R_y و ضریب شکل‌پذیری μ', pages: '265–266', lessonId: 'f7_ch07', links: [L_F5_RC, L_F6_ST], prereqs: ['7.1'], existing: 'محاسبه μ و R_μ در seismic_lab', needed: 'تمایز دقیق R_y (کتاب چوپرا) با R (آیین‌نامه شامل اضافه مقاومت Ω_0)', labs: ['seismic_lab:ductility_torsion'], stLesson: 'existing_partial' }),
  row({ id: 'ch07_s03', part: 'part1_sdof', ch: 7, chFa: 'پاسخ زلزله‌ای سیستم‌های غیرخطی', chEn: 'Earthquake Response of Inelastic Systems', sub: '7.3', subEn: 'Equation of Motion and Controlling Parameters', subFa: 'معادله حرکت غیرخطی بی‌بعد بر حسب شکل‌پذیری μ(t) و پارامترهای حاکم', pages: '266–267', lessonId: 'f7_ch07', links: [L_F2_NL], prereqs: ['7.2', '5.7'], existing: 'فاقد پوشش', needed: 'نشان‌دادن وابستگی پاسخ به T_n، ζ و f̄_y (یا R_y)', labs: [] }),
  row({ id: 'ch07_s04', part: 'part1_sdof', ch: 7, chFa: 'پاسخ زلزله‌ای سیستم‌های غیرخطی', chEn: 'Earthquake Response of Inelastic Systems', sub: '7.4', subEn: 'Effects of Yielding', subFa: 'اثرات تسلیم (تغییرمکان ماندگار، کاهش نیرو و مقایسه تغییرمکان u_m با u_o)', pages: '267–274', lessonId: 'f7_ch07', links: [L_F2_NL], prereqs: ['7.3'], existing: 'فاقد پوشش', needed: 'مقایسه تاریخچه پاسخ الاستیک و EPP در نواحی T_n کوتاه، متوسط و بلند', labs: ['chopra_advanced_studio:inelastic_sdof'] }),
  row({ id: 'ch07_s05', part: 'part1_sdof', ch: 7, chFa: 'پاسخ زلزله‌ای سیستم‌های غیرخطی', chEn: 'Earthquake Response of Inelastic Systems', sub: '7.5', subEn: 'Response Spectrum for Yield Deformation and Yield Strength', subFa: 'طیف پاسخ تغییرمکان تسلیم D_y و مقاومت تسلیم A_y به ازای شکل‌پذیری ثابت μ', pages: '274–278', lessonId: 'f7_ch07', links: [], prereqs: ['7.4', '6.6'], existing: 'فاقد پوشش', needed: 'الگوریتم ساخت طیف با شکل‌پذیری ثابت و رسم نمودار چهارطرفه غیرالاستیک', labs: ['chopra_advanced_studio:inelastic_sdof'] }),
  row({ id: 'ch07_s06', part: 'part1_sdof', ch: 7, chFa: 'پاسخ زلزله‌ای سیستم‌های غیرخطی', chEn: 'Earthquake Response of Inelastic Systems', sub: '7.6', subEn: 'Yield Strength and Deformation from the Response Spectrum', subFa: 'محاسبه مقاومت تسلیم لازم و تغییرمکان کل u_m از طیف غیرالاستیک', pages: '278', lessonId: 'f7_ch07', links: [], prereqs: ['7.5'], existing: 'فاقد پوشش', needed: 'مثال عددی طراحی سیستم تک‌درجه برای μ مجاز', labs: [] }),
  row({ id: 'ch07_s07', part: 'part1_sdof', ch: 7, chFa: 'پاسخ زلزله‌ای سیستم‌های غیرخطی', chEn: 'Earthquake Response of Inelastic Systems', sub: '7.7', subEn: 'Yield Strength–Ductility Relation', subFa: 'رابطه مقاومت تسلیم–شکل‌پذیری و قوانین تساوی تغییرمکان/انرژی', pages: '278–280', lessonId: 'f7_ch07', links: [], prereqs: ['7.5'], existing: 'فرمول پایه نیومارک–هال در seismic_lab', needed: 'تبیین ۳ ناحیه شتاب، سرعت و تغییرمکان (R_y=1, √(2μ-1), μ)', labs: ['seismic_lab:ductility_torsion'], stLesson: 'existing_partial' }),
  row({ id: 'ch07_s08', part: 'part1_sdof', ch: 7, chFa: 'پاسخ زلزله‌ای سیستم‌های غیرخطی', chEn: 'Earthquake Response of Inelastic Systems', sub: '7.8', subEn: 'Relative Effects of Yielding and Damping', subFa: 'اثر نسبی تسلیم و میرایی ویسکوز در کاهش تقاضا', pages: '280–281', lessonId: 'f7_ch07', links: [], prereqs: ['7.7'], existing: 'فاقد پوشش', needed: 'تحلیل کاهش حساسیت به میرایی در شکل‌پذیری‌های بالا', labs: [] }),
  row({ id: 'ch07_s09', part: 'part1_sdof', ch: 7, chFa: 'پاسخ زلزله‌ای سیستم‌های غیرخطی', chEn: 'Earthquake Response of Inelastic Systems', sub: '7.9', subEn: 'Dissipated Energy', subFa: 'موازنه انرژی در سیستم‌های غیرخطی (انرژی ورودی، میرایی و تسلیم)', pages: '281–284', lessonId: 'f7_ch07', links: [L_F6_ST], prereqs: ['7.4'], existing: 'فاقد پوشش', needed: 'نمودار زمانی اجزای انرژی E_I = E_K + E_S + E_D + E_Y', labs: [] }),
  row({ id: 'ch07_s10', part: 'part1_sdof', ch: 7, chFa: 'پاسخ زلزله‌ای سیستم‌های غیرخطی', chEn: 'Earthquake Response of Inelastic Systems', sub: '7.10', subEn: 'Supplemental Energy Dissipation Devices', subFa: 'ادوات اتلاف انرژی تکمیلی (میراگر ویسکوز، ویسکوالاستیک و هیسترتیک/اصطکاکی)', pages: '284–289', lessonId: 'f7_ch07', links: [L_F6_ST], prereqs: ['7.9'], existing: 'معرفی کوتاه در f7_isolators', needed: 'مقایسه عملکرد میراگرهای وابسته به سرعت در برابر وابسته به تغییرمکان', labs: ['seismic_lab:base_isolation_damping'] }),
  row({ id: 'ch07_s11', part: 'part1_sdof', ch: 7, chFa: 'پاسخ زلزله‌ای سیستم‌های غیرخطی', chEn: 'Earthquake Response of Inelastic Systems', sub: '7.11', subEn: 'Inelastic Design Spectrum', subFa: 'طیف طرح غیرالاستیک (روابط R_y–μ–T_n نیومارک–هال و کرافینکلر/ناسار و میراندا)', pages: '289–296', lessonId: 'f7_ch07', links: [L_F5_RC, L_F6_ST], prereqs: ['6.9', '7.7'], existing: 'فاقد پوشش', needed: 'ساخت کامل طیف طرح غیرالاستیک و مقایسه تغییرمکان u_m/u_o در دوره‌های مختلف', labs: ['chopra_advanced_studio:inelastic_sdof'] }),
  row({ id: 'ch07_s12', part: 'part1_sdof', ch: 7, chFa: 'پاسخ زلزله‌ای سیستم‌های غیرخطی', chEn: 'Earthquake Response of Inelastic Systems', sub: '7.12', subEn: 'Applications of the Design Spectrum', subFa: 'کاربردهای طیف طرح (طراحی برای μ مجاز، طراحی بر اساس تغییرمکان و ارزیابی سازه موجود)', pages: '296–302', lessonId: 'f7_ch07', links: [L_F5_RC, L_F6_ST], prereqs: ['7.11'], existing: 'فاقد پوشش', needed: 'سه مثال جامع طراحی مقاومتی، طراحی تغییرمکان‌محور و کنترل تقاضای شکل‌پذیری', labs: [] }),
  row({ id: 'ch07_s13', part: 'part1_sdof', ch: 7, chFa: 'پاسخ زلزله‌ای سیستم‌های غیرخطی', chEn: 'Earthquake Response of Inelastic Systems', sub: '7.13', subEn: 'Comparison of Design and Response Spectra', subFa: 'مقایسه طیف طرح و طیف پاسخ غیرالاستیک', pages: '302–303', lessonId: 'f7_ch07', links: [], prereqs: ['7.11'], existing: 'فاقد پوشش', needed: 'تفسیر پراکندگی پاسخ غیرالاستیک بین رکوردهای مختلف', labs: [] }),

  // ===================== PART I: CHAPTER 8 (pp. 307–344) =====================
  row({ id: 'ch08_s01', part: 'part1_sdof', ch: 8, chFa: 'سیستم‌های تعمیم‌یافته یک درجه آزادی', chEn: 'Generalized Single-Degree-of-Freedom Systems', sub: '8.1', subEn: 'Generalized SDF Systems', subFa: 'مفهوم سیستم‌های تعمیم‌یافته یک درجه آزادی و تابع شکل فرضی ψ(x)', pages: '307–309', lessonId: 'f7_ch08', links: [L_F2_DYN], prereqs: ['فصل ۱ و ۲'], existing: 'فاقد پوشش', needed: 'معرفی ساده ایده‌آل‌سازی سازه‌های پیوسته و مرکب با یک مختصات تعمیم‌یافته z(t)', labs: [] }),
  row({ id: 'ch08_s02', part: 'part1_sdof', ch: 8, chFa: 'سیستم‌های تعمیم‌یافته یک درجه آزادی', chEn: 'Generalized Single-Degree-of-Freedom Systems', sub: '8.2', subEn: 'Rigid-Body Assemblages', subFa: 'مجموعه اجسام صلب متصل به فنر و میراگر (اصل کار مجازی)', pages: '309–311', lessonId: 'f7_ch08', links: [L_F2_DYN], prereqs: ['8.1', 'دینامیک جسم صلب'], existing: 'فاقد پوشش', needed: 'استخراج m̃، k̃، c̃، p̃(t) و مثال تیر صلب مفصلی با فنر', labs: [] }),
  row({ id: 'ch08_s03', part: 'part1_sdof', ch: 8, chFa: 'سیستم‌های تعمیم‌یافته یک درجه آزادی', chEn: 'Generalized Single-Degree-of-Freedom Systems', sub: '8.3', subEn: 'Systems with Distributed Mass and Elasticity', subFa: 'سیستم‌های با جرم و الاستیسیته توزیع‌شده (برج‌ها، دودکش‌ها و پل‌ها)', pages: '311–323', lessonId: 'f7_ch08', links: [L_F2_DYN, L_F11_TL], prereqs: ['8.1', 'خمش تیر'], existing: 'فاقد پوشش', needed: 'انتگرال‌های m̃، k̃، L̃، ضریب مشارکت و پاسخ زلزله سازه طره‌ای', labs: ['chopra_advanced_studio:generalized_rayleigh'] }),
  row({ id: 'ch08_s04', part: 'part1_sdof', ch: 8, chFa: 'سیستم‌های تعمیم‌یافته یک درجه آزادی', chEn: 'Generalized Single-Degree-of-Freedom Systems', sub: '8.4', subEn: 'Lumped-Mass System: Shear Building', subFa: 'سیستم جرم متمرکز: ساختمان برشی به‌عنوان SDOF تعمیم‌یافته', pages: '323–330', lessonId: 'f7_ch08', links: [L_F2_DYN], prereqs: ['8.3'], existing: 'فاقد پوشش', needed: 'محاسبه m̃، k̃ و برش پایه تقریبی ساختمان چندطبقه با شکل مود فرضی', labs: ['chopra_advanced_studio:generalized_rayleigh'] }),
  row({ id: 'ch08_s05', part: 'part1_sdof', ch: 8, chFa: 'سیستم‌های تعمیم‌یافته یک درجه آزادی', chEn: 'Generalized Single-Degree-of-Freedom Systems', sub: '8.5', subEn: 'Natural Vibration Frequency by Rayleigh’s Method', subFa: 'تعیین فرکانس طبیعی با روش انرژی ریلی (خارج‌قسمت ریلی و کران بالا)', pages: '330–334', lessonId: 'f7_ch08', links: [L_F2_DYN], prereqs: ['8.3', '8.4'], existing: 'فاقد پوشش', needed: 'اثبات برابری E_K,max = E_S,max و نشان‌دادن خاصیت کران بالای فرکانس ریلی', labs: ['chopra_advanced_studio:generalized_rayleigh'] }),
  row({ id: 'ch08_s06', part: 'part1_sdof', ch: 8, chFa: 'سیستم‌های تعمیم‌یافته یک درجه آزادی', chEn: 'Generalized Single-Degree-of-Freedom Systems', sub: '8.6', subEn: 'Selection of Shape Function', subFa: 'انتخاب تابع شکل مناسب (خیز استاتیکی تحت وزن خود سازه)', pages: '334–338', lessonId: 'f7_ch08', links: [], prereqs: ['8.5'], existing: 'فاقد پوشش', needed: 'مقایسه دقت چند تابع شکل روی تیر طره‌ای و ساختمان چندطبقه', labs: ['chopra_advanced_studio:generalized_rayleigh'] }),
  row({ id: 'ch08_app8', part: 'part1_sdof', ch: 8, chFa: 'سیستم‌های تعمیم‌یافته یک درجه آزادی', chEn: 'Generalized Single-Degree-of-Freedom Systems', sub: 'Appendix 8', subEn: 'Inertia Forces for Rigid Bodies', subFa: 'ضمیمه ۸: نیروهای اینرسی انتقالی و دورانی برای اجسام صلب', pages: '338–339', lessonId: 'f7_ch08', links: [], prereqs: ['8.2'], existing: 'فاقد پوشش', needed: 'فرمول‌بندی I_O θ̈ و کاربرد در مدل‌سازی اجسام صلب صفحه‌ای', labs: [] }),

  // ===================== PART II: CHAPTER 9 (pp. 347–402) =====================
  row({ id: 'ch09_s01', part: 'part2_mdof', ch: 9, chFa: 'معادلات حرکت MDOF، تعریف مسئله و روش‌های حل', chEn: 'MDOF Equations of Motion, Problem Statement, and Solution Methods', sub: '9.1', subEn: 'Simple System: Two-Story Shear Building', subFa: 'سیستم ساده: ساختمان برشی دوطبقه و تشکیل ماتریس‌های m، c و k', pages: '347–352', lessonId: 'f7_ch09', links: [L_F2_DYN, L_F2_MAT], prereqs: ['فصل ۱', 'جبر خطی'], existing: 'مرور پایه در f7_mdof و seismic_lab', needed: 'استخراج گام‌به‌گام معادله ماتریسی m ü + c u̇ + k u = p(t)', labs: ['dynamics_seismic_lab:mdof_modal_rayleigh', 'seismic_lab:mdof_modal'], stLesson: 'existing_partial' }),
  row({ id: 'ch09_s02', part: 'part2_mdof', ch: 9, chFa: 'معادلات حرکت MDOF، تعریف مسئله و روش‌های حل', chEn: 'MDOF Equations of Motion, Problem Statement, and Solution Methods', sub: '9.2', subEn: 'General Approach for Linear Systems', subFa: 'رویکرد کلی برای سیستم‌های خطی (ضرایب سختی، انعطاف‌پذیری، جرم متمرکز و سازگار)', pages: '352–369', lessonId: 'f7_ch09', links: [L_F2_MAT], prereqs: ['9.1', 'f2_matrix'], existing: 'ماتریس سختی استاتیکی در f2_matrix', needed: 'روش مستقیم تشکیل k و m برای قاب‌های خمشی با/بدون تغییرشکل محوری', labs: ['matrix_stiffness_lab:global_assembly_solve'] }),
  row({ id: 'ch09_s03', part: 'part2_mdof', ch: 9, chFa: 'معادلات حرکت MDOF، تعریف مسئله و روش‌های حل', chEn: 'MDOF Equations of Motion, Problem Statement, and Solution Methods', sub: '9.3', subEn: 'Static Condensation', subFa: 'تراکم استاتیکی (حذف DOFهای بدون جرم مانند دوران گره‌ها)', pages: '369–372', lessonId: 'f7_ch09', links: [L_F2_MAT], prereqs: ['9.2'], existing: 'فاقد پوشش', needed: 'فرمول k̂_tt = k_tt - k_t0 k_00⁻¹ k_0t با مثال کامل قاب یک‌دهانه دوطبقه', labs: [] }),
  row({ id: 'ch09_s04', part: 'part2_mdof', ch: 9, chFa: 'معادلات حرکت MDOF، تعریف مسئله و روش‌های حل', chEn: 'MDOF Equations of Motion, Problem Statement, and Solution Methods', sub: '9.4', subEn: 'Planar or Symmetric-Plan Systems: Ground Motion', subFa: 'سیستم‌های صفحه‌ای و با پلان متقارن تحت حرکت زمین (بردار نفوذ ι)', pages: '372–377', lessonId: 'f7_ch09', links: [L_F2_SEIS], prereqs: ['9.2'], existing: 'بردار نفوذ ساده در DynamicsSeismicLab', needed: 'تعریف دقیق بردار نفوذ ι برای قاب‌های صفحه‌ای و ساختمان‌های متقارن', labs: ['dynamics_seismic_lab:mdof_modal_rayleigh'] }),
  row({ id: 'ch09_s05', part: 'part2_mdof', ch: 9, chFa: 'معادلات حرکت MDOF، تعریف مسئله و روش‌های حل', chEn: 'MDOF Equations of Motion, Problem Statement, and Solution Methods', sub: '9.5', subEn: 'One-Story Unsymmetric-Plan Buildings', subFa: 'ساختمان‌های یک‌طبقه با پلان نامتقارن (کوپلینگ انتقالی–پیچشی)', pages: '377–383', lessonId: 'f7_ch09', links: [L_F2_SEIS], prereqs: ['9.4'], existing: 'محاسبه ساده برون‌مرکزیت در f7_irregularity', needed: 'ماتریس سختی ۳×۳ (u_x, u_y, u_θ)، مرکز جرم و مرکز سختی، مثال کامل', labs: ['seismic_lab:ductility_torsion'] }),
  row({ id: 'ch09_s06', part: 'part2_mdof', ch: 9, chFa: 'معادلات حرکت MDOF، تعریف مسئله و روش‌های حل', chEn: 'MDOF Equations of Motion, Problem Statement, and Solution Methods', sub: '9.6', subEn: 'Multistory Unsymmetric-Plan Buildings', subFa: 'ساختمان‌های چندطبقه با پلان نامتقارن (3N درجه آزادی دیافراگم صلب)', pages: '383–387', lessonId: 'f7_ch09', links: [L_F2_SEIS], prereqs: ['9.5'], existing: 'فاقد پوشش', needed: 'تبدیل سختی قاب‌های صفحه‌ای به مختصات مرکز جرم هر طبقه', labs: [] }),
  row({ id: 'ch09_s07', part: 'part2_mdof', ch: 9, chFa: 'معادلات حرکت MDOF، تعریف مسئله و روش‌های حل', chEn: 'MDOF Equations of Motion, Problem Statement, and Solution Methods', sub: '9.7', subEn: 'Multiple Support Excitation', subFa: 'تحریک چندتکیه‌گاهی (پل‌های چنددهانه و سازه‌های طویل)', pages: '387–392', lessonId: 'f7_ch09', links: [L_F11_BR], prereqs: ['9.4'], existing: 'فاقد پوشش', needed: 'تفکیک تغییرمکان کل به مؤلفه شبه‌استاتیکی و دینامیکی u^t = u^s + u', labs: [] }),
  row({ id: 'ch09_s08', part: 'part2_mdof', ch: 9, chFa: 'معادلات حرکت MDOF، تعریف مسئله و روش‌های حل', chEn: 'MDOF Equations of Motion, Problem Statement, and Solution Methods', sub: '9.8', subEn: 'Inelastic Systems', subFa: 'معادلات حرکت سیستم‌های MDOF غیرالاستیک', pages: '392', lessonId: 'f7_ch09', links: [L_F2_NL], prereqs: ['9.2', '7.3'], existing: 'فاقد پوشش', needed: 'جایگزینی ku با بردار نیروی بازگرداننده غیرخطی f_S(u)', labs: [] }),
  row({ id: 'ch09_s09', part: 'part2_mdof', ch: 9, chFa: 'معادلات حرکت MDOF، تعریف مسئله و روش‌های حل', chEn: 'MDOF Equations of Motion, Problem Statement, and Solution Methods', sub: '9.9', subEn: 'Problem Statement', subFa: 'صورت دقیق مسئله دینامیکی MDOF', pages: '392–393', lessonId: 'f7_ch09', links: [], prereqs: ['9.8'], existing: 'فاقد پوشش', needed: 'تبیین داده‌ها، مجهولات و شرایط اولیه برداری', labs: [] }),
  row({ id: 'ch09_s10', part: 'part2_mdof', ch: 9, chFa: 'معادلات حرکت MDOF، تعریف مسئله و روش‌های حل', chEn: 'MDOF Equations of Motion, Problem Statement, and Solution Methods', sub: '9.10', subEn: 'Element Forces', subFa: 'تعیین نیروهای داخلی اعضا پس از یافتن تغییرمکان‌های گره‌ای', pages: '393', lessonId: 'f7_ch09', links: [L_F2_MAT], prereqs: ['9.9'], existing: 'فاقد پوشش', needed: 'رابطه نیروهای داخلی با بردار تغییرمکان گره‌ای u(t)', labs: [] }),
  row({ id: 'ch09_s11', part: 'part2_mdof', ch: 9, chFa: 'معادلات حرکت MDOF، تعریف مسئله و روش‌های حل', chEn: 'MDOF Equations of Motion, Problem Statement, and Solution Methods', sub: '9.11', subEn: 'Methods for Solving the Equations of Motion: Overview', subFa: 'مرور روش‌های حل معادلات حرکت MDOF (مودال کلاسیک، غیرکلاسیک و گام‌زمانی)', pages: '393–394', lessonId: 'f7_ch09', links: [], prereqs: ['9.9'], existing: 'فاقد پوشش', needed: 'نقشه راه کل بخش دوم (فصل‌های ۱۰ تا ۱۶)', labs: [] }),

  // ===================== PART II: CHAPTER 10 (pp. 403–445) =====================
  row({ id: 'ch10_s01', part: 'part2_mdof', ch: 10, chFa: 'ارتعاش آزاد سیستم‌های MDOF', chEn: 'Free Vibration (MDOF)', sub: '10.1', subEn: 'Systems without Damping', subFa: 'ارتعاش آزاد نامیرا و تبدیل به مسئله مقدار ویژه تعمیم‌یافته', pages: '404–406', lessonId: 'f7_ch10', links: [L_F2_DYN], prereqs: ['فصل ۹', 'دترمینان'], existing: 'پایه ۲ و ۳ طبقه در seismic_lab و DynamicsSeismicLab', needed: 'تبیین شهودی حرکت هم‌فاز مود طبیعی و استخراج معادله مشخصه', labs: ['dynamics_seismic_lab:mdof_modal_rayleigh'], stLesson: 'existing_partial' }),
  row({ id: 'ch10_s02', part: 'part2_mdof', ch: 10, chFa: 'ارتعاش آزاد سیستم‌های MDOF', chEn: 'Free Vibration (MDOF)', sub: '10.2', subEn: 'Natural Vibration Frequencies and Modes', subFa: 'فرکانس‌ها، دوره‌های تناوب و شکل مودهای طبیعی', pages: '406–408', lessonId: 'f7_ch10', links: [L_F2_DYN], prereqs: ['10.1'], existing: 'نمایش شکل مود ۳طبقه در DynamicsSeismicLab', needed: 'مثال‌های ۲طبقه، ۳طبقه و قاب با جرم‌های نامساوی + انیمیشن مودها', labs: ['dynamics_seismic_lab:mdof_modal_rayleigh'], stDiag: 'existing_partial' }),
  row({ id: 'ch10_s03', part: 'part2_mdof', ch: 10, chFa: 'ارتعاش آزاد سیستم‌های MDOF', chEn: 'Free Vibration (MDOF)', sub: '10.3', subEn: 'Modal and Spectral Matrices', subFa: 'ماتریس مودال Φ و ماتریس طیفی Ω² (رابطه KΦ = MΦΩ²)', pages: '408–409', lessonId: 'f7_ch10', links: [L_F2_DYN], prereqs: ['10.2'], existing: 'فاقد پوشش', needed: 'فرم فشرده ماتریسی و کاربرد در تحلیل مودال', labs: [] }),
  row({ id: 'ch10_s04', part: 'part2_mdof', ch: 10, chFa: 'ارتعاش آزاد سیستم‌های MDOF', chEn: 'Free Vibration (MDOF)', sub: '10.4', subEn: 'Orthogonality of Modes', subFa: 'تعامد مودهای طبیعی نسبت به ماتریس‌های جرم و سختی', pages: '409–410', lessonId: 'f7_ch10', links: [L_F2_DYN], prereqs: ['10.3'], existing: 'کنترل عددی تعامد در dynamics_seismic_engine.ts', needed: 'اثبات کامل ریاضی φ_n^T m φ_r = 0 و حالت فرکانس‌های تکراری', labs: ['dynamics_seismic_lab:mdof_modal_rayleigh'] }),
  row({ id: 'ch10_s05', part: 'part2_mdof', ch: 10, chFa: 'ارتعاش آزاد سیستم‌های MDOF', chEn: 'Free Vibration (MDOF)', sub: '10.5', subEn: 'Interpretation of Modal Orthogonality', subFa: 'تفسیر فیزیکی تعامد مودال (قضیه تقابل بتی)', pages: '410', lessonId: 'f7_ch10', links: [L_F2_DYN], prereqs: ['10.4'], existing: 'فاقد پوشش', needed: 'توضیح شهودی صفر بودن کار نیروهای اینرسی مود n روی جابه‌جایی مود r', labs: [] }),
  row({ id: 'ch10_s06', part: 'part2_mdof', ch: 10, chFa: 'ارتعاش آزاد سیستم‌های MDOF', chEn: 'Free Vibration (MDOF)', sub: '10.6', subEn: 'Normalization of Modes', subFa: 'نرمال‌سازی مودها (مقیاس بام یک، نرمال‌سازی جرمی Φ^T M Φ = I)', pages: '410–420', lessonId: 'f7_ch10', links: [L_F2_DYN], prereqs: ['10.4'], existing: 'نرمال‌سازی بام یک در DynamicsSeismicLab', needed: 'مقایسه روش‌های نرمال‌سازی و مثال‌های چندطبقه و نامتقارن', labs: ['dynamics_seismic_lab:mdof_modal_rayleigh'] }),
  row({ id: 'ch10_s07', part: 'part2_mdof', ch: 10, chFa: 'ارتعاش آزاد سیستم‌های MDOF', chEn: 'Free Vibration (MDOF)', sub: '10.7', subEn: 'Modal Expansion of Displacements', subFa: 'بسط مودال بردار تغییرمکان u = Σ φ_n q_n', pages: '420–421', lessonId: 'f7_ch10', links: [L_F2_DYN], prereqs: ['10.4'], existing: 'فاقد پوشش', needed: 'مفهوم مختصات مودال q_n و پایه هندسی فضای برداری مودها', labs: [] }),
  row({ id: 'ch10_s08', part: 'part2_mdof', ch: 10, chFa: 'ارتعاش آزاد سیستم‌های MDOF', chEn: 'Free Vibration (MDOF)', sub: '10.8', subEn: 'Solution of Free Vibration Equations: Undamped Systems', subFa: 'حل معادله ارتعاش آزاد نامیرا با شرایط اولیه u(0) و u̇(0)', pages: '421–424', lessonId: 'f7_ch10', links: [L_F2_DYN], prereqs: ['10.7'], existing: 'فاقد پوشش', needed: 'استخراج q_n(0) و q̇_n(0) و مثال پاسخ آزاد سازه دوطبقه', labs: [] }),
  row({ id: 'ch10_s09', part: 'part2_mdof', ch: 10, chFa: 'ارتعاش آزاد سیستم‌های MDOF', chEn: 'Free Vibration (MDOF)', sub: '10.9', subEn: 'Systems with Damping', subFa: 'ارتعاش آزاد سیستم‌های MDOF میرا (کلاسیک در برابر غیرکلاسیک)', pages: '424–425', lessonId: 'f7_ch10', links: [L_F2_DYN], prereqs: ['10.8'], existing: 'فاقد پوشش', needed: 'شرط قطری‌شدن ماتریس C = Φ^T c Φ', labs: [] }),
  row({ id: 'ch10_s10', part: 'part2_mdof', ch: 10, chFa: 'ارتعاش آزاد سیستم‌های MDOF', chEn: 'Free Vibration (MDOF)', sub: '10.10', subEn: 'Solution of Free Vibration Equations: Classically Damped Systems', subFa: 'حل ارتعاش آزاد سیستم‌های با میرایی کلاسیک', pages: '425–428', lessonId: 'f7_ch10', links: [L_F2_DYN], prereqs: ['10.9', '2.2'], existing: 'فاقد پوشش', needed: 'حل نامتداخل N معادله SDOF میرا و مثال عددی', labs: [] }),
  row({ id: 'ch10_s11', part: 'part2_mdof', ch: 10, chFa: 'ارتعاش آزاد سیستم‌های MDOF', chEn: 'Free Vibration (MDOF)', sub: '10.11', subEn: 'Solution Methods for the Eigenvalue Problem', subFa: 'مرور روش‌های عددی حل مسئله مقدار ویژه (تکرار برداری، زیرفضا، لانچوس، QR)', pages: '428–429', lessonId: 'f7_ch10', links: [L_F2_DYN], prereqs: ['10.2'], existing: 'ژاکوبی ۳×۳ در dynamics_seismic_engine.ts', needed: 'مقایسه کاربردی روش‌ها برای سازه‌های بزرگ', labs: [] }),
  row({ id: 'ch10_s12', part: 'part2_mdof', ch: 10, chFa: 'ارتعاش آزاد سیستم‌های MDOF', chEn: 'Free Vibration (MDOF)', sub: '10.12', subEn: 'Rayleigh’s Quotient', subFa: 'خارج‌قسمت ریلی در سیستم‌های MDOF و خاصیت ایستایی', pages: '430', lessonId: 'f7_ch10', links: [], prereqs: ['8.5', '10.4'], existing: 'فاقد پوشش', needed: 'اثبات کران ω₁² ≤ R(x) ≤ ω_N²', labs: [] }),
  row({ id: 'ch10_s13', part: 'part2_mdof', ch: 10, chFa: 'ارتعاش آزاد سیستم‌های MDOF', chEn: 'Free Vibration (MDOF)', sub: '10.13', subEn: 'Inverse Vector Iteration Method', subFa: 'روش تکرار بردار معکوس و جاروب‌کردن مودها (Sweeping)', pages: '430–435', lessonId: 'f7_ch10', links: [], prereqs: ['10.12'], existing: 'فاقد پوشش', needed: 'الگوریتم همگرایی به مود اول و استخراج مودهای بعدی با ماتریس جاروب', labs: [] }),
  row({ id: 'ch10_s14', part: 'part2_mdof', ch: 10, chFa: 'ارتعاش آزاد سیستم‌های MDOF', chEn: 'Free Vibration (MDOF)', sub: '10.14', subEn: 'Vector Iteration with Shifts: Preferred Procedure', subFa: 'تکرار بردار با انتقال فرکانس (Shifts) برای همگرایی سریع', pages: '435–440', lessonId: 'f7_ch10', links: [], prereqs: ['10.13'], existing: 'فاقد پوشش', needed: 'الگوریتم انتقال شیفت μ و مثال عددی همگرایی سریع‌تر', labs: [] }),
  row({ id: 'ch10_s15', part: 'part2_mdof', ch: 10, chFa: 'ارتعاش آزاد سیستم‌های MDOF', chEn: 'Free Vibration (MDOF)', sub: '10.15', subEn: 'Transformation of kφ = ω²mφ to the Standard Form', subFa: 'تبدیل مسئله مقدار ویژه تعمیم‌یافته به فرم استاندارد (تجزیه چولسکی)', pages: '440–441', lessonId: 'f7_ch10', links: [L_F2_MAT], prereqs: ['10.11'], existing: 'نرمال‌سازی جرم قطری در dynamics_seismic_engine.ts', needed: 'فرم کلی چولسکی برای ماتریس جرم غیرقطری (سازگار)', labs: [] }),

  // ===================== PART II: CHAPTER 11 (pp. 447–466) =====================
  row({ id: 'ch11_s01', part: 'part2_mdof', ch: 11, chFa: 'میرایی در سازه‌ها', chEn: 'Damping in Structures', sub: '11.1', subEn: 'Vibration Properties of Millikan Library Building', subFa: 'خواص ارتعاشی آزمایشگاهی ساختمان کتابخانه میلیکان (ارتعاش اجباری و زلزله)', pages: '447–451', lessonId: 'f7_ch11', links: [L_F2_DYN], prereqs: ['فصل ۳ و ۱۰'], existing: 'فاقد پوشش', needed: 'درس‌آموخته‌های آزمایشگاهی افزایش میرایی و کاهش فرکانس با افزایش دامنه حرکت', labs: [] }),
  row({ id: 'ch11_s02', part: 'part2_mdof', ch: 11, chFa: 'میرایی در سازه‌ها', chEn: 'Damping in Structures', sub: '11.2', subEn: 'Estimating Modal Damping Ratios', subFa: 'برآورد نسبت‌های میرایی مودال توصیه‌شده (جدول نیومارک–هال برای فولاد/بتن)', pages: '452–454', lessonId: 'f7_ch11', links: [L_F2_DYN, L_F5_RC, L_F6_ST], prereqs: ['11.1'], existing: 'اشاره کوتاه به ۵٪ در f7_dynamics', needed: 'جدول کامل نسبت‌های میرایی بر حسب سطح تنش و نوع سازه', labs: [] }),
  row({ id: 'ch11_s03', part: 'part2_mdof', ch: 11, chFa: 'میرایی در سازه‌ها', chEn: 'Damping in Structures', sub: '11.3', subEn: 'Damping Matrix', subFa: 'چرایی و نحوه تشکیل ماتریس میرایی c', pages: '454–455', lessonId: 'f7_ch11', links: [L_F2_DYN], prereqs: ['11.2'], existing: 'فاقد پوشش', needed: 'تفاوت تعیین ζ_n در تحلیل مودال با نیاز به ماتریس c در تحلیل غیرخطی/غیرکلاسیک', labs: [] }),
  row({ id: 'ch11_s04', part: 'part2_mdof', ch: 11, chFa: 'میرایی در سازه‌ها', chEn: 'Damping in Structures', sub: '11.4', subEn: 'Classical Damping Matrix', subFa: 'ماتریس میرایی کلاسیک (ریلی، سری کاگی و برهم‌نهی ماتریس‌های میرایی مودال)', pages: '455–464', lessonId: 'f7_ch11', links: [L_F2_DYN], prereqs: ['11.3', '10.4'], existing: 'میرایی ریلی ۲ مودی در DynamicsSeismicLab', needed: 'استخراج ریلی a_0, a_1، سری کاگی، برهم‌نهی مودال و هشدار خطای ریلی در مودهای بالا', labs: ['dynamics_seismic_lab:mdof_modal_rayleigh'], stLesson: 'existing_partial', stDiag: 'existing_partial' }),
  row({ id: 'ch11_s05', part: 'part2_mdof', ch: 11, chFa: 'میرایی در سازه‌ها', chEn: 'Damping in Structures', sub: '11.5', subEn: 'Nonclassical Damping Matrix', subFa: 'ماتریس میرایی غیرکلاسیک (اندرکنش خاک–سازه، میراگرهای تکمیلی و جداسازی پایه)', pages: '464–466', lessonId: 'f7_ch11', links: [L_F3_SSI, L_F6_ST], prereqs: ['11.4'], existing: 'فاقد پوشش', needed: 'تشکیل ماتریس c از زیرسازه‌ها با میرایی متفاوت و اتصال به فصل ۱۴', labs: [] }),

  // ===================== PART II: CHAPTER 12 (pp. 467–512) =====================
  row({ id: 'ch12_s01', part: 'part2_mdof', ch: 12, chFa: 'تحلیل دینامیکی و پاسخ سیستم‌های خطی', chEn: 'Dynamic Analysis and Response of Linear Systems', sub: '12.1', subEn: 'Analysis of Two-DOF Systems Without Damping', subFa: 'تحلیل پاسخ هارمونیک سیستم ۲ درجه آزادی نامیرا', pages: '467–470', lessonId: 'f7_ch12', links: [L_F2_DYN], prereqs: ['فصل ۳ و ۱۰'], existing: 'فاقد پوشش', needed: 'استخراج توابع پاسخ فرکانسی دوطبقه و دو قله تشدید', labs: [] }),
  row({ id: 'ch12_s02', part: 'part2_mdof', ch: 12, chFa: 'تحلیل دینامیکی و پاسخ سیستم‌های خطی', chEn: 'Dynamic Analysis and Response of Linear Systems', sub: '12.2', subEn: 'Vibration Absorber or Tuned Mass Damper', subFa: 'جاذب ارتعاش و میراگر جرمی تنظیم‌شده (TMD)', pages: '470–472', lessonId: 'f7_ch12', links: [L_F11_TL], prereqs: ['12.1'], existing: 'فاقد پوشش', needed: 'تنظیم فرکانس TMD روی فرکانس سازه اصلی و مثال برج تایپه/سیتی‌کورپ', labs: ['chopra_advanced_studio:tmd_modal'] }),
  row({ id: 'ch12_s03', part: 'part2_mdof', ch: 12, chFa: 'تحلیل دینامیکی و پاسخ سیستم‌های خطی', chEn: 'Dynamic Analysis and Response of Linear Systems', sub: '12.3', subEn: 'Modal Equations for Undamped Systems', subFa: 'معادلات مودال نامتداخل برای سیستم‌های نامیرا', pages: '472–475', lessonId: 'f7_ch12', links: [L_F2_DYN], prereqs: ['10.7'], existing: 'اشاره کوتاه در f2_structural_dynamics', needed: 'استخراج M_n q̈_n + K_n q_n = P_n(t)', labs: [] }),
  row({ id: 'ch12_s04', part: 'part2_mdof', ch: 12, chFa: 'تحلیل دینامیکی و پاسخ سیستم‌های خطی', chEn: 'Dynamic Analysis and Response of Linear Systems', sub: '12.4', subEn: 'Modal Equations for Damped Systems', subFa: 'معادلات مودال برای سیستم‌های با میرایی کلاسیک', pages: '475–476', lessonId: 'f7_ch12', links: [L_F2_DYN], prereqs: ['12.3', '11.4'], existing: 'فاقد پوشش', needed: 'معادله q̈_n + 2ζ_n ω_n q̇_n + ω_n² q_n = P_n(t)/M_n', labs: [] }),
  row({ id: 'ch12_s05', part: 'part2_mdof', ch: 12, chFa: 'تحلیل دینامیکی و پاسخ سیستم‌های خطی', chEn: 'Dynamic Analysis and Response of Linear Systems', sub: '12.5', subEn: 'Displacement Response', subFa: 'پاسخ تغییرمکان از ترکیب سهم مودها u(t) = Σ φ_n q_n(t)', pages: '476–477', lessonId: 'f7_ch12', links: [L_F2_DYN], prereqs: ['12.4'], existing: 'فاقد پوشش', needed: 'روند بازگشت از مختصات مودال به تغییرمکان طبقات', labs: [] }),
  row({ id: 'ch12_s06', part: 'part2_mdof', ch: 12, chFa: 'تحلیل دینامیکی و پاسخ سیستم‌های خطی', chEn: 'Dynamic Analysis and Response of Linear Systems', sub: '12.6', subEn: 'Element Forces', subFa: 'محاسبه نیروهای اعضا در تحلیل مودال', pages: '477', lessonId: 'f7_ch12', links: [L_F2_DYN], prereqs: ['12.5'], existing: 'فاقد پوشش', needed: 'دو روش: از تغییرمکان u(t) یا از نیروهای استاتیکی معادل مودال', labs: [] }),
  row({ id: 'ch12_s07', part: 'part2_mdof', ch: 12, chFa: 'تحلیل دینامیکی و پاسخ سیستم‌های خطی', chEn: 'Dynamic Analysis and Response of Linear Systems', sub: '12.7', subEn: 'Modal Analysis: Summary', subFa: 'جمع‌بندی گام‌به‌گام روند تحلیل مودال با مثال کامل', pages: '477–482', lessonId: 'f7_ch12', links: [L_F2_DYN], prereqs: ['12.6'], existing: 'فاقد پوشش', needed: 'مثال کامل ساختمان دوطبقه تحت نیروی پله‌ای و هارمونیک', labs: [] }),
  row({ id: 'ch12_s08', part: 'part2_mdof', ch: 12, chFa: 'تحلیل دینامیکی و پاسخ سیستم‌های خطی', chEn: 'Dynamic Analysis and Response of Linear Systems', sub: '12.8', subEn: 'Modal Expansion of Excitation Vector p(t) = s p(t)', subFa: 'بسط مودال بردار توزیع فضایی نیرو s = Σ s_n', pages: '482–486', lessonId: 'f7_ch12', links: [], prereqs: ['12.7'], existing: 'فاقد پوشش', needed: 'مفهوم کلیدی چوپرا: تجزیه فضایی بار به سهم‌های مودال s_n = Γ_n m φ_n', labs: [] }),
  row({ id: 'ch12_s09', part: 'part2_mdof', ch: 12, chFa: 'تحلیل دینامیکی و پاسخ سیستم‌های خطی', chEn: 'Dynamic Analysis and Response of Linear Systems', sub: '12.9', subEn: 'Modal Analysis for p(t) = s p(t)', subFa: 'تحلیل مودال برای بارهای تفکیک‌پذیر فضایی–زمانی', pages: '486–487', lessonId: 'f7_ch12', links: [], prereqs: ['12.8'], existing: 'فاقد پوشش', needed: 'تفسیر پاسخ هر مود = پاسخ استاتیکی مودال × ضریب پاسخ دینامیکی SDOF', labs: [] }),
  row({ id: 'ch12_s10', part: 'part2_mdof', ch: 12, chFa: 'تحلیل دینامیکی و پاسخ سیستم‌های خطی', chEn: 'Dynamic Analysis and Response of Linear Systems', sub: '12.10', subEn: 'Modal Contribution Factors', subFa: 'ضرایب مشارکت مودال r̄_n (وابسته به کمیت پاسخ و مستقل از تاریخچه زمانی)', pages: '487–489', lessonId: 'f7_ch12', links: [], prereqs: ['12.9'], existing: 'فاقد پوشش', needed: 'اثبات Σ r̄_n = 1 و تفاوت r̄_n برای برش پایه در برابر تغییرمکان بام', labs: [] }),
  row({ id: 'ch12_s11', part: 'part2_mdof', ch: 12, chFa: 'تحلیل دینامیکی و پاسخ سیستم‌های خطی', chEn: 'Dynamic Analysis and Response of Linear Systems', sub: '12.11', subEn: 'Modal Responses and Required Number of Modes', subFa: 'سهم مودها و معیار تعیین تعداد مود لازم در تحلیل', pages: '489–496', lessonId: 'f7_ch12', links: [], prereqs: ['12.10'], existing: 'فاقد پوشش', needed: 'توضیح دلیل نیاز به مودهای بیشتر برای نیروهای اعضا نسبت به تغییرمکان', labs: [] }),
  row({ id: 'ch12_s12', part: 'part2_mdof', ch: 12, chFa: 'تحلیل دینامیکی و پاسخ سیستم‌های خطی', chEn: 'Dynamic Analysis and Response of Linear Systems', sub: '12.12', subEn: 'Static Correction Method', subFa: 'روش تصحیح استاتیکی برای جبران خطای برش مودهای بالا', pages: '496–499', lessonId: 'f7_ch12', links: [L_F2_DYN], prereqs: ['12.11'], existing: 'فاقد پوشش', needed: 'استخراج پاسخ شبه‌استاتیکی مودهای حذف‌شده و مثال عددی', labs: [] }),
  row({ id: 'ch12_s13', part: 'part2_mdof', ch: 12, chFa: 'تحلیل دینامیکی و پاسخ سیستم‌های خطی', chEn: 'Dynamic Analysis and Response of Linear Systems', sub: '12.13', subEn: 'Mode Acceleration Superposition Method', subFa: 'روش برهم‌نهی شتاب مود (همگرایی سریع‌تر نیروهای داخلی)', pages: '499–500', lessonId: 'f7_ch12', links: [L_F2_DYN], prereqs: ['12.12'], existing: 'فاقد پوشش', needed: 'تبدیل معادله به جمله استاتیکی + اصلاحات اینرسی و میرایی مودها', labs: [] }),
  row({ id: 'ch12_s14', part: 'part2_mdof', ch: 12, chFa: 'تحلیل دینامیکی و پاسخ سیستم‌های خطی', chEn: 'Dynamic Analysis and Response of Linear Systems', sub: '12.14', subEn: 'Mode Acceleration Superposition Method: Arbitrary Excitation', subFa: 'تعمیم روش شتاب مود به تحریک دلخواه (سکوهای دریایی و بار موج)', pages: '500–503', lessonId: 'f7_ch12', links: [{ facultyId: 'fac11', lessonId: 'f11_offshore', relationFa: 'کاربرد بار امواج روی سکوهای دریایی', direction: 'application' }], prereqs: ['12.13'], existing: 'فاقد پوشش', needed: 'فرمول‌بندی جدید ویرایش چهارم برای p(t) غیرتفکیک‌پذیر', labs: [] }),

  // ===================== PART II: CHAPTER 13 (pp. 513–615) =====================
  row({ id: 'ch13_s01', part: 'part2_mdof', ch: 13, chFa: 'تحلیل زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Analysis of Linear Systems', sub: '13.1', subEn: 'Modal Analysis (Earthquake RHA)', subFa: 'تحلیل تاریخچه پاسخ زلزله به روش مودال (Γ_n، L_n، M_n* و h_n*)', pages: '514–520', lessonId: 'f7_ch13', links: [L_F2_SEIS], prereqs: ['فصل ۶، ۹، ۱۲'], existing: 'محاسبه Γ_n و M_n* در seismic_lab و DynamicsSeismicLab', needed: 'استخراج کامل نیروهای استاتیکی معادل مودال، جرم مؤثر M_n* و ارتفاع مؤثر h_n*', labs: ['dynamics_seismic_lab:mdof_modal_rayleigh'], stLesson: 'existing_partial' }),
  row({ id: 'ch13_s02', part: 'part2_mdof', ch: 13, chFa: 'تحلیل زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Analysis of Linear Systems', sub: '13.2', subEn: 'Multistory Buildings with Symmetric Plan (RHA)', subFa: 'تاریخچه پاسخ ساختمان‌های چندطبقه با پلان متقارن (دریفت، برش و لنگر طبقات)', pages: '520–540', lessonId: 'f7_ch13', links: [L_F2_SEIS], prereqs: ['13.1'], existing: 'مرور مقدماتی در f7_modal_spec', needed: 'مثال کامل قاب برشی ۵طبقه و قاب خمشی، معیار ۹۰٪ جرم مؤثر', labs: ['dynamics_seismic_lab:mdof_modal_rayleigh'] }),
  row({ id: 'ch13_s03', part: 'part2_mdof', ch: 13, chFa: 'تحلیل زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Analysis of Linear Systems', sub: '13.3', subEn: 'Multistory Buildings with Unsymmetric Plan (RHA)', subFa: 'تاریخچه پاسخ ساختمان‌های با پلان نامتقارن (مودهای کوپل‌شده انتقالی–پیچشی)', pages: '540–551', lessonId: 'f7_ch13', links: [L_F2_SEIS], prereqs: ['9.5', '9.6', '13.2'], existing: 'فاقد پوشش', needed: 'گشتاور پیچشی مودال، توزیع برش بین قاب‌های لبه نرم و صلب', labs: [] }),
  row({ id: 'ch13_s04', part: 'part2_mdof', ch: 13, chFa: 'تحلیل زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Analysis of Linear Systems', sub: '13.4', subEn: 'Torsional Response of Symmetric-Plan Buildings', subFa: 'پاسخ پیچشی ساختمان‌های با پلان متقارن (تحریک چرخشی زمین)', pages: '551–555', lessonId: 'f7_ch13', links: [L_F2_SEIS], prereqs: ['13.3'], existing: 'فاقد پوشش', needed: 'دلیل پیچش اتفاقی و اثر موج‌های سطحی بر ساختمان‌های متقارن', labs: [] }),
  row({ id: 'ch13_s05', part: 'part2_mdof', ch: 13, chFa: 'تحلیل زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Analysis of Linear Systems', sub: '13.5', subEn: 'Response Analysis for Multiple Support Excitation', subFa: 'تحلیل پاسخ زلزله تحت تحریک چندتکیه‌گاهی (پل‌ها)', pages: '555–561', lessonId: 'f7_ch13', links: [L_F11_BR], prereqs: ['9.7', '13.1'], existing: 'فاقد پوشش', needed: 'جمع پاسخ شبه‌استاتیکی و مودال دینامیکی روی پل دودهانه‌ای', labs: [] }),
  row({ id: 'ch13_s06', part: 'part2_mdof', ch: 13, chFa: 'تحلیل زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Analysis of Linear Systems', sub: '13.6', subEn: 'Structural Idealization and Earthquake Response', subFa: 'اثر فرضیات مدل‌سازی سازه‌ای (صلبیت تیرها، تغییرشکل محوری و برشی) بر پاسخ', pages: '561–562', lessonId: 'f7_ch13', links: [L_F2_SEIS], prereqs: ['13.2'], existing: 'فاقد پوشش', needed: 'مقایسه قاب برشی در برابر قاب واقعی با چرخش گره‌ها', labs: [] }),
  row({ id: 'ch13_s07', part: 'part2_mdof', ch: 13, chFa: 'تحلیل زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Analysis of Linear Systems', sub: '13.7', subEn: 'Peak Response from Earthquake Response Spectrum', subFa: 'تحلیل طیف پاسخ (RSA) و قواعد ترکیب مودال ABSSUM، SRSS و CQC (درکیورقیان)', pages: '562–567', lessonId: 'f7_ch13', links: [L_F2_SEIS], prereqs: ['6.7', '13.1'], existing: 'پیاده‌سازی SRSS و CQC در DynamicsSeismicLab و f7_modal_spec', needed: 'استخراج ضریب همبستگی ρ_in، مقایسه با تاریخچه زمانی، هشدار مودهای نزدیک', labs: ['dynamics_seismic_lab:mdof_modal_rayleigh'], stLesson: 'existing_partial', stDiag: 'existing_partial' }),
  row({ id: 'ch13_s08', part: 'part2_mdof', ch: 13, chFa: 'تحلیل زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Analysis of Linear Systems', sub: '13.8', subEn: 'Multistory Buildings with Symmetric Plan (RSA)', subFa: 'تحلیل طیف پاسخ ساختمان‌های چندطبقه متقارن (خطای ترکیب نیروهای مودال)', pages: '567–579', lessonId: 'f7_ch13', links: [L_F2_SEIS], prereqs: ['13.7'], existing: 'مثال پایه ۲ و ۳ طبقه در seismic_lab و DynamicsSeismicLab', needed: 'نکته بسیار مهم امتحانی: ترکیب کمیت نهایی (برش/لنگر)، نه نیروهای استاتیکی طبقات', labs: ['dynamics_seismic_lab:mdof_modal_rayleigh'] }),
  row({ id: 'ch13_s09', part: 'part2_mdof', ch: 13, chFa: 'تحلیل زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Analysis of Linear Systems', sub: '13.9', subEn: 'Multistory Buildings with Unsymmetric Plan (RSA)', subFa: 'تحلیل طیف پاسخ ساختمان‌های با پلان نامتقارن (ضرورت CQC)', pages: '579–587', lessonId: 'f7_ch13', links: [L_F2_SEIS], prereqs: ['13.3', '13.7'], existing: 'فاقد پوشش', needed: 'مثال مقایسه خطای فاحش SRSS و دقت CQC در مودهای کوپل‌شده نزدیک', labs: [] }),
  row({ id: 'ch13_s10', part: 'part2_mdof', ch: 13, chFa: 'تحلیل زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Analysis of Linear Systems', sub: '13.10', subEn: 'A Response-Spectrum-Based Envelope for Simultaneous Responses', subFa: 'پوش طیف‌پاسخ برای نیروهای هم‌زمان (بیضی/بیضی‌گون برهم‌کنش P–M)', pages: '587–595', lessonId: 'f7_ch13', links: [L_F5_RC, L_F6_ST], prereqs: ['13.7'], existing: 'فاقد پوشش', needed: 'مبحث جدید ویرایش چهارم: محاسبه پوش هم‌زمان نیرو محوری و لنگر ستون‌ها', labs: [] }),
  row({ id: 'ch13_s11', part: 'part2_mdof', ch: 13, chFa: 'تحلیل زلزله‌ای سیستم‌های خطی', chEn: 'Earthquake Analysis of Linear Systems', sub: '13.11', subEn: 'Response to Multicomponent Ground Motion', subFa: 'پاسخ به حرکت چندمؤلفه‌ای زمین (قواعد SRSS، ۳۰٪/۴۰٪ و CQC3)', pages: '595–601', lessonId: 'f7_ch13', links: [L_F2_SEIS], prereqs: ['13.7'], existing: 'فاقد پوشش', needed: 'مبحث جدید ویرایش چهارم: ترکیب مؤلفه‌های متعامد افقی و زاویه بحرانی CQC3', labs: [] }),

  // ===================== PART II: CHAPTER 14 (pp. 617–655) =====================
  row({ id: 'ch14_s01', part: 'part2_mdof', ch: 14, chFa: 'تحلیل سیستم‌های خطی با میرایی غیرکلاسیک', chEn: 'Analysis of Nonclassically Damped Linear Systems', sub: '14.1–14.4', subEn: 'Classically Damped Systems: Reformulation (14.1–14.4)', subFa: 'بخش A: بازفرمول‌بندی سیستم‌های با میرایی کلاسیک (فرکانس، ارتعاش آزاد، ضربه و زلزله)', pages: '618–622', lessonId: 'f7_ch14', links: [L_F2_DYN], prereqs: ['فصل ۱۰، ۱۱ و ۱۳'], existing: 'فاقد پوشش', needed: 'بازنویسی پاسخ کلاسیک در قالب آماده تعمیم به فضای حالت مرتبه اول', labs: [] }),
  row({ id: 'ch14_s05', part: 'part2_mdof', ch: 14, chFa: 'تحلیل سیستم‌های خطی با میرایی غیرکلاسیک', chEn: 'Analysis of Nonclassically Damped Linear Systems', sub: '14.5', subEn: 'Natural Vibration Frequencies and Modes (Complex)', subFa: 'معادله فضای حالت 2N×2N و مقادیر و بردارهای ویژه مختلط (λ_n, ψ_n)', pages: '622–623', lessonId: 'f7_ch14', links: [L_F3_SSI], prereqs: ['14.1–14.4', 'اعداد مختلط'], existing: 'فاقد پوشش', needed: 'معادله A q̇ + B q = P، زوج‌های مزدوج مختلط و تفسیر اختلاف فاز طبقات', labs: ['chopra_advanced_studio:nonclassical_state_space'] }),
  row({ id: 'ch14_s06', part: 'part2_mdof', ch: 14, chFa: 'تحلیل سیستم‌های خطی با میرایی غیرکلاسیک', chEn: 'Analysis of Nonclassically Damped Linear Systems', sub: '14.6', subEn: 'Orthogonality of Modes (State Space)', subFa: 'تعامد مودهای مختلط نسبت به ماتریس‌های A و B', pages: '623–627', lessonId: 'f7_ch14', links: [], prereqs: ['14.5'], existing: 'فاقد پوشش', needed: 'اثبات تعامد در فضای 2Nبعدی و مثال دوطبقه غیرکلاسیک', labs: [] }),
  row({ id: 'ch14_s07', part: 'part2_mdof', ch: 14, chFa: 'تحلیل سیستم‌های خطی با میرایی غیرکلاسیک', chEn: 'Analysis of Nonclassically Damped Linear Systems', sub: '14.7', subEn: 'Free Vibration (Nonclassically Damped)', subFa: 'ارتعاش آزاد سیستم با میرایی غیرکلاسیک (مودهای غیرایستا/موج رونده)', pages: '627–632', lessonId: 'f7_ch14', links: [], prereqs: ['14.6'], existing: 'فاقد پوشش', needed: 'پاسخ حقیقی از ترکیب جفت‌های مزدوج و نمایش انیمیشن اختلاف فاز طبقات', labs: ['chopra_advanced_studio:nonclassical_state_space'] }),
  row({ id: 'ch14_s08', part: 'part2_mdof', ch: 14, chFa: 'تحلیل سیستم‌های خطی با میرایی غیرکلاسیک', chEn: 'Analysis of Nonclassically Damped Linear Systems', sub: '14.8', subEn: 'Unit Impulse Response', subFa: 'پاسخ به ضربه واحد در سیستم غیرکلاسیک', pages: '632–636', lessonId: 'f7_ch14', links: [], prereqs: ['14.7'], existing: 'فاقد پوشش', needed: 'استخراج پاسخ ضربه واحد در فضای حالت', labs: [] }),
  row({ id: 'ch14_s09', part: 'part2_mdof', ch: 14, chFa: 'تحلیل سیستم‌های خطی با میرایی غیرکلاسیک', chEn: 'Analysis of Nonclassically Damped Linear Systems', sub: '14.9', subEn: 'Earthquake Response (RHA)', subFa: 'پاسخ تاریخچه زمانی زلزله با ضرایب مودال D_n و V_n', pages: '636–638', lessonId: 'f7_ch14', links: [L_F3_SSI, L_F6_ST], prereqs: ['14.8'], existing: 'فاقد پوشش', needed: 'فرمول بسته پاسخ بر حسب پاسخ تغییرمکان و سرعت SDOFهای معادل', labs: ['chopra_advanced_studio:nonclassical_state_space'] }),
  row({ id: 'ch14_s10', part: 'part2_mdof', ch: 14, chFa: 'تحلیل سیستم‌های خطی با میرایی غیرکلاسیک', chEn: 'Analysis of Nonclassically Damped Linear Systems', sub: '14.10', subEn: 'Systems with Real-Valued Eigenvalues', subFa: 'سیستم‌های با مقادیر ویژه حقیقی (حالت‌های فوق‌بحرانی در میراگرهای سنگین)', pages: '638–646', lessonId: 'f7_ch14', links: [], prereqs: ['14.9'], existing: 'فاقد پوشش', needed: 'تحلیل سیستم با میراگر ویسکوز قوی که مود فوق‌میرا ایجاد می‌کند', labs: [] }),
  row({ id: 'ch14_s11', part: 'part2_mdof', ch: 14, chFa: 'تحلیل سیستم‌های خطی با میرایی غیرکلاسیک', chEn: 'Analysis of Nonclassically Damped Linear Systems', sub: '14.11', subEn: 'Response Spectrum Analysis (Nonclassical)', subFa: 'تحلیل طیف پاسخ برای سیستم‌های با میرایی غیرکلاسیک (CCQC)', pages: '646–647', lessonId: 'f7_ch14', links: [], prereqs: ['14.9', '13.7'], existing: 'فاقد پوشش', needed: 'معرفی قاعده ترکیب مودال تعمیم‌یافته و کاربرد در جداسازی/میراگر', labs: [] }),
  row({ id: 'ch14_s12', part: 'part2_mdof', ch: 14, chFa: 'تحلیل سیستم‌های خطی با میرایی غیرکلاسیک', chEn: 'Analysis of Nonclassically Damped Linear Systems', sub: '14.12', subEn: 'Summary', subFa: 'جمع‌بندی مقایسه تحلیل میرایی کلاسیک و غیرکلاسیک', pages: '647–648', lessonId: 'f7_ch14', links: [], prereqs: ['14.11'], existing: 'فاقد پوشش', needed: 'جدول مقایسه نهایی و شرایط مجاز بودن تقریب صرف‌نظر از عناصر غیرقطری', labs: [] }),
  row({ id: 'ch14_app14', part: 'part2_mdof', ch: 14, chFa: 'تحلیل سیستم‌های خطی با میرایی غیرکلاسیک', chEn: 'Analysis of Nonclassically Damped Linear Systems', sub: 'Appendix 14', subEn: 'Derivations (A14.1–A14.7)', subFa: 'ضمیمه ۱۴: اثبات‌های کامل ریاضی فصل ۱۴ (A14.1 تا A14.7)', pages: '648–654', lessonId: 'f7_ch14', links: [], prereqs: ['14.5–14.10'], existing: 'فاقد پوشش', needed: 'اثبات‌های مرحله‌به‌مرحله تعامد، تبدیل مختلط به حقیقی و پاسخ زلزله', labs: [] }),

  // ===================== PART II: CHAPTER 15 (pp. 657–672) =====================
  row({ id: 'ch15_s01', part: 'part2_mdof', ch: 15, chFa: 'کاهش درجات آزادی', chEn: 'Reduction of Degrees of Freedom', sub: '15.1', subEn: 'Kinematic Constraints', subFa: 'قیود سینماتیکی (دیافراگم صلب، ستون محوری صلب و قید برشی)', pages: '658–659', lessonId: 'f7_ch15', links: [L_F2_MAT], prereqs: ['فصل ۹'], existing: 'فاقد پوشش', needed: 'ماتریس تبدیل قید u = T u_r و اثر آن بر حجم محاسبات', labs: [] }),
  row({ id: 'ch15_s02', part: 'part2_mdof', ch: 15, chFa: 'کاهش درجات آزادی', chEn: 'Reduction of Degrees of Freedom', sub: '15.2', subEn: 'Mass Lumping in Selected DOFs', subFa: 'تمرکز جرم در درجات آزادی منتخب و تراکم استاتیکی', pages: '659', lessonId: 'f7_ch15', links: [L_F2_MAT], prereqs: ['9.3'], existing: 'فاقد پوشش', needed: 'محدودیت تمرکز جرم و انتخاب صحیح DOFهای اصلی', labs: [] }),
  row({ id: 'ch15_s03', part: 'part2_mdof', ch: 15, chFa: 'کاهش درجات آزادی', chEn: 'Reduction of Degrees of Freedom', sub: '15.3', subEn: 'Rayleigh–Ritz Method', subFa: 'روش ریلی–ریتز (تقلیل مسئله N×N به J×J با بردارهای ریتز Ψ)', pages: '659–663', lessonId: 'f7_ch15', links: [L_F2_MAT], prereqs: ['8.5', 'فصل ۱۰'], existing: 'فاقد پوشش', needed: 'استخراج k̃ = Ψ^T k Ψ و m̃ = Ψ^T m Ψ، کران بالا و مثال ۵طبقه→۲DOF', labs: ['chopra_advanced_studio:ritz_fem_dynamics'] }),
  row({ id: 'ch15_s04', part: 'part2_mdof', ch: 15, chFa: 'کاهش درجات آزادی', chEn: 'Reduction of Degrees of Freedom', sub: '15.4', subEn: 'Selection of Ritz Vectors', subFa: 'انتخاب بردارهای ریتز و الگوریتم بردارهای ریتز وابسته به بار (LDR)', pages: '663–668', lessonId: 'f7_ch15', links: [L_F2_MAT], prereqs: ['15.3'], existing: 'فاقد پوشش', needed: 'الگوریتم گرام–اشمیت وزندار ویلسون و برتری LDR بر مودهای ویژه در بارهای موضعی', labs: ['chopra_advanced_studio:ritz_fem_dynamics'] }),
  row({ id: 'ch15_s05', part: 'part2_mdof', ch: 15, chFa: 'کاهش درجات آزادی', chEn: 'Reduction of Degrees of Freedom', sub: '15.5', subEn: 'Dynamic Analysis Using Ritz Vectors', subFa: 'تحلیل دینامیکی با بردارهای ریتز (تصحیح استاتیکی خودکار)', pages: '668–671', lessonId: 'f7_ch15', links: [L_F2_DYN], prereqs: ['15.4', '12.12'], existing: 'فاقد پوشش', needed: 'توضیح دلیل توصیه Ritz Vectors در ETABS و SAP2000', labs: [] }),

  // ===================== PART II: CHAPTER 16 (pp. 673–696) =====================
  row({ id: 'ch16_s01', part: 'part2_mdof', ch: 16, chFa: 'ارزیابی عددی پاسخ دینامیکی MDOF', chEn: 'Numerical Evaluation of Dynamic Response (MDOF)', sub: '16.1', subEn: 'Time-Stepping Methods', subFa: 'تعمیم روش‌های گام‌زمانی به سیستم‌های MDOF (ضرورت در غیرکلاسیک و غیرخطی)', pages: '673–675', lessonId: 'f7_ch16', links: [L_F2_SEIS, L_F2_NL], prereqs: ['فصل ۵ و ۹'], existing: 'فاقد پوشش', needed: 'شرایط پایداری بر پایه کوچک‌ترین دوره تناوب T_N و انتخاب Δt', labs: ['chopra_advanced_studio:numerical_methods'] }),
  row({ id: 'ch16_s02', part: 'part2_mdof', ch: 16, chFa: 'ارزیابی عددی پاسخ دینامیکی MDOF', chEn: 'Numerical Evaluation of Dynamic Response (MDOF)', sub: '16.2', subEn: 'Linear Systems with Nonclassical Damping', subFa: 'روش تفاضل مرکزی و روش نیومارک ماتریسی برای سیستم‌های غیرکلاسیک خطی', pages: '675–681', lessonId: 'f7_ch16', links: [L_F2_SEIS], prereqs: ['16.1', '11.5'], existing: 'فاقد پوشش', needed: 'الگوریتم ماتریسی k̂ Δu = Δp̂ و مقایسه با حل فصل ۱۴', labs: ['chopra_advanced_studio:numerical_methods'] }),
  row({ id: 'ch16_s03', part: 'part2_mdof', ch: 16, chFa: 'ارزیابی عددی پاسخ دینامیکی MDOF', chEn: 'Numerical Evaluation of Dynamic Response (MDOF)', sub: '16.3', subEn: 'Nonlinear Systems (CD, Newmark-NR & Pushover)', subFa: 'سیستم‌های MDOF غیرخطی: تفاضل مرکزی، نیومارک–نیوتن رافسون و تحلیل استاتیکی غیرخطی (پوش‌آور)', pages: '681–694', lessonId: 'f7_ch16', links: [L_F2_NL, L_F5_RC, L_F6_ST], prereqs: ['16.2', '5.7'], existing: 'مفهوم پوش‌آور در StabilityNonlinearLab', needed: 'الگوریتم یکپارچه ویرایش ۴ برای NRHA و پوش‌آور و معیارهای همگرایی', labs: ['stability_nonlinear_lab:nonlinear_pushover'] }),

  // ===================== PART II: CHAPTER 17 (pp. 697–728) =====================
  row({ id: 'ch17_s01', part: 'part2_mdof', ch: 17, chFa: 'سیستم‌های با جرم و الاستیسیته توزیع‌شده', chEn: 'Systems with Distributed Mass and Elasticity', sub: '17.1', subEn: 'Equation of Undamped Motion: Applied Forces', subFa: 'معادله دیفرانسیل جزئی (PDE) حرکت تیر اویلر–برنولی تحت بار اعمالی', pages: '698–699', lessonId: 'f7_ch17', links: [L_F2_FEM, L_F11_TL], prereqs: ['فصل ۸', 'خمش تیر'], existing: 'فاقد پوشش', needed: 'استخراج m ∂²u/∂t² + ∂²/∂x²(EI ∂²u/∂x²) = p(x,t)', labs: [] }),
  row({ id: 'ch17_s02', part: 'part2_mdof', ch: 17, chFa: 'سیستم‌های با جرم و الاستیسیته توزیع‌شده', chEn: 'Systems with Distributed Mass and Elasticity', sub: '17.2', subEn: 'Equation of Undamped Motion: Support Excitation', subFa: 'معادله حرکت تیر پیوسته تحت تحریک تکیه‌گاهی (زلزله)', pages: '699–700', lessonId: 'f7_ch17', links: [L_F2_FEM], prereqs: ['17.1'], existing: 'فاقد پوشش', needed: 'جایگزینی p_eff(x,t) = -m(x) ü_g(t)', labs: [] }),
  row({ id: 'ch17_s03', part: 'part2_mdof', ch: 17, chFa: 'سیستم‌های با جرم و الاستیسیته توزیع‌شده', chEn: 'Systems with Distributed Mass and Elasticity', sub: '17.3', subEn: 'Natural Vibration Frequencies and Modes', subFa: 'فرکانس‌ها و مودهای طبیعی تیرهای یکنواخت (دوسرمفصل، طره‌ای و دوسرگیردار)', pages: '700–707', lessonId: 'f7_ch17', links: [L_F2_FEM, L_F11_TL], prereqs: ['17.1'], existing: 'فاقد پوشش', needed: 'حل جداسازی متغیرها، معادله فرکانس cos(βL)cosh(βL)=-1 و جدول β_n L', labs: ['chopra_advanced_studio:ritz_fem_dynamics'] }),
  row({ id: 'ch17_s04', part: 'part2_mdof', ch: 17, chFa: 'سیستم‌های با جرم و الاستیسیته توزیع‌شده', chEn: 'Systems with Distributed Mass and Elasticity', sub: '17.4', subEn: 'Modal Orthogonality', subFa: 'تعامد انتگرالی مودهای پیوسته ∫ m φ_n φ_r dx = 0', pages: '707–709', lessonId: 'f7_ch17', links: [L_F2_FEM], prereqs: ['17.3', '10.4'], existing: 'فاقد پوشش', needed: 'اثبات با انتگرال‌گیری جزءبه‌جزء و شرایط مرزی', labs: [] }),
  row({ id: 'ch17_s05', part: 'part2_mdof', ch: 17, chFa: 'سیستم‌های با جرم و الاستیسیته توزیع‌شده', chEn: 'Systems with Distributed Mass and Elasticity', sub: '17.5', subEn: 'Modal Analysis of Forced Dynamic Response', subFa: 'تحلیل مودال پاسخ اجباری تیرهای پیوسته (تغییرمکان، لنگر و برش)', pages: '709–716', lessonId: 'f7_ch17', links: [L_F2_FEM], prereqs: ['17.4', 'فصل ۱۲'], existing: 'فاقد پوشش', needed: 'مثال تیر دوسرمفصل تحت بار متمرکز میانی و تفاوت همگرایی خیز با لنگر/برش', labs: [] }),
  row({ id: 'ch17_s06', part: 'part2_mdof', ch: 17, chFa: 'سیستم‌های با جرم و الاستیسیته توزیع‌شده', chEn: 'Systems with Distributed Mass and Elasticity', sub: '17.6', subEn: 'Earthquake Response History Analysis (Distributed)', subFa: 'تحلیل تاریخچه پاسخ زلزله سازه‌های پیوسته (دودکش و برج طره‌ای)', pages: '716–721', lessonId: 'f7_ch17', links: [L_F11_TL], prereqs: ['17.5', '13.1'], existing: 'فاقد پوشش', needed: 'مفهوم جرم مؤثر و ارتفاع مؤثر مودال برای برج پیوسته', labs: [] }),
  row({ id: 'ch17_s07', part: 'part2_mdof', ch: 17, chFa: 'سیستم‌های با جرم و الاستیسیته توزیع‌شده', chEn: 'Systems with Distributed Mass and Elasticity', sub: '17.7', subEn: 'Earthquake Response Spectrum Analysis (Distributed)', subFa: 'تحلیل طیف پاسخ زلزله برای سیستم‌های پیوسته', pages: '721–724', lessonId: 'f7_ch17', links: [L_F11_TL], prereqs: ['17.6', '13.7'], existing: 'فاقد پوشش', needed: 'مثال عددی دودکش بتنی طره‌ای با ۳ مود اول و ترکیب SRSS', labs: [] }),
  row({ id: 'ch17_s08', part: 'part2_mdof', ch: 17, chFa: 'سیستم‌های با جرم و الاستیسیته توزیع‌شده', chEn: 'Systems with Distributed Mass and Elasticity', sub: '17.8', subEn: 'Difficulty in Analyzing Practical Systems', subFa: 'محدودیت حل تحلیلی PDE در سازه‌های واقعی و ضرورت گسسته‌سازی (فصل ۱۸)', pages: '724–725', lessonId: 'f7_ch17', links: [L_F2_FEM], prereqs: ['17.7'], existing: 'فاقد پوشش', needed: 'پل مفهومی مستقیم از فصل ۱۷ به روش اجزای محدود فصل ۱۸', labs: [] }),

  // ===================== PART II: CHAPTER 18 (pp. 729–754) =====================
  row({ id: 'ch18_s01', part: 'part2_mdof', ch: 18, chFa: 'مقدمه روش اجزای محدود در دینامیک', chEn: 'Introduction to the Finite Element Method', sub: '18.1–18.3', subEn: 'Part A: Rayleigh–Ritz Method (Energy, Virtual Work & Disadvantages)', subFa: 'بخش A: روش ریلی–ریتز با پایستگی انرژی و کار مجازی و معایب توابع شکل سراسری', pages: '729–735', lessonId: 'f7_ch18', links: [L_F2_FEM], prereqs: ['8.5', '15.3', '17.8'], existing: 'مبانی استاتیکی در f2_fem_basics', needed: 'انگیزه گذار از توابع سراسری ریلی–ریتز به توابع موضعی المان محدود', labs: ['fem_software_lab:fem_beam_convergence'] }),
  row({ id: 'ch18_s04', part: 'part2_mdof', ch: 18, chFa: 'مقدمه روش اجزای محدود در دینامیک', chEn: 'Introduction to the Finite Element Method', sub: '18.4–18.5', subEn: 'Finite Element Approximation & Analysis Procedure', subFa: 'تقریب اجزای محدود و روند گام‌به‌گام تحلیل دینامیکی FEM', pages: '735–739', lessonId: 'f7_ch18', links: [L_F2_FEM], prereqs: ['18.1–18.3'], existing: 'گسسته‌سازی و همگرایی در f2_fem_basics و FemSoftwareLab', needed: 'اتصال پیوند دوطرفه به f2_fem_basics بدون کپی مطالب استاتیکی', labs: ['fem_software_lab:fem_bar_shapes', 'fem_software_lab:fem_beam_convergence'], stLesson: 'existing_partial', stDiag: 'existing_partial' }),
  row({ id: 'ch18_s06', part: 'part2_mdof', ch: 18, chFa: 'مقدمه روش اجزای محدود در دینامیک', chEn: 'Introduction to the Finite Element Method', sub: '18.6–18.7', subEn: 'Element DOFs, Interpolation Functions & Stiffness Matrix', subFa: 'درجات آزادی، توابع شکل هرمیت و ماتریس سختی المان تیر', pages: '739–741', lessonId: 'f7_ch18', links: [L_F2_FEM], prereqs: ['18.4–18.5'], existing: 'توابع شکل هرمیت در FemSoftwareLab', needed: 'مرور هدفمند و پیوند به FemSoftwareLab برای تمرکز بر بخش دینامیکی', labs: ['fem_software_lab:fem_beam_convergence'], stLesson: 'existing_partial' }),
  row({ id: 'ch18_s08', part: 'part2_mdof', ch: 18, chFa: 'مقدمه روش اجزای محدود در دینامیک', chEn: 'Introduction to the Finite Element Method', sub: '18.8', subEn: 'Element Mass Matrix (Consistent vs Lumped)', subFa: 'ماتریس جرم سازگار المان (m_e = ∫ m N^T N dx) در برابر جرم متمرکز', pages: '741–743', lessonId: 'f7_ch18', links: [L_F2_FEM], prereqs: ['18.6–18.7'], existing: 'فاقد پوشش', needed: 'استخراج ماتریس ۴×۴ جرم سازگار المان تیر (mL/420 × [...]) و مقایسه با Lumped', labs: ['chopra_advanced_studio:ritz_fem_dynamics'] }),
  row({ id: 'ch18_s09', part: 'part2_mdof', ch: 18, chFa: 'مقدمه روش اجزای محدود در دینامیک', chEn: 'Introduction to the Finite Element Method', sub: '18.9', subEn: 'Element (Applied) Force Vector', subFa: 'بردار نیروی گره‌ای سازگار المان و تحریک زلزله', pages: '743–747', lessonId: 'f7_ch18', links: [L_F2_FEM], prereqs: ['18.8'], existing: 'بار سازگار میله در f2_fem_basics', needed: 'استخراج بردار بار دینامیکی معادل گره‌ای و مثال اسمبلی ۲المانی', labs: [] }),
  row({ id: 'ch18_s10', part: 'part2_mdof', ch: 18, chFa: 'مقدمه روش اجزای محدود در دینامیک', chEn: 'Introduction to the Finite Element Method', sub: '18.10', subEn: 'Comparison of Finite Element and Exact Solutions', subFa: 'مقایسه همگرایی فرکانس‌های طبیعی FEM با حل دقیق فصل ۱۷ (تیر طره‌ای)', pages: '747–748', lessonId: 'f7_ch18', links: [L_F2_FEM], prereqs: ['18.8', '17.3'], existing: 'فاقد پوشش', needed: 'جدول و نمودار همگرایی ω₁, ω₂, ω₃ برای ۱، ۲، ۴ و ۸ المان در برابر دقیق', labs: ['chopra_advanced_studio:ritz_fem_dynamics'] }),
  row({ id: 'ch18_s11', part: 'part2_mdof', ch: 18, chFa: 'مقدمه روش اجزای محدود در دینامیک', chEn: 'Introduction to the Finite Element Method', sub: '18.11', subEn: 'Dynamic Analysis of Structural Continua', subFa: 'تحلیل دینامیکی محیط‌های پیوسته دوبعدی و سه‌بعدی (سدها، دیوارها و خاک)', pages: '748–752', lessonId: 'f7_ch18', links: [L_F2_FEM, L_F3_SSI], prereqs: ['18.10'], existing: 'فاقد پوشش', needed: 'نگرش کلی به المان‌های صفحه‌ای/حجمی در سدهای بتنی و سیستم خاک–سازه', labs: [] }),

  // ===================== PART III: CHAPTER 19 (pp. 757–773) =====================
  row({ id: 'ch19_s01', part: 'part3_buildings', ch: 19, chFa: 'پاسخ زلزله‌ای ساختمان‌های الاستیک خطی', chEn: 'Earthquake Response of Linearly Elastic Buildings', sub: '19.1–19.3', subEn: 'Systems Analyzed, Influence of T₁ & ρ, and Modal Contribution Factors', subFa: 'خانواده قاب‌های ۵طبقه، طیف طرح، اثر دوره تناوب T₁ و نسبت سختی تیر به ستون ρ و ضرایب مشارکت', pages: '757–765', lessonId: 'f7_ch19', links: [L_F2_SEIS, L_F11_TL], prereqs: ['فصل ۱۳'], existing: 'فاقد پوشش', needed: 'تبیین پارامتر ρ (از قاب برشی ρ=∞ تا طره‌ای خمشی ρ=0) و تحلیل پارامتریک', labs: ['dynamics_seismic_lab:mdof_modal_rayleigh'] }),
  row({ id: 'ch19_s04', part: 'part3_buildings', ch: 19, chFa: 'پاسخ زلزله‌ای ساختمان‌های الاستیک خطی', chEn: 'Earthquake Response of Linearly Elastic Buildings', sub: '19.4–19.6', subEn: 'Higher-Mode Response: Influence of T₁, ρ, and Heightwise Variation', subFa: 'اثر T₁ و ρ بر پاسخ مودهای بالاتر و توزیع ارتفاعی برش و لنگر طبقات', pages: '765–771', lessonId: 'f7_ch19', links: [L_F11_TL], prereqs: ['19.1–19.3'], existing: 'فاقد پوشش', needed: 'نمایش افزایش سهم مودهای بالاتر در طبقات بالایی (اثر شلاقی) و دریفت', labs: [] }),
  row({ id: 'ch19_s07', part: 'part3_buildings', ch: 19, chFa: 'پاسخ زلزله‌ای ساختمان‌های الاستیک خطی', chEn: 'Earthquake Response of Linearly Elastic Buildings', sub: '19.7', subEn: 'How Many Modes to Include', subFa: 'معیار مهندسی تعیین تعداد مودهای لازم در تحلیل ساختمان‌های چندطبقه', pages: '771–773', lessonId: 'f7_ch19', links: [L_F2_SEIS], prereqs: ['19.4–19.6'], existing: 'فاقد پوشش', needed: 'جمع‌بندی عملی برای طراحی و کنترل جرم مؤثر و نیروهای طبقات بالا', labs: [] }),

  // ===================== PART III: CHAPTER 20 (pp. 775–808) =====================
  row({ id: 'ch20_s01', part: 'part3_buildings', ch: 20, chFa: 'تحلیل و پاسخ زلزله‌ای ساختمان‌های غیرالاستیک', chEn: 'Earthquake Analysis and Response of Inelastic Buildings', sub: '20.1–20.2', subEn: 'NRHA Equations & Factors Affecting Seismic Demands', subFa: 'بخش A: تاریخچه پاسخ غیرخطی (NRHA) و عوامل مؤثر (میرایی، P-Δ، مفاصل، مدل هیسترزیس)', pages: '776–781', lessonId: 'f7_ch20', links: [L_F2_NL, L_F5_RC, L_F6_ST], prereqs: ['فصل ۷، ۱۶ و ۱۹'], existing: 'فاقد پوشش', needed: 'توضیح عمیق حساسیت تقاضای لرزه‌ای به مدل‌سازی میرایی و P-Δ', labs: ['stability_nonlinear_lab:p_delta_frame'] }),
  row({ id: 'ch20_s03', part: 'part3_buildings', ch: 20, chFa: 'تحلیل و پاسخ زلزله‌ای ساختمان‌های غیرالاستیک', chEn: 'Earthquake Analysis and Response of Inelastic Buildings', sub: '20.3–20.4', subEn: 'Story Drift Demands & Strength Demands for SDF vs MDF Systems', subFa: 'تقاضای دریفت طبقات (مکانیزم طبقه نرم) و مقایسه تقاضای مقاومت SDF با MDF', pages: '781–788', lessonId: 'f7_ch20', links: [L_F5_RC, L_F6_ST], prereqs: ['20.1–20.2'], existing: 'فاقد پوشش', needed: 'تحلیل تمرکز شکل‌پذیری در طبقات پایین و نسبت تقاضای دریفت MDF به SDF', labs: [] }),
  row({ id: 'ch20_s05', part: 'part3_buildings', ch: 20, chFa: 'تحلیل و پاسخ زلزله‌ای ساختمان‌های غیرالاستیک', chEn: 'Earthquake Analysis and Response of Inelastic Buildings', sub: '20.5–20.6', subEn: 'Motivation & Uncoupled Modal Response History Analysis (UMRHA)', subFa: 'بخش B: انگیزه روش‌های تقریبی و تحلیل تاریخچه پاسخ مودال نامتداخل (UMRHA)', pages: '788–797', lessonId: 'f7_ch20', links: [L_F2_NL], prereqs: ['20.3–20.4'], existing: 'فاقد پوشش', needed: 'تعمیم تقریب نامتداخل مودها به محدوده غیرالاستیک و مفهوم SDOF مودال غیرخطی', labs: [] }),
  row({ id: 'ch20_s07', part: 'part3_buildings', ch: 20, chFa: 'تحلیل و پاسخ زلزله‌ای ساختمان‌های غیرالاستیک', chEn: 'Earthquake Analysis and Response of Inelastic Buildings', sub: '20.7–20.9', subEn: 'Modal Pushover Analysis (MPA), Evaluation & Simplified MPA', subFa: 'تحلیل پوش‌آور مودال (MPA)، ارزیابی دقت آن در ساختمان‌های بلند و MPA ساده‌شده', pages: '797–808', lessonId: 'f7_ch20', links: [L_F2_NL, L_F5_RC, L_F6_ST], prereqs: ['20.5–20.6'], existing: 'پوش‌آور تک‌مودی پایه در StabilityNonlinearLab', needed: 'الگوریتم گام‌به‌گام MPA چوپرا–گوئل، تبدیل منحنی پوش‌آور به SDOF و ترکیب SRSS/CQC', labs: ['chopra_advanced_studio:mpa_pushover', 'stability_nonlinear_lab:nonlinear_pushover'] }),

  // ===================== PART III: CHAPTER 21 (pp. 809–833) =====================
  row({ id: 'ch21_s01', part: 'part3_buildings', ch: 21, chFa: 'دینامیک زلزله‌ای ساختمان‌های جداسازی‌شده از پایه', chEn: 'Earthquake Dynamics of Base-Isolated Buildings', sub: '21.1', subEn: 'Isolation Systems', subFa: 'سیستم‌های جداسازی پایه (الاستومری، هسته سربی LRB و پاندول اصطکاکی FPS)', pages: '809–812', lessonId: 'f7_ch21', links: [L_F11_BR], prereqs: ['فصل ۳ و ۱۳'], existing: 'معرفی و محاسبه‌گر سکانتی LRB در f7_isolators و seismic_lab', needed: 'تبیین ویژگی‌های نیرو–تغییرمکان و مقایسه عملکردی LRB و FPS', labs: ['seismic_lab:base_isolation_damping'], stLesson: 'existing_partial', stDiag: 'existing_partial' }),
  row({ id: 'ch21_s02', part: 'part3_buildings', ch: 21, chFa: 'دینامیک زلزله‌ای ساختمان‌های جداسازی‌شده از پایه', chEn: 'Earthquake Dynamics of Base-Isolated Buildings', sub: '21.2', subEn: 'Base-Isolated One-Story Buildings', subFa: 'دینامیک ساختمان یک‌طبقه جداسازی‌شده (مدل ۲-DOF، تغییر فرکانس و مود جسم صلب)', pages: '812–818', lessonId: 'f7_ch21', links: [], prereqs: ['21.1', 'فصل ۱۰ و ۱۳'], existing: 'فاقد پوشش', needed: 'استخراج ۲ فرکانس و ۲ شکل مود، مشارکت جرمی نزدیک ۱۰۰٪ مود اول و عدم تحریک مود دوم', labs: ['chopra_advanced_studio:base_isolation_2dof'] }),
  row({ id: 'ch21_s03', part: 'part3_buildings', ch: 21, chFa: 'دینامیک زلزله‌ای ساختمان‌های جداسازی‌شده از پایه', chEn: 'Earthquake Dynamics of Base-Isolated Buildings', sub: '21.3', subEn: 'Effectiveness of Base Isolation', subFa: 'شرایط اثربخشی و محدودیت‌های جداسازی پایه (ساختمان کوتاه صلب در برابر بلند یا خاک نرم)', pages: '818–822', lessonId: 'f7_ch21', links: [L_F3_SSI], prereqs: ['21.2'], existing: 'فاقد پوشش', needed: 'تحلیل طیف پاسخ و پاسخ به پرسش «چه زمانی جداسازی پایه مؤثر نیست؟»', labs: ['chopra_advanced_studio:base_isolation_2dof'] }),
  row({ id: 'ch21_s04', part: 'part3_buildings', ch: 21, chFa: 'دینامیک زلزله‌ای ساختمان‌های جداسازی‌شده از پایه', chEn: 'Earthquake Dynamics of Base-Isolated Buildings', sub: '21.4–21.5', subEn: 'Base-Isolated Multistory Buildings & Applications', subFa: 'ساختمان‌های چندطبقه جداسازی‌شده (تحلیل مودال و غیرکلاسیک) و کاربردهای واقعی', pages: '822–833', lessonId: 'f7_ch21', links: [L_F6_ST, L_F11_BR], prereqs: ['21.3', 'فصل ۱۴'], existing: 'فاقد پوشش', needed: 'تحلیل کاهش شدید دریفت و شتاب طبقات و نمونه‌های شاخص مهندسی', labs: ['chopra_advanced_studio:base_isolation_2dof'] }),

  // ===================== PART III: CHAPTER 22 (pp. 835–861) =====================
  row({ id: 'ch22_s01', part: 'part3_buildings', ch: 22, chFa: 'دینامیک سازه در آیین‌نامه‌های ساختمانی', chEn: 'Structural Dynamics in Building Codes', sub: '22.1–22.4', subEn: 'IBC 2009, NBCC 2010, MFDC 2004, and Eurocode 8 (2004)', subFa: 'بخش A: ضوابط نیروی لرزه‌ای در ۴ آیین‌نامه معتبر (IBC، NBCC، مکزیک و یوروکد ۸)', pages: '836–846', lessonId: 'f7_ch22', links: [L_F5_RC, L_F6_ST], prereqs: ['فصل ۶، ۷ و ۱۳'], existing: 'محاسبه استاتیکی معادل در f7_equiv_static و seismic_lab', needed: 'مقایسه ساختار برش پایه، زمان تناوب، ضریب رفتار R/q و توزیع ارتفاعی نیروها در ۴ آیین‌نامه', labs: ['seismic_lab:equiv_static'], stLesson: 'existing_partial' }),
  row({ id: 'ch22_s05', part: 'part3_buildings', ch: 22, chFa: 'دینامیک سازه در آیین‌نامه‌های ساختمانی', chEn: 'Structural Dynamics in Building Codes', sub: '22.5', subEn: 'Structural Dynamics in Building Codes', subFa: 'ریشه و توجیه دینامیک سازه‌ای فرمول‌های آیین‌نامه‌ای (برش پایه، توزیع نیرو، لنگر واژگونی)', pages: '846–852', lessonId: 'f7_ch22', links: [L_F2_SEIS], prereqs: ['22.1–22.4', '13.2'], existing: 'فاقد پوشش', needed: 'نشان‌دادن ارتباط دقیق ELF آیین‌نامه با مود اول، ضریب اضافه مقاومت و نیروی شلاقی F_t', labs: ['seismic_lab:equiv_static'] }),
  row({ id: 'ch22_s06', part: 'part3_buildings', ch: 22, chFa: 'دینامیک سازه در آیین‌نامه‌های ساختمانی', chEn: 'Structural Dynamics in Building Codes', sub: '22.6–22.9', subEn: 'Evaluation of Building Codes (Base Shear, Story Shears, Overturning Moments)', subFa: 'بخش B: ارزیابی انتقادی آیین‌نامه‌ها در برابر تحلیل دینامیکی دقیق (برش پایه، برش طبقه و لنگر واژگونی)', pages: '852–861', lessonId: 'f7_ch22', links: [L_F5_RC, L_F6_ST], prereqs: ['22.5', 'فصل ۱۹ و ۲۰'], existing: 'فاقد پوشش', needed: 'توضیح ضریب کاهش لنگر واژگونی J و خطای برآورد برش طبقات بالا در سازه‌های بلند', labs: [] }),

  // ===================== PART III: CHAPTER 23 (pp. 863–881) =====================
  row({ id: 'ch23_s01', part: 'part3_buildings', ch: 23, chFa: 'دینامیک سازه در دستورالعمل‌های ارزیابی ساختمان', chEn: 'Structural Dynamics in Building Evaluation Guidelines', sub: '23.1–23.2', subEn: 'Nonlinear Dynamic Procedure & SDF-System Estimate of Roof Displacement', subFa: 'روش دینامیکی غیرخطی (NDP) در عمل و برآورد تغییرمکان بام از سیستم SDF معادل', pages: '864–868', lessonId: 'f7_ch23', links: [L_F5_RC, L_F6_ST], prereqs: ['فصل ۷ و ۲۰'], existing: 'معرفی کوتاه ارزیابی در f7_retrofit', needed: 'نحوه تبدیل منحنی پوش‌آور به سیستم SDF و رابطه u_r = Γ_1 φ_r1 D', labs: ['chopra_advanced_studio:mpa_pushover'] }),
  row({ id: 'ch23_s03', part: 'part3_buildings', ch: 23, chFa: 'دینامیک سازه در دستورالعمل‌های ارزیابی ساختمان', chEn: 'Structural Dynamics in Building Evaluation Guidelines', sub: '23.3', subEn: 'Estimating Deformation of Inelastic SDF Systems (ATC-40, FEMA 356, ASCE 41-06)', subFa: 'برآورد تغییرمکان هدف: روش طیف ظرفیت (ATC-40) و روش ضرایب (FEMA 356 / ASCE 41-06)', pages: '868–874', lessonId: 'f7_ch23', links: [L_F5_RC], prereqs: ['23.1–23.2'], existing: 'فاقد پوشش', needed: 'مقایسه خطای خطی‌سازی معادل ATC-40 با روش ضرایب C_0, C_1, C_2 و نمودار ADRS', labs: ['chopra_advanced_studio:mpa_pushover'] }),
  row({ id: 'ch23_s04', part: 'part3_buildings', ch: 23, chFa: 'دینامیک سازه در دستورالعمل‌های ارزیابی ساختمان', chEn: 'Structural Dynamics in Building Evaluation Guidelines', sub: '23.4–23.5', subEn: 'Nonlinear Static Procedures (NSP) & Concluding Remarks', subFa: 'روش‌های استاتیکی غیرخطی (NSP)، الگوهای بار جانبی و مقایسه با NRHA و MPA', pages: '874–881', lessonId: 'f7_ch23', links: [L_F5_RC, L_F6_ST], prereqs: ['23.3', '20.7–20.9'], existing: 'فاقد پوشش', needed: 'جمع‌بندی نقاط قوت و ضعف NSP و محدودیت آن در سازه‌های با مودهای بالاتر غالب', labs: [] }),

  // ===================== BOOK APPENDICES (pp. 883–944) =====================
  row({ id: 'app_a_s01', part: 'appendices', ch: 'AppA', chFa: 'ضمیمه A: روش تحلیل پاسخ در حوزه فرکانس', chEn: 'Appendix A: Frequency-Domain Method of Response Analysis', sub: 'A.1–A.4', subEn: 'Complex FRF, Periodic Excitation, Fourier Integral & Impulse Relationship', subFa: 'تابع پاسخ فرکانسی مختلط H(ω)، سری و انتگرال فوریه و رابطه با ضربه واحد', pages: '883–892', lessonId: 'f7_app_a', links: [L_F2_DYN], prereqs: ['فصل ۳ و ۴', 'اعداد مختلط'], existing: 'فاقد پوشش', needed: 'استخراج H_u(ω) برای میرایی ویسکوز و مستقل از نرخ و ارتباط با دوهامل', labs: ['chopra_advanced_studio:fft_frequency_domain'] }),
  row({ id: 'app_a_s05', part: 'appendices', ch: 'AppA', chFa: 'ضمیمه A: روش تحلیل پاسخ در حوزه فرکانس', chEn: 'Appendix A: Frequency-Domain Method of Response Analysis', sub: 'A.5–A.8', subEn: 'DFT/FFT Methods, Classical DFT Errors, Improved DFT & MDOF Extension', subFa: 'تبدیل فوریه گسسته و سریع (DFT/FFT)، خطاهای پریودیک (Alias/Wrap-around)، حل بهبودیافته و تعمیم MDOF', pages: '892–904', lessonId: 'f7_app_a', links: [L_F2_DYN], prereqs: ['A.1–A.4'], existing: 'فاقد پوشش', needed: 'آموزش Zero-padding (تصحیح خطای تناوبی) و شبیه‌ساز واقعی FFT پاسخ SDOF', labs: ['chopra_advanced_studio:fft_frequency_domain'] }),
  row({ id: 'app_b_all', part: 'appendices', ch: 'AppB', chFa: 'ضمیمه B: راهنمای نمادگذاری', chEn: 'Appendix B: Notation', sub: 'B.1–B.5', subEn: 'Abbreviations, Accents, Prefixes/Subscripts, Parts I–III & Appendix A Symbols', subFa: 'جدول کامل اختصارات، علائم، پیشوندها و تمام نمادهای بخش I، II، III و ضمیمه A با واحد SI', pages: '905–916', lessonId: 'f7_app_b', links: [], prereqs: [], existing: 'فاقد پوشش', needed: 'واژه‌نامه و راهنمای نمادگذاری قابل جست‌وجو با تفکیک نمادهای مشابه (مثلاً ω vs ω_n vs ω_D)', labs: [] }),
  row({ id: 'app_c_all', part: 'appendices', ch: 'AppC', chFa: 'ضمیمه C: پاسخ مسائل منتخب و نمایه', chEn: 'Appendix C: Answers to Selected Problems & Index', sub: 'C.1–C.18 + Index', subEn: 'Selected Problem Answers (Ch. 1–18) & Subject Index', subFa: 'راهنمای خودآزمایی پاسخ مسائل منتخب فصل‌های ۱ تا ۱۸ و نمایه کلیدواژه‌های کتاب', pages: '917–944', lessonId: 'f7_app_c', links: [], prereqs: ['فصل‌های ۱ تا ۱۸'], existing: 'فاقد پوشش', needed: 'بانک خودآزمایی مستقل هم‌تراز با هر فصل + نمایه‌سازی جست‌وجو', labs: [] }),
];

export interface ResolvedCrossFacultyLink {
  facultyId: string;
  facultyCode: string;
  facultyTitleFa: string;
  facultyTitleEn: string;
  lessonId: string;
  lessonCode: string;
  lessonTitleFa: string;
  lessonTitleEn: string;
  relationFa: string;
  direction: 'prerequisite' | 'bidirectional' | 'application' | 'canonical_chopra';
}

const FACULTY_LABELS: Record<string, { code: string; fa: string; en: string }> = {
  fac01: { code: 'CE-100', fa: 'استاتیک و مقاومت مصالح', en: 'Statics & Mechanics of Materials' },
  fac02: { code: 'CE-200', fa: 'تحلیل سازه (و بخش اجزای محدود)', en: 'Structural Analysis & FEM' },
  fac03: { code: 'CE-300', fa: 'مکانیک خاک و مهندسی پی', en: 'Geotechnical Engineering' },
  fac05: { code: 'CE-500', fa: 'مهندسی بتن و بتن‌آرمه', en: 'Concrete & RC Structures' },
  fac06: { code: 'CE-600', fa: 'مهندسی فولاد', en: 'Steel Structures' },
  fac07: { code: 'CE-700', fa: 'مهندسی زلزله و دینامیک سازه', en: 'Earthquake Eng. & Structural Dynamics' },
  fac11: { code: 'CE-990', fa: 'سازه‌های خاص', en: 'Special Structures' },
};

/**
 * Single-source-of-truth bidirectional link resolver.
 * Returns outgoing links from Chopra chapters to other faculties,
 * bridge links between existing fac07 lessons and canonical Chopra chapters,
 * and reverse return links from fac01/fac02/fac03/fac05/fac06/fac11 back into fac07 Chopra chapters.
 */
export function getBidirectionalLinksForLesson(
  facultyId: string,
  lessonId: string,
  allLessons?: Record<string, { code: string; titleFa: string; titleEn: string }>
): ResolvedCrossFacultyLink[] {
  const results: ResolvedCrossFacultyLink[] = [];
  const seen = new Set<string>();

  const pushLink = (
    targetFid: string,
    targetLid: string,
    relationFa: string,
    direction: ResolvedCrossFacultyLink['direction'],
    fallbackTitleFa?: string,
    fallbackTitleEn?: string,
    fallbackCode?: string
  ) => {
    const key = `${targetFid}:${targetLid}`;
    if (seen.has(key) || (targetFid === facultyId && targetLid === lessonId)) return;
    seen.add(key);
    const fl = FACULTY_LABELS[targetFid] || { code: targetFid.toUpperCase(), fa: targetFid, en: targetFid };
    const meta = allLessons?.[targetLid];
    const reg = CHOPRA_CHAPTER_REGISTRY.find((c) => c.lessonId === targetLid);
    results.push({
      facultyId: targetFid,
      facultyCode: fl.code,
      facultyTitleFa: fl.fa,
      facultyTitleEn: fl.en,
      lessonId: targetLid,
      lessonCode: meta?.code || reg?.code || fallbackCode || targetLid,
      lessonTitleFa: meta?.titleFa || reg?.titleFa || fallbackTitleFa || targetLid,
      lessonTitleEn: meta?.titleEn || reg?.titleEn || fallbackTitleEn || targetLid,
      relationFa,
      direction,
    });
  };

  // Case A: Lesson is one of the 26 canonical Chopra chapters/appendices inside fac07
  if (facultyId === 'fac07') {
    const chapter = CHOPRA_CHAPTER_REGISTRY.find((c) => c.lessonId === lessonId);
    if (chapter) {
      for (const ref of chapter.crossFacultyLinks) {
        pushLink(ref.facultyId, ref.lessonId, ref.relationFa, ref.direction);
      }
      for (const bridgeId of chapter.legacyFac07BridgeIds) {
        const rec = FAC07_EXISTING_LESSON_RECONCILIATION.find(
          (r) => r.existingLessonId === bridgeId || r.existingAliases.includes(bridgeId)
        );
        if (rec) {
          pushLink(
            'fac07',
            rec.existingLessonId,
            'مرور فشرده موجود در دانشکده زلزله (هم‌تراز با این فصل بدون تکرار)',
            'bidirectional'
          );
        }
      }
    }

    // Case B: Lesson is one of the 11 existing fac07 lessons -> point cleanly to canonical Chopra chapters
    const rec = FAC07_EXISTING_LESSON_RECONCILIATION.find((r) => r.existingLessonId === lessonId);
    if (rec) {
      for (const chId of rec.canonicalChopraTargets) {
        pushLink(
          'fac07',
          chId,
          rec.roleAfterIntegration === 'upgraded_bridge_to_chopra'
            ? 'فصل مرجع جامع چوپرا (مالک اصلی و کامل این مبحث در دانشکده زلزله)'
            : rec.rationaleFa,
          'canonical_chopra'
        );
      }
    }
  }

  // Case C: Reverse lookup for ANY lesson in fac01, fac02, fac03, fac05, fac06, fac11
  if (facultyId !== 'fac07') {
    for (const ch of CHOPRA_CHAPTER_REGISTRY) {
      for (const ref of ch.crossFacultyLinks) {
        if (ref.facultyId === facultyId && ref.lessonId === lessonId) {
          pushLink(
            'fac07',
            ch.lessonId,
            `${ref.relationFa} — مطالعه فصل جامع در درس دینامیک سازه چوپرا (دانشکده زلزله)`,
            'canonical_chopra'
          );
        }
      }
    }
    for (const grp of CHOPRA_CROSS_FACULTY_LINKS) {
      if (grp.targetFacultyId === facultyId && grp.targetLessonId === lessonId) {
        for (const srcId of grp.sourceLessonIds) {
          pushLink(
            'fac07',
            srcId,
            `${grp.topicTitleFa} — ${grp.ownershipRuleFa}`,
            'canonical_chopra'
          );
        }
      }
    }
  }

  return results;
}

export function getChopraMatrixSummary() {
  const totalRows = CHOPRA_TRACKING_MATRIX.length;
  const completedLessons = CHOPRA_TRACKING_MATRIX.filter((r) => r.lessonStatus === 'completed').length;
  const partialLessons = CHOPRA_TRACKING_MATRIX.filter((r) => r.lessonStatus === 'existing_partial').length;
  const verifiedRows = CHOPRA_TRACKING_MATRIX.filter((r) => r.scientificReviewStatus === 'verified').length;
  return {
    totalChapters: 23,
    totalChapterAppendices: 5,
    totalBookAppendices: 3,
    totalCanonicalNodes: CHOPRA_CHAPTER_REGISTRY.length,
    totalTrackedSubsections: totalRows,
    completedLessons,
    partialLessons,
    verifiedRows,
    crossFacultyLinksCount: CHOPRA_CROSS_FACULTY_LINKS.length,
  };
}
