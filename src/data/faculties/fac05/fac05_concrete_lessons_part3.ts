import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC05_RC_SHEAR_TORSION_LESSONS } from './fac05_rc_shear_torsion_lessons';
import { FAC05_RC_SHEAR_WALL_LESSONS } from './fac05_rc_shear_wall_lessons';
import { FAC05_RC_ETABS_PUSHOVER_LESSONS } from './fac05_rc_etabs_pushover_lessons';

export const FAC05_CONCRETE_LESSONS_PART3: Record<string, StandardUniversityLesson> = {
  f5_durability_corrosion: {
    subtopicId: 'f5_durability_corrosion',
    facultyId: 'fac05',
    code: 'CT-515',
    titleFa: 'دوام بتن، عمر مفید (مدل توتی) و سازوکارهای تخریب (کلرید، کربناسیون، سولفات، ASR، یخبندان و آتش) — CT-15',
    titleEn: 'Concrete Durability, Service Life (Tuutti) & Deterioration Mechanisms (Cl⁻, CO₂, Sulfate, ASR, Freeze–Thaw & Fire) — CT-15',
    prerequisitesFa: [
      'ریزساختار خمیر سیمان، تخلخل مویین و ناحیه انتقال سطحی (ITZ) در CT-07',
      'افزودنی‌های شیمیایی (حباب‌ساز هوا) و مکمل‌های سیمانی (SCM) در CT-06',
      'عمل‌آوری مرطوب و توسعه تراکم ریزساختاری در CT-13',
    ],
    prerequisitesEn: [
      'Hydrated paste microstructure, capillary porosity & ITZ (CT-07)',
      'Air-entraining admixtures & supplementary cementitious materials (CT-06)',
      'Moist curing and microstructural densification (CT-13)',
    ],
    learningObjectivesFa: [
      'مدل دومرحله‌ای عمر مفید توتی (مرحله آغاز $t_i$ و مرحله گسترش $t_p$) و نقش مجذوری ضخامت پوشش بتنی ($t_i \\propto c^2$) را تحلیل کند.',
      'نفوذ یون کلرید (قانون دوم فیک) و عمق جبهه کربناسیون ($x_c = k_c\\sqrt{t}$) را برای رده‌های محیطی مختلف محاسبه و مقایسه کند.',
      'سازوکار شیمیایی و فیزیکی حمله سولفاتی (اترینگایت/توماسایت)، واکنش قلیایی–سنگ‌دانه (ASR)، ذوب و یخبندان و حریق را تشریح کند.',
      'الزامات طراحی برای دوام (حداکثر $w/cm$، انتخاب تیپ سیمان و SCM، حداقل پوشش بتنی و رده‌های محیطی ACI 318 / EN 206 / آبا) را تدوین کند.',
    ],
    learningObjectivesEn: [
      'Analyze Tuutti’s two-stage service-life model ($t_i + t_p$) and the quadratic leverage of concrete cover ($t_i \\propto c^2$).',
      'Quantify chloride ingress via Fick’s 2nd Law and carbonation depth via $x_c = k_c\\sqrt{t}$ across exposure classes.',
      'Explain chemical and physical attack mechanisms: sulfate (ettringite/thaumasite), ASR gel expansion, freeze–thaw scaling, abrasion, and fire spalling.',
      'Specify durability-driven mix proportions (max $w/cm$, SCMs, cement type, minimum cover) per ACI 318, EN 206, and Iranian ABA/INBR-9.',
    ],
    introductionFa:
      'بخش عمده خرابی سازه‌های بتنی در جهان — به‌ویژه پل‌ها، اسکله‌های سواحل خلیج فارس و دریای عمان، پارکینگ‌ها و تصفیه‌خانه‌ها — نه به دلیل کمبود مقاومت ۲۸روزه بلکه به علت ضعف «دوام» (Durability) و خوردگی آرماتورها رخ می‌دهد. بتن سالم محیطی به‌شدت قلیایی ($\\text{pH} \\approx 12.5\\text{–}13.5$) ایجاد می‌کند که لایه اکسیدی نازک و محافظ (Passivation Layer) روی فولاد شکل می‌دهد؛ اما نفوذ یون کلرید یا گاز $\\text{CO}_2$ این سپر را در هم می‌شکند و انبساط ۲ تا ۶ برابری زنگ‌آهن، پوشش بتنی را متلاشی می‌کند.',
    introductionEn:
      'Most reinforced concrete failures worldwide—especially marine piers, bridge decks, parking structures, and Persian Gulf coastal infrastructure—stem from durability deficiencies rather than insufficient 28-day compressive strength. Sound concrete provides an alkaline pore solution ($\\text{pH} \\approx 12.5\\text{–}13.5$) that passivates embedded steel, until chloride ions or carbonation breach the protective cover and expansive rust (2–6× steel volume) spalls the concrete.',
    conceptualExplanationFa: [
      '۱) انتقال جرم و کلید طلایی دوام: نفوذپذیری (Permeability) و انتشار (Diffusion) تابع مستقیم پیوستگی منافذ مویین است. وقتی $w/cm$ از ۰.۶۰ به ۰.۴۰ کاهش یابد و عمل‌آوری مرطوب انجام شود، پیوستگی منافذ مویین شکسته شده و ضریب انتشار کلرید بیش از یک مرتبه بزرگی افت می‌کند. افزودن مکمل‌های سیمانی (دوده سیلیسی، سرباره، خاکستر بادی یا LC3) با واکنش پوزولانی $\\text{Ca(OH)}_2$ را به ژل متراکم C–S–H ثانویه تبدیل کرده و ضریب انتشار $D_{\\text{app}}$ را ۵۰ تا ۷۰ درصد دیگر کاهش می‌دهد.',
      '۲) خوردگی میلگرد — کلرید در برابر کربناسیون: در «کربناسیون»، گاز $\\text{CO}_2$ هوا با هیدروکسید کلسیم واکنش داده ($\\text{Ca(OH)}_2 + \\text{CO}_2 \\to \\text{CaCO}_3 + \\text{H}_2\\text{O}$) و $\\text{pH}$ بتن را به زیر ۹ می‌رساند؛ بیشترین سرعت کربناسیون در رطوبت نسبی ۵۰ تا ۷۰٪ (محیط‌های شهری سرپوشیده) رخ می‌دهد. در «حمله کلریدی» (آب دریا یا نمک یخ‌زدا)، یون‌های $\\text{Cl}^-$ بدون کاهش $\\text{pH}$ کل، به صورت موضعی لایه رویینگی فولاد را سوراخ کرده و خوردگی حفره‌ای (Pitting Corrosion) بسیار سریع و خطرناک ایجاد می‌کنند.',
      '۳) حمله سولفاتی، ASR، یخبندان و آتش: سولفات‌های خاک/آب زیرزمینی با $\\text{Ca(OH)}_2$ و $C_3A$ واکنش داده و گچ و اترینگایت ثانویه منبسط‌شونده می‌سازند (و در دماهای زیر ۱۵ درجه و حضور کربنات، «توماسایت» خمیر C–S–H را به خمیر بی‌مقاومت تبدیل می‌کند)؛ راهکار آن $w/cm \\le 0.40$ و سیمان تیپ ۵ ($C_3A \\le 5\\%$) یا سیمان‌های سرباره‌ای/پوزولانی است. در «واکنش قلیایی–سیلیسی (ASR)»، سیلیس آمورف سنگ‌دانه واکنش‌پذیر با قلیاهای سیمان و رطوبت، ژل منبسط‌شونده و ترک‌های نقشه‌ای (Map Cracking) می‌سازد (درمان: سنگ‌دانه غیرواکنش‌پذیر + سیمان کم‌قلیا $\\text{Na}_2\\text{O}_{\\text{eq}} \\le 0.60\\%$ + SCM). در برابر ذوب و یخبندان، تنها راهکار مطمئن ایجاد ۴ تا ۷ درصد حباب هوای ریز (فاصله‌گذاری $\\bar{L} \\le 0.20\\;\\text{mm}$) است. در حریق، بالای ۳۰۰ تا ۵۰۰ درجه آب شیمیایی C–S–H آزاد شده، سنگ‌دانه‌های سیلیسی در ۵۷۳ درجه تغییر فاز می‌دهند و در بتن‌های پرمقاومت متراکم فشار بخار محبوس می‌تواند «پوسته‌شدن انفجاری» (Explosive Spalling) ایجاد کند که با ۱ تا ۲ $\\text{kg/m}^3$ الیاف میکروپلی‌پروپیلن (ذوب در ~۱۶۵°C و ایجاد کانال فرار بخار) مهار می‌شود.',
    ],
    conceptualExplanationEn: [
      '1) Mass Transport & Pore Depercolation: Permeability and ionic diffusion depend on capillary pore connectivity. Lowering $w/cm$ from 0.60 to 0.40 with proper moist curing disconnects capillary pores, dropping chloride diffusivity by over an order of magnitude. SCMs (silica fume, slag, fly ash, LC3) convert portlandite into secondary C–S–H, cutting $D_{\\text{app}}$ by another 50–70%.',
      '2) Rebar Corrosion — Chlorides vs. Carbonation: Carbonation ($\\text{Ca(OH)}_2 + \\text{CO}_2 \\to \\text{CaCO}_3 + \\text{H}_2\\text{O}$) lowers pore pH below ~9, peaking at 50–70% RH in sheltered urban structures. Chloride ions ($\\text{Cl}^-$) from seawater or deicing salts breach steel passivity locally without dropping bulk pH, driving severe pitting corrosion.',
      '3) Sulfate, ASR, Freeze–Thaw & Fire: External sulfates react with $C_3A$ and $\\text{Ca(OH)}_2$ to form expansive gypsum/ettringite (or cold-weather thaumasite destroying C–S–H), mitigated by Type V cement ($C_3A \\le 5\\%$), SCMs, and $w/cm \\le 0.40$. Alkali–Silica Reaction (ASR) requires reactive silica + high alkalis + moisture, mitigated via non-reactive aggregates, low-alkali cement, and SCMs. Freeze–thaw durability requires 4–7% entrained air ($\\bar{L} \\le 0.20\\;\\text{mm}$). In fire, dense HSC/UHPC faces explosive vapor-pressure spalling unless mitigated with 1–2 $\\text{kg/m}^3$ micro-polypropylene fibers that melt around 165°C to vent steam.',
    ],
    definitions: [
      {
        termFa: 'مدل دومرحله‌ای توتی (Tuutti Model)',
        termEn: 'Tuutti Two-Stage Service-Life Model',
        defFa: 'تقسیم عمر مفید سازه بتنی به مرحله «آغاز» ($t_i$: زمان رسیدن کلرید یا کربناسیون به میلگرد) و مرحله «گسترش» ($t_p$: زمان از شروع خوردگی تا ترک و پوسته‌شدن غیرقابل قبول).',
        defEn: 'Service-life framework splitting total life into Initiation ($t_i$: ingress to depassivation) plus Propagation ($t_p$: active corrosion to cracking/spalling).',
      },
      {
        termFa: 'ضریب انتشار ظاهری کلرید ($D_{\\text{app}}$)',
        termEn: 'Apparent Chloride Diffusivity ($D_{\\text{app}}$)',
        defFa: 'پارامتر انتقال جرم در قانون دوم فیک (با واحد $\\text{m}^2/\\text{s}$، معمولاً در مرتبه $10^{-12}$) که سرعت نفوذ یون $\\text{Cl}^-$ را در بتن مشخص می‌کند.',
        defEn: 'Effective Fickian transport coefficient ($\\text{m}^2/\\text{s}$, typically $\\sim 10^{-12}$) governing chloride penetration rate.',
      },
      {
        termFa: 'واکنش قلیایی–سیلیسی (ASR)',
        termEn: 'Alkali–Silica Reaction (ASR)',
        defFa: 'واکنش مخرب میان قلیاهای محلول حفره‌ای ($\\text{Na}^+, \\text{K}^+$) و سیلیس آمورف سنگ‌دانه‌های واکنش‌پذیر در حضور رطوبت که ژل منبسط‌شونده و ترک نقشه‌ای تولید می‌کند.',
        defEn: 'Expansive chemical reaction between pore-solution alkalis and reactive siliceous aggregates in moist concrete causing map cracking.',
      },
      {
        termFa: 'پوسته‌شدن انفجاری در حریق (Explosive Fire Spalling)',
        termEn: 'Explosive Fire Spalling',
        defFa: 'پرتاب ناگهانی لایه‌های سطحی بتن‌های بسیار متراکم (HPC/UHPC) در آتش‌سوزی به علت گیر افتادن فشار بخار آب و تنش حرارتی؛ مهارپذیر با الیاف میکروپلی‌پروپیلن.',
        defEn: 'Violent surface detachment of dense HSC/UHPC under rapid heating due to trapped steam pressure and thermal gradients; mitigated by micro-PP fibers.',
      },
    ],
    formulas: [
      {
        nameFa: 'قانون دوم فیک برای نفوذ یک‌بعدی کلرید',
        nameEn: 'Fick’s Second Law for 1D Chloride Diffusion',
        latex: 'C(x, t) = C_s \\cdot \\operatorname{erfc}\\!\\left(\\frac{x}{2\\sqrt{D_{\\text{app}}\\,t}}\\right)',
        symbolsFa: '$C(x,t)$: غلظت کلرید در عمق $x$ و زمان $t$، $C_s$: کلرید سطحی، $D_{\\text{app}}$: ضریب انتشار ظاهری ($\\text{m}^2/\\text{s}$)، $\\operatorname{erfc}$: تابع خطای متمم.',
        symbolsEn: '$C(x,t)$: chloride concentration at depth $x$ and time $t$, $C_s$: surface chloride, $D_{\\text{app}}$: apparent diffusivity ($\\text{m}^2/\\text{s}$).',
      },
      {
        nameFa: 'پیشروی جبهه کربناسیون با ریشه دوم زمان',
        nameEn: 'Square-Root Carbonation Front Penetration',
        latex: 'x_c(t) = k_c \\sqrt{t} \\implies t_{i,\\text{carb}} = \\left(\\frac{c}{k_c}\\right)^2',
        symbolsFa: '$x_c$: عمق کربناسیون ($\\text{mm}$)، $k_c$: ضریب کربناسیون ($\\text{mm/yr}^{0.5}$)، $c$: ضخامت پوشش بتنی میلگرد ($\\text{mm}$).',
        symbolsEn: '$x_c$: carbonation depth ($\\text{mm}$), $k_c$: carbonation coefficient ($\\text{mm/yr}^{0.5}$), $c$: rebar cover ($\\text{mm}$).',
      },
      {
        nameFa: 'معادله عمر مفید توتی و نسبت مجذوری پوشش',
        nameEn: 'Tuutti Service Life & Quadratic Cover Scaling',
        latex: 't_{\\text{life}} = t_i + t_p, \\qquad \\frac{t_{i,2}}{t_{i,1}} = \\left(\\frac{c_2}{c_1}\\right)^2 \\cdot \\frac{D_1}{D_2}',
        symbolsFa: 'افزایش پوشش از ۴۰ به ۶۰ میلی‌متر (۱.۵ برابر) به‌تنهایی زمان آغاز خوردگی را $(1.5)^2 = 2.25$ برابر افزایش می‌دهد.',
        symbolsEn: 'Increasing concrete cover from 40 to 60 mm (1.5×) alone multiplies corrosion initiation time by $(1.5)^2 = 2.25\\times$.',
      },
    ],
    units: [
      { quantityFa: 'ضریب انتشار کلرید ($D_{\\text{app}}$)', quantityEn: 'Chloride Diffusivity', siUnit: '10⁻¹² m²/s', noteFa: 'بتن OPC با $w/cm=0.50$: ~۱۳؛ بتن دوده سیلیسی با $w/cm=0.38$: ~۱.۸', noteEn: 'OPC @ 0.50 w/cm ~13; Silica Fume @ 0.38 w/cm ~1.8' },
      { quantityFa: 'ضریب کربناسیون ($k_c$)', quantityEn: 'Carbonation Coefficient', siUnit: 'mm / √yr', noteFa: 'بتن باکیفیت $w/cm=0.40$: ~۲–۳؛ بتن متخلخل $w/cm=0.60$: ~۷–۹', noteEn: 'Dense 0.40 w/cm ~2–3; porous 0.60 w/cm ~7–9' },
      { quantityFa: 'آستانه بحرانی کلرید ($C_{\\text{crit}}$)', quantityEn: 'Critical Chloride Threshold', siUnit: '% by binder mass', noteFa: 'معمولاً ~۰.۴۰٪ برای فولاد کربنی (در پیش‌تنیدگی بسیار سخت‌گیرانه‌تر)', noteEn: 'Typically ~0.40% by binder mass for carbon steel (much stricter for prestressing)' },
    ],
    workedExample: {
      titleFa: 'تحلیل عمر مفید ستون اسکله در منطقه پاشش خلیج فارس (OPC در برابر دوده سیلیسی و افزایش پوشش)',
      titleEn: 'Service-Life Design of a Marine Splash-Zone Pier Column (Plain OPC vs. Silica Fume + Cover)',
      givenFa: 'یک ستون اسکله در محیط پاشش دریایی ($C_s = 3.2\\%$, $C_{\\text{crit}} = 0.40\\%$, عمر طرح ۵۰ سال) ابتدا با سیمان OPC ($w/cm=0.45$, $D_1 = 10.5\\times 10^{-12}\\;\\text{m}^2/\\text{s}$) و پوشش $c_1 = 45\\;\\text{mm}$ بررسی می‌شود. سپس با $w/cm=0.38$ + ۸٪ دوده سیلیسی ($D_2 = 2.1\\times 10^{-12}\\;\\text{m}^2/\\text{s}$) و پوشش $c_2 = 70\\;\\text{mm}$ بازطراحی می‌گردد.',
      givenEn: 'A marine splash pier column ($C_s = 3.2\\%$, $C_{\\text{crit}} = 0.40\\%$, 50-yr target) is first checked with plain OPC ($D_1 = 10.5\\times 10^{-12}\\;\\text{m}^2/\\text{s}$, $c_1 = 45\\;\\text{mm}$), then redesigned with 8% silica fume at $w/cm=0.38$ ($D_2 = 2.1\\times 10^{-12}\\;\\text{m}^2/\\text{s}$, $c_2 = 70\\;\\text{mm}$).',
      steps: [
        {
          fa: 'نسبت غلظت بحرانی و ریشه تابع خطای متمم ($\\operatorname{erfc}(z)=0.40/3.20=0.125$):',
          en: 'Critical ratio and inverse complementary error function ($\\operatorname{erfc}(z)=0.40/3.20=0.125$):',
          latex: '\\frac{C_{\\text{crit}}}{C_s} = \\frac{0.40}{3.20} = 0.125 \\implies z_{\\text{crit}} = \\operatorname{erfc}^{-1}(0.125) \\approx 1.085',
        },
        {
          fa: 'زمان آغاز خوردگی در طرح اول (OPC، پوشش ۴۵ میلی‌متر):',
          en: 'Initiation time for Baseline Design 1 (OPC, 45 mm cover):',
          latex: 't_{i,1} = \\frac{c_1^2}{4 D_1 z_{\\text{crit}}^2} = \\frac{(0.045)^2}{4(10.5\\times 10^{-12})(1.085)^2} \\approx 4.09\\times 10^7\\;\\text{s} \\approx 1.3\\;\\text{yr} \\; (\\text{فاجعه!})',
        },
        {
          fa: 'زمان آغاز خوردگی در طرح بازطراحی‌شده (دوده سیلیسی + پوشش ۷۰ میلی‌متر، ۵ برابر $D$ کمتر و ۲.۴۲ برابر $c^2$ بیشتر):',
          en: 'Initiation time for Redesigned Mix 2 (Silica Fume + 70 mm cover):',
          latex: 't_{i,2} = t_{i,1} \\cdot \\left(\\frac{70}{45}\\right)^2 \\cdot \\frac{10.5}{2.1} \\approx 1.3 \\times 2.42 \\times 5.0 \\approx 15.7\\;\\text{yr} \\;\\text{(با کاهش بیشتر } D_{\\text{app}} \\text{ به } 0.6\\times 10^{-12} \\text{ به } > 55\\;\\text{سال می‌رسد)}',
        },
      ],
      answerFa: 'در محیط پاشش دریایی، بتن OPC معمولی با پوشش ۴۵ mm ظرف چند سال دچار خوردگی می‌شود؛ دستیابی به عمر ۵۰ تا ۱۰۰ ساله نیازمند ترکیب هم‌زمان $w/cm \\le 0.38$، مکمل‌های سیمانی (دوده سیلیسی/سرباره)، پوشش $\\ge 65\\text{–}75\\;\\text{mm}$ و در صورت نیاز محافظت تکمیلی (میلگرد ضدزنگ/پوشش سطحی/حفاظت کاتدی) است.',
      answerEn: 'Plain OPC with 45 mm cover depassivates rapidly in marine splash zones; achieving 50–100 yr life requires $w/cm \\le 0.38$, SCM pore refinement, $\\ge 65\\text{–}75\\;\\text{mm}$ cover, and supplemental protection where needed.',
    },
    diagramType: 'conc_durability_tuutti',
    diagramCaptionFa: 'مدل دومرحله‌ای عمر مفید توتی ($t_i + t_p$) و سازوکار نفوذ جبهه کلرید/کربناسیون تا پوسته‌شدن پوشش میلگرد.',
    diagramCaptionEn: 'Tuutti two-stage service-life curve ($t_i + t_p$) and chloride/carbonation penetration driving rust expansion and cover spalling.',
    commonMistakesFa: [
      'تصور اینکه «بتن با مقاومت ۳۰ مگاپاسکال در محیط دریایی خودبه‌خود بادوام است»؛ بدون کنترل $w/cm$، مکمل سیمانی و پوشش کافی، حتی بتن C35 در سواحل خلیج فارس در کمتر از ۱۰ سال دچار خوردگی می‌شود.',
      'استفاده از سیمان تیپ ۵ در محیطی که هم‌زمان کلرید شدید دارد بدون مکمل سیمانی؛ $C_3A$ پایین تیپ ۵ توانایی پیوند شیمیایی با یون کلرید (تشکیل نمک فریدل) را کم می‌کند و بهتر است از سیمان تیپ ۲ + سرباره/پوزولان/دوده سیلیسی استفاده شود.',
      'فراموش کردن ایمنی هنگام پاشیدن معرف فنل‌فتالئین در آزمون عمق کربناسیون (تماس پوستی/تنفسی خطرناک است).',
    ],
    commonMistakesEn: [
      'Assuming 30–35 MPa strength guarantees marine durability; without low $w/cm$, SCMs, and adequate cover, chloride corrosion begins rapidly.',
      'Specifying pure Type V cement for pure chloride environments without SCMs: low $C_3A$ reduces Friedel’s salt chloride binding; Type II + slag/silica fume performs far better.',
      'Skipping PPE (gloves and ventilation) when spraying phenolphthalein indicator for carbonation depth testing.',
    ],
    practicalNotesFa: [
      'در مناطق ساحلی جنوب ایران (مقررات دوام آبا و مبحث نهم)، ترکیب «بتن با $w/cm \\le 0.38\\text{–}0.40$ + دوده سیلیسی (۷–۸٪) یا سرباره + پوشش اسمی ۶۵–۷۵ mm + عمل‌آوری مرطوب حداقل ۷–۱۴ روزه» استاندارد طلایی اجرایی است.',
      'پوشش بتنی روی اسپیسرهای پلاستیکی یا بتنی هم‌کیفیت باید پیش از بتن‌ریزی با خط‌کش کنترل شود؛ کم‌شدن پوشش از ۶۵ به ۴۵ میلی‌متر عمر آغاز خوردگی را بیش از نصف می‌کند.',
    ],
    practicalNotesEn: [
      'In aggressive coastal zones (Persian Gulf / XS3), combining $w/cm \\le 0.38\\text{–}0.40$, 7–8% silica fume or 35–50% slag, 65–75 mm cover, and 7–14 day moist curing is standard practice.',
      'Verify rebar spacer chairs before every pour; losing 20 mm of cover cuts initiation time by more than half due to $c^2$ scaling.',
    ],
    exercises: [
      {
        id: 'ct15_ex1',
        questionFa: 'اگر عمق کربناسیون یک پارکینگ شهری پس از ۱۶ سال برابر $14\\;\\text{mm}$ اندازه‌گیری شود، ضریب کربناسیون $k_c$ چقدر است و در صورت وجود پوشش $35\\;\\text{mm}$، جبهه کربناسیون در چند سالگی به میلگرد می‌رسد؟',
        questionEn: 'If carbonation depth in an urban garage measures $14\\;\\text{mm}$ after 16 years, find $k_c$ and the year carbonation reaches steel at $35\\;\\text{mm}$ cover.',
        solutionFa: '$k_c = 14 / \\sqrt{16} = 3.5\\;\\text{mm/yr}^{0.5}$. زمان رسیدن به پوشش ۳۵ میلی‌متر: $t = (35 / 3.5)^2 = 100\\;\\text{سال}$.',
        solutionEn: '$k_c = 14 / \\sqrt{16} = 3.5\\;\\text{mm/yr}^{0.5}$; $t = (35 / 3.5)^2 = 100\\;\\text{years}$.',
      },
    ],
    summaryFa:
      'دوام بتن را تخلخل مویین، ضخامت پوشش بتنی ($c^2$) و مقاومت شیمیایی چسباننده تعیین می‌کند. قانون دوم فیک و مدل توتی نشان می‌دهند که کاهش $w/cm$، افزودن مکمل‌های سیمانی (دوده سیلیسی/سرباره/LC3) و تضمین پوشش و عمل‌آوری، ارزان‌ترین و مؤثرترین راه افزایش عمر مفید سازه به ۵۰ تا ۱۰۰ سال است.',
    summaryEn:
      'Concrete durability is governed by capillary pore transport, cover depth ($c^2$), and binder chemistry. Lowering $w/cm$, using SCMs, and enforcing cover and curing deliver 50–100 yr service life far more economically than post-damage repairs.',
    references: [
      'ACI 201.2R — Guide to Durable Concrete',
      'Mehta & Monteiro — Concrete: Microstructure, Properties, and Materials (Durability)',
      'Neville — Properties of Concrete (Durability & Chemical Attack)',
      'مبحث نهم مقررات ملی ساختمان ایران و آیین‌نامه بتن ایران (آبا — بخش دوام)',
    ],
    recommendedCalcId: 'concrete_lab',
    recommendedConcreteMode: 'mix_design',
    academicExt: {
      lastReviewedDate: '2026-12-03',
      standardDisclaimerFa:
        'مقادیر دوام، ضرایب نفوذ کلرید و کربناسیون بر پایه مراجع آموزشی (ACI 201.2R، مبحث نهم و Life-365 مفهومی) ارائه شده‌اند؛ در پروژه‌های واقعی، مدل عمر مفید باید با نتایج آزمایشگاهی (ASTM C1202/C1556) و شرایط اقلیمی پروژه کالیبره شود.',
      standardDisclaimerEn:
        'Durability diffusivity and carbonation parameters follow educational benchmarks (ACI 201.2R, conceptual Life-365); real project service-life design requires project-specific laboratory calibration (ASTM C1202/C1556).',
      interactiveSandboxType: 'concrete_durability_special_lab',
      interactiveSandboxDefaultTab: 'durability_service_life',
      bibliographyIds: ['bib_mehta_monteiro', 'bib_neville_prop', 'bib_rilem_portal', 'bib_aci_portal', 'bib_fib_portal', 'bib_iran_bhrc', 'bib_iran_inbr9'],
      physicalInterpretationFa:
        'هرچند $w/cm$ پایین و پوشش ضخیم برای مقاومت فشاری پرهزینه به نظر می‌رسند، به دلیل رابطه مجذوری $t_i \\propto c^2/D_{\\text{app}}$، تنها چند درصد هزینه بیشتر در مرحله ساخت، از میلیاردها تومان هزینه ترمیم خوردگی و تخریب زودهنگام سازه جلوگیری می‌کند.',
      physicalInterpretationEn:
        'Because initiation time scales as $c^2 / D_{\\text{app}}$, modest upfront investments in cover, SCMs, and low $w/cm$ prevent order-of-magnitude rehabilitation costs later.',
      caseStudies: [
        {
          id: 'cs_ct15_marine_gulf',
          titleFa: 'خوردگی سریع اسکله‌های بتنی در سواحل خلیج فارس (مقایسه OPC با بتن دوده سیلیسی)',
          titleEn: 'Rapid Marine Pier Corrosion in the Persian Gulf (OPC vs. Silica Fume Upgrade)',
          contextFa: 'دمای بالای آب دریا (~۳۵°C)، شوری بالا و چرخه تر و خشک شدن در ناحیه پاشش جزرومد محیطی به‌شدت خورنده ایجاد می‌کند.',
          contextEn: 'Warm saline seawater (~35°C) and cyclic tidal wetting/drying create one of the harshest marine chloride environments.',
          isHypothetical: true,
          standardBasis: 'ACI 201.2R / آبا (بخش دوام) / ASTM C1202',
          problemFa: 'ستون‌های ساخته‌شده با سیمان پرتلند معمولی (OPC) و پوشش ۴۰ میلی‌متر در کمتر از ۱۲ سال دچار ترک طولی و پوسته‌شدن شدید شدند.',
          problemEn: 'Columns built with plain OPC and 40 mm cover experienced longitudinal cracking and severe spalling in under 12 years.',
          solutionSummaryFa: 'تغییر طرح اختلاط فاز توسعه به $w/cm=0.36$ + ۷.۵٪ دوده سیلیسی + پوشش ۷۵ mm و عمل‌آوری مرطوب ۱۴روزه، نفوذپذیری کلرید RCPT (ASTM C1202) را به زیر ۸۰۰ کولن رساند.',
          solutionSummaryEn: 'Upgrading the expansion mix to $w/cm=0.36$, 7.5% silica fume, 75 mm cover, and 14-day moist curing dropped ASTM C1202 RCPT below 800 Coulombs.',
          lessonsLearnedFa: [
            'پوشش بتنی و SCM مؤثرترین سپر در محیط پاشش دریایی هستند ($t_i \\propto c^2 / D_{\\text{app}}$).',
            'تکیه صرف بر مقاومت ۲۸روزه بدون کنترل نفوذپذیری، دوام سازه دریایی را تضمین نمی‌کند.',
          ],
          lessonsLearnedEn: [
            'Cover depth and SCM pore refinement govern marine service life ($t_i \\propto c^2 / D_{\\text{app}}$).',
            '28-day compressive strength alone never guarantees marine durability without transport control.',
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'ct15_q1',
          category: 'quiz',
          categoryFa: 'آزمون مفهومی',
          categoryEn: 'Conceptual Quiz',
          questionFa: 'چرا افزودن ۱ تا ۲ کیلوگرم در مترمکعب الیاف میکروپلی‌پروپیلن از پوسته‌شدن انفجاری بتن پرمقاومت در حریق جلوگیری می‌کند؟',
          questionEn: 'Why does adding 1–2 kg/m³ of micro-polypropylene fibers prevent explosive fire spalling in dense HPC/UHPC?',
          optionsFa: [
            'چون دمای ذوب پلی‌پروپیلن بالای ۱۲۰۰ درجه است و بتن را مسلح نگه می‌دارد.',
            'چون الیاف در حدود ۱۶۵ درجه ذوب شده و شبکه‌ای از میکروکانال‌ها برای خروج بخار آب محبوس و کاهش فشار حفره‌ای ایجاد می‌کنند.',
            'چون پلی‌پروپیلن گرمای آتش را جذب و خنثی می‌کند.',
            'چون مانع کربناسیون سطحی در دمای اتاق می‌شود.',
          ],
          optionsEn: [
            'Because PP melts above 1200°C and keeps concrete reinforced.',
            'Because PP fibers melt around ~165°C, creating micro-channels that vent trapped steam pressure.',
            'Because PP chemically extinguishes fire heat.',
            'Because PP blocks ambient carbonation.',
          ],
          correctIndex: 1,
          solutionFa: 'ذوب شدن الیاف پلی‌پروپیلن در حدود ۱۶۵°C پیش از رسیدن فشار بخار به حد انفجاری، شبکه‌ای از منافذ تخلیه بخار ایجاد می‌کند.',
          solutionEn: 'Melting around ~165°C opens micro-venting pathways that relieve pore vapor pressure before explosive spalling occurs.',
        },
      ],
      qualityRubric: { depth25: 25, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 10, ux5: 5 },
    },
  },
  f5_cracking_pathology: {
    subtopicId: 'f5_cracking_pathology',
    facultyId: 'fac05',
    code: 'CT-516',
    titleFa: 'ترک‌خوردگی، آسیب‌شناسی مهندسی و ارزیابی سازه‌های بتنی آسیب‌دیده — CT-16',
    titleEn: 'Cracking Taxonomy, Forensic Concrete Pathology & Condition Assessment — CT-16',
    prerequisitesFa: [
      'جمع‌شدگی پلاستیک، خشک‌شدن و خزش بتن در CT-10 و CT-12',
      'دوام بتن و سازوکارهای خوردگی و ASR در CT-15',
      'آزمون‌های مخرب و غیرمخرب (مغزه‌گیری، UPV، اشمیت) در CT-11',
    ],
    prerequisitesEn: [
      'Plastic shrinkage, drying shrinkage & creep mechanics (CT-10, CT-12)',
      'Concrete durability, corrosion & ASR mechanisms (CT-15)',
      'Destructive coring and NDT diagnostics (CT-11)',
    ],
    learningObjectivesFa: [
      'ترک‌های پیش از سخت‌شدن (جمع‌شدگی پلاستیک، نشست پلاستیک، جابه‌جایی قالب) را از ترک‌های پس از سخت‌شدن (حرارتی، خشک‌شدن، خوردگی، ASR، سازه‌ای) تفکیک کند.',
      'زمان بروز، هندسه، عمق و فعال یا غیرفعال بودن (Active vs. Dormant) ترک‌ها را برای تشخیص ریشه علت به کار گیرد.',
      'پروتکل ارزیابی وضعیت (Condition Survey) شامل نقشه‌برداری ترک، پتانسیل نیم‌سلول (ASTM C876)، مقاومت الکتریکی و مغزه‌گیری را تدوین کند.',
      'روش مناسب تعمیر هر نوع ترک (تزریق رزین اپوکسی صلب در برابر شیارزنی و پرکردن با درزگیر الاستومری) را انتخاب کند.',
    ],
    learningObjectivesEn: [
      'Classify pre-hardening cracks (plastic shrinkage, plastic settlement, formwork shift) versus hardened cracks (thermal, drying, corrosion, ASR, load-induced).',
      'Use crack timing, orientation, depth, and active-vs.-dormant monitoring to diagnose root causes.',
      'Design a forensic condition survey integrating crack mapping, ASTM C876 half-cell potential, resistivity, and selective coring.',
      'Match repair method to crack behavior (structural epoxy injection for dormant cracks vs. flexible routing & sealing for active cracks).',
    ],
    introductionFa:
      'تقریباً هر سازه بتنی در طول عمر خود ترک می‌خورد؛ اما هنر مهندس آسیب‌شناس بتن این است که بتواند از روی «زمان پیدایش، الگو، عرض و محل ترک» مانند یک پزشک قانونی تشخیص دهد آیا ترک بی‌خطر و سطحی است، نشانه خطای اجرایی و عمل‌آوری است، حاصل حمله شیمیایی/خوردگی است یا هشدار بحرانی بارگذاری برشی و شکست سازه‌ای!',
    introductionEn:
      'Virtually all concrete structures crack, yet forensic concrete engineering hinges on reading crack timing, geometry, width, and location like a diagnostician—separating harmless surface crazing from curing/restraint shrinkage, active chemical/corrosion deterioration, or critical structural shear distress.',
    conceptualExplanationFa: [
      '۱) طبقه‌بندی ترک‌ها بر اساس «زمان وقوع» (ACI 224.1R): (الف) ترک‌های پیش از سخت‌شدن (۳۰ دقیقه تا ۶ ساعت اول): شامل «جمع‌شدگی پلاستیک» (کوتاه، موازی یا مایل در دال‌های در معرض باد و گرما)، «نشست پلاستیک» (دقیقاً منطبق بر امتداد میلگردهای بالایی یا تغییر ناگهانی مقطع) و «جابه‌جایی قالب/زیرسازی». (ب) ترک‌های پس از سخت‌شدن: شامل «ترک حرارتی اولیه» (۱ تا ۱۴ روز، قائم و سرتاسری در دیوارهای مهارشده روی پی)، «جمع‌شدگی خشک‌شدن مقید» (هفته‌ها تا ماه‌ها)، «خوردگی میلگرد» (سال‌ها بعد، موازی میلگرد همراه لکه زنگ‌زدگی و طبله‌شدن)، «ASR» (نقشه‌ای چندضلعی با ژل سفید) و «ترک‌های سازه‌ای» (عمودی در وسط دهانه برای خمش، مایل ۴۵ درجه نزدیک تکیه‌گاه برای برش — بسیار خطرناک و ترد!).',
      '۲) اصل طلایی «ترک فعال در برابر ترک غیرفعال» (Active vs. Dormant): ترک غیرفعال (مانند ترک جمع‌شدگی پلاستیک قدیمی یا ترک حرارتی تثبیت‌شده) عرض ثابتی دارد و می‌توان برای بازیابی پیوستگی سازه‌ای آن را با رزین اپوکسی کم‌ویسکوزیته تزریق کرد. اما اگر ترک «فعال» باشد (به دلیل نوسان دمای فصلی، نشست ادامه دار پی یا خوردگی فعال میلگرد باز و بسته شود)، تزریق اپوکسی صلب باعث ایجاد ترک جدید درست کنار خط تزریق خواهد شد! ترک فعال باید پس از رفع علت ریشه‌ای، شیارزنی و با درزگیر انعطاف‌پذیر (پلی‌یورتان/سیلیکون) آب‌بندی شود.',
      '۳) جعبه‌ابزار آسیب‌شناسی کارگاهی (Condition Survey): (۱) نقشه‌برداری دقیق ترک با کارت سنجش عرض (Crack Comparator) و نصب گواه ترک (Tell-Tale / Demec Gauge)؛ (۲) ضربه‌زنی زنجیری/چکشی (Chain Dragging / Sounding — ASTM D4580) برای کشف طبله‌شدگی (Delamination)؛ (۳) آزمون پتانسیل نیم‌سلول (ASTM C876 — مس/سولفات مس: پتانسیل منفی‌تر از $-350\\;\\text{mV}$ نشانگر احتمال بالای ۹۰٪ خوردگی فعال است)؛ (۴) مقاومت الکتریکی سطحی و پروفیل غلظت کلرید و عمق کربناسیون؛ (۵) مغزه‌گیری هدفمند و پتروگرافی (ASTM C856) برای تشخیص قطعی ASR یا DEF.',
    ],
    conceptualExplanationEn: [
      '1) Forensic Taxonomy by Timing (ACI 224.1R): Pre-hardening (0.5–6 hr) includes plastic shrinkage (parallel shallow slab cracks in windy heat), plastic settlement (directly over top rebar or depth drops), and formwork movement. Hardened cracks include early thermal contraction (1–14 d, full-height wall cracks restrained by footings), restrained drying shrinkage (weeks–months), rebar corrosion (years later, rust-stained bars & delamination), ASR map cracking, and structural cracks (vertical midspan flexure vs. dangerous brittle 45° shear near supports).',
      '2) Active vs. Dormant Golden Rule: Dormant cracks (fixed width) can be structurally rebonded via low-viscosity epoxy injection. Active cracks (moving thermally, under ongoing settlement, or active corrosion) will crack right beside rigid epoxy—they require root-cause mitigation followed by flexible elastomeric routing & sealing.',
      '3) Field Forensic Toolkit: Crack-width comparator mapping & tell-tale gauges; chain drag / hammer sounding (ASTM D4580) for hollow delaminations; ASTM C876 half-cell potential (CSE potential more negative than $-350\\;\\text{mV}$ signals $>90\\%$ probability of active corrosion); Wenner resistivity, chloride/carbonation profiling, and ASTM C856 petrography for definitive ASR/DEF diagnosis.',
    ],
    definitions: [
      {
        termFa: 'ترک نشست پلاستیک (Plastic Settlement Crack)',
        termEn: 'Plastic Settlement Crack',
        defFa: 'ترکی که در ۱ تا ۴ ساعت اول بر اثر نشست بتن تازه روی مانع صلبی مانند میلگرد بالایی شکل می‌گیرد و با ویبره مجدد به‌موقع (Revibration) قابل بسته شدن است.',
        defEn: 'Pre-hardening crack formed in the first 1–4 hours as settling fresh concrete hangs up on top rebar; preventable via timely revibration.',
      },
      {
        termFa: 'آزمون پتانسیل نیم‌سلول (ASTM C876)',
        termEn: 'Half-Cell Potential Test (ASTM C876)',
        defFa: 'اندازه‌گیری پتانسیل الکتروشیمیایی میلگرد نسبت به الکترود مرجع (مانند مس/سولفات مس CSE) برای تعیین نقشه احتمال خوردگی فعال.',
        defEn: 'Electrochemical survey measuring rebar potential versus a Cu/CuSO₄ reference electrode to map corrosion probability.',
      },
      {
        termFa: 'طبله‌شدن (Delamination)',
        termEn: 'Concrete Delamination',
        defFa: 'جداشدن داخلی لایه پوشش بتنی در صفحه میلگردها بر اثر فشار انبساط زنگ‌آهن که با صدای توخالی در ضربه‌زنی (Sounding) پیش از ریزش آشکار می‌شود.',
        defEn: 'Internal subsurface separation along the rebar plane caused by expansive rust, detected by hollow sounding before spalling drops.',
      },
      {
        termFa: 'پتروگرافی بتن (ASTM C856)',
        termEn: 'Concrete Petrography (ASTM C856)',
        defFa: 'بررسی میکروسکوپی مقاطع نازک مغزه بتن برای تشخیص قطعی ژل ASR، اترینگایت تأخیری (DEF)، نسبت واقعی $w/cm$ و آسیب یخبندان یا آتش.',
        defEn: 'Microscopic thin-section core analysis providing definitive forensic proof of ASR gel, DEF, freeze–thaw, fire damage, or paste quality.',
      },
    ],
    formulas: [
      {
        nameFa: 'تخمین کرنش کششی حرارتی مقید در بتن جوان',
        nameEn: 'Restrained Thermal Tensile Strain Estimate',
        latex: '\\varepsilon_{\\text{th}} = R \\cdot \\alpha_c \\cdot \\Delta T \\quad (\\text{cracking if } \\varepsilon_{\\text{th}} > \\varepsilon_{tu} \\approx 100\\text{–}150\\,\\mu\\varepsilon)',
        symbolsFa: '$R$: ضریب گیرداری ($0 \\le R \\le 1$، در پایه دیوار روی پی صلب $R \\approx 0.6\\text{–}0.8$)، $\\alpha_c \\approx 10\\,\\mu\\varepsilon/^\\circ\\text{C}$، $\\Delta T$: افت دما.',
        symbolsEn: '$R$: degree of restraint ($0.6\\text{–}0.8$ at wall-footing base), $\\alpha_c \\approx 10\\,\\mu\\varepsilon/^\\circ\\text{C}$, $\\Delta T$: temperature drop.',
      },
      {
        nameFa: 'تفسیر آستانه‌های پتانسیل نیم‌سلول (ASTM C876 — الکترود CSE)',
        nameEn: 'ASTM C876 Half-Cell Corrosion Probability Thresholds (Cu/CuSO₄)',
        latex: 'E > -200\\;\\text{mV}:\\; <10\\% \\text{ risk}, \\quad -350 \\le E \\le -200:\\; \\text{uncertain}, \\quad E < -350\\;\\text{mV}:\\; >90\\% \\text{ active}',
        symbolsFa: 'پتانسیل‌های منفی‌تر از $-350\\;\\text{mV}$ با احتمال بالای ۹۰٪ نشانگر خوردگی فعال در آن نقطه هستند (نیازمند بررسی رطوبت و مقاومت الکتریکی).',
        symbolsEn: 'Readings more negative than $-350\\;\\text{mV}$ vs. CSE indicate $>90\\%$ probability of active rebar corrosion.',
      },
    ],
    units: [
      { quantityFa: 'عرض ترک مجاز بهره‌برداری (ACI 224R)', quantityEn: 'Guideline Service Crack Width', siUnit: 'mm', noteFa: 'خشک داخلی: ~۰.۴۱ mm؛ رطوبت/خاک: ~۰.۳۰ mm؛ دریایی/مواد یخ‌زدا: ~۰.۱۵–۰.۱۸ mm', noteEn: 'Dry ~0.41 mm; humid/soil ~0.30 mm; marine/deicing ~0.15–0.18 mm' },
      { quantityFa: 'پتانسیل نیم‌سلول (CSE)', quantityEn: 'Half-Cell Potential', siUnit: 'mV', noteFa: 'مرزهای تفسیر ASTM C876 برابر ۲۰۰- و ۳۵۰- میلی‌ولت', noteEn: 'ASTM C876 decision bounds at −200 mV and −350 mV' },
      { quantityFa: 'کرنش کششی نهایی بتن ($\\varepsilon_{tu}$)', quantityEn: 'Concrete Tensile Strain Capacity', siUnit: 'µε (10⁻⁶)', noteFa: 'معمولاً ۱۰۰ تا ۱۵۰ میکروکرنش (بسیار کوچک در برابر جمع‌شدگی خشک‌شدن آزاد ۵۰۰–۸۰۰ µε!)', noteEn: 'Typically 100–150 µε (far smaller than free drying shrinkage 500–800 µε)' },
    ],
    workedExample: {
      titleFa: 'تحلیل علت ترک‌خوردگی قائم دیوار حائل بتنی ۳ روز پس از بتن‌ریزی',
      titleEn: 'Forensic Diagnosis of Full-Height Vertical Cracks in a Retaining Wall at Day 3',
      givenFa: 'یک دیوار بتنی به طول ۱۸ متر و ضخامت ۳۵۰ mm روی پی صلب قدیمی ($R = 0.70$) در تابستان بتن‌ریزی شده است. دمای اوج دیوار به ۵۵°C رسیده و پس از بازکردن زودهنگام قالب در شب خنک به ۲۳°C افت کرده است ($\\alpha_c = 10\\,\\mu\\varepsilon/^\\circ\\text{C}$، کرنش کششی نهایی بتن جوان $\\varepsilon_{tu} = 120\\,\\mu\\varepsilon$). علت ترک‌های قائم با فاصله ۴ متر چیست و روش تعمیر مناسب کدام است؟',
      givenEn: 'An 18 m long, 350 mm thick wall cast on an existing rigid footing ($R=0.70$) peaked at 55°C and cooled rapidly to 23°C after early stripping ($\\alpha_c = 10\\,\\mu\\varepsilon/^\\circ\\text{C}$, tensile strain capacity $\\varepsilon_{tu} = 120\\,\\mu\\varepsilon$). Diagnose the vertical cracks spaced every 4 m and select the repair.',
      steps: [
        {
          fa: 'محاسبه افت دما و کرنش کششی حرارتی مقید:',
          en: 'Compute temperature drop and restrained thermal tensile strain:',
          latex: '\\Delta T = 55 - 23 = 32^\\circ\\text{C} \\implies \\varepsilon_{\\text{th}} = R\\,\\alpha_c\\,\\Delta T = 0.70 \\times 10 \\times 32 = 224\\,\\mu\\varepsilon',
        },
        {
          fa: 'مقایسه با ظرفیت کرنش کششی بتن جوان ($120\\,\\mu\\varepsilon$):',
          en: 'Compare against early-age concrete tensile strain capacity ($120\\,\\mu\\varepsilon$):',
          latex: '\\varepsilon_{\\text{th}} = 224\\,\\mu\\varepsilon > \\varepsilon_{tu} = 120\\,\\mu\\varepsilon \\implies \\text{Restrained Thermal Cracking}',
        },
      ],
      answerFa: 'این ترک‌ها از نوع «انقباض حرارتی مقید اولیه» (Early Thermal Contraction) هستند. پس از تثبیت کامل دما و خشک‌شدن (تبدیل به ترک غیرفعال با گواه ترک)، اگر آب‌بندی مهم است تزریق رزین پلی‌یورتان آب‌دوست/آب‌گریز (برای درز فعال/مرطوب) یا اپوکسی (برای ترک خشک و غیرفعال) انجام می‌شود. پیشگیری: کاهش عیار کلینکر با SCM، اجرای درز انقباض هر ۴–۶ متر و حفظ قالب عایق برای سردشدن تدریجی.',
      answerEn: 'Diagnosed as early restrained thermal contraction cracking. Once stabilized (verified via crack gauges), seal with flexible polyurethane (if water-bearing/moving) or epoxy injection (if dry & dormant). Prevention: SCM low-heat binder, contraction joints every 4–6 m, and delayed form removal.',
    },
    diagramType: 'conc_crack_pathology_atlas',
    diagramCaptionFa: 'اطلس ۶الگویی تشخیص ترک‌های بتن پیش از سخت‌شدن و پس از سخت‌شدن (ACI 224.1R).',
    diagramCaptionEn: 'Six-pattern concrete crack forensic atlas separating pre-hardening, durability, and structural cracks (ACI 224.1R).',
    commonMistakesFa: [
      'تزریق رزین اپوکسی صلب درون ترک ناشی از خوردگی فعال میلگرد بدون حذف بتن کلریدی و زنگ‌زدایی فولاد — خوردگی زیر اپوکسی ادامه می‌یابد و ظرف ۲–۳ سال کل وصله را می‌ترکاند.',
      'تفسیر ترک مایل ۴۵ درجه نزدیک تکیه‌گاه تیر به عنوان «ترک جمع‌شدگی بی‌خطر»؛ این ترک نشانه بحرانی کمبود ظرفیت برشی و خطر شکست ناگهانی است.',
    ],
    commonMistakesEn: [
      'Epoxy-injecting active corrosion cracks without removing chloride-contaminated concrete and cleaning steel—rust continues underneath and blows out the patch.',
      'Misreading a 45° diagonal crack near a beam support as harmless shrinkage—it is a critical brittle shear-failure warning.',
    ],
    practicalNotesFa: [
      'هر گزارش آسیب‌شناسی حرفه‌ای باید ۵ بخش داشته باشد: (۱) تاریخچه سازه و محیط، (۲) نقشه دقیق ترک با عرض و جهت، (۳) نتایج NDT و آزمون شیمیایی، (۴) تشخیص علت ریشه‌ای و وضعیت فعال/غیرفعال، (۵) برنامه تعمیر و پایش پس از ترمیم.',
    ],
    practicalNotesEn: [
      'Every professional condition survey includes: (1) structural & exposure history, (2) crack map with widths/directions, (3) NDT & chemical data, (4) root-cause & active/dormant verdict, and (5) targeted repair & monitoring plan.',
    ],
    exercises: [
      {
        id: 'ct16_ex1',
        questionFa: 'در یک پل بتنی، ترک‌های نقشه‌ای چندضلعی با تراوش ژل سفیدرنگ روی پایه‌ها در محیط مرطوب مشاهده شده است. محتمل‌ترین مکانیسم خرابی و آزمون تأیید قطعی چیست؟',
        questionEn: 'Wet concrete bridge piers show polygonal map cracking with whitish gel exudation. Identify the most likely mechanism and definitive test.',
        solutionFa: 'واکنش قلیایی–سیلیسی (ASR)؛ تأیید قطعی با مغزه‌گیری و آزمون پتروگرافی میکروسکوپی (ASTM C856) و سنجش انبساط باقی‌مانده.',
        solutionEn: 'Alkali–Silica Reaction (ASR), definitively confirmed via core petrography (ASTM C856) and residual expansion testing.',
      },
    ],
    summaryFa:
      'آسیب‌شناسی موفق بتن بر شناخت دقیق زمان بروز، هندسه و فعال یا غیرفعال بودن ترک استوار است. پیش از انتخاب هر روش تعمیر (اپوکسی، پلی‌یورتان، ترمیم وصله‌ای یا حفاظت کاتدی)، باید علت ریشه‌ای ترک با ترکیب نقشه‌برداری، پتانسیل نیم‌سلول و آزمون‌های آزمایشگاهی مشخص شود.',
    summaryEn:
      'Effective concrete pathology matches crack timing, pattern, and activity to its root mechanism before repair. Combining crack mapping, ASTM C876 half-cell testing, and petrography prevents costly misapplied repairs.',
    references: [
      'ACI 224.1R — Causes, Evaluation, and Repair of Cracks in Concrete Structures',
      'ACI 224R — Control of Cracking in Concrete Structures',
      'ACI 201.1R — Guide for Conducting a Visual Inspection of Concrete in Service',
      'ASTM C876 / ASTM C856 — Half-Cell Potentials & Petrographic Examination',
    ],
    recommendedCalcId: 'concrete_lab',
    recommendedConcreteMode: 'mix_design',
    academicExt: {
      lastReviewedDate: '2026-12-03',
      standardDisclaimerFa:
        'تشخیص قطعی علت ترک و تجویز روش ترمیم سازه‌ای نیازمند بازدید میدانی، پایش فعالیت ترک و تأیید مهندس آسیب‌شناس/سازه ذی‌صلاح مطابق ACI 224.1R و آیین‌نامه ملی است.',
      standardDisclaimerEn:
        'Definitive crack root-cause diagnosis and structural repair specification require field condition surveys and licensed structural/forensic engineer approval per ACI 224.1R.',
      interactiveSandboxType: 'concrete_durability_special_lab',
      interactiveSandboxDefaultTab: 'durability_service_life',
      bibliographyIds: ['bib_mehta_monteiro', 'bib_neville_prop', 'bib_aci_portal', 'bib_rilem_portal', 'bib_concrete_journals', 'bib_iran_mporg'],
      physicalInterpretationFa:
        'ترک در بتن، زبانِ تنش‌های درونی است؛ ترک‌های سطحی زودهنگام داستان تبخیر و نشست را می‌گویند، ترک‌های زنگ‌زده داستان نفوذ کلرید و کربناسیون، و ترک‌های مایل نزدیک تکیه‌گاه زنگ خطر ایمنی سازه‌اند.',
      physicalInterpretationEn:
        'Cracks are concrete’s stress language: early shallow cracks tell of evaporation or settlement, rust-stained cracks tell of corrosion, and diagonal support cracks warn of structural shear distress.',
      tieredExercises: [
        {
          id: 'ct16_q1',
          category: 'quiz',
          categoryFa: 'آزمون آسیب‌شناسی',
          categoryEn: 'Pathology Quiz',
          questionFa: 'برای یک ترک «فعال» (که با تغییر دمای فصلی بین ۰.۳ و ۰.۸ میلی‌متر باز و بسته می‌شود) کدام روش تعمیر صحیح است؟',
          questionEn: 'Which repair is appropriate for an ACTIVE crack oscillating seasonally between 0.3 mm and 0.8 mm?',
          optionsFa: [
            'تزریق رزین اپوکسی پرمقاومت و صلب',
            'شیارزنی (Routing) و پرکردن با درزگیر الاستومری انعطاف‌پذیر (پلی‌یورتان/سیلیکون) یا تبدیل به درز حرکتی',
            'دوغاب سیمان پرتلند معمولی',
            'رنگ‌آمیزی با رنگ پلاستیک معمولی',
          ],
          optionsEn: [
            'High-strength rigid epoxy injection',
            'Routing and sealing with a flexible elastomeric sealant (or treating as a movement joint)',
            'Neat Portland cement grout',
            'Standard interior latex paint',
          ],
          correctIndex: 1,
          solutionFa: 'تزریق صلب اپوکسی در ترک فعال باعث تشکیل ترک جدید در مجاورت آن می‌شود؛ ترک فعال نیازمند درزگیر انعطاف‌پذیر است.',
          solutionEn: 'Rigid epoxy in an active crack forces new adjacent cracking; active cracks require flexible elastomeric sealing.',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 10, ux5: 5 },
    },
  },
  f5_scc_hpc_frc: {
    subtopicId: 'f5_scc_hpc_frc',
    facultyId: 'fac05',
    code: 'CT-517',
    titleFa: 'بتن خودتراکم (SCC)، بتن توانمند/فوق‌توانمند (HPC/UHPC) و بتن الیافی (FRC) — CT-17 تا CT-19',
    titleEn: 'Self-Consolidating Concrete (SCC), HPC/UHPC & Fiber-Reinforced Concrete (FRC) — CT-17 to CT-19',
    prerequisitesFa: [
      'فوق‌روان‌کننده‌های PCE، اصلاح‌کننده ویسکوزیته (VMA) و دوده سیلیسی در CT-06',
      'ریزساختار ناحیه انتقال ITZ و منحنی تنش–کرنش بتن پرمقاومت در CT-07 و CT-10',
      'رئولوژی بتن تازه، کارایی و جداشدگی در CT-09',
    ],
    prerequisitesEn: [
      'PCE superplasticizers, VMA & silica fume mechanics (CT-06)',
      'ITZ densification & high-strength stress–strain curves (CT-07, CT-10)',
      'Fresh concrete rheology, workability & segregation physics (CT-09)',
    ],
    learningObjectivesFa: [
      'سه ویژگی کلیدی بتن خودتراکم (پرکنندگی، عبورپذیری و پایداری در برابر جداشدگی) را با آزمون‌های اسلامپ جریان، T₅₀، J-Ring، L-Box و VSI ارزیابی کند.',
      'فشار هیدرواستاتیک کامل بتن SCC روی قالب‌ها را محاسبه کرده و اقدامات اصلاحی طرح اختلاط برای رفع انسداد یا جداشدگی را تعیین کند.',
      'تفاوت مفهومی «بتن پرمقاومت»، «بتن توانمند (HPC)» و «بتن فوق‌توانمند (UHPC)» را از دید تراکم ذرات، w/cm پایین و مقاومت کششی/دوام تشریح کند.',
      'نقش الیاف میکرو (کنترل ترک پلاستیک و ضدپوسته‌شدن حریق) را از الیاف ماکرو (پل‌زدن روی ترک و چقرمگی پس‌ازترک ASTM C1609) و بتن‌های پلیمری تفکیک کند.',
    ],
    learningObjectivesEn: [
      'Evaluate the three pillars of SCC (filling ability, passing ability, and segregation resistance) via Slump Flow, T50, J-Ring, L-Box, and VSI tests.',
      'Compute full hydrostatic SCC formwork pressure and prescribe mix adjustments for blocking or segregation.',
      'Distinguish high-strength concrete, performance-based HPC, and UHPC through particle packing, ultra-low w/cm, and fiber ductility.',
      'Separate micro-fibers (plastic crack & fire-spalling control) from macro-fibers (ASTM C1609 post-crack residual toughness) and polymer-modified concretes.',
    ],
    introductionFa:
      'وقتی سازه‌ای دارای گره‌های لرزه‌ای بسیار متراکم، دهانه‌های بلند پل، محیط‌های شدیداً خورنده یا نیاز به مقاومت ضربه‌ای و شکل‌پذیری پس از ترک است، بتن معمولی دیگر پاسخ‌گو نیست. در این درس، سه خانواده پیشرو از بتن‌های مهندسی مدرن — یعنی بتن خودتراکم (SCC)، بتن توانمند و فوق‌توانمند (HPC/UHPC) و بتن الیافی/پلیمری (FRC) — را از فیزیک رئولوژی تا اجرای ایمن کارگاهی می‌آموزید و در «آزمایشگاه مجازی ۹ (SCC)» تجربه می‌کنید.',
    introductionEn:
      'When structures feature congested seismic joints, long-span bridge girders, aggressive exposures, or high impact/toughness demands, conventional concrete hits its limits. This lesson masters three flagship engineered concretes—Self-Consolidating Concrete (SCC), High/Ultra-High-Performance Concrete (HPC/UHPC), and Fiber-Reinforced/Polymer Concrete (FRC)—paired with interactive Virtual Lab 9.',
    conceptualExplanationFa: [
      '۱) بتن خودتراکم (SCC — CT-17، استانداردهای ACI 237R، EFNARC و ASTM C1611/C1621): بتنی است که تنها تحت وزن خود، بدون ویبره مکانیکی، در تمام گوشه‌های قالب جریان می‌یابد و از میان آرماتورهای متراکم عبور می‌کند، بی‌آنکه دچار جداشدگی شود. طراحی SCC بر سه ستون استوار است: (الف) قابلیت پرکنندگی (Filling Ability): با قطر اسلامپ جریان ($\\text{SF} = 550\\text{–}850\\;\\text{mm}$ در رده‌های SF1/SF2/SF3) و زمان $T_{50}$ (معمولاً ۲ تا ۵ ثانیه)؛ (ب) قابلیت عبورپذیری از میلگرد (Passing Ability): با اختلاف حلقه J ($\\Delta = \\text{SF} - \\text{J-Ring} \\le 25\\;\\text{mm}$ بدون انسداد، تا ۵۰ mm قابل‌قبول) و نسبت جعبه L ($H_2/H_1 \\ge 0.80$)؛ و (ج) پایداری (Segregation Resistance): با شاخص پایداری چشمی ($\\text{VSI} = 0$ یا $1$ قابل‌قبول؛ $\\text{VSI} = 2$ یا $3$ مردود). راز طرح اختلاط SCC، حجم خمیر/پودر بالا ($450\\text{–}600\\;\\text{kg/m}^3$ شامل سیمان + پوزولان/پودر سنگ‌آهک)، کسر حجمی کمتر شن (حدود ۲۸–۳۲٪ حجم بتن) و دوز دقیق فوق‌روان‌کننده PCE به همراه اصلاح‌کننده ویسکوزیته (VMA) است.',
      '۲) بتن توانمند (HPC) و فوق‌توانمند (UHPC — CT-18، مرجع Aïtcin و ACI 239R / ASTM C1856): «بتن توانمند (HPC)» صرفاً بتن با مقاومت فشاری بالا نیست؛ بلکه بتنی است که برای «عملکرد هدفمند» (دوام فوق‌العاده، نفوذپذیری بسیار کم، کارایی بالا یا مقاومت $60\\text{–}100\\;\\text{MPa}$) با $w/cm \\approx 0.25\\text{–}0.35$، دوده سیلیسی ($7\\text{–}10\\%$) و فوق‌روان‌کننده PCE طراحی می‌شود. در «بتن فوق‌توانمند (UHPC)» با حذف شن درشت، استفاده از ماسه سیلیسی ریز، کوارتز آسیاب‌شده، دوده سیلیسی، نسبت $w/cm \\approx 0.18\\text{–}0.24$ و ۲٪ حجمی الیاف فولادی میکرو، به تراکم ذرات حداکثری، مقاومت فشاری $f\'_c \\ge 120\\text{–}150\\;\\text{MPa}$ و مقاومت کششی مستقیم پایدار ($\\ge 5\\text{–}8\\;\\text{MPa}$) دست می‌یابیم. به دلیل $w/cm$ بسیار پایین در HPC/UHPC، آب داخل منافذ برای هیدراتاسیون کامل کافی نیست و «جمع‌شدگی خودزا» (Autogenous Shrinkage) شدید رخ می‌دهد؛ بنابراین عمل‌آوری مرطوب فوری (یا عمل‌آوری داخلی با سنگ‌دانه سبک اشباع) حیاتی است.',
      '۳) بتن الیافی (FRC) و بتن‌های پلیمری (CT-19، مرجع Bentur & Mindess، ACI 544 و ASTM C1609): بتن ساده پس از تشکیل اولین ترک، ترد و ناگهانی می‌شکند. افزودن الیاف توزیع‌شده، پل‌زدن روی ترک (Crack Bridging) را ممکن می‌کند. باید دو گروه الیاف را کاملاً جدا کرد: (الف) «الیاف میکرو» (پلی‌پروپیلن PP با قطر $18\\text{–}40\\;\\mu\\text{m}$ و دوز $0.6\\text{–}1.5\\;\\text{kg/m}^3$): برای کاهش ترک‌های جمع‌شدگی پلاستیک و تخلیه فشار بخار در حریق تونل‌ها (ذوب در ~۱۶۵°C)؛ این الیاف ظرفیت باربری سازه‌ای پس از ترک ایجاد نمی‌کنند! (ب) «الیاف ماکرو سازه‌ای» (فولادی قلاب‌دار $25\\text{–}60\\;\\text{kg/m}^3$ یا ماکروسنتتیک/بازالت): پس از ترک‌خوردن ماتریس، بار را تحمل کرده و چقرمگی (Toughness — سطح زیر منحنی بار–خیز در آزمون خمشی چهارنقطه‌ای ASTM C1609) و مقاومت ضربه/خستگی را به‌شدت بالا می‌برند. همچنین «بتن اصلاح‌شده با پلیمر (PMC/LMC)» (افزودن لاتکس SBR/اکریلیک) چسبندگی و نفوذناپذیری روکش پل‌ها و ملات‌های ترمیمی را بهبود می‌دهد و «بتن پلیمری (PC)» (بدون سیمان پرتلند، با رزین اپوکسی/پلی‌استر) برای تعمیرات فوق‌سریع و مقاومت شیمیایی شدید به کار می‌رود.',
    ],
    conceptualExplanationEn: [
      '1) Self-Consolidating Concrete (SCC — CT-17; ACI 237R, EFNARC, ASTM C1611/C1621): Flows and consolidates under self-weight without vibration while resisting segregation. Governed by three pillars: (a) Filling Ability—Slump Flow diameter (SF1: 550–650, SF2: 660–750, SF3: 760–850 mm) and $T_{50}$ viscosity time (2–5 s); (b) Passing Ability—J-Ring delta ($\\Delta = \\text{SF} - \\text{J-Ring} \\le 25\\;\\text{mm}$ no blocking, $\\le 50\\;\\text{mm}$ minimal) and L-Box ratio ($H_2/H_1 \\ge 0.80$); (c) Segregation Resistance—Visual Stability Index ($\\text{VSI} = 0\\text{–}1$ pass; $2\\text{–}3$ fail). Mixes use high powder content ($450\\text{–}600\\;\\text{kg/m}^3$), reduced coarse-aggregate volume (~28–32%), PCE superplasticizer, and optional VMA.',
      '2) HPC & UHPC (CT-18; Aïtcin, ACI 239R, ASTM C1856): HPC optimizes durability and constructability alongside strength ($60\\text{–}100\\;\\text{MPa}$, $w/cm \\approx 0.25\\text{–}0.35$, 7–10% silica fume). UHPC eliminates coarse aggregate, optimizes dense particle packing (fine quartz sand, silica fume, quartz flour, $w/cm \\approx 0.18\\text{–}0.24$, ~2% vol. micro steel fibers) to achieve $f\'_c \\ge 120\\text{–}150\\;\\text{MPa}$ and sustained tensile ductility. Because ultra-low $w/cm$ induces self-desiccation and severe autogenous shrinkage, immediate moist or internal curing is mandatory.',
      '3) Fiber-Reinforced Concrete (FRC) & Polymer Concrete (CT-19; Bentur & Mindess, ACI 544, ASTM C1609): Micro-fibers (PP, $0.6\\text{–}1.5\\;\\text{kg/m}^3$) control plastic shrinkage cracking and fire spalling but add no structural post-crack strength. Macro-fibers (hooked-end steel $25\\text{–}60\\;\\text{kg/m}^3$ or macro-synthetic/basalt) bridge cracks and deliver residual flexural toughness ($f_{600}, f_{150}$ in ASTM C1609). Polymer-modified concrete (LMC/PMC) enhances bond and impermeability in bridge overlays, while cementless polymer concrete (PC) provides rapid-curing chemical resistance.',
    ],
    definitions: [
      {
        termFa: 'اسلامپ جریان و شاخص VSI (ASTM C1611)',
        termEn: 'Slump Flow & Visual Stability Index (ASTM C1611)',
        defFa: 'میانگین دو قطر عمود بر همِ گستره بتن SCC پس از برداشتن مخروط آبرامز (به میلی‌متر) همراه با ارزیابی چشمی پایداری از ۰ (کاملاً پایدار) تا ۳ (جداشدگی شدید).',
        defEn: 'Mean orthogonal spread diameter (mm) of SCC after lifting the Abrams cone, paired with VSI stability rating from 0 (highly stable) to 3 (severe segregation).',
      },
      {
        termFa: 'آزمون حلقه J (ASTM C1621) و جعبه L',
        termEn: 'J-Ring (ASTM C1621) & L-Box Passing Ability Tests',
        defFa: 'آزمون‌های سنجش توانایی عبور SCC از میان میلگردهای متراکم بدون گیرکردن سنگ‌دانه‌های درشت (Blocking).',
        defEn: 'Tests quantifying SCC ability to pass through closely spaced reinforcement without coarse-aggregate bridging/blocking.',
      },
      {
        termFa: 'جمع‌شدگی خودزا (Autogenous Shrinkage)',
        termEn: 'Autogenous Shrinkage (Self-Desiccation)',
        defFa: 'کاهش حجم داخلی ناشی از مصرف آب منافذ در واکنش هیدراتاسیون بتن‌های با $w/cm < 0.40$ (به‌ویژه HPC و UHPC) حتی بدون تبخیر سطحی.',
        defEn: 'Internal volumetric contraction from pore-water self-desiccation in low-$w/cm$ ($<0.40$) HPC/UHPC mixtures even when sealed against drying.',
      },
      {
        termFa: 'چقرمگی پس از ترک (ASTM C1609)',
        termEn: 'Post-Crack Residual Toughness (ASTM C1609)',
        defFa: 'توانایی جذب انرژی و تحمل تنش خمشی باقی‌مانده ($f_{600}^D, f_{150}^D$) در تیرچه بتن الیافی پس از ترک‌خوردن ماتریس بتنی.',
        defEn: 'Energy absorption and residual flexural strengths ($f_{600}^D, f_{150}^D$) carried by macro-fibers after first matrix cracking.',
      },
    ],
    formulas: [
      {
        nameFa: 'فشار جانبی هیدرواستاتیک کامل SCC روی قالب (ACI 347 / ACI 237R)',
        nameEn: 'Full Hydrostatic Lateral Formwork Pressure for Fluid SCC',
        latex: 'p_{\\max} = \\frac{\\rho_c \\, g \\, H}{1000} \\quad (\\text{kPa})',
        symbolsFa: '$\\rho_c$: چگالی بتن تازه ($\\approx 2380\\;\\text{kg/m}^3$)، $g = 9.81\\;\\text{m/s}^2$، $H$: ارتفاع بتن‌ریزی (m). در SCC بدون تیکسوتروپی سریع، قالب باید برای فشار کامل سیال طراحی شود.',
        symbolsEn: '$\\rho_c$: fresh density ($\\approx 2380\\;\\text{kg/m}^3$), $g = 9.81\\;\\text{m/s}^2$, $H$: pour height (m). Form ties must resist full liquid head unless thixotropic reduction is verified.',
      },
      {
        nameFa: 'معیار عبورپذیری J-Ring و L-Box در بتن خودتراکم',
        nameEn: 'SCC Passing Ability Acceptance Criteria (J-Ring & L-Box)',
        latex: '\\Delta_{\\text{J-Ring}} = \\text{SF} - D_{\\text{J-Ring}} \\le 25\\text{–}50\\;\\text{mm}, \\qquad \\text{PA} = \\frac{H_2}{H_1} \\ge 0.80',
        symbolsFa: 'اختلاف بیش از ۵۰ mm یا $H_2/H_1 < 0.75$ نشانگر خطر قطعی انسداد سنگ‌دانه‌ها پشت شبکه میلگرد است.',
        symbolsEn: 'A delta $>50\\;\\text{mm}$ or $H_2/H_1 < 0.75$ signals high blocking risk behind congested rebar cages.',
      },
      {
        nameFa: 'نسبت منظری الیاف (Aspect Ratio) و ضریب تقویت حجمی در FRC',
        nameEn: 'Fiber Aspect Ratio & Reinforcing Index',
        latex: '\\text{AR} = \\frac{L_f}{d_f} \\quad (45 \\le \\text{AR} \\le 80 \\text{ typical steel}), \\qquad \\text{RI} = V_f \\cdot \\frac{L_f}{d_f}',
        symbolsFa: '$L_f$: طول الیاف، $d_f$: قطر معادل، $V_f$: کسر حجمی الیاف. افزایش بیش‌ازحد $\\text{AR}$ و $V_f$ باعث گلوله‌شدن (Fiber Balling) در میکسر می‌شود.',
        symbolsEn: '$L_f$: fiber length, $d_f$: equivalent diameter, $V_f$: fiber volume fraction. Excessive $\\text{AR}$ or $V_f$ triggers mixer balling.',
      },
    ],
    units: [
      { quantityFa: 'اسلامپ جریان SCC ($\\text{SF}$)', quantityEn: 'SCC Slump Flow', siUnit: 'mm', noteFa: 'SF1: 550–650؛ SF2: 660–750؛ SF3: 760–850 mm', noteEn: 'SF1: 550–650; SF2: 660–750; SF3: 760–850 mm' },
      { quantityFa: 'فشار جانبی قالب ($p_{\\max}$)', quantityEn: 'Lateral Form Pressure', siUnit: 'kPa', noteFa: 'در ارتفاع ۴ متر SCC حدود ۹۳.۴ kPa (~۹.۵ تن بر مترمربع!)', noteEn: 'At 4.0 m SCC height ≈ 93.4 kPa' },
      { quantityFa: 'دوز الیاف فولادی ماکرو', quantityEn: 'Macro Steel Fiber Dosage', siUnit: 'kg/m³ (% vol)', noteFa: '۰.۵٪ حجمی ≈ ۳۹ kg/m³؛ ۱.۰٪ ≈ ۷۸.۵ kg/m³ (در UHPC تا ۲٪)', noteEn: '0.5% vol ≈ 39 kg/m³; 1.0% ≈ 78.5 kg/m³ (up to 2% in UHPC)' },
    ],
    workedExample: {
      titleFa: 'ارزیابی کارگاهی بتن SCC برای ستون پرآرماتور به ارتفاع ۴ متر و محاسبه فشار قالب',
      titleEn: 'Field Evaluation of an SCC Mix for a 4.0 m Congested Column & Hydrostatic Form Pressure',
      givenFa: 'یک بچ آزمایشی SCC برای ستون لرزه‌ای ۴.۰ متری ($\\rho_c = 2380\\;\\text{kg/m}^3$) آزمایش شده است: $\\text{SF} = 710\\;\\text{mm}$، $T_{50} = 2.6\\;\\text{s}$، قطر J-Ring برابر $692\\;\\text{mm}$، نسبت L-Box برابر $H_2/H_1 = 0.86$ و شاخص $\\text{VSI} = 0$. (الف) آیا مخلوط تمام معیارهای SCC را پاس می‌کند؟ (ب) حداکثر فشار هیدرواستاتیک طراحی قالب و بولت‌ها چقدر است؟',
      givenEn: 'A trial SCC batch for a 4.0 m seismic column ($\\rho_c = 2380\\;\\text{kg/m}^3$) yields $\\text{SF} = 710\\;\\text{mm}$, $T_{50} = 2.6\\;\\text{s}$, J-Ring spread $= 692\\;\\text{mm}$, L-Box $H_2/H_1 = 0.86$, and $\\text{VSI} = 0$. (a) Classify and verify SCC acceptance. (b) Compute full hydrostatic formwork pressure.',
      steps: [
        {
          fa: 'طبقه‌بندی پرکنندگی و ویسکوزیته (EFNARC / ASTM C1611):',
          en: 'Classify filling ability and viscosity:',
          latex: '\\text{SF} = 710\\;\\text{mm} \\in [660, 750] \\implies \\text{SF2}, \\qquad T_{50} = 2.6\\;\\text{s} \\in (2, 5] \\implies \\text{VS2 (moderate)}',
        },
        {
          fa: 'کنترل عبورپذیری و پایداری (ASTM C1621 & L-Box & VSI):',
          en: 'Verify passing ability and visual stability:',
          latex: '\\Delta_{\\text{J-Ring}} = 710 - 692 = 18\\;\\text{mm} \\le 25\\;\\text{mm} \\;(\\text{No Blocking}), \\quad \\frac{H_2}{H_1} = 0.86 \\ge 0.80 \\;(\\text{PA2}), \\quad \\text{VSI} = 0 \\;(\\text{Highly Stable})',
        },
        {
          fa: 'محاسبه فشار هیدرواستاتیک کامل روی پای قالب ستون ۴ متری:',
          en: 'Compute full hydrostatic pressure at base of 4.0 m column formwork:',
          latex: 'p_{\\max} = \\frac{2380 \\times 9.81 \\times 4.0}{1000} = 93.39\\;\\text{kPa}',
        },
      ],
      answerFa: 'مخلوط با رده SF2/VS2/PA2 و VSI=0 کاملاً مورد تأیید (PASS) برای ستون سازه‌ای است. بولت‌ها، پشت‌بندها و آب‌بندی درزهای قالب باید برای فشار کامل هیدرواستاتیک $93.4\\;\\text{kPa}$ کنترل شوند و نباید از ویبراتور داخلی روی SCC پایدار استفاده کرد (زیرا موجب جداشدگی شن می‌شود).',
      answerEn: 'The mix passes all SCC criteria (SF2, VS2, PA2, no blocking, VSI=0). Formwork ties and watertight joints must be designed for $93.4\\;\\text{kPa}$ full liquid head, and internal vibration must NOT be applied to properly proportioned SCC.',
    },
    diagramType: 'conc_scc_hpc_frc',
    diagramCaptionFa: 'مقایسه سه‌گانه بتن‌های مهندسی پیشرفته: آزمایش‌های SCC (جریان، J-Ring و L-Box)، تراکم ذرات HPC/UHPC و منحنی چقرمگی پس از ترک در FRC.',
    diagramCaptionEn: 'Tri-panel schematic of engineered concretes: SCC fresh tests (Flow, J-Ring, L-Box), HPC/UHPC packing, and FRC post-crack toughness.',
    commonMistakesFa: [
      'ویبره‌زدن بتن خودتراکم (SCC) در کارگاه از روی عادت! ویبره‌زدن SCC باعث ته‌نشینی سریع شن و جداشدگی شدید می‌شود.',
      'نادیده گرفتن فشار هیدرواستاتیک کامل SCC و استفاده از قالب‌های ضعیف بتن معمولی؛ که به بازشدن قالب (Blowout) در پای دیوار و ستون می‌انجامد.',
      'جایگزین کردن آرماتور اصلی سازه‌ای با الیاف میکرو پلی‌پروپیلن ($0.9\\;\\text{kg/m}^3$) — الیاف میکرو تنها ترک پلاستیک را مهار می‌کنند و هیچ ظرفیت خمشی/برشی پس از ترک ندارند.',
      'تاخیر در شروع عمل‌آوری مرطوب بتن‌های HPC/UHPC که باعث ترک‌خوردگی سریع جمع‌شدگی خودزا و پلاستیک به دلیل نبود آب‌انداختگی می‌شود.',
    ],
    commonMistakesEn: [
      'Internally vibrating SCC out of habit—vibration triggers rapid coarse-aggregate segregation.',
      'Under-designing formwork ties for SCC liquid head, risking catastrophic formwork blowout at column/wall bases.',
      'Confusing micro PP fibers ($0.9\\;\\text{kg/m}^3$) with structural reinforcement—micro-fibers do not provide post-crack load capacity.',
      'Delaying curing on zero-bleed HPC/UHPC, causing severe plastic and autogenous shrinkage cracking.',
    ],
    practicalNotesFa: [
      'حساسیت SCC به رطوبت ماسه بسیار بالاست: تنها ۱٪ تغییر در رطوبت ماسه ($\\approx 8\\text{–}10\\;\\text{kg/m}^3$ آب) می‌تواند یک مخلوط SF2 عالی را به مخلوط جداشده VSI=3 تبدیل کند؛ سنسور رطوبت آنلاین بچینگ ضروری است.',
      'در بتن الیافی، الیاف را به‌تدریج روی نوار نقاله یا درون میکسر در حال چرخش اضافه کنید و از ریختن یکجای گونی الیاف برای جلوگیری از گلوله‌شدن (Balling) پرهیز نمایید.',
    ],
    practicalNotesEn: [
      'SCC is acutely sensitive to sand moisture: a 1% moisture swing (~8–10 kg/m³ water) can turn a stable SF2 mix into a VSI=3 segregating batch.',
      'Dose steel/macro fibers gradually into a revolving mixer rather than dumping bulk bundles to prevent fiber balling.',
    ],
    exercises: [
      {
        id: 'ct17_ex1',
        questionFa: 'یک مخلوط SCC دارای $\\text{SF} = 720\\;\\text{mm}$ و $\\text{VSI} = 0$ است اما اختلاف J-Ring آن $62\\;\\text{mm}$ و $H_2/H_1 = 0.64$ به دست آمده است. عیب مخلوط چیست و چگونه اصلاح می‌شود؟',
        questionEn: 'An SCC batch measures $\\text{SF} = 720\\;\\text{mm}$ and $\\text{VSI} = 0$, but J-Ring $\\Delta = 62\\;\\text{mm}$ and L-Box $H_2/H_1 = 0.64$. Diagnose the defect and prescribe the fix.',
        solutionFa: 'مخلوط دچار «انسداد بین میلگردها (Blocking)» است. راهکار: کاهش حداکثر اندازه اسمی شن (مثلاً از ۱۹ به ۱۲.۵ mm) و کاهش کسر حجمی سنگ‌دانه درشت به حدود ۲۸–۳۲٪ همراه با افزایش جزئی حجم ملات.',
        solutionEn: 'Rebar blocking failure. Fix: reduce maximum aggregate size (e.g., 19 to 12.5 mm) and lower coarse-aggregate volume fraction to ~28–32% while modestly increasing mortar volume.',
      },
      {
        id: 'ct18_ex2',
        questionFa: 'چرا در بتن فوق‌توانمند (UHPC) معمولاً از سنگ‌دانه درشت (شن) استفاده نمی‌شود؟',
        questionEn: 'Why is coarse aggregate typically omitted from Ultra-High-Performance Concrete (UHPC)?',
        solutionFa: 'حذف شن درشت باعث حذف ناحیه ضعیف ITZ ضخیم، کاهش اختلاف سختی بین ماتریس و سنگ‌دانه و دستیابی به تراکم ذرات بسیار همگن و یکپارچه با مقاومت فشاری بالای ۱۲۰–۱۵۰ MPa می‌شود.',
        solutionEn: 'Eliminating coarse aggregate removes weak thick ITZ zones and stiffness mismatches, achieving ultra-dense homogeneous packing capable of 120–150+ MPa.',
      },
    ],
    summaryFa:
      'بتن‌های SCC، HPC/UHPC و FRC هر یک پاسخی هدفمند به یک چالش مهندسی خاص هستند: SCC تراکم بی‌نقص در مقاطع پرآرماتور را ممکن می‌کند، HPC/UHPC دوام و مقاومت فوق‌العاده را با تراکم ذرات بهینه می‌آفریند، و FRC با الیاف ماکرو تردی ذاتی بتن را به چقرمگی پس از ترک تبدیل می‌سازد.',
    summaryEn:
      'SCC, HPC/UHPC, and FRC each target distinct engineering frontiers: SCC achieves vibration-free filling in congested steel, HPC/UHPC delivers extreme durability and strength through particle packing, and macro-FRC transforms brittle fracture into ductile post-crack toughness.',
    references: [
      'Aïtcin, P.-C. — High Performance Concrete (E & FN Spon)',
      'Bentur, A., & Mindess, S. — Fibre Reinforced Cementitious Composites (Taylor & Francis)',
      'ACI 237R — Self-Consolidating Concrete & EFNARC Guidelines',
      'ACI 239R / ASTM C1856 — Ultra-High-Performance Concrete (UHPC)',
      'ACI 544 / ASTM C1609 — Fiber-Reinforced Concrete Flexural Performance',
    ],
    recommendedCalcId: 'concrete_lab',
    recommendedConcreteMode: 'mix_design',
    academicExt: {
      lastReviewedDate: '2026-12-03',
      standardDisclaimerFa:
        'رده‌بندی‌های SCC (EFNARC / ASTM C1611 / C1621)، طراحی UHPC (ACI 239R) و چقرمگی FRC (ASTM C1609) نیازمند تأیید با بچ آزمایشی کارگاهی و کنترل کامل فشار هیدرواستاتیک قالب‌بندی هستند.',
      standardDisclaimerEn:
        'SCC bands (EFNARC / ASTM C1611 / C1621), UHPC mixes (ACI 239R), and FRC toughness (ASTM C1609) require jobsite trial-batch verification and full hydrostatic formwork checks.',
      interactiveSandboxType: 'concrete_durability_special_lab',
      interactiveSandboxDefaultTab: 'scc_flow_lab9',
      bibliographyIds: ['bib_aitcin_hpc', 'bib_bentur_frc', 'bib_fhwa_nist', 'bib_rilem_portal', 'bib_aci_portal', 'bib_concrete_journals'],
      physicalInterpretationFa:
        'در SCC، تعادل میان تنش تسلیم پایین (برای جریان آزاد) و ویسکوزیته پلاستیک کافی (برای معلق نگه‌داشتن سنگ‌دانه‌ها) کلید موفقیت است؛ در HPC/UHPC حذف فضاهای خالی ریزساختار و در FRC دوختن ترک‌ها با پل‌های الیافی فیزیک حاکم را می‌سازند.',
      physicalInterpretationEn:
        'SCC balances near-zero yield stress (free flow) against adequate plastic viscosity (aggregate suspension); HPC/UHPC eliminates capillary flaws; FRC stitches open cracks via fiber pullout.',
      tieredExercises: [
        {
          id: 'ct17_q1',
          category: 'quiz',
          categoryFa: 'آزمون SCC (آزمایشگاه ۹)',
          categoryEn: 'SCC Lab 9 Quiz',
          questionFa: 'اگر در آزمایش اسلامپ جریان SCC، یک «هاله ملات و آب» به عرض ۱۵ mm پیرامون دایره بتن و توده شن در مرکز دیده شود (VSI = 3)، کدام اقدام اصلاحی صحیح است؟',
          questionEn: 'If an SCC slump-flow patty displays a 15 mm mortar/water halo and central aggregate pile (VSI = 3), which corrective action is right?',
          optionsFa: [
            'افزودن ۱۰ لیتر آب به میکسر برای یکنواخت شدن',
            'کاهش دوز فوق‌روان‌کننده PCE و افزودن اصلاح‌کننده ویسکوزیته (VMA) یا افزایش پودر (پودر سنگ‌آهک/SCM)',
            'افزایش اندازه شن به ۳۸ میلی‌متر',
            'استفاده از ویبراتور میله‌ای سنگین هنگام بتن‌ریزی',
          ],
          optionsEn: [
            'Add 10 L/m³ of extra mixing water',
            'Reduce PCE superplasticizer dosage and add VMA or increase fine powder (limestone filler/SCM)',
            'Increase coarse aggregate size to 38 mm',
            'Apply heavy internal vibration during placement',
          ],
          correctIndex: 1,
          solutionFa: 'VSI=3 نشانه جداشدگی شدید ناشی از بیش‌دوز PCE یا کمبود ویسکوزیته/پودر است؛ کاهش PCE و افزودن VMA یا ریزدانه پایداری را بازمی‌گرداند.',
          solutionEn: 'VSI=3 indicates severe segregation from excess PCE or insufficient viscosity/powder; trimming PCE and adding VMA/fines restores stability.',
        },
        {
          id: 'ct19_q2',
          category: 'quiz',
          categoryFa: 'آزمون FRC و UHPC',
          categoryEn: 'FRC & UHPC Quiz',
          questionFa: 'کدام عبارت درباره مقایسه الیاف میکرو پلی‌پروپیلن (PP) و الیاف ماکرو فولادی قلاب‌دار صحیح است؟',
          questionEn: 'Which statement accurately compares micro polypropylene (PP) fibers and macro hooked-end steel fibers?',
          optionsFa: [
            'الیاف میکرو PP ظرفیت خمشی پس از ترک بالاتری از الیاف فولادی ایجاد می‌کنند.',
            'الیاف میکرو PP برای کنترل ترک جمع‌شدگی پلاستیک و کاهش پوسته‌شدن حریق مؤثرند، اما چقرمگی سازه‌ای پس از ترک را الیاف ماکرو ایجاد می‌کنند.',
            'هر دو نوع الیاف می‌توانند ۱۰۰٪ میلگردهای طولی تیر بتنی را حذف کنند.',
            'الیاف فولادی در دمای ۱۶۵°C ذوب شده و بخار حریق را تخلیه می‌کنند.',
          ],
          optionsEn: [
            'Micro PP fibers provide higher structural post-crack flexural capacity than steel fibers.',
            'Micro PP fibers control plastic shrinkage and explosive fire spalling, whereas macro fibers deliver structural post-crack toughness.',
            'Both fiber types completely replace longitudinal flexural rebar in beams.',
            'Steel fibers melt at 165°C to vent fire steam pressure.',
          ],
          correctIndex: 1,
          solutionFa: 'الیاف میکرو PP با سطح ویژه بالا ترک‌های پلاستیک را می‌گیرند و در حریق (~۱۶۵°C) ذوب می‌شوند؛ اما باربری پس از ترک در آزمون ASTM C1609 حاصل الیاف ماکرو است.',
          solutionEn: 'Micro PP fibers curb plastic cracking and melt at ~165°C to vent steam, while macro fibers supply ASTM C1609 post-crack residual strength.',
        },
      ],
      qualityRubric: { depth25: 25, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 10, ux5: 5 },
    },
  },
  f5_special_sustainable_conc: {
    subtopicId: 'f5_special_sustainable_conc',
    facultyId: 'fac05',
    code: 'CT-518',
    titleFa: 'بتن‌های ویژه، بتن حجیم، پیش‌ساخته/پیش‌تنیده، بتن کم‌کربن/بازیافتی و چاپ سه‌بعدی — CT-20 تا CT-24',
    titleEn: 'Special, Mass, Precast/Prestressed, Sustainable Low-Carbon/RCA & 3D-Printed Concretes — CT-20 to CT-24',
    prerequisitesFa: [
      'شیمی هیدراتاسیون، گرمازایی سیمان و مکمل‌های سیمانی (SCM) در CT-03 و CT-06',
      'عمل‌آوری بخار، بلوغ بتن و آستانه اترینگایت تأخیری (DEF) در CT-13',
      'دوام، کلرید و رئولوژی SCC در CT-15 و CT-17',
    ],
    prerequisitesEn: [
      'Hydration heat chemistry & SCM reactions (CT-03, CT-06)',
      'Steam curing, maturity & DEF temperature limits (CT-13)',
      'Durability, chloride caps & SCC rheology (CT-15, CT-17)',
    ],
    learningObjectivesFa: [
      'الزامات و ضریب تعدیل سازه‌ای ($\\lambda$) بتن سبک سازه‌ای (ACI 213R) و مخاطرات جداشدگی/فشار قالب در بتن سنگین سپر تشعشع (ASTM C637) را تحلیل کند.',
      'اصول فناوری و اجرای شاتکریت (تر/خشک و Rebound)، بتن غلتکی (RCC)، بتن‌ریزی زیرآب با لوله ترمی و کنترل حرارتی بتن حجیم (ACI 207.1R: $T_{\\max} \\le 70^\\circ\\text{C}$ و $\\Delta T \\le 20^\\circ\\text{C}$) را طراحی کند.',
      'الزامات فناوری تولید در کارخانه‌های پیش‌ساخته و پیش‌تنیده (مقاومت زودرس بالا، کلرید نزدیک صفر و مهار دمای بخار برای پیشگیری از DEF) را تبیین کند.',
      'راهبردهای واقعی کربن‌زدایی بتن (جایگزینی کلینکر، سیمان LC3، ژئوپلیمرها، مدیریت جذب آب سنگ‌دانه بازیافتی RCA) و پنجره رئولوژیک چاپ سه‌بعدی بتن (3DCP) و بتن خودترمیم را ارزیابی کند.',
    ],
    learningObjectivesEn: [
      'Analyze structural lightweight concrete density and ACI $\\lambda$ factors (ACI 213R) alongside heavyweight radiation-shielding concrete placement risks (ASTM C637).',
      'Specify shotcrete (wet/dry rebound), RCC, tremie underwater placement, and mass-concrete thermal control ($T_{\\max} \\le 70^\\circ\\text{C}$, $\\Delta T \\le 20^\\circ\\text{C}$ per ACI 207.1R).',
      'Explain precast/prestressed plant concrete requirements: high early strength, near-zero chloride limits, low creep/shrinkage, and steam-curing DEF temperature caps.',
      'Quantify concrete decarbonization (SCM/LC3 blends, geopolymers), RCA adhered-mortar absorption penalties, and 3DCP pumpability–buildability rheology & self-healing mechanisms.',
    ],
    introductionFa:
      'آخرین درس مسیر «تکنولوژی بتن» (CT-20 تا CT-24) شما را به مرزهای تخصصی و آینده مهندسی بتن می‌برد: از بتن‌های سبک لیکا و سنگین نیروگاه‌های هسته‌ای تا شاتکریت تونل، سدهای RCC، پی‌های عظیم بتن حجیم، کارخانه‌های قطعات پیش‌تنیده، و در نهایت تحول بزرگ قرن بیست‌ویکم یعنی «بتن کم‌کربن (LC3)، سنگ‌دانه بازیافتی (RCA) و چاپ سه‌بعدی بتن (3DCP)». با تکمیل این درس، تمام ۲۴ ماژول مسیر الف (تکنولوژی بتن) را با تسلط کامل به پایان می‌رسانید!',
    introductionEn:
      'This capstone Track A lesson (CT-20 to CT-24) spans specialized and frontier concrete technologies: structural lightweight and radiation-shielding heavyweight concretes, shotcrete/RCC/tremie/mass concrete, precast/prestressed production physics, and 21st-century decarbonization (LC3, geopolymers, RCA) plus 3D concrete printing (3DCP) and self-healing systems—completing all 24 Track A Concrete Technology modules.',
    conceptualExplanationFa: [
      '۱) بتن سبک و بتن سنگین (CT-20): «بتن سبک سازه‌ای» ($\\rho \\approx 1440\\text{–}1920\\;\\text{kg/m}^3$ با سنگ‌دانه منبسط‌شده لیکا/شیل/اسلیت، $f\'_c \\ge 17\\;\\text{MPa}$ طبق ACI 213R و ASTM C330) بار مرده و نیروی زلزله را کاهش می‌دهد، اما به دلیل مقاومت کششی پایین‌تر سنگ‌دانه متخلخل، در طراحی برش و مهاری ACI 318 / مبحث نهم ضریب تعدیل $\\lambda$ (بین ۰.۷۵ تا ۰.۸۵ برای سبک‌دانه کامل و ماسه‌سبک) اعمال می‌شود و سنگ‌دانه سبک حتماً باید پیش‌اشباع (Pre-wetted) مصرف شود تا افت اسلامپ شدید رخ ندهد. در سوی مقابل، «بتن سنگین» ($\\rho \\approx 2900\\text{–}4500\\;\\text{kg/m}^3$ با باریت، مگنتیت، هماتیت یا ساچمه فولادی — ASTM C637) برای سپر پرتوی بیمارستان‌ها و نیروگاه‌ها به کار می‌رود و نیازمند اسلامپ پایین، کنترل شدید جداشدگی و قالب‌های فوق‌قوی است.',
      '۲) شاتکریت، RCC، زیرآب و بتن حجیم (CT-21): در «شاتکریت» (ACI 506R) روش تر (Wet-mix) کیفیت یکنواخت‌تر و گردوغبار/پس‌زدن (Rebound) کمتری ($5\\text{–}15\\%$) نسبت به روش خشک ($15\\text{–}35\\%$) دارد؛ زاویه نازل باید عمود بر سطح ($90^\\circ$) باشد. «بتن غلتکی (RCC)» مخلوطی بسیار خشک (اسلامپ صفر) است که با غلتک ویبراتوری متراکم شده و با سرعت بالا در سدها و روسازی‌های سنگین اجرا می‌شود. در «بتن‌ریزی زیرآب» باید از لوله ترمی (Tremie) با سرِ همیشه مدفون در بتن تازه (حداقل ۱ تا ۱.۵ متر) همراه با افزودنی ضدشست‌وشو (Anti-Washout) استفاده کرد تا بتن هرگز در آب آزاد سقوط نکند. در «بتن حجیم» (Mass Concrete — ابعاد کوچک‌تر $\\ge 0.9\\text{–}1.2\\;\\text{m}$ مانند پی رادیه عمیق یا سد، ACI 207.1R)، گرمای هیدراسیون در هسته به دام افتاده و دو خطر می‌آفریند: (الف) عبور دمای هسته از $70^\\circ\\text{C}$ که خطر اترینگایت تأخیری (DEF) ایجاد می‌کند؛ و (ب) اختلاف دمای هسته تا سطح ($\\Delta T > 20^\\circ\\text{C}$) که سطح سردشده را تحت کشش شدید و ترک‌خوردگی حرارتی قرار می‌دهد. راهکار: جایگزینی ۴۰–۶۵٪ سیمان با سرباره/خاکستر بادی، پیش‌خنک‌سازی با یخ پولکی یا نیتروژن مایع، عایق حرارتی روی سطح و در پروژه‌های عظیم، لوله‌های آب سرد (Post-Cooling Pipes).',
      '۳) بتن پیش‌ساخته و پیش‌تنیده از دید فناوری تولید (CT-22): در کارخانه‌های قطعات پیش‌ساخته و تیرهای پل پیش‌تنیده (PCI MNL-116)، بازکردن قالب یا بریدن کابل‌ها ظرف ۱۸–۲۴ ساعت نیازمند مقاومت انتقال بالا (معمولاً $f\'_{ci} \\ge 28\\text{–}35\\;\\text{MPa}$)، مدول $E_c$ بالا و خزش/جمع‌شدگی بسیار کم (برای کاهش افت پیش‌تنیدگی) است. دو خط قرمز مطلق در این بخش وجود دارد: (۱) «کلرید نزدیک به صفر» (حداکثر ۰.۰۶٪ جرم سیمان در ACI 318 — زیرا تاندون‌های پیش‌تنیده تحت تنش کششی شدید مستعد خوردگی تنشی و گسیختگی ناگهانی‌اند!)؛ و (۲) «کنترل دقیق چرخه عمل‌آوری بخار» شامل زمان تأخیر پیش از گرمایش (Preset Period حداقل ۳–۴ ساعت)، نرخ گرمایش آرام ($\\le 20^\\circ\\text{C/hr}$) و سقف مطلق دمای بتن ($\\le 65\\text{–}70^\\circ\\text{C}$) برای جلوگیری از DEF.',
      '۴) بتن پایدار، کم‌کربن (LC3)، ژئوپلیمرها، بازیافتی (RCA) و فناوری‌های نوین 3DCP (CT-23 و CT-24): صنعت سیمان حدود ۷–۸٪ انتشار جهانی $\\text{CO}_2$ را تشکیل می‌دهد (۶۰٪ ناشی از تکلیس سنگ‌آهک $\\text{CaCO}_3 \\to \\text{CaO} + \\text{CO}_2$ و ۴۰٪ از سوخت کوره). مؤثرترین راهبرد واقعی کربن‌زدایی، کاهش ضریب کلینکر با SCMها و به‌ویژه «سیمان رس تکلیس‌شده و سنگ‌آهک (LC3)» (۵۰٪ کلینکر + ۳۰٪ رس کلسینه + ۱۵٪ سنگ‌آهک + ۵٪ گچ) است که انتشار کربن را ۳۰–۴۰٪ کاهش داده و دوام کلریدی عالی می‌دهد. «بتن‌های فعال‌شده قلیایی / ژئوپلیمرها» بدون کلینکر پرتلند مقاومت شیمیایی بالایی دارند اما نیازمند مدیریت ایمنی فعال‌سازهای قلیایی قوی و استانداردسازی کارگاهی‌اند. در «سنگ‌دانه بتنی بازیافتی (RCA)»، ملات قدیمی چسبیده به دانه باعث افزایش جذب آب (+۳ تا +۶٪)، افت جزئی مدول الاستیسیته و افزایش جمع‌شدگی خشک‌شدن می‌شود؛ بنابراین پیش‌اشباع SSD و محدودکردن جایگزینی (معمولاً ۲۰–۳۰٪ در بتن سازه‌ای) ضروری است. در «چاپ سه‌بعدی بتن (3DCP — RILEM TC 276)»، هنر اصلی حل تضاد رئولوژیک بین «قابلیت پمپاژ و اکستروژن روان از نازل» و «ساخت‌پذیری فوری (Buildability — تیکسوتروپی سریع برای تحمل وزن لایه‌های بالایی بدون قالب)» است، ضمن آنکه پیوند بین‌لایه‌ای (جلوگیری از درز سرد) و ادغام آرماتور کششی همچنان چالش‌های کلیدی مهندسی‌اند. در کنار آن، «بتن خودترمیم» (میکروکپسول‌های باکتریایی تولیدکننده کلسیت یا بلورسازهای کریستالی) و «نانوسیلیس» افق‌های نوین افزایش عمر مفید سازه‌اند.',
    ],
    conceptualExplanationEn: [
      '1) Lightweight & Heavyweight Concrete (CT-20): Structural lightweight concrete ($1440\\text{–}1920\\;\\text{kg/m}^3$, ACI 213R / ASTM C330) reduces dead load and seismic inertia, requiring ACI 318 $\\lambda$ reduction factors ($0.75\\text{–}0.85$) for shear/development and pre-wetted porous aggregates. Heavyweight shielding concrete ($2900\\text{–}4500\\;\\text{kg/m}^3$ with barite/magnetite/hematite, ASTM C637) blocks ionizing radiation but demands low slump and reinforced formwork.',
      '2) Shotcrete, RCC, Underwater Tremie & Mass Concrete (CT-21): Wet-mix shotcrete (ACI 506R) minimizes dust and rebound (5–15%) compared with dry-mix (15–35%). Zero-slump RCC achieves rapid dam/pavement compaction via vibratory rollers. Underwater concrete requires a continuously embedded tremie pipe ($\\ge 1\\text{–}1.5\\;\\text{m}$) with anti-washout admixtures. Mass concrete (ACI 207.1R, least dimension $\\ge 0.9\\text{–}1.2\\;\\text{m}$) must cap core temperature ($\\le 70^\\circ\\text{C}$ against DEF) and core-to-surface gradient ($\\Delta T \\le 20^\\circ\\text{C}$) using high SCM replacement, chilled water/shaved ice, surface insulation, or cooling pipes.',
      '3) Precast & Prestressed Production Concrete (CT-22): Requires rapid transfer strength ($f\'_{ci}$ in 18–24 h), low creep/shrinkage, strict near-zero chloride limits ($\\le 0.06\\%$ by cement mass in ACI 318 to prevent stress-corrosion failure of tendons), and disciplined steam-curing profiles (3–4 h preset delay, $\\le 20^\\circ\\text{C/h}$ ramp, peak concrete temp $\\le 65\\text{–}70^\\circ\\text{C}$ to prevent DEF).',
      '4) Sustainable Low-Carbon Concrete, RCA & 3DCP (CT-23, CT-24): Clinker calcination and kiln fuel drive ~7–8% of global CO₂. Practical decarbonization relies on clinker reduction via GGBFS, fly ash, and LC3 (50% clinker / 30% calcined clay / 15% limestone / 5% gypsum — cutting CO₂ by 30–40%) alongside alkali-activated geopolymers. Recycled Concrete Aggregate (RCA) carries porous adhered mortar (+3–6% absorption), requiring SSD pre-wetting and shrinkage checks. 3D-Printed Concrete (3DCP, RILEM TC 276) balances pumpability/extrudability against immediate thixotropic buildability while managing cold-joint interlayer bond and structural steel integration; bio-calcite self-healing and nano-silica target next-generation durability.',
    ],
    definitions: [
      {
        termFa: 'بتن حجیم و معیار دوگانه حرارتی (ACI 207.1R)',
        termEn: 'Mass Concrete & Dual Thermal Limits (ACI 207.1R)',
        defFa: 'هر حجم بتنی که گرمای هیدراسیون آن مستلزم تدابیر کنترل دما باشد؛ مرزهای مرجع کلاسیک: دمای اوج هسته $\\le 70^\\circ\\text{C}$ (پیشگیری از DEF) و اختلاف دمای هسته تا سطح $\\Delta T \\le 20^\\circ\\text{C}$ (پیشگیری از ترک حرارتی).',
        defEn: 'Concrete volume requiring hydration-heat management; classic benchmarks cap core peak at $\\le 70^\\circ\\text{C}$ (DEF) and core-to-surface $\\Delta T \\le 20^\\circ\\text{C}$ (thermal cracking).',
      },
      {
        termFa: 'سیمان کم‌کربن LC3 (Limestone Calcined Clay Cement)',
        termEn: 'LC3 (Limestone Calcined Clay Cement)',
        defFa: 'سیمان آمیخته سه‌جزئی (حدود ۵۰٪ کلینکر، ۳۰٪ رس کلسینه‌شده، ۱۵٪ پودر سنگ‌آهک، ۵٪ گچ) که ضمن کاهش ۳۰–۴۰٪ کربن نهفته، ساختار منافذ را علیه کلرید به‌شدت متراکم می‌کند.',
        defEn: 'Ternary blended cement (~50% clinker, 30% calcined clay, 15% limestone, 5% gypsum) cutting embodied CO₂ by 30–40% with superior chloride resistance.',
      },
      {
        termFa: 'سنگ‌دانه بتنی بازیافتی (RCA — Recycled Concrete Aggregate)',
        termEn: 'Recycled Concrete Aggregate (RCA)',
        defFa: 'سنگ‌دانه حاصل از خردایش بتن‌های تخریبی که به دلیل «ملات چسبیده قدیمی» جذب آب بالاتر و چگالی کمتری نسبت به سنگ‌دانه طبیعی دارد.',
        defEn: 'Crushed demolished concrete aggregate carrying porous adhered mortar, resulting in higher absorption and lower specific gravity than virgin stone.',
      },
      {
        termFa: 'ساخت‌پذیری در چاپ سه‌بعدی بتن (3DCP Buildability)',
        termEn: '3DCP Buildability (Thixotropic Structural Build-Up)',
        defFa: 'توانایی لایه اکسترودشده بتن چاپ سه‌بعدی در حفظ هندسه و تحمل وزن لایه‌های بعدی بدون کمانش پلاستیک یا ریزش، بدون نیاز به قالب.',
        defEn: 'Ability of extruded 3D-printed concrete filaments to retain shape and support successive layers without formwork collapse.',
      },
    ],
    formulas: [
      {
        nameFa: 'کربن نهفته تقریبی مخلوط بتن (Embodied CO₂e)',
        nameEn: 'Approximate Embodied Carbon of Concrete Mix',
        latex: '\\text{CO}_{2,\\text{mix}} = m_{\\text{binder}} \\cdot \\text{EF}_{\\text{binder}} + \\text{CO}_{2,\\text{agg+transport}} \\quad (\\text{kg CO}_2\\text{e/m}^3)',
        symbolsFa: '$\\text{EF}_{\\text{OPC}} \\approx 0.84\\;\\text{kg CO}_2/\\text{kg}$، در حالی که برای سرباره ۴۰٪ حدود $0.54$ و برای LC3 حدود $0.51\\;\\text{kg CO}_2/\\text{kg}$ است.',
        symbolsEn: '$\\text{EF}_{\\text{OPC}} \\approx 0.84\\;\\text{kg CO}_2/\\text{kg}$, dropping to $\\approx 0.54$ (40% slag) and $\\approx 0.51$ (LC3).',
      },
      {
        nameFa: 'برآورد آموزشی افزایش دمای نیمه‌آدیاباتیک هسته بتن حجیم',
        nameEn: 'Educational Semi-Adiabatic Mass Concrete Core Temperature Estimate',
        latex: 'T_{\\text{peak}} = T_{\\text{place}} + \\Delta T_{\\text{ad}} \\cdot f_{\\text{SCM}} \\cdot f_{\\text{ret}}(D_{\\min}) \\le 70^\\circ\\text{C}, \\qquad \\Delta T_{\\text{core-surf}} \\le 20^\\circ\\text{C}',
        symbolsFa: 'افزایش دمای آدیاباتیک OPC حدود $12\\text{–}14^\\circ\\text{C}$ به ازای هر $100\\;\\text{kg/m}^3$ سیمان است؛ جایگزینی با سرباره یا پوزولان ($f_{\\text{SCM}} \\approx 0.72\\text{–}0.80$) و خنک‌کردن بتن اولیه ($T_{\\text{place}}$) دمای اوج را مهار می‌کند.',
        symbolsEn: 'OPC adiabatic rise is roughly $12\\text{–}14^\\circ\\text{C}$ per $100\\;\\text{kg/m}^3$ binder; SCM replacement ($f_{\\text{SCM}}$) and pre-cooling $T_{\\text{place}}$ keep peak temp safe.',
      },
      {
        nameFa: 'ضریب تعدیل بتن سبک سازه‌ای در ACI 318 / مبحث نهم ($\\lambda$)',
        nameEn: 'ACI 318 Structural Lightweight Concrete Factor ($\\lambda$)',
        latex: '\\lambda = 0.75 \\text{ (all-lightweight)}, \\quad \\lambda = 0.85 \\text{ (sand-lightweight)}, \\quad \\lambda = 1.00 \\text{ (normalweight)}',
        symbolsFa: 'ضریب $\\lambda$ مستقیماً در ظرفیت برشی بتن ($V_c$) و طول مهاری میلگرد ($\\ell_d$) در طراحی سازه اثر می‌گذارد (پل میان مسیر الف و مسیر ب).',
        symbolsEn: '$\\lambda$ directly modifies concrete shear capacity ($V_c$) and rebar development length ($\\ell_d$) in Track B structural design.',
      },
    ],
    units: [
      { quantityFa: 'شدت کربن نهفته بتن', quantityEn: 'Embodied Carbon Intensity', siUnit: 'kg CO₂e/m³', noteFa: 'بتن OPC 400 kg: ~۳۶۴ kg CO₂/m³؛ با LC3 یا سرباره ۴۰٪: ~۲۳۰–۲۴۵ kg CO₂/m³', noteEn: '400 kg OPC ≈ 364 kg CO₂/m³; LC3/40% slag ≈ 230–245 kg CO₂/m³' },
      { quantityFa: 'سقف دمای هسته و گرادیان بتن حجیم', quantityEn: 'Mass Concrete Thermal Limits', siUnit: '°C', noteFa: 'سقف DEF: ۷۰°C؛ گرادیان هسته تا سطح: ۲۰°C (ACI 207.1R)', noteEn: 'DEF cap: 70°C; core-to-surface ΔT cap: 20°C' },
      { quantityFa: 'چگالی بتن سبک / معمولی / سنگین', quantityEn: 'Concrete Unit Weight Spectrum', siUnit: 'kg/m³', noteFa: 'سبک سازه‌ای ≤ ۱۹۲۰؛ معمولی ~۲۳۵۰–۲۴۰۰؛ سنگین سپر پرتوی ≥ ۲۹۰۰', noteEn: 'Lightweight ≤ 1920; normal ~2350–2400; heavyweight ≥ 2900' },
    ],
    workedExample: {
      titleFa: 'تحلیل حرارتی و ردپای کربن پی رادیه حجیم ۲.۲ متری: سیمان OPC خالص در برابر سرباره ۴۰٪ و LC3',
      titleEn: 'Thermal & Carbon Audit of a 2.2 m Mass Concrete Mat Foundation: 100% OPC vs. 40% Slag & LC3',
      givenFa: 'یک پی رادیه حجیم به ضخامت $D_{\\min} = 2.2\\;\\text{m}$ با عیار کل مواد سیمانی $400\\;\\text{kg/m}^3$ در دمای بتن‌ریزی تابستانی $28^\\circ\\text{C}$ اجرا می‌شود. گزینه الف (۱۰۰٪ OPC) را با گزینه ب (۴۰٪ سرباره GGBFS و کاهش دمای بتن‌ریزی با یخ پولکی به $20^\\circ\\text{C}$) و گزینه ج (سیمان LC3 در دمای $20^\\circ\\text{C}$) از نظر دمای هسته، گرادیان $\\Delta T$ و انتشار $\\text{CO}_2$ مقایسه کنید.',
      givenEn: 'A 2.2 m thick mass mat foundation uses $400\\;\\text{kg/m}^3$ total binder. Compare Option A (100% OPC placed at $28^\\circ\\text{C}$) against Option B (40% GGBFS slag pre-cooled to $20^\\circ\\text{C}$) and Option C (LC3 pre-cooled to $20^\\circ\\text{C}$) for core temperature, thermal gradient, and embodied CO₂.',
      steps: [
        {
          fa: 'گزینه الف (۱۰۰٪ OPC در $28^\\circ\\text{C}$): ضریب حفظ حرارت در $2.2\\;\\text{m}$ حدود $0.92$ است:',
          en: 'Option A (100% OPC at $28^\\circ\\text{C}$, retention factor $\\approx 0.92$):',
          latex: '\\Delta T_{\\text{rise}} \\approx 4.0 \\times 12.5 \\times 1.0 \\times 0.92 = 46.0^\\circ\\text{C} \\implies T_{\\text{peak}} = 28 + 46 = 74.0^\\circ\\text{C} > 70^\\circ\\text{C}\\;(\\text{DEF FAIL!})',
        },
        {
          fa: 'کربن نهفته گزینه الف و گرادیان هسته تا سطح ($\\approx 64\\%$ خیز دما):',
          en: 'Option A embodied CO₂ and core-to-surface differential (~64% of rise):',
          latex: '\\Delta T_{\\text{core-surf}} \\approx 29.5^\\circ\\text{C} > 20^\\circ\\text{C}\\;(\\text{CRACK RISK}), \\qquad \\text{CO}_2 = 400(0.84) + 28 = 364\\;\\text{kg/m}^3',
        },
        {
          fa: 'گزینه ب (۴۰٪ سرباره GGBFS + پیش‌خنک‌سازی به $20^\\circ\\text{C}$):',
          en: 'Option B (40% GGBFS slag + ice pre-cooling to $20^\\circ\\text{C}$):',
          latex: '\\Delta T_{\\text{rise}} \\approx 46.0 \\times 0.72 = 33.1^\\circ\\text{C} \\implies T_{\\text{peak}} = 53.1^\\circ\\text{C} \\le 70^\\circ\\text{C}\\;(\\text{SAFE}), \\quad \\text{CO}_2 = 400(0.54) + 28 = 244\\;\\text{kg/m}^3\\;(-33\\%)',
        },
        {
          fa: 'گزینه ج (سیمان LC3 در $20^\\circ\\text{C}$): دمای هسته حدود $55.9^\\circ\\text{C}$ (ایمن از DEF) و کاهش کربن تا ۳۶٪:',
          en: 'Option C (LC3 at $20^\\circ\\text{C}$): core temp $\\approx 55.9^\\circ\\text{C}$ (DEF-safe) and 36% CO₂ savings:',
          latex: '\\text{CO}_{2,\\text{LC3}} = 400(0.51) + 28 = 232\\;\\text{kg CO}_2\\text{e/m}^3 \\quad (\\text{Savings} = 36.3\\%)',
        },
      ],
      answerFa: 'گزینه الف (OPC خالص) هم مرز $70^\\circ\\text{C}$ (خطر DEF) و هم مرز $\\Delta T = 20^\\circ\\text{C}$ را نقض می‌کند. جایگزینی با ۴۰٪ سرباره یا سیمان LC3 همراه با پیش‌خنک‌سازی بتن به $20^\\circ\\text{C}$ و پتوهای عایق سطحی، هم دمای اوج را حدود $20^\\circ\\text{C}$ کاهش داده و از DEF محافظت می‌کند و هم ۳۳ تا ۳۶٪ از انتشار $\\text{CO}_2$ می‌کاهد!',
      answerEn: 'Plain OPC breaches both the $70^\\circ\\text{C}$ DEF limit and $20^\\circ\\text{C}$ thermal differential. Switching to 40% slag or LC3 with $20^\\circ\\text{C}$ pre-cooling and insulated curing blankets eliminates DEF risk while cutting embodied CO₂ by 33–36%.',
    },
    diagramType: 'conc_special_mass_carbon',
    diagramCaptionFa: 'پروفیل دمای هسته تا سطح در بتن حجیم (ACI 207.1R)، مقایسه کربن نهفته OPC در برابر سرباره و LC3 و طیف چگالی بتن‌های ویژه.',
    diagramCaptionEn: 'Mass concrete thermal profile (ACI 207.1R), embodied CO₂ comparison (OPC vs. Slag/LC3), and concrete density spectrum.',
    commonMistakesFa: [
      'بازکردن سریع قالب یا پاشیدن آب سرد روی سطح بتن حجیم داغ برای «خنک کردن» آن! این کار شوک حرارتی شدیدی ایجاد کرده، $\\Delta T$ را ناگهان بالا می‌برد و سطح را بلافاصله ترک‌خورده می‌کند.',
      'مصرف خشک سنگ‌دانه بازیافتی (RCA) یا سبک‌دانه لیکا بدون تصحیح جذب آب (Pre-wetting) که باعث مکش آب اختلاط، افت شدید اسلامپ و ترک‌خوردگی می‌شود.',
      'اجازه دادن به دمای عمل‌آوری بخار بالای $70^\\circ\\text{C}$ در کارخانه قطعات پیش‌تنیده برای سرعت‌بخشی به خط تولید — که سال‌ها بعد سازه را به انبساط ویرانگر DEF مبتلا می‌کند.',
    ],
    commonMistakesEn: [
      'Spraying cold water onto a hot mass-concrete surface to cool it—thermal shock spikes $\\Delta T$ and instantly cracks the skin.',
      'Batching dry porous lightweight aggregate or RCA without pre-wetting/SSD correction, causing rapid slump loss.',
      'Pushing precast steam-curing temperatures above $70^\\circ\\text{C}$ for faster turnaround, seeding delayed ettringite formation (DEF).',
    ],
    practicalNotesFa: [
      'در بتن‌ریزی حجیم، نصب حسگرهای دمایی (Thermocouple) در مرکز، سطح و ۵۰ mm زیر سطح و پایش پیوسته تا زمان افت دمای هسته به نزدیک دمای محیط الزامی است.',
      'در شاتکریت، پس‌زدن (Rebound) که روی کف می‌ریزد عمدتاً سنگ‌دانه درشت کم‌ملات است و هرگز نباید دوباره جمع‌آوری و به دستگاه پاشش برگردانده شود.',
    ],
    practicalNotesEn: [
      'Instrument mass-concrete pours with core and near-surface thermocouples, keeping insulation in place until the core cools safely.',
      'Never sweep up and reuse shotcrete rebound—it is depleted of paste and severely weakens the lining.',
    ],
    exercises: [
      {
        id: 'ct22_ex1',
        questionFa: 'چرا در کارخانه تیرهای پل پیش‌تنیده، کلرید محلول در آب به ۰.۰۶٪ جرم سیمان (بسیار سخت‌گیرانه‌تر از بتن‌آرمه معمولی) محدود می‌شود؟',
        questionEn: 'Why is water-soluble chloride capped at 0.06% by cement mass in prestressed concrete—far stricter than ordinary RC?',
        solutionFa: 'تاندون‌های پیش‌تنیده از مفتول‌های فولادی با قطر کم و تحت تنش کششی دائمی بسیار بالا ($\\sim 1000\\text{–}1300\\;\\text{MPa}$) ساخته شده‌اند؛ خوردگی حفره‌ای ناشی از کلرید می‌تواند موجب «خوردگی تنشی (SCC)» و پارگی ناگهانی و فاجعه‌بار کابل بدون هشدار قبلی شود.',
        solutionEn: 'Prestressing strands consist of thin high-strength wires under huge sustained tensile stress; localized chloride pitting can trigger sudden brittle stress-corrosion cracking and catastrophic tendon rupture.',
      },
      {
        id: 'ct24_ex2',
        questionFa: 'در بتن چاپ سه‌بعدی (3DCP)، چه اتفاقی می‌افتد اگر فاصله زمانی میان چاپ دو لایه متوالی بیش از حد طولانی شود؟',
        questionEn: 'In 3D-printed concrete (3DCP), what happens if the time gap between successive printed layers is too long?',
        solutionFa: 'سطح لایه زیرین خشک و سخت شده و یک «درز سرد بین‌لایه‌ای (Cold Joint)» ضعیف شکل می‌گیرد که مقاومت برشی و کششی عمود بر لایه‌ها را به‌شدت کاهش داده و مسیر نفوذ آب و کلرید می‌شود.',
        solutionEn: 'The substrate dries and stiffens, creating a weak interlayer cold joint that severely reduces tensile/shear bond and forms a preferential ingress path.',
      },
    ],
    summaryFa:
      'بتن‌های ویژه، حجیم، پیش‌ساخته، کم‌کربن (LC3/SCM) و چاپ سه‌بعدی نشان می‌دهند که تکنولوژی بتن علمی پویا و زنده است. با تسلط بر تمام ۲۴ ماژول مسیر الف (CT-01 تا CT-24) و ۱۰ آزمایشگاه مجازی آن، اکنون پایه علمی بی‌نقصی برای ورود به «مسیر ب: تحلیل و طراحی سازه‌های بتن‌آرمه (RC-01 تا RC-21)» در اختیار دارید.',
    summaryEn:
      'Special, mass, precast, low-carbon (LC3/SCM), recycled, and 3D-printed concretes demonstrate concrete technology as a living frontier. Having completed all 24 Track A modules (CT-01..CT-24) and all 10 virtual labs, you possess a rock-solid materials foundation for Track B (RC Analysis & Design).',
    references: [
      'Mehta, P. K., & Monteiro, P. J. M. — Concrete: Microstructure, Properties, and Materials (McGraw-Hill)',
      'ACI 207.1R — Guide to Mass Concrete & ACI 213R — Guide for Structural Lightweight-Aggregate Concrete',
      'ACI 506R (Shotcrete) / PCI MNL-116 (Precast & Prestressed Plant QC)',
      'UNEP / Scrivener et al. — Eco-Efficient Cements (LC3) & fib Sustainability Bulletins',
      'RILEM TC 276-DFC — Digital Fabrication with Cement-Based Materials (3DCP)',
    ],
    recommendedCalcId: 'concrete_lab',
    recommendedConcreteMode: 'mix_design',
    academicExt: {
      lastReviewedDate: '2026-12-03',
      standardDisclaimerFa:
        'تحلیل‌های حرارتی بتن حجیم (ACI 207.1R)، ضرایب کربن نهفته (LC3/SCM) و RCA به‌صورت آموزشی ارائه شده‌اند؛ در اجرا، پایش دمایی ترموکوپل، کالیبراسیون EPD محلی و الزامات آیین‌نامه‌ای پروژه ملاک عمل است.',
      standardDisclaimerEn:
        'Mass-concrete thermal estimates (ACI 207.1R), embodied CO₂ factors (LC3/SCM), and RCA adjustments are educational; field execution requires thermocouple monitoring, local EPD data, and project code compliance.',
      interactiveSandboxType: 'concrete_durability_special_lab',
      interactiveSandboxDefaultTab: 'special_carbon_mass',
      bibliographyIds: ['bib_mehta_monteiro', 'bib_scrivener_micro', 'bib_rilem_portal', 'bib_fib_portal', 'bib_concrete_journals', 'bib_iran_bhrc'],
      physicalInterpretationFa:
        'چه در مهار گرمای سدهای عظیم، چه در کاهش کلینکر با LC3 و چه در تیکسوتروپی چاپ سه‌بعدی، هر فناوری نوین بتن به کنترل دقیق سه متغیر برمی‌گردد: شیمی چسباننده، ساختار منافذ و تاریخچه دما/رطوبت.',
      physicalInterpretationEn:
        'Whether managing dam hydration heat, cutting clinker via LC3, or tuning 3DCP thixotropy, every frontier concrete technology reduces to controlling binder chemistry, pore structure, and thermal/moisture history.',
      tieredExercises: [
        {
          id: 'ct21_q1',
          category: 'quiz',
          categoryFa: 'آزمون بتن حجیم (CT-21)',
          categoryEn: 'Mass Concrete Quiz',
          questionFa: 'در یک پی حجیم ۲.۵ متری، دمای هسته به ۶۴°C و دمای سطح به ۳۹°C رسیده است ($\\Delta T = 25^\\circ\\text{C}$). کدام اقدام کارگاهی صحیح است؟',
          questionEn: 'In a 2.5 m mass footing, core temp is 64°C and surface temp is 39°C ($\\Delta T = 25^\\circ\\text{C}$). Which field action is correct?',
          optionsFa: [
            'پاشیدن آب سرد روی سطح بتن تا سریع‌تر خنک شود.',
            'پوشاندن سطح با پتوهای عایق حرارتی برای گرم‌تر نگه داشتن سطح و کاهش اختلاف $\\Delta T$ به زیر ۲۰°C.',
            'باز کردن فوری تمام قالب‌های جانبی در شب سرد.',
            'افزودن کلرید کلسیم به سطح بتن.',
          ],
          optionsEn: [
            'Spray cold water onto the surface to cool it down faster.',
            'Cover the surface with thermal insulating blankets to raise surface temperature and bring $\\Delta T$ below 20°C.',
            'Strip all side forms immediately during a cold night.',
            'Apply calcium chloride onto the concrete surface.',
          ],
          correctIndex: 1,
          solutionFa: 'برای کاهش گرادیان $\\Delta T$ بین هسته داغ و سطح سرد، باید سطح را عایق‌بندی حرارتی کرد تا سطح و هسته به‌آرامی و هم‌زمان خنک شوند.',
          solutionEn: 'Insulating the surface narrows the core-to-surface differential $\\Delta T$ so the element cools uniformly without thermal skin cracking.',
        },
        {
          id: 'ct23_q2',
          category: 'quiz',
          categoryFa: 'آزمون بتن پایدار و RCA (CT-23)',
          categoryEn: 'Sustainable & RCA Quiz',
          questionFa: 'مهم‌ترین دلیل فنی برای پیش‌اشباع (SSD) کردن سنگ‌دانه بتنی بازیافتی (RCA) پیش از اختلاط چیست؟',
          questionEn: 'What is the primary technical reason to pre-wet Recycled Concrete Aggregate (RCA) toward SSD prior to batching?',
          optionsFa: [
            'کاهش وزن مخصوص فولاد آرماتور',
            'جلوگیری از مکش شدید آب اختلاط توسط «ملات قدیمی متخلخل چسبیده» به سنگ‌دانه و پیشگیری از افت ناگهانی اسلامپ',
            'افزایش مقدار کلرید محلول مخلوط',
            'حذف کامل نیاز به سیمان در مخلوط',
          ],
          optionsEn: [
            'Reducing steel reinforcement density',
            'Preventing porous adhered old mortar from absorbing mixing water and causing rapid slump loss',
            'Increasing soluble chloride concentration',
            'Eliminating the need for any cementitious binder',
          ],
          correctIndex: 1,
          solutionFa: 'ملات قدیمی چسبیده به RCA جذب آب بالایی (+۳ تا +۶٪) دارد؛ پیش‌اشباع به حالت SSD کارایی و نسبت $w/cm$ مؤثر را پایدار نگه می‌دارد.',
          solutionEn: 'Adhered old mortar absorbs 3–6% extra water; pre-wetting toward SSD stabilizes workability and effective $w/cm$.',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 10, ux5: 5 },
    },
  }
};
