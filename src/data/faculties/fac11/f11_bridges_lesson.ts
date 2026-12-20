import type { StandardUniversityLesson } from '../../university_lessons_types';

export const F11_BRIDGES_LESSON: StandardUniversityLesson = {
  subtopicId: 'f11_bridges',
  facultyId: 'fac11',
  code: 'CE-991',
  titleFa: 'مبانی پل‌سازی: اجزای پل، مسیر انتقال نیرو، سیستم‌های سازه‌ای و بار متحرک',
  titleEn: 'Bridge Engineering Foundations: Anatomy, Load Path, Structural Systems & Moving Loads',
  prerequisitesFa: [
    'تعادل اجسام صلب، عکس‌العمل تکیه‌گاه و نمودار جسم آزاد (استاتیک · دانشکده ۱)',
    'نمودارهای نیروی برشی و لنگر خمشی تیر ساده (مقاومت مصالح · دانشکده ۱)',
    'آشنایی مقدماتی با خطوط تأثیر (تحلیل سازه · دانشکده ۲)',
  ],
  prerequisitesEn: [
    'Rigid-body equilibrium, support reactions & free-body diagrams (Statics · Faculty 1)',
    'Shear force and bending moment diagrams for simply supported beams (Faculty 1)',
    'Introductory exposure to influence lines (Structural Analysis · Faculty 2)',
  ],
  learningObjectivesFa: [
    'مسیر انتقال بار خودرو را از عرشه تا شاه‌تیر، تکیه‌گاه، پایه/کوله‌پل و پی روی نمودار ردیابی کنید و نقش سازه‌ای هر جزء را توضیح دهید.',
    'چهار سیستم اصلی پل (تیری، قوسی، ترکه‌ای/کابلی و معلق) را بر پایهٔ سازوکار رسیدن بار به زمین (خمش، فشار، کشش و مهار افقی) مقایسه و تحلیل کنید.',
    'برای یک تیر ساده تحت بار متمرکز متحرک، واکنش‌های تکیه‌گاهی ($R_A, R_B$)، لنگر مقطع ثابت وسط دهانه ($M_{\\text{mid}}$) و بیشینه لنگر در تیر ($M_{\\max}$) را محاسبه و تفاوت آن‌ها را تفسیر کنید.',
    'گذار از مدل آموزشی تک‌بار به کامیون سه‌محوره (قضیهٔ باره) را انجام دهید و توضیح دهید چرا این مدل با بارگذاری کامل آیین‌نامه‌ای (مانند AASHTO HL-93) یکسان نیست.',
  ],
  learningObjectivesEn: [
    'Trace the vertical load path from traffic wheels through deck, girders, bearings, piers/abutments, and foundations, explaining each element’s role.',
    'Compare beam/girder, arch, cable-stayed, and suspension bridges by how gravity loads reach the ground (bending, compression, tension, and horizontal thrust/anchorage).',
    'Compute support reactions ($R_A, R_B$), fixed midspan moment ($M_{\\text{mid}}$), and peak beam moment ($M_{\\max}$) for a single moving load and distinguish reactions from internal moments.',
    'Extend the single-load model to a 3-axle moving truck using Barré’s theorem and explain how this simplified model differs from full design-code live loading (e.g., AASHTO HL-93).',
  ],
  introductionFa:
    'در ساختمان‌های معمولی، بارهای ثقلی بیشتر در جای خود ثابت‌اند؛ اما روی یک پل، بار سنگین خودرو هر لحظه جابه‌جا می‌شود. وقتی یک کامیون از روی دهانه عبور می‌کند، سهم هر تکیه‌گاه مدام عوض می‌شود و نقطهٔ بحرانی خمش همراه با چرخ‌ها روی تیر حرکت می‌کند. در این درس، ابتدا از روی مشاهدات عینی اجزای پل و مسیر انتقال نیرو را می‌شناسیم، سپس چهار خانوادهٔ اصلی پل را با یک پرسش ساده مقایسه می‌کنیم («بار از کجا به زمین می‌رسد؟»)، و بعد با یک مدل سادهٔ تک‌بار و آزمایش تعاملی، شهود دقیقی از عکس‌العمل تکیه‌گاه و لنگر خمشی می‌سازیم تا در نهایت به تحلیل کامیون سه‌محوره برسیم.',
  introductionEn:
    'Unlike ordinary buildings where most gravity loads stay put, a bridge carries heavy vehicles that continuously change position. As a truck crosses a span, support reactions shift continuously and the peak bending moment travels along the girder. In this lesson, we start with concrete physical observation of bridge components and load paths, compare the four major bridge families by how load reaches the ground, build exact intuition through an interactive single-moving-load experiment, and bridge cleanly to a 3-axle moving truck analysis.',
  conceptualExplanationFa: [
    '**۱. مشاهدهٔ عینی — بار از تایر تا زمین چه مسیری را طی می‌کند؟** هر پل از دو بخش بزرگ تشکیل شده است: **روبنا (Superstructure)** شامل **عرشه (Deck)** و **شاه‌تیرها (Girders)**، و **زیربنا (Substructure)** شامل **تکیه‌گاه‌ها (Bearings)**، **پایه‌ها و کوله‌پل‌ها (Piers & Abutments)** و **پی (Foundation)**. بار تایر ابتدا در عرشه پخش می‌شود، به شاه‌تیرها می‌رسد تا طول دهانه را طی کند، از طریق تکیه‌گاه‌ها (که اجازهٔ انبساط حرارتی و دوران می‌دهند) به پایه‌ها منتقل می‌شود و در نهایت از طریق پی یا شمع به خاک و سنگ بستر می‌رسد.',
    '**۲. مقایسهٔ چهار سیستم پل — «بار از کجا به زمین می‌رسد؟»** به‌جای حفظ کردن مرزهای ثابت برای طول دهانه، هر سیستم را با سازوکار انتقال نیرو بشناسید: در **پل تیری (Beam/Girder)** بار با خمش و برش درون تیر حرکت کرده و عمودی به پایه‌ها می‌رسد. در **پل قوسی (Arch)** هندسهٔ منحنی بار را به فشار محوری تبدیل می‌کند و یک **رانش افقی به بیرون** به تکیه‌گاه‌های دو طرف وارد می‌کند (پس بستر دو طرف باید توان مهار این رانش را داشته باشد، مگر در قوس مهاردار). در **پل ترکه‌ای/کابلی (Cable-Stayed)** کابل‌های مایل در کشش، عرشه را مستقیماً به دکل می‌آویزند و مؤلفهٔ افقی کشش آن‌ها درون خود عرشه به‌صورت فشار متعادل می‌شود (خودمهار). در **پل معلق (Suspension)** عرشه با آویزهای عمودی به کابل اصلی سهموی آویزان است و کشش عظیم کابل اصلی از روی دکل‌ها گذشته و باید در دو **بلوک مهاری سنگین** در زمین مهار شود.',
    '**۳. چرا واکنش تکیه‌گاه و لنگر خمشی در یک مکان بیشینه نمی‌شوند؟** در یک تیر ساده به دهانهٔ $L$ زیر بار متمرکز $P$ در فاصلهٔ $x$ از تکیه‌گاه چپ $A$، تعادل لنگر حول $B$ می‌دهد $R_A = P(L-x)/L$. پس هرچه کامیون به $A$ نزدیک‌تر شود، بازوی لنگر $(L-x)$ بزرگ‌تر و $R_A$ بیشتر می‌شود و دقیقاً روی $A$ ($x=0$) به بیشینهٔ $P$ می‌رسد؛ اما در همان لحظه لنگر خمشی کل تیر صفر است! برعکس، وقتی کامیون به وسط دهانه ($x=L/2$) می‌رسد، هر تکیه‌گاه فقط نصف بار ($P/2$) را تحمل می‌کند، اما بازوی لنگر تا هر دو تکیه‌گاه بزرگ است و لنگر خمشی به بیشینهٔ مطلق $PL/4$ می‌رسد.',
    '**۴. تمایز کلیدی: لنگر در مقطع ثابت وسط دهانه ($M_{\\text{mid}}$) در برابر بیشینه لنگر کل تیر ($M_{\\max}$).** اگر مهندسی بخواهد فقط مقطع وسط پل ($s=L/2$) را بررسی کند، برای بار در فاصلهٔ $x$ مقدار لنگر این مقطع ثابت برابر $M_{\\text{mid}} = P\\min(x, L-x)/2$ است. اما در همان لحظه، بیشترین لنگر کل تیر دقیقاً زیر خود بار رخ می‌دهد و برابر $M_{\\max}(x) = Px(L-x)/L$ است. مثلاً برای $L=20\\;\\text{m}$ و $P=100\\;\\text{kN}$ در $x=5\\;\\text{m}$ داریم $M_{\\text{mid}}=250\\;\\text{kN\\cdot m}$ در حالی که زیر بار $M_{\\max}=375\\;\\text{kN\\cdot m}$ است. این دو مقدار تنها در $x=0$، $x=L/2$ و $x=L$ با هم برابرند.',
    '**۵. گذار به کامیون چندمحوره و مرز مدل آموزشی با آیین‌نامه:** کامیون واقعی وزن خود را روی چند محور پخش می‌کند. در یک کامیون سه‌محوره (مثلاً محورهای $35$، $145$ و $145\\;\\text{kN}$ با فاصلهٔ $4.3\\;\\text{m}$)، بیشینه لنگر مطلق با **قضیهٔ باره (Barré)** وقتی رخ می‌دهد که وسط دهانه، فاصلهٔ میان محور بحرانی (محور میانی) و برآیند کل محورها را نصف کند. توجه کنید که هم مدل تک‌بار و هم مدل کامیون سه‌محورهٔ این درس برای آموزش تحلیل استاتیکی بار متحرک‌اند؛ در طراحی اجرایی پل‌ها بر اساس آیین‌نامه‌هایی مانند AASHTO LRFD، علاوه بر کامیون یا تاندم طرح، **بار خطی یکنواخت (Lane Load)**، **ضریب ضربهٔ دینامیکی (IM)**، **ضریب توزیع عرضی میان شاه‌تیرها (DF)** و ترکیب بارهای مرده و زنده با هم اعمال می‌شوند (که در درس بعدی `CE-992` و آزمایشگاه `special_structures_lab` بررسی می‌شوند).',
  ],
  conceptualExplanationEn: [
    '**1. Physical Observation — Tracing Load from Tire to Ground:** Every bridge divides into **Superstructure** (**Deck** and **Girders**) and **Substructure** (**Bearings**, **Piers/Abutments**, and **Foundations**). Wheel loads disperse through the deck into longitudinal girders, pass through bearings (which permit thermal expansion and rotation) into piers or abutments, and finally spread through footings or piles into soil or bedrock.',
    '**2. Comparing Four Bridge Families — "How Does the Load Reach the Ground?"** Rather than memorizing rigid permanent span-length cutoffs, classify bridges by their force-flow physics: **Beam/Girder** bridges carry load via bending and shear vertically into supports; **Arch** bridges channel load into axial compression accompanied by outward horizontal thrust into end abutments (unless tied internally); **Cable-Stayed** bridges hang the deck directly from towers with inclined tension stays whose horizontal components balance in deck compression (self-anchored); **Suspension** bridges suspend the deck via vertical hangers from draped main cables that transmit huge tension over towers into massive ground anchorages.',
    '**3. Why Support Reaction and Bending Moment Peak at Different Positions:** On a simply supported span $L$ carrying a point load $P$ at distance $x$ from left support $A$, taking moments about $B$ yields $R_A = P(L-x)/L$. As the truck nears $A$, lever arm $(L-x)$ grows and $R_A$ peaks at $P$ right over support $A$ ($x=0$), where bending moment is zero! At midspan ($x=L/2$), each support carries only half the load ($P/2$), yet internal bending moment reaches its absolute maximum $PL/4$.',
    '**4. Crucial Distinction — Fixed Midspan Moment ($M_{\\text{mid}}$) vs. Peak Moment Along the Beam ($M_{\\max}$):** For a load at position $x$, the bending moment at the fixed midspan section ($s = L/2$) is $M_{\\text{mid}} = P\\min(x, L-x)/2$, whereas the largest moment anywhere along the beam occurs directly beneath the load: $M_{\\max}(x) = Px(L-x)/L$. For $L=20\\;\\text{m}$ and $P=100\\;\\text{kN}$ at $x=5\\;\\text{m}$, $M_{\\text{mid}} = 250\\;\\text{kN\\cdot m}$ while $M_{\\max} = 375\\;\\text{kN\\cdot m}$. They coincide only at $x=0$, $x=L/2$, and $x=L$.',
    '**5. From Single Point Load to a Multi-Axle Truck & Code Boundaries:** Real trucks spread weight across multiple axles. For a 3-axle truck (e.g., $35$, $145$, and $145\\;\\text{kN}$ at $4.3\\;\\text{m}$ spacing), **Barré’s theorem** places the critical axle and resultant load symmetrically about midspan to obtain the absolute maximum bending moment. Remember: the single-load model and isolated 3-axle statics here are educational foundations—full code design (such as AASHTO LRFD HL-93) additionally combines design lane load, dynamic load allowance ($IM$), transverse girder distribution factors ($DF$), and factored dead/live load combinations (covered in `CE-992` and `special_structures_lab`).',
  ],
  definitions: [
    {
      termFa: 'مسیر انتقال بار ($Load\\;Path$)',
      termEn: 'Load Path',
      defFa: 'زنجیرهٔ پیوستهٔ اعضایی که نیروی وارد به پل را از سطح تماس تایر تا لایه‌های باربر زمین منتقل می‌کنند: عرشه ← شاه‌تیر ← تکیه‌گاه ← پایه/کوله‌پل ← پی ← خاک/سنگ.',
      defEn: 'Continuous sequence of structural elements transferring loads from vehicle tires safely into the ground: deck → girder → bearing → pier/abutment → foundation → ground.',
    },
    {
      termFa: 'تکیه‌گاه پل ($Bearing$)',
      termEn: 'Bridge Bearing',
      defFa: 'عنصر واسط میان روبنا و زیربنا که ضمن انتقال بار عمودی و افقی، امکان انبساط حرارتی و دوران کنترل‌شدهٔ سر تیر را فراهم می‌کند.',
      defEn: 'Mechanical interface between superstructure and substructure transmitting reactions while accommodating thermal movement and girder rotation.',
    },
    {
      termFa: 'بازوی لنگر ($Lever\\;Arm$)',
      termEn: 'Lever Arm',
      defFa: 'فاصلهٔ عمودی خط اثر نیرو تا نقطهٔ دوران (مثلاً فاصلهٔ $L-x$ از بار تا تکیه‌گاه $B$) که سهم هر تکیه‌گاه را در تعادل لنگر تعیین می‌کند.',
      defEn: 'Perpendicular distance from a force’s line of action to a pivot point (e.g., $L-x$ from load to support $B$), governing how supports share the load.',
    },
    {
      termFa: 'لنگر مقطع ثابت در برابر لنگر بیشینه ($M_{\\text{mid}}$ vs. $M_{\\max}$)',
      termEn: 'Fixed-Section vs. Peak Moving Moment',
      defFa: '$M_{\\text{mid}}$ مقدار لنگر در یک مقطع معین ($s=L/2$) است، اما $M_{\\max}(x)$ بزرگ‌ترین لنگر در کل تیر در موقعیت فعلی بار (زیر خود بار) است.',
      defEn: '$M_{\\text{mid}}$ is the bending moment at the fixed midspan cut ($s=L/2$), whereas $M_{\\max}(x)$ is the maximum moment anywhere along the beam for load position $x$ (under the load).',
    },
    {
      termFa: 'قضیهٔ باره ($Barré’s\\;Theorem$)',
      termEn: 'Barré’s Theorem',
      defFa: 'در تیر ساده تحت مجموعه‌ای از بارهای محور متحرک، بیشینه لنگر خمشی زیر یک محور بحرانی وقتی رخ می‌دهد که وسط دهانه دقیقاً بین آن محور و برآیند کل محورها قرار گیرد.',
      defEn: 'On a simply supported span under moving axle loads, absolute maximum bending moment under a critical axle occurs when midspan bisects the distance between that axle and the load resultant.',
    },
  ],
  formulas: [
    {
      nameFa: 'واکنش‌های تکیه‌گاهی تیر ساده زیر بار متحرک تک‌نقطه‌ای',
      nameEn: 'Support Reactions for a Single Moving Point Load',
      latex: 'R_A(x) = \\frac{P\\,(L - x)}{L},\\qquad R_B(x) = \\frac{P\\,x}{L},\\qquad R_A + R_B = P',
      symbolsFa: '$P$: بار عمودی رو به پایین ($\\text{kN}$)، $L$: دهانهٔ آزاد ($\\text{m}$)، $x$: فاصلهٔ بار از تکیه‌گاه چپ $A$ ($0 \\le x \\le L$). علامت مثبت: واکنش رو به بالا.',
      symbolsEn: '$P$: downward point load ($\\text{kN}$), $L$: clear span ($\\text{m}$), $x$: load distance from left support $A$ ($0 \\le x \\le L$). Positive sign: upward reaction.',
    },
    {
      nameFa: 'بیشینه لنگر کل تیر ($M_{\\max}$) و لنگر مقطع ثابت وسط دهانه ($M_{\\text{mid}}$)',
      nameEn: 'Peak Moment Under Load ($M_{\\max}$) & Fixed Midspan Moment ($M_{\\text{mid}}$)',
      latex: 'M_{\\max}(x) = \\frac{P\\,x\\,(L - x)}{L},\\qquad M_{\\text{mid}}(x) = \\frac{P\\,\\min(x,\\, L - x)}{2}',
      symbolsFa: '$M_{\\max}(x)$ در مقطع $s=x$ (زیر بار) و $M_{\\text{mid}}(x)$ در مقطع ثابت $s=L/2$ بر حسب $\\text{kN\\cdot m}$ (لنگر مثبت: کشش در تار پایینی تیر). هر دو در $x=L/2$ به بیشینهٔ مطلق $PL/4$ می‌رسند.',
      symbolsEn: '$M_{\\max}(x)$ occurs at $s=x$ (under load) and $M_{\\text{mid}}(x)$ at fixed cut $s=L/2$ in $\\text{kN\\cdot m}$ (positive = sagging / bottom tension). Both peak at $PL/4$ when $x=L/2$.',
    },
    {
      nameFa: 'موقعیت بحرانی کامیون چندمحوره (قضیهٔ باره)',
      nameEn: 'Critical Multi-Axle Truck Placement (Barré’s Theorem)',
      latex: 'x_{\\text{cr}} = \\frac{L}{2} - \\frac{\\bar{d}}{2},\\qquad \\bar{d} = \\frac{\\sum P_i\\,d_i}{\\sum P_i}',
      symbolsFa: '$\\bar{d}$: فاصلهٔ برآیند کل محورها ($\\sum P_i$) تا محور بحرانی (میانی) به سمت محور سنگین‌تر؛ $x_{\\text{cr}}$: فاصلهٔ محور بحرانی تا تکیه‌گاه نزدیک‌تر ($\\text{m}$).',
      symbolsEn: '$\\bar{d}$: offset from the critical (middle) axle to the total resultant ($\\sum P_i$); $x_{\\text{cr}}$: distance from the nearer support to the critical axle ($\\text{m}$).',
    },
  ],
  units: [
    {
      quantityFa: 'دهانه و موقعیت بار ($L, x, \\bar{d}$)',
      quantityEn: 'Span & Load Position ($L, x, \\bar{d}$)',
      siUnit: 'm',
      noteFa: 'فاصلهٔ محورها نیز بر حسب متر وارد می‌شود (مثلاً $4.3\\;\\text{m}$)',
      noteEn: 'Axle spacings are likewise expressed in meters (e.g., $4.3\\;\\text{m}$)',
    },
    {
      quantityFa: 'بار محور و واکنش تکیه‌گاه ($P, R_A, R_B$)',
      quantityEn: 'Axle Load & Support Reactions ($P, R_A, R_B$)',
      siUnit: 'kN',
      noteFa: 'مجموع واکنش‌های عمودی باید برابر جمع کل بارهای عمودی روی دهانه باشد',
      noteEn: 'Vertical reactions must sum exactly to total downward load on the span',
    },
    {
      quantityFa: 'لنگر خمشی ($M_{\\max}, M_{\\text{mid}}$)',
      quantityEn: 'Bending Moment ($M_{\\max}, M_{\\text{mid}}$)',
      siUnit: 'kN·m',
      noteFa: 'حاصل‌ضرب نیرو ($\\text{kN}$) در بازوی لنگر ($\\text{m}$)',
      noteEn: 'Product of force ($\\text{kN}$) and lever arm ($\\text{m}$)',
    },
  ],
  workedExample: {
    titleFa: 'تحلیل کامیون سه‌محوره روی پل سادهٔ ۳۰ متری (قضیهٔ باره + کنترل تعادل و مقایسه با تک‌بار)',
    titleEn: '3-Axle Moving Truck on a 30 m Simply Supported Span (Barré’s Theorem + Equilibrium Check)',
    givenFa:
      'تیر سادهٔ یک پل به دهانهٔ $L = 30.0\\;\\text{m}$ (تکیه‌گاه مفصلی در $A: s=0$ و غلتکی در $B: s=30\\;\\text{m}$، بدون در نظر گرفتن وزن خود تیر در این گام) تحت عبور یک کامیون سه‌محوره با بارهای محوری $P_1 = 35\\;\\text{kN}$ (جلو)، $P_2 = 145\\;\\text{kN}$ (میانی) و $P_3 = 145\\;\\text{kN}$ (عقب) با فاصلهٔ مساوی $a = 4.3\\;\\text{m}$ بین محورها قرار دارد. قرارداد علامت: واکنش‌های رو به بالا مثبت و لنگر خمشی ایجادکنندهٔ کشش در پایین تیر مثبت است. (الف) موقعیت بحرانی، واکنش‌های $R_A$ و $R_B$ و بیشینه لنگر $M_{\\max}$ را بیابید؛ (ب) تعادل و شرایط مرزی را کنترل کنید و نتیجه را با یک بار متمرکز معادل بسنجید.',
    givenEn:
      'A simply supported bridge span of $L = 30.0\\;\\text{m}$ (pin at $A: s=0$, roller at $B: s=30\\;\\text{m}$, neglecting beam self-weight in this live-load step) carries a 3-axle truck with axle loads $P_1 = 35\\;\\text{kN}$ (front), $P_2 = 145\\;\\text{kN}$ (middle), and $P_3 = 145\\;\\text{kN}$ (rear) at uniform spacing $a = 4.3\\;\\text{m}$. Sign convention: upward reactions positive, sagging bending moment positive. (a) Find the critical position, reactions $R_A, R_B$, and absolute maximum moment $M_{\\max}$; (b) verify equilibrium and boundary conditions, and compare against a single lumped load.',
    steps: [
      {
        fa: '**گام ۱ · نمودار جسم آزاد (FBD) و تعیین برآیند کل محورها:** سه نیروی عمودی رو به پایین روی تیر داریم ($P_1$ در سمت چپ محور میانی به فاصلهٔ $4.3\\;\\text{m}$، $P_2$ روی محور میانی، و $P_3$ در سمت راست آن به فاصلهٔ $4.3\\;\\text{m}$). کل بار و فاصلهٔ برآیند از محور میانی به سمت محور سنگین‌تر عقب برابر است با:',
        en: '**Step 1 · Free-Body Diagram & Resultant Location:** Place $P_1$ at $-4.3\\;\\text{m}$, $P_2$ at $0$, and $P_3$ at $+4.3\\;\\text{m}$ relative to the middle axle. Compute total load and resultant offset toward the heavier rear axle:',
        latex: 'P_{\\text{tot}} = 35 + 145 + 145 = 325.0\\;\\text{kN},\\qquad \\bar{d} = \\frac{145(4.3) - 35(4.3)}{325.0} = \\frac{473.0}{325.0} = 1.4554\\;\\text{m}',
      },
      {
        fa: '**گام ۲ · جانمایی بحرانی با قضیهٔ باره و کنترل قرارگیری هر سه محور روی دهانه:** وسط دهانه ($15.0\\;\\text{m}$) فاصلهٔ $\\bar{d}$ میان محور میانی و برآیند را نصف می‌کند. موقعیت هر سه محور را کنترل می‌کنیم تا مطمئن شویم هیچ محوری از پل خارج نشده است:',
        en: '**Step 2 · Critical Placement via Barré’s Theorem & Span Bounds Check:** Midspan ($15.0\\;\\text{m}$) bisects $\\bar{d}$ between the middle axle and the resultant. Confirm all three axles remain within $[0, 30]\\;\\text{m}$:',
        latex: 'x_2 = 15.0 - \\frac{1.4554}{2} = 14.2723\\;\\text{m},\\quad x_1 = 9.9723\\;\\text{m} > 0,\\quad x_3 = 18.5723\\;\\text{m} < 30\\;\\text{m}',
      },
      {
        fa: '**گام ۳ · محاسبهٔ واکنش‌های تکیه‌گاهی و کنترل تعادل کل:** موقعیت برآیند برابر $x_R = x_2 + \\bar{d} = 15.7277\\;\\text{m}$ از $A$ است (پس $L - x_R = 14.2723\\;\\text{m}$). با نوشتن $\\sum M_B = 0$ و $\\sum M_A = 0$:',
        en: '**Step 3 · Support Reactions & Global Equilibrium Check:** The resultant acts at $x_R = x_2 + \\bar{d} = 15.7277\\;\\text{m}$ from $A$ (so $L - x_R = 14.2723\\;\\text{m}$). From $\\sum M_B = 0$ and $\\sum M_A = 0$:',
        latex: 'R_A = \\frac{325.0 \\times 14.2723}{30.0} = 154.62\\;\\text{kN},\\qquad R_B = \\frac{325.0 \\times 15.7277}{30.0} = 170.38\\;\\text{kN},\\qquad R_A + R_B = 325.00\\;\\text{kN}\\;\\checkmark',
      },
      {
        fa: '**گام ۴ · محاسبهٔ لنگر خمشی بیشینه زیر محور میانی ($s = 14.2723\\;\\text{m}$):** جسم آزاد سمت چپ مقطع $x_2$ تنها شامل واکنش رو به بالای $R_A$ (با بازوی $14.2723\\;\\text{m}$) و بار رو به پایین محور جلو $P_1 = 35\\;\\text{kN}$ (با بازوی $4.3\\;\\text{m}$) است. در تکیه‌گاه‌های ساده $M(0)=M(30)=0$ نیز برقرار است:',
        en: '**Step 4 · Peak Bending Moment Under Middle Axle ($s = 14.2723\\;\\text{m}$):** Cutting left of $x_2$ includes upward $R_A$ (arm $14.2723\\;\\text{m}$) and downward front axle $P_1 = 35\\;\\text{kN}$ (arm $4.3\\;\\text{m}$), with simple-support boundary checks $M(0)=M(30)=0$:',
        latex: 'M_{\\max} = R_A\\,x_2 - P_1\\,a = 154.6166(14.2723) - 35(4.3) = 2206.73 - 150.50 = 2056.2\\;\\text{kN\\cdot m}',
      },
      {
        fa: '**گام ۵ · مقایسهٔ فیزیکی با مدل تک‌بار متمرکز:** اگر کل وزن $325\\;\\text{kN}$ در یک نقطه در وسط دهانه جمع می‌شد، لنگر برابر $M_{\\text{1-pt}} = 325(30)/4 = 2437.5\\;\\text{kN\\cdot m}$ بود. پخش شدن بار میان سه محور در طول $8.6\\;\\text{m}$، بیشینه لنگر را حدود $15.6\\%$ کاهش می‌دهد.',
        en: '**Step 5 · Physical Comparison vs. Single Lumped Point Load:** If all $325\\;\\text{kN}$ acted at one midspan point, $M_{\\text{1-pt}} = 325(30)/4 = 2437.5\\;\\text{kN\\cdot m}$. Spreading weight across three axles over $8.6\\;\\text{m}$ reduces peak bending moment by $\\approx 15.6\\%$.',
        latex: '\\Delta M = \\frac{2437.5 - 2056.2}{2437.5} \\times 100\\% \\approx 15.6\\%\\;\\text{(load-spread relief)}',
      },
    ],
    answerFa:
      'موقعیت بحرانی محور میانی $14.27\\;\\text{m}$ از تکیه‌گاه چپ است؛ واکنش‌ها $R_A = 154.62\\;\\text{kN}$ و $R_B = 170.38\\;\\text{kN}$ (جمع $325.00\\;\\text{kN}$) و بیشینه لنگر خالص کامیون سه‌محوره برابر $M_{\\max} = 2056.2\\;\\text{kN\\cdot m}$ است (در طراحی اجرایی باید بار خطی، ضربه و توزیع عرضی نیز اضافه شوند).',
    answerEn:
      'The critical middle-axle position is $14.27\\;\\text{m}$ from support $A$, with reactions $R_A = 154.62\\;\\text{kN}$ and $R_B = 170.38\\;\\text{kN}$ (sum $325.00\\;\\text{kN}$) and peak 3-axle bending moment $M_{\\max} = 2056.2\\;\\text{kN\\cdot m}$ (before adding code lane load, dynamic impact, and transverse distribution).',
  },
  diagramType: 'spec_bridge_hl93',
  diagramCaptionFa:
    'شماتیک کامیون سه‌محوره در موقعیت بحرانی باره و مقایسهٔ پوش لنگر خمشی با خط اثر مقطع وسط دهانه.',
  diagramCaptionEn:
    '3-axle moving truck positioned by Barré’s theorem alongside the girder bending moment envelope.',
  commonMistakesFa: [
    'تصور این‌که بیشینه نیروی تکیه‌گاه ($R_A$) نیز مثل لنگر خمشی در وسط دهانه ($x=L/2$) رخ می‌دهد؛ در حالی که $R_A$ وقتی کامیون روی خود تکیه‌گاه چپ است ($x=0$) بیشینه می‌شود.',
    'یکسان گرفتن لنگر مقطع ثابت وسط دهانه ($M_{\\text{mid}}$) با بیشینه لنگر کل تیر ($M_{\\max}$)؛ برای هر $x \\ne L/2$، بیشینه لنگر زیر خود بار از لنگر وسط دهانه بزرگ‌تر است.',
    'حفظ کردن مرزهای ثابت و همیشگی طول دهانه برای انتخاب نوع پل، بدون بررسی شرایط زمین‌شناسی تکیه‌گاه (توان مهار رانش افقی در قوس یا بلوک مهاری در پل معلق).',
    'یکسان دانستن مدل آموزشی تک‌بار یا کامیون منفرد با بارگذاری کامل آیین‌نامه‌ای (مانند AASHTO HL-93 که بار خطی، ضربه و ضریب توزیع شاه‌تیر را نیز در بر می‌گیرد).',
  ],
  commonMistakesEn: [
    'Assuming left support reaction $R_A$ peaks at midspan ($x=L/2$) just like bending moment; in reality $R_A$ peaks when the load sits right over support $A$ ($x=0$), where bending moment is zero.',
    'Confusing fixed midspan moment $M_{\\text{mid}}$ with maximum beam moment $M_{\\max}$; whenever $x \\ne L/2$, the peak moment directly beneath the load exceeds $M_{\\text{mid}}$.',
    'Relying on rigid span-length cutoffs instead of checking ground thrust capacity (arch abutments) or anchorage feasibility (suspension bridges) and load-path physics.',
    'Treating an idealized single point load or isolated 3-axle truck as identical to full code live loading (such as AASHTO HL-93 truck + lane load + impact + girder distribution factor).',
  ],
  practicalNotesFa: [
    'برای آزمودن سریع بارگذاری کامل شاه‌تیر پل (ترکیب کامیون ۳محوره، بار خطی، ضریب ضربه و توزیع عرضی)، از ماژول شاه‌تیر پل (`bridge_girder`) در **آزمایشگاه سازه‌های خاص (`special_structures_lab`)** استفاده کنید.',
    'در پل‌های واقعی، خرابی‌های پرهزینه اغلب نه از خمش وسط دهانه، بلکه از جزئیات مسیر بار مانند قفل‌شدن تکیه‌گاه‌ها (Bearings)، نفوذ آب در درزهای انبساط عرشه، یا آب‌شستگی (Scour) پای پایه‌های رودخانه‌ای آغاز می‌شوند.',
  ],
  practicalNotesEn: [
    'To test full girder demand combining 3-axle truck, lane load, dynamic impact, and transverse distribution, open the `bridge_girder` mode inside **Special Structures Lab (`special_structures_lab`)**.',
    'In real bridges, costly distress frequently begins along secondary links of the load path—seized bearings, leaking expansion joints in the deck, or riverbed scour beneath piers—rather than midspan flexure alone.',
  ],
  exercises: [
    {
      id: 'f11_ex_br1_behavior',
      questionFa:
        'تمرین ۱ (درک رفتاری) — کامیونی به وزن $P$ از سمت چپ ($A$) به سمت راست ($B$) روی یک پل ساده حرکت می‌کند. توضیح دهید چرا وقتی کامیون از $x=0$ به سمت $x=L/2$ می‌رود، نیروی تکیه‌گاه چپ $R_A$ کاهش می‌یابد اما لنگر خمشی وسط دهانه افزایش پیدا می‌کند؟',
      questionEn:
        'Exercise 1 (Behavioral Understanding) — As a truck of weight $P$ travels from left support $A$ ($x=0$) toward midspan ($x=L/2$) on a simply supported span, explain physically why left support reaction $R_A$ decreases while midspan bending moment increases.',
      solutionFa:
        'نیروی تکیه‌گاه چپ $R_A = P(L-x)/L$ مستقیماً با فاصلهٔ بار تا تکیه‌گاه مقابل ($L-x$) متناسب است؛ با دور شدن کامیون از $A$، سهم $A$ از کل وزن کم می‌شود و به $B$ منتقل می‌شود. اما لنگر وسط دهانه برابر $M_{\\text{mid}} = R_B (L/2) = (Px/L)(L/2) = Px/2$ است (برای $x \\le L/2$)؛ یعنی هرچه کامیون به وسط نزدیک‌تر می‌شود، هم $R_B$ بزرگ‌تر می‌شود و هم بار از تکیه‌گاه‌های مهارکننده فاصله می‌گیرد و بازوی خمشی بزرگ‌تری در تیر ایجاد می‌کند تا در $x=L/2$ به بیشینهٔ $PL/4$ برسد.',
      solutionEn:
        'Reaction $R_A = P(L-x)/L$ shrinks linearly as the truck moves away from $A$ and shifts weight onto $B$. Meanwhile, for $x \\le L/2$, midspan moment equals $M_{\\text{mid}} = R_B (L/2) = Px/2$: moving away from the support lengthens the bending lever arm and boosts $R_B$, pushing $M_{\\text{mid}}$ upward to its peak $PL/4$ at midspan.',
      solutionLatex: 'R_A = P\\left(1 - \\frac{x}{L}\\right) \\downarrow,\\qquad M_{\\text{mid}} = \\frac{P\\,x}{2} \\uparrow\\quad (0 \\le x \\le L/2)',
    },
    {
      id: 'f11_ex_br2_calc',
      questionFa:
        'تمرین ۲ (محاسباتی) — یک تیر سادهٔ پل به دهانهٔ $L = 24.0\\;\\text{m}$ تحت یک بار متمرکز عمودی $P = 120.0\\;\\text{kN}$ در فاصلهٔ $x = 6.0\\;\\text{m}$ از تکیه‌گاه چپ $A$ است. (الف) واکنش‌های $R_A$ و $R_B$ را محاسبه و تعادل عمودی را کنترل کنید؛ (ب) هم بیشینه لنگر کل تیر ($M_{\\max}$) و هم لنگر مقطع ثابت وسط دهانه ($M_{\\text{mid}}$) را با واحدهای SI بیابید.',
      questionEn:
        'Exercise 2 (Calculation) — A simply supported bridge beam of span $L = 24.0\\;\\text{m}$ carries a vertical point load $P = 120.0\\;\\text{kN}$ at $x = 6.0\\;\\text{m}$ from left support $A$. (a) Compute reactions $R_A$ and $R_B$ and verify vertical equilibrium; (b) calculate both peak beam moment $M_{\\max}$ and fixed midspan moment $M_{\\text{mid}}$ in SI units.',
      solutionFa:
        'از تعادل لنگر حول $B$ داریم $R_A = 120(24-6)/24 = 90.0\\;\\text{kN}$ و از تعادل حول $A$ داریم $R_B = 120(6)/24 = 30.0\\;\\text{kN}$. کنترل تعادل: $R_A + R_B = 90.0 + 30.0 = 120.0\\;\\text{kN} = P$. بیشینه لنگر کل تیر دقیقاً زیر بار ($s=6\\;\\text{m}$) برابر $M_{\\max} = R_A \\times 6 = 540.0\\;\\text{kN\\cdot m}$ است. اما لنگر در مقطع ثابت وسط دهانه ($s=12\\;\\text{m}$) از سمت راست برابر $M_{\\text{mid}} = R_B \\times 12 = 30.0 \\times 12.0 = 360.0\\;\\text{kN\\cdot m}$ است (کوچک‌تر از $M_{\\max}$).',
      solutionEn:
        'Taking moments about $B$ gives $R_A = 120(18)/24 = 90.0\\;\\text{kN}$, and about $A$ gives $R_B = 120(6)/24 = 30.0\\;\\text{kN}$ (equilibrium check: $90.0 + 30.0 = 120.0\\;\\text{kN} = P$). Peak moment under the load ($s = 6\\;\\text{m}$) is $M_{\\max} = 90.0 \\times 6.0 = 540.0\\;\\text{kN\\cdot m}$, whereas fixed midspan moment ($s = 12\\;\\text{m}$) from the right side is $M_{\\text{mid}} = 30.0 \\times 12.0 = 360.0\\;\\text{kN\\cdot m}$.',
      solutionLatex: 'R_A = 90.0\\;\\text{kN},\\; R_B = 30.0\\;\\text{kN},\\quad M_{\\max} = 540.0\\;\\text{kN\\cdot m},\\quad M_{\\text{mid}} = 360.0\\;\\text{kN\\cdot m}',
    },
    {
      id: 'f11_ex_br3_model_choice',
      questionFa:
        'تمرین ۳ (انتخاب و نقد مدل) — در یک درهٔ عریض با بستر خاکی نرم در دو ساحل که امکان ساخت بلوک‌های مهاری عظیم یا تکیه‌گاه‌های مقاوم در برابر رانش افقی سنگین بسیار پرهزینه است، میان «پل قوسی بدون مهار»، «پل معلق کلاسیک» و «پل ترکه‌ای/کابلی (Cable-Stayed)» کدام گزینه از نظر مسیر انتقال نیروی افقی سازگارتر است؟ همچنین توضیح دهید چرا جایگزین کردن کامیون سه‌محوره با یک بار تک‌نقطه‌ای هم‌وزن، محافظه‌کارانه (بیش‌برآوردکننده) اما غیرواقعی است.',
      questionEn:
        'Exercise 3 (Model Selection & Critique) — Across a wide crossing with soft coastal soils where resisting huge horizontal ground thrust or building massive external cable anchorages is prohibitive, which system is more compatible with the ground from a horizontal load-path perspective: an un-tied arch, a classic suspension bridge, or a cable-stayed bridge? Also explain why replacing a 3-axle truck with a single lumped point load of equal weight overestimates bending moment.',
      solutionFa:
        'بخش اول: **پل ترکه‌ای/کابلی (Cable-Stayed)** سازگارتر است؛ زیرا مؤلفه‌های افقی کشش کابل‌های دو سوی دکل درون خود عرشه به‌صورت نیروی فشاری با هم خنثی می‌شوند (سیستم خودمهار) و بار عمدتاً عمودی از طریق دکل به پی می‌رسد؛ در حالی که قوس بدون مهار به رانش افقی سنگین در تکیه‌گاه و پل معلق به بلوک‌های مهاری عظیم در خاک نیاز دارند. بخش دوم: جمع کردن کل وزن $325\\;\\text{kN}$ در یک نقطهٔ وسط دهانه حداکثر بازوی خمشی ممکن را به تمام بار می‌دهد ($PL/4 = 2437.5\\;\\text{kN\\cdot m}$ برای $L=30\\;\\text{m}$)، در حالی که در کامیون واقعی محورهای جلو و عقب به فاصلهٔ $4.3\\;\\text{m}$ از وسط دورترند و بخشی از بار به تکیه‌گاه‌ها نزدیک‌تر است ($2056.2\\;\\text{kN\\cdot m}$).',
      solutionEn:
        'Part 1: A **cable-stayed bridge** is most compatible because opposing horizontal stay components cancel internally as deck compression (self-anchored), delivering predominantly vertical loads through the pylons rather than requiring massive ground thrust blocks (un-tied arch) or external cable anchorages (suspension). Part 2: Lumping all $325\\;\\text{kN}$ at midspan maximizes every kilonewton’s bending lever arm ($PL/4 = 2437.5\\;\\text{kN\\cdot m}$ on $L=30\\;\\text{m}$), whereas spreading load across spaced axles shifts outer axles closer to the supports, reducing peak moment to $2056.2\\;\\text{kN\\cdot m}$.',
      solutionLatex: 'M_{\\text{3-axle}} = 2056.2\\;\\text{kN\\cdot m} < M_{\\text{1-pt}} = \\frac{325\\times 30}{4} = 2437.5\\;\\text{kN\\cdot m}',
    },
  ],
  summaryFa:
    'درک پل‌ها با ردیابی مسیر انتقال بار از عرشه تا پی آغاز می‌شود. چهار خانوادهٔ پل (تیری، قوسی، ترکه‌ای و معلق) هرکدام راه متفاوتی برای رساندن بار به زمین دارند. روی تیر ساده زیر بار متحرک، واکنش تکیه‌گاه تابع بازوی لنگر است و روی خود تکیه‌گاه بیشینه می‌شود، اما لنگر خمشی در وسط دهانه به اوج می‌رسد؛ و تفکیک لنگر مقطع ثابت ($M_{\\text{mid}}$) از بیشینه لنگر تیر ($M_{\\max}$) پایهٔ تحلیل کامیون‌های چندمحوره با قضیهٔ باره است.',
  summaryEn:
    'Bridge engineering begins with tracing the load path from deck to foundation. Beam, arch, cable-stayed, and suspension bridges differ fundamentally in how forces reach the ground. Under a moving point load on a simple span, support reaction peaks directly over the support while bending moment peaks at midspan; distinguishing fixed-section moment ($M_{\\text{mid}}$) from moving peak moment ($M_{\\max}$) builds the foundation for multi-axle Barré truck analysis.',
  references: [
    'Barker, R. M., & Puckett, J. A. — Design of Highway Bridges: An LRFD Approach (Wiley).',
    'Hibbeler, R. C. — Structural Analysis (Chapters on Influence Lines & Moving Loads, Pearson).',
    'AASHTO — LRFD Bridge Design Specifications (General Live-Load Concepts; verify edition/jurisdiction for project design).',
  ],
  recommendedCalcId: 'special_structures_lab',
  recommendedSpecialMode: 'bridge_girder',
  academicExt: {
    lastReviewedDate: '2026-12-20',
    standardDisclaimerFa:
      'مدل تک‌بار و مثال‌های این درس برای آموزش مبانی استاتیک پل و بار متحرک طراحی شده‌اند. برای طراحی اجرایی پل‌ها، کنترل کامل ویرایش معتبر آیین‌نامه‌های حاکم (مانند AASHTO LRFD یا نشریهٔ ۱۳۹)، ترکیب بارها، خستگی، زلزله و ژئوتکنیک الزامی است.',
    standardDisclaimerEn:
      'The single-load experiment and worked examples here are educational foundations for bridge statics and moving loads. Project-level bridge design requires full compliance with the governing edition of applicable bridge design codes (e.g., AASHTO LRFD), load combinations, fatigue, seismic, and geotechnical checks.',
    interactiveSandboxType: 'special_bridge_lab',
    reviewStatus: 'published',
    version: '2.0.0',
    beforeYouStartPrereqs: [
      {
        id: 'f11_pre_eq',
        conceptFa: 'تعادل لنگر حول یک تکیه‌گاه',
        conceptEn: 'Moment Equilibrium About a Support',
        quickCheckFa: 'اگر باری $100\\;\\text{kN}$ در یک‌چهارم دهانه از تکیه‌گاه چپ $A$ باشد، سهم کدام تکیه‌گاه بیشتر است؟',
        quickCheckEn: 'If a $100\\;\\text{kN}$ load sits at one-quarter span from left support $A$, which support carries more load?',
        remedialTitleFa: 'یادآوری سریع قانون اهرم (بازوی لنگر)',
        remedialTitleEn: 'Quick Refresher on the Lever-Arm Rule',
        remedialBodyFa:
          'با نوشتن $\\sum M_B = 0$ می‌بینیم هرچه بار به تکیه‌گاه $A$ نزدیک‌تر باشد، فاصله‌اش تا $B$ یعنی $(L-x)$ بزرگ‌تر است؛ پس $A$ سهم بزرگ‌تری (اینجا $75\\%$ یا $75\\;\\text{kN}$) برمی‌دارد و $B$ تنها $25\\;\\text{kN}$.',
        remedialBodyEn:
          'Taking $\\sum M_B = 0$ shows $R_A = P(L-x)/L$. Being closer to $A$ makes $(L-x)$ larger, so support $A$ carries $75\\%$ ($75\\;\\text{kN}$) and $B$ carries $25\\;\\text{kN}$.',
        remedialLatex: 'R_A = P\\frac{L-x}{L} = 100\\times\\frac{3}{4} = 75\\;\\text{kN}',
      },
      {
        id: 'f11_pre_bmd',
        conceptFa: 'تفاوت نمودار لنگر خمشی و خط تأثیر',
        conceptEn: 'Bending Moment Diagram vs. Influence Line',
        quickCheckFa: 'آیا نمودار لنگر خمشی یک بار ثابت همان خط تأثیر است؟',
        quickCheckEn: 'Is a bending moment diagram for a fixed load the same as an influence line?',
        remedialTitleFa: 'مرز روشن بین دو نمودار',
        remedialTitleEn: 'Clear Boundary Between the Two Diagrams',
        remedialBodyFa:
          'خیر! نمودار لنگر خمشی $M(s)$ مقدار لنگر در همهٔ مقاطع تیر را برای **یک موقعیت ثابت بار** نشان می‌دهد؛ اما خط تأثیر مقدار لنگر در **یک مقطع ثابت** (مثلاً وسط دهانه) را به ازای حرکت بار در کل دهانه رسم می‌کند.',
        remedialBodyEn:
          'No! A bending moment diagram $M(s)$ shows moment across all sections for **one fixed load position**, whereas an influence line shows moment at **one fixed section** (such as midspan) as a unit load moves across the span.',
      },
    ],
    formulaDetails: [
      {
        formulaIndex: 0,
        derivationFa:
          'از نوشتن تعادل لنگر حول تکیه‌گاه $B$ ($R_A \\cdot L - P(L-x) = 0$) مستقیماً $R_A = P(L-x)/L$ به دست می‌آید و از $\\sum F_y = 0$ مقدار $R_B = P - R_A = Px/L$ نتیجه می‌شود.',
        derivationEn:
          'Taking moments about support $B$ ($R_A L - P(L-x) = 0$) directly yields $R_A = P(L-x)/L$, and $\\sum F_y = 0$ gives $R_B = P - R_A = Px/L$.',
        assumptionsFa: [
          'تیر ساده (یک تکیه‌گاه مفصلی و یک تکیه‌گاه غلتکی) بدون لنگر گیرداری در دو سر.',
          'بار صرفاً عمودی و متمرکز در یک نقطه ($x$)؛ وزن خود تیر در این گام جداگانه لحاظ می‌شود.',
        ],
        assumptionsEn: [
          'Simply supported span (pin + roller) with zero end rotational restraint.',
          'Purely vertical concentrated load at $x$; girder self-weight is superposed separately.',
        ],
        limitationsFa: [
          'در پل‌های ممتد چنددهانه (نامعین استاتیکی)، واکنش‌ها به سختی خمشی $EI$ و دهانه‌های مجاور نیز وابسته‌اند.',
        ],
        limitationsEn: [
          'In multi-span continuous (indeterminate) bridges, reactions also depend on flexural stiffness $EI$ and adjacent spans.',
        ],
        standardBasis: 'Classical Rigid-Body Statics (SI)',
      },
      {
        formulaIndex: 1,
        derivationFa:
          'چون برش در سمت چپ بار ثابت و برابر $+R_A$ و در سمت راست ثابت و برابر $-R_B$ است، نمودار لنگر دو خط راست است که در $s=x$ به هم می‌رسند و مقدار بیشینه $M(x) = R_A x = Px(L-x)/L$ می‌سازند. برای مقطع ثابت $s=L/2$، اگر بار چپ وسط باشد ($x \\le L/2$) از سمت راست داریم $M_{\\text{mid}} = R_B (L/2) = Px/2$ و اگر راست وسط باشد از سمت چپ داریم $M_{\\text{mid}} = R_A(L/2) = P(L-x)/2$.',
        derivationEn:
          'Constant shear $+R_A$ left of the load and $-R_B$ right of it produces a piecewise-linear triangular moment diagram peaking at $s=x$ with $M_{\\max} = R_A x = Px(L-x)/L$. At fixed midspan $s=L/2$, taking the unloaded half gives $M_{\\text{mid}} = P\\min(x, L-x)/2$.',
        assumptionsFa: [
          'تغییرشکل کوچک و رفتار خطی الاستیک بدون اثر اندرکنش دینامیکی خودرو–پل.',
        ],
        assumptionsEn: [
          'Small-deflection linear statics without dynamic vehicle–bridge interaction.',
        ],
        limitationsFa: [
          'تک‌بار متمرکز، پخش طولی محورهای کامیون واقعی و بار خطی ترافیک را مدل نمی‌کند.',
        ],
        limitationsEn: [
          'A single point load omits multi-axle load spreading and distributed traffic lane loads.',
        ],
        standardBasis: 'Elementary Beam Theory & Influence Lines (SI)',
      },
    ],
    tieredExamples: [
      {
        level: 'basic',
        levelFa: 'مثال پایه (نقاط کنترل آزمایش ۲۰ متری)',
        levelEn: 'Basic Example (20 m Experiment Checkpoints)',
        standardBasisFa: 'استاتیک پایه (SI)',
        standardBasisEn: 'Elementary Statics (SI)',
        titleFa: 'مقایسهٔ $x = 5\\;\\text{m}$ و $x = 10\\;\\text{m}$ روی تیر سادهٔ ۲۰ متری با بار ۱۰۰ کیلونیوتن',
        titleEn: 'Comparing $x = 5\\;\\text{m}$ vs. $x = 10\\;\\text{m}$ on a 20 m Span with $P = 100\\;\\text{kN}$',
        givenFa:
          'روی یک پل ساده به دهانهٔ $L = 20\\;\\text{m}$، بار متمرکز $P = 100\\;\\text{kN}$ یک بار در $x = 5\\;\\text{m}$ و بار دیگر در وسط دهانه $x = 10\\;\\text{m}$ قرار می‌گیرد. واکنش‌ها، $M_{\\max}$ و $M_{\\text{mid}}$ را مقایسه کنید.',
        givenEn:
          'On a $L = 20\\;\\text{m}$ simple span carrying $P = 100\\;\\text{kN}$, evaluate reactions, $M_{\\max}$, and $M_{\\text{mid}}$ at $x = 5\\;\\text{m}$ and at midspan $x = 10\\;\\text{m}$.',
        assumptionsFa: ['تیر سادهٔ بی‌وزن؛ واکنش رو به بالا مثبت؛ لنگر کششی پایین تیر مثبت.'],
        assumptionsEn: ['Weightless simple span; upward reactions positive; sagging moment positive.'],
        steps: [
          {
            fa: 'در موقعیت $x = 5\\;\\text{m}$ (یک‌چهارم دهانه از چپ):',
            en: 'At $x = 5\\;\\text{m}$ (quarter-span from left support):',
            latex: 'R_A = 100\\frac{15}{20} = 75\\;\\text{kN},\\quad R_B = 25\\;\\text{kN},\\quad M_{\\max} = 75(5) = 375\\;\\text{kN\\cdot m},\\quad M_{\\text{mid}} = 25(10) = 250\\;\\text{kN\\cdot m}',
          },
          {
            fa: 'در موقعیت $x = 10\\;\\text{m}$ (وسط دهانه):',
            en: 'At $x = 10\\;\\text{m}$ (midspan):',
            latex: 'R_A = R_B = 50\\;\\text{kN},\\qquad M_{\\max} = M_{\\text{mid}} = \\frac{100\\times 20}{4} = 500\\;\\text{kN\\cdot m}',
          },
        ],
        answerFa:
          'در $x=5\\;\\text{m}$ تکیه‌گاه چپ $75\\;\\text{kN}$ می‌گیرد اما $M_{\\max}=375$ و $M_{\\text{mid}}=250\\;\\text{kN\\cdot m}$ است؛ در $x=10\\;\\text{m}$ سهم هر تکیه‌گاه به $50\\;\\text{kN}$ کاهش می‌یابد اما هر دو لنگر به اوج $500\\;\\text{kN\\cdot m}$ می‌رسند.',
        answerEn:
          'At $x=5\\;\\text{m}$, $R_A=75\\;\\text{kN}$ while $M_{\\max}=375$ and $M_{\\text{mid}}=250\\;\\text{kN\\cdot m}$; at $x=10\\;\\text{m}$, each reaction drops to $50\\;\\text{kN}$ while both moments peak at $500\\;\\text{kN\\cdot m}$.',
      },
    ],
    interactiveWalkthroughs: [
      {
        id: 'f11_wt_moving_load',
        level: 'basic',
        titleFa: 'آزمون هدایت‌شده: تفکیک واکنش تکیه‌گاه، $M_{\\max}$ و $M_{\\text{mid}}$',
        titleEn: 'Guided Check: Separating Support Reaction, $M_{\\max}$, and $M_{\\text{mid}}$',
        contextFa:
          'تیر سادهٔ $L = 20\\;\\text{m}$ را با بار متمرکز $P = 100\\;\\text{kN}$ در موقعیت $x = 5\\;\\text{m}$ از تکیه‌گاه چپ $A$ در نظر بگیرید.',
        contextEn:
          'Consider the $L = 20\\;\\text{m}$ simple span carrying $P = 100\\;\\text{kN}$ at $x = 5\\;\\text{m}$ from left support $A$.',
        steps: [
          {
            id: 'f11_wt_s1_ra',
            promptFa: 'گام ۱: واکنش عمودی تکیه‌گاه چپ ($R_A$) در $x = 5\\;\\text{m}$ چند کیلونیوتن است؟',
            promptEn: 'Step 1: What is the left support vertical reaction $R_A$ (in kN) at $x = 5\\;\\text{m}$?',
            inputType: 'number',
            unit: 'kN',
            expectedNumber: 75,
            tolerance: 0.5,
            hintFa: 'از رابطهٔ بازوی لنگر حول تکیه‌گاه راست $B$ استفاده کنید: $R_A = P(L-x)/L$.',
            hintEn: 'Use moment equilibrium about right support $B$: $R_A = P(L-x)/L$.',
            simplerExampleFa: 'وقتی بار به $A$ سه‌برابر نزدیک‌تر از $B$ است ($5\\;\\text{m}$ در برابر $15\\;\\text{m}$)، تکیه‌گاه $A$ سه‌چهارم کل بار را می‌گیرد.',
            simplerExampleEn: 'Since the load is three times closer to $A$ ($5\\;\\text{m}$) than to $B$ ($15\\;\\text{m}$), $A$ carries three-quarters of $P$.',
            deeperNoteFa: 'در $x=0$ مقدار $R_A = 100\\;\\text{kN}$ و در $x=20\\;\\text{m}$ مقدار $R_A = 0$ است؛ نمودار خطی است.',
            deeperNoteEn: '$R_A$ decreases linearly from $100\\;\\text{kN}$ at $x=0$ to $0$ at $x=20\\;\\text{m}$.',
            remedialNoteFa: 'به بخش «تعادل لنگر» در آزمایش بالا برگرد و کامیون را روی $x=5\\;\\text{m}$ بگذار.',
            remedialNoteEn: 'Revisit the lever-arm equation and click checkpoint $x=5\\;\\text{m}$ in the lab above.',
            misconceptions: [
              {
                matchValue: 25,
                feedbackFa: 'عدد ۲۵ سهم تکیه‌گاه راست ($R_B$) است! جای بازوی لنگرها را برعکس گذاشتی: کامیون به $A$ نزدیک‌تر است پس $A$ سهم بزرگ‌تر یعنی $(20-5)/20$ را می‌گیرد.',
                feedbackEn: '$25\\;\\text{kN}$ is the right support reaction $R_B$! You swapped the lever arms: the truck is closer to $A$, so $A$ carries $(20-5)/20$ of the load.',
              },
              {
                matchValue: 50,
                feedbackFa: '۵۰ کیلونیوتن فقط وقتی رخ می‌دهد که کامیون دقیقاً وسط پل ($x=10\\;\\text{m}$) باشد. اینجا کامیون در $x=5\\;\\text{m}$ و نزدیک‌تر به چپ است.',
                feedbackEn: '$50\\;\\text{kN}$ occurs only at midspan ($x=10\\;\\text{m}$). Here the truck is at $x=5\\;\\text{m}$, closer to support $A$.',
              },
            ],
            solutionFa: '$R_A = 100 \\times (20 - 5) / 20 = 75\\;\\text{kN}$ و $R_B = 25\\;\\text{kN}$.',
            solutionEn: '$R_A = 100 \\times (20 - 5) / 20 = 75\\;\\text{kN}$, leaving $R_B = 25\\;\\text{kN}$.',
            solutionLatex: 'R_A = \\frac{100\\,(20 - 5)}{20} = 75\\;\\text{kN}',
          },
          {
            id: 'f11_wt_s2_mmid',
            promptFa: 'گام ۲: در همان لحظه ($x = 5\\;\\text{m}$)، لنگر خمشی در «مقطع ثابت وسط دهانه» ($s = 10\\;\\text{m}$) چند $\\text{kN\\cdot m}$ است؟',
            promptEn: 'Step 2: At the same load position ($x = 5\\;\\text{m}$), what is the bending moment at the fixed midspan section ($s = 10\\;\\text{m}$), in $\\text{kN\\cdot m}$?',
            inputType: 'number',
            unit: 'kN·m',
            expectedNumber: 250,
            tolerance: 1,
            hintFa: 'تیر را در وسط ($s=10\\;\\text{m}$) ببر و به نیمهٔ راست نگاه کن؛ در نیمهٔ راست هیچ بار متمرکزی نیست و فقط $R_B = 25\\;\\text{kN}$ در فاصلهٔ $10\\;\\text{m}$ اثر دارد.',
            hintEn: 'Cut the beam at midspan ($s=10\\;\\text{m}$) and look at the unloaded right half: only $R_B = 25\\;\\text{kN}$ acts at arm $10\\;\\text{m}$.',
            simplerExampleFa: 'مقطع وسط را با $M_{\\text{mid}} = P\\min(x, L-x)/2 = 100 \\times 5 / 2$ هم می‌توان مستقیم حساب کرد.',
            simplerExampleEn: 'You can also use the closed form $M_{\\text{mid}} = P\\min(x, L-x)/2 = 100 \\times 5 / 2$.',
            deeperNoteFa: 'دقت کن که در همین لحظه بیشینه لنگر تیر زیر بار ($x=5\\;\\text{m}$) برابر $375\\;\\text{kN\\cdot m}$ است که بزرگ‌تر از $M_{\\text{mid}}=250$ است!',
            deeperNoteEn: 'Notice that peak moment under the load ($375\\;\\text{kN\\cdot m}$) is larger than fixed midspan moment ($250\\;\\text{kN\\cdot m}$)!',
            remedialNoteFa: 'در نمودار لنگر خمشی آزمایش بالا، نقطهٔ لوزی آبی ($M_{\\text{mid}}$) را با دایرهٔ بنفش ($M_{\\max}$) مقایسه کن.',
            remedialNoteEn: 'Compare the blue diamond ($M_{\\text{mid}}$) with the violet circle ($M_{\\max}$) on the moment diagram above.',
            misconceptions: [
              {
                matchValue: 375,
                feedbackFa: '۳۷۵ بیشینه لنگر زیر خود بار ($M_{\\max}$ در $s=5\\;\\text{m}$) است، نه لنگر در مقطع وسط دهانه ($s=10\\;\\text{m}$)! برای وسط دهانه، از سمت راست $R_B \\times 10$ را حساب کن.',
                feedbackEn: '$375\\;\\text{kN\\cdot m}$ is $M_{\\max}$ directly under the load ($s=5\\;\\text{m}$), not the fixed midspan cut ($s=10\\;\\text{m}$)! Compute $R_B \\times 10$ from the right half.',
              },
              {
                matchValue: 500,
                feedbackFa: '۵۰۰ لنگر وسط دهانه وقتی است که خود کامیون در وسط دهانه ($x=10\\;\\text{m}$) باشد، نه در $x=5\\;\\text{m}$.',
                feedbackEn: '$500\\;\\text{kN\\cdot m}$ occurs when the load itself is at midspan ($x=10\\;\\text{m}$), not at $x=5\\;\\text{m}$.',
              },
            ],
            solutionFa: 'از جسم آزاد نیمهٔ راست مقطع $s=10\\;\\text{m}$: $M_{\\text{mid}} = R_B \\times 10 = 25 \\times 10 = 250\\;\\text{kN\\cdot m}$.',
            solutionEn: 'From the right free body at $s=10\\;\\text{m}$: $M_{\\text{mid}} = R_B \\times 10 = 25 \\times 10 = 250\\;\\text{kN\\cdot m}$.',
            solutionLatex: 'M_{\\text{mid}} = R_B\\left(\\frac{L}{2}\\right) = 25 \\times 10 = 250\\;\\text{kN\\cdot m}',
          },
          {
            id: 'f11_wt_s3_typology',
            promptFa: 'گام ۳ (انتخاب سیستم): در کدام سیستم پل، کشش کابل‌های مایل درون خود عرشه به‌صورت فشار متعادل می‌شود و نیاز به بلوک مهاری کششی عظیم در زمین ساحلی ندارد؟',
            promptEn: 'Step 3 (System Choice): In which bridge system do inclined cable tension forces balance internally as deck compression without needing massive external ground anchor blocks?',
            inputType: 'choice',
            optionsFa: [
              'پل معلق کلاسیک (Suspension)',
              'پل ترکه‌ای / کابلی (Cable-Stayed)',
              'پل قوسی بدون مهار (Un-tied Arch)',
            ],
            optionsEn: [
              'Classic Suspension Bridge',
              'Cable-Stayed Bridge',
              'Un-tied Arch Bridge',
            ],
            correctIndex: 1,
            hintFa: 'به مسیر نیروی افقی در بخش «مقایسهٔ ۴ سیستم پل» بالا نگاه کن: کدام سیستم «خودمهار» است؟',
            hintEn: 'Check the horizontal force path in the 4-system comparison above: which system is self-anchored?',
            simplerExampleFa: 'در پل ترکه‌ای، کابل‌های چپ و راست دکل عرشه را از دو طرف به سمت دکل می‌فشارند و همدیگر را خنثی می‌کنند.',
            simplerExampleEn: 'In a cable-stayed bridge, opposing stays push the deck toward the pylon from both sides and cancel horizontally.',
            deeperNoteFa: 'به همین دلیل پل‌های ترکه‌ای در بسترهای ساحلی نرم که اجرای بلوک مهاری عظیم پل معلق دشوار است، بسیار محبوب‌اند.',
            deeperNoteEn: 'This self-anchored balance makes cable-stayed bridges especially attractive on soft coastal soils.',
            remedialNoteFa: 'در تب «مقایسهٔ ۴ سیستم پل» روی گزینهٔ «پل ترکه‌ای» و «پل معلق» بزن و تفاوت بلوک مهاری را ببین.',
            remedialNoteEn: 'Toggle between Cable-Stayed and Suspension in the typology viewer above to see the anchorage difference.',
            misconceptions: [
              {
                matchOptionIndex: 0,
                feedbackFa: 'پل معلق کلاسیک دقیقاً به دو بلوک مهاری عظیم در دو ساحل نیاز دارد تا کشش کابل اصلی را به زمین منتقل کند. به تب «مقایسهٔ ۴ سیستم پل» برگرد!',
                feedbackEn: 'Classic suspension bridges specifically require massive external anchor blocks on both banks to anchor main-cable tension. Revisit the typology comparison!',
              },
              {
                matchOptionIndex: 2,
                feedbackFa: 'پل قوسی بدون مهار رانش افقی فشاری به بیرون وارد می‌کند و نیازمند تکیه‌گاه‌های جانبی بسیار مقاوم (مثل دیوارهٔ سنگی دره) است.',
                feedbackEn: 'An un-tied arch pushes outward horizontally against its abutments, requiring strong lateral ground resistance such as rock walls.',
              },
            ],
            solutionFa:
              'پاسخ درست **پل ترکه‌ای/کابلی (Cable-Stayed)** است، زیرا مؤلفه‌های افقی کشش کابل‌ها درون عرشه به‌صورت فشار متوازن می‌شوند.',
            solutionEn:
              'The correct choice is **Cable-Stayed**, where horizontal tension components from opposing stays self-balance as axial compression in the deck.',
          },
        ],
      },
    ],
    tieredExercises: [
      {
        id: 'f11_quiz_br1',
        category: 'quiz',
        categoryFa: 'آزمونک مفهومی · واکنش در برابر لنگر',
        categoryEn: 'Concept Quiz · Reaction vs. Moment',
        questionFa:
          'کامیونی به وزن $100\\;\\text{kN}$ روی تیر سادهٔ $20\\;\\text{m}$ حرکت می‌کند. وقتی کامیون دقیقاً در $x = 15\\;\\text{m}$ از تکیه‌گاه چپ $A$ است، کدام گزینه درست است؟',
        questionEn:
          'A $100\\;\\text{kN}$ truck crosses a $20\\;\\text{m}$ simple span. When the truck is at $x = 15\\;\\text{m}$ from left support $A$, which statement is exact?',
        optionsFa: [
          'R_A = 75 kN، R_B = 25 kN و M_max = 500 kN·m',
          'R_A = 25 kN، R_B = 75 kN، M_max = 375 kN·m و M_mid = 250 kN·m',
          'R_A = 25 kN، R_B = 75 kN و M_max = M_mid = 375 kN·m',
          'R_A = 50 kN، R_B = 50 kN و M_mid = 250 kN·m',
        ],
        optionsEn: [
          'R_A = 75 kN, R_B = 25 kN, and M_max = 500 kN·m',
          'R_A = 25 kN, R_B = 75 kN, M_max = 375 kN·m, and M_mid = 250 kN·m',
          'R_A = 25 kN, R_B = 75 kN, and M_max = M_mid = 375 kN·m',
          'R_A = 50 kN, R_B = 50 kN, and M_mid = 250 kN·m',
        ],
        correctIndex: 1,
        solutionFa:
          'در $x = 15\\;\\text{m}$ کامیون به تکیه‌گاه راست $B$ نزدیک‌تر است، پس $R_B = 100(15/20) = 75\\;\\text{kN}$ و $R_A = 25\\;\\text{kN}$. بیشینه لنگر زیر بار برابر $M_{\\max} = 25 \\times 15 = 375\\;\\text{kN\\cdot m}$ و لنگر مقطع ثابت وسط دهانه برابر $M_{\\text{mid}} = R_A \\times 10 = 250\\;\\text{kN\\cdot m}$ است.',
        solutionEn:
          'At $x = 15\\;\\text{m}$ the load is closer to right support $B$, so $R_B = 75\\;\\text{kN}$ and $R_A = 25\\;\\text{kN}$. Peak moment under the load is $M_{\\max} = 25 \\times 15 = 375\\;\\text{kN\\cdot m}$, while fixed midspan moment is $M_{\\text{mid}} = R_A \\times 10 = 250\\;\\text{kN\\cdot m}$.',
        solutionLatex: 'R_A = 25\\;\\text{kN},\\; R_B = 75\\;\\text{kN},\\; M_{\\max} = 375\\;\\text{kN\\cdot m},\\; M_{\\text{mid}} = 250\\;\\text{kN\\cdot m}',
      },
      {
        id: 'f11_quiz_br2',
        category: 'quiz',
        categoryFa: 'آزمونک مفهومی · نقش اجزای پل',
        categoryEn: 'Concept Quiz · Bridge Component Role',
        questionFa:
          'اگر تکیه‌گاه‌های نئوپرن یا لغزشی (Bearings) یک پل بتنی بر اثر خوردگی یا گرفتگی قفل شوند، نخستین پیامد مستقیم آن چیست؟',
        questionEn:
          'If a bridge’s sliding or elastomeric bearings seize due to corrosion or debris, what is the immediate structural consequence?',
        optionsFa: [
          'انبساط و انقباض حرارتی عرشه مهار می‌شود و نیروهای افقی و خمشی ناخواسته به پایه‌ها و سر تیر وارد می‌شود',
          'وزن کامیون‌های عبوری به صفر کاهش می‌یابد',
          'فقط آسفالت رویه تغییر رنگ می‌دهد و هیچ نیروی سازه‌ای ایجاد نمی‌شود',
          'تیر ساده به پل معلق تبدیل می‌شود',
        ],
        optionsEn: [
          'Thermal expansion and contraction of the deck are restrained, inducing unintended horizontal and bending forces in piers and girders',
          'Traffic live loads drop to zero',
          'Only asphalt color changes with zero structural effect',
          'The simple span behaves like a suspension bridge',
        ],
        correctIndex: 0,
        solutionFa:
          'تکیه‌گاه پل علاوه بر انتقال بار عمودی، وظیفهٔ آزاد گذاشتن تغییرطول حرارتی و دوران سر تیر را دارد؛ قفل‌شدن آن مسیر آزاد انبساط را می‌بندد و تنش‌های حرارتی سنگین به پایه‌ها و روبنا تحمیل می‌کند.',
        solutionEn:
          'Bearings transmit reactions while allowing controlled thermal movement and end rotation; locking them restrains thermal expansion and forces heavy unintended thrust into piers and girders.',
      },
    ],
    crossFacultyLinks: [
      {
        facultyId: 'fac01',
        lessonId: 'f1_equilibrium',
        labelFa: 'تعادل اجسام صلب و واکنش‌های تکیه‌گاهی (استاتیک)',
        labelEn: 'Rigid-Body Equilibrium & Support Reactions (Statics)',
        relationFa: 'پیش‌نیاز مستقیم برای نوشتن معادلات $\\sum F_y = 0$ و $\\sum M = 0$ در تیر پل',
        relationEn: 'Direct prerequisite for writing $\\sum F_y = 0$ and $\\sum M = 0$ on bridge spans',
        direction: 'prerequisite',
      },
      {
        facultyId: 'fac02',
        lessonId: 'f2_influence_lines',
        labelFa: 'خطوط تأثیر، مولر–برسلو و بارهای متحرک (تحلیل سازه)',
        labelEn: 'Influence Lines, Müller–Breslau & Moving Loads (Structural Analysis)',
        relationFa: 'تعمیم رسمی تحلیل بار متحرک تک‌بار و چندمحوره به خطوط تأثیر و تیرهای نامعین',
        relationEn: 'Formal generalization of moving loads to influence lines and continuous spans',
        direction: 'prerequisite',
      },
      {
        facultyId: 'fac05',
        lessonId: 'f5_prestressed',
        labelFa: 'بتن پیش‌تنیده و پس‌کشیده در پل‌های بتنی (دانشکده بتن)',
        labelEn: 'Prestressed & Post-Tensioned Concrete Bridges (Concrete Faculty)',
        relationFa: 'کاربرد مستقیم خمش و برش شاه‌تیر در طراحی عرشه و تیرهای پیش‌تنیدهٔ پل',
        relationEn: 'Direct application of girder flexure and shear to prestressed concrete bridge decks',
        direction: 'application',
      },
      {
        facultyId: 'fac06',
        lessonId: 'f6_plate_girder',
        labelFa: 'طراحی تیرورق‌های فولادی دهانه‌بلند (دانشکده فولاد)',
        labelEn: 'Long-Span Steel Plate Girders (Steel Faculty)',
        relationFa: 'طراحی مقطع شاه‌تیرهای فولادی پل در برابر خمش، برش و کمانش جان',
        relationEn: 'Proportioning steel bridge plate girders against bending, shear, and web buckling',
        direction: 'application',
      },
    ],
  },
};
