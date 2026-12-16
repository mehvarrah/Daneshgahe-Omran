import type { StandardUniversityLesson } from './university_lessons_types';

export const FAC08_GROUP_C_LESSONS: Record<string, StandardUniversityLesson> = {
  f8_hydrology: {
    subtopicId: 'f8_hydrology',
    facultyId: 'fac08',
    code: 'CE-803',
    titleFa: 'هیدرولوژی مهندسی و مدیریت منابع آب: چرخه آب، زمان تمرکز، روش منطقی و هیدروگراف سیلاب',
    titleEn: 'Engineering Hydrology & Water Resources: Rainfall-Runoff, Time of Concentration & Flood Routing',
    prerequisitesFa: ['آمار و احتمالات مهندسی', 'مکانیک سیالات (CE-801)'],
    prerequisitesEn: ['Probability & statistics', 'Fluid mechanics basics'],
    learningObjectivesFa: [
      'نوشتن معادله بیلان آب حوضه آبریز ($P - E - T - G - Q = \\Delta S$) برای برنامه‌ریزی منابع آب.',
      'محاسبه زمان تمرکز حوضه با فرمول کرپیچ ($t_c$) و استخراج شدت بارش طراحی ($i$) از منحنی‌های $IDF$.',
      'برآورد دبی اوج رواناب سیلاب با روش منطقی ($Q_p = C i A / 360$) و آشنایی با هیدروگراف واحد و ضریب ذخیره مخزن.',
    ],
    learningObjectivesEn: [
      'Formulate catchment water balance ($P - E - T - G - Q = \\Delta S$) for sustainable water resources.',
      'Compute watershed time of concentration via Kirpich formula and sample intensity from IDF curves.',
      'Calculate peak flood discharge via the Rational Method ($Q_p = C i A / 360$) and SCS unit hydrograph basics.',
    ],
    introductionFa:
      'برآورد دقیق سیلاب‌های طراحی (با دوره‌های بازگشت ۱۰ تا ۱۰٬۰۰۰ ساله) پیش‌نیاز طراحی پل‌ها، آبروهای بزرگراه‌ها، کانال‌های جمع‌آوری آب سطحی شهری و حجم مخازن سدها در برابر خشکسالی و سیل است.',
    introductionEn:
      'Hydrologic design translates storm rainfall probabilities into peak flood flows and reservoir storage targets to protect infrastructure from flood inundation and drought.',
    conceptualExplanationFa: [
      'پس از شروع بارندگی روی حوضه، بخشی از آب صرف رطوبت پوشش گیاهی، نفوذ در خاک و پر کردن گودال‌ها می‌شود؛ رواناب سطحی باقی‌مانده ($P_e$) پس از سپری شدن **زمان تمرکز** ($t_c$ — زمان رسیدن دورترین قطره حوضه به خروجی) بیشترین دبی را ایجاد می‌کند.',
      'روش منطقی فرض می‌کند شدت بارش در مدت $t_c$ یکنواخت است؛ بنابراین برای حوضه‌های کوچک شهری و جاده‌ای ($A < 200\\;\\text{ha}$) بسیار دقیق است، در حالی که برای حوضه‌های بزرگتر باید از روش شماره منحنی $SCS\\text{–}CN$ و هیدروگراف واحد استفاده کرد.',
      'در مدیریت منابع آب، معادله تداوم مخزن ($I - O = dS/dt$) به کمک روش ماسکینگام یا پولز اصلاح‌شده میزان کاهش اوج سیلاب (Flood Attenuation) هنگام عبور از دریاچه سد را تعیین می‌کند.',
    ],
    conceptualExplanationEn: [
      'Peak runoff reaches maximum when rainfall duration equals the watershed time of concentration $t_c$, engaging the entire drainage area.',
      'The Rational Method applies cleanly to small urban and highway catchments, whereas SCS–CN unit hydrographs model large river basins.',
      'Reservoir storage routing solves $I - O = \\Delta S/\\Delta t$ to size flood-control detention volume and spillways.',
    ],
    definitions: [
      { termFa: 'زمان تمرکز ($t_c$)', termEn: 'Time of Concentration $t_c$', defFa: 'مدت زمان لازم تا رواناب از هیدرولیکی‌ترین دورترین نقطه حوضه آبریز به نقطه خروجی برسد.', defEn: 'Travel time for runoff from the hydraulically most distant catchment boundary to the outlet.' },
      { termFa: 'منحنی‌های شدت–مدت–فراوانی ($IDF$)', termEn: 'Intensity-Duration-Frequency Curves', defFa: 'نمودارهای آماری پیونددهنده شدت باران ($\\text{mm/hr}$)، مدت رگبار ($t_c$) و دوره بازگشت ($T_R$).', defEn: 'Regional statistical curves mapping storm duration and return period to design rainfall intensity.' },
    ],
    formulas: [
      { nameFa: 'دبی اوج روش منطقی (SI) و زمان تمرکز کرپیچ', nameEn: 'Rational Peak Runoff & Kirpich Time of Concentration', latex: 'Q_p = \\frac{C\\,i\\,A_{\\text{ha}}}{360} = 0.278\\,C\\,i\\,A_{\\text{km}^2},\\qquad t_c = 0.0195\\,L^{0.77}\\,S^{-0.385}', symbolsFa: '$C$: ضریب رواناب ($0 < C \\le 1$)، $i$: شدت باران ($\\text{mm/hr}$)، $A_{\\text{ha}}$: مساحت هکتار، $L$: طول آبراهه ($\\text{m}$).', symbolsEn: '$C$: runoff coefficient, $i$: rainfall intensity ($\\text{mm/hr}$), $A$: area, $L$: channel length ($\\text{m}$).' },
      { nameFa: 'رابطه بارش مازاد SCS با شماره منحنی $CN$', nameEn: 'SCS Curve Number Direct Runoff Equation', latex: 'Q_{\\text{mm}} = \\frac{(P - 0.2 S)^2}{P + 0.8 S},\\qquad S = \\frac{25400}{CN} - 254', symbolsFa: '$P$: عمق بارش کل ($\\text{mm}$)، $S$: پتانسیل حداکثر نگهداشت حوضه ($\\text{mm}$).', symbolsEn: '$P$: total storm depth ($\\text{mm}$), $CN$: land-use hydrologic curve number ($30\\text{–}98$).' },
    ],
    units: [
      { quantityFa: 'شدت بارندگی ($i$)', quantityEn: 'Rainfall Intensity $i$', siUnit: 'mm/hr', noteFa: 'در صورت تبدیل مساحت به هکتار، تقسیم بر $360$ دبی $\\text{m}^3/\\text{s}$ می‌دهد', noteEn: 'Divide $C i A_{\\text{ha}}$ by 360 to get $\\text{m}^3/\\text{s}$' },
      { quantityFa: 'مساحت حوضه ($A$)', quantityEn: 'Catchment Area $A$', siUnit: 'ha / km²', noteFa: '$1\\;\\text{km}^2 = 100\\;\\text{ha} = 10^6\\;\\text{m}^2$', noteEn: '$1\\;\\text{km}^2 = 100\\;\\text{ha}$' },
    ],
    workedExample: {
      titleFa: 'برآورد زمان تمرکز کرپیچ و دبی سیلاب طرح با روش منطقی برای حوضه آبگیر شهری',
      titleEn: 'Kirpich Time of Concentration & Rational Peak Flood Calculation',
      givenFa: 'یک زیرحوضه نیمه‌شهری با مساحت $A = 32\\;\\text{ha}$، ضریب رواناب مرکب $C = 0.65$، طول آبراهه اصلی $L = 950\\;\\text{m}$ و شیب متوسط $S = 0.025$ تحت رگبار طراحی با شدت $i = 55\\;\\text{mm/hr}$ قرار دارد. $t_c$ و دبی اوج $Q_p$ را محاسبه کنید.',
      givenEn: 'A $32\\;\\text{ha}$ urban sub-basin ($C=0.65, L=950\\;\\text{m}, S=0.025$) receives $i=55\\;\\text{mm/hr}$. Find $t_c$ and $Q_p$.',
      steps: [
        { fa: 'محاسبه زمان تمرکز حوضه با فرمول کرپیچ ($t_c$ بر حسب دقیقه):', en: 'Kirpich time of concentration:', latex: 't_c = 0.0195\\,(950)^{0.77}(0.025)^{-0.385} = 15.8\\;\\text{min}' },
        { fa: 'محاسبه دبی اوج رواناب ($Q_p$):', en: 'Rational peak discharge:', latex: 'Q_p = \\frac{0.65\\times 55\\times 32}{360} = 3.18\\;\\text{m}^3/\\text{s}' },
      ],
      answerFa: 'زمان تمرکز حوضه ۱۵.۸ دقیقه و دبی اوج سیلاب طرح برابر $3.18\\;\\text{m}^3/\\text{s}$ است.',
      answerEn: 'Time of concentration is $15.8\\;\\text{min}$ and peak storm runoff equals $3.18\\;\\text{m}^3/\\text{s}$.',
    },
    diagramType: 'water_hydraulic_jump',
    diagramCaptionFa: 'تلفیق محاسبه دبی سیلاب طراحی حوضه با سازه‌های استهلاک انرژی سرریز.',
    diagramCaptionEn: 'Coupling watershed design flood discharge with downstream spillway dissipation.',
    commonMistakesFa: ['انتخاب شدت باران با مدت دلخواه (مثلاً ۱ ساعته) به جای انتخاب شدت معادل زمان تمرکز $t_c$ حوضه.', 'به کار بردن روش منطقی برای حوضه‌های بسیار بزرگ کشاورزی بالای چند ده کیلومترمربع.'],
    commonMistakesEn: ['Sampling IDF rainfall intensity at an arbitrary duration rather than exact $t_c$.', 'Applying the Rational Method beyond small homogeneous catchments.'],
    practicalNotesFa: ['برای بررسی سریع تغییرات $t_c$ و $Q_p$ حوضه و راندمان حوضچه آرامش به مد سوم ابزار ۲۵ (`water_env_lab`) بروید.'],
    practicalNotesEn: ['Explore catchment runoff and spillway jump sizing dynamically in Tool #25 Mode 3 (`hydrology_structures`).'],
    exercises: [
      {
        id: 'f8_ex_hyd1',
        questionFa: 'اگر زمین کشاورزی حوضه ($CN=72$) با ساخت‌وساز شهری به سطح با نفوذ کم ($CN=90$) تبدیل شود، پتانسیل نگهداشت خاک $S$ چند میلی‌متر کاهش می‌یابد؟',
        questionEn: 'When urbanization raises $CN$ from 72 to 90, how much does soil storage potential $S$ drop in mm?',
        solutionFa: 'برای $CN=72$ داریم $S_1 = 25400/72 - 254 = 98.8\\;\\text{mm}$ و برای $CN=90$ داریم $S_2 = 25400/90 - 254 = 28.2\\;\\text{mm}$ (کاهش $70.6\\;\\text{mm}$!).',
        solutionEn: '$S_1 = 98.8\\;\\text{mm}$ drops to $S_2 = 28.2\\;\\text{mm}$—losing $70.6\\;\\text{mm}$ of natural infiltration capacity.',
        solutionLatex: '\\Delta S = 98.8 - 28.2 = 70.6\\;\\text{mm}',
      },
    ],
    summaryFa: 'هیدرولوژی شدت بارندگی را از طریق $t_c$، ضریب رواناب $C$ و شماره منحنی $CN$ به دبی و حجم سیلاب طراحی تبدیل می‌کند.',
    summaryEn: 'Hydrology converts probabilistic rainfall via $t_c$, runoff coefficients, and SCS–CN losses into design flood hydrographs.',
    references: ['Chow, V.T., Maidment, D.R. & Mays, L.W. Applied Hydrology.'],
    recommendedCalcId: 'water_env_lab',
    recommendedWaterMode: 'hydrology_structures',
    academicExt: {
      lastReviewedDate: '2026-12-15',
      reviewStatus: 'published',
      version: '1.0',
      waterGroupId: 'group_c',
      standardDisclaimerFa: 'برای کالورت‌های جاده‌ای و زهکشی جسم راه با دانشکده راه‌سازی (`fac04`) هماهنگی صورت گیرد.',
      standardDisclaimerEn: 'Coordinate highway culvert sizing with Highway & Transportation Engineering (`fac04`).',
      bibliographyIds: ['bib_w_usace_hechms', 'bib_w_wmo_hydro'],
      crossFacultyLinks: [
        {
          facultyId: 'fac04',
          lessonId: 'f4_drainage',
          labelFa: 'زهکشی راه و کالورت‌ها در fac04',
          labelEn: 'Highway Drainage & Culverts in fac04',
          relationFa: 'انتقال دبی اوج روش منطقی به طراحی هیدرولیکی آبروهای جاده.',
          relationEn: 'Applies Rational flood peaks directly to highway culvert design.',
          direction: 'bidirectional',
        },
      ],
    },
  },

  f8_groundwater_iwrm: {
    subtopicId: 'f8_groundwater_iwrm',
    facultyId: 'fac08',
    code: 'CE-803B',
    titleFa: 'هیدرولوژی آماری، هیدرولیک چاه‌های آب زیرزمینی، مدیریت یکپارچه (IWRM) و اقلیم',
    titleEn: 'Flood Frequency, Groundwater Wells, Integrated Water Resources (IWRM) & Climate',
    prerequisitesFa: ['هیدرولوژی مهندسی (CE-803)', 'آمار و احتمال مهندسی'],
    prerequisitesEn: ['Engineering hydrology (CE-803)', 'Probability & statistics'],
    learningObjectivesFa: [
      'محاسبه دبی سیلاب با دوره بازگشت $T_R$ با توزیع حدی گامبل و مفهوم ریسک شکست در طول عمر سازه.',
      'تعیین دبی بهره‌برداری یا ضریب قابلیت انتقال آبخوان ($T = K b$) از روی افت چاه‌های مشاهده‌ای با معادله تیئم (Thiem).',
      'درک اصول مدیریت یکپارچه حوضه آبریز (IWRM)، شاخص‌های پایداری و سازگاری با ریسک‌های اقلیمی IPCC.',
    ],
    learningObjectivesEn: [
      'Estimate T-year design floods using Gumbel extreme-value frequency factors and service-life exceedance risk.',
      'Calculate confined aquifer transmissivity $T = K b$ from observation wells using steady Thiem well hydraulics.',
      'Integrate reservoir allocation, groundwater conjunctive use, and IPCC climate resilience strategies.',
    ],
    introductionFa:
      'آب زیرزمینی حدود ۹۷٪ آب شیرین مایع در دسترس قاره‌ها را تشکیل می‌دهد؛ اما برداشت بی‌رویه باعث افت سطح ایستابی، نشست زمین و شور شدن آبخوان‌ها می‌شود. مدیریت علمی حوضه نیازمند تلفیق هم‌زمان آمار سیلاب/خشکسالی، هیدرولیک چاه و تخصیص متعادل آب بین شرب، کشاورزی و محیط‌زیست است.',
    introductionEn:
      'Groundwater aquifers sustain municipal supply and dry-season river baseflow, yet over-extraction triggers irreversible land subsidence and salinization—requiring quantitative well hydraulics and basin-wide IWRM governance.',
    conceptualExplanationFa: [
      'در هیدرولیک چاه‌های محصور پایدار (معادله تیئم)، افت سطح پیزومتریک با نزدیک شدن به چاه به‌صورت لگاریتمی تندتر می‌شود و مخروط افت را می‌سازد.',
      'احتمال وقوع حداقل یک سیلاب با دوره بازگشت $T$ در طول عمر طراحی $N$ ساله برابر $R = 1 - (1 - 1/T)^N$ است؛ پس سرریزی که برای سیلاب ۵۰ساله طراحی شده در ۵۰ سال آینده ۶۳.۶٪ احتمال تجربه‌کردن یا عبور از آن بار را دارد!',
    ],
    conceptualExplanationEn: [
      'Steady radial pumping in a confined aquifer forms a logarithmic cone of depression described by the Thiem equation.',
      'Even a 50-year design flood carries a 63.6% lifetime encounter probability over a 50-year infrastructure horizon.',
    ],
    definitions: [
      { termFa: 'قابلیت انتقال آبخوان ($T$)', termEn: 'Aquifer Transmissivity $T$', defFa: 'حاصل‌ضرب هدایت هیدرولیکی اشباع $K$ در ضخامت آبخوان $b$ که توان عبور دبی واحد عرض سفره را نشان می‌دهد.', defEn: 'Product of hydraulic conductivity $K$ and saturated aquifer thickness $b$ ($\\text{m}^2/\\text{day}$).' },
      { termFa: 'مدیریت یکپارچه منابع آب (IWRM)', termEn: 'Integrated Water Resources Management', defFa: 'توسعه و مدیریت هماهنگ آب سطحی، زیرزمینی و خاک برای تعادل میان امنیت اقتصادی، اجتماعی و پایداری اکوسیستم.', defEn: 'Coordinated governance of surface water, groundwater, land, and ecosystems for equitable sustainability.' },
    ],
    formulas: [
      { nameFa: 'معادله تیئم در سفره محصور و ریسک شکست سازه', nameEn: 'Steady Confined Well (Thiem) & Hydrologic Risk', latex: 'T = K b = \\frac{Q}{2\\pi\\,(s_1 - s_2)}\\ln\\left(\\frac{r_2}{r_1}\\right),\\qquad R = 1 - \\left(1 - \\frac{1}{T_R}\\right)^N', symbolsFa: '$s_1, s_2$: افت سطح در فواصل شعاعی $r_1, r_2$ از چاه، $T_R$: دوره بازگشت (سال)، $N$: عمر پروژه.', symbolsEn: '$s_1, s_2$: drawdowns at radii $r_1, r_2$, $T_R$: return period (yr), $N$: design life (yr).' },
    ],
    units: [
      { quantityFa: 'قابلیت انتقال ($T = Kb$)', quantityEn: 'Transmissivity $T$', siUnit: 'm²/day', noteFa: 'برای آبخوان‌های بهره‌بردار معمولاً $50$ تا $2000\\;\\text{m}^2/\\text{day}$ است', noteEn: 'Productive aquifers typically span 50–2000 m²/day' },
    ],
    workedExample: {
      titleFa: 'تعیین قابلیت انتقال آبخوان محصور با آزمایش پمپاژ دو چاه مشاهده‌ای',
      titleEn: 'Confined Aquifer Transmissivity from Observation Well Drawdowns',
      givenFa: 'یک چاه با دبی ثابت $Q = 1800\\;\\text{m}^3/\\text{day}$ پمپاژ می‌شود. پس از رسیدن به تعادل، افت در چاه مشاهده‌ای اول ($r_1 = 25\\;\\text{m}$) برابر $s_1 = 3.4\\;\\text{m}$ و در چاه دوم ($r_2 = 100\\;\\text{m}$) برابر $s_2 = 1.1\\;\\text{m}$ است. ضریب قابلیت انتقال $T$ را بیابید.',
      givenEn: 'A well pumps at $Q=1800\\;\\text{m}^3/\\text{day}$, causing $s_1=3.4\\;\\text{m}$ at $r_1=25\\;\\text{m}$ and $s_2=1.1\\;\\text{m}$ at $r_2=100\\;\\text{m}$. Find transmissivity $T$.',
      steps: [
        { fa: 'جایگذاری در معادله تیئم ($s_1 - s_2 = 2.30\\;\\text{m}$ و $\\ln(100/25) = \\ln 4 = 1.386$):', en: 'Substitute into Thiem equation:', latex: 'T = \\frac{1800}{2\\pi\\,(3.4 - 1.1)}\\ln\\left(\\frac{100}{25}\\right) = \\frac{1800}{14.45}(1.386) = 172.7\\;\\text{m}^2/\\text{day}' },
      ],
      answerFa: 'قابلیت انتقال آبخوان محصور برابر $172.7\\;\\text{m}^2/\\text{day}$ است که پتانسیل آبرسانی متوسط تا خوب دارد.',
      answerEn: 'Aquifer transmissivity equals $172.7\\;\\text{m}^2/\\text{day}$.',
    },
    diagramType: 'water_groundwater_well',
    diagramCaptionFa: 'مخروط افت سطح پیزومتریک اطراف چاه پمپاژ و موقعیت چاه‌های مشاهده‌ای $r_1$ و $r_2$.',
    diagramCaptionEn: 'Radial cone of depression around a pumping well monitored at two observation radii.',
    commonMistakesFa: ['استفاده از لگاریتم پایه ۱۰ بدون ضریب ۲.۳۰۳ در معادله تیئم پایه طبیعی $\\ln$.', 'نادیده گرفتن هم‌پوشانی مخروط افت دو چاه مجاور در دشت‌های بهره‌برداری‌شده.'],
    commonMistakesEn: ['Substituting $\\log_{10}$ without the 2.303 factor into the $\\ln(r_2/r_1)$ Thiem equation.', 'Ignoring pumping cone interference between neighboring wells.'],
    practicalNotesFa: ['برای تحلیل رواناب سطحی تغذیه‌کننده آبخوان به مد سوم ابزار ۲۵ (`hydrology_structures`) و برای جریان دارسی در خاک به دانشکده ژئوتکنیک مراجعه کنید.'],
    practicalNotesEn: ['Pair surface runoff estimates in Tool #25 Mode 3 with Darcy permeability fundamentals in Geotech (`fac03`).'],
    exercises: [
      {
        id: 'f8_ex_gw1',
        questionFa: 'احتمال رخداد حداقل یک بار سیلاب ۱۰۰ساله ($T_R = 100$) طی عمر ۵۰ساله یک پل چند درصد است؟',
        questionEn: 'What is the probability that a 100-year flood is equaled or exceeded at least once during a 50-year bridge service life?',
        solutionFa: 'طبق رابطه ریسک داریم $R = 1 - (1 - 0.01)^{50} = 1 - 0.6050 = 39.5\\%$.',
        solutionEn: 'Evaluating $1 - (0.99)^{50} = 0.395$ shows a 39.5% lifetime exceedance risk.',
        solutionLatex: 'R = 1 - (0.99)^{50} = 39.5\\%',
      },
    ],
    summaryFa: 'مدیریت منابع آب مدرن آمار سیلاب، هیدرولیک آب‌های زیرزمینی و برنامه‌ریزی حوضه تحت تغییر اقلیم را به هم پیوند می‌دهد.',
    summaryEn: 'Modern water resources engineering couples flood frequency, well hydraulics, and climate-resilient basin allocation.',
    references: ['MIT OCW 1-731; IPCC AR6 WGII Ch.4; UNESCO WWDR; WMO WHOS.'],
    recommendedCalcId: 'water_env_lab',
    recommendedWaterMode: 'hydrology_structures',
    academicExt: {
      lastReviewedDate: '2026-12-15',
      reviewStatus: 'draft',
      version: '0.8-phase3',
      waterGroupId: 'group_c',
      authorFa: 'کمیته تدوین دانشکده آب و محیط‌زیست',
      authorEn: 'Water & Environmental Faculty Curriculum Board',
      standardDisclaimerFa: 'پیش‌نویس ساختاریافته فاز ۳؛ تکمیل عمیق با مدل‌های چاه ناپایدار تیس و گزارش‌های IPCC در فاز ۵ انجام می‌شود.',
      standardDisclaimerEn: 'Phase 3 structured draft; scheduled for transient Theis and IPCC climate case expansion in Phase 5.',
      bibliographyIds: ['bib_w_mit_1731', 'bib_w_ipcc_ar6', 'bib_w_unesco_wwdr'],
    },
  },
};
