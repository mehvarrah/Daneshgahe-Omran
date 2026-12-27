/**
 * Civil Engineering Digital University — Faculty Pre-Chapters & Descriptive Textbooks
 *
 * Placed FIRST inside every faculty view (/faculty/fac01 .. /faculty/fac14) so students learn
 * the plain-language intuition, high-school bridge, and complete descriptive theory
 * BEFORE jumping into 16-section specialized lessons or numerical calculators.
 *
 * KaTeX rules:
 * - Double-escaped backslashes inside TS string literals
 * - Zero Persian characters inside LaTeX math strings
 * - Zero literal '$' in plain titles
 */

import type { FacultyId } from './university_faculties';

export interface FacultyTheorySection {
  num: string;
  titleFa: string;
  titleEn: string;
  paragraphsFa: string[];
  paragraphsEn: string[];
  keyIdeaFa: string;
  keyIdeaEn: string;
  formulaLatex?: string;
  formulaMeaningFa?: string;
  formulaMeaningEn?: string;
  everydayExampleFa?: string;
  everydayExampleEn?: string;
}

export interface FacultyFoundationGuide {
  facultyId: FacultyId;
  highSchoolBridgeFa: string[];
  highSchoolBridgeEn: string[];
  analogyTitleFa: string;
  analogyTitleEn: string;
  analogyTextFa: string;
  analogyTextEn: string;
  theorySections: FacultyTheorySection[];
}

