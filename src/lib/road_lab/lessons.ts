import type { MachineId } from '../../data/faculties/fac04/machines';

type Text = [fa: string, en: string];
type Item = [name: Text, detail: Text];
type Lesson = {
  model: Text;
  steps: [Item, Item, Item, Item];
  parts: [Item, Item, Item];
  question: Text;
  answer: 0 | 1 | 2;
};
export const lessons: Record<MachineId, Lesson> = {
  excavator: {
    model: ['بیل مکانیکی', 'Hydraulic excavator'],
    steps: [
      [
        ['حفاری', 'Dig'],
        [
          'بازو به سمت شاسی جمع می‌شود. هم‌زمان باکت می‌چرخد و خاک را برمی‌دارد.',
          'The stick draws in as the bucket curls to capture soil.',
        ],
      ],
      [
        ['بالابری', 'Lift'],
        [
          'بوم بالا می‌رود. باکت بسته می‌ماند تا بار در مسیر نریزد.',
          'The boom raises the load. Keeping the bucket curled limits spillage.',
        ],
      ],
      [
        ['چرخش', 'Swing'],
        [
          'به زنجیرها نگاه کن. شاسی ثابت است و فقط سازهٔ بالایی به طرف اتاق بار می‌چرخد.',
          'Watch the tracks. The base stays still while the upper structure slews toward the bed.',
        ],
      ],
      [
        ['تخلیه', 'Dump'],
        [
          'پس از قرار گرفتن باکت بالای اتاق بار، باکت باز می‌شود. از بالای کابین راننده عبور نکن.',
          'The bucket uncurls over the bed. Never swing a loaded bucket over the driver’s cab.',
        ],
      ],
    ],
    parts: [
      [
        ['بوم', 'Boom'],
        [
          'بازوی اصلی به سازهٔ گردان متصل است و ارتفاع مجموعه را تغییر می‌دهد.',
          'The main link pivots on the upper structure to change lifting height.',
        ],
      ],
      [
        ['بازو', 'Stick'],
        [
          'فاصلهٔ باکت تا دستگاه را تغییر می‌دهد و در برش خاک نقش دارد.',
          'Moves the bucket toward or away from the machine during cutting.',
        ],
      ],
      [
        ['باکت', 'Bucket'],
        [
          'لبهٔ دندانه‌دار خاک را می‌بُرد و کاسه آن را نگه می‌دارد.',
          'Teeth cut into the soil and the shell retains it.',
        ],
      ],
    ],
    question: [
      'برای خالی کردن خاک در کمپرسی، کدام قطعه باید حول پین انتهایی باز شود؟',
      'Which part uncurls at the end pin to empty the soil?',
    ],
    answer: 2,
  },
  dump_truck: {
    model: ['کامیون کمپرسی', 'Tipper truck'],
    steps: [
      [
        ['جانمایی', 'Position'],
        [
          'روی سطح پایدار و هموار توقف کن. شیب جانبی هنگام تخلیه خطر واژگونی دارد.',
          'Stop on firm, level ground. Crossfall increases the risk of overturning.',
        ],
      ],
      [
        ['بالابری', 'Hoist'],
        [
          'پس از کنترل فضای بالای خودرو، جک جلوی اتاق بار را بلند می‌کند.',
          'Check overhead clearance. The hoist lifts the front of the body.',
        ],
      ],
      [
        ['تخلیه', 'Unload'],
        [
          'بار با نیروی وزن روی کف شیب‌دار حرکت می‌کند. محدودهٔ پشت دستگاه باید خالی باشد.',
          'Gravity moves material down the inclined floor. Keep the rear area clear.',
        ],
      ],
      [
        ['بازگشت', 'Lower'],
        ['اتاق بار را پیش از حرکت کاملاً پایین بیاور.', 'Fully lower the body before driving away.'],
      ],
    ],
    parts: [
      [
        ['محور عقب', 'Rear axle'],
        [
          'بخش بزرگی از وزن بار را به سطح مسیر منتقل می‌کند.',
          'Transfers much of the payload to the running surface.',
        ],
      ],
      [
        ['اتاق بار', 'Tipper body'],
        [
          'با چرخش حول لولای عقب، سطح شیب‌دار تخلیه را می‌سازد.',
          'Rotates about the rear hinge to form an inclined plane.',
        ],
      ],
      [
        ['دریچهٔ عقب', 'Tailgate'],
        [
          'در حمل بسته می‌ماند و هنگام تخلیه مسیر خروج مصالح را آزاد می‌کند.',
          'Retains material in transit and opens the discharge path.',
        ],
      ],
    ],
    question: [
      'کدام بخش با تغییر زاویهٔ کف، مصالح را به سمت عقب هدایت می‌کند؟',
      'Which part tilts its floor to move the load rearward?',
    ],
    answer: 1,
  },
  bulldozer: {
    model: ['بولدوزر زنجیری', 'Tracked dozer'],
    steps: [
      [
        ['شخم‌زنی', 'Rip'],
        [
          'در این مثال، دندانه‌های عقب خاک سخت قابل شخم را سست می‌کنند.',
          'Here the rear shanks loosen hard, rippable ground.',
        ],
      ],
      [
        ['برش', 'Cut'],
        [
          'ریپر بالا می‌آید و لبهٔ تیغه به سطح خاک نزدیک می‌شود.',
          'The ripper rises and the blade edge enters the soil.',
        ],
      ],
      [
        ['هل دادن', 'Push'],
        [
          'خاک در جلوی تیغه جمع می‌شود. این روش برای جابه‌جایی کوتاه مناسب است.',
          'Soil gathers against the blade for a short push.',
        ],
      ],
      [
        ['پخش', 'Spread'],
        [
          'با بلندکردن تدریجی تیغه، خاک به صورت لایه‌ای روی مسیر می‌ماند.',
          'The blade lifts gradually to leave a spread layer.',
        ],
      ],
    ],
    parts: [
      [
        ['تیغه', 'Blade'],
        ['برای برش کم‌عمق، هل دادن و پخش اولیه به کار می‌رود.', 'Makes shallow cuts, pushes and spreads soil.'],
      ],
      [
        ['ریپر', 'Ripper'],
        [
          'تمرکز نیرو در نوک دندانه‌ها بستر سخت را می‌شکافد.',
          'Concentrates force at the tips to break up hard ground.',
        ],
      ],
      [
        ['زنجیر', 'Track'],
        [
          'سطح تماس بزرگ به توزیع وزن و تأمین کشش کمک می‌کند.',
          'A large contact area helps distribute weight and develop traction.',
        ],
      ],
    ],
    question: [
      'پیش از هل دادن خاک سخت، کدام قطعه بستر را می‌شکافد؟',
      'Which attachment breaks up hard soil before pushing?',
    ],
    answer: 1,
  },
  grader: {
    model: ['گریدر', 'Motor grader'],
    steps: [
      [
        ['زاویهٔ تیغه', 'Set angle'],
        [
          'چرخش تیغه در پلان مسیر حرکت جانبی مصالح را تغییر می‌دهد. از بالا هم نگاه کن.',
          'Yaw steers loose material sideways. Orbit above the blade to see the angle.',
        ],
      ],
      [
        ['شیب عرضی', 'Set crossfall'],
        [
          'اختلاف ارتفاع دو انتهای تیغه، شیب عرضی برش را تعیین می‌کند.',
          'A height difference between the blade ends controls cutting crossfall.',
        ],
      ],
      [
        ['تسطیح', 'Trim'],
        [
          'گریدر لایهٔ نازک را می‌تراشد و خاک اضافه را به کناره می‌راند.',
          'The moldboard trims a thin layer and moves excess soil toward one edge.',
        ],
      ],
      [
        ['کنترل', 'Check'],
        [
          'پس از عبور، تراز و شیب را با نقشه و اندازه‌گیری کارگاهی مقایسه کن.',
          'Compare measured levels and crossfall with the design.',
        ],
      ],
    ],
    parts: [
      [
        ['تیغهٔ میانی', 'Moldboard'],
        [
          'لبهٔ برش بین محور جلو و محورهای عقب قرار دارد.',
          'The cutting edge sits between the front axle and the rear tandem.',
        ],
      ],
      [
        ['گردان تیغه', 'Circle'],
        ['زاویهٔ تیغه را در نمای بالا تغییر می‌دهد.', 'Turns the moldboard in plan.'],
      ],
      [
        ['چرخ‌های پشت', 'Rear tandem'],
        [
          'ملایم‌تر شدن اثر ناهمواری‌های موضعی به تسطیح کمک می‌کند.',
          'Tandem wheels reduce the influence of local bumps on grading.',
        ],
      ],
    ],
    question: [
      'کدام بخش با خاک تماس دارد و ردیف مصالح را به کنار می‌راند؟',
      'Which part contacts soil and rolls the windrow to the side?',
    ],
    answer: 0,
  },
  roller: {
    model: ['غلتک تک‌درام', 'Single-drum roller'],
    steps: [
      [
        ['انتخاب', 'Select'],
        [
          'در این مثال برای مصالح دانه‌ای از غلتک درام صاف استفاده می‌شود.',
          'This example uses a smooth drum on granular fill.',
        ],
      ],
      [
        ['اعمال بار', 'Load'],
        [
          'تماس درام وزن را به سطح منتقل می‌کند. فلش‌ها جهت بار را نشان می‌دهند.',
          'The drum transmits weight to the surface. Arrows indicate loading direction.',
        ],
      ],
      [
        ['تراکم', 'Compact'],
        [
          'ارتعاش به بازآرایی دانه‌ها و کاهش فضای خالی کمک می‌کند. تغییر سطح شماتیک است.',
          'Vibration helps particles rearrange and reduces voids. The surface change is schematic.',
        ],
      ],
      [
        ['کنترل کیفیت', 'Verify'],
        [
          'تعداد عبور به‌تنهایی معیار پذیرش نیست. چگالی خشک صحرایی را با مرجع آزمایشگاهی مقایسه کن.',
          'Pass count alone cannot prove acceptance. Compare field dry density with the laboratory reference.',
        ],
      ],
    ],
    parts: [
      [
        ['درام فولادی', 'Steel drum'],
        [
          'وزن و نیروی دینامیکی را به مصالح منتقل می‌کند.',
          'Transfers static weight and dynamic force to the layer.',
        ],
      ],
      [
        ['چرخ محرک', 'Drive tyre'],
        ['نیروی کششی حرکت را فراهم می‌کند.', 'Provides traction for travel.'],
      ],
      [
        ['قاب درام', 'Drum frame'],
        ['درام را در جلوی شاسی نگه می‌دارد.', 'Supports the drum in front of the chassis.'],
      ],
    ],
    question: [
      'ارتعاش از کدام سطح مستقیماً به مصالح منتقل می‌شود؟',
      'Which surface transmits vibration directly to the aggregate?',
    ],
    answer: 0,
  },
  paver: {
    model: ['فینیشر آسفالت', 'Asphalt paver'],
    steps: [
      [
        ['دریافت', 'Receive'],
        [
          'مخلوط آسفالتی در قیف جلو ذخیره می‌شود تا خوراک پیوسته بماند.',
          'The front hopper buffers incoming asphalt to keep the feed continuous.',
        ],
      ],
      [
        ['انتقال', 'Feed'],
        [
          'نوارهای زیر دستگاه مخلوط را از قیف به عقب می‌برند.',
          'Slat conveyors carry mix beneath the machine toward the rear.',
        ],
      ],
      [
        ['توزیع', 'Distribute'],
        [
          'مارپیچ‌ها مخلوط را پیش از اتو در عرض مسیر پخش می‌کنند.',
          'Augers distribute mix across the width ahead of the screed.',
        ],
      ],
      [
        ['اتوکشی', 'Screed'],
        [
          'اتو ضخامت و همواری اولیه را شکل می‌دهد. تراکم نهایی با غلتک انجام می‌شود.',
          'The screed forms the mat and precompacts it. Rollers complete compaction.',
        ],
      ],
    ],
    parts: [
      [
        ['قیف جلو', 'Hopper'],
        ['مخزن موقت دریافت مخلوط داغ است.', 'Temporarily stores incoming hot mix.'],
      ],
      [
        ['مارپیچ', 'Auger'],
        ['مصالح را در عرض کار به دو طرف می‌راند.', 'Moves material laterally across the paving width.'],
      ],
      [
        ['اتوی عقب', 'Screed'],
        ['سطح نهایی جریان مخلوط را هموار و پیش‌متراکم می‌کند.', 'Levels and precompacts the emerging mat.'],
      ],
    ],
    question: [
      'اگر مخلوط به کناره‌های مسیر نرسد، ابتدا عملکرد کدام قطعه را بررسی می‌کنی؟',
      'Which part distributes mix to the edges?',
    ],
    answer: 1,
  },
  milling: {
    model: ['تراشندهٔ آسفالت', 'Cold planer'],
    steps: [
      [
        ['تنظیم عمق', 'Set depth'],
        [
          'درام برش تا عمق طرح پایین می‌رود. ضخامت برداشت به طرح ترمیم وابسته است.',
          'The drum lowers to the specified removal depth.',
        ],
      ],
      [
        ['تراش', 'Cut'],
        ['دندانه‌های چرخان لایهٔ آسیب‌دیده را خرد می‌کنند.', 'Rotating picks break up the distressed course.'],
      ],
      [
        ['تخلیه', 'Convey'],
        [
          'نوار نقاله خرده‌آسفالت را منتقل می‌کند. در کارگاه معمولاً کامیون آن را تحویل می‌گیرد.',
          'A conveyor transfers reclaimed asphalt, typically into a truck on site.',
        ],
      ],
      [
        ['بازرسی', 'Inspect'],
        [
          'شیارهای سطح را بررسی کن. پیش از روکش، پاک‌سازی و آماده‌سازی طبق مشخصات لازم است.',
          'Inspect the milled texture. Clean and prepare it to specification before overlay.',
        ],
      ],
    ],
    parts: [
      [
        ['درام برش', 'Cutting drum'],
        ['ابزارهای برش روی محیط درام قرار دارند.', 'Picks are arranged around this rotating cylinder.'],
      ],
      [
        ['نوار نقاله', 'Conveyor'],
        ['خرده‌آسفالت را از ناحیهٔ برش دور می‌کند.', 'Carries reclaimed asphalt away from the cut.'],
      ],
      [
        ['زنجیر حرکت', 'Crawler'],
        [
          'حرکت یکنواخت دستگاه را در طول برداشت فراهم می‌کند.',
          'Propels the machine at a controlled speed during the cut.',
        ],
      ],
    ],
    question: [
      'کدام قطعه مسئول جدا کردن آسفالت موجود از روسازی است؟',
      'Which part removes material from the existing pavement?',
    ],
    answer: 0,
  },
};
