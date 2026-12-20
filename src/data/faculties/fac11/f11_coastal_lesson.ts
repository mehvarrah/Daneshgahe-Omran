import type { StandardUniversityLesson } from '../../university_lessons_types';

/**
 * Faculty 11 (CE-990) · Phase 5 Standalone Promotion
 * Lesson: Coastal Engineering — Eroding Shorelines, Wave Shoaling & Breaking, Littoral Drift & Coastal Protection (CE-999)
 * Note: Intentionally NOT linked to the offshore monopile Morison calculator (`f11_calc_off`).
 */
export const F11_COASTAL_LESSON: StandardUniversityLesson = {
  subtopicId: 'f11_coastal',
  facultyId: 'fac11',
  code: 'CE-999',
  titleFa: 'مهندسی سواحل: فرسایش خط ساحل، کم‌عمق‌شدگی و شکست موج، انتقال رسوب کرانه‌ای و انتخاب گزینهٔ حفاظت ساحلی',
  titleEn: 'Coastal Engineering: Eroding Shorelines, Wave Shoaling & Breaking, Littoral Drift & Coastal Protection Options',
  prerequisitesFa: [
    'مبانی موج خطی اری در سازه‌های دریایی (CE-996)',
    'هیدرولیک جریان و مهندسی رسوب رودخانه (دانشکده ۸)',
  ],
  prerequisitesEn: [
    'Linear Airy wave fundamentals from Offshore Structures (CE-996)',
    'Hydraulics & river sediment transport (Fac. 8)',
  ],
  learningObjectivesFa: [
    'تحلیل یک خط ساحل ماسه‌ای در حال فرسایش از منظر بودجهٔ رسوب و توضیح زنجیرهٔ فیزیکی کم‌عمق‌شدگی موج ($K_s$)، شکست محدود به عمق ($H_b \\approx 0.78\\,d_b$) و ایجاد جریان انتقال رسوب کرانه‌ای (Littoral Drift).',
    'تبیین سازوکار کیفی رسوب‌گذاری بالادست (Updrift Accretion) و فرسایش پایین‌دست (Downdrift Erosion) در دو سوی آبخیزها (Groins)، موج‌شکن‌های جدا از ساحل و دیواره‌های ساحلی.',
    'مقایسهٔ مهندسی چهار گزینهٔ حفاظت ساحلی (آبخیز، موج‌شکن جدا از ساحل، دیوارهٔ ساحلی/سنگ‌چین و تغذیهٔ مصنوعی ساحل + تپهٔ ماسه‌ای) از نظر اثرات پایین‌دست، آبشستگی پنجه و نگهداری.',
    'تفکیک دقیق «نمودار کیفی تکامل خط ساحل» از «پیش‌بینی عددی عقب‌نشینی» و محاسبهٔ برآورد مقدماتی وزن سنگ آرمور موج‌شکن با فرمول هادسون (و حساسیت مکعبی $H^3$) با شناخت مرزهای آن.',
  ],
  learningObjectivesEn: [
    'Diagnose an eroding sandy shoreline through its sediment budget, tracing wave shoaling ($K_s$), depth-limited breaking ($H_b \\approx 0.78\\,d_b$), and oblique-wave longshore sediment transport (littoral drift).',
    'Explain qualitative updrift accretion and downdrift erosion across shore-normal groins, detached breakwaters (salient/tombolo), and armored seawalls (wave reflection & toe scour).',
    'Compare four coastal protection strategies (groin, detached breakwater, seawall/revetment, and beach nourishment + vegetated dune) across downdrift impacts, toe scour, and lifecycle maintenance.',
    'Explicitly separate qualitative shoreline sketches from quantitative shoreline prediction, and size preliminary rubble-mound armor rock via the Hudson equation ($M_{50} \\propto H^3$) while recognizing its scope boundaries.',
  ],
  introductionFa:
    '**سؤال آغازین:** یک جادهٔ ساحلی در حاشیهٔ یک ساحل ماسه‌ای روباز، طی چند زمستان پی‌درپی بر اثر امواج مایل در حال فرسایش و عقب‌نشینی است. مالک یک مجموعهٔ ساحلی پیشنهاد می‌کند با ساخت یک **آبخیز سنگی عمود بر ساحل (Groin)** جلوی ملک خود ماسه جمع کند. آیا این راهکار مشکل فرسایش کل ساحل را حل می‌کند؟ **خیر!** آبخیز هیچ دانهٔ ماسهٔ جدیدی خلق نمی‌کند؛ بلکه جریان انتقال رسوب کرانه‌ای (Littoral Drift) را تله‌اندازی کرده، در سمت بالادست ماسه انباشته می‌کند و بلافاصله در سمت **پایین‌دست** باعث گرسنگی رسوبی و فرسایش شدیدتر همسایه می‌شود! مهندسی سواحل علم مدیریت توأمان **انرژی موج در آب کم‌عمق** و **بودجهٔ رسوب خط ساحل** است — و این درس به‌صورت مستقل (`CE-999`) دقیقاً به همین مسائل می‌پردازد (جدا از محاسبه‌گر شمع‌های فراساحلی موریسون).',
  introductionEn:
    '**Opening Question:** A coastal highway bordering an open sandy beach is threatened by progressive erosion under oblique winter waves. A waterfront developer proposes building a single **shore-normal rock groin** to trap sand and widen their frontage. Does this cure coastal erosion? **No!** A groin creates zero new sand; it intercepts longshore littoral drift, widening the **updrift** beach while starving the **downdrift** reach and accelerating erosion next door! Coastal engineering is the joint management of **nearshore wave dissipation** and the **shoreline sediment budget** — taught here as its own standalone course (`CE-999`), distinct from offshore monopile Morison analysis.',
  conceptualExplanationFa: [
    '**۱. کم‌عمق‌شدگی (Shoaling) و شکست محدود به عمق ($H_b \\approx 0.78\\,d_b$):** وقتی موج آب عمیق ($H_0, T, L_0 = gT^2/(2\\pi)$) به سمت ساحل کم‌عمق می‌آید، دورهٔ تناوب $T$ ثابت می‌ماند اما با کاهش عمق $d$، طول موج $L$ و سرعت موج $c$ کاهش می‌یابند و موج کوتاه‌تر و پرشیب‌تر می‌شود. از پایستگی شار انرژی موج، ارتفاع موج طبق ضریب کم‌عمق‌شدگی $K_s = \\sqrt{c_{g0}/c_g}$ افزایش می‌یابد تا جایی که نسبت ارتفاع موج به عمق آب به آستانهٔ شکست ($H_b \\approx 0.78\\,d_b$) برسد. از این نقطه به سمت خشکی (**منطقهٔ خیزاب یا Surf Zone** با پهنای $x_{\\text{surf}} = d_b/m$)، موج می‌شکند و انرژی خود را به تلاطم، جریان‌های ساحلی و جابه‌جایی ماسه تبدیل می‌کند. عدد **ایریبارن ($\\xi_b = m/\\sqrt{H_b/L_0}$)** نوع شکست را تعیین می‌کند: ریزان ($\\xi_b < 0.4$)، شیرجه‌ای ($0.4 \\le \\xi_b \\le 2.0$) یا خیزابی ($\\xi_b > 2.0$).',
    '**۲. انتقال رسوب کرانه‌ای (Littoral Drift) و بودجهٔ رسوب:** هنگامی که امواج با زاویهٔ مایل به خط ساحل می‌رسند و در منطقهٔ خیزاب می‌شکنند، مؤلفهٔ موازی ساحل تنش تشعشعی موج یک جریان پرقدرت موازی ساحل (Longshore Current) می‌سازد که ماسهٔ معلق‌شده توسط شکست موج را به‌طور پیوسته از **بالادست (Updrift)** به **پایین‌دست (Downdrift)** منتقل می‌کند. خط ساحل تنها زمانی پایدار است که «رسوب ورودی = رسوب خروجی» باشد؛ هر سدی که بالادست ساخته شود (ساحلی یا حتی سد رودخانه‌ای که رسوب رودخانه را نگه می‌دارد) موازنهٔ رسوب پایین‌دست را به هم می‌زند.',
    '**۳. مقایسهٔ چهار گزینهٔ حفاظت ساحلی (سازهٔ سخت در برابر راهکار نرم):**\n- **آبخیز عمود بر ساحل (Groin / Jetty):** تله‌اندازی انتقال رسوب کرانه‌ای؛ پیشروی کیفی در بالادست اما فرسایش حتمی در پایین‌دست (نیازمند مزرعهٔ آبخیز یا ماسه‌ریزی اولیه).\n- **موج‌شکن جدا از ساحل (Detached Breakwater):** میرایی موج موازی ساحل و ایجاد سایهٔ آرام برای تشکیل برجستگی ماسه‌ای (Salient)؛ اگر اتصال کامل به ساحل (Tombolo) شکل بگیرد، جریان رسوب قطع شده و پایین‌دست فرسوده می‌شود.\n- **دیوارهٔ ساحلی یا سنگ‌چین (Seawall / Revetment):** خط دفاعی نهایی برای حفاظت از جاده یا ابنیهٔ پشت ساحل؛ اما ماسهٔ جدیدی تولید نمی‌کند و بازتاب موج در پای آن موجب **آبشستگی پنجه (Toe Scour)**، باریک شدن ساحل جلویی و فرسایش جناحی دو انتها می‌شود.\n- **تغذیهٔ مصنوعی ساحل + تپهٔ ماسه‌ای پوشش‌دار (Beach Nourishment & Dune):** افزودن ماسهٔ هم‌دانه به بودجهٔ رسوب؛ هم انرژی موج را طبیعی مستهلک می‌کند و هم به پایین‌دست رسوب می‌رساند، ولی ماهیت فداشونده دارد و نیازمند تغذیهٔ مجدد دوره‌ای است.',
    '**۴. تمایز ضروری میان «نمودار کیفی خط ساحل» و «پیش‌بینی عددی» + برآورد مقدماتی سنگ آرمور (هادسون):**\n- **مرز کیفی در برابر عددی:** پلان‌های آموزشی (مانند تب ۱ آزمایشگاه بالا) صرفاً **کیفی** هستند و نشان می‌دهند *کجا* رسوب‌گذاری و *کجا* فرسایش رخ می‌دهد؛ هرگز نباید از یک ترسیم شماتیک عدد ساختگی برای «متر عقب‌نشینی یا نرخ فرسایش سالانه» استخراج کرد! پیش‌بینی عددی نیازمند اقلیم موج چندساله، هیدروگرافی بستر و مدل‌سازی عددی کالیبره‌شده (مانند مدل یک‌خطی GENESIS یا ۲بعدی Delft3D/MIKE21) است.\n- **برآورد مقدماتی آرمور موج‌شکن (فرمول هادسون):** برای درک شهود ابعادی سنگ‌های موج‌شکن سنگ‌ریزه‌ای در برابر موج طراحی $H$، جرم میانهٔ سنگ آرمور از $M_{50} = \\frac{\\rho_r H^3}{K_D \\Delta^3 \\cot\\alpha}$ به دست می‌آید که **حساسیت مکعبی به ارتفاع موج ($H^3$)** دارد: تنها $+20\\%$ خطای دست‌کم گرفتن ارتفاع موج، جرم سنگ مورد نیاز را **$1.2^3 = 1.728$ برابر ($+72.8\\%$)** افزایش می‌دهد! از آنجا که هادسون دورهٔ تناوب ($T$)، مدت طوفان ($N$)، نفوذپذیری هسته ($P$) و سطح خسارت ($S$) را وارد نمی‌کند، صرفاً ابزار برآورد مقدماتی است و طراحی نهایی با روابط فن‌در‌میر (Van der Meer) و آزمایش فلوم موج انجام می‌شود.',
  ],
  conceptualExplanationEn: [
    '**1. Wave Shoaling & Depth-Limited Breaking ($H_b \\approx 0.78\\,d_b$):** As a deep-water wave ($H_0, T, L_0 = gT^2/(2\\pi)$) enters shallower water, period $T$ stays constant while wavelength $L$ and speed $c$ shrink. By energy-flux conservation, wave height grows via the shoaling coefficient $K_s = \\sqrt{c_{g0}/c_g}$ until wave height reaches the depth-limited breaking ceiling ($H_b \\approx 0.78\\,d_b$). Landward of breaking (across the **surf zone** of width $x_{\\text{surf}} = d_b/m$), waves break and dissipate energy into turbulence and nearshore currents. The **Iribarren number ($\\xi_b = m/\\sqrt{H_b/L_0}$)** classifies breakers as spilling ($< 0.4$), plunging ($0.4\\text{–}2.0$), or surging ($> 2.0$).',
    '**2. Longshore Sediment Transport (Littoral Drift) & Sediment Budget:** Oblique breaking waves generate a shore-parallel radiation-stress gradient that drives a longshore current, carrying wave-suspended sand continuously from **updrift** to **downdrift**. A beach remains stable only when sediment inflow equals outflow; any barrier trapping sand updrift (a coastal groin or even an inland river dam) creates an immediate downdrift deficit.',
    '**3. Comparing Four Coastal Protection Options (Hard vs. Soft):**\n- **Groin / Jetty:** Intercepts littoral drift, widening the updrift beach while starving and eroding the downdrift reach unless pre-filled or built as a tapered field.\n- **Detached Breakwater:** Breaks waves offshore to shelter a leeward salient; if it closes into a full tombolo, it blocks drift like a giant groin and triggers downdrift erosion.\n- **Seawall / Armored Revetment:** Fixes the backshore boundary to save upland infrastructure, but supplies zero sand — wave reflection induces **toe scour**, narrows the fronting beach, and causes end flanking.\n- **Beach Nourishment & Vegetated Dune:** Adds compatible sand to the sediment budget, dissipating waves naturally and feeding downdrift reaches, though requiring planned periodic renourishment.',
    '**4. Qualitative Diagrams vs. Quantitative Prediction + Preliminary Hudson Armor Sizing:**\n- **Qualitative vs. Quantitative Boundary:** Plan-view evolution sketches (such as Tab 1 above) are strictly **qualitative** — showing *where* accretion or erosion occurs without inventing fabricated retreat distances or rates! Quantitative shoreline forecasting demands multi-year wave climate records, bathymetric surveys, and calibrated numerical modeling (e.g., 1-line GENESIS or 2D Delft3D/MIKE21).\n- **Preliminary Breakwater Armor (Hudson Equation):** Median armor rock mass scales as $M_{50} = \\frac{\\rho_r H^3}{K_D \\Delta^3 \\cot\\alpha}$, revealing dramatic **cubic sensitivity ($H^3$)** — underestimating design wave height by just $+20\\%$ increases required rock mass by **$1.2^3 = 1.728\\times$ ($+72.8\\%$)**! Because Hudson omits wave period $T$, storm duration $N$, core permeability $P$, and damage level $S$, it serves purely for preliminary scoping; final breakwater engineering requires Van der Meer formulations and physical wave-flume testing.',
  ],
  definitions: [
    {
      termFa: 'انتقال رسوب کرانه‌ای (Longshore Littoral Drift)',
      termEn: 'Longshore Sediment Transport (Littoral Drift)',
      defFa: 'جابه‌جایی پیوستهٔ ماسه به موازات خط ساحل درون منطقهٔ خیزاب بر اثر شکست امواج مایل؛ موتور اصلی رسوب‌گذاری بالادست و فرسایش پایین‌دست.',
      defEn: 'Net shore-parallel sand movement inside the surf zone driven by oblique breaking waves; governs updrift accretion and downdrift erosion.',
    },
    {
      termFa: 'شکست محدود به عمق ($H_b \\approx 0.78\\,d_b$)',
      termEn: 'Depth-Limited Wave Breaking ($H_b \\approx 0.78\\,d_b$)',
      defFa: 'آستانهٔ هیدرودینامیکی که در آن ارتفاع موج کم‌عمق‌شده به حدود $78\\%$ عمق آب رسیده و موج پیش از ورود به منطقهٔ خیزاب می‌شکند.',
      defEn: 'Shallow-water stability ceiling at which shoaled wave height reaches roughly $78\\%$ of local water depth and breaks into the surf zone.',
    },
    {
      termFa: 'آبشستگی پنجه (Toe Scour)',
      termEn: 'Coastal Structure Toe Scour',
      defFa: 'حفر و تعمیق موضعی بستر در پای دیوارهٔ ساحلی یا موج‌شکن بر اثر بازتاب موج و جریان برگشتی که می‌تواند موجب لغزش و فروریزش آرمور شود.',
      defEn: 'Localized seabed excavation at the toe of a seawall or breakwater driven by wave reflection and return flow, threatening armor-layer undermining.',
    },
    {
      termFa: 'برآورد مقدماتی هادسون (Preliminary Hudson Armor Sizing)',
      termEn: 'Preliminary Hudson Breakwater Armor Equation',
      defFa: 'رابطهٔ کلاسیک $M_{50} = \\rho_r H^3 / (K_D \\Delta^3 \\cot\\alpha)$ برای تخمین اولیهٔ جرم سنگ آرمور موج‌شکن؛ حساس به $H^3$ و فاقد اثرات $T, N, P, S$.',
      defEn: 'Classical scoping formula $M_{50} = \\rho_r H^3 / (K_D \\Delta^3 \\cot\\alpha)$ for median armor rock mass; exhibits $H^3$ sensitivity and omits $T, N, P, S$.',
    },
  ],
  formulas: [
    {
      nameFa: 'کم‌عمق‌شدگی موج (پایستگی شار انرژی) و آستانهٔ شکست عمقی',
      nameEn: 'Wave Shoaling Coefficient & Depth-Limited Breaking',
      latex: 'K_s = \\sqrt{\\frac{c_{g0}}{c_g}},\\qquad H(d) = K_s H_0,\\qquad H_b \\approx 0.78\\,d_b,\\qquad \\xi_b = \\frac{m}{\\sqrt{H_b / L_0}}',
      symbolsFa: '$c_{g0} = L_0/(2T)$: سرعت گروه در آب عمیق، $c_g = n c$: سرعت گروه محلی، $m$: شیب بستر ساحل، $\\xi_b$: عدد ایریبارن (نوع شکست).',
      symbolsEn: '$c_{g0} = L_0/(2T)$: deep-water group speed, $c_g = n c$: local group speed, $m$: seabed slope, $\\xi_b$: Iribarren breaker-type parameter.',
    },
    {
      nameFa: 'برآورد مقدماتی جرم سنگ آرمور موج‌شکن (فرمول هادسون — صرفاً آموزشی/مقدماتی)',
      nameEn: 'Preliminary Hudson Breakwater Armor Mass (Educational Scoping Only)',
      latex: 'M_{50} = \\frac{\\rho_r H_b^3}{K_D\\,\\Delta^3\\,\\cot\\alpha},\\qquad \\Delta = \\frac{\\rho_r}{\\rho_w} - 1,\\qquad D_{n50} = \\left(\\frac{M_{50}}{\\rho_r}\\right)^{1/3}',
      symbolsFa: '$\\rho_r$: چگالی سنگ آرمور ($\\text{kg/m}^3$)، $\\rho_w$: چگالی آب دریا، $K_D$: ضریب پایداری (مثلاً $2.0$ برای سنگ زاویه‌دار تحت موج شکننده)، $\\cot\\alpha$: شیب بدنه موج‌شکن.',
      symbolsEn: '$\\rho_r$: armor rock density ($\\text{kg/m}^3$), $\\rho_w$: seawater density, $K_D$: stability coefficient (e.g., $2.0$ breaking rough rock), $\\cot\\alpha$: seaward slope.',
    },
  ],
  units: [
    { quantityFa: 'عمق و ارتفاع شکست ($d_b, H_b$)', quantityEn: 'Breaking Depth & Height', siUnit: 'm', noteFa: 'در بستر ملایم، موج پیش از رسیدن به خط ساحل می‌شکند', noteEn: 'Governs surf-zone width $x_{\\text{surf}} = d_b / m$' },
    { quantityFa: 'جرم میانهٔ سنگ آرمور ($M_{50}$)', quantityEn: 'Median Armor Rock Mass', siUnit: 't (metric tonnes)', noteFa: 'وزن معادل $W_{50} = M_{50} g$ به $\\text{kN}$؛ متناسب با $H^3$', noteEn: 'Weight $W_{50} = M_{50}g$ in $\\text{kN}$; scales as $H^3$' },
    { quantityFa: 'قطر اسمی مکعبی سنگ ($D_{n50}$)', quantityEn: 'Nominal Armor Diameter', siUnit: 'm', noteFa: 'شاخص اندازهٔ سنگ برای انتخاب معدن و چیدمان لایهٔ فیلتر', noteEn: 'Guides quarry gradation and underlayer filter sizing' },
    { quantityFa: 'تکامل خط ساحل (پلان تب ۱)', quantityEn: 'Shoreline Plan Evolution', siUnit: 'Qualitative only', noteFa: 'بدون عدد ساختگی متر/سال؛ پیش‌بینی عددی با مدل‌سازی کالیبره‌شده', noteEn: 'Strictly qualitative; quantitative rates need calibrated modeling' },
  ],
  workedExample: {
    titleFa: 'تحلیل کم‌عمق‌شدگی، نقطهٔ شکست موج و برآورد مقدماتی آرمور موج‌شکن در یک ساحل با شیب ۱:۳۰',
    titleEn: 'Wave Shoaling, Depth-Limited Breaking & Preliminary Hudson Armor Sizing on a 1:30 Eroding Coast',
    givenFa:
      '**مسئلهٔ طراحی مقدماتی ساحلی:** در یک ساحل ماسه‌ای با شیب یکنواخت بستر $m = 1/30$، موج طراحی آب عمیق با ارتفاع $H_0 = 2.5\\;\\text{m}$ و دورهٔ تناوب $T = 9.0\\;\\text{s}$ به سمت ساحل حرکت می‌کند. (الف) طول موج آب عمیق $L_0$، عمق شکست $d_b$، ارتفاع موج شکننده $H_b$، پهنای منطقهٔ خیزاب $x_{\\text{surf}}$ و نوع شکست ($\\xi_b$) را بیابید. (ب) برای موج‌شکن سنگ‌ریزه‌ای با سنگ زاویه‌دار ($\\rho_r = 2650\\;\\text{kg/m}^3$، $\\rho_w = 1025\\;\\text{kg/m}^3$، شیب بدنه $\\cot\\alpha = 2.0$ و ضریب $K_D = 2.0$ برای موج شکننده)، جرم میانهٔ مقدماتی $M_{50}$، قطر اسمی $D_{n50}$ و اثر $+20\\%$ افزایش ارتفاع موج را محاسبه کنید.',
    givenEn:
      '**Preliminary Coastal Scoping Problem:** On an open sandy coast with seabed slope $m = 1/30$, a deep-water storm wave ($H_0 = 2.5\\;\\text{m},\\; T = 9.0\\;\\text{s}$) propagates shoreward. (a) Determine deep-water wavelength $L_0$, breaking depth $d_b$, depth-limited breaker height $H_b$, surf-zone width $x_{\\text{surf}}$, and breaker type ($\\xi_b$). (b) Using rough angular quarry rock ($\\rho_r = 2650\\;\\text{kg/m}^3$, $\\rho_w = 1025\\;\\text{kg/m}^3$, $\\cot\\alpha = 2.0$, breaking trunk $K_D = 2.0$), estimate preliminary Hudson armor mass $M_{50}$, nominal diameter $D_{n50}$, and the mass jump for a $+20\\%$ wave-height increase.',
    steps: [
      {
        fa: '۱. مشخصات آب عمیق ($L_0, c_0, c_{g0}$) برای $T = 9.0\\;\\text{s}$:',
        en: '1. Deep-water wave properties ($L_0, c_0, c_{g0}$) for $T = 9.0\\;\\text{s}$:',
        latex: 'L_0 = \\frac{g T^2}{2\\pi} = \\frac{9.81(9.0)^2}{2\\pi} = 126.47\\;\\text{m},\\qquad c_0 = 14.05\\;\\text{m/s},\\qquad c_{g0} = 7.03\\;\\text{m/s}',
      },
      {
        fa: '۲. حل نقطهٔ شکست محدود به عمق ($K_s(d_b) H_0 = 0.78\\,d_b$) و پهنای منطقهٔ خیزاب:',
        en: '2. Solving depth-limited breaking ($K_s(d_b) H_0 = 0.78\\,d_b$) and surf-zone width:',
        latex: 'd_b = 3.64\\;\\text{m},\\quad K_s(d_b) = 1.135,\\quad H_b = 0.78(3.64) = 2.84\\;\\text{m},\\quad x_{\\text{surf}} = \\frac{3.638}{1/30} = 109.1\\;\\text{m}',
      },
      {
        fa: '۳. تعیین نوع شکست موج با عدد ایریبارن ($\\xi_b$):',
        en: '3. Breaker classification via the Iribarren surf-similarity parameter:',
        latex: '\\xi_b = \\frac{1/30}{\\sqrt{2.84 / 126.47}} = 0.223 < 0.40 \\implies \\text{Spilling Breaker (شکست ریزان)}',
      },
      {
        fa: '۴. برآورد مقدماتی هادسون در عمق شکست ($\\Delta = 2650/1025 - 1 = 1.5854$، $K_D = 2.0$، $\\cot\\alpha = 2.0$):',
        en: '4. Preliminary Hudson median armor sizing at breaking depth ($\\Delta = 1.5854$, $K_D = 2.0$, $\\cot\\alpha = 2.0$):',
        latex: 'M_{50} = \\frac{2650\\,(2.838)^3}{2.0\\,(1.5854)^3\\,(2.0)} = 3799\\;\\text{kg} = 3.80\\;\\text{t}\\;(W_{50} = 37.3\\;\\text{kN}),\\qquad D_{n50} = \\left(\\frac{3.80}{2.65}\\right)^{1/3} = 1.13\\;\\text{m}',
      },
      {
        fa: '۵. آزمون حساسیت مکعبی ($+20\\%$ افزایش ارتفاع موج طراحی):',
        en: '5. Cubic wave-height sensitivity check ($+20\\%$ higher design wave):',
        latex: 'M_{50,+20\\%} = 3.80 \\times (1.20)^3 = 3.80 \\times 1.728 = 6.56\\;\\text{t}\\;(+72.8\\%\\text{ mass jump!})',
      },
    ],
    answerFa:
      'موج در عمق $d_b = 3.64\\;\\text{m}$ با ارتفاع $H_b = 2.84\\;\\text{m}$ (شکست ریزان، پهنای خیزاب $109.1\\;\\text{m}$) می‌شکند. برآورد مقدماتی سنگ آرمور هادسون برابر **$M_{50} = 3.80\\;\\text{t}$** ($D_{n50} = 1.13\\;\\text{m}$) است و تنها $+20\\%$ افزایش ارتفاع موج آن را به **$6.56\\;\\text{t}$** ($+72.8\\%$) می‌رساند. *(طراحی نهایی نیازمند روابط فن‌در‌میر و آزمایش مدل فلوم است.)*',
    answerEn:
      'The wave breaks at $d_b = 3.64\\;\\text{m}$ with $H_b = 2.84\\;\\text{m}$ (spilling breaker, surf zone $109.1\\;\\text{m}$ wide). Preliminary Hudson quarry armor sizing yields **$M_{50} = 3.80\\;\\text{t}$** ($D_{n50} = 1.13\\;\\text{m}$), jumping to **$6.56\\;\\text{t}$** ($+72.8\\%$) if design wave height rises by just $+20\\%$. *(Final design requires Van der Meer analysis and physical flume testing.)*',
  },
  diagramType: 'spec_offshore_wave',
  diagramCaptionFa: 'انتشار موج سطحی از آب میانی به سمت ساحل کم‌عمق تا نقطهٔ شکست محدود به عمق ($H_b \\approx 0.78\\,d_b$)؛ پلان کیفی رسوب و نیمرخ شکست در آزمایشگاه تعاملی بالا قابل بررسی است.',
  diagramCaptionEn: 'Surface wave transformation approaching shallow coastal depths up to breaking ($H_b \\approx 0.78\\,d_b$); explore the qualitative shoreline plan and shoaling cross-section in the interactive studio above.',
  commonMistakesFa: [
    'استفاده از معادلهٔ موریسون شمع فراساحلی (ابزار ۲۸) برای تحلیل فرسایش خط ساحل یا طراحی موج‌شکن‌های سنگ‌ریزه‌ای!',
    'نسبت‌دادن عددهای ساختگی برای «متر عقب‌نشینی خط ساحل در سال» از روی یک نقشه یا نمودار کیفی بدون اقلیم موج و مدل‌سازی عددی.',
    'ساخت یک آبخیز یا دیوارهٔ ساحلی منفرد بدون بررسی بودجهٔ رسوب پایین‌دست و بدون طراحی سپر پنجه (Toe Apron) و لایهٔ فیلتر ضد شستشو.',
    'به‌کارگیری فرمول مقدماتی هادسون به عنوان طراحی نهایی بدون بررسی دورهٔ تناوب ($T$)، مدت طوفان ($N$)، نفوذپذیری هسته و روگذری موج (Overtopping).',
  ],
  commonMistakesEn: [
    'Using the offshore monopile Morison calculator (Tool #28) to evaluate shoreline erosion or rubble-mound breakwaters.',
    'Inventing quantitative shoreline retreat distances or erosion rates from a qualitative plan-view diagram.',
    'Building an isolated groin or seawall without assessing downdrift sediment starvation, toe-scour aprons, or granular/geotextile filter layers.',
    'Treating the preliminary Hudson formula as final design without checking wave period $T$, storm duration $N$, core permeability $P$, and wave overtopping.',
  ],
  practicalNotesFa: [
    'در تب ۱ آزمایشگاه بالا، هر چهار گزینهٔ حفاظت ساحل را مقایسه کنید و به پیام صریح تفکیک «کیفی در برابر عددی» توجه داشته باشید.',
    'در تب ۲، اسلایدر $H_0$ را از $2.5\\;\\text{m}$ به $3.0\\;\\text{m}$ ($+20\\%$) ببرید و با تغییر ضریب $K_D$ (سنگ در برابر تتراپاد) و شیب بدنه $\\cot\\alpha$ ببینید مهندسان ساحل چگونه وزن قطعات آرمور را بهینه می‌کنند.',
    'در موج‌شکن‌های سنگ‌ریزه‌ای واقعی، زیر لایهٔ آرمور باید حداقل دو لایهٔ فیلتر دانه‌بندی‌شده (Underlayer) و یک سپر پنجه (Toe Berm) قرار گیرد تا خاکریز هسته زیر مکش امواج شسته نشود.',
  ],
  practicalNotesEn: [
    'In Tab 1 above, toggle through all four coastal protection strategies and observe how each alters the qualitative shoreline plan without claiming fabricated retreat rates.',
    'In Tab 2, drag $H_0$ upward and switch $K_D$ (quarry rock vs. Tetrapod) and slope $\\cot\\alpha$ to inspect how coastal engineers manage cubic $H^3$ armor demands.',
    'Real rubble-mound breakwaters always pair the outer armor with graded filter underlayers and a scour-resistant toe berm to prevent core washout under wave drawdown.',
  ],
  exercises: [
    {
      id: 'f11_ex_coa1',
      questionFa: '۱. (مسئلهٔ رفتاری — مقایسهٔ آبخیز، دیوارهٔ ساحلی و تغذیهٔ مصنوعی) شهرداری یک شهر ساحلی با بودجهٔ محدود می‌خواهد از یک جادهٔ ساحلی در برابر فرسایش محافظت کند و همزمان ساحل شنی تفریحی همسایهٔ پایین‌دست را از بین نبرد. تفاوت پیامدهای بلندمدت (الف) آبخیز، (ب) دیوارهٔ ساحلی و (ج) تغذیهٔ مصنوعی ساحل + تپهٔ ماسه‌ای را مقایسه کنید.',
      questionEn: '1. (Behavioral — Groin vs. Seawall vs. Beach Nourishment) A coastal municipality must protect a shoreline highway without destroying the sandy recreational beach immediately downdrift. Compare the long-term morphodynamic trade-offs of (a) a groin, (b) a seawall, and (c) beach nourishment with a vegetated dune.',
      solutionFa:
        '(الف) آبخیز ماسهٔ بالادست را نگه می‌دارد اما دقیقاً ساحل تفریحی پایین‌دست را دچار گرسنگی رسوبی و فرسایش شدید می‌کند. (ب) دیوارهٔ ساحلی جاده را حفظ می‌کند ولی با بازتاب موج، آبشستگی پنجه ایجاد کرده و ساحل ماسه‌ای جلویی را باریک یا حذف می‌کند. (ج) تغذیهٔ مصنوعی همراه با تپهٔ ماسه‌ای، جاده را با سپر طبیعی محافظت کرده و حتی به ساحل پایین‌دست نیز ماسه می‌رساند، مشروط بر آنکه بودجهٔ تغذیهٔ مجدد دوره‌ای در برنامه‌ریزی شهر لحاظ شود.',
      solutionEn:
        '(a) A groin widens the updrift reach but directly starves and erodes the downdrift recreational beach. (b) A seawall fixes the road line but induces wave reflection, toe scour, and narrowing/loss of the fronting sandy beach. (c) Beach nourishment plus a vegetated dune buffers the road naturally and feeds sand downdrift, provided periodic renourishment funding is planned.',
    },
    {
      id: 'f11_ex_coa2',
      questionFa: '۲. (مسئلهٔ عددی — حساسیت مکعبی هادسون و اثر شیب بدنه) در مثال حل‌شده ($H_b = 2.84\\;\\text{m},\\; K_D = 2.0,\\; \\cot\\alpha = 2.0$) جرم سنگ آرمور $M_{50} = 3.80\\;\\text{t}$ شد. اگر معدن منطقه حداکثر سنگ‌های $2.60\\;\\text{t}$ تولید کند، با کدام تغییر در شیب بدنه ($\\cot\\alpha$) می‌توان همان موج را با سنگ‌های موجود تحمل کرد؟ همچنین اگر موج طراحی $+20\\%$ افزایش یابد، جرم سنگ مورد نیاز در $\\cot\\alpha = 2.0$ به چند تن می‌رسد؟',
      questionEn: '2. (Numerical — Hudson $H^3$ Sensitivity & Slope Adjustment) In the worked example ($H_b = 2.84\\;\\text{m},\\; K_D = 2.0,\\; \\cot\\alpha = 2.0$), preliminary armor mass is $M_{50} = 3.80\\;\\text{t}$. If the local quarry can only supply $2.60\\;\\text{t}$ boulders, how flat must the breakwater slope $\\cot\\alpha$ become? Also compute the required boulder mass at $\\cot\\alpha = 2.0$ if design wave height rises $+20\\%$.',
      solutionFa:
        'چون $M_{50} \\propto 1/\\cot\\alpha$ است، برای کاهش جرم سنگ از $3.80\\;\\text{t}$ به $2.60\\;\\text{t}$ باید شیب را به $\\cot\\alpha_{\\text{new}} = 2.0 \\times (3.80 / 2.60) = 2.92 \\approx 3.0$ (یعنی شیب ملایم‌تر 1V:3H) رساند که حجم سنگ‌ریزی کل را بیشتر می‌کند ولی امکان استفاده از سنگ‌های کوچک‌تر را می‌دهد. همچنین در $\\cot\\alpha = 2.0$، افزایش $+20\\%$ ارتفاع موج جرم سنگ را با توان سوم به $3.80 \\times 1.2^3 = 6.56\\;\\text{t}$ می‌رساند.',
      solutionEn:
        'Since $M_{50} \\propto 1/\\cot\\alpha$, lowering boulder mass from $3.80\\;\\text{t}$ to $2.60\\;\\text{t}$ requires flattening the seaward slope to $\\cot\\alpha_{\\text{new}} = 2.0(3.80/2.60) = 2.92 \\approx 3.0$ (1V:3H). At $\\cot\\alpha = 2.0$, a $+20\\%$ wave-height increase scales required armor mass cubically to $3.80(1.2)^3 = 6.56\\;\\text{t}$.',
      solutionLatex: '\\cot\\alpha_{\\text{new}} = 2.0\\left(\\frac{3.80}{2.60}\\right) = 2.92 \\approx 3.0,\\qquad M_{50,+20\\%} = 3.80(1.2)^3 = 6.56\\;\\text{t}',
    },
    {
      id: 'f11_ex_coa3',
      questionFa: '۳. (نقد مدل — دو خطای رایج در گزارش‌های مهندسی سواحل) گزارش یک مشاور تازه کار دو ادعا مطرح کرده است: (الف) بر اساس یک پلان شماتیک آبخیز ادعا کرده «خط ساحل پایین‌دست دقیقاً ۱۲ متر در سال عقب‌نشینی خواهد کرد»؛ (ب) جرم سنگ موج‌شکن را فقط با فرمول هادسون محاسبه کرده و آن را به عنوان نقشهٔ نهایی اجرا مهر کرده است. هر دو خطا را نقد علمی کنید.',
      questionEn: '3. (Model Critique — Two Common Coastal Engineering Errors) A junior consultant’s report makes two claims: (a) from a schematic groin plan, it predicts "the downdrift beach will retreat by exactly 12 m/year"; (b) it stamps a preliminary Hudson rock mass calculation as final construction design. Critique both errors.',
      solutionFa:
        '(الف) پلان‌های مفهومی صرفاً جهت کیفی تجمع/فرسایش را نشان می‌دهند و هیچ مقیاس عددی ندارند؛ پیش‌بینی نرخ عقب‌نشینی نیازمند سری زمانی چندسالهٔ موج، زاویهٔ شکست، دانه‌بندی ماسه ($D_{50}$) و مدل‌سازی عددی کالیبره‌شده با تصاویر ماهواره‌ای/هیدروگرافی تاریخی است. (ب) فرمول هادسون اثر دورهٔ تناوب موج ($T$ و عدد ایریبارن)، مدت طوفان ($N$ موج)، نفوذپذیری هسته ($P$) و سطح خسارت مجاز ($S$) را نادیده می‌گیرد و برای طراحی اجرایی باید با روابط فن‌در‌میر (Van der Meer) و آزمایش مدل فیزیکی در فلوم موج تأیید شود.',
      solutionEn:
        '(a) Conceptual plan sketches show only qualitative drift/erosion direction — quantitative retreat rates require multi-year directional wave climates, grain size $D_{50}$, historical bathymetry, and calibrated numerical models. (b) Hudson omits wave period $T$, storm duration $N$, core permeability $P$, and damage level $S$; final breakwater sizing requires Van der Meer equations and physical wave-flume testing.',
    },
  ],
  summaryFa:
    'مهندسی سواحل با نگاه هم‌زمان به شکست موج کم‌عمق ($H_b \\approx 0.78\\,d_b$) و بودجهٔ رسوب کرانه‌ای، از انتقال مشکل فرسایش به پایین‌دست جلوگیری می‌کند، نمودار کیفی را از پیش‌بینی عددی جدا نگه می‌دارد و در برآورد مقدماتی موج‌شکن به حساسیت مکعبی $H^3$ و محدودیت‌های هادسون پایبند است.',
  summaryEn:
    'Coastal engineering integrates depth-limited wave breaking ($H_b \\approx 0.78\\,d_b$) with the longshore sediment budget to avoid shifting erosion downdrift, separates qualitative shoreline diagrams from calibrated numerical forecasts, and treats Hudson $H^3$ sizing strictly as preliminary scoping.',
  references: [
    'USACE (2002). Coastal Engineering Manual (CEM), EM 1110-2-1100. U.S. Army Corps of Engineers.',
    'CIRIA, CUR, CETMEF (2007). The Rock Manual: The Use of Rock in Hydraulic Engineering (2nd ed., C683).',
    'Kamphuis, J. W. (2020). Introduction to Coastal Engineering and Management (3rd ed.). World Scientific.',
  ],
  academicExt: {
    lastReviewedDate: '2026-12-20',
    standardDisclaimerFa:
      'پلان‌های تکامل خط ساحل در این درس صرفاً کیفی هستند (بدون پیش‌بینی عددی متر/سال) و فرمول هادسون صرفاً برای برآورد مقدماتی آموزشی ارائه شده است؛ طراحی نهایی حفاظت ساحل نیازمند مطالعات هیدروگرافی، اقلیم موج چندساله، مدل عددی رسوب و آزمایش فلوم موج است.',
    standardDisclaimerEn:
      'Shoreline evolution plans in this lesson are strictly qualitative (zero fabricated retreat meters/year) and Hudson armor sizing is preliminary/educational only; final coastal protection requires hydrographic surveys, multi-year wave climate modeling, sediment calibration, and wave-flume tests.',
    interactiveSandboxType: 'special_coastal_shoreline_lab',
    beforeYouStartPrereqs: [
      {
        id: 'f11_coa_pre1',
        conceptFa: 'پایستگی جرم رسوب در امتداد خط ساحل',
        conceptEn: 'Sediment Mass Conservation Along a Coastline',
        quickCheckFa: 'اگر سازه‌ای نیمی از ماسهٔ در حال حرکت در امتداد ساحل را پشت خود نگه دارد، برای ساحل پایین‌دست چه اتفاقی می‌افتد؟',
        quickCheckEn: 'If a coastal barrier traps half the longshore sand supply updrift, what happens to the downdrift shoreline?',
        remedialTitleFa: 'قانون سادهٔ بودجهٔ رسوب',
        remedialTitleEn: 'Simple Coastal Sediment-Budget Principle',
        remedialBodyFa:
          'ساحل مانند یک نوار نقالهٔ ماسه است: وقتی جریان ورودی به یک بازه کمتر از خروجی شود، موج کمبود را با برداشتن ماسه از خود ساحل جبران می‌کند و خط ساحل عقب‌نشینی (فرسایش) می‌یابد.',
        remedialBodyEn:
          'A sandy coast acts like a sediment conveyor belt: whenever sand inflow drops below outflow, waves strip sand from the beach itself, driving shoreline erosion.',
      },
      {
        id: 'f11_coa_pre2',
        conceptFa: 'تغییر سرعت و طول موج هنگام ورود به آب کم‌عمق',
        conceptEn: 'Wave Slowdown & Shoaling in Shallow Water',
        quickCheckFa: 'وقتی موج به ساحل کم‌عمق نزدیک می‌شود، دورهٔ تناوب ($T$) و طول موج ($L$) چگونه تغییر می‌کنند؟',
        quickCheckEn: 'As an ocean wave approaches a shallow beach, how do wave period $T$ and wavelength $L$ change?',
        remedialTitleFa: 'ثابت‌ماندن دورهٔ تناوب و کوتاه‌شدن طول موج',
        remedialTitleEn: 'Constant Period, Shortening Wavelength',
        remedialBodyFa:
          'دورهٔ تناوب $T$ ثابت می‌ماند، اما با کاهش عمق $d$ سرعت موج کمتر شده و طول موج $L$ کوتاه می‌شود؛ در نتیجه انرژی موج در فاصلهٔ کوتاه‌تری فشرده شده و ارتفاع موج افزایش می‌یابد تا در $H_b \\approx 0.78\\,d_b$ بشکند.',
        remedialBodyEn:
          'Wave period $T$ remains constant while shallower depth slows wave speed and shortens wavelength $L$, compressing energy into a steeper crest until breaking at $H_b \\approx 0.78\\,d_b$.',
      },
    ],
    interactiveWalkthroughs: [
      {
        id: 'f11_coa_wt1',
        titleFa: 'گام‌به‌گام: شکست موج محدود به عمق و جهش مکعبی سنگ آرمور',
        titleEn: 'Guided Audit: Depth-Limited Breaking & Cubic Armor Mass Scaling',
        level: 'intermediate',
        contextFa: 'ساحل ماسه‌ای با شیب بستر $m = 1/30$ تحت موج آب عمیق $H_0 = 2.5\\;\\text{m}$ و $T = 9.0\\;\\text{s}$ ($K_D = 2.0,\\; \\cot\\alpha = 2.0$):',
        contextEn: 'Open sandy coast with seabed slope $m = 1/30$ under deep-water wave $H_0 = 2.5\\;\\text{m},\\; T = 9.0\\;\\text{s}$ ($K_D = 2.0,\\; \\cot\\alpha = 2.0$):',
        steps: [
          {
            id: 'f11_coa_wt1_s1',
            promptFa: 'در یک بستر ساحلی، اگر موج طراحی در عمق $d_b = 3.64\\;\\text{m}$ به آستانهٔ شکست محدود به عمق ($H_b = 0.78\\,d_b$) برسد، ارتفاع موج شکننده $H_b$ چند متر است؟',
            promptEn: 'If a shoaling wave reaches depth-limited breaking ($H_b = 0.78\\,d_b$) at water depth $d_b = 3.64\\;\\text{m}$, what is the breaker height $H_b$ in meters?',
            inputType: 'number',
            expectedNumber: 2.84,
            tolerance: 0.05,
            unit: 'm',
            hintFa: 'رابطهٔ شکست عمقی: $H_b = 0.78 \\times d_b$.',
            hintEn: 'Depth-limited criterion: $H_b = 0.78 \\times d_b$.',
            simplerExampleFa: 'در عمق شکست $d_b = 4.0\\;\\text{m}$، ارتفاع شکست برابر $0.78\\times 4.0 = 3.12\\;\\text{m}$ است.',
            simplerExampleEn: 'At breaking depth $d_b = 4.0\\;\\text{m}$, breaker height is $0.78\\times 4.0 = 3.12\\;\\text{m}$.',
            deeperNoteFa: 'به دلیل پدیدهٔ کم‌عمق‌شدگی ($K_s = 1.135$)، ارتفاع شکست $2.84\\;\\text{m}$ از ارتفاع آب عمیق $2.50\\;\\text{m}$ بزرگ‌تر شده است.',
            deeperNoteEn: 'Because of wave shoaling ($K_s = 1.135$), breaking height ($2.84\\;\\text{m}$) actually exceeds deep-water $H_0 = 2.50\\;\\text{m}$.',
            remedialNoteFa: 'حاصل‌ضرب: $0.78 \\times 3.64 = 2.84\\;\\text{m}$.',
            remedialNoteEn: 'Multiply: $0.78 \\times 3.64 = 2.84\\;\\text{m}$.',
            solutionFa: '$H_b = 0.78 \\times 3.64 = 2.84\\;\\text{m}$.',
            solutionEn: '$H_b = 0.78 \\times 3.64 = 2.84\\;\\text{m}$.',
            solutionLatex: 'H_b = 0.78(3.64) = 2.84\\;\\text{m}',
            misconceptions: [
              {
                matchRange: [2.4, 2.6],
                feedbackFa: 'عدد $2.50\\;\\text{m}$ ارتفاع آب عمیق $H_0$ است؛ پیش از شکست، موج بر اثر کم‌عمق‌شدگی ($K_s = 1.135$) بلندتر شده و به $0.78\\times 3.64 = 2.84\\;\\text{m}$ می‌رسد.',
                feedbackEn: '$2.50\\;\\text{m}$ is deep-water $H_0$; shoaling amplifies the wave to $H_b = 0.78(3.64) = 2.84\\;\\text{m}$ at breaking.',
              },
            ],
          },
          {
            id: 'f11_coa_wt1_s2',
            promptFa: 'در برآورد مقدماتی هادسون، جرم سنگ آرمور برای $H_b = 2.84\\;\\text{m}$ برابر $3.80\\;\\text{t}$ است. اگر ارتفاع موج طراحی $+20\\%$ افزایش یابد، جرم جدید $M_{50}$ چند تن می‌شود؟',
            promptEn: 'Preliminary Hudson armor mass is $3.80\\;\\text{t}$ at $H_b = 2.84\\;\\text{m}$. If design wave height increases by $+20\\%$, what is the new required mass $M_{50}$ in tonnes?',
            inputType: 'number',
            expectedNumber: 6.56,
            tolerance: 0.12,
            unit: 't',
            hintFa: 'جرم سنگ آرمور با توان سوم ارتفاع موج ($H^3$) تغییر می‌کند: $3.80 \\times 1.2^3$.',
            hintEn: 'Armor mass scales cubically with wave height ($H^3$): $3.80 \\times 1.2^3$.',
            simplerExampleFa: 'اگر سنگ اولیه $1.0\\;\\text{t}$ باشد، $+20\\%$ افزایش ارتفاع موج آن را به $1.2^3 = 1.73\\;\\text{t}$ می‌رساند.',
            simplerExampleEn: 'For a $1.0\\;\\text{t}$ stone, a $+20\\%$ wave-height increase demands $1.2^3 = 1.73\\;\\text{t}$.',
            deeperNoteFa: 'همین توان سوم ($1.2^3 = 1.728$) نشان می‌دهد چرا برآورد دقیق اقلیم موج و عمق پنجه حیاتی‌ترین گام مهندسی موج‌شکن است.',
            deeperNoteEn: 'This cubic exponent ($1.2^3 = 1.728$) explains why accurate design-wave estimation is the single most sensitive parameter in breakwater design.',
            remedialNoteFa: '$3.80 \\times 1.728 = 6.56\\;\\text{t}$.',
            remedialNoteEn: '$3.80 \\times 1.728 = 6.56\\;\\text{t}$.',
            solutionFa: '$M_{50} = 3.80 \\times 1.2^3 = 6.56\\;\\text{t}$ ($+72.8\\%$ افزایش جرم).',
            solutionEn: '$M_{50} = 3.80 \\times 1.2^3 = 6.56\\;\\text{t}$ ($+72.8\\%$ mass jump).',
            solutionLatex: 'M_{50,+20\\%} = 3.80\\times (1.20)^3 = 6.56\\;\\text{t}',
            misconceptions: [
              {
                matchRange: [4.4, 4.7],
                feedbackFa: 'عدد $4.56\\;\\text{t}$ از تناسب خطی ($\\times 1.2$) به دست آمده، در حالی که جرم سنگ آرمور در هادسون با **مکعب ارتفاع موج ($H^3$)** متناسب است: $3.80 \\times 1.2^3 = 6.56\\;\\text{t}$.',
                feedbackEn: '$4.56\\;\\text{t}$ assumes linear scaling ($\\times 1.2$), but Hudson armor mass scales with the **cube of wave height ($H^3$)**: $3.80 \\times 1.2^3 = 6.56\\;\\text{t}$.',
              },
            ],
          },
        ],
      },
    ],
    tieredExercises: [
      {
        id: 'f11_coa_q1',
        category: 'quiz',
        categoryFa: 'بودجهٔ رسوب و حفاظت ساحلی',
        categoryEn: 'Sediment Budget & Coastal Defense',
        questionFa: 'ساخت یک آبخیز سنگی عمود بر ساحل (Groin) در مسیر انتقال رسوب کرانه‌ای چه الگوی کیفی‌ای در خط ساحل ایجاد می‌کند؟',
        questionEn: 'What qualitative shoreline pattern results from building a shore-normal rock groin across an active longshore drift?',
        optionsFa: [
          'رسوب‌گذاری در هر دو سمت بالادست و پایین‌دست به یک اندازه',
          'رسوب‌گذاری و پیشروی در سمت بالادست (Updrift) و گرسنگی رسوبی و فرسایش در سمت پایین‌دست (Downdrift)',
          'فرسایش در سمت بالادست و رسوب‌گذاری در سمت پایین‌دست',
          'توقف کامل شکست امواج در کل منطقهٔ خیزاب',
        ],
        optionsEn: [
          'Equal sediment accretion on both updrift and downdrift sides',
          'Updrift sediment accretion paired with downdrift starvation and accelerated erosion',
          'Updrift erosion paired with downdrift accretion',
          'Complete elimination of wave breaking across the surf zone',
        ],
        correctIndex: 1,
        solutionFa:
          'آبخیز بخشی از جریان انتقال رسوب کرانه‌ای را در سمت بالادست به دام می‌اندازد و با کاهش رسوب ورودی به بازهٔ پایین‌دست، موجب فرسایش تشدیدشده در سمت پایین‌دست می‌شود.',
        solutionEn:
          'A groin traps longshore sand on its updrift face, starving the downdrift reach of sediment and accelerating erosion downdrift.',
      },
      {
        id: 'f11_coa_q2',
        category: 'quiz',
        categoryFa: 'مرز مدل کیفی و فرمول هادسون',
        categoryEn: 'Qualitative vs. Quantitative & Hudson Scope',
        questionFa: 'کدام گزاره دربارهٔ برآورد مقدماتی موج‌شکن با فرمول هادسون و نمودارهای تکامل خط ساحل صحیح است؟',
        questionEn: 'Which statement accurately describes preliminary Hudson armor sizing and conceptual shoreline-evolution diagrams?',
        optionsFa: [
          'نمودار کیفی پلان ساحل می‌تواند نرخ دقیق عقب‌نشینی سالانه (متر/سال) را بدون دادهٔ اقلیم موج پیش‌بینی کند',
          'فرمول هادسون حساسیت مکعبی به ارتفاع موج ($H^3$) دارد اما دورهٔ تناوب ($T$)، مدت طوفان ($N$) و نفوذپذیری هسته ($P$) را لحاظ نمی‌کند',
          'برای طراحی موج‌شکن‌های سنگ‌ریزه‌ای باید از معادلهٔ موریسون شمع فراساحلی (ابزار ۲۸) استفاده کرد',
          'افزایش $+20\\%$ در ارتفاع موج طراحی تنها $+20\\%$ به جرم سنگ آرمور اضافه می‌کند',
        ],
        optionsEn: [
          'A qualitative plan-view diagram can reliably forecast exact shoreline retreat rates (m/yr) without wave climate data',
          'Hudson sizing scales with $H^3$ for preliminary intuition but omits wave period $T$, storm duration $N$, and core permeability $P$',
          'Rubble-mound breakwaters should be sized using the offshore monopile Morison calculator (Tool #28)',
          'A $+20\\%$ design wave-height increase raises required armor rock mass by only $+20\\%$',
        ],
        correctIndex: 1,
        solutionFa:
          'فرمول هادسون ($M_{50} \\propto H^3$) ابزار برآورد مقدماتی ارزشمندی است اما پارامترهای مهمی مانند $T, N, P, S$ را در نظر نمی‌گیرد و طراحی نهایی نیازمند روابط فن‌در‌میر و آزمایش فلوم موج است؛ همچنین نمودارهای خط ساحل صرفاً کیفی هستند.',
        solutionEn:
          'Hudson ($M_{50} \\propto H^3$) is a useful preliminary scoping equation but omits $T, N, P, S$, requiring Van der Meer and wave-flume validation for final design; conceptual shoreline sketches are strictly qualitative.',
      },
    ],
    crossFacultyLinks: [
      {
        facultyId: 'fac08',
        lessonId: 'f8_sediment_river',
        labelFa: 'مهندسی رسوب و فرسایش رودخانه (دانشکده ۸)',
        labelEn: 'Sediment Transport & River Morphology (Fac. 8)',
        relationFa: 'تأمین رسوب رودخانه‌ای به سواحل و مبانی مکانیک انتقال بار بستر و بار معلق',
        relationEn: 'Fluvial sand supply to coasts and fundamentals of bedload/suspended sediment transport',
        direction: 'prerequisite',
      },
      {
        facultyId: 'fac08',
        lessonId: 'f8_hydraulics',
        labelFa: 'هیدرولیک و انرژی جریان (دانشکده ۸)',
        labelEn: 'Hydraulics & Flow Energy (Fac. 8)',
        relationFa: 'پایستگی شار انرژی، استهلاک انرژی موج شکسته و آبشستگی موضعی پنجه',
        relationEn: 'Energy-flux conservation, breaking dissipation, and localized toe scour',
        direction: 'prerequisite',
      },
      {
        facultyId: 'fac11',
        lessonId: 'f11_offshore',
        labelFa: 'سازه‌های دریایی: موج اری و معادلهٔ موریسون (CE-996)',
        labelEn: 'Offshore Structures: Airy Wave & Morison Force (CE-996)',
        relationFa: 'پایهٔ رابطهٔ پراکندگی اری پیش از ورود موج به ناحیهٔ کم‌عمق‌شدگی و شکست ساحلی',
        relationEn: 'Linear Airy dispersion foundation before waves enter nearshore shoaling and breaking',
        direction: 'bidirectional',
      },
    ],
  },
};
