import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calculator,
  ChevronDown,
  ChevronUp,
  Compass,
  FolderKanban,
  HardHat,
  Layers,
  Laptop,
  Pause,
  Play,
  SlidersHorizontal,
  Truck,
  Wrench,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import type { HighwayModeId } from '../../lib/civil_calculators/highway_calculator';
import {
  FAC04_CAPSTONE_PROJECTS_13,
  FAC04_SOFTWARE_STACK,
  FAC04_VIRTUAL_LABS_8,
} from '../../data/faculties/fac04/fac04_core_curriculum';

export type VisualStudioTabId = 'machinery' | 'layers' | 'materials' | 'stage12_capstone';

interface HighwayVisualStudioProps {
  langMode: LangMode;
  initialTab?: VisualStudioTabId;
  compactMode?: boolean;
  onOpenLesson?: (lessonId: string) => void;
  onOpenCalculatorMode?: (mode: HighwayModeId) => void;
}

type MachineId =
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

const MACHINES: MachineSpec[] = [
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
    roleFa: 'بیرون راندن هوای داخل خاک و آسفالت و رسیدن به تراکم آیین‌نامه‌ای',
    roleEn: 'Expelling air voids to interlock soil/aggregate/asphalt grains to ≥ 95–98% density',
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

interface LayerSpec {
  id: string;
  nameFa: string;
  nameEn: string;
  depthLabel: string;
  thicknessCm: string;
  colorHex: string;
  plainFa: string;
  plainEn: string;
  ifSkippedFa: string;
  ifSkippedEn: string;
  qaCheckFa: string;
  qaCheckEn: string;
}

const PAVEMENT_LAYERS_FLEX: LayerSpec[] = [
  {
    id: 'wearing',
    nameFa: '۱. لایه رویه آسفالتی (Wearing / Surface Course)',
    nameEn: '1. Wearing / Surface Course (HMA)',
    depthLabel: '0 – 5 cm',
    thicknessCm: '4 – 6 cm',
    colorHex: '#1e293b',
    plainFa: 'پوست مقاوم و ضدآب جاده؛ مستقیماً زیر لاستیک خودروهاست، باید صاف باشد تا راننده راحت باشد، زبری کافی داشته باشد تا سر نخورد، و کاملاً آب‌بند باشد.',
    plainEn: 'The waterproof anti-skid armor touching vehicle tires; engineered for smooth ride (low IRI), high friction, and sealing out rain.',
    ifSkippedFa: 'آب باران وارد لایه‌های زیرین می‌شود، سنگدانه‌ها کنده می‌شوند (عریان‌شدگی) و چاله پشت چاله ایجاد می‌گردد.',
    ifSkippedEn: 'Rain infiltrates downward, stones ravel under braking tires, and potholes rapidly multiply.',
    qaCheckFa: 'درصد هوای باقیمانده ۴٪ (بین ۳ تا ۵٪) و کنترل صافی با تست پروفیلوگراف / IRI.',
    qaCheckEn: 'Target 4% air voids (92–96% Gmm field compaction) and post-laydown IRI smoothness.',
  },
  {
    id: 'binder',
    nameFa: '۲. لایه آستر آسفالتی (Binder Course)',
    nameEn: '2. Asphalt Binder / Intermediate Course',
    depthLabel: '5 – 12 cm',
    thicknessCm: '6 – 8 cm',
    colorHex: '#334155',
    plainFa: 'اسکلت عضلانی آسفالت زیر رویه؛ سنگدانه‌های درشت‌تر و قیر کمی کمتر دارد تا زیر بار سنگین کامیون‌ها تغییرشکل ندهد و تراز جاده را اصلاح کند.',
    plainEn: 'The muscular structural asphalt layer below the surface course; coarser aggregate skeleton resisting rutting under heavy truck axles.',
    ifSkippedFa: 'تنش شدید کششی در زیر رویه نازک ایجاد شده و ترک‌های خستگی سوسماری خیلی زود ظاهر می‌شوند.',
    ifSkippedEn: 'High tensile bending stresses fracture the thin surface prematurely into alligator fatigue cracks.',
    qaCheckFa: 'دمای پهن حداقل ۱۳۵ درجه سانتی‌گراد و تست پایداری/روانی مارشال.',
    qaCheckEn: 'Laydown temp >= 135°C, Marshall/gyratory stability, and rut resistance.',
  },
  {
    id: 'tack_prime',
    nameFa: '۳. قیرپاشی تک‌کت و پریم‌کت (Tack Coat & Prime Coat)',
    nameEn: '3. Prime Coat & Tack Coat (Interlayer Bond)',
    depthLabel: 'Bond Interface',
    thicknessCm: '0.3 – 1.2 L/m²',
    colorHex: '#020617',
    plainFa: 'دقیقاً مثل چسب دوطرفه است! پریم‌کت قیر رقیقی است که در سطح خاک/اساس نفوذ کرده و آن را به آسفالت می‌دوزد؛ تک‌کت بین دو لایه آسفالت پاشیده می‌شود تا هنگام ترمز کامیون سر نخورند.',
    plainEn: 'Double-sided structural glue! Prime coat penetrates granular base pores; tack coat bonds two asphalt lifts so braking trucks do not delaminate them.',
    ifSkippedFa: 'لایه رویه هنگام ترمز شدید کامیون مثل فرش روی سرامیک سر خورده و ترک‌های هلالی (Slippage Cracks) می‌زند!',
    ifSkippedEn: 'Top asphalt mat slips under braking like a rug on tile, forming crescent slippage tears.',
    qaCheckFa: 'شکسته‌شدن کامل امولسیون قیر (تغییر رنگ از قهوه‌ای به سیاه) و عبور نکردن کامیون کثیف روی آن.',
    qaCheckEn: 'Uniform spray rate (~0.3–0.5 L/m² tack) allowed to break black before paving without tire pickup.',
  },
  {
    id: 'base',
    nameFa: '۴. لایه اساس (Crushed Aggregate Base)',
    nameEn: '4. Crushed Aggregate Base Course',
    depthLabel: '12 – 32 cm',
    thicknessCm: '15 – 25 cm',
    colorHex: '#64748b',
    plainFa: 'ستون فقرات سنگ‌شکسته جاده زیر آسفالت؛ تکه‌های زاویه‌دار سنگ شکسته طوری در هم قفل می‌شوند که فشار متمرکز لاستیک کامیون را روی سطح وسیعی پخش می‌کنند.',
    plainEn: 'The crushed-rock load-spreading backbone beneath asphalt; angular fractured stones interlock tightly to spread wheel pressure wide.',
    ifSkippedFa: 'فشار لاستیک مستقیم به خاک می‌رسد و جاده در مسیر چرخ‌ها عمیقاً فرومی‌رود (شیارشدگی سازه‌ای).',
    ifSkippedEn: 'Concentrated wheel pressure overloads the soil below, creating deep structural wheel-path ruts.',
    qaCheckFa: 'تراکم ۱۰۰٪ پروکتور اصلاح‌شده و حداقل CBR = 80% با مصالح شکسته ۱۰۰٪.',
    qaCheckEn: '100% Modified Proctor density, CBR >= 80%, and strict fractured-face angularity.',
  },
  {
    id: 'subbase',
    nameFa: '۵. لایه زیراساس (Granular Subbase)',
    nameEn: '5. Granular Subbase Course',
    depthLabel: '32 – 57 cm',
    thicknessCm: '20 – 35 cm',
    colorHex: '#94a3b8',
    plainFa: 'تشک محافظ و فیلتر زهکش؛ هزینه این لایه از اساس ارزان‌تر است، ضخامت را بالا می‌برد، جلوی بالا آمدن گل‌ولای بستر به داخل اساس را می‌گیرد و از یخ‌زدگی محافظت می‌کند.',
    plainEn: 'Cost-effective thickness & drainage blanket; stops soft clay from pumping upward into the base and shields against frost heave.',
    ifSkippedFa: 'در خاک‌های رسی و مرطوب، آب و گل با تکان کامیون‌ها به بالا پمپاژ شده و اساس و آسفالت می‌شکند.',
    ifSkippedEn: 'Subgrade clay mud pumps upward under wet truck cycles, contaminating the crushed base and collapsing the road.',
    qaCheckFa: 'حداقل CBR = 25–30%، شاخص خمیری کم (PI < 6) و تراکم حداقل ۹۵–۹۸٪.',
    qaCheckEn: 'CBR >= 25–30%, low plasticity index (PI < 6), and drainage permeability.',
  },
  {
    id: 'subgrade',
    nameFa: '۶. بستر طبیعی یا اصلاح‌شده (Subgrade)',
    nameEn: '6. Compacted Natural / Stabilized Subgrade',
    depthLabel: '> 57 cm',
    thicknessCm: 'Top 30 cm Compacted',
    colorHex: '#0066D6',
    plainFa: 'زمین واقعی زیر تمام این لایه‌هاست؛ نهایتاً کل وزن بزرگراه و ترافیک را زمین می‌گیرد. اگر خاک زمین نرم باشد (CBR زیر ۴٪) باید آن را با آهک/سیمان تثبیت کرد یا لایه‌های بالایی را ضخیم‌تر ساخت.',
    plainEn: 'The native earth foundation carrying everything above. If weak clay (CBR < 4%), stabilize it with lime/cement or add thicker subbase.',
    ifSkippedFa: 'نشست غیرهمگن و موج‌دار شدن جاده، تخریب شانه و شکست کامل سازه در اولین فصل بارندگی.',
    ifSkippedEn: 'Differential settlement, heaving bumps, and total washout during the first wet winter.',
    qaCheckFa: 'آزمایش CBR آزمایشگاهی، درصد تراکم ۹۵٪ در ۳۰ سانتی‌متر رویی و شیب عرضی برای دفع آب.',
    qaCheckEn: 'Soaked CBR / Resilient Modulus Mr testing and 95% Proctor compaction of top 30 cm.',
  },
];

export const HighwayVisualStudio: React.FC<HighwayVisualStudioProps> = ({
  langMode,
  initialTab = 'machinery',
  compactMode = false,
  onOpenLesson,
  onOpenCalculatorMode,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [activeTab, setActiveTab] = useState<VisualStudioTabId>(initialTab);
  // 1. Machinery state
  const [selectedMachineId, setSelectedMachineId] = useState<MachineId>('excavator');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [rollerPasses, setRollerPasses] = useState<number>(6);
  const [rollerType, setRollerType] = useState<'vibratory' | 'padfoot' | 'pneumatic'>('vibratory');

  // 2. Layers state
  const [pavementKind, setPavementKind] = useState<'flexible' | 'rigid'>('flexible');
  const [axleLoadTons, setAxleLoadTons] = useState<number>(10);
  const [subgradeCbr, setSubgradeCbr] = useState<number>(6);
  const [selectedLayerId, setSelectedLayerId] = useState<string>('wearing');

  // 3. Materials state
  const [matSubTab, setMatSubTab] = useState<'pg_temp' | 'aggregate' | 'marshall'>('pg_temp');
  const [roadTempC, setRoadTempC] = useState<number>(25);
  const [aggType, setAggType] = useState<'crushed' | 'rounded' | 'porous'>('crushed');
  const [binderPct, setBinderPct] = useState<number>(5.2);

  // 4. Stage 12 Software & Capstone state
  const [swFilter, setSwFilter] = useState<'all' | 'free_open' | 'commercial'>('all');
  const [expandedProjectId, setExpandedProjectId] = useState<string>('cap_01_two_lane');

  // Subtle animation clock (client-only, respects prefers-reduced-motion)
  const [animPhase, setAnimPhase] = useState<number>(0);
  useEffect(() => {
    if (!isPlaying || typeof window === 'undefined') return undefined;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;
    const timer = window.setInterval(() => {
      setAnimPhase((p) => (p + 4) % 100);
    }, 90);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const currentMachine = MACHINES.find((m) => m.id === selectedMachineId) ?? MACHINES[0];
  const currentLayer = PAVEMENT_LAYERS_FLEX.find((l) => l.id === selectedLayerId) ?? PAVEMENT_LAYERS_FLEX[0];

  const compactionPct = useMemo(() => {
    const base = rollerType === 'padfoot' ? 85 : rollerType === 'pneumatic' ? 88 : 87;
    const gain = Math.min(13.5, rollerPasses * 1.45 - Math.max(0, rollerPasses - 8) * 0.65);
    return Math.min(99.5, +(base + gain).toFixed(1));
  }, [rollerPasses, rollerType]);

  // Stress cone calculation for Layer Simulator
  const contactStressKpa = Math.round(axleLoadTons * 72);
  const subgradeStressKpa = Math.round(
    pavementKind === 'flexible'
      ? contactStressKpa * 0.085
      : contactStressKpa * 0.032
  );
  const allowableSubgradeKpa = Math.round(subgradeCbr * 12);
  const isSubgradeOverstressed = subgradeStressKpa > allowableSubgradeKpa;

  // Materials helpers
  const airVoidsPct = Math.max(0.8, Math.min(11.5, +(11.8 - binderPct * 1.5).toFixed(1)));
  const filteredSoftware = useMemo(() => {
    if (swFilter === 'all') return FAC04_SOFTWARE_STACK;
    if (swFilter === 'free_open') {
      return FAC04_SOFTWARE_STACK.filter(
        (s) => s.licenseType === 'free_open' || s.licenseType === 'institutional_free'
      );
    }
    return FAC04_SOFTWARE_STACK.filter((s) => s.licenseType === 'commercial');
  }, [swFilter]);

  const studioTabs: { id: VisualStudioTabId; fa: string; en: string; icon: React.ReactNode }[] = [
    {
      id: 'machinery',
      fa: 'ماشین‌آلات راهسازی (دونه دونه + انیمیشن)',
      en: '7 Construction Machines (Animated)',
      icon: <Truck className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'layers',
      fa: 'لایه‌های زیرسازی و روسازی (پخش بار تعاملی)',
      en: 'Subgrade & Pavement Layers',
      icon: <Layers className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'materials',
      fa: 'مصالح راهسازی (قیر، سنگدانه، آسفالت)',
      en: 'Highway Materials Lab',
      icon: <Wrench className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'stage12_capstone',
      fa: 'فاز ۱۲: نرم‌افزارها، ۸ آزمایشگاه و ۱۳ پروژه',
      en: 'Stage 12: BIM Tools, 8 Labs & 13 Projects',
      icon: <FolderKanban className="w-4 h-4 shrink-0" />,
    },
  ];

  // Dynamic SVG kinematics helper values
  const cycleSin = Math.sin((animPhase / 100) * Math.PI * 2);
  const cycleSaw = animPhase / 100;

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] ${
        compactMode ? 'p-4 sm:p-5 space-y-4' : 'p-5 sm:p-6 space-y-5'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
            {t('یادگیری شهودی، بصری و انیمیشن تعاملی (به زبان ساده)', 'Plain-Language Visual & Animated Highway Studio')}
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <HardHat className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0" />
            <span>
              {t(
                'کارگاه تعاملی ماشین‌آلات، لایه‌های روسازی، مصالح و پروژه‌های فاز ۱۲',
                'Interactive Construction Machinery, Pavement Layers, Materials & Stage 12 Lab'
              )}
            </span>
          </h3>
        </div>

        <button
 type="button"
 onClick={() => setIsPlaying((p) => !p)}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] text-slate-800 dark:text-slate-200 hover:border-teal-600 cursor-pointer"
 >
          {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-600" /> : <Play className="w-3.5 h-3.5 text-emerald-600" />}
          <span>
            {isPlaying
              ? uiLang === 'fa'
                ? 'توقف انیمیشن'
                : 'Pause Motion'
              : uiLang === 'fa'
              ? 'پخش انیمیشن'
              : 'Play Motion'}
          </span>
        </button>
      </div>

      {/* Studio Sub-Navigation */}
      <div className="flex flex-wrap gap-1.5 bg-slate-100 dark:bg-[#0B1722] p-1.5 rounded-xl border border-slate-200 dark:border-slate-800">
        {studioTabs.map((tab) => (
          <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
 activeTab === tab.id
 ? 'bg-teal-700 text-white'
 : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-[#122333]'
 }`}
 >
            {tab.icon}
            <span>{uiLang === 'fa' ? tab.fa : tab.en}</span>
          </button>
        ))}
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: ANIMATED HIGHWAY CONSTRUCTION MACHINERY (ONE BY ONE)           */}
      {/* ===================================================================== */}
      {activeTab === 'machinery' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {MACHINES.map((m) => (
              <button
 key={m.id}
 type="button"
 onClick={() => setSelectedMachineId(m.id)}
 className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
 selectedMachineId === m.id
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-500'
 }`}
 >
                {uiLang === 'fa' ? m.titleFa : m.titleEn}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Animated Machine Canvas */}
            <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-3 space-y-3">
              <svg viewBox="0 0 460 230" className="w-full h-auto" role="img" aria-label={currentMachine.titleEn}>
                <rect x="0" y="0" width="460" height="230" rx="10" className="fill-slate-50 dark:fill-[#0B1722]" />
                {/* Sky / Horizon line */}
                <line x1="16" y1="172" x2="444" y2="172" stroke="#94a3b8" strokeWidth="1.5" />
                {/* Ground subgrade base */}
                <rect x="16" y="172" width="428" height="40" rx="4" fill="#0066D6" fillOpacity="0.22" />

                {selectedMachineId === 'excavator' && (
                  <g>
                    {/* Cut face on right */}
                    <polygon points="300,172 330,108 444,108 444,172" fill="#0066D6" fillOpacity="0.35" />
                    {/* Tracks */}
                    <rect x="120" y="152" width="110" height="20" rx="10" fill="#1e293b" />
                    <circle cx="134" cy="162" r="6" fill="#64748b" />
                    <circle cx="216" cy="162" r="6" fill="#64748b" />
                    {/* Upper Cab */}
                    <rect x="132" y="116" width="84" height="36" rx="5" fill="#007AFF" />
                    <rect x="176" y="122" width="32" height="22" rx="3" fill="#0ea5e9" fillOpacity="0.7" />
                    {/* Animated Boom + Stick + Bucket */}
                    <g transform={`translate(202, 134) rotate(${-14 + cycleSin * 12})`}>
                      <line x1="0" y1="0" x2="72" y2="-46" stroke="#007AFF" strokeWidth="10" strokeLinecap="round" />
                      <g transform={`translate(72, -46) rotate(${22 - cycleSin * 18})`}>
                        <line x1="0" y1="0" x2="48" y2="52" stroke="#0066D6" strokeWidth="8" strokeLinecap="round" />
                        <path d="M 42 46 L 64 56 L 54 70 L 36 60 Z" fill="#334155" />
                      </g>
                    </g>
                    {/* Haul Truck waiting on left */}
                    <rect x="26" y="136" width="64" height="24" rx="3" fill="#0284c7" />
                    <circle cx="42" cy="164" r="8" fill="#0f172a" />
                    <circle cx="76" cy="164" r="8" fill="#0f172a" />
                    <text x="230" y="24" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-bold">
                      {uiLang === 'fa' ? 'چرخه حفاری ترانشه و بارگیری به دامپتراک' : 'Excavator Dig-Swing-Dump Cycle'}
                    </text>
                  </g>
                )}

                {selectedMachineId === 'bulldozer' && (
                  <g>
                    {(() => {
                      const shiftX = cycleSaw * 130;
                      return (
                        <g transform={`translate(${shiftX}, 0)`}>
                          {/* Crawler Tracks */}
                          <rect x="64" y="150" width="98" height="22" rx="10" fill="#1e293b" />
                          {/* Body & Cab */}
                          <rect x="74" y="114" width="76" height="34" rx="5" fill="#007AFF" />
                          <rect x="88" y="96" width="38" height="22" rx="3" fill="#0284c7" fillOpacity="0.65" />
                          {/* Rear Ripper */}
                          <path d="M 64 142 L 42 152 L 38 172" fill="none" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
                          {/* Push Arm & Curved U-Blade */}
                          <line x1="146" y1="154" x2="182" y2="154" stroke="#334155" strokeWidth="6" />
                          <path d="M 182 126 Q 192 148 184 170" fill="none" stroke="#0f172a" strokeWidth="7" strokeLinecap="round" />
                          {/* Pushed Earth Mound */}
                          <polygon points="186,172 204,138 232,172" fill="#0066D6" fillOpacity="0.7" />
                        </g>
                      );
                    })()}
                    <line x1="60" y1="196" x2="390" y2="196" stroke="#0d9488" strokeWidth="1.5" strokeDasharray="4 3" />
                    <text x="225" y="212" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-semibold">
                      {uiLang === 'fa' ? 'بازه بهینه هل‌دادن: ۳۰ تا ۱۰۰ متر' : 'Optimal Short-Haul Push Zone: 30 – 100 m'}
                    </text>
                  </g>
                )}

                {selectedMachineId === 'grader' && (
                  <g>
                    {(() => {
                      const gx = 30 + cycleSaw * 150;
                      const bladeDrop = cycleSin * 3;
                      return (
                        <g transform={`translate(${gx}, 0)`}>
                          {/* Rear tandem wheels + front steering wheel */}
                          <circle cx="52" cy="158" r="14" fill="#1e293b" />
                          <circle cx="86" cy="158" r="14" fill="#1e293b" />
                          <circle cx="206" cy="158" r="13" fill="#1e293b" />
                          {/* Long arched frame */}
                          <path d="M 46 138 L 96 116 L 204 128 L 206 154" fill="none" stroke="#007AFF" strokeWidth="10" strokeLinejoin="round" />
                          <rect x="64" y="96" width="38" height="32" rx="4" fill="#007AFF" />
                          {/* Center Moldboard Blade */}
                          <rect x="130" y={154 + bladeDrop} width="38" height="14" rx="2" fill="#0f172a" transform={`rotate(-14 148 ${160 + bladeDrop})`} />
                        </g>
                      );
                    })()}
                    {/* Precision 2% Crown Laser Target */}
                    <line x1="20" y1="170" x2="440" y2="170" stroke="#10b981" strokeWidth="2.5" />
                    <text x="230" y="26" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold">
                      {uiLang === 'fa' ? 'تسطیح دقیق تیغه میانی (شیب ۲٪ تاج راه)' : 'Precision Moldboard Fine Grading (2% Crown)'}
                    </text>
                  </g>
                )}

                {selectedMachineId === 'dump_truck' && (
                  <g>
                    {(() => {
                      const tipAngle = Math.max(0, cycleSin) * 34;
                      return (
                        <g>
                          {/* Chassis + Wheels */}
                          <rect x="118" y="142" width="166" height="14" rx="3" fill="#334155" />
                          <circle cx="144" cy="158" r="14" fill="#0f172a" />
                          <circle cx="178" cy="158" r="14" fill="#0f172a" />
                          <circle cx="266" cy="158" r="14" fill="#0f172a" />
                          {/* Cab */}
                          <rect x="242" y="108" width="44" height="36" rx="5" fill="#0284c7" />
                          <rect x="256" y="114" width="24" height="16" rx="2" fill="#bae6fd" />
                          {/* Tipping Bed */}
                          <g transform={`rotate(${tipAngle} 122 142)`}>
                            <polygon points="116,104 234,104 234,140 116,140" fill="#007AFF" />
                            <polygon points="122,104 178,86 226,104" fill="#0066D6" />
                          </g>
                          {/* Flowing dump pile */}
                          {tipAngle > 8 && (
                            <polygon points="92,172 118,136 146,172" fill="#0066D6" fillOpacity="0.8" />
                          )}
                        </g>
                      );
                    })()}
                    <text x="230" y="26" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[11px] font-bold">
                      {uiLang === 'fa' ? 'تخلیه هیدرولیک مصالح در محل خاکریز یا فینیشر' : 'Hydraulic Tipping & Haul Cycle'}
                    </text>
                  </g>
                )}

                {selectedMachineId === 'roller' && (
                  <g>
                    {(() => {
                      const rx = 50 + Math.abs(cycleSin) * 190;
                      const drumColor = rollerType === 'pneumatic' ? '#0f172a' : '#64748b';
                      return (
                        <g>
                          {/* Soil / Asphalt lift being compacted */}
                          <rect x="24" y="156" width="412" height="16" fill={rollerType === 'pneumatic' ? '#334155' : '#007AFF'} fillOpacity="0.45" />
                          <g transform={`translate(${rx}, 0)`}>
                            {/* Front Drum / Tires */}
                            <circle cx="62" cy="144" r="22" fill={drumColor} />
                            {rollerType === 'padfoot' && (
                              <circle cx="62" cy="144" r="24" fill="none" stroke="#0f172a" strokeWidth="4" strokeDasharray="5 5" />
                            )}
                            {/* Vibration Stress Waves */}
                            {rollerType === 'vibratory' && (
                              <>
                                <path d="M 46 169 Q 62 178 78 169" fill="none" stroke="#0284c7" strokeWidth="2" />
                                <path d="M 38 175 Q 62 187 86 175" fill="none" stroke="#0284c7" strokeWidth="1.5" strokeOpacity="0.7" />
                              </>
                            )}
                            {/* Rear Drive Wheel & Cab */}
                            <circle cx="144" cy="146" r="20" fill="#1e293b" />
                            <rect x="78" y="108" width="76" height="28" rx="4" fill="#007AFF" />
                            <rect x="112" y="88" width="32" height="22" rx="3" fill="#0ea5e9" fillOpacity="0.7" />
                          </g>
                        </g>
                      );
                    })()}
                    <text x="230" y="26" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[11px] font-bold">
                      {uiLang === 'fa'
                        ? `غلتک ${rollerType === 'vibratory' ? 'درام ویبره' : rollerType === 'padfoot' ? 'پاچه‌بزی' : 'لاستیکی'} · تراکم فعلی: ${compactionPct}%`
                        : `${rollerType.toUpperCase()} Roller · Estimated Density: ${compactionPct}%`}
                    </text>
                  </g>
                )}

                {selectedMachineId === 'paver' && (
                  <g>
                    {(() => {
                      const px = 40 + cycleSaw * 120;
                      return (
                        <g>
                          {/* Fresh hot asphalt mat laid behind paver */}
                          <rect x="24" y="158" width={Math.max(40, px + 36)} height="14" fill="#1e293b" />
                          <g transform={`translate(${px}, 0)`}>
                            {/* Screed ironing behind */}
                            <rect x="14" y="152" width="28" height="14" fill="#dc2626" />
                            {/* Paver body & tracks */}
                            <rect x="42" y="148" width="76" height="18" rx="6" fill="#0f172a" />
                            <rect x="46" y="114" width="68" height="34" rx="4" fill="#007AFF" />
                            {/* Front Hopper receiving HMA */}
                            <polygon points="114,118 144,118 136,144 114,144" fill="#334155" />
                            <polygon points="118,118 130,104 142,118" fill="#0f172a" />
                          </g>
                        </g>
                      );
                    })()}
                    <text x="230" y="26" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[11px] font-bold">
                      {uiLang === 'fa' ? 'پخش یکنواخت آسفالت ۱۵۰ درجه با ماله شناور (Screed)' : 'Continuous Heated-Screed HMA Mat Laydown (150°C)'}
                    </text>
                  </g>
                )}

                {selectedMachineId === 'milling' && (
                  <g>
                    {/* Old cracked pavement layer on right */}
                    <rect x="220" y="156" width="224" height="16" fill="#475569" />
                    {/* Milled stepped surface on left */}
                    <rect x="16" y="164" width="204" height="8" fill="#64748b" />
                    {(() => {
                      const mx = 100 + cycleSaw * 110;
                      return (
                        <g transform={`translate(${mx}, 0)`}>
                          {/* Front conveyor dumping RAP */}
                          <line x1="90" y1="130" x2="152" y2="96" stroke="#334155" strokeWidth="8" />
                          {/* Body & Tracks */}
                          <rect x="14" y="112" width="84" height="38" rx="5" fill="#0284c7" />
                          <circle cx="28" cy="158" r="10" fill="#0f172a" />
                          <circle cx="88" cy="158" r="10" fill="#0f172a" />
                          {/* Diamond Milling Drum spinning */}
                          <circle cx="56" cy="160" r="13" fill="#dc2626" stroke="#0f172a" strokeWidth="3" strokeDasharray="4 3" />
                        </g>
                      );
                    })()}
                    <text x="230" y="26" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[11px] font-bold">
                      {uiLang === 'fa' ? 'تراش لایه فرسوده و تولید خرده آسفالت بازیافتی (RAP)' : 'Diamond Drum Milling & RAP Recycling Conveyor'}
                    </text>
                  </g>
                )}
              </svg>

              {/* Extra Interactive Controls for Compaction Roller */}
              {selectedMachineId === 'roller' && (
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] p-3 space-y-2.5 text-xs">
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'vibratory', fa: 'ویبره درام فولادی (اساس/شن)', en: 'Vibratory Drum (Base)' },
                        { id: 'padfoot', fa: 'پاچه‌بزی (خاک رس)', en: 'Padfoot (Clay)' },
                        { id: 'pneumatic', fa: 'لاستیکی (آب‌بندی آسفالت)', en: 'Pneumatic (HMA)' },
                      ] as const
                    ).map((rt) => (
                      <button
 key={rt.id}
 type="button"
 onClick={() => setRollerType(rt.id)}
 className={`px-2.5 py-1.5 rounded-md font-semibold cursor-pointer ${
 rollerType === rt.id
 ? 'bg-teal-700 text-white'
 : 'bg-slate-100 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300'
 }`}
 >
                        {uiLang === 'fa' ? rt.fa : rt.en}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">
                      {uiLang === 'fa' ? `تعداد رفت‌وبرگشت غلتک: ${rollerPasses} پاس` : `Roller Passes: ${rollerPasses}`}
                    </label>
                    <input
                      type="range"
                      min={2}
                      max={12}
                      step={1}
                      value={rollerPasses}
                      onChange={(e) => setRollerPasses(Number(e.target.value))}
                      className="w-40 accent-teal-700"
                    />
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-[width,background-color] ${compactionPct >= 95 ? 'bg-emerald-600' : 'bg-amber-500'}`}
                      style={{ width: `${Math.min(100, compactionPct)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Plain Language Card for Selected Machine */}
            <div className="lg:col-span-6 space-y-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B1722] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {langMode === 'en' ? currentMachine.titleEn : currentMachine.titleFa}
                  </h4>
                  <span className="text-[11px] font-semibold text-teal-700 dark:text-teal-400">
                    {uiLang === 'fa' ? currentMachine.roleFa : currentMachine.roleEn}
                  </span>
                </div>

                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                  <div className="text-xs font-bold text-teal-800 dark:text-teal-300">
                    {uiLang === 'fa' ? 'به زبان خیلی ساده یعنی چی؟' : 'In Simple Plain Words:'}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {langMode === 'en' ? currentMachine.plainEn : currentMachine.plainFa}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                    <div className="font-bold text-slate-900 dark:text-white">
                      {uiLang === 'fa' ? 'کاربرد در پروژه واقعی' : 'Real Site Applications'}
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {uiLang === 'fa' ? currentMachine.whereUsedFa : currentMachine.whereUsedEn}
                    </p>
                  </div>
                  <div className="rounded-lg bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 p-3 space-y-1">
                    <div className="font-bold text-amber-900 dark:text-amber-300">
                      {uiLang === 'fa' ? 'اشتباه رایج کارگاهی' : 'Common Field Pitfall'}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {uiLang === 'fa' ? currentMachine.siteMistakeFa : currentMachine.siteMistakeEn}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {currentMachine.specs.map((sp, i) => (
                    <div
                      key={i}
                      className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2 text-center"
                    >
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {uiLang === 'fa' ? sp.labelFa : sp.labelEn}
                      </div>
                      <div dir="ltr" className="text-xs font-mono-tabular font-bold text-slate-900 dark:text-white mt-0.5">
                        {sp.val}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {onOpenCalculatorMode && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
 type="button"
 onClick={() => onOpenCalculatorMode('construction_maintenance')}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white cursor-pointer"
 >
                    <Calculator className="w-3.5 h-3.5" />
                    <span>{uiLang === 'fa' ? 'بالانس عددی ناوگان و حجم خاکی در آزمایشگاه' : 'Open Fleet Match & Mass-Haul Solver'}</span>
                  </button>
                  {onOpenLesson && (
                    <button
 type="button"
 onClick={() => onOpenLesson('f4_machinery')}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-800 dark:text-slate-200 hover:border-teal-600 cursor-pointer"
 >
                      <BookOpen className="w-3.5 h-3.5 text-teal-600" />
                      <span>{uiLang === 'fa' ? 'درس کامل ماشین‌آلات و اجرا' : 'Open Full Machinery Lesson'}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: SUBGRADE & PAVEMENT LAYERS INTERACTIVE STRESS SIMULATOR        */}
      {/* ===================================================================== */}
      {activeTab === 'layers' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              <button
 type="button"
 onClick={() => setPavementKind('flexible')}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
 pavementKind === 'flexible'
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
 }`}
 >
                {uiLang === 'fa' ? 'روسازی انعطاف‌پذیر (آسفالتی لایه‌ای)' : 'Flexible Asphalt Pavement'}
              </button>
              <button
 type="button"
 onClick={() => setPavementKind('rigid')}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
 pavementKind === 'rigid'
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
 }`}
 >
                {uiLang === 'fa' ? 'روسازی صلب (دال بتنی یکپارچه)' : 'Rigid Concrete Slab (PCC)'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300">
                <span>{uiLang === 'fa' ? `بار محوری: ${axleLoadTons} تن` : `Axle: ${axleLoadTons} t`}</span>
                <input
                  type="range"
                  min={8}
                  max={14}
                  step={1}
                  value={axleLoadTons}
                  onChange={(e) => setAxleLoadTons(Number(e.target.value))}
                  className="w-28 accent-teal-700"
                />
              </label>
              <label className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300">
                <span>{uiLang === 'fa' ? `استحکام خاک بستر CBR: ${subgradeCbr}%` : `Subgrade CBR: ${subgradeCbr}%`}</span>
                <input
                  type="range"
                  min={3}
                  max={16}
                  step={1}
                  value={subgradeCbr}
                  onChange={(e) => setSubgradeCbr(Number(e.target.value))}
                  className="w-28 accent-teal-700"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Animated Load Spreading Cross-Section SVG */}
            <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-3 space-y-2">
              <svg viewBox="0 0 440 245" className="w-full h-auto" role="img" aria-label="Pavement Layers & Stress Distribution Funnel">
                <rect x="0" y="0" width="440" height="245" rx="10" className="fill-slate-50 dark:fill-[#0B1722]" />
                {(() => {
                  const wheelX = 75 + Math.abs(cycleSin) * 280;
                  return (
                    <>
                      {/* Moving Truck Wheel on Top */}
                      <circle cx={wheelX} cy="36" r="16" fill="#0f172a" />
                      <circle cx={wheelX} cy="36" r="7" fill="#94a3b8" />
                      <line x1={wheelX} y1="6" x2={wheelX} y2="18" stroke="#dc2626" strokeWidth="2.5" />
                      <polygon points={`${wheelX - 4},16 ${wheelX + 4},16 ${wheelX},22`} fill="#dc2626" />
                      <text x={wheelX} y="14" dx={wheelX > 260 ? -42 : 16} className="fill-rose-700 dark:fill-rose-400 text-[9.5px] font-bold">
                        {`${contactStressKpa} kPa`}
                      </text>

                      {/* Pavement Layers Cross-Section */}
                      {pavementKind === 'flexible' ? (
                        <>
                          <rect x="24" y="54" width="392" height="22" fill="#1e293b" onClick={() => setSelectedLayerId('wearing')} className="cursor-pointer" />
                          <text x="36" y="69" className="fill-white text-[9.5px] font-bold">Wearing (HMA) 5 cm</text>

                          <rect x="24" y="76" width="392" height="26" fill="#334155" onClick={() => setSelectedLayerId('binder')} className="cursor-pointer" />
                          <text x="36" y="93" className="fill-slate-100 text-[9.5px] font-bold">Binder (HMA) 7 cm</text>

                          {/* Tack / Prime glue highlight line */}
                          <line x1="24" y1="102" x2="416" y2="102" stroke="#007AFF" strokeWidth="2.5" strokeDasharray="6 3" onClick={() => setSelectedLayerId('tack_prime')} className="cursor-pointer" />

                          <rect x="24" y="103" width="392" height="36" fill="#64748b" onClick={() => setSelectedLayerId('base')} className="cursor-pointer" />
                          <text x="36" y="125" className="fill-white text-[9.5px] font-bold">Crushed Base (اساس) 20 cm</text>

                          <rect x="24" y="139" width="392" height="40" fill="#94a3b8" onClick={() => setSelectedLayerId('subbase')} className="cursor-pointer" />
                          <text x="36" y="163" className="fill-slate-900 text-[9.5px] font-bold">Granular Subbase (زیراساس) 25 cm</text>
                        </>
                      ) : (
                        <>
                          <rect x="24" y="54" width="392" height="62" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
                          {/* Contraction joint + dowel */}
                          <line x1="220" y1="54" x2="220" y2="78" stroke="#0f172a" strokeWidth="2" />
                          <line x1="205" y1="84" x2="235" y2="84" stroke="#0284c7" strokeWidth="3" />
                          <text x="36" y="88" className="fill-slate-900 text-[10px] font-bold">Rigid PCC Concrete Slab (دال بتنی ۲۵ سانتی) + Dowels</text>

                          <rect x="24" y="116" width="392" height="63" fill="#94a3b8" />
                          <text x="36" y="150" className="fill-slate-900 text-[9.5px] font-bold">Lean Subbase / Anti-Pumping Layer (15 cm)</text>
                        </>
                      )}

                      {/* Subgrade Soil */}
                      <rect x="24" y="179" width="392" height="42" fill={isSubgradeOverstressed ? '#dc2626' : '#0066D6'} fillOpacity="0.28" onClick={() => setSelectedLayerId('subgrade')} className="cursor-pointer" />
                      <text x="36" y="203" className="fill-slate-900 dark:fill-slate-100 text-[9.5px] font-bold">
                        {`Subgrade Soil (بستر) · CBR=${subgradeCbr}% · Stress=${subgradeStressKpa} kPa`}
                      </text>

                      {/* Stress Distribution Cone moving with Wheel */}
                      <polygon
                        points={
                          pavementKind === 'flexible'
                            ? `${wheelX - 10},54 ${wheelX + 10},54 ${wheelX + 68},179 ${wheelX - 68},179`
                            : `${wheelX - 10},54 ${wheelX + 10},54 ${wheelX + 135},179 ${wheelX - 135},179`
                        }
                        fill={isSubgradeOverstressed ? '#ef4444' : '#0ea5e9'}
                        fillOpacity="0.24"
                        stroke={isSubgradeOverstressed ? '#dc2626' : '#0284c7'}
                        strokeWidth="1.5"
                        strokeDasharray="4 3"
                      />
                    </>
                  );
                })()}
                <text x="220" y="236" textAnchor="middle" className={`text-[9.5px] font-bold ${isSubgradeOverstressed ? 'fill-rose-700 dark:fill-rose-400' : 'fill-emerald-700 dark:fill-emerald-400'}`}>
                  {isSubgradeOverstressed
                    ? uiLang === 'fa'
                      ? `هشدار نشست! تنش روی بستر (${subgradeStressKpa} kPa) از توان بستر (${allowableSubgradeKpa} kPa) بیشتر است — نیاز به تثبیت یا افزایش ضخامت`
                      : `Overstress! Soil stress (${subgradeStressKpa} kPa) exceeds CBR capacity (${allowableSubgradeKpa} kPa)`
                    : uiLang === 'fa'
                    ? `ایمن: لایه‌ها تنش ${contactStressKpa} kPa لاستیک را به ${subgradeStressKpa} kPa روی خاک بستر کاهش دادند`
                    : `Safe Dispersion: Tire ${contactStressKpa} kPa reduced to ${subgradeStressKpa} kPa at subgrade`}
                </text>
              </svg>
            </div>

            {/* Layer-by-Layer Plain-Language Selector */}
            <div className="lg:col-span-6 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {PAVEMENT_LAYERS_FLEX.map((ly) => (
                  <button
 key={ly.id}
 type="button"
 onClick={() => setSelectedLayerId(ly.id)}
 className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
 selectedLayerId === ly.id
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
 }`}
 >
                    {uiLang === 'fa' ? ly.nameFa.split('(')[0] : ly.nameEn.split('(')[0]}
                  </button>
                ))}
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B1722] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {langMode === 'en' ? currentLayer.nameEn : currentLayer.nameFa}
                  </h4>
                  <span dir="ltr" className="font-mono-tabular text-xs font-bold text-teal-700 dark:text-teal-400">
                    {currentLayer.thicknessCm}
                  </span>
                </div>

                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                  <div className="text-xs font-bold text-teal-800 dark:text-teal-300">
                    {uiLang === 'fa' ? 'این لایه به زبان ساده چیکار می‌کنه؟' : 'Why This Layer Exists (Plain Language):'}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {langMode === 'en' ? currentLayer.plainEn : currentLayer.plainFa}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-lg bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 p-3 space-y-1">
                    <div className="font-bold text-rose-900 dark:text-rose-300">
                      {uiLang === 'fa' ? 'اگر حذف یا بد اجرا شود چه می‌شود؟' : 'What Happens If Skipped?'}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {uiLang === 'fa' ? currentLayer.ifSkippedFa : currentLayer.ifSkippedEn}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                    <div className="font-bold text-slate-900 dark:text-white">
                      {uiLang === 'fa' ? 'کنترل کیفیت کارگاهی' : 'Site QA/QC Verification'}
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {uiLang === 'fa' ? currentLayer.qaCheckFa : currentLayer.qaCheckEn}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: HIGHWAY MATERIALS INTERACTIVE EXPLORER                         */}
      {/* ===================================================================== */}
      {activeTab === 'materials' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'pg_temp', fa: '۱. قیر و دمای PG (گرما vs یخبندان)', en: '1. Bitumen & PG Temperature Behavior' },
                { id: 'aggregate', fa: '۲. سنگدانه و قفل‌وبست اسکلت سنگی', en: '2. Aggregate Shape & Interlock' },
                { id: 'marshall', fa: '۳. تعادل طلایی طرح اختلاط آسفالت', en: '3. HMA Binder & Air Void Balance' },
              ] as const
            ).map((m) => (
              <button
 key={m.id}
 type="button"
 onClick={() => setMatSubTab(m.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
 matSubTab === m.id
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
 }`}
 >
                {uiLang === 'fa' ? m.fa : m.en}
              </button>
            ))}
          </div>

          {matSubTab === 'pg_temp' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4">
              <div className="lg:col-span-6 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-900 dark:text-white">
                    {uiLang === 'fa' ? `دمای سطح روسازی: ${roadTempC}°C` : `Pavement Temperature: ${roadTempC}°C`}
                  </span>
                  <span dir="ltr" className="font-mono-tabular text-teal-700 dark:text-teal-400">PG 64-22</span>
                </div>
                <input
                  type="range"
                  min={-25}
                  max={75}
                  step={5}
                  value={roadTempC}
                  onChange={(e) => setRoadTempC(Number(e.target.value))}
                  className="w-full accent-teal-700"
                />
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-3 space-y-1.5 text-xs">
                  <div className="font-bold text-slate-900 dark:text-white">
                    {roadTempC < -12
                      ? uiLang === 'fa'
                        ? 'حالت شیشه‌ای شکننده — خطر ترک حرارتی زمستانه'
                        : 'Brittle Glassy State — Thermal Cracking Risk'
                      : roadTempC > 58
                      ? uiLang === 'fa'
                        ? 'حالت نرم و روان — خطر شیارشدگی زیر چرخ کامیون (Rutting)'
                        : 'Soft Viscous State — Wheel-Path Rutting Risk'
                      : uiLang === 'fa'
                      ? 'منطقه طلایی ویسکوالاستیک — هم‌زمان انعطاف‌پذیر و مقاوم'
                      : 'Viscoelastic Sweet Spot — Flexible Yet Load-Resisting'}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {uiLang === 'fa'
                      ? 'به زبان ساده: قیر مثل آدامس یا شکلات است؛ در سرمای منفی ۲۰ درجه سفت و شکننده می‌شود و با انقباض ترک می‌خورد، و در گرمای ۶۵ درجه روی آسفالت شل می‌شود و جای چرخ کامیون رویش می‌ماند. کد PG 64-22 یعنی تا ۶۴+ درجه تابستان وا نمی‌دهد و تا ۲۲- درجه زمستان نمی‌شکند.'
                      : 'Think of bitumen like taffy: freezing cold makes it brittle (thermal cracks), extreme heat makes it soft (wheel ruts). PG 64-22 guarantees stability from +64°C summer heat down to -22°C winter frost.'}
                  </p>
                </div>
              </div>
              <div className="lg:col-span-6">
                <svg viewBox="0 0 380 160" className="w-full h-auto" role="img" aria-label="Bitumen Temperature Behavior">
                  <rect x="0" y="0" width="380" height="160" rx="10" className="fill-white dark:fill-[#122333]" />
                  <rect x="20" y="45" width="90" height="44" rx="6" fill="#0284c7" fillOpacity={roadTempC < -12 ? '0.9' : '0.25'} />
                  <rect x="116" y="45" width="148" height="44" rx="6" fill="#10b981" fillOpacity={roadTempC >= -12 && roadTempC <= 58 ? '0.85' : '0.25'} />
                  <rect x="270" y="45" width="90" height="44" rx="6" fill="#dc2626" fillOpacity={roadTempC > 58 ? '0.9' : '0.25'} />
                  <text x="65" y="71" textAnchor="middle" className="fill-white text-[10px] font-bold">Brittle &lt; -12°C</text>
                  <text x="190" y="71" textAnchor="middle" className="fill-white text-[10px] font-bold">Optimal PG Zone</text>
                  <text x="315" y="71" textAnchor="middle" className="fill-white text-[10px] font-bold">Rutting &gt; 58°C</text>
                  {/* Needle marker */}
                  <polygon
                    points={`${20 + ((roadTempC + 25) / 100) * 340},94 ${14 + ((roadTempC + 25) / 100) * 340},108 ${26 + ((roadTempC + 25) / 100) * 340},108`}
                    fill="#0f172a"
                  />
                  <text x="190" y="136" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-semibold">
                    {`Selected T = ${roadTempC}°C`}
                  </text>
                </svg>
              </div>
            </div>
          )}

          {matSubTab === 'aggregate' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4">
              <div className="lg:col-span-6 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'crushed', fa: 'سنگ شکسته گوشه‌دار (اساس و آسفالت)', en: 'Crushed Angular Stone' },
                      { id: 'rounded', fa: 'شن گردگوشه رودخانه‌ای (ناپایدار)', en: 'Rounded River Gravel' },
                      { id: 'porous', fa: 'آسفالت متخلخل زهکش (OGFC)', en: 'Open-Graded Porous Mix' },
                    ] as const
                  ).map((ag) => (
                    <button
 key={ag.id}
 type="button"
 onClick={() => setAggType(ag.id)}
 className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
 aggType === ag.id
 ? 'bg-teal-700 text-white'
 : 'bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
 }`}
 >
                      {uiLang === 'fa' ? ag.fa : ag.en}
                    </button>
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                  {aggType === 'crushed'
                    ? uiLang === 'fa'
                      ? 'دانه شکسته مثل قطعات لگو یا پازل در هم قفل می‌شود! وقتی چرخ کامیون روش می‌آید به بغل سر نمی‌خورد و ۹۰٪ بار را خود اسکلت سنگی تحمل می‌کند.'
                      : 'Crushed angular stone locks like puzzle pieces—stone-on-stone contact carries 90% of truck load without lateral shoving.'
                    : aggType === 'rounded'
                    ? uiLang === 'fa'
                      ? 'شن گرد رودخانه‌ای مثل تیله زیر پاست! هرچند قیر بریزید و بکوبید، زیر بار سنگین می‌چرخند و جاده خیلی سریع شیار می‌افتد.'
                      : 'Smooth rounded river pebbles roll under wheel load like marbles, causing rapid wheel-path rutting!'
                    : uiLang === 'fa'
                    ? 'در این طرح دانه‌های ریز عمداً حذف می‌شوند تا ۱۵ تا ۲۰ درصد فضای خالی پیوسته بماند؛ آب باران فوراً به داخل روسازی فرومی‌رود و اسپری آب پشت خودروها و صدای تایر را از بین می‌برد.'
                    : 'Fine sand is omitted intentionally to leave 18% interconnected drainage pores—eliminating splash/spray and cutting tire noise.'}
                </p>
              </div>
              <div className="lg:col-span-6">
                <svg viewBox="0 0 360 155" className="w-full h-auto" role="img" aria-label="Aggregate Particle Interlock">
                  <rect x="0" y="0" width="360" height="155" rx="10" className="fill-white dark:fill-[#122333]" />
                  {aggType === 'crushed' && (
                    <g fill="#475569" stroke="#1e293b" strokeWidth="2">
                      <polygon points="60,110 95,62 135,98 102,126" />
                      <polygon points="135,98 175,58 214,96 170,124" />
                      <polygon points="214,96 260,64 295,104 252,126" />
                      <polygon points="105,62 152,38 188,68 135,92" fill="#64748b" />
                      <polygon points="188,68 232,40 264,68 214,92" fill="#64748b" />
                    </g>
                  )}
                  {aggType === 'rounded' && (
                    <g fill="#94a3b8" stroke="#475569" strokeWidth="2">
                      <circle cx="95" cy="96" r="24" />
                      <circle cx="152" cy="98" r="24" />
                      <circle cx="210" cy="96" r="24" />
                      <circle cx="268" cy="98" r="24" />
                      <circle cx="124" cy="60" r="19" />
                      <circle cx="182" cy="62" r="19" />
                      <circle cx="240" cy="60" r="19" />
                    </g>
                  )}
                  {aggType === 'porous' && (
                    <g>
                      <g fill="#334155">
                        <polygon points="64,104 98,66 128,104" />
                        <polygon points="146,104 180,66 212,104" />
                        <polygon points="230,104 264,66 296,104" />
                      </g>
                      <path d="M 134 26 L 134 134 M 220 26 L 220 134" stroke="#0284c7" strokeWidth="3" strokeDasharray="5 4" />
                    </g>
                  )}
                  <text x="180" y="144" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-bold">
                    {aggType === 'crushed'
                      ? 'High Friction Interlock (قفل و بست بالا)'
                      : aggType === 'rounded'
                      ? 'Low Interlock — Particle Rolling (سر خوردن ذرات)'
                      : 'Open Pore Drainage Channels (زهکشی سریع آب باران)'}
                  </text>
                </svg>
              </div>
            </div>
          )}

          {matSubTab === 'marshall' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4">
              <div className="lg:col-span-6 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-900 dark:text-white">
                    {uiLang === 'fa' ? `درصد قیر مخلوط آسفالت: ${binderPct.toFixed(1)}%` : `Bitumen Content Pb: ${binderPct.toFixed(1)}%`}
                  </span>
                  <span dir="ltr" className={`font-mono-tabular ${airVoidsPct >= 3 && airVoidsPct <= 5 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600'}`}>
                    {`Va = ${airVoidsPct}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min={3.5}
                  max={7.5}
                  step={0.1}
                  value={binderPct}
                  onChange={(e) => setBinderPct(Number(e.target.value))}
                  className="w-full accent-teal-700"
                />
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                  {airVoidsPct > 5
                    ? uiLang === 'fa'
                      ? 'قیر کم است (آسفالت خشک و پرحفره)! آب و اکسیژن راحت نفوذ می‌کنند، قیر سریع اکسید شده و سنگ‌ها از آسفالت جدا می‌شوند.'
                      : 'Too dry (Air Voids > 5%)! Water and oxygen penetrate rapidly, aging binder and causing aggregate raveling.'
                    : airVoidsPct < 3
                    ? uiLang === 'fa'
                      ? 'قیر زیادی ریخته شده (فضای خالی زیر ۳٪)! در گرمای تابستان قیر جا ندارد منبسط شود و روی جاده پس می‌زند (قیرزدگی و لیز شدن).'
                      : 'Over-asphalted (Air Voids < 3%)! Binder has zero room to expand in summer heat, flushing to the surface.'
                    : uiLang === 'fa'
                    ? 'نقطه طلایی طراحی مارشال/سوپرپیو! حباب هوا دقیقاً حدود ۴٪ است؛ هم فیلم قیر همه سنگ‌ها را چسبانده و هم جای نفس‌کشیدن تابستانه دارد.'
                    : 'Golden Marshall / Superpave Balance (~4% Air Voids): thick durable binder film with thermal expansion safety.'}
                </p>
              </div>
              <div className="lg:col-span-6">
                <svg viewBox="0 0 360 155" className="w-full h-auto" role="img" aria-label="Marshall Asphalt Volumetric Balance">
                  <rect x="0" y="0" width="360" height="155" rx="10" className="fill-white dark:fill-[#122333]" />
                  {/* Stacked Phase Diagram */}
                  <rect x="60" y="25" width="90" height={Math.max(8, airVoidsPct * 6)} fill="#bae6fd" stroke="#0284c7" />
                  <rect x="60" y={25 + Math.max(8, airVoidsPct * 6)} width="90" height={binderPct * 7} fill="#0f172a" />
                  <rect x="60" y={25 + Math.max(8, airVoidsPct * 6) + binderPct * 7} width="90" height={Math.max(25, 110 - Math.max(8, airVoidsPct * 6) - binderPct * 7)} fill="#64748b" />
                  <text x="165" y="38" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-bold">{`Air Voids Va = ${airVoidsPct}% (Target ~4%)`}</text>
                  <text x="165" y="75" className="fill-slate-800 dark:fill-slate-200 text-[10px] font-bold">{`Binder Bitumen Pb = ${binderPct.toFixed(1)}%`}</text>
                  <text x="165" y="112" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-bold">Mineral Aggregate Skeleton (~82–85%)</text>
                </svg>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: STAGE 12 SOFTWARE STACK, 8 VIRTUAL LABS & 13 CAPSTONE PROJECTS */}
      {/* ===================================================================== */}
      {activeTab === 'stage12_capstone' && (
        <div className="space-y-6">
          {/* 1. Engineering Software & BIM Stack (12 Tools) */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Laptop className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                <span>{t('۱. نقشه نرم‌افزارهای تخصصی مهندسی راه و ترافیک (۱۲ ابزار)', '1. Highway Engineering & BIM Software Matrix (12 Tools)')}</span>
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', fa: 'همه (۱۲)', en: 'All (12)' },
                    { id: 'free_open', fa: 'رایگان و متن‌باز', en: 'Free / Open-Source' },
                    { id: 'commercial', fa: 'تجاری / لایسنس‌دار', en: 'Commercial' },
                  ] as const
                ).map((f) => (
                  <button
 key={f.id}
 type="button"
 onClick={() => setSwFilter(f.id)}
 className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
 swFilter === f.id
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
 }`}
 >
                    {uiLang === 'fa' ? f.fa : f.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {filteredSoftware.map((sw) => (
                <article
                  key={sw.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div dir="ltr" className="text-sm font-bold text-slate-900 dark:text-white">
                        {sw.name}
                      </div>
                      <div className="text-[11px] font-medium text-teal-700 dark:text-teal-400">
                        {uiLang === 'fa' ? sw.categoryFa : sw.categoryEn}
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold ${
                        sw.licenseType === 'free_open'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {sw.licenseType === 'free_open'
                        ? uiLang === 'fa'
                          ? 'رایگان/متن‌باز'
                          : 'Free/OSS'
                        : sw.licenseType === 'institutional_free'
                        ? uiLang === 'fa'
                          ? 'تجاری/آزاد'
                          : 'Commercial/OSS'
                        : uiLang === 'fa'
                        ? 'تجاری'
                        : 'Commercial'}
                    </span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {uiLang === 'fa' ? sw.plainSummaryFa : sw.plainSummaryEn}
                  </p>
                  <div className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200 dark:border-slate-800">
                    <div><strong>{uiLang === 'fa' ? 'منطق: ' : 'Engine: '}</strong>{uiLang === 'fa' ? sw.logicFa : sw.logicEn}</div>
                    <div><strong>{uiLang === 'fa' ? 'ورودی: ' : 'Inputs: '}</strong>{uiLang === 'fa' ? sw.inputsFa : sw.inputsEn}</div>
                    <div><strong>{uiLang === 'fa' ? 'خروجی: ' : 'Outputs: '}</strong>{uiLang === 'fa' ? sw.outputsFa : sw.outputsEn}</div>
                    <div><strong>{uiLang === 'fa' ? 'محدودیت: ' : 'Limits: '}</strong>{uiLang === 'fa' ? sw.limitsFa : sw.limitsEn}</div>
                    <div><strong>{uiLang === 'fa' ? 'پروژه تمرینی: ' : 'Starter: '}</strong>{uiLang === 'fa' ? sw.starterProjectFa : sw.starterProjectEn}</div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* 2. Eight Virtual Interactive Labs */}
          <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>{t('۲. ۸ آزمایشگاه مجازی تعاملی دانشکده راهسازی و حمل‌ونقل', '2. Eight Interactive Virtual Highway & Traffic Labs')}</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {FAC04_VIRTUAL_LABS_8.map((lab) => (
                <div
                  key={lab.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 flex flex-col justify-between gap-2.5 text-xs"
                >
                  <div className="space-y-1.5">
                    <div className="font-bold text-slate-900 dark:text-white">
                      {uiLang === 'fa' ? lab.titleFa : lab.titleEn}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {uiLang === 'fa' ? lab.plainGoalFa : lab.plainGoalEn}
                    </p>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 space-y-0.5">
                      <div><strong>{uiLang === 'fa' ? 'ورودی: ' : 'Inputs: '}</strong>{uiLang === 'fa' ? lab.inputsFa : lab.inputsEn}</div>
                      <div><strong>{uiLang === 'fa' ? 'خروجی: ' : 'Outputs: '}</strong>{uiLang === 'fa' ? lab.outputsFa : lab.outputsEn}</div>
                      <div><strong>{uiLang === 'fa' ? 'نکته علمی: ' : 'Scope: '}</strong>{uiLang === 'fa' ? lab.caveatFa : lab.caveatEn}</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    {onOpenCalculatorMode && (
                      <button
 type="button"
 onClick={() => onOpenCalculatorMode(lab.calcMode)}
 className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-sky-600 hover:bg-sky-700 text-white cursor-pointer"
 >
                        <Calculator className="w-3 h-3" />
                        <span>{uiLang === 'fa' ? 'اجرا در شبیه‌ساز زنده' : 'Launch Live Lab'}</span>
                      </button>
                    )}
                    {onOpenLesson && (
                      <button
 type="button"
 onClick={() => onOpenLesson(lab.lessonId)}
 className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-800 dark:text-slate-200 cursor-pointer"
 >
                        <BookOpen className="w-3 h-3 text-teal-600" />
                        <span>{uiLang === 'fa' ? 'درس تئوری مرتبط' : 'Related Lesson'}</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Thirteen Practical Capstone Projects */}
          <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{t('۳. ۱۳ پروژه عملی و مطالعه موردی مرحله‌ای (با تصریح داده‌های آموزشی فرضی)', '3. Thirteen Step-by-Step Practical Capstone Projects (Hypothetical Academic Datasets)')}</span>
            </h4>
            <div className="space-y-2">
              {FAC04_CAPSTONE_PROJECTS_13.map((proj) => {
                const isOpen = expandedProjectId === proj.id;
                return (
                  <div
                    key={proj.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] overflow-hidden"
                  >
                    <button
 type="button"
 onClick={() => setExpandedProjectId(isOpen ? '' : proj.id)}
 className="w-full px-4 py-3 flex items-center justify-between gap-3 text-start cursor-pointer hover:bg-slate-100/70 dark:hover:bg-[#122333]"
 >
                      <div className="space-y-0.5">
                        <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                          {uiLang === 'fa' ? proj.titleFa : proj.titleEn}
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">
                          {proj.recommendedTool} · {uiLang === 'fa' ? proj.problemFa : proj.problemEn}
                        </div>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="px-4 pb-4 pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                        <div><strong>{uiLang === 'fa' ? 'داده‌های اولیه (فرضی آموزشی): ' : 'Initial Data (Hypothetical): '}</strong>{uiLang === 'fa' ? proj.hypotheticalDataFa : proj.hypotheticalDataEn}</div>
                        <div><strong>{uiLang === 'fa' ? 'فرضیات طراحی: ' : 'Assumptions: '}</strong>{uiLang === 'fa' ? proj.assumptionsFa : proj.assumptionsEn}</div>
                        <div><strong>{uiLang === 'fa' ? 'روش حل مرحله‌به‌مرحله: ' : 'Solution Steps: '}</strong>{uiLang === 'fa' ? proj.methodFa : proj.methodEn}</div>
                        <div><strong>{uiLang === 'fa' ? 'خروجی و نقشه/نمودار مورد انتظار: ' : 'Deliverables: '}</strong>{uiLang === 'fa' ? proj.expectedDeliverableFa : proj.expectedDeliverableEn}</div>
                        <div className="text-emerald-800 dark:text-emerald-300"><strong>{uiLang === 'fa' ? 'معیار ارزیابی نمره کامل: ' : 'Grading Rubric: '}</strong>{uiLang === 'fa' ? proj.rubricCriterionFa : proj.rubricCriterionEn}</div>
                        <div className="flex flex-wrap items-center gap-2 pt-2">
                          {onOpenCalculatorMode && (
                            <button
 type="button"
 onClick={() => onOpenCalculatorMode(proj.calcMode)}
 className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-teal-700 hover:bg-teal-800 text-white cursor-pointer"
 >
                              <Calculator className="w-3 h-3" />
                              <span>{uiLang === 'fa' ? 'اجرای محاسبات در آزمایشگاه' : 'Solve in Lab'}</span>
                            </button>
                          )}
                          {onOpenLesson && (
                            <button
 type="button"
 onClick={() => onOpenLesson(proj.lessonId)}
 className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-800 dark:text-slate-200 cursor-pointer"
 >
                              <BookOpen className="w-3 h-3 text-teal-600" />
                              <span>{uiLang === 'fa' ? 'مرور درس مرتبط' : 'Review Lesson'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
