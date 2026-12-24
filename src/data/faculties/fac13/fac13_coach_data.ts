/**
 * Faculty 13 (ENG-000): Offline / Static-Host Smart English & Civil Engineering Coach Dataset
 *
 * 100% client-side, zero external API calls, zero server dependency, Netlify-ready.
 * Every sourceBibId references a verified entry in FAC13_BIBLIOGRAPHY.
 */

export interface AwlWordEntry {
  word: string;
  stems: string[];
  persian: string;
  plainEn: string;
  academicUseFa: string;
  sourceBibId: string;
}

export interface GrammarCoachTopic {
  id: string;
  cefrRange: string;
  titleFa: string;
  titleEn: string;
  formulaEn: string;
  simpleRuleFa: string;
  simpleRuleEn: string;
  engineeringExampleEn: string;
  engineeringExampleFa: string;
  commonPitfallFa: string;
  linkedLessonId: string;
  sourceBibId: string;
  keywords: string[];
}

export interface SpeakingScenarioTemplate {
  id: string;
  titleFa: string;
  titleEn: string;
  contextFa: string;
  contextEn: string;
  cefrTag: string;
  /** Structured moves adapted for foundation (A2-B1) vs academic (B2-C1) */
  moves: {
    stepFa: string;
    stepEn: string;
    b1PhraseEn: string;
    c1PhraseEn: string;
    tipFa: string;
  }[];
  modelScriptB1: string;
  modelScriptC1: string;
  checklistFa: string[];
  checklistEn: string[];
  sourceBibId: string;
}

export interface CoachSampleText {
  id: string;
  labelFa: string;
  labelEn: string;
  levelTag: string;
  text: string;
}

