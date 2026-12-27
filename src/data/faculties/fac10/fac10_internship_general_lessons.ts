import type { StandardUniversityLesson } from '../../university_lessons_types';

/**
 * Faculty 10 — Internship & General/Professional completion lessons.
 * Extends the existing CM-092 (`f10_internship`) and CM-093
 * (`f10_general_courses`) lessons in fac10_cm_planning_quality_lessons.ts:
 * - Internship (CM-094..CM-098): placement & site safety (Code Ch. 12),
 *   drawings/minutes/daily report, site takeoff & introductory interim
 *   billing, materials QC site tests, technical report/defense, supervisor
 *   vs executor ethics and site correspondence.
 * - General & professional (GN-101, GN-102, GN-103..GN-105; CM-101/CM-102
 *   are already taken by f10_execution/f10_pm): BSc curriculum planning,
 *   engineering ethics, engineering law/contracts/license orientation,
 *   professional skills, technical English.
 * General-course content (religious studies, Persian, physical education)
 * is intentionally NOT covered here; those courses are taken at the
 * student's home university and are only planned in GN-101.
 * All worked-example numbers are teaching-hypothetical and were recomputed
 * independently with Python. Registry/loader/journey wiring is done by the
 * coordinator; this file only exports the lesson record.
 */
export const FAC10_INTERNSHIP_GENERAL_LESSONS: Record<string, StandardUniversityLesson> = {
  f10_internship_safety: {
    subtopicId: 'f10_internship_safety',
    facultyId: 'fac10',
    code: 'CM-094',
    titleFa: 'کارآموزی ۱: آماده‌سازی، انتخاب محل کارآموزی و ایمنی کارگاه (مبحث ۱۲)',
    titleEn: 'Internship 1: Preparation, Choosing a Placement & Site Safety (Code Chapter 12)',
    prerequisitesFa: ['درس پایهٔ کارآموزی و کارگاه (CM-092)', 'آشنایی مقدماتی با نقشه‌های ساختمان (CM-090)'],
    prerequisitesEn: ['Internship & site training basics (CM-092)', 'Basic building-drawing awareness (CM-090)'],
    learningObjectivesFa: [
      'انتخاب محل کارآموزی بر اساس هدف یادگیری، نه فقط نزدیکی و راحتی، و آماده‌سازی اسناد و بیمهٔ کارآموزی طبق آیین‌نامهٔ دانشگاه.',
      'شناسایی خطرهای اصلی کارگاه (سقوط از ارتفاع، گودبرداری، برق، بار معلق، ماشین‌آلات) و سلسله‌مراتب کنترل خطر طبق مبحث ۱۲.',
      'ارزیابی ریسک ساده با ماتریس احتمال×شدت و تصمیم‌گیری مستند برای ورود یا توقف کار.'
    ],
    learningObjectivesEn: [
      'Choose a placement by learning goals, not only convenience, and prepare university internship documents/insurance.',
      'Identify main site hazards (falls, excavation, electricity, suspended loads, plant) and the hierarchy of controls per Code Chapter 12.',
      'Run a simple likelihood×severity risk assessment and make a documented go/no-go decision.'
    ],
    introductionFa: 'اولین روز کارآموزی، مهم‌ترین درس کارگاه ایمنی است: کارآموز نه نیروی اجرایی است و نه تماشاچی بی‌مسئولیت؛ او باید خطر را بشناسد، تجهیزات حفاظت فردی داشته باشد و بداند چه زمانی وارد یک جبههٔ کاری نشود. این درس انتخاب محل، آماده‌سازی و ایمنی مبحث ۱۲ را به یک چک‌لیست عملی تبدیل می‌کند.',
    introductionEn: 'On day one the most important site lesson is safety: an intern is neither site labor nor a careless spectator. You must recognize hazards, wear PPE, and know when not to enter a work front. This lesson turns placement choice, preparation, and Code Chapter 12 safety into a practical checklist.',
    conceptualExplanationFa: [
      '**انتخاب محل با هدف یادگیری**: پیش از انتخاب، سه هدف قابل‌سنجش بنویسید (مثلاً کنترل آرماتوربندی، مترهٔ یک بتن‌ریزی، شرکت در آزمایش تراکم) و محل را با همان معیار بسنجید: پروژهٔ در حال اجرا در مرحله‌ای که به هدف شما می‌خورد، سرپرست مشخص، امکان دسترسی به نقشه و دفتر فنی، و مسیر رفت‌وآمد امن. کارگاه ساختمانی اسکلت، پروژهٔ راه و دفتر فنیِ متره و صورت‌وضعیت هرکدام چیز متفاوتی یاد می‌دهند؛ انتخاب «هرجا که نامه را قبول کند» معمولاً به تماشای بی‌هدف ختم می‌شود. نامهٔ معرفی، بیمهٔ حوادث و ساعات حضور را طبق آیین‌نامهٔ دانشگاه خودتان قطعی کنید؛ این درس جایگزین آن آیین‌نامه نیست.',
      '**خطرهای اصلی و مبحث ۱۲**: مبحث دوازدهم مقررات ملی ساختمان چارچوب ایمنی و حفاظت کار در حین اجراست: تجهیزات حفاظت فردی (کلاه، کفش ایمنی، دستکش و در صورت نیاز کمربند/هارنس و عینک)، حفاظ‌گذاری پرتگاه‌ها و بازشوها، داربست و نردبان سالم، ایمنی گودبرداری و مهار دیواره، برق موقت و تابلوها، جابه‌جایی بار با جرثقیل و ممنوعیت ایستادن زیر بار معلق، و نظم و پاکیزگی کارگاه. کارآموز هرگز نباید زیر بار، داخل گود بدون مهار، روی داربست ناقص یا کنار لبهٔ بدون حفاظ بایستد؛ عکس‌گرفتن از لبهٔ دال ارزش هیچ ریسکی را ندارد.',
      '**سلسله‌مراتب کنترل خطر**: کنترل مؤثر از حذف خطر شروع می‌شود، بعد جایگزینی و کنترل مهندسی (حفاظ، مهار، تهویه)، سپس کنترل اداری (دستورالعمل، آموزش، مجوز کار، محدودکردن دسترسی) و در آخر تجهیزات حفاظت فردی. کلاه ایمنی آخرین لایه است، نه اولین و تنها لایه. برای هر فعالیت تازه‌ای که می‌بینید بپرسید: خطر چیست، چه کسی در معرض است، کنترل موجود چیست و اگر کنترل نباشد چه می‌شود؟ همین چهار سؤال هستهٔ ارزیابی ریسک کارگاهی است.',
      '**رفتار حرفه‌ای و توقف کار**: در جلسهٔ توجیهی ایمنی (Safety Induction) شرکت کنید، مسیر خروج و نقطهٔ تجمع را بشناسید، شمارهٔ سرپرست و مسئول ایمنی را داشته باشید و خطر مشاهده‌شده را همان روز، محترمانه و مستند گزارش کنید. اگر کاری آشکارا ناایمن است، وظیفهٔ شما گزارش و فاصله‌گرفتن است، نه دستور توقف به اکیپ اجرایی و نه سکوت از ترس ناراحتی سرپرست. ثبت این مشاهده‌ها در دفتر روزانه، با تاریخ و عکس از فاصلهٔ امن، بخشی از یادگیری حرفه‌ای است.'
    ],
    conceptualExplanationEn: [
      '**Choose by learning goals**: write three measurable goals first (e.g. check reinforcement, take off one pour, attend a compaction test) and judge placements against them: a live project at the right stage, a named supervisor, access to drawings and the technical office, and a safe commute. A frame site, a road project, and a quantity/billing office teach different things. Settle the introduction letter, accident insurance, and attendance hours under your own university regulations; this lesson does not replace them.',
      '**Main hazards and Code Chapter 12**: Chapter 12 of the Iranian National Building Code frames safety during construction: PPE (helmet, safety boots, gloves, harness/eye protection when needed), guarding of edges and openings, sound scaffolds and ladders, excavation support, temporary electrics, crane lifting with a strict no-standing-under-load rule, and site housekeeping. An intern must never stand under a load, in an unsupported excavation, on an incomplete scaffold, or beside an unguarded edge for a photo.',
      '**Hierarchy of controls**: effective control starts with eliminating the hazard, then substitution and engineering controls (guards, shoring, ventilation), then administrative controls (procedures, training, permits, restricted access), and only lastly PPE. A helmet is the last layer, not the only one. For every new activity ask: what is the hazard, who is exposed, what control exists, and what happens without it?',
      '**Professional conduct and stopping work**: attend the safety induction, know escape routes and the muster point, keep supervisor/safety-officer contacts, and report observed hazards the same day, politely and in writing. If work is clearly unsafe your duty is to report and keep clear — neither ordering crews around nor staying silent. Logging observations with date and a photo from a safe distance is professional learning.'
    ],
    definitions: [
      {
        termFa: 'مبحث ۱۲',
        termEn: 'Code Chapter 12',
        defFa: '«ایمنی و حفاظت کار در حین اجرا» از مقررات ملی ساختمان؛ مرجع الزامی ایمنی کارگاه در ایران.',
        defEn: 'Safety and protection of work during construction in the Iranian National Building Code; the mandatory site-safety reference.'
      },
      {
        termFa: 'تجهیزات حفاظت فردی (PPE)',
        termEn: 'Personal Protective Equipment',
        defFa: 'کلاه، کفش ایمنی، دستکش، عینک و هارنس؛ آخرین لایهٔ کنترل خطر، نه جایگزین حفاظ و مهار.',
        defEn: 'Helmet, boots, gloves, eye protection, harness; the last control layer, never a substitute for guards and shoring.'
      },
      {
        termFa: 'ارزیابی ریسک',
        termEn: 'Risk Assessment',
        defFa: 'شناسایی خطر، برآورد احتمال و شدت پیامد، و تعیین کنترل و مسئول آن پیش از شروع کار.',
        defEn: 'Identifying hazards, estimating likelihood and severity, and assigning controls and owners before work starts.'
      },
      {
        termFa: 'جلسهٔ توجیهی ایمنی',
        termEn: 'Safety Induction',
        defFa: 'آموزش بدو ورود کارگاه: خطرها، مسیر خروج، نقطهٔ تجمع، مجوزها و قوانین داخلی کارگاه.',
        defEn: 'Site-entry training: hazards, escape routes, muster point, permits, and site rules.'
      }
    ],
    formulas: [
      {
        nameFa: 'نمرهٔ ریسک',
        nameEn: 'Risk Score',
        latex: 'R = L \\times S',
        symbolsFa: '$L$: احتمال وقوع (۱ تا ۵) و $S$: شدت پیامد (۱ تا ۵) در ماتریس آموزشی ۵×۵.',
        symbolsEn: '$L$: likelihood (1–5), $S$: severity (1–5) in a teaching 5×5 matrix.'
      },
      {
        nameFa: 'ریسک باقی‌مانده',
        nameEn: 'Residual Risk',
        latex: 'R_{\\text{res}} = L_{\\text{after}} \\times S',
        symbolsFa: 'پس از کنترل، معمولاً احتمال کم می‌شود؛ شدت سقوط از ارتفاع با کلاه کم نمی‌شود.',
        symbolsEn: 'Controls usually cut likelihood; a helmet does not reduce fall severity.'
      }
    ],
    units: [
      {
        quantityFa: 'نمرهٔ ریسک',
        quantityEn: 'Risk Score',
        siUnit: 'بدون واحد (۱ تا ۲۵)',
        noteFa: 'فقط برای اولویت‌بندی داخلی؛ جایگزین الزامات مبحث ۱۲ نیست.',
        noteEn: 'For internal prioritization only; never replaces Code Chapter 12 duties.'
      },
      {
        quantityFa: 'ارتفاع کار',
        quantityEn: 'Working Height',
        siUnit: 'm',
        noteFa: 'سقوط از ارتفاع از مرگبارترین خطرهای کارگاه است؛ حفاظ و هارنس را جدی بگیرید.',
        noteEn: 'Falls are among the deadliest site hazards; take guards and harnesses seriously.'
      },
      {
        quantityFa: 'مدت حضور',
        quantityEn: 'Attendance',
        siUnit: 'ساعت/هفته',
        noteFa: 'طبق آیین‌نامهٔ دانشگاه و نامهٔ معرفی؛ دفتر ثبت ملاک است.',
        noteEn: 'Per university regulations and introduction letter; the logbook is the record.'
      }
    ],
    workedExample: {
      titleFa: 'ارزیابی ریسک ایستادن کنار بازشوی بدون حفاظ',
      titleEn: 'Risk Assessment: Standing Beside an Unguarded Opening',
      givenFa: 'کارآموز می‌خواهد کنار بازشوی آسانسورِ بدون حفاظ عکس بگیرد. در ماتریس آموزشی، احتمال سقوط $L=4$ و شدت $S=5$ برآورد می‌شود. پس از نصب حفاظ و تعیین مسیر امن، احتمال به $L=2$ می‌رسد. ریسک قبل و بعد چقدر است و تصمیم چیست؟',
      givenEn: 'An intern wants a photo beside an unguarded lift opening. Teaching matrix: likelihood $L=4$, severity $S=5$. After guarding and a safe route, likelihood drops to $L=2$. Risk before/after, and the decision?',
      steps: [
        {
          fa: 'ریسک پیش از کنترل:',
          en: 'Risk before control:',
          latex: 'R = L \\times S = 4 \\times 5 = 20'
        },
        {
          fa: 'ریسک باقی‌مانده پس از حفاظ و مسیر امن (شدت ثابت می‌ماند):',
          en: 'Residual risk after guarding (severity unchanged):',
          latex: 'R_{\\text{res}} = 2 \\times 5 = 10'
        },
        {
          fa: 'تصمیم: تا نصب حفاظ، ورود و عکس از لبه ممنوع؛ عکس از فاصلهٔ امن و گزارش خطر به سرپرست و مسئول ایمنی.',
          en: 'Decision: no approach or edge photo until guarded; photograph from a safe distance and report the hazard.',
          latex: 'R=20 \\;\\Rightarrow\\; \\text{No-go}'
        }
      ],
      answerFa: 'ریسک از $20$ به $10$ می‌رسد، اما چون شدت سقوط مرگبار است، حتی ریسک باقی‌مانده هم مجوز نزدیک‌شدن بی‌حفاظ نیست؛ کنترل مهندسی (حفاظ) شرط ورود است.',
      answerEn: 'Risk falls from $20$ to $10$, but with fatal severity even the residual risk never licenses approaching unguarded; the engineering control (guard) is the entry condition.'
    },
    diagramType: 'const_qc_hse_bell',
    diagramCaptionFa: 'ایمنی کارگاه: خطر، کنترل مهندسی و PPE به‌عنوان آخرین لایه (مبحث ۱۲).',
    diagramCaptionEn: 'Site safety: hazard, engineering controls, and PPE as the last layer (Code Chapter 12).',
    commonMistakesFa: [
      'انتخاب محل فقط بر اساس نزدیکی، بدون هدف یادگیری و سرپرست مشخص.',
      'اعتماد به کلاه و کفش ایمنی به‌جای حفاظ، مهار گود و فاصله از بار معلق.',
      'عکس‌گرفتن از لبهٔ دال یا داخل گود برای گزارش، بدون توجه به خطر.',
      'سکوت دربارهٔ خطر مشاهده‌شده از ترس ناراحتی سرپرست کارگاه.'
    ],
    commonMistakesEn: [
      'Choosing a placement only for convenience, with no learning goals or named supervisor.',
      'Trusting helmet and boots instead of guards, excavation support, and load clearance.',
      'Photographing from a slab edge or inside an excavation for the report.',
      'Staying silent about an observed hazard to avoid upsetting the supervisor.'
    ],
    practicalNotesFa: [
      'روز اول: جلسهٔ توجیهی، مسیر خروج، نقطهٔ تجمع و شماره‌های اضطراری را در دفتر ثبت بنویسید.',
      'قبل از هر جبههٔ کاری تازه چهار سؤال خطر/در معرض/کنترل/پیامد را از خودتان بپرسید.',
      'خطر را با تاریخ، محل دقیق و عکس از فاصلهٔ امن گزارش کنید؛ گزارش شفاهیِ بدون ثبت فراموش می‌شود.'
    ],
    practicalNotesEn: [
      'Day one: log the induction, escape route, muster point, and emergency numbers.',
      'Before any new work front, ask the four hazard/exposure/control/consequence questions.',
      'Report hazards with date, exact location, and a safe-distance photo; unrecorded verbal reports vanish.'
    ],
    exercises: [
      {
        id: 'ins_saf_ex1',
        questionFa: 'در ماتریس ۵×۵، کاری با $L=3$ و $S=4$ چه نمرهٔ ریسکی دارد و اگر کنترل اداری احتمال را به ۲ برساند ریسک باقی‌مانده چقدر است؟',
        questionEn: 'In a 5×5 matrix, risk for $L=3$, $S=4$? Residual risk if an administrative control cuts likelihood to 2?',
        solutionFa: '$R=3\\times4=12$ و پس از کنترل $R_{\\text{res}}=2\\times4=8$.',
        solutionEn: '$R=12$; residual $R=8$.',
        solutionLatex: 'R=12,\\quad R_{\\text{res}}=8'
      },
      {
        id: 'ins_saf_ex2',
        questionFa: 'چرا هارنس بدون نقطهٔ اتکا و آموزش، کنترل کافی برای کار در ارتفاع نیست؟',
        questionEn: 'Why is a harness without an anchor point and training not a sufficient fall control?',
        solutionFa: 'هارنس فقط وقتی کار می‌کند که به نقطهٔ اتکای مقاوم وصل، درست تنظیم و کاربر آموزش‌دیده باشد و برنامهٔ نجات پس از سقوط وجود داشته باشد؛ وگرنه حس امنیت کاذب می‌دهد. حفاظ و جلوگیری از سقوط بر مهار سقوط مقدم‌اند.',
        solutionEn: 'A harness works only with a sound anchor, correct fitting, trained user, and a rescue plan; otherwise it gives false security. Guarding/prevention outranks fall arrest.'
      },
      {
        id: 'ins_saf_ex3',
        questionFa: 'سه معیار انتخاب محل کارآموزی را با دلیل بنویسید.',
        questionEn: 'Give three placement-choice criteria with reasons.',
        solutionFa: 'نمونه: مرحلهٔ اجرایی متناسب با هدف یادگیری، سرپرست مشخص و پاسخ‌گو، دسترسی به نقشه و دفتر فنی.',
        solutionEn: 'Example: execution stage matching your goals, a named responsive supervisor, and access to drawings/technical office.'
      },
      {
        id: 'ins_saf_ex4',
        questionFa: 'کارآموز می‌بیند اکیپ زیر بار معلق جرثقیل عبور می‌کند. اقدام درست چیست؟',
        questionEn: 'An intern sees a crew walking under a suspended crane load. Correct action?',
        solutionFa: 'فاصله‌گرفتن از محدودهٔ بار، گزارش فوری و محترمانه به سرپرست/مسئول ایمنی و ثبت در دفتر روزانه؛ کارآموز دستور اجرایی نمی‌دهد اما سکوت هم نمی‌کند.',
        solutionEn: 'Keep clear of the load zone, report immediately and politely to the supervisor/safety officer, and log it; interns do not direct crews, but never stay silent.'
      }
    ],
    summaryFa: 'کارآموزی امن با انتخاب هدفمند محل، شناخت خطرهای مبحث ۱۲، سلسله‌مراتب کنترل و گزارش مستند خطر شروع می‌شود؛ PPE آخرین لایه است.',
    summaryEn: 'A safe internship starts with goal-driven placement choice, Code Chapter 12 hazards, the control hierarchy, and documented hazard reporting; PPE is the last layer.',
    references: [
      'مبحث دوازدهم مقررات ملی ساختمان: ایمنی و حفاظت کار در حین اجرا (ویرایش جاری).',
      'نشریه ۵۵ سازمان برنامه و بودجه: مشخصات فنی عمومی کارهای ساختمانی (تجدیدنظر سوم).',
      'آیین‌نامهٔ کارآموزی دانشگاه محل تحصیل (نامهٔ معرفی، بیمه و ساعات حضور).'
    ],
    recommendedCalcId: 'construction_lab',
    recommendedConstructionMode: 'safety_qc',
    academicExt: {
      lastReviewedDate: '2026-12-27',
      reviewStatus: 'published',
      version: '1.0-internship-general',
      standardDisclaimerFa: 'محتوای آموزشی با اعداد فرضی و بازحساب مستقل با پایتون؛ برای اجرا، قرارداد و ایمنی واقعی به ویرایش جاری مبحث ۱۲، نشریه ۵۵، اسناد پیمان و آیین‌نامه دانشگاه/نظام مهندسی مراجعه شود.',
      standardDisclaimerEn: 'Teaching content with hypothetical numbers independently recomputed in Python; for real execution, contracts and safety use the current Code Chapter 12, Publication 55, contract documents, and university/engineering-organization regulations.',
      tieredExercises: [
        {
          id: 'ins_saf_t1',
          category: 'conceptual',
          categoryFa: 'تمرین مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا در سلسله‌مراتب کنترل، PPE آخرین لایه است؟',
          questionEn: 'Why is PPE the last layer in the control hierarchy?',
          solutionFa: 'چون به رفتار لحظه‌ای فرد وابسته است و خطر را حذف نمی‌کند؛ حفاظ و مهار حتی وقتی فرد اشتباه کند از او محافظت می‌کنند.',
          solutionEn: 'It depends on moment-to-moment behavior and does not remove the hazard; guards and shoring protect even when a person errs.'
        },
        {
          id: 'ins_saf_t2',
          category: 'numerical',
          categoryFa: 'تمرین عددی',
          categoryEn: 'Numerical',
          questionFa: 'ریسک کاری با $L=5$ و $S=3$ و ریسک باقی‌مانده پس از حذف خطر (احتمال ۱) چقدر است؟',
          questionEn: 'Risk for $L=5$, $S=3$, and residual risk after eliminating the hazard (likelihood 1)?',
          solutionFa: '$R=15$ و پس از حذف $R_{\\text{res}}=1\\times3=3$؛ حذف خطر مؤثرترین کنترل است.',
          solutionEn: '$R=15$; after elimination $R_{\\text{res}}=3$ — elimination is the strongest control.',
          solutionLatex: 'R=15,\\quad R_{\\text{res}}=3'
        },
        {
          id: 'ins_saf_t3',
          category: 'combined',
          categoryFa: 'تمرین ترکیبی',
          categoryEn: 'Combined',
          questionFa: 'کارگاه داربست ناقص دارد ولی سرپرست می‌گوید «فقط امروز است، کلاه بگذار و برو بالا». پاسخ حرفه‌ای کارآموز چیست؟',
          questionEn: 'The scaffold is incomplete but the supervisor says “just today, wear a helmet and go up”. Professional intern response?',
          solutionFa: 'بالا نمی‌رود؛ کلاه جای داربست سالم و حفاظ را نمی‌گیرد. موضوع را محترمانه و مستند به مسئول ایمنی/استاد کارآموزی گزارش و در دفتر ثبت می‌نویسد و از پایین مشاهده می‌کند.',
          solutionEn: 'Do not go up; a helmet never replaces a sound scaffold and guards. Report politely in writing to the safety officer/internship instructor, log it, and observe from the ground.'
        },
        {
          id: 'ins_saf_t4',
          category: 'quiz',
          categoryFa: 'کوئیز پایان درس',
          categoryEn: 'End-of-lesson quiz',
          questionFa: 'کدام کنترل بر بقیه مقدم است؟',
          questionEn: 'Which control outranks the others?',
          solutionFa: 'سلسله‌مراتب کنترل از حذف خطر شروع می‌شود و به PPE ختم می‌شود.',
          solutionEn: 'The hierarchy starts with elimination and ends with PPE.',
          optionsFa: ['حذف خطر از منبع', 'کلاه ایمنی', 'تابلوی هشدار', 'آموزش شفاهی'],
          optionsEn: ['Eliminating the hazard at source', 'Safety helmet', 'Warning sign', 'Verbal training'],
          correctIndex: 0
        }
      ],
      flashcards: [
        {
          id: 'ins_saf_fc1',
          category: 'conceptual',
          frontFa: 'سلسله‌مراتب کنترل خطر؟',
          frontEn: 'Hierarchy of controls?',
          backFa: 'حذف ← جایگزینی ← کنترل مهندسی ← کنترل اداری ← PPE.',
          backEn: 'Elimination → substitution → engineering → administrative → PPE.'
        },
        {
          id: 'ins_saf_fc2',
          category: 'formula',
          frontFa: 'نمرهٔ ریسک ماتریس؟',
          frontEn: 'Matrix risk score?',
          backFa: '$R=L\\times S$ (احتمال × شدت).',
          backEn: '$R=L\\times S$ (likelihood × severity).'
        },
        {
          id: 'ins_saf_fc3',
          category: 'definition',
          frontFa: 'مرجع ایمنی کارگاه در ایران؟',
          frontEn: 'Iranian site-safety reference?',
          backFa: 'مبحث ۱۲ مقررات ملی ساختمان: ایمنی و حفاظت کار در حین اجرا.',
          backEn: 'National Building Code Chapter 12: safety during construction.'
        },
        {
          id: 'ins_saf_fc4',
          category: 'conceptual',
          frontFa: 'سه خط قرمز کارآموز؟',
          frontEn: 'Three intern red lines?',
          backFa: 'زیر بار معلق، داخل گود بدون مهار و کنار لبهٔ بدون حفاظ هرگز.',
          backEn: 'Never under a suspended load, in an unsupported excavation, or beside an unguarded edge.'
        }
      ],
      crossFacultyLinks: [
        {
          facultyId: 'fac10',
          lessonId: 'f10_hse',
          labelFa: 'ایمنی و HSE کارگاه (مبحث ۱۲ و OSHA)',
          labelEn: 'Site HSE (Code 12 & OSHA)',
          relationFa: 'عمق کامل ایمنی، نرخ‌های حادثه و مدیریت HSE در این درس است.',
          relationEn: 'Full HSE depth, incident rates, and safety management live there.',
          direction: 'application'
        },
        {
          facultyId: 'fac10',
          lessonId: 'f10_execution_methods',
          labelFa: 'روش‌های اجرا مطابق نشریه ۵۵',
          labelEn: 'Field Execution Methods (Pub. 55)',
          relationFa: 'روش اجرای ایمن هر فعالیت را کنار خطرهای آن ببینید.',
          relationEn: 'See each activity’s safe execution method beside its hazards.',
          direction: 'application'
        }
      ]
    }
  },
  f10_internship_drawings_logs: {
    subtopicId: 'f10_internship_drawings_logs',
    facultyId: 'fac10',
    code: 'CM-095',
    titleFa: 'کارآموزی ۲: خواندن نقشه در کارگاه، صورت‌جلسه و گزارش روزانه',
    titleEn: 'Internship 2: Reading Drawings on Site, Minutes & the Daily Report',
    prerequisitesFa: ['کارآموزی ۱: ایمنی کارگاه (CM-094)', 'رسم فنی و نقشه‌کشی ساختمان (CM-090)'],
    prerequisitesEn: ['Internship 1: site safety (CM-094)', 'Technical drawing & building drafting (CM-090)'],
    learningObjectivesFa: [
      'خواندن هماهنگ پلان، مقطع، نما و جزئیات و کنترل آکس، تراز و ابعاد در محل با متر و تراز.',
      'تفکیک سندهای کارگاه: نقشهٔ اجرایی، دستورکار، صورت‌جلسه، RFI و گزارش روزانه و نقش هرکدام.',
      'نوشتن گزارش روزانهٔ قابل‌ردیابی با منبع هر عدد و عکس مقیاس‌دار.'
    ],
    learningObjectivesEn: [
      'Read plan, section, elevation, and details together and check grids, levels, and dimensions on site.',
      'Distinguish site documents: construction drawings, instructions, minutes, RFIs, and daily reports.',
      'Write a traceable daily report sourcing every number, with scaled photos.'
    ],
    introductionFa: 'کارگاه با سند اداره می‌شود، نه با حافظه. کارآموزی که نقشه را در محل می‌خواند، ابعاد را کنترل می‌کند و گزارش روزانهٔ مستند می‌نویسد، از تماشاچی به عضو دفتر فنی تبدیل می‌شود؛ و همین سندها بعداً مبنای متره، صورت‌وضعیت و حل اختلاف‌اند.',
    introductionEn: 'Sites run on documents, not memory. An intern who reads drawings in place, checks dimensions, and writes a documented daily report becomes part of the technical office — and those documents later ground quantities, billing, and dispute resolution.',
    conceptualExplanationFa: [
      '**خواندن هماهنگ نقشه‌ها**: هیچ نقشه‌ای تنها خوانده نمی‌شود؛ پلان آکس‌ها و ابعاد افقی را می‌دهد، مقطع ترازها و ضخامت‌ها را، نما بازشوها و ارتفاع‌ها را و جزئیات (Detail) اتصال‌ها را. پیش از هر فعالیت، شماره و ویرایش (Revision) نقشه را با آخرین ابلاغ کنترل کنید؛ اجرای نقشهٔ قدیمی از رایج‌ترین و پرهزینه‌ترین خطاهای کارگاه است. مقیاس را همیشه چک کنید: روی نقشهٔ ۱:۵۰ هر سانتی‌متر برابر ۵۰ سانتی‌متر واقعی است، اما ملاک اجرا عددِ نوشته‌شده (Dimension) است، نه اندازه‌گیری با خط‌کش روی کاغذ چاپ‌شده.',
      '**کنترل در محل**: آکس ستون‌ها، تراز کف و قالب، پوشش بتن (Cover)، قطر و فاصلهٔ میلگرد و ابعاد بازشو را با متر، شاقول و تراز کنترل و نتیجه را با عدد و واحد در دفتر ثبت بنویسید؛ «خوب بود» گزارش نیست. هر عدد سه منبع ممکن دارد: نقشه، اندازه‌گیری شما، یا گفتهٔ سرپرست؛ در گزارش این سه را جدا مشخص کنید تا خواننده بداند چه چیزی را خودش می‌تواند دوباره اندازه بگیرد.',
      '**سندهای کارگاه و نقش هرکدام**: نقشه و مشخصات فنی «چه چیزی» را می‌گویند؛ دستورکار (Site Instruction) تغییر یا دستور رسمی دستگاه نظارت است؛ صورت‌جلسه تصمیم‌های جلسه را با مسئول و مهلت هر اقدام ثبت می‌کند؛ RFI درخواست رسمی رفع ابهام از طراح/مشاور است و تا پاسخ آن، اجرای بخش مبهم ریسک دارد؛ و گزارش روزانه واقعیت هر روز را ثبت می‌کند: نیرو و ماشین‌آلات، فعالیت و مقدار اجراشده، مصالح ورودی، آب‌وهوا، توقف‌ها و موانع. صورت‌جلسه‌ای که مسئول و تاریخ اقدام ندارد، فقط خاطرهٔ جلسه است.',
      '**گزارش روزانهٔ خوب**: کوتاه، عدددار و قابل‌ردیابی است: تاریخ و جبههٔ کاری، فعالیت و نقشهٔ مرجع با شمارهٔ ویرایش، مقادیر اجراشده با واحد، عکس با متر یا شاخص مقیاس و جهت دید، آزمایش‌های انجام‌شده و نتیجه، و سؤال‌های باز برای فردا. همین گزارش، هفته‌ها بعد، سند اثبات پیشرفت، تأخیر مجاز یا کار اضافی می‌شود؛ برای همین در شرایط عمومی پیمان (نشریه ۴۳۱۱) ثبت و ابلاغ به‌موقع اهمیت حقوقی دارد.'
    ],
    conceptualExplanationEn: [
      '**Read drawings together**: no sheet stands alone — plans give grids and horizontal dimensions, sections give levels and thicknesses, elevations give openings and heights, details give connections. Before any activity check the drawing number and revision against the latest issue; building from a superseded revision is a classic costly error. Check scale (1:50 means 1 cm = 50 cm), but the written dimension governs, never ruler measurements on a print.',
      '**Check in place**: verify column grids, floor/formwork levels, concrete cover, bar diameter/spacing, and opening sizes with tape, plumb, and level, logging numbers with units; “looked fine” is not a report. Every number has a source — drawing, your measurement, or supervisor statement — and the report must separate them.',
      '**Site documents and their roles**: drawings/specs say what to build; a site instruction orders a change formally; minutes record decisions with an owner and deadline per action; an RFI formally asks the designer/consultant to clarify, and building the unclear part before the answer is a risk; the daily report records each day’s reality: labor and plant, work done with quantities, material deliveries, weather, stoppages, and obstacles. Minutes without owners and dates are just meeting memories.',
      '**A good daily report** is short, numeric, and traceable: date and work front, activity and reference drawing with revision, quantities with units, photos with a tape/scale and viewing direction, tests and results, and open questions for tomorrow. Weeks later it evidences progress, excusable delay, or extra work — which is why timely recording matters legally under the general conditions (Publication 4311).'
    ],
    definitions: [
      {
        termFa: 'ویرایش نقشه (Revision)',
        termEn: 'Drawing Revision',
        defFa: 'نسخهٔ اصلاح‌شدهٔ نقشه با شمارهٔ ویرایش؛ فقط آخرین ویرایش ابلاغ‌شده ملاک اجراست.',
        defEn: 'A revised drawing issue; only the latest issued revision governs construction.'
      },
      {
        termFa: 'صورت‌جلسه',
        termEn: 'Meeting Minutes',
        defFa: 'سند تصمیم‌های جلسه با اقدام، مسئول و مهلت هر مورد؛ امضای طرف‌ها به آن اعتبار می‌دهد.',
        defEn: 'Record of meeting decisions with action, owner, and deadline; signatures give it force.'
      },
      {
        termFa: 'RFI',
        termEn: 'Request for Information',
        defFa: 'درخواست رسمی رفع ابهام نقشه یا مشخصات از طراح/مشاور، با پاسخ مستند.',
        defEn: 'Formal request to the designer/consultant to clarify drawings/specs, with a documented reply.'
      },
      {
        termFa: 'گزارش روزانه',
        termEn: 'Daily Report',
        defFa: 'ثبت روزانهٔ نیرو، ماشین‌آلات، فعالیت و مقدار، مصالح، هوا و موانع کارگاه.',
        defEn: 'Daily record of labor, plant, work and quantities, materials, weather, and obstacles.'
      }
    ],
    formulas: [
      {
        nameFa: 'تبدیل مقیاس نقشه',
        nameEn: 'Drawing Scale Conversion',
        latex: 'L_{\\text{real}} = L_{\\text{paper}} \\times N',
        symbolsFa: 'در مقیاس $1:N$؛ ملاک نهایی همیشه عدد نوشته‌شده روی نقشه است.',
        symbolsEn: 'At scale $1:N$; the written dimension always governs.'
      },
      {
        nameFa: 'وزن واحد میلگرد',
        nameEn: 'Rebar Unit Weight',
        latex: 'w \\approx 0.006165\\, d^2 \\;\\text{kg/m}',
        symbolsFa: '$d$: قطر میلگرد برحسب میلی‌متر؛ برای کنترل سریع لیستوفر و تحویل مصالح.',
        symbolsEn: '$d$: bar diameter in mm; quick check for bar schedules and deliveries.'
      }
    ],
    units: [
      {
        quantityFa: 'طول و تراز',
        quantityEn: 'Length & Level',
        siUnit: 'm (cm در جزئیات)',
        noteFa: 'ترازها را با مبنای مشخص (کد صفر پروژه) بنویسید.',
        noteEn: 'State levels against the project datum.'
      },
      {
        quantityFa: 'مقیاس نقشه',
        quantityEn: 'Drawing Scale',
        siUnit: '1:N',
        noteFa: 'پلان معمولاً ۱:۵۰ یا ۱:۱۰۰ و جزئیات ۱:۱۰ یا ۱:۲۰.',
        noteEn: 'Plans often 1:50/1:100, details 1:10/1:20.'
      },
      {
        quantityFa: 'وزن میلگرد',
        quantityEn: 'Rebar Weight',
        siUnit: 'kg/m',
        noteFa: 'تحویل و مترهٔ آرماتور با کیلوگرم و تن ثبت می‌شود.',
        noteEn: 'Reinforcement delivery/takeoff in kg and tonnes.'
      }
    ],
    workedExample: {
      titleFa: 'کنترل ابعاد و وزن میلگرد از روی نقشه',
      titleEn: 'Checking a Dimension and Rebar Weight from a Drawing',
      givenFa: 'روی پلان ۱:۵۰ فاصلهٔ دو آکس روی کاغذ $4.2\\;\\text{cm}$ اندازه‌گیری می‌شود و عدد نوشته‌شده روی نقشه $2.10\\;\\text{m}$ است. همچنین برای کنترل تحویل، وزن ۱۰ شاخه میلگرد $\\Phi16$ به طول $6\\;\\text{m}$ را برآورد کنید.',
      givenEn: 'On a 1:50 plan two grids measure $4.2$ cm on paper; the written dimension is $2.10$ m. Also estimate the weight of 10 bars $\\Phi16$, $6$ m each, for a delivery check.',
      steps: [
        {
          fa: 'تبدیل مقیاس و مقایسه با عدد نقشه:',
          en: 'Scale conversion vs. written dimension:',
          latex: 'L = 4.2\\;\\text{cm} \\times 50 = 210\\;\\text{cm} = 2.10\\;\\text{m}'
        },
        {
          fa: 'وزن واحد میلگرد ۱۶:',
          en: 'Unit weight of Ø16 bar:',
          latex: 'w = 0.006165 \\times 16^2 = 1.578\\;\\text{kg/m}'
        },
        {
          fa: 'وزن کل ۱۰ شاخهٔ ۶ متری:',
          en: 'Total weight of ten 6 m bars:',
          latex: 'W = 10 \\times 6 \\times 1.578 = 94.7\\;\\text{kg}'
        }
      ],
      answerFa: 'مقیاس با عدد نوشته‌شده ($2.10\\;\\text{m}$) سازگار است و وزن برآوردی میلگردها حدود $94.7\\;\\text{kg}$ است؛ اختلاف زیاد با باسکول/فاکتور یعنی بازشماری و کنترل قطر.',
      answerEn: 'Scale agrees with the written $2.10$ m; bars weigh about $94.7$ kg — a large gap vs. weighbridge/invoice means recount and check diameter.'
    },
    diagramType: 'const_takeoff_frame',
    diagramCaptionFa: 'خواندن هماهنگ نقشه و کنترل ابعاد و مقادیر در محل، پیش از اجرا و متره.',
    diagramCaptionEn: 'Coordinated drawing reading and in-place dimension/quantity checks before execution and takeoff.',
    commonMistakesFa: [
      'اجرا از روی ویرایش قدیمی نقشه، بدون کنترل آخرین ابلاغ.',
      'اندازه‌گیری با خط‌کش روی چاپ به‌جای عدد نوشته‌شدهٔ نقشه.',
      'گزارش روزانهٔ کلی و بدون عدد، واحد، نقشهٔ مرجع و عکس مقیاس‌دار.',
      'صورت‌جلسه بدون اقدام، مسئول و مهلت مشخص.'
    ],
    commonMistakesEn: [
      'Building from a superseded drawing revision.',
      'Ruler-measuring a print instead of using written dimensions.',
      'Vague daily reports without numbers, units, reference drawings, or scaled photos.',
      'Minutes with no action, owner, or deadline.'
    ],
    practicalNotesFa: [
      'شماره و ویرایش نقشهٔ هر فعالیت را در گزارش روزانه بنویسید.',
      'عکس را با متر باز و از جهت مشخص بگیرید تا ماه‌ها بعد هم قابل تفسیر باشد.',
      'ابهام نقشه را همان روز به‌صورت سؤال مکتوب (RFI) درآورید، نه حدس در محل.'
    ],
    practicalNotesEn: [
      'Log drawing number and revision for every activity in the daily report.',
      'Photograph with an open tape from a stated direction so it stays interpretable months later.',
      'Turn drawing ambiguity into a written RFI the same day, not a site guess.'
    ],
    exercises: [
      {
        id: 'ins_drw_ex1',
        questionFa: 'فاصله‌ای روی نقشهٔ ۱:۱۰۰ برابر $3.5\\;\\text{cm}$ است؛ طول واقعی چقدر است؟',
        questionEn: 'A distance measures $3.5$ cm on a 1:100 drawing; real length?',
        solutionFa: '$L=3.5\\times100=350\\;\\text{cm}=3.50\\;\\text{m}$؛ ملاک اجرا عدد نوشته‌شده است.',
        solutionEn: '$L=3.50$ m; the written dimension governs.',
        solutionLatex: 'L = 3.50\\;\\text{m}'
      },
      {
        id: 'ins_drw_ex2',
        questionFa: 'وزن واحد میلگرد $\\Phi20$ و وزن یک شاخهٔ ۱۲ متری آن چقدر است؟',
        questionEn: 'Unit weight of Ø20 bar and weight of one 12 m bar?',
        solutionFa: '$w=0.006165\\times400=2.466\\;\\text{kg/m}$ و شاخهٔ ۱۲ متری $29.6\\;\\text{kg}$.',
        solutionEn: '$w=2.466$ kg/m; 12 m bar $29.6$ kg.',
        solutionLatex: 'w=2.466\\;\\text{kg/m},\\quad W=29.6\\;\\text{kg}'
      },
      {
        id: 'ins_drw_ex3',
        questionFa: 'برای یک روز بتن‌ریزی، پنج قلم گزارش روزانه بنویسید.',
        questionEn: 'List five daily-report items for a concreting day.',
        solutionFa: 'نمونه: نقشه و ویرایش مرجع، حجم بتن اجراشده و شمارهٔ تراک‌ها، اسلامپ و نمونه‌های گرفته‌شده، تعداد نیرو و پمپ، هوا و ساعت شروع/پایان و توقف‌ها.',
        solutionEn: 'Example: reference drawing/revision, volume placed and truck numbers, slump and samples taken, crew and pump, weather, start/finish times and stoppages.'
      },
      {
        id: 'ins_drw_ex4',
        questionFa: 'تفاوت دستورکار و RFI چیست و هرکدام از چه کسی صادر می‌شود؟',
        questionEn: 'Difference between a site instruction and an RFI, and who issues each?',
        solutionFa: 'دستورکار دستور رسمی دستگاه نظارت/مشاور به پیمانکار برای اجرا یا تغییر است؛ RFI درخواست پیمانکار از طراح/مشاور برای رفع ابهام است و پاسخ آن مبنای اجرا می‌شود.',
        solutionEn: 'An instruction is the supervision/consultant’s formal order to the contractor; an RFI is the contractor’s clarification request to the designer/consultant, whose reply then governs.'
      }
    ],
    summaryFa: 'نقشهٔ هماهنگ و آخرین ویرایش، کنترل عددی در محل و گزارش روزانهٔ مستند، سه عادت دفتر فنی کارگاه‌اند.',
    summaryEn: 'Coordinated latest-revision drawings, numeric in-place checks, and documented daily reports are the technical office’s three habits.',
    references: [
      'نشریه ۵۵ سازمان برنامه و بودجه: مشخصات فنی عمومی کارهای ساختمانی (تجدیدنظر سوم).',
      'نشریه ۴۳۱۱ سازمان برنامه و بودجه: شرایط عمومی پیمان (ثبت و ابلاغ اسناد کارگاه).',
      'F. Ching, Building Construction Illustrated, 6th ed., Wiley.'
    ],
    recommendedCalcId: 'construction_lab',
    recommendedConstructionMode: 'takeoff_concrete',
    academicExt: {
      lastReviewedDate: '2026-12-27',
      reviewStatus: 'published',
      version: '1.0-internship-general',
      standardDisclaimerFa: 'محتوای آموزشی با اعداد فرضی و بازحساب مستقل با پایتون؛ برای اجرا، قرارداد و ایمنی واقعی به ویرایش جاری مبحث ۱۲، نشریه ۵۵، اسناد پیمان و آیین‌نامه دانشگاه/نظام مهندسی مراجعه شود.',
      standardDisclaimerEn: 'Teaching content with hypothetical numbers independently recomputed in Python; for real execution, contracts and safety use the current Code Chapter 12, Publication 55, contract documents, and university/engineering-organization regulations.',
      tieredExercises: [
        {
          id: 'ins_drw_t1',
          category: 'conceptual',
          categoryFa: 'تمرین مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا عدد نوشته‌شدهٔ نقشه بر اندازه‌گیری با خط‌کش مقدم است؟',
          questionEn: 'Why does the written dimension outrank ruler measurement?',
          solutionFa: 'چاپ و کپی مقیاس را تغییر می‌دهد و خطای خواندن دارد؛ عدد نوشته‌شده تعهد طراح و مبنای قرارداد و متره است.',
          solutionEn: 'Printing/copying distorts scale and reading errs; the written dimension is the designer’s commitment and the contract/takeoff basis.'
        },
        {
          id: 'ins_drw_t2',
          category: 'numerical',
          categoryFa: 'تمرین عددی',
          categoryEn: 'Numerical',
          questionFa: 'وزن ۲۰ شاخه میلگرد $\\Phi12$ به طول $6\\;\\text{m}$ چقدر است؟',
          questionEn: 'Weight of 20 bars Ø12, 6 m each?',
          solutionFa: '$w=0.006165\\times144=0.888\\;\\text{kg/m}$؛ $W=20\\times6\\times0.888=106.5\\;\\text{kg}$.',
          solutionEn: '$w=0.888$ kg/m; $W=106.5$ kg.',
          solutionLatex: 'W = 106.5\\;\\text{kg}'
        },
        {
          id: 'ins_drw_t3',
          category: 'combined',
          categoryFa: 'تمرین ترکیبی',
          categoryEn: 'Combined',
          questionFa: 'در محل، فاصلهٔ آکس‌ها ۵ سانتی‌متر با نقشه اختلاف دارد و بتن‌ریزی فرداست. اقدام درست چیست؟',
          questionEn: 'Grid spacing on site differs from the drawing by 5 cm; pour is tomorrow. Correct action?',
          solutionFa: 'توقف حدس و اجرا؛ اندازه‌گیری دوباره با مبنای آکس، ثبت مستند اختلاف، اطلاع به سرپرست و دستگاه نظارت و در صورت ابهام RFI؛ بتن‌ریزی فقط پس از تعیین تکلیف مکتوب.',
          solutionEn: 'No guessing or pouring: re-measure from grid datum, document the gap, inform supervisor/supervision, raise an RFI if ambiguous, pour only after written resolution.'
        },
        {
          id: 'ins_drw_t4',
          category: 'quiz',
          categoryFa: 'کوئیز پایان درس',
          categoryEn: 'End-of-lesson quiz',
          questionFa: 'کدام سند تصمیم جلسه را با مسئول و مهلت ثبت می‌کند؟',
          questionEn: 'Which document records meeting decisions with owner and deadline?',
          solutionFa: 'صورت‌جلسه سند تصمیم، اقدام، مسئول و مهلت است.',
          solutionEn: 'Minutes record decision, action, owner, and deadline.',
          optionsFa: ['گزارش روزانه', 'صورت‌جلسه', 'فاکتور مصالح', 'پلان معماری'],
          optionsEn: ['Daily report', 'Meeting minutes', 'Material invoice', 'Architectural plan'],
          correctIndex: 1
        }
      ],
      flashcards: [
        {
          id: 'ins_drw_fc1',
          category: 'formula',
          frontFa: 'تبدیل مقیاس ۱:N؟',
          frontEn: 'Scale 1:N conversion?',
          backFa: '$L_{\\text{real}}=L_{\\text{paper}}\\times N$؛ عدد نوشته‌شده ملاک است.',
          backEn: '$L_{\\text{real}}=L_{\\text{paper}}\\times N$; written dimension governs.'
        },
        {
          id: 'ins_drw_fc2',
          category: 'formula',
          frontFa: 'وزن واحد میلگرد؟',
          frontEn: 'Rebar unit weight?',
          backFa: '$w\\approx0.006165\\,d^2$ kg/m با $d$ برحسب mm.',
          backEn: '$w\\approx0.006165\\,d^2$ kg/m, $d$ in mm.'
        },
        {
          id: 'ins_drw_fc3',
          category: 'definition',
          frontFa: 'RFI چیست؟',
          frontEn: 'What is an RFI?',
          backFa: 'درخواست رسمی رفع ابهام نقشه/مشخصات از طراح یا مشاور.',
          backEn: 'Formal clarification request to designer/consultant.'
        },
        {
          id: 'ins_drw_fc4',
          category: 'conceptual',
          frontFa: 'پنج قلم گزارش روزانه؟',
          frontEn: 'Five daily-report items?',
          backFa: 'نیرو و ماشین، فعالیت و مقدار، نقشهٔ مرجع، مصالح و هوا، موانع و توقف‌ها.',
          backEn: 'Labor/plant, work/quantities, reference drawing, materials/weather, obstacles/stoppages.'
        }
      ],
      crossFacultyLinks: [
        {
          facultyId: 'fac10',
          lessonId: 'f10_blueprints',
          labelFa: 'نقشه‌خوانی هماهنگ و قواعد اندازه‌گیری',
          labelEn: 'Coordinated Blueprints & Measurement Rules',
          relationFa: 'قواعد کامل نقشه‌خوانی و اندازه‌گیری در این درس است.',
          relationEn: 'Full drawing-reading and measurement rules live there.',
          direction: 'prerequisite'
        },
        {
          facultyId: 'fac10',
          lessonId: 'f10_pm',
          labelFa: 'مدیریت محدوده، WBS و مکاتبات',
          labelEn: 'Scope, WBS & Site Correspondence',
          relationFa: 'مکاتبات و سندهای پروژه در سطح مدیریت پروژه.',
          relationEn: 'Project correspondence and documents at PM level.',
          direction: 'application'
        }
      ]
    }
  },
  f10_internship_takeoff_billing: {
    subtopicId: 'f10_internship_takeoff_billing',
    facultyId: 'fac10',
    code: 'CM-096',
    titleFa: 'کارآموزی ۳: متره و برآورد کارگاهی و صورت‌وضعیت مقدماتی',
    titleEn: 'Internship 3: Site Quantity Takeoff, Estimating & Introductory Interim Billing',
    prerequisitesFa: ['کارآموزی ۲: نقشه‌خوانی و گزارش روزانه (CM-095)', 'آشنایی با واحدها و هندسهٔ احجام ساده'],
    prerequisitesEn: ['Internship 2: drawings & daily reports (CM-095)', 'Units and simple solid geometry'],
    learningObjectivesFa: [
      'مترهٔ کارگاهی یک عضو ساده با کسر بازشوها و ثبت قابل‌بازبینی (ریز‌متره).',
      'تفکیک مترهٔ برآوردی، مترهٔ اجراشده و صورت‌وضعیت موقت تجمعی.',
      'محاسبهٔ مبلغ دوره، سپردهٔ حسن انجام کار و مبلغ قابل‌پرداخت با اعداد فرضی روشن.'
    ],
    learningObjectivesEn: [
      'Take off a simple element deducting openings, with an auditable quantity sheet.',
      'Distinguish estimated quantities, executed quantities, and cumulative interim billing.',
      'Compute period amount, retention, and payable sum with clearly hypothetical rates.'
    ],
    introductionFa: 'متره زبان پول در کارگاه است: هر مترمکعب بتن و هر کیلو میلگرد سرانجام به صورت‌وضعیت و پرداخت تبدیل می‌شود. کارآموز با یک ریز‌مترهٔ تمیز و یک صورت‌وضعیت مقدماتی می‌فهمد عددهای دفتر فنی از کجا می‌آیند و چرا سند روزانه و صورت‌جلسه پشتوانهٔ آن‌هاست.',
    introductionEn: 'Quantities are the language of money on site: every cubic meter and kilogram becomes billing and payment. With one clean takeoff sheet and an introductory interim statement, an intern sees where technical-office numbers come from and why daily records and minutes back them.',
    conceptualExplanationFa: [
      '**ریز‌مترهٔ قابل‌بازبینی**: متره یعنی محاسبهٔ مقدار کار از روی نقشه و مشخصات، با واحد درست هر ردیف (مترمکعب بتن، مترمربع قالب و دیوار، کیلوگرم میلگرد، مترطول لوله). ریز‌مترهٔ خوب برای هر ردیف مرجع نقشه، ابعاد، تعداد، محاسبه و نتیجه را نشان می‌دهد تا نفر دوم بدون پرسش آن را بازبینی کند. بازشوها و قسمت‌های اجراشده‌نشده کسر می‌شوند و گردکردن فقط در انتها انجام می‌شود، نه وسط محاسبه.',
      '**برآورد، اجرا و صورت‌وضعیت**: مترهٔ برآوردی پیش از اجرا برای بودجه و سفارش مصالح است و پرت و گردکردن سفارش دارد؛ مترهٔ اجراشده مقدار واقعی انجام‌شده تا امروز است؛ و صورت‌وضعیت موقت سند پرداخت دوره‌ای پیمانکار است که معمولاً به‌صورت تجمعی تنظیم می‌شود: مقدار تجمعی تا پایان دوره منهای مقدار تجمعی دورهٔ قبل، ضربدر بهای واحد پیمان. در پیمان‌های فهرست‌بهایی، بهای واحد از فهرست‌بها و پیشنهاد پیمانکار می‌آید و قواعد اندازه‌گیری مقدمات فهرست‌بها ملاک است؛ این درس فقط منطق محاسبه را با بهای فرضی آموزش می‌دهد.',
      '**کسورات و مبلغ قابل‌پرداخت**: از مبلغ ناخالص دوره، طبق اسناد پیمان کسوراتی مانند سپردهٔ حسن انجام کار (در شرایط عمومی پیمان نشریه ۴۳۱۱ معمولاً ۱۰٪ صورت‌وضعیت موقت، تا سقف مقرر)، بازپرداخت پیش‌پرداخت و کسور قانونی کسر می‌شود تا مبلغ قابل‌پرداخت برسد. درصد و سقف دقیق همیشه از پیمان همان پروژه خوانده می‌شود، نه از حافظه. کار اضافی و تغییر مقادیر هم فقط با دستورکار و صورت‌جلسهٔ معتبر وارد صورت‌وضعیت می‌شود؛ اجرای بدون دستور، ریسک عدم پرداخت دارد.',
      '**کنترل متقابل عددها**: متره را با سه کنترل بسنجید: مقایسه با سفارش و تحویل مصالح (تراک‌های بتن، باسکول میلگرد)، مقایسه با پیشرفت فیزیکی و گزارش روزانه، و بازحساب مستقل نفر دوم. اختلاف بزرگ بین حجم بتن صورت‌وضعیت و برگه‌های تحویل کارخانه، یا بین وزن میلگرد و فاکتورها، علامت خطا یا سند گمشده است و باید پیش از امضا روشن شود.'
    ],
    conceptualExplanationEn: [
      '**Auditable takeoff**: takeoff computes work quantities from drawings/specs in each item’s correct unit (m³ concrete, m² formwork/wall, kg rebar, m pipe). A good quantity sheet shows drawing reference, dimensions, count, calculation, and result per line so a second person can audit it unaided. Deduct openings and unexecuted parts; round only at the end.',
      '**Estimate, execution, billing**: estimated quantities precede work for budgeting/ordering and include waste/rounding; executed quantities are what is actually done to date; the interim payment statement (IPC) is the periodic payment document, usually cumulative: cumulative quantity to this period minus cumulative to last period, times the contract unit rate. In unit-price contracts rates come from the price list and bid, measured by its preamble rules; this lesson teaches only the arithmetic with a hypothetical rate.',
      '**Deductions and payable amount**: contract deductions — retention (commonly 10% of interim statements under Publication 4311 general conditions, up to a stated cap), advance-payment recovery, and statutory deductions — reduce the period gross to the payable sum. Exact percentages/caps always come from that project’s contract, never memory. Extra/varied work enters billing only with a valid instruction/minutes; undocumented extra work risks non-payment.',
      '**Cross-check numbers**: test quantities three ways — against material orders/deliveries (concrete trucks, rebar weighbridge), against physical progress and daily reports, and by independent re-measurement. A large gap between billed concrete and plant delivery tickets, or rebar weight and invoices, signals error or missing documents to resolve before signing.'
    ],
    definitions: [
      {
        termFa: 'ریز‌متره',
        termEn: 'Quantity Sheet (Takeoff)',
        defFa: 'جدول محاسبهٔ مقدار هر ردیف با مرجع نقشه، ابعاد و نتیجهٔ قابل‌بازبینی.',
        defEn: 'Per-item quantity calculation with drawing reference, dimensions, and auditable result.'
      },
      {
        termFa: 'صورت‌وضعیت موقت',
        termEn: 'Interim Payment Certificate (IPC)',
        defFa: 'سند پرداخت دوره‌ای بر مبنای مقادیر تجمعی اجراشده و بهای واحد پیمان.',
        defEn: 'Periodic payment document based on cumulative executed quantities and contract rates.'
      },
      {
        termFa: 'سپردهٔ حسن انجام کار',
        termEn: 'Retention Money',
        defFa: 'بخشی از هر صورت‌وضعیت که طبق پیمان نزد کارفرما نگه داشته و پس از تحویل و رفع نقص آزاد می‌شود.',
        defEn: 'Portion of each statement withheld by the employer under the contract, released after handover/defects.'
      },
      {
        termFa: 'بهای واحد',
        termEn: 'Unit Rate',
        defFa: 'قیمت هر واحد مقدار یک ردیف کار در پیمان (مثلاً ریال بر مترمکعب).',
        defEn: 'Contract price per unit quantity of a work item (e.g. Rial/m³).'
      }
    ],
    formulas: [
      {
        nameFa: 'مبلغ ناخالص دوره (تجمعی)',
        nameEn: 'Period Gross (Cumulative)',
        latex: 'A_{\\text{period}} = (Q_{\\text{cum}} - Q_{\\text{prev}}) \\times p',
        symbolsFa: '$Q$: مقدار تجمعی اجراشده و $p$: بهای واحد پیمان.',
        symbolsEn: '$Q$: cumulative executed quantity, $p$: contract unit rate.'
      },
      {
        nameFa: 'مبلغ قابل‌پرداخت',
        nameEn: 'Payable Amount',
        latex: 'A_{\\text{pay}} = A_{\\text{period}} - R - D',
        symbolsFa: '$R$: سپردهٔ حسن انجام کار و $D$: سایر کسور پیمان و قانونی.',
        symbolsEn: '$R$: retention, $D$: other contract/statutory deductions.'
      }
    ],
    units: [
      {
        quantityFa: 'حجم بتن و خاک',
        quantityEn: 'Concrete/Earth Volume',
        siUnit: 'm³',
        noteFa: 'با ابعاد خالص و کسر بازشوها طبق قواعد اندازه‌گیری.',
        noteEn: 'Net dimensions, openings deducted per measurement rules.'
      },
      {
        quantityFa: 'سطح قالب و دیوار',
        quantityEn: 'Formwork/Wall Area',
        siUnit: 'm²',
        noteFa: 'سطح تماس قالب با بتن یا سطح خالص دیوار.',
        noteEn: 'Formwork contact area or net wall area.'
      },
      {
        quantityFa: 'مبلغ',
        quantityEn: 'Amount',
        siUnit: 'ریال (Rial)',
        noteFa: 'بهای این درس فرضی آموزشی است، نه فهرست‌بهای جاری.',
        noteEn: 'Rates here are teaching-hypothetical, not current price lists.'
      }
    ],
    workedExample: {
      titleFa: 'مترهٔ دیوار و صورت‌وضعیت موقت بتن (اعداد فرضی)',
      titleEn: 'Wall Takeoff & Interim Concrete Billing (Hypothetical Rates)',
      givenFa: 'الف) دیواری به طول $12\\;\\text{m}$، ارتفاع $3\\;\\text{m}$ و ضخامت $0.20\\;\\text{m}$ دو در $0.9\\times2.1\\;\\text{m}$ و یک پنجرهٔ $1.5\\times1.5\\;\\text{m}$ دارد؛ حجم خالص دیوار چقدر است؟ ب) مقدار تجمعی بتن اجراشده تا این دوره $48.6\\;\\text{m}^3$ و تا دورهٔ قبل $31.2\\;\\text{m}^3$ است؛ بهای واحد فرضی $2{,}450{,}000$ ریال بر مترمکعب و سپردهٔ حسن انجام کار $10\\%$ است. مبلغ قابل‌پرداخت این دوره (پیش از سایر کسور) چقدر است؟',
      givenEn: '(a) A wall $12$ m × $3$ m × $0.20$ m has two doors $0.9\\times2.1$ m and one window $1.5\\times1.5$ m; net volume? (b) Cumulative concrete $48.6$ m³ this period vs $31.2$ m³ last; hypothetical rate $2{,}450{,}000$ Rial/m³, retention $10\\%$. Payable this period before other deductions?',
      steps: [
        {
          fa: 'سطح ناخالص و بازشوها:',
          en: 'Gross area and openings:',
          latex: 'A_{\\text{gross}}=36.00\\;\\text{m}^2,\\quad A_{\\text{open}}=2(0.9\\times2.1)+1.5\\times1.5=6.03\\;\\text{m}^2'
        },
        {
          fa: 'حجم خالص دیوار:',
          en: 'Net wall volume:',
          latex: 'V=(36.00-6.03)\\times0.20=5.994\\approx6.00\\;\\text{m}^3'
        },
        {
          fa: 'مقدار و مبلغ ناخالص این دوره:',
          en: 'Period quantity and gross:',
          latex: '\\Delta Q=48.6-31.2=17.4\\;\\text{m}^3,\\quad A=17.4\\times2{,}450{,}000=42{,}630{,}000\\;\\text{Rial}'
        },
        {
          fa: 'کسر سپردهٔ ۱۰٪ و مبلغ قابل‌پرداخت:',
          en: 'Less 10% retention:',
          latex: 'R=4{,}263{,}000,\\quad A_{\\text{pay}}=42{,}630{,}000-4{,}263{,}000=38{,}367{,}000\\;\\text{Rial}'
        }
      ],
      answerFa: 'حجم خالص دیوار حدود $6.00\\;\\text{m}^3$ و مبلغ قابل‌پرداخت دوره، با بهای فرضی و پیش از سایر کسور، $38{,}367{,}000$ ریال است؛ در پروژهٔ واقعی بهای واحد، درصد سپرده و قواعد اندازه‌گیری از اسناد همان پیمان خوانده می‌شود.',
      answerEn: 'Net wall volume is about $6.00$ m³ and the period payable, at the hypothetical rate before other deductions, is $38{,}367{,}000$ Rial; on a real project rate, retention, and measurement rules come from that contract.'
    },
    diagramType: 'const_evm_scurve',
    diagramCaptionFa: 'از مترهٔ اجراشده تا صورت‌وضعیت تجمعی و مبلغ قابل‌پرداخت دوره.',
    diagramCaptionEn: 'From executed quantities to cumulative billing and the period payable amount.',
    commonMistakesFa: [
      'متره بدون کسر بازشوها یا با واحد اشتباه هر ردیف.',
      'تنظیم صورت‌وضعیت دوره‌ای بدون مبنای تجمعی و دوباره‌شماری کار دورهٔ قبل.',
      'استفاده از بهای واحد یا درصد سپرده از حافظه، به‌جای اسناد پیمان.',
      'واردکردن کار اضافی بدون دستورکار و صورت‌جلسهٔ معتبر.'
    ],
    commonMistakesEn: [
      'Takeoff without deducting openings or with wrong item units.',
      'Billing a period without the cumulative basis, double-counting last period’s work.',
      'Using rates/retention from memory instead of contract documents.',
      'Billing extra work without a valid instruction/minutes.'
    ],
    practicalNotesFa: [
      'ریز‌متره را طوری بنویسید که بازبین بدون شما آن را بازحساب کند.',
      'مقدار صورت‌وضعیت را با برگه‌های تحویل مصالح و گزارش روزانه آشتی دهید.',
      'بهای فرضی آموزشی را هرگز به‌جای فهرست‌بهای جاری در برآورد واقعی نگذارید.'
    ],
    practicalNotesEn: [
      'Write takeoff sheets a reviewer can recompute without you.',
      'Reconcile billed quantities with delivery tickets and daily reports.',
      'Never substitute teaching-hypothetical rates for current price lists in real estimates.'
    ],
    exercises: [
      {
        id: 'ins_tk_ex1',
        questionFa: 'ترانشه‌ای به طول $8\\;\\text{m}$، عرض $1.2\\;\\text{m}$ و عمق $1.5\\;\\text{m}$ چه حجم خاک‌برداری دارد؟',
        questionEn: 'Excavation volume of an $8\\times1.2\\times1.5$ m trench?',
        solutionFa: '$V=8\\times1.2\\times1.5=14.4\\;\\text{m}^3$ (بدون ضریب تورم خاک).',
        solutionEn: '$V=14.4$ m³ (before bulking factor).',
        solutionLatex: 'V=14.4\\;\\text{m}^3'
      },
      {
        id: 'ins_tk_ex2',
        questionFa: 'سطح قالب‌بندی ستون $0.40\\times0.40\\;\\text{m}$ به ارتفاع $3.2\\;\\text{m}$ چقدر است؟',
        questionEn: 'Formwork area of a $0.40\\times0.40$ m, $3.2$ m column?',
        solutionFa: 'محیط $1.6\\;\\text{m}$ ضربدر ارتفاع: $A=1.6\\times3.2=5.12\\;\\text{m}^2$.',
        solutionEn: 'Perimeter $1.6$ m × height: $A=5.12$ m².',
        solutionLatex: 'A=5.12\\;\\text{m}^2'
      },
      {
        id: 'ins_tk_ex3',
        questionFa: 'مبلغ ناخالص دوره‌ای $200{,}000{,}000$ ریال و سپرده $10\\%$ است؛ مبلغ پس از سپرده چقدر است؟',
        questionEn: 'Period gross $200{,}000{,}000$ Rial, retention $10\\%$; amount after retention?',
        solutionFa: 'سپرده $20{,}000{,}000$ و مانده $180{,}000{,}000$ ریال، پیش از سایر کسور.',
        solutionEn: 'Retention $20{,}000{,}000$; balance $180{,}000{,}000$ Rial before other deductions.',
        solutionLatex: 'A=180{,}000{,}000\\;\\text{Rial}'
      },
      {
        id: 'ins_tk_ex4',
        questionFa: 'چرا صورت‌وضعیت تجمعی از صورت‌وضعیت «فقط همین دوره» امن‌تر است؟',
        questionEn: 'Why is cumulative billing safer than “this period only” billing?',
        solutionFa: 'چون هر دوره کل کار تا امروز را نشان می‌دهد و مقدار دوره از تفاضل دو تجمعی به دست می‌آید؛ خطا یا دوباره‌شماری دوره‌های قبل در تجمعی دیده و اصلاح می‌شود.',
        solutionEn: 'Each statement shows all work to date and the period is the difference of two cumulatives; past errors/double-counts surface and get corrected.'
      }
    ],
    summaryFa: 'ریز‌مترهٔ قابل‌بازبینی، صورت‌وضعیت تجمعی و کسور طبق اسناد پیمان، منطق پول کارگاه است؛ بهای این درس فرضی است.',
    summaryEn: 'Auditable takeoff, cumulative billing, and contract-based deductions are the site money logic; rates here are hypothetical.',
    references: [
      'نشریه ۴۳۱۱ سازمان برنامه و بودجه: شرایط عمومی پیمان (صورت‌وضعیت موقت و سپردهٔ حسن انجام کار).',
      'فهرست‌بهای واحد پایهٔ رشتهٔ ابنیه و مقدمات آن (قواعد اندازه‌گیری؛ ویرایش جاری).',
      'نشریه ۵۵ سازمان برنامه و بودجه: مشخصات فنی عمومی کارهای ساختمانی (تجدیدنظر سوم).'
    ],
    recommendedCalcId: 'construction_lab',
    recommendedConstructionMode: 'takeoff_concrete',
    academicExt: {
      lastReviewedDate: '2026-12-27',
      reviewStatus: 'published',
      version: '1.0-internship-general',
      standardDisclaimerFa: 'محتوای آموزشی با اعداد فرضی و بازحساب مستقل با پایتون؛ برای اجرا، قرارداد و ایمنی واقعی به ویرایش جاری مبحث ۱۲، نشریه ۵۵، اسناد پیمان و آیین‌نامه دانشگاه/نظام مهندسی مراجعه شود.',
      standardDisclaimerEn: 'Teaching content with hypothetical numbers independently recomputed in Python; for real execution, contracts and safety use the current Code Chapter 12, Publication 55, contract documents, and university/engineering-organization regulations.',
      tieredExercises: [
        {
          id: 'ins_tk_t1',
          category: 'conceptual',
          categoryFa: 'تمرین مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'تفاوت مترهٔ برآوردی و مترهٔ اجراشده چیست؟',
          questionEn: 'Estimated vs. executed quantities?',
          solutionFa: 'برآوردی پیش از اجرا برای بودجه و سفارش و همراه پرت است؛ اجراشده مقدار واقعی انجام‌شده و مبنای صورت‌وضعیت است.',
          solutionEn: 'Estimated precedes work for budget/orders with waste; executed is actual work done and the billing basis.'
        },
        {
          id: 'ins_tk_t2',
          category: 'numerical',
          categoryFa: 'تمرین عددی',
          categoryEn: 'Numerical',
          questionFa: 'مقدار تجمعی از $120$ به $155\\;\\text{m}^2$ رسیده و بهای واحد فرضی $900{,}000$ ریال است؛ مبلغ ناخالص دوره چقدر است؟',
          questionEn: 'Cumulative quantity rose $120\\to155$ m² at a hypothetical $900{,}000$ Rial/m²; period gross?',
          solutionFa: '$\\Delta Q=35\\;\\text{m}^2$؛ $A=35\\times900{,}000=31{,}500{,}000$ ریال.',
          solutionEn: '$\\Delta Q=35$ m²; $A=31{,}500{,}000$ Rial.',
          solutionLatex: 'A=31{,}500{,}000\\;\\text{Rial}'
        },
        {
          id: 'ins_tk_t3',
          category: 'combined',
          categoryFa: 'تمرین ترکیبی',
          categoryEn: 'Combined',
          questionFa: 'حجم بتن صورت‌وضعیت ۲۰٪ بیشتر از مجموع برگه‌های تحویل کارخانه است. پیش از امضا چه می‌کنید؟',
          questionEn: 'Billed concrete exceeds plant delivery tickets by 20%. Before signing?',
          solutionFa: 'امضا نمی‌کنید؛ ریز‌متره، گزارش‌های روزانه، برگه‌های تراک و احتمال منبع دوم یا خطای واحد/بازشو را آشتی می‌دهید و اختلاف را مستند روشن می‌کنید.',
          solutionEn: 'Do not sign; reconcile takeoff, daily reports, truck tickets, possible second plant, and unit/opening errors, documenting the resolution.'
        },
        {
          id: 'ins_tk_t4',
          category: 'quiz',
          categoryFa: 'کوئیز پایان درس',
          categoryEn: 'End-of-lesson quiz',
          questionFa: 'مبلغ دوره در صورت‌وضعیت تجمعی چگونه به دست می‌آید؟',
          questionEn: 'How is the period amount derived in cumulative billing?',
          solutionFa: 'مبلغ دوره تفاضل دو مقدار تجمعی است.',
          solutionEn: 'The period amount is the difference of two cumulatives.',
          optionsFa: [
            'مقدار برآوردی × بهای واحد',
            'مبلغ پیمان ÷ تعداد دوره‌ها',
            'مقدار تجمعی × بهای واحد',
            '(تجمعی این دوره − تجمعی دورهٔ قبل) × بهای واحد'
          ],
          optionsEn: [
            'Estimated quantity × rate',
            'Contract sum ÷ number of periods',
            'Cumulative quantity × rate',
            '(This cumulative − last cumulative) × rate'
          ],
          correctIndex: 3
        }
      ],
      flashcards: [
        {
          id: 'ins_tk_fc1',
          category: 'formula',
          frontFa: 'مبلغ ناخالص دوره؟',
          frontEn: 'Period gross?',
          backFa: '$A=(Q_{\\text{cum}}-Q_{\\text{prev}})\\times p$.',
          backEn: '$A=(Q_{\\text{cum}}-Q_{\\text{prev}})\\times p$.'
        },
        {
          id: 'ins_tk_fc2',
          category: 'definition',
          frontFa: 'سپردهٔ حسن انجام کار؟',
          frontEn: 'Retention money?',
          backFa: 'کسری از صورت‌وضعیت نزد کارفرما تا تحویل و رفع نقص، طبق پیمان.',
          backEn: 'Withheld from statements until handover/defects, per contract.'
        },
        {
          id: 'ins_tk_fc3',
          category: 'conceptual',
          frontFa: 'سه کنترل متره؟',
          frontEn: 'Three quantity cross-checks?',
          backFa: 'تحویل مصالح، پیشرفت و گزارش روزانه، بازحساب نفر دوم.',
          backEn: 'Material deliveries, progress/daily reports, second-person recheck.'
        },
        {
          id: 'ins_tk_fc4',
          category: 'conceptual',
          frontFa: 'کار اضافی کی وارد صورت‌وضعیت می‌شود؟',
          frontEn: 'When does extra work enter billing?',
          backFa: 'فقط با دستورکار و صورت‌جلسهٔ معتبر و اندازه‌گیری مستند.',
          backEn: 'Only with valid instruction/minutes and documented measurement.'
        }
      ],
      crossFacultyLinks: [
        {
          facultyId: 'fac10',
          lessonId: 'f10_takeoff',
          labelFa: 'متره خاکی، بتن، قالب‌بندی و BBS',
          labelEn: 'Earthwork, Concrete, Formwork & Rebar QTO',
          relationFa: 'مترهٔ کامل اسکلت و قواعد اندازه‌گیری در این درس است.',
          relationEn: 'Full frame takeoff and measurement rules live there.',
          direction: 'application'
        },
        {
          facultyId: 'fac10',
          lessonId: 'f10_billing',
          labelFa: 'صورت‌وضعیت موقت و ماده ۲۹',
          labelEn: 'Interim Billing (IPC) & Clause 29',
          relationFa: 'صورت‌وضعیت حرفه‌ای و تغییر مقادیر در سطح پیمان.',
          relationEn: 'Professional billing and quantity variation at contract level.',
          direction: 'application'
        }
      ]
    }
  },
  f10_internship_qc_tests: {
    subtopicId: 'f10_internship_qc_tests',
    facultyId: 'fac10',
    code: 'CM-097',
    titleFa: 'کارآموزی ۴: کنترل کیفیت مصالح و آزمایش‌های کارگاهی (اسلامپ، نمونه‌برداری بتن، تراکم خاک)',
    titleEn: 'Internship 4: Materials QC & Site Tests (Slump, Concrete Sampling, Soil Compaction)',
    prerequisitesFa: ['کارآموزی ۲: نقشه‌خوانی و گزارش روزانه (CM-095)', 'آشنایی مقدماتی با بتن تازه و خاک (دانشکده‌های بتن و ژئوتکنیک)'],
    prerequisitesEn: ['Internship 2: drawings & daily reports (CM-095)', 'Introductory fresh concrete and soil awareness'],
    learningObjectivesFa: [
      'انجام و ثبت آزمایش اسلامپ و نمونه‌برداری بتن تازه طبق روش استاندارد و مشخصات پروژه.',
      'محاسبهٔ مقاومت فشاری نمونه و میانگین و پراکندگی چند نتیجه و تفسیر محتاطانهٔ آن‌ها.',
      'محاسبهٔ درصد تراکم خاک نسبت به تراکم خشک حداکثر آزمایشگاهی و تصمیم قبول/رد طبق مشخصات.'
    ],
    learningObjectivesEn: [
      'Perform and record slump testing and fresh-concrete sampling per standard method and project specs.',
      'Compute specimen compressive strength, mean, and scatter, interpreting results cautiously.',
      'Compute percent soil compaction against laboratory maximum dry density and accept/reject per specs.'
    ],
    introductionFa: 'کیفیت در کارگاه با آزمایش ثابت می‌شود، نه با ادعا. اسلامپ، نمونهٔ بتن و تراکم خاک سه آزمایشی‌اند که کارآموز در بیشتر کارگاه‌ها می‌بیند؛ فهم روش، ثبت درست و تفسیر محتاطانهٔ نتیجه، او را از ثبت‌کنندهٔ عدد به مهندس کنترل کیفیت نزدیک می‌کند.',
    introductionEn: 'Site quality is proven by tests, not claims. Slump, concrete specimens, and soil compaction are the three tests interns meet almost everywhere; understanding method, recording, and cautious interpretation moves you from number-taker toward QC engineer.',
    conceptualExplanationFa: [
      '**اسلامپ بتن تازه**: مخروط اسلامپ (ارتفاع ۳۰ سانتی‌متر) در سه لایه پر و هر لایه با میله کوبیده می‌شود، سطح صاف و مخروط به‌آرامی و عمودی بالا کشیده می‌شود و افت بتن برحسب میلی‌متر خوانده می‌شود (روش ASTM C143). اسلامپ شاخص کارایی و یکنواختی بچ است، نه مقاومت؛ اسلامپ خیلی زیاد می‌تواند نشانهٔ آب اضافی و جداشدگی و اسلامپ خیلی کم نشانهٔ بتن سفت و تراکم‌ناپذیر باشد. حدود قبول از مشخصات پروژه و طرح اختلاط می‌آید و افزودن آب در کارگاه فقط طبق دستورالعمل مجاز و با ثبت است، نه با شلنگ و حدس.',
      '**نمونه‌برداری و مقاومت بتن**: نمونه از بتن تازه به‌صورت نماینده (نه اول یا آخر تراک به‌تنهایی) گرفته، در قالب استوانه‌ای یا مکعبی ریخته و متراکم، برچسب‌گذاری (تاریخ، عضو، شمارهٔ تراک) و عمل‌آوری استاندارد می‌شود تا در سن مقرر (معمولاً ۷ و ۲۸ روز) زیر جک بشکند (ASTM C31 و C39 برای استوانه). مقاومت از تقسیم بار گسیختگی بر سطح مقطع به دست می‌آید. نتیجهٔ یک نمونه به‌تنهایی حکم قطعی سازه نیست؛ میانگین و پراکندگی چند نتیجه و ضوابط پذیرش آیین‌نامه/مشخصات (مثل مبحث ۹ و ACI 214) ملاک قضاوت‌اند و نمونهٔ بد عمل‌آوری‌شده، بتن خوب را هم بد نشان می‌دهد.',
      '**تراکم خاک**: در خاکریزی و زیرسازی، خاک لایه‌لایه کوبیده می‌شود تا به چگالی خشک هدف برسد. آزمایش تراکم آزمایشگاهی (پروکتور) چگالی خشک حداکثر و رطوبت بهینهٔ همان خاک را می‌دهد و در کارگاه چگالی خشک محل (مثلاً با روش مخروط ماسه یا دستگاه هسته‌ای) اندازه‌گیری می‌شود؛ درصد تراکم نسبت این دو است. حد قبول (مثلاً ۹۵٪ در مثال آموزشی این درس) از مشخصات پروژه می‌آید و به نوع لایه و راه/ساختمان بستگی دارد؛ لایهٔ ردشده دوباره کوبیده و دوباره آزمایش می‌شود، نه اینکه با لایهٔ بعدی پوشانده شود.',
      '**ثبت و ردیابی آزمایش**: هر نتیجه باید به محل، تاریخ، عضو یا لایه، شمارهٔ تراک/بچ، آزمایش‌کننده و مشخصات مرجع وصل باشد؛ برگهٔ آزمایش بدون این‌ها در اختلاف بعدی هیچ ارزشی ندارد. نتیجهٔ رد را پنهان نکنید: گزارش عدم انطباق (NCR)، اقدام اصلاحی و آزمایش مجدد، چرخهٔ سالم کنترل کیفیت است و پنهان‌کردن نتیجهٔ بد، هم اخلاقاً و هم قراردادی تخلف است.'
    ],
    conceptualExplanationEn: [
      '**Fresh-concrete slump**: the 300 mm cone is filled in three rodded layers, struck off, lifted vertically, and the drop read in mm (ASTM C143). Slump indicates workability and batch uniformity, not strength; very high slump may mean excess water/segregation, very low slump stiff uncompactable concrete. Acceptance limits come from project specs/mix design, and site water addition is allowed only per procedure and recorded — never by hose and guess.',
      '**Sampling and concrete strength**: representative fresh concrete (not only truck start/end) is cast into cylinders/cubes, compacted, labeled (date, element, truck), and standard-cured until test age (commonly 7 and 28 days) under the press (ASTM C31/C39 for cylinders). Strength is failure load over cross-sectional area. One specimen never condemns a structure alone; mean, scatter, and code/spec acceptance rules (e.g. Code Chapter 9, ACI 214) govern, and badly cured specimens make good concrete look bad.',
      '**Soil compaction**: fill/subgrade is compacted in layers to a target dry density. The laboratory Proctor test gives maximum dry density and optimum moisture for that soil; field dry density (sand-cone or nuclear gauge) is measured on site; percent compaction is their ratio. The acceptance limit (e.g. 95% in this lesson’s teaching example) comes from project specs and layer type; a failed layer is recompacted and retested, never buried under the next layer.',
      '**Recording and traceability**: every result must link to location, date, element/layer, truck/batch, tester, and reference spec; an unlinked test sheet is worthless in a later dispute. Never hide a failing result: nonconformance report (NCR), corrective action, and retest are the healthy QC cycle; concealing bad results is an ethical and contractual breach.'
    ],
    definitions: [
      {
        termFa: 'اسلامپ',
        termEn: 'Slump',
        defFa: 'افت بتن تازه پس از برداشتن مخروط استاندارد، برحسب میلی‌متر؛ شاخص کارایی، نه مقاومت.',
        defEn: 'Drop of fresh concrete after lifting the standard cone, in mm; workability index, not strength.'
      },
      {
        termFa: 'نمونهٔ بتن',
        termEn: 'Concrete Specimen',
        defFa: 'قالب استوانه‌ای/مکعبی از بتن تازه که عمل‌آوری و در سن مقرر برای مقاومت فشاری شکسته می‌شود.',
        defEn: 'Cylinder/cube cast from fresh concrete, cured and crushed at set age for compressive strength.'
      },
      {
        termFa: 'درصد تراکم',
        termEn: 'Percent Compaction',
        defFa: 'نسبت چگالی خشک محل به چگالی خشک حداکثر آزمایشگاهی همان خاک، برحسب درصد.',
        defEn: 'Field dry density over laboratory maximum dry density of the same soil, in percent.'
      },
      {
        termFa: 'گزارش عدم انطباق (NCR)',
        termEn: 'Nonconformance Report',
        defFa: 'سند رسمی نتیجه یا اجرای مغایر مشخصات، همراه اقدام اصلاحی و آزمایش/بازرسی مجدد.',
        defEn: 'Formal record of a result/execution violating specs, with corrective action and retest.'
      }
    ],
    formulas: [
      {
        nameFa: 'مقاومت فشاری نمونه',
        nameEn: 'Specimen Compressive Strength',
        latex: 'f_c = \\frac{P_{\\text{max}}}{A}',
        symbolsFa: '$P_{\\text{max}}$: بار گسیختگی و $A$: سطح مقطع نمونه؛ با نیوتن و میلی‌متر، مگاپاسکال می‌شود.',
        symbolsEn: '$P_{\\text{max}}$ failure load, $A$ specimen area; N and mm give MPa.'
      },
      {
        nameFa: 'درصد تراکم خاک',
        nameEn: 'Percent Compaction',
        latex: '\\text{RC} = \\frac{\\rho_{d,\\text{field}}}{\\rho_{d,\\text{max}}} \\times 100\\%',
        symbolsFa: '$\\rho_{d,\\text{max}}$ از آزمایش پروکتور همان خاک به دست می‌آید.',
        symbolsEn: '$\\rho_{d,\\text{max}}$ from the Proctor test on the same soil.'
      },
      {
        nameFa: 'میانگین نتایج',
        nameEn: 'Mean of Results',
        latex: '\\bar{f} = \\frac{1}{n}\\sum_{i=1}^{n} f_i',
        symbolsFa: 'همراه پراکندگی (انحراف معیار) گزارش شود، نه به‌تنهایی.',
        symbolsEn: 'Report with scatter (standard deviation), never alone.'
      }
    ],
    units: [
      {
        quantityFa: 'اسلامپ',
        quantityEn: 'Slump',
        siUnit: 'mm',
        noteFa: 'حد قبول از مشخصات پروژه و طرح اختلاط است.',
        noteEn: 'Acceptance limits from project specs/mix design.'
      },
      {
        quantityFa: 'مقاومت فشاری',
        quantityEn: 'Compressive Strength',
        siUnit: 'MPa (N/mm²)',
        noteFa: 'سن نمونه (۷/۲۸ روز) همیشه کنار نتیجه نوشته شود.',
        noteEn: 'Always state specimen age (7/28 days) with the result.'
      },
      {
        quantityFa: 'چگالی خشک خاک',
        quantityEn: 'Soil Dry Density',
        siUnit: 'g/cm³ یا Mg/m³',
        noteFa: 'درصد تراکم بدون واحد و نسبت به پروکتور همان خاک است.',
        noteEn: 'Percent compaction is dimensionless, vs. Proctor of the same soil.'
      }
    ],
    workedExample: {
      titleFa: 'قضاوت سه آزمایش کارگاهی در یک روز',
      titleEn: 'Judging Three Site Tests in One Day',
      givenFa: 'الف) استوانهٔ بتن به قطر $150\\;\\text{mm}$ زیر بار $530\\;\\text{kN}$ می‌شکند؛ مقاومت آن چقدر است؟ ب) چهار نتیجهٔ ۲۸ روزه $28.4$، $31.2$، $29.6$ و $30.8\\;\\text{MPa}$ است؛ میانگین چقدر است؟ ج) چگالی خشک محل $1.86$ و حداکثر آزمایشگاهی $1.95\\;\\text{g/cm}^3$ است و حد قبول فرضی مشخصات $95\\%$ است؛ لایه قبول است؟',
      givenEn: '(a) A $150$ mm cylinder fails at $530$ kN; strength? (b) Four 28-day results $28.4, 31.2, 29.6, 30.8$ MPa; mean? (c) Field dry density $1.86$ vs lab maximum $1.95$ g/cm³, hypothetical spec limit $95\\%$; does the layer pass?',
      steps: [
        {
          fa: 'سطح مقطع و مقاومت استوانه:',
          en: 'Cylinder area and strength:',
          latex: 'A=\\frac{\\pi(0.150)^2}{4}=0.01767\\;\\text{m}^2,\\quad f_c=\\frac{530\\;\\text{kN}}{0.01767\\;\\text{m}^2}\\approx30.0\\;\\text{MPa}'
        },
        {
          fa: 'میانگین چهار نتیجه:',
          en: 'Mean of four results:',
          latex: '\\bar{f}=\\frac{28.4+31.2+29.6+30.8}{4}=30.0\\;\\text{MPa}'
        },
        {
          fa: 'درصد تراکم و مقایسه با حد فرضی:',
          en: 'Percent compaction vs. hypothetical limit:',
          latex: '\\text{RC}=\\frac{1.86}{1.95}\\times100=95.4\\% \\ge 95\\%'
        }
      ],
      answerFa: 'مقاومت نمونه حدود $30.0\\;\\text{MPa}$، میانگین چهار نتیجه $30.0\\;\\text{MPa}$ و تراکم $95.4\\%$ است که از حد فرضی $95\\%$ می‌گذرد؛ قضاوت نهایی بتن با ضوابط پذیرش مشخصات/آیین‌نامه و همهٔ نتایج است، نه یک عدد تنها.',
      answerEn: 'Specimen strength is about $30.0$ MPa, the four-result mean is $30.0$ MPa, and compaction is $95.4\\%$, above the hypothetical $95\\%$ limit; final concrete judgment uses spec/code acceptance rules and all results, never one number.'
    },
    diagramType: 'conc_fresh_slump_bleed',
    diagramCaptionFa: 'بتن تازه و آزمایش اسلامپ؛ کارایی و یکنواختی بچ، پیش از نمونه‌برداری مقاومت.',
    diagramCaptionEn: 'Fresh concrete and the slump test: workability and batch uniformity before strength sampling.',
    commonMistakesFa: [
      'تفسیر اسلامپ به‌عنوان مقاومت بتن یا افزودن آب بدون ثبت برای بالا بردن اسلامپ.',
      'نمونه‌برداری از بخش غیرنمایندهٔ تراک یا برچسب و عمل‌آوری نادرست نمونه‌ها.',
      'قضاوت قطعی سازه با یک نمونهٔ منفرد، بدون میانگین و ضوابط پذیرش.',
      'پوشاندن لایهٔ خاک ردشده با لایهٔ بعدی به‌جای کوبیدن و آزمایش مجدد.'
    ],
    commonMistakesEn: [
      'Reading slump as strength, or adding unrecorded water to raise it.',
      'Sampling a non-representative truck portion, or mislabeling/poorly curing specimens.',
      'Condemning a structure from one specimen without mean and acceptance rules.',
      'Burying a failed soil layer instead of recompacting and retesting.'
    ],
    practicalNotesFa: [
      'برگهٔ هر آزمایش را به عضو/لایه، تاریخ، تراک و مشخصات مرجع وصل کنید.',
      'نتیجهٔ رد را همان روز گزارش و NCR و اقدام اصلاحی را پیگیری کنید.',
      'حدهای قبول این درس آموزشی‌اند؛ حد واقعی را از مشخصات پروژه بخوانید.'
    ],
    practicalNotesEn: [
      'Link every test sheet to element/layer, date, truck, and reference spec.',
      'Report failures the same day and follow the NCR/corrective action through.',
      'Limits here are teaching values; read real limits from project specs.'
    ],
    exercises: [
      {
        id: 'ins_qc_ex1',
        questionFa: 'اسلامپ اندازه‌گیری‌شده $90\\;\\text{mm}$ و اسلامپ هدف طرح $65\\;\\text{mm}$ است؛ اختلاف چقدر است و چه سؤالی باید پرسیده شود؟',
        questionEn: 'Measured slump $90$ mm vs. target $65$ mm; difference and what to ask?',
        solutionFa: 'اختلاف $25\\;\\text{mm}$ است؛ باید پرسید آیا آب در کارگاه اضافه شده، بچ یکنواخت است و حد قبول مشخصات چقدر است، پیش از تخلیهٔ بقیهٔ تراک.',
        solutionEn: 'Difference is $25$ mm; ask whether water was added, whether the batch is uniform, and what the spec limit is, before discharging the rest.',
        solutionLatex: '\\Delta = 25\\;\\text{mm}'
      },
      {
        id: 'ins_qc_ex2',
        questionFa: 'مکعب بتن $150\\;\\text{mm}$ زیر بار $675\\;\\text{kN}$ می‌شکند؛ مقاومت چقدر است؟',
        questionEn: 'A $150$ mm cube fails at $675$ kN; strength?',
        solutionFa: '$A=22500\\;\\text{mm}^2$؛ $f=675000/22500=30.0\\;\\text{MPa}$.',
        solutionEn: '$A=22500$ mm²; $f=30.0$ MPa.',
        solutionLatex: 'f_c = 30.0\\;\\text{MPa}'
      },
      {
        id: 'ins_qc_ex3',
        questionFa: 'چگالی خشک محل $1.78$ و حداکثر آزمایشگاهی $1.90\\;\\text{g/cm}^3$ است؛ درصد تراکم چقدر است و با حد فرضی $95\\%$ چه حکمی دارد؟',
        questionEn: 'Field dry density $1.78$ vs. lab max $1.90$ g/cm³; percent compaction and verdict vs. hypothetical $95\\%$?',
        solutionFa: '$\\text{RC}=1.78/1.90\\times100=93.7\\%$؛ کمتر از حد است، لایه دوباره کوبیده و آزمایش می‌شود.',
        solutionEn: '$\\text{RC}=93.7\\%$; below limit — recompact and retest.',
        solutionLatex: '\\text{RC}=93.7\\% < 95\\%'
      },
      {
        id: 'ins_qc_ex4',
        questionFa: 'چرا عمل‌آوری بد نمونه می‌تواند بتن خوب را رد نشان دهد؟',
        questionEn: 'Why can poor specimen curing make good concrete look failing?',
        solutionFa: 'هیدراتاسیون سیمان به رطوبت و دمای مناسب نیاز دارد؛ نمونهٔ خشک و گرم‌نشده/سردشده مقاومت واقعی بتن عضو را نشان نمی‌دهد و نتیجه به روش نمونه‌گیری نسبت داده می‌شود، نه الزاماً به بتن سازه.',
        solutionEn: 'Cement hydration needs moisture and suitable temperature; a dried/chilled specimen does not represent element concrete, so the result indicts sampling/curing, not necessarily the structure.'
      }
    ],
    summaryFa: 'اسلامپ کارایی را، نمونهٔ عمل‌آوری‌شده مقاومت را و درصد تراکم کوبیدگی خاک را ثابت می‌کند؛ هر سه با ثبت ردیابی‌پذیر و حد مشخصات قضاوت می‌شوند.',
    summaryEn: 'Slump proves workability, cured specimens prove strength, and percent compaction proves soil densification — all judged with traceable records against spec limits.',
    references: [
      'نشریه ۵۵ سازمان برنامه و بودجه: مشخصات فنی عمومی کارهای ساختمانی (تجدیدنظر سوم)، بخش بتن و خاکریزی.',
      'مبحث نهم مقررات ملی ساختمان: طرح و اجرای ساختمان‌های بتن‌آرمه (ضوابط پذیرش بتن).',
      'ASTM C143 (Slump), ASTM C31/C39 (Sampling & Cylinders), ACI 214R (Concrete QC Statistics).'
    ],
    recommendedCalcId: 'construction_lab',
    recommendedConstructionMode: 'safety_qc',
    academicExt: {
      lastReviewedDate: '2026-12-27',
      reviewStatus: 'published',
      version: '1.0-internship-general',
      standardDisclaimerFa: 'محتوای آموزشی با اعداد فرضی و بازحساب مستقل با پایتون؛ برای اجرا، قرارداد و ایمنی واقعی به ویرایش جاری مبحث ۱۲، نشریه ۵۵، اسناد پیمان و آیین‌نامه دانشگاه/نظام مهندسی مراجعه شود.',
      standardDisclaimerEn: 'Teaching content with hypothetical numbers independently recomputed in Python; for real execution, contracts and safety use the current Code Chapter 12, Publication 55, contract documents, and university/engineering-organization regulations.',
      tieredExercises: [
        {
          id: 'ins_qc_t1',
          category: 'conceptual',
          categoryFa: 'تمرین مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'اسلامپ بالا همیشه یعنی بتن بهتر؟ چرا؟',
          questionEn: 'Does high slump always mean better concrete? Why?',
          solutionFa: 'نه؛ اسلامپ کارایی است و زیادی آن می‌تواند از آب اضافی، جداشدگی و افت مقاومت و دوام بیاید. حد قبول از مشخصات و طرح اختلاط است.',
          solutionEn: 'No; slump is workability, and excess may come from extra water, segregation, and lost strength/durability. Specs/mix design set limits.'
        },
        {
          id: 'ins_qc_t2',
          category: 'numerical',
          categoryFa: 'تمرین عددی',
          categoryEn: 'Numerical',
          questionFa: 'استوانهٔ $100\\;\\text{mm}$ زیر بار $235.6\\;\\text{kN}$ می‌شکند؛ مقاومت تقریبی چقدر است؟',
          questionEn: 'A $100$ mm cylinder fails at $235.6$ kN; approximate strength?',
          solutionFa: '$A=\\pi(0.1)^2/4=0.007854\\;\\text{m}^2$؛ $f=235.6/0.007854\\approx30{,}000\\;\\text{kPa}=30.0\\;\\text{MPa}$.',
          solutionEn: '$A=0.007854$ m²; $f\\approx30.0$ MPa.',
          solutionLatex: 'f_c \\approx 30.0\\;\\text{MPa}'
        },
        {
          id: 'ins_qc_t3',
          category: 'combined',
          categoryFa: 'تمرین ترکیبی',
          categoryEn: 'Combined',
          questionFa: 'نتیجهٔ تراکم یک لایه رد شده و پیمانکار می‌خواهد همان روز لایهٔ بعدی را بریزد تا برنامه عقب نیفتد. اقدام درست چیست؟',
          questionEn: 'A layer fails compaction and the contractor wants to place the next layer today to protect the schedule. Correct action?',
          solutionFa: 'جلوگیری از پوشاندن لایه، ثبت NCR، کوبیدن مجدد و آزمایش مجدد و فقط پس از قبولی ادامهٔ کار؛ برنامه هرگز مجوز دفن نتیجهٔ رد نیست.',
          solutionEn: 'Stop covering the layer, raise an NCR, recompact and retest, continue only after passing; schedule never licenses burying a failure.'
        },
        {
          id: 'ins_qc_t4',
          category: 'quiz',
          categoryFa: 'کوئیز پایان درس',
          categoryEn: 'End-of-lesson quiz',
          questionFa: 'درصد تراکم خاک نسبت کدام دو چگالی است؟',
          questionEn: 'Percent compaction is the ratio of which two densities?',
          solutionFa: 'درصد تراکم = چگالی خشک محل ÷ چگالی خشک حداکثر پروکتور × ۱۰۰.',
          solutionEn: 'Percent compaction = field dry density ÷ Proctor maximum × 100.',
          optionsFa: [
            'رطوبت محل به رطوبت بهینه',
            'چگالی تر محل به چگالی آب',
            'چگالی خشک محل به چگالی خشک حداکثر آزمایشگاهی',
            'چگالی خشک حداکثر به چگالی خشک محل'
          ],
          optionsEn: [
            'Field moisture to optimum moisture',
            'Field wet density to water density',
            'Field dry density to laboratory maximum dry density',
            'Lab maximum to field dry density'
          ],
          correctIndex: 2
        }
      ],
      flashcards: [
        {
          id: 'ins_qc_fc1',
          category: 'definition',
          frontFa: 'اسلامپ چه را نشان می‌دهد؟',
          frontEn: 'What does slump show?',
          backFa: 'کارایی و یکنواختی بتن تازه، نه مقاومت.',
          backEn: 'Fresh-concrete workability/uniformity, not strength.'
        },
        {
          id: 'ins_qc_fc2',
          category: 'formula',
          frontFa: 'مقاومت فشاری نمونه؟',
          frontEn: 'Specimen strength?',
          backFa: '$f_c=P_{\\text{max}}/A$.',
          backEn: '$f_c=P_{\\text{max}}/A$.'
        },
        {
          id: 'ins_qc_fc3',
          category: 'formula',
          frontFa: 'درصد تراکم خاک؟',
          frontEn: 'Percent compaction?',
          backFa: '$\\text{RC}=\\rho_{d,\\text{field}}/\\rho_{d,\\text{max}}\\times100\\%$.',
          backEn: '$\\text{RC}=\\rho_{d,\\text{field}}/\\rho_{d,\\text{max}}\\times100\\%$.'
        },
        {
          id: 'ins_qc_fc4',
          category: 'conceptual',
          frontFa: 'با نتیجهٔ رد چه می‌کنیم؟',
          frontEn: 'What to do with a failing result?',
          backFa: 'گزارش و NCR، اقدام اصلاحی و آزمایش مجدد؛ هرگز پنهان یا دفن نمی‌شود.',
          backEn: 'Report/NCR, corrective action, retest; never hide or bury it.'
        }
      ],
      crossFacultyLinks: [
        {
          facultyId: 'fac05',
          lessonId: 'f5_fresh_concrete',
          labelFa: 'بتن تازه، اسلامپ و جداشدگی',
          labelEn: 'Fresh Concrete, Slump & Segregation',
          relationFa: 'علم بتن تازه و کارایی در دانشکدهٔ بتن.',
          relationEn: 'Fresh-concrete science and workability in the concrete faculty.',
          direction: 'application'
        },
        {
          facultyId: 'fac03',
          lessonId: 'f3_compaction',
          labelFa: 'تراکم خاک و آزمایش پروکتور',
          labelEn: 'Soil Compaction & Proctor Test',
          relationFa: 'مبانی تراکم، رطوبت بهینه و کنترل خاکریزی.',
          relationEn: 'Compaction fundamentals, optimum moisture, and fill control.',
          direction: 'application'
        },
        {
          facultyId: 'fac10',
          lessonId: 'f10_qc',
          labelFa: 'کیفیت، ITP و کنترل آماری بتن',
          labelEn: 'Quality, ITP & Statistical Concrete QC',
          relationFa: 'نظام کیفیت و پذیرش آماری در سطح پروژه.',
          relationEn: 'Project-level quality system and statistical acceptance.',
          direction: 'application'
        }
      ]
    }
  },
  f10_internship_report_ethics: {
    subtopicId: 'f10_internship_report_ethics',
    facultyId: 'fac10',
    code: 'CM-098',
    titleFa: 'کارآموزی ۵: گزارش‌نویسی فنی و دفاع، اخلاق ناظر و مجری و مکاتبات اداری کارگاه',
    titleEn: 'Internship 5: Technical Report & Defense, Supervisor/Executor Ethics & Site Correspondence',
    prerequisitesFa: ['کارآموزی ۲ تا ۴: گزارش روزانه، متره و آزمایش‌های کارگاهی (CM-095 تا CM-097)'],
    prerequisitesEn: ['Internship 2–4: daily reports, takeoff, and site tests (CM-095 to CM-097)'],
    learningObjectivesFa: [
      'ساختن گزارش کارآموزی با فصل‌بندی استاندارد، محاسبهٔ مستقل و پیوست مستند و دفاع شفاهی آن.',
      'تفکیک نقش و مسئولیت مهندس ناظر و مجری و تعارض منافع امضای کار خود.',
      'نوشتن مکاتبهٔ اداری کارگاه با موضوع، مرجع، پیوست و درخواست روشن و ثبت ابلاغ.'
    ],
    learningObjectivesEn: [
      'Build an internship report with standard chapters, an independent calculation, documented appendices, and an oral defense.',
      'Distinguish supervising vs. executing engineer roles and the conflict in signing one’s own work.',
      'Write site correspondence with subject, reference, attachments, a clear request, and recorded delivery.'
    ],
    introductionFa: 'گزارش کارآموزی جایی است که مشاهده به سند مهندسی تبدیل می‌شود و دفاع آن تمرین ارائهٔ حرفه‌ای است. همین درس، اخلاق نقش‌های ناظر و مجری و مکاتبهٔ اداری را هم می‌سازد؛ سه مهارتی که بعد از فارغ‌التحصیلی هر روز به کار می‌آیند.',
    introductionEn: 'The internship report turns observation into an engineering document, and its defense rehearses professional presentation. This lesson also builds supervisor/executor ethics and site correspondence — three skills used daily after graduation.',
    conceptualExplanationFa: [
      '**ساختار گزارش فنی**: گزارش خوب فصل‌بندی روشن دارد: چکیده و هدف، معرفی پروژه و سازمان و نقش کارآموز، شرح فعالیت‌ها به ترتیب اجرا با ارجاع به نقشه و گزارش روزانه، یک یا چند کنترل و محاسبهٔ کامل با دست خودتان (متره، آزمایش، کنترل تراز)، آموخته‌ها و نقد فاصلهٔ تئوری و اجرا، نتیجه‌گیری و پیشنهاد، و پیوست عکس مقیاس‌دار، نقشه و برگهٔ آزمایش. هر ادعا باید سند داشته باشد و هر عدد منبع؛ گزارشی که فقط شرح تماشاست، حتی با عکس‌های زیبا، گزارش مهندسی نیست. قالب، حجم و مهلت دقیق را آیین‌نامهٔ دانشگاه تعیین می‌کند.',
      '**ارائه و دفاع**: دفاع یعنی در چند دقیقه نشان دهید چه دیدید، چه محاسبه کردید و چه یاد گرفتید؛ اسلاید کم و خوانا، هر اسلاید یک پیام، عدد و عکس مستند به‌جای متن طولانی. برای سؤال‌های محتمل آماده باشید: چرا این روش اجرا؟ حد قبول این آزمایش از کجا آمد؟ اگر نتیجه رد می‌شد چه می‌کردید؟ پاسخ «نمی‌دانم، ولی این‌طور پیدایش می‌کنم» از حدس مطمئن‌نما حرفه‌ای‌تر است.',
      '**اخلاق ناظر و مجری**: مجری مسئول اجرای درست طبق نقشه و مشخصات است و ناظر مسئول کنترل و گزارش انطباق اجرا با اسناد و مقررات؛ یکی‌شدن این دو نقش در یک شخص برای یک کار، تعارض منافع آشکار است، چون انسان کار خودش را بی‌طرفانه رد نمی‌کند. امضای صورت‌جلسهٔ انجام‌نشده، تأیید مصالح نامرغوب و سکوت در برابر اجرای ناایمن، تخلف حرفه‌ای است و در چارچوب قانون نظام مهندسی و آیین‌نامهٔ اخلاق حرفه‌ای پیگیری می‌شود. کارآموز در این میان ناظر یادگیرنده است: مشاهده، ثبت و گزارش به سرپرست، نه امضا و دستور.',
      '**مکاتبات اداری کارگاه**: نامهٔ کارگاهی کوتاه و قابل‌پیگیری است: سربرگ و شماره و تاریخ، گیرنده و موضوع دقیق، مرجع (نقشه، صورت‌جلسه یا نامهٔ قبلی با شماره)، شرح مسئله با عدد و محل، درخواست روشن و مهلت پاسخ، و پیوست‌های نام‌برده. ابلاغ و رسید آن ثبت می‌شود، چون در اختلاف قراردادی، «گفته بودم» سند نیست و نامهٔ ثبت‌شده هست. لحن محترمانه و بدون اتهام شخصی، حتی در اختلاف، اعتبار حرفه‌ای شما را حفظ می‌کند.'
    ],
    conceptualExplanationEn: [
      '**Technical report structure**: a good report has clear chapters — abstract/goals, project and organization with the intern’s role, activities in execution order referenced to drawings/daily logs, one or more complete hands-on checks/calculations (takeoff, test, level check), lessons learned and an honest theory-vs-practice critique, conclusions/recommendations, and appendices of scaled photos, drawings, and test sheets. Every claim needs evidence and every number a source; narrated spectating with pretty photos is not an engineering report. Exact format/length/deadline follow your university regulations.',
      '**Presentation and defense**: in a few minutes show what you saw, calculated, and learned; few readable slides, one message each, documented numbers/photos instead of dense text. Prepare for likely questions — why this method, where did that acceptance limit come from, what if the result had failed? “I don’t know, here is how I would find out” beats confident guessing.',
      '**Supervisor vs. executor ethics**: the executor must build per drawings/specs; the supervisor must check and report compliance with documents and regulations. Combining both roles in one person on the same work is a clear conflict of interest — nobody impartially rejects their own work. Signing minutes for undone work, approving poor materials, or silence before unsafe execution are professional violations under the engineering-organization law and ethics code. The intern is a learning observer: watch, record, report to the supervisor — never sign or direct.',
      '**Site correspondence**: a site letter is short and traceable — letterhead, number, date, addressee, precise subject, references (drawing/minutes/prior letter numbers), the issue with numbers and location, a clear request with a reply deadline, and named attachments. Delivery and receipt are recorded, because in contract disputes “I told them” is not evidence and a registered letter is. Keep the tone respectful and impersonal even in disagreement.'
    ],
    definitions: [
      {
        termFa: 'مهندس ناظر',
        termEn: 'Supervising Engineer',
        defFa: 'مسئول کنترل انطباق اجرا با نقشه، مشخصات و مقررات و گزارش تخلف به مراجع قانونی.',
        defEn: 'Checks execution compliance with drawings, specs, and regulations and reports violations to authorities.'
      },
      {
        termFa: 'مهندس مجری',
        termEn: 'Executing Engineer/Builder',
        defFa: 'مسئول اجرای درست کار طبق اسناد و مقررات و ایمنی کارگاه در حوزهٔ مسئولیت خود.',
        defEn: 'Responsible for correct execution per documents/regulations and site safety within their scope.'
      },
      {
        termFa: 'تعارض منافع',
        termEn: 'Conflict of Interest',
        defFa: 'ناسازگاری منفعت شخصی با وظیفهٔ حرفه‌ای؛ مانند نظارت بر اجرای خود، که باید افشا و رفع شود.',
        defEn: 'Personal interest clashing with professional duty, e.g. supervising one’s own execution; must be disclosed and removed.'
      },
      {
        termFa: 'ابلاغ و رسید',
        termEn: 'Delivery & Receipt',
        defFa: 'ثبت رسمی تحویل نامه به گیرنده با تاریخ و امضا/شمارهٔ ثبت؛ مبنای مهلت‌های قراردادی.',
        defEn: 'Formal recorded delivery of a letter with date/signature/registry number; basis of contract deadlines.'
      }
    ],
    formulas: [
      {
        nameFa: 'بودجهٔ صفحات گزارش',
        nameEn: 'Report Page Budget',
        latex: 'P_{\\text{total}} = \\sum P_{\\text{chapter}}',
        symbolsFa: 'برای هر فصل پیش از نوشتن سقف صفحه بگذارید تا گزارش متعادل بماند.',
        symbolsEn: 'Cap each chapter before writing so the report stays balanced.'
      },
      {
        nameFa: 'زمان ارائه',
        nameEn: 'Presentation Time',
        latex: 'T = n_{\\text{slide}} \\times t_{\\text{slide}}',
        symbolsFa: 'با تمرین زمان‌دار؛ اسلاید کمتر و پیام روشن‌تر، دفاع بهتر.',
        symbolsEn: 'Rehearse timed; fewer slides and clearer messages defend better.'
      }
    ],
    units: [
      {
        quantityFa: 'حجم گزارش',
        quantityEn: 'Report Length',
        siUnit: 'صفحه',
        noteFa: 'طبق آیین‌نامهٔ دانشگاه؛ پیوست جدا از متن اصلی شمرده می‌شود.',
        noteEn: 'Per university regulations; appendices counted separately.'
      },
      {
        quantityFa: 'زمان دفاع',
        quantityEn: 'Defense Time',
        siUnit: 'دقیقه',
        noteFa: 'سقف اعلامی دانشگاه را با تمرین رعایت کنید.',
        noteEn: 'Respect the announced limit by rehearsing.'
      },
      {
        quantityFa: 'مهلت پاسخ نامه',
        quantityEn: 'Letter Reply Deadline',
        siUnit: 'روز',
        noteFa: 'از تاریخ ابلاغ ثبت‌شده شمرده می‌شود، نه از تاریخ نوشتن.',
        noteEn: 'Counted from recorded delivery, not writing date.'
      }
    ],
    workedExample: {
      titleFa: 'برنامه‌ریزی حجم گزارش و زمان دفاع',
      titleEn: 'Planning Report Length and Defense Time',
      givenFa: 'دانشجویی برای گزارش خود این بودجهٔ فصل‌ها را می‌گذارد: معرفی ۳، فعالیت‌ها ۱۰، محاسبهٔ مستقل ۶، آموخته‌ها ۳ و پیوست ۸ صفحه (به‌علاوهٔ چکیده و فهرست ۲ صفحه). دفاع او ۱۲ اسلاید دارد و برای هر اسلاید به‌طور میانگین ۴۵ ثانیه تمرین کرده است. حجم کل و زمان ارائه چقدر است؟',
      givenEn: 'A student budgets chapters: introduction 3, activities 10, independent calculation 6, lessons 3, appendices 8 pages, plus abstract/contents 2 pages. The defense has 12 slides rehearsed at 45 seconds each on average. Total length and presentation time?',
      steps: [
        {
          fa: 'جمع صفحات فصل‌ها و پیوست:',
          en: 'Sum of chapters and appendices:',
          latex: 'P = 3+10+6+3+8+2 = 32\\;\\text{pages}'
        },
        {
          fa: 'زمان ارائهٔ ۱۲ اسلاید:',
          en: 'Time for 12 slides:',
          latex: 'T = 12 \\times 45\\;\\text{s} = 540\\;\\text{s} = 9.0\\;\\text{min}'
        },
        {
          fa: 'کنترل با سقف دانشگاه و تمرین با کرنومتر و سؤال احتمالی.',
          en: 'Check against the university cap and rehearse timed with likely questions.',
          latex: 'T=9.0\\;\\text{min}'
        }
      ],
      answerFa: 'گزارش ۳۲ صفحه‌ای با سهم روشن محاسبه و پیوست مستند، و دفاع ۹ دقیقه‌ای؛ اگر سقف دانشگاه کمتر است، از شرح فعالیت‌ها کم کنید، نه از محاسبه و سند.',
      answerEn: 'A 32-page report with clear calculation/appendix shares and a 9-minute defense; if the university cap is lower, cut activity narration, not calculation and evidence.'
    },
    diagramType: 'const_cpm_network',
    diagramCaptionFa: 'فصل‌بندی و مسیر گزارش تا دفاع: مشاهده، محاسبه، سند و ارائه به ترتیب منطقی.',
    diagramCaptionEn: 'Report-to-defense path: observation, calculation, evidence, and presentation in logical order.',
    commonMistakesFa: [
      'گزارش فقط شرح تماشا، بدون محاسبهٔ مستقل و سند پیوست.',
      'اسلاید پرمتن و خواندن از روی آن به‌جای ارائهٔ پیام و عدد.',
      'یکی‌گرفتن نقش ناظر و مجری و نادیده‌گرفتن تعارض منافع امضای کار خود.',
      'نامهٔ بدون شماره، مرجع، درخواست روشن و ثبت ابلاغ.'
    ],
    commonMistakesEn: [
      'A report narrating spectating, with no independent calculation or appendix evidence.',
      'Dense slides read aloud instead of presenting message and numbers.',
      'Merging supervisor/executor roles and ignoring the self-signing conflict.',
      'Letters without number, reference, clear request, or recorded delivery.'
    ],
    practicalNotesFa: [
      'از روز اول برای گزارش بنویسید: دفتر روزانه و عکس مقیاس‌دار، مادهٔ خام فصل‌هاست.',
      'دفاع را با کرنومتر و سؤال‌های احتمالی استاد تمرین کنید.',
      'هر نامه را طوری بنویسید که خوانندهٔ سوم، ماه‌ها بعد، مسئله و درخواست را بفهمد.'
    ],
    practicalNotesEn: [
      'Write for the report from day one: daily log and scaled photos are chapter raw material.',
      'Rehearse the defense timed, with likely examiner questions.',
      'Write every letter so a third reader months later grasps issue and request.'
    ],
    exercises: [
      {
        id: 'ins_rep_ex1',
        questionFa: 'دفاعی ۱۰ اسلاید دارد و هر اسلاید میانگین ۶۰ ثانیه طول می‌کشد؛ زمان کل چقدر است؟',
        questionEn: 'A defense has 10 slides averaging 60 seconds; total time?',
        solutionFa: '$T=10\\times60=600\\;\\text{s}=10$ دقیقه.',
        solutionEn: '$T=600$ s $=10$ minutes.',
        solutionLatex: 'T=10\\;\\text{min}'
      },
      {
        id: 'ins_rep_ex2',
        questionFa: 'چرا نظارت مهندس بر اجرای خودش تعارض منافع است؟',
        questionEn: 'Why is supervising one’s own execution a conflict of interest?',
        solutionFa: 'چون منفعت او در تأیید کار و دریافت پول با وظیفهٔ رد کار ناقص ناسازگار است و بی‌طرفی کنترل از بین می‌رود؛ نقش‌ها باید جدا و تعارض افشا شود.',
        solutionEn: 'Their interest in approval/payment clashes with the duty to reject defective work, destroying impartial control; roles must separate and conflicts be disclosed.'
      },
      {
        id: 'ins_rep_ex3',
        questionFa: 'برای نامهٔ درخواست رفع ابهام نقشه، پنج جزء ضروری بنویسید.',
        questionEn: 'List five essential parts of a drawing-clarification letter.',
        solutionFa: 'شماره و تاریخ، گیرنده و موضوع، مرجع نقشه و ویرایش، شرح ابهام با محل و عدد، درخواست و مهلت پاسخ و پیوست نام‌برده.',
        solutionEn: 'Number/date, addressee/subject, drawing reference/revision, ambiguity with location/numbers, request with deadline and named attachments.'
      },
      {
        id: 'ins_rep_ex4',
        questionFa: 'فصل «محاسبهٔ مستقل» گزارش کارآموزی چه چیزی را ثابت می‌کند که شرح فعالیت ثابت نمی‌کند؟',
        questionEn: 'What does the independent-calculation chapter prove that activity narration does not?',
        solutionFa: 'توانایی به‌کاربردن تئوری روی عدد واقعی کارگاه و قضاوت مهندسی؛ شرح فعالیت فقط حضور و مشاهده را نشان می‌دهد.',
        solutionEn: 'Ability to apply theory to real site numbers and exercise engineering judgment; narration only shows attendance and observation.'
      }
    ],
    summaryFa: 'گزارش مستند با محاسبهٔ مستقل، دفاع زمان‌دار، جدایی نقش ناظر و مجری و نامهٔ قابل‌ردیابی، خروجی حرفه‌ای کارآموزی است.',
    summaryEn: 'A documented report with independent calculation, timed defense, separated supervisor/executor roles, and traceable letters are the internship’s professional output.',
    references: [
      'آیین‌نامهٔ کارآموزی و قالب گزارش دانشگاه محل تحصیل (مرجع الزامی).',
      'قانون نظام مهندسی و کنترل ساختمان و آیین‌نامهٔ اخلاق حرفه‌ای مهندسان (ایران).',
      'NSPE Code of Ethics for Engineers (مرجع بین‌المللی اخلاق حرفه‌ای).'
    ],
    academicExt: {
      lastReviewedDate: '2026-12-27',
      reviewStatus: 'published',
      version: '1.0-internship-general',
      standardDisclaimerFa: 'محتوای آموزشی با اعداد فرضی و بازحساب مستقل با پایتون؛ برای اجرا، قرارداد و ایمنی واقعی به ویرایش جاری مبحث ۱۲، نشریه ۵۵، اسناد پیمان و آیین‌نامه دانشگاه/نظام مهندسی مراجعه شود.',
      standardDisclaimerEn: 'Teaching content with hypothetical numbers independently recomputed in Python; for real execution, contracts and safety use the current Code Chapter 12, Publication 55, contract documents, and university/engineering-organization regulations.',
      tieredExercises: [
        {
          id: 'ins_rep_t1',
          category: 'conceptual',
          categoryFa: 'تمرین مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا «گفته بودم» در اختلاف کارگاهی سند نیست؟',
          questionEn: 'Why is “I told them” not evidence in a site dispute?',
          solutionFa: 'چون تاریخ، محتوا و ابلاغ آن قابل‌اثبات نیست؛ نامهٔ شماره‌دار با رسید ثبت‌شده هر سه را ثابت می‌کند و مهلت قراردادی از آن شمرده می‌شود.',
          solutionEn: 'Its date, content, and delivery are unprovable; a numbered letter with recorded receipt proves all three and starts contract deadlines.'
        },
        {
          id: 'ins_rep_t2',
          category: 'numerical',
          categoryFa: 'تمرین عددی',
          categoryEn: 'Numerical',
          questionFa: 'گزارشی فصل‌های ۲، ۸، ۵ و ۳ صفحه و پیوست ۶ صفحه دارد؛ حجم کل چقدر است؟',
          questionEn: 'Chapters of 2, 8, 5, 3 pages plus 6 appendix pages; total?',
          solutionFa: '$P=2+8+5+3+6=24$ صفحه.',
          solutionEn: '$P=24$ pages.',
          solutionLatex: 'P=24\\;\\text{pages}'
        },
        {
          id: 'ins_rep_t3',
          category: 'combined',
          categoryFa: 'تمرین ترکیبی',
          categoryEn: 'Combined',
          questionFa: 'سرپرست از کارآموز می‌خواهد صورت‌جلسهٔ بتن‌ریزیِ انجام‌نشده را برای کامل‌شدن پرونده امضا کند. پاسخ درست چیست؟',
          questionEn: 'A supervisor asks the intern to sign minutes for a pour that never happened to complete the file. Correct response?',
          solutionFa: 'امضا نمی‌کند؛ سند خلاف واقع تخلف حرفه‌ای است. محترمانه رد می‌کند، موضوع را در دفتر ثبت می‌نویسد و در صورت فشار به استاد کارآموزی اطلاع می‌دهد.',
          solutionEn: 'Refuse to sign; a false document is a professional violation. Decline politely, log it, and inform the internship instructor if pressured.'
        },
        {
          id: 'ins_rep_t4',
          category: 'quiz',
          categoryFa: 'کوئیز پایان درس',
          categoryEn: 'End-of-lesson quiz',
          questionFa: 'کدام مورد تعارض منافع آشکار است؟',
          questionEn: 'Which is a clear conflict of interest?',
          solutionFa: 'نظارت بر کار خود بی‌طرفی کنترل را از بین می‌برد.',
          solutionEn: 'Supervising one’s own work destroys impartial control.',
          optionsFa: ['نظارت مهندس بر اجرای خودش', 'ثبت گزارش روزانه', 'پرسیدن سؤال از سرپرست', 'عکس مقیاس‌دار از فعالیت'],
          optionsEn: ['Supervising one’s own execution', 'Keeping a daily log', 'Asking the supervisor questions', 'Scaled activity photos'],
          correctIndex: 0
        }
      ],
      flashcards: [
        {
          id: 'ins_rep_fc1',
          category: 'conceptual',
          frontFa: 'فصل‌های اصلی گزارش کارآموزی؟',
          frontEn: 'Main internship-report chapters?',
          backFa: 'معرفی، فعالیت‌ها، محاسبهٔ مستقل، آموخته‌ها و نقد، پیوست مستند.',
          backEn: 'Introduction, activities, independent calculation, lessons/critique, documented appendices.'
        },
        {
          id: 'ins_rep_fc2',
          category: 'formula',
          frontFa: 'زمان ارائه؟',
          frontEn: 'Presentation time?',
          backFa: '$T=n_{\\text{slide}}\\times t_{\\text{slide}}$ با تمرین زمان‌دار.',
          backEn: '$T=n_{\\text{slide}}\\times t_{\\text{slide}}$, rehearsed timed.'
        },
        {
          id: 'ins_rep_fc3',
          category: 'definition',
          frontFa: 'تعارض منافع ناظر/مجری؟',
          frontEn: 'Supervisor/executor conflict?',
          backFa: 'نظارت بر اجرای خود؛ نقش‌ها باید جدا باشند.',
          backEn: 'Supervising one’s own execution; roles must separate.'
        },
        {
          id: 'ins_rep_fc4',
          category: 'conceptual',
          frontFa: 'اجزای نامهٔ کارگاهی؟',
          frontEn: 'Site-letter parts?',
          backFa: 'شماره/تاریخ، موضوع، مرجع، مسئله با عدد، درخواست و مهلت، پیوست و رسید ابلاغ.',
          backEn: 'Number/date, subject, reference, numbered issue, request/deadline, attachments, delivery receipt.'
        }
      ],
      crossFacultyLinks: [
        {
          facultyId: 'fac10',
          lessonId: 'f10_pm',
          labelFa: 'مدیریت محدوده، WBS و مکاتبات',
          labelEn: 'Scope, WBS & Site Correspondence',
          relationFa: 'مکاتبات و سندهای پروژه در سطح مدیریت پروژه.',
          relationEn: 'Project correspondence and documents at PM level.',
          direction: 'application'
        },
        {
          facultyId: 'fac10',
          lessonId: 'f10_contracts_4311',
          labelFa: 'شرایط عمومی نشریه ۴۳۱۱',
          labelEn: 'Pub. 4311 General Conditions',
          relationFa: 'چارچوب قراردادی ابلاغ، صورت‌جلسه و مسئولیت‌های پیمان.',
          relationEn: 'Contract frame for delivery, minutes, and duties.',
          direction: 'application'
        }
      ]
    }
  },
  f10_general_curriculum_plan: {
    subtopicId: 'f10_general_curriculum_plan',
    facultyId: 'fac14',
    code: 'GN-101',
    titleFa: 'دروس عمومی و حرفه‌ای ۱: چارت درسی کارشناسی عمران و برنامه‌ریزی ترم‌ها و پیش‌نیازها',
    titleEn: 'General & Professional 1: Civil BSc Curriculum Chart, Term Planning & Prerequisites',
    prerequisitesFa: ['درس پایهٔ دروس عمومی و حرفه‌ای (CM-093)', 'دسترسی به چارت مصوب دانشگاه محل تحصیل'],
    prerequisitesEn: ['General & professional courses basics (CM-093)', 'Access to your home university’s approved curriculum chart'],
    learningObjectivesFa: [
      'خواندن چارت کارشناسی عمران: دروس عمومی، پایه، اصلی و تخصصی و زنجیرهٔ پیش‌نیازها.',
      'برنامه‌ریزی ترم با سقف واحد، بار مطالعهٔ هفتگی و جای درست دروس عمومی.',
      'محاسبهٔ معدل موزون و واحد باقی‌مانده و برآورد ترم‌های لازم تا فارغ‌التحصیلی.'
    ],
    learningObjectivesEn: [
      'Read the civil BSc chart: general, basic, core, and specialized courses and prerequisite chains.',
      'Plan terms by credit cap, weekly study load, and correct placement of general courses.',
      'Compute weighted GPA, remaining credits, and terms needed to graduate.'
    ],
    introductionFa: 'چارت درسی نقشهٔ راه چهار سال دانشگاه است؛ دانشجویی که آن را نمی‌خواند، با عقب‌انداختن یک درس پایه، زنجیره‌ای از دروس تخصصی را یک سال عقب می‌اندازد. شفاف بگوییم: محتوای دروس عمومی مانند معارف، فارسی و تربیت‌بدنی در این سایت آموزش داده نمی‌شود و باید در دانشگاه محل تحصیل گذرانده شود؛ این درس فقط راهنمای برنامه‌ریزی آن‌ها در کنار دروس تخصصی است.',
    introductionEn: 'The curriculum chart is the four-year roadmap; ignoring it and postponing one basic course can delay a chain of specialized courses by a year. To be transparent: general-course content such as religious studies, Persian, and physical education is not taught on this site and must be taken at your home university; this lesson only guides planning them alongside major courses.',
    conceptualExplanationFa: [
      '**ساختار چارت کارشناسی**: برنامهٔ کارشناسی مهندسی عمران در ایران معمولاً حدود ۱۴۰ واحد است (عدد دقیق و ترکیب آن را چارت مصوب دانشگاه و سال ورود شما تعیین می‌کند) و از دروس عمومی، پایه (ریاضی، فیزیک، شیمی، رسم فنی و مانند آن)، اصلی (استاتیک، مقاومت، تحلیل، خاک، بتن، فولاد، راه و آب) و تخصصی/اختیاری و پروژه و کارآموزی ساخته می‌شود. هر درس پیش‌نیاز و هم‌نیاز دارد و سقف واحد هر ترم به معدل ترم قبل گره خورده است؛ هر سه را از آیین‌نامهٔ آموزشی دانشگاه خودتان بخوانید، نه از شنیده‌ها.',
      '**زنجیرهٔ پیش‌نیاز، قاعدهٔ طلایی**: ریاضی و فیزیک به استاتیک، استاتیک به مقاومت مصالح، مقاومت به تحلیل سازه و تحلیل به بتن و فولاد وصل است؛ عقب‌افتادن حلقهٔ اول، همهٔ حلقه‌های بعدی را عقب می‌اندازد و چون بعضی دروس فقط سالی یک بار ارائه می‌شوند، تأخیر یک ترمی می‌تواند فارغ‌التحصیلی را یک سال دیر کند. پس در انتخاب واحد، اول دروس زنجیره‌ای و پایه، بعد دروس سنگین تخصصی و در جای خالی، دروس عمومی را بچینید و هر ترم چارت را با واحدهای گذرانده آشتی دهید.',
      '**جای دروس عمومی در برنامه**: دروس عمومی (معارف، فارسی، زبان عمومی، تربیت‌بدنی و مانند آن) را این سایت پوشش نمی‌دهد و محتوایشان را نساخته‌ایم؛ اما برنامه‌ریزی‌شان با ماست: آن‌ها را از ترم‌های اول پخش کنید تا ترم آخر گلوگاه فارغ‌التحصیلی نشوند، با دروس محاسباتی سنگین در یک روز فشرده نکنید، پیش‌نیاز و محدودیت ارائهٔ هرکدام را از آموزش دانشگاه بپرسید و برای تربیت‌بدنی و دروس عملی، زمان رفت‌وآمد و خستگی بدنی را در برنامهٔ هفتگی ببینید. عقب‌انداختن همهٔ عمومی‌ها به سال آخر، رایج‌ترین اشتباه برنامه‌ریزی است.',
      '**بار مطالعه و معدل**: هر واحد نظری علاوه بر ساعت کلاس، مطالعهٔ شخصی هفتگی می‌خواهد؛ یک قاعدهٔ برنامه‌ریزی آموزشی این است که برای هر واحد حدود ۱ تا ۲ ساعت مطالعهٔ هفتگی کنار بگذارید و ترم ۱۷ واحدی را با همین حساب بسنجید، نه با امید شب امتحان. معدل موزون با وزن واحد محاسبه می‌شود و سقف واحد و مشروطی و فارغ‌التحصیلی را تعیین می‌کند؛ درس ۳ واحدی ضعیف، معدل را سه برابر درس ۱ واحدی پایین می‌کشد، پس انرژی مطالعه را به نسبت واحد و زنجیره‌ای‌بودن درس تقسیم کنید.'
    ],
    conceptualExplanationEn: [
      '**BSc chart structure**: Iranian civil BSc programs are typically about 140 credits (exact total/composition set by your university’s approved chart and entry year): general, basic (math, physics, chemistry, drawing), core (statics, mechanics, analysis, soil, concrete, steel, highway, water), specialized/elective courses, project, and internship. Every course has prerequisites/co-requisites and term credit caps tied to prior GPA; read all three in your university’s academic regulations, not hearsay.',
      '**Prerequisite chains, the golden rule**: math/physics feed statics, statics feeds mechanics of materials, that feeds structural analysis, and analysis feeds concrete/steel; slipping the first link slips every later one, and since some courses run once a year, a one-term slip can delay graduation a year. In course selection place chain/basic courses first, heavy core next, and general courses in the gaps, reconciling the chart with passed credits every term.',
      '**Placing general courses**: this site does not cover general courses (religious studies, Persian, general language, physical education) and has not built their content; but planning them is our job here: spread them from early terms so they never bottleneck graduation, avoid stacking them with heavy calculation courses on one day, ask the registrar about prerequisites/offering limits, and budget travel/physical fatigue for PE/practical courses. Postponing all general courses to the final year is the classic planning mistake.',
      '**Study load and GPA**: each theory credit needs weekly self-study beyond class; a teaching planning rule is 1–2 study hours per credit per week, so judge a 17-credit term by that arithmetic, not exam-night hope. Weighted GPA uses credit weights and drives credit caps, probation, and graduation; a weak 3-credit course drags GPA three times a 1-credit one, so allocate study energy by credits and chain importance.'
    ],
    definitions: [
      {
        termFa: 'چارت درسی',
        termEn: 'Curriculum Chart',
        defFa: 'جدول مصوب دروس، واحدها و پیش‌نیازهای رشته برای هر سال ورود در دانشگاه محل تحصیل.',
        defEn: 'Approved table of courses, credits, and prerequisites for each entry year at your university.'
      },
      {
        termFa: 'پیش‌نیاز و هم‌نیاز',
        termEn: 'Prerequisite & Co-requisite',
        defFa: 'درسی که باید پیش از درس دیگر گذرانده شود (پیش‌نیاز) یا هم‌زمان با آن گرفته شود (هم‌نیاز).',
        defEn: 'A course that must be passed before another (prerequisite) or taken with it (co-requisite).'
      },
      {
        termFa: 'معدل موزون',
        termEn: 'Weighted GPA',
        defFa: 'میانگین نمره‌ها با وزن واحد هر درس در بازهٔ ۰ تا ۲۰ در نظام دانشگاهی ایران.',
        defEn: 'Credit-weighted grade average on Iran’s 0–20 scale.'
      },
      {
        termFa: 'دروس عمومی',
        termEn: 'General Courses',
        defFa: 'دروس غیرتخصصی چارت مانند معارف، فارسی و تربیت‌بدنی؛ در دانشگاه محل تحصیل گذرانده می‌شوند و این سایت محتوایشان را پوشش نمی‌دهد.',
        defEn: 'Non-major chart courses such as religious studies, Persian, and PE; taken at your home university and not covered by this site.'
      }
    ],
    formulas: [
      {
        nameFa: 'معدل موزون',
        nameEn: 'Weighted GPA',
        latex: '\\text{GPA} = \\frac{\\sum_i g_i c_i}{\\sum_i c_i}',
        symbolsFa: '$g_i$: نمره و $c_i$: واحد درس $i$.',
        symbolsEn: '$g_i$ grade, $c_i$ credits of course $i$.'
      },
      {
        nameFa: 'بار مطالعهٔ هفتگی',
        nameEn: 'Weekly Study Load',
        latex: 'H_{\\text{week}} \\approx k \\times C',
        symbolsFa: 'قاعدهٔ آموزشی: $k$ حدود ۱ تا ۲ ساعت مطالعه برای هر واحد $C$ در هفته.',
        symbolsEn: 'Teaching rule: $k\\approx1$–$2$ study hours per credit $C$ weekly.'
      },
      {
        nameFa: 'ترم‌های باقی‌مانده',
        nameEn: 'Terms Remaining',
        latex: 'N = \\left\\lceil \\frac{C_{\\text{remain}}}{C_{\\text{term}}} \\right\\rceil',
        symbolsFa: 'سقف واحد ترم و زنجیرهٔ پیش‌نیاز ممکن است آن را بیشتر کند.',
        symbolsEn: 'Credit caps and prerequisite chains may increase it.'
      }
    ],
    units: [
      {
        quantityFa: 'واحد درسی',
        quantityEn: 'Credit',
        siUnit: 'واحد',
        noteFa: 'هر واحد نظری معمولاً ۱۶ ساعت آموزش در ترم است؛ دقیق آن با آیین‌نامهٔ دانشگاه است.',
        noteEn: 'One theory credit is usually 16 contact hours/term; exact rules per university.'
      },
      {
        quantityFa: 'معدل',
        quantityEn: 'GPA',
        siUnit: '۰ تا ۲۰',
        noteFa: 'مبنای سقف واحد، مشروطی و فارغ‌التحصیلی طبق آیین‌نامه.',
        noteEn: 'Drives credit caps, probation, and graduation per regulations.'
      },
      {
        quantityFa: 'بار مطالعه',
        quantityEn: 'Study Load',
        siUnit: 'ساعت/هفته',
        noteFa: 'قاعدهٔ برنامه‌ریزی آموزشی، نه آیین‌نامهٔ رسمی.',
        noteEn: 'A planning rule of thumb, not an official regulation.'
      }
    ],
    workedExample: {
      titleFa: 'برنامهٔ یک ترم و مسیر تا فارغ‌التحصیلی',
      titleEn: 'Planning One Term and the Path to Graduation',
      givenFa: 'دانشجویی از چارت فرضی ۱۴۰ واحدی، ۹۶ واحد گذرانده است. الف) اگر سقف عملی هر ترم ۱۷ واحد باشد، دست‌کم چند ترم دیگر لازم است؟ ب) بار مطالعهٔ هفتگی ترم ۱۷ واحدی با قاعدهٔ ۱٫۵ ساعت برای هر واحد چقدر است؟ ج) نمره‌های پنج درس او ۱۸ (۳ واحد)، ۱۵ (۲)، ۱۷ (۳)، ۱۲ (۲) و ۱۹ (۱) است؛ معدل موزون این پنج درس چقدر است؟',
      givenEn: 'A student has passed 96 of a hypothetical 140-credit chart. (a) At a practical 17 credits/term, minimum terms left? (b) Weekly study load of a 17-credit term at 1.5 h/credit? (c) Grades 18 (3 cr), 15 (2), 17 (3), 12 (2), 19 (1); weighted GPA?',
      steps: [
        {
          fa: 'واحد باقی‌مانده و ترم لازم:',
          en: 'Remaining credits and terms:',
          latex: 'C_{\\text{remain}}=140-96=44,\\quad N=\\left\\lceil\\frac{44}{17}\\right\\rceil=3\\;\\text{terms}'
        },
        {
          fa: 'بار مطالعهٔ هفتگی ترم ۱۷ واحدی:',
          en: 'Weekly study load at 17 credits:',
          latex: 'H=1.5\\times17=25.5\\;\\text{h/week}'
        },
        {
          fa: 'معدل موزون پنج درس:',
          en: 'Weighted GPA of five courses:',
          latex: '\\text{GPA}=\\frac{18(3)+15(2)+17(3)+12(2)+19(1)}{11}=\\frac{178}{11}=16.18'
        }
      ],
      answerFa: 'دست‌کم ۳ ترم دیگر لازم است (اگر زنجیرهٔ پیش‌نیاز اجازه دهد)، ترم ۱۷ واحدی حدود ۲۵٫۵ ساعت مطالعهٔ هفتگی می‌خواهد و معدل موزون پنج درس $16.18$ است؛ دروس عمومی باقی‌مانده را در همین ۳ ترم پخش کنید تا گلوگاه نشوند.',
      answerEn: 'At least 3 more terms are needed (prerequisite chains permitting), a 17-credit term needs about 25.5 study hours weekly, and the five-course weighted GPA is $16.18$; spread remaining general courses across those terms so they never bottleneck.'
    },
    diagramType: 'const_cpm_network',
    diagramCaptionFa: 'چارت درسی به‌مثابه شبکهٔ پیش‌نیاز: تأخیر حلقهٔ اول، کل مسیر را عقب می‌اندازد.',
    diagramCaptionEn: 'The curriculum as a prerequisite network: delaying the first link delays the whole path.',
    commonMistakesFa: [
      'عقب‌انداختن ریاضی، فیزیک و استاتیک و قفل‌شدن زنجیرهٔ پیش‌نیازها.',
      'انباشتن همهٔ دروس عمومی در سال آخر و گلوگاه فارغ‌التحصیلی.',
      'انتخاب واحد سنگین بدون حساب بار مطالعهٔ هفتگی و سقف واحد آیین‌نامه.',
      'برنامه‌ریزی با چارت دانشگاه یا سال ورود دیگر، به‌جای چارت خودتان.'
    ],
    commonMistakesEn: [
      'Postponing math, physics, and statics and locking the prerequisite chain.',
      'Piling all general courses into the final year as a graduation bottleneck.',
      'Heavy course loads without weekly study-load and credit-cap arithmetic.',
      'Planning from another university’s or entry year’s chart instead of your own.'
    ],
    practicalNotesFa: [
      'هر ترم چارت را با واحدهای گذرانده و دروس باقی‌مانده آشتی دهید و زنجیره‌ها را علامت بزنید.',
      'دروس عمومی را از ترم‌های اول پخش کنید؛ محتوایشان در دانشگاه محل تحصیل است، نه این سایت.',
      'سقف واحد، مشروطی و ارائهٔ سالی یک‌بار دروس را از آموزش دانشگاه قطعی کنید.'
    ],
    practicalNotesEn: [
      'Reconcile the chart with passed/remaining courses every term and mark the chains.',
      'Spread general courses from early terms; their content lives at your home university, not this site.',
      'Confirm credit caps, probation, and once-a-year offerings with the registrar.'
    ],
    exercises: [
      {
        id: 'gen_cur_ex1',
        questionFa: 'از چارت فرضی ۱۴۰ واحدی ۱۱۰ واحد گذرانده‌اید و سقف ترم ۲۰ واحد است؛ دست‌کم چند ترم دیگر لازم است؟',
        questionEn: '110 of a hypothetical 140 credits passed, cap 20/term; minimum terms left?',
        solutionFa: 'باقی‌مانده ۳۰ واحد؛ $N=\\lceil30/20\\rceil=2$ ترم، اگر پیش‌نیازها اجازه دهند.',
        solutionEn: '30 credits remain; $N=2$ terms if prerequisites allow.',
        solutionLatex: 'N=2\\;\\text{terms}'
      },
      {
        id: 'gen_cur_ex2',
        questionFa: 'نمره‌های ۱۶ (۳ واحد) و ۲۰ (۱ واحد) چه معدل موزونی می‌دهند و چرا میانگین ساده گمراه‌کننده است؟',
        questionEn: 'Weighted GPA of 16 (3 cr) and 20 (1 cr), and why is the plain average misleading?',
        solutionFa: '$(48+20)/4=17.0$؛ میانگین ساده ۱۸ وزن درس ۳ واحدی را نادیده می‌گیرد.',
        solutionEn: '$(48+20)/4=17.0$; the plain average 18 ignores the 3-credit weight.',
        solutionLatex: '\\text{GPA}=17.0'
      },
      {
        id: 'gen_cur_ex3',
        questionFa: 'برای زنجیرهٔ «ریاضی ۱ ← استاتیک ← مقاومت ← تحلیل ← بتن» توضیح دهید چرا افتادن ریاضی ۱ می‌تواند فارغ‌التحصیلی را یک سال عقب بیندازد.',
        questionEn: 'Why can failing Calculus I delay graduation a year in the math→statics→mechanics→analysis→concrete chain?',
        solutionFa: 'هر حلقه پیش‌نیاز حلقهٔ بعد است و بعضی دروس سالی یک بار ارائه می‌شوند؛ تأخیر یک ترمی در ابتدای زنجیره در انتها به یک سال می‌رسد.',
        solutionEn: 'Each link gates the next and some courses run yearly; a one-term slip at the start becomes a year at the end.'
      },
      {
        id: 'gen_cur_ex4',
        questionFa: 'سه قاعدهٔ برنامه‌ریزی دروس عمومی در کنار دروس تخصصی بنویسید.',
        questionEn: 'Three rules for planning general courses beside major courses.',
        solutionFa: 'پخش از ترم‌های اول، نچیدن فشرده با دروس محاسباتی سنگین در یک روز، و کنترل پیش‌نیاز/ارائه و زمان رفت‌وآمد دروس عملی با آموزش دانشگاه.',
        solutionEn: 'Spread from early terms, avoid stacking with heavy calculation courses on one day, and confirm prerequisites/offerings/travel for practical courses with the registrar.'
      }
    ],
    summaryFa: 'چارت و زنجیرهٔ پیش‌نیاز مسیر فارغ‌التحصیلی را تعیین می‌کند؛ دروس عمومی در دانشگاه محل تحصیل گذرانده و فقط برنامه‌ریزی‌شان اینجاست.',
    summaryEn: 'The chart and prerequisite chains set the graduation path; general courses are taken at your home university and only planned here.',
    references: [
      'آیین‌نامهٔ آموزشی دورهٔ کارشناسی و چارت درسی مهندسی عمران دانشگاه محل تحصیل (مرجع الزامی).',
      'برنامهٔ درسی مصوب دورهٔ کارشناسی مهندسی عمران، وزارت علوم، تحقیقات و فناوری.'
    ],
    academicExt: {
      lastReviewedDate: '2026-12-27',
      reviewStatus: 'published',
      version: '1.0-internship-general',
      standardDisclaimerFa: 'محتوای آموزشی با اعداد فرضی و بازحساب مستقل با پایتون؛ برای اجرا، قرارداد و ایمنی واقعی به ویرایش جاری مبحث ۱۲، نشریه ۵۵، اسناد پیمان و آیین‌نامه دانشگاه/نظام مهندسی مراجعه شود.',
      standardDisclaimerEn: 'Teaching content with hypothetical numbers independently recomputed in Python; for real execution, contracts and safety use the current Code Chapter 12, Publication 55, contract documents, and university/engineering-organization regulations.',
      tieredExercises: [
        {
          id: 'gen_cur_t1',
          category: 'conceptual',
          categoryFa: 'تمرین مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا درس پایهٔ کم‌واحد گاهی از درس تخصصی پر‌واحد مهم‌تر است؟',
          questionEn: 'Why can a low-credit basic course matter more than a high-credit specialized one?',
          solutionFa: 'چون حلقهٔ زنجیرهٔ پیش‌نیاز است و عقب‌افتادنش چند درس بعدی و فارغ‌التحصیلی را عقب می‌اندازد.',
          solutionEn: 'It is a prerequisite-chain link; slipping it delays several later courses and graduation.'
        },
        {
          id: 'gen_cur_t2',
          category: 'numerical',
          categoryFa: 'تمرین عددی',
          categoryEn: 'Numerical',
          questionFa: 'بار مطالعهٔ هفتگی ترم ۱۴ واحدی با قاعدهٔ ۲ ساعت برای هر واحد چقدر است؟',
          questionEn: 'Weekly study load of a 14-credit term at 2 h/credit?',
          solutionFa: '$H=2\\times14=28$ ساعت در هفته.',
          solutionEn: '$H=28$ hours/week.',
          solutionLatex: 'H=28\\;\\text{h/week}'
        },
        {
          id: 'gen_cur_t3',
          category: 'combined',
          categoryFa: 'تمرین ترکیبی',
          categoryEn: 'Combined',
          questionFa: 'دانشجو ترم آخر است و هنوز ۴ درس عمومی و پروژهٔ تخصصی را نگذرانده و دو عمومی فقط ترم‌های فرد ارائه می‌شوند. درس برنامه‌ریزی چیست؟',
          questionEn: 'A final-year student still owes 4 general courses plus the capstone, and two general courses run only in odd terms. Planning lesson?',
          solutionFa: 'دروس عمومی باید از ترم‌های اول پخش و ارائهٔ محدودشان کنترل می‌شد؛ حالا فارغ‌التحصیلی به تقویم ارائهٔ عمومی‌ها گره خورده است، نه به توان تخصصی دانشجو.',
          solutionEn: 'General courses should have been spread early with offering limits checked; graduation now hinges on their calendar, not the student’s technical ability.'
        },
        {
          id: 'gen_cur_t4',
          category: 'quiz',
          categoryFa: 'کوئیز پایان درس',
          categoryEn: 'End-of-lesson quiz',
          questionFa: 'محتوای دروس عمومی مانند معارف و تربیت‌بدنی در این سایت چگونه پوشش داده می‌شود؟',
          questionEn: 'How does this site cover general-course content such as religious studies and PE?',
          solutionFa: 'مرز شفاف این سایت: محتوای عمومی با دانشگاه محل تحصیل است و سهم ما برنامه‌ریزی و مهارت حرفه‌ای است.',
          solutionEn: 'Transparent boundary: general content belongs to your home university; our share is planning and professional skills.',
          optionsFa: [
            'کامل، با درس و کوئیز',
            'پوشش داده نمی‌شود؛ در دانشگاه محل تحصیل گذرانده و اینجا فقط برنامه‌ریزی می‌شود',
            'فقط با جزوهٔ PDF',
            'فقط در ترم آخر'
          ],
          optionsEn: [
            'Fully, with lessons and quizzes',
            'Not covered; taken at your home university, only planned here',
            'Only as PDF notes',
            'Only in the final term'
          ],
          correctIndex: 1
        }
      ],
      flashcards: [
        {
          id: 'gen_cur_fc1',
          category: 'formula',
          frontFa: 'معدل موزون؟',
          frontEn: 'Weighted GPA?',
          backFa: '$\\sum g_i c_i/\\sum c_i$ با وزن واحد.',
          backEn: '$\\sum g_i c_i/\\sum c_i$, credit-weighted.'
        },
        {
          id: 'gen_cur_fc2',
          category: 'conceptual',
          frontFa: 'قاعدهٔ طلایی انتخاب واحد؟',
          frontEn: 'Golden course-selection rule?',
          backFa: 'اول زنجیرهٔ پیش‌نیاز و دروس پایه، بعد تخصصی سنگین، عمومی‌ها در جای خالی و از ترم‌های اول.',
          backEn: 'Chain/basic first, heavy core next, general courses in gaps from early terms.'
        },
        {
          id: 'gen_cur_fc3',
          category: 'conceptual',
          frontFa: 'دروس عمومی کجا گذرانده می‌شوند؟',
          frontEn: 'Where are general courses taken?',
          backFa: 'دانشگاه محل تحصیل؛ این سایت محتوایشان را پوشش نمی‌دهد و فقط برنامه‌ریزی می‌کند.',
          backEn: 'Your home university; this site does not cover their content, only planning.'
        },
        {
          id: 'gen_cur_fc4',
          category: 'formula',
          frontFa: 'ترم‌های باقی‌مانده؟',
          frontEn: 'Terms remaining?',
          backFa: '$N=\\lceil C_{\\text{remain}}/C_{\\text{term}}\\rceil$ با قید پیش‌نیاز.',
          backEn: '$N=\\lceil C_{\\text{remain}}/C_{\\text{term}}\\rceil$, subject to prerequisites.'
        }
      ],
      crossFacultyLinks: [
        {
          facultyId: 'fac13',
          lessonId: 'eng_esp_transport_cem',
          labelFa: 'مسیر آمادگی ارشد عمران (کد ۱۲۶۴)',
          labelEn: 'Civil M.Sc. Prep Track (Code 1264)',
          relationFa: 'برنامه‌ریزی کارشناسی، پایهٔ مسیر ارشد و زبان تخصصی است.',
          relationEn: 'BSc planning underpins the M.Sc. path and technical English.',
          direction: 'application'
        },
        {
          facultyId: 'fac10',
          lessonId: 'f10_internship',
          labelFa: 'کارآموزی و کارگاه',
          labelEn: 'Internship & Site Training',
          relationFa: 'کارآموزی حلقهٔ عملی چارت در ترم‌های پایانی است.',
          relationEn: 'Internship is the chart’s practical link in later terms.',
          direction: 'application'
        }
      ]
    }
  },
  f10_general_ethics: {
    subtopicId: 'f10_general_ethics',
    facultyId: 'fac14',
    code: 'GN-102',
    titleFa: 'دروس عمومی و حرفه‌ای ۲: اخلاق مهندسی، تعارض منافع و مسئولیت اجتماعی',
    titleEn: 'General & Professional 2: Engineering Ethics, Conflict of Interest & Social Responsibility',
    prerequisitesFa: ['دروس عمومی و حرفه‌ای ۱: چارت و برنامه‌ریزی ترم‌ها (GN-101)'],
    prerequisitesEn: ['General & Professional 1: curriculum & term planning (GN-101)'],
    learningObjectivesFa: [
      'شناخت سلسله‌مراتب وظایف اخلاقی مهندس: ایمنی عمومی، صداقت، صلاحیت و رازداری.',
      'تشخیص و افشای تعارض منافع و هدیه و منفعت شخصی در تصمیم مهندسی.',
      'به‌کاربردن چارچوب تصمیم اخلاقی مستند در دوراهی‌های واقعی کارگاه و دفتر.'
    ],
    learningObjectivesEn: [
      'Know the hierarchy of engineering duties: public safety, honesty, competence, confidentiality.',
      'Recognize and disclose conflicts of interest, gifts, and personal benefit in engineering decisions.',
      'Apply a documented ethical decision framework to real site/office dilemmas.'
    ],
    introductionFa: 'مهندس عمران با جان مردم امضا می‌کند؛ یک امضای عجولانه روی نقشه، صورت‌جلسه یا آزمایش می‌تواند سال‌ها بعد به حادثه برسد. اخلاق مهندسی شعار نیست، چارچوب تصمیم است: وقتی فشار هزینه، مهلت یا کارفرما با ایمنی و صداقت درگیر می‌شود، چه چیزی بر چه چیزی مقدم است؟',
    introductionEn: 'Civil engineers sign for people’s lives; one hasty signature on a drawing, minutes, or test can become an accident years later. Engineering ethics is not a slogan but a decision framework: when cost, deadline, or client pressure collides with safety and honesty, what outranks what?',
    conceptualExplanationFa: [
      '**سلسله‌مراتب وظایف**: در آیین‌نامهٔ اخلاق حرفه‌ای مهندسان ایران و NSPE Code of Ethics، اولین وظیفه ایمنی، سلامت و رفاه عمومی است؛ بعد صداقت و بی‌طرفی در گزارش و قضاوت، کار فقط در حوزهٔ صلاحیت، رازداری اطلاعات کارفرما تا جایی که با ایمنی عمومی تعارض ندارد، و رفتار حرفه‌ای با همکاران و جامعه. هیچ دستور کارفرما، فشار مهلت یا منفعت شخصی، امضای کار ناایمن یا خلاف واقع را توجیه نمی‌کند و اگر تعارض حل نشد، مهندس باید موضوع را مستند به مراجع قانونی گزارش کند.',
      '**تعارض منافع و هدیه**: تعارض منافع وقتی است که منفعت شخصی، خانوادگی یا مالی مهندس با قضاوت بی‌طرفانه‌اش ناسازگار شود: نظارت بر اجرای خود یا شرکت همسر، تأیید مصالح فروشنده‌ای که از او هدیه گرفته‌اید، یا طراحی برای پروژه‌ای که در سود آن شریکید بی‌آنکه کارفرما بداند. قاعده ساده است: افشای کتبی به کارفرما و در صورت نیاز کنارکشیدن از تصمیم. هدیهٔ کوچک متعارف با رشوهٔ مؤثر بر تصمیم یکی نیست؛ معیار، اثر بر قضاوت و پنهان‌کاری است و سیاست سازمان و قانون، حد آن را تعیین می‌کند.',
      '**صداقت داده و صلاحیت**: تغییر نتیجهٔ آزمایش، حذف دادهٔ نامطلوب، کپی محاسبهٔ دیگری با نام خود و اغراق در رزومه و صلاحیت، همه شکل‌های بی‌صداقتی حرفه‌ای‌اند. مهندس فقط در حوزه‌ای امضا می‌کند که دانش و تجربه‌اش را دارد؛ ارجاع کار خارج از صلاحیت به متخصص آن حوزه، نشانهٔ ضعف نیست، خودِ اخلاق حرفه‌ای است. خطای خود را هم باید زود و مستند اصلاح کرد؛ پنهان‌کردن خطا معمولاً از خود خطا پرهزینه‌تر می‌شود.',
      '**مسئولیت اجتماعی و محیط زیست**: تصمیم مهندسی فقط سازه نمی‌سازد، شهر و محیط هم می‌سازد: مصرف منابع، پسماند و آلودگی کارگاه، دسترسی افراد کم‌توان، ایمنی عابر و همسایهٔ کارگاه و دوام و نگهداری آینده، بخشی از مسئولیت اجتماعی مهندس است. ارزان‌ترین گزینه‌ای که هزینه‌اش را به جامعه و نسل بعد منتقل می‌کند، لزوماً اقتصادی‌ترین گزینه نیست؛ مهندس باید این هزینه‌ها را در گزارش و پیشنهاد خود آشکار کند تا تصمیم‌گیرنده با چشم باز انتخاب کند.'
    ],
    conceptualExplanationEn: [
      '**Hierarchy of duties**: in Iran’s engineering ethics code and the NSPE Code of Ethics, public safety, health, and welfare come first; then honesty and impartiality in reporting/judgment, working only within competence, client confidentiality where it does not conflict with public safety, and professional conduct toward colleagues and society. No client instruction, deadline pressure, or personal benefit justifies signing unsafe or false work; unresolved conflicts must be documented and reported to legal authorities.',
      '**Conflict of interest and gifts**: a conflict arises when personal, family, or financial interest clashes with impartial judgment — supervising your own or your spouse’s company work, approving materials from a vendor who gifted you, or designing for a project you secretly profit from. The rule is simple: written disclosure to the client and, if needed, recusal. A small customary gift is not a decision-buying bribe; the tests are effect on judgment and secrecy, with organizational policy and law setting limits.',
      '**Data honesty and competence**: altering test results, deleting unfavorable data, copying another’s calculation under your name, and inflating résumé/competence are all professional dishonesty. Sign only within your knowledge and experience; referring work beyond your competence to its specialist is itself professional ethics, not weakness. Correct your own errors early and in writing; hiding an error usually costs more than the error.',
      '**Social and environmental responsibility**: engineering decisions build cities and environments, not only structures — resource use, site waste/pollution, accessibility, pedestrian/neighbor safety, and future durability/maintenance are part of the engineer’s social duty. The cheapest option that shifts cost to society and the next generation is not necessarily the most economical; engineers must surface those costs so decision-makers choose with open eyes.'
    ],
    definitions: [
      {
        termFa: 'اخلاق مهندسی',
        termEn: 'Engineering Ethics',
        defFa: 'مجموعهٔ وظایف حرفه‌ای مهندس در برابر عموم، کارفرما، همکاران و جامعه، فراتر از حداقل قانون.',
        defEn: 'The engineer’s professional duties to public, client, colleagues, and society, beyond the legal minimum.'
      },
      {
        termFa: 'تعارض منافع',
        termEn: 'Conflict of Interest',
        defFa: 'ناسازگاری منفعت شخصی با قضاوت بی‌طرفانهٔ حرفه‌ای که باید افشا و در صورت نیاز با کنارکشیدن رفع شود.',
        defEn: 'Personal interest clashing with impartial professional judgment; disclose and recuse if needed.'
      },
      {
        termFa: 'صلاحیت حرفه‌ای',
        termEn: 'Professional Competence',
        defFa: 'دانش، تجربه و مجوز کافی برای انجام و امضای یک کار مشخص؛ خارج از آن ارجاع لازم است.',
        defEn: 'Sufficient knowledge, experience, and license to do and sign specific work; beyond it, refer out.'
      },
      {
        termFa: 'افشا',
        termEn: 'Disclosure',
        defFa: 'اعلام کتبی تعارض، خطا یا محدودیت به کارفرما/مرجع مربوط پیش از تصمیم یا امضا.',
        defEn: 'Written declaration of a conflict, error, or limitation to the client/authority before deciding or signing.'
      }
    ],
    formulas: [
      {
        nameFa: 'امتیاز وزنی گزینه‌ها (ابزار تصمیم آموزشی)',
        nameEn: 'Weighted Option Score (Teaching Tool)',
        latex: 'S = \\sum_j w_j s_j,\\quad \\sum_j w_j = 1',
        symbolsFa: 'ایمنی عمومی وزن و قید جدا دارد و با امتیاز بالا در هزینه جبران نمی‌شود.',
        symbolsEn: 'Public safety carries its own weight/constraint and is never offset by cost score.'
      },
      {
        nameFa: 'قید تقدم ایمنی',
        nameEn: 'Safety Precedence Constraint',
        latex: '\\text{اگر گزینه ناایمن است} \\Rightarrow \\text{حذف، بدون توجه به } S',
        symbolsFa: 'اول گزینه‌های ناایمن و خلاف قانون حذف می‌شوند، بعد بین بقیه مقایسه می‌شود.',
        symbolsEn: 'Unsafe/unlawful options are eliminated first; only the rest are compared.'
      }
    ],
    units: [
      {
        quantityFa: 'وزن معیار',
        quantityEn: 'Criterion Weight',
        siUnit: 'بدون واحد، جمع ۱',
        noteFa: 'وزن‌ها را پیش از امتیازدهی و مستند تعیین کنید.',
        noteEn: 'Fix and document weights before scoring.'
      },
      {
        quantityFa: 'امتیاز گزینه',
        quantityEn: 'Option Score',
        siUnit: '۰ تا ۱۰ (آموزشی)',
        noteFa: 'ابزار مقایسه است، نه مجوز عبور از ایمنی و قانون.',
        noteEn: 'A comparison aid, never a license to bypass safety/law.'
      }
    ],
    workedExample: {
      titleFa: 'تصمیم اخلاقی با قید ایمنی و امتیاز وزنی',
      titleEn: 'Ethical Decision with Safety Constraint and Weighted Score',
      givenFa: 'دو گزینهٔ اجرای یک اتصال پیشنهاد شده است. گزینهٔ الف ارزان‌تر و سریع‌تر است اما بازرسی ایمنی آن را ناایمن تشخیص داده است. گزینهٔ ب ایمن است و در معیارهای ایمنی (وزن $0.5$)، هزینه ($0.3$) و زمان ($0.2$) به‌ترتیب امتیازهای آموزشی $9$، $7$ و $8$ می‌گیرد. گزینهٔ الف در همان معیارها $4$، $9$ و $6$ می‌گیرد. تصمیم و امتیازها چیست؟',
      givenEn: 'Two connection options are proposed. Option A is cheaper/faster but safety inspection judged it unsafe. Safe option B scores (teaching) safety $9$, cost $7$, time $8$ with weights $0.5/0.3/0.2$. Option A scores $4, 9, 6$. Decision and scores?',
      steps: [
        {
          fa: 'قید تقدم ایمنی: گزینهٔ الف ناایمن است و پیش از امتیازدهی حذف می‌شود.',
          en: 'Safety precedence: option A is unsafe and eliminated before scoring.',
          latex: 'A:\\ \\text{unsafe} \\Rightarrow \\text{eliminated}'
        },
        {
          fa: 'امتیاز وزنی گزینهٔ ب:',
          en: 'Weighted score of option B:',
          latex: 'S_B = 0.5(9)+0.3(7)+0.2(8)=4.5+2.1+1.6=8.2'
        },
        {
          fa: 'امتیاز فرضی الف فقط برای نشان‌دادن اینکه هزینه ناایمنی را جبران نمی‌کند:',
          en: 'Hypothetical A score, only to show cost never offsets unsafety:',
          latex: 'S_A = 0.5(4)+0.3(9)+0.2(6)=2.0+2.7+1.2=5.9'
        }
      ],
      answerFa: 'گزینهٔ ب با امتیاز $8.2$ انتخاب می‌شود و گزینهٔ الف، حتی اگر امتیازش بالاتر بود، به‌علت ناایمنی حذف است؛ ایمنی قید است، نه معیار قابل‌معامله.',
      answerEn: 'Option B ($8.2$) is chosen and option A is eliminated for unsafety even if its score were higher; safety is a constraint, not a tradeable criterion.'
    },
    diagramType: 'const_qc_hse_bell',
    diagramCaptionFa: 'ایمنی عمومی قید اول تصمیم مهندسی است و با هزینه و سرعت معامله نمی‌شود.',
    diagramCaptionEn: 'Public safety is the first constraint on engineering decisions, never traded for cost or speed.',
    commonMistakesFa: [
      'توجیه امضای کار ناایمن یا خلاف واقع با دستور کارفرما یا فشار مهلت.',
      'پنهان‌کردن تعارض منافع و هدیهٔ مؤثر بر تصمیم به‌جای افشای کتبی.',
      'امضا خارج از حوزهٔ صلاحیت و اغراق در رزومه و توانایی.',
      'حذف یا تغییر دادهٔ نامطلوب آزمایش و محاسبه.'
    ],
    commonMistakesEn: [
      'Justifying unsafe/false signatures by client orders or deadline pressure.',
      'Hiding conflicts and decision-affecting gifts instead of written disclosure.',
      'Signing beyond competence and inflating résumé/ability.',
      'Deleting or altering unfavorable test/calculation data.'
    ],
    practicalNotesFa: [
      'در دوراهی اخلاقی: واقعیت‌ها، ذی‌نفعان، قید ایمنی/قانون و گزینه‌ها را مکتوب کنید و بعد تصمیم بگیرید.',
      'تعارض منافع را پیش از تصمیم و کتبی افشا کنید؛ افشای بعد از امضا دیر است.',
      'خطای خود را زود، مستند و با اقدام اصلاحی گزارش کنید.'
    ],
    practicalNotesEn: [
      'In an ethical dilemma, write facts, stakeholders, safety/legal constraints, and options before deciding.',
      'Disclose conflicts in writing before deciding; after signing is too late.',
      'Report your own errors early, documented, with corrective action.'
    ],
    exercises: [
      {
        id: 'gen_eth_ex1',
        questionFa: 'گزینه‌ای در ایمنی ۱۰ (وزن ۰٫۵)، هزینه ۶ (۰٫۳) و زمان ۵ (۰٫۲) امتیاز می‌گیرد؛ امتیاز وزنی چقدر است؟',
        questionEn: 'Option scores safety 10 (w 0.5), cost 6 (0.3), time 5 (0.2); weighted score?',
        solutionFa: '$S=5.0+1.8+1.0=7.8$.',
        solutionEn: '$S=7.8$.',
        solutionLatex: 'S=7.8'
      },
      {
        id: 'gen_eth_ex2',
        questionFa: 'فروشندهٔ مصالح به مهندس ناظر هدیهٔ گران می‌دهد و تأیید محمولهٔ او در پیش است. اقدام حرفه‌ای چیست؟',
        questionEn: 'A materials vendor gives the supervising engineer an expensive gift before a delivery approval. Professional action?',
        solutionFa: 'هدیه را طبق سیاست سازمان و قانون رد یا اعلام می‌کند، تعارض را کتبی افشا می‌کند و در صورت اثر بر بی‌طرفی از تأیید آن محموله کنار می‌کشد.',
        solutionEn: 'Decline or declare the gift per policy/law, disclose the conflict in writing, and recuse from that approval if impartiality is affected.'
      },
      {
        id: 'gen_eth_ex3',
        questionFa: 'کارفرما از مهندس می‌خواهد محاسبهٔ سازه‌ای خارج از صلاحیتش را برای سرعت امضا کند. پاسخ درست چیست؟',
        questionEn: 'A client asks an engineer to sign structural calculations beyond their competence for speed. Correct response?',
        solutionFa: 'امضا نمی‌کند؛ محدودیت صلاحیت را شفاف می‌گوید و کار را به مهندس صلاحیت‌دار ارجاع می‌دهد یا با نظارت و مسئولیت او انجام می‌شود.',
        solutionEn: 'Refuse to sign; state the competence limit transparently and refer the work to a qualified engineer or do it under their responsibility.'
      },
      {
        id: 'gen_eth_ex4',
        questionFa: 'سه ذی‌نفع تصمیم اخلاقی مهندس و وظیفه در برابر هرکدام را بنویسید.',
        questionEn: 'Three stakeholders of an engineering ethical decision and the duty to each.',
        solutionFa: 'عموم: ایمنی و سلامت؛ کارفرما: صداقت، رازداری و منفعت مشروع؛ جامعه و محیط زیست: کاهش آسیب و هزینهٔ منتقل‌شده و اطلاع‌رسانی شفاف.',
        solutionEn: 'Public: safety/health; client: honesty, confidentiality, legitimate interest; society/environment: minimize harm/shifted cost and inform transparently.'
      }
    ],
    summaryFa: 'ایمنی عمومی قید اول، صداقت و صلاحیت و افشای تعارض، ستون‌های اخلاق مهندسی‌اند و با هزینه و مهلت معامله نمی‌شوند.',
    summaryEn: 'Public safety first, plus honesty, competence, and conflict disclosure, are engineering ethics’ pillars — never traded for cost or deadlines.',
    references: [
      'آیین‌نامهٔ اخلاق حرفه‌ای مهندسان و قانون نظام مهندسی و کنترل ساختمان (ایران).',
      'NSPE Code of Ethics for Engineers, National Society of Professional Engineers.',
      'ASCE Code of Ethics, American Society of Civil Engineers.'
    ],
    academicExt: {
      lastReviewedDate: '2026-12-27',
      reviewStatus: 'published',
      version: '1.0-internship-general',
      standardDisclaimerFa: 'محتوای آموزشی با اعداد فرضی و بازحساب مستقل با پایتون؛ برای اجرا، قرارداد و ایمنی واقعی به ویرایش جاری مبحث ۱۲، نشریه ۵۵، اسناد پیمان و آیین‌نامه دانشگاه/نظام مهندسی مراجعه شود.',
      standardDisclaimerEn: 'Teaching content with hypothetical numbers independently recomputed in Python; for real execution, contracts and safety use the current Code Chapter 12, Publication 55, contract documents, and university/engineering-organization regulations.',
      tieredExercises: [
        {
          id: 'gen_eth_t1',
          category: 'conceptual',
          categoryFa: 'تمرین مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا ایمنی عمومی قید است و نه یک معیار هم‌وزن هزینه؟',
          questionEn: 'Why is public safety a constraint, not a criterion weighted like cost?',
          solutionFa: 'چون جان و سلامت مردم قابل‌جبران با پول و زمان نیست و آیین‌نامه‌های اخلاق آن را وظیفهٔ اول مهندس می‌دانند؛ گزینهٔ ناایمن پیش از مقایسه حذف می‌شود.',
          solutionEn: 'Lives and health cannot be compensated with money/time and ethics codes rank it first; unsafe options are eliminated before comparison.'
        },
        {
          id: 'gen_eth_t2',
          category: 'numerical',
          categoryFa: 'تمرین عددی',
          categoryEn: 'Numerical',
          questionFa: 'امتیاز وزنی گزینه‌ای با ایمنی ۸ (۰٫۵)، هزینه ۸ (۰٫۳) و زمان ۴ (۰٫۲) چقدر است؟',
          questionEn: 'Weighted score: safety 8 (0.5), cost 8 (0.3), time 4 (0.2)?',
          solutionFa: '$S=4.0+2.4+0.8=7.2$.',
          solutionEn: '$S=7.2$.',
          solutionLatex: 'S=7.2'
        },
        {
          id: 'gen_eth_t3',
          category: 'combined',
          categoryFa: 'تمرین ترکیبی',
          categoryEn: 'Combined',
          questionFa: 'مهندس در محاسبهٔ خود خطایی می‌یابد که هزینهٔ پروژه را بالا می‌برد و کارفرما هنوز نمی‌داند. اقدام حرفه‌ای چیست؟',
          questionEn: 'An engineer finds their own error that raises project cost; the client does not know yet. Professional action?',
          solutionFa: 'خطا را زود و مستند به کارفرما اعلام، اثر هزینه و زمان و گزینه‌های اصلاح را شفاف ارائه و مسئولیت را می‌پذیرد؛ پنهان‌کاری تخلف دوم و بزرگ‌تر است.',
          solutionEn: 'Disclose promptly in writing with cost/time effects and correction options, accepting responsibility; concealment is a second, larger violation.'
        },
        {
          id: 'gen_eth_t4',
          category: 'quiz',
          categoryFa: 'کوئیز پایان درس',
          categoryEn: 'End-of-lesson quiz',
          questionFa: 'اولین وظیفهٔ اخلاقی مهندس چیست؟',
          questionEn: 'The engineer’s first ethical duty is?',
          solutionFa: 'در آیین‌نامهٔ اخلاق حرفه‌ای ایران و NSPE، ایمنی عمومی وظیفهٔ اول است.',
          solutionEn: 'In Iran’s ethics code and NSPE, public safety is the first duty.',
          optionsFa: ['کاهش هزینهٔ کارفرما', 'سرعت تحویل پروژه', 'ایمنی و سلامت عمومی', 'رضایت سرپرست مستقیم'],
          optionsEn: ['Reducing client cost', 'Fast project delivery', 'Public safety and health', 'Direct supervisor satisfaction'],
          correctIndex: 2
        }
      ],
      flashcards: [
        {
          id: 'gen_eth_fc1',
          category: 'conceptual',
          frontFa: 'سلسله‌مراتب وظایف اخلاقی؟',
          frontEn: 'Hierarchy of ethical duties?',
          backFa: 'ایمنی عمومی، صداقت، صلاحیت، رازداری مشروط، رفتار حرفه‌ای.',
          backEn: 'Public safety, honesty, competence, conditional confidentiality, professional conduct.'
        },
        {
          id: 'gen_eth_fc2',
          category: 'definition',
          frontFa: 'تعارض منافع و راه‌حلش؟',
          frontEn: 'Conflict of interest and remedy?',
          backFa: 'منفعت شخصی در برابر قضاوت بی‌طرفانه؛ افشای کتبی و در صورت نیاز کنارکشیدن.',
          backEn: 'Personal interest vs. impartial judgment; written disclosure and recusal if needed.'
        },
        {
          id: 'gen_eth_fc3',
          category: 'conceptual',
          frontFa: 'امضا خارج از صلاحیت؟',
          frontEn: 'Signing beyond competence?',
          backFa: 'ممنوع؛ ارجاع به متخصص آن حوزه خودِ اخلاق حرفه‌ای است.',
          backEn: 'Forbidden; referring to the specialist is itself professional ethics.'
        },
        {
          id: 'gen_eth_fc4',
          category: 'formula',
          frontFa: 'امتیاز وزنی گزینه‌ها؟',
          frontEn: 'Weighted option score?',
          backFa: '$S=\\sum w_j s_j$ پس از حذف گزینه‌های ناایمن و خلاف قانون.',
          backEn: '$S=\\sum w_j s_j$ after eliminating unsafe/unlawful options.'
        }
      ],
      crossFacultyLinks: [
        {
          facultyId: 'fac10',
          lessonId: 'f10_contracts_4311',
          labelFa: 'شرایط عمومی نشریه ۴۳۱۱',
          labelEn: 'Pub. 4311 General Conditions',
          relationFa: 'چارچوب قراردادی مسئولیت و ابلاغ در کنار وظیفهٔ اخلاقی.',
          relationEn: 'Contract frame of duties and delivery beside ethical duty.',
          direction: 'application'
        },
        {
          facultyId: 'fac13',
          lessonId: 'eng_esp_transport_cem',
          labelFa: 'مسیر آمادگی ارشد عمران (کد ۱۲۶۴)',
          labelEn: 'Civil M.Sc. Prep Track (Code 1264)',
          relationFa: 'اخلاق و مسئولیت حرفه‌ای در مسیر تحصیلات تکمیلی و پژوهش.',
          relationEn: 'Ethics and professional responsibility in graduate study/research.',
          direction: 'application'
        }
      ]
    }
  },
  f10_general_law_contracts: {
    subtopicId: 'f10_general_law_contracts',
    facultyId: 'fac14',
    code: 'GN-103',
    titleFa: 'دروس عمومی و حرفه‌ای ۳: حقوق مهندسی، قرارداد و نظام مهندسی و پروانهٔ اشتغال (آشنایی)',
    titleEn: 'General & Professional 3: Engineering Law, Contracts & the Engineering Organization/License (Orientation)',
    prerequisitesFa: ['دروس عمومی و حرفه‌ای ۲: اخلاق مهندسی (GN-102)', 'کارآموزی ۳: صورت‌وضعیت مقدماتی (CM-096)'],
    prerequisitesEn: ['General & Professional 2: engineering ethics (GN-102)', 'Internship 3: introductory billing (CM-096)'],
    learningObjectivesFa: [
      'شناخت چارچوب قانون نظام مهندسی و کنترل ساختمان و نقش سازمان نظام مهندسی استان.',
      'آشنایی با پروانهٔ اشتغال، پایه‌ها و صلاحیت‌های طراحی، نظارت و اجرا در حد کلی.',
      'خواندن اسکلت یک قرارداد مهندسی و شرایط عمومی پیمان نشریه ۴۳۱۱ در حد آشنایی، نه مشاورهٔ حقوقی.'
    ],
    learningObjectivesEn: [
      'Know the Construction Engineering Organization law frame and the provincial organization’s role.',
      'Understand the practice license, grades, and design/supervision/execution qualifications in outline.',
      'Read the skeleton of an engineering contract and Pub. 4311 general conditions as orientation, not legal advice.'
    ],
    introductionFa: 'مهندس عمران در خلأ قانونی کار نمی‌کند: پروانه، صلاحیت، قرارداد و مسئولیت امضا همه چارچوب قانونی دارند. این درس در حد آشنایی است و مشاورهٔ حقوقی نیست؛ برای هر پروندهٔ واقعی باید به متن قانون، آیین‌نامهٔ جاری و وکیل یا مشاور حقوقی مراجعه شود.',
    introductionEn: 'Civil engineers do not work in a legal vacuum: license, qualification, contract, and signature liability all have legal frames. This lesson is orientation only, not legal advice; real cases require the current law/regulations and a lawyer or legal adviser.',
    conceptualExplanationFa: [
      '**نظام مهندسی و کنترل ساختمان**: قانون نظام مهندسی و کنترل ساختمان (مصوب ۱۳۷۴ و اصلاحات آن) چارچوب حرفهٔ مهندسی ساختمان در ایران است: سازمان نظام مهندسی ساختمان هر استان، عضویت و پروانهٔ اشتغال، صلاحیت‌های طراحی، محاسبه، نظارت و اجرا، و نظارت بر ساخت‌وساز شهری با شهرداری و وزارت راه و شهرسازی. آیین‌نامه‌های اجرایی و دستورالعمل‌های جاری جزئیات را تعیین می‌کنند و تغییر می‌کنند؛ همیشه ویرایش جاری را از سازمان استان و منابع رسمی بخوانید.',
      '**پروانهٔ اشتغال و پایه‌ها**: فارغ‌التحصیل عمران پس از عضویت و احراز شرایط سابقه و آزمون‌های مقرر، پروانهٔ اشتغال به کار مهندسی می‌گیرد و با سابقه و ارتقای پایه (از پایهٔ سه به دو، یک و ارشد، طبق ضوابط جاری) حدود صلاحیت و ظرفیت کاری‌اش بیشتر می‌شود. امضای طراحی، نظارت یا اجرا بدون پروانه و صلاحیت مربوط، یا واگذاری امضا به دیگری، تخلف انتظامی و مسئولیت حقوقی دارد. جزئیات سابقه، آزمون و ظرفیت را فقط از ضوابط جاری سازمان استان بگیرید؛ این درس عدد و شرط قطعی اعلام نمی‌کند.',
      '**اسکلت قرارداد مهندسی**: هر قرارداد سالم دست‌کم این‌ها را روشن می‌کند: طرف‌ها و نمایندگان مجاز، موضوع و محدودهٔ کار، اسناد و نقشه‌های مبنا، مبلغ و نحوهٔ پرداخت و تعدیل، مدت و برنامه و جریمهٔ تأخیر، تضمین‌ها و سپرده‌ها، تغییر کار و کار اضافی، تحویل موقت و قطعی و دورهٔ تضمین، فسخ و حل اختلاف و مرجع آن. قراردادی که موضوع و مبلغ و مدت مبهم دارد، اختلاف آینده را از روز اول ساخته است؛ پیش از امضا، اسناد را با چک‌لیست و مشاور حقوقی بخوانید.',
      '**شرایط عمومی پیمان نشریه ۴۳۱۱ در حد آشنایی**: در پیمان‌های عمرانی ایران، شرایط عمومی پیمان (نشریه ۴۳۱۱ سازمان برنامه و بودجه) قواعد مشترک کارفرما، مشاور و پیمانکار را می‌دهد: تحویل زمین و تجهیز کارگاه، برنامه و صورت‌جلسه‌ها، صورت‌وضعیت موقت و سپردهٔ حسن انجام کار، تغییر مقادیر و کارهای جدید (از جمله چارچوب مادهٔ ۲۹ برای تغییر مقادیر)، تحویل موقت و قطعی و دورهٔ تضمین. این درس فقط نقشهٔ راه آن است؛ تفسیر ماده‌ها و ادعاها کار دفتر فنی و مشاور حقوقی پیمان است، نه حدس کارگاهی.'
    ],
    conceptualExplanationEn: [
      '**Engineering organization and building control**: the Law of the Construction Engineering Organization and Building Control (enacted 1995/1374 SH, as amended) frames building engineering practice in Iran: provincial engineering organizations, membership and practice licenses, design/calculation/supervision/execution qualifications, and urban construction control with municipalities and the ministry. Executive regulations set changing details; always read the current edition from official/provincial sources.',
      '**Practice license and grades**: after membership and meeting experience/examination requirements, civil graduates obtain an engineering practice license; grade promotion (grade 3 to 2, 1, and senior, per current rules) expands qualification scope and work capacity. Signing design/supervision/execution without the relevant license/qualification, or lending one’s signature, brings disciplinary and legal liability. Take exact experience/exam/capacity rules only from current provincial regulations; this lesson states no fixed numbers.',
      '**Engineering contract skeleton**: a sound contract clarifies at least: parties/authorized representatives, subject and scope, basis documents/drawings, price/payment/escalation, duration/schedule/delay damages, guarantees/retention, variations/extra work, provisional/final handover and defects period, termination and dispute resolution/forum. Vague subject, price, or duration builds the future dispute on day one; read documents with a checklist and legal adviser before signing.',
      '**Pub. 4311 general conditions, orientation only**: in Iranian public works, the general conditions (Publication 4311) set shared employer/consultant/contractor rules: site handover and mobilization, schedule and minutes, interim billing and retention, quantity variation and new work (including the Clause 29 frame for quantity changes), provisional/final handover, and defects period. This lesson is only a roadmap; interpreting clauses and claims belongs to the technical office and contract legal adviser, not site guessing.'
    ],
    definitions: [
      {
        termFa: 'سازمان نظام مهندسی ساختمان',
        termEn: 'Construction Engineering Organization',
        defFa: 'تشکل حرفه‌ای قانونی مهندسان ساختمان در هر استان؛ مرجع عضویت، پروانه و نظارت انتظامی حرفه.',
        defEn: 'Statutory professional body of building engineers in each province; membership, licensing, and discipline.'
      },
      {
        termFa: 'پروانهٔ اشتغال',
        termEn: 'Practice License',
        defFa: 'مجوز قانونی انجام و امضای خدمات مهندسی در صلاحیت و پایهٔ مشخص.',
        defEn: 'Legal permit to perform and sign engineering services within a stated qualification and grade.'
      },
      {
        termFa: 'شرایط عمومی پیمان (۴۳۱۱)',
        termEn: 'General Conditions (Pub. 4311)',
        defFa: 'قواعد مشترک پیمان‌های عمرانی ایران دربارهٔ تعهدات، پرداخت، تغییر و تحویل کار.',
        defEn: 'Shared rules of Iranian public-works contracts on duties, payment, variation, and handover.'
      },
      {
        termFa: 'تحویل موقت و قطعی',
        termEn: 'Provisional & Final Handover',
        defFa: 'تحویل کار پس از اتمام و رفع نقص‌های اساسی (موقت) و پس از دورهٔ تضمین و رفع نقص نهایی (قطعی).',
        defEn: 'Handover after completion/major-defect repair (provisional) and after the defects period/final repair (final).'
      }
    ],
    formulas: [
      {
        nameFa: 'درصد تغییر مقدار یک ردیف',
        nameEn: 'Item Quantity Change Percent',
        latex: '\\Delta Q\\% = \\frac{Q_{\\text{new}} - Q_{\\text{contract}}}{Q_{\\text{contract}}} \\times 100\\%',
        symbolsFa: 'چارچوب مجاز تغییر مقادیر از اسناد پیمان خوانده می‌شود (در ۴۳۱۱ مادهٔ ۲۹).',
        symbolsEn: 'Allowed variation frame comes from contract documents (Clause 29 in 4311).'
      },
      {
        nameFa: 'مبلغ ردیف پس از تغییر مقدار',
        nameEn: 'Item Amount After Variation',
        latex: 'A_{\\text{new}} = Q_{\\text{new}} \\times p',
        symbolsFa: 'با بهای واحد پیمان، مگر کار جدید که بهای آن طبق پیمان تعیین می‌شود.',
        symbolsEn: 'At contract unit rate, unless new work priced per contract rules.'
      }
    ],
    units: [
      {
        quantityFa: 'مقدار ردیف',
        quantityEn: 'Item Quantity',
        siUnit: 'واحد ردیف (m³, kg, ...)',
        noteFa: 'تغییر مقدار با همان واحد و قواعد اندازه‌گیری پیمان سنجیده می‌شود.',
        noteEn: 'Variation measured in the same unit/rules as the contract.'
      },
      {
        quantityFa: 'مبلغ',
        quantityEn: 'Amount',
        siUnit: 'ریال (Rial)',
        noteFa: 'اعداد این درس فرضی آموزشی‌اند.',
        noteEn: 'Numbers here are teaching-hypothetical.'
      },
      {
        quantityFa: 'مهلت قراردادی',
        quantityEn: 'Contract Deadline',
        siUnit: 'روز/ماه',
        noteFa: 'از تاریخ ابلاغ یا تحویل ثبت‌شده شمرده می‌شود.',
        noteEn: 'Counted from recorded delivery/handover dates.'
      }
    ],
    workedExample: {
      titleFa: 'بررسی تغییر مقدار یک ردیف پیمان (مثال آموزشی)',
      titleEn: 'Checking a Contract Item Quantity Variation (Teaching Example)',
      givenFa: 'مقدار پیمانی ردیفی $100\\;\\text{m}^3$ و مقدار اجراشدهٔ جدید $118\\;\\text{m}^3$ است و بهای واحد فرضی $850{,}000$ ریال بر مترمکعب است. درصد تغییر و مبلغ جدید ردیف چقدر است و چه سندی برای پرداخت آن لازم است؟',
      givenEn: 'Contract quantity is $100$ m³, new executed quantity $118$ m³, hypothetical unit rate $850{,}000$ Rial/m³. Percent change, new item amount, and what document payment needs?',
      steps: [
        {
          fa: 'درصد تغییر مقدار:',
          en: 'Percent quantity change:',
          latex: '\\Delta Q\\% = \\frac{118-100}{100}\\times100 = 18\\%'
        },
        {
          fa: 'مبلغ جدید ردیف با بهای فرضی:',
          en: 'New item amount at hypothetical rate:',
          latex: 'A_{\\text{new}} = 118 \\times 850{,}000 = 100{,}300{,}000\\;\\text{Rial}'
        },
        {
          fa: 'سند لازم: دستورکار/صورت‌جلسهٔ تغییر و اندازه‌گیری مستند و بررسی چارچوب مجاز پیمان (در ۴۳۱۱، مادهٔ ۲۹) پیش از ورود به صورت‌وضعیت.',
          en: 'Required: variation instruction/minutes, documented measurement, and checking the contract’s allowed frame (Clause 29 in 4311) before billing.',
          latex: '\\Delta Q = 18\\%'
        }
      ],
      answerFa: 'تغییر مقدار $18\\%$ و مبلغ ردیف با بهای فرضی $100{,}300{,}000$ ریال است؛ پرداخت آن فقط با سند تغییر و در چارچوب اسناد همان پیمان مجاز است و این مثال مشاورهٔ حقوقی نیست.',
      answerEn: 'Quantity change is $18\\%$ and the item amount at the hypothetical rate is $100{,}300{,}000$ Rial; payment requires variation documents within that contract’s frame, and this example is not legal advice.'
    },
    diagramType: 'const_takeoff_frame',
    diagramCaptionFa: 'از مقدار پیمانی تا تغییر مقدار مستند و صورت‌وضعیت؛ سند، شرط پرداخت است.',
    diagramCaptionEn: 'From contract quantity to documented variation and billing; documents condition payment.',
    commonMistakesFa: [
      'امضا بدون پروانه و صلاحیت مربوط یا واگذاری امضا به دیگری.',
      'امضای قرارداد با موضوع، مبلغ یا مدت مبهم و بدون مشاور حقوقی.',
      'اجرای کار اضافی بدون دستورکار و امید پرداخت بر اساس قول شفاهی.',
      'تفسیر ماده‌های پیمان از حافظه به‌جای متن اسناد و مشاور حقوقی.'
    ],
    commonMistakesEn: [
      'Signing without the relevant license/qualification or lending one’s signature.',
      'Signing contracts with vague subject, price, or duration and no legal adviser.',
      'Executing extra work without an instruction, hoping verbal promises pay.',
      'Interpreting contract clauses from memory instead of documents and legal advice.'
    ],
    practicalNotesFa: [
      'جزئیات پروانه، پایه و ظرفیت را فقط از ضوابط جاری سازمان نظام مهندسی استان بگیرید.',
      'پیش از امضای هر قرارداد، اسکلت آن را با چک‌لیست و مشاور حقوقی بخوانید.',
      'این درس آشنایی است؛ برای پروندهٔ واقعی به قانون جاری و وکیل مراجعه کنید.'
    ],
    practicalNotesEn: [
      'Take license/grade/capacity details only from current provincial organization rules.',
      'Read every contract skeleton with a checklist and legal adviser before signing.',
      'This lesson is orientation; real cases need current law and a lawyer.'
    ],
    exercises: [
      {
        id: 'gen_law_ex1',
        questionFa: 'مقدار ردیفی از $200$ به $170$ واحد کم شده است؛ درصد تغییر چقدر است؟',
        questionEn: 'An item quantity fell from $200$ to $170$ units; percent change?',
        solutionFa: '$\\Delta Q\\%=(170-200)/200\\times100=-15\\%$؛ کاهش ۱۵ درصدی.',
        solutionEn: '$\\Delta Q\\%=-15\\%$.',
        solutionLatex: '\\Delta Q\\%=-15\\%'
      },
      {
        id: 'gen_law_ex2',
        questionFa: 'شش جزء اسکلت قرارداد مهندسی را نام ببرید.',
        questionEn: 'Name six parts of an engineering contract skeleton.',
        solutionFa: 'طرف‌ها، موضوع و محدوده، اسناد مبنا، مبلغ و پرداخت، مدت و جریمهٔ تأخیر، تضمین‌ها، تغییر کار، تحویل و تضمین، فسخ و حل اختلاف (شش مورد کافی است).',
        solutionEn: 'Parties, subject/scope, basis documents, price/payment, duration/delay damages, guarantees, variations, handover/defects, termination/disputes (any six).'
      },
      {
        id: 'gen_law_ex3',
        questionFa: 'چرا واگذاری امضای مهندسی به دیگری تخلف است؟',
        questionEn: 'Why is lending an engineering signature a violation?',
        solutionFa: 'چون امضا یعنی مسئولیت قانونی و حرفه‌ایِ کنترل و صحت کار؛ امضاکنندهٔ صوری نه کار را کنترل کرده و نه پاسخ‌گوی واقعی آن است و ایمنی عمومی و اعتماد کارفرما آسیب می‌بیند.',
        solutionEn: 'A signature means legal/professional responsibility for checking and correctness; a nominal signer neither checked the work nor truly answers for it, harming public safety and client trust.'
      },
      {
        id: 'gen_law_ex4',
        questionFa: 'تفاوت تحویل موقت و قطعی چیست؟',
        questionEn: 'Provisional vs. final handover?',
        solutionFa: 'موقت پس از اتمام کار و رفع نقص‌های اساسی و آغاز دورهٔ تضمین است؛ قطعی پس از پایان دورهٔ تضمین و رفع نقص‌های دوره و تسویهٔ نهایی انجام می‌شود.',
        solutionEn: 'Provisional follows completion/major-defect repair and starts the defects period; final follows that period, defect repair, and final settlement.'
      }
    ],
    summaryFa: 'پروانه و صلاحیت، اسکلت قرارداد و نقشهٔ راه نشریه ۴۳۱۱ چارچوب قانونی کار مهندس است؛ جزئیات و پروندهٔ واقعی با قانون جاری و مشاور حقوقی است.',
    summaryEn: 'License/qualification, contract skeleton, and the Pub. 4311 roadmap frame engineering work legally; details and real cases belong to current law and legal advisers.',
    references: [
      'قانون نظام مهندسی و کنترل ساختمان (مصوب ۱۳۷۴) و آیین‌نامه‌های اجرایی جاری.',
      'نشریه ۴۳۱۱ سازمان برنامه و بودجه: شرایط عمومی پیمان.',
      'آیین‌نامهٔ اخلاق حرفه‌ای مهندسان (ایران).'
    ],
    academicExt: {
      lastReviewedDate: '2026-12-27',
      reviewStatus: 'published',
      version: '1.0-internship-general',
      standardDisclaimerFa: 'محتوای آموزشی با اعداد فرضی و بازحساب مستقل با پایتون؛ برای اجرا، قرارداد و ایمنی واقعی به ویرایش جاری مبحث ۱۲، نشریه ۵۵، اسناد پیمان و آیین‌نامه دانشگاه/نظام مهندسی مراجعه شود.',
      standardDisclaimerEn: 'Teaching content with hypothetical numbers independently recomputed in Python; for real execution, contracts and safety use the current Code Chapter 12, Publication 55, contract documents, and university/engineering-organization regulations.',
      tieredExercises: [
        {
          id: 'gen_law_t1',
          category: 'conceptual',
          categoryFa: 'تمرین مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا این درس مشاورهٔ حقوقی نیست و مرز آن کجاست؟',
          questionEn: 'Why is this lesson not legal advice, and where is its boundary?',
          solutionFa: 'چون قانون و آیین‌نامه تغییر می‌کنند و هر پرونده سند و واقعیت خاص خود را دارد؛ درس فقط چارچوب و سؤال‌های درست را می‌دهد و تصمیم حقوقی با متن جاری و وکیل است.',
          solutionEn: 'Law/regulations change and each case has its own documents/facts; the lesson gives only the frame and right questions, legal decisions need current texts and a lawyer.'
        },
        {
          id: 'gen_law_t2',
          category: 'numerical',
          categoryFa: 'تمرین عددی',
          categoryEn: 'Numerical',
          questionFa: 'مقدار ردیفی از $80$ به $92$ واحد رسیده است؛ درصد تغییر چقدر است؟',
          questionEn: 'Item quantity rose $80\\to92$ units; percent change?',
          solutionFa: '$\\Delta Q\\%=(92-80)/80\\times100=15\\%$.',
          solutionEn: '$\\Delta Q\\%=15\\%$.',
          solutionLatex: '\\Delta Q\\%=15\\%'
        },
        {
          id: 'gen_law_t3',
          category: 'combined',
          categoryFa: 'تمرین ترکیبی',
          categoryEn: 'Combined',
          questionFa: 'پیمانکار کار اضافی را با قول شفاهی کارفرما اجرا کرده و حالا پرداخت نمی‌شود. درس قراردادی چیست؟',
          questionEn: 'A contractor executed extra work on a verbal promise and now is not paid. Contract lesson?',
          solutionFa: 'کار اضافی باید پیش از اجرا دستورکار و صورت‌جلسه و تعیین تکلیف بهای آن را داشته باشد؛ قول شفاهی در اختلاف، سند پرداخت نیست.',
          solutionEn: 'Extra work needs an instruction, minutes, and price determination before execution; verbal promises are not payment evidence in disputes.'
        },
        {
          id: 'gen_law_t4',
          category: 'quiz',
          categoryFa: 'کوئیز پایان درس',
          categoryEn: 'End-of-lesson quiz',
          questionFa: 'مرجع عضویت و پروانهٔ اشتغال مهندسان ساختمان در هر استان چیست؟',
          questionEn: 'Who handles building engineers’ membership and practice license in each province?',
          solutionFa: 'سازمان نظام مهندسی ساختمان استان مرجع عضویت، پروانه و نظارت انتظامی حرفه است.',
          solutionEn: 'The provincial organization handles membership, licensing, and professional discipline.',
          optionsFa: ['کارفرمای پروژه', 'دانشگاه محل تحصیل', 'شهرداری', 'سازمان نظام مهندسی ساختمان استان'],
          optionsEn: ['Project employer', 'Home university', 'Municipality', 'Provincial Construction Engineering Organization'],
          correctIndex: 3
        }
      ],
      flashcards: [
        {
          id: 'gen_law_fc1',
          category: 'definition',
          frontFa: 'پروانهٔ اشتغال چیست؟',
          frontEn: 'What is a practice license?',
          backFa: 'مجوز قانونی انجام و امضای خدمات مهندسی در صلاحیت و پایهٔ مشخص.',
          backEn: 'Legal permit to perform/sign engineering services within stated qualification/grade.'
        },
        {
          id: 'gen_law_fc2',
          category: 'conceptual',
          frontFa: 'اسکلت قرارداد؟',
          frontEn: 'Contract skeleton?',
          backFa: 'طرف‌ها، موضوع، اسناد، مبلغ و پرداخت، مدت، تضمین، تغییر، تحویل، فسخ و حل اختلاف.',
          backEn: 'Parties, subject, documents, price/payment, duration, guarantees, variations, handover, termination/disputes.'
        },
        {
          id: 'gen_law_fc3',
          category: 'formula',
          frontFa: 'درصد تغییر مقدار؟',
          frontEn: 'Quantity change percent?',
          backFa: '$\\Delta Q\\%=(Q_{\\text{new}}-Q_{\\text{contract}})/Q_{\\text{contract}}\\times100\\%$.',
          backEn: '$\\Delta Q\\%=(Q_{\\text{new}}-Q_{\\text{contract}})/Q_{\\text{contract}}\\times100\\%$.'
        },
        {
          id: 'gen_law_fc4',
          category: 'conceptual',
          frontFa: 'نشریه ۴۳۱۱ چیست؟',
          frontEn: 'What is Publication 4311?',
          backFa: 'شرایط عمومی پیمان‌های عمرانی ایران؛ این درس فقط نقشهٔ راه آن است.',
          backEn: 'General conditions of Iranian public-works contracts; this lesson is only its roadmap.'
        }
      ],
      crossFacultyLinks: [
        {
          facultyId: 'fac10',
          lessonId: 'f10_contracts_4311',
          labelFa: 'شرایط عمومی نشریه ۴۳۱۱ و EPC',
          labelEn: 'Pub. 4311 General Conditions & EPC',
          relationFa: 'عمق قراردادی و ماده‌های پیمان در این درس است.',
          relationEn: 'Contract depth and clauses live there.',
          direction: 'application'
        },
        {
          facultyId: 'fac10',
          lessonId: 'f10_billing',
          labelFa: 'صورت‌وضعیت موقت و ماده ۲۹',
          labelEn: 'Interim Billing (IPC) & Clause 29',
          relationFa: 'تغییر مقادیر و پرداخت در عمل صورت‌وضعیت.',
          relationEn: 'Quantity variation and payment in billing practice.',
          direction: 'application'
        }
      ]
    }
  },
  f10_general_professional_skills: {
    subtopicId: 'f10_general_professional_skills',
    facultyId: 'fac14',
    code: 'GN-104',
    titleFa: 'دروس عمومی و حرفه‌ای ۴: مهارت‌های حرفه‌ای (گزارش‌نویسی، ارائه، کار تیمی، رزومه و مسیر شغلی)',
    titleEn: 'General & Professional 4: Professional Skills (Writing, Presenting, Teamwork, Résumé & Career Path)',
    prerequisitesFa: ['کارآموزی ۵: گزارش‌نویسی فنی و دفاع (CM-098)'],
    prerequisitesEn: ['Internship 5: technical report & defense (CM-098)'],
    learningObjectivesFa: [
      'نوشتن گزارش و ایمیل حرفه‌ای کوتاه، ساخت‌یافته و عدددار.',
      'ارائهٔ فنی زمان‌دار و کار تیمی با نقش و مسئولیت روشن (RACI).',
      'ساختن رزومهٔ عدددار و برنامهٔ مسیر شغلی از کارآموزی تا پروانه و تخصص.'
    ],
    learningObjectivesEn: [
      'Write short, structured, numeric professional reports and emails.',
      'Deliver timed technical presentations and teamwork with clear roles (RACI).',
      'Build a quantified résumé and a career path from internship to license and specialization.'
    ],
    introductionFa: 'دو فارغ‌التحصیل با نمرهٔ مشابه، در مصاحبه و کارگاه با مهارت حرفه‌ای از هم جدا می‌شوند: یکی مسئله را روشن می‌نویسد و ارائه می‌کند و دیگری در متن و حرف گم می‌شود. این درس گزارش‌نویسی، ارائه، کار تیمی و رزومه و مسیر شغلی را به تمرین‌های قابل‌سنجش تبدیل می‌کند.',
    introductionEn: 'Two graduates with similar grades separate in interviews and on site by professional skills: one writes and presents problems clearly, the other gets lost in text and talk. This lesson turns writing, presenting, teamwork, résumé, and career path into measurable practice.',
    conceptualExplanationFa: [
      '**گزارش‌نویسی و مکاتبهٔ حرفه‌ای**: متن حرفه‌ای از نتیجه شروع می‌شود، نه از مقدمهٔ طولانی: موضوع و درخواست در سطر اول، بعد واقعیت‌ها با عدد و سند، تحلیل کوتاه و اقدام بعدی با مسئول و مهلت. هر پاراگراف یک پیام، هر عدد واحد و منبع، و هر ادعا سند دارد. ایمیل کاری هم همین اسکلت را دارد: عنوان دقیق، سلام کوتاه، مسئله و درخواست روشن، پیوست نام‌برده و امضای کامل؛ ایمیلی که درخواستش پیدا نیست، پاسخ نمی‌گیرد.',
      '**ارائهٔ فنی**: ارائهٔ خوب یک داستان عدددار است: مسئله، روش، نتیجه و تصمیم خواسته‌شده. هر اسلاید یک پیام و عنوانش خودِ نتیجه است، نه فقط موضوع؛ نمودار و عکس مستند جای متن طولانی را می‌گیرد و زمان با تمرین کرنومتری کنترل می‌شود. سرعت گفتار آموزشی حدود ۱۲۰ تا ۱۴۰ کلمه در دقیقه است؛ متن ارائه را با همین حساب بنویسید تا نه عجله کنید و نه از سقف زمان بگذرید. سؤال دشوار را با صداقت و روش پیداکردن پاسخ جواب دهید، نه با حدس.',
      '**کار تیمی و نقش روشن**: بیشتر خطاهای پروژه از نقش مبهم می‌آید، نه از کم‌کاری افراد. در هر کار تیمی مشخص کنید چه کسی انجام می‌دهد، چه کسی پاسخ‌گوست، با چه کسی مشورت می‌شود و به چه کسی اطلاع داده می‌شود (ماتریس RACI). جلسهٔ کوتاه با دستور کار و صورت‌جلسهٔ اقدام‌دار، تحویل مستند بین اعضا و بازخورد محترمانه و مشخص، سه عادت تیم حرفه‌ای است؛ اختلاف فنی را با عدد و سند حل کنید، نه با صدای بلندتر.',
      '**رزومه و مسیر شغلی**: رزومهٔ مهندس جوان باید عدد و سند داشته باشد: «مترهٔ بتن و قالب یک طبقه و تهیهٔ ریز‌مترهٔ قابل‌بازبینی» از «آشنایی با متره» قوی‌تر است و «ثبت روزانه و کنترل اسلامپ و نمونه‌برداری در ۲۰ روز بتن‌ریزی» از «حضور در کارگاه». مسیر شغلی را مرحله‌ای بچینید: کارآموزی هدفمند، مهارت نرم‌افزار و زبان تخصصی، سابقهٔ دفتر فنی یا اجرا، پروانهٔ اشتغال و ارتقای پایه، و تخصص و تحصیلات تکمیلی در صورت هدف؛ هر مرحله خروجی قابل‌نشان‌دادن داشته باشد، نه فقط گذر زمان.'
    ],
    conceptualExplanationEn: [
      '**Professional writing and correspondence**: professional text starts with the conclusion, not a long preamble — subject/request first, then facts with numbers/evidence, brief analysis, and next action with owner/deadline. One message per paragraph, units/sources for numbers, evidence for claims. Work email follows the same skeleton: precise title, short greeting, clear issue/request, named attachments, full signature; an email whose request cannot be found gets no reply.',
      '**Technical presenting**: a good presentation is a numeric story — problem, method, result, decision requested. One message per slide whose title states the conclusion, charts/documented photos instead of dense text, and time controlled by stopwatch rehearsal. A teaching speaking rate is about 120–140 words per minute; draft to that arithmetic so you neither rush nor overrun. Answer hard questions honestly with a method to find out, not guesses.',
      '**Teamwork and clear roles**: most project errors come from ambiguous roles, not lazy people. For each team task define who does, who is accountable, who is consulted, and who is informed (RACI matrix). Short meetings with agenda and action minutes, documented handovers, and respectful specific feedback are the professional team’s three habits; resolve technical disagreements with numbers/evidence, not volume.',
      '**Résumé and career path**: a young engineer’s résumé needs numbers and evidence — “took off one floor’s concrete/formwork with auditable quantity sheets” beats “familiar with takeoff”, and “daily logs, slump and sampling across 20 pour days” beats “attended site”. Stage the career path: purposeful internship, software/technical-English skills, technical-office or execution experience, practice license and grade promotion, then specialization/graduate study if targeted; each stage should produce showable output, not just elapsed time.'
    ],
    definitions: [
      {
        termFa: 'ماتریس RACI',
        termEn: 'RACI Matrix',
        defFa: 'تعیین انجام‌دهنده، پاسخ‌گو، مشاور و مطلع برای هر کار تیمی.',
        defEn: 'Assigning Responsible, Accountable, Consulted, and Informed roles per team task.'
      },
      {
        termFa: 'رزومهٔ عدددار',
        termEn: 'Quantified Résumé',
        defFa: 'رزومه‌ای که هر تجربه را با مقدار، خروجی و سند نشان می‌دهد، نه صفت کلی.',
        defEn: 'A résumé showing each experience with quantity, output, and evidence, not generic adjectives.'
      },
      {
        termFa: 'ارائهٔ نتیجه‌محور',
        termEn: 'Conclusion-Led Presentation',
        defFa: 'ارائه‌ای که عنوان هر اسلاید نتیجهٔ آن است و داستان مسئله، روش، نتیجه و تصمیم را می‌گوید.',
        defEn: 'A presentation whose slide titles state conclusions, telling problem, method, result, decision.'
      }
    ],
    formulas: [
      {
        nameFa: 'زمان ارائه از روی متن',
        nameEn: 'Presentation Time from Script',
        latex: 'T = \\frac{W}{r}',
        symbolsFa: '$W$: تعداد کلمهٔ متن و $r$: سرعت گفتار آموزشی ۱۲۰ تا ۱۴۰ کلمه در دقیقه.',
        symbolsEn: '$W$ script words, $r$ teaching speaking rate 120–140 wpm.'
      },
      {
        nameFa: 'چگالی سند رزومه (شاخص آموزشی)',
        nameEn: 'Résumé Evidence Density (Teaching Index)',
        latex: 'E = \\frac{n_{\\text{quantified}}}{n_{\\text{bullets}}}',
        symbolsFa: 'نسبت بندهای عدددار به کل بندهای تجربه؛ هرچه نزدیک‌تر به ۱، قوی‌تر.',
        symbolsEn: 'Quantified bullets over total experience bullets; closer to 1 is stronger.'
      }
    ],
    units: [
      {
        quantityFa: 'سرعت گفتار',
        quantityEn: 'Speaking Rate',
        siUnit: 'کلمه/دقیقه',
        noteFa: 'قاعدهٔ آموزشی ارائه؛ با تمرین شخصی خودتان را بسنجید.',
        noteEn: 'Teaching presentation rule; measure yourself by rehearsal.'
      },
      {
        quantityFa: 'زمان ارائه',
        quantityEn: 'Presentation Time',
        siUnit: 'دقیقه',
        noteFa: 'سقف جلسه یا دفاع را از قبل قطعی کنید.',
        noteEn: 'Fix the meeting/defense cap in advance.'
      }
    ],
    workedExample: {
      titleFa: 'آماده‌سازی ارائهٔ ۹ دقیقه‌ای و رزومهٔ عدددار',
      titleEn: 'Preparing a 9-Minute Presentation and a Quantified Résumé',
      givenFa: 'الف) برای دفاع ۹ دقیقه‌ای با سرعت گفتار آموزشی ۱۳۰ کلمه در دقیقه، متن ارائه حدود چند کلمه باید باشد؟ ب) رزومه‌ای ۱۰ بند تجربه دارد و ۷ بند آن عدد و خروجی مشخص دارد؛ چگالی سند آن چقدر است و هدف بعدی چیست؟',
      givenEn: '(a) For a 9-minute defense at a teaching speaking rate of 130 wpm, about how many script words? (b) A résumé has 10 experience bullets, 7 quantified with outputs; evidence density and next goal?',
      steps: [
        {
          fa: 'تعداد کلمهٔ متن ارائه:',
          en: 'Presentation script words:',
          latex: 'W = r \\times T = 130 \\times 9 = 1170\\;\\text{words}'
        },
        {
          fa: 'چگالی سند رزومه:',
          en: 'Résumé evidence density:',
          latex: 'E = \\frac{7}{10} = 0.70'
        },
        {
          fa: 'هدف بعدی: سه بند کلی باقی‌مانده را با مقدار و خروجی و سند بازنویسی کنید تا $E$ به ۱ نزدیک شود.',
          en: 'Next goal: rewrite the three generic bullets with quantity/output/evidence so $E$ approaches 1.',
          latex: 'E \\to 1'
        }
      ],
      answerFa: 'متن دفاع حدود ۱۱۷۰ کلمه و چگالی سند رزومه $0.70$ است؛ هر دو عدد ابزار برنامه‌ریزی‌اند و کیفیت واقعی با تمرین و سند سنجیده می‌شود.',
      answerEn: 'The defense script is about 1,170 words and résumé evidence density is $0.70$; both are planning tools, real quality is judged by rehearsal and evidence.'
    },
    diagramType: 'const_cpm_network',
    diagramCaptionFa: 'مسیر شغلی مرحله‌ای: کارآموزی، مهارت، سابقه، پروانه و تخصص با خروجی هر مرحله.',
    diagramCaptionEn: 'Staged career path: internship, skills, experience, license, specialization, each with output.',
    commonMistakesFa: [
      'گزارش و ایمیل بدون درخواست روشن، عدد و مسئول اقدام.',
      'اسلاید پرمتن و ارائه بدون تمرین زمان‌دار.',
      'کار تیمی با نقش مبهم و جلسهٔ بدون صورت‌جلسهٔ اقدام‌دار.',
      'رزومهٔ پر از صفت کلی و بدون مقدار، خروجی و سند.'
    ],
    commonMistakesEn: [
      'Reports/emails with no clear request, numbers, or action owner.',
      'Dense slides and presenting without timed rehearsal.',
      'Teamwork with ambiguous roles and meetings without action minutes.',
      'Résumés full of generic adjectives without quantity, output, or evidence.'
    ],
    practicalNotesFa: [
      'متن حرفه‌ای را از نتیجه و درخواست شروع کنید و هر عدد را با واحد و منبع بنویسید.',
      'ارائه را با کرنومتر و سؤال احتمالی تمرین کنید، نه فقط با خواندن اسلاید.',
      'هر تجربهٔ کارآموزی را همان هفته به یک بند عدددار رزومه تبدیل کنید.'
    ],
    practicalNotesEn: [
      'Start professional text with conclusion/request and give every number unit/source.',
      'Rehearse presentations timed with likely questions, not by reading slides.',
      'Turn each internship experience into a quantified résumé bullet the same week.'
    ],
    exercises: [
      {
        id: 'gen_pro_ex1',
        questionFa: 'متن ارائه‌ای ۱۵۶۰ کلمه دارد و سرعت گفتار ۱۳۰ کلمه در دقیقه است؛ زمان ارائه چقدر است؟',
        questionEn: 'A script has 1,560 words at 130 wpm; presentation time?',
        solutionFa: '$T=1560/130=12$ دقیقه.',
        solutionEn: '$T=12$ minutes.',
        solutionLatex: 'T=12\\;\\text{min}'
      },
      {
        id: 'gen_pro_ex2',
        questionFa: 'بند کلی «آشنایی با متره» را به بند عدددار رزومه تبدیل کنید.',
        questionEn: 'Turn the generic bullet “familiar with takeoff” into a quantified résumé bullet.',
        solutionFa: 'نمونه: «ریز‌مترهٔ بتن، قالب و میلگرد یک طبقهٔ ۴۰۰ مترمربعی با کسر بازشوها و بازبینی سرپرست دفتر فنی». مقدار، خروجی و سند دارد.',
        solutionEn: 'Example: “Quantity takeoff of concrete, formwork, and rebar for one 400 m² floor, openings deducted, reviewed by the technical-office supervisor” — quantity, output, evidence.'
      },
      {
        id: 'gen_pro_ex3',
        questionFa: 'برای تهیهٔ صورت‌وضعیت ماهانه، نقش‌های RACI را مثال بزنید.',
        questionEn: 'Give RACI roles for preparing a monthly payment statement.',
        solutionFa: 'انجام‌دهنده: کارشناس دفتر فنی؛ پاسخ‌گو: مدیر پروژه/سرپرست دفتر فنی؛ مشاور: دستگاه نظارت برای مقادیر اجراشده؛ مطلع: امور مالی و کارفرما.',
        solutionEn: 'Responsible: technical-office engineer; Accountable: project/technical-office manager; Consulted: supervision on executed quantities; Informed: finance and employer.'
      },
      {
        id: 'gen_pro_ex4',
        questionFa: 'عنوان اسلاید «آزمایش‌های بتن» را نتیجه‌محور بازنویسی کنید.',
        questionEn: 'Rewrite the slide title “Concrete tests” to be conclusion-led.',
        solutionFa: 'نمونه: «میانگین مقاومت ۲۸ روزه ۳۰ مگاپاسکال و بالاتر از حد مشخصات است». عنوان، نتیجه و عدد را می‌گوید.',
        solutionEn: 'Example: “Mean 28-day strength is 30 MPa, above the spec limit” — title states result and number.'
      }
    ],
    summaryFa: 'نوشتن نتیجه‌محور، ارائهٔ زمان‌دار، نقش روشن تیمی و رزومهٔ عدددار، مهارت‌های حرفه‌ای قابل‌تمرین و قابل‌سنجش‌اند.',
    summaryEn: 'Conclusion-led writing, timed presenting, clear team roles, and a quantified résumé are trainable, measurable professional skills.',
    references: [
      'NSPE Code of Ethics for Engineers (رفتار حرفه‌ای و ارتباطات).',
      'آیین‌نامهٔ اخلاق حرفه‌ای مهندسان (ایران).',
      'PMBOK Guide, Project Management Institute (ارتباطات و ذی‌نفعان پروژه).'
    ],
    academicExt: {
      lastReviewedDate: '2026-12-27',
      reviewStatus: 'published',
      version: '1.0-internship-general',
      standardDisclaimerFa: 'محتوای آموزشی با اعداد فرضی و بازحساب مستقل با پایتون؛ برای اجرا، قرارداد و ایمنی واقعی به ویرایش جاری مبحث ۱۲، نشریه ۵۵، اسناد پیمان و آیین‌نامه دانشگاه/نظام مهندسی مراجعه شود.',
      standardDisclaimerEn: 'Teaching content with hypothetical numbers independently recomputed in Python; for real execution, contracts and safety use the current Code Chapter 12, Publication 55, contract documents, and university/engineering-organization regulations.',
      tieredExercises: [
        {
          id: 'gen_pro_t1',
          category: 'conceptual',
          categoryFa: 'تمرین مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا متن حرفه‌ای از نتیجه و درخواست شروع می‌شود؟',
          questionEn: 'Why does professional text start with conclusion and request?',
          solutionFa: 'چون خوانندهٔ پرمشغله اول باید بداند چه تصمیمی از او خواسته شده؛ جزئیات و سند بعد از آن معنا پیدا می‌کند و پاسخ سریع‌تر و دقیق‌تر می‌شود.',
          solutionEn: 'Busy readers must first know what decision is asked of them; details/evidence then make sense and replies get faster and sharper.'
        },
        {
          id: 'gen_pro_t2',
          category: 'numerical',
          categoryFa: 'تمرین عددی',
          categoryEn: 'Numerical',
          questionFa: 'رزومه‌ای ۱۲ بند دارد و ۹ بند عدددار است؛ چگالی سند چقدر است؟',
          questionEn: 'A résumé has 12 bullets, 9 quantified; evidence density?',
          solutionFa: '$E=9/12=0.75$.',
          solutionEn: '$E=0.75$.',
          solutionLatex: 'E=0.75'
        },
        {
          id: 'gen_pro_t3',
          category: 'combined',
          categoryFa: 'تمرین ترکیبی',
          categoryEn: 'Combined',
          questionFa: 'در جلسهٔ تیمی هرکس فکر می‌کند دیگری صورت‌جلسه را می‌فرستد و کار عقب می‌افتد. اصلاح حرفه‌ای چیست؟',
          questionEn: 'In a team meeting everyone thinks someone else sends the minutes and work slips. Professional fix?',
          solutionFa: 'نقش‌ها را با RACI روشن کنید: یک انجام‌دهنده و یک پاسخ‌گو برای صورت‌جلسه، مهلت ارسال و فهرست اقدام با مسئول و تاریخ در همان جلسه قطعی شود.',
          solutionEn: 'Clarify roles with RACI: one responsible and one accountable for minutes, a send deadline, and an action list with owners/dates fixed in the meeting.'
        },
        {
          id: 'gen_pro_t4',
          category: 'quiz',
          categoryFa: 'کوئیز پایان درس',
          categoryEn: 'End-of-lesson quiz',
          questionFa: 'کدام بند رزومه قوی‌تر است؟',
          questionEn: 'Which résumé bullet is stronger?',
          solutionFa: 'بند عدددار مقدار، خروجی و سند دارد و قابل‌راستی‌آزمایی است.',
          solutionEn: 'The quantified bullet has quantity, output, and verifiable evidence.',
          optionsFa: [
            'ثبت روزانه و کنترل اسلامپ در ۲۰ روز بتن‌ریزی با برگهٔ آزمایش مستند',
            'علاقه‌مند به مهندسی عمران',
            'توانایی کار تیمی',
            'آشنایی با کارگاه'
          ],
          optionsEn: [
            'Daily logs and slump control across 20 pour days with documented test sheets',
            'Interested in civil engineering',
            'Teamwork ability',
            'Familiar with site work'
          ],
          correctIndex: 0
        }
      ],
      flashcards: [
        {
          id: 'gen_pro_fc1',
          category: 'conceptual',
          frontFa: 'اسکلت متن حرفه‌ای؟',
          frontEn: 'Professional text skeleton?',
          backFa: 'نتیجه و درخواست، واقعیت عدددار و سند، تحلیل کوتاه، اقدام با مسئول و مهلت.',
          backEn: 'Conclusion/request, numeric facts/evidence, brief analysis, action with owner/deadline.'
        },
        {
          id: 'gen_pro_fc2',
          category: 'formula',
          frontFa: 'زمان ارائه از روی متن؟',
          frontEn: 'Presentation time from script?',
          backFa: '$T=W/r$ با سرعت آموزشی ۱۲۰ تا ۱۴۰ کلمه در دقیقه.',
          backEn: '$T=W/r$ at a teaching 120–140 wpm.'
        },
        {
          id: 'gen_pro_fc3',
          category: 'definition',
          frontFa: 'RACI چیست؟',
          frontEn: 'What is RACI?',
          backFa: 'انجام‌دهنده، پاسخ‌گو، مشاور و مطلع هر کار تیمی.',
          backEn: 'Responsible, Accountable, Consulted, Informed per team task.'
        },
        {
          id: 'gen_pro_fc4',
          category: 'conceptual',
          frontFa: 'رزومهٔ قوی چه دارد؟',
          frontEn: 'What makes a résumé strong?',
          backFa: 'مقدار، خروجی و سند در هر بند، نه صفت کلی.',
          backEn: 'Quantity, output, and evidence in every bullet, not generic adjectives.'
        }
      ],
      crossFacultyLinks: [
        {
          facultyId: 'fac10',
          lessonId: 'f10_internship',
          labelFa: 'کارآموزی و کارگاه',
          labelEn: 'Internship & Site Training',
          relationFa: 'تجربهٔ کارآموزی مادهٔ خام رزومه و مسیر شغلی است.',
          relationEn: 'Internship experience is résumé/career raw material.',
          direction: 'application'
        },
        {
          facultyId: 'fac13',
          lessonId: 'eng_esp_transport_cem',
          labelFa: 'مسیر آمادگی ارشد عمران (کد ۱۲۶۴)',
          labelEn: 'Civil M.Sc. Prep Track (Code 1264)',
          relationFa: 'ارائه و نگارش علمی در مسیر تحصیلات تکمیلی.',
          relationEn: 'Scientific presenting/writing on the graduate path.',
          direction: 'application'
        }
      ]
    }
  },
  f10_general_technical_english: {
    subtopicId: 'f10_general_technical_english',
    facultyId: 'fac14',
    code: 'GN-105',
    titleFa: 'دروس عمومی و حرفه‌ای ۵: زبان تخصصی عمران و مطالعهٔ منابع انگلیسی',
    titleEn: 'General & Professional 5: Civil Engineering Technical English & Reading English Sources',
    prerequisitesFa: ['زبان انگلیسی عمومی در حد خواندن متن ساده', 'دروس عمومی و حرفه‌ای ۴: مهارت‌های حرفه‌ای (GN-104)'],
    prerequisitesEn: ['General English at simple-text reading level', 'General & Professional 4: professional skills (GN-104)'],
    learningObjectivesFa: [
      'خواندن متن تخصصی عمران با راهبرد اسکن، واژهٔ کلیدی و حدس از بافت، نه ترجمهٔ کلمه‌به‌کلمه.',
      'تشخیص زبان مشخصات فنی: shall و should و must و ساختار مجهول و عدد و واحد.',
      'ساختن برنامهٔ مطالعهٔ منبع انگلیسی و دفتر واژهٔ تخصصی قابل‌مرور.'
    ],
    learningObjectivesEn: [
      'Read civil technical texts by scanning, keywords, and context guessing, not word-by-word translation.',
      'Recognize specification language: shall/should/must, passive voice, numbers, and units.',
      'Build an English-source study plan and a reviewable technical glossary.'
    ],
    introductionFa: 'آیین‌نامه، مقاله و نرم‌افزار روز دنیا اول به انگلیسی منتشر می‌شود؛ مهندسی که منبع انگلیسی می‌خواند، چند سال جلوتر از ترجمه حرکت می‌کند. این درس زبان تخصصی عمران را به راهبرد خواندن، واژه‌سازی و برنامهٔ مطالعه تبدیل می‌کند و مسیر کامل آن در دانشکدهٔ زبان (fac13) ادامه دارد.',
    introductionEn: 'Codes, papers, and software publish first in English; engineers who read English sources move years ahead of translation. This lesson turns civil technical English into reading strategy, vocabulary building, and a study plan, with the full path continuing in the language faculty (fac13).',
    conceptualExplanationFa: [
      '**راهبرد خواندن متن تخصصی**: متن را کلمه‌به‌کلمه ترجمه نکنید؛ اول عنوان، چکیده، شکل‌ها و نتیجه‌گیری را اسکن کنید تا اسکلت متن معلوم شود، بعد پاراگراف‌ها را برای عدد، واحد، تعریف و نتیجه بخوانید و فقط واژه‌ای را در فرهنگ ببینید که معنای جمله به آن گره خورده است. پیشوند و پسوند واژه‌سازی می‌سازد: re- یعنی دوباره (reinforcement)، sub- یعنی زیر (subgrade)، -tion اسم‌سازی (compaction) و -able یعنی قابل (workable). هر متن را با سه خروجی ببندید: خلاصهٔ سه‌خطی، پنج واژهٔ تازه با مثال و یک عدد یا قاعدهٔ قابل‌استفاده.',
      '**زبان مشخصات فنی**: در مشخصات و آیین‌نامه، shall و must الزام‌اند، should توصیه و may اجازه؛ اشتباه‌گرفتن آن‌ها در اجرا و قرارداد هزینه دارد. ساختار مجهول فراوان است (The concrete shall be cured for seven days) و فاعل آن مجری کار است، نه بتن. عدد و واحد را جدا و دقیق بخوانید: 30 MPa، 150 mm و 95% compaction هرکدام تعهد فنی‌اند و در گزارش فارسی باید با همان واحد و دقت برگردند. نام آزمایش و استاندارد را به‌صورت اصلی نگه دارید (slump test, ASTM C143) تا قابل‌جست‌وجو بماند.',
      '**دفتر واژهٔ تخصصی**: واژه را تنها حفظ نکنید؛ با هم‌آیی و جملهٔ مثال یاد بگیرید: place concrete (بتن‌ریختن)، cure concrete (عمل‌آوری)، deduct openings (کسر بازشوها)، submit a statement (ارائهٔ صورت‌وضعیت). دفتر واژه را موضوعی بچینید (بتن، خاک، متره، قرارداد) و با مرور فاصله‌دار برگردید؛ واژه‌ای که در جملهٔ خودتان به کار نرود، در متن بعدی هم شناخته نمی‌شود. دانشکدهٔ زبان این سایت (fac13) مسیر CEFR و انگلیسی تخصصی و آمادگی ارشد را کامل ادامه می‌دهد.',
      '**برنامهٔ مطالعهٔ منبع**: منبع انگلیسی را با برنامهٔ هفتگی ثابت بخوانید، نه با انگیزهٔ مقطعی: جلسه‌های کوتاه روزانه، صفحهٔ مشخص در هفته و خروجی مکتوب هر جلسه. سرعت خواندن تخصصی با تمرین بالا می‌رود و عدد برنامه باید واقع‌بینانه و قابل‌اندازه‌گیری باشد؛ اگر هفته‌ای ۲۵ صفحه می‌خوانید، مرجع ۳۰۰ صفحه‌ای در ۱۲ هفته تمام می‌شود و همین حساب ساده، کتاب قطور را به مسیر روزانه تبدیل می‌کند.'
    ],
    conceptualExplanationEn: [
      '**Technical reading strategy**: do not translate word by word; scan title, abstract, figures, and conclusions for the skeleton, then read paragraphs for numbers, units, definitions, and results, looking up only words the sentence meaning hangs on. Affixes build vocabulary: re- again (reinforcement), sub- under (subgrade), -tion noun-making (compaction), -able capable (workable). Close every text with three outputs: a three-line summary, five new words with examples, and one usable number/rule.',
      '**Specification language**: in specs/codes shall and must are requirements, should is recommendation, may is permission; confusing them costs money in execution and contracts. Passive voice is frequent (The concrete shall be cured for seven days) and its actor is the builder, not the concrete. Read numbers/units separately and exactly — 30 MPa, 150 mm, 95% compaction are technical commitments returning to Persian reports with the same unit/precision. Keep test/standard names in original form (slump test, ASTM C143) so they stay searchable.',
      '**Technical glossary**: never memorize words alone; learn collocations and example sentences — place concrete, cure concrete, deduct openings, submit a statement. Organize the glossary by topic (concrete, soil, takeoff, contracts) and revisit with spaced review; a word never used in your own sentence will not be recognized in the next text. This site’s language faculty (fac13) continues the full CEFR, technical-English, and M.Sc. path.',
      '**Source study plan**: read English sources on a fixed weekly plan, not bursts of motivation: short daily sessions, a set pages-per-week target, and written output per session. Technical reading speed grows with practice and plan numbers must be realistic/measurable; at 25 pages a week a 300-page reference finishes in 12 weeks, and that simple arithmetic turns a thick book into a daily path.'
    ],
    definitions: [
      {
        termFa: 'زبان تخصصی (ESP)',
        termEn: 'English for Specific Purposes',
        defFa: 'انگلیسیِ حوزهٔ کاری مشخص، اینجا عمران: واژه، ساختار و متن‌های همان حرفه.',
        defEn: 'English of a specific field, here civil engineering: its vocabulary, structures, and texts.'
      },
      {
        termFa: 'هم‌آیی واژگانی',
        termEn: 'Collocation',
        defFa: 'ترکیب طبیعی واژه‌ها در حرفه، مانند place concrete و deduct openings.',
        defEn: 'Natural word partnerships in the profession, e.g. place concrete, deduct openings.'
      },
      {
        termFa: 'shall در مشخصات',
        termEn: 'Shall in Specifications',
        defFa: 'فعل الزام در مشخصات و آیین‌نامه؛ در برابر should (توصیه) و may (اجازه).',
        defEn: 'Requirement verb in specs/codes, vs. should (recommendation) and may (permission).'
      },
      {
        termFa: 'مرور فاصله‌دار',
        termEn: 'Spaced Review',
        defFa: 'بازگشت برنامه‌ریزی‌شده به واژه و مطلب در فاصله‌های رو به افزایش برای ماندگاری.',
        defEn: 'Planned revisiting of words/material at growing intervals for retention.'
      }
    ],
    formulas: [
      {
        nameFa: 'صفحهٔ مطالعهٔ هفتگی',
        nameEn: 'Weekly Reading Pages',
        latex: 'P_{\\text{week}} = H_{\\text{week}} \\times r_{\\text{page}}',
        symbolsFa: '$H$: ساعت مطالعهٔ هفتگی و $r$: سرعت خواندن تخصصی برحسب صفحه در ساعت.',
        symbolsEn: '$H$ weekly study hours, $r$ technical reading speed in pages/hour.'
      },
      {
        nameFa: 'هفته‌های اتمام مرجع',
        nameEn: 'Weeks to Finish a Reference',
        latex: 'N_{\\text{week}} = \\frac{P_{\\text{total}}}{P_{\\text{week}}}',
        symbolsFa: 'با خروجی مکتوب هر جلسه، نه فقط ورق‌زدن.',
        symbolsEn: 'With written output per session, not mere page-turning.'
      },
      {
        nameFa: 'واژهٔ انباشته',
        nameEn: 'Accumulated Vocabulary',
        latex: 'W = w_{\\text{day}} \\times d_{\\text{week}} \\times N_{\\text{week}}',
        symbolsFa: 'واژه با هم‌آیی و مثال شمرده می‌شود، نه فهرست خشک.',
        symbolsEn: 'Words counted with collocation/example, not dry lists.'
      }
    ],
    units: [
      {
        quantityFa: 'سرعت خواندن',
        quantityEn: 'Reading Speed',
        siUnit: 'صفحه/ساعت',
        noteFa: 'با سطح متن و زبان تغییر می‌کند؛ سرعت خودتان را اندازه بگیرید.',
        noteEn: 'Varies with text/language level; measure your own.'
      },
      {
        quantityFa: 'واژهٔ تازه',
        quantityEn: 'New Vocabulary',
        siUnit: 'واژه/روز',
        noteFa: 'کم و پیوسته با مثال، از زیاد و مقطعی ماندگارتر است.',
        noteEn: 'Few and steady with examples beats many in bursts.'
      }
    ],
    workedExample: {
      titleFa: 'برنامهٔ ۱۲ هفته‌ای خواندن مرجع انگلیسی بتن',
      titleEn: 'A 12-Week Plan to Read an English Concrete Reference',
      givenFa: 'دانشجویی هفته‌ای ۵ جلسهٔ ۳۰ دقیقه‌ای می‌خواند و سرعت خواندن تخصصی او ۱۰ صفحه در ساعت است. مرجع او ۳۰۰ صفحه دارد و در هر جلسه ۱۵ واژه با هم‌آیی و مثال ثبت می‌کند. صفحهٔ هفتگی، هفته‌های اتمام و واژهٔ انباشته چقدر است؟',
      givenEn: 'A student reads five 30-minute sessions weekly at 10 technical pages/hour. The reference has 300 pages and each session logs 15 words with collocation/example. Weekly pages, weeks to finish, accumulated vocabulary?',
      steps: [
        {
          fa: 'ساعت و صفحهٔ مطالعهٔ هفتگی:',
          en: 'Weekly study hours and pages:',
          latex: 'H=5\\times0.5=2.5\\;\\text{h/week},\\quad P_{\\text{week}}=2.5\\times10=25\\;\\text{pages/week}'
        },
        {
          fa: 'هفته‌های اتمام مرجع ۳۰۰ صفحه‌ای:',
          en: 'Weeks to finish 300 pages:',
          latex: 'N=\\frac{300}{25}=12\\;\\text{weeks}'
        },
        {
          fa: 'واژهٔ انباشته در ۱۲ هفته:',
          en: 'Accumulated vocabulary in 12 weeks:',
          latex: 'W=15\\times5\\times12=900\\;\\text{words}'
        }
      ],
      answerFa: 'با هفته‌ای ۲٫۵ ساعت مطالعه، مرجع ۳۰۰ صفحه‌ای در ۱۲ هفته تمام و ۹۰۰ واژهٔ تخصصی با مثال ثبت می‌شود؛ شرط آن خروجی مکتوب هر جلسه و مرور فاصله‌دار است.',
      answerEn: 'At 2.5 study hours weekly, the 300-page reference finishes in 12 weeks with 900 example-logged technical words; written session output and spaced review are the conditions.'
    },
    diagramType: 'math_j_algorithm_tools',
    diagramCaptionFa: 'ابزار مطالعهٔ منبع انگلیسی: اسکن، واژهٔ موضوعی و خروجی مکتوب هر جلسه.',
    diagramCaptionEn: 'English-source study tools: scanning, topical vocabulary, and written output per session.',
    commonMistakesFa: [
      'ترجمهٔ کلمه‌به‌کلمه و گم‌کردن اسکلت و نتیجهٔ متن.',
      'یکی‌گرفتن shall و should و may در مشخصات فنی.',
      'حفظ واژهٔ تنها بدون هم‌آیی، مثال و مرور فاصله‌دار.',
      'برنامهٔ مطالعهٔ مقطعی و بدون خروجی مکتوب هر جلسه.'
    ],
    commonMistakesEn: [
      'Word-by-word translation losing the text skeleton and results.',
      'Confusing shall, should, and may in specifications.',
      'Memorizing lone words without collocation, example, or spaced review.',
      'Burst study plans with no written session output.'
    ],
    practicalNotesFa: [
      'هر متن را با خلاصهٔ سه‌خطی، پنج واژهٔ مثالی و یک عدد/قاعده ببندید.',
      'عدد و واحد و نام استاندارد را در گزارش فارسی با همان دقت و صورت اصلی نگه دارید.',
      'مسیر کامل زبان را در دانشکدهٔ زبان (fac13) و آمادگی ارشد ادامه دهید.'
    ],
    practicalNotesEn: [
      'Close every text with a three-line summary, five example words, and one number/rule.',
      'Keep numbers, units, and standard names exact and original in Persian reports.',
      'Continue the full language path in the language faculty (fac13) and M.Sc. prep.'
    ],
    exercises: [
      {
        id: 'gen_eng_ex1',
        questionFa: 'جملهٔ «The contractor shall cure the concrete for seven days» الزام است یا توصیه؟ چرا؟',
        questionEn: 'Is “The contractor shall cure the concrete for seven days” a requirement or recommendation? Why?',
        solutionFa: 'الزام است؛ shall در مشخصات فعل تعهد قراردادی است و عمل‌آوری هفت‌روزه وظیفهٔ پیمانکار است.',
        solutionEn: 'A requirement; shall is the contractual obligation verb in specs and seven-day curing is the contractor’s duty.'
      },
      {
        id: 'gen_eng_ex2',
        questionFa: 'با مطالعهٔ هفته‌ای ۴ ساعت و سرعت ۸ صفحه در ساعت، مرجع ۲۵۶ صفحه‌ای در چند هفته تمام می‌شود؟',
        questionEn: 'At 4 study hours/week and 8 pages/hour, how many weeks for a 256-page reference?',
        solutionFa: 'صفحهٔ هفتگی $32$ و $N=256/32=8$ هفته.',
        solutionEn: '32 pages/week; $N=8$ weeks.',
        solutionLatex: 'N=8\\;\\text{weeks}'
      },
      {
        id: 'gen_eng_ex3',
        questionFa: 'برای هر واژه یک هم‌آیی حرفه‌ای بنویسید: concrete، openings، statement.',
        questionEn: 'Give a professional collocation for each: concrete, openings, statement.',
        solutionFa: 'نمونه: place/cure concrete، deduct openings، submit/approve a statement.',
        solutionEn: 'Example: place/cure concrete, deduct openings, submit/approve a statement.'
      },
      {
        id: 'gen_eng_ex4',
        questionFa: 'پیشوند و پسوند این واژه‌ها را جدا کنید: reinforcement، subgrade، workable.',
        questionEn: 'Split affixes: reinforcement, subgrade, workable.',
        solutionFa: 're- + force + -ment (دوباره نیرو دادن/مسلح‌کردن)، sub- + grade (زیر تراز/بستر)، work + -able (قابل‌کار/کارپذیر).',
        solutionEn: 're- + force + -ment, sub- + grade, work + -able.'
      }
    ],
    summaryFa: 'اسکن و خروجی مکتوب، زبان الزام مشخصات، واژه با هم‌آیی و برنامهٔ هفتگی ثابت، خواندن منبع انگلیسی را به عادت حرفه‌ای تبدیل می‌کند.',
    summaryEn: 'Scanning with written output, specification obligation language, collocation vocabulary, and a fixed weekly plan turn English-source reading into a professional habit.',
    references: [
      'ASTM C143/C31/C39 (متن استاندارد آزمایش بتن؛ نمونهٔ زبان مشخصات).',
      'NSPE Code of Ethics for Engineers (متن حرفه‌ای انگلیسی).',
      'دانشکدهٔ زبان دانشگاه عمران (fac13): مسیر CEFR، انگلیسی تخصصی و آمادگی ارشد کد ۱۲۶۴.'
    ],
    academicExt: {
      lastReviewedDate: '2026-12-27',
      reviewStatus: 'published',
      version: '1.0-internship-general',
      standardDisclaimerFa: 'محتوای آموزشی با اعداد فرضی و بازحساب مستقل با پایتون؛ برای اجرا، قرارداد و ایمنی واقعی به ویرایش جاری مبحث ۱۲، نشریه ۵۵، اسناد پیمان و آیین‌نامه دانشگاه/نظام مهندسی مراجعه شود.',
      standardDisclaimerEn: 'Teaching content with hypothetical numbers independently recomputed in Python; for real execution, contracts and safety use the current Code Chapter 12, Publication 55, contract documents, and university/engineering-organization regulations.',
      tieredExercises: [
        {
          id: 'gen_eng_t1',
          category: 'conceptual',
          categoryFa: 'تمرین مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا ترجمهٔ کلمه‌به‌کلمه راهبرد خواندن تخصصی نیست؟',
          questionEn: 'Why is word-by-word translation not a technical reading strategy?',
          solutionFa: 'چون اسکلت، عدد و نتیجهٔ متن در میان واژه‌ها گم می‌شود و سرعت خواندن آن‌قدر کم می‌شود که منبع قطور هرگز تمام نمی‌شود؛ اسکن و خروجی مکتوب هدف حرفه‌ای را می‌گیرد.',
          solutionEn: 'Skeleton, numbers, and results drown in words and speed collapses so thick sources never finish; scanning with written output captures the professional goal.'
        },
        {
          id: 'gen_eng_t2',
          category: 'numerical',
          categoryFa: 'تمرین عددی',
          categoryEn: 'Numerical',
          questionFa: 'با ۱۰ واژه در روز، ۶ روز در هفته و ۱۰ هفته، چند واژه ثبت می‌شود؟',
          questionEn: 'At 10 words/day, 6 days/week, 10 weeks, how many words logged?',
          solutionFa: '$W=10\\times6\\times10=600$ واژه با مثال.',
          solutionEn: '$W=600$ words with examples.',
          solutionLatex: 'W=600'
        },
        {
          id: 'gen_eng_t3',
          category: 'combined',
          categoryFa: 'تمرین ترکیبی',
          categoryEn: 'Combined',
          questionFa: 'در مشخصات نوشته شده «The slump should not exceed 100 mm» و پیمانکار اسلامپ ۱۱۰ می‌آورد. خواندن دقیق جمله چه سؤالی می‌سازد؟',
          questionEn: 'Specs say “The slump should not exceed 100 mm” and the contractor brings 110 mm slump. What question does precise reading raise?',
          solutionFa: 'should توصیه است نه الزام shall؛ باید حد قبول الزامی و مرجع آن در مشخصات و طرح اختلاط پیدا شود و تصمیم قبول/رد بر همان مبنا و مستند گرفته شود، نه بر یک فعل تنها.',
          solutionEn: 'Should is recommendation, not shall-requirement; find the binding acceptance limit/reference in specs/mix design and decide accept/reject documented on that basis, not one verb alone.'
        },
        {
          id: 'gen_eng_t4',
          category: 'quiz',
          categoryFa: 'کوئیز پایان درس',
          categoryEn: 'End-of-lesson quiz',
          questionFa: 'در مشخصات فنی، کدام فعل الزام قراردادی است؟',
          questionEn: 'In specifications, which verb is the contractual requirement?',
          solutionFa: 'shall (و must) الزام، should توصیه و may اجازه است.',
          solutionEn: 'Shall (and must) require, should recommends, may permits.',
          optionsFa: ['may', 'should', 'shall', 'can'],
          optionsEn: ['may', 'should', 'shall', 'can'],
          correctIndex: 2
        }
      ],
      flashcards: [
        {
          id: 'gen_eng_fc1',
          category: 'definition',
          frontFa: 'shall / should / may؟',
          frontEn: 'Shall / should / may?',
          backFa: 'الزام / توصیه / اجازه در مشخصات فنی.',
          backEn: 'Requirement / recommendation / permission in specifications.'
        },
        {
          id: 'gen_eng_fc2',
          category: 'conceptual',
          frontFa: 'سه خروجی هر متن تخصصی؟',
          frontEn: 'Three outputs per technical text?',
          backFa: 'خلاصهٔ سه‌خطی، پنج واژهٔ مثالی، یک عدد یا قاعدهٔ قابل‌استفاده.',
          backEn: 'Three-line summary, five example words, one usable number/rule.'
        },
        {
          id: 'gen_eng_fc3',
          category: 'formula',
          frontFa: 'هفته‌های اتمام مرجع؟',
          frontEn: 'Weeks to finish a reference?',
          backFa: '$N=P_{\\text{total}}/P_{\\text{week}}$ با مطالعهٔ هفتگی ثابت.',
          backEn: '$N=P_{\\text{total}}/P_{\\text{week}}$ on a fixed weekly plan.'
        },
        {
          id: 'gen_eng_fc4',
          category: 'conceptual',
          frontFa: 'واژه را چطور یاد بگیریم؟',
          frontEn: 'How to learn vocabulary?',
          backFa: 'با هم‌آیی و جملهٔ مثال و مرور فاصله‌دار، نه فهرست خشک تنها.',
          backEn: 'With collocation, example sentence, and spaced review, not dry lists alone.'
        }
      ],
      crossFacultyLinks: [
        {
          facultyId: 'fac13',
          lessonId: 'eng_esp_transport_cem',
          labelFa: 'مسیر آمادگی ارشد عمران (کد ۱۲۶۴)',
          labelEn: 'Civil M.Sc. Prep Track (Code 1264)',
          relationFa: 'زبان عمومی و تخصصی ارشد و مسیر کامل دانشکدهٔ زبان.',
          relationEn: 'M.Sc. general/technical English and the full language-faculty path.',
          direction: 'application'
        },
        {
          facultyId: 'fac10',
          lessonId: 'f10_qc',
          labelFa: 'کیفیت، ITP و کنترل آماری بتن',
          labelEn: 'Quality, ITP & Statistical Concrete QC',
          relationFa: 'خواندن استاندارد و مشخصات کیفیت به زبان اصلی.',
          relationEn: 'Reading quality standards/specs in the original language.',
          direction: 'application'
        }
      ]
    }
  },
};
