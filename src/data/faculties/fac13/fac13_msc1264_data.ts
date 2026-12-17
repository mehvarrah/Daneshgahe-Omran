/**
 * Faculty 13 (ENG-000): Iranian Civil Engineering M.Sc. (Code 1264) Prep Dataset
 *
 * Scientific & Copyright Compliance:
 * - Zero fabricated "official past-year Sanjesh questions": every item is 100% original
 *   exam-style practice (`origin: 'original_exam_style'`).
 * - Official yearly question counts, coefficients, negative-marking rules, and exam duration
 *   must always be checked directly against the target year's official Sanjesh registration
 *   booklet at https://www.sanjesh.org (never guessed).
 * - Every sourceBibId references a verified entry in FAC13_BIBLIOGRAPHY.
 */

import type { MscExamSectionId, MscMockExam } from '../../../contracts/english_msc';

export interface MscStrategyModule {
  id: string;
  section: MscExamSectionId;
  titleFa: string;
  titleEn: string;
  summaryFa: string;
  summaryEn: string;
  keyPatternsFa: string[];
  keyPatternsEn: string[];
  sampleEn: string;
  sampleNoteFa: string;
  linkedLessonId: string;
  sourceBibId: string;
}

export const MSC1264_OFFICIAL_NOTICE = {
  officialPortalUrl: 'https://www.sanjesh.org',
  titleFa: 'شفافیت مرجع رسمی سازمان سنجش (کد رشته امتحانی ۱۲۶۴ — مجموعه مهندسی عمران)',
  titleEn: 'Official Verification Notice (Iranian Civil Engineering M.Sc. — Exam Code 1264)',
  bodyFa:
    'درس «زبان عمومی و تخصصی (انگلیسی)» یکی از مواد امتحانی مجموعه مهندسی عمران (کد ۱۲۶۴) در آزمون کارشناسی ارشد ناپیوسته سازمان سنجش آموزش کشور است. از آنجا که تعداد دقیق سؤالات، ضرایب هر گرایش، زمان‌بندی دفترچه و مقررات نمره منفی صرفاً در دفترچه رسمی سازمان سنجش برای هر سال آزمون تعیین می‌شود و ممکن است سالانه تغییر کند، این سامانه از حدس‌زدن یا اعلام اعداد غیررسمی خودداری می‌کند؛ لطفاً جزئیات رسمی سال هدف خود را مستقیماً از وب‌سایت سازمان سنجش (sanjesh.org) بررسی نمایید.',
  bodyEn:
    'General & Specialized Civil Engineering English is an official subject of the Iranian National M.Sc. Civil Engineering exam set (Code 1264), administered by Sanjesh (sanjesh.org). Because exact question counts, specialty coefficients, negative-marking rules, and test durations are governed strictly by each target year’s official Sanjesh registration booklet, this platform does not guess yearly administrative figures—always verify them directly on sanjesh.org.',
  originalityFa:
    'تمامی پرسش‌ها، کلوزتست‌ها و متون این بخش ۱۰۰٪ تألیفی و هم‌سبک آزمون ارشد (Original Exam-Style Practice) هستند و هیچ سؤال جعلی به‌عنوان سؤال رسمی سال‌های گذشته معرفی نشده است.',
  originalityEn:
    'All questions, cloze passages, and reading comprehension texts below are 100% original exam-style practice items—never fabricated or mislabeled as official past-year exam papers.',
} as const;