export const COACH_AWL_LEXICON: AwlWordEntry[] = [
  {
    word: 'mitigate',
    stems: ['mitigate', 'mitigates', 'mitigated', 'mitigating', 'mitigation'],
    persian: 'کاهش دادن شدت / تعدیل کردن ریسک',
    plainEn: 'reduce / lessen',
    academicUseFa: 'هم‌آیی رایج: mitigate seismic risk / mitigate settlement',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'subsequent',
    stems: ['subsequent', 'subsequently'],
    persian: 'بعدی / متعاقب',
    plainEn: 'later / following',
    academicUseFa: 'برای بیان توالی دقیق مراحل آزمایش یا ساخت: subsequent excavation',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'deteriorate',
    stems: ['deteriorate', 'deteriorates', 'deteriorated', 'deteriorating', 'deterioration'],
    persian: 'فرسوده شدن / افت کیفیت پیدا کردن',
    plainEn: 'get worse / degrade',
    academicUseFa: 'بسیار پرتکرار در دوام بتن، روسازی و خوردگی فولاد',
    sourceBibId: 'bib_avu_cambridge',
  },
  {
    word: 'substantial',
    stems: ['substantial', 'substantially'],
    persian: 'چشمگیر / قابل‌توجه',
    plainEn: 'large / major',
    academicUseFa: 'جایگزین علمی برای «a lot of» و «very big» در مقالات عمران',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'negligible',
    stems: ['negligible', 'negligibly'],
    persian: 'ناچیز / قابل صرف‌نظر کردن',
    plainEn: 'very small / can be ignored',
    academicUseFa: 'در فرضیات مدل‌سازی: boundary friction is negligible',
    sourceBibId: 'bib_avu_cambridge',
  },
  {
    word: 'empirical',
    stems: ['empirical', 'empirically'],
    persian: 'تجربی / مبتنی بر آزمایش و مشاهده',
    plainEn: 'based on tests or observation',
    academicUseFa: 'هم‌آیی رایج: empirical equation / empirical correlation',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'consistent',
    stems: ['consistent', 'consistently', 'consistency'],
    persian: 'سازگار / هم‌خوان',
    plainEn: 'matching / in agreement',
    academicUseFa: 'هم‌آیی ثابت: consistent with experimental observations',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'susceptible',
    stems: ['susceptible', 'susceptibility'],
    persian: 'آسیب‌پذیر / مستعد',
    plainEn: 'easily affected by / vulnerable',
    academicUseFa: 'حرف اضافه ثابت «to»: susceptible to liquefaction / corrosion',
    sourceBibId: 'bib_avu_cambridge',
  },
  {
    word: 'exhibit',
    stems: ['exhibit', 'exhibits', 'exhibited', 'exhibiting'],
    persian: 'نشان دادن (رفتار یا ویژگی فنی)',
    plainEn: 'show / display',
    academicUseFa: 'هم‌آیی مهندسی: the specimen exhibited ductile behavior',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'dissipate',
    stems: ['dissipate', 'dissipates', 'dissipated', 'dissipating', 'dissipation'],
    persian: 'مستهلک کردن / دفع تدریجی (انرژی یا فشار)',
    plainEn: 'spread out / release gradually',
    academicUseFa: 'بسیار کلیدی در زلزله (energy dissipation) و ژئوتکنیک (pore-pressure dissipation)',
    sourceBibId: 'bib_ibbotson_peiu',
  },
  {
    word: 'preclude',
    stems: ['preclude', 'precludes', 'precluded', 'precluding'],
    persian: 'منتفی کردن / غیرممکن ساختن',
    plainEn: 'prevent / rule out',
    academicUseFa: 'در استدلال طراحی: tight schedules preclude preloading',
    sourceBibId: 'bib_avu_cambridge',
  },
  {
    word: 'accelerate',
    stems: ['accelerate', 'accelerates', 'accelerated', 'accelerating', 'acceleration'],
    persian: 'تسریع کردن / شتاب دادن',
    plainEn: 'speed up',
    academicUseFa: 'کاربرد دوگانه: تسریع زهکشی/پروژه یا شتاب لرزه‌ای',
    sourceBibId: 'bib_ibbotson_peiu',
  },
  {
    word: 'necessitate',
    stems: ['necessitate', 'necessitates', 'necessitated', 'necessitating'],
    persian: 'ایجاب کردن / ضروری ساختن',
    plainEn: 'require / make necessary',
    academicUseFa: 'جایگزین رسمی «make us need» در گزارش‌های فنی',
    sourceBibId: 'bib_swales_feak',
  },
  {
    word: 'induce',
    stems: ['induce', 'induces', 'induced', 'inducing'],
    persian: 'القا کردن / موجب ایجاد شدن (تنش یا ترک)',
    plainEn: 'cause / create',
    academicUseFa: 'هم‌آیی استاندارد: induce bending stresses / chloride-induced corrosion',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'consequently',
    stems: ['consequently'],
    persian: 'در نتیجه / بالنتیجه',
    plainEn: 'as a result / so',
    academicUseFa: 'ادات ربط علمی برای اتصال علت مهندسی به پیامد آن',
    sourceBibId: 'bib_swales_feak',
  },
  {
    word: 'nevertheless',
    stems: ['nevertheless', 'nonetheless'],
    persian: 'با این حال / با وجود این',
    plainEn: 'still / even so',
    academicUseFa: 'برای بیان محدودیت یا قید طراحی پس از ذکر یک مزیت',
    sourceBibId: 'bib_swales_feak',
  },
  {
    word: 'incorporate',
    stems: ['incorporate', 'incorporates', 'incorporated', 'incorporating'],
    persian: 'گنجاندن / ترکیب کردن در ساختار',
    plainEn: 'include / build in',
    academicUseFa: 'مثلاً: incorporate shear walls / incorporate fly ash',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'predominant',
    stems: ['predominant', 'predominantly'],
    persian: 'غالب / مسلط',
    plainEn: 'main / most common',
    academicUseFa: 'در مهندسی زلزله: predominant period of ground motion',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'threshold',
    stems: ['threshold', 'thresholds'],
    persian: 'آستانه (مقدار بحرانی)',
    plainEn: 'limit / starting point',
    academicUseFa: 'مثلاً: chloride threshold concentration / failure threshold',
    sourceBibId: 'bib_avu_cambridge',
  },
  {
    word: 'verify',
    stems: ['verify', 'verifies', 'verified', 'verifying', 'verification'],
    persian: 'راستی‌آزمایی / کنترل صحت کردن',
    plainEn: 'check / confirm',
    academicUseFa: 'در کنترل آیین‌نامه‌ای و مدل‌سازی عددی بسیار پرتکرار است',
    sourceBibId: 'bib_ibbotson_cefe',
  },
  {
    word: 'comprehensive',
    stems: ['comprehensive', 'comprehensively'],
    persian: 'جامع و همه‌جانبه',
    plainEn: 'complete / thorough',
    academicUseFa: 'هم‌آیی رایج: comprehensive site investigation / feasibility study',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'utilize',
    stems: ['utilize', 'utilizes', 'utilized', 'utilizing', 'utilization'],
    persian: 'بهره‌گیری کردن / استفاده عملی کردن',
    plainEn: 'use',
    academicUseFa: 'در نگارش فنی ساده، اغلب «use» روان‌تر و شفاف‌تر از «utilize» است.',
    sourceBibId: 'bib_alley_craft',
  },
  {
    word: 'prior to',
    stems: ['prior to'],
    persian: 'پیش از / قبل از',
    plainEn: 'before',
    academicUseFa: 'بسیار رایج در مشخصات فنی و قراردادهای اجرا: prior to concrete placement',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'thereby',
    stems: ['thereby'],
    persian: 'بدین ترتیب / از این طریق',
    plainEn: 'by doing that / so',
    academicUseFa: 'معمولاً با V-ing می‌آید: thereby preventing riverbed scour',
    sourceBibId: 'bib_swales_feak',
  },
  {
    word: 'govern',
    stems: ['govern', 'governs', 'governed', 'governing'],
    persian: 'حاکم بودن / تعیین‌کننده بودن (در طراحی)',
    plainEn: 'control / decide',
    academicUseFa: 'در طراحی سازه: deflection often governs long-span beam design',
    sourceBibId: 'bib_ibbotson_peiu',
  },
  {
    word: 'exacerbate',
    stems: ['exacerbate', 'exacerbates', 'exacerbated', 'exacerbating'],
    persian: 'وخیم‌تر کردن / تشدید وضعیت منفی',
    plainEn: 'worsen / aggravate',
    academicUseFa: 'ارشد ۱۴۰۲، ۱۴۰۱ و ۱۴۰۰: exacerbate freeze-thaw deterioration',
    sourceBibId: 'bib_avu_cambridge',
  },
  {
    word: 'supersede',
    stems: ['supersede', 'supersedes', 'superseded', 'superseding'],
    persian: 'جایگزین شدن به‌جای نمونهٔ قدیمی‌تر',
    plainEn: 'replace',
    academicUseFa: 'ارشد ۱۴۰۲: the updated code supersedes earlier editions',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'allocate',
    stems: ['allocate', 'allocates', 'allocated', 'allocating', 'allocation'],
    persian: 'اختصاص دادن منابع، زمان یا بودجه',
    plainEn: 'assign / distribute',
    academicUseFa: 'ارشد ۱۴۰۲ و مدیریت ساخت: allocate resources to critical activities',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'commence',
    stems: ['commence', 'commences', 'commenced', 'commencing'],
    persian: 'آغاز کردن / شروع شدن (رسمی)',
    plainEn: 'begin / start',
    academicUseFa: 'ارشد ۱۴۰۲ و قراردادهای عمرانی: excavation will commence',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'extrapolate',
    stems: ['extrapolate', 'extrapolates', 'extrapolated', 'extrapolating', 'extrapolation'],
    persian: 'برون‌یابی کردن / تعمیم خارج از بازهٔ داده',
    plainEn: 'infer beyond known data',
    academicUseFa: 'ارشد ۱۴۰۵: avoid extrapolating short-term creep data blindly',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'invaluable',
    stems: ['invaluable'],
    persian: 'بسیار ارزشمند و بی‌قیمت',
    plainEn: 'extremely useful / priceless',
    academicUseFa: 'دام واژگانی ارشد ۱۴۰۴: پیشوند in- در این واژه منفی‌ساز نیست',
    sourceBibId: 'bib_avu_cambridge',
  },
  {
    word: 'ameliorate',
    stems: ['ameliorate', 'ameliorates', 'ameliorated', 'ameliorating'],
    persian: 'بهبود بخشیدن / تعدیل شرایط نامساعد',
    plainEn: 'improve / ease',
    academicUseFa: 'ارشد ۱۴۰۴ (متضاد deteriorate): ameliorate swelling potential',
    sourceBibId: 'bib_avu_cambridge',
  },
  {
    word: 'paramount',
    stems: ['paramount'],
    persian: 'درجه یک / دارای بیشترین اهمیت',
    plainEn: 'most important / supreme',
    academicUseFa: 'ارشد ۱۴۰۳: life safety is of paramount importance',
    sourceBibId: 'bib_avu_cambridge',
  },
  {
    word: 'corroborate',
    stems: ['corroborate', 'corroborates', 'corroborated', 'corroborating'],
    persian: 'تأیید کردن با شواهد پشتیبان',
    plainEn: 'confirm / substantiate',
    academicUseFa: 'ارشد ۱۴۰۱: CPT readings corroborate borehole records',
    sourceBibId: 'bib_avu_cambridge',
  },
  {
    word: 'indispensable',
    stems: ['indispensable'],
    persian: 'ضروری و غیرقابل جایگزین',
    plainEn: 'essential / vital',
    academicUseFa: 'ارشد ۱۴۰۱: proper curing is indispensable for durability',
    sourceBibId: 'bib_avu_cambridge',
  },
  {
    word: 'conducive',
    stems: ['conducive'],
    persian: 'مساعد و کمک‌کننده به بروز نتیجه‌ای',
    plainEn: 'favorable (to)',
    academicUseFa: 'ارشد ۱۴۰۱ (همواره با to): conducive to chloride corrosion',
    sourceBibId: 'bib_avu_cambridge',
  },
  {
    word: 'longevity',
    stems: ['longevity'],
    persian: 'طول عمر بهره‌برداری / دوام بلندمدت',
    plainEn: 'durability / service life',
    academicUseFa: 'کلیدواژهٔ اصلی درک مطلب بتن ارشد ۱۴۰۱',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'robust',
    stems: ['robust', 'robustness'],
    persian: 'نیرومند، مقاوم و پایدار',
    plainEn: 'powerful / sturdy',
    academicUseFa: 'ارشد ۱۴۰۱: respond in a robust and resilient way',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'oscillation',
    stems: ['oscillation', 'oscillations', 'oscillate', 'oscillating'],
    persian: 'نوسان / ارتعاش متناوب',
    plainEn: 'vibration / cyclic swing',
    academicUseFa: 'ارشد ۱۴۰۱ (دینامیک و خستگی): wind-induced oscillations',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'deplete',
    stems: ['deplete', 'depletes', 'depleted', 'depleting', 'depletion'],
    persian: 'تهی و مصرف کردن منابع',
    plainEn: 'exhaust / use up',
    academicUseFa: 'ارشد ۱۴۰۰ و مهندسی آب: deplete groundwater reserves',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'deviate',
    stems: ['deviate', 'deviates', 'deviated', 'deviating', 'deviation'],
    persian: 'منحرف شدن از مسیر یا فرض',
    plainEn: 'depart / diverge (from)',
    academicUseFa: 'ارشد ۱۴۰۰: soil behavior deviates from linear elasticity',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'tangible',
    stems: ['tangible'],
    persian: 'ملموس، عینی و قابل سنجش',
    plainEn: 'measurable / real',
    academicUseFa: 'ارشد ۱۴۰۰: tangible reduction in expected losses',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'meticulous',
    stems: ['meticulous', 'meticulously'],
    persian: 'بسیار دقیق و موشکافانه',
    plainEn: 'very careful / precise',
    academicUseFa: 'ارشد ۱۴۰۰: meticulous detailing and inspection',
    sourceBibId: 'bib_avu_cambridge',
  },
  {
    word: 'ramification',
    stems: ['ramification', 'ramifications'],
    persian: 'پیامد و عاقبت پیچیده',
    plainEn: 'consequence / implication',
    academicUseFa: 'ارشد ۱۴۰۰: serious ramifications for adjacent structures',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    word: 'neutralize',
    stems: ['neutralize', 'neutralizes', 'neutralized', 'neutralizing', 'counteract', 'counteracted'],
    persian: 'خنثی کردن اثر یا تنش',
    plainEn: 'counteract / cancel out',
    academicUseFa: 'ارشد ۱۴۰۰ (بتن پیش‌تنیده): neutralize tensile service stresses',
    sourceBibId: 'bib_coxhead_awl',
  },
];

