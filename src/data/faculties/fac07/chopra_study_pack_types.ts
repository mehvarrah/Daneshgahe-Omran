/**
 * Chopra 4th Edition — Phase 8 Complete Study Pack Types, Cross-Chapter Synthesis Bank & Part Exams
 * Original independent pedagogical summaries, narration scripts, flashcards, and assessment items
 * (copyright-safe; zero verbatim textbook reproduction; no exam score guarantees).
 */

import type { ChopraPartId } from './chopra_tracking_matrix';

export type FlashcardCategory = 'conceptual' | 'formula' | 'definition' | 'comparison';
export type QuestionDifficulty = 'easy' | 'medium' | 'hard';

export interface ChopraFlashcard {
  id: string;
  category: FlashcardCategory;
  frontFa: string;
  frontEn: string;
  hintFa: string;
  backFa: string;
  backEn: string;
}

export interface ChopraMcqQuestion {
  id: string;
  chapterId: string;
  chapterLabelFa: string;
  difficulty: QuestionDifficulty;
  isCrossChapter?: boolean;
  questionFa: string;
  questionEn: string;
  hintFa: string;
  optionsFa: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationFa: string;
}

export interface ChopraStepProblem {
  id: string;
  titleFa: string;
  statementFa: string;
  givenFa: string;
  stepsFa: string[];
  finalAnswerFa: string;
}

export interface ChopraEssayQuestion {
  id: string;
  questionFa: string;
  keyPointsFa: string[];
  modelAnswerFa: string;
}

export interface ChopraAudioTrack {
  id: string;
  titleFa: string;
  durationEstMin: number;
  narrationFa: string;
}

export interface ChopraChapterStudyPack {
  lessonId: string;
  partId: ChopraPartId;
  chapterLabelFa: string;
  chapterLabelEn: string;
  /** 1. Independent summary lecture note */
  summaryOverviewFa: string;
  summaryOverviewEn: string;
  keyFormulas: { formulaLatex: string; meaningFa: string; unitsFa: string }[];
  examTrapsFa: string[];
  /** 2. Natural spoken narration scripts ready for TTS / reading */
  audioTracks: ChopraAudioTrack[];
  /** 3. 4 Categorized Flashcards per chapter */
  flashcards: ChopraFlashcard[];
  /** 4. 3 Graded MCQs (easy/medium/hard) */
  mcqs: ChopraMcqQuestion[];
  /** 5. Step-by-step computational problem */
  computationalProblem: ChopraStepProblem;
  /** 6. Conceptual essay question */
  essayQuestion: ChopraEssayQuestion;
}

/**
 * 12 Cross-Chapter Synthesis Questions (سؤال‌های ترکیبی بین فصل‌ها)
 */