export const MSC1264_STRATEGY_MODULES: MscStrategyModule[] = [
  {
    id: 'strat_vocab',
    section: 'general_vocab',
    titleFa: '۱. واژگان آکادمیک پرتکرار (AWL) و تمایز معنایی',
    titleEn: '1. High-Yield Academic Vocabulary (AWL) & Precision',
    summaryFa:
      'در بخش واژگان عمومی آزمون ارشد، شناخت خانواده‌های واژگانی Academic Word List، پیشوند/پسوندهای علمی (pre-, sub-, inter-, -tion, -ive) و هم‌آیی‌های فعلی نقش تعیین‌کننده دارد.',
    summaryEn:
      'Exam vocabulary focuses heavily on Coxhead’s Academic Word List (AWL), Latin/Greek technical roots, and precise verb-noun collocations in scientific prose.',
    keyPatternsFa: [
      'به نشانه‌های تقابل در جمله دقت کنید: although, whereas, despite, conversely اغلب کلید حذف گزینه‌های هم‌جهت هستند.',
      'تفاوت واژگان نزدیک به هم را در بافت مهندسی بشناسید (مانند mitigate در برابر aggravate، یا deteriorate در برابر enhance).',
      'واژگان پرکاربردی مانند subsequent, negligible, viable, susceptible و empirical را همراه با حرف اضافه استانداردشان حفظ کنید.',
    ],
    keyPatternsEn: [
      'Track contrast cues (although, whereas, despite, conversely) to eliminate same-polarity distractors immediately.',
      'Master directional academic verbs (mitigate vs. aggravate, dissipate vs. accumulate, govern vs. neglect).',
      'Learn AWL words with their fixed prepositions (susceptible to, attributed to, consistent with, subjected to).',
    ],
    sampleEn:
      'Because cyclic loading gradually ____ the bond between rebar and concrete, designers limit slip at beam–column joints. → deteriorates',
    sampleNoteFa:
      'نکته: فعل «deteriorate» به معنای «تضعیف/فرسوده کردن تدریجی» با قید «gradually» و بافت خستگی چرخه‌ای کاملاً هم‌خوان است.',
    linkedLessonId: 'eng_g_b2_01',
    sourceBibId: 'bib_coxhead_awl',
  },
  {
    id: 'strat_grammar',
    section: 'grammar_structure',
    titleFa: '۲. گرامر آزمونی: جملات وصفی کوتاه‌شده، مجهول و وارونگی',
    titleEn: '2. Exam Grammar: Reduced Clauses, Participles & Inversion',
    summaryFa:
      'بخش گرامر متون دانشگاهی بیشتر حول محور کاهش جملات وصفی (V-ing / V-ed)، ساختارهای شرطی/التزامی (Subjunctive)، وارونگی پس از قیود منفی و تطابق فاعل با فعل در جملات طولانی می‌چرخد.',
    summaryEn:
      'Graduate exam grammar concentrates on reduced relative clauses (present vs. past participles), negative-adverbial inversion, mandative subjunctive, and long-distance subject-verb agreement.',
    keyPatternsFa: [
      'در جملات وصفی کوتاه‌شده: اگر اسم انجام‌دهنده عمل باشد از V-ing (معلوم) و اگر پذیرنده عمل باشد از V-ed (مجهول) استفاده می‌شود.',
      'پس از عبارت‌های منفی در ابتدای جمله (Not only, Seldom, Rarely, Under no circumstances) جای فعل کمکی و فاعل عوض می‌شود.',
      'پس از افعال توصیه و الزام در آیین‌نامه‌ها (require/recommend/mandate that ...) شکل ساده فعل (base verb) در وجه التزامی می‌آید.',
    ],
    keyPatternsEn: [
      'Reduced relatives: use V-ing when the head noun performs the action, and V-ed (past participle) when it receives the action.',
      'Fronted negative adverbials (Not only, Rarely, Under no circumstances) trigger auxiliary-subject inversion.',
      'Code-style verbs (require/stipulate/mandate that...) take the bare infinitive (mandative subjunctive).',
    ],
    sampleEn:
      'The concrete specimens ____ in sulfate solution for 90 days exhibited measurable surface scaling. → immersed (passive reduced relative)',
    sampleNoteFa:
      'نکته: نمونه‌های بتن «غوطه‌ور شده» هستند (مجهول)، بنابراین شکل وصفی مفعولی «immersed» جایگزین «which were immersed» می‌شود.',
    linkedLessonId: 'eng_g_c1_01',
    sourceBibId: 'bib_hewings_agiu',
  },
  {
    id: 'strat_cloze',
    section: 'cloze_passage',
    titleFa: '۳. تکنیک حل کلوزتست مهندسی (پیوستگی متن و هم‌آیی‌ها)',
    titleEn: '3. Technical Cloze Strategy: Discourse Flow & Collocations',
    summaryFa:
      'در کلوزتست تخصصی، پیش از انتخاب گزینه باید کل پاراگراف را در ۲۰ ثانیه سریع بخوانید تا موضوع فنی (مثلاً کربناسیون بتن یا پرش هیدرولیکی) و روابط علت‌ومعلولی جملات روشن شود.',
    summaryEn:
      'Skim the entire cloze paragraph first to identify the physical mechanism, then solve blanks using syntactic slots, discourse connectors, and domain collocations.',
    keyPatternsFa: [
      'ابتدا نقش دستوری جای‌خالی را مشخص کنید (فعل، صفت، حرف ربط یا اصطلاح فنی) تا ۲ گزینه نامرتبط حذف شوند.',
      'ضمایر ارجاعی (this mechanism, such stresses, thereby) همیشه به جمله بلافاصله قبل متصل‌اند.',
      'هم‌آیی‌های ثابت عمران را بشناسید: pore-water pressure, flexural rigidity, hydraulic gradient, critical path.',
    ],
    keyPatternsEn: [
      'Identify the grammatical slot first (verb, modifier, discourse marker, or technical noun) to eliminate invalid options.',
      'Track cohesive anchors ("this phenomenon", "thereby", "consequently") directly across adjacent sentences.',
      'Rely on fixed Civil Engineering collocations: pore-water pressure, alkaline passivation, hydraulic jump, critical path.',
    ],
    sampleEn:
      'Carbon dioxide diffuses into concrete pores, ____ lowers the pH of the pore solution. → which (sentential relative clause)',
    sampleNoteFa:
      'نکته: پس از ویرگول برای ارجاع به کل گزاره قبلی، تنها «which» صحیح است و «that» از نظر گرامری نادرست است.',
    linkedLessonId: 'eng_esp_str_01',
    sourceBibId: 'bib_ibbotson_cefe',
  },
  {
    id: 'strat_reading',
    section: 'civil_esp_reading',
    titleFa: '۴. درک مطلب متون تخصصی عمران (ایده اصلی، استنباط و ارجاع)',
    titleEn: '4. Civil ESP Reading Comprehension: Main Idea & Inference',
    summaryFa:
      'متون تخصصی آزمون ارشد معمولاً از حوزه‌های سازه و زلزله، مکانیک خاک و پی، هیدرولیک، روسازی و مدیریت ساخت انتخاب می‌شوند. تسلط بر «تفاوت واژگان مشابه» و «خوانش نقادانه» کلید درصد بالا است.',
    summaryEn:
      'Specialized passages span structural/seismic mechanics, geotechnics, hydraulics, pavements, and construction management. Precision on confusable terms and cautious inference unlocks high scores.',
    keyPatternsFa: [
      'ابتدا صورت سؤال‌ها را اسکن کنید (کلمات کلیدی مثل NOT mentioned, inferred, primarily concerned with) و سپس پاراگراف هدف را دقیق بخوانید.',
      'گزینه‌هایی که شامل قیدهای مطلق (always, completely eliminates, never, solely) هستند در متون علمی معمولاً دام (distractor) هستند.',
      'در صورت تردید میان دو گزینه در آزمون واقعی با نمره منفی، ریسک پاسخ‌دهی تصادفی را مدیریت کنید و سفید گذاشتن هوشمندانه را تمرین نمایید.',
    ],
    keyPatternsEn: [
      'Scan question stems first for scope markers (NOT supported, inferred, primary purpose) before close-reading the target paragraph.',
      'Treat extreme qualifiers ("always", "eliminates completely", "never") as likely distractors in scientific writing.',
      'Practice disciplined blank-leaving when uncertain under negative-marking conditions rather than guessing blindly.',
    ],
    sampleEn:
      'Base isolation decouples the superstructure from horizontal ground motion, lengthening the fundamental period and reducing interstory drift.',
    sampleNoteFa:
      'نکته: جداساز لرزه‌ای دوره تناوب اصلی را «افزایش» می‌دهد تا شتاب وارد بر سازه و دریفت بین‌طبقه‌ای «کاهش» یابد.',
    linkedLessonId: 'eng_esp_geo_01',
    sourceBibId: 'bib_swales_feak',
  },
];

