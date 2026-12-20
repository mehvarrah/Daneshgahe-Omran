import type { StandardUniversityLesson } from '../../university_lessons_types';

export const F11_BRIDGE_DESIGN_LESSON: StandardUniversityLesson = {
  subtopicId: 'f11_bridge_design',
  facultyId: 'fac11',
  code: 'CE-992',
  titleFa: 'طراحی مقدماتی پل‌های تیرشاهی: بارگذاری HL-93، توزیع عرضی، هم‌مکانی و ترکیب Strength I',
  titleEn: 'Preliminary Bridge Girder Design: HL-93 Loading, Distribution Factors, Co-Location & Strength I',
  prerequisitesFa: [
    'مبانی پل‌سازی و بار متحرک روی تیر ساده (CE-991)',
    'خطوط تأثیر و تحلیل تیرهای پیوسته (دانشکده ۲)',
    'مفاهیم طراحی بر مبنای حالات حدی LRFD و مقاطع مرکب/پیش‌تنیده (دانشکده‌های ۵ و ۶)',
  ],
  prerequisitesEn: [
    'Bridge systems & simple-span moving loads (CE-991)',
    'Influence lines & continuous beam analysis (Faculty 2)',
    'LRFD limit-state philosophy & composite/prestressed girders (Faculties 5 & 6)',
  ],
  learningObjectivesFa: [
    'ترجمهٔ هندسهٔ عرضی عرشه و فاصلهٔ شاه‌تیرها ($S$) به بارهای مردهٔ تفکیک‌شدهٔ سازه‌ای ($DC$) و روکش ($DW$) برای هر شاه‌تیر.',
    'تشکیل کامل مدل بار زندهٔ HL-93 با مقایسهٔ کامیون ۳محوره ($35/145/145\\;\\text{kN}$) و تاندم ۲محوره ($110+110\\;\\text{kN}$) به‌علاوهٔ بار خطی $9.3\\;\\text{kN/m}$ و اعمال ضربهٔ $IM$ فقط روی محورها.',
    'تفکیک «کران بالای جمع بیشینه‌های جداگانه» از «بیشینهٔ دقیق هم‌مکان» در ترکیب بار Strength I و شناخت دقیق اثر هر ورودی در حالت `bridge_girder`.',
    'تشخیص مرز اعتبار مدل تیر ساده در برابر پل چنددهانهٔ پیوسته و کنترل ملاک‌های خیز بهره‌برداری ($L/800$ و $L/1000$).',
  ],
  learningObjectivesEn: [
    'Translate multi-girder deck spacing ($S$) into separated structural dead load ($DC$) and wearing-surface load ($DW$) per girder.',
    'Formulate HL-93 live loading by comparing the 3-axle Design Truck ($35/145/145\\;\\text{kN}$) against the 2-axle Design Tandem ($110+110\\;\\text{kN}$) plus $9.3\\;\\text{kN/m}$ lane load, applying $IM$ strictly to axle loads.',
    'Distinguish the conservative separate-peak envelope upper bound from the exact co-located Strength I peak and map every `bridge_girder` input to its exact outputs.',
    'Identify where simple-span models end and continuous multi-span models (`frame_2d`) begin, alongside service live-load deflection limits ($L/800$, $L/1000$).',
  ],
  introductionFa:
    'فرض کن قرار است از روی رودخانه‌ای به عرض ۳۰ متر یک پل جاده‌ای با چند شاه‌تیر موازی (به فاصلهٔ $S = 2.6\\;\\text{m}$) طراحی کنی. وقتی یک کامیون سنگین ۳۲۵ کیلونیوتنی از روی عرشه می‌گذرد، آیا کل وزن آن روی یک شاه‌تیر می‌افتد، یا دقیقاً بین ۵ شاه‌تیر تقسیم می‌شود؟ و اگر لنگر بیشینهٔ بار مرده را در وسط دهانه ($s = 15\\;\\text{m}$) با لنگر بیشینهٔ کامیون (که در $s = 14.27\\;\\text{m}$ رخ می‌دهد) جمع کنیم، آیا به بیشینهٔ دقیق ترکیب بار می‌رسیم؟ در این درس گام‌به‌گام از انتخاب دهانه و آرایش شاه‌تیرها تا بار مرده، HL-93، اثر دینامیکی، توزیع عرضی، کنترل هم‌مکانی و ترکیب Strength I پیش می‌رویم.',
  introductionEn:
    'Imagine crossing a 30 m river with parallel bridge girders spaced at $S = 2.6\\;\\text{m}$. When a 325 kN truck drives across the deck, does a single girder carry the full truck, one-fifth of it, or something in between? And if we add the midspan dead-load peak ($s = 15.0\\;\\text{m}$) directly to the 3-axle truck peak ($s = 14.27\\;\\text{m}$), is that sum the exact combined maximum or an upper bound? This lesson walks step by step from girder layout and dead loads through HL-93 live loads, impact, lateral distribution, co-location verification, and Strength I design.',
  conceptualExplanationFa: [
    '**۱. انتخاب دهانه و آرایش عرضی شاه‌تیرها ($L$ و $S$):** در پل تیرشاهی (Girder Bridge)، یک دال بتنی پیوسته (Concrete Deck Slab) روی چند شاه‌تیر موازی تکیه دارد. فاصلهٔ محور تا محور شاه‌تیرها ($S$) معمولاً بین $2.0$ تا $3.6\\;\\text{m}$ انتخاب می‌شود. بزرگ‌تر شدن $S$ تعداد شاه‌تیرها را کم می‌کند، اما هم سهم بار مردهٔ دال روی هر شاه‌تیر ($w_{DC}$) را افزایش می‌دهد، هم ضخامت دال عرضی را بیشتر می‌کند و هم ضریب توزیع بار زنده ($DF$) را بالا می‌برد. بنابراین در طراحی واقعی، $S$ و $DF$ و $w_{DC}$ به هم وابسته‌اند — حتی اگر در یک محاسبه‌گر مقدماتی مانند حالت `bridge_girder` به صورت ورودی‌های مستقل از کاربر گرفته شوند.',
    '**۲. تفکیک بارهای مردهٔ سازه‌ای ($DC$) و روکش/تأسیسات ($DW$):** آیین‌نامهٔ AASHTO LRFD بارهای دائمی را در یک ضریب واحد ادغام نمی‌کند. **بار مردهٔ سازه‌ای ($DC$)** شامل وزن شاه‌تیر، دال بتنی، دیافراگم‌ها و قرنیز است که با کنترل کارگاهی دقیق‌تر ساخته می‌شود و در ترکیب Strength I ضریب **$1.25$** می‌گیرد. اما **بار روکش آسفالت و تأسیسات ($DW$)** ممکن است طی عمر پل چندین بار لایه‌گذاری و ضخیم‌تر شود؛ به همین دلیل عدم قطعیت بالاتری دارد و ضریب **$1.50$** می‌گیرد. توجه: حالت `bridge_girder` در آزمایشگاه سازه‌های خاص تنها فیلد $w_{DC}$ (با ضریب $1.25$) را دارد و در صورت وجود روکش سنگین باید جملهٔ $1.50\\,M_{DW}$ را جداگانه اضافه کرد.',
    '**۳. مدل بار زندهٔ HL-93 (کامیون یا تاندم + بار خطی):** بارگذاری ترافیکی HL-93 در یک خط بارگذاری، جمع دو مؤلفه است: **(الف) وسیلهٔ متمرکز** یعنی بزرگ‌ترِ دو حالت **کامیون طراحی ۳محوره** ($35 + 145 + 145\\;\\text{kN}$ با فاصلهٔ محور جلو $4.3\\;\\text{m}$ و محور عقب متغیر از $4.3$ تا $9.0\\;\\text{m}$؛ روی دهانهٔ ساده فاصلهٔ حداقلی $4.3\\;\\text{m}$ همیشه بحرانی‌ترین لنگر مثبت را می‌دهد) و **تاندم طراحی ۲محوره** ($110 + 110\\;\\text{kN}$ با فاصلهٔ $1.2\\;\\text{m}$)، به‌علاوه **(ب) بار خطی یکنواخت** به شدت $w_{\\text{lane}} = 9.3\\;\\text{kN/m}$ (نمایندهٔ صف خودروهای سبک پیرامون کامیون). روی تیر ساده، نقطهٔ تقاطع دقیق تاندم و کامیون ۳محوره در دهانهٔ **$L \\approx 11.73\\;\\text{m}$** است: در دهانه‌های کوتاه‌تر از $11.7\\;\\text{m}$ تاندم حاکم است و در دهانه‌های بلندتر کامیون ۳محوره. یادآوری مهم: حالت `bridge_girder` در آزمایشگاه سازه‌های خاص فقط کامیون ۳محوره (با فاصلهٔ ثابت $4.3\\;\\text{m}$) را بررسی می‌کند و برای $L < 11.7\\;\\text{m}$ باید تاندم جداگانه کنترل شود.',
    '**۴. اثر دینامیکی ($IM$) و توزیع عرضی بین شاه‌تیرها ($DF$):** پرش خودرو روی درز انبساط و ناهمواری عرشه، نیروی واقعی چرخ‌ها را نسبت به بار استاتیکی افزایش می‌دهد. ضریب ضربه دینامیکی (**Dynamic Load Allowance**, $IM = 33\\%$ برای حالت حدی مقاومت اعضای اصلی) **تنها در لنگر کامیون یا تاندم ضرب می‌شود و هرگز روی بار خطی $9.3\\;\\text{kN/m}$ اعمال نمی‌شود.** سپس برای تبدیل لنگر یک خط ترافیک به سهم یک شاه‌تیر میانی یا کناری، از **ضریب توزیع عرضی ($DF$)** استفاده می‌کنیم. در شهود فیزیکی، اگر عرشه بسیار نرم باشد سهم هر شاه‌تیر به قانون اهرم (Lever Rule) نزدیک می‌شود؛ و با سخت‌تر شدن دال و وجود دیافراگم‌ها، شاه‌تیرهای مجاور بخشی از بار را به دوش می‌کشند (معمولاً $DF$ میانی بین $0.55$ تا $0.85$ خط بارگذاری است).',
    '**۵. ترکیب بار Strength I و انضباط هم‌مکانی (Co-Location Discipline):** در حالت حدی مقاومت عادی ترافیک، لنگر طراحی نهایی برابر $M_u = 1.25\\,M_{DC} + 1.50\\,M_{DW} + 1.75\\,M_{LL+IM,\\text{girder}}$ است. یک ظرافت مهندسی کلیدی: لنگرهای یکنواخت ($M_{DC}, M_{DW}, M_{\\text{lane}}$) در وسط دهانه ($s = L/2$) بیشینه می‌شوند، اما لنگر کامیون ۳محوره (طبق قضیهٔ باره) کمی کنارتر از وسط (برای $L=30\\;\\text{m}$ در $s = 14.27\\;\\text{m}$) به اوج می‌رسد. جمع کردن بیشینه‌های جداگانه از دو مقطع متفاوت همواره یک **کران بالای محافظه‌کارانه** می‌دهد ($\\max(A)+\\max(B) \\ge \\max(A+B)$) و نباید آن را بدون کنترل هم‌مکانی، بیشینهٔ دقیق ترکیب نامید. برای دهانهٔ ۳۰ متری، این اختلاف فقط $+5.0\\;\\text{kN}\\cdot\\text{m}$ ($0.06\\%$) است، اما دانستن تفاوت این دو مفهوم در پل‌های نامتقارن یا چنددهانه حیاتی است.',
    '**۶. مرز مدل تیر ساده در برابر پل پیوسته (`frame_2d`) و کنترل بهره‌برداری:** این مدل آموزشی صرفاً برای طراحی مقدماتی تک‌دهانهٔ ساده معتبر است. به محض آنکه شاه‌تیر روی پایهٔ میانی پیوسته شود، سه پدیده رخ می‌دهد: لنگر منفی روی پایهٔ میانی، کاهش لنگر مثبت وسط دهانه، و احتمال حاکم شدن فاصلهٔ محور عقب بزرگ‌تر از $4.3\\;\\text{m}$ (یا دو کامیون در دو دهانهٔ مجاور). برای مقایسهٔ مستقیم این دو رفتار می‌توانی از تحلیلگر قاب دوبعدی (`frame_2d`) استفاده کنی. در طراحی اجرایی، علاوه بر خمش Strength I، کنترل برش، خستگی، کمانش جانبی–پیچشی تیر فولادی، برش‌گیرهای مرکب، تکیه‌گاه‌ها، درز انبساط حرارتی و معیارهای اختیاری خیز بار زنده ($L/800$ خودرویی و $L/1000$ با پیاده‌رو) الزامی است.',
  ],
  conceptualExplanationEn: [
    '**1. Span Selection & Multi-Girder Layout ($L$ and $S$):** In a multi-girder bridge, a continuous concrete deck slab spans transversely across parallel longitudinal girders spaced at $S$ (commonly $2.0$ to $3.6\\;\\text{m}$). Increasing $S$ reduces girder count but simultaneously increases tributary slab dead load ($w_{DC}$), transverse slab thickness, and live-load distribution factor ($DF$). Physically $S$, $w_{DC}$, and $DF$ are tightly coupled—even when a preliminary calculator like `bridge_girder` accepts them as independent inputs.',
    '**2. Separating Structural ($DC$) and Wearing-Surface ($DW$) Dead Loads:** AASHTO LRFD separates dead load into **$DC$** (girder, deck slab, diaphragms, barriers—tighter construction control, Strength I factor **$1.25$**) and **$DW$** (asphalt wearing surface and utilities—higher future overlay uncertainty, Strength I factor **$1.50$**). Note: the `bridge_girder` calculator mode models $1.25\\,M_{DC}$ only; when an asphalt overlay is present, add $1.50\\,M_{DW}$ explicitly.',
    '**3. HL-93 Live Loading (Truck vs. Tandem + Lane Load):** One HL-93 design lane combines **(a) the governing concentrated vehicle**—the larger of the **3-axle Design Truck** ($35 + 145 + 145\\;\\text{kN}$, front spacing $4.3\\;\\text{m}$, rear spacing variable $4.3\\text{–}9.0\\;\\text{m}$ with $4.3\\;\\text{m}$ always governing positive simple-span moment) or the **2-axle Design Tandem** ($110 + 110\\;\\text{kN}$ spaced at $1.2\\;\\text{m}$)—plus **(b) the uniform Design Lane Load** $w_{\\text{lane}} = 9.3\\;\\text{kN/m}$. On a simple span, the exact crossover between Tandem and the 3-axle Truck occurs at **$L \\approx 11.73\\;\\text{m}$**: Tandem governs for $L < 11.7\\;\\text{m}$ and Truck governs for $L > 11.7\\;\\text{m}$. Note that `bridge_girder` checks the 3-axle Truck only (fixed $4.3\\;\\text{m}$ spacing); for spans under $11.7\\;\\text{m}$, check the Tandem separately.',
    '**4. Dynamic Allowance ($IM$) & Girder Distribution Factor ($DF$):** Vehicle suspension bounce across deck joints amplifies static wheel loads. The **Dynamic Load Allowance** ($IM = 33\\%$ for primary strength checks) multiplies **ONLY the Truck or Tandem moment—never the $9.3\\;\\text{kN/m}$ lane load.** The transverse **Distribution Factor ($DF$)** then assigns the proper fraction of one design lane to a single interior or exterior girder (typically $0.55\\text{–}0.85$ lanes for interior beams depending on $S$, $L$, deck stiffness, and diaphragms).',
    '**5. Strength I Combination & Peak Co-Location Discipline:** Factored design moment is $M_u = 1.25\\,M_{DC} + 1.50\\,M_{DW} + 1.75\\,M_{LL+IM,\\text{girder}}$. Crucially, uniform loads ($DC$, $DW$, lane) peak at exact midspan ($s = L/2$), whereas the asymmetric 3-axle truck peaks slightly off-center (at $s = 14.27\\;\\text{m}$ for $L = 30\\;\\text{m}$). Summing separate peaks from different sections always yields a **conservative envelope upper bound** ($\\max(A)+\\max(B) \\ge \\max(A+B)$) and must NOT be presented as an exact co-located peak without checking alignment. At $L = 30\\;\\text{m}$ the excess is only $+5.0\\;\\text{kN}\\cdot\\text{m}$ ($0.06\\%$), yet distinguishing the two concepts is essential in asymmetric or continuous spans.',
    '**6. Simple Span vs. Continuous Multi-Span (`frame_2d`) & Design Boundaries:** This educational model covers simple spans only. Continuity over an interior pier introduces negative pier moments, reduces positive midspan moments, and allows larger rear axle spacings (up to $9.0\\;\\text{m}$) or dual trucks to govern—compare directly inside `frame_2d`. Furthermore, passing a preliminary Strength I moment check does NOT certify girder safety: full bridge design also requires shear, fatigue, lateral-torsional buckling, composite shear connectors, bearings/thermal expansion joints, and optional service live-load deflection checks ($L/800$ vehicular, $L/1000$ with pedestrian traffic).',
  ],
  definitions: [
    {
      termFa: 'بارگذاری HL-93',
      termEn: 'AASHTO HL-93 Notional Live Load',
      defFa: 'مدل بار زندهٔ طراحی پل مرکب از بزرگ‌ترِ کامیون ۳محوره ($35/145/145\\;\\text{kN}$) یا تاندم ۲محوره ($110/110\\;\\text{kN}$) با ضربهٔ $IM$، به‌علاوهٔ بار خطی $9.3\\;\\text{kN/m}$ بدون ضربه.',
      defEn: 'Notional highway live load combining governing Design Truck or Tandem (with IM) plus unimpacted $9.3\\;\\text{kN/m}$ lane load.',
    },
    {
      termFa: 'ضریب ضربه دینامیکی ($IM$)',
      termEn: 'Dynamic Load Allowance (IM)',
      defFa: 'افزایش درصدی بار استاتیکی محورهای خودرو برای لحاظ اثر دینامیکی عبور از عرشه و درزها ($33\\%$ در حالت حدی مقاومت؛ روی بار خطی اعمال نمی‌شود).',
      defEn: 'Percentage magnification applied strictly to truck/tandem axle loads ($33\\%$ for Strength states; never applied to lane load).',
    },
    {
      termFa: 'ضریب توزیع عرضی ($DF$)',
      termEn: 'Live-Load Girder Distribution Factor (DF)',
      defFa: 'کسری از لنگر یا برش یک خط بارگذاری کامل که بر اساس فاصلهٔ شاه‌تیرها ($S$)، دهانه ($L$) و سختی عرشه سهم یک شاه‌تیر منفرد می‌شود.',
      defEn: 'Fraction of one design traffic lane’s moment or shear carried by a single interior or exterior girder.',
    },
    {
      termFa: 'تفکیک $DC$ و $DW$',
      termEn: 'Structural Dead Load (DC) vs. Wearing Surface (DW)',
      defFa: 'جداسازی وزن اعضای سازه‌ای با ضریب $1.25$ از وزن روکش آسفالت و تأسیسات آتی با عدم قطعیت بالاتر و ضریب $1.50$ در ترکیب Strength I.',
      defEn: 'Separation of structural components ($\\gamma = 1.25$) from future asphalt overlays/utilities ($\\gamma = 1.50$) under Strength I.',
    },
    {
      termFa: 'کران بالای بیشینه‌های جداگانه در برابر هم‌مکانی',
      termEn: 'Separate-Peak Envelope vs. Exact Co-Located Peak',
      defFa: 'جمع کردن بیشینهٔ دو نمودار در دو مقطع متفاوت یک کران بالای محافظه‌کارانه است؛ بیشینهٔ واقعی ترکیب از جمع لحظه‌ای مقادیر در یک مقطع مشترک $s^*$ به دست می‌آید.',
      defEn: 'Summing separate peak moments from different sections gives a conservative upper bound; the true combined peak is evaluated at a common section $s^*$.',
    },
  ],
  formulas: [
    {
      nameFa: 'لنگر زنده + ضربه در یک شاه‌تیر (کران بالای پوش)',
      nameEn: 'Per-Girder Live + Dynamic Impact Moment (Envelope Upper Bound)',
      latex: 'M_{LL+IM,\\text{girder}} = DF\\cdot\\left[\\max(M_{\\text{truck}},\\,M_{\\text{tandem}})\\,(1 + IM) + M_{\\text{lane}}\\right]',
      symbolsFa: '$DF$: ضریب توزیع عرضی (بی‌بعد)، $IM = 0.33$ فقط روی وسیلهٔ محوری، $M_{\\text{lane}} = w_{\\text{lane}}L^2/8$ (بدون $IM$).',
      symbolsEn: '$DF$: distribution factor (lanes/girder), $IM = 0.33$ on truck/tandem only, $M_{\\text{lane}} = w_{\\text{lane}}L^2/8$ (unimpacted).',
    },
    {
      nameFa: 'ترکیب بار حالت حدی مقاومت Strength I',
      nameEn: 'Strength I Factored Flexural Demand',
      latex: 'M_u = 1.25\\,M_{DC} + 1.50\\,M_{DW} + 1.75\\,M_{LL+IM,\\text{girder}}',
      symbolsFa: '$M_{DC}, M_{DW}$: لنگر بار مردهٔ سازه‌ای و روکش روی یک شاه‌تیر ($\\text{kN}\\cdot\\text{m}$). برای دقت هم‌مکان، همهٔ جمله‌ها باید در یک مقطع $s$ ارزیابی شوند.',
      symbolsEn: '$M_{DC}, M_{DW}$: structural and wearing-surface dead moments per girder ($\\text{kN}\\cdot\\text{m}$). For exact co-location, evaluate all terms at a common section $s$.',
    },
    {
      nameFa: 'بیشینه لنگر تاندم ۲محوره روی دهانهٔ ساده ($L \\ge 2.4\\;\\text{m}$)',
      nameEn: 'Simple-Span 2-Axle Design Tandem Absolute Maximum Moment',
      latex: 'M_{\\text{tandem}} = \\frac{2\\,P_t\\,(L - a_t/2)^2}{4\\,L} = \\frac{220\\,(L - 0.6)^2}{4\\,L}',
      symbolsFa: '$P_t = 110\\;\\text{kN}$ بار هر محور تاندم و $a_t = 1.2\\;\\text{m}$ فاصلهٔ دو محور؛ برای $L < 11.73\\;\\text{m}$ بر کامیون ۳محوره حاکم است.',
      symbolsEn: '$P_t = 110\\;\\text{kN}$ per axle spaced $a_t = 1.2\\;\\text{m}$ apart; governs over the 3-axle Design Truck for simple spans $L < 11.73\\;\\text{m}$.',
    },
    {
      nameFa: 'معیارهای اختیاری خیز بهره‌برداری بار زنده',
      nameEn: 'Optional Service Live-Load Deflection Benchmarks',
      latex: '\\Delta_{\\text{veh}} \\le \\frac{L}{800},\\qquad \\Delta_{\\text{ped}} \\le \\frac{L}{1000}',
      symbolsFa: '$L$: طول دهانه بر حسب میلی‌متر؛ برای کنترل ارتعاش و آسایش بهره‌برداری تحت بار زنده (+ ضربه).',
      symbolsEn: '$L$: span length in mm; checked under unfactored live load plus dynamic allowance for serviceability.',
    },
  ],
  units: [
    {
      quantityFa: 'بار گستردهٔ مرده و خطی ($w_{DC}, w_{DW}, w_{\\text{lane}}$)',
      quantityEn: 'Distributed Dead & Lane Loads',
      siUnit: 'kN/m',
      noteFa: 'بار خطی استاندارد HL-93 برابر 9.3 kN/m در یک خط ترافیک است',
      noteEn: 'Standard HL-93 lane load is 9.3 kN/m per traffic lane',
    },
    {
      quantityFa: 'بار محوری کامیون و تاندم ($P$)',
      quantityEn: 'Truck / Tandem Axle Loads',
      siUnit: 'kN',
      noteFa: 'کامیون: 35، 145 و 145 kN (فاصله 4.3 m)؛ تاندم: 110 و 110 kN (فاصله 1.2 m)',
      noteEn: 'Truck: 35, 145, 145 kN (@ 4.3 m); Tandem: 110, 110 kN (@ 1.2 m)',
    },
    {
      quantityFa: 'لنگر طراحی Strength I شاه‌تیر ($M_u$)',
      quantityEn: 'Factored Girder Moment $M_u$',
      siUnit: 'kN·m',
      noteFa: 'تعیین‌کنندهٔ اساس مقطع، بال‌ها یا تعداد تاندون‌های پیش‌تنیدگی (همراه سایر کنترل‌ها)',
      noteEn: 'Primary flexural demand alongside shear, LTB, fatigue, and service checks',
    },
    {
      quantityFa: 'حد خیز بهره‌برداری بار زنده ($\\Delta_{\\max}$)',
      quantityEn: 'Live-Load Deflection Limit',
      siUnit: 'mm',
      noteFa: 'L/800 برای پل خودرویی و L/1000 برای پل دارای پیاده‌رو',
      noteEn: 'L/800 vehicular bridges; L/1000 bridges with pedestrian traffic',
    },
  ],
  workedExample: {
    titleFa: 'بازبینی مستقل مثال ۳۰ متری شاه‌تیر پل: مقایسهٔ کران بالای ابزار با بیشینهٔ دقیق هم‌مکان',
    titleEn: 'Independent Audit of the 30 m Bridge Girder: Envelope Upper Bound vs. Exact Co-Located Peak',
    givenFa:
      'مدل و فرض‌ها: تیر سادهٔ تک‌دهانه با $L = 30.0\\;\\text{m}$، تکیه‌گاه مفصلی در $A$ ($x=0$) و غلتکی در $B$ ($x=30\\;\\text{m}$)، جهت مثبت لنگر خمشی $(+M)$ متناظر با کشش در تار پایین. فاصلهٔ شاه‌تیرها $S = 2.6\\;\\text{m}$، بار مردهٔ سازه‌ای روی هر شاه‌تیر $w_{DC} = 22.0\\;\\text{kN/m}$ و روکش $w_{DW} = 0$ (مطابق حالت `bridge_girder`). بار زندهٔ HL-93 شامل کامیون ۳محوره ($35, 145, 145\\;\\text{kN}$ با فاصلهٔ ثابت $4.3 + 4.3\\;\\text{m}$)، بار خطی $w_{\\text{lane}} = 9.3\\;\\text{kN/m}$، ضربه $IM = 33\\%$ و ضریب توزیع ورودی دستی $DF = 0.72$ است. لنگر Strength I را هم به‌صورت کران بالای پوش (برای انطباق با آزمایشگاه) و هم به‌صورت دقیق هم‌مکان حساب و کنترل کن.',
    givenEn:
      'Model & assumptions: simply supported span $L = 30.0\\;\\text{m}$ (pin at $A$, roller at $B$, positive $+M$ sagging / bottom tension), girder spacing $S = 2.6\\;\\text{m}$, structural dead load $w_{DC} = 22.0\\;\\text{kN/m}$, $w_{DW} = 0$ (matching `bridge_girder`), HL-93 3-axle truck ($35, 145, 145\\;\\text{kN}$ at fixed $4.3 + 4.3\\;\\text{m}$ spacing), lane load $w_{\\text{lane}} = 9.3\\;\\text{kN/m}$, $IM = 33\\%$, and manual $DF = 0.72$. Compute both the separate-peak envelope upper bound and the exact co-located Strength I peak.',
    steps: [
      {
        fa: 'گام ۱ — کنترل وسیلهٔ حاکم (کامیون ۳محوره در برابر تاندم ۲محوره) و مکان بیشینه:',
        en: 'Step 1 — Governing vehicle check (3-axle Truck vs. 2-axle Tandem) and peak section:',
        latex: 'e = \\frac{145(4.3) - 35(4.3)}{325} = 1.4554\\;\\text{m},\\quad s_{\\text{truck}} = 15 - \\frac{e}{2} = 14.272\\;\\text{m},\\quad M_{\\text{truck}} = 2056.24\\;\\text{kN}\\cdot\\text{m} > M_{\\text{tandem}} = \\frac{220(29.4)^2}{120} = 1584.66\\;\\text{kN}\\cdot\\text{m}',
      },
      {
        fa: 'گام ۲ — لنگر بار مرده و بار خطی در وسط دهانه ($s = 15.0\\;\\text{m}$) و برش انتهایی بار مرده:',
        en: 'Step 2 — Midspan ($s = 15.0\\;\\text{m}$) dead and lane moments plus dead-load end shear:',
        latex: 'M_{DC}(15) = \\frac{22.0(30)^2}{8} = 2475.00\\;\\text{kN}\\cdot\\text{m},\\quad M_{\\text{lane}}(15) = \\frac{9.3(30)^2}{8} = 1046.25\\;\\text{kN}\\cdot\\text{m},\\quad V_{DC} = \\frac{22.0(30)}{2} = 330.0\\;\\text{kN}',
      },
      {
        fa: 'گام ۳ — کران بالای جمع بیشینه‌های جداگانه (نگهداری کامل رقم‌ها تا نمایش نهایی؛ منطبق با `bridge_girder`):',
        en: 'Step 3 — Separate-peak envelope upper bound (full precision until display; matches `bridge_girder`):',
        latex: 'M_{LL+IM,g,\\text{env}} = 0.72\\,[2056.237(1.33) + 1046.25] = 2722.35\\;\\text{kN}\\cdot\\text{m},\\quad M_{u,\\text{env}} = 1.25(2475.00) + 1.75(2722.35) = 7857.87 \\approx 7857.9\\;\\text{kN}\\cdot\\text{m}',
      },
      {
        fa: 'گام ۴ — کنترل هم‌مکانی دقیق (وسط دهانه $s = 15.0\\;\\text{m}$ و مقطع بهینهٔ ترکیب $s^* = 14.65\\;\\text{m}$):',
        en: 'Step 4 — Exact co-location audit (midspan $s = 15.0\\;\\text{m}$ and exact combined optimum $s^* = 14.65\\;\\text{m}$):',
        latex: 'M_u(15.0) = 7848.3\\;\\text{kN}\\cdot\\text{m},\\qquad M_u(s^*=14.65\\;\\text{m}) = 7852.9\\;\\text{kN}\\cdot\\text{m} \\implies M_{u,\\text{env}} - M_u(s^*) = +5.0\\;\\text{kN}\\cdot\\text{m}\\;(+0.06\\%)',
      },
      {
        fa: 'گام ۵ — کنترل ابعاد، حد خیز بهره‌برداری و تعادل (حالت حدی):',
        en: 'Step 5 — Dimensional check, service deflection benchmark, and equilibrium sanity check:',
        latex: '\\Delta_{\\text{veh,lim}} = \\frac{30{,}000}{800} = 37.5\\;\\text{mm},\\qquad R_A + R_B = 2\\,V_{DC} = 660\\;\\text{kN} = w_{DC}\\,L\\;\\checkmark',
      },
    ],
    answerFa:
      'کامیون ۳محوره بر تاندم حاکم است ($2056.2 > 1584.7\\;\\text{kN}\\cdot\\text{m}$). کران بالای جمع بیشینه‌های جداگانه برابر **$M_{u,\\text{env}} = 7857.9\\;\\text{kN}\\cdot\\text{m}$** (دقیقاً منطبق با حالت `bridge_girder` در آزمایشگاه سازه‌های خاص) و بیشینهٔ دقیق هم‌مکان در مقطع $s^* = 14.65\\;\\text{m}$ برابر **$7852.9\\;\\text{kN}\\cdot\\text{m}$** است. مقایسهٔ تنش این لنگر با $F_y$ به‌تنهایی مجوز ایمنی نیست و کنترل برش، کمانش جانبی، برش‌گیرها، خستگی و خیز ($37.5\\;\\text{mm}$) نیز لازم است.',
    answerEn:
      'The 3-axle Truck governs over the Tandem ($2056.2 > 1584.7\\;\\text{kN}\\cdot\\text{m}$). The separate-peak envelope upper bound is **$M_{u,\\text{env}} = 7857.9\\;\\text{kN}\\cdot\\text{m}$** (matching `bridge_girder` in Special Structures Lab exactly), while the true co-located Strength I maximum at $s^* = 14.65\\;\\text{m}$ is **$7852.9\\;\\text{kN}\\cdot\\text{m}$**. Checking bending stress alone does not certify safety—shear, LTB, composite studs, fatigue, and service deflection ($37.5\\;\\text{mm}$) must also be verified.',
  },
  diagramType: 'spec_bridge_hl93',
  diagramCaptionFa:
    'نمای شماتیک بارگذاری HL-93 روی شاه‌تیر ساده: کامیون سه‌محوره با ضربهٔ ۳۳٪ روی بار خطی گستردهٔ ۹.۳ کیلونیوتن بر متر (بدون ضربه).',
  diagramCaptionEn:
    'Schematic of HL-93 loading on a simple girder: 3-axle truck with 33% dynamic allowance superimposed on unimpacted 9.3 kN/m lane load.',
  commonMistakesFa: [
    'اعمال ضریب ضربهٔ دینامیکی $IM = 33\\%$ روی بار خطی $9.3\\;\\text{kN/m}$ یا بار مرده — در مدل HL-93، ضربه فقط به محورهای کامیون یا تاندم تعلق می‌گیرد.',
    'تغییر دادن فاصلهٔ شاه‌تیرها ($S$) در حالت `bridge_girder` و انتظار تغییر خودکار $M_u$ بدون به‌روزرسانی دستی $DF$ و $w_{DC}$.',
    'فراموش کردن کنترل تاندم ۲محوره ($110+110\\;\\text{kN}$ با فاصلهٔ $1.2\\;\\text{m}$) در دهانه‌های کوتاه‌تر از $11.7\\;\\text{m}$ که از کامیون ۳محوره بحرانی‌تر است.',
    'معرفی کردن جمع بیشینه‌های جداگانه ($M_{DC}(15) + M_{\\text{lane}}(15) + M_{\\text{truck}}(14.27)$) به عنوان «بیشینهٔ دقیق ترکیب» به‌جای «کران بالای محافظه‌کارانه».',
    'ادغام بار روکش آسفالت ($DW$ با ضریب $1.50$) داخل بار مردهٔ سازه‌ای ($DC$ با ضریب $1.25$) یا بستن هر دو تکیه‌گاه پل به صورت مفصلی که تنش حرارتی مخرب ایجاد می‌کند.',
  ],
  commonMistakesEn: [
    'Multiplying the $9.3\\;\\text{kN/m}$ lane load (or dead load) by dynamic allowance $IM = 33\\%$ — IM applies strictly to truck/tandem axles.',
    'Changing girder spacing $S$ inside `bridge_girder` and expecting $M_u$ to change automatically without updating manual $DF$ and $w_{DC}$.',
    'Omitting the 2-axle Design Tandem ($110+110\\;\\text{kN}$ at $1.2\\;\\text{m}$) on short spans ($L < 11.7\\;\\text{m}$) where it exceeds the 3-axle truck.',
    'Reporting the sum of non-colocated peaks ($M_{DC}(15) + M_{\\text{lane}}(15) + M_{\\text{truck}}(14.27)$) as an exact combined peak rather than a conservative upper bound.',
    'Lumping wearing surface $DW$ ($1.50$ factor) into structural $DC$ ($1.25$ factor), or fixing both bridge bearings longitudinally and inducing destructive thermal thrust.',
  ],
  practicalNotesFa: [
    'برای آزمایش حساسیت تک‌تک ورودی‌های $L, S, w_{DC}, w_{\\text{lane}}, P_{\\text{heavy}}, IM, DF$ از حالت شاه‌تیر پل (`bridge_girder`) در **آزمایشگاه سازه‌های خاص (`special_structures_lab`)** استفاده کن و به یاد داشته باش که $S$ در آن حالت فقط هشدار عرض دال ($S > 4.2\\;\\text{m}$) را کنترل می‌کند.',
    'برای مقایسهٔ رفتار تیر سادهٔ تک‌دهانه با **تیر پیوستهٔ دودهانه** (تشکیل لنگر منفی روی پایهٔ میانی و کاهش لنگر مثبت وسط دهانه)، مدل دهانهٔ پیوسته را در **تحلیلگر قاب دوبعدی (`frame_2d`)** بساز و مقایسه کن.',
    'توجه: روابط و ضرایب این درس صرفاً برای آموزش تحلیل مقدماتی است. طراحی اجرایی پل مستلزم رجوع مستقیم به ویرایش معتبر AASHTO LRFD و آیین‌نامهٔ بارگذاری پل‌های ایران (نشریه ۱۳۹) همراه با کنترل کامل تمام حالات حدی (Strength, Service, Fatigue, Extreme Event) است.',
  ],
  practicalNotesEn: [
    'Use `bridge_girder` inside **Special Structures Lab (`special_structures_lab`)** to test sensitivity to $L, S, w_{DC}, w_{\\text{lane}}, P_{\\text{heavy}}, IM, DF$, keeping in mind that $S$ is an advisory overhang check ($S > 4.2\\;\\text{m}$) and does not auto-recalculate $DF$ or $w_{DC}$.',
    'To compare a simple span against a **2-span continuous girder** (negative pier moment and positive-moment relief), model the continuous bridge inside the **2D Frame FEM Analyzer (`frame_2d`)**.',
    'Educational boundary: formulas here support preliminary conceptual understanding only. Certified bridge engineering requires full checks against the applicable edition of AASHTO LRFD / Iranian Bridge Loading Code (Pub. 139) across Strength, Service, Fatigue, and Extreme Event limit states.',
  ],
  exercises: [
    {
      id: 'f11_ex_br2_behavior',
      questionFa:
        'تمرین ۱ (فهم رفتار و حساسیت مدل): در مثال ۳۰ متری درس، اگر ضریب ضربهٔ دینامیکی $IM$ را از $0\\%$ به $33\\%$ افزایش دهیم، چرا لنگر زندهٔ شاه‌تیر ($M_{LL+IM,g}$) کمتر از $33\\%$ (حدود $21.9\\%$) زیاد می‌شود؟ همچنین اگر در حالت `bridge_girder` فقط عدد $S$ را از $2.6$ به $3.4\\;\\text{m}$ تغییر دهیم، چرا $M_u$ تغییر نمی‌کند و مهندس باید چه کاری انجام دهد؟',
      questionEn:
        'Exercise 1 (Behavioral & Model Sensitivity): In the 30 m bridge example, why does raising dynamic allowance $IM$ from $0\\%$ to $33\\%$ increase total girder live moment $M_{LL+IM,g}$ by only $\\approx 21.9\\%$ rather than $33\\%$? Also, why does changing only $S$ from $2.6$ to $3.4\\;\\text{m}$ in `bridge_girder` leave $M_u$ unchanged, and what must the engineer do?',
      solutionFa:
        '۱) زیرا ضریب $(1+IM)$ فقط در لنگر کامیون ($2056.24\\;\\text{kN}\\cdot\\text{m}$) ضرب می‌شود و روی بار خطی ($1046.25\\;\\text{kN}\\cdot\\text{m}$) اعمال نمی‌شود. نسبت افزایش کل برابر $(0.33 \\times 2056.24)/(2056.24 + 1046.25) = 21.87\\%$ است. ۲) در حالت `bridge_girder`، ورودی $S$ صرفاً برای نمایش شماتیک و کنترل هشدار $S > 4.2\\;\\text{m}$ است و $DF$ و $w_{DC}$ مستقل وارد می‌شوند؛ بنابراین هنگام بزرگ کردن فاصلهٔ شاه‌تیرها، مهندس باید افزایش عرض بارگیر بار مرده ($w_{DC}$) و افزایش ضریب توزیع عرضی ($DF$) را نیز حساب و وارد کند.',
      solutionEn:
        '1) Because $(1+IM)$ multiplies ONLY the truck moment ($2056.24\\;\\text{kN}\\cdot\\text{m}$) and NEVER the uniform lane load ($1046.25\\;\\text{kN}\\cdot\\text{m}$). The fractional jump is $(0.33 \\times 2056.24)/(2056.24 + 1046.25) = 21.87\\%$. 2) In `bridge_girder`, $S$ is an advisory geometry check only; when widening girder spacing, the engineer must physically recompute and update both tributary slab dead load $w_{DC}$ and distribution factor $DF$.',
      solutionLatex: '\\frac{\\Delta M_{LL+IM}}{M_{LL,0}} = \\frac{0.33\\,(2056.24)}{2056.24 + 1046.25} = 21.87\\% < 33\\%',
    },
    {
      id: 'f11_ex_br2_numerical',
      questionFa:
        'تمرین ۲ (محاسبهٔ عددی دهانهٔ کوتاه با تفکیک $DC/DW$ و تاندم): یک پل سادهٔ کوتاه با دهانهٔ $L = 10.0\\;\\text{m}$ دارای $w_{DC} = 16.0\\;\\text{kN/m}$، بار روکش آسفالت $w_{DW} = 3.0\\;\\text{kN/m}$، بار خطی $w_{\\text{lane}} = 9.3\\;\\text{kN/m}$، ضربهٔ $IM = 33\\%$ و ضریب توزیع $DF = 0.68$ است. (الف) نشان بده تاندم ۲محوره ($110+110\\;\\text{kN}$ با فاصلهٔ $1.2\\;\\text{m}$) بر کامیون ۳محوره حاکم است. (ب) کران بالای لنگر Strength I را با تفکیک $1.25\\,DC$ و $1.50\\,DW$ و حد خیز $L/800$ حساب کن.',
      questionEn:
        'Exercise 2 (Short-Span Numerical Calculation with Tandem & $DW$): A short simple-span bridge ($L = 10.0\\;\\text{m}$) carries $w_{DC} = 16.0\\;\\text{kN/m}$, asphalt overlay $w_{DW} = 3.0\\;\\text{kN/m}$, $w_{\\text{lane}} = 9.3\\;\\text{kN/m}$, $IM = 33\\%$, and $DF = 0.68$. (a) Prove that the 2-axle Tandem ($110+110\\;\\text{kN}$ @ $1.2\\;\\text{m}$) governs over the 3-axle Truck. (b) Compute the envelope Strength I moment with separate $1.25\\,DC$ and $1.50\\,DW$ factors plus the $L/800$ deflection limit.',
      solutionFa:
        '۱) تاندم: $M_{\\text{tandem}} = 220(10 - 0.6)^2 / (4\\times 10) = 485.98\\;\\text{kN}\\cdot\\text{m}$. کامیون ۲محور سنگین روی دهانه: $M_{\\text{truck}} = 290(10 - 2.15)^2 / 40 = 446.76\\;\\text{kN}\\cdot\\text{m}$ (و تک‌محور $362.5\\;\\text{kN}\\cdot\\text{m}$). پس **تاندم حاکم است** ($+8.8\\%$). ۲) بارهای گسترده در وسط دهانه: $M_{DC} = 16(100)/8 = 200.0$, $M_{DW} = 3(100)/8 = 37.5$, $M_{\\text{lane}} = 9.3(100)/8 = 116.25\\;\\text{kN}\\cdot\\text{m}$. ۳) زنده + ضربه: $M_{LL+IM,g} = 0.68[485.98(1.33) + 116.25] = 518.57\\;\\text{kN}\\cdot\\text{m}$. ۴) ترکیب Strength I: $M_u = 1.25(200) + 1.50(37.5) + 1.75(518.57) = 250.0 + 56.25 + 907.50 = 1213.8\\;\\text{kN}\\cdot\\text{m}$. ۵) حد خیز خودرویی: $L/800 = 10{,}000/800 = 12.5\\;\\text{mm}$.',
      solutionEn:
        '1) Tandem: $M_{\\text{tandem}} = 220(9.4)^2/40 = 485.98\\;\\text{kN}\\cdot\\text{m}$. Truck (2 heavy axles on span): $M_{\\text{truck}} = 290(7.85)^2/40 = 446.76\\;\\text{kN}\\cdot\\text{m}$ (single axle $362.5\\;\\text{kN}\\cdot\\text{m}$). Thus **Tandem governs** ($+8.8\\%$). 2) Midspan uniform moments: $M_{DC} = 200.0$, $M_{DW} = 37.5$, $M_{\\text{lane}} = 116.25\\;\\text{kN}\\cdot\\text{m}$. 3) Girder live + IM: $M_{LL+IM,g} = 0.68[485.98(1.33) + 116.25] = 518.57\\;\\text{kN}\\cdot\\text{m}$. 4) Strength I: $M_u = 1.25(200) + 1.50(37.5) + 1.75(518.57) = 1213.8\\;\\text{kN}\\cdot\\text{m}$. 5) Vehicular deflection limit: $L/800 = 10{,}000/800 = 12.5\\;\\text{mm}$.',
      solutionLatex: 'M_{\\text{tandem}} = 485.98 > M_{\\text{truck}} = 446.76\\;\\text{kN}\\cdot\\text{m},\\quad M_u = 1213.8\\;\\text{kN}\\cdot\\text{m},\\quad \\Delta_{\\lim} = 12.5\\;\\text{mm}',
    },
    {
      id: 'f11_ex_br2_critique',
      questionFa:
        'تمرین ۳ (انتخاب و نقد مدل): مهندسی برای یک پل دودهانهٔ پیوسته (هر دهانه ۳۰ متر) از مدل تیر سادهٔ `bridge_girder` استفاده کرده و پس از کنترل تنش خمشی وسط دهانه ($\\sigma < F_y$) پل را «ایمن» اعلام کرده است. سه ایراد مهندسی جدی در این مدل‌سازی و نتیجه‌گیری را مشخص کن و بگو کدام ابزار دانشگاه برای اصلاح گام نخست مناسب است.',
      questionEn:
        'Exercise 3 (Model Selection & Critique): An engineer models a 2-span continuous bridge (two 30 m spans) with the simple-span `bridge_girder` calculator and declares the bridge "safe" after checking midspan bending stress ($\\sigma < F_y$). Identify three critical engineering flaws and name the university tool suited to compare simple vs. continuous behavior.',
      solutionFa:
        '۱) **نادیده گرفتن پیوستگی روی پایهٔ میانی:** تیر پیوسته روی پایهٔ میانی لنگر منفی بزرگ ایجاد می‌کند که بال بالایی (و دال بتنی) را به کشش و بال پایینی را به فشار و کمانش می‌اندازد؛ علاوه بر این در تیر پیوسته، فاصلهٔ محور عقب بزرگ‌تر از $4.3\\;\\text{m}$ یا قرارگیری دو کامیون در دو دهانهٔ مجاور می‌تواند بحرانی شود — برای مقایسهٔ اولیه باید از تحلیلگر قاب دوبعدی (`frame_2d`) استفاده کرد. ۲) **کافی نبودن مقایسهٔ تنش با $F_y$ برای اعلام ایمنی:** طراحی ایمن مستلزم ضرایب کاهش مقاومت ($\\phi M_n \\ge M_u$)، کمانش جانبی–پیچشی (LTB)، برش جان، برش‌گیرهای مرکب، خستگی چرخه‌ای، خیز بهره‌برداری و تکیه‌گاه/درز انبساط حرارتی است. ۳) **شفافیت فرض‌های ابزار:** `bridge_girder` نه $DW$ جداگانه دارد و نه تاندم را چک می‌کند و جمع بیشینه‌های جداگانهٔ آن یک کران بالا (نه الزاماً هم‌مکان) است.',
      solutionEn:
        '1) **Missing interior-pier continuity:** Continuous spans generate large negative pier moments causing top-slab tension and bottom-flange compression/buckling, and rear axle spacings up to $9.0\\;\\text{m}$ or dual trucks can govern—compare directly in **2D Frame FEM (`frame_2d`)**. 2) **Stress $< F_y$ does not certify safety:** Code safety requires factored resistance ($\\phi M_n \\ge M_u$), lateral-torsional buckling, web shear, composite shear studs, fatigue, serviceability, and bearings/thermal joints. 3) **Unchecked tool scope:** `bridge_girder` omits separate $DW$, omits Tandem, and sums non-colocated peaks as an upper bound.',
    },
  ],
  summaryFa:
    'طراحی مقدماتی شاه‌تیر پل یک زنجیرهٔ شفاف است: آرایش عرضی ($S$) ← تفکیک $DC/DW$ ← انتخاب وسیلهٔ حاکم HL-93 (تاندم برای $L<11.7\\;\\text{m}$ و کامیون برای $L>11.7\\;\\text{m}$) ← ضربهٔ $IM$ فقط روی محورها ← بار خطی $9.3\\;\\text{kN/m}$ ← توزیع عرضی $DF$ ← ترکیب Strength I با آگاهی از تفاوت کران بالای پوش و هم‌مکانی دقیق. برای دهانه‌های پیوسته، مدل را با `frame_2d` مقایسه کن.',
  summaryEn:
    'Preliminary girder bridge design follows a transparent chain: layout ($S$) → separated $DC/DW$ → governing HL-93 vehicle (Tandem for $L<11.7\\;\\text{m}$, Truck for $L>11.7\\;\\text{m}$) → $IM$ on axles only → $9.3\\;\\text{kN/m}$ lane load → transverse $DF$ → Strength I with clear distinction between envelope upper bound and exact co-location. Compare continuous spans in `frame_2d`.',
  references: [
    'AASHTO LRFD Bridge Design Specifications — HL-93 Live Load Model, Load Combinations & Girder Distribution Concepts (Educational overview; verify exact clauses in project edition).',
    'نشریه ۱۳۹ سازمان برنامه و بودجه (آیین‌نامه بارگذاری پل‌ها) — مفاهیم بار زنده، ضربه و ترکیب بارها (برای طراحی اجرایی به ویرایش مصوب مراجعه شود).',
    'Barker, R. M., & Puckett, J. A. — Design of Highway Bridges: An LRFD Approach (Conceptual reference).',
  ],
  recommendedCalcId: 'special_structures_lab',
  recommendedSpecialMode: 'bridge_girder',
  academicExt: {
    lastReviewedDate: '2026-12-20',
    standardDisclaimerFa:
      'این درس و آزمایشگاه آن برای آموزش تحلیل مقدماتی شاه‌تیر پل ساده طراحی شده‌اند. طراحی اجرایی پل مستلزم رجوع به ویرایش معتبر AASHTO LRFD یا نشریهٔ ۱۳۹ و کنترل کامل مقاومت برشی، خستگی، کمانش، برش‌گیرها، تکیه‌گاه‌ها، زلزله و بهره‌برداری است.',
    standardDisclaimerEn:
      'This lesson and interactive lab support preliminary simple-span girder education only. Certified bridge design requires compliance with the governing edition of AASHTO LRFD / Iranian Pub. 139 across shear, fatigue, stability, composite connectors, bearings, seismic, and serviceability limit states.',
    interactiveSandboxType: 'special_bridge_design_lab',
    reviewStatus: 'published',
    version: '2.0.0',
    beforeYouStartPrereqs: [
      {
        id: 'f11_br2_pre_moving',
        conceptFa: 'تفاوت لنگر در مقطع ثابت و بیشینه لنگر زیر بار متحرک',
        conceptEn: 'Fixed-Section Moment vs. Moving Peak Moment',
        quickCheckFa: 'روی یک تیر ساده، آیا بیشینهٔ لنگر بار مرده و بیشینهٔ لنگر کامیون ۳محوره دقیقاً در یک نقطه رخ می‌دهند؟',
        quickCheckEn: 'On a simple span, do the dead-load peak and 3-axle truck peak occur at the exact same section?',
        remedialTitleFa: 'یادآوری سریع هم‌مکانی مقاطع بیشینه',
        remedialTitleEn: 'Quick Refresher on Peak Co-Location',
        remedialBodyFa:
          'خیر! بار مردهٔ یکنواخت در وسط دهانه ($L/2$) بیشینه می‌شود، اما کامیون ۳محوره به علت نامتقارن بودن محور جلوی سبک ($35\\;\\text{kN}$) کمی کنارتر از وسط ($s = 14.27\\;\\text{m}$ در دهانهٔ ۳۰ متری) به اوج می‌رسد.',
        remedialBodyEn:
          'No! Uniform dead load peaks at midspan ($L/2$), whereas the asymmetric 3-axle truck (lighter $35\\;\\text{kN}$ front axle) peaks slightly off-center ($s = 14.27\\;\\text{m}$ on a 30 m span).',
      },
      {
        id: 'f11_br2_pre_lrfd',
        conceptFa: 'ضرایب بار متفاوت در طراحی حالات حدی (LRFD)',
        conceptEn: 'Uncertainty-Based LRFD Load Factors',
        quickCheckFa: 'چرا در ترکیب Strength I ضریب بار روکش آسفالت ($DW$) برابر $1.50$ است اما بار مردهٔ سازه‌ای ($DC$) ضریب $1.25$ می‌گیرد؟',
        quickCheckEn: 'Why does wearing-surface dead load ($DW$) carry a $1.50$ factor while structural dead load ($DC$) carries $1.25$?',
        remedialTitleFa: 'ارتباط ضریب بار با عدم قطعیت در طول عمر پل',
        remedialTitleEn: 'Load Factors Reflect Lifetime Uncertainty',
        remedialBodyFa:
          'ضخامت دال و شاه‌تیر در کارخانه یا کارگاه با تلرانس دقیق کنترل می‌شود، اما روکش آسفالت در طول عمر پل ممکن است چندین بار بدون تراشیدن کامل لایهٔ قبلی تجدید شود؛ لذا عدم قطعیت آن بالاتر است.',
        remedialBodyEn:
          'Girder and deck dimensions are closely controlled during construction, whereas future asphalt overlays can accumulate unevenly over a bridge’s service life.',
        remedialLatex: 'M_u = 1.25\\,M_{DC} + 1.50\\,M_{DW} + 1.75\\,M_{LL+IM,g}',
      },
    ],
    formulaDetails: [
      {
        formulaIndex: 0,
        derivationFa:
          'کل لنگر زندهٔ یک خط ترافیک (بزرگ‌ترِ کامیون یا تاندم با ضربهٔ $IM$ به‌علاوهٔ بار خطی بدون ضربه) را در ضریب توزیع عرضی $DF$ ضرب می‌کنیم تا سهم واقعی یک شاه‌تیر منفرد به دست آید.',
        derivationEn:
          'One full traffic lane’s live moment (governing Truck or Tandem amplified by $1+IM$, plus unimpacted lane load) is multiplied by $DF$ to isolate one girder’s share.',
        assumptionsFa: [
          'در حالت `bridge_girder` فقط کامیون ۳محوره با فاصلهٔ ثابت $4.3 + 4.3\\;\\text{m}$ بررسی می‌شود.',
          'برای دهانه‌های کوتاه‌تر از $11.73\\;\\text{m}$، تاندم ۲محوره ($110+110\\;\\text{kN}$ @ $1.2\\;\\text{m}$) باید جداگانه چک شود.',
          'جمع $M_{\\text{truck,max}}(1+IM) + M_{\\text{lane,max}}$ کران بالای محافظه‌کارانه است (مقاطع بیشینه کمی متفاوت‌اند).',
        ],
        assumptionsEn: [
          'Tool `bridge_girder` checks the 3-axle truck at fixed $4.3 + 4.3\\;\\text{m}$ spacing only.',
          'For simple spans shorter than $11.73\\;\\text{m}$, check the 2-axle tandem ($110+110\\;\\text{kN}$ @ $1.2\\;\\text{m}$) separately.',
          'Summing $M_{\\text{truck,max}}(1+IM) + M_{\\text{lane,max}}$ gives a conservative envelope upper bound across slightly offset sections.',
        ],
        limitationsFa: [
          'در پل‌های بسیار اریب (Skew شدید)، منحنی در پلان یا تیرهای پیوستهٔ چنددهانه، باید از تحلیل شبکه‌ای، اجزای محدود یا `frame_2d` استفاده کرد.',
        ],
        limitationsEn: [
          'Severely skewed, horizontally curved, or continuous multi-span bridges require grillage, 3D FEM, or `frame_2d` modeling.',
        ],
        standardBasis: 'AASHTO LRFD HL-93 Concept & Pub. 139 (Educational SI)',
      },
      {
        formulaIndex: 1,
        derivationFa:
          'ترکیب خطی بارهای ضریب‌دار در حالت حدی مقاومت عادی ترافیک (Strength I)؛ برای ارزیابی دقیق هم‌مکان، هر سه جمله باید در یک مقطع مشترک $s$ محاسبه شوند.',
        derivationEn:
          'Factored Strength I combination for normal vehicular traffic; for exact co-location, all three terms must be evaluated at a common section $s$.',
        assumptionsFa: [
          'مختص حالت حدی مقاومت عادی ترافیک (بدون باد، زلزله یا خودروهای مجوزدار فوق‌سنگین).',
          'کنترل ایمنی واقعی نیازمند $\\phi M_n \\ge M_u$ همراه با کنترل برش، کمانش جانبی، برش‌گیرها و خستگی است.',
        ],
        assumptionsEn: [
          'Applies to Strength I vehicular traffic only (excludes wind, seismic, and permit loads).',
          'Certified safety requires $\\phi M_n \\ge M_u$ plus shear, LTB, composite studs, and fatigue verification.',
        ],
        limitationsFa: [
          'برای کنترل خیز ($L/800$) و ترک‌خوردگی بتن نباید از ضرایب Strength I استفاده کرد.',
        ],
        limitationsEn: [
          'Do not apply Strength I load factors to Serviceability deflection ($L/800$) or Fatigue checks.',
        ],
        standardBasis: 'LRFD Strength I Limit State (Educational SI)',
      },
    ],
    interactiveWalkthroughs: [
      {
        id: 'f11_wt_br2_audit',
        level: 'intermediate',
        titleFa: 'بازبینی هدایت‌شده: خطای $IM$ روی بار خطی، تاندم دهانهٔ کوتاه و کران بالای هم‌مکانی',
        titleEn: 'Guided Audit: Impact Scope, Short-Span Tandem & Peak Co-Location',
        contextFa:
          'مثال ۳۰ متری شاه‌تیر پل ($M_{\\text{truck}}=2056.24$, $M_{\\text{lane}}=1046.25$, $M_{DC}=2475.0\\;\\text{kN}\\cdot\\text{m}$، $DF=0.72$, $IM=33\\%$) را در نظر بگیر.',
        contextEn:
          'Consider the 30 m girder audit ($M_{\\text{truck}}=2056.24$, $M_{\\text{lane}}=1046.25$, $M_{DC}=2475.0\\;\\text{kN}\\cdot\\text{m}$, $DF=0.72$, $IM=33\\%$).',
        steps: [
          {
            id: 'f11_wt_br2_s1',
            promptFa: 'گام ۱: لنگر زنده + ضربه روی هر شاه‌تیر ($M_{LL+IM,g}$) با اعمال $IM=33\\%$ فقط روی کامیون، چند $\\text{kN}\\cdot\\text{m}$ است؟',
            promptEn: 'Step 1: What is the per-girder live + impact moment $M_{LL+IM,g}$ (in $\\text{kN}\\cdot\\text{m}$) when $IM=33\\%$ multiplies ONLY the truck?',
            inputType: 'number',
            unit: 'kN·m',
            expectedNumber: 2722.3,
            tolerance: 1.5,
            hintFa: 'فرمول $0.72 \\times [2056.24 \\times 1.33 + 1046.25]$ را حساب کن (بار خطی در $1.33$ ضرب نمی‌شود).',
            hintEn: 'Compute $0.72 \\times [2056.24 \\times 1.33 + 1046.25]$ (do NOT multiply lane moment by $1.33$).',
            simplerExampleFa: 'اول $2056.24 \\times 1.33 = 2734.80$ را به دست آور، سپس با $1046.25$ جمع کن و در $0.72$ ضرب کن.',
            simplerExampleEn: 'First compute $2056.24 \\times 1.33 = 2734.80$, add $1046.25$, then multiply by $0.72$.',
            deeperNoteFa: 'دقت کن که نگهداری کامل رقم‌ها تا پایان باعث تطابق دقیق با خروجی `bridge_girder` ($2722.4\\;\\text{kN}\\cdot\\text{m}$) می‌شود.',
            deeperNoteEn: 'Keeping full intermediate precision matches `bridge_girder` ($2722.4\\;\\text{kN}\\cdot\\text{m}$) cleanly.',
            remedialNoteFa: 'در تب اول آزمایشگاه بالا سناریوی «L = 30 m (مثال درس)» را بزن و کارت «زنده + ضربه» را ببین.',
            remedialNoteEn: 'Click the L = 30 m preset in the lab above and inspect the Girder Live + IM readout.',
            misconceptions: [
              {
                matchValue: 2971,
                feedbackFa: 'عدد ~۲۹۷۱ زمانی به دست می‌آید که بار خطی $1046.25$ را هم اشتباهاً در $1.33$ ضرب کرده باشی! ضربهٔ $IM$ فقط روی محورهای کامیون اعمال می‌شود.',
                feedbackEn: '~2971 occurs when you mistakenly multiply the lane moment $1046.25$ by $1.33$ too! Dynamic allowance $IM$ applies ONLY to truck/tandem axles.',
              },
              {
                matchValue: 3781,
                feedbackFa: 'عدد ~۳۷۸۱ لنگر کل یک خط ترافیک است و هنوز در ضریب توزیع عرضی $DF = 0.72$ ضرب نشده است!',
                feedbackEn: '~3781 is the full single-lane moment before multiplying by the girder distribution factor $DF = 0.72$!',
              },
            ],
            solutionFa: '$M_{LL+IM,g} = 0.72[2056.24(1.33) + 1046.25] = 2722.35\\;\\text{kN}\\cdot\\text{m}$.',
            solutionEn: '$M_{LL+IM,g} = 0.72[2056.24(1.33) + 1046.25] = 2722.35\\;\\text{kN}\\cdot\\text{m}$.',
            solutionLatex: 'M_{LL+IM,g} = 0.72[2056.24(1.33) + 1046.25] = 2722.4\\;\\text{kN}\\cdot\\text{m}',
          },
          {
            id: 'f11_wt_br2_s2',
            promptFa: 'گام ۲: اگر در ابزار ۲۸ (`bridge_girder`) فقط ورودی $S$ را از $2.6$ به $3.6\\;\\text{m}$ تغییر دهیم و $DF$ و $w_{DC}$ را ثابت بگذاریم، لنگر $M_u$ چه تغییری می‌کند؟',
            promptEn: 'Step 2: Inside Tool #28 (`bridge_girder`), if you change ONLY girder spacing $S$ from $2.6$ to $3.6\\;\\text{m}$ while keeping $DF$ and $w_{DC}$ unchanged, what happens to $M_u$?',
            inputType: 'choice',
            optionsFa: [
              'تغییری نمی‌کند (ثابت می‌ماند) چون در `bridge_girder` ورودی $DF$ و $w_{DC}$ دستی هستند و $S$ فقط هشدار عرض دال را بررسی می‌کند',
              'به‌طور خودکار حدود ۳۸٪ افزایش می‌یابد',
              'کاهش می‌یابد چون شاه‌تیرها از هم دورتر شده‌اند',
            ],
            optionsEn: [
              'It stays unchanged, because `bridge_girder` takes manual $DF$ and $w_{DC}$ while $S$ checks the $S > 4.2\\;\\text{m}$ warning only',
              'It automatically jumps by ~38%',
              'It decreases because girders are farther apart',
            ],
            correctIndex: 0,
            hintFa: 'در تب دوم آزمایشگاه بالا روی دکمهٔ «S · فاصله محور تا محور شاه‌تیرها» کلیک کن و جدول تغییر ۵ خروجی را ببین.',
            hintEn: 'Open Tab 2 of the lab above, click S (Girder spacing), and inspect the +20% solver perturbation table.',
            simplerExampleFa: 'هیچ محاسبه‌گری را جعبهٔ سیاه فرض نکن: همیشه ببین هر ورودی دقیقاً به کدام معادله وصل است.',
            simplerExampleEn: 'Never treat a calculator as a black box—always verify which inputs enter which equations.',
            deeperNoteFa: 'در واقعیت فیزیکی افزایش $S$ هم $w_{DC}$ و هم $DF$ را بالا می‌برد؛ پس مهندس باید هر سه را هماهنگ تغییر دهد.',
            deeperNoteEn: 'Physically widening $S$ increases both $w_{DC}$ and $DF$, so the engineer must update all three consistently.',
            remedialNoteFa: 'در تب «نقشهٔ ورودی ← خروجی» بالا روی $S$ کلیک کن تا ببینی هر ۵ خروجی `0.0%` تغییر می‌کنند.',
            remedialNoteEn: 'Click S in the Input→Output Map tab above to see all 5 outputs read 0.0% change.',
            misconceptions: [
              {
                matchOptionIndex: 1,
                feedbackFa: 'در واقعیت فیزیکی درست است که افزایش $S$ سهم هر شاه‌تیر را بالا می‌برد، اما در کد ابزار `bridge_girder` ضریب $DF$ و بار $w_{DC}$ به‌صورت دستی وارد می‌شوند و $S$ آن‌ها را خودکار تغییر نمی‌دهد!',
                feedbackEn: 'Physically larger $S$ raises girder share, yet inside `bridge_girder` both $DF$ and $w_{DC}$ are manual inputs—changing $S$ alone leaves $M_u$ unchanged!',
              },
              {
                matchOptionIndex: 2,
                feedbackFa: 'دورتر شدن شاه‌تیرها تعداد شاه‌تیرها را کم می‌کند، پس در واقعیت سهم هر شاه‌تیر بیشتر (نه کمتر) می‌شود؛ و در ابزار `bridge_girder` تا وقتی $DF$ و $w_{DC}$ را عوض نکنی، $M_u$ ثابت می‌ماند.',
                feedbackEn: 'Wider spacing means fewer girders sharing the deck (higher demand per girder physically), and in `bridge_girder` $M_u$ stays constant until $DF$ or $w_{DC}$ is updated.',
              },
            ],
            solutionFa:
              'در حالت `bridge_girder` ورودی $S$ تنها هشدار $S > 4.2\\;\\text{m}$ را کنترل می‌کند؛ بنابراین بدون تغییر دستی $DF$ و $w_{DC}$، خروجی $M_u$ ثابت می‌ماند.',
            solutionEn:
              'In `bridge_girder`, $S$ triggers the $S > 4.2\\;\\text{m}$ advisory warning only; $M_u$ remains unchanged unless $DF$ and $w_{DC}$ are also updated.',
          },
        ],
      },
    ],
    tieredExercises: [
      {
        id: 'f11_quiz_br2_tandem',
        category: 'quiz',
        categoryFa: 'آزمونک مفهومی · کامیون در برابر تاندم',
        categoryEn: 'Concept Quiz · Truck vs. Tandem',
        questionFa:
          'در کدام یک از دهانه‌های سادهٔ زیر، بار تاندم ۲محوره ($110+110\\;\\text{kN}$ با فاصلهٔ $1.2\\;\\text{m}$) لنگر خمشی بیشتری از کامیون ۳محورهٔ HL-93 تولید می‌کند؟',
        questionEn:
          'On which simple span does the 2-axle Design Tandem ($110+110\\;\\text{kN}$ @ $1.2\\;\\text{m}$) govern over the 3-axle HL-93 Design Truck?',
        optionsFa: [
          'دهانهٔ L = 10 m (کوتاه‌تر از مرز دقیق ≈ 11.73 m)',
          'دهانهٔ L = 12 m (که هر سه محور کامیون روی دهانه جا می‌گیرند)',
          'دهانهٔ L = 30 m',
          'تاندم هیچ‌گاه حاکم نمی‌شود چون وزن کلش (220 kN) کمتر از کامیون (325 kN) است',
        ],
        optionsEn: [
          'L = 10 m (shorter than the exact ≈ 11.73 m crossover)',
          'L = 12 m (where all 3 truck axles already fit on the span)',
          'L = 30 m',
          'Never — tandem total weight (220 kN) is less than truck weight (325 kN)',
        ],
        correctIndex: 0,
        solutionFa:
          'با اینکه وزن کل تاندم ($220\\;\\text{kN}$) کمتر از کامیون ($325\\;\\text{kN}$) است، فاصلهٔ نزدیک محورهای آن ($1.2\\;\\text{m}$) در دهانه‌های کوتاه‌تر از $11.73\\;\\text{m}$ لنگر بیشتری می‌سازد (در $L=10\\;\\text{m}$: $486.0$ در برابر $446.8\\;\\text{kN}\\cdot\\text{m}$). از $L=11.73\\;\\text{m}$ به بالا (از جمله $L=12\\;\\text{m}$ با $602.3 > 595.7\\;\\text{kN}\\cdot\\text{m}$) کامیون ۳محوره حاکم است.',
        solutionEn:
          'Despite lighter total weight ($220$ vs. $325\\;\\text{kN}$), the tight $1.2\\;\\text{m}$ tandem spacing concentrates load on spans shorter than $11.73\\;\\text{m}$ ($486.0$ vs. $446.8\\;\\text{kN}\\cdot\\text{m}$ at $L=10\\;\\text{m}$). Above $11.73\\;\\text{m}$ (including $L=12\\;\\text{m}$ where all 3 truck axles fit: $602.3 > 595.7\\;\\text{kN}\\cdot\\text{m}$), the 3-axle truck governs.',
      },
      {
        id: 'f11_quiz_br2_colocation',
        category: 'quiz',
        categoryFa: 'آزمونک مفهومی · هم‌مکانی و کران بالا',
        categoryEn: 'Concept Quiz · Peak Co-Location & Upper Bound',
        questionFa:
          'در مثال ۳۰ متری درس، چرا جمع کردن $1.25\\,M_{DC}(15.0)$ با $1.75\\,DF[M_{\\text{truck}}(14.27)(1.33) + M_{\\text{lane}}(15.0)]$ عدد $7857.9\\;\\text{kN}\\cdot\\text{m}$ می‌دهد در حالی‌که بیشینهٔ دقیق ترکیب در $s^* = 14.65\\;\\text{m}$ برابر $7852.9\\;\\text{kN}\\cdot\\text{m}$ است؟',
        questionEn:
          'In the 30 m girder example, why does summing $1.25\\,M_{DC}(15.0)$ and $1.75\\,DF[M_{\\text{truck}}(14.27)(1.33) + M_{\\text{lane}}(15.0)]$ give $7857.9\\;\\text{kN}\\cdot\\text{m}$ whereas the exact combined peak at $s^* = 14.65\\;\\text{m}$ is $7852.9\\;\\text{kN}\\cdot\\text{m}$?',
        optionsFa: [
          'زیرا بیشینه‌های دو مقطع متفاوت ($15.00\\;\\text{m}$ و $14.27\\;\\text{m}$) با هم جمع شده‌اند و جمع بیشینه‌های جداگانه همواره کران بالای محافظه‌کارانه است',
          'زیرا در محاسبهٔ دقیق، ضریب بار مرده از $1.25$ به $1.00$ تغییر کرده است',
          'زیرا در $s^* = 14.65\\;\\text{m}$ بار خطی صفر می‌شود',
          'زیرا تاندم جایگزین کامیون شده است',
        ],
        optionsEn: [
          'Because separate peaks at different sections ($15.00\\;\\text{m}$ and $14.27\\;\\text{m}$) were summed, which always produces a conservative upper bound',
          'Because the dead-load factor dropped from $1.25$ to $1.00$ in the exact calculation',
          'Because lane-load moment vanishes at $s^* = 14.65\\;\\text{m}$',
          'Because the tandem replaced the truck',
        ],
        correctIndex: 0,
        solutionFa:
          'همواره داریم $\\max_s[A(s)+B(s)] \\le \\max_s A(s) + \\max_s B(s)$. چون $M_{DC}$ و $M_{\\text{lane}}$ در $15.0\\;\\text{m}$ و $M_{\\text{truck}}$ در $14.27\\;\\text{m}$ بیشینه می‌شوند، جمع بیشینه‌های جداگانه ($7857.9$) یک کران بالای ایمن است و نه بیشینهٔ دقیق هم‌مکان ($7852.9$).',
        solutionEn:
          'Mathematically $\\max_s[A(s)+B(s)] \\le \\max_s A(s) + \\max_s B(s)$. Since $M_{DC}$ and $M_{\\text{lane}}$ peak at $15.0\\;\\text{m}$ while $M_{\\text{truck}}$ peaks at $14.27\\;\\text{m}$, summing their separate peaks ($7857.9$) yields a safe upper bound above the exact co-located peak ($7852.9$).',
      },
    ],
    crossFacultyLinks: [
      {
        facultyId: 'fac11',
        lessonId: 'f11_bridges',
        labelFa: 'مبانی پل‌سازی و آزمایش بار متحرک (CE-991)',
        labelEn: 'Bridge Systems & Moving Load Lab (CE-991)',
        relationFa: 'پیش‌نیاز مستقیم برای درک واکنش تکیه‌گاه، نمودار لنگر متحرک و قضیهٔ باره',
        relationEn: 'Direct prerequisite covering support reactions, moving moment diagrams, and Barré’s theorem',
        direction: 'prerequisite',
      },
      {
        facultyId: 'fac02',
        lessonId: 'f2_influence_lines',
        labelFa: 'خطوط تأثیر و تیرهای پیوسته (دانشکده ۲)',
        labelEn: 'Influence Lines & Continuous Beams (Faculty 2)',
        relationFa: 'پایهٔ نظری برای تحلیل چندمحوره و مقایسهٔ تیر ساده با تیر پیوسته در `frame_2d`',
        relationEn: 'Theoretical basis for multi-axle influence lines and continuous multi-span bridges',
        direction: 'prerequisite',
      },
      {
        facultyId: 'fac05',
        lessonId: 'f5_prestressed',
        labelFa: 'بتن پیش‌تنیده در شاه‌تیرهای پل (دانشکده ۵)',
        labelEn: 'Prestressed Concrete Bridge Girders (Faculty 5)',
        relationFa: 'تبدیل لنگر طراحی $M_u$ به تعداد تاندون و کنترل تنش‌های بهره‌برداری',
        relationEn: 'Translating factored moment $M_u$ into prestress strand layout and service stress checks',
        direction: 'application',
      },
      {
        facultyId: 'fac06',
        lessonId: 'f6_plate_girder',
        labelFa: 'طراحی تیرورق‌های فولادی پل (دانشکده ۶)',
        labelEn: 'Steel Plate Girders for Bridges (Faculty 6)',
        relationFa: 'کنترل مقاومت خمشی $\\phi M_n$، کمانش جانبی–پیچشی و برش جان شاه‌تیر فولادی',
        relationEn: 'Checking factored flexural resistance $\\phi M_n$, LTB, and web shear for steel girders',
        direction: 'application',
      },
    ],
  },
};
