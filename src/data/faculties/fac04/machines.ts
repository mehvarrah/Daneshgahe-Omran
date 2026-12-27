export type MachineId =
  | 'excavator'
  | 'bulldozer'
  | 'grader'
  | 'dump_truck'
  | 'roller'
  | 'paver'
  | 'milling';

interface MachineSpec {
  id: MachineId;
  titleFa: string;
  titleEn: string;
  roleFa: string;
  roleEn: string;
  plainFa: string;
  plainEn: string;
  whereUsedFa: string;
  whereUsedEn: string;
  siteMistakeFa: string;
  siteMistakeEn: string;
  specs: { labelFa: string; labelEn: string; val: string }[];
}

export const MACHINES: MachineSpec[] = [
  {
    id: 'excavator',
    titleFa: '۱. بیل مکانیکی هیدرولیک',
    titleEn: '1. Hydraulic Excavator',
    roleFa: 'حفاری ترانشه، کندن خاک سفت و بارگیری مستقیم به کمپرسی',
    roleEn: 'Trench excavation, heavy cut slope digging & truck loading',
    plainFa:
      'تصور کنید یک دست مکانیکی غول‌پیکر با سه مفصل (شانه، آرنج و مچ) است. بیل مکانیکی سر جایش می‌ایستد، خاک یا سنگ سست را با قدرت هیدرولیک می‌کند و مستقیم توی اتاق کامیون می‌ریزد. برعکس بولدوزر، خاک را هل نمی‌دهد؛ برمی‌دارد و جابه‌جا می‌کند.',
    plainEn:
      'Think of a giant hydraulic arm with shoulder, elbow, and wrist joints. Anchored on tracks, it digs deep trenches or cut slopes and lifts material cleanly straight into haul trucks.',
    whereUsedFa: 'خاک‌برداری ترانشه‌های عمیق، گودبرداری پایه‌های پل و باکس کالورت، بارگیری دامپتراک‌ها و ترانشه لوله‌های زهکشی.',
    whereUsedEn: 'Deep road cuts, bridge footing excavations, culvert trenches, and high-cycle dump-truck loading.',
    siteMistakeFa: 'بالا بردن بیش از حد سینه کار یا بارگیری از سمتی که دامپتراک زاویه چرخش ۹۰ تا ۱۸۰ درجه دارد، راندمان چرخه را تا ۴۰٪ افت می‌دهد.',
    siteMistakeEn: 'Swinging > 90° to load trucks or sitting below an unstable cut face slashes cycle productivity by up to 40%.',
    specs: [
      { labelFa: 'شعاع عمل بهینه', labelEn: 'Swing Angle', val: '45° – 75°' },
      { labelFa: 'زمان یک سیکل بارگیری', labelEn: 'Cycle Time', val: '18 – 26 s' },
      { labelFa: 'حجم باکت متداول راهسازی', labelEn: 'Bucket Capacity', val: '1.2 – 2.5 m³' },
      { labelFa: 'عمق کندن استاندارد', labelEn: 'Dig Depth', val: '5.5 – 7.5 m' },
    ],
  },
  {
    id: 'bulldozer',
    titleFa: '۲. بولدوزر تیغه‌دار و ریپر',
    titleEn: '2. Tracked Bulldozer & Ripper',
    roleFa: 'خاک‌برداری سطحی، پخش توده خاک و هل دادن در فواصل کوتاه',
    roleEn: 'Stripping topsoil, rock ripping & short-distance dozing',
    plainFa:
      'بولدوزر مثل یک گاوآهن زنجیردار فوق‌العاده قوی است. چرخ ندارد و روی زنجیر فولادی حرکت می‌کند تا لیز نخورد. تیغه جلویی‌اش خاک را می‌تراشد و تا حدود ۵۰ تا ۱۰۰ متر جلو هل می‌دهد؛ برای مسافت دور اصلاً اقتصادی نیست. شاخک عقبش (ریپر) سنگ‌های لایه‌لایه را شخم می‌زند.',
    plainEn:
      'A heavy steel-tracked crawler acting like an unstoppable bulldozer plow. It strips topsoil and pushes massive earth piles across short distances (< 100 m), while rear ripper shanks fracture soft rock.',
    whereUsedFa: 'پاک‌سازی گیاهی مسیر، برش لایه‌های اولیه کوه، پخش خاک تخلیه‌شده توسط کمپرسی‌ها و شیارزنی سنگ‌های سست با ریپر.',
    whereUsedEn: 'Clearing & grubbing, initial pioneer mountain cuts, spreading dumped fills, and ripping weathered rock.',
    siteMistakeFa: 'هل دادن خاک با بولدوزر در مسافت بالای ۱۲۰ متر؛ در این فاصله کامیون یا اسکریپر چندین برابر ارزان‌تر است.',
    siteMistakeEn: 'Pushing dirt farther than 100–120 m with a dozer wastes fuel and track wear compared to haul trucks.',
    specs: [
      { labelFa: 'فاصله اقتصادی هل دادن', labelEn: 'Economic Push', val: '30 – 90 m' },
      { labelFa: 'عرض تیغه متداول', labelEn: 'Blade Width', val: '3.4 – 4.2 m' },
      { labelFa: 'سرعت روبه‌جلو کاری', labelEn: 'Dozing Speed', val: '3 – 5 km/h' },
      { labelFa: 'نوع زیربندی', labelEn: 'Undercarriage', val: 'Crawler Track' },
    ],
  },
  {
    id: 'grader',
    titleFa: '۳. گریدر (موتور گریدر)',
    titleEn: '3. Motor Grader (Fine Grading)',
    roleFa: 'تسطیح دقیق لایه‌های بستر، اساس و ایجاد شیب عرضی تاج راه',
    roleEn: 'Precision leveling, crown cross-slope & roadside ditch cutting',
    plainFa:
      'اگر بولدوزر «کارگر زورمند» کارگاه است، گریدر «معمار دقیق» است! گریدر یک تیغه بلند و باریک دقیقاً بین چرخ‌های جلو و عقب دارد که می‌تواند به چپ، راست و زاویه‌دار بچرخد تا سطح جاده را مثل آینه صاف کند و شیب ۲٪ تاج راه برای هدایت آب باران را دربیاورد.',
    plainEn:
      'If the bulldozer is brute muscle, the motor grader is surgical precision. Its long central blade sits between front and rear axles, carving millimeter-accurate 2% road crowns and V-ditches.',
    whereUsedFa: 'رگلاژ نهایی ساب‌گرید، پخش دقیق لایه زیراساس و اساس، فرم‌دهی قنو کنار جاده و برف‌روبی و تیغ‌زنی جاده خاکی.',
    whereUsedEn: 'Final subgrade trimming, base-course spreading, cutting side drainage ditches, and winter road maintenance.',
    siteMistakeFa: 'استفاده از گریدر برای کندن خاک سفت و سنگین به‌جای بولدوزر، که باعث شکستن دنده گردان و کج شدن شاسی می‌شود.',
    siteMistakeEn: 'Using a finish grader for heavy bulk earthmoving snaps circle-drive gears and ruins blade alignment.',
    specs: [
      { labelFa: 'دقت تراز لیزری/جی‌پی‌اس', labelEn: 'Trim Tolerance', val: '±5 – 10 mm' },
      { labelFa: 'طول تیغه میانی', labelEn: 'Moldboard', val: '3.7 – 4.3 m' },
      { labelFa: 'شیب عرضی استاندارد راه', labelEn: 'Crown Slope', val: '1.5% – 2.5%' },
      { labelFa: 'سرعت رگلاژ', labelEn: 'Grading Speed', val: '4 – 8 km/h' },
    ],
  },
  {
    id: 'dump_truck',
    titleFa: '۴. کامیون کمپرسی و دامپتراک',
    titleEn: '4. Highway & Articulated Dump Truck',
    roleFa: 'حمل حجم زیاد خاک، مصالح اساس و آسفالت داغ در مسافت طولانی',
    roleEn: 'Long-haul transport of cut soil, crushed aggregate & hot mix asphalt',
    plainFa:
      'کامیون کمپرسی وظیفه دویدن بین محل کندن خاک و محل پر کردن یا بین کارخانه آسفالت و جاده را دارد. مهم‌ترین نکته مدیریتی این است که تعداد کامیون با سرعت بیل مکانیکی متعادل (بالانس) باشد؛ اگر کامیون کم باشد بیل بیکار می‌ماند و اگر زیاد باشد کامیون‌ها پشت سر هم صف می‌کشند!',
    plainEn:
      'The marathon runner moving soil or 155°C asphalt from quarry or batch plant to the roadbed. Fleet balancing ensures trucks neither starve the excavator/paver nor queue idly.',
    whereUsedFa: 'حمل خاکریز از قرضه در فواصل ۲۰۰ متر تا چند کیلومتر، حمل سنگدانه اساس و رساندن آسفالت گرم با چادر برزنتی.',
    whereUsedEn: 'Earthwork haul > 200 m, aggregate base delivery, and tarped hot-mix asphalt feeding.',
    siteMistakeFa: 'حمل آسفالت بدون روکش برزنت در هوای خنک یا وزش باد که سطح بار را سرد و کلوخه‌ای کرده و کیفیت روسازی را خراب می‌کند.',
    siteMistakeEn: 'Hauling HMA without tarps cools the top crust, causing cold streaks and premature raveling behind the paver.',
    specs: [
      { labelFa: 'فاصله اقتصادی حمل', labelEn: 'Economic Haul', val: '> 200 m – 30 km' },
      { labelFa: 'ظرفیت متداول جاده‌ای', labelEn: 'Payload Mass', val: '18 – 30 t' },
      { labelFa: 'بزرگ‌ترین خطای دمایی HMA', labelEn: 'Min Arrival T', val: '>= 135 °C' },
      { labelFa: 'شاخص تعادل ناوگان', labelEn: 'Match Factor', val: 'MF ≈ 1.0' },
    ],
  },
  {
    id: 'roller',
    titleFa: '۵. غلتک‌های تراکم (ویبره، پاچه‌بزی، لاستیکی)',
    titleEn: '5. Compaction Rollers (Vibratory, Padfoot, Pneumatic)',
    roleFa: 'متراکم کردن لایه‌ها تا رسیدن به چگالی تعیین‌شده در مشخصات پروژه',
    roleEn: 'Compacting successive lifts to the density required by the project specifications',
    plainFa:
      'اگر خاکی که روی جاده ریخته‌اید با بیل کوبیده نشود، زیر چرخ اولین کامیون نشست می‌کند! غلتک‌ها سه مدل تخصصی دارند: ۱) پاچه‌بزی (شاخک‌دار) که خاک رس چسبنده را از پایین به بالا ورز می‌دهد؛ ۲) درام فولادی ویبره که با لرزش سنگدانه‌های شنی را توی هم قفل می‌کند؛ ۳) لاستیکی که سطح آسفالت داغ را مثل اتوی گرم ماساژ و آب‌بندی می‌کند.',
    plainEn:
      'Loose fill collapses under the very first truck! Three specialized rollers solve this: Padfoot kneads sticky clay bottom-up; Vibratory steel drum shakes crushed stone into lock; Pneumatic rubber tires knead & seal hot asphalt pores.',
    whereUsedFa: 'کوبیدن لایه‌های ۲۰ سانتی‌متری خاکریز (پروکتور ۹۵٪)، کوبش اساس و زیراساس، و تراکم سه مرحله‌ای (شکست، میانی، نهایی) آسفالت.',
    whereUsedEn: 'Compacting 20 cm soil lifts (≥ 95% Proctor), aggregate base locking, and breakdown/intermediate/finish HMA rolling.',
    siteMistakeFa: 'ریختن لایه خاک ضخیم‌تر از ۲۵–۳۰ سانتی‌متر زیر غلتک؛ در این حالت روی خاک سفت می‌شود اما زیرش پوک و نشست‌پذیر باقی می‌ماند!',
    siteMistakeEn: 'Dumping lifts thicker than 25–30 cm leaves the top crust hard while the bottom half stays loose and settles later.',
    specs: [
      { labelFa: 'ضخامت مجاز هر لایه خاک', labelEn: 'Max Lift Depth', val: '20 – 25 cm' },
      { labelFa: 'هدف تراکم خاک/اساس', labelEn: 'Target Proctor', val: '95% – 98%' },
      { labelFa: 'تراکم مطلوب آسفالت', labelEn: 'HMA Target Density', val: '92% – 96% Gmm' },
      { labelFa: 'تعداد پاس معمول', labelEn: 'Typical Passes', val: '4 – 8 Passes' },
    ],
  },
  {
    id: 'paver',
    titleFa: '۶. فینیشر آسفالت (آسفالت‌پخش‌کن)',
    titleEn: '6. Asphalt Paver Finisher',
    roleFa: 'پهن‌کردن پیوسته مخلوط آسفالت گرم با ضخامت، عرض و شیب دقیق',
    roleEn: 'Spreading hot mix asphalt continuously at uniform grade, cross-slope & pre-compaction',
    plainFa:
      'کامیون آسفالت بار داغ ۱۵۰ درجه‌ای را توی سبد جلوی فینیشر می‌ریزد؛ فینیشر به آرامی جلو می‌رود، یک ماله فلزی داغ و سنگین در پشتش (اسکرید) آسفالت را با ضخامت دقیق می‌کشد و حدود ۸۰٪ همان‌جا می‌کوبد تا غلتک‌ها کار نهایی را تمام کنند.',
    plainEn:
      'Haul trucks tip hot 150°C asphalt into the front hopper; augers spread it across the width while a heated floating steel screed irons a smooth pre-compacted mat ahead of the rollers.',
    whereUsedFa: 'اجرای لایه آستر (Binder) و لایه رویه (Wearing Course) جاده‌ها، بزرگراه‌ها و باند فرودگاه.',
    whereUsedEn: 'Laying binder and wearing HMA courses on highways, urban arterials, and airport runways.',
    siteMistakeFa: 'ایستادن فینیشر وسط کار به‌خاطر تأخیر کامیون؛ هر بار توقف فینیشر یک موج یا پله ناهمواری (Bump) دائمی روی جاده می‌اندازد!',
    siteMistakeEn: 'Stopping the paver waiting for delayed haul trucks lets the screed sink and leaves a permanent rough bump (high IRI).',
    specs: [
      { labelFa: 'دمای پهن‌کردن آسفالت', labelEn: 'Laydown Temp', val: '135 – 155 °C' },
      { labelFa: 'تراکم اولیه پشت ماله', labelEn: 'Screed Compaction', val: '~80% – 85%' },
      { labelFa: 'سرعت پیوسته کار', labelEn: 'Paving Speed', val: '3 – 6 m/min' },
      { labelFa: 'ضخامت تک‌لایه مرسوم', labelEn: 'Mat Thickness', val: '4 – 8 cm' },
    ],
  },
  {
    id: 'milling',
    titleFa: '۷. تراشنده آسفالت (کُلد پلینر / میلینگ)',
    titleEn: '7. Cold Planer / Asphalt Milling Machine',
    roleFa: 'تراشیدن لایه خراب آسفالت قدیمی و تولید خرده آسفالت قابل بازیافت (RAP)',
    roleEn: 'Grinding distressed asphalt layers at controlled depth to harvest recyclable RAP',
    plainFa:
      'وقتی آسفالت جاده ترک یا شیار می‌افتد، اگر فقط روی آن آسفالت جدید بریزیم تراز جاده بالا می‌آید و جدول و پل‌ها زیر آسفالت می‌روند! ماشین میلینگ با یک غلتک تیغه‌دار الماسه، ۵ تا ۱۰ سانتی‌متر رویه خراب را می‌تراشد و مستقیم به کامیون می‌ریزد تا در کارخانه دوباره استفاده (RAP) شود.',
    plainEn:
      'Rather than endlessly piling new asphalt on top of old cracks (burying curbs and bridge clearances), a diamond-tooth milling drum shaves off 4–10 cm of distressed pavement and loads clean RAP straight into trucks.',
    whereUsedFa: 'بازسازی بزرگراه‌ها، برداشتن لایه‌های شیارافتاده پیش از روکش جدید، و تولید مصالح بازیافتی راه سبز (RAP).',
    whereUsedEn: 'Mill-and-fill highway rehabilitation, eliminating wheel ruts, and harvesting Reclaimed Asphalt Pavement (RAP).',
    siteMistakeFa: 'نظافت نکردن گردوخاک بعد از میلینگ پیش از قیرپاشی تک‌کت؛ لایه گردوغبار مانع چسبیدن آسفالت جدید می‌شود و لایه‌ها از هم جدا می‌شوند.',
    siteMistakeEn: 'Failing to power-broom and tack-coat the milled surface causes delamination between old and new asphalt mats.',
    specs: [
      { labelFa: 'عمق تراش متداول', labelEn: 'Milling Depth', val: '4 – 15 cm' },
      { labelFa: 'عرض درام کارگاهی', labelEn: 'Drum Width', val: '1.0 – 2.2 m' },
      { labelFa: 'محصول خروجی', labelEn: 'Output Material', val: '100% RAP' },
      { labelFa: 'پیش‌نیاز پس از تراش', labelEn: 'Next Step', val: 'Sweep + Tack Coat' },
    ],
  },
];
