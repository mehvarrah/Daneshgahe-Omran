import type { StandardUniversityLesson } from '../../university_lessons_types';

/**
 * Faculty 11 (CE-990) · Phase 3 Standalone Lesson Promotion
 * Lesson: Underground Structures — Cut-and-Cover Urban Metro Station, Soil+Water Pressure,
 * Buoyancy/Floatation, Neighbor Settlement & Monitoring (CE-998)
 *
 * Distinct from rock tunneling (`f11_tunnels`, CE-993): soil excavations must NEVER
 * use Barton's Q-system.
 */
export const F11_UNDERGROUND_LESSON: StandardUniversityLesson = {
  subtopicId: 'f11_underground',
  facultyId: 'fac11',
  code: 'CE-998',
  titleFa: 'سازه‌های زیرزمینی در خاک: ایستگاه مترو با ساخت از سطح، فشار خاک و آب، شناوری و پایش نشست همسایه',
  titleEn: 'Underground Structures in Soil: Cut-and-Cover Metro Station, Soil+Water Thrust, Buoyancy & Neighbor Settlement',
  prerequisitesFa: [
    'تنش مؤثر و فشار آب منفذی (دانشکده ۳)',
    'گودبرداری شهری و دیوارهای نگهبان (دانشکده ۳)',
    'تحکیم و نشست خاک‌ها (دانشکده ۳)',
  ],
  prerequisitesEn: [
    'Effective stress & pore water pressure (Fac. 3)',
    'Urban deep excavations & retaining walls (Fac. 3)',
    'Soil consolidation & settlement (Fac. 3)',
  ],
  learningObjectivesFa: [
    'ترسیم مقطع و مراحل اجرای ایستگاه مترو به روش ساخت از سطح (Cut-and-Cover) با دیوار دیافراگمی، استرات‌های مهاربندی و باکس بتنی.',
    'تفکیک و محاسبهٔ فشار جانبی مؤثر خاک ($K_0/K_a$) از فشار هیدرواستاتیک آب ($u = \\gamma_w h_w$) و تحلیل اثر بالا آمدن تراز آب زیرزمینی.',
    'محاسبهٔ نیروی شناوری کف ($U$) و ضریب اطمینان شناوری ($FS_{\\text{buoy}}$) برای باکس خالی ایستگاه و طراحی راهکارهای ضدشناوری (شمع کششی یا بالاست).',
    'ارزیابی اثر گودبرداری و افت آب زیرزمینی بر نشست ساختمان همسایه، انتخاب ابزاردقیق پایش و پرهیز از تعمیم نادرست روش‌های طبقه‌بندی سنگ (Q) به خاک.',
  ],
  learningObjectivesEn: [
    'Outline the cut-and-cover metro station cross-section and construction sequence using diaphragm walls, multi-level struts, and concrete box slabs.',
    'Separate effective lateral earth pressure ($K_0/K_a$) from hydrostatic water pressure ($u = \\gamma_w h_w$) and quantify how rising groundwater increases total wall thrust.',
    'Compute base uplift force $U$ and buoyancy safety factor $FS_{\\text{buoy}}$ for an empty station box, sizing hold-down resistance when floatation governs.',
    'Assess excavation and dewatering settlement impacts on neighboring buildings, specify field instrumentation, and avoid extrapolating rock-mass Q-system ratings to soils.',
  ],
  introductionFa:
    '**سؤال آغازین:** یک ایستگاه مترو با عرض $18\\;\\text{m}$ و عمق حفاری $16\\;\\text{m}$ به روش ساخت از سطح (Cut-and-Cover) در وسط یک بافت شهری متراکم ساخته می‌شود. اگر تراز آب زیرزمینی از عمق $14\\;\\text{m}$ تا عمق $3\\;\\text{m}$ زیر سطح خیابان بالا بیاید، وزن مخصوص مؤثر خاک غوطه‌ور کمتر می‌شود ($\\gamma\' = 10.2 < 18.5\\;\\text{kN/m}^3$). به نظرت با بالا آمدن آب، **کل نیروی جانبی روی دیوار دیافراگمی کمتر می‌شود یا بیشتر؟** و آیا خود باکس بتنی خالی ایستگاه ممکن است مثل یک کشتی از زمین بلند شود (شناور شود)؟ در این درس با مقایسهٔ دقیق دو تراز آب به هر دو پرسش پاسخ عددی می‌دهیم.',
  introductionEn:
    '**Opening Question:** A $18\\;\\text{m}$-wide, $16\\;\\text{m}$-deep urban metro station is built by the cut-and-cover method next to existing mid-rise buildings. If the groundwater table rises from $z_w = 14\\;\\text{m}$ up to $z_w = 3\\;\\text{m}$, submerged soil unit weight drops ($\\gamma\' = 10.2 < 18.5\\;\\text{kN/m}^3$). Does **total lateral thrust on the diaphragm wall decrease or increase** — and can the empty concrete station box actually float like a ship hull? We compare both groundwater levels quantitatively below.',
  conceptualExplanationFa: [
    '**۱. چرا اینجا خاک است و نه توده‌سنگ؟ (مرز مطلق با درس CE-993):** بسیاری از ایستگاه‌های مترو، زیرگذرهای شهری، پارکینگ‌های عمیق و تصفیه‌خانه‌های مدفون در رسوبات آبرفتی (ماسه، لای و رس) ساخته می‌شوند. در خاک، هیچ «قوس سنگی خودنگهدار با درزه و RQD» وجود ندارد؛ بنابراین **روش طبقه‌بندی Q بارتون هرگز برای خاک معتبر نیست**. رفتار سازه را مکانیک خاک (اصل تنش مؤثر، آب زیرزمینی، تغییرشکل دیوار حائل و تحکیم) کنترل می‌کند.',
    '**۲. روش ساخت از سطح (Cut-and-Cover · بالا به پایین یا پایین به بالا):** در بافت شهری ابتدا دو **دیوار دیافراگمی بتنی (Diaphragm Wall)** یا شمع‌های متقاطع آب‌بند (Secant Piles) تا زیر تراز کف گود اجرا می‌شوند تا هم دیواره را نگه دارند و هم جلوی ورود آب را بگیرند. سپس هم‌زمان با خاک‌برداری لایه‌به‌لایه، **استرات‌های فولادی افقی (Struts)** یا سقف‌های دائمی (در روش Top-Down) برای مهار تغییرمکان دیوار نصب می‌شوند؛ پس از اجرای دال کف (Base Slab)، طبقهٔ میانی (Concourse) و سقف، روی ایستگاه خاک‌ریزی و خیابان بازگشایی می‌شود.',
    '**۳. فشار جانبی خاک + آب (چرا بالا آمدن آب، نیروی کل را جهش می‌دهد؟):** در دیوارهای دیافراگمی صلب و مهاربندی‌شده، تغییرمکان جانبی بسیار کوچک است؛ بنابراین فشار مؤثر خاک نزدیک حالت **سکون ($K_0 \\approx 1 - \\sin\\phi\'$)** است نه صرفاً محرک رانکین ($K_a$). وقتی تراز آب بالا می‌آید، تنش مؤثر خاک کمتر می‌شود ($\\sigma\'_h = K\\cdot\\sigma\'_v$)، اما فشار هیدرواستاتیک آب ($u = \\gamma_w h_w$) با **ضریب $1.0$** در همه جهت‌ها عمل می‌کند! چون $1.0 > K$ (مثلاً $1.0$ در برابر $0.50$)، جایگزینی خاک خشک با خاک اشباع + آب همواره **فشار کل روی دیوار را به‌شدت افزایش می‌دهد**.',
    '**۴. شناوری (Buoyancy / Uplift Floatation):** یک ایستگاه مترو فضای توخالی بسیار بزرگی دارد! اگر سطح آب زیرزمینی بالا باشد، فشار رو به بالای آب زیر دال کف ($U = \\gamma_w h_w B$) می‌تواند از مجموع وزن بتن باکس و خاک‌ریزی روی سقف بیشتر شود ($FS_{\\text{buoy}} < 1.0$) و کل سازه را به بالا بلند کند (پدیدهٔ شناورشدن ایستگاه‌ها و پارکینگ‌های زیرزمینی پس از قطع پمپاژ!). برای تأمین $FS_{\\text{buoy}} \\ge 1.15\\text{–}1.25$ در دورهٔ بهره‌برداری بدون نیاز به پمپاژ دائم، از ضخیم‌کردن دال کف (بالاست)، پاشنهٔ بیرونی (Toe-in)، **شمع‌های کششی (Tension Piles / Barrettes)** یا سوپاپ‌های فشارشکن کنترل‌شده استفاده می‌شود.',
    '**۵. اثر گودبرداری بر ساختمان همسایه و پایش نشست:** هر میلی‌متر حرکت افقی دیوار دیافراگمی به درون گود، یک حوضچهٔ نشست سطحی (Settlement Trough) پشت دیوار می‌سازد که اگر اختلاف نشست میان دو سوی ساختمان همسایه از آستانهٔ مجاز (معمولاً چرخش زاویه‌ای حدود $1/500$) فراتر رود، ترک‌خوردگی سازه‌ای و غیرسازه‌ای رخ می‌دهد. خطر پنهان‌تر در تراز آب بالا، **نشت آب از درز دیوار و افت سطح آب زیرزمینی (Drawdown)** است که در لایه‌های رسی باعث **نشست تحکیمی گسترده** تا ده‌ها متر دورتر از گود می‌شود! به همین دلیل پایش مداوم با **شیب‌سنج (Inclinometer)**، **پیزومتر (Piezometer)**، **نشانه‌گذارهای نشست سطحی** و **نیروسنج استرات (Strut Load Cell)** با سطوح هشدار (Alert / Action / Alarm) الزامی است.',
  ],
  conceptualExplanationEn: [
    '**1. Soil Is Not Jointed Rock (Strict Boundary with CE-993):** Urban metro stations, underpasses, and deep underground vaults are commonly excavated in alluvial soils (sand, silt, clay) that possess no rock-core $RQD$ or self-arching joints. **Never extrapolate Barton’s empirical Q-System to soil excavations**; behavior is governed by effective soil stress, groundwater hydrology, retaining-wall stiffness, and consolidation.',
    '**2. Cut-and-Cover Construction Sequence (Bottom-Up & Top-Down):** In dense cities, watertight concrete **diaphragm walls** or secant-pile walls are constructed first below excavation depth. Soil is excavated in stages while installing **multi-level steel struts** (or permanent slabs in top-down construction) to restrain inward wall deflection. Once the thick **base slab**, concourse slab, and roof slab are cast, backfill restores the street overhead.',
    '**3. Combined Lateral Earth + Water Pressure (Why Rising GWT Raises Total Thrust):** Stiff propped diaphragm walls undergo small movements, keeping effective earth pressure near the **at-rest state ($K_0 \\approx 1 - \\sin\\phi\'$)** rather than full Rankine active ($K_a$). When groundwater rises, effective soil weight drops ($\\gamma\' = \\gamma_{\\text{sat}} - \\gamma_w$), yet pore water pushes horizontally with a full **coefficient of $1.0$** ($u = \\gamma_w h_w$). Because $1.0 > K$, rising groundwater ALWAYS increases total lateral wall thrust substantially.',
    '**4. Uplift Buoyancy & Floatation Stability:** Because an underground station box encloses huge hollow air volume, high groundwater creates immense upward hydraulic uplift ($U = \\gamma_w h_w B$) beneath the base slab. If total downward deadweight (concrete box + roof soil cover) falls below $U$, the empty station can literally float ($FS_{\\text{buoy}} < 1.0$) when dewatering stops! Achieving permanent $FS_{\\text{buoy}} \\ge 1.15\\text{–}1.25$ requires base-slab thickening/ballast, cantilevered toe slabs, **tension piles/barrettes**, or engineered pressure-relief systems.',
    '**5. Neighboring Building Impact & Field Monitoring:** Inward diaphragm-wall deflection creates a ground surface settlement trough behind the wall; excessive differential tilt across an adjacent building (often checked against preliminary angular distortion guidance around $1/500$) causes cracking. Even more hazardous at high GWT is **groundwater drawdown** through leaky walls, which raises effective stress in surrounding clay layers and induces wide-area consolidation settlement. Continuous monitoring via **inclinometers**, **piezometers**, **optical settlement targets**, and **strut load cells** with predefined trigger thresholds is essential.',
  ],
  definitions: [
    {
      termFa: 'ساخت از سطح (Cut-and-Cover)',
      termEn: 'Cut-and-Cover Construction',
      defFa: 'روش اجرای سازه‌های زیرزمینی کم‌عمق تا نیمه‌عمیق در خاک با احداث دیوار نگهبان، گودبرداری از سطح زمین، اجرای باکس بتنی و بازپرکردن روی سقف.',
      defEn: 'Excavating from ground surface inside braced retaining walls, constructing the permanent concrete box, and backfilling over the roof slab.',
    },
    {
      termFa: 'دیوار دیافراگمی (Diaphragm Wall)',
      termEn: 'Concrete Diaphragm (Slurry) Wall',
      defFa: 'دیوار بتن‌آرمهٔ عمیق و صلب اجراشده در ترانشهٔ پرشده با دوغاب بنتونیت که هم بار خاک و آب را تحمل می‌کند و هم به عنوان پردهٔ آب‌بند عمل می‌کند.',
      defEn: 'Rigid cast-in-place reinforced concrete retaining and cutoff wall built under bentonite/polymer slurry prior to bulk excavation.',
    },
    {
      termFa: 'ضریب اطمینان شناوری ($FS_{\\text{buoy}}$)',
      termEn: 'Buoyancy / Floatation Safety Factor',
      defFa: 'نسبت مجموع بارهای مقاوم رو به پایین (وزن باکس + خاک روی سقف + مهارهای کششی) به کل نیروی بالابرندهٔ هیدرواستاتیک زیر کف سازه ($U = \\gamma_w h_w B$).',
      defEn: 'Ratio of downward stabilizing loads (box deadweight + roof cover + tension piles) to upward hydrostatic uplift ($U = \\gamma_w h_w B$).',
    },
    {
      termFa: 'شیب‌سنج و پیزومتر (Inclinometer & Piezometer)',
      termEn: 'Inclinometer & Piezometer',
      defFa: 'دو ابزار کلیدی پایش گود شهری: شیب‌سنج پروفیل جابه‌جایی افقی دیوار را در عمق ثبت می‌کند و پیزومتر افت یا افزایش فشار آب زیرزمینی پشت دیوار را پایش می‌نماید.',
      defEn: 'Core urban excavation instruments: inclinometers measure lateral wall deflection with depth, while piezometers track groundwater pore-pressure changes outside the cutoff wall.',
    },
  ],
  formulas: [
    {
      nameFa: 'تنش قائم مؤثر و فشار جانبی کل دیواره (خاک + آب)',
      nameEn: 'Effective Vertical Stress & Combined Lateral Wall Pressure',
      latex: '\\sigma\'_v(z) = q + \\gamma z_{\\text{dry}} + (\\gamma_{\\text{sat}} - \\gamma_w) z_{\\text{wet}}, \\qquad \\sigma_{h,\\text{tot}}(z) = K\\,\\sigma\'_v(z) + \\gamma_w z_{\\text{wet}}',
      symbolsFa: '$K = K_0 = 1 - \\sin\\phi\'$ برای دیوار دیافراگمی صلب (یا $K_a = \\tan^2(45^\\circ - \\phi\'/2)$ برای حالت محرک)، $q$: سربار سطحی ($\\text{kPa}$)، $\\gamma_w = 9.81\\;\\text{kN/m}^3$.',
      symbolsEn: '$K = K_0 = 1 - \\sin\\phi\'$ for stiff propped walls (or Rankine $K_a = \\tan^2(45^\\circ - \\phi\'/2)$), $q$: surface surcharge ($\\text{kPa}$), $\\gamma_w = 9.81\\;\\text{kN/m}^3$.',
    },
    {
      nameFa: 'نیروی جانبی کل دیوار و سهم آب هیدرواستاتیک',
      nameEn: 'Total Lateral Wall Thrust & Hydrostatic Water Share',
      latex: 'P_{\\text{tot}} = P\'_{\\text{soil}} + P_w = \\int_0^H K\\,\\sigma\'_v(z)\\,dz + \\frac{1}{2}\\gamma_w h_w^2',
      symbolsFa: '$h_w = \\max(0, H - z_w)$: ارتفاع ستون آب بالای تراز کف گود ($\\text{m}$)، $P_{\\text{tot}}$: کل نیروی جانبی بر واحد متر طول دیوار ($\\text{kN/m}$).',
      symbolsEn: '$h_w = \\max(0, H - z_w)$: water head above excavation base (m); $P_{\\text{tot}}$: total horizontal thrust per meter run of wall ($\\text{kN/m}$).',
    },
    {
      nameFa: 'کنترل پایداری در برابر شناوری (Uplift Floatation Check)',
      nameEn: 'Station Box Buoyancy / Floatation Check',
      latex: 'U = \\gamma_w\\,h_w\\,B, \\qquad FS_{\\text{buoy}} = \\frac{W_{\\text{box}} + W_{\\text{cover}} + R_{\\text{anchor}}}{U}',
      symbolsFa: '$B$: عرض بیرونی باکس ایستگاه ($\\text{m}$)، $W_{\\text{box}}$: وزن بتن سازه، $W_{\\text{cover}}$: وزن خاک روی سقف، $R_{\\text{anchor}}$: ظرفیت شمع‌های کششی یا بالاست ($\\text{kN/m}$).',
      symbolsEn: '$B$: outer station box width (m), $W_{\\text{box}}$: structural deadweight, $W_{\\text{cover}}$: roof soil cover weight, $R_{\\text{anchor}}$: tension-pile/ballast hold-down ($\\text{kN/m}$).',
    },
  ],
  units: [
    { quantityFa: 'فشار جانبی و آب منفذی ($\\sigma\'_h, u$)', quantityEn: 'Lateral Soil & Pore Pressure', siUnit: 'kPa', noteFa: 'در عمق ۱۶ متر به حدود ۱۵۰ تا ۲۴۰ کیلوپاسکال می‌رسد', noteEn: 'Reaches ~150–240 kPa at 16 m depth' },
    { quantityFa: 'نیروی جانبی و شناوری ($P_{\\text{tot}}, U$)', quantityEn: 'Wall Thrust & Base Uplift', siUnit: 'kN/m', noteFa: 'به ازای هر متر طول ایستگاه محاسبه می‌شود', noteEn: 'Evaluated per linear meter along station axis' },
    { quantityFa: 'نشست سطحی همسایه ($\\delta_v$)', quantityEn: 'Ground Surface Settlement', siUnit: 'mm', noteFa: 'در دیوار دیافراگمی صلب معمولاً حدود ۰.۱۵٪ تا ۰.۳۰٪ عمق گود', noteEn: 'Typically ~0.15%–0.30% of depth H for stiff diaphragm walls' },
  ],
  workedExample: {
    titleFa: 'مقایسهٔ دو تراز آب زیرزمینی روی ایستگاه متروی ۱۶ متری (ساخت از سطح در خاک آبرفتی)',
    titleEn: 'Two-Groundwater-Level Audit of a 16 m Cut-and-Cover Urban Metro Station in Alluvial Soil',
    givenFa:
      '**مدل، محورها و شرایط مرزی:** یک ایستگاه مترو با روش ساخت از سطح به عمق $H = 16\\;\\text{m}$، عرض بیرونی باکس $B = 18\\;\\text{m}$ و پوشش خاک روی سقف $z_{\\text{cover}} = 2.5\\;\\text{m}$ در خاک آبرفتی با $\\gamma = 18.5\\;\\text{kN/m}^3$، $\\gamma_{\\text{sat}} = 20.0\\;\\text{kN/m}^3$، $\\phi\' = 30^\\circ$ و سربار خیابان $q = 20\\;\\text{kPa}$ اجرا می‌شود. دیوار دیافراگمی صلب و مهاربندی‌شده است ($K_0 = 1 - \\sin 30^\\circ = 0.50$). وزن بتن باکس خالی $W_{\\text{box}} = 1050\\;\\text{kN/m}$ است. جهت مثبت عمق $z$ رو به پایین از سطح خیابان، جهت مثبت نیروی جانبی به سمت گود و جهت مثبت شناوری رو به بالا است. دو حالت **تراز آب پایین ($z_w = 14\\;\\text{m}$)** و **تراز آب بالا ($z_w = 3\\;\\text{m}$)** را از نظر نیروی جانبی دیواره و ایمنی شناوری مقایسه کنید.',
    givenEn:
      '**Model, Axes & BCs:** A cut-and-cover metro station ($H = 16\\;\\text{m}$, outer width $B = 18\\;\\text{m}$, roof backfill cover $z_{\\text{cover}} = 2.5\\;\\text{m}$) is excavated in alluvial soil ($\\gamma = 18.5\\;\\text{kN/m}^3$, $\\gamma_{\\text{sat}} = 20.0\\;\\text{kN/m}^3$, $\\phi\' = 30^\\circ$, street surcharge $q = 20\\;\\text{kPa}$). Stiff braced diaphragm walls mobilize at-rest pressure ($K_0 = 1 - \\sin 30^\\circ = 0.50$). Empty box concrete weight is $W_{\\text{box}} = 1050\\;\\text{kN/m}$. Compare **Low GWT ($z_w = 14\\;\\text{m}$)** vs. **High GWT ($z_w = 3\\;\\text{m}$)** for wall thrust and buoyancy floatation.',
    steps: [
      {
        fa: '۱. وزن مخصوص غوطه‌ور خاک و وزن مقاوم رو به پایین ایستگاه (در هر دو تراز، خاک روی سقف بالای آب است چون $z_w \\ge 3\\;\\text{m} > 2.5\\;\\text{m}$):',
        en: '1. Submerged unit weight and total downward stabilizing weight (roof cover remains above GWT in both cases since $z_w \\ge 3\\;\\text{m} > 2.5\\;\\text{m}$):',
        latex: '\\gamma\' = 20.0 - 9.81 = 10.19\\;\\text{kN/m}^3, \\qquad W_{\\text{cover}} = 2.5(18.5)(18) = 832.5\\;\\text{kN/m}, \\qquad W_{\\text{tot}} = 1050 + 832.5 = 1882.5\\;\\text{kN/m}',
      },
      {
        fa: '۲. حالت الف — تراز آب پایین ($z_w = 14\\;\\text{m} \\implies h_w = 2\\;\\text{m}$): فشارهای مؤثر $\\sigma\'_h(0)=10.0$، $\\sigma\'_h(14)=139.5$، $\\sigma\'_h(16)=149.69\\;\\text{kPa}$ و آب $u(16)=19.62\\;\\text{kPa}$:',
        en: '2. Case A — Low GWT ($z_w = 14\\;\\text{m} \\implies h_w = 2\\;\\text{m}$): effective stresses $\\sigma\'_h(0)=10.0$, $\\sigma\'_h(14)=139.5$, $\\sigma\'_h(16)=149.69\\;\\text{kPa}$, pore pressure $u(16)=19.62\\;\\text{kPa}$:',
        latex: 'P\'_{\\text{soil}} = \\frac{10 + 139.5}{2}(14) + \\frac{139.5 + 149.69}{2}(2) = 1335.7\\;\\text{kN/m},\\quad P_w = \\frac{1}{2}(9.81)(2)^2 = 19.6\\;\\text{kN/m} \\implies P_{\\text{tot}} = 1355.3\\;\\text{kN/m}',
      },
      {
        fa: '۳. کنترل شناوری حالت الف (تراز آب پایین):',
        en: '3. Buoyancy check for Case A (Low GWT):',
        latex: 'U_{\\text{low}} = 9.81(2)(18) = 353.2\\;\\text{kN/m} \\implies FS_{\\text{buoy,low}} = \\frac{1882.5}{353.2} = 5.33 \\gg 1.20\\;(\\text{ایمن})',
      },
      {
        fa: '۴. حالت ب — تراز آب بالا ($z_w = 3\\;\\text{m} \\implies h_w = 13\\;\\text{m}$): فشارهای مؤثر $\\sigma\'_h(0)=10.0$، $\\sigma\'_h(3)=37.75$، $\\sigma\'_h(16)=103.99\\;\\text{kPa}$ و آب $u(16)=127.53\\;\\text{kPa}$:',
        en: '4. Case B — High GWT ($z_w = 3\\;\\text{m} \\implies h_w = 13\\;\\text{m}$): effective stresses $\\sigma\'_h(0)=10.0$, $\\sigma\'_h(3)=37.75$, $\\sigma\'_h(16)=103.99\\;\\text{kPa}$, pore pressure $u(16)=127.53\\;\\text{kPa}$:',
        latex: 'P\'_{\\text{soil}} = \\frac{10 + 37.75}{2}(3) + \\frac{37.75 + 103.99}{2}(13) = 992.9\\;\\text{kN/m},\\quad P_w = \\frac{1}{2}(9.81)(13)^2 = 828.9\\;\\text{kN/m} \\implies P_{\\text{tot}} = 1821.8\\;\\text{kN/m}',
      },
      {
        fa: '۵. کنترل شناوری حالت ب (تراز آب بالا) و کنترل حدی: در $z_w = 3\\;\\text{m}$، سهم آب به $45.5\\%$ کل نیروی دیوار می‌رسد و نیروی بالابرنده از کل وزن ایستگاه بیشتر می‌شود!',
        en: '5. Buoyancy check for Case B (High GWT) & limit check: at $z_w = 3\\;\\text{m}$, hydrostatic water carries $45.5\\%$ of total wall thrust and base uplift exceeds total station weight!',
        latex: 'U_{\\text{high}} = 9.81(13)(18) = 2295.5\\;\\text{kN/m} \\implies FS_{\\text{buoy,high}} = \\frac{1882.5}{2295.5} = 0.82 < 1.00\\;(\\text{شناوری!})',
      },
    ],
    answerFa:
      'بالا آمدن تراز آب از $14\\;\\text{m}$ به $3\\;\\text{m}$ هم کل نیروی جانبی دیواره را **$+34.4\\%$** بالا می‌برد (از $1355.3$ به $1821.8\\;\\text{kN/m}$، که $828.9\\;\\text{kN/m}$ آن صرفاً فشار آب است) و هم ضریب اطمینان شناوری را از $5.33$ به **$0.82$** می‌رساند؛ یعنی ایستگاه خالی بدون شمع‌های کششی یا افزایش ضخامت دال کف (حداقل $+872\\;\\text{kN/m}$ نیروی مقاوم اضافی برای $FS = 1.20$) شناور خواهد شد!',
    answerEn:
      'Raising GWT from $14\\;\\text{m}$ to $3\\;\\text{m}$ jumps total lateral wall thrust by **$+34.4\\%$** ($1355.3 \\to 1821.8\\;\\text{kN/m}$, with water alone at $828.9\\;\\text{kN/m}$) and drops buoyancy safety factor from $5.33$ to **$0.82 < 1.0$** — the empty station will float unless at least $+872\\;\\text{kN/m}$ of tension-pile hold-down or extra ballast is provided for $FS = 1.20$.',
  },
  diagramType: 'spec_tunnel_qsys',
  diagramCaptionFa: 'مقطع شماتیک سازهٔ زیرزمینی؛ برای مقطع تعاملی ایستگاه مترو، دو تراز آب و پروفیل نشست همسایه از استودیوی تعاملی بالای همین درس استفاده کنید.',
  diagramCaptionEn: 'Schematic underground section; use the embedded Cut-and-Cover Metro Station interactive studio in this lesson to compare two groundwater levels and neighbor settlement.',
  commonMistakesFa: [
    'تصور اینکه غوطه‌ورشدن خاک (کاهش $\\gamma$ به $\\gamma\'$) نیروی کل جانبی روی دیوار گود را کاهش می‌دهد (فراموشی فشار هیدرواستاتیک آب با ضریب $1.0$).',
    'استفاده از سیستم طبقه‌بندی سنگ (Q بارتون یا RMR) برای گودبرداری‌ها و ایستگاه‌های زیرزمینی در خاک آبرفتی.',
    'کنترل شناوری با در نظر گرفتن وزن قطار و مسافران به جای وضعیت بحرانی «باکس خالی پس از قطع پمپاژ موقت».',
    'پمپاژ و زهکشی آب داخل گود بدون پردهٔ آب‌بند عمیق و غفلت از نشست تحکیمی ساختمان‌های همسایه بر اثر افت سطح آب.',
  ],
  commonMistakesEn: [
    'Assuming soil submergence ($\\gamma\' < \\gamma$) lowers total lateral wall thrust while forgetting hydrostatic water acts with coefficient $1.0$.',
    'Applying rock-mass classification ratings (Barton Q or RMR) to cut-and-cover excavations in alluvial soil.',
    'Counting live train/passenger loads in uplift checks instead of the critical empty-box state after dewatering ceases.',
    'Pumping groundwater without a deep cutoff wall and overlooking wide-area consolidation settlement of neighboring buildings.',
  ],
  practicalNotesFa: [
    'در گودبرداری‌های شهری کنار ساختمان‌های قدیمی، پیش از شروع کار باید **گزارش وضعیت موجود (Pre-Condition Survey)**، پایش پیوستهٔ شیب‌سنج دیوار و پیزومتر پشت دیوار در برنامهٔ نظارت ثبت شود.',
    'این درس به عمد به حالت `tunnel_rock_support` (سیستم Q سنگ) متصل نشده است تا مرز میان مکانیک سنگ و سازه‌های زیرزمینی خاکی حفظ شود؛ تمام آزمایش‌های دو تراز آب، شناوری و نشست مستقیماً در استودیوی همین درس قابل اجرا هستند.',
  ],
  practicalNotesEn: [
    'Before excavating next to existing urban buildings, document a pre-condition survey and establish inclinometer, piezometer, and settlement trigger thresholds (Alert/Action/Alarm).',
    'This lesson intentionally does NOT link to `tunnel_rock_support` (rock Q-system) to preserve the soil-vs-rock boundary; all two-GWT lateral thrust, buoyancy, and settlement experiments run directly inside this lesson’s embedded studio.',
  ],
  exercises: [
    {
      id: 'f11_ex_ug_behavior',
      questionFa:
        '۱. (فهم رفتار — اثر فیزیکی بالا آمدن آب): از نظر فیزیکی توضیح دهید چرا با بالا آمدن آب زیرزمینی در پشت دیوار دیافراگمی ($K_0 = 0.50$)، با آنکه تنش مؤثر خاک کم می‌شود، کل نیروی افقی وارد بر دیوار زیاد می‌شود؟ آیا این نتیجه برای دیوار با فشار محرک ($K_a = 0.33$) شدیدتر است یا خفیف‌تر؟',
      questionEn:
        '1. (Behavioral — Rising GWT Mechanism): Explain physically why a rising groundwater table increases total horizontal thrust on a diaphragm wall ($K_0 = 0.50$) even though effective soil stress decreases. Is this jump even stronger or weaker in the active state ($K_a = 0.33$)?',
      solutionFa:
        'هر یک متر خاک که زیر آب می‌رود، در تنش مؤثر قائم به اندازهٔ $\\gamma_w = 9.81\\;\\text{kN/m}^3$ سبک‌تر می‌شود، بنابراین فشار افقی خاک به اندازهٔ $K\\cdot\\gamma_w$ کم می‌شود؛ اما هم‌زمان آب با شیب $1.0\\cdot\\gamma_w$ به دیوار فشار می‌آورد. برآیند خالص افزایش شیب فشار برابر $(1 - K)\\gamma_w > 0$ است! در حالت محرک ($K_a = 0.33$)، عامل $(1 - K_a) = 0.67$ از $(1 - K_0) = 0.50$ بزرگ‌تر است؛ پس جهش درصدی نیروی دیوار بر اثر بالا آمدن آب حتی شدیدتر هم می‌شود.',
      solutionEn:
        'Submerging soil reduces effective vertical gradient by $\\gamma_w$, cutting horizontal effective stress gradient by $K\\gamma_w$, while hydrostatic water adds $+1.0\\gamma_w$. The net horizontal pressure gradient rises by $(1 - K)\\gamma_w > 0$. In the active state ($K_a = 0.33$), $(1 - K_a) = 0.67 > 0.50$, making the relative surge in total thrust even steeper.',
      solutionLatex: '\\Delta\\left(\\frac{d\\sigma_{h,\\text{tot}}}{dz}\\right) = (1 - K)\\gamma_w + K(\\gamma_{\\text{sat}} - \\gamma) > 0',
    },
    {
      id: 'f11_ex_ug_numeric',
      questionFa:
        '۲. (محاسبه — طراحی مهار ضدشناوری): در حالت تراز آب بالا ($z_w = 3\\;\\text{m}$) از مثال ایستگاه مترو ($U = 2295.5\\;\\text{kN/m}$، $W_{\\text{tot}} = 1882.5\\;\\text{kN/m}$)، الف) چه مقدار نیروی مقاوم اضافی ($R_{\\text{anchor}}$ بر حسب $\\text{kN/m}$) برای رسیدن به $FS_{\\text{buoy}} = 1.20$ لازم است؟ ب) اگر به‌جای شمع کششی بخواهیم این کمبود را صرفاً با افزایش ضخامت دال کف بتنی ($\\gamma_c = 24\\;\\text{kN/m}^3$، عرض $B = 18\\;\\text{m}$) جبران کنیم، دال کف باید حدود چند متر ضخیم‌تر شود (با فرض ثابت ماندن تراز کف گود)؟',
      questionEn:
        '2. (Numerical — Anti-Buoyancy Sizing): For the High GWT case ($z_w = 3\\;\\text{m}$, $U = 2295.5\\;\\text{kN/m}$, $W_{\\text{tot}} = 1882.5\\;\\text{kN/m}$): (a) what additional downward hold-down $R_{\\text{anchor}}$ (kN/m) is needed to achieve $FS_{\\text{buoy}} = 1.20$? (b) If supplied purely by thickening the concrete base slab internally ($\\gamma_c = 24\\;\\text{kN/m}^3$, $B = 18\\;\\text{m}$, constant excavation depth), how much extra slab thickness $\\Delta t$ is required?',
      solutionFa:
        'الف) نیروی مقاوم کل مورد نیاز برابر $1.20 \\times 2295.54 = 2754.65\\;\\text{kN/m}$ است؛ پس کمبود برابر $2754.65 - 1882.50 = 872.1\\;\\text{kN/m}$ می‌شود. ب) هر ۱ متر افزایش ضخامت داخلی دال بتن مسلح وزنی برابر $24 \\times 18 = 432\\;\\text{kN/m}$ اضافه می‌کند؛ بنابراین $\\Delta t = 872.1 / 432 = 2.02\\;\\text{m}$ ضخامت اضافی بتن لازم است (اگر به سمت پایین حفر شود، افزایش $h_w$ نیز دوباره $U$ را بالا می‌برد!). به همین دلیل در تراز آب بالا اغلب **شمع‌های کششی** بسیار اقتصادی‌تر از ضخیم‌کردن صرف دال کف‌اند.',
      solutionEn:
        '(a) Required stabilizing load is $1.20 \\times 2295.54 = 2754.65\\;\\text{kN/m}$, leaving a deficit of $R_{\\text{anchor}} = 872.1\\;\\text{kN/m}$. (b) Each $1\\;\\text{m}$ of internal concrete slab adds $24 \\times 18 = 432\\;\\text{kN/m}$, requiring $\\Delta t = 872.1 / 432 = 2.02\\;\\text{m}$ of extra concrete (deepening downward would even increase $h_w$ and $U$ further!). Hence tension piles/barrettes are commonly preferred at high GWT.',
      solutionLatex: 'R_{\\text{anchor}} = 1.20(2295.54) - 1882.5 = 872.1\\;\\text{kN/m}, \\qquad \\Delta t = \\frac{872.1}{24 \\times 18} = 2.02\\;\\text{m}',
    },
    {
      id: 'f11_ex_ug_critique',
      questionFa:
        '۳. (نقد مدل و تصمیم اجرایی): پیمانکار یک ایستگاه مترو در خاک رسی–ماسه‌ای با تراز آب $z_w = 3\\;\\text{m}$ پیشنهاد می‌دهد برای حذف ریسک شناوری و ارزان‌شدن دیوار، به‌جای دیوار دیافراگمی آب‌بند از دیوار سپری کوتاه و پمپاژ پیوستهٔ آب (Dewatering) داخل گود استفاده کند. از نظر اثر بر ساختمان همسایه و دوام بهره‌برداری، این پیشنهاد چه خطراتی دارد؟',
      questionEn:
        '3. (Model & Design Critique): For a metro station in sandy clay with $z_w = 3\\;\\text{m}$, a contractor proposes replacing the deep watertight diaphragm wall with a shorter flexible sheet-pile wall plus continuous interior dewatering to eliminate uplift. What severe risks does this create for neighboring buildings and long-term operation?',
      solutionFa:
        'اولاً دیوار سپری انعطاف‌پذیرتر تغییرمکان جانبی و نشست سطحی پشت گود را بیش از ۲ برابر می‌کند (تشدید ترک‌خوردگی ساختمان همسایه). ثانیاً پمپاژ آب بدون پردهٔ آب‌بند، سطح آب زیرزمینی را در بیرون گود پایین می‌کشد (Drawdown)، تنش مؤثر خاک زیر پی همسایه‌ها را بالا می‌برد و موجب **نشست تحکیمی گسترده** در لایه‌های رسی می‌شود. ثالثاً اتکا به پمپاژ دائمی در عمر ۵۰ تا ۱۰۰ سالهٔ ایستگاه، با هر قطعی برق یا خرابی پمپ کل ایستگاه را در معرض شناوری قرار می‌دهد.',
      solutionEn:
        'First, flexible sheet piling more than doubles wall deflection and ground settlement behind the excavation. Second, pumping without a deep hydraulic cutoff causes external groundwater drawdown, increasing effective stress beneath neighboring foundations and triggering regional clay consolidation settlement. Third, relying on continuous pumping over a 50–100 year station lifespan exposes the box to floatation if pumps fail.',
    },
  ],
  summaryFa:
    'در سازه‌های زیرزمینی خاکی (مانند ایستگاه مترو با ساخت از سطح)، آب زیرزمینی دو اثر تعیین‌کننده دارد: افزایش شدید نیروی جانبی دیوار (چون آب با ضریب ۱.۰ فشار می‌آورد) و ایجاد نیروی بالابرندهٔ شناوری زیر کف ایستگاه. حفاظت از ساختمان‌های همسایه نیازمند دیوار آب‌بند صلب، جلوگیری از افت آب بیرون گود و پایش پیوسته با شیب‌سنج و پیزومتر است — و روش‌های طبقه‌بندی سنگ (Q) در اینجا هیچ اعتباری ندارند.',
  summaryEn:
    'In soil underground structures (cut-and-cover metro stations), groundwater dominates both lateral wall thrust (acting at $K_w = 1.0$) and empty-box uplift buoyancy. Protecting adjacent urban buildings requires stiff watertight walls, avoiding external drawdown, and continuous inclinometer/piezometer monitoring — never rock-mass Q-system extrapolation.',
  references: [
    'Clough, G. W., & O’Rourke, T. D. (1990). Construction Induced Movements of In Situ Walls. ASCE Design and Performance of Earth Retaining Structures.',
    'Peck, R. B. (1969). Deep Excavations and Tunneling in Soft Ground. 7th ICSMFE State-of-the-Art Volume.',
    'FHWA (2009). Technical Manual for Design and Construction of Road Tunnels — Cut-and-Cover Tunnels Chapter.',
  ],
  academicExt: {
    lastReviewedDate: '2026-12-20',
    interactiveSandboxType: 'special_underground_station_lab',
    standardDisclaimerFa:
      'تحلیل فشار جانبی، شناوری و بازه‌های نشست سطحی این درس برای آموزش و مقایسهٔ مقدماتی دو تراز آب است؛ طراحی اجرایی ایستگاه مترو نیازمند آزمایش‌های ژئوتکنیک کارگاهی، تحلیل اندرکنش خاک–سازه (FEM دو و سه‌بعدی)، تحلیل جریان نشت و برنامهٔ کامل ابزاردقیق است.',
    standardDisclaimerEn:
      'Lateral pressure, buoyancy, and preliminary settlement bands in this lesson are educational; final urban metro station design requires site-specific geotechnical investigation, 2D/3D soil–structure FEM, seepage modeling, and an engineered instrumentation plan.',
    beforeYouStartPrereqs: [
      {
        id: 'f11_ug_pre1',
        conceptFa: 'تنش کل، فشار آب منفذی و تنش مؤثر',
        conceptEn: 'Total Stress, Pore Pressure & Effective Stress',
        quickCheckFa: 'در خاک اشباع با $\\gamma_{\\text{sat}} = 20\\;\\text{kN/m}^3$، وزن مخصوص مؤثر (غوطه‌ور) $\\gamma\'$ تقریباً چقدر است؟',
        quickCheckEn: 'In saturated soil with $\\gamma_{\\text{sat}} = 20\\;\\text{kN/m}^3$, what is the approximate buoyant unit weight $\\gamma\'$?',
        remedialTitleFa: 'مرور سریع $\\gamma\' = \\gamma_{\\text{sat}} - \\gamma_w$',
        remedialTitleEn: 'Quick Refresher on $\\gamma\' = \\gamma_{\\text{sat}} - \\gamma_w$',
        remedialBodyFa:
          'مطابق اصل ترزاقی $\\sigma\'_v = \\sigma_v - u$، زیر سطح آب وزن مؤثر خاک برابر $\\gamma\' = 20 - 9.81 = 10.19\\;\\text{kN/m}^3$ است، ولی فشار آب $u = 9.81\\,h_w$ به‌صورت جداگانه با ضریب ۱.۰ به دیوار و زیر کف سازه وارد می‌شود.',
        remedialBodyEn:
          'By Terzaghi’s principle $\\sigma\'_v = \\sigma_v - u$, buoyant soil weight is $\\gamma\' = 20 - 9.81 = 10.19\\;\\text{kN/m}^3$, while hydrostatic water pressure $u = 9.81\\,h_w$ acts separately at coefficient $1.0$ on walls and beneath the base slab.',
      },
      {
        id: 'f11_ug_pre2',
        conceptFa: 'فشار خاک در حالت سکون ($K_0$) در برابر محرک ($K_a$)',
        conceptEn: 'At-Rest ($K_0$) vs. Active ($K_a$) Earth Pressure',
        quickCheckFa: 'چرا برای دیوار دیافراگمی مهاربندی‌شده در کنار ساختمان‌های حساس معمولاً $K_0$ به‌جای $K_a$ ملاک بررسی قرار می‌گیرد؟',
        quickCheckEn: 'Why is $K_0$ rather than $K_a$ often used for stiff braced diaphragm walls next to sensitive buildings?',
        remedialTitleFa: 'رابطهٔ حرکت دیوار و ضریب فشار خاک',
        remedialTitleEn: 'Wall Movement vs. Earth Pressure Coefficient',
        remedialBodyFa:
          'رسیدن به حالت محرک ($K_a$) نیازمند جابه‌جایی افقی کافی دیوار به سمت گود است؛ در گود شهری که مهاربندی صلب جلوی حرکت دیوار را می‌گیرد تا همسایه ترک نخورد، فشار مؤثر خاک نزدیک حالت سکون ($K_0 > K_a$) باقی می‌ماند.',
        remedialBodyEn:
          'Mobilizing Rankine active pressure $K_a$ requires outward wall yielding; when stiff bracing restricts wall movement to protect neighbors, soil pressure stays close to the higher at-rest state ($K_0 > K_a$).',
      },
    ],
    formulaDetails: [
      {
        formulaIndex: 0,
        derivationFa:
          'با مرتب‌سازی بر حسب $(z - z_w)$، شیب فشار افقی کل زیر تراز آب برابر $K\\gamma_{\\text{sat}} + (1 - K)\\gamma_w$ است که چون $K < 1$ و $\\gamma_{\\text{sat}} > \\gamma$، همواره بسیار بزرگ‌تر از شیب خاک خشک $K\\gamma$ است.',
        derivationEn:
          'Grouping terms in $(z - z_w)$ shows the submerged horizontal pressure gradient is $K\\gamma_{\\text{sat}} + (1 - K)\\gamma_w$, strictly greater than dry gradient $K\\gamma$ whenever $K < 1$.',
        assumptionsFa: [
          'آب ساکن هیدرواستاتیک پشت دیوار آب‌بند (بدون جریان نشت سریع).',
          'خاک بدون چسبندگی با پارامترهای زهکشی‌شده ($\\phi\'$).',
        ],
        assumptionsEn: [
          'Hydrostatic groundwater behind a watertight cutoff wall (no rapid seepage).',
          'Cohesionless soil characterized by drained friction angle ($\\phi\'$).',
        ],
        limitationsFa: [
          'در خاک‌های رسی اشباع در کوتاه‌مدت (زهکشی‌نشده $c_u$) تحلیل تنش کل لازم است.',
          'در صورت جریان نشت زیر پنجهٔ دیوار، باید شبکهٔ جریان و کنترل جوشش (Piping/Heave) انجام شود.',
        ],
        limitationsEn: [
          'Short-term undrained clays ($c_u$) require total-stress stability checks.',
          'Active seepage under the wall toe requires flow-net analysis and hydraulic heave/piping checks.',
        ],
        standardBasis: 'Terzaghi Effective Stress & Rankine/Jaky Earth Pressure',
      },
    ],
    interactiveWalkthroughs: [
      {
        id: 'f11_ug_wt1',
        titleFa: 'کنترل گام‌به‌گام شناوری ایستگاه مترو در تراز آب بالا ($z_w = 3\\;\\text{m}$)',
        titleEn: 'Step-by-Step Station Buoyancy Check at High GWT ($z_w = 3\\;\\text{m}$)',
        level: 'intermediate',
        contextFa:
          'ایستگاه مترو به عمق $H = 16\\;\\text{m}$ و عرض بیرونی $B = 18\\;\\text{m}$ دارای وزن کل مقاوم $W_{\\text{tot}} = 1882.5\\;\\text{kN/m}$ است و تراز آب زیرزمینی در عمق $z_w = 3\\;\\text{m}$ قرار دارد.',
        contextEn:
          'A cut-and-cover metro station ($H = 16\\;\\text{m}$, $B = 18\\;\\text{m}$) has total downward weight $W_{\\text{tot}} = 1882.5\\;\\text{kN/m}$ with groundwater at $z_w = 3\\;\\text{m}$.',
        steps: [
          {
            id: 'f11_ug_wt1_s1',
            promptFa: 'گام ۱: فشار آب هیدرواستاتیک زیر دال کف ($u_{\\text{base}} = \\gamma_w h_w$) چند کیلوپاسکال است؟ ($\\gamma_w = 9.81$)',
            promptEn: 'Step 1: What is the hydrostatic uplift pressure beneath the base slab ($u_{\\text{base}} = \\gamma_w h_w$) in kPa?',
            inputType: 'number',
            expectedNumber: 127.53,
            tolerance: 1.0,
            unit: 'kPa',
            hintFa: 'ارتفاع ستون آب بالای کف برابر $h_w = H - z_w = 16 - 3 = 13\\;\\text{m}$ است.',
            hintEn: 'Submerged water head above base slab is $h_w = H - z_w = 16 - 3 = 13\\;\\text{m}$.',
            simplerExampleFa: 'برای هر متر عمق آب، فشار هیدرواستاتیک تقریباً $9.81\\;\\text{kPa}$ اضافه می‌شود.',
            simplerExampleEn: 'Each meter of water depth adds $9.81\\;\\text{kPa}$ of hydrostatic uplift.',
            deeperNoteFa: 'فشار $127.53\\;\\text{kPa}$ معادل بیش از ۱۳ تن نیرو بر هر مترمربع زیر دال کف ایستگاه است!',
            deeperNoteEn: '$127.53\\;\\text{kPa}$ equals roughly 13 tonnes of upward force on every square meter of base slab!',
            remedialNoteFa: 'مطمئن شوید $z_w$ (عمق آب از سطح زمین) را از $H$ (عمق کف ایستگاه) کم کرده‌اید.',
            remedialNoteEn: 'Subtract groundwater depth $z_w$ from station depth $H$ to obtain submerged head $h_w$.',
            solutionFa: '$u_{\\text{base}} = 9.81 \\times (16 - 3) = 127.53\\;\\text{kPa}$.',
            solutionEn: '$u_{\\text{base}} = 9.81 \\times (16 - 3) = 127.53\\;\\text{kPa}$.',
            solutionLatex: 'u_{\\text{base}} = 9.81\\times(16 - 3) = 127.53\\;\\text{kPa}',
            misconceptions: [
              {
                matchRange: [27.0, 32.0],
                feedbackFa: 'عمق $z_w = 3\\;\\text{m}$ فاصلهٔ آب از سطح خیابان است، نه ارتفاع ستون آب! ارتفاع آب بالای کف برابر $16 - 3 = 13\\;\\text{m}$ است.',
                feedbackEn: '$z_w = 3\\;\\text{m}$ is the depth FROM surface to GWT, not the submerged head! Water head above base is $16 - 3 = 13\\;\\text{m}$.',
              },
            ],
          },
          {
            id: 'f11_ug_wt1_s2',
            promptFa: 'گام ۲: ضریب اطمینان شناوری ($FS_{\\text{buoy}} = W_{\\text{tot}} / (u_{\\text{base}} \\cdot B)$) چند می‌شود؟',
            promptEn: 'Step 2: What is the floatation safety factor $FS_{\\text{buoy}} = W_{\\text{tot}} / (u_{\\text{base}} \\cdot B)$?',
            inputType: 'number',
            expectedNumber: 0.82,
            tolerance: 0.02,
            unit: '—',
            hintFa: 'کل نیروی بالابرنده $U = 127.53 \\times 18 = 2295.5\\;\\text{kN/m}$ است؛ سپس $1882.5 / 2295.5$ را حساب کن.',
            hintEn: 'Total uplift is $U = 127.53 \\times 18 = 2295.5\\;\\text{kN/m}$; divide $1882.5 / 2295.5$.',
            simplerExampleFa: 'وقتی وزن مقاوم از نیروی بالابرنده کمتر باشد، ضریب اطمینان کوچک‌تر از ۱.۰ است و سازه شناور می‌شود.',
            simplerExampleEn: 'Whenever downward weight is less than uplift force, $FS < 1.0$ and the structure floats.',
            deeperNoteFa: 'برای رسیدن به $FS_{\\text{buoy}} = 1.20$ به $+872.1\\;\\text{kN/m}$ مهار اضافی (شمع کششی یا ضخیم‌کردن دال کف) نیاز است.',
            deeperNoteEn: 'Reaching $FS_{\\text{buoy}} = 1.20$ requires $+872.1\\;\\text{kN/m}$ of extra hold-down (tension piles or thicker base ballast).',
            remedialNoteFa: 'ضریب اطمینان همواره نسبت نیروی مقاوم (وزن رو به پایین) به نیروی محرک (بالابری آب) است.',
            remedialNoteEn: 'Factor of safety is always stabilizing resistance (downward weight) over destabilizing uplift.',
            solutionFa: '$FS_{\\text{buoy}} = 1882.5 / 2295.5 = 0.82 < 1.00$؛ بدون مهار کششی یا بالاست، ایستگاه خالی شناور می‌شود!',
            solutionEn: '$FS_{\\text{buoy}} = 1882.5 / 2295.5 = 0.82 < 1.00$ — without tension piles or extra ballast, the empty station box floats!',
            solutionLatex: 'FS_{\\text{buoy}} = \\frac{1882.5}{127.53\\times 18} = 0.82 < 1.00',
            misconceptions: [
              {
                matchRange: [1.18, 1.26],
                feedbackFa: 'کسر را برعکس حساب کردی ($U/W$)! ضریب اطمینان همواره نسبت «مقاوم به محرک» یعنی $W_{\\text{tot}} / U$ است.',
                feedbackEn: 'Inverted ratio ($U/W$)! Safety factor is always stabilizing capacity divided by destabilizing demand: $W_{\\text{tot}} / U$.',
              },
            ],
          },
        ],
      },
    ],
    tieredExercises: [
      {
        id: 'f11_ug_q1',
        category: 'quiz',
        categoryFa: 'مفهومی: اثر آب زیرزمینی',
        categoryEn: 'Conceptual: Groundwater Effect',
        questionFa: 'چرا هنگام بالا آمدن سطح آب زیرزمینی پشت یک دیوار دیافراگمی صلب ($K_0 = 0.50$)، کل نیروی افقی وارد بر دیوار افزایش می‌یابد؟',
        questionEn: 'Why does a rising groundwater table increase total lateral thrust on a stiff diaphragm wall ($K_0 = 0.50$)?',
        optionsFa: [
          'چون وزن مخصوص مؤثر خاک زیر آب افزایش می‌یابد',
          'چون فشار هیدرواستاتیک آب با ضریب ۱.۰ عمل می‌کند که بزرگ‌تر از $K_0 = 0.50$ خاک است',
          'چون شاخص Q بارتون خاک کاهش می‌یابد',
          'چون اصطکاک داخلی خاک در آب صفر می‌شود',
        ],
        optionsEn: [
          'Because effective soil unit weight increases underwater',
          'Because hydrostatic water acts with coefficient 1.0, exceeding the soil coefficient $K_0 = 0.50$',
          'Because Barton’s Q-index of the soil drops',
          'Because drained soil friction angle drops to zero underwater',
        ],
        correctIndex: 1,
        solutionFa:
          'زیر آب، تنش مؤثر خاک کمتر می‌شود ($K_0\\gamma\'$) اما فشار آب با ضریب ۱.۰ ($1.0\\gamma_w$) به دیوار اضافه می‌شود؛ چون $1.0 > K_0$، نیروی کل به‌شدت افزایش می‌یابد.',
        solutionEn:
          'Although effective soil stress drops ($K_0\\gamma\'$), pore water pushes horizontally at $1.0\\gamma_w$; because $1.0 > K_0$, total wall thrust increases sharply.',
      },
      {
        id: 'f11_ug_q2',
        category: 'quiz',
        categoryFa: 'پایش و ابزاردقیق گود شهری',
        categoryEn: 'Urban Excavation Instrumentation',
        questionFa: 'کدام جفت ابزار دقیق به‌طور مستقیم «جابه‌جایی افقی دیوار دیافراگمی» و «افت فشار آب پشت دیوار» را در گودبرداری ایستگاه مترو پایش می‌کنند؟',
        questionEn: 'Which pair of monitoring instruments directly tracks diaphragm wall lateral deflection and groundwater drawdown behind the wall?',
        optionsFa: [
          'شیب‌سنج (Inclinometer) و پیزومتر (Piezometer)',
          'مغزه‌گیر RQD و چکش اشمیت',
          'شتاب‌سنج زلزله و کرنش‌سنج باد',
          'فقط چشم‌انداز ظاهری و خط‌کش ساده',
        ],
        optionsEn: [
          'Inclinometer and Piezometer',
          'RQD core barrel and Schmidt hammer',
          'Seismic accelerometer and wind anemometer',
          'Visual inspection alone',
        ],
        correctIndex: 0,
        solutionFa:
          'شیب‌سنج پروفیل دقیق خیز افقی دیوار را در عمق ثبت می‌کند و پیزومتر تغییرات فشار آب منفذی و ریسک نشت/نشست تحکیمی پشت دیوار را رصد می‌نماید.',
        solutionEn:
          'Inclinometers measure wall lateral deflection profiles with depth, while piezometers track groundwater pore-pressure drawdown and consolidation risk outside the excavation.',
      },
    ],
    crossFacultyLinks: [
      {
        facultyId: 'fac11',
        lessonId: 'f11_tunnels',
        labelFa: 'تونل‌های سنگی و سیستم Q بارتون (CE-993)',
        labelEn: 'Rock Tunnels & Barton Q-System (CE-993)',
        relationFa: 'مقایسهٔ رفتار قوس‌زنی توده‌سنگ در تونل عمیق با ساخت از سطح در خاک',
        relationEn: 'Contrast deep jointed rock-tunnel arching against urban cut-and-cover soil stations',
        direction: 'bidirectional',
      },
      {
        facultyId: 'fac03',
        lessonId: 'f3_effective_stress',
        labelFa: 'اصل تنش مؤثر و فشار آب منفذی (دانشکده ۳)',
        labelEn: 'Effective Stress & Pore Water Pressure (Fac. 3)',
        relationFa: 'پایهٔ محاسبهٔ $\\sigma\'_v$ و فشار هیدرواستاتیک $u$',
        relationEn: 'Foundation for effective stress $\\sigma\'_v$ and pore water pressure $u$',
        direction: 'prerequisite',
      },
      {
        facultyId: 'fac03',
        lessonId: 'f3_excavation',
        labelFa: 'گودبرداری شهری، میخکوبی و انکراژ (دانشکده ۳)',
        labelEn: 'Urban Deep Excavations, Soil Nailing & Tiebacks (Fac. 3)',
        relationFa: 'اصول پایدارسازی دیوارهای گود عمیق در بافت شهری',
        relationEn: 'Deep urban excavation support and braced retaining wall mechanics',
        direction: 'prerequisite',
      },
      {
        facultyId: 'fac03',
        lessonId: 'f3_consolidation',
        labelFa: 'تحکیم یک‌بعدی و نشست خاک‌های رسی (دانشکده ۳)',
        labelEn: '1D Consolidation & Clay Settlement (Fac. 3)',
        relationFa: 'تحلیل نشست ساختمان همسایه در اثر افت سطح آب زیرزمینی (Drawdown)',
        relationEn: 'Consolidation settlement mechanism of adjacent buildings under groundwater drawdown',
        direction: 'prerequisite',
      },
    ],
  },
};