const CLOZE_PASSAGE_A = `Reinforced concrete structures exposed to coastal environments are highly (10)____ to steel corrosion. Under normal conditions, the high alkalinity of cement pore solution forms a microscopic passive oxide film that protects embedded reinforcing bars. However, airborne chloride ions gradually penetrate the concrete cover through interconnected capillary pores, (11)____ eventually destroys this protective layer once a critical threshold concentration is reached. Because corrosion products occupy a significantly larger volume than the original steel, internal expansive stresses (12)____ along the rebar–concrete interface, causing longitudinal cracking and cover spalling. To (13)____ this deterioration, modern durability codes specify a lower water-to-cementitious-materials ratio, adequate cover thickness, and supplementary cementitious materials (14)____ fly ash or silica fume to refine the pore structure.`;

const READING_PASSAGE_A1 = `Seismic base isolation is a passive structural control strategy designed to protect buildings and bridges from damaging earthquake ground motions. Rather than relying solely on inelastic deformation of beams and columns to dissipate seismic energy, base-isolated structures incorporate horizontally flexible bearings—such as lead-rubber or friction-pendulum devices—between the foundation and the superstructure. By introducing this flexible interface, the fundamental natural period of the building is shifted well beyond the predominant high-energy period range of typical earthquake records. Consequently, horizontal floor accelerations and interstory drifts are substantially reduced, keeping nonstructural components and sensitive equipment operational after a major tremor. Nevertheless, this period shift is accompanied by concentrated lateral displacement across the isolation plane itself, which necessitates an unobstructed seismic gap (moat) around the perimeter and flexible utility connections. Furthermore, engineers must evaluate site soil conditions carefully, because very soft clay deposits amplify long-period ground motions and may cause resonance with an isolated system.`;

const READING_PASSAGE_A2 = `Constructing heavy embankments or shallow foundations over thick deposits of saturated soft clay presents one of the most demanding challenges in geotechnical engineering. Immediately upon load application, the low hydraulic conductivity of fine-grained clay prevents rapid drainage; therefore, the imposed vertical stress is initially carried almost entirely by excess pore-water pressure rather than the soil skeleton. Over months or years, hydraulic gradients drive water slowly out of the voids, transferring load progressively to the mineral particles as effective stress increases—a time-dependent phenomenon known as primary consolidation. Because differential consolidation settlement can induce severe angular distortion in rigid superstructures, geotechnical engineers frequently accelerate drainage prior to construction using prefabricated vertical drains (PVDs) combined with surcharge preloading. Where schedules or settlement tolerances preclude ground improvement, structural loads are instead bypassed directly to deeper, stiffer strata through driven piles or drilled shafts.`;

const CLOZE_PASSAGE_B = `When high-velocity supercritical flow in a steep spillway encounters a flatter downstream apron, it frequently undergoes an abrupt transition to subcritical flow known as a hydraulic jump. During this highly turbulent transition, the water surface rises sharply and intense air entrainment (7)____ within a recirculating roller zone. Although the momentum flux across the jump is conserved when boundary friction is negligible, a substantial fraction of specific energy is (8)____ as heat and acoustic turbulence. Hydraulic engineers intentionally design stilling basins with baffle blocks to stabilize the jump location, (9)____ preventing severe riverbed scour downstream of the dam.`;

const READING_PASSAGE_B1 = `In complex civil infrastructure projects, the Critical Path Method (CPM) provides a rigorous mathematical framework for modeling activity dependencies and predicting minimum project duration. Activities lying along the critical path possess zero total float, meaning that any delay in their completion directly postpones the contractual finish date unless corrective acceleration measures are implemented. Non-critical activities, by contrast, carry positive total float, offering project managers limited scheduling flexibility to level labor and equipment without extending the overall timeline. Disputes frequently arise, however, when owners and contractors disagree over "float ownership"—specifically, whether an owner-caused delay that consumes available float on a non-critical path entitles the contractor to a formal time extension. Modern construction contracts increasingly address this ambiguity through explicit concurrent-delay and float-sharing clauses, emphasizing that contemporaneous schedule updates—rather than retrospective reconstructions—serve as the most defensible evidence in delay claim resolution.`;