export const COACH_GRAMMAR_TOPICS: GrammarCoachTopic[] = [
  {
    id: 'gram_passive',
    cefrRange: 'B1–C1',
    titleFa: 'ساختار مجهول علمی (Passive Voice in Engineering)',
    titleEn: 'Scientific & Engineering Passive Voice',
    formulaEn: 'Subject (Component/Material) + be (is/are/was/were/has been/must be) + Past Participle (V3)',
    simpleRuleFa:
      'در مقالات، آزمایشگاه و آیین‌نامه‌های عمران، تمرکز روی «عضو سازه‌ای، خاک یا فرایند» است نه شخص انجام‌دهنده؛ به همین دلیل مجهول پرکاربردترین ساختار متون مهندسی است.',
    simpleRuleEn:
      'Engineering prose foregrounds the component, material, or process rather than the operator, making the passive voice essential in methods and specifications.',
    engineeringExampleEn:
      'Three concrete cylinders were cured in a moisture room for 28 days before compressive strength was measured.',
    engineeringExampleFa:
      'سه نمونه استوانه‌ای بتن به مدت ۲۸ روز در اتاق رطوبت عمل‌آوری شدند پیش از آن‌که مقاومت فشاری اندازه‌گیری شود.',
    commonPitfallFa:
      'اشتباه رایج: فراموش کردن فعل «be» (مثلاً نوشتن «The beam designed for...» به جای «The beam was designed for...»).',
    linkedLessonId: 'eng_g_b1_01',
    sourceBibId: 'bib_murphy_egiu',
    keywords: ['passive', 'مجهول', 'was', 'were', 'is placed', 'cured', 'v3'],
  },
  {
    id: 'gram_reduced_relative',
    cefrRange: 'B2–C1',
    titleFa: 'جملات وصفی کوتاه‌شده (Reduced Relative Clauses)',
    titleEn: 'Reduced Relative Clauses (V-ing vs. V-ed)',
    formulaEn: 'Noun + V-ing (active meaning)   |   Noun + V-ed/V3 (passive meaning)',
    simpleRuleFa:
      'برای فشرده‌سازی جملات علمی، «which/that + be» حذف می‌شود: اگر اسم انجام‌دهنده عمل باشد از V-ing (معلوم) و اگر عمل روی آن انجام شود از V-ed/V3 (مجهول) استفاده می‌کنیم.',
    simpleRuleEn:
      'Drop "which/that + be" for concise technical prose: keep V-ing when the noun performs the action, and V-ed (past participle) when it receives the action.',
    engineeringExampleEn:
      'Reinforced concrete slabs exposed to de-icing salts require a lower water-cement ratio.',
    engineeringExampleFa:
      'دال‌های بتن‌آرمه‌ای که در معرض نمک‌های یخ‌زدا قرار دارند، نیازمند نسبت آب به سیمان کمتری هستند.',
    commonPitfallFa:
      'اشتباه رایج: آوردن فعل صرف‌شده بدون ضمیر موصولی (مثل «slabs are exposed to salts require...» که دو فعل اصلی ایجاد می‌کند).',
    linkedLessonId: 'eng_g_b2_01',
    sourceBibId: 'bib_hewings_agiu',
    keywords: ['relative', 'reduced', 'وصفی', 'کوتاه‌شده', 'participle', 'which', 'subjected', 'exposed'],
  },
  {
    id: 'gram_conditionals',
    cefrRange: 'B1–C1',
    titleFa: 'جملات شرطی علمی و وارونگی شرطی (Conditionals 0–3)',
    titleEn: 'Engineering Conditionals (Zero, First & Inverted Third)',
    formulaEn: 'Zero: If + Present, Present   |   First: If + Present, will/may + Base   |   Inverted 3rd: Had + S + V3, S + would have + V3',
    simpleRuleFa:
      'قوانین فیزیکی و مکانیکی همیشه با شرطی نوع صفر (حال ساده + حال ساده) بیان می‌شوند. در متون پیشرفته و ارشد ۱۲۶۴، حذف «If» و آوردن «Had / Should / Were» در ابتدای جمله بسیار رایج است.',
    simpleRuleEn:
      'Physical laws use the zero conditional (present + present). Formal specifications and graduate exams frequently use inverted conditionals ("Had...", "Should...").',
    engineeringExampleEn:
      'If excess pore-water pressure builds up rapidly in loose saturated sand, shear strength drops toward zero.',
    engineeringExampleFa:
      'اگر فشار آب حفره‌ای اضافی در ماسه شل اشباع به‌سرعت افزایش یابد، مقاومت برشی به سمت صفر افت می‌کند.',
    commonPitfallFa:
      'اشتباه رایج: آوردن «will» داخل بند شرط (مثلاً «If the load will increase» نادرست است؛ صحیح: «If the load increases»).',
    linkedLessonId: 'eng_g_b1_01',
    sourceBibId: 'bib_hewings_agiu',
    keywords: ['conditional', 'شرطی', 'if', 'unless', 'provided', 'had'],
  },
  {
    id: 'gram_hedging',
    cefrRange: 'C1–C2',
    titleFa: 'بیان محتاطانه علمی (Academic Hedging)',
    titleEn: 'Academic Hedging & Calibrated Claims',
    formulaEn: 'Data/Results + suggest / indicate / appear to / may / might / tend to + Claim',
    simpleRuleFa:
      'در مقالات ژورنالی و دفاع پایان‌نامه، از قیدها و افعال مطلق (always, proves beyond doubt, never) پرهیز می‌کنیم و ادعا را دقیقاً متناسب با شواهد آزمایشگاهی بیان می‌کنیم.',
    simpleRuleEn:
      'Research writing avoids overclaiming ("always", "proves completely") and calibrates conclusions to empirical limits using modals and cautious reporting verbs.',
    engineeringExampleEn:
      'The observed trend suggests that supplementary silica fume may reduce chloride permeability under marine exposure.',
    engineeringExampleFa:
      'روند مشاهده‌شده نشان می‌دهد که میکروسیلیس مکمل ممکن است نفوذپذیری کلرید را در محیط دریایی کاهش دهد.',
    commonPitfallFa:
      'اشتباه رایج: نوشتن «Our 3 samples prove that this method works for all bridges» به جای «Under the tested conditions, the results indicate...».',
    linkedLessonId: 'eng_g_c1_01',
    sourceBibId: 'bib_swales_feak',
    keywords: ['hedging', 'احتیاط', 'suggest', 'indicate', 'may', 'academic tone', 'لحن علمی'],
  },
  {
    id: 'gram_sentential_which',
    cefrRange: 'B2–C1',
    titleFa: 'ارجاع به کل جمله با «, which» (Sentential Relative)',
    titleEn: 'Sentential Relative Clauses (", which")',
    formulaEn: 'Independent Clause + , which + Singular Verb (refers to the whole preceding fact)',
    simpleRuleFa:
      'وقتی پس از ویرگول می‌خواهید پیامد یا توضیحی درباره کل جمله قبلی بیان کنید، فقط باید از «, which» با فعل مفرد استفاده کنید؛ «, that» در این جایگاه همیشه نادرست است.',
    simpleRuleEn:
      'After a comma, use ", which" + singular verb to comment on the entire preceding clause; never use ", that" in non-defining clauses.',
    engineeringExampleEn:
      'Base isolation lengthens the fundamental period, which reduces horizontal floor accelerations.',
    engineeringExampleFa:
      'جداسازی پایه دوره تناوب اصلی را افزایش می‌دهد، که این امر شتاب افقی طبقات را کاهش می‌دهد.',
    commonPitfallFa:
      'اشتباه رایج در ارشد ۱۲۶۴: انتخاب «, that» یا «, what» پس از ویرگول به جای «, which».',
    linkedLessonId: 'eng_g_b2_01',
    sourceBibId: 'bib_murphy_egiu',
    keywords: ['which', 'that', 'comma', 'ویرگول', 'موصولی'],
  },
  {
    id: 'gram_inversion',
    cefrRange: 'C1–C2',
    titleFa: 'وارونگی تأکیدی (Negative & So/Such Inversion)',
    titleEn: 'Negative Adverbial & "So + Adj" Inversion',
    formulaEn: 'Not only / Rarely / Seldom / Under no circumstances + Auxiliary + Subject + Main Verb',
    simpleRuleFa:
      'اگر عبارت‌های منفی یا تأکیدی (Not only, Rarely, Only after, So severe) در ابتدای جمله بیایند، جای فعل کمکی و فاعل مانند جمله سؤالی عوض می‌شود.',
    simpleRuleEn:
      'Fronting negative or emphatic expressions triggers auxiliary-before-subject word order for formal academic emphasis.',
    engineeringExampleEn:
      'Not only do shear walls increase lateral stiffness, but they also control interstory drift.',
    engineeringExampleFa:
      'دیوارهای برشی نه‌تنها سختی جانبی را افزایش می‌دهند، بلکه تغییرمکان نسبی طبقات را نیز کنترل می‌کنند.',
    commonPitfallFa:
      'اشتباه رایج: فراموش کردن فعل کمکی do/does/did پس از Not only در زمان حال یا گذشته ساده.',
    linkedLessonId: 'eng_g_c2_01',
    sourceBibId: 'bib_hewings_agiu',
    keywords: ['inversion', 'وارونگی', 'not only', 'rarely', 'seldom', 'so severe'],
  },
  {
    id: 'gram_sv_agreement',
    cefrRange: 'A2–B2',
    titleFa: 'تطابق فاعل و فعل در جملات طولانی مهندسی',
    titleEn: 'Subject–Verb Agreement Across Prepositional Phrases',
    formulaEn: 'Head Noun + [of/in/under/with ...] + Verb matching Head Noun (not the closest noun)',
    simpleRuleFa:
      'در متون عمران اغلب بین فاعل اصلی و فعل چند عبارت حرف‌اضافه‌ای قرار می‌گیرد؛ فعل باید با «هسته اصلی فاعل» مطابقت کند. همچنین در «Neither A nor B» فعل از نزدیک‌ترین اسم (B) تبعیت می‌کند.',
    simpleRuleEn:
      'Match the verb to the head noun—ignore intervening prepositional phrases ("The durability of coastal concrete bridges depends..."). With "Neither A nor B", agree with B.',
    engineeringExampleEn:
      'The compressive strength of high-performance concrete cylinders increases significantly after 28 days.',
    engineeringExampleFa:
      'مقاومت فشاری استوانه‌های بتن با عملکرد بالا پس از ۲۸ روز به‌طور معناداری افزایش می‌یابد.',
    commonPitfallFa:
      'اشتباه رایج: جمع بستن فعل به خاطر اسم جمعِ داخل عبارت حرف‌اضافه‌ای (cylinders) به جای هسته مفرد (strength).',
    linkedLessonId: 'eng_g_a1_01',
    sourceBibId: 'bib_swan_peu',
    keywords: ['agreement', 'تطابق', 'فاعل', 'neither', 'nor', 'singular', 'plural'],
  },
  {
    id: 'gram_articles_uncountable',
    cefrRange: 'A1–B2',
    titleFa: 'اسامی غیرقابل‌شمارش مهندسی و حروف تعریف (a/an/the)',
    titleEn: 'Uncountable Engineering Nouns & Articles',
    formulaEn: 'Uncountable (no -s, no a/an): concrete, steel, equipment, research, information, sand, gravel',
    simpleRuleFa:
      'در انگلیسی مهندسی واژگانی مانند equipment، research، information، concrete (به معنای مصالح)، sand و mortar غیرقابل‌شمارش‌اند و «s» جمع یا «a/an» نمی‌گیرند.',
    simpleRuleEn:
      'Material and mass nouns such as equipment, research, information, concrete, and formwork are uncountable: never write "equipments" or "an information".',
    engineeringExampleEn:
      'The laboratory ordered new geotechnical testing equipment for triaxial shear research.',
    engineeringExampleFa:
      'آزمایشگاه تجهیزات جدید آزمایش ژئوتکنیک برای پژوهش برش سه‌محوری سفارش داد.',
    commonPitfallFa:
      'اشتباه رایج فارسی‌زبانان: نوشتن «equipments»، «informations» یا «researches».',
    linkedLessonId: 'eng_g_a2_01',
    sourceBibId: 'bib_swan_peu',
    keywords: ['uncountable', 'articles', 'حرف تعریف', 'equipment', 'research', 'information', 'concrete'],
  },
  {
    id: 'gram_contrast_unlike_although',
    cefrRange: 'B1–C1',
    titleFa: 'تمایز «Unlike / In spite of» با «Although / Whereas» (پرتکرار در کلوزتست)',
    titleEn: 'Contrast Markers: Unlike / In spite of vs. Although / Whereas',
    formulaEn: 'Unlike / In spite of + NP  |  Although / Whereas + Subject + Verb',
    simpleRuleFa:
      'پیش از یک اسم یا گروه اسمی بدون فعل (مثل behaviorists) فقط حرف اضافهٔ تقابلی (Unlike / In spite of / Despite) به کار می‌رود؛ برای اتصال دو جمله‌وارهٔ کامل باید از Although یا Whereas استفاده شود.',
    simpleRuleEn:
      'Use "Unlike" or "In spite of" strictly before a noun phrase, and "Although" or "Whereas" before a complete clause with a finite verb.',
    engineeringExampleEn:
      'Unlike unreinforced masonry, ductile steel frames dissipate cyclic seismic energy safely.',
    engineeringExampleFa:
      'برخلاف بناییِ غیرمسلح، قاب‌های فولادی شکل‌پذیر انرژی چرخه‌ای زلزله را به‌صورت ایمن مستهلک می‌کنند.',
    commonPitfallFa:
      'دام ارشد ۱۴۰۵ (سؤال ۹) و ۱۴۰۰ (سؤال ۱۴): به کار بردن Although یا Whereas پیش از یک اسم تنها یا یک جملهٔ تک‌فعلی.',
    linkedLessonId: 'eng_g_b2_01',
    sourceBibId: 'bib_swan_peu',
    keywords: ['unlike', 'although', 'whereas', 'in spite of', 'despite', 'تقابل', 'کلوزتست'],
  },
  {
    id: 'gram_parallelism_correlative',
    cefrRange: 'B1–C1',
    titleFa: 'ساختار موازی (Parallelism) در فعل‌ها و مکمل‌های عطفی',
    titleEn: 'Parallel Verbs & Correlative Complements',
    formulaEn: 'V₁ + and + V₂  |  take X as [NP₁] and as [NP₂]',
    simpleRuleFa:
      'در کلوزتست‌های کنکور ارشد، دو فعل یا گروه اسمی متصل‌شده با «and / or / but» باید هم‌زمان، هم‌وجه (معلوم/مجهول) و هم‌مقوله باشند.',
    simpleRuleEn:
      'Items linked by coordinating conjunctions must share identical grammatical form, tense, and voice.',
    engineeringExampleEn:
      'Old drainage culverts were not reinforced and depended heavily on stone arching.',
    engineeringExampleFa:
      'آب‌گذرهای قدیمی مسلح نبودند و به‌شدت به قوس سنگی وابسته بودند.',
    commonPitfallFa:
      'آزمون‌شده در ارشد ۱۴۰۳ (Q8)، ۱۴۰۱ (Q12 و Q15): شکستن توازی با افزودن which یا تغییر شکل فعل پس از and.',
    linkedLessonId: 'eng_g_b2_01',
    sourceBibId: 'bib_swan_peu',
    keywords: ['parallel', 'parallelism', 'موازی', 'توازی', 'and', 'take as', 'کلوزتست'],
  },
  {
    id: 'gram_modifier_order_participle',
    cefrRange: 'B1–C1',
    titleFa: 'ترتیب «قید + صفت مفعولی + اسم» و جمله‌واره‌های وصفی (V-ing / to be + V₃)',
    titleEn: 'Adverb–Participle Order & Non-Finite Elaboration Clauses',
    formulaEn: 'a + adv (-ly) + V-ed + N  |  Clause, V-ing ...  |  to be + V₃ + by ...',
    simpleRuleFa:
      'در گروه اسمی، قید حالت قبل از صفت مفعولی و اسم می‌آید (a poorly managed classroom). پس از ویرگول در انتهای جمله برای توضیح تکمیلی می‌توان از V-ing و در ساختار مجهول بدون فاعل جدید از «to be + V₃» استفاده کرد.',
    simpleRuleEn:
      'Place modifying adverbs before past participles inside noun phrases, use trailing V-ing clauses for elaboration, and use passive infinitives ("to be accompanied by") when no finite subject is added.',
    engineeringExampleEn:
      'Seepage accelerates rapidly beneath a poorly compacted earth embankment.',
    engineeringExampleFa:
      'تراوش در زیر یک خاکریز خاکی با تراکم ضعیف به‌سرعت افزایش می‌یابد.',
    commonPitfallFa:
      'آزمون‌شده در کلوزتست ۱۴۰۵ (Q8: studying)، ۱۴۰۲ (Q9: poorly managed classroom) و ۱۴۰۰ (Q13: to be accompanied).',
    linkedLessonId: 'eng_g_c1_01',
    sourceBibId: 'bib_hewings_agiu',
    keywords: ['participle', 'adverb', 'order', 'قید', 'صفت مفعولی', 'اسم فاعل', 'مصدر مجهول'],
  },
  {
    id: 'gram_demonstrative_perfect_modals',
    cefrRange: 'B2–C2',
    titleFa: 'ضمیر اشارهٔ «that of» و ساختارهای کامل مجهول (for/since و semicolon)',
    titleEn: 'Demonstrative "that of" & Perfect Passive Modals',
    formulaEn: 'One of the [N_pl] is that of ...  |  Clause; S + could have been + V₃  |  For X yrs, S + has been + V₃',
    simpleRuleFa:
      'برای پرهیز از تکرار اسم مفرد در مقایسه از «that of» (و جمع: «those of») استفاده کنید. پس از نقطه‌ویرگول جملهٔ مستقل کامل می‌آید و با بازهٔ زمانی «For ... years» برای فاعل غیرجاندار از ماضی نقلی مجهول بهره ببرید.',
    simpleRuleEn:
      'Use "that of" / "those of" to prevent noun repetition; follow semicolons with complete clauses and use present perfect passive with ongoing duration phrases.',
    engineeringExampleEn:
      'For two decades, no significant improvement in concrete scaling resistance has been observed.',
    engineeringExampleFa:
      'طی دو دهه، هیچ بهبود محسوسی در مقاومت پوسته‌شدگی بتن مشاهده نشده است.',
    commonPitfallFa:
      'آزمون‌شده در ۱۴۰۴ (Q10)، ۱۴۰۳ (Q10)، ۱۴۰۲ (Q8)، ۱۴۰۱ (Q14: پرهیز از that it) و ۱۴۰۰ (Q15: has been observed).',
    linkedLessonId: 'eng_g_c1_01',
    sourceBibId: 'bib_hewings_agiu',
    keywords: ['that of', 'those of', 'semicolon', 'perfect passive', 'could have been', 'has been observed', 'ماضی نقلی مجهول'],
  },
];

