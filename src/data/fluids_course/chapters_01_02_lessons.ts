import type { StandardUniversityLesson } from '../university_lessons_types';

/**
 * Phase 5 Reference-Grade Chapters 1 & 2 of Civil Engineering Fluid Mechanics (CE-801).
 * Strictly complies with the 7-part pedagogical contract (FLUID_SEVEN_PART_TEMPLATE),
 * primary SI metric units, explicit "داده آموزشی فرضی" labeling on synthetic datasets,
 * and strict KaTeX / Faculty 8 academic verification rules.
 */
export const FLUIDS_CH01_02_LESSONS: Record<string, StandardUniversityLesson> = {
  fm_ch01: {
    subtopicId: 'fm_ch01',
    facultyId: 'fac08',
    code: 'FM-01',
    titleFa: 'فصل ۱: مبانی، فرض پیوستار، حجم کنترل و همگنی ابعادی (SI)',
    titleEn: 'Chapter 1: Fundamentals, Continuum Hypothesis, Control Volume & SI Dimensions',
    prerequisitesFa: [
      'فیزیک مکانیک پایه (نیرو، جرم، سرعت، کار و انرژی)',
      'جبر، تبدیل واحدهای متریک بین‌المللی (SI) و مفهوم مشتق',
    ],
    prerequisitesEn: [
      'Introductory mechanics (force, mass, velocity, work–energy)',
      'Algebra, SI metric unit conversions, and basic derivatives',
    ],
    learningObjectivesFa: [
      'تفاوت بنیادی رفتار سیال و جامد را تحت تنش برشی ($\\tau > 0$) با زبان دقیق مهندسی عمران توضیح دهید.',
      'فرض پیوستار (Continuum Hypothesis)، دیدگاه اویلری/لاگرانژی و تفاوت سیستم و حجم کنترل (CV) را تفکیک کنید.',
      'جریان‌های عمرانی را بر پایه پایایی، یکنواختی، تراکم‌پذیری، لزجت و داخلی/خارجی طبقه‌بندی کنید.',
      'همگنی ابعادی معادلات سیالات را در دستگاه $M\\text{-}L\\text{-}T$ کنترل و تبدیل‌های حیاتی SI ($\\text{L/s}$، $\\text{m}^3/\\text{h}$، $\\text{kPa}$، هد) را بی‌خطا انجام دهید.',
    ],
    learningObjectivesEn: [
      'Distinguish fluid vs. solid deformation under sustained shear stress ($\\tau > 0$).',
      'Explain the continuum hypothesis, Eulerian vs. Lagrangian descriptions, and System vs. Control Volume (CV).',
      'Classify civil flows as steady/unsteady, uniform/non-uniform, incompressible/compressible, and internal/external.',
      'Verify dimensional homogeneity in $M\\text{-}L\\text{-}T$ and execute SI discharge, pressure, and head conversions error-free.',
    ],
    introductionFa:
      'مهندس عمران هر روز با آب، هوا و دوغاب در تماس است: از محاسبه فشار پشت یک سد بتنی و افت هد در خط انتقال آب شهری گرفته تا نیروی باد بر پل و سیلاب در کانال باز. اما چرا بدون ردیابی تریلیون‌ها مولکول آب می‌توانیم یک خط لوله ۱۰ کیلومتری را با دقت بالا طراحی کنیم؟ پاسخ در دو سنگ‌بنای این فصل نهفته است: «فرض پیوستار» که به ما اجازه می‌دهد چگالی، فشار و سرعت را به‌صورت تابع‌های پیوسته فضا و زمان تعریف کنیم، و «چارچوب حجم کنترل (Control Volume)» که قوانین نیوتن و بقای جرم را از یک ذره مشخص به یک ناحیه ثابت در فضا (مثل زانویی لوله یا مقطع کانال) منتقل می‌کند.',
    introductionEn:
      'Civil engineers design dams, municipal transmission mains, drainage channels, and wind-loaded bridges without ever tracking individual molecules. This chapter builds the two pillars that make engineering fluid analysis possible: the continuum hypothesis and the Eulerian control-volume framework, anchored in dimensional homogeneity and SI units.',
    conceptualExplanationFa: [
      '۱. تفاوت بنیادی جامد و سیال در برابر برش: یک بلوک لاستیکی (جامد) زیر تنش برشی ثابت $\\tau$ فقط تا زاویه معینی تغییرشکل می‌دهد و می‌ایستد؛ اما آب یا هوا (سیال) زیر کوچک‌ترین تنش برشی پایدار به‌طور پیوسته جاری می‌شود ($d\\theta/dt \\neq 0$). پس در حالت سکون (استاتیک)، تنش برشی در هر سیال دقیقاً صفر است و تنها تنش فشاری عمود بر سطح وجود دارد.',
      '۲. فرض پیوستار و دامنه اعتبار آن: در مقیاس مهندسی عمران (لوله، دریچه، رودخانه)، فاصله متوسط مولکول‌ها بسیار کوچک‌تر از ابعاد سازه است؛ بنابراین می‌توان سیال را یک محیط پیوسته دانست. شاخص عددی این فرض عدد نادسن ($Kn = \\lambda / L$) است که برای جریان‌های معمول آب و هوا بسیار کوچک‌تر از $0.01$ است (جزئیات شکست فرض پیوستار در گازهای رقیق جزو مبحث تکمیلی است).',
      '۳. سیستم در برابر حجم کنترل (CV): «سیستم» مجموعه ثابتی از ذرات سیال با جرم ثابت است که همراه جریان حرکت می‌کند (دیدگاه لاگرانژی). در مقابل، «حجم کنترل» یک ناحیه هندسی مشخص در فضا با مرز فرضی به نام «سطح کنترل (CS)» است که سیال از آن وارد و خارج می‌شود (دیدگاه اویلری). در طراحی زانویی، پمپ و سرریز، دیدگاه حجم کنترل استاندارد اصلی مهندسی عمران است.',
      '۴. طبقه‌بندی جریان و زبان واحدهای SI: جریان وقتی «پایا (Steady)» است که در یک نقطه ثابت از فضا، سرعت و فشار با زمان تغییر نکنند ($\\partial/\\partial t = 0$) و وقتی «یکنواخت (Uniform)» است که سرعت در طول مسیر تغییر نکند ($\\partial/\\partial s = 0$). همچنین هر معادله فیزیکی معتبر باید «همگن ابعادی» باشد؛ در سیستم متریک بین‌المللی (SI)، از آنجا که $1\\;\\text{N} = 1\\;\\text{kg}\\cdot\\text{m/s}^2$ است، نیازی به ضریب تبدیل آمریکایی $g_c$ نیست.',
    ],
    conceptualExplanationEn: [
      '1. Fluid vs. Solid under Shear: A solid resists static shear stress with finite angular strain, whereas any fluid deforms continuously ($d\\theta/dt \\neq 0$) under arbitrarily small sustained shear stress; hence fluids at rest carry zero shear stress.',
      '2. Continuum Hypothesis: Because molecular mean free path $\\lambda$ is orders of magnitude smaller than civil hydraulic scales $L$ ($Kn = \\lambda/L \\ll 0.01$), fluid properties $\\rho, p, \\mathbf{V}$ are treated as smooth continuum fields.',
      '3. System vs. Control Volume: A System tracks fixed fluid mass (Lagrangian), whereas a Control Volume (CV) watches fluid cross a chosen Control Surface (CS) in space (Eulerian)—the standard perspective for pipes, pumps, and spillways.',
      '4. Flow Classification & SI Homogeneity: Steady flow satisfies $\\partial/\\partial t = 0$ at fixed space points; uniform flow satisfies $\\partial/\\partial s = 0$ along streamlines. Valid physical laws must be dimensionally homogeneous, and coherent SI units eliminate USCS $g_c$ factors.',
    ],
    definitions: [
      {
        termFa: 'سیال (Fluid)',
        termEn: 'Fluid',
        defFa: 'ماده‌ای (مایع یا گاز) که تحت اثر کوچک‌ترین تنش برشی پایدار به‌طور پیوسته تغییرشکل می‌دهد و در حالت سکون نمی‌تواند تنش برشی تحمل کند.',
        defEn: 'A substance (liquid or gas) that deforms continuously under any sustained shear stress and sustains zero shear when at rest.',
      },
      {
        termFa: 'فرض پیوستار (Continuum Hypothesis)',
        termEn: 'Continuum Hypothesis',
        defFa: 'مدل‌سازی سیال به‌عنوان محیطی پیوسته بدون حفره‌های مولکولی، معتبر هنگامی که ابعاد مسئله بسیار بزرگ‌تر از پویش آزاد میانگین مولکول‌ها باشد ($Kn \\ll 0.01$).',
        defEn: 'Idealization of fluid matter as continuously distributed space-time fields, valid when the Knudsen number $Kn = \\lambda/L \\ll 0.01$.',
      },
      {
        termFa: 'حجم کنترل (Control Volume — CV)',
        termEn: 'Control Volume (CV)',
        defFa: 'ناحیه‌ای مشخص در فضا با مرز فرضی (سطح کنترل CS) که جرم، مومنتوم و انرژی می‌توانند از مرز آن عبور کنند.',
        defEn: 'A chosen spatial region bounded by a control surface (CS) across which mass, momentum, and energy may flow.',
      },
      {
        termFa: 'جریان پایا در برابر یکنواخت (Steady vs. Uniform)',
        termEn: 'Steady vs. Uniform Flow',
        defFa: 'پایایی یعنی عدم تغییر خواص با زمان در یک نقطه ثابت ($\\partial/\\partial t = 0$)؛ یکنواختی یعنی عدم تغییر سرعت در امتداد مسیر جریان ($\\partial/\\partial s = 0$).',
        defEn: 'Steady means time-invariant at fixed points ($\\partial/\\partial t = 0$); uniform means spatially invariant along the flow direction ($\\partial/\\partial s = 0$).',
      },
      {
        termFa: 'همگنی ابعادی (Dimensional Homogeneity)',
        termEn: 'Dimensional Homogeneity',
        defFa: 'الزام ریاضی–فیزیکی که تمام جملات جمع یا مساوی در یک معادله مهندسی باید ابعاد اصلی ($M, L, T$) یکسانی داشته باشند.',
        defEn: 'The physical requirement that every additive term in a valid engineering equation share identical primary dimensions ($M, L, T$).',
      },
    ],
    formulas: [
      {
        nameFa: 'رابطه بنیادی ابعاد نیرو، فشار و هد در سیستم SI',
        nameEn: 'Primary Dimensions of Force, Pressure & Head in SI',
        latex: '[F] = [M L T^{-2}] = \\text{N},\\qquad [p] = [M L^{-1} T^{-2}] = \\text{Pa},\\qquad h_p = \\frac{p}{\\gamma}\\;[\\text{m}]',
        symbolsFa: '$M$: جرم ($\\text{kg}$)، $L$: طول ($\\text{m}$)، $T$: زمان ($\\text{s}$)، $p$: فشار ($\\text{Pa}$)، $\\gamma$: وزن مخصوص ($\\text{N/m}^3$)، $h_p$: هد فشاری ($\\text{m}$).',
        symbolsEn: '$M$: mass ($\\text{kg}$), $L$: length ($\\text{m}$), $T$: time ($\\text{s}$), $p$: pressure ($\\text{Pa}$), $\\gamma$: specific weight, $h_p$: pressure head ($\\text{m}$).',
      },
      {
        nameFa: 'تبدیل‌های استاندارد دبی و سرعت میانگین مقطع در عمران',
        nameEn: 'Standard Civil Discharge & Mean Velocity Conversions',
        latex: 'Q = V\\cdot A,\\qquad 1\\;\\text{m}^3/\\text{s} = 1000\\;\\text{L/s} = 3600\\;\\text{m}^3/\\text{h} = 86{,}400\\;\\text{m}^3/\\text{day}',
        symbolsFa: '$Q$: دبی حجمی ($\\text{m}^3/\\text{s}$)، $V$: سرعت میانگین مقطع ($\\text{m/s}$)، $A$: سطح مقطع جریان ($\\text{m}^2$).',
        symbolsEn: '$Q$: volumetric discharge ($\\text{m}^3/\\text{s}$), $V$: section-mean velocity ($\\text{m/s}$), $A$: cross-sectional area ($\\text{m}^2$).',
      },
      {
        nameFa: 'معیار اعتبار فرض پیوستار (عدد نادسن — مبحث تکمیلی)',
        nameEn: 'Continuum Validity Criterion (Knudsen Number — Extended)',
        latex: 'Kn = \\frac{\\lambda}{L} \\ll 0.01 \\quad (\\text{Continuum Regime})',
        symbolsFa: '$\\lambda$: پویش آزاد میانگین مولکول‌ها ($\\text{m}$)، $L$: بعد مشخصه هندسی جریان ($\\text{m}$)، $Kn$: عدد بی‌بعد نادسن.',
        symbolsEn: '$\\lambda$: molecular mean free path ($\\text{m}$), $L$: characteristic flow length ($\\text{m}$), $Kn$: dimensionless Knudsen number.',
      },
    ],
    units: [
      {
        quantityFa: 'فشار ($p$)',
        quantityEn: 'Pressure ($p$)',
        siUnit: 'Pa · kPa · bar',
        noteFa: '$1\\;\\text{kPa} = 1000\\;\\text{Pa} = 1\\;\\text{kN/m}^2$ و $1\\;\\text{bar} = 100\\;\\text{kPa}$',
        noteEn: '$1\\;\\text{kPa} = 1\\;\\text{kN/m}^2$ and $1\\;\\text{bar} = 100\\;\\text{kPa}$',
      },
      {
        quantityFa: 'دبی حجمی ($Q$)',
        quantityEn: 'Volumetric Flow Rate ($Q$)',
        siUnit: 'm³/s · L/s · m³/h',
        noteFa: 'در شبکه آبرسانی $\\text{L/s}$، در پمپاژ $\\text{m}^3/\\text{h}$ و در فرمول‌های هیدرولیک $\\text{m}^3/\\text{s}$ به کار می‌رود',
        noteEn: 'Use $\\text{m}^3/\\text{s}$ inside governing equations; convert cleanly from $\\text{L/s}$ or $\\text{m}^3/\\text{h}$',
      },
      {
        quantityFa: 'هد فشاری ($h_p = p/\\gamma$)',
        quantityEn: 'Pressure Head ($h_p = p/\\gamma$)',
        siUnit: 'm (ستون آب)',
        noteFa: 'هر $10\\;\\text{m}$ ستون آب خالص ($\\gamma = 9.81\\;\\text{kN/m}^3$) معادل $98.1\\;\\text{kPa} \\approx 0.981\\;\\text{bar}$ است',
        noteEn: 'Every $10\\;\\text{m}$ of water column corresponds to $98.1\\;\\text{kPa}$',
      },
      {
        quantityFa: 'تنش برشی ($\\tau$)',
        quantityEn: 'Shear Stress ($\\tau$)',
        siUnit: 'Pa (N/m²)',
        noteFa: 'ابعاد یکسان با فشار ($[M L^{-1} T^{-2}]$) اما مماس بر سطح به جای عمود بر سطح',
        noteEn: 'Same dimensions as pressure ($[M L^{-1} T^{-2}]$), acting tangentially along a surface',
      },
    ],
    workedExample: {
      titleFa: 'مثال اصلی (عددی عمران — داده آموزشی فرضی): کنترل واحدهای دبی، سرعت و هد در خط انتقال آب شهری',
      titleEn: 'Primary Civil Example (Hypothetical Educational Data): Flow, Velocity & Pressure-Head Audit',
      givenFa:
        '(داده آموزشی فرضی) یک خط انتقال آب آشامیدنی به قطر داخلی $D = 400\\;\\text{mm}$ دبی پایای $Q = 240\\;\\text{L/s}$ را با فشار گیج $p = 3.6\\;\\text{bar}$ و وزن مخصوص آب $\\gamma = 9.81\\;\\text{kN/m}^3$ منتقل می‌کند. (الف) دبی را بر حسب $\\text{m}^3/\\text{s}$، $\\text{m}^3/\\text{h}$ و $\\text{m}^3/\\text{day}$ بیابید؛ (ب) سرعت میانگین جریان $V$ را حساب کنید؛ (پ) فشار لوله را به هد ستون آب تبدیل کرده و معقول بودن مهندسی نتایج را بسنجید.',
      givenEn:
        '(Hypothetical educational data) A municipal water main of internal diameter $D = 400\\;\\text{mm}$ carries steady flow $Q = 240\\;\\text{L/s}$ at gauge pressure $p = 3.6\\;\\text{bar}$ ($\\gamma = 9.81\\;\\text{kN/m}^3$). Compute (a) $Q$ in $\\text{m}^3/\\text{s}$, $\\text{m}^3/\\text{h}$, and $\\text{m}^3/\\text{day}$, (b) mean velocity $V$, and (c) pressure head $h_p$ with an engineering sanity check.',
      steps: [
        {
          fa: 'گام ۱ — تبدیل دبی به واحدهای استاندارد SI و بهره‌برداری:',
          en: 'Step 1 — Convert discharge to coherent SI and operational units:',
          latex: 'Q = 240 \\times 10^{-3} = 0.240\\;\\text{m}^3/\\text{s},\\quad Q_h = 0.240 \\times 3600 = 864\\;\\text{m}^3/\\text{h},\\quad Q_d = 0.240 \\times 86{,}400 = 20{,}736\\;\\text{m}^3/\\text{day}',
        },
        {
          fa: 'گام ۲ — محاسبه سطح مقطع داخلی لوله ($D = 0.40\\;\\text{m}$) و سرعت میانگین مقطع:',
          en: 'Step 2 — Compute internal pipe area ($D = 0.40\\;\\text{m}$) and mean velocity:',
          latex: 'A = \\frac{\\pi D^2}{4} = \\frac{\\pi (0.40)^2}{4} = 0.1257\\;\\text{m}^2 \\implies V = \\frac{Q}{A} = \\frac{0.240}{0.1257} = 1.91\\;\\text{m/s}',
        },
        {
          fa: 'گام ۳ — تبدیل فشار از $\\text{bar}$ به $\\text{kPa}$ و سپس به هد فشاری (متر ستون آب):',
          en: 'Step 3 — Convert gauge pressure from $\\text{bar}$ to $\\text{kPa}$ and pressure head:',
          latex: 'p = 3.6 \\times 100 = 360\\;\\text{kPa},\\qquad h_p = \\frac{p}{\\gamma} = \\frac{360\\;\\text{kN/m}^2}{9.81\\;\\text{kN/m}^3} = 36.70\\;\\text{m}',
        },
      ],
      answerFa:
        'دبی برابر $0.240\\;\\text{m}^3/\\text{s}$ ($864\\;\\text{m}^3/\\text{h}$)، سرعت میانگین $V = 1.91\\;\\text{m/s}$ و هد فشاری $36.70\\;\\text{m}$ است. کنترل مهندسی: سرعت در بازه اقتصادی خطوط انتقال ($1.0$ تا $2.5\\;\\text{m/s}$) و هد در محدوده ایمن شبکه‌های شهری ($20$ تا $50\\;\\text{m}$) قرار دارد.',
      answerEn:
        '$Q = 0.240\\;\\text{m}^3/\\text{s}$ ($864\\;\\text{m}^3/\\text{h}$), $V = 1.91\\;\\text{m/s}$, and $h_p = 36.70\\;\\text{m}$. Sanity check: velocity lies cleanly within the economical $1.0\\text{–}2.5\\;\\text{m/s}$ range and head within typical municipal pressure limits.',
    },
    diagramType: 'water_fm_ch01_continuum',
    diagramCaptionFa:
      'چپ: تغییرشکل پیوسته عنصر سیال تحت تنش برشی $\\tau > 0$؛ راست: تعریف حجم کنترل (CV) و مرز آن (CS) در دیدگاه اویلری برای یک تبدیل کاهنده لوله.',
    diagramCaptionEn:
      'Left: continuous shear deformation of a fluid element under $\\tau > 0$; right: Eulerian Control Volume (CV) and Control Surface (CS) across a pipe reducer.',
    commonMistakesFa: [
      'خلط «فشار» ($\\text{kPa}$) با «هد فشاری» ($\\text{m}$): در آب، $100\\;\\text{kPa}$ تقریباً $10.19\\;\\text{m}$ ستون آب است نه $100\\;\\text{m}$!',
      'جایگذاری مستقیم $D$ بر حسب میلی‌متر یا $Q$ بر حسب لیتر بر ثانیه درون رابطه $V = Q/A$ که خطای $10^3$ تا $10^6$ برابر ایجاد می‌کند.',
      'اشتباه گرفتن جریان «پایا» با «یکنواخت»: جریان درون یک نازل همگرا با دبی ثابت، پایا ($\\partial V/\\partial t = 0$) اما غیریکنواخت ($\\partial V/\\partial s \\neq 0$) است.',
      'به‌کارگیری ضریب $1.486$ معادله مانینگ (ویژه واحد فوت آمریکایی) در محاسبات متریک SI به جای عدد $1.0$.',
    ],
    commonMistakesEn: [
      'Confusing pressure ($\\text{kPa}$) with pressure head ($\\text{m}$): $100\\;\\text{kPa}$ equals $10.19\\;\\text{m}$ of water, not $100\\;\\text{m}$.',
      'Plugging diameter in $\\text{mm}$ or discharge in $\\text{L/s}$ directly into SI formulas without converting to $\\text{m}$ and $\\text{m}^3/\\text{s}$.',
      'Equating steady flow with uniform flow: steady flow through a converging nozzle is steady ($\\partial/\\partial t = 0$) yet non-uniform ($\\partial/\\partial s \\neq 0$).',
      'Inserting the USCS Manning factor $1.486$ into SI equations instead of $1.0$.',
    ],
    practicalNotesFa: [
      'پیش از حل هر مسئله مکانیک سیالات، تمام داده‌ها را به چهار واحد پایه SI ($\\text{m}$، $\\text{kg}$، $\\text{s}$، $\\text{N}$ یا $\\text{kN}$) تبدیل و در ابتدای برگه محاسبات قفل کنید.',
      'همواره دو معیار ساده «کنترل ابعادی» و «بازه عددی معقول» (مثل سرعت آب در لوله $0.5$ تا $3\\;\\text{m/s}$) را پس از رسیدن به جواب نهایی بررسی کنید.',
    ],
    practicalNotesEn: [
      'Convert all inputs to coherent SI units ($\\text{m}, \\text{kg}, \\text{s}, \\text{N}$) at the top of every calculation sheet before substituting numbers.',
      'Always finish with a dimensional check and a physical order-of-magnitude check (e.g., municipal pipe velocities typically $0.5\\text{–}3\\;\\text{m/s}$).',
    ],
    exercises: [
      {
        id: 'fm_ch01_ex1',
        questionFa:
          '(داده آموزشی فرضی) ایستگاه پمپاژی آب را با دبی $Q = 360\\;\\text{m}^3/\\text{h}$ از طریق لوله‌ای به قطر داخلی $D = 250\\;\\text{mm}$ پمپاژ می‌کند. دبی را بر حسب $\\text{m}^3/\\text{s}$ و $\\text{L/s}$ و سرعت میانگین آب در لوله را محاسبه کنید.',
        questionEn:
          '(Hypothetical data) A pump delivers $Q = 360\\;\\text{m}^3/\\text{h}$ through a $D = 250\\;\\text{mm}$ internal-diameter pipe. Find $Q$ in $\\text{m}^3/\\text{s}$ and $\\text{L/s}$, and the mean pipe velocity.',
        solutionFa:
          'ابتدا دبی را بر $3600$ تقسیم می‌کنیم تا به $\\text{m}^3/\\text{s}$ برسیم ($0.100\\;\\text{m}^3/\\text{s} = 100\\;\\text{L/s}$). سپس سطح مقطع لوله $A = \\pi(0.25)^2/4 = 0.04909\\;\\text{m}^2$ و سرعت میانگین $V = 0.100 / 0.04909 = 2.04\\;\\text{m/s}$ به دست می‌آید.',
        solutionEn:
          'Dividing by $3600$ gives $Q = 0.100\\;\\text{m}^3/\\text{s} = 100\\;\\text{L/s}$. With $A = \\pi(0.25)^2/4 = 0.04909\\;\\text{m}^2$, the mean velocity is $V = 2.04\\;\\text{m/s}$.',
        solutionLatex: 'Q = \\frac{360}{3600} = 0.100\\;\\text{m}^3/\\text{s} = 100\\;\\text{L/s},\\qquad V = \\frac{0.100}{\\pi(0.25)^2/4} = 2.04\\;\\text{m/s}',
      },
      {
        id: 'fm_ch01_ex2',
        questionFa:
          'با استفاده از دستگاه ابعاد اصلی $M\\text{-}L\\text{-}T$، ابعاد لزجت دینامیکی $\\mu$ را از قانون نیوتن $\\tau = \\mu (du/dy)$ استخراج کنید و نشان دهید واحد SI آن معادل $\\text{Pa}\\cdot\\text{s}$ است.',
        questionEn:
          'Using primary dimensions $M\\text{-}L\\text{-}T$, derive the dimensions of dynamic viscosity $\\mu$ from $\\tau = \\mu (du/dy)$ and show its SI unit equals $\\text{Pa}\\cdot\\text{s}$.',
        solutionFa:
          'چون $[\\tau] = [F/A] = [M L^{-1} T^{-2}]$ و $[du/dy] = [(L T^{-1})/L] = [T^{-1}]$ است، از تقسیم آن‌ها داریم $[\\mu] = [M L^{-1} T^{-1}]$ که معادل $\\text{kg}/(\\text{m}\\cdot\\text{s}) = (\\text{N/m}^2)\\cdot\\text{s} = \\text{Pa}\\cdot\\text{s}$ است.',
        solutionEn:
          'Since $[\\tau] = [M L^{-1} T^{-2}]$ and $[du/dy] = [T^{-1}]$, dividing yields $[\\mu] = [M L^{-1} T^{-1}]$, equivalent to $\\text{kg}/(\\text{m}\\cdot\\text{s}) = \\text{Pa}\\cdot\\text{s}$.',
        solutionLatex: '[\\mu] = \\frac{[\\tau]}{[du/dy]} = \\frac{M L^{-1} T^{-2}}{T^{-1}} = M L^{-1} T^{-1} \\equiv \\text{Pa}\\cdot\\text{s}',
      },
    ],
    summaryFa:
      'سیال ماده‌ای است که زیر برش پایدار به‌طور پیوسته جاری می‌شود. در مهندسی عمران با تکیه بر فرض پیوستار ($Kn \\ll 0.01$)، دیدگاه اویلری حجم کنترل (CV)، طبقه‌بندی دقیق رژیم جریان (پایا/ناپایا، یکنواخت/غیریکنواخت) و کنترل سخت‌گیرانه همگنی ابعادی در سیستم SI، پایه‌ای مطمئن برای خواص سیالات، هیدرواستاتیک و دینامیک جریان می‌سازیم.',
    summaryEn:
      'Fluids deform continuously under shear. Grounding analysis in the continuum hypothesis ($Kn \\ll 0.01$), Eulerian control volumes, rigorous flow classification, and SI dimensional homogeneity prepares civil engineers for fluid properties, statics, and dynamics.',
    references: [
      'Çengel, Y. A., & Cimbala, J. M. (2024). Fluid Mechanics: Fundamentals and Applications (5th Ed. SI), Ch. 1. McGraw Hill.',
      'Munson, B. R., Gerhart, A. L., Hochstein, J. I., & Gerhart, P. M. (2021). Munson, Young and Okiishi’s Fundamentals of Fluid Mechanics (9th Ed. SI), Ch. 1. Wiley.',
      'White, F. M., & Xue, H. (2021). Fluid Mechanics (9th Ed. SI), Ch. 1. McGraw Hill.',
    ],
    recommendedCalcId: 'water_env_lab',
    recommendedWaterMode: 'pipe_hydraulics',
    academicExt: {
      lastReviewedDate: '2026-12-16',
      reviewStatus: 'published',
      version: '2.0-fm-phase5',
      waterGroupId: 'group_a',
      standardDisclaimerFa:
        'محتوای این فصل بر مبنای منابع دانشگاهی معتبر (Çengel 5e, Munson 9e, White 9e) برای آموزش کارشناسی عمران تدوین شده و جایگزین ضوابط اجرایی پروژه یا محاسبات نظارت‌شده مهندس طراح نیست.',
      standardDisclaimerEn:
        'Prepared strictly for undergraduate civil engineering instruction from verified textbooks (Çengel 5e, Munson 9e, White 9e); not a substitute for project design codes or licensed engineering sign-off.',
      beforeYouStartPrereqs: [
        {
          id: 'fm01_pre_units',
          conceptFa: 'تبدیل واحد نیرو و فشار در سیستم SI',
          conceptEn: 'SI Force & Pressure Unit Consistency',
          quickCheckFa: 'یک کیلوپاسکال ($1\\;\\text{kPa}$) معادل چند نیوتن بر مترمربع است؟',
          quickCheckEn: 'How many $\\text{N/m}^2$ equal $1\\;\\text{kPa}$?',
          remedialTitleFa: 'بازخوانی سریع واحدهای SI فشار',
          remedialTitleEn: 'Quick SI Pressure Review',
          remedialBodyFa: 'پاسکال برابر یک نیوتن بر مترمربع است؛ پس $1\\;\\text{kPa} = 1000\\;\\text{N/m}^2 = 1\\;\\text{kN/m}^2$ و $1\\;\\text{bar} = 100\\;\\text{kPa}$.',
          remedialBodyEn: 'One pascal equals $1\\;\\text{N/m}^2$, so $1\\;\\text{kPa} = 1\\;\\text{kN/m}^2$ and $1\\;\\text{bar} = 100\\;\\text{kPa}$.',
          remedialLatex: '1\\;\\text{kPa} = 1\\;\\text{kN/m}^2 = 1000\\;\\text{Pa},\\qquad 1\\;\\text{bar} = 100\\;\\text{kPa}',
        },
        {
          id: 'fm01_pre_partial',
          conceptFa: 'تفاوت مشتق زمانی و مکانی ($\\partial/\\partial t$ در برابر $\\partial/\\partial s$)',
          conceptEn: 'Time vs. Spatial Partial Derivatives',
          quickCheckFa: 'اگر در یک نازل با دبی ثابت، سرعت از ورودی تا خروجی زیاد شود، آیا جریان ناپایا است؟',
          quickCheckEn: 'If velocity rises along a constant-discharge nozzle, is the flow unsteady?',
          remedialTitleFa: 'تفکیک پایایی و یکنواختی',
          remedialTitleEn: 'Separating Steady vs. Uniform',
          remedialBodyFa: 'خیر! چون در هر نقطه ثابت از نازل، سرعت با زمان عوض نمی‌شود ($\\partial V/\\partial t = 0$) جریان «پایا» است، اما چون با مکان عوض می‌شود ($\\partial V/\\partial s \\neq 0$)، «غیریکنواخت» است.',
          remedialBodyEn: 'No: at any fixed point $\\partial V/\\partial t = 0$ (steady), while along the nozzle $\\partial V/\\partial s \\neq 0$ (non-uniform).',
          remedialLatex: '\\text{Steady: } \\frac{\\partial V}{\\partial t} = 0,\\qquad \\text{Uniform: } \\frac{\\partial V}{\\partial s} = 0',
        },
      ],
      beginnerOrientation: {
        whatAndWhyFa: 'مکانیک سیالات شاخه بنیادی فیزیک مهندسی است که قوانین تعادل و حرکت مایعات و گازها را برای طراحی ایمن سدها، لوله‌ها، کانال‌ها و سازه‌های آبی فراهم می‌کند.',
        whatAndWhyEn: 'Fluid mechanics provides the governing equilibrium and motion laws behind dams, pipelines, open channels, and hydraulic structures.',
        whatEngineerDoesFa: 'مهندس عمران از این فصل برای تنظیم مدل حجم کنترل، انتخاب فرضیات معتبر (پیوستار، تراکم‌ناپذیر) و جلوگیری از خطاهای فاجعه‌بار تبدیل واحد استفاده می‌کند.',
        whatEngineerDoesEn: 'Civil engineers use Chapter 1 principles to draw control volumes, validate continuum/incompressible assumptions, and audit SI units.',
        humanProblemSolvedFa: 'تأمین آب آشامیدنی پایدار، مهار ایمن سیلاب و طراحی شبکه‌های جمع‌آوری فاضلاب بدون شکست هیدرولیکی یا اتلاف انرژی.',
        humanProblemSolvedEn: 'Delivering safe drinking water, controlling floods, and designing resilient urban drainage infrastructure.',
        realProjectAppsFa: [
          'محاسبه سرعت و فشار بهره‌برداری در خطوط انتقال آب بین‌شهری',
          'تعیین مرز حجم کنترل برای محاسبه نیروی سیلاب بر پایه پل و زانویی لوله',
          'بازرسی همگنی ابعادی شیت‌های محاسباتی هیدرولیک پیش از اجرا',
        ],
        realProjectAppsEn: [
          'Sizing operating velocity and pressure in municipal water mains',
          'Defining control volumes for flood forces on bridge piers and pipe bends',
          'Auditing dimensional consistency in hydraulic design spreadsheets',
        ],
        everydayExamplesFa: [
          'باریک شدن جریان آب هنگام خروج از شیر و افزایش سرعت در نازل شلنگ باغبانی (پایا ولی غیریکنواخت)',
          'جاری شدن عسل یا آب روی سطح شیب‌دار در برابر ساکن ماندن بلوک جامد زیر نیروی برشی کوچک',
        ],
        everydayExamplesEn: [
          'Water accelerating through a garden hose nozzle at constant tap opening (steady, non-uniform)',
          'Honey or water continuously flowing on a gentle incline unlike a solid block',
        ],
        foundationalTerms: [
          {
            termFa: 'سیال تراکم‌ناپذیر (Incompressible Fluid)',
            termEn: 'Incompressible Fluid',
            defFa: 'مدلی که در آن تغییرات چگالی $\\rho$ در برابر تغییرات فشار ناچیز است؛ برای آب در جریان‌های معمول بسیار دقیق است.',
            defEn: 'A flow idealization where density $\\rho$ remains practically constant; highly accurate for standard liquid water flows.',
          },
        ],
        mathPhysicsPrereqsFa: ['جبر و توان‌ها', 'قوانین حرکت نیوتن', 'مفهوم بردار سرعت و سطح مقطع'],
        mathPhysicsPrereqsEn: ['Algebra & exponents', 'Newton’s laws of motion', 'Velocity vectors & area'],
        civilBranchesConnectionFa: 'این فصل ورودی مستقیم به خواص سیالات (ف۲)، هیدرواستاتیک (ف۳)، هیدرولیک لوله و کانال (CE-802/804) و مکانیک خاک اشباع (CE-300) است.',
        civilBranchesConnectionEn: 'Directly prepares Fluid Properties (Ch. 2), Hydrostatics (Ch. 3), Hydraulics (CE-802/804), and saturated Soil Mechanics (CE-300).',
        toolsAndSoftwareFa: ['Excel برای جدول کنترل واحد و دبی', 'Python/NumPy برای کنترل ابعادی خودکار'],
        toolsAndSoftwareEn: ['Excel for SI unit-conversion sheets', 'Python/NumPy for dimensional sanity checks'],
        lessonRoadmapFa: [
          'گام ۱: تفکیک سیال از جامد و اعتبار فرض پیوستار',
          'گام ۲: انتخاب چارچوب حجم کنترل (CV) و طبقه‌بندی جریان',
          'گام ۳: کنترل همگنی ابعادی و تسلط بر واحدهای SI عمران',
        ],
        lessonRoadmapEn: [
          'Step 1: Distinguish fluid from solid and check continuum validity',
          'Step 2: Set up Control Volumes (CV) and classify flow regimes',
          'Step 3: Master dimensional homogeneity and civil SI units',
        ],
        readinessQuestions: [
          {
            id: 'fm01_rq1',
            qFa: 'کدام ویژگی تفاوت بنیادین سیال با جامد را تعریف می‌کند؟',
            qEn: 'Which behavior fundamentally distinguishes a fluid from a solid?',
            optionsFa: [
              'سیال همیشه چگالی کمتری از جامد دارد',
              'سیال زیر کوچک‌ترین تنش برشی پایدار به‌طور پیوسته تغییرشکل می‌دهد',
              'سیال هیچ‌گاه نیروی فشاری تحمل نمی‌کند',
            ],
            optionsEn: [
              'Fluids always have lower density than solids',
              'Fluids deform continuously under any sustained shear stress',
              'Fluids cannot sustain compressive pressure',
            ],
            correctIndex: 1,
            explanationFa: 'جیوه سیال است ولی چگال‌تر از بسیاری از جامدات است؛ معیار دقیق مکانیکی، تغییرشکل پیوسته تحت برش پایدار است.',
            explanationEn: 'Mercury is denser than many solids; the exact mechanical criterion is continuous deformation under sustained shear.',
          },
          {
            id: 'fm01_rq2',
            qFa: 'دبی $Q = 50\\;\\text{L/s}$ معادل چند مترمکعب بر ساعت ($\\text{m}^3/\\text{h}$) است؟',
            qEn: 'What is $Q = 50\\;\\text{L/s}$ expressed in $\\text{m}^3/\\text{h}$?',
            optionsFa: ['50 m³/h', '180 m³/h', '1800 m³/h'],
            optionsEn: ['50 m³/h', '180 m³/h', '1800 m³/h'],
            correctIndex: 1,
            explanationFa: '$50\\;\\text{L/s} = 0.050\\;\\text{m}^3/\\text{s}$ و با ضرب در $3600\\;\\text{s/h}$ دقیقاً برابر $180\\;\\text{m}^3/\\text{h}$ می‌شود.',
            explanationEn: '$50\\;\\text{L/s} = 0.050\\;\\text{m}^3/\\text{s}$; multiplying by $3600\\;\\text{s/h}$ yields $180\\;\\text{m}^3/\\text{h}$.',
          },
        ],
      },
      physicalInterpretationFa:
        'فرض پیوستار مانند نگاه کردن به یک عکس با وضوح بالا از فاصله طبیعی است: اگر بیش‌ازحد بزرگ‌نمایی کنید (مقیاس نانومتر)، پیکسل‌ها (مولکول‌ها) را می‌بینید و میانگین‌گیری بی‌معنا می‌شود؛ اما در مقیاس میلی‌متر تا کیلومتر در سازه‌های عمرانی، تصویر کاملاً پیوسته و قابل مشتق‌گیری است.',
      physicalInterpretationEn:
        'The continuum assumption acts like viewing a high-resolution image at normal distance: zooming to molecular nanometer scales exposes discrete particles, whereas millimeter-to-kilometer civil scales yield smooth differentiable fields.',
      methodComparisonFa:
        'دیدگاه لاگرانژی (تعقیب هر ذره) در مکانیک ذرات صلب عالی است، اما در یک لوله با میلیاردها ذره غیرعملی می‌شود؛ به همین دلیل در مهندسی عمران، دیدگاه اویلری و حجم کنترل (CV) روش غالب و کارآمد برای محاسبه دبی، افت انرژی و نیروهای سازه‌ای است.',
      methodComparisonEn:
        'Lagrangian particle tracking excels for rigid bodies, whereas Eulerian control-volume accounting dominates civil engineering pipelines, pumps, and hydraulic structures.',
      formulaDetails: [
        {
          formulaIndex: 0,
          derivationFa: 'از قانون دوم نیوتن $F = ma$ ابعاد نیرو $[M L T^{-2}]$ و از تعریف فشار $p = F/A$ ابعاد فشار $[M L^{-1} T^{-2}]$ حاصل می‌شود. با تقسیم فشار بر وزن مخصوص ($[\\gamma] = [M L^{-2} T^{-2}]$)، بُعد هد دقیقاً طول $[L]$ به دست می‌آید.',
          derivationEn: 'Newton’s second law gives $[F] = [M L T^{-2}]$; dividing by area yields $[p] = [M L^{-1} T^{-2}]$; dividing by specific weight $\\gamma$ returns head in pure length $[L]$.',
          assumptionsFa: ['دستگاه یکاهای سازگار SI', 'شتاب گرانش ثابت در مقیاس سازه ($g = 9.81\\;\\text{m/s}^2$)'],
          assumptionsEn: ['Coherent SI unit system', 'Uniform gravity $g = 9.81\\;\\text{m/s}^2$ across the structure'],
          limitationsFa: ['تبدیل هد به فشار با $\\gamma$ فقط برای سیال با چگالی ثابت (تراکم‌ناپذیر) دقیق است.'],
          limitationsEn: ['Converting head via constant $\\gamma$ assumes incompressible constant-density liquid.'],
          standardBasis: 'ISO 80000-4 · Çengel & Cimbala 5e Ch. 1',
        },
        {
          formulaIndex: 1,
          derivationFa: 'از تعریف دبی حجمی $Q = \\int_A \\mathbf{V}\\cdot\\mathbf{n}\\,dA$، اگر سرعت میانگین مقطع را $V = \\frac{1}{A}\\int_A u\\,dA$ تعریف کنیم، رابطه دقیق $Q = V A$ برای هر پروفیل سرعت (آرام یا آشفته) برقرار است.',
          derivationEn: 'Defining section-average velocity $V = \\frac{1}{A}\\int_A u\\,dA$ makes $Q = V A$ exact for both laminar and turbulent profiles.',
          assumptionsFa: ['سطح مقطع $A$ عمود بر جهت اصلی جریان تعریف شده باشد.'],
          assumptionsEn: ['Cross-sectional area $A$ is taken normal to the primary flow direction.'],
          limitationsFa: ['در محاسبه شار انرژی جنبشی یا مومنتوم، باید ضرایب تصحیح $\\alpha$ و $\\beta$ به دلیل غیریکنواختی پروفیل سرعت لحاظ شوند (فصول ۶ و ۷).'],
          limitationsEn: ['Momentum and kinetic-energy fluxes require profile correction factors $\\beta$ and $\\alpha$ (Chapters 6–7).'],
          standardBasis: 'Munson 9e SI Ch. 1 · White 9e Ch. 1',
        },
      ],
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'سطح ۱ — مثال مفهومی',
          levelEn: 'Level 1 — Conceptual Example',
          standardBasisFa: 'الگوی طبقه‌بندی جریان (Çengel 5e §1-6)',
          standardBasisEn: 'Flow Classification Protocol (Çengel 5e §1-6)',
          titleFa: 'طبقه‌بندی رژیم جریان در سامانه مخزن–لوله–شیر هنگام بستن تدریجی شیر',
          titleEn: 'Classifying Flow Regimes in a Reservoir–Pipe–Valve System During Valve Closure',
          givenFa:
            '(داده آموزشی فرضی) آب از یک مخزن بزرگ وارد لوله‌ای به قطر ثابت $D = 300\\;\\text{mm}$ شده و پس از عبور از یک تبدیل کاهنده به قطر $150\\;\\text{mm}$ از شیر انتهایی خارج می‌شود. جریان را در دو حالت (الف) شیر ثابت و باز و (ب) در حین بستن تدریجی شیر، در مقطع لوله مستقیم و در مقطع تبدیل طبقه‌بندی کنید.',
          givenEn:
            '(Hypothetical data) Water leaves a large reservoir through a constant-$300\\;\\text{mm}$ pipe, a $300\\to 150\\;\\text{mm}$ reducer, and an end valve. Classify flow in the straight pipe and reducer during (a) fixed valve opening and (b) gradual valve closure.',
          assumptionsFa: ['آب تراکم‌ناپذیر و دمای آن ثابت است', 'لوله کاملاً پر (جریان داخلی تحت فشار) است'],
          assumptionsEn: ['Incompressible isothermal water', 'Full-pipe internal pressurized flow'],
          steps: [
            {
              fa: 'حالت (الف) — شیر ثابت، در لوله مستقیم: سرعت با زمان و مکان عوض نمی‌شود ← جریان «داخلی، تراکم‌ناپذیر، پایا و یکنواخت».',
              en: 'Case (a) — Fixed valve, straight pipe: velocity is constant in time and space → internal, incompressible, steady, uniform.',
            },
            {
              fa: 'حالت (الف) — شیر ثابت، درون تبدیل کاهنده: در هر نقطه ثابت سرعت با زمان عوض نمی‌شود اما در طول تبدیل افزایش می‌یابد ← جریان «پایا و غیریکنواخت».',
              en: 'Case (a) — Fixed valve, inside reducer: time-invariant locally yet accelerating spatially → steady, non-uniform.',
            },
            {
              fa: 'حالت (ب) — در حین بستن شیر: دبی و سرعت در هر نقطه با زمان کاهش می‌یابند ← در لوله مستقیم «ناپایا و یکنواخت» و در تبدیل «ناپایا و غیریکنواخت».',
              en: 'Case (b) — During valve closure: velocity drops with time everywhere → unsteady/uniform in straight pipe and unsteady/non-uniform in reducer.',
            },
          ],
          answerFa: 'پایایی تابع زمان ($\\partial/\\partial t$) و یکنواختی تابع مکان ($\\partial/\\partial s$) است؛ هر چهار ترکیب آن‌ها در پروژه‌های عمران رخ می‌دهد.',
          answerEn: 'Steadiness depends on time ($\\partial/\\partial t$) and uniformity on space ($\\partial/\\partial s$); all four combinations arise in civil engineering.',
        },
        {
          level: 'intermediate',
          levelFa: 'سطح ۲ — مثال چندمرحله‌ای عمران (همگنی ابعادی)',
          levelEn: 'Level 2 — Multi-Step Civil Example (Dimensional Homogeneity)',
          standardBasisFa: 'همگنی ابعادی در دارسی–وایس‌باخ و مانینگ (Munson 9e §1.2)',
          standardBasisEn: 'Dimensional Audit of Darcy–Weisbach & Manning (Munson 9e §1.2)',
          titleFa: 'بازرسی ابعادی معادله دارسی–وایس‌باخ و کشف دلیل ظاهر شدن عدد ۱.۴۸۶ در مانینگ آمریکایی',
          titleEn: 'Dimensional Check of Darcy–Weisbach and Origin of the 1.486 USCS Manning Factor',
          givenFa:
            '(داده آموزشی فرضی) دو معادله پرکاربرد مهندسی آب یعنی افت هد دارسی–وایس‌باخ $h_f = f \\frac{L}{D} \\frac{V^2}{2g}$ و معادله مانینگ در SI یعنی $V = \\frac{1}{n} R_h^{2/3} S^{1/2}$ را از نظر همگنی ابعادی بررسی کنید و نشان دهید چرا $n$ بی‌بعد نیست.',
          givenEn:
            '(Hypothetical data) Audit dimensional homogeneity of Darcy–Weisbach $h_f = f(L/D)(V^2/2g)$ and SI Manning $V = (1/n)R_h^{2/3}S^{1/2}$, showing why $n$ carries dimensions.',
          assumptionsFa: ['ضریب اصطکاک $f$ و شیب انرژی $S$ کمیت‌های بی‌بعد هستند', 'شعاع هیدرولیکی $R_h$ دارای بُعد طول $[L]$ است'],
          assumptionsEn: ['Friction factor $f$ and slope $S$ are dimensionless', 'Hydraulic radius $R_h$ has dimension $[L]$'],
          steps: [
            {
              fa: 'گام ۱ — بررسی دارسی–وایس‌باخ در دستگاه $M\\text{-}L\\text{-}T$:',
              en: 'Step 1 — Check Darcy–Weisbach in $M\\text{-}L\\text{-}T$:',
              latex: '[h_f] = [1]\\cdot\\frac{[L]}{[L]}\\cdot\\frac{[L T^{-1}]^2}{[L T^{-2}]} = \\frac{L^2 T^{-2}}{L T^{-2}} = [L]',
            },
            {
              fa: 'گام ۲ — استخراج ابعاد ظاهری $n$ در معادله تجربی مانینگ:',
              en: 'Step 2 — Derive dimensions of Manning’s $n$:',
              latex: '[V] = [L T^{-1}] = \\frac{[L^{2/3}][1]}{[n]} \\implies [n] = [T L^{-1/3}]',
            },
            {
              fa: 'گام ۳ — پیامد تبدیل واحد از SI به USCS ($1\\;\\text{m} = 3.28084\\;\\text{ft}$): چون عدد جدولی $n$ ثابت نگه داشته می‌شود، ضریب تبدیل $3.28084^{1/3} = 1.4859 \\approx 1.486$ در سیستم آمریکایی ظاهر می‌شود؛ اما در SI همواره $1.0$ است.',
              en: 'Step 3 — Because tabulated $n$ is kept numerically identical across unit systems, converting meters to feet injects $(3.28084)^{1/3} \\approx 1.486$ in USCS, whereas SI always uses $1.0$.',
              latex: '(3.28084)^{1/3} = 1.4859 \\approx 1.486\\;(\\text{USCS only}) \\quad vs.\\quad 1.0\\;(\\text{SI})',
            },
          ],
          answerFa: 'دارسی–وایس‌باخ ذاتاً همگن ابعادی است (در هر سیستم واحدی بدون تغییر ضریب معتبر است)، اما معادله تجربی مانینگ غیرهمگن ابعادی است و در SI ضریب آن دقیقاً $1.0$ است.',
          answerEn: 'Darcy–Weisbach is dimensionally homogeneous across all unit systems, whereas empirical Manning’s equation requires factor $1.0$ strictly in SI.',
        },
        {
          level: 'advanced',
          levelFa: 'سطح ۳ — مثال چالشی (مرز اعتبار فرض پیوستار)',
          levelEn: 'Level 3 — Challenging Example (Continuum Validity Limit)',
          standardBasisFa: 'معیار نادسن (White 9e §1.2 — مبحث تکمیلی)',
          standardBasisEn: 'Knudsen Continuum Limit (White 9e §1.2 — Extended)',
          titleFa: 'مقایسه عدد نادسن برای جریان هوا در لوله تهویه در برابر منفذ خاک رس لای‌دار',
          titleEn: 'Comparing Knudsen Number in a Ventilation Duct vs. a Silty-Clay Soil Micro-Pore',
          givenFa:
            '(داده آموزشی فرضی) پویش آزاد میانگین مولکول‌های هوا در شرایط استاندارد برابر $\\lambda = 6.8 \\times 10^{-8}\\;\\text{m}$ است. عدد نادسن را برای (الف) کانال تهویه تونل به قطر $L_1 = 0.80\\;\\text{m}$ و (ب) عبور گاز از منفذ خاک ریزدانه به قطر $L_2 = 2.0\\;\\mu\\text{m}$ محاسبه کرده و اعتبار فرض پیوستار ($Kn < 0.01$) را قضاوت کنید.',
          givenEn:
            '(Hypothetical data) Air at standard conditions has mean free path $\\lambda = 6.8 \\times 10^{-8}\\;\\text{m}$. Evaluate $Kn = \\lambda/L$ for (a) a $0.80\\;\\text{m}$ tunnel duct and (b) a $2.0\\;\\mu\\text{m}$ fine-soil pore.',
          assumptionsFa: ['گاز در فشار و دمای استاندارد اتمسفر قرار دارد', 'آستانه کلاسیک پیوستار بدون لغزش $Kn < 0.01$ است'],
          assumptionsEn: ['Standard atmospheric gas properties', 'Classical no-slip continuum threshold $Kn < 0.01$'],
          steps: [
            {
              fa: 'گام ۱ — عدد نادسن در کانال تهویه تونل:',
              en: 'Step 1 — Knudsen number in the tunnel duct:',
              latex: 'Kn_1 = \\frac{6.8 \\times 10^{-8}}{0.80} = 8.5 \\times 10^{-8} \\ll 0.01',
            },
            {
              fa: 'گام ۲ — عدد نادسن در منفذ میکرومتری خاک ($L_2 = 2.0 \\times 10^{-6}\\;\\text{m}$):',
              en: 'Step 2 — Knudsen number in the $2.0\\;\\mu\\text{m}$ soil pore:',
              latex: 'Kn_2 = \\frac{6.8 \\times 10^{-8}}{2.0 \\times 10^{-6}} = 0.034 > 0.01',
            },
          ],
          answerFa: 'در کانال تهویه ($Kn_1 = 8.5 \\times 10^{-8}$) فرض پیوستار کاملاً دقیق است؛ اما در منفذ $2\\;\\mu\\text{m}$ ($Kn_2 = 0.034$) جریان وارد ناحیه لغزش (Slip-Flow) می‌شود و معادلات پیوستار کلاسیک بدون تصحیح کلینکنبرگ خطا دارند.',
          answerEn: 'The continuum model holds effortlessly in the duct ($Kn_1 = 8.5 \\times 10^{-8}$), while the $2\\;\\mu\\text{m}$ pore ($Kn_2 = 0.034$) enters the slip-flow regime requiring Klinkenberg slip correction.',
        },
      ],
      caseStudies: [
        {
          id: 'fm01_case_unit_audit',
          titleFa: 'مطالعه موردی فرضی: خطای تبدیل واحد $\\text{L/s}$ به $\\text{m}^3/\\text{h}$ در انتخاب پمپ ایستگاه آبرسانی',
          titleEn: 'Hypothetical Case Study: L/s vs. m³/h Unit Mix-Up in Pump Station Sizing',
          contextFa: 'طراحی مقدماتی ایستگاه پمپاژ یک شهرک ۵۰ هزار نفری (داده آموزشی فرضی).',
          contextEn: 'Preliminary pump station design for a hypothetical 50,000-resident town.',
          isHypothetical: true,
          standardBasis: 'SI Metric Quality Control · ISO 80000',
          problemFa:
            'در برگه محاسبات اولیه، دبی پیک $Q = 120\\;\\text{L/s}$ به اشتباه با ضریب $60$ (به جای $3600$) به $7.2\\;\\text{m}^3/\\text{h}$ تبدیل شده بود و پمپ انتخابی عملاً یک‌شصتم ظرفیت واقعی را داشت.',
          problemEn:
            'An initial spreadsheet mistakenly multiplied $0.120\\;\\text{m}^3/\\text{s}$ by $60$ instead of $3600$, undersizing the pump by a factor of $60$.',
          solutionSummaryFa:
            'با اعمال قانون کنترل ابعادی ($0.120\\;\\text{m}^3/\\text{s} \\times 3600\\;\\text{s/h} = 432\\;\\text{m}^3/\\text{h}$) و بررسی سرعت درون لوله خروجی ($D = 300\\;\\text{mm} \\implies V = 1.70\\;\\text{m/s}$)، خطا پیش از خرید تجهیزات کشف و اصلاح شد.',
          solutionSummaryEn:
            'Applying unit-factor cancellation ($0.120 \\times 3600 = 432\\;\\text{m}^3/\\text{h}$) and checking discharge pipe velocity ($1.70\\;\\text{m/s}$) caught the error before procurement.',
          lessonsLearnedFa: [
            'هرگز فقط اعداد را بدون نوشتن صریح واحدها در کسر تبدیل ضرب نکنید.',
            'کنترل سرعت میانگین در لوله ($1$ تا $2.5\\;\\text{m/s}$) سریع‌ترین دزدگیر برای کشف خطای ضریب ۱۰ یا ۶۰ در دبی است.',
          ],
          lessonsLearnedEn: [
            'Always carry explicit unit symbols through every conversion factor.',
            'Checking pipe mean velocity ($1\\text{–}2.5\\;\\text{m/s}$) immediately catches 10x or 60x discharge errors.',
          ],
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'fm01_wt_1',
          level: 'basic',
          titleFa: 'حل تعاملی گام‌به‌گام: تبدیل دبی و هد فشاری در خط لوله',
          titleEn: 'Interactive Walkthrough: Pipeline Discharge & Pressure-Head Conversion',
          contextFa: '(داده آموزشی فرضی) دبی خط انتقال آب $Q = 150\\;\\text{L/s}$ و فشار گیج آن $p = 245.25\\;\\text{kPa}$ است ($\\gamma = 9.81\\;\\text{kN/m}^3$). دو گام زیر را حل کنید.',
          contextEn: '(Hypothetical data) A water main carries $Q = 150\\;\\text{L/s}$ at gauge pressure $p = 245.25\\;\\text{kPa}$ ($\\gamma = 9.81\\;\\text{kN/m}^3$). Solve both steps.',
          steps: [
            {
              id: 'fm01_wt_s1',
              promptFa: 'گام ۱: دبی $150\\;\\text{L/s}$ معادل چند مترمکعب بر ساعت ($\\text{m}^3/\\text{h}$) است؟',
              promptEn: 'Step 1: Convert $150\\;\\text{L/s}$ to $\\text{m}^3/\\text{h}$.',
              inputType: 'number',
              unit: 'm³/h',
              expectedNumber: 540,
              tolerance: 1,
              hintFa: 'ابتدا بر $1000$ تقسیم کنید تا $\\text{m}^3/\\text{s}$ شود، سپس در $3600$ ضرب کنید (معادل ضرب در $3.6$).',
              hintEn: 'Divide by $1000$ to get $\\text{m}^3/\\text{s}$, then multiply by $3600$ (net factor $3.6$).',
              simplerExampleFa: '$10\\;\\text{L/s} = 0.01\\;\\text{m}^3/\\text{s} \\times 3600 = 36\\;\\text{m}^3/\\text{h}$.',
              simplerExampleEn: '$10\\;\\text{L/s} = 0.01\\;\\text{m}^3/\\text{s} \\times 3600 = 36\\;\\text{m}^3/\\text{h}$.',
              deeperNoteFa: 'ضریب طلایی $3.6$ یکی از پرکاربردترین تبدیل‌های مهندسی آبرسانی است: $Q[\\text{m}^3/\\text{h}] = 3.6 \\times Q[\\text{L/s}]$.',
              deeperNoteEn: 'Memorize the clean water-engineering identity $Q[\\text{m}^3/\\text{h}] = 3.6 \\times Q[\\text{L/s}]$.',
              remedialNoteFa: 'فراموش نکنید هر مترمکعب $1000$ لیتر و هر ساعت $3600$ ثانیه است.',
              remedialNoteEn: 'Remember $1\\;\\text{m}^3 = 1000\\;\\text{L}$ and $1\\;\\text{h} = 3600\\;\\text{s}$.',
              misconceptions: [
                {
                  matchRange: [8, 10],
                  feedbackFa: 'به نظر می‌رسد در $60$ (دقیقه) ضرب کرده‌اید نه در $3600$ (ساعت)!',
                  feedbackEn: 'You multiplied by $60$ (per minute) instead of $3600$ (per hour).',
                },
                {
                  matchRange: [530000, 550000],
                  feedbackFa: 'تبدیل لیتر به مترمکعب (تقسیم بر $1000$) فراموش شده است!',
                  feedbackEn: 'You forgot to divide liters by $1000$ to obtain cubic meters.',
                },
              ],
              solutionFa: '$Q = (150/1000) \\times 3600 = 0.15 \\times 3600 = 540\\;\\text{m}^3/\\text{h}$.',
              solutionEn: '$Q = 0.15 \\times 3600 = 540\\;\\text{m}^3/\\text{h}$.',
              solutionLatex: 'Q = 0.150\\;\\text{m}^3/\\text{s} \\times 3600\\;\\text{s/h} = 540\\;\\text{m}^3/\\text{h}',
            },
            {
              id: 'fm01_wt_s2',
              promptFa: 'گام ۲: هد فشاری متناظر با $p = 245.25\\;\\text{kPa}$ بر حسب متر ستون آب چقدر است؟',
              promptEn: 'Step 2: Compute pressure head $h_p = p/\\gamma$ in meters of water.',
              inputType: 'number',
              unit: 'm',
              expectedNumber: 25,
              tolerance: 0.2,
              hintFa: 'فشار ($\\text{kPa} = \\text{kN/m}^2$) را بر وزن مخصوص آب ($\\gamma = 9.81\\;\\text{kN/m}^3$) تقسیم کنید.',
              hintEn: 'Divide $p$ in $\\text{kN/m}^2$ by $\\gamma = 9.81\\;\\text{kN/m}^3$.',
              simplerExampleFa: 'برای $p = 98.1\\;\\text{kPa}$ داریم $h_p = 98.1 / 9.81 = 10\\;\\text{m}$.',
              simplerExampleEn: 'For $p = 98.1\\;\\text{kPa}$, $h_p = 98.1/9.81 = 10\\;\\text{m}$.',
              deeperNoteFa: 'هد فشاری نمایانگر ارتفاع ستون آبی است که اگر یک پیزومتر به لوله وصل کنیم، آب تا آن تراز بالا می‌آید.',
              deeperNoteEn: 'Pressure head equals the vertical water column rise inside a piezometer tapped into the pipe.',
              remedialNoteFa: 'دقت کنید $\\text{kN/m}^2$ بر $\\text{kN/m}^3$ ساده شده و واحد متر ($\\text{m}$) می‌ماند.',
              remedialNoteEn: 'Unit cancellation: $(\\text{kN/m}^2)/(\\text{kN/m}^3) = \\text{m}$.',
              misconceptions: [
                {
                  matchRange: [2400, 2410],
                  feedbackFa: 'به جای تقسیم بر $9.81$، در آن ضرب کرده‌اید!',
                  feedbackEn: 'You multiplied by $9.81$ instead of dividing by $\\gamma = 9.81\\;\\text{kN/m}^3$.',
                },
              ],
              solutionFa: '$h_p = 245.25 / 9.81 = 25.0\\;\\text{m}$ ستون آب.',
              solutionEn: '$h_p = 245.25 / 9.81 = 25.0\\;\\text{m}$ of water.',
              solutionLatex: 'h_p = \\frac{245.25\\;\\text{kN/m}^2}{9.81\\;\\text{kN/m}^3} = 25.0\\;\\text{m}',
            },
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'fm01_te_1',
          category: 'conceptual',
          categoryFa: 'مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا در یک سیال ساکن (هیدرواستاتیک)، تنش برشی در تمام جهات الزاماً صفر است اما تنش فشاری غیرصفر است؟',
          questionEn: 'Why must shear stress be strictly zero everywhere in a static fluid while compressive stress is non-zero?',
          solutionFa: 'بر اساس تعریف سیال، وجود کوچک‌ترین تنش برشی باعث نرخ تغییرشکل زاویه‌ای غیرصفر ($d\\theta/dt \\neq 0$) یعنی حرکت نسبی لایه‌ها می‌شود؛ پس شرط سکون ایجاب می‌کند $\\tau = 0$ باشد. اما فشار عمودی فقط حجم را می‌فشارد و با سکون سازگار است.',
          solutionEn: 'Any non-zero shear stress induces continuous angular deformation ($d\\theta/dt \\neq 0$), contradicting rest; normal compressive pressure is fully compatible with static equilibrium.',
        },
        {
          id: 'fm01_te_2',
          category: 'numerical',
          categoryFa: 'محاسباتی',
          categoryEn: 'Numerical',
          questionFa: '(داده آموزشی فرضی) فشار در انتهای یک لوله آبرسانی برابر $4.5\\;\\text{bar}$ است. این فشار معادل چند کیلوپاسکال و چند متر ستون آب ($\\gamma = 9.81\\;\\text{kN/m}^3$) است؟',
          questionEn: '(Hypothetical data) A water main operates at $4.5\\;\\text{bar}$. Express this in $\\text{kPa}$ and meters of water head.',
          solutionFa: '$p = 4.5 \\times 100 = 450\\;\\text{kPa}$ و هد فشاری برابر $h_p = 450 / 9.81 = 45.87\\;\\text{m}$ ستون آب است.',
          solutionEn: '$p = 450\\;\\text{kPa}$ and $h_p = 450 / 9.81 = 45.87\\;\\text{m}$.',
          solutionLatex: 'p = 450\\;\\text{kPa},\\qquad h_p = \\frac{450}{9.81} = 45.87\\;\\text{m}',
        },
        {
          id: 'fm01_te_3',
          category: 'combined',
          categoryFa: 'ترکیبی (ابعادی + عمرانی)',
          categoryEn: 'Combined (Dimensional + Civil)',
          questionFa: 'ابعاد «توان هیدرولیکی» $P = \\gamma Q H$ را در دستگاه $M\\text{-}L\\text{-}T$ بررسی کنید و نشان دهید اگر $\\gamma$ به $\\text{kN/m}^3$، $Q$ به $\\text{m}^3/\\text{s}$ و $H$ به $\\text{m}$ باشد، خروجی دقیقاً بر حسب کیلووات ($\\text{kW}$) است.',
          questionEn: 'Verify the $M\\text{-}L\\text{-}T$ dimensions of hydraulic power $P = \\gamma Q H$ and show it yields $\\text{kW}$ when $\\gamma$ is in $\\text{kN/m}^3$, $Q$ in $\\text{m}^3/\\text{s}$, and $H$ in $\\text{m}$.',
          solutionFa: '$[\\gamma Q H] = (M L^{-2} T^{-2})(L^3 T^{-1})(L) = M L^2 T^{-3} = \\text{W}$. با واحدها: $(\\text{kN/m}^3)(\\text{m}^3/\\text{s})(\\text{m}) = \\text{kN}\\cdot\\text{m/s} = \\text{kJ/s} = \\text{kW}$.',
          solutionEn: '$[\\gamma Q H] = M L^2 T^{-3}$ (power); units cancel cleanly to $\\text{kN}\\cdot\\text{m/s} = \\text{kW}$.',
          solutionLatex: '[P] = (\\text{kN/m}^3)(\\text{m}^3/\\text{s})(\\text{m}) = \\text{kN}\\cdot\\text{m/s} = \\text{kW}',
        },
        {
          id: 'fm01_te_4',
          category: 'quiz',
          categoryFa: 'خودسنجی چهارگزینه‌ای',
          categoryEn: 'Self-Check Quiz',
          questionFa: 'جریان آب با دبی ثابت از داخل یک نازل مخروطی همگرا کدام نوع جریان است؟',
          questionEn: 'Constant-discharge water flow through a converging conical nozzle is classified as:',
          optionsFa: [
            'پایا و یکنواخت',
            'پایا و غیریکنواخت',
            'ناپایا و یکنواخت',
            'ناپایا و غیریکنواخت',
          ],
          optionsEn: [
            'Steady and uniform',
            'Steady and non-uniform',
            'Unsteady and uniform',
            'Unsteady and non-uniform',
          ],
          correctIndex: 1,
          solutionFa: 'چون دبی ثابت است، در هر مقطع ثابت سرعت با زمان تغییر نمی‌کند (پایا)، اما چون سطح مقطع در طول نازل کم می‌شود سرعت با مکان افزایش می‌یابد (غیریکنواخت).',
          solutionEn: 'Constant discharge makes local velocity time-invariant (steady), while decreasing area causes velocity to increase along the axis (non-uniform).',
        },
      ],
      glossaryAdditions: [
        { termFa: 'فرض پیوستار', termEn: 'Continuum Hypothesis', symbol: 'Kn << 0.01', noteFa: 'شرط تعریف مشتق‌های پیوسته برای چگالی، فشار و سرعت', noteEn: 'Allows smooth continuum derivatives for fluid fields' },
        { termFa: 'حجم کنترل', termEn: 'Control Volume', symbol: 'CV / CS', noteFa: 'چارچوب اویلری استاندارد برای تحلیل سازه‌های آبی و خطوط لوله', noteEn: 'Standard Eulerian region bounded by Control Surface CS' },
        { termFa: 'همگنی ابعادی', termEn: 'Dimensional Homogeneity', symbol: '[M, L, T]', noteFa: 'یکسان بودن ابعاد اصلی در همه جملات یک معادله فیزیکی', noteEn: 'Identical primary dimensions across all additive terms' },
      ],
      bibliographyIds: ['bib_w_cengel_fluids', 'bib_w_munson_fluids', 'bib_w_white_fluids', 'bib_w_mit_1060'],
      crossFacultyLinks: [
        {
          facultyId: 'fac01',
          lessonId: 'f1_statics_eq',
          labelFa: 'تعادل نیرو و نمودار جسم آزاد (استاتیک)',
          labelEn: 'Force Equilibrium & FBD (Statics)',
          relationFa: 'پیش‌نیاز تحلیل تعادل حجم کنترل و استاتیک سیالات',
          relationEn: 'Prerequisite for control-volume and hydrostatic FBD setup',
          direction: 'prerequisite',
        },
        {
          facultyId: 'fac08',
          lessonId: 'fm_ch02',
          labelFa: 'فصل ۲: خواص فیزیکی سیالات (FM-02)',
          labelEn: 'Chapter 2: Fluid Properties (FM-02)',
          relationFa: 'گام بعدی مستقیم در سرفصل ۱۴ فصلی مکانیک سیالات',
          relationEn: 'Direct next chapter in the 14-chapter Fluid Mechanics sequence',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fm01_fc1',
          category: 'definition',
          frontFa: 'تفاوت دقیق سیال و جامد در مکانیک چیست؟',
          frontEn: 'What strictly separates a fluid from a solid?',
          backFa: 'سیال تحت کوچک‌ترین تنش برشی پایدار به‌طور پیوسته تغییرشکل می‌دهد ($d\\theta/dt \\neq 0$) و در سکون تنش برشی ندارد.',
          backEn: 'A fluid deforms continuously under any sustained shear stress and carries zero shear at rest.',
          latex: '\\tau > 0 \\implies \\frac{d\\theta}{dt} \\neq 0',
        },
        {
          id: 'fm01_fc2',
          category: 'formula',
          frontFa: 'رابطه سریع تبدیل $\\text{L/s}$ به $\\text{m}^3/\\text{h}$ و $\\text{m}^3/\\text{day}$ چیست؟',
          frontEn: 'Quick conversion from $\\text{L/s}$ to $\\text{m}^3/\\text{h}$ and $\\text{m}^3/\\text{day}$?',
          backFa: 'ضرب در $3.6$ به $\\text{m}^3/\\text{h}$ و ضرب در $86.4$ به $\\text{m}^3/\\text{day}$ تبدیل می‌کند.',
          backEn: 'Multiply by $3.6$ for $\\text{m}^3/\\text{h}$ and by $86.4$ for $\\text{m}^3/\\text{day}$.',
          latex: 'Q_{\\text{m}^3/\\text{h}} = 3.6\\,Q_{\\text{L/s}},\\qquad Q_{\\text{m}^3/\\text{day}} = 86.4\\,Q_{\\text{L/s}}',
        },
        {
          id: 'fm01_fc3',
          category: 'comparison',
          frontFa: 'تفاوت دیدگاه سیستم (لاگرانژی) و حجم کنترل (اویلری) چیست؟',
          frontEn: 'System (Lagrangian) vs. Control Volume (Eulerian)?',
          backFa: 'سیستم مجموعه ذرات با جرم ثابت را دنبال می‌کند؛ حجم کنترل یک فضای مشخص است که سیال از مرز آن عبور می‌کند.',
          backEn: 'A system follows fixed mass; a control volume monitors fluid crossing a fixed spatial boundary.',
        },
      ],
      qualityRubric: {
        depth25: 24,
        fromZero20: 19,
        examples15: 15,
        practical15: 14,
        refs10: 10,
        practice10: 10,
        ux5: 5,
      },
    },
  },

  fm_ch02: {
    subtopicId: 'fm_ch02',
    facultyId: 'fac08',
    code: 'FM-02',
    titleFa: 'فصل ۲: خواص فیزیکی سیالات (چگالی، لزجت، تراکم‌پذیری، فشار بخار و مویینگی)',
    titleEn: 'Chapter 2: Fluid Properties (Density, Viscosity, Compressibility, Vapor Pressure & Capillarity)',
    prerequisitesFa: [
      'فصل ۱ مکانیک سیالات (FM-01: تعریف سیال، فرض پیوستار و واحدهای SI)',
      'مشتق ساده و قانون گاز کامل از فیزیک پایه',
    ],
    prerequisitesEn: [
      'Chapter 1 (FM-01: Fluid definition, continuum hypothesis & SI units)',
      'Basic calculus and ideal-gas relation from introductory physics',
    ],
    learningObjectivesFa: [
      'چگالی ($\\rho$)، وزن مخصوص ($\\gamma = \\rho g$) و چگالی نسبی ($SG$) را محاسبه و قانون گاز کامل را با فشار مطلق و دمای کلوین به کار ببرید.',
      'قانون لزجت نیوتن ($\\tau = \\mu\\,du/dy$) را برای محاسبه تنش برشی، نیرو و توان در جریان کوئت اعمال و رفتار سیالات نیوتنی را از غیرنیوتنی (بتن تازه، دوغاب بنتونیت) تفکیک کنید.',
      'تأثیر متضاد دما بر لزجت مایعات و گازها، مدول حجمی ($E_v$) و نقش فشار بخار ($p_v$) در وقوع کاویتاسیون را تحلیل کنید.',
      'صعود مویینگی در لوله‌های پیزومتر ($h_c = 4\\sigma\\cos\\theta/(\\gamma D)$) را محاسبه و حداقل قطر لازم برای حذف خطای قرائت آزمایشگاهی را تعیین کنید.',
    ],
    learningObjectivesEn: [
      'Relate density $\\rho$, specific weight $\\gamma = \\rho g$, specific gravity $SG$, and ideal gas state $p = \\rho R T$ using absolute units.',
      'Apply Newton’s viscosity law $\\tau = \\mu\\,du/dy$ to Couette shear problems and distinguish Newtonian vs. non-Newtonian civil materials (fresh concrete, bentonite slurry).',
      'Explain opposite temperature trends of liquid vs. gas viscosity, bulk modulus $E_v$, and saturation vapor pressure $p_v$ triggering cavitation.',
      'Calculate capillary rise $h_c = 4\\sigma\\cos\\theta/(\\gamma D)$ to select minimum piezometer tube diameter.',
    ],
    introductionFa:
      'چرا در زمستان توان مصرفی همزن‌های تصفیه‌خانه آب بالا می‌رود؟ چرا اگر قطر لوله شیشه‌ای پیزومتر در آزمایشگاه خیلی کوچک باشد، تراز آب را چند میلی‌متر بالاتر از واقعیت نشان می‌دهد؟ چرا بتن تازه پیش از لرزاندن با ویبراتور جریان نمی‌یابد اما ناگهان روان می‌شود؟ و چرا فشار منفی بیش‌ازحد در خط مکش پمپ باعث سوراخ شدن پروانه فولادی (کاویتاسیون) می‌شود؟ پاسخ همه این پرسش‌های واقعی عمران در خواص ترموفیزیکی سیالات این فصل نهفته است.',
    introductionEn:
      'Why do rapid-mixers draw more power in winter? Why do narrow glass piezometers over-read water head? Why does fresh concrete stay stiff until vibrated? Why do low-pressure pump suction lines pit steel impellers? Every one of these civil engineering phenomena stems directly from fluid properties.',
    conceptualExplanationFa: [
      '۱. خواص جرمی و وزنی ($\\rho, \\gamma, SG$): چگالی ($\\rho = m/V$) معیار لختی سیال و وزن مخصوص ($\\gamma = \\rho g$) معیار نیروی گرانش در واحد حجم است. چگالی نسبی $SG = \\rho / \\rho_{\\text{water},4^\\circ\\text{C}}$ عددی بی‌بعد است؛ مثلاً $SG_{\\text{Hg}} = 13.6$ یعنی جیوه ۱۳.۶ برابر آب وزن مخصوص دارد.',
      '۲. لزجت دینامیکی ($\\mu$)، سینماتیکی ($\\nu$) و اثر دما: در سیالات نیوتنی (آب، هوا، اغلب روغن‌ها)، تنش برشی با نرخ کرنش برشی متناسب است ($\\tau = \\mu\\,du/dy$). با افزایش دما، نیروهای چسبندگی بین‌مولکولی در مایعات ضعیف شده و لزجت آب شدیداً کاهش می‌یابد؛ اما در گازها تبادل مومنتوم مولکولی تشدید شده و لزجت هوا افزایش می‌یابد! در مقابل، دوغاب بنتونیت حفاری (رقیق‌شونده با برش) و بتن تازه/ملات (پلاستیک بینگهام با تنش تسلیم $\\tau_y$) رفتار غیرنیوتنی دارند.',
      '۳. تراکم‌پذیری و مدول حجمی ($E_v$): اگرچه در جریان پایای آب، فرض تراکم‌ناپذیری بسیار دقیق است، در پدیده‌های گذرا مانند بسته شدن ناگهانی شیر، مدول حجمی آب ($E_v \\approx 2.2\\;\\text{GPa}$) سرعت انتشار موج فشار ($c = \\sqrt{E_v/\\rho} \\approx 1480\\;\\text{m/s}$) را تعیین می‌کند (تحلیل کامل ضربه قوچ در درس هیدرولیک CE-802 بررسی می‌شود).',
      '۴. فشار بخار ($p_v$) و کاویتاسیون: هرگاه فشار مطلق موضعی در یک مایع (مانند گلوگاه ونتوری یا دهانه مکش پمپ) به زیر فشار بخار اشباع آن دما سقوط کند، حباب‌های بخار تشکیل شده و هنگام ورود به ناحیه پرفشار با امواج ضربه‌ای مخرب متلاشی می‌شوند.',
      '۵. کشش سطحی ($\\sigma$) و مویینگی: در مرز آب–هوا–جامد، کشش سطحی سبب صعود آب در لوله‌های باریک و خاک‌های ریزدانه می‌شود. در آزمایشگاه سیالات باید قطر پیزومتر را به‌قدر کافی بزرگ انتخاب کرد تا خطای مویینگی $h_c$ ناچیز شود.',
    ],
    conceptualExplanationEn: [
      '1. Mass & Weight Properties: Density $\\rho$ governs inertia while specific weight $\\gamma = \\rho g$ governs gravity loading; specific gravity $SG = \\rho/1000\\;\\text{kg/m}^3$ provides a compact dimensionless comparison.',
      '2. Viscosity & Temperature: Newtonian fluids obey $\\tau = \\mu\\,du/dy$. Rising temperature lowers liquid viscosity (weaker cohesion) but raises gas viscosity (stronger molecular momentum exchange). Fresh concrete (Bingham plastic with yield stress $\\tau_y$) and bentonite drilling mud (shear-thinning) are key civil non-Newtonian fluids.',
      '3. Compressibility & Bulk Modulus: Water’s high bulk modulus ($E_v \\approx 2.2\\;\\text{GPa}$) justifies incompressibility in steady flow, yet governs acoustic wave speed $c = \\sqrt{E_v/\\rho}$ during hydraulic transients (detailed in CE-802).',
      '4. Vapor Pressure & Cavitation: Whenever local absolute pressure drops below $p_v(T)$, vapor bubbles nucleate and violently implode downstream, eroding pump impellers and spillway chutes.',
      '5. Surface Tension & Capillarity: Capillary rise $h_c = 4\\sigma\\cos\\theta/(\\gamma D)$ drives moisture ascent in fine soils and introduces bias in overly narrow laboratory piezometers.',
    ],
    definitions: [
      {
        termFa: 'لزجت دینامیکی ($\\mu$) و سینماتیکی ($\\nu$)',
        termEn: 'Dynamic ($\\mu$) & Kinematic ($\\nu$) Viscosity',
        defFa: '$\\mu$ معیار مقاومت داخلی سیال در برابر برش ($\\text{Pa}\\cdot\\text{s}$) و $\\nu = \\mu / \\rho$ نسبت مقاومت لزج به لختی سیال ($\\text{m}^2/\\text{s}$) است.',
        defEn: '$\\mu$ measures internal shear resistance ($\\text{Pa}\\cdot\\text{s}$), whereas $\\nu = \\mu/\\rho$ represents momentum diffusivity ($\\text{m}^2/\\text{s}$).',
      },
      {
        termFa: 'سیال پلاستیک بینگهام (Bingham Plastic)',
        termEn: 'Bingham Plastic Fluid',
        defFa: 'سیال غیرنیوتنی که تا پیش از رسیدن تنش برشی به آستانه تسلیم $\\tau_y$ مانند جامد رفتار می‌کند و پس از آن جاری می‌شود (مانند بتن تازه، خمیر سیمان و لجن غلیظ).',
        defEn: 'A non-Newtonian fluid requiring a finite yield stress $\\tau_y$ before flowing—classic model for fresh concrete, cement grout, and thickened sludge.',
      },
      {
        termFa: 'مدول حجمی الاستیسیته ($E_v$)',
        termEn: 'Bulk Modulus of Elasticity ($E_v$)',
        defFa: 'معیار سختی سیال در برابر تغییر حجم ناشی از افزایش فشار: $E_v = -V (dp/dV) = \\rho (dp/d\\rho)$ بر حسب $\\text{Pa}$ یا $\\text{GPa}$.',
        defEn: 'Fluid stiffness against volumetric compression, defined as $E_v = -V(dp/dV) = \\rho(dp/d\\rho)$ in $\\text{Pa}$ or $\\text{GPa}$.',
      },
      {
        termFa: 'فشار بخار اشباع ($p_v$)',
        termEn: 'Saturation Vapor Pressure ($p_v$)',
        defFa: 'فشار مطلقی که در یک دمای مشخص مایع در حالت تعادل با بخار خود شروع به جوشیدن (کاویتاسیون) می‌کند.',
        defEn: 'Absolute pressure at which a liquid boils into vapor at a given temperature; governs cavitation inception.',
      },
      {
        termFa: 'کشش سطحی ($\\sigma$) و صعود مویینگی ($h_c$)',
        termEn: 'Surface Tension ($\\sigma$) & Capillary Rise ($h_c$)',
        defFa: 'نیروی کششی در واحد طول در فصل مشترک مایع و گاز ($\\text{N/m}$) که در لوله‌های باریک باعث بالا رفتن (یا پایین رفتن در جیوه) ستون مایع می‌شود.',
        defEn: 'Tensile force per unit length along a liquid–gas interface ($\\text{N/m}$) causing meniscus rise (water) or depression (mercury) in narrow tubes.',
      },
    ],
    formulas: [
      {
        nameFa: 'قانون لزجت نیوتن، جریان کوئت و لزجت سینماتیکی',
        nameEn: 'Newton’s Law of Viscosity, Couette Shear & Kinematic Viscosity',
        latex: '\\tau = \\mu\\frac{du}{dy},\\qquad \\tau_{\\text{Couette}} = \\mu\\frac{U}{h},\\qquad \\nu = \\frac{\\mu}{\\rho}',
        symbolsFa: '$\\tau$: تنش برشی ($\\text{Pa}$)، $\\mu$: لزجت دینامیکی ($\\text{Pa}\\cdot\\text{s}$)، $U$: سرعت صفحه متحرک ($\\text{m/s}$)، $h$: ضخامت لایه سیال ($\\text{m}$)، $\\nu$: لزجت سینماتیکی ($\\text{m}^2/\\text{s}$).',
        symbolsEn: '$\\tau$: shear stress ($\\text{Pa}$), $\\mu$: dynamic viscosity, $U$: moving plate speed, $h$: gap thickness, $\\nu$: kinematic viscosity ($\\text{m}^2/\\text{s}$).',
      },
      {
        nameFa: 'مدول حجمی الاستیسیته و سرعت صوت در مایع نامحدود',
        nameEn: 'Bulk Modulus & Unconfined Acoustic Wave Speed',
        latex: 'E_v = -V\\frac{dp}{dV} = \\rho\\frac{dp}{d\\rho},\\qquad c = \\sqrt{\\frac{E_v}{\\rho}}',
        symbolsFa: '$E_v$: مدول حجمی ($\\text{Pa}$، برای آب $20^\\circ\\text{C}$ حدود $2.20\\;\\text{GPa}$)، $c$: سرعت موج فشار در مایع ($\\text{m/s}$).',
        symbolsEn: '$E_v$: bulk modulus ($\\approx 2.20\\;\\text{GPa}$ for water at $20^\\circ\\text{C}$), $c$: acoustic wave speed ($\\text{m/s}$).',
      },
      {
        nameFa: 'صعود مویینگی در لوله استوانه‌ای و شرط عدم کاویتاسیون',
        nameEn: 'Capillary Rise in a Tube & No-Cavitation Criterion',
        latex: 'h_c = \\frac{4\\sigma\\cos\\theta}{\\gamma D},\\qquad p_{\\text{abs}} = p_{\\text{atm}} + p_{\\text{gauge}} > p_v(T)',
        symbolsFa: '$\\sigma$: کشش سطحی ($0.0728\\;\\text{N/m}$ برای آب $20^\\circ\\text{C}$)، $\\theta$: زاویه تماس، $D$: قطر داخلی لوله ($\\text{m}$)، $p_v(T)$: فشار بخار مطلق ($\\text{Pa}$).',
        symbolsEn: '$\\sigma$: surface tension ($0.0728\\;\\text{N/m}$ for clean water at $20^\\circ\\text{C}$), $\\theta$: contact angle, $D$: tube bore, $p_v(T)$: saturation vapor pressure.',
      },
    ],
    units: [
      {
        quantityFa: 'چگالی ($\\rho$) و وزن مخصوص ($\\gamma$)',
        quantityEn: 'Density ($\\rho$) & Specific Weight ($\\gamma$)',
        siUnit: 'kg/m³ · kN/m³',
        noteFa: 'آب در $20^\\circ\\text{C}$: $\\rho = 998\\;\\text{kg/m}^3$ و $\\gamma = 9.79\\;\\text{kN/m}^3$ (در طراحی معمول $9.81\\;\\text{kN/m}^3$)',
        noteEn: 'Water at $20^\\circ\\text{C}$: $\\rho = 998\\;\\text{kg/m}^3$, $\\gamma = 9.79\\;\\text{kN/m}^3$ (standard design $9.81\\;\\text{kN/m}^3$)',
      },
      {
        quantityFa: 'لزجت دینامیکی ($\\mu$)',
        quantityEn: 'Dynamic Viscosity ($\\mu$)',
        siUnit: 'Pa·s (N·s/m²)',
        noteFa: 'آب در $20^\\circ\\text{C}$: $\\mu = 1.002 \\times 10^{-3}\\;\\text{Pa}\\cdot\\text{s} = 1.002\\;\\text{cP}$ ($1\\;\\text{P} = 0.1\\;\\text{Pa}\\cdot\\text{s}$)',
        noteEn: 'Water at $20^\\circ\\text{C}$: $\\mu = 1.002 \\times 10^{-3}\\;\\text{Pa}\\cdot\\text{s}$ ($1\\;\\text{Poise} = 0.1\\;\\text{Pa}\\cdot\\text{s}$)',
      },
      {
        quantityFa: 'لزجت سینماتیکی ($\\nu$)',
        quantityEn: 'Kinematic Viscosity ($\\nu$)',
        siUnit: 'm²/s',
        noteFa: 'آب در $20^\\circ\\text{C}$: $\\nu \\approx 1.004 \\times 10^{-6}\\;\\text{m}^2/\\text{s}$ (هوا در $20^\\circ\\text{C}$: $\\nu \\approx 1.51 \\times 10^{-5}\\;\\text{m}^2/\\text{s}$)',
        noteEn: 'Water at $20^\\circ\\text{C}$: $\\nu \\approx 1.004 \\times 10^{-6}\\;\\text{m}^2/\\text{s}$; air is ~15× higher!',
      },
      {
        quantityFa: 'کشش سطحی ($\\sigma$) و مدول حجمی ($E_v$)',
        quantityEn: 'Surface Tension ($\\sigma$) & Bulk Modulus ($E_v$)',
        siUnit: 'N/m · GPa',
        noteFa: 'آب–هوا در $20^\\circ\\text{C}$: $\\sigma = 0.0728\\;\\text{N/m}$ و $E_v \\approx 2.20\\;\\text{GPa}$',
        noteEn: 'Water–air at $20^\\circ\\text{C}$: $\\sigma = 0.0728\\;\\text{N/m}$, $E_v \\approx 2.20\\;\\text{GPa}$',
      },
    ],
    workedExample: {
      titleFa: 'مثال اصلی (عددی ساده — داده آموزشی فرضی): نیروی برشی و توان اتلافی در صفحه لغزنده روغن‌کاری‌شده',
      titleEn: 'Primary Example (Hypothetical Educational Data): Couette Shear Force & Power on a Lubricated Plate',
      givenFa:
        '(داده آموزشی فرضی) یک صفحه فولادی مسطح به مساحت $A = 0.40\\;\\text{m}^2$ روی یک لایه نازک روغن نیوتنی به ضخامت یکنواخت $h = 2.0\\;\\text{mm}$ و لزجت دینامیکی $\\mu = 0.085\\;\\text{Pa}\\cdot\\text{s}$ با سرعت ثابت $U = 1.5\\;\\text{m/s}$ کشیده می‌شود. با فرض پروفیل سرعت خطی، (الف) تنش برشی $\\tau$، (ب) نیروی کششی $F$ و (پ) توان اتلافی $P$ را بیابید.',
      givenEn:
        '(Hypothetical educational data) A flat steel plate of area $A = 0.40\\;\\text{m}^2$ slides at constant speed $U = 1.5\\;\\text{m/s}$ over a $h = 2.0\\;\\text{mm}$ oil film ($\\mu = 0.085\\;\\text{Pa}\\cdot\\text{s}$). Assuming a linear velocity profile, compute (a) shear stress $\\tau$, (b) drag force $F$, and (c) power dissipated $P$.',
      steps: [
        {
          fa: 'گام ۱ — تبدیل ضخامت لایه به متر ($h = 0.002\\;\\text{m}$) و محاسبه گرادیان سرعت و تنش برشی:',
          en: 'Step 1 — Convert gap $h = 0.002\\;\\text{m}$ and apply Newton’s law of viscosity:',
          latex: '\\frac{du}{dy} = \\frac{U}{h} = \\frac{1.5}{0.002} = 750\\;\\text{s}^{-1} \\implies \\tau = \\mu\\frac{U}{h} = 0.085 \\times 750 = 63.75\\;\\text{Pa}',
        },
        {
          fa: 'گام ۲ — محاسبه نیروی برشی کل روی سطح تماس $A = 0.40\\;\\text{m}^2$:',
          en: 'Step 2 — Multiply uniform shear stress by contact area $A$:',
          latex: 'F = \\tau\\,A = 63.75\\;\\text{N/m}^2 \\times 0.40\\;\\text{m}^2 = 25.5\\;\\text{N}',
        },
        {
          fa: 'گام ۳ — محاسبه توان مکانیکی موردنیاز برای غلبه بر لزجت روغن:',
          en: 'Step 3 — Compute viscous power dissipation:',
          latex: 'P = F\\cdot U = 25.5\\;\\text{N} \\times 1.5\\;\\text{m/s} = 38.25\\;\\text{W}',
        },
      ],
      answerFa:
        'تنش برشی $\\tau = 63.75\\;\\text{Pa}$، نیروی لازم $F = 25.5\\;\\text{N}$ و توان اتلافی $P = 38.25\\;\\text{W}$ است. کنترل فیزیکی: چون فیلم بسیار نازک ($2\\;\\text{mm}$) است، پروفیل سرعت خطی (جریان آرام کوئت) و توان اتلافی در حد چند ده وات کاملاً معقول است.',
      answerEn:
        '$\\tau = 63.75\\;\\text{Pa}$, $F = 25.5\\;\\text{N}$, and $P = 38.25\\;\\text{W}$. Sanity check: a thin $2\\;\\text{mm}$ oil film stays laminar with modest tens-of-watts dissipation.',
    },
    diagramType: 'water_fm_ch02_viscosity',
    diagramCaptionFa:
      'چپ: پروفیل خطی سرعت کوئت در لایه نازک سیال بین دو صفحه موازی ($\\tau = \\mu U/h$)؛ راست: صعود مویینگی آب در لوله شیشه‌ای باریک و هلال مقعر منیسک.',
    diagramCaptionEn:
      'Left: Couette linear shear profile between parallel plates ($\\tau = \\mu U/h$); right: capillary ascent of water in a narrow glass tube.',
    commonMistakesFa: [
      'مقایسه فشار بخار $p_v$ (که همواره فشار مطلق است) با فشار گیج منفی لوله مکش پمپ بدون جمع کردن با $p_{\\text{atm}}$.',
      'تصور اشتباه اینکه «لزجت سینماتیکی آب از هوا بیشتر است»: برعکس! گرچه $\\mu_{\\text{water}} \\approx 55\\,\\mu_{\\text{air}}$ است، اما چون چگالی آب حدود $830$ برابر هواست، $\\nu_{\\text{air}}$ حدود ۱۵ برابر $\\nu_{\\text{water}}$ است.',
      'فراموش کردن تبدیل دما به کلوین ($T_K = T_C + 273.15$) و فشار به مطلق در معادله گاز کامل $p = \\rho R T$.',
      'فراموش کردن ضریب ۴ در رابطه مویینگی $h_c = 4\\sigma\\cos\\theta/(\\gamma D)$ یا جایگذاری شعاع به جای قطر $D$.',
    ],
    commonMistakesEn: [
      'Comparing saturation vapor pressure $p_v$ (absolute) directly against gauge pressure without adding $p_{\\text{atm}}$.',
      'Assuming water has higher kinematic viscosity than air: actually $\\nu_{\\text{air}} \\approx 15\\,\\nu_{\\text{water}}$ because air density is ~830× smaller.',
      'Using Celsius or gauge pressure inside the ideal gas law $p = \\rho R T$.',
      'Confusing radius $r$ with diameter $D$ in $h_c = 4\\sigma\\cos\\theta/(\\gamma D) = 2\\sigma\\cos\\theta/(\\gamma r)$.',
    ],
    practicalNotesFa: [
      'در طراحی آزمایشگاه و پیزومترهای شیشه‌ای پایش تراز آب زیرزمینی، قطر داخلی حداقل $12$ تا $15\\;\\text{mm}$ انتخاب کنید تا خطای مویینگی زیر $2\\;\\text{mm}$ بماند.',
      'در مناطق مرتفع کوهستانی (فشار اتمسفر پایین‌تر) یا آب گرم تابستانی ($p_v$ بالاتر)، حاشیه ایمنی کاویتاسیون پمپ به‌شدت کاهش می‌یابد و باید دقیق‌تر کنترل شود.',
    ],
    practicalNotesEn: [
      'Specify glass piezometer bores of at least $12\\text{–}15\\;\\text{mm}$ in labs to keep capillary bias below $2\\;\\text{mm}$.',
      'High-elevation cities (lower $p_{\\text{atm}}$) and warm summer water (higher $p_v$) sharply reduce pump cavitation margins.',
    ],
    exercises: [
      {
        id: 'fm_ch02_ex1',
        questionFa:
          '(داده آموزشی فرضی) چگالی نسبی یک روغن صنعتی برابر $SG = 0.88$ و لزجت دینامیکی آن $\\mu = 0.044\\;\\text{Pa}\\cdot\\text{s}$ است. چگالی $\\rho$، وزن مخصوص $\\gamma$ و لزجت سینماتیکی $\\nu$ آن را در SI بیابید.',
        questionEn:
          '(Hypothetical data) An industrial oil has $SG = 0.88$ and $\\mu = 0.044\\;\\text{Pa}\\cdot\\text{s}$. Compute $\\rho$, $\\gamma$, and $\\nu$ in SI units.',
        solutionFa:
          'چگالی $\\rho = 0.88 \\times 1000 = 880\\;\\text{kg/m}^3$، وزن مخصوص $\\gamma = 880 \\times 9.81 = 8633\\;\\text{N/m}^3 = 8.63\\;\\text{kN/m}^3$ و لزجت سینماتیکی $\\nu = 0.044 / 880 = 5.0 \\times 10^{-5}\\;\\text{m}^2/\\text{s}$ است.',
        solutionEn:
          '$\\rho = 880\\;\\text{kg/m}^3$, $\\gamma = 8.63\\;\\text{kN/m}^3$, and $\\nu = 0.044 / 880 = 5.0 \\times 10^{-5}\\;\\text{m}^2/\\text{s}$.',
        solutionLatex: '\\rho = 880\\;\\text{kg/m}^3,\\quad \\gamma = 8.63\\;\\text{kN/m}^3,\\quad \\nu = \\frac{0.044}{880} = 5.0 \\times 10^{-5}\\;\\text{m}^2/\\text{s}',
      },
      {
        id: 'fm_ch02_ex2',
        questionFa:
          '(داده آموزشی فرضی) در لوله شیشه‌ای به قطر داخلی $D = 4.0\\;\\text{mm}$ که در ظرف آب تمیز $20^\\circ\\text{C}$ ($\\sigma = 0.0728\\;\\text{N/m}$، $\\gamma = 9790\\;\\text{N/m}^3$، $\\theta = 0^\\circ$) فرو برده شده، ارتفاع صعود مویینگی $h_c$ چند میلی‌متر است؟',
        questionEn:
          '(Hypothetical data) Compute capillary rise $h_c$ in $\\text{mm}$ for clean $20^\\circ\\text{C}$ water ($\\sigma = 0.0728\\;\\text{N/m}$, $\\gamma = 9790\\;\\text{N/m}^3$, $\\theta = 0^\\circ$) inside a $D = 4.0\\;\\text{mm}$ glass tube.',
        solutionFa:
          'با جایگذاری $D = 0.004\\;\\text{m}$ در رابطه $h_c = 4\\sigma\\cos\\theta/(\\gamma D)$ داریم: $h_c = 4(0.0728)/(9790 \\times 0.004) = 0.00744\\;\\text{m} = 7.44\\;\\text{mm}$.',
        solutionEn:
          'Substituting $D = 0.004\\;\\text{m}$ gives $h_c = 0.2912 / 39.16 = 0.00744\\;\\text{m} = 7.44\\;\\text{mm}$.',
        solutionLatex: 'h_c = \\frac{4(0.0728)\\cos 0^\\circ}{9790 \\times 0.004} = 7.44\\;\\text{mm}',
      },
    ],
    summaryFa:
      'خواص سیالات ($\\rho, \\gamma, \\mu, \\nu, E_v, p_v, \\sigma$) پیوند میان فیزیک مولکولی و طراحی مهندسی هستند: لزجت افت انرژی را می‌سازد، فشار بخار مرز کاویتاسیون پمپ را تعیین می‌کند، مدول حجمی سرعت موج ضربه قوچ را رقم می‌زند و کشش سطحی دقت پیزومترها و صعود رطوبت در خاک را کنترل می‌کند.',
    summaryEn:
      'Fluid properties ($\\rho, \\gamma, \\mu, \\nu, E_v, p_v, \\sigma$) connect molecular physics to civil design—controlling friction losses, pump cavitation limits, acoustic wave speeds, and capillary soil/piezometer behavior.',
    references: [
      'Çengel, Y. A., & Cimbala, J. M. (2024). Fluid Mechanics: Fundamentals and Applications (5th Ed. SI), Ch. 2. McGraw Hill.',
      'Munson, B. R., et al. (2021). Fundamentals of Fluid Mechanics (9th Ed. SI), Ch. 1 (§1.4–1.9). Wiley.',
      'White, F. M., & Xue, H. (2021). Fluid Mechanics (9th Ed. SI), Ch. 1. McGraw Hill.',
    ],
    recommendedCalcId: 'water_env_lab',
    recommendedWaterMode: 'pipe_hydraulics',
    academicExt: {
      lastReviewedDate: '2026-12-16',
      reviewStatus: 'published',
      version: '2.0-fm-phase5',
      waterGroupId: 'group_a',
      standardDisclaimerFa:
        'مقادیر خواص آب و مثال‌های این فصل با برچسب «داده آموزشی فرضی» برای آموزش اصول مکانیک سیالات تدوین شده‌اند؛ طراحی واقعی پمپ و پیزومتر نیازمند کاتالوگ و دستورکار رسمی است.',
      standardDisclaimerEn:
        'Fluid property examples are educational datasets for undergraduate Fluid Mechanics; actual pump and instrumentation design requires manufacturer data and official standards.',
      beforeYouStartPrereqs: [
        {
          id: 'fm02_pre_abs',
          conceptFa: 'تفاوت فشار مطلق و فشار گیج',
          conceptEn: 'Absolute vs. Gauge Pressure',
          quickCheckFa: 'اگر فشار اتمسفر $100\\;\\text{kPa}$ و فشارسنج لوله مکش $-60\\;\\text{kPa}$ را نشان دهد، فشار مطلق چقدر است؟',
          quickCheckEn: 'If $p_{\\text{atm}} = 100\\;\\text{kPa}$ and gauge reads $-60\\;\\text{kPa}$, what is $p_{\\text{abs}}$?',
          remedialTitleFa: 'قاعده جمع فشار مطلق',
          remedialTitleEn: 'Absolute Pressure Rule',
          remedialBodyFa: 'همواره $p_{\\text{abs}} = p_{\\text{atm}} + p_{\\text{gauge}} = 100 + (-60) = 40\\;\\text{kPa (abs)}$. فشار مطلق هرگز منفی نمی‌شود.',
          remedialBodyEn: 'Always compute $p_{\\text{abs}} = p_{\\text{atm}} + p_{\\text{gauge}} = 40\\;\\text{kPa (abs)}$.',
          remedialLatex: 'p_{\\text{abs}} = p_{\\text{atm}} + p_{\\text{gauge}} \\ge 0',
        },
        {
          id: 'fm02_pre_slope',
          conceptFa: 'شیب خطی پروفیل سرعت ($du/dy$)',
          conceptEn: 'Linear Velocity Gradient ($du/dy$)',
          quickCheckFa: 'اگر سرعت از $0$ در کف تا $2\\;\\text{m/s}$ در ارتفاع $0.004\\;\\text{m}$ به‌صورت خطی تغییر کند، $du/dy$ چقدر است؟',
          quickCheckEn: 'For linear velocity from $0$ to $2\\;\\text{m/s}$ over $0.004\\;\\text{m}$, find $du/dy$.',
          remedialTitleFa: 'محاسبه نرخ کرنش برشی',
          remedialTitleEn: 'Shear Strain Rate Review',
          remedialBodyFa: 'در پروفیل خطی، مشتق برابر شیب ثابت است: $du/dy = \\Delta u / \\Delta y = 2 / 0.004 = 500\\;\\text{s}^{-1}$.',
          remedialBodyEn: 'A linear profile yields constant slope $du/dy = 2 / 0.004 = 500\\;\\text{s}^{-1}$.',
          remedialLatex: '\\frac{du}{dy} = \\frac{U}{h} = \\frac{2}{0.004} = 500\\;\\text{s}^{-1}',
        },
      ],
      beginnerOrientation: {
        whatAndWhyFa: 'این فصل شناسنامه فیزیکی سیال را معرفی می‌کند تا بدانیم آب، هوا، روغن و بتن تازه چه تفاوتی در برابر وزن، برش، دما و فشار منفی دارند.',
        whatAndWhyEn: 'Chapter 2 introduces the physical fingerprint of fluids—how water, air, oils, and fresh concrete respond to gravity, shear, temperature, and low pressure.',
        whatEngineerDoesFa: 'مهندس عمران با این خواص قطر پیزومتر، حاشیه ایمنی کاویتاسیون پمپ و اثر دمای فصل بر افت انرژی خطوط لوله را کنترل می‌کند.',
        whatEngineerDoesEn: 'Civil engineers use fluid properties to size piezometers, prevent pump cavitation, and account for seasonal water viscosity shifts.',
        humanProblemSolvedFa: 'جلوگیری از تخریب زودهنگام پمپ‌ها بر اثر کاویتاسیون و حذف خطاهای سیستماتیک در اندازه‌گیری‌های هیدرولیکی و ژئوتکنیکی.',
        humanProblemSolvedEn: 'Preventing cavitation erosion in water pumps and eliminating systematic capillary measurement errors.',
        realProjectAppsFa: [
          'تعیین حداقل قطر پیزومتر آزمایشگاهی و چاه‌های مشاهده‌ای',
          'ارزیابی ریسک کاویتاسیون در ایستگاه‌های پمپاژ شهرهای مرتفع',
          'مدل‌سازی رئولوژی پلاستیک بینگهام برای پمپاژ بتن تازه و دوغاب تزریق',
        ],
        realProjectAppsEn: [
          'Sizing laboratory piezometers and groundwater monitoring tubes',
          'Evaluating cavitation margins in high-altitude municipal pump stations',
          'Modeling Bingham yield stress in pumped fresh concrete and grout',
        ],
        everydayExamplesFa: [
          'روان شدن سریع روغن موتور با گرم شدن (کاهش لزجت مایع با دما)',
          'بالا رفتن آب در دستمال کاغذی یا لوله شیشه‌ای باریک (کشش سطحی و مویینگی)',
        ],
        everydayExamplesEn: [
          'Warm cooking oil or motor oil flowing much faster than cold oil',
          'Water wicking up a paper towel or rising inside a thin glass straw',
        ],
        foundationalTerms: [
          {
            termFa: 'شرط عدم لغزش (No-Slip Condition)',
            termEn: 'No-Slip Condition',
            defFa: 'لایه سیال چسبیده به دیوار جامد، دقیقاً هم‌سرعت با خود دیوار حرکت می‌کند (روی دیوار ثابت، $u = 0$).',
            defEn: 'Fluid directly adjacent to a solid wall matches the wall velocity identically ($u = 0$ at a stationary wall).',
          },
        ],
        mathPhysicsPrereqsFa: ['فصل ۱ (واحدهای SI)', 'مشتق یک‌متغیره', 'مفهوم دمای کلوین'],
        mathPhysicsPrereqsEn: ['Chapter 1 SI units', 'Single-variable derivatives', 'Kelvin temperature scale'],
        civilBranchesConnectionFa: 'مستقیماً پایه تحلیل جریان لزج در لوله (ف۹)، کاویتاسیون پمپ (ف۱۰)، مویینگی خاک (CE-300) و کارایی بتن تازه (CE-500) است.',
        civilBranchesConnectionEn: 'Directly supports viscous pipe flow (Ch. 9), pump NPSH (Ch. 10), soil capillarity (CE-300), and concrete workability (CE-500).',
        toolsAndSoftwareFa: ['جداول خواص آب بر حسب دما ($0$ تا $100^\\circ\\text{C}$) در Excel/Python'],
        toolsAndSoftwareEn: ['Temperature-indexed water property tables ($0\\text{–}100^\\circ\\text{C}$) in Excel/Python'],
        lessonRoadmapFa: [
          'گام ۱: چگالی، وزن مخصوص، $SG$ و گاز کامل',
          'گام ۲: قانون لزجت نیوتن، اثر دما و سیالات غیرنیوتنی عمران',
          'گام ۳: مدول حجمی، فشار بخار/کاویتاسیون و صعود مویینگی',
        ],
        lessonRoadmapEn: [
          'Step 1: Density, specific weight, $SG$, and ideal gas law',
          'Step 2: Viscosity, temperature trends, and civil non-Newtonian fluids',
          'Step 3: Bulk modulus, vapor pressure/cavitation, and capillarity',
        ],
        readinessQuestions: [
          {
            id: 'fm02_rq1',
            qFa: 'با افزایش دمای آب از $5^\\circ\\text{C}$ به $25^\\circ\\text{C}$، لزجت دینامیکی آن چه تغییری می‌کند؟',
            qEn: 'As water warms from $5^\\circ\\text{C}$ to $25^\\circ\\text{C}$, how does its dynamic viscosity change?',
            optionsFa: ['افزایش می‌یابد', 'کاهش محسوسی می‌یابد', 'ثابت می‌ماند'],
            optionsEn: ['Increases', 'Decreases noticeably', 'Remains constant'],
            correctIndex: 1,
            explanationFa: 'در مایعات، افزایش دما پیوندهای چسبندگی بین‌مولکولی را تضعیف کرده و لزجت را حدود ۴۰٪ در این بازه کاهش می‌دهد.',
            explanationEn: 'Higher temperature weakens liquid intermolecular cohesion, dropping water viscosity by ~40% across $5\\text{–}25^\\circ\\text{C}$.',
          },
          {
            id: 'fm02_rq2',
            qFa: 'اگر قطر لوله شیشه‌ای پیزومتر دو برابر شود، ارتفاع صعود مویینگی آب چگونه تغییر می‌کند؟',
            qEn: 'If a glass piezometer diameter doubles, how does capillary rise change?',
            optionsFa: ['دو برابر می‌شود', 'نصف می‌شود', 'چهار برابر می‌شود'],
            optionsEn: ['Doubles', 'Halves', 'Quadruples'],
            correctIndex: 1,
            explanationFa: 'بر اساس $h_c = 4\\sigma\\cos\\theta/(\\gamma D)$، صعود مویینگی با قطر $D$ نسبت عکس دارد.',
            explanationEn: 'Since $h_c \\propto 1/D$, doubling the bore cuts capillary rise in half.',
          },
        ],
      },
      physicalInterpretationFa:
        'لزجت مانند اصطکاک داخلی میان ورقه‌های لغزنده آب است که انرژی مکانیکی جریان را به گرما تبدیل می‌کند؛ در حالی که کشش سطحی مانند یک غشای کشسان نامرئی روی سطح آب عمل می‌کند که فقط در ابعاد میلی‌متری (پیزومتر، منافذ خاک) بر نیروی گرانش غلبه می‌کند.',
      physicalInterpretationEn:
        'Viscosity acts as internal friction between sliding fluid layers converting mechanical head into heat, while surface tension acts like a taut membrane that only rivals gravity at millimeter-scale pores and tubes.',
      methodComparisonFa:
        'در جریان‌های پایای آب، فرض سیال نیوتنی و تراکم‌ناپذیر ($E_v \\to \\infty$) دقت مهندسی فوق‌العاده‌ای دارد؛ اما به محض ورود به بتن تازه/دوغاب باید مدل بینگهام ($\\tau = \\tau_y + \\mu_p du/dy$) و در بستن آنی شیر باید تراکم‌پذیری آب ($E_v$) را وارد محاسبات کرد.',
      methodComparisonEn:
        'Steady water flows are accurately treated as Newtonian and incompressible, whereas pumped fresh concrete requires Bingham plasticity and rapid valve closure requires finite bulk modulus $E_v$.',
      formulaDetails: [
        {
          formulaIndex: 0,
          derivationFa: 'از آزمایش دو صفحه موازی (کوئت)، نیروی برشی واحد سطح $\\tau$ با نرخ کرنش زاویه‌ای $d\\theta/dt = du/dy$ نسبت مستقیم دارد و ضریب تناسب آن خاصیت ذاتی سیال یعنی $\\mu$ است.',
          derivationEn: 'In parallel-plate Couette shear, shear stress is proportional to angular strain rate $d\\theta/dt = du/dy$, defining dynamic viscosity $\\mu$.',
          assumptionsFa: ['سیال نیوتنی با دمای یکنواخت', 'شرط عدم لغزش در هر دو دیواره و جریان آرام'],
          assumptionsEn: ['Isothermal Newtonian fluid', 'No-slip walls and laminar linear profile'],
          limitationsFa: ['در جریان آشفته یا سیالات غیرنیوتنی (بتن تازه، دوغاب)، رابطه خطی ساده کافی نیست.'],
          limitationsEn: ['Turbulent flows add eddy viscosity, and non-Newtonian slurries require nonlinear constitutive models.'],
          standardBasis: 'Çengel 5e §2-6 · Munson 9e §1.6',
        },
        {
          formulaIndex: 2,
          derivationFa: 'از تعادل قائم ستون آب بالاآمده در لوله استوانه‌ای: مؤلفه قائم نیروی کشش سطحی پیرامون محیط ($\\pi D \\sigma \\cos\\theta$) برابر وزن ستون مایع ($\\gamma \\frac{\\pi D^2}{4} h_c$) است که پس از ساده‌سازی به $h_c = 4\\sigma\\cos\\theta/(\\gamma D)$ می‌رسد.',
          derivationEn: 'Equating upward surface-tension perimeter force $\\pi D \\sigma \\cos\\theta$ to liquid column weight $\\gamma(\\pi D^2/4)h_c$ directly yields $h_c = 4\\sigma\\cos\\theta/(\\gamma D)$.',
          assumptionsFa: ['لوله استوانه‌ای با قطر کوچک و منیسک کروی', 'سیال خالص با زاویه تماس معلوم $\\theta$'],
          assumptionsEn: ['Small circular bore with spherical meniscus', 'Clean liquid with known contact angle $\\theta$'],
          limitationsFa: ['آلودگی سطح شیشه یا چربی آب می‌تواند $\\sigma$ و $\\theta$ را به‌شدت تغییر دهد.'],
          limitationsEn: ['Surface contaminants or glass grime strongly alter $\\sigma$ and contact angle $\\theta$.'],
          standardBasis: 'Munson 9e §1.9 · White 9e §1.7',
        },
      ],
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'سطح ۱ — مثال مفهومی',
          levelEn: 'Level 1 — Conceptual Example',
          standardBasisFa: 'اثر دما بر لزجت آب و هوا (Çengel 5e §2-6)',
          standardBasisEn: 'Temperature Dependence of Viscosity (Çengel 5e §2-6)',
          titleFa: 'چرا افت هد و توان اختلاط تصفیه‌خانه آب در زمستان ($5^\\circ\\text{C}$) بیشتر از تابستان ($25^\\circ\\text{C}$) است؟',
          titleEn: 'Why Winter Water ($5^\\circ\\text{C}$) Raises Mixing Power Compared to Summer ($25^\\circ\\text{C}$)',
          givenFa:
            '(داده آموزشی فرضی) برای آب شیرین، در $5^\\circ\\text{C}$ داریم $\\nu_5 = 1.519 \\times 10^{-6}\\;\\text{m}^2/\\text{s}$ و در $25^\\circ\\text{C}$ داریم $\\nu_{25} = 0.893 \\times 10^{-6}\\;\\text{m}^2/\\text{s}$. نسبت لزجت زمستان به تابستان را محاسبه و پیامد عمرانی آن را تفسیر کنید.',
          givenEn:
            '(Hypothetical data) Water has $\\nu_5 = 1.519 \\times 10^{-6}\\;\\text{m}^2/\\text{s}$ at $5^\\circ\\text{C}$ and $\\nu_{25} = 0.893 \\times 10^{-6}\\;\\text{m}^2/\\text{s}$ at $25^\\circ\\text{C}$. Compare them and interpret the civil impact.',
          assumptionsFa: ['چگالی آب در این بازه تقریباً ثابت ($\\approx 1000\\;\\text{kg/m}^3$) است'],
          assumptionsEn: ['Water density varies by less than $0.3\\%$ over this range'],
          steps: [
            {
              fa: 'گام ۱ — محاسبه نسبت لزجت زمستان به تابستان:',
              en: 'Step 1 — Compute winter-to-summer viscosity ratio:',
              latex: '\\frac{\\nu_{5^\\circ\\text{C}}}{\\nu_{25^\\circ\\text{C}}} = \\frac{1.519}{0.893} = 1.70',
            },
            {
              fa: 'گام ۲ — تفسیر مهندسی: آب $5^\\circ\\text{C}$ حدود ۷۰٪ چسبنده‌تر است؛ بنابراین در ته‌نشینی ذرات (قانون استوکس) سرعت ته‌نشینی کاهش می‌یابد و در لوله‌ها عدد رینولدز پایین‌تر آمده و ضریب اصطکاک بالاتر می‌رود.',
              en: 'Step 2 — Engineering impact: cold winter water is 70% more viscous, slowing clarifier particle settling and lowering Reynolds numbers in pipes.',
            },
          ],
          answerFa: 'لزجت آب زمستانی ۷۰٪ بیشتر از تابستانی است؛ بنابراین طراحی صافی شنی، حوضچه ته‌نشینی و همزن باید برای دمای سرد زمستان کنترل شود.',
          answerEn: 'Winter water is 70% more viscous, making cold-weather conditions govern clarifier settling and mixer power design.',
        },
        {
          level: 'intermediate',
          levelFa: 'سطح ۲ — مثال چندمرحله‌ای عمران (پیزومتر و کاویتاسیون)',
          levelEn: 'Level 2 — Multi-Step Civil Example (Piezometer & Cavitation)',
          standardBasisFa: 'طراحی پیزومتر آزمایشگاهی و بررسی کاویتاسیون (Munson 9e §1.8–1.9)',
          standardBasisEn: 'Lab Piezometer Sizing & Cavitation Check (Munson 9e §1.8–1.9)',
          titleFa: 'تعیین حداقل قطر پیزومتر شیشه‌ای و بررسی وقوع کاویتاسیون در خط مکش پمپ در ارتفاع',
          titleEn: 'Minimum Glass Piezometer Bore & High-Altitude Pump Suction Cavitation Check',
          givenFa:
            '(داده آموزشی فرضی) (الف) حداقل قطر داخلی لوله شیشه‌ای پیزومتر برای آب تمیز $20^\\circ\\text{C}$ ($\\sigma = 0.0728\\;\\text{N/m}$، $\\gamma = 9790\\;\\text{N/m}^3$، $\\theta = 0^\\circ$) چقدر باشد تا خطای مویینگی از $2.0\\;\\text{mm}$ بیشتر نشود؟ (ب) در شهری کوهستانی با فشار اتمسفر $p_{\\text{atm}} = 95.0\\;\\text{kPa}$ و آب $30^\\circ\\text{C}$ ($p_v = 4.25\\;\\text{kPa abs}$)، اگر فشار گیج مکش پمپ برابر $-92.0\\;\\text{kPa}$ باشد، آیا کاویتاسیون رخ می‌دهد؟',
          givenEn:
            '(Hypothetical data) (a) Find the minimum glass piezometer bore so capillary rise of $20^\\circ\\text{C}$ water ($\\sigma = 0.0728\\;\\text{N/m}$, $\\gamma = 9790\\;\\text{N/m}^3$, $\\theta = 0^\\circ$) stays $\\le 2.0\\;\\text{mm}$. (b) At $p_{\\text{atm}} = 95.0\\;\\text{kPa}$ and $30^\\circ\\text{C}$ ($p_v = 4.25\\;\\text{kPa abs}$), does a pump suction gauge reading of $-92.0\\;\\text{kPa}$ cavitate?',
          assumptionsFa: ['شیشه کاملاً تمیز ($\\theta = 0^\\circ$)', 'بررسی کاویتاسیون منحصراً بر مبنای فشار مطلق انجام می‌شود'],
          assumptionsEn: ['Clean glass surface ($\\theta = 0^\\circ$)', 'Cavitation checked strictly in absolute pressure'],
          steps: [
            {
              fa: 'گام ۱ — حل رابطه مویینگی برای حداقل قطر $D_{\\min}$ ($h_c = 0.002\\;\\text{m}$):',
              en: 'Step 1 — Solve capillary equation for $D_{\\min}$ at $h_c = 0.002\\;\\text{m}$:',
              latex: 'D_{\\min} = \\frac{4\\sigma\\cos\\theta}{\\gamma\\,h_c} = \\frac{4(0.0728)(1)}{9790 \\times 0.002} = 0.01487\\;\\text{m} = 14.9\\;\\text{mm}',
            },
            {
              fa: 'گام ۲ — محاسبه فشار مطلق در دهانه مکش پمپ و مقایسه با فشار بخار $p_v$:',
              en: 'Step 2 — Convert suction gauge pressure to absolute pressure and compare with $p_v$:',
              latex: 'p_{\\text{abs}} = p_{\\text{atm}} + p_{\\text{gauge}} = 95.0 + (-92.0) = 3.0\\;\\text{kPa (abs)} < p_v = 4.25\\;\\text{kPa (abs)}',
            },
          ],
          answerFa: '(الف) حداقل قطر پیزومتر باید $D \\ge 15\\;\\text{mm}$ باشد. (ب) چون فشار مطلق ($3.0\\;\\text{kPa}$) کمتر از فشار بخار ($4.25\\;\\text{kPa}$) است، **کاویتاسیون قطعاً رخ می‌دهد** و باید تراز نصب پمپ پایین‌تر آورده شود.',
          answerEn: '(a) Choose $D \\ge 15\\;\\text{mm}$. (b) Since $p_{\\text{abs}} = 3.0\\;\\text{kPa} < p_v = 4.25\\;\\text{kPa}$, **cavitation definitely occurs** and the pump must be lowered.',
        },
        {
          level: 'advanced',
          levelFa: 'سطح ۳ — مثال چالشی (مدول حجمی و سرعت موج صوتی)',
          levelEn: 'Level 3 — Challenging Example (Bulk Modulus & Acoustic Speed)',
          standardBasisFa: 'تراکم‌پذیری آب در آزمون هیدرواستاتیک مخزن صلب (White 9e §1.7)',
          standardBasisEn: 'Water Compressibility in Hydrostatic Pressure Testing (White 9e §1.7)',
          titleFa: 'حجم آب اضافی موردنیاز در آزمون فشار مخزن صلب و محاسبه سرعت موج فشار',
          titleEn: 'Makeup Water Volume in a Rigid Hydrostatic Pressure Test & Wave Speed',
          givenFa:
            '(داده آموزشی فرضی) یک مخزن فولادی صلب به حجم $V_0 = 4.00\\;\\text{m}^3$ کاملاً پر از آب $20^\\circ\\text{C}$ ($\\rho = 998\\;\\text{kg/m}^3$، $E_v = 2.20\\;\\text{GPa}$) است. برای بالا بردن فشار داخلی به اندازه $\\Delta p = 5.5\\;\\text{MPa}$ در آزمون هیدرواستاتیک، (الف) آب داخل مخزن چند لیتر فشرده می‌شود و (ب) سرعت انتشار موج فشار در آب نامحدود چقدر است؟',
          givenEn:
            '(Hypothetical data) A rigid $4.00\\;\\text{m}^3$ vessel filled with $20^\\circ\\text{C}$ water ($\\rho = 998\\;\\text{kg/m}^3$, $E_v = 2.20\\;\\text{GPa}$) is pressurized by $\\Delta p = 5.5\\;\\text{MPa}$. Find (a) volume compression in liters and (b) unconfined acoustic wave speed $c$.',
          assumptionsFa: ['تغییرشکل جداره فولادی مخزن در این برآورد مقدماتی ناچیز فرض شده است', '$E_v$ در این بازه فشار ثابت است'],
          assumptionsEn: ['Rigid vessel wall', 'Constant $E_v$ over the test pressure range'],
          steps: [
            {
              fa: 'گام ۱ — محاسبه کرنش حجمی نسبی و تغییر حجم $\\Delta V$ ($E_v = 2200\\;\\text{MPa}$):',
              en: 'Step 1 — Compute volumetric strain and compression $\\Delta V$:',
              latex: '\\frac{\\Delta V}{V_0} = -\\frac{\\Delta p}{E_v} = -\\frac{5.5}{2200} = -0.0025 \\implies \\Delta V = -0.0025 \\times 4.00 = -0.010\\;\\text{m}^3 = -10.0\\;\\text{L}',
            },
            {
              fa: 'گام ۲ — محاسبه سرعت موج صوتی در آب نامحدود:',
              en: 'Step 2 — Compute acoustic wave speed $c$:',
              latex: 'c = \\sqrt{\\frac{E_v}{\\rho}} = \\sqrt{\\frac{2.20 \\times 10^9}{998}} = 1485\\;\\text{m/s}',
            },
          ],
          answerFa: 'با وجود فشار عظیم $55\\;\\text{bar}$، آب تنها $0.25\\%$ یعنی $10.0\\;\\text{L}$ فشرده می‌شود (تأیید اعتبار فرض تراکم‌ناپذیری در جریان پایا)، اما سرعت موج فشار $1485\\;\\text{m/s}$ است (مبنای تحلیل ضربه قوچ در درس CE-802).',
          answerEn: 'Even at $55\\;\\text{bar}$, water compresses by only $0.25\\%$ ($10.0\\;\\text{L}$), confirming steady incompressibility while establishing acoustic speed $c = 1485\\;\\text{m/s}$ for CE-802 surge analysis.',
        },
      ],
      caseStudies: [
        {
          id: 'fm02_case_cavitation_pump',
          titleFa: 'مطالعه موردی فرضی: حفره‌زایی (کاویتاسیون) در ایستگاه پمپاژ آب خام در دمای تابستانی',
          titleEn: 'Hypothetical Case Study: Summer Cavitation in a Raw-Water Intake Pump',
          contextFa: 'ایستگاه پمپاژ در ارتفاع $1500\\;\\text{m}$ از سطح دریا با آب تابستانی $30^\\circ\\text{C}$ (داده آموزشی فرضی).',
          contextEn: 'Raw-water pump station at $1500\\;\\text{m}$ elevation pumping $30^\\circ\\text{C}$ summer water (hypothetical data).',
          isHypothetical: true,
          standardBasis: 'Hydraulic Institute NPSH Basics · Çengel 5e §2-3',
          problemFa:
            'پمپی که در زمستان ($10^\\circ\\text{C}$، $p_v = 1.23\\;\\text{kPa}$) بی‌صدا کار می‌کرد، در تابستان دچار صدای تق‌تق شدید (شبیه عبور شن) و خوردگی لبه‌های پروانه شد.',
          problemEn:
            'A pump that ran quietly in winter ($10^\\circ\\text{C}$, $p_v = 1.23\\;\\text{kPa}$) developed gravel-like rattling noise and impeller pitting in summer.',
          solutionSummaryFa:
            'ترکیب فشار اتمسفر پایین ارتفاع $1500\\;\\text{m}$ ($p_{\\text{atm}} \\approx 84.6\\;\\text{kPa}$) با افزایش ۳.۵ برابری فشار بخار در $30^\\circ\\text{C}$ ($p_v = 4.25\\;\\text{kPa}$) و افت لوله مکش، فشار مطلق چشم پروانه را به زیر $p_v$ رساند. با کاهش ارتفاع مکش و بزرگ‌تر کردن قطر لوله مکش، مشکل برطرف شد.',
          solutionSummaryEn:
            'Lower high-altitude atmospheric pressure ($84.6\\;\\text{kPa}$) combined with 3.5× higher summer $p_v$ pushed impeller-eye pressure below $p_v$. Lowering the pump centerline and upsizing the suction pipe resolved the issue.',
          lessonsLearnedFa: [
            'طراحی خط مکش پمپ باید همواره برای «گرم‌ترین دمای آب» و «کمترین فشار اتمسفر محل» انجام شود.',
            'طراحی تفصیلی NPSH و انتخاب صنعتی پمپ در فصل ۱۰ و درس هیدرولیک (CE-802) پیگیری می‌شود.',
          ],
          lessonsLearnedEn: [
            'Always check pump suction under warmest water temperature and local site atmospheric pressure.',
            'Full NPSH and industrial pump selection follow in Chapter 10 and Hydraulics (CE-802).',
          ],
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'fm02_wt_1',
          level: 'basic',
          titleFa: 'حل تعاملی گام‌به‌گام: لزجت سینماتیکی و تشخیص کاویتاسیون',
          titleEn: 'Interactive Walkthrough: Kinematic Viscosity & Cavitation Check',
          contextFa: '(داده آموزشی فرضی) روغنی دارای $SG = 0.85$ و لزجت دینامیکی $\\mu = 0.17\\;\\text{Pa}\\cdot\\text{s}$ است. سپس وضعیت کاویتاسیون آب $30^\\circ\\text{C}$ ($p_v = 4.25\\;\\text{kPa abs}$) را بسنجید.',
          contextEn: '(Hypothetical data) An oil has $SG = 0.85$ and $\\mu = 0.17\\;\\text{Pa}\\cdot\\text{s}$. Then evaluate cavitation of $30^\\circ\\text{C}$ water ($p_v = 4.25\\;\\text{kPa abs}$).',
          steps: [
            {
              id: 'fm02_wt_s1',
              promptFa: 'گام ۱: لزجت سینماتیکی روغن $\\nu = \\mu / \\rho$ را بر حسب $10^{-4}\\;\\text{m}^2/\\text{s}$ محاسبه کنید (فقط ضریب را وارد کنید).',
              promptEn: 'Step 1: Find $\\nu = \\mu / \\rho$ in units of $10^{-4}\\;\\text{m}^2/\\text{s}$ (enter the coefficient only).',
              inputType: 'number',
              unit: '×10⁻⁴ m²/s',
              expectedNumber: 2.0,
              tolerance: 0.05,
              hintFa: 'ابتدا $\\rho = SG \\times 1000 = 850\\;\\text{kg/m}^3$ و سپس $\\nu = 0.17 / 850$ را حساب کنید.',
              hintEn: 'Compute $\\rho = 0.85 \\times 1000 = 850\\;\\text{kg/m}^3$, then divide $0.17 / 850$.',
              simplerExampleFa: 'برای $\\mu = 0.10\\;\\text{Pa}\\cdot\\text{s}$ و $\\rho = 1000\\;\\text{kg/m}^3$ داریم $\\nu = 1.0 \\times 10^{-4}\\;\\text{m}^2/\\text{s}$.',
              simplerExampleEn: 'For $\\mu = 0.10$ and $\\rho = 1000$, $\\nu = 1.0 \\times 10^{-4}\\;\\text{m}^2/\\text{s}$.',
              deeperNoteFa: 'لزجت سینماتیکی مستقیماً در مخرج عدد رینولدز ($Re = VD/\\nu$) ظاهر می‌شود.',
              deeperNoteEn: 'Kinematic viscosity enters directly in the denominator of the Reynolds number ($Re = VD/\\nu$).',
              remedialNoteFa: '$0.17 / 850 = 0.00020 = 2.0 \\times 10^{-4}\\;\\text{m}^2/\\text{s}$.',
              remedialNoteEn: '$0.17 / 850 = 0.00020 = 2.0 \\times 10^{-4}\\;\\text{m}^2/\\text{s}$.',
              misconceptions: [
                {
                  matchRange: [0.19, 0.21],
                  feedbackFa: 'به نظر می‌رسد به جای تقسیم بر $850\\;\\text{kg/m}^3$، بر $SG = 0.85$ تقسیم کرده‌اید!',
                  feedbackEn: 'You divided by $SG = 0.85$ instead of density $\\rho = 850\\;\\text{kg/m}^3$.',
                },
              ],
              solutionFa: '$\\rho = 850\\;\\text{kg/m}^3 \\implies \\nu = 0.17 / 850 = 2.0 \\times 10^{-4}\\;\\text{m}^2/\\text{s}$.',
              solutionEn: '$\\rho = 850\\;\\text{kg/m}^3 \\implies \\nu = 2.0 \\times 10^{-4}\\;\\text{m}^2/\\text{s}$.',
              solutionLatex: '\\nu = \\frac{0.17}{850} = 2.0 \\times 10^{-4}\\;\\text{m}^2/\\text{s}',
            },
            {
              id: 'fm02_wt_s2',
              promptFa: 'گام ۲: اگر $p_{\\text{atm}} = 95\\;\\text{kPa}$ و فشار گیج لوله مکش آب $30^\\circ\\text{C}$ برابر $-92\\;\\text{kPa}$ باشد، وضعیت کاویتاسیون چیست؟',
              promptEn: 'Step 2: With $p_{\\text{atm}} = 95\\;\\text{kPa}$ and gauge pressure $-92\\;\\text{kPa}$ in $30^\\circ\\text{C}$ water ($p_v = 4.25\\;\\text{kPa abs}$), what happens?',
              inputType: 'choice',
              optionsFa: [
                'کاویتاسیون رخ نمی‌دهد چون فشار مطلق مثبت است',
                'کاویتاسیون رخ می‌دهد چون فشار مطلق ($3.0\\;\\text{kPa}$) کمتر از $p_v = 4.25\\;\\text{kPa}$ است',
                'کاویتاسیون فقط وقتی رخ می‌دهد که فشار مطلق صفر شود',
              ],
              optionsEn: [
                'No cavitation because absolute pressure is positive',
                'Cavitation occurs because $p_{\\text{abs}} = 3.0\\;\\text{kPa} < p_v = 4.25\\;\\text{kPa}$',
                'Cavitation only occurs at zero absolute pressure',
              ],
              correctIndex: 1,
              hintFa: 'ابتدا فشار مطلق را با جمع $p_{\\text{atm}} + p_{\\text{gauge}}$ بیابید و با $4.25\\;\\text{kPa}$ بسنجید.',
              hintEn: 'Compute $p_{\\text{abs}} = p_{\\text{atm}} + p_{\\text{gauge}}$ and compare against $4.25\\;\\text{kPa}$.',
              simplerExampleFa: 'آب در $30^\\circ\\text{C}$ به محض رسیدن فشار مطلق به $4.25\\;\\text{kPa}$ می‌جوشد.',
              simplerExampleEn: 'Water at $30^\\circ\\text{C}$ boils as soon as absolute pressure reaches $4.25\\;\\text{kPa}$.',
              deeperNoteFa: 'حتی فشار مطلق مثبت $3\\;\\text{kPa}$ برای آب $30^\\circ\\text{C}$ کافی نیست و بخارسازی شدید ایجاد می‌کند.',
              deeperNoteEn: 'Even positive $3\\;\\text{kPa (abs)}$ triggers intense vaporization in $30^\\circ\\text{C}$ water.',
              remedialNoteFa: 'معیار کاویتاسیون $p_{\\text{abs}} \\le p_v(T)$ است نه صفر شدن فشار.',
              remedialNoteEn: 'The cavitation criterion is $p_{\\text{abs}} \\le p_v(T)$, not zero pressure.',
              misconceptions: [],
              solutionFa: '$p_{\\text{abs}} = 95 - 92 = 3.0\\;\\text{kPa} < 4.25\\;\\text{kPa} \\implies$ کاویتاسیون رخ می‌دهد.',
              solutionEn: '$p_{\\text{abs}} = 3.0\\;\\text{kPa} < 4.25\\;\\text{kPa} \\implies$ cavitation occurs.',
              solutionLatex: 'p_{\\text{abs}} = 95 - 92 = 3.0\\;\\text{kPa} < p_v = 4.25\\;\\text{kPa}',
            },
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'fm02_te_1',
          category: 'conceptual',
          categoryFa: 'مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا بتن تازه و خمیر سیمان را به‌عنوان سیال «پلاستیک بینگهام» و نه سیال نیوتنی مدل‌سازی می‌کنند؟',
          questionEn: 'Why are fresh concrete and cement grout modeled as Bingham plastics rather than Newtonian fluids?',
          solutionFa: 'به دلیل اصطکاک داخلی سنگدانه‌ها و چسبندگی خمیر، تا زمانی که تنش برشی اعمال‌شده (مثلاً توسط ویبراتور یا فشار پمپ) از تنش تسلیم $\\tau_y$ عبور نکند، مخلوط جاری نمی‌شود ($\\tau = \\tau_y + \\mu_p du/dy$).',
          solutionEn: 'Internal aggregate interlock and paste cohesion impose a finite yield stress $\\tau_y$ that must be exceeded (e.g., via vibration or pumping) before flow begins.',
        },
        {
          id: 'fm02_te_2',
          category: 'numerical',
          categoryFa: 'محاسباتی',
          categoryEn: 'Numerical',
          questionFa: '(داده آموزشی فرضی) چگالی هوا در فشار مطلق $101.3\\;\\text{kPa}$ و دمای $20^\\circ\\text{C}$ ($R_{\\text{air}} = 287\\;\\text{J/(kg}\\cdot\\text{K)}$) چقدر است؟',
          questionEn: '(Hypothetical data) Compute air density at $p = 101.3\\;\\text{kPa (abs)}$ and $20^\\circ\\text{C}$ ($R_{\\text{air}} = 287\\;\\text{J/(kg}\\cdot\\text{K)}$).',
          solutionFa: 'با تبدیل دما به کلوین ($T = 293.15\\;\\text{K}$) و فشار به پاسکال ($101{,}300\\;\\text{Pa}$) داریم: $\\rho = p/(RT) = 101{,}300 / (287 \\times 293.15) = 1.204\\;\\text{kg/m}^3$.',
          solutionEn: 'Using $T = 293.15\\;\\text{K}$ and $p = 101{,}300\\;\\text{Pa}$, $\\rho = 1.204\\;\\text{kg/m}^3$.',
          solutionLatex: '\\rho = \\frac{101{,}300}{287 \\times 293.15} = 1.204\\;\\text{kg/m}^3',
        },
        {
          id: 'fm02_te_3',
          category: 'combined',
          categoryFa: 'ترکیبی (تراکم‌پذیری + برش)',
          categoryEn: 'Combined',
          questionFa: '(داده آموزشی فرضی) اگر فشار آب در انتهای یک چاه عمیق به اندازه $11\\;\\text{MPa}$ افزایش یابد ($E_v = 2.20\\;\\text{GPa}$)، چگالی آب چند درصد زیاد می‌شود؟',
          questionEn: '(Hypothetical data) If deep-well water pressure rises by $11\\;\\text{MPa}$ ($E_v = 2.20\\;\\text{GPa}$), by what percentage does water density increase?',
          solutionFa: 'از تعریف مدول حجمی $\\Delta\\rho / \\rho = \\Delta p / E_v = 11 / 2200 = 0.005 = 0.5\\%$ افزایش چگالی داریم.',
          solutionEn: 'From $E_v = \\rho\\,dp/d\\rho$, $\\Delta\\rho/\\rho = 11/2200 = 0.005 = 0.5\\%$.',
          solutionLatex: '\\frac{\\Delta\\rho}{\\rho} = \\frac{\\Delta p}{E_v} = \\frac{11}{2200} = 0.5\\%',
        },
        {
          id: 'fm02_te_4',
          category: 'quiz',
          categoryFa: 'خودسنجی چهارگزینه‌ای',
          categoryEn: 'Self-Check Quiz',
          questionFa: 'در دمای $20^\\circ\\text{C}$، کدام گزاره درباره مقایسه لزجت آب و هوا صحیح است؟',
          questionEn: 'At $20^\\circ\\text{C}$, which statement comparing water and air viscosity is true?',
          optionsFa: [
            'هم $\\mu$ و هم $\\nu$ آب از هوا بزرگ‌تر است',
            '$\\mu$ آب بزرگ‌تر از هواست، اما $\\nu$ هوا حدود ۱۵ برابر بزرگ‌تر از آب است',
            'هر دو برابرند',
            'لزجت هوا با افزایش دما کاهش می‌یابد',
          ],
          optionsEn: [
            'Both $\\mu$ and $\\nu$ are larger for water',
            'Water has larger $\\mu$, while air has ~15× larger $\\nu$',
            'Both are equal',
            'Air viscosity decreases with rising temperature',
          ],
          correctIndex: 1,
          solutionFa: 'گرچه $\\mu_{\\text{water}} \\approx 10^{-3}$ بسیار بزرگ‌تر از $\\mu_{\\text{air}} \\approx 1.8 \\times 10^{-5}$ است، اما چگالی بسیار کمتر هوا باعث می‌شود $\\nu_{\\text{air}} = \\mu/\\rho \\approx 1.5 \\times 10^{-5} \\gg \\nu_{\\text{water}} \\approx 1.0 \\times 10^{-6}\\;\\text{m}^2/\\text{s}$.',
          solutionEn: 'Air’s ~830× lower density makes $\\nu_{\\text{air}} \\approx 1.51 \\times 10^{-5}\\;\\text{m}^2/\\text{s}$, roughly 15× larger than water’s $\\nu$.',
        },
      ],
      glossaryAdditions: [
        { termFa: 'لزجت سینماتیکی', termEn: 'Kinematic Viscosity', symbol: 'ν = μ/ρ', noteFa: 'واحد SI آن $\\text{m}^2/\\text{s}$ است و مستقیماً در عدد رینولدز وارد می‌شود', noteEn: 'SI unit m²/s; directly governs Reynolds number' },
        { termFa: 'کاویتاسیون (حفره‌زایی)', termEn: 'Cavitation', symbol: 'p_abs ≤ p_v', noteFa: 'جوشش سرد و تلاشی حباب‌های بخار در فشار مطلق پایین‌تر از فشار بخار', noteEn: 'Vapor-bubble nucleation and implosion when $p_{\\text{abs}} \\le p_v$' },
        { termFa: 'پلاستیک بینگهام', termEn: 'Bingham Plastic', symbol: 'τ = τ_y + μ_p(du/dy)', noteFa: 'مدل رئولوژیکی بتن تازه و دوغاب سیمان با تنش تسلیم اولیه', noteEn: 'Yield-stress non-Newtonian model for fresh concrete & grout' },
      ],
      bibliographyIds: ['bib_w_cengel_fluids', 'bib_w_munson_fluids', 'bib_w_white_fluids'],
      crossFacultyLinks: [
        {
          facultyId: 'fac08',
          lessonId: 'fm_ch01',
          labelFa: 'فصل ۱: مبانی، پیوستار و واحدهای SI (FM-01)',
          labelEn: 'Chapter 1: Fundamentals & SI Units (FM-01)',
          relationFa: 'پیش‌نیاز مستقیم این فصل در نقشه ۱۴ فصلی مکانیک سیالات',
          relationEn: 'Direct prerequisite chapter in the 14-chapter sequence',
          direction: 'prerequisite',
        },
        {
          facultyId: 'fac08',
          lessonId: 'fm_ch03',
          labelFa: 'فصل ۳: استاتیک سیالات و نیروهای هیدرواستاتیکی (FM-03)',
          labelEn: 'Chapter 3: Fluid Statics & Hydrostatic Forces (FM-03)',
          relationFa: 'گام بعدی: کاربرد $\\gamma$ و $SG$ در مانومتر، دریچه و سد',
          relationEn: 'Next chapter: applying $\\gamma$ and $SG$ to manometers, gates, and dams',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fm02_fc1',
          category: 'formula',
          frontFa: 'رابطه صعود مویینگی در لوله استوانه‌ای به قطر $D$ چیست؟',
          frontEn: 'Formula for capillary rise in a circular tube of diameter $D$?',
          backFa: '$h_c = \\frac{4\\sigma\\cos\\theta}{\\gamma D}$ که با قطر $D$ نسبت عکس دارد.',
          backEn: '$h_c = \\frac{4\\sigma\\cos\\theta}{\\gamma D}$, inversely proportional to bore $D$.',
          latex: 'h_c = \\frac{4\\sigma\\cos\\theta}{\\gamma D}',
        },
        {
          id: 'fm02_fc2',
          category: 'comparison',
          frontFa: 'افزایش دما چه اثری بر لزجت مایع در برابر گاز دارد؟',
          frontEn: 'How does rising temperature affect viscosity in liquids vs. gases?',
          backFa: 'در مایعات لزجت کاهش (تضعیف چسبندگی مولکولی) و در گازها لزجت افزایش (افزایش تبادل مومنتوم مولکولی) می‌یابد.',
          backEn: 'Liquids decrease in viscosity (weaker cohesion), while gases increase (stronger molecular momentum exchange).',
        },
        {
          id: 'fm02_fc3',
          category: 'conceptual',
          frontFa: 'شرط ایمنی در برابر کاویتاسیون چیست؟',
          frontEn: 'What is the safety criterion against cavitation?',
          backFa: 'فشار مطلق در تمام نقاط جریان باید اکیداً بزرگ‌تر از فشار بخار اشباع سیال در همان دما باشد.',
          backEn: 'Local absolute pressure everywhere must remain strictly above saturation vapor pressure $p_v(T)$.',
          latex: 'p_{\\text{abs}} = p_{\\text{atm}} + p_{\\text{gauge}} > p_v(T)',
        },
      ],
      qualityRubric: {
        depth25: 24,
        fromZero20: 19,
        examples15: 15,
        practical15: 14,
        refs10: 10,
        practice10: 10,
        ux5: 5,
      },
    },
  },
};