export const CHOPRA_CROSS_CHAPTER_QUESTIONS: ChopraMcqQuestion[] = [
  {
    id: 'cc_01',
    chapterId: 'f7_ch01',
    chapterLabelFa: 'ترکیبی فصل ۱، ۲ و ۶',
    difficulty: 'medium',
    isCrossChapter: true,
    questionFa: 'اگر سختی جانبی یک قاب تک‌طبقه الاستیک ۴ برابر و جرم سقف آن ثابت بماند، دوره تناوب $T_n$ چه تغییری می‌کند و سازه روی طیف پاسخ فصل ۶ به کدام سمت حرکت می‌کند؟',
    questionEn: 'If lateral stiffness quadruples at constant mass, how does Tn shift on the Ch. 6 response spectrum?',
    hintFa: 'رابطه $T_n = 2\\pi\\sqrt{m/k}$ را بررسی کنید.',
    optionsFa: [
      'دوره تناوب نصف می‌شود و سازه به سمت ناحیه شتاب‌حساس (چپ طیف) می‌رود',
      'دوره تناوب دو برابر می‌شود و سازه به سمت ناحیه تغییرمکان‌حساس می‌رود',
      'دوره تناوب یک‌چهارم می‌شود و شتاب طیفی همواره کاهش می‌یابد',
      'دوره تناوب ثابت می‌ماند ولی میرایی بحرانی نصف می‌شود',
    ],
    correctIndex: 0,
    explanationFa: 'با چهار برابر شدن سختی $k$، فرکانس $\\omega_n$ دو برابر و $T_n = 2\\pi/\\omega_n$ دقیقاً نصف می‌شود؛ بنابراین نقطه کارکرد سازه روی محور افقی طیف پاسخ به سمت چپ (دوره‌های کوتاه‌تر و ناحیه شتاب‌حساس) جابه‌جا می‌شود.',
  },
  {
    id: 'cc_02',
    chapterId: 'f7_ch03',
    chapterLabelFa: 'ترکیبی فصل ۳ و ۲۱',
    difficulty: 'medium',
    isCrossChapter: true,
    questionFa: 'چرا در جداسازی ارتعاش ماشین‌آلات (فصل ۳) و جداسازی لرزه‌ای پایه ساختمان (فصل ۲۱)، هدف مهندسی کاهش سختی تکیه‌گاه و افزایش نسبت $\\omega/\\omega_n$ است؟',
    questionEn: 'Why do both machine vibration isolation (Ch. 3) and seismic base isolation (Ch. 21) lengthen the natural period?',
    hintFa: 'ضریب انتقال‌پذیری $TR$ برای $\\beta > \\sqrt{2}$ و شاخه نزولی طیف شتاب فصل ۶ را به یاد بیاورید.',
    optionsFa: [
      'برای قرارگیری در ناحیه $\\beta > \\sqrt{2}$ (کاهش انتقال نیرو) و انتقال دوره ساختمان به شاخه کم‌شتاب طیف زلزله',
      'برای رسیدن به تشدید دقیق در $\\beta = 1$ و حداکثر کردن میرایی ویسکوز',
      'برای کاهش تغییرمکان مطلق تکیه‌گاه به صفر',
      'برای افزایش فرکانس طبیعی روسازه به بالای ۵۰ هرتز',
    ],
    correctIndex: 0,
    explanationFa: 'در هر دو فصل، افزایش انعطاف‌پذیری پایه سبب کاهش $\\omega_n$ (افزایش دوره تناوب $T_b$) می‌شود؛ در تحریک هارمونیک با عبور از $\\beta = \\sqrt{2}$ انتقال نیرو افت می‌کند و در زلزله با رسیدن به $T_b \\approx 2.5\\text{–}3.5\\,\\text{s}$ شتاب طیفی و برش پایه به‌شدت کاهش می‌یابد (البته به بهای افزایش تغییرمکان در تراز جداساز).',
  },
  {
    id: 'cc_03',
    chapterId: 'f7_ch04',
    chapterLabelFa: 'ترکیبی فصل ۴ و ۷',
    difficulty: 'hard',
    isCrossChapter: true,
    questionFa: 'در یک بارگذاری ضربه‌ای بسیار کوتاه ($t_d / T_n < 0.2$) در مقایسه با یک زلزله بلندمدت، نقش میرایی ویسکوز ۵٪ و رفتار غیرالاستیک چگونه مقایسه می‌شود؟',
    questionEn: 'Compare the role of 5% viscous damping in a very short impulse vs. prolonged earthquake shaking.',
    hintFa: 'در پالس خیلی کوتاه، بیشینه تغییرمکان پیش از تکمیل یک چرخه کامل رخ می‌دهد.',
    optionsFa: [
      'در پالس کوتاه میرایی ویسکوز اثر بسیار ناچیزی بر پیک اول دارد، اما در زلزله چندچرخه‌ای میرایی و تسلیم هیسترتیک نقش تعیین‌کننده دارند',
      'در پالس کوتاه میرایی ویسکوز پیک تغییرمکان را به یک‌دهم کاهش می‌دهد',
      'در زلزله بلندمدت میرایی ویسکوز هیچ تأثیری بر طیف پاسخ ندارد',
      'پاسخ پالس کوتاه فقط به شکل پالس وابسته است و به مساحت ضربه ربطی ندارد',
    ],
    correctIndex: 0,
    explanationFa: 'در بارهای ضربه‌ای کوتاه (فصل ۴)، میراگر فرصت کافی برای استهلاک انرژی پیش از رسیدن به اوج اول ندارد و پاسخ تابع ایمپالس $\\int p\\,dt$ است؛ ولی در تحریک لرزه‌ای چندچرخه‌ای (فصل ۶ و ۷)، میرایی ویسکوز و حلقه‌های هیسترزیس مکرراً انرژی ورودی را مستهلک می‌کنند.',
  },
  {
    id: 'cc_04',
    chapterId: 'f7_ch05',
    chapterLabelFa: 'ترکیبی فصل ۵ و ۱۶',
    difficulty: 'hard',
    isCrossChapter: true,
    questionFa: 'چرا در تحلیل تاریخچه زمانی یک ساختمان ۲۰ طبقه (MDOF) با روش صریح تفاضل مرکزی، انتخاب گام زمانی $\\Delta t$ بسیار محدودکننده است و روش ضمنی نیومارک شتاب متوسط ترجیح داده می‌شود؟',
    questionEn: 'Why is Central Difference severely time-step limited for a 20-story MDOF building compared to Newmark Avg-Acc?',
    hintFa: 'شرط پایداری صریح به کوچک‌ترین دوره تناوب سیستم ($T_N$) وابسته است نه دوره اول ($T_1$).',
    optionsFa: [
      'زیرا شرط پایداری صریح $\\Delta t \\le T_N/\\pi$ توسط کوچک‌ترین دوره مود بیستم ($T_{20}$) کنترل می‌شود، ولی نیومارک شتاب متوسط پایدار مطلق است',
      'زیرا روش تفاضل مرکزی فقط برای سیستم‌های نامیرا تعریف شده است',
      'زیرا نیومارک شتاب متوسط نیازی به ماتریس سختی ندارد',
      'زیرا شرط پایداری صریح تنها به دوره مود اول $T_1$ وابسته است',
    ],
    correctIndex: 0,
    explanationFa: 'در سیستم‌های چنددرجه‌آزادی، بالاترین مود ($N$-ام) دارای دوره تناوب بسیار ریز $T_N$ است. روش صریح تفاضل مرکزی برای جلوگیری از واگرایی ناچار به رعایت $\\Delta t \\le T_N/\\pi$ است، در حالی که نیومارک شتاب متوسط ($\\gamma=1/2, \\beta=1/4$) پایداری بی‌قیدوشرط دارد و انتخاب $\\Delta t$ فقط بر اساس دقت مودهای مهم صورت می‌گیرد.',
  },
  {
    id: 'cc_05',
    chapterId: 'f7_ch07',
    chapterLabelFa: 'ترکیبی فصل ۷ و ۲۲',
    difficulty: 'medium',
    isCrossChapter: true,
    questionFa: 'تفاوت اساسی ضریب کاهش مقاومت تسلیم $R_y$ در فصل ۷ چوپرا با ضریب رفتار آیین‌نامه‌ای $R$ در فصل ۲۲ (ASCE 7 / IBC) چیست؟',
    questionEn: 'What distinguishes Chopra’s yield strength reduction factor Ry (Ch. 7) from code response modification factor R (Ch. 22)?',
    hintFa: 'مفهوم اضافه مقاومت سازه‌ای ($\\Omega_0$) را بین سطح طراحی و تسلیم واقعی در نظر بگیرید.',
    optionsFa: [
      'ضریب $R$ آیین‌نامه حاصل‌ضرب کاهش ناشی از شکل‌پذیری ($R_\\mu \\approx R_y$) و ضریب اضافه‌مقاومت ($\\Omega_0$) است',
      'ضریب $R$ و $R_y$ همیشه دقیقاً برابر و بدون ارتباط با اضافه‌مقاومت هستند',
      'ضریب $R_y$ فقط در تحلیل الاستیک خطی کاربرد دارد',
      'ضریب $R$ آیین‌نامه همواره کوچکتر از ۱ است',
    ],
    correctIndex: 0,
    explanationFa: 'در فصل ۷، $R_y = f_o/f_y$ نسبت نیروی الاستیک به مقاومت تسلیم واقعی است؛ اما در آیین‌نامه‌های فصل ۲۲، $R = R_\\mu \\cdot \\Omega_0$ شامل هم کاهش ناشی از شکل‌پذیری و هم اضافه‌مقاومت ناشی از نامعینی، ضرایب بار/مقاومت و سخت‌شوندگی مصالح است.',
  },
  {
    id: 'cc_06',
    chapterId: 'f7_ch10',
    chapterLabelFa: 'ترکیبی فصل ۱۰ و ۱۳',
    difficulty: 'hard',
    isCrossChapter: true,
    questionFa: 'در یک ساختمان با پلان نامتقارن که نسبت فرکانس پیچشی به جانبی نزدیک به ۱ ($\\Omega \\approx 1$) است، چرا ترکیب مودال SRSS خطای فاحش می‌دهد و باید از CQC استفاده کرد؟',
    questionEn: 'Why does SRSS fail while CQC succeeds for an unsymmetric-plan building with Ω ≈ 1?',
    hintFa: 'فصل ۱۰ نشان می‌دهد کوپلینگ در $\\Omega \\approx 1$ دو فرکانس بسیار نزدیک می‌سازد.',
    optionsFa: [
      'زیرا دو مود جانبی–پیچشی فرکانس‌های بسیار نزدیک دارند و ضریب همبستگی متقابل $\\rho_{ij}$ در CQC غیرصفر و علامت‌دار است',
      'زیرا روش SRSS فقط برای سازه‌های یک‌درجه‌آزادی قابل استفاده است',
      'زیرا در پلان نامتقارن جرم مؤثر مودال صفر می‌شود',
      'زیرا روش CQC نیاز به دانستن نسبت میرایی $\\zeta$ ندارد',
    ],
    correctIndex: 0,
    explanationFa: 'SRSS بر فرض استقلال آماری مودها (فاصله فرکانسی زیاد) استوار است. در ساختمان‌های نامتقارن فصل ۱۰ و ۱۳، نزدیکی فرکانس‌های کوپل‌شده باعث می‌شود جملات متقاطع $2\\rho_{ij}r_{io}r_{jo}$ در CQC سهم بزرگی (مثبت یا منفی) در پاسخ لبه انعطاف‌پذیر و صلب داشته باشند.',
  },
  {
    id: 'cc_07',
    chapterId: 'f7_ch11',
    chapterLabelFa: 'ترکیبی فصل ۱۱ و ۱۴',
    difficulty: 'medium',
    isCrossChapter: true,
    questionFa: 'چه زمانی فرض میرایی کلاسیک (فصل ۱۱) نقض می‌شود و ناگزیر به تحلیل میرایی غیرکلاسیک در فضای حالت $2N$ (فصل ۱۴) هستیم؟',
    questionEn: 'When does classical damping (Ch. 11) break down, requiring 2N state-space analysis (Ch. 14)?',
    hintFa: 'شرط کاگی–اوکلی و نصب میراگرهای موضعی یا سیستم خاک–سازه را در نظر بگیرید.',
    optionsFa: [
      'هنگامی که زیرسیستم‌هایی با میرایی بسیار متفاوت ترکیب شوند (مانند سازه با میراگر هیدرولیکی متمرکز یا اندرکنش خاک–سازه) و $\\mathbf{\\Phi}^T\\mathbf{c}\\mathbf{\\Phi}$ قطری نشود',
      'هنگامی که ساختمان بیش از ۳ طبقه داشته باشد',
      'هنگامی که از میرایی رایلی با دو فرکانس مرجع استفاده شود',
      'هنگامی که بارگذاری از نوع زلزله به جای هارمونیک باشد',
    ],
    correctIndex: 0,
    explanationFa: 'میرایی رایلی و سری کاگی (فصل ۱۱) همواره توسط مودهای نامیرا قطری می‌شوند. اما با نصب میراگرهای موضعی قدرتمند در یک طبقه یا جداسازهای با میرایی بالا یا اندرکنش خاک–سازه (فصل ۱۴)، جملات غیرقطری $\\mathbf{C}$ بزرگ شده و مودهای مختلط با اختلاف فاز ظاهر می‌شوند.',
  },
  {
    id: 'cc_08',
    chapterId: 'f7_ch15',
    chapterLabelFa: 'ترکیبی فصل ۸، ۱۵ و ۱۸',
    difficulty: 'medium',
    isCrossChapter: true,
    questionFa: 'وجه مشترک نظری روش رایلی (فصل ۸)، بردارهای ریتز (فصل ۱۵) و ماتریس جرم سازگار اجزای محدود (فصل ۱۸) در برآورد فرکانس طبیعی چیست؟',
    questionEn: 'What theoretical property unifies Rayleigh’s method (Ch. 8), Ritz vectors (Ch. 15), and Consistent Mass FEM (Ch. 18)?',
    hintFa: 'قیدگذاری کینماتیکی میدان تغییرمکان، سازه را صلب‌تر یا نرم‌تر می‌کند؟',
    optionsFa: [
      'هر سه بر پایه میدان تغییرمکان سازگار (قیود کینماتیکی) بوده و کران بالای فرکانس طبیعی دقیق ($\\omega_{\\text{approx}} \\ge \\omega_{\\text{exact}}$) را تولید می‌کنند',
      'هر سه همواره کران پایین فرکانس طبیعی می‌دهند',
      'هر سه از ماتریس جرم قطری متمرکز استفاده می‌کنند',
      'هیچ‌کدام برای سازه‌های تیر–ستونی قابل استفاده نیستند',
    ],
    correctIndex: 0,
    explanationFa: 'محدود کردن میدان جابه‌جایی به یک تابع شکل (رایلی)، زیرفضای ریتز یا توابع شکل هرمیتی FEM (جرم سازگار) معادل اعمال قیود اضافی بر سیستم پیوسته است که انرژی پتانسیل را افزایش داده و همواره کران بالای یکنوای فرکانس‌های طبیعی را به‌دست می‌دهد.',
  },
  {
    id: 'cc_09',
    chapterId: 'f7_ch17',
    chapterLabelFa: 'ترکیبی فصل ۱۷ و ۱۹',
    difficulty: 'hard',
    isCrossChapter: true,
    questionFa: 'چرا در یک دیوار برشی بلند ($\\rho = 0$ در فصل ۱۹) اثر مودهای بالاتر بر برش طبقات بالایی («اثر شلاقی») بسیار شدیدتر از یک قاب برشی ایده‌آل ($\\rho \\to \\infty$) است؟',
    questionEn: 'Why are higher-mode shear and whiplash effects stronger in a tall flexural wall (ρ=0) than in an ideal shear frame (ρ→∞)?',
    hintFa: 'نسبت فرکانس‌های مود دوم به اول را در تیر خمشی فصل ۱۷ ($6.27$) و ساختمان برشی ($3.0$) مقایسه کنید.',
    optionsFa: [
      'زیرا در سیستم خمشی نسبت $T_1/T_2 \\approx 6.27$ است و در $T_1$ بلند، مود دوم همچنان روی فلات شتاب بالای طیف زلزله می‌افتد و جرم مؤثر مود اول کمتر (~۶۱٪) است',
      'زیرا دیوار برشی فقط یک مود ارتعاشی دارد',
      'زیرا جرم مؤثر مود اول دیوار برشی برابر ۱۰۰٪ است',
      'زیرا میرایی دیوار برشی صفر است',
    ],
    correctIndex: 0,
    explanationFa: 'در تیر طره‌ای خمشی فصل ۱۷ (معادل $\\rho=0$ در فصل ۱۹)، مود اول فقط حدود ۶۱٪ جرم کل را جذب می‌کند (در برابر ~۸۱٪ در قاب برشی) و فاصله فرکانسی $\\omega_2/\\omega_1 = 6.27$ باعث می‌شود مود دوم در سازه‌های بلند دقیقاً در ناحیه اوج شتاب طیفی قرار گیرد.',
  },
  {
    id: 'cc_10',
    chapterId: 'f7_ch20',
    chapterLabelFa: 'ترکیبی فصل ۲۰ و ۲۳',
    difficulty: 'medium',
    isCrossChapter: true,
    questionFa: 'مزیت کلیدی روش بارافزون مودال (MPA — فصل ۲۰) نسبت به بارافزون تک‌مودی سنتی در دستورالعمل‌های ارزیابی (ATC-40 / ASCE 41 — فصل ۲۳) چیست؟',
    questionEn: 'What is the key advantage of Modal Pushover Analysis (MPA, Ch. 20) over conventional single-mode pushover (Ch. 23)?',
    hintFa: 'ساختمان‌های بلند و نامنظم که در آن‌ها مودهای ۲ و ۳ سهم قابل توجهی در دریفت طبقات بالایی دارند.',
    optionsFa: [
      'وارد کردن اثر مودهای بالاتر در برآورد دریفت و برش طبقات ساختمان‌های بلند با انجام بارافزون جداگانه برای هر مود و ترکیب مودال پاسخ‌ها',
      'حذف کامل نیاز به ساخت مدل غیرخطی مفاصل پلاستیک',
      'دقیق بودن ۱۰۰٪ برای سازه‌هایی با فروریزش ناگهانی و ناپایداری شدید P-Delta',
      'جایگزین کردن معادله حرکت با بارگذاری ثقلی صرف',
    ],
    correctIndex: 0,
    explanationFa: 'بارافزون تک‌مودی فصل ۲۳ در سازه‌های بلند از پیش‌بینی دریفت و برش ناشی از مودهای بالاتر ناتوان است؛ MPA چوپرا (فصل ۲۰) بارافزون را برای چند مود اول انجام داده و از سازه غیرخطی SDOF معادل هر مود، تقاضای هر مود را محاسبه و با SRSS/CQC ترکیب می‌کند.',
  },
  {
    id: 'cc_11',
    chapterId: 'f7_ch21',
    chapterLabelFa: 'ترکیبی فصل ۲۱ و ۲۲',
    difficulty: 'medium',
    isCrossChapter: true,
    questionFa: 'تفاوت اصلی فلسفه کاهش نیروی زلزله در ساختمان‌های متعارف آیین‌نامه‌ای (فصل ۲۲) با ساختمان‌های جداسازی‌شده از پایه (فصل ۲۱) چیست؟',
    questionEn: 'How does seismic force reduction differ between conventional code buildings (Ch. 22) and base-isolated buildings (Ch. 21)?',
    hintFa: 'نقش خرابی شکل‌پذیر در روسازه در برابر افزایش دوره تناوب و استهلاک متمرکز در تراز پایه.',
    optionsFa: [
      'در ساختمان متعارف کاهش نیرو با پذیرش تسلیم و آسیب شکل‌پذیر در اعضای سازه‌ای ($R$ بزرگ) به‌دست می‌آید، اما در جداسازی پایه با افزایش $T_b$ و میرایی در تراز جداساز، روسازه تقریباً الاستیک می‌ماند',
      'در جداسازی پایه از ضریب رفتار $R=12$ برای ستون‌های روسازه استفاده می‌شود',
      'در ساختمان‌های متعارف دوره تناوب را به ۴ ثانیه می‌رسانند تا هیچ خسارتی رخ ندهد',
      'هر دو روش دقیقاً به یک میزان دریفت بین‌طبقه‌ای تولید می‌کنند',
    ],
    correctIndex: 0,
    explanationFa: 'آیین‌نامه‌های متعارف (فصل ۲۲) برای ایمنی جانی اجازه تشکیل مفاصل پلاستیک و آسیب کنترل‌شده در روسازه را می‌دهند؛ اما جداسازی پایه (فصل ۲۱) با تمرکز تغییرشکل و استهلاک انرژی در تکیه‌گاه‌های پایه، شتاب کف‌ها و دریفت روسازه را چنان کاهش می‌دهد که سازه و تجهیزات حساس پس از زلزله بی‌وقفه فعال بمانند.',
  },
  {
    id: 'cc_12',
    chapterId: 'f7_app_a',
    chapterLabelFa: 'ترکیبی فصل ۳، ۵ و پیوست A',
    difficulty: 'hard',
    isCrossChapter: true,
    questionFa: 'چرا در تحلیل حوزه فرکانس با FFT (پیوست A) افزودن ناحیه سکوت صفر (Zero-Padding) در انتهای رکورد تحریک الزامی است، در حالی که انتگرال‌گیری زمانی نیومارک (فصل ۵) نیازی به آن ندارد؟',
    questionEn: 'Why does FFT frequency-domain analysis (App. A) require zero-padding whereas Newmark time-stepping (Ch. 5) does not?',
    hintFa: 'تبدیل فوریه گسسته (DFT) تحریک را به‌صورت متناوب با دوره $T_p$ تکرار می‌کند.',
    optionsFa: [
      'زیرا DFT تحریک را متناوب فرض می‌کند و بدون ناحیه سکوت کافی، ارتعاش آزاد انتهای یک دوره به ابتدای دوره بعد سرریز (Wrap-Around) می‌شود',
      'زیرا FFT فقط برای سیستم‌های غیرخطی کاربرد دارد',
      'زیرا نیومارک تنها در حوزه فرکانس کار می‌کند',
      'زیرا بدون صفرگذاری، فرکانس طبیعی سازه منفی می‌شود',
    ],
    correctIndex: 0,
    explanationFa: 'تبدیل فوریه گسسته (DFT/FFT) به‌طور ذاتی پاسخ ماندگار یک ورودی متناوب با دوره $T_p$ را محاسبه می‌کند. افزودن ناحیه سکوت به طول چند برابر $T_n$ (به ویژه در میرایی کم) فرصت میرا شدن کامل ارتعاش آزاد پیش از تکرار بعدی را فراهم کرده و خطای پیچش دوره‌ای را محو می‌کند.',
  },
];