export const COACH_SPEAKING_SCENARIOS: SpeakingScenarioTemplate[] = [
  {
    id: 'spk_thesis_defense',
    titleFa: '۱. افتتاحیه دفاع پایان‌نامه یا ارائه پروژه عمران',
    titleEn: '1. Civil Engineering Thesis / Capstone Defense Opening',
    contextFa: 'شروع منسجم ارائه انگلیسی در برابر هیئت داوران یا کنفرانس مهندسی عمران (۶۰ تا ۹۰ ثانیه).',
    contextEn: 'Structured 60–90 second opening for a thesis defense, seminar, or civil conference talk.',
    cefrTag: 'B1–C1',
    moves: [
      {
        stepFa: 'خوش‌آمدگویی و عنوان پژوهش',
        stepEn: 'Greeting & Topic Statement',
        b1PhraseEn: 'Good morning everyone. Today I am going to present my project on [topic].',
        c1PhraseEn: 'Good morning, committee members. Today I will present our investigation into [topic].',
        tipFa: 'با سرعت آرام (حدود ۱۲۰ کلمه در دقیقه) شروع کنید و روی کلیدواژه عنوان مکث کوتاه بگذارید.',
      },
      {
        stepFa: 'بیان مسئله مهندسی و اهمیت آن',
        stepEn: 'Engineering Problem & Motivation',
        b1PhraseEn: 'This problem is important because [failure/cost/safety issue] affects many structures.',
        c1PhraseEn: 'This research addresses a critical engineering challenge: [specific gap or vulnerability].',
        tipFa: 'به جای کلی‌گویی، یک پیامد واقعی (ایمنی لرزه‌ای، نشست، دوام یا هزینه) را نام ببرید.',
      },
      {
        stepFa: 'روش‌شناسی و نقشه ارائه',
        stepEn: 'Methodology & Signposting',
        b1PhraseEn: 'First, I will explain the materials and test setup. Next, I will show the main results.',
        c1PhraseEn: 'I have structured this presentation into three parts: experimental methodology, numerical validation, and design recommendations.',
        tipFa: 'نقشه‌راه سه‌بخشی به شنونده کمک می‌کند ساختار بحث شما را به‌راحتی دنبال کند.',
      },
    ],
    modelScriptB1:
      'Good morning everyone. Today I am going to present my civil engineering project on concrete durability in coastal areas. This topic is important because chloride corrosion damages reinforced concrete bridges and increases maintenance costs. First, I will explain our laboratory mix design. Next, I will show the 28-day compressive strength results, and finally I will share two practical recommendations.',
    modelScriptC1:
      'Good morning, esteemed committee members. Today I will present our investigation into chloride-induced corrosion in coastal reinforced concrete girders. Addressing this degradation mechanism is critical because premature rebar depassivation substantially reduces bridge service life. I have structured this talk into three concise sections: our experimental durability program, finite-element validation, and code-oriented design recommendations.',
    checklistFa: [
      'عنوان پژوهش و کلیدواژه گرایش عمران را شفاف و با تلفظ درست بیان کردم.',
      'مسئله مهندسی و دلیل اهمیت آن را در حداکثر ۲ جمله روشن توضیح دادم.',
      'نقشه‌راه ارائه (First / Next / Finally) را برای شنونده مشخص کردم.',
    ],
    checklistEn: [
      'Stated the topic and key civil engineering terms clearly.',
      'Explained the engineering problem and motivation in 1–2 concise sentences.',
      'Signposted the structure clearly (First / Next / Finally).',
    ],
    sourceBibId: 'bib_online_purdue_manchester',
  },
  {
    id: 'spk_lab_results',
    titleFa: '۲. توضیح آزمایشگاه (مکانیک خاک، بتن یا هیدرولیک) و نتایج',
    titleEn: '2. Explaining a Laboratory Test & Interpreting Results',
    contextFa: 'ارائه شفاهی روش آزمایش، متغیرها و تفسیر محتاطانه نتایج آزمایشگاهی در کلاس یا سمینار.',
    contextEn: 'Walking faculty or teammates through test setup, measured variables, and cautious findings.',
    cefrTag: 'B1–C1',
    moves: [
      {
        stepFa: 'معرفی آزمایش و استاندارد',
        stepEn: 'Test Objective & Standard',
        b1PhraseEn: 'We carried out a [test name] test to measure [property] of the sample.',
        c1PhraseEn: 'To quantify [property], we conducted a series of [test name] tests following standard procedures.',
        tipFa: 'از هم‌آیی دقیق «conduct / carry out a test» به جای «do a test» استفاده کنید.',
      },
      {
        stepFa: 'شرح متغیرها و کنترل شرایط',
        stepEn: 'Variables & Procedure (Passive)',
        b1PhraseEn: 'Three samples were prepared with different [parameter] values and tested under load.',
        c1PhraseEn: 'Specimens were prepared across three [parameter] ratios while curing temperature was held constant.',
        tipFa: 'در توضیح روش آزمایش، زمان گذشته مجهول (were prepared / were tested) طبیعی‌ترین حالت است.',
      },
      {
        stepFa: 'بیان محتاطانه یافته اصلی',
        stepEn: 'Cautious Finding (Hedging)',
        b1PhraseEn: 'The results show that when [X] increases, [Y] decreases clearly.',
        c1PhraseEn: 'The measured trend indicates that increasing [X] tends to reduce [Y] under the tested conditions.',
        tipFa: 'از ادعای مطلق بپرهیزید و محدوده آزمایش خود را ذکر کنید.',
      },
    ],
    modelScriptB1:
      'We carried out an unconfined compression test to measure the strength of compacted clay samples. Three specimens were prepared at different moisture contents and loaded until failure. The results show that when moisture is close to the optimum level, shear strength reaches its peak value.',
    modelScriptC1:
      'To evaluate moisture sensitivity in compacted subgrade clay, we conducted a series of unconfined compression tests across three molding water contents while compactive effort was held constant. The measured data indicate that specimens compacted near optimum moisture content exhibit substantially higher peak shear strength before brittle softening occurs.',
    checklistFa: [
      'برای شرح مراحل آزمایش از ساختار گذشته مجهول (were prepared / were tested) استفاده کردم.',
      'نام واحدها و متغیرهای کلیدی (moisture content / shear strength) را دقیق تلفظ کردم.',
      'نتیجه‌گیری را با بیان علمی محتاطانه (indicates / suggests) ارائه دادم.',
    ],
    checklistEn: [
      'Used past passive voice accurately for laboratory procedures.',
      'Named measured properties and units clearly.',
      'Used cautious academic phrasing (indicates / suggests) for conclusions.',
    ],
    sourceBibId: 'bib_swales_feak',
  },
  {
    id: 'spk_site_briefing',
    titleFa: '۳. گزارش پیشرفت کارگاه ساختمانی و هماهنگی ایمنی (HSE)',
    titleEn: '3. Construction Site Progress & Safety (HSE) Briefing',
    contextFa: 'ارائه کوتاه مهندس کارگاه برای هماهنگی پیمانکار، برنامه زمان‌بندی و نکات ایمنی روز.',
    contextEn: 'Concise site engineer briefing covering schedule progress, bottlenecks, and safety actions.',
    cefrTag: 'A2–B2',
    moves: [
      {
        stepFa: 'وضعیت پیشرفت فعلی',
        stepEn: 'Current Progress Update',
        b1PhraseEn: 'So far, our crew has completed [activity] on the north foundation.',
        c1PhraseEn: 'As of this morning, formwork installation for Sector B is 85% complete and on track with the baseline schedule.',
        tipFa: 'زمان حال کامل (has completed) برای گزارش پیشرفت تا این لحظه دقیق‌ترین انتخاب است.',
      },
      {
        stepFa: 'اشاره به گلوگاه یا ریسک زمان‌بندی',
        stepEn: 'Bottleneck & Mitigation',
        b1PhraseEn: 'However, rebar delivery is delayed by one day, so we will shift crew work to curing.',
        c1PhraseEn: 'However, a 24-hour rebar delivery delay threatens the critical path; consequently, we are reallocating crews to preserve float.',
        tipFa: 'مشکل را بلافاصله همراه با راه‌حل عملی (mitigation) بیان کنید.',
      },
      {
        stepFa: 'تأکید بر ایمنی کارگاه (HSE)',
        stepEn: 'HSE Safety Reminder',
        b1PhraseEn: 'Before excavation starts, all workers must check trench shoring and wear full PPE.',
        c1PhraseEn: 'Prior to deep excavation, supervisors must verify trench shoring integrity and enforce full PPE compliance across Zone 2.',
        tipFa: 'در دستورات ایمنی از فعل وجهی «must» برای الزام قطعی استفاده کنید.',
      },
    ],
    modelScriptB1:
      'Good morning team. So far, our crew has completed concrete pouring for the west retaining wall. However, steel rebar delivery is delayed by one day, so we will shift workers to formwork cleaning today. Finally, before excavation starts in Zone 2, everyone must check trench shoring and wear full PPE.',
    modelScriptC1:
      'Good morning everyone. As of 8:00 AM, concrete placement for the west retaining wall is complete and curing blankets are in place. Because a 24-hour rebar delivery delay could impact the critical path, we are resequencing formwork crews to maintain schedule float. Prior to resuming deep excavation in Zone 2, supervisors must verify shoring stability and enforce full PPE compliance.',
    checklistFa: [
      'پیشرفت واقعی کار را با حال کامل یا درصد دقیق گزارش کردم.',
      'تأخیر کارگاه را همراه با اقدام اصلاحی (mitigation) بیان کردم.',
      'الزامات ایمنی (shoring, PPE) را شفاف و بدون ابهام اعلام کردم.',
    ],
    checklistEn: [
      'Reported progress accurately with present perfect or clear status.',
      'Paired schedule risk with an actionable mitigation step.',
      'Communicated mandatory HSE safety checks unambiguously.',
    ],
    sourceBibId: 'bib_ibbotson_cefe',
  },
  {
    id: 'spk_qa_reviewer',
    titleFa: '۴. پاسخ حرفه‌ای به پرسش داوران و استاد راهنما (Q&A)',
    titleEn: '4. Handling Tough Committee & Peer-Review Questions',
    contextFa: 'نحوه پاسخ مؤدبانه، علمی و دقیق به سؤالات چالشی یا محدودیت‌های مدل بدون دفاعی‌شدن.',
    contextEn: 'Responding calmly, accurately, and transparently to challenging Q&A or reviewer critique.',
    cefrTag: 'B2–C2',
    moves: [
      {
        stepFa: 'تأیید و قدردانی از نکته داور',
        stepEn: 'Acknowledge the Question',
        b1PhraseEn: 'Thank you for that question. That is a very important point about [topic].',
        c1PhraseEn: 'Thank you for raising that point; accounting for [factor] is indeed essential in real design.',
        tipFa: '۲ ثانیه مکث کوتاه و تشکر حرفه‌ای به شما زمان می‌دهد پاسخ دقیق‌تری بچینید.',
      },
      {
        stepFa: 'پاسخ مستقیم همراه با محدوده مدل',
        stepEn: 'Direct Answer + Scope Transparency',
        b1PhraseEn: 'In this study, we focused on [scope], because [reason].',
        c1PhraseEn: 'Within the scope of our current model, we assumed [assumption] to isolate [variable]; however, we recognize its limitation under [condition].',
        tipFa: 'پذیرش شفاف محدودیت مدل نشانه بلوغ علمی است، نه ضعف!',
      },
      {
        stepFa: 'پیشنهاد گام بعدی پژوهش',
        stepEn: 'Future Extension',
        b1PhraseEn: 'In our next step, we plan to test [factor] as well.',
        c1PhraseEn: 'Incorporating nonlinear soil–structure interaction under soft-clay profiles is our immediate priority for the next phase.',
        tipFa: 'پاسخ را با یک گام روبه‌جلو و سازنده ببندید.',
      },
    ],
    modelScriptB1:
      'Thank you for that question. Soil-structure interaction is a very important factor. In this project, we assumed a fixed base to compare two steel bracing systems clearly. In our next step, we plan to model flexible clay foundations to see how the base shear changes.',
    modelScriptC1:
      'Thank you for raising that important point. Accounting for soil–structure interaction is indeed critical on soft deposits. Within the scope of this study, we adopted a fixed-base assumption to isolate the comparative ductility of the two bracing frames. Extending the finite-element model to incorporate flexible subgrade springs is our immediate priority for future work.',
    checklistFa: [
      'با احترام و خونسردی سؤال داور را تأیید کردم.',
      'مرزها و فرضیات مدل خود را شفاف و بدون توجیه غیرعلمی بیان کردم.',
      'مسیر توسعه یا آزمایش تکمیلی را مشخص کردم.',
    ],
    checklistEn: [
      'Acknowledged the reviewer’s question respectfully.',
      'Explained model scope and assumptions honestly without overclaiming.',
      'Closed with a concrete next step or extension.',
    ],
    sourceBibId: 'bib_online_purdue_manchester',
  },
  {
    id: 'spk_graph_equation',
    titleFa: '۵. تفسیر نمودار مهندسی و خوانش معادلات در ارائه',
    titleEn: '5. Describing Engineering Graphs, Curves & Equations Aloud',
    contextFa: 'نحوه توصیف دقیق محورها، شیب، نقطه تسلیم، روند صعودی/نزولی و معادله روی اسلاید.',
    contextEn: 'Guiding an audience through axes, slopes, peak points, and governing formulas smoothly.',
    cefrTag: 'B1–C1',
    moves: [
      {
        stepFa: 'معرفی محورهای افقی و عمودی',
        stepEn: 'Orient the Audience to Axes',
        b1PhraseEn: 'In this graph, the horizontal axis shows [X] and the vertical axis shows [Y].',
        c1PhraseEn: 'Figure 2 plots [Y] along the vertical ordinate against [X] on the horizontal abscissa.',
        tipFa: 'همیشه قبل از گفتن روند، واحد هر دو محور (مثلاً MPa و mm) را روشن کنید.',
      },
      {
        stepFa: 'توصیف روند و نقطه بحرانی',
        stepEn: 'Describe Trend & Critical Point',
        b1PhraseEn: 'First, the curve rises linearly up to the yield point; then it flattens out before failure.',
        c1PhraseEn: 'Up to the proportional limit, stress increases linearly with strain; beyond yielding, the member undergoes pronounced plastic deformation prior to fracture.',
        tipFa: 'از افعال دقیق حرکت نمودار استفاده کنید: rise sharply, plateau, peak at, drop gradually.',
      },
      {
        stepFa: 'تفسیر معنای مهندسی نمودار',
        stepEn: 'Engineering Takeaway',
        b1PhraseEn: 'This means the steel bar can bend safely before it breaks.',
        c1PhraseEn: 'This wide plastic plateau confirms adequate ductility for seismic energy dissipation.',
        tipFa: 'مخاطب مهندسی همیشه می‌خواهد بداند «این نمودار در طراحی چه معنایی دارد؟».',
      },
    ],
    modelScriptB1:
      'In this graph, the horizontal axis shows axial strain and the vertical axis shows tensile stress in megapascals. First, the curve rises linearly up to the yield stress at 400 MPa. Then it flattens out during plastic deformation before reaching ultimate strength. This means the steel rebar gives clear warning before failure.',
    modelScriptC1:
      'Figure 2 plots axial tensile stress in megapascals against dimensionless strain for Grade 400 reinforcing steel. Within the elastic region, stress increases linearly in proportion to Young’s modulus until yielding initiates at 400 MPa. Beyond the yield plateau, strain hardening raises capacity to ultimate rupture, confirming the ductility required for seismic detailing.',
    checklistFa: [
      'هر دو محور افقی و عمودی همراه با واحد فیزیکی معرفی شدند.',
      'تغییر رفتار نمودار (خطی / تسلیم / گسیختگی) با واژگان دقیق بیان شد.',
      'پیام کاربردی نمودار برای طراحی سازه جمع‌بندی شد.',
    ],
    checklistEn: [
      'Introduced both axes along with physical units.',
      'Described linear slope, yield transition, and peak behavior precisely.',
      'Summarized the practical engineering takeaway.',
    ],
    sourceBibId: 'bib_ibbotson_peiu',
  },
  {
    id: 'spk_process_explain',
    titleFa: '۶. توضیح گام‌به‌گام یک فرایند مهندسی (تصفیه، تحکیم یا ساخت)',
    titleEn: '6. Explaining a Step-by-Step Civil Engineering Process',
    contextFa: 'بیان روان و منظم توالی مراحل فنی با ادات ربط ترتیبی (First, Subsequently, Consequently).',
    contextEn: 'Explaining a multi-stage physical or construction sequence with crisp transitions.',
    cefrTag: 'A2–B2',
    moves: [
      {
        stepFa: 'معرفی هدف فرایند',
        stepEn: 'State Process Purpose',
        b1PhraseEn: 'This process removes suspended solids from raw water in three main stages.',
        c1PhraseEn: 'Conventional surface-water treatment removes turbidity and pathogens through a sequential multi-barrier process.',
        tipFa: 'در جمله اول تعداد مراحل کلیدی را اعلام کنید تا شنونده تصویر کلی داشته باشد.',
      },
      {
        stepFa: 'اتصال گام‌ها با ترتیب روشن',
        stepEn: 'Sequence Stages Clearly',
        b1PhraseEn: 'First, coagulants are added. Next, fine particles form flocs and settle in the basin. Finally, water passes through sand filters.',
        c1PhraseEn: 'Initially, coagulants destabilize colloidal particles; subsequently, gentle flocculation promotes settling in sedimentation basins prior to rapid granular filtration.',
        tipFa: 'از تنوع ادات توالی (Initially / Subsequently / Prior to / Finally) استفاده کنید.',
      },
      {
        stepFa: 'بیان خروجی نهایی فرایند',
        stepEn: 'Final Outcome',
        b1PhraseEn: 'As a result, the treated water meets safe drinking quality standards.',
        c1PhraseEn: 'Consequently, effluent turbidity drops below regulatory limits prior to final disinfection.',
        tipFa: 'جمله پایانی باید نتیجه قابل اندازه‌گیری فرایند را نشان دهد.',
      },
    ],
    modelScriptB1:
      'Water treatment cleans raw river water in three main steps. First, coagulants are mixed into the water so tiny particles stick together. Next, the heavier flocs settle to the bottom of the sedimentation basin. Finally, the clear water passes through sand filters before disinfection, so it meets safe drinking standards.',
    modelScriptC1:
      'Conventional surface-water treatment achieves safe potable quality through a sequential multi-barrier process. Initially, chemical coagulants destabilize suspended colloids; subsequently, gentle flocculation aggregates particles so they settle out in sedimentation basins. Prior to distribution, clarified water passes through granular media filters and final disinfection, thereby ensuring compliance with drinking-water turbidity limits.',
    checklistFa: [
      'هدف کلی فرایند در جمله آغازین مشخص شد.',
      'مراحل به ترتیب منطقی با ادات ربط (First / Subsequently / Finally) به هم پیوستند.',
      'فعل‌های مجهول و اصطلاحات تخصصی به‌درستی به کار رفتند.',
    ],
    checklistEn: [
      'Stated the overall objective of the process clearly.',
      'Connected stages logically using sequence markers.',
      'Used accurate technical verbs and passive structures.',
    ],
    sourceBibId: 'bib_williams_ese',
  },
];

