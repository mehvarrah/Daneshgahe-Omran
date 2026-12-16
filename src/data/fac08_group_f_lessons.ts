import type { StandardUniversityLesson } from './university_lessons_types';

export const FAC08_GROUP_F_LESSONS: Record<string, StandardUniversityLesson> = {
  f8_env_eco: {
    subtopicId: 'f8_env_eco',
    facultyId: 'fac08',
    code: 'CE-808',
    titleFa: 'کیفیت آب رودخانه، انتقال آلاینده در آب زیرزمینی، EIA و راه‌حل‌های مبتنی بر طبیعت',
    titleEn: 'Stream Water Quality, Solute Transport, EIA & Nature-Based Solutions',
    prerequisitesFa: ['تصفیه فاضلاب و کینتیک BOD (CE-807)', 'هیدرولوژی و آب زیرزمینی (CE-803B)'],
    prerequisitesEn: ['Wastewater BOD kinetics (CE-807)', 'Groundwater & hydrology basics'],
    learningObjectivesFa: [
      'تفکیک انتقال جابجایی (Advection)، پخش هیدرودینامیکی (Dispersion) و واکنش زوال مرتبه اول در آب زیرزمینی و رودخانه.',
      'آشنایی با چارچوب ارزیابی اثرات محیط‌زیست (EIA)، کنترل شیرابه محل‌های دفن و حدود تخلیه پساب سازمان حفاظت محیط‌زیست.',
      'طراحی مفهومی راه‌حل‌های مبتنی بر طبیعت (NbS / Building with Nature) شامل تالاب‌های مصنوعی و بافرهای اکوهیدرولیکی.',
    ],
    learningObjectivesEn: [
      'Formulate 1D advection-dispersion-decay transport for groundwater plumes and stream pollutant slugs.',
      'Apply Environmental Impact Assessment (EIA) screening and Iran DoE wastewater reuse/discharge criteria.',
      'Integrate Nature-Based Solutions (constructed wetlands, bioswales, environmental flows) into water infrastructure.',
    ],
    introductionFa:
      'مهندسی محیط‌زیست فراتر از تصفیه‌خانه است: هرگاه پساب صنعتی، نیترات کشاورزی یا شیرابه زباله وارد آبخوان یا رودخانه شود، چگونه غلظت آلاینده در زمان و مکان پخش می‌شود و چگونه می‌توان با مهندسی اکوهیدرولیکی و تالاب‌های مهندسی‌شده تاب‌آوری طبیعت را بازسازی کرد؟',
    introductionEn:
      'Environmental engineering governs the fate of contaminants after release—modeling solute dispersion in aquifers and streams while deploying nature-based infrastructure to restore aquatic ecosystems.',
    conceptualExplanationFa: [
      'پخش یک لکه آلاینده تحت اثر دو سازوکار هم‌زمان رخ می‌دهد: حرکت میانگین با سرعت جریان حفره‌ای ($v = q/n_e$) که مرکز لکه را جابجا می‌کند (Advection)، و پخشیدگی هیدرودینامیکی ($D_L$) که قله غلظت را پهن و کم‌ارتفاع می‌سازد.',
      'ارزیابی اثرات محیط‌زیست (EIA) پیش از احداث سد، تصفیه‌خانه یا محل دفن پسماند، پیامدهای کیفیت آب، حقابه اکولوژیک رودخانه (Environmental Flow) و مسیرهای جبرانی را ارزیابی می‌کند.',
    ],
    conceptualExplanationEn: [
      'Advection translates the center of mass of a solute plume at seepage velocity $v = q / n_e$, while hydrodynamic dispersion spreads the peak.',
      'Constructed wetlands and vegetated riparian buffers act as decentralized bio-reactors polishing nutrients and urban stormwater.',
    ],
    definitions: [
      { termFa: 'سرعت واقعی حفره‌ای ($v$)', termEn: 'Average Linear Seepage Velocity', defFa: 'سرعت حرکت ذره آب داخل منافذ خاک برابر سرعت دارسی $q$ تقسیم بر تخلخل مؤثر $n_e$.', defEn: 'Pore-water velocity equal to Darcy flux $q$ divided by effective porosity $n_e$.' },
      { termFa: 'عدد پکلِت ($Pe$)', termEn: 'Peclet Number $Pe$', defFa: 'نسبت انتقال جابجایی به پخشیدگی؛ وقتی $Pe \\gg 1$ جبهه آلاینده تیز است و جابجایی غلبه دارد.', defEn: 'Dimensionless ratio of advective to dispersive transport intensity ($Pe = v L / D_L$).' },
    ],
    formulas: [
      { nameFa: 'معادله جابجایی–پخش–زوال یک‌بعدی (ADE) و سرعت منفذی', nameEn: '1D Advection–Dispersion–Decay Equation (ADE)', latex: '\\frac{\\partial C}{\\partial t} = D_L\\frac{\\partial^2 C}{\\partial x^2} - v\\frac{\\partial C}{\\partial x} - k C,\\qquad v = \\frac{q}{n_e}', symbolsFa: '$D_L$: ضریب پخش طولی ($\\text{m}^2/\\text{day}$)، $v$: سرعت منفذی ($\\text{m/day}$)، $k$: ثابت زوال زیستی/رادیواکتیو.', symbolsEn: '$D_L$: longitudinal dispersion coeff., $v$: seepage velocity, $k$: 1st-order decay rate.' },
    ],
    units: [
      { quantityFa: 'ضریب پخش طولی ($D_L$)', quantityEn: 'Longitudinal Dispersion $D_L$', siUnit: 'm²/day', noteFa: '$D_L = \\alpha_L v + D^*$ که $\\alpha_L$ پخش‌پذیری محیط متخلخل است', noteEn: '$D_L = \\alpha_L v + D^*$' },
    ],
    workedExample: {
      titleFa: 'محاسبه سرعت حرکت جبهه آلاینده کلرید در آبخوان شنی با تخلخل مؤثر',
      titleEn: 'Contaminant Plume Pore Velocity in a Sandy Aquifer',
      givenFa: 'یک آبخوان شنی دارای هدایت هیدرولیکی $K = 18\\;\\text{m/day}$، گرادیان هیدرولیکی $i = 0.008$ و تخلخل مؤثر $n_e = 0.24$ است. اگر منبعی در بالادست نشت کند، مرکز لکه آلاینده غیرواکنش‌گر طی ۱۸۰ روز چند متر جابجا می‌شود؟',
      givenEn: 'A sandy aquifer has $K=18\\;\\text{m/day}$, hydraulic gradient $i=0.008$, and effective porosity $n_e=0.24$. How far does a conservative plume advect in 180 days?',
      steps: [
        { fa: 'محاسبه دبی واحد دارسی $q = K i$ و سرعت واقعی منافذ $v = q/n_e$:', en: 'Darcy flux and pore-water velocity:', latex: 'q = 18 \\times 0.008 = 0.144\\;\\text{m/day},\\qquad v = \\frac{0.144}{0.24} = 0.60\\;\\text{m/day}' },
        { fa: 'مسافت جابجایی مرکز لکه در $t = 180\\;\\text{days}$:', en: 'Advective travel distance:', latex: 'x = v\\,t = 0.60 \\times 180 = 108\\;\\text{m}' },
      ],
      answerFa: 'جبهه آلاینده در ۱۸۰ روز حدود ۱۰۸ متر در جهت شیب پیزومتریک جابجا می‌شود (بسیار سریع‌تر از سرعت ظاهری دارسی!).',
      answerEn: 'The conservative contaminant plume advances $108\\;\\text{m}$ in 180 days—over four times faster than Darcy flux alone.',
    },
    diagramType: 'water_do_sag',
    diagramCaptionFa: 'پروفیل خودپالایی و اثر رقیق‌سازی و تجزیه زیستی در محیط پذیرنده آبی.',
    diagramCaptionEn: 'Self-purification and longitudinal constituent attenuation along a receiving water body.',
    commonMistakesFa: ['استفاده از سرعت ظاهری دارسی ($q$) به جای سرعت واقعی منفذی ($v = q/n_e$) که زمان رسیدن آلاینده به چاه شرب را تا ۴ برابر دیرتر تخمین می‌زند!', 'استناد به ارقام منسوخ بدون بررسی آخرین حدود مجاز ماده ۵ آیین‌نامه جلوگیری از آلودگی آب.'],
    commonMistakesEn: ['Using Darcy velocity $q$ instead of pore velocity $v=q/n_e$, underpredicting arrival time by 3x–5x.', 'Citing discharge standards without verifying current surface/soakaway/reuse class permits.'],
    practicalNotesFa: ['برای تحلیل اکسیژن محلول رودخانه از مد پنجم ابزار ۲۵ (`wastewater_bod`) استفاده کنید؛ پیاده‌سازی شبیه‌ساز تالاب و آلاینده در فاز ۵–۶ کامل می‌شود.'],
    practicalNotesEn: ['Test DO sag thresholds in Tool #25 Mode 5 (`wastewater_bod`); interactive transport modules arrive in Phases 5–6.'],
    exercises: [
      {
        id: 'f8_ex_env1',
        questionFa: 'چاه تأمین آب شرب یک روستا در فاصله ۲۷۰ متری پایین‌دست حوضچه دفن زباله قرار دارد؛ با $v = 0.60\\;\\text{m/day}$ چند روز تا رسیدن جبهه آلاینده باقی است؟',
        questionEn: 'At $v = 0.60\\;\\text{m/day}$, how many days remain before a plume reaches a supply well 270 m downgradient?',
        solutionFa: 'زمان جابجایی خالص برابر $t = 270 / 0.60 = 450\\;\\text{days}$ (حدود ۱.۲ سال) است و با پخشیدگی حتی زودتر ردیابی می‌شود.',
        solutionEn: 'Mean advective arrival time is $270 / 0.60 = 450\\;\\text{days}$ (with dispersive leading edge arriving earlier).',
        solutionLatex: 't = \\frac{270}{0.60} = 450\\;\\text{days}',
      },
    ],
    summaryFa: 'مهندسی محیط‌زیست سرنوشت آلاینده‌ها را با معادله ADE مدل کرده و با EIA و فناوری‌های طبیعت‌محور از منابع آب صیانت می‌کند.',
    summaryEn: 'Environmental engineering quantifies contaminant fate via ADE transport and safeguards basins using EIA and Nature-Based Solutions.',
    references: ['EPA Iran Water Pollution Prevention Bylaw (Art. 5); TU Delft Building with Nature OCW; IHE Delft Open Education.'],
    recommendedCalcId: 'water_env_lab',
    recommendedWaterMode: 'wastewater_bod',
    academicExt: {
      lastReviewedDate: '2026-12-15',
      reviewStatus: 'draft',
      version: '0.8-phase3',
      waterGroupId: 'group_f',
      authorFa: 'کمیته تدوین دانشکده آب و محیط‌زیست',
      authorEn: 'Water & Environmental Faculty Curriculum Board',
      standardDisclaimerFa: 'پیش‌نویس ساختاریافته فاز ۳؛ ارقام حدود تخلیه فاضلاب حتماً با متن مصوب سازمان حفاظت محیط‌زیست تطبیق داده شوند.',
      standardDisclaimerEn: 'Phase 3 structured draft; verify statutory wastewater limits against official EPA Iran regulations.',
      bibliographyIds: ['bib_w_epa_iran_law', 'bib_w_tudelft_ocw', 'bib_w_ihe_delft'],
    },
  },
};