export interface PartCapstoneExamSpec {
  id: 'part1' | 'part2' | 'part3' | 'comprehensive';
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  chapterIds: string[];
  includeCrossChapter: boolean;
}

export const CHOPRA_PART_EXAMS: PartCapstoneExamSpec[] = [
  {
    id: 'part1',
    titleFa: 'آزمون جمع‌بندی بخش اول (فصول ۱ تا ۸ — SDOF)',
    titleEn: 'Part I Capstone Exam (Ch. 1–8 — SDOF)',
    subtitleFa: 'معادله حرکت، ارتعاش آزاد، هارمونیک، پالس، نیومارک، طیف الاستیک و غیرالاستیک و SDOF تعمیم‌یافته',
    chapterIds: ['f7_ch01', 'f7_ch02', 'f7_ch03', 'f7_ch04', 'f7_ch05', 'f7_ch06', 'f7_ch07', 'f7_ch08'],
    includeCrossChapter: false,
  },
  {
    id: 'part2',
    titleFa: 'آزمون جمع‌بندی بخش دوم (فصول ۹ تا ۱۸ — MDOF و پیوسته)',
    titleEn: 'Part II Capstone Exam (Ch. 9–18 — MDOF & Continuous)',
    subtitleFa: 'ماتریس‌های حرکت، شکل مودها، رایلی، تحلیل مودال، CQC، میرایی غیرکلاسیک، ریتز، پایداری عددی و FEM',
    chapterIds: ['f7_ch09', 'f7_ch10', 'f7_ch11', 'f7_ch12', 'f7_ch13', 'f7_ch14', 'f7_ch15', 'f7_ch16', 'f7_ch17', 'f7_ch18'],
    includeCrossChapter: false,
  },
  {
    id: 'part3',
    titleFa: 'آزمون جمع‌بندی بخش سوم و ضمائم (فصول ۱۹ تا ۲۳ و A–C)',
    titleEn: 'Part III & Appendices Exam (Ch. 19–23, App. A–C)',
    subtitleFa: 'پاسخ الاستیک و غیرخطی ساختمان‌ها، MPA، جداسازی پایه، آیین‌نامه‌ها، ATC-40/ASCE 41 و تحلیل فرکانسی FFT',
    chapterIds: ['f7_ch19', 'f7_ch20', 'f7_ch21', 'f7_ch22', 'f7_ch23', 'f7_app_a', 'f7_app_b', 'f7_app_c'],
    includeCrossChapter: false,
  },
  {
    id: 'comprehensive',
    titleFa: 'آزمون جامع ترکیبی کل کتاب چوپرا (فصول ۱ تا ۲۳ + ضمائم)',
    titleEn: 'Final Comprehensive Cross-Chapter Exam',
    subtitleFa: '۱۲ سؤال ترکیبی بین‌فصلی سطح دانشگاهی (کارشناسی ارشد و دکتری مهندسی زلزله)',
    chapterIds: [],
    includeCrossChapter: true,
  },
];
