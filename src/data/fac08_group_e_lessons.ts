import type { StandardUniversityLesson } from './university_lessons_types';

export const FAC08_GROUP_E_LESSONS: Record<string, StandardUniversityLesson> = {
  f8_ww_treat: {
    subtopicId: 'f8_ww_treat',
    facultyId: 'fac08',
    code: 'CE-807',
    titleFa: 'تصفیه فاضلاب و مهندسی محیط‌زیست: بیوشیمی BOD/COD، لجن فعال و مدل اکسیژن استریتر–فلپس',
    titleEn: 'Wastewater Treatment & Environmental Engineering: BOD Kinetics, Activated Sludge & Streeter–Phelps DO Sag',
    prerequisitesFa: ['هیدرولیک و تصفیه آب (CE-806)', 'معادلات دیفرانسیل خطی مرتبه اول'],
    prerequisitesEn: ['Water hydraulics & treatment', '1st-order kinetic ODEs'],
    learningObjectivesFa: [
      'تمایز میان اکسیژن‌خواهی بیوشیمیایی ۵روزه ($\\text{BOD}_5$)، $\\text{BOD}$ نهایی ($L_0$) و $\\text{COD}$ و تبدیل آن‌ها با ثابت $k$.',
      'درک فرآیند بیولوژیکی لجن فعال (حوض هوادهی + ته‌نشینی ثانویه + برگشت لجن $RAS$) و سن لجن ($MCRT$).',
      'تحلیل خودپالایی رودخانه با معادله استریتر–فلپس برای یافتن زمان بحرانی ($t_c$) و حداقل اکسیژن محلول ($\\text{DO}_{\\min}$).',
    ],
    learningObjectivesEn: [
      'Convert 5-day Biochemical Oxygen Demand ($\\text{BOD}_5$) into ultimate carbonaceous oxygen demand $L_0$.',
      'Explain secondary activated sludge aeration basins, sludge age ($\\theta_c$), and F/M ratios.',
      'Solve the Streeter–Phelps dissolved oxygen sag curve for critical time $t_c$ and minimum river DO.',
    ],
    introductionFa:
      'تخلیه مستقیم فاضلاب خام به رودخانه‌ها اکسیژن محلول آب ($DO$) را با سرعت به سمت صفر می‌کشاند و مرگ آبزیان و شرایط بی‌هوازی بدبو ایجاد می‌کند. مهندسان محیط‌زیست با تصفیه ثانویه بیولوژیکی $\\text{BOD}$ را بیش از ۹۰٪ حذف کرده و ظرفیت خودپالایی رودخانه پذیرنده را کنترل می‌کنند.',
    introductionEn:
      'Raw sewage discharge depletes dissolved oxygen in receiving streams; environmental engineers pair biological secondary treatment with river DO-sag modeling to protect aquatic ecosystems.',
    conceptualExplanationFa: [
      'باکتری‌های هوازی مواد آلی کربنی ($\\text{BOD}$) را با نرخ $k_d$ مصرف کرده و اکسیژن محلول را کم می‌کنند؛ همزمان تلاطم سطح آب اکسیژن را با نرخ بازهوادهی ($k_r$) از اتمسفر جبران می‌کند.',
      'در نقطه **بحرانی** ($t_c$) نرخ مصرف اکسیژن دقیقاً برابر نرخ جبران از هوا می‌شود و اکسیژن محلول رودخانه به کمترین مقدار خود ($\\text{DO}_{\\min}$) می‌رسد. استاندارد زیست‌محیطی ایجاب می‌کند $\\text{DO}_{\\min} \\ge 4.0\\text{–}5.0\\;\\text{mg/L}$ بماند.',
      'در واحد لجن فعال تصفیه‌خانه، غلظت توده میکروبی ($MLSS \\approx 2500\\text{–}4000\\;\\text{mg/L}$) با برگشت لجن از زلال‌ساز ثانویه حفظ می‌شود تا سن لجن بالا رفته و حتی نیتریفیکاسیون آمونیاک نیز انجام شود.',
    ],
    conceptualExplanationEn: [
      'Streeter–Phelps tracks the competition between microbial deoxygenation ($k_d$) and atmospheric reaeration ($k_r$).',
      'Minimum river dissolved oxygen occurs at critical travel time $t_c$ where deoxygenation equals atmospheric reaeration rate.',
      'Biological activated sludge maintains high MLSS microbial biomass via return activated sludge (RAS) to achieve $\\ge 85\\%\\text{–}95\\%$ BOD removal.',
    ],
    definitions: [
      { termFa: 'اکسیژن‌خواهی بیوشیمیایی ($\\text{BOD}_5$)', termEn: '5-Day Biochemical Oxygen Demand', defFa: 'مقدار اکسیژن مصرفی میکروارگانیسم‌ها برای اکسیداسیون مواد آلی زیست‌تجزیه‌پذیر طی ۵ روز در دمای $20^\\circ\\text{C}$.', defEn: 'Dissolved oxygen consumed by aerobic microbes oxidizing organic matter over 5 days at 20°C.' },
      { termFa: 'سن لجن ($\\theta_c$ یا $SRT$)', termEn: 'Solids Retention Time (SRT)', defFa: 'متوسط زمان ماندگاری جرم باکتری‌های زنده در راکتور لجن فعال (معمولاً ۵ تا ۱۵ روز).', defEn: 'Mean residence time of biological floc solids in the activated sludge system.' },
    ],
    formulas: [
      { nameFa: 'کینتیک مصرف اکسیژن مرتبه اول ($\\text{BOD}$)', nameEn: 'First-Order BOD Deoxygenation Kinetics', latex: '\\text{BOD}_5 = L_0\\left(1 - e^{-5k}\\right),\\qquad D_0 = \\text{DO}_{\\text{sat}} - \\text{DO}_0', symbolsFa: '$L_0$: کل اکسیژن‌خواهی کربنی نهایی ($\\text{mg/L}$)، $k$: ثابت سرعت واکنش ($\\text{day}^{-1}$)، $D_0$: کمبود اولیه اکسیژن.', symbolsEn: '$L_0$: ultimate BOD, $k$: base-$e$ reaction constant ($\\text{day}^{-1}$), $D_0$: initial deficit.' },
      { nameFa: 'معادله استریتر–فلپس (زمان بحرانی $t_c$ و کمبود $D(t)$)', nameEn: 'Streeter–Phelps Oxygen Sag Equation', latex: 'D(t) = \\frac{k_d L_0}{k_r - k_d}\\left(e^{-k_d t} - e^{-k_r t}\\right) + D_0 e^{-k_r t},\\qquad t_c = \\frac{1}{k_r - k_d}\\ln\\left[\\frac{k_r}{k_d}\\left(1 - \\frac{D_0(k_r - k_d)}{k_d L_0}\\right)\\right]', symbolsFa: '$k_d$: ثابت اکسیژن‌زدایی رودخانه، $k_r$: ثابت بازهوادهی ($\\text{day}^{-1}$)، $\\text{DO}_{\\min} = \\text{DO}_{\\text{sat}} - D(t_c)$.', symbolsEn: '$k_d$: deoxygenation rate, $k_r$: reaeration rate, $\\text{DO}_{\\min} = \\text{DO}_{\\text{sat}} - D_c$.' },
    ],
    units: [
      { quantityFa: 'غلظت آلاینده و اکسیژن ($\\text{BOD}, \\text{DO}$)', quantityEn: 'Concentration ($\\text{BOD}, \\text{DO}$)', siUnit: 'mg/L', noteFa: 'در آب رقیق معادل $1\\;\\text{g/m}^3$ یا $1\\;\\text{ppm}$ است', noteEn: 'Equivalent to $1\\;\\text{g/m}^3$' },
      { quantityFa: 'ضرایب کینماتیک ($k_d, k_r$)', quantityEn: 'Kinetic Rate Constants', siUnit: 'day⁻¹', noteFa: 'توجه به پایه لگاریتم طبیعی $e$ در برابر پایه $10$', noteEn: 'Use consistent base-$e$ rates ($\\text{day}^{-1}$)' },
    ],
    workedExample: {
      titleFa: 'پیش‌بینی نقطه بحرانی اکسیژن محلول رودخانه با مدل استریتر–فلپس',
      titleEn: 'River DO-Sag Critical Time & Minimum Oxygen Level via Streeter–Phelps',
      givenFa: 'پساب تصفیه‌شده پس از اختلاط با رودخانه دارای $\\text{BOD}_5 = 240\\;\\text{mg/L}$ ($k = 0.23\\;\\text{d}^{-1}$ در حالت بار شدید آزمایشی)، $\\text{DO}_0 = 6.8\\;\\text{mg/L}$، $\\text{DO}_{\\text{sat}} = 9.1\\;\\text{mg/L}$، $k_d = 0.28\\;\\text{d}^{-1}$ و $k_r = 0.65\\;\\text{d}^{-1}$ است. $L_0$، $t_c$ و $\\text{DO}_{\\min}$ را محاسبه کنید.',
      givenEn: 'Mixed stream starts with $\\text{BOD}_5=240\\;\\text{mg/L}$ ($k=0.23\\;\\text{d}^{-1}$), $\\text{DO}_0=6.8, \\text{DO}_{\\text{sat}}=9.1\\;\\text{mg/L}, k_d=0.28, k_r=0.65\\;\\text{d}^{-1}$. Find $L_0, t_c,$ and $\\text{DO}_{\\min}$.',
      steps: [
        { fa: 'محاسبه $L_0$ و کمبود اولیه $D_0 = 9.1 - 6.8 = 2.3\\;\\text{mg/L}$:', en: 'Ultimate BOD $L_0$ and initial deficit $D_0$:', latex: 'L_0 = \\frac{240}{1 - e^{-5(0.23)}} = 351.2\\;\\text{mg/L},\\qquad D_0 = 2.30\\;\\text{mg/L}' },
        { fa: 'زمان بحرانی $t_c$، کمبود بیشینه $D_c$ و حداقل اکسیژن $\\text{DO}_{\\min}$:', en: 'Critical time $t_c$, deficit $D_c$, and minimum DO:', latex: 't_c = \\frac{1}{0.65-0.28}\\ln\\left[\\frac{0.65}{0.28}\\left(1 - \\frac{2.30(0.37)}{0.28(351.2)}\\right)\\right] = 2.25\\;\\text{days},\\quad D_c = 80.1\\;\\text{mg/L} \\implies \\text{DO} \\to 0\\;(\\text{Anaerobic / Septic Zone!})' },
      ],
      answerFa: 'این بارگذاری بالا بدون تصفیه پیشرفته اکسیژن رودخانه را در ۲.۲۵ روز به صفر رسانده و شرایط بی‌هوازی ایجاد می‌کند؛ لذا تصفیه تا زیر $20\\;\\text{mg/L}$ پیش از تخلیه ضروری است.',
      answerEn: 'Without treatment to $<20\\;\\text{mg/L}$, this organic load drives river DO to zero within 2.25 days, confirming biological secondary treatment is mandatory.',
    },
    diagramType: 'water_do_sag',
    diagramCaptionFa: 'منحنی نزول و بازیابی اکسیژن محلول ($DO\\;\\text{Sag}$) پس از نقطه تخلیه.',
    diagramCaptionEn: 'Dissolved oxygen sag profile downstream of a wastewater outfall.',
    commonMistakesFa: ['خلط کردن ضریب کینماتیک پایه ۱۰ ($k_{10}$) با پایه طبیعی $e$ ($k_e = 2.303 k_{10}$) که خطای ۲.۳ برابری ایجاد می‌کند.', 'نادیده گرفتن اکسیژن‌خواهی نیتروژنی ($NBOD$) برای پساب‌های حاوی آمونیاک بالا.'],
    commonMistakesEn: ['Mixing base-10 $k_{10}$ with base-$e$ rate constant $k_e = 2.303\\,k_{10}$.', 'Neglecting nitrogenous oxygen demand (NBOD) when discharging un-nitrified ammonia.'],
    practicalNotesFa: ['در مد پنجم ابزار ۲۵ (`wastewater_bod`) اثر کاهش غلظت ورودی تا $\\text{BOD}_5 \\le 20\\;\\text{mg/L}$ را بر ایمن ماندن $\\text{DO}_{\\min} \\ge 4\\;\\text{mg/L}$ آزمایش کنید.'],
    practicalNotesEn: ['Vary $\\text{BOD}_5$ inside Tool #25 Mode 5 (`wastewater_bod`) to find the effluent permit limit keeping river DO above $4.0\\;\\text{mg/L}$.'],
    exercises: [
      {
        id: 'f8_ex_ww1',
        questionFa: 'اگر پساب ورودی قبل از تخلیه با راندمان ۹۲٪ تصفیه شود ($\\text{BOD}_5$ مخلوط برابر $19.2\\;\\text{mg/L}$)، آیا در شرایط مثال بالا رودخانه بالای $4.0\\;\\text{mg/L}$ می‌ماند؟',
        questionEn: 'If 92% biological removal reduces mixed river $\\text{BOD}_5$ to $19.2\\;\\text{mg/L}$ ($L_0 = 28.1\\;\\text{mg/L}$), what is approximate critical deficit $D_c$?',
        solutionFa: 'با $L_0 = 28.1\\;\\text{mg/L}$ داریم $D_c \\approx 6.4\\;\\text{mg/L}$ و اگر بازهوادهی سریع‌تر یا رقیق‌سازی بیشتر باشد، با رسیدن به $D_c < 5.1$ سطح آب بالای $4.0\\;\\text{mg/L}$ می‌ماند.',
        solutionEn: 'Reducing mixed $L_0$ by 12.5x lowers $D_c$ dramatically toward aerobic recovery ($\\approx 6.4\\;\\text{mg/L}$, or $<5\\;\\text{mg/L}$ with dilution).',
        solutionLatex: 'L_0 = 28.1\\;\\text{mg/L} \\implies D_c \\text{ drops } 12.5\\times',
      },
    ],
    summaryFa: 'کنترل زیست‌محیطی فاضلاب نیازمند حذف بالای ۸۵٪ $\\text{BOD}$ در تصفیه‌خانه و حفظ $\\text{DO}_{\\min}$ رودخانه در مدل استریتر–فلپس است.',
    summaryEn: 'Environmental protection balances secondary biological BOD removal with river DO-sag compliance.',
    references: ['Tchobanoglous, G. et al. Metcalf & Eddy Wastewater Engineering (5th Ed.).'],
    recommendedCalcId: 'water_env_lab',
    recommendedWaterMode: 'wastewater_bod',
    academicExt: {
      lastReviewedDate: '2026-12-15',
      reviewStatus: 'published',
      version: '1.0',
      waterGroupId: 'group_e',
      standardDisclaimerFa: 'ضوابط طراحی شبکه فاضلاب باید با ضابطه ۱۱۸ (جایگزین نشریه ۳-۱۱۸ و ۱۶۳ منسوخ) و حدود تخلیه با ماده ۵ آیین‌نامه آلودگی آب کنترل شوند.',
      standardDisclaimerEn: 'Verify collection sewers against Code 118 and effluent discharge against official EPA permits.',
      bibliographyIds: ['bib_w_code_118', 'bib_w_wef_mop8', 'bib_w_epa_swmm'],
    },
  },
};
