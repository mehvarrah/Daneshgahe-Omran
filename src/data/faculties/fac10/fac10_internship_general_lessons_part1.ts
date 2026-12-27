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
export const FAC10_INTERNSHIP_GENERAL_LESSONS_PART1: Record<string, StandardUniversityLesson> = {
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
  }
};
