import type { StandardUniversityLesson } from './university_lessons_types';

export const FAC08_GROUP_G_LESSONS: Record<string, StandardUniversityLesson> = {
  f8_software_capstone: {
    subtopicId: 'f8_software_capstone',
    facultyId: 'fac08',
    code: 'CE-809',
    titleFa: 'گردش‌کار نرم‌افزارهای تخصصی آب (EPANET، SWMM، HEC-RAS، HEC-HMS، QGIS) و پروژه جامع',
    titleEn: 'Water Engineering Software Workflows (EPANET, SWMM, HEC-RAS, HEC-HMS, QGIS) & Capstones',
    prerequisitesFa: ['هیدرولیک لوله و کانال (CE-802, CE-804)', 'هیدرولوژی و تصفیه (CE-803, CE-806, CE-807)'],
    prerequisitesEn: ['Pipe & open-channel hydraulics', 'Hydrology & treatment fundamentals'],
    learningObjectivesFa: [
      'شناخت زنجیره داده بین نرم‌افزارهای آزاد معتبر: از استخراج مرز حوضه در QGIS تا مدل‌سازی بارش–رواناب HEC-HMS، پروفیل سیل HEC-RAS، شبکه آبرسانی EPANET و رواناب شهری SWMM.',
      'انجام ممیزی دستی مهندسی (Sanity Check) برای کشف خطای واحد، شرط مرزی غلط یا واگرایی عددی مدل.',
      'تدوین دفترچه محاسبات پروژه جامع آبرسانی شهری یا پهنه‌بندی سیلاب همراه با تحلیل حساسیت.',
    ],
    learningObjectivesEn: [
      'Connect open engineering tools cleanly: QGIS DEM delineation -> HEC-HMS runoff -> HEC-RAS river hydraulics / EPANET water distribution / EPA SWMM urban drainage.',
      'Audit numerical software models via independent hand-checks of continuity error, velocities, and boundary conditions.',
      'Produce transparent capstone engineering reports with calibrated inputs and clear assumptions.',
    ],
    introductionFa:
      'نرم‌افزار بدون تسلط بر فیزیک هیدرولیک تنها یک ماشین تولید اعداد پرخطا است. در این درس یاد می‌گیریم چگونه داده‌های توپوگرافی، آب‌شناسی و شبکه لوله را با استاندارد حرفه‌ای وارد نرم‌افزارهای آزاد معتبر EPANET، SWMM، HEC-RAS، HEC-HMS و QGIS کنیم و خروجی‌ها را با محاسبه دستی راستی‌آزمایی نماییم.',
    introductionEn:
      'Software models accelerate hydraulic engineering only when driven by verified catchment inputs and independent continuity checks across QGIS, HEC-HMS, HEC-RAS, EPANET, and SWMM.',
    conceptualExplanationFa: [
      'گردش‌کار استاندارد مدلسازی در ۴ گام تعریف می‌شود: (۱) آماده‌سازی داده و DEM در QGIS، (۲) ساخت هندسه و تخصیص پارامترهای فیزیکی معتبر، (۳) کالیبراسیون و اجرای کنترل پایداری گام زمانی (مثلاً عدد کورانت در SWMM/HEC-RAS و خطای توازن دبی در EPANET)، و (۴) ممیزی خروجی با دست و ابزار ۲۵.',
      'در ارزیابی خطای پیوستگی (Continuity Error) مدل‌های دینامیکی مانند SWMM یا HEC-RAS، مقدار خطای جرمی بالای ۲٪ تا ۵٪ نشانه گام زمانی بیش‌ازحد بزرگ، طول لوله بسیار کوتاه یا ناپایداری شرط مرزی است و نتایج آن مدل غیرقابل اتکا خواهد بود.',
    ],
    conceptualExplanationEn: [
      'A disciplined modeling workflow spans GIS terrain pre-processing, physical parameterization, numerical Courant/continuity verification, and independent hand audits.',
      'Continuity mass-balance errors above 2–5% in SWMM or HEC-RAS signal excessive time steps or unstable boundary conditions.',
    ],
    definitions: [
      { termFa: 'کالیبراسیون و اعتبارسنجی مدل', termEn: 'Model Calibration & Validation', defFa: 'تنظیم پارامترهای نامعین (مانند زبری مانینگ یا CN) روی داده مشاهداتی و سپس آزمون مدل روی رویداد مستقل دیگر.', defEn: 'Tuning uncertain physical parameters against gauged data and testing predictive skill on an independent storm/flow event.' },
      { termFa: 'ممیزی خطای پیوستگی (Continuity Check)', termEn: 'Mass-Balance Continuity Audit', defFa: 'مقایسه مجموع حجم آب ورودی و ذخیره با حجم خروجی در نرم‌افزار جهت اطمینان از عدم خلق یا حذف مصنوعی جرم.', defEn: 'Verifying inflow minus outflow equals change in storage with negligible numerical residual.' },
    ],
    formulas: [
      { nameFa: 'شرط پایداری عددی کورانت (CFL) و توازن جرم مدل', nameEn: 'Courant Stability Criterion (CFL) & Continuity Residual', latex: 'C_r = \\frac{(V + \\sqrt{g y})\\,\\Delta t}{\\Delta x} \\le 1.0,\\qquad \\text{Error\\%} = \\frac{|V_{\\text{in}} - V_{\\text{out}} - \\Delta S|}{V_{\\text{in}}}\\times 100', symbolsFa: '$\\Delta t$: گام زمانی محاسبه، $\\Delta x$: طول بازه/المان کانال، $V_{\\text{in}}, V_{\\text{out}}$: حجم کل ورودی و خروجی.', symbolsEn: '$\\Delta t$: computation time step, $\\Delta x$: reach/conduit spacing, $V$: total volume.' },
    ],
    units: [
      { quantityFa: 'گام زمانی ($\\Delta t$) و عدد کورانت ($C_r$)', quantityEn: 'Time Step & Courant Number', siUnit: 's / dimensionless', noteFa: 'در SWMM موج دینامیکی توصیه می‌شود $C_r \\le 1$ باشد', noteEn: 'Dynamic wave routing prefers $C_r \\le 1$' },
    ],
    workedExample: {
      titleFa: 'کنترل گام زمانی مجاز کورانت (CFL) برای مدل سیلاب شهری EPA SWMM / HEC-RAS',
      titleEn: 'Maximum Stable Time Step via Courant Criterion in SWMM / HEC-RAS',
      givenFa: 'در یک کلکتور یا بازه کانال به طول $\\Delta x = 45\\;\\text{m}$، بیشینه سرعت آب $V = 2.5\\;\\text{m/s}$ و عمق $y = 1.6\\;\\text{m}$ پیش‌بینی شده است. بیشینه گام زمانی $\\Delta t$ برای حفظ $C_r \\le 1.0$ چقدر باید باشد؟',
      givenEn: 'A conduit reach of length $\\Delta x = 45\\;\\text{m}$ sees peak velocity $V = 2.5\\;\\text{m/s}$ at depth $y = 1.6\\;\\text{m}$. Determine maximum $\\Delta t$ for $C_r \\le 1.0$.',
      steps: [
        { fa: 'سرعت موج دینامیکی ($c + V$) با $g = 9.81\\;\\text{m/s}^2$:', en: 'Dynamic wave celerity + flow speed:', latex: 'c = \\sqrt{9.81 \\times 1.6} = 3.96\\;\\text{m/s},\\qquad V + c = 2.5 + 3.96 = 6.46\\;\\text{m/s}' },
        { fa: 'حداکثر گام زمانی پایدار:', en: 'Maximum stable time step:', latex: '\\Delta t_{\\max} = \\frac{45}{6.46} = 6.96\\;\\text{s} \\implies \\text{Select } \\Delta t = 5\\;\\text{s}' },
      ],
      answerFa: 'گام زمانی محاسبه باید حداکثر ۶.۹ ثانیه (عملاً ۵ ثانیه یا کمتر) انتخاب شود تا ناپایداری عددی رخ ندهد.',
      answerEn: 'Choose a routing time step $\\Delta t \\le 5\\;\\text{s}$ to satisfy $C_r \\le 1.0$ cleanly.',
    },
    diagramType: 'water_scs_hydrograph',
    diagramCaptionFa: 'خروجی هیدروگراف مدل‌سازی حوضه و کنترل تطبیق حجم کل و دبی اوج.',
    diagramCaptionEn: 'Simulated catchment flood hydrograph verifying peak flow timing and volume continuity.',
    commonMistakesFa: ['اجرای مدل SWMM یا HEC-RAS با گام زمانی ۳۰ دقیقه‌ای که تمام امواج سیلابی را مستهلک یا واگرا می‌کند.', 'تغییر دادن غیرفیزیکی زبری مانینگ ($n = 0.002$) صرفاً برای هم‌خوانی مصنوعی منحنی مدل.'],
    commonMistakesEn: ['Running dynamic urban conduits at coarse multi-minute time steps without Courant checks.', 'Forcing unphysical Manning roughness values just to fit noisy gauge peaks.'],
    practicalNotesFa: ['برای ممیزی نتایج تک‌کانال، تک‌لوله و حوضچه آرامش پیش از ساخت مدل شبکه‌ای از ۵ حالت ابزار ۲۵ استفاده کنید.'],
    practicalNotesEn: ['Always sanity-check individual reaches and pipes in Tool #25 before trusting full network runs.'],
    exercises: [
      {
        id: 'f8_ex_sw1',
        questionFa: 'در یک اجرای SWMM حجم کل ورودی باران و جریان بالادست برابر $42{,}000\\;\\text{m}^3$، حجم خروجی $39{,}500\\;\\text{m}^3$ و افزایش ذخیره نهایی $1{,}800\\;\\text{m}^3$ گزارش شده است. خطای پیوستگی چند درصد است؟',
        questionEn: 'A SWMM simulation reports $42{,}000\\;\\text{m}^3$ inflow, $39{,}500\\;\\text{m}^3$ outflow, and $1{,}800\\;\\text{m}^3$ storage gain. Compute continuity error %.',
        solutionFa: 'باقیمانده توازن جرم برابر $|42000 - 39500 - 1800| = 700\\;\\text{m}^3$ است که نسبت به ورودی معادل $1.67\\%$ (قابل قبول، زیر ۲٪) می‌شود.',
        solutionEn: 'Mass residual is $700\\;\\text{m}^3$, giving a $1.67\\%$ continuity error (acceptable below 2%).',
        solutionLatex: '\\text{Error} = \\frac{700}{42{,}000}\\times 100 = 1.67\\%',
      },
    ],
    summaryFa: 'مدل‌سازی حرفه‌ای آب نیازمند پیوند تمیز QGIS تا EPANET/SWMM/HEC-RAS/HMS همراه با ممیزی کورانت و پیوستگی است.',
    summaryEn: 'Reliable water modeling integrates QGIS, HEC-HMS, HEC-RAS, EPANET, and SWMM with rigorous Courant and continuity audits.',
    references: ['US EPA EPANET 2.2 & SWMM Manuals; USACE HEC-RAS & HEC-HMS Manuals; QGIS Docs.'],
    recommendedCalcId: 'water_env_lab',
    recommendedWaterMode: 'pipe_hydraulics',
    academicExt: {
      lastReviewedDate: '2026-12-15',
      reviewStatus: 'draft',
      version: '0.8-phase3',
      waterGroupId: 'group_g',
      authorFa: 'کمیته تدوین دانشکده آب و محیط‌زیست',
      authorEn: 'Water & Environmental Faculty Curriculum Board',
      standardDisclaimerFa: 'پیش‌نویس ساختاریافته فاز ۳؛ تمرین‌های گام‌به‌گام EPANET و پروژه‌های جامع شهری در فاز ۵–۶ اضافه می‌شوند.',
      standardDisclaimerEn: 'Phase 3 structured draft; full step-by-step EPANET/SWMM/HEC-RAS capstones arrive in Phases 5–6.',
      bibliographyIds: ['bib_w_epa_epanet', 'bib_w_epa_swmm', 'bib_w_usace_hecras', 'bib_w_usace_hechms', 'bib_w_qgis'],
      crossFacultyLinks: [
        {
          facultyId: 'fac09',
          lessonId: 'f9_photogram',
          labelFa: 'مبانی GIS و سنجش از دور در دانشکده ژئوماتیک',
          labelEn: 'GIS & Remote Sensing Basics in Geomatics',
          relationFa: 'آماده‌سازی لایه‌های DEM، مختصات UTM و کاربری اراضی برای مدل‌های آب.',
          relationEn: 'Provides DEM, UTM projection, and land-cover layers for hydrologic models.',
          direction: 'prerequisite',
        },
      ],
    },
  },
};