export const COACH_SAMPLE_PASSAGES: CoachSampleText[] = [
  {
    id: 'sample_geo_b2',
    labelFa: 'مکانیک خاک (B2–C1)',
    labelEn: 'Geotechnical (B2–C1)',
    levelTag: 'B2–C1',
    text: 'When a heavy embankment is constructed over saturated soft clay, excess pore-water pressure builds up immediately because low hydraulic conductivity prevents rapid drainage. Consequently, primary consolidation occurs gradually as effective stress increases, which may induce differential settlement unless vertical drains are installed prior to construction.',
  },
  {
    id: 'sample_str_c1',
    labelFa: 'سازه و زلزله (C1)',
    labelEn: 'Structural & Seismic (C1)',
    levelTag: 'C1',
    text: 'In seismic design of reinforced concrete moment frames, plastic hinges are intentionally detailed to form in beams rather than columns. Although this capacity-design approach requires stricter transverse reinforcement, it mitigates soft-story collapse mechanisms and allows the structure to dissipate earthquake energy through ductile flexural yielding.',
  },
  {
    id: 'sample_hyd_b1',
    labelFa: 'هیدرولیک کانال باز (B1–B2)',
    labelEn: 'Hydraulics (B1–B2)',
    levelTag: 'B1–B2',
    text: 'If supercritical flow on a steep spillway enters a flat stilling basin, a hydraulic jump occurs and specific energy is dissipated rapidly. Baffle blocks are placed along the concrete apron to stabilize the jump, thereby preventing severe riverbed scour downstream of the dam.',
  },
  {
    id: 'sample_cem_a2',
    labelFa: 'کارگاه ساختمانی (A2–B1)',
    labelEn: 'Site Construction (A2–B1)',
    levelTag: 'A2–B1',
    text: 'Before concrete is poured into the column formwork, the site engineer must inspect the rebar cover and verify that all shoring is secure. Proper curing keeps moisture inside the fresh concrete so compressive strength develops without shrinkage cracks.',
  },
];

export const COACH_SAMPLE_DRAFTS: CoachSampleText[] = [
  {
    id: 'draft_informal',
    labelFa: 'پیش‌نویس با خطاهای رایج دانشجویی (برای تست اصلاح)',
    labelEn: 'Student Draft With Common Pitfalls',
    levelTag: 'Needs Revision',
    text: 'In this research, i tested a lot of concrete cylinders with new equipments. The beam strength depend of the water-cement ratio, that is very big factor. Our data don\'t have any error and always proves 100% that silica fume is very good. We also discussed about the settlement in soft clay.',
  },
  {
    id: 'draft_academic',
    labelFa: 'پاراگراف آکادمیک استاندارد (برای مقایسه)',
    labelEn: 'Clean Academic Engineering Draft',
    levelTag: 'Academic C1',
    text: 'In this experimental study, twelve concrete cylinders were cured for 28 days to evaluate chloride resistance. Although lower water-to-cement ratios increased mix viscosity, the observed trend suggests that incorporating silica fume may substantially reduce permeability. Consequently, further long-term exposure testing is recommended prior to coastal bridge implementation.',
  },
];