export const FAC13_MSC1264_EXAMS: MscMockExam[] = [
  {
    id: 'msc1264_mock_a',
    code: 'MSC-1264 · A',
    titleFa: 'آزمون شبیه‌ساز جامع شماره ۱ (تألیفی هم‌سبک ارشد عمران)',
    titleEn: 'Comprehensive Original Mock Exam A (M.Sc. 1264 Style)',
    subtitleFa: '۲۰ سؤال استاندارد شامل واژگان آکادمیک، گرامر آزمونی، کلوزتست دوام بتن و ۲ متن درک مطلب سازه و ژئوتکنیک',
    subtitleEn: '20 original items: Academic Vocab (5), Exam Grammar (4), Concrete Durability Cloze (5), Seismic & Geotech Reading (6)',
    recommendedMinutes: 25,
    origin: 'original_exam_style',
    questions: [
      /* --- PART 1: GENERAL & ACADEMIC VOCABULARY (5) --- */
      {
        id: 'msca_01',
        section: 'general_vocab',
        cefrLevel: 'B2',
        promptEn:
          'Although preliminary borehole logs appeared uniform, subsequent excavation revealed a ____ clay lens that required redesigning the spread footing.',
        options: ['negligible', 'pronounced', 'redundant', 'reversible'],
        correctIndex: 1,
        explanationFa:
          'ساختار تقابلی «Although» نشان می‌دهد برخلاف یکنواختی ظاهری، یک عدسی رس «بارز/محسوس» (pronounced) کشف شده که بازطراحی پی را ضروری کرده است. گزینه negligible (ناچیز) خلاف معنای جمله است.',
        explanationEn:
          'The contrast ("Although... uniform") points to a prominent/noticeable ("pronounced") clay lens forcing redesign, whereas "negligible" contradicts the consequence.',
        sourceBibId: 'bib_avu_cambridge',
      },
      {
        id: 'msca_02',
        section: 'general_vocab',
        cefrLevel: 'C1',
        promptEn:
          'To ____ the risk of thermal cracking in mass concrete pours, engineers often substitute a portion of Portland cement with ground granulated blast-furnace slag.',
        options: ['aggravate', 'mitigate', 'provoke', 'impede'],
        correctIndex: 1,
        explanationFa:
          'فعل «mitigate» به معنای «کاهش دادن شدت یا تعدیل کردن ریسک/آسیب» هم‌آیی استاندارد با «risk» است (mitigate the risk). گزینه aggravate به معنای «تشدید کردن» است.',
        explanationEn:
          '"Mitigate" ("to make less severe") collocates naturally with "risk", while "aggravate" means to make worse.',
        sourceBibId: 'bib_coxhead_awl',
      },
      {
        id: 'msca_03',
        section: 'general_vocab',
        cefrLevel: 'B2',
        promptEn:
          'The numerical finite-element predictions were highly ____ with the strain-gauge readings recorded during the full-scale bridge load test.',
        options: ['consistent', 'susceptible', 'adjacent', 'indifferent'],
        correctIndex: 0,
        explanationFa:
          'صفت «consistent with» به معنای «سازگار و هم‌خوان با» در گزارش‌های مقایسه مدل عددی و نتایج آزمایشگاهی بسیار پرتکرار است.',
        explanationEn:
          '"Consistent with" means in agreement with, matching empirical load-test measurements.',
        sourceBibId: 'bib_avu_cambridge',
      },
      {
        id: 'msca_04',
        section: 'general_vocab',
        cefrLevel: 'C1',
        promptEn:
          'Because laboratory testing of full-size dams is economically unfeasible, hydraulic engineers rely heavily on ____ relationships validated against scaled physical models.',
        options: ['arbitrary', 'empirical', 'ambiguous', 'superficial'],
        correctIndex: 1,
        explanationFa:
          'صفت «empirical» به معنای «تجربی/مبتنی بر آزمایش و مشاهده» در برابر فرضیات صرفاً تئوریک یا دلخواه (arbitrary) به کار می‌رود.',
        explanationEn:
          '"Empirical" describes relationships derived from observation and experiment rather than arbitrary guesswork.',
        sourceBibId: 'bib_coxhead_awl',
      },
      {
        id: 'msca_05',
        section: 'general_vocab',
        cefrLevel: 'C1',
        promptEn:
          'Improper curing during hot, windy weather can ____ plastic shrinkage cracking long before the concrete slab gains sufficient tensile strength.',
        options: ['precipitate', 'alleviate', 'rectify', 'withstand'],
        correctIndex: 0,
        explanationFa:
          'فعل «precipitate» در انگلیسی آکادمیک به معنای «موجب بروز سریع/تسریع وقوع یک رخداد ناخواسته شدن» است. گزینه‌های alleviate (تسکین دادن) و rectify (اصلاح کردن) معنای مثبت دارند.',
        explanationEn:
          'In formal academic English, "precipitate" means to trigger or hasten an undesirable event such as premature cracking.',
        sourceBibId: 'bib_avu_cambridge',
      },

      /* --- PART 2: EXAM GRAMMAR & STRUCTURE (4) --- */
      {
        id: 'msca_06',
        section: 'grammar_structure',
        cefrLevel: 'C1',
        promptEn:
          'Steel bridge girders ____ to cyclic traffic loading over several decades must be inspected periodically for fatigue cracks near welded stiffeners.',
        options: ['subjecting', 'subjected', 'are subjected', 'having subject'],
        correctIndex: 1,
        explanationFa:
          'این جمله یک جمله وصفی کوتاه‌شده مجهول (reduced passive relative clause) است: اصل آن «which are subjected to...» بوده که با حذف which are به «subjected» تبدیل می‌شود (فعل اصلی جمله must be inspected است).',
        explanationEn:
          'This is a reduced passive relative clause ("which are subjected" → "subjected") modifying "girders", while "must be inspected" is the main verb.',
        sourceBibId: 'bib_hewings_agiu',
      },
      {
        id: 'msca_07',
        section: 'grammar_structure',
        cefrLevel: 'C1',
        promptEn:
          'Not only ____ the lateral stiffness of the frame, but the diagonal steel braces also reduce interstory drift under wind gusts.',
        options: [
          'the shear walls increase',
          'do the shear walls increase',
          'increase the shear walls',
          'are the shear walls increase',
        ],
        correctIndex: 1,
        explanationFa:
          'هنگامی که قید منفی/تأکیدی «Not only» در ابتدای جمله قرار می‌گیرد، ساختار وارونه (inversion) الزامی است: فعل کمکی (do) + فاعل (the shear walls) + فعل ساده (increase).',
        explanationEn:
          'Fronting "Not only" requires auxiliary-subject inversion: "do + the shear walls + increase".',
        sourceBibId: 'bib_hewings_agiu',
      },
      {
        id: 'msca_08',
        section: 'grammar_structure',
        cefrLevel: 'B2',
        promptEn:
          'Seismic building codes mandate that every special moment frame column ____ a flexural capacity exceeding the sum of adjoining beam capacities.',
        options: ['possesses', 'possess', 'possessed', 'to possess'],
        correctIndex: 1,
        explanationFa:
          'پس از افعال الزامی آیین‌نامه‌ای مانند «mandate/require/stipulate that»، در انگلیسی رسمی دانشگاهی از وجه التزامی (mandative subjunctive) یعنی شکل ساده فعل بدون s استفاده می‌شود: «possess».',
        explanationEn:
          'After "mandate that", formal engineering standards use the bare infinitive (mandative subjunctive): "possess".',
        sourceBibId: 'bib_swan_peu',
      },
      {
        id: 'msca_09',
        section: 'grammar_structure',
        cefrLevel: 'C1',
        promptEn:
          '____ the contractor verified the groundwater table elevation prior to deep excavation, the dewatering pumps would have been mobilized on schedule.',
        options: ['If', 'Should', 'Had', 'Were'],
        correctIndex: 2,
        explanationFa:
          'این جمله شرطی نوع سوم با حذف «if» (inverted third conditional) است: «Had the contractor verified...» دقیقاً معادل «If the contractor had verified...» است و با «would have been mobilized» هماهنگ است.',
        explanationEn:
          'An inverted third conditional replaces "If the contractor had verified" with "Had the contractor verified", pairing with "would have been mobilized".',
        sourceBibId: 'bib_hewings_agiu',
      },

      /* --- PART 3: TECHNICAL CLOZE PASSAGE (5) --- */
      {
        id: 'msca_10',
        section: 'cloze_passage',
        cefrLevel: 'B2',
        civilDomain: 'structural',
        passageId: 'cloze_a',
        passageTitleEn: 'Cloze Passage: Chloride-Induced Corrosion in Coastal Concrete',
        passageEn: CLOZE_PASSAGE_A,
        promptEn: 'Blank (10): Reinforced concrete structures exposed to coastal environments are highly ____ to steel corrosion.',
        options: ['immune', 'susceptible', 'resistant', 'adjacent'],
        correctIndex: 1,
        explanationFa:
          'ترکیب «susceptible to» به معنای «آسیب‌پذیر/مستعد در برابر» با بافت محیط ساحلی و خوردگی فولاد کاملاً منطبق است.',
        explanationEn:
          '"Susceptible to" means vulnerable to, matching chloride exposure in coastal environments.',
        sourceBibId: 'bib_wight_rc',
      },
      {
        id: 'msca_11',
        section: 'cloze_passage',
        cefrLevel: 'B2',
        civilDomain: 'structural',
        passageId: 'cloze_a',
        passageTitleEn: 'Cloze Passage: Chloride-Induced Corrosion in Coastal Concrete',
        passageEn: CLOZE_PASSAGE_A,
        promptEn: 'Blank (11): ...through interconnected capillary pores, ____ eventually destroys this protective layer...',
        options: ['that', 'what', 'which', 'where'],
        correctIndex: 2,
        explanationFa:
          'پس از ویرگول، برای ارجاع به کل فرایند نفوذ یون کلرید در گزاره قبلی، صرفاً ضمیر موصولی غیرتوصیفی «which» صحیح است.',
        explanationEn:
          'A non-defining sentential relative clause after a comma requires "which" (never "that").',
        sourceBibId: 'bib_murphy_egiu',
      },
      {
        id: 'msca_12',
        section: 'cloze_passage',
        cefrLevel: 'B2',
        civilDomain: 'structural',
        passageId: 'cloze_a',
        passageTitleEn: 'Cloze Passage: Chloride-Induced Corrosion in Coastal Concrete',
        passageEn: CLOZE_PASSAGE_A,
        promptEn: 'Blank (12): ...internal expansive stresses ____ along the rebar–concrete interface, causing longitudinal cracking...',
        options: ['dissipate', 'develop', 'vanish', 'comply'],
        correctIndex: 1,
        explanationFa:
          'فعل «develop» به معنای «ایجاد شدن / توسعه یافتن» در ترکیب «stresses develop» بسیار رایج است و علت ترک‌خوردگی طولی را بیان می‌کند.',
        explanationEn:
          '"Stresses develop" is the standard engineering collocation describing the buildup of internal expansive stress.',
        sourceBibId: 'bib_ibbotson_peiu',
      },
      {
        id: 'msca_13',
        section: 'cloze_passage',
        cefrLevel: 'B2',
        civilDomain: 'structural',
        passageId: 'cloze_a',
        passageTitleEn: 'Cloze Passage: Chloride-Induced Corrosion in Coastal Concrete',
        passageEn: CLOZE_PASSAGE_A,
        promptEn: 'Blank (13): To ____ this deterioration, modern durability codes specify a lower water-to-cementitious-materials ratio...',
        options: ['accelerate', 'curb', 'induce', 'ignore'],
        correctIndex: 1,
        explanationFa:
          'فعل «curb» به معنای «مهار کردن/کنترل کردن» هدف آیین‌نامه‌های دوام برای جلوگیری از فرسایش و زوال بتن است.',
        explanationEn:
          '"Curb" means to restrain or control deterioration, aligning with durability code measures.',
        sourceBibId: 'bib_wight_rc',
      },
      {
        id: 'msca_14',
        section: 'cloze_passage',
        cefrLevel: 'B2',
        civilDomain: 'structural',
        passageId: 'cloze_a',
        passageTitleEn: 'Cloze Passage: Chloride-Induced Corrosion in Coastal Concrete',
        passageEn: CLOZE_PASSAGE_A,
        promptEn: 'Blank (14): ...supplementary cementitious materials ____ fly ash or silica fume to refine the pore structure.',
        options: ['such as', 'instead of', 'regardless of', 'prior to'],
        correctIndex: 0,
        explanationFa:
          'خاکستر بادی (fly ash) و میکروسیلیس (silica fume) مصداق‌های مصالح سیمانی مکمل هستند، پس عبارت «such as» (مانند) صحیح است.',
        explanationEn:
          'Fly ash and silica fume are examples of supplementary cementitious materials, requiring "such as".',
        sourceBibId: 'bib_ching_mamlouk_const',
      },

      /* --- PART 4: CIVIL ENGINEERING READING COMPREHENSION (6) --- */
      {
        id: 'msca_15',
        section: 'civil_esp_reading',
        cefrLevel: 'C1',
        civilDomain: 'structural',
        passageId: 'read_a1',
        passageTitleEn: 'Passage 1: Seismic Base Isolation',
        passageEn: READING_PASSAGE_A1,
        promptEn: 'According to Passage 1, how does base isolation primarily lower earthquake forces transmitted to the superstructure?',
        options: [
          'By increasing the rigidity of the foundation-to-superstructure interface',
          'By shifting the structure’s fundamental period away from the dominant high-energy period range of earthquakes',
          'By forcing columns to undergo severe inelastic yielding before beams',
          'By eliminating all horizontal displacement across the isolation bearings',
        ],
        correctIndex: 1,
        explanationFa:
          'متن صریحاً بیان می‌کند که با ایجاد فصل مشترک انعطاف‌پذیر افقی، دوره تناوب اصلی سازه به فراتر از بازه پرتوان زلزله منتقل می‌شود و شتاب طبقات کاهش می‌یابد.',
        explanationEn:
          'The passage explicitly states that flexible bearings shift the fundamental natural period beyond the predominant high-energy earthquake period range.',
        sourceBibId: 'bib_hibbeler_sa',
      },
      {
        id: 'msca_16',
        section: 'civil_esp_reading',
        cefrLevel: 'C1',
        civilDomain: 'structural',
        passageId: 'read_a1',
        passageTitleEn: 'Passage 1: Seismic Base Isolation',
        passageEn: READING_PASSAGE_A1,
        promptEn: 'Why must a base-isolated building include an unobstructed perimeter moat and flexible utility lines?',
        options: [
          'To accommodate concentrated lateral displacements at the isolation level',
          'To increase vertical gravity loads on the lead-rubber bearings',
          'To shorten the building’s natural period on rocky sites',
          'To prevent nonstructural components from functioning after a tremor',
        ],
        correctIndex: 0,
        explanationFa:
          'در متن آمده که افزایش دوره تناوب با تغییرمکان جانبی متمرکز در تراز جداساز همراه است؛ بنابراین وجود درز لرزه‌ای (moat) بدون مانع و اتصالات تأسیساتی انعطاف‌پذیر ضروری است.',
        explanationEn:
          'The period shift produces concentrated lateral displacement across the isolation plane, requiring an unobstructed seismic gap and flexible utilities.',
        sourceBibId: 'bib_org_civil_standards',
      },
      {
        id: 'msca_17',
        section: 'civil_esp_reading',
        cefrLevel: 'C1',
        civilDomain: 'structural',
        passageId: 'read_a1',
        passageTitleEn: 'Passage 1: Seismic Base Isolation',
        passageEn: READING_PASSAGE_A1,
        promptEn: 'Which site condition poses a specific caution for engineers designing a base-isolated structure?',
        options: [
          'Stiff bedrock with very short predominant periods',
          'Very soft clay deposits that amplify long-period seismic waves and risk resonance',
          'Dry granular soils located far from coastal zones',
          'Sloped sites with negligible lateral soil pressure',
        ],
        correctIndex: 1,
        explanationFa:
          'جمله پایانی متن هشدار می‌دهد که لایه‌های بسیار نرم رسی، امواج لرزه‌ای با دوره تناوب بلند را تشدید می‌کنند و می‌توانند با سازه جداسازی‌شده دچار تشدید (resonance) شوند.',
        explanationEn:
          'The final sentence warns that very soft clay deposits amplify long-period ground motions and may resonate with an isolated system.',
        sourceBibId: 'bib_das_coduto_geotech',
      },
      {
        id: 'msca_18',
        section: 'civil_esp_reading',
        cefrLevel: 'B2',
        civilDomain: 'geotechnical',
        passageId: 'read_a2',
        passageTitleEn: 'Passage 2: Primary Consolidation in Soft Clay',
        passageEn: READING_PASSAGE_A2,
        promptEn: 'Immediately after a heavy embankment is placed on saturated soft clay, what carries nearly all of the added vertical stress?',
        options: [
          'Dry air trapped within coarse gravel voids',
          'Excess pore-water pressure inside the low-permeability clay',
          'Tensile resistance of the underlying bedrock',
          'Friction along prefabricated vertical drains',
        ],
        correctIndex: 1,
        explanationFa:
          'به دلیل نفوذپذیری (hydraulic conductivity) بسیار پایین رس اشباع، در لحظه بارگذاری آب فرصت خروج ندارد و تقریباً تمام تنش قائم اضافی ابتدا توسط فشار آب حفره‌ای اضافی (excess pore-water pressure) تحمل می‌شود.',
        explanationEn:
          'Because fine-grained clay has very low hydraulic conductivity, excess pore-water pressure initially carries almost the entire applied vertical stress.',
        sourceBibId: 'bib_das_coduto_geotech',
      },
      {
        id: 'msca_19',
        section: 'civil_esp_reading',
        cefrLevel: 'C1',
        civilDomain: 'geotechnical',
        passageId: 'read_a2',
        passageTitleEn: 'Passage 2: Primary Consolidation in Soft Clay',
        passageEn: READING_PASSAGE_A2,
        promptEn: 'In Passage 2, the verb "preclude" in the final sentence is closest in meaning to ____.',
        options: ['facilitate', 'rule out / prevent', 'measure accurately', 'accelerate'],
        correctIndex: 1,
        explanationFa:
          'فعل «preclude» به معنای «غیرممکن ساختن / منتفی کردن» است: هرگاه محدودیت زمان‌بندی یا رواداری نشست، بهسازی خاک را منتفی کند، از پی عمیق (شمع) استفاده می‌شود.',
        explanationEn:
          '"Preclude" means to prevent or make impossible—when schedule or tolerance limits rule out ground improvement, deep foundations are used instead.',
        sourceBibId: 'bib_oxford_civil_dict',
      },
      {
        id: 'msca_20',
        section: 'civil_esp_reading',
        cefrLevel: 'C1',
        civilDomain: 'geotechnical',
        passageId: 'read_a2',
        passageTitleEn: 'Passage 2: Primary Consolidation in Soft Clay',
        passageEn: READING_PASSAGE_A2,
        promptEn: 'What can be inferred about prefabricated vertical drains (PVDs) used with surcharge preloading?',
        options: [
          'They eliminate the need for soil skeleton effective stress to ever increase.',
          'They shorten the time required for consolidation settlement to occur before superstructure construction.',
          'They are only effective in dry cohesionless sand deposits.',
          'They transfer building loads directly to bedrock like driven piles.',
        ],
        correctIndex: 1,
        explanationFa:
          'در متن آمده که زهکش‌های قائم پیش‌ساخته همراه با پیش‌بارگذاری، زهکشی را پیش از ساخت تسریع می‌کنند؛ بنابراین بخش عمده نشست تحکیمی پیش از اجرای سازه اصلی رخ می‌دهد.',
        explanationEn:
          'PVDs with preloading accelerate drainage before construction so consolidation occurs faster prior to erecting the superstructure.',
        sourceBibId: 'bib_das_coduto_geotech',
      },
    ],
  },
  {
    id: 'msc1264_mock_b',
    code: 'MSC-1264 · B',
    titleFa: 'آزمون شبیه‌ساز سریع شماره ۲ (هیدرولیک، مدیریت ساخت و واژگان)',
    titleEn: 'Rapid Sprint Original Mock Exam B (Hydraulics, CEM & Academic)',
    subtitleFa: '۱۲ سؤال فشرده با تایمر ۱۵ دقیقه‌ای برای تمرین مدیریت زمان در واژگان، گرامر، کلوزتست هیدرولیک و درک مطلب CPM',
    subtitleEn: '12 high-yield original items (15-min sprint): Academic Vocab, Grammar, Hydraulic Jump Cloze & CPM Claims Reading',
    recommendedMinutes: 15,
    origin: 'original_exam_style',
    questions: [
      {
        id: 'mscb_01',
        section: 'general_vocab',
        cefrLevel: 'B2',
        promptEn:
          'Frequent freeze–thaw cycles gradually ____ asphalt binder adhesion, leading to raveling and pothole formation on mountain highways.',
        options: ['impair', 'fortify', 'verify', 'calibrate'],
        correctIndex: 0,
        explanationFa:
          'فعل «impair» به معنای «تضعیف کردن / آسیب زدن به کارایی» با چرخه‌های ذوب و یخبندان و خرابی روسازی هم‌خوان است.',
        explanationEn:
          '"Impair" means to weaken or damage, matching freeze–thaw deterioration of asphalt binder.',
        sourceBibId: 'bib_roess_garber_transport',
      },
      {
        id: 'mscb_02',
        section: 'general_vocab',
        cefrLevel: 'C1',
        promptEn:
          'A ____ feasibility study must examine geotechnical risk, environmental impact, and life-cycle maintenance costs before highway alignment is finalized.',
        options: ['cursory', 'comprehensive', 'transient', 'redundant'],
        correctIndex: 1,
        explanationFa:
          'صفت «comprehensive» به معنای «جامع و همه‌جانبه» در برابر «cursory» (سطحی و شتاب‌زده) است.',
        explanationEn:
          '"Comprehensive" (thorough and complete) contrasts with "cursory" (hasty and superficial).',
        sourceBibId: 'bib_coxhead_awl',
      },
      {
        id: 'mscb_03',
        section: 'general_vocab',
        cefrLevel: 'C1',
        promptEn:
          'Because peak stormwater runoff varies widely by catchment slope, the drainage engineer adopted a ____ design approach that retains safety under extreme rainfall.',
        options: ['conservative', 'negligent', 'erratic', 'ambiguous'],
        correctIndex: 0,
        explanationFa:
          'در زبان مهندسی، «conservative design» به معنای «طراحی محافظه‌کارانه (دست بالا و ایمن)» است و بار معنایی مثبت ایمنی دارد.',
        explanationEn:
          'In engineering English, "conservative" means intentionally cautious with built-in safety margins.',
        sourceBibId: 'bib_ibbotson_peiu',
      },
      {
        id: 'mscb_04',
        section: 'grammar_structure',
        cefrLevel: 'B2',
        promptEn:
          'Neither the discharge measurements nor the pressure transducer calibration ____ verified prior to starting the flume experiment.',
        options: ['were', 'was', 'have been', 'are being'],
        correctIndex: 1,
        explanationFa:
          'در ساختار «Neither A nor B»، فعل از نظر مفرد یا جمع با نزدیک‌ترین فاعل به فعل (B = calibration، مفرد) مطابقت می‌کند؛ بنابراین «was» صحیح است.',
        explanationEn:
          'With "Neither A nor B", the verb agrees with the closer subject ("calibration", singular) → "was".',
        sourceBibId: 'bib_murphy_egiu',
      },
      {
        id: 'mscb_05',
        section: 'grammar_structure',
        cefrLevel: 'C1',
        promptEn:
          'The contractor requested a three-week extension, ____ that unexpected rock strata had halted tunnel boring.',
        options: ['cited', 'citing', 'to citing', 'was citing'],
        correctIndex: 1,
        explanationFa:
          'عبارت وصفی معلوم (present participle clause) بیانگر عمل هم‌زمان فاعل (the contractor) است: «citing that...» (با استناد به این‌که...).',
        explanationEn:
          'The active participle "citing" concisely adds the contractor’s stated reason for the extension request.',
        sourceBibId: 'bib_hewings_agiu',
      },
      {
        id: 'mscb_06',
        section: 'grammar_structure',
        cefrLevel: 'C1',
        promptEn:
          'So severe ____ across the unlined spillway chute that emergency grouting was ordered immediately after the flood subsided.',
        options: [
          'the cavitation damage was',
          'was the cavitation damage',
          'did the cavitation damage',
          'the cavitation damage had been',
        ],
        correctIndex: 1,
        explanationFa:
          'وقتی ساختار «So + صفت» در آغاز جمله می‌آید (So severe...)، وارونگی فعل و فاعل الزامی است: «was the cavitation damage».',
        explanationEn:
          'Fronting "So + adjective" triggers subject-verb inversion: "So severe was the cavitation damage...".',
        sourceBibId: 'bib_hewings_agiu',
      },
      {
        id: 'mscb_07',
        section: 'cloze_passage',
        cefrLevel: 'B2',
        civilDomain: 'water_hydraulic',
        passageId: 'cloze_b',
        passageTitleEn: 'Cloze Passage: Energy Dissipation in a Hydraulic Jump',
        passageEn: CLOZE_PASSAGE_B,
        promptEn: 'Blank (7): ...the water surface rises sharply and intense air entrainment ____ within a recirculating roller zone.',
        options: ['occurs', 'prevents', 'withdraws', 'assigns'],
        correctIndex: 0,
        explanationFa:
          'فعل لازم «occurs» (رخ می‌دهد) برای بیان وقوع پدیده ورود هوا (air entrainment) در ناحیه چرخشی پرش هیدرولیکی صحیح است.',
        explanationEn:
          'The intransitive verb "occurs" accurately expresses that air entrainment takes place inside the roller zone.',
        sourceBibId: 'bib_munson_white_fluids',
      },
      {
        id: 'mscb_08',
        section: 'cloze_passage',
        cefrLevel: 'C1',
        civilDomain: 'water_hydraulic',
        passageId: 'cloze_b',
        passageTitleEn: 'Cloze Passage: Energy Dissipation in a Hydraulic Jump',
        passageEn: CLOZE_PASSAGE_B,
        promptEn: 'Blank (8): ...a substantial fraction of specific energy is ____ as heat and acoustic turbulence.',
        options: ['dissipated', 'amplified', 'excavated', 'stored'],
        correctIndex: 0,
        explanationFa:
          'اصطلاح استاندارد هیدرولیک «energy is dissipated» (انرژی مستهلک/تلف می‌شود) است و هدف اصلی حوضچه آرامش نیز همین استهلاک انرژی است.',
        explanationEn:
          '"Energy is dissipated" is the exact hydraulic engineering collocation for mechanical energy loss in a jump.',
        sourceBibId: 'bib_munson_white_fluids',
      },
      {
        id: 'mscb_09',
        section: 'cloze_passage',
        cefrLevel: 'B2',
        civilDomain: 'water_hydraulic',
        passageId: 'cloze_b',
        passageTitleEn: 'Cloze Passage: Energy Dissipation in a Hydraulic Jump',
        passageEn: CLOZE_PASSAGE_B,
        promptEn: 'Blank (9): ...to stabilize the jump location, ____ preventing severe riverbed scour downstream of the dam.',
        options: ['thereby', 'otherwise', 'although', 'unless'],
        correctIndex: 0,
        explanationFa:
          'قید «thereby + V-ing» (بدین ترتیب / در نتیجه) پیامد مستقیم تثبیت محل پرش هیدرولیکی یعنی جلوگیری از آب‌شستگی بستر رودخانه را بیان می‌کند.',
        explanationEn:
          '"Thereby + V-ing" links an engineering action directly to its intended beneficial consequence.',
        sourceBibId: 'bib_swales_feak',
      },
      {
        id: 'mscb_10',
        section: 'civil_esp_reading',
        cefrLevel: 'B2',
        civilDomain: 'construction_mgmt',
        passageId: 'read_b1',
        passageTitleEn: 'Passage: CPM Scheduling & Float Ownership',
        passageEn: READING_PASSAGE_B1,
        promptEn: 'According to the passage, what distinguishes a critical-path activity from a non-critical activity?',
        options: [
          'Critical-path activities carry zero total float, so any delay directly pushes back project completion.',
          'Critical-path activities always cost more than non-critical activities.',
          'Non-critical activities have no dependencies on any other project tasks.',
          'Non-critical activities cannot be used to level labor or equipment.',
        ],
        correctIndex: 0,
        explanationFa:
          'متن صریحاً توضیح می‌دهد فعالیت‌های مسیر بحرانی دارای شناوری کل (total float) صفر هستند و هر تأخیری در آن‌ها مستقیماً تاریخ پایان قرارداد را به تعویق می‌اندازد.',
        explanationEn:
          'The passage defines critical-path activities as having zero total float, meaning any delay directly postpones the finish date.',
        sourceBibId: 'bib_ching_mamlouk_const',
      },
      {
        id: 'mscb_11',
        section: 'civil_esp_reading',
        cefrLevel: 'C1',
        civilDomain: 'construction_mgmt',
        passageId: 'read_b1',
        passageTitleEn: 'Passage: CPM Scheduling & Float Ownership',
        passageEn: READING_PASSAGE_B1,
        promptEn: 'What is the core cause of "float ownership" disputes described in the passage?',
        options: [
          'Contractors refusing to calculate activity durations mathematically',
          'Disagreement over whether an owner-caused delay consuming non-critical float justifies a time extension',
          'Owners prohibiting the use of the Critical Path Method on public infrastructure',
          'Equipment shortages occurring solely after project handover',
        ],
        correctIndex: 1,
        explanationFa:
          'اختلاف مالکیت شناوری زمانی رخ می‌دهد که تأخیر کارفرما، شناوری یک فعالیت غیربحرانی را مصرف کند و طرفین بر سر استحقاق تمدید مدت قرارداد اختلاف نظر داشته باشند.',
        explanationEn:
          'The dispute centers on whether an owner-caused delay that eats into non-critical float entitles the contractor to a time extension.',
        sourceBibId: 'bib_ching_mamlouk_const',
      },
      {
        id: 'mscb_12',
        section: 'civil_esp_reading',
        cefrLevel: 'C1',
        civilDomain: 'construction_mgmt',
        passageId: 'read_b1',
        passageTitleEn: 'Passage: CPM Scheduling & Float Ownership',
        passageEn: READING_PASSAGE_B1,
        promptEn: 'In the final sentence, what type of schedule record is considered most defensible in delay claims?',
        options: [
          'Schedules reconstructed retrospectively after project completion',
          'Verbal agreements reached without updating baseline dependencies',
          'Contemporaneous schedule updates recorded as the work actually progresses',
          'Baseline schedules that ignore concurrent-delay clauses',
        ],
        correctIndex: 2,
        explanationFa:
          'جمله پایانی تأکید می‌کند به‌روزرسانی‌های هم‌زمان برنامه زمان‌بندی (contemporaneous schedule updates) نسبت به بازسازی‌های پسینی (retrospective reconstructions) معتبرترین مدرک در دعاوی تأخیر هستند.',
        explanationEn:
          'The final sentence highlights contemporaneous schedule updates—rather than retrospective reconstructions—as the most defensible evidence.',
        sourceBibId: 'bib_org_civil_standards',
      },
    ],
  },
];