export const FACULTY_FOUNDATIONS: Record<FacultyId, FacultyFoundationGuide> = {
  fac01: {
    facultyId: 'fac01',
    highSchoolBridgeFa: [
      'در فیزیک دبیرستان، هر وقت می‌خواستیم روی یک جعبه یا توپ حساب‌وکتاب کنیم، آن را به صورت یک نقطه یا جسم کاملاً سفت (صلب) فرض می‌کردیم که نه خم می‌شود، نه کش می‌آید و نه می‌شکند. اما در دنیای واقعی هیچ چیز کاملاً صلب نیست: تیر سقف خانه وقتی برف روی آن می‌نشیند چند میلی‌متر خم می‌شود و کابل آسانسور زیر وزن کابین کمی کش می‌آید.',
      'دانشکده استاتیک و مقاومت مصالح دقیقاً همین پل را بین فیزیک دبیرستان و مهندسی واقعی می‌زند: بخش اول (استاتیک) با قوانین تعادل نیوتن نشان می‌دهد چه نیروهایی به تکیه‌گاه‌ها و اعضای سازه وارد می‌شود؛ بخش دوم (مقاومت مصالح) به درون جسم می‌رود تا ببیند آیا ماده زیر این نیروها دوام می‌آورد یا دچار تغییر شکل و شکست می‌شود.',
    ],
    highSchoolBridgeEn: [
      'In high-school physics, objects are usually treated as perfectly rigid blocks—they never stretch, bend, twist, or snap. In real life, a floor beam sags slightly under furniture and an elevator cable stretches under the cab.',
      'Statics and Mechanics of Materials bridge that exact gap: Statics uses Newton equilibrium laws to find forces on supports and members, while Mechanics of Materials looks inside the material to predict internal stress, deformation, and safety.',
    ],
    analogyTitleFa: 'تشبیه ساده: کشیدن یک کش لاستیکی و خم کردن خط‌کش پلاستیکی',
    analogyTitleEn: 'Simple Analogy: Stretching a Rubber Band & Bending a Ruler',
    analogyTextFa:
      'اگر یک کش نازک و یک طناب ضخیم را با یک نیروی مساوی بکشید، کش نازک خیلی بیشتر احساس فشار می‌کند و زودتر پاره می‌شود؛ چون نیروی یکسان روی سطح مقطع کوچک‌تری پخش شده است. حالا یک خط‌کش پلاستیکی را روی دو کتاب بگذارید و وسطش را فشار دهید: لبه بالایی خط‌کش جمع (فشرده) می‌شود، لبه پایینی کش می‌آید و وسط خط‌کش پایین می‌رود. اگر خط‌کش را عمودی نگه دارید و از بالا فشار دهید، ناگهان به پهلو کمانش می‌کند. کل دانش مقاومت مصالح همین رفتارهای ساده را دقیق و عددی می‌کند!',
    analogyTextEn:
      'Pull a thin rubber band and a thick rope with the same force: the thin band feels far higher intensity because force is concentrated over a smaller area. Press down on a flat ruler resting on two books: the top fibers compress, the bottom fibers stretch, and the middle deflects. Push the ruler end-on, and it suddenly bows sideways (buckling).',
    theorySections: [
      {
        num: '۰۱',
        titleFa: 'بخش اول: تعادل نیروها و گشتاورها (استاتیک به زبان ساده)',
        titleEn: 'Part 1: Force & Moment Equilibrium (Plain-Language Statics)',
        paragraphsFa: [
          'ساختمان یا پل نباید حرکت کند، سقوط کند یا چپ شود! برای اینکه یک سازه سر جایش آرام بایستد، دو شرط ساده از فیزیک دبیرستان باید برقرار باشد: اول اینکه مجموع کل نیروهای بالا و پایین، و چپ و راست صفر باشد (یعنی زمین دقیقاً به اندازه وزن ساختمان رو به بالا نیرو وارد کند). دوم اینکه مجموع گشتاورها یعنی اثر چرخانندگی نیروها صفر باشد (مثل الاکلنگ متعادل).',
          'ابزار اصلی مهندس برای پیدا کردن این نیروها «نمودار جسم آزاد» (FBD) است: یعنی در ذهنمان جسم را از بقیه دنیا جدا می‌کنیم، تکیه‌گاه‌ها را برمی‌داریم و جایشان پیکان نیرو می‌کشیم. همین یک نقاشی ساده نصف راه حل مسائل سازه است.',
        ],
        paragraphsEn: [
          'A building or bridge must neither fly away, sink, nor tip over. Two equilibrium conditions guarantee rest: all horizontal and vertical forces sum to zero, and all turning effects (moments, force times lever arm) sum to zero—just like a balanced seesaw.',
          'The core technique is the Free-Body Diagram (FBD): mentally isolate the member, remove supports, and draw arrows for every load and support reaction.',
        ],
        keyIdeaFa: 'تعادل یعنی هیچ نیروی اضافه‌ای برای حرکت دادن سازه و هیچ گشتاور اضافه‌ای برای چرخاندن آن باقی نماند.',
        keyIdeaEn: 'Equilibrium means zero net force to push the structure and zero net moment to tip it.',
        formulaLatex: '\\sum F_x = 0 \\; , \\quad \\sum F_y = 0 \\; , \\quad \\sum M = 0',
        formulaMeaningFa: 'مجموع نیروهای افقی، مجموع نیروهای عمودی و مجموع گشتاورها (نیرو ضربدر بازوی عمودی) باید برابر صفر باشد.',
        formulaMeaningEn: 'Sum of horizontal forces, vertical forces, and moments (force times perpendicular distance) must equal zero.',
        everydayExampleFa: 'مثال: اگر دو نفر روی یک تخته به وزن ناچیز نشسته‌اند و نفر وسط با وزن ۸۰ کیلوگرم دقیقاً در مرکز ایستاده باشد، هر کدام از دو پایه چپ و راست نصف وزن یعنی ۴۰ کیلوگرم را تحمل می‌کنند.',
        everydayExampleEn: 'Example: An 80 kg person standing at the exact center of a uniform plank places 40 kg on each end support.',
      },
      {
        num: '۰۲',
        titleFa: 'بخش دوم: تنش، کرنش و قانون هوک (شدت فشار در دل مصالح)',
        titleEn: 'Part 2: Stress, Strain & Hooke Law (Inside the Material)',
        paragraphsFa: [
          'فرض کنید نیروی ۱۰ تن را به یک ستون نازک یا یک ستون کلفت وارد می‌کنیم. نیرو یکسان است، اما ستون نازک ممکن است له شود در حالی که ستون کلفت هیچ آسیبی نبیند. بنابراین در مهندسی خودِ «نیرو» معیار شکست نیست، بلکه **تنش (Stress)** یعنی نیروی وارد بر واحد سطح مقطع معیار اصلی است (درست مثل فشار $P = F/A$ در فیزیک دبیرستان).',
          'در پاسخ به تنش، اتم‌های جسم کمی جابه‌جا می‌شوند و طول جسم به نسبت طول اولیه‌اش تغییر می‌کند؛ به این تغییر طول نسبی، **کرنش (Strain)** می‌گوییم. اگر بار را برداریم و جسم به شکل اولش برگردد، رفتار آن **الاستیک (کشسان)** است و نسبت تنش به کرنش را **مدول یانگ (E)** می‌نامیم که نشان می‌دهد مصالح چقدر سفت است (فولاد خیلی سفت‌تر از چوب است).',
        ],
        paragraphsEn: [
          'Applying 10 tons to a pencil crushes it, whereas a wide concrete pier barely notices it. Failure depends not on total force alone, but on Stress—force divided by cross-sectional area (just like pressure in physics).',
          'In response, the material stretches slightly; the fractional stretch is Strain. Below the elastic limit, stress and strain are proportional via Young Modulus E, which measures stiffness.',
        ],
        keyIdeaFa: 'تنش می‌سنجد که مصالح چقدر تحت فشار است (آیا می‌شکند؟) و کرنش و تغییرطول نشان می‌دهد چقدر جابه‌جا می‌شود.',
        keyIdeaEn: 'Stress measures load intensity (will it break?), while strain measures relative deformation (how much does it stretch?).',
        formulaLatex: '\\sigma = \\dfrac{P}{A} \\; , \\quad \\varepsilon = \\dfrac{\\Delta L}{L} \\; , \\quad \\sigma = E\\,\\varepsilon',
        formulaMeaningFa: 'تنش مساوی نیرو تقسیم بر مساحت، کرنش مساوی تغییر طول تقسیم بر طول اولیه، و در ناحیه کشسان تنش با مدول یانگ E در کرنش برابر است.',
        formulaMeaningEn: 'Stress equals axial force over area, strain equals elongation over original length, and Hooke law links them via elastic modulus E.',
        everydayExampleFa: 'مثال: میله فولادی به سطح مقطع ۱۰ سانتی‌متر مربع زیر نیروی ۲۰ تن، تنشی معادل ۲ تن بر سانتی‌متر مربع (حدود ۲۰۰ مگاپاسکال) حس می‌کند که نزدیک مرز تسلیم فولاد معمولی است.',
        everydayExampleEn: 'Example: A 200 kN pull on a 1000 mm² steel rod produces 200 MPa stress, approaching typical structural yield.',
      },
      {
        num: '۰۳',
        titleFa: 'بخش سوم: خمش، برش، پیچش و کمانش (چهار رفتار اصلی اعضا)',
        titleEn: 'Part 3: Bending, Shear, Torsion & Buckling',
        paragraphsFa: [
          'در یک ساختمان، همه‌چیز فقط کشیده یا فشرده نمی‌شود. تیرهای افقی زیر بار سقف خم می‌شوند (**خمش**): بخش بالایی تیر فشرده و بخش پایینی کشیده می‌شود، و بین این دو یک خط خنثی بدون تنش وجود دارد. همین تیر در کنار ستون‌ها مانند قیچی تمایل به بریده شدن دارد که به آن **برش** می‌گوییم.',
          'عضوهایی مثل تیرهای کناری بالکن یا محورهای چرخان دچار **پیچش** می‌شوند. از سوی دیگر، ستون‌های بلند و لاغر زیر فشار محوری قبل از اینکه خرد شوند، ناگهان به پهلو خم می‌شوند که به آن **کمانش** می‌گویند. شناخت این چهار رفتار به ما امکان می‌دهد هر قطعه را با **ضریب اطمینان** مناسب طراحی کنیم و با **دایره مور** بحرانی‌ترین زاویه شکست را پیدا کنیم.',
        ],
        paragraphsEn: [
          'Beams bend under floor loads: top fibers compress, bottom fibers stretch, and a neutral axis between them carries zero bending stress. Near supports, sliding tendency creates transverse shear.',
          'Spandrel beams and shafts experience torsion (twisting). Slender columns pushed end-on can buckle sideways long before crushing. Together with Mohr Circle for combined stresses, these four behaviors form the foundation of all structural engineering.',
        ],
        keyIdeaFa: 'بخش‌های ضخیم‌تر یا با ارتفاع بیشتر در جهت بارگذاری، مقاومت بسیار بیشتری در برابر خمش و کمانش دارند (ممان اینرسی بالا).',
        keyIdeaEn: 'Placing material farther from the bending axis dramatically boosts stiffness and strength through a larger moment of inertia I.',
        formulaLatex: '\\sigma_b = -\\dfrac{M y}{I} \\; , \\quad P_{\\text{cr}} = \\dfrac{\\pi^2 E I}{(KL)^2}',
        formulaMeaningFa: 'تنش خمشی با لنگر M و فاصله از محور خنثی y زیاد می‌شود و با سختی هندسی مقطع I کم می‌شود؛ بار کمانش بحرانی اویلر نیز متناسب با سختی خمشی EI و عکس مجذور طول مؤثر است.',
        formulaMeaningEn: 'Bending stress grows with moment M and distance y from neutral axis, inversely with I; Euler critical buckling load scales with EI divided by effective length squared.',
      },
    ],
  },

  fac02: {
    facultyId: 'fac02',
    highSchoolBridgeFa: [
      'در استاتیک و مقاومت مصالح یاد گرفتید چطور یک تیر ساده را روی دو تکیه‌گاه بررسی کنید. اما ساختمان واقعی فقط یک تیر تنها نیست: ده‌ها تیر و ستون به هم جوش یا پیچ شده‌اند و وقتی یک تیر وسط خم می‌شود، ستون‌های چپ و راستش را هم با خود کج می‌کند!',
      'دانشکده تحلیل سازه با اتکا به ریاضی دبیرستان (معادلات همزمان خطی و ماتریس‌ها) و قوانین کار و انرژی، نشان می‌دهد بار سقف یا باد چطور بین ده‌ها تیر و ستون در هم تنیده تقسیم می‌شود تا بفهمیم سهم دقیق هر عضو چقدر است.',
    ],
    highSchoolBridgeEn: [
      'In basic Statics, you analyze a single beam resting on two simple pins. A real building frame has dozens of beams and columns rigidly joined together—when one beam sags, it pulls and bends its neighboring columns.',
      'Structural Analysis uses high-school algebra, matrix equations, and energy conservation to trace exactly how loads flow through interconnected trusses and multi-story frames.',
    ],
    analogyTitleFa: 'تشبیه ساده: میز چهارپایه لق در برابر صندلی سه‌پایه',
    analogyTitleEn: 'Simple Analogy: A 4-Legged Table vs. a 3-Legged Stool',
    analogyTextFa:
      'یک سه‌پایه همیشه روی سه نقطه محکم می‌ایستد و با قانون تعادل ساده دقیقاً می‌دانیم روی هر پایه چقدر وزن می‌افتد (سازه معین استاتیکی). اما اگر یک میز چهارپایه بسازید، از نظر تئوری سه‌تا از پایه‌ها برای تعادل کافی بودند و پایه چهارم یک تکیه‌گاه اضافه است! اگر یکی از پایه‌ها حتی ۲ میلی‌متر کوتاه‌تر باشد، توزیع وزن بین پایه‌ها به‌هم می‌ریزد. برای حل چنین سازه‌هایی (نامعین استاتیکی) دیگر قوانین استاتیک کافی نیست و باید سفتی و تغییر شکل اعضا را هم حساب کنیم.',
    analogyTextEn:
      'A three-legged stool always stands cleanly and static equilibrium uniquely gives each leg load (statically determinate). A four-legged table has an extra redundant leg (statically indeterminate): if one leg is 2 mm shorter, load distribution changes dramatically based on stiffness.',
    theorySections: [
      {
        num: '۰۱',
        titleFa: 'بخش اول: سازه‌های معین در برابر سازه‌های نامعین استاتیکی',
        titleEn: 'Part 1: Determinate vs. Indeterminate Structures',
        paragraphsFa: [
          'اگر تعداد مجهولات تکیه‌گاهی و نیروهای داخلی یک سازه دقیقاً به اندازه تعداد معادلات تعادل استاتیک باشد، سازه **معین** است؛ یعنی فقط با جمع نیروها و گشتاورها حل می‌شود و نشست تکیه‌گاه در آن تنش داخلی نمی‌سازد.',
          'اما اغلب پل‌ها و ساختمان‌های بتنی و فولادی مدرن **نامعین** هستند، چون تکیه‌گاه‌ها و گره‌های اضافه مثل پشتیبان ایمنی عمل می‌کنند: اگر یک ستون آسیب ببیند، مسیرهای جایگزین بار را تحمل می‌کنند و سازه ناگهان فرو نمی‌ریزد. تحلیل این سازه‌ها نیازمند ترکیب تعادل نیروها با سازگاری تغییر شکل‌هاست.',
        ],
        paragraphsEn: [
          'If unknown reactions and internal forces equal the available equilibrium equations, the structure is statically determinate. Most real frames and continuous bridges are indeterminate—they contain extra supports and rigid joints that provide redundancy and reduce peak bending moments.',
          'Solving indeterminate structures requires combining equilibrium with compatibility of deformations (ensuring pieces still fit together after bending).',
        ],
        keyIdeaFa: 'نامعینی یعنی وجود تکیه‌گاه یا عضو اضافه که ضمن افزایش ایمنی سازه، تقسیم بار را به سختی اعضا وابسته می‌کند.',
        keyIdeaEn: 'Indeterminacy adds safety redundancy and makes load sharing depend on member stiffness.',
        formulaLatex: 'DOSI = (r + 3m) - 3j \\; \\text{(Frame)}',
        formulaMeaningFa: 'درجه نامعینی قاب مساوی تعداد واکنش‌های تکیه‌گاهی r به‌علاوه ۳ مجهول به ازای هر عضو m، منهای ۳ معادله تعادل به ازای هر گره j است.',
        formulaMeaningEn: 'Frame static indeterminacy equals total support reactions plus 3 unknown internal forces per member minus 3 equilibrium equations per joint.',
      },
      {
        num: '۰۲',
        titleFa: 'بخش دوم: دو روش کلاسیک تحلیل — روش نیرو در برابر روش تغییرمکان',
        titleEn: 'Part 2: Force Method vs. Displacement Method',
        paragraphsFa: [
          'برای حل سازه نامعین دو راه بزرگ وجود دارد. در **روش نیرو**، تکیه‌گاه‌های اضافه را موقتاً آزاد می‌کنیم تا سازه معین شود، مقدار بازشدگی یا خیز آن نقطه را حساب می‌کنیم و سپس می‌پرسیم چه مقدار نیروی برگشتی لازم است تا آن جابه‌جایی دوباره صفر شود.',
          'در **روش تغییرمکان** (که پایه روش‌های **شیب و افت**، **توزیع لنگر هاردی کراس** و **تحلیل کامپیوتری ماتریس سختی و اجزای محدود FEM** است)، مجهول اصلی را تغییر مکان و چرخش گره‌ها در نظر می‌گیریم. چون برنامه کامپیوتری این روش بسیار منظم و خودکار است، تمام نرم‌افزارهای مدرن سازه از همین روش سختی استفاده می‌کنند.',
        ],
        paragraphsEn: [
          'In the Force Method, redundant supports are released to create a determinate base structure, gaps are calculated, and redundant forces are solved to close those gaps back to zero.',
          'In the Displacement Method (which underpins Slope-Deflection, Hardy Cross Moment Distribution, and computer Matrix/FEM software), joint rotations and translations are the primary unknowns—making automated matrix assembly effortless.',
        ],
        keyIdeaFa: 'نرم‌افزارهای مهندسی سازه با تبدیل کل ساختمان به یک ماتریس سختی [K]، معادله تعادل ماتریسی [K]{Δ} = {F} را حل می‌کنند.',
        keyIdeaEn: 'Modern structural software solves [K]{Δ} = {F} by assembling every member stiffness into one global matrix.',
        formulaLatex: '[K]\\{\\Delta\\} = \\{F\\} \\; , \\quad M_{ab} = \\dfrac{2EI}{L}(2\\theta_a + \\theta_b - 3\\psi) + FEM_{ab}',
        formulaMeaningFa: 'در معادله ماتریسی سختی، بردار جابه‌جایی گره‌ها {Δ} با معکوس ماتریس سختی [K] و بردار بار {F} پیدا می‌شود؛ معادله دوم رابطه کلاسیک شیب–افت است.',
        formulaMeaningEn: 'Global stiffness matrix [K] links joint displacements {Δ} to nodal forces {F}; the second equation is the classical slope-deflection relation.',
        everydayExampleFa: 'مثال: در یک تیر دو دهانه پیوسته روی تکیه‌گاه وسط، برخلاف دو تیر جدا، در بالای ستون وسط لنگر منفی به وجود می‌آید که خیز وسط دهانه‌ها را به حدود یک‌چهارم کاهش می‌دهد.',
        everydayExampleEn: 'Example: Making two adjacent simply supported spans continuous over the center support cuts midspan deflection dramatically by creating negative hogging moment over the pier.',
      },
      {
        num: '۰۳',
        titleFa: 'بخش سوم: خطوط تأثیر برای بارهای متحرک و اثر مرتبه دوم P-Δ',
        titleEn: 'Part 3: Influence Lines & Second-Order P-Δ Effects',
        paragraphsFa: [
          'وقتی کامیونی از روی پل عبور می‌کند، بار در یک نقطه ثابت نیست. **خط تأثیر** به ما نشان می‌دهد با حرکت یک بار ۱ واحدی روی طول پل، لنگر یا برش در یک نقطه مشخص دقیقاً در چه لحظه‌ای به بیشترین مقدار خود می‌رسد تا پل را برای بدترین موقعیت بار طراحی کنیم.',
          'همچنین در ساختمان‌های بلند، وقتی باد یا زلزله ستون‌های تحت وزن سنگین (P) را به اندازه Δ به پهلو هل می‌دهد، خود وزن سقف با بازوی Δ لنگر واژگونی اضافه‌ای می‌سازد که به آن **اثر مرتبه دوم P-Δ** می‌گوییم.',
        ],
        paragraphsEn: [
          'Unlike dead weight, traffic moves across bridges. An Influence Line plots how shear or moment at one critical point changes as a 1-unit load travels across the span, pinpointing worst-case truck positions.',
          'In tall frames under heavy gravity loads P, sideways sway Δ creates an extra overturning moment P·Δ (second-order effect) that amplifies drift and bending.',
        ],
        keyIdeaFa: 'خط تأثیر برای پیدا کردن بدترین محل پارک یا عبور خودرو روی پل است، نه توزیع بار ثابت.',
        keyIdeaEn: 'An influence line tells you WHERE to place a moving vehicle to maximize stress at a chosen cross-section.',
      },
    ],
  },

  fac03: {
    facultyId: 'fac03',
    highSchoolBridgeFa: [
      'در فیزیک و شیمی دبیرستان با سه حالت ماده (جامد، مایع، گاز) آشنا شده‌اید. خاک یک ماده عجیب است چون هر سه حالت را همزمان در کنار هم دارد: دانه‌های سنگی ریز و درشت (جامد)، آب داخل حفره‌ها (مایع) و هوای بین دانه‌ها (گاز)!',
      'هر ساختمان، پل و سد در نهایت وزن خود را روی زمین می‌گذارد. اگر خاک زیر ساختمان ضعیف باشد یا زیر وزن ساختمان نشست ناهمگون بکند، حتی قوی‌ترین سازه بتنی و فولادی هم ترک می‌خورد و کج می‌شود. دانشکده مکانیک خاک و مهندسی پی رفتار خاک و انتقال ایمن وزن سازه به زمین را آموزش می‌دهد.',
    ],
    highSchoolBridgeEn: [
      'In high school you studied solids, liquids, and gases separately. Soil is a three-phase mixture containing all three at once: mineral grains (solid), pore water (liquid), and trapped air (gas).',
      'Every building, bridge, and dam rests on earth. Geotechnical engineering ensures the ground does not settle excessively, slide behind retaining walls, or collapse beneath foundations.',
    ],
    analogyTitleFa: 'تشبیه ساده: اسفنج خیس و رد پا در ساحل دریا',
    analogyTitleEn: 'Simple Analogy: Squeezing a Wet Sponge & Beach Sand',
    analogyTextFa:
      'یک اسفنج خیس را در دست بفشارید: در ثانیه اول آب نمی‌گذارد اسفنج جمع شود و فشار را به دست شما برمی‌گرداند؛ اما اگر فشار را ادامه دهید، آب آرام‌آرام خارج می‌شود و ضخامت اسفنج کم می‌شود! این دقیقاً پدیده **تحکیم و نشست طولانی‌مدت خاک رس** زیر ساختمان است. از طرفی وقتی روی شن خشک ساحل راه می‌روید پایتان فرو می‌رود، اما روی شن مرطوب نزدیک آب سفت‌تر راه می‌روید — چون **تنش مؤثر بین دانه‌ها** اصطکاک بین دانه‌های خاک را زیاد کرده است.',
    analogyTextEn:
      'Squeeze a soaked sponge: water carries the initial pressure, then slowly drains out while the sponge compresses—exact clay consolidation settlement. Walk on loose dry beach sand and your foot sinks; on damp compacted sand, higher grain-to-grain friction (effective stress) holds you up.',
    theorySections: [
      {
        num: '۰۱',
        titleFa: 'بخش اول: دیاگرام فازی خاک، دانه‌بندی و رطوبت',
        titleEn: 'Part 1: Soil Phases, Grain Size & Classification',
        paragraphsFa: [
          'خاک از خرد شدن سنگ‌ها در طول میلیون‌ها سال به وجود آمده و شامل دانه‌های درشت (شن و ماسه) و دانه‌های بسیار ریز و صفحه‌ای (سیلت و رس) است. تفاوت این دو شگفت‌انگیز است: ماسه با اصطکاک بین دانه‌ها قوی می‌شود و آب را سریع عبور می‌دهد، اما رس مثل چسب نرم (چسبندگی) عمل می‌کند، با آب متورم و خمیری می‌شود (**حدود اتربرگ**) و آب را خیلی کند عبور می‌دهد.',
          'با نسبت پوکی (حجم فضای خالی به حجم دانه جامد)، چگالی و درصد رطوبت می‌توانیم بفهمیم یک خاک چقدر متراکم یا سست است و طبق استاندارد **USCS** آن را نام‌گذاری کنیم.',
        ],
        paragraphsEn: [
          'Coarse soils (gravel and sand) rely on grain-to-grain friction and drain quickly. Fine soils (silt and clay) have microscopic plate-like particles governed by water plasticity (Atterberg limits) and slow drainage.',
          'Phase diagrams track void ratio, porosity, and water content so engineers can classify any site soil cleanly using USCS.',
        ],
        keyIdeaFa: 'رفتار خاک درشت‌دانه (شن و ماسه) وابسته به تراکم و اصطکاک است، ولی رفتار خاک ریزدانه (رس) وابسته به مقدار آب و خمیری بودن آن است.',
        keyIdeaEn: 'Sand behavior is friction-driven; clay behavior is controlled by water content and plasticity.',
        formulaLatex: '\\sigma\' = \\sigma - u \\; , \\quad e = \\dfrac{V_v}{V_s}',
        formulaMeaningFa: 'اصل طلایی ترزاقی: تنش مؤثر بین دانه‌ها (σ′) برابر است با کل فشار روباره (σ) منهای فشار آب حفره‌ای (u)؛ و نسبت پوکی e نسبت حجم فضاهای خالی به حجم جامد است.',
        formulaMeaningEn: 'Terzaghi Effective Stress σ′ equals total vertical stress σ minus pore water pressure u; void ratio e is void volume divided by solid volume.',
      },
      {
        num: '۰۲',
        titleFa: 'بخش دوم: تنش مؤثر، تحکیم خاک و نشست ساختمان',
        titleEn: 'Part 2: Effective Stress, Consolidation & Settlement',
        paragraphsFa: [
          'وقتی آب زیرزمینی بالا می‌آید، مثل نیروی ارشمیدس در فیزیک دبیرستان، به دانه‌های خاک فشار رو به بالا وارد می‌کند و بار روی تماس بین دانه‌ها (**تنش مؤثر**) را کم می‌کند! به همین دلیل در زلزله یا جریان آب شدید رو به بالا، ماسه‌های سست ممکن است تمام اصطکاک خود را از دست بدهند و مثل مایع روان شوند (پدیده روانگرایی یا جوشش ماسه).',
          'وقتی ساختمانی روی لایه رس اشباع ساخته می‌شود، ابتدا آب داخل منافذ تحت فشار قرار می‌گیرد و طی ماه‌ها یا سال‌ها به آرامی خارج می‌شود تا ساختمان به **نشست تحکیمی** نهایی برسد.',
        ],
        paragraphsEn: [
          'Rising pore water pushes grains apart (just like buoyancy in high-school physics), reducing grain-to-grain effective stress σ′ and lowering soil shear strength.',
          'Under heavy buildings on saturated clay, excess water drains slowly over months or years, causing gradual consolidation settlement.',
        ],
        keyIdeaFa: 'تنها فشاری که به اسکلت دانه‌های خاک منتقل می‌شود (تنش مؤثر σ′) برای ما اصطکاک و استحکام ایجاد می‌کند، نه فشار آب.',
        keyIdeaEn: 'Only effective stress between solid grains creates soil strength and stiffness—water cannot resist shear.',
        everydayExampleFa: 'مثال: اگر سطح آب زیرزمینی هنگام حفاری تا سطح زمین بالا بیاید، وزن مؤثر خاک زیر آب از حدود ۲ تن بر مترمکعب به حدود ۱ تن بر مترمکعب نصف می‌شود!',
        everydayExampleEn: 'Example: Submerging soil cuts its effective unit weight nearly in half due to water buoyancy.',
      },
      {
        num: '۰۳',
        titleFa: 'بخش سوم: دیوارهای حائل، ظرفیت باربری و پی‌های سطحی و عمیق',
        titleEn: 'Part 3: Retaining Walls, Bearing Capacity & Foundations',
        paragraphsFa: [
          'وقتی برای پارکینگ ساختمان یا کنار جاده خاک را گودبرداری می‌کنیم، خاک پشت دیواره می‌خواهد بلغزد و بریزد؛ **دیوار حائل** با محاسبه **فشار جانبی رانکین/کولمب** جلوی ریزش خاک را می‌گیرد.',
          'در نهایت، مهندس پی با آزمایش خاک می‌سنجد که زمین چقدر فشار مجاز را تحمل می‌کند (**ظرفیت باربری**). اگر خاک لایه‌های سطحی قوی باشد از **پی سطحی** (منفرد، نواری یا رادیه) استفاده می‌کنیم تا بار ستون روی مساحت بزرگ‌تری پخش شود؛ و اگر لایه‌های بالا سست باشد با **شمع‌های عمیق** وزن ساختمان را به سنگ یا خاک سخت اعماق منتقل می‌کنیم.',
        ],
        paragraphsEn: [
          'Excavations and highway cuts rely on retaining walls sized against lateral earth pressure (Rankine/Coulomb wedges).',
          'Foundations spread column loads safely into the earth: shallow spread/mat footings rest on firm near-surface layers, while deep piles carry heavy loads down to dense strata or bedrock.',
        ],
        keyIdeaFa: 'پی مثل کفش برفی است: مساحت تماس ستون با خاک را بزرگ می‌کند تا فشار زیر آن از ظرفیت خاک بیشتر نشود و زمین فرو نرود.',
        keyIdeaEn: 'A footing acts like a snowshoe—widening the contact area so bearing stress stays safely below soil capacity.',
        formulaLatex: 'q_u = cN_c + qN_q + \\tfrac{1}{2}\\gamma B N_\\gamma \\; , \\quad q_{\\text{allow}} = \\dfrac{q_u}{FS}',
        formulaMeaningFa: 'فرمول ظرفیت باربری ترزاقی سهم چسبندگی خاک (c)، سرباره اطراف پی (q) و عرض پی (B) را جمع می‌زند و با تقسیم بر ضریب اطمینان FS (معمولاً ۳) ظرفیت مجاز زمین را می‌دهد.',
        formulaMeaningEn: 'Terzaghi bearing capacity sums cohesion, overburden surcharge, and footing-width soil weight resistance, divided by Factor of Safety FS.',
      },
    ],
  },

  fac04: {
    facultyId: 'fac04',
    highSchoolBridgeFa: [
      'اگر تازه از دبیرستان وارد رشته عمران شده‌اید، خوش‌خبر این است که بخش بزرگی از مهندسی راهسازی و حمل‌ونقل دقیقاً روی دو قانون آشنای فیزیک دبیرستان ساخته شده است: (۱) معادله حرکت با شتاب ثابت ($v^2 = 2ad$) که مسافت توقف خودرو را تعیین می‌کند؛ و (۲) قانون حرکت دایره‌ای ($a_n = v^2/R$) که به ما می‌گوید یک جاده در پیچ‌ها چقدر باید گشاد یا کج باشد تا خودرو به بیرون پرت نشود.',
      'اما مهندسی راه فقط فرمول پیچ و ترمز نیست؛ تلفیق «طراحی فضای سه‌بعدی جاده»، «رفتار رانندگان و جریان ترافیک»، «مقاومت چندلایه آسفالت، بتن و خاک زیر چرخ کامیون‌ها»، «مدیریت سیلاب‌های کنار جاده»، «ایمنی و کاهش تصادفات»، «حمل‌ونقل عمومی و ریلی» و «نگهداری شبکه راه‌ها در طول ۲۰ تا ۳۰ سال» است. در هسته آموزشی بالای همین صفحه می‌توانید پل دبیرستان، واژه‌نامه پایه ۳۶ اصطلاح، نقشه راه ۱۵گانه و کتابخانه علمی معتبر این دانشکده را گام‌به‌گام مرور کنید.',
    ],
    highSchoolBridgeEn: [
      'High-school physics teaches constant-deceleration braking ($v^2 = 2ad$) and circular motion centripetal acceleration ($a_n = v^2/R$). Those exact laws form the mathematical backbone of highway geometric design.',
      'Highway & Transportation Engineering expands those roots across 3D route siting, traffic stream flow, multi-layer asphalt and rigid concrete pavements, roadside hydrology/culverts, road safety engineering, transit/rail systems, ITS, and whole-life asset management.',
    ],
    analogyTitleFa: 'تشبیه ساده: سر نخوردن دوچرخه در پیچ، دیدن پشت تپه و پخش شدن فشار زیر کفش برفی',
    analogyTitleEn: 'Simple Analogy: Banked Curves, Hilltop Sightlines & Snowshoe Pavement Layers',
    analogyTextFa:
      'سه تصویر روزمره کل هسته دانشکده راهسازی را روشن می‌کنند: (۱) **پیچ جاده**: چرا پیست دوچرخه‌سواری و پیچ آزادراه به داخل کج می‌شوند (**بربلندی یا دوربرگرد $e$**)؟ تا بخشی از وزن خودرو خودش به داخل پیچ هل بدهد و تمام بار ایمنی روی اصطکاک تایر خیس نیفتد. (۲) **ساختار لایه‌های روسازی**: همان‌طور که کفش برفی وزن انسان را روی سطح پهن می‌کند تا در برف فرو نرود، لایه سفت آسفالت روی اساس و زیراساس فشار سنگین لاستیک کامیون را به آرامی پخش می‌کند تا خاک بستر نشست نکند. (۳) **جریان ترافیک**: مثل شلنگ آبی که ناگهان سر آن را تنگ کنید، تنگ شدن یک گلوگاه جاده‌ای موجی از توقف را کیلومترها به عقب می‌فرستد.',
    analogyTextEn:
      'Three everyday pictures capture core highway physics: (1) Banked curves tilt part of vehicle weight inward to resist centrifugal pull alongside wet tire friction; (2) Layered pavements spread concentrated truck tire pressure downward like a snowshoe over weak subgrade soil; (3) Lane drops trigger backward congestion shockwaves much like pinching a garden hose.',
    theorySections: [
      {
        num: '۰۱',
        titleFa: 'بخش اول: طبقه‌بندی راه‌ها و طراحی هندسی — قوس افقی، قوس قائم و مسافت دید توقف',
        titleEn: 'Part 1: Functional Classification, Horizontal/Vertical Alignment & Sight Distance',
        paragraphsFa: [
          'پیش از هر محاسبه‌ای، مهندس راه تفاوت «خیابان»، «جاده روستایی»، «بزرگراه» و «آزادراه» را با دو معیار **تحرک عبوری (Mobility)** و **دسترسی به کاربری‌ها (Access)** مشخص می‌کند. سپس سرعت طرح ($V$) انتخاب می‌شود تا همه ابعاد مسیر بر پایه یک معیار ایمن هماهنگ شوند.',
          'اولین قانون طرح هندسی، **مسافت دید توقف ($SSD$)** است: از لحظه‌ای که راننده مانع را می‌بیند تا پس از زمان واکنش ($t_r \\approx 2.5\\;\\text{s}$) ترمز می‌گیرد و می‌ایستد، باید مسیر پیش رو قابل رویت باشد. در قوس‌های افقی شعاع ($R$) و بربلندی ($e$) و در قوس‌های قائم طول سهمی ($L$) به‌گونه‌ای تعیین می‌شوند که دید و پایداری در بدترین شیب و پیچ تأمین گردد (اعداد آیین‌نامه‌ای طبق مراجع AASHTO Green Book و نشریه ۴۱۵ ایران کنترل می‌شوند).',
        ],
        paragraphsEn: [
          'Before computing curves, engineers establish functional class along the mobility-versus-access spectrum (local street, collector, arterial highway, full-access-controlled freeway) and set a consistent design speed ($V$).',
          'Stopping Sight Distance ($SSD$) governs every alignment: driver perception-reaction distance ($t_r \\approx 2.5\\;\\text{s}$) plus grade-adjusted braking distance must stay unobstructed across horizontal cut slopes and parabolic vertical crests/sags.',
        ],
        keyIdeaFa: 'طراحی هندسی یعنی تطبیق فرم سه‌بعدی زمین و جاده با زمان واکنش انسان و قوانین حرکت نیوتن برای پیشگیری از غافلگیری و لغزش.',
        keyIdeaEn: 'Geometric design translates human reaction time and Newtonian mechanics into safe 3D roadway curvature and sight distances.',
        formulaLatex: 'e + f_s = \\dfrac{V^2}{127\\,R} \\; , \\quad SSD = 0.278\\,V\\,t_r + \\dfrac{V^2}{254(a/9.81 \\pm G)}',
        formulaMeaningFa: 'در رابطه اول (SI)، شیب عرضی بربلندی $e$ بعلاوه ضریب اصطکاک جانبی $f_s$ تعادل پیچ با شعاع $R$ در سرعت $V$ (km/h) را برقرار می‌کند؛ رابطه دوم مجموع مسافت واکنش و ترمز روی شیب طولی $G$ است.',
        formulaMeaningEn: 'Superelevation $e$ plus side friction $f_s$ balances $V^2/(127R)$; SSD sums perception-reaction travel and grade-adjusted braking distance.',
      },
      {
        num: '۰۲',
        titleFa: 'بخش دوم: لایه‌های روسازی (انعطاف‌پذیر، صلب، مرکب) و آزمایش مصالح راه',
        titleEn: 'Part 2: Pavement Layers (Flexible, Rigid, Composite) & Highway Materials',
        paragraphsFa: [
          'فشار تماسی لاستیک یک تریلی سنگین بسیار بیشتر از توان تحمل خاک طبیعی زیر جاده است. در **روسازی انعطاف‌پذیر (آسفالتی)**، مصالح با مدول سفتی رو به کاهش (بتن آسفالتی گرم در بالا، اساس سنگ‌شکسته، زیراساس و بستر کوبیده‌شده) روی هم قرار می‌گیرند تا تنش را به صورت مخروطی پهن کرده و از ترک‌خوردگی خستگی و شیارشدگی چرخ جلوگیری کنند.',
          'در **روسازی صلب (بتنی)** دال سخت بتنی مثل یک تیر یا صفحه خمشی عمل کرده و بار را روی گستره وسیعی پخش می‌کند؛ در **روسازی مرکب** نیز ترکیبی از روکش آسفالتی روی دال بتنی به کار می‌رود. شناخت رفتار سنگدانه‌ها (دانه‌بندی، سایش لس‌آنجلس)، رئولوژی قیر (نفوذ، نرمی، سوپرپیو $PG$) و طرح اختلاط مارشال ضامن دوام مسیر در گرمای تابستان و سرمای زمستان است.',
        ],
        paragraphsEn: [
          'Flexible asphalt pavements stack stiff HMA over unbound granular base and subbase to attenuate tire stresses and prevent bottom-up fatigue cracking and subgrade rutting.',
          'Rigid Portland Cement Concrete (PCC) slabs bridge loads via flexural stiffness across doweled contraction joints, while aggregate abrasion, binder Performance Grading (PG), and Marshall volumetrics verify material durability.',
        ],
        keyIdeaFa: 'موفقیت روسازی نتیجه دو حلقه هم‌زمان است: انتخاب ضخامت لایه‌ها متناسب با تکرار محور استاندارد ($W_{18}$) و کنترل دقیق کیفیت مصالح و زهکشی زیرسازی.',
        keyIdeaEn: 'Durable pavements unite cumulative axle-load structural thickness ($W_{18}$) with verified aggregate/binder quality and subsurface drainage.',
        everydayExampleFa: 'مثال روزمره: به دلیل رابطه نزدیک به توان چهارم بار محوری، یک کامیون با ۵۰٪ اضافه‌بار تقریباً بیش از ۵ برابر یک محور استاندارد به عمر آسفالت آسیب می‌زند!',
        everydayExampleEn: 'Everyday example: Under the approximate fourth-power damage law, a 50% axle overload inflicts over 5x the pavement damage of a legal standard axle.',
      },
      {
        num: '۰۳',
        titleFa: 'بخش سوم: ترافیک، برنامه‌ریزی حمل‌ونقل، ایمنی، زهکشی و نگهداری شبکه',
        titleEn: 'Part 3: Traffic Operations, Transport Planning, Safety, Drainage & Asset Management',
        paragraphsFa: [
          'یک مهندس حمل‌ونقل تنها به تک‌مقطع جاده نگاه نمی‌کند: با **مدل چهارمرحله‌ای** سفرهای شهر را پیش‌بینی می‌کند، با **نظریه جریان ترافیک ($q=u\\cdot k$)** و زمان‌بندی تقاطع‌ها گلوگاه و سطح سرویس ($LOS$) را می‌سنجد و با **ممیزی ایمنی راه (RSA)** نقاط حادثه‌خیز و حاشیه ایمن را اصلاح می‌نماید.',
          'هم‌زمان، برای حفاظت از سرمایه‌گذاری ملی راه، **زهکشی سطحی و زیرسطحی ($Q=CIA/360$)** آب را از بدنه راه دور نگه می‌دارد، **عملیات خاکی و دیاگرام جرم** حمل اقتصادی خاک را بهینه می‌کند و با **مدیریت دارایی و شاخص $PCI$** نگهداری پیشگیرانه را پیش از تخریب پرهزینه زمان‌بندی می‌کند.',
        ],
        paragraphsEn: [
          'Beyond geometry and thickness, transportation engineers forecast urban trips (4-step demand modeling), analyze macroscopic flow ($q=uk$), shockwaves, and signalized Level of Service (LOS), and perform Road Safety Audits (RSA).',
          'Lifecycle protection combines Rational storm drainage ($Q=CIA/360$), Mass-Haul earthwork balancing, transit/ITS integration, and preventive Pavement Condition Index ($PCI$) asset management.',
        ],
        keyIdeaFa: 'بیشترین ظرفیت خودرو در جاده پیش از قفل شدن جریان رخ می‌دهد، و نگهداری پیشگیرانه هنگام سلامت نسبی آسفالت چند برابر ارزان‌تر از بازسازی کامل پس از تخریب است.',
        keyIdeaEn: 'Highway throughput peaks before jam breakdown, and timely preventive maintenance multiplies pavement life at a fraction of reconstruction cost.',
      },
    ],
  },

  fac05: {
    facultyId: 'fac05',
    highSchoolBridgeFa: [
      'بتن پرمصرف‌ترین مصالح ساختمانی ساخته دست بشر است! اگر از دبیرستان به یاد داشته باشید که آب + سیمان یک واکنش شیمیایی گرمازا (**هیدراتاسیون**) انجام می‌دهند، بتن یعنی چسباندن شن و ماسه به هم توسط خمیر سیمان و آب تا تبدیل به سنگ مصنوعی شود.',
      'اما بتن یک راز بزرگ دارد: در برابر **فشار** مثل سنگ بسیار قوی است، اما در برابر **کشش** خیلی ضعیف است و فوری ترک می‌خورد! مهندس بتن‌آرمه دقیقاً با گذاشتن **میلگرد فولادی** در بخش‌هایی از تیر و ستون که کشیده می‌شوند، این ضعف را برطرف می‌کند تا یک مصالح مرکب فوق‌العاده بسازد.',
    ],
    highSchoolBridgeEn: [
      'Concrete is the most widely used human-made material on Earth. Mixing water and Portland cement triggers a chemical hydration reaction that glues sand and gravel into artificial stone.',
      'Its big secret: concrete is mighty in compression but brittle and weak in tension (roughly 1/10th). Reinforced concrete places steel rebar inside tension zones so steel carries tension while concrete carries compression.',
    ],
    analogyTitleFa: 'تشبیه ساده: آجرهای روی هم (فشار) در برابر بند کشی با طناب (کشش)',
    analogyTitleEn: 'Simple Analogy: Stacked Stone Blocks vs. Steel Tension Cables',
    analogyTextFa:
      'اگر چند آجر را بدون ملات روی هم بچینید و از بالا رویش بایستید، وزن شما را عالی تحمل می‌کنند (فشار). اما اگر همان ردیف آجر را به صورت افقی روی دو پایه بگذارید، فوری از وسط باز می‌شوند و می‌ریزند چون در کشش مقاومتی ندارند! حالا اگر یک میله فولادی از پایینِ ردیف آجرها رد کنید، قسمت بالای آجرها به هم فشرده می‌شود و میلگرد پایین جلوی باز شدنشان را می‌گیرد — این دقیقاً مکانیسم کارکرد **تیر بتن‌آرمه** است!',
    analogyTextEn:
      'Stack stone blocks vertically and they hold immense compression; lay them horizontally across a gap and they fall apart because mortar has near-zero tension capacity. Thread a steel bar through the bottom tension edge, and the blocks press against each other on top while steel holds tension below—the essence of a reinforced concrete beam.',
    theorySections: [
      {
        num: '۰۱',
        titleFa: 'بخش اول: تکنولوژی بتن و نسبت طلایی آب به سیمان (w/c)',
        titleEn: 'Part 1: Concrete Mix Technology & the Water-Cement Ratio (w/c)',
        paragraphsFa: [
          'بتن از چهار جزء اصلی تشکیل شده است: سنگدانه درشت (شن)، سنگدانه ریز (ماسه) که حدود ۷۰ درصد حجم را پر می‌کنند، سیمان و آب. نکته طلایی که هر دانشجوی تازه‌وارد باید بداند این است: **هرچه آب بیشتری برای راحت ریختن بتن اضافه کنیم، بتن ضعیف‌تر و پرمنفذتر می‌شود!**',
          'فقط بخش کوچکی از آب برای واکنش شیمیایی سیمان لازم است؛ آب اضافه پس از خشک شدن جای خود را به حفره‌های ریز هوا می‌دهد که هم مقاومت فشاری ($f\'_c$) را پایین می‌آورد و هم راه را برای نفوذ رطوبت و زنگ زدن میلگردها باز می‌کند (**طرح اختلاط ACI 211**).',
        ],
        paragraphsEn: [
          'Concrete blends gravel, sand (~70% volume filler), Portland cement, and water. The most important rule in concrete technology: adding extra water for easy pouring weakens concrete and makes it porous.',
          'Water beyond what chemical hydration needs leaves microscopic pores upon evaporation, lowering compressive strength fc′ and letting moisture reach steel bars.',
        ],
        keyIdeaFa: 'کم کردن نسبت آب به سیمان (w/c) مهم‌ترین عامل برای ساختن بتنی پرمقاومت و بادوام است.',
        keyIdeaEn: 'Lowering the water-cement ratio (w/c) is the single strongest lever for higher strength and durability.',
      },
      {
        num: '۰۲',
        titleFa: 'بخش دوم: رفتار خمشی بتن‌آرمه و طراحی تیر و دال (بلوک ویتنی)',
        titleEn: 'Part 2: Reinforced Concrete Flexure & Beam/Slab Design',
        paragraphsFa: [
          'وقتی یک تیر بتنی زیر وزن سقف خم می‌شود، بخش بالایی تیر تحت فشار است (که بتن عالی تحملش می‌کند) و بخش پایینی تحت کشش قرار می‌گیرد. بتن بخش پایینی خیلی زود ترک می‌خورد و تمام نیروی کششی را به **میلگردهای طولی** تحویل می‌دهد.',
          'یک راز بسیار مهم در طراحی ایمن (**ACI 318**): نباید آن‌قدر میلگرد زیاد در تیر بگذاریم که قبل از کش آمدنِ فولاد، بتنِ بالا ناگهان خرد شود! طراحی باید **کم‌فولاد (شکل‌پذیر)** باشد تا قبل از هر خطری، میلگرد کش بیاید، ترک‌های هشداردهنده ظاهر شود و تیر قبل از ریزش خمش واضحی نشان دهد.',
        ],
        paragraphsEn: [
          'Under gravity bending, the top compression block of concrete balances the bottom tensile pull of steel rebar. Because concrete cracks early in tension, steel carries virtually 100% of tension.',
          'Ductile design keeps steel area balanced below the brittle over-reinforced limit so steel yields and warns occupants through visible deflections before concrete crushes.',
        ],
        keyIdeaFa: 'در تیر بتن‌آرمه، بتن بالا فشار را می‌گیرد و فولاد پایین کشش را؛ و فولاد باید طوری انتخاب شود که قبل از خرد شدن ناگهانی بتن تسلیم شود.',
        keyIdeaEn: 'Top concrete takes compression, bottom steel takes tension—sized so ductile steel yields before brittle concrete crushes.',
        formulaLatex: 'M_n = A_s f_y \\left(d - \\dfrac{a}{2}\\right) \\; , \\quad a = \\dfrac{A_s f_y}{0.85 f\'_c b}',
        formulaMeaningFa: 'مقاومت خمشی اسمی تیر (Mn) حاصل‌ضرب نیروی کششی میلگردها (As·fy) در بازوی اهرم داخلی بین مرکز میلگرد کششی تا مرکز فشار بتن (d - a/2) است.',
        formulaMeaningEn: 'Nominal flexural moment equals rebar tension force As·fy multiplied by the internal lever arm (d − a/2) to the Whitney concrete compression block.',
      },
      {
        num: '۰۳',
        titleFa: 'بخش سوم: برش (خاموت)، ستون‌های اندرکنشی (P-M) و پیش‌تنیدگی',
        titleEn: 'Part 3: Shear Stirrups, P-M Columns & Prestressed Concrete',
        paragraphsFa: [
          'نزدیک ستون‌ها، تیر علاوه بر خمش دچار **برش** می‌شود و ترک‌های مورب ۴۵ درجه می‌سازد. برای دوختن این ترک‌های مورب، حلقه‌های فولادی عمودی به نام **خاموت** دور میلگردهای طولی می‌بندیم.',
          'در **ستون‌ها و دیوارهای برشی**، همزمان وزن عمودی طبقات (P) و خمش زلزله (M) وارد می‌شود که با **منحنی اندرکنش P-M** کنترل می‌شود. همچنین برای دهانه‌های خیلی بلند مثل پل‌ها، با **بتن پیش‌تنیده** قبل از بهره‌برداری کابل‌های فولادی را می‌کشند تا بتن از ابتدا تحت فشار بماند و زیر بار سنگین ترک نخورد.',
        ],
        paragraphsEn: [
          'Diagonal 45-degree shear cracks near supports are stitched together by vertical steel stirrups.',
          'Columns carry combined axial load P and bending moment M checked on a P-M interaction curve, while prestressed concrete pre-compresses long-span girders via tensioned tendons to eliminate service cracking.',
        ],
        keyIdeaFa: 'خاموت‌ها جلوی ترک‌های برشی ۴۵ درجه را می‌گیرند، و پیش‌تنیدگی قبل از آمدن بار، کل مقطع بتن را در فشار ایمن نگه می‌دارد.',
        keyIdeaEn: 'Stirrups stitch diagonal shear cracks, while prestressing keeps long beams crack-free under heavy spans.',
      },
    ],
  },

  fac06: {
    facultyId: 'fac06',
    highSchoolBridgeFa: [
      'اگر ساختمان‌های فولادی (اسکلت فلزی) را دیده باشید، برخلاف بتن که سر ساختمان مخلوط و قالب‌گیری می‌شود، تمام تیرها و ستون‌های فولادی در کارخانه با دقت میلی‌متری ساخته می‌شوند و در محل پروژه با پیچ یا جوش به هم متصل می‌شوند.',
      'فولاد نسبت به وزنش بسیار قوی است و هم در کشش و هم در فشار مقاومت یکسان و شکل‌پذیری (انعطاف قبل از شکست) عالی دارد؛ اما چون قطعاتش نازک و لاغرند، بزرگ‌ترین دشمن مهندس فولاد نه خرد شدن فلز، بلکه **کمانش (خم شدن ناگهانی به پهلو)** و کیفیت **اتصالات پیچی و جوشی** است!',
    ],
    highSchoolBridgeEn: [
      'Unlike cast-in-place concrete, steel buildings use factory-rolled I-beams (W-shapes) and plates assembled on-site with high-strength bolts and welds.',
      'Steel has high strength-to-weight ratio and great ductility in both tension and compression, yet because its plates are thin, the main enemy is buckling (sudden sideways instability) plus connection integrity.',
    ],
    analogyTitleFa: 'تشبیه ساده: قوطی نوشابه خالی در برابر میله ضخیم',
    analogyTitleEn: 'Simple Analogy: Crushing an Empty Aluminum Can',
    analogyTextFa:
      'روی یک قوطی فلزی خالی به‌آرامی فشار بیاورید: فلز قوطی به‌خودی‌خود بسیار محکم است، اما به‌محض اینکه دیواره نازکش یک فرورفتگی کوچک پیدا کند، کل قوطی ناگهان مچاله می‌شود! در سازه فولادی دقیقاً همین پدیده در مقیاس بزرگ رخ می‌دهد: هم کل ستون می‌تواند خم شود (**کمانش کلی**)، هم بال یا جان یک تیر شکل I می‌تواند مثل دیواره قوطی موج بیندازد (**کمانش موضعی و جانبی-پیچشی LTB**).',
    analogyTextEn:
      'Stand carefully on an empty soda can: the metal itself is strong, yet a tiny dent triggers sudden wall buckling. Steel members face both global column/beam buckling and local plate wrinkling.',
    theorySections: [
      {
        num: '۰۱',
        titleFa: 'بخش اول: اعضای کششی و اثر سوراخ پیچ (برش بلوکی)',
        titleEn: 'Part 1: Tension Members, Net Area & Block Shear',
        paragraphsFa: [
          'اعضای کششی مثل مهاربندهای کششی یا اعضای کششی خرپا ساده‌ترین رفتار را دارند، اما یک نکته حیاتی دارند: وقتی برای بستن پیچ‌ها روی ورق فولادی سوراخ ایجاد می‌کنیم، سطح مقطع مفید کم می‌شود (**سطح مقطع خالص $A_n$**).',
          'مهندس فولاد دو شکست را همزمان چک می‌کند: یکی کش آمدن کل عضو در بدنه اصلی (**تسلیم مقطع ناخالص $A_g$**)، دیگری پاره شدن ورق از خط سوراخ‌ها (**گسیختگی مقطع خالص** و **برش بلوکی** که یک تکه از انتهای ورق همراه پیچ‌ها کنده می‌شود).',
        ],
        paragraphsEn: [
          'Tension members like truss chords and braces appear simple until bolt holes reduce cross-sectional area (net area An) and concentrate stress.',
          'AISC checks both ductile yielding over the gross section away from bolts and fracture across net bolt holes or block-shear tear-out.',
        ],
        keyIdeaFa: 'یک زنجیر از ضعیف‌ترین حلقه‌اش پاره می‌شود؛ در عضو کششی فولادی، ردیف سوراخ پیچ‌ها اغلب نقطه بحرانی گسیختگی است.',
        keyIdeaEn: 'A steel tension strap is governed by both gross yielding and rupture across its net perforated bolt line.',
        formulaLatex: '\\phi P_n = 0.90\\,F_y A_g \\; \\le \\; 0.75\\,F_u A_e',
        formulaMeaningFa: 'مقاومت طراحی عضو کششی کمترین مقدار بین تسلیم کل مقطع (۰.۹ در تنش تسلیم در مساحت کل) و گسیختگی محل سوراخ‌ها (۰.۷۵ در تنش نهایی در مساحت مؤثر) است.',
        formulaMeaningEn: 'LRFD tension strength takes the smaller of ductile gross-section yielding and net-section fracture at connections.',
      },
      {
        num: '۰۲',
        titleFa: 'بخش دوم: ستون‌ها و تیرهای فولادی (نبرد با کمانش کلی و LTB)',
        titleEn: 'Part 2: Steel Columns & Beams (Global Buckling & LTB)',
        paragraphsFa: [
          'هرچه یک ستون فولادی بلندتر و باریک‌تر باشد (**ضریب لاغری $KL/r$** بالاتر)، بار کمانشی آن به‌شدت افت می‌کند. به همین دلیل مقاطع فولادی را به شکل حرف **I** یا قوطی می‌سازند تا بیشترین مقدار فلز دور از مرکز قرار بگیرد و سختی در برابر کمانش بیشینه شود.',
          'تیرهای فولادی نیز یک پدیده جالب دارند: وقتی روی بال بالایی یک تیر بلند بار می‌گذاریم، بال بالایی تحت فشار قرار می‌گیرد و اگر تیر سقف یا مهار جانبی آن را نگه ندارد، بال بالایی می‌خواهد مثل یک ستون به پهلو کمانش کند و کل تیر بچرخد! به این پدیده **کمانش جانبی-پیچشی (LTB)** می‌گویند.',
        ],
        paragraphsEn: [
          'As column slenderness KL/r increases, buckling strength drops steeply; that is why steel shapes place thick flanges far from the centroid.',
          'In long unbraced steel beams, the compressed top flange tries to buckle sideways while the tension bottom flange pulls straight—causing Lateral-Torsional Buckling (LTB).',
        ],
        keyIdeaFa: 'بستن مهار جانبی به بال فشاری تیر و کوتاه کردن طول آزاد کمانش ستون، ظرفیت سازه فولادی را بدون اضافه کردن یک گرم فولاد چند برابر می‌کند!',
        keyIdeaEn: 'Lateral bracing along the compression flange boosts beam capacity dramatically without adding extra steel weight.',
        everydayExampleFa: 'مثال: یک خط‌کش فلزی باریک را وقتی به صورت افقی (تخت) خم می‌کنید راحت خم می‌شود، اما اگر عمودی (لبه به لبه) نگه دارید ده برابر سفت‌تر است—و فقط اگر به پهلو کج نشود بار سنگینی تحمل می‌کند.',
        everydayExampleEn: 'Example: Holding a steel ruler on edge makes it far stiffer vertically, provided you prevent it from twisting sideways.',
      },
      {
        num: '۰۳',
        titleFa: 'بخش سوم: اتصالات پیچی و جوشی، تیرورق و حفاظت در برابر آتش',
        titleEn: 'Part 3: Bolted & Welded Connections, Plate Girders & Protection',
        paragraphsFa: [
          'قدرتمندترین تیر و ستون دنیا اگر اتصال ضعیفی داشته باشد در زلزله مثل خانه‌های مقوایی از محل اتصال جدا می‌شود! مهندسی فولاد دقیقاً می‌آموزد چطور برش پیچ‌ها، لهیدگی ورق اطراف پیچ (**Bearing**) و ضخامت و طول **جوش گوشه** را محاسبه کنیم.',
          'همچنین در دهانه‌های عظیم مثل سوله‌ها و پل‌ها که پروفیل آماده کارخانه کوچک است، ورق‌های فولادی را به هم جوش داده و **تیرورق** می‌سازند؛ و چون فولاد در دمای بالای آتش‌سوزی نرم می‌شود، پوشش ضدحریق و ضدخوردگی جزء جدایی‌ناپذیر طراحی فولادی است.',
        ],
        paragraphsEn: [
          'Bolted and fillet-welded joints transfer massive forces between members; engineers check bolt shear, plate bearing tear-out, and weld throat stress.',
          'For extra-deep spans, welded Plate Girders with stiffeners carry heavy shear, while corrosion coatings and fireproofing protect steel durability.',
        ],
        keyIdeaFa: 'در سازه‌های فولادی، ایمنی اتصال باید بیشتر از خود عضو باشد تا در زلزله قبل از بریدن پیچ یا جوش، عضو شکل‌پذیر وارد فاز نرم شود.',
        keyIdeaEn: 'Connections must outlast the connected members so ductile steel yields before any sudden bolt or weld snap.',
      },
    ],
  },

  fac07: {
    facultyId: 'fac07',
    highSchoolBridgeFa: [
      'تمام فیزیک دبیرستان روی بارهای ثابت یا آرام تمرکز دارد: وزن سقف یکجا ایستاده و تکان نمی‌خورد. اما **زلزله** یک نیروی استاتیکی ساده نیست! زلزله یعنی زمین زیر پای ساختمان در چند ثانیه با شتاب زیاد به چپ و راست می‌لرزد و ساختمان به خاطر **اینرسی جرم** طبقات (قانون اول نیوتن!) می‌خواهد سر جایش بماند و در نتیجه به جلو و عقب تاب می‌خورد.',
      'به یاد بیاورید در فیزیک دبیرستان **آونگ ساده و فنر** یک دوره تناوب طبیعی ($T = 2\\pi\\sqrt{m/k}$) و پدیده **تشدید (رزونانس)** داشتند. کل علم مهندسی زلزله بر همین پدیده حرکت نوسانی و کنترل انرژی زلزله استوار است!',
    ],
    highSchoolBridgeEn: [
      'Most static courses assume loads sit quietly. An earthquake shakes the ground rapidly back and forth underneath the building—because roof mass has inertia (Newton first law), floors lag behind and sway violently.',
      'High-school physics teaches spring-mass oscillation period (T = 2π√(m/k)) and resonance. Earthquake engineering turns that exact harmonic oscillation science into seismic building design.',
    ],
    analogyTitleFa: 'تشبیه ساده: هل دادن تاب در پارک و ایستادن در اتوبوس در حال ترمز',
    analogyTitleEn: 'Simple Analogy: Pushing a Playground Swing & Standing on a Braking Bus',
    analogyTextFa:
      'وقتی در اتوبوس ایستاده‌اید و راننده ناگهان گاز یا ترمز می‌گیرد، پایتان با کف اتوبوس حرکت می‌کند ولی سر و بالاتنه‌تان به خاطر اینرسی عقب می‌ماند! هرچه وزن بالاتنه بیشتر باشد نیروی بیشتری به مچ پایتان می‌آید (**ساختمان سنگین = نیروی زلزله بیشتر**). حالا مثل هل دادن تاب در پارک: اگر با ریتمی دقیقاً هم‌آهنگ با ریتم طبیعی تاب آن را هل بدهید، تاب خیلی بالا می‌رود (**تشدید یا رزونانس** بین فرکانس زلزله و دوره تناوب ساختمان)!',
    analogyTextEn:
      'When a bus accelerates suddenly, your feet move with the floor while your upper body lags behind—building inertia works the exact same way. And like pushing a swing in sync with its natural rhythm, matching ground shaking period to building period causes massive Resonance amplification.',
    theorySections: [
      {
        num: '۰۱',
        titleFa: 'بخش اول: دینامیک سازه، دوره تناوب طبیعی و میرایی (SDOF و MDOF)',
        titleEn: 'Part 1: Structural Dynamics, Natural Period & Damping',
        paragraphsFa: [
          'هر ساختمانی مثل یک دیاپازون یا تار گیتار، ریتم لرزش مخصوص به خود دارد که به آن **دوره تناوب طبیعی ($T_n$)** می‌گویند: یعنی چقدر طول می‌کشد یک بار کامل به چپ و راست برود و برگردد. هرچه ساختمان بلندتر و نرم‌تر باشد دوره تناوبش بزرگ‌تر است (مثلاً یک برج ۱۰ طبقه حدود ۱ ثانیه، و یک خانه ۲ طبقه حدود ۰.۲ ثانیه).',
          'اگر انرژی حرکت متوقف نشود ساختمان تا ابد تاب می‌خورد؛ اما اصطکاک مصالح، ترک‌های ریز و **میراگرها** انرژی لرزش را به گرما تبدیل کرده و حرکت را آرام می‌کنند (**نسبت میرایی ζ** معمولاً حدود ۵٪). ساختمان‌های چندطبقه نیز علاوه بر تاب خوردن ساده (مود اول)، می‌توانند به شکل مارپیچ S شکل در طبقات هم نوسان کنند (**تحلیل مودال MDOF**).',
        ],
        paragraphsEn: [
          'Every building has a natural vibration period Tn—the time for one complete back-and-forth sway cycle. Short stiff houses vibrate rapidly (~0.2 s); tall flexible towers sway slowly (~1–3 s).',
          'Internal friction and supplemental dampers (damping ratio ζ ≈ 5%) gradually bring swaying to rest. Multi-story frames vibrate in a combination of several mode shapes (Modal Analysis).',
        ],
        keyIdeaFa: 'ساختمان سبک‌تر و با میرایی بیشتر نیروی زلزله کمتری می‌بیند؛ دوره تناوب ساختمان مشخص می‌کند چقدر با زلزله تشدید شود.',
        keyIdeaEn: 'Lighter mass and higher damping reduce earthquake demand; natural period controls resonance risk.',
        formulaLatex: 'T_n = 2\\pi\\sqrt{\\dfrac{m}{k}} \\; , \\quad m\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t)',
        formulaMeaningFa: 'دوره تناوب طبیعی با جذر جرم (m) افزایش و با جذر سختی ستون‌ها/مهاربندها (k) کاهش می‌یابد؛ معادله دوم موازنه نیروی اینرسی، میرایی و فنریت زیر شتاب زمین ü_g است.',
        formulaMeaningEn: 'Natural period grows with √m and shrinks with √k; the equation of motion balances inertia, damping, and elastic stiffness against ground acceleration.',
      },
      {
        num: '۰۲',
        titleFa: 'بخش دوم: طیف پاسخ، تحلیل استاتیکی معادل و جادوی شکل‌پذیری (R)',
        titleEn: 'Part 2: Response Spectra, Equivalent Static Force & Ductility (R)',
        paragraphsFa: [
          'زلزله‌نگارها نشان داده‌اند زمین به ساختمان‌های با دوره تناوب مختلف شتاب متفاوتی وارد می‌کند (**طیف پاسخ $S_a(T)$**). اگر می‌خواستیم ساختمان در یک زلزله شدید کاملاً بدون هیچ تغییر شکل و تسلیمی بایستد، ستون‌ها باید ۴ تا ۸ برابر کلفت‌تر و به‌شدت گران ساخته می‌شدند!',
          'راز طراحی لرزه‌ای مدرن **شکل‌پذیری (Ductility)** و **ضریب رفتار ($R$)** است: اجازه می‌دهیم در زلزله شدید، نقاط مشخص و کنترل‌شده‌ای در دو سر تیرها و مهاربندها مثل فیوز برق خم شوند و انرژی عظیم زلزله را بخورند، بدون اینکه ستون‌ها بشکنند یا سقف بریزد! به همین دلیل می‌توانیم نیروی طراحی را بر ضریب $R$ تقسیم کنیم.',
        ],
        paragraphsEn: [
          'A Response Spectrum plots peak earthquake acceleration Sa versus building period T. Building frames so strong they never yield even in huge quakes would be prohibitively massive.',
          'Modern seismic codes exploit Ductility via force-reduction factor R: designated fuse zones (beam ends/braces) yield plastically to absorb huge energy while columns stay safe.',
        ],
        keyIdeaFa: 'شکل‌پذیری مثل فنر سپر خودروست: با تغییر شکل کنترل‌شده در تیرها، جان ساکنان را با هزینه منطقی حفظ می‌کند.',
        keyIdeaEn: 'Ductility acts like a car crumple zone—controlled yielding absorbs seismic energy so the building never collapses.',
        formulaLatex: 'V = C_s W = \\dfrac{S_a(T_1)}{R / I_e}\\,W',
        formulaMeaningFa: 'برش پایه طراحی کل زلزله (V) برابر است با شتاب طیفی طیف طرح تقسیم بر ضریب شکل‌پذیری (R) ضربدر اهمیت ساختمان (Ie) در کل وزن لرزه‌ای ساختمان (W).',
        formulaMeaningEn: 'Design base shear equals spectral acceleration scaled by importance factor Ie divided by ductility reduction R, times seismic weight W.',
      },
      {
        num: '۰۳',
        titleFa: 'بخش سوم: نامنظمی پلان، جداساز لرزه‌ای پایه و بهسازی',
        titleEn: 'Part 3: Structural Irregularity, Base Isolation & Retrofitting',
        paragraphsFa: [
          'اگر دیوار برشی یا قاب محکم را فقط در یک طرف پلان ساختمان بگذاریم، هنگام زلزله ساختمان حول آن سمت محکم شروع به چرخیدن (**پیچش لرزه‌ای**) می‌کند و ستون‌های سمت دیگر به‌شدت آسیب می‌بینند. همچنین طبقه اول باز و بدون دیوار (پیلوِتی ضعیف) خطرناک‌ترین **طبقه نرم** در زلزله است.',
          'در پروژه‌های حساس مثل بیمارستان‌ها، کل ساختمان را روی بالش‌های لاستیکی-سربی (**جداسازهای لرزه‌ای پایه**) می‌گذارند تا زمین زیر ساختمان بلرزد ولی ساختمان بالا به آرامی روی آن‌ها سر بخورد و حرکت بسیار ملایمی حس کند.',
        ],
        paragraphsEn: [
          'Asymmetric bracing layout twists the building violently in torsion, while open ground-floor garages create dangerous soft-story collapse mechanisms.',
          'Base isolation mounts hospitals and bridges on flexible rubber-lead bearings so the ground shakes beneath while the superstructure glides gently.',
        ],
        keyIdeaFa: 'تقارن ساده در پلان و پیوستگی سختی در ارتفاع نیمی از ایمنی لرزه‌ای را رایگان به شما هدیه می‌دهد؛ جداساز پایه نیز دوره تناوب را به ناحیه امن می‌برد.',
        keyIdeaEn: 'Plan symmetry prevents twisting; base isolation lengthens period away from peak seismic ground shaking.',
      },
    ],
  },

  fac08: {
    facultyId: 'fac08',
    highSchoolBridgeFa: [
      'در فیزیک دبیرستان با **فشار در مایعات ($P = \\rho g h$)** و **قانون پیوستگی و اصل برنولی** (جایی که لوله تنگ می‌شود سرعت آب زیاد و فشار کم می‌شود) آشنا شده‌اید. تمام طراحی شبکه‌های آبرسانی شهرها، کانال‌های آبیاری، سدها و تصفیه‌خانه‌ها از همین قوانین سرچشمه می‌گیرد!',
      'آب منبع حیات ولی در عین حال نیروی تخریب‌گر عظیمی در سیلاب‌هاست. دانشکده آب و محیط‌زیست دو ماموریت دارد: رساندن آب سالم و کنترل سیل با کانال، لوله و سد؛ و پاک‌سازی فاضلاب و حفاظت از رودخانه‌ها و محیط‌زیست.',
    ],
    highSchoolBridgeEn: [
      'High-school physics introduces hydrostatic pressure (P = ρgh), continuity, and Bernoulli energy conservation. Those exact principles govern city water mains, irrigation canals, dams, and treatment plants.',
      'Water & Environmental Engineering balances two missions: safely conveying clean water and controlling floods through pipes, channels, and hydraulic structures, while purifying wastewater to protect ecosystems.',
    ],
    analogyTitleFa: 'تشبیه ساده: فشردن سر شلنگ آب در حیاط و پرش آب روی سطح صاف',
    analogyTitleEn: 'Simple Analogy: Squeezing a Garden Hose & Sink Hydraulic Jump',
    analogyTextFa:
      'وقتی سر شلنگ آب را با انگشت تنگ می‌کنید، آب با سرعت بیشتر و فشار کمتری بیرون می‌پاشد؛ همچنین اگر شلنگ خیلی دراز و باریک باشد، در مسیر آب افت فشار پیدا می‌کند و ته شلنگ آب با قدرت کمتری خارج می‌شود (**افت اصطکاکی دارسی**). حالا شیر آب آشپزخانه را روی کف صاف سینک باز کنید: می‌بینید دور نقطه‌ای که آب می‌خورد یک دایره نازک با آب بسیار سریع و کم‌عمق شکل می‌گیرد و ناگهان با یک پله موج‌دار عمق آب زیاد و آرام می‌شود — این دقیقاً **جهش هیدرولیکی** است که در پایین سدها برای مستهلک کردن انرژی مخرب سیل استفاده می‌کنیم!',
    analogyTextEn:
      'Narrowing a hose nozzle speeds up the jet; a very long thin hose loses pressure along its length to wall friction. Turn on a kitchen faucet onto the flat sink: a thin fast circle suddenly steps up into deep calm water—the exact Hydraulic Jump engineers build below dam spillways to dissipate flood energy.',
    theorySections: [
      {
        num: '۰۱',
        titleFa: 'بخش اول: جریان در لوله‌های تحت فشار (تضمین فشار آب در شهر)',
        titleEn: 'Part 1: Closed-Conduit Pipe Hydraulics (City Water Pressure)',
        paragraphsFa: [
          'در لوله پر از آب، آب تحت فشار پمپ یا مخزن بلند حرکت می‌کند. همان‌طور که آب در کیلومترها لوله جریان دارد، اصطکاک دیواره لوله و زانوها بخشی از انرژی (هد) آب را تلف می‌کند.',
          'با معادله انرژی **برنولی تعمیم‌یافته** و روابط **دارسی–ویسباخ** و **هیزن–ویلیامز** قطر لوله را طوری انتخاب می‌کنیم که نه آن‌قدر تنگ باشد که در طبقه پنجم آب قطع شود (افت شدید)، و نه آن‌قدر گشاد باشد که هزینه پروژه چند برابر شود.',
        ],
        paragraphsEn: [
          'Water in municipal mains flows full under pump or elevated tank pressure. Friction against pipe walls and turbulence through valves/bends gradually consume pressure head.',
          'Using Darcy-Weisbach and Hazen-Williams equations, engineers size pipe diameters so upper building floors still receive adequate tap pressure.',
        ],
        keyIdeaFa: 'اختلاف ارتفاع + فشار پمپ باید بر تمام افت‌های اصطکاکی طول مسیر غلبه کند تا آب با سرعت مناسب به مقصد برسد.',
        keyIdeaEn: 'Elevation and pump head must overcome total friction and fitting losses along the pipeline.',
        formulaLatex: 'h_f = f\\,\\dfrac{L}{D}\\,\\dfrac{V^2}{2g} \\; , \\quad Q = A\\,V',
        formulaMeaningFa: 'افت فشار اصطکاکی لوله (hf) با طول مسیر L و مجذور سرعت V زیاد می‌شود و با بزرگ‌تر شدن قطر لوله D به‌شدت کاهش می‌یابد؛ دبی جریان Q نیز مساوی مساحت مقطع در سرعت است.',
        formulaMeaningEn: 'Darcy friction head loss scales with pipe length L and velocity squared, inversely with diameter D; flow rate Q equals cross-sectional area times velocity.',
      },
      {
        num: '۰۲',
        titleFa: 'بخش دوم: کانال‌های روباز، رودخانه‌ها و هیدرولوژی سیلاب',
        titleEn: 'Part 2: Open-Channel Flow, Hydrology & Hydraulic Structures',
        paragraphsFa: [
          'در کانال آبیاری یا رودخانه، آب سطح آزاد دارد و فقط با نیروی **جاذبه و شیب کف کانال ($S_0$)** پایین می‌رود! رابطه **مانینگ** سرعت آب را از زبری دیواره، شکل کانال و شیب کف محاسبه می‌کند، و **عدد فرود ($Fr$)** نشان می‌دهد جریان آرام (زیربحرانی) است یا تند و سیلابی (فوق‌بحرانی).',
          'پیش از ساخت پل یا کانال، **هیدرولوژی** با بررسی بارندگی حوضه آبخیز حداکثر دبی سیلابی محتمل را محاسبه می‌کند تا سرریز سدها و دهانه پل‌ها در سیل بزرگ زیر آب نروند.',
        ],
        paragraphsEn: [
          'Unlike pressurized pipes, rivers and irrigation canals have a free water surface driven solely by gravity slope. Manning formula relates flow rate to bed roughness and geometry, while Froude number distinguishes tranquil subcritical from rapid supercritical flow.',
          'Hydrology translates rainfall intensity and watershed area into peak flood runoff to size culverts, bridges, and dam spillways.',
        ],
        keyIdeaFa: 'عدد فرود (Fr) معیار رفتار آب در کانال است: کمتر از ۱ جریان آرام و بیشتر از ۱ جریان تند است که هنگام تبدیل به جریان آرام «جهش هیدرولیکی» می‌سازد.',
        keyIdeaEn: 'Froude number separates slow subcritical flow (Fr < 1) from shooting supercritical flow (Fr > 1).',
      },
      {
        num: '۰۳',
        titleFa: 'بخش سوم: تصفیه آب شرب، تصفیه فاضلاب و سلامت رودخانه',
        titleEn: 'Part 3: Water & Wastewater Treatment and Environmental Protection',
        paragraphsFa: [
          'آب رودخانه یا چاه قبل از رسیدن به خانه باید شفاف و بی‌خطر شود. در تصفیه‌خانه آب، با **انعقاد و لخته‌سازی** ذرات بسیار ریز گل‌ولای به هم می‌چسبند و در **حوضچه ته‌نشینی** به کف می‌نشینند، سپس از فیلتر شنی و گندزدایی عبور می‌کنند.',
          'در فاضلاب نیز باکتری‌های مفید در حوضچه‌های هوادهی مواد آلی (که با **BOD** سنجیده می‌شوند) را می‌خورند تا وقتی پساب به رودخانه برمی‌گردد، اکسیژن محلول آب رودخانه تمام نشود و ماهی‌ها خفه نشوند (**مدل استریتر–فلپس**).',
        ],
        paragraphsEn: [
          'Drinking water plants clump suspended particles via coagulation/flocculation, settle them out in clarifiers, filter, and disinfect.',
          'Wastewater plants use biological aeration to remove organic oxygen demand (BOD) before discharge so river dissolved oxygen never collapses (Streeter-Phelps DO sag curve).',
        ],
        keyIdeaFa: 'تصفیه یعنی دادن زمان و فضای کافی برای جدا کردن ذرات معلق و هضم بیولوژیکی آلودگی قبل از بازگشت آب به طبیعت.',
        keyIdeaEn: 'Treatment engineering matches residence time and biological kinetics to strip solids and protect river oxygen.',
      },
    ],
  },

  fac09: {
    facultyId: 'fac09',
    highSchoolBridgeFa: [
      'در ریاضی و مثلثات دبیرستان ($\\sin$، $\\cos$، $\\tan$ و مختصات دکارتی $x, y$) یاد گرفتید اگر طول و زاویه یک مثلث را داشته باشید می‌توانید ارتفاع یک کوه یا مختصات نقطه بعدی را پیدا کنید. این دقیقاً تمام جادوی **نقشه‌برداری** است!',
      'هیچ ساختمانی، تونلی، جاده‌ای یا پلی قبل از نقشه‌برداری شروع نمی‌شود: اول باید پستی‌وبلندی زمین و مرز مالکیت دقیق مشخص شود (برداشت)، و بعد تک‌تک محور ستون‌ها و پیچ‌های جاده با دقت میلی‌متری روی زمین خاکی علامت‌گذاری شوند (پیاده‌سازی).',
    ],
    highSchoolBridgeEn: [
      'High-school trigonometry (sin, cos, tan) and Cartesian coordinates (x, y) let you compute heights and positions from angles and distances—that is the heart of Surveying.',
      'No building, road, or tunnel starts without surveying: first measuring exact ground relief and boundaries, then staking out column axes and curves onto raw soil with millimeter accuracy.',
    ],
    analogyTitleFa: 'تشبیه ساده: دو سر تونل که باید در دل کوه دقیق به هم برسند!',
    analogyTitleEn: 'Simple Analogy: Two Tunnel Crews Meeting Inside a Mountain',
    analogyTextFa:
      'تصور کنید دو گروه حفاری از دو طرف یک کوه ۱۰ کیلومتری شروع به کندن تونل می‌کنند تا در وسط کوه به هم برسند! اگر زاویه دوربین یا مختصات ماهواره‌ای (GPS) فقط به اندازه یک دهم درجه خطا داشته باشد، وسط کوه چند متر از هم رد می‌شوند و دو تونل هرگز به هم نمی‌رسند! همچنین اگر کف جاده‌ای فقط چند سانتی‌متر اشتباه تراز شود، آب باران به جای رفتن به جدول، وسط خیابان جمع می‌شود.',
    analogyTextEn:
      'Imagine boring a 10 km tunnel from both sides of a mountain: even a 0.1-degree angle error makes the two headings miss each other by meters inside the rock. Surveying guarantees millimeter alignment in 3D space.',
    theorySections: [
      {
        num: '۰۱',
        titleFa: 'بخش اول: ترازیابی (اندازه‌گیری ارتفاع و شیب‌گذاری زمین)',
        titleEn: 'Part 1: Differential Leveling (Heights & Slopes)',
        paragraphsFa: [
          'کار اول در هر کارگاه این است که بدانیم زمین چقدر پستی‌وبلندی دارد. با دوربین **ترازیاب (نیو)** یک خط افقی کاملاً تراز می‌سازیم و روی خط‌کش مدرج (شاخص) اختلاف ارتفاع نقاط را نسبت به یک نقطه مبنای معلوم (**بنچ‌مارک**) می‌خوانیم.',
          'برای اینکه مطمئن شویم اشتباه خواندن یا لرزش دست رخ نداده، همیشه به نقطه اول برمی‌گردیم (**حلقه بسته**) و اگر خطای کوچکی مانده بود آن را در حد مجاز سرشکن و تعدیل می‌کنیم.',
        ],
        paragraphsEn: [
          'Leveling establishes exact elevations relative to a known benchmark using a horizontal optical plane and graduated rod.',
          'Closing the loop back to the starting benchmark detects reading blunders and allows mathematical adjustment of tiny natural errors.',
        ],
        keyIdeaFa: 'ترازیابی یعنی مقایسه تمام نقاط زمین با یک خط افقی تراز واحد؛ در بازگشت به نقطه اول مجموع بالا و پایین رفتن‌ها باید صفر شود.',
        keyIdeaEn: 'Returning to the start point must yield zero net elevation gain—any tiny discrepancy is checked against tolerance and adjusted.',
        formulaLatex: '\\text{Elev}_B = \\text{Elev}_A + \\sum BS - \\sum FS',
        formulaMeaningFa: 'ارتفاع نقطه مقصد برابر ارتفاع مبدأ به‌علاوه مجموع قرائت‌های رو به عقب (BS) منهای مجموع قرائت‌های رو به جلو (FS) است.',
        formulaMeaningEn: 'Ending elevation equals starting benchmark plus cumulative backsights minus cumulative foresights.',
      },
      {
        num: '۰۲',
        titleFa: 'بخش دوم: پیمایش مختصاتی، پیاده‌سازی قوس و حجم خاک‌برداری',
        titleEn: 'Part 2: Traversing, Curve Stakeout & Earthwork Volumes',
        paragraphsFa: [
          'وقتی می‌خواهیم نقشه افقی زمین را بکشیم یا موقعیت دقیق ستون‌ها را بزنیم، با دستگاه **توتال‌استیشن** طول و زاویه افقی (آزیموت) بین ایستگاه‌ها را می‌خوانیم و با مثلثات ساده دبیرستان ($\\Delta N = D\\cos\\alpha$ و $\\Delta E = D\\sin\\alpha$) مختصات تمام گوشه‌ها را به دست می‌آوریم (**پیمایش و روش باودیچ**).',
          'علاوه بر این، نقشه‌بردار قوس‌های جاده را روی زمین میخ‌کوبی می‌کند و با مقاطع عرضی اول و دوم، حجم دقیق **خاک‌برداری و خاک‌ریزی** پیمانکار را برای محاسبه هزینه پروژه به دست می‌آورد.',
        ],
        paragraphsEn: [
          'Traversing turns horizontal angles and distances measured by Total Station into exact North/East coordinates using trigonometry, adjusted via the Bowditch rule.',
          'Surveyors also stake out circular route curves in the field and compute cut/fill earthwork volumes from cross-sections.',
        ],
        keyIdeaFa: 'کل نقشه افقی با دو فرمول مثلثاتی سینوسی و کسینوسی از طول و زاویه آزیموت ساخته می‌شود.',
        keyIdeaEn: 'Every horizontal survey point transforms distance and azimuth into North and East coordinates using basic cosine and sine.',
        everydayExampleFa: 'مثال: خاکی که از زمین دست‌نخورده کنده می‌شود پف می‌کند (**تورم حدود ۲۰ تا ۲۵٪**) و فضای بیشتری در کامیون می‌گیرد؛ در مقابل وقتی زیر جاده کوبیده می‌شود (**تراکم**) حجمش کمتر از حالت طبیعی می‌شود!',
        everydayExampleEn: 'Example: Excavated bank soil swells by ~20–25% in dump trucks, then shrinks below bank volume when compacted in road embankments.',
      },
      {
        num: '۰۳',
        titleFa: 'بخش سوم: GPS/GNSS، پهپاد فتوگرامتری و سیستم اطلاعات جغرافیایی (GIS)',
        titleEn: 'Part 3: GNSS Satellite Positioning, UAV Photogrammetry & GIS',
        paragraphsFa: [
          'امروزه در کنار دوربین‌های نوری، از سیگنال ماهواره‌های **GPS / GNSS** استفاده می‌کنیم. با روش **RTK** (یک ایستگاه ثابت روی زمین + گیرنده متحرک)، خطای متری GPS گوشی به دقت **یک تا دو سانتی‌متر** در کارگاه عمرانی می‌رسد!',
          'همچنین **پهپادهای نقشه‌برداری (فتوگرامتری)** در چند دقیقه از کل پروژه عکس می‌گیرند و مدل سه‌بعدی زمین و **GIS** (پایگاه داده مکانی لایه‌های آب، خاک، لوله و جاده روی نقشه) را برای مدیریت شهری می‌سازند.',
        ],
        paragraphsEn: [
          'RTK GNSS combines satellite signals with a stationary local base correction to shrink meter-level phone GPS error down to 1–2 cm.',
          'Drone photogrammetry turns overlapping aerial photos into high-resolution 3D terrain models, while GIS layers maps with infrastructure databases.',
        ],
        keyIdeaFa: 'GNSS مختصات نقطه‌ای دقیق می‌دهد، پهپاد عکس‌برداری سریع سطح وسیع را انجام می‌دهد و GIS نقشه‌ها را به اطلاعات مدیریتی وصل می‌کند.',
        keyIdeaEn: 'RTK GNSS gives cm-precision points, UAV photogrammetry maps wide corridors rapidly, and GIS turns maps into searchable infrastructure data.',
      },
    ],
  },

  fac10: {
    facultyId: 'fac10',
    highSchoolBridgeFa: [
      'طراحی بهترین پل یا برج روی کاغذ فقط نیمی از کار است؛ نیمه دوم و چالش‌برانگیزتر، ساختن واقعی آن در کارگاه با صدها کارگر، بتن‌ریزی شبانه، محدودیت بودجه، تاخیر مصالح و خطرات ارتفاع است!',
      'دانشکده مدیریت ساخت و اجرا علم تبدیل نقشه‌های مهندسی به ساختمان واقعی با کمترین هزینه، کوتاه‌ترین زمان، بالاترین کیفیت و صفر حادثه کارگاهی است؛ اینجا ریاضیات شبکه‌ها، اقتصاد مهندسی و کنترل کیفیت با واقعیت کارگاه گره می‌خورد.',
    ],
    highSchoolBridgeEn: [
      'Designing a safe building on paper is only half the mission; actually building it on-site with crews, cranes, strict budgets, tight deadlines, and safety risks is the other half.',
      'Construction Engineering & Management turns blueprints into real infrastructure on time, within budget, at specified quality, and with zero worker injuries.',
    ],
    analogyTitleFa: 'تشبیه ساده: پختن یک شام مهمانی بزرگ با یک اجاق گاز و زمان محدود',
    analogyTitleEn: 'Simple Analogy: Cooking a Banquet on Time with Limited Burners',
    analogyTextFa:
      'اگر بخواهید شام یک مهمانی ۳۰ نفره را سر ساعت ۸ آماده کنید، نمی‌توانید اول سیب‌زمینی بخرید، بعد صبر کنید پیاز سرخ شود و بعد تازه برنج را خیس کنید! باید بدانید کدام کارها همزمان جلو می‌روند (موازی) و کدام کار فقط با تمام شدن کار قبلی شروع می‌شود؛ به طولانی‌ترین زنجیره‌ای که اگر یک دقیقه عقب بیفتد کل مهمانی دیر می‌شود، **مسیر بحرانی (CPM)** می‌گویند!',
    analogyTextEn:
      'Preparing a banquet on time means running parallel tasks while watching the longest sequential chain of dependencies—any delay along that Critical Path delays the whole dinner.',
    theorySections: [
      {
        num: '۰۱',
        titleFa: 'بخش اول: زمان‌بندی پروژه (شبکه CPM و PERT) و شناخت مسیر بحرانی',
        titleEn: 'Part 1: Project Scheduling (CPM & PERT) and Critical Path',
        paragraphsFa: [
          'هر پروژه ساختمانی به ده‌ها فعالیت تقسیم می‌شود (گودبرداری، آرماتوربندی، بتن‌ریزی، سفت‌کاری، تاسیسات). با رسم شبکه روابط پیش‌نیاز، برای هر کار می‌سنجیم آیا **شناوری (فرصت تاخیر مجاز)** دارد یا نه.',
          'فعالیت‌هایی که شناوری آن‌ها صفر است روی **مسیر بحرانی** قرار دارند: هر روز تاخیر در آن‌ها کل پروژه را به عقب می‌اندازد. با روش احتمالی **PERT** هم می‌توانیم برای کارهایی که ریسک آب‌وهوا یا تامین مصالح دارند، احتمال اتمام به موقع پروژه را حساب کنیم.',
        ],
        paragraphsEn: [
          'Every construction project breaks into sequenced activities. Critical Path Method (CPM) calculates Total Float for each activity; activities with zero float form the Critical Path dictating finish date.',
          'PERT incorporates optimistic, likely, and pessimistic durations to calculate the probability of finishing by a target deadline.',
        ],
        keyIdeaFa: 'مدیر پروژه به جای وقت گذاشتن روی کارهایی که شناوری دارند، تمرکز و منابع را روی فعالیت‌های «مسیر بحرانی» می‌گذارد.',
        keyIdeaEn: 'Focus management attention and overtime resources on Critical Path activities where float equals zero.',
        formulaLatex: 't_e = \\dfrac{t_o + 4t_m + t_p}{6} \\; , \\quad TF = LS - ES',
        formulaMeaningFa: 'مدت زمان مورد انتظار PERT میانگین وزن‌دار زمان خوش‌بینانه، محتمل و بدبینانه است؛ شناوری کل TF نیز اختلاف دیرترین و زودترین زمان شروع مجاز فعالیت است.',
        formulaMeaningEn: 'PERT expected duration weights optimistic, likely, and pessimistic estimates; Total Float equals Latest Start minus Earliest Start.',
      },
      {
        num: '۰۲',
        titleFa: 'بخش دوم: کنترل هزینه و پیشرفت واقعی (ارزش کسب‌شده EVM)',
        titleEn: 'Part 2: Cost & Progress Control (Earned Value Management)',
        paragraphsFa: [
          'فرض کنید ۶ ماه از شروع پروژه گذشته و نصف بودجه خرج شده است؛ آیا پروژه سر برنامه است؟ نه لزوماً! شاید نصف پول را خرج کرده باشید اما فقط ۳۰ درصد ساختمان ساخته شده باشد! بنابراین فقط نگاه کردن به پول خرج‌شده گمراه‌کننده است.',
          'روش جهانی **ارزش کسب‌شده (EVM)** سه عدد را با هم مقایسه می‌کند: کاری که باید می‌ساختید (**PV**)، کاری که واقعاً ساخته‌اید (**EV**) و پولی که واقعاً از جیب رفته (**AC**). با دو شاخص ساده **SPI** (شاخص زمان) و **CPI** (شاخص هزینه) فوری می‌فهمیم پروژه جلو است یا عقب و سودده است یا زیان‌ده.',
        ],
        paragraphsEn: [
          'Spending half the budget halfway through the schedule does not mean you are on track if only 30% of the building is physically built.',
          'Earned Value Management tracks Planned Value (PV), physical Earned Value (EV), and Actual Cost (AC) to reveal true schedule efficiency (SPI) and cost efficiency (CPI).',
        ],
        keyIdeaFa: 'شاخص CPI کمتر از ۱ یعنی پروژه از بودجه جلو زده و گران‌تر در می‌آید؛ SPI کمتر از ۱ یعنی کار از برنامه زمان‌بندی عقب است.',
        keyIdeaEn: 'CPI < 1.0 signals a cost overrun; SPI < 1.0 signals the project is behind schedule.',
        formulaLatex: 'CPI = \\dfrac{EV}{AC} \\; , \\quad SPI = \\dfrac{EV}{PV} \\; , \\quad EAC = \\dfrac{BAC}{CPI}',
        formulaMeaningFa: 'شاخص عملکرد هزینه CPI نسبت ارزش کار انجام‌شده به هزینه واقعی، SPI نسبت کار انجام‌شده به برنامه، و EAC برآورد هزینه نهایی کل پروژه در پایان کار است.',
        formulaMeaningEn: 'Cost Performance Index CPI = EV/AC, Schedule Performance Index SPI = EV/PV, and Estimate at Completion EAC projects total final project cost.',
      },
      {
        num: '۰۳',
        titleFa: 'بخش سوم: متره و برآورد، بهره‌وری ماشین‌آلات، ایمنی HSE و BIM',
        titleEn: 'Part 3: Quantity Take-Off, Equipment Fleet, Site Safety & BIM',
        paragraphsFa: [
          'قبل از مناقصه و در زمان **صورت‌وضعیت**، مهندس دفتر فنی با **متره و برآورد** دقیق می‌شمارد چند مترمکعب بتن، چند مترمربع قالب و چند تن میلگرد (با احتساب پرت مصالح) مصرف می‌شود تا قرارداد مالی بین کارفرما و پیمانکار شفاف باشد.',
          'در کنار بالانس ناوگان بیل مکانیکی و کامیون در کارگاه‌های بزرگ، دو اصل مدرن غیرقابل چشم‌پوشی است: **ایمنی کارگاه (HSE)** برای حفظ جان نیروها و **مدل‌سازی اطلاعات ساختمان (BIM)** که قبل از ساخت واقعی، تداخل تیرها با لوله‌های تاسیسات و هزینه‌ها را در مدل دیجیتال سه‌بعدی کشف می‌کند.',
        ],
        paragraphsEn: [
          'Quantity Take-Off measures exact concrete, formwork, and rebar quantities (including waste) for accurate bidding and progress billing.',
          'Equipment fleet balancing keeps earthmoving efficient, Site Safety (HSE) protects workers, and BIM detects 3D structural/MEP clashes before concrete is poured.',
        ],
        keyIdeaFa: 'یک خطای طراحی اگر در مدل سه‌بعدی BIM اصلاح شود رایگان است، اما در کارگاه واقعی بعد از بتن‌ریزی ده‌ها برابر هزینه و تاخیر می‌سازد.',
        keyIdeaEn: 'Fixing clashes digitally in BIM costs almost nothing compared to breaking hardened concrete on-site.',
      },
    ],
  },

  fac11: {
    facultyId: 'fac11',
    highSchoolBridgeFa: [
      'وقتی یک ساختمان معمولی ۵ طبقه می‌سازیم، قوانین رایج کار را راه می‌اندازند؛ اما چطور یک پل ۱۰۰ متری روی دره می‌سازیم که کامیون‌های سنگین از رویش رد شوند؟ یا چطور یک تونل در دل سنگ‌های زیر کوه حفر می‌کنیم بدون اینکه سقف روی دستگاه حفار بریزد؟ یا چطور یک برج ۶۰ طبقه در باد شدید تاب نخورد و سکوهای نفتی موج ۴ متری دریا را تحمل کنند؟',
      'دانشکده سازه‌های خاص اوج مهندسی عمران است؛ جایی که تمام دانش ۱۰ دانشکده قبلی (مقاومت مصالح، تحلیل سازه، خاک، آب، بتن، فولاد و زلزله) با هم ترکیب می‌شوند تا شاهکارهای زیرساختی جهان طراحی و ساخته شوند.',
    ],
    highSchoolBridgeEn: [
      'Routine low-rise buildings follow standard prescriptive rules. But how do you span a 100 m river gorge for heavy trucks, bore a tunnel through fractured mountain rock, steady a 50-story skyscraper against hurricane wind, or anchor an offshore pile in 5 m ocean waves?',
      'Special Structures is the capstone faculty uniting all previous 10 disciplines to engineer bridges, tunnels, supertall towers, offshore platforms, and wide-span shells and cable roofs.',
    ],
    analogyTitleFa: 'تشبیه ساده: پوسته تخم‌مرغ و بندهای طنابی چادر بزرگ',
    analogyTitleEn: 'Simple Analogy: An Eggshell Arch & Suspension Cable Tent',
    analogyTextFa:
      'یک پوسته تخم‌مرغ کاغذی‌مانند نازک است، اما اگر آن را بین کف دو دست بگیرید و از دو سر فشار بدهید شکستنش بسیار سخت است! چرا؟ چون انحنای سه بعدی پوسته تمام نیرو را در سطح منحنی به‌صورت **نیروی غشایی (درون صفحه)** پخش می‌کند و اجازه خمش نمی‌دهد (**گنبد و پوسته جدارنازک**). به همین ترتیب اگر دهانه یک ورزشگاه خیلی بزرگ باشد به جای تیر سنگین بتنی، از **کابل‌های کششی و طاق** استفاده می‌کنیم که وزن خود سازه به حداقل برسد.',
    analogyTextEn:
      'Squeeze a raw eggshell evenly end-to-end—its paper-thin curved shell resists huge force because 3D curvature turns loads into pure membrane compression without bending. Long-span stadium domes and cable-stayed bridges exploit pure shape efficiency.',
    theorySections: [
      {
        num: '۰۱',
        titleFa: 'بخش اول: مهندسی پل‌سازی (بار زنده کامیون HL-93 و توزیع عرشه)',
        titleEn: 'Part 1: Bridge Engineering (Moving HL-93 Trucks & Load Distribution)',
        paragraphsFa: [
          'برخلاف ساختمان که بارش تقریباً ثابت است، پل زیر عبور مداوم کامیون‌های سنگین، ضربه چرخ روی دست‌اندازها (**ضریب ضربه دینامیکی IM**) و میلیون‌ها بار تکرار (خستگی) قرار دارد.',
          'مهندس پل با مدل بارگذاری استاندارد **HL-93** (ترکیب کامیون سه‌محوره + بار خطی یکنواخت ترافیک) بدترین موقعیت کامیون را روی دهانه پیدا می‌کند و سهم هر شاه‌تیر کناری و میانی را با ضریب توزیع عرضی حساب کرده و برای حالت حدی **Strength I** طراحی می‌کند.',
        ],
        paragraphsEn: [
          'Unlike buildings, bridges endure heavy moving axle loads, dynamic wheel impact (+33% IM), and millions of fatigue cycles.',
          'Bridge engineers position AASHTO HL-93 design trucks plus uniform lane loads at maximum-moment spots and distribute forces across girders for Strength I safety.',
        ],
        keyIdeaFa: 'در پل‌سازی، حرکت کامیون و ضربه چرخ بر دهانه باعث می‌شود بار زنده سهم اصلی لنگر و برش پل باشد.',
        keyIdeaEn: 'Moving axle positions and dynamic impact factor dominate short- and medium-span bridge bending moments.',
        formulaLatex: 'M_u = 1.25\\,M_{DC} + 1.75\\,DF\\,(1 + IM)\\,M_{LL}',
        formulaMeaningFa: 'لنگر نهایی طراحی پل (Strength I) ترکیب بار مرده عرشه با ضریب ۱.۲۵ و بار زنده کامیون با ضریب ۱.۷۵ همراه با اثر ضربه و سهم توزیع عرضی هر تیر است.',
        formulaMeaningEn: 'AASHTO Strength I factored moment combines dead load (1.25) with distributed, impact-amplified live traffic load (1.75).',
      },
      {
        num: '۰۲',
        titleFa: 'بخش دوم: تونل‌سازی (طبقه‌بندی سنگ بارتون Q) و برج‌های بلندمرتبه',
        titleEn: 'Part 2: Rock Tunnels (Barton Q-System) & Tall Buildings',
        paragraphsFa: [
          'در **تونل و سازه‌های زیرزمینی**، سنگ خودش مثل یک طاق طبیعی بار کوه بالای سرش را نگه می‌دارد، مگر اینکه سنگ بسیار خرد و پرآب باشد. با شاخص **Q-System بارتون** (بر اساس خردشدگی سنگ RQD، تعداد درزه‌ها، زبری و آب زیرزمینی) مشخص می‌کنیم تونل به پاشش بتن (**شاتکریت**)، پیچ سنگ (**راک‌بولت**) یا قوس سنگین نیاز دارد.',
          'در **ساختمان‌های بلند و صنعتی**، هرچه ارتفاع برج بیشتر می‌شود نیروی باد و زلزله به‌سرعت رشد می‌کنند (**نسبت تغییرمکان به مجذور ارتفاع $wH^4/EI$**). بنابراین به جای قاب ساده از سیستم‌های **لوله محیطی، هسته مرکزی و خرپای کلاهک (Outrigger)** برای کنترل خیز باد و ناپایداری P-Delta استفاده می‌شود.',
        ],
        paragraphsEn: [
          'Tunnel design relies on rock mass arching quantified by Barton Q-System (RQD, joint sets, roughness, groundwater, stress reduction) to specify rockbolts and shotcrete liner thickness.',
          'In supertall buildings, lateral wind drift scales with H^4, demanding stiff core-outrigger or framed-tube systems to satisfy drift limits (H/400–H/500) and P-Delta stability.',
        ],
        keyIdeaFa: 'در تونل سنگ خوب خودش بار را نگه می‌دارد و آستر فقط سنگ‌های سست را قفل می‌کند؛ در برج بلند کنترل لرزش و خیز باد مهم‌تر از استحکام ساده است.',
        keyIdeaEn: 'Good rock helps support itself around a tunnel; tall towers are governed by lateral drift stiffness rather than simple strength.',
      },
      {
        num: '۰۳',
        titleFa: 'بخش سوم: سازه‌های دریایی (موج و موریسون)، گنبدهای پوسته‌ای و سقف کابلی',
        titleEn: 'Part 3: Offshore Wave Forces, Spatial Domes & Cable Roofs',
        paragraphsFa: [
          'سکوهای دریایی و اسکله‌های ساحلی علاوه بر وزن عرشه باید نیروی کوبنده **موج و جریان آب** را تحمل کنند؛ مهندس با **تئوری موج اری** و **معادله موریسون** دو نیروی درگ (کشش آب) و اینرسی (شتاب ذرات موج) را روی پایه‌های استوانه‌ای در دریا حساب می‌کند.',
          'در نهایت، برای پوشش سالن‌های عظیم بدون ستون میانی از **پوسته‌های منحنی (گنبدها)** که بار را با فشار غشایی تحمل می‌کنند و یا **سقف‌های کابلی معلق** که تنها تحت کشش خالص هستند استفاده می‌شود؛ جایی که فرم هندسی زیبای سازه خودش کلید سبکی و استحکام است.',
        ],
        paragraphsEn: [
          'Offshore piles and coastal jetties experience cyclic wave drag and inertia computed via Airy linear wave kinematics and the Morison equation.',
          'Wide-span domes and parabolic cable roofs use pure geometry—carrying loads through thin shell membrane compression or pure tension without bulky bending beams.',
        ],
        keyIdeaFa: 'وقتی شکل سازه با مسیر طبیعی نیرو هماهنگ باشد (قوس و گنبد در فشار، کابل سهموی در کشش)، می‌توانیم فضاهای صد متری را با کمترین وزن بپوشانیم.',
        keyIdeaEn: 'Matching structural shape to natural force flow (arches in compression, cables in tension) spans vast spaces with minimal weight.',
      },
    ],
  },

  fac12: {
    facultyId: 'fac12',
    highSchoolBridgeFa: [
      'بسیاری از دانشجویان تازه‌وارد تصور می‌کنند ریاضیات دانشگاهی صرفاً مجموعه‌ای از انتگرال‌ها و ماتریس‌های انتزاعی برای پاس کردن امتحان است؛ اما در مهندسی عمران، ریاضیات دقیقاً همان زبانی است که یک پل، ساختمان، سد یا شبکه آب با آن صحبت می‌کند. اگر از نمادهای یونانی، مشتق، ماتریس یا معادله دیفرانسیل واهمه دارید یا ریاضی دبیرستان را فراموش کرده‌اید، نگران نباشید: این دانشکده دقیقاً از نقطه صفر شروع می‌کند.',
      'اصل بنیادین این دانشکده ساده و روشن است: پیش از آنکه حتی یک فرمول بنویسیم، ابتدا شهود فیزیکی آن را می‌بینیم و دقیقاً پاسخ می‌دهیم که این مفهوم کجای تحلیل سازه، زلزله، مکانیک خاک، هیدرولیک، حمل‌ونقل یا کنترل کیفیت بتن به کار می‌رود.',
    ],
    highSchoolBridgeEn: [
      'Many first-year students fear university mathematics as an abstract wall of symbols. In civil engineering, mathematics is the exact language spoken by bridges, buildings, soils, dams, and water networks—and this faculty starts gently from zero prerequisites.',
      'Before writing any equation, we build visual intuition, define every symbol and SI unit, and answer one essential question: where exactly is this mathematical concept used in real civil engineering?',
    ],
    analogyTitleFa: 'تشبیه ساده: ریاضیات به‌مثابه دستگاه عکاسی اشعه ایکس برای مهندس عمران',
    analogyTitleEn: 'Simple Analogy: Mathematics as the Civil Engineer X-Ray Machine',
    analogyTextFa:
      'پزشک بدون عکاسی و آزمایش نمی‌تواند درون بدن بیمار را ببیند؛ مهندس عمران هم بدون ریاضیات نمی‌تواند پیش از ساختن یک پل یا سد، نیروهای پنهان درون بتن و فولاد، مسیر حرکت آب زیر سد یا لرزش برج در زلزله را پیش‌بینی کند. مشتق مثل سرعت‌سنج تغییرات است، انتگرال مثل ترازوی جمع‌کننده نیروها و حجم‌ها، ماتریس مثل جدول منظم اتصال صدها تیر و ستون، و آمار و احتمال مثل عینک دیدن عدم قطعیت طبیعت.',
    analogyTextEn:
      'Just as medical imaging reveals what lies inside the body before surgery, mathematics lets civil engineers predict hidden stresses, seepage flows, and earthquake vibrations before pouring concrete. Derivatives measure rates, integrals accumulate totals, matrices organize interconnected frames, and probability quantifies natural uncertainty.',
    theorySections: [
      {
        num: '۰۱',
        titleFa: 'بخش اول: از حسابان تا معادلات دیفرانسیل (زبان تغییر، انباشت و حرکت)',
        titleEn: 'Part 1: From Calculus to ODEs (Language of Change, Accumulation & Motion)',
        paragraphsFa: [
          'هرجا در عمران با **نرخ تغییر** روبه‌رو باشیم—مثل شیب خیز تیر، تغییر لنگر در طول دهانه ($V = dM/dx$) یا سرعت و شتاب طبقات ساختمان در زلزله—با **مشتق** سر و کار داریم. برعکس، هرجا بخواهیم اثرهای کوچک را روی طول، مساحت، حجم یا زمان جمع بزنیم—مثل نیروی آب پشت سد، مرکز سطح مقطع یا حجم سیلاب—به **انتگرال** نیاز داریم.',
          'وقتی نرخ تغییر یک کمیت به خود آن کمیت وابسته باشد (مانند نیروی فنر و میرایی در ارتعاش سازه یا خروج آب از لایه رس در تحکیم خاک)، **معادله دیفرانسیل** شکل می‌گیرد که رفتار سامانه را در طول زمان یا مکان پیش‌بینی می‌کند.',
        ],
        paragraphsEn: [
          'Wherever civil systems vary—beam slope, shear-moment gradient (V = dM/dx), or seismic acceleration—derivatives quantify rate of change. Wherever distributed effects add up—dam hydrostatic thrust, centroids, or flood runoff volume—integrals accumulate totals.',
          'When a rate of change depends on the state itself (structural vibration or clay consolidation), differential equations govern the time or spatial evolution.',
        ],
        keyIdeaFa: 'مشتق = شیب و نرخ تغییر؛ انتگرال = جمع و انباشت؛ معادله دیفرانسیل = قانون فیزیکی حاکم بر سامانه.',
        keyIdeaEn: 'Derivative = local rate/slope; Integral = cumulative total; Differential Equation = governing physical law.',
        formulaLatex: 'V(x) = \\dfrac{dM}{dx} \\quad , \\quad m\\ddot{u} + c\\dot{u} + ku = p(t)',
        formulaMeaningFa: 'در تیرها مشتق لنگر خمشی برابر نیروی برشی است و در دینامیک سازه تعادل اینرسی، میرایی و سختی یک معادله دیفرانسیل مرتبه دوم می‌سازد.',
        formulaMeaningEn: 'Shear equals the spatial derivative of moment, while dynamic equilibrium forms a second-order ODE.',
      },
      {
        num: '۰۲',
        titleFa: 'بخش دوم: جبر خطی، فوریه و محاسبات عددی (موتور نرم‌افزارهای مهندسی)',
        titleEn: 'Part 2: Linear Algebra, Fourier & Numerical Methods (Engine of Engineering Software)',
        paragraphsFa: [
          'یک ساختمان واقعی صدها تیر و ستون به هم متصل دارد. **جبر خطی و ماتریس‌ها** تمام معادلات تعادل گره‌ها را در یک رابطه منظم $\\mathbf{K}\\mathbf{u}=\\mathbf{F}$ جمع می‌کنند و با **مقادیر و بردارهای ویژه**، فرکانس‌های طبیعی و شکل مودهای لرزه‌ای سازه را استخراج می‌نمایند.',
          'بسیاری از مسائل واقعی (مثل شتاب‌نگاشت زلزله، اصطکاک لوله کلبروک-وایت یا سازه‌های غیرخطی) جواب ساده دستی ندارند؛ اینجاست که **تحلیل فوریه** محتوای فرکانسی را آشکار می‌کند و **محاسبات عددی** با کنترل دقیق خطای گردکردن و برش، جواب مطمئن و قابل راستی‌آزمایی تولید می‌کند.',
        ],
        paragraphsEn: [
          'Real buildings interconnect hundreds of beams and columns. Linear algebra assembles nodal equilibrium into Ku = F and extracts seismic natural frequencies and mode shapes via eigenvalues.',
          'When closed-form formulas do not exist, Fourier analysis reveals frequency content and numerical methods solve nonlinear and time-stepping problems with quantified error bounds.',
        ],
        keyIdeaFa: 'مهندسی که جبر خطی و تحلیل خطای عددی را بفهمد، هرگز کاربر کورِ نرم‌افزارهای مهندسی نمی‌شود.',
        keyIdeaEn: 'Understanding matrices and numerical error turns software users into rigorous engineers who verify every output.',
      },
      {
        num: '۰۳',
        titleFa: 'بخش سوم: آمار، احتمال، بهینه‌سازی و پیوند با ۱۱ دانشکده عمران',
        titleEn: 'Part 3: Probability, Optimization & Unified University Links',
        paragraphsFa: [
          'در طبیعت هیچ مقاومت بتن، پارامتر خاک، بارش یا زلزله‌ای عدد قطعی ثابت نیست. **آمار، احتمال و شبیه‌سازی مونت‌کارلو** به ما اجازه می‌دهند پراکندگی داده‌های آزمایشگاهی را تحلیل کنیم، ضرایب ایمنی LRFD را بفهمیم و احتمال شکست سازه را بسنجیم.',
          'در نهایت، **بهینه‌سازی** کمک می‌کند از میان هزاران طرح ایمن، اقتصادی‌ترین مقطع، مسیر شبکه آب یا زمان‌بندی پروژه را انتخاب کنیم. این دانشکده به‌عنوان مرجع مرکزی، به درس‌های واقعی هر ۱۱ دانشکده تخصصی لینک می‌دهد و از تکرار محتوا پرهیز می‌کند.',
        ],
        paragraphsEn: [
          'Material strengths, soils, rainfall, and earthquakes are inherently uncertain. Probability, statistics, and Monte Carlo simulation quantify reliability and underpin LRFD safety factors.',
          'Optimization then selects the most economical safe section, pipe network, or project schedule—linking directly into all 11 specialized civil engineering faculties without duplication.',
        ],
        keyIdeaFa: 'ریاضیات پایه مشترک هر ۱۱ دانشکده عمران است؛ یک‌بار عمیق یاد بگیرید و در تمام گرایش‌ها به‌کار ببرید.',
        keyIdeaEn: 'Mathematics is the shared backbone of all 11 civil engineering faculties—master it once and apply it everywhere.',
      },
    ],
  },
  fac13: {
    facultyId: 'fac13',
    highSchoolBridgeFa: [
      'بسیاری از دانشجویان عمران در خواندن کتاب‌های مرجع (مانند هبلر، داس، چوپرا یا آیین‌نامه‌های ACI و AISC) با مشکل مواجه می‌شوند؛ نه به این دلیل که مفهوم مهندسی را نمی‌دانند، بلکه چون زبان علمی انگلیسی ساختار متفاوتی از مکالمه روزمره دارد: جملات مجهول، اسمی‌سازی‌ها (Nominalization)، هم‌آیی‌های فنی و تفاوت‌های ظریف اصطلاحاتی مثل stress و strain یا consolidation و compaction.',
      'دانشکده زبان انگلیسی دانشگاه دیجیتال عمران (صرفاً با تمرکز بر زبان انگلیسی) این فاصله را به‌صورت علمی و مرحله‌ای پر می‌کند: از تعیین سطح استاندارد CEFR (از Pre-A1 تا C2) و تقویت چهار مهارت اصلی آغاز می‌شود و تا درک عمیق متون ۷ گرایش تخصصی عمران، نگارش فنی و آمادگی آزمون کارشناسی ارشد عمران (کد ۱۲۶۴) ادامه می‌یابد.',
    ],
    highSchoolBridgeEn: [
      'Many civil engineering students struggle with international textbooks and design codes (ACI, AISC, ASCE) not because the physics is unfamiliar, but because technical English relies heavily on passive voice, nominalization, precise collocations, and non-interchangeable terms such as stress vs. strain or consolidation vs. compaction.',
      'This dedicated English-only faculty bridges that gap systematically—from CEFR Pre-A1 foundations through all seven Civil Engineering ESP domains, academic writing, SM-2 spaced repetition, and M.Sc. entrance exam readiness.',
    ],
    analogyTitleFa: 'تشبیه مهندسی: زبان انگلیسی همان «مقیاس و راهنمای نقشه» برای دسترسی به دانش جهانی عمران است',
    analogyTitleEn: 'Engineering Analogy: English Is the Universal Drawing Scale for Global Civil Knowledge',
    analogyTextFa:
      'همانطور که بدون خواندن راهنما و مقیاس یک نقشه اجرایی نمی‌توان تیر و ستون را درست اجرا کرد، بدون تسلط بر گرامر پایه و واژگان دقیق مهندسی نیز نمی‌توان از آیین‌نامه‌ها، نرم‌افزارها، مقالات و مستندات بین‌المللی بهره کامل برد. یادگیری پیوسته با مرور فاصله‌دار و مثال‌های واقعی عمرانی، انگلیسی را از یک مانع درسی به ابزار روزمره مهندسی شما تبدیل می‌کند.',
    analogyTextEn:
      'Just as reading a drawing legend and scale unlocks a structural blueprint, mastering core grammar and domain-accurate engineering vocabulary unlocks international codes, research journals, and design software.',
    theorySections: [
      {
        num: '۰۱',
        titleFa: 'چارچوب CEFR و توازن چهار مهارت اصلی (Pre-A1 تا C2)',
        titleEn: 'CEFR Framework & Balanced Four-Skills Progression (Pre-A1 to C2)',
        paragraphsFa: [
          'تمامی مسیرهای یادگیری این دانشکده بر پایه چارچوب مشترک اروپایی (CEFR) طراحی شده‌اند تا هر زبان‌آموز دقیقاً بداند در چه سطحی قرار دارد و گام بعدی او چیست. در سطوح پایه (Pre-A1 تا A2) تمرکز بر ساختار جمله، آواشناسی IPA و ارتباط روزمره دانشگاهی است.',
          'از سطح B1 و B2 به بعد، ساختارهای کلیدی متون علمی مانند مجهول، شرطی‌های علمی، جملات موصولی و فهرست ۵۷۰ خانواده واژه آکادمیک (AWL) وارد مسیر می‌شوند و در C1–C2 به نگارش پژوهشی، پارافریز و خوانش نقادانه استانداردها می‌رسند.',
        ],
        paragraphsEn: [
          'Every learning track is aligned to CEFR (Pre-A1 through C2) so learners always know their current standing and exact next target.',
          'From B1/B2 onward, scientific passive voice, relative clauses, and the Academic Word List bridge smoothly into C1–C2 research writing and standards literacy.',
        ],
        keyIdeaFa: 'تعیین سطح دقیق CEFR از اتلاف وقت روی مطالب بیش‌ازحد ساده یا بیش‌ازحد دشوار جلوگیری می‌کند.',
        keyIdeaEn: 'Accurate CEFR placement prevents wasting time on material that is either too basic or prematurely dense.',
      },
      {
        num: '۰۲',
        titleFa: 'انگلیسی تخصصی ۷ حوزه مهندسی عمران (ESP) و تمایز اصطلاحات متشابه',
        titleEn: 'Seven-Domain Civil Engineering ESP & Confusable Technical Terms',
        paragraphsFa: [
          'واژگان مهندسی عمران صرفاً فهرستی از لغت‌های جدا از هم نیستند؛ در متون واقعی، واژه‌ها در قالب هم‌آیی‌ها (Collocations) و روابط فیزیکی ظاهر می‌شوند (مانند bearing capacity، bending moment، shear strength، water-cement ratio و critical path).',
          'به همین دلیل هفت شاخه سازه، ژئوتکنیک، آب و هیدرولیک، حمل‌ونقل، مدیریت ساخت، محیط زیست و ریاضیات مهندسی با واژه‌نامه IPA و مقایسه اصطلاحات مشابه طراحی شده‌اند تا خطاهای رایج ترجمه فنی برطرف شود.',
        ],
        paragraphsEn: [
          'Civil engineering terminology operates through domain collocations and physical definitions rather than isolated word translations.',
          'All seven civil domains are organized with IPA pronunciation, authentic technical examples, and confusable-term comparisons.',
        ],
        keyIdeaFa: 'تفاوت میان stress/strain، consolidation/compaction و beam/girder مرز بین درک سطحی و تسلط مهندسی است.',
        keyIdeaEn: 'Mastering confusable pairs like stress vs. strain and consolidation vs. compaction marks true technical fluency.',
      },
    ],
  },
  fac14: {
    facultyId: 'fac14',
    highSchoolBridgeFa: [
      'علوم پایه همان فیزیک و شیمی دبیرستان است که این بار با چشم مهندس عمران خوانده می‌شود: حرکت و نیرو و انرژی، گرما و برق، پیوند و خوردگی و شیمی سیمان. رسم فنی زبان مشترک مهندس و کارگاه است و دینامیک پلی است میان استاتیک و دنیای واقعیِ سازه‌های در حال حرکت و ارتعاش.',
      'در برنامهٔ کارشناسی عمران ایران این درس‌ها در ترم‌های اول می‌آیند و پیش‌نیاز مکانیک سیالات، مکانیک خاک، تحلیل سازه و دینامیک سازه‌اند؛ پس هر چه این پایه محکم‌تر باشد، درس‌های تخصصی بعدی آسان‌تر می‌شوند.',
    ],
    highSchoolBridgeEn: [
      'Basic sciences are high-school physics and chemistry read through a civil engineer\'s eyes: motion, force and energy; heat and electricity; bonding, corrosion and cement chemistry. Technical drawing is the shared language of engineer and site, and dynamics bridges statics to real moving, vibrating structures.',
      'In the Iranian civil BSc curriculum these courses come in the first terms and are prerequisites for fluid mechanics, soil mechanics, structural analysis and structural dynamics.',
    ],
    analogyTitleFa: 'تشبیه ساده: پی ساختمان دانش مهندسی',
    analogyTitleEn: 'Simple Analogy: The Foundation of Engineering Knowledge',
    analogyTextFa:
      'همان‌طور که ساختمان روی پی می‌ایستد، همهٔ درس‌های تخصصی عمران روی علوم پایه می‌ایستند: بدون فیزیک، دینامیک سازه معنا ندارد؛ بدون شیمی، دوام بتن و خوردگی فولاد فهمیده نمی‌شود؛ و بدون رسم فنی، هیچ نقشه‌ای به کارگاه نمی‌رسد.',
    analogyTextEn:
      'Just as a building stands on its foundation, every civil specialty stands on basic sciences: no physics, no structural dynamics; no chemistry, no concrete durability or steel corrosion; no technical drawing, no drawing reaches the site.',
    theorySections: [
      {
        num: '۰۱',
        titleFa: 'فیزیک و دینامیک: از حرکت ذره تا ارتعاش سازه',
        titleEn: 'Physics & Dynamics: From Particle Motion to Structural Vibration',
        paragraphsFa: [
          'فیزیک ۱ حرکت، نیرو، انرژی و مومنتوم را می‌سازد و فیزیک ۲ گرما، برق و نور را در حد نیاز عمران کامل می‌کند. دینامیک مهندسی همین ابزارها را به ذره و جسم صلب می‌برد: سینماتیک، سینتیک، کار و انرژی، ضربه و مومنتوم و در پایان ارتعاش سیستم یک درجه آزادی که درِ ورود به دینامیک سازه و مهندسی زلزله است.',
        ],
        paragraphsEn: [
          'Physics I builds motion, force, energy and momentum; Physics II completes heat, electricity and optics for civil needs. Engineering dynamics carries these tools to particles and rigid bodies — kinematics, kinetics, work-energy, impulse-momentum — ending with SDOF vibration, the doorway to structural dynamics and earthquake engineering.',
        ],
        keyIdeaFa: 'دینامیک یعنی استاتیک به‌علاوهٔ شتاب: برآیند نیروها دیگر صفر نیست و خرج حرکت می‌شود.',
        keyIdeaEn: 'Dynamics is statics plus acceleration: the resultant force is no longer zero; it buys motion.',
        formulaLatex: '\\sum F = ma \\; , \\quad \\sum M_O = I_O\\alpha',
        formulaMeaningFa: 'برآیند نیروها برابر جرم ضرب‌در شتاب و برآیند گشتاورها برابر ممان اینرسی جرمی ضرب‌در شتاب زاویه‌ای است.',
        formulaMeaningEn: 'Resultant force equals mass times acceleration; resultant moment equals mass moment of inertia times angular acceleration.',
        everydayExampleFa: 'مثال: ترمز خودرو، سقوط وزنهٔ جرثقیل و تاب‌خوردن ساختمان در باد هر سه با همین دو معادله شروع می‌شوند.',
        everydayExampleEn: 'Example: A braking car, a falling crane load and a building swaying in wind all start from these two equations.',
      },
      {
        num: '۰۲',
        titleFa: 'شیمی مصالح و رسم فنی: دوام و زبان نقشه',
        titleEn: 'Materials Chemistry & Technical Drawing: Durability and the Language of Drawings',
        paragraphsFa: [
          'شیمی عمومی از ساختار اتم و پیوند تا اسید و باز، خوردگی فولاد و شیمی سیمان و هیدراتاسیون پیش می‌رود تا مهندس بداند بتن و فولاد چرا و چطور در طول عمر سازه تغییر می‌کنند. رسم فنی هم از خط و مقیاس و تصویر قائم تا نقشهٔ معماری و سازه و جدول میلگرد، زبان دقیق انتقال طرح به اجراست.',
        ],
        paragraphsEn: [
          'General chemistry runs from atomic structure and bonding to acids and bases, steel corrosion, and cement chemistry and hydration, so the engineer knows how concrete and steel change over a structure\'s life. Technical drawing runs from linework, scale and orthographic projection to architectural and structural drawings and bar schedules — the precise language that carries design into construction.',
        ],
        keyIdeaFa: 'دوام سازه از شیمی می‌آید و ساخت درست آن از نقشهٔ درست.',
        keyIdeaEn: 'Durability comes from chemistry; building it right comes from correct drawings.',
      },
    ],
  },

};
