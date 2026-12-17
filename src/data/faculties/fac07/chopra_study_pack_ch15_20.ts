import type { ChopraChapterStudyPack } from './chopra_study_pack_types';

export const CHOPRA_STUDY_PACK_CH15_20: Record<string, ChopraChapterStudyPack> = {
  f7_ch15: {
    lessonId: 'f7_ch15',
    partId: 'part2_mdof',
    chapterLabelFa: 'فصل ۱۵ چوپرا',
    chapterLabelEn: 'Chopra Ch. 15',
    summaryOverviewFa:
      'برای مدل‌های بزرگ چندصددرجه‌آزادی، حل کامل تمام مودها پرهزینه است. فصل ۱۵ روش‌های کاهش درجات آزادی را آموزش می‌دهد: چگالش گویان (Guyan)، روش رایلی–ریتز با بردارهای ریتز وابسته به بار (Load-Dependent Ritz — LDR) که بسیار سریع‌تر از مودهای ویژه کلاسیک جرم مؤثر زلزله را جذب می‌کنند، و الگوریتم‌های تکرار زیرفضا و لانچوس.',
    summaryOverviewEn:
      'Chapter 15 introduces DOF reduction: Guyan condensation, Rayleigh–Ritz and Load-Dependent Ritz (LDR) vectors (capturing seismic mass far faster than eigenmodes), and subspace/Lanczos iteration.',
    keyFormulas: [
      { formulaLatex: '\\mathbf{u} \\approx \\mathbf{\\Psi}\\mathbf{z}, \\quad \\tilde{\\mathbf{k}}=\\mathbf{\\Psi}^T\\mathbf{k}\\mathbf{\\Psi}, \\quad \\tilde{\\mathbf{m}}=\\mathbf{\\Psi}^T\\mathbf{m}\\mathbf{\\Psi}', meaningFa: 'تصویر ماتریس‌های سختی و جرم در زیرفضای ریتز با ابعاد $J \\ll N$', unitsFa: 'kN/m, ton' },
      { formulaLatex: '\\mathbf{k}\\mathbf{x}_1 = \\mathbf{s}, \\quad \\mathbf{k}\\mathbf{x}_j = \\mathbf{m}\\boldsymbol{\\psi}_{j-1} \\;(\\text{الگوریتم LDR})', meaningFa: 'تولید متوالی بردارهای ریتز وابسته به توزیع مکانی بار $\\mathbf{s}$', unitsFa: 'm' },
    ],
    examTrapsFa: [
      'بردار اول ریتز وابسته به بار (LDR) دقیقاً پاسخ استاتیکی سازه به توزیع مکانی بار $\\mathbf{s}$ است، پس اثر اصلاح استاتیکی به‌طور خودکار در پایه ریتز نهفته است!',
      'تمام فرکانس‌های تقریبی حاصل از روش رایلی–ریتز همواره کران بالای فرکانس‌های دقیق سیستم هستند.',
      'بردارهای LDR فقط مودهایی را تولید می‌کنند که واقعاً توسط بار $\\mathbf{s}$ تحریک می‌شوند (مودهای متعامد بر بار حذف می‌شوند).',
    ],
    audioTracks: [
      { id: 'a_ch15_1', titleFa: 'بخش ۱: چرا بردارهای ریتز وابسته به بار از مودهای ویژه سریع‌ترند؟', durationEstMin: 2.0, narrationFa: 'در یک مدل سه‌بعدی بزرگ ممکن است صدها مود موضعی وجود داشته باشد که اصلاً توسط زلزله تحریک نمی‌شوند. بردارهای ریتز وابسته به بار مستقیماً از توزیع نیروی زلزله شروع می‌شوند و تنها با چند بردار، بالای نود و هفت درصد جرم مؤثر و اصلاح استاتیکی را هم‌زمان پوشش می‌دهند.' },
      { id: 'a_ch15_2', titleFa: 'بخش ۲: مقایسه چگالش گویان با روش ریتز', durationEstMin: 1.8, narrationFa: 'چگالش گویان درجه‌های آزادی کم‌اهمیت را حذف می‌کند ولی فقط در فرکانس‌های پایین دقیق است؛ در حالی که روش رایلی–ریتز و الگوریتم لانچوس استاندارد طلایی نرم‌افزارهای مدرن سازه هستند.' },
    ],
    flashcards: [
      { id: 'fc_15_1', category: 'conceptual', frontFa: 'مزیت کلیدی بردارهای ریتز وابسته به بار (LDR) بر مودهای ویژه چیست؟', frontEn: 'Key advantage of LDR vectors over exact eigenmodes?', hintFa: 'پاسخ استاتیکی و حذف مودهای غیرمشارکتی.', backFa: 'با تعداد بردار بسیار کمتر به دقت ۹۵–۹۹٪ در نیروها می‌رسند زیرا بردار اول دقیقاً پاسخ استاتیکی بار است و مودهای بدون مشارکت تولید نمی‌شوند.', backEn: 'Faster force convergence because vector 1 embeds exact static response and skips unexcited modes.' },
      { id: 'fc_15_2', category: 'formula', frontFa: 'چگونه بردار اول ریتز وابسته به بار $\\mathbf{x}_1$ ساخته می‌شود؟', frontEn: 'How is the first LDR vector computed?', hintFa: 'حل استاتیکی تحت $\\mathbf{s}$.', backFa: 'از حل استاتیکی $\\mathbf{k}\\mathbf{x}_1 = \\mathbf{s}$ و سپس نرمال‌سازی نسبت به $\\mathbf{m}$.', backEn: 'Solve k·x_1 = s statically, then m-normalize.' },
      { id: 'fc_15_3', category: 'definition', frontFa: 'چگالش گویان (Guyan Reduction) چیست؟', frontEn: 'What is Guyan condensation?', hintFa: 'تقریب دینامیکی با شکل استاتیکی.', backFa: 'کاهش ماتریس‌های جرم و سختی به درجات آزادی اصلی (Master) با فرض رابطه استاتیکی بین درجات فرعی و اصلی.', backEn: 'Condensing mass & stiffness to master DOFs assuming static slave-to-master relation.' },
      { id: 'fc_15_4', category: 'comparison', frontFa: 'چرا فرکانس‌های حاصل از رایلی–ریتز همواره کران بالا هستند؟', frontEn: 'Why are Rayleigh–Ritz frequencies upper bounds?', hintFa: 'تعمیم قضیه رایلی.', backFa: 'زیرا محدود کردن پاسخ به زیرفضای $J$-بعدی معادل اعمال $N-J$ قید کینماتیکی است: $\\tilde{\\omega}_n \\ge \\omega_n$.', backEn: 'Restricting displacement to a J-dim subspace imposes N-J constraints, raising all eigenvalues.' },
    ],
    mcqs: [
      { id: 'q_15_1', chapterId: 'f7_ch15', chapterLabelFa: 'فصل ۱۵', difficulty: 'easy', questionFa: 'بردار اول در الگوریتم بردارهای ریتز وابسته به بار (LDR) کدام است؟', questionEn: 'What is the first vector in the LDR algorithm?', hintFa: '$\\mathbf{k}\\mathbf{x}_1 = \\mathbf{s}$.', optionsFa: ['پاسخ استاتیکی سازه تحت الگوی مکانی بار $\\mathbf{s}$ (پس از نرمال‌سازی)', 'بردار تصادفی یکنواخت', 'بالاترین مود ویژه', 'بردار صفر'], correctIndex: 0, explanationFa: 'LDR با حل استاتیکی $\\mathbf{k}\\mathbf{x}_1=\\mathbf{s}$ آغاز می‌شود.' },
      { id: 'q_15_2', chapterId: 'f7_ch15', chapterLabelFa: 'فصل ۱۵', difficulty: 'medium', questionFa: 'چرا در مدل‌های بزرگ ETABS/SAP2000 استفاده از Ritz Vectors به‌جای Eigen Vectors برای زلزله توصیه می‌شود؟', questionEn: 'Why prefer Ritz over Eigen vectors for seismic analysis in large models?', hintFa: 'سرعت جذب جرم مؤثر و حذف مودهای موضعی.', optionsFa: ['جذب سریع‌تر جرم مؤثر (با تعداد مود کمتر) و صرف‌نظر از مودهای موضعی بی‌تأثیر', 'عدم نیاز به ماتریس جرم', 'دقیق بودن برای سیستم غیرخطی بدون تکرار', 'حذف کامل نیاز به طیف پاسخ'], correctIndex: 0, explanationFa: 'بردارهای ریتز دقیقاً در جهت بار زلزله ساخته می‌شوند و سریع‌تر به ۹۰٪ جرم مؤثر می‌رسند.' },
      { id: 'q_15_3', chapterId: 'f7_ch15', chapterLabelFa: 'فصل ۱۵', difficulty: 'hard', questionFa: 'نسبت به مقادیر دقیق $\\omega_1, \\omega_2, \\dots$، مقادیر حاصل از روش رایلی–ریتز با $J$ بردار چگونه است؟', questionEn: 'How do Rayleigh–Ritz frequencies compare to exact ones?', hintFa: 'قضیه تفکیک (Separation Theorem).', optionsFa: ['همواره کران بالا ($\\tilde{\\omega}_n \\ge \\omega_n$) و با افزایش $J$ به‌صورت یکنوا به مقدار دقیق نزدیک می‌شوند', 'همواره کران پایین هستند', 'تصادفی بالا یا پایین می‌شوند', 'فقط برای مود اول کران بالا هستند'], correctIndex: 0, explanationFa: 'طبق قضیه رایلی–ریتز، تمام $J$ فرکانس تقریبی کران بالای یکنوا هستند.' },
    ],
    computationalProblem: {
      id: 'p_15',
      titleFa: 'تشکیل ماتریس‌های تقلیل‌یافته ریتز $2\\times 2$',
      statementFa: 'اگر ماتریس پایه ریتز $\\mathbf{\\Psi}$ دارای دو ستون متعامد جرمی ($\\tilde{\\mathbf{m}}=\\mathbf{I}_2$) باشد و $\\tilde{\\mathbf{k}}=\\begin{bmatrix}100 & 20\\\\ 20 & 130\\end{bmatrix}$ به‌دست آید، دو فرکانس تقریبی ریتز را بیابید.',
      givenFa: '$\\tilde{\\mathbf{m}}=\\mathbf{I}_2,\\; \\tilde{\\mathbf{k}}=\\begin{bmatrix}100&20\\\\20&130\\end{bmatrix}$',
      stepsFa: [
        'گام ۱: $(100-\\lambda)(130-\\lambda)-400=0 \\Rightarrow \\lambda^2 - 230\\lambda + 12600 = 0$.',
        'گام ۲: $\\lambda = \\frac{230 \\pm \\sqrt{52900-50400}}{2} = 115 \\pm 25 \\Rightarrow \\lambda_1=90,\\; \\lambda_2=140$.',
        'گام ۳: $\\tilde{\\omega}_1 = \\sqrt{90} = 9.49\\,\\text{rad/s}$ و $\\tilde{\\omega}_2 = \\sqrt{140} = 11.83\\,\\text{rad/s}$.',
      ],
      finalAnswerFa: '$\\tilde{\\omega}_1 = 9.49\\,\\text{rad/s}$ و $\\tilde{\\omega}_2 = 11.83\\,\\text{rad/s}$.',
    },
    essayQuestion: {
      id: 'e_15',
      questionFa: 'چرا در تولید متوالی بردارهای ریتز (LDR)، متعامدسازی گرام–اشمیت نسبت به ماتریس جرم $\\mathbf{m}$ در هر مرحله ضروری است؟',
      keyPointsFa: ['جلوگیری از هم‌خطی عددی بردارهای متوالی با مود اول', 'حفظ استقلال خطی پایه زیرفضا', 'تضمین پایداری مسئله مقدار ویژه تقلیل‌یافته'],
      modelAnswerFa: 'بدون متعامدسازی جرمی، ضرب مکرر $\\mathbf{k}^{-1}\\mathbf{m}$ تمام بردارها را به سمت مود اول می‌کشد (روش توان) و پایه ریتز وابسته خطی و تکین می‌شود.',
    },
  },

  f7_ch16: {
    lessonId: 'f7_ch16',
    partId: 'part2_mdof',
    chapterLabelFa: 'فصل ۱۶ چوپرا',
    chapterLabelEn: 'Chopra Ch. 16',
    summaryOverviewFa:
      'فصل ۱۶ انتگرال‌گیری عددی مستقیم سیستم‌های MDOF (به‌ویژه غیرخطی) را توسعه می‌دهد: تفاضل مرکزی ماتریسی (وابسته به ریزترین دوره $T_N$)، نیومارک ضمنی همراه با تکرار نیوتن–رافسون ماتریسی، و روش $\\alpha$-HHT برای ایجاد میرایی عددی کنترل‌شده در مودهای بسیار بالای غیرفیزیکی.',
    summaryOverviewEn:
      'Chapter 16 extends direct time-stepping to MDOF linear/nonlinear equations: explicit Central Difference (governed by smallest period T_N), implicit Newmark + Newton–Raphson, and HHT-α numerical damping.',
    keyFormulas: [
      { formulaLatex: '\\text{MDOF Explicit Limit: } \\Delta t < \\frac{T_N}{\\pi} \\;(\\text{کوچک‌ترین دوره } T_N)', meaningFa: 'محدودیت شدید پایداری روش صریح در سیستم چنددرجه‌آزادی', unitsFa: 's' },
      { formulaLatex: '\\hat{\\mathbf{k}}_T = \\mathbf{k}_T + \\frac{\\gamma}{\\beta\\Delta t}\\mathbf{c} + \\frac{1}{\\beta\\Delta t^2}\\mathbf{m}', meaningFa: 'ماتریس سختی مؤثر مماسی در نیومارک–رافسون MDOF', unitsFa: 'kN/m' },
    ],
    examTrapsFa: [
      'در MDOF، پایداری تفاضل مرکزی به **کوچک‌ترین** دوره ($T_N$) وابسته است نه به $T_1$؛ با ریزشدن مش FEM، $T_N$ شدیداً کوچک می‌شود.',
      'روش HHT-$\\alpha$ ($-1/3 \\le \\alpha \\le 0$) دقت مرتبه دوم را حفظ کرده و هم‌زمان مودهای بالای مصنوعی‌ را میرا می‌کند.',
      'در تحلیل غیرخطی MDOF، تغییر لحظه‌ای سختی یک المان می‌تواند باعث جهش عددی شود مگر تکرار تعادل همگرا گردد.',
    ],
    audioTracks: [
      { id: 'a_ch16_1', titleFa: 'بخش ۱: چرا روش صریح در ساختمان‌های چندطبقه شکست می‌خورد؟', durationEstMin: 2.0, narrationFa: 'در یک ساختمان ده طبقه، دوره مود دهم بسیار کوچک است. روش صریح تفاضل مرکزی مجبور است گام زمانی را کوچکتر از یک‌سوم همین ریزترین دوره انتخاب کند، یعنی هزاران گام اضافه؛ در حالی که نیومارک ضمنی چنین قیدی ندارد.' },
      { id: 'a_ch16_2', titleFa: 'بخش ۲: ترفند HHT-α برای آرام‌کردن نویزهای فرکانس بالا', durationEstMin: 1.8, narrationFa: 'در مدل‌های المان محدود بزرگ، مودهای فرکانس خیلی بالا اغلب غیرفیزیکی‌اند و نویز شتاب می‌سازند. روش آلفا اچ‌اچ‌تی با انتخاب آلفای منفی کوچک، بدون تخریب مودهای اصلی، این نویزهای بالا را تمیز میرا می‌کند.' },
    ],
    flashcards: [
      { id: 'fc_16_1', category: 'conceptual', frontFa: 'چرا در تحلیل غیرخطی MDOF نمی‌توان از برهم‌نهی مودال فصل ۱۲ استفاده کرد؟', frontEn: 'Why is modal superposition invalid for nonlinear MDOF?', hintFa: 'اصل برهم‌نهی.', backFa: 'زیرا ماتریس سختی $\\mathbf{k}_T(\\mathbf{u})$ مدام با تسلیم اعضا تغییر می‌کند و اصل برهم‌نهی و شکل مودهای ثابت دیگر برقرار نیستند.', backEn: 'Tangent stiffness changes continuously upon yielding, invalidating superposition and fixed modes.' },
      { id: 'fc_16_2', category: 'formula', frontFa: 'بازه مجاز پارامتر $\\alpha$ در روش پایدار مطلق HHT-$\\alpha$؟', frontEn: 'Unconditionally stable α range for HHT-α?', hintFa: 'منفی یک‌سوم تا صفر.', backFa: '$-1/3 \\le \\alpha \\le 0$ با $\\gamma = (1-2\\alpha)/2$ و $\\beta = (1-\\alpha)^2/4$ (در $\\alpha=0$ به نیومارک شتاب متوسط تبدیل می‌شود).', backEn: '-1/3 ≤ α ≤ 0 (reduces to Newmark Avg-Acc at α = 0).' },
      { id: 'fc_16_3', category: 'comparison', frontFa: 'چه زمانی روش صریح (Explicit) با وجود محدودیت $\\Delta t$ بر ضمنی (Implicit) ترجیح دارد؟', frontEn: 'When is Explicit preferred over Implicit?', hintFa: 'انفجار، برخورد و موج‌نگاری خیلی کوتاه.', backFa: 'در پدیده‌های ضربه‌ای و انفجاری بسیار کوتاه (میلی‌ثانیه‌ای) که گام زمانی به خودی خود بسیار ریز است و ماتریس جرم قطری از حل دستگاه معادلات بی‌نیاز می‌شود.', backEn: 'Ultra-short blast/impact events where Δt is already tiny and diagonal mass avoids matrix factorization.' },
      { id: 'fc_16_4', category: 'definition', frontFa: 'بردار نیروی نامتعادل (Residual) در تکرار نیوتن–رافسون چیست؟', frontEn: 'What is the residual force vector in Newton–Raphson?', hintFa: 'اختلاف نیروی اعمال‌شده و داخلی.', backFa: '$\\Delta\\mathbf{R} = \\mathbf{p}_{i+1} - (\\mathbf{m}\\ddot{\\mathbf{u}} + \\mathbf{c}\\dot{\\mathbf{u}} + \\mathbf{f}_S(\\mathbf{u}))$ که باید به صفر همگرا شود.', backEn: 'Difference between external applied force and internal inertia+damping+restoring forces.' },
    ],
    mcqs: [
      { id: 'q_16_1', chapterId: 'f7_ch16', chapterLabelFa: 'فصل ۱۶', difficulty: 'easy', questionFa: 'شرط پایداری روش تفاضل مرکزی برای یک سازه ۱۰ طبقه به کدام دوره تناوب وابسته است؟', questionEn: 'Central Difference stability for a 10-story building depends on which period?', hintFa: 'بالاترین فرکانس (کوچک‌ترین دوره).', optionsFa: ['کوچک‌ترین دوره تناوب ($T_{10}$)', 'دوره مود اول ($T_1$)', 'میانگین دوره‌ها', 'به هیچ دوره‌ای وابسته نیست'], correctIndex: 0, explanationFa: 'کوچک‌ترین دوره $T_N$ شرط $\\Delta t < T_N/\\pi$ را تحمیل می‌کند.' },
      { id: 'q_16_2', chapterId: 'f7_ch16', chapterLabelFa: 'فصل ۱۶', difficulty: 'medium', questionFa: 'روش HHT-$\\alpha$ در نرم‌افزارهای دینامیکی چه مزیتی نسبت به نیومارک شتاب متوسط ($\\alpha=0$) دارد؟', questionEn: 'Advantage of HHT-α over α=0 Newmark Avg-Acc?', hintFa: 'میرایی عددی انتخابی در مودهای بالا.', optionsFa: ['میرا کردن نویزهای فرکانس بالای غیرفیزیکی ضمن حفظ دقت مرتبه دوم در مودهای پایین', 'حذف نیاز به ماتریس سختی', 'عدم نیاز به تکرار غیرخطی', 'نصف کردن تعداد طبقات'], correctIndex: 0, explanationFa: 'با $-1/3 \\le \\alpha < 0$ مودهای بسیار بالای مصنوعاً پرانرژی میرا می‌شوند.' },
      { id: 'q_16_3', chapterId: 'f7_ch16', chapterLabelFa: 'فصل ۱۶', difficulty: 'hard', questionFa: 'اگر در روش نیومارک $\\gamma > 1/2$ انتخاب شود (مثلاً $\\gamma = 0.6$) چه اثری ایجاد می‌شود؟', questionEn: 'Effect of choosing γ > 0.5 in Newmark’s method?', hintFa: 'میرایی عددی و مرتبه دقت.', optionsFa: ['میرایی عددی ایجاد می‌شود اما دقت روش از مرتبه دوم به مرتبه اول افت می‌کند', 'سیستم ناپایدار می‌شود', 'میرایی منفی ایجاد می‌شود', 'دقت به مرتبه چهارم می‌رود'], correctIndex: 0, explanationFa: 'افزایش $\\gamma > 0.5$ در نیومارک دقت را به مرتبه اول کاهش می‌دهد (به همین دلیل HHT-$\\alpha$ ابداع شد).' },
    ],
    computationalProblem: {
      id: 'p_16',
      titleFa: 'مقایسه گام زمانی تفاضل مرکزی و نیومارک در ساختمان ۵ طبقه',
      statementFa: 'ساختمان ۵ طبقه‌ای دارای دوره‌های $T_1 = 1.0\\,\\text{s}$ تا $T_5 = 0.09\\,\\text{s}$ است. حداکثر $\\Delta t$ مجاز برای پایداری تفاضل مرکزی و گام پیشنهادی برای دقت مودهای ۱ تا ۳ (با $T_3=0.20\\,\\text{s}$) در نیومارک را بیابید.',
      givenFa: '$T_1=1.0\\,\\text{s},\\; T_3=0.20\\,\\text{s},\\; T_5=0.09\\,\\text{s}$',
      stepsFa: [
        'گام ۱ (تفاضل مرکزی): $\\Delta t_{\\text{CD}} < T_5/\\pi = 0.09/3.1416 = 0.0286\\,\\text{s}$.',
        'گام ۲ (نیومارک با دقت تا مود ۳): $\\Delta t_{\\text{NM}} \\le T_3/10 = 0.20/10 = 0.020\\,\\text{s}$ (پایدار مطلق برای همه مودها).',
      ],
      finalAnswerFa: 'مرز پایداری صریح $0.0286\\,\\text{s}$؛ گام پیشنهادی دقیق نیومارک $0.020\\,\\text{s}$ (یا $0.01\\,\\text{s}$ مطابق رکورد).',
    },
    essayQuestion: {
      id: 'e_16',
      questionFa: 'چرا در تحلیل تاریخچه زمانی غیرخطی با مدل‌های دارای تغییر سختی تند (مانند شکاف یا لغزش)، کاهش خودکار گام زمانی (Sub-stepping) اهمیت حیاتی دارد؟',
      keyPointsFa: ['عبور دقیق از نقطه تغییر شیب (تسلیم یا بسته‌شدن شکاف)', 'جلوگیری از واگرایی تکرار نیوتن–رافسون', 'حفظ موازنه انرژی سیستم'],
      modelAnswerFa: 'تغییر ناگهانی سختی مماسی می‌تواند باعث نوسان یا واگرایی نیوتن–رافسون شود؛ تقسیم خودکار گام زمانی در لحظات تغییر حالت، همگرایی دقیق و بقای انرژی را تضمین می‌کند.',
    },
  },

  f7_ch17: {
    lessonId: 'f7_ch17',
    partId: 'part2_mdof',
    chapterLabelFa: 'فصل ۱۷ چوپرا',
    chapterLabelEn: 'Chopra Ch. 17',
    summaryOverviewFa:
      'فصل ۱۷ سیستم‌های با جرم و سختی گسترده پیوسته (تیر اویلر–برنولی، دودکش بلند، دیوار برشی پیوسته) را با معادله دیفرانسیل جزئی $m\\frac{\\partial^2 u}{\\partial t^2} + EI\\frac{\\partial^4 u}{\\partial x^4} = p(x,t)$ حل می‌کند. این سیستم‌ها بی‌نهایت فرکانس طبیعی دارند و نسبت فرکانس‌های تیر طره‌ای ($1 : 6.27 : 17.55$) فاصله بسیار بیشتری از ساختمان برشی دارد.',
    summaryOverviewEn:
      'Chapter 17 solves distributed-parameter continuous beams via the Euler–Bernoulli PDE, deriving infinitely many exact frequencies and mode shapes (cantilever ratios 1 : 6.27 : 17.55) and continuous modal analysis.',
    keyFormulas: [
      { formulaLatex: 'm\\frac{\\partial^2 u}{\\partial t^2} + EI\\frac{\\partial^4 u}{\\partial x^4} = p(x,t), \\quad \\omega_n = (\\beta_n L)^2 \\sqrt{\\frac{EI}{m L^4}}', meaningFa: 'معادله موج خمشی تیر پیوسته و فرکانس‌های طبیعی دقیق', unitsFa: 'kN/m, rad/s' },
      { formulaLatex: '\\text{Cantilever: } \\beta_1 L = 1.875,\\; \\beta_2 L = 4.694,\\; \\beta_3 L = 7.855', meaningFa: 'ریشه‌های معادله مشخصه $\\cos(\\beta L)\\cosh(\\beta L) = -1$', unitsFa: 'rad' },
      { formulaLatex: '\\text{Simply Supported: } \\omega_n = \\frac{n^2\\pi^2}{L^2}\\sqrt{\\frac{EI}{m}}, \\quad \\phi_n(x) = \\sin\\frac{n\\pi x}{L}', meaningFa: 'فرکانس و شکل مود دقیق تیر دوسرمفصل پیوسته', unitsFa: 'rad/s' },
    ],
    examTrapsFa: [
      'در تیر طره‌ای، نسبت $\\omega_2/\\omega_1 = (4.694/1.875)^2 = 6.27$ است (در حالی که در ساختمان برشی فقط $3.0$ است!).',
      'مود اول تیر طره‌ای پیوسته فقط حدود **۶۱.۳٪** کل جرم را جذب می‌کند (بسیار کمتر از ۸۱٪ قاب برشی)، پس مود دوم در برج‌ها و دیوارهای بلند حیاتی است.',
      'فرکانس طبیعی تیر پیوسته با عکس **مربع** طول ($1/L^2$) تغییر می‌کند.',
    ],
    audioTracks: [
      { id: 'a_ch17_1', titleFa: 'بخش ۱: از درجات آزادی گسسته به بی‌نهایت مود پیوسته', durationEstMin: 2.0, narrationFa: 'در یک دودکش بتنی بلند یا پل، جرم و سختی پیوسته در طول عضو پخش شده‌اند. اینجا دیگر ماتریس نداریم بلکه معادله دیفرانسیل جزئی مرتبه چهارم اویلر–برنولی حاکم است که بی‌نهایت فرکانس طبیعی تولید می‌کند.' },
      { id: 'a_ch17_2', titleFa: 'بخش ۲: چرا مود دوم در دیوار برشی و برج طره‌ای بسیار مهم‌تر است؟', durationEstMin: 1.8, narrationFa: 'در تیر طره‌ای خمشی، مود اول فقط شصت و یک درصد جرم را جذب می‌کند و مود دوم نزدیک نوزده درصد جرم دارد با فرکانسی بیش از شش برابر مود اول! به همین دلیل در برج‌های بلند اثر مود دوم بر برش و لنگر میانه ارتفاع چشمگیر است.' },
    ],
    flashcards: [
      { id: 'fc_17_1', category: 'formula', frontFa: 'ریشه‌های $\\beta_1 L, \\beta_2 L, \\beta_3 L$ برای تیر طره‌ای یکنواخت کدامند؟', frontEn: 'First three β_n L roots for uniform cantilever?', hintFa: '۱.۸۷۵، ۴.۶۹۴، ۷.۸۵۵.', backFa: '$\\beta_1 L = 1.8751$، $\\beta_2 L = 4.6941$، $\\beta_3 L = 7.8548$ (از $\\cos\\beta L\\cosh\\beta L = -1$).', backEn: '1.8751, 4.6941, 7.8548.' },
      { id: 'fc_17_2', category: 'comparison', frontFa: 'مقایسه نسبت $\\omega_2/\\omega_1$ در تیر طره‌ای، تیر دوسرمفصل و ستون برشی؟', frontEn: 'Compare ω_2/ω_1 for cantilever, simply supported beam, and shear column?', hintFa: '۶.۲۷، ۴، ۳.', backFa: 'تیر طره‌ای: $6.27$ | تیر دوسرمفصل: $4.00$ | ستون برشی: $3.00$.', backEn: 'Cantilever: 6.27; Simply supported: 4.0; Shear column: 3.0.' },
      { id: 'fc_17_3', category: 'conceptual', frontFa: 'اگر طول یک تیر دوسرمفصل دو برابر شود ($2L$)، فرکانس طبیعی اول آن چه تغییری می‌کند؟', frontEn: 'If span L doubles for a simply supported beam, how does ω_1 change?', hintFa: '$\\omega_1 \\propto 1/L^2$.', backFa: 'یک‌چهارم می‌شود (و دوره تناوب چهار برابر می‌شود!).', backEn: 'Drops to 1/4 (period quadruples).' },
      { id: 'fc_17_4', category: 'definition', frontFa: 'درصد جرم مؤثر مود اول و دوم تیر طره‌ای یکنواخت چقدر است؟', frontEn: 'Effective modal mass % of Modes 1 & 2 of uniform cantilever?', hintFa: '۶۱٪ و ۱۹٪.', backFa: 'مود اول: $61.3\\%$ | مود دوم: $18.8\\%$ | مود سوم: $6.5\\%$.', backEn: 'Mode 1: 61.3%; Mode 2: 18.8%; Mode 3: 6.5%.' },
    ],
    mcqs: [
      { id: 'q_17_1', chapterId: 'f7_ch17', chapterLabelFa: 'فصل ۱۷', difficulty: 'easy', questionFa: 'نسبت فرکانس دوم به اول ($\\omega_2/\\omega_1$) در یک تیر دوسرمفصل یکنواخت چقدر است؟', questionEn: 'Ratio ω_2/ω_1 for a uniform simply supported beam?', hintFa: '$n^2$.', optionsFa: ['$4.0$', '$2.0$', '$6.27$', '$3.0$'], correctIndex: 0, explanationFa: 'چون $\\omega_n \\propto n^2$ است، $\\omega_2/\\omega_1 = 2^2 / 1^2 = 4.0$.' },
      { id: 'q_17_2', chapterId: 'f7_ch17', chapterLabelFa: 'فصل ۱۷', difficulty: 'medium', questionFa: 'سهم جرم مؤثر مود اول در یک دودکش طره‌ای یکنواخت تقریباً چند درصد است؟', questionEn: 'Effective modal mass share of Mode 1 of a uniform cantilever?', hintFa: 'بسیار کمتر از ساختمان برشی.', optionsFa: ['۶۱.۳٪', '۹۰.۰٪', '۸۱.۱٪', '۳۵.۰٪'], correctIndex: 0, explanationFa: 'در تیر طره‌ای خمشی یکنواخت، $M_1^*/M = 61.3\\%$.' },
      { id: 'q_17_3', chapterId: 'f7_ch17', chapterLabelFa: 'فصل ۱۷', difficulty: 'hard', questionFa: 'اگر ارتفاع یک برج طره‌ای بتنی ۱.۵ برابر شود (مقطع ثابت)، دوره تناوب اول $T_1$ چند برابر می‌شود؟', questionEn: 'If cantilever height scales by 1.5× (same section), T_1 scales by?', hintFa: '$T_1 \\propto L^2$.', optionsFa: ['$2.25$ برابر', '$1.50$ برابر', '$3.38$ برابر', '$1.22$ برابر'], correctIndex: 0, explanationFa: '$T_1 \\propto L^2 \\Rightarrow 1.5^2 = 2.25$ برابر.' },
    ],
    computationalProblem: {
      id: 'p_17',
      titleFa: 'محاسبه فرکانس اول و دوم دودکش بتنی طره‌ای',
      statementFa: 'دودکش بتنی یکنواختی با ارتفاع $L=40\\,\\text{m}$، جرم واحد طول $m=12\\,\\text{ton/m}$ و سختی خمشی $EI = 2.5 \\times 10^8\\,\\text{kN}\\cdot\\text{m}^2$ مفروض است. $\\omega_1$، $T_1$ و $\\omega_2$ را بیابید.',
      givenFa: '$L=40,\\; m=12,\\; EI=2.5\\times 10^8,\\; \\beta_1 L=1.8751$',
      stepsFa: [
        'گام ۱: $\\sqrt{EI/(mL^4)} = \\sqrt{2.5\\times 10^8 / (12 \\times 40^4)} = \\sqrt{8.138} = 2.853\\,\\text{rad/s}$.',
        'گام ۲: $\\omega_1 = (1.8751)^2(2.853) = 10.03\\,\\text{rad/s} \\Rightarrow T_1 = 0.626\\,\\text{s}$.',
        'گام ۳: $\\omega_2 = 6.267 \\times 10.03 = 62.86\\,\\text{rad/s}$.',
      ],
      finalAnswerFa: '$\\omega_1 = 10.03\\,\\text{rad/s}$ ($T_1 = 0.626\\,\\text{s}$) و $\\omega_2 = 62.86\\,\\text{rad/s}$.',
    },
    essayQuestion: {
      id: 'e_17',
      questionFa: 'چرا در تیرهای کوتاه و عمیق، نظریه اویلر–برنولی فرکانس مودهای بالاتر را بیش‌ازحد واقعی برآورد می‌کند؟',
      keyPointsFa: ['نادیده گرفتن تغییرشکل برشی', 'نادیده گرفتن اینرسی دورانی مقاطع (تیموشنکو)', 'بزرگ‌شدن اثر برش در طول موج کوتاه مودهای بالا'],
      modelAnswerFa: 'در مودهای بالا، فاصله بین نقاط عطف کوتاه می‌شود و نسبت عمق به طول موج بزرگ می‌گردد؛ نادیده‌گرفتن انعطاف‌پذیری برشی و اینرسی دورانی در نظریه اویلر–برنولی تیر را صلب‌تر از واقع نشان می‌دهد (اصلاح با تیر تیموشنکو).',
    },
  },

  f7_ch18: {
    lessonId: 'f7_ch18',
    partId: 'part2_mdof',
    chapterLabelFa: 'فصل ۱۸ چوپرا',
    chapterLabelEn: 'Chopra Ch. 18',
    summaryOverviewFa:
      'فصل ۱۸ حل سازه‌های با مقطع متغیر و هندسه پیچیده را با روش اجزای محدود دینامیکی (FEM) پیاده‌سازی می‌کند. با استفاده از توابع شکل مکعبی هرمیتی، ماتریس سختی المان و «ماتریس جرم سازگار» (Consistent Mass) تشکیل شده و همگرایی فوق‌سریع کران بالای آن در برابر ماتریس جرم متمرکز (Lumped Mass) مقایسه می‌گردد.',
    summaryOverviewEn:
      'Chapter 18 formulates dynamic Finite Element Method (FEM) for beams using Hermitian cubic shape functions, deriving the consistent mass matrix and comparing its rapid upper-bound convergence against lumped mass.',
    keyFormulas: [
      { formulaLatex: '\\mathbf{m}_e^{\\text{cons}} = \\int_0^{L_e} m(x)\\mathbf{N}^T(x)\\mathbf{N}(x)\\,dx = \\frac{m L_e}{420}\\begin{bmatrix}156 & 22L_e & 54 & -13L_e \\\\ & 4L_e^2 & 13L_e & -3L_e^2 \\\\ & & 156 & -22L_e \\\\ \\text{sym} & & & 4L_e^2\\end{bmatrix}', meaningFa: 'ماتریس جرم سازگار المان تیر اویلر–برنولی', unitsFa: 'ton' },
      { formulaLatex: '\\omega_n^{\\text{Consistent}} \\ge \\omega_n^{\\text{exact}} \\;(\\text{کران بالا}), \\quad \\text{خطای ۱ المان طره‌ای فقط } 0.48\\%!', meaningFa: 'خاصیت کران بالا و دقت فوق‌العاده جرم سازگار', unitsFa: 'rad/s' },
    ],
    examTrapsFa: [
      'با تنها **یک المان** تیر طره‌ای و ماتریس جرم سازگار، خطای فرکانس اول تنها $0.48\\%$ است (در حالی که جرم متمرکز ~۳۰٪ خطا دارد!).',
      'ماتریس جرم سازگار همواره کران بالای فرکانس دقیق (مانند رایلی–ریتز) و جرم متمرکز معمولاً کران پایین می‌دهد.',
      'ماتریس جرم متمرکز قطری است (سریع‌تر در انتگرال‌گیری صریح)، ولی برای همان دقت به مش ریزتری نیاز دارد.',
    ],
    audioTracks: [
      { id: 'a_ch18_1', titleFa: 'بخش ۱: چرا اجزای محدود همان روش ریتز تکه‌ای است؟', durationEstMin: 2.0, narrationFa: 'اگر برج بتنی مقطع متغیر داشته باشد یا تکیه‌گاه میانی داشته باشد، حل تحلیلی فصل هفده ممکن نیست. روش اجزای محدود سازه را به چند المان کوچک می‌شکند و روی هر المان از چندجمله‌ای‌های هرمیتی استفاده می‌کند.' },
      { id: 'a_ch18_2', titleFa: 'بخش ۲: نبرد ماتریس جرم سازگار در برابر جرم متمرکز', durationEstMin: 1.8, narrationFa: 'ماتریس جرم سازگار از همان توابع شکل سختی ساخته می‌شود؛ در نتیجه با یک المان تنها نیم درصد خطا در مود اول دارد! جرم متمرکز ساده‌تر و قطری است اما خطای بسیار بزرگ‌تری در مش درشت تولید می‌کند.' },
    ],
    flashcards: [
      { id: 'fc_18_1', category: 'comparison', frontFa: 'تفاوت همگرایی ماتریس جرم سازگار (Consistent) با جرم متمرکز (Lumped) چیست؟', frontEn: 'Consistent vs. Lumped mass convergence?', hintFa: 'کران بالا در برابر کران پایین.', backFa: 'جرم سازگار: غیرقطری، کران بالای یکنوا و فوق‌سریع ($0.48\\%$ خطا با ۱ المان) | جرم متمرکز: قطری، معمولاً کران پایین و همگرایی کندتر.', backEn: 'Consistent: non-diagonal, monotonic upper bound (0.48% error at 1 elem); Lumped: diagonal, slower.' },
      { id: 'fc_18_2', category: 'definition', frontFa: 'توابع شکل هرمیتی (Hermitian Cubic) در المان تیر چه ویژگی دارند؟', frontEn: 'What characterizes Hermitian cubic beam shape functions?', hintFa: 'پیوستگی $C^1$.', backFa: 'چهار چندجمله‌ای درجه سوم که پیوستگی هم تغییرمکان و هم شیب (دوران) را در گره‌های المان تضمین می‌کنند.', backEn: 'Four cubic polynomials guaranteeing C¹ continuity of both deflection and rotation at nodes.' },
      { id: 'fc_18_3', category: 'formula', frontFa: 'فرمول انتگرالی ماتریس جرم سازگار و بردار بار گرهی معادل المان؟', frontEn: 'Integral formulas for consistent mass and nodal load vector?', hintFa: 'استفاده از $\\mathbf{N}(x)$.', backFa: '$\\mathbf{m}_e = \\int m\\mathbf{N}^T\\mathbf{N}\\,dx$ و $\\mathbf{p}_e = \\int \\mathbf{N}^T p(x,t)\\,dx$.', backEn: 'm_e = ∫m N^T N dx, p_e = ∫N^T p dx.' },
      { id: 'fc_18_4', category: 'conceptual', frontFa: 'چرا در مدل‌های ساختمانی متعارف نرم‌افزارها، جرم متمرکز در تراز طبقات معمولاً دقت کافی دارد؟', frontEn: 'Why is lumped floor mass accurate enough for regular buildings?', hintFa: 'تمرکز واقعی جرم در دال‌های سقف.', backFa: 'زیرا بیش از ۸۵٪ جرم واقعی ساختمان در دال‌های کف متمرکز است و ستون‌ها جرم ناچیزی دارند (برخلاف دودکش‌ها و پل‌ها).', backEn: 'Most real building mass is physically concentrated in floor slabs rather than columns.' },
    ],
    mcqs: [
      { id: 'q_18_1', chapterId: 'f7_ch18', chapterLabelFa: 'فصل ۱۸', difficulty: 'easy', questionFa: 'خطای فرکانس اول تیر طره‌ای با تنها یک المان محدود و ماتریس جرم سازگار چقدر است؟', questionEn: 'Mode 1 frequency error of 1-element cantilever with consistent mass?', hintFa: 'کمتر از نیم درصد!', optionsFa: ['حدود $+0.48\\%$ (بسیار دقیق)', 'حدود $-30\\%$', 'حدود $+15\\%$', 'دقیقاً صفر'], correctIndex: 0, explanationFa: 'با ۱ المان و جرم سازگار $\\omega_1^{\\text{FEM}}/\\omega_1^{\\text{exact}} = 1.0048$ (خطای $+0.48\\%$).' },
      { id: 'q_18_2', chapterId: 'f7_ch18', chapterLabelFa: 'فصل ۱۸', difficulty: 'medium', questionFa: 'چرا ماتریس جرم سازگار همواره کران بالای فرکانس‌های دقیق را تولید می‌کند؟', questionEn: 'Why does Consistent Mass guarantee upper-bound frequencies?', hintFa: 'ارتباط با رایلی–ریتز.', optionsFa: ['زیرا دقیقاً معادل روش رایلی–ریتز با توابع شکل کینماتیکی سازگار است', 'زیرا جرم کل را نصف می‌کند', 'زیرا قطری است', 'زیرا میرایی اضافه می‌کند'], correctIndex: 0, explanationFa: 'توابع شکل هرمیتی زیرفضایی سازگار از میدان تغییرمکان می‌سازند که طبق قضیه رایلی–ریتز همواره کران بالا می‌دهد.' },
      { id: 'q_18_3', chapterId: 'f7_ch18', chapterLabelFa: 'فصل ۱۸', difficulty: 'hard', questionFa: 'در ماتریس جرم سازگار المان تیر ($\\frac{mL}{420}[\\dots]$)، درایه انتقالی قطری $m_{11}$ برابر چه کسری از کل جرم المان $mL$ است؟', questionEn: 'Diagonal translational entry m_11 as a fraction of element mass mL?', hintFa: '$156 / 420$.', optionsFa: ['$156/420 \\approx 0.371$', '$210/420 = 0.500$', '$54/420 = 0.129$', '$1.000$'], correctIndex: 0, explanationFa: 'در ماتریس جرم سازگار $m_{11} = \\frac{156}{420}mL$ است (و با جمع درایه خارج قطری $54/420$ سهم کل گره $210/420 = 0.5 mL$ می‌شود).' },
    ],
    computationalProblem: {
      id: 'p_18',
      titleFa: 'محاسبه جرم سازگار در گره آزاد یک المان تیر طره‌ای',
      statementFa: 'تیر طره‌ای یکنواختی با $m=10\\,\\text{ton/m}$ و طول $L=6\\,\\text{m}$ با یک المان مدل شده است. زیرماتریس $2\\times 2$ جرم سازگار متناظر با جابه‌جایی و دوران نوک $(u_2, \\theta_2)$ را بنویسید.',
      givenFa: '$m=10,\\; L=6 \\Rightarrow mL/420 = 60/420 = 1/7$',
      stepsFa: [
        'گام ۱: $m_{33} = (1/7)(156) = 22.29\\,\\text{ton}$.',
        'گام ۲: $m_{34} = m_{43} = (1/7)(-22\\times 6) = -18.86\\,\\text{ton}\\cdot\\text{m}$.',
        'گام ۳: $m_{44} = (1/7)(4\\times 36) = 20.57\\,\\text{ton}\\cdot\\text{m}^2$.',
      ],
      finalAnswerFa: '$\\mathbf{m}_{\\text{free}} = \\begin{bmatrix}22.29 & -18.86\\\\ -18.86 & 20.57\\end{bmatrix}$.',
    },
    essayQuestion: {
      id: 'e_18',
      questionFa: 'اگر بخواهیم ۵ مود اول یک پل قوسی پیوسته را با FEM دقیق استخراج کنیم، حداقل چه قانونی درباره تعداد المان‌ها باید رعایت شود؟',
      keyPointsFa: ['نیاز به نمایش نقاط عطف مود پنجم', 'قانون سرانگشتی حداقل ۲ تا ۳ المان به ازای هر نیم‌موج مود بالاتر', 'کنترل همگرایی با دو برابر کردن مش'],
      modelAnswerFa: 'برای ثبت دقیق انحنای مود $n$-ام با $n-1$ نقطه عطف، معمولاً به حداقل $2n$ تا $3n$ المان نیاز است و در عمل با دوبرابر کردن تعداد المان‌ها همگرایی فرکانس پنجم کنترل می‌شود.',
    },
  },

  f7_ch19: {
    lessonId: 'f7_ch19',
    partId: 'part3_buildings',
    chapterLabelFa: 'فصل ۱۹ چوپرا',
    chapterLabelEn: 'Chopra Ch. 19',
    summaryOverviewFa:
      'با آغاز بخش سوم (ساختمان‌های واقعی)، فصل ۱۹ نشان می‌دهد که پاسخ الاستیک ساختمان‌های چندطبقه تحت زلزله عمدتاً تابع دو پارامتر بی‌بعد است: دوره تناوب اصلی $T_1$ و «نسبت سختی تیر به ستون $\\rho$» (از $\\rho=0$ معادل دیوار خمشی تا $\\rho=\\infty$ معادل ساختمان برشی). با افزایش $T_1$ و کاهش $\\rho$، سهم مودهای بالاتر در برش و دریفت طبقات بالایی («اثر شلاقی») شدیداً رشد می‌کند.',
    summaryOverviewEn:
      'Chapter 19 reveals that elastic multistory earthquake response is governed chiefly by fundamental period T_1 and beam-to-column stiffness ratio ρ (0 = flexural wall to ∞ = shear frame), explaining upper-story higher-mode whiplash.',
    keyFormulas: [
      { formulaLatex: '\\rho = \\frac{\\sum_{\\text{beams}} EI_b / L_b}{\\sum_{\\text{cols}} EI_c / h_c} \\in [0, \\infty)', meaningFa: 'پارامتر نسبت سختی خمشی تیر به ستون چوپرا', unitsFa: 'بی‌بعد' },
      { formulaLatex: '\\rho = 0 \\;(\\text{دیوار طره‌ای}), \\quad \\rho \\approx 0.125 \\;(\\text{قاب خمشی واقعی}), \\quad \\rho = \\infty \\;(\\text{قاب برشی})', meaningFa: 'سه حالت مرجع رفتاری ساختمان‌ها در فصل ۱۹', unitsFa: 'بی‌بعد' },
    ],
    examTrapsFa: [
      'در ساختمان‌های بلند ($T_1 > 1.5\\,\\text{s}$)، مودهای بالاتر اثر خیلی بزرگ‌تری روی **برش طبقات بالا** دارند تا روی تغییرمکان بام یا لنگر واژگونی پایه!',
      'کاهش $\\rho$ (حرکت به سمت دیوار برشی) سهم مودهای بالاتر را افزایش می‌دهد و حداکثر دریفت را از طبقه اول به طبقات بالا منتقل می‌کند.',
      'توزیع مثلثی نیروی جانبی آیین‌نامه‌ها برای ساختمان‌های بلند، برش طبقات بالایی را دست‌کم می‌گیرد.',
    ],
    audioTracks: [
      { id: 'a_ch19_1', titleFa: 'بخش ۱: پارامتر طلایی رو (ρ)؛ از دیوار برشی تا قاب برشی', durationEstMin: 2.0, narrationFa: 'چوپرا در فصل نوزده نشان می‌دهد به‌جای گم‌شدن در صدها پارامتر، رفتار ارتفاعی ساختمان با نسبت سختی تیر به ستون یعنی رو تعریف می‌شود. وقتی رو صفر است سازه مثل دیوار خمشی عمل می‌کند و بیشترین دریفت در بالا رخ می‌دهد؛ وقتی رو خیلی بزرگ است مثل قاب برشی است و بیشترین دریفت در طبقه اول متمرکز می‌شود.' },
      { id: 'a_ch19_2', titleFa: 'بخش ۲: پدیده شلاقی (Whiplash) در طبقات بالای برج‌ها', durationEstMin: 1.8, narrationFa: 'در ساختمان‌های بلند با دوره تناوب بیش از دو ثانیه، مود اول در شاخه کم‌شتاب طیف می‌افتد، اما مود دوم و سوم دقیقاً روی قله شتاب زلزله قرار می‌گیرند و باعث ایجاد نیروی شلاقی شدید در یک‌سوم بالایی ساختمان می‌شوند.' },
    ],
    flashcards: [
      { id: 'fc_19_1', category: 'definition', frontFa: 'پارامتر $\\rho$ در فصل ۱۹ چوپرا چگونه تعریف می‌شود؟', frontEn: 'Definition of Chopra’s stiffness ratio ρ?', hintFa: 'نسبت سختی تیرها به ستون‌ها.', backFa: 'نسبت مجموع سختی خمشی تیرها ($EI_b/L_b$) به ستون‌ها ($EI_c/h_c$) در طبقه میانی ساختمان.', backEn: 'Ratio of summed beam flexural stiffness to column stiffness at mid-height.' },
      { id: 'fc_19_2', category: 'comparison', frontFa: 'تفاوت محل حداکثر دریفت در قاب برشی ($\\rho=\\infty$) با دیوار خمشی ($\\rho=0$)؟', frontEn: 'Where does peak drift occur in shear frame vs. flexural wall?', hintFa: 'پایین در برابر بالا.', backFa: 'قاب برشی: حداکثر دریفت در طبقه اول (پایه) | دیوار خمشی: حداکثر دریفت در طبقات بالایی (نزدیک بام).', backEn: 'Shear frame peaks at Story 1; flexural wall peaks in upper stories.' },
      { id: 'fc_19_3', category: 'conceptual', frontFa: 'چرا اثر مودهای بالاتر روی «برش طبقه» شدیدتر از «لنگر واژگونی پایه» است؟', frontEn: 'Why are higher modes stronger in story shear than base overturning moment?', hintFa: 'ارتفاع مؤثر $h_n^*$ مودهای بالا.', backFa: 'زیرا در مودهای بالاتر تغییر علامت نیروها باعث می‌شود بازوی مؤثر $h_n^*$ بسیار کوچک (یا منفی) باشد، لذا لنگر واژگونی پایه سهم کمی از مودهای بالا می‌گیرد.', backEn: 'Sign reversals make higher-mode effective heights h_n* very small for base overturning moment.' },
      { id: 'fc_19_4', category: 'formula', frontFa: 'به چه دلیل با افزایش $T_1$ سهم مود دوم در برش پایه جهش می‌کند؟', frontEn: 'Why does Mode 2 base-shear contribution surge as T_1 increases?', hintFa: 'نسبت $A(T_2) / A(T_1)$ روی طیف.', backFa: 'در $T_1$ بلند، $A(T_1)$ روی شاخه نزولی کم است ولی $T_2 \\approx T_1/3$ تا $T_1/6$ دقیقاً روی فلات بیشینه شتاب طیف می‌افتد.', backEn: 'At long T_1, A(T_1) drops while T_2 lands right on the spectral acceleration plateau.' },
    ],
    mcqs: [
      { id: 'q_19_1', chapterId: 'f7_ch19', chapterLabelFa: 'فصل ۱۹', difficulty: 'easy', questionFa: 'مقدار $\\rho = 0$ در دسته‌بندی چوپرا نماینده کدام سیستم سازه‌ای است؟', questionEn: 'What structural system corresponds to ρ = 0?', hintFa: 'تیرهای بدون سختی خمشی.', optionsFa: ['دیوار برشی / قاب کاملاً خمشی طره‌ای', 'ساختمان برشی با تیر صلب', 'ساختمان جداسازی‌شده از پایه', 'خرپای ساده'], correctIndex: 0, explanationFa: 'وقتی سختی خمشی تیرها صفر باشد ($\\rho=0$)، ستون‌ها مانند تیر/دیوار طره‌ای عمل می‌کنند.' },
      { id: 'q_19_2', chapterId: 'f7_ch19', chapterLabelFa: 'فصل ۱۹', difficulty: 'medium', questionFa: 'در یک ساختمان بلند ($T_1 = 2.5\\,\\text{s}$)، سهم مودهای بالاتر در کدام کمیت زیر بیشترین درصد را دارد؟', questionEn: 'In a tall building (T_1=2.5 s), higher modes affect which quantity most?', hintFa: 'بالای ساختمان در برابر لنگر پایه.', optionsFa: ['برش و دریفت طبقات فوقانی', 'تغییرمکان بام', 'لنگر واژگونی پایه', 'دوره تناوب اول'], correctIndex: 0, explanationFa: 'مودهای بالاتر بیشترین سهم را در برش و دریفت یک‌سوم بالایی دارند و کمترین سهم را در تغییرمکان بام و لنگر پایه.' },
      { id: 'q_19_3', chapterId: 'f7_ch19', chapterLabelFa: 'فصل ۱۹', difficulty: 'hard', questionFa: 'برای ساختمان ۵ طبقه یکنواخت با $T_1$ یکسان، کاهش $\\rho$ از $\\infty$ به $0$ چه تغییری در نسبت $T_1/T_2$ ایجاد می‌کند؟', questionEn: 'Decreasing ρ from ∞ to 0 changes T_1/T_2 how?', hintFa: 'ساختمان برشی در برابر دیوار طره‌ای.', optionsFa: ['نسبت $T_1/T_2$ را به‌شدت افزایش می‌دهد (از حدود ۳ به حدود ۶)', 'آن را کاهش می‌دهد', 'ثابت نگه می‌دارد', 'به ۱ می‌رساند'], correctIndex: 0, explanationFa: 'سیستم خمشی ($\\rho=0$) فاصله فرکانسی بسیار بیشتری ($\\approx 6$) نسبت به سیستم برشی ($\\approx 3$) دارد.' },
    ],
    computationalProblem: {
      id: 'p_19',
      titleFa: 'محاسبه پارامتر $\\rho$ برای یک قاب خمشی میانی',
      statementFa: 'در طبقه میانی یک قاب تک‌دهانه، تیر دارای $I_b = 40000\\,\\text{cm}^4$ و دهانه $L=6\\,\\text{m}$ و دو ستون همسان دارای $I_c = 60000\\,\\text{cm}^4$ و ارتفاع $h=3.6\\,\\text{m}$ هستند ($E$ یکسان). پارامتر $\\rho$ را بیابید.',
      givenFa: '$I_b=40000,\\; L=600\\,\\text{cm},\\; 2\\text{ cols}: I_c=60000,\\; h=360\\,\\text{cm}$',
      stepsFa: [
        'گام ۱ (سختی تیر): $I_b/L = 40000/600 = 66.67\\,\\text{cm}^3$.',
        'گام ۲ (مجموع سختی دو ستون): $2(I_c/h) = 2(60000/360) = 333.33\\,\\text{cm}^3$.',
        'گام ۳: $\\rho = 66.67 / 333.33 = 0.20$ (رفتار قاب خمشی میانی).',
      ],
      finalAnswerFa: '$\\rho = 0.20$ (رفتار ترکیبی قاب–خمش).',
    },
    essayQuestion: {
      id: 'e_19',
      questionFa: 'چرا آیین‌نامه ASCE 7 (فصل ۲۲) برای ساختمان‌های با $T_1 > 0.5\\,\\text{s}$ توان توزیع ارتفاعی نیرو ($k$) را از ۱ به سمت ۲ افزایش می‌دهد؟',
      keyPointsFa: ['پوشش اثر مودهای بالاتر (شلاقی) در طبقات فوقانی', 'همخوانی با یافته‌های فصل ۱۹ برای $T_1$ بلند', 'افزایش ایمنی برش طبقات بالا در روش استاتیکی معادل'],
      modelAnswerFa: 'مطابق فصل ۱۹، با بلندتر شدن $T_1$ مودهای بالاتر سهم برش طبقات فوقانی را به شدت بالا می‌برند؛ افزایش توان $k$ تا ۲ (توزیع سهموی) نیروی جانبی بیشتری به طبقات بالا اختصاص داده و این کمبود توزیع مثلثی را جبران می‌کند.',
    },
  },

  f7_ch20: {
    lessonId: 'f7_ch20',
    partId: 'part3_buildings',
    chapterLabelFa: 'فصل ۲۰ چوپرا',
    chapterLabelEn: 'Chopra Ch. 20',
    summaryOverviewFa:
      'فصل ۲۰ رفتار غیرالاستیک ساختمان‌های چندطبقه را با تحلیل تاریخچه زمانی غیرخطی (NRHA) بررسی کرده و روش ابداعی چوپرا و گوئل یعنی «تحلیل بارافزون مودال (MPA)» را ارائه می‌دهد: برای هر مود $n$ یک بارافزون جداگانه با الگوی $\\mathbf{m}\\boldsymbol{\\phi}_n$ انجام شده، منحنی دوخطی به سازه SDOF غیرخطی تبدیل می‌شود و تقاضای مودها با SRSS/CQC ترکیب می‌گردد.',
    summaryOverviewEn:
      'Chapter 20 analyzes nonlinear multistory response (NRHA), inelastic drift concentration, P-Delta collapse sensitivity, and Chopra & Goel’s Modal Pushover Analysis (MPA) incorporating higher modes.',
    keyFormulas: [
      { formulaLatex: 'A_n = \\frac{V_{bn}}{M_n^*}, \\quad D_n = \\frac{u_{rn}}{\\Gamma_n \\phi_{rn}}', meaningFa: 'تبدیل منحنی بارافزون $(V_{bn}, u_{rn})$ به مختصات ADRS سازه SDOF معادل مود $n$', unitsFa: 'm/s², m' },
      { formulaLatex: 'r \\approx \\sqrt{\\sum_{n=1}^{J} r_n^2} \\;(\\text{MPA: ترکیب تقاضای مودهای غیرخطی})', meaningFa: 'برآورد تقاضای دریفت و چرخش مفاصل در روش MPA', unitsFa: 'واحد پاسخ' },
    ],
    examTrapsFa: [
      'در ساختمان غیرخطی با «طبقه ضعیف»، تقریباً تمام تقاضای شکل‌پذیری در همان یک طبقه متمرکز می‌شود (برخلاف فرض یکنواختی SDOF).',
      'در MPA، با وجود غیرخطی بودن سازه، تقریب بی‌کوپلی مودها (UMRHA) برای شدت‌های متعارف تا طراحی خطای بسیار کمتری از بارافزون تک‌مودی سنتی دارد.',
      'اثر $P\\text{-}\\Delta$ در ناحیه پس از تسلیم می‌تواند شیب منحنی بارافزون را منفی کرده و به ناپایداری دینامیکی و فروریزش بینجامد.',
    ],
    audioTracks: [
      { id: 'a_ch20_1', titleFa: 'بخش ۱: چرا یک ساختمان چندطبقه فقط یک SDOF غیرخطی بزرگ نیست؟', durationEstMin: 2.0, narrationFa: 'وقتی ستون‌ها یا تیرهای یک طبقه تسلیم می‌شوند، تغییرشکل‌ها در آن طبقه متمرکز می‌شوند و الگوی ارتفاعی دریفت عوض می‌شود. همچنین اثر پی‌دلتا زیر بار ثقلی می‌تواند سختی پس از تسلیم را منفی کرده و خطر فروریزش ایجاد کند.' },
      { id: 'a_ch20_2', titleFa: 'بخش ۲: ایده درخشان بارافزون مودال (MPA) چوپرا', durationEstMin: 2.0, narrationFa: 'بارافزون تک‌مودی سنتی در ساختمان‌های بلند دریفت طبقات بالا را به شدت دست‌کم می‌گیرد. چوپرا و گوئل روش بارافزون مودال را پیشنهاد دادند: به ازای هر مود یک بارافزون جداگانه انجام بده، سازه معادل یک‌درجه‌آزادی هر مود را تحلیل کن و در نهایت پاسخ مودها را ترکیب کن.' },
    ],
    flashcards: [
      { id: 'fc_20_1', category: 'formula', frontFa: 'روابط تبدیل برش پایه $V_{bn}$ و جابه‌جایی بام $u_{rn}$ به مختصات $(A_n, D_n)$ در MPA؟', frontEn: 'Convert pushover (V_bn, u_rn) to ADRS (A_n, D_n)?', hintFa: 'تقسیم بر $M_n^*$ و $\\Gamma_n \\phi_{rn}$.', backFa: '$A_n = V_{bn}/M_n^*$ و $D_n = u_{rn}/(\\Gamma_n \\phi_{rn})$.', backEn: 'A_n = V_bn / M_n*, D_n = u_rn / (Γ_n φ_rn).' },
      { id: 'fc_20_2', category: 'conceptual', frontFa: 'چرا فلسفه «ستون قوی–تیر ضعیف» در طراحی لرزه‌ای حیاتی است؟', frontEn: 'Why is Strong-Column / Weak-Beam essential?', hintFa: 'جلوگیری از مکانیزم طبقه نرم.', backFa: 'برای پخش یکنواخت مفاصل پلاستیک در تیرهای تمام طبقات و جلوگیری از تمرکز تسلیم و فروریزش ناگهانی در یک طبقه (مکانیزم طبقه نرم).', backEn: 'Spreads plastic hinges across beams of all stories, preventing brittle soft-story collapse.' },
      { id: 'fc_20_3', category: 'comparison', frontFa: 'مقایسه NRHA (تاریخچه زمانی غیرخطی) با MPA (بارافزون مودال)؟', frontEn: 'NRHA vs. MPA comparison?', hintFa: 'دقت مرجع در برابر سرعت مهندسی.', backFa: 'NRHA دقیق‌ترین مرجع است اما به شتاب‌نگاشت‌های متعدد و هزینه محاسباتی بالا نیاز دارد؛ MPA سریع‌تر بوده و اثر مودهای بالاتر را در برآورد دریفت وارد می‌کند.', backEn: 'NRHA is the gold-standard benchmark; MPA is much faster while capturing higher-mode drifts.' },
      { id: 'fc_20_4', category: 'definition', frontFa: 'تأثیر بحرانی اثر $P\\text{-}\\Delta$ پس از تسلیم سازه چیست؟', frontEn: 'Critical post-yield effect of P-Delta?', hintFa: 'شیب منفی منحنی ظرفیت.', backFa: 'ایجاد سختی مماسی منفی پس از تسلیم که باعث رانش یک‌طرفه (Ratcheting) تغییرمکان و فروریزش دینامیکی می‌شود.', backEn: 'Induces negative post-yield stiffness, causing one-sided drift ratcheting and dynamic collapse.' },
    ],
    mcqs: [
      { id: 'q_20_1', chapterId: 'f7_ch20', chapterLabelFa: 'فصل ۲۰', difficulty: 'easy', questionFa: 'الگوی توزیع نیروی جانبی برای مود $n$-ام در روش بارافزون مودال (MPA) چگونه است؟', questionEn: 'Lateral force pattern for Mode n in MPA?', hintFa: 'متناسب با جرم و شکل مود.', optionsFa: ['$\\mathbf{s}_n^* = \\mathbf{m}\\boldsymbol{\\phi}_n$', 'یکنواخت در تمام طبقات', 'فقط یک نیروی متمرکز در بام', 'متناسب با عکس ارتفاع'], correctIndex: 0, explanationFa: 'در MPA، بارافزون مود $n$-ام با الگوی $\\mathbf{s}_n^* = \\mathbf{m}\\boldsymbol{\\phi}_n$ اعمال می‌شود.' },
      { id: 'q_20_2', chapterId: 'f7_ch20', chapterLabelFa: 'فصل ۲۰', difficulty: 'medium', questionFa: 'در تبدیل منحنی بارافزون مود اول به ADRS، اگر $u_{r1} = 26\\,\\text{cm}$ و $\\Gamma_1\\phi_{r1} = 1.30$ باشد، تغییرمکان طیفی $D_1$ چقدر است؟', questionEn: 'Find D_1 if u_r1 = 26 cm and Γ_1 φ_r1 = 1.30.', hintFa: '$D_1 = u_{r1}/(\\Gamma_1\\phi_{r1})$.', optionsFa: ['$20.0\\,\\text{cm}$', '$33.8\\,\\text{cm}$', '$26.0\\,\\text{cm}$', '$13.0\\,\\text{cm}$'], correctIndex: 0, explanationFa: '$D_1 = 26 / 1.30 = 20.0\\,\\text{cm}$.' },
      { id: 'q_20_3', chapterId: 'f7_ch20', chapterLabelFa: 'فصل ۲۰', difficulty: 'hard', questionFa: 'چرا در روش MPA، برآورد برش طبقات در ساختمان‌های با تسلیم شدید ممکن است اندکی کمتر از دقت دریفت‌ها باشد؟', questionEn: 'Why can MPA be less accurate for story forces under extreme yielding?', hintFa: 'کوپلینگ غیرخطی مودها و کران ظرفیت مفاصل.', optionsFa: ['زیرا در تسلیم شدید، کوپلینگ غیرخطی بین مودها قوی شده و ترکیب SRSS می‌تواند نیروها را فراتر از ظرفیت پلاستیک اعضا نشان دهد', 'زیرا MPA مود اول را حذف می‌کند', 'زیرا جرم مؤثر صفر می‌شود', 'زیرا در MPA از بار ثقلی صرف‌نظر می‌شود'], correctIndex: 0, explanationFa: 'پس از تسلیم شدید، اصل برهم‌نهی مودال به تقریب می‌گراید و چوپرا در نسخه اصلاح‌شده (Modified MPA) رفتار مودهای بالاتر را الاستیک تقریب می‌زند.' },
    ],
    computationalProblem: {
      id: 'p_20',
      titleFa: 'تبدیل نقطه تسلیم منحنی بارافزون به سازه SDOF معادل (MPA)',
      statementFa: 'برای مود اول ساختمانی با $M_1^* = 800\\,\\text{ton}$ و $\\Gamma_1\\phi_{r1} = 1.25$، نقطه تسلیم روی منحنی بارافزون برابر $V_{b1y} = 2400\\,\\text{kN}$ و $u_{r1y} = 15\\,\\text{cm}$ است. $A_{1y}$، $D_{1y}$ و $T_1$ را بیابید.',
      givenFa: '$M_1^*=800\\,\\text{ton},\\; \\Gamma_1\\phi_{r1}=1.25,\\; V_{b1y}=2400\\,\\text{kN},\\; u_{r1y}=0.15\\,\\text{m}$',
      stepsFa: [
        'گام ۱: $A_{1y} = V_{b1y}/M_1^* = 2400/800 = 3.00\\,\\text{m/s}^2 = 0.306g$.',
        'گام ۲: $D_{1y} = 0.15 / 1.25 = 0.120\\,\\text{m} = 12.0\\,\\text{cm}$.',
        'گام ۳: $\\omega_1 = \\sqrt{A_{1y}/D_{1y}} = \\sqrt{3.00/0.120} = 5.00\\,\\text{rad/s} \\Rightarrow T_1 = 2\\pi/5 = 1.257\\,\\text{s}$.',
      ],
      finalAnswerFa: '$A_{1y}=0.306g$، $D_{1y}=12.0\\,\\text{cm}$ و $T_1 = 1.257\\,\\text{s}$.',
    },
    essayQuestion: {
      id: 'e_20',
      questionFa: 'چرا در طراحی سازه‌های چندطبقه شکل‌پذیر، تقاضای شکل‌پذیری موضعی یک طبقه می‌تواند بسیار بزرگ‌تر از شکل‌پذیری کلی بام باشد؟',
      keyPointsFa: ['تمرکز تغییرشکل غیرخطی در یک یا دو طبقه ضعیف‌تر', 'تغییر نسبت دریفت به تغییرمکان بام پس از تسلیم', 'اهمیت کنترل دریفت تک‌تک طبقات و چرخش مفاصل'],
      modelAnswerFa: 'پس از تسلیم یک طبقه (معمولاً طبقه اول یا طبقه دارای افت سختی)، تقریباً کل افزایش جابه‌جایی بام در همان یک طبقه جمع می‌شود؛ بنابراین در حالی که شکل‌پذیری بام ممکن است ۳ باشد، شکل‌پذیری موضعی آن طبقه به ۶ تا ۸ می‌رسد.',
    },
  },
};
